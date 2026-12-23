// Pulli-Paul: steckt bis zur Nase im Rollkragen. Super: Der Gegner läuft in der Wäsche ein.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, at, box, clamp, ell, glow, inside, layer, blit, lin, linX, poly, rng, schatten, shape, strich } = K;
const L = 0.085, SENF = ["#ffd45c", "#eeae2a", "#b8730f"];
let nurRand = false;                                                                 // erster Durchgang: nur der weiße Rand der Gesamtsilhouette
const rand = (c, p) => { c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); };
const weich = (c, p, f, w = L) => (nurRand ? rand(c, p) : shape(c, p, f, INK, w));

// ---------- Strick ----------
/** Zopf: Kette aus schrägen Schlaufen von y0 nach y1 */
function zopf(c, x, y0, y1, b, w = 0.04) {
  const n = Math.max(2, Math.round((y1 - y0) / (b * 0.95))), h = (y1 - y0) / n;
  c.fillStyle = "rgba(150,88,8,.38)"; c.fillRect(x - b * 0.82, y0 - 0.1, b * 1.64, y1 - y0 + 0.2);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) at(c, x + s * b * 0.3, y0 + h * (i + 0.5 + (s > 0 ? 0.25 : -0.25)), s * 0.62, 1, () => shape(c, ell(0, 0, b * 0.36, h * 0.62), "#ffcf52", "#94590a", w));
}
/** Rippen eines umgeschlagenen Randes */
const rippen = (c, x0, x1, y0, y1, n, w = 0.045) => { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, k = (x - (x0 + x1) / 2) * 0.06; c.beginPath(); c.moveTo(x - k, y0); c.lineTo(x + k, y1); strich(c, w, "rgba(140,82,6,.6)"); } };

