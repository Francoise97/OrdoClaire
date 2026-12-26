# Dossier de conception — OrdoClaire

Ce document formalise l'architecture, les diagrammes UML, le MCD/MLD et la stratégie de sécurité d'**OrdoClaire**.

## 1. Architecture générale

```mermaid
flowchart LR
    subgraph Client["Frontend SPA / PWA (React 19 + Vite + Tailwind)"]
        AuthUI["Espace Public\n/login, /register"]
        StaffUI["Espace Établissement\n/dashboard, /prescriptions/*, /team"]
        AdminUI["Espace Admin\n/admin/facilities, /medications, /audio"]
        PatientUI["Espace Patient Mobile\n/o/:token (sans compte)"]
    end

    subgraph API["Backend API REST (Laravel 12, /api/v1)"]
        Sanctum["Sanctum SPA\n(HttpOnly + CSRF + RateLimit)"]
        Middleware["Role & is_verified\nMiddlewares"]
        Scope["Eloquent Global Scope\n(facility_id)"]
        SchedSvc["PrescriptionScheduleService\n(RG8, RG11)"]
        AudioSvc["AudioAssemblyService\n(RG7, 17 segments)"]
        PdfSvc["DomPDF + QR Code\n(Fiche imprimable)"]
    end

    subgraph Data["Stockage"]
        MySQL[("MySQL 8\n7 tables métier + Spatie")]
        Storage["Storage public\n51 fichiers MP3 (fr/ee/kbp)"]
    end

    AuthUI --> Sanctum
    StaffUI --> Sanctum --> Middleware --> Scope
    AdminUI --> Sanctum --> Middleware
    PatientUI --> SchedSvc
    PatientUI --> AudioSvc
    Scope --> SchedSvc
    Scope --> AudioSvc
    Scope --> PdfSvc
    SchedSvc --> MySQL
    AudioSvc --> MySQL
    AudioSvc --> Storage
    PdfSvc --> MySQL
```

## 2. Diagramme de cas d'utilisation (UML)

```mermaid
flowchart LR
    Admin["Admin"]
    Resp["Responsable\nd'établissement"]
    Prat["Praticien"]
    Pat["Patient\n(QR Code / Lien)"]

    subgraph OrdoClaire["Système OrdoClaire"]
        UC1(("S'inscrire en tant\nqu'établissement"))
        UC2(("Se connecter\n(Sanctum)"))
        UC3(("Valider / suspendre\nun établissement"))
        UC4(("Gérer le catalogue\ndes médicaments"))
        UC5(("Gérer les 51\nsegments audio"))
        UC6(("Gérer les praticiens\nde l'établissement"))
        UC7(("Créer une ordonnance\n+ QR Code + PDF"))
        UC8(("Consulter les ordonnances\net l'observance"))
        UC9(("Annuler une\nordonnance"))
        UC10(("Ouvrir l'ordonnance\nvia UUID v4"))
        UC11(("Choisir la langue\n(FR / Éwé / Kabyè)"))
        UC12(("Écouter la consigne\nvocale assemblée"))
        UC13(("Valider une prise\n(1 clic)"))
    end

    Resp --> UC1
    Resp --> UC2
    Prat --> UC2
    Admin --> UC2

    Admin --> UC3
    Admin --> UC4
    Admin --> UC5

    Resp --> UC6
    Resp --> UC7
    Resp --> UC8
    Resp --> UC9

    Prat --> UC7
    Prat --> UC8
    Prat --> UC9

    Pat --> UC10
    Pat --> UC11
    Pat --> UC12
    Pat --> UC13
```

## 3. Diagramme de classes métier

