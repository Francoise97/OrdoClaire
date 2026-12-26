<?php

return [
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    'languages' => [
        'fr' => 'Français',
        'ee' => 'Éwé',
        'kbp' => 'Kabyè',
    ],

    'facility_types' => [
        'hospital' => 'Hôpital',
        'clinic' => 'Clinique',
        'cms' => 'CMS',
        'pharmacy' => 'Pharmacie',
    ],

    /*
    |--------------------------------------------------------------------------
    | RG7 — Doses autorisées couvertes par un segment audio pré-enregistré
    |--------------------------------------------------------------------------
    | Seules ces options sont proposées à la saisie d'ordonnance.
    */
    'dosage_options' => [
        'qty_half_tab' => ['quantity' => 0.5, 'unit' => 'comprimé', 'form' => 'tablet', 'label' => '1/2 comprimé'],
        'qty_1_tab'    => ['quantity' => 1.0, 'unit' => 'comprimé', 'form' => 'tablet', 'label' => '1 comprimé'],
        'qty_2_tab'    => ['quantity' => 2.0, 'unit' => 'comprimés', 'form' => 'tablet', 'label' => '2 comprimés'],
        'qty_3_tab'    => ['quantity' => 3.0, 'unit' => 'comprimés', 'form' => 'tablet', 'label' => '3 comprimés'],
        'qty_1_caps'   => ['quantity' => 1.0, 'unit' => 'gélule', 'form' => 'capsule', 'label' => '1 gélule'],
        'qty_2_caps'   => ['quantity' => 2.0, 'unit' => 'gélules', 'form' => 'capsule', 'label' => '2 gélules'],
        'qty_1_spoon'  => ['quantity' => 1.0, 'unit' => 'cuillère', 'form' => 'syrup', 'label' => '1 cuillère'],
        'qty_2_spoon'  => ['quantity' => 2.0, 'unit' => 'cuillères', 'form' => 'syrup', 'label' => '2 cuillères'],
        'qty_drops'    => ['quantity' => 1.0, 'unit' => 'gouttes prescrites', 'form' => 'drops', 'label' => 'Les gouttes prescrites'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Annexe A — Les 17 clés de segments audio (× 3 langues = 51 fichiers MP3)
    |--------------------------------------------------------------------------
    */
    'audio_segments' => [
        'action_take'    => 'Prends',
        'qty_half_tab'   => 'un demi-comprimé',
        'qty_1_tab'      => 'un comprimé',
        'qty_2_tab'      => 'deux comprimés',
        'qty_3_tab'      => 'trois comprimés',
        'qty_1_caps'     => 'une gélule',
        'qty_2_caps'     => 'deux gélules',
        'qty_1_spoon'    => 'une cuillère',
        'qty_2_spoon'    => 'deux cuillères',
        'qty_drops'      => 'les gouttes prescrites',
        'slot_morning'   => 'le matin',
        'slot_noon'      => 'à midi',
        'slot_evening'   => 'le soir',
        'meal_before'    => 'avant de manger, à jeun',
        'meal_after'     => 'pendant ou juste après le repas',
        'meal_any'       => "à n'importe quel moment",
        'warning_follow' => 'Suis le traitement pendant la durée indiquée par le soignant',
    ],

    /*
    |--------------------------------------------------------------------------
    | RG11 — Durée de grâce après la fin du traitement (en jours)
    |--------------------------------------------------------------------------
    */
    'expiry_grace_days' => 7,
];
