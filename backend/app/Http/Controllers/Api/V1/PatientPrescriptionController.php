<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\RecordIntakeRequest;
use App\Models\IntakeLog;
use App\Models\Prescription;
use App\Models\AuditLog;
use App\Services\AudioAssemblyService;
use App\Services\PrescriptionScheduleService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * F-U1 à F-U4 — Routes publiques patient (sans compte ni mot de passe, RG4, RG5).
 */
class PatientPrescriptionController extends Controller
{
    public function show(
        Request $request,
        string $token,
        PrescriptionScheduleService $scheduleService,
        AudioAssemblyService $audioService
    ): JsonResponse {
        $prescription = Prescription::withoutGlobalScopes()
            ->with(['items.medication', 'items.intakeLogs', 'facility', 'user', 'dispensedBy', 'dispensedFacility'])
            ->where('access_token', $token)
            ->first();
        AuditLog::record('prescription.viewed_patient_link', $prescription, ['token_prefix' => substr($token, 0, 8)]);

        if (! $prescription) {
            return response()->json([
                'message' => 'Lien d’ordonnance introuvable.',
                'state' => 'not_found',
            ], 404);
        }

        // RG10 — Une ordonnance annulée l'indique au patient et n'affiche plus de consignes
        if ($prescription->isCancelled()) {
            return response()->json([
                'state' => 'cancelled',
                'patient_alias' => $prescription->patient_alias,
                'facility_name' => $prescription->facility?->name,
                'cancelled_at' => $prescription->cancelled_at?->toISOString(),
                'message' => 'Cette ordonnance a été annulée par le professionnel de santé. Veuillez contacter l’établissement.',
                'items' => [],
            ]);
        }

        // RG11 — Le lien expire 7 jours après la fin du traitement
        if ($prescription->isExpired()) {
            return response()->json([
                'state' => 'expired',
                'patient_alias' => $prescription->patient_alias,
                'facility_name' => $prescription->facility?->name,
                'expires_at' => $prescription->expires_at?->toISOString(),
                'message' => 'Ce lien d’ordonnance a expiré (7 jours après la fin du traitement).',
                'items' => [],
            ]);
        }

        $requestedLang = (string) $request->query('lang', $prescription->preferred_language);
        $language = array_key_exists($requestedLang, config('ordoclaire.languages', []))
            ? $requestedLang
            : $prescription->preferred_language;

        $referenceDate = $request->query('date')
            ? Carbon::parse((string) $request->query('date'))->startOfDay()
            : now()->startOfDay();

        $adherence = $scheduleService->computeAdherence($prescription, $referenceDate);

        $items = $prescription->items->map(function ($item) use ($scheduleService, $audioService, $referenceDate, $language) {
            $slotAudios = [];
            foreach ($item->activeSlots() as $slot) {
                $slotAudios[$slot] = $audioService->assembleForItem($item, $language, $slot);
            }

            return [
                'id' => $item->id,
                'medication' => [
                    'name' => $item->medication->name,
                    'form' => $item->medication->form,
                    'color_hex' => $item->medication->color_hex,
                    'warnings' => $item->medication->warnings,
                ],
                'dosage_quantity' => $item->dosage_quantity,
                'dosage_unit' => $item->dosage_unit,
                'audio_qty_key' => $item->audio_qty_key,
                'morning' => $item->morning,
                'noon' => $item->noon,
                'evening' => $item->evening,
                'meal_condition' => $item->meal_condition,
                'duration_days' => $item->duration_days,
                'slots' => $scheduleService->buildItemSlotsForDate($item, $referenceDate),
                'audio' => $audioService->assembleForItem($item, $language),
                'slot_audios' => $slotAudios,
            ];
        })->values();

        return response()->json([
            'state' => 'active',
            'reference_code' => $prescription->reference_code,
            'patient_alias' => $prescription->patient_alias,
            'preferred_language' => $prescription->preferred_language,
            'active_language' => $language,
            'facility_name' => $prescription->facility?->name,
            'practitioner_name' => $prescription->user?->name,
            'start_date' => $prescription->start_date?->toDateString(),
            'treatment_end_date' => $prescription->treatment_end_date?->toDateString(),
            'expires_at' => $prescription->expires_at?->toISOString(),
            'disclaimer' => 'OrdoClaire est un outil d’aide à l’observance fondé uniquement sur la saisie du professionnel de santé. Il ne pose aucun diagnostic et ne remplace pas un avis médical.',
            'adherence' => $adherence,
            'items' => $items,
        ]);
    }

    public function recordIntake(
        RecordIntakeRequest $request,
        string $token,
        PrescriptionScheduleService $scheduleService
    ): JsonResponse {
        $prescription = Prescription::withoutGlobalScopes()
            ->with(['items.intakeLogs', 'items.medication'])
            ->where('access_token', $token)
            ->first();

        AuditLog::record('prescription.intake_requested', $prescription, ['token_prefix' => substr($token, 0, 8), 'slot' => $request->input('time_slot'), 'date' => $request->input('scheduled_date')]);

        if (! $prescription) {
            return response()->json(['message' => 'Ordonnance introuvable.'], 404);
        }

        if ($prescription->isCancelled()) {
            return response()->json(['message' => 'Ordonnance annulée : aucune prise ne peut être enregistrée.'], 410);
        }

        if ($prescription->isExpired()) {
            return response()->json(['message' => 'Ce lien a expiré.'], 410);
        }

        $data = $request->validated();

        // RG5 — Vérifie que la ligne appartient strictement à l'ordonnance du jeton
        $item = $prescription->items->firstWhere('id', (int) $data['prescription_item_id']);
        if (! $item) {
            return response()->json(['message' => 'Médicament introuvable dans cette ordonnance.'], 404);
        }

        $slot = $data['time_slot'];
        if (! in_array($slot, $item->activeSlots(), true)) {
            return response()->json(['message' => 'Ce moment de prise ne fait pas partie de la prescription.'], 422);
        }

        $scheduledDate = isset($data['scheduled_date'])
            ? Carbon::parse($data['scheduled_date'])->toDateString()
            : now()->toDateString();

        $taken = $request->boolean('taken', true);

        if ($taken) {
            IntakeLog::updateOrCreate(
                [
                    'prescription_item_id' => $item->id,
                    'scheduled_date' => $scheduledDate,
                    'time_slot' => $slot,
                ],
                [
                    'taken_at' => now(),
                ]
            );
        } else {
            IntakeLog::where('prescription_item_id', $item->id)
                ->whereDate('scheduled_date', $scheduledDate)
                ->where('time_slot', $slot)
                ->delete();
        }

        $prescription->load('items.intakeLogs');
        $adherence = $scheduleService->computeAdherence($prescription, Carbon::parse($scheduledDate));

        return response()->json([
            'message' => $taken ? 'Prise enregistrée.' : 'Validation annulée.',
            'adherence' => $adherence,
        ]);
    }
}
