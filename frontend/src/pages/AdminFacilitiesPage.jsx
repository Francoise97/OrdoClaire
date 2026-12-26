import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, PauseCircle, PlayCircle, X } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../api/client';
import { FACILITY_TYPE_LABELS } from '../constants/ordoclaire';

export default function AdminFacilitiesPage() {
  const [statusTab, setStatusTab] = useState('pending');
  const [facilities, setFacilities] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, verified: 0, suspended: 0 });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/facilities', { params: { status: statusTab } });
      setFacilities(res.data.data);
      setCounts(res.data.counts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusTab]);

  const handleVerify = async (f) => {
    const res = await api.post(`/admin/facilities/${f.id}/verify`);
    setFeedback(res.data.message);
    load();
  };

  const handleSuspend = async (f) => {
    const res = await api.post(`/admin/facilities/${f.id}/suspend`);
    setFeedback(res.data.message);
    load();
  };

  return (
    <AppShell
      title="Validation des établissements"
      subtitle="Vérifiez le numéro d’agrément avant d’activer un établissement (F-A1, RG2)"
    >
      {feedback && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 font-medium flex justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex gap-2 flex-wrap mb-5">
        {[
          { id: 'pending', label: `En attente (${counts.pending})` },
          { id: 'verified', label: `Validés (${counts.verified})` },
          { id: 'suspended', label: `Suspendus (${counts.suspended})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusTab(tab.id)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition cursor-pointer ${
              statusTab === tab.id
                ? 'bg-[#0B4F8A] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 bg-white rounded-2xl p-10 text-center text-slate-500">Chargement…</div>
        ) : facilities.length === 0 ? (
          <div className="col-span-2 bg-white rounded-2xl p-10 text-center text-slate-500">
            Aucun établissement dans cette catégorie.
          </div>
        ) : (
          facilities.map((f) => (
            <div key={f.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#0B4F8A]/10 text-[#0B4F8A] flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-[#0B4F8A] text-lg leading-tight">{f.name}</div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">
                    {FACILITY_TYPE_LABELS[f.type] || f.type} · Agrément :{' '}
                    <span className="text-slate-800">{f.registration_number}</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">{f.address}</div>
                </div>
              </div>

              {f.responsable && (
                <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                  <strong>Responsable :</strong> {f.responsable.name} ({f.responsable.email})
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{f.users_count} membre(s)</span>
                <span>{f.prescriptions_count} ordonnance(s)</span>
              </div>

              <div className="flex gap-2.5">
                {f.validation_status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleVerify(f)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white text-sm font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Valider
                  </button>
                )}
                {f.validation_status === 'verified' && (
                  <button
                    type="button"
                    onClick={() => handleSuspend(f)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-sm font-bold cursor-pointer"
                  >
                    <PauseCircle className="w-4 h-4" /> Suspendre
                  </button>
                )}
                {f.validation_status === 'suspended' && (
                  <button
                    type="button"
                    onClick={() => handleSuspend(f)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white text-sm font-bold cursor-pointer"
                  >
                    <PlayCircle className="w-4 h-4" /> Réactiver
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
