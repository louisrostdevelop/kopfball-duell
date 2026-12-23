// Möwe Fritte: Glubschaugen, Riesenschnabel, quer darin eine Pommes. Super: Sie klaut den Ball und trägt ihn in den Krallen zum Tor, bis jemand sie anköpft.
import * as K from "../kit.js";
const { INK, TAU, FT, at, ell, glow, inside, lin, linX, poly, rng, shape, star, strich } = K;
const L = 0.08;                                                                        // Kontur (Kopfradius = 1)
const WEISS = ["#ffffff", "#f6f9ff", "#c9d7ee"], GRAU = ["#a9bbd8", "#7f94ba", "#566a94"], GELB = ["#ffe04a", "#ffb81c", "#e8860c"], ROT = "#e8323c", POMMES = ["#ffe98a", "#ffcf3f", "#e79a1c"];

/** Alles, was fn malt, bekommt einen gemeinsamen weißen Sticker-Rand (w), Zeichenfläche -B..B */
function sticker(c, w, B, fn) {
  const m = c.getTransform(), s = Math.min(1600 / (2 * B), Math.hypot(m.a, m.b)), n = Math.max(2, Math.ceil(2 * B * s)), neu = () => { const q = document.createElement("canvas"); q.width = q.height = n; const x = q.getContext("2d"); x.lineJoin = x.lineCap = "round"; return [q, x]; };
  const [a, x] = neu(), [b, z] = neu(); x.setTransform(s, 0, 0, s, B * s, B * s); fn(x);
  for (let i = 0; i < 24; i++) z.drawImage(a, Math.cos(i / 24 * TAU) * w * s, Math.sin(i / 24 * TAU) * w * s);
  z.globalCompositeOperation = "source-in"; z.fillStyle = "#fff"; z.fillRect(0, 0, n, n);
  c.drawImage(b, -B, -B, 2 * B, 2 * B); c.drawImage(a, -B, -B, 2 * B, 2 * B);
}

// ---------- Pommes ----------
/** Pommes der Länge l und Breite b, liegend, Mitte 0,0; ketchup am rechten Ende */
function pommes(c, l, b, lw, ketchup = false) {
  const p = poly([[-l / 2, -b / 2], [l / 2, -b / 2 - b * 0.06], [l / 2 + b * 0.1, b / 2], [-l / 2 - b * 0.1, b / 2 - b * 0.06]]);
  shape(c, p, POMMES[1], null); inside(c, p, () => { c.fillStyle = POMMES[0]; c.fillRect(-l, -b, 2 * l, b * 0.82); c.fillStyle = POMMES[2]; c.fillRect(-l, b * 0.24, 2 * l, b); if (ketchup) { shape(c, c => { c.moveTo(l, -b); c.lineTo(l * 0.37, -b); c.quadraticCurveTo(l * 0.31, -b * 0.2, l * 0.37, 0); c.quadraticCurveTo(l * 0.43, b * 0.3, l * 0.39, b); c.lineTo(l, b); c.closePath(); }, ROT, INK, lw * 0.6); c.beginPath(); c.moveTo(l * 0.41, -b * 0.22); c.lineTo(l * 0.45, -b * 0.22); strich(c, b * 0.14, "#ff9c9c"); } });
  shape(c, p, null, INK, lw);
}
/** Rot-weiße Spitztüte, 0,0 = Mitte der Öffnung; h Höhe, w halbe Breite */
function tuete(c, w, h, lw) {
  const p = c => { c.moveTo(-w, 0); c.quadraticCurveTo(0, h * 0.2, w, -h * 0.04); c.lineTo(w * 0.16, h); c.quadraticCurveTo(0, h * 1.05, -w * 0.16, h); c.closePath(); };
  shape(c, p, "#fff", null); inside(c, p, () => { for (let i = -2; i < 3; i++) shape(c, poly([[w * (i * 0.44 - 0.11), -h], [w * (i * 0.44 + 0.11), -h], [w * i * 0.13 + w * 0.045, h * 1.2], [w * i * 0.13 - w * 0.045, h * 1.2]]), ROT, null); shape(c, poly([[w, -h], [w * 0.4, -h], [w * 0.06, h * 1.1], [w, h * 1.1]]), "rgba(60,20,70,.2)", null); }); shape(c, p, null, INK, lw);
}

