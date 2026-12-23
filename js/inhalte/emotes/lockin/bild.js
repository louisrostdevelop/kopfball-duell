// Locked in: grimmiger Blick, Tempolinien, neben dem Kopf schnappt ein Schloss zu
import { COL, INK, TAU, rundKasten } from "../../zeichnen.js";

export default (_c, p, r, k, e) => ({
  sc: 1 + 0.08 * e, mood: "angry",
  front: c => {
    // Speedlines zur Seite, Schloss über dem Kopf schnappt zu
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 3; c.lineCap = "round";
    for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + k * 0.6, d0 = r * 1.35, d1 = d0 + 14 + 10 * Math.sin(k * 20 + j); c.globalAlpha = 0.7 * e; c.beginPath(); c.moveTo(p.x + Math.cos(a) * d0, p.y + Math.sin(a) * d0); c.lineTo(p.x + Math.cos(a) * d1, p.y + Math.sin(a) * d1); c.stroke(); }
    c.globalAlpha = e;
    const lx = p.x - p.dir * r * 1.2, ly = p.y - r * 1.1, shut = Math.min(1, Math.max(0, (k - 0.25) * 5)), up = (1 - shut) * 8;
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(lx, ly - 6 - up, 8, Math.PI, 0); c.lineTo(lx + 8, ly - up + (shut ? 0 : -2)); c.moveTo(lx - 8, ly - 6 - up); c.lineTo(lx - 8, ly); c.stroke();
    c.fillStyle = COL.gold; c.lineWidth = 3; rundKasten(c, lx - 12, ly - 2, 24, 20, 5); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(lx, ly + 7, 3, 0, TAU); c.fill();
    c.globalAlpha = 1;
  },
});