// ---------- Kopf (Radius = 1) ----------
const kringel = (c, x, y, r, a, hell = "#6f80c4") => { c.beginPath(); for (let k = 0; k <= 34; k++) { const w = a + k * 0.2, q = r * (1 - k / 46); c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } strich(c, 0.06, hell); };
/** Rundes Gesicht: Backen quellen über den Kragen, Ohren schauen unter den Locken vor */
const kopfform = c => { c.moveTo(0, -0.95); c.bezierCurveTo(0.55, -0.95, 0.86, -0.7, 0.98, -0.28); c.bezierCurveTo(1.34, 0.06, 1.22, 0.86, 0, 0.95); c.bezierCurveTo(-1.22, 0.86, -1.34, 0.06, -0.98, -0.28); c.bezierCurveTo(-0.86, -0.7, -0.55, -0.95, 0, -0.95); c.closePath(); };
function gesicht(c, rot = 0) {
  for (const k of [-1, 1]) { weich(c, ell(k * 1.07, -0.14, 0.15, 0.18, k * 0.3), k < 0 ? "#e0b07a" : "#bb8a52"); if (!nurRand) { c.beginPath(); c.arc(k * 1.1, -0.14, 0.07, k < 0 ? 1.8 : -1.3, k < 0 ? 4.5 : 1.3); strich(c, 0.045, "#8d5f30"); } }
  weich(c, kopfform, lin(c, -0.5, 0.7, [[0, "#d3a269"], [0.6, "#d9a86e"], [1, "#b98148"]])); if (nurRand) return;
  inside(c, kopfform, () => {
    c.save(); c.translate(-0.16, -0.05); c.beginPath(); c.rect(-3, -3, 6, 6); kopfform(c); c.fillStyle = "rgba(140,78,30,.32)"; c.fill("evenodd"); c.restore();   // Schattensichel rechts
    glow(c, -0.72, 0.05, 0.45, "255,230,180", 0.6); if (rot) { c.fillStyle = `rgba(235,70,50,${rot})`; c.fillRect(-2, 0, 4, 1); }
  });
}
/** Lockenwolke aus Kugeln, das Licht kommt von links oben */
const LOCKEN = (() => { const l = []; for (let i = 0; i < 8; i++) { const w = Math.PI * (1.0 + i / 7); l.push([Math.cos(w) * 0.92, -0.56 + Math.sin(w) * 0.66, i % 2 ? 0.31 : 0.35, i * 1.7]); } for (let i = 0; i < 4; i++) { const u = (i - 1.5) / 1.5; l.push([u * 0.58, -0.62 + u * u * 0.08, 0.25, i * 2.3 + 1]); } return l; })();
/** Drei Haare, die vor Strom abstehen und sich an der Spitze einrollen */
const HAARE = [[-0.74, -1.2, -2.15, 0.2], [0.0, -1.42, -1.5, 0.24], [0.76, -1.2, -0.95, 0.22]];
function abstehend(c, t, steh, dy) {
  HAARE.forEach(([x, y0, a0, l], i) => {
    const y = y0 + dy, a = a0 + Math.sin(t * 9 + i * 2) * 0.05, d = l * steh, v = i % 2 ? 1 : -1, ux = Math.cos(a), uy = Math.sin(a), P = (u, q) => [x + ux * u - uy * q * v, y + uy * u + ux * q * v];
    const zug = () => { c.beginPath(); c.moveTo(...P(-0.2, 0)); c.quadraticCurveTo(...P(d * 0.4, -0.07), ...P(d, 0)); for (let k = 1; k <= 20; k++) { const w = k * 0.3, q = 0.13 * (1 - k / 40); c.lineTo(...P(d + Math.sin(w) * q, 0.13 - Math.cos(w) * q)); } };
    zug(); if (nurRand) strich(c, 0.34, "#fff"); else { strich(c, 0.15, INK); zug(); strich(c, 0.05, "#7f92dc"); }
  });
}
function haar(c, dy = 0) {
  const wolke = (d, a = 0, b = 0) => { for (const [x, y, q] of LOCKEN) { c.moveTo(x + a + q + d, y + dy + b); c.arc(x + a, y + dy + b, q + d, 0, TAU); } c.moveTo(0.8 + a, -0.8 + dy + b); c.ellipse(a, -0.8 + dy + b, 0.8, 0.42, 0, 0, TAU); }, voll = (f, ...q) => { c.beginPath(); wolke(...q); c.fillStyle = f; c.fill(); };
  if (nurRand) { voll("#fff", 0.14); return; }
  voll(INK, 0.045); voll("#a9bbff", -0.04);
  c.save(); c.beginPath(); wolke(-0.04); c.clip(); voll(lin(c, -1.5 + dy, -0.3 + dy, [[0, "#46548f"], [0.5, "#2f3868"], [1, "#1f264b"]]), -0.04, 0.075, 0.085); c.restore();
  LOCKEN.forEach(([x, y, q, a], i) => kringel(c, x + 0.03, y + dy + 0.03, q * 0.55, a, x < 0 ? "#7485cc" : "#5361a0")); for (const x of [-0.3, 0.28]) kringel(c, x, -0.98 + dy, 0.15, x * 9, "#6a7bc2");
}
/** Nasse, hängende Locken: dicke Strähnen vom Scheitel, jede endet in einem Kringel */
const STRAEHNEN = [[-1.12, 0.36, 1], [1.12, 0.36, -1], [-0.9, 0.0, 1], [0.92, 0.0, -1], [-0.56, -0.36, 1], [0.62, -0.38, -1], [-0.2, -0.48, 1], [0.26, -0.5, -1]];
function haengehaar(c, t) {
  const kuppe = c => { c.moveTo(-0.98, -0.3); c.bezierCurveTo(-0.98, -0.8, -0.5, -1.22, 0, -1.24); c.bezierCurveTo(0.5, -1.22, 0.98, -0.8, 0.98, -0.3); c.bezierCurveTo(0.5, -0.5, -0.5, -0.5, -0.98, -0.3); c.closePath(); };
  weich(c, kuppe, "#36427a");
  for (const [x, y, k] of STRAEHNEN) {
    const z = Math.sin(t * 1.5 + x * 4) * 0.03, p = c => {                              // Korkenzieher: schwingt nach unten hin immer weiter aus, unten eingerollt
      for (let i = 0; i <= 26; i++) { const u = i / 26, w = 1 - u, q = Math.sin(u * (y + 1.3) * 9.5 + x * 5) * 0.075 * Math.min(1, u * 1.8); c.lineTo(3 * w * w * u * x * 0.85 + 3 * w * u * u * x + u ** 3 * x + w ** 3 * x * 0.3 + q + z * u, w ** 3 * -1.04 + 3 * w * w * u * -1.0 + 3 * w * u * u * -0.6 + u ** 3 * y); }
      for (let i = 1; i <= 12; i++) { const a = i * 0.36, q = 0.13 * (1 - i / 22); c.lineTo(x + z + k * (0.13 - Math.cos(a) * q), y + Math.sin(a) * q); }
    };
    c.lineCap = c.lineJoin = "round"; for (const [w, f] of nurRand ? [[0.52, "#fff"]] : [[0.31, INK], [0.17, "#46539a"]]) { c.beginPath(); p(c); strich(c, w, f); }
    if (!nurRand) { c.save(); c.translate(-0.03, -0.03); c.beginPath(); p(c); strich(c, 0.05, "#a9bbff"); c.restore(); }
  }
}
/** Leerer, weicher Ärmel mit Bündchen entlang der Punkte (Schulter, Bogen, Bogen, Ende); k: Seite; knoten: Ende verknotet */
function aermel(c, k, pts, matt = false, knoten = false) {
  const [A, B, C, D] = pts.map(([x, y]) => [x * k, y]), f = matt ? ["#e8c878", "#cf9f45", "#a87a36"] : SENF, N = 14;
  const pu = u => [0, 1].map(i => (1 - u) ** 3 * A[i] + 3 * (1 - u) ** 2 * u * B[i] + 3 * (1 - u) * u * u * C[i] + u ** 3 * D[i]);
  const na = u => { const p = pu(Math.max(0, u - 0.02)), q = pu(Math.min(1, u + 0.02)), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  const br = u => 0.215 - 0.05 * u + Math.sin(u * 13) * 0.012, rd = (u, s, z = 0) => { const p = pu(u), n = na(u), w = br(u) + z; return [p[0] + n[0] * s * w, p[1] + n[1] * s * w]; };
  const p = c => { for (let i = 0; i <= N; i++) c.lineTo(...rd(i / N, 1)); for (let i = N; i >= 0; i--) c.lineTo(...rd(i / N, -1)); c.closePath(); };
  weich(c, p, linX(c, A[0] - 0.4, D[0] + 0.4, [[0, f[0]], [0.5, f[1]], [1, f[1]]]));
  if (!nurRand) inside(c, p, () => {
    c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(...rd(i / N, k > 0 ? 0.75 : -0.75)); strich(c, 0.12, "rgba(150,88,8,.35)");
    for (let i = 2; i < 6; i++) { const u = i / 7, m = pu(u), v = pu(u - 0.07); for (const s of [-1, 1]) { const e = rd(u - 0.09, s * 0.55); c.beginPath(); c.moveTo(...m); c.lineTo(e[0], e[1]); strich(c, 0.045, "rgba(140,82,6,.6)"); } }
  });
  const e = pu(1), n = na(1), w = Math.atan2(n[1], n[0]);
  at(c, e[0], e[1], w, 1, () => {
    if (knoten) {                                                                     // zwei dicke Schlaufen, sieht aus wie ein Boxhandschuh
      weich(c, ell(0, -0.12, 0.27, 0.24), lin(c, -0.3, 0.2, [[0, f[2]], [1, f[0]]])); if (!nurRand) { c.beginPath(); c.moveTo(-0.17, -0.2); c.bezierCurveTo(-0.05, -0.02, 0.1, -0.02, 0.18, -0.16); c.moveTo(-0.05, -0.04); c.lineTo(-0.1, 0.07); strich(c, 0.06, INK); } return;
    }
    const b = c => { c.moveTo(-0.2, 0.09); c.quadraticCurveTo(0, 0.13, 0.2, 0.09); c.quadraticCurveTo(0.24, -0.05, 0.21, -0.17); c.quadraticCurveTo(0, -0.11, -0.21, -0.17); c.quadraticCurveTo(-0.24, -0.05, -0.2, 0.09); c.closePath(); };
    weich(c, b, lin(c, -0.2, 0.1, [[0, matt ? "#f3dca0" : "#ffe48f"], [1, f[1]]])); if (nurRand) return;
    for (const x of [-0.11, 0, 0.11]) { c.beginPath(); c.moveTo(x, 0.07); c.lineTo(x * 1.05, -0.1); strich(c, 0.04, "rgba(140,82,6,.65)"); }
  });
}
/** Rumpf mit weichen Schultern, Zopf und Saum; o: Ansatz am Hals */
function rumpf(c, o, matt) {
  const p = c => { c.moveTo(-0.7, o); c.bezierCurveTo(-0.98, o + 0.04, -1.2, o + 0.14, -1.22, o + 0.36); c.bezierCurveTo(-1.2, 0.98, -1.1, 1.04, -1.08, 1.12); c.bezierCurveTo(-1.08, 1.25, -0.6, 1.28, 0, 1.28); c.bezierCurveTo(0.6, 1.28, 1.08, 1.25, 1.08, 1.12); c.bezierCurveTo(1.1, 1.04, 1.2, 0.98, 1.22, o + 0.36); c.bezierCurveTo(1.2, o + 0.14, 0.98, o + 0.04, 0.7, o); c.closePath(); };
  weich(c, p, lin(c, o, 1.28, [[0, matt ? "#d9ac55" : "#f7c140"], [1, matt ? "#a87a36" : "#cc8518"]])); if (nurRand) return;
  inside(c, p, () => {
    for (const x of [-0.72, 0]) zopf(c, x, 0.8, 1.12, 0.17, 0.035); for (const x of [-0.42, -0.3, 0.3, 0.42]) { c.beginPath(); c.moveTo(x * 0.94, o); c.lineTo(x, 1.12); strich(c, 0.045, "rgba(130,74,4,.45)"); }
    c.fillStyle = matt ? "#c99a48" : "#e9a930"; c.fillRect(-1.3, 1.11, 2.6, 0.3); c.beginPath(); c.moveTo(-1.2, 1.09); c.quadraticCurveTo(0, 1.14, 1.2, 1.09); strich(c, 0.045, "rgba(110,60,4,.7)"); for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 0.115, 1.14); c.lineTo(i * 0.115, 1.3); strich(c, 0.035, "rgba(130,74,4,.5)"); }
  }); shape(c, p, null, INK, L);
}
/** Rollkragen: weich umgeschlagen, Oberkante beult unregelmäßig. o Oberkante, h Höhe, b Breite, sack: hängt vorn durch */
function kragen(c, o, h = 0.42, b = 1.0, sack = 0, matt = false, hoch = 0) {
  const u = o + h, f = matt ? ["#f3dca0", "#d9b262", "#b98a3e"] : ["#ffe795", "#ffcf52", "#e6a126"];
  const p = c => {
    c.moveTo(-b, o + 0.02 - hoch); c.bezierCurveTo(-b * 0.8, o + 0.12, -b * 0.55, o + 0.02 + sack, -b * 0.3, o + 0.09 + sack); c.bezierCurveTo(-b * 0.02, o + 0.17 + sack, b * 0.16, o + 0.07 + sack, b * 0.42, o + 0.12 + sack); c.bezierCurveTo(b * 0.68, o + 0.16, b * 0.8, o + 0.03, b * 0.98, o - 0.03 - hoch);
    c.bezierCurveTo(b * 1.12, o - 0.04 - hoch, b * 1.17, o + h * 0.45, b * 1.13, u - 0.03); c.bezierCurveTo(b * 1.1, u + 0.09, b * 0.86, u + 0.07, b * 0.62, u + 0.13); c.bezierCurveTo(b * 0.3, u + 0.2, b * 0.06, u + 0.12, -b * 0.24, u + 0.17); c.bezierCurveTo(-b * 0.6, u + 0.21, -b * 0.8, u + 0.05, -b * 1.05, u + 0.05); c.bezierCurveTo(-b * 1.2, u, -b * 1.17, o + h * 0.3, -b * 1.1, o + 0.06 - hoch * 0.6); c.quadraticCurveTo(-b * 1.07, o - hoch, -b, o + 0.02 - hoch); c.closePath();
  };
  if (!nurRand) { c.save(); c.translate(0, 0.1); c.beginPath(); p(c); c.fillStyle = "rgba(90,45,0,.3)"; c.fill(); c.restore(); }
  weich(c, p, lin(c, o, u + 0.14, [[0, f[0]], [0.4, f[1]], [1, f[2]]])); if (nurRand) return;
  inside(c, p, () => {
    const n = 15; for (let i = 0; i <= n; i++) { const v = i / n * 2 - 1, x = v * b * 1.08; c.beginPath(); c.moveTo(x * 0.95, o + 0.13 + sack * (1 - v * v)); c.bezierCurveTo(x * 1.04, o + h * 0.4, x * 0.98, o + h * 0.7, x + 0.02, u + 0.2); strich(c, 0.045, "rgba(150,88,8,.5)"); }
    const fa = c => { c.moveTo(b * 1.1, o + h * 0.42); c.bezierCurveTo(b * 0.8, o + h * 0.72, b * 0.5, o + h * 0.8, b * 0.2, o + h * 0.72); c.bezierCurveTo(b * 0.5, o + h * 1.02, b * 0.85, o + h * 0.95, b * 1.12, o + h * 0.66); c.closePath(); };   // weiche Falte
    shape(c, fa, "rgba(150,84,6,.42)", null); c.beginPath(); c.moveTo(b * 1.1, o + h * 0.38); c.bezierCurveTo(b * 0.8, o + h * 0.68, b * 0.5, o + h * 0.76, b * 0.2, o + h * 0.68); strich(c, 0.04, "rgba(255,248,205,.8)");
    c.beginPath(); c.moveTo(-b * 1.12, o + h * 0.66); c.quadraticCurveTo(-b * 0.85, o + h * 0.86, -b * 0.6, o + h * 0.8); strich(c, 0.05, "rgba(150,84,6,.45)");
    c.beginPath(); c.moveTo(-b * 0.96, o + 0.13 - hoch * 0.7); c.bezierCurveTo(-b * 0.8, o + 0.21, -b * 0.55, o + 0.11 + sack, -b * 0.3, o + 0.18 + sack); c.bezierCurveTo(-b * 0.02, o + 0.26 + sack, b * 0.16, o + 0.16 + sack, b * 0.42, o + 0.21 + sack); strich(c, 0.05, "rgba(255,250,215,.85)");
  }); shape(c, p, null, INK, L);
}
/** Gestopfter Maschenfehler mit losem Faden */
function masche(c, x, y) {
  at(c, x, y, -0.15, 1, () => { shape(c, ell(0, 0, 0.13, 0.085), "#5b3405", INK, 0.04); for (const k of [-0.07, 0, 0.07]) { c.beginPath(); c.moveTo(k - 0.015, -0.13); c.lineTo(k + 0.015, 0.13); strich(c, 0.038, "#3fd0cb"); } c.beginPath(); c.moveTo(0.085, 0.13); c.bezierCurveTo(0.2, 0.2, 0.24, 0.04, 0.32, 0.12); strich(c, 0.035, "#3fd0cb"); });
}
const lieb = (c, x, y, look, blink, s = 1) => {
  if (blink) { c.beginPath(); c.moveTo(x - 0.2, y); c.quadraticCurveTo(x, y + 0.07, x + 0.2, y); strich(c, 0.09, INK); return; }
  at(c, x, y, 0, s, () => { const p = ell(0, 0, 0.235, 0.29); shape(c, p, "#fff", null); inside(c, p, () => { const px = Math.cos(look) * 0.07, py = 0.02 + Math.sin(look) * 0.09; shape(c, ell(px, py, 0.17, 0.2), "#5a3416", null); shape(c, ell(px, py + 0.09, 0.11, 0.08), "#a4652c", null); shape(c, ell(px, py - 0.01, 0.11, 0.13), INK, null); shape(c, ell(px - 0.065, py - 0.09, 0.065), "#fff", null); shape(c, ell(px + 0.07, py + 0.08, 0.033), "#fff", null); }); shape(c, p, null, INK, 0.07); });
};
const nase = (c, ny) => { const n = c => { c.moveTo(0.0, ny + 0.06); c.bezierCurveTo(-0.04, ny - 0.13, 0.29, ny - 0.15, 0.28, ny + 0.06); c.bezierCurveTo(0.25, ny + 0.18, 0.04, ny + 0.18, 0.0, ny + 0.06); c.closePath(); }; shape(c, n, lin(c, ny - 0.1, ny + 0.14, [[0, "#dcae74"], [1, "#b8834a"]]), INK, 0.065); shape(c, ell(0.11, ny - 0.01, 0.045, 0.03), "rgba(255,255,255,.7)", null); };
/** Ganzer Kopf; läuft zweimal: erst weißer Rand (back), dann Farbe (front) */
function figur(c, m, o) {
  const t = o.t || 0, la = o.look ?? 0, dir = o.dir || 1, look = Math.atan2(Math.sin(la), Math.cos(la) * dir), wank = Math.sin(t * 2) * 0.03;
  gesicht(c, m === "angry" ? 0.2 : 0);
  if (m === "happy") {                                                                // Kopf hüpft aus dem Kragen: zum ersten Mal ein ganzes Gesicht, darunter noch ein Rollkragen
    const z = Math.sin(t * 8) * 0.05;
    abstehend(c, t, 1, -0.16); haar(c, -0.16);
    if (!nurRand) {
      for (const s of [-1, 1]) { c.beginPath(); c.arc(0.12 + s * 0.31, -0.1, 0.2, Math.PI * 1.08, Math.PI * 1.92); strich(c, 0.105, INK); shape(c, ell(0.12 + s * 0.56, 0.1, 0.14, 0.09), "rgba(255,90,80,.45)", null); }
      const p = c => { c.moveTo(-0.24, 0.24); c.quadraticCurveTo(0.12, 0.33, 0.5, 0.24); c.bezierCurveTo(0.5, 0.7, -0.24, 0.7, -0.24, 0.24); c.closePath(); }; shape(c, p, "#7a1f2b", null); inside(c, p, () => { shape(c, ell(0.13, 0.62, 0.22, 0.14), "#ff7a86", null); c.fillStyle = "#fff"; c.fillRect(-0.1, 0.2, 0.2, 0.17); c.fillRect(0.13, 0.2, 0.2, 0.17); }); shape(c, p, null, INK, 0.07); nase(c, 0.06);
    }
    for (const k of [-1, 1]) aermel(c, k, [[0.98, 1.0], [1.5, 0.95], [1.32, 0.35], [1.46, -0.24 + z * k]]);
    rumpf(c, 0.86);
    if (!nurRand) { const p = c => { c.moveTo(-0.76, 0.6); c.bezierCurveTo(-0.4, 0.72, 0.4, 0.72, 0.76, 0.6); c.bezierCurveTo(0.86, 0.66, 0.84, 0.86, 0.76, 0.92); c.lineTo(-0.76, 0.92); c.bezierCurveTo(-0.84, 0.86, -0.86, 0.66, -0.76, 0.6); c.closePath(); }; shape(c, p, lin(c, 0.6, 0.9, [[0, "#6fe0d6"], [1, "#1f9a9c"]]), INK, 0.075); inside(c, p, () => { for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(i * 0.105, 0.68); c.lineTo(i * 0.11, 1); strich(c, 0.035, "rgba(5,80,90,.55)"); } }); }
    kragen(c, 0.76, 0.24, 0.94); if (!nurRand) masche(c, 0.72, 1.15 - 0.08); return;
  }
  if (m === "sad") {                                                                  // Kragen hochgezogen, zwei große nasse Augen schauen drüber, Locken und Ärmel hängen
    for (const k of [-1, 1]) aermel(c, k, [[0.98, 0.8], [1.34, 0.86], [1.3, 1.1], [1.27 + wank * k, 1.42]], true);
    if (!nurRand) for (const s of [-1, 1]) {
      const x = 0.12 + s * 0.33; lieb(c, x, 0.05, 1.45, o.blink, 1.12); if (o.blink) continue;
      const lid = c => { c.moveTo(x - 0.32, -0.36); c.lineTo(x + 0.32, -0.36); c.lineTo(x + 0.32, s > 0 ? 0.0 : -0.2); c.lineTo(x - 0.32, s > 0 ? -0.2 : 0.0); c.closePath(); };
      inside(c, ell(x, 0.05, 0.27, 0.33), () => shape(c, lid, "#b98a54", INK, 0.07)); c.beginPath(); c.moveTo(x - s * 0.2, -0.36); c.quadraticCurveTo(x + s * 0.06, -0.37, x + s * 0.27, -0.21); strich(c, 0.11, "#12162e");
    }
    haengehaar(c, t); rumpf(c, 0.68, true); kragen(c, 0.36, 0.5, 0.95, 0.03, true, 0.04); if (nurRand) return;
    nase(c, 0.38); masche(c, 0.74, 1.04);
    const q = c => { c.moveTo(-0.24, 0.3); c.bezierCurveTo(0.04, 0.66, -0.02, 0.92, -0.24, 0.92); c.bezierCurveTo(-0.46, 0.92, -0.52, 0.66, -0.24, 0.3); c.closePath(); }; shape(c, q, lin(c, 0.3, 0.92, [[0, "#d8f1ff"], [1, "#6fc0f5"]]), INK, 0.07); shape(c, ell(-0.32, 0.7, 0.045, 0.08, 0.2), "#fff", null); return;
  }
  if (m === "angry") {                                                                // Brauen zusammen, Backen glühen, der rechte Ärmel zielt nach vorn, der linke hängt ruhig
    abstehend(c, t, 1.5, -0.1); haar(c, -0.1);
    if (!nurRand) for (const s of [-1, 1]) {
      const x = 0.13 + s * 0.35; lieb(c, x, 0.0, look, o.blink, 1.16);
      if (!o.blink) inside(c, ell(x, 0, 0.275, 0.336), () => shape(c, c => { c.moveTo(x - 0.34, -0.45); c.lineTo(x + 0.34, -0.45); c.lineTo(x + 0.34, s > 0 ? -0.27 : -0.02); c.lineTo(x - 0.34, s > 0 ? -0.02 : -0.27); c.closePath(); }, "#c08c52", INK, 0.06));
      c.beginPath(); c.moveTo(x - s * 0.27, -0.12); c.quadraticCurveTo(x, -0.24, x + s * 0.33, -0.42); strich(c, 0.17, "#12162e"); shape(c, ell(0.1 + s * 0.74, 0.3, 0.2, 0.1), "rgba(255,70,55,.6)", null);
    }
    aermel(c, -1, [[0.94, 0.84], [1.4, 0.76], [1.42, 1.0], [1.42, 1.16]]);
    rumpf(c, 0.66); kragen(c, 0.46, 0.32, 0.88); if (!nurRand) { nase(c, 0.37); masche(c, 0.6, 1.02); }
    aermel(c, 1, [[0.8, 0.92], [1.2, 1.02], [1.42, 0.62], [1.72, 0.22]]); return;
  }
  abstehend(c, t, 1, 0); haar(c);
  if (!nurRand) { for (const s of [-1, 1]) { lieb(c, 0.13 + s * 0.35, -0.02, look, o.blink, 1.2); shape(c, ell(0.1 + s * 0.74, 0.28, 0.15, 0.08), "rgba(255,90,80,.45)", null); } }
  for (const k of [-1, 1]) aermel(c, k, [[0.94, 0.82], [1.5, 0.76], [1.42, 1.0], [1.44 + wank * k, 1.2]]);
  rumpf(c, 0.66); kragen(c, 0.46, 0.32, 0.88); if (!nurRand) { nase(c, 0.37); masche(c, 0.74, 1.03); }
}
const stil = {
  back(c, ch, x, y, r, dir, lw, o) { nurRand = true; at(c, x, y, 0, r * dir, () => figur(c, o.mood || (o.effort ? "angry" : ""), { ...o, dir }), r); nurRand = false; },
  face: { eye: "slim", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) { at(c, x, y, 0, r * dir, () => figur(c, o.mood || (o.effort ? "angry" : ""), { ...o, dir, look: o.look ?? (dir > 0 ? 0 : Math.PI) }), r); },
};

