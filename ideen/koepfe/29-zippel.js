// Zippel: Plüschkopf mit Reißverschluss als Mund. Super: Der Ball zieht als Schieber den Rasen auf, wer nicht springt, plumpst ins Futter.
import * as K from "../kit.js";
import { ARENAS } from "/js/content/config.js";
import { TEILE } from "/js/ui/render/render.js";
const { INK, G, M, FT, W, TAU, at, box, ell, glow, inside, layer, blit, lin, linX, poly, shape, star, streu, strich } = K;
const L = 0.085, WEISS = 0.24, PI = Math.PI;                                          // Kontur, Sticker-Rand (Radius = 1)
const MINZ = ["#d8ffee", "#9af2d0", "#58cba9"], TIEF = "#2c8f78", GOLD = ["#fff0a0", "#ffca35", "#d98d12"], PINK = ["#ff9fd0", "#ff4fa3", "#c4217a"], BAND = "#d42a86", CREME = "#fff6e2";

// ---------- Reißverschluss: P(u) Mittellinie, auf(u) = [oben, unten] halbe Öffnung, u 0..1 ----------
const bez = (p, u, k) => (1 - u) ** 3 * p[0][k] + 3 * (1 - u) ** 2 * u * p[1][k] + 3 * (1 - u) * u * u * p[2][k] + u ** 3 * p[3][k];
const kurve = p => u => [bez(p, u, 0), bez(p, u, 1)];
function kanten(P, auf, N = 90, senk = false) {                                      // Punkte beider Ränder mit Normalen (nach unten positiv)
  const o = [], v = [];
  for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = P(u), a = P(Math.max(0, u - 0.01)), b = P(Math.min(1, u + 0.01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = senk ? [0, 1] : [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], [h, d] = auf(u); o.push([x - n[0] * h, y - n[1] * h, n]); v.push([x + n[0] * d, y + n[1] * d, n]); }
  return { o, v };
}
const offen = q => poly([...q.o, ...[...q.v].reverse()]);
const bandform = (q, b) => poly([...q.o.map(([x, y, n]) => [x - n[0] * b, y - n[1] * b]), ...[...q.v].reverse().map(([x, y, n]) => [x + n[0] * b, y + n[1] * b])]);
/** Zähne: seite -1 oben, 1 unten; greifen ineinander, wo zu ist */
function zaehne(c, q, n, seite, zl, zw, lw, sy = 1) {
  const r = seite < 0 ? q.o : q.v, s = [0]; for (let i = 1; i < r.length; i++) s.push(s[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]));
  const ges = s[s.length - 1];
  for (let k = 0; k < n; k++) {
    const z = ges * (k + (seite < 0 ? 0.28 : 0.72)) / n; let i = 1; while (i < s.length - 1 && s[i] < z) i++;
    const f = (z - s[i - 1]) / (s[i] - s[i - 1] || 1), x = K.mix(r[i - 1][0], r[i][0], f), y = K.mix(r[i - 1][1], r[i][1], f), nn = r[i][2];
    at(c, x, y, Math.atan2(nn[1], nn[0]) - PI / 2, 1, () => { const y0 = seite < 0 ? -zl * 0.62 : -zl * 0.38; shape(c, box(-zw / 2, y0, zw, zl, zw * 0.36), lin(c, y0, y0 + zl, [[0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[2]]]), INK, lw); }, sy);
  }
}
/** Steppfutter mit Sternen, in den aktuellen Ausschnitt */
function futter(c, x0, y0, x1, y1, g, lw) {
  c.fillStyle = lin(c, y0, y1, [[0, PINK[2]], [0.45, PINK[1]], [1, "#ff86c2"]]); c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let j = 0, y = y0; y < y1 + g; y += g * 0.5, j++) for (let x = x0 + (j % 2) * g * 0.5; x < x1 + g; x += g) { shape(c, ell(x - g * 0.06, y - g * 0.1, g * 0.27, g * 0.17), "rgba(255,190,225,.42)", null); }
  c.beginPath(); for (let x = x0 - (y1 - y0) - g; x < x1 + g; x += g) { c.moveTo(x, y0); c.lineTo(x + (y1 - y0), y1); c.moveTo(x + (y1 - y0), y0); c.lineTo(x, y1); } strich(c, lw, "rgba(150,14,88,.55)");
}
const schieber = (c, g, w, hell = true) => {                                          // Schieber mit baumelndem Anhänger, 0,0 = Mitte
  at(c, 0, 0, w, g, () => {
    const T = c => { c.moveTo(-0.1, 0.2); c.lineTo(0.1, 0.2); c.lineTo(0.17, 0.62); c.quadraticCurveTo(0, 0.78, -0.17, 0.62); c.closePath(); };
    if (hell) { c.beginPath(); T(c); star(0, 0.86, 0.17, 0.33)(c); strich(c, WEISS * 0.9, "#fff"); }
    shape(c, T, linX(c, -0.17, 0.17, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), INK, 0.06); shape(c, star(0, 0.86, 0.16, 0.32), PINK[1], INK, 0.06); shape(c, ell(-0.06, 0.78, 0.05, 0.035, -0.6), "#ffd0e8", null);
  });
  shape(c, c => { c.moveTo(-0.2 * g, -0.16 * g); c.quadraticCurveTo(0, -0.26 * g, 0.2 * g, -0.16 * g); c.lineTo(0.15 * g, 0.17 * g); c.quadraticCurveTo(0, 0.24 * g, -0.15 * g, 0.17 * g); c.closePath(); }, lin(c, -0.24 * g, 0.22 * g, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), INK, 0.065 * g);
  shape(c, box(-0.055 * g, -0.12 * g, 0.11 * g, 0.32 * g, 0.05 * g), GOLD[0], INK, 0.045 * g);
};

