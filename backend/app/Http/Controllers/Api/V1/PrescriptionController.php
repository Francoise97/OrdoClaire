<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePrescriptionRequest;
use App\Models\Prescription;
use App\Services\PrescriptionScheduleService;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class PrescriptionController extends Controller
{
    public function index(Request $request, PrescriptionScheduleService $scheduleService): JsonResponse
    {
        $statusFilter = (string) $request->query('status', 'all');
        $search = trim((string) $request->query('search', ''));

        // Global Scope RG3 restreint automatiquement à facility_id
        $query = Prescription::with(['items.medication', 'items.intakeLogs', 'user'])
            ->latest();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('patient_alias', 'like', "%{$search}%")
                    ->orWhere('access_token', 'like', "%{$search}%")
                    ->orWhereHas('items.medication', fn ($mq) => $mq->where('name', 'like', "%{$search}%"));
            });
        }

        $items = $query->get()
            ->filter(function (Prescription $p) use ($statusFilter) {
                if ($statusFilter === 'all' || $statusFilter === '') {
                    return true;
                }

                return $p->display_status === $statusFilter;
            })
            ->values()
            ->map(fn (Prescription $p) => $this->serializeSummary($p, $scheduleService));

        return response()->json(['data' => $items]);
    }

    public function store(StorePrescriptionRequest $request, PrescriptionScheduleService $scheduleService): JsonResponse
    {
        $data = $request->validated();
        $user = $request->user();
        $dosageOptions = config('ordoclaire.dosage_options', []);
        $startDate = Carbon::parse($data['start_date'])->startOfDay();
        $expiresAt = $scheduleService->computeExpiresAt($startDate, $data['items']);

        $prescription = DB::transaction(function () use ($data, $user, $dosageOptions, $startDate, $expiresAt) {
            $prescription = Prescription::create([
                'facility_id' => $user->facility_id,
                'user_id' => $user->id,
                'access_token' => (string) Str::uuid(), // RG4
                'patient_alias' => $data['patient_alias'],
                'preferred_language' => $data['preferred_language'],
                'status' => 'active',
                'start_date' => $startDate->toDateString(),
                'expires_at' => $expiresAt, // RG11
            ]);

            foreach ($data['items'] as $itemData) {
                $meta = $dosageOptions[$itemData['audio_qty_key']];
                $prescription->items()->create([
                    'medication_id' => $itemData['medication_id'],
                    'dosage_quantity' => $meta['quantity'],
                    'dosage_unit' => $meta['unit'],
                    'audio_qty_key' => $itemData['audio_qty_key'],
                    'morning' => (bool) $itemData['morning'],
                    'noon' => (bool) $itemData['noon'],
                    'evening' => (bool) $itemData['evening'],
                    'meal_condition' => $itemData['meal_condition'],
                    'duration_days' => (int) $itemData['duration_days'],
                ]);
            }

            return $prescription;
        });

        $prescription->load(['items.medication', 'items.intakeLogs', 'user', 'facility']);

        return response()->json([
            'message' => 'Ordonnance créée avec succès.',
            'data' => $this->serializeDetail($prescription, $scheduleService),
        ], 201);
    }

    public function show(int $id, PrescriptionScheduleService $scheduleService): JsonResponse
    {
        // Global Scope RG3 empêche d'accéder à l'ordonnance d'un autre établissement (404)
        $prescription = Prescription::with(['items.medication', 'items.intakeLogs', 'user', 'facility'])
            ->findOrFail($id);

        return response()->json([
            'data' => $this->serializeDetail($prescription, $scheduleService),
        ]);
    }

    public function cancel(int $id, PrescriptionScheduleService $scheduleService): JsonResponse
    {
        $prescription = Prescription::with(['items.medication', 'items.intakeLogs', 'user', 'facility'])
            ->findOrFail($id);

        if ($prescription->isCancelled()) {
            return response()->json(['message' => 'Cette ordonnance est déjà annulée.'], 422);
        }

        // RG10
        $prescription->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        return response()->json([
            'message' => 'Ordonnance annulée. Le lien patient n’affiche plus aucune consigne.',
            'data' => $this->serializeDetail($prescription->fresh(['items.medication', 'items.intakeLogs', 'user', 'facility']), $scheduleService),
        ]);
    }

    public function pdf(int $id): Response
    {
        $prescription = Prescription::with(['items.medication', 'user', 'facility'])
            ->findOrFail($id);

        $qrSvgDataUri = $this->generateQrDataUri($prescription->patient_url);

        $pdf = Pdf::loadView('pdf.prescription', [
            'prescription' => $prescription,
            'qrDataUri' => $qrSvgDataUri,
        ])->setPaper('a4');

        return $pdf->download("ordoclaire-{$prescription->reference_code}.pdf");
    }

    private function generateQrDataUri(string $url): string
    {
        $options = new QROptions([
            'outputType' => QRCode::OUTPUT_IMAGE_SVG,
            'eccLevel' => QRCode::ECC_M,
            'scale' => 6,
            'imageBase64' => true,
        ]);

        return (new QRCode($options))->render($url);
    }

    private function serializeSummary(Prescription $p, PrescriptionScheduleService $scheduleService): array
    {
        $adherence = $scheduleService->computeAdherence($p);

        return [
            'id' => $p->id,
            'reference_code' => $p->reference_code,
            'access_token' => $p->access_token,
            'patient_alias' => $p->patient_alias,
            'preferred_language' => $p->preferred_language,
            'status' => $p->status,
            'display_status' => $p->display_status,
            'start_date' => $p->start_date->toDateString(),
            'treatment_end_date' => $p->treatment_end_date->toDateString(),
            'expires_at' => $p->expires_at->toISOString(),
            'medications_summary' => $p->items->pluck('medication.name')->filter()->implode(', '),
            'items_count' => $p->items->count(),
            'adherence_daily' => $adherence['daily'],
            'adherence_overall' => $adherence['overall'],
            'practitioner_name' => $p->user?->name,
            'created_at' => $p->created_at?->toISOString(),
        ];
    }

    private function serializeDetail(Prescription $p, PrescriptionScheduleService $scheduleService): array
    {
        $adherence = $scheduleService->computeAdherence($p);

        return array_merge($this->serializeSummary($p, $scheduleService), [
            'patient_url' => $p->patient_url,
            'cancelled_at' => $p->cancelled_at?->toISOString(),
            'facility' => $p->facility ? [
                'id' => $p->facility->id,
                'name' => $p->facility->name,
                'type' => $p->facility->type,
                'address' => $p->facility->address,
            ] : null,
            'practitioner' => $p->user ? [
                'id' => $p->user->id,
                'name' => $p->user->name,
                'specialty' => $p->user->specialty,
            ] : null,
            'adherence' => $adherence,
            'items' => $p->items->map(fn ($item) => [
                'id' => $item->id,
                'medication_id' => $item->medication_id,
                'medication' => [
                    'id' => $item->medication->id,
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
                'intake_logs_count' => $item->intakeLogs->count(),
            ])->values(),
        ]);
    }
}
