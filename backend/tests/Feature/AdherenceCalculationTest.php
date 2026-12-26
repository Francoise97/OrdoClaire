<?php

namespace Tests\Feature;

use App\Models\Facility;
use App\Models\IntakeLog;
use App\Models\Medication;
use App\Models\Prescription;
use App\Models\User;
use App\Services\PrescriptionScheduleService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * RG8 & RG11 — Vérifie le calcul de l'observance et la date d'expiration (+7j après fin).
 */
class AdherenceCalculationTest extends TestCase
{
    use RefreshDatabase;

    public function test_daily_and_overall_adherence_calculation(): void
    {
        $facility = Facility::factory()->create();
        $user = User::factory()->create(['facility_id' => $facility->id]);
        $med = Medication::create([
            'name' => 'Amoxicilline 1 g',
            'form' => 'tablet',
            'color_hex' => '#0EA5E9',
            'is_active' => true,
        ]);

        $today = now()->startOfDay();
        $prescription = Prescription::withoutGlobalScopes()->create([
            'facility_id' => $facility->id,
            'user_id' => $user->id,
            'patient_alias' => 'Kossi',
            'preferred_language' => 'fr',
            'status' => 'active',
            'start_date' => $today->toDateString(),
            'expires_at' => $today->copy()->addDays(13)->endOfDay(),
        ]);

        $item = $prescription->items()->create([
            'medication_id' => $med->id,
            'dosage_quantity' => 1,
            'dosage_unit' => 'comprimé',
            'audio_qty_key' => 'qty_1_tab',
            'morning' => true,
            'noon' => true,
            'evening' => true,
            'meal_condition' => 'with_after',
            'duration_days' => 2,
        ]);

        // 2 prises validées sur 3 prévues aujourd'hui = 67%
        IntakeLog::create([
            'prescription_item_id' => $item->id,
            'scheduled_date' => $today->toDateString(),
            'time_slot' => 'morning',
            'taken_at' => now(),
        ]);
        IntakeLog::create([
            'prescription_item_id' => $item->id,
            'scheduled_date' => $today->toDateString(),
            'time_slot' => 'noon',
            'taken_at' => now(),
        ]);

        $service = new PrescriptionScheduleService();
        $result = $service->computeAdherence($prescription, $today);

        $this->assertSame(2, $result['daily']['taken']);
        $this->assertSame(3, $result['daily']['expected']);
        $this->assertSame(67, $result['daily']['percentage']);
        $this->assertSame(6, $result['overall']['expected']);
        $this->assertSame(33, $result['overall']['percentage']);
    }

    public function test_expiration_is_7_days_after_longest_treatment(): void
    {
        $service = new PrescriptionScheduleService();
        $start = now()->setDate(2026, 12, 15)->startOfDay();

        $expires = $service->computeExpiresAt($start, [
            ['duration_days' => 5],
            ['duration_days' => 7],
        ]);

        // 7 jours de traitement : du 15 au 21 décembre inclus + 7 jours = 28 décembre 23:59:59
        $this->assertSame('2026-12-28', $expires->toDateString());
    }
}
