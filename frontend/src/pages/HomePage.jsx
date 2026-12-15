import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert";
import AnalyzingLoader from "../components/AnalyzingLoader";
import Button from "../components/Button";
import CharacterCounter from "../components/CharacterCounter";
import Icon from "../components/Icon";
import SummaryResult from "../components/SummaryResult";
import { useSummarize } from "../hooks/useSummarize";
import { useAuth } from "../hooks/useAuth";
import { SUMMARY_MAX_CHARS } from "../utils/validators";
import { cn } from "../utils/cn";

const SAMPLE_TEXT = `L'intelligence artificielle transforme progressivement de nombreux secteurs d'activité. Dans la santé, elle aide au diagnostic en analysant des images médicales avec une précision parfois supérieure à celle de spécialistes humains. Dans l'industrie, elle optimise la maintenance prédictive et réduit les temps d'arrêt des machines. Les entreprises l'utilisent aussi pour personnaliser la relation client, automatiser le traitement des documents et améliorer la prévision de la demande. Cependant, ces avancées soulèvent des questions importantes : la protection des données personnelles, la transparence des algorithmes, l'impact sur l'emploi et la nécessité d'un cadre éthique et réglementaire clair pour garantir une utilisation responsable de ces technologies.`;

export default function HomePage() {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const textareaRef = useRef(null);
  const { summarize, reset, result, isLoading, error, setError, fieldError, setFieldError } = useSummarize();

  const length = text.length;
  const isTooLong = length > SUMMARY_MAX_CHARS;
  const hasError = Boolean(fieldError) || isTooLong;

  const handleChange = (event) => {
    setText(event.target.value);
    if (fieldError) setFieldError("");
  };

  const handleSubmit = async (event) => {
    event?.preventDefault?.();
    if (isLoading) return;
    await summarize(text);
  };

  const handleReset = () => {
    reset();
    setText("");
    textareaRef.current?.focus();
  };

  const handleSample = () => {
    setText(SAMPLE_TEXT);
    setFieldError("");
    setError("");
  };

  const hasResult = Boolean(result) && !isLoading;

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <section className="space-y-5 text-center sm:text-left">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted shadow-soft">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {user?.name ? `Bonjour ${user.name}` : "Résumé assisté par IA"}
        </span>
        <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
          Gardez l'essentiel,
          <br className="hidden sm:block" />{" "}
          <em className="font-normal italic text-accent">oubliez le superflu.</em>
        </h1>
        <p className="mx-auto max-w-xl text-base leading-7 text-muted sm:mx-0">
          Collez un article, un compte rendu ou un document : obtenez en quelques secondes un résumé clair, un titre
          et les mots-clés à retenir.
        </p>
      </section>

      <form onSubmit={handleSubmit} noValidate className="surface space-y-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 px-1">
          <label htmlFor="summary-text" className="text-sm font-medium text-ink">
            Votre texte
          </label>
          <button
            type="button"
            onClick={handleSample}
            disabled={isLoading}
            className="text-xs font-medium text-accent transition hover:text-accent-hover hover:underline disabled:opacity-50"
          >
            Utiliser un exemple
          </button>
        </div>

        <textarea
          id="summary-text"
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          disabled={isLoading}
          rows={10}
          placeholder="Collez ou saisissez le texte à résumer ici…"
          aria-invalid={hasError || undefined}
          aria-describedby="summary-text-counter summary-text-error"
          className={cn(
            "block w-full resize-y rounded-2xl border bg-paper/40 p-4 text-[15px] leading-7 text-ink placeholder:text-muted/60",
            "transition duration-300 focus:bg-surface focus:outline-none focus:ring-4 disabled:opacity-60",
            hasError
              ? "border-danger/50 focus:border-danger focus:ring-danger/10"
              : "border-line hover:border-ink/20 focus:border-accent focus:ring-accent/15"
          )}
        />

        <div id="summary-text-counter" className="px-1">
          <CharacterCounter length={length} />
        </div>

        {fieldError && (
          <p id="summary-text-error" role="alert" className="animate-fade-up px-1 text-sm text-danger">
            {fieldError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="hidden text-xs text-muted sm:block">Le résumé est généré à partir de votre texte complet.</p>
          <div className="flex gap-3">
            {(text || result) && (
              <Button variant="ghost" onClick={handleReset} disabled={isLoading} className="flex-1 sm:flex-none">
                Effacer
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              loading={isLoading}
              loadingLabel="Analyse en cours…"
              disabled={!text.trim() || isTooLong}
              className="flex-1 sm:flex-none sm:min-w-40"
            >
              <Icon name="sparkles" />
              Résumer
            </Button>
          </div>
        </div>
      </form>

      {isLoading && <AnalyzingLoader />}

      {error && !isLoading && (
        <Alert type="error" title="Le résumé n'a pas pu être généré" onClose={() => setError("")}>
          <p>{error}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={handleSubmit}>
            <Icon name="refresh" />
            Réessayer
          </Button>
        </Alert>
      )}

      {hasResult && (
        <div className="space-y-5">
          <SummaryResult summary={result} className="animate-scale-in" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="secondary" onClick={handleReset}>
              <Icon name="plus" />
              Nouveau résumé
            </Button>
            <Link
              to="/history"
              className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-medium text-ink transition hover:bg-ink/5"
            >
              Voir mon historique
              <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
