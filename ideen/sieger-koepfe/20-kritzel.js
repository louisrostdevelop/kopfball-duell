// Kritzel: eine lebende Kinderzeichnung aus Wachsmalstift. Hinterm Ohr steckt immer der blaue Stummel. Super: Der Stummel wird riesig, der Arm viel zu lang, und das gemalte zweite Tor zählt.
import * as K from "../kit.js";
const { INK, TAU, W, M, FT, at, blit, box, ell, glow, inside, layer, lin, linX, poly, rng, shape, star, strich } = K;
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
let malt = false, stummel = true, zunge = false;   // im Superbild: rechter Arm malt gerade, Stummel steckt hinterm Ohr, Zunge vor Konzentration
/** Blauer Wachsmalstummel hinterm Ohr */
function ohrstift(c, n, B) {
  at(c, 0.86, -0.42, -0.42, 1, () => { const ko = box(-0.3, -0.13, 0.78, 0.26, 0.05), sp = poly([[0.46, -0.12], [0.46, 0.12], [0.74, 0.045], [0.74, -0.045]]); if (B) { for (const p of [ko, sp]) { c.beginPath(); p(c); strich(c, 0.1 + B, "#fff"); } return; }
    shape(c, sp, BLAU, INK, 0.07); shape(c, ko, BLAU, INK, 0.07); c.fillStyle = "#fbf6ea"; c.fillRect(0.06, -0.1, 0.28, 0.2); c.fillStyle = "#8fbcff"; c.fillRect(-0.26, -0.1, 0.7, 0.05); c.fillStyle = "rgba(10,40,140,.35)"; c.fillRect(-0.26, 0.04, 0.7, 0.06); });
}
function koerper(c, m, n, B, t) {
  const nass = m === "sad", col = nass ? "#ffa85a" : O[0];
  if (m === "happy" && !malt) eckSonne(c, n, t, B);
  // Ohren: eins groß, eins klein
  for (const [x, y, rx, ry, q] of [[-1.04, -0.06, 0.23, 0.3, 1], [1.03, 0.0, 0.14, 0.18, 2]]) { if (B) { c.beginPath(); rund(c, ring(x, y, rx, ry, q)); c.fillStyle = "#fff"; c.fill(); wachs(c, ring(x, y, rx, ry, q), 0.09, INK, q, B); } else { shape(c, ell(x, y, rx, ry), PAPIER, null); wachs(c, schraff(x, y, rx * 0.95, ry * 0.95, -0.9, 0.42, q, 0.02), 0.13, col, n + q); wachs(c, ring(x, y, rx, ry, q + n % 3, 0.04), 0.075, INK, q); wachs(c, spirale(x, y, rx * 0.45, 1.3, q), 0.05, O[1], q, 0, 0.5); } }
  if (stummel) ohrstift(c, n, B);
  HAAR[m].forEach(([x, y, a, b], i) => { const k = nass ? 0.32 : 0.06 * (i % 2 ? 1 : -1); wachs(c, [[x, y], [(x + a) / 2 + (nass ? 0 : k), (y + b) / 2 - (nass ? k : 0)], [a, b]], 0.13, m === "angry" ? BLAU2 : BLAU, n + i, B); });
  arme(c, m, n, B, malt ? 0 : undefined);
  if (B) { shape(c, ell(0, 0, 1.14, 1.13), "#fff", null); wachs(c, schraff(0, 0, 0.98, 0.98, -0.62, 0.17, 5), 0.17, O[0], 1, B); if (nass) for (const [x, l] of LAUF) { c.beginPath(); c.moveTo(x, 0.7); c.lineTo(x, l); strich(c, 0.17 + B, "#fff"); } if (m === "angry") wut(c, n, B); return; }
  shape(c, ell(0, 0, 1.03, 1.02), PAPIER, null);
  if (nass) {   // Wasserfarbe: das Orange verschwimmt und läuft
    shape(c, ell(0, 0, 1.0, 0.99), "rgba(255,176,98,.75)", null); c.save(); c.globalAlpha *= 0.55; wachs(c, schraff(0, 0, 0.94, 0.94, -0.62, 0.17, 5), 0.16, O[0], n + 3); c.restore();
    for (const [x, l, f] of LAUF) { c.beginPath(); c.moveTo(x, 0.55); c.lineTo(x, l - 0.03 + Math.sin(t * 2 + x * 9) * 0.02); strich(c, 0.2, f); shape(c, ell(x, l, 0.1, 0.12), f, null); shape(c, ell(x - 0.03, l - 0.02, 0.025, 0.05), "rgba(255,255,255,.8)", null); }
    for (const [x, y, r] of [[-0.62, 0.5, 0.36], [0.62, 0.55, 0.3], [0.1, -0.7, 0.3]]) { shape(c, ell(x, y, r, r * 0.8), "rgba(255,214,160,.55)", null); c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); strich(c, 0.025, "rgba(230,110,30,.5)"); }
  } else { wachs(c, schraff(0, 0, 0.98, 0.98, -0.62, 0.17, 5), 0.165, col, n + 3); wachs(c, schraff(0.02, 0.42, 0.86, 0.5, -0.5, 0.34, 8, 0.02), 0.11, O[1], n + 4, 0, 0.6); }
  // Licht von links oben, Schatten rechts unten, beides schraffiert
  if (!nass) inside(c, ell(0, 0, 1), () => { c.save(); c.globalAlpha *= 0.75; wachs(c, schraff(0.5, 0.52, 0.72, 0.5, -0.95, 0.26, 12, 0.02), 0.09, "#e4620c", n + 6, 0, 0.5); c.restore(); wachs(c, schraff(-0.42, -0.56, 0.5, 0.3, -0.62, 0.3, 14, 0.02), 0.1, "#ffc877", n + 7, 0, 0.5); const p = []; for (let i = 0; i <= 8; i++) { const a = PI * (1.02 + i * 0.058); p.push([Math.cos(a) * 0.86, Math.sin(a) * 0.86]); } wachs(c, p, 0.07, "#fff0c4", n, 0, 0.2); });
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
  wachs(c, [[0.16, -0.02], [0.3, 0.14], [0.12, 0.16]], 0.07, "#d9560a", 2, 0, 0);
  if (zunge) { const w = Math.sin(t * 5) * 0.05; at(c, 0.42, 0.62, -0.5 + w, 1, () => { shape(c, c => { c.moveTo(-0.17, -0.04); c.lineTo(0.17, -0.04); c.bezierCurveTo(0.2, 0.34, -0.2, 0.34, -0.17, -0.04); c.closePath(); }, ROSA, INK, 0.075); c.beginPath(); c.moveTo(0, 0.02); c.lineTo(0, 0.14); strich(c, 0.04, "#d1406a"); }); }
  wachs(c, [[-0.3, 0.38], [-0.12, 0.66], [0.22, 0.72], [0.52, 0.56], [0.7, 0.22]], 0.105, INK, 6, 0, 0.3); wachs(c, [[0.62, 0.2], [0.72, 0.2], [0.8, 0.27]], 0.07, INK, 7, 0, 0);
  shape(c, poly([[0.06, 0.7], [0.26, 0.69], [0.23, 0.87], [0.08, 0.86]]), "#fff", INK, 0.05);
}
let alt = 1, folie = null;
/** Ausgeschnitten aus Papier: alles in einem Zug mit Papierkante und weichem Schlagschatten */
function sticker(c, r, fn) {
  const m = c.getTransform(), s = Math.hypot(m.a, m.b), U = 2.15, px = Math.ceil(U * 2 * s); if (px < 90) { fn(c); return; }
  folie ||= document.createElement("canvas"); folie.width = folie.height = px; const x = folie.getContext("2d"); x.setTransform(s, 0, 0, s, px / 2, px / 2); x.lineJoin = x.lineCap = "round"; fn(x);
  c.save(); const auf = (dx, dy, b, f) => { c.shadowOffsetX = dx * s; c.shadowOffsetY = dy * s; c.shadowBlur = b * s; c.shadowColor = f; c.drawImage(folie, -U, -U, U * 2, U * 2); }; auf(0.09, 0.13, 0.16, "rgba(30,14,60,.42)"); auf(0.012, 0.035, 0, "#c9bba8"); c.restore();
}
const stil = {
  back(c, ch, x, y, r, dir, lw, o) { alt = c.globalAlpha; c.globalAlpha = 0; },                    // den glatten Standardkopf weglassen
  face: { eye: "slim", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    c.globalAlpha = alt; const m = o.mood || (o.effort ? "angry" : ""), t = o.t || 0, n = 1 + Math.floor(t * 2.4) % 3;   // neu gezeichnet wie im Daumenkino
    at(c, x, y, 0, dir * r, () => { sticker(c, r, c => koerper(c, m, n, 0.19, t)); koerper(c, m, n, 0, t); if (m === "angry") wut(c, n, 0); gesicht(c, m, n, o, dir, t); }, r);
  },
};

