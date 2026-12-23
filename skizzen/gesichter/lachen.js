import { INK, TAU, shade } from "/js/ui/render/paint.js";

// ---------- Hilfen: Einheit ist r, die Kontur L liegt aussen um die Form, der weisse Rand W noch darum ----------
const { sin, cos, PI, min, max, abs } = Math;
const linie = r => max(0.052, 1.05 / r), saum = r => max(0.05, 0.8 / r);
const pfad = bau => { const p = new Path2D(); bau(p); return p; };
const oval = (x, y, a, b = a, rot = 0) => pfad(p => p.ellipse(x, y, max(0, a), max(0, b), rot, 0, TAU));
const zieh = (c, p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
const fuell = (c, p, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fill(p); c.globalAlpha = 1; };
const form = (c, p, col, L) => { zieh(c, p, INK, 2 * L); fuell(c, p, col); };
const innen = (c, p, mal) => { c.save(); c.clip(p); mal(); c.restore(); };
function boden(c, y, a) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(10,18,48,.5)"); g.addColorStop(1, "rgba(10,18,48,0)");
  c.save(); c.translate(0, y); c.scale(a, a * 0.16); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
// Koerper: Licht von oben links, Schattensichel unten rechts
function koerper(c, p, col, L, x, y, R) {
  const g = c.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.3);
  g.addColorStop(0, shade(col, 0.34)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.16)); form(c, p, g, L);
  innen(c, p, () => { const s = pfad(q => { q.rect(x - 3, y - 3, 6, 6); q.ellipse(x - R * 0.13, y - R * 0.16, R * 1.03, R * 1.03, 0, 0, TAU); }); c.globalAlpha = 0.2; c.fillStyle = shade(col, -0.75); c.fill(s, "evenodd"); });
}
const lage = (x, y, rot = 0, sx = 1, sy = sx) => new DOMMatrix([cos(rot) * sx, sin(rot) * sx, -sin(rot) * sy, cos(rot) * sy, x, y]);
const setz = (p, m) => { const q = new Path2D(); q.addPath(p, m); return q; };

// ---------- Feste Formen: Schale um den Boden 0/0, Deckel um sein Scharnier 0/0 ----------
const GELB = "#ffb71a", ROT = "#ef4636";
const SCHALE = pfad(p => { p.moveTo(-0.6, -0.56); p.bezierCurveTo(-0.62, -0.2, -0.36, 0, 0, 0); p.bezierCurveTo(0.36, 0, 0.62, -0.2, 0.6, -0.56); p.quadraticCurveTo(0, -0.48, -0.6, -0.56); p.closePath(); });
const DECKEL = pfad(p => { p.moveTo(-1.2, 0); p.bezierCurveTo(-1.22, -0.42, -0.94, -0.64, -0.6, -0.64); p.bezierCurveTo(-0.24, -0.64, 0.02, -0.42, 0, 0); p.quadraticCurveTo(-0.6, 0.07, -1.2, 0); p.closePath(); });
const FUSS = pfad(p => { p.moveTo(-0.13, 0.09); p.bezierCurveTo(-0.17, -0.16, 0.03, -0.16, 0.08, -0.05); p.bezierCurveTo(0.24, -0.06, 0.28, 0.09, 0.18, 0.09); p.closePath(); });
const TRAENE = pfad(p => { p.moveTo(-2, 0); p.quadraticCurveTo(-0.95, -0.35, -0.45, -0.89); p.arc(0, 0, 1, -2.04, 2.04); p.quadraticCurveTo(-0.95, 0.35, -2, 0); p.closePath(); });
const zaehne = (x, y, n, b, h) => pfad(p => { for (let i = 0; i < n; i++) p.roundRect(x + i * b, y, b, h, b * 0.3); });

// Lachtraene: schiesst bei u = 0 aus dem Augenwinkel, fliegt im Bogen und vergeht
function traene(q, u, vx, vy, s) {
  const k = min(1, 0.35 + u * 4, (1 - u) * 5);
  return { k, p: setz(TRAENE, lage(q.x + vx * u, q.y + vy * u + 2.1 * u * u, Math.atan2(vy + 4.2 * u, vx), s * k)) };
}
// Lachendes Auge: Bogen, auf dem Hoehepunkt zugekniffen (> <)
const auge = (x, y, s, kneif) => pfad(p => {
  if (kneif) { p.moveTo(x - s * kneif, y - s * 0.72); p.lineTo(x + s * kneif * 0.8, y); p.lineTo(x - s * kneif, y + s * 0.72); } else p.arc(x, y + s * 0.45, s, PI * 1.06, PI * 1.94);
});

