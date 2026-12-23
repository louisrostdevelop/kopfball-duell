// Camillo Klebezunge: Chamäleon mit Helmkamm und zwei Kegelaugen, das sich immer falsch tarnt. Super: Die Zunge angelt den Ball übers halbe Feld.
import * as K from "../kit.js";
const { G, INK, M, TAU, at, box, ell, glow, inside, lin, poly, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, PI = Math.PI;                                       // Kontur, Sticker-Rand (Radius = 1)
/** Haut je Stimmung: hell, Grund, dunkel, Muster, Kehle */
const HAUT = {
  "": ["#7df0a0", "#1fbf6a", "#0b7f55", "#8cf5a6", "#c9f7a4"], happy: ["#fff08a", "#ffd021", "#f09a12", "#ff8a1c", "#fff6b8"], sad: ["#a9bfdc", "#6f8db8", "#465c8c", "#b9d3f2", "#c3d3ea"],
  angry: ["#ff9a4a", "#f2432e", "#a81434", "#ffc02e", "#ffb35c"], karo: ["#f1e6ff", "#e6d6ff", "#a98be0", "#7440d8", "#fff3ff"],
};
const PINK = ["#ffc0dd", "#ff4f9e", "#c41a6e"];
/** Band entlang einer Mittellinie, Breite je Stützpunkt, runde Enden */
function band(pts, w, n = 16, eckig = false) {
  const m = [], P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const u = k / n, [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], q = j => (eckig ? K.mix(b[j], d[j], u) : 0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3));
    m.push([q(0), q(1), K.mix(w[i], w[i + 1], u)]);
  }
  m.push([...pts[pts.length - 1], w[w.length - 1]]);
  const nor = m.map((p, i) => { const a = m[Math.max(0, i - 1)], b = m[Math.min(m.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const seite = k => m.map((p, i) => [p[0] + nor[i][0] * p[2] * k, p[1] + nor[i][1] * p[2] * k]), l = seite(1), r = seite(-1).reverse(), E = m[m.length - 1], ea = Math.atan2(nor[m.length - 1][1], nor[m.length - 1][0]);
  return { m, nor, seite, pfad: c => { l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.arc(E[0], E[1], E[2], ea, ea - PI, true); r.forEach(([x, y]) => c.lineTo(x, y)); c.arc(m[0][0], m[0][1], m[0][2], Math.atan2(-nor[0][1], -nor[0][0]), Math.atan2(-nor[0][1], -nor[0][0]) - PI, true); c.closePath(); } };
}
const linie = (c, p, a = 0, b = 1) => { const n = p.length; c.beginPath(); for (let i = Math.round(a * (n - 1)); i <= Math.round(b * (n - 1)); i++) c.lineTo(...p[i]); };

// ---------- Ringelschwanz ----------
const SCHWANZ = {
  "": [[[-0.7, 0.62], [-1.32, 0.86], [-1.74, 0.66], [-1.88, 0.12], [-1.7, -0.36], [-1.3, -0.24], [-1.32, 0.1], [-1.52, 0.18]], [0.28, 0.24, 0.2, 0.165, 0.13, 0.1, 0.075, 0.06]],
  happy: [[[-0.7, 0.62], [-1.4, 0.72], [-1.62, 0.1], [-1.48, -0.6], [-1.72, -1.16], [-1.44, -1.56], [-1.04, -1.32], [-1.16, -1.02], [-1.38, -1.1]], [0.3, 0.27, 0.23, 0.2, 0.17, 0.14, 0.11, 0.08, 0.06]],
  sad: [[[-0.7, 0.55], [-1.2, 0.5], [-1.5, 0.78], [-1.56, 1.16], [-1.78, 1.24]], [0.3, 0.26, 0.2, 0.13, 0.07]],
  angry: [[[-0.7, 0.62], [-1.42, 0.86], [-1.3, 0.2], [-1.8, 0.3], [-1.56, -0.4], [-1.86, -0.86]], [0.28, 0.25, 0.2, 0.16, 0.11, 0.02]],
};
SCHWANZ.karo = SCHWANZ[""];
function schwanz(c, m) {
  const f = HAUT[m], b = band(...SCHWANZ[m], 16, m === "angry");
  for (const z of [WEISS, 0]) { c.beginPath(); b.pfad(c); if (z) strich(c, z, "#fff"); else { c.fillStyle = f[1]; c.fill(); } }
  inside(c, b.pfad, () => {
    linie(c, b.seite(-0.8)); strich(c, 0.12, f[2]);
    c.beginPath(); for (let i = 10; i < b.m.length; i += 11) { const [x, y, w] = b.m[i], [p, q] = b.nor[i]; c.moveTo(x + p * w, y + q * w); c.lineTo(x - p * w * 0.5, y - q * w * 0.5); } strich(c, 0.09, f[3]); linie(c, b.seite(0.55), 0.05, 0.9); strich(c, 0.05, "rgba(255,255,255,.5)");
  });
  c.beginPath(); b.pfad(c); strich(c, L, INK);
}
// ---------- Kopf mit Helmkamm ----------
const spitze = m => ({ "": [-0.86, -1.94], happy: [-0.7, -2.1], sad: [-1.36, -1.36], angry: [-0.8, -2.1], karo: [-0.86, -1.94] }[m]);
const form = m => { const [sx, sy] = spitze(m), z = m === "angry", u = m === "karo" ? 0.3 : 0; return c => {
  c.moveTo(0.05, 1.06 + u); c.bezierCurveTo(0.7, 1.08 + u, 1.2 + u * 0.4, 0.94 + u, 1.32 + u * 0.3, 0.52 + u * 0.5); c.bezierCurveTo(1.4, 0.16, 1.24, -0.2, 1.1, -0.42); c.lineTo(0.92, -0.76); c.quadraticCurveTo(0.6, -0.98, 0.3, -0.94);
  if (z) { for (let i = 1; i <= 4; i++) { const u = i / 4.7, x = K.mix(0.3, sx, u), y = K.mix(-0.94, sy, u); c.lineTo(x + 0.24, y - 0.14); c.lineTo(x + 0.02, y + 0.06); } } else c.bezierCurveTo(0.02, -1.0, sx + 0.52, sy + 0.42, sx + 0.12, sy + 0.02);
  c.lineTo(sx + 0.09, sy); c.quadraticCurveTo(sx - 0.02, sy - 0.08, sx - 0.09, sy + 0.06);
  for (let i = 1; i <= 4; i++) { const u = i / 4.6, x = K.mix(sx, -1.16, u) - Math.sin(u * PI) * 0.12, y = K.mix(sy, -0.34, u); c.lineTo(x + 0.04, y - 0.12); c.lineTo(x - 0.12, y - 0.02); c.lineTo(x + 0.03, y + 0.06); }   // Zacken am Helmrand
  c.lineTo(-1.2, -0.1); c.bezierCurveTo(-1.36, 0.2, -1.38, 0.6, -1.16, 0.82 + u * 0.5); c.bezierCurveTo(-0.9, 1.04 + u, -0.4, 1.06 + u, 0.05, 1.06 + u); c.closePath(); }; };
function muster(c, m, t) {
  const f = HAUT[m];
  if (m === "karo") { for (let i = -7; i < 8; i++) for (let j = -11; j < 7; j++) if ((i + j) & 1) { c.fillStyle = f[3]; c.beginPath(); c.save(); c.rotate(0.12); c.fillRect(i * 0.25, j * 0.25, 0.25, 0.25); c.restore(); } return; }
  if (m === "sad") { c.beginPath(); for (let i = -4; i < 12; i++) for (let j = 0; j < 6; j++) { const x = -1.9 + i * 0.27 + j * 0.16, y = 1.0 - j * 0.52 + (i % 2) * 0.22; c.moveTo(x, y); c.lineTo(x + 0.09, y - 0.27); } strich(c, 0.06, f[3]); return; }
  if (m === "angry") { for (const [y, h] of [[-1.55, 0.2], [-1.12, 0.24], [0.62, 0.22]]) { c.beginPath(); for (let i = 0; i < 13; i++) c.lineTo(-1.5 + i * 0.25, y + (i % 2 ? h : 0)); strich(c, 0.1, f[3]); } return; }
  const p = m === "happy" ? [[-0.62, -1.62, 0.1], [-0.92, -1.18, 0.12], [-0.42, -1.2, 0.11], [0.34, -0.78, 0.08], [-1.08, 0.12, 0.1], [-0.35, -0.82, 0.08], [1.2, 0.3, 0.07], [-0.98, 0.72, 0.12], [-0.55, 0.88, 0.08], [0.72, 0.86, 0.1], [1.02, 0.68, 0.07], [0.1, 0.9, 0.07]] : [[-0.78, -1.5, 0.07], [-1.02, -1.1, 0.08], [-0.6, -1.22, 0.06], [-0.24, -0.98, 0.07], [0.34, -0.76, 0.06], [-1.1, 0.1, 0.07], [-0.98, 0.7, 0.09], [-0.7, 0.86, 0.06], [0.9, 0.78, 0.08], [1.1, 0.56, 0.05]];
  for (const [x, y, r] of p) shape(c, ell(x, y, r, r * 0.86), f[3], null);
}
function kopf(c, m, t) {
  const f = HAUT[m], u = form(m), [sx, sy] = spitze(m);
  c.beginPath(); u(c); strich(c, WEISS, "#fff"); shape(c, u, lin(c, -1.6, 1.05, [[0, f[0]], [0.5, f[1]], [1, m === "karo" ? f[1] : f[2]]]), INK, L);
  inside(c, u, () => {
    if (m !== "karo") shape(c, ell(0.1, 1.0, 1.1, 0.4), f[4], null);
    muster(c, m, t);
    c.beginPath(); c.moveTo(-1.0, -0.42); c.quadraticCurveTo(-1.02, -1.1, sx + 0.02, sy + 0.24); c.moveTo(-0.06, -0.72); c.quadraticCurveTo(-0.42, -1.0, sx + 0.16, sy + 0.42); c.moveTo(-0.5, -0.74); c.quadraticCurveTo(-0.72, -1.1, sx + 0.1, sy + 0.5); strich(c, 0.055, "rgba(10,30,70,.4)");   // Rippen im Helm
    if (m !== "angry") { c.beginPath(); c.moveTo(0.2, -0.83); c.bezierCurveTo(-0.02, -0.88, sx + 0.52, sy + 0.62, sx + 0.18, sy + 0.24); strich(c, 0.07, "rgba(255,255,255,.75)"); }
    c.beginPath(); c.moveTo(1.3, 0.1); c.quadraticCurveTo(1.32, 0.7, 0.7, 1.0); strich(c, 0.13, "rgba(20,10,80,.18)");
  });
  c.beginPath(); u(c); strich(c, L, INK);
}
/** Kegelauge: Ringe wandern in Blickrichtung (a = Winkel, z = wie weit) */
function auge(c, x, y, a, z, m, o = {}) {
  const f = HAUT[m], r0 = o.r || 0.47, dx = Math.cos(a) * z, dy = Math.sin(a) * z, k = [[1, 0, m === "karo" ? "#c9aef5" : f[2]], [0.84, 0.35, m === "karo" ? "#f1e6ff" : f[1]], [0.7, 0.72, m === "karo" ? "#c9aef5" : f[0]]];
  K.whiteOutside(c, 0, 0, 0.01, () => { c.save(); c.beginPath(); c.rect(1.12, -2, 2, 4); c.clip(); c.beginPath(); ell(x, y, r0)(c); strich(c, WEISS, "#fff"); c.restore(); c.beginPath(); }, 0.0001);
  k.forEach(([q, v, col], i) => { shape(c, ell(x + dx * v, y + dy * v, r0 * q), col, INK, i ? 0.045 : L); });
  for (let i = 0; i < 14; i++) { const w = i * TAU / 14, q = r0 * 0.76; shape(c, ell(x + dx * 0.5 + Math.cos(w) * q, y + dy * 0.5 + Math.sin(w) * q, 0.032), m === "karo" ? "#7440d8" : f[3], null); }
  const px = x + dx, py = y + dy, r = r0 * 0.56;
  if (o.zu) { shape(c, ell(px, py, r), f[0], INK, 0.06); c.beginPath(); c.arc(px, py + 0.07, r * 0.74, PI * 1.05, PI * 1.95); strich(c, 0.13, INK); return; }
  shape(c, ell(px, py, r), "#fff", INK, 0.07); const g = r * 0.2;
  shape(c, ell(px + Math.cos(a) * g, py + Math.sin(a) * g, r * 0.62), INK, null); shape(c, ell(px + Math.cos(a) * g - r * 0.2, py + Math.sin(a) * g - r * 0.24, r * 0.22), "#fff", null); shape(c, ell(px + Math.cos(a) * g + r * 0.2, py + Math.sin(a) * g + r * 0.2, r * 0.1), "#fff", null);
  if (o.lid) inside(c, ell(px, py, r + 0.01), () => { const s = o.schraeg || 0, h = py - r + o.lid * r * 2; shape(c, poly([[px - 0.4, py - 0.5], [px + 0.4, py - 0.5], [px + 0.4, h - s], [px - 0.4, h + s]]), f[1], INK, 0.075); });
  if (o.lid) shape(c, ell(px, py, r), null, INK, 0.07);
}
function zunge(c, b, dick, rand = true) {                                                           // Zungenband mit Glanz
  if (rand) { c.beginPath(); b.pfad(c); strich(c, dick * 1.85, "#fff"); } c.beginPath(); b.pfad(c); strich(c, dick * 0.9, INK); c.fillStyle = PINK[1]; c.fill();
  inside(c, b.pfad, () => { linie(c, b.seite(0.75)); strich(c, dick * 0.7, PINK[2]); linie(c, b.seite(-0.45), 0.03, 0.93); strich(c, dick * 0.34, PINK[0]); });
}
const RACHEN = c => { c.moveTo(-0.96, 0.14); c.bezierCurveTo(-0.5, 0.32, 0.7, 0.3, 1.25, 0.06); c.bezierCurveTo(1.44, 0.6, 1.1, 1.14, 0.2, 1.16); c.bezierCurveTo(-0.6, 1.16, -0.96, 0.66, -0.96, 0.14); c.closePath(); };
const zungeOhneRand = (c, b, dick) => zunge(c, b, dick, false);
function gesicht(c, m, o) {
  const t = o.t || 0;
  for (const [x, y] of [[0.0, 0.2], [0.22, 0.2]]) shape(c, ell(x, y, 0.035, 0.05, 0.2), "rgba(10,30,60,.75)", null);
  const y = 0.36;
  if (m === "karo") {                                                                   // weit aufgerissen, dunkler Rachen
    shape(c, RACHEN, lin(c, 0.1, 1.2, [[0, "#3a0522"], [1, "#7d1244"]]), INK, L); inside(c, RACHEN, () => shape(c, ell(-0.02, 0.62, 0.62, 0.34), "#23031a", null)); shape(c, RACHEN, null, INK, L);
    c.beginPath(); c.moveTo(-1.02, 0.2); c.lineTo(-0.9, 0.06); c.moveTo(1.18, 0.0); c.lineTo(1.32, 0.12); strich(c, 0.07, INK);
  } else if (m === "happy") {
    const p = c => { c.moveTo(-1.0, y - 0.06); c.bezierCurveTo(-0.5, y + 0.16, 0.7, y + 0.16, 1.2, y - 0.1); c.bezierCurveTo(1.0, 1.0, -0.7, 1.06, -1.0, y - 0.06); c.closePath(); };
    shape(c, p, "#6d1038", null); inside(c, p, () => { shape(c, ell(0.12, 0.94, 0.55, 0.26), "#a81e58", null); }); shape(c, p, null, INK, L);
    c.beginPath(); c.moveTo(-1.08, y - 0.02); c.lineTo(-0.95, y - 0.14); c.moveTo(1.12, y - 0.16); c.lineTo(1.27, y - 0.05); strich(c, 0.07, INK);
  } else if (m === "angry") {
    const n = 11, z = i => [-1.02 + i * 2.2 / n, y + 0.1 + (i % 2 ? 0.1 : -0.03) - Math.abs(i - 5.5) * -0.015]; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...z(i)); strich(c, 0.12, INK);
    c.beginPath(); c.moveTo(-1.12, y + 0.24); c.lineTo(-0.98, y + 0.02); c.moveTo(1.12, y + 0.0); c.lineTo(1.24, y + 0.22); strich(c, 0.08, INK);
  } else if (m === "sad") {
    c.beginPath(); c.moveTo(-1.0, 0.7); c.bezierCurveTo(-0.6, 0.3, 0.7, 0.3, 1.16, 0.7); strich(c, L * 1.05, INK);
    zunge(c, band([[0.42, 0.42], [0.5, 0.72], [0.46, 1.04 + Math.sin(t * 2) * 0.03]], [0.12, 0.13, 0.17]), 0.1);
    c.beginPath(); c.moveTo(0.2, 0.41); c.quadraticCurveTo(0.42, 0.41, 0.66, 0.44); strich(c, L * 1.05, INK);
  } else {
    c.beginPath(); c.moveTo(-1.06, y - 0.08); c.bezierCurveTo(-0.6, 0.78, 0.6, 0.78, 1.2, y - 0.12); strich(c, L * 1.05, INK); c.beginPath(); c.moveTo(-1.12, y - 0.02); c.quadraticCurveTo(-1.08, y - 0.16, -0.96, y - 0.14); c.moveTo(1.12, y - 0.2); c.quadraticCurveTo(1.25, y - 0.18, 1.26, y - 0.06); strich(c, 0.07, INK);
    const p = c => { c.moveTo(0.42, 0.65); c.quadraticCurveTo(0.42, 0.94, 0.62, 0.9); c.quadraticCurveTo(0.82, 0.86, 0.78, 0.55); c.quadraticCurveTo(0.6, 0.62, 0.42, 0.65); c.closePath(); }; shape(c, p, PINK[1], INK, 0.07); shape(c, ell(0.54, 0.76, 0.045, 0.07), PINK[0], null);
  }
  // Augen schauen nie in dieselbe Richtung
  const w = Math.sin(t * 1.6) * 0.18, X = -0.48, X2 = 0.82, Y = -0.26, zu = o.blink;
  if (m === "happy") { auge(c, X, Y, -2.0, 0.1, m, { zu: true }); auge(c, X2, Y, -0.9 + w, 0.17, m, { zu }); } else if (m === "sad") { auge(c, X, Y + 0.08, 2.3, 0.15, m, { lid: 0.42, schraeg: 0.07, zu }); auge(c, X2, Y + 0.08, 0.9, 0.15, m, { lid: 0.42, schraeg: -0.07, zu }); } else if (m === "angry") { auge(c, X, Y, 0.35, 0.16, m, { lid: 0.36, schraeg: -0.11, zu }); auge(c, X2, Y, -0.5, 0.17, m, { lid: 0.32, schraeg: 0.11, zu }); } else if (m === "karo") { auge(c, X, Y - 0.1, -1.9, 0.17, m); auge(c, X2, Y - 0.1, 0.15, 0.18, m); } else { auge(c, X, Y, -2.35 + w, 0.17, m, { zu }); auge(c, X2, Y, 0.45 - w, 0.17, m, { zu }); }
}
/** Marienkäfer in der Farbe, die richtig gewesen wäre */
function kaefer(c, x, y, rot, sc, col, hell) {
  at(c, x, y, rot, sc, () => {
    const k = c => { c.moveTo(-1, 0.1); c.bezierCurveTo(-1, -1.15, 0.8, -1.15, 0.85, 0.1); c.closePath(); }, h = ell(0.88, -0.22, 0.42, 0.4); c.beginPath(); k(c); strich(c, 0.95, "#fff"); c.beginPath(); h(c); strich(c, 0.95, "#fff");
    c.beginPath(); c.moveTo(1.0, -0.5); c.quadraticCurveTo(1.05, -1, 1.35, -1.05); c.moveTo(-0.5, 0.1); c.lineTo(-0.55, 0.4); c.moveTo(0, 0.1); c.lineTo(0, 0.4); c.moveTo(0.5, 0.1); c.lineTo(0.55, 0.4); strich(c, 0.17, INK);
    shape(c, h, INK, null); shape(c, k, col, INK, 0.28); for (const [a, b] of [[-0.55, -0.25], [-0.1, -0.55], [0.35, -0.22], [-0.12, -0.12]]) shape(c, ell(a, b, 0.14), INK, null); shape(c, ell(-0.45, -0.6, 0.16, 0.09, -0.6), hell, null); shape(c, ell(1.0, -0.28, 0.14), "#fff", null); shape(c, ell(1.05, -0.28, 0.07), INK, null);
  });
}
/** Der Käfer hält die richtige Farbe hoch: im Dschungel ein Blatt, sonst Blau */
function schild(c, x, y, blatt) {
  at(c, x, y, 0.2, 1, () => {
    const st = c => { c.moveTo(0, 0); c.lineTo(0, -0.3); }, b = box(-0.27, -0.72, 0.54, 0.44, 0.07); c.beginPath(); st(c); b(c); strich(c, 0.25, "#fff"); c.beginPath(); st(c); strich(c, 0.14, INK); strich(c, 0.06, "#d9a05b");
    shape(c, b, "#fff8e2", INK, 0.07); if (!blatt) { shape(c, box(-0.17, -0.63, 0.34, 0.26, 0.05), "#3f6cf0", null); return; }
    shape(c, c => { c.moveTo(-0.17, -0.4); c.quadraticCurveTo(-0.17, -0.66, 0.18, -0.63); c.quadraticCurveTo(0.17, -0.36, -0.17, -0.4); c.closePath(); }, "#3fae5a", null); c.beginPath(); c.moveTo(-0.2, -0.36); c.lineTo(0.08, -0.55); strich(c, 0.035, "#17683a");
  });
}
const tropfen = (c, x, y, r, rot, col = "#7fd4ff") => at(c, x, y, rot, r, () => { const p = c => { c.moveTo(0, -1.6); c.bezierCurveTo(1.3, 0.1, 0.8, 1, 0, 1); c.bezierCurveTo(-0.8, 1, -1.3, 0.1, 0, -1.6); c.closePath(); }; c.beginPath(); p(c); strich(c, 1.5, "#fff"); shape(c, p, col, INK, 0.6); });
const stimmung = o => (o.angel ? "karo" : o.mood || (o.effort ? "angry" : ""));
const RUECK = { "": 0.22, happy: 0.12, sad: 0.12, angry: 0.24 };                             // Reihe der kleinen Gesichter: kleiner, mittig über dem Wort
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    if (r < 50 && r > 30) { c.translate(x + RUECK[stimmung(o)] * r * dir, y); c.scale(0.86, 0.86); c.translate(-x, -y); }   // gilt für den ganzen Kopf
    at(c, x, y, 0, r * dir, () => schwanz(c, stimmung(o)), r); },
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o) { const m = stimmung(o); at(c, x, y, 0, r * dir, () => { kopf(c, m, o.t || 0); gesicht(c, m, o); }, r); }, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0, k = { "": [-0.2, -1.21, 0.75], happy: [-0.13, -1.27, 0.85], sad: [-0.42, -1.08, 0.3], angry: 0, karo: [-0.2, -1.21, 0.75] }[m];
    at(c, x, y, 0, r * dir, () => {
      if (m === "happy") { const b = band([[0.2, 0.7], [0.5, 1.0], [0.98, 1.1], [1.34, 0.86], [1.36, 0.5], [1.06, 0.48], [1.06, 0.7]], [0.15, 0.16, 0.16, 0.15, 0.135, 0.12, 0.1]); zunge(c, b, 0.1); }
      if (m === "sad") { tropfen(c, 1.0, 0.36 + (t % 1) * 0.1, 0.13, 0.1); tropfen(c, -0.66, 0.42 + (t % 1) * 0.06, 0.1, 0.1); }
      if (m === "angry") for (const [a, b, s] of [[1.2, -0.92, 0.8], [1.4, -0.58, 0.4]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + Math.cos(s) * 0.3, b - Math.sin(s) * 0.3); strich(c, 0.24, "#fff"); strich(c, 0.13, INK); }
      if (m === "karo") for (const [a, b, q] of [[1.25, -0.95, 0.9], [0.9, -1.35, 0.6], [-1.4, -0.75, -0.9]]) tropfen(c, a, b + Math.sin(t * 5 + a) * 0.04, 0.11, q);
      if (r >= 80) schild(c, k[0] + 0.16, k[1] - 0.12, m === "karo");
      if (m === "angry") kaefer(c, 0.62, -0.98, 0.3, 0.2, "#3f6cf0", "#b9ccff"); else kaefer(c, k[0], k[1], k[2], 0.2, o.angel ? "#3fae5a" : "#3f6cf0", o.angel ? "#c0f2b8" : "#b9ccff");
    }, r);
  },
};

