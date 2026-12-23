// Kugel-Karla: Kaugummiautomat mit Gesicht. Super: Eine Riesenblase verschließt ihr Tor und federt harte Schüsse zurück.
import * as K from "../kit.js";
const { INK, G, M, FT, W, TAU, at, box, ell, glow, inside, lin, linX, poly, shape, star, streu, strich } = K;
const L = 0.085, PI = Math.PI;                                                       // Kontur im Kopfmaß (Radius 1)
const ROT = [[0, "#ff6a62"], [0.45, "#e62a3d"], [1, "#a5122f"]], CHROM = [[0, "#ffffff"], [0.45, "#cfdcec"], [1, "#7f92b4"]];
const BUNT = ["#ff4f5e", "#ffd23f", "#3fc4f0", "#5fd36a", "#ff8fc8", "#ff9a2e", "#a878f0"];

// ---------- Kopf (Radius = 1, Mitte 0,0, Blick nach rechts) ----------
const GLAS = ell(0, -0.12, 1.12, 1.02);
const SOCKEL = c => { c.moveTo(-0.7, 0.74); c.lineTo(0.7, 0.74); c.bezierCurveTo(0.74, 0.94, 0.86, 1.02, 0.94, 1.16); c.quadraticCurveTo(0.96, 1.3, 0.8, 1.3); c.lineTo(-0.8, 1.3); c.quadraticCurveTo(-0.96, 1.3, -0.94, 1.16); c.bezierCurveTo(-0.86, 1.02, -0.74, 0.94, -0.7, 0.74); c.closePath(); };
const DECKEL = c => { c.moveTo(-0.66, -0.94); c.bezierCurveTo(-0.62, -1.3, -0.3, -1.42, 0, -1.42); c.bezierCurveTo(0.3, -1.42, 0.62, -1.3, 0.66, -0.94); c.closePath(); };
function kugel(c, x, y, r, f, lw = 0.05) {
  shape(c, ell(x, y, r), f, INK, lw);
  c.save(); c.beginPath(); c.arc(x, y, r - lw / 2, 0, TAU); c.clip(); c.fillStyle = "rgba(30,0,60,.2)"; c.beginPath(); c.arc(x, y, r * 1.2, 0, TAU); c.arc(x - r * 0.22, y - r * 0.28, r * 1.02, 0, TAU, true); c.fill(); c.restore();
  shape(c, ell(x - r * 0.34, y - r * 0.38, r * 0.26, r * 0.17, -0.7), "rgba(255,255,255,.95)", null);
}
/** Wenige große Kugeln am Rand und unten: [x, y, Radius, Farbe]; die Mitte bleibt ruhiges Glas fürs Gesicht */
const LAGE = [[-0.98, -0.06, 0], [-0.86, 0.32, 4], [1.0, 0.0, 2], [0.88, 0.36, 5], [-0.6, 0.6, 1], [0.62, 0.62, 3], [-0.24, 0.74, 2], [0.2, 0.75, 0]];
function fuellung(m, t) {
  if (m === "sad") return [[-0.5, 0.5, 0.2, "#3fc4f0"]];
  if (m === "angry") return [[-0.98, -0.2], [1.0, -0.2], [-0.8, -0.58], [0.82, -0.58], [-0.46, -0.84], [0.48, -0.84], [0, -0.94]].map(([x, y], i) => [x + Math.sin(t * 13 + i * 2) * 0.012, y + Math.sin(t * 17 + i) * 0.014, 0.25, i % 2 ? "#ff5a4a" : "#f2293e"]);
  if (m === "happy") return [[-0.92, -0.3, 0], [-0.66, -0.72, 1], [0.86, -0.5, 3], [0.5, -0.84, 6], [-0.12, -0.92, 2], [-0.88, 0.28, 4], [-0.5, 0.62, 5]].map(([x, y, f], i) => [x, y - Math.abs(Math.sin(t * 5 + i * 1.9)) * 0.06, 0.2, BUNT[f]]);
  return LAGE.map(([x, y, f], i) => [x, y + Math.sin(t * 2 + i) * 0.008, 0.25, BUNT[f]]);
}
function drehgriff(c, m, t) {
  const rot = m === "angry" ? 0.5 + Math.sin(t * 15) * 0.12 : m === "happy" ? -0.28 : m === "sad" ? 0.14 : 0;
  shape(c, ell(0, 1.02, 0.27), lin(c, 0.75, 1.3, CHROM), INK, L * 0.8);
  at(c, 0, 1.02, rot, 1, () => {
    for (const s of [-1, 1]) { shape(c, c => { c.moveTo(0, -0.07); c.bezierCurveTo(s * 0.2, -0.1, s * 0.34, -0.3, s * 0.52, -0.24); c.quadraticCurveTo(s * 0.62, 0, s * 0.52, 0.24); c.bezierCurveTo(s * 0.34, 0.3, s * 0.2, 0.1, 0, 0.07); c.closePath(); }, lin(c, -0.26, 0.26, [[0, "#fff3a6"], [0.45, "#ffd23f"], [1, "#e08a12"]]), INK, L * 0.85); c.beginPath(); c.moveTo(s * 0.2, 0); c.lineTo(s * 0.4, 0); strich(c, 0.045, "#b86a10"); }
    shape(c, ell(0, 0, 0.125), lin(c, -0.12, 0.12, CHROM), INK, L * 0.75);
  });
  if (m === "angry") for (const s of [-1, 1]) for (const k of [0, 1]) { c.beginPath(); c.arc(0, 1.02, 0.68 + k * 0.13, s > 0 ? -0.1 : PI - 0.45, s > 0 ? 0.45 : PI + 0.1); strich(c, 0.05, "#ffd23f"); }
}
function deckel(c, m, t, rand) {
  const lage = m === "happy" ? [0.1, -0.36 + Math.sin(t * 5) * 0.03, 0.2] : m === "sad" ? [-0.06, 0.03, -0.12] : m === "angry" ? [0.02, -0.13 + Math.sin(t * 14) * 0.02, -0.07] : [0, 0, 0];
  at(c, lage[0], lage[1], lage[2], 1, () => {
    const rille = box(-0.76, -1.08, 1.52, 0.2, 0.09), knauf = ell(0, -1.5, 0.15);
    if (rand) { for (const p of [DECKEL, rille, knauf]) { c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); } return; }
    shape(c, knauf, lin(c, -1.65, -1.35, [[0, "#fff3a6"], [0.5, "#ffd23f"], [1, "#d98010"]]), INK, L * 0.9); shape(c, ell(-0.05, -1.55, 0.045, 0.03, -0.5), "#fff", null);
    shape(c, DECKEL, lin(c, -1.42, -0.95, ROT), INK, L); inside(c, DECKEL, () => { c.beginPath(); c.moveTo(-0.48, -1.1); c.quadraticCurveTo(-0.38, -1.28, -0.1, -1.32); strich(c, 0.085, "#ffb3a8"); });
    shape(c, rille, lin(c, -1.08, -0.88, CHROM), INK, L * 0.9);
  });
}
function auge(c, x, y, r, m, look, s, zu) {
  if (m === "happy" || zu) { c.beginPath(); c.moveTo(x - r * 0.9, y + r * (zu ? 0 : 0.4)); c.quadraticCurveTo(x, y + r * (zu ? 0.4 : -1.0), x + r * 0.9, y + r * (zu ? 0 : 0.4)); strich(c, 0.14, INK); return; }
  const e = ell(x, y, r * 0.88, r), la = m === "sad" ? 2.3 : look, px = x + Math.cos(la) * r * 0.24, py = y + Math.sin(la) * r * 0.28, pr = r * (m === "angry" ? 0.48 : 0.66);
  c.beginPath(); for (const [a, l] of [[-0.5, 0.34]]) { const w = s > 0 ? a : PI - a; c.moveTo(x + Math.cos(w) * r * 0.86, y + Math.sin(w) * r * 0.98); c.lineTo(x + Math.cos(w) * r * (1 + l), y + Math.sin(w) * r * (1.05 + l)); } strich(c, 0.07, INK);
  shape(c, e, "#fff", INK, 0.065);
  inside(c, e, () => {
    shape(c, ell(px, py, pr), lin(c, py - pr, py + pr, [[0, "#8f1246"], [1, "#ff5f8f"]]), INK, 0.045); shape(c, ell(px, py, pr * 0.52), INK, null); shape(c, ell(px - pr * 0.3, py - pr * 0.38, pr * 0.34), "#fff", null); shape(c, ell(px + pr * 0.36, py + pr * 0.4, pr * 0.17), "#fff", null);
    if (m === "angry") { c.beginPath(); c.moveTo(x - r * 1.1, y - r * (s > 0 ? 0.28 : 1.15)); c.lineTo(x + r * 1.1, y - r * (s > 0 ? 1.15 : 0.28)); c.lineTo(x + r * 1.1, y - r * 2); c.lineTo(x - r * 1.1, y - r * 2); c.closePath(); c.fillStyle = "#f59aa4"; c.fill(); }
  });
  shape(c, e, null, INK, 0.065);
  if (m === "angry") { c.beginPath(); c.moveTo(x - s * r * 1.15, y - r * 0.42); c.lineTo(x + s * r * 0.95, y - r * 1.25); strich(c, 0.15, INK); }
  if (m === "sad") { c.beginPath(); c.moveTo(x - s * r * 0.75, y - r * 1.62); c.quadraticCurveTo(x + s * r * 0.2, y - r * 1.52, x + s * r * 0.95, y - r * 1.12); strich(c, 0.08, INK); }
}
/** Kaugummiblase mit Fensterreflex */
function blase(c, x, y, r, lw, rand) {
  if (rand) { c.beginPath(); c.arc(x, y, r, 0, TAU); strich(c, lw * 2.8, "#fff"); return; }
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, "#ffd3e6"); g.addColorStop(0.55, "#ff8fc0"); g.addColorStop(1, "#e94f97");
  shape(c, ell(x, y, r), g, INK, lw); at(c, x - r * 0.36, y - r * 0.4, -0.5, 1, () => shape(c, ell(0, 0, r * 0.27, r * 0.15), "#fff", null)); c.beginPath(); c.arc(x, y, r * 0.72, 0.4, 1.2); strich(c, r * 0.08, "rgba(255,255,255,.6)");
}
function figur(c, m, o, dir) {
  const t = o.t || 0, look = o.look ?? 0, fx = 0.12;
  const bl = [1.02, 0.42, 0.33 + Math.sin(t * 3) * 0.02], raus = [[-0.44, -1.62, 0.17, BUNT[1]], [0.72, -1.7, 0.16, BUNT[2]], [-0.86, -1.36, 0.14, BUNT[3]]].map(([x, y, r, f], i) => [x, y + Math.sin(t * 6 + i * 2) * 0.05, r, f]);
  for (const p of [GLAS, SOCKEL]) { c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); }
  deckel(c, m, t, true);
  if (m === "happy") { blase(c, ...bl, L, true); for (const [x, y, r] of raus) { c.beginPath(); c.arc(x, y, r, 0, TAU); strich(c, L * 2.5, "#fff"); } }
  // Sockel mit Kragen
  shape(c, SOCKEL, lin(c, 0.74, 1.3, ROT), INK, L); inside(c, SOCKEL, () => { c.beginPath(); c.moveTo(-0.76, 1.0); c.quadraticCurveTo(-0.82, 1.06, -0.84, 1.16); strich(c, 0.08, "#ffb3a8"); });
  // Glas
  const g = c.createRadialGradient(-0.35, -0.55, 0.1, 0, -0.1, 1.15), f = m === "angry" ? ["#ffe9e4", "#ffb9b4", "#ef7480"] : m === "sad" ? ["#eef4fb", "#c2d5e8", "#8fa9c9"] : ["#f6feff", "#c6effa", "#7fcbe8"];
  g.addColorStop(0, f[0]); g.addColorStop(0.6, f[1]); g.addColorStop(1, f[2]); shape(c, GLAS, g, INK, L);
  inside(c, ell(0, -0.12, 1.08, 0.98), () => {
    c.save(); c.globalAlpha *= 0.5; shape(c, c => { c.ellipse(0, -0.12, 1.08, 0.98, 0, 0.1, 2.4); c.ellipse(-0.1, -0.2, 1.06, 0.96, 0, 2.4, 0.1, true); c.closePath(); }, "#4a7fb8", null); c.restore();
    for (const [x, y, r, col] of fuellung(m, t)) kugel(c, x, y, r, col, 0.055);
    c.beginPath(); c.ellipse(0, -0.12, 0.94, 0.85, 0, PI * 1.08, PI * 1.33); strich(c, 0.13, "rgba(255,255,255,.95)"); c.beginPath(); c.ellipse(0, -0.12, 0.94, 0.85, 0, PI * 1.0, PI * 1.02); strich(c, 0.13, "rgba(255,255,255,.95)");
    if (m === "sad") { for (const [a, b, d] of [[-0.8, 0.2, 0.05], [0.86, 0.1, 0.06], [0.7, 0.42, 0.045], [-0.66, 0.46, 0.04]]) shape(c, ell(a, b, d, d * 1.3), "rgba(255,255,255,.75)", null); }
  });
  shape(c, GLAS, null, INK, L);
  // Gesicht: groß, ruhig, etwas höher
  c.save(); if (m === "happy") { c.translate(-0.06, -0.06); c.translate(fx, 0); c.scale(1.16, 1.16); c.translate(-fx, 0); } else { c.translate(0, m === "angry" ? 0.1 : -0.1); c.translate(fx, 0); c.scale(1.1, 1.1); c.translate(-fx, 0); }
  c.save(); c.globalAlpha *= m === "happy" ? 0.85 : 0.6; for (const s of [-1, 1]) shape(c, ell(fx + s * 0.5, m === "happy" ? 0.14 : 0.25, 0.13, 0.09), m === "sad" ? "#b58ab0" : "#ff5f8f", null); c.restore();
  for (const s of [-1, 1]) auge(c, fx + s * 0.32, -0.1, 0.285, m, look, s, o.blink);
  if (m === "happy") {
    const p = c => { c.moveTo(-0.24, 0.24); c.quadraticCurveTo(0.12, 0.34, 0.5, 0.24); c.bezierCurveTo(0.52, 0.66, -0.22, 0.72, -0.24, 0.24); c.closePath(); }; shape(c, p, "#7a1030", INK, 0.08); inside(c, p, () => shape(c, ell(0.1, 0.62, 0.24, 0.15), "#ff8fb4", null));
    // Blase seitlich aus dem Mundwinkel, mit kurzem Hals
    c.restore(); c.save(); c.beginPath(); c.moveTo(0.5, 0.29); c.quadraticCurveTo(0.6, 0.34, 0.74, 0.38); strich(c, 0.23, INK); strich(c, 0.11, "#ff8fc0"); blase(c, ...bl, L * 0.9);
  } else if (m === "sad") { c.beginPath(); c.moveTo(fx - 0.2, 0.44); c.quadraticCurveTo(fx, 0.24, fx + 0.2, 0.44); strich(c, 0.095, INK); shape(c, c => { c.moveTo(0.66, 0.08); c.bezierCurveTo(0.8, 0.28, 0.78, 0.42, 0.66, 0.42); c.bezierCurveTo(0.54, 0.42, 0.52, 0.28, 0.66, 0.08); c.closePath(); }, "#5fc0f2", INK, 0.055); }
  else if (m === "angry") { const p = box(fx - 0.28, 0.26, 0.56, 0.26, 0.11); shape(c, p, "#fff", INK, 0.08); c.beginPath(); for (const x of [-0.12, 0.02, 0.16]) { c.moveTo(fx + x, 0.28); c.lineTo(fx + x, 0.5); } c.moveTo(fx - 0.26, 0.39); c.lineTo(fx + 0.26, 0.39); strich(c, 0.045, INK); }
  else { const p = c => { c.moveTo(fx - 0.24, 0.25); c.quadraticCurveTo(fx, 0.36, fx + 0.27, 0.23); c.bezierCurveTo(fx + 0.2, 0.54, fx - 0.16, 0.54, fx - 0.24, 0.25); c.closePath(); }; shape(c, p, "#7a1030", INK, 0.075); inside(c, p, () => shape(c, ell(fx + 0.03, 0.47, 0.14, 0.1), "#ff8fb4", null)); }
  c.restore();
  // Ring, Griff, Deckel
  shape(c, box(-0.8, 0.68, 1.6, 0.17, 0.08), lin(c, 0.68, 0.85, CHROM), INK, L * 0.85);
  drehgriff(c, m, t);
  at(c, -0.86, 1.14, -0.16, 1, () => { const z = star(0, 0, 0.27, 0.225, 11); c.beginPath(); z(c); strich(c, L * 2.4, "#fff"); shape(c, z, "#fff06a", INK, 0.06); c.save(); c.scale(dir, 1); c.beginPath(); c.moveTo(-0.07, -0.06); c.lineTo(0.03, -0.14); c.lineTo(0.03, 0.14); strich(c, 0.09, "#d81f3a"); c.restore(); });
  if (m === "happy") for (const q of raus) kugel(c, ...q, 0.06);
  deckel(c, m, t);
}
let deck = 1;
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                              // eigene Silhouette statt der runden Grundform
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; const q = { ...o, look: o.look === undefined ? 0 : dir > 0 ? o.look : PI - o.look }; at(c, x, y, 0, r * dir, () => figur(c, P.mood, q, dir), r); }, mouth() {} },
};

