// Steinzeit-Erfinder: Ocker, Lehmrot und Türkis. Grundbausteine: rundes Gestein, Zottelfell, Knochen, Lederbänder und
// Höhlenmalerei. Das Mammut (von vorn und von der Seite) und der Höhlenmaler ziehen sich durch alle Teile.
import * as K from "../kit.js";
import { charById } from "/js/content/config.js";
const { COL, FT, G, INK, M, TAU, W, at, aus, back, blobOut, blob, box, clamp, einmal, ell, eo, feld, glow, headClip, inside, lin, linX, mix, poly, rng, shade, shape, smooth, strich, streu } = K;

// ---------- Farben ----------
const OCK = "#e3a243", OCKH = "#f8cf7a", OCKD = "#a9662b", LEH = "#c9512f", LEHH = "#ec8152", LEHD = "#86301f", TUE = "#1fb5ae", TUEH = "#86ecdc", TUED = "#0d7681", SAND = "#f6e0b4", KNO = "#fff4da", KNOS = "#dcc199";
const FELL = "#9a5a2c", FELLH = "#d79a52", FELLD = "#5c311d", HOLZ = "#a8683a", HOLZH = "#cf9152", HOLZD = "#6e3d22", MAL = "#7d2a1c", FELS = "#cda878", FELSH = "#ecd2a2", FELSD = "#93694a", GOLD = "#ffd23f";

// ---------- Grundformen ----------
const zug = (q, P, zu = true) => { P.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); if (zu) q.closePath(); };
/** Glatte geschlossene Kurve durch die Punkte, n Stützstellen */
function runde(pts, n) {
  const a = [], m = pts.length; for (let k = 0; k < n; k++) { const u = k / n * m, i = Math.floor(u), f = u - i, p = j => pts[(i + j + m) % m], [A, B, C, D] = [p(-1), p(0), p(1), p(2)]; a.push([0, 1].map(d => 0.5 * (2 * B[d] + (C[d] - A[d]) * f + (2 * A[d] - 5 * B[d] + 4 * C[d] - D[d]) * f * f + (3 * B[d] - A[d] - 3 * C[d] + D[d]) * f ** 3))); }
  return a;
}
/** Zottelrand: im Uhrzeigersinn um die Punkte, d = Länge der Zotteln, h = wie stark sie hängen */
const fell = (pts, n, d, h = 0.45) => { const P = runde(pts, n); return q => {
  q.moveTo(...P[0]); for (let i = 0; i < n; i++) { const [x, y] = P[i], [x2, y2] = P[(i + 1) % n], l = Math.hypot(x2 - x, y2 - y) || 1, nx = (y2 - y) / l, ny = -(x2 - x) / l, D = d * (0.75 + 0.5 * streu(i + 1)[0]); q.quadraticCurveTo((x + x2) / 2 + nx * D * 0.9, (y + y2) / 2 + ny * D * 0.9, x2 + nx * D * 0.8, y2 + ny * D * 0.8 + D * h); q.lineTo(x2, y2); } q.closePath(); }; };
/** kurze Fellstriche */
const haare = (c, l, w, col) => { c.beginPath(); for (const [x, y, s, r] of l) { c.moveTo(x, y); c.quadraticCurveTo(x + r * s * 0.4, y + s * 0.6, x + r * s, y + s); } strich(c, w, col); };
/** runder Fels aus Ecken mit Licht oben links */
function fels(c, pts, f = FELS, lw = 6, n = 40) { const P = runde(pts, n), q = z => zug(z, P), ys = P.map(p => p[1]), xs = P.map(p => p[0]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs); shape(c, q, f, INK, lw); inside(c, q, () => { const w = x1 - x0, h = y1 - y0; c.fillStyle = shade(f, -0.22); c.beginPath(); c.ellipse(x0 + w * 0.62, y1 + h * 0.12, w * 0.75, h * 0.42, -0.1, 0, TAU); c.fill(); c.fillStyle = shade(f, 0.38); c.beginPath(); c.ellipse(x0 + w * 0.36, y0 + h * 0.02, w * 0.46, h * 0.2, -0.12, 0, TAU); c.fill(); }); shape(c, q, null, INK, lw); }
/** Knochen von -l bis l, gebogen um b */
const knochenPfad = (l, d, b = 0) => q => { const k = d * 0.95; q.moveTo(-l + k * 0.4, -d * 0.55); q.quadraticCurveTo(0, -d * 0.5 + b, l - k * 0.4, -d * 0.55); q.bezierCurveTo(l - k * 0.5, -d * 1.9, l + k * 1.1, -d * 1.8, l + k * 0.75, -d * 0.15); q.bezierCurveTo(l + k * 1.5, d * 1.4, l - k * 0.4, d * 1.9, l - k * 0.4, d * 0.55); q.quadraticCurveTo(0, d * 0.6 + b, -l + k * 0.4, d * 0.55); q.bezierCurveTo(-l + k * 0.4, d * 1.9, -l - k * 1.5, d * 1.4, -l - k * 0.75, -d * 0.15); q.bezierCurveTo(-l - k * 1.1, -d * 1.8, -l + k * 0.5, -d * 1.9, -l + k * 0.4, -d * 0.55); q.closePath(); };
function knochen(c, l, d, b = 0, lw = 5) { const p = knochenPfad(l, d, b); shape(c, p, lin(c, -d * 1.5, d * 1.5, [[0, "#ffffff"], [0.45, KNO], [1, KNOS]]), INK, lw); c.beginPath(); c.moveTo(-l * 0.6, -d * 0.05 + b * 0.3); c.quadraticCurveTo(0, b * 0.52, l * 0.35, b * 0.4); strich(c, d * 0.16, "rgba(150,105,60,.35)"); }
/** Flamme, Fuß bei 0,0 */
function flamme(c, h, t, lw = 5) { const w = Math.sin(t * 9) * h * 0.08; for (const [k, col, l] of [[1, "#f2622a", lw], [0.68, "#ffb02e", 0], [0.38, "#fff0a8", 0]]) shape(c, q => { q.moveTo(0, 0); q.bezierCurveTo(-h * 0.52 * k, -h * 0.08 * k, -h * 0.42 * k, -h * 0.5 * k, -h * 0.12 * k + w * 0.4, -h * 0.66 * k); q.quadraticCurveTo(-h * 0.08 * k, -h * 0.5 * k, h * 0.02 * k, -h * 0.52 * k); q.quadraticCurveTo(-h * 0.02 * k + w, -h * 0.8 * k, h * 0.14 * k + w, -h * k); q.bezierCurveTo(h * 0.2 * k, -h * 0.66 * k, h * 0.56 * k, -h * 0.3 * k, 0, 0); q.closePath(); }, col, l ? INK : null, l); }
/** Strichmännchen der Höhlenmalerei, Füße bei 0,0, etwa 60 hoch */
const HALT = {
  steh: { a: [[-12, -24], [12, -24]], b: [[-8, 0], [8, 0]] }, lauf: { a: [[-15, -26], [15, -32]], b: [[-17, -3], [15, -2]], n: 5 }, lauf2: { a: [[-10, -20], [14, -24]], b: [[-6, -10], [6, 0]], n: 5 }, schuss: { a: [[-17, -36], [12, -30]], b: [[-6, 0], [22, -12]], n: -4 },
  jubel: { a: [[-17, -58], [17, -58]], b: [[-9, 0], [9, 0]] }, staunt: { a: [[-3, -45], [3, -45]], b: [[-7, 0], [7, 0]], e: 13 }, sprung: { a: [[-18, -56], [18, -56]], b: [[-14, -8], [14, -8]] },
};
function mann(c, x, y, s, h = "steh", col = MAL, o = {}) { at(c, x, y, o.rot || 0, s * (o.f ? -1 : 1), () => {
  const H = HALT[h], n = H.n || 0; c.beginPath(); c.moveTo(0, -20); c.lineTo(n, -42); for (const [u, v] of H.b) { c.moveTo(0, -20); c.quadraticCurveTo(u * 0.75, -13, u, v); } H.a.forEach(([u, v], i) => { const f = i ? 1 : -1; c.moveTo(n, -38); if (H.e) { c.lineTo(n + f * H.e, -36); c.lineTo(n + u, v); } else c.quadraticCurveTo(n + u * 0.7, -34, n + u, v); }); strich(c, o.w || 5.5, col);
  c.fillStyle = col; c.beginPath(); c.arc(n, -50, 8.5, 0, TAU); c.fill(); if (o.haar) { c.beginPath(); for (const a of [-2.3, -1.57, -0.8]) { c.moveTo(n, -50); c.lineTo(n + Math.cos(a) * 17, -50 + Math.sin(a) * 17); } strich(c, 4, col); }
}, s); }
const punkt = (c, x, y, r, col = MAL) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const torBild = (c, x, y, s, col = MAL) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 52 * s); c.lineTo(x + 40 * s, y - 52 * s); c.lineTo(x + 40 * s, y); for (const k of [1, 2]) { c.moveTo(x + k * 13 * s, y - 50 * s); c.lineTo(x + k * 13 * s, y); c.moveTo(x, y - k * 17 * s); c.lineTo(x + 40 * s, y - k * 17 * s); } strich(c, 3.6 * s, col); };
/** Handabdruck */
function handab(c, x, y, s, col, rot = 0, sy = 1) { c.save(); c.translate(x, y); c.scale(s, s * sy); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 15, 17, 0, 0, TAU); c.fill(); for (const [a, l] of [[-2.55, 21], [-1.95, 29], [-1.6, 32], [-1.25, 30], [-0.88, 25]]) { c.beginPath(); c.ellipse(Math.cos(a) * l, Math.sin(a) * l, 11, 4.6, a, 0, TAU); c.fill(); } c.restore(); }
/** Rad aus Stein, von vorn */
function rad(c, r, lw = 6, loch = 0.27, f = FELS) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.moveTo(r * loch, 0); c.arc(0, 0, r * loch, 0, TAU, true); c.fillStyle = lin(c, -r, r, [[0, shade(f, 0.4)], [0.5, f], [1, shade(f, -0.25)]]); c.fill(); strich(c, lw, INK); c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); strich(c, lw * 0.6, shade(f, -0.28)); c.beginPath(); c.arc(0, 0, r * 0.9, 3.4, 4.6); strich(c, lw * 0.9, "rgba(255,255,255,.65)"); }
/** viereckiges Rad */
function eckrad(c, r, rot, lw = 5) { at(c, 0, 0, rot, 1, () => { shape(c, box(-r, -r, 2 * r, 2 * r, r * 0.16), lin(c, -r, r, [[0, FELSH], [1, FELS]]), INK, lw); shape(c, box(-r * 0.68, -r * 0.68, r * 1.36, r * 1.36, r * 0.1), null, FELSD, lw * 0.7); shape(c, ell(0, 0, r * 0.24), HOLZ, INK, lw * 0.8); }); }
/** Karren mit viereckigen Rädern; Fahrgestell bei 0,0 = Boden Mitte, holpert mit w */
function karren(c, w = 0, lw = 5, last = true) {
  const r = 32, hoch = a => r * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))), h1 = hoch(w), h2 = hoch(w + 0.5), nei = Math.atan2(h1 - h2, 104);
  c.beginPath(); c.moveTo(74, -62 - h2 * 0.3); c.lineTo(150, -98); strich(c, 13 + lw, INK); strich(c, 13 - lw * 0.4, HOLZ);
  at(c, 0, -(h1 + h2) / 2, nei, 1, () => { if (last) for (const [x, y, a] of [[-38, -52, 24], [8, -56, 28], [44, -48, 20]]) shape(c, ell(x, y, a), lin(c, y - a, y + a, [[0, TUEH], [1, TUED]]), INK, lw); shape(c, q => { q.moveTo(-88, -50); q.lineTo(86, -50); q.lineTo(74, 2); q.lineTo(-76, 2); q.closePath(); }, lin(c, -50, 2, [[0, HOLZH], [1, HOLZ]]), INK, lw); c.beginPath(); c.moveTo(-82, -24); c.lineTo(80, -24); for (const x of [-46, 0, 44]) { c.moveTo(x, -48); c.lineTo(x, 0); } strich(c, 3.5, HOLZD); });
  at(c, -52, -h1, 0, 1, () => eckrad(c, r, w, lw)); at(c, 52, -h2, 0, 1, () => eckrad(c, r, w + 0.5, lw));
}
/** Punkte und Richtung auf einer kubischen Bahn */
const kub = (B, u) => { const v = 1 - u; return [0, 1].map(d => v ** 3 * B[0][d] + 3 * v * v * u * B[1][d] + 3 * v * u * u * B[2][d] + u ** 3 * B[3][d]); };
/** Rüssel entlang B; liefert die Spitze. dick: Beule bei 0..1 */
function ruessel(c, B, w0, w1, o = {}) {
  const lw = o.lw || 6, L = [], R = [], N = 34, col = o.col || FELL; let e; const bu = u => (o.dick === undefined ? 0 : (o.beule || 34) * Math.exp(-(((u - o.dick) / 0.12) ** 2)));
  for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = kub(B, u), [x1, y1] = kub(B, Math.max(0, u - 0.01)), [x2, y2] = kub(B, Math.min(1, u + 0.01)), d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d, w = mix(w0, w1, Math.min(1, u * 1.15)) + bu(u) + (u > 0.9 ? (u - 0.9) * w1 * 3 : 0); L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); e = { x, y, a: Math.atan2(y2 - y1, x2 - x1), w }; }
  const p = q => zug(q, [...L, ...[...R].reverse()]); if (o.pfad) return p; if (o.rand) shape(c, p, null, o.rand, lw * 4.4);
  shape(c, p, col, INK, lw * 1.7); shape(c, p, col, null); inside(c, p, () => { c.beginPath(); zug(c, R.map(([x, y], i) => [mix(x, L[i][0], 0.13), mix(y, L[i][1], 0.13)]), false); strich(c, w0 * 0.5, o.schatt || FELLD); c.beginPath(); zug(c, L.map(([x, y], i) => [mix(x, R[i][0], 0.2), mix(y, R[i][1], 0.2)]), false); strich(c, w0 * 0.22, o.licht || FELLH);
    c.beginPath(); for (let i = 5; i < N - 1; i += 3) { const [a, b] = [L[i], R[i]], [m, n] = [(L[i + 1][0] + R[i + 1][0]) / 2, (L[i + 1][1] + R[i + 1][1]) / 2]; c.moveTo(...a); c.quadraticCurveTo(m, n, ...b); } strich(c, lw * 0.6, o.schatt || FELLD); });
  at(c, e.x, e.y, e.a, 1, () => { shape(c, ell(0, 0, e.w * 0.42, e.w * 1.04), "#e2a07c", INK, lw * 0.95); c.fillStyle = "#5a1d1a"; for (const f of [-1, 1]) { c.beginPath(); c.ellipse(e.w * 0.06, f * e.w * 0.42, e.w * 0.18, e.w * 0.28, 0, 0, TAU); c.fill(); } });
  return e;
}

