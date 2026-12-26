import { AUDIO_SEGMENT_LABELS, AUDIO_SEGMENT_TEXTS, DOSAGE_OPTIONS, LANGUAGES } from '../constants/ordoclaire';
import { getAudioObjectUrl, saveAudioFile } from './audioBlobStore';

const STORAGE_KEY = 'ordoclaire_demo_db_v1';
const SESSION_KEY = 'ordoclaire_demo_user_id';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function buildInitialDb() {
  const today = todayStr();
  const audioSegments = [];
  let audioId = 1;
  for (const lang of ['fr', 'ee', 'kbp']) {
    for (const [key, labelFr] of Object.entries(AUDIO_SEGMENT_LABELS)) {
      audioSegments.push({
        id: audioId++,
        segment_key: key,
        language: lang,
        label_fr: labelFr,
        file_path: `audio/${lang}/${key}.mp3`,
        url: null,
        available: false,
        duration_ms: null,
        updated_at: new Date().toISOString(),
      });
    }
  }

  return {
    facilities: [
      {
        id: 1,
        name: 'CHU Lomé',
        type: 'hospital',
        registration_number: 'N° 2026-001',
        address: 'Boulevard des Armées, Tokoin, Lomé',
        is_verified: true,
        is_suspended: false,
        verified_at: new Date().toISOString(),
        created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
      },
      {
        id: 2,
        name: "Pharmacie de l'Étoile",
        type: 'pharmacy',
        registration_number: 'N° 2026-014',
        address: 'Avenue de la Libération, Lomé',
        is_verified: true,
        is_suspended: false,
        verified_at: new Date().toISOString(),
        created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
      },
      {
        id: 3,
        name: 'Clinique Sainte Marie',
        type: 'clinic',
        registration_number: 'N° 2026-042',
        address: 'Quartier Agoè, Lomé',
        is_verified: false,
        is_suspended: false,
        verified_at: null,
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ],
    users: [
      {
        id: 1,
        facility_id: null,
        name: 'Afi Administratrice',
        specialty: 'Administration OrdoClaire',
        email: 'admin@ordoclaire.tg',
        password: 'Password123!',
        is_active: true,
        roles: ['admin'],
      },
      {
        id: 2,
        facility_id: 1,
        name: 'Dr. Mensah Koffi',
        specialty: 'Médecin chef',
        email: 'direction@chulome.tg',
        password: 'Password123!',
        is_active: true,
        roles: ['responsable'],
      },
      {
        id: 3,
        facility_id: 1,
        name: 'Dr. Agbodjinou K.',
        specialty: 'Médecin généraliste',
        email: 'mensah@chulome.tg',
        password: 'Password123!',
        is_active: true,
        roles: ['praticien'],
      },
      {
        id: 4,
        facility_id: 1,
        name: 'Mme. Dossou M.',
        specialty: 'Pharmacienne',
        email: 'dossou@chulome.tg',
        password: 'Password123!',
        is_active: true,
        roles: ['praticien'],
      },
      {
        id: 5,
        facility_id: 1,
        name: 'Mlle. Koffi S.',
        specialty: 'Infirmière',
        email: 'koffi@chulome.tg',
        password: 'Password123!',
        is_active: true,
        roles: ['praticien'],
      },
      {
        id: 6,
        facility_id: 2,
        name: 'Dr. Lawson A.',
        specialty: 'Pharmacien titulaire',
        email: 'pharma@etoile.tg',
        password: 'Password123!',
        is_active: true,
        roles: ['responsable'],
      },
      {
        id: 7,
        facility_id: 3,
        name: 'Dr. Amavi K.',
        specialty: 'Directrice médicale',
        email: 'contact@saintemarie.tg',
        password: 'Password123!',
        is_active: true,
        roles: ['responsable'],
      },
    ],
    medications: [
      { id: 1, name: 'Paracétamol 500 mg', form: 'tablet', color_hex: '#2563EB', warnings: 'Ne pas dépasser 3 g par jour chez l’adulte.', is_active: true },
      { id: 2, name: 'Amoxicilline 1 g', form: 'tablet', color_hex: '#0EA5E9', warnings: 'Terminer la totalité de la cure prescrite.', is_active: true },
      { id: 3, name: 'Artéméther-Luméfantrine (Coartem)', form: 'tablet', color_hex: '#F59E0B', warnings: 'À prendre idéalement avec un repas.', is_active: true },
      { id: 4, name: 'Ibuprofène 400 mg', form: 'tablet', color_hex: '#DC2626', warnings: 'À prendre pendant ou juste après le repas.', is_active: true },
      { id: 5, name: 'Oméprazole 20 mg', form: 'capsule', color_hex: '#7C3AED', warnings: 'À prendre avant le repas avec un verre d’eau.', is_active: true },
      { id: 6, name: 'Amoxicilline 500 mg', form: 'capsule', color_hex: '#0284C7', warnings: 'Respecter les intervalles réguliers.', is_active: true },
      { id: 7, name: 'Métronidazole 500 mg', form: 'tablet', color_hex: '#16A34A', warnings: 'Éviter l’alcool pendant le traitement.', is_active: true },
      { id: 8, name: 'Ciprofloxacine 500 mg', form: 'tablet', color_hex: '#4F46E5', warnings: 'Bien s’hydrater pendant le traitement.', is_active: true },
      { id: 9, name: 'Amlodipine 5 mg', form: 'tablet', color_hex: '#0D9488', warnings: 'Ne pas arrêter sans avis médical.', is_active: true },
      { id: 10, name: 'Metformine 850 mg', form: 'tablet', color_hex: '#059669', warnings: 'À prendre au cours des repas.', is_active: true },
      { id: 11, name: 'Cotrimoxazole 480 mg', form: 'tablet', color_hex: '#EA580C', warnings: 'Boire beaucoup d’eau.', is_active: true },
      { id: 12, name: 'Fer + Acide folique', form: 'tablet', color_hex: '#991B1B', warnings: 'Peut colorer les selles en noir.', is_active: true },
      { id: 13, name: 'Sirop Paracétamol pédiatrique', form: 'syrup', color_hex: '#EC4899', warnings: 'Bien agiter le flacon avant emploi.', is_active: true },
      { id: 14, name: 'Carbocistéine sirop', form: 'syrup', color_hex: '#D97706', warnings: 'Éviter de prendre tard le soir.', is_active: true },
      { id: 15, name: 'Tobramycine gouttes ophtalmiques', form: 'drops', color_hex: '#0891B2', warnings: 'Ne pas toucher l’œil avec l’embout.', is_active: true },
    ],
    prescriptions: [
      {
        id: 1,
        facility_id: 1,
        user_id: 3,
        access_token: '11111111-2222-4333-8444-555555555555',
        patient_alias: 'Maman Akossiwa',
        preferred_language: 'ee',
        status: 'active',
        start_date: today,
        expires_at: `${addDays(today, 13)}T23:59:59.000Z`,
        cancelled_at: null,
        created_at: new Date().toISOString(),
        items: [
          {
            id: 1,
            medication_id: 1,
            dosage_quantity: 1,
            dosage_unit: 'comprimé',
            audio_qty_key: 'qty_1_tab',
            morning: true,
            noon: true,
            evening: true,
            meal_condition: 'with_after',
            duration_days: 7,
          },
          {
            id: 2,
            medication_id: 2,
            dosage_quantity: 1,
            dosage_unit: 'comprimé',
            audio_qty_key: 'qty_1_tab',
            morning: true,
            noon: false,
            evening: true,
            meal_condition: 'with_after',
            duration_days: 7,
          },
        ],
      },
      {
        id: 2,
        facility_id: 1,
        user_id: 2,
        access_token: '66666666-7777-4888-9999-000000000000',
        patient_alias: 'Papa Koffi',
        preferred_language: 'fr',
        status: 'active',
        start_date: addDays(today, -10),
        expires_at: `${addDays(today, 2)}T23:59:59.000Z`,
        cancelled_at: null,
        created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
        items: [
          {
            id: 3,
            medication_id: 4,
            dosage_quantity: 1,
            dosage_unit: 'comprimé',
            audio_qty_key: 'qty_1_tab',
            morning: true,
            noon: false,
            evening: true,
            meal_condition: 'with_after',
            duration_days: 5,
          },
        ],
      },
      {
        id: 3,
        facility_id: 1,
        user_id: 3,
        access_token: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
        patient_alias: 'Ablavi',
        preferred_language: 'kbp',
        status: 'cancelled',
        start_date: addDays(today, -2),
        expires_at: `${addDays(today, 10)}T23:59:59.000Z`,
        cancelled_at: new Date(Date.now() - 86400000).toISOString(),
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        items: [
          {
            id: 4,
            medication_id: 6,
            dosage_quantity: 1,
            dosage_unit: 'gélule',
            audio_qty_key: 'qty_1_caps',
            morning: true,
            noon: false,
            evening: true,
            meal_condition: 'any',
            duration_days: 5,
          },
        ],
      },
      {
        id: 4,
        facility_id: 2,
        user_id: 6,
        access_token: '99999999-8888-4777-8666-555555555555',
        patient_alias: 'Papa Kodjo',
        preferred_language: 'kbp',
        status: 'active',
        start_date: today,
        expires_at: `${addDays(today, 11)}T23:59:59.000Z`,
        cancelled_at: null,
        created_at: new Date().toISOString(),
        items: [
          {
            id: 5,
            medication_id: 5,
            dosage_quantity: 1,
            dosage_unit: 'gélule',
            audio_qty_key: 'qty_1_caps',
            morning: true,
            noon: false,
            evening: false,
            meal_condition: 'before',
            duration_days: 5,
          },
        ],
      },
    ],
    intakeLogs: [
      { id: 1, prescription_item_id: 1, scheduled_date: today, time_slot: 'morning', taken_at: new Date().toISOString() },
      { id: 2, prescription_item_id: 2, scheduled_date: today, time_slot: 'morning', taken_at: new Date().toISOString() },
    ],
    audioSegments,
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const initial = buildInitialDb();
  saveDb(initial);
  return initial;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

function getCurrentUser(db) {
  const uid = Number(localStorage.getItem(SESSION_KEY) || 0);
  if (!uid) return null;
  return db.users.find((u) => u.id === uid) || null;
}

function formatUser(db, user) {
  const facility = user.facility_id ? db.facilities.find((f) => f.id === user.facility_id) : null;
  return {
    id: user.id,
    name: user.name,
    specialty: user.specialty,
    email: user.email,
    is_active: user.is_active,
    roles: user.roles,
    facility: facility
      ? {
          id: facility.id,
          name: facility.name,
          type: facility.type,
          registration_number: facility.registration_number,
          address: facility.address,
          is_verified: facility.is_verified,
          is_suspended: facility.is_suspended,
          validation_status: facility.is_suspended ? 'suspended' : facility.is_verified ? 'verified' : 'pending',
        }
      : null,
  };
}

function getTreatmentEndDate(p) {
  const maxDays = Math.max(1, ...p.items.map((i) => Number(i.duration_days || 1)));
  return addDays(p.start_date, maxDays - 1);
}

function getDisplayStatus(p) {
  if (p.status === 'cancelled') return 'cancelled';
  if (new Date() > new Date(p.expires_at)) return 'expired';
  if (todayStr() > getTreatmentEndDate(p)) return 'completed';
  return 'active';
}

function activeSlots(item) {
  const list = [];
  if (item.morning) list.push('morning');
  if (item.noon) list.push('noon');
  if (item.evening) list.push('evening');
  return list;
}

function computeAdherence(db, p, refDate = todayStr()) {
  let dailyExpected = 0;
  let dailyTaken = 0;
  let totalExpected = 0;
  let totalTaken = 0;

  for (const item of p.items) {
    const slots = activeSlots(item);
    const end = addDays(p.start_date, Math.max(0, item.duration_days - 1));
    if (refDate >= p.start_date && refDate <= end) {
      dailyExpected += slots.length;
      dailyTaken += db.intakeLogs.filter(
        (l) => l.prescription_item_id === item.id && l.scheduled_date === refDate && slots.includes(l.time_slot)
      ).length;
    }
    totalExpected += slots.length * item.duration_days;
    totalTaken += db.intakeLogs.filter(
      (l) => l.prescription_item_id === item.id && slots.includes(l.time_slot)
    ).length;
  }

  return {
    date: refDate,
    daily: {
      taken: dailyTaken,
      expected: dailyExpected,
      percentage: dailyExpected > 0 ? Math.min(100, Math.round((dailyTaken / dailyExpected) * 100)) : 0,
    },
    overall: {
      taken: totalTaken,
      expected: totalExpected,
      percentage: totalExpected > 0 ? Math.min(100, Math.round((totalTaken / totalExpected) * 100)) : 0,
    },
  };
}

async function assembleAudio(item, lang, onlySlot = null) {
  const keys = ['action_take', item.audio_qty_key];
  const slots = onlySlot && activeSlots(item).includes(onlySlot) ? [onlySlot] : activeSlots(item);
  for (const s of slots) {
    keys.push(s === 'morning' ? 'slot_morning' : s === 'noon' ? 'slot_noon' : 'slot_evening');
  }
  keys.push(item.meal_condition === 'before' ? 'meal_before' : item.meal_condition === 'with_after' ? 'meal_after' : 'meal_any');
  keys.push('warning_follow');

  const localizedMap = AUDIO_SEGMENT_TEXTS[lang] || AUDIO_SEGMENT_LABELS;
  const segments = await Promise.all(
    keys.map(async (key) => {
      const storageKey = `${lang}_${key}`;
      const url = await getAudioObjectUrl(storageKey);
      return {
        key,
        language: lang,
        label: localizedMap[key] || AUDIO_SEGMENT_LABELS[key] || key,
        label_fr: AUDIO_SEGMENT_LABELS[key] || key,
        url,
        available: Boolean(url),
      };
    })
  );

  return {
    language: lang,
    text: segments.map((s) => s.label).join(' '),
    text_fr: segments.map((s) => s.label_fr).join(' '),
    all_files_available: segments.every((s) => s.available),
    segments,
  };
}

function refCode(p) {
  const year = p.start_date.slice(0, 4);
  return `ORD-${year}-${String(p.id).padStart(3, '0')}`;
}

function serializePrescriptionSummary(db, p) {
  const adherence = computeAdherence(db, p);
  const practitioner = db.users.find((u) => u.id === p.user_id);
  const medNames = p.items
    .map((i) => db.medications.find((m) => m.id === i.medication_id)?.name)
    .filter(Boolean)
    .join(', ');

  return {
    id: p.id,
    reference_code: refCode(p),
    access_token: p.access_token,
    patient_alias: p.patient_alias,
    preferred_language: p.preferred_language,
    status: p.status,
    display_status: getDisplayStatus(p),
    start_date: p.start_date,
    treatment_end_date: getTreatmentEndDate(p),
    expires_at: p.expires_at,
    medications_summary: medNames,
    items_count: p.items.length,
    adherence_daily: adherence.daily,
    adherence_overall: adherence.overall,
    practitioner_name: practitioner?.name || 'Praticien',
    created_at: p.created_at,
  };
}

function serializePrescriptionDetail(db, p) {
  const facility = db.facilities.find((f) => f.id === p.facility_id);
  const practitioner = db.users.find((u) => u.id === p.user_id);
  return {
    ...serializePrescriptionSummary(db, p),
    patient_url: `${window.location.origin}/o/${p.access_token}`,
    cancelled_at: p.cancelled_at,
    facility: facility ? { id: facility.id, name: facility.name, type: facility.type, address: facility.address } : null,
    practitioner: practitioner ? { id: practitioner.id, name: practitioner.name, specialty: practitioner.specialty } : null,
    adherence: computeAdherence(db, p),
    items: p.items.map((item) => {
      const med = db.medications.find((m) => m.id === item.medication_id);
      return {
        ...item,
        medication: med,
        intake_logs_count: db.intakeLogs.filter((l) => l.prescription_item_id === item.id).length,
      };
    }),
  };
}

function makeError(status, message, code) {
  const err = new Error(message);
  err.response = { status, data: { message, code } };
  return err;
}

export async function demoRequest(method, rawUrl, data = null, params = {}) {
  await new Promise((r) => setTimeout(r, 80));
  const db = loadDb();
  const path = rawUrl.replace(/^\/api\/v1/, '').split('?')[0];
  const m = method.toUpperCase();

  // --- Auth ---
  if (m === 'POST' && path === '/auth/register') {
    if (db.facilities.some((f) => f.registration_number === data.registration_number)) {
      throw makeError(422, 'Ce numéro d’agrément est déjà enregistré.');
    }
    if (db.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      throw makeError(422, 'Cette adresse e-mail est déjà utilisée.');
    }
    const facId = Math.max(0, ...db.facilities.map((f) => f.id)) + 1;
    db.facilities.push({
      id: facId,
      name: data.facility_name,
      type: data.facility_type,
      registration_number: data.registration_number,
      address: data.address,
      is_verified: false,
      is_suspended: false,
      verified_at: null,
      created_at: new Date().toISOString(),
    });
    const userId = Math.max(0, ...db.users.map((u) => u.id)) + 1;
    const newUser = {
      id: userId,
      facility_id: facId,
      name: data.name,
      specialty: data.specialty || 'Responsable d’établissement',
      email: data.email,
      password: data.password,
      is_active: true,
      roles: ['responsable'],
    };
    db.users.push(newUser);
    saveDb(db);
    return {
      data: {
        message: 'Votre demande d’inscription a bien été envoyée. Elle sera examinée par un administrateur.',
        user: formatUser(db, newUser),
      },
    };
  }

  if (m === 'POST' && path === '/auth/login') {
    const user = db.users.find((u) => u.email.toLowerCase() === (data?.email || '').toLowerCase());
    if (!user || user.password !== data?.password) {
      throw makeError(422, 'Identifiants incorrects. Veuillez vérifier votre e-mail et votre mot de passe.');
    }
    if (!user.is_active) {
      throw makeError(403, 'Ce compte a été désactivé par le responsable de votre établissement.');
    }
    localStorage.setItem(SESSION_KEY, String(user.id));
    return { data: { message: 'Connexion réussie.', user: formatUser(db, user) } };
  }

  if (m === 'POST' && path === '/auth/logout') {
    localStorage.removeItem(SESSION_KEY);
    return { data: { message: 'Déconnexion réussie.' } };
  }

  // --- Patient public ---
  const patientMatch = path.match(/^\/o\/([^/]+)(\/intakes)?$/);
  if (patientMatch) {
    const token = patientMatch[1];
    const isIntake = Boolean(patientMatch[2]);
    const p = db.prescriptions.find((x) => x.access_token === token);
    if (!p) throw makeError(404, 'Lien d’ordonnance introuvable.', 'NOT_FOUND');

    if (m === 'GET' && !isIntake) {
      const facility = db.facilities.find((f) => f.id === p.facility_id);
      const practitioner = db.users.find((u) => u.id === p.user_id);
      if (p.status === 'cancelled') {
        return {
          data: {
            state: 'cancelled',
            patient_alias: p.patient_alias,
            facility_name: facility?.name,
            cancelled_at: p.cancelled_at,
            message: 'Cette ordonnance a été annulée par le professionnel de santé. Veuillez contacter l’établissement.',
            items: [],
          },
        };
      }
      if (new Date() > new Date(p.expires_at)) {
        return {
          data: {
            state: 'expired',
            patient_alias: p.patient_alias,
            facility_name: facility?.name,
            expires_at: p.expires_at,
            message: 'Ce lien d’ordonnance a expiré (7 jours après la fin du traitement).',
            items: [],
          },
        };
      }

      const lang = ['fr', 'ee', 'kbp'].includes(params.lang) ? params.lang : p.preferred_language;
      const dateStr = params.date || todayStr();

      const enrichedItems = await Promise.all(
        p.items.map(async (item) => {
          const med = db.medications.find((x) => x.id === item.medication_id);
          const end = addDays(p.start_date, Math.max(0, item.duration_days - 1));
          const activeToday = dateStr >= p.start_date && dateStr <= end;
          const slotAudios = {};
          for (const s of activeSlots(item)) {
            slotAudios[s] = await assembleAudio(item, lang, s);
          }
          return {
            id: item.id,
            medication: med,
            dosage_quantity: item.dosage_quantity,
            dosage_unit: item.dosage_unit,
            audio_qty_key: item.audio_qty_key,
            morning: item.morning,
            noon: item.noon,
            evening: item.evening,
            meal_condition: item.meal_condition,
            duration_days: item.duration_days,
            slots: activeSlots(item).map((slot) => {
              const log = db.intakeLogs.find(
                (l) => l.prescription_item_id === item.id && l.scheduled_date === dateStr && l.time_slot === slot
              );
              return { time_slot: slot, active_today: activeToday, taken: Boolean(log), taken_at: log?.taken_at || null };
            }),
            audio: await assembleAudio(item, lang),
            slot_audios: slotAudios,
          };
        })
      );

      return {
        data: {
          state: 'active',
          reference_code: refCode(p),
          patient_alias: p.patient_alias,
          preferred_language: p.preferred_language,
          active_language: lang,
          facility_name: facility?.name,
          practitioner_name: practitioner?.name,
          start_date: p.start_date,
          treatment_end_date: getTreatmentEndDate(p),
          expires_at: p.expires_at,
          disclaimer:
            'OrdoClaire est un outil d’aide à l’observance fondé uniquement sur la saisie du professionnel de santé. Il ne pose aucun diagnostic et ne remplace pas un avis médical.',
          adherence: computeAdherence(db, p, dateStr),
          items: enrichedItems,
        },
      };
    }

    if (m === 'POST' && isIntake) {
      if (p.status === 'cancelled') throw makeError(410, 'Ordonnance annulée.');
      if (new Date() > new Date(p.expires_at)) throw makeError(410, 'Lien expiré.');
      const dateStr = data.scheduled_date || todayStr();
      const idx = db.intakeLogs.findIndex(
        (l) =>
          l.prescription_item_id === Number(data.prescription_item_id) &&
          l.scheduled_date === dateStr &&
          l.time_slot === data.time_slot
      );
      const taken = data.taken !== false;
      if (taken) {
        if (idx >= 0) db.intakeLogs[idx].taken_at = new Date().toISOString();
        else {
          db.intakeLogs.push({
            id: Math.max(0, ...db.intakeLogs.map((l) => l.id)) + 1,
            prescription_item_id: Number(data.prescription_item_id),
            scheduled_date: dateStr,
            time_slot: data.time_slot,
            taken_at: new Date().toISOString(),
          });
        }
      } else if (idx >= 0) {
        db.intakeLogs.splice(idx, 1);
      }
      saveDb(db);
      return {
        data: {
          message: taken ? 'Prise enregistrée.' : 'Validation annulée.',
          adherence: computeAdherence(db, p, dateStr),
        },
      };
    }
  }

  // --- Authenticated ---
  const currentUser = getCurrentUser(db);
  if (!currentUser) throw makeError(401, 'Authentification requise.');

  if (m === 'GET' && path === '/auth/me') {
    return { data: { user: formatUser(db, currentUser) } };
  }

  // --- Admin ---
  if (path.startsWith('/admin/')) {
    if (!currentUser.roles.includes('admin')) throw makeError(403, 'Accès réservé à l’administrateur.');

    if (m === 'GET' && path === '/admin/facilities') {
      const status = params.status || 'all';
      const all = db.facilities;
      const counts = {
        pending: all.filter((f) => !f.is_verified && !f.is_suspended).length,
        verified: all.filter((f) => f.is_verified && !f.is_suspended).length,
        suspended: all.filter((f) => f.is_suspended).length,
      };
      const filtered = all
        .filter((f) => {
          if (status === 'pending') return !f.is_verified && !f.is_suspended;
          if (status === 'verified') return f.is_verified && !f.is_suspended;
          if (status === 'suspended') return f.is_suspended;
          return true;
        })
        .map((f) => {
          const resp = db.users.find((u) => u.facility_id === f.id && u.roles.includes('responsable'));
          return {
            ...f,
            validation_status: f.is_suspended ? 'suspended' : f.is_verified ? 'verified' : 'pending',
            users_count: db.users.filter((u) => u.facility_id === f.id).length,
            prescriptions_count: db.prescriptions.filter((p) => p.facility_id === f.id).length,
            responsable: resp ? { name: resp.name, email: resp.email, specialty: resp.specialty } : null,
          };
        });
      return { data: { counts, data: filtered } };
    }

    const facVerify = path.match(/^\/admin\/facilities\/(\d+)\/verify$/);
    if (m === 'POST' && facVerify) {
      const f = db.facilities.find((x) => x.id === Number(facVerify[1]));
      if (!f) throw makeError(404, 'Établissement introuvable.');
      f.is_verified = true;
      f.is_suspended = false;
      f.verified_at = new Date().toISOString();
      saveDb(db);
      return { data: { message: `L’établissement « ${f.name} » a été validé.`, data: f } };
    }

    const facSuspend = path.match(/^\/admin\/facilities\/(\d+)\/suspend$/);
    if (m === 'POST' && facSuspend) {
      const f = db.facilities.find((x) => x.id === Number(facSuspend[1]));
      if (!f) throw makeError(404, 'Établissement introuvable.');
      f.is_suspended = !f.is_suspended;
      saveDb(db);
      return {
        data: {
          message: f.is_suspended
            ? `L’établissement « ${f.name} » a été suspendu.`
            : `L’établissement « ${f.name} » a été réactivé.`,
          data: f,
        },
      };
    }

    if (m === 'GET' && path === '/admin/medications') {
      const search = (params.search || '').toLowerCase();
      const list = db.medications
        .filter((x) => !search || x.name.toLowerCase().includes(search))
        .map((x) => ({
          ...x,
          prescription_items_count: db.prescriptions.reduce(
            (acc, p) => acc + p.items.filter((i) => i.medication_id === x.id).length,
            0
          ),
        }));
      return { data: { data: list } };
    }

    if (m === 'POST' && path === '/admin/medications') {
      const med = {
        id: Math.max(0, ...db.medications.map((x) => x.id)) + 1,
        ...data,
        is_active: data.is_active !== false,
      };
      db.medications.push(med);
      saveDb(db);
      return { data: { message: 'Médicament ajouté au catalogue.', data: med } };
    }

    const medId = path.match(/^\/admin\/medications\/(\d+)$/);
    if (medId && m === 'PUT') {
      const med = db.medications.find((x) => x.id === Number(medId[1]));
      if (!med) throw makeError(404, 'Médicament introuvable.');
      Object.assign(med, data);
      saveDb(db);
      return { data: { message: 'Médicament mis à jour.', data: med } };
    }
    if (medId && m === 'DELETE') {
      const med = db.medications.find((x) => x.id === Number(medId[1]));
      if (!med) throw makeError(404, 'Médicament introuvable.');
      med.is_active = false;
      saveDb(db);
      return { data: { message: 'Médicament désactivé du catalogue.', data: med } };
    }

    if (m === 'GET' && path === '/admin/audio-segments') {
      const lang = params.language || '';
      const withUrls = await Promise.all(
        db.audioSegments.map(async (s) => {
          const url = await getAudioObjectUrl(`${s.language}_${s.segment_key}`);
          const localizedMap = AUDIO_SEGMENT_TEXTS[s.language] || AUDIO_SEGMENT_LABELS;
          return {
            ...s,
            label: localizedMap[s.segment_key] || s.label_fr,
            url,
            available: Boolean(url) || Boolean(s.available),
          };
        })
      );
      const counts = {};
      for (const l of ['fr', 'ee', 'kbp']) {
        const sub = withUrls.filter((s) => s.language === l);
        counts[l] = { total: sub.length, uploaded: sub.filter((s) => s.available).length };
      }
      const list = withUrls.filter((s) => !lang || s.language === lang);
      return { data: { counts, total_segments: withUrls.length, data: list } };
    }

    const segMatch = path.match(/^\/admin\/audio-segments\/(\d+)$/);
    if (segMatch && m === 'POST') {
      const seg = db.audioSegments.find((s) => s.id === Number(segMatch[1]));
      if (!seg) throw makeError(404, 'Segment introuvable.');
      if (data?.blob) {
        await saveAudioFile(`${seg.language}_${seg.segment_key}`, data.blob);
      }
      seg.available = true;
      seg.duration_ms = data?.duration_ms || 1800;
      seg.updated_at = new Date().toISOString();
      saveDb(db);
      const url = await getAudioObjectUrl(`${seg.language}_${seg.segment_key}`);
      return {
        data: {
          message: `Segment « ${seg.segment_key} » (${LANGUAGES[seg.language]?.label}) enregistré et prêt à l’écoute.`,
          data: { ...seg, url, available: true },
        },
      };
    }
  }

  // --- RG2 Verification check for facility routes ---
  const facility = db.facilities.find((f) => f.id === currentUser.facility_id);
  if (!facility) throw makeError(403, 'Aucun établissement rattaché.');
  if (facility.is_suspended) throw makeError(403, 'Votre établissement est suspendu.', 'FACILITY_SUSPENDED');
  if (!facility.is_verified) throw makeError(403, 'Votre établissement est en attente de validation.', 'FACILITY_PENDING');

  // --- Referentials ---
  if (m === 'GET' && path === '/medications') {
    return {
      data: {
        medications: db.medications.filter((x) => x.is_active),
        dosage_options: DOSAGE_OPTIONS,
        languages: Object.fromEntries(Object.entries(LANGUAGES).map(([k, v]) => [k, v.label])),
      },
    };
  }

  // RG3 Global Scope filter
  const scopedPrescriptions = db.prescriptions.filter((p) => p.facility_id === currentUser.facility_id);

  if (m === 'GET' && path === '/dashboard') {
    const summaries = scopedPrescriptions
      .slice()
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      .map((p) => serializePrescriptionSummary(db, p));
    const actives = summaries.filter((s) => s.display_status === 'active');
    const avg = actives.length
      ? Math.round(actives.reduce((acc, s) => acc + s.adherence_daily.percentage, 0) / actives.length)
      : 0;
    return {
      data: {
        stats: {
          prescriptions_30d: summaries.length,
          prescriptions_total: summaries.length,
          active_count: actives.length,
          completed_count: summaries.filter((s) => s.display_status === 'completed').length,
          cancelled_count: summaries.filter((s) => s.display_status === 'cancelled').length,
          team_count: db.users.filter((u) => u.facility_id === currentUser.facility_id).length,
          avg_daily_adherence: avg,
        },
        recent_prescriptions: summaries.slice(0, 6),
      },
    };
  }

  if (m === 'GET' && path === '/prescriptions') {
    const status = params.status || 'all';
    const search = (params.search || '').toLowerCase();
    const list = scopedPrescriptions
      .slice()
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      .map((p) => serializePrescriptionSummary(db, p))
      .filter((s) => status === 'all' || s.display_status === status)
      .filter(
        (s) =>
          !search ||
          s.patient_alias.toLowerCase().includes(search) ||
          s.reference_code.toLowerCase().includes(search) ||
          s.medications_summary.toLowerCase().includes(search)
      );
    return { data: { data: list } };
  }

  if (m === 'POST' && path === '/prescriptions') {
    const maxDays = Math.max(1, ...data.items.map((i) => Number(i.duration_days || 1)));
    const nextId = Math.max(0, ...db.prescriptions.map((p) => p.id)) + 1;
    let nextItemId = Math.max(0, ...db.prescriptions.flatMap((p) => p.items.map((i) => i.id))) + 1;

    const p = {
      id: nextId,
      facility_id: currentUser.facility_id,
      user_id: currentUser.id,
      access_token: makeUuid(),
      patient_alias: data.patient_alias,
      preferred_language: data.preferred_language,
      status: 'active',
      start_date: data.start_date,
      expires_at: `${addDays(data.start_date, maxDays - 1 + 7)}T23:59:59.000Z`,
      cancelled_at: null,
      created_at: new Date().toISOString(),
      items: data.items.map((it) => {
        const opt = DOSAGE_OPTIONS.find((d) => d.key === it.audio_qty_key) || DOSAGE_OPTIONS[1];
        return {
          id: nextItemId++,
          medication_id: Number(it.medication_id),
          dosage_quantity: opt.quantity,
          dosage_unit: opt.unit,
          audio_qty_key: it.audio_qty_key,
          morning: Boolean(it.morning),
          noon: Boolean(it.noon),
          evening: Boolean(it.evening),
          meal_condition: it.meal_condition,
          duration_days: Number(it.duration_days),
        };
      }),
    };
    db.prescriptions.push(p);
    saveDb(db);
    return { data: { message: 'Ordonnance créée avec succès.', data: serializePrescriptionDetail(db, p) } };
  }

  const pMatch = path.match(/^\/prescriptions\/(\d+)(\/cancel)?$/);
  if (pMatch) {
    const p = scopedPrescriptions.find((x) => x.id === Number(pMatch[1]));
    if (!p) throw makeError(404, 'Ordonnance introuvable ou inaccessible.');
    if (m === 'GET' && !pMatch[2]) {
      return { data: { data: serializePrescriptionDetail(db, p) } };
    }
    if (m === 'POST' && pMatch[2]) {
      p.status = 'cancelled';
      p.cancelled_at = new Date().toISOString();
      saveDb(db);
      return {
        data: {
          message: 'Ordonnance annulée. Le lien patient n’affiche plus aucune consigne.',
          data: serializePrescriptionDetail(db, p),
        },
      };
    }
  }

  // --- Team (Responsable only) ---
  if (path.startsWith('/team')) {
    if (!currentUser.roles.includes('responsable')) throw makeError(403, 'Accès réservé au responsable.');
    const team = db.users.filter((u) => u.facility_id === currentUser.facility_id);

    if (m === 'GET' && path === '/team') {
      return {
        data: {
          data: team.map((u) => ({
            id: u.id,
            name: u.name,
            specialty: u.specialty,
            email: u.email,
            is_active: u.is_active,
            roles: u.roles,
            prescriptions_count: db.prescriptions.filter((p) => p.user_id === u.id).length,
          })),
        },
      };
    }
    if (m === 'POST' && path === '/team') {
      if (db.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
        throw makeError(422, 'Cette adresse e-mail est déjà utilisée.');
      }
      const member = {
        id: Math.max(0, ...db.users.map((u) => u.id)) + 1,
        facility_id: currentUser.facility_id,
        name: data.name,
        specialty: data.specialty,
        email: data.email,
        password: data.password,
        is_active: true,
        roles: ['praticien'],
      };
      db.users.push(member);
      saveDb(db);
      return {
        data: {
          message: 'Praticien ajouté à votre équipe.',
          data: { ...member, prescriptions_count: 0 },
        },
      };
    }
    const tMatch = path.match(/^\/team\/(\d+)$/);
    if (tMatch && m === 'PUT') {
      const member = team.find((u) => u.id === Number(tMatch[1]));
      if (!member) throw makeError(404, 'Membre introuvable.');
      if (member.id === currentUser.id && data.is_active === false) {
        throw makeError(422, 'Vous ne pouvez pas désactiver votre propre compte.');
      }
      Object.assign(member, {
        name: data.name ?? member.name,
        specialty: data.specialty ?? member.specialty,
        is_active: data.is_active ?? member.is_active,
      });
      if (data.password) member.password = data.password;
      saveDb(db);
      return { data: { message: 'Profil du membre mis à jour.', data: member } };
    }
    if (tMatch && m === 'DELETE') {
      const memberId = Number(tMatch[1]);
      if (memberId === currentUser.id) throw makeError(422, 'Vous ne pouvez pas supprimer votre propre compte.');
      const idx = db.users.findIndex((u) => u.id === memberId && u.facility_id === currentUser.facility_id);
      if (idx < 0) throw makeError(404, 'Membre introuvable.');
      const hasRx = db.prescriptions.some((p) => p.user_id === memberId);
      if (hasRx) {
        db.users[idx].is_active = false;
        saveDb(db);
        return { data: { message: 'Ce praticien a émis des ordonnances : compte désactivé pour traçabilité.' } };
      }
      db.users.splice(idx, 1);
      saveDb(db);
      return { data: { message: 'Praticien supprimé de l’équipe.' } };
    }
  }

  throw makeError(404, `Endpoint non simulé : ${m} ${path}`);
}
