import Icon from "./Icon";
import { cn } from "../utils/cn";

/**
 * Pagination avec fenêtre de pages (…) adaptée au mobile.
 */
export default function Pagination({ page, lastPage, onChange, disabled = false }) {
  if (lastPage <= 1) return null;

  const pages = buildPages(page, lastPage);
  const navButton =
    "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted transition hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-2 pt-8">
      <button type="button" onClick={() => onChange(page - 1)} disabled={disabled || page <= 1} className={navButton}>
        <Icon name="arrowLeft" className="h-4 w-4" />
        <span className="hidden sm:inline">Précédent</span>
      </button>

      <ul className="flex items-center gap-1">
        {pages.map((p, index) =>
          p === "…" ? (
            <li key={`ellipsis-${index}`} className="px-2 text-muted" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                onClick={() => onChange(p)}
                disabled={disabled}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                className={cn(
                  "h-9 min-w-9 rounded-lg px-3 text-sm font-medium tabular-nums transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60",
                  p === page ? "bg-ink text-paper shadow-soft" : "text-muted hover:bg-ink/5 hover:text-ink"
                )}
              >
                {p}
              </button>
            </li>
          )
        )}
      </ul>

      <button type="button" onClick={() => onChange(page + 1)} disabled={disabled || page >= lastPage} className={navButton}>
        <span className="hidden sm:inline">Suivant</span>
        <Icon name="arrowRight" className="h-4 w-4" />
      </button>
    </nav>
  );
}

function buildPages(current, last) {
  if (last <= 5) return Array.from({ length: last }, (_, i) => i + 1);
  const pages = new Set([1, last, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…");
    result.push(p);
  });
  return result;
}
