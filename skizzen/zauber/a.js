// Zauberlehrling, Fassung A: ein Kind unter einem viel zu großen Hut. Der Hut ist Zauberstab, Stimmung und Froschversteck in einem.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const HUT = "#8a35f5", HUT_D = "#5a17b8", HUT_H = "#b98aff", GELB = "#ffd21f", LIME = "#b9f227", LIME_D = "#74b80e", HAUT = "#e0a06a", HAAR = "#4a2417", PINK = "#ff5fa8";
const LW = 0.085, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const nib = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function sternPfad(c, x, y, r, a = 0) { c.beginPath(); for (let k = 0; k < 10; k++) { const w = a - Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.52 : r; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); }
function stern(c, x, y, r, col, lw, a = 0, rand = false) { c.lineJoin = "round"; sternPfad(c, x, y, r, a); if (rand) nib(c, lw * 4.4, "#fff"); nib(c, lw * 2); c.fillStyle = col; c.fill(); }

// ---------- Hut (Einheit: Kopfradius, Ursprung = Mitte der Krempe) ----------
/** Kegel entlang einer Mittellinie, die an einer Stelle umknickt: lean = Neigung, bend = Knick, at = Knickhöhe, len = Länge */
function kegel(h) {
  const L = [], R = [], M = [], n = 30; let x = 0, y = -0.02;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = h.lean + h.bend * sm(h.at - 0.2, h.at + 0.24, s) + (h.wob || 0) * s * s, w = 0.86 * (1 - s) ** 1.12 + 0.075;
    M.push([x, y, a]); L.push([x - Math.cos(a) * w, y - Math.sin(a) * w]); R.push([x + Math.cos(a) * w, y + Math.sin(a) * w]);
    x += Math.sin(a) * h.len / n; y -= Math.cos(a) * h.len / n;
  }
  return { L, R, M };
}
function kegelPfad(c, K) { c.beginPath(); K.L.forEach(p => c.lineTo(p[0], p[1])); for (let i = K.R.length - 1; i >= 0; i--) c.lineTo(K.R[i][0], K.R[i][1]); c.closePath(); }
/** Fläche in Streifen: am Knick schneidet sich der Rand selbst, ein einzelner Pfad bekäme dort Löcher */
function kegelFlaeche(c, K, col) { c.fillStyle = c.strokeStyle = col; c.lineWidth = 0.02; for (let i = 0; i < 30; i++) { c.beginPath(); for (const p of [K.L[i], K.R[i], K.R[i + 1], K.L[i + 1]]) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); c.stroke(); } }
function krempe(c, d = 0) {
  c.beginPath(); c.moveTo(-1.5, 0.1 + d); c.bezierCurveTo(-1.2, -0.3, -0.6, -0.3, 0, -0.3); c.bezierCurveTo(0.6, -0.3, 1.2, -0.3, 1.5, 0.1 + d);
  c.bezierCurveTo(1.62, 0.28 + d, 1.42, 0.36 + d, 1.25, 0.31 + d * 0.6); c.quadraticCurveTo(0, 0.27, -1.25, 0.31 + d * 0.6); c.bezierCurveTo(-1.42, 0.36 + d, -1.62, 0.28 + d, -1.5, 0.1 + d); c.closePath();
}
const hutLage = (c, h) => { c.translate(h.x || 0, -0.44 - h.lift); c.rotate(h.tilt); if (h.sc) c.scale(h.sc, h.sc); };
function hutRand(c, h) { c.save(); hutLage(c, h); const K = kegel(h), e = K.M[30]; kegelPfad(c, K); nib(c, LW * 4.8, "#fff"); krempe(c, h.droop); nib(c, LW * 4.8, "#fff"); sternPfad(c, e[0] + Math.sin(e[2]) * 0.1, e[1] - Math.cos(e[2]) * 0.1, 0.27, h.star || 0); nib(c, LW * 4.6, "#fff"); c.restore(); }
function hut(c, h) {
  c.save(); hutLage(c, h); c.lineJoin = c.lineCap = "round";
  const K = kegel(h), e = K.M[30];
  kegelPfad(c, K); nib(c, LW * 2); kegelFlaeche(c, K, HUT);
  c.save(); c.beginPath(); for (let i = 0; i < 30; i++) { const P = [K.L[i], K.L[i + 1], K.R[i + 1], K.R[i]]; if (P.reduce((a, p, j) => a + p[0] * P[(j + 1) % 4][1] - P[(j + 1) % 4][0] * p[1], 0) < 0) P.reverse(); P.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); } c.clip();
  // Schatten rechts, Glanz links, dem Kegel folgend
  c.beginPath(); const E = h.bend > 1 ? 13 : 30; for (let i = 0; i <= E; i++) c.lineTo(K.R[i][0], K.R[i][1]); for (let i = E; i >= 0; i--) { const m = K.M[i], r = K.R[i], q = E < 30 ? mix(0.35, 1, (i / E) ** 2) : 0.35; c.lineTo(mix(m[0], r[0], q), mix(m[1], r[1], q)); } c.closePath(); c.fillStyle = HUT_D; c.globalAlpha = 0.6; c.fill(); c.globalAlpha = 1;
  c.beginPath(); for (let i = 6; i < Math.max(9, h.at * 30 - 4.5); i++) c.lineTo(mix(K.M[i][0], K.L[i][0], 0.66), mix(K.M[i][1], K.L[i][1], 0.66)); nib(c, 0.13, HUT_H);
  // Falte am Knick
  const f = clamp(Math.round(h.at * 30), 5, 26), s = h.bend < 0 ? K.L : K.R, m = K.M[f];
  if (Math.abs(h.bend) > 0.8) { c.beginPath(); c.moveTo(s[f][0], s[f][1]); c.quadraticCurveTo(m[0], m[1] + 0.12, m[0] + (h.bend < 0 ? 0.2 : -0.2), m[1]); nib(c, LW * 0.75); }
  // Band
  c.beginPath(); c.moveTo(-1.2, -0.3); c.quadraticCurveTo(0, -0.08, 1.2, -0.3); c.lineTo(1.2, 0.3); c.lineTo(-1.2, 0.3); c.closePath(); c.fillStyle = GELB; c.fill(); nib(c, LW * 0.8);
  c.restore();
  // Krempe
  krempe(c, h.droop); nib(c, LW * 2);
  // Krempe: hintere Hälfte verdeckt der Kegel, vorn ein breiter Wulst
  c.fillStyle = HUT; c.fill();
  c.save(); krempe(c, h.droop); c.clip();
  c.beginPath(); c.moveTo(-1.7, 0.3 + h.droop); c.quadraticCurveTo(0, 0.1, 1.7, 0.3 + h.droop); c.lineTo(1.7, 0.9); c.lineTo(-1.7, 0.9); c.closePath(); c.fillStyle = HUT_D; c.fill();
  c.beginPath(); c.moveTo(-1.28, 0.06 + h.droop * 0.7); c.quadraticCurveTo(-1.1, -0.08, -0.98, -0.1); nib(c, 0.09, HUT_H);
  // Band und Kegelfuß über der hinteren Krempe
  c.beginPath(); c.moveTo(-0.93, -0.5); c.lineTo(-0.95, -0.02); c.quadraticCurveTo(0, 0.2, 0.95, -0.02); c.lineTo(0.93, -0.5); c.closePath(); c.fillStyle = GELB; c.fill(); nib(c, LW);
  c.fillStyle = "#ff9d14"; c.beginPath(); c.moveTo(0.4, -0.4); c.lineTo(0.9, -0.5); c.lineTo(0.9, -0.05); c.quadraticCurveTo(0.65, 0.04, 0.4, 0.06); c.closePath(); c.globalAlpha = 0.7; c.fill(); c.globalAlpha = 1;
  c.restore();
  stern(c, e[0] + Math.sin(e[2]) * 0.1, e[1] - Math.cos(e[2]) * 0.1, 0.27, h.glow ? "#fffbe0" : GELB, LW * 0.95, h.star || 0);
  c.restore();
}
function hutFuer(o) {
  const t = o.t || 0, m = o.mood || "", w = Math.sin(t * 2.6);
  const H = m === "happy" ? { lift: 0.84 + 0.07 * Math.abs(Math.sin(t * 5)), tilt: -0.16 + 0.05 * Math.sin(t * 5), lean: 0.2, bend: -1.95, at: 0.38, len: 2.2, wob: 0.3 * Math.sin(t * 5), droop: -0.1 }
    : m === "sad" ? { lift: -0.17, tilt: 0.06, lean: -0.22, bend: 2.75, at: 0.46, len: 2.6, wob: 0.06 * w, droop: 0.2 }
    : m === "angry" ? { lift: -0.02, tilt: 0.1, lean: -0.06, bend: 0.12, at: 0.5, len: 1.72, wob: 0.05 * Math.sin(t * 16), droop: -0.16, glow: true }
    : { lift: 0, tilt: -0.1, lean: 0.24, bend: -2.2, at: 0.46, len: 2.4, wob: 0.12 * w, droop: 0.03 };
  H.star = 0.25 * w; return { ...H, ...o.hut };
}