// ---------- Zeitplan des Films (9 Sekunden, Ende = Anfang) ----------
const DAUER = 9, G0 = 2444, FUSS = 642, KX = 392, KY = 486, KR = 122, NR = 98, NY = 512, BR = 50, clamp = K.clamp, sm = K.smooth, mix = K.mix;
const nah = (t, a, b) => sm((t - a) / (b - a)), puls = (t, a, b, c, d) => nah(t, a, b) * (1 - nah(t, c, d));
const jub = t => puls(t, 5.12, 5.35, 6.5, 6.95);                                       // so sehr jubelt das ganze Zimmer
/** Kurve durch Stützpunkte [Zeit, Wert], weich */
const kurve = (k, t) => { for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return mix(k[i - 1][1], k[i][1], nah(t, k[i - 1][0], k[i][0])); return k[k.length - 1][1]; };
const wurf = (a, b, t0, t1, t) => { const T = t1 - t0, u = clamp(t - t0, 0, T), v = (a[1] - b[1] + G0 * T * T / 2) / T; return [mix(a[0], b[0], u / T), a[1] - v * u + G0 * u * u / 2]; };
const hops = (x, y, zeiten, t) => { for (let i = 1; i < zeiten.length; i++) if (t < zeiten[i]) return wurf([x, y], [x, y], zeiten[i - 1], zeiten[i], t); return [x, y]; };
const sprung = (t, a, b) => { const u = (t - a) / (b - a); return u > 0 && u < 1 ? 4 * u * (1 - u) : 0; };
/** Gegnerin: steht, wird bemalt, staunt, rennt, rubbelt, läuft durch, köpft zurück, geht heim */
function nala(t) {
  const x = kurve([[0, 836], [3.95, 836], [4.15, 822], [4.95, 862], [5.5, 872], [6.42, 1318], [7.3, 1318], [8.7, 836], [9, 836]], t);
  const lauf = puls(t, 4.2, 4.35, 4.8, 4.95) + puls(t, 5.55, 5.7, 6.25, 6.42) + puls(t, 7.35, 7.55, 8.45, 8.65), schritt = Math.sin(t * 21), h = sprung(t, 3.42, 3.8) * 46 + sprung(t, 6.68, 7.22) * 66 + lauf * Math.abs(schritt) * 13;
  const dreh = kurve([[0, -1], [3.45, -1], [3.65, 1], [6.5, 1], [6.68, -1], [9, -1]], t), rub = puls(t, 4.95, 5.05, 5.45, 5.6);
  return { x, h, lauf, schritt, dir: dreh < 0 ? -1 : 1, br: Math.max(0.4, Math.abs(dreh)), rub, rot: kurve([[0, 0], [4.1, 0], [4.2, -0.1], [4.5, 0.13], [5.5, 0.09], [6.2, 0.12], [6.5, 0], [6.8, 0.12], [6.97, -0.16], [7.3, 0], [7.6, -0.07], [8.5, -0.07], [8.7, 0], [9, 0]], t) + rub * Math.sin(t * 30) * 0.03, bob: Math.sin(t * TAU * 10 / DAUER) * 3 * (1 - lauf) };
}
const BALL = [1230, 456], HEIM = [598, 612];
function ball(t) {
  if (t < 1.8) return hops(...HEIM, [0, 0.6, 1.2, 1.5, 1.68, 1.8], t);
  if (t < 4.2) return HEIM; if (t < 5.1) return wurf(HEIM, [1204, 440], 4.2, 5.1, t);
  if (t < 5.42) { const k = K.eo((t - 5.1) / 0.16); return [1204 + 26 * k, 440 + 16 * k]; }
  const kx = Math.max(1236, nala(t).x + 128); if (t < 5.775) return [1230 + (t - 5.42) * 17, Math.min(612, 456 + G0 / 2 * (t - 5.42) ** 2)];
  if (t < 6.35) return [kx, 612 - sprung(t, 5.775, 6.03) * 20 - sprung(t, 6.03, 6.35) * 12];
  if (t < 6.95) return wurf([Math.max(1236, nala(6.35).x + 128), 612], [1300, 302], 6.35, 6.95, t);
  if (t < 8.1) return wurf([1300, 302], HEIM, 6.95, 8.1, t); return hops(...HEIM, [8.1, 8.55, 9], t);
}
function kritzel(t) {
  const h = (sprung(t, 5.2, 5.62) + sprung(t, 5.62, 6.04) * 0.8) * 34, k = puls(t, 4.12, 4.22, 4.32, 4.7), aus = puls(t, 3.85, 4.08, 4.1, 4.18); let tip = 0; for (const q of [0, 0.6, 1.2, 8.1, 8.55, 9]) tip = Math.max(tip, 1 - Math.abs(t - q) / 0.13);
  return { x: KX + k * 16 - aus * 14, y: KY - h + (tip > 0 ? -tip * 5 : 0), h, rot: -0.04 + aus * -0.09 + k * 0.1 + puls(t, 1.5, 2, 5, 6.5) * Math.sin(t * TAU * 7 / DAUER) * 0.018, fx: 26 - aus * 44 + k * 62 + Math.max(0, tip) * 44, fy: 168 + k * -34 - aus * 14 - Math.max(0, tip) * 16 + h * 0.35, fr: -0.2 + aus * 0.5 - k * 0.75 - Math.max(0, tip) * 0.22 };
}

// ---------- Was der Stift nacheinander malt ----------
/** Linienzug nur bis zum Anteil k, dazu der Punkt an der Spitze */
function bis(p, k) { if (k >= 1) return p; const L = []; let s = 0; for (let i = 1; i < p.length; i++) L.push(s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const z = s * Math.max(0, k), o = [p[0]]; for (let i = 0; i < L.length; i++) { if (L[i] < z) { o.push(p[i + 1]); continue; } const l0 = i ? L[i - 1] : 0, u = (z - l0) / (L[i] - l0 || 1); o.push([mix(p[i][0], p[i + 1][0], u), mix(p[i][1], p[i + 1][1], u)]); break; } return o; }
const bez = (a, b, d, e, n) => { const q = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; q.push([0, 1].map(j => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * d[j] + u * u * u * e[j])); } return q; };
/** Linie in gleich lange Schritte teilen */
function schritte(q, d) { const p = [q[0]]; let rest = d; for (let i = 1; i < q.length; i++) { let [x, y] = q[i - 1]; const [u, v] = q[i]; let l = Math.hypot(u - x, v - y); while (l >= rest) { x += (u - x) * rest / l; y += (v - y) * rest / l; p.push([x, y]); l -= rest; rest = d; } rest -= l; } return p; }
const bart = d => [[-52, 13], [-66, 13], [-62, 30], [-40, 32], [-20, 15], [0, 25], [20, 15], [40, 32], [62, 30], [66, 13], [52, 13]].map(([x, y]) => [x + 14 * d, y]);
const PFOSTEN_L = [[1018, FUSS], [1012, 560], [1000, 462], [994, 380], [984, 256]], PFOSTEN_R = [[1408, 170], [1396, 250], [1405, 400], [1389, 540], [1399, FUSS]], LATTE = [[952, 294], [1040, 268], [1140, 258], [1236, 268], [1330, 242], [1424, 226]];
const HINTEN = { l: 1068, r: 1344, o: 334, u: 582 }, RAHMEN = [[HINTEN.l + 4, HINTEN.u + 2], [HINTEN.l - 3, 470], [HINTEN.l, HINTEN.o], [HINTEN.l + 3, HINTEN.o - 2], [1200, HINTEN.o + 5], [HINTEN.r, HINTEN.o - 4], [HINTEN.r + 2, HINTEN.o], [HINTEN.r - 3, 460], [HINTEN.r, HINTEN.u], [HINTEN.r - 4, HINTEN.u + 2], [1200, HINTEN.u - 4], [HINTEN.l, HINTEN.u + 4]];
const NETZZUG = [[1080, 370], [1330, 352], [1090, 412], [1326, 420], [1086, 476], [1330, 492], [1096, 546], [1320, 570], [1300, 350], [1200, 560], [1110, 350]];
const ZUG = [{ t0: 1.98, t1: 2.36, p: bart(-1).map(([x, y]) => [836 + x, NY + y]) }, { t0: 2.6, t1: 2.98, p: PFOSTEN_L }, { t0: 3.16, t1: 3.5, p: PFOSTEN_R }, { t0: 3.62, t1: 3.98, p: RAHMEN }, { t0: 4.14, t1: 4.64, p: NETZZUG }, { t0: 4.74, t1: 5.5, p: LATTE }];
const zugK = (i, t) => clamp((t - ZUG[i].t0) / (ZUG[i].t1 - ZUG[i].t0), 0, 1);
const OHR = [KX + 1.42 * KR, KY - 0.72 * KR], RUHE = [KX + 1.62 * KR, KY + 0.36 * KR];
/** Spitze des Stifts, dazu e: wie weit der Arm ausgefahren ist (0 = Kinderarm, 1 = riesig) */
let flach = false;   // breites Handy: Arm und Stift bleiben unter der Anzeige
function spitze(t) {
  const e = puls(t, 1.42, 1.92, 5.95, 6.75); let p;
  if (t < 1.38) p = [0, 1].map(j => mix(RUHE[j], OHR[j], nah(t, 1.12, 1.36)));
  else if (t > 6.78) p = [0, 1].map(j => mix(OHR[j], RUHE[j], nah(t, 6.95, 7.2)));
  else if (t < ZUG[0].t0) { const k = nah(t, 1.42, ZUG[0].t0), b = ZUG[0].p[0]; p = [mix(OHR[0], b[0], k), mix(OHR[1], b[1], k) - Math.sin(k * PI) * 190]; }
  else if (t > ZUG[5].t1) { const k = nah(t, 5.8, 6.78), a = LATTE[5]; p = [mix(a[0], OHR[0], k), mix(a[1], OHR[1], k) - Math.sin(k * PI) * 120 - puls(t, 5.5, 5.62, 5.8, 6) * 24]; }
  else for (let i = 0; i < 6; i++) { if (t <= ZUG[i].t1) { p = t >= ZUG[i].t0 ? bis(ZUG[i].p, zugK(i, t)).at(-1) : (() => { const a = ZUG[i - 1], k = nah(t, a.t1, ZUG[i].t0), A = a.p.at(-1), B = ZUG[i].p[0]; return [mix(A[0], B[0], k), mix(A[1], B[1], k) - Math.sin(k * PI) * 46]; })(); break; } }
  const rot = mix(-2, 0.2 + Math.sin(t * 5) * 0.03 * e, sm(e * 1.3)), g = mix(0.28, flach ? 1 : 1.16, e), hx = -58 * g, hy = -168 * g;
  return { p, e, rot, g, hand: [p[0] + hx * Math.cos(rot) - hy * Math.sin(rot), p[1] + hx * Math.sin(rot) + hy * Math.cos(rot)] };
}

