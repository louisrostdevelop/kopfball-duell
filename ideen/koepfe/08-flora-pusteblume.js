// Flora Pusteblume: Gesicht in einer Kugel aus Samenschirmchen. Super: Der Ball hängt am Riesenschirmchen, jeder Sprung pustet ihn weiter.
import * as K from "../kit.js";
const { INK, G, M, FT, TAU, at, box, ell, glow, inside, lin, linX, poly, shape, star, streu, strich, rng } = K;
const L = 0.085, WEISS = 0.24;                                                       // Kontur, Sticker-Rand (Radius = 1)
const HAUT = ["#ecfbc4", "#c5ec95", "#93c873"], MILCH = "#fbfaff", FLIEDER = "#b9b8ec", BLATT = ["#6fcf4a", "#2f8f45"];
const pol = (a, r, x = 0, y = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r];

// ---------- Schirmchen ----------
/** ganzes Samenschirmchen: Korn an (x, y), Stiel und Flaum in Richtung a */
function same(c, x, y, a, g = 1, weiss = true) {
  const s = pol(a, 0.36 * g, x, y), f = flaum(...s, a, 0.42 * g, 0.95, 5);
  if (weiss) { c.beginPath(); f(c); c.moveTo(x, y); c.lineTo(...s); strich(c, 0.2 * Math.max(0.7, g), "#fff"); }
  c.beginPath(); c.moveTo(x, y); c.lineTo(...s); strich(c, 0.05 * g + 0.015, INK);
  shape(c, f, MILCH, INK, 0.055); c.beginPath(); strahlen(...s, a, 0.42 * g, 0.95, 5)(c); strich(c, 0.024, FLIEDER);
  shape(c, ell(x, y, 0.1 * g, 0.055 * g, a), "#a8703a", INK, 0.04);
}
const CY = 0.02;
/** Flaumfächer: schlanker Fuß, runder Rand aus n weichen Bögen */
const flaum = (x, y, a, l, w = 0.66, n = 5) => c => {
  const q = (b, r) => pol(b, r, x, y); c.moveTo(x, y); c.quadraticCurveTo(...q(a - w * 0.62, l * 0.5), ...q(a - w, l * 0.86));
  for (let k = 0; k < n; k++) { const b = a - w + 2 * w * (k + 1) / n, z = 0.86 + 0.09 * Math.sin((k + 1) / n * Math.PI); c.quadraticCurveTo(...q(b - w / n, l * (1.08 + 0.1 * Math.sin((k + 0.5) / n * Math.PI))), ...q(b, l * z)); }
  c.quadraticCurveTo(...q(a + w * 0.62, l * 0.5), x, y); c.closePath();
};
const strahlen = (x, y, a, l, w, n) => c => { for (let k = 0; k < n; k++) { c.moveTo(...pol(a, l * 0.16, x, y)); c.lineTo(...pol(a - w * 0.82 + 1.64 * w * k / (n - 1), l * 0.82, x, y)); } };
/** Pustekugel: am Rand Flaum von der Seite, davor Schirmchen von vorn als feine Sternchen. Dicke Kontur nur außen.
 *  Beim Pusten fehlt vorn schon ein Stück, dort stecken nur noch Körner. */
