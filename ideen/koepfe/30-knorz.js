// Knorz: Baumgesicht, dessen Krone die Laune zeigt (vier Jahreszeiten). Super: Der Ball reift im Baum, wer zuerst rüttelt, bekommt ihn.
import * as K from "../kit.js";
import { ARENAS } from "/js/content/config.js";
import { TEILE } from "/js/ui/render/render.js";
const { INK, G, M, FT, W, TAU, at, box, ell, glow, inside, lin, linX, poly, rng, shape, star, streu, strich } = K;
const L = 0.085, WEISS = 0.24, PI = Math.PI;                                          // Kontur, Sticker-Rand (Radius = 1)
const RINDE = ["#d99a5e", "#a9683a", "#74412a"], FURCHE = "#5a2f22", HOLZ = "#efc48a";
const GRUEN = ["#1f7a3c", "#34a348", "#5fca4b", "#a4e85c"], HERBST = ["#a82a1c", "#df4a1e", "#ff7d1f", "#ffb52e"], ROSA = ["#e0559a", "#ff8ec0", "#ffb8d9", "#ffe3f0"];

// ---------- Blätter ----------
const blatt = (l, b) => c => { c.moveTo(0, 0); c.bezierCurveTo(l * 0.2, -b * 1.15, l * 0.72, -b, l, 0); c.bezierCurveTo(l * 0.72, b, l * 0.2, b * 1.15, 0, 0); c.closePath(); };

const bluete = (r, o = 0) => c => { for (let k = 0; k <= 5; k++) { const a = o + k / 5 * TAU, d = PI / 5; if (!k) { c.moveTo(Math.cos(a - d) * r * 0.45, Math.sin(a - d) * r * 0.45); } if (k < 5) c.bezierCurveTo(Math.cos(a - d * 0.95) * r * 1.25, Math.sin(a - d * 0.95) * r * 1.25, Math.cos(a + d * 0.95) * r * 1.25, Math.sin(a + d * 0.95) * r * 1.25, Math.cos(a + d) * r * 0.45, Math.sin(a + d) * r * 0.45); } c.closePath(); };
/** Laubhaufen: Ringe aus Blättern, außen dunkel und zuerst; liefert [x, y, Winkel, Größe, Ton] */
function haufen(cx, cy, rx, ry, unten, n, seed, wind = 0) {
  const z = rng(seed), B = [];
  for (const [ring, r] of [1, 0.74, 0.46, 0.16].entries()) { const m = Math.max(3, Math.round(n * (r + 0.06))); for (let i = 0; i < m; i++) { const a = (i + z(-0.18, 0.18) + ring * 0.5) / m * TAU, sy = Math.sin(a) > 0 ? unten : 1, x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r * sy, h = -y / ry * 0.55 - x / rx * 0.18; let w = Math.atan2(Math.sin(a) * sy * 0.8 + 0.12, Math.cos(a)); if (wind) w = PI + 0.25 * Math.sin(a) + z(-0.22, 0.22); B.push([cx + x, cy + y, w + z(-0.2, 0.2), z(0.88, 1.14), K.clamp(Math.round(0.35 + ring * 0.72 + h * 1.5 + z(-0.45, 0.45)), 0, 3)]); } }
  return B;
}
function laub(c, B, form, toene, g, lw, dunkel, ader = true) {
  for (const [x, y, w, s, k] of B) at(c, x, y, w, s, () => { shape(c, form, toene[k], dunkel, lw); if (ader) { c.beginPath(); c.moveTo(g * 0.12, 0); c.lineTo(g * 0.78, 0); strich(c, lw * 0.75, k > 1 ? "rgba(255,255,255,.45)" : "rgba(255,255,255,.22)"); } });
}
/** Große Herbstblätter: Schattenhälfte, Mittelrippe, Seitenadern */
function riesen(c, B) {
  const f = blatt(0.88, 0.27);
  for (const [x, y, w, s, k] of B) at(c, x, y, w, s, () => {
    shape(c, f, HERBST[k], INK, 0.055);
    inside(c, f, () => { shape(c, c => { c.moveTo(0, 0); c.lineTo(0.9, 0); c.lineTo(0.9, -0.4); c.lineTo(0, -0.4); c.closePath(); }, "rgba(255,240,170,.24)", null); c.beginPath(); c.moveTo(0.06, 0); c.lineTo(0.8, 0); for (const u of [0.22, 0.42, 0.6]) { c.moveTo(u + 0.13, -0.15); c.lineTo(u, 0); c.lineTo(u + 0.13, 0.15); } strich(c, 0.034, k > 2 ? "#c4501a" : "#7d1d14"); });
    shape(c, f, null, INK, 0.055);
  });
}
const umriss = (c, B, form, w, col) => { for (const [x, y, a, s] of B) at(c, x, y, a, s, () => { c.beginPath(); form(c); strich(c, w / s, col); }); };

// ---------- Kronen (Radius 1) ----------
/** Herbststurm: wenige große Blätter, alle vom Wind nach hinten oben gekämmt; die ersten sechs liegen hinter dem Kopf */
const STURM = [[-0.62, -0.58, -0.2, 0.98, 0], [-0.62, -0.86, 0.1, 1.06, 1], [-0.5, -1.06, 0.42, 1.12, 2], [-0.2, -1.12, 0.72, 1.12, 1], [0.2, -1.1, 0.92, 1.1, 2], [0.62, -0.96, 1.02, 1.02, 1],
  [-0.2, -0.96, 0.34, 1.05, 1], [0.32, -0.96, 0.62, 1.08, 3], [0.82, -0.76, 0.8, 1.0, 2], [-0.3, -0.7, 0.04, 1.02, 2], [0.26, -0.72, 0.3, 1.04, 1], [0.76, -0.62, 0.5, 1.0, 3], [1.04, -0.52, 0.6, 0.84, 1]].map(([x, y, a, s, k]) => [x, y, PI + a, s, k]);
