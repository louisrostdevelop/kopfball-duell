// Ringelschlange: heller Nachmittag am Meer, ein Holzsteg und eine Seeschlange, deren Windungen die Ringe sind. Der Körper ist
// eine echte Schraube: hintere Hälften, Ball, vordere Hälften. Beim Wechsel schlängelt er sich auf derselben Bahn ins Wasser
// und wieder heraus. Alles steht in den Maßen des Felds (1400 breit), im breiteren Vorschaubild vergrößert.
import { COL, G, INK, TAU, W, back, bigText, blit, box, clamp, displayFont, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, trn } from "../../zeichnen.js";
import { ballG } from "../../../core/sim/rules.js";

const BREIT = 1400, HORIZONT = 378, WASSER = 576, KANTE = 582, VORN = 662;   // Meer, Wasserlinie am Körper, Steg hinten und vorn
const SCHNAPP = 1.85, TAUCH = 1.15, MAUL = 0.3;                   // Wechsel wie in mechanik.js
const HOCH = 92, DICKE = 21, FEIN = 36;                                       // Windung: halbe Höhe, halbe Körperdicke, Punkte je Umlauf
/** Vorschaubild und Menü: eine Welle, drei Ringe sind geschafft */
const SCHAU = { punkte: 0, t: 45, runde: 2, d: 1, x: 1114, y: 392, fest: 0, flug: 0, platsch: 9, kopf: 9, dran: true, schau: true, ringe: [0, 1, 2, 3, 4].map(i => ({ x: 268 + i * 176, y: i % 2 ? 270 : 334, nr: i < 3 ? i + 1 : 0, seit: 9 })) };
const ROT = { haut: "#ff5f6d", hell: "#ffc2b4", bauch: "#ffe0bd", rille: "#f0a58c", fleck: "#e23f61", schatten: "rgba(96,8,72," };
const GOLD = { haut: "#ffc626", hell: "#fffbd9", bauch: "#fff2b8", rille: "#e9ad3c", fleck: "#f09c12", schatten: "rgba(132,52,0," };

const eigen = (c, fn) => { const k = W / BREIT; c.save(); c.translate(0, G); c.scale(k, k); c.translate(0, -G); fn(k); c.restore(); };
const gauss = x => Math.exp(-x * x);

// ---------- Hintergrund ----------
function wolke(b, x, y, k) {
  const teile = [[-62, 10, 24], [-26, -10, 36], [22, -20, 42], [62, 2, 30], [92, 14, 18]];
  const p = c => { for (const [dx, dy, r] of teile) { c.moveTo(x + (dx + r) * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } c.rect(x - 64 * k, y + 8 * k, 156 * k, 24 * k); };
  b.beginPath(); p(b); b.fillStyle = "#d9f3fb"; b.fill();
  inside(b, p, () => { b.fillStyle = "rgba(108,190,226,.38)"; b.beginPath(); b.ellipse(x + 20 * k, y + 34 * k, 118 * k, 22 * k, 0, 0, TAU); b.fill(); });
}
function insel(b, pts, col, hell, rand) {
  const p = c => { c.moveTo(pts[0][0], HORIZONT + 4); for (let i = 0; i < pts.length - 1; i++) { const [x, y] = pts[i], [q, w] = pts[i + 1]; c.quadraticCurveTo(x, y, (x + q) / 2, (y + w) / 2); } c.lineTo(pts.at(-1)[0], HORIZONT + 4); c.closePath(); };
  shape(b, p, col, rand, 3.5);
  inside(b, p, () => { b.fillStyle = hell; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; b.beginPath(); b.ellipse(x - 18, y + 16, 44, 15, -0.3, 0, TAU); b.fill(); } b.fillStyle = "#ffe9b0"; b.fillRect(pts[0][0], HORIZONT - 5, 900, 12); });
}
function leuchtturm(b, x, y) {
  const p = poly([[x - 17, y], [x - 10, y - 84], [x + 10, y - 84], [x + 17, y]]), r = "#2f6d86";
  shape(b, p, "#fffaf0", r, 3.5); inside(b, p, () => { b.fillStyle = "#ff7a68"; for (const dy of [-76, -48, -20]) b.fillRect(x - 20, y + dy, 40, 14); b.fillStyle = "rgba(40,90,130,.2)"; b.fillRect(x + 3, y - 90, 20, 92); });
  shape(b, box(x - 14, y - 88, 28, 6, 2), "#4f8aa3", r, 3); shape(b, box(x - 8, y - 103, 16, 15, 2), "#fff0a0", r, 3); shape(b, poly([[x - 13, y - 102], [x, y - 116], [x + 13, y - 102]]), "#ff7a68", r, 3);
}
function meer(b, x0, x1) {
  b.fillStyle = lin(b, HORIZONT, 600, [[0, "#6fe0dd"], [0.12, "#35c6cf"], [0.5, "#14a3bf"], [1, "#0b7fa8"]]); b.fillRect(x0, HORIZONT, x1 - x0, 500);
  b.fillStyle = "rgba(255,255,255,.65)"; b.fillRect(x0, HORIZONT - 1, x1 - x0, 2.5);
  // flache Farbbänder: Tiefe ohne Muster
  const r = rng(8); for (let i = 0; i < 34; i++) { const u = r(), y = HORIZONT + 8 + u * u * 190, w = 90 + u * 260; b.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(0,60,120,.10)"; b.beginPath(); b.ellipse(r(x0, x1), y, w, 3 + u * 9, 0, 0, TAU); b.fill(); }
}
function steg(b, x0, x1, y1) {
  // Schatten und Pfähle im Wasser unter dem Steg
  b.fillStyle = lin(b, VORN, VORN + 130, [[0, "#063e63"], [0.5, "#0a5b84"], [1, "#0d6f97"]]); b.fillRect(x0, VORN, x1 - x0, y1 - VORN);
  b.lineCap = "round"; const w = rng(31); for (let i = 0; i < 26; i++) { const x = w(x0, x1), y = VORN + 44 + w(0, 70), l = w(20, 60); b.strokeStyle = "rgba(150,235,245,.22)"; b.lineWidth = 4; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 6, x + l, y); b.stroke(); }
  for (let x = 110; x > x0 - 40; x -= 236) pfahl(b, x); for (let x = 346; x < x1 + 40; x += 236) pfahl(b, x);
  // Bretter laufen auf den Betrachter zu, jedes in eigenem Holzton
  const r = rng(77), hinten = x => 700 + (x - 700) * 0.945, ton = ["#eeb070", "#e6a461", "#dc9753", "#f3bb7c"];
  for (let k = Math.floor(x0 / 58) - 3; k * 58 < x1 + 120; k++) {
    const x = k * 58, q = Math.floor(r(0, 4)), p = poly([[hinten(x), KANTE], [hinten(x + 58), KANTE], [x + 58, VORN], [x, VORN]]);
    shape(b, p, ton[q], "#8a512f", 3);
    inside(b, p, () => { b.strokeStyle = "rgba(138,81,47,.34)"; b.lineWidth = 2; for (let j = 0; j < 2; j++) { const a = r(10, 48), y = r(KANTE, VORN - 40); b.beginPath(); b.moveTo(hinten(x + a), y); b.quadraticCurveTo(x + a + r(-7, 7), y + 26, x + a, y + r(30, 60)); b.stroke(); } if (q === 1) { b.beginPath(); b.ellipse(x + 30, 628, 5, 8, 0, 0, TAU); b.stroke(); } b.fillStyle = "rgba(255,240,205,.35)"; b.fillRect(x + 3, KANTE, 5, 90); });
    b.fillStyle = "#7a4528"; for (const [y, u] of [[KANTE + 8, 0.945], [VORN - 9, 1]]) for (const a of [15, 43]) { b.beginPath(); b.ellipse(700 + (x + a - 700) * u, y, 2.6, 1.8, 0, 0, TAU); b.fill(); }
  }
  b.fillStyle = lin(b, KANTE, KANTE + 30, [[0, "rgba(255,244,205,.55)"], [1, "rgba(255,244,205,0)"]]); b.fillRect(x0, KANTE, x1 - x0, 30);
  b.fillStyle = INK; b.fillRect(x0, KANTE - 3, x1 - x0, 4.5);
  shape(b, box(x0 - 10, VORN - 2, x1 - x0 + 20, 22, 2), lin(b, VORN, VORN + 20, [[0, "#c9803f"], [1, "#97572f"]]), INK, 4.5); b.fillStyle = "rgba(255,232,190,.6)"; b.fillRect(x0, VORN + 1, x1 - x0, 3);
}
function pfahl(b, x) {
  shape(b, box(x - 19, VORN + 8, 38, 160, 4), linX(b, x - 19, x + 19, [[0, "#9a6240"], [0.4, "#7d4a30"], [1, "#4d2c27"]]), INK, 4.5);
  b.fillStyle = "rgba(190,245,250,.7)"; for (const [dx, r] of [[-20, 9], [-4, 11], [14, 10], [25, 6]]) { b.beginPath(); b.ellipse(x + dx, VORN + 60, r, r * 0.45, 0, 0, TAU); b.fill(); }
}
function hintergrund(b, x0, x1, y0, y1) {
  b.fillStyle = lin(b, Math.min(y0, -70), HORIZONT, [[0, "#1488d6"], [0.4, "#35b4e6"], [0.75, "#8fe0ea"], [0.92, "#ffeec0"], [1, "#ffdf9c"]]); b.fillRect(x0, y0, x1 - x0, HORIZONT - y0 + 2);
  // tiefe Nachmittagssonne mit breitem Schein
  glow(b, 118, 262, 520, "255,232,150", 0.85); glow(b, 118, 262, 170, "255,252,220", 0.9); shape(b, ell(118, 262, 52), "#ffee9c", null);
  for (const [x, y, k] of [[372, 44, 0.95], [968, 28, 1.15], [1330, 172, 0.8], [-190, 120, 1.2], [1620, 90, 1.3]]) wolke(b, x, y, k);
  insel(b, [[470, 380], [540, 334], [610, 348], [676, 318], [760, 350], [850, 380]], "#8fd3b4", "rgba(255,250,200,.28)", "#4c9fa0");
  insel(b, [[820, 380], [900, 344], [980, 356], [1050, 338], [1140, 380]], "#a5dcbc", "rgba(255,250,200,.28)", "#6bb3ac");
  insel(b, [[1218, 380], [1280, 330], [1340, 340], [1400, 316], [1470, 346], [1560, 380]], "#5fc08f", "rgba(230,255,190,.3)", "#2c7f86"); leuchtturm(b, 1346, 338);
  insel(b, [[-420, 380], [-330, 320], [-240, 344], [-150, 330], [-60, 380]], "#6fc79b", "rgba(230,255,190,.3)", "#2c7f86");
  insel(b, [[1570, 380], [1650, 318], [1740, 340], [1850, 312], [1950, 380]], "#8fd3b4", "rgba(255,250,200,.28)", "#4c9fa0");
  meer(b, x0, x1);
  // Lichtstraße der Sonne
  const r = rng(5); for (let i = 0; i < 46; i++) { const u = i / 46, y = HORIZONT + 5 + u * u * 200, w = (14 + 70 * u) * r(0.5, 1.2); b.fillStyle = `rgba(255,244,190,${0.85 - u * 0.45})`; b.beginPath(); b.ellipse(118 + r(-1, 1) * (14 + u * 86), y, w, 1.6 + u * 4, 0, 0, TAU); b.fill(); }
  kaemme(b, x0, x1, false); steg(b, x0, x1, y1);
}

