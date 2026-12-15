import Icon from "./Icon";
import { cn } from "../utils/cn";

const styles = {
  error: "border-danger/20 bg-danger-soft text-danger",
  success: "border-accent/20 bg-accent-soft text-accent-hover",
  info: "border-line bg-surface text-ink",
  warning: "border-warm/30 bg-accent-soft text-warm",
};

const iconNames = {
  error: "alert",
  success: "check",
  info: "info",
  warning: "clock",
};

export default function Alert({ type = "error", title, children, onClose, className }) {
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={cn("animate-fade-up flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm", styles[type], className)}
    >
      <Icon name={iconNames[type]} className="mt-0.5 h-[18px] w-[18px]" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-ink/80">{children}</div>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer le message"
          className="-m-1 rounded-md p-1 opacity-60 transition hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
