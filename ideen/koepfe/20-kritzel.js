// Kritzel: eine lebende Kinderzeichnung aus Wachsmalstift. Super: Er malt mit viel zu langem Arm ein zweites Tor aufs Feld, und es zählt.
import * as K from "../kit.js";
const { INK, TAU, W, G, M, FT, at, blit, box, ell, glow, inside, layer, lin, linX, poly, rng, shape, star, strich } = K;
const PI = Math.PI, O = ["#ff9a2e", "#f97a10", "#ffb95e"], BLAU = "#1f6bff", BLAU2 = "#0d3fc4", ROT = "#e8262f", GELB = "#ffcf1f", PAPIER = "#fffdf4", ROSA = "#ff7fa0", GRUEN = "#2fae4c";

// ---------- Wachsmalstift ----------
const rund = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[p.length - 1]); };
/** Strich mit Wachsstruktur; weiss: nur der Sticker-Rand darunter */
function wachs(c, p, w, col, n = 1, weiss = 0, korn = 1) {
  c.lineJoin = c.lineCap = "round";
  if (weiss) { c.beginPath(); rund(c, p); strich(c, w + weiss, "#fff"); return; }
  const z = rng(n * 7919 + 13), zieh = (dx, dy, b, f, a, d) => { c.save(); c.globalAlpha *= a; c.translate(dx, dy); if (d) { c.setLineDash(d); c.lineDashOffset = z(0, w * 4); } c.beginPath(); rund(c, p); strich(c, b, f); c.restore(); };
  zieh(0, 0, w * 0.86, col, 1);
  for (let i = 0; i < 3; i++) zieh(z(-0.2, 0.2) * w, z(-0.2, 0.2) * w, w * 0.62, col, 1, [z(0.3, 1.6) * w, z(0.9, 1.7) * w]);
  c.lineCap = "butt";
  for (let i = 0; i < 4 * korn; i++) zieh(z(-0.36, 0.36) * w, z(-0.36, 0.36) * w, w * z(0.06, 0.13), PAPIER, 0.75, [z(0.1, 0.5) * w, z(0.4, 1.5) * w, z(0.05, 0.2) * w, z(0.3, 0.9) * w]);
  c.lineCap = "round";
}
const umriss = (c, p, w) => { c.lineCap = c.lineJoin = "round"; c.beginPath(); rund(c, p); strich(c, w, INK); };
/** Wackliger Ring, zieht über das Ende hinaus */
function ring(x, y, rx, ry, n, wack = 0.03, mehr = 0.5, n0 = 0) { const z = rng(n * 131 + 7), p = [], N = 18, a0 = z(0, 6); for (let i = 0; i <= N * (1 + mehr / TAU); i++) { const a = n0 + a0 * 0 + i / N * TAU, k = 1 + z(-wack, wack) + i / N * 0.03; p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return p; }
/** Hin und her gekritzelt, in eine Ellipse, über den Rand hinaus */
function schraff(x, y, rx, ry, w, dicht, n, ueber = 0.1) {
  const z = rng(n * 17 + 3), p = [], ca = Math.cos(w), sa = Math.sin(w); let s = 1;
  for (let v = -0.99; v < 1; v += dicht) { const h = Math.sqrt(Math.max(0, 1 - v * v)); for (const q of [s, -s]) { const u = q * (h + z(-0.02, ueber)), vv = v + (q === s ? 0 : dicht * 0.5) + z(-0.02, 0.02); p.push([x + (u * ca - vv * sa) * rx, y + (u * sa + vv * ca) * ry]); p.push([x + ((u + q * 0.02) * ca - (vv + dicht * 0.2) * sa) * rx, y + ((u + q * 0.02) * sa + (vv + dicht * 0.2) * ca) * ry]); } }
  return p;
}
const spirale = (x, y, r, um, n = 0) => { const p = []; for (let i = 0; i <= um * 10; i++) { const a = n + i / 10 * TAU, k = i / (um * 10); p.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]); } return p; };

// ---------- Kopf (Radius = 1, Blick nach rechts) ----------
const HAAR = { "": [[-0.52, -0.8, -0.72, -1.3], [-0.26, -0.92, -0.34, -1.52], [0.02, -0.97, 0.04, -1.42], [0.3, -0.92, 0.42, -1.55], [0.55, -0.8, 0.82, -1.24]],
  happy: [[-0.52, -0.8, -0.84, -1.42], [-0.26, -0.92, -0.44, -1.66], [0.02, -0.97, 0.02, -1.74], [0.3, -0.92, 0.46, -1.66], [0.55, -0.8, 0.84, -1.36]],
  sad: [[-0.5, -0.8, -1.0, -0.62], [-0.26, -0.92, -0.72, -1.0], [0.02, -0.97, -0.2, -1.2], [0.3, -0.92, 0.68, -1.02], [0.55, -0.8, 1.02, -0.6]],
  angry: [[-0.52, -0.8, -0.98, -1.12], [-0.26, -0.9, -0.5, -1.4], [0.02, -0.95, 0.06, -1.3], [0.3, -0.9, 0.62, -1.42], [0.55, -0.8, 1.02, -1.08]] };
