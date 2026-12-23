// Rosalinde Karussell: lackiertes Holzpferd auf der Goldstange. Super: Das Feld dreht sich, beide Köpfe tauschen die Plätze.
import * as K from "../kit.js";
const { INK, G, M, FT, W, TAU, at, box, ell, glow, inside, lin, linX, poly, schatten, shape, star, strich } = K;
const L = 0.085, PI = Math.PI;                                                       // Kontur im Kopfmaß (Radius 1)
const GOLD = [[0, "#b8720f"], [0.25, "#ffd65a"], [0.45, "#fff3b8"], [0.7, "#f2ae2b"], [1, "#a8620c"]];

/** Spiralig gedrehte Goldstange von y0 bis y1, Mitte x */
function stange(c, x, y0, y1, w, k, weiss) {
  const p = box(x - w / 2, y0, w, y1 - y0, w * 0.2);
  if (weiss) { c.beginPath(); p(c); strich(c, k * 2.8, "#fff"); }
  shape(c, p, linX(c, x - w / 2, x + w / 2, GOLD), INK, k);
  inside(c, p, () => { for (let y = y0 - w; y < y1 + w; y += w * 1.15) { c.beginPath(); c.moveTo(x - w * 0.6, y + w * 0.55); c.quadraticCurveTo(x, y + w * 0.42, x + w * 0.6, y - w * 0.3); strich(c, w * 0.2, "#a4560f"); } });
  shape(c, p, null, INK, k);
}