// ---------- Kulisse: Malecke am Fenster, das Feld ist ein riesiger Bogen Papier ----------
const R = { x0: -300, x1: W + 300, y0: -430, y1: 780 }, SIMS = 256, FE = { x: 14, y: -232, w: 410, h: 322 }, KON = "#2d3a5c";
/** Ort auf dem Papier: x auf der vorderen Linie, Bildhöhe y */
const fl = (x, y) => [K.at3(x, y), y];
function raum(c) {
  // Wand: hell am Fenster, tief am anderen Ende; das Fenster ist ein Loch
  c.beginPath(); c.rect(R.x0, R.y0, R.x1 - R.x0, SIMS - R.y0 + 4); c.rect(FE.x, FE.y, FE.w, FE.h); c.fillStyle = linX(c, -100, W + 100, [[0, "#9ad9cd"], [0.3, "#83cbc7"], [0.62, "#5fb0ba"], [1, "#3f889f"]]); c.fill("evenodd");
  c.save(); c.beginPath(); c.rect(R.x0, R.y0, R.x1 - R.x0, SIMS - R.y0); c.rect(FE.x, FE.y, FE.w, FE.h); c.clip("evenodd");
  c.fillStyle = "rgba(255,255,255,.075)"; for (let x = -300; x < R.x1; x += 124) c.fillRect(x, R.y0, 62, 900);
  c.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 90; i++) { const x = -270 + (i % 18) * 124, y = -330 + Math.floor(i / 18) * 124 + (i % 2) * 62; c.beginPath(); star(x, y, 4, 9, 5)(c); c.fill(); }
  c.fillStyle = lin(c, -430, SIMS, [[0, "rgba(20,50,90,.34)"], [0.45, "rgba(20,50,90,0)"], [0.8, "rgba(20,50,90,0)"], [1, "rgba(20,50,90,.2)"]]); c.fillRect(R.x0, R.y0, R.x1 - R.x0, 900);
  glow(c, 470, -60, 560, "255,240,190", 0.5); c.restore();
  // Rahmen, Vorhang, Fensterbrett
  c.beginPath(); c.rect(FE.x - 20, FE.y - 20, FE.w + 40, FE.h + 40); c.rect(FE.x, FE.y, FE.w, FE.h); c.fillStyle = lin(c, FE.y, FE.y + FE.h, [[0, "#fff8e6"], [1, "#e6d8c4"]]); c.fill("evenodd"); strich(c, 5, KON); c.beginPath(); c.rect(FE.x, FE.y, FE.w, FE.h); strich(c, 5, KON);
  for (const q of [box(FE.x + FE.w / 2 - 9, FE.y, 18, FE.h, 0), box(FE.x, FE.y + 128, FE.w, 16, 0)]) shape(c, q, "#f6ecd8", KON, 4);
  c.fillStyle = "rgba(30,60,90,.2)"; c.fillRect(FE.x - 26, FE.y + FE.h + 40, FE.w + 60, 14); shape(c, box(FE.x - 40, FE.y + FE.h + 14, FE.w + 80, 24, 6), lin(c, 100, 130, [[0, "#fff6df"], [1, "#cdb79a"]]), KON, 5);
  for (const [x, s] of [[FE.x - 34, 1], [FE.x + FE.w + 34, -1]]) { const v = c => { c.moveTo(x, FE.y - 40); c.lineTo(x + s * 112, FE.y - 40); c.bezierCurveTo(x + s * 106, -110, x + s * 34, -60, x + s * 28, 10); c.bezierCurveTo(x + s * 44, 50, x + s * 40, 90, x + s * 46, 128); c.lineTo(x - s * 26, 128); c.bezierCurveTo(x - s * 18, 40, x - s * 14, -80, x, FE.y - 40); c.closePath(); }; shape(c, v, linX(c, x - s * 20, x + s * 110, [[0, "#d9584f"], [0.5, "#ff8f76"], [1, "#ffc39a"]]), KON, 5); inside(c, v, () => { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + s * (6 + i * 27), FE.y - 40); c.bezierCurveTo(x + s * (4 + i * 24), -100, x + s * i * 7, -40, x + s * i * 7, 10); c.lineTo(x + s * (i * 11 - 6), 130); strich(c, 6, "rgba(150,40,50,.22)"); } }); shape(c, box(Math.min(x - s * 18, x + s * 34), 4, 52, 15, 6), "#ffe08a", KON, 4); }
  shape(c, box(FE.x - 74, FE.y - 54, FE.w + 148, 18, 9), "#c98d54", KON, 5);
  // Korkwand rechts mit Schlagschatten
  c.fillStyle = "rgba(14,40,70,.26)"; c.fillRect(1478, -196, 292, 414); shape(c, box(1456, -216, 292, 414, 12), lin(c, -216, 200, [[0, "#cf9c68"], [1, "#a06f46"]]), KON, 5); shape(c, box(1474, -198, 256, 378, 5), "#e2bd8c", "#8a6340", 3); { const z = rng(5); c.fillStyle = "rgba(120,80,40,.22)"; for (let i = 0; i < 130; i++) { c.beginPath(); c.arc(z(1478, 1726), z(-194, 176), z(1, 3), 0, TAU); c.fill(); } } c.beginPath(); c.moveTo(1462, 190); c.lineTo(1462, -210); c.lineTo(1740, -210); strich(c, 4, "rgba(255,240,200,.5)");
  // Schränkchen als Bande: Platte im Licht, Schubladen im Schatten
  c.fillStyle = lin(c, SIMS + 18, FT + 14, [[0, "#b97f4e"], [1, "#8e5c3d"]]); c.fillRect(R.x0, SIMS + 16, R.x1 - R.x0, FT - SIMS); for (let i = 0; i < 9; i++) { const x = -280 + i * 262; shape(c, box(x, SIMS + 30, 246, 50, 8), linX(c, 0, W, [[0, "#e9b27a"], [1, "#b67c56"]]), "#5b3a35", 4); shape(c, ell(x + 123, SIMS + 53, 13, 6), "#ffdf9a", "#5b3a35", 3); }
  shape(c, box(R.x0, SIMS - 4, R.x1 - R.x0, 24, 0), linX(c, 0, W, [[0, "#ffe0ab"], [0.5, "#f3c78d"], [1, "#cf9b6d"]]), KON, 5); c.fillStyle = "rgba(255,255,240,.55)"; c.fillRect(R.x0, SIMS, R.x1 - R.x0, 4);
  // Dielen
  c.fillStyle = lin(c, FT, 760, [[0, "#9a6a4c"], [1, "#c08a5e"]]); c.fillRect(R.x0, FT, R.x1 - R.x0, 460); for (let x = -600; x < W + 700; x += 110) { c.beginPath(); c.moveTo(...fl(x, FT)); c.lineTo(...fl(x, 780)); strich(c, 4, "rgba(70,40,40,.35)"); } c.fillStyle = lin(c, FT, FT + 34, [[0, "rgba(40,20,40,.5)"], [1, "rgba(40,20,40,0)"]]); c.fillRect(R.x0, FT, R.x1 - R.x0, 34);
  papier(c);
}
function papier(c) {
  const e = [fl(-46, FT + 9), fl(W + 46, FT + 9), fl(W + 60, 706), fl(-60, 706)], blatt = c => { c.moveTo(...e[0]); c.lineTo(...e[1]); c.lineTo(...e[2]); for (let i = 1; i <= 12; i++) c.lineTo(mix(e[2][0], e[3][0], i / 12), 706 + (i % 2 ? 3 : -1)); c.closePath(); };
  c.save(); c.translate(12, 9); shape(c, blatt, "rgba(50,20,40,.4)", null); c.restore(); shape(c, blatt, lin(c, FT, 706, [[0, "#e9dfd2"], [0.35, "#faf3e2"], [1, "#fffaec"]]), "#7a6257", 4);
  inside(c, blatt, () => {
    // Rasen: Bahn für Bahn mit Wachsmalstift ausgemalt, rechts der Mitte ist das Kind noch nicht fertig
    const z = rng(91), bahn = 128; for (let i = -1; i < 15; i++) { const x = i * bahn - 10, leer = i > 6 && i < 11, halb = i === 6 || i === 11; if (leer) continue; const f = i % 2 ? ["#84d95a", "#5fbd42"] : ["#a8ea72", "#86d654"], p = [], st = halb ? 23 : 15; let s = 1, y = FT + 16; const e2 = halb ? 560 : 698; while (y < e2) { s = -s; const k = K.tiefe(y); p.push([M + (x + bahn / 2 + s * (bahn / 2 + z(-4, halb ? 16 : 5)) - M) * k, y + z(-2, 2)]); y += st * k * 0.62; }
      if (!halb) { c.save(); c.globalAlpha = 0.62; shape(c, poly([fl(x, FT + 9), fl(x + bahn, FT + 9), fl(x + bahn, 706), fl(x, 706)]), f[0], null); c.restore(); } wachs(c, p, 13, f[0], i + 2, 0, 1.6); c.save(); c.globalAlpha = 0.6; wachs(c, p.map(([a, b]) => [a + 5, b + 6]), 6, f[1], i + 40, 0, 1); c.restore(); }
    // Linien, ebenfalls von Hand
    const L = "#3e9a62", li = (p, n, w = 8) => wachs(c, p, w, L, n, 0, 0.8), zz = rng(3), hand = (a, b, k = 14) => { const p = []; for (let i = 0; i <= k; i++) p.push([mix(a[0], b[0], i / k) + zz(-1.6, 1.6), mix(a[1], b[1], i / k) + zz(-1.6, 1.6)]); return p; };
    li(hand(fl(40, FT + 20), fl(W - 40, FT + 20), 30), 1); li(hand(fl(M, FT + 20), fl(M, 700)), 2); li(ring(M, 566, 188, 66, 6, 0.012, 0.25, 1), 3); li(hand(fl(40, FT + 20), fl(26, 700)), 4); li(hand(fl(W - 40, FT + 20), fl(W - 26, 700)), 5);
    for (const s of [0, 1]) { const q = x => (s ? W - x : x); li([...hand(fl(q(40), 408), fl(q(262), 408), 8), ...hand(fl(q(262), 412), fl(q(262), 640), 8)], 6 + s); }
    // Klebeband, Kaffeering vom Erzieher, Schatten zu den Rändern
    c.save(); c.globalAlpha = 0.16; c.beginPath(); c.ellipse(1520, 668, 66, 21, 0, 0.4, 5.9); strich(c, 7, "#8a5a2c"); c.restore();
    c.fillStyle = lin(c, FT, FT + 90, [[0, "rgba(86,52,92,.34)"], [1, "rgba(86,52,92,0)"]]); c.fillRect(-300, FT, 2600, 90); c.fillStyle = linX(c, 1180, W + 60, [[0, "rgba(74,60,120,0)"], [1, "rgba(74,60,120,.24)"]]); c.fillRect(1100, FT, 1100, 400); c.fillStyle = linX(c, 0, 360, [[0, "rgba(60,60,110,.2)"], [1, "rgba(60,60,110,0)"]]); c.fillRect(-300, FT, 700, 400);
    // Sonnenfleck: das Fenster liegt als warmes Licht auf dem Papier, genau dort, wo gleich gemalt wird
    c.fillStyle = "rgba(96,78,150,.13)"; c.fillRect(-300, FT, 2600, 400);
    c.save(); c.globalCompositeOperation = "soft-light"; const f = (u, v) => [800 + u * 520 + v * 190, 356 + v * 318]; for (const [a, b] of [[0, 0.47], [0.53, 1]]) for (const [d, g] of [[0, 0.38], [0.43, 1]]) shape(c, poly([f(a, d), f(b, d), f(b, g), f(a, g)]), "rgba(255,226,130,1)", null); c.globalCompositeOperation = "screen"; for (const [a, b] of [[0, 0.47], [0.53, 1]]) for (const [d, g] of [[0, 0.38], [0.43, 1]]) shape(c, poly([f(a, d), f(b, d), f(b, g), f(a, g)]), "rgba(255,222,140,.62)", null); c.restore();
  });
  for (const [x, y, r, f] of [[...fl(-30, FT + 18), -0.75, "#ff8f76"]]) at(c, x, y, r, 1, () => { shape(c, box(-36, -12, 72, 24, 2), f, null); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(-36, -12, 72, 7); });
}
/** Garten hinter der Scheibe: Wolken ziehen, der Baum wiegt, ein Drachen fliegt bei Tor einen Kringel */
function garten(c, t) {
  inside(c, box(FE.x, FE.y, FE.w, FE.h, 0), () => {
    c.fillStyle = lin(c, FE.y, 90, [[0, "#5fbcf5"], [0.6, "#b7e6fb"], [1, "#fff0c2"]]); c.fillRect(FE.x, FE.y, FE.w, FE.h); glow(c, 96, -170, 240, "255,244,190", 1); shape(c, ell(96, -170, 38), "#fffbe0", null);
    for (const [x, y, s, v] of [[60, -96, 0.8, 1], [270, -176, 1, 1], [420, -110, 0.6, 1]]) { const X = FE.x - 110 + ((x + t / DAUER * 630 * v) % 630); c.fillStyle = "rgba(255,255,255,.92)"; for (const [a, b, r] of [[-36, 0, 24], [0, -14, 32], [36, 0, 24], [0, 6, 28]]) { c.beginPath(); c.ellipse(X + a * s, y + b * s, r * s, r * s * 0.8, 0, 0, TAU); c.fill(); } }
    const j = nah(t, 5.2, 6.4) * TAU, kx = 292 + Math.sin(t * TAU * 2 / DAUER) * 14 + Math.sin(j) * 44, ky = -70 + Math.cos(t * TAU * 3 / DAUER) * 8 - (1 - Math.cos(j)) * 36; c.beginPath(); c.moveTo(kx, ky); c.quadraticCurveTo(kx - 60, 30, 330, 100); strich(c, 2, "rgba(45,58,92,.6)"); at(c, kx, ky, 0.5 + Math.sin(j) * 0.6, 1, () => { shape(c, poly([[0, -34], [24, 0], [0, 34], [-24, 0]]), "#ff7a5a", KON, 3.5); shape(c, poly([[0, -34], [24, 0], [0, 0]]), "#ffd23f", KON, 3); c.beginPath(); c.moveTo(0, 34); c.quadraticCurveTo(-16 + Math.sin(t * TAU) * 6, 50, 0, 66); c.quadraticCurveTo(12, 78, 2, 90); strich(c, 3.5, "#ff7a5a"); });
    shape(c, ell(90, 110, 180, 62), "#9bd67a", null); shape(c, ell(370, 116, 170, 78), "#7cc565", null); at(c, 124, 90, Math.sin(t * TAU * 2 / DAUER) * 0.03, 1, () => { shape(c, box(-8, -60, 16, 70, 4), "#8a5a3c", KON, 3); for (const [x, y, r, f] of [[-22, -80, 34, "#4fa857"], [22, -76, 32, "#4fa857"], [0, -106, 36, "#66bd62"]]) shape(c, ell(x, y, r), f, null); shape(c, ell(-12, -114, 16, 10, -0.5), "#a5e07c", null); });
    c.fillStyle = "rgba(255,255,255,.22)"; shape(c, poly([[FE.x + 250, FE.y], [FE.x + 330, FE.y], [FE.x + 170, FE.y + FE.h], [FE.x + 90, FE.y + FE.h]]), "rgba(255,255,255,.16)", null);
  });
}
const blick = (x, y, b, r) => { const a = b[0] - x, d = b[1] - y, l = Math.hypot(a, d) || 1; return [a / l * r, d / l * r]; };
/** Stiftschachtel als Tribüne: Die anderen Farben gucken zu, das blaue Fach ist leer */
function schachtel(c, t, b, J) {
  const F = ["#e8443a", "#ff9a3a", "#ffd23f", "#45b45e", null, "#8f63e0", "#ff86ae", "#9a6242"], X = 634, B = 42;
  c.fillStyle = "rgba(60,30,40,.3)"; c.beginPath(); c.ellipse(850, SIMS + 8, 215, 12, 0, 0, TAU); c.fill();
  shape(c, box(X - 14, 100, F.length * B + 28, 70, 6), "#1f4e74", KON, 5);
  F.forEach((f, i) => {
    const x = X + i * B + B / 2, h = J * Math.abs(Math.sin(t * 8.4 + i * 1.3)) * 34 + Math.sin(t * TAU * 4 / DAUER + i * 1.7) * 2.5, y = (flach ? 116 : 92) - (i % 3) * 7 - h * (flach ? 0.6 : 1), au = nah(t, 1.4, 1.7) * (1 - nah(t, 3.4, 3.8)) * (i === 3 || i === 5 ? 1 : 0); if (!f) return;
    shape(c, poly([[x - 9, y - 30], [x + 9, y - 30], [x + 17, y], [x - 17, y]]), linX(c, x - 17, x + 17, [[0, K.shade(f, 0.3)], [1, K.shade(f, -0.14)]]), KON, 4); shape(c, box(x - 18, y, 36, 150, 4), linX(c, x - 18, x + 18, [[0, K.shade(f, 0.28)], [0.45, f], [1, K.shade(f, -0.2)]]), KON, 4);
    const s = au ? [i === 3 ? 4 : -4, 2] : blick(x, y + 26, b, 3.6); for (const q of [-8, 8]) { shape(c, ell(x + q, y + 24, 6.6, 7.6), "#fff", KON, 2.4); shape(c, ell(x + q + s[0], y + 24 + s[1], 3.3), KON, null); } c.beginPath(); if (J > 0.3) { c.arc(x, y + 38, 8, 0, PI); c.closePath(); c.fillStyle = "#8d1b2e"; c.fill(); } else if (au) c.ellipse(x, y + 42, 4, 5, 0, 0, TAU); else c.arc(x, y + 35, 6.5, 0.3, PI - 0.3); strich(c, 3, KON);
  });
  const v = c => { c.moveTo(X - 14, 150); c.quadraticCurveTo(X + F.length * B / 2, 186, X + F.length * B + 14, 150); c.lineTo(X + F.length * B + 14, SIMS + 4); c.lineTo(X - 14, SIMS + 4); c.closePath(); };
  shape(c, v, linX(c, X, X + 340, [[0, "#3f86a8"], [0.5, "#2c6c93"], [1, "#205377"]]), KON, 5); inside(c, v, () => { c.fillStyle = "#f4c95d"; c.fillRect(X - 20, 236, 400, 12); c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(X, 150); c.lineTo(X + 60, 150); c.lineTo(X + 20, 262); c.lineTo(X - 30, 262); c.fill(); [["#e8443a", 0], ["#ffd23f", 1], ["#6fd08a", 2], ["#ffa0c0", 3]].forEach(([f, i]) => wachs(c, spirale(X + 70 + i * 66, 210, 17, 2.2, i), 6, f, i, 0, 0.4)); });
  c.beginPath(); c.moveTo(X - 9, 156); c.lineTo(X - 9, SIMS); strich(c, 4, "rgba(255,240,190,.6)");
}
function teddy(c, t, b, J) {
  const y = SIMS - J * Math.abs(Math.sin(t * 7.2)) * 16, f = "#c08a5c", d = "#5c3d33", a = J * 1.9; c.fillStyle = "rgba(60,30,40,.3)"; c.beginPath(); c.ellipse(166, SIMS + 9, 74, 10, 0, 0, TAU); c.fill();
  at(c, 150, y, J * Math.sin(t * 7.2) * 0.05, 0.94, () => {
    for (const s of [-1, 1]) at(c, s * 32, -64, -s * (0.35 + a), 1, () => shape(c, box(-11, -4, 22, 48, 11), f, d, 4)); shape(c, ell(0, -34, 42, 40), linX(c, -42, 42, [[0, "#e0ab78"], [1, "#a26d47"]]), d, 4.5); shape(c, ell(0, -30, 23, 25), "#f0cd9e", null); for (const s of [-1, 1]) { shape(c, ell(s * 32, -4, 18, 14), f, d, 4); shape(c, ell(s * 33, -5, 9, 7), "#f0cd9e", null); }
    for (const s of [-1, 1]) { shape(c, ell(s * 32, -128, 16), f, d, 4.5); shape(c, ell(s * 32, -127, 8), "#f0b890", null); } shape(c, ell(0, -100, 44, 38), linX(c, -44, 44, [[0, "#ebb985"], [0.5, f], [1, "#a26d47"]]), d, 4.5); shape(c, ell(2, -88, 20, 15), "#f7dcb2", null); const s = blick(150, 150, b, 2); for (const q of [-17, 17]) { shape(c, ell(q, -106, 5.5), "#33222b", null); shape(c, ell(q + s[0], -107 + s[1], 1.9), "#fff", null); } shape(c, ell(2, -95, 7, 5), "#4a2c2c", null); c.beginPath(); c.arc(2, -89, 8, 0.3, PI - 0.3); strich(c, 3, "#4a2c2c"); c.beginPath(); c.arc(0, -100, 39, PI * 1.02, PI * 1.45); strich(c, 4, "rgba(255,240,200,.65)");
    shape(c, poly([[-20, -66], [0, -60], [-20, -50]]), "#e8443a", d, 3.5); shape(c, poly([[22, -66], [0, -60], [22, -50]]), "#e8443a", d, 3.5);
  });
}
function malglas(c, t, J) {
  c.save(); c.translate(-1208, 0);
  c.fillStyle = "rgba(40,20,50,.32)"; c.beginPath(); c.ellipse(1530, SIMS + 9, 92, 10, 0, 0, TAU); c.fill();
  for (const [x, r, f, g] of [[1492, -0.22, "#ff8f5a", 1], [1520, 0.1, "#ffd23f", 0.92]]) at(c, x, 236, r + Math.sin(t * TAU * 3 / DAUER + x) * 0.015 + J * Math.sin(t * 9 + x) * 0.05, g, () => { shape(c, box(-5, -112, 10, 120, 5), "#d9a566", KON, 3.5); shape(c, box(-7, -122, 14, 16, 2), "#cfd8e6", KON, 3); shape(c, c => { c.moveTo(-8, -121); c.quadraticCurveTo(-14, -142, 2, -160); c.quadraticCurveTo(13, -140, 8, -121); c.closePath(); }, f, KON, 3.5); });
  const gl = c => { c.moveTo(1470, 176); c.lineTo(1546, 176); c.lineTo(1540, SIMS + 2); c.lineTo(1476, SIMS + 2); c.closePath(); }; shape(c, gl, "rgba(214,242,250,.55)", null); inside(c, gl, () => { c.fillStyle = "rgba(70,140,240,.6)"; c.beginPath(); c.moveTo(1466, 270); c.lineTo(1466, 200); for (let i = 0; i <= 8; i++) c.lineTo(1466 + i * 11, 200 + Math.sin(t * TAU * 4 / DAUER + i) * (2 + J * 5)); c.lineTo(1556, 270); c.fill(); c.beginPath(); rund(c, spirale(1508, 230, 20, 1.6, t * TAU * 1 / DAUER)); strich(c, 5, "rgba(20,70,200,.45)"); }); shape(c, gl, null, KON, 4.5); c.beginPath(); c.moveTo(1482, 184); c.lineTo(1486, 244); strich(c, 4, "rgba(255,255,255,.8)");
  for (const [x, f, k] of [[1590, "#ff7a9c", 0], [1652, "#7fcf6a", 1]]) { shape(c, box(x - 26, 212, 52, 46, 7), "#f3f0ea", KON, 4.5); c.fillStyle = "rgba(60,60,110,.2)"; c.fillRect(x + 6, 215, 17, 40); shape(c, ell(x, 212, 27, 8), f, KON, 4); c.fillStyle = f; c.beginPath(); c.roundRect(x - 18 + k * 14, 214, 9, 21, 5); c.fill(); }
  c.restore();
}
function blattPapier(c, x, y, w, h, r, fn) { at(c, x, y, r, 1, () => { shape(c, box(-w / 2 + 7, 8, w, h, 3), "rgba(80,40,20,.3)", null); shape(c, box(-w / 2, 0, w, h, 3), lin(c, 0, h, [[0, "#fffaf0"], [1, "#eee2d2"]]), "#6d5a4c", 3.5); inside(c, box(-w / 2, 0, w, h, 3), fn); shape(c, ell(0, 12, 8), "#ff6a5a", "#6d2a2a", 3); shape(c, ell(-2, 10, 2.4), "#ffd0c8", null); }); }
/** Die Bilder an der Wand leben mit: Sonne geht auf, die drei Freunde springen */
function bilder(c, t, n, b, J) {
  blattPapier(c, 1600, -186, 210, 168, -0.04 + Math.sin(t * TAU * 2 / DAUER) * 0.012 + J * Math.sin(t * 8) * 0.03, () => {
    const sy = 122 - J * 66; for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI + Math.sin(t * 2) * 0.05; wachs(c, [[Math.cos(a) * 36, sy + Math.sin(a) * 36], [Math.cos(a) * (50 + J * 8), sy + Math.sin(a) * (50 + J * 8)]], 6, "#f5b52a", i, 0, 0.4); } shape(c, ell(0, sy, 28), "#ffd94d", null); wachs(c, ring(0, sy, 28, 28, 3 + n), 4, "#e08a1c", n, 0, 0.3); for (const s of [-1, 1]) shape(c, ell(s * 9, sy - 8, 3.4), "#5b4050", null); wachs(c, [[-10, sy + 4], [0, sy + 10], [10, sy + 4]], 3.5, "#5b4050", 1, 0, 0);
    ["#e8443a", "#ff9a2e", "#ffd23f", "#4fb966", "#4f8ff0", "#a06be0"].forEach((f, i) => { const p = []; for (let k = 0; k <= 12; k++) { const a = PI + k / 12 * PI; p.push([Math.cos(a) * (92 - i * 8), 164 + Math.sin(a) * (86 - i * 8)]); } wachs(c, p, 8, f, i, 0, 0.6); });
    wachs(c, schraff(0, 172, 110, 22, 0.1, 0.4, 2, 0), 10, "#7cc76a", 4, 0, 0.6);
  });
  blattPapier(c, 1604, 2, 214, 166, 0.045 - J * Math.sin(t * 8) * 0.03, () => {
    wachs(c, [[-100, 148], [0, 144], [100, 149]], 6, "#7cc76a", 4, 0, 0.4); [[-60, 86, 26, "#ff9a2e"], [6, 98, 21, "#e85fa0"], [66, 106, 16, "#7a5be0"]].forEach(([x, y0, r, f], i) => { const y = y0 - J * Math.abs(Math.sin(t * 8 + i * 1.1)) * 26, q = "#4b3b60", w = J * 1; for (const s of [-1, 1]) { wachs(c, [[x + s * r * 0.5, y + r], [x + s * r * (0.7 + w * 0.3), y + r + 24]], 4.5, q, i, 0, 0.3); wachs(c, [[x + s * r * 0.9, y + 4], [x + s * r * 1.35, y + 6 - w * 18], [x + s * r * 1.4, y + 20 - w * (r + 32)]], 4.5, q, i, 0, 0.3); } wachs(c, schraff(x, y, r, r, -0.5, 0.34, i, 0.05), 6.5, f, i + n, 0, 0.6); wachs(c, ring(x, y, r, r, i + n), 4.5, q, i, 0, 0.3); const s = blick(1600 + x, 80, b, 2); shape(c, ell(x - r * 0.32 + s[0], y - 5 + s[1], 3.6), "#33274a", null); shape(c, ell(x + r * 0.36 + s[0], y - 5 + s[1], 2.8), "#33274a", null); if (w > 0.3) shape(c, c => { c.arc(x, y + r * 0.2, r * 0.42, 0, PI); c.closePath(); }, "#b3122a", "#33274a", 2.5); else wachs(c, [[x - r * 0.4, y + r * 0.3], [x, y + r * 0.55], [x + r * 0.4, y + r * 0.3]], 3, "#33274a", 1, 0, 0); });
  });
}
function signatur(c, J, t) {
  at(c, 1604, 196, -0.04, 0.56, () => {
    shape(c, box(-168, -34, 330, 84, 4), "rgba(60,30,30,.35)", null); shape(c, box(-176, -44, 330, 84, 4), PAPIER, INK, 5);
    const s = (p, i) => wachs(c, p, 9, ["#e8262f", BLAU, GRUEN, "#e88a00", "#8a4be0", ROT, BLAU][i], i, 0, 0.5);
    s([[-150, -24], [-152, 22]], 0); s([[-122, -22], [-148, 0], [-120, 22]], 0); s([[-106, 20], [-106, -4], [-88, -8]], 1); s([[-72, -4], [-72, 20]], 2); shape(c, ell(-72, -20, 4), GRUEN, null); s([[-50, -24], [-50, 18], [-38, 20]], 3); s([[-62, -8], [-36, -8]], 3);
    s([[8, -14], [-22, -14.5], [-22, -14], [-21, -13], [8, 19], [8, 20], [7, 20], [-24, 20]], 4); // spiegelverkehrtes Z
    s([[20, 6], [40, 4], [38, -10], [22, -6], [22, 16], [42, 18]], 5); s([[56, -24], [56, 20]], 6);
    at(c, 112, -4, 0.2 + J * Math.sin(t * 7) * 0.25, 1 + J * 0.2, () => { shape(c, star(2, 4, 34, 16), "rgba(0,0,0,.25)", null); shape(c, star(0, 0, 34, 16), lin(c, -34, 30, [[0, "#ffe98a"], [1, "#f5a800"]]), INK, 5); shape(c, star(-3, -4, 14, 7), "rgba(255,255,255,.6)", null); });
  });
}
/** Sonnenstrahlen durch das Fenster, Staub tanzt darin */
function strahlen(c, t) {
  c.save(); c.globalCompositeOperation = "screen"; const a = 0.24 + Math.sin(t * TAU * 2 / DAUER) * 0.03;
  for (const [x0, x1, u0, u1] of [[60, 200, 830, 1080], [240, 400, 1110, 1390]]) for (let i = 0; i < 4; i++) { const w = i * 13, g = c.createLinearGradient(x0, -200, u0 + 100, 660); g.addColorStop(0, "rgba(255,236,170,0)"); g.addColorStop(0.3, `rgba(255,228,150,${a * 0.42})`); g.addColorStop(0.62, `rgba(255,214,130,${a * 0.24})`); g.addColorStop(1, "rgba(255,210,120,0)"); shape(c, poly([[x0 + w, -220], [x1 - w, -220], [u1 + 160 - w * 1.6, 668], [u0 + 60 + w * 1.6, 668]]), g, null); }
  for (let i = 0; i < 22; i++) { const [q, w] = K.streu(i + 3), k = (w + t / DAUER) % 1, x = mix(230 + q * 160, 860 + q * 460, k) + Math.sin(t * TAU * 2 / DAUER + i) * 14, y = mix(-120, 520, k); c.fillStyle = `rgba(255,248,214,${0.75 * Math.sin(k * PI)})`; c.beginPath(); c.arc(x, y, 1.8 + q * 2.4, 0, TAU); c.fill(); }
  c.restore();
}
/** Papiervogel döst auf dem echten Tor, um das sich niemand kümmert */
function vogel(c, t, b) {
  const auf = puls(t, 5.2, 5.5, 7.2, 8.2), wach = nah(t, 4.5, 4.7) * (1 - nah(t, 8.5, 8.8)), x = 1704 - auf * 26 + Math.sin(t * 3) * 10 * auf, y = 398 - auf * 96 + Math.sin(t * TAU * 4 / DAUER) * (1 + auf * 8), fl2 = Math.sin(t * 17) * auf;
  at(c, x, y, -0.06 + auf * 0.12, 1.35, () => { shape(c, poly([[-30, 2], [30, -8], [54, -26], [38, 10], [6, 20]]), "#ffd9e6", KON, 4); shape(c, poly([[-30, 2], [-24, -28], [-6, -4]]), "#ffb6cf", KON, 4); shape(c, poly([[-30, 2], [-24, -28], [-50, -16]]), "#fff0f5", KON, 4); shape(c, poly([[-4, 0], [30, -6], [16, 6 - 40 * (0.4 + 0.6 * fl2) * (auf > 0.05 ? 1 : 0.3)]]), "#fff0f5", KON, 4); if (wach > 0.5) shape(c, ell(-31, -13, 3.2), KON, null); else { c.beginPath(); c.arc(-31, -14, 4.5, 0.2, PI - 0.2); strich(c, 2.6, KON); } });
}
function vorne(c) {   // ganz nah, im Schatten und ruhig
  at(c, 60, 724, -0.1, 1, () => { shape(c, box(-190, -40, 330, 64, 10), lin(c, -40, 24, [[0, "#b8453f"], [1, "#7c2a38"]]), "#33203a", 6); shape(c, poly([[140, -38], [140, 22], [206, 2], [206, -18]]), "#93343a", "#33203a", 6); c.fillStyle = "rgba(255,220,180,.3)"; c.fillRect(-180, -34, 314, 9); });
  at(c, 1730, 728, 0.08, 1, () => { shape(c, ell(0, 0, 128, 66), "#3f7f8c", "#1f3350", 6); shape(c, ell(0, -6, 74, 36), "#24485e", "#1f3350", 5); c.beginPath(); c.ellipse(0, -2, 116, 56, 0, 3.4, 5.2); strich(c, 7, "rgba(200,240,240,.35)"); });
}

