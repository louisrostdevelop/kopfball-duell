import { INK, TAU, shade } from "/js/ui/render/paint.js";

// ---------- Hilfen: Einheit ist r, die Kontur L liegt aussen um die Form, der weisse Rand W noch darum ----------
const { sin, cos, PI, min, max, abs } = Math;
const linie = r => max(0.052, 1.05 / r), saum = r => max(0.05, 0.8 / r);
const pfad = bau => { const p = new Path2D(); bau(p); return p; };
const lage = (x, y, rot = 0, sx = 1, sy = sx) => new DOMMatrix([cos(rot) * sx, sin(rot) * sx, -sin(rot) * sy, cos(rot) * sy, x, y]);
const setz = (p, m) => { const q = new Path2D(); q.addPath(p, m); return q; };
const oval = (x, y, a, b = a, rot = 0) => pfad(p => p.ellipse(x, y, a, b, rot, 0, TAU));
const weich = u => { u = min(1, max(0, u)); return u * u * (3 - 2 * u); };
const zieh = (c, p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
const fuell = (c, p, col) => { c.fillStyle = col; c.fill(p); };
const rand = (c, teile, L, W) => teile.forEach(p => zieh(c, p, "#fff", 2 * (L + W)));
const form = (c, p, col, L) => { zieh(c, p, INK, 2 * L); fuell(c, p, col); };
const boden = (c, x, y, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(10,18,48,.5)"); g.addColorStop(0.6, "rgba(10,18,48,.28)"); g.addColorStop(1, "rgba(10,18,48,0)"); c.save(); c.translate(x, y); c.scale(a, a * 0.16); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
// Koerper mit Licht von oben links, Schattensichel unten rechts und einem Glanz
function koerper(c, p, col, L, x, y, R, glanz = true) {
  zieh(c, p, INK, 2 * L); const g = c.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.3);
  g.addColorStop(0, shade(col, 0.32)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.16)); fuell(c, p, g);
  c.save(); c.clip(p); const s = pfad(q => { q.rect(x - 3, y - 3, 6, 6); q.ellipse(x - R * 0.13, y - R * 0.16, R * 1.03, R * 1.03, 0, 0, TAU); }); c.globalAlpha = 0.2; c.fillStyle = shade(col, -0.75); c.fill(s, "evenodd"); c.restore();
  if (glanz) { c.save(); c.globalAlpha = 0.8; fuell(c, oval(x - R * 0.56, y - R * 0.58, R * 0.2, R * 0.095, -0.75), "#fff"); c.restore(); }
}
// Ablauf 0..1: offen (Standbild), klappt zu, Moment Ruhe, faellt mit Nachfedern auf. Ergebnis 0 = zu, 1 = offen, darueber = Schwung
function fall(u) { u = ((u % 1) + 1) % 1; if (u < 0.7) return 1; if (u < 0.8) return 1 - weich((u - 0.7) / 0.1); if (u < 0.83) return 0; const v = (u - 0.83) / 0.17; return 1 - Math.exp(-v * 5.5) * cos(v * TAU * 1.5) * (1 - v); }
function auge(c, L, x, y, a, b, r, dx = 0, dy = 0, pup = 0.34) { const o = oval(x, y, a, b); zieh(c, o, INK, 2 * L); fuell(c, o, "#fff"); c.save(); c.clip(o); c.globalAlpha = 0.5; fuell(c, pfad(p => { p.rect(x - 1, y - 1, 2, 2); p.ellipse(x - a * 0.12, y - b * 0.14, a, b, 0, 0, TAU, true); }), "#b4c6ea"); c.restore(); const s = max(a * pup, 1.6 / r); fuell(c, oval(x + dx, y + dy, s), INK); fuell(c, oval(x + dx - s * 0.33, y + dy - s * 0.36, s * 0.34), "#fff"); }

