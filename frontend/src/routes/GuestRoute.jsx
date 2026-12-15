import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { SKIP_AUTH } from "../config/authBypass";

/**
 * Réservé aux visiteurs : un utilisateur connecté est redirigé vers l'accueil.
 * En mode démo, la page de connexion est court-circuitée vers l'accueil.
 */
export default function GuestRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (SKIP_AUTH || isAuthenticated) {
    const from = location.state?.from?.pathname ?? "/";
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}