// ---------- Super: Kaugummiblase ----------
/** Straße mit Markisen am Nachmittag */
function strasse(c, t) {
  c.fillStyle = lin(c, -280, FT, [[0, "#38b9c9"], [0.6, "#9fe6dc"], [1, "#fff0c4"]]); c.fillRect(-500, -600, W + 1000, FT + 600);
  glow(c, 1300, -40, 620, "255,250,205", 0.85);
  for (const [x, y, g] of [[1420, -190, 0.9], [1000, -110, 0.6], [40, -200, 0.7]]) shape(c, c => { for (const [a, b, r] of [[-90, 8, 34], [-40, -14, 48], [24, -22, 56], [84, 2, 40]]) { c.moveTo(x + t * 6 + (a + r) * g, y + b * g); c.arc(x + t * 6 + a * g, y + b * g, r * g, 0, TAU); } }, "rgba(255,255,255,.7)", null);
  const H = [[-60, 250, 300, "#f2b8a0", "#e4604f"], [190, 210, 350, "#9fd0c4", "#3f9fae"], [400, 240, 290, "#f3d79a", "#e58a35"], [640, 200, 340, "#c9b6e2", "#7f68c0"], [840, 250, 280, "#f2b8a0", "#e4604f"], [1090, 210, 335, "#a9d8b4", "#3f9f78"], [1300, 250, 300, "#f3d79a", "#e58a35"], [1550, 270, 350, "#9fc6e4", "#3f78b8"]];
  H.forEach(([x, w, h, f, d], i) => {
    h *= i ? 0.72 : 0.9; const y = FT - h; shape(c, box(x, y, w, h, 0), lin(c, y, FT, [[0, f], [1, K.shade(f, -0.1)]]), null); c.fillStyle = "rgba(60,50,110,.16)"; c.fillRect(x + w - 26, y, 26, h);
    if (i % 2) shape(c, poly([[x - 8, y], [x + w / 2, y - 46], [x + w + 8, y]]), d, null); else { c.fillStyle = d; c.fillRect(x - 8, y - 14, w + 16, 20); }
    for (let k = 0; k < 3; k++) { const a = x + w * (0.2 + k * 0.3) - 19; shape(c, box(a, y + 14, 38, 42, i % 3 ? 4 : [19, 19, 2, 2]), "#5a86a8", null); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(a + 5, y + 20, 9, 30); c.fillStyle = K.shade(f, 0.45); c.fillRect(a - 4, y + 56, 46, 6); }
    c.fillStyle = "#fff3cf"; c.fillRect(x + 22, FT - 118, w - 48, 118); c.fillStyle = "rgba(90,134,168,.55)"; c.fillRect(x + 30, FT - 100, w - 100, 80);
    const n = 8, b = (w - 10) / n; for (let k = 0; k < n; k++) shape(c, c => { const a = x + 5 + k * b; c.moveTo(a + 5, FT - 168); c.lineTo(a + b + 1, FT - 168); c.lineTo(a + b + 1, FT - 118); c.arc(a + b / 2, FT - 118, b / 2 + 0.5, 0, PI); c.closePath(); }, k % 2 ? "#fff7e6" : d, null);
  });
  c.fillStyle = "rgba(190,240,235,.24)"; c.fillRect(-300, -400, W + 600, FT + 400);
}
/** Kleiner Automat als Zuschauer */
function fan(c, x, y, g, i, t) {
  const INK = "#56698f", blass = f => K.shade(f, 0.45);                              // Dunst: zurückhaltender als alles auf dem Feld
  const h = Math.abs(Math.sin(t * 5 + i * 1.7)) * 14; at(c, x, y, Math.sin(t * 5 + i) * 0.04, g, () => {
    shape(c, box(-7, -46, 14, 48, 2), "#8fa3c4", INK, 5); shape(c, box(-24, -4, 48, 10, 4), "#5f7299", INK, 5); c.translate(0, -h * 0.4);
    const f = ["#e62a3d", "#ffb52e", "#3f9fe0", "#46b86a", "#a06ae0"].map(blass)[i % 5]; shape(c, poly([[-24, -70], [24, -70], [32, -40], [-32, -40]]), f, INK, 5); shape(c, ell(0, -104, 40, 37), "#dcf6ff", INK, 5.5);
    inside(c, ell(0, -104, 37, 34), () => { for (let k = 0; k < 9; k++) { const [a, b] = streu(k + i * 4 + 3); shape(c, ell(-32 + (k % 5) * 16, -74 - Math.floor(k / 5) * 13 - b * 3 - h * 0.6 * a, 8), blass(BUNT[(k + i) % 7]), INK, 2.5); } });
    shape(c, box(-22, -146, 44, 13, 6), f, INK, 5); shape(c, ell(0, -150, 6), "#ffd23f", INK, 4);
    if (i === 1 || i === 4) { c.beginPath(); c.moveTo(38, -60); c.lineTo(52, -128); strich(c, 13, INK); strich(c, 5, "#c98a4a"); at(c, 58, -158, 0.12, 1, () => { shape(c, box(-38, -36, 76, 68, 8), "#fffdf2", INK, 5.5); shape(c, ell(0, -2, 23), "#2f9bf0", INK, 4.5); shape(c, ell(-8, -10, 6, 4, -0.6), "#fff", null); }); }   // angekündigt war Blau
    for (const s of [-1, 1]) shape(c, ell(s * 13, -112, 5, 6.5), INK, null); c.beginPath(); c.arc(0, -105, 9, 0.2, PI - 0.2); strich(c, 4.5, INK);
  });
}
const BX = 408, BY = 356, BR = 252, WI = 0.12, BALL = [BX + Math.cos(WI) * 234, BY + Math.sin(WI) * 234];
/** Ein einziger Kaugummikörper: füllt das Tor, quillt aus der Öffnung und wird zur Blase. Dellen am Ball und unter Karlas Schuh. */
const riese = (c, t) => {
  c.moveTo(-40, 636); c.lineTo(-40, 426); c.lineTo(100, 426); c.bezierCurveTo(150, 426, 166, 412, 163, 372);
  for (let i = 0; i <= 150; i++) {
    const a = -PI * 0.985 + i / 150 * (PI * 1.665), r = BR + Math.sin(a * 3 + t * 4) * 1.5 * Math.sin(i / 150 * PI) - 74 * Math.exp(-((Math.abs(a - WI) / 0.2) ** 2.6)) - 42 * Math.exp(-((Math.abs(a + PI / 2) / 0.27) ** 2)) + 4 * Math.exp(-(((Math.abs(a + PI / 2) - 0.46) / 0.14) ** 2));
    c.lineTo(BX + Math.cos(a) * r, BY + Math.sin(a) * r);
  }
  c.bezierCurveTo(236, 562, 206, 636, 130, 636); c.closePath();
};
const ROSA = c => { const g = c.createRadialGradient(BX - 88, BY - 120, 16, BX, BY, 440); g.addColorStop(0, "rgba(255,216,235,.8)"); g.addColorStop(0.32, "rgba(255,152,204,.86)"); g.addColorStop(0.56, "rgba(247,104,172,.93)"); g.addColorStop(1, "rgba(222,66,146,.96)"); return g; };
function riesenblase(c, t) {
  K.schatten(c, BX, 200, 0.3, 646); const p = c => riese(c, t);
  shape(c, p, ROSA(c), null);
  inside(c, p, () => {
    const [x, y] = BALL; for (const [r, w, a] of [[84, 12, 0.7], [118, 8, 0.42]]) { c.beginPath(); c.arc(x + 6, y, r, PI * 0.66, PI * 1.4); strich(c, w, `rgba(186,28,112,${a})`); c.beginPath(); c.arc(x - 4, y, r, PI * 0.7, PI * 1.36); strich(c, w * 0.45, `rgba(255,232,244,${a})`); }
    glow(c, x, y, 96, "150,16,92", 0.5);
    c.beginPath(); c.arc(BX, BY, BR * 0.87, 0.7, 1.75); strich(c, 15, "rgba(255,226,240,.6)");                                   // Rücklicht
    for (const [a, w, al] of [[0, 10, 0.4], [44, 8, 0.28]]) { c.beginPath(); c.moveTo(118 + a, 452 - a * 0.4); c.bezierCurveTo(168 + a, 490, 168 + a, 560, 122 + a, 616 - a * 0.3); strich(c, w, `rgba(170,24,104,${al})`); }   // Falten, wo es sich aus dem Tor zwängt
    for (const [r, w, al] of [[0, 9, 0.45], [26, 6, 0.28]]) { c.beginPath(); c.moveTo(BX - 74 - r * 0.6, 152 + r * 0.7); c.quadraticCurveTo(BX, 178 + r * 1.5, BX + 74 + r * 0.6, 152 + r * 0.7); strich(c, w, `rgba(186,28,112,${al})`); }   // Delle unter Karlas Schuh
    c.beginPath(); c.moveTo(-10, 446); c.lineTo(84, 446); strich(c, 11, "rgba(255,232,244,.75)");
  });
  // kräftiges Glanzlicht mit Fensterreflex
  at(c, BX - 112, BY - 104, -0.62, 1, () => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) shape(c, c => { const X = a * 60 - 58, Y = b * 48 - 46, q = (u, v) => [u, v - 18 * Math.cos(u / 56)]; c.moveTo(...q(X, Y)); c.quadraticCurveTo(X + 26, Y - 20, ...q(X + 52, Y)); c.lineTo(...q(X + 52, Y + 40)); c.quadraticCurveTo(X + 26, Y + 22, ...q(X, Y + 40)); c.closePath(); }, "#fff", null); });
  c.beginPath(); c.arc(BX, BY, BR * 0.88, PI * 1.64, PI * 1.8); strich(c, 14, "rgba(255,255,255,.9)"); c.beginPath(); c.arc(BX, BY, BR * 0.88, PI * 1.84, PI * 1.855); strich(c, 14, "rgba(255,255,255,.9)");
  c.beginPath(); p(c); strich(c, 8, INK);
}
/** Kaugummi, der über die Latte gequollen ist und in zwei Tropfen herunterhängt */
function latte(c) {
  const p = c => { c.moveTo(-20, 402); c.lineTo(66, 402); c.bezierCurveTo(92, 402, 92, 430, 80, 436); c.bezierCurveTo(72, 446, 80, 486, 66, 488); c.bezierCurveTo(50, 488, 60, 444, 48, 438); c.bezierCurveTo(36, 434, 42, 466, 28, 466); c.bezierCurveTo(14, 466, 24, 436, 8, 434); c.lineTo(-20, 434); c.closePath(); };
  shape(c, p, lin(c, 402, 488, [[0, "#ffc4df"], [0.5, "#ff8fc0"], [1, "#ee5ca4"]]), INK, 7); c.beginPath(); c.moveTo(-10, 414); c.lineTo(62, 414); strich(c, 6, "#fff");
}
function tropf(c, x, y, r, rot) { at(c, x, y, rot, 1, () => shape(c, c => { c.moveTo(0, -r * 1.8); c.bezierCurveTo(r * 0.4, -r * 0.8, r, -r * 0.3, r, r * 0.1); c.arc(0, r * 0.1, r, 0, PI); c.bezierCurveTo(-r, -r * 0.3, -r * 0.4, -r * 0.8, 0, -r * 1.8); c.closePath(); }, "#8fe0ff", INK, 5)); }
function gegnerin(c, x, y, t) {
  K.schatten(c, x + 6, 96, 0.34, 662);
  for (const [a, b, l] of [[-122, -40, 90], [-134, 12, 120], [-116, 62, 80]]) { c.beginPath(); c.moveTo(x + a, y + b); c.lineTo(x + a - l, y + b); strich(c, 10, "rgba(255,255,255,.9)"); }
  for (const [a, b, r] of [[-96, 108, 24], [-134, 112, 18], [-164, 116, 11]]) shape(c, ell(x + a, y + b, r, r * 0.8), "#fff8e4", INK, 5);
  at(c, x, y + Math.sin(t * 9) * 4, 0.2, 1, () => {
    K.drawWornShoe(c, undefined, 26, 116, 38, 1, "#22d3ee", -0.5, t); K.drawHead(c, "nala", 0, 0, 92, { dir: 1, mood: "", look: PI, t });
    // Schreck: große Augen, Blick zurück, runder Mund
    shape(c, box(-50, -34, 128, 84, 34), "#8d5a3b", null);
    for (const s of [-1, 1]) { const a = 13 + s * 29; shape(c, ell(a, -10, 26, 31), "#fff", INK, 6); shape(c, ell(a - 12, -6, 10.5), INK, null); shape(c, ell(a - 15, -11, 3.6), "#fff", null); c.beginPath(); c.moveTo(a - 20 + (s > 0 ? 4 : 0), -52 - (s < 0 ? -4 : 6)); c.quadraticCurveTo(a, -62, a + 20, -52 + (s > 0 ? 2 : -4)); strich(c, 9, "#1a0f0a"); }
    shape(c, ell(8, 46, 17, 20), "#7a1f2b", INK, 6.5); shape(c, ell(8, 56, 10, 7), "#ff8f9f", null);
  });
  tropf(c, x - 92, y - 92, 11, -0.9); tropf(c, x - 60, y - 124, 9, -0.6); tropf(c, x - 112, y - 56, 8, -1.2);
}
/** Ein Schuss, ein Weg: beginnt genau am Ball und führt in Orange (Karlas Farbe) ins andere Tor */
function rueckweg(c, t) {
  const A = BALL, B = [660, -420], C = [1180, 0], D = [1580, 452], p = u => [0, 1].map(i => A[i] * (1 - u) ** 3 + 3 * B[i] * u * (1 - u) ** 2 + 3 * C[i] * u * u * (1 - u) + D[i] * u ** 3), li = [], re = [];
  for (let i = 0; i <= 50; i++) { const u = i / 50, [x, y] = p(u), [a, b] = p(u + 0.01), n = Math.hypot(a - x, b - y), w = 7 + u * 6; li.push([x + (b - y) / n * w, y - (a - x) / n * w]); re.unshift([x - (b - y) / n * w, y + (a - x) / n * w]); }
  const [x, y] = p(1), [a, b] = p(1.01), form = poly([...li, ...re]);
  c.beginPath(); form(c); strich(c, 14, INK); shape(c, form, linX(c, 640, 1600, [[0, "#ffd07a"], [0.35, "#ff9a35"], [1, "#ff6b1a"]]), null);
  at(c, x, y, Math.atan2(b - y, a - x), 1.25, () => shape(c, poly([[-6, -32], [48, 0], [-6, 32]]), "#ff6b1a", INK, 8));
  [[0.29, 0.4, 33], [0.47, 0.2, 38]].forEach(([u, al, r], i) => { const [x, y] = p(u); K.drawBall(c, "klassik", x, y, r, i * 1.3, 1, null, { t }); c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.fillStyle = `rgba(150,226,220,${al})`; c.fill(); });
}
/** Anflug des harten Schusses: kurze türkise Streifen (Farbe der Gegnerin), kommen von ihrem Schuh */
function wucht(c, x, y) { at(c, x, y, 0.2, 1, () => { for (const [dy, l, w] of [[-34, 90, 9], [0, 140, 13], [34, 90, 9]]) shape(c, poly([[62, dy - w], [84 + l, dy], [62, dy + w]]), linX(c, 60, 84 + l, [[0, "#ffffff"], [0.45, "#22d3ee"], [1, "#0fa3c4"]]), INK, 6); }); }
/** Schnecke, die gemütlich auf dem Ball mitfährt: das Zeichen für „ganz sanft“ */
function schnecke(c, x, y, g, t) {
  at(c, x, y, -0.06 + Math.sin(t * 3) * 0.04, g, () => {
    for (const a of [-40, -26]) { c.beginPath(); c.moveTo(-28, -22); c.lineTo(a, -50); strich(c, 11, INK); strich(c, 4, "#ffe08a"); shape(c, ell(a, -52, 6), "#fff", INK, 4); }
    shape(c, c => { c.moveTo(44, 2); c.lineTo(-30, 2); c.bezierCurveTo(-52, 0, -48, -34, -30, -32); c.bezierCurveTo(-14, -30, -18, -14, 0, -12); c.quadraticCurveTo(28, -12, 44, 2); c.closePath(); }, "#ffe08a", INK, 5);
    shape(c, ell(10, -26, 25), lin(c, -50, 0, [[0, "#ffb562"], [1, "#e0641c"]]), INK, 5); c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.42, r = 18 - i * 0.66; c[i ? "lineTo" : "moveTo"](10 + Math.cos(a) * r, -26 + Math.sin(a) * r); } strich(c, 4, "#8a3510");
    c.beginPath(); c.arc(-36, -15, 6, 0.3, PI - 0.4); strich(c, 3.5, INK);
  });
}
/** Nebenbild: sanft angerollt, die Blase platzt, ihr Rest hängt im Tor und als Schnurrbart an der Gegnerin */
function nebenbild(c, t) {
  const X = 1196, Y = -254, B = 552, H = 292, rahmen = box(X, Y, B, H, 28), fy = Y + 262;
  c.beginPath(); rahmen(c); strich(c, 24, INK); strich(c, 13, "#fff");
  inside(c, rahmen, () => {
    c.fillStyle = "#c9f4ee"; c.fillRect(X, Y, B, H); c.fillStyle = "#56c08c"; c.fillRect(X, Y + 214, B, 90); c.fillStyle = "#7bd6a4"; c.fillRect(X, Y + 214, B, 10);
    const tx = X + 58, ty = fy - 170;
    c.beginPath(); for (let k = 0; k < 6; k++) { c.moveTo(X - 14 + k * 14, ty); c.lineTo(X - 14 + k * 14, fy); c.moveTo(X, ty + k * 30); c.lineTo(tx, ty + k * 30); } strich(c, 3, "rgba(255,255,255,.95)");
    // Rest derselben Blase: aufgerissene Schale, die noch aus dem Tor quillt
    const px = X + 176, py = Y + 140, fetzen = c => { c.moveTo(X - 20, ty + 20); c.lineTo(tx + 10, ty + 20); for (const [a, b] of [[104, 60], [92, 18], [134, 46], [160, 8], [182, 50], [226, 12], [234, 62], [288, 50], [262, 96], [304, 130], [258, 152], [284, 204], [232, 194], [212, 238], [180, 204], [142, 250], [126, 214], [78, 262]]) c.lineTo(X + a, Y + b); c.lineTo(X - 20, fy); c.closePath(); };
    shape(c, fetzen, lin(c, Y + 10, fy, [[0, "#ffb3d6"], [0.5, "#ff8fc0"], [1, "#e34b98"]]), INK, 7);
    c.beginPath(); c.moveTo(X + 84, Y + 122); c.quadraticCurveTo(X + 78, Y + 170, X + 92, Y + 206); strich(c, 10, "rgba(255,236,246,.9)");
    shape(c, star(px + 4, py - 6, 96, 66, 11, -1.4, 0.72), "#fff6c9", INK, 6);
    c.beginPath(); c.moveTo(X - 10, ty); c.lineTo(tx, ty); c.lineTo(tx, fy); strich(c, 18, INK); strich(c, 9, "#eef4ff");
    for (const [a, b, r] of [[318, 40, 10], [336, 84, 7], [262, 24, 6], [66, 34, 9], [326, 166, 7]]) shape(c, ell(X + a, Y + b, r), "#ff8fc0", INK, 4.5);
    at(c, px + 4, py + 12, -0.1, 1, () => { c.font = "54px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = 13; c.strokeStyle = INK; c.strokeText("PLOPP", 0, 0); c.fillStyle = "#ff5fa8"; c.fillText("PLOPP", 0, 0); });
    const nx = X + 474, ny = Y + 134;
    K.drawWornShoe(c, undefined, nx, ny + 92, 31, -1, "#22d3ee", 0, t); K.drawHead(c, "nala", nx, ny, 66, { dir: -1, mood: "", look: PI * 0.8, t });
    at(c, nx, ny, 0, 1.24, () => shape(c, c => { c.moveTo(-7, 12); c.bezierCurveTo(-22, 4, -40, 12, -60, -2); c.bezierCurveTo(-58, 34, -22, 38, -7, 24); c.bezierCurveTo(8, 38, 44, 34, 46, -2); c.bezierCurveTo(26, 12, 8, 4, -7, 12); c.closePath(); }, lin(c, 0, 34, [[0, "#ffb9d8"], [1, "#f262a8"]]), INK, 5));
    for (const [a, w] of [[0, 5], [18, 4], [34, 3]]) { c.beginPath(); c.arc(X + 344, Y + 236, 42 + a * 0.6, -0.5 + a * 0.004, 0.35); strich(c, w, "rgba(255,255,255,.9)"); }
    K.drawBall(c, "klassik", X + 344, Y + 236, 34, 0.4, 1, null, { t }); schnecke(c, X + 344, Y + 204, 1, t);
  });
}
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),   // Figuren zeichnet der Aufbau groß
  hinten(c, s) {
    const t = s.t; strasse(c, t); c.fillStyle = "rgba(140,226,214,.42)"; c.fillRect(-300, FT, W + 600, 420); shape(c, box(-100, FT - 8, W + 200, 14, 0), "#f2e2bf", INK, 4);
    [790, 868, 946, 1024, 1102, 1180].forEach((x, i) => fan(c, x, FT + 4, 0.66 + (i % 3) * 0.06, i, t));   // unter dem Bogen, abseits der Flugbahn
  },
  vorn(c, s) { riesenblase(c, s.t); },
  ganzvorn(c, s) {
    const t = s.t, [x, y] = BALL; latte(c); rueckweg(c, t); wucht(c, x, y);
    at(c, x, y, WI, 0.88, () => K.drawBall(c, "klassik", 0, 0, 60, 0.4, 1, null, { t }), 1.1);
    gegnerin(c, 1130, 528, t); nebenbild(c, t);
    K.drawWornShoe(c, undefined, BX + 2, 117, 38, 1, "#ff6b1a", 0, t); K.drawHead(c, "idee", BX, -32, 88, { dir: 1, mood: "happy", look: 0.4, t });
  },
};
export default { name: "Kugel-Karla", satz: "Ein Kaugummiautomat, der grundsätzlich die falsche Farbe herausgibt.", char: { skin: "#c6effa", hair: "#e62a3d", acc: "#ff8fc0" }, stil, superName: "Kaugummiblase", superSatz: "Eine Blase verschließt ihr Tor. Harte Schüsse federn zurück, sanfte lassen sie platzen.", superFarbe: "#ff8fc0", superbild };
