import { useCallback, useRef } from "react";

/**
 * Effet 3D : incline la carte selon la position du pointeur.
 * Les valeurs sont écrites directement en CSS (variables --rx, --ry, --gx, --gy)
 * pour éviter les re-rendus React pendant le mouvement.
 * Désactivé sur écran tactile.
 */
export function useTilt({ max = 5 } = {}) {
  const ref = useRef(null);

  const onPointerMove = useCallback(
    (event) => {
      if (event.pointerType === "touch") return;
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      el.style.setProperty("--ry", `${(x - 0.5) * max * 2}deg`);
      el.style.setProperty("--rx", `${(0.5 - y) * max * 2}deg`);
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
    },
    [max]
  );

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }, []);

  return { ref, handlers: { onPointerMove, onPointerLeave } };
}
