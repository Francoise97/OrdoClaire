import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { ArrowLeft, Copy, Download, ExternalLink, Trash2, Utensils } from 'lucide-react';
import AppShell from '../components/AppShell';
import DosagePictogram from '../components/DosagePictogram';
import { api, IS_DEMO_MODE } from '../api/client';
import { LANGUAGES, MEAL_CONDITIONS, STATUS_BADGES } from '../constants/ordoclaire';

export default function PrescriptionDetailPage() {
  const { id } = useParams();
  const [rx, setRx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/prescriptions/${id}`);
      setRx(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Ordonnance introuvable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Annuler cette ordonnance ? Le lien patient n’affichera plus aucune consigne (RG10).')) {
      return;
    }
    setCancelling(true);
    try {
      const res = await api.post(`/prescriptions/${id}/cancel`);
      setRx(res.data.data);
    } finally {
      setCancelling(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(rx.patient_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePdf = () => {
    if (IS_DEMO_MODE) {
      window.print();
      return;
    }
    window.open(api.pdfUrl(rx.id), '_blank', 'noopener');
  };

  if (loading) {
    return (
      <AppShell title="Détail d’ordonnance">
        <div className="p-10 text-center text-slate-500">Chargement…</div>
      </AppShell>
    );
  }

  if (error || !rx) {
    return (
      <AppShell title="Détail d’ordonnance">
        <div className="bg-white rounded-2xl p-8 text-center text-red-600 font-semibold">{error}</div>
      </AppShell>
    );
  }

  const badge = STATUS_BADGES[rx.display_status] || STATUS_BADGES.active;

  return (
    <AppShell
      title={`Ordonnance #${rx.reference_code}`}
      subtitle={`Patient : ${rx.patient_alias} · Langue : ${LANGUAGES[rx.preferred_language]?.label}`}
      actions={
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </Link>
      }
    >
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Header status & adherence */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${badge.className}`}>{badge.label}</span>
                <span className="text-xs text-slate-500">
                  Émise par <strong>{rx.practitioner?.name || rx.practitioner_name}</strong>
                </span>
              </div>
              <div className="text-xs text-slate-500">
                Expire le <strong>{new Date(rx.expires_at).toLocaleDateString('fr-FR')}</strong>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-4">
                <div className="text-xs font-bold text-emerald-900">Observance du jour (RG8)</div>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-extrabold text-[#1EA853]">{rx.adherence.daily.percentage}%</span>
                  <span className="text-xs text-emerald-800 font-semibold">
                    {rx.adherence.daily.taken} / {rx.adherence.daily.expected} prises
                  </span>
                </div>
                <div className="h-2.5 bg-white rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-[#1EA853] rounded-full transition-all"
                    style={{ width: `${rx.adherence.daily.percentage}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-4">
                <div className="text-xs font-bold text-sky-900">Observance globale</div>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-extrabold text-[#0B4F8A]">{rx.adherence.overall.percentage}%</span>
                  <span className="text-xs text-sky-800 font-semibold">
                    {rx.adherence.overall.taken} / {rx.adherence.overall.expected} prises
                  </span>
                </div>
                <div className="h-2.5 bg-white rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-[#0B4F8A] rounded-full transition-all"
                    style={{ width: `${rx.adherence.overall.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-3">
            <h2 className="text-base font-extrabold text-[#0B4F8A]">Médicaments prescrits ({rx.items.length})</h2>
            {rx.items.map((item) => {
              const slots = [item.morning && 'Matin', item.noon && 'Midi', item.evening && 'Soir']
                .filter(Boolean)
                .join(' · ');
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderLeft: `5px solid ${item.medication.color_hex}` }}
                >
                  <div>
                    <div className="font-bold text-slate-900">{item.medication.name}</div>
                    <div className="text-xs text-slate-600 mt-1 flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[#0B4F8A]">{slots}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Utensils className="w-3.5 h-3.5" /> {MEAL_CONDITIONS[item.meal_condition]?.short}
                      </span>
                      <span>·</span>
                      <span>{item.duration_days} jours</span>
                    </div>
                  </div>
                  <DosagePictogram
                    form={item.medication.form}
                    quantity={item.dosage_quantity}
                    colorHex={item.medication.color_hex}
                    unit={item.dosage_unit}
                  />
                </div>
              );
            })}

            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handlePdf}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white text-sm font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {IS_DEMO_MODE ? 'Imprimer / PDF (démo)' : 'Télécharger la fiche PDF'}
              </button>

              {rx.status !== 'cancelled' && (
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={handleCancel}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-sm font-bold cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  {cancelling ? 'Annulation…' : 'Annuler l’ordonnance'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* QR Code sidebar card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs text-center space-y-4 h-fit">
          <h2 className="text-base font-extrabold text-[#0B4F8A]">Accès patient (QR Code)</h2>
          <div className="inline-block p-3 rounded-2xl border border-slate-200 bg-white">
            <QRCodeCanvas value={rx.patient_url} size={180} level="M" />
          </div>
          <p className="text-xs text-slate-500 break-all">{rx.patient_url}</p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-[#0B4F8A] hover:bg-slate-50 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              {copied ? 'Lien copié !' : 'Copier le lien'}
            </button>
            <a
              href={rx.patient_url}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white text-sm font-bold"
            >
              <ExternalLink className="w-4 h-4" />
              Ouvrir l’écran patient
            </a>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
