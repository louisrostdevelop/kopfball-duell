// Kugelfisch Pustine: Koralle, Creme und Lagunentürkis, Kussmund, Noppen und Fächerflossen. Jede Stimmung ist ein anderer Luftdruck.
// Super: Erst riesige Hüpfwand (der Ball federt ab), dann saust sie als losgelassener Luftballon rückwärts durchs Feld.
import * as K from "../kit.js";
import { ARENAS } from "/js/content/config.js";
import { TEILE } from "/js/ui/render/render.js";
const { FT, INK, M, TAU, W, at, box, ell, glow, inside, lin, linX, poly, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.12, PI = Math.PI;                            // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1)
const HAUT = { "": ["#ffa27a", "#ff7a55", "#d94a3c"], happy: ["#ffb088", "#ff8459", "#e2543d"], sad: ["#ffbfa6", "#ff967c", "#e26a60"], angry: ["#ff8d5e", "#fb5a3c", "#c22a33"], luft: ["#ffab84", "#ff8058", "#dc4f3e"] };
const FLO = { "": ["#8ff3e6", "#26c9c0", "#0d8f97"], sad: ["#b4efe6", "#66ccc6", "#3a9aa2"] };
const flo = m => FLO[m] || FLO[""];

// ---------- Umriss: Abstand vom Mittelpunkt je Winkel (0 = vorn, PI/2 = unten) ----------
const DELLE = -0.16;                                                                  // hier trifft der Ball die Riesin
const glocke = (a, b, w) => { let d = Math.abs(a - b) % TAU; if (d > PI) d = TAU - d; return Math.exp(-(d * d) / (w * w)); };
function radius(m, a, t, delle) {
  if (m === "angry") return 1.42 + 0.3 * (glocke(a, 0.36, 0.34) + glocke(a, PI - 0.36, 0.34)) + Math.sin(t * 5) * 0.012 - (delle ? delle * glocke(a, DELLE, 0.3) : 0);   // dicke Backen
  if (m === "sad") return 1.04 + 0.26 * (glocke(a, 0.62, 0.42) + glocke(a, PI - 0.62, 0.42)) - 0.04 * glocke(a, PI / 2, 0.4) - 0.09 * glocke(a, -1.2, 0.22) + 0.03 * Math.sin(a * 5 + t * 2);   // schlaffer Ballon, unten schwer, oben eingesackt
  if (m === "luft") { const x = Math.cos(a) / 1.42, y = Math.sin(a) / 0.8; return (1 - 0.2 * (glocke(a, 0.5, 0.4) + glocke(a, -0.5, 0.4))) / Math.sqrt(x * x + y * y) + 0.02 * Math.sin(a * 7 + t * 14); } // schlaff und lang, vorn der Ballonhals
  const b = m === "happy" ? 0.05 : 0.2; return 1.06 + b * (glocke(a, 0.52, 0.5) + glocke(a, PI - 0.52, 0.5));   // schlaffe Backen
}
const TROPFEN = c => { c.moveTo(1.42, -0.2); c.bezierCurveTo(0.98, -0.3, 0.7, -0.92, -0.26, -0.92); c.bezierCurveTo(-0.94, -0.92, -1.34, -0.46, -1.34, 0.02); c.bezierCurveTo(-1.34, 0.52, -0.94, 0.94, -0.26, 0.94); c.bezierCurveTo(0.7, 0.94, 0.98, 0.3, 1.42, 0.2); c.closePath(); };
const koerper = (m, t, d, k = 0) => m === "luft" ? TROPFEN : c => { for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, r = radius(m, a, t, d) + k; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };

// ---------- Teile ----------
/** Fächerflosse: gewellter Rand, Strahlen */
function flosse(c, x, y, rot, len, br, n, f, teil) {
  at(c, x, y, rot, 1, () => {
    const p = c => { c.moveTo(0, 0.1); for (let i = 0; i < n; i++) { const a0 = -br + 2 * br * i / n, a1 = -br + 2 * br * (i + 1) / n, am = (a0 + a1) / 2; if (!i) c.lineTo(Math.cos(-a0) * len * 0.9, -Math.sin(a0) * len * 0.9 * -1); c.quadraticCurveTo(Math.cos(am) * len * 1.22, Math.sin(am) * len * 1.22, Math.cos(a1) * len * 0.9, Math.sin(a1) * len * 0.9); } c.lineTo(0, -0.1); c.closePath(); };
    c.beginPath(); p(c); if (!teil) { strich(c, WEISS, "#fff"); return; }
    const g = c.createRadialGradient(0, 0, 0.05, 0, 0, len * 1.1); g.addColorStop(0, f[2]); g.addColorStop(0.55, f[1]); g.addColorStop(1, f[0]); c.fillStyle = g; c.fill();
    c.beginPath(); for (let i = 1; i < n; i++) { const a = -br + 2 * br * i / n; c.moveTo(Math.cos(a) * len * 0.3, Math.sin(a) * len * 0.3); c.lineTo(Math.cos(a) * len * 0.84, Math.sin(a) * len * 0.84); } strich(c, 0.05, "rgba(5,70,90,.6)");
    c.beginPath(); p(c); strich(c, 0.075, INK);
  });
}
const FL = {                                                                          // [hinteres Ohr, vorderes Ohr, Rückenflosse, Schwanz]: Winkel, Länge, Öffnung
  "": [[-2.3, 0.66, 0.6], [-0.84, 0.66, 0.6], [-1.7, 0.66, 0.6], [2.75, 0.56, 0.62]],
  happy: [[-2.2, 0.72, 0.72], [-0.94, 0.72, 0.72], [-1.6, 0.78, 0.6], [2.8, 0.56, 0.66]],
  sad: [[2.42, 0.62, 0.5], [0.72, 0.62, 0.5], [-0.15, 0.66, 0.42], [2.2, 0.5, 0.42]],
  angry: [[-2.6, 0.5, 0.76], [-0.54, 0.5, 0.76], [-1.6, 0.6, 0.7], [2.62, 0.5, 0.62]],
  luft: [[-0.75, 0.6, 0.45], [0.55, 0.62, 0.42], [-0.7, 0.66, 0.45], [-2.35, 0.85, 0.42]],
};
const NW = [-2.42, -2.08, -1.22, -0.88, 0.12, 0.62, 1.08, 1.55, 2.02, 2.42, 3.05];
function hinten(c, m, t, d) {
  if (m === "luft") { hintenLuft(c, t); return; }
  const f = flo(m), q = FL[m], w = Math.sin(t * (m === "luft" ? 22 : 3)) * (m === "sad" ? 0.02 : 0.08);
  const ort = [m === "sad" ? -3.04 : m === "luft" ? -2.3 : -2.78, m === "sad" ? -0.1 : m === "luft" ? 2.0 : -0.36, m === "sad" ? -1.75 : m === "luft" ? -1.75 : -1.62, m === "luft" ? -3.0 : 2.7];
  const na = { "": 0.25, happy: 0.27, sad: 0.2, angry: 0.38, luft: 0.25 }[m], nb = m === "angry" ? 0.2 : 0.18;
  for (const teil of [0, 1]) {
    [3, 2, 0, 1].forEach(i => { const a = ort[i], r = radius(m, a, t, d) - 0.1, [rot, len, br] = q[i]; flosse(c, Math.cos(a) * r, Math.sin(a) * r, rot + w * (i % 2 ? 1 : -1), len, br, i === 3 ? 4 : 3, f, teil); });
    for (const a of NW) { if (d && (Math.abs(a - DELLE) < 0.55 || Math.abs(a - 1.55) < 0.6) || m === "luft" && Math.abs(a) < 0.7) continue; const r = radius(m, a, t, d) - 0.06, kipp = m === "sad" ? 0.7 * Math.sign(Math.cos(a)) : m === "luft" ? (Math.sin(a) > 0 ? -0.8 : 0.8) : 0;
      at(c, Math.cos(a) * r, Math.sin(a) * r, a + kipp, 1, () => { const p = c => { c.moveTo(-0.04, -nb); c.bezierCurveTo(na * 0.5, -nb, na * 0.7, -nb * 0.62, na + 0.04, -0.045); c.quadraticCurveTo(na + 0.1, 0, na + 0.04, 0.045); c.bezierCurveTo(na * 0.7, nb * 0.62, na * 0.5, nb, -0.04, nb); c.closePath(); }; c.beginPath(); p(c); if (!teil) strich(c, WEISS, "#fff"); else { c.fillStyle = "#ffd9b0"; c.fill(); strich(c, L, INK); } }); }
  }
}
function kuss(c, x, y, k, auf, rot = 0) {
  at(c, x, y, rot, k, () => {
    const p = c => { c.moveTo(-0.3, 0); c.bezierCurveTo(-0.3, -0.2, -0.1, -0.3, 0, -0.17); c.bezierCurveTo(0.1, -0.3, 0.3, -0.2, 0.3, 0); c.bezierCurveTo(0.28, 0.24, 0.12, 0.29, 0, 0.29); c.bezierCurveTo(-0.12, 0.29, -0.28, 0.24, -0.3, 0); c.closePath(); };
    shape(c, p, lin(c, -0.25, 0.28, [[0, "#ff6f93"], [0.5, "#ee2f68"], [1, "#b5134f"]]), INK, 0.075 / k);
    shape(c, ell(0, 0.0, 0.075 + auf * 0.07, 0.03 + auf * 0.1), "#5c0a30", INK, 0.04); if (!auf) { c.beginPath(); c.moveTo(-0.2, -0.01); c.lineTo(0.2, -0.01); strich(c, 0.05, INK); }
    shape(c, ell(-0.13, -0.12, 0.05, 0.03, -0.4), "rgba(255,255,255,.85)", null); shape(c, ell(-0.05, 0.19, 0.08, 0.028), "rgba(255,255,255,.6)", null);
  });
}
function auge(c, x, y, r, dx, dy, lid, s, m) {
  const p = ell(x, y, r * 0.95, r * 1.05); shape(c, p, "#fff", null);
  inside(c, p, () => {
    const q = m === "angry" ? 0.52 : 0.68, ix = x + dx * r, iy = y + dy * r; shape(c, ell(ix, iy, r * q, r * q * 1.05), "#12a5ae", INK, 0.03); shape(c, ell(ix, iy + r * q * 0.4, r * q * 0.66, r * q * 0.46), "#7ff0dc", null); shape(c, ell(ix, iy, r * q * 0.54, r * q * 0.6), INK, null);
    shape(c, ell(ix - r * q * 0.34, iy - r * q * 0.4, r * q * 0.34), "#fff", null); shape(c, ell(ix + r * q * 0.4, iy + r * q * 0.4, r * q * 0.16), "#fff", null);
    if (m === "sad") shape(c, ell(x, y + r, r, r * 0.42), "#a5ecff", null);
    if (lid > 0) { const ly = y - r * 1.05 + r * 2.1 * lid, k = m === "angry" ? -s * 0.17 : m === "sad" ? s * 0.09 : s * 0.02; shape(c, poly([[x - r * 1.2, y - r * 1.4], [x + r * 1.2, y - r * 1.4], [x + r * 1.2, ly + k], [x - r * 1.2, ly - k]]), flo(m)[1], INK, 0.07); c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.72); c.quadraticCurveTo(x, y - r * 1.0, x + r * 0.5, y - r * 0.72); strich(c, 0.05, flo(m)[0]); }
  });
  shape(c, p, null, INK, 0.068);
  if (m !== "angry") { c.beginPath(); for (const [a, l] of [[-0.35, 0.16], [-0.75, 0.17]]) { const X = x + s * Math.cos(a) * r, Y = y + Math.sin(a) * r; c.moveTo(X, Y); c.lineTo(X + s * l * 0.85, Y - l * (m === "sad" ? 0.1 : 0.6)); } strich(c, 0.06, INK); }
}
function kopf(c, m, o) {
  const f = HAUT[m], t = o.t || 0, d = o.delle || 0, u = koerper(m, t, d), g = m === "angry" ? 1.45 : 1;
  c.beginPath(); u(c); strich(c, WEISS, "#fff"); shape(c, u, lin(c, -1.05 * g, 1.05 * g, [[0, f[0]], [0.45, f[1]], [1, f[2]]]), INK, L);
  if (m === "luft") { ballon(c, u, t, f); return; }
  inside(c, u, () => {
    // Rückenflecken, Bauch
    for (const [x, y, r] of [[-0.62, -0.62, 0.15], [-0.3, -0.84, 0.1], [0.34, -0.84, 0.12], [-0.9, -0.24, 0.09], [0.72, -0.66, 0.08]]) shape(c, ell(x * g, y * g, r * g, r * g * 0.8), f[2], null);
    shape(c, ell(F, 0.9 * g, 0.94 * g, 0.66 * g), lin(c, 0.3 * g, 1.1 * g, m === "sad" ? [[0, "#fff3e0"], [1, "#f3cdb4"]] : [[0, "#fff6dc"], [1, "#ffd3a6"]]), null);
    for (const [x, y] of [[-0.44, 0.76], [0.02, 0.9], [0.56, 0.8], [0.78, 0.56]]) { const n = m === "angry" ? 0.09 : 0.055; shape(c, ell(x * g, y * g, n, n * 0.8), "#fff", "rgba(190,90,60,.75)", 0.035); }
    c.beginPath(); c.arc(0, 0, 0.9 * g, -2.75, -2.15); strich(c, 0.1 * g, "rgba(255,255,255,.75)"); shape(c, ell(Math.cos(-2.9) * 0.9 * g, Math.sin(-2.9) * 0.9 * g, 0.05 * g), "rgba(255,255,255,.75)", null);
    c.beginPath(); c.arc(0, 0, 0.98 * g, -0.35, 1.2); strich(c, 0.14 * g, "rgba(150,20,60,.2)");
    if (d) { c.save(); c.rotate(DELLE); c.translate(1.42 - d, 0); for (const k of [0.42, 0.56]) { c.beginPath(); c.arc(0.3, 0, k + 0.02, PI - 0.85, PI + 0.85); strich(c, 0.045, "rgba(120,20,50,.55)"); } c.restore(); }
    if (m === "sad") { c.beginPath(); for (const [x, y, x1, y1, k] of [[0.3, -0.86, 0.02, -0.52, 0.06], [0.44, -0.84, 0.4, -0.56, 0.06], [0.16, -0.86, -0.3, -0.62, 0.05], [-1.12, 0.52, -0.74, 0.7, 0.1], [1.14, 0.5, 0.84, 0.7, 0.1]]) { c.moveTo(x, y); c.quadraticCurveTo((x + x1) / 2, (y + y1) / 2 + k, x1, y1); } strich(c, 0.055, "rgba(170,50,60,.6)"); }
  });
  c.beginPath(); u(c); strich(c, L, INK);
  gesicht(c, m, t, o);
}
/** Losgelassener Luftballon: vorn (+x) entweicht die Luft durch den Kussmund, sie fliegt rückwärts (-x), Schwanz voran */
function hintenLuft(c, t) {
  const w = Math.sin(t * 22) * 0.05, f = FLO[""], schwanz = c => { c.moveTo(-1.14, -0.2); c.quadraticCurveTo(-1.34, -0.56, -1.62, -0.52); c.quadraticCurveTo(-1.86, -0.26, -2.26, w); c.quadraticCurveTo(-1.86, 0.3, -1.62, 0.56); c.quadraticCurveTo(-1.34, 0.6, -1.14, 0.24); c.closePath(); };
  for (const teil of [0, 1]) {
    c.beginPath(); schwanz(c); if (!teil) strich(c, WEISS, "#fff"); else { c.fillStyle = linX(c, -2.2, -1.1, [[0, f[0]], [0.5, f[1]], [1, f[2]]]); c.fill(); c.beginPath(); for (const y of [-0.3, 0, 0.32]) { c.moveTo(-1.3, y * 0.5); c.lineTo(-1.95 + Math.abs(y) * 0.8, y + w); } strich(c, 0.05, "rgba(5,70,90,.6)"); c.beginPath(); schwanz(c); strich(c, 0.075, INK); }
    flosse(c, -0.3, -0.84, -0.62 + w, 0.62, 0.5, 3, f, teil);
    for (const [x, y, a] of [[-0.86, -0.72, -1.5], [0.42, -0.66, -0.62], [-0.8, 0.78, 1.5], [-0.24, 0.9, 1.0], [0.36, 0.72, 0.62]]) at(c, x, y, a, 1, () => { const p = c => { c.moveTo(-0.05, -0.15); c.quadraticCurveTo(0.2, -0.12, 0.27, 0); c.quadraticCurveTo(0.2, 0.12, -0.05, 0.15); c.closePath(); }; c.beginPath(); p(c); if (!teil) strich(c, WEISS, "#fff"); else { c.fillStyle = "#ffd9b0"; c.fill(); strich(c, L, INK); } });
  }
}
function ballon(c, u, t, f) {
  const z = Math.sin(t * 30) * 0.03, ring = ell(1.6, 0, 0.27, 0.47 + z);
  c.beginPath(); ring(c); strich(c, WEISS, "#fff"); shape(c, u, lin(c, -0.95, 0.95, [[0, f[0]], [0.45, f[1]], [1, f[2]]]), null);
  inside(c, u, () => {
    for (const [x, y, r] of [[-0.72, -0.62, 0.14], [-0.34, -0.8, 0.11], [-1.08, -0.3, 0.1]]) shape(c, ell(x, y, r, r * 0.75), f[2], null);
    shape(c, ell(-0.16, 0.84, 1.12, 0.46), lin(c, 0.35, 0.9, [[0, "#fff6dc"], [1, "#ffd3a6"]]), null);
    c.beginPath(); c.moveTo(-1.14, -0.28); c.quadraticCurveTo(-0.98, -0.62, -0.64, -0.74); strich(c, 0.09, "rgba(255,255,255,.8)");
    c.beginPath(); for (const [x, h] of [[1.02, 0.24], [1.18, 0.16]]) { c.moveTo(x, -h); c.quadraticCurveTo(x - 0.09, 0, x, h); } strich(c, 0.05, "rgba(130,20,50,.6)");
    shape(c, ell(0.5, 0.28, 0.2, 0.12), "rgba(255,40,90,.42)", null);
  });
  c.beginPath(); u(c); strich(c, L, INK);
  for (const [x, r, s] of [[-0.2, 0.33, -1], [0.44, 0.31, 1]]) { auge(c, x, -0.24, r, -0.3, 0.06, 0.2, s, "luft"); }
  for (const [x, s] of [[-0.2, -1], [0.44, 1]]) { c.beginPath(); c.moveTo(x - s * 0.24, -0.5); c.lineTo(x + s * 0.26, -0.68); strich(c, 0.17, INK); strich(c, 0.075, "#0d8f97"); }
  // Ballonhals mit Wulst, daran die runden Lippen
  shape(c, ring, linX(c, 1.34, 1.88, [[0, "#b5134f"], [0.45, "#ee2f68"], [1, "#ff6f93"]]), INK, 0.08);
  shape(c, ell(1.7, 0, 0.11, 0.22 + z), "#5c0a30", INK, 0.05); shape(c, ell(1.53, -0.3, 0.05, 0.09, 0.5), "rgba(255,255,255,.85)", null); shape(c, box(1.27, -0.27, 0.14, 0.54, 0.07), f[1], INK, 0.07);
}
function gesicht(c, m, t, o) {
  const zu = o.blink && m !== "happy";
  c.save(); c.translate(F, 0);
  const P = { "": [0.4, -0.16, 0.29], happy: [0.4, -0.16, 0.26], sad: [0.38, -0.08, 0.3], angry: [0.52, -0.42, 0.4], luft: [0.42, -0.2, 0.33] }[m];
  for (const s of [-1, 1]) {
    const x = s * P[0] - (o.delle ? 0.12 : 0), y = P[1], r = P[2];
    const bx = m === "angry" ? 0.86 : 0.68; if (m !== "angry") shape(c, ell(s * bx - (m === "angry" ? 0.05 : 0.04), m === "angry" ? 0.3 : 0.3, m === "angry" ? 0.3 : 0.17, m === "angry" ? 0.22 : 0.12), m === "sad" ? "rgba(200,60,90,.25)" : "rgba(255,40,90,.42)", null);
    if (m === "happy" || zu) { c.beginPath(); if (zu) { c.moveTo(x - 0.2, y); c.lineTo(x + 0.2, y); } else c.arc(x, y + 0.13, 0.25, PI * 1.08, PI * 1.92); strich(c, 0.115, INK); if (m === "happy") { c.beginPath(); c.moveTo(x + s * 0.24, y + 0.04); c.lineTo(x + s * 0.4, y - 0.02); c.moveTo(x + s * 0.18, y - 0.06); c.lineTo(x + s * 0.31, y - 0.17); strich(c, 0.06, INK); } continue; }
    if (m === "angry") { auge(c, x, y, r, 0.44, o.delle ? 0.12 : 0.06, 0.24, s, m); c.beginPath(); c.moveTo(x - s * 0.42, y - 0.12); c.quadraticCurveTo(x, y - 0.3, x + s * 0.44, y - 0.46); strich(c, 0.24, INK); strich(c, 0.12, "#0d8f97"); }
    else if (m === "luft") auge(c, x, y, r + (s > 0 ? 0.03 : -0.03), Math.cos(t * 9 + s) * 0.3, Math.sin(t * 9 + s) * 0.3, 0, s, m);
    else auge(c, x, y, r, m === "sad" ? 0 : 0.14 + 0.1 * Math.cos(o.look ?? 0), m === "sad" ? 0.24 : 0.1, m === "sad" ? 0.34 : 0.4, s, m);
  }
  if (m === "happy") { kuss(c, 0.14, 0.42 + Math.sin(t * 9) * 0.01, 0.86, 0.9, 0.12); }
  else if (m === "sad") { c.beginPath(); c.moveTo(-0.19, 0.62); c.bezierCurveTo(-0.14, 0.42, 0.14, 0.42, 0.19, 0.62); strich(c, 0.23, INK); strich(c, 0.115, "#d8507f"); c.beginPath(); for (const x of [-0.08, 0.05]) { c.moveTo(x, 0.44); c.lineTo(x * 1.1, 0.51); } strich(c, 0.035, "rgba(90,10,50,.8)"); for (const s of [-1, 1]) { const x = s * 0.46, y = 0.36, p = c => { c.moveTo(x, y - 0.16); c.bezierCurveTo(x + 0.15, y + 0.04, x + 0.12, y + 0.19, x, y + 0.19); c.bezierCurveTo(x - 0.12, y + 0.19, x - 0.15, y + 0.04, x, y - 0.16); c.closePath(); }; shape(c, p, "#8deaff", INK, 0.05); shape(c, ell(x - 0.04, y + 0.08, 0.03, 0.045), "#fff", null); } }
  else if (m === "angry") { for (const s of [-1, 1]) {                                          // Backen als pralle Kugeln
      const X = s * 1.0 - F, Y = 0.5, g = c.createRadialGradient(X - 0.12, Y - 0.2, 0.05, X, Y, 0.62); g.addColorStop(0, "#ffa27c"); g.addColorStop(0.65, "#ff5f55"); g.addColorStop(1, "rgba(240,60,70,0)"); shape(c, ell(X, Y, 0.6, 0.52), g, null);
      c.beginPath(); c.arc(X, Y, 0.56, s > 0 ? PI * 0.72 : -PI * 0.36, s > 0 ? PI * 1.36 : PI * 0.28); strich(c, 0.07, "rgba(120,15,45,.8)"); shape(c, ell(X - 0.1, Y - 0.24, 0.15, 0.07, -0.3), "rgba(255,255,255,.85)", null);
    }
    kuss(c, -F * 0.6, 0.3, 0.78, 0); }
  else if (m === "luft") kuss(c, 0.26, 0.38 + Math.sin(t * 26) * 0.03, 1.25, 1.15, Math.sin(t * 21) * 0.14);
  else kuss(c, 0.0, 0.4, 0.92, 0);
  c.restore();
}
function blase(c, x, y, r, lw = 0.05, rand = 0) {
  if (rand) { c.beginPath(); c.arc(x, y, r, 0, TAU); strich(c, rand, "#fff"); }
  shape(c, ell(x, y, r), "#bff7f7", null); c.beginPath(); c.arc(x, y, r * 0.68, 0.3, 1.9); strich(c, r * 0.24, "#4fd6d8"); shape(c, ell(x, y, r), null, INK, lw); c.beginPath(); c.arc(x, y, r * 0.55, 3.4, 4.5); strich(c, r * 0.26, "#fff");
}
const stimmung = o => o.luft ? "luft" : o.mood || (o.effort ? "angry" : "");
/** Umriss samt Flossen in jeder Stimmung gleich breit; im Super zählt die volle Größe */
const GR = { "": 0.96, happy: 1, sad: 0.98, angry: 0.8 };
const gr = o => o.delle || o.luft ? 1 : GR[stimmung(o)] || 1;
const stil = {
  back(c, ch, x, y, r, dir, lw, o) { r *= gr(o); at(c, x, y, 0, r * dir, () => hinten(c, stimmung(o), o.t || 0, o.delle || 0), r); },
  face: {
    eye: "shades", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw, o, P) { r *= gr(o); at(c, x, y, 0, r * dir, () => kopf(c, stimmung(o), { ...o, look: dir > 0 ? P.look : PI - P.look }), r); },
    mouth() {},
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const t = o.t || 0; if (stimmung(o) !== "happy") return; r *= gr(o);
    at(c, x, y, 0, r * dir, () => {                                                   // pfeift Luft und Bläschen
      c.beginPath(); c.moveTo(0.62, 0.4); c.quadraticCurveTo(0.95, 0.3, 1.24, 0.36); c.moveTo(0.62, 0.54); c.quadraticCurveTo(0.95, 0.56, 1.16, 0.68); strich(c, 0.15, INK); strich(c, 0.075, "#fff");
      for (const [a, b, g] of [[1.36, 0.16, 0.15], [1.44, 0.58, 0.11], [1.18, 0.88, 0.09]]) blase(c, a, b + Math.sin(t * 3 + a * 7) * 0.05, g, 0.055, 0.17);
    }, r);
  },
};

