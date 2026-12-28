import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ChevronRight, Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { homeForRoles } from '../components/RoleGuard';
import { api, ensureCsrfCookie } from '../api/client';

const CHAMP = 'w-full rounded-xl border border-slate-200 pl-11 pr-11 py-3 text-sm outline-none focus:border-[#0B4F8A]';
const BOUTON = 'flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white cursor-pointer disabled:opacity-60';

export default function LoginPage() {
  const navigate = useNavigate();
  const [onglet, setOnglet] = useState('connexion');
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [visible, setVisible] = useState(false);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const seConnecter = async (e) => {
    e.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await ensureCsrfCookie();
      const res = identifiant.includes('@')
        ? await api.post('/auth/login', { email: identifiant.trim(), password: motDePasse })
        : await api.post('/auth/patient/login', { phone: identifiant.trim(), password: motDePasse });
      const { user } = res.data;
      navigate(user.facility?.type === 'pharmacy' ? '/pharmacie' : homeForRoles(user.roles));
    } catch (err) {
      setErreur(err?.response?.data?.message || 'Identifiants incorrects.');
    } finally {
      setEnvoi(false);
    }
  };

  const onglets = (actif) => `rounded-lg py-2.5 text-sm font-bold cursor-pointer ${actif ? 'bg-[#0B4F8A] text-white' : 'text-[#0B4F8A] hover:bg-sky-50'}`;

  return (
    <div className="min-h-screen bg-[#EEF4FA] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-xl border border-sky-100 p-7">
        <Link to="/" className="flex justify-center mb-6" aria-label="Retour à l’accueil">
          <BrandLogo size="lg" />
        </Link>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-sky-100 p-1">
          <button type="button" onClick={() => setOnglet('connexion')} className={onglets(onglet === 'connexion')}>Se connecter</button>
          <button type="button" onClick={() => setOnglet('inscription')} className={onglets(onglet === 'inscription')}>S’inscrire</button>
        </div>

        {onglet === 'connexion' ? (
          <>
            <form onSubmit={seConnecter} className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B4F8A]" />
                <input value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} required autoComplete="username" aria-label="Email ou numéro" placeholder="Email ou numéro" className={CHAMP} />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B4F8A]" />
                <input type={visible ? 'text' : 'password'} value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required autoComplete="current-password" aria-label="Mot de passe" placeholder="Mot de passe" className={CHAMP} />
                <button type="button" onClick={() => setVisible(!visible)} aria-label="Afficher le mot de passe" className="absolute right-4 top-1/2 -translate-y-1/2 text-[#0B4F8A] cursor-pointer">
                  {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {erreur && <p className="text-sm text-red-600">{erreur}</p>}
              <button type="submit" disabled={envoi} className={`${BOUTON} bg-[#0B4F8A] hover:bg-[#083963]`}>
                {envoi ? 'Connexion…' : 'Se connecter'} <ChevronRight className="w-4 h-4" />
              </button>
              <p className="text-center">
                <Link to="/forgot-password" className="text-xs text-slate-500 underline">Mot de passe oublié ?</Link>
              </p>
            </form>

            <div className="my-5 flex items-center gap-3 text-sm font-semibold text-[#0B4F8A]">
              <span className="h-px flex-1 bg-sky-100" /> ou <span className="h-px flex-1 bg-sky-100" />
            </div>

            <Link to="/register" className="mb-3 flex items-center justify-center gap-3 rounded-xl bg-sky-50 px-4 py-3 text-sm font-bold text-[#0B4F8A] hover:bg-sky-100">
              <UserPlus className="w-5 h-5" /> Demander un accès professionnel
            </Link>
            <button type="button" onClick={() => setOnglet('inscription')} className={`${BOUTON} bg-[#1EA853] hover:bg-[#168440]`}>
              S’inscrire <ChevronRight className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <p className="text-center text-sm text-slate-600">Choisissez votre profil.</p>
            <Link to="/register" className={`${BOUTON} bg-[#1EA853] hover:bg-[#168440]`}>
              <Building2 className="w-4 h-4" /> Responsable d’établissement
            </Link>
            <Link to="/patient/register" className={`${BOUTON} bg-[#0B4F8A] hover:bg-[#083963]`}>
              <User className="w-4 h-4" /> Patient
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}