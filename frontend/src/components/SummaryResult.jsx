import Button from "./Button";
import Icon from "./Icon";
import { useCopyToClipboard } from "../hooks/useCopyToClipboard";
import { cn } from "../utils/cn";

/**
 * Affiche un résumé : titre, texte, mots-clés et copie dans le presse-papiers.
 */
export default function SummaryResult({ summary, className }) {
  const { copy, copied, copyError } = useCopyToClipboard();

  const handleCopy = () => {
    const keywordsLine = summary.keywords.length ? `\n\nMots-clés : ${summary.keywords.join(", ")}` : "";
    copy(`${summary.title}\n\n${summary.summary}${keywordsLine}`);
  };

  return (
    <article className={cn("surface relative overflow-hidden p-6 sm:p-8", className)}>
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent via-accent/40 to-warm" aria-hidden="true" />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">Résumé</p>
          <h2 className="break-words font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
            {summary.title}
          </h2>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          className={cn("shrink-0 self-start", copied && "border-accent/40 text-accent")}
          aria-label="Copier le résumé dans le presse-papiers"
        >
          <Icon name={copied ? "check" : "copy"} />
          {copied ? "Copié" : "Copier"}
        </Button>
      </header>

      <div className="mt-7 space-y-7">
        <p className="whitespace-pre-line border-l-2 border-accent/25 pl-5 text-[15px] leading-8 text-ink/85 sm:text-base">
          {summary.summary}
        </p>

        {summary.keywords.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Mots-clés</h3>
            <ul className="flex flex-wrap gap-2">
              {summary.keywords.map((keyword, index) => (
                <li
                  key={`${keyword}-${index}`}
                  className="cursor-default rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-medium text-ink/80 transition duration-300 hover:-translate-y-px hover:border-accent/40 hover:text-accent"
                >
                  {keyword}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {copyError && (
        <p className="mt-4 text-sm text-danger" role="alert">
          {copyError}
        </p>
      )}
    </article>
  );
}
