// Wackelzahn Jojo: dicke Backe, Zahntuch mit zwei Hasenohr-Zipfeln, ein einziger schiefer Zahn an roter Schnur.
// Super: Der Ball hängt am Gummiband am Zahn. Gehalten zählt nicht, er schnappt zurück und kommt noch einmal.
import * as K from "../kit.js";
import { ARENAS } from "/js/content/config.js";
import { TEILE } from "/js/ui/render/render.js";
const { FT, G, INK, M, TAU, W, at, box, ell, glow, inside, lin, linX, poly, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.1, PI = Math.PI;                             // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1)
const ROT = "#ff2e3f", ROTD = "#b80f2c";
const HAUT = { "": ["#e0a26c", "#c07a45", "#8d4d27"], happy: ["#e9ad76", "#c9824b", "#96532b"], sad: ["#cf9a70", "#ac7049", "#79462a"], angry: ["#ea9563", "#cb6336", "#8d3a20"], zug: ["#e9a873", "#c97c48", "#95502a"] };
const TUCH = ["#8fdcff", "#3fb4f4", "#1b7ecb"];

// ---------- Tuchzipfel: Mittellinie als Bézier, Breite schwillt an und läuft spitz zu ----------
const OHR = {                                                                         // [Ansatz, Griff, Griff, Spitze], Breite; hinten, vorn
  "": [[[[-0.1, -0.9], [-0.3, -1.4], [-0.52, -1.75], [-0.5, -2.2]], 0.3], [[[0.1, -0.9], [0.36, -1.72], [0.86, -2.06], [1.34, -1.42]], 0.3]],
  happy: [[[[-0.1, -0.9], [-0.5, -1.3], [-1.02, -1.66], [-1.4, -1.86]], 0.31], [[[0.08, -0.9], [0.1, -1.4], [0.3, -1.85], [0.12, -2.32]], 0.31]],
  sad: [[[[-0.1, -0.92], [-0.75, -1.72], [-1.62, -1.1], [-1.42, 0.36]], 0.29], [[[0.1, -0.92], [0.7, -1.72], [1.66, -1.3], [1.5, 0.08]], 0.29]],
  angry: [[[[-0.1, -0.86], [-0.55, -1.2], [-1.1, -1.32], [-1.78, -1.02]], 0.28], [[[0.0, -0.92], [-0.3, -1.42], [-0.9, -1.75], [-1.6, -1.74]], 0.28]],
  zug: [[[[-0.1, -0.86], [-0.5, -1.2], [-1.0, -1.42], [-1.66, -1.4]], 0.28], [[[0.04, -0.92], [-0.1, -1.4], [-0.44, -1.86], [-1.02, -2.14]], 0.28]],
};
const bz = (p, u, j) => { const v = 1 - u; return v * v * v * p[0][j] + 3 * v * v * u * p[1][j] + 3 * v * u * u * p[2][j] + u * u * u * p[3][j]; };
function ohr(c, p, b, teil, hell) {
  const N = 40, li = [], re = [], mitte = [];
  for (let i = 0; i <= N; i++) {
    const u = 1 - (1 - i / N) ** 2, x = bz(p, u, 0), y = bz(p, u, 1), a = Math.atan2(bz(p, Math.min(1, u + 0.02), 1) - bz(p, Math.max(0, u - 0.02), 1), bz(p, Math.min(1, u + 0.02), 0) - bz(p, Math.max(0, u - 0.02), 0));
    const w = b * (0.36 + 0.64 * Math.sin(Math.min(1, u * 1.5) * PI / 2)) * (u > 0.55 ? Math.sqrt(Math.max(0, 1 - ((u - 0.55) / 0.45) ** 2)) : 1), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    li.push([x + nx, y + ny]); re.push([x - nx, y - ny]); mitte.push([x, y, a, w]);
  }
  const f = poly([...li, ...re.reverse()]);
  c.beginPath(); f(c); if (!teil) { strich(c, WEISS, "#fff"); return; }
  c.fillStyle = hell ? "#55c0f8" : TUCH[1]; c.fill();
  inside(c, f, () => {
    c.beginPath(); li.forEach(q => c.lineTo(...q)); strich(c, b * 0.75, "rgba(12,80,160,.32)");
    c.beginPath(); re.slice().forEach(q => c.lineTo(...q)); strich(c, b * 0.45, "rgba(190,240,255,.6)");
    c.fillStyle = "#fff"; for (let i = 0, n = 0; n < 8; n++) { while (i < N && 1 - (1 - i / N) ** 2 < 0.2 + n * 0.108) i++; const [x, y, a, w] = mitte[i]; for (const k of n % 2 ? [0] : [-0.68, 0.68]) { c.beginPath(); c.arc(x - Math.sin(a) * w * k, y + Math.cos(a) * w * k, 0.058, 0, TAU); c.fill(); } }
    c.beginPath(); mitte.slice(0, 9).forEach(q => c.lineTo(q[0], q[1])); strich(c, 0.05, "rgba(10,50,120,.75)");
  });
  c.beginPath(); f(c); strich(c, L, INK);
}
function ohren(c, m, t) {
  const o = OHR[m], w = { "": 0.03, happy: 0.1, sad: 0.02, angry: 0.05, zug: 0.08 }[m], q = o.map(([p, b], i) => [p.map(([x, y], j) => [x + Math.sin(t * 2.4 + i * 2) * w * j * 0.5, y + Math.cos(t * 2.4 + i) * w * j * 0.35]), b]);
  for (const teil of [0, 1]) q.forEach(([p, b], i) => ohr(c, p, b, teil, i));
}
// ---------- Kopf ----------
const rund = c => c.arc(0, 0, 1.03, 0, TAU);
const offen = c => c.ellipse(F - 0.03, 0.01, 0.88, 0.89, 0, 0, TAU);                    // Gesicht schaut aus dem Tuch
function zahn(c, x, y, rot, k = 1, wurzel = false, rand = wurzel, lw = 0.07) {
  at(c, x, y, rot, k, () => {
    const p = c => { c.moveTo(-0.17, 0); c.bezierCurveTo(-0.23, 0.18, -0.21, 0.34, -0.15, 0.4); c.quadraticCurveTo(-0.07, 0.45, 0, 0.405); c.quadraticCurveTo(0.07, 0.45, 0.15, 0.4); c.bezierCurveTo(0.21, 0.34, 0.23, 0.18, 0.17, 0); if (wurzel) { c.bezierCurveTo(0.17, -0.13, 0.13, -0.2, 0.09, -0.2); c.quadraticCurveTo(0.05, -0.18, 0, -0.08); c.quadraticCurveTo(-0.05, -0.18, -0.09, -0.2); c.bezierCurveTo(-0.13, -0.2, -0.17, -0.13, -0.17, 0); } c.closePath(); };
    if (rand) { c.beginPath(); p(c); strich(c, 0.2, "#fff"); }
    shape(c, p, lin(c, -0.1, 0.42, [[0, "#ffe9b5"], [0.35, "#fffdf2"], [1, "#fff"]]), INK, lw);
    inside(c, p, () => { c.beginPath(); c.moveTo(0.15, 0); c.quadraticCurveTo(0.2, 0.25, 0.1, 0.42); strich(c, 0.09, "rgba(120,140,200,.35)"); });
  });
}
/** Schlaufe um den Zahn */
const knoten = (c, x, y, rot, k = 1) => at(c, x, y, rot, k, () => { c.beginPath(); c.moveTo(-0.215, 0.13); c.quadraticCurveTo(0, 0.2, 0.215, 0.13); strich(c, 0.14, INK); strich(c, 0.075, ROT); shape(c, ell(0.03, 0.17, 0.062), ROT, INK, 0.04); });
const schnur = (c, path, w = 0.075, rand = false) => { c.beginPath(); path(c); if (rand) strich(c, w + 0.2, "#fff"); strich(c, w + 0.075, INK); strich(c, w, ROT); };
/** Augenpaar: große kastanienbraune Augen; dx/dy Blick in Augenradien */
function auge(c, x, y, r, dx, dy, feucht) {
  const p = ell(x, y, r * 0.92, r * 1.06); shape(c, p, "#fff", null);
  inside(c, p, () => {
    const ix = x + dx * r, iy = y + dy * r; shape(c, ell(ix, iy, r * 0.66, r * 0.7), "#7b3a16", INK, 0.03); shape(c, ell(ix, iy + r * 0.26, r * 0.45, r * 0.32), "#d9812f", null); shape(c, ell(ix, iy, r * 0.36, r * 0.4), INK, null);
    shape(c, ell(ix - r * 0.24, iy - r * 0.28, r * 0.24, r * 0.27), "#fff", null); shape(c, ell(ix + r * 0.26, iy + r * 0.28, r * 0.11), "#fff", null);
    if (feucht) shape(c, ell(x, y + r * 1.05, r, r * 0.42), "#9be6ff", null);
    c.beginPath(); c.ellipse(x, y - r * 0.12, r * 0.92, r * 1.06, 0, PI, TAU); strich(c, 0.06, "rgba(60,50,120,.25)");
  });
  shape(c, p, null, INK, 0.062);
}
function gesicht(c, m, o) {
  const f = HAUT[m], t = o.t || 0, zu = o.blink && m !== "happy", w = m === "angry";
  // Wirbelhaar unter dem Tuch
  const haar = c => { c.moveTo(-0.95, -0.2); c.bezierCurveTo(-0.72, -0.34, -0.6, -0.42, -0.5, -0.6); c.bezierCurveTo(-0.3, -0.44, -0.1, -0.46, 0.06, -0.6); c.bezierCurveTo(0.3, -0.42, 0.62, -0.42, 0.98, -0.24); c.lineTo(1.0, -1.1); c.lineTo(-1.1, -1.1); c.closePath(); };
  inside(c, offen, () => {
    shape(c, haar, lin(c, -0.9, -0.3, [[0, "#b8431a"], [1, "#e8692a"]]), INK, 0.065);
    c.beginPath(); c.moveTo(-0.8, -0.5); c.quadraticCurveTo(-0.62, -0.56, -0.54, -0.72); c.moveTo(0.3, -0.62); c.quadraticCurveTo(0.5, -0.54, 0.7, -0.52); strich(c, 0.055, "#ffa35c");
  });
  const ay = m === "" ? -0.2 : m === "zug" ? -0.2 : -0.08, ar = m === "sad" ? 0.29 : m === "zug" ? 0.31 : 0.27, ax = m === "zug" ? [F - 0.24, F + 0.42] : [F - 0.36, F + 0.31];
  // Sommersprossen
  for (const [x, y] of [[-0.5, 0.26], [-0.38, 0.33], [-0.55, 0.38], [0.02, 0.19], [0.12, 0.24], [0.2, 0.17]]) shape(c, ell(x, y, 0.028), "rgba(110,45,15,.55)", null);
  // dicke Backe quillt vorn über das Tuch
  const zg = m === "zug", bx = zg ? -0.68 : m === "" ? 0.88 : 0.74, by = zg ? 0.46 : 0.42, br = m === "happy" ? 0.43 : w ? 0.48 : m === "" ? 0.43 : 0.45, pu = Math.sin(t * 3) * 0.012;
  c.save(); c.beginPath(); c.rect(-3, -3, 6, 6); c.arc(0, 0, 1.07, 0, TAU); c.clip("evenodd"); c.beginPath(); c.arc(bx, by, br + pu, 0, TAU); strich(c, WEISS, "#fff"); c.restore();
  const g = c.createRadialGradient(bx - 0.1, by - 0.14, 0.04, bx, by, br); g.addColorStop(0, f[0]); g.addColorStop(0.72, f[1]); g.addColorStop(1, f[2]); shape(c, ell(bx, by, br + pu), g, null);
  c.beginPath(); if (zg) c.arc(bx, by, br + pu, 0.75, 5.5); else c.arc(bx, by, br + pu, -1.95, 2.0); strich(c, L, INK);
  shape(c, ell(bx + (zg ? -0.02 : 0.06), by + 0.05, 0.25, 0.2), w ? "rgba(255,30,40,.55)" : "rgba(255,70,70,.45)", null); shape(c, ell(bx + 0.04, by - 0.22, 0.13, 0.06, 0.2), "rgba(255,255,255,.75)", null);
  if (!zg) shape(c, ell(-0.52, 0.32, 0.14, 0.1), "rgba(255,70,70,.28)", null);
  // Augen
  ax.forEach((x, i) => {
    const s = i ? 1 : -1;
    if (m === "happy" || zu) { c.beginPath(); if (zu) { c.moveTo(x - 0.2, ay + 0.03); c.lineTo(x + 0.2, ay + 0.03); } else c.arc(x, ay + 0.1, 0.22, PI * 1.08, PI * 1.92); strich(c, 0.11, INK); return; }
    const [dx, dy] = m === "" ? [0.1 - s * 0.2, 0.3] : m === "zug" ? [i ? 0.06 : 0.4, 0.34] : m === "sad" ? [0.06, 0.34] : [0.24, 0.05];
    auge(c, x, ay, ar, dx, dy, m === "sad");
    if (w) { inside(c, ell(x, ay, ar, ar * 1.1), () => shape(c, poly([[x - s * 0.4, ay - 0.02], [x + s * 0.4, ay - 0.27], [x + s * 0.4, ay - 0.6], [x - s * 0.4, ay - 0.6]]), f[1], null)); }
  });
  // Brauen
  ax.forEach((x, i) => {
    const s = i ? 1 : -1; c.beginPath();
    if (w) { c.moveTo(x - s * 0.27, ay - 0.05); c.lineTo(x + s * 0.27, ay - 0.31); strich(c, 0.2, INK); strich(c, 0.1, "#e8692a"); return; }
    const y = ay - ar - (m === "happy" ? 0.1 : 0.12), k = m === "sad" ? 0.13 : m === "zug" ? 0.04 : 0.05; c.moveTo(x - s * 0.18, y - k); c.quadraticCurveTo(x, y - 0.09, x + s * 0.18, y + k); strich(c, 0.17, INK); strich(c, 0.085, "#e8692a");
  });
  mund(c, m, t);
}
const ZUGM = c => { c.moveTo(-0.2, 0.32); c.bezierCurveTo(0.1, 0.12, 0.6, 0.12, 0.9, 0.26); c.bezierCurveTo(1.0, 0.6, 0.72, 0.95, 0.34, 0.93); c.bezierCurveTo(0.0, 0.92, -0.24, 0.64, -0.2, 0.32); c.closePath(); };
/** Ruhiger Mund: breites, klares Dunkelrot für genau einen Zahn */
const MUNDP = c => { c.moveTo(-0.4, 0.2); c.quadraticCurveTo(-0.08, 0.27, 0.22, 0.18); c.bezierCurveTo(0.33, 0.15, 0.37, 0.22, 0.35, 0.31); c.bezierCurveTo(0.33, 0.52, 0.18, 0.66, -0.08, 0.66); c.bezierCurveTo(-0.34, 0.66, -0.49, 0.52, -0.51, 0.32); c.bezierCurveTo(-0.51, 0.22, -0.47, 0.18, -0.4, 0.2); c.closePath(); };
const GAUMEN = c => { c.beginPath(); c.moveTo(-0.6, 0.19); c.quadraticCurveTo(-0.08, 0.32, 0.45, 0.17); };
const MUND = c => { c.beginPath(); MUNDP(c); };
/** Schleife um den Zahn, Mitte bei 0,0 */
function schleife(c, x, y, rot, k) {
  at(c, x, y, rot, k, () => {
    for (const d of [-1, 1]) shape(c, c => { c.moveTo(0, 0); c.bezierCurveTo(d * 0.08, -0.17, d * 0.3, -0.2, d * 0.3, -0.02); c.bezierCurveTo(d * 0.3, 0.14, d * 0.1, 0.13, 0, 0); c.closePath(); }, ROT, INK, 0.05);
    shape(c, ell(0, 0, 0.07, 0.075), "#ff6a74", INK, 0.045);
  });
}
function mund(c, m, t) {
  const DU = "#7d1630", ZU = "#ff7f93";
  if (m === "happy") {
    const p = c => { c.moveTo(-0.5, 0.2); c.bezierCurveTo(-0.24, 0.3, 0.2, 0.3, 0.42, 0.18); c.bezierCurveTo(0.46, 0.92, -0.44, 0.98, -0.5, 0.2); c.closePath(); };
    shape(c, p, DU, null); inside(c, p, () => { shape(c, ell(-0.02, 0.82, 0.32, 0.22), ZU, null); c.beginPath(); c.moveTo(-0.6, 0.18); c.bezierCurveTo(-0.24, 0.34, 0.2, 0.34, 0.5, 0.16); strich(c, 0.2, "#ff9aa6"); shape(c, ell(-0.03, 0.33, 0.13, 0.1), "#c9304c", null); c.beginPath(); c.moveTo(-0.12, 0.3); c.quadraticCurveTo(-0.03, 0.4, 0.06, 0.3); strich(c, 0.035, "#8a1530"); });
    shape(c, p, null, INK, 0.08); return;
  }
  if (m === "sad") {
    const p = c => { c.moveTo(-0.3, 0.6); c.bezierCurveTo(-0.24, 0.32, 0.16, 0.3, 0.26, 0.56); c.quadraticCurveTo(0.12, 0.5, 0.02, 0.54); c.quadraticCurveTo(-0.14, 0.6, -0.3, 0.6); c.closePath(); }; shape(c, p, DU, INK, 0.075); return;
  }
  if (m === "angry") {
    const p = c => { c.moveTo(-0.42, 0.36); c.quadraticCurveTo(-0.04, 0.22, 0.34, 0.34); c.quadraticCurveTo(0.38, 0.56, 0.3, 0.72); c.quadraticCurveTo(-0.04, 0.64, -0.38, 0.74); c.quadraticCurveTo(-0.48, 0.56, -0.42, 0.36); c.closePath(); };
    shape(c, p, DU, null); inside(c, p, () => { c.beginPath(); c.moveTo(-0.5, 0.33); c.quadraticCurveTo(-0.04, 0.19, 0.4, 0.31); strich(c, 0.16, "#ff9aa6"); c.beginPath(); c.moveTo(-0.5, 0.78); c.quadraticCurveTo(-0.04, 0.66, 0.4, 0.76); strich(c, 0.2, "#ff9aa6"); }); shape(c, p, null, INK, 0.08); return;
  }
  if (m === "zug") {                                                                   // Mund weit offen, der Zahn sitzt vorn am Oberkiefer
    shape(c, ZUGM, DU, null); inside(c, ZUGM, () => { shape(c, ell(0.32, 0.98, 0.42, 0.18), "#a3243f", null); c.beginPath(); c.moveTo(-0.3, 0.3); c.bezierCurveTo(0.1, 0.1, 0.6, 0.1, 1.0, 0.24); strich(c, 0.2, "#ff9aa6"); }); shape(c, ZUGM, null, INK, 0.085); return;
  }
  MUND(c); c.fillStyle = "#4d0b24"; c.fill();
  inside(c, MUNDP, () => { GAUMEN(c); strich(c, 0.13, "#ff9aa6"); });
}
function tuch(c, m) {
  const ring = c => { rund(c); c.closePath(); offen(c); };
  c.beginPath(); ring(c); c.fillStyle = lin(c, -1, 1, [[0, TUCH[0]], [0.4, TUCH[1]], [1, TUCH[2]]]); c.fill("evenodd");
  c.save(); c.beginPath(); ring(c); c.clip("evenodd"); c.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { const a = i * TAU / 26, r = i % 2 ? 0.98 : 0.86; c.beginPath(); c.arc(Math.cos(a) * r + (i % 2 ? 0 : 0.03), Math.sin(a) * r, 0.05, 0, TAU); c.fill(); } c.restore();
  c.beginPath(); offen(c); strich(c, 0.07, INK); c.beginPath(); rund(c); strich(c, L, INK);
}
function knotenOben(c, m) {
  // Haarwirbel, der sich vorn aus dem Tuch dreht
  const wi = c => { c.moveTo(0.02, -0.78); c.bezierCurveTo(0.1, -1.16, 0.62, -1.26, 0.72, -0.92); c.bezierCurveTo(0.78, -0.68, 0.5, -0.56, 0.4, -0.72); c.bezierCurveTo(0.36, -0.82, 0.46, -0.9, 0.53, -0.84); c.bezierCurveTo(0.42, -1.0, 0.24, -0.86, 0.3, -0.58); c.quadraticCurveTo(0.08, -0.56, 0.02, -0.78); c.closePath(); };
  c.beginPath(); wi(c); shape(c, wi, lin(c, -1.15, -0.55, [[0, "#ff9142"], [1, "#d5521d"]]), INK, 0.07); c.beginPath(); c.moveTo(0.16, -0.84); c.quadraticCurveTo(0.28, -1.05, 0.5, -1.03); strich(c, 0.05, "#ffc48a");
  // Tuchknoten
  const p = c => { c.moveTo(-0.24, -1.12); c.quadraticCurveTo(0, -1.24, 0.22, -1.1); c.quadraticCurveTo(0.3, -0.96, 0.2, -0.82); c.quadraticCurveTo(-0.02, -0.74, -0.24, -0.84); c.quadraticCurveTo(-0.32, -0.98, -0.24, -1.12); c.closePath(); };
  shape(c, p, lin(c, -1.2, -0.78, [[0, TUCH[0]], [0.6, TUCH[1]], [1, TUCH[2]]]), INK, L); for (const [x, y] of [[-0.1, -1.04], [0.1, -0.93], [-0.12, -0.87]]) shape(c, ell(x, y, 0.048), "#fff", null);
}
function vorne(c, m, t) {
  const s = Math.sin(t * 3.2);
  if (m === "") {
    const r = 0.24 + s * 0.06, zx = 0.05, zy = 0.22, kx = zx - Math.sin(r) * 0.36 + 0.17, ky = zy + Math.cos(r) * 0.36 + 0.04;
    // der eine Zahn hängt am Zahnfleisch, daneben ist nur Lücke
    MUND(c); strich(c, 0.08, INK); c.save(); c.beginPath(); c.rect(-1, 0.26, 2, 1); c.clip(); zahn(c, zx, zy, r, 1.42, false, false, 0.046); c.restore(); c.save(); c.beginPath(); MUNDP(c); c.clip(); GAUMEN(c); strich(c, 0.13, "#ff9aa6"); c.restore();
    c.save(); c.beginPath(); c.rect(-1, 0, 2, 0.28); c.clip(); MUND(c); strich(c, 0.08, INK); c.restore();
    const f = c => { c.moveTo(kx, ky); c.bezierCurveTo(kx + 0.2, ky + 0.04, kx + 0.24, 0.8, kx + 0.2 + s * 0.03, 0.98); c.bezierCurveTo(kx + 0.14, 1.14, kx + 0.36, 1.2, kx + 0.24, 1.42); };
    c.save(); c.beginPath(); c.rect(-3, -3, 6, 6); c.arc(0, 0, 1.07, 0, TAU); c.clip("evenodd"); c.beginPath(); f(c); strich(c, 0.3, "#fff"); c.beginPath(); c.arc(kx + 0.24, 1.44, 0.11, 0, TAU); strich(c, 0.24, "#fff"); c.restore();
    schnur(c, f, 0.07);
    at(c, zx, zy, r, 1, () => { c.beginPath(); c.moveTo(-0.31, 0.33); c.quadraticCurveTo(0, 0.41, 0.31, 0.33); strich(c, 0.1, INK); strich(c, 0.05, ROT); });
    schleife(c, kx, ky, r + 0.1, 0.5); shape(c, ell(kx + 0.24, 1.44, 0.11), ROT, INK, 0.055); shape(c, ell(kx + 0.21, 1.4, 0.033), "#ffc0c0", null);
  } else if (m === "happy") {
    // Zahn fliegt im Bogen davon
    c.setLineDash([0.02, 0.15]); c.beginPath(); c.moveTo(0.5, 0.0); c.bezierCurveTo(0.95, -0.55, 0.86, -1.1, 1.0, -1.32); strich(c, 0.13, INK); strich(c, 0.075, "#fff"); c.setLineDash([]);
    schnur(c, c => { c.moveTo(1.12, -1.6); c.bezierCurveTo(0.92, -1.3, 1.36, -1.2, 1.22, -0.92); c.bezierCurveTo(1.16, -0.78, 1.34, -0.7, 1.42, -0.82); }, 0.075, true);
    at(c, 1.2, -1.62 + s * 0.05, 0.5, 1.15, () => zahn(c, 0, -0.1, 0, 1, true)); knoten(c, 1.2, -1.72 + s * 0.05, 0.5, 1.15);
    for (const [x, y, r] of [[0.72, -1.52, 0.17], [1.56, -1.22, 0.14], [1.52, -1.96, 0.12]]) { const p = star(x, y, r, r * 0.3, 4); c.beginPath(); p(c); strich(c, 0.13, INK); c.fillStyle = "#ffe45c"; c.fill(); }
  } else if (m === "sad") {
    schnur(c, c => { c.moveTo(0.02, 0.5); c.quadraticCurveTo(0.03 + s * 0.02, 0.8, 0.02 + s * 0.05, 1.08); }, 0.04); at(c, 0.02 + s * 0.05, 1.06, s * 0.12, 0.95, () => { zahn(c, 0, 0.06, 0, 1, true); knoten(c, 0, 0.0, 0, 1); });
    for (const [x, d] of [[F - 0.5, 0], [F + 0.42, 0.05]]) { const y = 0.3 + d, p = c => { c.moveTo(x, y - 0.17); c.bezierCurveTo(x + 0.17, y + 0.04, x + 0.13, y + 0.2, x, y + 0.2); c.bezierCurveTo(x - 0.13, y + 0.2, x - 0.17, y + 0.04, x, y - 0.17); c.closePath(); }; shape(c, p, "#7fd9ff", INK, 0.05); shape(c, ell(x - 0.04, y + 0.08, 0.03, 0.05), "#fff", null); }
  } else if (m === "angry") {
    const z = Math.sin(t * 30) * 0.012; zahn(c, -0.06, 0.3, 0.08, 1.02);
    schnur(c, c => { c.moveTo(-1.34, 0.66 + z); c.lineTo(-0.3, 0.57 - z); c.quadraticCurveTo(-0.05, 0.6, 0.2, 0.55); c.lineTo(1.52, 0.4 + z); }, 0.1, false);
    // Zahn beißt vor der Schnur
    inside(c, box(-0.3, 0.2, 0.5, 0.36, 0), () => zahn(c, -0.06, 0.3, 0.08, 1.02));
    for (const [x, y, d] of [[-1.36, 0.66, -1], [1.54, 0.4, 1]]) { schnur(c, c => { c.moveTo(x, y); c.lineTo(x + d * 0.2, y - 0.15); c.moveTo(x, y); c.lineTo(x + d * 0.22, y + 0.12); }, 0.07, true); shape(c, ell(x, y, 0.1), ROT, INK, 0.05); }
    c.beginPath(); for (const [x, y] of [[-1.3, 0.4], [1.4, 0.14]]) { c.moveTo(x, y); c.lineTo(x + 0.2 * Math.sign(x) * -1, y - 0.02); } strich(c, 0.05, "#fff");
  } else if (m === "zug") {                                                            // Zahn wird schräg nach vorn gezogen, bleibt aber im Zahnfleisch
    const w = ZUGZ.w + Math.sin(t * 24) * 0.02; inside(c, c => { c.moveTo(-0.4, 0.26); c.bezierCurveTo(0.1, 0.12, 0.6, 0.12, 0.9, 0.26); c.lineTo(2, 0.3); c.lineTo(2, 2); c.lineTo(-0.4, 2); c.closePath(); }, () => zahn(c, ZUGZ.x, ZUGZ.y, w, 1.85));
    const g = c => { c.moveTo(ZUGZ.x - 0.36, 0.16); c.quadraticCurveTo(ZUGZ.x, 0.12, ZUGZ.x + 0.3, 0.2); c.quadraticCurveTo(ZUGZ.x + 0.34, 0.32, ZUGZ.x + 0.2, 0.33); c.quadraticCurveTo(ZUGZ.x + 0.02, 0.4, ZUGZ.x - 0.2, 0.38); c.quadraticCurveTo(ZUGZ.x - 0.34, 0.32, ZUGZ.x - 0.36, 0.16); c.closePath(); };
    inside(c, ZUGM, () => shape(c, g, "#ff9aa6", INK, 0.055)); c.beginPath(); c.moveTo(0.1, 0.17); c.bezierCurveTo(0.4, 0.13, 0.7, 0.17, 0.9, 0.26); strich(c, 0.085, INK);
  }
}
const ZUGZ = { x: 0.42, y: 0.25, w: -0.75 };                                          // Ansatz und Neigung des Zahns unter Zug
const stimmung = o => o.zug ? "zug" : o.mood || (o.effort ? "angry" : "");
const stil = {
  back(c, ch, x, y, r, dir, lw, o) { at(c, x, y, 0, r * dir, () => ohren(c, stimmung(o), o.t || 0), r); },
  face: {
    eye: "shades", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw, o) { const m = stimmung(o), f = HAUT[m]; at(c, x, y, 0, r * dir, () => { shape(c, rund, lin(c, -0.9, 1, [[0, f[0]], [0.5, f[1]], [1, f[2]]]), null); tuch(c, m); gesicht(c, m, o); }, r); },
    mouth() {},
  },
  front(c, ch, x, y, r, dir, lw, o) { const m = stimmung(o); at(c, x, y, 0, r * dir, () => { knotenOben(c, m); vorne(c, m, o.t || 0); }, r); },
};

