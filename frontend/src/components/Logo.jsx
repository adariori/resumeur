import { cn } from "../utils/cn";

/* Marque : carré crème avec quatre points sombres, comme dans la charte Solace */
export default function Logo({ size = 36, withText = true, className }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className="grid place-items-center rounded-[2px] bg-ink"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 20 20" fill="#1b0d05" style={{ width: "56%", height: "56%" }}>
          <circle cx="6" cy="6" r="3" />
          <circle cx="14" cy="6" r="3" />
          <circle cx="6" cy="14" r="3" />
          <circle cx="14" cy="14" r="3" />
        </svg>
      </span>
      {withText && <span className="text-[1.05rem] font-medium tracking-[-0.02em] text-ink">RésuméIA</span>}
    </span>
  );
}
