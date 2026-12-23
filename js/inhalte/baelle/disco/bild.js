// Disco: Spiegelkugel mit farbigen Reflexen und Glanzpunkt; Spur aus Lichtpunkten
import { ballDeckkraft, ballFunke, ballPunkte, circ, clamp, dot3, KUGEL_LICHT, kugelDrehung, kugelPunkt, nrm3, TAU, hash } from "../../zeichnen.js";

const TILES = (() => {
  const out = [], B = 12;
  for (let j = 0; j < B; j++) {
    const a0 = -Math.PI / 2 + j * Math.PI / B, a1 = a0 + Math.PI / B, n = Math.max(6, Math.round(26 * Math.cos((a0 + a1) / 2)));
    for (let i = 0; i < n; i++) {
      const l0 = i / n * TAU, l1 = (i + 1) / n * TAU, P = (la, lo) => [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
      out.push({ pts: [P(a0, l0), P(a0, l1), P(a1, l1), P(a1, l0)], c: P((a0 + a1) / 2, (l0 + l1) / 2), id: out.length });
    }
  }
  return out;
})();
let discoGlint = null; // Glanzpunkt von draw an over, nicht im Ballzustand speichern

export default {
  shade: 0.5,
  draw(c, r, s) {
    const R = kugelDrehung(s.a + s.t * 0.5, 0.35), L2 = nrm3([Math.cos(s.t * 1.4) * 0.8, 0.25, 0.6]), hue = (s.t * 70) % 360;
    c.fillStyle = "#1c1e28"; c.fillRect(-r, -r, 2 * r, 2 * r);
    let best = null, bestS = 0.5;
    TILES.forEach(tl => {
      const n = R(tl.c); if (n[2] < 0.02) return;
      const rf = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1], s1 = Math.pow(Math.max(0, dot3(rf, KUGEL_LICHT)), 24), s2 = Math.pow(Math.max(0, dot3(rf, L2)), 10);
      const base = 0.28 + 0.38 * n[2] + 0.18 * hash(tl.id * 1.7);
      c.beginPath(); tl.pts.forEach((p, k) => { const [x, y] = kugelPunkt(R(p), r * 0.985); if (k) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath();
      const v = Math.round(clamp((base + s1) * 255, 0, 255));
      c.fillStyle = hash(tl.id * 4.1) > 0.82 ? `hsl(${(hue + tl.id * 23) % 360},90%,${Math.round(45 + 30 * base)}%)` : `rgb(${v},${v},${Math.min(255, v + 12)})`;
      c.fill();
      if (s2 > 0.05) { c.globalAlpha = ballDeckkraft * (s2); c.fillStyle = `hsl(${hue},100%,65%)`; c.fill(); c.globalAlpha = ballDeckkraft; }
      c.strokeStyle = "rgba(20,22,32,.55)"; c.lineWidth = r * 0.018; c.stroke();
      if (s1 > bestS) { bestS = s1; best = kugelPunkt(R(tl.c), r); }
    });
    discoGlint = best ? [best[0], best[1], bestS] : null;
  },
  over(c, r, s) {
    if (!discoGlint) return;
    const [x, y, k] = discoGlint, z = r * 0.55 * k * (0.75 + 0.25 * Math.sin(s.t * 9));
    c.globalAlpha = ballDeckkraft * (0.6); ballFunke(c, x, y, z * 1.3, "#ffe6ff"); c.globalAlpha = ballDeckkraft; ballFunke(c, x, y, z * 0.9);
  },
  trail(c, pts, r, t) {
    ballPunkte(pts, 1, (p, u) => {
      const x = p.x + (hash(p.id * 3) - 0.5) * r * 2, y = p.y + (hash(p.id * 5) - 0.5) * r * 2, z = r * (0.08 + 0.1 * hash(p.id * 7));
      const g = c.createRadialGradient(x, y, 0, x, y, z * 2); const h = (p.id * 47 + t * 90) % 360;
      g.addColorStop(0, `hsla(${h},100%,75%,${p.k * (1 - u)})`); g.addColorStop(1, `hsla(${h},100%,60%,0)`);
      c.fillStyle = g; circ(c, x, y, z * 2); c.fill();
    });
  },
};
