import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Stamp, Search } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api/client';

export default function AdminPrescriptionsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const charger = async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/prescriptions', { params: search ? { q: search } : {} });
      const data = res.data?.data || res.data?.prescriptions || [];
      setRows(data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible de charger les ordonnances.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await api.get('/auth/me');
        const roles = me.data?.user?.roles || [];
        if (!roles.includes('admin')) { navigate('/dashboard'); return; }
        setUser(me.data.user);
        await charger();
      } catch {
        navigate('/login');
      }
    })();
  }, [navigate]);

  const rechercher = async (e) => {
    e.preventDefault();
    await charger(q);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden sm:inline rounded-full bg-[#EEF4FA] text-[#0B4F8A] px-3 py-1 text-xs font-bold">Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin/stamps" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              <Stamp className="w-3.5 h-3.5" /> Cachets d’hôpitaux
            </Link>
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              <ArrowLeft className="w-3.5 h-3.5" /> Tableau de bord
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8 space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B4F8A] flex items-center gap-2">
            <FileText className="w-7 h-7 text-[#1EA853]" />
            Toutes les ordonnances
          </h1>
          <p className="mt-1 text-sm text-slate-600">Supervision globale réservée à l’administrateur.</p>
        </div>

        <form onSubmit={rechercher} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher une référence ou un patient..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]"
            />
          </div>
          <button type="submit" className="rounded-xl bg-[#0B4F8A] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#083963]">Rechercher</button>
        </form>

        {error && <p className="text-sm text-red-600 font-semibold">{error}</p>}
        {loading ? (
          <p className="text-sm text-slate-500">Chargement...</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune ordonnance.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="text-left p-3">Référence</th>
                  <th className="text-left p-3">Patient</th>
                  <th className="text-left p-3">Établissement</th>
                  <th className="text-left p-3">Soignant</th>
                  <th className="text-left p-3">Statut</th>
                  <th className="text-left p-3">Dispensée</th>
                  <th className="text-right p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="p-3 font-bold text-slate-800">{p.reference_code}</td>
                    <td className="p-3">{p.patient_alias || '—'}</td>
                    <td className="p-3">{p.facility?.name || '—'}</td>
                    <td className="p-3">{p.practitioner?.name || '—'}</td>
                    <td className="p-3">{p.status}</td>
                    <td className="p-3 text-xs">{p.dispensed_at ? new Date(p.dispensed_at).toLocaleDateString('fr-FR') : '—'}</td>
                    <td className="p-3 text-right">
                      <a href={p.patient_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#0B4F8A] underline">Voir patient</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}