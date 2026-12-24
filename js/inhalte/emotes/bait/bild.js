// Ragebait: die Figur hält eine Angel mit zappelndem Köder in Richtung Gegner
import { INK, TAU } from "../../zeichnen.js";

export default (_c, p, r, k, e) => ({
  front: c => {
    const bx = p.x + p.dir * r * 0.6, by = p.y - r * 0.1, tx = bx + p.dir * r * 1.9 * e, ty = by - r * 1.5 * e;
    c.lineCap = "round";
    for (const [w, col] of [[8, INK], [4.5, "#9a5f2c"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke(); }
    c.fillStyle = "#c9ced8"; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(bx + (tx - bx) * 0.18, by + (ty - by) * 0.18 + 6, 6, 0, TAU); c.fill(); c.stroke();
    const hx = tx + Math.sin(k * 3) * 6, hy = ty + 46 * e + Math.sin(k * 5) * 5;
    c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = "#ff8fb1"; c.strokeStyle = INK; c.lineWidth = 2;
    c.beginPath(); c.ellipse(hx, hy + 6, 4, 8, Math.sin(k * 9) * 0.5, 0, TAU); c.fill(); c.stroke();
  },
});
