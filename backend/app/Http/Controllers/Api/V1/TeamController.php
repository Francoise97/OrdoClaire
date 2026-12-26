<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTeamMemberRequest;
use App\Http\Requests\UpdateTeamMemberRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class TeamController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $members = User::query()
            ->with('roles')
            ->withCount('prescriptions')
            ->where('facility_id', $request->user()->facility_id)
            ->orderBy('name')
            ->get()
            ->map(fn (User $member) => $this->formatMember($member));

        return response()->json(['data' => $members]);
    }

    public function store(StoreTeamMemberRequest $request): JsonResponse
    {
        $data = $request->validated();

        $member = User::create([
            'facility_id' => $request->user()->facility_id, // RG1
            'name' => $data['name'],
            'specialty' => $data['specialty'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'is_active' => true,
        ]);

        $member->assignRole('praticien');
        $member->load('roles')->loadCount('prescriptions');

        return response()->json([
            'message' => 'Praticien ajouté à votre équipe.',
            'data' => $this->formatMember($member),
        ], 201);
    }

    public function update(UpdateTeamMemberRequest $request, int $id): JsonResponse
    {
        $member = User::query()
            ->where('facility_id', $request->user()->facility_id)
            ->findOrFail($id);

        if ($member->id === $request->user()->id && $request->has('is_active') && ! $request->boolean('is_active')) {
            return response()->json([
                'message' => 'Vous ne pouvez pas désactiver votre propre compte.',
            ], 422);
        }

        $payload = $request->only(['name', 'specialty', 'is_active']);
        if ($request->filled('password')) {
            $payload['password'] = Hash::make((string) $request->input('password'));
        }

        $member->update($payload);
        $member->load('roles')->loadCount('prescriptions');

        return response()->json([
            'message' => 'Profil du membre mis à jour.',
            'data' => $this->formatMember($member),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $member = User::query()
            ->where('facility_id', $request->user()->facility_id)
            ->withCount('prescriptions')
            ->findOrFail($id);

        if ($member->id === $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte.'], 422);
        }

        if ($member->prescriptions_count > 0) {
            $member->update(['is_active' => false]);

            return response()->json([
                'message' => 'Ce praticien a déjà émis des ordonnances : son compte a été désactivé pour préserver la traçabilité.',
            ]);
        }

        $member->delete();

        return response()->json(['message' => 'Praticien supprimé de l’équipe.']);
    }

    private function formatMember(User $member): array
    {
        return [
            'id' => $member->id,
            'name' => $member->name,
            'specialty' => $member->specialty,
            'email' => $member->email,
            'is_active' => $member->is_active,
            'roles' => $member->getRoleNames()->values(),
            'prescriptions_count' => $member->prescriptions_count ?? 0,
            'created_at' => $member->created_at?->toISOString(),
        ];
    }
}
