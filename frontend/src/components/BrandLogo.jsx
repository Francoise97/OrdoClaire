export default function BrandLogo({ size = 'md', showTagline = false, stacked = false, light = false }) {
  // Logo V1 complet (coeur bleu/vert + croix médicale + caducée + feuille + OrdoClaire)
  const imgHeight = size === 'lg' ? 'h-28' : size === 'sm' ? 'h-10' : 'h-16';

  if (light) {
    return (
      <div className={`inline-flex flex-col ${stacked ? 'items-center text-center' : 'items-start'} gap-1.5`}>
        <div className="bg-white rounded-2xl px-3 py-1.5 shadow-sm inline-flex items-center justify-center">
          <img
            src="/logo-v1.png"
            alt="OrdoClaire"
            className={`${imgHeight} w-auto object-contain select-none`}
          />
        </div>
        {showTagline && (
          <div className="text-[11px] font-medium text-sky-100 leading-tight">
            Une prise juste, un traitement bien suivi
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col ${stacked ? 'items-center text-center' : 'items-start'} gap-1`}>
      <img
        src="/logo-v1.png"
        alt="OrdoClaire"
        className={`${imgHeight} w-auto object-contain select-none`}
      />
      {showTagline && (
        <div className="text-xs font-semibold text-[#168440]">
          Une prise juste, un traitement bien suivi
        </div>
      )}
    </div>
  );
}
