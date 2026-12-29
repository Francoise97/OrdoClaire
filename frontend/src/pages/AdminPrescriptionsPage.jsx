import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Search, Stamp, CheckCircle2, Clock, XCircle, Building2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api/client';

const STATUS_STYLES = {
  active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  completed: 'bg-slate-100 text-slate-700 border-slate-200',
  expired: 'bg-amber-100 text-amber-800 border-amber-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
};

const STATUS_LABEL = {
  active: 'Active',
  completed: 'Terminée',
  expired: 'Expirée',
  cancelled: 'Annulée',
};

export default function AdminPrescriptionsPage() {
  const navigate = useNavigate();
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
        await charger();
      } catch { navigate('/login'); }
    })();
  }, [navigate]);

  const rechercher = (e) => { e.preventDefault(); charger(q); };

  const total = rows.length;
  const actives = rows.filter((p) => p.status === 'active').length;
  const expirees = rows.filter((p) => p.status === 'expired' || p.status === 'cancelled').length;
  const dispensees = rows.filter((p) => p.dispensed_at).length;

  return (
    <div className="min-h-screen bg-[#F4F7FB] pb-14">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800 px-3 py-1 text-xs font-extrabold">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/admin/stamps" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#0B2545] transition">
              <Stamp className="w-3.5 h-3.5" /> Cachets
            </Link>
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#0B2545] transition">
              <ArrowLeft className="w-3.5 h-3.5" /> Tableau de bord
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545]">Toutes les ordonnances</h1>
          <p className="mt-1 text-sm text-slate-600">Vue globale et supervision des prescriptions de la plateforme.</p>
        </div>

        {/* KPI */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg transition">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-[#0B2545]">{total}</div>
              <div className="text-xs font-bold text-slate-500">Ordonnances</div>
            </div>
          </div>

          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg transition">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-emerald-600">{actives}</div>
              <div className="text-xs font-bold text-slate-500">Actives</div>
            </div>
          </div>

          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg transition">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white flex items-center justify-center shadow">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-sky-600">{dispensees}</div>
              <div className="text-xs font-bold text-slate-500">Dispensées</div>
            </div>
          </div>

          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg transition">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow">
              <XCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-amber-600">{expirees}</div>
              <div className="text-xs font-bold text-slate-500">Expirées / annulées</div>
            </div>
          </div>
        </div>

        <form onSubmit={rechercher} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher par référence ou patient..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10 transition"
            />
          </div>
          <button type="submit" className="rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white px-5 py-2.5 text-sm font-extrabold transition">
            Rechercher
          </button>
        </form>

        {error && <p className="text-sm text-red-600 font-semibold">{error}</p>}

        {loading ? (
          <p className="text-sm text-slate-500 animate-pulse">Chargement...</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune ordonnance.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wide">
                <tr>
                  <th className="text-left p-3.5">Référence</th>
                  <th className="text-left p-3.5">Patient</th>
                  <th className="text-left p-3.5">Établissement</th>
                  <th className="text-left p-3.5">Soignant</th>
                  <th className="text-left p-3.5">Statut</th>
                  <th className="text-left p-3.5">Dispensée</th>
                  <th className="text-right p-3.5">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100 hover:bg-[#EEF4FA]/80 transition-colors">
                    <td className="p-3.5 font-extrabold text-[#0B2545]">{p.reference_code}</td>
                    <td className="p-3.5 text-slate-700">{p.patient_alias || '—'}</td>
                    <td className="p-3.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <span>{p.facility?.name || '—'}</span>
                        {p.facility?.stamp_url && (
                          <img src={p.facility.stamp_url} alt="" className="h-6 w-6 object-contain border border-slate-200 rounded bg-white p-0.5" />
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-xs text-slate-600">{p.practitioner?.name || '—'}</td>
                    <td className="p-3.5">
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${STATUS_STYLES[p.status] || 'bg-slate-100 text-slate-600'}`}>
                        {STATUS_LABEL[p.status] || p.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs">
                      {p.dispensed_at ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {new Date(p.dispensed_at).toLocaleDateString('fr-FR')}
                        </span>
                      ) : (
                        <span className="text-slate-400">Non</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <a href={p.patient_url} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#0B2545]/20 bg-[#EEF4FA] text-[#0B2545] px-3 py-1.5 text-xs font-extrabold hover:bg-[#0B2545] hover:text-white transition">
                        Voir patient
                      </a>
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