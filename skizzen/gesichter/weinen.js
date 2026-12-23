import { INK, TAU, shade } from "/js/ui/render/paint.js";

// ---------- Hilfen: Einheit ist r, die Kontur L liegt aussen um die Form, der weisse Rand W noch darum ----------
const { sin, PI, min, max, abs } = Math;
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

// ---------- Weinen ----------
const BLAU = "#1f5be0", NASS = "#8fe9ff", GISCHT = "#effdff";
const PFUETZE = pfad(p => { p.moveTo(-0.96, 0.74); p.bezierCurveTo(-0.96, 0.6, -0.6, 0.58, -0.4, 0.6); p.bezierCurveTo(0, 0.54, 0.5, 0.56, 0.66, 0.6); p.bezierCurveTo(1.0, 0.6, 1.0, 0.8, 0.7, 0.84); p.bezierCurveTo(0.36, 0.92, -0.1, 0.86, -0.32, 0.9); p.bezierCurveTo(-0.66, 0.93, -0.96, 0.88, -0.96, 0.74); p.closePath(); });
const ENTE = pfad(p => { p.moveTo(-0.24, -0.1); p.quadraticCurveTo(-0.14, -0.01, -0.05, -0.06); p.arc(0.05, -0.18, 0.13, PI * 0.76, PI * 2.25); p.bezierCurveTo(0.26, 0.02, 0.15, 0.15, 0, 0.15); p.bezierCurveTo(-0.17, 0.15, -0.26, 0.05, -0.24, -0.1); p.closePath(); });

// Wasserbogen aus dem Augenwinkel (Seite s): gezeichnet wird nur das Stueck von a bis b, so schiesst er los und reisst ab
function strahl(s, a, b, puls) {
  const X = [0.48, 0.55, 0.84, 0.79], Y = [-0.05, -0.66 - puls, -0.62 - puls, 0.72], bez = (P, u, v = 1 - u) => v * v * v * P[0] + 3 * v * v * u * P[1] + 3 * v * u * u * P[2] + u * u * u * P[3];
  return pfad(p => { for (let i = 0; i <= 14; i++) { const u = a + (b - a) * i / 14; p.lineTo(s * bez(X, u), bez(Y, u)); } });
}
// Spritzkrone um den Aufprall: zwei Zacken links und rechts vom Strahl
const krone = (x, h) => pfad(p => { p.moveTo(x - 0.15, 0.78); p.quadraticCurveTo(x - 0.17, 0.72, x - 0.185, 0.7 - h); p.quadraticCurveTo(x - 0.09, 0.67 - h * 0.4, x, 0.66); p.quadraticCurveTo(x + 0.09, 0.67 - h * 0.4, x + 0.185, 0.7 - h); p.quadraticCurveTo(x + 0.17, 0.72, x + 0.15, 0.78); p.closePath(); });
function mund(c, L, y, b, h, z) { // Heulmund mit Zunge; die Unterlippe bebt (z)
  const m = pfad(p => { p.moveTo(-b * 0.6, y); p.quadraticCurveTo(0, y - h * 0.4, b * 0.6, y); p.bezierCurveTo(b * 1.25, y + h * 0.5, b * 1.05, y + h, b * 0.55, y + h * (0.95 + z)); p.quadraticCurveTo(0, y + h * (0.72 - z), -b * 0.55, y + h * (0.95 - z)); p.bezierCurveTo(-b * 1.05, y + h, -b * 1.25, y + h * 0.5, -b * 0.6, y); p.closePath(); });
  form(c, m, "#4b1146", L * 0.9); innen(c, m, () => fuell(c, oval(0, y + h * 0.88, b * 0.72, h * 0.42), "#ff6f93"));
}
function kullerauge(c, L, x, y, z) { // grosses nasses Auge, kurz bevor es losgeht
  const a = oval(x, y, 0.19, 0.21); form(c, a, "#fff", L * 0.9);
  innen(c, a, () => { fuell(c, oval(x, y + 0.02, 0.145, 0.165), INK); fuell(c, oval(x - 0.055, y - 0.06 + z, 0.06), "#fff"); fuell(c, oval(x + 0.06, y + 0.05 - z, 0.03), "#fff"); fuell(c, oval(x, y + 0.23 + z, 0.24, 0.12), NASS); });
}