function kugel(c, m, o, t) {
  const weg = (a, z = 0.5) => o.puste && Math.abs(Math.atan2(Math.sin(a + 0.42), Math.cos(a + 0.42))) < z;
  const ring = (n, off, z) => Array.from({ length: n }, (_, i) => -Math.PI / 2 + (i + off) * TAU / n).filter(a => !weg(a, z)), N = 30;
  const rand = ring(N, 0).map((a, i) => [...pol(a, 1.12, 0, CY), a + Math.sin(t * 1.5 + a * 3) * 0.012, 0.42 + 0.014 * Math.sin(i * 2.4)]);
  const kern = c => { if (!o.puste) return ell(0, CY, 1.5)(c); c.moveTo(0, CY); c.arc(0, CY, 1.5, 0.08, TAU - 0.92); c.closePath(); };
  const alle = c => { for (const [x, y, a, l] of rand) flaum(x, y, a, l, 0.4, 1)(c); kern(c); };
  c.beginPath(); alle(c); strich(c, WEISS, "#fff"); c.beginPath(); alle(c); strich(c, L * 1.6, INK);
  const g = c.createRadialGradient(0, CY, 0.72, 0, CY, 1.56); g.addColorStop(0, "#6f77d2"); g.addColorStop(0.3, "#959cec"); g.addColorStop(0.62, "#d3d6ff"); g.addColorStop(0.85, "#ffffff"); g.addColorStop(1, "#ffffff");
  c.save(); c.beginPath(); alle(c); c.fillStyle = g; c.fill(); c.clip();
  c.beginPath(); for (const [x, y, a, l] of rand) strahlen(x, y, a, l, 0.4, 5)(c); strich(c, 0.016, "#cfd2f8");
  // Stiele strahlen vom Gesicht weg, jeder trägt ein Büschel aus feinen Haaren; am Fuß sitzt das Korn
  const st = ring(36, 0.5, 0.56).map((a, i) => { const lang = Math.round((a + Math.PI / 2) / TAU * 36 - 0.5) % 2 === 0; return [a + Math.sin(t * 1.5 + a * 3) * 0.012, lang ? 1.24 : 1.03, lang ? 0.27 : 0.23]; });
  c.beginPath(); for (const [a, r] of st) { c.moveTo(...pol(a, 0.7, 0, CY)); c.lineTo(...pol(a, r, 0, CY)); } strich(c, 0.028, "#fff");
  for (const kurz of [false, true]) for (const [a, r, q] of st) if (r < 1.1 === kurz) {
    const [x, y] = pol(a, r, 0, CY); glow(c, ...pol(a, r + q * 0.5, 0, CY), q * 0.95, "255,255,255", 0.7);
    const haar = c => { for (let k = 0; k < 11; k++) { const b = a - 1.35 + 2.7 * k / 10; c.moveTo(x, y); c.quadraticCurveTo(...pol(b, q * 0.6, x, y), ...pol(a + (b - a) * 0.86, q * (1 - 0.1 * (k % 2)), x, y)); } };
    c.save(); c.translate(0.01, 0.018); c.beginPath(); haar(c); strich(c, 0.026, "rgba(140,148,226,.8)"); c.restore(); c.beginPath(); haar(c); strich(c, 0.022, "#fff");
  }
  for (const [a, r] of st) if (r > 1.1) shape(c, ell(...pol(a, 0.885, 0, CY), 0.05, 0.026, a), "#b5763c", INK, 0.016);
  c.restore();
  if (o.puste) for (const a of [-0.78, -0.5, -0.2, 0.0]) { const p = pol(a, 0.98, 0, CY); c.beginPath(); c.moveTo(...pol(a, 0.7, 0, CY)); c.lineTo(...p); strich(c, 0.075, INK); shape(c, ell(...p, 0.05), "#b5763c", INK, 0.035); }
}
function loewenzahn(c, t) {
  const kranz = (n, r, w, off, f, lin2) => { for (let i = 0; i < n; i++) { const a = off + i / n * TAU, l = r * (1 + 0.035 * Math.sin(i * 5.3 + 1) + 0.014 * Math.sin(t * 5 + i)); const p = c => { c.moveTo(...pol(a - 0.05, 0.3, 0, CY)); c.lineTo(...pol(a - w, l * 0.8, 0, CY)); c.lineTo(...pol(a - w * 0.86, l * 0.98, 0, CY)); c.lineTo(...pol(a - w * 0.4, l * 0.93, 0, CY)); c.lineTo(...pol(a, l, 0, CY)); c.lineTo(...pol(a + w * 0.4, l * 0.93, 0, CY)); c.lineTo(...pol(a + w * 0.86, l * 0.98, 0, CY)); c.lineTo(...pol(a + w, l * 0.8, 0, CY)); c.closePath(); }; if (f) shape(c, p, f, INK, lin2); else { c.beginPath(); p(c); strich(c, WEISS + 0.05, "#fff"); } } };
  kranz(22, 1.42, 0.16, 0, null); kranz(22, 1.42, 0.16, 0, "#ff9d14", 0.07); kranz(20, 1.24, 0.17, 0.12, "#ffc01f", 0.05); kranz(18, 1.05, 0.18, 0.05, "#ffe04a", 0.045);
}
/** Angriff: fünf einzelne Schirmchen als Speerfrisur, vom Anlauf nach hinten geweht */
function speere(c, t) {
  const P = [[-1.12, -1.98, 0.98], [-1.68, -2.4, 1.0], [-2.2, -2.78, 1.0], [-2.7, -3.12, 0.96], [-3.2, -3.46, 0.9]].map(([w, r, l], i) => { const f = pol(w, 0.84, 0, 0.08), a = r + Math.sin(t * 11 + i * 1.8) * 0.04; return [f, pol(a + 0.12, l * 0.62, ...f), a, l]; });
  const feder = ([f, k, a]) => c => { const q = (u, v) => [k[0] + Math.cos(a) * u - Math.sin(a) * v, k[1] + Math.sin(a) * u + Math.cos(a) * v]; c.moveTo(...q(-0.12, 0)); c.quadraticCurveTo(...q(0.02, -0.24), ...q(0.36, -0.22)); c.lineTo(...q(0.36, -0.1)); c.lineTo(...q(0.78, 0)); c.lineTo(...q(0.36, 0.1)); c.lineTo(...q(0.36, 0.22)); c.quadraticCurveTo(...q(0.02, 0.24), ...q(-0.12, 0)); c.closePath(); };
  const stiel = ([f, k]) => c => { c.moveTo(...f); c.lineTo(...k); };
  c.beginPath(); for (const p of P) { feder(p)(c); stiel(p)(c); } strich(c, WEISS, "#fff");
  for (const p of P) {
    c.beginPath(); stiel(p)(c); strich(c, 0.17, INK); strich(c, 0.075, "#fff");
    shape(c, feder(p), lin(c, -1.7, 0.6, [[0, "#fff"], [1, "#d9daf9"]]), INK, L * 0.85);
    const [, k, a] = p; c.beginPath(); for (const v of [-0.12, 0, 0.12]) { c.moveTo(...pol(a, 0, ...k)); c.lineTo(k[0] + Math.cos(a) * (v ? 0.3 : 0.55) - Math.sin(a) * v, k[1] + Math.sin(a) * (v ? 0.3 : 0.55) + Math.cos(a) * v); } strich(c, 0.032, "#9aa1e6");
  }
  return () => { for (const [i, p] of P.entries()) shape(c, ell(...pol([-1.12, -1.68, -2.2, -2.7, -3.2][i], 0.86, 0, 0.08), 0.12, 0.075, p[2]), "#b5763c", INK, 0.05); };
}
/** gezackte Löwenzahnblätter als Kragen */
function blaetter(c, m, t, weiss) {
  const h = m === "sad" ? 0.3 : m === "happy" ? -0.22 : m === "angry" ? -0.34 : 0;
  for (const s of [-1, 1]) { c.save(); c.translate(0, m === "sad" ? 0.92 : 0.86); c.scale(s, 1); c.rotate(h + Math.sin(t * 2 + s) * 0.02);
    const p = c => { c.moveTo(-0.12, 0.02); [[0.24, -0.12], [0.3, -0.32], [0.5, -0.1], [0.66, -0.3], [0.8, -0.06], [0.98, -0.2], [1.2, 0.12], [0.96, 0.12], [0.86, 0.3], [0.68, 0.16], [0.52, 0.36], [0.38, 0.16], [0.14, 0.32], [-0.12, 0.2]].forEach(q => c.lineTo(...q)); c.closePath(); };
    if (weiss) { c.beginPath(); p(c); strich(c, WEISS, "#fff"); }
    else { shape(c, p, lin(c, -0.3, 0.34, [[0, BLATT[0]], [1, BLATT[1]]]), INK, L * 0.85); c.beginPath(); c.moveTo(0, 0.09); c.quadraticCurveTo(0.6, -0.02, 1.0, 0.07); strich(c, 0.045, "#c6f59a"); }
    c.restore(); }
}
const FXX = 0.1;
function auge(c, x, y, m, o, s) {
  const rx = 0.2, ry = m === "sad" ? 0.27 : 0.26, e = ell(x, y, rx, ry), a = o.look ?? 0;
  if (m === "happy" || o.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.1, 0.19, Math.PI * 1.06, Math.PI * 1.94); else { c.moveTo(x - 0.16, y); c.lineTo(x + 0.16, y); } strich(c, 0.1, INK); return; }
  shape(c, e, "#fff", INK, 0.06);
  inside(c, e, () => {
    const pr = m === "angry" ? 0.1 : m === "sad" ? 0.165 : 0.155, px = x + (m === "sad" ? 0.03 : Math.cos(a) * 0.055), py = y + (m === "sad" ? -0.1 : o.puste ? -0.09 : Math.sin(a) * 0.07 + 0.02);
    shape(c, ell(px, py, pr, pr * 1.16), "#2f7d5a", null); shape(c, ell(px, py, pr * 0.72, pr * 0.86), INK, null);
    shape(c, ell(px - pr * 0.36, py - pr * 0.46, pr * 0.38), "#fff", null); shape(c, ell(px + pr * 0.4, py + pr * 0.44, pr * 0.2), "#fff", null);
    if (m === "sad") shape(c, ell(x, y + 0.27, 0.22, 0.08), "rgba(130,215,255,.95)", null);
    if (m === "angry") { c.fillStyle = "#93c873"; c.beginPath(); c.moveTo(x - s * 0.3, y + 0.03); c.lineTo(x + s * 0.3, y - 0.2); c.lineTo(x + s * 0.3, y - 0.4); c.lineTo(x - s * 0.3, y - 0.4); c.fill(); c.beginPath(); c.moveTo(x - s * 0.3, y + 0.03); c.lineTo(x + s * 0.3, y - 0.2); strich(c, 0.09, INK); }
  });
  shape(c, e, null, INK, 0.06);
  if (m !== "angry") for (const [b, l] of [[-0.75, 1.45], [-0.35, 1.5]]) { const q = s > 0 ? b : Math.PI - b; c.beginPath(); c.moveTo(x + Math.cos(q) * rx, y + Math.sin(q) * ry); c.lineTo(x + Math.cos(q) * rx * l, y + Math.sin(q) * ry * l * 0.98); strich(c, 0.055, INK); }
}
function gesicht(c, m, o, t) {
  const sad = m === "sad", kr = sad ? 0.94 : m === "angry" ? 0.86 : 0.77, ky = sad ? 0.06 : 0.1, k = ell(0, ky, kr, kr * 0.98);
  if (sad) { c.beginPath(); k(c); strich(c, WEISS, "#fff"); }
  shape(c, k, lin(c, ky - kr, ky + kr, [[0, HAUT[0]], [0.5, HAUT[1]], [1, HAUT[2]]]), INK, L);
  inside(c, k, () => {
    shape(c, ell(FXX + 0.05, ky + kr * 0.98, kr * 0.72, 0.18), "rgba(250,255,210,.5)", null);
    c.beginPath(); c.arc(0, ky, kr * 0.8, -2.7, -2.1); strich(c, 0.075, "rgba(255,255,255,.8)");
    if (sad) for (const [x, y] of [[-0.42, -0.56], [-0.2, -0.7], [-0.14, -0.52], [0.36, -0.66], [0.56, -0.48], [0.3, -0.48], [-0.6, -0.34]]) { shape(c, ell(x, y, 0.045, 0.036), "#7fb562", null); shape(c, ell(x, y + 0.012, 0.025, 0.018), "#4f8a48", null); }
    for (const s of [-1, 1]) shape(c, ell(FXX + s * 0.47, 0.32, 0.14, 0.1), m === "angry" ? "rgba(255,90,70,.8)" : "rgba(255,120,150,.72)", null);
    for (const [x, y] of [[-0.42, 0.2], [-0.33, 0.24], [0.52, 0.24], [0.62, 0.2]]) if (!sad) shape(c, ell(x + 0.02, y, 0.02), "#7ba858", null);
  });
  for (const s of [-1, 1]) auge(c, FXX + s * 0.29, sad ? 0.1 : 0.06, m, o, s);
  if (m !== "happy") { c.beginPath(); for (const s of [-1, 1]) { const x = FXX + s * 0.3; if (m === "angry") { c.moveTo(x - s * 0.18, -0.16); c.lineTo(x + s * 0.2, -0.33); } else if (sad) { c.moveTo(x - s * 0.13, -0.33); c.quadraticCurveTo(x + s * 0.04, -0.33, x + s * 0.18, -0.22); } else { c.moveTo(x - s * 0.13, -0.32); c.quadraticCurveTo(x, -0.4, x + s * 0.14, -0.32); } } strich(c, m === "angry" ? 0.11 : 0.07, "#3f7d3c"); }
  const x = FXX + 0.03, y = 0.5;
  if (o.puste) {   // Mund vorn am Rand, Backen prall
    for (const [bx, by, r] of [[0.02, 0.45, 0.3], [0.72, 0.5, 0.22]]) { shape(c, ell(bx, by, r, r * 0.92), lin(c, by - r, by + r, [[0, HAUT[0]], [1, HAUT[1]]]), INK, L * 0.9); shape(c, ell(bx, by + 0.03, r * 0.6, r * 0.48), "rgba(255,110,140,.75)", null); shape(c, ell(bx - r * 0.35, by - r * 0.5, r * 0.22, r * 0.13, -0.5), "rgba(255,255,255,.85)", null); }
    shape(c, ell(0.47, 0.46, 0.17, 0.18), "#ff8fa6", INK, L * 0.85); shape(c, ell(0.5, 0.45, 0.075, 0.085), "#5a1730", null); return;
  }
  shape(c, ell(x, 0.31, 0.055, 0.04), "#ff9fb0", INK, 0.04);
  if (m === "happy") {
    const p = c => { c.moveTo(x - 0.32, y - 0.08); c.quadraticCurveTo(x, y + 0.02, x + 0.32, y - 0.08); c.bezierCurveTo(x + 0.3, y + 0.38, x - 0.3, y + 0.38, x - 0.32, y - 0.08); c.closePath(); };
    shape(c, p, "#8a1f3a", null); inside(c, p, () => shape(c, ell(x, y + 0.28, 0.2, 0.14), "#ff7a92", null)); shape(c, p, null, INK, L * 0.9);
  } else if (sad) { c.beginPath(); c.moveTo(x - 0.17, y + 0.12); c.bezierCurveTo(x - 0.1, y - 0.04, x - 0.02, y + 0.1, x + 0.04, y + 0.04); c.bezierCurveTo(x + 0.1, y - 0.02, x + 0.16, y + 0.03, x + 0.19, y + 0.13); strich(c, L * 0.95, INK); }
  else if (m === "angry") { const p = c => { c.moveTo(x - 0.24, y + 0.14); c.quadraticCurveTo(x - 0.22, y - 0.07, x, y - 0.07); c.quadraticCurveTo(x + 0.24, y - 0.08, x + 0.27, y + 0.12); c.quadraticCurveTo(x, y + 0.2, x - 0.24, y + 0.14); c.closePath(); }; shape(c, p, "#fff", null); inside(c, p, () => { c.beginPath(); for (const d of [-0.11, 0.02, 0.15]) { c.moveTo(x + d, y - 0.2); c.lineTo(x + d, y + 0.3); } c.moveTo(x - 0.4, y + 0.05); c.lineTo(x + 0.4, y + 0.05); strich(c, 0.035, INK); }); shape(c, p, null, INK, L * 0.85); }
  else { c.beginPath(); c.moveTo(x - 0.2, y - 0.04); c.quadraticCurveTo(x + 0.02, y + 0.16, x + 0.22, y - 0.06); strich(c, L, INK); }
}
function figur(c, m, o) {
  const t = o.t || 0; c.lineJoin = c.lineCap = "round";
  let koerner = null; blaetter(c, m, t, true);
  if (m === "angry" && !o.puste) {
    koerner = speere(c, t); c.beginPath(); ell(0, 0.08, 0.86)(c); strich(c, WEISS, "#fff"); blaetter(c, m, t);
  } else if (m === "happy") { loewenzahn(c, t); blaetter(c, m, t); }
  else if (m === "sad") {
    blaetter(c, m, t);
    // das letzte Härchen, neigt sich fragend zu ihr herunter
    const w = Math.sin(t * 2) * 0.03, h = c => { c.moveTo(0.06, -0.84); c.bezierCurveTo(0.02, -1.4, 0.3, -1.66, 0.62 + w, -1.42); }, f = flaum(0.62 + w, -1.42, 0.95, 0.46, 0.95, 5);
    c.beginPath(); h(c); strich(c, 0.24, "#fff"); c.beginPath(); f(c); strich(c, WEISS, "#fff"); c.beginPath(); h(c); strich(c, 0.09, INK); shape(c, f, MILCH, INK, 0.07); c.beginPath(); strahlen(0.62 + w, -1.42, 0.95, 0.46, 0.95, 5)(c); strich(c, 0.03, FLIEDER);
    same(c, -1.2, -0.62 + w, -1.9, 0.8); same(c, -1.28, 0.5 - w, -1.2, 0.62);
  } else { kugel(c, m, o, t); blaetter(c, m, t); }
  gesicht(c, m, o, t); koerner?.();
  if (m === "sad") { shape(c, ell(0.06, -0.86, 0.09, 0.05), "#7fb562", INK, 0.05); const q = c => { c.moveTo(-0.34, 0.34); c.bezierCurveTo(-0.22, 0.52, -0.22, 0.66, -0.35, 0.67); c.bezierCurveTo(-0.48, 0.66, -0.46, 0.52, -0.34, 0.34); }; shape(c, q, "#9fe6ff", INK, 0.05); }
  if (!m && !o.puste) same(c, 1.2, -1.32 + Math.sin(t * 2) * 0.04, -0.9, 0.62);
}
let deck = 1;
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                              // eigene Silhouette statt der runden Grundform
  face: {
    eye: "shades", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; const q = { ...o, look: o.look === undefined ? 0 : dir > 0 ? o.look : Math.PI - o.look }; at(c, x, y, 0, r * dir, () => figur(c, P.mood, q), r); },
    mouth() {},
  },
};

