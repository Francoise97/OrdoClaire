import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Globe,
  Moon,
  Play,
  Square,
  Sun,
  Sunset,
  Utensils,
  Volume2,
} from 'lucide-react';
import { api } from '../api/client';
import BrandLogo from '../components/BrandLogo';
import DosagePictogram from '../components/DosagePictogram';
import { AUDIO_SEGMENT_TEXTS, LANGUAGES, MEAL_CONDITIONS, PATIENT_I18N } from '../constants/ordoclaire';

const SLOT_ICON = {
  morning: Sun,
  noon: Sunset,
  evening: Moon,
};

export default function PatientPrescriptionPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [lang, setLang] = useState('fr');
  const [activeTab, setActiveTab] = useState('all'); // all | morning | noon | evening
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const [audioNotice, setAudioNotice] = useState('');
  const audioRef = useRef(null);

  const activeLang = lang || data?.active_language || 'fr';
  const t = PATIENT_I18N[activeLang] || PATIENT_I18N.fr;

  const load = async (targetLang = null) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/o/${token}`, {
        params: targetLang ? { lang: targetLang } : {},
      });
      setData(res.data);
      if (res.data.active_language) {
        setLang(res.data.active_language);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Ordonnance introuvable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    return () => stopPlayback();
  }, [token]);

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

  /**
   * Lecture séquentielle des segments MP3 assemblés (RG7).
   * - Si des fichiers audio sont téléversés pour cette langue (FR, Éwé ou Kabyè) : lecture MP3 séquentielle réelle.
   * - Sinon, pour FR : synthèse vocale navigateur fr-FR.
   * - Sinon, pour Éwé / Kabyè : vérifie si le navigateur dispose d'une voix native, sinon affiche clairement
   *   la phrase en Éwé / Kabyè et propose d'ajouter les MP3 dans /admin/audio (sans prétendre que le français est de l'éwé/kabyè).
   */
  const playInstruction = async (itemId, audioBundle) => {
    if (playingId === itemId) {
      stopPlayback();
      return;
    }
    stopPlayback();
    setPlayingId(itemId);
    setAudioNotice('');

    const currentLang = audioBundle?.language || activeLang;
    const localizedText = audioBundle?.text || buildFallbackText(audioBundle, currentLang);
    const availableUrls = (audioBundle?.segments || []).filter((s) => s.available && s.url);

    if (availableUrls.length > 0) {
      try {
        for (const seg of availableUrls) {
          await new Promise((resolve, reject) => {
            const el = new Audio(seg.url);
            audioRef.current = el;
            el.onended = resolve;
            el.onerror = reject;
            el.play().catch(reject);
          });
        }
      } catch {
        setAudioNotice('Lecture audio interrompue. Vérifiez le format du fichier.');
      } finally {
        setPlayingId(null);
      }
      return;
    }

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const voices = window.speechSynthesis.getVoices() || [];
      const matchingVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(currentLang === 'fr' ? 'fr' : currentLang)
      );

      if (matchingVoice || currentLang === 'fr') {
        const utter = new SpeechSynthesisUtterance(
          currentLang === 'fr' ? audioBundle?.text_fr || localizedText : localizedText
        );
        utter.lang = matchingVoice ? matchingVoice.lang : 'fr-FR';
        if (matchingVoice) utter.voice = matchingVoice;
        utter.rate = 0.92;
        utter.onend = () => setPlayingId(null);
        utter.onerror = () => setPlayingId(null);
        window.speechSynthesis.speak(utter);
        return;
      }
    }

    // Aucun MP3 et aucune voix TTS native pour Éwé / Kabyè dans ce navigateur
    setAudioNotice(t.noMp3Notice);
    setPlayingId(null);
  };

  const buildFallbackText = (bundle, langCode) => {
    const map = AUDIO_SEGMENT_TEXTS[langCode] || AUDIO_SEGMENT_TEXTS.fr;
    return (bundle?.segments || []).map((s) => s.label || map[s.key] || s.label_fr).join(' ');
  };

  const handleLanguageChange = (newLang) => {
    stopPlayback();
    setAudioNotice('');
    setLang(newLang);
    load(newLang);
  };

  const handleToggleIntake = async (item, slotObj) => {
    const nextTaken = !slotObj.taken;
    try {
      const res = await api.post(`/o/${token}/intakes`, {
        prescription_item_id: item.id,
        time_slot: slotObj.time_slot,
        scheduled_date: data.adherence.date,
        taken: nextTaken,
      });
      setData((prev) => ({
        ...prev,
        adherence: res.data.adherence,
        items: prev.items.map((it) =>
          it.id !== item.id
            ? it
            : {
                ...it,
                slots: it.slots.map((s) =>
                  s.time_slot === slotObj.time_slot ? { ...s, taken: nextTaken } : s
                ),
              }
        ),
      }));
    } catch {
      // ignore
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-[#EEF4FA] flex items-center justify-center p-6">
        <div className="text-[#0B4F8A] font-bold animate-pulse">Chargement de votre ordonnance…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#EEF4FA] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-3xl p-8 text-center shadow-lg space-y-3">
          <AlertTriangle className="w-14 h-14 text-amber-500 mx-auto" />
          <h1 className="text-xl font-extrabold text-slate-900">Lien invalide</h1>
          <p className="text-sm text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  if (data?.state === 'cancelled') {
    return (
      <div className="min-h-screen bg-[#EEF4FA] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-3xl p-8 text-center shadow-lg border-t-8 border-red-500 space-y-4">
          <BrandLogo size="sm" stacked />
          <Ban className="w-16 h-16 text-red-500 mx-auto" />
          <h1 className="text-2xl font-extrabold text-red-700">{t.cancelledTitle}</h1>
          <p className="text-sm text-slate-700">{data.message}</p>
          <p className="text-xs text-slate-500">
            <strong>{data.facility_name}</strong>
          </p>
        </div>
      </div>
    );
  }

  if (data?.state === 'expired') {
    return (
      <div className="min-h-screen bg-[#EEF4FA] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-3xl p-8 text-center shadow-lg border-t-8 border-amber-500 space-y-4">
          <BrandLogo size="sm" stacked />
          <Clock className="w-16 h-16 text-amber-500 mx-auto" />
          <h1 className="text-2xl font-extrabold text-amber-800">{t.expiredTitle}</h1>
          <p className="text-sm text-slate-700">{data.message}</p>
          <p className="text-xs text-slate-500">
            <strong>{data.facility_name}</strong>
          </p>
        </div>
      </div>
    );
  }

  const visibleItems = (data.items || []).filter((item) => {
    if (activeTab === 'all') return true;
    return item.slots.some((s) => s.time_slot === activeTab);
  });

  const daily = data.adherence?.daily || { taken: 0, expected: 0, percentage: 0 };

  return (
    <div className="min-h-screen bg-[#EEF4FA] pb-12">
      <header className="bg-[#0B4F8A] text-white px-4 pt-4 pb-6 rounded-b-[2rem] shadow-md">
        <div className="max-w-lg mx-auto space-y-4">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo size="sm" light />
            <div className="inline-flex items-center gap-1 text-xs font-semibold bg-white/15 px-3 py-1.5 rounded-full">
              <Globe className="w-3.5 h-3.5" />
              {LANGUAGES[activeLang]?.label}
            </div>
          </div>

          <div>
            <div className="text-xs text-sky-200 font-medium">{data.facility_name}</div>
            <h1 className="text-2xl font-extrabold mt-0.5">
              {t.greeting}, {data.patient_alias}
            </h1>
            <p className="text-sm text-sky-100">{t.subtitle}</p>
          </div>

          {/* Language selector (F-U2) — 3 langues actives */}
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(LANGUAGES).map(([code, meta]) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLanguageChange(code)}
                className={`py-2.5 rounded-xl text-sm font-extrabold transition cursor-pointer ${
                  activeLang === code
                    ? 'bg-[#1EA853] text-white shadow-sm ring-2 ring-white/40'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {meta.flag} {meta.label}
              </button>
            ))}
          </div>

          {/* Daily progress bar */}
          <div className="bg-white/12 rounded-2xl p-3.5">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span>{t.progress}</span>
              <span>
                {daily.taken} / {daily.expected} {t.intakes} ({daily.percentage}%)
              </span>
            </div>
            <div className="h-3 bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#22C55E] rounded-full transition-all duration-300"
                style={{ width: `${daily.percentage}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 mt-5 space-y-4">
        {/* Time-slot tabs */}
        <div className="bg-white rounded-2xl p-1.5 shadow-xs grid grid-cols-4 gap-1 border border-slate-100">
          {[
            { id: 'all', label: t.all, icon: null },
            { id: 'morning', label: t.morning, icon: Sun },
            { id: 'noon', label: t.noon, icon: Sunset },
            { id: 'evening', label: t.evening, icon: Moon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 transition cursor-pointer ${
                activeTab === id ? 'bg-[#0B4F8A] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              {label}
            </button>
          ))}
        </div>

        {audioNotice && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 font-medium flex items-start gap-2">
            <Volume2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{audioNotice}</span>
          </div>
        )}

        {visibleItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center text-sm text-slate-500 shadow-xs">
            {t.emptySlot}
          </div>
        ) : (
          visibleItems.map((item) => {
            const meal = MEAL_CONDITIONS[item.meal_condition] || MEAL_CONDITIONS.any;
            const mealLabel =
              item.meal_condition === 'before'
                ? t.meal_before
                : item.meal_condition === 'with_after'
                ? t.meal_with_after
                : t.meal_any;
            const audioBundle =
              activeTab !== 'all' && item.slot_audios?.[activeTab]
                ? item.slot_audios[activeTab]
                : item.audio;
            const isPlaying = playingId === item.id;
            const displaySlots =
              activeTab === 'all' ? item.slots : item.slots.filter((s) => s.time_slot === activeTab);
            const instructionText = audioBundle?.text || buildFallbackText(audioBundle, activeLang);

            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden"
              >
                <div className="h-2" style={{ backgroundColor: item.medication.color_hex }} />
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-[#0B4F8A] leading-tight">
                        {item.medication.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t.duration} : {item.duration_days} {item.duration_days > 1 ? t.days : t.day}
                      </p>
                    </div>
                    <DosagePictogram
                      form={item.medication.form}
                      quantity={item.dosage_quantity}
                      colorHex={item.medication.color_hex}
                      unit={item.dosage_unit}
                    />
                  </div>

                  <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${meal.badge}`}>
                    <Utensils className="w-3.5 h-3.5" />
                    {mealLabel}
                  </div>

                  {/* Phrase assemblée dans la langue choisie */}
                  <div className="rounded-2xl bg-sky-50/70 border border-sky-100 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                    <div className="font-bold text-[#0B4F8A] mb-0.5">
                      {t.instructionLabel} ({LANGUAGES[activeLang]?.label}) :
                    </div>
                    <div>« {instructionText} »</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => playInstruction(item.id, audioBundle)}
                    className={`w-full py-3.5 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2.5 shadow-sm transition cursor-pointer ${
                      isPlaying
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-[#0B4F8A] hover:bg-[#083963] text-white'
                    }`}
                  >
                    {isPlaying ? <Square className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                    {isPlaying ? t.stop : t.listen}
                  </button>

                  <div className="space-y-2.5 pt-1">
                    {displaySlots.map((slotObj) => {
                      const Icon = SLOT_ICON[slotObj.time_slot] || Sun;
                      const slotLabel = t[slotObj.time_slot] || slotObj.time_slot;
                      return (
                        <button
                          key={slotObj.time_slot}
                          type="button"
                          onClick={() => handleToggleIntake(item, slotObj)}
                          className={`w-full py-3.5 px-4 rounded-2xl border-2 flex items-center justify-between gap-3 font-extrabold text-sm transition cursor-pointer ${
                            slotObj.taken
                              ? 'bg-[#1EA853] border-[#1EA853] text-white'
                              : 'bg-emerald-50/60 border-emerald-300 text-emerald-950 hover:bg-emerald-100'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <Icon className="w-5 h-5" />
                            <span>{slotLabel}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-5 h-5" />
                            {slotObj.taken ? t.taken : t.takeBtn}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {item.medication.warnings && (
                    <div className="text-[11px] text-slate-500 bg-slate-50 rounded-xl px-3 py-2">
                      <strong>{t.advice} :</strong> {item.medication.warnings}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 text-[11px] text-amber-900 leading-relaxed">
          <strong>{t.disclaimerTitle}</strong> {t.disclaimer}
        </div>
      </main>
    </div>
  );
}
