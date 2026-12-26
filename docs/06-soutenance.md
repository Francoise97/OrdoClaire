# Support de soutenance — OrdoClaire (Slides & Démo 6 minutes)

## 1. Plan des diapositives (12 slides)

1. **Titre** — *OrdoClaire : une prise juste, un traitement bien suivi* · Plateforme visuelle et vocale (FR, éwé, kabyè) · FOLLY-ADJON Akouvi Dédé Françoise · ADN / Simplon.co 2026-2027.
2. **Contexte & problématique** — Ordonnances manuscrites (« 1-0-1 »), barrière linguistique, arrêts précoces des traitements, applications classiques trop complexes.
3. **Question centrale & cadre légal** — Protection des données (loi togolaise n° 2019-014, IPDCP) : pseudonyme/prénom, UUID v4, validation manuelle des établissements.
4. **Objectifs & étude de l'existant** — Tableau comparatif (Medisafe/MyTherapy, piluliers physiques, ordonnance papier vs OrdoClaire).
5. **Personas & acteurs** — Dr Mensah (médecin), Dr Koffi (pharmacien), Maman Akossiwa (68 ans, patiente), Afi (administratrice).
6. **Architecture technique** — Monorepo Laravel 12 (Sanctum SPA, Spatie Permission, DomPDF) + React 19 (Vite, Tailwind CSS, qrcode.react, Axios) + MySQL 8 + PWA.
7. **Conception & données** — MCD (7 tables métier + Spatie), Global Scope `facility_id` (RG3), `PrescriptionScheduleService` (RG8/RG11), `AudioAssemblyService` (RG7).
8. **Parcours UX / Maquettes corrigées** — Comparaison avant/après (inscription, admin, création en < 60 s, mobile patient).
9. **Démonstration live (6 min)** — Voir le script minuté ci-dessous (avec vidéo de secours prête).
10. **Qualité, tests & sécurité** — PHPUnit (cloisonnement inter-établissements, observance), Postman, tests sur smartphone réel, rate limiting RG9.
11. **Limites actuelles** — Dépendance au smartphone pour l'audio, lien accessible à tout détenteur, catalogue restreint, pas encore d'envoi SMS/WhatsApp automatique.
12. **Perspectives & conclusion** — SMS/WhatsApp, notifications push PWA, nouvelles langues (mina, kotokoli, moba), interconnexion stock pharmacie.

## 2. Script minuté de la démonstration (6 minutes)

| Timing | Étape | Actions précises | Message clé au jury |
| --- | --- | --- | --- |
| **0:00 – 0:45** (45 s) | Validation d'une clinique par l'Admin | Se connecter avec `admin@ordoclaire.tg`. Ouvrir `/admin/facilities`, montrer l'onglet *En attente*, vérifier le numéro d'agrément de **Clinique Sainte Marie** puis cliquer **Valider**. Montrer rapidement `/admin/medications` et `/admin/audio` (51 segments). | « Aucun établissement ne peut émettre tant que l'administrateur n'a pas vérifié son agrément (RG2). » |
| **0:45 – 2:15** (1 min 30) | Création d'une ordonnance de 2 médicaments + QR Code | Se connecter en tant que praticien (**CHU Lomé**). Cliquer **Nouvelle ordonnance**. Saisir *Maman Akossiwa*, langue **Éwé**. Ajouter : **Paracétamol 500 mg** (1 comprimé, matin/midi/soir, après repas, 7 jours) + **Amoxicilline 1 g** (1 comprimé, matin/soir, après repas, 7 jours). Relire → Confirmer → QR Code affiché. | « En moins de 60 secondes, les seules doses couvertes par un audio sont proposées (RG7), aucune donnée civile sensible n'est collectée. » |
| **2:15 – 3:00** (45 s) | Scan avec un smartphone | Scanner le QR Code à l'écran (ou ouvrir le lien `/o/{uuid}`). Montrer qu'aucun compte ni mot de passe n'est demandé. | « Zéro friction pour le patient : même QR Code entre hôpital, pharmacie et domicile. » |
| **3:00 – 5:00** (2 min) | Écoute en éwé / kabyè & validation d'une prise | Naviguer entre les onglets *Matin*, *Midi*, *Soir*, montrer les pictogrammes (soleil, lune, comprimés dessinés, repas). Basculer **Éwé** / **Kabyè** / **Français**, cliquer **Écouter**. Cliquer **J'ai pris ce médicament** sur une prise du matin et montrer la barre de progression mise à jour. | « Assemblage vocal dynamique à partir de 51 segments courts + validation en 1 clic et suivi en temps réel. » |
| **5:00 – 6:00** (1 min) | Observance côté praticien & fiche PDF | Retourner sur `/prescriptions/:id`. Rafraîchir pour montrer la progression actualisée (RG8). Télécharger la **fiche PDF** (QR Code + pictogrammes). Rappeler l'annulation (RG10) et le cloisonnement (RG3). | « Boucle complète soignant–patient avec traçabilité et fiche imprimable pour ceux sans smartphone. » |

## 3. Plan B (panne internet)

- Faire tourner l'application en local (`127.0.0.1` + IP LAN Wi-Fi hotspot téléphone pour le scan QR).
- Préparer une **vidéo de secours de 3 min** (enregistrement d'écran PC + smartphone) en cas de coupure matérielle.
- Préparer la collection Postman et les résultats `php artisan test` en capture d'écran.

## 4. Comptes de démonstration (Seeder)

| Rôle | Email | Mot de passe | Établissement |
| --- | --- | --- | --- |
| **Admin** | `admin@ordoclaire.tg` | `Password123!` | — |
| **Responsable** (validé) | `direction@chulome.tg` | `Password123!` | CHU Lomé (validé) |
| **Praticien** (validé) | `mensah@chulome.tg` | `Password123!` | CHU Lomé (validé) |
| **Responsable** (validé) | `pharma@etoile.tg` | `Password123!` | Pharmacie de l'Étoile (validée) |
| **Responsable** (en attente) | `contact@saintemarie.tg` | `Password123!` | Clinique Sainte Marie (en attente) |
