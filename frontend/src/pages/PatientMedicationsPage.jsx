import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';;
import {
  AlertTriangle, ArrowLeft, Calendar, ChevronLeft, ChevronRight,
  Globe, Moon, Play, Square, Sun, Sunset, Utensils, Volume2
} from 'lucide-react';
import { api } from '../api/client';
import BrandLogo from '../components/BrandLogo';
import { AUDIO_SEGMENT_TEXTS, LANGUAGES, MEAL_CONDITIONS, PATIENT_I18N } from '../constants/ordoclaire';

const SLOT_ICON = { morning: Sun, noon: Sunset, evening: Moon };
const SLOT_LABELS = { morning: 'Matin', noon: 'Midi', evening: 'Soir' };

function getTodayYMD() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDaysYMD(ymd, delta) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function formatDateFr(ymd) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  if (!y || !m || !d) return ymd;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export default function PatientMedicationsPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const dateParam = searchParams.get('date') || getTodayYMD();

  const [data, setData] = useState(null);
  const [lang, setLang] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const [audioNotice, setAudioNotice] = useState('');
  const audioRef = useRef(null);

  const activeLang = lang || data?.active_language || 'fr';
  const t = PATIENT_I18N[activeLang] || PATIENT_I18N.fr;

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setPlayingId(null);
  };

  const load = async (targetLang = null) => {
    setLoading(true);
    setError('');
    try {
      const params = { date: dateParam };
      if (targetLang) params.lang = targetLang;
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
    load(lang || null);
    return () => stopPlayback();
  }, [token, dateParam]);

  const changerDate = (nouvelleDate) => {
    stopPlayback();
    setSearchParams({ date: nouvelleDate });
  };

  const buildFallbackText = (bundle, langCode) => {
    const map = AUDIO_SEGMENT_TEXTS[langCode] || AUDIO_SEGMENT_TEXTS.fr;
    return (bundle?.segments || []).map((s) => s.label || map[s.key] || s.label_fr).join(' ');
  };

  const playInstruction = async (itemId, audioBundle) => {
    if (playingId === itemId) { stopPlayback(); return; }
    stopPlayback();
    setPlayingId(itemId);
    setAudioNotice('');
    const currentLang = audioBundle?.language || activeLang;
    const localizedText = audioBundle?.text || buildFallbackText(audioBundle, currentLang);
    const urls = (audioBundle?.segments || []).filter((s) => s.available && s.url);

    if (urls.length > 0) {
      try {
        for (const seg of urls) {
          await new Promise((resolve, reject) => {
            const el = new Audio(seg.url);
            audioRef.current = el;
            el.onended = resolve;
            el.onerror = reject;
            el.play().catch(reject);
          });
        }
      } catch {
        setAudioNotice('Lecture audio interrompue.');
      } finally {
        setPlayingId(null);
      }
      return;
    }

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const utter = new SpeechSynthesisUtterance(localizedText || audioBundle?.text_fr || '');
      utter.lang = 'fr-FR';
      utter.rate = 0.92;
      utter.onend = () => setPlayingId(null);
      utter.onerror = () => setPlayingId(null);
      window.speechSynthesis.speak(utter);
      return;
    }
    setAudioNotice(t.noMp3Notice);
    setPlayingId(null);
  };

  const handleToggleIntake = async (item, slotObj) => {
    const nextTaken = !slotObj.taken;
    try {
      await api.post(`/o/${token}/intakes`, {
        prescription_item_id: item.id,
        time_slot: slotObj.time_slot,
        scheduled_date: dateParam,
        taken: nextTaken,
      });
      await load(lang || null);
    } catch { /* ignore */ }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6">
        <div className="text-[#0B2545] font-extrabold animate-pulse">Chargement…</div>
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
          <button
            type="button"
            onClick={() => navigate(`/o/${token}`)}
            className="rounded-xl bg-[#0B2545] text-white px-4 py-2 text-xs font-extrabold"
          >
            Retour au calendrier
          </button>
        </div>
      </div>
    );
  }

  const visibleItems = (data.items || []).filter((item) => {
    if (activeTab === 'all') return true;
    return (item.slots || []).some((s) => s.time_slot === activeTab);
  });

  return (
    <div className="min-h-screen w-full bg-[#F4F7FB] overflow-x-hidden">
      <div className="w-full mx-auto max-w-md bg-white min-h-screen md:my-5 md:min-h-0 md:rounded-[2rem] md:shadow-2xl md:border md:border-slate-100 overflow-hidden">
        <header
          className="bg-[#0B2545] text-white px-4 pt-4 pb-5"
          style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate(`/o/${token}`)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-extrabold hover:bg-white/25"
            >
              <ArrowLeft className="w-4 h-4" /> Calendrier
            </button>
            <div class="flex items-center gap-2"><Link to="/" class="rounded-xl bg-white/15 px-2.5 py-1.5 text-[11px] font-extrabold hover:bg-white/25">Accueil</Link><Link to="/" title="Accueil"><BrandLogo size="sm" light /></Link></div>
          </div>

          <div className="mt-4">
            <div className="text-[11px] text-sky-200 font-semibold">{data.facility_name}</div>
            <h1 className="text-xl font-extrabold mt-0.5 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#C9A227]" />
              Médicaments du jour
            </h1>
            <p className="text-xs text-sky-100 mt-1 capitalize">{formatDateFr(dateParam)}</p>
          </div>

          {/* Navigation entre les jours */}
          <div className="mt-3.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => changerDate(addDaysYMD(dateParam, -1))}
              className="rounded-xl bg-white/15 py-2 text-xs font-extrabold flex items-center justify-center gap-1 hover:bg-white/25"
            >
              <ChevronLeft className="w-4 h-4" /> Jour préc.
            </button>
            <button
              type="button"
              onClick={() => changerDate(getTodayYMD())}
              className="rounded-xl bg-[#1EA853] py-2 text-xs font-extrabold hover:bg-[#178a44]"
            >
              Aujourd’hui
            </button>
            <button
              type="button"
              onClick={() => changerDate(addDaysYMD(dateParam, 1))}
              className="rounded-xl bg-white/15 py-2 text-xs font-extrabold flex items-center justify-center gap-1 hover:bg-white/25"
            >
              Jour suiv. <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Langues */}
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {Object.entries(LANGUAGES).map(([code, meta]) => (
              <button
                key={code}
                type="button"
                onClick={() => { setLang(code); load(code); }}
                className={`rounded-xl py-1.5 text-[11px] font-extrabold transition active:scale-95 ${
                  activeLang === code ? 'bg-[#1EA853] text-white' : 'bg-white/15 text-white'
                }`}
              >
                {meta.label}
              </button>
            ))}
          </div>
        </header>

        <main
          className="px-3.5 py-4 space-y-3.5"
          style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
        >
          {/* Onglets */}
          <div className="bg-white rounded-2xl p-1 grid grid-cols-4 gap-1 border border-slate-100">
            {[
              { id: 'all', label: 'Tout' },
              { id: 'morning', label: 'Matin' },
              { id: 'noon', label: 'Midi' },
              { id: 'evening', label: 'Soir' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 rounded-xl text-[11px] font-extrabold transition ${
                  activeTab === tab.id ? 'bg-[#0B2545] text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {audioNotice && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 flex items-center gap-2">
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>{audioNotice}</span>
            </div>
          )}

          {/* Les cases des medicaments */}
          {visibleItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-100 p-6 text-center text-xs text-slate-500">
              Aucun médicament prévu pour ce moment / ce jour.
            </div>
          ) : (
            visibleItems.map((item) => {
              const meal = MEAL_CONDITIONS[item.meal_condition] || MEAL_CONDITIONS.any;
              const mealLabel =
                item.meal_condition === 'before'
                  ? 'À jeun'
                  : item.meal_condition === 'with_after'
                  ? 'Pendant / après repas'
                  : 'Indifférent';
              const audioBundle = activeTab !== 'all' && item.slot_audios?.[activeTab] ? item.slot_audios[activeTab] : item.audio;
              const isPlaying = playingId === item.id;
              const slotsAffiches =
                activeTab === 'all'
                  ? item.slots || []
                  : (item.slots || []).filter((s) => s.time_slot === activeTab);
              const tousPris = slotsAffiches.length > 0 && slotsAffiches.every((s) => s.taken);

              return (
                <article key={item.id} className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                  <div className="h-1.5" style={{ backgroundColor: item.medication?.color_hex || '#1EA853' }} />
                  <div className="p-3.5 space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className="h-10 w-10 rounded-full flex items-center justify-center text-white text-xs font-extrabold shrink-0"
                          style={{ backgroundColor: item.medication?.color_hex || '#1EA853' }}
                        >
                          {item.dosage_quantity}
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-extrabold text-[#0B2545] text-sm leading-tight truncate">
                            {item.medication?.name}
                          </h2>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {item.dosage_quantity} {item.dosage_unit} par prise · {item.duration_days} j
                          </p>
                          <p className={`mt-1 inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${meal.badge}`}>
                            <Utensils className="w-3 h-3" /> {mealLabel}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          tousPris ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {tousPris ? 'Pris' : 'À prendre'}
                      </span>
                    </div>

                    <div className={`grid gap-1.5 ${slotsAffiches.length === 1 ? 'grid-cols-1' : 'grid-cols-3'}`}>
                      {slotsAffiches.map((slotObj) => {
                        const Icon = SLOT_ICON[slotObj.time_slot] || Sun;
                        return (
                          <button
                            key={slotObj.time_slot}
                            type="button"
                            onClick={() => handleToggleIntake(item, slotObj)}
                            className={`rounded-xl py-2 px-1.5 text-[11px] font-extrabold flex flex-col items-center gap-0.5 border-2 transition active:scale-95 ${
                              slotObj.taken
                                ? 'bg-[#1EA853] border-[#1EA853] text-white'
                                : 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span>{SLOT_LABELS[slotObj.time_slot] || slotObj.time_slot}</span>
                            <span className="text-[9px] opacity-80">{slotObj.taken ? 'Pris' : 'Prendre'}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => playInstruction(item.id, audioBundle)}
                      className={`w-full rounded-xl py-2.5 text-xs font-extrabold flex items-center justify-center gap-2 transition active:scale-[0.99] ${
                        isPlaying ? 'bg-red-600 text-white' : 'bg-[#0B2545] text-white'
                      }`}
                    >
                      {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                      {isPlaying ? 'Arrêter la lecture' : 'Écouter les consignes'}
                    </button>

                    {item.medication?.warnings && (
                      <div className="text-[10px] text-slate-500 bg-slate-50 rounded-xl px-2.5 py-1.5">
                        <strong>Conseil :</strong> {item.medication.warnings}
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </main>
      </div>
    </div>
  );
}