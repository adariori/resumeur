/**
 * Mode démo : contourne la connexion pour visualiser le site.
 * Activé avec VITE_SKIP_AUTH=true dans le fichier .env (puis relancer npm run dev ou npm run build).
 * Mettre VITE_SKIP_AUTH=false (ou supprimer la ligne) pour rétablir la connexion obligatoire.
 */
export const SKIP_AUTH = import.meta.env.VITE_SKIP_AUTH === "true";

export const DEMO_USER = {
  id: 0,
  name: "Visiteur",
  email: "demo@resumeia.local",
};