const KRONE = { "": [...haufen(0, -1.08, 1.22, 0.62, 0.42, 21, 11), [-0.06, -1.36, -1.9, 1.05, 2], [0.1, -1.2, -0.5, 1.1, 3], [-0.08, -1.12, 2.5, 1.0, 1], [0.0, -1.04, 1.35, 1.12, 3]], happy: haufen(0, -1.06, 1.24, 0.66, 0.5, 12, 23), angry: STURM };
const FORM = { "": blatt(0.44, 0.2), happy: bluete(0.29), angry: blatt(0.88, 0.27) };
const fluegel = (t) => Math.sin(t * 22) * 0.2;
function biene(c, x, y, g, t) {
  at(c, x, y, -0.12, g, () => {
    const F = c => { c.moveTo(0.02, -0.1); c.bezierCurveTo(-0.2, -0.45, -0.02, -0.52, 0.06, -0.12); c.moveTo(0.06, -0.1); c.bezierCurveTo(0.12, -0.5, 0.36, -0.42, 0.1, -0.08); };
    c.beginPath(); ell(0, 0, 0.23, 0.17)(c); F(c); strich(c, 0.2, "#fff"); at(c, 0, 0, fluegel(t) * 0.4, 1, () => shape(c, F, "#dff6ff", INK, 0.05));
    shape(c, ell(0, 0, 0.23, 0.17), "#ffd02e", INK, 0.06); inside(c, ell(0, 0, 0.23, 0.17), () => { c.fillStyle = INK; c.fillRect(-0.13, -0.3, 0.075, 0.6); c.fillRect(-0.0, -0.3, 0.075, 0.6); }); shape(c, ell(0, 0, 0.23, 0.17), null, INK, 0.06); shape(c, ell(0.15, -0.03, 0.025, 0.035), INK, null);
  });
}
const AESTE = ([[[-0.42, -0.5], [-0.62, -1.0], [-1.12, -1.02], [-1.42, -1.5], 0.13], [[-0.85, -1.03], [-1.1, -1.1], [-1.35, -0.96], [-1.56, -0.86], 0.075], [[-0.2, -0.6], [-0.32, -1.1], [-0.5, -1.4], [-0.44, -1.86], 0.12], [[-0.38, -1.3], [-0.6, -1.5], [-0.76, -1.6], [-0.82, -1.86], 0.07], [[0.22, -0.6], [0.24, -1.1], [0.42, -1.3], [0.36, -1.74], 0.11], [[0.46, -0.5], [0.66, -1.0], [1.05, -0.92], [1.36, -1.36], 0.13], [[0.84, -1.0], [1.0, -1.3], [0.9, -1.5], [0.96, -1.7], 0.075], [[0.95, -1.0], [1.2, -1.02], [1.42, -0.95], [1.5, -0.72], 0.06]]).map(([a, b, d, e, l]) => [a, ...[b, d, e].map(([x, y]) => [x * 0.8, y]), l]);   // schmal, damit die Silhouette frei steht
function winter(c, t, weiss) {
  const weg = c => { for (const [a, b, d, e] of AESTE) { c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); } };
  const w = Math.sin(t * 2) * 0.16, B = blatt(0.4, 0.17), lx = 1.2, ly = -0.7;
  if (weiss) { c.beginPath(); weg(c); strich(c, 0.42, "#fff"); at(c, lx, ly, PI / 2 + w, 1, () => { c.beginPath(); B(c); strich(c, WEISS, "#fff"); }); return; }
  for (const [a, b, d, e, l] of AESTE) { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); strich(c, l + 0.14, INK); }
  for (const [a, b, d, e, l] of AESTE) { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); strich(c, l, RINDE[1]); }
  for (const [x, y, l, a] of [[-0.78, -1.12, 0.26, 0.12], [0.82, -1.07, 0.22, -0.18], [-0.44, -1.5, 0.12, 0.8], [0.29, -1.48, 0.1, 0.4]]) at(c, x, y, a, 1, () => { c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, -0.06, l / 2, 0); strich(c, 0.2, INK); strich(c, 0.11, "#f4fbff"); });
  at(c, lx, ly, PI / 2 + w, 1, () => { shape(c, B, "#ff8a2a", INK, 0.07); c.beginPath(); c.moveTo(0.05, 0); c.lineTo(0.3, 0); strich(c, 0.035, "#ffd08a"); });
}
const KOPF = c => { c.moveTo(-0.78, -0.62); c.bezierCurveTo(-0.82, -0.2, -1.08, 0.05, -1.0, 0.44); c.bezierCurveTo(-0.96, 0.7, -1.02, 0.8, -1.2, 0.92); c.bezierCurveTo(-1.34, 1.04, -1.2, 1.18, -1.02, 1.12); c.quadraticCurveTo(-0.84, 1.08, -0.72, 0.98); c.bezierCurveTo(-0.7, 1.1, -0.72, 1.2, -0.62, 1.29); c.bezierCurveTo(-0.48, 1.36, -0.36, 1.26, -0.3, 1.04); c.bezierCurveTo(-0.18, 1.14, -0.14, 1.3, 0.0, 1.36); c.bezierCurveTo(0.18, 1.4, 0.24, 1.24, 0.24, 1.04); c.bezierCurveTo(0.34, 1.12, 0.4, 1.26, 0.54, 1.27); c.bezierCurveTo(0.7, 1.26, 0.7, 1.1, 0.7, 0.97); c.bezierCurveTo(0.84, 1.08, 0.98, 1.14, 1.12, 1.1); c.bezierCurveTo(1.3, 1.04, 1.24, 0.92, 1.12, 0.84); c.bezierCurveTo(1.0, 0.76, 0.98, 0.62, 1.0, 0.42); c.bezierCurveTo(1.06, 0.05, 0.82, -0.2, 0.8, -0.62); c.bezierCurveTo(0.4, -0.86, -0.4, -0.86, -0.78, -0.62); c.closePath(); };
const F = 0.1, NASE = c => { c.moveTo(F - 0.1, 0.1); c.bezierCurveTo(F + 0.12, 0.05, F + 0.38, 0.16, F + 0.72, 0.06); c.bezierCurveTo(F + 0.88, 0.04, F + 0.88, 0.24, F + 0.74, 0.25); c.bezierCurveTo(F + 0.42, 0.34, F + 0.14, 0.46, F - 0.12, 0.38); c.bezierCurveTo(F - 0.24, 0.32, F - 0.22, 0.14, F - 0.1, 0.1); c.closePath(); };
function auge(c, x, y, m, o, s) {
  const g = s < 0 ? 0.27 : 0.25, a = o.look ?? 0, e = ell(x, y, g * 0.95, g * 1.05);
  shape(c, ell(x, y + 0.015, g * 1.38, g * 1.42, s * 0.25), m === "happy" ? "#8d5331" : RINDE[2], null); c.beginPath(); c.ellipse(x, y + 0.01, g * 1.4, g * 1.46, s * 0.25, m === "happy" ? 0.3 : -0.6, m === "happy" ? PI - 0.3 : PI + 0.6); strich(c, 0.04, "rgba(255,215,160,.55)");
  if (m === "happy" || o.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.11, 0.2, PI * 1.04, PI * 1.96); else { c.moveTo(x - 0.18, y); c.lineTo(x + 0.18, y); } strich(c, 0.11, INK); return; }
  shape(c, e, m === "angry" ? "#fff6d8" : "#fff", INK, 0.07);
  inside(c, e, () => {
    const pr = m === "angry" ? 0.115 : 0.175, px = x + Math.cos(a) * 0.055, py = y + (m === "sad" ? 0.06 : Math.sin(a) * 0.07 + 0.01);
    shape(c, ell(px, py, pr, pr * 1.1), { "": "#3f9a3a", sad: "#5b8fc0", angry: "#e0561b" }[m], null); shape(c, ell(px, py, pr * 0.74, pr * 0.82), INK, null); shape(c, ell(px - pr * 0.36, py - pr * 0.42, pr * 0.36), "#fff", null); shape(c, ell(px + pr * 0.4, py + pr * 0.42, pr * 0.18), "#fff", null);
    if (m === "sad") { shape(c, ell(x, y + g * 1.0, g, 0.09), "rgba(150,225,255,.95)", null); shape(c, poly([[x - 0.4, y - 0.5], [x + 0.4, y - 0.5], [x + 0.4, y - 0.1 + s * 0.1], [x - 0.4, y - 0.1 - s * 0.1]]), RINDE[1], INK, 0.07); }
    if (m === "angry") shape(c, poly([[x - 0.4, y - 0.6], [x + 0.4, y - 0.6], [x + 0.4, y - 0.05 - s * 0.17], [x - 0.4, y - 0.05 + s * 0.17]]), RINDE[2], INK, 0.09);
  });
  shape(c, e, null, INK, 0.07);
}
function gesicht(c, m, o, t) {
  const kalt = m === "sad";
  shape(c, KOPF, lin(c, -0.8, 1.3, kalt ? [[0, "#c4a08c"], [0.5, "#92705f"], [1, "#5f4848"]] : [[0, RINDE[0]], [0.5, RINDE[1]], [1, RINDE[2]]]), INK, L);
  inside(c, KOPF, () => {
    shape(c, c => { c.moveTo(-0.62, -0.7); c.bezierCurveTo(-0.72, 0, -0.9, 0.2, -0.82, 0.62); c.lineTo(-0.7, 0.6); c.bezierCurveTo(-0.76, 0.2, -0.52, 0, -0.44, -0.7); c.closePath(); }, "rgba(255,225,170,.4)", null);
    shape(c, c => { c.moveTo(1.2, -0.7); c.lineTo(0.7, -0.7); c.bezierCurveTo(0.72, -0.1, 0.94, 0.1, 0.78, 0.62); c.bezierCurveTo(0.72, 0.8, 0.86, 0.95, 1.2, 1.1); c.closePath(); }, "rgba(70,25,30,.3)", null);
    c.beginPath(); for (const p of [[-0.9, 0.18, -0.96, 0.5, -0.84, 0.8], [-0.7, 0.62, -0.68, 0.8, -0.78, 0.96], [-0.4, 0.86, -0.38, 1.0, -0.46, 1.12], [0.04, 0.96, 0.02, 1.08, 0.06, 1.22], [0.44, 0.86, 0.46, 1.0, 0.52, 1.1], [0.84, 0.5, 0.78, 0.76, 0.9, 0.92], [-0.12, -0.56, -0.06, -0.44, -0.1, -0.3], [0.3, -0.58, 0.26, -0.44, 0.32, -0.34], [0.72, -0.5, 0.74, -0.3, 0.84, -0.12]]) { c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); } strich(c, 0.05, kalt ? "rgba(60,40,50,.65)" : "rgba(80,38,26,.75)");
    if (!kalt) for (const s of [-1, 1]) shape(c, ell(F - 0.06 + s * 0.64, 0.36, 0.15, 0.1), m === "angry" ? "rgba(255,80,40,.6)" : "rgba(255,120,110,.65)", null);
  });
  for (const s of [-1, 1]) auge(c, F + s * 0.35, -0.16, m, o, s);
  // Mund: Riss in der Rinde
  const x = F - 0.04, y = 0.62;
  if (m === "happy") {
    const p = c => { c.moveTo(x - 0.5, y - 0.1); c.quadraticCurveTo(x, y + 0.08, x + 0.5, y - 0.12); c.bezierCurveTo(x + 0.42, y + 0.4, x - 0.36, y + 0.42, x - 0.5, y - 0.1); c.closePath(); };
    shape(c, p, "#5c1626", null); inside(c, p, () => { shape(c, ell(x, y + 0.3, 0.26, 0.15), "#ff7a88", null); shape(c, box(x - 0.13, y - 0.1, 0.17, 0.2, 0.04), HOLZ, INK, 0.045); }); shape(c, p, null, INK, L);
  } else if (kalt) { c.beginPath(); c.moveTo(x - 0.26, y + 0.14); c.bezierCurveTo(x - 0.16, y - 0.06, x - 0.06, y + 0.1, x + 0.02, y + 0.03); c.bezierCurveTo(x + 0.1, y - 0.05, x + 0.2, y, x + 0.27, y + 0.14); strich(c, L * 1.1, INK); }
  else if (m === "angry") {
    // zusammengebissen: schlichte Zahnreihe, trotzig statt böse
    const p = c => { c.moveTo(x - 0.4, y + 0.1); c.bezierCurveTo(x - 0.4, y - 0.1, x - 0.24, y - 0.11, x, y - 0.11); c.bezierCurveTo(x + 0.26, y - 0.11, x + 0.42, y - 0.12, x + 0.42, y + 0.07); c.bezierCurveTo(x + 0.42, y + 0.25, x + 0.24, y + 0.22, x, y + 0.23); c.bezierCurveTo(x - 0.26, y + 0.24, x - 0.4, y + 0.27, x - 0.4, y + 0.1); c.closePath(); };
    shape(c, p, "#fff1cf", null); inside(c, p, () => { c.beginPath(); c.moveTo(x - 0.5, y + 0.07); c.lineTo(x + 0.5, y + 0.05); for (const u of [-0.2, 0.01, 0.22]) { c.moveTo(x + u, y - 0.2); c.lineTo(x + u, y + 0.3); } strich(c, 0.048, INK); }); shape(c, p, null, INK, L);
  } else { c.beginPath(); c.moveTo(x - 0.42, y - 0.06); c.bezierCurveTo(x - 0.24, y + 0.18, x + 0.24, y + 0.18, x + 0.44, y - 0.1); strich(c, L * 1.15, INK); c.beginPath(); c.moveTo(x - 0.48, y - 0.1); c.lineTo(x - 0.34, y - 0.06); c.moveTo(x + 0.4, y - 0.14); c.lineTo(x + 0.5, y - 0.06); strich(c, L * 0.8, INK); }
  // Astnase mit Trieb je Jahreszeit
  shape(c, NASE, lin(c, 0.04, 0.42, kalt ? [[0, "#d0ac96"], [1, "#8a6658"]] : [[0, "#e8ae70"], [1, "#a05f36"]]), INK, L * 0.9); shape(c, ell(F + 0.75, 0.155, 0.055, 0.075), HOLZ, INK, 0.04); c.beginPath(); c.moveTo(F + 0.06, 0.2); c.quadraticCurveTo(F + 0.25, 0.24, F + 0.48, 0.17); strich(c, 0.04, "rgba(90,45,30,.6)");
  if (kalt) { shape(c, c => { c.moveTo(F + 0.02, 0.09); c.bezierCurveTo(F + 0.16, -0.04, F + 0.32, 0.02, F + 0.4, 0.04); c.bezierCurveTo(F + 0.56, -0.05, F + 0.72, -0.02, F + 0.76, 0.06); c.quadraticCurveTo(F + 0.4, 0.2, F + 0.02, 0.09); c.closePath(); }, "#f4fbff", INK, 0.055); shape(c, c => { c.moveTo(F + 0.56, 0.27); c.lineTo(F + 0.7, 0.24); c.lineTo(F + 0.63, 0.56); c.closePath(); }, "#bfeaff", INK, 0.05); }
  else at(c, F + 0.7, 0.07, m === "angry" ? -1.2 : -0.75, 1, () => m === "happy" ? at(c, 0.1, 0, 0, 1, () => { shape(c, bluete(0.15), "#ffd3e6", INK, 0.05); shape(c, ell(0, 0, 0.04), "#ffc93a", null); }) : shape(c, blatt(0.3, 0.12), m ? HERBST[2] : GRUEN[2], INK, 0.055));
  // Brauen
  for (const s of [-1, 1]) { const [by, a] = { "": [-0.5, s * 0.1], happy: [-0.47, s * 0.2], sad: [-0.52, s * 0.44], angry: [-0.4, -s * 0.46] }[m]; at(c, F + s * 0.37, by, a, 1, () => shape(c, c => { c.moveTo(-0.24, 0.07); c.bezierCurveTo(-0.24, -0.1, -0.08, -0.12, 0, -0.07); c.bezierCurveTo(0.1, -0.13, 0.25, -0.08, 0.24, 0.07); c.quadraticCurveTo(0, 0.0, -0.24, 0.07); c.closePath(); }, { "": GRUEN[1], happy: ROSA[1], sad: "#f4fbff", angry: HERBST[1] }[m], INK, 0.05)); }
}
function figur(c, m, o) {
  const t = o.t || 0; c.lineJoin = c.lineCap = "round";
  const kalt = m === "sad", B = KRONE[m], f = FORM[m], hut = c => { c.moveTo(-0.96, -0.42); c.bezierCurveTo(-1.04, -0.84, -0.5, -1.06, -0.1, -1.0); c.bezierCurveTo(0.4, -1.12, 1.02, -0.86, 0.96, -0.44); c.bezierCurveTo(0.86, -0.3, 0.74, -0.52, 0.6, -0.46); c.bezierCurveTo(0.48, -0.3, 0.36, -0.56, 0.18, -0.54); c.bezierCurveTo(0.02, -0.36, -0.1, -0.56, -0.28, -0.54); c.bezierCurveTo(-0.44, -0.3, -0.54, -0.54, -0.7, -0.44); c.bezierCurveTo(-0.82, -0.28, -0.92, -0.3, -0.96, -0.42); c.closePath(); };
  const wind = m === "angry" ? [[-1.12, -0.08, PI - 0.3, 0.8]] : [], blueten = m === "happy" ? [[-1.52, -0.3, 0.4], [-1.32, 0.42, 1.4], [1.42, 0.32, 2.4], [-1.45, -1.76, 0.9]] : [];
  // Sticker-Rand
  c.beginPath(); KOPF(c); strich(c, WEISS, "#fff");
  if (kalt) { winter(c, t, true); c.beginPath(); hut(c); strich(c, WEISS, "#fff"); } else umriss(c, B, f, WEISS, "#fff");
  if (kalt) { winter(c, t); gesicht(c, m, o, t); shape(c, hut, lin(c, -1.05, -0.35, [[0, "#ffffff"], [0.6, "#eaf6ff"], [1, "#b9d8f4"]]), INK, L); c.beginPath(); c.moveTo(-0.66, -0.78); c.quadraticCurveTo(-0.4, -0.92, -0.12, -0.88); strich(c, 0.06, "#fff"); for (const [x, y, g] of [[-1.22, -0.2, 0.075], [1.2, 0.1, 0.06], [-1.2, 0.5, 0.055], [0.7, -1.98, 0.06], [-0.1, -1.5, 0.05]]) shape(c, ell(x, y + Math.sin(t * 2 + x * 5) * 0.03, g), "#fff", null); }
  else {
    umriss(c, B, f, L * 1.9, INK); const kern = m === "angry" ? ell(-0.1, -0.95, 0.66, 0.36) : ell(0, -1.08, 1.08, 0.5), kf = { "": "#155c30", happy: "#c23f80", angry: "#8a1f16" }[m]; if (m !== "angry") shape(c, ell(0, -1.12, 1, m ? 0.5 : 0.7), kf, null);
    if (m === "angry") { const da = B.slice(0, 6), vor = B.slice(6); shape(c, kern, kf, null); riesen(c, da); gesicht(c, m, o, t); shape(c, ell(0.06, -0.86, 0.8, 0.26), kf, null); umriss(c, vor, f, L * 1.7, INK); riesen(c, vor); }
    else { gesicht(c, m, o, t); umriss(c, B, f, L * 1.35, INK); shape(c, kern, kf, null); if (m) laub(c, B, f, ROSA, 0.2, 0.032, "#b8326f", false); else laub(c, B, f, GRUEN, 0.44, 0.032, "#0f4a2a"); }
    if (m === "happy") for (const [x, y] of B) shape(c, ell(x, y, 0.062), "#ffc93a", "#b8326f", 0.02);
  }
  for (const [x, y, a, g] of wind) at(c, x + Math.sin(t * 9 + y) * 0.05, y, a, g, () => { const q = blatt(0.5, 0.2); c.beginPath(); q(c); strich(c, WEISS / g, "#fff"); shape(c, q, HERBST[2], INK, 0.08); });
  for (const [x, y, a] of blueten) at(c, x, y + Math.sin(t * 2 + x) * 0.05, a, 1, () => { const q = blatt(0.24, 0.1); c.beginPath(); q(c); strich(c, WEISS * 0.8, "#fff"); shape(c, q, ROSA[1], INK, 0.05); });
  if (m === "happy") biene(c, 1.42, -1.82 + Math.sin(t * 5) * 0.05, 1, t);
  if (!m) { at(c, 0.62, -1.3, 0.5, 1, () => { c.beginPath(); c.arc(0.1, -0.01, 0.075, 0, TAU); c.fillStyle = INK; c.fill(); shape(c, ell(0, 0, 0.14, 0.115), "#ff4238", INK, 0.045); c.beginPath(); c.moveTo(-0.13, 0); c.lineTo(0.1, 0); strich(c, 0.028, INK); for (const [x, y] of [[-0.04, -0.055], [-0.05, 0.055], [0.05, 0.05]]) shape(c, ell(x, y, 0.022), INK, null); }); }
}
let deck = 1;
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                               // eigene Silhouette statt der runden Grundform
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; const q = { ...o, look: o.look === undefined ? 0 : dir > 0 ? o.look : PI - o.look }; at(c, x, y, 0, r * dir, () => figur(c, P.mood, q), r); }, mouth() {} },
};

