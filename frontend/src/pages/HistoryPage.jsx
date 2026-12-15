import { useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import Icon from "../components/Icon";
import Pagination from "../components/Pagination";
import SummaryCard from "../components/SummaryCard";
import { useHistory } from "../hooks/useHistory";

const PER_PAGE = 6;

export default function HistoryPage() {
  const {
    items,
    page,
    lastPage,
    total,
    status,
    error,
    goToPage,
    reload,
    remove,
    deletingId,
    deleteError,
    setDeleteError,
    isLoading,
  } = useHistory({ perPage: PER_PAGE });

  const [toDelete, setToDelete] = useState(null);

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    const ok = await remove(toDelete.id);
    if (ok) setToDelete(null);
  };

  const handleCancelDelete = () => {
    if (deletingId) return;
    setToDelete(null);
    setDeleteError("");
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">Bibliothèque</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">Historique</h1>
          <p className="text-sm text-muted">
            {status === "success"
              ? `${total} résumé${total > 1 ? "s" : ""} enregistré${total > 1 ? "s" : ""}`
              : "Retrouvez tous vos résumés précédents."}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl bg-ink px-4 text-sm font-medium text-paper shadow-soft transition hover:-translate-y-px hover:shadow-lift sm:self-auto"
        >
          <Icon name="plus" />
          Nouveau résumé
        </Link>
      </header>

      {deleteError && !toDelete && (
        <Alert type="error" onClose={() => setDeleteError("")}>
          {deleteError}
        </Alert>
      )}

      {status === "loading" && <HistorySkeleton />}

      {status === "error" && (
        <Alert type="error" title="Impossible de charger l'historique">
          <p>{error}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={reload}>
            <Icon name="refresh" />
            Réessayer
          </Button>
        </Alert>
      )}

      {status === "success" && items.length === 0 && (
        <EmptyState
          icon={<Icon name="history" className="h-6 w-6" />}
          title="Aucun résumé pour le moment"
          description="Vos résumés apparaîtront ici dès que vous en générerez un."
          action={
            <Link
              to="/"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-medium text-paper transition hover:-translate-y-px hover:shadow-lift"
            >
              <Icon name="sparkles" />
              Créer mon premier résumé
            </Link>
          }
        />
      )}

      {status === "success" && items.length > 0 && (
        <>
          <ul
            className={`grid grid-cols-1 gap-5 transition-opacity duration-300 md:grid-cols-2 xl:grid-cols-3 ${
              isLoading ? "opacity-60" : ""
            }`}
          >
            {items.map((summary, index) => (
              <li key={summary.id}>
                <SummaryCard
                  summary={summary}
                  index={index}
                  deleting={deletingId === summary.id}
                  onDelete={(s) => {
                    setDeleteError("");
                    setToDelete(s);
                  }}
                />
              </li>
            ))}
          </ul>

          <Pagination page={page} lastPage={lastPage} onChange={goToPage} disabled={deletingId !== null} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer ce résumé ?"
        message={toDelete ? `« ${toDelete.title} » sera définitivement supprimé. Cette action est irréversible.` : ""}
        confirmLabel="Supprimer"
        loading={deletingId !== null}
        error={toDelete ? deleteError : ""}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div
      role="status"
      aria-label="Chargement de l'historique"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: PER_PAGE }).map((_, i) => (
        <div key={i} className="surface space-y-4 p-6">
          <div className="skeleton h-3 w-20 rounded-full" />
          <div className="skeleton h-5 w-3/4 rounded-md" />
          <div className="space-y-2">
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-full rounded" />
            <div className="skeleton h-3 w-2/3 rounded" />
          </div>
          <div className="flex gap-2 pt-2">
            <div className="skeleton h-5 w-14 rounded-md" />
            <div className="skeleton h-5 w-20 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
