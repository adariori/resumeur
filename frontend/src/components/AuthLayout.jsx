import { Link } from "react-router-dom";
import AmbientBackground from "./AmbientBackground";
import Logo from "./Logo";
import { useTilt } from "../hooks/useTilt";

export default function AuthLayout({ title, subtitle, children, footer }) {
  const tilt = useTilt({ max: 3 });

  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackground />

      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-[420px] animate-scale-in">
          <Link to="/" className="mb-8 flex justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Logo size={44} />
          </Link>

          <div ref={tilt.ref} {...tilt.handlers} className="tilt-card surface p-7 sm:p-9">
            <div className="mb-7 space-y-2 text-center">
              <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-tight text-ink">{title}</h1>
              {subtitle && <p className="text-sm leading-6 text-muted">{subtitle}</p>}
            </div>
            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
