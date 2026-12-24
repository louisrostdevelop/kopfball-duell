// Stollen: schwarzer Fußballschuh mit Stollen
import { schuhLinien, schuhMaske, schuhTeil, schuhVerlauf, stroke } from "../../zeichnen.js";

export default {
  outline: s => [() => s.boot(), () => s.sole(0.34, 0.54, -1.05, 1.9), () => s.studs(0.5, [-0.75, -0.25, 0.55, 1.05, 1.5], 0.22)],
  draw(s, t, lw) {
    const c = s.c;
    schuhTeil(c, () => s.studs(0.5, [-0.75, -0.25, 0.55, 1.05, 1.5], 0.22), "#d9dde6", lw * 0.7);
    schuhTeil(c, () => s.boot(), schuhVerlauf(c, -0.55, 0.4, [[0, "#3a3f52"], [1, "#14161f"]]), lw);
    schuhMaske(c, () => s.boot(), () => {
      c.strokeStyle = "#f7f5ef"; c.lineWidth = 0.09; c.beginPath(); c.moveTo(-0.55, 0.38); c.quadraticCurveTo(-0.1, -0.1, 0.55, -0.32); c.stroke();
      c.setLineDash([0.06, 0.06]); schuhLinien(c, "rgba(255,255,255,.45)", 0.025, [[-0.95, 0.2, 1.7, 0.2]]); c.setLineDash([]);
    });
    schuhMaske(c, () => s.boot(), () => {
      schuhTeil(c, () => { c.beginPath(); c.moveTo(-0.15, -0.6); c.lineTo(0.85, -0.6); c.lineTo(0.85, -0.2); c.quadraticCurveTo(0.35, -0.28, -0.08, -0.16); c.closePath(); }, "#2b2f3d", lw * 0.6);
      schuhLinien(c, "#f7f5ef", lw * 0.55, [[0.05, -0.3, 0.6, -0.31]]);
    });
    s.boot(); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.34, 0.54, -1.05, 1.9), "#2b2f3d", lw);
  },
};
