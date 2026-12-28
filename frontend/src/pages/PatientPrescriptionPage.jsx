import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';;
import { AlertTriangle, Ban, Calendar, ChevronRight, Clock, Globe } from 'lucide-react';
import { api } from '../api/client';
import BrandLogo from '../components/BrandLogo';
import CalendrierTraitement from '../components/CalendrierTraitement';
import { LANGUAGES, PATIENT_I18N } from '../constants/ordoclaire';

function getTodayYMD() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function PatientPrescriptionPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [lang, setLang] = useState('');
  const [selectedDate, setSelectedDate] = useState(getTodayYMD);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeLang = lang || data?.active_language || 'fr';
  const t = PATIENT_I18N[activeLang] || PATIENT_I18N.fr;

  const load = async (targetLang = null, dateStr = null) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (targetLang) params.lang = targetLang;
      if (dateStr) params.date = dateStr;
      const res = await api.get(`/o/${token}`, { params });
      setData(res.data);
      if (res.data.active_language && !targetLang) setLang(res.data.active_language);
    } catch (err) {
      setError(err.response?.data?.message || 'Ordonnance introuvable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(lang || null, selectedDate);
  }, [token, selectedDate]);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6">
        <div className="text-[#0B2545] font-extrabold animate-pulse">Chargement de votre ordonnance…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-5">
        <div className="max-w-sm w-full bg-white rounded-3xl p-8 text-center shadow-lg space-y-3">
          <AlertTriangle className="w-14 h-14 text-amber-500 mx-auto" />
          <h1 className="text-xl font-extrabold text-[#0B2545]">Lien invalide</h1>
          <p className="text-sm text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  if (data?.state === 'cancelled' || data?.state === 'expired') {
    const annule = data.state === 'cancelled';
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-5">
        <div className="max-w-sm w-full bg-white rounded-3xl p-8 text-center shadow-lg space-y-3">
          {annule ? <Ban className="w-14 h-14 text-red-500 mx-auto" /> : <Clock className="w-14 h-14 text-amber-500 mx-auto" />}
          <h1 className="text-xl font-extrabold text-[#0B2545]">{annule ? t.cancelledTitle : t.expiredTitle}</h1>
          <p className="text-sm text-slate-600">{data.message}</p>
        </div>
      </div>
    );
  }

  const daily = data.adherence?.daily || { taken: 0, expected: 0, percentage: 0 };

  const ouvrirMedicaments = (dateStr) => {
    navigate(`/o/${token}/medicaments?date=${dateStr}`);
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F7FB] overflow-x-hidden">
      <div className="w-full mx-auto max-w-md bg-white min-h-screen md:my-5 md:min-h-0 md:rounded-[2rem] md:shadow-2xl md:border md:border-slate-100 overflow-hidden">
        <header
          className="bg-[#0B2545] text-white px-4 pt-4 pb-5"
          style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
        >
          <div className="flex items-center justify-between gap-2">
            <Link to="/" title="Accueil"><BrandLogo size="sm" light /></Link>
            <div className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-extrabold">
              <Globe className="w-3.5 h-3.5" />
              {activeLang.toUpperCase()}
            </div>
          </div>

          <div className="mt-3.5">
            <div className="text-[11px] text-sky-200 font-semibold flex items-center gap-2">
              {data.facility_name}
              {data.facility_stamp_url && (
                <img
                  src={data.facility_stamp_url}
                  alt="Cachet"
                  className="h-7 w-7 object-contain bg-white/90 rounded p-0.5"
                />
              )}
            </div>
            <h1 className="text-2xl font-extrabold mt-0.5 leading-tight">Mon traitement</h1>
            <p className="text-xs text-sky-100 mt-0.5">Suivez vos prises facilement, {data.patient_alias || ''}</p>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-1.5">
            {Object.entries(LANGUAGES).map(([code, meta]) => (
              <button
                key={code}
                type="button"
                onClick={() => { setLang(code); load(code, selectedDate); }}
                className={`rounded-xl py-2 text-xs font-extrabold transition active:scale-95 ${
                  activeLang === code
                    ? 'bg-[#1EA853] text-white shadow-sm'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {meta.label}
              </button>
            ))}
          </div>

          <div className="mt-3.5 rounded-2xl bg-white/12 p-3">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
              <span>Progression du jour</span>
              <span>{daily.taken} / {daily.expected} ({daily.percentage}%)</span>
            </div>
            <div className="h-2.5 bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#22C55E] rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, daily.percentage || 0)}%` }}
              />
            </div>
          </div>
        </header>

        <main
          className="px-3.5 py-4 space-y-3.5"
          style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
        >
          {data?.dispensed_at && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[11px] font-bold text-emerald-800">
              Ordonnance dispensée {data.dispensed_facility_name ? `par ${data.dispensed_facility_name}` : ''} le{' '}
              {new Date(data.dispensed_at).toLocaleString('fr-FR')}.
            </div>
          )}

          {data?.start_date && (
            <CalendrierTraitement
              startDate={data.start_date}
              endDate={data.treatment_end_date}
              selectedDate={selectedDate}
              onSelectDate={(d) => {
                setSelectedDate(d);
                ouvrirMedicaments(d);
              }}
              items={data.items || []}
            />
          )}

          <button
            type="button"
            onClick={() => ouvrirMedicaments(selectedDate)}
            className="w-full rounded-2xl bg-[#0B2545] text-white py-3.5 px-4 font-extrabold text-sm flex items-center justify-between shadow-sm active:scale-[0.99]"
          >
            <span className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#C9A227]" />
              Voir les médicaments du jour
            </span>
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-3 text-[10px] text-amber-900 leading-relaxed">
            <strong>Rappel :</strong> {data.disclaimer || t.disclaimer}
          </div>
        </main>
      </div>
    </div>
  );
}