// ---------- Kopf ----------
const feder = (c, x, y, r, l, b, col) => at(c, x, y, r, 1, () => { shape(c, c => { c.moveTo(-b, 0); c.bezierCurveTo(-b * 1.3, -l * 0.5, -b * 0.5, -l * 0.9, b * 0.3, -l); c.bezierCurveTo(b * 0.7, -l * 0.7, b * 1.3, -l * 0.4, b, 0); }, col, INK, L * 0.9); c.beginPath(); c.moveTo(0, -l * 0.15); c.quadraticCurveTo(-b * 0.1, -l * 0.5, b * 0.1, -l * 0.72); strich(c, 0.035, "rgba(255,255,255,.55)"); });
const SCHOPF = {   // x, y, Neigung, Länge, Breite
  "": [[-0.5, -0.92, -0.95, 0.52, 0.13], [0.26, -1.0, 0.5, 0.5, 0.12], [-0.28, -1.0, -0.45, 0.72, 0.15], [0.02, -1.04, 0.08, 0.82, 0.16]],
  happy: [[-0.6, -0.86, -1.0, 0.6, 0.13], [0.42, -0.94, 0.85, 0.6, 0.13], [-0.34, -0.98, -0.5, 0.8, 0.15], [0.2, -1.02, 0.4, 0.8, 0.15], [-0.06, -1.04, -0.05, 0.92, 0.16]],
  sad: [[-0.42, -0.98, -1.75, 0.6, 0.13], [-0.16, -1.04, -1.62, 0.74, 0.14], [0.06, -1.04, 1.75, 0.66, 0.14]],
  angry: [[-0.76, -0.76, -1.0, 0.56, 0.13], [0.6, -0.86, 0.7, 0.62, 0.13], [-0.46, -0.94, -0.62, 0.76, 0.14], [0.34, -1.0, 0.34, 0.82, 0.14], [-0.18, -1.02, -0.26, 0.86, 0.14], [0.08, -1.04, 0.04, 0.96, 0.14]],
};
SCHOPF.schreck = SCHOPF.happy;
function umriss(m) {
  if (m === "angry") return c => { c.moveTo(0, -1.12); c.bezierCurveTo(0.7, -1.12, 1.13, -0.6, 1.12, 0); for (const [x, y] of [[1.12, 0.7], [1.4, 1.06], [1.0, 1.02], [0.94, 1.42], [0.56, 1.14], [0.3, 1.5], [0, 1.16], [-0.32, 1.48], [-0.54, 1.12], [-0.98, 1.34], [-0.94, 0.94], [-1.46, 0.92], [-1.1, 0.56], [-1.58, 0.36], [-1.14, 0.14], [-1.6, -0.18], [-1.1, -0.26], [-1.42, -0.66], [-0.94, -0.62]]) c.lineTo(x, y); c.quadraticCurveTo(-0.6, -1.12, 0, -1.12); c.closePath(); };
  return c => { c.moveTo(0, -1.12); c.bezierCurveTo(0.7, -1.12, 1.13, -0.6, 1.12, 0); c.bezierCurveTo(1.12, 0.45, 1.06, 0.7, 1.22, 1.06); for (const [x, y, a, b] of [[0.9, 1.06, 0.8, 1.3], [0.56, 1.24, 0.42, 1.12], [0.3, 1.3, 0.12, 1.36], [-0.04, 1.26, -0.16, 1.14], [-0.3, 1.32, -0.48, 1.34], [-0.62, 1.2, -0.66, 1.06], [-0.84, 1.22, -1.08, 1.18]]) c.quadraticCurveTo(x, y, a, b); c.quadraticCurveTo(-1.0, 0.94, -1.06, 0.72); c.bezierCurveTo(-1.28, 0.2, -1.16, -1.12, 0, -1.12); c.closePath(); };
}
function auge(c, x, y, r, m, blick, lid) {
  const e = ell(x, y, r, r * 1.04); shape(c, e, m === "angry" ? "#ffb52e" : "#ffe257", INK, L);
  inside(c, e, () => {
    c.beginPath(); c.arc(x, y, r * 0.88, 0, TAU); strich(c, r * 0.2, m === "angry" ? "#f0602a" : "#ffb21f");
    const pr = r * (m === "happy" ? 0.56 : m === "sad" ? 0.54 : m === "angry" ? 0.26 : m === "schreck" ? 0.3 : 0.4), px = x + blick[0] * (r - pr) * 0.8, py = y + blick[1] * (r - pr) * 0.8;
    shape(c, ell(px, py, pr, pr * 1.06), INK, null); shape(c, ell(px - pr * 0.32, py - pr * 0.38, pr * 0.36), "#fff", null); shape(c, ell(px + pr * 0.4, py + pr * 0.38, pr * 0.16), "#fff", null);
    if (m === "sad") { shape(c, ell(x, y + r * 0.98, r * 1.1, r * 0.4), "rgba(150,232,255,.95)", null); shape(c, ell(x - r * 0.3, y + r * 0.74, r * 0.2, r * 0.07), "#fff", null); }
    if (lid) { const [a, b] = lid; const p = poly([[x - r * 1.3, y - r * 1.5], [x + r * 1.3, y - r * 1.5], [x + r * 1.3, y + b * r], [x - r * 1.3, y + a * r]]); shape(c, p, GRAU[0], INK, L * 0.9); }
  });
  shape(c, e, null, INK, L);
}
const OBEN = c => { c.moveTo(0, 0.44); c.bezierCurveTo(-0.06, 0.1, 0.3, -0.02, 0.62, 0.0); c.bezierCurveTo(1.1, 0.0, 1.5, 0.06, 1.72, 0.28); c.bezierCurveTo(1.92, 0.48, 1.86, 0.8, 1.72, 0.98); c.bezierCurveTo(1.6, 0.94, 1.6, 0.76, 1.5, 0.64); c.bezierCurveTo(1.1, 0.5, 0.5, 0.6, 0, 0.44); c.closePath(); };
const UNTEN = c => { c.moveTo(0.1, 0.46); c.bezierCurveTo(0.5, 0.58, 1.0, 0.52, 1.5, 0.62); c.bezierCurveTo(1.46, 0.88, 1.1, 1.02, 0.74, 0.98); c.bezierCurveTo(0.36, 0.94, 0.12, 0.76, 0.1, 0.46); c.closePath(); };
function schnabelOben(c) {
  shape(c, OBEN, lin(c, 0, 0.8, [[0, GELB[0]], [0.55, GELB[1]], [1, GELB[2]]]), INK, L);
  c.beginPath(); c.moveTo(0.36, 0.13); c.bezierCurveTo(0.7, 0.08, 1.1, 0.1, 1.42, 0.2); strich(c, 0.08, "rgba(255,255,255,.75)"); shape(c, ell(1.0, 0.27, 0.09, 0.035, 0.1), INK, null);
}
function schnabelUnten(c) {
  shape(c, UNTEN, lin(c, 0.5, 1, [[0, GELB[1]], [1, GELB[2]]]), INK, L); inside(c, UNTEN, () => { shape(c, ell(1.14, 0.84, 0.17, 0.13), ROT, null); shape(c, ell(1.09, 0.79, 0.05, 0.03), "#ff9c9c", null); }); shape(c, UNTEN, null, INK, L);
}
/** Rot-weiß kariertes Lätzchen */
function latz(c) {
  const p = c => { c.moveTo(-1.12, 0.62); c.quadraticCurveTo(-0.5, 1.02, 0.3, 1.0); c.lineTo(0.88, 0.92); c.quadraticCurveTo(0.5, 1.3, -0.06, 1.62); c.quadraticCurveTo(-0.8, 1.34, -1.12, 0.62); c.closePath(); };
  shape(c, p, "#fff", null); inside(c, p, () => at(c, 0, 1, 0.3, 1, () => { c.fillStyle = "rgba(232,50,60,.62)"; for (let i = -7; i < 8; i++) { c.fillRect(i * 0.28, -2, 0.14, 4); c.fillRect(-2, i * 0.28, 4, 0.14); } })); inside(c, p, () => { c.beginPath(); c.moveTo(-1.2, 0.6); c.quadraticCurveTo(-0.5, 1.06, 0.9, 0.98); strich(c, 0.13, "rgba(90,20,60,.25)"); }); shape(c, p, null, INK, L);
}
function kopf(c, m, o) {
  const t = o.t || 0, schreck = m === "schreck", froh = m === "happy" || schreck, leid = m === "sad", wut = m === "angry", u = umriss(m);
  for (const [x, y, r, l, b] of SCHOPF[m]) feder(c, x, y, r + Math.sin(t * 4 + x * 5) * 0.05, l, b, x < -0.3 || leid ? GRAU[1] : GRAU[0]);
  shape(c, u, lin(c, -1.1, 1.3, [[0, WEISS[0]], [0.5, WEISS[1]], [1, WEISS[2]]]), INK, L);
  inside(c, u, () => {
    shape(c, c => { c.moveTo(0.5, -1.3); c.bezierCurveTo(0.42, -0.92, 0.1, -0.9, -0.2, -0.86); c.bezierCurveTo(-0.72, -0.76, -0.8, -0.3, -0.86, -0.08); c.bezierCurveTo(-0.92, 0.12, -1.0, 0.14, -1.8, 0.2); c.lineTo(-1.8, -1.4); c.closePath(); }, lin(c, -1.1, 0.5, [[0, GRAU[0]], [1, GRAU[1]]]), null);
    c.beginPath(); c.arc(0, 0, 0.96, -2.7, -1.95); strich(c, 0.08, "rgba(255,255,255,.55)");
    for (const [x, y] of [[-0.62, 0.5], [-0.42, 0.66], [-0.72, 0.76]]) { c.beginPath(); c.arc(x, y, 0.09, 0.3, 2.6); strich(c, 0.04, GRAU[0]); }
    shape(c, ell(-0.22, 0.32, 0.2, 0.12), "rgba(255,120,140,.4)", null);
  });
  shape(c, u, null, INK, L); latz(c);
  // Augen
  const b = schreck ? [0.15, 0.75] : froh ? [0.5, -0.75] : leid ? [-0.1, -0.35] : wut ? [0.8, 0.2] : null;
  auge(c, 0.62, -0.38, 0.38, m, b || [0.35, 0.95], froh ? null : leid ? [-0.72, -0.3] : wut ? [-0.02, -0.62] : [-0.42, -0.42]);
  auge(c, -0.14, -0.32, 0.44, m, b || [0.92, 0.6], froh ? null : leid ? [-0.2, -0.7] : wut ? [-0.72, 0.02] : [-0.3, -0.36]);
  if (wut) { shape(c, poly([[-0.72, -0.86], [-0.6, -0.96], [0.28, -0.5], [0.2, -0.3]]), GRAU[2], INK, L * 0.9); shape(c, poly([[1.12, -0.9], [1.0, -1.0], [0.34, -0.5], [0.42, -0.32]]), GRAU[2], INK, L * 0.9); }
  // Schnabel und Pommes
  if (froh) {
    const p = c => { c.moveTo(0.06, 0.32); c.lineTo(1.4, schreck ? 0.3 : -0.12); c.lineTo(1.1, 1.18); c.lineTo(0.3, 0.98); c.closePath(); }; shape(c, p, "#8a1f3a", INK, L); shape(c, ell(0.72, 0.78, 0.36, 0.17, 0.35), "#ff7a92", INK, 0.05);
    at(c, 0.08, 0.44, schreck ? 0.5 : 0.36, 1, () => { c.translate(-0.08, -0.44); schnabelUnten(c); }); at(c, 0.04, 0.4, schreck ? -0.1 : -0.42, 1, () => { c.translate(-0.04, -0.4); schnabelOben(c); });
    const h = Math.sin(t * 5) * 0.05; if (schreck) return; at(c, 1.24, -1.12 + h, 0.5, 1, () => pommes(c, 0.98, 0.23, L, true));
    for (const [x, y, r] of [[0.62, -1.5, -2.3], [1.78, -0.62, 0.7], [1.02, -0.62, 1.9]]) at(c, x, y + h, r, 1, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0.17, 0); strich(c, 0.09, INK); });
  } else if (leid) {
    const p = c => { c.moveTo(0.34, 1.42); c.bezierCurveTo(0.26, 1.0, 0.4, 0.5, 0.86, 0.46); c.bezierCurveTo(1.36, 0.46, 1.6, 0.96, 1.5, 1.46); };
    at(c, 0.05, 0.3, 0.2, 0.86, () => { c.translate(0, -0.18); schnabelUnten(c); });
    c.lineCap = "butt"; c.beginPath(); p(c); strich(c, 0.21 + L * 1.8, INK); strich(c, 0.21, POMMES[1]); c.save(); c.translate(-0.035, -0.03); c.beginPath(); p(c); strich(c, 0.09, POMMES[0]); c.restore(); c.lineCap = "round";
    shape(c, poly([[0.22, 1.4], [0.46, 1.4], [0.46, 1.5], [0.24, 1.52]]), POMMES[2], INK, 0.06); shape(c, poly([[1.42, 1.18], [1.67, 1.18], [1.62, 1.56], [1.36, 1.54]]), ROT, INK, 0.07);
    at(c, 0.05, 0.3, 0.2, 0.86, () => { c.translate(0, -0.18); schnabelOben(c); });
    const d = (t * 0.7 % 1) * 0.12; shape(c, c => { c.moveTo(-0.46, 0.14 + d); c.bezierCurveTo(-0.24, 0.46 + d, -0.32, 0.66 + d, -0.48, 0.66 + d); c.bezierCurveTo(-0.68, 0.66 + d, -0.72, 0.44 + d, -0.46, 0.14 + d); }, "#7fdcff", INK, 0.06); shape(c, ell(-0.54, 0.5 + d, 0.04, 0.07), "#fff", null);
  } else if (wut) {
    at(c, 1.18, 1.18, 0.75, 1, () => pommes(c, 0.62, 0.22, L)); at(c, 1.36, -0.34, -0.9, 1, () => pommes(c, 0.62, 0.22, L, true));
    at(c, 0.06, 0.44, 0.12, 1, () => { c.translate(-0.06, -0.44); schnabelUnten(c); }); at(c, 0.04, 0.4, -0.06, 1, () => { c.translate(-0.04, -0.4); schnabelOben(c); });
    c.beginPath(); for (const [i, x] of [0.28, 0.46, 0.64, 0.82, 1.0, 1.18, 1.36].entries()) c.lineTo(x, 0.53 + (i % 2 ? 0.1 : -0.03)); strich(c, 0.06, INK);
    for (const [x, y, r] of [[1.72, -0.06, 0.06], [1.86, 1.1, 0.055], [1.58, 1.44, 0.045]]) shape(c, ell(x, y, r), POMMES[1], INK, 0.045);
  } else { schnabelUnten(c); at(c, 1.04, 0.42, -1.08, 1, () => pommes(c, 2.08, 0.26, L, true)); schnabelOben(c); }
}
const stil = {
  face: { eye: "shades", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) { const m = o.mood || (o.effort ? "angry" : ""); at(c, x, y, 0, r * dir, () => { const k = q => { q.translate(-0.12, -0.02); kopf(q, m, o); }; if (o.ohneRand) k(c); else sticker(c, 0.11, 2.4, k); }, r); },
};

