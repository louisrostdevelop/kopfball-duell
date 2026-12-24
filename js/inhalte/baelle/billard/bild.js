// Schwarze Acht: polierte Billardkugel; Treffer: Stoßring und Kreidestaub, Spur aus blauer Kreide
import { INK, ballBand, ballDeckkraft, ballGlanz, ballPunkte, circ, ell, hash, shape, star, strich, trefferKranz } from "../../zeichnen.js";

const STERN = star(0, 0, 0.45, 1.15, 4);

export default {
  shade: 0.5,
  draw(c, r, s) {
    const g = c.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r); g.addColorStop(0, "#4a4f63"); g.addColorStop(0.45, "#14151d"); g.addColorStop(1, "#030308");
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.scale(r, r); c.rotate(s.a);
    shape(c, ell(0.04, 0.06, 0.6, 0.6), "#fffdf4", "#c9c4b4", 0.05);
    c.beginPath(); c.ellipse(0.04, -0.13, 0.16, 0.145, 0, 0, Math.PI * 2); strich(c, 0.13, "#0c0d13"); c.beginPath(); c.ellipse(0.04, 0.24, 0.2, 0.18, 0, 0, Math.PI * 2); strich(c, 0.14, "#0c0d13");
    c.restore();
    c.beginPath(); c.arc(0, 0, r * 0.84, 0.3, 1.25); c.lineCap = "round"; strich(c, r * 0.06, "rgba(150,190,255,.55)"); ballGlanz(c, r * 1.12, 0.95);
  },
  over(c, r, s) {
    if (s.hit >= 0 && s.hit < 0.35) { const u = s.hit / 0.35; c.globalAlpha = ballDeckkraft * (1 - u); circ(c, 0, 0, r * (1.15 + 0.6 * u)); strich(c, r * 0.16 * (1 - u), "#fff"); c.globalAlpha = ballDeckkraft; }
    trefferKranz(c, r, s, 5, i => { shape(c, STERN, i % 2 ? "#fff" : "#3aa0ff", INK, 0.3); }, { weit: 0.75, gross: 0.24 });
  },
  trail(c, pts, r) {
    ballBand(c, pts, u => r * 1.1 * (1 - u), (u, p) => `rgba(14,16,26,${0.8 * p.k * (1 - u)})`);
    ballPunkte(pts, 1, (p, u) => { circ(c, p.x + (hash(p.id * 3) - 0.5) * r * 1.5, p.y + (hash(p.id * 5) - 0.5) * r * 1.5 + u * r * 0.4, r * (0.14 + 0.2 * hash(p.id * 7)) * (1 + u * 0.6)); c.fillStyle = `rgba(${p.id % 3 ? "58,160,255" : "214,236,255"},${0.85 * p.k * (1 - u)})`; c.fill(); });
  },
};
