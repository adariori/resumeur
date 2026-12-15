import { useEffect, useRef } from "react";

/* Couleurs du champ : orange profond en haut, pêche pâle en bas */
const C0 = [226, 106, 24];
const C1 = [248, 150, 64];
const C2 = [255, 214, 170];

const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));

/* Hachage stable par cellule : une valeur pseudo-aléatoire fixe par point */
const hash = (i, j) => {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return h - Math.floor(h);
};

/**
 * Champ de points ambrés animé (canvas 2D).
 * Chaque point gonfle et se contracte à son rythme ; les points proches
 * du curseur grossissent. Clairsemé et irrégulier en haut, dense et pâle en bas.
 */
export default function HalftoneField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let step = 0;
    let cols = 0;
    let rows = 0;
    let seed = [];
    let mx = -9999;
    let my = -9999;
    let tmx = -9999;
    let tmy = -9999;
    let raf = 0;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      step = Math.max(14, Math.min(W / 1600, H / 940) * 20.5);
      cols = Math.ceil(W / step) + 1;
      rows = Math.ceil(H / step) + 1;

      seed = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          seed.push([hash(i, j), hash(i + 71, j + 13), hash(i + 9, j + 97)]);
        }
      }
    }

    function onMove(e) {
      const r = cv.getBoundingClientRect();
      tmx = e.clientX - r.left;
      tmy = e.clientY - r.top;
    }

    function onLeave() {
      tmx = -9999;
      tmy = -9999;
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      mx += (tmx - mx) * 0.12;
      my += (tmy - my) * 0.12;

      const top = H * 0.1;
      const full = H * 0.36;
      const R = step * 0.37;

      for (let j = 0; j < rows; j++) {
        const y = j * step + step * 0.5;
        if (y < top - step * 2) continue;

        const v = Math.min(1, Math.max(0, (y - top) / (full - top)));
        const col =
          v < 0.55
            ? mix(C0, C1, v / 0.55)
            : mix(C1, C2, ((v - 0.55) / 0.45) * 0.85 + Math.max(0, (y - H * 0.9) / (H * 0.1)) * 0.15);
        ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;

        for (let i = 0; i < cols; i++) {
          const x = i * step + step * 0.5;
          const [a, b, c] = seed[j * cols + i];

          const wave = calm
            ? 0.7
            : 0.5 + 0.5 * Math.sin(t * (1.6 + b * 2.6) + a * 6.283 + Math.sin(t * 0.7 + i * 0.21 + j * 0.13) * 1.4);

          const keep = Math.min(1, v * 1.6 + 0.12) - a * 0.6;
          if (keep <= 0 && c > 0.08) continue;

          let s = (0.42 + 0.58 * Math.pow(wave, 1.3)) * Math.min(1, 0.5 + v * 0.6) * (keep > 0 ? 1 : 0.8);

          const dx = x - mx;
          const dy = y - my;
          const d2 = dx * dx + dy * dy;
          const hov = Math.exp(-d2 / (step * step * 22));
          s = Math.min(1.05, s + hov * 0.7);

          const r = R * s;
          if (r < 0.6) continue;

          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.2832);
          ctx.fill();
        }
      }
    }

    function loop(ms) {
      draw(ms / 1000);
      raf = requestAnimationFrame(loop);
    }

    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("mouseout", (e) => {
      if (!e.relatedTarget) onLeave();
    });
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="cl-dots" aria-hidden="true" />;
}
