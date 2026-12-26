export const LANGUAGES = {
  fr: { label: 'Français', short: 'FR', flag: '🇫🇷', ttsLang: 'fr-FR' },
  ee: { label: 'Éwé', short: 'Éwé', flag: '🇹🇬', ttsLang: 'ee-TG' },
  kbp: { label: 'Kabyè', short: 'Kabyè', flag: '🇹🇬', ttsLang: 'kbp-TG' },
};

export const FACILITY_TYPES = [
  { value: 'hospital', label: 'Hôpital' },
  { value: 'clinic', label: 'Clinique' },
  { value: 'cms', label: 'CMS (Centre médico-social)' },
  { value: 'pharmacy', label: 'Pharmacie' },
];

export const FACILITY_TYPE_LABELS = {
  hospital: 'Hôpital',
  clinic: 'Clinique',
  cms: 'CMS',
  pharmacy: 'Pharmacie',
};

export const MEDICATION_FORMS = {
  tablet: 'Comprimé',
  capsule: 'Gélule',
  syrup: 'Sirop',
  drops: 'Gouttes',
};

export const MEAL_CONDITIONS = {
  before: { label: 'Avant le repas (à jeun)', short: 'Avant repas', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  with_after: { label: 'Pendant ou juste après le repas', short: 'Après repas', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  any: { label: 'Indifférent (à tout moment)', short: 'Indifférent', badge: 'bg-slate-50 text-slate-700 border-slate-200' },
};

export const DOSAGE_OPTIONS = [
  { key: 'qty_half_tab', quantity: 0.5, unit: 'comprimé', form: 'tablet', label: '1/2 comprimé' },
  { key: 'qty_1_tab', quantity: 1, unit: 'comprimé', form: 'tablet', label: '1 comprimé' },
  { key: 'qty_2_tab', quantity: 2, unit: 'comprimés', form: 'tablet', label: '2 comprimés' },
  { key: 'qty_3_tab', quantity: 3, unit: 'comprimés', form: 'tablet', label: '3 comprimés' },
  { key: 'qty_1_caps', quantity: 1, unit: 'gélule', form: 'capsule', label: '1 gélule' },
  { key: 'qty_2_caps', quantity: 2, unit: 'gélules', form: 'capsule', label: '2 gélules' },
  { key: 'qty_1_spoon', quantity: 1, unit: 'cuillère', form: 'syrup', label: '1 cuillère' },
  { key: 'qty_2_spoon', quantity: 2, unit: 'cuillères', form: 'syrup', label: '2 cuillères' },
  { key: 'qty_drops', quantity: 1, unit: 'gouttes prescrites', form: 'drops', label: 'Les gouttes prescrites' },
];

export const AUDIO_SEGMENT_LABELS = {
  action_take: 'Prends',
  qty_half_tab: 'un demi-comprimé',
  qty_1_tab: 'un comprimé',
  qty_2_tab: 'deux comprimés',
  qty_3_tab: 'trois comprimés',
  qty_1_caps: 'une gélule',
  qty_2_caps: 'deux gélules',
  qty_1_spoon: 'une cuillère',
  qty_2_spoon: 'deux cuillères',
  qty_drops: 'les gouttes prescrites',
  slot_morning: 'le matin',
  slot_noon: 'à midi',
  slot_evening: 'le soir',
  meal_before: 'avant de manger, à jeun',
  meal_after: 'pendant ou juste après le repas',
  meal_any: "à n'importe quel moment",
  warning_follow: 'Suis le traitement pendant la durée indiquée par le soignant',
};

// Textes de référence des 17 segments dans les 3 langues (éwé et kabyè : brouillons à valider par locuteurs natifs)
export const AUDIO_SEGMENT_TEXTS = {
  fr: AUDIO_SEGMENT_LABELS,
  ee: {
    action_take: 'Xɔ',
    qty_half_tab: 'atike-ku afã',
    qty_1_tab: 'atike-ku ɖeka',
    qty_2_tab: 'atike-ku eve',
    qty_3_tab: 'atike-ku etɔ̃',
    qty_1_caps: 'atike-gɛluli ɖeka',
    qty_2_caps: 'atike-gɛluli eve',
    qty_1_spoon: 'gatsi ɖeka',
    qty_2_spoon: 'gatsi eve',
    qty_drops: 'atike-tɔtɔ siwo ɖɔkta ŋlɔ',
    slot_morning: 'ŋdi me',
    slot_noon: 'ŋdɔ me',
    slot_evening: 'fiẽ me',
    meal_before: 'hafi nàɖu nu, dɔme gbolo',
    meal_after: 'le nuɖuɖu me loo emegbe',
    meal_any: 'ɣeyiɣi ɖesiaɖe',
    warning_follow: 'Wɔ atike-ɖuɖu sia ɖe ŋkeke siwo ɖɔkta fia wò la',
  },
  kbp: {
    action_take: 'Kpaɣ',
    qty_half_tab: 'tɔm fɩtɩyɩ hɔɔlaɣ',
    qty_1_tab: 'tɔm fɩtɩyɩ kʊɖʊmʊʊ',
    qty_2_tab: 'tɔm fɩtɩyɩ naalɛ',
    qty_3_tab: 'tɔm fɩtɩyɩ naadozo',
    qty_1_caps: 'kɔyɛ lɔɔɖɛ kʊɖʊmɖɩyɛ',
    qty_2_caps: 'kɔyɛ lɔɔɖɛ naalɛ',
    qty_1_spoon: 'kʊyɛrɩ kʊɖʊmɖɩyɛ',
    qty_2_spoon: 'kʊyɛrɩ naalɛ',
    qty_drops: 'kɔyɛ sʊtɩwaɣ wena ɖɔkɔtɔ yɔɔdɩa',
    slot_morning: 'tɛɛŋ',
    slot_noon: 'wɩsɩ ɖɩɣa',
    slot_evening: 'ɖanaɣ',
    meal_before: 'pʊcɔ nɛ ŋtɔɔ',
    meal_after: 'ŋtɔɔkɩ yaa ŋtɔɔ ŋtɛm',
    meal_any: 'alɩwaatʊ ndʊ tɩ-tɩŋa',
    warning_follow: 'Ɖɔŋ kɔyɛ nzɩ tɛm wɩsɩ nzɩ ɖɔkɔtɔ wɩlɩ-ŋ',
  },
};

// Traductions de l'interface patient (/o/:token) dans les 3 langues
export const PATIENT_I18N = {
  fr: {
    greeting: 'Bonjour',
    subtitle: 'Suivez votre traitement étape par étape',
    progress: 'Progression du jour',
    intakes: 'prises',
    all: 'Tous',
    morning: 'Matin',
    noon: 'Midi',
    evening: 'Soir',
    duration: 'Durée',
    days: 'jours',
    day: 'jour',
    meal_before: 'Avant le repas (à jeun)',
    meal_with_after: 'Pendant ou juste après le repas',
    meal_any: 'Indifférent (à tout moment)',
    listen: 'Écouter en Français',
    stop: 'Arrêter la lecture',
    takeBtn: 'J’ai pris ce médicament',
    taken: 'Pris !',
    instructionLabel: 'Consigne vocale',
    emptySlot: 'Aucun médicament prévu pour ce moment de la journée.',
    advice: 'Conseil',
    disclaimerTitle: 'Avertissement médical :',
    disclaimer:
      'OrdoClaire est un outil d’aide à l’observance fondé uniquement sur la saisie du professionnel de santé. Il ne pose aucun diagnostic et ne remplace pas un avis médical.',
    cancelledTitle: 'Ordonnance annulée',
    expiredTitle: 'Lien expiré',
    noMp3Notice:
      'Aucun fichier MP3 téléversé pour cette langue : lecture vocale navigateur (français). Ajoutez vos enregistrements dans /admin/audio.',
  },
  ee: {
    greeting: 'Woezɔ',
    subtitle: 'Kplɔ wò atike-ɖuɖu la ɖe ɖoɖo nu',
    progress: 'Egbe ƒe ŋgɔyiyi',
    intakes: 'atike-ɖuɖu',
    all: 'Katã',
    morning: 'Ŋdi',
    noon: 'Ŋdɔ',
    evening: 'Fiẽ',
    duration: 'Ɣeyiɣi',
    days: 'ŋkekewo',
    day: 'ŋkeke',
    meal_before: 'Hafi nàɖu nu (dɔme gbolo)',
    meal_with_after: 'Le nuɖuɖu me alo emegbe',
    meal_any: 'Ɣeyiɣi ɖesiaɖe',
    listen: 'Se gbeɖiɖi le Eʋegbe me',
    stop: 'Tɔ gbeɖiɖi la',
    takeBtn: 'Metsɔ atike sia',
    taken: 'Enye nyuie !',
    instructionLabel: 'Gbeɖiɖi ƒe gbedeasi',
    emptySlot: 'Atike aɖeke mele ɣeyiɣi sia me o.',
    advice: 'Aɖaŋu',
    disclaimerTitle: 'Nuxlɔ̃ame :',
    disclaimer:
      'OrdoClaire kpe ɖe atike-ɖuɖu ŋu ko, ɖɔkta ƒe nya dzi wòɖo. Meɖɔa dɔ o eye mexɔa ɖɔkta ƒe aɖaŋuɖoɖo teƒe o.',
    cancelledTitle: 'Wotɔ atike-ŋlɔɖi sia',
    expiredTitle: 'Ɣeyiɣi la wu enu',
    noMp3Notice:
      'Eʋegbe MP3 faɛlwo megale eme haɖe o. Taflatse kpe Eʋegbe gbeɖiɖiwo ɖe /admin/audio me be wòaxlẽ le Eʋegbe me.',
  },
  kbp: {
    greeting: 'Alafɩya',
    subtitle: 'Ɖɔŋ ña kɔyɛ ŋyɔɔ ŋyɔɔ',
    progress: 'Sɔnɔ ŋsɩmɩyɛ',
    intakes: 'kɔyɛ',
    all: 'Tɩŋa',
    morning: 'Tɛɛŋ',
    noon: 'Wɩsɩ',
    evening: 'Ɖanaɣ',
    duration: 'Alɩwaatʊ',
    days: 'wɩsɩ',
    day: 'wɩsɩ',
    meal_before: 'Pʊcɔ nɛ ŋtɔɔ',
    meal_with_after: 'Ŋtɔɔkɩ yaa ŋtɔɔ ŋtɛm',
    meal_any: 'Alɩwaatʊ ndʊ tɩ-tɩŋa',
    listen: 'Nɩɩ tɔm Kabɩyɛ taa',
    stop: 'Sɩɩ tɔm',
    takeBtn: 'Mɔŋkɔ kɔyɛ ńzɩ',
    taken: 'Pɩfɛyɩ !',
    instructionLabel: 'Kɔyɛ tɔm',
    emptySlot: 'Kɔyɛ naɖɩyɛ fɛyɩ alɩwaatʊ ndʊ tɩ-taa.',
    advice: 'Lɔŋsɩnɖɛ',
    disclaimerTitle: 'Kɔyɛ tɔm :',
    disclaimer:
      'OrdoClaire sɩŋʊʊ nɛ ŋɖɔŋ ña kɔyɛ ɖeke. Ɖɔkɔtɔ yɔɔdɩa, pɩtɛkɛ ɖɔkɔtɔ tʊmɩyɛ lɛɛzʊʊ.',
    cancelledTitle: 'Pɛsɩɩ takayaɣ kɛnɛ',
    expiredTitle: 'Alɩwaatʊ tɛma',
    noMp3Notice:
      'Kabɩyɛ MP3 takayɩsɩ fɛyɩ ɖɔŋ. Pɩsɩ-sɩ /admin/audio taa nɛ ŋnɩɩ tɔm Kabɩyɛ taa.',
  },
};

export const STATUS_BADGES = {
  active: { label: 'Active', className: 'bg-emerald-100 text-emerald-800' },
  completed: { label: 'Terminée', className: 'bg-sky-100 text-sky-800' },
  expired: { label: 'Expirée', className: 'bg-amber-100 text-amber-800' },
  cancelled: { label: 'Annulée', className: 'bg-red-100 text-red-800' },
};

export const ROLE_LABELS = {
  admin: 'Admin',
  responsable: 'Responsable',
  praticien: 'Praticien',
};
