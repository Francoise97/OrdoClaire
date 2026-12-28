import { useEffect, useMemo, useState } from 'react';

const JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const JOURS_LONGS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

function parseYMD(s) {
  if (!s) return null;
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function toYMD(date) {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date, n) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + n);
  return d;
}

export default function CalendrierTraitement({ startDate, endDate, selectedDate, onSelectDate, items = [] }) {
  const today = useMemo(() => {
    const now = new Date();
    return toYMD(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const start = parseYMD(startDate);
  const end = parseYMD(endDate);
  const sel = parseYMD(selectedDate) || start || new Date();

  const [moisAffiche, setMoisAffiche] = useState(() => new Date(sel.getFullYear(), sel.getMonth(), 1));

  useEffect(() => {
    const d = parseYMD(selectedDate);
    if (d) setMoisAffiche(new Date(d.getFullYear(), d.getMonth(), 1));
  }, [selectedDate]);

  const statutJour = (dateObj) => {
    if (!start || !end) return 'aucun';
    if (dateObj < start || dateObj > end) return 'hors';

    const dStr = toYMD(dateObj);
    let total = 0;
    let pris = 0;

    items.forEach((item) => {
      const dur = Math.max(1, Number(item.duration_days || 1));
      const itemEnd = addDays(start, dur - 1);
      if (dateObj < start || dateObj > itemEnd) return;

      const slots = [];
      if (item.morning) slots.push('morning');
      if (item.noon) slots.push('noon');
      if (item.evening) slots.push('evening');
      total += slots.length;

      const logs = item.intake_logs || [];
      const logsJour = logs.filter((l) => String(l.scheduled_date || '').slice(0, 10) === dStr);
      pris += logsJour.length;
    });

    if (total === 0) return 'aucun';
    if (pris >= total) return 'complet';
    if (pris > 0) return 'partiel';
    if (dStr < today) return 'manque';
    if (dStr === today) return 'aujourdhui';
    return 'avenir';
  };

  const styleJour = (statut, estSelectionne) => {
    const base =
      'relative aspect-square w-full rounded-xl text-[11px] font-extrabold flex items-center justify-center transition-all duration-150 select-none border ';

    let look = 'border-slate-100 bg-slate-50/70 text-slate-300 cursor-default ';
    if (statut === 'complet') {
      look = 'border-emerald-600 bg-gradient-to-br from-[#22C55E] to-[#15803D] text-white shadow-sm cursor-pointer active:scale-95 ';
    } else if (statut === 'partiel') {
      look = 'border-amber-500 bg-amber-400 text-white shadow-sm cursor-pointer active:scale-95 ';
    } else if (statut === 'manque') {
      look = 'border-red-200 bg-red-50 text-red-600 cursor-pointer active:scale-95 ';
    } else if (statut === 'aujourdhui') {
      look = 'border-2 border-[#0B4F8A] bg-blue-50 text-[#0B4F8A] shadow-sm cursor-pointer active:scale-95 ';
    } else if (statut === 'avenir') {
      look = 'border-slate-200 bg-white text-slate-700 cursor-pointer active:scale-95 ';
    }

    const ring = estSelectionne ? 'ring-2 ring-[#0B4F8A] ring-offset-1 ring-offset-white ' : '';
    return base + look + ring;
  };

  const premierJourMois = new Date(moisAffiche.getFullYear(), moisAffiche.getMonth(), 1);
  const decalage = (premierJourMois.getDay() + 6) % 7;
  const nbJours = new Date(moisAffiche.getFullYear(), moisAffiche.getMonth() + 1, 0).getDate();
  const cases = [];
  for (let i = 0; i < decalage; i++) cases.push(null);
  for (let j = 1; j <= nbJours; j++) cases.push(new Date(moisAffiche.getFullYear(), moisAffiche.getMonth(), j));

  const changerMois = (delta) => setMoisAffiche((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  const changerJour = (delta) => {
    const d = parseYMD(selectedDate) || today;
    const suivant = addDays(d, delta);
    if (start && suivant < start) return;
    if (end && suivant > end) return;
    onSelectDate(toYMD(suivant));
  };
  const allerAujourdhui = () => {
    let cible = today;
    if (start && cible < toYMD(start)) cible = toYMD(start);
    if (end && cible > toYMD(end)) cible = toYMD(end);
    onSelectDate(cible);
  };

  return (
    <section className="rounded-2xl bg-white border border-slate-100 shadow-sm p-3.5 space-y-3 overflow-hidden">
      <div>
        <h2 className="text-base font-extrabold text-[#0B2545] leading-tight">Calendrier du traitement</h2>
        <p className="text-[11px] text-slate-500">Touchez un jour pour voir ou cocher les prises.</p>
      </div>

      {/* Contrôles jour : grille 3 colonnes, jamais coupée */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => changerJour(-1)}
          className="rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-extrabold text-slate-700 active:scale-95 transition"
        >
          ◀ Jour
        </button>
        <button
          type="button"
          onClick={allerAujourdhui}
          className="rounded-xl bg-[#0B2545] py-2 text-[11px] font-extrabold text-white active:scale-95 transition"
        >
          Aujourd’hui
        </button>
        <button
          type="button"
          onClick={() => changerJour(1)}
          className="rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-extrabold text-slate-700 active:scale-95 transition"
        >
          Jour ▶
        </button>
      </div>

      {/* Mois */}
      <div className="flex items-center justify-between bg-[#F4F7FB] rounded-xl px-2 py-1.5">
        <button
          type="button"
          onClick={() => changerMois(-1)}
          className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold flex items-center justify-center active:scale-95"
        >
          ‹
        </button>
        <span className="text-xs font-extrabold text-[#0B2545]">
          {MOIS[moisAffiche.getMonth()]} {moisAffiche.getFullYear()}
        </span>
        <button
          type="button"
          onClick={() => changerMois(1)}
          className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold flex items-center justify-center active:scale-95"
        >
          ›
        </button>
      </div>

      {/* Jours de la semaine */}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-extrabold text-slate-400">
        {JOURS.map((j, i) => (
          <div key={i} title={JOURS_LONGS[i]}>{j}</div>
        ))}
      </div>

      {/* Grille des jours */}
      <div className="grid grid-cols-7 gap-1">
        {cases.map((dateObj, idx) => {
          if (!dateObj) return <div key={'vide' + idx} className="aspect-square" />;
          const statut = statutJour(dateObj);
          const ymd = toYMD(dateObj);
          const estSelectionne = ymd === String(selectedDate).slice(0, 10);
          const cliquable = statut !== 'hors' && statut !== 'aucun';
          return (
            <button
              key={ymd}
              type="button"
              disabled={!cliquable}
              onClick={() => cliquable && onSelectDate(ymd)}
              className={styleJour(statut, estSelectionne)}
              title={ymd}
            >
              {dateObj.getDate()}
            </button>
          );
        })}
      </div>

      {/* Légende compacte */}
      <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px] text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E] inline-block" /> Tout pris
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 inline-block" /> Partiel
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-200 border border-red-400 inline-block" /> Non pris
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-50 border-2 border-[#0B4F8A] inline-block" /> Aujourd’hui
        </span>
      </div>
    </section>
  );
}