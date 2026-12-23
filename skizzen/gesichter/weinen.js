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

// ---------- Weinen: der Tropfen sitzt links (MX), rechts bleibt in der Pfuetze Platz fuer die Ente ----------
const BLAU = "#38b2ff", TEICH = "#1c74ea", NASS = "#8fe4ff", GISCHT = "#effdff", MX = -0.14, AUF = 0.63;
const PFUETZE = pfad(p => { p.moveTo(-0.98, 0.74); p.bezierCurveTo(-0.98, 0.58, -0.6, 0.56, -0.4, 0.58); p.bezierCurveTo(0, 0.52, 0.5, 0.54, 0.7, 0.58); p.bezierCurveTo(1.04, 0.6, 1.04, 0.82, 0.72, 0.86); p.bezierCurveTo(0.36, 0.95, -0.1, 0.88, -0.32, 0.92); p.bezierCurveTo(-0.66, 0.95, -0.98, 0.9, -0.98, 0.74); p.closePath(); });
const ENTE = pfad(p => { p.moveTo(-0.24, -0.1); p.quadraticCurveTo(-0.14, -0.01, -0.05, -0.06); p.arc(0.05, -0.18, 0.13, PI * 0.76, PI * 2.25); p.bezierCurveTo(0.26, 0.02, 0.15, 0.15, 0, 0.15); p.bezierCurveTo(-0.17, 0.15, -0.26, 0.05, -0.24, -0.1); p.closePath(); });

