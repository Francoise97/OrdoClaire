import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import OngletsAuth from '../components/OngletsAuth';
import { api, ensureCsrfCookie } from '../api/client';

export default function LoginPage() {
  const navigate = useNavigate();
  const [onglet, setOnglet] = useState('pro');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [errorPro, setErrorPro] = useState('');
  const [loadingPro, setLoadingPro] = useState(false);

  const [phone, setPhone] = useState('');
  const [patientPassword, setPatientPassword] = useState('');
  const [errorPatient, setErrorPatient] = useState('');
  const [loadingPatient, setLoadingPatient] = useState(false);

  const submitPro = async (e) => {
    e.preventDefault();
    setErrorPro('');
    setLoadingPro(true);
    try {
      await ensureCsrfCookie();
      await api.post('/auth/login', { email, password, remember });
      navigate('/dashboard');
    } catch (err) {
      setErrorPro(err?.response?.data?.message || 'Identifiants incorrects.');
    } finally {
      setLoadingPro(false);
    }
  };

  const submitPatient = async (e) => {
    e.preventDefault();
    setErrorPatient('');
    setLoadingPatient(true);
    try {
      await ensureCsrfCookie();
      await api.post('/auth/patient/login', { phone, password: patientPassword });
      navigate('/patient');
    } catch (err) {
      setErrorPatient(err?.response?.data?.message || 'Téléphone ou mot de passe incorrect.');
    } finally {
      setLoadingPatient(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-xl border border-slate-100 p-7">
        <div className="flex justify-center mb-5"><BrandLogo /></div>
        {onglet === 'pro' && <OngletsAuth />}
        <h1 className="text-2xl font-bold text-[#0B4F8A] text-center">Connexion</h1>
        <p className="mt-1 text-center text-sm text-slate-600">Accédez à votre espace.</p>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setOnglet('pro')}
            className={`rounded-xl py-2.5 text-sm font-bold transition ${onglet === 'pro' ? 'bg-white text-[#0B4F8A] shadow' : 'text-slate-500 hover:text-[#0B4F8A]'}`}
          >
            Professionnel
          </button>
          <button
            type="button"
            onClick={() => setOnglet('patient')}
            className={`rounded-xl py-2.5 text-sm font-bold transition ${onglet === 'patient' ? 'bg-white text-[#0B4F8A] shadow' : 'text-slate-500 hover:text-[#0B4F8A]'}`}
          >
            Patient
          </button>
        </div>

        {onglet === 'pro' ? (
          <form onSubmit={submitPro} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Adresse e-mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Se souvenir de moi
              </label>
              <Link to="/login" className="text-[#0B4F8A] underline">Aide accès : responsable</Link>
            </div>
            {errorPro && <p className="text-sm text-red-600">{errorPro}</p>}
            <button type="submit" disabled={loadingPro} className="w-full rounded-xl bg-[#1EA853] hover:bg-[#178a44] text-white font-bold py-3 text-sm disabled:opacity-60">
              {loadingPro ? 'Connexion...' : 'Se connecter'}
            </button>
            <p className="text-center text-sm text-slate-600">
              Pas encore de compte ? <Link to="/register" className="font-semibold text-[#0B4F8A] underline">Inscrire un établissement</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={submitPatient} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Téléphone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+228 90 00 00 00" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe</label>
              <input type="password" value={patientPassword} onChange={(e) => setPatientPassword(e.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]" />
            </div>
            {errorPatient && <p className="text-sm text-red-600">{errorPatient}</p>}
            <button type="submit" disabled={loadingPatient} className="w-full rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold py-3 text-sm disabled:opacity-60">
              {loadingPatient ? 'Connexion...' : 'Se connecter'}
            </button>
            <p className="text-center text-sm text-slate-600">
              Pas encore de compte ? <Link to="/patient/register" className="font-semibold text-[#0B4F8A] underline">Créer mon compte patient</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}