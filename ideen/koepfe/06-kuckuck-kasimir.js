// Kuckuck Kasimir: taubenblauer Unschuldsvogel mit Federtolle und Zweig im Schnabel. Super: Der Ball nistet als Ei auf dem Gegner.
import * as K from "../kit.js";
const { INK, TAU, at, ell, glow, inside, lin, poly, schatten, shape, strich } = K;
const L = 0.085, WEISS = L * 2.8;                                                     // Kontur, Sticker-Rand (Radius = 1)
const TON = { "": ["#a9c4ea", "#6f93cb", "#4869a6"], happy: ["#b9d4f7", "#7aa2dd", "#4f74b6"], sad: ["#93a7c6", "#6680aa", "#465d88"], angry: ["#93a6e2", "#5870be", "#333f86"] };
const DUNKEL = "#2b3c6e", CREME = "#fff3dc", GELB = "#ffd02e", TUERKIS = "#59d8cf";
const umr = (c, p, f, lw = L) => { c.beginPath(); p(c); c.lineJoin = "round"; strich(c, WEISS, "#fff"); shape(c, p, f, INK, lw); };

/** Feder von (x,y) in Richtung a, Länge l, Breite b, k: Schwung zur Seite */
const feder = (x, y, a, l, b, k = 0) => c => {
  const u = Math.cos(a), v = Math.sin(a), q = (s, w) => [x + u * s * l - v * (w * b + k * s * s * l), y + v * s * l + u * (w * b + k * s * s * l)];
  c.moveTo(...q(0, -0.55)); c.bezierCurveTo(...q(0.35, -1.05), ...q(0.8, -0.95), ...q(1, 0)); c.bezierCurveTo(...q(0.8, 0.95), ...q(0.35, 1.05), ...q(0, 0.55)); c.closePath();
};
function federn(c, liste, farbe, tupf) {
  for (const f of liste) { c.beginPath(); feder(...f)(c); strich(c, WEISS, "#fff"); }
  for (const f of liste) {
    shape(c, feder(...f), farbe, INK, L); const [x, y, a, l, b, k = 0] = f, o = (s, w) => [x + Math.cos(a) * s * l - Math.sin(a) * (k * s * s * l + w), y + Math.sin(a) * s * l + Math.cos(a) * (k * s * s * l + w)];
    if (tupf) inside(c, feder(...f), () => shape(c, ell(...o(0.86, 0), b * 0.85, b * 0.85), tupf, INK, 0.05));
    c.beginPath(); c.moveTo(...o(0.1, -b * 0.3)); c.quadraticCurveTo(...o(0.4, -b * 0.5), ...o(0.62, -b * 0.25)); strich(c, 0.045, "rgba(255,255,255,.4)"); shape(c, feder(...f), null, INK, L);
  }
}
const SCHWEIF = { "": [[-0.7, 0.66, 2.66, 0.9, 0.18, 0.1], [-0.7, 0.42, 3.12, 0.86, 0.19, 0.1]], happy: [[-0.7, 0.7, 2.62, 0.84, 0.18, 0.1], [-0.7, 0.48, 3.02, 0.84, 0.19, 0.12], [-0.7, 0.26, 3.44, 0.82, 0.18, 0.12]], sad: [[-0.6, 0.6, 2.5, 1.0, 0.17, -0.06], [-0.6, 0.7, 2.2, 0.8, 0.16, -0.05]] };
const oben = -Math.PI / 2;
function tolle(c, m, t) {
  const f = TON[m], w = Math.sin(t * 3) * 0.03;
  if (m === "happy") federn(c, [-1.05, 1.05, -0.7, 0.7, -0.35, 0.35, 0].map(a => [a * 0.42, -0.78, oben + a * 0.92 + w * Math.sign(a), 1.02 - Math.abs(a) * 0.12, 0.17, 0]), f[1], TUERKIS);
  else if (!m) federn(c, [[0.34, -0.8, oben + 0.3 + w, 0.7, 0.2, 0.42], [-0.34, -0.8, oben - 0.5 + w, 0.78, 0.21, 0.38], [0.0, -0.8, oben - 0.16 + w, 1.06, 0.24, 0.46]], f[1], TUERKIS);
}
const rund = (d = 0) => c => { c.moveTo(0, -1.08 + d); c.bezierCurveTo(0.64 - d, -1.08 + d, 1.1 - d, -0.62, 1.1 - d, 0); c.bezierCurveTo(1.12 - d, 0.34, 1.06 - d, 0.56, 0.98 - d, 0.7); for (const [x, y] of [[0.78, 1.06], [0.4, 1.2], [0, 1.24], [-0.4, 1.2], [-0.78, 1.06]]) { c.quadraticCurveTo(x + 0.26, y + 0.1, x, y - 0.06); } c.quadraticCurveTo(-1.1 + d, 0.92, -0.98 + d, 0.7); c.bezierCurveTo(-1.06 + d, 0.56, -1.12 + d, 0.34, -1.1 + d, 0); c.bezierCurveTo(-1.1 + d, -0.62, -0.64 + d, -1.08 + d, 0, -1.08 + d); c.closePath(); };
const stachel = (r1, r2, n, rot = 0) => c => { for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, b = TAU / n, g = r2 * (i % 2 ? 0.93 : 1.04); if (!i) c.moveTo(Math.cos(a - b / 2) * r1, Math.sin(a - b / 2) * r1); c.quadraticCurveTo(Math.cos(a - b * 0.2) * r1 * 1.1, Math.sin(a - b * 0.2) * r1 * 1.1, Math.cos(a + 0.05) * g, Math.sin(a + 0.05) * g); c.quadraticCurveTo(Math.cos(a + b * 0.3) * r1 * 1.05, Math.sin(a + b * 0.3) * r1 * 1.05, Math.cos(a + b / 2) * r1, Math.sin(a + b / 2) * r1); } c.closePath(); };
function kragen(c, m) {                                                               // gestreifte Brust
  const h = m === "angry" ? 0.62 : 0.56, k = c => { c.moveTo(-1.6, h - 0.22); for (let i = 0; i < 7; i++) { const x = -1.1 + i * 0.367; c.quadraticCurveTo(x - 0.18, h + 0.26 - Math.abs(i - 3) * 0.05, x, h + 0.06 - Math.abs(i - 3) * 0.07); } c.lineTo(1.6, h - 0.3); c.lineTo(1.6, 1.6); c.lineTo(-1.6, 1.6); c.closePath(); };
  shape(c, k, m === "sad" ? "#dcdde0" : CREME, INK, 0.065);
  inside(c, k, () => { for (const y of [0.86, 1.07]) { c.beginPath(); c.moveTo(-1.3, y - 0.34); for (let i = 0; i < 6; i++) { const x = -0.9 + i * 0.36; c.quadraticCurveTo(x - 0.18, y + 0.1 - Math.abs(i - 2.5) * 0.08, x, y - 0.03 - Math.abs(i - 2.5) * 0.08); } c.lineTo(1.4, y - 0.3); strich(c, 0.085, DUNKEL); } });
}
function kopf(c, m, o) {
  const f = TON[m], t = o.t || 0;
  if (m === "angry") {
    const z = Math.sin(t * 16) * 0.012, a = stachel(1.12, 1.47 + z, 17, 0.1), b = stachel(1.0, 1.3 - z, 17, 0.28);
    c.beginPath(); a(c); strich(c, WEISS, "#fff"); shape(c, a, f[2], INK, L); shape(c, b, lin(c, -1.2, 1.2, [[0, f[0]], [0.5, f[1]], [1, f[2]]]), INK, L);
    inside(c, b, () => { kragen(c, m); for (const [x, y, r] of [[-0.82, -0.5, 2.6], [-0.95, 0.05, 2.9], [-0.55, -0.86, 2.2], [0.72, -0.72, -0.9], [0.0, -1.0, 4.6]]) { c.beginPath(); c.moveTo(x - Math.cos(r + 0.8) * 0.16, y - Math.sin(r + 0.8) * 0.16); c.lineTo(x + Math.cos(r) * 0.12, y + Math.sin(r) * 0.12); c.lineTo(x - Math.cos(r - 0.8) * 0.16, y - Math.sin(r - 0.8) * 0.16); strich(c, 0.05, "rgba(20,28,80,.5)"); } });
    shape(c, b, null, INK, L); return;
  }
  federn(c, SCHWEIF[m], DUNKEL, "#fff");
  if (m === "happy" || o.pfeif) fluegel(c, m, t);
  const u = rund(); c.beginPath(); u(c); strich(c, WEISS, "#fff"); tolle(c, m, t); shape(c, u, lin(c, -1.1, 0.9, [[0, f[0]], [0.5, f[1]], [1, f[2]]]), INK, L);
  inside(c, u, () => {
    glow(c, -0.35, -0.7, 0.75, "255,255,255", 0.4, 0.7);
    kragen(c, m);
    for (const [x, y] of [[-0.78, 0.12], [-0.6, 0.3], [-0.88, -0.14]]) { c.beginPath(); c.arc(x, y, 0.1, 0.3, 2.8); strich(c, 0.05, "rgba(30,50,110,.4)"); }
    c.beginPath(); c.arc(0, 0.02, 0.98, -2.7, -2.2); strich(c, 0.07, "rgba(255,255,255,.55)");
  });
  shape(c, u, null, INK, L);
}
/** Zweig: quer in den Schnabel geklemmt (ruhig, traurig geknickt, wütend angebissen) oder im erhobenen Flügel (froh, beim Pfeifen) */
const ZWEIG = { "": [0.62, 0.5, Math.PI - 0.1, 1.1], sad: [0.62, 0.6, Math.PI + 0.06, 1.05], angry: [0.6, 0.52, Math.PI - 0.06, 1.05], fluegel: [-1.5, -0.42, 1.28, 1.15] };
function zweig(c, art, nur) {                                                         // nur: 0 = weißer Rand, 1 = Zweig; das Blattende liegt bei -x
  const [x, y, rot, sc] = ZWEIG[art], welk = art === "sad", wut = art === "angry", hand = art === "fluegel", e = hand ? 0.44 : 0.86, b = hand ? -0.62 : welk ? -0.6 : -0.78;
  at(c, x, y, rot, sc, () => {
    const ast = c => { c.moveTo(b, -0.06); c.lineTo(e, -0.08); if (wut) { c.lineTo(e - 0.1, -0.02); c.lineTo(e + 0.03, 0.02); c.lineTo(e - 0.12, 0.08); } else c.quadraticCurveTo(e + 0.09, 0, e, 0.08); c.lineTo(b, 0.06); c.closePath(); };
    const blatt = (a, l, bx, by) => c => { const u = Math.cos(a), v = Math.sin(a), q = (s, w) => [bx + u * s * l - v * w, by + v * s * l + u * w]; c.moveTo(...q(0, 0)); c.quadraticCurveTo(...q(0.5, -0.27), ...q(1, 0)); c.quadraticCurveTo(...q(0.5, 0.27), ...q(0, 0)); c.closePath(); };
    const knick = c => { c.moveTo(b + 0.08, -0.07); c.lineTo(b - 0.06, -0.03); c.lineTo(b - 0.2, -0.46); c.lineTo(b - 0.07, -0.5); c.closePath(); };
    const B = hand ? [blatt(-2.5, 0.5, -0.56, 0), blatt(2.3, 0.46, -0.51, 0)] : welk ? [blatt(-1.2, 0.42, b - 0.13, -0.46), blatt(-2.0, 0.42, b - 0.14, -0.44)] : [blatt(-2.75, 0.44, b + 0.06, 0), blatt(1.95, 0.46, b + 0.1, 0)];
    const teile = welk ? [...B, knick, ast] : [...B, ast];
    if (!nur) { for (const p of teile) { c.beginPath(); p(c); strich(c, WEISS * 0.9, "#fff"); } return; }
    for (const p of B) shape(c, p, welk ? "#8fa648" : "#7ccf3f", INK, 0.075);
    if (welk) shape(c, knick, "#8a5529", INK, 0.07);
    shape(c, ast, "#a56a35", INK, 0.075); c.beginPath(); c.moveTo(b + 0.08, 0.02); c.lineTo(e - 0.1, 0.03); strich(c, 0.035, "#e0a868");
  });
}
/** Erhobener Flügel vom Körperrand her, die Schwungfedern greifen den Zweig */
function fluegel(c, m, t) {
  const f = TON[m]; c.save(); c.translate(-0.9, 0.42); c.rotate(Math.sin(t * 3) * 0.03); c.translate(0.9, -0.42);
  const w = c => { c.moveTo(-0.7, 0.66); c.bezierCurveTo(-1.15, 0.72, -1.55, 0.42, -1.7, -0.02); c.quadraticCurveTo(-1.72, -0.2, -1.52, -0.2); c.bezierCurveTo(-1.3, -0.12, -1.05, -0.06, -0.8, 0.0); c.closePath(); };
  zweig(c, "fluegel", 0); c.beginPath(); w(c); strich(c, WEISS, "#fff"); zweig(c, "fluegel", 1);
  shape(c, w, lin(c, -0.2, 0.7, [[0, f[0]], [0.5, f[1]], [1, f[2]]]), INK, L);
  for (const [a, b] of [[-1.42, 0.14], [-1.2, 0.3]]) { c.beginPath(); c.arc(a, b, 0.13, 0.4, 2.6); strich(c, 0.05, DUNKEL); }
  for (const [a, b, d] of [[-1.76, -0.12, -0.5], [-1.74, 0.06, -0.42]]) shape(c, feder(a, b, d, 0.4, 0.095, 0.05), f[0], INK, 0.065);
  c.restore();
}
function augen(c, m, o) {
  for (const s of [-1, 1]) {
    const x = 0.2 + s * 0.37, y = m === "angry" ? -0.06 : -0.14;
    shape(c, ell(x, y, 0.36, 0.37), m === "sad" ? "#e8c860" : GELB, INK, 0.065); c.beginPath(); c.arc(x, y, 0.29, 3.5, 5.4); strich(c, 0.04, "#fff3a8");
    if (m === "happy" || o.blink) { shape(c, ell(x, y, 0.245, 0.255), "#7aa2dd", INK, 0.05); c.beginPath(); if (m === "happy") c.arc(x, y + 0.1, 0.15, Math.PI * 1.05, Math.PI * 1.95); else { c.moveTo(x - 0.15, y); c.lineTo(x + 0.15, y); } strich(c, 0.09, INK); continue; }
    const e = ell(x, y, 0.255, 0.265); shape(c, e, "#fff", INK, 0.055);
    inside(c, e, () => {
      const [px, py, r] = m === "sad" ? [x + 0.02, y + 0.06, 0.16] : m === "angry" ? [x + 0.05, y + 0.05, 0.095] : [x + 0.09, y - 0.12, 0.145];
      shape(c, ell(px, py, r, r * 1.05), INK, null); shape(c, ell(px - r * 0.35, py - r * 0.35, r * 0.36), "#fff", null);
      if (m === "sad") { shape(c, ell(x, y + 0.27, 0.24, 0.1), "rgba(130,220,255,.95)", null); c.fillStyle = TON.sad[1]; c.beginPath(); c.moveTo(x - 0.35, y - 0.4); c.lineTo(x + 0.35, y - 0.4); c.lineTo(x + 0.3, y - 0.12 + s * 0.06); c.lineTo(x - 0.3, y - 0.12 - s * 0.06); c.fill(); c.beginPath(); c.moveTo(x + 0.3, y - 0.12 + s * 0.06); c.lineTo(x - 0.3, y - 0.12 - s * 0.06); strich(c, 0.055, INK); }
    });
    if (m === "angry") { c.beginPath(); c.moveTo(x - s * 0.32, y - 0.1); c.lineTo(x + s * 0.4, y - 0.42); strich(c, 0.2, INK); c.beginPath(); c.moveTo(x - s * 0.3, y - 0.11); c.lineTo(x + s * 0.36, y - 0.4); strich(c, 0.06, "#5870be"); }
    if (!m) { c.beginPath(); c.arc(x + 0.02, y - 0.34, 0.24, Math.PI * 1.22, Math.PI * 1.8); strich(c, 0.085, DUNKEL); }
  }
}
function schnabel(c, m, o) {
  const satt = m === "sad" ? ["#e6c25a", "#c08f35"] : ["#ffe25c", "#f79a1c"], g = () => lin(c, 0.0, 0.75, [[0, satt[0]], [1, satt[1]]]);
  if (m === "happy") {
    const innen = c => { c.moveTo(0.0, 0.24); c.lineTo(1.12, 0.02); c.quadraticCurveTo(0.86, 0.5, 0.78, 0.84); c.quadraticCurveTo(0.2, 0.96, 0.0, 0.24); c.closePath(); };
    const u = c => { c.moveTo(0.02, 0.32); c.quadraticCurveTo(0.12, 1.1, 0.84, 0.98); c.quadraticCurveTo(0.96, 0.92, 0.88, 0.78); c.quadraticCurveTo(0.34, 0.84, 0.22, 0.3); c.closePath(); };
    const ob = c => { c.moveTo(-0.04, 0.34); c.bezierCurveTo(-0.02, 0.06, 0.2, -0.06, 0.42, 0.0); c.bezierCurveTo(0.8, -0.14, 1.12, -0.18, 1.34, 0.04); c.bezierCurveTo(1.0, 0.1, 0.6, 0.3, -0.04, 0.34); c.closePath(); };
    c.save(); c.beginPath(); c.rect(-3, -3, 6, 6); rund(0.04)(c); c.clip("evenodd"); for (const p of [u, ob, innen]) { c.beginPath(); p(c); strich(c, WEISS, "#fff"); } c.restore();
    shape(c, innen, "#8a1f3a", INK, 0.07); inside(c, innen, () => shape(c, ell(0.46, 0.8, 0.3, 0.2, 0.25), "#ff7a92", INK, 0.045)); shape(c, u, satt[1], INK, 0.08); shape(c, ob, g(), INK, 0.08);
    c.beginPath(); c.moveTo(0.42, 0.07); c.quadraticCurveTo(0.8, -0.05, 1.06, -0.04); strich(c, 0.05, "#fff6b8"); return;
  }
  // Unterschnabel, Zweig, Oberschnabel: Der Oberschnabel beißt von oben auf den Zweig, beide Enden bleiben frei
  const d = m === "sad" ? 0.08 : 0, sp = o.pfeif ? 0.06 : m === "angry" ? 0.2 : 0.15;
  const u = c => { c.moveTo(0.04, 0.42); c.quadraticCurveTo(0.26, 0.78 + sp, 0.92, 0.56 + sp + d); c.lineTo(1.0, 0.44 + d); c.closePath(); };
  const ob = c => { c.moveTo(-0.02, 0.44); c.bezierCurveTo(-0.04, 0.12, 0.14, 0.02, 0.3, 0.06); c.bezierCurveTo(0.7, 0.02 + d * 0.5, 1.06, 0.12 + d, 1.22, 0.56 + d * 1.4); c.bezierCurveTo(0.98, 0.38 + d, 0.5, 0.42 + d, -0.02, 0.44); c.closePath(); };
  const frei = c => (m === "angry" ? stachel(1.0, 1.28, 17, 0.28) : rund(0.04))(c);
  c.save(); c.beginPath(); c.rect(-3, -3, 6, 6); frei(c); c.clip("evenodd"); for (const p of [u, ob]) { c.beginPath(); p(c); strich(c, WEISS, "#fff"); } if (!o.pfeif) zweig(c, m, 0); c.restore();
  shape(c, u, satt[1], INK, 0.08); if (o.pfeif) shape(c, poly([[0.12, 0.42], [1.08, 0.4], [0.98, 0.42 + sp], [0.14, 0.44 + sp]]), "#8a1f3a", INK, 0.05);
  if (!o.pfeif) zweig(c, m, 1); shape(c, ob, g(), INK, 0.08);
  c.beginPath(); c.moveTo(0.32, 0.15); c.quadraticCurveTo(0.7, 0.12 + d * 0.6, 0.94, 0.23 + d); strich(c, 0.05, "#fff6b8"); shape(c, ell(0.36, 0.25, 0.05, 0.028, 0.2), "#9b5a12", null);
  if (!m) { c.beginPath(); c.moveTo(-0.14, 0.26); c.quadraticCurveTo(-0.17, 0.38, -0.06, 0.43); strich(c, 0.065, INK); }
}
const stil = {
  face: {
    eye: "shades", brow: "none", blush: false,                                       // Gesicht zeichnet der Stil ganz selbst
    under(c, ch, x, y, r, dir, lw, o, P) { at(c, x, y, 0, r * dir, () => kopf(c, P.mood, o), r); },
    mouth(c, ch, x, y, r, dir, lw, o, P) { at(c, x, y, 0, r * dir, () => {
      const m = P.mood; if (m !== "sad") { shape(c, ell(-0.36, 0.3, 0.15, 0.1), "rgba(255,120,150,.6)", null); }
      augen(c, m, o); schnabel(c, m, o);
    }, r); },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || (o.effort ? "angry" : ""), t = o.t || 0;
    if (m === "sad") at(c, x, y, 0, r * dir, () => {                                  // drei Federn hängen schlapp herab, beide Augen bleiben frei
      const f = TON.sad, w = Math.sin(t * 2) * 0.02;
      const haengt = [[[-0.06, -1.02], [-0.95, -1.62], [-1.36, -0.34 + w], 0.19], [[0.08, -1.02], [0.95, -1.7], [1.36, -0.42 + w], 0.19], [[0.0, -1.0], [-0.5, -1.5], [-0.78, -0.56 + w], 0.17]];
      const form = ([p, q, z, b]) => c => { const n = 24, L1 = [], R1 = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, x = v * v * p[0] + 2 * u * v * q[0] + u * u * z[0], y = v * v * p[1] + 2 * u * v * q[1] + u * u * z[1], dx = v * (q[0] - p[0]) + u * (z[0] - q[0]), dy = v * (q[1] - p[1]) + u * (z[1] - q[1]), l = Math.hypot(dx, dy), k = b * (0.12 + 1.0 * Math.sin(u * 2.3)) * Math.sqrt(1 - u ** 6); L1.push([x - dy / l * k, y + dx / l * k]); R1.unshift([x + dy / l * k, y - dx / l * k]); } [...L1, ...R1].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
      c.save(); c.beginPath(); c.rect(-3, -3, 6, 6); rund(0.04)(c); c.clip("evenodd"); for (const q of haengt) { c.beginPath(); form(q)(c); strich(c, WEISS, "#fff"); } c.restore();
      for (const q of haengt) { const F = form(q), [p, m1, z] = q; shape(c, F, f[1], INK, L); inside(c, F, () => { shape(c, ell(z[0], z[1], 0.3, 0.36), "#4fc9c2", INK, 0.05); c.beginPath(); c.moveTo(p[0], p[1] - 0.04); c.quadraticCurveTo(m1[0], m1[1] + 0.02, z[0], z[1] - 0.2); strich(c, 0.045, "rgba(255,255,255,.35)"); }); shape(c, F, null, INK, L); }
      for (const [a, b, s] of [[1.42, -0.06 + (t * 0.5 % 1) * 0.1, 0.8], [-0.2, 0.42, 0.8]]) { const q = c => { c.moveTo(a, b - 0.2 * s); c.bezierCurveTo(a + 0.18 * s, b + 0.06, a + 0.1 * s, b + 0.18 * s, a, b + 0.18 * s); c.bezierCurveTo(a - 0.1 * s, b + 0.18 * s, a - 0.18 * s, b + 0.06, a, b - 0.2 * s); }; c.beginPath(); q(c); strich(c, 0.16, "#fff"); shape(c, q, "#8fdcff", INK, 0.055); }
    }, r);
  },
};