// Wasserbogen aus dem Augenwinkel (Seite s), am Auge duenn, unten breit, der Rand schwappt mit f. Gezeichnet wird nur a bis b: so schiesst er los und reisst ab
function strahl(s, a, b, puls, f, dick = 1, von = 0) {
  const X = [0.3, 0.42, 0.66, AUF], Y = [-0.04, -0.52 - puls, -0.5 - puls, 0.74], bez = (P, u, v = 1 - u) => v * v * v * P[0] + 3 * v * v * u * P[1] + 3 * v * u * u * P[2] + u * u * u * P[3], N = 16, re = [], li = [];
  for (let i = 0; i <= N; i++) {
    const u = a + (b - a) * i / N, x = bez(X, u), y = bez(Y, u), dx = bez(X, u + 0.01) - x, dy = bez(Y, u + 0.01) - y, l = Math.hypot(dx, dy), q = (0.035 + 0.085 * u) * dick, k = 0.045 * u * dick;
    const g = q + k * sin(u * 13 - f), h = q + k * sin(u * 11 - f + 2); re.push([s * (x + dy / l * g) + von, y - dx / l * g]); li.unshift([s * (x - dy / l * h) + von, y + dx / l * h]);
  }
  return pfad(p => { [...re, ...li].forEach(q => p.lineTo(...q)); p.closePath(); });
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
    const sch = abs(sin(w * 2.5 + 0.9)) * (1 - holt), z = sin(w * 8), st = 0.08 * sch - 0.02 * holt, nei = sin(w) * 0.12, puls = 0.05 * sin(w * 5);
    const von = u < 0.89 ? weich((u - 0.64) / 0.14) : 0, bis = u < 0.89 ? 1 : (u - 0.89) / 0.09, nass = von < 0.97 && bis > 0, platsch = u < 0.89 ? 1 - weich((u - 0.72) / 0.1) : weich((u - 0.96) / 0.04);
    c.save(); c.scale(r * 0.92, r * 0.92); boden(c, 0.88, 1);
    const leib = pfad(p => { const n = nei * 1.5; p.moveTo(n, -0.93); p.bezierCurveTo(0.03 + n * 0.5, -0.66, 0.49, -0.44, 0.49, 0.14); p.bezierCurveTo(0.49, 0.52, 0.27, 0.7, 0, 0.7); p.bezierCurveTo(-0.27, 0.7, -0.49, 0.52, -0.49, 0.14); p.bezierCurveTo(-0.49, -0.44, -0.14 + n * 0.4, -0.6, n, -0.93); p.closePath(); });
    const stauch = () => { c.translate(0, 0.7); c.scale(1 + st, 1 - st); c.translate(0, -0.7); }, bg = nass ? [-1, 1].map(s => strahl(s, von, min(1, bis), puls, w * 6)) : [], kr = platsch > 0.2 ? [-1, 1].map(s => krone(s * AUF, (0.16 + 0.05 * sin(w * 5 + s)) * platsch)) : [];
    // Spritzer springen am Aufprall nach aussen hoch
    const sp = [[-1, 0], [-1, 0.5], [1, 0.25]].map(([s, o]) => { const v = (u * 4 + o) % 1; return oval(s * (AUF + 0.12 + v * 0.05), 0.6 - 1.3 * v * (1 - v), 0.05 * min(1, v * 5, (1 - v) * 5) * platsch); }).filter(() => platsch > 0.5);
    const rand = 2 * (L + W); zieh(c, PFUETZE, "#fff", rand); c.translate(MX, 0); kr.forEach(p => zieh(c, p, "#fff", rand)); [...bg, ...sp].forEach(p => zieh(c, p, "#fff", rand)); c.save(); stauch(); zieh(c, leib, "#fff", rand); c.restore(); c.translate(-MX, 0);

    form(c, PFUETZE, TEICH, L); innen(c, PFUETZE, () => {
      c.save(); c.translate(0, 0.07); zieh(c, PFUETZE, "#6fc4ff", 0.09); c.restore(); // heller Uferrand
      [-1, 1].forEach(s => [0, 0.5].forEach(o => { const v = (u * 3 + o) % 1; c.globalAlpha = 1 - v; zieh(c, oval(MX + s * AUF, 0.76, 0.14 + v * 0.3, 0.05 + v * 0.1), "#fff", 0.05); c.globalAlpha = 1; }));
    });
    c.translate(MX, 0);
    c.save(); stauch(); koerper(c, leib, BLAU, L, 0, -0.05, 0.82); innen(c, leib, () => fuell(c, oval(0, 0.02, 0.4, 0.3), "#a9e6ff", 0.6)); fuell(c, oval(-0.17 + nei * 0.5, -0.47, 0.045, 0.12, 0.5), "#fff", 0.85);
    mund(c, L, 0.27 + holt * 0.08, 0.27 - 0.11 * holt, 0.18 + sch * 0.14 - holt * 0.06, z * 0.07);
    [-1, 1].forEach(s => {
      const hoch = holt * 0.09; zieh(c, pfad(p => { p.moveTo(s * 0.11, -0.39 - hoch); p.quadraticCurveTo(s * 0.2, -0.33 - hoch, s * 0.33, -0.24 - hoch); }), INK, L * 1.9);
      if (holt > 0.5) kullerauge(c, L, s * 0.21, -0.02, z * 0.012); else zieh(c, pfad(p => { p.moveTo(s * 0.1, -0.07); p.quadraticCurveTo(s * 0.21, 0.14, s * 0.34, -0.07); }), INK, L * 2.6);
    }); c.restore();
    kr.forEach(p => form(c, p, GISCHT, L * 0.7));
    bg.forEach((p, i) => { form(c, p, NASS, L); fuell(c, strahl(i * 2 - 1, von, min(1, bis), puls, w * 6 + 1, 0.42), "#fff"); }); sp.forEach(p => form(c, p, GISCHT, L * 0.7));
    kr.forEach((p, i) => fuell(c, oval((i ? 1 : -1) * AUF, 0.76, 0.13 * platsch, 0.06 * platsch), "#fff"));
    c.save(); c.translate(0.76 - MX + sin(w) * 0.015, 0.68 + sin(w * 2) * 0.025); c.scale(0.72, 0.72); c.rotate(sin(w * 2 + 1) * 0.13); // Ente
    [ENTE, oval(0.21, -0.15, 0.075, 0.042)].forEach(p => zieh(c, p, "#fff", rand));
    form(c, oval(0.21, -0.15, 0.075, 0.042), "#ff7a1a", L * 0.8); form(c, ENTE, "#ffd52e", L * 0.8); fuell(c, oval(0.09, -0.21, 0.032), INK); if (r > 15) zieh(c, pfad(p => p.arc(-0.04, 0.01, 0.08, 0.2, PI * 0.95)), "#f09a10", 0.04); c.restore();
    c.restore();
  },
};
export const varianten = [weinen];
