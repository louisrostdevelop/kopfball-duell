// Kaktus: gerippter grüner Kopf, zwei Arme, rosa Blüte; schaut trotzig, ist aber der Liebling der Fensterbank
import { INK, TAU, circ, shade, stroke, clamp, ell, poly, shape, blob, headClip, mouthStd, glint, stuecke, gedreht } from "../../zeichnen.js";

// Stachelpaar, das bei (x, y) in Richtung a absteht
function spine(c, x, y, a, l, lw) { for (const [w, col] of [[lw * 2.1, "#fff"], [lw * 0.8, INK]]) for (const da of [-0.35, 0.35]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + da) * l, y + Math.sin(a + da) * l); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }

export default {
  kopf: {
    back(c, d, x, y, r, dir, lw, o) {
      const sw = Math.sin((o.t || 0) * 4) * 0.05;
      for (const s of [-1, 1]) {
        c.save(); c.translate(x + s * r * 0.86, y + r * 0.2); c.rotate(s * sw);
        const up = s * dir > 0 ? 0.62 : 0.92;
        const arm = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(s * r * 0.2, 0); c.quadraticCurveTo(s * r * 0.42, 0, s * r * 0.42, -r * 0.22); c.lineTo(s * r * 0.42, -r * up); };
        for (const [w, col] of [[0.34 + 0.3, "#fff"], [0.34 + 0.085 * 2, INK], [0.34, d.skin]]) { arm(); c.lineWidth = r * w; c.strokeStyle = col; c.stroke(); }
        c.beginPath(); c.moveTo(s * r * 0.36, -r * 0.2); c.lineTo(s * r * 0.36, -r * up); c.lineWidth = r * 0.06; c.strokeStyle = shade(d.skin, 0.35); c.stroke();
        for (let k = 0; k < 2; k++) spine(c, s * r * 0.6, -r * (0.2 + k * 0.34), s * 0.2, r * 0.13, lw);
        c.restore();
      }
      for (const a of [-2.7, -2.25, -0.9, -0.44]) spine(c, x + Math.cos(a) * r, y + Math.sin(a) * r, a, r * 0.2, lw);
    },
    face: {
      brow: "heavy", browCol: d => shade(d.skin, -0.55), blush: false,
      under(c, d, x, y, r, dir, lw) { // Rippen
        headClip(c, x, y, r, lw);
        for (const k of [-0.78, -0.42, 0.42, 0.78]) { c.beginPath(); c.ellipse(x, y, Math.abs(k) * r, r * 1.02, 0, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2); c.lineWidth = r * 0.05; c.strokeStyle = shade(d.skin, -0.2); c.stroke(); }
        c.beginPath(); c.ellipse(x - r * 0.5, y - r * 0.38, r * 0.09, r * 0.28, 0.5, 0, TAU); c.fillStyle = shade(d.skin, 0.45); c.globalAlpha = 0.7; c.fill();
        c.restore();
      },
      mouth(c, d, x, y, r, dir, lw, o, P) { mouthStd(c, P.fx, y + r * 0.44, r, dir, lw, P.mood, 1); },
    },
    front(c, d, x, y, r, dir, lw, o) {
      // Stachel-Kreuzchen auf dem Kopf (hell, damit sie auch klein zu sehen sind)
      c.strokeStyle = "#fffbe0"; c.lineWidth = lw * 0.55;
      for (const [u, v] of [[-0.62, 0.18], [0.72, 0.3], [-0.34, -0.6], [-0.42, 0.72], [0.36, 0.76]]) { const s = r * 0.075, px = x + u * r, py = y + v * r; c.beginPath(); c.moveTo(px - s, py - s); c.lineTo(px + s, py + s); c.moveTo(px + s, py - s); c.lineTo(px - s, py + s); c.stroke(); }
      // Blüte
      const bx = x + dir * r * 0.26, by = y - r * 1.02, wob = Math.sin((o.t || 0) * 3) * 0.08;
      c.save(); c.translate(bx, by); c.rotate(dir * 0.22 + wob);
      const petal = (a, col) => blob(c, () => { c.beginPath(); c.save(); c.rotate(a); c.moveTo(0, r * 0.05); c.quadraticCurveTo(-r * 0.27, -r * 0.24, 0, -r * 0.5); c.quadraticCurveTo(r * 0.27, -r * 0.24, 0, r * 0.05); c.restore(); }, col, lw * 0.75, true);
      for (const a of [-1.25, 1.25]) petal(a, shade(d.acc, -0.14)); for (const a of [-0.64, 0.64]) petal(a, d.acc); petal(0, shade(d.acc, 0.25));
      circ(c, 0, -r * 0.05, r * 0.13); c.fillStyle = "#ffd23f"; c.fill(); stroke(c, lw * 0.6); glint(c, -r * 0.04, -r * 0.09, r * 0.04, 0.55);
      c.restore();
    },
  },
  // Stachelkugel: grüner Ball mit Stacheln; steckt er, bebt er und zeigt mit einem Ring, wann er losschießt
  spur(c, o) {
    stuecke(c, o.B, 4, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 60, p.y + p.ny * (z - 0.5) * 60 + k * 30, z * 6 + k * 4, () => shape(c, poly([[-4, 12], [0, -16], [4, 12]]), p.id % 8 ? "#fffbe0" : "#ff6fae", INK, 3)));
    if (!o.an) return;
    const fest = o.b.fxP === 1, r = o.r * 1.15, x = o.x + (fest ? Math.sin(o.t * 46) * 2.5 : 0), rest = fest ? clamp((o.b.fxTY - o.b.fxT) / 0.3, 0, 1) : 0;
    if (fest) { c.lineCap = "round"; for (const [lw, col] of [[12, INK], [6.5, "#ffe14d"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.arc(x, o.y, r + 26, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - rest)); c.stroke(); } }
    gedreht(c, x, o.y, fest ? 0.2 : o.x * 0.02, () => {
      for (let k = 0; k < 10; k++) { c.save(); c.rotate(k * TAU / 10); shape(c, poly([[-6, -r * 0.85], [0, -r * 1.55], [6, -r * 0.85]]), "#fffbe0", INK, 4); c.restore(); }
    });
  },
  // Der Ball ist eine grüne Kugel; steckt sie, dreht sie sich nicht
  kleid(c, br, b) {
    const r = br * 1.12; c.rotate(b.fxP === 1 ? 0.2 : b.x * 0.02);
    shape(c, ell(0, 0, r), "#3fb562", INK, 4.5); c.lineWidth = 3; c.strokeStyle = "#2a8748";
    for (const k of [0.36, 0.74]) { c.beginPath(); c.ellipse(0, 0, r * k, r * 0.92, 0, 0, TAU); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.45, r * 0.24, r * 0.13, -0.7, 0, TAU); c.fill();
  },
};
