import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ClosingSection from "./ClosingSection";
import Icon from "./Icon";
import Logo from "./Logo";
import { cn } from "../utils/cn";

const navItems = [
  { to: "/", label: "Résumer", icon: "sparkles", end: true },
  { to: "/history", label: "Historique", icon: "history" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const initial = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    cn(
      "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-all duration-300",
      isActive
        ? "bg-surface text-ink shadow-soft ring-1 ring-line"
        : "text-muted hover:text-ink"
    );

  return (
    <div className="relative flex min-h-screen flex-col">


      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 rounded-full bg-ink/[0.04] p-1 md:flex" aria-label="Navigation principale">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                <Icon name={item.icon} className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                {initial}
              </span>
              <span className="max-w-[160px] truncate text-sm text-muted" title={user?.email}>
                {user?.name ?? user?.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Se déconnecter"
              className="rounded-full p-2 text-muted transition hover:bg-ink/5 hover:text-ink disabled:opacity-50"
            >
              <Icon name="logout" className="h-[18px] w-[18px]" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="rounded-xl border border-line bg-surface p-2 text-ink shadow-soft md:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} className="h-5 w-5" />
          </button>
        </div>

        {menuOpen && (
          <nav
            id="mobile-menu"
            className="animate-fade-up border-t border-line bg-paper/95 px-4 py-4 backdrop-blur-xl md:hidden"
            aria-label="Navigation mobile"
          >
            <div className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition",
                      isActive ? "bg-surface text-ink shadow-soft ring-1 ring-line" : "text-muted hover:bg-ink/5"
                    )
                  }
                >
                  <Icon name={item.icon} />
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-2 flex items-center justify-between border-t border-line pt-3">
                <span className="truncate text-sm text-muted">{user?.email}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-danger hover:bg-danger-soft disabled:opacity-50"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Se déconnecter
                </button>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* La clé force l'animation d'entrée à chaque changement de page */}
        <div key={location.pathname} className="animate-fade-up">
          <Outlet />
        </div>
      </main>

      <ClosingSection />
    </div>
  );
}
