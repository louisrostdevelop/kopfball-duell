// Totenkopf: Schädel auf Schwarz, glühende Augen folgen der Flugrichtung; Treffer: Kiefer klappt auf, Knochen fliegen, Spur aus dunklem Rauch
import { ballBand, ballBlick, ballPunkte, bei, box, circ, ell, glow, hash, ovalPfad, poly, shape, trefferKranz, trefferStoss } from "../../zeichnen.js";

const BEIN = "#fff6e0", TIEF = "#120d1c", SCHATTEN = "#cbb9a6";
const knochen = c => { for (const x of [-0.8, 0.8]) for (const y of [-0.32, 0.32]) ovalPfad(c, x, y, 0.42); c.rect(-0.8, -0.3, 1.6, 0.6); };
const schaedel = c => {
  c.moveTo(-0.42, 0.42); c.bezierCurveTo(-0.46, 0.26, -0.8, 0.24, -0.78, -0.16); c.bezierCurveTo(-0.76, -0.6, -0.4, -0.84, 0, -0.84);
  c.bezierCurveTo(0.4, -0.84, 0.76, -0.6, 0.78, -0.16); c.bezierCurveTo(0.8, 0.24, 0.46, 0.26, 0.42, 0.42); c.closePath();
};
const HOEHLE = [[-0.66, -0.3], [-0.14, -0.06], [-0.16, 0.12], [-0.34, 0.22], [-0.6, 0.12]];

export default {
  shade: 0.35,
  draw(c, r, s) {
    const auf = trefferStoss(s), [lx, ly] = ballBlick(s), g = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
    g.addColorStop(0, "#5a1230"); g.addColorStop(1, "#0d0914"); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    bei(c, 0, r * (0.02 - 0.08 * auf), 0.06 * Math.sin(s.t * 2), r, () => {
      c.lineJoin = c.lineCap = "round";
      // Unterkiefer, dahinter der Rachen
      if (auf > 0) shape(c, box(-0.34, 0.36, 0.68, 0.2 + 0.3 * auf, 0.05), "#7a0f22", null);
      bei(c, 0, 0.3 * auf, 0, 1, () => { shape(c, box(-0.4, 0.46, 0.8, 0.34, 0.14), SCHATTEN, TIEF, 0.07); });
      shape(c, schaedel, BEIN, TIEF, 0.07); shape(c, box(-0.4, 0.3, 0.8, 0.26, 0.05), BEIN, null);
      c.beginPath(); for (const x of [-0.2, 0, 0.2]) { c.moveTo(x, 0.34); c.lineTo(x, 0.56); c.moveTo(x, 0.52 + 0.3 * auf); c.lineTo(x, 0.7 + 0.3 * auf); }
      c.moveTo(-0.4, 0.56); c.lineTo(0.4, 0.56); c.strokeStyle = TIEF; c.lineWidth = 0.06; c.stroke();
      shape(c, poly([[0, 0.06], [0.11, 0.26], [-0.11, 0.26]]), TIEF, TIEF, 0.05);
      for (const d of [-1, 1]) {
        shape(c, poly(HOEHLE.map(([x, y]) => [x * d, y])), TIEF, TIEF, 0.09);
        const x = -d * 0.38 + lx * 0.07, y = 0.03 + ly * 0.05; glow(c, x, y, 0.32, "255,40,40", 0.8 + 0.2 * auf);
        circ(c, x, y, 0.105 + 0.05 * auf); c.fillStyle = "#ff3b30"; c.fill(); circ(c, x, y, 0.05); c.fillStyle = "#ffe9b0"; c.fill();
      }
      shape(c, ell(-0.34, -0.58, 0.17, 0.07, -0.55), "#fff", null);
    });
  },
  over(c, r, s) { trefferKranz(c, r, s, 4, () => { shape(c, knochen, "#fff", TIEF, 0.42); shape(c, knochen, BEIN, null); }, { gross: 0.22, weit: 0.7 }); },
  trail(c, pts, r) {
    ballPunkte(pts, 2, (p, u) => glow(c, p.x + (hash(p.id * 3) - 0.5) * r * 0.7, p.y - u * r * 0.6, r * (0.9 + 0.7 * u), "14,6,22", 0.9 * p.k * (1 - u)));
    ballBand(c, pts, u => r * 0.95 * (1 - u), (u, p) => `rgba(190,14,40,${0.75 * p.k * (1 - u)})`);
    ballBand(c, pts, u => r * 0.3 * (1 - u), (u, p) => `rgba(255,214,150,${0.95 * p.k * (1 - u)})`);
  },
};
