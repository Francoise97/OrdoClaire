import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Moon,
  Plus,
  Sun,
  Sunset,
  Trash2,
  Utensils,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import DosagePictogram from '../components/DosagePictogram';
import { api } from '../api/client';
import { DOSAGE_OPTIONS, LANGUAGES, MEAL_CONDITIONS } from '../constants/ordoclaire';

const EMPTY_ITEM = {
  medication_id: '',
  audio_qty_key: 'qty_1_tab',
  morning: true,
  noon: false,
  evening: true,
  meal_condition: 'with_after',
  duration_days: 7,
};

export default function CreatePrescriptionPage() {
  const [step, setStep] = useState(1); // 1 Patient, 2 Médicaments, 3 Relecture, 4 QR Code
  const [medications, setMedications] = useState([]);
  const [dosageOptions, setDosageOptions] = useState(DOSAGE_OPTIONS);

  const [patientAlias, setPatientAlias] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('ee');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);

  const [createdRx, setCreatedRx] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/medications').then((res) => {
      setMedications(res.data.medications || []);
      if (res.data.dosage_options?.length) setDosageOptions(res.data.dosage_options);
      if (res.data.medications?.length) {
        setItems([{ ...EMPTY_ITEM, medication_id: String(res.data.medications[0].id) }]);
      }
    });
  }, []);

  const updateItem = (idx, patch) => {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { ...EMPTY_ITEM, medication_id: medications[0] ? String(medications[0].id) : '' },
    ]);
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const validateStep2 = () => {
    setError('');
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.medication_id) {
        setError(`Veuillez choisir un médicament pour la ligne ${i + 1}.`);
        return false;
      }
      if (!it.morning && !it.noon && !it.evening) {
        setError(`Ligne ${i + 1} : sélectionnez au moins un moment de prise (matin, midi ou soir).`);
        return false;
      }
      if (!it.duration_days || Number(it.duration_days) < 1) {
        setError(`Ligne ${i + 1} : indiquez une durée en jours valide.`);
        return false;
      }
    }
    return true;
  };

  const handleConfirm = async () => {
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        patient_alias: patientAlias.trim(),
        preferred_language: preferredLanguage,
        start_date: startDate,
        items: items.map((it) => ({
          medication_id: Number(it.medication_id),
          audio_qty_key: it.audio_qty_key,
          morning: Boolean(it.morning),
          noon: Boolean(it.noon),
          evening: Boolean(it.evening),
          meal_condition: it.meal_condition,
          duration_days: Number(it.duration_days),
        })),
      };
      const res = await api.post('/prescriptions', payload);
      setCreatedRx(res.data.data);
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de créer l’ordonnance.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyLink = async () => {
    if (!createdRx) return;
    await navigator.clipboard.writeText(createdRx.patient_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getMed = (id) => medications.find((m) => String(m.id) === String(id));
  const getDose = (key) => dosageOptions.find((d) => d.key === key) || dosageOptions[0];

  const steps = [
    { num: 1, label: 'Patient' },
    { num: 2, label: 'Médicaments' },
    { num: 3, label: 'Relecture' },
    { num: 4, label: 'QR Code' },
  ];

  return (
    <AppShell
      title="Création d’ordonnance"
      subtitle="Parcours rapide en moins de 60 secondes · QR Code et consignes vocales"
    >
      {/* Stepper */}
      <div className="mb-6 bg-white rounded-2xl border border-slate-100 p-4 shadow-xs">
        <div className="grid grid-cols-4 gap-2">
          {steps.map((s) => (
            <div key={s.num} className="flex flex-col items-center text-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-extrabold transition ${
                  step > s.num
                    ? 'bg-[#1EA853] text-white'
                    : step === s.num
                    ? 'bg-[#0B4F8A] text-white ring-4 ring-[#0B4F8A]/15'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {step > s.num ? <CheckCircle2 className="w-5 h-5" /> : s.num}
              </div>
              <span className={`text-xs font-semibold mt-1.5 ${step >= s.num ? 'text-[#0B4F8A]' : 'text-slate-400'}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* STEP 1: Patient & Language */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 shadow-xs max-w-2xl mx-auto space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B4F8A]">1. Identification minimale du patient</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Protection des données (loi togolaise n° 2019-014) : ne saisissez ni nom complet, ni adresse, ni numéro de sécurité sociale.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Prénom ou pseudonyme *</label>
            <input
              type="text"
              value={patientAlias}
              onChange={(e) => setPatientAlias(e.target.value)}
              placeholder="ex : Maman Akossiwa"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Langue vocale par défaut *</label>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(LANGUAGES).map(([code, meta]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setPreferredLanguage(code)}
                  className={`py-3 px-4 rounded-xl border-2 text-sm font-bold transition cursor-pointer ${
                    preferredLanguage === code
                      ? 'border-[#1EA853] bg-emerald-50 text-[#14532D]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {meta.flag} {meta.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date de début du traitement *</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                if (!patientAlias.trim()) {
                  setError('Veuillez indiquer le prénom ou pseudonyme du patient.');
                  return;
                }
                setError('');
                setStep(2);
              }}
              className="px-6 py-3 rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold cursor-pointer"
            >
              Continuer vers les médicaments →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Medications */}
      {step === 2 && (
        <div className="space-y-4">
          {items.map((item, idx) => {
            const med = getMed(item.medication_id);
            const dose = getDose(item.audio_qty_key);
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-100 p-5 sm:p-6 shadow-xs space-y-4"
                style={{ borderLeft: `5px solid ${med?.color_hex || '#0B4F8A'}` }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-[#0B4F8A]">Médicament {idx + 1}</h3>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Retirer
                    </button>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Médicament (catalogue actif)</label>
                    <select
                      value={item.medication_id}
                      onChange={(e) => updateItem(idx, { medication_id: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {medications.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Dose par prise (couvertes par audio — RG7)
                    </label>
                    <select
                      value={item.audio_qty_key}
                      onChange={(e) => updateItem(idx, { audio_qty_key: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {dosageOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Moments de prise (RG6)</label>
                    <div className="flex gap-2">
                      {[
                        { key: 'morning', label: 'Matin', icon: Sun },
                        { key: 'noon', label: 'Midi', icon: Sunset },
                        { key: 'evening', label: 'Soir', icon: Moon },
                      ].map(({ key, label, icon: Icon }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateItem(idx, { [key]: !item[key] })}
                          className={`flex-1 py-2 px-2 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition cursor-pointer ${
                            item[key]
                              ? 'bg-[#0B4F8A] border-[#0B4F8A] text-white'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Repas</label>
                    <select
                      value={item.meal_condition}
                      onChange={(e) => updateItem(idx, { meal_condition: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {Object.entries(MEAL_CONDITIONS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Durée (jours)</label>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={item.duration_days}
                      onChange={(e) => updateItem(idx, { duration_days: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                {med && dose && (
                  <div className="pt-1 flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-semibold text-slate-400">Aperçu patient :</span>
                    <DosagePictogram form={med.form} quantity={dose.quantity} colorHex={med.color_hex} unit={dose.unit} />
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={addItem}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-[#0B4F8A]/40 text-[#0B4F8A] font-bold text-sm hover:bg-white transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Ajouter un médicament
          </button>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-3 rounded-xl border border-slate-200 bg-white font-bold text-slate-700 cursor-pointer"
            >
              ← Retour
            </button>
            <button
              type="button"
              onClick={() => validateStep2() && setStep(3)}
              className="px-6 py-3 rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold cursor-pointer"
            >
              Relire et valider →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Review (F-P3) */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 shadow-xs max-w-2xl mx-auto space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B4F8A]">3. Relecture avant génération du QR Code</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Vérifiez attentivement la posologie avant confirmation. Le lien expirera 7 jours après la fin du traitement le plus long (RG11).
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 grid grid-cols-3 gap-3 text-sm">
            <div>
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Patient</div>
              <div className="font-extrabold text-slate-900">{patientAlias}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Langue</div>
              <div className="font-extrabold text-slate-900">{LANGUAGES[preferredLanguage]?.label}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Début</div>
              <div className="font-extrabold text-slate-900">{startDate}</div>
            </div>
          </div>

          <div className="space-y-3">
            {items.map((it, idx) => {
              const med = getMed(it.medication_id);
              const dose = getDose(it.audio_qty_key);
              const slots = [it.morning && 'Matin', it.noon && 'Midi', it.evening && 'Soir'].filter(Boolean).join(', ');
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderLeft: `5px solid ${med?.color_hex || '#0B4F8A'}` }}
                >
                  <div>
                    <div className="font-bold text-[#0B4F8A]">{med?.name}</div>
                    <div className="text-xs text-slate-600 mt-1 flex items-center gap-2 flex-wrap">
                      <span>{slots}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Utensils className="w-3.5 h-3.5" /> {MEAL_CONDITIONS[it.meal_condition]?.short}
                      </span>
                      <span>·</span>
                      <span>{it.duration_days} jours</span>
                    </div>
                  </div>
                  {med && dose && (
                    <DosagePictogram form={med.form} quantity={dose.quantity} colorHex={med.color_hex} unit={dose.unit} />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-5 py-3 rounded-xl border border-slate-200 bg-white font-bold text-slate-700 cursor-pointer"
            >
              ← Modifier
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirm}
              className="px-6 py-3 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Génération…' : 'Confirmer et générer le QR Code'}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: QR Code */}
      {step === 4 && createdRx && (
        <div className="bg-white rounded-3xl border border-slate-100 p-7 sm:p-10 shadow-sm max-w-lg mx-auto text-center space-y-5">
          <CheckCircle2 className="w-14 h-14 text-[#1EA853] mx-auto" />
          <div>
            <h2 className="text-2xl font-extrabold text-[#1EA853]">Accès sécurisé créé !</h2>
            <p className="text-sm text-slate-600 mt-1">
              Ordonnance <strong>{createdRx.reference_code}</strong> pour <strong>{createdRx.patient_alias}</strong>.
              <br />
              Scannez ce QR Code pour ouvrir l’espace patient sans mot de passe.
            </p>
          </div>

          <div className="inline-block p-4 rounded-2xl border-2 border-[#0B4F8A]/20 bg-white shadow-xs">
            <QRCodeCanvas value={createdRx.patient_url} size={210} level="M" />
          </div>

          <div className="text-xs font-semibold text-slate-600 bg-slate-50 rounded-xl px-4 py-2.5">
            Expire le :{' '}
            <strong className="text-[#0B4F8A]">
              {new Date(createdRx.expires_at).toLocaleDateString('fr-FR')} à 23h59
            </strong>{' '}
            (7 jours après la fin du traitement)
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={copyLink}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 font-bold text-sm text-[#0B4F8A] hover:bg-slate-50 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Lien copié !' : 'Copier le lien'}
            </button>

            <a
              href={createdRx.patient_url}
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Ouvrir la vue patient
            </a>
          </div>

          <div className="pt-2 flex justify-center gap-4 text-sm">
            <Link to={`/prescriptions/${createdRx.id}`} className="font-bold text-[#0B4F8A] hover:underline">
              Voir le détail & PDF
            </Link>
            <Link to="/dashboard" className="font-semibold text-slate-500 hover:underline">
              Tableau de bord
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}
