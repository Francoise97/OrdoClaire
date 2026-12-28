<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PharmacyController extends Controller
{
    private function charger(string $token): ?Prescription
    {
        return Prescription::withoutGlobalScopes()
            ->with([
                'items.medication',
                'facility',
                'user',
                'dispensedBy',
                'dispensedFacility',
            ])
            ->where('access_token', $token)
            ->first();
    }

    private function resume(Prescription $p): array
    {
        return [
            'id' => $p->id,
            'reference_code' => $p->reference_code,
            'patient_alias' => $p->patient_alias,
            'status' => $p->display_status,
            'start_date' => optional($p->start_date)->toDateString(),
            'treatment_end_date' => optional($p->treatment_end_date)->toDateString(),
            'expires_at' => optional($p->expires_at)->toIso8601String(),
            'facility' => $p->facility ? [
                'id' => $p->facility->id,
                'name' => $p->facility->name,
                'type' => $p->facility->type,
                'address' => $p->facility->address,
                'stamp_url' => $p->facility->stamp_url,
            ] : null,
            'practitioner' => $p->user ? [
                'id' => $p->user->id,
                'name' => $p->user->name,
            ] : null,
            'items' => $p->items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'medication' => [
                        'name' => $item->medication?->name,
                        'form' => $item->medication?->form,
                        'color_hex' => $item->medication?->color_hex,
                    ],
                    'dosage_quantity' => $item->dosage_quantity,
                    'dosage_unit' => $item->dosage_unit,
                    'morning' => (bool) $item->morning,
                    'noon' => (bool) $item->noon,
                    'evening' => (bool) $item->evening,
                    'meal_condition' => $item->meal_condition,
                    'duration_days' => $item->duration_days,
                ];
            })->values(),
            'dispensed_at' => optional($p->dispensed_at)->toIso8601String(),
            'dispensed_by' => $p->dispensedBy ? $p->dispensedBy->name : null,
            'dispensed_facility' => $p->dispensedFacility ? $p->dispensedFacility->name : null,
            'already_dispensed' => (bool) $p->dispensed_at,
        ];
    }

    public function show(Request $request, string $token): JsonResponse
    {
        $p = $this->charger($token);
        AuditLog::record('pharmacy.prescription_viewed', $p, ['token_prefix' => substr($token, 0, 8), 'pharmacy_facility_id' => $request->user()?->facility_id]);
        if (! $p) {
            return response()->json(['message' => 'Ordonnance introuvable.'], 404);
        }
        return response()->json(['prescription' => $this->resume($p)]);
    }

    public function dispense(Request $request, string $token): JsonResponse
    {
        $p = $this->charger($token);
        AuditLog::record('pharmacy.dispense_attempt', $p, ['token_prefix' => substr($token, 0, 8), 'pharmacy_facility_id' => $request->user()?->facility_id]);
        if (! $p) {
            return response()->json(['message' => 'Ordonnance introuvable.'], 404);
        }

        if ($p->isCancelled()) {
            return response()->json(['message' => 'Ordonnance annulée : dispensation impossible.'], 422);
        }
        if ($p->isExpired()) {
            return response()->json(['message' => 'Ordonnance expirée : dispensation impossible.'], 422);
        }
        if ($p->dispensed_at) {
            return response()->json([
                'message' => 'Cette ordonnance a déjà été dispensée le ' . $p->dispensed_at->format('d/m/Y à H:i') . '.',
            ], 422);
        }

        $user = $request->user();
        $p->dispensed_at = now();
        $p->dispensed_by = $user->id;
        $p->dispensed_facility_id = $user->facility_id;
        $p->save();

        AuditLog::record('pharmacy.prescription_dispensed', $p, ['dispensed_by' => $user->id, 'dispensed_facility_id' => $user->facility_id]);

        $p = $this->charger($token);

        return response()->json([
            'message' => 'Ordonnance marquée comme dispensée.',
            'prescription' => $this->resume($p),
        ]);
    }
}