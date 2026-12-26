<?php

namespace Tests\Feature;

use App\Models\Facility;
use App\Models\Medication;
use App\Models\Prescription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/**
 * RG3 — Vérifie le cloisonnement strict des ordonnances entre établissements.
 */
class FacilityIsolationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::firstOrCreate(['name' => 'admin']);
        Role::firstOrCreate(['name' => 'responsable']);
        Role::firstOrCreate(['name' => 'praticien']);
    }

    public function test_facility_a_cannot_view_or_cancel_facility_b_prescription(): void
    {
        $facilityA = Facility::factory()->create();
        $facilityB = Facility::factory()->create();

        $userA = User::factory()->create(['facility_id' => $facilityA->id]);
        $userA->assignRole('praticien');

        $userB = User::factory()->create(['facility_id' => $facilityB->id]);
        $userB->assignRole('praticien');

        $med = Medication::create([
            'name' => 'Paracétamol 500 mg',
            'form' => 'tablet',
            'color_hex' => '#2563EB',
            'is_active' => true,
        ]);

        $prescriptionB = Prescription::withoutGlobalScopes()->create([
            'facility_id' => $facilityB->id,
            'user_id' => $userB->id,
            'patient_alias' => 'Patient B',
            'preferred_language' => 'fr',
            'status' => 'active',
            'start_date' => now()->toDateString(),
            'expires_at' => now()->addDays(14),
        ]);

        $prescriptionB->items()->create([
            'medication_id' => $med->id,
            'dosage_quantity' => 1,
            'dosage_unit' => 'comprimé',
            'audio_qty_key' => 'qty_1_tab',
            'morning' => true,
            'noon' => false,
            'evening' => true,
            'meal_condition' => 'with_after',
            'duration_days' => 5,
        ]);

        $this->actingAs($userA, 'sanctum')
            ->getJson('/api/v1/prescriptions')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->actingAs($userA, 'sanctum')
            ->getJson("/api/v1/prescriptions/{$prescriptionB->id}")
            ->assertNotFound();

        $this->actingAs($userA, 'sanctum')
            ->postJson("/api/v1/prescriptions/{$prescriptionB->id}/cancel")
            ->assertNotFound();
    }

    public function test_practitioners_of_same_facility_share_prescriptions(): void
    {
        $facility = Facility::factory()->create();
        $p1 = User::factory()->create(['facility_id' => $facility->id]);
        $p1->assignRole('praticien');
        $p2 = User::factory()->create(['facility_id' => $facility->id]);
        $p2->assignRole('praticien');

        $prescription = Prescription::withoutGlobalScopes()->create([
            'facility_id' => $facility->id,
            'user_id' => $p1->id,
            'patient_alias' => 'Maman Akossiwa',
            'preferred_language' => 'ee',
            'status' => 'active',
            'start_date' => now()->toDateString(),
            'expires_at' => now()->addDays(14),
        ]);

        $this->actingAs($p2, 'sanctum')
            ->getJson("/api/v1/prescriptions/{$prescription->id}")
            ->assertOk()
            ->assertJsonPath('data.patient_alias', 'Maman Akossiwa');
    }
}