// ---------- Frosch: der verwandelte Ball (weißer Bauch mit Fünfeck), Einheit s ----------
/** o: { dir, q Stauchen, flug 0|1, rot, hut, backe 0..1 (Quak-Blase), rand, t, zu } */
export function frosch(c, x, y, s, o = {}) {
  const q = o.q || 0, lw = 0.13;
  c.save(); c.translate(x, y); c.scale((o.dir || 1) * s, s); c.rotate(o.rot || 0); c.lineJoin = c.lineCap = "round";
  const bein = (P, w, white) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (white) nib(c, w + lw * 4.6, "#fff"); else { nib(c, w + lw * 2); nib(c, w, LIME_D); } };
  const fuss = (px, py, a, white) => { c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.moveTo(-0.12, -0.16); c.lineTo(0.48, -0.32); c.quadraticCurveTo(0.42, -0.1, 0.58, 0); c.quadraticCurveTo(0.42, 0.1, 0.48, 0.32); c.lineTo(-0.12, 0.16); c.closePath(); nib(c, white ? lw * 4.6 : lw * 2, white ? "#fff" : INK); if (!white) { c.fillStyle = LIME; c.fill(); } c.restore(); };
  const beine = o.flug ? [[[[-0.5, 0.35], [-1.25, 0.25], [-1.45, 0.75], [-2.05, 0.7]], -2.05, 0.7, Math.PI - 0.1], [[[-0.3, 0.6], [-0.95, 0.75], [-1.2, 1.2], [-1.75, 1.25]], -1.75, 1.25, Math.PI - 0.15], [[[0.55, 0.45], [1.15, 0.6]], 1.15, 0.6, 0.25]]
    : [[[[-0.7, 0.3], [-1.12, 0.25], [-0.95, 0.85]], -0.95, 0.85, Math.PI], [[[0.7, 0.3], [1.12, 0.25], [0.95, 0.85]], 0.95, 0.85, 0]];
  const koerper = () => { c.beginPath(); c.ellipse(0, 0.08 + q * 0.35, 1 + q * 0.25, 0.9 - q * 0.35, 0, 0, TAU); }, ay = -0.68 + q * 0.6, auge = k => circ(c, k * 0.52, ay, 0.4);
  for (const w of o.rand === false ? [0] : [1, 0]) {
    beine.forEach(b => { bein(b[0], 0.3, w); fuss(b[1], b[2], b[3], w); });
    koerper(); nib(c, w ? lw * 4.6 : lw * 2, w ? "#fff" : INK); [-1, 1].forEach(k => { auge(k); nib(c, w ? lw * 4.6 : lw * 2, w ? "#fff" : INK); });
  }
  koerper(); c.fillStyle = LIME; c.fill(); [-1, 1].forEach(k => { auge(k); c.fill(); });
  c.save(); koerper(); c.clip();
  c.beginPath(); c.ellipse(0.05, 0.86 + q * 0.2, 0.86, 0.66, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); nib(c, lw * 0.6);
  c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(0.05 + Math.cos(-Math.PI / 2 + k * TAU / 5) * 0.27, 0.68 + q * 0.1 + Math.sin(-Math.PI / 2 + k * TAU / 5) * 0.25); c.closePath(); c.fillStyle = INK; c.fill(); c.restore();
  c.fillStyle = PINK; [-1, 1].forEach(k => { circ(c, 0.05 + k * 0.72, 0.05 + q * 0.35, 0.13); c.fill(); });
  [-1, 1].forEach(k => {
    if (o.zu) { c.beginPath(); c.arc(k * 0.52, ay + 0.1, 0.2, Math.PI * 1.1, Math.PI * 1.9); nib(c, lw); return; }
    circ(c, k * 0.52 + 0.03, ay, 0.29); c.fillStyle = "#fff"; c.fill(); circ(c, k * 0.52 + 0.1, ay, 0.18); c.fillStyle = INK; c.fill(); circ(c, k * 0.52 + 0.04, ay - 0.08, 0.06); c.fillStyle = "#fff"; c.fill();
  });
  const my = -0.12 + q * 0.4; c.beginPath(); c.moveTo(-0.5, my); c.quadraticCurveTo(0.05, my + 0.38, 0.6, my); if (o.flug) { c.quadraticCurveTo(0.05, my + 0.75, -0.5, my); c.fillStyle = "#a3203f"; c.fill(); } nib(c, lw * 0.9);
  if (o.backe) { circ(c, 0.1, 0.42 + q * 0.3, 0.55 * o.backe); nib(c, lw * 2); c.fillStyle = "#fff6a8"; c.fill(); c.beginPath(); c.arc(0.1, 0.42 + q * 0.3, 0.36 * o.backe, Math.PI * 1.05, Math.PI * 1.45); nib(c, lw * 0.8, "#fff"); }
  if (o.hut) { c.save(); c.translate(-0.04, ay - 0.27); c.rotate(-0.12); c.scale(0.6, 0.6); const h = { lift: -0.2, tilt: 0, lean: 0.05, bend: o.flug ? -1.5 : -2, at: 0.5, len: 1.7, droop: 0, wob: 0 }; hut(c, h); c.restore(); }
  c.restore();
}