// ---------- Kopf (Radius = 1, Mitte 0,0, Blick nach rechts) ----------
const schaedel = c => {
  c.moveTo(-0.5, -0.86); c.bezierCurveTo(-0.2, -1.04, 0.4, -1.04, 0.68, -0.78); c.bezierCurveTo(0.9, -0.55, 0.9, -0.2, 0.98, 0.02);
  c.bezierCurveTo(1.32, 0.12, 1.42, 0.42, 1.32, 0.68); c.bezierCurveTo(1.2, 1.0, 0.62, 1.06, 0.3, 0.92); c.bezierCurveTo(0.22, 0.98, 0.2, 1.06, 0.2, 1.14);
  c.lineTo(-0.78, 1.14); c.bezierCurveTo(-0.7, 0.8, -0.86, 0.4, -0.88, 0); c.bezierCurveTo(-0.92, -0.4, -0.76, -0.72, -0.5, -0.86); c.closePath();
};
const schnauze = c => { c.moveTo(0.98, 0.02); c.bezierCurveTo(1.32, 0.12, 1.42, 0.42, 1.32, 0.68); c.bezierCurveTo(1.2, 1.0, 0.62, 1.06, 0.3, 0.92); c.bezierCurveTo(0.0, 0.78, -0.02, 0.42, 0.24, 0.24); c.bezierCurveTo(0.45, 0.1, 0.75, -0.02, 0.98, 0.02); c.closePath(); };
/** Halskante: geschwungener, vergoldeter Schnitzrand mit Schnecke vorn und hinten */
const kragen = c => {
  c.moveTo(-0.9, 0.86); c.bezierCurveTo(-0.62, 1.1, -0.12, 1.12, 0.2, 0.9); c.bezierCurveTo(0.42, 0.78, 0.6, 1.0, 0.5, 1.18); c.bezierCurveTo(0.42, 1.32, 0.26, 1.3, 0.18, 1.22);
  c.bezierCurveTo(0.12, 1.42, -0.12, 1.44, -0.2, 1.28); c.bezierCurveTo(-0.28, 1.5, -0.54, 1.46, -0.58, 1.26); c.bezierCurveTo(-0.72, 1.4, -1.0, 1.34, -1.06, 1.12); c.bezierCurveTo(-1.1, 0.96, -1.0, 0.82, -0.9, 0.86); c.closePath();
};
function schnitzrand(c) {
  shape(c, kragen, lin(c, 0.84, 1.44, [[0, "#fff0a8"], [0.4, "#ffce4a"], [1, "#c9781a"]]), INK, L);
  const z = (p, w, f) => { c.beginPath(); p(c); strich(c, w, f); };
  z(c => { c.moveTo(-0.84, 0.98); c.bezierCurveTo(-0.56, 1.18, -0.1, 1.18, 0.22, 1.0); }, 0.045, "#fffbe0");
  for (const [x, y, s] of [[0.33, 1.07, 1], [-0.88, 1.12, -1]]) z(c => { for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.5 - 1.6, d = 0.125 * (1 - i / 26); c[i ? "lineTo" : "moveTo"](x + s * Math.cos(a) * d, y + Math.sin(a) * d); } }, 0.045, "#9a520e");
  for (const x of [-0.38, -0.02]) z(c => { c.arc(x, 1.2, 0.11, 0.2, PI - 0.2); }, 0.045, "#9a520e");
}
const ohr = (c, x, y, rot, s = 1) => at(c, x, y, rot, s, () => {
  const p = c => { c.moveTo(-0.17, 0.12); c.bezierCurveTo(-0.27, -0.18, -0.12, -0.42, 0.03, -0.56); c.bezierCurveTo(0.18, -0.38, 0.27, -0.14, 0.17, 0.12); c.closePath(); };
  c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); shape(c, p, lin(c, -0.5, 0.1, [[0, "#fffaf0"], [1, "#e6dcea"]]), INK, L);
  shape(c, c => { c.moveTo(-0.07, 0.08); c.bezierCurveTo(-0.13, -0.12, -0.05, -0.26, 0.03, -0.36); c.bezierCurveTo(0.12, -0.24, 0.14, -0.08, 0.09, 0.08); c.closePath(); }, "#f3a0b4", null);
});
const MAEHNE = {
  "": [[-0.62, -0.86, 0.42], [-1.08, -0.3, 0.52], [-1.12, 0.42, 0.5], [-0.92, 1.0, 0.38]],
  happy: [[-0.62, -0.98, 0.44], [-1.22, -0.6, 0.5], [-1.5, 0.08, 0.42], [-1.02, 0.28, 0.42], [-1.3, 0.74, 0.36]],
  sad: [[-0.66, -0.66, 0.32], [-0.92, -0.14, 0.38], [-1.0, 0.44, 0.4], [-1.06, 1.02, 0.38]],
};
/** Locken mit Schneckenlinie; Rand zuerst, damit sie zu einer Form verschmelzen */
function maehne(c, m, t) {
  if (m === "angry") {                                                               // gesträubt
    const z = [[-0.25, -0.85], [-0.42, -1.42], [-0.68, -1.05], [-1.08, -1.32], [-1.04, -0.8], [-1.56, -0.8], [-1.24, -0.38], [-1.72, -0.14], [-1.26, 0.1], [-1.62, 0.5], [-1.14, 0.54], [-1.32, 1.0], [-0.74, 0.98], [-0.6, 0]];
    c.beginPath(); poly(z)(c); strich(c, L * 2.8, "#fff"); shape(c, poly(z), lin(c, -1.4, 1, [[0, "#ff86a4"], [1, "#b83a68"]]), INK, L);
    inside(c, poly(z), () => { for (const [a, b, d, e] of [[-0.7, -0.7, -0.98, -1.16], [-0.8, -0.5, -1.38, -0.72], [-0.8, -0.1, -1.52, -0.14], [-0.8, 0.3, -1.42, 0.42]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); strich(c, 0.06, "#ffc0cc"); } });
    return;
  }
  const q = MAEHNE[m].map(([x, y, r], i) => [x + (m === "happy" ? Math.sin(t * 5 + i) * 0.03 : 0), y, r]), kr = (d, f) => { c.fillStyle = f; for (const [x, y, r] of q) { c.beginPath(); c.arc(x, y, r + d, 0, TAU); c.fill(); } };
  kr(L * 1.9, "#fff"); kr(L * 0.5, INK);
  for (const [x, y, r] of q) {
    shape(c, ell(x, y, r - L * 0.5), lin(c, y - r, y + r, m === "sad" ? [[0, "#e39aae"], [1, "#b0627f"]] : [[0, "#ff9fb8"], [0.55, "#ea6f92"], [1, "#c24a74"]]), null);
    c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * 7.4 + 2.4, d = r * 0.72 * (1 - i / 34); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d); } strich(c, 0.07, "#a8386a");
    c.beginPath(); c.arc(x, y, r * 0.74, -2.5, -1.3); strich(c, 0.07, "#ffd3dc");
  }
}
/** Federbusch aus drei Straußenfedern */
function federn(c, m, t) {
  at(c, 0.36, -0.94, m === "sad" ? 0.35 : m === "angry" ? -0.35 : m === "happy" ? 0.3 : 0.08, 1, () => {
    const f = (rot, l, a, b, weiss) => at(c, 0, 0, rot + Math.sin(t * 3 + rot) * 0.03, l, () => {
      const knick = m === "sad", p = knick
        ? c => { c.moveTo(-0.07, 0.05); c.bezierCurveTo(-0.24, -0.3, -0.14, -0.62, 0.12, -0.66); c.bezierCurveTo(0.42, -0.7, 0.62, -0.42, 0.62, -0.02); c.bezierCurveTo(0.44, 0.02, 0.32, -0.14, 0.26, -0.32); c.bezierCurveTo(0.18, -0.26, 0.14, -0.1, 0.07, 0.05); c.closePath(); }
        : c => { c.moveTo(-0.06, 0.05); c.bezierCurveTo(-0.34, -0.3, -0.24, -0.74, 0.02, -0.94); c.bezierCurveTo(0.2, -1.04, 0.42, -0.92, 0.38, -0.76); c.bezierCurveTo(0.34, -0.66, 0.24, -0.72, 0.24, -0.64); c.bezierCurveTo(0.3, -0.36, 0.18, -0.12, 0.06, 0.05); c.closePath(); };
      if (weiss) { c.beginPath(); p(c); strich(c, L * 2.8 / l, "#fff"); return; } shape(c, p, lin(c, -0.95, 0, [[0, a], [1, b]]), INK, L * 0.9 / l);
      c.beginPath(); if (knick) { c.moveTo(0, -0.02); c.bezierCurveTo(-0.08, -0.4, 0.16, -0.6, 0.42, -0.34); } else { c.moveTo(0, -0.02); c.quadraticCurveTo(-0.08, -0.5, 0.12, -0.8); } strich(c, 0.05, "#ffb0a4");
    });
    for (const w of [true, false]) { f(-0.5, 0.86, "#e8394a", "#a81830", w); f(0.12, 1.22, "#ff6a55", "#d3223a", w); }
    
  });
}
function auge(c, x, y, r, m, blick, fern) {
  if (m === "happy") { c.beginPath(); c.moveTo(x - r * 0.95, y + r * 0.3); c.quadraticCurveTo(x, y - r * 1.15, x + r * 0.95, y + r * 0.3); strich(c, 0.11, INK); }
  else {
    const e = ell(x, y, r * 0.86, r), pr = r * (m === "angry" ? 0.5 : 0.68), px = x + Math.cos(blick) * r * 0.22, py = y + Math.sin(blick) * r * 0.22 + (m === "sad" ? r * 0.1 : 0);
    shape(c, e, "#fff", INK, 0.055);
    inside(c, e, () => {
      shape(c, ell(px, py, pr * 0.92, pr), lin(c, py - pr, py + pr, [[0, "#3a1f63"], [1, "#a86bd6"]]), INK, 0.035); shape(c, ell(px, py, pr * 0.5, pr * 0.58), INK, null);
      shape(c, ell(px - pr * 0.28, py - pr * 0.4, pr * 0.34), "#fff", null); shape(c, ell(px + pr * 0.34, py + pr * 0.42, pr * 0.17), "#fff", null);
      const [l, q] = m === "angry" ? (fern ? [0.05, -0.65] : [-0.75, 0.02]) : m === "sad" ? (fern ? [-0.6, -0.05] : [-0.05, -0.6]) : [-0.8, -0.84];
      shape(c, poly([[x - r * 1.2, y - r * 1.5], [x + r * 1.2, y - r * 1.5], [x + r * 1.2, y + r * q], [x - r * 1.2, y + r * l]]), m === "angry" ? "#ff9bb0" : "#ffc3cf", INK, 0.08);
      if (m === "sad") { shape(c, ell(x, y + r * 1.02, r, r * 0.4), "#a9e6ff", null); c.beginPath(); c.arc(x, y + r * 1.7, r * 1.1, 4.2, 5.2); strich(c, 0.03, "#fff"); }
    });
    shape(c, e, null, INK, 0.055);
  }
  const s = fern ? 1 : -1, tief = m === "sad" ? 0.5 : m === "happy" ? 0.35 : 0;      // Wimpern außen
  for (const [a, l] of [[0.15, 0.17], [0.55, 0.19], [0.95, 0.16]]) { const w = -a + tief, x0 = x + s * Math.cos(w) * r * 0.88, y0 = y + Math.sin(w) * r * (m === "happy" ? 0.4 : 0.98); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * l * 0.7, y0 + (m === "sad" ? 0.06 : -0.01), x0 + s * l * (fern ? 0.8 : 1), y0 + (m === "sad" ? 0.12 : -0.1)); strich(c, 0.055, INK); }
}
const wolke = (c, x, y, s) => { const q = [[0, 0, 0.2], [0.24, -0.1, 0.24], [0.46, 0.04, 0.17], [0.2, 0.12, 0.18]]; for (const [d, f] of [[0.17, "#fff"], [0.07, INK], [0, "#e8edf8"]]) { c.fillStyle = f; for (const [a, b, r] of q) { c.beginPath(); c.arc(x + a * s, y + b * Math.abs(s), r * Math.abs(s) + d, 0, TAU); c.fill(); } } };
function rose(c, x, y, r) {
  for (const a of [2.5, 0.7]) at(c, x, y, a, r, () => shape(c, c => { c.moveTo(0.6, 0); c.quadraticCurveTo(1.1, -0.55, 1.75, 0); c.quadraticCurveTo(1.1, 0.5, 0.6, 0); }, "#3fae6a", "#1d5d43", 0.16));
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.3; shape(c, ell(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.55), "#ff5d78", "#9c1c3f", 0.035); }
  shape(c, ell(x, y, r * 0.55), "#e4335a", "#9c1c3f", 0.035); c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * 8, d = r * 0.42 * (1 - i / 20); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d); } strich(c, 0.035, "#ffc0cc");
}
function maul(c, m) {
  const wut = m === "angry";
  for (const [x, y, s] of [[0.62, 0.4, 1], [1.06, 0.34, 0.86]]) { shape(c, ell(x, y, (wut ? 0.125 : 0.07) * s, (wut ? 0.15 : 0.1) * s, 0.3), "#8e3a5c", INK, 0.045); }
  if (m === "happy") {
    const p = c => { c.moveTo(0.22, 0.6); c.quadraticCurveTo(0.75, 0.72, 1.24, 0.52); c.bezierCurveTo(1.22, 1.1, 0.42, 1.24, 0.22, 0.6); c.closePath(); };
    shape(c, p, "#6d1524", null); inside(c, p, () => { shape(c, ell(0.78, 1.0, 0.26, 0.15), "#ff7a86", null); shape(c, box(0.52, 0.5, 0.24, 0.29, 0.05), "#fff", INK, 0.04); shape(c, box(0.77, 0.48, 0.24, 0.29, 0.05), "#fff", INK, 0.04); }); shape(c, p, null, INK, 0.08);
  } else if (m === "sad") { c.beginPath(); c.moveTo(0.42, 0.84); c.bezierCurveTo(0.56, 0.6, 0.66, 0.78, 0.78, 0.7); c.bezierCurveTo(0.9, 0.6, 1.02, 0.62, 1.12, 0.76); strich(c, L, INK); }
  else if (wut) { const p = c => { c.moveTo(0.36, 0.84); c.quadraticCurveTo(0.8, 0.5, 1.22, 0.68); c.quadraticCurveTo(1.18, 0.86, 1.08, 0.88); c.lineTo(0.46, 0.95); c.quadraticCurveTo(0.36, 0.94, 0.36, 0.84); c.closePath(); }; shape(c, p, "#fff", INK, 0.075); for (const x of [0.6, 0.8, 1.0]) { c.beginPath(); c.moveTo(x, 0.65); c.lineTo(x, 0.91); strich(c, 0.045, INK); } }
  else { c.beginPath(); c.moveTo(0.34, 0.66); c.quadraticCurveTo(0.8, 0.96, 1.16, 0.6); strich(c, L, INK); c.beginPath(); c.moveTo(0.27, 0.7); c.quadraticCurveTo(0.3, 0.6, 0.4, 0.59); strich(c, 0.065, INK); }
}
let deck = 1;
function kopf(c, m, o, dir) {
  const t = o.t || 0, blick = dir > 0 ? (o.look ?? 0) : PI - (o.look ?? PI), froh = m === "happy", trist = m === "sad", wut = m === "angry";
  const hub = froh ? -0.34 - Math.sin(t * 5) * 0.05 : trist ? 0.34 : 0;
  if (!o.ohneStange) {
    stange(c, -0.16, -1.95, 1.76, 0.2, L * 0.9, true);
    c.beginPath(); c.arc(-0.16, -1.98, 0.17, 0, TAU); strich(c, L * 2.8, "#fff"); shape(c, ell(-0.16, -1.98, 0.17), lin(c, -2.15, -1.8, [[0, "#fff3b8"], [0.4, "#ffd65a"], [1, "#c47a12"]]), INK, L * 0.9); shape(c, ell(-0.22, -2.04, 0.045), "#fff", null);
  }
  c.translate(0, hub); c.rotate(froh ? -0.14 : trist ? 0.13 : wut ? 0.08 : -0.03);
  maehne(c, m, t);
  if (wut) { ohr(c, -0.34, -0.82, -1.0); ohr(c, 0.62, -0.78, -0.75, 0.85); } else if (trist) { ohr(c, -0.5, -0.76, -1.75); ohr(c, 0.76, -0.7, 1.75, 0.85); } else { ohr(c, -0.36, -0.88, -0.28); ohr(c, 0.66, -0.82, 0.38, 0.88); }
  for (const p of [schaedel, kragen]) { c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); }
  shape(c, schaedel, lin(c, -1, 1.15, [[0, "#fffdf6"], [0.55, "#fdf1ea"], [1, trist ? "#cfc6dc" : "#e3cfdc"]]), INK, L);
  inside(c, schaedel, () => {
    shape(c, schnauze, lin(c, 0, 1, [[0, "#ffe3e2"], [1, wut ? "#ff9fae" : "#f8b5c0"]]), null);
    c.beginPath(); c.moveTo(0.24, 0.24); c.bezierCurveTo(-0.02, 0.42, 0.0, 0.78, 0.3, 0.92); strich(c, 0.04, "#d995a8");
    c.beginPath(); c.moveTo(-0.66, -0.52); c.quadraticCurveTo(-0.56, -0.76, -0.34, -0.84); strich(c, 0.07, "#fff");
  });
  federn(c, m, t);
  // Zaumzeug
  const zaum = p => { c.beginPath(); p(c); strich(c, 0.2, INK); strich(c, 0.115, "#22b8ae"); c.save(); c.translate(-0.01, -0.025); c.beginPath(); p(c); strich(c, 0.03, "#8ff0e2"); c.restore(); };
  inside(c, schaedel, () => {
    zaum(c => { c.moveTo(-0.72, -0.72); c.bezierCurveTo(-0.3, -0.62, 0.4, -0.64, 0.86, -0.56); });
    zaum(c => { c.moveTo(-0.78, -0.7); c.bezierCurveTo(-0.62, -0.3, -0.5, 0.3, 0.02, 0.5); });
    zaum(c => { c.moveTo(0.02, 0.52); c.bezierCurveTo(0.2, 0.16, 0.6, 0.06, 1.1, 0.12); });
  });
  shape(c, schaedel, null, INK, L);
  shape(c, ell(0.02, 0.5, 0.13), "#ffd65a", INK, 0.055); shape(c, ell(0.02, 0.5, 0.05), "#8a4a10", INK, 0.03);
  rose(c, -0.56, 0.3, 0.17);
  if (!wut) for (const [x, y] of [[-0.2, 0.32]]) glow(c, x, y, 0.2, "255,110,140", 0.7, 0.7);
  auge(c, 0.02, -0.16, 0.34, m, blick, false); auge(c, 0.66, -0.2, 0.28, m, blick, true);
  if (wut) for (const [a, b, d, e] of [[-0.3, -0.56, 0.26, -0.36], [0.94, -0.52, 0.5, -0.36]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); strich(c, 0.13, INK); }
  maul(c, m);
  // Stirnlocke fällt unter dem Riemen hervor, darüber ein einziger großer Stein
  if (!wut) { const p = c => { c.moveTo(0.2, -0.66); c.bezierCurveTo(0.02, -0.42, -0.22, -0.52, -0.38, -0.4); c.bezierCurveTo(-0.56, -0.26, -0.44, -0.04, -0.3, -0.08); c.bezierCurveTo(-0.38, 0.1, -0.76, 0.02, -0.76, -0.28); c.bezierCurveTo(-0.76, -0.56, -0.5, -0.72, -0.3, -0.7); c.closePath(); }; shape(c, p, lin(c, -0.7, 0.1, trist ? [[0, "#d98ca3"], [1, "#b0627f"]] : [[0, "#ff9fb8"], [1, "#e0608a"]]), INK, L * 0.85); c.beginPath(); c.moveTo(-0.06, -0.6); c.bezierCurveTo(-0.3, -0.62, -0.6, -0.5, -0.62, -0.24); strich(c, 0.055, "#ffd3dc"); }
  { const q = p => { c.beginPath(); p(c); strich(c, 0.2, INK); strich(c, 0.115, "#22b8ae"); }; if (!wut) inside(c, schaedel, () => q(c => { c.moveTo(-0.72, -0.72); c.bezierCurveTo(-0.3, -0.64, 0.3, -0.65, 0.5, -0.63); })); shape(c, schaedel, null, INK, L); }
  schnitzrand(c);
  shape(c, ell(0.34, -0.68, 0.2, 0.23), "#ffd65a", INK, 0.06); shape(c, ell(0.34, -0.68, 0.125, 0.155), lin(c, -0.84, -0.5, [[0, "#ff8fb0"], [1, "#d81f5a"]]), INK, 0.035); shape(c, ell(0.3, -0.75, 0.04, 0.05), "#fff", null);
  if (wut) { const p = (t * 1.2) % 1 * 0.08; wolke(c, 1.44 + p, 0.2, 0.62); wolke(c, 1.5 + p * 2, 0.62, 0.42); }
  if (trist) { const tr = c => { c.moveTo(-0.14, 0.14); c.bezierCurveTo(0, 0.34, 0.03, 0.5, -0.13, 0.5); c.bezierCurveTo(-0.29, 0.5, -0.26, 0.34, -0.14, 0.14); }; shape(c, tr, "#8fe0ff", INK, 0.05); shape(c, ell(-0.17, 0.38, 0.03, 0.05), "#fff", null); }
}
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    deck = c.globalAlpha; c.save(); c.translate(x, y); c.scale(r * dir, r); kopf(c, o.mood || "", o, dir); c.restore();
    c.globalAlpha = 0;                                                               // eigene Silhouette statt der runden Grundform
  },
  face: { eye: "shades", brow: "none", blush: false, under(c) { c.globalAlpha = deck; }, mouth() {} },
};

