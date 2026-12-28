import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await ensureCsrfCookie();
      const res = await api.post('/auth/login', { email, password });
      const roles = res.data?.user?.roles || [];

      if (!roles.includes('admin')) {
        try { await api.post('/auth/logout'); } catch (e2) { /* ignore */ }
        setError('Acces refuse : ce compte n est pas administrateur.');
        setLoading(false);
        return;
      }

      navigate('/admin/prescriptions');
    } catch (err) {
      setError(err?.response?.data?.message || 'Identifiants administrateur incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B2545] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-7 space-y-5">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FA] text-[#0B2545] px-3 py-1 text-[11px] font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5" /> Espace securise
          </div>
          <h1 className="text-xl font-extrabold text-[#0B2545]">Acces Administrateur</h1>
          <p className="text-xs text-slate-500">Reserve aux super-administrateurs OrdoClaire</p>
        </div>

        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Email administrateur</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Mot de passe</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>
          </div>

          {error && <p className="text-xs font-bold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white font-extrabold py-3 text-sm disabled:opacity-60"
          >
            {loading ? 'Verification...' : 'Se connecter en tant qu administrateur'}
          </button>
        </form>

        <p className="text-center text-xs">
          <Link to="/" className="inline-flex items-center gap-1 font-bold text-slate-500 underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Retour au site
          </Link>
        </p>
      </div>
    </div>
  );
}