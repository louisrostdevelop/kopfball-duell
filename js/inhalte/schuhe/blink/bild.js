// Blink: blauer Klettschuh, in der Sohle läuft ein Blinklicht
import { schuhLinien, schuhMaske, schuhTeil, schuhVerlauf, stroke } from "../../zeichnen.js";

export default {
  outline: s => [() => s.low(), () => s.sole(0.3, 0.85)],
  draw(s, t, lw) {
    const c = s.c;
    schuhTeil(c, () => s.low(), schuhVerlauf(c, -0.75, 0.4, [[0, "#5aa9ff"], [1, "#2f6fe0"]]), lw);
    schuhMaske(c, () => s.low(), () => {
      schuhTeil(c, () => { c.beginPath(); c.moveTo(1.05, 0.4); c.quadraticCurveTo(1.2, -0.12, 1.6, -0.1); c.quadraticCurveTo(1.95, 0.0, 1.95, 0.4); c.closePath(); }, "#ff8bd1", lw * 0.6);
    });
    schuhMaske(c, () => s.low(), () => [[-0.15, -0.38, 1.0, -0.12], [0.0, -0.08, 1.15, 0.12]].forEach(([x0, y0, x1, y1]) => {
      schuhTeil(c, () => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1 - 0.03, y1 + 0.17); c.lineTo(x0 - 0.03, y0 + 0.17); c.closePath(); }, "#ffe14d", lw * 0.6);
      schuhLinien(c, "rgba(10,18,48,.25)", 0.025, [[x0 + 0.1, y0 + 0.085, x1 - 0.1, y1 + 0.085]]);
    }));
    s.low(); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.3, 0.85), "#e9eef8", lw);
    const cols = ["#ff3d6e", "#ffe14d", "#3ddc84", "#22d3ee", "#b28cff"];
    cols.forEach((col, k) => {
      const on = t === undefined ? 1 : (Math.floor(t * 8) % 5 === k ? 1 : 0.25), x = -0.86 + k * 0.53;
      c.save(); if (on === 1) { c.shadowColor = col; c.shadowBlur = 8; }
      c.globalAlpha = on; c.fillStyle = col; c.beginPath(); c.roundRect(x, 0.47, 0.34, 0.18, 0.08); c.fill(); c.restore();
    });
  },
};
