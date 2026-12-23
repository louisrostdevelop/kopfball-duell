// Zehen: Zehenschuh mit einzeln sichtbaren Zehen
import { schuhLinien, schuhMaske, schuhTeil, schuhVerlauf, stroke } from "../../zeichnen.js";

function zehenForm(c) {
  c.beginPath(); c.moveTo(-1.0, 0.4); c.lineTo(-1.02, -0.3); c.quadraticCurveTo(-0.96, -0.6, -0.6, -0.56); c.quadraticCurveTo(-0.2, -0.4, 0.1, -0.48);
  c.quadraticCurveTo(0.6, -0.42, 0.95, -0.3);
  // Zehen als Buckel, der große Zeh vorn ist der höchste
  [[0.95, -0.3, 1.13, -0.2, 0.1], [1.13, -0.2, 1.32, -0.16, 0.12], [1.32, -0.16, 1.52, -0.14, 0.14], [1.52, -0.14, 1.72, -0.16, 0.2]].forEach(([a, b, x, y, h]) => c.quadraticCurveTo((a + x) / 2, Math.min(b, y) - h, x, y));
  c.quadraticCurveTo(1.98, -0.16, 1.9, 0.4); c.closePath();
}

export default {
  outline: s => [() => s.sole(0.34, 0.6, -1.06, 1.95), () => zehenForm(s.c)],
  draw(s, t, lw) {
    const c = s.c, foot = () => zehenForm(c);
    schuhTeil(c, foot, schuhVerlauf(c, -0.6, 0.4, [[0, "#5a6175"], [1, "#373c4d"]]), lw);
    schuhMaske(c, foot, () => {
      schuhLinien(c, "rgba(10,18,48,.6)", 0.035, [[1.13, -0.18, 1.1, 0.35], [1.32, -0.14, 1.3, 0.35], [1.52, -0.12, 1.5, 0.35], [1.7, -0.14, 1.68, 0.35]]);
      c.fillStyle = "#3ddc84"; c.beginPath(); c.moveTo(-1.1, -0.1); c.quadraticCurveTo(-0.3, -0.25, 0.6, 0.05); c.lineTo(0.6, 0.16); c.quadraticCurveTo(-0.3, -0.1, -1.1, 0.05); c.closePath(); c.fill();
    });
    foot(); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.34, 0.6, -1.06, 1.95), "#3ddc84", lw);
  },
};
