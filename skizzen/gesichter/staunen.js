import { INK, TAU, shade } from "/js/ui/render/paint.js";

// ---------- Hilfen: Einheit ist r, die Kontur L liegt aussen um die Form, der weisse Rand W noch darum ----------
const { sin, cos, PI, min, max } = Math;
const linie = r => max(0.052, 1.05 / r), saum = r => max(0.05, 0.8 / r);
const pfad = bau => { const p = new Path2D(); bau(p); return p; };
const oval = (x, y, a, b = a, rot = 0) => pfad(p => p.ellipse(x, y, max(0, a), max(0, b), rot, 0, TAU));
const weich = u => { u = min(1, max(0, u)); return u * u * (3 - 2 * u); };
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

// ---------- Staunen ----------
const TUERKIS = "#18c4ae", LILA = "#3d1450";
// Ablauf 0..1: offen (Standbild), schnappt zu, kurze Ruhe, schiesst mit Nachfedern auf. 0 = zu, 1 = offen, darueber = Schwung
function schwung(u) {
  u = (u + 1) % 1; if (u < 0.7) return 1; if (u < 0.78) return 1 - weich((u - 0.7) / 0.08); if (u < 0.83) return 0;
  const v = (u - 0.83) / 0.17; return 1 - Math.exp(-v * 5) * cos(v * TAU * 1.5) * (1 - v);
}
// Feder von (x, y) nach (X, Y): vorn helle Schraegen, hinten dunkle, Luecken bleiben offen
const feder = (x, y, X, Y, teil) => pfad(p => { const dx = X - x, dy = Y - y, l = Math.hypot(dx, dy) || 1, n = 8, q = i => { const u = i / n, k = (i % 2 ? 1 : -1) * 0.12; return [x + dx * u - dy / l * k, y + dy * u + dx / l * k]; }; for (let i = teil; i < n; i += 2) { p.moveTo(...q(i)); p.lineTo(...q(i + 1)); } });
const stern = (x, y, s) => pfad(p => { for (let i = 0; i < 8; i++) { const a = i * PI / 4, k = i % 2 ? s * 0.42 : s; p.lineTo(x + sin(a) * k, y - cos(a) * k); } p.closePath(); });
function auge(c, L, x, y, s, r) { // grosse Pupille mit Sternglanz
  const o = oval(x, y, s, s * 1.05), q = s * 0.62; form(c, o, "#fff", L); innen(c, o, () => fuell(c, pfad(p => { p.rect(x - 1, y - 1, 2, 2); p.ellipse(x - s * 0.12, y - s * 0.14, s, s * 1.05, 0, 0, TAU, true); }), "#b4c6ea", 0.6));
  fuell(c, oval(x, y, q), INK); fuell(c, stern(x - q * 0.24, y - q * 0.26, max(q * 0.62, 0.7 / r)), "#fff"); fuell(c, oval(x + q * 0.42, y + q * 0.42, q * 0.17), "#fff");
}

const staunen = {
  idee: "Augen schießen auf Federn heraus, der Kiefer knallt auf den Boden",
  draw(c, r, t) {
    const L = linie(r), W = saum(r), T = 1.9, u = t / T % 1, w = u * TAU, f = schwung(u), g = min(1.06, schwung(u - 0.03)), auf = max(0, min(1, f)), rand = 2 * (L + W), y0 = 0.2 * (1 - f), o = 0.05 + y0;
    c.save(); c.scale(r * 0.93, r * 0.93); boden(c, 0.88, 0.9);
    const v = (u - 0.85) / 0.15; // weicher Staub, wenn der Kiefer aufschlaegt: fliegt auseinander und verblasst
    if (v > 0) fuell(c, pfad(p => [-1, 1].forEach(s => [[0.24, 0.02, 0.13], [0.33, 0.2, 0.1], [0.14, 0.24, 0.09]].forEach(([x, y, q]) => { const X = s * (0.58 + x * weich(v * 1.8)), Y = 0.76 - y * v, R = q * (0.7 + 0.4 * v); p.moveTo(X + R, Y); p.arc(X, Y, R, 0, TAU); }))), "#c3d2f0", 0.95 * (1 - v * v * v));
    // Schmaler Schaedel, breiter heruntergeklappter Kiefer
    const kb = 0.5 + 0.14 * auf, kopf = pfad(p => { p.moveTo(0, o); p.bezierCurveTo(0.3, o - 0.02, 0.46, o + 0.04, 0.46, o + 0.22); p.bezierCurveTo(0.46, 0.5, kb, 0.5, kb, 0.66); p.quadraticCurveTo(kb, 0.84, kb - 0.2, 0.84); p.lineTo(0.2 - kb, 0.84); p.quadraticCurveTo(-kb, 0.84, -kb, 0.66); p.bezierCurveTo(-kb, 0.5, -0.46, 0.5, -0.46, o + 0.22); p.bezierCurveTo(-0.46, o + 0.04, -0.3, o - 0.02, 0, o); p.closePath(); });
    const aug = [[-1, 0.32, 0.55, 0.3], [1, 0.24, 0.76, 0.27]].map(([s, dx, dy, e]) => ({ hx: s * 0.22, hy: o + 0.13, x: s * (0.21 + dx * g) + sin(w * 2 + s) * 0.02 * auf, y: o + 0.02 - dy * g + sin(w * 4 + s) * 0.015 * auf, e: 0.2 + (e - 0.2) * auf }));
    const [hinten, vorn] = [0, 1].map(k => aug.map(a => feder(a.hx, a.hy, a.x, a.y, k))), fed = [...hinten, ...vorn];
    [kopf, ...aug.map(a => oval(a.x, a.y, a.e, a.e * 1.05))].forEach(p => zieh(c, p, "#fff", rand)); fed.forEach(p => zieh(c, p, "#fff", 0.07 + rand));

    koerper(c, kopf, TUERKIS, L, 0, 0.42, 0.62);
    const oben = 0.32 + y0 * 1.7, mb = 0.24 + 0.14 * auf, my = 0.79 - 0.05 * (1 - auf), mund = pfad(p => { p.moveTo(0, oben); p.bezierCurveTo(mb * 0.9, oben, mb * 0.75, oben + 0.1 * auf, mb, my - 0.2 * auf); p.bezierCurveTo(mb * 1.25, my, mb * 0.6, my, 0, my); p.bezierCurveTo(-mb * 0.6, my, -mb * 1.25, my, -mb, my - 0.2 * auf); p.bezierCurveTo(-mb * 0.75, oben + 0.1 * auf, -mb * 0.9, oben, 0, oben); p.closePath(); });
    form(c, mund, LILA, L); innen(c, mund, () => { fuell(c, oval(0, 0.8, mb * 0.8, 0.17 * auf), "#ff6f8d"); if (auf > 0.4) fuell(c, pfad(p => p.roundRect(-0.17, oben - 0.1, 0.34, 0.2, 0.05)), "#fff"); });
    aug.forEach(a => fuell(c, oval(a.hx, a.hy, 0.17, 0.1), INK)); fed.forEach(p => zieh(c, p, INK, 0.07 + 1.4 * L)); hinten.forEach(p => zieh(c, p, "#c46a12", 0.07)); vorn.forEach(p => zieh(c, p, "#ffc22e", 0.07));
    aug.forEach(a => auge(c, L, a.x, a.y, a.e, r)); c.restore();
  },
};
export const varianten = [staunen];
