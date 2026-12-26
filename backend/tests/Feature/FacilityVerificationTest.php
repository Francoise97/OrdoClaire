<?php

namespace Tests\Feature;

use App\Models\Facility;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/**
 * RG2 — Un établissement en attente ou suspendu ne peut pas émettre d'ordonnance.
 */
class FacilityVerificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::firstOrCreate(['name' => 'admin']);
        Role::firstOrCreate(['name' => 'responsable']);
        Role::firstOrCreate(['name' => 'praticien']);
    }

    public function test_pending_facility_is_blocked_from_dashboard_and_prescriptions(): void
    {
        $pending = Facility::factory()->pending()->create();
        $user = User::factory()->create(['facility_id' => $pending->id]);
        $user->assignRole('responsable');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/dashboard')
            ->assertForbidden()
            ->assertJsonPath('code', 'FACILITY_PENDING');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/prescriptions')
            ->assertForbidden();
    }

    public function test_admin_can_verify_pending_facility(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('admin');
        $pending = Facility::factory()->pending()->create();

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/admin/facilities/{$pending->id}/verify")
            ->assertOk();

        $this->assertTrue($pending->fresh()->is_verified);
    }
}
