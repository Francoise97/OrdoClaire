import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, QrCode, Volume2, Sun, Languages, ShieldCheck, CheckCircle2 } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';


// Pour mettre vos photos, déposez-les dans frontend/public/images/accueil/
// avec ces noms : fond.jpg, etape-1.jpg, etape-2.jpg, etape-3.jpg
const IMAGES = '/images/accueil';

const ETAPES = [
  { photo: 'etape-1', icon: FileText, titre: '1. Le soignant prescrit', texte: 'Il saisit les médicaments, les moments de prise et la durée du traitement.' },
  { photo: 'etape-2', icon: QrCode, titre: '2. Le patient scanne', texte: 'Un QR Code ouvre son ordonnance, sans compte ni mot de passe.' },
  { photo: 'etape-3', icon: Volume2, titre: '3. Il écoute et suit', texte: 'Il écoute les consignes et coche chaque prise effectuée.' },
];

const ATOUTS = [
  { icon: Sun, titre: 'Visuel', texte: 'Le traitement se comprend en un coup d’œil.', details: ['Pictogrammes du matin, du midi et du soir', 'Quantités à prendre dessinées', 'Indication avant ou après le repas'] },
  { icon: Languages, titre: 'Vocal', texte: 'Les consignes s’écoutent dans la langue choisie.', details: ['Français, éwé et kabyè', 'Phrases assemblées selon l’ordonnance', 'Un bouton d’écoute par médicament'] },
  { icon: CheckCircle2, titre: 'Suivi', texte: 'Chaque prise compte dans la progression.', details: ['Validation d’une prise en un clic', 'Barre de progression pour le patient', 'Observance consultable par le soignant'] },
  { icon: ShieldCheck, titre: 'Protégé', texte: 'Le patient partage le minimum de données.', details: ['Prénom ou pseudonyme seulement', 'Établissements vérifiés avant accès', 'Lien expiré 7 jours après le traitement'] },
];

const CARTE = 'rounded-2xl bg-white border border-slate-100 shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-[#1EA853]';

function Photo({ etape }) {
  // La photo (.jpg) est utilisée si elle existe, sinon le dessin (.svg), sinon l'icône
  const sources = [`${IMAGES}/${etape.photo}.jpg`, `${IMAGES}/${etape.photo}.svg`];
  const [essai, setEssai] = useState(0);
  const Icone = etape.icon;

  if (essai >= sources.length) {
    return (
      <div className="h-44 flex items-center justify-center bg-gradient-to-br from-[#0B4F8A] to-[#1EA853]">
        <Icone className="w-16 h-16 text-white" />
      </div>
    );
  }

  return (
    <img
      src={sources[essai]}
      alt={etape.titre}
      onError={() => setEssai(essai + 1)}
      className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
    />
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen accueil-anime">
      <header className="bg-white px-5 py-3 flex items-center justify-between gap-3">
        <BrandLogo size="sm" />
        <Link to="/login" className="rounded-xl bg-[#0B4F8A] hover:bg-[#083963] text-white text-sm font-semibold px-4 py-2.5">
          Se connecter
        </Link>
      </header>

      <section className="diaporama relative overflow-hidden px-5 py-20 md:py-28 text-center text-white bg-[#0B4F8A]">
        <div className="absolute inset-0" aria-hidden="true">
          {['fond', 'etape-1', 'etape-3'].map((nom, i) => (
            <div key={nom} className="diapo" style={{ backgroundImage: `url(${IMAGES}/${nom}.jpg)`, animationDelay: `${i * 6 - 1.5}s` }} />
          ))}
          <video className="absolute inset-0 w-full h-full object-cover" src={`${IMAGES}/fond.mp4`} autoPlay muted loop playsInline />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(8,57,99,.85), rgba(12,95,70,.65))' }} />
        </div>
<h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-4xl mx-auto drop-shadow-lg">
          Une prise juste, un traitement bien suivi
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-base md:text-lg leading-relaxed text-white">
          Des ordonnances claires, visuelles et vocales en français, éwé et kabyè. Le patient scanne un QR Code et suit son traitement, sans compte ni mot de passe.
        </p>
        
        
      </section>

      <section className="max-w-6xl mx-auto px-5 py-14">
<h2 className="text-2xl md:text-2xl md:text-3xl font-bold text-[#0B4F8A] text-center mb-8">Comment ça marche ?</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {ETAPES.map((etape) => (
            <article key={etape.titre} className={`group overflow-hidden ${CARTE}`}>
              <div className="overflow-hidden"><Photo etape={etape} /></div>
              <div className="p-5">
                <h3 className="font-semibold text-xl text-slate-800">{etape.titre}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">{etape.texte}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-14">
<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ATOUTS.map(({ icon: Icone, titre, texte, details }) => (
            <article key={titre} className={`p-5 ${CARTE}`}>
              <img src={`${IMAGES}/atout-${ATOUTS.findIndex((a) => a.titre === titre) + 1}.svg`} alt="" className="w-full rounded-xl mb-4" />
              <Icone className="w-8 h-8 text-[#1EA853]" />
              <h3 className="mt-3 font-semibold text-lg text-slate-800">{titre}</h3>
              <p className="mt-1.5 text-base leading-relaxed text-slate-600">{texte}</p>
              <ul className="mt-3 space-y-1.5 text-base leading-relaxed text-slate-600 list-disc pl-4 marker:text-[#1EA853]">
                {details.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      

      <footer className="bg-[#083963] text-sky-100 text-center text-xs px-5 py-6">
        OrdoClaire est un outil d’aide à l’observance fondé uniquement sur la saisie du professionnel de santé. Il ne pose aucun diagnostic et ne remplace pas un avis médical.
        <p className="mt-2">Conforme à l’approche de minimisation des données (loi togolaise n° 2019-014, IPDCP).</p>
      </footer>
    </div>
  );
}
