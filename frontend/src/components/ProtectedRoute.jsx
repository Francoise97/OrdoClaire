import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EEF4FA]">
        <div className="text-[#0B4F8A] font-semibold animate-pulse">Chargement d’OrdoClaire…</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.some((r) => user.roles?.includes(r))) {
    const fallback = user.roles?.includes('admin') ? '/admin/facilities' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
