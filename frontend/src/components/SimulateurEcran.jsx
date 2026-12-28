import { useMemo, useState } from 'react';
import { Smartphone, Tablet, Monitor, RotateCw, RefreshCw, ExternalLink } from 'lucide-react';

const APPAREILS = {
  mobile: {
    label: 'Téléphone Android',
    icon: Smartphone,
    portrait: { w: 375, h: 812 },
    paysage: { w: 812, h: 375 },
    type: 'phone',
  },
  tablette: {
    label: 'Tablette',
    icon: Tablet,
    portrait: { w: 768, h: 1024 },
    paysage: { w: 1024, h: 768 },
    type: 'tablet',
  },
  ordinateur: {
    label: 'Ordinateur',
    icon: Monitor,
    portrait: { w: 1280, h: 800 },
    paysage: { w: 1280, h: 800 },
    type: 'desktop',
  },
};

const PAGES = [
  { value: '/', label: 'Accueil (/ )' },
  { value: '/login', label: 'Connexion pro / patient (/login)' },
  { value: '/patient/login', label: 'Connexion patient (/patient/login)' },
  { value: '/patient/register', label: 'Inscription patient (/patient/register)' },
  { value: '/patient', label: 'Espace patient (/patient)' },
  { value: 'order', label: 'Ordonnance patient (/o/:token)' },
];

export default function SimulateurEcran({ prescriptions = [], defaultToken = '' }) {
  const [appareil, setAppareil] = useState('mobile');
  const [orientation, setOrientation] = useState('portrait');
  const [page, setPage] = useState('order');
  const [token, setToken] = useState(defaultToken || (prescriptions[0]?.access_token ?? '11111111-2222-4333-8444-555555555555'));
  const [echelle, setEchelle] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const spec = APPAREILS[appareil];
  const dims = spec[orientation];
  const Icone = spec.icon;

  const urlFinale = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
    if (page === 'order') {
      const clean = String(token || '').trim().match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
      const t = clean ? clean[0] : String(token || '').trim();
      return `${origin}/o/${t}`;
    }
    return `${origin}${page}`;
  }, [page, token]);

  const rafraichir = () => setRefreshKey((k) => k + 1);

  const cadre = () => {
    if (spec.type === 'desktop') {
      return (
        <div className="rounded-2xl bg-slate-900 p-2 shadow-2xl border border-slate-700">
          <div className="flex items-center gap-2 px-2 pb-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <div className="ml-3 flex-1 rounded-lg bg-slate-800 px-3 py-1 text-[11px] text-slate-300 truncate">
              {urlFinale}
            </div>
          </div>
          <div className="rounded-xl overflow-hidden bg-white" style={{ width: dims.w, height: dims.h }}>
            <iframe
              key={refreshKey}
              src={urlFinale}
              title="Simulation ordinateur"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      );
    }

    if (spec.type === 'tablet') {
      return (
        <div className="rounded-[2rem] bg-slate-900 p-4 shadow-2xl border border-slate-700 relative">
          <div className="absolute top-2 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-slate-600" />
          <div className="rounded-[1.25rem] overflow-hidden bg-white" style={{ width: dims.w, height: dims.h }}>
            <iframe
              key={refreshKey}
              src={urlFinale}
              title="Simulation tablette"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      );
    }

    // Mobile Android
    return (
      <div className="rounded-[2.5rem] bg-slate-900 p-2.5 shadow-2xl border border-slate-700 relative">
        <div className="absolute top-3.5 left-1/2 -translate-x-1/2 h-5 w-24 rounded-full bg-slate-800 z-10" />
        <div className="rounded-[2rem] overflow-hidden bg-white relative" style={{ width: dims.w, height: dims.h }}>
          <div className="h-6 bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-between px-4">
            <span>09:41</span>
            <span>4G · 86%</span>
          </div>
          <iframe
            key={refreshKey}
            src={urlFinale}
            title="Simulation mobile"
            className="w-full border-0"
            style={{ height: dims.h - 24 }}
          />
        </div>
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 h-1 w-24 rounded-full bg-slate-600" />
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(APPAREILS).map(([key, item]) => {
            const I = item.icon;
            const actif = appareil === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setAppareil(key)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition border ${
                  actif
                    ? 'bg-[#0B4F8A] text-white border-[#0B4F8A] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0B4F8A] hover:text-[#0B4F8A]'
                }`}
              >
                <I className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}

          {appareil !== 'ordinateur' && (
            <button
              type="button"
              onClick={() => setOrientation((o) => (o === 'portrait' ? 'paysage' : 'portrait'))}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold border border-slate-200 text-slate-700 hover:border-[#0B4F8A] hover:text-[#0B4F8A]"
            >
              <RotateCw className="w-4 h-4" />
              {orientation === 'portrait' ? 'Passer en paysage' : 'Passer en portrait'}
            </button>
          )}

          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Échelle :</span>
            {[1, 0.85, 0.7, 0.55].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setEchelle(z)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                  echelle === z ? 'bg-[#1EA853] text-white border-[#1EA853]' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {Math.round(z * 100)}%
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Page à prévisualiser</label>
            <select
              value={page}
              onChange={(e) => setPage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]"
            >
              {PAGES.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

          {page === 'order' && (
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">Ordonnance (jeton ou lien)</label>
              <div className="flex gap-2">
                <input
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="UUID ou lien /o/..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0B4F8A]"
                />
                {prescriptions.length > 0 && (
                  <select
                    onChange={(e) => e.target.value && setToken(e.target.value)}
                    className="rounded-xl border border-slate-200 px-2 py-2 text-xs bg-white max-w-[220px]"
                    defaultValue=""
                  >
                    <option value="">Récentes…</option>
                    {prescriptions.map((p) => (
                      <option key={p.id} value={p.access_token}>
                        {p.reference_code} — {p.patient_alias || 'Patient'}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="text-xs text-slate-500 font-mono truncate max-w-xl">{urlFinale}</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={rafraichir}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Recharger
            </button>
            <a
              href={urlFinale}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B4F8A] px-3 py-2 text-xs font-bold text-white hover:bg-[#083963]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ouvrir dans un onglet
            </a>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-200/70 p-4 sm:p-6 overflow-auto">
        <div className="flex justify-center min-w-fit py-4">
          <div
            style={{
              transform: `scale(${echelle})`,
              transformOrigin: 'top center',
            }}
          >
            {cadre()}
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-slate-500">
          <Icone className="w-3.5 h-3.5 inline mr-1" />
          {spec.label} · {orientation === 'portrait' ? 'Portrait' : 'Paysage'} · {dims.w} × {dims.h} px
        </p>
      </div>
    </div>
  );
}