// ---------- Mammut von vorn, sitzend: Fuß bei 0,0, etwa 440 hoch ----------
const RL = [[0, -236], [-26, -96], [-150, -84], [-206, -206]], RR = [[0, -236], [-4, 34], [142, -8], [284, -306]], RU = [[0, -236], [8, -170], [-14, -90], [34, -48]];
const RMIX = (A, B, k) => A.map((p, i) => [mix(p[0], B[i][0], k), mix(p[1], B[i][1], k)]);
const MK = fell([[0, -352], [120, -330], [216, -232], [262, -96], [226, -30], [110, -26], [-110, -26], [-226, -30], [-262, -96], [-216, -232], [-120, -330]], 34, 26, 0.5), MKOPF = fell([[0, -446], [74, -424], [118, -350], [136, -262], [112, -186], [52, -160], [-52, -160], [-112, -186], [-136, -262], [-118, -350], [-74, -424]], 30, 17, 0.4);
function mammut(c, o = {}) {
  const { t = 0, r = RU, backe = 0, augen = "auf", locke = 0, nick = 0, blick = 0, lw = 6, dick, dunkel = 0 } = o;
  if (o.sonne) inside(c, box(-600, -800, 1200, 752, 0), () => { shape(c, MK, null, o.sonne, lw * 5); at(c, 0, nick * 40, 0, 1, () => shape(c, MKOPF, null, o.sonne, lw * 5)); });
  shape(c, MK, lin(c, -350, 0, [[0, FELLH], [0.3, FELL], [1, FELLD]]), INK, lw * 1.2);
  haare(c, [[-196, -206, 44, -0.5], [-222, -128, 46, -0.35], [-150, -262, 36, -0.5], [196, -206, 44, 0.5], [222, -128, 46, 0.35], [150, -262, 36, 0.5]], 6, FELLD); haare(c, [[-176, -244, 34, -0.5], [-206, -166, 40, -0.4], [180, -244, 34, 0.5], [208, -166, 40, 0.4]], 5, "#dfab70");
  // Fußsohlen und Vorderbeine
  for (const f of [-1, 1]) { at(c, f * 184, -48, f * 0.14, 1, () => { shape(c, fell([[0, -62], [58, -40], [66, 14], [40, 50], [-40, 50], [-66, 14], [-58, -40]], 16, 11, 0.2), FELL, INK, lw); shape(c, ell(0, 0, 48, 45), "#e0a07a", INK, lw * 0.8); shape(c, ell(0, 10, 25, 21), "#c87e5a", null); for (const x of [-26, 0, 26]) shape(c, ell(x, -34 + Math.abs(x) * 0.18, 11, 9), KNO, INK, lw * 0.65); }); }
  for (const f of [-1, 1]) at(c, f * 76, 0, 0, 1, () => { shape(c, fell([[0, -190], [46, -170], [48, -80], [50, -14], [36, 4], [-36, 4], [-50, -14], [-48, -80], [-46, -170]], 20, 10, 0.6), linX(c, -50, 50, [[0, FELL], [0.5, "#a3663a"], [1, FELLD]]), INK, lw); for (const x of [-27, 0, 27]) shape(c, ell(x, -6, 13, 10), KNO, INK, lw * 0.7); haare(c, [[-14, -78, 30, 0.1], [12, -60, 26, -0.1]], 5, FELLD); });
  if (o.bauch) o.bauch();
  at(c, 0, -190, nick * 0.05, 1, () => { c.translate(0, 190 + nick * 40);
    for (const f of [-1, 1]) at(c, f * 128, -318, f * (0.25 + 0.12 * Math.sin(t * 2.2) + locke * -0.5), 1, () => { shape(c, fell([[0, -34], [f * 40, -30], [f * 66, 10], [f * 50, 58], [f * 12, 48], [-f * 6, 10]].slice()[f > 0 ? "slice" : "reverse"](), 14, 10, 0.6), FELL, INK, lw); shape(c, ell(f * 30, 12, 17, 26, -f * 0.3), "#e0a07a", null); });
    if (o.sonne) { shape(c, MKOPF, null, "#f3bf74", lw * 3.4); }
    shape(c, MKOPF, lin(c, -440, -160, [[0, "#d8a062"], [0.35, "#ab6d3f"], [1, FELL]]), INK, lw * 1.2);
    haare(c, [[-92, -360, 34, -0.3], [-112, -300, 30, -0.2], [92, -360, 34, 0.3], [112, -300, 30, 0.2]], 5.5, FELLD); haare(c, [[-72, -392, 30, -0.4], [70, -394, 30, 0.4], [-104, -332, 26, -0.3], [104, -334, 26, 0.3]], 5, "#edc188");
    // Stoßzähne
    for (const f of [-1, 1]) shape(c, q => { q.moveTo(f * 50, -196); q.bezierCurveTo(f * 58, -104, f * 150, -92, f * 192, -188); q.quadraticCurveTo(f * 190, -196, f * 182, -194); q.bezierCurveTo(f * 146, -138, f * 104, -146, f * 100, -206); q.closePath(); }, lin(c, -200, -110, [[0, KNO], [0.5, "#fff"], [1, KNOS]]), INK, lw);
    // Backen
    for (const f of [-1, 1]) { const R = 46 + backe * 34; shape(c, ell(f * (72 + backe * 22), -222, R, R * 0.92), lin(c, -260, -170, [[0, "#c68a55"], [1, "#9d6038"]]), INK, lw); c.fillStyle = `rgba(255,110,90,${0.35 + backe * 0.35})`; c.beginPath(); c.ellipse(f * (80 + backe * 26), -222, R * 0.5, R * 0.36, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(f * (72 + backe * 22), -222, R * 0.7, f > 0 ? -1.2 : 3.5, f > 0 ? -0.4 : 4.3); strich(c, 6, "rgba(255,225,180,.7)"); }
    // Augen
    for (const f of [-1, 1]) { const x = f * 50, y = -304; if (augen === "auf" || augen === "halb") { shape(c, ell(x, y, 25, 29), "#fff", INK, lw); c.fillStyle = INK; c.beginPath(); c.arc(x + blick * 10, y + 3, 13, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + blick * 10 + 5, y - 3, 4.6, 0, TAU); c.fill(); if (augen === "halb") inside(c, ell(x, y, 25, 29), () => { shape(c, box(x - 30, y - 40, 60, 40, 0), "#ab6d3f", INK, lw); }); }
      else { c.beginPath(); if (augen === "zu") { c.moveTo(x - f * -22, y - 18); c.lineTo(x - f * 18, y); c.lineTo(x + f * 22, y + 17); } else if (augen === "schlaf") c.arc(x, y - 6, 21, 0.15 * Math.PI, 0.85 * Math.PI); else c.arc(x, y + 8, 21, 1.15 * Math.PI, 1.85 * Math.PI); strich(c, lw * 1.5, INK); }
      c.beginPath(); if (augen === "zu") { c.moveTo(x - f * 24, y - 28); c.lineTo(x + f * 22, y - 46); } else { c.moveTo(x - 20, y - 44); c.quadraticCurveTo(x, y - 54, x + 20, y - 44); } strich(c, lw * 2, FELLD); }
    // Stirnlocke: hängt oder fliegt
    const S = [[-44, -34, -70], [-20, -14, -50], [4, 8, -40], [28, 34, -50], [48, 60, -66]]; S.forEach(([x, x2, yy], i) => { const w = Math.sin(t * 7 + i) * 6 * (0.3 + locke), tx = mix(x2 * 1.25, x * 2.3 + w, locke), ty = mix(yy + 88 + w * 0.2, -92 + Math.abs(i - 2) * 16, locke); shape(c, q => { q.moveTo(x - 19, -428 + Math.abs(i - 2) * 5); q.quadraticCurveTo(mix(x2 - 24, x * 1.3 - 20, locke), -432 + ty * 0.5, tx, -432 + ty); q.quadraticCurveTo(mix(x2 + 20, x * 1.5 + 18, locke), -430 + ty * 0.45, x + 19, -428 + Math.abs(i - 2) * 5); q.closePath(); }, i % 2 ? "#dc9d58" : "#efbb7a", INK, lw * 0.9); }); shape(c, ell(2, -430, 48, 13), "#d8a062", null);
    if (o.vorRuessel) o.vorRuessel(); shape(c, ell(0, -232, 42, 34), '#a86a3e', INK, lw * 1.6); const e = ruessel(c, r, 42, 25, { lw: lw * 0.95, dick, col: o.sonne ? "#b87846" : "#a86a3e", rand: o.sonne && "#ffe6a6" }); shape(c, ell(0, -236, 39, 30), '#a86a3e', null); c.beginPath(); c.arc(0, -232, 30, 3.7, 4.9); strich(c, 7, FELLH); haare(c, [[-14, -226, 16, 0.2], [12, -226, 16, -0.2]], 4, FELLD);
  });
}
/** Mammut von der Seite, schaut nach +x, Fuß 0,0, etwa 270 hoch */
const MS = fell([[-20, -212], [70, -196], [110, -120], [90, -58], [0, -46], [-96, -52], [-140, -96], [-126, -168], [-80, -200]], 26, 19, 0.5), MSK = fell([[0, -74], [44, -60], [62, -12], [44, 36], [0, 46], [-44, 28], [-58, -20], [-38, -62]], 20, 12, 0.4);
function mammutSeite(c, o = {}) {
  const { t = 0, gang = 0, lw = 5, r = [[44, 10], [92, 30], [96, 92], [128, 82]], kopf = 0, pup = [0.4, 0.2] } = o, bein = (x, p, h) => { const s = Math.sin(gang + p), y = Math.max(0, Math.cos(gang + p)) * 12; at(c, x + s * 14, -y, s * -0.08, 1, () => { shape(c, fell([[0, -90], [27, -80], [28, -30], [30, -6], [18, 2], [-20, 2], [-30, -6], [-28, -30], [-27, -80]], 14, 7, 0.6), h ? FELLD : FELL, INK, lw); for (const u of [-6, 10, 24]) shape(c, ell(u, -4, 8, 6), KNO, INK, lw * 0.6); }); };
  bein(-58, 3.1, true); bein(66, 0, true);
  c.beginPath(); c.moveTo(-132, -150); c.quadraticCurveTo(-172, -130 + Math.sin(t * 6) * 8, -164, -92); strich(c, 14, INK); strich(c, 7, FELL);
  shape(c, MS, lin(c, -210, -40, [[0, FELLH], [0.4, FELL], [1, FELLD]]), INK, lw * 1.2); haare(c, [[-92, -150, 30, 0], [-60, -110, 34, -0.1], [-20, -150, 30, 0.1], [20, -100, 32, 0], [-104, -100, 26, 0]], 5, FELLD); haare(c, [[-70, -186, 24, -0.2], [-30, -192, 24, 0], [-46, -140, 26, 0]], 4.5, "#dfab70");
  bein(-86, 0, false); bein(34, 3.1, false);
  at(c, 112, -186, kopf, 1, () => {
    shape(c, MSK, lin(c, -74, 46, [[0, "#d8a062"], [0.5, "#ab6d3f"], [1, FELL]]), INK, lw * 1.1);
    ruessel(c, r, 23, 14, { lw: lw * 0.85, col: "#a86a3e" }); shape(c, q => { q.moveTo(24, 24); q.bezierCurveTo(28, 78, 92, 84, 112, 26); q.bezierCurveTo(86, 54, 56, 48, 52, 18); q.closePath(); }, lin(c, 20, 70, [[0, "#fff"], [1, KNOS]]), INK, lw * 0.9);
    shape(c, ell(24, -18, 17, 20), "#fff", INK, lw * 0.9); c.fillStyle = INK; c.beginPath(); c.arc(24 + pup[0] * 9, -18 + pup[1] * 10, 9.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(28 + pup[0] * 9, -22 + pup[1] * 10, 3.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(6, -46); c.lineTo(38, -54); strich(c, lw * 1.6, FELLD);
    for (const [x, u, v] of [[-22, -40, -100], [-4, -8, -112], [14, 26, -104]]) shape(c, q => { q.moveTo(x - 13, -66); q.quadraticCurveTo(u - 14, -90, u, v); q.quadraticCurveTo(u + 8, -86, x + 13, -64); q.closePath(); }, "#efbb7a", INK, lw * 0.8);
    at(c, -34, -8, 0.1 + Math.sin(t * 4) * 0.08, 1, () => { shape(c, fell([[0, -28], [22, -14], [20, 22], [-4, 44], [-28, 26], [-28, -12]], 13, 8, 0.6), FELL, INK, lw); });
  });
}
/** Höhlenmaler: Bart, Fellkleid, Farbnapf. o.arm = Ziel des Pinsels, o.schlaf */
function maler(c, o = {}) {
  const lw = o.lw || 4.5, hf = "#b9774a"; const arm = (x, y, u, v) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + u) / 2 + 6, (y + v) / 2 + 8, u, v); strich(c, 11 + lw * 1.4, INK); strich(c, 11 - lw * 0.3, hf); };
  if (!o.schlaf) for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 10, -22); c.lineTo(f * 11, -4); strich(c, 19, INK); strich(c, 11, hf); shape(c, ell(f * 13 + 3, -3, 11, 6), hf, INK, lw * 0.9); }
  shape(c, fell([[0, -78], [22, -66], [28, -34], [24, -18], [-24, -18], [-28, -34], [-22, -66]], 14, 7, 0.5), TUE, INK, lw); for (const [x, y] of [[-10, -44], [8, -56], [12, -32], [-14, -28]]) shape(c, ell(x, y, 4.4, 3.4), TUED, null);
  const wi = o.wind || 0; if (wi > 0.05) at(c, 0, -98, o.kopf || 0, 1, () => { for (const [y, l, h] of [[-26, 58, -20], [22, 60, -14], [-4, 72, -20]]) shape(c, q => { q.moveTo(8, y - 15); q.bezierCurveTo(34, y - 18, 40, y + h * 0.2, 14 + l * wi, y + h); q.bezierCurveTo(52, y + 12, 34, y + 18, 8, y + 15); q.closePath(); }, "#e9dcc4", INK, lw); });
  if (o.arm) { const [u, v] = o.arm; c.save(); c.translate(u, v); c.rotate(o.pinsel ?? -0.6); c.beginPath(); c.moveTo(-18, 0); c.lineTo(24, 0); strich(c, 11, INK); strich(c, 5, HOLZH); shape(c, q => { q.moveTo(22, -7); q.quadraticCurveTo(38, -8, 46, 0); q.quadraticCurveTo(38, 8, 22, 7); q.closePath(); }, LEH, INK, lw * 0.8); c.restore(); arm(18, -60, u, v); shape(c, ell(u, v, 9), hf, INK, lw * 0.9); }
  at(c, 0, -98, o.kopf || 0, 1, () => { shape(c, fell([[0, -36], [28, -24], [34, 6], [20, 36], [0, 46], [-20, 36], [-34, 6], [-28, -24]], 18, 8, 0.4), "#e9dcc4", INK, lw); shape(c, ell(4, 0, 22, 18), hf, INK, lw * 0.7); shape(c, ell(8, 7, 7, 6), "#cf8c5c", INK, lw * 0.6); c.beginPath(); for (const x of [-4, 16]) { if (o.schlaf) c.arc(x, -5, 5, 0.1 * Math.PI, 0.9 * Math.PI); else c.arc(x, -2, 5, 1.1 * Math.PI, 1.9 * Math.PI); c.moveTo(x + 24, -5); } strich(c, lw * 0.8, INK); c.beginPath(); c.moveTo(-10, 18); c.quadraticCurveTo(6, 28, 20, 17); strich(c, 7, "#e9dcc4"); });
}