// ---------- Leben am Meer ----------
/** Wellenkämme: ferne stehen im Hintergrund, nahe schaukeln als Ebene davor */
function kaemme(b, x0, x1, nah) {
  const r = rng(nah ? 61 : 23), n = Math.round((x1 - x0) / 35); b.lineCap = "round";
  for (let i = 0; i < n; i++) { const u = nah ? 0.4 + 0.6 * r() : 0.05 + 0.4 * r(), y = HORIZONT + 6 + u * 180, l = 10 + u * 34, x = r(x0 + 10, x1 - 10 - l * 2); b.strokeStyle = `rgba(255,255,255,${0.3 + 0.35 * u})`; b.lineWidth = 1.6 + u * 2.6; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l * 0.5, y - 3 - u * 5, x + l, y); b.quadraticCurveTo(x + l * 1.5, y - 3 - u * 5, x + l * 2, y); b.stroke(); }
}
function wellen(c, s, x0, x1) {
  const t = s.calm ? 0 : s.t, dx = Math.sin(t * 0.5) * 26, dy = Math.sin(t * 0.9) * 3, l = layer("ringelschlange-wellen", 0, 450, 700, WASSER + 8, b => kaemme(b, 0, 700, true), 0.75);
  for (let x = Math.floor((x0 - 26) / 700) * 700; x < x1 + 26; x += 700) blit(c, l, x + dx, dy);
}
function boot(c, s) {
  const t = s.calm ? 0 : s.t, x = 332 + Math.sin(t * 0.05) * 60, y = HORIZONT + 6 + Math.sin(t * 1.3) * 1.5;
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1) * 0.05); const r = "#2f6d86";
  blit(c, layer("ringelschlange-boot", -36, -62, 36, 12, b => { shape(b, poly([[-2, -56], [-2, -10], [-30, -10]]), "#fffdf4", r, 3); shape(b, poly([[3, -50], [3, -10], [26, -10]]), "#ff8a72", r, 3); shape(b, q => { q.moveTo(-30, -7); q.lineTo(30, -7); q.quadraticCurveTo(22, 8, 0, 8); q.quadraticCurveTo(-22, 8, -30, -7); q.closePath(); }, "#fff", r, 3); b.fillStyle = "#ff8a72"; b.fillRect(-26, -5, 52, 4); })); c.restore();
}
/** Möwe auf dem Poller: dreht den Kopf zum Ball, bei voller Schlange flattert sie */
function moewe(c, s, x, seite, froh, bx, by) {
  const t = s.calm ? 0 : s.t, y = 536, hopp = froh && !s.calm ? Math.abs(Math.sin(t * 7 + seite)) * 22 : 0, a = Math.atan2(by - y + 40, bx - x), d = Math.cos(a) >= 0 ? 1 : -1;
  blit(c, layer("ringelschlange-poller", -24, 536, 24, 616, b => { shape(b, box(-15, 544, 30, 66, 5), linX(b, -15, 15, [[0, "#a86c45"], [1, "#6d3f2c"]]), INK, 4.5); shape(b, box(-20, 538, 40, 13, 5), "#fff4df", INK, 4); shape(b, box(-17, 566, 34, 7, 3), "#ffe6b8", INK, 3); shape(b, box(-17, 575, 34, 7, 3), "#ffe6b8", INK, 3); }), x);
  const fl = hopp ? Math.sin(t * 18) > 0 ? 1 : 2 : 0;
  c.save(); c.translate(x, y - hopp); c.scale(d, 1);
  blit(c, layer("ringelschlange-moewe" + fl, -42, -52, 28, 8, b => {
    b.strokeStyle = "#ff9a2b"; b.lineWidth = 3.5; b.beginPath(); b.moveTo(-5, -4); b.lineTo(-5, 3); b.moveTo(4, -4); b.lineTo(4, 3); b.stroke();
    shape(b, q => { q.moveTo(-36, -8); q.quadraticCurveTo(-14, -30, 8, -27); q.quadraticCurveTo(24, -22, 18, -8); q.quadraticCurveTo(4, 4, -20, -3); q.closePath(); }, "#fff", INK, 4);
    const f = [0, 20, -14][fl]; shape(b, q => { q.moveTo(-30, -9); q.quadraticCurveTo(-14, -24 - f, 9, -18); q.quadraticCurveTo(0, -5, -30, -9); q.closePath(); }, "#a9bfd2", INK, 3.4);
  }));
  c.translate(12, -32); c.rotate(clamp(Math.asin(Math.sin(a)) * 0.6, -0.8, 0.5));
  blit(c, layer("ringelschlange-moewenkopf" + (froh ? 1 : 0), -16, -16, 32, 18, b => {
    shape(b, q => { q.moveTo(9, -3); q.lineTo(26, froh ? -4 : 0); q.lineTo(9, 5); q.closePath(); }, "#ffb020", INK, 3.2); if (froh) shape(b, poly([[8, 4], [22, 9], [7, 8]]), "#ffb020", INK, 3);
    shape(b, ell(0, 0, 11.5, 11), "#fff", INK, 4); b.fillStyle = INK; b.beginPath(); b.arc(4, -2.5, 2.4, 0, TAU); b.fill();
  }));
  c.restore();
}
function krabbe(c, s, froh, bx, by) {
  const t = s.calm ? 0 : s.t, x = BREIT - 176 + Math.sin(t * 0.5) * 34, y = 602 - (froh && !s.calm ? Math.abs(Math.sin(t * 7 + 1)) * 26 : 0), a = Math.atan2(by - y, bx - x), o = "#ff8a2b";
  c.save(); c.translate(x, y); c.scale(0.8, 0.8);
  const w = froh ? Math.sin(t * 12) > 0 ? 1 : 2 : 0;   // bei voller Schlange winkt sie mit den Scheren
  blit(c, layer("ringelschlange-krabbe" + w, -62, -58, 62, 30, b => {
    b.strokeStyle = INK; b.lineWidth = 5; b.beginPath(); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { b.moveTo(q * 17, 7 + i * 2); b.lineTo(q * (30 + i * 3), 9 + i * 5); } b.stroke();
    for (const q of [-1, 1]) {
      b.lineWidth = 6; b.beginPath(); b.moveTo(q * 21, -3); b.lineTo(q * 36, -17); b.stroke();
      b.save(); b.translate(q * 39, -25 - (w ? 6 : 0)); b.rotate(q * [0.4, 0.75, 0.05][w]); shape(b, k => { k.moveTo(0, 0); k.arc(0, 0, 13, -Math.PI / 2 + 0.42, Math.PI * 1.5 - 0.42); k.closePath(); }, o, INK, 4); b.restore();
      shape(b, box(q * 8 - 2.5, -25, 5, 14, 2), o, INK, 3); shape(b, ell(q * 9, -29, 7.5), "#fff", INK, 3.4);
    }
    shape(b, ell(0, 0, 28, 17), o, INK, 4.5); b.fillStyle = "rgba(255,240,200,.55)"; b.beginPath(); b.ellipse(-8, -8, 12, 4, -0.25, 0, TAU); b.fill();
    b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.arc(0, w ? 1 : 2, w ? 7 : 5, 0.2, Math.PI - 0.2); b.stroke();
  }));
  c.fillStyle = INK; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 9 + Math.cos(a) * 2.8, -29 + Math.sin(a) * 2.8, 3.3, 0, TAU); c.fill(); } c.restore();
}

