import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api, ensureCsrfCookie } from '../api/client';

export default function PatientRegisterPage() {
  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-lg space-y-4">
          <h1 className="text-xl font-extrabold text-[#0B2545]">Compte patient en attente de vérification</h1>
          <p className="text-sm text-slate-600">
            Votre inscription a été enregistrée. Un administrateur doit la valider avant que vous puissiez accéder à votre espace patient.
          </p>
          <Link to="/login" className="inline-block rounded-xl bg-[#0B2545] text-white px-5 py-2.5 text-xs font-extrabold">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '', last_name: '', phone: '', date_of_birth: '',
    sex: 'F', city: '', password: '', password_confirmation: '', consent: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await ensureCsrfCookie();
      await api.post('/auth/patient/register', { ...form, consent: form.consent ? 'yes' : '' });
      setSuccess(true);
    } catch (err) {
      const data = err?.response?.data;
      const firstError = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
      const status = err?.response?.status || 'reseau/CORS';
      const detail = data?.message || firstError || err?.message || 'aucune reponse du serveur';
      setError('Erreur ' + status + ' : ' + detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-xl border border-slate-100 p-7">
        <div className="flex justify-center mb-5"><BrandLogo /></div>
        <h1 className="text-2xl font-bold text-[#0B4F8A] text-center">Créer mon compte patient</h1>
        <p className="mt-1 text-center text-sm text-slate-600">Quelques informations suffisent pour retrouver vos ordonnances.</p>

        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Prénom</label>
            <input name="first_name" value={form.first_name} onChange={change} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Nom</label>
            <input name="last_name" value={form.last_name} onChange={change} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Téléphone</label>
            <input name="phone" type="tel" value={form.phone} onChange={change} required placeholder="+228 90 00 00 00" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Date de naissance</label>
            <input name="date_of_birth" type="date" value={form.date_of_birth} onChange={change} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Sexe</label>
            <select name="sex" value={form.sex} onChange={change} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]">
              <option value="F">Femme</option>
              <option value="M">Homme</option>
              <option value="autre">Autre</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Ville</label>
            <input name="city" value={form.city} onChange={change} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe</label>
            <input name="password" type="password" value={form.password} onChange={change} required minLength={8} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Confirmer le mot de passe</label>
            <input name="password_confirmation" type="password" value={form.password_confirmation} onChange={change} required minLength={8} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
          </div>

          <label className="sm:col-span-2 flex items-start gap-2 text-xs text-slate-600">
            <input type="checkbox" name="consent" checked={form.consent} onChange={change} required className="mt-0.5" />
            <span>J’accepte que mes ordonnances soient rattachées à mon compte patient, dans le respect de la loi togolaise n° 2019-014 sur les données personnelles.</span>
          </label>

          {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={loading} className="sm:col-span-2 w-full rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold py-3 text-sm disabled:opacity-60">
            {loading ? 'Inscription...' : 'Créer mon compte'}
          </button>
        </form>
          <p class="mt-4 text-center text-xs"><Link to="/" class="font-bold text-[#0B2545] underline">&larr; Retour accueil</Link></p>

        <p className="mt-5 text-center text-sm text-slate-600">
          Déjà inscrit ? <Link to="/patient/login" className="font-semibold text-[#0B4F8A] underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}