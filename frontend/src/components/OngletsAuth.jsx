import { Link, useLocation } from 'react-router-dom';

export default function OngletsAuth() {
  const { pathname } = useLocation();
  const style = (actif) => `rounded-xl py-2.5 text-center text-sm font-bold transition ${actif ? 'bg-white text-[#0B4F8A] shadow' : 'text-slate-500 hover:text-[#0B4F8A]'}`;

  return (
    <nav className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
      <Link to="/login" className={style(pathname === '/login')}>Se connecter</Link>
      <Link to="/register" className={style(pathname === '/register')}>S’inscrire</Link>
    </nav>
  );
}