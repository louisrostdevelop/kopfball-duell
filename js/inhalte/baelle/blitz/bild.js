// Blitzkugel: gelber Blitz auf Nachtblau, am Rand knistert Strom; Treffer: Blitze schlagen heraus, Spur aus gezackten Strahlen
import { INK, ballBand, bei, clamp, hash, poly, shape, strich, trefferKranz, trefferStoss } from "../../zeichnen.js";

const BLITZ = poly([[0.2, -0.86], [-0.52, 0.1], [-0.1, 0.1], [-0.24, 0.86], [0.54, -0.2], [0.1, -0.2]]), KLEIN = poly([[0.3, -1.3], [-0.6, 0.2], [-0.05, 0.2], [-0.3, 1.3], [0.6, -0.3], [0.05, -0.3]]);

export default {
  shade: 0.4,
  draw(c, r, s) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r), auf = trefferStoss(s);
    g.addColorStop(0, "#5a6bff"); g.addColorStop(0.55, "#2623a8"); g.addColorStop(1, "#0b0a45"); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    bei(c, 0, 0, s.a, r, () => {
      c.lineJoin = c.lineCap = "round";
      // Strom vom Blitz zum Rand: jede Ader springt nacheinander um, damit nichts flackert
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const n = Math.floor(s.t * 3 + i / 6), w = i / 6 * Math.PI * 2 + hash(n * 3.1 + i) * 0.7; c.moveTo(Math.cos(w) * 0.3, Math.sin(w) * 0.3);
        for (let k = 1; k <= 4; k++) { const d = 0.3 + k * 0.18, q = w + (hash(n * 7.7 + i * 13 + k) - 0.5) * 0.7; c.lineTo(Math.cos(q) * d, Math.sin(q) * d); }
      }
      strich(c, 0.13, "rgba(70,190,255,.4)"); strich(c, 0.045, "#b9f3ff");
      bei(c, 0, 0, 0, 1 + 0.12 * auf, () => { shape(c, BLITZ, INK, INK, 0.2); shape(c, BLITZ, auf > 0.5 ? "#fff6a8" : "#ffdc1f", null); shape(c, poly([[0.2, -0.86], [-0.52, 0.1], [-0.3, 0.1], [0.12, -0.5]]), "#fff9c4", null); });
    });
  },
  over(c, r, s) { trefferKranz(c, r, s, 6, i => { shape(c, KLEIN, "#fff", "#fff", 0.8); shape(c, KLEIN, i % 2 ? "#ffdc1f" : "#3fd0ff", INK, 0.26); }, { dreh: 0, weit: 0.7, gross: 0.24 }); },
  trail(c, pts, r) {
    ballBand(c, pts, u => r * 1.3 * (1 - u), (u, p) => `rgba(64,80,255,${0.45 * p.k * (1 - u)})`);
    for (const [seite, farbe] of [[1, "#3fd0ff"], [-1, "#ffdc1f"]]) for (const [dick, f] of [[0.3, INK], [0.17, farbe]]) {
      c.lineJoin = c.lineCap = "round"; c.beginPath(); let an = false;
      pts.forEach((p, i) => { if (p.id % 2 || p.age > 0.36 || p.k < 0.05) return; const q = pts[Math.min(pts.length - 1, i + 1)], w = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, d = r * 0.55 * seite * (p.id % 4 ? 1 : -0.3) * clamp(p.age * 12, 0, 1); if (an) c.lineTo(p.x + Math.cos(w) * d, p.y + Math.sin(w) * d); else { c.moveTo(p.x, p.y); an = true; } });
      strich(c, r * dick * (pts[0]?.k ?? 0), f);
    }
  },
};
