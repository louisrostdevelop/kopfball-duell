// Schäferin Flocke: Auf ihrem Kopf schläft ein Schaf mit Hutband und macht jede Laune mit. Super: Fünf Schafe schieben alles zum Tor.
import * as K from "../kit.js";
import { ARENAS } from "/js/content/config.js";
import { TEILE } from "/js/ui/render/render.js";
const { INK, M, FT, TAU, at, box, ell, glow, inside, lin, linX, poly, rng, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.08, PI = Math.PI;                            // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1)
const WOLLE = { "": ["#bfaed6", "#f3e9e2", "#fffef8"], happy: ["#d3bfdc", "#fbf2e6", "#ffffff"], sad: ["#8f97c4", "#c9d0ea", "#e6ecfa"], angry: ["#c08aa8", "#f3d6d2", "#fff3ea"] };
const HAUT = { "": ["#a06a48", "#7d4b32", "#56301f"], happy: ["#b0764f", "#8b5438", "#613724"], sad: ["#92664f", "#714838", "#4b2d28"], angry: ["#a85a40", "#84402e", "#56251f"] };
const FELL = ["#7b6a8e", "#5a4a6c", "#3f3252"], GOLD = "#ffc93c", LILA = "#9b7bea", GRUEN = "#5fc24f";
const stimmung = o => o.mood || (o.effort ? "angry" : "");
const kreise = l => c => { for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
function wolke(c, l, [dunkel, mitte, hell], lw) {
  if (lw) { c.beginPath(); kreise(l)(c); strich(c, lw * 2, INK); }
  c.beginPath(); kreise(l)(c); c.fillStyle = dunkel; c.fill();
  inside(c, kreise(l), () => { for (const [x, y, r] of l) shape(c, ell(x - r * 0.06, y - r * 0.14, r * 0.94), mitte, null); for (const [x, y, r] of l) shape(c, ell(x - r * 0.2, y - r * 0.32, r * 0.56), hell, null); });
}
/** Wollkringel: kleine offene Bögen */
const kringel = (l, k) => c => { for (const [x, y, r] of l) { c.moveTo(x + r * k, y + r * 0.1); c.arc(x, y + r * 0.1, r * k, 0, PI * 1.25); } };
function traene(c, x, y, s) { const p = c => { c.moveTo(x, y - 0.18 * s); c.bezierCurveTo(x + 0.18 * s, y + 0.04 * s, x + 0.13 * s, y + 0.2 * s, x, y + 0.2 * s); c.bezierCurveTo(x - 0.13 * s, y + 0.2 * s, x - 0.18 * s, y + 0.04 * s, x, y - 0.18 * s); c.closePath(); }; shape(c, p, "#7fd9ff", INK, 0.055); shape(c, ell(x - 0.04 * s, y + 0.07 * s, 0.03, 0.05), "#fff", null); }

// ---------- Schafskopf (von vorn, Mitte 0,0, etwa 1 hoch) ----------
const gesichtForm = c => { c.moveTo(-0.33, -0.3); c.bezierCurveTo(-0.38, 0.05, -0.3, 0.46, 0, 0.48); c.bezierCurveTo(0.3, 0.46, 0.38, 0.05, 0.33, -0.3); c.quadraticCurveTo(0, -0.52, -0.33, -0.3); c.closePath(); };
const ohr = (s, w) => c => { const k = Math.cos(w), q = Math.sin(w), P = (x, y) => [s * (0.27 + x * k - y * q), -0.16 + x * q + y * k]; c.moveTo(...P(0, -0.1)); c.bezierCurveTo(...P(0.2, -0.24), ...P(0.5, -0.14), ...P(0.54, 0.03)); c.bezierCurveTo(...P(0.4, 0.17), ...P(0.16, 0.16), ...P(0, 0.1)); c.closePath(); };
const OHRW = { schlaf: 0.62, wach: 0.1, froh: -0.35, traurig: 1.1, wut: -0.62 };
const SCHOPF = [[-0.24, -0.38, 0.16], [0, -0.46, 0.2], [0.24, -0.38, 0.16]];
function schafkopf(c, m, W, weiss, fell = FELL) {
  const oh = OHRW[m] ?? 0.1;
  if (weiss) { for (const p of [ohr(-1, oh), ohr(1, oh), gesichtForm, kreise(SCHOPF)]) { c.beginPath(); p(c); strich(c, weiss, "#fff"); } return; }
  for (const s of [-1, 1]) { shape(c, ohr(s, oh), fell[1], INK, 0.075); inside(c, ohr(s, oh), () => shape(c, ell(s * (0.27 + Math.cos(oh) * 0.28), -0.12 + Math.sin(oh) * 0.28, 0.17, 0.055, s * oh), "#e79ab4", null)); }
  shape(c, gesichtForm, lin(c, -0.4, 0.5, [[0, fell[0]], [0.5, fell[1]], [1, fell[2]]]), INK, 0.075);
  inside(c, gesichtForm, () => { shape(c, ell(0, 0.34, 0.27, 0.2), fell === FELL ? "#8d7ba2" : "#fff0dc", null); c.globalAlpha = 0.6; for (const s of [-1, 1]) shape(c, ell(s * 0.25, 0.14, 0.08, 0.055), "#ff8fa8", null); c.globalAlpha = 1; });
  shape(c, gesichtForm, null, INK, 0.075);
  c.beginPath(); c.moveTo(-0.07, 0.2); c.lineTo(0, 0.26); c.lineTo(0.07, 0.2); strich(c, 0.05, INK);
  for (const s of [-1, 1]) {
    const x = s * 0.15, y = -0.03;
    if (m === "schlaf") { c.beginPath(); c.arc(x, y - 0.02, 0.095, 0.15, PI - 0.15); strich(c, 0.065, "#fff"); }
    else if (m === "froh") { c.beginPath(); c.arc(x, y + 0.05, 0.095, PI + 0.15, -0.15); strich(c, 0.065, "#fff"); }
    else if (m !== "traurig") {
      const e = ell(x, y, 0.125, 0.14); shape(c, e, "#fff", INK, 0.04); shape(c, ell(x + (m === "wut" ? -s * 0.03 : 0.03), y + 0.02, 0.065, 0.05), INK, null);
      if (m === "wut") { inside(c, e, () => { c.beginPath(); c.moveTo(x - s * 0.2, y + 0.03); c.lineTo(x + s * 0.2, y - 0.1); c.lineTo(x + s * 0.2, y - 0.3); c.lineTo(x - s * 0.2, y - 0.3); c.closePath(); c.fillStyle = fell[2]; c.fill(); }); c.beginPath(); c.moveTo(x - s * 0.13, y + 0.01); c.lineTo(x + s * 0.17, y - 0.13); strich(c, 0.075, INK); }
    }
  }
  if (m === "froh") { const p = c => { c.moveTo(-0.17, 0.25); c.quadraticCurveTo(0, 0.31, 0.17, 0.25); c.bezierCurveTo(0.2, 0.62, -0.2, 0.62, -0.17, 0.25); c.closePath(); }; shape(c, p, "#7a1f35", INK, 0.055); inside(c, p, () => { shape(c, ell(0, 0.53, 0.12, 0.1), "#ff7f98", null); shape(c, box(-0.09, 0.22, 0.18, 0.1, 0.02), "#fff", null); }); shape(c, p, null, INK, 0.055); }
  else if (m === "wut") { shape(c, box(-0.15, 0.3, 0.3, 0.11, 0.03), "#fff", INK, 0.045); c.beginPath(); for (const k of [-0.05, 0.05]) { c.moveTo(k, 0.3); c.lineTo(k, 0.41); } strich(c, 0.03, INK); }
  else if (m === "traurig") { c.beginPath(); c.arc(0, 0.42, 0.08, PI * 1.1, PI * 1.9); strich(c, 0.05, INK); }
  else { c.beginPath(); c.moveTo(-0.1, 0.32); c.quadraticCurveTo(-0.04, 0.39, 0, 0.33); c.quadraticCurveTo(0.04, 0.39, 0.1, 0.32); strich(c, 0.045, INK); }
  if (m === "wut") shape(c, zacken([[0, -0.4, 0.31, 0.15]], 9, 0.34), W[2], INK, 0.075); else wolke(c, SCHOPF, W, 0.065);
}
// ---------- Schaf als Mütze ----------
const LEIB = {
  "": [[-1.04, -0.7, 0.3], [-0.92, -1.06, 0.34], [-0.52, -1.3, 0.38], [0.02, -1.38, 0.4], [0.54, -1.27, 0.37], [0.92, -0.98, 0.32], [1.02, -0.66, 0.26], [-0.72, -0.62, 0.3], [-0.28, -0.72, 0.3], [0.2, -0.74, 0.3], [0.64, -0.64, 0.28], [-0.42, -1.0, 0.36], [0.34, -1.02, 0.36], [-0.04, -1.04, 0.32]],
  sad: [[-1.16, -0.44, 0.28], [-1.02, -0.78, 0.31], [-0.56, -0.98, 0.34], [0, -1.06, 0.36], [0.56, -0.98, 0.34], [1.02, -0.76, 0.31], [1.16, -0.42, 0.27], [-0.74, -0.54, 0.29], [-0.28, -0.64, 0.3], [0.24, -0.64, 0.3], [0.72, -0.54, 0.28], [-0.36, -0.82, 0.3], [0.36, -0.82, 0.3]],
};
LEIB.happy = LEIB[""].map(([x, y, r]) => [x * 0.98, y - 0.36, r]);
const zacken = (l, n, k) => c => { const [x, y, a, b] = l[0]; for (let i = 0; i <= n * 2; i++) { const w = i / (n * 2) * TAU - PI / 2, q = i % 2 ? 1 : 1 + k; c[i ? "lineTo" : "moveTo"](x + Math.cos(w) * a * q, y + Math.sin(w) * b * q); } c.closePath(); };
const STACHEL = c => {
  const n = 7; let v;
  for (let i = 0; i <= n; i++) { const w = PI * 0.96 + i / n * PI * 1.08, p = [Math.cos(w) * 1.12, -0.6 + Math.sin(w) * 1.14]; if (!i) c.moveTo(...p); else { const u = PI * 0.96 + (i - 0.5) / n * PI * 1.08, h = i % 2 ? 1.46 : 1.4, z = [Math.cos(u) * 1.06 * h, -0.6 + Math.sin(u) * 1.12 * h]; c.quadraticCurveTo((v[0] + z[0]) / 2 * 0.96, (v[1] + z[1]) / 2 * 0.98, ...z); c.quadraticCurveTo((p[0] + z[0]) / 2 * 0.96, (p[1] + z[1]) / 2 * 0.98, ...p); } v = p; }
  for (const [x, y] of [[0.94, -0.3], [0.78, -0.48], [0.6, -0.26], [0.4, -0.5], [-0.4, -0.5], [-0.6, -0.26], [-0.78, -0.48], [-0.94, -0.3]]) c.lineTo(x, y); c.closePath();
};
// Beine: Hüfte, Knie, Huf
const BEINE = {
  "": [[-1.08, -0.5, -1.16, -0.2, -1.13, 0.14], [-0.8, -0.44, -0.84, -0.2, -0.85, 0.02], [0.8, -0.44, 0.88, -0.3, 0.88, -0.1], [1.04, -0.44, 1.16, -0.1, 1.14, 0.16]],
  happy: [[-1.0, -0.98, -1.24, -0.86, -1.42, -1.06], [-0.72, -0.84, -0.92, -0.58, -1.16, -0.56], [0.7, -0.84, 0.9, -0.58, 1.16, -0.5], [0.98, -0.96, 1.26, -0.86, 1.46, -1.02]],
  sad: [[-1.16, -0.3, -1.26, -0.1, -1.24, 0.12], [1.16, -0.3, 1.26, -0.1, 1.24, 0.12]],
  angry: [[-0.92, -0.44, -1.1, -0.24, -1.1, 0.04], [0.92, -0.44, 1.1, -0.24, 1.1, 0.04]],
};
/** Hutband quer über die Wolle, mit Lavendelsträußchen */
const BAND = { "": [-0.86, 0.34], happy: [-1.22, 0.34], sad: [-0.72, 0.3], angry: [-0.66, 0.34] };
function hutband(c, m, leib) {
  const [y, h] = BAND[m], p = c => { c.moveTo(-1.7, y - 0.02); c.quadraticCurveTo(0, y + h, 1.7, y - 0.02); };
  inside(c, leib, () => { c.beginPath(); p(c); strich(c, 0.42, INK); strich(c, 0.28, "#8a5cf0"); c.save(); c.translate(0, -0.07); c.beginPath(); p(c); strich(c, 0.06, "#c3a4ff"); c.restore(); });
  shape(c, leib === STACHEL ? STACHEL : () => {}, null, INK, L);
  if (m !== "angry") at(c, -0.72, y + 0.06, -0.35, 1, () => { for (const [a, l] of [[-0.42, 0.5], [0, 0.62], [0.42, 0.5]]) at(c, 0, 0, a, 1, () => { c.beginPath(); c.moveTo(0, 0.1); c.lineTo(0, -l); strich(c, 0.15, INK); strich(c, 0.06, GRUEN); wolke(c, [[-0.06, -l + 0.12, 0.08], [0.06, -l + 0.06, 0.08], [0, -l - 0.06, 0.08]], ["#c23f8e", "#ff6fb5", "#ffb0d8"], 0.05); }); shape(c, ell(0, 0.06, 0.13), GOLD, INK, 0.06); });
}
const KOPF = { "": [1.02, -0.8, 0.24, 1.04, "schlaf"], happy: [0.82, -1.62, 0.12, 1.12, "froh"], sad: [0.1, -0.86, 0, 1.02, "traurig"], angry: [0, -0.86, 0, 1.2, "wut"] };
function bein(c, [a, b, d, e, f, g], weiss) {
  const p = c => { c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); }; c.beginPath(); p(c);
  if (weiss) { strich(c, 0.45, "#fff"); return; }
  strich(c, 0.31, INK); strich(c, 0.16, FELL[1]);
  const w = Math.atan2(g - e, f - d) - PI / 2; at(c, f, g, w, 1, () => shape(c, poly([[-0.115, -0.05], [0.115, -0.05], [0.13, 0.1], [-0.13, 0.1]]), "#2c2140", INK, 0.06));
}
function schaf(c, m, t) {
  const W = WOLLE[m], a = m ? 0 : Math.sin(t * 1.8) * 0.015;
  for (const b of BEINE[m]) bein(c, b);
  if (m === "angry") {
    shape(c, STACHEL, lin(c, -2.2, -0.4, [[0, "#fffef8"], [0.55, "#fbeee6"], [1, W[0]]]), INK, L);
    c.beginPath(); for (const [x, y] of [[-0.8, -1.25], [0.8, -1.25], [-0.36, -1.62], [0.36, -1.62]]) { c.moveTo(x - 0.13, y + 0.12); c.quadraticCurveTo(x - 0.02, y + 0.04, x + x * 0.08, y - 0.12); c.quadraticCurveTo(x + 0.04, y + 0.04, x + 0.13, y + 0.12); } strich(c, 0.05, W[0]); hutband(c, m, STACHEL);
  } else {
    const l = LEIB[m].map(([x, y, r]) => [x, y + a, r]); if (!m) shape(c, ell(-1.34, -0.86, 0.15, 0.13), W[1], INK, L);
    wolke(c, l, W, L); c.beginPath(); kringel(l.slice(0, 6), 0.34)(c); strich(c, 0.045, W[0]); hutband(c, m, kreise(l));
    if (m === "sad") for (const x of [-0.7, 0.62]) traene(c, x, -0.3, 0.55);
  }
  const [x, y, rot, s, g] = KOPF[m]; at(c, x, y + a, rot, s, () => schafkopf(c, g, W));
  if (m === "sad") { // Hufe vor den Augen
    for (const k of [-1, 1]) { const p = c => { c.moveTo(0.1 + k * 0.62, -0.52); c.quadraticCurveTo(0.1 + k * 0.5, -0.74, 0.1 + k * 0.17, -0.88); }; c.beginPath(); p(c); strich(c, 0.33, INK); strich(c, 0.18, FELL[0]); at(c, 0.1 + k * 0.16, -0.89, k * 0.35, 1, () => { shape(c, box(-0.14, -0.13, 0.28, 0.26, 0.09), "#2c2140", INK, 0.06); c.beginPath(); c.moveTo(0, -0.12); c.lineTo(0, -0.02); strich(c, 0.04, "#8d7ba2"); }); }
  }
  if (!m) { const r = 0.2 + Math.sin(t * 1.8) * 0.02; shape(c, ell(1.26, -0.26, r), "rgba(190,236,255,.92)", INK, 0.055); shape(c, ell(1.2, -0.33, 0.06, 0.045, -0.6), "#fff", null); }
}
function schafWeiss(c, m) {
  for (const b of BEINE[m]) bein(c, b, true);
  c.beginPath(); if (m === "angry") STACHEL(c); else kreise(LEIB[m])(c); strich(c, WEISS + 0.08, "#fff");
  const [x, y, rot, s, g] = KOPF[m]; at(c, x, y, rot, s, () => schafkopf(c, g, null, WEISS));
  if (!m) { for (const e of [ell(1.26, -0.26, 0.22), ell(-1.34, -0.86, 0.15, 0.13)]) { c.beginPath(); e(c); strich(c, WEISS, "#fff"); } }
}
// ---------- Tuch und Glocke ----------
const tuchForm = c => { c.moveTo(-0.84, 0.58); c.bezierCurveTo(-0.6, 1.0, 0.6, 1.0, 0.84, 0.58); c.quadraticCurveTo(1.1, 0.8, 0.9, 1.02); c.bezierCurveTo(0.5, 1.3, -0.5, 1.3, -0.9, 1.02); c.quadraticCurveTo(-1.1, 0.8, -0.84, 0.58); c.closePath(); };
const glocke = c => { c.moveTo(-0.11, 0.98); c.quadraticCurveTo(0, 0.9, 0.11, 0.98); c.lineTo(0.2, 1.3); c.lineTo(-0.2, 1.3); c.closePath(); };
let ohneGlocke = false;                                                             // im Superbild schwingt sie eigens aus
function tuch(c) {
  shape(c, tuchForm, lin(c, 0.6, 1.25, [[0, "#6a4fc0"], [0.5, LILA], [1, "#7c5cd6"]]), INK, L);
  inside(c, tuchForm, () => { for (const [x, y] of [[-0.8, 0.84], [-0.52, 1.0], [-0.34, 1.16], [0.42, 1.12], [0.58, 0.96], [0.84, 0.86]]) shape(c, ell(x, y, 0.05), "#e6dbff", null); }); shape(c, tuchForm, null, INK, L);
  if (ohneGlocke) return;
  shape(c, ell(0, 1.32, 0.075), "#c98a1c", INK, 0.05); shape(c, glocke, linX(c, -0.2, 0.2, [[0, "#fff0a0"], [0.45, GOLD], [1, "#d68f1c"]]), INK, 0.065);
}
// ---------- Gesicht ----------
function auge(c, s, m, look) {
  const x = F + s * 0.35, y = 0.08;
  if (m === "happy") { c.beginPath(); c.arc(x, y + 0.1, 0.22, PI * 1.08, PI * 1.92); strich(c, 0.1, INK); return; }
  const e = ell(x, y, 0.255, 0.29); shape(c, e, "#fff", INK, 0.06);
  inside(c, e, () => {
    const r = m === "angry" ? 0.13 : 0.19, px = x + look * 0.06, py = y + (m ? 0.03 : -0.02);
    shape(c, ell(px, py, r, r * 1.12), "#4a2413", null); shape(c, ell(px, py + r * 0.5, r * 0.7, r * 0.45), "#c9772f", null); shape(c, ell(px, py - r * 0.05, r * 0.6), "#1b0f14", null);
    shape(c, ell(px - r * 0.36, py - r * 0.42, r * 0.36), "#fff", null); shape(c, ell(px + r * 0.42, py + r * 0.4, r * 0.18), "#fff", null);
    if (m === "sad") shape(c, ell(x, y + 0.29, 0.24, 0.1), "#a9e6ff", null);
    if (m) { c.beginPath(); const [u, v] = m === "angry" ? [0.0, -0.22] : [-0.27, -0.13]; c.moveTo(x - s * 0.34, y + u); c.lineTo(x + s * 0.34, y + v); c.lineTo(x + s * 0.34, y - 0.5); c.lineTo(x - s * 0.34, y - 0.5); c.closePath(); c.fillStyle = HAUT[m][2]; c.fill(); strich(c, 0.07, INK); }
  });
  shape(c, e, null, INK, 0.06); c.beginPath(); for (const [a, b] of [[0.19, -0.18], [0.24, -0.06]]) { c.moveTo(x + s * a, y + b); c.lineTo(x + s * (a + 0.13), y + b - (m === "sad" ? -0.03 : 0.08)); } strich(c, 0.055, INK);
}
function gesicht(c, m, o) {
  const f = HAUT[m], look = Math.cos(o.look ?? 0), mx = F, my = 0.55;
  shape(c, ell(0, 0, 0.93), lin(c, -0.8, 1, [[0, f[0]], [0.55, f[1]], [1, f[2]]]), null);
  inside(c, ell(0, 0, 0.93), () => {
    // Haar unter dem Schaf
    const l = [[-0.86, -0.42, 0.26], [-0.56, -0.62, 0.26], [-0.2, -0.72, 0.26], [0.2, -0.72, 0.26], [0.58, -0.62, 0.26], [0.88, -0.42, 0.26]]; wolke(c, l, ["#2a1630", "#46264a", "#6b3f68"], 0.06);
    c.globalAlpha = 0.62; for (const s of [-1, 1]) shape(c, ell(F + s * 0.56, 0.42, 0.17, 0.12), "#e8604f", null); c.globalAlpha = 1;
    c.fillStyle = "#3f1f16"; for (const s of [-1, 1]) for (const [x, y] of [[0.4, 0.42], [0.54, 0.36], [0.53, 0.48], [0.67, 0.42]]) { c.beginPath(); c.arc(F + s * x, y, 0.028, 0, TAU); c.fill(); }
    if (o.wolle !== 0) { c.globalAlpha = 0.35; if (m !== "happy") shape(c, ell(0, -0.42, 1, 0.14), "#1b0c22", null); c.globalAlpha = 1; }
  });
  for (const s of [-1, 1]) auge(c, s, m, look);
  shape(c, ell(F + 0.02, 0.36, 0.1, 0.07), f[0], null); c.beginPath(); c.arc(F + 0.02, 0.35, 0.1, 0.2, PI - 0.2); strich(c, 0.055, INK);
  for (const s of [-1, 1]) { const x = F + s * 0.35, [a, b, h] = m === "angry" ? [-0.14, -0.34, 0] : m === "sad" ? [-0.4, -0.24, 0] : m === "happy" ? [-0.32, -0.3, 0.1] : [-0.32, -0.29, 0.08]; c.beginPath(); c.moveTo(x - s * 0.18, a); c.quadraticCurveTo(x, (a + b) / 2 - h, x + s * 0.22, b); strich(c, 0.1, "#2a1420"); }
  if (m === "happy") { const p = c => { c.moveTo(mx - 0.3, my - 0.02); c.quadraticCurveTo(mx, my + 0.05, mx + 0.3, my - 0.02); c.bezierCurveTo(mx + 0.3, my + 0.46, mx - 0.3, my + 0.46, mx - 0.3, my - 0.02); c.closePath(); }; shape(c, p, "#6d1528", INK, 0.07); inside(c, p, () => { shape(c, ell(mx, my + 0.35, 0.18, 0.14), "#ff7f8e", null); shape(c, box(mx - 0.24, my - 0.08, 0.48, 0.16, 0.04), "#fff", null); }); shape(c, p, null, INK, 0.07); }
  else if (m === "sad") { c.beginPath(); c.moveTo(mx - 0.2, my + 0.18); c.bezierCurveTo(mx - 0.1, my, mx - 0.03, my + 0.12, mx, my + 0.08); c.bezierCurveTo(mx + 0.05, my + 0.02, mx + 0.12, my, mx + 0.2, my + 0.18); strich(c, 0.08, INK); }
  else if (m === "angry") { shape(c, box(mx - 0.27, my + 0.01, 0.54, 0.2, 0.06), "#fff", INK, 0.075); c.beginPath(); for (const k of [-0.13, 0, 0.13]) { c.moveTo(mx + k, my + 0.02); c.lineTo(mx + k, my + 0.2); } strich(c, 0.04, INK); }
  else { c.beginPath(); c.moveTo(mx - 0.22, my + 0.03); c.quadraticCurveTo(mx + 0.02, my + 0.24, mx + 0.24, my + 0.01); strich(c, 0.08, INK); c.beginPath(); c.moveTo(mx + 0.2, my - 0.05); c.quadraticCurveTo(mx + 0.3, my, mx + 0.29, my + 0.06); c.moveTo(mx - 0.19, my - 0.02); c.quadraticCurveTo(mx - 0.28, my + 0.03, mx - 0.26, my + 0.09); strich(c, 0.05, INK); }
}
const RINGE = [[-0.98, 0.42], [1.0, 0.42]];
const dampf = [[[-1.4, -0.2, 0.11], [-1.5, -0.32, 0.14], [-1.52, -0.14, 0.09]], [[1.4, -0.2, 0.11], [1.5, -0.32, 0.14], [1.52, -0.14, 0.09]]];
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o); at(c, x, y, 0, r * dir, () => {
      schafWeiss(c, m); for (const p of ohneGlocke ? [tuchForm] : [tuchForm, glocke]) { c.beginPath(); p(c); strich(c, WEISS + 0.03, "#fff"); }
      for (const [a, b] of RINGE) { c.beginPath(); c.arc(a, b, 0.13, 0, TAU); strich(c, 0.34, "#fff"); }
      if (m === "happy") { // Haar unter dem hüpfenden Schaf
        const l = [[-0.9, -0.42, 0.24], [-0.66, -0.74, 0.27], [-0.26, -0.94, 0.27], [0.22, -0.94, 0.27], [0.64, -0.76, 0.27], [0.9, -0.42, 0.24]]; c.beginPath(); kreise(l)(c); strich(c, WEISS + 0.06, "#fff");
      }
    }, r);
  },
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o) { at(c, x, y, 0, r * dir, () => gesicht(c, stimmung(o), { ...o, look: dir > 0 ? o.look ?? 0 : PI - (o.look ?? PI) }), r); }, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0; at(c, x, y, 0, r * dir, () => {
      for (const [a, b] of RINGE) { c.beginPath(); c.arc(a, b, 0.13, 0, TAU); strich(c, 0.16, INK); strich(c, 0.065, GOLD); }
      tuch(c);
      if (m === "happy") { wolke(c, [[-0.9, -0.42, 0.24], [-0.66, -0.74, 0.27], [-0.26, -0.94, 0.27], [0.22, -0.94, 0.27], [0.64, -0.76, 0.27], [0.9, -0.42, 0.24], [-0.4, -0.62, 0.22], [0, -0.68, 0.22], [0.4, -0.62, 0.22]], ["#2a1630", "#46264a", "#6b3f68"], L); }
      schaf(c, m, t);
      if (m === "sad") { traene(c, F - 0.5, 0.5, 0.95); traene(c, F + 0.46, 0.56, 0.8); }
      if (m === "angry") for (const l of dampf) { c.beginPath(); kreise(l)(c); strich(c, 0.24, "#fff"); wolke(c, l, ["#c9b3d9", "#fff", "#fff"], 0.055); }
    }, r);
  },
};

