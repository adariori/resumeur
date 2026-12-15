import { useState } from "react";
import { Link } from "react-router-dom";
import HalftoneField from "./HalftoneField";
import Logo from "./Logo";

const FAQS = [
  {
    q: "Quels types de textes puis-je résumer ?",
    a: "Articles, comptes rendus, e-mails, rapports ou notes de réunion : collez votre texte, en français ou dans une autre langue. La limite est de 10 000 caractères par résumé.",
  },
  {
    q: "Comment sont choisis les mots-clés ?",
    a: "L'IA repère les notions qui portent le sens du texte et reviennent le plus souvent, puis les classe pour placer les plus importantes en premier.",
  },
  {
    q: "Mes textes et mon historique sont-ils sécurisés ?",
    a: "Vos échanges sont chiffrés pendant le transfert, vous n'accédez qu'à vos propres résumés, et vous pouvez supprimer chacun d'eux à tout moment depuis l'historique.",
  },
  {
    q: "Puis-je essayer RésuméIA sans attendre ?",
    a: "Oui. Créez un compte en quelques secondes et lancez votre premier résumé immédiatement.",
  },
];

const SOCIALS = [
  {
    label: "LinkedIn",
    path: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 10v6M8 7.5v.01M12 16v-3.5a2 2 0 0 1 4 0V16M12 10v6" />
      </>
    ),
  },
  {
    label: "X",
    path: <path d="M4 4l16 16M20 4L4 20" />,
  },
  {
    label: "Instagram",
    path: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17 7v.01" />
      </>
    ),
  },
  {
    label: "YouTube",
    path: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="4" />
        <path d="M10 9.5v5l4.5-2.5Z" />
      </>
    ),
  },
];

const COLUMNS = [
  {
    title: "Produit",
    links: [
      { label: "Résumer", to: "/" },
      { label: "Historique", to: "/history" },
      { label: "Mots-clés" },
      { label: "Sécurité" },
      { label: "Nouveautés" },
    ],
  },
  {
    title: "Ressources",
    links: [{ label: "Aide" }, { label: "Guides" }, { label: "Documentation" }, { label: "Statut" }],
  },
  {
    title: "Entreprise",
    links: [{ label: "À propos" }, { label: "Contact" }, { label: "Confidentialité" }, { label: "Conditions" }],
  },
];

/**
 * Section de clôture : FAQ en verre ambré et footer brun, posés sur un champ de points animé.
 */
export default function ClosingSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="cl" aria-labelledby="faq-title">
      <HalftoneField />

      <div className="cl-content">
        <h2 id="faq-title" className="cl-title">
          Vos questions, nos réponses
        </h2>

        <div className="cl-faq">
          {FAQS.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={item.q} className="cl-q" data-open={isOpen || undefined}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${i}`}
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                >
                  {item.q}
                  <svg viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M3 5l4 4 4-4" />
                  </svg>
                </button>
                <div className="cl-a" id={`faq-answer-${i}`}>
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="cl-foot">
          <div>
            <Link to="/" className="cl-brand" aria-label="RésuméIA, accueil">
              <Logo size={38} withText={false} />
              <span>RésuméIA</span>
            </Link>

            <p className="cl-tag">
              Votre assistant de lecture propulsé par l'IA : résumés, titres et mots-clés pour aller droit à
              l'essentiel.
            </p>

            <nav className="cl-social" aria-label="Réseaux sociaux">
              {SOCIALS.map((s) => (
                <a key={s.label} href="#" aria-label={s.label}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {s.path}
                  </svg>
                </a>
              ))}
            </nav>

            <p className="cl-copy">© RésuméIA 2026 · Tous droits réservés</p>
          </div>

          <nav className="cl-links" aria-label="Liens du pied de page">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3>{col.title}</h3>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.to ? <Link to={link.to}>{link.label}</Link> : <a href="#">{link.label}</a>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </footer>
      </div>
    </section>
  );
}
