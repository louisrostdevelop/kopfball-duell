// Gemeinsames Werkzeug der drei Tornado-Skizzen: Trichter aus Papierbändern, kreisendes Konfetti, Krimskrams
import { INK, TAU, L, shape, layer, blit, ell, poly, box, rng, strich, rohr, inside, shade, star } from "../kit.js";
export const BUNT = ["#ff3f8e", "#ff8a1f", "#ffd83a", "#27c7e8", "#8a4dff"];

/** Mitte des Trichters in der Höhe q (0 unten, 1 oben) */
export const mitte = (o, q) => Math.sin(o.t * 7 - q * 4.2) * (o.sw ?? 16) * (1 - q * 0.6);
/** o: { t, h Höhe, b(q) halbe Breite, n Bänder, farben, sw Schwanken, tempo, zipfel } ; 0,0 = Fuß */
export function wirbel(c, o) {
  const { h, b, n = 9, farben = BUNT, t, tempo = 9, zipfel = 26 } = o, bh = h / n;
  // Öffnung oben: Rückwand mit Ringen
  const wo = b(1), xo = mitte(o, 1), ry = wo * 0.17, yo = -h + ry;
  if (wo > 40) {
    shape(c, ell(xo, yo, wo + 6, ry + 8), o.innen ?? shade(farben[(n - 1) % farben.length], -0.45), INK, L + 1);
    c.beginPath(); for (const r of [0.74, 0.48, 0.22]) { const a = t * tempo + r * 5; c.moveTo(xo + Math.cos(a) * wo * r, yo + Math.sin(a) * ry * r); c.ellipse(xo, yo, wo * r, ry * r, 0, a, a + 4.2); } strich(c, 6, farben[(n + 1) % farben.length]);
  }
  for (let k = 0; k < n; k++) {
    const q = (k + 0.5) / n, w = b(q), wu = b(Math.max(0, q - 0.55 / n)), x = mitte(o, q), xu = mitte(o, Math.max(0, q - 0.55 / n)), y = -k * bh, oben = y - bh * (k === n - 1 ? 1 : 1.25) + (k === n - 1 ? ry : 0), d = w * 0.3, col = farben[k % farben.length], schraeg = Math.min(20, w * 0.13), seite = k % 2 ? 1 : -1, zi = zipfel * Math.min(1, w / 90) * (0.75 + 0.25 * Math.sin(t * 11 + k * 2));
    // Band: links und rechts verschieden hoch, an einer Seite steht ein Papierzipfel ab
    const li = x - w, re = x + w, pfad = p => {
      p.moveTo(li, oben - seite * schraeg * 0.3);
      if (seite < 0) p.quadraticCurveTo(li - zi, oben + bh * 0.1, li - zi * 1.2, oben + bh * 0.55);
      p.lineTo(xu - wu, y + schraeg * 0.3); p.quadraticCurveTo(x, y + d * 1.5, xu + wu, y - schraeg * 0.3);
      if (seite > 0) p.lineTo(re + zi * 1.2, oben + bh * 0.55), p.quadraticCurveTo(re + zi, oben + bh * 0.1, re, oben - schraeg * 0.3); else p.lineTo(re, oben + schraeg * 0.3);
      p.quadraticCurveTo(x, oben + d * 1.5, li, oben - seite * schraeg * 0.3); p.closePath();
    };
    shape(c, pfad, col, null);
    // Schatten rechts unten, Glanz links, wandernde Papierstreifen: das dreht sich
    c.beginPath(); c.moveTo(xu - wu, y + schraeg * 0.3); c.quadraticCurveTo(x, y + d * 1.5, xu + wu, y - schraeg * 0.3); c.lineTo(re, oben + bh * 0.2); c.quadraticCurveTo(x + w * 0.3, y + d * 0.75 - bh * 0.25, xu - wu, y + schraeg * 0.3); c.fillStyle = shade(col, -0.24); c.fill();
    c.beginPath(); for (let j = 0; j < 3; j++) {
      const a = (t * tempo + k * 1.9 + j * TAU / 3) % TAU; if (a > Math.PI) continue;
      const u0 = -Math.cos(a), u1 = -Math.cos(Math.min(Math.PI, a + 0.5)), yy = u => oben + bh * 0.42 + (1 - u * u) * d * 0.75;
      c.moveTo(x + u0 * w * 0.94, yy(u0)); c.quadraticCurveTo(x + (u0 + u1) / 2 * w * 0.94, yy((u0 + u1) / 2) + 1, x + u1 * w * 0.94, yy(u1));
    } strich(c, Math.min(9, bh * 0.24), "rgba(255,255,255,.85)");
    shape(c, pfad, null, INK, L);
  }
}
/** Papierschnipsel auf Kreisbahnen um den Trichter; vorn: vordere oder hintere Hälfte */
export function schnipsel(c, o, zahl, vorn, weit = 1.35, farben = BUNT) {
  const r = rng(77), l = farben.map(() => []);
  for (let i = 0; i < zahl; i++) {
    const q = r(0.04, 1.02), a = r(0, TAU) + o.t * r(5, 9), f = r(1.08, weit + 0.35 * (1 - q)), g = r(9, 17), dr = r(0, 6) + o.t * r(5, 12);
    if (Math.sin(a) > 0 !== vorn) continue;
    const w = o.b(q) * f + 14; l[i % farben.length].push([mitte(o, q) + Math.cos(a) * w, -q * o.h + Math.sin(a) * w * 0.2, g, dr]);
  }
  schnitt(c, l, farben);
}
/** l: je Farbe eine Liste [x, y, Größe, Drehung]; mit Kontur, je Farbe ein Pfad */
export function schnitt(c, l, farben) {
  l.forEach((m, k) => {
    c.beginPath(); for (const [x, y, g, d] of m) { if (g < 3) continue; const cx = Math.cos(d) * g, sx = Math.sin(d) * g, f = 0.25 + 0.35 * Math.abs(Math.cos(d * 1.7)); c.moveTo(x - cx + sx * f, y - sx - cx * f); c.lineTo(x + cx + sx * f, y + sx - cx * f); c.lineTo(x + cx - sx * f, y + sx + cx * f); c.lineTo(x - cx - sx * f, y - sx + cx * f); c.closePath(); }
    strich(c, 5, INK); c.fillStyle = farben[k]; c.fill();
  });
}
/** Wurf von Schnipseln ab der Zeit k, aus der Zeit gerechnet */
export function wurf(c, k, zahl, x, y, vx, vy, saat = 5, farben = BUNT, al = 1) {
  if (k <= 0) return; const r = rng(saat), l = farben.map(() => []);
  for (let i = 0; i < zahl; i++) { const e = k - r(0, 0.14), a = r(vx[0], vx[1]), b = r(vy[0], vy[1]), g = r(8, 16), d = r(0, 6) + e * r(4, 12); if (e <= 0) continue; const z = (1 - Math.exp(-2.6 * e)) / 2.6; l[i % farben.length].push([x + a * z, Math.min(-4, y + b * z + 420 * e * e), g * al, d]); }
  schnitt(c, l, farben);
}

