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
// Traene: runder Bauch vorn, Spitze hinten, a = Flugrichtung
const traene = (x, y, s, a) => setz(pfad(p => { p.moveTo(-1.9, 0); p.quadraticCurveTo(-0.9, -0.35, -0.45, -0.89); p.arc(0, 0, 1, -2.04, 2.04); p.quadraticCurveTo(-0.9, 0.35, -1.9, 0); p.closePath(); }), lage(x, y, a, s));
// Spritzbogen: n Traenen fliegen von (x0, y0) mit (vx, vy) und Schwere g, nahtlose Schleife
function spritzer(t, T, n, x0, y0, vx, vy, g, s, ph = 0) {
  return Array.from({ length: n }, (_, i) => { const u = (((t / T + i / n + ph) % 1) + 1) % 1, k = min(1, u * 7, (1 - u) * 5), f = 1 + (i % 2 ? -0.13 : 0.08); return { k, p: traene(x0 + vx * f * u, y0 + vy * f * u + g * u * u, s * k * (i % 2 ? 0.8 : 1.12), Math.atan2(vy * f + 2 * g * u, vx * f)) }; }).filter(q => q.k > 0.25);
}
const nassRand = (c, ps, L, W) => ps.forEach(({ p, k }) => zieh(c, p, "#fff", 2 * (L + W) * k));
function nass(c, ps, L, r) { ps.forEach(({ p, k }) => { zieh(c, p, INK, 2 * L * k); fuell(c, p, "#5fd0ff"); if (r > 15) { c.save(); c.clip(p); c.translate(-0.025, -0.03); fuell(c, p, "#c9f3ff"); c.restore(); } }); }
function lachmund(c, L, b, h) { // Oberkante gebogen, tiefer Bauch, Zaehne und Zunge
  const m = pfad(p => { p.moveTo(-b, 0); p.quadraticCurveTo(0, 0.09, b, 0); p.bezierCurveTo(b * 0.98, h * 0.8, b * 0.5, h, 0, h); p.bezierCurveTo(-b * 0.5, h, -b * 0.98, h * 0.8, -b, 0); p.closePath(); });
  zieh(c, m, INK, 1.7 * L); fuell(c, m, "#6d1230"); c.save(); c.clip(m); fuell(c, oval(b * 0.08, h * 1.06, b * 0.62, h * 0.45), "#ff6f8d");
  fuell(c, pfad(p => { p.moveTo(-b, -0.1); p.lineTo(b, -0.1); p.lineTo(b, h * 0.2); p.quadraticCurveTo(0, h * 0.2 + 0.09, -b, h * 0.2); p.closePath(); }), "#fff"); c.restore();
}
const kneif = (c, x, y, s, k, L) => zieh(c, pfad(p => { p.moveTo(x - s * k, y - s * 0.75); p.lineTo(x + s * k * 0.75, y); p.lineTo(x - s * k, y + s * 0.75); }), INK, L * 1.9); // > und <
const bogen = (c, x, y, s, L) => zieh(c, pfad(p => p.arc(x, y + s * 0.4, s, PI * 1.08, PI * 1.92)), INK, L * 2);
const backe = (c, x, y, s, col = "#ff3d6e") => { c.save(); c.globalAlpha = 0.42; fuell(c, oval(x, y, s, s * 0.68), col); c.restore(); };