// ---------- Super: Waschküche ----------
/** Strickpulli, hängend an zwei Klammern; s Größe */
function pulli(c, x, y, s, w = 0) {
  at(c, x, y, w, s, () => {
    const p = c => { c.moveTo(-34, 0); c.lineTo(34, 0); c.lineTo(62, 12); c.lineTo(108, 118); c.lineTo(76, 134); c.lineTo(50, 76); c.lineTo(52, 158); c.quadraticCurveTo(0, 168, -52, 158); c.lineTo(-50, 76); c.lineTo(-76, 134); c.lineTo(-108, 118); c.lineTo(-62, 12); c.closePath(); };
    shape(c, p, lin(c, 0, 165, [[0, "#ffd45c"], [0.6, "#eeae2a"], [1, "#c98518"]]), INK, 6 / Math.max(s, 0.6));
    inside(c, p, () => { zopf(c, 0, 26, 146, 17, 3); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 30, 30); c.lineTo(k * 32, 146); strich(c, 4, "rgba(140,82,6,.6)"); c.beginPath(); c.moveTo(k * 50, 70); c.lineTo(k * 60, 30); strich(c, 4, "rgba(140,82,6,.5)"); c.beginPath(); c.moveTo(k * 68, 122); c.lineTo(k * 104, 104); strich(c, 5, "rgba(140,82,6,.7)"); } c.fillStyle = "rgba(255,235,170,.75)"; c.fillRect(-60, 146, 120, 5); });
    shape(c, box(-27, -16, 54, 30, 10), "#ffe08a", INK, 5 / Math.max(s, 0.6)); for (const q of [-14, -2, 10]) { c.beginPath(); c.moveTo(q, -10); c.lineTo(q, 9); strich(c, 3.5, "rgba(140,82,6,.6)"); }
  });
}
const klammer = (c, x, y, f = "#ff6f8d", s = 1) => at(c, x, y, 0, s, () => { shape(c, box(-6, -14, 12, 32, 4), f, INK, 4); c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); strich(c, 3, INK); });
const leine = x => -150 + 62 * (1 - ((x - 640) / 900) ** 2);
const wolke = (c, x, y, r, a, f = "255,190,214") => { c.fillStyle = `rgba(${f},${a})`; c.beginPath(); for (const [u, v, q] of [[0, 0, 1], [-0.8, 0.25, 0.68], [0.82, 0.22, 0.72], [0.3, -0.55, 0.66], [-0.4, -0.45, 0.6]]) { c.moveTo(x + u * r + q * r, y + v * r); c.arc(x + u * r, y + v * r, q * r, 0, TAU); } c.fill(); };
function raum(c) {
  c.fillStyle = lin(c, -300, FT, [[0, "#0f5561"], [0.55, "#1b7c84"], [1, "#2f9a99"]]); c.fillRect(-40, -420, 1850, 750);
  c.strokeStyle = "rgba(8,60,72,.28)"; c.lineWidth = 3; for (let y = 90; y < FT; y += 60) { c.beginPath(); c.moveTo(-40, y); c.lineTo(1810, y); c.stroke(); } for (let x = -30; x < 1810; x += 60) { c.beginPath(); c.moveTo(x, 90); c.lineTo(x, FT); c.stroke(); }
  c.fillStyle = "rgba(150,235,220,.13)"; const r = rng(5); for (let i = 0; i < 34; i++) c.fillRect(-28 + Math.floor(r(0, 30)) * 60, 92 + Math.floor(r(0, 4)) * 60, 56, 56);
  c.fillStyle = "#f0b93a"; c.fillRect(-40, 72, 1850, 18); c.fillStyle = "rgba(120,60,0,.35)"; c.fillRect(-40, 84, 1850, 6); c.beginPath(); c.moveTo(-40, 72); c.lineTo(1810, 72); c.moveTo(-40, 90); c.lineTo(1810, 90); strich(c, 4, INK);
  // Kellerfenster mit Abendlicht
  shape(c, box(1410, -150, 270, 170, 14), "#fff1cf", INK, 6); shape(c, box(1426, -134, 238, 138, 6), lin(c, -134, 4, [[0, "#ff9f6b"], [1, "#ffdf8c"]]), INK, 4);
  inside(c, box(1426, -134, 238, 138, 6), () => { shape(c, ell(1580, -30, 34), "#fff6cd", null); for (let x = 1430; x < 1670; x += 17) shape(c, poly([[x, 6], [x + 5, -24 - (x * 7 % 22)], [x + 12, 6]]), "#3f8a52", null); }); c.beginPath(); c.moveTo(1545, -134); c.lineTo(1545, 4); strich(c, 12, INK); strich(c, 6, "#fff1cf");
  // Wäschekorb rechts
  shape(c, c => { c.moveTo(1440, 226); c.bezierCurveTo(1450, 160, 1500, 190, 1520, 168); c.bezierCurveTo(1560, 130, 1590, 186, 1624, 172); c.bezierCurveTo(1660, 176, 1662, 206, 1666, 228); c.closePath(); }, "#ff8fa8", INK, 5); shape(c, c => { c.moveTo(1540, 228); c.bezierCurveTo(1548, 176, 1606, 176, 1626, 228); c.closePath(); }, "#fff", INK, 5);
  shape(c, c => { c.moveTo(1420, 222); c.lineTo(1684, 222); c.lineTo(1656, 334); c.quadraticCurveTo(1552, 346, 1448, 334); c.closePath(); }, lin(c, 222, 340, [[0, "#f6c469"], [1, "#c47a2a"]]), INK, 6); shape(c, box(1408, 212, 288, 26, 12), "#ffda8f", INK, 5);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) shape(c, box(1464 + i * 31 - j * -2, 254 + j * 34, 17, 22, 7), "#8a4c14", null);
}
function maschine(c, t) {
  const x = 1096, y = 116, z = Math.sin(t * 34) * 2; c.save(); c.translate(z, 0);
  c.fillStyle = "rgba(0,20,40,.4)"; c.beginPath(); c.ellipse(x, 336, 205, 16, 0, 0, TAU); c.fill();
  shape(c, box(x - 180, -66, 360, 396, 26), linX(c, x - 180, x + 180, [[0, "#ffffff"], [0.7, "#e6eefb"], [1, "#a9b9da"]]), INK, 7);
  c.beginPath(); c.moveTo(x - 178, 8); c.lineTo(x + 178, 8); strich(c, 5, INK); shape(c, box(x - 156, -44, 104, 34, 8), "#cfdaf0", INK, 4.5);
  shape(c, ell(x + 6, -28, 21), "#ff5b6e", INK, 5); c.beginPath(); c.moveTo(x + 6, -28); c.lineTo(x + 18, -41); strich(c, 5, "#fff");
  shape(c, box(x + 52, -48, 106, 42, 8), "#3a0d1c", INK, 5); c.font = "800 34px Nunito"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = "#ff8a5c"; c.fillText("90°", x + 107, -15);
  shape(c, ell(x, y + 52, 134), "#c6d2ea", INK, 7); shape(c, ell(x, y + 52, 106), "#4a1638", INK, 6);
  inside(c, ell(x, y + 52, 103), () => {
    c.fillStyle = lin(c, y, y + 160, [[0, "#ff9ab8"], [1, "#e0457c"]]); c.beginPath(); c.moveTo(x - 120, y + 200); for (let q = -120; q <= 120; q += 10) c.lineTo(x + q, y + 26 + Math.sin(q * 0.05 + t * 6) * 11); c.lineTo(x + 120, y + 200); c.fill();
    at(c, x, y + 62, t * 5, 1, () => { at(c, 6, -58, 0.5, 0.62, () => shape(c, c => { c.moveTo(-20, -50); c.lineTo(18, -50); c.lineTo(20, 12); c.bezierCurveTo(60, 20, 66, 54, 40, 58); c.lineTo(-6, 54); c.quadraticCurveTo(-24, 40, -20, -50); }, "#5cc4ff", INK, 8)); at(c, -10, 18, 1.9, 0.34, () => { pulli(c, 0, -60, 1.1); }); });
    for (let i = 0; i < 9; i++) shape(c, ell(x - 84 + i * 21, y + 22 + Math.sin(i * 2.1 + t * 6) * 8, 13 + (i % 3) * 4), "#fff0f5", "#d9628c", 3);
  });
  c.beginPath(); c.arc(x, y + 52, 84, 3.5, 4.4); strich(c, 11, "rgba(255,255,255,.75)"); shape(c, box(x + 112, y + 30, 22, 46, 8), "#fff", INK, 5); c.restore();
}
const ziel = 1036, GR = 98, GX = 1400, GY = G - GR + 2;                                   // ziel: die Kleine; GX, GY, GR: ihre alte Größe (so groß wie Paul)
/** Bahn des Schaums: aus dem Ärmel hoch über das Feld, von schräg oben auf den Umriss */
const bogen = v => { const a = [486, 500], b = [690, 330], d = [1040, 250], e = [GX - 84, GY - 34], w = 1 - v; return [0, 1].map(i => w ** 3 * a[i] + 3 * w * w * v * b[i] + 3 * w * v * v * d[i] + v ** 3 * e[i]); };
/** Schaum aus Kugeln [x, y, r, kern]: außen rosa, innen weiß, weiche Kante statt schwarzer Kontur */
function schaum(c, l) {
  for (const [d, f, k] of [[4, "#d2427c", 1], [0, "#ff94b8", 1], [0, "#ffc6d9", 0.8], [0, "#ffffff", 0.5]]) { c.fillStyle = f; c.beginPath(); for (const [x, y, r, kern] of l) { const q = k === 1 ? r + d : r * k * (k < 0.6 ? kern : 1); if (q < 0.5) continue; const o = (1 - k) * r * 0.45; c.moveTo(x - o + q, y - o); c.arc(x - o, y - o, q, 0, TAU); } c.fill(); }
}
/** Der Strahl fächert auf: am Ärmel fingerdünn, am Ziel so breit wie der halbe Kopf */
const STRAHL = (() => {
  const z = rng(23), l = []; for (let i = 0; i < 40; i++) { const v = i / 39; l.push([v, z(-0.35, 0.35) * 62 * v ** 1.4, 7 + 44 * v ** 1.4 * z(0.55, 1.15), z(0.6, 1.3), z(0, 6)]); }
  for (let i = 0; i < 64; i++) { const v = z(0.1, 1), q = (i % 2 ? 1 : -1) * z(0.7, 1.25); l.push([v, q * (6 + 66 * v ** 1.5), (4 + 23 * v) * z(0.3, 1.15), z(0.3, 1.1), z(0, 6)]); } return l;
})();
/** Dampfschwade: unten dick, oben in einer Locke auslaufend */
const schwade = (c, x, y, s, t) => { for (const [q, a] of [[1, 0.28], [0.5, 0.4]]) { const m = [], n = []; for (let i = 0; i <= 24; i++) { const u = i / 24, X = x + Math.sin(u * 5.5 + t * 2 + x) * 26 * s * (0.25 + u), b = 24 * s * q * Math.sin(Math.PI * Math.min(1, 0.25 + u * 0.75)); m.push([X - b, y - u * 150 * s]); n.unshift([X + b, y - u * 150 * s]); } shape(c, poly([...m, ...n]), `rgba(255,240,246,${a})`, null); } };
/** Umriss in einem Zug: Kopf mit zwei Haarknoten */
const umriss = c => { const w = -0.921, v = -Math.PI - w, a = 0.298, b = 0.774; c.arc(0, 0, 1, w + a, v - a + TAU); c.arc(-0.76, -1, 0.42, v + Math.PI + b, v + 3 * Math.PI - b); c.arc(0, 0, 1, v + a, w - a); c.arc(0.76, -1, 0.42, w + Math.PI + b, w + 3 * Math.PI - b); c.closePath(); };
const superbild = {
  zeit: 1, arena: "tisch", chars: ["idee", "nala"],
  lage: t => { const u = (t % 2) - 1; return { p: [{ x: -900 }, { x: -1300 }], b: { x: ziel - 112 - u * 40, y: 606, r: 34, a: -t * 9, vx: 0, vy: 0 } }; },   // beide Köpfe zeichnet der Aufbau selbst
  hinten(c, s) {
    const t = s.t;
    c.save(); c.globalCompositeOperation = "color"; c.fillStyle = "#1f8f94"; c.fillRect(-60, FT, 1900, 420); c.restore();   // Fliesenboden statt Tischdecke
    glow(c, ziel - 10, 600, 250, "255,248,205", 0.95, 0.5);
    inside(c, c => c.rect(-60, -420, 1900, 424 + FT), () => {
      blit(c, layer("pulli-raum", -40, -420, 1810, FT + 20, raum)); glow(c, 1545, -60, 360, "255,190,110", 0.4);
      wolke(c, 916, 230, 56, 0.35); wolke(c, 1316, 200 - Math.sin(t) * 8, 66, 0.35); maschine(c, t); c.fillStyle = "rgba(18,96,108,.3)"; c.fillRect(-60, -420, 1900, 800);   // Kulisse zurücknehmen: der Blick gehört dem Feld
      for (const [x, y, r, a] of [[1322, 90, 36, 0.4], [1352, 0, 28, 0.3]]) wolke(c, x + Math.sin(t * 1.3 + x) * 8, y, r, a);
      // Wäscheleine: derselbe Pulli, jedes Mal kleiner, am Ende der eingelaufene Schuh
      c.beginPath(); for (let x = -60; x <= 1830; x += 30) c.lineTo(x, leine(x)); strich(c, 11, INK); strich(c, 5, "#fff1cf");
      [[190, 1.42], [492, 0.98], [676, 0.64], [806, 0.4]].forEach(([x, q], i) => { const y = leine(x) + 14, w = Math.sin(t * 1.6 + i) * 0.03; pulli(c, x, y + 8 * q, q, w); for (const k of [-1, 1]) klammer(c, x + k * 40 * q, y - 6, ["#ff6f8d", "#5cc4ff"][i % 2], 0.6 + q * 0.4); });
      K.drawWornShoe(c, undefined, 886, leine(886) + 34, 19, 1, "#22d3ee", 1.2 + Math.sin(t * 2) * 0.08, t); klammer(c, 886, leine(886) + 2, "#ff6f8d", 0.8);
    });
    // Podest, auf dem die Wäsche steht
    c.fillStyle = lin(c, 322, 342, [[0, "#2c7f86"], [1, "#6fcac6"]]); c.fillRect(-60, 326, 1900, 18); c.fillStyle = "#11474f"; c.fillRect(-60, 343, 1900, 22); c.beginPath(); c.moveTo(-60, 343); c.lineTo(1840, 343); c.moveTo(-60, 366); c.lineTo(1840, 366); strich(c, 4, INK);
    c.fillStyle = "#f0b93a"; for (let x = -60; x < 1840; x += 60) c.fillRect(x, 351, 32, 6);
    schatten(c, GX, 96, 0.2, G + 8);
  },
  vorn(c, s) {
    const t = s.t, u = (t % 2) - 1, x = ziel - u * 40, r = 45, y = G - r - 12, z = Math.sin(t * 6) * 5;
    // Strahl trifft auf, Dampf steigt auf
    for (const v of [0.4, 0.58, 0.76]) { const [X, Y] = bogen(v); schwade(c, X, Y - 18 - v * 26, 0.6 + v * 0.55, t); }
    schaum(c, STRAHL.map(([v, q, k, kern, f]) => { const p = bogen(v), n = bogen(Math.min(1, v + 0.01)), m = bogen(Math.max(0, v - 0.01)), l = Math.hypot(n[0] - m[0], n[1] - m[1]); return [p[0] - (n[1] - m[1]) / l * q, p[1] + (n[0] - m[0]) / l * q + Math.sin(t * 4 + f) * 3 * v, k, kern]; }).filter(([a, , k]) => a + k < GX + 6));
    // Schaumwolke am Umriss; aus ihr schießt die Kleine heraus
    schatten(c, x, 50, 0.34, G + 6);
    const kx = GX - 128, ky = G - 66, l = [[0, 0, 52, 1.2], [-46, 16, 38, 1], [40, 26, 34, 1], [-6, 34, 36, 1], [26, -36, 40, 1.1], [-32, -30, 32, 1], [-70, 36, 24, 0.9], [68, 44, 20, 0.8], [52, -78, 34, 1], [-14, -70, 22, 0.8]].map(([a, b, k, q], i) => [kx + a, ky + b + Math.sin(t * 4 + i) * 2, k, q]);
    for (let i = 0; i < 9; i++) l.push([x + 30 + i * 18, y + 4 + (i % 2 ? 9 : -9) * (0.4 + i * 0.1), 12 + i * 3, 1.1]);
    schaum(c, l); for (const [a, b, k] of [[-70, -78, 11], [-104, -30, 8], [86, -62, 9]]) schaum(c, [[kx + a, ky + b, k, 1]]);
    // So groß war sie eben noch: nur ein gestrichelter Umriss
    at(c, GX, GY, 0, GR, () => {
      shape(c, umriss, "rgba(8,70,92,.42)", null); c.lineCap = "round";
      for (const [w, f] of [[0.2, INK], [0.11, "#fff"]]) { c.setLineDash([0.26, 0.262]); c.beginPath(); umriss(c); strich(c, w, f); } c.setLineDash([]);
    });
    // Zwei Pfeile drücken den Umriss zusammen
    for (const w of [-Math.PI / 2, 0.08]) at(c, GX + Math.cos(w) * (GR + 66 - z), GY + Math.sin(w) * (GR + 66 - z), w, 1, () => shape(c, poly([[-52, 0], [0, -40], [0, -18], [42, -18], [42, 18], [0, 18], [0, 40]]), "#ffd23f", INK, 7));
    c.lineCap = "round"; for (const [d, a, q] of [[-40, 34, 58], [40, 40, 44]]) { c.beginPath(); c.moveTo(x + a, y + d); c.lineTo(x + a + q, y + d); strich(c, 16, INK); strich(c, 8, "#fff"); }
    K.drawHead(c, "nala", x, y, r, { dir: -1, mood: "angry", look: Math.PI, t });
    K.drawWornShoe(c, undefined, x - 4, G + 2, 18, -1, "#22d3ee", 0.08, t);
    // Paul zielt mit dem Ärmel; der Schuh steht frei unter dem Pulli
    const PR = 98, px = 300, py = G - 158; schatten(c, px, 110, 0.34, G + 8);
    K.drawWornShoe(c, undefined, px + 4, G - 8, 38, 1, "#ff6b1a", 0, t); K.drawHead(c, "idee", px, py, PR, { dir: 1, mood: "angry", look: -0.25, t });
    schaum(c, [[px + 176, py + 12, 11, 1], [px + 190, py + 2, 13, 1]]);
  },
};
export default { name: "Pulli-Paul", satz: "Steckt seit heute früh im Kragen fest und findet es dort ganz gemütlich.", char: { skin: "#c99a62", hair: "#1d2443", acc: "#f2b632" }, stil, superName: "Zu heiß gewaschen", superSatz: "Der Gegner läuft ein: vier Sekunden winzig, dafür doppelt so flink.", superFarbe: "#ffc93d", superbild };
