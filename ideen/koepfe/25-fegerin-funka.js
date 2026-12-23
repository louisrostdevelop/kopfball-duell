// Fegerin Funka: Zylinder als Schornstein, Kehrbürste als dunkler Stern, Kupferlocken. Super: Kaminpost (rein in den einen, raus aus dem rauchenden).
import * as K from "../kit.js";
import { ARENAS } from "/js/content/config.js";
import { TEILE } from "/js/ui/render/render.js";
const { INK, M, FT, TAU, at, box, ell, glow, inside, lin, linX, poly, rng, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.1, PI = Math.PI;                             // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1)
const HAAR = ["#8f2c12", "#d9541e", "#ff8a3c"], ROT = "#d8432f", GOLD = "#ffc93c", RUSS = "#2f3147";
const HAUT = { "": ["#ffd3a4", "#ecb07c", "#cc8a5c"], happy: ["#ffdaac", "#f3b983", "#d38f5e"], sad: ["#f0c8a4", "#d6a27c", "#ad7a66"], angry: ["#ffb48a", "#ea8a5c", "#bb5c40"] };
const GR = 1.13, KRAGEN = [0, 0.26, 0, 0.9], SK = 0.94;                                         // Gesicht größer als der Kopfkreis, Kragen darunter

// ---------- Helfer ----------
const kreise = l => c => { for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
/** Wolke aus Kreisen: eine Kontur außen, drei Tonwerte innen */
function wolke(c, l, [dunkel, mitte, hell], lw) {
  if (lw) { c.beginPath(); kreise(l)(c); strich(c, lw * 2, INK); }
  c.beginPath(); kreise(l)(c); c.fillStyle = dunkel; c.fill();
  inside(c, kreise(l), () => { for (const [x, y, r] of l) { shape(c, ell(x - r * 0.08, y - r * 0.16, r * 0.92), mitte, null); } for (const [x, y, r] of l) shape(c, ell(x - r * 0.24, y - r * 0.34, r * 0.5), hell, null); });
}
const spirale = (x, y, r, d = 1, a0 = 0) => c => { for (let i = 0; i <= 26; i++) { const u = i / 26, a = a0 + d * u * 8.2, q = r * (0.12 + 0.8 * u); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } };
const stimmung = o => o.mood || (o.effort ? "angry" : "");

// ---------- Kehrbürste ----------
const BESEN = { "": [-0.84, -1.24, 0.74, 0], happy: [-0.88, -1.3, 0.74, 0.1], sad: [-1.0, -0.76, 0.6, 0.3], angry: [-0.86, -1.24, 0.8, 0] };
function borsten(m, d = 0) {
  const [x, y, r, rot] = BESEN[m], n = 11;
  return c => { for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, h = m === "sad" ? 0.14 : 0, q = r * [1.04, 0.92][i % 2] + d, b = 0.125 + d * 0.2, k = i % 2 ? 0.03 : -0.02, dy = h * Math.abs(Math.cos(a)), P = (w, v, e = 0) => [x + Math.cos(w) * v, y + Math.sin(w) * v + e]; c.moveTo(...P(a - 0.2, r * 0.3)); c.lineTo(...P(a + k - b, q, dy)); c.lineTo(...P(a + k + b, q, dy)); c.lineTo(...P(a + 0.2, r * 0.3)); c.closePath(); } };
}
function besen(c, m) {
  const [x, y, r] = BESEN[m], stiel = c => { c.moveTo(x, y); c.lineTo(0.3, 0.5); };
  c.beginPath(); stiel(c); strich(c, 0.27, INK); strich(c, 0.13, "#c98a4b");
  shape(c, ell(x, y, r * 0.62), INK, null);
  c.beginPath(); borsten(m)(c); strich(c, L * 1.25, INK); c.fillStyle = c.createRadialGradient ? (() => { const g = c.createRadialGradient(x, y, 0.1, x, y, r); for (const [o, f] of m === "angry" ? [[0, "#3b3350"], [0.62, "#6a4560"], [0.84, "#ff6a24"], [1, "#ffe05a"]] : [[0, "#3f4164"], [0.55, "#666a92"], [1, "#a9aed2"]]) g.addColorStop(o, f); return g; })() : RUSS; c.fill();
  shape(c, ell(x, y, r * 0.27), "#c98a4b", INK, L * 0.9); shape(c, ell(x - 0.04, y - 0.05, r * 0.1), "#f3c48a", null);
}
// ---------- Haare ----------
const SEITE = {
  "": [[1.02, -0.4, 0.29], [1.22, 0.14, 0.37], [1.08, 0.76, 0.32]],
  happy: [[1.02, -0.5, 0.29], [1.24, -0.06, 0.37], [1.16, 0.56, 0.32]],
  sad: [[1.06, -0.24, 0.27], [1.2, 0.3, 0.33], [1.14, 0.92, 0.34]],
};
const locken = m => [...SEITE[m], ...SEITE[m].map(([x, y, r], i) => [-x + 0.02, y + (i % 2 ? 0.05 : 0), r])];
const flamme = s => c => {
  const P = [[0.7, -0.72], [1.02, -1.2], [1.1, -0.78], [1.42, -0.98], [1.28, -0.5], [1.58, -0.44], [1.32, -0.1], [1.54, 0.18], [1.3, 0.3], [1.42, 0.62], [1.04, 0.74], [0.78, 0.7], [0.9, 0.2], [0.8, -0.3]];
  c.moveTo(s * P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [x, y] = P[i], k = i < 11 ? 0.1 : 0; c.quadraticCurveTo(s * ((a + x) / 2 + k), (b + y) / 2 + k * 0.8, s * x, y); } c.closePath();
};
function haare(c, m, t) {
  if (m === "angry") {
    for (const s of [-1, 1]) { const g = c.createRadialGradient(0, 0.1, 0.8, 0, 0, 1.75); g.addColorStop(0, "#a62c10"); g.addColorStop(0.4, "#f2601c"); g.addColorStop(0.75, "#ffae2e"); g.addColorStop(1, "#fff09a"); shape(c, flamme(s), g, INK, L); }
    return;
  }
  const l = locken(m); wolke(c, l, HAAR, L * 0.95);
  c.beginPath(); for (const [i, q] of l.entries()) { c.moveTo(q[0], q[1]); const p = spirale(q[0], q[1], q[2] * 0.72, i % 2 ? 1 : -1, i); let erst = true; p({ lineTo: (x, y) => { erst ? c.moveTo(x, y) : c.lineTo(x, y); erst = false; } }); } strich(c, 0.075, HAAR[0]);
}
// ---------- Zylinder: ein kleiner Schornstein ----------
const HUT = {
  "": c => { c.moveTo(-0.56, 0.05); c.quadraticCurveTo(-0.55, -0.3, -0.64, -0.56); c.lineTo(-0.36, -1.18); c.lineTo(0.8, -1.0); c.quadraticCurveTo(0.74, -0.66, 0.54, -0.42); c.quadraticCurveTo(0.56, -0.2, 0.56, 0.05); c.closePath(); },
  happy: c => { c.moveTo(-0.56, 0.05); c.quadraticCurveTo(-0.5, -0.6, -0.68, -1.3); c.lineTo(0.68, -1.3); c.quadraticCurveTo(0.5, -0.6, 0.56, 0.05); c.closePath(); },
  sad: c => { c.moveTo(-0.54, 0.05); for (const [x, y] of [[-0.8, -0.12], [-0.52, -0.22], [-0.82, -0.4], [-0.5, -0.5], [-0.76, -0.68]]) c.lineTo(x, y); c.lineTo(0.66, -0.5); for (const [x, y] of [[0.46, -0.36], [0.8, -0.24], [0.5, -0.14], [0.78, -0.02], [0.54, 0.05]]) c.lineTo(x, y); c.closePath(); },
};
HUT.angry = c => { c.moveTo(-0.56, 0.05); c.quadraticCurveTo(-0.74, -0.5, -0.62, -1.12); c.lineTo(0.62, -1.12); c.quadraticCurveTo(0.74, -0.5, 0.56, 0.05); c.closePath(); };
const OBEN = { "": [0.22, -1.09, 0.59, 0.17, 0.155], happy: [0, -1.3, 0.68, 0.18, 0], sad: [-0.05, -0.59, 0.72, 0.15, 0.126], angry: [0, -1.12, 0.62, 0.17, 0] };
const mitHut = (c, m, fn) => at(c, 0.05, m === "sad" ? -0.7 : -0.72, { "": -0.1, happy: 0.03, sad: 0.09, angry: 0 }[m], 1, fn);
const krempe = m => c => { const h = { "": 0.08, happy: 0.12, sad: -0.13, angry: 0.02 }[m]; c.moveTo(-1.04, -h); c.bezierCurveTo(-0.8, 0.3 - h * 0.4, 0.8, 0.3 - h * 0.4, 1.04, -h); c.bezierCurveTo(1.1, -0.14 - h, 0.9, -0.16 - h * 0.4, 0.56, -0.06); c.lineTo(-0.56, -0.06); c.bezierCurveTo(-0.9, -0.16 - h * 0.4, -1.1, -0.14 - h, -1.04, -h); c.closePath(); };
function klee(c, x, y, s, rot) { at(c, x, y, rot, s, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.03, 0.2, -0.06, 0.34); strich(c, 0.17, INK); strich(c, 0.07, "#3a9a3f"); const l = []; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; l.push([Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.15]); } wolke(c, l, ["#2f8a3a", "#53c04e", "#a8ee7a"], 0.07); }); }
function hut(c, m) {
  const p = HUT[m], [ox, oy, rx, ry, rr] = OBEN[m];
  mitHut(c, m, () => {
    shape(c, p, linX(c, -0.7, 0.75, [[0, "#5c6186"], [0.3, "#454969"], [0.62, RUSS], [1, "#1d1f33"]]), INK, L);
    inside(c, p, () => {
      if (m === "sad") { for (const [a, b] of [[-0.12, -0.02], [-0.4, -0.24]]) { c.beginPath(); c.moveTo(-0.74, a); c.lineTo(0.74, b); strich(c, 0.06, INK); c.beginPath(); c.moveTo(-0.7, a - 0.07); c.lineTo(0.1, a - 0.03); strich(c, 0.045, "#8288b4"); } }
      else {
        if (!m) { c.beginPath(); c.moveTo(-0.66, -0.56); c.quadraticCurveTo(0, -0.34, 0.56, -0.42); strich(c, 0.05, INK); c.beginPath(); c.moveTo(-0.6, -0.62); c.quadraticCurveTo(-0.2, -0.46, 0.14, -0.45); strich(c, 0.04, "#8288b4"); }
        c.beginPath(); c.moveTo(m ? -0.46 : -0.24, m ? -1.0 : -0.98); c.lineTo(m ? -0.44 : -0.4, m ? -0.46 : -0.68); strich(c, 0.09, "#9a9fca");
        // Band mit Schnalle
        const bd = c => { c.moveTo(-0.8, -0.32); c.quadraticCurveTo(0, -0.12, 0.8, -0.32); c.lineTo(0.8, -0.04); c.quadraticCurveTo(0, 0.18, -0.8, -0.04); c.closePath(); }; shape(c, bd, linX(c, -0.6, 0.6, [[0, "#ff7a52"], [0.5, ROT], [1, "#9c2730"]]), INK, 0.055);
      }
    });
    shape(c, p, null, INK, L);
    // Öffnung mit Glut
    const o = ell(ox, oy, rx, ry, rr); shape(c, o, "#1a1326", INK, L);
    inside(c, o, () => { const k = m === "angry" ? 1 : m === "sad" ? 0.12 : 0.7; c.globalAlpha = k; shape(c, ell(ox, oy + ry * 0.75, rx * 0.8, ry * 1.0, rr), "#ff7a1f", null); shape(c, ell(ox, oy + ry * 1.0, rx * 0.5, ry * 0.8, rr), "#ffe05a", null); c.globalAlpha = 1; });
    shape(c, krempe(m), lin(c, -0.2, 0.22, [[0, "#50547a"], [0.6, RUSS], [1, "#1d1f33"]]), INK, L);
    c.beginPath(); c.moveTo(-0.86, 0.0); c.quadraticCurveTo(-0.5, 0.13, -0.1, 0.14); strich(c, 0.045, "#8288b4");
    if (m !== "sad") klee(c, -0.4, -0.2, 0.95, -0.3); else klee(c, 0.98, 0.32, 0.72, 2.6);
  });
}
// ---------- Rauch ----------
const RAUCH = { "": [[0.98, -2.04, 0.11], [1.13, -2.1, 0.15], [1.29, -2.03, 0.12], [1.13, -1.97, 0.1]], angry: [[-0.05, -1.98, 0.3], [0.32, -2.1, 0.26], [-0.42, -2.08, 0.25], [0.1, -2.32, 0.27], [-0.3, -2.38, 0.2], [0.48, -2.38, 0.17]] };
const RINGE = [[0.08, -2.3, 0.42, 0.16], [0.68, -2.62, 0.3, 0.13], [0.1, -2.86, 0.19, 0.09]];
function rauch(c, m, t, weiss) {
  if (m === "happy") { for (const [i, [x, y, a, b]] of RINGE.entries()) { const w = Math.sin(t * 2 + i) * 0.03; c.beginPath(); ell(x + w, y, a, b, -0.12)(c); if (weiss) strich(c, 0.36, "#fff"); else { strich(c, 0.24, INK); strich(c, 0.12, "#f1f0fa"); } } return; }
  if (!RAUCH[m] || t < 0) return; const l = RAUCH[m].map(([x, y, r], i) => [x + Math.sin(t * 2 + i) * 0.03, y, r]);
  if (weiss) { c.beginPath(); kreise(l)(c); strich(c, 0.3, "#fff"); } else wolke(c, l, m ? ["#4a3c58", "#75647f", "#a893ad"] : ["#a9abc8", "#e4e5f3", "#fff"], m ? L * 0.9 : 0.075);
}
// ---------- Kragen ----------
const kragen = c => { c.moveTo(-0.86, 0.56); c.bezierCurveTo(-0.6, 0.98, 0.6, 0.98, 0.86, 0.56); c.quadraticCurveTo(1.12, 0.78, 0.94, 1.02); c.bezierCurveTo(0.5, 1.34, -0.5, 1.34, -0.94, 1.02); c.quadraticCurveTo(-1.12, 0.78, -0.86, 0.56); c.closePath(); };
function jacke(c) {
  shape(c, kragen, linX(c, -1, 1, [[0, "#5c6186"], [0.4, "#3c3f5c"], [1, "#1d1f33"]]), INK, L);
  c.beginPath(); c.moveTo(-0.84, 0.84); c.quadraticCurveTo(-0.6, 1.02, -0.36, 1.08); strich(c, 0.05, "#9a9fca");
  shape(c, poly([[-0.3, 0.86], [0, 1.0], [0.3, 0.86], [0.2, 1.24], [0, 1.16], [-0.2, 1.24]]), ROT, INK, 0.06);
  shape(c, ell(0, 1.02, 0.15), GOLD, INK, 0.065); shape(c, ell(-0.045, 0.97, 0.045), "#fff6c4", null);
}
// ---------- Gesicht ----------
function auge(c, s, m, look) {
  const x = F + s * 0.36, y = 0.0;
  if (m === "happy") { c.beginPath(); c.arc(x, y + 0.13, 0.24, PI * 1.08, PI * 1.92); strich(c, 0.105, INK); c.beginPath(); c.moveTo(x + s * 0.21, y + 0.0); c.lineTo(x + s * 0.34, y - 0.08); strich(c, 0.06, INK); return; }
  const e = ell(x, y, 0.265, 0.305); shape(c, e, "#fff", INK, 0.06);
  inside(c, e, () => {
    const px = x + look * (m ? 0.05 : 0.08) - (m === "sad" ? s * 0.02 : 0), py = y + (m === "sad" ? 0.03 : 0.03), r = m === "angry" ? 0.13 : m === "sad" ? 0.2 : 0.175;
    shape(c, ell(px, py, r, r * 1.12), "#1c7a5c", INK, 0.03); shape(c, ell(px, py + r * 0.45, r * 0.72, r * 0.5), "#58d39a", null); shape(c, ell(px, py, r * 0.55), INK, null);
    shape(c, ell(px - r * 0.36, py - r * 0.42, r * 0.36), "#fff", null); shape(c, ell(px + r * 0.4, py + r * 0.42, r * 0.18), "#fff", null);
    if (m === "sad") { shape(c, ell(x, y + 0.31, 0.24, 0.1), "#a9e6ff", null); }
    c.beginPath(); if (m === "angry") { c.moveTo(x - s * 0.34, y - 0.04); c.lineTo(x + s * 0.34, y - 0.25); } else if (!m && s > 0) { c.moveTo(x - 0.34, y - 0.12); c.lineTo(x + 0.34, y - 0.16); } else { c.moveTo(x - 0.34, y - 0.3); c.lineTo(x + 0.34, y - 0.3); }
    c.lineTo(x + s * 0.4, y - 0.5); c.lineTo(x - s * 0.4, y - 0.5); c.closePath(); c.fillStyle = m === "angry" ? "#c2603c" : "#d2905f"; c.fill(); strich(c, 0.07, INK);
  });
  shape(c, e, null, INK, 0.06);
  c.beginPath(); for (const [a, b, k] of [[0.2, -0.2, 0.15], [0.25, -0.08, 0.14]]) { c.moveTo(x + s * a, y + b); c.lineTo(x + s * (a + k), y + b - (m === "sad" ? -0.02 : 0.1)); } strich(c, 0.06, INK);
}
function gesicht(c, m, o) {
  const f = HAUT[m], look = Math.cos(o.look ?? 0), mx = F, my = 0.52;
  shape(c, ell(0, 0, 0.95), lin(c, -0.9, 1, [[0, f[0]], [0.55, f[1]], [1, f[2]]]), INK, 0.08);
  inside(c, ell(0, 0, 0.91), () => {
    c.fillStyle = lin(c, -0.6, -0.3, [[0, "rgba(74,24,44,.5)"], [1, "rgba(74,24,44,0)"]]); c.fillRect(-1, -1, 2, 0.75);
    c.globalAlpha = 0.5; shape(c, ell(F + 0.57, 0.38, 0.17, 0.12), "#ff5f55", null); c.globalAlpha = 1;
    c.fillStyle = "#a55a34"; for (const [x, y] of [[0.56, 0.36], [0.68, 0.31], [0.7, 0.44]]) { c.beginPath(); c.arc(x, y, 0.03, 0, TAU); c.fill(); }
    // zwei Rußfinger auf der Wange, weit weg vom Mund
    c.beginPath(); for (const [a, b, d, e] of [[-0.6, 0.35, -0.53, 0.52], [-0.43, 0.38, -0.37, 0.53]]) { c.moveTo(a, b); c.lineTo(d, e); } strich(c, 0.11, "#4b3a4c");
    if (m === "sad") { c.beginPath(); c.moveTo(F + 0.38, 0.28); c.quadraticCurveTo(F + 0.46, 0.5, F + 0.4, 0.78); strich(c, 0.13, f[0]); }
  });
  for (const s of [-1, 1]) auge(c, s, m, look);
  // Nase
  shape(c, ell(F + 0.02, 0.27, 0.13, 0.1), f[0], null); c.beginPath(); c.arc(F + 0.02, 0.25, 0.125, 0.05, PI - 0.05); strich(c, 0.06, INK);
  shape(c, ell(F + 0.05, 0.24, 0.062, 0.045, -0.3), "#4b3a4c", null);
  // Brauen
  for (const s of [-1, 1]) { const x = F + s * 0.36, [a, b, h] = m === "angry" ? [-0.2, -0.42, 0] : m === "sad" ? [-0.5, -0.33, 0] : m === "happy" ? [-0.34, -0.32, 0.12] : s > 0 ? [-0.3, -0.35, 0.03] : [-0.42, -0.4, 0.12]; c.beginPath(); c.moveTo(x - s * 0.21, a); c.quadraticCurveTo(x, (a + b) / 2 - h, x + s * 0.24, b); strich(c, 0.17, INK); strich(c, 0.09, HAAR[1]); }
  // Mund
  if (m === "happy") {
    const p = c => { c.moveTo(mx - 0.38, my - 0.06); c.quadraticCurveTo(mx, my + 0.04, mx + 0.38, my - 0.06); c.bezierCurveTo(mx + 0.32, my + 0.44, mx - 0.32, my + 0.44, mx - 0.38, my - 0.06); c.closePath(); }; shape(c, p, "#6d1528", INK, 0.07);
    inside(c, p, () => { shape(c, ell(mx, my + 0.34, 0.2, 0.13), "#ff7f8e", null); shape(c, box(mx - 0.25, my - 0.12, 0.23, 0.21, 0.04), "#fff", INK, 0.03); shape(c, box(mx + 0.04, my - 0.12, 0.23, 0.21, 0.04), "#fff", INK, 0.03); }); shape(c, p, null, INK, 0.07);
  } else if (m === "sad") { c.beginPath(); c.moveTo(mx - 0.2, my + 0.17); c.bezierCurveTo(mx - 0.12, my - 0.02, mx + 0.12, my - 0.02, mx + 0.2, my + 0.17); strich(c, 0.085, INK); c.beginPath(); c.moveTo(mx - 0.07, my + 0.23); c.lineTo(mx + 0.07, my + 0.23); strich(c, 0.05, INK); }
  else if (m === "angry") {
    const p = c => { c.moveTo(mx - 0.32, my + 0.2); c.quadraticCurveTo(mx, my - 0.18, mx + 0.32, my + 0.16); c.quadraticCurveTo(mx, my + 0.3, mx - 0.32, my + 0.2); c.closePath(); }; shape(c, p, "#fff", INK, 0.08);
    inside(c, p, () => { c.beginPath(); for (const k of [-0.14, 0, 0.14]) { c.moveTo(mx + k, my - 0.2); c.lineTo(mx + k, my + 0.4); } c.moveTo(mx - 0.4, my + 0.14); c.lineTo(mx + 0.4, my + 0.12); strich(c, 0.04, INK); }); shape(c, p, null, INK, 0.08);
  } else {
    const p = c => { c.moveTo(mx - 0.22, my + 0.05); c.quadraticCurveTo(mx + 0.1, my + 0.12, mx + 0.34, my - 0.1); c.quadraticCurveTo(mx + 0.26, my + 0.27, mx + 0.02, my + 0.24); c.quadraticCurveTo(mx - 0.12, my + 0.22, mx - 0.22, my + 0.05); c.closePath(); }; shape(c, p, "#6d1528", INK, 0.07); inside(c, p, () => { shape(c, poly([[mx - 0.03, my], [mx + 0.1, my], [mx + 0.09, my + 0.14], [mx - 0.02, my + 0.15]]), "#fff", INK, 0.03); shape(c, poly([[mx + 0.13, my - 0.04], [mx + 0.27, my - 0.1], [mx + 0.24, my + 0.09], [mx + 0.13, my + 0.13]]), "#fff", INK, 0.03); }); shape(c, p, null, INK, 0.07);
    c.beginPath(); c.moveTo(mx + 0.32, my - 0.16); c.quadraticCurveTo(mx + 0.41, my - 0.1, mx + 0.39, my - 0.02); strich(c, 0.05, INK);
  }
}
const FUNKEN = [[1.24, -1.42, 0.23], [0.98, -1.9, 0.17], [1.46, 0.66, 0.16], [-1.44, 0.66, 0.17]];
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0;
    at(c, x, y, 0, r * dir * SK, () => {
      const w = p => { c.beginPath(); p(c); strich(c, WEISS + 0.03, "#fff"); }, [bx, by] = BESEN[m];
      w(borsten(m)); c.beginPath(); c.moveTo(bx, by); c.lineTo(0.3, 0.5); strich(c, 0.4, "#fff"); at(c, ...KRAGEN, () => w(kragen)); w(ell(0, 0, 0.95 * GR)); rauch(c, m, t, true);
      if (m === "angry") { w(flamme(1)); w(flamme(-1)); for (const [a, b, q] of FUNKEN) w(star(a, b, q, q * 0.42, 4)); } else { c.beginPath(); kreise(locken(m))(c); strich(c, WEISS + 0.06, "#fff"); }
      mitHut(c, m, () => { w(HUT[m]); w(krempe(m)); const q = OBEN[m]; w(ell(...q)); if (m === "sad") { c.beginPath(); c.arc(0.98, 0.32, 0.28, 0, TAU); strich(c, 0.14, "#fff"); } });
      besen(c, m); rauch(c, m, t);
    }, r * SK);
  },
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o) { at(c, x, y, 0, r * dir * GR * SK, () => gesicht(c, stimmung(o), { ...o, look: dir > 0 ? o.look ?? 0 : PI - (o.look ?? PI) }), r * GR * SK); }, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0;
    at(c, x, y, 0, r * dir * SK, () => {
      at(c, ...KRAGEN, () => jacke(c)); haare(c, m, t); hut(c, m);
      if (m === "angry") for (const [a, b, q] of FUNKEN) shape(c, star(a, b, q, q * 0.42, 4), "#ffe05a", INK, 0.05);
      if (m === "sad") { const X = F + 0.42, Y = 0.82, p = c => { c.moveTo(X, Y - 0.2); c.bezierCurveTo(X + 0.17, Y, X + 0.13, Y + 0.17, X, Y + 0.17); c.bezierCurveTo(X - 0.13, Y + 0.17, X - 0.17, Y, X, Y - 0.2); c.closePath(); }; shape(c, p, "#7fd9ff", INK, 0.055); shape(c, ell(X - 0.04, Y + 0.04, 0.03, 0.05), "#fff", null); }
    }, r * SK);
  },
};

