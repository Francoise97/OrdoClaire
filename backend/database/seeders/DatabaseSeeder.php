<?php

namespace Database\Seeders;

use App\Models\AudioSegment;
use App\Models\Facility;
use App\Models\IntakeLog;
use App\Models\Medication;
use App\Models\Prescription;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $responsableRole = Role::firstOrCreate(['name' => 'responsable']);
        $praticienRole = Role::firstOrCreate(['name' => 'praticien']);

        // 1. Administrateur plateforme
        $admin = User::firstOrCreate(
            ['email' => 'admin@ordoclaire.tg'],
            [
                'facility_id' => null,
                'name' => 'Afi Administratrice',
                'specialty' => 'Administration OrdoClaire',
                'password' => Hash::make('Password123!'),
                'is_active' => true,
            ]
        );
        $admin->syncRoles([$adminRole]);

        // 2. Établissements (1 hôpital validé, 1 pharmacie validée, 1 clinique en attente)
        $chu = Facility::firstOrCreate(
            ['registration_number' => 'N° 2026-001'],
            [
                'name' => 'CHU Lomé',
                'type' => 'hospital',
                'address' => 'Boulevard des Armées, Tokoin, Lomé',
                'is_verified' => true,
                'is_suspended' => false,
                'verified_at' => now()->subDays(15),
            ]
        );

        $pharma = Facility::firstOrCreate(
            ['registration_number' => 'N° 2026-014'],
            [
                'name' => "Pharmacie de l'Étoile",
                'type' => 'pharmacy',
                'address' => 'Avenue de la Libération, Lomé',
                'is_verified' => true,
                'is_suspended' => false,
                'verified_at' => now()->subDays(10),
            ]
        );

        $clinique = Facility::firstOrCreate(
            ['registration_number' => 'N° 2026-042'],
            [
                'name' => 'Clinique Sainte Marie',
                'type' => 'clinic',
                'address' => 'Quartier Agoè, Lomé',
                'is_verified' => false,
                'is_suspended' => false,
                'verified_at' => null,
            ]
        );

        // 3. Utilisateurs d'établissements
        $chuResp = User::firstOrCreate(
            ['email' => 'direction@chulome.tg'],
            [
                'facility_id' => $chu->id,
                'name' => 'Dr. Mensah Koffi',
                'specialty' => 'Médecin chef',
                'password' => Hash::make('Password123!'),
                'is_active' => true,
            ]
        );
        $chuResp->syncRoles([$responsableRole]);

        $chuPrat = User::firstOrCreate(
            ['email' => 'mensah@chulome.tg'],
            [
                'facility_id' => $chu->id,
                'name' => 'Dr. Agbodjinou K.',
                'specialty' => 'Médecin généraliste',
                'password' => Hash::make('Password123!'),
                'is_active' => true,
            ]
        );
        $chuPrat->syncRoles([$praticienRole]);

        $pharmaResp = User::firstOrCreate(
            ['email' => 'pharma@etoile.tg'],
            [
                'facility_id' => $pharma->id,
                'name' => 'Dr. Dossou M.',
                'specialty' => 'Pharmacien titulaire',
                'password' => Hash::make('Password123!'),
                'is_active' => true,
            ]
        );
        $pharmaResp->syncRoles([$responsableRole]);

        $cliniqueResp = User::firstOrCreate(
            ['email' => 'contact@saintemarie.tg'],
            [
                'facility_id' => $clinique->id,
                'name' => 'Dr. Amavi K.',
                'specialty' => 'Directrice médicale',
                'password' => Hash::make('Password123!'),
                'is_active' => true,
            ]
        );
        $cliniqueResp->syncRoles([$responsableRole]);

        // 4. 15 médicaments courants au Togo
        $medicationsData = [
            ['name' => 'Paracétamol 500 mg', 'form' => 'tablet', 'color_hex' => '#2563EB', 'warnings' => 'Ne pas dépasser 3 g par jour chez l’adulte.'],
            ['name' => 'Amoxicilline 1 g', 'form' => 'tablet', 'color_hex' => '#0EA5E9', 'warnings' => 'Terminer la totalité de la cure prescrite.'],
            ['name' => 'Artéméther-Luméfantrine (Coartem)', 'form' => 'tablet', 'color_hex' => '#F59E0B', 'warnings' => 'À prendre idéalement avec un repas.'],
            ['name' => 'Ibuprofène 400 mg', 'form' => 'tablet', 'color_hex' => '#DC2626', 'warnings' => 'À prendre pendant ou juste après le repas.'],
            ['name' => 'Oméprazole 20 mg', 'form' => 'capsule', 'color_hex' => '#7C3AED', 'warnings' => 'À prendre avant le repas avec un verre d’eau.'],
            ['name' => 'Amoxicilline 500 mg', 'form' => 'capsule', 'color_hex' => '#0284C7', 'warnings' => 'Respecter les intervalles réguliers entre les prises.'],
            ['name' => 'Métronidazole 500 mg', 'form' => 'tablet', 'color_hex' => '#16A34A', 'warnings' => 'Éviter toute boisson alcoolisée pendant le traitement.'],
            ['name' => 'Ciprofloxacine 500 mg', 'form' => 'tablet', 'color_hex' => '#4F46E5', 'warnings' => 'Bien s’hydrater pendant la durée du traitement.'],
            ['name' => 'Amlodipine 5 mg', 'form' => 'tablet', 'color_hex' => '#0D9488', 'warnings' => 'Traitement chronique : ne pas arrêter sans avis médical.'],
            ['name' => 'Metformine 850 mg', 'form' => 'tablet', 'color_hex' => '#059669', 'warnings' => 'À prendre au cours des repas.'],
            ['name' => 'Cotrimoxazole 480 mg', 'form' => 'tablet', 'color_hex' => '#EA580C', 'warnings' => 'Boire beaucoup d’eau.'],
            ['name' => 'Fer + Acide folique', 'form' => 'tablet', 'color_hex' => '#991B1B', 'warnings' => 'Peut colorer les selles en noir (normal).'],
            ['name' => 'Sirop Paracétamol pédiatrique', 'form' => 'syrup', 'color_hex' => '#EC4899', 'warnings' => 'Bien agiter le flacon avant utilisation.'],
            ['name' => 'Carbocistéine sirop', 'form' => 'syrup', 'color_hex' => '#D97706', 'warnings' => 'Éviter de prendre tard le soir.'],
            ['name' => 'Tobramycine gouttes ophtalmiques', 'form' => 'drops', 'color_hex' => '#0891B2', 'warnings' => 'Ne pas toucher l’œil avec l’embout du flacon.'],
        ];

        $meds = collect($medicationsData)->mapWithKeys(function (array $data) {
            $med = Medication::firstOrCreate(['name' => $data['name']], $data);

            return [$med->name => $med];
        });

        // 5. Les 51 segments audio (17 clés × 3 langues)
        $segments = config('ordoclaire.audio_segments', []);
        foreach (['fr', 'ee', 'kbp'] as $lang) {
            foreach ($segments as $key => $labelFr) {
                AudioSegment::firstOrCreate(
                    ['segment_key' => $key, 'language' => $lang],
                    [
                        'label_fr' => $labelFr,
                        'file_path' => "audio/{$lang}/{$key}.mp3",
                        'duration_ms' => null,
                    ]
                );
            }
        }

        // 6. Ordonnance de démonstration au CHU Lomé
        if (Prescription::withoutGlobalScopes()->count() === 0) {
            $start = now()->startOfDay();
            $prescription = Prescription::withoutGlobalScopes()->create([
                'facility_id' => $chu->id,
                'user_id' => $chuPrat->id,
                'access_token' => '11111111-2222-4333-8444-555555555555',
                'patient_alias' => 'Maman Akossiwa',
                'preferred_language' => 'ee',
                'status' => 'active',
                'start_date' => $start,
                'expires_at' => $start->copy()->addDays(6 + 7)->endOfDay(),
            ]);

            $item1 = $prescription->items()->create([
                'medication_id' => $meds['Paracétamol 500 mg']->id,
                'dosage_quantity' => 1,
                'dosage_unit' => 'comprimé',
                'audio_qty_key' => 'qty_1_tab',
                'morning' => true,
                'noon' => true,
                'evening' => true,
                'meal_condition' => 'with_after',
                'duration_days' => 7,
            ]);

            $prescription->items()->create([
                'medication_id' => $meds['Amoxicilline 1 g']->id,
                'dosage_quantity' => 1,
                'dosage_unit' => 'comprimé',
                'audio_qty_key' => 'qty_1_tab',
                'morning' => true,
                'noon' => false,
                'evening' => true,
                'meal_condition' => 'with_after',
                'duration_days' => 7,
            ]);

            IntakeLog::create([
                'prescription_item_id' => $item1->id,
                'scheduled_date' => $start->toDateString(),
                'time_slot' => 'morning',
                'taken_at' => now()->subHours(2),
            ]);

            // Ordonnance isolée pour la Pharmacie de l'Étoile (test cloisonnement RG3)
            $pharmaPrescription = Prescription::withoutGlobalScopes()->create([
                'facility_id' => $pharma->id,
                'user_id' => $pharmaResp->id,
                'access_token' => (string) Str::uuid(),
                'patient_alias' => 'Papa Kodjo',
                'preferred_language' => 'kbp',
                'status' => 'active',
                'start_date' => $start,
                'expires_at' => $start->copy()->addDays(4 + 7)->endOfDay(),
            ]);

            $pharmaPrescription->items()->create([
                'medication_id' => $meds['Oméprazole 20 mg']->id,
                'dosage_quantity' => 1,
                'dosage_unit' => 'gélule',
                'audio_qty_key' => 'qty_1_caps',
                'morning' => true,
                'noon' => false,
                'evening' => false,
                'meal_condition' => 'before',
                'duration_days' => 5,
            ]);
        }
    }
}
