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
// Dampf: Kreise verschmelzen zu einer Wolke mit gemeinsamer Kontur
const qualmRand = (c, k, L, W) => k.forEach(([x, y, s]) => zieh(c, oval(x, y, s), "#fff", 2 * (L + W) * min(1, s / 0.09)));
function qualm(c, k, L) { k.forEach(([x, y, s]) => zieh(c, oval(x, y, s), INK, 2 * L * min(1, s / 0.09))); k.forEach(([x, y, s]) => fuell(c, oval(x, y, s), "#c3d3ee")); k.forEach(([x, y, s]) => fuell(c, oval(x - s * 0.14, y - s * 0.18, s * 0.8), "#fff")); }
// n Ballen laufen von (x, y) entlang (vx, vy), wachsen und vergehen
const stoss = (t, T, n, x, y, vx, vy, s) => Array.from({ length: n }, (_, i) => { const u = (t / T + i / n) % 1, k = min(1, 0.35 + u * 1.5) * min(1, (1 - u) * 4); return [x + vx * u, y + vy * (0.35 * u + 0.65 * u * u), max(0.001, s * k)]; });
function boeseAugen(c, L, x, y, s, gap, zuck) { // weisse Augen, vom Lid schraeg gedrueckt, dicke Brauen
  [-1, 1].forEach(k => {
    const ex = x + k * gap, a = pfad(p => { p.moveTo(ex - k * s * 0.85, y - s * 0.12); p.lineTo(ex + k * s * 0.98, y - s * 0.62); p.bezierCurveTo(ex + k * s * 1.15, y + s * 0.6, ex + k * s * 0.4, y + s, ex, y + s * 0.95); p.bezierCurveTo(ex - k * s * 0.6, y + s * 0.95, ex - k * s, y + s * 0.4, ex - k * s * 0.85, y - s * 0.12); p.closePath(); });
    zieh(c, a, INK, 1.6 * L); fuell(c, a, "#fff"); c.save(); c.clip(a); fuell(c, oval(ex - k * s * 0.2, y + s * 0.2, s * 0.44), INK); fuell(c, oval(ex - k * s * 0.2 - s * 0.15, y + s * 0.06, s * 0.15), "#fff"); c.restore();
    zieh(c, pfad(p => { p.moveTo(ex - k * s * 1.05, y - s * 0.12 + zuck); p.lineTo(ex + k * s * 1.05, y - s * 0.85 - zuck); }), INK, max(0.1, L * 2.1));
  });
}
function knirsch(c, L, x, y, b, h, r, z = 0) { // Zaehne zusammengebissen
  const m = pfad(p => { p.moveTo(x - b, y + h * 0.55); p.bezierCurveTo(x - b, y - h * 0.5, x - b * 0.4, y - h * 0.5, x, y - h * 0.5); p.bezierCurveTo(x + b * 0.4, y - h * 0.5, x + b, y - h * 0.5, x + b, y + h * 0.55); p.quadraticCurveTo(x, y + h * 0.2, x - b, y + h * 0.55); p.closePath(); });
  zieh(c, m, INK, 1.8 * L); fuell(c, m, "#fff"); c.save(); c.clip(m); const f = max(0.03, L * 0.75); zieh(c, pfad(p => { p.moveTo(x - b, y + h * 0.2); for (let i = 1; i < 7; i++) p.lineTo(x - b + i * b / 3, y + (i % 2 ? -h * 0.03 : h * 0.06) + z); }), INK, f);
  if (r > 13) [-0.5, 0, 0.5].forEach(k => zieh(c, pfad(p => { p.moveTo(x + k * b, y - h); p.lineTo(x + k * b, y + h); }), INK, f)); c.restore();
}

