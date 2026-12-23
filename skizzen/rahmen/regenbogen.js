// Rahmen "Regenbogen": Bogen über dem Kopf, zwei Wolken (eine zwinkert), kleine Sonne. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin, FARBEN = ["#ff4b5c", "#ff9a2e", "#ffdc3a", "#42cf6b", "#35b4ff", "#9b6bff"];
const V = (idee, fn) => ({ idee, draw(c, f, x, y, r, t, lw, L) { c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(c, t ?? 0, lw / r, L, r < 24); c.restore(); } });
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function sticker(c, pfade, lw) { for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) pfade.forEach(p => { p(c); strich(c, lw * w, col); }); }
/** Bauschige Wolke, Breite etwa 2 s. auge: 1 offen, 0 zu (zwinkert mit dem Auge zur Mitte) */
function wolke(c, x, y, s, lw, { auge = 1, sx = 1, sy = 1, dir = 1, klein, mund = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * sx * dir, s * sy); lw /= s;
  const p = k => { k.beginPath(); k.moveTo(-0.72, 0.55); k.bezierCurveTo(-1.12, 0.55, -1.16, -0.02, -0.76, -0.08); k.bezierCurveTo(-0.82, -0.56, -0.3, -0.7, -0.12, -0.45); k.bezierCurveTo(0.08, -0.92, 0.74, -0.72, 0.66, -0.2); k.bezierCurveTo(1.16, -0.2, 1.14, 0.55, 0.72, 0.55); k.quadraticCurveTo(0.42, 0.74, 0.12, 0.57); k.quadraticCurveTo(-0.3, 0.76, -0.72, 0.55); k.closePath(); };
  sticker(c, [p], lw); p(c); c.fillStyle = "#bcdcfb"; c.fill(); c.save(); p(c); c.clip(); c.translate(-0.05, -0.17); p(c); c.fillStyle = "#fff"; c.fill(); c.restore();
  if (!klein) { c.beginPath(); c.arc(0.26, -0.3, 0.27, -1.1, 0.5); strich(c, lw * 0.6, "#a9cdf0"); }
  const g = klein ? 1.35 : 1; // Gesicht
  for (const d of [-1, 1]) {
    const ex = d * 0.29 * g, zu = d > 0 ? auge : 1; c.fillStyle = "#ff9db4"; c.beginPath(); c.ellipse(d * 0.52, 0.24, 0.13, 0.09, 0, 0, TAU); c.fill();
    if (zu < 0.4) { c.beginPath(); c.moveTo(ex - 0.14, 0.03); c.quadraticCurveTo(ex, -0.15, ex + 0.14, 0.03); strich(c, Math.max(lw * 0.9, 0.075), INK); }
    else { c.beginPath(); c.ellipse(ex, 0, 0.105 * g, 0.15 * g * zu, 0, 0, TAU); c.fillStyle = INK; c.fill(); circ(c, ex - 0.035, -0.055, 0.045 * g); c.fillStyle = "#fff"; c.fill(); }
  }
  c.beginPath(); c.moveTo(-0.13, 0.2); c.quadraticCurveTo(0, 0.2 + 0.2 * mund, 0.13, 0.2); if (mund > 1.2) { c.closePath(); c.fillStyle = "#d43a5a"; c.fill(); } strich(c, Math.max(lw * 0.8, 0.06), INK);
  c.restore();
}
/** Sonne mit runden Zacken; zacken = Länge außen */
function sonne(c, x, y, s, t, lw, { n = 9, zacken = 1.55, gesicht = true, dreh = 0.35, froh = 0 } = {}) {
  c.save(); c.translate(x, y); const a0 = t * dreh, st = k => { k.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, h = TAU / n / 2, z = s * zacken * (i % 2 && n % 2 === 0 ? 0.88 : 1); k.lineTo(cos(a - h) * s * 1.02, sin(a - h) * s * 1.02); k.quadraticCurveTo(cos(a - h * 0.35) * z, sin(a - h * 0.35) * z, cos(a) * z, sin(a) * z); k.quadraticCurveTo(cos(a + h * 0.35) * z, sin(a + h * 0.35) * z, cos(a + h) * s * 1.02, sin(a + h) * s * 1.02); } k.closePath(); };
  sticker(c, [st], lw); st(c); c.fillStyle = "#ff9d1f"; c.fill(); circ(c, 0, 0, s); const g = c.createRadialGradient(-s * 0.35, -s * 0.4, 0, 0, 0, s); g.addColorStop(0, "#fff6b8"); g.addColorStop(0.55, "#ffdb3d"); g.addColorStop(1, "#ffc21f"); c.fillStyle = g; c.fill(); strich(c, lw * 0.6, INK);
  if (gesicht) { for (const d of [-1, 1]) { if (froh) { c.beginPath(); c.arc(d * s * 0.36, 0, s * 0.17, PI, 0); strich(c, s * 0.11, INK); } else { c.beginPath(); c.ellipse(d * s * 0.36, -s * 0.08, s * 0.12, s * 0.18, 0, 0, TAU); c.fillStyle = INK; c.fill(); } } c.beginPath(); c.arc(0, s * 0.18, s * 0.3, 0.25, PI - 0.25); strich(c, s * 0.12, INK); }
  c.restore();
}
/** Regenbogen aus geraden Bändern; r(a, k): Radius der Bandgrenze k = 0 (außen) bis 6 (innen) */
function bogen(c, a0, a1, r, lw, klein) {
  const N = 60, seite = (k, rueck) => { for (let i = 0; i <= N; i++) { const a = rueck ? a1 + (a0 - a1) * i / N : a0 + (a1 - a0) * i / N, R = r(a, k); c.lineTo(cos(a) * R, sin(a) * R); } };
  const ganz = () => { c.beginPath(); seite(0); seite(6, true); c.closePath(); }; ganz(); strich(c, lw * 3.6, "#fff"); strich(c, lw * 1.7, INK);
  for (let k = 0; k < 6; k += klein ? 1 : 1) { c.beginPath(); seite(k); seite(Math.min(6, k + 1.15), true); c.closePath(); c.fillStyle = FARBEN[k]; c.fill(); }
  return ganz;
}
/** Glanz, der weich über den Bogen läuft (kein Blitzen) */
function glanz(c, ganz, a, breite, R, alpha = 0.7) { c.save(); ganz(); c.clip(); c.fillStyle = "#fff"; c.globalAlpha = alpha / 7; for (let i = 1; i <= 9; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a - breite * i / 9, a + breite * i / 9); c.closePath(); c.fill(); } c.restore(); }
const zwinkern = (t, takt, bei, dauer = 0.45) => { const u = (((t - bei) % takt) + takt) % takt; return u > dauer ? 1 : 1 - Math.min(1, Math.min(u, dauer - u) * 14); };
const weich = u => u * u * (3 - 2 * u);
function funke(c, x, y, s, col) { if (s < 0.01) return; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fillStyle = col; c.fill(); }