// ---------- Arena ----------
const MX = M - 132, MY = FT + 6, TAKT = 4;
/** Takt des Mammuts: ansaugen, Backen füllen, niesen (bei t = 1,86). Alles hängt nur an t. */
function takt(t) {
  const u = ((t % TAKT) + TAKT) % TAKT, rechts = smooth((u - 1.0) / 0.4) * (1 - smooth((u - 3.0) / 0.5)), backe = smooth((u - 0.92) / 0.35) * (1 - smooth((u - 1.86) / 0.12)), nies = smooth((u - 1.84) / 0.05) * (1 - smooth((u - 2.35) / 0.35));
  return { u, rechts, backe, nies, r: RMIX(RMIX(RL, [[0, -236], [0, -110], [20, -60], [60, -100]], Math.sin(rechts * Math.PI) * 0.8), RR, rechts) };
}
const HIN = [[M - 500, 505], [M - 560, -10], [M - 450, -70], [MX - 214, MY - 226]], ZX = M + 540, WEG = [[MX + 286, MY - 310], [M + 336, -142], [M + 470, -116], [ZX, G + 2]];
function ballOrt(t) { const { u } = takt(t); if (u < 0.92) return [...kub(HIN, smooth(u / 0.92) * 0.4 + u / 0.92 * 0.6), 1]; if (u < 1.86) return [MX, MY - 220, 0]; const q = clamp((u - 1.86) / 0.95, 0, 1); if (q === 1) { const v = (u - 2.81) / 1.19; return [mix(ZX, M - 500, v), mix(G + 2, 505, v) - Math.sin(v * Math.PI) * 210, 1]; } return [...kub(WEG, 0.16 + q * 0.84), 1]; }
/** Felsbogen mit rundem Loch */
function felsbogen(b, x, y, w, h, l, col, rand = INK, lw = 6) {
  const P = runde([[-w * 0.36, -h], [w * 0.1, -h * 1.04], [w * 0.42, -h * 0.86], [w * 0.52, -h * 0.4], [w * 0.58, 0], [-w * 0.6, 0], [-w * 0.52, -h * 0.45], [-w * 0.48, -h * 0.8]], 50), loch = [w * 0.02, -h * 0.47];
  at(b, x, y, 0, 1, () => {
    const p = q => { zug(q, P); q.moveTo(loch[0] + l, loch[1]); q.arc(loch[0], loch[1], l, 0, TAU, true); }; shape(b, p, col, rand, lw); b.save(); b.beginPath(); p(b); b.clip();
    for (const [yy, d, k] of [[-0.86, 0.08, 0.28], [-0.62, 0.12, -0.12], [-0.3, 0.14, 0.12], [-0.1, 0.16, -0.18]]) { b.fillStyle = shade(col, k); b.beginPath(); b.moveTo(-w, yy * h); for (let i = 0; i <= 8; i++) b.lineTo(-w + i * w / 4, yy * h + Math.sin(i * 1.7 + yy * 9) * 8); for (let i = 8; i >= 0; i--) b.lineTo(-w + i * w / 4, (yy + d) * h + Math.sin(i * 1.3 + yy * 5) * 8); b.closePath(); b.fill(); }
    b.fillStyle = "rgba(90,25,30,.26)"; b.beginPath(); b.moveTo(w * 0.2, -h * 1.1); b.quadraticCurveTo(w * 0.4, -h * 0.5, w * 0.24, 0); b.lineTo(w, 0); b.lineTo(w, -h * 1.1); b.fill();
    b.beginPath(); b.arc(loch[0], loch[1], l + 11, 0.2, 2.6); strich(b, 20, shade(col, 0.35)); b.beginPath(); b.arc(loch[0], loch[1], l + 9, 3.4, 5.9); strich(b, 16, "rgba(80,20,25,.45)"); b.restore(); b.beginPath(); p(b); strich(b, lw, rand);
  });
}
/** Fellvorhang vor einer Höhle */
function hoehle(b, x, y, w, h, col, auf = 0.3) {
  const p = q => { q.moveTo(x - w / 2, y); q.lineTo(x - w / 2, y - h * 0.55); q.bezierCurveTo(x - w * 0.48, y - h * 1.08, x + w * 0.48, y - h * 1.08, x + w / 2, y - h * 0.55); q.lineTo(x + w / 2, y); q.closePath(); };
  shape(b, p, "#4b1c1e", INK, 6); inside(b, p, () => { glow(b, x + w * 0.1, y - h * 0.2, w * 0.7, "255,160,60", 0.9); for (const f of [-1, 1]) { const br = w * (0.5 - auf * 0.5) + 8; const q0 = f > 0 ? [x + w / 2 - br, x + w / 2 + 8] : [x - w / 2 - 8, x - w / 2 + br]; shape(b, fell([[(q0[0] + q0[1]) / 2, y - h * 1.02], [q0[1], y - h * 0.9], [q0[1], y - h * 0.4], [q0[1] - 4, y - 16], [q0[0] + 4 + (f < 0 ? 0 : 6), y - 16], [q0[0] + (f < 0 ? 0 : 4), y - h * 0.4], [q0[0], y - h * 0.9]], 20, 9, 0.7), col, INK, 5); haare(b, [[(q0[0] + q0[1]) / 2 - 6, y - h * 0.62, 22, 0], [(q0[0] + q0[1]) / 2 + 8, y - h * 0.4, 22, 0]], 4, shade(col, -0.35)); } }); shape(b, p, null, INK, 6);
  knochen(at2(b, x, y - h * 0.93), w * 0.42, 9, 0, 4.5); b.restore();
}
const at2 = (c, x, y, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); return c; };
const busch = (b, x, y, s, col = "#7f9a3c") => { for (const [u, v, r] of [[-22, -14, 20], [20, -13, 19], [0, -24, 25]]) shape(b, ell(x + u * s, y + v * s, r * s), col, INK, 5); for (const [u, v, r] of [[-22, -13, 19], [20, -12, 18], [0, -22, 24]]) shape(b, ell(x + u * s, y + v * s, r * s), col, null); b.fillStyle = shade(col, 0.3); b.beginPath(); b.ellipse(x - 5 * s, y - 34 * s, 13 * s, 7 * s, -0.3, 0, TAU); b.fill(); };
const WX = M + 730, WAND = [[WX - 124, 300], [WX - 132, 130], [WX - 70, 52], [WX + 30, 40], [WX + 124, 84], [WX + 142, 220], [WX + 130, 338], [WX, 346], [WX - 110, 340]];
const arena = {
  bg(b, R) {
    b.lineJoin = b.lineCap = "round"; const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#149a9d"], [0.4, "#5fcfc2"], [0.75, "#f6e3ac"], [1, "#fbc877"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0 + 4);
    glow(b, MX, 60, 620, "255,244,196", 0.95); b.fillStyle = "rgba(255,248,214,.75)"; b.beginPath(); b.arc(MX, 40, 262, 0, TAU); b.fill(); b.fillStyle = "rgba(255,240,186,.9)"; b.beginPath(); b.arc(MX, 40, 236, 0, TAU); b.fill();
    // Wolken, flach und breit
    for (const [x, y, s] of [[M - 560, -196, 1], [M + 650, -200, 0.9], [M + 790, -110, 0.6], [M - 330, -130, 0.6], [M - 830, -90, 0.7]]) at(b, x, y, 0, s, () => { b.fillStyle = "rgba(255,250,228,.92)"; b.beginPath(); b.ellipse(-40, 0, 90, 20, 0, 0, TAU); b.ellipse(30, -16, 62, 24, 0, 0, TAU); b.ellipse(90, 4, 70, 15, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(240,190,130,.35)"; b.beginPath(); b.ellipse(20, 12, 120, 9, 0, 0, TAU); b.fill(); });
    // ferne Tafelberge und Talboden
    const berg = (l, col) => { b.beginPath(); b.moveTo(R.x0, FT); l.forEach(([x, y]) => b.lineTo(x, y)); b.lineTo(R.x1, FT); b.closePath(); b.fillStyle = col; b.fill(); };
    berg([[R.x0, 120], [80, 110], [120, 170], [300, 176], [340, 96], [500, 90], [560, 190], [780, 200], [840, 160], [1000, 158], [1060, 206], [1230, 204], [1270, 110], [1400, 104], [1450, 180], [1600, 176], [1640, 90], [R.x1, 96]], "#a9d5bd");
    berg([[R.x0, 190], [200, 196], [250, 226], [420, 230], [450, 180], [600, 176], [650, 236], [1100, 240], [1150, 190], [1290, 186], [1340, 232], [1540, 236], [R.x1, 200]], "#e8b878");
    b.fillStyle = lin(b, 236, FT, [[0, "#efc27a"], [1, "#d99a55"]]); b.fillRect(R.x0, 236, w, FT - 232);
    // Fluss schlängelt sich durchs ganze Tal
    const fl = q => { q.moveTo(M - 330, 240); q.bezierCurveTo(M - 520, 248, M - 640, 262, M - 470, 276); q.bezierCurveTo(M - 280, 290, M - 120, 292, M - 210, FT); q.lineTo(M + 330, FT); q.bezierCurveTo(M + 250, 300, M + 500, 300, M + 560, 282); q.bezierCurveTo(M + 620, 262, M + 420, 250, M + 330, 240); q.closePath(); };
    shape(b, fl, null, "#fbe2ae", 14); shape(b, fl, lin(b, 240, FT, [[0, "#7fe6d8"], [1, TUE]]), null);
    b.beginPath(); for (const [x, y, l] of [[M - 520, 262, 60], [M - 380, 274, 80], [M - 210, 300, 60], [M + 360, 306, 90], [M + 480, 284, 60], [M + 400, 260, 50]]) { b.moveTo(x, y); b.lineTo(x + l, y); } strich(b, 4, "rgba(255,255,255,.8)");
    for (const [x, y, l] of [[M - 553, 157, 94], [M + 265, 220, 42]]) inside(b, ell(x, y, l), () => { b.fillStyle = lin(b, y - l, y + l, [[0, "#bfe9d6"], [0.5, "#fff0bd"]]); b.fillRect(x - l, y - l, 2 * l, l * 1.1); b.fillStyle = "#b9ddc0"; b.beginPath(); b.moveTo(x - l, y); b.lineTo(x - l, y - 26); b.lineTo(x - 50, y - 30); b.lineTo(x - 26, y - 4); b.lineTo(x + 30, y - 2); b.lineTo(x + 46, y - 44); b.lineTo(x + l, y - 46); b.lineTo(x + l, y + 4); b.fill(); b.fillStyle = "#f0c57c"; b.fillRect(x - l, y - 4, 2 * l, l * 1.2); shape(b, q => { q.moveTo(x + 8, y); q.bezierCurveTo(x - 70, y + 14, x - 60, y + 26, x + 6, y + 34); q.bezierCurveTo(x + 60, y + 44, x + 10, y + 66, x - 70, y + l); q.lineTo(x + 60, y + l); q.bezierCurveTo(x + 120, y + 50, x + 70, y + 30, x + 22, y + 24); q.bezierCurveTo(x - 10, y + 16, x + 10, y + 8, x + 26, y); q.closePath(); }, lin(b, y, y + l, [[0, "#8feadb"], [1, TUE]]), "#fff0c4", 6); });
    felsbogen(b, M - 560, FT - 18, 330, 330, 84, "#d8cdb4", "#8f8f8c", 4); felsbogen(b, M + 262, FT - 44, 160, 140, 36, "#cfd2bd", "#93a39a", 3.5);
    for (const [x, y, s, k] of [[M - 398, FT - 4, 0.8, "#8fa544"], [M + 388, FT - 8, 0.6, "#8fa544"]]) busch(b, x, y, s, k);
    // Felswände am Rand mit Höhlen
    for (const f of [-1, 1]) { const X = v => (f < 0 ? v : W - v), P = runde([[X(-160), -330], [X(20), -310], [X(96), -230], [X(86), -120], [X(138), -20], [X(128), 120], [X(172), 240], [X(182), FT + 8], [X(-160), FT + 8]], 60), p = q => zug(q, P); shape(b, p, "#b04a2c", INK, 7); inside(b, p, () => { for (const [y, h, k] of [[-300, 60, 0.18], [-150, 46, -0.14], [-40, 60, 0.14], [96, 40, -0.16], [200, 60, 0.1]]) { b.fillStyle = shade("#b04a2c", k); b.beginPath(); b.moveTo(X(-200), y); for (let i = 0; i <= 8; i++) b.lineTo(X(-200 + i * 56), y + Math.sin(i * 1.4 + y) * 9); for (let i = 8; i >= 0; i--) b.lineTo(X(-200 + i * 56), y + h + Math.sin(i + y) * 9); b.closePath(); b.fill(); } b.fillStyle = "rgba(70,18,28,.3)"; b.fillRect(f < 0 ? -300 : W - 40, -340, 340, 700); }); shape(b, p, null, INK, 7); }
    hoehle(b, 58, -20, 96, 128, "#d9a25a", 0.36); hoehle(b, 62, 262, 116, 168, FELL, 0.3); hoehle(b, W - 52, -34, 92, 124, FELL, 0.3); 
    handab(b, 118, 60, 0.7, OCKH, 0.2); handab(b, W - 108, 34, 0.7, TUEH, -0.2);
    // Werkstatt der Fehlversuche: Leiter ohne Sprossen
    b.fillStyle = lin(b, 296, FT + 6, [[0, "rgba(140,70,40,0)"], [1, "rgba(140,70,40,.45)"]]); b.fillRect(R.x0, 296, w, FT - 290);
    for (const [x, y, u, v] of [[196, FT + 6, 236, 34], [262, FT + 8, 290, 40]]) { b.beginPath(); b.moveTo(x, y); b.lineTo(u, v); strich(b, 24, INK); strich(b, 13, HOLZ); b.beginPath(); b.moveTo(x - 2, y - 6); b.lineTo(u - 2, v + 4); strich(b, 4, HOLZH); }
    for (const [x, y, u] of [[232, 76, 0], [228, 134, 1], [221, 196, 2], [214, 254, 3]]) for (const k of [0, 1]) { const X = x + k * 55 - (k ? u * 2.4 : 0); b.fillStyle = "#4b1c1e"; b.beginPath(); b.ellipse(X, y, 4.5, 5.5, 0, 0, TAU); b.fill(); }

    // bemalte Felswand rechts
    { const P = runde(WAND, 60), q = z => zug(z, P); shape(b, q, lin(b, 40, 340, [[0, "#ffeec4"], [0.5, "#f4d9a4"], [1, "#e2b678"]]), INK, 7); inside(b, q, () => { b.fillStyle = "rgba(150,80,45,.28)"; b.beginPath(); b.moveTo(WX + 104, 40); b.quadraticCurveTo(WX + 120, 200, WX + 100, 350); b.lineTo(WX + 200, 350); b.lineTo(WX + 200, 40); b.fill(); }); shape(b, q, null, INK, 7); }
    // Boden: heller Lehm mit Kreidelinien und Händen
    K.boden(b, R, "#eec084", "#e9b878", null, "#7a3a22");
    b.fillStyle = lin(b, FT, FT + 46, [[0, "rgba(120,50,30,.42)"], [1, "rgba(120,50,30,0)"]]); b.fillRect(R.x0, FT, w, 46);
    const z = rng(23); for (let i = 0; i < 26; i++) { const y = z(FT + 40, 712), x = K.at3(z(120, W - 120), y); b.beginPath(); b.moveTo(x, y); b.lineTo(x + z(14, 34), y + z(-3, 3)); strich(b, 4, "rgba(170,95,50,.28)"); }
    K.fieldLines(b, "rgba(255,252,240,.5)", R); K.fieldLines(at2(b, 1.5, 1), "rgba(255,252,240,.75)", R); b.restore();
    for (const [x, y, s, c, r] of [[M - 640, 392, 0.8, LEH, -0.2], [M - 590, 400, 0.75, LEH, 0.3], [M - 130, 432, 0.95, TUED, 0.1], [M + 300, 398, 0.85, LEH, -0.2], [M + 350, 410, 0.8, LEH, 0.35], [M - 330, 470, 1.05, LEH, -0.1], [M + 620, 470, 1.05, TUED, 0.2], [M + 160, 690, 1.4, LEH, 0.1], [M - 640, 686, 1.4, TUED, -0.25], [M + 690, 690, 1.35, LEH, 0.2]]) { b.globalAlpha = 0.5; handab(b, x, y, s, c, r, 0.52); } b.globalAlpha = 1;
    const e = (x, y, s) => { shape(b, ell(x, y, 20 * s, 11 * s), FELSH, INK, 4.5); shape(b, ell(x + 24 * s, y + 3 * s, 12 * s, 7 * s), FELS, INK, 4.5); }; e(150, 350, 1.1); e(W - 190, 352, 1.1);
  },
  mid(c, s) {
    const t = s.t, k = takt(t), daheim = !(s.st && s.st.ph === 'goal');
    // Karren holpert auf der Stelle; beim Tor schiebt das Mammut ihn übers Feld
    if (daheim) {
    const holp = Math.floor(t * 1.2) + smooth((t * 1.2 % 1) * 2.2) + 0.1; K.schatten(c, 372, 96, 0.3, FT + 8); at(c, 372, FT + 8, 0, 1.0, () => karren(c, holp * Math.PI / 2 * 0.28 % (Math.PI / 2) + 0.12, 5.4)); }
    // Maler vor seiner Wand: für jedes Tor des Spiels ein Bild
    wandbild(c, s.st);
    K.schatten(c, WX - 112, 46, 0.3, FT + 8); at(c, WX - 112, FT + 8, 0, 1.06, () => { shape(c, q => { q.moveTo(-50, -24); q.lineTo(-24, -24); q.lineTo(-29, 0); q.lineTo(-45, 0); q.closePath(); }, FELSD, INK, 4.5); shape(c, ell(-37, -24, 13, 4), LEH, INK, 4); maler(c, { arm: [58 + Math.sin(t * 5) * 4, -92 + Math.cos(t * 5) * 6], pinsel: -0.5, wind: daheim ? k.nies * (0.9 + 0.1 * Math.sin(t * 40)) : 0 }); });
    // Mammut
    K.schatten(c, MX, 300, daheim ? 0.32 : 0.14, MY + 2);
    if (daheim) at(c, MX + (k.nies > 0.2 ? Math.sin(t * 60) * 2 : 0), MY, 0, 1, () => mammut(c, { t, sonne: '#fff3c4', r: k.r, backe: k.backe, locke: k.nies, augen: k.nies > 0.3 || (k.u > 1.45 && k.u < 1.9) ? "zu" : k.u > 2.6 ? "froh" : "auf", blick: k.u < 1 ? -1 : 0.8, nick: -k.nies * 0.6 - k.backe * 0.3, dick: k.u > 0.86 && k.u < 1.1 ? 1 - (k.u - 0.86) / 0.24 : undefined }));
    // Echsenvögel in der Ferne
    for (const [i, x0, y0] of [[0, M + 560, -150], [1, M - 640, -150]]) { const x = x0 + Math.sin(t * 0.3 + i) * 60, f = Math.sin(t * 4 + i) * 8; c.beginPath(); c.moveTo(x - 30, y0 - f); c.quadraticCurveTo(x - 12, y0 - 12, x, y0); c.quadraticCurveTo(x + 12, y0 - 12, x + 30, y0 - f); strich(c, 6, "#7a3a35"); }
  },
};
/** Das Spiel als Höhlenmalerei: jedes Tor ein Bild, das neueste groß beim Pinsel. Uga mit Knochen im Haar, der Gegner mit zwei Haarpuffeln */
function wandbild(c, st) {
  const [a, b] = st && st.s || [2, 1], L = []; for (let i = 0; i < Math.max(a, b); i++) { if (i < a) L.push(0); if (i < b) L.push(1); } if (st && st.ph === "goal" && !b) L.length = Math.min(L.length, 1);
  L.reverse().slice(0, 3).forEach((wer, i) => { const [x, y, k] = [[WX - 2, 308, 1.4], [WX - 16, 192, 0.96], [WX - 8, 116, 0.78]][i], col = wer ? TUED : MAL; at(c, x, y, 0, k, () => {
    mann(c, 0, 0, 1, "schuss", col, { w: 6 }); c.beginPath(); if (!i) { c.fillStyle = col; c.moveTo(-15, -50); c.lineTo(8, -50); for (const [u, v] of [[10, -40], [4, -37], [2, -28], [-4, -34], [-9, -27], [-12, -36], [-18, -38]]) c.lineTo(u, v); c.fill(); } else if (wer) { c.fillStyle = col; for (const f of [-1, 1]) { c.moveTo(-4 + f * 8 + 6, -58); c.arc(-4 + f * 8, -58, 6, 0, TAU); } c.fill(); } else { c.moveTo(-19, -57); c.lineTo(11, -61); strich(c, 4.5, col); for (const [u, v] of [[-20, -60], [-19, -54], [11, -64], [12, -58]]) punkt(c, u, v, 3.4, col); }
    torBild(c, 58, 0, 0.8, col); at(c, 46, -24, 0.5, 1, () => { c.fillStyle = LEH; c.fillRect(-7, -7, 14, 14); }); c.beginPath(); c.moveTo(34, -20); c.lineTo(25, -17); c.moveTo(33, -28); c.lineTo(24, -28); strich(c, 3, LEH);
  }); });
  if (L.length < 2) { mann(c, WX - 40, 150, 0.8, "jubel", TUED); mann(c, WX + 4, 142, 0.8, "sprung", TUED); mann(c, WX + 48, 146, 0.8, "jubel", TUED); }
  handab(c, WX + 100, 132, 0.74, LEH, 0.2);
}
const WEISS = "#fff8e4";
function hinten(c, s) {
  const t = s.t, k = takt(t); if (s.st && s.st.ph === "goal") return;
  // Ansaugen: Luftstriche laufen in den Rüssel
  if (k.u < 0.95) { const e = kub(k.r, 1); at(c, MX + e[0], MY + e[1], Math.atan2(k.r[3][1] - k.r[2][1], k.r[3][0] - k.r[2][0]), 1, () => { for (const [y, l, p] of [[-46, 60, 0], [0, 76, 0.4], [46, 60, 0.75]]) { const q = 1 - (t * 2.4 + p) % 1; c.beginPath(); c.moveTo(34 + q * 90, y * (0.5 + q)); c.lineTo(34 + q * 90 + l * 0.6, y * (0.5 + q + 0.3)); strich(c, 14, INK); strich(c, 7, WEISS); } }); }
  if (k.u > 1.84 && k.u < 2.85) {
    // eine einzige Bahn: vom Ball im Bogen bis genau in den Ring, Punkte werden kleiner und blasser
    const q = clamp((k.u - 1.86) / 0.95, 0, 1), jetzt = 0.16 + q * 0.84, pu = 1 + 0.06 * Math.sin(t * 9), al = 1 - smooth((k.u - 2.7) / 0.15); c.save(); c.globalAlpha = al;
    at(c, ZX, G + 2, 0, pu, () => { shape(c, ell(0, 0, 78, 23), "rgba(255,210,63,.55)", null); for (const [w, col] of [[21, INK], [11, WEISS]]) { c.beginPath(); c.ellipse(0, 0, 78, 23, 0, 0, TAU); strich(c, w, col); } });
    const P = []; let [vx, vy] = kub(WEG, 1), weit = 0, luft = 34; const [bx, by] = kub(WEG, jetzt);
    for (let u = 1; u > jetzt; u -= 0.002) { const [x, y] = kub(WEG, u); weit += Math.hypot(x - vx, y - vy); [vx, vy] = [x, y]; if (u < 1 && weit < luft) continue; if (Math.hypot(x - bx, y - by) < 66) break; weit = 0; luft = 34 + 16 * (1 - u); P.push([x, y, (1 - u) / 0.84]); }
    for (const [x, y, k2] of P) { const g = 5.5 + 9 * k2; c.globalAlpha = al * Math.min(1, 0.4 + k2); punkt(c, x, y, g + 4.5, INK); c.globalAlpha = al; punkt(c, x, y, g, WEISS); } c.restore();
  }
  if (k.u > 1.84 && k.u < 2.6) {
    // Nieser: gerichteter Stoss aus dem Ruessel, Windstriche jagen dem Ball nach
    const q = clamp((k.u - 1.84) / 0.7, 0, 1), a = 1 - smooth((q - 0.6) / 0.4), e = kub(RR, 1), g = 0.8 + 0.2 * back(q / 0.3), w = Math.atan2(WEG[1][1] - WEG[0][1], WEG[1][0] - WEG[0][0]) - 0.16; c.save(); c.globalAlpha = a;
    at(c, MX + e[0], MY + e[1], w, g, () => {
      const W = [[96, -40, 21], [120, -10, 25], [106, 28, 23], [74, -26, 20], [78, 24, 20]], keil = z => zug(z, [[2, -23], [70, -40], [104, -34], [118, 2], [104, 36], [76, 42], [2, 23]]);
      shape(c, keil, "#fff", INK, 14); for (const [x, y, R] of W) shape(c, ell(x, y, R), "#fff", INK, 14); shape(c, keil, "#ffffff", null); for (const [x, y, R] of W) shape(c, ell(x, y, R), "#fff", null);
      c.fillStyle = "#c4eee6"; c.beginPath(); c.moveTo(4, 8); c.quadraticCurveTo(46, 14, 70, 36); c.lineTo(4, 21); c.fill(); c.beginPath(); for (const [x, y, R] of W.slice(0, 3)) { c.moveTo(x + R * 0.45 * Math.cos(0.2), y + R * 0.45 * Math.sin(0.2)); c.arc(x, y, R * 0.45, 0.2, 2.2); } strich(c, 5, "#a9e2d8");
      for (const [x, y, R] of [[72, -76, 8], [104, 70, 9], [60, 66, 6]]) shape(c, ell(x, y, R), "#fff", INK, 5);
      c.beginPath(); for (const [y, x, u] of [[-56, 128, 186], [-2, 158, 192], [46, 142, 196]]) { c.moveTo(x, y); c.quadraticCurveTo((x + u) / 2, y * 1.12 - 3, u, y * 1.05); } strich(c, 17, INK); strich(c, 8.5, WEISS);
    }); c.restore();
  }
}
const lage = t => { const [x, y, al] = ballOrt(t), { u } = takt(t); return { p: [{ x: M - 530 + Math.sin(t) * 6, dir: 1, mood: u > 1.8 ? "happy" : "", kick: 0, h: u < 0.2 ? 30 * (1 - u / 0.2) : 0 }, { x: ZX + 40 + 106 * smooth((u - 1.35) / 0.7) * (1 - smooth((u - 2.45) / 0.35)), dir: -1, mood: u > 2.78 && u < 3.1 ? "angry" : "", h: 0, kick: u > 2.78 && u < 3 ? 1 : 0 }], b: { x, y, r: 40, a: 0.24 + (t - 2.16) * 5, alpha: al } }; };

// ---------- Kopf: Erfinderin Uga ----------
const HAARD = "#8c2c1a", HAARH = "#ee7a4a";
const LOCKEN = Array.from({ length: 17 }, (_, i) => { const a = 2.42 + i / 16 * (TAU - 1.70); return [Math.cos(a), Math.sin(a), 0.3 + 0.075 * Math.sin(i * 2.7)]; });
const uga = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0, wut = m === "angry", zit = wut ? Math.sin(t * 50) * r * 0.015 : 0, k = wut ? 1.05 : m === "sad" ? 0.94 : 1, cy = y - r * (m === "sad" ? 0.3 : 0.44);
    if (wut) for (const [u, q0] of [[-0.75, 0], [0.1, 0.4], [0.85, 0.7]]) for (let i = 0; i < 2; i++) { const q = (t * 0.8 + q0 + i * 0.5) % 1, rr = r * (0.13 + q * 0.17); c.save(); c.globalAlpha = 1 - q ** 4; blob(c, () => { c.beginPath(); c.ellipse(x + u * r * (1 + q * 0.2) + Math.sin(q * 6) * r * 0.08, y - r * (1.55 + q * 0.6), rr, rr, 0, 0, TAU); }, "#e4dfd9", lw * 0.8, false); c.restore(); }
    // Fackel: die Idee steckt brennend im Haar
    if (m === "happy") { const f = () => { c.beginPath(); c.moveTo(x + r * 0.12, y - r * 1.3); c.lineTo(x + r * 0.17, y - r * 1.92); }; f(); strich(c, r * 0.24 + lw * 3.4, "#fff"); f(); strich(c, r * 0.16 + lw * 2, INK); f(); strich(c, r * 0.16, HOLZ); at(c, x + r * 0.18, y - r * 1.8, 0, 1, () => { c.beginPath(); c.ellipse(0, -r * 0.3, r * 0.34, r * 0.44, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); flamme(c, r * 0.72, t, lw * 0.9); }); }
    if (m === "wow") { c.beginPath(); c.arc(x + r * 0.15, y - r * 1.95, r * 0.2, 0, TAU); strich(c, r * 0.2 + lw, INK); strich(c, r * 0.13, "#e8e2da"); }
    // große Lockenkugel
    const kugel = () => { c.beginPath(); for (const [u, v, l] of LOCKEN) { const X = x + u * r * 1.08 * k + zit, Y = cy + v * r * 0.94 * k; c.moveTo(X + l * r, Y); c.arc(X, Y, l * r * (wut ? 1.1 : 1), 0, TAU); } };
    kugel(); c.lineWidth = lw * 4.6; c.strokeStyle = "#fff"; c.stroke(); kugel(); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); kugel(); c.fillStyle = ch.hair; c.fill(); c.beginPath(); c.ellipse(x, cy, r * 1.1 * k, r * 0.98 * k, 0, 0, TAU); c.fillStyle = ch.hair; c.fill();
    c.beginPath(); LOCKEN.forEach(([u, v, l], i) => { const X = x + u * r * 1.05 * k + zit, Y = cy + v * r * 0.92 * k, R = l * r * 0.55; c.moveTo(X + R * Math.cos(2.4), Y + R * Math.sin(2.4)); c.arc(X, Y, R, 2.4 + (i % 2), 5.6 + (i % 2)); }); strich(c, lw * 0.6, HAARD);
    c.beginPath(); LOCKEN.slice(3, 9).forEach(([u, v, l]) => { const X = x + u * r * 1.08 * k + zit, Y = cy + v * r * 0.94 * k, R = l * r * 0.72; c.moveTo(X + R * Math.cos(3.7), Y + R * Math.sin(3.7)); c.arc(X, Y, R, 3.7, 4.9); }); strich(c, lw * 0.8, HAARH);
  },
  face: { eye: "std", brow: "none", eyeGap: 1.24, eyeS: 0.98, eyeY: 0.06, blushCol: "#ff6a4a", mouth(c, ch, x, y, r, dir, lw, o, P) { if (P.mood === "wow") { shape(c, ell(P.fx, y + r * 0.6, r * 0.13, r * 0.16), "#7a1f2b", INK, lw * 0.8); return; } K.mouthStd(c, P.fx, y + r * 0.56, r, dir, lw, P.mood, P.mood === "angry" ? 1.15 : 1); if (P.mood === "") { shape(c, box(P.fx + dir * r * 0.02 - r * 0.055, y + r * 0.6, r * 0.13, r * 0.12, r * 0.03), "#fff", INK, lw * 0.5); } } },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", fx = x + dir * r * 0.14, ey = y + r * 0.04, gap = r * 0.335;
    // Steinringe als Brille
    const brille = () => {
    const by = m === "wow" ? -0.52 * r : 0; for (const f of [-1, 1]) { const X = fx + f * gap, Y = ey + by; c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, R = r * (0.31 + 0.008 * Math.sin(a * 4 + f)); c[i ? "lineTo" : "moveTo"](X + Math.cos(a) * R, Y + Math.sin(a) * R); } c.closePath(); strich(c, r * 0.11 + lw * 1.25, INK); strich(c, r * 0.11, TUE); c.beginPath(); c.arc(X, Y, r * 0.305, 3.5, 4.9); strich(c, r * 0.05, TUEH); c.beginPath(); c.arc(X, Y, r * 0.305, 0.5, 1.7); strich(c, r * 0.05, TUED); }
    c.beginPath(); c.moveTo(fx - r * 0.035, ey + by - r * 0.04); c.lineTo(fx + r * 0.035, ey + by - r * 0.04); strich(c, r * 0.15, INK); strich(c, r * 0.08, KNO);
    }; if (m !== "wow") brille();
    // kleine Nase, zwei Rußstriche auf der Wange
    shape(c, ell(fx + dir * r * 0.02, y + r * 0.31, r * 0.1, r * 0.075), shade(ch.skin, -0.1), INK, lw * 0.6);
    c.beginPath(); for (const [u, v] of [[-0.5, 0.45], [-0.41, 0.57]]) { c.moveTo(x + dir * (u - 0.09) * r, y + (v + 0.05) * r); c.lineTo(x + dir * (u + 0.09) * r, y + (v - 0.02) * r); } strich(c, r * 0.065, "#4a2a2e");
    // Brauen über der Brille
    if (m !== "wow") { const ti = m === "angry" ? 0.14 : m === "sad" ? -0.12 : 0.01, h = m === "happy" ? 0.45 : m === "angry" ? 0.36 : 0.41; c.beginPath(); for (const f of [-1, 1]) { c.moveTo(fx + f * (gap - r * 0.19), ey - (h - ti) * r); c.lineTo(fx + f * (gap + r * 0.19), ey - (h + ti) * r); } strich(c, lw * 1.9, "#5e1d14"); }
    // traurig: Strähnen fallen ins Gesicht
    if (m === "sad") for (const [u, v, w] of [[-0.42, 0.6, -0.36], [0.12, 0.16, 0.16], [0.66, 0.58, 0.64]]) shape(c, q => { q.moveTo(x + (u - 0.12) * r, y - r * 0.66); q.quadraticCurveTo(x + (w - 0.2) * r, y - r * 0.1, x + w * r, y + v * r); q.quadraticCurveTo(x + (w + 0.1) * r, y - r * 0.1, x + (u + 0.13) * r, y - r * 0.66); q.closePath(); }, ch.hair, INK, lw * 0.75);
    // Pony aus Locken
    const pony = m === "sad" ? [[-0.86, -0.42, 0.27], [-0.62, -0.68, 0.3], [-0.2, -0.86, 0.3], [0.24, -0.86, 0.3], [0.64, -0.68, 0.29], [0.88, -0.4, 0.25]] : [[-0.84, -0.46, 0.24], [-0.6, -0.76, 0.28], [-0.2, -0.95, 0.28], [0.22, -0.95, 0.28], [0.62, -0.75, 0.27], [0.86, -0.44, 0.22]]; for (const f of [-1, 1]) pony.push([f * 1.02, -0.14, 0.2], [f * 1.05, 0.18, 0.17]);
    const py = () => { c.beginPath(); for (const [u, v, l] of pony) { c.moveTo(x + (u + l) * r, y + v * r); c.arc(x + u * r, y + v * r, l * r, 0, TAU); } }; py(); c.lineWidth = lw * 1.9; c.strokeStyle = INK; c.stroke(); py(); c.fillStyle = ch.hair; c.fill(); c.beginPath(); c.ellipse(x, y - r * 1.05, r * 0.95, r * 0.34, 0, 0, TAU); c.fillStyle = ch.hair; c.fill();
    c.beginPath(); for (const [u, v, l] of pony) { const R = l * r * 0.56; c.moveTo(x + u * r + R * Math.cos(0.5), y + v * r + R * Math.sin(0.5)); c.arc(x + u * r, y + v * r, R, 0.5, 3.3); } strich(c, lw * 0.6, HAARD); c.beginPath(); for (const [u, v] of [[-0.45, -1.2], [0.05, -1.28], [0.5, -1.16]]) { c.moveTo(x + (u - 0.12) * r, y + (v + 0.05) * r); c.quadraticCurveTo(x + u * r, y + (v - 0.09) * r, x + (u + 0.14) * r, y + (v + 0.03) * r); } strich(c, lw * 0.8, HAARH);
    if (m === "wow") brille();
    // Knochen: quer, verbogen oder hängend
    const kn = (l, d, b) => { const p = knochenPfad(l, d, b); c.beginPath(); p(c); c.lineWidth = lw * 3; c.strokeStyle = "#fff"; c.stroke(); knochen(c, l, d, b, lw * 0.95); };
    if (m === "sad") { at(c, x - dir * r * 1.12, y - r * 0.15, 1.52, 1, () => kn(r * 0.78, r * 0.17, 0)); blob(c, () => { c.beginPath(); c.arc(x - dir * r * 1.1, y - r * 0.72, r * 0.27, 0, TAU); }, ch.hair, lw * 0.9); }
    else {
      const ky = y - r * (m === "wow" ? 1.42 : 1.18); at(c, x, ky, dir * -0.1, 1, () => kn(r * 1.45, r * 0.185, m === "angry" ? r * 0.8 : 0));
      // ein Haarbausch hält ihn fest
      const L = [[-0.42, 0.06, 0.25], [-0.14, -0.08, 0.27], [0.18, -0.08, 0.27], [0.45, 0.04, 0.25], [0.2, 0.14, 0.24], [-0.18, 0.15, 0.24]], ba = () => { c.beginPath(); for (const [u, v, l] of L) { c.moveTo(x + (u + l) * r, ky + v * r); c.arc(x + u * r, ky + v * r, l * r, 0, TAU); } }; ba(); strich(c, lw * 2, INK); ba(); c.fillStyle = ch.hair; c.fill();
      c.beginPath(); for (const [u, v, l] of [L[0], L[3], [0.02, 0.1, 0.27]]) { const R = l * r * 0.55; c.moveTo(x + u * r + R * Math.cos(0.4), ky + v * r + R * Math.sin(0.4)); c.arc(x + u * r, ky + v * r, R, 0.4, 3.2); } strich(c, lw * 0.6, HAARD); c.beginPath(); for (const [u, v] of [[-0.18, -0.2], [0.2, -0.2]]) { c.moveTo(x + (u - 0.11) * r, ky + (v + 0.05) * r); c.quadraticCurveTo(x + u * r, ky + (v - 0.08) * r, x + (u + 0.12) * r, ky + (v + 0.04) * r); } strich(c, lw * 0.8, HAARH);
    }
  },
};
// ---------- Super: Erste Treppe ----------
const STUFEN = [[M - 90, 520], [M + 95, 405], [M + 280, 285], [M + 465, 160]];
function stufe(c, x, y, k, nr) {
  const y1 = mix(G + 40, y, back(k)), sb = 62; if (k <= 0) return;
  shape(c, q => { q.moveTo(x - sb, y1 + 20); q.lineTo(x + sb, y1 + 20); q.lineTo(x + sb + 12, G + 6); q.quadraticCurveTo(x, G + 22, x - sb - 12, G + 6); q.closePath(); }, linX(c, x - sb, x + sb, [[0, "#f0b26c"], [0.45, "#d98a4a"], [1, "#a85530"]]), INK, 6.5);
  c.save(); c.beginPath(); c.rect(x - sb, y1 + 40, sb * 2, G - y1 - 40); c.clip(); const z = rng(nr * 7 + 3); for (let i = 0; i < 7; i++) { const a = x + z(-50, 40), b = y1 + 60 + i * 66 + z(-8, 8); c.beginPath(); c.moveTo(a - 12, b); c.lineTo(a + 8, b + 7); c.lineTo(a + 24, b - 4); strich(c, 5, "rgba(110,45,28,.55)"); } mann(c, x, y1 + 104, 1.05, ["lauf", "lauf2", "sprung", "jubel"][nr], MAL); c.restore();
  fels(c, [[x - 88, y1 + 4], [x - 80, y1 - 1], [x + 82, y1 - 2], [x + 92, y1 + 12], [x + 86, y1 + 36], [x, y1 + 40], [x - 84, y1 + 36], [x - 94, y1 + 18]], TUE, 6.5, 44);
}
const SPR = [[[M - 330, 470], [M - 220, 280], [M - 90, 496]], [[M - 90, 496], [M - 10, 250], [M + 95, 381]], [[M + 95, 381], [M + 170, 130], [M + 280, 261]], [[M + 280, 261], [M + 350, 10], [M + 465, 136]], [[M + 465, 136], [M + 660, -110], [M + 812, 560]]];
const quad = (B, u) => [0, 1].map(d => (1 - u) ** 2 * B[0][d] + 2 * u * (1 - u) * B[1][d] + u * u * B[2][d]);
const superbild = {
  zeit: 1.5, arena: "weltarena", chars: ["idee", "nala"],
  lage: t => { const q = clamp((t - 0.1) / 1.4 * 4.62, 0, 4.98), i = Math.floor(q), [x, y] = quad(SPR[i], q - i); return { p: [{ x: M - 440, dir: 1, mood: "happy", kick: t < 0.4 ? 1 : 0.2 }, { x: M + 520, dir: 1, mood: "sad", h: mix(330, 452, smooth((t - 0.7) / 0.6)) }], b: { x, y, a: t * 5 } }; },
  hinten(c, s) {
    const t = s.t, q = clamp((t - 0.1) / 1.4 * 4.62, 0, 4.98); K.schatten(c, M + 190, 420, 0.25, G + 4); STUFEN.slice(0, 3).forEach(([x, y], i) => stufe(c, x, y, clamp((t - 0.1 - i * 0.14) / 0.25, 0, 1), i));
    for (let i = 0; i < 5; i++) { const n = i === 4 ? 14 : 9; for (let j = 1; j < n; j++) { const u = j / n; if (i + u > q - 0.12) break; const [x, y] = quad(SPR[i], u); c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(x, y, 7.5, 0, TAU); c.fillStyle = i === 4 ? GOLD : WEISS; c.fill(); } if (i < q - 0.05 && i < 4) { const [x, y] = SPR[i][2]; c.beginPath(); for (const f of [-1, 1]) { c.moveTo(x + f * 34, y + 6); c.lineTo(x + f * 52, y - 10); } strich(c, 14, INK); strich(c, 7, WEISS); } }
  },
  vorn(c, s) {
    const t = s.t, p = s.p[1]; stufe(c, ...STUFEN[3], clamp((t - 0.52) / 0.25, 0, 1), 3); if (t < 0.8) return; const hk = charById("nala").skin;
    for (const u of [-62, 14]) { shape(c, ell(p.x + u, STUFEN[3][1] + 2, 17, 13), hk, INK, 5.5); c.beginPath(); c.moveTo(p.x + u - 5, STUFEN[3][1] + 2); c.lineTo(p.x + u - 5, STUFEN[3][1] + 10); c.moveTo(p.x + u + 5, STUFEN[3][1] + 2); c.lineTo(p.x + u + 5, STUFEN[3][1] + 10); strich(c, 3, INK); }
    for (const [i, x] of [[0, M - 190], [1, M + 580]]) { const w = (t * 0.7 + i * 0.3) % 1; for (const [u, r] of [[0, 20], [26, 14], [-22, 13]]) shape(c, ell(x + u, G - 6 - w * 8, r), "#fbe3b6", INK, 4); }
  },
};

