<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use Illuminate\Http\JsonResponse;

class PreviewController extends Controller
{
    public function tokens(): JsonResponse
    {
        $items = Prescription::withoutGlobalScopes()
            ->latest()
            ->take(12)
            ->get(['id', 'reference_code', 'access_token', 'patient_alias', 'start_date'])
            ->map(function (Prescription $p) {
                return [
                    'id' => $p->id,
                    'reference_code' => $p->reference_code,
                    'access_token' => $p->access_token,
                    'patient_alias' => $p->patient_alias,
                    'start_date' => optional($p->start_date)->toDateString(),
                ];
            })->values();

        return response()->json(['prescriptions' => $items]);
    }
}