// ---------- Körper ----------
const MAX = 420, X = new Float32Array(MAX), Y = new Float32Array(MAX), T = new Float32Array(MAX), U = new Float32Array(MAX), L = new Float32Array(MAX), NX = new Float32Array(MAX), NY = new Float32Array(MAX), D = new Float32Array(MAX), Q = new Float32Array(MAX), I = new Float32Array(MAX);
/** Bahn der Schlange im gespiegelten System (Schwanz links, Kopf rechts). T: Tiefe (< 0 hinten), U: Ringnummer, Q: Lage des Bauchs */
let letzteStelle = 0;
function bahn(z, s, tauchend) {
  const n = z.ringe.length, links = z.d < 0, r = z.ringe.map(q => ({ x: links ? BREIT - q.x : q.x, y: q.y })), raum = (r[1].x - r[0].x) * 0.25 + 21, t = s.calm || z.schau ? 0 : s.t; let m = 0;
  const setze = (x, y, tiefe, u, q) => { X[m] = x; Y[m] = y; T[m] = tiefe; U[m] = u; Q[m] = q; m++; };   // vorn sieht man den Rücken, hinten den Bauch
  const ort = i => (i < 0 ? { x: r[0].x + (r[1].x - r[0].x) * i, y: r[0].y + (r[1].y - r[0].y) * i * 0.5 } : i >= n ? { x: r[n - 1].x + (r[n - 1].x - r[n - 2].x) * (i - n + 1), y: r[n - 1].y + (r[n - 1].y - r[n - 2].y) * (i - n + 1) * 0.5 } : r[i]);
  const kr = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k), kr1 = (a, b, c, d, k) => 0.5 * (c - a + 2 * (2 * a - 5 * b + 4 * c - d) * k + 3 * (3 * b - a - 3 * c + d) * k * k);
  const wind = u => {
    const i = Math.floor(u), k = u - i, a = ort(i - 1), b = ort(i), c = ort(i + 1), d = ort(i + 2), tx = kr1(a.x, b.x, c.x, d.x, k), ty = kr1(a.y, b.y, c.y, d.y, k) * 0.8, l = Math.hypot(tx, ty), sn = Math.sin(u * TAU), co = Math.cos(u * TAU);
    return [kr(a.x, b.x, c.x, d.x, k) + (tx * raum * sn + ty * HOCH * co) / l, kr(a.y, b.y, c.y, d.y, k) + (ty * raum * sn - tx * HOCH * co) / l + Math.sin(t * 1.7 + u * 1.4) * 2.5, sn];
  };
  const bogen = (p, k, von, tiefe, u0, u1, q0, q1) => { for (let i = von; i <= k; i++) { const e = i / k, f = 1 - e, a = f * f * f, b = 3 * f * f * e, c = 3 * f * e * e, d = e * e * e; setze(a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7], tiefe, u0 + (u1 - u0) * e, q0 + (q1 - q0) * smooth(e)); } };
  const [ax, ay] = wind(-0.25), [ex, ey] = wind(n - 0.75), [kx, ky] = kopfOrt(z, s);
  bogen([ax - 24, 660, ax - 34, 580, ax, ay + 90, ax, ay], 12, 0, -1, -0.5, -0.25, 0.28, 0.28);
  const N = (n - 0.5) * FEIN; for (let i = 1; i <= N; i++) { const u = -0.25 + (n - 0.5) * i / N, [x, y, v] = wind(u); setze(x, y, i === N ? 1 : v, u, 0.66 + 0.38 * v); }
  const bx = (ex + kx) / 2 + 6, by = Math.max(ey, ky) + 116;
  bogen([ex, ey, ex, ey + 74, bx - 48, by, bx, by], 11, 1, 1, n - 0.75, n - 0.5, 1.04, 0); bogen([bx, by, bx + 54, by, kx + 4, ky + 100, kx, ky], 12, 1, 1, n - 0.49, n, 0, -0.66);
  const rast = letzteStelle = m - 1;
  if (tauchend) { bogen([kx, ky, kx, ky - 170, kx - 190, ky - 180, kx - 196, ky + 10], 16, 1, 2, n, n, -0.66, -0.66); bogen([kx - 196, ky + 10, kx - 198, 500, kx - 196, 600, kx - 196, 690], 10, 1, 2, n, n, -0.66, -0.66); letzteStelle = m - 1; }
  L[0] = 0;
  for (let i = 0; i < m; i++) {
    const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1; NX[i] = -dy / l; NY[i] = dx / l; D[i] = DICKE;
    if (i) L[i] = L[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]);
  }
  // Innenseite enger Kurven: weiter als bis zum Krümmungsmittelpunkt reicht der Körper dort nicht
  for (let i = 0; i < m; i++) { const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1), k = (NX[a] * NY[b] - NY[a] * NX[b]) / (L[b] - L[a] || 1); I[i] = k > 0.02 ? Math.max(9, 1 / k) : 99; }
  // bei Gold läuft eine Welle durch den Körper
  if (!s.calm) z.ringe.forEach((q, k) => { if (q.nr && q.seit < 0.8) for (let i = 0; i < m; i++) D[i] += 8 * (1 - q.seit / 0.8) * gauss((Math.abs(U[i] - k) - q.seit * 2.6) / 0.17); });
  return { m, rast, n };
}
/** Stelle der Bahn an der Windung u */
const scheitel = u => 12 + Math.round((u + 0.25) * FEIN);
/** Mitte des Schädels im gespiegelten System; das Maul liegt 88 davor */
function kopfOrt(z, s) { const t = s.calm || z.schau ? 0 : s.t; return [(z.d < 0 ? BREIT - z.x : z.x) + 84 + Math.sin(t * 1.1) * 3, z.y - 22 + Math.sin(t * 1.9) * 4]; }
/** Anteil jeder Windung, der schon golden ist: breitet sich vom Scheitel aus, zieht sich beim Fehler zurück */
const anteile = z => z.ringe.map(q => 0.5 * (q.nr ? eo(q.seit / 0.32) : q.seit < 0.35 ? 1 - q.seit / 0.35 : 0));
const goldig = (an, u) => { const k = Math.round(u), g = an[clamp(k, 0, an.length - 1)]; return g > 0 && Math.abs(u - clamp(k, 0, an.length - 1)) <= g; };

