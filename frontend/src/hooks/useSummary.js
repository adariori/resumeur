import { useEffect, useState } from "react";
import { fetchSummary } from "../api/summaryApi";
import { getErrorMessage } from "../api/errors";

/**
 * Charge le détail d'un résumé par son identifiant.
 * status : "loading" | "success" | "error"
 */
export function useSummary(id) {
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setError("");

    fetchSummary(id)
      .then((data) => {
        if (cancelled) return;
        setSummary(data);
        setStatus("success");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Impossible de charger ce résumé."));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { summary, status, error, isLoading: status === "loading" };
}
