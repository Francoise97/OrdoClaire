<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'specialty' => ['nullable', 'string', 'max:100'],
        ]);

        $user->name = $data['name'];
        $user->specialty = $data['specialty'] ?? $user->specialty;
        $user->save();

        $user->load('facility', 'roles');

        return response()->json([
            'message' => 'Profil mis à jour.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'specialty' => $user->specialty,
                'email' => $user->email,
                'roles' => $user->getRoleNames()->values(),
                'facility' => $user->facility ? [
                    'id' => $user->facility->id,
                    'name' => $user->facility->name,
                    'type' => $user->facility->type,
                    'address' => $user->facility->address,
                    'registration_number' => $user->facility->registration_number,
                    'is_verified' => $user->facility->is_verified,
                    'stamp_url' => $user->facility->stamp_url,
                ] : null,
            ],
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (! Hash::check($data['current_password'], $user->password)) {
            return response()->json(['message' => 'Mot de passe actuel incorrect.'], 422);
        }

        $user->password = Hash::make($data['password']);
        $user->save();

        return response()->json(['message' => 'Mot de passe modifié avec succès.']);
    }
}