const A = {
  idee: "Kugelt sich: runder Bauch kippt, Tränen im Bogen",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.6, w = t / T * TAU, kip = cos(w) * 0.27, ha = abs(sin(w * 2 + 0.9)), R = 0.6;
    c.save(); c.scale(r * 0.96, r * 0.96); boden(c, kip * 0.4, 0.85, 0.66);
    const m = lage(kip * 0.42, 0.74 - R * (1 - ha * 0.035), kip, 1 + ha * 0.035, 1 - ha * 0.045), leib = oval(0, 0, R);
    const fuss = s => { const heb = max(0, s * -kip) * 1.1; return setz(pfad(p => { p.moveTo(-0.13, 0.08); p.bezierCurveTo(-0.16, -0.14, 0.02, -0.14, 0.07, -0.05); p.bezierCurveTo(0.2, -0.05, 0.24, 0.08, 0.16, 0.08); p.closePath(); }), lage(kip * 0.42 + s * (0.33 + heb * 0.35), 0.74 - heb * 0.9, -s * heb * 1.6, s * 1.12, 1.12)); };
    const fuesse = [fuss(-1), fuss(1)], tr = [-1, 1].flatMap(s => { const q = m.transformPoint(new DOMPoint(s * 0.47, -0.24)); return spritzer(t, 0.8, 3, q.x, q.y, s * 0.3, -2.1, 3.5, 0.09, s > 0 ? 0.13 : 0); }), voll = setz(leib, m);
    rand(c, [voll, ...fuesse], L, W); nassRand(c, tr, L, W); fuesse.forEach(f => form(c, f, "#e2403f", L));
    c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.rotate(-kip); koerper(c, leib, "#ff8a2b", L, 0, 0, R); c.rotate(kip);
    kneif(c, -0.25, -0.17, 0.125, 1, L); kneif(c, 0.25, -0.17, 0.125, -1, L); backe(c, -0.42, 0.05, 0.1); backe(c, 0.42, 0.05, 0.1);
    c.translate(0, 0.03); lachmund(c, L, 0.33, 0.35 + ha * 0.08); c.restore(); nass(c, tr, L, r); c.restore();
  },
};
const B = {
  idee: "Liegt am Rücken: Beine strampeln, Fontäne nach oben",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.2, w = t / T * TAU, ha = abs(sin(w * 2 + 0.7)), wipp = sin(w) * 0.07;
    c.save(); c.scale(r * 0.94, r * 0.94); boden(c, -0.02, 0.83, 0.85);
    const leib = pfad(p => { p.moveTo(-0.72, 0.3); p.bezierCurveTo(-0.74, -0.08, -0.36, -0.24, -0.05, -0.12); p.bezierCurveTo(0.2, -0.03, 0.62, 0.06, 0.62, 0.42); p.bezierCurveTo(0.62, 0.68, 0.4, 0.76, 0, 0.76); p.bezierCurveTo(-0.46, 0.76, -0.7, 0.66, -0.72, 0.3); p.closePath(); });
    const m = lage(0, 0.76, wipp, 1 + ha * 0.03, 1 - ha * 0.05), um = q => setz(setz(q, lage(0, -0.76)), m), voll = um(leib);
    const bein = (x, y, ph, k) => { const a = -PI / 2 + 0.12 + k * 0.24 + sin(w * 2 + ph) * 0.2, l = 0.42 + sin(w * 2 + ph + 1) * 0.05, ex = x + cos(a) * l, ey = y + sin(a) * l; return { weg: um(pfad(p => { p.moveTo(x, y); p.lineTo(ex, ey); })), schuh: um(setz(pfad(p => { p.moveTo(-0.11, -0.12); p.lineTo(0.09, -0.12); p.bezierCurveTo(0.11, -0.03, 0.27, -0.05, 0.25, 0.1); p.lineTo(-0.11, 0.1); p.closePath(); }), lage(ex, ey, a - PI / 2, -0.95 * k, 0.95))) }; };
    const beine = [bein(0.5, 0.2, PI, 1), bein(0.3, 0.1, 0, -1)], q = m.transformPoint(new DOMPoint(-0.36, -0.7));
    const tr = [...spritzer(t, 0.6, 2, q.x - 0.1, q.y - 0.05, -0.42, -2.3, 2.5, 0.1), ...spritzer(t, 0.6, 2, q.x + 0.1, q.y - 0.05, 0.16, -2.6, 2.4, 0.1, 0.25)];
    const schlag = max(0, sin(w * 2)), hand = oval(0.02 + schlag * 0.03, 0.72 - schlag * 0.22, 0.12, 0.1);
    beine.forEach(b => zieh(c, b.weg, "#fff", 0.16 + 2 * (L + W))); rand(c, [voll, hand, ...beine.map(b => b.schuh)], L, W); nassRand(c, tr, L, W);
    beine.forEach(b => { zieh(c, b.weg, INK, 0.15 + 2 * L); zieh(c, b.weg, "#e33d86", 0.15); form(c, b.schuh, "#ffc62e", L); });
    koerper(c, voll, "#ff62a8", L, -0.1, 0.3, 0.62, false); nass(c, tr, L, r);
    c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.translate(-0.3, -0.42); c.rotate(-0.62); bogen(c, -0.2, -0.13, 0.11, L); bogen(c, 0.2, -0.13, 0.11, L); backe(c, -0.33, 0.03, 0.08, "#d4004f"); backe(c, 0.34, 0.03, 0.08, "#d4004f"); c.translate(0, 0.02); lachmund(c, L, 0.26, 0.27 + ha * 0.06); c.restore();
    form(c, hand, "#ff62a8", L); c.save(); c.globalAlpha = 0.8; fuell(c, oval(-0.6, 0.12, 0.05, 0.1, 0.45), "#fff"); c.restore(); c.restore();
  },
};
const C = {
  idee: "Klappt vor Lachen auf: der Deckel hüpft, die Zunge flattert",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.4, w = t / T * TAU, ha = abs(cos(w * 1.5)), auf = 0.3 + ha * 0.3, R = 0.6, rot = sin(w) * 0.06;
    c.save(); c.scale(r * 0.93, r * 0.93); c.translate(-0.03, 0.02); boden(c, 0, 0.84, 0.66);
    const n = lage(0, 0.78, rot, 1, 1), nn = p => setz(setz(p, lage(0, -0.78)), n);
    const unten = nn(pfad(p => { p.moveTo(-R, 0.2); p.bezierCurveTo(-R, 0.58, -0.36, 0.76, 0, 0.76); p.bezierCurveTo(0.36, 0.76, R, 0.58, R, 0.2); p.closePath(); }));
    const hoch = setz(pfad(p => { p.moveTo(-1.2, 0); p.bezierCurveTo(-1.2, -0.42, -0.94, -0.62, -0.6, -0.62); p.bezierCurveTo(-0.24, -0.62, 0, -0.42, 0, 0); p.closePath(); }), lage(0.6, 0.18, auf)), kopf = nn(hoch), mh = n.multiply(lage(0, -0.78)).multiply(lage(0.6, 0.18, auf));
    const e = lage(0.6, 0.18, auf).transformPoint(new DOMPoint(-1.13, 0)), rachen = nn(pfad(p => { p.moveTo(e.x, e.y); p.lineTo(0.58, 0.18); p.lineTo(0.55, 0.3); p.lineTo(-0.55, 0.3); p.quadraticCurveTo(-0.38, 0, e.x, e.y); p.closePath(); }));
    const au = [mh.transformPoint(new DOMPoint(-1.17, -0.3)), mh.transformPoint(new DOMPoint(-0.06, -0.32))];
    const tr = [...spritzer(t, 0.7, 2, au[0].x, au[0].y, -0.3, -1.3, 2.7, 0.1), ...spritzer(t, 0.7, 2, au[1].x, au[1].y, 0.27, -1.7, 2.7, 0.1, 0.2)];
    rand(c, [unten, kopf, rachen], L, W); nassRand(c, tr, L, W); form(c, rachen, "#5a0f2c", L); koerper(c, unten, "#6fd43a", L, 0, 0.2, R, false);
    const zu = nn(pfad(p => { const z = 0.1 + ha * 0.1; p.moveTo(-0.36, 0.24); p.bezierCurveTo(-0.4, 0.16 - z, -0.14, 0.12 - z, 0, 0.14 - z * 0.4); p.bezierCurveTo(0.2, 0.08, 0.36, 0.14, 0.36, 0.24); p.closePath(); })); form(c, zu, "#ff6f8d", L * 0.8);
    form(c, nn(pfad(p => p.roundRect(-R, 0.2, R * 2, 0.12, 0.05))), "#fff", L * 0.8); if (r > 15) for (let i = -2; i < 3; i++) zieh(c, nn(pfad(p => { p.moveTo(i * 0.2, 0.21); p.lineTo(i * 0.2, 0.31); })), "#a9b6d3", 0.03);
    koerper(c, kopf, "#6fd43a", L, 0, -0.1, 0.62, false); c.save(); c.transform(mh.a, mh.b, mh.c, mh.d, mh.e, mh.f);
    const zahn = pfad(p => p.roundRect(-1.19, -0.09, 1.0, 0.12, 0.05)); form(c, zahn, "#fff", L * 0.8); if (r > 15) for (let i = 1; i < 5; i++) zieh(c, pfad(p => { p.moveTo(-1.19 + i * 0.2, -0.08); p.lineTo(-1.19 + i * 0.2, 0.02); }), "#a9b6d3", 0.03);
    bogen(c, -0.83, -0.31, 0.12, L); bogen(c, -0.4, -0.31, 0.12, L); backe(c, -1.0, -0.17, 0.08, "#f6ff8a"); backe(c, -0.22, -0.17, 0.08, "#f6ff8a"); c.globalAlpha = 0.8; fuell(c, oval(-0.92, -0.49, 0.1, 0.045, -0.6), "#fff"); c.restore();
    nass(c, tr, L, r); c.restore();
  },
};
export const varianten = [A, B, C];
