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
const HELL = "#a6ecff", NASS = "#4cc4ff";
// Wasserstrahl mit laufendem Glanz; der Weg endet im Wasser
const strahlRand = (c, p, b, L, W) => zieh(c, p, "#fff", b + 2 * (L + W));
function strahl(c, p, b, L, t, T = 0.6) {
  zieh(c, p, INK, b + 2 * L); zieh(c, p, NASS, b); c.save(); c.setLineDash([0.13, 0.17]); c.lineDashOffset = -(t / T % 1) * 0.3; zieh(c, p, "#e4fbff", b * 0.42); c.restore();
}
const tropfen = (x, y, s) => pfad(p => { p.moveTo(x, y - s * 1.9); p.quadraticCurveTo(x + s * 0.35, y - s * 0.9, x + s * 0.89, y - s * 0.45); p.arc(x, y, s, -0.47, PI + 0.47); p.quadraticCurveTo(x - s * 0.35, y - s * 0.9, x, y - s * 1.9); p.closePath(); });
function wasser(c, p, L) { zieh(c, p, INK, 2 * L); fuell(c, p, NASS); }
function ringe(c, x, y, t, T, a, L) { [0, 0.5].forEach(o => { const u = (t / T + o) % 1; c.save(); c.globalAlpha = (1 - u) * 0.95; zieh(c, oval(x, y, a * (0.25 + u * 0.75), a * 0.3 * (0.25 + u * 0.75)), "#eafcff", max(0.03, L * 0.6)); c.restore(); }); }
function heulmund(c, L, x, y, b, h, z) { // offener Schlabbermund, Unterkante zittert
  const m = pfad(p => { p.moveTo(x - b * 0.55, y); p.quadraticCurveTo(x, y - h * 0.42, x + b * 0.55, y); p.bezierCurveTo(x + b * 1.2, y + h * 0.5, x + b, y + h, x + b * 0.55, y + h * (0.93 + z)); p.quadraticCurveTo(x, y + h * (0.72 - z), x - b * 0.55, y + h * (0.93 - z)); p.bezierCurveTo(x - b, y + h, x - b * 1.2, y + h * 0.5, x - b * 0.55, y); p.closePath(); });
  zieh(c, m, INK, 1.7 * L); fuell(c, m, "#4b1146"); c.save(); c.clip(m); fuell(c, oval(x, y + h * 0.95, b * 0.6, h * 0.42), "#ff7f9f"); c.restore();
}
const braue = (c, x, y, s, k, L) => zieh(c, pfad(p => { p.moveTo(x + s * k, y + s * 0.42); p.quadraticCurveTo(x - s * k * 0.1, y + s * 0.2, x - s * k * 0.9, y - s * 0.45); }), INK, L * 1.8);
const zuAuge = (c, x, y, s, L) => zieh(c, pfad(p => { p.moveTo(x - s, y - s * 0.15); p.quadraticCurveTo(x, y + s * 0.85, x + s, y - s * 0.15); }), INK, L * 2);

