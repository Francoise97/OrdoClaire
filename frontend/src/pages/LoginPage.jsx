import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Eye, EyeOff, Lock, User, QrCode, ArrowRight } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

export default function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await ensureCsrfCookie();
      const estEmail = identifier.includes('@');
      let res;

      if (estEmail) {
        res = await api.post('/auth/login', { email: identifier.trim(), password, remember });
      } else {
        res = await api.post('/auth/patient/login', { phone: identifier.trim(), password });
      }

      const user = res.data?.user || {};
      const roles = user.roles || [];
      const typeFac = (user.facility?.type || '').toLowerCase();

      if (roles.includes('patient')) {
        navigate('/patient');
      } else if (typeFac.includes('pharm')) {
        navigate('/pharmacie');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8">
        <div className="mb-3">
          <Link to="/" className="inline-flex items-center gap-1 text-xs font-bold text-[#0B2545] hover:underline">
            ← Retour à l’accueil
          </Link>
        </div>

        <div className="flex justify-center mb-4">
          <BrandLogo />
        </div>

        <h1 className="text-2xl font-extrabold text-[#0B2545] text-center">Connexion</h1>
        <p className="text-sm text-slate-500 text-center mt-1">Accédez à votre espace</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0B2545] mb-1">E-mail ou téléphone</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                placeholder="ex: contact@saintemarie.tg ou +228 90 99 00 90"
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B2545] mb-1">Mot de passe</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 pl-9 pr-10 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                aria-label="Afficher le mot de passe"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Se souvenir de moi
            </label>
            <Link to="/forgot-password" className="text-[#0B2545] font-semibold underline">
              Mot de passe oublié ?
            </Link>
          </div>

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white font-extrabold py-3 text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            <ArrowRight className="w-4 h-4" />
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            Outil d’aide à l’observance. Ne pose aucun diagnostic et ne remplace pas un avis médical.
          </span>
        </div>
      </div>
    </div>
  );
}