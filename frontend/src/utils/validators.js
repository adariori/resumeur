export const SUMMARY_MIN_CHARS = 100;
export const SUMMARY_MAX_CHARS = 10000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value) {
  if (!value?.trim()) return "L'adresse e-mail est obligatoire.";
  if (!EMAIL_REGEX.test(value.trim())) return "Adresse e-mail invalide.";
  return "";
}

export function validatePassword(value, { min = 8 } = {}) {
  if (!value) return "Le mot de passe est obligatoire.";
  if (value.length < min) return `Le mot de passe doit contenir au moins ${min} caractères.`;
  return "";
}

export function validateRequired(value, label) {
  if (!value?.trim()) return `${label} est obligatoire.`;
  return "";
}

export function validateSummaryText(value) {
  const length = value?.trim().length ?? 0;
  if (length === 0) return "Veuillez saisir un texte à résumer.";
  if (length < SUMMARY_MIN_CHARS) {
    return `Le texte est trop court (minimum ${SUMMARY_MIN_CHARS} caractères).`;
  }
  if (length > SUMMARY_MAX_CHARS) {
    return `Le texte est trop long (maximum ${SUMMARY_MAX_CHARS.toLocaleString("fr-FR")} caractères).`;
  }
  return "";
}

/**
 * Valide un formulaire : `rules` = { champ: () => message }
 * Retourne un objet d'erreurs (vide si valide).
 */
export function validateForm(values, rules) {
  return Object.fromEntries(
    Object.entries(rules)
      .map(([field, rule]) => [field, rule(values[field])])
      .filter(([, message]) => Boolean(message))
  );
}