// ---------- Schuhe: Mammutpuschen ----------
// flacher Puschen, dessen Spitze der Rüssel ist; tief gesetzt, damit Kinn und Mund frei bleiben
const TIEF = 0.26, PF = fell([[-0.86, -0.74], [-0.4, -0.78], [0.02, -0.5], [0.4, -0.56], [0.82, -0.62], [1.16, -0.32], [1.2, 0.2], [0.96, 0.5], [0.1, 0.54], [-0.8, 0.52], [-1.08, 0.2], [-1.06, -0.4]], 26, 0.09, 0.3);
const KRAGEN = fell([[-0.92, -0.98], [-0.42, -0.98], [-0.12, -0.8], [-0.16, -0.56], [-0.5, -0.56], [-0.98, -0.6], [-1.12, -0.8]], 13, 0.12, 0.2), SOHLE = box(-1.14, 0.44, 2.3, 0.22, 0.11);
const ruBahn = t => { const k = smooth((Math.sin((t || 0) * 3.2) - 0.1) / 0.6); return RMIX([[0.92, 0.02], [1.7, 0.72], [2.34, 0.4], [2.12, -0.3]], [[0.92, 0.02], [1.7, 0.6], [2.3, 0.1], [2.34, -0.62]], k); };
const zahn = q => { q.moveTo(0.84, 0.22); q.bezierCurveTo(0.9, 0.66, 1.42, 0.8, 1.72, 0.42); q.bezierCurveTo(1.44, 0.5, 1.22, 0.4, 1.16, 0.12); q.closePath(); };
const tiefer = (c, fn) => { c.save(); c.translate(-0.12, TIEF); fn(); c.restore(); };
const schuh = {
  outline: s => [() => { s.c.beginPath(); tiefer(s.c, () => { PF(s.c); KRAGEN(s.c); SOHLE(s.c); }); }, () => { s.c.beginPath(); tiefer(s.c, () => ruessel(s.c, ruBahn(1), 0.33, 0.17, { pfad: true })(s.c)); }],
  draw(s, t, lw) {
    const c = s.c, B = ruBahn(t), l = lw * 0.66, hell = "#b57a4a", dunkel = "#4a271c"; tiefer(c, () => {
      shape(c, PF, null, INK, lw * 1.5); shape(c, PF, lin(c, -0.6, 0.6, [[0, hell], [0.4, "#8a5232"], [1, "#5f3423"]]), null);
      // ein breites türkises Lederband
      inside(c, PF, () => { const b = q => { q.moveTo(-0.24, -0.9); q.quadraticCurveTo(-0.34, 0, -0.14, 0.9); q.lineTo(0.32, 0.9); q.quadraticCurveTo(0.16, 0, 0.26, -0.9); q.closePath(); }; shape(c, b, linX(c, -0.3, 0.3, [[0, TUEH], [0.4, TUE], [1, TUED]]), INK, l); });
      haare(c, [[-0.8, -0.2, 0.26, -0.1], [-0.54, -0.04, 0.24, 0.1]], 0.085, dunkel); shape(c, PF, null, INK, l);
      // Ledersohle und heller Fellkragen: auf den ersten Blick ein Schuh
      shape(c, SOHLE, "#e2a75e", INK, l); shape(c, KRAGEN, lin(c, -1, -0.5, [[0, "#fff8e6"], [1, "#e6cb9a"]]), INK, l);
      c.save(); c.scale(0.01, 0.01); ruessel(c, B.map(([x, y]) => [x * 100, y * 100]), 33, 17, { lw: lw * 46, col: "#97603a", schatt: "#5f3423", licht: "#cf9560" }); c.restore();
      c.save(); c.beginPath(); c.ellipse(0.82, -0.08, 0.3, 0.38, 0, 0, TAU); c.fillStyle = "#97603a"; c.fill(); c.restore();
      shape(c, zahn, lin(c, 0.1, 0.7, [[0, "#fff"], [0.6, KNO], [1, KNOS]]), INK, l);
      shape(c, ell(0.78, -0.2, 0.25, 0.28), "#fff", INK, l); punkt(c, 0.86, -0.17, 0.145, INK); punkt(c, 0.91, -0.24, 0.055, "#fff");
      const e = kub(B, 1); if (Math.sin((t || 0) * 3.2) > 0.4) { c.beginPath(); for (const a of [-2.1, -1.4, -0.7]) { c.moveTo(e[0] + Math.cos(a) * 0.32, e[1] + Math.sin(a) * 0.32); c.lineTo(e[0] + Math.cos(a) * 0.54, e[1] + Math.sin(a) * 0.54); } strich(c, 0.17, INK); strich(c, 0.08, "#fff"); }
    });
  },
};

