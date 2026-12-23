// Weichen-Willi: Lokführer mit Dampfbart. Super: Der Ball fährt als Lok über ein Gleis in der Luft, der Weichenhebel entscheidet wohin.
import * as K from "../kit.js";
const { INK, G, M, FT, W, TAU, at, box, ell, glow, inside, lin, linX, poly, shape, streu, strich } = K;
const L = 0.085, PI = Math.PI;                                                       // Kontur im Kopfmaß (Radius 1)
const GOLD = [[0, "#fff0a0"], [0.35, "#ffcf45"], [0.75, "#e79a1c"], [1, "#a85c10"]];
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };

// ---------- Kopf (Radius = 1, Mitte 0,0, Blick nach rechts) ----------
/** Wolke aus Kreisen, die zu einer Form verschmelzen; f: Farben hell, mittel, dunkel */
function wolke(c, q, f, lw = L, weiss = true, nur = false) {
  if (weiss) for (const [x, y, r] of q) { kreis(c, x, y, r + lw * 1.9); c.fillStyle = "#fff"; c.fill(); }
  if (nur) return;
  for (const [x, y, r] of q) { kreis(c, x, y, r + lw * 0.5); c.fillStyle = INK; c.fill(); }
  for (const [x, y, r] of q) { kreis(c, x, y, r - lw * 0.5); c.fillStyle = f[2]; c.fill(); }
  for (const [x, y, r] of q) { kreis(c, x - r * 0.05, y - r * 0.16, Math.max(0.001, r * 0.86 - lw * 0.5)); c.fillStyle = f[1]; c.fill(); }
  for (const [x, y, r] of q) { kreis(c, x - r * 0.12, y - r * 0.3, Math.max(0.001, r * 0.62 - lw * 0.5)); c.fillStyle = f[0]; c.fill(); }
}
const WEISS = ["#ffffff", "#e9f2ff", "#b9cfee"], RUSS = ["#8b90a8", "#636a86", "#3f4562"];
const herz = (x, y, r) => c => { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.25, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.9, y - r * 1.25, x + r * 1.7, y - r * 0.1, x, y + r); c.closePath(); };
const tropfen = (x, y, r) => c => { c.moveTo(x, y - r * 1.7); c.bezierCurveTo(x + r * 0.4, y - r * 0.8, x + r, y - r * 0.3, x + r, y + r * 0.1); c.arc(x, y + r * 0.1, r, 0, PI); c.bezierCurveTo(x - r, y - r * 0.3, x - r * 0.4, y - r * 0.8, x, y - r * 1.7); c.closePath(); };
const HALB = {
  "": [[0.17, 0.51, 0.17], [0.46, 0.6, 0.25], [0.88, 0.62, 0.32], [1.28, 0.44, 0.29], [1.52, 0.12, 0.22], [1.44, -0.14, 0.14]],
  happy: [[0.16, 0.42, 0.14], [0.42, 0.42, 0.2], [0.8, 0.34, 0.29], [1.17, 0.1, 0.29], [1.41, -0.2, 0.22], [1.35, -0.46, 0.13]],
  angry: [[0.17, 0.5, 0.15], [0.42, 0.52, 0.19], [0.76, 0.52, 0.25], [1.14, 0.52, 0.32], [1.5, 0.34, 0.24], [1.54, 0.68, 0.23]],
};
function bart(c, m, t, rand) {
  if (m === "sad") {                                                                 // Kondenswasser: zwei dünne nasse Strähnen
    const p = s => c => { c.moveTo(0, 0.42); c.bezierCurveTo(s * 0.4, 0.34, s * 0.88, 0.46, s * 0.95, 0.88); c.bezierCurveTo(s * 0.98, 1.06, s * 1.02, 1.2, s * 1.14, 1.32); c.bezierCurveTo(s * 0.86, 1.32, s * 0.7, 1.18, s * 0.66, 0.94); c.bezierCurveTo(s * 0.6, 0.72, s * 0.3, 0.64, 0, 0.6); c.closePath(); };
    if (rand) { for (const s of [-1, 1]) { c.beginPath(); p(s)(c); strich(c, L * 2.8, "#fff"); } return; }
    for (const s of [-1, 1]) { shape(c, p(s), lin(c, 0.2, 1.2, [[0, "#f2f8ff"], [0.5, "#bfe0f6"], [1, "#62b4e6"]]), INK, L * 0.85); c.beginPath(); c.moveTo(s * 0.24, 0.51); c.quadraticCurveTo(s * 0.74, 0.55, s * 0.82, 1.04); strich(c, 0.045, "#7cb4dc"); }
    for (const [x, y, r] of [[-1.2, 1.56, 0.1], [1.2, 1.54, 0.1]]) { c.beginPath(); tropfen(x, y, r)(c); strich(c, L * 2.4, "#fff"); shape(c, tropfen(x, y, r), "#6cc3f0", INK, L * 0.7); }
    return;
  }
  const w = m === "angry" ? 0.03 : 0.025, q = [];
  for (const s of [-1, 1]) HALB[m].forEach(([x, y, r], i) => q.push([s * x + (m === "angry" ? s * Math.sin(t * 9 + i) * w : 0), y + Math.sin(t * 3 + i * 1.3 + s) * w, r * (1 + Math.sin(t * 2.4 + i * 2) * 0.03)]));
  if (m === "angry") for (const s of [-1, 1]) for (const [y, a, b] of [[0.1, 1.0, 1.9], [0.51, 1.5, 2.04], [0.92, 1.0, 1.9]]) { const p = poly([[s * a, y - 0.13], [s * b, y - 0.03], [s * a, y + 0.13]]); if (rand) { c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); } else shape(c, p, RUSS[1], INK, L * 0.8); }
  wolke(c, q, m === "angry" ? RUSS : WEISS, L, !!rand, rand); if (rand) return;
  const kr = m === "angry" ? "#2f3550" : "#8facd6";                                   // Kringel im Dampf
  for (const s of [-1, 1]) {
    const k = HALB[m]; for (const [i, a] of [[1, 0.9], [2, 0.6], [3, 0.3]]) { const [x, y, r] = k[i]; c.beginPath(); if (s > 0) c.arc(x, y, r * 0.56, a, a + 2.1); else c.arc(-x, y, r * 0.56, PI - a - 2.1, PI - a); strich(c, 0.05, kr); }
    c.beginPath(); c.moveTo(s * 0.05, 0.55); c.quadraticCurveTo(s * 0.1, 0.64, s * 0.22, 0.67); strich(c, 0.05, kr);
  }
  if (m === "happy") for (const [x, y, r] of [[-1.5, -0.86, 0.19], [1.5, -0.84, 0.2], [-1.2, -1.34, 0.13], [1.18, -1.36, 0.13]]) { const p = herz(x, y + Math.sin(t * 3 + x) * 0.05, r); c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); shape(c, p, lin(c, y - r, y + r, [[0, "#ffffff"], [1, "#ffb9cb"]]), INK, L * 0.8); }
  if (!m) for (const [x, y, r] of [[1.36, -0.68, 0.1], [-1.4, -0.66, 0.09]]) { wolke(c, [[x, y + Math.sin(t * 2 + x) * 0.04, r]], WEISS, L * 0.8); }
}
const KAPPE = c => { c.moveTo(-0.95, -0.36); c.bezierCurveTo(-1.02, -0.52, -1.3, -0.66, -1.24, -0.88); c.bezierCurveTo(-1.12, -1.2, -0.5, -1.34, 0.02, -1.34); c.bezierCurveTo(0.56, -1.34, 1.16, -1.2, 1.26, -0.88); c.bezierCurveTo(1.3, -0.66, 1.04, -0.52, 0.97, -0.36); c.quadraticCurveTo(0.04, -0.62, -0.95, -0.36); c.closePath(); };
const BAND = c => { c.moveTo(-0.97, -0.34); c.quadraticCurveTo(0.04, -0.6, 0.99, -0.34); c.lineTo(0.985, -0.6); c.quadraticCurveTo(0.04, -0.9, -0.965, -0.6); c.closePath(); };
const SCHIRM = c => { c.moveTo(-0.7, -0.42); c.quadraticCurveTo(0.12, -0.58, 0.94, -0.4); c.bezierCurveTo(1.16, -0.2, 0.7, -0.08, 0.16, -0.1); c.bezierCurveTo(-0.42, -0.1, -0.86, -0.2, -0.7, -0.42); c.closePath(); };
const GLOCKE = c => { c.moveTo(-0.07, 0.02); c.bezierCurveTo(-0.26, 0.06, -0.2, 0.3, -0.33, 0.42); c.quadraticCurveTo(0, 0.52, 0.33, 0.42); c.bezierCurveTo(0.2, 0.3, 0.26, 0.06, 0.07, 0.02); c.closePath(); };
function glocke(c, m, t, weiss) {
  const rot = m === "happy" ? Math.sin(t * 9 + 0.9) * 0.6 : m === "sad" ? 0.12 : m === "angry" ? -0.3 : Math.sin(t * 2) * 0.05;
  at(c, 0.02, -1.82, 0, 1, () => {
    const buegel = c => { c.moveTo(-0.26, 0.56); c.lineTo(-0.26, 0.14); c.quadraticCurveTo(-0.24, -0.06, 0, -0.06); c.quadraticCurveTo(0.24, -0.06, 0.26, 0.14); c.lineTo(0.26, 0.56); };
    if (weiss) { c.beginPath(); buegel(c); strich(c, 0.09 + L * 3, "#fff"); at(c, 0, 0, rot, 1, () => { c.beginPath(); GLOCKE(c); strich(c, L * 2.8, "#fff"); }); return; }
    c.beginPath(); buegel(c); strich(c, 0.09 + L * 1.3, INK); strich(c, 0.075, "#d2dcec");
    at(c, 0, 0, rot, 1, () => {
      shape(c, ell(0, 0.47, 0.095), "#b86a14", INK, L * 0.7); shape(c, GLOCKE, linX(c, -0.33, 0.33, [[0, "#d4851a"], [0.3, "#fff2a8"], [0.55, "#ffcf45"], [1, "#b9690f"]]), INK, L * 0.85);
      c.beginPath(); c.moveTo(-0.24, 0.33); c.quadraticCurveTo(0, 0.41, 0.24, 0.33); strich(c, 0.04, "#a85c10");
    });
    if (m === "happy") for (const s of [-1, 1]) { c.beginPath(); c.arc(0, 0.25, 0.54, s > 0 ? -0.35 : PI - 0.35, s > 0 ? 0.35 : PI + 0.35); strich(c, 0.13, "#fff"); strich(c, 0.065, "#e79a1c"); }
  });
}
function muetze(c, m, t) {
  shape(c, KAPPE, lin(c, -1.34, -0.4, [[0, "#4c7ae0"], [0.4, "#2b50b4"], [1, "#182c74"]]), INK, L);
  inside(c, KAPPE, () => {
    c.beginPath(); c.moveTo(-1.02, -0.92); c.bezierCurveTo(-0.8, -1.14, -0.4, -1.21, -0.1, -1.22); strich(c, 0.1, "#8db1ff");
    c.beginPath(); c.moveTo(1.2, -0.86); c.quadraticCurveTo(1.02, -0.66, 0.92, -0.62); c.moveTo(-1.18, -0.82); c.quadraticCurveTo(-1.04, -0.68, -0.94, -0.62); strich(c, 0.05, "#101f58");
  });
  shape(c, BAND, lin(c, -0.86, -0.36, [[0, "#ff6256"], [1, "#c81f35"]]), INK, L * 0.85);
  // Flügelrad
  at(c, 0.13, -0.68, 0, 1, () => {
    for (const s of [-1, 1]) { const f = c => { c.moveTo(s * 0.1, 0.08); c.lineTo(s * 0.16, -0.12); c.quadraticCurveTo(s * 0.4, -0.16, s * 0.58, -0.06); c.quadraticCurveTo(s * 0.5, 0.0, s * 0.47, 0.02); c.quadraticCurveTo(s * 0.42, 0.08, s * 0.36, 0.08); c.quadraticCurveTo(s * 0.28, 0.14, s * 0.1, 0.12); c.closePath(); }; shape(c, f, lin(c, -0.15, 0.13, GOLD), INK, 0.055); }
    shape(c, ell(0, 0, 0.21), lin(c, -0.2, 0.2, GOLD), INK, 0.065); shape(c, ell(0, 0, 0.115), "#c81f35", INK, 0.04);
    c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * PI / 3 + 0.26; c.moveTo(Math.cos(a) * 0.12, Math.sin(a) * 0.12); c.lineTo(-Math.cos(a) * 0.12, -Math.sin(a) * 0.12); } strich(c, 0.04, "#ffe079");
  });
  shape(c, SCHIRM, lin(c, -0.5, -0.1, [[0, "#3a4675"], [0.5, "#1c2650"], [1, "#0f1737"]]), INK, L * 0.9);
  inside(c, SCHIRM, () => { c.beginPath(); c.moveTo(-0.5, -0.33); c.quadraticCurveTo(-0.1, -0.42, 0.24, -0.42); strich(c, 0.075, "#a9bcf2"); });
}
function auge(c, x, y, r, m, look, zu) {
  if (m === "happy" || zu) { c.beginPath(); c.moveTo(x - r * 0.92, y + r * (zu ? 0 : 0.42)); c.quadraticCurveTo(x, y + r * (zu ? 0.4 : -0.95), x + r * 0.92, y + r * (zu ? 0 : 0.42)); strich(c, 0.105, INK); return; }
  const e = ell(x, y, r * 0.86, r), px = x + Math.cos(look) * r * 0.24, py = y + Math.sin(look) * r * 0.26 + (m === "sad" ? r * 0.12 : 0), pr = r * (m === "angry" ? 0.46 : 0.64);
  shape(c, e, "#fff", INK, 0.06);
  inside(c, e, () => { shape(c, ell(px, py, pr), lin(c, py - pr, py + pr, [[0, "#123a8c"], [1, "#45b1f2"]]), INK, 0.04); shape(c, ell(px, py, pr * 0.52), INK, null); shape(c, ell(px - pr * 0.3, py - pr * 0.38, pr * 0.33), "#fff", null); shape(c, ell(px + pr * 0.36, py + pr * 0.4, pr * 0.16), "#fff", null); });
  shape(c, e, null, INK, 0.06);
}
function figur(c, m, o) {
  const t = o.t || 0, look = o.look ?? 0, haut = m === "angry" ? ["#ff9b7c", "#ef5f49", "#b9333a"] : m === "sad" ? ["#fbe3dc", "#eebdb0", "#c98f8d"] : ["#ffe0c8", "#ffb79a", "#e98474"];
  const mv = m === "angry" ? [0.0, 0.03, 0.02] : m === "sad" ? [-0.06, 0.05, -0.1] : m === "happy" ? [0.04, -0.1, 0.07] : [0, 0, 0];
  const kappe = fn => at(c, mv[0], mv[1] - 0.17, mv[2], 0.96, fn);
  const ohr = s => ell(s * 1.0, 0.14, 0.17, 0.22);
  // weißer Rand unter allem
  for (const p of [ell(0, 0, 1), ohr(-1), ohr(1)]) { c.beginPath(); p(c); strich(c, L * 2.8, "#fff"); }
  bart(c, m, t, true);
  kappe(() => { c.beginPath(); KAPPE(c); strich(c, L * 2.8, "#fff"); glocke(c, m, t, true); });
  for (const s of [-1, 1]) { shape(c, ohr(s), haut[1], INK, L); shape(c, ell(s * 1.03, 0.14, 0.07, 0.11), haut[2], null); }
  const g = c.createRadialGradient(-0.3, -0.2, 0.1, 0, 0, 1.05); g.addColorStop(0, haut[0]); g.addColorStop(0.62, haut[1]); g.addColorStop(1, haut[2]);
  shape(c, ell(0, 0, 1 - L / 2), g, INK, L);
  inside(c, ell(0, 0, 0.92), () => {
    c.fillStyle = "rgba(120,30,60,.28)"; c.beginPath(); c.ellipse(0.12, -0.56 + mv[1], 1.1, 0.36, 0, 0, TAU); c.fill();
    c.globalAlpha *= 0.55; for (const x of [-0.5, 0.74]) shape(c, ell(x, 0.3, 0.19, 0.13), m === "sad" ? "#d98a96" : "#ff5f6e", null);
  });
  // Mund unter dem Bart
  if (m === "happy") { const p = c => { c.moveTo(-0.34, 0.5); c.quadraticCurveTo(0.13, 0.6, 0.6, 0.5); c.bezierCurveTo(0.6, 1.02, -0.32, 1.02, -0.34, 0.5); c.closePath(); }; shape(c, p, "#6d1428", INK, 0.07); inside(c, p, () => { shape(c, ell(0.13, 0.9, 0.26, 0.15), "#ff7d8c", null); shape(c, box(-0.4, 0.46, 1.1, 0.2, 0), "#fff", null); }); }
  else if (m === "angry") { const p = box(-0.18, 0.64, 0.62, 0.25, 0.1); shape(c, p, "#fff", INK, 0.07); c.beginPath(); for (const x of [-0.04, 0.12, 0.28]) { c.moveTo(x, 0.65); c.lineTo(x, 0.88); } c.moveTo(-0.16, 0.765); c.lineTo(0.42, 0.765); strich(c, 0.04, INK); }
  else if (m === "sad") { c.beginPath(); c.moveTo(-0.1, 0.84); c.quadraticCurveTo(0.12, 0.68, 0.34, 0.84); strich(c, 0.085, INK); }
  else { c.beginPath(); c.moveTo(-0.08, 0.76); c.quadraticCurveTo(0.14, 0.91, 0.36, 0.74); strich(c, 0.085, INK); }
  // Augen und weiße Brauen
  const ey = m === "sad" ? 0.06 : m === "happy" ? -0.08 : -0.03; for (const s of [-1, 1]) auge(c, 0.13 + s * 0.33, ey, 0.27, m, look, o.blink);
  if (m === "sad") { shape(c, tropfen(0.72, 0.36, 0.09), "#6cc3f0", INK, 0.05); }
  bart(c, m, t);
  // Knollennase
  shape(c, ell(0.15, m === "happy" ? 0.29 : 0.36, 0.2, 0.165), lin(c, 0.18, 0.54, [[0, m === "angry" ? "#ff9d86" : "#ffab98"], [1, m === "sad" ? "#d9849a" : "#e85a5c"]]), INK, L * 0.85); shape(c, ell(0.08, m === "happy" ? 0.22 : 0.29, 0.06, 0.04, -0.4), "rgba(255,255,255,.85)", null);
  kappe(() => { glocke(c, m, t); muetze(c, m, t); });
  for (const s of [-1, 1]) at(c, 0.13 + s * 0.32, m === "angry" ? -0.22 : -0.27, s * (m === "angry" ? -0.42 : 0.42), 1, () => { if (m === "happy" || !m) return; shape(c, c => { c.moveTo(-0.23, 0.05); c.quadraticCurveTo(-0.2, -0.1, 0, -0.1); c.quadraticCurveTo(0.2, -0.1, 0.23, 0.05); c.quadraticCurveTo(0, 0.0, -0.23, 0.05); c.closePath(); }, m === "angry" ? "#596080" : "#e9f2ff", INK, 0.06); });
}
let deck = 1;
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                              // eigene Silhouette statt der runden Grundform
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; const q = { ...o, look: o.look === undefined ? 0 : dir > 0 ? o.look : PI - o.look }; at(c, x, y, 0, r * dir, () => figur(c, P.mood, q), r); }, mouth() {} },
};

