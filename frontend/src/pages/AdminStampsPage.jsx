import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Stamp, Upload } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

export default function AdminStampsPage() {
  const navigate = useNavigate();
  const [facilities, setFacilities] = useState([]);
  const [facilityId, setFacilityId] = useState('');
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await api.get('/auth/me');
        const roles = me.data?.user?.roles || [];
        if (!roles.includes('admin')) { navigate('/dashboard'); return; }

        const res = await api.get('/admin/facilities');
        const list = res.data?.data || res.data?.facilities || res.data || [];
        setFacilities(Array.isArray(list) ? list : []);
        if (Array.isArray(list) && list.length > 0) setFacilityId(String(list[0].id));
      } catch (err) {
        setError(err?.response?.data?.message || 'Impossible de charger les établissements.');
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const envoyer = async (e) => {
    e.preventDefault();
    if (!facilityId || !file) return;
    setError('');
    setMessage('');
    setUploading(true);
    try {
      await ensureCsrfCookie();
      const fd = new FormData();
      fd.append('stamp', file);
      const res = await api.post(`/admin/facilities/${facilityId}/stamp`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage(res.data?.message || 'Cachet enregistré.');
      setFile(null);
      const refreshed = await api.get('/admin/facilities');
      const list = refreshed.data?.data || refreshed.data?.facilities || refreshed.data || [];
      setFacilities(Array.isArray(list) ? list : []);
    } catch (err) {
      const data = err?.response?.data;
      const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
      setError(data?.message || first || 'Téléversement impossible.');
    } finally {
      setUploading(false);
    }
  };

  const courant = facilities.find((f) => String(f.id) === String(facilityId));

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Chargement…</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-5 h-16 flex items-center justify-between">
          <BrandLogo />
          <Link to="/admin/prescriptions" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
            <ArrowLeft className="w-3.5 h-3.5" /> Ordonnances
          </Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-5 py-8 space-y-5">
        <h1 className="text-2xl font-extrabold text-[#0B4F8A] flex items-center gap-2">
          <Stamp className="w-7 h-7 text-[#1EA853]" /> Cachet des hôpitaux
        </h1>
        <p className="text-sm text-slate-600">Téléversez le cachet (PNG, JPG ou SVG) d’un établissement. Il apparaîtra sur l’ordonnance patient et dans le PDF.</p>

        <form onSubmit={envoyer} className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Établissement</label>
            <select value={facilityId} onChange={(e) => setFacilityId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]">
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>{f.name} ({f.type || '—'})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Fichier du cachet</label>
            <input type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-slate-600" />
          </div>
          {courant?.stamp_url && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">Cachet actuel :</span>
              <img src={courant.stamp_url} alt="Cachet actuel" className="max-h-16 rounded-lg border border-slate-100 p-1 bg-white" />
            </div>
          )}
          {message && <p className="text-sm text-green-700 font-semibold">{message}</p>}
          {error && <p className="text-sm text-red-600 font-semibold">{error}</p>}
          <button type="submit" disabled={uploading || !file || !facilityId} className="inline-flex items-center gap-2 rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold px-5 py-2.5 text-sm disabled:opacity-60">
            <Upload className="w-4 h-4" />
            {uploading ? 'Envoi...' : 'Enregistrer le cachet'}
          </button>
        </form>
      </main>
    </div>
  );
}