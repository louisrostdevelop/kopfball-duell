// Klassik: schwarz-weißer Fußball, der räumlich rollt; Spur aus drei feinen Linien (Ersatz für unbekannte Bälle)
import { ballLinien, clamp, flaechenPfad, FUSSBALL, kugelDrehung, mischeRgb } from "../../zeichnen.js";

export default {
  draw(c, r, s) {
    const R = kugelDrehung(s.a);
    FUSSBALL.forEach(f => {
      const z = R(f.c)[2]; if (z < -0.3) return;
      flaechenPfad(c, f, R, r);
      c.fillStyle = f.pent ? mischeRgb([10, 12, 20], [44, 48, 64], clamp(z, 0, 1)) : mischeRgb([196, 200, 212], [255, 255, 255], clamp(0.3 + z * 0.7, 0, 1));
      c.fill();
    });
    c.strokeStyle = "#8d93a3"; c.lineWidth = r * 0.03; c.lineJoin = "round";
    FUSSBALL.forEach(f => { if (!f.pent && R(f.c)[2] > -0.3) { flaechenPfad(c, f, R, r); c.stroke(); } });
  },
  trail(c, pts, r) {
    ballLinien(c, pts, r, [-0.55, 0, 0.55], (u, p, j) => `rgba(255,255,255,${(j === 1 ? 0.55 : 0.35) * p.k * (1 - u)})`, (u, p, j) => r * (j === 1 ? 0.07 : 0.045) * (1 - u * 0.5));
  },
};
