import { useEffect, useState } from 'react';
import { Plus, Power, Trash2, UserRound, X } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../constants/ordoclaire';

export default function TeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', specialty: 'Médecin', email: '', password: '' });
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/team');
      setMembers(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/team', form);
      setForm({ name: '', specialty: 'Médecin', email: '', password: '' });
      setShowModal(false);
      setFeedback('Praticien ajouté avec succès.');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’ajout.');
    }
  };

  const toggleActive = async (member) => {
    try {
      const res = await api.put(`/team/${member.id}`, { is_active: !member.is_active });
      setFeedback(res.data.message);
      load();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Action impossible.');
    }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Supprimer ou désactiver ${member.name} ?`)) return;
    try {
      const res = await api.delete(`/team/${member.id}`);
      setFeedback(res.data.message);
      load();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Action impossible.');
    }
  };

  return (
    <AppShell
      title="Gestion de l’équipe"
      subtitle={`Praticiens rattachés à ${user?.facility?.name || 'votre établissement'} (RG1)`}
      actions={
        <button
          type="button"
          onClick={() => {
            setError('');
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white px-4 py-2.5 text-sm font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Ajouter un praticien
        </button>
      }
    >
      {feedback && (
        <div className="mb-4 rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm text-[#0B4F8A] font-medium flex justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Chargement…</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {members.map((member) => {
              const role = member.roles?.[0] || 'praticien';
              const isSelf = member.id === user?.id;
              return (
                <div key={member.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#0B4F8A]/10 text-[#0B4F8A] flex items-center justify-center shrink-0">
                      <UserRound className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-slate-900">{member.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-sky-100 text-[#0B4F8A] text-[11px] font-bold">
                          {ROLE_LABELS[role] || role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            member.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {member.is_active ? 'Actif' : 'Désactivé'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {member.specialty} · {member.email} · {member.prescriptions_count} ordonnance(s)
                      </div>
                    </div>
                  </div>

                  {!isSelf && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleActive(member)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
                        {member.is_active ? 'Désactiver' : 'Activer'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(member)}
                        className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Supprimer / désactiver"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0B4F8A]">Ajouter un praticien</h2>
              <button type="button" onClick={() => setShowModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nom complet *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="ex : Dr. Kodjo A."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Spécialité (Médecin, Pharmacien, Infirmier…) *</label>
                <input
                  type="text"
                  required
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">E-mail *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mot de passe provisoire *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="8 caractères minimum"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white text-sm font-bold cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
