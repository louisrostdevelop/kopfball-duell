// Aura: schwebt mit Sonnenbrille im goldenen Leuchten, Sterne kreisen
import { COL, INK, TAU, sonnenbrille, starPath } from "../../zeichnen.js";

export default (_c, p, r, k, e, t) => ({
  dy: -(10 + Math.sin(k * 4) * 3) * e,
  back: c => {
    c.globalCompositeOperation = "lighter";
    const rr = r * (1.9 + Math.sin(t * 6) * 0.1), y = p.y - 10 * e;
    const g = c.createRadialGradient(p.x, y, r * 0.6, p.x, y, rr);
    g.addColorStop(0, `rgba(255,216,74,${0.8 * e})`); g.addColorStop(1, "rgba(255,216,74,0)");
    c.fillStyle = g; c.beginPath(); c.arc(p.x, y, rr, 0, TAU); c.fill();
    c.globalCompositeOperation = "source-over";
  },
  face: c => sonnenbrille(c, p.x, p.y, r, p.dir),
  front: c => {
    for (let j = 0; j < 5; j++) {
      const a = t * 2 + j * TAU / 5, d = r * 1.45;
      starPath(c, p.x + Math.cos(a) * d, p.y - 10 * e + Math.sin(a) * d * 0.8, 6 + 2 * Math.sin(t * 8 + j), a);
      c.globalAlpha = e; c.fillStyle = COL.gold; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1;
    }
  },
});