const A = V("Breiter Bogen auf zwei Wolken, rechts zwinkert eine; Glanz läuft über die Farben", (c, t, lw, L, klein) => {
  if (L === "back") {
    const ganz = bogen(c, PI - 0.72, TAU + 0.72, (a, k) => 1.43 - k * 0.0717, lw, klein); if (!klein) { c.beginPath(); c.arc(0, 0, 1.385, PI * 1.12, PI * 1.34); strich(c, 0.03, "rgba(255,255,255,.75)"); }
    const u = (t % 4) / 2.2; if (u < 1) glanz(c, ganz, PI - 0.9 + u * 5, 0.26, 1.6);
    return;
  }
  sonne(c, cos(-0.86) * 1.22, sin(-0.86) * 1.22, 0.155, t, lw, { gesicht: !klein, froh: zwinkern(t, 4, 2) < 0.4 });
  const at = sin(t * 1.7) * 0.03;
  wolke(c, -0.97, 0.72 + at * 0.6, 0.35, lw, { klein, sx: 1 + at, sy: 1 - at }); wolke(c, 0.97, 0.75 - at * 0.6, 0.33, lw, { klein, dir: -1, sx: 1 - at, sy: 1 + at, auge: zwinkern(t, 4, 2), mund: zwinkern(t, 4, 2) < 0.4 ? 1.7 : 1 });
});