/** Fläche entlang der Bahn zwischen zwei Abständen zur Mitte (in Körperdicken, dazu fest in px) */
function streifen(c, i0, i1, f0, f1, px = 0) {
  c.beginPath();
  for (let i = i0; i <= i1; i++) { const w = (typeof f0 === "number" ? f0 : f0(i)) * D[i] - px; if (i === i0) c.moveTo(X[i] + NX[i] * w, Y[i] + NY[i] * w); else c.lineTo(X[i] + NX[i] * w, Y[i] + NY[i] * w); }
  for (let i = i1; i >= i0; i--) { const w = Math.min(I[i], (typeof f1 === "number" ? f1 : f1(i)) * D[i] + px); c.lineTo(X[i] + NX[i] * w, Y[i] + NY[i] * w); }
  c.closePath();
}
function stueck(c, i0, i1, P, vorn, fein) {
  streifen(c, i0, i1, -1, 1, 4.6); c.fillStyle = INK; c.fill();
  if (vorn) { i0 = Math.max(0, i0 - 1); i1 = Math.min(letzteStelle, i1 + 1); }   // über den Nachbarn hinweg: keine Naht
  streifen(c, i0, i1, -1, 1); c.fillStyle = P.haut; c.fill();
  streifen(c, i0, i1, i => clamp(Q[i] - 0.56, -1, 1), i => clamp(Q[i] + 0.56, -1, 1)); c.fillStyle = P.bauch; c.fill();
  if (fein) {   // Rillen quer über den Bauch und Flecken auf dem Rücken, nach der Länge auf der Bahn verteilt
    c.beginPath(); for (let i = i0; i < i1; i++) if (Math.floor(L[i] / 13) !== Math.floor(L[i + 1] / 13)) { const p = clamp(Q[i] - 0.52, -1, 1) * D[i], q = Math.min(I[i], clamp(Q[i] + 0.56, -1, 1) * D[i]); if (q > p) { c.moveTo(X[i] + NX[i] * p, Y[i] + NY[i] * p); c.lineTo(X[i] + NX[i] * q, Y[i] + NY[i] * q); } }
    c.lineCap = "butt"; c.strokeStyle = P.rille; c.lineWidth = 3; c.stroke();
    c.beginPath(); for (let i = i0; i < i1; i++) if (Math.floor(L[i] / 29) !== Math.floor(L[i + 1] / 29)) { const w = (Q[i] > 0 ? -0.4 : 0.4) * D[i], x = X[i] + NX[i] * w, y = Y[i] + NY[i] * w; c.moveTo(x + 4.3, y); c.arc(x, y, 4.3, 0, TAU); }
    c.fillStyle = P.fleck; c.fill();
  }
  if (!vorn) {   // hintere Hälfte: im Schatten, zu den Enden hin heller
    let a = 1e9, b = -1e9; for (let i = i0; i <= i1; i++) { a = Math.min(a, Y[i]); b = Math.max(b, Y[i]); }
    if (b - a > 30) { streifen(c, i0, i1, -1, 1); c.fillStyle = lin(c, a - 2, b + 2, [[0, P.schatten + "0)"], [0.3, P.schatten + ".5)"], [0.72, P.schatten + ".5)"], [1, P.schatten + "0)"]]); c.fill(); }
    return;
  }
  // Glanz oben links und Schatten unten rechts, zu den Enden hin spitz: der Körper wirkt rund und nass
  const zug = (dx, dy, dick, col) => { c.beginPath(); for (let i = i0; i <= i1; i++) { const h = dick * clamp(T[i] * 1.8, 0, 1); c.lineTo(X[i] + dx - NX[i] * h, Y[i] + dy - NY[i] * h); } for (let i = i1; i >= i0; i--) { const h = dick * clamp(T[i] * 1.8, 0, 1); c.lineTo(X[i] + dx + NX[i] * h, Y[i] + dy + NY[i] * h); } c.closePath(); c.fillStyle = col; c.fill(); };
  zug(9, 8, 5, P.schatten + ".2)"); zug(-8, -9, 2.9, P.hell);
}
/** Stücke gleicher Farbe und Tiefe zwischen a und b (Länge auf der Bahn): fn(i0, i1, golden, Tiefe); beim Abtauchen (ab) ist der ganze Körper golden */
function laeufe(B, z, a, b, fn, ab) {
  const an = anteile(z);
  const art = i => (T[i] >= 1.5 ? 4 : T[i] >= 0 ? 2 : 0) + ((ab ? L[i] < b - 150 : goldig(an, U[i])) ? 1 : 0);
  let i0 = -1, k0 = 0;
  for (let i = 0; i < B.m; i++) {
    const drin = L[i] >= a && L[i] <= b, k = drin ? art(i) : -1;
    if (i0 >= 0 && k !== k0) { if (i - i0 > 0) fn(i0, drin ? i : i - 1, k0 & 1, k0 >> 1); i0 = -1; }
    if (drin && i0 < 0) { i0 = i; k0 = k; }
  }
  if (i0 >= 0 && B.m - 1 > i0) fn(i0, B.m - 1, k0 & 1, k0 >> 1);
}
const flosse = gr => layer("ringelschlange-flosse" + gr, -34, -50, 40, 12, b => { const k = gr; shape(b, q => { q.moveTo(-23 * k, 10); q.quadraticCurveTo(-20 * k, -26 * k, 27 * k, -40 * k); q.quadraticCurveTo(12 * k, -20 * k, 24 * k, 10); q.closePath(); }, "#22c8b4", INK, 4.6); b.strokeStyle = "rgba(6,90,110,.55)"; b.lineWidth = 3; b.beginPath(); b.moveTo(-9 * k, 6); b.quadraticCurveTo(-4 * k, -14 * k, 14 * k, -28 * k); b.moveTo(5 * k, 6); b.quadraticCurveTo(6 * k, -8 * k, 14 * k, -16 * k); b.stroke(); b.strokeStyle = "rgba(220,255,240,.75)"; b.lineWidth = 3; b.beginPath(); b.moveTo(-17 * k, 0); b.quadraticCurveTo(-12 * k, -20 * k, 8 * k, -31 * k); b.stroke(); });
/** Der nächste offene Ring, wenn die Mechanik keinen nennt (der Ball fliegt schon hindurch): dorthin schimmert es */
function naechster(z, bx, by) { let w = -1, m = 1e9; z.ringe.forEach((r, i) => { const d = Math.hypot(r.x - bx, (r.y - by) * 0.4); if (!r.nr && d < m) { m = d; w = i; } }); return w; }

