import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Smartphone, Users, HeartPulse } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IS_DEMO_MODE } from '../api/client';
import BrandLogo from '../components/BrandLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password, remember);
      if (user.roles?.includes('admin')) {
        navigate('/admin/facilities');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la connexion.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#EEF4FA]">
      {/* Left branding panel */}
      <div className="lg:w-1/2 bg-gradient-to-br from-[#0B4F8A] via-[#0B4F8A] to-[#1EA853] text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <BrandLogo size="md" light showTagline />
        </div>

        <div className="my-10 space-y-6">
          <h1 className="text-3xl lg:text-4xl font-extrabold leading-tight">
            Des ordonnances claires, visuelles et vocales en français, éwé et kabyè.
          </h1>
          <p className="text-sky-100 text-base max-w-lg">
            Créez en moins d’une minute un lien sécurisé et un QR Code permettant à chaque patient de comprendre et suivre son traitement sans compte ni mot de passe.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-md pt-2">
            {[
              { icon: ShieldCheck, label: 'Sécurisé et fiable' },
              { icon: Users, label: 'Multi-établissements' },
              { icon: Smartphone, label: 'Accessible partout' },
              { icon: HeartPulse, label: 'Meilleure observance' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 bg-white/10 rounded-xl px-3.5 py-2.5 text-sm font-semibold">
                <Icon className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs text-sky-100/80">
          Conforme à l’approche de minimisation des données (loi togolaise n° 2019-014 — IPDCP).
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-7 sm:p-9">
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="lg:hidden mb-3">
              <BrandLogo size="lg" stacked showTagline />
            </div>
            <h2 className="text-2xl font-extrabold text-[#0B4F8A]">Connexion</h2>
            <p className="text-sm text-slate-600 mt-1">Accédez à votre espace établissement ou administration.</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Adresse e-mail</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#0B4F8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ex : direction@chulome.tg"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-[#0B4F8A] focus:ring-2 focus:ring-[#0B4F8A]/20 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mot de passe</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#0B4F8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 focus:border-[#0B4F8A] focus:ring-2 focus:ring-[#0B4F8A]/20 outline-none text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Afficher le mot de passe"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-300 text-[#0B4F8A]"
                />
                Se souvenir de moi
              </label>
              <span className="text-slate-400" title="En v1, contactez le responsable ou l'administrateur pour réinitialiser votre accès.">
                Aide accès : responsable
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white font-bold text-base shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-5">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-bold text-[#0B4F8A] hover:underline">
              Inscrire un établissement
            </Link>
          </p>

          {IS_DEMO_MODE && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Comptes de démonstration rapides (mot de passe : Password123!)
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => quickFill('admin@ordoclaire.tg')}
                  className="rounded-lg border border-slate-200 px-2.5 py-2 hover:bg-slate-50 font-semibold text-[#0B4F8A] cursor-pointer"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('direction@chulome.tg')}
                  className="rounded-lg border border-slate-200 px-2.5 py-2 hover:bg-slate-50 font-semibold text-[#0B4F8A] cursor-pointer"
                >
                  Responsable CHU
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('mensah@chulome.tg')}
                  className="rounded-lg border border-slate-200 px-2.5 py-2 hover:bg-slate-50 font-semibold text-[#0B4F8A] cursor-pointer"
                >
                  Praticien CHU
                </button>
                <Link
                  to="/o/11111111-2222-4333-8444-555555555555"
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 hover:bg-emerald-100 font-semibold text-emerald-800 text-center"
                >
                  Vue Patient (QR)
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
