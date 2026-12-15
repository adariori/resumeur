import { Link } from "react-router-dom";
import AmbientBackground from "../components/AmbientBackground";
import Button from "../components/Button";
import Icon from "../components/Icon";

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <AmbientBackground />
      <div className="animate-scale-in space-y-4">
        <p className="font-display text-7xl font-semibold tracking-tight text-accent sm:text-8xl">404</p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Cette page n'existe pas</h1>
        <p className="mx-auto max-w-sm text-sm leading-6 text-muted">
          Le lien est peut-être cassé ou la page a été déplacée.
        </p>
        <div className="pt-4">
          <Link to="/">
            <Button>
              <Icon name="arrowLeft" />
              Retour à l'accueil
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