/** Ringöffnungen: offene liegen im Schatten, der nächste schimmert, goldene leuchten */
function oeffnungen(c, z, s, bx, by) {
  const nah = s.schau ? 3 : z.naechst >= 0 ? z.naechst : naechster(z, bx, by), t = s.calm ? 0.8 : s.t;
  z.ringe.forEach((r, k) => {
    const x = z.d < 0 ? BREIT - r.x : r.x, i = scheitel(k), a = clamp(Math.atan2(NY[i], NX[i]) - Math.PI / 2, -1, 1);
    c.save();
    if (r.nr) {
      c.translate(x, r.y); const a0 = c.globalAlpha, f = clamp(1.6 - r.seit * 2, 0, 1), g = 1 + 0.35 * f; c.globalAlpha = a0 * (0.62 + 0.38 * f); c.scale(g, g);
      blit(c, layer("ringelschlange-schein", -118, -118, 118, 118, b => glow(b, 0, 0, 116, "255,228,96", 0.95), 0.4));
    } else {
      // Schatten genau zwischen den Strängen
      const i0 = scheitel(Math.max(-0.25, k - 0.36)), i1 = scheitel(k + 0.36); c.beginPath(); c.moveTo(X[i0], Y[i0]); for (let j = i0 + 1; j <= i1; j++) c.lineTo(X[j], Y[j]); c.quadraticCurveTo((X[i0] + X[i1]) / 2 + NX[i] * 42, (Y[i0] + Y[i1]) / 2 + NY[i] * 42, X[i0], Y[i0]);
      c.fillStyle = "rgba(0,84,150,.2)"; c.fill();
      if (k === nah) { c.translate(x, r.y + 4); c.rotate(a); const p = 0.5 + 0.5 * Math.sin(t * 5); c.globalAlpha *= 0.8 + 0.2 * p; c.lineCap = "round"; c.setLineDash([20, 19]); c.lineDashOffset = s.calm ? 0 : -s.t * 40; c.beginPath(); c.ellipse(0, 0, 48, 60, 0, 0, TAU); for (const [w, col] of [[19, INK], [11, "#ffd92e"]]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.setLineDash([]); }
    }
    c.restore();
  });
}
/** Gischt, wo der Körper aus dem Wasser kommt */
function gischt(c, s, x, k) {
  const t = s.calm ? 0 : s.t; c.save(); c.translate(x, WASSER);
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 3.5; for (let i = 0; i < 2; i++) { const u = (t * 0.55 + i / 2) % 1; c.globalAlpha = 0.8 * (1 - u); c.beginPath(); c.ellipse(0, -2, (34 + u * 52) * k, (5 + u * 5) * k, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
  c.scale(k, k); for (const [nr, liste] of [[0, [[-42, 1, 13], [2, -1, 14], [44, 1, 12]]], [1, [[-22, -4, 16], [23, -5, 17]]]]) blit(c, layer("ringelschlange-gischt" + nr, -60, -22, 60, 18, b => { for (const [dx, dy, r] of liste) shape(b, ell(dx, dy, r, r * 0.72), "#f2feff", "#1183ac", 3.6); }), 0, Math.sin(t * 3 + nr * 2) * 2.5);
  c.restore();
}
/** Schwanzflosse links neben dem Körper */
function schwanz(c, s, x, gold, tief) {
  const t = s.calm ? 0 : s.t, P = gold ? GOLD : ROT; c.save(); c.beginPath(); c.rect(x - 200, -400, 400, 400 + WASSER); c.clip(); c.translate(x, WASSER + 12 + tief); c.rotate(Math.sin(t * 2.1) * 0.07);
  shape(c, q => { q.moveTo(-17, 20); q.quadraticCurveTo(-19, -40, -8, -74); q.lineTo(9, -74); q.quadraticCurveTo(20, -40, 18, 20); }, P.haut, INK, 5); c.strokeStyle = P.hell; c.lineWidth = 5; c.beginPath(); c.moveTo(-7, 8); c.quadraticCurveTo(-8, -36, -2, -64); c.stroke();
  c.translate(0, -72); fluke(c, Math.sin(t * 2.1 - 0.7) * 0.1); c.restore();
}
function fluke(c, w) {
  const l = layer("ringelschlange-fluke", -8, -50, 64, 24, b => { shape(b, q => { q.moveTo(-3, 14); q.quadraticCurveTo(4, -28, 58, -44); q.quadraticCurveTo(50, -6, 14, 14); q.quadraticCurveTo(6, 20, -3, 14); q.closePath(); }, "#22c8b4", INK, 5); b.strokeStyle = "rgba(6,90,110,.5)"; b.lineWidth = 3; b.beginPath(); b.moveTo(8, 6); b.quadraticCurveTo(20, -16, 44, -30); b.stroke(); b.strokeStyle = "rgba(220,255,240,.75)"; b.beginPath(); b.moveTo(8, -8); b.quadraticCurveTo(20, -27, 42, -36); b.stroke(); });
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.rotate(w); blit(c, l); c.restore(); }
}

// ---------- Kopf ----------
/** Kopf, schaut nach links; Ursprung ist die Mitte des Schädels. e: { blick, auf (Maul), laune, zu (Lider), hut, backe }; oben: nur, was über dem Ball im Maul liegt */
function kopf(c, e, oben = false) {
  c.save(); c.scale(0.8, 0.8);
  const w = -clamp(e.auf, -0.3, 1) * 0.62, co = Math.cos(w), si = Math.sin(w), dreh = (x, y) => [-24 + (x + 24) * co - (y - 38) * si, 38 + (x + 24) * si + (y - 38) * co], weh = e.laune === "weh", o = e.laune === "staunt";
  if (!oben) {
    blit(c, layer("ringelschlange-kamm", 10, -112, 150, 92, b => { for (const [x, y, a, k] of [[46, -56, 0.42, 1], [72, -20, 1.0, 1.12], [70, 24, 1.62, 1]]) { b.save(); b.translate(x, y); b.rotate(a); b.scale(k, k); shape(b, q => { q.moveTo(-19, 14); q.quadraticCurveTo(-13, -34, 9, -52); q.quadraticCurveTo(13, -14, 21, 14); }, "#22c8b4", INK, 5.4); b.strokeStyle = "rgba(220,255,240,.8)"; b.lineWidth = 3.4; b.beginPath(); b.moveTo(-10, 6); b.quadraticCurveTo(-6, -22, 5, -38); b.stroke(); b.restore(); } }));
    // Maul: Rachen, Kiefer, Zunge
    const [kx, ky] = dreh(-124, 34), [mx, my] = dreh(-112, 58);
    shape(c, q => { q.moveTo(-126, 10); q.lineTo(-14, 14); q.lineTo(-22, 50); q.lineTo(mx, my - 4); q.lineTo(kx, ky); q.closePath(); }, "#7a1f4a", INK, 5);
    c.save(); c.translate(-24, 38); c.rotate(w); c.translate(24, -38);
    shape(c, q => { q.moveTo(-129, 25); q.quadraticCurveTo(-64, 42, -26, 38); q.quadraticCurveTo(-10, 58, -34, 66); q.quadraticCurveTo(-74, 80, -112, 64); q.quadraticCurveTo(-139, 50, -129, 25); }, "#ffd9b4", INK, 6);
    shape(c, q => { q.moveTo(-108, 34); q.quadraticCurveTo(-92, 18, -70, 27); q.quadraticCurveTo(-50, 28, -40, 38); q.quadraticCurveTo(-74, 46, -108, 34); }, "#ff8fb4", null); c.restore();
  }
  blit(c, layer("ringelschlange-schaedel", -156, -112, 100, 86, b => {
    const p = q => { q.moveTo(-136, 13); q.quadraticCurveTo(-160, -36, -110, -46); q.quadraticCurveTo(-76, -48, -56, -68); q.quadraticCurveTo(-10, -114, 48, -74); q.quadraticCurveTo(94, -30, 68, 32); q.quadraticCurveTo(42, 78, -14, 60); q.quadraticCurveTo(-22, 26, -46, 19); q.quadraticCurveTo(-92, 26, -136, 13); };
    shape(b, p, lin(b, -100, 70, [[0, "#ff7a80"], [0.55, "#ff5f6d"], [1, "#e84664"]]), INK, 6.4);
    inside(b, p, () => { b.fillStyle = "rgba(150,14,70,.2)"; b.beginPath(); b.ellipse(40, 66, 74, 34, -0.35, 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(-112, -34, 17, 6, -0.3, 0, TAU); b.fill(); b.fillStyle = "#e23f61"; for (const [x, y, r] of [[52, -30, 8], [62, -8, 6], [46, -8, 4.5]]) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); } });
    for (const [x, y] of [[-133, -17], [-110, -25]]) { b.fillStyle = INK; b.beginPath(); b.ellipse(x, y, 4.6, 6.4, 0.2, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(255,178,80,.75)"; b.beginPath(); b.ellipse(20, 12, 18, 12, 0, 0, TAU); b.fill();
  }));
  if (e.backe) { shape(c, ell(-2, 22, 26 + 7 * e.backe, 20 + 7 * e.backe), "#ff7a80", INK, 5); c.fillStyle = "rgba(255,190,90,.8)"; c.beginPath(); c.ellipse(0, 24, 14, 9, 0, 0, TAU); c.fill(); }
  if (weh) { shape(c, q => { q.moveTo(-130, 14); q.quadraticCurveTo(-90, 24, -44, 20); q.lineTo(-46, 40); q.quadraticCurveTo(-92, 46, -130, 34); q.closePath(); }, "#fff", INK, 5); c.lineWidth = 3.4; c.beginPath(); for (const x of [-112, -94, -76, -60]) { c.moveTo(x, 18); c.lineTo(x, 42); } c.moveTo(-130, 25); c.lineTo(-46, 30); c.stroke(); }
  else shape(c, poly([[-96, 20], [-89, 35], [-80, 21]]), "#fff", INK, 3.4);
  // Augen folgen dem Ball
  const g = o ? 1.14 : 1, dx = Math.cos(e.blick), dy = Math.sin(e.blick);
  for (const [x, y, r] of [[-46, -50, 25], [9, -48, 29]]) {
    if (weh) { shape(c, ell(x, y, r, r * 1.1), "#ff7a80", INK, 5); c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); const f = x < 0 ? 1 : -1; c.moveTo(x - 11 * f, y - 10); c.lineTo(x + 9 * f, y + 1); c.lineTo(x - 11 * f, y + 11); c.stroke(); continue; }
    shape(c, ell(x, y, r * g, r * 1.12 * g), "#fff", INK, 5.4);
    c.fillStyle = INK; c.beginPath(); c.ellipse(x + dx * r * 0.4, y + dy * r * 0.44, r * (o ? 0.42 : 0.52), r * (o ? 0.46 : 0.58), 0, 0, TAU); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + dx * r * 0.4 - r * 0.17, y + dy * r * 0.44 - r * 0.22, r * 0.18, 0, TAU); c.arc(x + dx * r * 0.4 + r * 0.16, y + dy * r * 0.44 + r * 0.2, r * 0.08, 0, TAU); c.fill();
    if (e.zu > 0) { shape(c, ell(x, y, r, r * 1.1), "#ff7a80", INK, 5); c.lineWidth = 5.5; c.lineCap = "round"; c.beginPath(); c.arc(x, y - 3, r * 0.62, 0.25, Math.PI - 0.25); c.stroke(); }
  }
  // Schirmmütze, hüpft beim Staunen
  c.translate(6, -88 - e.hut); c.rotate(-e.hut * 0.012);
  blit(c, layer("ringelschlange-muetze", -108, -72, 76, 34, b => {
    shape(b, q => { q.moveTo(-36, 6); q.quadraticCurveTo(-24, -64, 26, -50); q.quadraticCurveTo(66, -34, 60, 22); q.quadraticCurveTo(14, -10, -36, 6); }, linX(b, -40, 60, [[0, "#4b86ff"], [1, "#1f55dc"]]), INK, 5.6); b.strokeStyle = "rgba(8,30,120,.5)"; b.lineWidth = 3.4; b.beginPath(); b.moveTo(18, -50); b.quadraticCurveTo(2, -30, 0, -2); b.stroke(); shape(b, ell(20, -52, 7, 5), "#ffd84a", INK, 4);
    b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(-10, -34, 12, 5, -0.8, 0, TAU); b.fill();
    shape(b, q => { q.moveTo(-32, -10); q.quadraticCurveTo(-80, -22, -100, 6); q.quadraticCurveTo(-62, 0, -34, 8); q.closePath(); }, "#ffd84a", INK, 5.4); b.strokeStyle = "#fff3b0"; b.lineWidth = 3.4; b.beginPath(); b.moveTo(-84, -5); b.quadraticCurveTo(-62, -14, -40, -7); b.stroke();
  }));
  c.restore();
}

// ---------- Schlange im Ganzen ----------
/** Was sie gerade tut: q = Fortschritt (0 bis 1), ab: taucht ab, auf: kommt heraus */
function wechsel(z, s) {
  if (s.calm || z.schau) return { ab: false, auf: false, q: 1 };
  if (s.st.ph === "cd") return { ab: false, auf: true, q: clamp((2.6 - s.st.pt) / 1.1, 0, 1) };
  if (z.fest > TAUCH) return { ab: z.fest < SCHNAPP, auf: false, q: clamp((SCHNAPP - z.fest) / (SCHNAPP - TAUCH), 0, 1) };
  return { ab: false, auf: z.fest > MAUL, q: clamp((TAUCH - z.fest) / (TAUCH - MAUL - 0.05), 0, 1) };
}
/** Miene und Maul aus dem Zustand */
function miene(z, s, B, w) {
  const jung = Math.min(9, ...z.ringe.filter(r => r.nr).map(r => r.seit)), t = s.t, [kx, ky] = kopfOrt(z, s), bx = z.d < 0 ? BREIT - B.x : B.x, nah = Math.hypot(bx - (kx - 84), B.y - z.y);
  const e = { blick: Math.atan2(B.y - ky + 38, bx - kx + 18), auf: s.calm ? 0.06 : 0.05 + 0.05 * Math.sin(t * 1.9), laune: "", zu: !s.calm && t % 3.7 < 0.13 ? 1 : 0, hut: 0, backe: 0 };
  if (z.fest > SCHNAPP) { e.auf = z.fest > SCHNAPP + 0.06 ? 1 : 0.1; e.laune = "staunt"; e.zu = 0; }
  else if (z.fest > MAUL) { e.auf = -0.12; e.backe = w.auf ? 0.6 : 1; e.zu = 0; }
  else if (z.fest > 0) { e.auf = 0.72; e.zu = 0; }
  else if (!z.dran && z.platsch > 1 && nah < 300 && B.y < 560) e.auf = 0.72 * clamp((300 - nah) / 180, 0, 1);
  if (!z.fest && jung < 0.8) { e.laune = "staunt"; e.zu = 0; e.auf = Math.max(e.auf, 0.42 * clamp((0.8 - jung) * 3, 0, 1)); if (!s.calm) e.hut = 26 * Math.sin(clamp(jung / 0.45, 0, 1) * Math.PI); }
  else if (!z.fest && z.platsch < 0.9) { e.laune = "weh"; e.auf = -0.05; }
  return e;
}
let letzte = { m: 0 };   // Bahn dieses Bildes, für die vorderen Hälften vor dem Ball
function schlange(c, s, z, B) {
  const w = wechsel(z, s), P = bahn(z, s, w.ab), fein = s.fein !== false, steht = !w.ab && w.q >= 1; letzte = steht ? P : { m: 0 };
  const a = w.ab ? w.q * w.q * L[P.m - 1] : 0, b = w.ab ? L[P.rast] + a : w.auf ? L[P.rast] * smooth(w.q) : L[P.rast], sx = X[12], gold0 = z.ringe[0].nr > 0;
  c.save(); if (z.d < 0) { c.translate(BREIT, 0); c.scale(-1, 1); }
  const hin = w.ab ? 1 - w.q * 4 : w.auf ? (w.q - 0.8) * 5 : 1;
  if (hin > 0) { c.save(); c.globalAlpha = clamp(hin, 0, 1); spiegelung(c, z, s); oeffnungen(c, z, s, z.d < 0 ? BREIT - B.x : B.x, B.y); c.restore(); }
  schwanz(c, s, sx - 88, gold0, w.ab ? 170 * smooth(w.q * 3 - 1.6) : w.auf ? 170 * (1 - smooth(w.q * 2)) : 0);
  c.save(); c.beginPath(); c.rect(-500, -900, 2600, 900 + WASSER); c.clip();
  let ende = 0; if (w.ab) { while (ende < P.m - 1 && L[ende] < a) ende++; for (let j = ende; j < P.m; j++) D[j] *= clamp(0.3 + (L[j] - a) / 220, 0.3, 1); }   // das Schwanzende läuft spitz zu
  z.ringe.forEach((r, k) => { const i = scheitel(k); if (L[i] < a || L[i] > b) return; c.save(); c.translate(X[i] - NX[i] * DICKE, Y[i] - NY[i] * DICKE); c.rotate(Math.atan2(NY[i], NX[i]) - Math.PI / 2 + (s.calm ? 0 : Math.sin(s.t * 2 + k) * 0.05)); blit(c, flosse(k % 2 ? 1 : 0.86)); c.restore(); });
  const teile = []; laeufe(P, z, a, b, (i0, i1, gold, d) => { teile.push([i0, i1, gold ? GOLD : ROT, d]); }, w.ab);
  for (const tiefe of [0, 1, 2]) for (const [i0, i1, farben, d] of teile) if (d === tiefe) stueck(c, i0, Math.min(P.m - 1, i1 + (d ? 0 : 1)), farben, d > 0, fein);
  if (w.ab && a > 0 && Y[ende] < WASSER) { c.save(); c.translate(X[ende], Y[ende]); c.rotate(Math.atan2(-NX[ende], NY[ende]) - Math.PI / 2); fluke(c, 0); c.restore(); }
  if (steht && fein) glanz(c, z, s, P);
  // Kopf: in Ruhe schaut er zu den Ringen, unterwegs folgt er der Bahn
  if (b < L[P.m - 1] || !w.ab) {
    let i = P.rast; if (w.ab || w.auf) { i = 0; while (i < P.m - 1 && L[i] < b) i++; }
    const e = miene(z, s, B, w), tau = Math.atan2(-NX[i], NY[i]); c.save(); c.translate(X[i], Y[i]);
    if (w.auf && U[i] < P.n - 0.5) { c.rotate(tau); c.scale(-1, 1); }
    else if (w.auf || w.ab) { let r = tau + Math.PI; if (r > Math.PI) r -= TAU; const k = w.ab ? smooth((L[i] - L[P.rast]) / 130) : 1 - smooth((L[i] - L[P.rast] + 110) / 110); c.rotate(r * k); }
    else if (!s.calm) c.rotate(Math.sin(s.t * 1.5) * 0.035 + (e.laune === "staunt" ? 0.09 : 0));
    if (b > 40) kopf(c, e); c.restore();
  }
  // vor dem ersten Auftauchen gucken nur Mütze und Augen heraus
  if (w.auf && w.q <= 0 && s.st.ph === "cd") { c.save(); c.translate(sx + 20, WASSER + 22 + Math.sin(s.t * 2) * 5); c.scale(-1, 1); kopf(c, { blick: -0.6, auf: 0, laune: "", zu: s.t % 2.3 < 0.13 ? 1 : 0, hut: 0, backe: 0 }); c.restore(); }
  c.restore();
  if (!w.ab || w.q < 0.6) gischt(c, s, sx - 12, 0.8); gischt(c, s, sx - 88, 0.55);
  if (w.ab && w.q > 0.35) { gischt(c, s, X[P.m - 1], 1.1); spritzer(c, X[P.m - 1], (w.q - 0.35) * 0.7); }
  if (w.auf && w.q > 0) spritzer(c, sx - 12, w.q * 0.9);
  c.restore();
}
/** Wasser spritzt auf: x, k Sekunden seit dem Eintauchen */
function spritzer(c, x, k) {
  const r = rng(17); for (let i = 0; i < 16; i++) { const vx = r(-190, 190), vy = r(-560, -260), g = r(5, 11), y = WASSER + vy * k + 780 * k * k; if (y < WASSER + 6) shape(c, ell(x + vx * k, y, g * 0.8, g), "#e9fcff", "#1183ac", 3); }
}
/** Farbige Spiegelung der Windungen im Meer */
function spiegelung(c, z, s) {
  if (s.fein === false) return; const t = s.calm ? 0 : s.t, a0 = c.globalAlpha; c.lineCap = "round"; c.lineWidth = 3.6; c.globalAlpha = a0 * 0.38;
  for (const gold of [false, true]) {
    c.beginPath(); c.strokeStyle = gold ? "#ffe07a" : "#ff9a98";
    z.ringe.forEach((r, k) => { if (r.nr > 0 === gold) for (let i = 0; i < 4; i++) { const y = 478 + i * 23, l = 46 - i * 6 + Math.sin(t * 2 + i * 1.9 + k) * 9, m = (z.d < 0 ? BREIT - r.x : r.x) + Math.sin(t * 1.5 + i * 2.3 + k) * 13; c.moveTo(m - l, y); c.quadraticCurveTo(m - l / 2, y - 4, m, y); c.quadraticCurveTo(m + l / 2, y + 4, m + l, y); } });
    c.stroke();
  }
  c.globalAlpha = a0;
}
/** Funkeln auf goldenen Windungen, nasser Schimmer auf den roten */
function glanz(c, z, s, B) {
  z.ringe.forEach((r, k) => {
    for (const [du, ph] of r.nr ? [[0.03, 0], [0.2, 2.1]] : [[0.09, 1]]) {
      const i = scheitel(k + du); if (i >= B.m) return;
      const p = s.calm || z.schau ? 0.8 : Math.max(0, Math.sin(s.t * 1.9 + k * 1.7 + ph)), g = (r.nr ? 15 : 8) * p; if (g < 2) continue;
      c.fillStyle = "#fff"; c.beginPath(); star(X[i] - 6, Y[i] - 8, g, g * 0.2, 4)(c); c.fill();
    }
  });
}

/** Wegweiser: Pfeile zeigen den Kopfball in den nächsten Ring, der Lichtkegel auf dem Steg, wo man dafür steht */
function weg(c, z, s) {
  if (!(z.naechst >= 0) || z.fest > 0 || s.st?.ph !== "play") return;
  const r = z.ringe[z.naechst], g = ballG(s.st), auf = Math.sqrt(450 / g), a = clamp((z.kopf - 0.12) / 0.2, 0, 1), lauf = s.calm ? 0 : (s.t * 1.6) % 1; if (a <= 0) return;
  c.save(); c.lineCap = c.lineJoin = "round"; c.globalAlpha *= a;
  // Standplatz: Lichtkegel auf einer leuchtenden Scheibe mit zwei Schuhabdrücken, grün, sobald man richtig steht
  const p = s.view?.p[0], da = p && Math.abs(p.x - z.steh) < 34, [hell, satt, rgb] = da ? ["#d9ffe9", "#2fd98a", "120,255,190"] : ["#fff7c2", "#ffd92e", "255,240,130"], puls = s.calm ? 1 : 1 + 0.05 * Math.sin(s.t * 6);
  c.save(); c.translate(z.steh, VORN - 28);
  c.fillStyle = lin(c, -190, 0, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},.75)`]]); c.beginPath(); c.moveTo(-34, -190); c.lineTo(34, -190); c.lineTo(84, 0); c.ellipse(0, 0, 84, 27, 0, 0, Math.PI); c.closePath(); c.fill();
  c.scale(puls, puls); shape(c, ell(0, 0, 84, 27), satt, INK, 6); shape(c, ell(0, -1, 68, 20), hell, null);
  for (const d of [-1, 1]) for (const [y, rx, ry] of [[-6, 11, 8], [10, 8, 5]]) shape(c, ell(d * 18 + (y < 0 ? d * 2 : 0), y, rx, ry), INK, null);
  c.restore();
  for (let i = 0; i < 9; i++) {
    const t = (0.12 + (i + lauf) * 0.15) * auf, px = z.land + z.wurf * t, py = 262 + g * (t - auf) ** 2 / 2;
    if (Math.abs(px - r.x) < 34 && Math.abs(py - r.y) < 50) break;
    c.save(); c.translate(px, py); c.rotate(Math.atan2(g * (t - auf), z.wurf)); c.globalAlpha *= clamp((i + lauf) * 1.5, 0, 1);
    c.beginPath(); c.moveTo(-6, -10); c.lineTo(6, 0); c.lineTo(-6, 10); for (const [w, col] of [[12, INK], [6.5, "#ffd92e"]]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.restore();
  }
  c.restore();
}

/** Alles, was sich hinter dem Spieler bewegt */
function kulisse(c, s) {
  const z = s.z || SCHAU, B = s.view?.b || { x: 700, y: 250 }, x0 = s.x0 / (W / BREIT) - 40, x1 = s.x1 / (W / BREIT) + 40, froh = z.fest > 0 && !(s.st?.ph === "cd");
  if (!s.nurSchlange) { wellen(c, s, Math.max(x0, -900), Math.min(x1, 2300)); boot(c, s); }
  schlange(c, s, z, B); weg(c, z, s);
  moewe(c, s, 22, 0, froh, B.x, B.y); moewe(c, s, BREIT - 22, 1, froh, B.x, B.y); krabbe(c, s, froh, B.x, B.y);
}

// ---------- Vor dem Ball ----------
/** Vordere Hälften der Windungen über dem Ball: so fliegt er hindurch. Der Spieler bleibt davor */
function hindurch(c, b, s) {
  const z = s.z; if (!letzte.m) return;
  const bx = z.d < 0 ? BREIT - b.x : b.x, nah = i => T[i] >= 0 && T[i] < 1.5 && U[i] <= letzte.n - 0.75 && Math.abs(X[i] - bx) < 70 && Math.abs(Y[i] - b.y) < 70;
  c.beginPath(); c.arc(b.x, b.y, b.r + 5, 0, TAU); c.clip();
  const p = s.view.p[0]; if (Math.hypot(p.x - b.x, p.y - b.y) < 110) { c.beginPath(); c.rect(b.x - 60, b.y - 60, 120, 120); c.arc(p.x, p.y, 58, 0, TAU); c.clip("evenodd"); }
  if (z.d < 0) { c.translate(BREIT, 0); c.scale(-1, 1); }
  const an = anteile(z);
  for (let i = 0; i < letzte.m; i++) if (nah(i)) { const g = goldig(an, U[i]); let j = i; while (j + 1 < letzte.m && nah(j + 1) && goldig(an, U[j + 1]) === g) j++; if (j > i) stueck(c, i, j, g ? GOLD : ROT, true, s.fein); i = j; }
}
/** Frisch goldener Ring: Sterne sprühen vom Reifen weg; ab dem zweiten in einem Flug steht da, der wievielte es ist */
function jubel(c, z, s) {
  z.ringe.forEach(r => {
    const u = r.seit / 0.55; if (!r.nr || u >= 1 || s.calm) return; c.save(); c.translate(r.x, r.y); c.globalAlpha = clamp((1 - u) * 2, 0, 1);
    c.strokeStyle = "#fff6b8"; c.lineWidth = 10 * (1 - u); c.beginPath(); c.ellipse(0, 0, 60 + 70 * eo(u), 84 + 70 * eo(u), 0, 0, TAU); c.stroke();
    for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.3, d = 1 + 0.75 * eo(u); shape(c, star(Math.cos(a) * 70 * d, Math.sin(a) * 92 * d, 19 * (1 - u * 0.5), 8.5 * (1 - u * 0.5), 5, a + u * 3), i % 2 ? "#fff" : "#ffd23a", INK, 3); }
    c.restore();
  });
  const r = z.ringe.reduce((a, q) => (q.nr && q.seit < a.seit ? q : a), { seit: 0.9 }); if (z.flug < 2 || r.seit >= 0.9) return;
  c.globalAlpha = clamp((0.9 - r.seit) / 0.2, 0, 1); bigText(c, "x" + z.flug, r.x, r.y - 30 - (s.calm ? 0 : 50 * r.seit), 70, COL.gold, 0, s.calm ? 1 : back(r.seit / 0.2)); c.globalAlpha = 1;
}

// ---------- Anzeige ----------
function text(c, w, x, y, g, col, rand = 0) { c.font = `${g}px ${displayFont()}`; c.lineJoin = "round"; if (rand) { c.lineWidth = rand; c.strokeStyle = INK; c.strokeText(w, x, y); } c.fillStyle = col; c.fillText(w, x, y); }
const pille = (c, x, y, w, h = 56) => { c.fillStyle = "rgba(0,20,50,.28)"; c.beginPath(); box(x + 2, y + 5, w, h, 20)(c); c.fill(); shape(c, box(x, y, w, h, 20), "rgba(13,34,78,.94)", INK, 4); };
function leiste(c, s) {
  const z = s.z, y = s.oben - 56, x = W / 2 - 545, X1 = W / 2 + 545 - 138, m = y + 29, rek = s.st.rules.rekord || 0, eng = z.t <= 5 && !z.fest, jung = Math.min(9, ...z.ringe.filter(r => r.nr).map(r => r.seit)), k = s.calm ? 1 : 1 + 0.28 * clamp(1 - jung / 0.3, 0, 1); c.textBaseline = "middle";
  // Ringe und Rekord
  pille(c, x, y, rek ? 176 : 146, rek ? 92 : 56); c.save(); c.translate(x + (rek ? 50 : 38), m); c.scale(k, k); c.lineWidth = 15; c.strokeStyle = INK; c.beginPath(); c.ellipse(0, 0, 13, 16, 0.25, 0, TAU); c.stroke(); c.lineWidth = 8; c.strokeStyle = "#ffc626"; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = "#fff6c4"; c.beginPath(); c.ellipse(-1, -1, 13, 16, 0.25, 2.6, 4.6); c.stroke(); c.restore();
  c.textAlign = "center"; c.save(); c.translate(x + (rek ? 114 : 98), m + 1); c.scale(k, k); text(c, String(z.punkte), 0, 0, 38, rek && z.punkte > rek ? "#7ff5d2" : COL.gold); c.restore();
  if (rek) { c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(x + 14, y + 55, 148, 2.5); text(c, trn("modus.rekord", { n: Math.max(rek, z.punkte) }), x + 88, y + 74, 24, "#d6ecff"); }
  // Restzeit; beim Wechsel steht sie
  pille(c, X1, y, 138); const p = eng && !s.calm ? 1 + 0.12 * (z.t % 1) : 1;
  c.save(); c.translate(X1 + 32, m); c.scale(p, p); shape(c, ell(0, 0, 16), "#fff", INK, 3); c.fillStyle = eng ? "#ff5f6d" : z.fest ? "#ffc626" : "#22b8c8"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 13, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(z.t / 45, 0, 1)); c.fill(); c.restore();
  text(c, "0:" + String(Math.ceil(z.t)).padStart(2, "0"), X1 + 90, m + 1, 30, eng ? "#ff9a9c" : "#fff");
}

const SPIELT = { koepfe: ["nala", "yuki"], bots: [3, null] };
export default () => ({
  bg(b, R) { eigen(b, k => hintergrund(b, R.x0 / k - 10, R.x1 / k + 10, G + (R.y0 - G) / k - 10, G + (R.y1 - G) / k + 10)); },
  mid(c, s) {
    if (s.still && !s.st) return;   // niedrige Grafik: im Hintergrund nur Himmel, Meer und Steg, alles Lebende kommt je Bild dazu
    eigen(c, () => kulisse(c, { fein: true, schau: !s.z, ...s, st: s.st || {} }));
  },
  lite(c, s) { eigen(c, () => kulisse(c, s)); },
  // in Ringels Backen ist der Ball nicht zu sehen
  ball: (c, b, s) => (s.z.fest > MAUL && s.z.fest <= SCHNAPP && !s.calm) || (s.st.ph === "cd" && !s.calm && wechsel(s.z, s).q < 1),
  amBall(c, b, s) {
    const z = s.z; if (z.fest > MAUL && z.fest <= SCHNAPP) return;
    if (z.fest > 0 && z.fest <= MAUL) {   // liegt zwischen den Kiefern
      if (wechsel(z, s).q < 1) return;
      if (z.d < 0) { c.translate(BREIT, 0); c.scale(-1, 1); } c.translate(...kopfOrt(z, s)); if (!s.calm) c.rotate(Math.sin(s.t * 1.5) * 0.035); kopf(c, miene(z, s, b, wechsel(z, s)), true); return;
    }
    const rand = (dick, a) => { c.globalAlpha = a; c.strokeStyle = "#fffef2"; c.lineWidth = dick; c.beginPath(); c.arc(b.x, b.y, b.r + 2.4, 0, TAU); c.stroke(); };
    rand(3.4, 1); c.save(); hindurch(c, b, s); c.restore(); rand(2.8, 0.6);   // Umriss bleibt auch hinter einer Windung sichtbar
  },
  vorn(c, s) { jubel(c, s.z, s); },
  anzeige(c, s) { leiste(c, s); return true; },
  ereignis(e, fx, s) {
    const wer = e.k.slice(15), z = s.z;
    if (wer === "gold") fx.shake(3);
    if (wer === "voll") fx.shake(6);
    if (wer === "boden") fx.burst("dust", e.x, G, { n: 12, col: "rgba(255,240,205,.8)" });
    if (wer === "kopf") fx.burst("head", e.x, e.y + 20);
    if (wer === "auf" && z.runde <= 3) fx.callout(trn("modus.ringelschlange." + (z.runde < 3 ? "laenger" : "wackelt")), COL.gold, "", 0.85, 0.8);
  },
  szenen: [
    { name: "lauf", w: SPIELT, bild: 170, takte: 900 },
    { name: "gold", stelle: st => stellung(st, [1, 0, 0], { punkte: 1, t: 41 }, [560, 585], [590, 420, 170, -560]), bild: 27, takte: 110 },
    { name: "treppe", w: SPIELT, stelle: st => runde(st, 1, { punkte: 3, t: 37 }), bild: 330, takte: 420 },
    { name: "welle", w: SPIELT, stelle: st => runde(st, 2, { punkte: 7, t: 31 }), bild: 420, takte: 480 },
    { name: "voll", stelle: st => stellung(st, [1, 2, 0], { punkte: 2, t: 38 }, [830, 585], [845, 400, 60, -500]), bild: 30, takte: 230 },
    { name: "taucht", stelle: st => { stellung(st, [1, 2, 3], { punkte: 3, t: 38, fest: SCHNAPP - 0.2 }, [330, 585], [0, 0, 0, 0]); st.b.x = st.ix.arena.x; st.b.y = st.ix.arena.y; }, bild: 12, takte: 100 },
    { name: "platsch", stelle: st => stellung(st, [1, 2, 0], { punkte: 2, t: 26 }, [330, 585], [700, 520, 90, 500]), bild: 34, takte: 130 },
    { name: "endspurt", w: SPIELT, stelle: st => runde(st, 3, { punkte: 21, t: 8 }), bild: 380, takte: 540 },
  ],
});
/** Stellung für das Labor: goldene Ringe (nr) der ersten Schlange, Werte in z, Spieler [x, y], Ball [x, y, vx, vy] */
function stellung(st, nr, mehr, [x, y], [bx, by, vx, vy]) {
  const z = st.ix.arena; nr.forEach((n, i) => { z.ringe[i].nr = n; }); Object.assign(z, { fest: 0, dran: true }, mehr); st.rules.rekord = 26;
  Object.assign(st.p[0], { x, y, onG: true, vy: 0 }); Object.assign(st.b, { x: bx, y: by, vx, vy, ghost: 0 });
}
/** Beginn einer Runde: Die Schlange kommt gerade aus dem Wasser */
function runde(st, n, mehr) { Object.assign(st.ix.arena, { runde: n - 1, fest: TAUCH + 0.001 }, mehr); st.rules.rekord = 26; }
