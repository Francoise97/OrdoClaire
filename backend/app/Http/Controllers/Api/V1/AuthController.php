<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterFacilityRequest;
use App\Models\Facility;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterFacilityRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = DB::transaction(function () use ($data) {
            $facility = Facility::create([
                'name' => $data['facility_name'],
                'type' => $data['facility_type'],
                'registration_number' => $data['registration_number'],
                'address' => $data['address'],
                'is_verified' => false, // RG2 — en attente de validation Admin
                'is_suspended' => false,
            ]);

            $user = User::create([
                'facility_id' => $facility->id,
                'name' => $data['name'],
                'specialty' => $data['specialty'] ?? 'Responsable d’établissement',
                'email' => $data['email'],
                'password' => Hash::make($data['password']),
                'is_active' => false,
            ]);

            $user->assignRole('responsable');

            return $user;
        });

        $user->load('facility', 'roles');

        return response()->json([
            'message' => 'Votre demande a bien été envoyée. Votre compte est en attente de vérification par un administrateur.',
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->only('email', 'password');
        $remember = (bool) $request->boolean('remember');

        if (! Auth::attempt($credentials, $remember)) {
            return response()->json([
                'message' => 'Identifiants incorrects. Veuillez vérifier votre e-mail et votre mot de passe.',
            ], 422);
        }

        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        /** @var User $user */
        $user = Auth::user();
        $user->load('facility', 'roles');

        if (! $user->is_active) {
            Auth::guard('web')->logout();
            return response()->json([
                'message' => 'Ce compte a été désactivé par le responsable de votre établissement.',
            ], 403);
        }

        return response()->json([
            'message' => 'Connexion réussie.',
            'user' => $this->formatUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->load('facility', 'roles');

        return response()->json([
            'user' => $this->formatUser($user),
        ]);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'specialty' => $user->specialty,
            'email' => $user->email,
            'is_active' => $user->is_active,
            'roles' => $user->getRoleNames()->values(),
            'facility' => $user->facility ? [
                'id' => $user->facility->id,
                'name' => $user->facility->name,
                'type' => $user->facility->type,
                'registration_number' => $user->facility->registration_number,
                'address' => $user->facility->address,
                'is_verified' => $user->facility->is_verified,
                'is_suspended' => $user->facility->is_suspended,
                'validation_status' => $user->facility->validation_status,
                'stamp_url' => $user->facility->stamp_url,
            ] : null,
        ];
    }
}