// ---------- Ball: der Prototyp ----------
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// Steinwürfel, schräg von vorn: drei große Flächen, darauf das Fußballmuster
const WU = { a: [-0.98, -0.62], b: [0.6, -0.56], c: [0.66, 0.98], d: [-0.94, 0.94], e: [-0.56, -1.04], f: [1.02, -0.98], g: [1.06, 0.5] };
const rundEck = (q, P, k) => { P.forEach((p, i) => { const v = P[(i + P.length - 1) % P.length], n = P[(i + 1) % P.length], z = (o, u) => { const d = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1; return [p[0] + (o[0] - p[0]) * u / d, p[1] + (o[1] - p[1]) * u / d]; }, [x, y] = z(v, k), [x2, y2] = z(n, k); q[i ? "lineTo" : "moveTo"](x, y); q.quadraticCurveTo(p[0], p[1], x2, y2); }); q.closePath(); };
const UMRISS = [WU.a, WU.e, WU.f, WU.g, WU.c, WU.d];
const ball = {
  shade: false, path(c, r, s) { rundEck(c, UMRISS.map(p => dreh([p[0] * r, p[1] * r], s.a || 0)), r * 0.13); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a || 0); c.scale(r, r); c.lineJoin = c.lineCap = "round"; const { a, b, c: C, d, e, f, g } = WU, viel = (...P) => q => zug(q, P), D = "#7a3218";
    c.fillStyle = "#fff3d2"; c.fillRect(-2, -2, 4, 4);
    shape(c, viel(b, f, g, C), "#d9b27a", null); shape(c, viel(a, e, f, b), "#fffdf2", null);
    // Vorderseite: ein großes dunkles Fünfeck, Nähte in die Kanten, eine dunkle Ecke
    const P5 = Array.from({ length: 5 }, (_, i) => [-0.17 + Math.cos(-1.57 + i / 5 * TAU) * 0.47, 0.2 + Math.sin(-1.57 + i / 5 * TAU) * 0.47]), N = [[-0.18, -0.6], [0.62, 0.0], [0.24, 0.96], [-0.6, 0.94], [-0.96, 0.0]];
    c.beginPath(); P5.forEach((p, i) => { c.moveTo(...p); c.lineTo(...N[i]); }); strich(c, 0.1, "#5a2f1c");
    shape(c, viel(...P5), lin(c, -0.3, 0.7, [[0, "#a04222"], [1, D]]), "#4a2114", 0.09);
    // Deckel und Seite: je ein dunkles Feld
    shape(c, viel([-0.24, -0.68], [-0.02, -0.96], [0.56, -0.93], [0.42, -0.66]), "#b0502b", null); shape(c, viel([0.72, 0.06], [0.98, -0.3], [1.0, 0.18], [0.74, 0.52]), "#5f2814", null);
    if (r > 44) { c.beginPath(); c.rect(-0.32, 0.06, 0.3, 0.3); c.moveTo(-0.4, 0.46); c.lineTo(0.06, -0.04); strich(c, 0.075, "#ffe9bd"); }
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...f); c.moveTo(...b); c.lineTo(...C); strich(c, 0.11, INK);
    c.beginPath(); c.moveTo(-0.84, -0.46); c.lineTo(-0.82, -0.02); c.moveTo(-0.84, -0.47); c.lineTo(-0.5, -0.46); strich(c, 0.08, "#ffffff"); c.restore();
  },
  over(c, r, s) {
    // kräftige Kontur, damit er auch klein vor hellem Himmel steht
    c.save(); c.lineJoin = "round"; c.beginPath(); ball.path(c, r, s); strich(c, r * 0.17, INK); c.restore();
    // ein kleines Grasbüschel wächst auf der Oberkante mit
    c.save(); c.rotate((s.a || 0)); c.translate(-r * 0.52, -r * 1.0); c.rotate(-0.2); c.lineJoin = "round"; c.scale(0.8, 0.8); const w = Math.sin((s.t || 0) * 4) * 0.08, h = q => { for (const [x, l, k] of [[-0.16, 0.36, -0.2], [0, 0.5, 0], [0.16, 0.36, 0.2]]) { q.moveTo((x - 0.1) * r, 0.04 * r); q.quadraticCurveTo((x - 0.05) * r, -l * 0.5 * r, (x + k + w) * r, -l * r); q.quadraticCurveTo((x + 0.09) * r, -l * 0.4 * r, (x + 0.1) * r, 0.04 * r); q.closePath(); } }; shape(c, h, null, INK, r * 0.2); shape(c, h, "#6fae3a", null); c.restore();
  },
};