// ---------- Das gemalte Tor ----------
function gemaltesTor(c, n, t) {
  if (t < ZUG[1].t0 || t > 8.3) return;
  const wx = t < 4.95 ? 900 : mix(960, nala(Math.min(t, 6.42)).x + 176, nah(t, 4.95, 5.15)), dt = Math.max(0, t - 6.62), fall = Math.min(192, G0 / 2 * dt * dt), platt = nah(t, 7.0, 7.22), weg = 1 - nah(t, 7.35, 8.2), beb = puls(t, 5.1, 5.13, 5.2, 5.75), b = t > 5.08 && t < 5.8 ? 1 - nah(t, 5.42, 5.75) : 0, wind = beb * Math.sin(t * 34) * 7;
  const beule = ([x, y]) => { const a = x - BALL[0], d0 = y - BALL[1], d = Math.hypot(a, d0) || 1, k = 52 * b * Math.exp(-(d * d) / 12000); return [x + a / d * k + wind * Math.exp(-((y - 440) ** 2) / 20000), y + d0 / d * k + k * 0.25]; };
  const kN = zugK(4, t), zug = (p, a, l = 0.16) => bis(p, clamp((kN - a * (1 - l)) / l, 0, 1));
  const alles = () => {
    const z = rng(31), zz = rng(44), netz = (p, i, w = 7, f = "#3d84ff") => { if (p.length < 2) return; wachs(c, p, w + 7, "rgba(255,255,255,.8)", i, 0, 0); wachs(c, p, w, f, n + i, 0, 0.6); }, H = HINTEN;
    const faden = (a, d, i) => { const p = []; for (let k = 0; k <= 12; k++) p.push(beule([a[0] + (d[0] - a[0]) * k / 12 + zz(-2.4, 2.4), a[1] + (d[1] - a[1]) * k / 12 + zz(-2.4, 2.4)])); const k = clamp((kN - (i % 20) / 20) / 0.18, 0, 1); if (k > 0) netz(bis(p, k), i); };
    for (let i = 1; i < 7; i++) { const x = H.l + i * 40; faden([x + z(-4, 4), H.o], [x + z(-5, 5), H.u], i * 2 + 1); }
    for (let i = 1; i < 6; i++) { const y = H.o + i * 42; faden([H.l, y + z(-4, 4)], [H.r, y + z(-6, 6)], i * 3 + 20); }
    for (let i = 1; i < 6; i++) { const u = i / 6, a = [[1396, 252 + u * 386], [1372, 296 + u * 314 + z(-6, 6)], [H.r, H.o + u * 246]], d = [[996 + u * 20, 290 + u * 348], [1034, 316 + u * 290], [H.l, H.o + u * 246]]; if (kN > 0) { netz(zug(a, i / 7), i + 40); netz(zug(d, i / 7), i + 50); } }
    if (kN > 0) for (let i = 1; i < 7; i++) netz(zug([[986 + i * 60, 284 - i * 6], [1040 + i * 50, 314 - i * 2], [H.l + i * 40, H.o]], i / 8), i + 60);
    const kR = zugK(3, t); if (kR > 0) { netz(bis(RAHMEN, kR), 70, 14, BLAU); if (kR >= 1) { netz([[1402, 244], [1372, 296], [H.r, H.o]], 74, 13, BLAU); netz([[1398, FUSS - 4], [1374, 610], [H.r, H.u]], 75, 13, BLAU); netz([[986, 288], [1028, 318], [H.l, H.o]], 76, 13, BLAU); netz([[1018, FUSS - 4], [1040, 612], [H.l, H.u]], 77, 13, BLAU); } }
    [[PFOSTEN_L, 1], [PFOSTEN_R, 2], [LATTE, 5]].forEach(([p, i]) => { const k = zugK(i, t); if (k <= 0) return; const q = bis(schritte(p, 24), k); if (q.length < 2) return; wachs(c, q, 46, "#fff", 1, 0, 0); wachs(c, q, 34, BLAU2, n, 0, 0.8); wachs(c, q.map(([x, y]) => [x - 3, y - 3]), 23, BLAU, n + 1, 0, 0.9); wachs(c, q.map(([x, y]) => [x - 8, y - 7]), 6, "#a9ccff", n + 2, 0, 0.3); });
  };
  const TEILUNG = 452, naht = wx < 950 ? 900 : wx; if (t < 4.95) { alles(); return; } c.save(); c.globalAlpha *= weg;
  // unten: steht noch, soweit nicht drübergelaufen wurde
  if (wx < 1440) { c.save(); c.beginPath(); c.moveTo(naht - 34, TEILUNG - 1); const z = rng(9); for (let i = 1; i <= 8; i++) c.lineTo(naht + z(-12, 22) + (i % 2 ? 14 : -10), TEILUNG + i * 27); c.lineTo(1700, 700); c.lineTo(1700, TEILUNG - 1); c.closePath(); c.clip(); alles(); c.restore(); }
  // oben: hängt noch einen Moment in der Luft, fällt dann und zerbröselt
  c.save(); if (dt > 0) { c.translate(1200, FUSS + 4); c.scale(1 + platt * 0.12, 1 - platt * 0.86); c.translate(-1200, -FUSS - 4 + fall); } c.beginPath(); c.moveTo(700, -300); c.lineTo(1800, -300); c.lineTo(1800, TEILUNG); const z = rng(19); for (let i = 0; i <= 44; i++) c.lineTo(1800 - i * 25, TEILUNG + (1800 - i * 25 < naht ? (i % 2 ? 9 : -9) + z(-5, 5) : 0)); c.closePath(); c.clip(); alles(); c.restore(); c.restore();
}
/** Schatten des Tors auf dem Papier: Das Gemalte steht wirklich */
function torSchatten(c, t) {
  const a = 0.2 * (1 - nah(t, 6.5, 7)); if (t < ZUG[1].t0 || a <= 0) return; const s = (x, y) => { const h = FUSS - y; return [x + h * 0.5, FUSS + 6 + h * 0.11]; };
  c.save(); c.strokeStyle = `rgba(52,40,110,${a})`; c.lineWidth = 24; c.beginPath(); for (const [p, i] of [[PFOSTEN_L, 1], [PFOSTEN_R, 2], [LATTE, 5]]) { const k = zugK(i, t); if (k > 0) { const q = bis(p, k).map(([x, y]) => s(x, y)); q.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); } } c.stroke(); c.restore();
}
/** Verwischt: Die Farbe schmiert in Laufrichtung mit */
function schmiere(c, t) {
  const a = puls(t, 4.95, 5.12, 6.5, 7.3); if (a <= 0) return; const wx = mix(1010, nala(Math.min(t, 6.42)).x + 246, nah(t, 4.95, 5.15)), zf = rng(8); c.save(); c.globalAlpha *= a; c.lineCap = "round";
  for (let i = 0; i < 10; i++) { const y = 472 + i * 18 + zf(-5, 5), e = wx + zf(-10, 62), l = zf(130, 230), x0 = Math.max(980 + zf(0, 34), e - l * (1 + nah(t, 5.5, 6) * 0.9)); c.lineWidth = zf(10, 28); c.strokeStyle = linX(c, x0, e, [[0, "rgba(31,107,255,.35)"], [0.16, "rgba(31,107,255,1)"], [0.6, "rgba(70,140,255,.9)"], [1, "rgba(130,180,255,0)"]]); c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(x0 + (e - x0) * 0.3, y - 10, x0 + (e - x0) * 0.6, y + 12, e, y + zf(-6, 6)); c.stroke(); }
  for (let i = 0; i < 12; i++) shape(c, ell(wx + zf(-60, 70), zf(470, 640), zf(3, 8)), i % 3 ? BLAU : "#8dbbff", null); c.restore();
}

