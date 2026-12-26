import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  FilePlus2,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  ShieldCheck,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IS_DEMO_MODE } from '../api/client';
import BrandLogo from './BrandLogo';
import { ROLE_LABELS } from '../constants/ordoclaire';

export default function AppShell({ title, subtitle, actions, children }) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = hasRole('admin');
  const isResponsable = hasRole('responsable');

  const navItems = isAdmin
    ? [
        { to: '/admin/facilities', label: 'Établissements', icon: Building2 },
        { to: '/admin/medications', label: 'Médicaments', icon: Pill },
        { to: '/admin/audio', label: 'Segments audio (51)', icon: Volume2 },
      ]
    : [
        { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
        { to: '/prescriptions/create', label: 'Nouvelle ordonnance', icon: FilePlus2 },
        ...(isResponsable ? [{ to: '/team', label: 'Équipe', icon: Users }] : []),
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const primaryRole = user?.roles?.[0] ? ROLE_LABELS[user.roles[0]] || user.roles[0] : '';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0B4F8A] text-white">
      <div className="px-5 py-5 border-b border-white/15">
        <Link to={isAdmin ? '/admin/facilities' : '/dashboard'} className="block">
          <BrandLogo size="sm" light showTagline />
        </Link>
      </div>

      {user?.facility && (
        <div className="mx-4 mt-4 rounded-xl bg-white/10 px-3.5 py-3 text-sm">
          <div className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">Établissement</div>
          <div className="font-bold truncate mt-0.5">{user.facility.name}</div>
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            {user.facility.is_suspended
              ? 'Suspendu'
              : user.facility.is_verified
              ? 'Vérifié'
              : 'En attente de validation'}
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-5 space-y-1.5">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition ${
                isActive ? 'bg-[#1EA853] text-white shadow-sm' : 'text-sky-100 hover:bg-white/10'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/15 space-y-3">
        <div className="px-1">
          <div className="font-semibold text-sm truncate">{user?.name}</div>
          <div className="text-xs text-sky-200 truncate">
            {primaryRole} {user?.specialty ? `· ${user.specialty}` : ''}
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2.5 text-sm font-semibold transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#EEF4FA]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">
            <SidebarContent />
          </div>
          <button
            type="button"
            aria-label="Fermer le menu"
            className="flex-1 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {IS_DEMO_MODE && (
          <div className="bg-amber-500/15 border-b border-amber-300/60 px-4 py-1.5 text-xs text-amber-900 font-medium text-center">
            Mode démonstration local actif (données sauvegardées dans votre navigateur). Connectez Laravel 12 en passant <code>VITE_DEMO_MODE=false</code>.
          </div>
        )}

        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Ouvrir le menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B4F8A] truncate">{title}</h1>
              {subtitle && <p className="text-sm text-slate-600 truncate">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
