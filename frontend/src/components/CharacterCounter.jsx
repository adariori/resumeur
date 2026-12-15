import { cn } from "../utils/cn";
import { SUMMARY_MAX_CHARS, SUMMARY_MIN_CHARS } from "../utils/validators";

export default function CharacterCounter({ length }) {
  const ratio = length / SUMMARY_MAX_CHARS;
  const isOver = length > SUMMARY_MAX_CHARS;
  const isNear = !isOver && ratio >= 0.9;
  const isTooShort = length > 0 && length < SUMMARY_MIN_CHARS;

  return (
    <div className="flex items-center gap-4">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-ink/[0.06]" aria-hidden="true">
        <div
          className={cn(
            "h-full rounded-full transition-[width,background-color] duration-500 ease-out",
            isOver ? "bg-danger" : isNear ? "bg-warm" : "bg-accent"
          )}
          style={{ width: `${Math.min(ratio * 100, 100)}%` }}
        />
      </div>
      <p
        aria-live="polite"
        className={cn(
          "shrink-0 text-xs tabular-nums",
          isOver ? "font-semibold text-danger" : isNear ? "text-warm" : "text-muted"
        )}
      >
        {length.toLocaleString("fr-FR")} / {SUMMARY_MAX_CHARS.toLocaleString("fr-FR")}
        {isTooShort && <span className="ml-1.5 text-muted/70">· min. {SUMMARY_MIN_CHARS}</span>}
      </p>
    </div>
  );
}
