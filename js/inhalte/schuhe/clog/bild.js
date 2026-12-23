// Clog: grüner Gummi-Clog mit Löchern und Ansteckern
import { circ, INK, schuhTeil, schuhVerlauf } from "../../zeichnen.js";

function clogForm(c) { c.beginPath(); c.moveTo(-1.0, 0.42); c.lineTo(-1.02, -0.18); c.quadraticCurveTo(-0.98, -0.55, -0.6, -0.55); c.lineTo(-0.2, -0.58); c.quadraticCurveTo(0.2, -0.86, 1.0, -0.72); c.quadraticCurveTo(1.98, -0.5, 1.9, 0.42); c.closePath(); }

export default {
  outline: s => [() => s.sole(0.36, 0.86, -1.08, 1.94), () => clogForm(s.c)],
  draw(s, t, lw) {
    const c = s.c, body = () => clogForm(c);
    schuhTeil(c, body, schuhVerlauf(c, -0.85, 0.45, [[0, "#9be86a"], [1, "#6ccc45"]]), lw);
    schuhTeil(c, () => s.sole(0.36, 0.86, -1.08, 1.94), "#5fb83a", lw);
    c.fillStyle = "#3f8a24"; [[0.3, -0.52], [0.6, -0.6], [0.9, -0.58], [1.2, -0.5], [1.5, -0.36], [0.45, -0.3], [0.75, -0.36], [1.05, -0.3], [1.35, -0.18], [1.62, -0.08]].forEach(([x, y]) => { circ(c, x, y, 0.065); c.fill(); });
    c.beginPath(); c.moveTo(-0.32, -0.42); c.quadraticCurveTo(-0.85, -0.36, -0.99, 0.08); c.lineWidth = 0.2; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.13; c.strokeStyle = "#6ccc45"; c.stroke();
    schuhTeil(c, () => circ(c, -0.32, -0.42, 0.1), "#4ea52e", lw * 0.6);
    // Sticker: Smiley und Stern
    schuhTeil(c, () => circ(c, 0.6, -0.12, 0.17), "#ffe14d", lw * 0.6);
    c.fillStyle = INK; circ(c, 0.54, -0.16, 0.025); c.fill(); circ(c, 0.66, -0.16, 0.025); c.fill();
    c.beginPath(); c.arc(0.6, -0.11, 0.08, 0.2, Math.PI - 0.2); c.lineWidth = 0.03; c.strokeStyle = INK; c.stroke();
    schuhTeil(c, () => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 0.07 : 0.16; c.lineTo(1.15 + Math.cos(a) * rr, 0.05 + Math.sin(a) * rr); } c.closePath(); }, "#ff4fd8", lw * 0.6);
  },
};