// ---------- Arena: Lagune ----------
function palme(b, x, y, h, n, dir) {
  const p = c => { c.moveTo(x - 13, y); c.quadraticCurveTo(x - 6 + dir * 6, y - h * 0.6, x + dir * h * 0.28 - 7, y - h); c.lineTo(x + dir * h * 0.28 + 8, y - h); c.quadraticCurveTo(x + 16 + dir * 6, y - h * 0.5, x + 15, y); c.closePath(); };
  shape(b, p, linX(b, x - 14, x + 30, [[0, "#c98a52"], [1, "#8f5a3a"]]), INK, 5);
  for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * 0.72; at(b, x + dir * h * 0.28, y - h, a, n, () => { const w = Math.cos(a) * 34; shape(b, c => { c.moveTo(0, 0); c.quadraticCurveTo(50, -26, 104, w); c.quadraticCurveTo(50, 12, 0, 0); c.closePath(); }, i % 2 ? "#2fb277" : "#1f9468", INK, 5); }); }
  shape(b, ell(x + dir * h * 0.28 - 8, y - h + 10, 9), "#8f5a3a", INK, 4); shape(b, ell(x + dir * h * 0.28 + 10, y - h + 12, 9), "#8f5a3a", INK, 4);
}
/** Wertungstafel für den Looping */
function tafel(c, x, y, z, rot) {
  at(c, x, y, rot, 1, () => { shape(c, box(-5, -60, 10, 62, 3), "#c98a52", INK, 4); shape(c, box(-34, -112, 68, 54, 9), "#fff", INK, 5.5); c.fillStyle = "#e8325f"; c.font = "42px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(z, 0, -70); });
}
function lagune(b, R) {
  const w = R.x1 - R.x0, H = 150;
  b.fillStyle = lin(b, -270, H, [[0, "#1f9fd8"], [0.55, "#6fd3ea"], [1, "#fff0c4"]]); b.fillRect(R.x0, R.y0, w, H - R.y0); glow(b, 1420, 40, 420, "255,246,190", 0.85); shape(b, ell(1420, 30, 62), "#fff6cf", null);
  for (const [x, y, k] of [[180, -120, 1.1], [1190, -90, 0.8], [1640, -150, 1]]) at(b, x, y, 0, k, () => { const p = c => { c.moveTo(-110, 30); c.bezierCurveTo(-130, -10, -80, -26, -58, -14); c.bezierCurveTo(-44, -66, 30, -64, 42, -18); c.bezierCurveTo(80, -34, 128, -4, 104, 30); c.closePath(); }; shape(b, p, "rgba(255,255,255,.28)", null); });
  // ferne Inseln
  b.fillStyle = "#7fcfc6"; b.beginPath(); b.moveTo(1130, H); b.bezierCurveTo(1200, 104, 1250, 96, 1300, 122); b.bezierCurveTo(1350, 104, 1400, 118, 1450, H); b.fill();
  b.fillStyle = lin(b, H, FT, [[0, "#17a3c4"], [0.6, "#1fc0c8"], [1, "#59e0cf"]]); b.fillRect(R.x0, H, w, FT - H); b.fillStyle = "rgba(255,255,255,.6)"; b.fillRect(R.x0, H, w, 4);
  for (let i = 0; i < 34; i++) { const [p, q] = K.streu(i + 3), y = H + 16 + q * 140, l = 26 + q * 40, x = p * W; b.beginPath(); b.moveTo(x - l, y); b.quadraticCurveTo(x, y - 8 * (0.5 + q), x + l, y); strich(b, 3 + q * 2, "rgba(230,255,250,.5)"); }
  // Sandbänke mit Palmen
  for (const [x, rx] of [[60, 250], [1700, 280]]) { shape(b, ell(x, 262, rx + 26, 42), "rgba(220,255,240,.6)", null); shape(b, ell(x, 252, rx, 36), lin(b, 216, 290, [[0, "#ffedb8"], [1, "#eec07a"]]), INK, 6); }
  palme(b, 60, 240, 210, 1.05, 1); palme(b, 168, 252, 140, 0.8, 1); palme(b, 1700, 240, 230, 1.05, -1); palme(b, 1580, 250, 150, 0.8, -1);
  // neugierige Fische schauen aus dem Wasser zu
  [[812, "#8b6cf0"], [1108, "#ff8fae"]].forEach(([x, f], i) => { const y = 292 + (i % 2) * 8; tafel(b, x + 44, y, i ? "9" : "10", 0.14); shape(b, poly([[x - 9, y - 46], [x + 16, y - 66], [x + 20, y - 34]]), f, INK, 5); shape(b, c => { c.arc(x, y, 40, PI, TAU); c.closePath(); }, f, INK, 5.5); for (const k of [-14, 14]) { shape(b, ell(x + k, y - 18, 9, 10), "#fff", INK, 4); shape(b, ell(x + k, y - 17, 4), INK, null); } b.beginPath(); b.ellipse(x, y + 1, 54, 8, 0, 0, TAU); b.fillStyle = "#c9fff2"; b.fill(); });
  K.boden(b, R, "#8ce8d2", "#74dcc8", "rgba(255,255,255,.9)", "#0c4a5a");
  b.fillStyle = "#fff3c9"; b.fillRect(R.x0, FT - 8, w, 16); b.fillStyle = INK; b.fillRect(R.x0, FT - 12, w, 5);
}
const AR = "ideepustine";
if (!TEILE.PLUS[AR]) { ARENAS.push({ id: AR, price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 }); TEILE.PLUS[AR] = { bg: lagune, mid() {}, lite() {} }; TEILE.ARENA_BG[AR] = lagune; TEILE.OBS_STYLE[AR] = TEILE.OBS_STYLE.stadion; }

// ---------- Super ----------
/** Luftspur: von der Riesin hoch, ein großer Looping, dann im Schwung hinunter zum Mund der Fliegenden */
const BAHN = (() => { const p = [], X = 850, Y = 8, R = 112, q = (a, b, d, e, n) => { for (let i = 0; i < n; i++) { const u = i / n; p.push([bz(a[0], b[0], d[0], e[0], u), bz(a[1], b[1], d[1], e[1], u)]); } };
  q([600, 214], [660, 140], [760, Y + R], [X, Y + R], 40); for (let i = 0; i < 90; i++) { const w = PI / 2 - i / 90 * TAU; p.push([X + Math.cos(w) * R, Y + Math.sin(w) * R]); } q([X, Y + R], [1120, Y + R], [790, 426], [1092, 432], 70); return p; })();
function bz(a, b, d, e, u) { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * e; }
/** Durchgehende Dampfspur: am Mund dick und dicht, zur Riesin hin dünn auslaufend, zwei Pfeile zeigen den Flug */
function luftspur(c, t) {
  const orte = []; let weg = 0, naechst = 0; for (let i = 1; i < BAHN.length; i++) { const [x, y] = BAHN[i]; weg += Math.hypot(x - BAHN[i - 1][0], y - BAHN[i - 1][1]); const r = 5 + 27 * (i / BAHN.length) ** 0.8; if (weg >= naechst) { const n = orte.length; orte.push([x, y + Math.sin(n * 2.3 + t * 3) * r * 0.1, r * (0.94 + 0.16 * (n % 2))]); naechst = weg + r * 0.62; } }
  for (const [dy, k, f] of [[0, 7, "#1c78ad"], [0, 0, "#c3e9f7"], [-4, -5, "#fff"]]) { c.fillStyle = f; c.beginPath(); for (const [x, y, r] of orte) { const q = Math.max(1.5, r + k * Math.min(1, r / 16)); c.moveTo(x + q, y + dy); c.arc(x, y + dy, q, 0, TAU); } c.fill(); }
  for (const i of [64, 163]) { const [x, y] = BAHN[i], [X, Y] = BAHN[i + 2]; at(c, x, y, Math.atan2(Y - y, X - x), 1, () => shape(c, poly([[-22, -27], [30, 0], [-22, 27], [-10, 0]]), "#ffb52e", INK, 6)); }
}
/** Bunter Zuschauerfisch im Wasser, reißt die Flossen hoch */
function fan(c, x, y, t) {
  tafel(c, x + 62, y - 10, "10", 0.1 + Math.sin(t * 9) * 0.05);
  const h = Math.sin(t * 9) * 5;
  for (const s of [-1, 1]) shape(c, c => { c.moveTo(x + s * 34, y - 14); c.quadraticCurveTo(x + s * 50, y - 44 + h * s, x + s * 66, y - 54 + h * s); c.quadraticCurveTo(x + s * 72, y - 26, x + s * 38, y); c.closePath(); }, "#ff8a3c", INK, 5);
  shape(c, poly([[x - 14, y - 44], [x + 2, y - 70], [x + 18, y - 44]]), "#1fb6ff", INK, 5);
  const p = c => { c.arc(x, y, 44, PI, TAU); c.closePath(); }; shape(c, p, "#ffd23f", null); inside(c, p, () => { c.fillStyle = "#8b4df0"; c.fillRect(x - 46, y - 50, 18, 50); c.fillRect(x + 28, y - 50, 18, 50); }); shape(c, p, null, INK, 5.5);
  for (const k of [-13, 13]) { shape(c, ell(x + k, y - 24, 10, 11), "#fff", INK, 4); shape(c, ell(x + k - 1, y - 22, 4.5), INK, null); }
  shape(c, ell(x, y - 7, 7, 5), "#7d1630", INK, 3.5); shape(c, ell(x, y + 2, 62, 9), "#c9fff2", null);
}
/** Ziffer 1 oder 2 auf runder Marke */
function marke(c, x, y, n, f) {
  shape(c, ell(x, y, 38), "#fff", null); shape(c, ell(x, y, 32), f, INK, 6);
  c.beginPath(); if (n === 1) { c.moveTo(x - 9, y - 8); c.lineTo(x + 3, y - 16); c.lineTo(x + 3, y + 16); } else { c.moveTo(x - 11, y - 8); c.bezierCurveTo(x - 8, y - 22, x + 14, y - 19, x + 11, y - 4); c.bezierCurveTo(x + 8, y + 4, x - 6, y + 9, x - 11, y + 15); c.lineTo(x + 13, y + 15); } strich(c, 9, INK);
}
function ducker(c, x, y, t) {                                                         // Gegnerin duckt sich, der Wind zieht an den Haaren
  K.drawWornShoe(c, undefined, x + 12, 636, 38, 1, "#22d3ee", 0, t);
  for (const teil of [0, 1]) for (const [a, b, l, k] of [[-50, -62, 74, 0], [-46, -48, 88, 1], [-62, -34, 62, 4]]) {
    c.beginPath(); for (let i = 0; i <= 22; i++) { const u = i / 22; c.lineTo(x + a - u * l, y + b - u * 20 + Math.sin(u * 9 - t * 16 + k) * 11 * u); }
    if (!teil) strich(c, 32, "#fff"); else { strich(c, 21, INK); strich(c, 9, "#4b3630"); }
  }
  at(c, x, y, -0.1, 1, () => K.drawHead(c, "nala", 0, 0, 84, { dir: 1, mood: "sad", look: -0.5, t }), 0.8);
  for (const [a, b, q] of [[-96, 6, -1.1], [-84, 40, -1.5]]) at(c, x + a, y + b, q, 1, () => { const p = c => { c.moveTo(0, -18); c.bezierCurveTo(13, 2, 10, 13, 0, 13); c.bezierCurveTo(-10, 13, -13, 2, 0, -18); c.closePath(); }; shape(c, p, "#8deaff", INK, 5); });
}
const superbild = {
  zeit: 1.05, arena: AR, chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),             // Köpfe und Ball zeichnet der Aufbau groß
  hinten(c, s) { fan(c, 1462, 296, s.t); luftspur(c, s.t); },
  vorn(c, s) {
    const t = s.t, gx = 398, gy = 372, gr = 138, da = 1.42 - 0.36 + 0.12, bx = gx + Math.cos(DELLE) * da * gr + 48, by = gy + Math.sin(DELLE) * da * gr - 6;
    // Moment 1: Riesin als Hüpfwand ganz vor dem Tor, winzige Füße zappeln in der Luft
    schatten(c, gx, 200, 0.28, 662);
    K.drawHead(c, "idee", gx, gy, gr, { dir: 1, mood: "angry", delle: 0.36, look: 0, t });
    for (const [d, w] of [[-62, 0.42], [58, -0.34]]) { const z = Math.sin(t * 16 + d) * 0.16, x = gx + d; c.beginPath(); c.moveTo(x, gy + 192); c.lineTo(x + d * 0.12, gy + 232); strich(c, 40, "#fff"); strich(c, 28, INK); strich(c, 15, "#fb5a3c"); K.drawWornShoe(c, undefined, x + d * 0.2 + 4, gy + 250, 32, 1, "#ff9d1a", w + z, t); }
    for (const [a, l] of [[-1.05, 1], [-0.72, 1], [0.8, 0.45], [1.15, 0.45]]) { c.beginPath(); c.moveTo(bx + 24 + Math.cos(a) * 66, by + Math.sin(a) * 76); c.lineTo(bx + 24 + Math.cos(a) * (66 + 38 * l), by + Math.sin(a) * (76 + 40 * l)); strich(c, 19, INK); strich(c, 9, "#ffe45c"); }
    const ab = K.poly([[0, -13], [76, -13], [76, -36], [126, 0], [76, 36], [76, 13], [0, 13]]); at(c, bx + 64, by, -0.06, 1, () => { c.beginPath(); ab(c); strich(c, 19, "#fff"); shape(c, ab, "#ffd23f", INK, 6); });
    shape(c, ell(bx, by, 57), "#fff", null); K.drawBall(c, "klassik", bx, by, 50, 0.3, 1, null, { t });
    // Gegnerin duckt sich unter dem Luftstrom
    schatten(c, 984, 105, 0.25, 662); ducker(c, 984, 584, t);
    // Moment 2: schlaffer Luftballon, rückwärts zum Tor
    const lx = 1300, ly = 446, r = 112, n = 0.06 + Math.sin(t * 8) * 0.03;
    schatten(c, lx, 120, 0.18, 662);
    at(c, lx + 24, ly + 116, 0.75 + Math.sin(t * 13) * 0.14, 1, () => K.drawWornShoe(c, undefined, 0, 0, 38, -1, "#ff9d1a", 0, t));
    at(c, lx, ly, n, 1, () => { const o = { luft: true, t }; c.lineJoin = c.lineCap = "round"; stil.back(c, null, 0, 0, r, -1, 0, o); stil.face.under(c, null, 0, 0, r, -1, 0, o, { look: PI }); });
    const qx = 1614, qy = 474;
    for (const [d, l] of [[-34, 34], [0, 46], [34, 34]]) { c.beginPath(); if (!d) continue; c.moveTo(qx - 48, qy + d * 1.5); c.lineTo(qx - 48 - l, qy + d * 1.5); strich(c, 16, INK); strich(c, 7, "#fff"); }
    schatten(c, qx, 50, 0.2, 662); shape(c, ell(qx, qy, 55), "#fff", null); K.drawBall(c, "klassik", qx, qy, 48, t * 6, 1, null, { t });
    marke(c, 214, 160, 1, "#fff"); marke(c, lx - 92, ly - 142, 2, "#ffb52e");
  },
};
export default { name: "Kugelfisch Pustine", satz: "Hält die Luft an, wenn etwas unfair ist. Also ziemlich oft.", char: { skin: "#ff7a55", hair: "#0d8f97", acc: "#26c9c0" }, stil, superName: "Dicke Backen", superSatz: "Erst ist sie riesig und alles prallt ab, dann saust sie als Luftballon durchs Feld.", superFarbe: "#ff8f66", superbild };