// ---------- Rahmen: Steinkreis mit Daumenkino ----------
const RN = 10, ROT = "#5c1a12";
function rahmen(c, f, x, y, r, t, lw, layer) {
  const T = t || 0, R = r * 1.42, sr = r * 0.41; c.save(); c.translate(x, y); const wo = i => -Math.PI / 2 + (i + 0.5) / RN * TAU;
  if (layer === "back") {
    for (let i = 0; i < RN; i++) { const a = wo(i); c.beginPath(); c.arc(Math.cos(a) * R, Math.sin(a) * R, sr + lw * 2.2, 0, TAU); c.fillStyle = "#fff"; c.fill(); } c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = "#fff"; c.fill();
    c.beginPath(); c.arc(0, 0, R, 0, TAU); strich(c, sr * 1.3, INK); c.beginPath(); c.arc(0, 0, r * 1.14, 0, TAU); c.fillStyle = lin(c, -r, r, [[0, "#8fe3d4"], [1, "#f6d08c"]]); c.fill();
    for (let i = 0; i < RN; i++) { const a = wo(i), eckig = i === 7, col = i % 2 ? (eckig ? "#ffe7b4" : "#2cc4ba") : ["#f0b04e", "#f6bf66", "#eda046"][i % 3]; at(c, Math.cos(a) * R, Math.sin(a) * R, a + Math.PI / 2, 1, () => { const q = eckig ? box(-sr * 0.96, -sr * 0.96, sr * 1.92, sr * 1.92, sr * 0.12) : K.poly(runde([[0, -sr], [sr * 0.84, -sr * 0.68], [sr * 1.0, sr * 0.1], [sr * 0.64, sr * 0.88], [-sr * 0.64, sr * 0.9], [-sr * 1.0, sr * 0.06], [-sr * 0.82, -sr * 0.72]], 28)); shape(c, q, col, INK, lw * 1.4); inside(c, q, () => { c.fillStyle = shade(col, 0.4); c.beginPath(); c.ellipse(-sr * 0.1, -sr * 0.98, sr * 0.9, sr * 0.3, 0, 0, TAU); c.fill(); c.fillStyle = shade(col, -0.24); c.beginPath(); c.ellipse(0, sr * 1.06, sr * 1.1, sr * 0.3, 0, 0, TAU); c.fill(); }); shape(c, q, null, INK, lw * 1.2); }); }
    // ein Lederband je Fuge
    for (let i = 1; i < RN; i++) { const a = -Math.PI / 2 + i / RN * TAU; at(c, Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02, a, 1, () => { shape(c, box(-sr * 0.42, -sr * 0.17, sr * 0.84, sr * 0.34, sr * 0.14), "#b06a38", INK, lw * 1.0); }); }
    // Daumenkino: Männchen läuft dem Ball nach und schießt unten ins Tor; ein Bild nach dem anderen leuchtet auf
    const an = Math.floor(T * 2.4) % 6, k = sr / 36, ort = (i, fn) => { const a = wo(i); at(c, Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02, 0, 1, fn); }, W2 = "#fffbe6";
    [[2, "lauf"], [3, "lauf2"], [4, "schuss"]].forEach(([i, h], n) => ort(i, () => { const da = n === an, bx = -sr * 0.62, by = sr * (n === 2 ? 0.26 : 0.56), o = { f: true }; if (da) { mann(c, sr * 0.14, sr * 0.74, k, h, INK, { ...o, w: 14 }); punkt(c, bx, by, sr * 0.29, INK); } mann(c, sr * 0.14, sr * 0.74, k, h, da ? W2 : ROT, { ...o, w: 7.5 }); punkt(c, bx, by, sr * 0.18, da ? W2 : ROT); }));
    ort(5, () => { torBild(c, -sr * 0.6, sr * 0.68, k * 1.08, ROT); if (an > 2) punkt(c, 0, sr * 0.1, sr * 0.32, INK); punkt(c, 0, sr * 0.1, sr * 0.22, an > 2 ? GOLD : ROT); });
    ort(6, () => mann(c, 0, sr * 0.74 - (an > 2 ? Math.abs(Math.sin(T * 8)) * sr * 0.15 : 0), k, "jubel", ROT, { w: 7.5 })); ort(1, () => mann(c, 0, sr * 0.74, k, "jubel", ROT, { w: 7.5 })); ort(8, () => handab(c, 0, sr * 0.24, k * 0.72, ROT, 0));
    c.restore(); return;
  }
  // Schlussstein: der eckige Ball, mit Lederbändern festgebunden
  at(c, 0, -R - r * 0.04, 0, 1, () => {
    for (const f of [-1, 1]) at(c, f * r * 0.34, r * 0.1, f * 0.5, 1, () => { shape(c, box(-r * 0.2, -r * 0.08, r * 0.4, r * 0.16, r * 0.06), "#b06a38", INK, lw); });
    const g = r * 0.38, o = { a: 0.1 + Math.sin(T * 1.6) * 0.07, t: T }; c.beginPath(); ball.path(c, g, o); strich(c, lw * 4.4, "#fff"); c.save(); c.beginPath(); ball.path(c, g, o); c.clip(); ball.draw(c, g, o); c.restore(); ball.over(c, g, o);
  });
  c.restore();
}

