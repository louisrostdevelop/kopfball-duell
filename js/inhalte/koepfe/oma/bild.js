// Oma: silberne Haare auf pinken Lockenwicklern, dicke Brille (vergrößert die Augen), Perlenohrringe
import { INK, TAU, circ, shade, stroke, box, ell, shape, blob, headClip, glint, roller, spurBand, gedreht } from "../../zeichnen.js";

export default {
  kopf: {
    back(c, d, x, y, r, dir, lw) {
      for (const a of [-2.86, -0.28]) roller(c, x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02, r * 0.26, r * 0.4, a + Math.PI / 2, d, lw, [x, y, r]);
    },
    face: {
      eyeS: 1.12, eyeGap: 1.16, brow: "std", browCol: () => "#6f7690", blushCol: "#ff6b8d",
      under(c, d, x, y, r, dir, lw, o, P) { // Brillengläser unter den Augen
        for (const s of [-1, 1]) { circ(c, P.fx + s * P.gap, P.ey + r * 0.03, r * 0.31); c.fillStyle = "rgba(214,240,255,.75)"; c.fill(); }
      },
    },
    front(c, d, x, y, r, dir, lw, o) {
      // Haaransatz: weiche Wellen über der Stirn
      headClip(c, x, y, r, lw * 0.4);
      const wave = () => { c.beginPath(); c.moveTo(x - r * 1.1, y - r * 0.1); c.quadraticCurveTo(x - r * 0.92, y - r * 0.5, x - r * 0.56, y - r * 0.46); c.quadraticCurveTo(x - r * 0.3, y - r * 0.72, x + r * 0.02, y - r * 0.54); c.quadraticCurveTo(x + r * 0.34, y - r * 0.72, x + r * 0.58, y - r * 0.46); c.quadraticCurveTo(x + r * 0.94, y - r * 0.5, x + r * 1.1, y - r * 0.1); c.lineTo(x + r * 1.1, y - r * 1.2); c.lineTo(x - r * 1.1, y - r * 1.2); c.closePath(); };
      wave(); const g = c.createLinearGradient(0, y - r, 0, y - r * 0.4); g.addColorStop(0, shade(d.hair, 0.35)); g.addColorStop(1, shade(d.hair, -0.12)); c.fillStyle = g; c.fill(); stroke(c, lw * 0.8);
      c.restore();
      for (const a of [-2.42, -0.72, -1.99, -1.15, -1.57]) roller(c, x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98, r * 0.26, r * 0.4, a + Math.PI / 2, d, lw, [x, y, r]);
      // Brille: Katzenaugen-Gestell, spiegelt
      const fx = x + dir * r * 0.14, ey = y + r * 0.01, gap = r * 0.27 * 1.16;
      for (const s of [-1, 1]) {
        const gx = fx + s * gap;
        const rim = () => { c.beginPath(); c.arc(gx, ey, r * 0.31, 0, TAU); };
        rim(); c.lineWidth = lw * 1.75; c.strokeStyle = INK; c.stroke(); rim(); c.lineWidth = lw * 0.85; c.strokeStyle = d.acc; c.stroke();
        blob(c, () => { c.beginPath(); c.moveTo(gx + s * r * 0.18, ey - r * 0.27); c.lineTo(gx + s * r * 0.44, ey - r * 0.4); c.lineTo(gx + s * r * 0.33, ey - r * 0.1); c.closePath(); }, d.acc, lw * 0.6, false);
        c.beginPath(); c.moveTo(gx - r * 0.17, ey + r * 0.12); c.lineTo(gx - r * 0.04, ey + r * 0.2); c.lineWidth = lw * 0.6; c.strokeStyle = "rgba(255,255,255,.95)"; c.stroke();
      }
      const sw = Math.sin((o.t || 0) * 5) * r * 0.03;
      for (const s of [-1, 1]) { const px = x + s * r * 0.97 + sw, py = y + r * 0.36; circ(c, px, py, r * 0.12 + lw * 1.1); c.fillStyle = "#fff"; c.fill(); circ(c, px, py, r * 0.12); c.fillStyle = "#fff6e6"; c.fill(); stroke(c, lw * 0.7); glint(c, px - r * 0.03, py - r * 0.04, r * 0.035, 0.55); }
    },
  },
  // Strickmuster: der Faden zeichnet die Maschen nach, der Ball ist das Wollknäuel mit zwei Nadeln
  spur(c, o) {
    spurBand(c, o.B, 13, INK, 0, 1); spurBand(c, o.B, 7, "#ff5c9a", 0, 1); spurBand(c, o.B, 2.5, "#ffc2da", 0, 1);
    if (!o.an) return;
    const r = o.r * 1.3;
    for (const s of [-1, 1]) gedreht(c, o.x, o.y, s * 0.6 + o.x * 0.01, () => { shape(c, box(-3.5, -r * 1.75, 7, r * 3.5, 3), "#e9d2a8", INK, 3.5); shape(c, ell(0, -r * 1.75, 7), "#22b8d6", INK, 3.5); });
  },
  // Der Ball ist ein Wollknäuel
  kleid(c, br, b) {
    const r = br * 1.12; c.rotate(b.x * 0.02);
    shape(c, ell(0, 0, r), "#ff5c9a", INK, 4.5); c.lineCap = "round"; c.lineWidth = 3.2;
    for (const [a, col] of [[0, "#ff9cc4"], [1.05, "#d93a78"], [2.1, "#ffc2da"]]) { c.save(); c.rotate(a); c.strokeStyle = col; c.beginPath(); for (const d of [-0.45, 0, 0.45]) { c.moveTo(-r * 0.7, d * r * 0.8); c.quadraticCurveTo(0, d * r * 1.3 - 5, r * 0.7, d * r * 0.8); } c.stroke(); c.restore(); }
  },
};
