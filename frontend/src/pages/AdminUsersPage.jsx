import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Search, UserCheck, UserX, Clock } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [statut, setStatut] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const charger = async (search = q, status = statut) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search) params.q = search;
      if (status) params.status = status;
      const res = await api.get('/admin/users', { params });
      setRows(res.data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible de charger les utilisateurs.');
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
        await charger('', '');
      } catch { navigate('/login'); }
    })();
  }, [navigate]);

  const valider = async (id) => {
    setMessage(''); setError('');
    try {
      await ensureCsrfCookie();
      await api.post(`/admin/users/${id}/verify`);
      setMessage('Compte validé et activé.');
      await charger();
    } catch (err) {
      setError(err?.response?.data?.message || 'Validation impossible.');
    }
  };

  const basculer = async (id) => {
    setMessage(''); setError('');
    try {
      await ensureCsrfCookie();
      const res = await api.post(`/admin/users/${id}/toggle`);
      setMessage(res.data?.message || 'Statut mis à jour.');
      await charger();
    } catch (err) {
      setError(err?.response?.data?.message || 'Action impossible.');
    }
  };

  const rechercher = (e) => { e.preventDefault(); charger(q, statut); };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden sm:inline rounded-full bg-[#EEF4FA] text-[#0B2545] px-3 py-1 text-xs font-bold">Admin</span>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
            <ArrowLeft className="w-3.5 h-3.5" /> Tableau de bord
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-8 space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2545]">Utilisateurs & connexions</h1>
          <p className="mt-1 text-sm text-slate-600">Validez les inscriptions en attente et suivez les dernières connexions.</p>
        </div>

        <form onSubmit={rechercher} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher nom, email ou téléphone..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545]" />
          </div>
          <select value={statut} onChange={(e) => setStatut(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
            <option value="">Tous les statuts</option>
            <option value="pending">En attente de validation</option>
            <option value="active">Actifs</option>
          </select>
          <button type="submit" className="rounded-xl bg-[#0B2545] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#081a33]">Filtrer</button>
        </form>

        {message && <p className="text-sm font-bold text-emerald-700">{message}</p>}
        {error && <p className="text-sm font-bold text-red-600">{error}</p>}

        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="text-left p-3">Nom</th>
                <th className="text-left p-3">Email / Téléphone</th>
                <th className="text-left p-3">Rôle</th>
                <th className="text-left p-3">Établissement</th>
                <th className="text-left p-3">Dernière connexion</th>
                <th className="text-left p-3">Statut</th>
                <th className="text-right p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="p-5 text-slate-500 text-center">Chargement...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={7} className="p-5 text-slate-500 text-center">Aucun utilisateur trouvé.</td></tr>
              ) : rows.map((u) => (
                <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                  <td className="p-3 font-bold text-[#0B2545]">{u.name}</td>
                  <td className="p-3 text-xs text-slate-600">
                    <div>{u.email}</div>
                    {u.phone && <div className="text-slate-400">{u.phone}</div>}
                  </td>
                  <td className="p-3 text-xs font-bold text-slate-700">{(u.roles || []).join(', ')}</td>
                  <td className="p-3 text-xs text-slate-600">
                    {u.facility ? (
                      <span>
                        {u.facility.name}
                        {u.facility.is_verified ? <span className="text-emerald-700"> · vérifié</span> : <span className="text-amber-700"> · non vérifié</span>}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="p-3 text-xs text-slate-500">
                    {u.last_login_at ? new Date(u.last_login_at).toLocaleString('fr-FR') : 'Jamais'}
                  </td>
                  <td className="p-3">
                    {u.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-bold">
                        <Clock className="w-3.5 h-3.5" /> En attente
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    {!u.is_active && (
                      <button onClick={() => valider(u.id)} className="rounded-lg bg-[#1EA853] text-white px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5" /> Valider
                      </button>
                    )}
                    {u.is_active && (
                      <button onClick={() => basculer(u.id)} className="rounded-lg border border-red-200 text-red-600 px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1">
                        <UserX className="w-3.5 h-3.5" /> Désactiver
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}