// ---------- Obstwiese am goldenen Nachmittag ----------
function baeumchen(b, x, y, g, f, d) { shape(b, box(x - 6 * g, y - 40 * g, 12 * g, 42 * g, 2), "#8a5432", null); const k = [[-24, -56, 24], [22, -58, 25], [0, -78, 28], [0, -50, 26]]; for (const [a, q, r] of k) shape(b, ell(x + a * g, y + q * g + 4 * g, r * g), d, null); for (const [a, q, r] of k) shape(b, ell(x + a * g - 3 * g, y + q * g - 3 * g, r * 0.84 * g), f, null); for (const [a, q] of [[-20, -58], [12, -76], [22, -50], [-2, -52]]) shape(b, ell(x + a * g, y + q * g, 5.5 * g), "#fff8e6", "rgba(90,50,30,.7)", 1.6 * g); }
function wiese(b, R) {
  b.fillStyle = lin(b, -300, FT, [[0, "#f39a5a"], [0.4, "#ffc56e"], [0.8, "#ffe7a2"], [1, "#fff3c4"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 10);
  const sx = 1500, sy = 96; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; shape(b, poly([[sx, sy], [sx + Math.cos(a) * 1900, sy + Math.sin(a) * 1900], [sx + Math.cos(a + 0.17) * 1900, sy + Math.sin(a + 0.17) * 1900]]), "rgba(255,246,190,.2)", null); }
  glow(b, sx, sy, 420, "255,250,205", 0.95); shape(b, ell(sx, sy, 78), "#fffbe0", null);
  for (const [x, y, g] of [[190, -130, 1], [1290, -120, 0.7], [470, -40, 0.55]]) { for (const [a, q, w, h] of [[0, 0, 120, 24], [-34, -20, 60, 28], [24, -26, 66, 34]]) shape(b, ell(x + a * g, y + q * g, w * g, h * g), "rgba(255,250,232,.85)", null); shape(b, ell(x, y + 12 * g, 104 * g, 12 * g), "rgba(247,180,120,.45)", null); }
  shape(b, c => { c.moveTo(-60, FT + 9); c.lineTo(-60, 170); c.bezierCurveTo(200, 60, 420, 120, 640, 180); c.bezierCurveTo(900, 240, 1150, 110, 1400, 150); c.bezierCurveTo(1600, 180, 1700, 120, W + 60, 130); c.lineTo(W + 60, FT + 9); }, "#e9c877", null);
  shape(b, c => { c.moveTo(-60, FT + 9); c.lineTo(-60, 236); c.bezierCurveTo(200, 150, 500, 190, 760, 246); c.bezierCurveTo(1040, 290, 1300, 190, W + 60, 220); c.lineTo(W + 60, FT + 9); }, lin(b, 170, 330, [[0, "#c4cc5e"], [1, "#9db84c"]]), null);
  for (const [x, y, g] of [[80, 222, 0.62], [170, 206, 0.62], [390, 208, 0.62], [1240, 226, 0.6], [1330, 214, 0.6], [1420, 210, 0.6], [1510, 214, 0.6]]) baeumchen(b, x, y, g, "#b5cc55", "#86a63d");
  // Hof
  b.save(); b.translate(-352, -4);
  shape(b, box(520, 206, 118, 66, 2), "#fff0cf", "#7a4630", 4); shape(b, poly([[506, 212], [534, 158], [626, 158], [652, 212]]), "#d9583a", "#7a4630", 4); for (const x of [540, 598]) shape(b, box(x, 226, 20, 22, 2), "#ffcf5a", "#7a4630", 3); shape(b, box(568, 232, 22, 40, 3), "#8a5432", "#7a4630", 3); b.restore();
  shape(b, c => { c.moveTo(-60, FT + 9); c.lineTo(-60, 290); c.bezierCurveTo(400, 236, 800, 300, 1000, 288); c.bezierCurveTo(1300, 262, 1600, 270, W + 60, 286); c.lineTo(W + 60, FT + 9); }, lin(b, 250, 340, [[0, "#93bf45"], [1, "#6fa136"]]), null);
  for (const [x, y, g] of [[40, 318, 1.5], [1590, 312, 1.35], [1730, 318, 1.5]]) baeumchen(b, x, y, g, "#8ecb48", "#5c9a35");
  // Zaun
  for (let x = -40; x < W + 60; x += 62) shape(b, box(x, 278, 14, 56, 4), "#f0c98c", "#7a4630", 4); for (const y of [290, 310]) shape(b, box(-60, y, W + 120, 9, 3), "#e0b06c", "#7a4630", 3.5);
  K.boden(b, R, "#83bf47", "#75b13e", "rgba(255,255,240,.8)", "#4a2a1e");
  b.fillStyle = linX(b, 0, W, [[0, "rgba(255,190,80,0)"], [1, "rgba(255,214,110,.4)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 310);
  for (let i = 0; i < 80; i++) { const [p, q] = streu(i + 5), x = p * W, y = 352 + q * 320, g = 0.7 + q * 0.7; b.beginPath(); b.moveTo(x - 7 * g, y - 11 * g); b.lineTo(x - 1, y); b.moveTo(x + 1, y - 14 * g); b.lineTo(x, y); b.moveTo(x + 8 * g, y - 10 * g); b.lineTo(x + 1, y); strich(b, 3, "rgba(60,120,40,.5)"); }
}
const AR = "ideeknorz";
if (!TEILE.PLUS[AR]) { ARENAS.push({ id: AR, price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 }); TEILE.PLUS[AR] = { bg: wiese, mid() {}, lite() {} }; TEILE.ARENA_BG[AR] = wiese; TEILE.OBS_STYLE[AR] = TEILE.OBS_STYLE.stadion; }

// ---------- Super ----------
const BALLX = 452, BALLY = 296, KX = 748, KY = 484;
/** Stamm: Mittellinie biegt sich unter dem Rempler nach rechts weg, Füße stehen hinter der Spielebene */
const mitteX = y => 884 + 84 * Math.sin(PI * K.clamp((y - 40) / 540, 0, 1)), halb = y => 70 + 16 * K.smooth((190 - y) / 150) + 44 * K.smooth((y - 470) / 110) ** 1.6;
const STAMM = c => {
  for (let y = 40; y <= 566; y += 12) y === 40 ? c.moveTo(mitteX(y) - halb(y), y) : c.lineTo(mitteX(y) - halb(y), y);
  c.bezierCurveTo(740, 590, 700, 592, 704, 612); c.bezierCurveTo(712, 632, 776, 622, 806, 606); c.bezierCurveTo(806, 634, 830, 646, 852, 634); c.bezierCurveTo(868, 624, 872, 612, 878, 604); c.bezierCurveTo(892, 632, 920, 646, 944, 632); c.bezierCurveTo(958, 622, 956, 612, 958, 602); c.bezierCurveTo(990, 622, 1054, 630, 1060, 608); c.bezierCurveTo(1062, 590, 1020, 588, mitteX(566) + halb(566), 566);
  for (let y = 566; y >= 40; y -= 12) c.lineTo(mitteX(y) + halb(y), y);
  c.closePath();
};
const GELB = ["#8f6a17", "#d9a126", "#f4cb3c", "#ffe983"], BF = blatt(104, 45);
const misch = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(K.mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("");
/** Laubfarbe entlang der Krone: u 0 orange, 0.45 gelb, 1 grün */
const ton = (u, k) => u < 0.42 ? misch(HERBST[k], GELB[k], K.smooth((u - 0.12) / 0.3)) : misch(GELB[k], GRUEN[k], K.smooth((u - 0.42) / 0.24));
/** Eine zusammenhängende Krone aus Blättern wie auf Knorz' Kopf: außen dunkel zuerst, zur Mitte heller */
const KRX = 900, KRY = 38, RX = 560, RY = 104;
const LAUB = (() => {
  const z = rng(41), B = [];
  for (const [ring, r] of [1, 0.84, 0.66, 0.48, 0.3, 0.12].entries()) { const m = Math.round(6 + 40 * r); for (let i = 0; i < m; i++) { const a = (i + ring * 0.5 + z(-0.2, 0.2)) / m * TAU, sy = Math.sin(a), beule = 1 + 0.07 * Math.cos(a * 7 + 0.6), x = Math.cos(a) * RX * r * beule, y = sy * RY * r * beule * (sy > 0 ? 0.92 : 1.0), h = -y / RY; B.push([KRX + x, KRY + y, Math.atan2(sy * 0.9 + 0.12, Math.cos(a) * 1.1) + z(-0.25, 0.25), z(0.86, 1.1), K.clamp(Math.round(0.7 + ring * 0.28 + h * 1.1 + z(-0.5, 0.5)), 0, 3), K.clamp((x / RX + 1.1) / 2.2 + z(-0.05, 0.05), 0, 1)]); } }
  for (const [x, y, a, k] of [[0, -16, -1.7, 1], [-16, -22, -2.6, 2], [12, -22, -0.7, 2], [30, 4, 0.4, 1], [-26, 6, 2.7, 1], [2, -14, 1.4, 2]]) B.push([KRX + x, KRY + y, a, 1.05, k, 0.5 + x / 1000]);
  return B;
})();
function krone(c) {
  umriss(c, LAUB.slice(0, 80), BF, 18, INK);
  shape(c, ell(KRX, KRY, RX * 0.96, RY * 0.96), linX(c, KRX - RX, KRX + RX, [[0, "#8a2a18"], [0.4, "#8f6a17"], [0.7, "#17603a"], [1, "#12502f"]]), null);
  for (const [x, y, w, s, k, u] of LAUB) at(c, x, y, w, s, () => { shape(c, BF, ton(u, k), u < 0.3 ? "#6d1712" : u < 0.55 ? "#6b4a10" : "#0f4a2a", 6); c.beginPath(); c.moveTo(14, 0); c.lineTo(82, 0); strich(c, 5, k > 1 ? "rgba(255,255,255,.45)" : "rgba(255,255,255,.22)"); });
}
function eichhorn(c, t) {                                                              // aus dem Schlaf gerüttelt: müde Lider, Schmollmund, Schwanz hängt heraus
  const loch = ell(0, 0, 66, 74, 0.05), F1 = "#a9795a", F2 = "#7d533c", BAUCH = "#fff0d8";
  shape(c, ell(0, 0, 82, 90, 0.05), "#96664c", INK, 7); c.beginPath(); c.ellipse(0, 0, 74, 82, 0.05, 2.6, 5.2); strich(c, 6, "#f0c49a"); shape(c, loch, "#2d1a28", INK, 6);
  const SCHWANZ = c => { c.moveTo(30, 66); c.bezierCurveTo(86, 86, 74, 6, 62, -20); c.bezierCurveTo(48, -64, 92, -104, 124, -74); c.bezierCurveTo(150, -46, 126, -18, 112, -30); c.bezierCurveTo(126, 10, 142, 96, 74, 112); c.bezierCurveTo(48, 116, 28, 96, 30, 66); c.closePath(); };
  inside(c, c => { c.rect(-120, -150, 240, 160); loch(c); }, () => {
    for (const s of [-1, 1]) { shape(c, c => { c.moveTo(s * 12, -26); c.quadraticCurveTo(s * 18, -62, s * 36, -66); c.quadraticCurveTo(s * 50, -42, s * 42, -14); c.closePath(); }, F1, INK, 6); for (const d of [-0.35, 0, 0.35]) at(c, s * 34, -60, -PI / 2 + s * 0.3 + d, 1, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(19, 0); strich(c, 7, INK); }); }
    shape(c, ell(0, 84, 44, 40), F1, INK, 6); shape(c, ell(0, 8, 50, 43), lin(c, -36, 52, [[0, "#c89a76"], [1, F1]]), INK, 6.5); shape(c, ell(0, 27, 33, 22), BAUCH, null);
    for (const s of [-1, 1]) { const e = ell(s * 21, -1, 15, 16); shape(c, e, "#fff", INK, 5); inside(c, e, () => { shape(c, ell(s * 21 - 4, 8, 7, 8), INK, null); c.fillStyle = "#8d6147"; c.fillRect(s * 21 - 20, -24, 40, 24); c.beginPath(); c.moveTo(s * 21 - 20, 0); c.lineTo(s * 21 + 20, 0); strich(c, 5, INK); }); shape(c, e, null, INK, 5); c.beginPath(); c.moveTo(s * 8, -25 - (s > 0 ? 5 : 0)); c.quadraticCurveTo(s * 22, -31 - (s > 0 ? 8 : 0), s * 36, -21 - (s > 0 ? 4 : 0)); strich(c, 7, INK); }
    shape(c, ell(0, 17, 7, 5), INK, null); c.beginPath(); c.moveTo(-10, 35); c.quadraticCurveTo(0, 25, 10, 35); strich(c, 5.5, INK);
  });
  shape(c, SCHWANZ, linX(c, 40, 140, [[0, F2], [1, "#b98862"]]), INK, 7); c.beginPath(); c.moveTo(66, 94); c.bezierCurveTo(118, 78, 100, 10, 86, -20); c.bezierCurveTo(74, -56, 98, -76, 112, -62); strich(c, 11, "#e8c39c");
  for (const s of [-1, 1]) shape(c, ell(-10 + s * 24, 72, 14, 11), "#c89a76", INK, 5.5);
}
/** Rasen wölbt sich über einer Wurzelspitze */
function wulst(c, x, y, g, d) {
  at(c, x, y, 0, g, () => {
    shape(c, c => { c.moveTo(-66, 20); c.bezierCurveTo(-54, -18, -26, -38, 2, -36); c.bezierCurveTo(34, -36, 58, -12, 70, 20); c.quadraticCurveTo(0, 36, -66, 20); c.closePath(); }, lin(c, -36, 30, [[0, "#a9dc5c"], [1, "#5f9c36"]]), INK, 7);
    c.beginPath(); c.moveTo(-34, -6); c.quadraticCurveTo(-14, -22, 8, -20); strich(c, 7, "rgba(255,255,220,.6)"); c.beginPath(); for (const x of [-30, 4, 36]) { c.moveTo(x - 7, 6); c.lineTo(x, 15); c.lineTo(x + 6, 3); } strich(c, 5, "#3f7a2c");
  }, g);
}
const REIF = [["#3f9f3c", 0.8, 40], ["#a6dc4a", 0.64, 50], ["#e9f5b0", 0.42, 60]];
function frucht(c, x, y, k, t) {                                                       // unreif am Stiel: grün, hellgrün, fast weiß
  const [f, a, r] = REIF[k], w = Math.sin(t * 13 + x) * 0.05;
  at(c, x, y - r - 80, w, 1, () => {
    c.translate(0, r + 80); c.beginPath(); c.moveTo(0, -r - 90); c.lineTo(0, -r + 4); strich(c, 21, INK); strich(c, 10, "#6fae3c");
    c.beginPath(); c.arc(0, 0, r + 7, 0, TAU); c.fillStyle = "#fff"; c.fill(); K.drawBall(c, "klassik", 0, 0, r, 0.25, 1, null, { t });
    c.globalAlpha = a; shape(c, ell(0, 0, r - 1), f, null); c.globalAlpha = 1; shape(c, ell(0, 0, r - 1), null, INK, 7); c.beginPath(); c.arc(0, 0, r * 0.72, -1.3, -0.5); strich(c, r * 0.14, "rgba(255,255,255,.9)"); kelch(c, r, k ? 0.62 : 0.85);
  });
}
const kelch = (c, r, g) => { for (let i = 0; i < 4; i++) at(c, 0, -r + 2, PI / 2 + (i - 1.5) * 0.72, 1, () => shape(c, blatt(r * g, r * 0.19), i % 2 ? "#5fca4b" : "#7fdc4e", INK, 5)); };
const staub = (c, x, y, g) => { const k = [[-24, 4, 24], [6, -14, 30], [34, 6, 22], [6, 14, 24]]; c.beginPath(); for (const [a, b, r] of k) { c.moveTo(x + (a + r) * g, y + b * g); c.arc(x + a * g, y + b * g, r * g, 0, TAU); } strich(c, 13, INK); c.fillStyle = "#e6d3a4"; c.fill(); for (const [a, b, r] of k) shape(c, ell(x + (a + 3) * g, y + (b - 4) * g, r * 0.82 * g), "#fff8e2", null); };
const superbild = {
  zeit: 1, arena: AR, chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),          // Köpfe und Ball zeichnet der Aufbau groß
  vorn(c, s) {
    const t = s.t, z = Math.sin(t * 20) * 3;
    K.schatten(c, 890, 230, 0.3, 612);
    c.save(); c.translate(z, 0);
    shape(c, STAMM, linX(c, 800, 1010, [[0, "#6f3c25"], [0.32, "#93552f"], [0.72, "#b9733d"], [1, "#d8944f"]]), INK, 8);
    inside(c, STAMM, () => {
      // Schattenseite links, Lichtkante rechts, Furchen folgen der Biegung
      const bahn = (u, a, b) => { for (let y = a; y <= b; y += 14) { const x = mitteX(y) + u * halb(y); y === a ? c.moveTo(x, y) : c.lineTo(x, y); } };
      c.beginPath(); bahn(-0.86, 30, 640); strich(c, 40, "rgba(58,22,30,.42)"); c.beginPath(); bahn(0.88, 30, 600); strich(c, 13, "rgba(255,220,150,.6)");
      c.beginPath(); for (const [u, a, b] of [[-0.5, 340, 470], [-0.28, 440, 590], [0.1, 350, 440], [0.16, 500, 610], [0.48, 330, 420], [0.52, 450, 590], [-0.6, 180, 260], [0.72, 200, 280]]) bahn(u, a, b); strich(c, 8, "rgba(78,36,26,.75)");
      c.fillStyle = lin(c, 90, 230, [[0, "rgba(45,18,40,.7)"], [1, "rgba(45,18,40,0)"]]); c.fillRect(700, 0, 460, 230);
    });
    at(c, mitteX(276) + 2, 278, 0.02, 0.68, () => eichhorn(c, t)); c.restore();
    for (const q of [[706, 606, 0.5], [1062, 604, 0.56]]) wulst(c, ...q);
    c.save(); c.translate(z * 1.5, 0); frucht(c, 1440, 212, 0, t); frucht(c, 1312, 238, 1, t); frucht(c, 1162, 262, 2, t); krone(c); c.restore();
    // Wackellinien: der Stamm federt
    for (const [u, a, b] of [[1.5, 300, 470], [2.0, 340, 440]]) { c.beginPath(); for (let y = a; y <= b; y += 10) { const x = mitteX(y) + u * halb(y) + Math.sin((y - a) / (b - a) * TAU * 1.5) * 9; y === a ? c.moveTo(x, y) : c.lineTo(x, y); } strich(c, 17, INK); strich(c, 8, "#fff"); }
    // abgerissener Stiel, Fallspur, reifer Ball
    c.beginPath(); c.moveTo(BALLX, 60); c.lineTo(BALLX + 6, 122); strich(c, 24, INK); strich(c, 12, "#6fae3c");
    for (const a of [2.5, 1.9, 1.2, 0.6]) { c.beginPath(); c.moveTo(BALLX + 6 + Math.cos(a) * 24, 118 + Math.sin(a) * 18); c.lineTo(BALLX + 6 + Math.cos(a) * 46, 118 + Math.sin(a) * 38); strich(c, 14, INK); strich(c, 6, "#fff"); }
    const by = BALLY + Math.sin(t * 6) * 6;
    // Landeplatz auf freiem Rasen direkt vor Knorz' Schuh
    K.schatten(c, BALLX, 44, 0.35, 642); shape(c, ell(BALLX, 642, 74, 21), "rgba(255,236,120,.45)", null); c.beginPath(); ell(BALLX, 642, 74, 21)(c); strich(c, 17, INK); strich(c, 9, "#ffe14d");
    glow(c, BALLX, by, 170, "255,226,90", 1);
    shape(c, c => { c.moveTo(BALLX - 7, 160); c.lineTo(BALLX + 19, 160); c.quadraticCurveTo(BALLX + 40, by - 60, BALLX + 62, by); c.lineTo(BALLX - 62, by); c.quadraticCurveTo(BALLX - 30, by - 60, BALLX - 7, 160); c.closePath(); }, lin(c, 164, by, [[0, "rgba(255,255,255,0)"], [0.5, "rgba(255,255,255,.7)"], [1, "#fff"]]), null);
    for (const [dx, a, b] of [[-88, 226, 296], [88, 226, 296], [-66, 178, 218], [66, 178, 218]]) { c.beginPath(); c.moveTo(BALLX + dx, a); c.lineTo(BALLX + dx, b); strich(c, 16, INK); strich(c, 7, "#fff"); }
    at(c, BALLX, by, 0.12, 1, () => { c.beginPath(); c.arc(0, 0, 77, 0, TAU); c.fillStyle = "#fff"; c.fill(); shape(c, ell(0, 0, 72), "#ffd23f", null); K.drawBall(c, "klassik", 0, 0, 64, 0.25, 1, null, { t }); kelch(c, 64, 0.62); });
    // Knorz rammt die Stirn gegen den Stamm, der Fuß bleibt hinten beim Landeplatz; er schielt schon zum Ball
    K.schatten(c, KX - 30, 108, 0.32, 664); K.drawWornShoe(c, undefined, KX - 62, 630, 43, 1, "#ff6b1a", 0.18, t); at(c, KX, KY, 0.3 + Math.sin(t * 16) * 0.015, 1, () => K.drawHead(c, "idee", 0, 0, 108, { dir: 1, mood: "angry", look: -2.6, t }));
    // Aufprall genau an der Berührung
    const SX = mitteX(388) - halb(388) + 6; shape(c, star(SX, 388, 40, 82, 10, 0.1), "#fff", INK, 7); shape(c, star(SX, 388, 28, 57, 10, 0.1), "#ffd23f", null);
    // Gegnerin im vollen Lauf, einen halben Schritt zu spät
    K.schatten(c, 1330, 96, 0.28, 664); K.drawWornShoe(c, undefined, 1376, 616, 42, -1, "#22d3ee", 0.6, t);
    at(c, 1312, 506, -0.3, 1, () => { K.drawHead(c, "nala", 0, 0, 94, { dir: -1, mood: "", look: PI * 1.1, t }); shape(c, ell(-14, 46, 17, 21), "#6d1f2c", INK, 6); shape(c, ell(-14, 56, 10, 8), "#ff8a94", null); });
    staub(c, 1476, 640, 0.95); staub(c, 1552, 612, 0.62); staub(c, 1598, 650, 0.42);
    // fallende Blätter, links herbstlich, rechts grün
    for (const [x, y, a, k, f] of [[290, 210, 0.6, 0, 2], [200, 350, 2.2, 0, 1], [600, 230, 1.1, 0.1, 3], [1590, 330, 0.8, 1, 2], [1180, 400, 2.0, 1, 1]]) at(c, x + Math.sin(t * 2 + y) * 14, y, a + Math.sin(t * 3 + x) * 0.3, 0.46, () => shape(c, BF, ton(k, f), INK, 12));
  },
};
export default { name: "Knorz", satz: "Seine Krone verrät die Laune: Blüten, Laub, Herbststurm oder kahle Äste.", char: { skin: RINDE[1], hair: GRUEN[1], acc: "#7fdc4e" }, stil, superName: "Reif zum Pflücken", superSatz: "Der Ball wächst im Baum als Frucht. Wer zuerst am Stamm rüttelt, dem fällt er vor den Fuß.", superFarbe: "#ffe14d", superbild };
