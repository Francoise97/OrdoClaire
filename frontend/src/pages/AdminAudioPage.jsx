import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mic, Play, Square, Upload, Volume2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import { api, IS_DEMO_MODE } from '../api/client';
import { AUDIO_SEGMENT_TEXTS, LANGUAGES } from '../constants/ordoclaire';

export default function AdminAudioPage() {
  const [lang, setLang] = useState('fr');
  const [segments, setSegments] = useState([]);
  const [counts, setCounts] = useState({});
  const [total, setTotal] = useState(51);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [recordingId, setRecordingId] = useState(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/audio-segments', { params: { language: lang } });
      setSegments(res.data.data);
      setCounts(res.data.counts || {});
      setTotal(res.data.total_segments || 51);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [lang]);

  const handleUpload = async (seg, fileBlob, fileName = 'audio.mp3') => {
    if (!fileBlob) return;
    if (IS_DEMO_MODE) {
      const res = await api.post(`/admin/audio-segments/${seg.id}`, {
        file_name: fileName,
        blob: fileBlob,
      });
      setFeedback(res.data.message);
    } else {
      const formData = new FormData();
      formData.append('file', fileBlob, fileName);
      const res = await api.post(`/admin/audio-segments/${seg.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback(res.data.message);
    }
    load();
  };

  const toggleRecording = async (seg) => {
    if (recordingId === seg.id && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecordingId(null);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setFeedback('Enregistrement micro non disponible dans ce navigateur. Utilisez le bouton Uploader.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        await handleUpload(seg, blob, `${seg.segment_key}.webm`);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingId(seg.id);
      setFeedback(`Enregistrement en cours pour « ${seg.segment_key} » (${LANGUAGES[seg.language]?.label})… Cliquez sur Stop pour enregistrer.`);
    } catch {
      setFeedback('Accès au microphone refusé. Vous pouvez toujours uploader un fichier MP3.');
    }
  };

  const previewSegment = (seg) => {
    if (seg.url) {
      new Audio(seg.url).play();
      return;
    }
    if (seg.language === 'fr' && window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(seg.label_fr);
      u.lang = 'fr-FR';
      window.speechSynthesis.speak(u);
      return;
    }
    setFeedback(
      `Aucun enregistrement encore présent pour « ${seg.segment_key} » en ${LANGUAGES[seg.language]?.label}. Cliquez sur Enregistrer ou Uploader.`
    );
  };

  return (
    <AppShell
      title={`Fichiers audio (${total} segments)`}
      subtitle="17 clés × 3 langues (Français, Éwé, Kabyè) — enregistrez ou uploadez chaque segment (F-A3, RG7)"
    >
      {feedback && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 font-medium">
          {feedback}
        </div>
      )}

      {/* Language Tabs */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {['fr', 'ee', 'kbp'].map((code) => {
          const c = counts[code] || { total: 17, uploaded: 0 };
          return (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`rounded-2xl p-4 border-2 text-left transition cursor-pointer ${
                lang === code
                  ? 'bg-[#0B4F8A] border-[#0B4F8A] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
              }`}
            >
              <div className="font-extrabold text-sm">
                {LANGUAGES[code].flag} {LANGUAGES[code].label}
              </div>
              <div className={`text-xs mt-1 font-semibold ${lang === code ? 'text-emerald-200' : 'text-slate-500'}`}>
                {c.uploaded} / {c.total} enregistrés
              </div>
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Chargement…</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {segments.map((seg, i) => {
              const targetText =
                seg.label || AUDIO_SEGMENT_TEXTS[seg.language]?.[seg.segment_key] || seg.label_fr;
              const isRecording = recordingId === seg.id;
              return (
                <div key={seg.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#0B4F8A]/10 text-[#0B4F8A] font-extrabold text-xs flex items-center justify-center shrink-0">
                      {i + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <code className="text-xs font-bold bg-slate-100 text-[#0B4F8A] px-2 py-0.5 rounded">
                          {seg.segment_key}
                        </code>
                        {seg.available ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Audio prêt
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            <Volume2 className="w-3 h-3" /> À enregistrer
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-1">
                        {seg.language !== 'fr' ? `« ${targetText} »` : `« ${seg.label_fr} »`}
                      </div>
                      {seg.language !== 'fr' && (
                        <div className="text-xs text-slate-500">Réf. FR : « {seg.label_fr} » (brouillon à valider)</div>
                      )}
                      <div className="text-[11px] text-slate-400">{seg.file_path}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => previewSegment(seg)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0B4F8A] hover:bg-slate-50 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" /> Écouter
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleRecording(seg)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        isRecording
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-[#0B4F8A] hover:bg-[#083963] text-white'
                      }`}
                    >
                      {isRecording ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
                      {isRecording ? 'Stop' : 'Enregistrer'}
                    </button>

                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1EA853] hover:bg-[#168440] text-white text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {seg.available ? 'Remplacer' : 'Uploader'}
                      <input
                        type="file"
                        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/m4a,audio/webm"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUpload(seg, file, file.name);
                        }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
