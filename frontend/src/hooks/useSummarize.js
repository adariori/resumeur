import { useCallback, useState } from "react";
import { createSummary } from "../api/summaryApi";
import { getErrorMessage, getValidationErrors } from "../api/errors";
import { validateSummaryText, SUMMARY_MAX_CHARS } from "../utils/validators";

/**
 * Gère la création d'un résumé par l'IA.
 * status : "idle" | "loading" | "success" | "error"
 */
export function useSummarize() {
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");

  const summarize = useCallback(async (text) => {
    const validationMessage = validateSummaryText(text);
    if (validationMessage) {
      setFieldError(validationMessage);
      setStatus("idle");
      return null;
    }

    setFieldError("");
    setError("");
    setResult(null);
    setStatus("loading");

    try {
      const summary = await createSummary(text.trim());
      setResult(summary);
      setStatus("success");
      return summary;
    } catch (err) {
      const serverErrors = getValidationErrors(err);
      // Texte trop long renvoyé par le serveur (413 ou erreur de validation sur "text")
      if (err?.response?.status === 413 || serverErrors.text) {
        setFieldError(
          serverErrors.text ||
            `Le texte est trop long (maximum ${SUMMARY_MAX_CHARS.toLocaleString("fr-FR")} caractères).`
        );
        setStatus("idle");
        return null;
      }
      setError(getErrorMessage(err, "Impossible de générer le résumé. Veuillez réessayer."));
      setStatus("error");
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setError("");
    setFieldError("");
  }, []);

  return {
    summarize,
    reset,
    result,
    status,
    isLoading: status === "loading",
    error,
    fieldError,
    setFieldError,
  };
}
