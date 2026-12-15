import { useEffect, useState } from "react";

const STEPS = ["Lecture du texte", "Repérage des idées clés", "Rédaction du résumé"];

/* Loader pendant la génération IA : anneaux 3D en orbite + étapes qui défilent */
export default function AnalyzingLoader() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="surface animate-scale-in flex flex-col items-center gap-6 px-6 py-12 text-center"
    >
      <div className="orbit-stage" aria-hidden="true">
        <span className="orbit-ring orbit-ring-1" />
        <span className="orbit-ring orbit-ring-2" />
        <span className="orbit-core" />
      </div>

      <div className="space-y-2">
        <p className="font-display text-xl font-semibold tracking-tight text-ink">L'IA analyse votre texte</p>
        <p key={step} className="animate-fade-up text-sm text-muted">
          {STEPS[step]}…
        </p>
      </div>

      <div className="skeleton h-1 w-full max-w-[220px] rounded-full" />
      <span className="sr-only">Analyse en cours, veuillez patienter.</span>
    </div>
  );
}
