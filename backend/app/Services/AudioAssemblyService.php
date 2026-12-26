<?php

namespace App\Services;

use App\Models\AudioSegment;
use App\Models\PrescriptionItem;

/**
 * RG7 — Assemblage séquentiel des consignes vocales à partir des 17 segments pré-enregistrés.
 */
class AudioAssemblyService
{
    /**
     * Retourne la séquence ordonnée des segments pour une ligne et une langue données.
     *
     * @param  string|null  $onlySlot  Si fourni ('morning', 'noon', 'evening'), ne lit que ce moment.
     * @return array<string, mixed>
     */
    public function assembleForItem(PrescriptionItem $item, string $language, ?string $onlySlot = null): array
    {
        $lang = array_key_exists($language, config('ordoclaire.languages', [])) ? $language : 'fr';

        $keys = ['action_take', $item->audio_qty_key];

        if ($onlySlot && in_array($onlySlot, $item->activeSlots(), true)) {
            $keys[] = $this->slotKey($onlySlot);
        } else {
            foreach ($item->activeSlots() as $slot) {
                $keys[] = $this->slotKey($slot);
            }
        }

        $keys[] = match ($item->meal_condition) {
            'before' => 'meal_before',
            'with_after' => 'meal_after',
            default => 'meal_any',
        };

        $keys[] = 'warning_follow';

        $segmentsByKey = AudioSegment::query()
            ->where('language', $lang)
            ->whereIn('segment_key', $keys)
            ->get()
            ->keyBy('segment_key');

        $labels = config('ordoclaire.audio_segments', []);
        $sequence = [];
        $allFilesAvailable = true;

        foreach ($keys as $key) {
            /** @var AudioSegment|null $segment */
            $segment = $segmentsByKey->get($key);
            $url = $segment?->url;

            if (! $url) {
                $allFilesAvailable = false;
            }

            $sequence[] = [
                'key' => $key,
                'language' => $lang,
                'label_fr' => $segment?->label_fr ?? ($labels[$key] ?? $key),
                'url' => $url,
                'available' => (bool) $url,
                'duration_ms' => $segment?->duration_ms,
            ];
        }

        $frenchText = collect($sequence)
            ->pluck('label_fr')
            ->implode(' ');

        return [
            'language' => $lang,
            'text_fr' => $frenchText,
            'all_files_available' => $allFilesAvailable,
            'segments' => $sequence,
        ];
    }

    private function slotKey(string $slot): string
    {
        return match ($slot) {
            'morning' => 'slot_morning',
            'noon' => 'slot_noon',
            'evening' => 'slot_evening',
            default => 'slot_morning',
        };
    }
}