// ---------- Arena: über den Dächern im Abendgold ----------
function haus(b, x, y, w, h, dach, wand, col) {
  shape(b, box(x, y, w, FT + 20 - y, 0), lin(b, y, FT, [[0, wand[0]], [1, wand[1]]]), INK, 5);
  shape(b, poly([[x - 16, y + 4], [x + w * 0.24, y - dach], [x + w * 0.76, y - dach], [x + w + 16, y + 4]]), lin(b, y - dach, y, [[0, col[0]], [1, col[1]]]), INK, 5);
  inside(b, poly([[x - 16, y + 4], [x + w * 0.24, y - dach], [x + w * 0.76, y - dach], [x + w + 16, y + 4]]), () => { b.beginPath(); for (let k = 1; k * 17 < dach; k++) { b.moveTo(x - 20, y - k * 17); b.lineTo(x + w + 20, y - k * 17); } strich(b, 3, "rgba(40,10,50,.22)"); });
  for (let q = y + 26, z = 0; q < FT - 34; q += 58, z++) for (let k = 0; k < Math.floor(w / 54); k++) { const an = (k * 3 + z * 5 + Math.round(x)) % 3; shape(b, box(x + 18 + k * 54, q, 26, 34, [13, 13, 2, 2]), an ? "#ffdd7a" : "#5b3a6d", "rgba(24,10,50,.7)", 4); }
}
function daecher(b, R) {
  b.fillStyle = lin(b, -270, FT, [[0, "#3d3278"], [0.32, "#9a4d92"], [0.62, "#ff8d6b"], [0.86, "#ffca72"], [1, "#ffe9a6"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT + 30 - R.y0);
  glow(b, 1030, 230, 720, "255,226,130", 0.75); shape(b, ell(1030, 232, 128), "#fff3bd", null);
  for (const [x, y, s] of [[250, -120, 1.1], [560, -30, 0.7], [1560, -160, 1], [1420, 10, 0.6]]) { const l = [[0, 0, 40], [52, -14, 50], [110, 0, 42], [160, 12, 28], [-46, 12, 28]].map(([a, d, r]) => [x + a * s, y + d * s, r * s]); b.fillStyle = "rgba(255,176,150,.6)"; b.beginPath(); kreise(l)(b); b.fill(); inside(b, kreise(l), () => { b.fillStyle = "rgba(120,60,130,.3)"; b.fillRect(x - 100 * s, y + 8 * s, 400 * s, 60); }); }
  // Ferne: Stadt im Dunst
  b.fillStyle = "#d8788a"; b.beginPath(); b.moveTo(R.x0, FT); let x = R.x0; const z = rng(11); while (x < R.x1) { const w = z(50, 100), h = z(60, 150); b.lineTo(x, FT - h); b.lineTo(x + w / 2, FT - h - z(14, 44)); b.lineTo(x + w, FT - h); x += w; } b.lineTo(R.x1, FT); b.fill();
  b.beginPath(); poly([[1190, FT], [1190, 90], [1222, -20], [1254, 90], [1254, FT]])(b); b.fill();
  haus(b, R.x0 - 10, 120, 330, 0, 86, ["#8b4a86", "#5f356f"], ["#e0635a", "#a83a55"]); haus(b, 560, 196, 240, 0, 64, ["#93508a", "#6a3b76"], ["#5a6fb0", "#3f4c8c"]); haus(b, 1100, 190, 210, 0, 60, ["#93508a", "#6a3b76"], ["#e0735a", "#b04458"]); haus(b, 1500, 96, 360, 0, 90, ["#8b4a86", "#5f356f"], ["#5a6fb0", "#3a4585"]);
  haus(b, 330, 236, 220, 0, 58, ["#a35c8c", "#74407a"], ["#e89a55", "#c0653f"]); haus(b, 820, 246, 260, 0, 52, ["#a35c8c", "#74407a"], ["#e0635a", "#a83a55"]); haus(b, 1320, 226, 190, 0, 56, ["#a35c8c", "#74407a"], ["#e89a55", "#c0653f"]);
  K.boden(b, R, "#6c6fa6", "#5d6097", "rgba(255,236,200,.55)", "#2b2348");
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, 330); b.clip(); b.fillStyle = lin(b, FT, 660, [[0, "rgba(255,190,120,.55)"], [0.5, "rgba(255,170,120,.12)"], [1, "rgba(40,20,80,.22)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 400);
  // Schieferplatten
  b.beginPath(); for (let i = 0, y = FT; y < 660; i++) { const h = 20 + i * 5; for (let k = -16; k <= 16; k++) { const q = M + (k + (i % 2) / 2) * 118 * K.tiefe(y + h), s = 59 * K.tiefe(y + h); b.moveTo(q - s, y); b.quadraticCurveTo(q - s, y + h, q, y + h); b.quadraticCurveTo(q + s, y + h, q + s, y); } y += h; } strich(b, 3.5, "rgba(35,28,80,.28)"); b.restore();
  b.beginPath(); b.moveTo(R.x0, FT); b.lineTo(R.x1, FT); strich(b, 7, INK);
}
const AR = "ideefunka";
if (!TEILE.PLUS[AR]) { ARENAS.push({ id: AR, price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 }); TEILE.PLUS[AR] = { bg: daecher, mid() {}, lite() {} }; TEILE.ARENA_BG[AR] = daecher; TEILE.OBS_STYLE[AR] = TEILE.OBS_STYLE.stadion; }

// ---------- Super ----------
const FUSS = 640, B = 74;                                                            // Fuß und halbe Breite der Kamine
const KAMIN = [[516, 262], [1106, 214]];                                             // Eingang, Ausgang: Mitte, Oberkante
const FLUG = [[1106, 216], [1122, -150], [1340, 20], [1722, 556]], UB = 0.45;        // vom Kamin in einem Bogen ins Tor; der Ball ist bei UB
function kamin(c, x, y, glut) {
  const p = poly([[x - B + 8, y + 40], [x + B - 8, y + 40], [x + B + 4, FUSS], [x - B - 4, FUSS]]);
  shape(c, p, linX(c, x - B, x + B, [[0, "#ff9068"], [0.35, "#dc5540"], [0.7, "#b93c3c"], [1, "#7f2740"]]), INK, 7);
  inside(c, p, () => {
    const n = rng(Math.round(x)); for (let q = y + 44, i = 0; q < FUSS; q += 30, i++) for (let k = -3; k < 3; k++) if (n() < 0.22) { c.fillStyle = n() < 0.5 ? "rgba(255,200,150,.35)" : "rgba(80,10,50,.25)"; c.fillRect(x + k * 52 + (i % 2) * 26, q, 52, 30); }
    c.beginPath(); for (let q = y + 44, i = 0; q < FUSS; q += 30, i++) { c.moveTo(x - 90, q); c.lineTo(x + 90, q); for (let k = -3; k < 4; k++) { c.moveTo(x + k * 52 + (i % 2) * 26, q); c.lineTo(x + k * 52 + (i % 2) * 26, q + 30); } } strich(c, 4, "rgba(74,16,46,.55)");
    c.fillStyle = "rgba(60,10,50,.4)"; c.fillRect(x - 90, y + 40, 180, 26);
  });
  shape(c, p, null, INK, 7);
  shape(c, box(x - B - 14, y, B * 2 + 28, 46, 9), linX(c, x - B, x + B, [[0, "#ffd9a8"], [0.4, "#f0a878"], [1, "#a85a5c"]]), INK, 7);
  shape(c, ell(x, y + 2, B - 4, 19), "#1a1326", INK, 7); if (glut) inside(c, ell(x, y + 2, B - 7, 16), () => shape(c, ell(x, y + 16, B * 0.8, 17), glut, null));
}
/** unbeteiligter Kamin im Hintergrund: klein, dunkel, matt */
function fern(c, x, y, fuss, h) {
  const p = poly([[x - h + 4, y], [x + h - 4, y], [x + h + 3, fuss], [x - h - 3, fuss]]); shape(c, p, linX(c, x - h, x + h, [[0, "#94607f"], [0.5, "#7a4c74"], [1, "#59385f"]]), "#33224f", 5);
  inside(c, p, () => { c.beginPath(); for (let q = y + 34, i = 0; q < fuss; q += 26, i++) { c.moveTo(x - h - 4, q); c.lineTo(x + h + 4, q); for (let k = -2; k < 3; k++) { c.moveTo(x + k * 36 + (i % 2) * 18, q); c.lineTo(x + k * 36 + (i % 2) * 18, q + 26); } } strich(c, 3, "rgba(50,28,70,.4)"); });
  shape(c, box(x - h - 9, y - 8, h * 2 + 18, 30, 6), linX(c, x - h, x + h, [[0, "#b07d8e"], [1, "#74506f"]]), "#33224f", 5);
}
/** Storch in der Ferne: klein und im Abenddunst; der Schnabel zeigt zum fliegenden Ball, das Gesicht ist noch rußig vom letzten Mal */
function storch(c, x, y, t) {
  const D = "#4a2f60", S = (p, f, lw = 7) => shape(c, p, f, D, lw), n = c => { c.moveTo(-84, -30); c.quadraticCurveTo(0, -8, 84, -30); c.quadraticCurveTo(76, 18, 0, 20); c.quadraticCurveTo(-76, 18, -84, -30); c.closePath(); };
  at(c, x, y, 0, 0.5, () => {
    c.beginPath(); for (const a of [-12, 12]) { c.moveTo(a, -100); c.lineTo(a, -20); } strich(c, 9, "#a8506a");
    S(ell(-14, -118, 66, 34, 0.12), "#c79bb0"); S(c => { c.moveTo(-104, -112); c.quadraticCurveTo(-50, -156, 22, -130); c.quadraticCurveTo(0, -92, -104, -112); c.closePath(); }, "#6a4a78");
    c.beginPath(); c.moveTo(34, -128); c.quadraticCurveTo(66, -160, 48, -206); strich(c, 34, D); strich(c, 21, "#c79bb0");
    at(c, 52, -216, -0.42 + Math.sin(t * 2) * 0.03, 1, () => { S(c => { c.moveTo(16, -13); c.lineTo(104, 2); c.lineTo(16, 15); c.closePath(); }, "#c25a68"); S(ell(0, 0, 29, 25), "#c79bb0"); shape(c, ell(11, 0, 16, 19), D, null); shape(c, ell(9, -5, 5), "#ffe6c8", null); });
    c.beginPath(); for (const [a, b, d, e] of [[-70, -18, -104, -36], [62, -16, 102, -38], [60, 4, 94, 8]]) { c.moveTo(a, b); c.lineTo(d, e); } strich(c, 9, D);
    S(n, "#8a5560"); inside(c, n, () => { c.beginPath(); for (const a of [-80, -40, 0, 40]) { c.moveTo(a, -30); c.lineTo(a + 44, 22); c.moveTo(a + 38, -30); c.lineTo(a - 6, 22); } strich(c, 5, "#b57a70"); });
  });
}
const bz = (p, u) => [0, 1].map(k => (1 - u) ** 3 * p[0][k] + 3 * (1 - u) ** 2 * u * p[1][k] + 3 * (1 - u) * u * u * p[2][k] + u ** 3 * p[3][k]);
/** dünne gestrichelte Flugbahn mit Spitze */
function linie(c, p, u0, u1, t, col = "#fff3bd") {
  const zug = c => { for (let i = 0; i <= 50; i++) c.lineTo(...bz(p, u0 + (u1 - u0) * i / 50)); }, [x, y] = bz(p, u1), [q, r] = bz(p, u1 - 0.03);
  c.lineCap = "round"; c.setLineDash([18, 24]); c.lineDashOffset = -t * 90; c.beginPath(); zug(c); strich(c, 17, INK); strich(c, 8, col); c.setLineDash([]);
  at(c, x, y, Math.atan2(y - r, x - q), 1, () => shape(c, poly([[-16, -24], [28, 0], [-16, 24]]), col, INK, 6));
}
/** Feuerschweif: füllt unten die ganze Öffnung (halbe Breite b0) und läuft in einem glatten Bogen bis hinter den Ball (b1); w wellt den Rand */
function schweif(c, p, u1, b0, b1, w, t, col, rand) {
  const li = [], re = [], N = 90; for (let i = 0; i <= N; i++) { const k = i / N, u = u1 * k, [x, y] = bz(p, u), [q, r] = bz(p, u + 0.004), f = K.smooth(k * 3.2), a = Math.atan2(r - y, q - x) * f - PI / 2 * (1 - f), b = b0 + (b1 - b0) * K.smooth(k * 1.4), z = w * K.smooth(k * 4) * (1 - k * 0.5), zunge = q => 1.6 * (1 - Math.abs(Math.sin(q))) ** 1.5, m = zunge(k * 9 - t * 5), n = zunge(k * 11 - t * 5 + 1); re.push([x - Math.sin(a) * (b + z * m), y + Math.cos(a) * (b + z * m)]); li.push([x + Math.sin(a) * (b + z * n), y - Math.cos(a) * (b + z * n)]); }
  shape(c, c => { c.moveTo(...li[0]); for (const q of li) c.lineTo(...q); for (const q of re.reverse()) c.lineTo(...q); c.ellipse(p[0][0], p[0][1], b0, b0 * 0.24, 0, 0, PI); c.closePath(); }, col, rand || null, 14);
}
function russball(c, x, y, r, a, t) {
  K.drawBall(c, "klassik", x, y, r, a, 1, null, { t });
  inside(c, ell(x, y, r - 3), () => { c.fillStyle = "rgba(38,32,52,.82)"; for (const [u, v, w] of [[-0.5, -0.4, 0.42], [-0.78, 0.1, 0.34], [-0.2, 0.62, 0.36], [0.3, -0.72, 0.22], [0.5, 0.5, 0.14]]) { c.beginPath(); c.arc(x + u * r, y + v * r, w * r, 0, TAU); c.fill(); } });
}
const superbild = {
  zeit: 1.05, arena: AR, chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),             // Köpfe und Ball zeichnet der Aufbau groß
  hinten(c, s) {
    const t = s.t, [k1, k2] = KAMIN;
    // hinten, matt: der eine mit Storch, der andere zu
    schatten(c, 720, 54, 0.22, 412); schatten(c, 1390, 54, 0.22, 412);
    fern(c, 720, 214, 412, 34); fern(c, 1390, 262, 412, 34); shape(c, box(1346, 242, 88, 18, 6), "#8d6a92", "#33224f", 5); shape(c, box(1380, 228, 20, 15, 6), "#8d6a92", "#33224f", 5);
    storch(c, 720, 206, t);
    // dicker weißer Rauch: der Abschuss drückt ihn nach links weg
    glow(c, k2[0], k2[1] - 60, 270, "255,226,150", 0.8);
    wolke(c, [[1062, 186, 34], [1034, 142, 50], [978, 104, 60], [1024, 66, 52], [916, 52, 62], [968, 10, 58], [856, -4, 52], [908, -44, 52], [842, -66, 34]].map(([x, y, r], i) => [x + Math.sin(t * 2 + i) * 5, y, r]), ["#b9a3c9", "#f3e9f2", "#fff"], 6);
    for (const k of KAMIN) schatten(c, k[0] + 18, 112, 0.3, FUSS);
    kamin(c, ...k1, "#6a3a3a"); kamin(c, ...k2, "#ffd24a");
  },
  vorn(c, s) {
    const t = s.t, [k1, k2] = KAMIN, U = 690, gx = 806;
    // Schnitt durchs Dach: Kanal
    shape(c, box(-60, 652, K.W + 120, 160, 0), "#3a2850", INK, 7); c.beginPath(); for (let x = -40, i = 0; x < K.W + 40; x += 64, i++) { c.moveTo(x, 656); c.lineTo(x, 674); c.moveTo(x + 32, 706); c.lineTo(x + 32, 730); } strich(c, 4, "rgba(255,255,255,.12)");
    // Weg des Balls durch das Mauerwerk
    const rohr = c => { c.moveTo(k1[0], k1[1] + 92); c.lineTo(k1[0], U - 34); c.quadraticCurveTo(k1[0], U, k1[0] + 34, U); c.lineTo(k2[0] - 34, U); c.quadraticCurveTo(k2[0], U, k2[0], U - 34); c.lineTo(k2[0], k2[1] + 78); };
    c.beginPath(); rohr(c); strich(c, 50, "rgba(26,12,38,.62)"); c.setLineDash([26, 24]); c.lineDashOffset = -t * 120; c.beginPath(); rohr(c); strich(c, 20, INK); strich(c, 11, "#ffe05a"); c.setLineDash([]);
    for (const [x, y, a] of [[k1[0], 480, PI / 2], [gx, U, 0], [k2[0], 430, -PI / 2]]) at(c, x, y, a, 1, () => shape(c, poly([[-18, -26], [28, 0], [-18, 26]]), "#ffe05a", INK, 6));
    // Einwurf: blass, das ist schon vorbei
    linie(c, [[392, 520], [404, 250], [440, 20], [510, 168]], 0, 1, t);
    c.save(); c.beginPath(); c.rect(300, -200, 420, k1[1] + 204); c.clip(); c.globalAlpha = 0.6; K.drawBall(c, "klassik", k1[0], k1[1] - 8, 48, 0.6, 1, null, { t }); c.restore();
    c.beginPath(); c.ellipse(k1[0], k1[1] + 2, B - 4, 19, 0, 0.05, PI - 0.05); strich(c, 7, INK);
    wolke(c, [[428, 274, 30], [402, 244, 22], [464, 290, 24], [604, 274, 32], [632, 240, 22], [564, 292, 24]], ["#2b2a3e", "#4a4a66", "#75769a"], 5.5);
    // Abschuss: Feuer aus der ganzen Öffnung bis hinter den Ball
    const [bx, by] = bz(FLUG, UB);
    schweif(c, FLUG, UB, B - 12, 42, 17, t, "#ff6a1a", INK); schweif(c, FLUG, UB, B - 14, 40, 17, t, "#ff7d1f"); schweif(c, FLUG, UB, 44, 28, 12, t + 0.2, "#ffb52e"); schweif(c, FLUG, UB, 24, 13, 7, t + 0.4, "#fff2a0");
    c.beginPath(); c.ellipse(k2[0], k2[1] + 2, B - 4, 19, 0, 0.0, PI); strich(c, 7, INK);
    wolke(c, [[1232, 150, 15], [1262, 120, 11], [1206, 184, 11], [1088, 34, 12], [1112, -2, 17]], ["#2b2a3e", "#4a4a66", "#75769a"], 5);
    russball(c, bx, by, 62, t, t);
    // Gegnerin: es rumpelt unter ihr, sie hüpft und hat eine Rußnase
    const gy = 492; schatten(c, gx, 74, 0.32, 646);
    wolke(c, [[gx - 78, 640, 15], [gx - 56, 628, 19], [gx - 32, 640, 13], [gx + 40, 640, 13], [gx + 64, 628, 19], [gx + 86, 640, 15]], ["#4a4a66", "#75769a", "#a5a6c6"], 5);
    c.beginPath(); for (const k of [-1, 1]) { c.moveTo(gx + k * 112, 604); c.lineTo(gx + k * 112, 560); c.moveTo(gx + k * 134, 612); c.lineTo(gx + k * 134, 584); } strich(c, 17, INK); strich(c, 8, "#fff3bd");
    at(c, gx, gy, 0.05, 1, () => {
      K.drawWornShoe(c, undefined, 8, 92, 36, 1, "#22d3ee", 0.16, t); K.drawHead(c, "nala", 0, 0, 84, { dir: 1, mood: "", look: -PI * 0.25, t });
      for (const k of [-1, 1]) { const ex = 13 + k * 25; shape(c, ell(ex, -8, 24, 28), "#fff", INK, 5.5); shape(c, ell(ex + 8, -18, 10), INK, null); shape(c, ell(ex + 5, -22, 3.4), "#fff", null); }
      shape(c, ell(13, 47, 16, 19), "#7a1f2b", INK, 5.5); shape(c, ell(13, 57, 10, 6), "#ff7f8e", null);
      shape(c, ell(14, 18, 14, 10), "#2b2436", INK, 4); shape(c, ell(10, 14, 4, 2.6), "#8c88a8", null);
    });
  },
  ganzvorn(c, s) {
    const t = s.t;
    // Rest der Bahn: flach nach rechts bis ins Tornetz
    linie(c, FLUG, UB + 0.14, 0.985, t, "#ffe05a");
    // Funka: ihr Hut raucht im Takt mit dem Ausgang
    const l = [[262, 258, 22], [238, 234, 24], [272, 222, 27], [250, 198, 19]].map(([x, y, r], i) => [x + Math.sin(t * 2 + i) * 4, y, r]); wolke(c, l, ["#b9a3c9", "#f3e9f2", "#fff"], 5.5);
    schatten(c, 250, 80, 0.32, 646);
    at(c, 246, 456, -0.06, 1, () => K.drawHead(c, "idee", 0, 0, 84, { dir: 1, mood: "", look: 0, t: -t }));
    K.drawWornShoe(c, undefined, 312, 596, 42, 1, "#ff6b1a", -0.45, t);
  },
};
export default { name: "Fegerin Funka", satz: "Ruß auf der Nase, Glück in der Tasche und in jedem Kamin zu Hause.", char: { skin: "#cf9160", hair: "#d9541e", acc: "#ff8a3c" }, stil, superName: "Kaminpost", superSatz: "Der Ball fällt in einen Kamin und schießt aus dem heraus, der gerade raucht.", superFarbe: "#ffb347", superbild };
