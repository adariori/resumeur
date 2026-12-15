import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { SKIP_AUTH } from "../config/authBypass";
import Spinner from "../components/Spinner";

/**
 * Protège les pages nécessitant une session active.
 * Redirige vers /login en conservant la page demandée.
 * En mode démo (VITE_SKIP_AUTH=true), laisse passer sans connexion.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (SKIP_AUTH) {
    return <Outlet />;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-accent">
        <Spinner className="h-8 w-8" label="Vérification de la session…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
