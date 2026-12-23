// Klassiker: schlichter weißer Sneaker (Ersatz für unbekannte Schuhe)
import { circ, schuhLinien, schuhMaske, schuhTeil, schuhVerlauf, stroke } from "../../zeichnen.js";

export default {
  outline: s => [() => s.low(), () => s.sole(0.3, 0.85)],
  draw(s, t, lw) {
    const c = s.c;
    schuhTeil(c, () => s.low(), schuhVerlauf(c, -0.75, 0.4, [[0, "#ffffff"], [1, "#e6e9ef"]]), lw);
    schuhMaske(c, () => s.low(), () => {
      schuhTeil(c, () => { c.beginPath(); c.moveTo(-1.1, 0.4); c.lineTo(-1.1, -0.35); c.quadraticCurveTo(-0.6, -0.25, -0.35, 0.4); c.closePath(); }, "#eef0f4", lw * 0.6);
      schuhTeil(c, () => { c.beginPath(); c.moveTo(1.05, 0.4); c.quadraticCurveTo(1.1, -0.18, 1.55, -0.12); c.quadraticCurveTo(1.95, -0.02, 1.95, 0.4); c.closePath(); }, "#eef0f4", lw * 0.6);
      c.setLineDash([0.05, 0.05]); schuhLinien(c, "rgba(10,18,48,.3)", 0.025, [[-0.95, 0.22, 1.7, 0.22]]); c.setLineDash([]);
      c.fillStyle = "rgba(10,18,48,.35)"; [[1.35, 0.02], [1.55, 0.06], [1.45, 0.16], [1.65, 0.2], [1.25, 0.12]].forEach(([x, y]) => { circ(c, x, y, 0.035); c.fill(); });
    });
    schuhMaske(c, () => s.low(), () => schuhLinien(c, "#c9ced8", lw * 0.7, [[0.12, -0.48, 0.3, -0.54], [0.34, -0.38, 0.52, -0.43], [0.56, -0.29, 0.74, -0.33]]));
    s.low(); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.3, 0.85), "#f1ece0", lw);
    schuhLinien(c, "rgba(10,18,48,.35)", lw * 0.45, [[-1.05, 0.58, 1.85, 0.58]]);
  },
};
