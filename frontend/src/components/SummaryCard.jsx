import { Link } from "react-router-dom";
import Icon from "./Icon";
import Spinner from "./Spinner";
import { useInView } from "../hooks/useInView";
import { useTilt } from "../hooks/useTilt";
import { formatDate } from "../utils/format";
import { cn } from "../utils/cn";

/**
 * Carte d'un résumé : apparition au scroll, inclinaison 3D au survol.
 */
export default function SummaryCard({ summary, index = 0, onDelete, deleting = false }) {
  const [revealRef, inView] = useInView();
  const tilt = useTilt({ max: 4 });

  return (
    <div
      ref={revealRef}
      className={cn("reveal h-full", inView && "is-visible")}
      style={{ transitionDelay: `${Math.min(index, 8) * 80}ms` }}
    >
      <article ref={tilt.ref} {...tilt.handlers} className="tilt-card surface flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {formatDate(summary.createdAt) || "Résumé"}
          </span>
          {summary.keywords.length > 0 && <span className="tabular-nums">{summary.keywords.length} mots-clés</span>}
        </div>

        <h3 className="mt-3 line-clamp-2 font-display text-lg font-semibold leading-snug tracking-tight text-ink">
          {summary.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{summary.summary}</p>

        {summary.keywords.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {summary.keywords.slice(0, 3).map((keyword, i) => (
              <li key={`${keyword}-${i}`} className="rounded-md bg-paper px-2 py-0.5 text-xs font-medium text-ink/70 ring-1 ring-inset ring-line">
                {keyword}
              </li>
            ))}
            {summary.keywords.length > 3 && (
              <li className="px-1 py-0.5 text-xs text-muted">+{summary.keywords.length - 3}</li>
            )}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-5">
          <Link
            to={`/history/${summary.id}`}
            className="group inline-flex items-center gap-1.5 rounded-lg py-1.5 text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Ouvrir
            <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>

          <button
            type="button"
            onClick={() => onDelete(summary)}
            disabled={deleting}
            aria-label={`Supprimer le résumé « ${summary.title} »`}
            className="rounded-lg p-2 text-muted transition hover:bg-danger-soft hover:text-danger disabled:opacity-50"
          >
            {deleting ? <Spinner className="h-4 w-4" label="Suppression" /> : <Icon name="trash" />}
          </button>
        </div>
      </article>
    </div>
  );
}