// ---------- Figur (Radius 1) ----------
const zotteln = (rx, ry, y0, n, tief0, s0 = 0) => c => {
  for (let i = 0; i <= n; i++) {
    const a = -PI / 2 + i / n * TAU, d = TAU / n, sn = Math.cos(a) >= 0 ? 1 : -1, tief = tief0 * (1 - K.smooth((Math.sin(a) - 0.25) / 0.45)), j = 1 + 0.035 * Math.sin((i % n) * 4.7 + s0) * tief / tief0;
    const p = (w, r) => [Math.cos(w) * rx * r, y0 + Math.sin(w) * ry * r];
    if (!i) { c.moveTo(...p(a, 1 - tief)); continue; }
    const z = a - d * (0.5 - sn * 0.24), v = a - d;
    c.bezierCurveTo(...p(K.mix(v, z, 0.1), (1 + tief * 1.5) * j), ...p(K.mix(v, z, 0.95), (1 + tief * 2.1) * j), ...p(K.mix(z, a, 0.25), (1 + tief * 1.0) * j)); c.quadraticCurveTo(...p(K.mix(z, a, 0.75), 1 + tief * 0.6), ...p(a, 1 - tief));
  }
  c.closePath();
};
const FELL = zotteln(1.12, 1.05, 0.1, 19, 0.062);
const ohrform = (p, b) => c => {                                                       // Schlauch um die Bézierlinie p, Breite b(u)
  const l = [], r = [], N = 40; for (let i = 0; i <= N; i++) { const u = Math.sin(i / N * PI / 2), x = bez(p, u, 0), y = bez(p, u, 1), a = Math.atan2(bez(p, Math.min(1, u + 0.02), 1) - bez(p, Math.max(0, u - 0.02), 1), bez(p, Math.min(1, u + 0.02), 0) - bez(p, Math.max(0, u - 0.02), 0)), w = b(u); l.push([x + Math.sin(a) * w, y - Math.cos(a) * w]); r.push([x - Math.sin(a) * w, y + Math.cos(a) * w]); }
  poly([...l, ...r.reverse()])(c);
};
const LANG = {                                                                         // langes Ohr
  "": [[-0.5, -0.62], [-0.78, -1.75], [-1.72, -1.5], [-1.5, 0.12]], happy: [[-0.5, -0.62], [-0.7, -1.5], [-1.2, -1.95], [-1.86, -1.42]],
  sad: [[-0.6, -0.62], [-1.15, -1.02], [-1.42, -0.2], [-1.3, 0.98]], angry: [[-0.48, -0.6], [-0.56, -1.1], [-0.72, -1.6], [-0.66, -2.02]],
};
const KURZ = { "": [0.68, -0.72, 0.42, 1], happy: [0.7, -0.76, 0.6, 1.1], sad: [0.92, -0.5, 1.75, 0.98], angry: [0.56, -0.8, 0.08, 1.22] };   // x, y, Drehung, Länge
const breit = u => (0.17 + 0.13 * Math.sin(Math.min(1, u * 1.15) * PI * 0.62)) * (u > 0.8 ? Math.sqrt(Math.max(0, 1 - ((u - 0.8) / 0.2) ** 2)) : 1);
const KO = c => { c.moveTo(-0.32, 0.22); c.bezierCurveTo(-0.44, -0.3, -0.3, -0.68, 0.02, -0.7); c.bezierCurveTo(0.34, -0.68, 0.44, -0.28, 0.32, 0.22); c.closePath(); };
function ohren(c, m, t, weiss) {
  const w = m === "angry" ? Math.sin(t * 16) * 0.012 : Math.sin(t * 2.2) * 0.035, p = LANG[m].map(([x, y], i) => [x + w * i, y - Math.abs(w) * i * 0.4]), lo = ohrform(p, breit), [x, y, a, l] = KURZ[m];
  if (weiss) { c.beginPath(); lo(c); strich(c, WEISS, "#fff"); at(c, x, y, a + w, l, () => { c.beginPath(); KO(c); strich(c, WEISS / l, "#fff"); }); return; }
  shape(c, lo, linX(c, -1.6, -0.4, [[0, MINZ[1]], [1, MINZ[2]]]), INK, L);
  inside(c, lo, () => { shape(c, ohrform(p, u => breit(u) * 0.52), PINK[0], null); c.beginPath(); ohrform(p, u => breit(u) * 0.52)(c); c.setLineDash([0.07, 0.07]); strich(c, 0.032, PINK[2]); c.setLineDash([]); });
  c.beginPath(); lo(c); strich(c, L, INK);
  at(c, x, y, a + w, l, () => {                                                       // kurzes Ohr aus Karostoff, aufgenäht
    shape(c, KO, "#ffd34d", INK, L);
    inside(c, KO, () => { for (const [k, col] of [[0, "rgba(255,79,163,.62)"], [1, "rgba(255,79,163,.62)"]]) { c.fillStyle = col; for (let i = -3; i < 4; i++) k ? c.fillRect(-0.6, i * 0.24 - 0.06, 1.2, 0.12) : c.fillRect(i * 0.24 - 0.06, -0.9, 0.12, 1.4); } c.beginPath(); for (let i = -3; i < 4; i++) { c.moveTo(i * 0.24 + 0.12, -1); c.lineTo(i * 0.24 + 0.12, 0.5); c.moveTo(-0.6, i * 0.24 + 0.12); c.lineTo(0.6, i * 0.24 + 0.12); } strich(c, 0.022, "#fff"); shape(c, ell(0.34, 0, 0.16, 0.7), "rgba(150,60,20,.22)", null); });
    c.beginPath(); for (const [x1, y1, b] of [[-0.35, -0.12, 0.1], [-0.3, -0.42, 0.5], [-0.1, -0.64, 1.1], [0.16, -0.64, 1.9], [0.33, -0.4, 2.6], [0.37, -0.1, 3.0]]) { c.moveTo(x1 - Math.cos(b) * 0.09, y1 - Math.sin(b) * 0.09); c.lineTo(x1 + Math.cos(b) * 0.09, y1 + Math.sin(b) * 0.09); } strich(c, 0.05, INK);
    c.beginPath(); KO(c); strich(c, L, INK);
  });
}
const watte = (c, x, y, g, lw = 0.07) => {
  const k = [[-0.17, 0.02, 0.15], [0.02, -0.08, 0.17], [0.2, 0.03, 0.14], [-0.08, 0.17, 0.17], [0.12, 0.19, 0.16]], alle = c => { for (const [a, b, r] of k) { c.moveTo(x + (a + r) * g, y + b * g); c.arc(x + a * g, y + b * g, r * g, 0, TAU); } };
  c.beginPath(); alle(c); strich(c, g > 2 ? 11 : lw * 2, INK); c.fillStyle = "#e3e6f8"; c.fill(); for (const [a, b, r] of k) shape(c, ell(x + (a - 0.02) * g, y + (b - 0.03) * g, r * 0.8 * g), "#fff", null);
  c.beginPath(); for (const [a, b, r] of k.slice(0, 3)) { c.moveTo(x + (a + r * 0.45) * g, y + (b + r * 0.1) * g); c.arc(x + a * g, y + (b + r * 0.1) * g, r * 0.45 * g, 0, 2.2); } strich(c, lw * 0.45, "#aeb4de");
};
const F = 0.1;
function auge(c, x, y, m, o, s) {
  const g = s < 0 ? 0.315 : 0.28, a = o.look ?? 0, e = ell(x, y, g * 0.94, g * 1.06);
  if (m === "happy" || o.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.1, 0.2, PI * 1.05, PI * 1.95); else { c.moveTo(x - 0.18, y); c.lineTo(x + 0.18, y); } strich(c, 0.105, INK); return; }
  shape(c, e, "#fff", INK, 0.07);
  inside(c, e, () => {
    const pr = m === "angry" ? 0.12 : 0.185, px = x + Math.cos(a) * 0.05, py = y + (m === "sad" ? 0.05 : Math.sin(a) * 0.07 + 0.01);
    shape(c, ell(px, py, pr, pr * 1.1), "#8b3fd1", null); shape(c, ell(px, py - 0.01, pr * 0.76, pr * 0.84), INK, null); shape(c, ell(px - pr * 0.36, py - pr * 0.42, pr * 0.36), "#fff", null); shape(c, ell(px + pr * 0.4, py + pr * 0.42, pr * 0.18), "#fff", null);
    if (m === "sad") { shape(c, ell(x, y + g * 1.02, g, 0.09), "rgba(150,225,255,.95)", null); shape(c, poly([[x - 0.4, y - 0.5], [x + 0.4, y - 0.5], [x + 0.4, y - 0.1 + s * 0.09], [x - 0.4, y - 0.1 - s * 0.09]]), MINZ[1], INK, 0.07); }
    if (m === "angry") shape(c, poly([[x - 0.4, y - 0.6], [x + 0.4, y - 0.6], [x + 0.4, y - 0.06 - s * 0.16], [x - 0.4, y - 0.06 + s * 0.16]]), MINZ[2], INK, 0.09);
  });
  shape(c, e, null, INK, 0.07);
}
function mund(c, m, t) {
  const Z = {
    "": { P: kurve([[-0.76, 0.3], [-0.4, 0.74], [0.54, 0.76], [0.96, 0.26]]), auf: () => [0, 0], n: 7, s: 0.83, b: 0.125, zl: 0.17, zw: 0.072, band: "#ff9fd0" },
    happy: { P: kurve([[-0.8, 0.22], [-0.4, 0.46], [0.5, 0.46], [0.92, 0.16]]), auf: u => { const k = Math.sin(Math.min(1, u / 0.97) * PI) ** 0.62; return [0, 0.6 * k]; }, n: 8, s: 0.97 },
    sad: { P: kurve([[-0.72, 0.84], [-0.4, 0.3], [0.46, 0.3], [0.86, 0.8]]), auf: u => { const k = u < 0.6 ? Math.sin(u / 0.6 * PI) ** 0.8 : 0; return [0.05 * k, 0.12 * k]; }, n: 6, s: 0.62 },
    angry: { P: u => { const z = u * 6, i = Math.floor(z), f = z - i, k = (i % 2 ? 1 - f : f) * 2 - 1; return [-0.8 + u * 1.72, 0.52 - k * 0.11 - Math.sin(u * PI) * 0.04]; }, auf: () => [0, 0], n: 7, s: 0.985, senk: true },
  }[m], q = kanten(Z.P, Z.auf, 90, Z.senk), O = offen(q), b = Z.b || (m === "angry" ? 0.21 : 0.155);
  shape(c, bandform(q, b), Z.band || BAND, INK, Z.band ? 0.06 : L * 0.9);
  if (m !== "angry") inside(c, O, () => { futter(c, -1, 0.1, 1.2, 1.2, 0.3, 0.028); if (m === "happy") { shape(c, ell(0.06, 0.98, 0.46, 0.2), PINK[0], INK, 0.055); shape(c, star(0.06, 0.94, 0.05, 0.11), GOLD[1], null); for (const [x, y] of [[-0.5, 0.52], [0.6, 0.5]]) shape(c, star(x, y, 0.045, 0.1), GOLD[0], null); } });
  const zl = Z.zl || (m === "angry" ? 0.31 : 0.25), zw = Z.zw || (m === "happy" ? 0.145 : 0.112);
  const zk = Z.band ? 0.024 : 0.045; zaehne(c, q, Z.n, -1, zl, zw, zk); zaehne(c, q, Z.n, 1, zl, zw, zk);
  if (m === "sad") { watte(c, -0.2, 0.62, 1.12); }
  const [x, y] = Z.P(Z.s), w = { "": Math.sin(t * 2.4) * 0.1, happy: -1.15 + Math.sin(t * 6) * 0.12, sad: Math.sin(t * 1.6) * 0.05, angry: -0.7 + Math.sin(t * 14) * 0.05 }[m];
  at(c, x, y, 0, 1, () => schieber(c, m === "sad" ? 0.82 : 0.92, w));
}
function figur(c, m, o) {
  const t = o.t || 0; c.lineJoin = c.lineCap = "round";
  ohren(c, m, t, true); c.beginPath(); FELL(c); strich(c, WEISS, "#fff");
  ohren(c, m, t);
  shape(c, FELL, lin(c, -0.95, 1.05, [[0, MINZ[0]], [0.42, MINZ[1]], [1, m === "angry" ? "#43b797" : MINZ[2]]]), INK, L);
  inside(c, FELL, () => {
    glow(c, -0.35, -0.55, 0.75, "240,255,248", 0.75);
    for (const [x, y, d] of [[-0.86, -0.28, 1], [-0.95, 0.12, 1], [-0.86, 0.5, 0.8], [0.92, -0.24, -1], [1.0, 0.0, -1], [0.94, 0.48, -0.9], [-0.52, -0.68, 0.5], [0.44, -0.74, -0.5]]) at(c, x, y, d * 0.25, 1, () => { c.beginPath(); c.moveTo(-0.09, -0.07); c.quadraticCurveTo(-0.05, 0.07, 0.01, 0.09); c.quadraticCurveTo(0.02, 0.0, 0.09, -0.04); strich(c, 0.045, "rgba(30,130,105,.6)"); });
    c.beginPath(); c.moveTo(0.02, -1.0); c.quadraticCurveTo(0.12, -0.7, F, -0.42); c.setLineDash([0.07, 0.085]); strich(c, 0.05, "rgba(40,150,122,.9)"); c.setLineDash([]); // Stirnnaht
    if (m !== "sad") for (const s of [-1, 1]) shape(c, ell(F + s * 0.7, m === "happy" ? 0.1 : 0.2, 0.15, 0.1), m === "angry" ? "rgba(255,70,110,.85)" : "rgba(255,110,170,.8)", null);
  });
  const ey = m === "sad" ? -0.12 : -0.15;
  for (const s of [-1, 1]) auge(c, F + s * 0.375, ey, m, o, s);
  // Brauen: Fellbüschel
  for (const s of [-1, 1]) { const [y, a] = { "": [-0.58, s * 0.08], happy: [-0.47, s * 0.2], sad: [-0.56, s * 0.42], angry: [-0.4, -s * 0.44] }[m]; at(c, F + s * 0.38, y + (m === "" && s > 0 ? -0.04 : 0), a, 1, () => shape(c, c => { c.moveTo(-0.17, 0.05); c.quadraticCurveTo(-0.1, -0.1, 0.02, -0.07); c.quadraticCurveTo(0.14, -0.08, 0.18, 0.05); c.quadraticCurveTo(0, -0.005, -0.17, 0.05); c.closePath(); }, TIEF, INK, 0.045)); }
  mund(c, m, t);
  const ny = { "": 0.23, happy: 0.17, sad: 0.23, angry: 0.18 }[m];
  shape(c, c => { c.moveTo(F, ny + 0.12); c.bezierCurveTo(F - 0.2, ny, F - 0.15, ny - 0.13, F, ny - 0.07); c.bezierCurveTo(F + 0.15, ny - 0.13, F + 0.2, ny, F, ny + 0.12); c.closePath(); }, PINK[1], INK, 0.055); shape(c, ell(F - 0.055, ny - 0.03, 0.035, 0.022, -0.4), "#ffd6ea", null);
}
let deck = 1;
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                               // eigene Silhouette statt der runden Grundform
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; const q = { ...o, look: o.look === undefined ? 0 : dir > 0 ? o.look : PI - o.look }; at(c, x, y, 0, r * dir, () => figur(c, P.mood, q), r); }, mouth() {} },
};