const B = V("Schlanker Bogen fast ganz herum; zwischen zwei Wolken geht unterm Kinn die Sonne auf, sie stupsen sich, eine zwinkert", (c, t, lw, L, klein) => {
  const p = t % 3.2, stups = p < 1.3 ? sin(p / 1.3 * PI) ** 2 : 0, z = zwinkern(t, 3.2, 0.42, 0.55);
  if (L === "back") {
    const ganz = bogen(c, PI - 1.0, TAU + 1.0, (a, k) => 1.36 - k * 0.057, lw, klein), u = p / 2.2; if (u < 1) { glanz(c, ganz, PI - 1.2 + u * 3.4, 0.2, 1.5); glanz(c, ganz, 1.2 - u * 3.4, 0.2, 1.5); }
    return;
  }
  sonne(c, 0, 1.13 - stups * 0.07, 0.21, t, lw, { n: 12, zacken: 1.5, dreh: 0.25, froh: stups > 0.35, gesicht: !klein });
  const dx = 0.07 * (1 - stups), q = stups * 0.05;
  wolke(c, 0.5 + dx, 1.12, 0.31, lw, { klein, dir: -1, sx: 1 - q, sy: 1 + q, auge: z, mund: z < 0.4 ? 1.7 : 1 }); wolke(c, -0.5 - dx, 1.12, 0.32, lw, { klein, sx: 1 - q, sy: 1 + q });
});

const C = V("Schwungband: der Regenbogen wächst von der kleinen zur großen Wolke, die Sonne rutscht darauf und wird empfangen", (c, t, lw, L, klein) => {
  const a0 = PI - 0.62, a1 = TAU + 0.62, u = ((t / 5 + 0.42) % 1), f = Math.min(1, u / 0.86), lage = a0 + (a1 - a0) * (0.25 * f + 0.75 * f * f), v = a => (a - a0) / (a1 - a0), breit = a => 0.13 + 0.33 * weich(Math.min(1, Math.max(0, v(a)))), da = u > 0.74 && u < 0.92;
  if (L === "back") {
    const ganz = bogen(c, a0, a1, (a, k) => 1.0 + 0.012 * sin(a * 5 - t * 2) + breit(a) * (1 - k / 6) , lw, klein); void ganz;
    const R = a => 1.02 + breit(a) * 0.45; if (!klein) for (let i = 1; i < 7; i++) { const a = lage - i * 0.13; if (a > a0 + 0.2) funke(c, cos(a) * (R(a) + 0.05 * sin(i * 2.3)), sin(a) * (R(a) + 0.05 * sin(i * 2.3)), 0.075 * (1 - i / 7), "#fff"); }
    const s = 0.11 + 0.045 * v(lage); if (u < 0.88) sonne(c, cos(lage) * (R(lage) + 0.02), sin(lage) * (R(lage) + 0.02), s, t, lw, { gesicht: !klein, dreh: 2.2, froh: 1 });
    return;
  }
  const hops = u > 0.8 && u < 1 ? sin((u - 0.8) / 0.2 * PI * 2) * 0.06 * (1 - (u - 0.8) / 0.2) : 0, k0 = u < 0.08 ? sin(u / 0.08 * PI) * 0.12 : 0;
  wolke(c, -0.98, 0.72, 0.25, lw, { klein, sx: 1 + k0, sy: 1 - k0 + sin(t * 1.7) * 0.02 });
  wolke(c, 0.92, 0.74, 0.37, lw, { klein, dir: -1, sx: 1 + hops, sy: 1 - hops, auge: da ? 0 : 1, mund: da ? 1.8 : 1 });
});
export const varianten = [A, B, C];
