import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle2, Clock, Search, UserCheck, UserX,
  Users, ShieldCheck, Stethoscope, Building2, Activity, Phone, Mail
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

const ROLE_STYLES = {
  admin: 'bg-purple-100 text-purple-800 border-purple-200',
  responsable: 'bg-blue-100 text-blue-800 border-blue-200',
  praticien: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  patient: 'bg-teal-100 text-teal-800 border-teal-200',
};

const ROLE_AVATAR = {
  admin: 'from-purple-500 to-indigo-600',
  responsable: 'from-blue-500 to-sky-600',
  praticien: 'from-emerald-500 to-teal-600',
  patient: 'from-teal-500 to-cyan-600',
};

function initiales(nom) {
  if (!nom) return '?';
  const parts = nom.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDate(iso) {
  if (!iso) return 'Jamais';
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Aujourd'hui " + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} j`;
  return d.toLocaleDateString('fr-FR');
}

export default function AdminUsersPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, active: 0, today: 0 });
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
      if (res.data?.stats) setStats(res.data.stats);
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
    <div className="min-h-screen bg-[#F4F7FB] pb-14">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800 px-3 py-1 text-xs font-extrabold">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin
            </span>
          </div>
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#0B2545] hover:text-[#0B2545] transition">
            <ArrowLeft className="w-3.5 h-3.5" /> Tableau de bord
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545]">Utilisateurs & connexions</h1>
            <p className="mt-1 text-sm text-slate-600">Validez les inscriptions en attente et suivez l’activité des comptes en temps réel.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-2 text-xs font-bold">
              <Activity className="w-4 h-4" /> {stats.today} connecté(s) aujourd’hui
            </span>
          </div>
        </div>

        {/* Cartes KPI */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg hover:border-[#0B2545]/30 transition-all duration-200">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-[#0B2545]">{stats.total}</div>
              <div className="text-xs font-bold text-slate-500">Total comptes</div>
            </div>
          </div>

          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg hover:border-amber-300 transition-all duration-200">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-amber-600">{stats.pending}</div>
              <div className="text-xs font-bold text-slate-500">En attente de validation</div>
            </div>
          </div>

          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg hover:border-emerald-300 transition-all duration-200">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-emerald-600">{stats.active}</div>
              <div className="text-xs font-bold text-slate-500">Comptes actifs</div>
            </div>
          </div>

          <div className="group rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-1 hover:shadow-lg hover:border-sky-300 transition-all duration-200">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-sky-600">{stats.today}</div>
              <div className="text-xs font-bold text-slate-500">Connexions aujourd’hui</div>
            </div>
          </div>
        </div>

        {/* Barre de recherche + filtres rapides */}
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-3">
          <form onSubmit={rechercher} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher un nom, e-mail ou téléphone..."
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545] focus:ring-2 focus:ring-[#0B2545]/10 transition"
              />
            </div>
            <button type="submit" className="rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white px-5 py-2.5 text-sm font-extrabold transition hover:-translate-y-0.5 active:translate-y-0">
              Filtrer
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {[
              { id: '', label: 'Tous', count: stats.total, actif: statut === '' },
              { id: 'pending', label: 'En attente', count: stats.pending, actif: statut === 'pending' },
              { id: 'active', label: 'Actifs', count: stats.active, actif: statut === 'active' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => { setStatut(f.id); charger(q, f.id); }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold border transition ${
                  f.actif
                    ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#0B2545] hover:text-[#0B2545]'
                }`}
              >
                {f.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${f.actif ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        )}

        {/* Tableau */}
        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="text-left px-4 py-3.5">Utilisateur</th>
                <th className="text-left px-4 py-3.5">Rôle</th>
                <th className="text-left px-4 py-3.5">Établissement</th>
                <th className="text-left px-4 py-3.5">Dernière connexion</th>
                <th className="text-left px-4 py-3.5">Statut</th>
                <th className="text-right px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-slate-500 text-center animate-pulse">Chargement des comptes...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-slate-500 text-center">Aucun utilisateur trouvé.</td></tr>
              ) : rows.map((u) => {
                const rolePrincipal = (u.roles && u.roles[0]) || 'patient';
                const roleStyle = ROLE_STYLES[rolePrincipal] || 'bg-slate-100 text-slate-700 border-slate-200';
                const avatarGradient = ROLE_AVATAR[rolePrincipal] || 'from-slate-400 to-slate-600';
                const jamaisConnecte = !u.last_login_at;

                return (
                  <tr
                    key={u.id}
                    className="border-t border-slate-100 hover:bg-[#EEF4FA]/80 transition-colors duration-150 group"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${avatarGradient} text-white text-xs font-extrabold flex items-center justify-center shadow-sm group-hover:scale-105 transition`}>
                          {initiales(u.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-extrabold text-[#0B2545] truncate">{u.name}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 truncate">
                            {u.email && <><Mail className="w-3 h-3" /> {u.email}</>}
                          </div>
                          {u.phone && (
                            <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                              <Phone className="w-3 h-3" /> {u.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold capitalize ${roleStyle}`}>
                        {rolePrincipal === 'praticien' && <Stethoscope className="w-3 h-3" />}
                        {rolePrincipal === 'responsable' && <Building2 className="w-3 h-3" />}
                        {rolePrincipal}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {u.facility ? (
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-700">{u.facility.name}</div>
                          {u.facility.is_verified ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                              <CheckCircle2 className="w-3 h-3" /> Vérifié
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
                              <Clock className="w-3 h-3" /> Non vérifié
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-xs">
                      <span className={`inline-flex items-center gap-1.5 font-semibold ${jamaisConnecte ? 'text-slate-400' : 'text-slate-700'}`}>
                        <span className={`h-2 w-2 rounded-full ${jamaisConnecte ? 'bg-slate-300' : 'bg-emerald-500'}`} />
                        {formatDate(u.last_login_at)}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      {u.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[11px] font-extrabold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-extrabold">
                          <Clock className="w-3.5 h-3.5" /> En attente
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      {!u.is_active ? (
                        <button
                          onClick={() => valider(u.id)}
                          className="rounded-xl bg-[#1EA853] hover:bg-[#178a44] text-white px-3.5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Valider
                        </button>
                      ) : (
                        <button
                          onClick={() => basculer(u.id)}
                          className="rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-300 px-3.5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                        >
                          <UserX className="w-3.5 h-3.5" /> Désactiver
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}