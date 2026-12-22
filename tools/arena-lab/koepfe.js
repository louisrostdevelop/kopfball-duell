// Zwei neue Köpfe als Archetypen, gebaut wie die Meme- und Grundköpfe (Stilbeschreibung für drawStyledHead)
import { INK, TAU, circ, shade, stroke } from "/js/ui/render/paint.js";
import { MEME_STYLES, blob, headClip, mouthStd } from "/js/ui/render/meme-heads.js";
import { CHARS } from "/js/content/config.js";

const glint = (c, x, y, s, a = 0.75) => { c.beginPath(); c.ellipse(x, y, s, s * 0.55, -0.6, 0, TAU); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); };

const STYLES = {
  // Oma: silberne Haare auf pinken Lockenwicklern, dicke Brille (vergrößert die Augen), Perlenohrringe
  oma: {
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
      for (const s of [-1, 1]) { const px = x + s * r * 0.97 + sw, py = y + r * 0.36; circ(c, px, py, r * 0.12 + lw * 1.1); c.fillStyle = "#fff"; c.fill(); circ(c, px, py, r * 0.12); c.fillStyle = "#fff6e6"; c.fill(); stroke(c, lw * 0.7); glint(c, px - r * 0.03, py - r * 0.04, r * 0.035); }
    },
  },
  // Kaktus: gerippter grüner Kopf, zwei Arme, rosa Blüte; schaut trotzig, ist aber der Liebling der Fensterbank
  kaktus: {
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
      circ(c, 0, -r * 0.05, r * 0.13); c.fillStyle = "#ffd23f"; c.fill(); stroke(c, lw * 0.6); glint(c, -r * 0.04, -r * 0.09, r * 0.04);
      c.restore();
    },
  },
};
function spine(c, x, y, a, l, lw) { for (const [w, col] of [[lw * 2.1, "#fff"], [lw * 0.8, INK]]) for (const da of [-0.35, 0.35]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + da) * l, y + Math.sin(a + da) * l); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }
/** Lockenwickler: Zylinder mit Noppen und einer Haarsträhne darüber */
function roller(c, x, y, h, w, a, d, lw, [hx, hy, r]) {
  const b = () => { c.beginPath(); c.roundRect(-w / 2, -h * 0.62, w, h * 1.24, h * 0.4); };
  // Sticker-Rand nur außerhalb des Kopfes
  c.save(); c.beginPath(); c.rect(hx - r * 3, hy - r * 3, r * 6, r * 6); c.arc(hx, hy, r, 0, TAU); c.clip("evenodd");
  c.translate(x, y); c.rotate(a); b(); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); c.restore();
  c.save(); c.translate(x, y); c.rotate(a);
  blob(c, b, d.acc, lw, false);
  c.save(); b(); c.clip();
  c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-w / 2, -h * 0.5, w, h * 0.22);
  c.fillStyle = d.hair; c.fillRect(-w * 0.15, -h, w * 0.3, h * 2); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-w * 0.15, -h * 0.5, w * 0.3, h * 0.2);
  c.restore();
  c.lineWidth = lw * 0.55; c.strokeStyle = INK; c.beginPath(); c.moveTo(-w * 0.15, -h * 0.6); c.lineTo(-w * 0.15, h * 0.6); c.moveTo(w * 0.15, -h * 0.6); c.lineTo(w * 0.15, h * 0.6); c.stroke();
  b(); stroke(c, lw * 0.9);
  c.restore();
}

/** Werte im Budget der vorhandenen Köpfe; die Spezialschüsse sind Platzhalter (vorhandene Supers) */
export const NEUE_KOEPFE = [
  { id: "oma", name: "Oma Gerda", super: "bouncy", price: 3000, rarity: "episch", skin: "#f3cdb2", hair: "#c9cede", acc: "#ff5c9a", style: "oma", spd: 0.96, jmp: 1.0, pow: 1.12 },
  { id: "kaktus", name: "Kaktus", super: "banana", price: 1800, rarity: "selten", skin: "#3fb562", hair: "#1f7a3d", acc: "#ff6fae", style: "kaktus", spd: 1.0, jmp: 1.08, pow: 0.98 },
];
Object.assign(MEME_STYLES, STYLES);
for (const k of NEUE_KOEPFE) if (!CHARS.some(x => x.id === k.id)) CHARS.push(k);
