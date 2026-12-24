// Hai: aufgerissenes Maul über die halbe Kugel; Treffer: er schnappt zu und Wasser spritzt, Spur aus Welle und Schaum
import { INK, ballBand, ballBlick, ballPunkte, bei, circ, ell, hash, inside, lin, poly, shape, strich, trefferKranz } from "../../zeichnen.js";

const TROPFEN = c => { c.moveTo(0, -1.2); c.quadraticCurveTo(0.95, 0, 0, 0.9); c.quadraticCurveTo(-0.95, 0, 0, -1.2); };
/** Wie weit das Maul offen ist: schnappt beim Treffer zu und reißt wieder auf, in Ruhe atmet es */
const offen = s => (s.hit < 0.09 ? 1 - s.hit / 0.09 * 0.85 : s.hit < 0.22 ? 0.15 : s.hit < 0.42 ? 0.15 + 0.95 * (s.hit - 0.22) / 0.2 : 1 + 0.06 * Math.sin(s.t * 3));
const zahnreihe = (c, y, hoehe, n, breit, bogen) => {
  c.beginPath();
  for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 2 - 1, b = breit / n, yy = y + bogen * x * x, l = hoehe * (1 - 0.35 * x * x); c.moveTo(x * breit - b, yy); c.lineTo(x * breit, yy + l); c.lineTo(x * breit + b, yy); c.closePath(); }
  c.fillStyle = "#fff"; c.fill(); strich(c, 0.035, INK);
};

export default {
  shade: 0.45,
  draw(c, r, s) {
    const o = offen(s), [lx, ly] = ballBlick(s);
    bei(c, 0, 0, 0.05 * Math.sin(s.t * 1.7), r, () => {
      c.lineJoin = c.lineCap = "round";
      c.fillStyle = lin(c, -1, 0.5, [[0, "#1c3f78"], [0.55, "#3f86c4"], [1, "#6db4e0"]]); c.fillRect(-1.1, -1.1, 2.2, 2.2);
      shape(c, ell(0, 1.02, 1.2, 0.86), "#f1f7ff", null);
      // Kiemen und Nasenlöcher
      c.beginPath(); for (const d of [-1, 1]) for (const k of [0, 1]) { c.moveTo(d * (0.86 - k * 0.12), -0.18); c.quadraticCurveTo(d * (0.8 - k * 0.12), -0.02, d * (0.9 - k * 0.12), 0.12); } strich(c, 0.05, "#173463");
      c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 0.09, -0.27); c.lineTo(d * 0.15, -0.33); } strich(c, 0.07, "#12294f");
      const oben = -0.12 + 0.4 * (1 - o), unten = 0.84 - 0.34 * (1 - o);
      const maul = k => { k.moveTo(-0.78, 0.34); k.quadraticCurveTo(-0.46, oben, 0, oben); k.quadraticCurveTo(0.46, oben, 0.78, 0.34); k.quadraticCurveTo(0.5, unten + 0.06, 0, unten + 0.06); k.quadraticCurveTo(-0.5, unten + 0.06, -0.78, 0.34); k.closePath(); };
      shape(c, maul, "#8f0f2c", INK, 0.15);
      inside(c, maul, () => {
        shape(c, ell(0, 0.5, 0.42, 0.3 * o), "#3a0415", null); shape(c, ell(0, unten - 0.02, 0.4, 0.18 * o), "#ff6f8d", null);
        zahnreihe(c, unten + 0.08, -0.27 * Math.max(0.5, o), 7, 0.74, -0.3); zahnreihe(c, oben - 0.03, 0.34 * Math.max(0.5, o), 7, 0.78, 0.36);
      });
      shape(c, maul, null, INK, 0.075);
      for (const d of [-1, 1]) {
        shape(c, ell(d * 0.47, -0.4, 0.2, 0.18), "#fff", INK, 0.07); circ(c, d * 0.45 + lx * 0.06, -0.38 + ly * 0.04, 0.105); c.fillStyle = INK; c.fill(); circ(c, d * 0.45 + lx * 0.06 - 0.03, -0.42, 0.035); c.fillStyle = "#fff"; c.fill();
        shape(c, poly([[d * 0.16, -0.38], [d * 0.72, -0.72], [d * 0.72, -0.52]].map(([x, y]) => [x, y])), "#1c3f78", INK, 0.05);
      }
      shape(c, ell(-0.3, -0.8, 0.2, 0.06, -0.35), "rgba(255,255,255,.75)", null);
    });
  },
  over(c, r, s) { trefferKranz(c, r, s, 7, () => { shape(c, TROPFEN, "#fff", "#fff", 0.7); shape(c, TROPFEN, "#37b6ff", "#0f5fb0", 0.22); }, { dreh: 0, weit: 0.75 }); },
  trail(c, pts, r) {
    ballBand(c, pts, (u, p) => r * 1.6 * (1 - u) * (0.85 + 0.15 * Math.sin(p.id * 1.3)), (u, p) => `rgba(20,110,220,${0.7 * p.k * (1 - u)})`);
    ballBand(c, pts, u => r * 0.8 * (1 - u), (u, p) => `rgba(110,215,255,${0.85 * p.k * (1 - u)})`);
    ballPunkte(pts, 1, (p, u) => { circ(c, p.x + (hash(p.id * 5) - 0.5) * r * 0.6, p.y + (p.id % 2 ? 1 : -1) * r * 0.75 * (1 - u * 0.5) + u * u * r * 0.6, r * (0.1 + 0.14 * hash(p.id * 7)) * (1 - 0.5 * u)); c.fillStyle = `rgba(255,255,255,${0.95 * p.k * (1 - u)})`; c.fill(); });
  },
};
