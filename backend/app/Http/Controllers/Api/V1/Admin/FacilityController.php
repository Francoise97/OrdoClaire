<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FacilityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = (string) $request->query('status', 'all');

        $facilities = Facility::query()
            ->withCount(['users', 'prescriptions' => fn ($q) => $q->withoutGlobalScopes()])
            ->latest()
            ->get()
            ->filter(function (Facility $facility) use ($status) {
                return match ($status) {
                    'pending' => ! $facility->is_verified && ! $facility->is_suspended,
                    'verified' => $facility->is_verified && ! $facility->is_suspended,
                    'suspended' => $facility->is_suspended,
                    default => true,
                };
            })
            ->values()
            ->map(function (Facility $facility) {
                $responsable = $facility->users()->role('responsable')->first();

                return [
                    'id' => $facility->id,
                    'name' => $facility->name,
                    'type' => $facility->type,
                    'registration_number' => $facility->registration_number,
                    'address' => $facility->address,
                    'is_verified' => $facility->is_verified,
                    'is_suspended' => $facility->is_suspended,
                    'validation_status' => $facility->validation_status,
                    'verified_at' => $facility->verified_at?->toISOString(),
                    'users_count' => $facility->users_count,
                    'prescriptions_count' => $facility->prescriptions_count,
                    'responsable' => $responsable ? [
                        'name' => $responsable->name,
                        'email' => $responsable->email,
                        'specialty' => $responsable->specialty,
                    ] : null,
                    'created_at' => $facility->created_at?->toISOString(),
                ];
            });

        $all = Facility::query()->get();

        return response()->json([
            'counts' => [
                'pending' => $all->filter(fn ($f) => ! $f->is_verified && ! $f->is_suspended)->count(),
                'verified' => $all->filter(fn ($f) => $f->is_verified && ! $f->is_suspended)->count(),
                'suspended' => $all->filter(fn ($f) => $f->is_suspended)->count(),
            ],
            'data' => $facilities,
        ]);
    }

    public function verify(int $id): JsonResponse
    {
        $facility = Facility::findOrFail($id);
        $facility->update([
            'is_verified' => true,
            'is_suspended' => false,
            'verified_at' => now(),
        ]);

        return response()->json([
            'message' => "L’établissement « {$facility->name} » a été validé.",
            'data' => $facility,
        ]);
    }

    public function suspend(int $id): JsonResponse
    {
        $facility = Facility::findOrFail($id);
        $newSuspended = ! $facility->is_suspended;

        $facility->update([
            'is_suspended' => $newSuspended,
        ]);

        return response()->json([
            'message' => $newSuspended
                ? "L’établissement « {$facility->name} » a été suspendu."
                : "L’établissement « {$facility->name} » a été réactivé.",
            'data' => $facility,
        ]);
    }
}