const weinen = {
  idee: "Tropfen heult zwei Bögen in seine Pfütze, eine Ente badet mit",
  draw(c, r, t) {
    // 0 bis 0.66 heulen in drei Schluchzern, dann reissen die Boegen ab, Kulleraugen, ab 0.9 schiesst es wieder los
    const L = linie(r), W = saum(r), T = 2, u = t / T % 1, w = u * TAU, holt = weich((u - 0.68) / 0.06) * (1 - weich((u - 0.88) / 0.04));
    const sch = abs(sin(w * 2.5 + 0.9)) * (1 - holt), z = sin(w * 8), st = 0.08 * sch - 0.02 * holt, nei = sin(w) * 0.12, puls = 0.05 * sin(w * 5), b = 0.135 + 0.02 * sin(w * 5 + 1);
    const von = u < 0.89 ? weich((u - 0.64) / 0.14) : 0, bis = u < 0.89 ? 1 : (u - 0.89) / 0.09, nass = von < 0.97 && bis > 0, platsch = u < 0.89 ? 1 - weich((u - 0.72) / 0.1) : weich((u - 0.96) / 0.04);
    c.save(); c.scale(r * 0.93, r * 0.93); boden(c, 0.88, 1);
    const leib = pfad(p => { const n = nei * 1.5; p.moveTo(n, -0.93); p.bezierCurveTo(0.03 + n * 0.5, -0.66, 0.49, -0.44, 0.49, 0.14); p.bezierCurveTo(0.49, 0.52, 0.27, 0.7, 0, 0.7); p.bezierCurveTo(-0.27, 0.7, -0.49, 0.52, -0.49, 0.14); p.bezierCurveTo(-0.49, -0.44, -0.14 + n * 0.4, -0.6, n, -0.93); p.closePath(); });
    const stauch = () => { c.translate(0, 0.7); c.scale(1 + st, 1 - st); c.translate(0, -0.7); }, bg = nass ? [-1, 1].map(s => strahl(s, von, min(1, bis), puls)) : [], kr = platsch > 0.2 ? [-1, 1].map(s => krone(s * 0.78, (0.16 + 0.05 * sin(w * 5 + s)) * platsch)) : [];
    const rand = 2 * (L + W); [PFUETZE, ...kr].forEach(p => zieh(c, p, "#fff", rand)); bg.forEach(p => zieh(c, p, "#fff", b + rand)); c.save(); stauch(); zieh(c, leib, "#fff", rand); c.restore();

    form(c, PFUETZE, NASS, L); innen(c, PFUETZE, () => {
      fuell(c, oval(0.04, 0.69, 0.52, 0.09), "#2f8fe0", 0.55); // Spiegelbild
      [-1, 1].forEach(s => [0, 0.5].forEach(o => { const v = (u * 3 + o) % 1; c.globalAlpha = 1 - v; zieh(c, oval(s * 0.79, 0.75, 0.12 + v * 0.3, 0.05 + v * 0.1), "#fff", 0.04); c.globalAlpha = 1; }));
    });
    c.save(); stauch(); koerper(c, leib, BLAU, L, 0, 0.16, 0.56); fuell(c, oval(-0.17 + nei * 0.5, -0.47, 0.045, 0.12, 0.5), "#fff", 0.85);
    mund(c, L, 0.27 + holt * 0.08, 0.27 - 0.11 * holt, 0.18 + sch * 0.14 - holt * 0.06, z * 0.07);
    [-1, 1].forEach(s => {
      const hoch = holt * 0.09; zieh(c, pfad(p => { p.moveTo(s * 0.11, -0.39 - hoch); p.quadraticCurveTo(s * 0.2, -0.33 - hoch, s * 0.33, -0.24 - hoch); }), INK, L * 1.8);
      if (holt > 0.5) kullerauge(c, L, s * 0.21, -0.02, z * 0.012); else zieh(c, pfad(p => { p.moveTo(s * 0.1, -0.07); p.quadraticCurveTo(s * 0.21, 0.14, s * 0.34, -0.07); }), INK, L * 2.3);
    }); c.restore();
    kr.forEach(p => form(c, p, GISCHT, L * 0.7));
    bg.forEach(p => zieh(c, p, INK, b + 2 * L)); bg.forEach(p => { zieh(c, p, NASS, b); c.save(); c.setLineDash([0.16, 0.2]); c.lineDashOffset = -(u * 8 % 1) * 0.36; zieh(c, p, "#fff", b * 0.42); c.restore(); });
    kr.forEach((p, i) => fuell(c, oval((i ? 1 : -1) * 0.79, 0.76, 0.13 * platsch, 0.06 * platsch), "#fff"));
    c.save(); c.translate(0.34 + sin(w) * 0.03, 0.7 + sin(w * 2) * 0.02); c.rotate(sin(w * 2 + 1) * 0.13); // Ente
    form(c, oval(0.21, -0.15, 0.075, 0.042), "#ff7a1a", L * 0.8); form(c, ENTE, "#ffd52e", L * 0.8); fuell(c, oval(0.09, -0.21, 0.032), INK); if (r > 15) zieh(c, pfad(p => p.arc(-0.04, 0.01, 0.08, 0.2, PI * 0.95)), "#f09a10", 0.04); c.restore();
    c.restore();
  },
};
export const varianten = [weinen];
