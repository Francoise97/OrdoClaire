import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Headphones } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api, ensureCsrfCookie } from '../api/client';

export default function AdminMedicationsPage() {
  const [meds, setMeds] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const charger = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/medications');
      const list = res.data?.data || res.data?.medications || res.data || [];
      setMeds(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible de charger les médicaments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer ce médicament ?')) return;
    try {
      await ensureCsrfCookie();
      await api.delete(`/admin/medications/${id}`);
      await charger();
    } catch (err) {
      setError(err?.response?.data?.message || 'Suppression impossible.');
    }
  };

  const filtres = meds.filter((m) =>
    (m.name || '').toLowerCase().includes(q.toLowerCase()) ||
    (m.form || '').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <AppShell
      title="Gestion des médicaments"
      subtitle="Catalogue des médicaments et fichiers audio"
      actions={
        <button
          type="button"
          onClick={() => charger()}
          className="rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Ajouter
        </button>
      }
    >
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un médicament..."
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
          />
        </div>

        {error && <p className="text-xs font-bold text-red-600">{error}</p>}

        {loading ? (
          <p className="text-sm text-slate-500">Chargement...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="text-left px-4 py-3">Médicament</th>
                  <th className="text-left px-4 py-3">Forme</th>
                  <th className="text-left px-4 py-3">Description</th>
                  <th className="text-left px-4 py-3">Statut</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtres.map((m) => (
                  <tr key={m.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-[#0B2545]">{m.name}</td>
                    <td className="px-4 py-3 text-slate-600">{m.form || '—'}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{m.warnings || m.description || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[11px] font-bold">
                        Actif
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <Link to="/admin/medications" className="text-[#0B2545] hover:text-blue-700" title="Modifier">
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button type="button" onClick={() => supprimer(m.id)} className="text-red-500 hover:text-red-700" title="Supprimer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtres.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-slate-500 text-xs">
                      Aucun médicament trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Carte Gestion des fichiers audio */}
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-sky-50 text-[#0B2545] flex items-center justify-center">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-[#0B2545] text-sm">Gestion des fichiers audio</h2>
            <p className="text-xs text-emerald-700 font-semibold">
              19 segments audio disponibles (FR, Éwé, Kabyè)
            </p>
          </div>
        </div>
        <Link
          to="/admin/audio"
          className="rounded-xl bg-[#0B2545] text-white px-5 py-2.5 text-xs font-extrabold text-center hover:bg-[#081a33]"
        >
          Gérer
        </Link>
      </div>
    </AppShell>
  );
}