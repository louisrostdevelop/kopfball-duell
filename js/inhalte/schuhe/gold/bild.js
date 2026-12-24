// Gold: goldener Fußballschuh, auf dem Funken blitzen
import { schuhMaske, schuhTeil, schuhVerlauf, stroke } from "../../zeichnen.js";

export default {
  outline: s => [() => s.boot(), () => s.sole(0.34, 0.54, -1.05, 1.9), () => s.studs(0.5, [-0.75, -0.25, 0.55, 1.05, 1.5], 0.22)],
  draw(s, t, lw) {
    const c = s.c, gold = schuhVerlauf(c, -0.55, 0.5, [[0, "#fff6b0"], [0.45, "#ffd23f"], [1, "#c98a00"]]);
    schuhTeil(c, () => s.studs(0.5, [-0.75, -0.25, 0.55, 1.05, 1.5], 0.22), "#ffd23f", lw * 0.7);
    schuhTeil(c, () => s.boot(), gold, lw);
    schuhMaske(c, () => s.boot(), () => {
      c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 0.08; c.beginPath(); c.moveTo(-0.8, -0.32); c.quadraticCurveTo(0.3, -0.42, 1.2, -0.12); c.stroke();
      c.strokeStyle = "rgba(160,100,0,.5)"; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.5, 0.36); c.quadraticCurveTo(0.0, -0.1, 0.6, -0.3); c.stroke();
    });
    s.boot(); stroke(c, lw);
    schuhTeil(c, () => s.sole(0.34, 0.54, -1.05, 1.9), "#c98a00", lw);
    const tw = t === undefined ? 1 : Math.max(0, Math.sin(t * 3)), tw2 = t === undefined ? 0.6 : Math.max(0, Math.sin(t * 3 + 2.2));
    [[1.0, -0.12, 0.2 * tw], [-0.55, -0.18, 0.15 * tw2]].forEach(([x, y, sz]) => { if (sz < 0.02) return; c.fillStyle = "#fff"; c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? sz * 0.28 : sz; c.lineTo(x + Math.cos(k * Math.PI / 4) * rr, y + Math.sin(k * Math.PI / 4) * rr); } c.closePath(); c.fill(); });
  },
};