const A = {
  idee: "Tropfen heult zwei Bögen in seine Pfütze",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.5, w = t / T * TAU, sch = abs(sin(w)), z = sin(w * 4) * 0.06, nei = sin(w) * 0.13;
    c.save(); c.scale(r * 0.96, r * 0.96); boden(c, 0, 0.88, 0.95);
    const wob = i => 1 + 0.035 * sin(w + i * 2), pf = pfad(p => { p.moveTo(-0.86 * wob(0), 0.75); p.bezierCurveTo(-0.9, 0.62, -0.6, 0.57, -0.4, 0.6); p.bezierCurveTo(0, 0.52, 0.5, 0.54, 0.62, 0.61); p.bezierCurveTo(0.95 * wob(1), 0.63, 0.92, 0.83, 0.6, 0.83); p.bezierCurveTo(0.3, 0.9, -0.1, 0.84, -0.3, 0.87); p.bezierCurveTo(-0.6, 0.9, -0.84, 0.86, -0.86 * wob(0), 0.75); p.closePath(); });
    const y = sch * 0.03, leib = pfad(p => { p.moveTo(nei * 1.6, -0.9 + y); p.bezierCurveTo(0.02 + nei, -0.62, 0.52, -0.3, 0.52, 0.2 + y); p.bezierCurveTo(0.52, 0.56, 0.28, 0.72, 0, 0.72); p.bezierCurveTo(-0.28, 0.72, -0.52, 0.56, -0.52, 0.2 + y); p.bezierCurveTo(-0.52, -0.3, -0.16 + nei * 0.4, -0.5, nei * 1.6, -0.9 + y); p.closePath(); });
    const b = 0.13 + sin(w * 2) * 0.012, h = 0.03 * sin(w * 2), bog = s => pfad(p => { p.moveTo(s * 0.24, 0.02 + y); p.bezierCurveTo(s * 0.44, -0.5 + h * s, s * 0.8, -0.46 - h, s * 0.77, 0.68); }), str = [bog(-1), bog(1)];
    rand(c, [pf, leib], L, W); str.forEach(s => strahlRand(c, s, b, L, W)); wasser(c, pf, L); c.save(); c.clip(pf); ringe(c, -0.74, 0.71, t, 0.75, 0.24, L); ringe(c, 0.74, 0.71, t + 0.2, 0.75, 0.24, L); c.restore();
    koerper(c, leib, "#2f86f6", L, 0, 0.2, 0.56, false); c.save(); c.clip(leib); c.globalAlpha = 0.5; fuell(c, oval(0, 0.8, 0.6, 0.15), HELL); c.restore(); c.save(); c.globalAlpha = 0.85; fuell(c, oval(-0.2 + nei * 0.5, -0.38 + y, 0.05, 0.13, 0.6), "#fff"); c.restore();
    c.translate(0, y); heulmund(c, L, 0, 0.23, 0.2, 0.26 + sch * 0.05, z); braue(c, -0.22, -0.2, 0.13, -1, L); braue(c, 0.22, -0.2, 0.13, 1, L); str.forEach(s => strahl(c, s, b, L, t, 0.3)); zuAuge(c, -0.23, 0.03, 0.14, L); zuAuge(c, 0.23, 0.03, 0.14, L);
    c.translate(0, -y); c.save(); c.clip(pf); [-1, 1].forEach(s => { fuell(c, oval(s * 0.76, 0.74, 0.17, 0.08), NASS); fuell(c, oval(s * 0.765, 0.7, 0.13 + h, 0.045), "#e4fbff"); }); c.restore();
    [-1, 1].forEach(s => { const u = (t / 0.75 + (s > 0 ? 0.5 : 0) + 0.3) % 1, k = min(1, u * 5, (1 - u) * 4); if (k > 0.25) wasser(c, tropfen(s * (0.68 - 0.12 * u), 0.68 - 1.3 * u * (1 - u), 0.055 * k + 0.001), L * 0.8 * k); }); c.restore();
  },
};
const B = {
  idee: "Der Kopf ist der Springbrunnen, eine Ente badet mit",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.5, w = t / T * TAU, sch = abs(sin(w)), z = sin(w * 4) * 0.06, puls = sin(w * 2) * 0.03;
    c.save(); c.scale(r, r); boden(c, 0, 0.92, 0.6);
    const becken = pfad(p => { p.moveTo(-0.84, 0.4); p.bezierCurveTo(-0.8, 0.68, -0.4, 0.76, -0.2, 0.76); p.lineTo(-0.3, 0.88); p.lineTo(0.3, 0.88); p.lineTo(0.2, 0.76); p.bezierCurveTo(0.4, 0.76, 0.8, 0.68, 0.84, 0.4); p.closePath(); }), lippe = pfad(p => p.roundRect(-0.88, 0.34, 1.76, 0.13, 0.065));
    const kopf = pfad(p => { p.moveTo(-0.44, 0.42); p.bezierCurveTo(-0.52, -0.1, -0.36, -0.38, 0, -0.38); p.bezierCurveTo(0.36, -0.38, 0.52, -0.1, 0.44, 0.42); p.closePath(); });
    const bog = (s, k, o) => pfad(p => { p.moveTo(s * 0.03, -0.36); p.bezierCurveTo(s * k * 0.25, -1.02 + o - puls, s * k * 1.02, -0.92 + o + puls, s * k, 0.36); }), str = [bog(-1, 0.71, 0), bog(1, 0.71, 0)];
    const q = pfad(p => p.ellipse(0, -0.72 - puls * 2, 0.15 + puls, 0.13 - puls, 0, 0, TAU));
    rand(c, [becken, lippe, kopf], L, W); str.forEach(s => strahlRand(c, s, 0.13, L, W)); rand(c, [q], L, W);
    koerper(c, kopf, "#3f94ff", L, 0, 0, 0.5); str.forEach(s => strahl(c, s, 0.13, L, t, 0.3)); const quell = pfad(p => { p.moveTo(0, -0.36); p.lineTo(0, -0.62); }); strahl(c, quell, 0.15, L, t, 0.3); wasser(c, q, L); fuell(c, oval(-0.03, -0.75 - puls * 2, 0.09, 0.06), "#e4fbff"); fuell(c, oval(0, -0.6, 0.075, 0.1), NASS);
    c.save(); c.translate(0, sch * 0.02 - 0.08); braue(c, -0.24, -0.1, 0.09, -1, L); braue(c, 0.24, -0.1, 0.09, 1, L); zuAuge(c, -0.22, 0.05, 0.1, L); zuAuge(c, 0.22, 0.05, 0.1, L); heulmund(c, L, 0, 0.15, 0.17, 0.2 + sch * 0.03, z); c.restore();
    const ex = 0.5 + sin(w) * 0.03, ey = 0.3 + sin(w * 2) * 0.02; c.save(); c.translate(ex, ey); c.rotate(sin(w * 2 + 1) * 0.12); const ente = pfad(p => { p.moveTo(-0.23, -0.09); p.quadraticCurveTo(-0.13, -0.01, -0.04, -0.05); p.arc(0.05, -0.15, 0.11, PI * 0.78, PI * 2.25); p.bezierCurveTo(0.24, 0.02, 0.14, 0.16, 0, 0.16); p.bezierCurveTo(-0.16, 0.16, -0.24, 0.06, -0.23, -0.09); p.closePath(); }), schn = oval(0.175, -0.13, 0.06, 0.035);
    if (r > 12) { form(c, schn, "#ff7a1a", L * 0.8); form(c, ente, "#ffd23a", L * 0.8); fuell(c, oval(0.08, -0.18, 0.028), INK); } c.restore();
    koerper(c, becken, "#93a5cf", L, 0, 0.35, 0.8, false); form(c, lippe, "#c7d4f0", L); fuell(c, pfad(p => p.roundRect(-0.8, 0.355, 0.7, 0.035, 0.02)), "#fff");
    if (r > 12) { [[-0.62, 0], [0.24, 0.4], [-0.2, 0.7]].forEach(([x, o]) => { const u = (t / T + o) % 1, k = min(1, u * 5, (1 - u) * 5); if (k > 0.25) wasser(c, tropfen(x, 0.47 + u * u * 0.4, 0.05 * k + 0.001), L * 0.8 * k); }); } c.restore();
  },
};
const C = {
  idee: "Kulleraugen laufen über, der Kopf schmilzt zur Pfütze",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.8, w = t / T * TAU, z = sin(w * 5) * 0.012, sack = sin(w) * 0.025;
    c.save(); c.scale(r * 0.94, r * 0.94); boden(c, 0, 0.88, 0.98);
    const leib = pfad(p => { p.moveTo(-0.92, 0.76); p.bezierCurveTo(-0.92, 0.56, -0.62, 0.6, -0.58, 0.3); p.bezierCurveTo(-0.62, -0.3 + sack, -0.42, -0.66 + sack, 0, -0.66 + sack); p.bezierCurveTo(0.42, -0.66 + sack, 0.62, -0.3 + sack, 0.58, 0.3); p.bezierCurveTo(0.62, 0.6, 0.92, 0.56, 0.92, 0.76); p.bezierCurveTo(0.92, 0.88, 0.6, 0.85, 0.45, 0.84); p.bezierCurveTo(0.2, 0.92, -0.1, 0.83, -0.3, 0.86); p.bezierCurveTo(-0.6, 0.9, -0.92, 0.89, -0.92, 0.76); p.closePath(); });
    const locke = pfad(p => { p.moveTo(-0.04, -0.6 + sack); p.bezierCurveTo(-0.1, -0.95, 0.2, -0.96, 0.17, -0.8 + sack); }); zieh(c, locke, "#fff", 0.09 + 2 * (L + W)); rand(c, [leib], L, W); zieh(c, locke, INK, 0.09 + 2 * L); koerper(c, leib, "#3b82f0", L, 0, 0.02, 0.66); zieh(c, locke, "#3b82f0", 0.09);
    c.save(); c.clip(leib); fuell(c, pfad(p => { p.moveTo(-1, 1); p.lineTo(-1, 0.66); p.bezierCurveTo(-0.5, 0.74 + sack, -0.2, 0.62, 0.1, 0.7); p.bezierCurveTo(0.4, 0.76, 0.6, 0.6 - sack, 1, 0.68); p.lineTo(1, 1); p.closePath(); }), NASS); ringe(c, -0.4, 0.77, t, 0.9, 0.2, L); ringe(c, 0.42, 0.77, t + 0.45, 0.9, 0.2, L); c.restore();
    braue(c, -0.32, -0.42 + sack, 0.13, -1, L); braue(c, 0.32, -0.42 + sack, 0.13, 1, L);
    [-1, 1].forEach(s => {
      const x = s * 0.27, y = -0.08 + sack, a = oval(x, y, 0.24, 0.27); zieh(c, a, INK, 1.7 * L); fuell(c, a, "#fff"); c.save(); c.clip(a); fuell(c, oval(x - s * 0.02, y + 0.02, 0.185, 0.21), INK); fuell(c, oval(x - 0.08, y - 0.08 + z, 0.075), "#fff"); fuell(c, oval(x + 0.075, y + 0.06 - z, 0.035), "#fff");
      const pg = y + 0.13 + sin(w * 2 + s) * 0.02; fuell(c, pfad(p => { p.moveTo(x - 0.3, pg); p.quadraticCurveTo(x - 0.1, pg + 0.05, x, pg); p.quadraticCurveTo(x + 0.15, pg - 0.05, x + 0.3, pg); p.lineTo(x + 0.3, y + 0.3); p.lineTo(x - 0.3, y + 0.3); p.closePath(); }), "#7fdcff"); c.restore();
      const u = (t / 0.9 + (s > 0 ? 0.5 : 0) + 0.4) % 1, f = max(0, (u - 0.35) / 0.65), k = weich(u / 0.35); wasser(c, tropfen(s * 0.36, 0.22 + sack + f * f * 0.54, 0.1 * k * (1 - 0.6 * f * f) + 0.001), L * k); if (r > 15) fuell(c, oval(s * 0.36 - 0.03, 0.2 + sack + f * f * 0.54, 0.028 * k), "#fff");
    });
    zieh(c, pfad(p => { p.moveTo(-0.16, 0.45 + z); p.bezierCurveTo(-0.13, 0.3, -0.05, 0.35 - z * 2, 0, 0.35 + z * 2); p.bezierCurveTo(0.05, 0.35 - z * 2, 0.13, 0.3, 0.16, 0.45 - z); }), INK, L * 2); c.restore();
  },
};
export const varianten = [A, B, C];
