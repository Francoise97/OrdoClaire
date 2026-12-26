<?php

namespace Tests\Feature;

use App\Models\Facility;
use App\Models\Medication;
use App\Models\Prescription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * RG5, RG10 & RG11 — Accès patient public par UUID v4, annulation et expiration.
 */
class PatientAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_cancelled_prescription_hides_instructions(): void
    {
        $facility = Facility::factory()->create();
        $user = User::factory()->create(['facility_id' => $facility->id]);
        $med = Medication::create([
            'name' => 'Paracétamol 500 mg',
            'form' => 'tablet',
            'color_hex' => '#2563EB',
            'is_active' => true,
        ]);

        $prescription = Prescription::withoutGlobalScopes()->create([
            'facility_id' => $facility->id,
            'user_id' => $user->id,
            'patient_alias' => 'Akossiwa',
            'preferred_language' => 'ee',
            'status' => 'cancelled',
            'start_date' => now()->toDateString(),
            'expires_at' => now()->addDays(14),
            'cancelled_at' => now(),
        ]);

        $prescription->items()->create([
            'medication_id' => $med->id,
            'dosage_quantity' => 1,
            'dosage_unit' => 'comprimé',
            'audio_qty_key' => 'qty_1_tab',
            'morning' => true,
            'noon' => false,
            'evening' => true,
            'meal_condition' => 'any',
            'duration_days' => 5,
        ]);

        $this->getJson("/api/v1/o/{$prescription->access_token}")
            ->assertOk()
            ->assertJsonPath('state', 'cancelled')
            ->assertJsonCount(0, 'items');
    }

    public function test_expired_prescription_hides_instructions(): void
    {
        $facility = Facility::factory()->create();
        $user = User::factory()->create(['facility_id' => $facility->id]);

        $prescription = Prescription::withoutGlobalScopes()->create([
            'facility_id' => $facility->id,
            'user_id' => $user->id,
            'patient_alias' => 'Kodjo',
            'preferred_language' => 'fr',
            'status' => 'active',
            'start_date' => now()->subDays(20)->toDateString(),
            'expires_at' => now()->subDay(),
        ]);

        $this->getJson("/api/v1/o/{$prescription->access_token}")
            ->assertOk()
            ->assertJsonPath('state', 'expired')
            ->assertJsonCount(0, 'items');
    }
}
