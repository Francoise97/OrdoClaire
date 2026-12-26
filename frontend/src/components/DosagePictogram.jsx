import { Droplets, Pill, Soup } from 'lucide-react';

/**
 * Représentation visuelle intuitive de la dose (objectif spécifique n°4 : quantités dessinées).
 */
export default function DosagePictogram({ form, quantity, colorHex = '#0B4F8A', unit }) {
  const numericQty = Number(quantity || 1);
  const count = Math.min(3, Math.max(1, Math.ceil(numericQty)));
  const isHalf = numericQty === 0.5;

  if (form === 'syrup') {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5">
        {Array.from({ length: count }).map((_, i) => (
          <Soup key={i} className="w-5 h-5" style={{ color: colorHex }} />
        ))}
        <span className="text-xs font-bold text-slate-800">
          {quantity} {unit}
        </span>
      </div>
    );
  }

  if (form === 'drops') {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5">
        <Droplets className="w-5 h-5" style={{ color: colorHex }} />
        <span className="text-xs font-bold text-slate-800">Gouttes prescrites</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-2.5 py-1.5">
      <div className="flex items-center gap-1">
        {isHalf ? (
          <svg viewBox="0 0 24 24" className="w-5 h-5">
            <path d="M12 2a10 10 0 0 0 0 20V2z" fill={colorHex} />
            <circle cx="12" cy="12" r="9.5" fill="none" stroke={colorHex} strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        ) : form === 'capsule' ? (
          Array.from({ length: count }).map((_, i) => (
            <Pill key={i} className="w-5 h-5" style={{ color: colorHex }} />
          ))
        ) : (
          Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="w-5 h-5 rounded-full border-2 inline-flex items-center justify-center shadow-xs"
              style={{ backgroundColor: colorHex, borderColor: '#ffffff' }}
            >
              <span className="w-3 h-[1.5px] bg-white/80 rounded" />
            </span>
          ))
        )}
      </div>
      <span className="text-xs font-bold text-slate-800">
        {isHalf ? '1/2' : quantity} {unit}
      </span>
    </div>
  );
}
