import Icon from "./Icon";

export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="animate-scale-in flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink/15 bg-surface/60 px-6 py-16 text-center">
      <span className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent shadow-soft">
        {icon ?? <Icon name="document" className="h-6 w-6" />}
      </span>
      <h3 className="font-display text-xl font-semibold tracking-tight text-ink">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
