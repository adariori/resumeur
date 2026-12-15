import AppRoutes from "./routes/AppRoutes.jsx";

/**
 * Point d'entrée de l'application : délègue le routage (React Router)
 * et le contexte d'authentification à AppRoutes.
 */
export default function App() {
  return <AppRoutes />;
}
