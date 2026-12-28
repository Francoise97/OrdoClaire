import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Activity, CheckCircle2, Calendar, Plus } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../api/client';

const BADGE = {
  active: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-slate-200 text-slate-700',
  expired: 'bg-amber-100 text-amber-800',
  cancelled: 'bg-red-100 text-red-700',
};

const LIBELLE_STATUT = {
  active: 'Active',
  completed: 'Terminée',
  expired: 'Expirée',
  cancelled: 'Annulée',
};

export default function DashboardPage() {
  const [stats, setStats] = useState({ patients: 0, adherence: 0, active: 0 });
  const [recent, setRecent] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const me = await api.get('/auth/me');
        setUser(me.data?.user || null);

        let dashboardData = {};
        try {
          const d = await api.get('/dashboard');
          dashboardData = d.data || {};
        } catch (e) { /* fallback */ }

        let liste = dashboardData.recent_prescriptions || [];
        if (!Array.isArray(liste) || liste.length === 0) {
          try {
            const pr = await api.get('/prescriptions');
            liste = pr.data?.data || pr.data?.prescriptions || pr.data || [];
          } catch (e) { liste = []; }
        }

        if (!Array.isArray(liste)) liste = [];
        setRecent(liste.slice(0, 6));

        const s = dashboardData.stats || dashboardData || {};
        setStats({
          patients: s.patients_total ?? s.patients ?? liste.length,
          adherence: s.adherence_rate ?? s.adherence ?? 0,
          active: s.active_prescriptions ?? s.active ?? liste.filter((x) => (x.display_status || x.status) === 'active').length,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const prenom = (user?.name || 'Docteur').split(' ')[0];

  return (
    <AppShell
      title={`Bonjour ${prenom} !`}
      subtitle="Voici un aperçu de votre activité"
      actions={
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600">
            <Calendar className="w-4 h-4" /> 7 derniers jours
          </span>
          <Link
            to="/prescriptions/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white px-4 py-2 text-xs font-extrabold"
          >
            <Plus className="w-4 h-4" /> Nouvelle ordonnance
          </Link>
        </div>
      }
    >
      {/* Cartes KPI */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-[#0B2545] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#0B2545]">{stats.patients}</div>
            <div className="text-xs text-slate-500 font-semibold">Patients</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-[#1EA853] flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#0B2545]">{stats.adherence}%</div>
            <div className="text-xs text-slate-500 font-semibold">Taux d’observance</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-amber-50 text-[#C9A227] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-[#0B2545]">{stats.active}</div>
            <div className="text-xs text-slate-500 font-semibold">Ordonnances actives</div>
          </div>
        </div>
      </div>

      {/* Tableau des dernières ordonnances */}
      <section className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b border-slate-100">
          <h2 className="font-extrabold text-[#0B2545] text-sm sm:text-base">Vos dernières ordonnances</h2>
          <Link to="/prescriptions/create" className="text-xs font-bold text-[#0B2545] underline">
            Voir tout →
          </Link>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">Chargement...</div>
        ) : recent.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">Aucune ordonnance pour le moment.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Patient</th>
                  <th className="text-left px-5 py-3">Médicaments</th>
                  <th className="text-left px-5 py-3">Créée le</th>
                  <th className="text-left px-5 py-3">Statut</th>
                  <th className="text-right px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((p) => {
                  const statut = p.display_status || p.status || 'active';
                  const nomMed =
                    p.items?.[0]?.medication?.name ||
                    p.premier_medicament ||
                    (p.items_count ? `${p.items_count} médicament(s)` : '—');
                  return (
                    <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-bold text-[#0B2545]">{p.patient_alias || 'Patient'}</td>
                      <td className="px-5 py-3 text-slate-600">{nomMed}</td>
                      <td className="px-5 py-3 text-slate-500 text-xs">
                        {p.start_date || (p.created_at ? new Date(p.created_at).toLocaleDateString('fr-FR') : '—')}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${BADGE[statut] || 'bg-slate-100 text-slate-600'}`}>
                          {LIBELLE_STATUT[statut] || statut}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link to={`/prescriptions/${p.id}`} className="text-xs font-bold text-[#0B2545] underline">
                          Ouvrir
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppShell>
  );
}