```mermaid
classDiagram
    class Facility {
        +bigint id
        +string name
        +enum type
        +string registration_number
        +string address
        +enum status
        +bool is_verified
        +users()
        +prescriptions()
    }

    class User {
        +bigint id
        +bigint facility_id
        +string name
        +string specialty
        +string email
        +string password
        +bool is_active
        +facility()
        +prescriptions()
        +hasRole(role)
    }

    class Medication {
        +bigint id
        +string name
        +enum form
        +string color_hex
        +text warnings
        +bool is_active
        +prescriptionItems()
    }

    class Prescription {
        +bigint id
        +bigint facility_id
        +bigint user_id
        +uuid access_token
        +string patient_alias
        +enum preferred_language
        +enum status
        +date start_date
        +datetime expires_at
        +items()
        +isExpired() bool
        +isCancelled() bool
    }

    class PrescriptionItem {
        +bigint id
        +bigint prescription_id
        +bigint medication_id
        +decimal dosage_quantity
        +string dosage_unit
        +string audio_qty_key
        +bool morning
        +bool noon
        +bool evening
        +enum meal_condition
        +int duration_days
        +medication()
        +intakeLogs()
    }

    class IntakeLog {
        +bigint id
        +bigint prescription_item_id
        +date scheduled_date
        +enum time_slot
        +datetime taken_at
    }

    class AudioSegment {
        +bigint id
        +string segment_key
        +enum language
        +string label_fr
        +string file_path
        +int duration_ms
    }

    Facility "1" --> "*" User : rattache (RG1)
    Facility "1" --> "*" Prescription : cloisonne (RG3)
    User "1" --> "*" Prescription : émet
    Prescription "1" *-- "1..*" PrescriptionItem : contient
    Medication "1" --> "*" PrescriptionItem : référence
    PrescriptionItem "1" *-- "*" IntakeLog : génère
```

## 4. Diagramme de séquence — Création puis consultation patient

```mermaid
sequenceDiagram
    actor P as Praticien
    participant FE as SPA React
    participant BE as API Laravel 12
    participant DB as MySQL 8
    actor Pa as Patient (Mobile)

    P->>FE: Remplit patient_alias, langue, lignes posologiques
    FE->>BE: POST /api/v1/prescriptions
    BE->>BE: Vérifie role + is_verified (RG2) + dosages audio (RG7)
    BE->>DB: INSERT prescriptions (UUID v4, expires_at = fin + 7j)
    BE->>DB: INSERT prescription_items
    BE-->>FE: 201 Created (ordonnance + access_token + URL)
    FE->>P: Affiche QR Code (qrcode.react) + bouton PDF

    Pa->>FE: Scanne QR Code → /o/{access_token}
    FE->>BE: GET /api/v1/o/{access_token}?lang=ee
    BE->>DB: Charge ordonnance, items, intake_logs, audio_segments
    BE->>BE: Vérifie non annulée (RG10) et non expirée (RG11)
    BE->>BE: AudioAssemblyService assemble la séquence MP3 (RG7)
    BE->>BE: PrescriptionScheduleService calcule l'observance (RG8)
    BE-->>FE: 200 OK (planning, pictogrammes, URLs audio, progression)

    Pa->>FE: Clique « J'ai pris ce médicament »
    FE->>BE: POST /api/v1/o/{access_token}/intakes
    BE->>DB: UPSERT intake_logs (unique item+date+slot)
    BE-->>FE: 200 OK (nouvelle observance du jour et globale)
```

## 5. Modèle Conceptuel & Logique de Données (MCD / MLD)

### Tables métier (7) + Spatie Laravel Permission (5)

- **facilities**(`id`, `name`, `type`, `registration_number` UNIQUE, `address`, `is_verified`, `is_suspended`, `verified_at`, `created_at`, `updated_at`)
- **users**(`id`, `facility_id` FK nullable → `facilities.id`, `name`, `specialty`, `email` UNIQUE, `password`, `is_active`, `remember_token`, `created_at`, `updated_at`)
- **medications**(`id`, `name`, `form`, `color_hex`, `warnings`, `is_active`, `created_at`, `updated_at`)
- **prescriptions**(`id`, `facility_id` FK, `user_id` FK, `access_token` CHAR(36) UNIQUE UUID v4, `patient_alias`, `preferred_language`, `status`, `start_date`, `expires_at`, `cancelled_at`, `created_at`, `updated_at`)
- **prescription_items**(`id`, `prescription_id` FK, `medication_id` FK, `dosage_quantity`, `dosage_unit`, `audio_qty_key`, `morning`, `noon`, `evening`, `meal_condition`, `duration_days`, `created_at`, `updated_at`)
- **intake_logs**(`id`, `prescription_item_id` FK, `scheduled_date`, `time_slot`, `taken_at`, `created_at`, `updated_at`) — **UNIQUE(`prescription_item_id`, `scheduled_date`, `time_slot`)**
- **audio_segments**(`id`, `segment_key`, `language`, `label_fr`, `file_path`, `duration_ms`, `created_at`, `updated_at`) — **UNIQUE(`segment_key`, `language`)**
- Tables Spatie : `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions`.

