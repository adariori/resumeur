import { useEffect, useRef } from "react";
import Button from "./Button";
import Icon from "./Icon";

/**
 * Boîte de dialogue de confirmation accessible (Échap pour fermer, focus initial sur "Annuler").
 */
export default function ConfirmDialog({
  open,
  title = "Confirmer l'action",
  message,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  loading = false,
  error = "",
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === "Escape" && !loading) onCancel?.();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        className="animate-fade-in absolute inset-0 bg-black/60 backdrop-blur-[3px]"
        onClick={loading ? undefined : onCancel}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        className="surface animate-scale-in relative w-full max-w-md p-6 shadow-lift sm:p-7"
      >
        <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-danger-soft text-danger">
          <Icon name="trash" className="h-5 w-5" />
        </span>
        <h2 id="confirm-dialog-title" className="font-display text-xl font-semibold tracking-tight text-ink">
          {title}
        </h2>
        <p id="confirm-dialog-message" className="mt-2 text-sm leading-6 text-muted">
          {message}
        </p>

        {error && (
          <p className="mt-4 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger" role="alert">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel} disabled={loading} fullWidth className="sm:w-auto">
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading} loadingLabel="Suppression…" fullWidth className="sm:w-auto">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