// ---------- Super ----------
const pusteblume = (c, x, y, h, g, neig = 0) => {
  const kx = x + neig, ky = y - h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * 0.6, kx, ky); strich(c, 9 * g, "#1c4a55");
  glow(c, kx, ky, 78 * g, "190,205,255", 0.45); c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, [p, q] = pol(a, 46 * g, kx, ky); c.moveTo(kx, ky); c.lineTo(p, q); for (const d of [-0.6, 0, 0.6]) { c.moveTo(p, q); c.lineTo(...pol(a + d, 15 * g, p, q)); } } strich(c, 2.6 * g, "rgba(214,222,255,.85)"); shape(c, ell(kx, ky, 9 * g), "#7d9b8c", null);
};
/** Pusteblumenwiese bei Nacht */
function nacht(c, t) {
  c.fillStyle = lin(c, -290, FT, [[0, "#0d1850"], [0.5, "#27388f"], [0.85, "#5b62c4"], [1, "#8d86dc"]]); c.fillRect(-400, -400, K.W + 800, FT + 400);
  for (let i = 0; i < 70; i++) { const [a, b] = streu(i + 1), g = 1.4 + (i % 5) * 0.7; c.fillStyle = `rgba(255,250,225,${0.45 + 0.4 * Math.sin(t * 1.5 + i)})`; c.beginPath(); c.arc(-60 + a * 1900, -270 + b * 420, g, 0, TAU); c.fill(); }
  glow(c, 1440, -90, 330, "255,240,190", 0.6); shape(c, ell(1440, -90, 88), "#fff3c4", null); for (const [x, y, r] of [[1412, -118, 18], [1466, -70, 24], [1420, -52, 11]]) shape(c, ell(x, y, r), "#f3dc9c", null);
  shape(c, c => { c.moveTo(-400, 200); c.bezierCurveTo(-60, 60, 300, 130, 560, 210); c.bezierCurveTo(840, 280, 1050, 130, 1330, 150); c.bezierCurveTo(1600, 170, 1800, 90, 2200, 210); c.lineTo(2200, 340); c.lineTo(-400, 340); }, "#3a4aa6", null);
  shape(c, c => { c.moveTo(-400, 270); c.bezierCurveTo(0, 190, 400, 230, 760, 280); c.bezierCurveTo(1100, 310, 1500, 200, 2200, 270); c.lineTo(2200, 340); c.lineTo(-400, 340); }, "#28508f", null);
  for (const [x, h, g, n] of [[60, 250, 1.15, -14], [190, 170, 0.8, 10], [330, 120, 0.6, 8], [1700, 260, 1.15, 12], [1580, 176, 0.85, -12], [1460, 118, 0.6, 6], [480, 84, 0.42, -4], [1330, 80, 0.4, 4]]) pusteblume(c, x, 334, h, g, n + Math.sin(t * 1.3 + x) * 5);
  for (let i = 0; i < 100; i++) { const x = -60 + i * 20, h = 14 + streu(i)[0] * 26; shape(c, poly([[x - 8, 336], [x + (streu(i)[1] - 0.5) * 18, 332 - h], [x + 8, 336]]), i % 3 ? "#1d5f5c" : "#2b7f68", null); }
  for (let i = 0; i < 12; i++) { const [a, b] = streu(i + 20), x = a * 1763 + Math.sin(t + i) * 14, y = 90 + b * 220; glow(c, x, y, 20, "255,240,140", 0.7); shape(c, ell(x, y, 3.4), "#fffbd0", null); }
}
/** Riesenschirmchen, 0,0 = Ballmitte, r = Ballradius: langer Stiel, feine Speichen mit Nacht dazwischen, oben eine flauschige Haube */
const HUB = -196, KR = 214;
function riesenschirm(c, t, r) {
  const B = 1.3, n = 11, py = 0.86, q = (a, l) => [Math.sin(a) * l, HUB - Math.cos(a) * l * py], au = k => -B + 2 * B * k / n;
  const innen = a => KR * (0.94 - 0.36 * Math.cos(a / B * Math.PI / 2) ** 0.8);
  const haube = c => {
    c.moveTo(...q(-B, KR)); for (let k = 0; k < n; k++) c.quadraticCurveTo(...q((au(k) + au(k + 1)) / 2, KR * 1.17), ...q(au(k + 1), KR));
    c.quadraticCurveTo(...q(B * 1.1, KR * 0.98), ...q(B, KR * 0.9)); for (let k = n; k > 0; k--) c.quadraticCurveTo(...q((au(k) + au(k - 1)) / 2, innen((au(k) + au(k - 1)) / 2) * 1.09), ...q(au(k - 1), innen(au(k - 1)) * 0.97)); c.quadraticCurveTo(...q(-B * 1.1, KR * 0.98), ...q(-B, KR)); c.closePath();
  };
  const speichen = c => { for (let k = 0; k <= 16; k++) { const a = (-B + 2 * B * k / 16) * 0.96; c.moveTo(0, HUB); c.quadraticCurveTo(...q(a * 0.62, KR * 0.5), ...q(a, innen(a) * 1.08)); } };
  glow(c, 0, HUB - 90, 250, "205,215,255", 0.5);
  c.beginPath(); speichen(c); strich(c, 11, "rgba(16,24,84,.75)"); strich(c, 4.5, "#fff");
  c.beginPath(); haube(c); strich(c, 26, "#fff"); strich(c, 13, INK);
  shape(c, haube, lin(c, HUB - KR, HUB - 30, [[0, "#ffffff"], [0.45, "#f3f4ff"], [1, "#b3b9f2"]]), null);
  inside(c, haube, () => { c.beginPath(); for (let k = 0; k <= 44; k++) { const a = -B + 2 * B * k / 44; c.moveTo(...q(a, KR * 0.5)); c.lineTo(...q(a, KR * (k % 2 ? 0.9 : 1.02))); } strich(c, 3, "#bcc1f3"); });
  c.beginPath(); c.moveTo(0, HUB); c.lineTo(0, -r - 20); strich(c, 20, INK); strich(c, 9, "#e6f7b8");
  shape(c, ell(0, HUB, 14), "#e6f7b8", INK, 6);
}
const korn = (c, r) => { shape(c, c => { c.moveTo(0, -r - 52); c.bezierCurveTo(24, -r - 34, 24, -r + 2, 0, -r + 12); c.bezierCurveTo(-24, -r + 2, -24, -r - 34, 0, -r - 52); }, linX(c, -20, 20, [[0, "#e0a052"], [1, "#9a5d2c"]]), INK, 6.5); c.beginPath(); c.moveTo(-6, -r - 32); c.lineTo(-7, -r - 10); strich(c, 5, "rgba(255,240,200,.8)"); };
/** Ameise als Fluggast: erst alles weiß unterlegt (Sticker-Rand), dann farbig. 0,0 = Sitzfläche */
function ameise(c, t) {
  const b = "#e4572e", h = "#ff8a5c", winkt = Math.sin(t * 6) * 5;
  const glied = [c => { c.moveTo(-8, -20); c.lineTo(-24, 2); c.lineTo(-34, 0); }, c => { c.moveTo(12, -18); c.lineTo(20, 10); c.lineTo(31, 9); }, c => { c.moveTo(-4, -42); c.lineTo(-26, -50); c.lineTo(-38, -72 + winkt); }, c => { c.moveTo(12, -40); c.lineTo(46, -34); }];
  const fuehler = [c => { c.moveTo(-6, -92); c.quadraticCurveTo(-10, -112, -24, -116); }, c => { c.moveTo(14, -92); c.quadraticCurveTo(20, -112, 34, -114); }];
  const koffer = box(30, -30, 54, 40, 8), griff = c => { c.moveTo(46, -30); c.arc(57, -30, 11, Math.PI, 0); }, rumpf = [ell(4, -20, 24, 18), ell(4, -42, 14, 14), ell(4, -72, 29, 25)];
  c.beginPath(); for (const g of [...glied, ...fuehler, griff]) g(c); strich(c, 25, "#fff");
  c.beginPath(); for (const g of rumpf) { g(c); c.closePath(); } koffer(c); strich(c, 20, "#fff");
  c.beginPath(); for (const g of glied) g(c); strich(c, 14, INK); strich(c, 6.5, b);
  c.beginPath(); for (const g of fuehler) g(c); strich(c, 6, INK); for (const [x, y] of [[-24, -116], [34, -114]]) shape(c, ell(x, y, 5.5), h, INK, 4);
  for (const g of rumpf) shape(c, g, lin(c, -96, 0, [[0, h], [0.5, b], [1, "#c23c20"]]), INK, 5.5);
  c.beginPath(); c.moveTo(-24, -76); c.lineTo(32, -76); strich(c, 11, "#5a3423");
  for (const x of [-8, 17]) { shape(c, ell(x, -75, 14), "#fff", INK, 9); c.beginPath(); c.arc(x, -75, 13.5, 0, TAU); strich(c, 4, "#ffd23f"); shape(c, ell(x + 1, -73, 6), INK, null); shape(c, ell(x + 3, -76, 2.2), "#fff", null); }
  c.beginPath(); c.arc(5, -60, 8, 0.25, 2.9); strich(c, 4.5, INK);
  c.beginPath(); griff(c); strich(c, 6, INK); shape(c, koffer, "#ffd23f", INK, 5.5); for (const x of [39, 68]) { c.fillStyle = "#e0413a"; c.fillRect(x, -27, 7, 34); } shape(c, koffer, null, INK, 5.5);
}
/** Pusten: weicher Hauch und Windkringel vom Mund (x, y) in Richtung a. l = Länge, k = Kraft 0..1, B = [Versatz, Länge, Seite, Kringelradius] */
function wind(c, x, y, a, l, k, B, t, s = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(1, s);
  for (let i = 0; i < 12; i++) { const u = i / 11; glow(c, 24 + u * l * 0.86, Math.sin(u * 6) * 5, 30 + u * 86 * k, "215,242,255", (0.62 - 0.4 * u) * (0.5 + 0.5 * k)); }
  for (const [v, m, z, kr] of B) {
    const P = [], e = l * m + Math.sin(t * 6 + v * 5) * 5, br = u => (14 + 96 * k * (u / l) ** 1.1) * v;
    for (let i = 0; i <= 26; i++) { const u = 30 + (e - 30) * i / 26; P.push([u, br(u) + Math.sin(i / 26 * TAU) * 9 * z * k]); }
    const y0 = br(e); for (let w = 0.2; w <= 5.4; w += 0.2) { const g = kr * (1 - w * 0.115); P.push([e + Math.sin(w) * g, y0 + z * (kr - Math.cos(w) * g)]); }
    const n = P.length, zug = (d, col) => { for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(...P[i - 1]); c.lineTo(...P[i]); strich(c, d + (6 + 12 * k) * Math.sin(Math.PI * (0.16 + 0.76 * i / n)), col); } };
    zug(9, "rgba(40,60,150,.55)"); zug(0, "#fff");
  }
  c.restore();
}
/** Wo ein Schirmchen landet, wächst eine kleine Pusteblume mit Gesicht */
function kind(c, x, y, g, t, wach = true) {
  const w = Math.sin(t * 2 + x) * 4; K.schatten(c, x, 34 * g, 0.3, y + 2);
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 6, y - 34 * g, x + w, y - 62 * g); strich(c, 15 * g, INK); strich(c, 6 * g, "#8fdc62");
  for (const s of [-1, 1]) shape(c, poly([[x, y + 2], [x + s * 16 * g, y - 20 * g], [x + s * 24 * g, y - 10 * g], [x + s * 42 * g, y - 16 * g], [x + s * 36 * g, y + 2]]), BLATT[0], INK, 5 * g);
  at(c, x + w, y - 84 * g, w * 0.02, 34 * g, () => {
    const f = c => { for (let i = 0; i < 16; i++) flaum(...pol(i / 16 * TAU, 0.72), i / 16 * TAU, 0.46, 0.6, 3)(c); ell(0, 0, 0.9)(c); };
    c.beginPath(); f(c); strich(c, 0.24, INK); c.fillStyle = "#fff"; c.fill(); c.beginPath(); for (let i = 0; i < 16; i++) { c.moveTo(...pol(i / 16 * TAU, 0.7)); c.lineTo(...pol(i / 16 * TAU, 1.05)); } strich(c, 0.05, FLIEDER);
    shape(c, ell(0, 0, 0.68), HAUT[1], INK, 0.12);
    for (const s of [-1, 1]) { shape(c, ell(s * 0.27, -0.06, 0.1, 0.14), INK, null); shape(c, ell(s * 0.27 + 0.03, -0.11, 0.045), "#fff", null); shape(c, ell(s * 0.44, 0.17, 0.11, 0.07), "rgba(255,120,150,.8)", null); }
    shape(c, ell(0, 0.24, 0.1, 0.12), "#8a1f3a", INK, 0.05);
  });
}
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),   // Figuren zeichnet der Aufbau groß
  hinten(c, s) {
    nacht(c, s.t); inside(c, box(-400, FT, 2600, 500, 0), () => { glow(c, M, 600, 620, "255,232,130", 0.42, 0.24); c.fillStyle = "rgba(20,30,110,.3)"; c.fillRect(-400, FT, 2600, 420); });
  },
  vorn(c, s) {
    const t = s.t, h = Math.sin(t * 3) * 6, BX = 868, BY = 376 + h * 0.6, R = 90, KIPP = 0.36 + Math.sin(t * 1.6) * 0.02;
    // ein Weg: über die Gegnerin hinweg ins gegnerische Tor
    const bahn = c => { c.moveTo(1024, 372); c.bezierCurveTo(1190, 372, 1190, 186, 1330, 178); c.bezierCurveTo(1480, 170, 1560, 250, 1592, 392); };
    c.beginPath(); bahn(c); strich(c, 31, INK); at(c, 1601, 428, 1.32, 1, () => shape(c, poly([[-26, -46], [50, 0], [-26, 46]]), "#ffe14d", INK, 9)); c.beginPath(); bahn(c); strich(c, 17, "#ffe14d");
    const X = 330, Y = 440 + h, X2 = 1372, Y2 = 512 - h * 0.5, W1 = -0.5, W2 = 0.36, mund = (x, y, w, u, v) => [x + Math.cos(w) * u - Math.sin(w) * v, y + Math.sin(w) * u + Math.cos(w) * v];
    for (const [x, y, w] of [[X, 60, 92], [X2, 30, 76]]) { K.schatten(c, x, w, 0.34, 676); for (const [k, l] of [[-54, 0.7], [0, 1], [54, 0.7]]) { c.beginPath(); c.moveTo(x + k, 654); c.lineTo(x + k, 654 - l * y); strich(c, 9, "rgba(255,255,255,.7)"); } }
    kind(c, 610, 690, 0.95, t); kind(c, 1130, 700, 0.8, t + 1);
    // Flora pustet kräftig, die Gegnerin bringt gerade nur ein Lüftchen zustande
    const [ax, ay] = mund(X, Y, W1, 74, 54);
    wind(c, ax, ay, -0.42, 520, 1, [[-0.75, 0.9, -1, 34], [0.05, 0.6, 1, 24], [0.78, 0.74, 1, 30]], t);
    // Ball am Schirm: der Schirm eilt voraus, der Ball hängt nach
    glow(c, BX, BY, 235, "255,240,170", 0.95);
    at(c, BX, BY, KIPP, 1, () => { riesenschirm(c, t, R); at(c, -12, HUB - KR * 0.92, -0.3, 0.92, () => ameise(c, t)); K.drawBall(c, "klassik", 0, 0, R, 0.2, 1, null, { t }); korn(c, R); });
    K.drawWornShoe(c, undefined, X + 34, Y + 176, 46, 1, "#ff6b1a", 0.25, t); K.drawWornShoe(c, undefined, X2 - 10, Y2 + 116, 40, -1, "#22d3ee", -0.2, t);
    at(c, X, Y, W1, 1, () => K.drawHead(c, "idee", 0, 0, 120, { dir: 1, mood: "", puste: true, look: -0.3, t }));
    at(c, X2, Y2, W2, 1, () => {
      K.drawHead(c, "nala", 0, 0, 100, { dir: -1, mood: "", look: Math.PI * 1.1, t });
      for (const [x, y, r] of [[6, 48, 36], [-72, 50, 25]]) { shape(c, ell(x, y, r, r * 0.92), lin(c, y - r, y + r, [[0, "#b27250"], [1, "#8a5232"]]), INK, 7); shape(c, ell(x, y + 4, r * 0.6, r * 0.46), "rgba(255,110,120,.6)", null); shape(c, ell(x - r * 0.3, y - r * 0.5, r * 0.22, r * 0.13, -0.5), "rgba(255,255,255,.6)", null); }
      shape(c, ell(-44, 47, 18, 19), "#e0787e", INK, 7); shape(c, ell(-47, 46, 8, 9), "#4a1224", null);
    });
    const [bx, by] = mund(X2, Y2, W2, -64, 45); wind(c, bx, by, Math.PI + 0.42, 180, 0.3, [[-0.5, 0.95, -1, 19], [0.9, 0.66, 1, 15]], t);
    // Floras eigene Schirmchen fliegen mit
    for (const [x, y, a, g] of [[520, 214, -0.9, 66], [626, 70, -0.5, 54], [410, 120, -1.3, 44]]) at(c, x, y + Math.sin(t * 2 + x) * 8, 0, g, () => same(c, 0, 0, a, 1.1, true));
  },
};
export default { name: "Flora Pusteblume", satz: "Bitte nicht niesen, sonst ist die Frisur weg.", char: { skin: "#c5ec95", hair: "#3f7d3c", acc: "#ffe14d" }, stil, superName: "Schirmchenflug", superSatz: "Der Ball schwebt am Schirmchen. Jeder Sprung pustet ihn weiter, von beiden Seiten.", superFarbe: "#ffe14d", superbild };