const A = {
  idee: "Teekessel-Kopf: Dampf aus den Ohren, der Deckel klappert",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.2, w = t / T * TAU, zit = sin(w * 8) * 0.012, dr = 0.5 + 0.5 * cos(w), hop = abs(sin(w * 3 + 0.8)) * 0.055 * (0.4 + dr), kip = sin(w * 3) * 0.09;
    c.save(); c.scale(r * 0.95, r * 0.95); boden(c, 0, 0.87, 0.7); c.translate(zit, 0);
    const leib = pfad(p => { p.moveTo(-0.28, -0.3); p.bezierCurveTo(-0.56, -0.24, -0.62 - dr * 0.02, 0.3, -0.52, 0.62); p.quadraticCurveTo(-0.48, 0.78, -0.34, 0.78); p.lineTo(0.34, 0.78); p.quadraticCurveTo(0.48, 0.78, 0.52, 0.62); p.bezierCurveTo(0.62 + dr * 0.02, 0.3, 0.56, -0.24, 0.28, -0.3); p.closePath(); });
    const henkel = pfad(p => { p.moveTo(-0.38, -0.2); p.bezierCurveTo(-0.5, -1.05, 0.5, -1.05, 0.38, -0.2); }), griff = pfad(p => { p.moveTo(-0.2, -0.775); p.quadraticCurveTo(0, -0.885, 0.2, -0.775); });
    const ohr = s => pfad(p => { p.moveTo(s * 0.46, -0.04); p.quadraticCurveTo(s * 0.62, -0.05, s * 0.7, -0.2); p.lineTo(s * 0.85, 0.08); p.quadraticCurveTo(s * 0.66, 0.1, s * 0.5, 0.2); p.closePath(); }), ohren = [ohr(-1), ohr(1)];
    const dm = lage(0, -0.29 - hop, kip), deckel = setz(pfad(p => { p.moveTo(-0.31, 0.02); p.bezierCurveTo(-0.27, -0.2, 0.27, -0.2, 0.31, 0.02); p.closePath(); }), dm), knopf = setz(oval(0, -0.19, 0.075), dm);
    const gr = 0.15 + dr * 0.02, d = [...stoss(t, T / 2, 4, -0.77, -0.08, -0.03, -0.78, gr), ...stoss(t + 0.1, T / 2, 4, 0.77, -0.08, 0.03, -0.78, gr)];
    qualmRand(c, d, L, W); zieh(c, henkel, "#fff", 0.09 + 2 * (L + W)); rand(c, [leib, ...ohren, deckel, knopf], L, W); zieh(c, griff, "#fff", 0.13 + 2 * (L + W));
    zieh(c, henkel, INK, 0.08 + 2 * L); zieh(c, henkel, "#b9c6e4", 0.08); zieh(c, griff, INK, 0.12 + 2 * L); zieh(c, griff, "#ffb52e", 0.12); qualm(c, d, L); ohren.forEach(o => form(c, o, "#ffb52e", L));
    koerper(c, leib, "#ee2f36", L, 0, 0.26, 0.58); c.save(); c.clip(leib); const g = c.createLinearGradient(0, 0.8, 0, 0.3); g.addColorStop(0, `rgba(255,190,40,${0.55 + dr * 0.35})`); g.addColorStop(1, "rgba(255,120,30,0)"); c.fillStyle = g; c.fillRect(-1, 0.2, 2, 0.7); c.restore();
    form(c, knopf, "#ffb52e", L); if (hop > 0.01) fuell(c, oval(0, -0.29, 0.24, 0.03), INK); koerper(c, deckel, "#ee2f36", L, 0, -0.35, 0.3, false); c.save(); c.globalAlpha = 0.75; fuell(c, setz(oval(-0.14, -0.09, 0.06, 0.022, -0.35), dm), "#fff"); c.restore();
    boeseAugen(c, L, 0, 0.13, 0.155, 0.23, sin(w * 4) * 0.008); knirsch(c, L, 0, 0.53, 0.25, 0.2, r, sin(w * 8) * 0.008); c.restore();
  },
};
const B = {
  idee: "Pfeifkessel von der Seite: hüpft und pfeift aus der Tülle",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.2, w = t / T * TAU, h = abs(sin(w * 1)) * 0.07, rot = -0.06 + sin(w * 2) * 0.05, zit = sin(w * 8) * 0.01, dr = 0.5 + 0.5 * cos(w * 2);
    c.save(); c.scale(r * 0.96, r * 0.96); boden(c, 0.16, 0.87, 0.62 - h);
    const m = lage(0.18 + zit, 0.78 - h, rot), um = p => setz(setz(p, lage(-0.18, -0.78)), m), leib = um(pfad(p => { p.moveTo(-0.08, -0.22); p.bezierCurveTo(-0.44, -0.1, -0.46, 0.5, -0.28, 0.78); p.lineTo(0.64, 0.78); p.bezierCurveTo(0.8, 0.5, 0.8, -0.1, 0.44, -0.22); p.closePath(); }));
    const tuelle = um(pfad(p => { p.moveTo(-0.3, 0.52); p.bezierCurveTo(-0.62, 0.42, -0.54, 0.08, -0.82, -0.02); p.lineTo(-0.66, -0.24); p.bezierCurveTo(-0.4, -0.12, -0.42, 0.06, -0.24, 0.06); p.closePath(); })), kappe = um(setz(pfad(p => p.roundRect(-0.17, -0.06, 0.34, 0.13, 0.05)), lage(-0.755, -0.145, -0.93)));
    const henkel = um(pfad(p => { p.moveTo(0.02, -0.18); p.bezierCurveTo(0.0, -0.95, 0.98, -0.98, 0.72, 0.16); })), deckel = um(pfad(p => { p.moveTo(-0.12, -0.21); p.bezierCurveTo(-0.06, -0.4, 0.42, -0.4, 0.48, -0.21); p.closePath(); })), knopf = um(oval(0.18, -0.4, 0.07));
    const d = stoss(t, T / 2, 5, -0.74, -0.34, 0.12, -0.56, 0.17 + dr * 0.02).map(([x, y, s], i) => [x + (i % 2 ? 0.07 : -0.05), y, s * (i % 2 ? 0.8 : 1)]);
    qualmRand(c, d, L, W); zieh(c, henkel, "#fff", 0.12 + 2 * (L + W)); rand(c, [leib, tuelle, kappe, deckel, knopf], L, W); zieh(c, henkel, INK, 0.12 + 2 * L); zieh(c, henkel, "#3b4a78", 0.12); qualm(c, d, L);
    koerper(c, tuelle, "#d9252f", L, -0.4, 0.2, 0.5, false); form(c, kappe, "#ffb52e", L); form(c, knopf, "#ffb52e", L); koerper(c, deckel, "#ff5a4a", L, 0.18, -0.2, 0.34, false); koerper(c, leib, "#ee2f36", L, 0.18, 0.28, 0.6);
    c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.translate(-0.18, -0.78); if (r > 15) { c.save(); c.clip(pfad(p => p.rect(-1, 0.67, 2, 0.12))); fuell(c, pfad(p => p.rect(-0.3, 0.67, 0.96, 0.12)), "#ffb52e"); c.restore(); }
    c.save(); c.globalAlpha = 0.45; fuell(c, oval(-0.18, 0.36, 0.09, 0.06), "#ffb52e"); fuell(c, oval(0.5, 0.36, 0.09, 0.06), "#ffb52e"); c.restore();
    boeseAugen(c, L, 0.14, 0.12, 0.15, 0.2, sin(w * 4) * 0.008); const pf = oval(0.13, 0.47, 0.085 + dr * 0.012, 0.1); zieh(c, pf, INK, 1.7 * L); fuell(c, pf, "#5a0f2c"); c.restore(); c.restore();
  },
};
const C = {
  idee: "Vulkan: Lava schwappt über, Klumpen fliegen",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.5, w = t / T * TAU, zit = sin(w * 8) * 0.01, dr = 0.5 + 0.5 * cos(w);
    c.save(); c.scale(r, r); boden(c, 0, 0.88, 0.98); c.translate(zit, 0);
    const berg = pfad(p => { p.moveTo(-0.34, -0.24); p.bezierCurveTo(-0.42, 0.14, -0.6, 0.5, -0.84, 0.66); p.quadraticCurveTo(-0.9, 0.8, -0.74, 0.8); p.lineTo(0.74, 0.8); p.quadraticCurveTo(0.9, 0.8, 0.84, 0.66); p.bezierCurveTo(0.6, 0.5, 0.42, 0.14, 0.34, -0.24); p.closePath(); });
    const s = sin(w) * 0.03, lava = pfad(p => { p.moveTo(-0.4, -0.2); p.bezierCurveTo(-0.44, -0.4, -0.2, -0.42 - dr * 0.08, 0, -0.38 - dr * 0.14); p.bezierCurveTo(0.2, -0.42 - dr * 0.08, 0.44, -0.4, 0.4, -0.2); p.bezierCurveTo(0.46, -0.02, 0.5, 0.02 + s, 0.42, 0.06 + s); p.bezierCurveTo(0.33, 0.06 + s, 0.36, -0.06, 0.27, -0.06); p.bezierCurveTo(0.18, -0.06, 0.2, 0.02 - s, 0.1, 0.02 - s); p.bezierCurveTo(0.0, 0.02 - s, 0.04, -0.1, -0.08, -0.09); p.bezierCurveTo(-0.22, -0.08, -0.18, 0.12 - s, -0.33, 0.12 - s); p.bezierCurveTo(-0.48, 0.12 - s, -0.4, 0, -0.4, -0.2); p.closePath(); });
    const kl = [[-0.55, 0.05, 0.095], [0.55, 0.38, 0.105], [0.18, 0.72, 0.085], [-0.3, 0.55, 0.075]].map(([vx, o, g]) => { const u = (t / T + o) % 1, k = min(1, u * 8, (1 - u) * 6); return { k, p: oval(vx * (0.25 + u * 1.05), -0.42 - 1.75 * u + 2.1 * u * u, g * k) }; }).filter(q => q.k > 0.2);
    kl.forEach(q => zieh(c, q.p, "#fff", 2 * (L + W) * q.k)); rand(c, [berg, lava], L, W); kl.forEach(q => { const k = q.p; zieh(c, k, INK, 2 * L * q.k); fuell(c, k, "#ff8a1e"); c.save(); c.clip(k); c.translate(-0.025, -0.03); fuell(c, k, "#ffd23a"); c.restore(); });
    koerper(c, berg, "#c9243f", L, 0, 0.35, 0.8, false); if (r > 15) { c.save(); c.globalAlpha = 0.3; [[-0.6, 0.66, 0.1], [0.56, 0.58, 0.07], [0.66, 0.7, 0.05]].forEach(([x, y, q]) => fuell(c, oval(x, y, q, q * 0.6), "#5a0f2c")); c.restore(); }
    zieh(c, lava, INK, 2 * L); const g = c.createLinearGradient(0, -0.5, 0, 0.2); g.addColorStop(0, "#ffe04a"); g.addColorStop(0.5, "#ff9a1e"); g.addColorStop(1, "#ff6a1a"); fuell(c, lava, g); c.save(); c.globalAlpha = 0.85; fuell(c, oval(-0.24, -0.29, 0.09, 0.04, -0.3), "#fff"); c.restore();
    boeseAugen(c, L, 0, 0.32, 0.15, 0.22, sin(w * 4) * 0.008); knirsch(c, L, 0, 0.64, 0.26, 0.16, r, sin(w * 8) * 0.008); c.restore();
  },
};
export const varianten = [A, B, C];