// ---------- Kopf ----------
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, m = o.mood || "", t = o.t || 0, H = hutFuer(o), fx = 0.13;
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  const ohr = k => { c.beginPath(); c.ellipse(k * 1.02, 0.16, 0.24, 0.3, k * (m === "sad" ? 0.75 : 0.35), 0, TAU); };
  const haar = () => { c.beginPath(); c.moveTo(-1, 0.12); c.lineTo(-1.08, -0.3); c.quadraticCurveTo(-0.92, -1.1, 0, -1.12); c.quadraticCurveTo(0.92, -1.1, 1.06, -0.3); c.lineTo(0.98, 0.06); c.lineTo(0.8, -0.2); c.lineTo(0.62, -0.08); c.quadraticCurveTo(0.5, -0.42, 0.1, -0.42); c.lineTo(-0.1, -0.24); c.lineTo(-0.32, -0.4); c.quadraticCurveTo(-0.62, -0.32, -0.66, -0.02); c.lineTo(-0.82, -0.14); c.closePath(); };
  // weißer Rand um alles
  if (!o.ohneHut) hutRand(c, H);
  // tief gerutschter Hut: was über der Krempe läge, steckt im Hut
  const tief = !o.ohneHut && H.lift < -0.35; c.save(); if (tief) { c.beginPath(); c.rect(-3, -0.44 - H.lift, 6, 4); c.clip(); }
  [-1, 1].forEach(k => { ohr(k); nib(c, LW * 3.8, "#fff"); }); haar(); nib(c, LW * 3.8, "#fff"); circ(c, 0, 0, 1 + LW * 1.4); c.fillStyle = "#fff"; c.fill();
  [-1, 1].forEach(k => { ohr(k); c.fillStyle = HAUT; c.fill(); nib(c, LW); c.beginPath(); c.ellipse(k * 1.06, 0.18, 0.1, 0.15, k * 0.35, 0, TAU); c.fillStyle = "#c9735a"; c.fill(); });
  circ(c, 0, 0, 1); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-0.35 * dir, -0.3, 0.1, 0, 0, 1.05); g.addColorStop(0, shade(HAUT, 0.28)); g.addColorStop(0.7, HAUT); g.addColorStop(1, shade(HAUT, -0.2)); circ(c, 0, 0, 1 - LW); c.fillStyle = g; c.fill();
  haar(); c.fillStyle = HAAR; c.fill(); nib(c, LW * 0.9);
  // Schatten der Krempe
  if (!o.ohneHut && H.lift < 0.5) { c.save(); circ(c, 0, 0, 1 - LW); c.clip(); c.translate(0, 0.13); hutLage(c, H); krempe(c, H.droop); c.fillStyle = "rgba(70,20,80,.3)"; c.fill(); c.restore(); }
  // Wangen, Sommersprossen
  c.fillStyle = "rgba(255,95,120,.45)"; [-1, 1].forEach(k => { circ(c, fx + k * 0.58, 0.5, 0.14); c.fill(); });
  c.fillStyle = "#a35a34"; [-1, 1].forEach(k => [[0.44, 0.47], [0.56, 0.54], [0.66, 0.45]].forEach(p => { circ(c, fx + k * p[0], p[1], 0.026); c.fill(); }));
  // Augen
  const look = o.look ?? (dir > 0 ? 0 : Math.PI), lx = Math.cos(look) * dir, ly = Math.sin(look), ey = 0.19, es = 0.26;
  [-1, 1].forEach(k => {
    const ex = fx + k * 0.31; c.beginPath();
    if (m === "happy") { c.arc(ex, ey + 0.08, 0.19, Math.PI * 1.08, Math.PI * 1.92); nib(c, LW * 1.15); return; }
    if (o.blink) { c.moveTo(ex - 0.17, ey); c.lineTo(ex + 0.17, ey); nib(c, LW); return; }
    c.ellipse(ex, ey, es * 0.86, es, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip();
    const px = ex + lx * 0.08, py = ey + ly * 0.09 + (m === "sad" ? 0.08 : 0);
    circ(c, px, py, m === "angry" ? 0.12 : 0.15); c.fillStyle = INK; c.fill(); circ(c, px - 0.05 * dir, py - 0.06, 0.05); c.fillStyle = "#fff"; c.fill(); circ(c, px + 0.05 * dir, py + 0.06, 0.025); c.fill();
    if (m === "angry") { c.beginPath(); c.moveTo(ex - 0.4, -0.4); c.lineTo(ex + 0.4, -0.4); c.lineTo(ex + 0.3, ey - 0.08 + k * -0.13); c.lineTo(ex - 0.3, ey - 0.08 + k * 0.13); c.closePath(); c.fillStyle = shade(HAUT, -0.2); c.fill(); nib(c, LW * 1.2); }
    c.restore(); c.beginPath(); c.ellipse(ex, ey, es * 0.86, es, 0, 0, TAU); nib(c, LW * 0.7);
  });
  // Mund (Zahnlücke)
  const my = 0.62; c.beginPath();
  if (m === "happy") { c.moveTo(fx - 0.33, my - 0.12); c.quadraticCurveTo(fx, my - 0.02, fx + 0.33, my - 0.12); c.quadraticCurveTo(fx + 0.24, my + 0.26, fx, my + 0.26); c.quadraticCurveTo(fx - 0.24, my + 0.26, fx - 0.33, my - 0.12); c.closePath(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff6f86"; c.beginPath(); c.ellipse(fx, my + 0.24, 0.16, 0.1, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(fx - 0.17, my - 0.12, 0.13, 0.16); c.fillRect(fx + 0.04, my - 0.12, 0.13, 0.16); c.restore(); nib(c, LW * 0.8); }
  else if (m === "sad") { c.moveTo(fx - 0.17, my + 0.1); c.bezierCurveTo(fx - 0.1, my - 0.06, fx + 0.02, my - 0.06, fx + 0.06, my + 0.02); c.quadraticCurveTo(fx + 0.12, my + 0.06, fx + 0.18, my + 0.08); nib(c, LW); const ph = (t * 0.5) % 1, ty = mix(0.45, 0.8, ph); c.globalAlpha = 1 - sm(0.75, 1, ph); c.beginPath(); c.moveTo(fx + 0.36, ty - 0.13); c.quadraticCurveTo(fx + 0.5, ty + 0.1, fx + 0.36, ty + 0.12); c.quadraticCurveTo(fx + 0.22, ty + 0.1, fx + 0.36, ty - 0.13); c.fillStyle = "#6fd8ff"; c.fill(); nib(c, LW * 0.55); c.globalAlpha = 1; }
  else if (m === "angry") { c.roundRect(fx - 0.25, my - 0.08, 0.5, 0.2, 0.07); c.fillStyle = "#fff"; c.fill(); nib(c, LW * 0.8); c.fillStyle = INK; c.fillRect(fx - 0.05, my - 0.06, 0.1, 0.13); }
  else { c.moveTo(fx - 0.2, my); c.quadraticCurveTo(fx + 0.04, my + 0.18, fx + 0.25, my - 0.05); nib(c, LW); c.beginPath(); c.roundRect(fx - 0.03, my + 0.06, 0.12, 0.11, 0.03); c.fillStyle = "#fff"; c.fill(); nib(c, LW * 0.55); }
  if (m === "happy" && !o.ohneFrosch) frosch(c, 0, -0.68, 0.38, { rand: false, zu: false, q: 0.12 });
  c.restore();
  if (!o.ohneHut) hut(c, H);
  // Wut: Funken an der Hutspitze
  if (m === "angry" && !o.ohneFunken) for (let k = 0; k < 3; k++) { const a = -1.9 + k * 0.9 + 0.2 * Math.sin(t * 6 + k); stern(c, 0.05 + Math.cos(a) * 0.62, -2.12 + Math.sin(a) * 0.2 + 0.12, 0.1, k % 2 ? LIME : "#fff", LW * 0.5, t * 2); }
  c.restore();
}

// ---------- Super ----------
const G = 640, SITZ = 612, SCHLAG = 0.2;
/** Bahn: Verwandlung 0,2 s, drei Sätze (28 %, 28 %, 44 % des Wegs), dazwischen sitzt der Frosch 0,28 s und 0,38 s */
const SATZ = [[0.2, 0.36, 0, 0.28, 165], [0.84, 0.36, 0.28, 0.56, 165], [1.58, 0.42, 0.56, 1, 195]];
const X0 = 530, X1 = 1712, wx = u => mix(X0, X1, u), Y0 = 585;
function ort(i, u) { const S = SATZ[i], y0 = i ? SITZ : Y0, y1 = i === 2 ? 590 : SITZ; return { x: wx(mix(S[2], S[3], u)), y: mix(y0, y1, u) - S[4] * 4 * u * (1 - u), a: Math.atan2((y1 - y0) - S[4] * 4 * (1 - 2 * u), wx(S[3]) - wx(S[2])) }; }
function blatt(c, x, s, t, hell) {   // Seerosenblatt am Landepunkt
  c.save(); c.translate(x, G + 6); c.scale(s, s); c.beginPath(); c.ellipse(0, 0, 74, 19, 0, 0, TAU); nib(c, 6, hell ? "#fff" : "rgba(255,255,255,.55)");
  c.beginPath(); c.moveTo(4, 0); c.ellipse(0, 0, 58, 14, 0, -0.35, TAU - 0.85); c.closePath(); c.lineJoin = "round"; nib(c, 11); c.fillStyle = hell ? "#e33fd0" : "#a53ad8"; c.fill();
  c.beginPath(); c.ellipse(-14, -4, 26, 4, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.4)"; c.fill(); c.restore();
}
function puff(c, x, y, s, k) {   // Zauberwolke: k 0..1
  if (k <= 0 || k >= 1) return; c.save(); c.globalAlpha = 1 - sm(0.6, 1, k); const R = s * (0.5 + 0.7 * k);
  for (const w of [1, 0]) for (let i = -1; i < 9; i++) { const a = i * TAU / 9 + 0.3, m = i < 0 ? 0 : 1, q = m ? R * (0.42 - 0.2 * k) * (i % 2 ? 1 : 0.8) : R * 0.7; circ(c, x + Math.cos(a) * R * 0.8 * m, y + Math.sin(a) * R * 0.65 * m, q); if (w) nib(c, s * 0.15); else { c.fillStyle = ["#f6e4ff", "#d7a8ff", "#fff"][Math.max(0, i % 3)]; c.fill(); } }
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.6; stern(c, x + Math.cos(a) * R * 1.45, y + Math.sin(a) * R * 1.15, s * 0.16, i % 2 ? GELB : LIME, 3, k * 3); } c.restore();
}
function spur(c, i, u, alt) {   // gezeichneter Bogen eines Satzes: violett außen, limette innen, Sterne
  const n = Math.max(2, Math.round(u * 26)), P = []; for (let j = 0; j <= n; j++) P.push(ort(i, u * j / n));
  c.save(); c.globalAlpha = alt; c.lineCap = c.lineJoin = "round";
  for (const [b, col] of [[1, INK], [0.72, HUT], [0.36, LIME]]) { c.beginPath(); const L = [], R = []; P.forEach((p, j) => { const w = (4 + 17 * j / n) * b, nx = -Math.sin(p.a), ny = Math.cos(p.a); L.push([p.x + nx * w, p.y + ny * w]); R.push([p.x - nx * w, p.y - ny * w]); }); L.forEach(p => c.lineTo(p[0], p[1])); R.reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill(); }
  for (let j = 4; j < n - 3; j += 6) { const p = P[j], s = j % 12 === 4 ? 1 : -1; stern(c, p.x - Math.sin(p.a) * 34 * s, p.y + Math.cos(p.a) * 34 * s, 11, j % 12 === 4 ? GELB : "#fff", 3, j); } c.restore();
}
function grauerKopf(c, x, y, r, dir, mood, look) {
  c.save(); c.translate(x, y); c.scale(dir, 1); circ(c, 0, 0, r + 7); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, r); c.fillStyle = INK; c.fill(); circ(c, 0, 0, r - 5); c.fillStyle = "#aeb6c6"; c.fill();
  [-1, 1].forEach(k => { c.beginPath(); c.ellipse(8 + k * 15, -3, 11, 14, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); nib(c, 3); circ(c, 8 + k * 15 + Math.cos(look) * 5 * dir, -3 + Math.sin(look) * 7, 6); c.fillStyle = INK; c.fill(); });
  c.beginPath(); if (mood) c.ellipse(8, 25, 8, 10, 0, 0, TAU); else { c.moveTo(-2, 24); c.lineTo(18, 24); } if (mood) { c.fillStyle = "#4b2030"; c.fill(); } nib(c, 4); c.restore();
}
function superBild(c, k, F) {
  const T = k * 2.5; c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
  c.lineCap = c.lineJoin = "round";
  let i = -1; SATZ.forEach((S, j) => { if (T >= S[0]) i = j; });
  const S = SATZ[Math.max(0, i)], u = i < 0 ? 0 : clamp((T - S[0]) / S[1]), sitzt = i >= 0 && i < 2 && u >= 1, P = i < 0 ? { x: X0, y: Y0, a: 0 } : ort(i, u), tor = T >= 2;
  // Blätter: das nächste taucht auf, bevor er abspringt (Vorwarnung)
  for (let j = 0; j < 2; j++) { const da = sm(SATZ[j][0] - 0.15, SATZ[j][0] + 0.02, T); if (da) blatt(c, wx(SATZ[j][3]), da * (1 - 0.0 * T), T, i === j && !(sitzt && i !== j)); }
  // Spur; Vorschau des nächsten Satzes als Punkte
  for (let j = 0; j <= i; j++) { const alt = j === i && u < 1 ? 1 : clamp(1 - (T - SATZ[j][0] - SATZ[j][1]) / 0.75, 0, 1); if (alt > 0) spur(c, j, j === i ? u : 1, alt); }
  if (sitzt) { const n = i + 1, an = clamp((T - S[0] - S[1]) / 0.2); for (let j = 2; j < 14 * an; j++) { const p = ort(n, j / 14); circ(c, p.x, p.y, 8); nib(c, 5); c.fillStyle = "#fff"; c.fill(); } }
  // Schütze: die Hutspitze schlägt nach vorn und trifft den Ball
  const wurf = 1 - sm(0.24, 0.5, T);
  kopf(c, 420, 586, 54, { dir: 1, look: Math.atan2(P.y - 586, P.x - 420), mood: wurf > 0.5 ? "angry" : tor ? "happy" : "", t: T, ohneFunken: true, hut: wurf > 0.5 ? { lean: 0.45, bend: mix(-0.6, 1.5, sm(0, 0.09, T)), at: 0.42, len: 2.9, tilt: 0.1, glow: true } : undefined });
  // Verteidiger: springt zu früh und wird übersprungen
  const vs = T > 0.95 && T < 1.45 ? Math.sin((T - 0.95) / 0.5 * Math.PI) * 60 : 0;
  grauerKopf(c, 1350, 586 - vs, 54, -1, T > 1.3, Math.atan2(P.y - 586, P.x - 1350));
  // Ball und Frosch
  if (T < 0.13) { drawBall(c, "klassik", P.x, P.y, 24, 0); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + T * 8; stern(c, P.x + Math.cos(a) * 46, P.y + Math.sin(a) * 40, 11, j % 2 ? LIME : GELB, 3, a); } }
  else if (!tor) {
    const bereit = sitzt ? sm(0.35, 1, (T - S[0] - S[1]) / (SATZ[i + 1][0] - S[0] - S[1])) : 0;
    if (sitzt || i < 0) frosch(c, P.x, P.y - 2, 31, { q: bereit * 0.7, hut: true, backe: sitzt && i === 1 ? sm(0, 0.12, T - S[0] - S[1]) * (0.85 + 0.15 * Math.sin(T * 16)) : 0 });
    else frosch(c, P.x, P.y, 31, { flug: true, rot: P.a * 0.7, hut: true });
  }
  puff(c, X0, Y0, 62, (T - 0.08) / 0.4);
  if (tor) {   // im Tor: Frosch sitzt im Netz und quakt, Ringe
    const z = (T - 2) / 0.5, b = Math.abs(Math.sin(z * 5)) * (1 - z) * 26;
    [0, 1, 2].forEach(j => { const q = clamp(z * 1.3 - j * 0.2); if (q > 0 && q < 1) { c.beginPath(); c.ellipse(1700, 600, 40 + q * 90, 34 + q * 70, 0, 0, TAU); c.globalAlpha = 1 - q; nib(c, 13); nib(c, 6, j % 2 ? LIME : GELB); c.globalAlpha = 1; } });
    frosch(c, 1700, SITZ - 4 - b, 33, { dir: -1, q: 0.15, hut: true, backe: 0.6 + 0.35 * Math.sin(z * 9) ** 2 });
    for (let j = 0; j < 7; j++) { const a = -Math.PI * (0.12 + 0.76 * j / 6), d = 55 + 95 * Math.sqrt(z); stern(c, 1695 + Math.cos(a) * d * 0.8, 590 + Math.sin(a) * d, 13, [GELB, LIME, HUT_H][j % 3], 3.5, z * 4 + j); }
  }
  c.restore();
}