// ---------- Super ----------
function note(c, x, y, s, rot, doppelt) {
  at(c, x, y, rot, s, () => { const p = () => { c.beginPath(); c.moveTo(9, 0); c.lineTo(9, -46); if (doppelt) { c.lineTo(45, -54); c.lineTo(45, -8); } else c.quadraticCurveTo(16, -30, 30, -26); }; const k = [[0, 0], ...(doppelt ? [[36, -8]] : [])];
    p(); strich(c, 20, INK); for (const [a, b] of k) shape(c, ell(a, b, 12, 9, -0.3), INK, INK, 12); p(); strich(c, 8, "#fff"); for (const [a, b] of k) shape(c, ell(a, b, 12, 9, -0.3), "#fff", null); });
}
const zweige = K.rng(11), NEST = Array.from({ length: 58 }, (_, i) => ({ a: zweige(0.02, 0.98), h: zweige(-26, 26), l: zweige(34, 78), w: zweige(-0.42, 0.42), f: i % 5 }));
/** Struppiges Nest; 0,0 = Mitte des Rands. hinten: nur die innere Rückwand */
function nest(c, hinten) {
  if (hinten) { for (let i = 0; i < 9; i++) { const x = -112 + i * 28; c.beginPath(); c.moveTo(x, 8); c.lineTo(x + (i % 2 ? 26 : -22), -34 - (i % 3) * 8); strich(c, 14, INK); strich(c, 6, ["#8a5529", "#b87a3e"][i % 2]); } shape(c, ell(0, 0, 128, 28), "#4a2a1c", INK, 6); return; }
  const v = c => { c.moveTo(-136, -8); c.quadraticCurveTo(0, 34, 136, -8); c.bezierCurveTo(140, 44, 84, 74, 0, 74); c.bezierCurveTo(-84, 74, -140, 44, -136, -8); c.closePath(); };
  const halme = (w, col) => NEST.forEach(n => { const x = -128 + n.a * 256, y = 30 + n.h - Math.abs(n.a - 0.5) ** 2 * 60 + 8, r = n.w - (n.a - 0.5) * 0.9, dx = Math.cos(r) * n.l / 2, dy = Math.sin(r) * n.l / 2; c.beginPath(); c.moveTo(x - dx, y - dy); c.quadraticCurveTo(x, y + 7, x + dx, y + dy); strich(c, w, col || ["#8a5529", "#c98c4a", "#a96c35", "#e0ab66", "#6f4122"][n.f]); });
  c.beginPath(); v(c); strich(c, 18, "#fff"); halme(22, "#fff");
  shape(c, v, "#6b3f22", INK, 7);
  NEST.forEach(n => { const x = -128 + n.a * 256, y = 30 + n.h - Math.abs(n.a - 0.5) ** 2 * 60 + 8, r = n.w - (n.a - 0.5) * 0.9, dx = Math.cos(r) * n.l / 2, dy = Math.sin(r) * n.l / 2; c.beginPath(); c.moveTo(x - dx, y - dy); c.quadraticCurveTo(x, y + 7, x + dx, y + dy); strich(c, 14, INK); strich(c, 7.5, ["#8a5529", "#c98c4a", "#a96c35", "#e0ab66", "#6f4122"][n.f]); });
  for (const [x, y, a] of [[-118, 22, 2.6], [120, 10, -0.4], [96, 52, 0.7]]) at(c, x, y, a, 1, () => shape(c, c => { c.moveTo(0, 0); c.quadraticCurveTo(18, -16, 40, 0); c.quadraticCurveTo(18, 16, 0, 0); }, "#7ccf3f", INK, 5));
}
const ZACK = [[-90, -40], [-60, -44], [-34, -12], [-8, -38], [16, -10], [40, -36], [60, -16], [90, -18]];
const eiForm = c => { c.moveTo(0, -112); c.bezierCurveTo(48, -112, 82, -36, 82, 14); c.bezierCurveTo(82, 62, 46, 88, 0, 88); c.bezierCurveTo(-46, 88, -82, 62, -82, 14); c.bezierCurveTo(-82, -36, -48, -112, 0, -112); c.closePath(); };
/** Schalenteile als geschlossene Formen mit derselben Bruchkante: Deckel und untere Hälfte passen genau aufeinander */
const TEIL = (() => {
  const bz = (p, u) => [0, 1].map(j => (1 - u) ** 3 * p[0][j] + 3 * (1 - u) ** 2 * u * p[1][j] + 3 * (1 - u) * u * u * p[2][j] + u ** 3 * p[3][j]), rechts = [];
  for (const p of [[[0, -112], [48, -112], [82, -36], [82, 14]], [[82, 14], [82, 62], [46, 88], [0, 88]]]) for (let i = 0; i <= 40; i++) rechts.push(bz(p, i / 40));
  const kante = x => { const i = Math.max(0, Math.min(ZACK.length - 2, ZACK.findIndex(z => z[0] > x) - 1)), [a, b] = [ZACK[i], ZACK[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  const seite = (s, oben) => rechts.map(([x, y]) => [x * s, y]).filter(([x, y]) => (y < kante(x)) === oben), innen = ZACK.slice(1, -1);
  return [poly([...innen, ...seite(1, false), ...seite(-1, false).reverse()]), poly([...innen, ...seite(1, true).reverse(), ...seite(-1, true)])];
})();
function schale(c, teil) {                                                            // teil 1: Deckel, 0: untere Hälfte
  const p = TEIL[teil];
  c.beginPath(); p(c); strich(c, 20, "#fff"); shape(c, p, lin(c, -110, 90, [[0, "#c9fbf3"], [0.45, "#7be6dc"], [1, "#35aeb0"]]), INK, 7);
  inside(c, p, () => { for (const [x, y, r] of [[-60, 6, 6], [-34, 66, 7], [44, 62, 8], [64, 10, 6], [6, 72, 5], [-20, -76, 8], [24, -60, 6], [6, -96, 5], [-40, -56, 6], [44, -48, 5]]) shape(c, ell(x, y, r, r * 0.8, x), "#22768a", null); c.beginPath(); c.moveTo(-46, -56); c.quadraticCurveTo(-32, -88, -12, -98); strich(c, 10, "rgba(255,255,255,.85)"); });
  shape(c, p, null, INK, 7);
}
/** Countdown auf der Schale: 3 und 2 sind schon durchgestrichen, die 1 springt gerade auf */
function zaehler(c) {
  const Z = { 3: c => { c.moveTo(-9, -15); c.lineTo(9, -15); c.lineTo(-1, -3); c.bezierCurveTo(14, -4, 13, 16, -2, 16); c.quadraticCurveTo(-8, 16, -11, 11); }, 2: c => { c.moveTo(-10, -8); c.bezierCurveTo(-8, -20, 12, -18, 9, -4); c.quadraticCurveTo(6, 4, -10, 15); c.lineTo(11, 15); }, 1: c => { c.moveTo(-9, -8); c.lineTo(2, -16); c.lineTo(2, 16); } };
  for (const [n, x, y, g] of [[3, -53, 10, 0.78], [2, -14, 20, 0.86], [1, 39, 14, 1.35]]) at(c, x, y, x * 0.002, g, () => { c.lineJoin = c.lineCap = "round"; c.beginPath(); Z[n](c); strich(c, 17, INK); strich(c, 8, n === 1 ? "#ffd02e" : "#d6f7f3"); if (n > 1) { c.beginPath(); c.moveTo(-17, 14); c.lineTo(17, -13); strich(c, 11, INK); strich(c, 5, "#ef3e4a"); } });
}
const splitter = (c, x, y, s, rot, k) => at(c, x, y, rot, s, () => { const p = poly(k ? [[-24, 10], [-12, -16], [4, -4], [20, -18], [26, 8], [2, 18]] : [[-22, -8], [-4, -20], [22, -10], [16, 14], [2, 4], [-12, 18]]); c.beginPath(); p(c); strich(c, 17, "#fff"); shape(c, p, "#8eeae0", INK, 5.5); shape(c, ell(4, -2, 5, 4), "#22768a", null); });
const flugfeder = (c, x, y, rot, s, col) => at(c, x, y, rot, s, () => { const f = feder(-30, 0, 0, 60, 13, 0.12); c.beginPath(); f(c); strich(c, 17, "#fff"); shape(c, f, col, INK, 5.5); c.beginPath(); c.moveTo(-34, 0); c.lineTo(14, 2); strich(c, 3.5, "rgba(255,255,255,.7)"); });
const X = 1120, BX = X + 8, BY = 262;                                                 // Gegnerin, Ball beim Schlüpfen
const BAHN = u => { const v = 1 - u, p = [[BX + 92, BY - 40], [1330, 20], [1480, 170], [1698, 560]]; return [0, 1].map(j => v ** 3 * p[0][j] + 3 * v * v * u * p[1][j] + 3 * v * u * u * p[2][j] + u ** 3 * p[3][j]); };
/** Gleichmäßige Orte auf der Bahn (Anteil der Strecke) */
const WEG = (() => { const p = Array.from({ length: 101 }, (_, i) => BAHN(i / 100)), l = [0]; for (let i = 1; i < 101; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return u => p[Math.max(0, l.findIndex(v => v >= u * l[100] - 0.01))]; })();
const superbild = {
  zeit: 6, arena: "tempel", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: BX, y: 360, alpha: 0 } }),       // Köpfe und Ei zeichnet der Aufbau groß
  hinten(c, s) {
    glow(c, BX, BY + 10, 300, "255,246,170", 0.95); glow(c, BX, BY, 170, "255,252,215", 0.7);
    schatten(c, X, 96, 0.35, 668); schatten(c, 560, 96, 0.35, 668);
  },
  vorn(c, s) {
    const t = s.t, wack = Math.sin(t * 11) * 0.03;
    // Flugbahn: gleichartige Punkte, stetig kleiner, der Pfeil steckt leuchtend im Netz
    glow(c, 1704, 552, 100, "255,240,140", 1);
    for (let i = 0; i < 10; i++) { const [x, y] = WEG(i / 11.6), q = 17 - i * 0.85; shape(c, ell(x, y, q + 5), "#fff", null); shape(c, ell(x, y, q), "#ffe04a", INK, 5.5); }
    at(c, 1702, 556, 1.05, 1.08, () => { const p = poly([[-52, -12], [-2, -12], [-2, -34], [42, 0], [-2, 34], [-2, 12], [-52, 12]]); c.beginPath(); p(c); strich(c, 20, "#fff"); shape(c, p, "#ff7a1c", INK, 7); });
    flugfeder(c, 1322, 246 + Math.sin(t * 3) * 5, 0.5, 1.15, "#8fb4ea"); flugfeder(c, 938, 250 - Math.sin(t * 3) * 5, 2.4, 1.05, TUERKIS);
    // Gegnerin, das Nest als hoher schmaler Hut, die Haarknoten bleiben frei
    K.drawHead(c, "nala", X, 556, 86, { dir: -1, mood: "sad", look: -Math.PI / 2, t });
    for (const k of [-1, 1]) { const ex = X - 12 + k * 26; shape(c, ell(ex, 558, 24, 27), "#fff", INK, 5.5); shape(c, ell(ex - k * 5, 545, 10), INK, null); shape(c, ell(ex - k * 5 - 3, 541, 3.4), "#fff", null); }
    K.drawWornShoe(c, undefined, X - 4, 648, 31, -1, "#22d3ee", 0, t);
    at(c, X + 4, 404, wack * 0.5, 1, () => {
      at(c, 0, 0, 0, 0.76, () => nest(c, true), 0.9);
      at(c, 4, -56, wack, 1.14, () => { schale(c, 0); zaehler(c); });
      at(c, 0, 0, 0, 0.76, () => nest(c, false), 0.9);
    });
    // die Haarknoten klemmen das Nest ein
    c.save(); c.beginPath(); for (const k of [-1, 1]) { c.moveTo(X + k * 81 + 50, 480); c.arc(X + k * 81, 480, 50, 0, TAU); } c.clip(); K.drawHead(c, "nala", X, 556, 86, { dir: -1, mood: "sad", look: -Math.PI / 2, t }); c.restore();
    // Ball schlüpft: Kulleraugen, kleiner Schnabel, er schaut die Gegnerin an; die untere Schale verdeckt ihn
    c.save(); c.beginPath(); c.moveTo(X - 300, -200); c.lineTo(X + 300, -200); c.lineTo(X + 300, 300); [...ZACK].reverse().forEach(([x, y]) => c.lineTo(X + 8 + x * 1.14, 348 + y * 1.14 - 3)); c.lineTo(X - 300, 300); c.closePath(); c.clip();
    at(c, BX, BY, 0, 1, () => {
      c.beginPath(); c.arc(0, 0, 73, 0, TAU); c.fillStyle = "#fff"; c.fill(); K.drawBall(c, "klassik", 0, 0, 66, 0.4 + wack * 3, 1, null, { t });
      for (const k of [-1, 1]) { const x = -6 + k * 24; shape(c, ell(x, -6, 21, 24), "#fff", INK, 6); shape(c, ell(x - 3, 3, 12, 13), INK, null); shape(c, ell(x - 7, -2, 4.6), "#fff", null); shape(c, ell(x + 2, 8, 2.4), "#fff", null); }
      shape(c, poly([[-20, 16], [8, 16], [-6, 34]]), "#ffb01f", INK, 5.5);
    });
    c.restore();
    // Deckel springt wie ein Hut vom Ball
    at(c, BX - 16, 176 + Math.sin(t * 5) * 3, -0.2 + wack, 1.14, () => schale(c, 1));
    splitter(c, X - 138, 326, 0.95, -0.5 + Math.sin(t * 2) * 0.1, 0); splitter(c, X + 146, 322, 0.85, 0.6, 1);
    // Kasimir weiß von nichts
    K.drawHead(c, "idee", 540, 554, 86, { dir: -1, mood: "", pfeif: true, t }); K.drawWornShoe(c, undefined, 536, 642, 33, -1, "#ff6b1a", 0, t);
    const n = Math.sin(t * 3) * 8; note(c, 352, 506 + n, 1.15, -0.15, true); note(c, 310, 408 - n, 0.95, 0.12, false); note(c, 378, 350 + n, 0.75, -0.1, false);
  },
};
export default { name: "Kuckuck Kasimir", satz: "Ein eigenes Nest baut er nie, dein Kopf ist ja auch gemütlich.", char: { skin: "#6f93cb", hair: "#2b3c6e", acc: "#59d8cf" }, stil, superName: "Kuckucksei", superSatz: "Der Ball nistet auf dem Gegner. Nach drei Sekunden schlüpft er und fliegt aufs nähere Tor.", superFarbe: "#7be6dc", superbild };
