import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client';

const LIENS_ADMIN = [
  { to: '/dashboard', label: 'Tableau de bord' },
  { to: '/admin/facilities', label: 'Établissements' },
  { to: '/admin/medications', label: 'Médicaments' },
  { to: '/admin/audio', label: 'Audio' },
  { to: '/admin/prescriptions', label: 'Ordonnances (global)' },
  { to: '/admin/stamps', label: 'Cachets' },
  { to: '/admin/simulation', label: 'Simulation d’écran' },
];

const LIENS_PRO = [
  { to: '/dashboard', label: 'Tableau de bord' },
  { to: '/prescriptions/create', label: 'Nouvelle ordonnance' },
  { to: '/team', label: 'Équipe' },
  { to: '/pharmacie', label: 'Pharmacie' },
];

const LIENS_PATIENT = [
  { to: '/patient', label: 'Mes ordonnances' },
];

export default function RoleSidebar() {
  const [roles, setRoles] = useState([]);
  const location = useLocation();

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/auth/me');
        setRoles(res.data?.user?.roles || []);
      } catch {
        setRoles([]);
      }
    })();
  }, [location.pathname]);

  const estAdmin = roles.includes('admin');
  const estPatient = roles.includes('patient') && !estAdmin;
  const estPro = roles.some((r) => ['responsable', 'praticien'].includes(r)) && !estAdmin;

  const liens = estAdmin ? LIENS_ADMIN : estPatient ? LIENS_PATIENT : estPro ? LIENS_PRO : [];
  if (liens.length === 0) return null;

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-100 bg-white p-3">
      <nav className="flex lg:flex-col gap-1 overflow-x-auto">
        {liens.map((lien) => {
          const actif = location.pathname === lien.to || location.pathname.startsWith(lien.to + '/');
          return (
            <Link
              key={lien.to}
              to={lien.to}
              className={`rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap transition ${
                actif ? 'bg-[#0B4F8A] text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {lien.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}