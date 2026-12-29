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

    private function normalizePhone(string $raw): string
    {
        $p = preg_replace('/[^0-9+]/', '', trim($raw));
        if (str_starts_with($p, '00')) {
            $p = '+' . substr($p, 2);
        }
        if (str_starts_with($p, '+228')) {
            return $p;
        }
        if (str_starts_with($p, '228') && strlen($p) >= 11) {
            return '+' . $p;
        }
        $digits = ltrim($p, '+');
        if (strlen($digits) === 8) {
            return '+228' . $digits;
        }
        return $p;
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:180'],
            'date_of_birth' => ['required', 'date', 'before:today'],
            'sex' => ['required', 'in:F,M,autre'],
            'city' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'consent' => ['accepted'],
        ]);

        $phone = $this->normalizePhone($data['phone']);

        if (User::where('phone', $phone)->exists()) {
            return response()->json(['message' => 'Ce numéro de téléphone est déjà inscrit.'], 422);
        }

        $email = ! empty($data['email'])
            ? strtolower(trim($data['email']))
            : ('patient-' . $phone . '@patient.ordoclaire.local');

        if (User::where('email', $email)->exists()) {
            return response()->json(['message' => 'Un compte existe déjà avec cet e-mail.'], 422);
        }

        $this->ensureRole();

        $user = User::create([
            'facility_id' => null,
            'name' => trim($data['first_name'] . ' ' . $data['last_name']),
            'specialty' => null,
            'email' => $email,
            'password' => Hash::make($data['password']),
            'is_active' => false,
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
            'message' => 'Compte créé. Il est en attente de vérification par l’administrateur avant activation.',
            'user' => $this->format($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'phone' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $raw = trim($data['phone']);

        if (str_contains($raw, '@')) {
            $user = User::where('email', strtolower($raw))->first();
        } else {
            $user = User::where('phone', $this->normalizePhone($raw))->first();
        }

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