// ---------- Hafen ----------
function hafen(c, t) {
  const U = 348, H = 214;                                                              // Unterkante Kaimauer, Horizont
  inside(c, c => c.rect(-400, -700, 2600, 700 + U), () => {
    c.fillStyle = lin(c, -280, H, [[0, "#2f8fe0"], [0.55, "#6cc6f5"], [1, "#d8f6ff"]]); c.fillRect(-400, -700, 2600, 1100); glow(c, 1330, -90, 420, "255,250,210", 0.75);
    for (const [x, y, s] of [[640, -96, 0.95], [1200, -150, 0.8], [1610, -60, 1.3]]) at(c, x + Math.sin(t * 0.2 + x) * 10, y, 0, s, () => {
      const K4 = [[-84, 10, 32], [-38, -12, 46], [26, -20, 54], [88, 8, 34]], p = (dx, dy, g) => c => { for (const [a, b, r] of K4) { c.moveTo(a + dx + r * g, b + dy); c.arc(a + dx, b + dy, r * g, 0, TAU); } c.roundRect(-116 + dx, 2 + dy, 238, 40, 20); };
      shape(c, p(0, 0, 1), "#b9dcf3", null); inside(c, p(0, 0, 1), () => { shape(c, p(-3, -9, 0.98), "#e6f4fd", null); shape(c, p(-6, -19, 0.93), "#fff", null); });
    });
    // Ferne: Kräne und Speicher
    c.fillStyle = "#7db4dc"; for (const [x, w, h] of [[560, 90, 44], [650, 60, 70], [712, 110, 50], [1010, 80, 58], [1092, 120, 38]]) { c.fillRect(x, H - h, w, h); c.beginPath(); c.moveTo(x, H - h); c.lineTo(x + w / 2, H - h - 26); c.lineTo(x + w, H - h); c.fill(); }
    for (const x of [860, 940]) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + 8, H - 112); c.lineTo(x + 74, H - 140); c.moveTo(x + 24, H); c.lineTo(x + 8, H - 112); c.moveTo(x + 60, H - 134); c.lineTo(x + 60, H - 90); strich(c, 7, "#7db4dc"); }
    c.fillStyle = lin(c, H, U, [[0, "#3fa3dd"], [1, "#1b68b4"]]); c.fillRect(-400, H, 2600, 200);
    const z = rng(5); for (let i = 0; i < 46; i++) { const x = z(-20, 1780), y = z(H + 8, 316), l = z(16, 60); c.beginPath(); c.moveTo(x + Math.sin(t + i) * 8, y); c.lineTo(x + l + Math.sin(t + i) * 8, y); strich(c, 4, i % 3 ? "rgba(255,255,255,.35)" : "rgba(12,60,130,.3)"); }
    // Leuchtturm auf der Mole
    for (const [x, y, w, h, f] of [[1330, 262, 44, 28, 1], [1392, 244, 54, 40, 0], [1512, 244, 60, 42, 1], [1450, 238, 66, 44, 0], [1580, 260, 46, 30, 0], [1360, 274, 40, 24, 0], [1428, 272, 52, 32, 1], [1490, 276, 46, 28, 0], [1548, 278, 46, 26, 1]]) {
      const p = poly([[x - w, y + h * 0.7], [x - w * 0.86, y - h * 0.2], [x - w * 0.36, y - h * 0.82], [x + w * 0.4, y - h * 0.74], [x + w * 0.9, y - h * 0.1], [x + w, y + h * 0.7]]);
      shape(c, p, f ? "#7b8bb2" : "#8d9cc0", null); inside(c, p, () => { shape(c, poly([[x - w, y - h * 0.24], [x - w * 0.36, y - h], [x + w * 0.4, y - h], [x + w * 0.2, y - h * 0.34], [x - w * 0.5, y - h * 0.1]]), "#b9c5de", null); shape(c, poly([[x + w, y - h * 0.3], [x + w * 0.5, y], [x + w * 0.36, y + h], [x + w, y + h]]), "#56658f", null); }); shape(c, p, null, INK, 5);
    }
    const GI = [[1300, 288, 15], [1326, 294, 19], [1360, 296, 16], [1394, 298, 20], [1432, 300, 17], [1468, 300, 20], [1506, 300, 17], [1540, 299, 20], [1578, 294, 18], [1612, 288, 14]], gw = i => Math.sin(t * 2 + i) * 3;
    for (const [d, f] of [[0, "#a9dcf5"], [-6, "#fff"]]) for (const [i, [x, y, r]] of GI.entries()) shape(c, ell(x, y + d + gw(i), r, r * 0.72), f, null);
    for (const [x, y, r] of [[1290, 258, 6], [1306, 244, 4], [1626, 256, 6], [1610, 240, 4]]) shape(c, ell(x, y + gw(x), r), "#fff", null);
    const turm = poly([[1406, 230], [1418, 30], [1482, 30], [1494, 230]]); shape(c, turm, "#fff", null); inside(c, turm, () => { c.fillStyle = ROT; for (const y of [54, 134, 214]) c.fillRect(1390, y, 120, 40); c.fillStyle = "rgba(20,30,90,.18)"; c.fillRect(1462, 0, 60, 240); }); shape(c, turm, null, INK, 6);
    shape(c, K.box(1424, -16, 52, 44, 5), "#ffe98a", INK, 6); shape(c, poly([[1412, -16], [1450, -48], [1488, -16]]), ROT, INK, 6); shape(c, K.box(1404, 24, 92, 12, 5), "#33406e", INK, 5);
    // Kutter
    at(c, 1190 + Math.sin(t * 0.6) * 8, 262 + Math.sin(t * 1.6) * 3, Math.sin(t * 1.3) * 0.02, 0.8, () => { c.beginPath(); c.moveTo(10, -30); c.lineTo(10, -112); strich(c, 6, INK); shape(c, poly([[14, -108], [62, -40], [14, -40]]), "#ffcf3f", INK, 5); shape(c, K.box(-52, -58, 48, 36, 5), "#fff", INK, 5); shape(c, K.box(-40, -48, 18, 14, 3), "#6cc6f5", INK, 4); shape(c, c => { c.moveTo(-92, -28); c.lineTo(96, -30); c.quadraticCurveTo(80, 14, 60, 18); c.lineTo(-64, 18); c.quadraticCurveTo(-86, 6, -92, -28); }, "#1fa58c", INK, 6); c.beginPath(); c.moveTo(-84, -12); c.lineTo(86, -14); strich(c, 6, "#fff"); });
    // Kaimauer
    c.fillStyle = "#8896b8"; c.fillRect(-400, 312, 2600, 60); c.fillStyle = "#c5cfe4"; c.fillRect(-400, 306, 2600, 14); c.beginPath(); c.moveTo(-400, 304); c.lineTo(2200, 304); c.moveTo(-400, 346); c.lineTo(2200, 346); strich(c, 5, INK); for (let x = -20; x < 1800; x += 118) { c.beginPath(); c.moveTo(x, 322); c.lineTo(x, 342); strich(c, 4, "#5d6b92"); }
    for (const x of [720, 1240, 1600]) { shape(c, K.box(x - 13, 276, 26, 34, 5), "#33406e", INK, 5); shape(c, K.box(x - 21, 266, 42, 16, 8), "#4d5d94", INK, 5); }
    // Imbissbude mit großer Tüte auf dem Dach
    at(c, 196, 332, 0, 1.22, () => {
      for (const [x, r, l] of [[-34, -0.34, 80], [-14, -0.12, 96], [8, 0.06, 104], [30, 0.24, 88], [46, 0.42, 72]]) at(c, x, -256, r - Math.PI / 2, 1, () => { c.translate(l / 2, 0); pommes(c, l, 20, 5); }); at(c, 0, -262, 0, 1, () => tuete(c, 62, 90, 6));
      shape(c, K.box(-150, -160, 300, 160, 6), linX(c, -150, 150, [[0, "#f6fbff"], [1, "#c6d6ee"]]), INK, 6); shape(c, K.box(-124, -112, 248, 62, 4), "#4a2b4a", INK, 5); glow(c, 0, -84, 110, "255,190,90", 0.6, 0.4);
      for (const [x, f] of [[-62, "#ffcf3f"], [-36, ROT], [-10, "#fff"]]) shape(c, K.box(x - 9, -84, 18, 32, 5), f, INK, 4);
      shape(c, K.box(-140, -54, 280, 14, 5), "#e8b56a", INK, 5); inside(c, c => c.rect(-147, -38, 294, 38), () => { c.fillStyle = ROT; for (let x = -150; x < 150; x += 50) c.fillRect(x, -38, 25, 40); }); c.beginPath(); c.moveTo(-150, 0); c.lineTo(150, 0); strich(c, 6, INK);
      for (let i = 0; i < 8; i++) { const a = -172 + i * 43; shape(c, c => { c.moveTo(a * 0.9, -172); c.lineTo((a + 43) * 0.9, -172); c.lineTo(a + 43, -122); c.arc(a + 21.5, -122, 21.5, 0, Math.PI); c.closePath(); }, i % 2 ? "#fff" : ROT, INK, 5); }
      // Oma Gerda lehnt sich heraus und droht der Diebin mit der Pommeszange
      const zu = Math.sin(t * 6) * 0.06;
      c.beginPath(); c.moveTo(96, -56); c.quadraticCurveTo(150, -52, 168, -92); strich(c, 30, INK); strich(c, 19, "#ff8fc0"); at(c, 170, -98, 0.45 + zu, 1, () => { for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(k * 20, -34, k * 9, -74); strich(c, 13, INK); strich(c, 5.5, "#dfe8f7"); shape(c, ell(k * 8, -76, 8, 11), "#dfe8f7", INK, 4.5); } shape(c, ell(0, 4, 14), "#f3c9a4", INK, 5); });
      K.drawHead(c, "oma", 82, -84, 38, { dir: 1, mood: "angry", t });
    });
  });
}
// ---------- Möwe im Flug ----------
/** Flügel; s = -1 links, 1 rechts; k Schlag -1..1; Maße in Kopfradien */
function fluegel(c, s, k) {
  at(c, s * 0.5, 0.25, s * (-0.12 - k * 0.12), 1, () => {
    c.scale(s, 1);
    const p = c => { c.moveTo(-0.1, -0.5); c.bezierCurveTo(0.7, -1.7, 1.7, -1.9, 2.5, -1.5); c.bezierCurveTo(3.0, -1.24, 3.4, -0.9, 3.7, -0.36); c.quadraticCurveTo(3.4, -0.5, 3.22, -0.52); c.quadraticCurveTo(3.32, -0.2, 3.3, 0.04); c.quadraticCurveTo(3.0, -0.24, 2.78, -0.3); c.quadraticCurveTo(2.84, 0.02, 2.76, 0.28); c.quadraticCurveTo(2.44, -0.04, 2.22, -0.1); c.quadraticCurveTo(2.2, 0.22, 2.02, 0.44); c.quadraticCurveTo(1.76, 0.12, 1.56, 0.06); c.quadraticCurveTo(1.46, 0.4, 1.22, 0.58); c.quadraticCurveTo(1.02, 0.3, 0.82, 0.24); c.quadraticCurveTo(0.5, 0.64, -0.1, 0.6); c.closePath(); };
    shape(c, p, "#f4f8ff", null);
    inside(c, p, () => { shape(c, c => { c.moveTo(-0.3, -0.7); c.bezierCurveTo(0.7, -1.9, 1.7, -2.1, 2.7, -1.6); c.lineTo(3.9, -0.4); c.bezierCurveTo(2.6, -1.0, 1.6, -0.9, 0.7, -0.4); c.quadraticCurveTo(0.2, -0.1, -0.3, 0); c.closePath(); }, lin(c, -1.8, 0, [[0, GRAU[0]], [1, GRAU[1]]]), null);
      shape(c, c => { c.moveTo(2.66, -1.7); c.quadraticCurveTo(2.5, -1.0, 2.86, -0.56); c.lineTo(3.3, 0.3); c.lineTo(4.2, 0.2); c.lineTo(4, -1.4); c.closePath(); }, "#2a3260", null); for (const [x, y] of [[3.3, -0.66], [3.04, -0.74]]) shape(c, ell(x, y, 0.1, 0.07, 0.6), "#fff", null);
      for (const [a, b, d, e] of [[2.2, -0.12, 1.9, -0.62], [1.56, 0.04, 1.3, -0.44], [0.82, 0.22, 0.66, -0.24]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); strich(c, 0.05, GRAU[0]); } });
    shape(c, p, null, INK, L);
  });
}
function flieger(c, t) {
  const k = 2 + Math.sin(t * 4) * 0.5;
  fluegel(c, -1, k); fluegel(c, 1, k);
  shape(c, ell(-0.12, 0.95, 0.85, 0.76, 0.15), lin(c, 0.4, 1.7, [[0, WEISS[1]], [1, WEISS[2]]]), INK, L);
  // Beine und gespreizte Krallen, gerade losgelassen
  for (const [x, dx] of [[-0.5, -0.3], [0.3, 0.26]]) {
    const fx = x + dx, fy = 2.08, z = () => { for (const r of [-0.8, 0, 0.8]) { c.moveTo(fx, fy); c.lineTo(fx + Math.sin(r + dx) * 0.4, fy + Math.cos(r + dx) * 0.36); } };
    c.beginPath(); c.moveTo(x, 1.5); c.lineTo(fx, fy); z(); strich(c, 0.17 + L * 1.7, INK); strich(c, 0.17, "#ff8f2a");
  }
  kopf(c, "schreck", { t });
}
/** Kumpel auf der Latte: 0,0 = Füße */
function kumpel(c, s, t, i) {
  at(c, 0, 0, -0.06 + Math.sin(t * 2 + i * 2) * 0.03, s * 0.78, () => sticker(c, 0.12, 3, c => {
    for (const x of [-0.3, 0.3]) { c.beginPath(); c.moveTo(x, -0.4); c.lineTo(x, 0); strich(c, 0.34, INK); strich(c, 0.16, "#ff8f2a"); }
    shape(c, c => { c.moveTo(-0.8, -1.5); c.bezierCurveTo(-1, -0.4, -0.6, -0.2, 0.1, -0.25); c.lineTo(1.3, -0.35); c.bezierCurveTo(1.0, -0.8, 0.8, -1.2, 0.7, -1.7); c.closePath(); }, WEISS[1], INK, 0.14); shape(c, c => { c.moveTo(0.0, -1.2); c.bezierCurveTo(0.7, -1.2, 1.0, -0.7, 1.4, -0.36); c.quadraticCurveTo(0.2, -0.2, 0, -1.2); }, GRAU[1], INK, 0.12);
    shape(c, ell(-0.1, -1.9, 0.86, 0.8), WEISS[0], INK, 0.14);
    shape(c, poly([[-0.4, -1.7], [-1.5, -2.2], [-1.3, -1.05]]), "#8a1f3a", INK, 0.13);
    shape(c, c => { c.moveTo(-0.4, -1.95); c.quadraticCurveTo(-1.2, -2.66, -1.86, -2.3); c.quadraticCurveTo(-1.2, -2.0, -0.4, -1.66); c.closePath(); }, GELB[1], INK, 0.13); shape(c, c => { c.moveTo(-0.4, -1.72); c.quadraticCurveTo(-1.0, -1.5, -1.5, -1.0); c.quadraticCurveTo(-0.8, -0.96, -0.36, -1.36); c.closePath(); }, GELB[2], INK, 0.13);
    for (const x of [-0.62, 0.0]) { shape(c, ell(x, -2.12, 0.33), "#ffe257", INK, 0.12); shape(c, ell(x - 0.13, -2.2, 0.15), INK, null); }
  }), s * 1.16);
}
const superbild = {
  zeit: 1.15, arena: "strand", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: 760, y: 400, alpha: 0 } }),
  hinten(c, s) {
    hafen(c, s.t);
    c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(255,250,220,.75)"; c.fillRect(-400, 348, 2600, 500); c.restore();
    K.schatten(c, 800, 190, 0.2, 652); K.schatten(c, 1008, 62, 0.3, 656);
  },
  vorn(c, s) {
    const t = s.t, gx = 830, gy = 128 + Math.sin(t * 4) * 5, nx = 776, ny = gy + 268, bx = 1008, by = 452 + Math.sin(t * 4) * 4;
    // Tempospur: spitz zulaufend, folgt ihrer Flugbahn von links unten
    for (const [x, y, l, h] of [[462, 212, 150, 9], [430, 262, 160, 12], [470, 314, 116, 8]]) shape(c, c => { c.moveTo(x, y + l * 0.2); c.quadraticCurveTo(x + l * 0.5, y + l * 0.16 - h, x + l, y - h); c.quadraticCurveTo(x + l + h, y, x + l, y + h); c.quadraticCurveTo(x + l * 0.5, y + l * 0.16 + h * 0.7, x, y + l * 0.2); c.closePath(); }, "rgba(255,255,255,.92)", null);
    // Treffer: Stern hinter beiden, nur die Zacken schauen heraus
    at(c, nx - 62, ny - 84, 0.1, 1, () => { shape(c, star(0, 0, 104, 58, 10, 0), "#fff", INK, 7); shape(c, star(0, 0, 80, 46, 10, 0), "#ffe257", null); });
    K.drawWornShoe(c, undefined, nx + 24, ny + 100, 38, -1, "#22d3ee", -0.35, t);
    at(c, gx, gy, -0.13, 98, () => sticker(c, 0.085, 4.6, c => flieger(c, t)));
    K.drawHead(c, "nala", nx, ny, 88, { dir: 1, mood: "angry", look: -1.2, t });
    // Der Ball fällt aus dem Schnabel: Fallstriche statt Pfeil
    for (const [dx, y0] of [[-36, 316], [0, 268], [36, 316]]) { const p = w => c => { c.moveTo(bx + dx * 0.9, y0); c.lineTo(bx + dx + w, 408); c.arc(bx + dx, 408, w, 0, Math.PI); c.closePath(); }; shape(c, p(12), "rgba(16,24,72,.55)", null); shape(c, p(7.5), "#fff", null); }
    at(c, bx, by, 0, 1, () => { c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.fillStyle = "#fff"; c.fill(); K.drawBall(c, "klassik", 0, 0, 50, 0.5, 1, null, { t }); });
    // drei Fritten und zwei Federn
    for (const [x, y, r, l] of [[600, 470, 0.5, 74], [540, 556, -0.5, 74], [636, 588, 1.1, 74]]) at(c, x, y + Math.sin(t * 3 + x) * 6, r + t * 0.2, 1, () => { c.beginPath(); c.rect(-l / 2, -11, l, 22); strich(c, 19, "#fff"); pommes(c, l, 22, 6); });
    for (const [x, y, r] of [[486, 436, -0.6], [566, 392, 0.5]]) at(c, x, y + Math.sin(t * 4 + x) * 6, r, 34, () => { shape(c, c => { c.moveTo(-0.7, 0.1); c.quadraticCurveTo(0, -0.62, 0.8, -0.1); c.quadraticCurveTo(0, 0.52, -0.7, 0.1); }, "#fff", INK, 0.14); c.beginPath(); c.moveTo(-0.95, 0.2); c.quadraticCurveTo(0, -0.1, 0.5, -0.08); strich(c, 0.09, GRAU[1]); });
  },
  ganzvorn(c, s) {
    // wohin sie wollte: Bahn vom Schnabel bis ins Tor
    c.save(); c.lineCap = "round"; c.setLineDash([34, 31]); c.lineDashOffset = 3; c.beginPath(); c.moveTo(1054, 186); c.bezierCurveTo(1290, 130, 1580, 230, 1676, 486); strich(c, 25, INK); strich(c, 13, "#ff6b1a"); c.setLineDash([]); c.beginPath(); c.moveTo(1676, 486); c.lineTo(1688, 518); strich(c, 25, INK); strich(c, 13, "#ff6b1a"); at(c, 1688, 518, 1.21, 1, () => shape(c, poly([[74, 0], [-10, -34], [6, 0], [-10, 34]]), "#ff6b1a", INK, 8)); c.restore();
    [[1660, 0], [1726, 1]].forEach(([x, i]) => at(c, x, 412, 0, 1, () => kumpel(c, 30, s.t, i)));
  },
};
export default { name: "Möwe Fritte", satz: "Hält alles Runde für Imbiss und jeden Abpfiff für die Mittagspause.", char: { skin: "#e9f0fb", hair: "#7f94ba", acc: "#ffcf3f" }, stil, superName: "Mundraub", superSatz: "Schnappt den Ball und fliegt ihn zum Tor. Köpf sie an, dann lässt sie ihn fallen.", superFarbe: "#ffcf3f", superbild };
