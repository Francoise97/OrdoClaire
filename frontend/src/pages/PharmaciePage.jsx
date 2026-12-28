import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Pill, ShieldCheck, Store } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

export default function PharmaciePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [prescription, setPrescription] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [dispensing, setDispensing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await api.get('/auth/me');
        const roles = me.data?.user?.roles || [];
        if (!roles.includes('responsable') && !roles.includes('praticien') && !roles.includes('admin')) {
          navigate('/login');
          return;
        }
        setUser(me.data.user);
      } catch {
        navigate('/login');
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const rechercher = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setPrescription(null);
    const m = token.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    const t = m ? m[0] : token.trim();
    if (!t) return;
    try {
      const res = await api.get(`/pharmacy/prescriptions/${t}`);
      setPrescription(res.data?.prescription || null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Ordonnance introuvable.');
    }
  };

  const dispenser = async () => {
    if (!prescription) return;
    setError('');
    setMessage('');
    setDispensing(true);
    try {
      await ensureCsrfCookie();
      const res = await api.post(`/pharmacy/prescriptions/${prescription.id ? '' : ''}`);
    } catch (e) { /* remplace ci-dessous */ }
    setDispensing(false);
  };

  const marquerDispensee = async () => {
    if (!prescription) return;
    setError('');
    setMessage('');
    setDispensing(true);
    try {
      await ensureCsrfCookie();
      const res = await api.post(`/pharmacy/prescriptions/${prescription.id}/dispense`);
      setPrescription(res.data?.prescription || prescription);
      setMessage(res.data?.message || 'Ordonnance marquée comme dispensée.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible de marquer comme dispensée.');
    } finally {
      setDispensing(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Chargement…</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" title="Accueil"><BrandLogo /></Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-slate-600">{user?.name}</span>
            <Link to="/dashboard" className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Tableau de bord</Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B4F8A] flex items-center gap-2">
            <Store className="w-7 h-7 text-[#1EA853]" />
            Espace pharmacie
          </h1>
          <p className="mt-1 text-sm text-slate-600">Saisissez ou scannez le code de l’ordonnance pour vérifier et enregistrer la dispensation.</p>
        </div>

        <form onSubmit={rechercher} className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex flex-col sm:flex-row gap-3">
          <input
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Lien /o/... ou code UUID"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]"
          />
          <button type="submit" className="rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold px-5 py-2.5 text-sm">Rechercher</button>
        </form>

        {message && <p className="text-sm text-green-700 font-semibold">{message}</p>}
        {error && <p className="text-sm text-red-600 font-semibold">{error}</p>}

        {prescription && (
          <div className="rounded-3xl bg-white border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#0B4F8A]">{prescription.reference_code}</h2>
                <p className="text-sm text-slate-600">Patient : {prescription.patient_alias || '—'}</p>
                <p className="text-xs text-slate-500">{prescription.facility?.name} · {prescription.practitioner?.name}</p>
              </div>
              {prescription.facility?.stamp_url && (
                <img src={prescription.facility.stamp_url} alt="Cachet" className="max-h-20 rounded-xl border border-slate-100 p-1 bg-white" />
              )}
            </div>

            <div className="grid gap-3">
              {(prescription.items || []).map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-100 p-4 flex items-start gap-3">
                  <Pill className="w-5 h-5 text-[#1EA853] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-800">{item.medication?.name}</p>
                    <p className="text-xs text-slate-600">
                      {item.dosage_quantity} {item.dosage_unit} · {item.duration_days} jour(s) ·{' '}
                      {[item.morning && 'matin', item.noon && 'midi', item.evening && 'soir'].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {prescription.already_dispensed ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Déjà dispensée le {new Date(prescription.dispensed_at).toLocaleString('fr-FR')} {prescription.dispensed_facility ? `par ${prescription.dispensed_facility}` : ''}.
              </div>
            ) : (
              <button
                type="button"
                disabled={dispensing}
                onClick={marquerDispensee}
                className="w-full rounded-xl bg-[#1EA853] hover:bg-[#178a44] text-white font-bold py-3.5 text-sm disabled:opacity-60"
              >
                {dispensing ? 'Enregistrement...' : 'Marquer comme dispensée'}
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}