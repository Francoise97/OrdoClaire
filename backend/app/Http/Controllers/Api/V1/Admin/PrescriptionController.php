<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrescriptionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Prescription::withoutGlobalScopes()
            ->with(['facility:id,name,type,stamp_path', 'user:id,name,email', 'dispensedFacility:id,name'])
            ->latest();

        if ($request->filled('facility_id')) {
            $query->where('facility_id', $request->integer('facility_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('q')) {
            $q = trim((string) $request->string('q'));
            $query->where(function ($sub) use ($q) {
                $sub->where('reference_code', 'like', '%' . $q . '%')
                    ->orWhere('patient_alias', 'like', '%' . $q . '%');
            });
        }

        $paginator = $query->paginate(50)->through(function (Prescription $p) {
            return [
                'id' => $p->id,
                'reference_code' => $p->reference_code,
                'patient_alias' => $p->patient_alias,
                'status' => $p->display_status,
                'start_date' => optional($p->start_date)->toDateString(),
                'expires_at' => optional($p->expires_at)->toIso8601String(),
                'access_token' => $p->access_token,
                'patient_url' => $p->patient_url,
                'facility' => $p->facility ? [
                    'id' => $p->facility->id,
                    'name' => $p->facility->name,
                    'type' => $p->facility->type,
                    'stamp_url' => $p->facility->stamp_url,
                ] : null,
                'practitioner' => $p->user ? [
                    'id' => $p->user->id,
                    'name' => $p->user->name,
                    'email' => $p->user->email,
                ] : null,
                'dispensed_at' => optional($p->dispensed_at)->toIso8601String(),
                'dispensed_facility' => optional($p->dispensedFacility)->name,
            ];
        });

        AuditLog::record('admin.prescriptions_listed', null, ['filters' => $request->only(['facility_id', 'status', 'q']), 'total' => $paginator->total()]);

        return response()->json($paginator);
    }
}