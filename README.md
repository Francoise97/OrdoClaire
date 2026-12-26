# OrdoClaire

> **Une prise juste, un traitement bien suivi**  
> Plateforme web responsive (PWA) d’aide à l’observance thérapeutique visuelle et vocale en **français**, **éwé** et **kabyè** pour hôpitaux, cliniques, CMS et pharmacies.

Projet de fin d’études — Développement Web & Mobile (**ADN / Simplon.co**, année académique 2026-2027)  
Présenté par : **FOLLY-ADJON Akouvi Dédé Françoise**

---

## Structure du monorepo

```text
ordoclaire/
├── backend/                     # API REST Laravel 12 (PHP 8.3+, Sanctum, Spatie, DomPDF)
├── frontend/                    # SPA / PWA React 19 + Vite + Tailwind CSS + qrcode.react + Axios
├── docs/
│   ├── 01-audit-coherence.md    # Audit détaillé maquette vs cahier des charges (12 écarts corrigés)
│   ├── 02-conception.md         # Architecture, UML (use cases, classes, séquence), MCD/MLD
│   ├── 03-schema.sql            # Script SQL MySQL 8 complet (7 tables métier + Spatie)
│   ├── 04-openapi.yaml          # Spécification OpenAPI 3.1 des endpoints /api/v1/
│   ├── 05-audio-scripts.md      # 17 segments × 3 langues (FR / éwé / kabyè) + guide audio
│   ├── 06-soutenance.md         # Plan des 12 slides + script démo 6 min + plan B
│   └── 07-postman-collection.json
└── README.md
```

---

## Démarrage rapide — Frontend (mode démo autonome immédiat)

Le frontend inclut un adaptateur local optionnel (`VITE_DEMO_MODE=true` dans `frontend/.env.local`) qui simule exactement l’API `/api/v1` dans le navigateur afin de tester immédiatement les **10 écrans** et les règles **RG1–RG11** même avant l’installation de PHP 8.3.

```bash
cd frontend
npm install
npm run dev
```

Ouvrez ensuite `http://localhost:5173`.

### Comptes de démonstration (`Password123!`)

| Rôle | Email | Établissement |
| --- | --- | --- |
| **Admin** | `admin@ordoclaire.tg` | — |
| **Responsable** (validé) | `direction@chulome.tg` | CHU Lomé |
| **Praticien** (validé) | `mensah@chulome.tg` | CHU Lomé |
| **Responsable** (validé) | `pharma@etoile.tg` | Pharmacie de l’Étoile |
| **Responsable** (en attente) | `contact@saintemarie.tg` | Clinique Sainte Marie |
| **Patient (accès QR direct)** | `/o/11111111-2222-4333-8444-555555555555` | Maman Akossiwa (CHU Lomé) |

---

## Démarrage complet — Backend Laravel 12 + MySQL 8

### Prérequis
- **PHP 8.3+** (avec extensions `pdo_mysql`, `mbstring`, `openssl`, `gd` ou `dom`)
- **Composer 2+**
- **MySQL 8**

> **Note importante sur ce poste :** XAMPP contient actuellement **PHP 8.0.30** alors que Laravel 12 exige **PHP 8.3+**. Installez PHP 8.3+ (via **Laragon**, **Laravel Herd**, ou mise à niveau XAMPP/PHP) avant d’exécuter `composer install`.

### Installation Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# Créez la base MySQL `ordoclaire` (ou importez ../docs/03-schema.sql)
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

### Lancer les tests automatisés (PHPUnit)

```bash
cd backend
php artisan test
```

Tests couverts :
- `FacilityIsolationTest` — cloisonnement inter-établissements (RG3)
- `AdherenceCalculationTest` — observance du jour & globale (RG8) + expiration +7j (RG11)
- `FacilityVerificationTest` — blocage avant validation Admin (RG2)
- `PatientAccessTest` — ordonnance annulée (RG10) et expirée (RG11)

### Connecter le Frontend au vrai Backend

Dans `frontend/.env.local` :

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_DEMO_MODE=false
```

---

## Pages de l'application

| Route | Accès | Rôle |
| --- | --- | --- |
| `/login` | Public | Connexion |
| `/register` | Public | Inscription d’un établissement |
| `/dashboard` | Praticien / Responsable | Tableau de bord & liste filtrable |
| `/prescriptions/create` | Praticien / Responsable | Assistant création, relecture & QR Code |
| `/prescriptions/:id` | Praticien / Responsable | Détail, PDF, observance, QR Code, annulation |
| `/team` | Responsable | Gestion des praticiens |
| `/o/:token` | Patient (sans compte) | Planning visuel, onglets Matin/Midi/Soir, audio FR/éwé/kabyè, validation 1 clic |
| `/admin/facilities` | Admin | Validation / suspension des établissements |
| `/admin/medications` | Admin | Catalogue des médicaments |
| `/admin/audio` | Admin | Gestion des 51 segments audio (17 clés × 3 langues) |

---

## Avertissement médical & données personnelles

OrdoClaire est un outil d’aide à l’observance fondé uniquement sur la saisie du professionnel de santé. Il ne pose aucun diagnostic et ne remplace pas un avis médical.  
Conformément à la loi togolaise **n° 2019-014 (IPDCP)**, aucune identité civile complète, adresse ou numéro de sécurité sociale n’est demandé au patient (uniquement un prénom/pseudonyme et un UUID v4).
