/**
 * Transforme une erreur axios en message lisible en français.
 */
export function getErrorMessage(error, fallback = "Une erreur inattendue est survenue.") {
  if (!error) return fallback;

  // Erreur réseau (serveur injoignable, CORS, timeout…)
  if (error.code === "ECONNABORTED") {
    return "La requête a pris trop de temps. Veuillez réessayer.";
  }
  if (!error.response) {
    return "Impossible de joindre le serveur. Vérifiez votre connexion internet.";
  }

  const { status, data } = error.response;

  // Erreurs de validation Laravel (422) : on prend le premier message disponible
  if (status === 422 && data?.errors) {
    const firstKey = Object.keys(data.errors)[0];
    const firstMessage = data.errors[firstKey]?.[0];
    if (firstMessage) return firstMessage;
  }

  if (data?.message && typeof data.message === "string") {
    return data.message;
  }

  switch (status) {
    case 400:
      return "Requête invalide.";
    case 401:
      return "Vos identifiants sont incorrects ou votre session a expiré.";
    case 403:
      return "Vous n'êtes pas autorisé à effectuer cette action.";
    case 404:
      return "Élément introuvable.";
    case 413:
      return "Le texte envoyé est trop volumineux.";
    case 422:
      return "Les données envoyées sont invalides.";
    case 429:
      return "Trop de requêtes. Patientez quelques instants avant de réessayer.";
    case 500:
    case 502:
    case 503:
    case 504:
      return "Le service d'intelligence artificielle est temporairement indisponible. Réessayez plus tard.";
    default:
      return fallback;
  }
}

/**
 * Retourne l'objet d'erreurs de validation Laravel (422) sous forme { champ: "message" }.
 */
export function getValidationErrors(error) {
  const errors = error?.response?.status === 422 ? error.response.data?.errors : null;
  if (!errors) return {};
  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [field, Array.isArray(messages) ? messages[0] : messages])
  );
}