const lachen = {
  idee: "Klappt vor Lachen auf: der Deckel hüpft, zwei dicke Lachtränen spritzen",
  draw(c, r, t) {
    // Drei Lacher je Runde, der letzte ist der groesste
    const L = linie(r), W = saum(r), T = 1.5, u = t / T % 1, w = u * TAU, ha = abs(cos(w * 1.5)), gross = u > 0.5 && u < 0.84, kraft = gross ? 1 : 0.72;
    const auf = 0.33 + ha * 0.33 * kraft, kip = sin(w) * 0.1, hop = ha * 0.05 * kraft, st = (1 - ha) * 0.07;
    c.save(); c.scale(r * 0.9, r * 0.9); c.translate(-0.08, 0.03); boden(c, 0.86, 0.7 - hop);
    const n = lage(kip * 0.3, 0.8 - hop, kip, 1 + st, 1 - st), m = n.multiply(lage(0.6, -0.57, auf));
    const schale = setz(SCHALE, n), deckel = setz(DECKEL, m), oben = setz(zaehne(-1.12, -0.08, 4, 0.225, 0.27), m), unten = setz(zaehne(-0.42, -0.7, 3, 0.24, 0.24), n);
    const vorn = lage(0.6, -0.57, auf).transformPoint(new DOMPoint(-1.17, -0.02));
    const rachen = setz(pfad(p => { p.moveTo(vorn.x, vorn.y); p.lineTo(0.56, -0.6); p.lineTo(0.5, -0.4); p.lineTo(-0.5, -0.4); p.quadraticCurveTo(-0.5, -0.6, vorn.x, vorn.y); p.closePath(); }), n);
    const fuesse = [-1, 1].map(s => { const heb = max(0, -s * kip) * 1.3; return setz(FUSS, lage(s * 0.32 + kip * 0.3, 0.8 - heb, -s * heb * 1.5, s * 1.1, 1.1)); });
    const ecke = x => m.transformPoint(new DOMPoint(x, -0.27)), flug = o => (t / 0.75 + o) % 1;
    const tr = [traene(ecke(-1.2), flug(0.3), -0.4, -1.1, 0.14), traene(ecke(0.02), flug(0.75), 0.2, -1.3, 0.14)].filter(q => q.k > 0.3);

    [schale, deckel, rachen, ...fuesse].forEach(p => zieh(c, p, "#fff", 2 * (L + W))); tr.forEach(q => zieh(c, q.p, "#fff", 2 * (L + W) * q.k));
    fuesse.forEach(p => form(c, p, ROT, L)); form(c, rachen, "#6d1230", L);
    innen(c, rachen, () => { const z = 0.13 + ha * 0.17 * kraft, zu = setz(pfad(p => { p.moveTo(-0.5, -0.4); p.bezierCurveTo(-0.52, -0.6 - z, -0.2, -0.62 - z, -0.02, -0.56 - z * 0.5); p.bezierCurveTo(0.2, -0.6 - z * 0.7, 0.46, -0.6, 0.44, -0.4); p.closePath(); }), n); form(c, zu, "#ff6f8d", L * 0.7); });
    [oben, unten].forEach(p => form(c, p, "#fff", L * 0.75)); koerper(c, schale, GELB, L, 0, 0.42, 0.66); koerper(c, deckel, GELB, L, 0.02, -0.12, 0.66);

    c.save(); c.transform(n.a, n.b, n.c, n.d, n.e, n.f); [-0.4, 0.4].forEach(x => fuell(c, oval(x, -0.33, 0.12, 0.085), "#ff4a3d", 0.6)); c.restore();
    c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
    [[-0.86, 1], [-0.36, -1]].forEach(([x, s]) => zieh(c, auge(x, -0.29, 0.165, gross && s), INK, L * 2.4));
    fuell(c, oval(-0.88, -0.52, 0.11, 0.045, -0.5), "#fff", 0.85); c.restore();
    tr.forEach(({ p, k }) => { form(c, p, "#5fd0ff", L * k); if (r > 13) innen(c, p, () => { c.translate(-0.03, -0.035); fuell(c, p, "#d3f6ff"); }); });
    c.restore();
  },
};
export const varianten = [lachen];
