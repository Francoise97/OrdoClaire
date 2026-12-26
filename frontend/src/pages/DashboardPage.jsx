import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, FilePlus2, Search, TrendingUp, Users } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES, STATUS_BADGES } from '../constants/ordoclaire';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [blockedError, setBlockedError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setBlockedError('');
      try {
        const [dashRes, listRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/prescriptions', { params: { status: statusFilter, search } }),
        ]);
        if (!active) return;
        setStats(dashRes.data.stats);
        setPrescriptions(listRes.data.data);
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 403) {
          setBlockedError(err.response?.data?.message || 'Établissement en attente de validation.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [statusFilter, search]);

  if (blockedError) {
    return (
      <AppShell title="Accès en attente" subtitle={user?.facility?.name}>
        <div className="bg-white rounded-3xl shadow-sm border border-amber-200 p-10 text-center max-w-xl mx-auto">
          <Clock className="w-14 h-14 text-amber-500 mx-auto mb-3" />
          <h2 className="text-xl font-extrabold text-slate-900">Établissement non encore actif</h2>
          <p className="text-sm text-slate-600 mt-2">{blockedError}</p>
          <p className="text-xs text-slate-500 mt-4">
            Règle de gestion RG2 : la validation manuelle par un administrateur est obligatoire avant toute émission d’ordonnance.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Tableau de bord"
      subtitle={user?.facility?.name || 'Espace établissement'}
      actions={
        <Link
          to="/prescriptions/create"
          className="inline-flex items-center gap-2 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white px-4 py-2.5 text-sm font-bold shadow-sm transition"
        >
          <FilePlus2 className="w-4 h-4" />
          Nouvelle ordonnance
        </Link>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Ordonnances (30j)</span>
            <CheckCircle2 className="w-4 h-4 text-[#0B4F8A]" />
          </div>
          <div className="text-3xl font-extrabold text-[#0B4F8A] mt-2">{stats?.prescriptions_30d ?? '—'}</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">{stats?.active_count ?? 0} active(s)</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Observance du jour</span>
            <TrendingUp className="w-4 h-4 text-[#1EA853]" />
          </div>
          <div className="text-3xl font-extrabold text-[#1EA853] mt-2">
            {stats ? `${stats.avg_daily_adherence} %` : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Moyenne des ordonnances actives</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Équipe</span>
            <Users className="w-4 h-4 text-[#0B4F8A]" />
          </div>
          <div className="text-3xl font-extrabold text-[#0B4F8A] mt-2">{stats?.team_count ?? '—'}</div>
          <div className="text-xs text-slate-500 mt-1">Praticiens rattachés</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Annulées</span>
            <AlertCircle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-800 mt-2">{stats?.cancelled_count ?? '—'}</div>
          <div className="text-xs text-slate-500 mt-1">{stats?.completed_count ?? 0} terminée(s)</div>
        </div>
      </div>

      {/* Prescriptions list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#0B4F8A]">Liste des ordonnances</h2>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un patient, médicament…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#0B4F8A]"
            />
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex gap-2 flex-wrap">
          {[
            { id: 'all', label: 'Toutes' },
            { id: 'active', label: 'Active' },
            { id: 'completed', label: 'Terminée' },
            { id: 'cancelled', label: 'Annulée' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-[#0B4F8A] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Chargement…</div>
        ) : prescriptions.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Aucune ordonnance trouvée. Créez-en une en moins d’une minute.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {prescriptions.map((rx) => {
              const badge = STATUS_BADGES[rx.display_status] || STATUS_BADGES.active;
              const lang = LANGUAGES[rx.preferred_language]?.label || rx.preferred_language;
              return (
                <Link
                  key={rx.id}
                  to={`/prescriptions/${rx.id}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 hover:bg-sky-50/50 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-[#0B4F8A]">{rx.reference_code}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">· {lang}</span>
                    </div>
                    <div className="font-semibold text-slate-800 mt-1">{rx.patient_alias}</div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">{rx.medications_summary}</div>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <div className="w-28">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                        <span>Jour</span>
                        <span>{rx.adherence_daily.percentage}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-[#1EA853] rounded-full transition-all"
                          style={{ width: `${rx.adherence_daily.percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      <div>Expire le</div>
                      <div className="font-bold text-slate-700">
                        {new Date(rx.expires_at).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