// ---------- Arena: Badezimmer am Abend ----------
function buerste(b, x, y, rot, h, col, hell, mood) {
  at(b, x, y, rot, 1, () => {
    shape(b, box(-13, -h, 26, h, 12), linX(b, -13, 13, [[0, hell], [0.5, col], [1, col]]), INK, 5);
    for (let i = 0; i < 4; i++) shape(b, box(11, -h - 62 + i * 17, 26, 17, 3), i % 2 ? "#dff6ff" : "#fff", INK, 4);
    shape(b, box(-21, -h - 72, 38, 88, 17), linX(b, -21, 17, [[0, hell], [0.6, col], [1, col]]), INK, 5);
    for (const k of [-11, 6]) { shape(b, ell(k, -h - 40, 8.5, 10), "#fff", INK, 3.5); shape(b, ell(k + 3, -h - 38, 4.2), INK, null); } shape(b, ell(-2, -h - 17, 5.5, 7), "#7d1630", INK, 3.5);
  });
}
function bad(b, R) {
  b.fillStyle = lin(b, -270, FT, [[0, "#3b8f9e"], [0.55, "#7ccfcb"], [1, "#c3efe0"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  b.lineWidth = 5; b.strokeStyle = "rgba(255,255,255,.2)"; b.beginPath(); for (let y = FT - 90; y > R.y0; y -= 90) { b.moveTo(R.x0, y); b.lineTo(R.x1, y); } for (let x = M - 45 - 90 * 16; x < R.x1; x += 90) { b.moveTo(x, R.y0); b.lineTo(x, FT); } b.stroke();
  for (const [i, j] of [[2, 1], [17, 1], [19, 3], [5, 3], [7, 0], [13, 1]]) { b.fillStyle = "rgba(255,255,255,.16)"; b.fillRect(M - 45 - 90 * 10 + i * 90, FT - 90 - j * 90, 90, 90); }
  // runder Spiegel mit Mond
  b.save(); b.translate(-52, -46); glow(b, 250, 60, 260, "255,250,210", 0.5); shape(b, ell(250, 60, 150), "#fff6dc", INK, 6); shape(b, ell(250, 60, 126), lin(b, -70, 190, [[0, "#2c3f8f"], [1, "#7f7fd0"]]), INK, 5);
  inside(b, ell(250, 60, 123), () => { glow(b, 286, 30, 90, "255,245,190", 0.7); shape(b, ell(286, 30, 38), "#fff3bd", null); shape(b, ell(272, 20, 8), "#ecd995", null); shape(b, ell(298, 42, 6), "#ecd995", null); for (const [x, y] of [[180, 10], [205, 80], [225, -20], [330, 110], [175, 120]]) shape(b, star(x, y, 9, 3, 4), "#fff", null); b.fillStyle = "rgba(255,255,255,.18)"; b.beginPath(); poly([[150, 190], [270, -80], [310, -80], [190, 190]])(b); b.fill(); }); b.restore();
  // Ablage
  shape(b, box(R.x0 - 20, 288, R.x1 - R.x0 + 40, 48, 4), lin(b, 288, 336, [[0, "#fff"], [0.4, "#f3f7ff"], [1, "#b9cbe6"]]), INK, 6);
  // Becher mit drei Bürsten
  b.save(); b.translate(-68, 0); schatten(b, 560, 110, 0.18, 292);
  buerste(b, 528, 250, -0.34, 170, "#ff7a3d", "#ffb27e"); buerste(b, 566, 250, 0.03, 196, "#ffd23f", "#fff0a0"); buerste(b, 604, 250, 0.36, 160, "#8b6cf0", "#c3b0ff");
  const be = poly([[482, 128], [650, 128], [632, 292], [500, 292]]); shape(b, be, linX(b, 482, 650, [[0, "#ffd0dc"], [0.4, "#ff8fae"], [1, "#d95a86"]]), INK, 6); shape(b, box(474, 116, 184, 24, 12), "#ffc2d2", INK, 6);
  at(b, 566, 188, 0, 170, () => { zahn(b, 0, 0, 0, 1, true, false); }); b.fillStyle = INK; for (const k of [-10, 10]) { b.beginPath(); b.ellipse(566 + k, 210, 4, 5.5, 0, 0, TAU); b.fill(); } b.beginPath(); b.arc(566, 218, 9, 0.2, PI - 0.2); strich(b, 4.5, INK); b.restore();
  // Zahnpastatube
  b.save(); b.translate(262, 0); schatten(b, 1290, 90, 0.18, 292);
  const tu = c => { c.moveTo(1222, 40); c.lineTo(1362, 40); c.bezierCurveTo(1366, 130, 1346, 190, 1330, 236); c.lineTo(1254, 236); c.bezierCurveTo(1238, 190, 1218, 130, 1222, 40); c.closePath(); };
  shape(b, tu, linX(b, 1222, 1362, [[0, "#fff"], [0.6, "#eef4ff"], [1, "#b7c8ea"]]), INK, 6); inside(b, tu, () => { b.beginPath(); b.moveTo(1200, 150); b.bezierCurveTo(1260, 100, 1310, 200, 1390, 130); strich(b, 40, "#ff5a6e"); strich(b, 14, "#fff"); }); shape(b, tu, null, INK, 6);
  shape(b, box(1214, 16, 156, 34, 6), "#ff5a6e", INK, 6); shape(b, box(1252, 236, 80, 54, 8), "#3fb4f4", INK, 6); b.beginPath(); for (let x = 1266; x < 1326; x += 14) { b.moveTo(x, 246); b.lineTo(x, 280); } strich(b, 4, "rgba(10,40,100,.5)"); b.restore();
  // Seife mit Schaum
  shape(b, ell(1010, 282, 104, 20), "#ffd23f", INK, 6); shape(b, box(936, 216, 148, 62, 28), lin(b, 216, 278, [[0, "#c9b6ff"], [1, "#8f74e6"]]), INK, 6); for (const [x, y, r] of [[950, 212, 26], [988, 198, 32], [1028, 206, 25], [972, 232, 17]]) { shape(b, ell(x, y, r), "#f4fbff", INK, 4.5); shape(b, ell(x - r * 0.3, y - r * 0.35, r * 0.25), "#fff", null); }
  // Handtuch
  b.save(); b.translate(-330, -72); shape(b, box(1480, -96, 230, 20, 10), "#ffd23f", INK, 6); shape(b, box(1506, -84, 178, 176, 8), linX(b, 1506, 1684, [[0, "#ffb27e"], [0.5, "#ff8a4c"], [1, "#e0642e"]]), INK, 6); for (const y of [34, 56]) { b.fillStyle = "#fff"; b.fillRect(1509, y, 172, 11); } b.beginPath(); for (let x = 1518; x < 1680; x += 18) { b.moveTo(x, 94); b.lineTo(x, 110); } strich(b, 7, INK); b.restore();
  K.boden(b, R, "#fdf1d2", "#f3dcae", "rgba(255,255,255,.95)", "#6b4a3a");
  b.fillStyle = lin(b, FT, FT + 40, [[0, "rgba(90,50,60,.3)"], [1, "rgba(90,50,60,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 40);
}
const AR = "ideejojo";
if (!TEILE.PLUS[AR]) { ARENAS.push({ id: AR, price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 }); TEILE.PLUS[AR] = { bg: bad, mid() {}, lite() {} }; TEILE.ARENA_BG[AR] = bad; TEILE.OBS_STYLE[AR] = TEILE.OBS_STYLE.stadion; }

// ---------- Super ----------
function pfeil(c, p, b0, b1, kopf, f1, f2) {                                          // Bézier-Pfeil, wird nach vorn breiter
  const N = 60, li = [], re = [], kl = 0.93; let e;
  for (let i = 0; i <= N; i++) { const u = i / N * kl, x = bz(p, u, 0), y = bz(p, u, 1), a = Math.atan2(bz(p, u + 0.01, 1) - y, bz(p, u + 0.01, 0) - x), w = b0 + (b1 - b0) * (i / N); li.push([x - Math.sin(a) * w, y + Math.cos(a) * w]); re.push([x + Math.sin(a) * w, y - Math.cos(a) * w]); e = [x, y, a]; }
  const [x, y, a] = e, s = Math.sin(a), k = Math.cos(a), f = poly([...li, [x - s * kopf, y + k * kopf], [x + k * kopf * 1.45, y + s * kopf * 1.45], [x + s * kopf, y - k * kopf], ...re.reverse()]);
  c.beginPath(); f(c); strich(c, 15, "#fff"); shape(c, f, linX(c, p[0][0], p[3][0], [[0, f1], [1, f2]]), INK, 6);
}
/** Zahnfee sitzt mit Klemmbrett auf der Latte (0,0 = Sitzfläche) und schaut dem Ball entgegen */
function fee(c, x, y, t) {
  at(c, x, y, 0, 1.12, () => {
    const fl = Math.sin(t * 14) * 0.1, haut = "#ffd3a8";
    const alle = teil => {
      const S = (p, f, w = 5) => { if (!teil) { c.beginPath(); p(c); strich(c, 15, "#fff"); } else shape(c, p, f, INK, w); };
      const G = (p, w, f) => { c.beginPath(); p(c); if (!teil) strich(c, w + 17, "#fff"); else { strich(c, w + 9, INK); strich(c, w, f); } };
      at(c, 12, -34, fl, 1, () => { S(ell(26, -20, 27, 15, -0.75), "#d8f6ff"); S(ell(24, 6, 19, 11, 0.3), "#b9ecff"); });
      G(c => { c.moveTo(6, -6); c.lineTo(-14, -4); c.lineTo(-13, 24); c.moveTo(12, -4); c.lineTo(4, -2); c.lineTo(6, 26); }, 7, haut);
      S(ell(-17, 30, 10, 7), "#8b6cf0", 4.5); S(ell(2, 32, 10, 7), "#8b6cf0", 4.5);
      S(c => { c.moveTo(-8, -46); c.quadraticCurveTo(14, -46, 26, 0); c.quadraticCurveTo(4, 10, -20, 0); c.quadraticCurveTo(-18, -34, -8, -46); c.closePath(); }, "#ff8fc0");
      S(ell(2, -112, 14), "#8b6cf0"); S(ell(-4, -72, 34, 32), haut);
      S(c => { c.moveTo(-36, -80); c.bezierCurveTo(-34, -118, 32, -118, 32, -66); c.bezierCurveTo(22, -86, -8, -94, -36, -80); c.closePath(); }, "#8b6cf0");
      S(poly([[-62, -46], [-26, -38], [-34, 2], [-70, -6]]), "#c9803e");
      if (teil) { shape(c, poly([[-59, -39], [-31, -33], [-37, -5], [-65, -11]]), "#fff", null); at(c, -48, -34, 0.2, 48, () => zahn(c, 0, 0, 0, 1, false)); }
      G(c => { c.moveTo(-4, -32); c.quadraticCurveTo(-14, -16, -28, -20); }, 6, haut);
    };
    alle(0); alle(1);
    for (const k of [-19, 7]) { shape(c, ell(k, -70, 10.5, 12), "#fff", INK, 4); shape(c, ell(k - 3.5, -69, 6), INK, null); shape(c, ell(k - 5.5, -72, 2), "#fff", null); }
    shape(c, ell(-27, -55, 5, 3.5), "rgba(255,70,110,.5)", null); shape(c, ell(17, -55, 5, 3.5), "rgba(255,70,110,.5)", null);
    c.beginPath(); c.arc(-7, -57, 7, 0.25, PI - 0.25); strich(c, 4.5, INK);
  });
}
/** Ziffer 1 oder 2 auf runder Marke */
function marke(c, x, y, n, f) {
  shape(c, ell(x, y, 35), "#fff", null); shape(c, ell(x, y, 29), f, INK, 6);
  c.beginPath(); if (n === 1) { c.moveTo(x - 9, y - 7); c.lineTo(x + 3, y - 15); c.lineTo(x + 3, y + 15); } else { c.moveTo(x - 10, y - 7); c.bezierCurveTo(x - 8, y - 20, x + 13, y - 18, x + 10, y - 4); c.bezierCurveTo(x + 8, y + 4, x - 6, y + 8, x - 10, y + 14); c.lineTo(x + 12, y + 14); } strich(c, 9, INK);
}
const superbild = {
  zeit: 1.05, arena: AR, chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),             // Köpfe und Ball zeichnet der Aufbau groß
  vorn(c, s) {
    const t = s.t, jx = 400, jy = 508, jr = 122, jw = -0.07, bx = 1262 + Math.sin(t * 5) * 5, by = 556, gx = 716, gy = 318;
    schatten(c, jx, 125, 0.25, 660); schatten(c, 1410, 110, 0.25, 660);
    // Rückweg: der gehaltene Ball schnappt zurück auf Jojos Stirn
    c.beginPath(); c.moveTo(bx - 66, by - 84); c.bezierCurveTo(1100, 408, 990, 366, 850, 348); c.setLineDash([18, 20]); strich(c, 13, "rgba(20,30,70,.75)"); strich(c, 7, "#fff"); c.setLineDash([]);
    at(c, 846, 347, PI + 0.12, 1, () => shape(c, poly([[0, -19], [32, 0], [0, 19]]), "#fff", INK, 5));
    // Jojo stemmt sich dagegen
    K.drawWornShoe(c, undefined, jx - 4, 636, 42, 1, "#ff6b1a", -0.28, t);
    at(c, jx, jy, jw, 1, () => K.drawHead(c, "idee", 0, 0, jr, { dir: 1, zug: true, look: 0, t }));
    // Gegnerin hat gehalten
    K.drawWornShoe(c, undefined, 1420, 634, 38, -1, "#22d3ee", -0.25, t);
    shape(c, star(1290, 552, 118, 74, 11, 0.2), "#fff", INK, 6); shape(c, star(1290, 552, 95, 62, 11, 0.2), "#ffd23f", null);
    at(c, 1404, 540, 0.12, 1, () => K.drawHead(c, "nala", 0, 0, 90, { dir: -1, mood: "angry", look: PI, t }));
    K.drawBall(c, "klassik", bx, by, 54, 0.4, 1, null, { t });
    // Gummiband: an den Enden dick, in der Mitte fast fadendünn
    const za = ZUGZ.w + jw, zx0 = jx + jr * (ZUGZ.x * Math.cos(jw) - ZUGZ.y * Math.sin(jw)), zy0 = jy + jr * (ZUGZ.x * Math.sin(jw) + ZUGZ.y * Math.cos(jw)), zx = zx0 - Math.sin(za) * jr * 0.52, zy = zy0 + Math.cos(za) * jr * 0.52;
    const ex = bx - 50, ey = by, band = k => c => { const o = [], u2 = []; for (let i = 0; i <= 60; i++) { const u = i / 60, q = Math.abs(2 * u - 1), w = 3.5 + 11 * q ** 2.6 + k, X = zx + (ex - zx) * u, Y = zy + (ey - zy) * u; o.push([X, Y - w]); u2.push([X, Y + w]); } poly([...o, ...u2.reverse()])(c); };
    for (const [k, f] of [[11, "#fff"], [5.5, INK], [0, ROTD]]) { c.beginPath(); band(k)(c); c.fillStyle = f; c.fill(); }
    c.save(); c.beginPath(); band(0)(c); c.clip(); c.translate(0, -5); c.beginPath(); band(-1)(c); c.fillStyle = ROT; c.fill(); c.restore();
    c.beginPath(); for (const [a, b, d] of [[0.3, 0.42, -30], [0.36, 0.52, 28], [0.56, 0.7, -30], [0.62, 0.72, 28]]) { c.moveTo(zx + (ex - zx) * a, zy + (ey - zy) * a + d); c.lineTo(zx + (ex - zx) * b, zy + (ey - zy) * b + d); } strich(c, 6, "rgba(184,15,44,.75)");
    // Schlaufen um Zahn und Ball
    at(c, zx0, zy0, za, jr, () => { c.beginPath(); c.moveTo(-0.4, 0.49); c.quadraticCurveTo(0, 0.57, 0.4, 0.49); strich(c, 0.17, INK); strich(c, 0.095, ROT); }); at(c, zx, zy, za, jr, () => schleife(c, 0, 0, 0, 0.7));
    c.beginPath(); c.ellipse(bx - 6, by, 18, 53, 0.02, 0, TAU); strich(c, 21, INK); strich(c, 11, ROT); shape(c, ell(bx - 42, by, 16, 19), ROT, INK, 6);
    // Ball ist zurück: das Band hängt jetzt als lockere Schlaufe zwischen Zahn und Ball
    const lose = c => { c.moveTo(zx, zy); c.bezierCurveTo(590, 500, 700, 560, 712, 482); c.bezierCurveTo(716, 420, 620, 424, 634, 478); c.bezierCurveTo(652, 530, 800, 480, gx + 14, gy + 48); };
    for (const [w, f] of [[27, "#fff"], [18, INK], [9, ROT]]) { c.beginPath(); lose(c); strich(c, w, f); }
    at(c, zx, zy, za, jr, () => schleife(c, 0, 0, 0, 0.7));
    shape(c, ell(gx, gy, 61), "#fff", null); K.drawBall(c, "klassik", gx, gy, 54, 1.4, 1, null, { t });
    c.beginPath(); c.ellipse(gx, gy, 52, 52, 0, 0.35, PI - 0.35); strich(c, 15, INK); strich(c, 7, ROT); shape(c, ell(gx + 4, gy + 53, 12, 11), ROT, INK, 5);
    marke(c, bx + 6, by - 132, 1, "#fff");
  },
  ganzvorn(c, s) {                                                                     // zweiter Schuss: vom Kopfball im Bogen unter der Fee ins Netz
    pfeil(c, [[766, 262], [930, -120], [1270, 30], [1742, 606]], 3, 11, 32, "#ffe45c", "#ff7a1f"); marke(c, 640, 262, 2, "#ffb52e"); fee(c, 1684, 408, s.t);
  },
};
export default { name: "Wackelzahn Jojo", satz: "Hat den Zahn an den Ball gebunden, damit er endlich rausgeht.", char: { skin: "#c07a45", hair: "#d5521d", acc: "#3fb4f4" }, stil, superName: "Schnur dran", superSatz: "Der Ball hängt am Gummiband: Gehalten zählt nicht, er schnappt zurück und kommt noch einmal.", superFarbe: "#ff5a63", superbild };
