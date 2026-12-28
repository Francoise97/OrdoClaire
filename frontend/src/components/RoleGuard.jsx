import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api } from '../api/client';

export function homeForRoles(roles = []) {
  if (roles.includes('patient') && roles.length === 1) return '/patient';
  if (roles.includes('admin') || roles.includes('responsable') || roles.includes('praticien')) return '/dashboard';
  if (roles.includes('patient')) return '/patient';
  return '/login';
}

export default function RoleGuard({ allow = [], children }) {
  const [etat, setEtat] = useState({ loading: true, roles: [], ok: false });
  const location = useLocation();

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const res = await api.get('/auth/me');
        const roles = res.data?.user?.roles || [];
        if (!actif) return;
        const ok = allow.length === 0 || allow.some((r) => roles.includes(r));
        setEtat({ loading: false, roles, ok });
      } catch {
        if (actif) setEtat({ loading: false, roles: [], ok: false });
      }
    })();
    return () => { actif = false; };
  }, [allow.join(','), location.pathname]);

  if (etat.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500 font-semibold">
        Vérification des droits…
      </div>
    );
  }

  if (!etat.ok) {
    const cible = etat.roles.length > 0 ? homeForRoles(etat.roles) : '/login';
    return <Navigate to={cible} replace />;
  }

  return children;
}