// ---------- Toranimation: Das Rad ----------
/** Das Rad: Rille und gelbe Nabe. Steht es, sieht man es von vorn; liegt es (k = 1), ist es der Tisch. Immer dieselbe Zeichnung */
function rad2(c, R, sy, d = 0, lw = 6.5) {
  const f = "#e8c284"; if (d > 0) { const p = q => { q.moveTo(-R, 0); q.lineTo(-R, d); q.bezierCurveTo(-R, d + R * sy * 1.33, R, d + R * sy * 1.33, R, d); q.lineTo(R, 0); q.closePath(); }; shape(c, p, linX(c, -R, R, [[0, FELS], [0.35, "#b98a58"], [1, "#84583a"]]), INK, lw * 1.9); shape(c, p, linX(c, -R, R, [[0, FELS], [0.35, "#b98a58"], [1, "#84583a"]]), null); }
  const e = (k, dy = 0) => ell(0, dy, R * k, R * k * sy);
  shape(c, e(1), lin(c, -R * sy, R * sy, [[0, "#fbe6b8"], [0.5, f], [1, d ? "#ecca8e" : "#bd8b54"]]), INK, lw * 1.2);
  shape(c, e(0.8), null, "#8d5a34", lw * 1.1); c.beginPath(); c.ellipse(0, lw * 0.8 * sy, R * 0.8, R * 0.8 * sy, 0, 0.3, 2.8); strich(c, lw * 0.5, "rgba(255,246,214,.9)"); c.beginPath(); c.ellipse(0, 0, R * 0.9, R * 0.9 * sy, 0, 3.4, 4.7); strich(c, lw * 0.9, "rgba(255,255,255,.75)");
  shape(c, e(0.27), GOLD, INK, lw); c.beginPath(); c.ellipse(0, 0, R * 0.17, R * 0.17 * sy, 0, 3.3, 4.9); strich(c, lw * 0.7, "#fff6c4");
}
/** liegendes Rad auf vier Steinen = erster Tisch der Welt; Platte bei 0,0 */
function tisch(c, rx, ry, d, lw = 6) {
  const p = q => { q.moveTo(-rx, 0); q.lineTo(-rx, d); q.bezierCurveTo(-rx, d + ry * 1.32, rx, d + ry * 1.32, rx, d); q.lineTo(rx, 0); q.closePath(); };
  shape(c, p, linX(c, -rx, rx, [[0, FELSH], [0.35, FELS], [1, FELSD]]), INK, lw * 1.9); shape(c, p, linX(c, -rx, rx, [[0, FELSH], [0.35, FELS], [1, FELSD]]), null);
  shape(c, ell(0, 0, rx, ry), "#f4dfb4", INK, lw); c.beginPath(); c.ellipse(0, 0, rx * 0.84, ry * 0.82, 0, 0, TAU); strich(c, lw * 0.7, "#c39a68"); shape(c, ell(0, 0, rx * 0.2, ry * 0.24), "#5b2a1c", INK, lw * 0.9);
}
const schale = (c, t, col = LEH) => { c.beginPath(); for (const x of [-9, 9]) { const w = Math.sin(t * 6 + x) * 5; c.moveTo(x, -24); c.bezierCurveTo(x - 8 + w, -34, x + 8 + w, -44, x, -56); } strich(c, 5, "rgba(255,255,255,.85)"); shape(c, q => { q.moveTo(-32, -18); q.quadraticCurveTo(-24, 8, 0, 8); q.quadraticCurveTo(24, 8, 32, -18); q.closePath(); }, col, INK, 5); shape(c, ell(0, -18, 32, 8), "#ffc14d", INK, 4.5); shape(c, ell(8, -19, 6, 3), "#6fae3a", null); shape(c, ell(-10, -17, 5, 3), "#f0f0d0", null); };
/** Kokosnuss mit Halm zum Anstoßen */
const becher = (c, s = 1) => at(c, 0, 0, 0, s, () => { c.beginPath(); c.moveTo(-4, -16); c.lineTo(-13, -50); c.lineTo(-29, -55); strich(c, 14, INK); strich(c, 6.5, TUEH); const p = q => { q.moveTo(-26, -16); q.bezierCurveTo(-28, 32, 28, 32, 26, -16); q.closePath(); }; shape(c, p, lin(c, -16, 22, [[0, "#9a5a2c"], [1, "#5c311d"]]), INK, 5.5); haare(c, [[-13, 0, 10, 0.3], [2, 4, 11, 0], [14, -2, 10, -0.3]], 3.5, "#c98a4e"); shape(c, ell(0, -16, 26, 9), "#fffaf0", INK, 5); });
const hand = (c, x, y, col, r = 15) => { shape(c, ell(x, y, r), col, INK, 5); c.beginPath(); for (const d of [-5, 3]) { c.moveTo(x + d, y - r * 0.5); c.lineTo(x + d, y + r * 0.1); } strich(c, 3, INK); };
function arm(c, a, b, col) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, b[1] + (a[1] - b[1]) * (a[1] > b[1] + 20 ? 0.98 : 0.5) + 14, ...b); strich(c, 21, INK); strich(c, 11, col); hand(c, b[0], b[1], col); }
const strahlen = (c, r0, r1, n, rot, col) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; c.beginPath(); c.moveTo(Math.cos(a - 0.05) * r0, Math.sin(a - 0.05) * r0); c.lineTo(Math.cos(a - 0.13) * r1, Math.sin(a - 0.13) * r1); c.lineTo(Math.cos(a + 0.13) * r1, Math.sin(a + 0.13) * r1); c.lineTo(Math.cos(a + 0.05) * r0, Math.sin(a + 0.05) * r0); c.fill(); } };
const PX = 300, PB = 122, PH = 226, RR0 = 98, TX = 384, TY = -96, TRX = 176, TRY = 60, RISS = [[4, -PH], [-22, -184], [20, -148], [-16, -106], [16, -66], [-10, -30], [6, 0]];
const PL = [[-PB + 8, 0], [-PB, -80], [-PB + 6, -150], [-PB + 14, -PH + 26], [-60, -PH + 2]], PR2 = [[70, -PH - 6], [PB - 6, -PH + 18], [PB, -140], [PB + 6, -60], [PB - 4, 0]];
function kopfFigur(c, s, wer, x, y, r, mood, dir, sitzt) { const ich = wer === s.i; K.drawHead(c, ich ? s.ch : s.gegner, x, y, r, { dir, mood, look: dir > 0 ? 0 : Math.PI, t: s.t }); if (!sitzt) K.drawWornShoe(c, ich ? "weltschuh" : "", x, y + r * 1.03, r * 0.38, dir, ich ? s.col : s.i ? COL.p1 : COL.p2, 0, s.t); }
const tor = {
  name: "Das Rad", satz: "Der größte Moment der Geschichte, leider etwas falsch verstanden.", momente: [0.5, 0.68, 1.25], probe: { pos: [400, 640] },
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 330, react: { opp: ["spieltmit", 0], me: ["spieltmit", 0] },
    reaktionen: { spieltmit: (p, r, k) => (k < 1.52 ? { sc: 0.001, dy: 6000, feet: true } : {}) },
    back(c, s) { const t = s.t, gold = smooth((t - 0.54) / 0.1) * (1 - smooth((t - 0.88) / 0.1)); if (gold > 0) feld(c, s, () => { at(c, PX, -130, 0, 1, () => { c.save(); c.globalAlpha *= gold; strahlen(c, 60, 430 * gold, 14, t * 0.5, "rgba(255,226,110,.6)"); c.restore(); }); glow(c, PX, -130, 320, "255,232,130", 0.95 * gold); }); },
    front(c, s, a) {
      const t = s.t, e = aus(s, 0.14), r = 66 / s.gr, hu = charById(s.ch).skin, hg = charById(s.gegner).skin, da = back(t / 0.16), auf = smooth((t - 0.54) / 0.1), flach = smooth((t - 0.9) / 0.13), sitz = smooth((t - 0.94) / 0.13), weg = smooth((t - 0.86) / 0.1), tief = (1 - da) * 290;
      einmal(s, "bruch", 0.55, () => a.shake(16)); einmal(s, "steht", 1.02, () => { a.shake(7); K.staub(s, a, TX, 180, 8, "rgba(255,235,190,.7)"); });
      feld(c, s, () => {
        c.globalAlpha *= e < 1 ? e : 1;
        // Mammut mit dem Karren bleibt am Tisch stehen, hält ein eckiges Rad hoch und vergleicht
        if (t > 0.8) {
          const q = eo((t - 0.8) / 0.32), mx = mix(1560, 996, q), g = mx * 0.03, kr = Math.sin(Math.max(0, t - 1.05) * 14) * 0.12; K.schatten(c, mx - 20, 270, 0.28, 3);
          at(c, mx, 0, 0, -1.14, () => { mammutSeite(c, { t, gang: g * 1.6, kopf: 0.02, pup: [0.75, 0.6], r: [[42, 10], [86, 66], [142, 50], [140, -18]] }); at(c, 256, -238, 0.2 + kr, 1, () => eckrad(c, 37, 0, 5.4)); }, 1.14);
          at(c, mx - 292, 0, 0, 1.12, () => karren(c, 0.24 - (mx - 996) * 0.027, 5.4));
        }
        if (t < 1) K.schatten(c, PX, 170, 0.3 * (1 - weg), 3);
        const steine = clamp((t - 0.96) / 0.08, 0, 1);
        if (steine > 0) { K.schatten(c, TX, 200, 0.32, 3); for (const [x, y, col] of [[-128, -4, "#c9743a"], [128, -4, "#c9743a"], [-56, 8, OCK], [56, 8, OCK]]) at(c, TX + x, y, 0, 1, () => fels(c, [[-25, -78], [25, -78], [32, -36], [24, 0], [-25, 0], [-32, -34]], col, 5.5, 26), back(steine)); }

        // die beiden: erst am Fels, am Schluss dicht nebeneinander hinter dem Tisch
        const hop = auf && !sitz ? 1 : 0, sx = mix(mix(594, 640, auf), TX - 112, sitz), gx = mix(mix(890, 874, auf), TX + 112, sitz), rf = r, sh = TY - 46 - rf * 0.92, sy = mix(-r * 1.3, sh, sitz) - Math.sin(sitz * Math.PI) * 170 - hop * Math.abs(Math.sin((t - 0.54) * 11)) * 26, gy = mix(-r * 1.4, sh, sitz) - Math.sin(sitz * Math.PI) * 120 - hop * Math.abs(Math.sin((t - 0.58) * 11)) * 22, dich = t < 0.54;
        if (sitz < 0.5) for (const x of [sx, gx]) K.schatten(c, x, 62, 0.26, 3);
        const beide = () => { kopfFigur(c, s, s.i, sx, sy, rf, "happy", sitz > 0.5 ? 1 : -1, sitz > 0.6); kopfFigur(c, s, 1 - s.i, gx, gy, rf, dich ? "wow" : "happy", -1, sitz > 0.6); };
        if (sitz > 0.6) beide();
        // das Rad: steht im Goldlicht, kippt um und ist ein Tisch
        if (auf > 0) at(c, mix(PX, TX, flach), mix(-RR0 - 10 - Math.sin(auf * Math.PI) * 24, TY, flach) - Math.sin(flach * Math.PI) * 50, 0, mix(1, TRX / RR0, flach), () => rad2(c, RR0, mix(1, TRY / TRX, flach), flach * 22, mix(6.5, 4.6, flach)));
        if (t < 1) {
          const seite = (P, f) => at(c, PX + f * PB * auf * 0.92, weg * 60, f * auf * 0.26 + f * weg * 0.5, 1 - weg * 0.98, () => {
            c.translate(0, tief); const q = z => zug(z, P); shape(c, q, lin(c, -PH, 0, [[0, "#f3d7a0"], [0.55, FELS], [1, "#a97c52"]]), INK, 7); inside(c, q, () => { c.fillStyle = "rgba(255,246,214,.6)"; c.beginPath(); c.ellipse(-30, -PH, 130, 22, 0.05, 0, TAU); c.fill(); c.fillStyle = "rgba(110,60,40,.3)"; c.fillRect(PB - 26, -PH, 60, PH); if (auf > 0) { c.beginPath(); zug(c, RISS, false); strich(c, 14, "#fff0b0"); } }); shape(c, q, null, INK, 7);
            // gemeißelter Kreis mit Nabe wächst Schlag für Schlag, dann reißt der Fels
            if (auf <= 0) { const n = clamp((t - 0.14) / 0.34, 0, 1); for (const [w, col] of [[14, "#fff0b0"], [7, "#7b4a2b"]]) for (const [R, k] of [[80, n], [23, (n - 0.55) / 0.45]]) if (k > 0) { c.beginPath(); c.arc(0, -108, R, 0, Math.min(6.28, 0.01 + k * TAU)); strich(c, w, col); } if (t > 0.44) { c.beginPath(); RISS.slice(0, 1 + Math.ceil((t - 0.44) / 0.1 * 4)).forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); strich(c, 7, INK); } }
            // Höhlenmännchen halten den Atem an, dann jubeln sie
            c.globalAlpha *= 1 - weg; for (const [x, y, sp] of [[-94, -138, 0], [-92, -16, 1], [94, -140, 2], [92, -18, 3]]) { if (auf > 0 && Math.sign(x) !== f) continue; const hoch = auf ? Math.abs(Math.sin((t - 0.54) * 13 + sp)) * 14 : 0; at(c, x, y - hoch, 0, 1, () => { mann(c, 0, 0, 1.12, auf > 0.3 ? "jubel" : "staunt", MAL, { w: 6 }); if (auf <= 0.3) { c.fillStyle = "#fff4da"; for (const u of [-4.4, 4.4]) { c.beginPath(); c.arc(u, -61, 2.8, 0, TAU); c.fill(); } } }); }
          });
          inside(c, box(-900, -900, 3000, 906, 0), () => { if (auf > 0) { seite([...RISS, ...PL], -1); seite([...[...RISS].reverse(), ...PR2].reverse(), 1); } else seite([...PL, [4, -PH - 7], ...PR2], 1); });
        }
        // Hammer holt weit nach hinten aus, der Arm liegt hinter dem Kopf; der Schlag trifft den Meißel
        const sl = (t * 5.6 + 0.98) % 1, hau = sl < 0.72 ? smooth(sl / 0.72) : 1 - smooth((sl - 0.72) / 0.28), my = -62;
        if (dich && t > 0.1) { const hx = mix(500, 736, hau), hy = mix(-104, -112, hau) - Math.sin(hau * Math.PI) * 120; arm(c, [sx + rf * 0.7, sy + rf * 0.45], [hx, hy], hu); at(c, hx, hy, mix(-0.75, 0.62, hau), 1, () => { c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -92); strich(c, 24, INK); strich(c, 13, HOLZ); at(c, 0, -104, 0, 1, () => fels(c, [[-52, -30], [46, -32], [58, 0], [46, 32], [-50, 30], [-60, 0]], TUE, 6, 26)); hand(c, 0, 0, hu, 19); }); }
        if (sitz <= 0.6) beide();
        if (dich) {
          // Meißel in der ruhigen Hand unterhalb des Gesichts; Splitter
          const mx = PX + PB - 6; if (t > 0.1) { at(c, mx, my, 0, 1, () => { shape(c, poly([[-16, 0], [12, -11], [76, -10], [76, 10], [12, 11]]), "#a9bdbd", INK, 5.5); }); arm(c, [sx - rf * 0.72, sy + rf * 0.62], [mx + 48, my + 2], hu);
            for (let i = 0; i < 9; i++) { const [u, v] = streu(i + 2), q = (sl + u * 0.4) % 1, A = -0.5 - v * 1.5; at(c, mx + 6 + Math.cos(A) * q * 120, my - 14 + Math.sin(A) * q * 150 + q * q * 90, q * 8 + i, 1 - q * 0.3, () => shape(c, poly([[-13, 8], [-3, -13], [14, 6]]), i % 2 ? FELSH : FELS, INK, 4.5)); } }
        } else if (sitz < 0.1) { for (const [x, y, h] of [[sx, sy, hu], [gx, gy, hg]]) for (const f of [-1, 1]) arm(c, [x + f * r * 0.8, y + r * 0.5], [x + f * r * 1.72, y - r * 0.55 + Math.sin(t * 22 + f) * 5], h); }
        else if (sitz > 0.9) {
          // zwei Schalen Suppe auf der Scheibe, Rille und Nabe bleiben frei; kurze Arme stoßen in der Mitte an
          const au = back((t - 1.03) / 0.1); for (const [x, k] of [[-104, LEH], [104, TUE]]) if (au > 0) at(c, TX + x, TY + 14, 0, 1.12 * Math.max(0.01, au), () => schale(c, t, k));
          const kl = back((t - 1.06) / 0.1), z = mix(48, 27, clamp(kl, 0, 1.1)), by = sh - rf * 0.5; at(c, TX - z, by, 0.16, 0.95, () => becher(c)); at(c, TX + z, by, -0.16, -0.95, () => becher(c), 0.95);
          for (const [f, h] of [[-1, hu], [1, hg]]) { const hx = TX + f * (z + 18); c.beginPath(); c.moveTo(TX + f * (112 - rf * 0.78), sh + rf * 0.72); c.quadraticCurveTo(hx - f * 6, sh + rf * 0.7, hx, by + 6); strich(c, 20, INK); strich(c, 11, h); hand(c, hx, by + 4, h, 13); }
          if (kl > 0.8) { c.beginPath(); for (const A of [-1.92, -1.57, -1.22]) { c.moveTo(TX + Math.cos(A) * 62, by - 24 + Math.sin(A) * 48); c.lineTo(TX + Math.cos(A) * 82, by - 24 + Math.sin(A) * 74); } strich(c, 14, INK); strich(c, 7, GOLD); }
        }
      });
    },
  },
};