// ---------- Jubel: Hut fliegt hoch, der Frosch darunter winkt, Hut plumpst übers Gesicht ----------
function torreaktion(c, r, k, dir) {
  const hoch = Math.sin(clamp((k - 0.2) / 0.42) * Math.PI), plumps = sm(0.58, 0.64, k) * (1 - sm(0.82, 0.95, k)), duck = k < 0.2 ? Math.sin(k / 0.2 * Math.PI) : 0, hopp = Math.abs(Math.sin(clamp((k - 0.2) / 0.42) * Math.PI)) * 0.35;
  c.save(); c.translate(0, r * (0.45 - hopp)); c.scale(1 + duck * 0.08 + plumps * 0.05, 1 - duck * 0.12 - plumps * 0.05);
  const lift = plumps > 0.01 ? mix(0.7, -0.8, plumps) : 0.84 + hoch * 0.22 - duck * 0.95;
  kopf(c, 0, 0, r, { dir, mood: "happy", t: k * 1.6, ohneFrosch: true, hut: { lift, tilt: -0.1 - hoch * 0.3, len: 1.9, at: 0.42, sc: 1 + 0.1 * plumps, bend: mix(-2.0, -0.9, hoch), droop: hoch * 0.2 - 0.05 } });
  if (lift > 0.5) { frosch(c, 0, -r * (0.7 + hoch * 0.02), r * 0.38, { dir, q: 0.1 - hoch * 0.2, rand: true }); c.save(); c.scale(dir * r, r); hut(c, hutFuer({ mood: "happy", t: k * 1.6, hut: { lift, tilt: -0.1 - hoch * 0.3, len: 1.9, at: 0.42, sc: 1 + 0.1 * plumps, bend: mix(-2.0, -0.9, hoch), droop: hoch * 0.2 - 0.05 } })); c.restore(); }
  c.restore();
  if (hoch > 0.05) for (let j = 0; j < 6; j++) { const a = Math.PI * (0.05 + 0.9 * (j % 3) / 2), s = j < 3 ? 1 : -1; stern(c, s * r * (1.25 + 0.12 * (j % 3)), r * (0.5 - (j % 3) * 0.6 - hoch * 0.4), r * 0.12, [GELB, LIME, "#fff"][j % 3], r * 0.035, a + k * 6); }
}

