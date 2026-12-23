// Peak: ein Berg mit Schneekappe und Fahne wächst unter der Figur
import { COL, G, INK } from "../../zeichnen.js";

export default (_c, p, r, k, e) => {
  const h = 46 * (1 - (1 - e) ** 3), w = r * 1.9, pw = r * 0.75, gy = Math.max(G, p.y + r), top = gy - h;
  return {
    dy: -h, feet: true,
    back: c => {
      if (h < 1) return;
      c.lineJoin = "round"; c.strokeStyle = INK;
      // Berg mit kleinem Plateau (darauf stehen Kopf und Schuh), Schneekappe
      c.beginPath(); c.moveTo(p.x - w, gy); c.lineTo(p.x - pw, top); c.lineTo(p.x + pw, top); c.lineTo(p.x + w, gy); c.closePath();
      const g = c.createLinearGradient(0, top, 0, gy); g.addColorStop(0, "#9aa7c4"); g.addColorStop(1, "#4b5670");
      c.fillStyle = g; c.fill(); c.lineWidth = 3.5; c.stroke();
      const sy = top + h * 0.4, sx = pw + (w - pw) * 0.4;
      c.beginPath(); c.moveTo(p.x - pw, top); c.lineTo(p.x + pw, top); c.lineTo(p.x + sx, sy);
      for (let j = 1; j < 6; j++) c.lineTo(p.x + sx - sx * 2 * j / 6, sy + (j % 2 ? -6 : 2));
      c.lineTo(p.x - sx, sy); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 2.5; c.stroke();
      // Fahne am Hang hinter dem Kopf
      const off = r * 1.3, qx = p.x - p.dir * off, qb = top + (off - pw) / (w - pw) * h, ph = r * 2.9 * e, wv = Math.sin(k * 10) * 4;
      c.lineWidth = 3.5; c.beginPath(); c.moveTo(qx, qb); c.lineTo(qx, qb - ph); c.stroke();
      c.fillStyle = [COL.p1, COL.p2][p.i]; c.beginPath(); c.moveTo(qx, qb - ph); c.quadraticCurveTo(qx - p.dir * 14, qb - ph - 3 + wv, qx - p.dir * 28, qb - ph + 2 + wv * 0.5); c.lineTo(qx - p.dir * 28, qb - ph + 18 + wv * 0.5); c.quadraticCurveTo(qx - p.dir * 14, qb - ph + 15 + wv, qx, qb - ph + 18); c.closePath(); c.fill(); c.lineWidth = 2.5; c.stroke();
    },
  };
};