// ---------- Super ----------
const CX = 448, CY = 432, CR = 126, BX = 1330, BY = 430, BR = 66, NX = 962, NY = 232;
/** Bewegungsstrich, spitz zulaufend, ab x,y in Richtung a */
function keil(c, x, y, a, len, w, col) { at(c, x, y, a, 1, () => { const p = c => { c.moveTo(0, -w / 2); c.quadraticCurveTo(-w * 0.6, 0, 0, w / 2); c.lineTo(len, 0); c.closePath(); }; shape(c, p, null, INK, 9); shape(c, p, col, null); }); }
/** Klebefaden von a nach b: in der Mitte dünn, hängt durch */
function faden(c, [x0, y0], [x1, y1], w, hang = 10) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + hang, l = Math.hypot(x1 - x0, y1 - y0) || 1, n = [-(y1 - y0) / l * w, (x1 - x0) / l * w];
  const p = c => { c.moveTo(x0 + n[0], y0 + n[1]); c.quadraticCurveTo(mx + n[0] * 0.3, my + n[1] * 0.3, x1 + n[0], y1 + n[1]); c.lineTo(x1 - n[0], y1 - n[1]); c.quadraticCurveTo(mx - n[0] * 0.3, my - n[1] * 0.3, x0 - n[0], y0 - n[1]); c.closePath(); };
  shape(c, p, null, INK, 10); shape(c, p, "#ff9ccb", null);
}
function fliege(c, x, y, t) {                                                           // klebt fest und trägt Sturzhelm
  at(c, x, y, -0.12, 1, () => {
    const f = Math.sin(t * 30) * 0.12; for (const [s, a] of [[-1, -0.55], [-0.55, -0.1]]) at(c, -14, -44, a + f, 1, () => { c.beginPath(); ell(-26, -20, 34, 16, 0.6)(c); strich(c, 15, "#fff"); shape(c, ell(-26, -20, 34, 16, 0.6), "#d8f4ff", INK, 5.5); });
    c.beginPath(); for (const a of [-22, -4, 14]) { c.moveTo(a, -16); c.lineTo(a - 5, 6); } strich(c, 7, INK);
    const k = ell(-12, -28, 34, 23, 0.1); c.beginPath(); k(c); c.arc(28, -42, 27, 0, TAU); strich(c, 15, "#fff"); shape(c, k, "#4a4f86", INK, 6); c.beginPath(); c.moveTo(-26, -44); c.lineTo(-30, -12); c.moveTo(-10, -48); c.lineTo(-12, -8); strich(c, 5, "#8a90cc");
    shape(c, ell(28, -36, 24, 22), "#5d63a4", INK, 6); for (const a of [20, 40]) { shape(c, ell(a, -34, 12, 13), "#fff", INK, 5); shape(c, ell(a + 2, -30, 5), INK, null); } c.beginPath(); c.moveTo(22, -17); c.lineTo(38, -17); strich(c, 4.5, INK);
    shape(c, c => { c.arc(28, -46, 28, PI, 0); c.lineTo(60, -44); c.lineTo(-2, -44); c.closePath(); }, "#ffcf2e", INK, 6); c.beginPath(); c.moveTo(28, -73); c.lineTo(28, -47); strich(c, 8, "#f0432e"); c.beginPath(); c.arc(28, -46, 20, PI * 1.12, PI * 1.38); strich(c, 5, "#fff6c0");
  });
}
const superbild = {
  zeit: 1.05, arena: "tempel", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),           // Köpfe und Ball zeichnet der Aufbau groß
  hinten(c, s) {
    c.fillStyle = "rgba(10,60,50,.3)"; c.fillRect(-60, -300, 1900, 634); glow(c, 900, 430, 900, "225,255,190", 0.5, 0.45);
    schatten(c, CX, 135, 0.4, 652); schatten(c, NX, 92, 0.32, 652); schatten(c, BX, 60, 0.3, 652);
  },
  vorn(c, s) {
    const t = s.t, z = Math.sin(t * 9) * 3, maul = c => { c.save(); c.translate(CX, CY); c.scale(CR, CR); RACHEN(c); c.restore(); };
    at(c, -14, 30, 0, 1, () => rueckholpfeil(c));
    K.drawWornShoe(c, undefined, CX + 12, CY + 197, 58, 1, "#ff6b1a", 0, t);
    // straff gespannt: vom Zungenansatz im Rachen über die Unterlippe schnurgerade bis zum Ball
    const b = band([[CX - 46, CY + 82], [CX + 20, CY + 98], [CX + 104, CY + 104], [CX + 196, CY + 96], [780, 507], [920, 487 + z * 0.4], [1060, 468], [BX - 96, BY + 12]], [27, 40, 45, 40, 29, 25, 23, 27], 22);
    K.drawHead(c, "idee", CX, CY, CR, { dir: 1, angel: true, t });
    c.save(); c.beginPath(); maul(c); c.rect(CX + CR * 0.5, CY + CR * 0.3, 1400, 700); c.clip(); zungeOhneRand(c, b, 17);
    inside(c, b.pfad, () => { shape(c, c => { c.moveTo(CX - 120, CY); c.lineTo(CX - 6, CY + 40); c.quadraticCurveTo(CX + 78, CY + 98, CX - 6, CY + 160); c.lineTo(CX - 120, CY + 200); c.closePath(); }, "#8f0f52", null); }); c.beginPath(); b.pfad(c); strich(c, 9, INK); c.restore();   // harte Schattenstufe im Schlund
    c.save(); c.translate(CX, CY); c.scale(CR, CR); inside(c, c => c.rect(-1.2, -0.2, 1.75, 2), () => { shape(c, RACHEN, null, INK, L); }); c.restore();
    // Lippe wölbt sich unter der Zunge
    const lp = c => { c.moveTo(CX + CR * 0.3, CY + CR * 1.14); c.bezierCurveTo(CX + CR * 0.6, CY + CR * 1.24, CX + CR * 1.1, CY + CR * 1.24, CX + CR * 1.44, CY + CR * 0.98); c.bezierCurveTo(CX + CR * 1.46, CY + CR * 1.26, CX + CR * 1.1, CY + CR * 1.42, CX + CR * 0.76, CY + CR * 1.38); c.quadraticCurveTo(CX + CR * 0.46, CY + CR * 1.33, CX + CR * 0.3, CY + CR * 1.14); c.closePath(); };
    shape(c, lp, "#d9c6ff", INK, 10); inside(c, lp, () => { shape(c, ell(CX + CR * 0.9, CY + CR * 1.44, 80, 14, -0.08), "#a98be0", null); }); c.beginPath(); c.moveTo(CX + CR * 0.7, CY + CR * 1.29); c.quadraticCurveTo(CX + CR * 1.05, CY + CR * 1.31, CX + CR * 1.28, CY + CR * 1.16); strich(c, 6, "#fff");
    // alles saust nach links: Striche nur hinter dem Ball und hinter der Gegnerin
    for (const [y, l, x] of [[-54, 96, 104], [-2, 150, 122], [50, 96, 104]]) keil(c, BX + x, BY + y, -0.05, l, 17, "#fff");
    // Klebekleckse, Saugnapf, Ball vom Zug in die Länge gezogen
    const klecks = c => { for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = 92 + 15 * Math.sin(a * 7 + 0.6) + 7 * Math.sin(a * 3 + 2); c.lineTo(BX - 30 + Math.cos(a) * q * 0.86, BY + Math.sin(a) * q); } c.closePath(); };
    c.beginPath(); klecks(c); strich(c, 24, "#fff"); shape(c, klecks, "#ff9ccb", INK, 9);
    const napf = c => { c.moveTo(BX - 126, BY - 18); c.bezierCurveTo(BX - 100, BY - 26, BX - 84, BY - 76, BX - 34, BY - 80); c.bezierCurveTo(BX - 12, BY - 80, BX - 10, BY - 62, BX - 26, BY - 54); c.lineTo(BX - 26, BY + 54); c.bezierCurveTo(BX - 10, BY + 62, BX - 12, BY + 80, BX - 34, BY + 80); c.bezierCurveTo(BX - 84, BY + 80, BX - 100, BY + 42, BX - 126, BY + 42); c.closePath(); };
    shape(c, napf, PINK[1], INK, 9); inside(c, napf, () => { shape(c, ell(BX - 60, BY + 74, 70, 28, 0.35), PINK[2], null); c.beginPath(); c.moveTo(BX - 92, BY - 30); c.quadraticCurveTo(BX - 74, BY - 58, BX - 44, BY - 66); strich(c, 10, PINK[0]); c.fillStyle = PINK[1]; c.fillRect(BX - 136, BY - 13, 30, 50); });
    at(c, BX + 8, BY, -0.05, 1.16, () => K.drawBall(c, "klassik", 0, 0, BR, 0.4, 1, null, { t }), 0.93);
    faden(c, [BX - 36, BY - 70], [BX + 22, BY - 54], 9, -8); faden(c, [BX - 36, BY + 70], [BX + 24, BY + 52], 9, 8); faden(c, [BX - 76, BY + 2], [BX - 34, BY + 6], 10, 4);
    for (const [x, y, q] of [[-10, -128, 11], [-104, 104, 12], [44, 112, 8]]) { shape(c, ell(BX + x, BY + y, q), PINK[1], INK, 5); shape(c, ell(BX + x - q * 0.3, BY + y - q * 0.3, q * 0.28), "#fff", null); }
    fliege(c, 1140, 459, t);
    gegner(c, NX, NY + z, t);
  },
};
/** Kurzer Pfeil unter der Zunge: Der Ball kommt zu Camillo */
function rueckholpfeil(c) {
  const p = c => { c.moveTo(1262, 566); c.quadraticCurveTo(1030, 574, 872, 604); c.lineTo(878, 634); c.lineTo(772, 588); c.lineTo(862, 520); c.lineTo(866, 554); c.quadraticCurveTo(1030, 536, 1258, 536); c.quadraticCurveTo(1244, 550, 1262, 566); c.closePath(); };
  c.beginPath(); p(c); strich(c, 26, "#fff"); shape(c, p, lin(c, 520, 634, [[0, "#ffe77a"], [1, "#ffbe1f"]]), INK, 11); shape(c, p, lin(c, 520, 634, [[0, "#ffe77a"], [1, "#ffbe1f"]]), null);
}
/** Dazwischengesprungen: Der Schuh klebt an einem breiten Kaugummifaden, der Kopf kippt nach hinten, sie staunt */
function gegner(c, x, y, t) {
  const sx = x - 34, sy = y + 116, zy = 484, gummi = c => { c.moveTo(sx - 56, sy + 14); c.bezierCurveTo(sx - 40, sy + 60, sx - 44, zy - 44, sx - 96, zy + 14); c.quadraticCurveTo(sx + 6, zy + 24, sx + 104, zy - 14); c.bezierCurveTo(sx + 44, zy - 50, sx + 44, sy + 56, sx + 56, sy + 8); c.closePath(); };
  shape(c, gummi, "#ff86bd", INK, 10); inside(c, gummi, () => { shape(c, c => { c.moveTo(sx + 70, sy); c.bezierCurveTo(sx + 20, sy + 60, sx + 14, zy - 40, sx + 70, zy + 20); c.lineTo(sx + 130, zy + 20); c.lineTo(sx + 130, sy); c.closePath(); }, "#e8559b", null); c.beginPath(); c.moveTo(sx - 34, sy + 30); c.bezierCurveTo(sx - 20, sy + 66, sx - 22, zy - 40, sx - 50, zy - 8); strich(c, 9, "#ffd3e7"); });
  c.beginPath(); c.moveTo(sx - 84, zy + 13); c.quadraticCurveTo(sx + 6, zy + 18, sx + 92, zy - 12); strich(c, 13, "#ff6fae");             // verschmilzt mit der Zunge
  K.drawWornShoe(c, undefined, sx, sy, 50, -1, "#22d3ee", 0.1, t);
  at(c, x, y, 0.42, 1, () => {
    K.drawHead(c, "nala", 0, 0, 96, { dir: -1, look: PI, t });
    shape(c, ell(-14, -13, 58, 32), "#8d5a3b", null); shape(c, ell(-14, 43, 42, 20), "#8d5a3b", null);
    for (const k of [-1, 1]) { shape(c, ell(-14 + k * 30, -7, 27, 34), "#fff", INK, 6); shape(c, ell(-22 + k * 30, 10, 10), INK, null); shape(c, ell(-25 + k * 30, 6, 3.5), "#fff", null); }
    c.beginPath(); for (const k of [-1, 1]) { c.moveTo(-14 + k * 30 - 17, -49 + (k > 0 ? -2 : 3)); c.quadraticCurveTo(-14 + k * 30, -62, -14 + k * 30 + 17, -49 + (k > 0 ? 3 : -2)); } strich(c, 8.5, "#120a07");
    shape(c, ell(-14, 54, 19, 22), "#7a1f2b", INK, 7); shape(c, ell(-14, 66, 11, 7), "#ff7d92", null);
  });
  for (const [a, b, l] of [[158, -58, 66], [166, -8, 100], [142, 42, 66]]) keil(c, x + a, y + b, -0.05, l, 14, "#fff");
}
export default { name: "Camillo Klebezunge", satz: "Will unauffällig sein und nimmt jedes Mal die falsche Farbe an.", char: { skin: "#1fbf6a", hair: "#0b7f55", acc: "#2fd07a" }, stil, superName: "Zungenangel", superSatz: "Die Zunge holt den Ball übers halbe Feld. Wer dazwischenspringt, klebt selbst daran.", superFarbe: "#ff6fb0", superbild };
