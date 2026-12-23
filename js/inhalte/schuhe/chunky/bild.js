// Chunky: klobiger grauer Sneaker mit dicker Wellensohle
import { circ, schuhLinien, schuhMaske, schuhTeil, stroke } from "../../zeichnen.js";

export default {
  outline: s => [() => s.low(), () => { s.c.beginPath(); s.c.roundRect(-1.18, 0.12, 3.16, 0.86, 0.3); }],
  draw(s, t, lw) {
    const c = s.c, sole = () => { c.beginPath(); c.moveTo(-1.16, 0.22); c.quadraticCurveTo(-0.6, 0.1, 0.1, 0.24); c.quadraticCurveTo(0.9, 0.36, 1.95, 0.2); c.lineTo(1.98, 0.62); c.quadraticCurveTo(1.9, 0.98, 1.4, 0.98); c.lineTo(-0.85, 0.98); c.quadraticCurveTo(-1.2, 0.98, -1.18, 0.62); c.closePath(); };
    schuhTeil(c, () => s.low(), "#c7ccd6", lw);
    schuhMaske(c, () => s.low(), () => {
      schuhTeil(c, () => { c.beginPath(); c.moveTo(0.7, 0.4); c.quadraticCurveTo(1.0, -0.35, 1.95, -0.1); c.lineTo(1.95, 0.4); c.closePath(); }, "#d8c7a8", lw * 0.6);
      schuhTeil(c, () => { c.beginPath(); c.moveTo(-1.1, -0.5); c.quadraticCurveTo(-0.5, -0.2, -0.35, 0.4); c.lineTo(-1.1, 0.4); c.closePath(); }, "#d8c7a8", lw * 0.6);
      schuhTeil(c, () => { c.beginPath(); c.moveTo(-0.45, 0.25); c.quadraticCurveTo(0.2, -0.25, 1.1, -0.05); c.lineTo(1.0, 0.12); c.quadraticCurveTo(0.2, -0.05, -0.3, 0.38); c.closePath(); }, "#2b3a67", lw * 0.5);
      c.fillStyle = "rgba(255,255,255,.35)"; for (let x = -0.2; x < 1.0; x += 0.14) for (let y = -0.45; y < 0.0; y += 0.12) { circ(c, x, y, 0.025); c.fill(); }
    });
    schuhMaske(c, () => s.low(), () => schuhLinien(c, "#f4efe6", lw * 0.7, [[0.12, -0.48, 0.3, -0.54], [0.34, -0.38, 0.52, -0.43]]));
    s.low(); stroke(c, lw);
    schuhTeil(c, sole, "#f4efe6", lw);
    schuhMaske(c, sole, () => {
      c.fillStyle = "#d9cdb8"; c.beginPath(); c.moveTo(-1.2, 0.6); c.quadraticCurveTo(-0.3, 0.45, 0.4, 0.62); c.quadraticCurveTo(1.2, 0.78, 2, 0.55); c.lineTo(2, 1); c.lineTo(-1.2, 1); c.fill();
      c.fillStyle = "#9aa3b5"; c.fillRect(-1.2, 0.86, 3.2, 0.2);
    });
    sole(); stroke(c, lw);
  },
};
