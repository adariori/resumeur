import { useCallback, useEffect, useState } from "react";
import { deleteSummary, fetchSummaries } from "../api/summaryApi";
import { getErrorMessage } from "../api/errors";

/**
 * Charge la liste paginée de l'historique et gère la suppression.
 * status : "loading" | "success" | "error"
 */
export function useHistory({ perPage = 6 } = {}) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setError("");

    fetchSummaries({ page, perPage })
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setLastPage(result.lastPage);
        setTotal(result.total);
        setStatus("success");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Impossible de charger l'historique."));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [page, perPage, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const goToPage = useCallback(
    (target) => {
      if (target >= 1 && target <= lastPage) setPage(target);
    },
    [lastPage]
  );

  const remove = useCallback(
    async (id) => {
      setDeletingId(id);
      setDeleteError("");
      try {
        await deleteSummary(id);
        // Si la dernière carte de la page est supprimée, on recule d'une page
        if (items.length === 1 && page > 1) {
          setPage((p) => p - 1);
        } else {
          reload();
        }
        return true;
      } catch (err) {
        setDeleteError(getErrorMessage(err, "La suppression a échoué. Veuillez réessayer."));
        return false;
      } finally {
        setDeletingId(null);
      }
    },
    [items.length, page, reload]
  );

  return {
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
    isLoading: status === "loading",
  };
}
