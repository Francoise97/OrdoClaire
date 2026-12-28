<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientAccountController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $prescriptions = Prescription::withoutGlobalScopes()
            ->with(['items', 'facility'])
            ->where('patient_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        AuditLog::record('patient.prescriptions_listed', null, ['patient_id' => $user->id, 'count' => $prescriptions->count()]);

        return response()->json([
            'prescriptions' => $prescriptions->map(fn (Prescription $p) => $this->summary($p))->values(),
        ]);
    }

    public function claim(Request $request): JsonResponse
    {
        $data = $request->validate(['token' => ['required', 'string']]);
        $raw = trim($data['token']);

        if (preg_match('/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i', $raw, $m)) {
            $token = $m[0];
        } else {
            $token = $raw;
        }

        $prescription = Prescription::withoutGlobalScopes()
            ->where('access_token', $token)
            ->first();

        AuditLog::record('prescription.claim_attempt', $prescription, ['token_prefix' => substr($token, 0, 8)]);

        if (! $prescription) {
            return response()->json(['message' => 'Lien d’ordonnance introuvable.'], 404);
        }

        $user = $request->user();

        if ($prescription->patient_id && (int) $prescription->patient_id !== (int) $user->id) {
            return response()->json(['message' => 'Cette ordonnance est déjà rattachée à un autre compte patient.'], 403);
        }

        $prescription->patient_id = $user->id;
        $prescription->save();
        AuditLog::record('prescription.claimed_by_patient', $prescription, ['patient_id' => $user->id]);

        return response()->json([
            'message' => 'Ordonnance ajoutée à votre compte.',
            'prescription' => $this->summary($prescription),
        ]);
    }

    private function summary(Prescription $p): array
    {
        return [
            'id' => $p->id,
            'reference_code' => $p->reference_code,
            'patient_alias' => $p->patient_alias,
            'status' => $p->display_status,
            'start_date' => optional($p->start_date)->toDateString(),
            'expires_at' => optional($p->expires_at)->toIso8601String(),
            'access_token' => $p->access_token,
            'patient_url' => $p->patient_url,
            'facility' => optional($p->facility)->name,
            'items_count' => $p->items->count(),
        ];
    }
}