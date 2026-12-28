<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class PatientAuthController extends Controller
{
    private function ensureRole(): void
    {
        Role::firstOrCreate(['name' => 'patient', 'guard_name' => 'web']);
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'date_of_birth' => ['required', 'date', 'before:today'],
            'sex' => ['required', 'in:F,M,autre'],
            'city' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'consent' => ['accepted'],
        ]);

        $phone = preg_replace('/\s+/', '', $data['phone']);

        if (User::where('phone', $phone)->exists()) {
            return response()->json(['message' => 'Ce numéro de téléphone est déjà inscrit.'], 422);
        }

        $email = 'patient-' . $phone . '@patient.ordoclaire.local';
        if (User::where('email', $email)->exists()) {
            return response()->json(['message' => 'Un compte existe déjà pour ce numéro.'], 422);
        }

        $this->ensureRole();

        $user = User::create([
            'facility_id' => null,
            'name' => trim($data['first_name'] . ' ' . $data['last_name']),
            'specialty' => null,
            'email' => $email,
            'password' => Hash::make($data['password']),
            'is_active' => true,
            'phone' => $phone,
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'date_of_birth' => $data['date_of_birth'],
            'sex' => $data['sex'],
            'city' => $data['city'],
            'consent_at' => now(),
        ]);

        $user->assignRole('patient');

        Auth::guard('web')->login($user);
        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        return response()->json([
            'message' => 'Compte patient créé.',
            'user' => $this->format($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'phone' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $phone = preg_replace('/\s+/', '', $data['phone']);
        $user = User::where('phone', $phone)->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Téléphone ou mot de passe incorrect.'], 422);
        }

        if (! $user->hasRole('patient')) {
            return response()->json(['message' => 'Ce compte n’est pas un compte patient.'], 403);
        }

        if (! $user->is_active) {
            return response()->json(['message' => 'Ce compte a été désactivé.'], 403);
        }

        Auth::guard('web')->login($user, $request->boolean('remember'));
        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        return response()->json([
            'message' => 'Connexion réussie.',
            'user' => $this->format($user),
        ]);
    }

    private function format(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'phone' => $user->phone,
            'email' => $user->email,
            'roles' => $user->getRoleNames()->values(),
        ];
    }
}