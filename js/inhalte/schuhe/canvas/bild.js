// Canvas: hoher roter Stoffschuh mit weißer Kappe und Schnürung
import { circ, INK, schuhLinien, schuhMaske, schuhTeil, schuhVerlauf, stroke } from "../../zeichnen.js";

export default {
  outline: s => [() => s.high(), () => s.sole(0.3, 0.8)],
  draw(s, t, lw) {
    const c = s.c;
    schuhTeil(c, () => s.high(), schuhVerlauf(c, -1.2, 0.4, [[0, "#ff4d5a"], [1, "#d62839"]]), lw);
    schuhMaske(c, () => s.high(), () => {
      schuhTeil(c, () => { c.beginPath(); c.moveTo(1.0, 0.4); c.quadraticCurveTo(1.15, -0.15, 1.6, -0.12); c.quadraticCurveTo(1.95, -0.02, 1.95, 0.4); c.closePath(); }, "#f7f5ef", lw * 0.6);
      // Schnürung parallel zur Vorderkante, Ösenreihe auf beiden Seiten
      const edge = y => y < -0.9 ? 0.06 : 0.1 + (y + 0.9) / 0.45 * 0.22;
      c.strokeStyle = "#f7f5ef"; c.lineWidth = lw * 0.6; c.beginPath();
      for (let k = 0; k < 5; k++) { const y0 = -1.0 + k * 0.12, y1 = y0 + 0.12; c.moveTo(edge(y0) - 0.34, y0); c.lineTo(edge(y1) - 0.12, y1); c.moveTo(edge(y0) - 0.12, y0); c.lineTo(edge(y1) - 0.34, y1); }
      c.stroke();
      c.fillStyle = INK; for (let k = 0; k < 6; k++) { const y = -1.0 + k * 0.12; circ(c, edge(y) - 0.34, y, 0.028); c.fill(); circ(c, edge(y) - 0.12, y, 0.028); c.fill(); }
    });
    s.high(); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.3, 0.8), "#f7f5ef", lw);
    schuhLinien(c, INK, lw * 0.5, [[-1.06, 0.52, 1.86, 0.52]]);
  },
};