// ---------- Krimskrams, je etwa 80 groß, Mitte 0,0 ----------
const DING = {
  fahne(k) { rohr(k, q => { q.moveTo(-14, 46); q.lineTo(-14, -44); }, 7, "#fff"); shape(k, poly([[-14, -46], [42, -26], [-14, -4]]), "#ff3b4e", INK, L); },
  huetchen(k) { shape(k, box(-38, 24, 76, 15, 6), "#ff7a1a", INK, L); const p = poly([[-26, 25], [-8, -38], [8, -38], [26, 25]]); shape(k, p, "#ff7a1a", INK, L); inside(k, p, () => { k.fillStyle = "#fff"; k.fillRect(-40, -14, 80, 17); k.fillStyle = "rgba(10,18,48,.2)"; k.fillRect(8, -40, 40, 80); }); shape(k, p, null, INK, L); },
  trommel(k) { shape(k, box(-38, -22, 76, 50, 10), "#e8354a", INK, L); k.beginPath(); for (let i = -3; i < 3; i++) { k.moveTo(i * 13, i % 2 ? -14 : 24); k.lineTo(i * 13 + 13, i % 2 ? 24 : -14); } strich(k, 4, "#ffe14d"); shape(k, ell(0, -22, 38, 13), "#fff3da", INK, L); },
  wurst(k) { shape(k, ell(0, 8, 46, 20), "#d9913f", INK, L); shape(k, box(-52, -13, 104, 24, 12), "#d9442f", INK, L); k.beginPath(); k.moveTo(-38, -2); for (let i = 0; i < 6; i++) k.quadraticCurveTo(-32 + i * 13, i % 2 ? 8 : -12, -25 + i * 13, -2); strich(k, 5, "#ffe14d"); shape(k, ell(-2, 21, 40, 9), "#eeb25f", INK, 4); },
  schuh(k) { shape(k, q => { q.moveTo(-36, -30); q.lineTo(-4, -30); q.quadraticCurveTo(4, -6, 40, -2); q.quadraticCurveTo(52, 6, 46, 20); q.lineTo(-38, 20); q.closePath(); }, "#27c7e8", INK, L); k.beginPath(); k.moveTo(-6, -16); k.lineTo(8, -22); k.moveTo(2, -6); k.lineTo(16, -13); strich(k, 5, "#fff"); for (const x of [-28, -4, 26]) shape(k, box(x - 6, 20, 12, 11, 3), "#ffe14d", INK, 3); },
};
export const ding = (c, name) => blit(c, layer("to-" + name, -62, -58, 62, 58, DING[name]));
/** Krone, Mitte des unteren Rands = 0,0, Breite etwa 120 */
export function krone(c) {
  blit(c, layer("to-krone", -76, -104, 76, 18, k => {
    const p = q => { q.moveTo(-54, 4); q.lineTo(-66, -66); q.lineTo(-32, -34); q.lineTo(0, -86); q.lineTo(32, -34); q.lineTo(66, -66); q.lineTo(54, 4); q.quadraticCurveTo(0, 18, -54, 4); };
    shape(k, p, "#ffd22e", INK, 7); inside(k, p, () => { k.fillStyle = "#ffb011"; k.fillRect(-80, -14, 160, 40); k.fillStyle = "#fff3a8"; k.beginPath(); k.moveTo(-60, -60); k.lineTo(-44, -14); k.lineTo(-54, -14); k.fill(); k.beginPath(); k.moveTo(0, -80); k.lineTo(-14, -20); k.lineTo(-2, -20); k.fill(); }); shape(k, p, null, INK, 7);
    for (const [x, y] of [[-66, -70], [0, -90], [66, -70]]) shape(k, ell(x, y, 8), "#fff3a8", INK, 4);
    for (const [x, f] of [[-30, "#27c7e8"], [0, "#ff3f8e"], [30, "#27c7e8"]]) shape(k, ell(x, -3, 8, 7), f, INK, 3);
  }));
}