// ---------- Super ----------
/** Jahrmarkt in der Dämmerung: Riesenrad, Zelte, Lichterketten */
function jahrmarkt(c, t) {
  c.fillStyle = lin(c, -300, FT, [[0, "#2c1f66"], [0.4, "#7a3a8c"], [0.75, "#e0668f"], [1, "#ffb98a"]]); c.fillRect(-300, -500, W + 600, FT + 500);
  for (let i = 0; i < 46; i++) { const [a, b] = K.streu(i + 1); shape(c, star(a * W, -270 + b * 260, 1.4, 4.5 + (i % 3) * 1.5, 4), `rgba(255,236,200,${0.45 + 0.3 * Math.sin(t * 2 + i)})`, null); }
  glow(c, M, 160, 760, "255,205,150", 0.6, 0.7);
  const dl = "#4a2560", rad = [196, 62, 196];                                       // Riesenrad
  shape(c, poly([[196, 62], [92, 340], [128, 340], [196, 120], [264, 340], [300, 340]]), "#8a4a8e", dl, 6);
  for (const r of [rad[2], rad[2] - 34]) { c.beginPath(); c.arc(rad[0], rad[1], r, 0, TAU); strich(c, 14, dl); strich(c, 6, "#e58fa8"); }
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * 0.12, x = rad[0] + Math.cos(a) * rad[2], y = rad[1] + Math.sin(a) * rad[2]; c.beginPath(); c.moveTo(rad[0], rad[1]); c.lineTo(x, y); strich(c, 5, "#b0628f"); shape(c, c => { c.arc(x, y + 14, 21, 0, PI); c.closePath(); }, ["#e4576e", "#f3c68a", "#5fb3b4"][i % 3], dl, 5); shape(c, c => { c.arc(x, y - 6, 21, PI, 0); c.closePath(); }, "#fbe3c8", dl, 5); }
  shape(c, ell(rad[0], rad[1], 22), "#f3c68a", dl, 6);
  for (const [x, b, h, f] of [[1330, 200, 200, "#5fa9b4"], [1590, 280, 290, "#e4576e"], [1790, 200, 210, "#f0b968"]]) {   // Zelte
    const y = FT + 6, m = y - h * 0.52, z = c => { c.moveTo(x, y - h); c.quadraticCurveTo(x + b * 0.16, m - h * 0.08, x + b / 2, m); c.lineTo(x + b * 0.46, y); c.lineTo(x - b * 0.46, y); c.lineTo(x - b / 2, m); c.quadraticCurveTo(x - b * 0.16, m - h * 0.08, x, y - h); c.closePath(); };
    shape(c, z, "#f6d9c2", dl, 6); inside(c, z, () => { for (const k of [-2, 0, 2]) shape(c, poly([[x, y - h], [x + (k - 0.5) * b * 0.2, m], [x + (k - 0.5) * b * 0.19, y], [x + (k + 0.5) * b * 0.19, y], [x + (k + 0.5) * b * 0.2, m]]), f, null); c.fillStyle = "rgba(74,37,96,.18)"; c.fillRect(x - b, m, b * 2, 14); });
    shape(c, z, null, dl, 6); c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 34); strich(c, 6, dl); shape(c, poly([[x, y - h - 36], [x + 34, y - h - 26], [x, y - h - 14]]), f, dl, 4);
  }
  c.fillStyle = "#54306f"; c.fillRect(-300, FT - 22, W + 600, 24); for (let i = 0; i < 40; i++) shape(c, ell(20 + i * 46, FT - 18 + (i % 3) * 3, 26, 20), i % 2 ? "#5d357a" : "#6b3f86", null);   // Hecke
  for (const [x0, y0, x1, y1, h] of [[-20, -150, 400, -190, 90], [1300, -190, 1790, -150, 100]]) {
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + h * 2, x1, y1); strich(c, 4, dl);
    for (let i = 1; i < 9; i++) { const u = i / 9, v = 1 - u, x = v * v * x0 + 2 * v * u * (x0 + x1) / 2 + u * u * x1, y = v * v * y0 + 2 * v * u * ((y0 + y1) / 2 + h * 2) + u * u * y1; glow(c, x, y + 11, 34, "255,214,120", 0.55); shape(c, ell(x, y + 11, 8, 10), "#ffe9a8", dl, 3); }
  }
}
const DY = 560, DX = 580, DH = 120;                                                  // Drehscheibe
function scheibe(c, t) {
  schatten(c, M, 620, 0.35, 662);
  const rand = c => { c.ellipse(M, DY + 30, DX, DH, 0, 0, PI); c.lineTo(M - DX, DY); c.ellipse(M, DY, DX, DH, 0, PI, 0, true); c.closePath(); };
  shape(c, rand, linX(c, M - DX, M + DX, [[0, "#8f1d38"], [0.5, "#e8405a"], [1, "#8f1d38"]]), INK, 7);
  for (let i = 0; i < 22; i++) { const a = PI * (i + (t * 0.8) % 1) / 22; shape(c, ell(M + Math.cos(a) * DX, DY + 17 + Math.sin(a) * DH, 7.5, 7.5), "#ffe9a8", INK, 3.5); }
  const o = ell(M, DY, DX, DH); shape(c, o, "#d9985a", INK, 7);
  inside(c, o, () => {
    for (let i = 0; i < 32; i++) { const a = i * TAU / 32 + t * 0.8, b = a + TAU / 32; shape(c, poly([[M, DY], [M + Math.cos(a) * 700, DY + Math.sin(a) * 700 * DH / DX], [M + Math.cos(b) * 700, DY + Math.sin(b) * 700 * DH / DX]]), ["#e2a566", "#d3914f", "#dc9b5a"][i % 3], "rgba(120,62,24,.55)", 3); }
    shape(c, ell(M, DY, DX - 14, DH - 4), null, "#ffe2a6", 7);
  });
}
/** Bogenpfeil auf der Scheibe: spitz auslaufender Schweif, eine große Spitze genau in Laufrichtung */
const bogen = (c, a0, a1, rx, ry, w, f, hell) => {
  const N = 50, q = Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / N; return [M + Math.cos(a) * rx, DY + Math.sin(a) * ry]; });
  const p = (i, d) => { const [ax, ay] = q[Math.max(0, i - 1)], [bx, by] = q[Math.min(N, i + 1)], l = Math.hypot(bx - ax, by - ay); return [q[i][0] - (by - ay) / l * d, q[i][1] + (bx - ax) / l * d]; }, br = i => w * Math.min(1, i / N * 1.7);
  const [ex, ey] = q[N], [vx, vy] = q[N - 1], l = Math.hypot(ex - vx, ey - vy), spitze = [ex + (ex - vx) / l * w * 3.6, ey + (ey - vy) / l * w * 3.6], pts = [];
  for (let i = 0; i <= N; i++) pts.push(p(i, br(i))); pts.push(p(N, w * 2.1), spitze, p(N, -w * 2.1)); for (let i = N; i >= 0; i--) pts.push(p(i, -br(i)));
  shape(c, poly(pts), f, INK, 13); shape(c, poly(pts), f, null);
  c.beginPath(); for (let i = 18; i <= N; i++) c[i > 18 ? "lineTo" : "moveTo"](...p(i, (ex > M ? 1 : -1) * -w * 0.45)); strich(c, 5, hell);
};
/** Leerer Platz am Pfeilanfang: gestrichelter, durchscheinender Umriss ohne Gesicht */
function platz(c, x, y, r, f, pferd) {
  const feder = c => { c.moveTo(0.3, -0.8); c.bezierCurveTo(-0.05, -1.3, 0.2, -1.9, 0.62, -1.95); c.bezierCurveTo(0.95, -1.9, 0.9, -1.6, 0.76, -1.55); c.bezierCurveTo(0.8, -1.25, 0.6, -0.95, 0.5, -0.8); c.closePath(); };
  const teile = pferd ? [...MAEHNE[""].map(([a, b, d]) => ell(a, b, d)), feder, poly([[-0.55, -0.7], [-0.52, -1.4], [-0.1, -0.86]]), schaedel] : [ell(-0.75, -0.85, 0.42), ell(0.75, -0.85, 0.42), ell(0, 0, 1)];
  const alle = (b, fn) => at(b, x, y, 0, r, () => { for (const p of teile) { b.beginPath(); p(b); fn(); } }), g = [x - r * 2.4, y - r * 2.4, x + r * 2.4, y + r * 2.4], id = "platz" + pferd;
  const flaeche = K.layer(id + "f", ...g, b => { b.fillStyle = f; alle(b, () => b.fill()); });
  const rand = K.layer(id + "r", ...g, b => { b.lineCap = "butt"; b.setLineDash([0.34, 0.2]); alle(b, () => strich(b, 0.42, INK)); alle(b, () => strich(b, 0.24, f)); b.globalCompositeOperation = "destination-out"; alle(b, () => b.fill()); });
  c.save(); c.globalAlpha *= 0.42; K.blit(c, flaeche); c.restore(); K.blit(c, rand);
}
function dach(c, t) {
  const y0 = -2, rx = 592, ry = 58, sp = [M, -178], N = 12, vz = (t * 0.8) % 1, w = i => PI - PI * i / N, q = a => [M + Math.cos(a) * rx, y0 + Math.sin(a) * ry];
  const kegel = c => { c.moveTo(...sp); c.quadraticCurveTo(M - 230, -70, M - rx, y0); c.ellipse(M, y0, rx, ry, 0, PI, 0, true); c.quadraticCurveTo(M + 230, -70, ...sp); c.closePath(); };
  // Zacken hinter dem Rand
  for (let i = -1; i <= N; i++) { const a = w(Math.max(0, Math.min(N, i + vz))), b = w(Math.max(0, Math.min(N, i + 1 + vz))); if (a - b < 0.02) continue; const [x0, ya] = q(a), [x1, yb] = q(b), mx = (x0 + x1) / 2, my = (ya + yb) / 2; shape(c, c => { c.moveTo(x0, ya - 4); c.lineTo(x0, ya + 22); c.quadraticCurveTo(mx, my + 84, x1, yb + 22); c.lineTo(x1, yb - 4); c.closePath(); }, (i + 20) % 2 ? "#fff0d2" : "#e8405a", INK, 6); }
  shape(c, kegel, "#fff0d2", INK, 7);
  inside(c, kegel, () => {
    for (let i = -1; i <= N; i++) if ((i + 20) % 2 === 0) { const a = w(Math.max(0, Math.min(N, i + vz))), b = w(Math.max(0, Math.min(N, i + 1 + vz))), [x0, ya] = q(a), [x1, yb] = q(b); shape(c, c => { c.moveTo(...sp); c.quadraticCurveTo(M + (x0 - M) * 0.4, -74 + (ya - y0) * 0.5, x0, ya + 8); c.lineTo(x1, yb + 8); c.quadraticCurveTo(M + (x1 - M) * 0.4, -74 + (yb - y0) * 0.5, ...sp); }, "#e8405a", null); }
    c.fillStyle = linX(c, M - rx, M + rx, [[0, "rgba(70,10,60,.4)"], [0.35, "rgba(255,240,200,.18)"], [1, "rgba(70,10,60,.45)"]]); c.fillRect(M - rx, -200, rx * 2, 300);
  });
  shape(c, kegel, null, INK, 7);
  c.beginPath(); c.ellipse(M, y0, rx, ry, 0, PI, 0, true); strich(c, 30, INK); strich(c, 18, "#f6b83a"); c.beginPath(); c.ellipse(M, y0 - 5, rx, ry, 0, PI, 0, true); strich(c, 4, "#fff0b0");
  for (let i = 0; i < 17; i++) { const [x, y] = q(PI * (i + 0.5) / 17), an = (i + Math.floor(t * 2)) % 2; if (an) glow(c, x, y, 40, "255,226,140", 0.7); shape(c, ell(x, y, 11), an ? "#fffbe0" : "#ffd87a", INK, 4); }
}
/** Holzentchen auf Rädern: Rosalinde seit Jahren dicht auf den Fersen */
function ente(c, x, y, r, t) {
  at(c, x, y, -0.06 + Math.sin(t * 9) * 0.04, r, () => {
    const g = lin(c, -1.2, 0.8, [[0, "#ffe07a"], [1, "#e8a02c"]]), k = 0.13;
    const p = c => { c.moveTo(-1.25, -0.35); c.quadraticCurveTo(-0.7, -0.05, -0.1, -0.2); c.bezierCurveTo(-0.15, -0.6, -0.1, -1.25, 0.45, -1.25); c.bezierCurveTo(1.0, -1.25, 1.1, -0.6, 0.78, -0.35); c.bezierCurveTo(1.15, 0.2, 0.7, 0.72, 0, 0.72); c.bezierCurveTo(-0.8, 0.72, -1.2, 0.3, -1.25, -0.35); c.closePath(); };
    c.beginPath(); p(c); strich(c, 0.42, "#fff"); shape(c, poly([[0.9, -0.92], [1.5, -0.72], [0.9, -0.5]]), "#ff7a2f", INK, k); shape(c, p, g, INK, k);
    c.beginPath(); c.moveTo(-0.6, 0.12); c.quadraticCurveTo(-0.1, 0.55, 0.3, 0.05); strich(c, 0.11, "#a4560f"); shape(c, ell(0.58, -0.82, 0.13, 0.16), INK, null); shape(c, ell(0.62, -0.88, 0.05), "#fff", null);
    for (const x of [-0.55, 0.5]) { shape(c, ell(x, 0.85, 0.3), "#e4405a", INK, k); shape(c, ell(x, 0.85, 0.09), "#ffe9a8", null); at(c, x, 0.85, t * 9, 1, () => { c.beginPath(); c.moveTo(-0.2, 0); c.lineTo(0.2, 0); strich(c, 0.06, "#ffe9a8"); }); }
  });
}
/** Karussellsattel: rotes Polster mit Goldrand */
const sattel = (c, x, y) => at(c, x, y, 0, 1, () => {
  const p = c => { c.moveTo(-74, -30); c.bezierCurveTo(-60, -4, 50, -4, 66, -26); c.bezierCurveTo(84, -30, 84, -6, 70, 8); c.bezierCurveTo(48, 34, -48, 34, -72, 8); c.bezierCurveTo(-88, -10, -90, -34, -74, -30); c.closePath(); };
  shape(c, p, lin(c, -30, 30, [[0, "#ff6a78"], [1, "#b81c3c"]]), INK, 7); c.beginPath(); c.moveTo(-68, 4); c.bezierCurveTo(-46, 25, 46, 25, 66, 4); strich(c, 6, "#ffd65a");
});
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),   // Figuren zeichnet der Aufbau groß
  hinten(c, s) {
    c.save(); c.globalCompositeOperation = "color"; c.fillStyle = "#5b4aa8"; c.fillRect(-300, FT, W + 600, 600); c.restore();
    c.fillStyle = "rgba(255,170,190,.16)"; c.fillRect(-300, FT, W + 600, 600);
    jahrmarkt(c, s.t);
  },
  vorn(c, s) {
    const t = s.t, wipp = Math.sin(t * 4) * 6;
    scheibe(c, t);
    glow(c, M, 330, 620, "255,214,140", 0.38, 0.55);
    // hintere Stangen
    for (const x of [M - 480, M + 496]) stange(c, x, 0, 545, 18, 6);
    // leere Plätze: links stand Rosalinde, rechts Nala
    platz(c, M - 500, 418, 72, "#ffa24d", true); platz(c, M + 512, 452, 60, "#5fe0ff", false);
    // Bogenpfeile: hinten Nala nach links, vorn Rosalinde nach rechts
    bogen(c, -0.2, -PI + 0.62, 455, 88, 11, "#25c8ec", "#c4f6ff"); bogen(c, PI - 0.2, 0.68, 470, 82, 16, "#ff7a1f", "#ffd9a8");
    // Ball liegt ganz still in der Mitte
    shape(c, ell(M, DY + 6, 84, 20), "#fff0d2", INK, 6); shape(c, ell(M, DY + 6, 42, 9), "rgba(60,20,40,.4)", null);
    glow(c, M, DY - 34, 105, "255,250,220", 0.9); shape(c, ell(M, DY - 34, 50), "#fff", INK, 6); K.drawBall(c, "klassik", M, DY - 34, 43, 0.2, 1, null, { t });
    // Nala hinten, klein und schwindlig, im Sattel; die Stange läuft ganz hinter ihr
    const nx = M - 254, ny = 288 - wipp, r = 78;
    schatten(c, nx, 74, 0.4, 500); stange(c, nx, 0, 500, 22, 6);
    for (const [y, l] of [[-44, 44], [0, 62], [44, 44]]) { c.beginPath(); c.moveTo(nx + 100, ny + y); c.quadraticCurveTo(nx + 100 + l * 0.6, ny + y + 3, nx + 100 + l, ny + y + 16); strich(c, 17, INK); strich(c, 9, "#8fe9ff"); }
    sattel(c, nx, ny + r + 4);
    const sterne = vorn => { for (let i = 0; i < 5; i++) { const a = t * 3 + i * TAU / 5; if (Math.sin(a) > 0 === vorn) shape(c, star(nx + Math.cos(a) * 112, ny - 84 + Math.sin(a) * 22, 9, 20), "#ffd23f", INK, 5); } };
    sterne(false);
    at(c, nx, ny, 0.16, 1, () => {
      K.drawHead(c, "nala", 0, 0, r, { dir: -1, mood: "sad", look: PI, t });
      shape(c, ell(-8, 38, 34, 14), "#8b583a", null);
      for (const [x, y] of [[-52, 28], [36, 30]]) glow(c, x, y, 21, "255,226,205", 0.95, 0.75);
      for (const e of [-1, 1]) { const x = -10 + e * 22, y = -3; shape(c, ell(x, y, 19.5, 22), "#fff", INK, 5); c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 12 + t * 5 * e, q = i / 26 * 15.5; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q * 1.12); } strich(c, 4.5, INK); }
      c.beginPath(); c.moveTo(-34, 40); c.quadraticCurveTo(-25, 29, -16, 40); c.quadraticCurveTo(-7, 51, 2, 40); c.quadraticCurveTo(9, 31, 16, 40); strich(c, 7, INK);
    });
    sterne(true);
    K.drawWornShoe(c, undefined, nx - 8, ny + r + 50, 38, -1, "#22d3ee", 0.25, t);
    // Rosalinde vorn in voller Fahrt, das Holzentchen am Rand schon wieder voraus
    const rx = M + 172, ry = 332 + wipp;
    schatten(c, rx - 20, 108, 0.42, 634); stange(c, rx - 20, 0, 634, 25, 7); dach(c, t);
    at(c, rx, ry, 0.03, 1, () => K.drawHead(c, "idee", 0, 0, 122, { dir: 1, mood: "happy", look: 0, t: 1, ohneStange: true }));
    for (const [x, y] of [[M - 480, 545], [M + 496, 545]]) shape(c, ell(x, y, 17, 6), "#f2ae2b", INK, 5);
    schatten(c, M + 492, 34, 0.4, 632); ente(c, M + 492, 604, 25, t);
  },
};
export default { name: "Rosalinde Karussell", satz: "Das schnellste Pferd vom Jahrmarkt. Überholt hat es noch nie jemanden.", char: { skin: "#fdf1ea", hair: "#ea6f92", acc: "#ff9fb8" }, stil, superName: "Eine Runde drehen", superSatz: "Das Feld dreht sich einmal: Beide Köpfe tauschen die Plätze, der Ball bleibt liegen.", superFarbe: "#ffc94a", superbild };