// ---------- Super: Luftgleis ----------
// Die Weiche ist gerade umgelegt: Türkis (zu Willis eigenem Tor) ist verbunden und leuchtet, Orange hat eine Lücke und ist blass.
const TUERKIS = ["#7df3ff", "#12bcdc", "#077493"], ORANGE = ["#ffc07a", "#ff8a24", "#c04c06"], BLASS = ["#ffe6c8", "#f7c594", "#dc9d6b"], ROT = ["#ff9384", "#f0303f", "#a30f2c"];
const STAMM = [[400, 652], [486, 646], [590, 604], [700, 520], [820, 420], [930, 346], [1010, 306]];
const HEIM = [...STAMM, [1110, 236], [1196, 140], [1206, 22], [1120, -72], [960, -110], [760, -112], [560, -84], [390, -6], [276, 116], [214, 262], [180, 400], [138, 500], [84, 566], [20, 610]];
const TOR = [[1080, 296], [1160, 292], [1280, 322], [1400, 396], [1500, 486], [1572, 560], [1650, 650], [1700, 710]];
/** Glatte Kurve durch die Punkte, gleichmäßig abgetastet: { x, y, a: Neigung, n: Normale, b: Breite } */
function kurve(p, breite = () => 1, schritt = 6) {
  const roh = [], aus = []; let rest = 0;
  for (let i = 1; i < p.length - 2; i++) for (let k = 0; k < 40; k++) { const u = k / 40, f = j => { const [a, b, c, d] = [p[i - 1][j], p[i][j], p[i + 1][j], p[i + 2][j]]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); }; roh.push([f(0), f(1)]); }
  for (let i = 0; i < roh.length - 1; i++) {
    const [a, b] = [roh[i], roh[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), w = Math.atan2(dy, dx);
    for (; rest <= len; rest += schritt) aus.push({ x: a[0] + dx * rest / len, y: a[1] + dy * rest / len, a: w, n: [-Math.sin(w), Math.cos(w)] });
    rest -= len;
  }
  aus.forEach((q, i) => { q.b = breite(i / aus.length); }); return aus;
}
const ab = (k, x) => k.findIndex(p => p.x >= x);
const SPUR = 27;
/** Ein Stück Gleis: Schwellen, dann zwei Schienen; blass = außer Betrieb */
function gleis(c, k, f, blass, abstand = 8, von = 3) {
  const ink = blass ? "#8d6a5c" : INK;
  const band = (u, h, dy = 0) => { const li = [], re = []; for (const p of k) { const a = SPUR * p.b * u; li.push([p.x + p.n[0] * (a - h * p.b), p.y + p.n[1] * (a - h * p.b) + dy]); re.unshift([p.x + p.n[0] * (a + h * p.b), p.y + p.n[1] * (a + h * p.b) + dy]); } return poly([...li, ...re]); };   // Schiene, die mitwächst
  for (let i = von; i < k.length; i += Math.round(abstand * k[i].b)) { const p = k[i]; at(c, p.x, p.y, p.a, p.b, () => shape(c, box(-12, -46, 24, 92, 5), linX(c, -12, 12, [[0, f[0]], [0.3, f[1]], [0.72, f[1]], [0.74, f[2]], [1, f[2]]]), ink, blass ? 5 : 8)); }
  for (const u of [-1, 1]) for (const [h, f, dy] of [[blass ? 7 : 9, ink, 0], [4.5, blass ? "#d8d3da" : "#a9b8d6", 0], [2, blass ? "#f7f2f2" : "#fff", -1.5]]) shape(c, band(u, h, dy), f, null);
}
function schein(c, k, f) { for (const [w, a] of [[150, 0.16], [122, 0.24]]) { c.beginPath(); k.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p.x, p.y)); strich(c, w, `rgba(${f},${a})`); } }
/** Laufende Winkel auf dem freigeschalteten Gleis */
function winkel(c, k, t, stellen) { for (const u of stellen) { const p = k[Math.min(k.length - 1, Math.floor(u * k.length + (t * 12) % 6))]; at(c, p.x, p.y, p.a, p.b, () => { const z = c => { c.moveTo(-14, -20); c.lineTo(8, 0); c.lineTo(-14, 20); }; c.beginPath(); z(c); strich(c, 25, INK); c.beginPath(); z(c); strich(c, 12, "#fff36b"); }); } }
const rad = (c, x, y, r, t) => { shape(c, ell(x, y, r), "#e8323f", INK, 7); shape(c, ell(x, y, r * 0.55), "#ffd9d2", INK, 4); c.beginPath(); const a = t * 9; c.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); c.lineTo(x - Math.cos(a) * r * 0.55, y - Math.sin(a) * r * 0.55); strich(c, 5, "#c81f35"); };
/** Ball als Kessel einer Lokomotive; 0,0 = auf dem Gleis, fährt nach rechts */
function lok(c, t) {
  shape(c, box(-118, -150, 58, 112, 6), linX(c, -118, -60, [[0, "#1c3486"], [1, "#3f6ddb"]]), INK, 7); shape(c, box(-106, -132, 32, 40, 5), "#ffe9a0", INK, 6);                       // Führerhaus
  shape(c, c => { c.moveTo(-136, -146); c.quadraticCurveTo(-92, -178, -44, -146); c.lineTo(-46, -134); c.lineTo(-134, -134); c.closePath(); }, "#e8323f", INK, 7);
  shape(c, poly([[24, -160], [26, -200], [58, -200], [62, -146]]), "#2b3560", INK, 7); shape(c, poly([[6, -232], [78, -232], [62, -198], [22, -198]]), "#e8323f", INK, 7); shape(c, box(0, -244, 84, 16, 6), "#ffcf45", INK, 6);
  shape(c, box(-126, -44, 220, 24, 8), lin(c, -44, -20, [[0, "#ff6256"], [1, "#b81d2e"]]), INK, 7);
  shape(c, poly([[84, -46], [142, 4], [80, 4]]), "#ffcf45", INK, 7); c.beginPath(); c.moveTo(92, -30); c.lineTo(118, -8); strich(c, 6, "#fff2a8");           // Kuhfänger
  K.drawBall(c, "klassik", 16, -102, 70, 0.25, 1, null, { t });
  for (const [x, r] of [[-86, 26], [-18, 26], [50, 22]]) rad(c, x, -26 + 26 - r, r, t);
  c.beginPath(); c.moveTo(-86, -18); c.lineTo(-18, -18); strich(c, 15, INK); strich(c, 7, "#ffcf45");
}
/** Eigener kleiner Anhänger mit Huhn und Koffer */
function anhaenger(c, t) {
  c.beginPath(); c.moveTo(50, -26); c.lineTo(100, -28); strich(c, 14, INK); strich(c, 5, "#dbe5f7");
  shape(c, box(14, -84, 34, 34, 5), "#c98a4a", INK, 5); c.beginPath(); c.arc(31, -86, 9, PI, TAU); strich(c, 5, INK); c.beginPath(); c.moveTo(16, -66); c.lineTo(46, -66); strich(c, 4, "#8a5526");
  at(c, -16, -80, 0.1, 0.98, () => huhn(c, 0, 0, t));
  shape(c, poly([[-58, -62], [60, -62], [52, -20], [-50, -20]]), lin(c, -62, -20, [[0, "#4c7ae0"], [1, "#1f3a94"]]), INK, 7); c.beginPath(); c.moveTo(-50, -48); c.lineTo(50, -48); strich(c, 6, "#8db1ff");
  rad(c, -30, -16, 17, t); rad(c, 30, -16, 17, t);
}
const HAENGT = [[0.17, 0.42, 0.18], [0.48, 0.42, 0.27], [0.86, 0.62, 0.3], [1.08, 0.98, 0.25], [1.16, 1.34, 0.19], [1.12, 1.64, 0.12]];
/** Dampf über dem Schornstein: Willis Bart, der jetzt hängt */
function dampfbart(c, kx, ky, t) {
  const X = kx + 6, Y = ky - 124, R = 98, q = []; for (const s of [-1, 1]) HAENGT.forEach(([x, y, r], i) => q.push([X + s * x * R, Y + y * R + Math.sin(t * 3 + i + s) * 2, r * R]));
  wolke(c, [[kx, ky - 12, 16], [kx + 3, ky - 40, 21]], WEISS, 7, false); wolke(c, q, WEISS, 8, false);
  for (const s of [-1, 1]) for (const [i, a] of [[1, 0.7], [2, 0.2], [3, -0.1]]) { const [x, y, r] = HAENGT[i]; c.beginPath(); c.arc(X + s * x * R, Y + y * R, r * 48, s > 0 ? a : PI - a - 2.1, s > 0 ? a + 2.1 : PI - a); strich(c, 5, "#8facd6"); }
}
function tanne(c, x, y, h, a, b) { for (const [k, w] of [[0, 0.5], [0.28, 0.4], [0.54, 0.28]]) { shape(c, poly([[x - h * w * 0.62, y - h * k], [x, y - h * (k + 0.46)], [x + h * w * 0.62, y - h * k]]), a, null); shape(c, poly([[x + h * 0.02, y - h * k], [x, y - h * (k + 0.46)], [x + h * w * 0.62, y - h * k]]), b, null); } }
/** Morgen im Tal: Berge, Viadukt, Wald */
function tal(c, t) {
  c.fillStyle = lin(c, -280, FT, [[0, "#a9dcfa"], [0.45, "#d8f1fb"], [0.8, "#fff3da"], [1, "#ffe6bd"]]); c.fillRect(-500, -600, W + 1000, FT + 600);
  glow(c, 1640, 100, 480, "255,240,170", 0.9); shape(c, ell(1650, 60, 52), "#fff6c8", null);
  for (const [x, y, g, v] of [[250, -140, 1, 9], [1330, -170, 0.8, 6], [60, 40, 0.7, 5]]) { const p = c => { for (const [a, b, r] of [[-90, 8, 34], [-40, -14, 48], [24, -22, 56], [84, 2, 40]]) { c.moveTo(x + t * v + (a + r) * g, y + b * g); c.arc(x + t * v + a * g, y + b * g, r * g, 0, TAU); } }; shape(c, p, "rgba(255,255,255,.75)", null); }
  const berg = (p, f, s, sp) => { shape(c, poly(p), f, null); inside(c, poly(p), () => { for (const [x, y, w] of sp) { shape(c, poly([[x, y], [x + w * 1.6, y + w * 2], [x + w * 0.3, y + w * 2]]), s, null); shape(c, poly([[x, y - 4], [x + w * 0.62, y + w * 0.7], [x + w * 0.24, y + w * 0.52], [x, y + w * 0.82], [x - w * 0.24, y + w * 0.5], [x - w * 0.62, y + w * 0.7]]), "#fdfeff", null); } }); };
  berg([[-100, 340], [130, 90], [260, 200], [430, 40], [640, 250], [800, 150], [980, 290], [1180, 120], [1330, 240], [1520, 110], [1880, 340]], "#b9d2ec", "rgba(110,150,205,.35)", [[130, 90, 90], [430, 40, 110], [800, 150, 70], [1180, 120, 90], [1520, 110, 90]]);
  shape(c, c => { c.moveTo(-100, 340); c.lineTo(-100, 236); c.bezierCurveTo(200, 170, 420, 300, 700, 262); c.bezierCurveTo(960, 230, 1250, 300, 1860, 220); c.lineTo(1860, 340); c.closePath(); }, "#7fbf8a", null);
  shape(c, c => { c.moveTo(-100, 340); c.lineTo(-100, 292); c.bezierCurveTo(300, 262, 560, 330, 900, 306); c.bezierCurveTo(1200, 286, 1500, 318, 1860, 280); c.lineTo(1860, 340); c.closePath(); }, "#4f9f68", null);
  for (let i = 0; i < 30; i++) { const [a, b] = streu(i + 1), x = -20 + a * (W + 40); tanne(c, x, 338, 60 + b * 66, i % 2 ? "#2f7f5c" : "#3b9166", "#246650"); }
  shape(c, box(-100, 322, W + 200, 12, 0), "#2f7f5c", null);
}
/** Huhn schaut verdutzt aus dem Führerhaus zurück */
function huhn(c, x, y, t) {
  at(c, x, y + Math.sin(t * 5) * 2, 0.04, 1, () => {
    shape(c, c => { c.moveTo(-12, -34); c.bezierCurveTo(-26, -58, -8, -62, -4, -46); c.bezierCurveTo(0, -66, 20, -58, 12, -34); c.closePath(); }, "#ff4f5e", INK, 4.5);
    shape(c, c => { c.moveTo(-18, 26); c.quadraticCurveTo(-14, 16, -20, 10); c.bezierCurveTo(-34, -2, -32, -40, 0, -40); c.bezierCurveTo(34, -40, 32, 0, 24, 8); c.quadraticCurveTo(26, 18, 34, 24); c.quadraticCurveTo(8, 34, -18, 26); c.closePath(); }, lin(c, -40, 28, [[0, "#ffffff"], [0.6, "#fbf6fa"], [1, "#dccbdc"]]), INK, 4.5);
    shape(c, ell(-15, 9, 5, 8), "#ff4f5e", INK, 3.5); shape(c, poly([[-19, -13], [-46, -4], [-17, 4]]), "#ffb52e", INK, 4.5);
    for (const [a, r] of [[-14, 8.5], [8, 10.5]]) { shape(c, ell(a, -19, r), "#fff", INK, 3); shape(c, ell(a - 2, -18, 3.4), INK, null); }
  });
}
/** Prellbock an Willis Schuh: Hier fängt das Gleis an */
function prellbock(c, p) {
  at(c, p.x, p.y, p.a, 1, () => {
    for (const y of [-30, 30]) shape(c, poly([[-4, y - 8], [44, y - 5], [44, y + 7], [-4, y + 8]]), "#46557f", INK, 6);
    const b = box(-26, -62, 30, 124, 7); shape(c, b, "#fff", INK, 8); inside(c, b, () => { for (let k = -3; k < 4; k++) shape(c, poly([[-34, k * 40], [12, k * 40 - 22], [12, k * 40 - 2], [-34, k * 40 + 20]]), "#ea2436", null); }); shape(c, b, null, INK, 8);
  });
}
/** Ein Gelenk am unteren Gleisrand, daran fest: rote Gleiszunge und roter Hebel. Hebel hoch = Zunge hoch = Türkis. */
const DREH = [978, 374], KNAUF = [1172, 418];
function bock(c) { const [x, y] = DREH; shape(c, poly([[x - 28, y - 6], [x + 28, y - 6], [x + 46, y + 62], [x - 46, y + 62]]), lin(c, y, y + 62, [[0, "#5c6da0"], [1, "#2b3664"]]), INK, 8); }
function hebel(c, t) {
  const [x, y] = DREH, [a, b] = KNAUF, w = Math.atan2(b - y, a - x), l = Math.hypot(a - x, b - y);
  c.beginPath(); c.arc(x, y, l, w + 0.3, w + 0.62); strich(c, 30, "rgba(255,255,255,.35)");                                                            // hier kam er her
  c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); strich(c, 34, INK); strich(c, 19, "#ea2436"); c.save(); c.translate(0, -4); c.beginPath(); c.moveTo(x + 20, y + 4); c.lineTo(a, b); strich(c, 5, "#ff9f92"); c.restore();
  shape(c, ell(a, b, 47), lin(c, b - 46, b + 46, [[0, "#ff8a78"], [0.55, "#ea2436"], [1, "#a30f2c"]]), INK, 9); shape(c, ell(a - 15, b - 18, 14, 9, -0.6), "rgba(255,255,255,.92)", null);
  shape(c, ell(x, y, 27), lin(c, y - 26, y + 26, GOLD), INK, 8); shape(c, ell(x, y, 8), INK, null);
}
const pfeil = (c, x, y, rot, g, f, ink = INK) => at(c, x, y, rot, g, () => shape(c, poly([[-34, -13], [4, -13], [4, -34], [44, 0], [4, 34], [4, 13], [-34, 13]]), f, ink, 8));
function gegnerin(c, x, y, t) {
  for (const [a, l] of [[-46, 50], [0, 66], [46, 50]]) { c.beginPath(); c.moveTo(x + a + 6, 690); c.lineTo(x + a + 6, 690 + l); strich(c, 9, "rgba(255,255,255,.9)"); }
  at(c, x, y, -0.12, 1, () => {
    K.drawWornShoe(c, undefined, 10, 106, 36, -1, "#22d3ee", -0.5, t); K.drawHead(c, "nala", 0, 0, 86, { dir: -1, mood: "", look: PI * 1.45, t });
    // angestrengt: Zunge im Mundwinkel
    shape(c, ell(-12, 37, 22, 15), "#8d5a3b", null); c.beginPath(); c.moveTo(-40, 30); c.quadraticCurveTo(-14, 54, 18, 34); strich(c, 7.5, INK); shape(c, c => { c.moveTo(-36, 38); c.quadraticCurveTo(-46, 62, -28, 63); c.quadraticCurveTo(-14, 62, -16, 44); c.closePath(); }, "#ff7d8c", INK, 5);
  });
}
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),   // Figuren zeichnet der Aufbau groß
  hinten(c, s) {
    c.fillStyle = "rgba(190,235,120,.3)"; c.fillRect(-300, FT, W + 600, 420); tal(c, s.t);
  },
  vorn(c, s) {
    const t = s.t, heim = kurve(HEIM, u => 0.94 + 0.5 * Math.max(0, (u - 0.45) / 0.55) ** 1.2), tor = kurve(TOR), g = ab(heim, 962), z = ab(heim, 1118);
    for (const [x, w] of [[760, 170], [1200, 120]]) K.schatten(c, x, w, 0.16, 650);
    gleis(c, tor, BLASS, true);
    schein(c, heim.slice(z), "255,250,150");
    bock(c);
    const rest = heim.slice(z - 1); gleis(c, rest, TUERKIS, false, 8, 6);
    winkel(c, rest, t, [0.14, 0.34, 0.5, 0.66]);
    gleis(c, heim.slice(0, g), ORANGE, false); 
    const zunge = heim.slice(g + 1, z + 1).map(p => ({ ...p, b: 1.08 }));                                                                             // bewegliche Gleiszunge, klar abgesetzt
    c.beginPath(); poly([-1, 1].flatMap(u => { const l = zunge.map(p => [p.x + p.n[0] * 52 * u, p.y + p.n[1] * 52 * u]); return u > 0 ? l.reverse() : l; }))(c); c.fillStyle = "#fff"; c.fill(); strich(c, 14, "#fff");
    gleis(c, zunge, ROT, false, 7, 3);
    prellbock(c, heim[0]);
    const i0 = ab(heim, 800), q = heim[i0], v = heim[i0 - 37], G1 = 1.12, sx = 42 * G1, sy = -248 * G1;
    dampfbart(c, q.x + Math.cos(q.a) * sx - Math.sin(q.a) * sy, q.y + Math.sin(q.a) * sx + Math.cos(q.a) * sy, t);
    at(c, v.x, v.y, v.a, 1.08, () => anhaenger(c, t)); at(c, q.x, q.y, q.a, G1, () => lok(c, t));
  },
  ganzvorn(c, s) {
    const t = s.t; gegnerin(c, 1204, 560, t);
    shape(c, K.star(KNAUF[0] + 4, KNAUF[1] + 12, 92, 56, 10, 0.2), "#fff36b", INK, 7); hebel(c, t);
    pfeil(c, 1300, 420, -PI / 2, 1.15, "#ff5348");
    pfeil(c, 1590, 588, 0.75, 1.05, "#f7c594", "#8d6a5c"); pfeil(c, 136, 482, 2.15, 1.5, "#22d3ee");
    K.schatten(c, 340, 96, 0.35, 668); K.drawWornShoe(c, undefined, 340, 642, 38, 1, "#ff6b1a", 0, t); K.drawHead(c, "idee", 340, 526, 90, { dir: 1, mood: "sad", look: -0.6, t });
  },
};
export default { name: "Weichen-Willi", satz: "Lokführer mit Dampfbart. Er ist pünktlich, auch wenn kein Gleis da ist.", char: { skin: "#ffb79a", hair: "#e9f2ff", acc: "#ff5348" }, stil, superName: "Luftgleis", superSatz: "Der Ball fährt Zug durch die Luft. Wer den Weichenhebel köpft, schickt ihn aufs andere Gleis.", superFarbe: "#ff6a55", superbild };
