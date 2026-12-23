// Leder: alter Lederball mit Nähten und Schnürung; Spur aus Staubwolken
import { ballDeckkraft, ballPunkte, circ, clamp, cross3, flaechenPfad, FUSSBALL, kugelDrehung, kugelPunkt, lerp3, mischeRgb, nrm3, hash } from "../../zeichnen.js";

const LACE = FUSSBALL.filter(f => !f.pent).reduce((p, q) => (q.c[2] > p.c[2] ? q : p)); // Sechseck nahe der Drehachse: fast immer sichtbar

export default {
  draw(c, r, s) {
    const R = kugelDrehung(s.a);
    FUSSBALL.forEach(f => {
      const z = R(f.c)[2]; if (z < -0.3) return;
      const h = hash(f.id * 3.7), k = clamp(0.35 + z * 0.65, 0, 1);
      flaechenPfad(c, f, R, r); c.fillStyle = mischeRgb([70, 36, 14], [170 + 40 * h, 100 + 28 * h, 46 + 18 * h], k); c.fill();
    });
    c.lineJoin = "round";
    FUSSBALL.forEach(f => { if (!f.pent && R(f.c)[2] > -0.3) { flaechenPfad(c, f, R, r); c.strokeStyle = "#3b1d08"; c.lineWidth = r * 0.06; c.stroke(); } });
    c.setLineDash([r * 0.05, r * 0.05]);
    FUSSBALL.forEach(f => { if (!f.pent && R(f.c)[2] > 0) { flaechenPfad(c, f, R, r); c.strokeStyle = "rgba(243,225,192,.75)"; c.lineWidth = r * 0.02; c.stroke(); } });
    c.setLineDash([]);
    // Schnürung auf einem Sechseck
    const f = LACE, cz = R(f.c)[2];
    if (cz > 0.15) {
      const u = nrm3(lerp3(f.pts[0], f.pts[1], 0.5)), dir = nrm3([u[0] - f.c[0], u[1] - f.c[1], u[2] - f.c[2]]), side = cross3(f.c, dir);
      const P = (a, b) => kugelPunkt(R(nrm3([f.c[0] + dir[0] * a + side[0] * b, f.c[1] + dir[1] * a + side[1] * b, f.c[2] + dir[2] * a + side[2] * b])), r);
      c.globalAlpha = ballDeckkraft * (clamp(cz * 2, 0, 1));
      let [x0, y0] = P(-0.2, 0), [x1, y1] = P(0.2, 0);
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = "#2a1305"; c.lineWidth = r * 0.07; c.stroke();
      c.strokeStyle = "#f3e1c0"; c.lineWidth = r * 0.03; c.lineCap = "round";
      for (let k = -2; k <= 2; k++) { [x0, y0] = P(k * 0.08, -0.07); [x1, y1] = P(k * 0.08 + 0.04, 0.07); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
      c.globalAlpha = ballDeckkraft;
    }
  },
  trail(c, pts, r) {
    ballPunkte(pts, 2, (p, u) => {
      const x = p.x + (hash(p.id * 3) - 0.5) * r * 0.8, y = p.y + r * 0.2 + u * r * 0.5, z = r * (0.35 + u * 1.0);
      const g = c.createRadialGradient(x, y, 0, x, y, z); g.addColorStop(0, `rgba(210,172,120,${0.6 * p.k * (1 - u)})`); g.addColorStop(1, "rgba(196,160,112,0)");
      c.fillStyle = g; circ(c, x, y, z); c.fill();
    });
  },
};
