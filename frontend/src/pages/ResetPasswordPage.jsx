import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api/client';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const emailParam = params.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        token,
        email,
        password,
        password_confirmation: confirmation,
      });
      setMessage(res.data?.message || 'Mot de passe réinitialisé.');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      const data = err?.response?.data;
      const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
      setError(data?.message || first || 'Réinitialisation impossible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-xl border border-slate-100 p-7">
        <div className="flex justify-center mb-5"><BrandLogo /></div>
        <h1 className="text-2xl font-bold text-[#0B4F8A] text-center">Nouveau mot de passe</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">E-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Nouveau mot de passe</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Confirmer</label>
            <input type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} required minLength={8} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          {message && <p className="text-sm text-green-700">{message}</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold py-3 text-sm disabled:opacity-60">
            {loading ? 'Enregistrement...' : 'Réinitialiser'}
          </button>
        </form>
          <p class="mt-4 text-center text-xs"><Link to="/" class="font-bold text-[#0B2545] underline">&larr; Retour accueil</Link></p>
        <p className="mt-5 text-center text-sm text-slate-600">
          <Link to="/login" className="font-semibold text-[#0B4F8A] underline">Retour à la connexion</Link>
        </p>
      </div>
    </div>
  );
}