// ---------- Riesenstift und viel zu langer Arm ----------
function riesenstift(c, S, n, stift) {
  at(c, S.p[0], S.p[1], S.rot, S.g, () => {
    const griff = hand(c, n, stift); if (stift) {
      const ko = box(-34, -330, 68, 262, 8), sp = c => { c.moveTo(-30, -70); c.lineTo(30, -70); c.lineTo(14, -10); c.quadraticCurveTo(4, 2, -8, -8); c.closePath(); };
      for (const p of [ko, sp]) { c.beginPath(); p(c); strich(c, 24, "#fff"); }
      shape(c, sp, linX(c, -30, 30, [[0, "#8fbcff"], [0.4, BLAU], [1, BLAU2]]), INK, 7); shape(c, ko, linX(c, -34, 34, [[0, "#8fbcff"], [0.4, "#2f78ff"], [1, "#0d3fc4"]]), INK, 7);
      inside(c, ko, () => { c.fillStyle = "#103a9e"; c.fillRect(-40, -300, 80, 12); c.fillRect(-40, -104, 80, 12); c.fillStyle = "#fbf6ea"; c.fillRect(-40, -276, 80, 160); c.fillStyle = "rgba(40,60,150,.22)"; c.fillRect(12, -330, 40, 270); c.fillStyle = "rgba(255,250,220,.75)"; c.fillRect(-28, -326, 7, 250); }); wachs(c, [[-16, -262], [0, -276], [14, -258], [2, -244], [-14, -250]], 7, BLAU, 2, 0, 0.3); shape(c, ko, null, INK, 7);
    }
    griff();
  });
}
/** Kinderzeichnungsarm von der Schulter bis zur Hand: krakelig, schraffiert über den Rand, mit Stickerrand */
function armPfad(S0, S) {
  const P = S.hand, d = P[0] - S0[0], k = S.e, top0 = Math.min(P[1] - 110 * k, mix(P[1] - 20, 70, sm(k * 1.4))), top = flach ? Math.max(top0, Math.min(P[1] - 20, 30)) : top0, fx = d / 842, fy = (S0[1] - top) / 632, A = [S0[0] + 88 * mix(0.5, 1, k), mix(S0[1], top, 0.405)], B = [S0[0] + d * 0.58, top], r = mix(0.4, 1, k);
  return schritte([...bez(S0, [S0[0] + 96 * r, S0[1] + 66 * fy * r], [A[0] + 14 * r, A[1] + 170 * fy], A, 40), ...bez(A, [A[0] - 14 * r, A[1] - 240 * fy], [B[0] - 240 * fx, B[1] + 6], B, 40), ...bez(B, [B[0] + 160 * fx, B[1] - 8 * k], [P[0] - 72 * fx, Math.max(P[1] - 94 * k, top - 10)], P, 40)], 11);
}
function langerArm(c, p, n, e) {
  const N = p.length, z = rng(60 + n), D = mix(17, 31, e) / 30, nor = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const neben = (h, w) => p.map(([x, y], i) => { const [a, b] = nor(i), k = (h + z(-w, w) + Math.sin(i * 0.55 + h) * w * 0.8) * D; return [x + a * k, y + b * k]; }).filter((_, i) => i % 2 === 0 || i === N - 1); if (N < 3) return;
  const zack = []; for (let i = 0; i < N - 1; i++) { const [a, b] = nor(i), s = i % 2 ? 1 : -1, k = s * z(18, 31) * D, v = s * 8 * D; zack.push([p[i][0] + a * k + b * v, p[i][1] + b * k - a * v]); }
  c.lineJoin = c.lineCap = "round"; c.beginPath(); rund(c, p); strich(c, 82 * D, "#fff"); c.beginPath(); rund(c, p); strich(c, 40 * D, PAPIER); wachs(c, p, 30 * D, O[0], n, 0, 0.5); if (zack.length > 2) wachs(c, zack, 11 * D, O[0], n + 3, 0, 0.8);
  wachs(c, neben(9, 2.4), 13 * D, O[1], n + 6, 0, 0.6); wachs(c, neben(13, 2), 5 * D, "#d9560a", n + 7, 0, 0.3); wachs(c, neben(-11, 1.6), 5 * D, "#ffe6ae", n + 5, 0, 0.2);   // Schatten unten, Kantenlicht oben
  for (const s of [-1, 1]) wachs(c, neben(s * 20, 2.6), 10 * D, INK, n + s + 2, 0, 0.7); wachs(c, neben(17, 4), 4 * D, INK, n + 8, 0, 0);
}
/** Krakelhand greift den Stift (Stift-Koordinaten); gibt die Finger zurück, die davor liegen */
function hand(c, n, stift) {
  const F = [-214, -184, -154, -125].map((y, i) => [[-50, y + 6], [-12, y - 9 + i], [28, y - 3], [45 - (i === 3 ? 8 : 0), y + 7]]), D = [[-30, -206], [14, -238], [62, -240]], H = ell(-56, -168, 34, 60, 0.06), teil = (p, b, w = 25) => { c.lineCap = c.lineJoin = "round"; c.beginPath(); rund(c, p); strich(c, w + b, b > 20 ? "#fff" : INK); };
  for (const b of [36, 14]) { teil(D, b, 28); if (!stift) for (const p of F) teil(p, b); c.beginPath(); H(c); strich(c, b, b > 20 ? "#fff" : INK); }
  wachs(c, D, 27, O[0], n + 7, 0, 0.6); shape(c, H, O[0], null); wachs(c, schraff(-58, -168, 30, 56, -0.6, 0.24, 3, 0.04), 11, O[1], n, 0, 0.6);
  return () => { if (!stift) shape(c, box(-52, -218, 88, 104, 20), O[1], null); for (const p of F) teil(p, 14); c.save(); c.beginPath(); c.rect(-84, -224, 48, 112); c.clip(); shape(c, H, O[0], null); wachs(c, schraff(-58, -168, 30, 56, -0.6, 0.24, 3, 0.04), 11, O[1], n, 0, 0.6); c.restore(); F.forEach((p, i) => { teil(p, 13); wachs(c, p, 25, O[0], n + i, 0, 0.8); wachs(c, p.map(([x, y]) => [x, y + 7]), 8, O[1], n + i, 0, 0.3); wachs(c, p.slice(0, 3).map(([x, y]) => [x + 4, y - 7]), 4.5, "#ffe0a0", n + i, 0, 0); }); wachs(c, spirale(-62, -166, 15, 1.8), 5, "#d9560a", n, 0, 0); };
}

