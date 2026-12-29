import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { FACILITY_TYPES } from '../constants/ordoclaire';
import BrandLogo from '../components/BrandLogo';
import OngletsAuth from '../components/OngletsAuth';

export default function RegisterPage() {
  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-lg space-y-4">
          <h1 className="text-xl font-extrabold text-[#0B2545]">Compte en attente de vérification</h1>
          <p className="text-sm text-slate-600">
            Votre demande d’inscription a été enregistrée. Un administrateur doit la valider avant que vous puissiez vous connecter.
          </p>
          <Link to="/login" className="inline-block rounded-xl bg-[#0B2545] text-white px-5 py-2.5 text-xs font-extrabold">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }
  const [form, setForm] = useState({
    facility_type: 'hospital',
    facility_name: '',
    registration_number: '',
    address: '',
    name: '',
    specialty: 'Médecin chef',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.password_confirmation) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/auth/register', form);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la soumission de la demande.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#EEF4FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-16 h-16 text-[#1EA853] mx-auto" />
          <h1 className="text-2xl font-extrabold text-[#0B4F8A]">Demande enregistrée</h1>
          <p className="text-sm text-slate-600">
            Votre établissement <strong>{form.facility_name}</strong> est désormais <strong>en attente de validation</strong> par l’administrateur OrdoClaire (RG2).
            Vous pourrez émettre des ordonnances dès la vérification de votre numéro d’agrément.
          </p>
          <Link
            to="/login"
            className="inline-flex justify-center w-full py-3 rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white font-bold"
          >
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEF4FA] py-10 px-4 flex flex-col items-center">
      <div className="mb-6">
        <BrandLogo size="md" showTagline />
      </div>

      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-slate-100 p-7 sm:p-9">
        <OngletsAuth />
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#0B4F8A]/10 text-[#0B4F8A] flex items-center justify-center mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0B4F8A]">Enregistrer un établissement</h1>
          <p className="text-sm text-slate-600 mt-1">
            Rejoignez OrdoClaire en tant qu’hôpital, clinique, CMS ou pharmacie.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Type d’établissement *</label>
              <select
                value={form.facility_type}
                onChange={(e) => update('facility_type', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm bg-white"
              >
                {FACILITY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Numéro d’agrément *</label>
              <input
                type="text"
                required
                value={form.registration_number}
                onChange={(e) => update('registration_number', e.target.value)}
                placeholder="ex : N° 2026-045"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Nom de l’établissement *</label>
            <input
              type="text"
              required
              value={form.facility_name}
              onChange={(e) => update('facility_name', e.target.value)}
              placeholder="ex : Clinique Sainte Marie"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Adresse complète *</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              placeholder="ex : Quartier Agoè, Lomé"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
            />
          </div>

          <hr className="border-slate-100 my-2" />

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Nom du responsable *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="ex : Dr. Mensah Koffi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Spécialité *</label>
              <input
                type="text"
                required
                value={form.specialty}
                onChange={(e) => update('specialty', e.target.value)}
                placeholder="ex : Médecin chef"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">E-mail professionnel *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="direction@etablissement.tg"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe *</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="8 caractères minimum"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Confirmer le mot de passe *</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password_confirmation}
                onChange={(e) => update('password_confirmation', e.target.value)}
                placeholder="Répéter le mot de passe"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#0B4F8A] outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white font-bold text-base transition cursor-pointer disabled:opacity-60 mt-2"
          >
            {submitting ? 'Envoi en cours…' : 'Soumettre la demande'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-5">
          <Link to="/login" className="font-semibold text-[#0B4F8A] hover:underline">
            ← Retour à la connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
