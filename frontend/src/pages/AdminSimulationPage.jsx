import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Smartphone } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import SimulateurEcran from '../components/SimulateurEcran';
import { api } from '../api/client';

export default function AdminSimulationPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const me = await api.get('/auth/me');
        const roles = me.data?.user?.roles || [];
        if (!roles.includes('admin')) {
          navigate('/dashboard');
          return;
        }
        setUser(me.data.user);

        try {
          const res = await api.get('/admin/preview-prescriptions');
          setPrescriptions(res.data?.prescriptions || []);
        } catch {
          // pas bloquant
        }
      } catch {
        navigate('/login');
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Chargement…</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden sm:inline rounded-full bg-[#EEF4FA] text-[#0B4F8A] px-3 py-1 text-xs font-bold">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tableau de bord
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B4F8A] flex items-center gap-2">
            <Smartphone className="w-7 h-7 text-[#1EA853]" />
            Simulation d’écran responsive
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Vérifiez le rendu de l’application sur téléphone Android, tablette et ordinateur, sans quitter le navigateur.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Link to="/admin/facilities" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B4F8A] hover:text-[#0B4F8A]">Établissements</Link>
          <Link to="/admin/medications" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B4F8A] hover:text-[#0B4F8A]">Médicaments</Link>
          <Link to="/admin/audio" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B4F8A] hover:text-[#0B4F8A]">Audio</Link>`n          <Link to="/admin/prescriptions" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B4F8A] hover:text-[#0B4F8A]">Ordonnances (global)</Link>`n          <Link to="/admin/stamps" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B4F8A] hover:text-[#0B4F8A]">Cachets</Link>
          <span className="rounded-xl bg-[#0B4F8A] text-white px-3 py-2 font-bold">Simulation d’écran</span>
        </div>

        <SimulateurEcran prescriptions={prescriptions} />

        <div className="rounded-2xl bg-[#EEF4FA] border border-[#0B4F8A]/15 p-4 text-xs text-slate-700 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0B4F8A] shrink-0" />
          <p>
            Connecté en tant que <strong>{user?.name || user?.email}</strong>. La simulation utilise une iframe réelle : les media queries Tailwind
            (<code className="font-mono">sm:</code>, <code className="font-mono">md:</code>, <code className="font-mono">lg:</code>) s’appliquent exactement comme sur l’appareil choisi.
          </p>
        </div>
      </main>
    </div>
  );
}