### Règles de gestion mappées en code

| Règle | Implémentation exacte |
| --- | --- |
| **RG1** | Tout `responsable` / `praticien` doit avoir `facility_id` non nul (validation serveur + contrainte logique). |
| **RG2** | Middleware `facility.verified` (`EnsureFacilityIsVerified`) bloque les requêtes métier avec `403` tant que `is_verified = false` ou `is_suspended = true`. |
| **RG3** | Trait `BelongsToFacility` + Global Scope `FacilityScope` sur `Prescription` (et vérification de propriété sur `User` équipe). |
| **RG4** | `access_token` généré côté serveur via `Str::uuid()->toString()` (UUID v4). |
| **RG5** | Routes publiques `/api/v1/o/{token}` uniquement en lecture + validation d'une prise sur les items de *cette* ordonnance. |
| **RG6** | `StorePrescriptionRequest` impose `dosage_quantity`, `dosage_unit`, au moins un booléen parmi `morning`/`noon`/`evening`, `meal_condition`, `duration_days` ∈ [1, 365]. |
| **RG7** | Config `config/ordoclaire.php` définit la liste exacte des doses autorisées reliées aux 9 clés `qty_*`. `AudioAssemblyService` assemble `action_take` → `qty_*` → `slot_*` → `meal_*` → `warning_follow`. |
| **RG8** | `PrescriptionScheduleService::computeAdherence()` : `round(prises_validées / prises_prévues * 100)` pour le jour courant (et cumul sur la période écoulée). |
| **RG9** | `RateLimiter::for('login', ...)` à 5 tentatives/min par `(email, IP)` + `throttle:api` sur les routes publiques. |
| **RG10** | Si `status === 'cancelled'`, l'API patient renvoie `cancelled: true` et un tableau `items: []` (aucune consigne ni audio exposé). |
| **RG11** | `expires_at = start_date + max(duration_days) + 7 jours` à `23:59:59`. Si `now() > expires_at`, l'API renvoie `410 Gone` (ou `expired: true` sans consignes). |

## 6. Ordre de montage audio (`AudioAssemblyService`)

Pour une ligne prescrite (`dosage`, `morning/noon/evening`, `meal_condition`) dans une langue `lang ∈ {fr, ee, kbp}` :

1. `action_take` (*Prends*)
2. `qty_{...}` (ex. `qty_1_tab` → *un comprimé*)
3. Moments cochés dans l'ordre : `slot_morning` (*le matin*), `slot_noon` (*à midi*), `slot_evening` (*le soir*)
4. Condition de repas : `meal_before` | `meal_after` | `meal_any`
5. `warning_follow` (*Suis le traitement pendant la durée indiquée par le soignant*)

En mode onglet (*Matin*, *Midi*, *Soir*), l'API fournit aussi le segment ciblé `slot_audios[slot]` pour écouter uniquement la prise du moment sélectionné.

## 7. Sécurité & conformité (Loi togolaise n° 2019-014)

- Aucune identité civile complète, adresse ou numéro de sécurité sociale n'est collecté côté patient (uniquement `patient_alias` / prénom).
- Mots de passe hachés en **Bcrypt** (`Hash::make`).
- Protection **CSRF** Sanctum SPA + cookies `HttpOnly`, `SameSite=Lax`.
- Échappement natif **XSS** dans React (pas de `dangerouslySetInnerHTML`).
- Requêtes préparées via **Eloquent** (protection SQLi).
- Logs d'erreurs sans exposer le `patient_alias` ni les détails d'infrastructure en production.