// ---------- Plüschland ----------
const naht = (c, p, w = 5, col = "rgba(255,255,255,.75)", d = [18, 13]) => { c.save(); c.setLineDash(d); c.beginPath(); p(c); strich(c, w, col); c.restore(); };
function wolke(b, x, y, g) {
  b.beginPath(); b.moveTo(x, -420); b.lineTo(x, y - 40 * g); strich(b, 3, "rgba(120,60,140,.45)");
  const k = [[-92, 10, 44], [-42, -22, 56], [26, -30, 62], [88, 4, 48], [0, 22, 60]]; b.beginPath(); for (const [a, q, r] of k) { b.moveTo(x + (a + r) * g, y + q * g); b.arc(x + a * g, y + q * g, r * g, 0, TAU); } strich(b, 10, "#8a5aa8"); b.fillStyle = "#e8d6f6"; b.fill(); for (const [a, q, r] of k) shape(b, ell(x + a * g - 3, y + q * g - 8 * g, r * 0.86 * g), "#fffafd", null);
  b.beginPath(); for (const [a, q, r] of [[-46, -14, 24], [30, -20, 28], [80, 12, 18]]) { b.moveTo(x + (a + r) * g, y + q * g); b.arc(x + a * g, y + q * g, r * g, 0, 2.6); } strich(b, 5, "#dcc6ee");
}
function huegel(b, y, p, f, nahtCol) { const q = c => { c.moveTo(-60, FT + 10); c.lineTo(-60, y); p(c); c.lineTo(W + 60, FT + 10); c.closePath(); }; shape(b, q, f, "#5b3d7e", 5); b.save(); b.translate(0, 18); naht(b, c => { c.moveTo(-60, y); p(c); }, 4, nahtCol); b.restore(); return q; }
function teddy(b, x, y, g, f, d, ohr) {                                                // kleine Plüschfans am Feldrand
  at(b, x, y, 0, g, () => { for (const s of [-1, 1]) if (ohr) shape(b, ell(s * 20, -58, 10, 28, s * 0.18), f, INK, 5); else shape(b, ell(s * 25, -40, 14), f, INK, 5); shape(b, ell(0, 10, 36, 34), f, INK, 5); shape(b, ell(0, -18, 34, 31), f, INK, 5); shape(b, ell(0, -9, 15, 11), d, null); b.fillStyle = INK; for (const s of [-1, 1]) { b.beginPath(); b.arc(s * 13, -23, 4.4, 0, TAU); b.fill(); } shape(b, ell(0, -14, 5, 3.6), INK, null); b.beginPath(); b.arc(0, -9, 6, 0.3, 2.8); strich(b, 3, INK); });
}
function land(b, R) {
  b.fillStyle = lin(b, -300, FT, [[0, "#8d5fd0"], [0.45, "#d987d8"], [0.8, "#ffb4c4"], [1, "#ffe0b8"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 10);
  b.beginPath(); for (let x = -420; x < W + 100; x += 46) { b.moveTo(x, -300); b.lineTo(x + 640, FT); } strich(b, 5, "rgba(255,255,255,.055)");
  // Knopf als Sonne
  glow(b, 1430, -40, 330, "255,236,170", 0.75); shape(b, ell(1430, -40, 104), lin(b, -144, 64, [[0, "#fff2ae"], [0.5, "#ffcf49"], [1, "#eb9a2b"]]), "#7a3f7c", 7); b.beginPath(); b.arc(1430, -40, 78, 0, TAU); strich(b, 7, "rgba(190,100,20,.5)"); for (const [x, y] of [[-24, -24], [24, -24], [-24, 24], [24, 24]]) shape(b, ell(1430 + x, -40 + y, 12), "#8a3d6c", null); b.beginPath(); b.moveTo(1406, -64); b.lineTo(1454, -16); b.moveTo(1454, -64); b.lineTo(1406, -16); strich(b, 9, "#ff5fa8");
  wolke(b, 150, -110, 1.0); wolke(b, 1160, -30, 0.62); wolke(b, 1690, 110, 0.7);
  huegel(b, 150, c => { c.bezierCurveTo(160, 20, 380, 60, 560, 190); c.bezierCurveTo(760, 270, 920, 90, 1130, 110); c.bezierCurveTo(1380, 130, 1500, 210, W + 60, 120); }, lin(b, 40, 330, [[0, "#c69af0"], [1, "#9d74d8"]]), "rgba(255,255,255,.5)");
  const vorn = huegel(b, 236, c => { c.bezierCurveTo(200, 130, 420, 200, 700, 262); c.bezierCurveTo(960, 300, 1180, 170, 1420, 190); c.bezierCurveTo(1580, 204, 1700, 250, W + 60, 220); }, lin(b, 140, 330, [[0, "#7be0c4"], [1, "#3fae9c"]]), "rgba(255,255,255,.65)");
  inside(b, vorn, () => { for (const [x, y, w, h, r, f] of [[1360, 262, 130, 90, -0.14, "#ff8fc4"]]) at(b, x, y, r, 1, () => { shape(b, box(-w / 2, -h / 2, w, h, 8), f, "#5b3d7e", 4); b.beginPath(); for (let i = -2; i < 3; i++) { b.moveTo(i * 26, -h); b.lineTo(i * 26, h); b.moveTo(-w, i * 26); b.lineTo(w, i * 26); } b.save(); b.clip(); b.restore(); inside(b, box(-w / 2, -h / 2, w, h, 8), () => { b.beginPath(); for (let i = -2; i < 3; i++) { b.moveTo(i * 28, -h); b.lineTo(i * 28, h); b.moveTo(-w, i * 28); b.lineTo(w, i * 28); } strich(b, 10, "rgba(255,255,255,.4)"); }); naht(b, box(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14, 8), 5, "#fff", [12, 14]); }); });
  // Garnrollen mit Stecknadel-Bäumen
  for (const [x, f, g] of [[96, "#ff6cae", 1], [1666, "#ffca35", 0.95]]) at(b, x, 330, 0, g, () => { shape(b, box(-52, -26, 104, 26, 8), "#e7a765", INK, 5); shape(b, box(-38, -112, 76, 88, 6), f, INK, 5); b.beginPath(); for (let i = 0; i < 6; i++) { b.moveTo(-36, -98 + i * 14); b.lineTo(36, -104 + i * 14); } strich(b, 4, "rgba(90,20,70,.35)"); shape(b, box(-52, -136, 104, 26, 8), "#f3bd7e", INK, 5); });
  for (const [x, h, f] of [[1046, 80, "#ff5fa8"], [1084, 112, "#ffca35"], [1120, 64, "#8b5fe0"]]) { b.beginPath(); b.moveTo(x, 330); b.lineTo(x, 330 - h); strich(b, 9, INK); strich(b, 3.5, "#e8ecfa"); shape(b, ell(x, 330 - h, 20), f, INK, 5); shape(b, ell(x - 6, 323 - h, 6, 4.5), "rgba(255,255,255,.8)", null); }
  for (const [x, g, f, d, o] of [[1200, 0.9, "#9bd3ff", "#e6f5ff", 1], [1278, 0.82, "#ffd56b", "#fff3cc", 0], [1530, 0.95, "#ff9cc6", "#ffe1ef", 1]]) teddy(b, x, 318, g, f, d, o);
  K.boden(b, R, "#35a487", "#2c967b", null, "#54195a");
  b.save(); b.setLineDash([22, 14]); K.fieldLines(b, "rgba(255,255,255,.85)", R); b.restore();
  b.fillStyle = lin(b, FT, FT + 34, [[0, "rgba(40,10,70,.35)"], [1, "rgba(40,10,70,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 34);
  for (let i = 0; i < 90; i++) { const [p, q] = streu(i + 3), x = p * W, y = 350 + q * 330, g = 0.6 + q * 0.6; at(b, x, y, 0, g, () => { b.beginPath(); b.moveTo(-9, 0); b.quadraticCurveTo(-4, 9, 0, 1); b.quadraticCurveTo(4, 9, 9, 0); strich(b, 3.5, "rgba(170,255,220,.28)"); }); }
}
const AR = "ideezippel";
if (!TEILE.PLUS[AR]) { ARENAS.push({ id: AR, price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 }); TEILE.PLUS[AR] = { bg: land, mid() {}, lite() {} }; TEILE.ARENA_BG[AR] = land; TEILE.OBS_STYLE[AR] = TEILE.OBS_STYLE.stadion; }

// ---------- Super ----------
const X0 = 150, X1 = 1592, BX = 1236, SY = 540, SPRUNG = 440;
const FP = u => [X0 + (X1 - X0) * u, SY];
const hoehe = x => K.smooth((x - 178) / 330) * K.smooth((BX + 62 - x) / 330);
const FAUF = u => { const h = hoehe(X0 + (X1 - X0) * u); return [104 * h, 116 * h]; };
/** Zähne im festen Abstand: oben und unten um eine halbe Teilung versetzt, so greifen sie sauber ineinander */
function reihe(c, seite, von = X0, bis = X1) {
  const T = 52, zl = 48, zw = 20, y = x => SY + seite * (seite < 0 ? 104 : 116) * hoehe(x);
  for (let k = 0, x; (x = X0 + 84 + (k + (seite > 0 ? 0.5 : 0)) * T) < X1 - 70; k++) {
    if (x < von || x > bis) continue;
    at(c, x, y(x), Math.atan2(y(x + 4) - y(x - 4), 8), 1, () => { const y0 = seite < 0 ? -zl * 0.66 : -zl * 0.34; shape(c, box(-zw / 2, y0, zw, zl, 8), lin(c, y0, y0 + zl, [[0, GOLD[0]], [0.45, GOLD[1]], [1, GOLD[2]]]), INK, 5); });
  }
}
/** Genähtes Endstück: Stoffflicken mit Kreuznaht und Metallklammer */
function endstueck(c, x, d) {
  shape(c, box(x - 38, SY - 70, 76, 140, 14), lin(c, SY - 70, SY + 70, [[0, "#ffd9ec"], [1, "#ff9fd0"]]), INK, 7); naht(c, box(x - 27, SY - 59, 54, 118, 8), 4.5, PINK[2], [12, 9]); naht(c, c => { c.moveTo(x - 24, SY - 54); c.lineTo(x + 24, SY + 54); c.moveTo(x + 24, SY - 54); c.lineTo(x - 24, SY + 54); }, 4.5, PINK[2], [12, 9]);
  shape(c, box(x - d * 48 - 13, SY - 40, 26, 80, 8), linX(c, x - d * 48 - 13, x - d * 48 + 13, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), INK, 6);
}
const SOCKE = c => { c.moveTo(-30, -58); c.lineTo(22, -58); c.lineTo(20, 6); c.quadraticCurveTo(66, 14, 62, 40); c.quadraticCurveTo(56, 58, 8, 52); c.quadraticCurveTo(-34, 48, -30, 6); c.closePath(); };
function socke(c) { shape(c, SOCKE, "#fff", INK, 7); inside(c, SOCKE, () => { c.fillStyle = "#38b6e8"; for (const y of [-38, -12, 14]) c.fillRect(-40, y, 62, 13); shape(c, ell(60, 38, 22, 30), "#38b6e8", null); }); c.beginPath(); c.moveTo(-30, -58); c.lineTo(22, -58); strich(c, 14, INK); strich(c, 5, "#ffca35"); }

const superbild = {
  zeit: 1, arena: AR, chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),          // Köpfe und Ball zeichnet der Aufbau groß
  vorn(c, s) {
    const t = s.t, q = kanten(FP, FAUF, 160, true), O = offen(q);
    // Stoffband im Rasen
    c.beginPath(); bandform(q, 60)(c); strich(c, 14, "rgba(10,60,60,.35)"); shape(c, bandform(q, 58), lin(c, 380, 720, [[0, "#6fdcb4"], [1, "#48bd97"]]), INK, 7);
    naht(c, bandform(q, 48), 4.5, "#fff", [17, 12]);
    shape(c, bandform(q, 37), lin(c, 400, 690, [[0, "#c02a7c"], [1, BAND]]), INK, 6);
    // Futter: nach innen dunkle Beere, damit es tief wirkt
    inside(c, O, () => {
      c.fillStyle = lin(c, 436, 656, [[0, "#3d0733"], [0.4, "#6d0f4c"], [1, "#a81f69"]]); c.fillRect(150, 420, 1260, 250);
      c.beginPath(); for (let x = 0; x < 1500; x += 104) { c.moveTo(x, 430); c.lineTo(x + 240, 670); c.moveTo(x + 240, 430); c.lineTo(x, 670); } strich(c, 5, "rgba(255,120,190,.16)");
      for (const [x, y, g] of [[600, 500, 13], [1070, 610, 12]]) shape(c, star(x, y, g * 0.45, g), "rgba(255,214,120,.75)", null);
    });
    reihe(c, -1, X0, BX - 130);
    const ny = 506 + Math.sin(t * 2.4) * 4, NX = 780;
    // ihr Schuh fliegt frei in hohem Bogen davon
    c.beginPath(); c.moveTo(NX + 116, 372); c.quadraticCurveTo(NX + 122, 250, NX + 164, 186); c.moveTo(NX + 152, 352); c.quadraticCurveTo(NX + 156, 282, NX + 186, 232); strich(c, 17, INK); strich(c, 8, "#fff");
    at(c, NX + 232, 146 + Math.sin(t * 3) * 6, 0, 1, () => K.drawWornShoe(c, undefined, 0, 0, 50, 1, "#22d3ee", -0.55, t));
    K.drawHead(c, "nala", NX, ny, 108, { dir: -1, mood: "", look: -0.35, t });
    // die verlorene Socke sitzt ihr als Mütze auf dem Kopf
    at(c, NX - 2, ny - 142, PI + 0.12 + Math.sin(t * 2.4) * 0.04, 1.12, () => { c.beginPath(); SOCKE(c); strich(c, 20, "#fff"); socke(c); });
    // zwei weiche Polster davor
    inside(c, c => { c.moveTo(200, 340); c.lineTo(1420, 340); q.v.slice().reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); }, () => {
      for (const [x, y, rx, ry] of [[NX - 116, 634, 88, 60], [NX + 116, 634, 92, 62], [NX + 4, 632, 104, 90]]) { shape(c, ell(x, y, rx, ry), lin(c, y - ry, y + ry * 0.7, [[0, "#ffb3da"], [0.5, "#ff62ad"], [1, "#d63288"]]), INK, 6); c.beginPath(); c.ellipse(x, y, rx * 0.76, ry * 0.74, 0, PI * 1.15, PI * 1.6); strich(c, 7, "rgba(255,255,255,.6)"); }
    });
    reihe(c, 1, X0, BX - 130);
    endstueck(c, X1, 1); endstueck(c, X0, -1);
    reihe(c, -1, BX + 165); reihe(c, 1, BX + 165);
    // Tempolinien und zwei abgesprungene Zähnchen hinter dem Schieber
    for (const [y, a, b] of [[488, 990, 1064], [540, 960, 1056], [592, 1006, 1064]]) { c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); strich(c, 10, "#ffe6f4"); }
    K.schatten(c, BX, 158, 0.34, SY + 142);
    // Schieber: ein geschlossener Keil wie an Zippels Mund, hinten breit, vorn schmal
    const KEIL = (d = 0) => c => { c.moveTo(-122 + d, -134 + d); c.bezierCurveTo(-30, -136 + d, 60, -112 + d, 132 - d, -78 + d); c.quadraticCurveTo(154 - d, -66 + d, 154 - d, -44); c.lineTo(154 - d, 44); c.quadraticCurveTo(154 - d, 66 - d, 132 - d, 78 - d); c.bezierCurveTo(60, 112 - d, -30, 136 - d, -122 + d, 134 - d); c.quadraticCurveTo(-150 + d, 132 - d, -150 + d, 104 - d); c.quadraticCurveTo(-128 + d, 0, -150 + d, -104 + d); c.quadraticCurveTo(-150 + d, -132 + d, -122 + d, -134 + d); c.closePath(); };
    at(c, BX, SY, 0, 1, () => {
      const w = Math.sin(t * 9) * 0.05;
      c.beginPath(); KEIL()(c); strich(c, 24, "#fff");
      shape(c, KEIL(), "#b8720c", INK, 8);
      inside(c, KEIL(), () => { c.save(); c.translate(0, -15); shape(c, KEIL(), lin(c, -134, 134, [[0, GOLD[0]], [0.35, GOLD[1]], [1, "#f0a91f"]]), null); c.restore(); shape(c, c => { c.moveTo(-112, -118); c.bezierCurveTo(-30, -120, 50, -98, 120, -66); c.lineTo(112, -54); c.bezierCurveTo(46, -84, -34, -104, -112, -102); c.closePath(); }, "#fffbe0", null); });
      shape(c, KEIL(), null, INK, 8);
      // runde Fassung mit dem Ball
      shape(c, ell(6, 0, 88), GOLD[2], INK, 7); shape(c, ell(6, 0, 72), "#2b0a33", INK, 5); K.drawBall(c, "klassik", 6, 0, 64, 0.35, 1, null, { t });
      // Lasche an der Öse, weht weit nach hinten
      at(c, -98, -88, 2.02 + w, 1, () => {
        const T = c => { c.moveTo(-14, 10); c.lineTo(14, 10); c.lineTo(25, 104); c.quadraticCurveTo(0, 122, -25, 104); c.closePath(); };
        c.beginPath(); T(c); star(0, 146, 27, 54)(c); strich(c, 22, "#fff"); shape(c, T, linX(c, -24, 24, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), INK, 7); shape(c, star(0, 146, 26, 52), PINK[1], INK, 7); shape(c, ell(-8, 134, 8, 5, -0.6), "#ffd0e8", null);
      });
      c.beginPath(); c.arc(-98, -88, 17, 0, TAU); strich(c, 21, INK); strich(c, 9, GOLD[0]);
    });
    for (const [x, y, a] of [[1140, 364, -0.5], [1196, 358, 0.45]]) at(c, x, y, a, 1, () => shape(c, box(-10, -22, 20, 44, 8), lin(c, -22, 22, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[2]]]), INK, 6));
    for (const [i, x] of [1404, 1466, 1528].entries()) shape(c, poly([[x - 22, SY - 132], [x + 10, SY - 132], [x + 40, SY - 100], [x + 10, SY - 68], [x - 22, SY - 68], [x + 8, SY - 100]]), ["#ffe98c", "#ffd23f", "#ffb01f"][i], INK, 6);
    // Zippel springt: Wer springt, bleibt oben
    c.save(); c.beginPath(); O(c); c.clip(); K.schatten(c, SPRUNG, 104, 0.5, 580); c.restore();
    for (const [x0, y0, x1, y1, x2, y2] of [[218, 470, 232, 330, 300, 262], [262, 500, 268, 420, 312, 366], [330, 520, 330, 480, 352, 442]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); strich(c, 18, INK); strich(c, 9, "#fff"); }
    const h = Math.sin(t * 2.4) * 5; K.drawWornShoe(c, undefined, SPRUNG + 14, 396 + h, 46, 1, "#ff6b1a", -0.3, t); at(c, SPRUNG, 216 + h, 0.1, 1, () => K.drawHead(c, "idee", 0, 0, 112, { dir: 1, mood: "happy", look: 0, t }));
  },
};
export default { name: "Zippel", satz: "Ein Plüschkopf, der alles Wichtige hinter seinem Reißverschluss aufbewahrt.", char: { skin: MINZ[1], hair: TIEF, acc: "#ff6cb4" }, stil, superName: "Ratsch", superSatz: "Der Ball zieht den Rasen auf. Wer nicht springt, plumpst kurz ins weiche Futter.", superFarbe: "#ffca35", superbild };