const A = {
  idee: "Eckiger Kopf: Kiefer fällt wie eine Schublade, Haare stehen",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.9, w = t / T * TAU, f = fall(t / T), z = sin(w * 6) * 0.008 * min(1, f), fh = fall(t / T - 0.02), y0 = 0.33 * (1 - f);
    c.save(); c.scale(r * 0.95, r * 0.95); boden(c, 0, 0.9, 0.62);
    const oben = pfad(p => p.roundRect(-0.56, -0.38 + y0, 1.12, 0.54, [0.17, 0.17, 0.07, 0.07])), ky = 0.53, kiefer = pfad(p => p.roundRect(-0.5, ky, 1.0, 0.28, [0.05, 0.05, 0.15, 0.15])), rachen = pfad(p => p.rect(-0.39, 0.1 + y0, 0.78, ky - 0.04 - y0));
    const haar = pfad(p => { p.moveTo(-0.44, -0.24 + y0); const n = 5; for (let i = 0; i < n; i++) { const x = -0.36 + i * 0.18, h = (0.2 + 0.31 * fh) * (i % 2 ? 0.8 : 1) * (i === 2 ? 1.08 : 1), nei = (x * 0.42 * fh + (1 - fh) * 0.16) + sin(w * 6 + i) * 0.008; p.lineTo(x - 0.09, -0.32 + y0); p.quadraticCurveTo(x - 0.03, -0.42 - h * 0.4 + y0, x + nei, -0.34 - h + y0); p.quadraticCurveTo(x + 0.08, -0.42 - h * 0.35 + y0, x + 0.09, -0.32 + y0); } p.lineTo(0.44, -0.24 + y0); p.closePath(); });
    const e = 0.16 + 0.065 * f, ey = -0.12 + y0 - 0.06 * f;
    rand(c, [oben, kiefer, haar, rachen], L, W); koerper(c, haar, "#ffb52e", L, 0, -0.5, 0.6, false); form(c, rachen, "#4b1146", L); c.save(); c.clip(rachen); const zu = oval(0, ky + 0.02, 0.26, 0.2 * min(1, f)); fuell(c, zu, "#ff6f8d"); c.restore();
    koerper(c, kiefer, "#8b4df0", L, 0, ky, 0.55, false); koerper(c, oben, "#8b4df0", L, 0, 0, 0.6, false); c.save(); c.globalAlpha = 0.8; fuell(c, oval(-0.49, -0.02 + y0, 0.03, 0.07, 0.1), "#fff"); c.restore();
    const zz = pfad(p => { p.roundRect(-0.35, 0.13 + y0, 0.7, 0.1, 0.03); }); if (f > 0.35) { form(c, zz, "#fff", L * 0.75); if (r > 14) [-1, 0, 1].forEach(i => zieh(c, pfad(p => { p.moveTo(i * 0.175, 0.14 + y0); p.lineTo(i * 0.175, 0.22 + y0); }), "#a9b6d3", 0.03)); }
    auge(c, L, -0.25, ey, e, e * 1.1, r, 0.02 + z, z); auge(c, L, 0.25, ey, e, e * 1.1, r, -0.02 + z, -z); c.restore();
  },
};
const B = {
  idee: "Augen schießen auf Federn heraus, Zunge rollt aus",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.9, w = t / T * TAU, f = fall(t / T), g = fall(t / T - 0.03), schw = sin(w * 2) * 0.035 * f;
    c.save(); c.scale(r * 0.95, r * 0.95); boden(c, 0, 0.9, 0.72);
    const kopf = pfad(p => { p.moveTo(-0.45, 0.06); p.quadraticCurveTo(-0.43, -0.07, -0.31, -0.07); p.lineTo(0.31, -0.07); p.quadraticCurveTo(0.43, -0.07, 0.45, 0.06); p.lineTo(0.58, 0.6); p.quadraticCurveTo(0.58, 0.8, 0.4, 0.8); p.lineTo(-0.4, 0.8); p.quadraticCurveTo(-0.58, 0.8, -0.56, 0.6); p.closePath(); });
    const kopfe = [-1, 1].map(s => ({ s, x: s * (0.23 + 0.21 * g) + schw, y: -0.08 - 0.56 * g + (s > 0 ? 0.07 : 0) * g })), feder = kopfe.map(({ s, x, y }) => pfad(p => { const n = 8, x0 = s * 0.25, y0 = -0.04; p.moveTo(x0, y0); for (let i = 1; i < n; i++) { const u = i / n; p.lineTo(x0 + (x - x0) * u + (i % 2 ? 1 : -1) * 0.095, y0 + (y - y0) * u); } p.lineTo(x, y); }));
    const haar = pfad(p => { p.moveTo(-0.12, -0.02); [[-0.13, 0.18], [0, 0.32], [0.13, 0.18]].forEach(([x, h]) => { p.lineTo(x - 0.06, -0.06); p.lineTo(x * (1 + 0.3 * g), -0.06 - h * (0.35 + 0.65 * g)); p.lineTo(x + 0.06, -0.06); }); p.lineTo(0.12, -0.02); p.closePath(); });
    const mh = 0.1 + 0.34 * max(0, f), mund = pfad(p => p.roundRect(-0.29, 0.17, 0.58, mh, 0.06)), zl = max(0.001, 0.54 * min(1.04, g)), zy = 0.31, zunge = pfad(p => { p.moveTo(-0.15, zy); p.lineTo(-0.16, zy + zl - 0.1); p.quadraticCurveTo(-0.16, zy + zl, 0, zy + zl); p.quadraticCurveTo(0.16, zy + zl, 0.16, zy + zl - 0.1); p.lineTo(0.15, zy); p.closePath(); });
    const kug = kopfe.map(k => oval(k.x, k.y, 0.225, 0.235)); feder.forEach(p => zieh(c, p, "#fff", 0.05 + 2 * (L + W))); rand(c, [kopf, haar, ...kug, ...(g > 0.4 ? [zunge] : [])], L, W);
    form(c, haar, "#ff5d8f", L); feder.forEach(p => { zieh(c, p, INK, 0.05 + 2 * L); zieh(c, p, "#c7d4f0", 0.05); }); koerper(c, kopf, "#18bfa9", L, 0, 0.3, 0.6, false); c.save(); c.globalAlpha = 0.8; fuell(c, oval(-0.37, 0.12, 0.035, 0.09, 0.15), "#fff"); c.restore();
    zieh(c, mund, INK, 2 * L); fuell(c, mund, "#4b1146"); c.save(); c.clip(mund); fuell(c, pfad(p => p.rect(-0.3, 0.12, 0.6, 0.13)), "#fff"); c.restore(); if (g > 0.4) { form(c, zunge, "#ff6f8d", L); if (r > 14) zieh(c, pfad(p => { p.moveTo(0, zy + 0.06); p.lineTo(0, zy + zl - 0.16); }), "#d43f66", 0.035); }
    kopfe.forEach(k => auge(c, L, k.x, k.y, 0.225, 0.235, r, -k.s * 0.03, 0.03)); c.restore();
  },
};
const C = {
  idee: "Die Frisur hebt ab, das Kinn knallt auf den Boden",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.9, w = t / T * TAU, f = fall(t / T), g = fall(t / T - 0.03), ho = g * 0.24 + sin(w * 2) * 0.02 * g, hr = g * -0.14 + sin(w * 2 + 1) * 0.04 * g;
    c.save(); c.scale(r * 0.95, r * 0.95); boden(c, 0, 0.9, 0.85);
    const y0 = 0.22 * (1 - f) - 0.05, ky = 0.5, kb = 0.42 + 0.19 * f, kopf = pfad(p => { p.moveTo(-0.42, 0.2 + y0); p.lineTo(-0.42, -0.1 + y0); p.bezierCurveTo(-0.42, -0.52 + y0, 0.42, -0.52 + y0, 0.42, -0.1 + y0); p.lineTo(0.42, 0.2 + y0); p.closePath(); }), kinn = pfad(p => p.roundRect(-kb, ky, kb * 2, 0.9 - 0.08 - ky, [0.06, 0.06, 0.17, 0.17])), rachen = pfad(p => { p.moveTo(-0.32, 0.16 + y0); p.lineTo(0.32, 0.16 + y0); p.lineTo(kb - 0.12, ky + 0.05); p.lineTo(-kb + 0.12, ky + 0.05); p.closePath(); }), ohr = [oval(-0.44, 0.02 + y0, 0.09, 0.11), oval(0.44, 0.02 + y0, 0.09, 0.11)];
    const toll = setz(pfad(p => { p.moveTo(-0.5, 0.14); p.bezierCurveTo(-0.62, -0.1, -0.44, -0.3, -0.22, -0.26); p.bezierCurveTo(-0.08, -0.46, 0.34, -0.44, 0.4, -0.18); p.bezierCurveTo(0.6, -0.14, 0.6, 0.06, 0.49, 0.14); p.bezierCurveTo(0.42, 0.04, 0.3, 0.0, 0.2, 0.05); p.bezierCurveTo(0.06, -0.06, -0.1, -0.02, -0.18, 0.06); p.bezierCurveTo(-0.32, -0.02, -0.44, 0.04, -0.5, 0.14); p.closePath(); }), lage(0, -0.27 + y0 - ho, hr, 0.92));
    rand(c, [kopf, kinn, rachen, toll, ...ohr], L, W); ohr.forEach(o => form(c, o, "#ff8f6b", L)); form(c, rachen, "#4b1146", L); c.save(); c.clip(rachen); fuell(c, oval(0, ky + 0.06, 0.34, 0.17 * f), "#ff5d7f"); c.restore();
    koerper(c, kinn, "#ff8f6b", L, 0, ky, 0.7, false); koerper(c, kopf, "#ff8f6b", L, 0, 0, 0.55, false); c.save(); c.globalAlpha = 0.9 * min(1, g); fuell(c, oval(-0.15, -0.31 + y0, 0.11, 0.035, -0.25), "#fff"); c.restore();
    if (f > 0.35) { form(c, pfad(p => p.roundRect(-0.3, 0.16 + y0, 0.6, 0.09, 0.03)), "#fff", L * 0.75); form(c, pfad(p => p.roundRect(-0.12, ky - 0.045, 0.24, 0.09, 0.025)), "#fff", L * 0.75); }
    const e = 0.145 + 0.035 * f; auge(c, L, -0.19, -0.07 + y0, e, e * 1.15, r, 0.01, -0.02 * f); auge(c, L, 0.19, -0.07 + y0, e, e * 1.15, r, -0.01, -0.02 * f); koerper(c, toll, "#5b3fd1", L, 0, -0.35 - ho, 0.5, false); c.save(); c.globalAlpha = 0.7; fuell(c, setz(oval(-0.3, -0.13, 0.1, 0.04, -0.6), lage(0, -0.27 + y0 - ho, hr, 0.92)), "#fff"); c.restore();
    const auf = (((t / T) % 1) + 1) % 1; if (auf > 0.86 || auf < 0.12) { const v = auf > 0.86 ? (auf - 0.86) / 0.26 : (auf + 0.14) / 0.26; [-1, 1].forEach(s => { const k = sin(v * PI), q = [oval(s * (0.72 + v * 0.05), 0.74, 0.11 * k, 0.1 * k), oval(s * (0.83 + v * 0.06), 0.79, 0.1 * k, 0.06 * k)]; if (k < 0.3) return; q.forEach(o => zieh(c, o, "#fff", 2 * (L + W) * k)); q.forEach(o => zieh(c, o, INK, 2 * L * k)); q.forEach(o => fuell(c, o, "#fff")); }); } c.restore();
  },
};
export const varianten = [A, B, C];
