import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';;
import { Plus, User, Calendar, CheckCircle2, ArrowRight } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api, ensureCsrfCookie } from '../api/client';

const LANGUES = [
  { code: 'fr', label: 'FR' },
  { code: 'ewe', label: 'Éwé' },
  { code: 'kabye', label: 'Kabyè' },
];

const CONDITIONS = [
  { code: 'before', label: 'À jeun' },
  { code: 'with_after', label: 'Pendant ou après' },
  { code: 'any', label: 'Indifférent' },
];

export default function CreatePrescriptionPage() {
  const navigate = useNavigate();
  const [medications, setMedications] = useState([]);
  const [patientAlias, setPatientAlias] = useState('');
  const [langue, setLangue] = useState('fr');
  const [condition, setCondition] = useState('with_after');
  const [duree, setDuree] = useState(7);
  const [items, setItems] = useState([
    { medication_id: '', dosage_quantity: 1, dosage_unit: 'comprimé', morning: true, noon: true, evening: true, duration_days: 7, meal_condition: 'with_after' },
  ]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/medications');
        const list = res.data?.data || res.data?.medications || res.data || [];
        setMedications(Array.isArray(list) ? list : []);
      } catch {
        setMedications([]);
      }
    })();
  }, []);

  const modifierItem = (index, champ, valeur) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, [champ]: valeur } : it)));
  };

  const ajouterItem = () => {
    setItems((prev) => [
      ...prev,
      { medication_id: '', dosage_quantity: 1, dosage_unit: 'comprimé', morning: true, noon: true, evening: true, duration_days: duree, meal_condition: condition },
    ]);
  };

  const supprimerItem = (index) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!patientAlias.trim()) {
      setError('Indiquez le prénom ou l’alias du patient.');
      return;
    }
    const valides = items.filter((it) => it.medication_id);
    if (valides.length === 0) {
      setError('Sélectionnez au moins un médicament.');
      return;
    }

    setLoading(true);
    try {
      await ensureCsrfCookie();
      const payload = {
        patient_alias: patientAlias.trim(),
        preferred_language: langue,
        start_date: new Date().toISOString().slice(0, 10),
        items: valides.map((it) => ({
          medication_id: Number(it.medication_id),
          dosage_quantity: Number(it.dosage_quantity || 1),
          dosage_unit: it.dosage_unit || 'comprimé',
          morning: true,
          noon: true,
          evening: true,
          meal_condition: condition,
          duration_days: Number(duree || 7),
        })),
      };
      const res = await api.post('/prescriptions', payload);
      const id = res.data?.prescription?.id || res.data?.id || res.data?.data?.id;
      if (id) navigate(`/prescriptions/${id}`);
      else navigate('/dashboard');
    } catch (err) {
      const data = err?.response?.data;
      const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
      setError(data?.message || first || 'Impossible de créer l’ordonnance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Nouvelle ordonnance"
      subtitle="Créez une ordonnance claire et générez le QR Code patient"
    >
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          {/* Patient */}
          <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-[#0B2545] mb-1">
                Patient (prénom / alias)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  value={patientAlias}
                  onChange={(e) => setPatientAlias(e.target.value)}
                  placeholder="Jean"
                  required
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#0B2545] mb-1.5">
                Langue par défaut
              </label>
              <div className="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
                {LANGUES.map((l) => (
                  <label key={l.code} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="langue"
                      checked={langue === l.code}
                      onChange={() => setLangue(l.code)}
                    />
                    {l.label}
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Médicaments */}
          <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#0B2545]">Médicaments</h2>
            </div>

            {items.map((item, index) => (
              <div key={index} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Médicament</label>
                    <select
                      value={item.medication_id}
                      onChange={(e) => modifierItem(index, 'medication_id', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
                    >
                      <option value="">Choisir un médicament…</option>
                      {medications.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.form || 'forme'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Dose par prise</label>
                    <input
                      type="number"
                      min={1}
                      value={item.dosage_quantity}
                      onChange={(e) => modifierItem(index, 'dosage_quantity', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 font-semibold">
                    Unité : {item.dosage_unit}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => supprimerItem(index)}
                      className="text-xs font-bold text-red-600 underline"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={ajouterItem}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B2545] text-[#0B2545] px-4 py-2 text-xs font-extrabold hover:bg-[#0B2545] hover:text-white transition"
            >
              <Plus className="w-4 h-4" /> Ajouter un médicament
            </button>
          </section>

          {/* Condition & Durée */}
          <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-[#0B2545] mb-1.5">Condition</label>
              <div className="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
                {CONDITIONS.map((c) => (
                  <label key={c.code} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="condition"
                      checked={condition === c.code}
                      onChange={() => setCondition(c.code)}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-extrabold text-[#0B2545] mb-1">
                Durée du traitement
              </label>
              <select
                value={duree}
                onChange={(e) => setDuree(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              >
                {[3, 5, 7, 10, 14, 21, 30].map((n) => (
                  <option key={n} value={n}>{n} jours</option>
                ))}
              </select>
            </div>
          </section>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Colonne récapitulatif */}
        <aside className="space-y-4">
          <div className="rounded-2xl bg-[#0B2545] text-white p-5 shadow-md space-y-3">
            <div className="flex items-center gap-2 text-[#C9A227] font-extrabold text-xs uppercase">
              <CheckCircle2 className="w-4 h-4" /> Aperçu
            </div>
            <p className="text-sm text-sky-100">
              Patient : <strong className="text-white">{patientAlias || '—'}</strong>
            </p>
            <p className="text-sm text-sky-100">
              Langue : <strong className="text-white">{langue.toUpperCase()}</strong>
            </p>
            <p className="text-sm text-sky-100">
              Durée : <strong className="text-white">{duree} jours</strong>
            </p>
            <p className="text-sm text-sky-100">
              Médicaments : <strong className="text-white">{items.filter((i) => i.medication_id).length}</strong>
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#C9A227] hover:bg-[#b08d1f] text-[#0B2545] font-extrabold py-3 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? 'Génération...' : 'Générer le QR Code'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="w-full rounded-xl border border-white/25 text-white font-bold py-2.5 text-sm hover:bg-white/10"
              >
                Annuler
              </button>
            </div>
          </div>
        </aside>
      </form>
    </AppShell>
  );
}