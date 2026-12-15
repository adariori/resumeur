import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Alert from "../components/Alert";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import Icon from "../components/Icon";
import Spinner from "../components/Spinner";
import SummaryResult from "../components/SummaryResult";
import { useSummary } from "../hooks/useSummary";
import { deleteSummary } from "../api/summaryApi";
import { getErrorMessage } from "../api/errors";
import { formatDateTime } from "../utils/format";
import { cn } from "../utils/cn";

export default function SummaryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { summary, status, error, isLoading } = useSummary(id);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [showOriginal, setShowOriginal] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteSummary(id);
      navigate("/history", { replace: true });
    } catch (err) {
      setDeleteError(getErrorMessage(err, "La suppression a échoué. Veuillez réessayer."));
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/history"
          className="group inline-flex items-center gap-2 rounded-lg py-1 text-sm font-medium text-muted transition hover:text-ink"
        >
          <Icon name="arrowLeft" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Historique
        </Link>
        {summary && (
          <Button variant="secondary" size="sm" className="hover:text-danger" onClick={() => setConfirmOpen(true)}>
            <Icon name="trash" />
            Supprimer
          </Button>
        )}
      </div>

      {isLoading && (
        <div role="status" className="surface space-y-5 p-8">
          <div className="flex items-center gap-3 text-accent">
            <Spinner className="h-5 w-5" label="Chargement du résumé" />
            <span className="text-sm text-muted">Chargement du résumé…</span>
          </div>
          <div className="skeleton h-8 w-2/3 rounded-md" />
          <div className="space-y-2">
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-11/12 rounded" />
            <div className="skeleton h-3 w-4/5 rounded" />
          </div>
        </div>
      )}

      {status === "error" && (
        <Alert type="error" title="Résumé introuvable ou inaccessible">
          <p>{error}</p>
          <Link to="/history" className="mt-3 inline-block text-sm font-medium underline underline-offset-4">
            Retourner à l'historique
          </Link>
        </Alert>
      )}

      {status === "success" && summary && (
        <>
          {deleteError && !confirmOpen && (
            <Alert type="error" onClose={() => setDeleteError("")}>
              {deleteError}
            </Alert>
          )}

          {summary.createdAt && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Icon name="clock" className="h-4 w-4" />
              Créé le {formatDateTime(summary.createdAt)}
            </p>
          )}

          <SummaryResult summary={summary} className="animate-scale-in" />

          {summary.originalText && (
            <section className="surface p-6">
              <button
                type="button"
                onClick={() => setShowOriginal((o) => !o)}
                aria-expanded={showOriginal}
                className="flex w-full items-center justify-between text-left font-display text-lg font-semibold tracking-tight text-ink"
              >
                Texte original
                <Icon
                  name="chevronDown"
                  className={cn("h-5 w-5 text-muted transition-transform duration-500", showOriginal && "rotate-180")}
                />
              </button>
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-500 ease-out",
                  showOriginal ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                )}
              >
                <div className="overflow-hidden">
                  <p className="mt-5 whitespace-pre-line text-[15px] leading-8 text-ink/75">{summary.originalText}</p>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Supprimer ce résumé ?"
        message="Ce résumé sera définitivement supprimé de votre historique. Cette action est irréversible."
        confirmLabel="Supprimer"
        loading={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onCancel={() => {
          if (deleting) return;
          setConfirmOpen(false);
          setDeleteError("");
        }}
      />
    </div>
  );
}
