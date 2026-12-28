import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data?.message || 'Si un compte correspond à cet e-mail, un lien a été envoyé.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible d’envoyer le lien.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-xl border border-slate-100 p-7">
        <div className="flex justify-center mb-5"><BrandLogo /></div>
        <h1 className="text-2xl font-bold text-[#0B4F8A] text-center">Mot de passe oublié</h1>
        <p className="mt-1 text-center text-sm text-slate-600">
          Entrez votre e-mail. Vous recevrez un lien de réinitialisation.
        </p>
        <p className="mt-2 text-center text-xs text-slate-500">
          Patients inscrits avec un numéro uniquement : demandez à votre soignant ou à l’administrateur.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Adresse e-mail</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          {message && <p className="text-sm text-green-700">{message}</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold py-3 text-sm disabled:opacity-60">
            {loading ? 'Envoi...' : 'Envoyer le lien'}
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