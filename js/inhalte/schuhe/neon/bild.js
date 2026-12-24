// Neon: Fußballschuh mit Socke im Verlauf von Pink nach Gelb
import { schuhLinien, schuhMaske, schuhTeil, schuhVerlaufQuer, stroke } from "../../zeichnen.js";

export default {
  outline: s => [() => s.boot(), () => s.sole(0.34, 0.54, -1.05, 1.9), () => s.studs(0.5, [-0.7, -0.2, 0.45, 0.95, 1.45], 0.2), () => { const c = s.c; c.beginPath(); c.moveTo(-0.98, -0.2); c.lineTo(-0.96, -0.98); c.quadraticCurveTo(-0.55, -1.06, -0.14, -0.96); c.lineTo(-0.1, -0.3); c.closePath(); }],
  draw(s, t, lw) {
    const c = s.c;
    schuhTeil(c, () => s.studs(0.5, [-0.7, -0.2, 0.45, 0.95, 1.45], 0.2), "#ffe14d", lw * 0.7);
    const sock = () => { c.beginPath(); c.moveTo(-0.98, -0.2); c.lineTo(-0.96, -0.98); c.quadraticCurveTo(-0.55, -1.06, -0.14, -0.96); c.lineTo(-0.1, -0.3); c.closePath(); };
    schuhTeil(c, sock, "#1d1f2b", lw);
    schuhMaske(c, sock, () => schuhLinien(c, "rgba(255,255,255,.18)", 0.04, [[-0.9, -0.85, -0.2, -0.85], [-0.9, -0.7, -0.2, -0.7], [-0.9, -0.55, -0.2, -0.55]]));
    schuhTeil(c, () => s.boot(), schuhVerlaufQuer(c, -1, 1.9, [[0, "#ff2e88"], [0.55, "#ff7a1a"], [1, "#ffe14d"]]), lw);
    schuhMaske(c, () => s.boot(), () => {
      c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.moveTo(-0.6, 0.38); c.lineTo(0.2, -0.38); c.lineTo(0.42, -0.38); c.lineTo(-0.3, 0.38); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(0.25, 0.38); c.lineTo(0.85, -0.25); c.lineTo(0.97, -0.22); c.lineTo(0.4, 0.38); c.closePath(); c.fill();
    });
    s.boot(); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.34, 0.54, -1.05, 1.9), "#ffe14d", lw);
  },
};