// ---------- Jubel und Kleinkram ----------
function jubel(c, n, t) {
  const g = K.back(clamp((t - 5.1) / 0.22, 0, 1)) * (1 - nah(t, 5.75, 6)); if (t < 5.1 || g <= 0.02) return;
  at(c, BALL[0], BALL[1], 0, g, () => { const p = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU - 0.2, r = (i % 2 ? 80 : 142) + Math.sin(t * 6 + i) * 4; p.push([Math.cos(a) * r, Math.sin(a) * r]); } glow(c, 0, 0, 230, "255,220,90", 0.7); c.lineJoin = "round"; shape(c, poly(p), "rgba(255,214,40,.92)", null); wachs(c, schraff(0, 0, 76, 76, -0.6, 0.2, 6, 0.1), 13, GELB, n, 0, 0.6); const ek = (w, f) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); strich(c, w, f); }; ek(17, "#fff"); ek(9, "#f08a00"); });
}
function torSchrift(c, n, t) {
  if (t < 5.12 || t > 6.8) return; const B = [[[[-108, -44], [-70, -48], [-30, -46]], [[-70, -46], [-72, 0], [-66, 44]]], [ring(8, 2, 32, 40, 4, 0.03, 0.3)], [[[62, 44], [60, 0], [62, -44]], [[60, -42], [116, -50], [112, 2], [66, 4]], [[72, 4], [94, 22], [116, 44]]], [[[146, -52], [144, -20], [143, 10]], [[142, 38], [143, 40], [144, 41]]]], MX = [-70, 8, 88, 144];
  const alle = fn => at(c, 1072, flach ? 158 : 138, -0.1, flach ? 0.88 : 1.06, () => B.forEach((l, i) => { const g = Math.max(0, K.back(clamp((t - 5.12 - i * 0.05) / 0.2, 0, 1))) * (1 - nah(t, 6.4 + i * 0.05, 6.62 + i * 0.05)), h = Math.sin(t * 8 + i) * 4 * jub(t); if (g > 0.02) at(c, MX[i], h, (1 - g) * -0.5, g, () => { c.translate(-MX[i], 0); fn(l, i); }); }));
  c.save(); c.translate(20, 24); alle(l => l.forEach(p => { c.lineCap = c.lineJoin = "round"; c.beginPath(); rund(c, p); strich(c, 36, "rgba(14,40,70,.22)"); })); c.restore();
  alle((l, i) => l.forEach(p => wachs(c, p, 17, "", i, 28))); alle((l, i) => { l.forEach(p => { c.beginPath(); rund(c, p); strich(c, 28, INK); }); l.forEach(p => { wachs(c, p, 18, ROT, n + i, 0, 0.7); wachs(c, p.map(([x, y]) => [x - 4, y - 4]), 4, "#ffb3a8", n + i, 0, 0); }); });
}
/** Wachskrümel rieseln, wo der Stift gerade malt, und bleiben kurz liegen */
function kruemel(c, t) {
  const z = rng(12); for (let i = 0; i < 70; i++) { const t0 = 2.62 + i * 0.043, vx = z(-150, 150), vy = z(60, 260), g = z(6, 12), r = z(0, 3), bo = z(646, 690), u = t - t0, a = 1 - nah(t, 6.6 + i * 0.012, 7.4 + i * 0.01); if (u < 0 || a <= 0 || !ZUG.some((q, j) => j && t0 >= q.t0 && t0 <= q.t1)) continue; const [x, y] = spitze(t0).p, T = (vy + Math.sqrt(vy * vy + 2 * G0 * Math.max(4, bo - y))) / G0, v = Math.min(u, T); c.save(); c.globalAlpha *= a; at(c, x + vx * v, y - vy * v + G0 / 2 * v * v, r + v * 5, 1, () => shape(c, box(-g, -g * 0.5, g * 2, g, 3), i % 3 ? BLAU : "#8dbbff", "#fff", 3)); c.restore(); }
}
/** Gekritzelte Flugspur bis an den Ball */
function flugspur(c, t) {
  const a = 1 - nah(t, 5.55, 5.95); if (t < 4.22 || a <= 0) return; const q = []; for (let u = 4.2; u <= Math.min(t, 5.08); u += 0.01) { const p = ball(u); q.push([p[0], p[1] + Math.sin(u * 40) * 3]); } const p = schritte(q, 7), n = p.length - 6; if (n < 6) return;
  c.save(); c.globalAlpha *= a; c.lineCap = "round"; for (const [dw, col] of [[20, "#fff"], [11, INK], [0, "#ffe23f"]]) for (let i = n % 7; i + 4 < n; i += 7) { const k = i / n; c.beginPath(); c.moveTo(...p[i]); for (let j = 1; j < 5; j++) c.lineTo(...p[i + j]); strich(c, 7 + k * 8 + dw, col); } c.restore();
}
function staunen(c, r, dir, b, x, y) { const x0 = dir * r * 0.14, [u, v] = blick(x, y, b, r * 0.12); for (const s of [-1, 1]) { shape(c, ell(x0 + s * r * 0.31, -r * 0.08, r * 0.28, r * 0.34), "#fff", INK, r * 0.06); shape(c, ell(x0 + s * r * 0.31 + u, -r * 0.08 + v, r * 0.12), INK, null); shape(c, ell(x0 + s * r * 0.31 + u - r * 0.04, -r * 0.13 + v, r * 0.04), "#fff", null); } shape(c, ell(x0 + dir * r * 0.03, r * 0.5, r * 0.21, r * 0.23), "#7a1f2b", INK, r * 0.075); shape(c, ell(x0 + dir * r * 0.03, r * 0.6, r * 0.13, r * 0.08), "#ff8f9f", null); }
/** Gegnerin mit Schuh, Bart und Kantenlicht */
function gegnerin(c, t, n, b) {
  const q = nala(t), y = NY - q.h + q.bob, st = t > 3.5 && t < 5.5, rub = q.rub * Math.sin(t * 30) * 16, sx = 34 + q.lauf * q.schritt * 34 + (q.rub ? 44 : 0) + rub, sy = 108 - (q.lauf * Math.max(0, Math.cos(t * 21)) * 22) + q.h * 0.18;
  K.schatten(c, q.x + 26 + q.h * 0.3, 112 - q.h * 0.4, 0.26, 664);
  if (q.lauf > 0.2 || q.rub > 0.4) for (const [y0, l] of [[-34, 34], [4, 46], [42, 34]]) { const x = q.x - q.dir * (124 + Math.sin(t * 24 + y0) * 6), p = [[x, y + y0], [x - q.dir * l, y + y0]]; c.lineCap = "round"; for (const [w, f] of [[17, INK], [8, "#fff"]]) { c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[1]); strich(c, w, f); } }
  at(c, q.x, y, q.rot, q.br, () => {
    K.drawHead(c, "nala", 0, 0, NR, { dir: q.dir, mood: t > 5.5 && t < 6.5 ? "angry" : t > 7 && t < 8.6 ? "happy" : "", blink: (t > 1.96 && t < 2.42) || (t > 0.7 && t < 0.8), look: Math.atan2(b[1] - y, b[0] - q.x), t }); if (st) staunen(c, NR, q.dir, t < 4.3 ? [1200, 420] : b, q.x, y);
    c.beginPath(); c.arc(0, 0, NR * 0.9, PI * 0.93, PI * 1.12); strich(c, 6, "rgba(255,226,160,.5)");
    const kb = zugK(0, t), ab = 1 - nah(t, 7.5, 8.3); if (kb > 0 && ab > 0) { c.save(); c.globalAlpha *= ab; const p = bis(schritte(bart(q.dir), 6), kb); if (p.length > 2) for (const [w, f, d] of [[14, INK, 11], [14, "#4d90ff", 0]]) wachs(c, p, w, f, n + 2, d); c.restore(); }
    K.drawWornShoe(c, undefined, q.dir * sx, sy, 44, q.dir, "#22d3ee", q.dir * (0.06 + q.rub * 0.12 - q.lauf * q.schritt * 0.25), t); if (t > 5 && t < 8.4) { c.save(); c.globalAlpha *= nah(t, 5, 5.2) * (1 - nah(t, 7.6, 8.4)); shape(c, ell(q.dir * (sx + 44), sy + 14, 26, 8, 0.1), BLAU, null); c.restore(); }
  }, 1);
  const s = puls(t, 3.5, 3.58, 3.95, 4.1); if (s > 0.02) for (const [w, a] of [[-0.55, 34], [0, 44], [0.55, 34]]) { const r0 = 142, p = r => [q.x + Math.sin(w) * r, y - Math.cos(w) * r]; for (const [d, f] of [[17, INK], [8, "#ffe23f"]]) { c.beginPath(); c.moveTo(...p(r0)); c.lineTo(...p(r0 + a * s)); strich(c, d, f); } }
}
const superbild = {
  zeit: 5.36, arena: "stadion", chars: ["idee", "nala"],
  lage: t0 => { const t = ((t0 % DAUER) + DAUER) % DAUER; return { p: [{ x: -900, meter: t < 1.4 ? 100 : 30 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 }, stand: t > 5.1 ? [3, 1] : [2, 1] }; },   // Figuren und Ball zeichnet der Aufbau groß
  hinten(c, s) {
    flach = c.canvas.width / c.canvas.height > 1.9; const t = ((s.t % DAUER) + DAUER) % DAUER, n = 1 + Math.floor(t * 2.4) % 3, b = ball(t), J = jub(t);
    garten(c, t); blit(c, layer("kritzel-raum", R.x0, R.y0, R.x1, R.y1, raum)); bilder(c, t, n, b, J); signatur(c, J, t); teddy(c, t, b, J); schachtel(c, t, b, J); malglas(c, t, J); strahlen(c, t);
  },
  vorn(c, s) {
    const t = ((s.t % DAUER) + DAUER) % DAUER, n = 1 + Math.floor(t * 2.4) % 3, b = ball(t), k = kritzel(t), S = spitze(t), aktiv = t > 1.12 && t < 7.2, stift = t > 1.38 && t < 6.95, pfad = armPfad([k.x + 106, k.y + 60], S);
    // Schlagschatten: Arm und Stift an der Wand, Figuren auf dem Papier
    if (S.e > 0.05) { c.save(); c.beginPath(); c.rect(R.x0, R.y0, R.x1 - R.x0, SIMS - R.y0); c.clip(); c.translate(54, 62); c.globalAlpha = 0.2 * S.e; c.lineCap = "round"; c.beginPath(); rund(c, pfad); strich(c, 50, "#0e2846"); at(c, ...S.p, S.rot, S.g, () => { shape(c, box(-42, -336, 84, 300, 14), "#0e2846", null); shape(c, ell(-40, -168, 66, 74), "#0e2846", null); }); c.restore(); }
    torSchatten(c, t); K.schatten(c, k.x + 34 + k.h * 0.4, 134 - k.h * 0.7, 0.28, 666); { const h = clamp((612 - b[1]) / 420, 0, 1); if (!(t > 5.08 && t < 5.5)) K.schatten(c, b[0] + 12 + h * 70, 50 - h * 16, 0.28 * (1 - h * 0.6), 664); }
    jubel(c, n, t); gemaltesTor(c, n, t); schmiere(c, t); torSchrift(c, n, t); kruemel(c, t); flugspur(c, t); gegnerin(c, t, n, b);
    const kugel = () => { const v = t > 5.1 && t < 5.4 ? 1 - 0.1 * Math.cos((t - 5.1) * 30) * (1 - (t - 5.1) / 0.3) : 1; at(c, b[0], b[1], 0, v, () => { shape(c, ell(0, 0, 57), "#fff", null); shape(c, ell(0, 0, 52), "#fff", INK, 5); K.drawBall(c, "klassik", 0, 0, 50, b[0] / 50, 1, null, { t }); c.beginPath(); c.arc(0, 0, 45, PI * 1.05, PI * 1.5); strich(c, 5, "rgba(255,240,190,.9)"); }, 2 - v); };
    const greift = () => { langerArm(c, pfad, n, S.e); riesenstift(c, S, n, stift); }; if (aktiv && S.e >= 0.2) greift();
    malt = aktiv; stummel = !stift; zunge = t > 1.95 && t < 5.1; at(c, k.x, k.y, k.rot, 1, () => { K.drawWornShoe(c, undefined, k.fx, k.fy, 48, 1, "#ff6b1a", k.fr, t); const z = aktiv && t < 5.1 && t > 1.4 ? S.p : b; K.drawHead(c, "idee", 0, 0, KR, { dir: 1, mood: t > 5.12 && t < 7.1 ? "happy" : "", t, look: Math.atan2(z[1] - k.y, z[0] - k.x), blink: (t > 0.9 && t < 1) || (t > 8.3 && t < 8.4) }); }); malt = zunge = false; stummel = true; if (aktiv && S.e < 0.2) greift(); kugel();   // der Ball liegt immer obenauf
  },
  ganzvorn(c, s) { const t = ((s.t % DAUER) + DAUER) % DAUER; vogel(c, t, ball(t)); vorne(c); },
};
export default { name: "Kritzel", satz: "Gemalt von einem Fünfjährigen und sehr zufrieden damit.", char: { skin: O[0], hair: BLAU, acc: "#ff9a2e" }, stil, superName: "Selbst gemaltes Tor", superSatz: "Er malt ein zweites Tor mitten aufs Feld, und es zählt. Drüberlaufen verwischt es.", superFarbe: "#5aa2ff", superbild, szenen: [0.3, 3.9, 5.36], filmdauer: DAUER };
