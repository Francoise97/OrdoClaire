<?php

namespace App\Services;

use App\Models\Prescription;
use App\Models\PrescriptionItem;
use Carbon\Carbon;
use Carbon\CarbonInterface;

class PrescriptionScheduleService
{
    /**
     * RG11 — Calcule la date d'expiration du lien patient : 7 jours après la fin du traitement.
     *
     * @param  array<int, array<string, mixed>>  $items
     */
    public function computeExpiresAt(CarbonInterface $startDate, array $items): Carbon
    {
        $maxDuration = collect($items)->max('duration_days') ?? 1;
        $graceDays = (int) config('ordoclaire.expiry_grace_days', 7);

        return Carbon::parse($startDate)
            ->startOfDay()
            ->addDays(max(0, (int) $maxDuration - 1))
            ->addDays($graceDays)
            ->endOfDay();
    }

    /**
     * RG8 — Observance du jour = prises validées / prises prévues × 100.
     * Retourne aussi les métriques globales sur l'ensemble du traitement écoulé.
     *
     * @return array<string, mixed>
     */
    public function computeAdherence(Prescription $prescription, ?CarbonInterface $referenceDate = null): array
    {
        $prescription->loadMissing(['items.intakeLogs', 'items.medication']);
        $today = ($referenceDate ? Carbon::parse($referenceDate) : now())->startOfDay();
        $dateStr = $today->toDateString();

        $dailyExpected = 0;
        $dailyTaken = 0;

        $totalExpected = 0;
        $totalTaken = 0;

        foreach ($prescription->items as $item) {
            $slots = $item->activeSlots();
            $slotsCount = count($slots);

            $itemStart = Carbon::parse($prescription->start_date)->startOfDay();
            $itemEnd = $itemStart->copy()->addDays(max(0, $item->duration_days - 1));

            if ($today->betweenIncluded($itemStart, $itemEnd)) {
                $dailyExpected += $slotsCount;
                $dailyTaken += $item->intakeLogs
                    ->filter(fn ($log) => Carbon::parse($log->scheduled_date)->toDateString() === $dateStr
                        && in_array($log->time_slot, $slots, true))
                    ->count();
            }

            $totalExpected += $slotsCount * $item->duration_days;
            $totalTaken += $item->intakeLogs
                ->filter(fn ($log) => in_array($log->time_slot, $slots, true))
                ->count();
        }

        $dailyPercentage = $dailyExpected > 0
            ? (int) round(($dailyTaken / $dailyExpected) * 100)
            : 0;

        $overallPercentage = $totalExpected > 0
            ? (int) round(($totalTaken / $totalExpected) * 100)
            : 0;

        return [
            'date' => $dateStr,
            'daily' => [
                'taken' => $dailyTaken,
                'expected' => $dailyExpected,
                'percentage' => min(100, $dailyPercentage),
            ],
            'overall' => [
                'taken' => $totalTaken,
                'expected' => $totalExpected,
                'percentage' => min(100, $overallPercentage),
            ],
        ];
    }

    /**
     * Construit la liste des créneaux actifs pour un médicament à une date donnée.
     *
     * @return array<int, array<string, mixed>>
     */
    public function buildItemSlotsForDate(PrescriptionItem $item, CarbonInterface $date): array
    {
        $prescription = $item->prescription;
        $day = Carbon::parse($date)->startOfDay();
        $start = Carbon::parse($prescription->start_date)->startOfDay();
        $end = $start->copy()->addDays(max(0, $item->duration_days - 1));
        $dateStr = $day->toDateString();

        $isActiveOnDate = $day->betweenIncluded($start, $end);
        $slots = [];

        foreach ($item->activeSlots() as $slot) {
            $log = $item->intakeLogs->first(
                fn ($l) => Carbon::parse($l->scheduled_date)->toDateString() === $dateStr
                    && $l->time_slot === $slot
            );

            $slots[] = [
                'time_slot' => $slot,
                'active_today' => $isActiveOnDate,
                'taken' => (bool) $log,
                'taken_at' => $log?->taken_at?->toISOString(),
            ];
        }

        return $slots;
    }
}
