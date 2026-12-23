// Wasserball: bunte Bahnen wirbeln um die Drehachse; Spur aus Wassertropfen
import { ballDeckkraft, ballGlanz, ballPunkte, circ, KUGEL_LICHT, kugelBild, kugelUmkehr, TAU, hash } from "../../zeichnen.js";

const BEACH = [[255, 61, 110], [255, 255, 255], [255, 212, 59], [255, 255, 255], [34, 168, 238], [255, 255, 255]];

export default {
  wobble: true, shade: false,
  draw(c, r, s) {
    const B = kugelUmkehr(s.a, 0.7);
    kugelBild(c, r, (x, y, z) => {
      const b = B(x, y, z), lam = Math.max(0, x * KUGEL_LICHT[0] + y * KUGEL_LICHT[1] + z * KUGEL_LICHT[2]);
      // Bahnen laufen um die Drehachse, so wirbeln beim Rollen alle Farben durchs Bild
      let col = Math.abs(b[2]) > 0.93 ? [255, 255, 255] : BEACH[Math.floor(((Math.atan2(b[1], b[0]) / TAU) + 1) * 6) % 6];
      if (b[2] > 0.985) col = [225, 228, 236];
      const k = 0.45 + 0.6 * lam;
      return [Math.min(255, col[0] * k), Math.min(255, col[1] * k), Math.min(255, col[2] * k)];
    });
    ballGlanz(c, r, 0.95);
    c.beginPath(); c.arc(0, 0, r * 0.82, 0.3, 1.2); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = r * 0.06; c.lineCap = "round"; c.stroke();
  },
  trail(c, pts, r) {
    ballPunkte(pts, 2, (p, u) => {
      const z = r * (0.1 + hash(p.id) * 0.1) * (1 - u * 0.4), x = p.x + (hash(p.id * 3) - 0.5) * r * 1.1, y = p.y + (hash(p.id * 5) - 0.5) * r * 0.8 + u * u * r * 2;
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u));
      c.beginPath(); c.moveTo(x, y - z * 1.8); c.quadraticCurveTo(x + z, y, x, y + z); c.quadraticCurveTo(x - z, y, x, y - z * 1.8); c.fillStyle = "#7fd6ff"; c.fill();
      circ(c, x - z * 0.3, y, z * 0.25); c.fillStyle = "#fff"; c.fill();
    });
    c.globalAlpha = ballDeckkraft;
  },
};
