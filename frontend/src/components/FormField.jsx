import { useId } from "react";
import { cn } from "../utils/cn";

/**
 * Champ de formulaire accessible : label, champ, message d'erreur.
 * `as` permet d'utiliser "input" (défaut) ou "textarea".
 */
export default function FormField({ label, error, as = "input", hint, className, id, ...props }) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = `${fieldId}-error`;
  const Component = as;

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label htmlFor={fieldId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <Component
        id={fieldId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "w-full rounded-xl border bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted/60",
          "shadow-[inset_0_1px_2px_rgb(28_27_25/0.04)] transition duration-200 focus:outline-none focus:ring-4 disabled:opacity-60",
          error
            ? "border-danger/50 focus:border-danger focus:ring-danger/10"
            : "border-line hover:border-ink/20 focus:border-accent focus:ring-accent/15"
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} className="animate-fade-up text-sm text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}
