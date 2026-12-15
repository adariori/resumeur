import Spinner from "./Spinner";
import { cn } from "../utils/cn";

const variants = {
  primary:
    "bg-ink text-paper shadow-soft hover:-translate-y-px hover:bg-white hover:shadow-lift",
  secondary:
    "border border-line bg-surface text-ink shadow-soft hover:-translate-y-px hover:border-ink/20 hover:shadow-lift",
  ghost: "text-muted hover:bg-ink/5 hover:text-ink",
  danger: "bg-danger text-white shadow-soft hover:-translate-y-px hover:bg-[#912018]",
};

const sizes = {
  sm: "h-9 gap-1.5 px-3.5 text-sm",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-12 gap-2 px-6 text-[15px]",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel,
  disabled = false,
  type = "button",
  className,
  fullWidth = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex select-none items-center justify-center rounded-xl font-medium transition-all duration-300 ease-out",
        "active:translate-y-0 active:scale-[0.98]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading && <Spinner className="-ml-0.5" label={loadingLabel || "Chargement"} />}
      <span>{loading && loadingLabel ? loadingLabel : children}</span>
    </button>
  );
}