/** Strichmännchenarm: Schulter, Ellbogen, Hand, Fingerrichtung */
const ARM = { "": [[-0.94, 0.46, -1.52, 0.5, -1.56, -0.42, -1.65], [0.96, 0.46, 1.24, 0.72, 1.46, 0.5, -0.75]], happy: [[-0.94, 0.3, -1.5, 0.2, -1.5, -0.66, -1.65], [0.96, 0.3, 1.46, 0.3, 1.5, -0.3, -1.4]],
  sad: [[-0.94, 0.46, -1.3, 0.6, -1.34, 1.0, 1.7], [0.94, 0.46, 1.28, 0.6, 1.34, 1.02, 1.4]], angry: [[-0.96, 0.44, -1.42, 0.7, -1.46, 0.2, -1.6], [0.98, 0.44, 1.4, 0.66, 1.46, 0.14, -1.5]] };
function arme(c, m, n, B, nur) {
  ARM[m].forEach(([x, y, a, b, u, v, r], i) => {
    if (nur !== undefined && nur !== i) return;
    wachs(c, [[x, y], [a, b], [u, v]], 0.13, O[1], n + i, B);
    if (m === "angry") wachs(c, spirale(u, v - 0.06, 0.2, 2.6, i), 0.1, ROT, n + 5 + i, B);
    else for (let k = -1.5; k <= 1.5; k++) { const w = r + k * 0.56, l = 0.23 + (Math.abs(k) < 1 ? 0.05 : 0); wachs(c, [[u, v], [u + Math.cos(w) * l, v + Math.sin(w) * l]], 0.1, O[1], n + k + 1.5 + 9 * i, B, 0.5); }
  });
}
function eckSonne(c, n, t, B) {
  const X = 1.22, Y = -1.3; for (let i = 0; i < 7; i++) { const a = 0.75 + i * 0.36 + Math.sin(t * 2) * 0.05, l = i % 2 ? 0.92 : 0.78; wachs(c, [[X + Math.cos(a) * 0.52, Y + Math.sin(a) * 0.52], [X + Math.cos(a) * l, Y + Math.sin(a) * l]], 0.1, GELB, n + i, B); }
  const f = schraff(X, Y, 0.38, 0.38, 0.5, 0.36, 4, 0.05); wachs(c, f, 0.14, GELB, n + 9, B); if (!B) wachs(c, ring(X, Y, 0.4, 0.4, 3, 0.03), 0.06, "#e88a00", n);
}
let malt = false;   // im Superbild malt der rechte Arm gerade
function koerper(c, m, n, B, t) {
  const nass = m === "sad", col = nass ? "#ffa85a" : O[0];
  if (m === "happy" && !malt) eckSonne(c, n, t, B);
  // Ohren: eins groß, eins klein
  for (const [x, y, rx, ry, q] of [[-1.04, -0.06, 0.23, 0.3, 1], [1.03, 0.0, 0.14, 0.18, 2]]) { if (B) { c.beginPath(); rund(c, ring(x, y, rx, ry, q)); c.fillStyle = "#fff"; c.fill(); wachs(c, ring(x, y, rx, ry, q), 0.09, INK, q, B); } else { shape(c, ell(x, y, rx, ry), PAPIER, null); wachs(c, schraff(x, y, rx * 0.95, ry * 0.95, -0.9, 0.42, q, 0.02), 0.13, col, n + q); wachs(c, ring(x, y, rx, ry, q + n % 3, 0.04), 0.075, INK, q); wachs(c, spirale(x, y, rx * 0.45, 1.3, q), 0.05, O[1], q, 0, 0.5); } }
  HAAR[m].forEach(([x, y, a, b], i) => { const k = nass ? 0.32 : 0.06 * (i % 2 ? 1 : -1); wachs(c, [[x, y], [(x + a) / 2 + (nass ? 0 : k), (y + b) / 2 - (nass ? k : 0)], [a, b]], 0.13, m === "angry" ? BLAU2 : BLAU, n + i, B); });
  arme(c, m, n, B, malt ? 0 : undefined);
  if (B) { shape(c, ell(0, 0, 1.14, 1.13), "#fff", null); wachs(c, schraff(0, 0, 0.98, 0.98, -0.62, 0.17, 5), 0.17, O[0], 1, B); if (nass) for (const [x, l] of LAUF) { c.beginPath(); c.moveTo(x, 0.7); c.lineTo(x, l); strich(c, 0.17 + B, "#fff"); } if (m === "angry") wut(c, n, B); return; }
  shape(c, ell(0, 0, 1.03, 1.02), PAPIER, null);
  if (nass) {   // Wasserfarbe: das Orange verschwimmt und läuft
    shape(c, ell(0, 0, 1.0, 0.99), "rgba(255,176,98,.75)", null); c.save(); c.globalAlpha *= 0.55; wachs(c, schraff(0, 0, 0.94, 0.94, -0.62, 0.17, 5), 0.16, O[0], n + 3); c.restore();
    for (const [x, l, f] of LAUF) { c.beginPath(); c.moveTo(x, 0.55); c.lineTo(x, l - 0.03 + Math.sin(t * 2 + x * 9) * 0.02); strich(c, 0.2, f); shape(c, ell(x, l, 0.1, 0.12), f, null); shape(c, ell(x - 0.03, l - 0.02, 0.025, 0.05), "rgba(255,255,255,.8)", null); }
    for (const [x, y, r] of [[-0.62, 0.5, 0.36], [0.62, 0.55, 0.3], [0.1, -0.7, 0.3]]) { shape(c, ell(x, y, r, r * 0.8), "rgba(255,214,160,.55)", null); c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); strich(c, 0.025, "rgba(230,110,30,.5)"); }
  } else { wachs(c, schraff(0, 0, 0.98, 0.98, -0.62, 0.17, 5), 0.165, col, n + 3); wachs(c, schraff(0.02, 0.42, 0.86, 0.5, -0.5, 0.34, 8, 0.02), 0.11, O[1], n + 4, 0, 0.6); }
  // Kontur doppelt gezogen
  wachs(c, ring(0, 0, 1, 0.99, 11 + n % 3, 0.022, 0.4, -1.2), 0.095, INK, n, 0, 0.6); c.save(); c.globalAlpha *= 0.9; wachs(c, ring(0.03, 0.02, 0.95, 1.01, 21 + n % 3, 0.035, 0.9, 0.8), 0.045, INK, n + 1, 0, 0); c.restore();
}
const LAUF = [[-0.72, 1.12, "#ff9a3c"], [-0.3, 1.34, "#4aa8ff"], [0.16, 1.18, "#ffa64d"], [0.5, 1.42, "#4aa8ff"], [0.8, 1.02, "#ff9a3c"]];
function wut(c, n, B) {   // rot überkritzelt, weit über den Rand
  const z = rng(77 + n % 3), p = []; let s = 1; for (let i = 0; i < 15; i++) { s = -s; p.push([s * z(0.85, 1.22), -1.02 + i * 0.145 + z(-0.09, 0.09)]); p.push([s * z(0.6, 1.0), -0.96 + i * 0.145]); } wachs(c, p, 0.12, ROT, n + 2, B);
  if (!B) { c.save(); c.globalAlpha *= 0.9; wachs(c, ring(0.02, 0.1, 0.85, 0.74, 5 + n % 3, 0.13, 5), 0.09, "#c4101c", n); c.restore(); }
}
/** Auge als Kinderkringel */
function kringel(c, x, y, r, px, py, n, pup = 0.46) { shape(c, ell(x, y, r, r * 1.05), "#fff", null); wachs(c, ring(x, y, r, r * 1.05, n, 0.04, 1.2), 0.07, INK, n, 0, 0.3); wachs(c, spirale(x + px * r, y + py * r, r * pup, 2.2), r * 0.26, BLAU, n, 0, 0); shape(c, ell(x + px * r, y + py * r, r * pup * 0.62), INK, null); shape(c, ell(x + px * r - r * 0.12, y + py * r - r * 0.16, r * 0.14), "#fff", null); }
function gesicht(c, m, n, o, dir, t) {
  const look = o.look ?? 0, lx = Math.cos(look) * dir * 0.3, ly = Math.sin(look) * 0.28, A = [-0.28, -0.12, 0.33], B = [0.5, -0.2, 0.21];
  if (m !== "sad" && m !== "angry") { wachs(c, spirale(-0.58, 0.36, 0.17, 2.6), 0.055, ROSA, 3, 0, 0.3); wachs(c, spirale(0.76, 0.28, 0.13, 2.4), 0.055, ROSA, 4, 0, 0.3); }
  if (m === "happy") {
    for (const [x, y, r] of [A, B]) { shape(c, ell(x, y, r, r), "#fff", null); wachs(c, [[x - r * 0.95, y + r * 0.35], [x - r * 0.7, y - r * 0.75], [x + r * 0.1, y - r * 1.05], [x + r * 0.8, y - r * 0.6], [x + r * 0.95, y + r * 0.4]], 0.12, INK, 2, 0, 0.4); }
    const mu = c => { c.moveTo(-0.42, 0.26); c.quadraticCurveTo(0.2, 0.36, 0.66, 0.12); c.bezierCurveTo(0.66, 0.68, 0.36, 0.86, 0.08, 0.84); c.bezierCurveTo(-0.22, 0.82, -0.42, 0.56, -0.42, 0.26); c.closePath(); };
    shape(c, mu, "#b3122a", null); inside(c, mu, () => { wachs(c, schraff(0.14, 0.86, 0.3, 0.24, 0.2, 0.4, 3), 0.1, ROSA, 3); shape(c, poly([[-0.3, 0.2], [0.02, 0.24], [0, 0.45], [-0.26, 0.45]]), "#fff", INK, 0.05); shape(c, poly([[0.26, 0.2], [0.5, 0.14], [0.48, 0.36], [0.28, 0.4]]), "#fff", INK, 0.05); }); shape(c, mu, null, INK, 0.085);
    return;
  }
  if (m === "sad") {
    for (const [x, y, r] of [A, B]) { c.fillStyle = "rgba(74,168,255,.75)"; c.beginPath(); c.moveTo(x - r * 0.6, y); c.lineTo(x - r * 0.5, 1.02 - Math.abs(x) * 0.25); c.quadraticCurveTo(x, 1.2 - Math.abs(x) * 0.25, x + r * 0.4, 1.0 - Math.abs(x) * 0.25); c.lineTo(x + r * 0.6, y); c.fill(); kringel(c, x, y, r, 0.05, 0.36, 4, 0.5); shape(c, ell(x - r * 0.35, y + r * 0.75, r * 0.4, r * 0.28), "rgba(120,200,255,.9)", null); }
    wachs(c, [[-0.62, -0.42], [-0.36, -0.62], [-0.08, -0.66]], 0.085, INK, 2, 0, 0.4); wachs(c, [[0.34, -0.6], [0.56, -0.58], [0.74, -0.38]], 0.085, INK, 3, 0, 0.4);
    wachs(c, [[-0.18, 0.62], [-0.06, 0.46], [0.08, 0.56], [0.2, 0.42], [0.34, 0.52], [0.46, 0.38], [0.52, 0.56]], 0.095, INK, 4, 0, 0.3); return;
  }
  if (m === "angry") {
    kringel(c, ...A, 0.24, 0.14, 4, 0.36); kringel(c, ...B, 0.0, 0.14, 5, 0.36);
    wachs(c, [[-0.78, -0.66], [-0.4, -0.46], [0.02, -0.22]], 0.17, INK, 2, 0, 0.5); wachs(c, [[0.26, -0.24], [0.5, -0.42], [0.82, -0.68]], 0.17, INK, 3, 0, 0.5);
    const mu = poly([[-0.4, 0.36], [0.6, 0.26], [0.66, 0.66], [-0.34, 0.74]]); shape(c, mu, "#fff", INK, 0.085); c.beginPath(); c.moveTo(-0.38, 0.55); for (let i = 1; i <= 8; i++) c.lineTo(-0.38 + i * 0.125, (i % 2 ? 0.42 : 0.62) - i * 0.01); strich(c, 0.065, INK); return;
  }
  if (o.blink) for (const [x, y, r] of [A, B]) { shape(c, ell(x, y, r), "#fff", INK, 0.06); wachs(c, [[x - r, y], [x, y + 0.04], [x + r, y]], 0.08, INK, 1, 0, 0); }
  else { kringel(c, ...A, lx + 0.06, ly, 4); kringel(c, ...B, lx, ly, 5); }
  wachs(c, [[0.16, -0.02], [0.3, 0.14], [0.12, 0.16]], 0.07, O[1], 2, 0, 0);
  wachs(c, [[-0.3, 0.38], [-0.12, 0.66], [0.22, 0.72], [0.52, 0.56], [0.7, 0.22]], 0.105, INK, 6, 0, 0.3); wachs(c, [[0.62, 0.2], [0.72, 0.2], [0.8, 0.27]], 0.07, INK, 7, 0, 0);
  shape(c, poly([[0.06, 0.7], [0.26, 0.69], [0.23, 0.87], [0.08, 0.86]]), "#fff", INK, 0.05);
}
let alt = 1;
const stil = {
  back(c, ch, x, y, r, dir, lw, o) { alt = c.globalAlpha; c.globalAlpha = 0; },                    // den glatten Standardkopf weglassen
  face: { eye: "slim", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    c.globalAlpha = alt; const m = o.mood || (o.effort ? "angry" : ""), t = o.t || 0, n = 1 + Math.floor(t * 2.4) % 3;   // neu gezeichnet wie im Daumenkino
    at(c, x, y, 0, dir * r, () => { koerper(c, m, n, 0.19, t); koerper(c, m, n, 0, t); if (m === "angry") wut(c, n, 0); gesicht(c, m, n, o, dir, t); }, r);
  },
};

