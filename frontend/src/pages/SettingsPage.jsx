import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, CheckCircle2, KeyRound, Lock, Save, ShieldCheck,
  Stamp, Upload, User as UserIcon
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { api, ensureCsrfCookie } from '../api/client';

const TYPES_ETABLISSEMENT = {
  hospital: 'Hôpital / CHU',
  clinic: 'Clinique',
  pharmacy: 'Pharmacie',
};

export default function SettingsPage() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [stampFile, setStampFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfil, setSavingProfil] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [uploadingStamp, setUploadingStamp] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const charger = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/me');
      const u = res.data?.user || null;
      setUser(u);
      setName(u?.name || '');
      setSpecialty(u?.specialty || '');
    } catch (err) {
      setError(err?.response?.data?.message || 'Impossible de charger le profil.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const roles = user?.roles || [];
  const estAdmin = roles.includes('admin');
  const facility = user?.facility;

  const enregistrerProfil = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSavingProfil(true);
    try {
      await ensureCsrfCookie();
      const res = await api.put('/auth/profile', { name, specialty });
      setUser(res.data?.user || user);
      setMessage(res.data?.message || 'Profil mis à jour.');
    } catch (err) {
      const data = err?.response?.data;
      const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
      setError(data?.message || first || 'Impossible de mettre à jour le profil.');
    } finally {
      setSavingProfil(false);
    }
  };

  const enregistrerMotDePasse = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setSavingPass(true);
    try {
      await ensureCsrfCookie();
      const res = await api.post('/auth/password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setMessage(res.data?.message || 'Mot de passe modifié.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const data = err?.response?.data;
      const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
      setError(data?.message || first || 'Impossible de modifier le mot de passe.');
    } finally {
      setSavingPass(false);
    }
  };

  const envoyerCachet = async (e) => {
    e.preventDefault();
    if (!stampFile) return;
    setMessage('');
    setError('');
    setUploadingStamp(true);
    try {
      await ensureCsrfCookie();
      const fd = new FormData();
      fd.append('stamp', stampFile);

      const url = estAdmin && facility?.id
        ? `/admin/facilities/${facility.id}/stamp`
        : '/facilities/stamp';

      await api.post(url, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('Cachet enregistré avec succès.');
      setStampFile(null);
      await charger();
    } catch (err) {
      const data = err?.response?.data;
      const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
      setError(data?.message || first || 'Impossible de téléverser le cachet.');
    } finally {
      setUploadingStamp(false);
    }
  };

  if (loading) {
    return (
      <AppShell title="Paramètres" subtitle="Chargement...">
        <p className="text-sm text-slate-500">Chargement de vos paramètres…</p>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Paramètres"
      subtitle="Compte, établissement, sécurité et préférences"
    >
      {message && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#1EA853]" />
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Compte */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#0B2545] flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-[#1EA853]" /> Mon compte
          </h2>

          <form onSubmit={enregistrerProfil} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nom complet</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Spécialité / Fonction</label>
              <input
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Ex : Médecin généraliste, Pharmacien..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Adresse e-mail</label>
              <input
                value={user?.email || ''}
                disabled
                className="w-full rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm text-slate-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded-full bg-[#EEF4FA] text-[#0B2545] px-3 py-1 text-[11px] font-extrabold uppercase">
                {roles.join(', ') || 'utilisateur'}
              </span>
            </div>

            <button
              type="submit"
              disabled={savingProfil}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white px-4 py-2.5 text-xs font-extrabold disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {savingProfil ? 'Enregistrement...' : 'Enregistrer le profil'}
            </button>
          </form>
        </section>

        {/* 2. Établissement & Cachet */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#0B2545] flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#1EA853]" /> Établissement & cachet
          </h2>

          {facility ? (
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-1.5 text-xs">
              <p className="font-extrabold text-[#0B2545] text-sm">{facility.name}</p>
              <p className="text-slate-600">Type : <strong>{TYPES_ETABLISSEMENT[facility.type] || facility.type}</strong></p>
              <p className="text-slate-600">Adresse : {facility.address || '—'}</p>
              <p className="text-slate-600">N° enregistrement : {facility.registration_number || '—'}</p>
              <p className="text-emerald-700 font-bold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                {facility.is_verified ? 'Établissement vérifié' : 'En attente de vérification'}
              </p>
              {facility.stamp_url && (
                <div className="pt-2 flex items-center gap-3">
                  <span className="text-slate-500">Cachet actuel :</span>
                  <img
                    src={facility.stamp_url}
                    alt="Cachet"
                    className="h-14 w-14 object-contain bg-white rounded-lg border border-slate-200 p-1"
                  />
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Ce compte n’est rattaché à aucun établissement (compte patient ou administrateur global).
            </p>
          )}

          {facility && (
            <form onSubmit={envoyerCachet} className="space-y-3 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-600">
                Téléverser / remplacer le cachet (PNG, JPG ou SVG)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                onChange={(e) => setStampFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600"
              />
              <button
                type="submit"
                disabled={uploadingStamp || !stampFile}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1EA853] hover:bg-[#178a44] text-white px-4 py-2.5 text-xs font-extrabold disabled:opacity-60"
              >
                <Upload className="w-4 h-4" />
                {uploadingStamp ? 'Envoi...' : 'Enregistrer le cachet'}
              </button>
            </form>
          )}
        </section>

        {/* 3. Sécurité */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#0B2545] flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#1EA853]" /> Sécurité — Mot de passe
          </h2>

          <form onSubmit={enregistrerMotDePasse} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Mot de passe actuel</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nouveau mot de passe (min. 8 caractères)</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Confirmer le nouveau mot de passe</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B2545]"
              />
            </div>
            <button
              type="submit"
              disabled={savingPass}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B2545] hover:bg-[#081a33] text-white px-4 py-2.5 text-xs font-extrabold disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              {savingPass ? 'Modification...' : 'Modifier le mot de passe'}
            </button>
          </form>
        </section>

        {/* 4. Préférences / Confidentialité */}
        <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-3">
          <h2 className="text-base font-extrabold text-[#0B2545] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#1EA853]" /> Préférences & confidentialité
          </h2>
          <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
            <li>• Langues disponibles pour les consignes vocales : <strong>Français, Éwé, Kabyè</strong>.</li>
            <li>• Les liens patients / QR Codes expirent automatiquement <strong>7 jours après la fin du traitement</strong>.</li>
            <li>• Accès patient par UUID non prédictible, sans compte obligatoire.</li>
            <li>• Chaque établissement ne voit que ses propres ordonnances.</li>
            <li>• Conformité loi togolaise n° 2019-014 sur la protection des données personnelles.</li>
          </ul>
          {estAdmin && (
            <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
              <Link to="/admin/stamps" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0B2545] hover:bg-slate-50">
                <Stamp className="w-4 h-4" /> Gérer les cachets
              </Link>
              <Link to="/admin/facilities" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0B2545] hover:bg-slate-50">
                <Building2 className="w-4 h-4" /> Établissements
              </Link>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}