// ---------- Arena: Alm am Lavendelabend ----------
function weide(b, R) {
  b.fillStyle = lin(b, -270, FT, [[0, "#6a5bc0"], [0.4, "#a987dc"], [0.72, "#f0aed0"], [1, "#ffdcb8"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT + 30 - R.y0);
  const n = rng(5); for (let i = 0; i < 26; i++) shape(b, star(n(R.x0, R.x1), n(-265, -60), 5, 2, 4), "rgba(255,250,225,.8)", null);
  glow(b, 1390, -70, 260, "255,240,200", 0.6); shape(b, ell(1390, -70, 58), "#fff3cf", null); shape(b, ell(1368, -84, 11), "#f0dcb4", null); shape(b, ell(1408, -56, 8), "#f0dcb4", null);
  for (const [x, y, s] of [[180, -130, 1], [1040, -60, 0.8], [1640, 40, 0.9]]) { const l = [[0, 0, 36], [48, -12, 46], [100, 2, 36], [-42, 10, 24], [142, 12, 24]].map(([a, d, r]) => [x + a * s, y + d * s, r * s]); b.fillStyle = "rgba(255,226,240,.62)"; b.beginPath(); kreise(l)(b); b.fill(); }
  // Berge
  const berg = (p, f, k) => { b.beginPath(); poly(p)(b); b.fillStyle = f; b.fill(); };
  berg([[R.x0, FT], [R.x0, 70], [130, -40], [330, 120], [520, -10], [760, 160], [960, 40], [1160, 150], [1370, 10], [1590, 130], [R.x1, 20], [R.x1, FT]], "#9280cf");
  for (const [x, y, s] of [[130, -40, 1], [520, -10, 0.9], [960, 40, 0.8], [1370, 10, 0.9]]) berg([[x, y], [x + 62 * s, y + 46 * s], [x + 30 * s, y + 40 * s], [x + 6 * s, y + 62 * s], [x - 22 * s, y + 38 * s], [x - 52 * s, y + 50 * s]], "#f3e6ff");
  // Hügel, Lavendel
  const huegel = (y0, h, w, ph, a, z) => { const p = c => { c.moveTo(R.x0, FT + 20); for (let x = R.x0; x <= R.x1 + 20; x += 20) c.lineTo(x, y0 - Math.sin(x / w + ph) * h); c.lineTo(R.x1 + 20, FT + 20); c.closePath(); }; shape(b, p, lin(b, y0 - h, FT, [[0, a], [1, z]]), "rgba(40,30,80,.55)", 5); return p; };
  huegel(206, 34, 230, 0.4, "#8fc98a", "#5a9d78");
  const lv = huegel(266, 26, 190, 2.4, "#a98be6", "#7a5cc6"); inside(b, lv, () => { for (let k = -20; k <= 20; k++) { b.beginPath(); b.moveTo(M + k * 34, 200); b.lineTo(M + k * 105, FT + 10); strich(b, 9, k % 2 ? "rgba(92,62,170,.55)" : "rgba(210,184,255,.55)"); } });
  // Hütte mit Licht
  at(b, 300, 262, 0, 1, () => { glow(b, 6, -30, 120, "255,214,120", 0.55); shape(b, box(-58, -62, 116, 86, 3), lin(b, -60, 20, [[0, "#b67a52"], [1, "#7c4a3c"]]), INK, 5); b.beginPath(); for (const y of [-40, -20, 0]) { b.moveTo(-56, y); b.lineTo(56, y); } strich(b, 3, "rgba(60,20,30,.4)"); shape(b, box(-38, -40, 30, 28, 3), "#ffe08a", INK, 4); shape(b, box(12, -40, 28, 62, 3), "#5b3340", INK, 4); shape(b, poly([[-82, -56], [0, -120], [82, -56], [66, -44], [0, -96], [-66, -44]]), "#d25a5a", INK, 5); });
  for (const [x, y, s] of [[90, 290, 1.1], [470, 282, 0.9], [1560, 288, 1.2], [1650, 292, 0.95], [1240, 278, 0.8]]) at(b, x, y, 0, s, () => { shape(b, box(-6, -10, 12, 34, 2), "#6d4234", INK, 4); for (const k of [0, 1, 2]) shape(b, poly([[-42 + k * 9, -6 - k * 34], [0, -62 - k * 34], [42 - k * 9, -6 - k * 34]]), ["#2f7a64", "#3b9070", "#4fa97c"][k], INK, 4); });
  K.boden(b, R, "#79d063", "#67bf58", "rgba(255,255,255,.75)", "#2f7a4c");
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, 400); b.clip(); b.fillStyle = lin(b, FT, 660, [[0, "rgba(255,210,170,.4)"], [0.4, "rgba(255,210,170,0)"], [1, "rgba(40,40,110,.16)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 400);
  for (let i = 0; i < 70; i++) { const y = n(FT + 14, 640), x = n(R.x0, R.x1), s = 0.5 + (y - FT) / 420; b.beginPath(); b.moveTo(x - 7 * s, y - 9 * s); b.lineTo(x - 2 * s, y); b.lineTo(x, y - 13 * s); b.lineTo(x + 3 * s, y); b.lineTo(x + 8 * s, y - 9 * s); strich(b, 3 * s, "#4aa04c"); if (i % 4 === 0) { shape(b, ell(x + 22 * s, y - 6 * s, 6 * s), "#fff", null); shape(b, ell(x + 22 * s, y - 6 * s, 2.6 * s), GOLD, null); } }
  b.restore();
  // Zaun an der hinteren Kante
  b.beginPath(); for (const y of [294, 314]) { b.moveTo(R.x0, y); b.lineTo(R.x1, y); } strich(b, 13, INK); strich(b, 6, "#d9a877"); for (let x = M - 90 * 14; x < R.x1; x += 90) shape(b, box(x - 8, 276, 16, 62, 6), "#e9bd8c", INK, 4.5);
}
const AR = "ideeflocke";
if (!TEILE.PLUS[AR]) { ARENAS.push({ id: AR, price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 }); TEILE.PLUS[AR] = { bg: weide, mid() {}, lite() {} }; TEILE.ARENA_BG[AR] = weide; TEILE.OBS_STYLE[AR] = TEILE.OBS_STYLE.stadion; }

// ---------- Super: die Herde ----------
const RUMPF = [[-1.0, -0.1, 0.46], [-0.78, -0.56, 0.46], [-0.28, -0.8, 0.48], [0.3, -0.8, 0.48], [0.78, -0.54, 0.46], [0.98, -0.08, 0.46], [-0.64, 0.36, 0.42], [-0.12, 0.46, 0.42], [0.42, 0.44, 0.42], [0.8, 0.3, 0.38], [-0.4, -0.2, 0.6], [0.36, -0.2, 0.6]];
const SCHWARZ = ["#2b2342", "#4b4066", "#75688f"], HELL = ["#c79a86", "#f0cfb2", "#dcae92"];
/** Schaf im Trab nach rechts: Mitte x, Füße y, Größe s, hoch = Hüpfhöhe */
function herdenschaf(c, x, y, s, ph, m, { hoch = 0, wolle = WOLLE[""], fell = FELL, muetze = false, neig = 0, kopf = [1.08, -0.62, 0.1, 1.05] } = {}) {
  const W = wolle, hub = Math.abs(Math.sin(ph)) * 0.07, luft = hoch > 20;
  schatten(c, x, s * (luft ? 0.95 : 1.2), luft ? 0.2 : 0.3, y + 4);
  at(c, x, y - hoch, neig, s, () => {
    c.translate(0, -1.32 - hub);
    const be = [[-0.62, 0], [-0.24, PI], [0.34, 0.4], [0.7, PI + 0.4]].map(([a, p], i) => { const w = luft ? (i < 2 ? -0.42 : 0.36) : Math.sin(ph + p) * 0.24; return [a, 0.5, a + w * 0.3, 0.86, a + w, luft ? 1.02 : 1.18 + hub - Math.max(0, Math.cos(ph + p)) * 0.1]; });
    for (const b of be) bein(c, b, true); c.beginPath(); kreise(RUMPF)(c); strich(c, 0.3, "#fff"); at(c, ...kopf, () => schafkopf(c, m, null, 0.24)); c.beginPath(); c.arc(-1.42, -0.4, 0.2, 0, TAU); strich(c, 0.3, "#fff");
    if (muetze) at(c, ...kopf, () => { c.beginPath(); zipfel(c); strich(c, 0.26, "#fff"); c.beginPath(); c.arc(-0.92, -0.42, 0.15, 0, TAU); strich(c, 0.26, "#fff"); });
    for (const b of be) bein(c, b); shape(c, ell(-1.42, -0.4, 0.2, 0.17), W[1], INK, 0.08);
    wolke(c, RUMPF, W, 0.08); c.beginPath(); kringel(RUMPF.slice(0, 9), 0.32)(c); strich(c, 0.05, W[0]);
    at(c, ...kopf, () => {
      schafkopf(c, m, W, 0, fell);
      if (muetze) { // Schlafmütze
        shape(c, zipfel, "#4fa8f0", INK, 0.075); inside(c, zipfel, () => { c.beginPath(); for (const a of [-0.62, -0.3, 0.02]) { c.moveTo(a, -1.2); c.lineTo(a + 0.12, -0.2); } strich(c, 0.13, "#d9f0ff"); }); shape(c, zipfel, null, INK, 0.075);
        shape(c, box(-0.42, -0.5, 0.84, 0.19, 0.09), "#fff", INK, 0.07); shape(c, ell(-0.92, -0.42, 0.15), "#fff", INK, 0.07);
        shape(c, ell(0.24, 0.44, 0.17), "rgba(190,236,255,.92)", INK, 0.05); shape(c, ell(0.19, 0.38, 0.05, 0.035, -0.6), "#fff", null);
      }
    });
  });
}
const zipfel = c => { c.moveTo(0.38, -0.42); c.bezierCurveTo(0.34, -0.98, -0.34, -1.2, -0.72, -0.86); c.bezierCurveTo(-0.9, -0.7, -0.96, -0.56, -0.92, -0.44); c.bezierCurveTo(-0.76, -0.62, -0.5, -0.66, -0.38, -0.42); c.closePath(); };
/** Staub: helle, durchscheinende Wölkchen ohne Kontur, nach hinten kleiner */
const staubwolke = (c, x, y, s) => { for (const [l, a] of [[[[0, 0, 20], [-26, -8, 16], [-48, 0, 12], [16, 6, 12], [-66, -12, 8], [-20, 8, 14]], 0.5], [[[-2, -6, 12], [-27, -13, 9], [-48, -4, 6]], 0.55]]) { c.fillStyle = `rgba(255,252,236,${a})`; c.beginPath(); kreise(l.map(([q, w, r]) => [x + q * s, y + w * s, r * s]))(c); c.fill(); } };
const BODEN = 652, G4 = 3;                                                           // G4: auf diesem Schaf springt man ab
// x, Größe, Laune, Extras; von hinten nach vorn, alle am Boden dicht an dicht. Der Schlafende wird vom Letzten geschoben.
const HERDE = [
  [478, 80, "froh", { wolle: ["#d8a3b4", "#f8d9da", "#fff1ec"] }],
  [664, 78, "schlaf", { wolle: ["#a9b6da", "#dde6f6", "#f8fbff"], muetze: true, neig: 0.05 }],
  [850, 79, "wach", { wolle: SCHWARZ, fell: HELL }],
  [1036, 80, "froh", {}],
  [1222, 84, "wut", { wolle: ["#cdb58e", "#f7e9c9", "#fffdf0"], neig: 0.05, kopf: [1.02, -0.5, 0.12, 1.06] }],
];
const ruecken = i => [HERDE[i][0] - 24, BODEN - HERDE[i][1] * 2.62];
/** Blass, aber sauber: erst auf eine eigene Fläche zeichnen, dann durchscheinend aufkopieren */
function blass(c, x, y, r, a, fn) {
  const k = Math.abs(c.getTransform().a) || 1, cv = document.createElement("canvas"); cv.width = cv.height = Math.ceil(r * 2 * k); const g = cv.getContext("2d"); g.setTransform(k, 0, 0, k, r * k, r * k); g.lineJoin = g.lineCap = "round"; fn(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(226,224,255,.36)"; g.fillRect(0, 0, cv.width, cv.height);
  c.save(); c.globalAlpha = a; c.drawImage(cv, x - r, y - r, r * 2, r * 2); c.restore();
}
/** letzter Teil eines Hüpfers, ab u0 */
function hoppRest(c, von, hoch, nach, u0) { const d = (von[0] - nach[0]) * 0.22, P = [von, [von[0] - d, hoch], [nach[0] + d, hoch], nach]; for (let i = 0; i <= 40; i++) { const u = u0 + (1 - u0) * i / 40, v = 1 - u, q = [0, 1].map(k => v ** 3 * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u ** 3 * P[3][k]); c[i ? "lineTo" : "moveTo"](...q); } }
function hopp(c, von, hoch, nach) { c.moveTo(...von); c.bezierCurveTo(von[0] - (von[0] - nach[0]) * 0.22, hoch, nach[0] + (von[0] - nach[0]) * 0.22, hoch, ...nach); }
const superbild = {
  zeit: 1.05, arena: AR, chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),             // Köpfe und Ball zeichnet der Aufbau groß
  vorn(c, s) {
    const t = s.t, gx = 1440, gy = 540, A = ruecken(G4), E = ruecken(1);
    // Schleifspur der Gegnerin: läuft nach hinten weich aus
    c.beginPath(); for (const y of [648, 660]) { c.moveTo(1290, y); c.lineTo(1500, y); } strich(c, 8, linX(c, 1290, 1500, [[0, "rgba(70,60,40,0)"], [1, "rgba(70,60,40,.42)"]]));
    // Herde
    for (const [i, [x, g, m, o]] of [...HERDE.entries()].reverse()) herdenschaf(c, x, BODEN, g, t * 7 + i * 1.9, m, o);
    for (const [i, [x, g]] of HERDE.entries()) staubwolke(c, x - g * 0.95, BODEN - 4, 0.9 + (i % 2) * 0.15);
    // Gegnerin: die Schafstirn drückt an ihre Wange, sie stemmt den Schuh in den Rasen
    schatten(c, gx + 14, 80, 0.3, BODEN + 4);
    at(c, gx, gy, -0.12, 1, () => {
      K.drawWornShoe(c, undefined, 22, 88, 34, 1, "#22d3ee", -0.12, t); K.drawHead(c, "nala", 0, 0, 74, { dir: 1, mood: "", look: PI, t });
      for (const k of [-1, 1]) { const ex = 12 + k * 23; shape(c, ell(ex, -6, 22, 26), "#fff", INK, 5.5); shape(c, ell(ex - 9, -1, 9), INK, null); shape(c, ell(ex - 12, -5, 3), "#fff", null); }
      shape(c, ell(14, 40, 14, 17), "#7a1f2b", INK, 5.5); shape(c, ell(14, 49, 9, 6), "#ff7f8e", null);
    });
    // Ausweg: eine Bahn über die Rücken
    const zug = c => { hopp(c, [gx - 14, 430], 190, A); hoppRest(c, A, 190, E, 0.5); };
    const hx = A[0] - 84, hy = A[1] - 116;
    c.beginPath(); zug(c); c.setLineDash([30, 26]); strich(c, 22, INK); strich(c, 12, "#ffd93b"); c.setLineDash([]);
    const Z = c => { c.beginPath(); hopp(c, E, 230, [372, 404]); }; Z(c); strich(c, 22, INK); Z(c); strich(c, 12, "#ffd93b");
    at(c, 370, 408, PI / 2 + 0.12, 1, () => shape(c, poly([[-18, -28], [32, 0], [-18, 28]]), "#ffd93b", INK, 7));
    // So geht es: blass springt sie vom Schafsrücken ab
    c.beginPath(); for (const [a, b, d, e] of [[-62, 4, -92, -14], [62, 4, 92, -14], [-40, -16, -58, -40], [40, -16, 58, -40]]) { c.moveTo(A[0] + a, A[1] + b); c.lineTo(A[0] + d, A[1] + e); } strich(c, 16, INK); strich(c, 8, "#fff");
    blass(c, hx, hy, 170, 0.95, g => at(g, 0, 0, -0.16, 1, () => { K.drawWornShoe(g, undefined, 10, 72, 28, -1, "#22d3ee", -0.3, t); K.drawHead(g, "nala", 0, 0, 58, { dir: -1, mood: "happy", look: PI, t }); }));
  },
  ganzvorn(c, s) {
    // Flocke: das Hutschaf ist hellwach, die Glocke schwingt weit aus und läutet zum Aufbruch
    const t = s.t, x = 190, y = 494, w = -0.95 + Math.sin(t * 9) * 0.12; schatten(c, 1622, 36, 0.28, BODEN + 2); K.drawBall(c, "klassik", 1622, 612, 36, t * 3, 1, null, { t }); schatten(c, x, 104, 0.3, BODEN + 2); K.drawWornShoe(c, undefined, x - 6, 622, 42, 1, "#ff6b1a", 0, t);
    ohneGlocke = true; K.drawHead(c, "idee", x, y, 94, { dir: 1, mood: "angry", look: 0, t }); ohneGlocke = false;
    for (const k of [0, 1]) { c.beginPath(); c.arc(x + 20, y + 70, 136 + k * 26, 0.3, 0.9); strich(c, 18, INK); strich(c, 9, "#ffe05a"); }
    at(c, x + 20, y + 84, w, 165, () => {
      c.beginPath(); c.moveTo(0, -0.02); c.lineTo(0, 0.2); strich(c, 0.13, INK); strich(c, 0.06, "#c98a1c");
      const g = c => { c.translate(0, -0.8); glocke(c); c.translate(0, 0.8); }; shape(c, ell(0.06, 0.53, 0.085), "#c98a1c", INK, 0.045); c.beginPath(); g(c); strich(c, 0.15, "#fff"); shape(c, g, linX(c, -0.2, 0.2, [[0, "#fff0a0"], [0.45, GOLD], [1, "#d68f1c"]]), INK, 0.05);
      c.beginPath(); c.moveTo(-0.07, 0.24); c.lineTo(-0.1, 0.42); strich(c, 0.035, "#fffbe0");
    });
  },
};
export default { name: "Schäferin Flocke", satz: "Auf ihrem Kopf schläft ein Schaf und hält sich für einen Hut.", char: { skin: "#7d4b32", hair: "#46264a", acc: LILA }, stil, superName: "Herdentrieb", superSatz: "Fünf Schafe trotten zum Tor und schieben alles mit. Über ihre Rücken kommt man rüber.", superFarbe: "#b79bff", superbild };
