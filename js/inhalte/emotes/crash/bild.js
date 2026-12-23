// Crash out: der Kopf zittert, läuft rot an und dampft
import { INK, TAU } from "../../zeichnen.js";

export default (_c, p, r, k, e) => ({
  dx: Math.sin(k * 38) * 3 * e, rot: Math.sin(k * 31) * 0.05 * e,
  face: c => { c.globalAlpha = 0.35 * e; c.fillStyle = "#ff3b30"; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); c.globalAlpha = 1; },
  front: c => {
    for (let j = 0; j < 3; j++) {
      const ph = (k * 1.6 + j / 3) % 1;
      c.globalAlpha = (1 - ph) * e * 0.85; c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.arc(p.x + (j - 1) * r * 0.55 + Math.sin(ph * 8) * 4, p.y - r - ph * 42, 5 + ph * 9, 0, TAU); c.fill(); c.stroke();
    }
    c.globalAlpha = 1;
  },
});
