import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

export default function PatientLoginPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await ensureCsrfCookie();
      await api.post('/auth/patient/login', { phone, password });
      navigate('/patient');
    } catch (err) {
      setError(err?.response?.data?.message || 'Connexion impossible. Vérifiez vos informations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-xl border border-slate-100 p-7">
        <div className="flex justify-center mb-5"><BrandLogo /></div>
        <h1 className="text-2xl font-bold text-[#0B4F8A] text-center">Espace patient</h1>
        <p className="mt-1 text-center text-sm text-slate-600">Retrouvez vos ordonnances, même dans un autre hôpital.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Téléphone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+228 90 00 00 00" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold py-3 text-sm disabled:opacity-60">
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
          <p class="mt-4 text-center text-xs"><Link to="/" class="font-bold text-[#0B2545] underline">&larr; Retour accueil</Link></p>
        <p className="mt-5 text-center text-sm text-slate-600">
          Pas encore de compte ? <Link to="/patient/register" className="font-semibold text-[#0B4F8A] underline">Créer mon compte patient</Link>
        </p>
        <p className="mt-3 text-center text-xs text-slate-500">
          <Link to="/login" className="underline">Je suis un professionnel de santé</Link>
        </p>
      </div>
    </div>
  );
}