// ---------- Meister: Kind verschwindet im Hut, Puff, reitet auf einem Riesenfrosch heraus ----------
function meister(c, r, k, dir) {
  const boden = r * 2; c.save();
  if (k < 0.2) {   // Hut rutscht über den ganzen Kopf bis zum Boden
    const u = sm(0.02, 0.2, k), y = boden - r * 1.05;
    c.save(); c.beginPath(); c.rect(-r * 3, -r * 5, r * 6, boden + r * 5 + 2); c.clip(); kopf(c, 0, y + u * r * 0.25, r, { dir, mood: k < 0.1 ? "happy" : "", ohneFrosch: true, t: k * 3, hut: { lift: mix(0.5, -0.95, u), tilt: Math.sin(k * 40) * 0.05, len: 2.3, sc: 1 + 0.3 * u } }); c.restore();
  } else if (k < 0.5) {   // nur noch der Hut, er wackelt und wächst; Froschaugen im Dunkeln
    const u = (k - 0.2) / 0.3, w = Math.sin(u * 19) * 0.1; c.save(); c.translate(0, boden - r * 0.45); c.scale(dir * r * (1.15 + u * 0.2), r * (1.2 + u * 0.2)); c.lineJoin = "round"; const h = { lift: -0.44, tilt: w, lean: 0.08, bend: mix(-2.2, -0.6, u), at: 0.5, len: 2.1, wob: w * 3, droop: 0.06, glow: true }; hutRand(c, h); hut(c, h);
    c.restore();
    for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + k * 7; stern(c, Math.cos(a) * r * 1.95, boden - r * 1.5 + Math.sin(a) * r * 1.5, r * (0.13 + 0.05 * (j % 2)), [GELB, LIME, HUT_H][j % 3], r * 0.04, a); }
  } else {
    const u = (k - 0.5) / 0.5, auf = 1 - (1 - clamp(u * 2.2)) ** 3, hopp = Math.abs(Math.sin(u * Math.PI * 2.5)) * r * 0.35 * (1 - u * 0.75), S = r * 1.25 * mix(0.6, 1, auf), y = boden - S * 0.95 - hopp;
    // Strahlen
    c.save(); c.translate(0, r * 0.1); for (let j = 0; j < 10; j++) { const a = j * TAU / 10 + k * 0.8; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 3.1 * auf, a, a + TAU / 20); c.closePath(); c.fillStyle = j % 2 ? "rgba(255,210,31,.35)" : "rgba(185,242,39,.3)"; c.fill(); } c.restore();
    c.beginPath(); c.ellipse(0, boden, S * 1.4, r * 0.16, 0, 0, TAU); c.fillStyle = "rgba(10,18,48,.35)"; c.fill();
    frosch(c, 0, y, S, { dir, q: 0.12 * (1 - hopp / r), backe: 0 });
    kopf(c, 0, y - S * 1.28, r * 0.72, { dir, mood: "happy", ohneFrosch: true, t: k * 2, hut: { lift: 0.12 + hopp / r * 0.6, len: 1.9, at: 0.45, tilt: -0.12 } });
    if (u < 0.6) for (const s of [-1, 1]) puff(c, s * r * 1.2, boden - r * 0.5, r * 0.9, 0.1 + u * 1.5);
    for (let j = 0; j < 8; j++) { const s = j % 2 ? 1 : -1, f = (j * 0.37 + u * 0.8) % 1; stern(c, s * r * (1.5 + 0.55 * ((j * 0.61) % 1)), r * mix(-2.6, 0.9, f), r * 0.14, [GELB, LIME, HUT_H, "#fff"][j >> 1], r * 0.04, u * 5 + j); }
  }
  c.restore();
}

export default {
  id: "zauber", name: "Hokus", superName: "Froschzauber",
  idee: "Ein Kind unter einem viel zu großen Hut: Die Hutspitze ist der Zauberstab, und unter dem Hut wohnt der Frosch, in den es jeden Ball verwandelt.",
  regel: "Nach 0,2 s ist der Ball ein Frosch. Er hüpft in 3 Sätzen (0,36 / 0,36 / 0,42 s, 165 bis 195 hoch) zum Tor: 28 %, 28 %, 44 % des Wegs. Dazwischen sitzt er still: erst 0,28 s, vor dem Torsprung 0,38 s mit dicker Quak-Blase. Ein Seerosenblatt zeigt vorher, wo er landet. Zusammen 2,0 s; unter 400 Abstand nur ein Satz.",
  abwehr: "Zum Blatt laufen und den sitzenden Frosch berühren oder ihn im Sprung köpfen; stehen bleiben reicht nicht, er springt drüber. Preis: 1,2 s Froschbeine, der Abwehrer kommt nur hüpfend voran. Der Frosch wird wieder zum Ball.",
  kopf, super: superBild, torreaktion, meister,
};
