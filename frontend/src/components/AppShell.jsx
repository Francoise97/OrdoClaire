import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Users, Pill, Headphones, BarChart3,
  Settings, LogOut, ShieldCheck, Store
} from 'lucide-react';
import { api, ensureCsrfCookie } from '../api/client';
import BrandLogo from './BrandLogo';

export default function AppShell({ title, subtitle, actions, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/auth/me');
        setUser(res.data?.user || null);
      } catch {
        setUser(null);
      }
    })();
  }, [location.pathname]);

  const roles = user?.roles || [];
  const isAdmin = roles.includes('admin');

  const menu = isAdmin
    ? [
        { to: '/admin/facilities', label: 'Établissements', icon: Store },
        { to: '/admin/users', label: 'Utilisateurs & équipe', icon: Users },
        { to: '/admin/medications', label: 'Médicaments', icon: Pill },
        { to: '/admin/audio', label: 'Fichiers audio', icon: Headphones },
        { to: '/admin/stamps', label: 'Cachets', icon: ShieldCheck },
        { to: '/admin/simulation', label: 'Simulation d’écran', icon: BarChart3 },
      ]
    : [
        { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
        { to: '/prescriptions/create', label: 'Ordonnances', icon: FileText },
        { to: '/team', label: 'Mon équipe', icon: Users },
        { to: '/pharmacie', label: 'Pharmacie', icon: Pill },
      ];

  const logout = async () => {
    try {
      await ensureCsrfCookie();
      await api.post('/auth/logout');
    } catch (e) { /* ignore */ }
    navigate('/login');
  };

  const nomAffiche = user?.name || 'Professionnel';
  const sousTitre = isAdmin ? 'Administrateur · OrdoClaire' : (user?.specialty || user?.facility?.name || 'Professionnel de santé');

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-[#0B2545] text-white flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-white/10">
          <Link to="/" title="Retour à l’accueil" className="block hover:opacity-90 transition">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shadow-sm inline-block">
              <BrandLogo size="sm" />
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-x-auto lg:overflow-visible flex lg:flex-col gap-1">
          {menu.map(({ to, label, icon: Icon }) => {
            const actif = location.pathname === to || location.pathname.startsWith(to + '/');
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition whitespace-nowrap ${
                  actif
                    ? 'bg-[#C9A227] text-[#0B2545] shadow'
                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link to="/parametres" className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-white/10">
            <Settings className="w-4 h-4" /> Paramètres
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-200 hover:bg-red-500/20 transition"
          >
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-100 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B2545]">
              {title || `Bonjour ${nomAffiche} !`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {subtitle || sousTitre}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              ← Accueil
            </Link>
            {actions}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-5">
          {children}
        </main>
      </div>
    </div>
  );
}