// ---------- Startseite ----------
/** Maler bäuchlings im Fell, Arm mit Pinsel baumelt über die Stirn */
function malerSchlaf(c, a) {
  const hf = "#b9774a"; for (const [x, y] of [[74, -8], [84, 8]]) { c.beginPath(); c.moveTo(44, y - 6); c.quadraticCurveTo(x - 10, y - 14, x + 14, y + 6); strich(c, 18, INK); strich(c, 10, hf); shape(c, ell(x + 18, y + 4, 8, 12, -0.3), hf, INK, 4.5); }
  shape(c, fell([[0, -34 - a * 5], [44, -26], [60, 0], [44, 18], [-30, 18], [-46, 0], [-34, -26]], 18, 8, 0.4), TUE, INK, 5); for (const [x, y] of [[-6, -16], [18, -20], [36, -6], [10, 2]]) shape(c, ell(x, y, 5, 3.6), TUED, null);
  at(c, -52, -14, -0.12 + a * 0.04, 1, () => { shape(c, fell([[0, -36], [28, -24], [34, 6], [20, 32], [0, 38], [-20, 32], [-34, 6], [-28, -24]], 18, 8, 0.4), "#f4ead6", INK, 5); shape(c, ell(-3, 0, 23, 19), hf, INK, 3.5); c.beginPath(); for (const x of [-12, 8]) { c.moveTo(x - 6, -5); c.quadraticCurveTo(x, 1, x + 6, -5); } strich(c, 4, INK); shape(c, ell(-2, 6, 7, 6), "#d6935f", INK, 3); shape(c, ell(-2, 17, 4 + a * 2, 3 + a * 2.5), "#5a1520", INK, 3); });
  at(c, -14, 14, 0.12 + a * 0.05, 1, () => { c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 30); strich(c, 18, INK); strich(c, 10, hf); c.beginPath(); c.moveTo(-14, 38); c.lineTo(20, 32); strich(c, 11, INK); strich(c, 5, HOLZH); shape(c, ell(27, 31, 11, 7, -0.15), LEH, INK, 4); shape(c, ell(1, 34, 10), hf, INK, 4.5); });
}
const OEFF = runde([[330, 330], [372, 196], [486, 128], [650, 116], [812, 136], [918, 214], [952, 350], [930, 480], [880, 640], [390, 640], [344, 470]], 70);
function gluehlampe(c, x, y, t) {
  const g = 0.55 + 0.45 * smooth((Math.sin(t * 1.1 + 0.2) + 0.6) / 1.4), sw = Math.sin(t * 1.3) * 0.04, gaehn = 1 - g * 0.35; at(c, x, y, sw, 1, () => {
    c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 118); strich(c, 10, INK); strich(c, 4.5, "#c98548"); glow(c, 0, 196, 210, "215,255,120", 0.75 * g + 0.1);
    const n = q => { q.moveTo(-13, 118); q.bezierCurveTo(-92, 146, -88, 268, 0, 278); q.bezierCurveTo(88, 268, 92, 146, 13, 118); q.closePath(); }; shape(c, n, `rgba(225,255,150,${0.2 + 0.3 * g})`, INK, 8);
    // Glühwürmchen: Leuchthintern, Flügel, gähnender Mund, Schlafauge
    at(c, 0, 206, -0.12, 1, () => {
      for (const f of [-1, 1]) shape(c, ell(f * 26 - 4, -30, 24, 12, f * -0.5), "rgba(230,255,250,.92)", INK, 4.5); glow(c, -26, 20, 76, "240,255,130", g); shape(c, ell(-20, 18, 32, 25, 0.35), lin(c, -8, 44, [[0, "#f4ff8c"], [1, g > 0.7 ? "#d3f04a" : "#aebf4e"]]), INK, 5.5); c.beginPath(); c.moveTo(-26, -5); c.quadraticCurveTo(-34, 16, -30, 40); c.moveTo(-10, -4); c.quadraticCurveTo(-16, 18, -10, 40); strich(c, 4, "#8fa63a");
      c.beginPath(); c.moveTo(16, -30); c.quadraticCurveTo(12, -50, 0, -52); c.moveTo(28, -30); c.quadraticCurveTo(34, -50, 46, -48); strich(c, 5, INK); shape(c, ell(20, -6, 30, 28), LEH, INK, 5.5); shape(c, ell(10, -20, 12, 6, -0.4), LEHH, null); shape(c, ell(24, 6, 10 * gaehn, 13 * gaehn), "#5a1520", INK, 4.5); shape(c, ell(24, 12 * gaehn, 5.5, 4), "#ff8f8a", null); c.beginPath(); c.moveTo(3, -9); c.quadraticCurveTo(9, -4, 14, -9); c.moveTo(30, -9); c.quadraticCurveTo(36, -4, 42, -9); strich(c, 5, INK);
    });
    c.save(); c.beginPath(); n(c); c.clip(); c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * 28 - 90, 110); c.quadraticCurveTo(i * 28 - 20, 200, i * 28 + 70, 285); c.moveTo(i * 28 + 90, 110); c.quadraticCurveTo(i * 28 + 20, 200, i * 28 - 70, 285); } strich(c, 3, "rgba(110,61,34,.75)"); c.restore(); shape(c, n, null, INK, 6); shape(c, box(-18, 108, 36, 16, 6), "#c98548", INK, 5);
  });
}
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; const fl = 0.9 + 0.1 * Math.sin(t * 7);
  c.fillStyle = lin(c, 100, 560, [[0, "#117f8a"], [0.35, "#4dc3b5"], [0.62, "#ffd98a"], [0.86, "#ff9d55"]]); c.fillRect(300, 90, 680, 570);
  // Tal in der Abendsonne
  inside(c, q => zug(q, OEFF), () => {
    glow(c, 640, 400, 400, "255,240,170", 1); c.fillStyle = "#fff3bd"; c.beginPath(); c.arc(640, 372, 178, 0, TAU); c.fill(); for (const [x, y, s] of [[440, 196, 0.8], [850, 236, 0.9], [790, 176, 0.5]]) { c.fillStyle = "rgba(255,240,205,.9)"; c.beginPath(); c.ellipse(x, y, 74 * s, 12 * s, 0, 0, TAU); c.ellipse(x + 18 * s, y - 11 * s, 44 * s, 14 * s, 0, 0, TAU); c.fill(); }
    c.fillStyle = "#d98d62"; c.beginPath(); c.moveTo(300, 470); for (const [x, y] of [[330, 392], [430, 386], [456, 444], [560, 450], [720, 452], [760, 380], [850, 376], [872, 430], [980, 426], [980, 700], [300, 700]]) c.lineTo(x, y); c.fill(); c.fillStyle = "#e9a95d"; c.fillRect(300, 462, 700, 240);
    shape(c, q => { q.moveTo(560, 462); q.bezierCurveTo(420, 476, 380, 498, 520, 510); q.bezierCurveTo(640, 522, 560, 560, 360, 600); q.lineTo(940, 600); q.bezierCurveTo(960, 540, 700, 530, 800, 506); q.bezierCurveTo(880, 486, 760, 470, 700, 462); q.closePath(); }, lin(c, 462, 600, [[0, "#a5f0dc"], [1, TUE]]), "#fbe2ae", 9); c.beginPath(); for (const [x, y, l] of [[540, 486, 50], [690, 482, 44], [760, 520, 60], [470, 548, 60], [800, 552, 70]]) { c.moveTo(x, y); c.lineTo(x + l + Math.sin(t * 2 + x) * 8, y); } strich(c, 4, "rgba(255,255,255,.85)");
    felsbogen(c, 424, 500, 170, 176, 42, "#dc9a4c"); felsbogen(c, 868, 506, 190, 206, 50, "#e0a052"); for (const [x, y, l] of [[427, 417, 42], [872, 409, 50]]) { inside(c, ell(x, y, l), () => { c.fillStyle = lin(c, y - l, y + l, [[0, "#ffe7a0"], [0.5, "#fff3c4"], [0.51, "#eeb468"], [1, "#e09a50"]]); c.fillRect(x - l, y - l, 2 * l, 2 * l); c.fillStyle = "#d98d62"; c.beginPath(); c.moveTo(x - l, y); c.lineTo(x - l, y - l * 0.36); c.lineTo(x - l * 0.4, y - l * 0.36); c.lineTo(x - l * 0.2, y); c.fill(); shape(c, q => { q.moveTo(x + l * 0.1, y + 3); q.bezierCurveTo(x - l * 0.9, y + l * 0.2, x + l * 0.5, y + l * 0.26, x - l * 0.9, y + l); q.lineTo(x + l * 0.6, y + l); q.bezierCurveTo(x + l, y + l * 0.3, x - l * 0.1, y + l * 0.25, x + l * 0.4, y + 3); q.closePath(); }, lin(c, y, y + l, [[0, "#a5f0dc"], [1, TUE]]), "#fbe2ae", 4); }); shape(c, ell(x, y, l), null, INK, 6); }
    busch(c, 520, 500, 0.5, "#8fa544"); busch(c, 768, 498, 0.45, "#7f9a3c");
  });
  // Höhlenwand mit Feuerschein von rechts unten
  const wand = q => { q.rect(-10, -10, 1300, 740); zug(q, [...OEFF].reverse()); }; c.beginPath(); wand(c); c.fillStyle = lin(c, 0, 720, [[0, "#5a2420"], [0.5, "#a04c2c"], [1, "#7a3524"]]); c.fill("evenodd");
  c.save(); c.beginPath(); wand(c); c.clip("evenodd"); glow(c, 1100, 520, 480, "255,176,84", 0.85 * fl); glow(c, 160, 230, 260, "255,160,90", 0.3);
  c.beginPath(); for (const l of [[[0, 90], [80, 116], [190, 84], [300, 110]], [[980, 66], [1060, 92], [1180, 70], [1290, 100]], [[1010, 580], [1100, 566], [1190, 590], [1290, 572]], [[0, 330], [90, 318], [180, 342], [320, 326]]]) l.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); strich(c, 9, "rgba(70,22,26,.35)");
  c.beginPath(); zug(c, OEFF); strich(c, 44, "rgba(255,208,130,.5)"); c.restore(); c.beginPath(); zug(c, OEFF); strich(c, 9, INK);
  // Malereien seiner Tore: links Fallrückzieher und Jubel, rechts der Schuss
  const f1 = "#fbe3b0"; mann(c, 66, 262, 1.25, "schuss", f1, { haar: true }); c.beginPath(); c.setLineDash([4, 13]); c.moveTo(112, 238); c.quadraticCurveTo(168, 150, 218, 216); strich(c, 6, f1); c.setLineDash([]); at(c, 226, 222, 0.5, 1, () => { c.fillStyle = TUEH; c.fillRect(-11, -11, 22, 22); }); torBild(c, 244, 268, 1.25, f1); mann(c, 160, 296, 0.62, "staunt", TUEH); handab(c, 60, 150, 0.85, TUEH, -0.2);
  mann(c, 1010, 476, 1.0, "jubel", "#5e1d14"); mann(c, 1064, 466, 1.35, "sprung", "#5e1d14", { haar: true }); mann(c, 1120, 476, 1.0, "jubel", "#5e1d14"); at(c, 1102, 384, 0.4, 1, () => { c.fillStyle = "#5e1d14"; c.fillRect(-11, -11, 22, 22); }); handab(c, 1236, 444, 0.95, "#5e1d14", 0.25); torBild(c, 1172, 480, 1.0, "#5e1d14");
  // Boden der Höhle
  c.beginPath(); c.moveTo(-10, 632); c.bezierCurveTo(200, 600, 400, 616, 640, 612); c.bezierCurveTo(900, 608, 1100, 600, 1290, 626); c.lineTo(1290, 730); c.lineTo(-10, 730); c.closePath(); c.fillStyle = lin(c, 604, 720, [[0, "#d98d4e"], [1, "#8d4526"]]); c.fill(); strich(c, 7, INK); glow(c, 1130, 660, 260, "255,200,110", 0.6 * fl, 0.35);
  // Mammut nickt ein, der Maler schläft oben auf
  const nick = 0.5 + 0.5 * Math.sin(t * 1.5), z = 0.84; K.schatten(c, 176, 210, 0.4, 712); at(c, 176, 716, 0, z, () => mammut(c, { t: t * 0.4, augen: "schlaf", nick: nick * 0.7 + 0.2, r: [[0, -236], [8, -170], [-14, -90], [40 + nick * 8, -54]], lw: 6.6 }));
  at(c, 182, 716 - 446 * z + (nick * 0.7 + 0.2) * 34, 0.03, 1.15, () => malerSchlaf(c, nick));
  c.save(); c.fillStyle = linX(c, 0, 400, [[0, "rgba(44,12,40,.5)"], [0.75, "rgba(44,12,40,.16)"], [1, "rgba(44,12,40,0)"]]); c.fillRect(0, 0, 400, 720); c.restore();
  // Schlafblase am Rüssel
  const bl = 13 + nick * 9; shape(c, ell(214 + bl, 676 - bl * 0.5, bl), "rgba(190,245,238,.8)", INK, 5); c.beginPath(); c.arc(214 + bl, 676 - bl * 0.5, bl * 0.6, 3.6, 4.6); strich(c, 4, "#fff");
  gluehlampe(c, 1108, 60, t);
  // Lagerfeuer
  at(c, 1132, 680, 0, 1, () => { for (const [a, x] of [[0.22, -8], [-0.22, 8]]) at(c, x, 4, a, 1, () => shape(c, box(-62, -11, 124, 22, 10), HOLZ, INK, 6)); flamme(c, 128, t, 6.5); for (const [x, y, r] of [[-78, 14, 22], [-40, 24, 23], [4, 27, 24], [48, 23, 22], [82, 12, 20]]) fels(c, [[x, y - r * 0.8], [x + r, y - r * 0.2], [x + r * 0.7, y + r * 0.7], [x - r * 0.7, y + r * 0.7], [x - r, y - r * 0.1]], x > 40 || x < -60 ? TUE : FELS, 5.5, 20); });
  for (let i = 0; i < 9; i++) { const [u, v] = streu(i + 4), q = (t * 0.35 + v) % 1; c.fillStyle = `rgba(255,215,110,${(1 - q) * 0.95})`; c.beginPath(); c.arc(1132 + (u - 0.5) * 90 + Math.sin(q * 7 + i) * 14, 580 - q * 210, 4.5 - q * 2, 0, TAU); c.fill(); }
  // Podest: liegendes Steinrad, gegen das Wegrollen gesichert
  K.schatten(c, 640, 330, 0.42, 694); at(c, 640, 560, 0, 1, () => { tisch(c, 296, 46, 84, 7.5); c.beginPath(); for (const [x, y] of [[-240, 62], [-190, 96], [196, 92], [250, 54]]) { c.moveTo(x, y); c.lineTo(x + 18, y + 9); c.lineTo(x + 32, y - 2); } strich(c, 5, "rgba(95,50,30,.5)"); });
  shape(c, poly([[906, 706], [1022, 706], [914, 640]]), lin(c, 640, 706, [[0, HOLZH], [1, HOLZ]]), INK, 7); c.beginPath(); c.moveTo(926, 690); c.lineTo(980, 692); c.moveTo(924, 670); c.lineTo(944, 676); strich(c, 4, HOLZD);
  K.schatten(c, 640, 100, 0.35, 560); K.schatten(c, 822, 44, 0.3, 566); h.ball(826, 522, 40); h.kopf(640, 418, 112, { look: 0 });
}
export default {
  name: "Steinzeit-Erfinder", satz: "Vor sehr langer Zeit wird der Fußball erfunden, und erst mal alles falsch.", zeit: 2.16,
  arena, hinten, lage,
  kopf: { name: "Erfinderin Uga", char: { skin: "#e8a274", hair: LEH, acc: TUE }, stil: uga, superName: "Erste Treppe", superSatz: "Steinstufen schieben sich hoch, der Ball hüpft hinauf. Wer oben steht, köpft ihn weg.", superFarbe: TUEH, superbild },
  schuh, ball, rahmen, tor, knopf: GOLD, start,
};