// ---------- Kulisse: Malecke im Kindergarten ----------
const R = { x0: -60, x1: W + 60, y0: -420, y1: 760 };
function blattPapier(c, x, y, w, h, r, fn) { at(c, x, y, r, 1, () => { shape(c, box(-w / 2 + 6, -h / 2 + 9, w, h, 3), "rgba(80,50,20,.28)", null); shape(c, box(-w / 2, -h / 2, w, h, 3), "#fffaf0", "#6d5a4c", 3.5); c.save(); c.globalAlpha = 0.72; inside(c, box(-w / 2, -h / 2, w, h, 3), fn); c.restore(); shape(c, ell(0, -h / 2 + 12, 9), "#ff6a5a", "#6d2a2a", 3.5); }); }
function raum(c) {
  c.fillStyle = lin(c, -300, FT, [[0, "#8fd3cf"], [1, "#cdeee2"]]); c.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  c.fillStyle = "rgba(255,255,255,.16)"; for (let x = -60; x < W + 60; x += 120) c.fillRect(x, R.y0, 60, 800);
  // Pinnwand rechts, blass und klein: zwei Bilder, ausserhalb des Armbogens
  shape(c, box(1462, -186, 262, 416, 12), "#c79a74", "#4d5a72", 5); shape(c, box(1478, -170, 230, 384, 5), "#ecd3ac", "#a98863", 3);
  at(c, 1590, -78, 0, 0.8, () => blattPapier(c, 0, 0, 210, 210, -0.05, () => { ["#e8443a", "#ff9a2e", "#ffd23f", "#3fb85a", "#3f86ff", "#9a5be0"].forEach((f, i) => { const p = []; for (let k = 0; k <= 12; k++) { const a = PI + k / 12 * PI; p.push([Math.cos(a) * (88 - i * 10), 62 + Math.sin(a) * (108 - i * 11)]); } wachs(c, p, 9, f, i); }); }));
  at(c, 1594, 114, 0, 0.8, () => blattPapier(c, 0, 0, 216, 208, 0.05, () => { [[-58, 0, 30, "#ff9a2e"], [8, 14, 24, "#e85fa0"], [66, 26, 18, "#7a5be0"]].forEach(([x, y, r, f], i) => { const q = "#4b3b60"; wachs(c, schraff(x, y, r, r, -0.5, 0.36, i, 0.05), 7, f, i); wachs(c, ring(x, y, r, r, i), 5, q, i); for (const s of [-1, 1]) { wachs(c, [[x + s * r * 0.5, y + r], [x + s * r * 0.7, 84]], 5, q, i); wachs(c, [[x + s * r * 0.9, y + 4], [x + s * r * 1.15, y - r], [x + s * r * 1.02, y - r * 2]], 5, q, i); } shape(c, ell(x - r * 0.3, y - 5, 4), "#33274a", null); shape(c, ell(x + r * 0.35, y - 5, 3), "#33274a", null); shape(c, c => { c.arc(x, y + r * 0.2, r * 0.42, 0, PI); c.closePath(); }, "#b3122a", "#33274a", 3); }); }));
  c.fillStyle = "rgba(205,238,226,.34)"; c.fillRect(1458, -190, 270, 424);
  // Fenster links
  shape(c, box(28, -196, 250, 330, 12), "#fff", INK, 6); for (const [x, y] of [[44, -180], [160, -180], [44, -18], [160, -18]]) { shape(c, box(x, y, 102, 138, 5), lin(c, -180, 130, [[0, "#7fcbff"], [1, "#d8f4ff"]]), "#6b87a8", 4); } inside(c, box(44, -18, 218, 138, 5), () => { shape(c, ell(90, 128, 90, 50), "#7fcf6a", null); shape(c, ell(230, 132, 90, 62), "#63b95a", null); }); shape(c, box(18, 130, 270, 20, 6), "#f2e4cf", INK, 5);
  // Bank und Sockel
  shape(c, box(-80, 262, W + 160, 74, 0), lin(c, 262, 336, [[0, "#f5dcb0"], [1, "#d9ad78"]]), INK, 6);
  K.boden(c, R, "#a7dc86", "#97d079", "rgba(255,255,255,.75)", "#2c5a3a");
}
const bez = (a, b, d, e, n) => { const q = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; q.push([0, 1].map(j => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * d[j] + u * u * u * e[j])); } return q; };
/** Linie in gleich lange Schritte teilen */
function schritte(q, d) { const p = [q[0]]; let rest = d; for (let i = 1; i < q.length; i++) { let [x, y] = q[i - 1]; const [u, v] = q[i]; let l = Math.hypot(u - x, v - y); while (l >= rest) { x += (u - x) * rest / l; y += (v - y) * rest / l; p.push([x, y]); l -= rest; rest = d; } rest -= l; } return p; }
function flugspur(c, t) {   // Ballbahn mit großem Kringel, führt bis an den Ball
  const kreis = []; for (let i = 0; i <= 40; i++) { const a = PI / 2 - i / 40 * TAU; kreis.push([806 + Math.cos(a) * 76, 206 + Math.sin(a) * 76]); }
  const p = schritte([...bez([532, 662], [690, 668], [590, 282], [806, 282], 40), ...kreis, ...bez([806, 282], [930, 282], [1070, 300], [1168, 400], 40)], 7), n = p.length;
  c.lineCap = "round"; for (const [dw, col] of [[11, INK], [0, "#fff06a"]]) for (let i = (n - 1) % 7; i + 4 < n; i += 7) { const k = i / n; c.beginPath(); c.moveTo(...p[i]); for (let j = 1; j < 5; j++) c.lineTo(...p[i + j]); strich(c, 8 + k * 7 + dw, col); }
}
const FUSS = 642, BALL = [1204, 440];   // beide Pfosten stehen auf derselben Linie
function gemaltesTor(c, n, t) {
  const z = rng(31), zz = rng(44), netz = (p, i, w = 7, f = "#3d84ff") => { wachs(c, p, w + 7, "rgba(255,255,255,.75)", i, 0, 0); wachs(c, p, w, f, n + i, 0, 0.6); };
  for (let i = 0; i < 9; i++) wachs(c, [[1350, 330 + i * 26], [1230, 336 + i * 27], [1100 + Math.max(0, i - 4) * 22 + zz(-24, 24), 340 + i * 26]], 9, "rgba(255,255,255,.55)", i, 0, 0);   // nur ein Hauch Papierweiß
  // Rückwand, vom Ball ausgebeult
  const beule = ([x, y]) => { const a = x - BALL[0], b = y - BALL[1], d = Math.hypot(a, b) || 1, k = 46 * Math.exp(-(d * d) / 11000); return [x + a / d * k, y + b / d * k + k * 0.25]; }, faden = (a, b, i, w, f) => { const p = []; for (let k = 0; k <= 12; k++) p.push(beule([a[0] + (b[0] - a[0]) * k / 12 + zz(-2, 2), a[1] + (b[1] - a[1]) * k / 12 + zz(-2, 2)])); netz(p, i, w, f); };
  const H = { l: 1066, r: 1346, o: 334, u: 580 };
  for (let i = 1; i < 7; i++) { const x = H.l + i * 40; faden([x + z(-4, 4), H.o], [x + z(-5, 5), i < 2 ? 470 : i < 3 ? 520 : H.u], i); }
  for (let i = 1; i < 6; i++) { const y = H.o + i * 42; faden([H.l + Math.max(0, i - 3) * 36, y + z(-4, 4)], [H.r, y + z(-6, 6)], i + 20); }
  // krumme Seitentiefe: schräge Linien von den vorderen Pfosten nach hinten
  for (let i = 1; i < 6; i++) { const u = i / 6; netz([[1396, 252 + u * 386], [1372, 296 + u * 314 + z(-6, 6)], [H.r, H.o + u * 246]], i + 40); if (i < 3) netz([[990, 296 + u * 340], [1030, 318 + u * 290], [H.l, H.o + u * 240]], i + 50); }
  for (let i = 1; i < 7; i++) netz([[990 + i * 58, 290 - i * 7], [1040 + i * 50, 312 - i * 2], [H.l + i * 40, H.o]], i + 60);
  faden([H.l, 468], [H.l, H.o], 70, 13, BLAU); faden([H.l - 6, H.o], [H.r + 4, H.o - 4], 71, 13, BLAU); faden([H.r, H.o - 4], [H.r, H.u], 72, 13, BLAU); faden([1160, H.u], [H.r + 4, H.u], 73, 13, BLAU);
  netz([[1398, 246], [1370, 296], [H.r, H.o]], 74, 13, BLAU); netz([[1398, FUSS - 4], [1374, 606], [H.r, H.u]], 75, 13, BLAU); netz([[988, 288], [1028, 318], [H.l, H.o]], 76, 13, BLAU);
  // verwischt: Netz und Pfosten schmieren unter dem Schuh weg
  const zf = rng(8); c.save(); c.lineCap = "round";
  for (let i = 0; i < 9; i++) { const y = 486 + i * 17, a = 1130 + zf(-10, 50) + i * 5, l = 170 + zf(0, 60); c.strokeStyle = linX(c, a, a - l, [[0, "rgba(120,170,255,0)"], [0.35, "rgba(120,175,255,.7)"], [0.75, "rgba(45,118,255,.9)"], [1, "rgba(45,118,255,0)"]]); c.lineWidth = zf(12, 22); c.beginPath(); c.moveTo(a, y); c.bezierCurveTo(a - l * 0.3, y - 12, a - l * 0.6, y + 14, a - l, y + zf(-4, 8)); c.stroke(); }
  c.restore();
  const st = p => { wachs(c, p, 42, "#fff", 1, 0, 0); wachs(c, p, 30, BLAU2, n); wachs(c, p, 21, BLAU, n + 1); };
  st([[1000, 462], [994, 380], [986, 270]]); st([[1018, FUSS], [1014, 616]]);                 // linker Pfosten: Mitte schon weg, der Fuß steht noch
  st([[1398, FUSS], [1388, 540], [1404, 400], [1396, 250], [1404, 176]]);                    // rechter Pfosten: oben zu lang
  st([[958, 292], [1100, 262], [1230, 268], [1330, 240]]);                                   // Latte, der letzte Strich ist noch offen
  for (let i = 0; i < 14; i++) shape(c, ell(zf(930, 1080), zf(480, 640), zf(3, 8)), i % 3 ? BLAU : "#8dbbff", null);
}
function riesenstift(c, x, y, rot, g, n) {
  at(c, x, y, rot, g, () => {
    const griff = hand(c, n);
    const ko = box(-34, -330, 68, 262, 8), sp = poly([[-30, -70], [30, -70], [13, -8], [-9, -8]]);
    for (const p of [ko, sp]) { c.beginPath(); p(c); strich(c, 24, "#fff"); }
    shape(c, sp, linX(c, -30, 30, [[0, "#6ea6ff"], [0.5, BLAU], [1, BLAU2]]), INK, 7); shape(c, ko, linX(c, -34, 34, [[0, "#6ea6ff"], [0.45, "#2f78ff"], [1, "#0d3fc4"]]), INK, 7);
    inside(c, ko, () => { c.fillStyle = "#103a9e"; c.fillRect(-40, -300, 80, 12); c.fillRect(-40, -104, 80, 12); c.fillStyle = "#eaf2ff"; c.fillRect(-40, -276, 80, 160); c.fillStyle = "rgba(13,63,196,.2)"; c.fillRect(10, -276, 40, 160); }); c.beginPath(); rund(c, [[-20, -196], [-6, -222], [6, -176], [20, -204]]); strich(c, 8, BLAU); shape(c, ko, null, INK, 7); griff();
  });
}
/** Viel zu langer Kinderzeichnungsarm: krakelig, schraffiert über den Rand, mit Stickerrand */
function langerArm(c, n) {
  const p = schritte([...bez([470, 556], [566, 622], [572, 470], [558, 300], 40), ...bez([558, 300], [544, 60], [720, -70], [960, -76], 40), ...bez([960, -76], [1120, -84], [1240, -60], [1312, 34], 40)], 11), N = p.length, z = rng(60 + n), nor = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const neben = (h, w) => p.map(([x, y], i) => { const [a, b] = nor(i), k = h + z(-w, w) + Math.sin(i * 0.55 + h) * w * 0.8; return [x + a * k, y + b * k]; }).filter((_, i) => i % 2 === 0 || i === N - 1);
  const zack = []; for (let i = 0; i < N - 1; i++) { const [a, b] = nor(i), s = i % 2 ? 1 : -1, k = s * z(20, 34), v = s * 8; zack.push([p[i][0] + a * k + b * v, p[i][1] + b * k - a * v]); }
  c.lineJoin = c.lineCap = "round"; for (const q of [p]) { c.beginPath(); rund(c, q); strich(c, 82, "#fff"); }
  c.beginPath(); rund(c, p); strich(c, 40, PAPIER); wachs(c, p, 30, O[0], n, 0, 0.5); wachs(c, zack, 11, O[0], n + 3, 0, 0.8); wachs(c, neben(8, 3), 9, O[1], n + 6, 0, 0.6);
  for (const s of [-1, 1]) wachs(c, neben(s * 20, 2.6), 10, INK, n + s + 2, 0, 0.7); wachs(c, neben(17, 4), 4, INK, n + 8, 0, 0);
}
/** Krakelhand greift den Stift (Stift-Koordinaten): Handrücken links und Daumen dahinter; gibt die Finger zurück, die davor liegen */
function hand(c, n) {
  const F = [-214, -184, -154, -125].map((y, i) => [[-50, y + 6], [-12, y - 9 + i], [28, y - 3], [45 - (i === 3 ? 8 : 0), y + 7]]), D = [[-30, -206], [14, -238], [62, -240]], H = ell(-56, -168, 34, 60, 0.06), teil = (p, b, w = 25) => { c.lineCap = c.lineJoin = "round"; c.beginPath(); rund(c, p); strich(c, w + b, b > 20 ? "#fff" : INK); };
  for (const b of [36, 14]) { teil(D, b, 28); c.beginPath(); H(c); strich(c, b, b > 20 ? "#fff" : INK); }
  wachs(c, D, 27, O[0], n + 7, 0, 0.6); shape(c, H, O[0], null); wachs(c, schraff(-58, -168, 30, 56, -0.6, 0.24, 3, 0.04), 11, O[1], n, 0, 0.6);
  return () => { for (const p of F) teil(p, 14); c.save(); c.beginPath(); c.rect(-84, -224, 48, 112); c.clip(); shape(c, H, O[0], null); wachs(c, schraff(-58, -168, 30, 56, -0.6, 0.24, 3, 0.04), 11, O[1], n, 0, 0.6); c.restore(); F.forEach((p, i) => { teil(p, 13); wachs(c, p, 25, O[0], n + i, 0, 0.8); }); wachs(c, spirale(-62, -166, 15, 1.8), 5, O[1], n, 0, 0); };
}
/** Gekritzelter Jubel: Stern hinter dem Ball, TOR über der Latte */
function jubel(c, n, t) {
  const p = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU - 0.2, r = (i % 2 ? 78 : 134) + Math.sin(t * 6 + i) * 4; p.push([BALL[0] + Math.cos(a) * r, BALL[1] + Math.sin(a) * r]); }
  c.lineJoin = "round"; shape(c, poly(p), "rgba(255,214,40,.85)", null); wachs(c, schraff(BALL[0], BALL[1], 74, 74, -0.6, 0.2, 6, 0.1), 13, GELB, n, 0, 0.6); const ek = (w, f) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); strich(c, w, f); }; ek(17, "#fff"); ek(9, "#f08a00");
}
function torSchrift(c, n) {
  at(c, 1094, 166, -0.1, 1, () => { const B = [[[-108, -44], [-70, -48], [-30, -46]], [[-70, -46], [-72, 0], [-66, 44]], ring(8, 2, 32, 40, 4, 0.03, 0.3), [[62, 44], [60, 0], [62, -44]], [[60, -42], [116, -50], [112, 2], [66, 4]], [[72, 4], [94, 22], [116, 44]], [[146, -52], [144, -20], [143, 10]], [[142, 38], [143, 40], [144, 41]]]; B.forEach((p, i) => wachs(c, p, 17, "", i, 26)); B.forEach((p, i) => { c.beginPath(); rund(c, p); strich(c, 27, INK); }); B.forEach((p, i) => wachs(c, p, 17, ROT, n + i, 0, 0.7)); });
}
/** frische Wachskrümel an der Stiftspitze */
function kruemel(c, t) { const z = rng(12); for (let i = 0; i < 15; i++) { const a = z(-0.5, PI + 0.6), d = z(34, 92), g = z(8, 14); at(c, 1348 + Math.cos(a) * d, 244 + Math.sin(a) * d * 0.7 + Math.sin(t * 6 + i) * 3, z(0, 3), 1, () => { shape(c, box(-g, -g * 0.5, g * 2, g, 3), i % 3 ? BLAU : "#8dbbff", "#fff", 3); }); } }
function staunen(c, r, dir) { const x0 = dir * r * 0.14; for (const s of [-1, 1]) { shape(c, ell(x0 + s * r * 0.31, -r * 0.06, r * 0.27, r * 0.33), "#fff", INK, r * 0.06); shape(c, ell(x0 + s * r * 0.31 + dir * r * 0.11, -r * 0.1, r * 0.11), INK, null); shape(c, ell(x0 + s * r * 0.31 + dir * r * 0.07, -r * 0.15, r * 0.035), "#fff", null); } shape(c, ell(x0 + dir * r * 0.03, r * 0.49, r * 0.22, r * 0.24), "#7a1f2b", INK, r * 0.075); }
function signatur(c) {
  at(c, 1604, 214, -0.04, 0.56, () => {
    shape(c, box(-176, -44, 330, 84, 4), PAPIER, INK, 5);
    const s = (p, i) => wachs(c, p, 9, ["#e8262f", BLAU, GRUEN, "#e88a00", "#8a4be0", ROT, BLAU][i], i, 0, 0.5);
    s([[-150, -24], [-152, 22]], 0); s([[-122, -22], [-148, 0], [-120, 22]], 0); s([[-106, 20], [-106, -4], [-88, -8]], 1); s([[-72, -4], [-72, 20]], 2); shape(c, ell(-72, -20, 4), GRUEN, null); s([[-50, -24], [-50, 18], [-38, 20]], 3); s([[-62, -8], [-36, -8]], 3);
    s([[8, -14], [-22, -14.5], [-22, -14], [-21, -13], [8, 19], [8, 20], [7, 20], [-24, 20]], 4); // spiegelverkehrtes Z
    s([[20, 6], [40, 4], [38, -10], [22, -6], [22, 16], [42, 18]], 5); s([[56, -24], [56, 20]], 6);
    at(c, 112, -4, 0.2, 1, () => { shape(c, star(2, 4, 34, 16), "rgba(0,0,0,.25)", null); shape(c, star(0, 0, 34, 16), lin(c, -34, 30, [[0, "#ffe98a"], [1, "#f5a800"]]), INK, 5); shape(c, star(-3, -4, 14, 7), "rgba(255,255,255,.6)", null); });
  });
}
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),          // Figuren und Ball zeichnet der Aufbau groß
  hinten(c, s) { blit(c, layer("kritzel-raum", R.x0, R.y0, R.x1, R.y1, raum)); signatur(c); },
  vorn(c, s) {
    const t = s.t, n = 1 + Math.floor(t * 2.4) % 3;
    K.schatten(c, 394, 130, 0.25, 662); K.schatten(c, 832, 120, 0.25, 662);
    jubel(c, n, t); gemaltesTor(c, n, t); torSchrift(c, n); flugspur(c, t); langerArm(c, n); riesenstift(c, 1346, 246, 0.2, 1.16, n); kruemel(c, t);
    shape(c, ell(...BALL, 57), "#fff", null); shape(c, ell(...BALL, 52), "#fff", INK, 5); K.drawBall(c, "klassik", ...BALL, 50, t * 4, 1, null, { t });
    malt = true; at(c, 392, 486, -0.04, 1, () => { K.drawWornShoe(c, undefined, 26, 168, 48, 1, "#ff6b1a", -0.2, t); K.drawHead(c, "idee", 0, 0, 122, { dir: 1, mood: "happy", t, look: -0.4 }); }); malt = false;
    at(c, 836, 512, 0.08, 1, () => { K.drawHead(c, "nala", 0, 0, 98, { dir: 1, mood: "", t }); staunen(c, 98, 1); for (const [w, k] of [[11, INK], [0, "#4d90ff"]]) for (const q of [-1, 1]) wachs(c, [[14, 24], [14 + q * 20, 15], [14 + q * 40, 32], [14 + q * 60, 30], [14 + q * 66, 14], [14 + q * 54, 14]], 14, k, n + q + 2, w); K.drawWornShoe(c, undefined, 78, 108, 44, 1, "#22d3ee", 0.1, t); shape(c, ell(122, 122, 26, 8, 0.1), BLAU, null); });
    for (const [x, y, l] of [[716, 476, 32], [708, 514, 40], [716, 552, 32]]) { umriss(c, [[x, y], [x - l, y]], 17); c.beginPath(); c.moveTo(x, y); c.lineTo(x - l, y); strich(c, 8, "#fff"); }
  },
};
export default { name: "Kritzel", satz: "Gemalt von einem Fünfjährigen und sehr zufrieden damit.", char: { skin: O[0], hair: BLAU, acc: "#ff9a2e" }, stil, superName: "Selbst gemaltes Tor", superSatz: "Er malt ein zweites Tor mitten aufs Feld, und es zählt. Drüberlaufen verwischt es.", superFarbe: "#5aa2ff", superbild };
