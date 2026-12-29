import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Smartphone } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import SimulateurEcran from '../components/SimulateurEcran';
import { api } from '../api/client';

export default function AdminSimulationPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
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
            <span className="hidden sm:inline rounded-full bg-[#EEF4FA] text-[#0B2545] px-3 py-1 text-xs font-bold">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/facilities"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Établissements
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2545] flex items-center gap-2">
            <Smartphone className="w-7 h-7 text-[#1EA853]" />
            Simulation d’écran responsive
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Vérifiez le rendu des pages publiques sur téléphone Android, tablette et ordinateur.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <Link to="/admin/facilities" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B2545] hover:text-[#0B2545]">Établissements</Link>
          <Link to="/admin/users" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B2545] hover:text-[#0B2545]">Utilisateurs & équipe</Link>
          <Link to="/admin/medications" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B2545] hover:text-[#0B2545]">Médicaments</Link>
          <Link to="/admin/audio" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B2545] hover:text-[#0B2545]">Audio</Link>
          <Link to="/admin/stamps" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-700 hover:border-[#0B2545] hover:text-[#0B2545]">Cachets</Link>
          <span className="rounded-xl bg-[#0B2545] text-white px-3 py-2 font-bold">Simulation d’écran</span>
        </div>

        <SimulateurEcran />

        <div className="rounded-2xl bg-[#EEF4FA] border border-[#0B2545]/15 p-4 text-xs text-slate-700 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#0B2545] shrink-0" />
          <p>
            Connecté en tant que <strong>{user?.name || user?.email}</strong>. La simulation n’affiche que les pages publiques, jamais les ordonnances nominatives des patients.
          </p>
        </div>
      </main>
    </div>
  );
}