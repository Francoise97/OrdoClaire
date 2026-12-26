<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use App\Models\User;
use App\Services\PrescriptionScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request, PrescriptionScheduleService $scheduleService): JsonResponse
    {
        $user = $request->user();
        $since = now()->subDays(30);

        // Global Scope RG3 applique automatiquement le filtre facility_id
        $prescriptions = Prescription::with(['items.medication', 'items.intakeLogs', 'user'])
            ->latest()
            ->get();

        $totalLast30Days = $prescriptions->where('created_at', '>=', $since)->count();
        $activeCount = $prescriptions->filter(fn (Prescription $p) => $p->display_status === 'active')->count();
        $cancelledCount = $prescriptions->filter(fn (Prescription $p) => $p->isCancelled())->count();
        $completedCount = $prescriptions->filter(fn (Prescription $p) => $p->display_status === 'completed')->count();

        $adherenceSamples = $prescriptions
            ->filter(fn (Prescription $p) => $p->display_status === 'active')
            ->map(fn (Prescription $p) => $scheduleService->computeAdherence($p)['daily']['percentage']);

        $avgAdherence = $adherenceSamples->count() > 0
            ? (int) round($adherenceSamples->avg())
            : 0;

        $teamCount = User::query()->where('facility_id', $user->facility_id)->count();

        $recent = $prescriptions->take(6)->map(function (Prescription $p) use ($scheduleService) {
            $adherence = $scheduleService->computeAdherence($p);

            return [
                'id' => $p->id,
                'reference_code' => $p->reference_code,
                'patient_alias' => $p->patient_alias,
                'preferred_language' => $p->preferred_language,
                'status' => $p->status,
                'display_status' => $p->display_status,
                'start_date' => $p->start_date->toDateString(),
                'expires_at' => $p->expires_at->toISOString(),
                'medications_summary' => $p->items->pluck('medication.name')->filter()->implode(', '),
                'adherence_daily' => $adherence['daily'],
                'practitioner_name' => $p->user?->name,
                'created_at' => $p->created_at?->toISOString(),
            ];
        })->values();

        return response()->json([
            'stats' => [
                'prescriptions_30d' => $totalLast30Days,
                'prescriptions_total' => $prescriptions->count(),
                'active_count' => $activeCount,
                'completed_count' => $completedCount,
                'cancelled_count' => $cancelledCount,
                'team_count' => $teamCount,
                'avg_daily_adherence' => $avgAdherence,
            ],
            'recent_prescriptions' => $recent,
        ]);
    }
}
