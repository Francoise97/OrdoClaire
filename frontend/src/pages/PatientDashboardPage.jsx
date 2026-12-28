import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

const LIBELLES = { active: 'En cours', completed: 'Terminé', expired: 'Expiré', cancelled: 'Annulé' };

export default function PatientDashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const charger = async () => {
    const res = await api.get('/patient/prescriptions');
    setItems(res.data.prescriptions || []);
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await api.get('/auth/me');
        const roles = me.data?.user?.roles || [];
        if (!roles.includes('patient')) { navigate('/patient/login'); return; }
        setUser(me.data.user);
        await charger();
      } catch {
        navigate('/patient/login');
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const ajouter = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await ensureCsrfCookie();
      const res = await api.post('/patient/prescriptions/claim', { token });
      setMessage(res.data?.message || 'Ordonnance ajoutée.');
      setToken('');
      await charger();
    } catch (err) {
      setError(err?.response?.data?.message || 'Lien non reconnu.');
    }
  };

  const deconnexion = async () => {
    try { await ensureCsrfCookie(); await api.post('/auth/logout'); } catch (e) { /* ignore */ }
    navigate('/patient/login');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Chargement...</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100">
          <Link to="/" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">← Accueil</Link>
        <div className="max-w-4xl mx-auto px-5 h-16 flex items-center justify-between">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-slate-600">{user?.first_name || user?.name}</span>
            <button onClick={deconnexion} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Se déconnecter</button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-8">
        <h1 className="text-2xl font-bold text-[#0B4F8A]">Mes ordonnances</h1>
        <p className="mt-1 text-sm text-slate-600">Ajoutez une ordonnance avec le lien ou le QR Code remis par votre soignant.</p>

        <form onSubmit={ajouter} className="mt-6 rounded-2xl bg-white border border-slate-100 shadow-sm p-5">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Ajouter une ordonnance</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input value={token} onChange={(e) => setToken(e.target.value)} required placeholder="Collez le lien ou le code de l’ordonnance" className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
            <button type="submit" className="rounded-xl bg-[#1EA853] hover:bg-[#178a44] text-white font-bold px-5 py-2.5 text-sm">Ajouter</button>
          </div>
          {message && <p className="mt-3 text-sm text-green-700">{message}</p>}
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </form>

        <div className="mt-8 space-y-4">
          {items.length === 0 && <p className="text-sm text-slate-500">Aucune ordonnance rattachée pour le moment.</p>}
          {items.map((p) => (
            <article key={p.id} className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-bold text-slate-800">{p.reference_code || 'Ordonnance'}</h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{LIBELLES[p.status] || p.status}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{p.facility || 'Établissement'} · {p.items_count} médicament(s) · Début : {p.start_date}</p>
              </div>
              <Link to={'/o/' + p.access_token} className="rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white text-center font-bold px-4 py-2.5 text-sm">Voir mon traitement</Link>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}