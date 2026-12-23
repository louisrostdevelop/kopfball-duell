// Vogel Strauß: Kopf in den Boden, unterirdisch zurück, zwei Schlaufen, ein großer Bogen und Schnabel an den eigenen Po.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, mix, poly, rng, rohr, shape, smooth, strich } = K, M = K.M;
const L = 5, FED = "#2b2f55", FEDH = "#4a5290", FEDD = "#191c3a", ROSA = "#ff9fae", ROSAD = "#e26a86", ROSAH = "#ffd0d4", SAND = "#e2ae66", SANDD = "#b0763a", SANDH = "#ffd998", WEISS = "#ffffff", WEISSD = "#cfd8f2", GELB = "#ffb52e", GELBD = "#e57f16";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);

const BX = 936, HX = 1156, HALS = 42;                       // Körpermitte am Ende, Halsloch vorn, Halsdicke
const GX = 672, SX = 384;                                   // Gegner in der ersten, Schütze auf der zweiten Schlaufe
const kub = (P, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * P[0] + b * P[2] + d * P[4] + e * P[6], a * P[1] + b * P[3] + d * P[5] + e * P[7]]; };
const bahn = (...teile) => { const p = []; teile.forEach((P, i) => { for (let k = i ? 1 : 0; k <= 26; k++) p.push(kub(P, k / 26)); }); return p; };
const SCHLAUFE1 = bahn([GX + 104, 34, GX + 172, -350, GX - 172, -350, GX - 104, 34]), SCHLAUFE2 = bahn([SX + 92, 34, SX + 104, -236, SX - 104, -236, SX - 92, 34]);
const BOGEN = bahn([150, 34, 40, -250, 60, -606, 340, -600], [340, -600, 540, -594, 480, -384, 600, -352]);
/** Stück eines Halses; k 0..1 wie weit; gibt Spitze und Richtung zurück */
function hals(c, P, k, ringe = true, rand = true) {
  const n = (P.length - 1) * clamp(k, 0, 1), m = Math.floor(n), l = P.slice(0, m + 1); if (m < P.length - 1) { const f = n - m; l.push([mix(P[m][0], P[m + 1][0], f), mix(P[m][1], P[m + 1][1], f)]); }
  const e = l[l.length - 1], v = l[Math.max(0, l.length - 3)], rot = Math.atan2(e[1] - v[1], e[0] - v[0]);
  if (n < 0.5) return { x: e[0], y: e[1], rot };
  const zug = (dx, dy) => { c.save(); c.translate(dx, dy); c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  if (rand) { zug(0, 0); strich(c, HALS + 25, "#fff"); c.restore(); } zug(0, 0); strich(c, HALS + 11, INK); c.restore(); zug(0, 0); strich(c, HALS, ROSAD); c.restore(); zug(-4, -5); strich(c, HALS - 13, ROSA); c.restore(); zug(-9, -10); strich(c, 7, ROSAH); c.restore();
  if (ringe) { c.beginPath(); for (let i = 5; i < l.length - 2; i += 5) { const a = Math.atan2(l[i + 1][1] - l[i - 1][1], l[i + 1][0] - l[i - 1][0]), [x, y] = l[i], r = HALS / 2 - 2; c.moveTo(x - Math.sin(a) * r, y + Math.cos(a) * r); c.quadraticCurveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7, x + Math.sin(a) * r * 0.1, y - Math.cos(a) * r * 0.1); } strich(c, 3.5, "rgba(190,60,100,.55)"); }
  return { x: e[0], y: e[1], rot };
}
/** Schamröte */
const mische = (_, k) => `rgb(255,${Math.round(159 - 95 * k)},${Math.round(174 - 95 * k)})`;
/** Aufgerissener Unterschnabel mit Rachen; liegt hinter dem Federbüschel */
function kiefer(c) {
  const p = q => { q.moveTo(-10, -6); q.lineTo(64, -4); q.quadraticCurveTo(82, 5, 62, 17); q.quadraticCurveTo(20, 27, -10, 16); q.closePath(); };
  form(c, poly([[24, -8], [82, -20], [70, 42], [24, 24]]), "#8c2348", null, 4);
  at(c, 28, 16, 0.42, 1.08, () => { c.beginPath(); p(c); strich(c, 20, "#fff"); form(c, p, GELBD, () => fleck(c, 30, -4, 50, 5, GELB)); });
}
/** Kopf, 0,0 = Halsansatz, schaut nach +x. schreck 0..1, biss 0..1: Oberschnabel hebt sich, der Kiefer ist schon gezeichnet */
function kopf(c, s, t, schreck, biss, schielt, rot = 0) {
  c.translate(26, -10);
  const schaedel = q => { q.moveTo(-46, 6); q.bezierCurveTo(-50, -42, -14, -54, 14, -46); q.bezierCurveTo(44, -40, 52, -14, 46, 14); q.bezierCurveTo(34, 38, -34, 44, -46, 6); q.closePath(); };
  for (const p of [schaedel, ell(30, -36, 25, 27.5), ell(-10, -30, 30, 33), ...(biss ? [] : [poly([[20, -8], [96, 2], [90, 26], [24, 26]])])]) { c.beginPath(); p(c); strich(c, 20, "#fff"); }
  for (const d of [-0.7, -0.25, 0.2]) at(c, -8, -38, d - schreck * 0.2, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(-4, -16, 0, -30); }, 5, FEDH); shape(c, ell(0, -34, 7), FED, INK, 4); });
  if (!biss) at(c, 30, 14, schreck * 0.2, 1, () => form(c, q => { q.moveTo(-10, -6); q.lineTo(62, -2); q.quadraticCurveTo(76, 6, 58, 15); q.quadraticCurveTo(20, 24, -10, 14); q.closePath(); }, GELBD));
  form(c, schaedel, mische(ROSA, rot), () => { fleck(c, -4, 34, 60, 17, ROSAD); fleck(c, -14, -40, 28, 9, ROSAH, -0.15); }, L + 1);
  at(c, 26, 0, -0.2 * biss, 1 + 0.08 * biss, () => { c.translate(-26, 0); form(c, q => { q.moveTo(26, -14); q.quadraticCurveTo(66, -24, 100, 2); q.quadraticCurveTo(108, 14, 94, 17); q.quadraticCurveTo(60, 12, 24, 20); q.quadraticCurveTo(34, 2, 26, -14); q.closePath(); }, GELB, () => { fleck(c, 60, -13, 40, 7, "#ffe08a", 0.25); c.fillStyle = GELBD; c.fillRect(20, 11, 100, 12); }, L); fleck(c, 72, -3, 6, 2.6, INK, 0.3); });
  // Große Augen mit langen Wimpern
  for (const [x, y, r] of [[30, -36, 25], [-10, -30, 30]]) {
    c.beginPath(); for (let i = 0; i < 4; i++) { const a = -2.75 + i * 0.36, l = r + 21 + schreck * 5; c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.quadraticCurveTo(x + Math.cos(a) * l * 0.9, y + Math.sin(a) * l * 0.9 + 3, x + Math.cos(a - 0.2) * l, y + Math.sin(a - 0.2) * l); } strich(c, 6.5, INK);
    shape(c, ell(x, y, r, r * 1.1), "#fff", INK, L); const pr = r * mix(0.5, 0.36, schreck), px = x + r * mix(0.25, 0.54, schielt), py = y + r * mix(0, 0.42, schielt); fleck(c, px, py, pr, pr * 1.1, INK); fleck(c, px + pr * 0.35, py - pr * 0.4, pr * 0.34, pr * 0.34, "#fff");
    if (schreck < 0.5) { inside(c, ell(x, y, r - 2, r * 1.1 - 2), () => { c.fillStyle = ROSAD; c.fillRect(x - r, y - r * 1.2, r * 2, r * 0.75); }); c.beginPath(); c.moveTo(x - r, y - r * 0.45); c.lineTo(x + r, y - r * 0.45); strich(c, 5, INK); }
  }
}
function bein(c, hx, hy, fx, fy, col, hinten, rand) {
  const kx = (hx + fx) / 2 - 26 - Math.abs(fx - hx) * 0.12, ky = (hy + fy) / 2 + 4, H = hinten ? ROSAD : ROSA, dx = fx - kx, dy = fy - 10 - ky;
  if (rand) { c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy - 10); strich(c, 41, "#fff"); c.beginPath(); c.moveTo(kx + dx * 0.3, ky + dy * 0.3); c.lineTo(fx, fy - 12); strich(c, 52, "#fff"); c.beginPath(); c.ellipse(fx + 19, fy - 9, 50, 22, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); return; }
  rohr(c, q => { q.moveTo(hx, hy); q.lineTo(kx, ky); q.lineTo(fx, fy - 10); }, 19, H); shape(c, ell(kx, ky, 15), H, INK, 4); fleck(c, kx - 4, ky - 4, 6, 5, ROSAH);
  // Ringelsocke
  const st = u => [kx + dx * u, ky + dy * u]; c.lineCap = "butt"; c.beginPath(); c.moveTo(...st(0.24)); c.lineTo(...st(0.97)); strich(c, 39, INK); c.beginPath(); c.moveTo(...st(0.29)); c.lineTo(...st(0.97)); strich(c, 29, "#fff"); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(...st(0.29 + i * 0.18)); c.lineTo(...st(0.38 + i * 0.18)); strich(c, 29, col); } c.lineCap = "round";
  form(c, q => { q.moveTo(fx - 22, fy); q.quadraticCurveTo(fx - 24, fy - 24, fx + 4, fy - 24); q.quadraticCurveTo(fx + 52, fy - 22, fx + 62, fy - 4); q.quadraticCurveTo(fx + 58, fy + 5, fx + 34, fy + 3); q.closePath(); }, H, () => { fleck(c, fx + 10, fy + 3, 60, 7, hinten ? "#c4506e" : ROSAD); }); c.beginPath(); c.moveTo(fx + 26, fy - 12); c.lineTo(fx + 34, fy + 1); strich(c, 4, INK);
}
/** Flauschiger Umriss: Bögen rund um eine Ellipse */
const flausch = (x, y, rx, ry, n, tief = 0.2, a0 = 0) => q => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * TAU, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; if (!i) q.moveTo(px, py); else { const m = a - Math.PI / n, k = 1 + tief * 1.9; q.quadraticCurveTo(x + Math.cos(m) * rx * k, y + Math.sin(m) * ry * k, px, py); } } q.closePath(); };
function po(c, t, w) { // weißer Federpuschel hinten
  for (const [i, a] of [[0, 2.62], [1, 4.2], [2, 3.0], [3, 3.85], [4, 3.42]]) at(c, -88, -26, a + Math.sin(t * 15 + i) * 0.05 + w * (i - 2) * 0.16, 1.24, () => form(c, q => { q.moveTo(0, -20); q.bezierCurveTo(36, -48, 76, -46, 92, -20); q.bezierCurveTo(108, 2, 88, 30, 66, 18); q.quadraticCurveTo(52, 36, 0, 22); q.closePath(); }, i % 2 ? "#c3d0f6" : "#a3b5ec", () => { fleck(c, 60, -34, 40, 9, "#dbe4ff", 0.1); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(50, -8, 80, 0); strich(c, 4.5, "#7488cc"); }));
}
function kragen(c, x, y, rot) { // weicher Federkragen: hier wächst der Hals aus dem Gefieder
  at(c, x, y, rot, 1, () => { form(c, flausch(0, 0, 24, 42, 9, 0.3, 0.2), WEISSD, () => fleck(c, -4, 24, 40, 18, "#aab8e0")); form(c, flausch(-20, 2, 24, 48, 9, 0.26, 0.5), FEDH, () => { fleck(c, -20, 36, 40, 20, FED); fleck(c, -14, -36, 16, 9, "#7580c4"); }); });
}
function feder(c, x, y, rot, k) { at(c, x, y, rot, k, () => { form(c, q => { q.moveTo(-34, 0); q.quadraticCurveTo(-10, -24, 36, -8); q.quadraticCurveTo(20, 20, -34, 0); q.closePath(); }, WEISS, () => fleck(c, 0, 10, 30, 7, WEISSD)); c.beginPath(); c.moveTo(-46, 3); c.quadraticCurveTo(-10, -4, 22, -5); strich(c, 3.5, INK); }); }
function dunkel(c, k) { c.save(); c.fillStyle = K.lin(c, -300, 340, [[0, `rgba(9,14,48,${0.6 * k})`], [0.8, `rgba(9,14,48,${0.5 * k})`], [1, `rgba(9,14,48,${0.2 * k})`]]); c.fillRect(-300, -400, W + 600, 730); c.beginPath(); box(M - 166, -30, 332, 176, 12)(c); c.fillStyle = `rgba(12,18,58,${0.92 * k})`; c.fill(); c.restore(); }
function bueschel(c, x, y, x2, y2) { // Federbüschel, das der Schnabel festhält und lang zieht
  for (const [i, d] of [[0, -36], [1, 34], [2, -1]]) form(c, q => { q.moveTo(x, y + d - 17); q.bezierCurveTo(mix(x, x2, 0.4), y + d * 1.6 - 22, mix(x, x2, 0.7), y2 - 15 + d * 0.35, x2, y2 - 8); q.lineTo(x2 - 26, y2 + d * 0.5); q.lineTo(x2, y2 + 8); q.bezierCurveTo(mix(x, x2, 0.7), y2 + 15 + d * 0.35, mix(x, x2, 0.4), y + d * 1.6 + 22, x, y + d + 17); q.closePath(); }, i === 2 ? "#fff" : "#dfe7ff", () => { c.beginPath(); c.moveTo(x2, y2); c.quadraticCurveTo(mix(x, x2, 0.5), y + d * 1.4, x, y + d); strich(c, 4.5, "#8fa2de"); });
}
/** Ball: springt vom Kopf hoch, landet auf dem Halsbogen, rollt ihn hinab und bleibt auf dem Scheitel liegen */
function ballOrt(t, kx, ky) {
  const auf = u => { const n = u * (BOGEN.length - 1), i = Math.min(BOGEN.length - 2, Math.floor(n)), [x1, y1] = BOGEN[i], [x2, y2] = BOGEN[i + 1], d = Math.hypot(x2 - x1, y2 - y1), f = n - i, r = HALS / 2 + 38; return [mix(x1, x2, f) + (y2 - y1) / d * r, mix(y1, y2, f) - (x2 - x1) / d * r]; };
  const a = clamp((t - 0.86) / 0.16, 0, 1), b = clamp((t - 1.02) / 0.15, 0, 1), k = smooth((t - 1.13) / 0.06), S0 = auf(0.52);
  if (a < 1) return [mix(96, S0[0], a), mix(-28, S0[1], a) - Math.sin(a * Math.PI) * 60];
  const [x, y] = auf(mix(0.52, 0.84, b * b * 0.6 + b * 0.4)); return [mix(x, kx, k), mix(y, ky, k)];
}
function maulwurf(c, t) { // beschwert sich über den Durchgangsverkehr
  form(c, q => { q.moveTo(-40, 6); q.bezierCurveTo(-44, -84, 44, -84, 40, 6); q.closePath(); }, "#7d6a94", () => { fleck(c, -20, -20, 14, 46, "#9c8ab4"); fleck(c, 0, 2, 30, 24, "#5f4d78"); });
  for (const x of [-15, 15]) { shape(c, ell(x, -40, 10, 11), "#fff", INK, 4); fleck(c, x + 4, -43, 5, 5.5, INK); }
  c.beginPath(); c.moveTo(-28, -55); c.lineTo(-7, -49); c.moveTo(28, -55); c.lineTo(7, -49); strich(c, 5, INK); shape(c, ell(0, -26, 12, 9), "#ff86a6", INK, 4); shape(c, ell(0, -9, 8, 6), "#5a1c38", INK, 3.5);
  form(c, q => { q.moveTo(-46, -56); q.quadraticCurveTo(-38, -62, -34, -64); q.bezierCurveTo(-32, -106, 32, -106, 34, -64); q.quadraticCurveTo(38, -62, 46, -56); q.closePath(); }, "#ffd62e", () => { fleck(c, -14, -86, 9, 14, "#fff3a0", 0.4); fleck(c, 10, -56, 44, 6, "#e59b12"); }); shape(c, ell(0, -78, 9), "#fff", INK, 4);
  at(c, 44, -24, 0.5 + Math.sin(t * 22) * 0.3, 1, () => { rohr(c, q => { q.moveTo(-8, 16); q.lineTo(4, -16); }, 12, "#7d6a94"); shape(c, ell(6, -24, 13, 12), "#ffb3c6", INK, 4); });
}
function koerper(c, t, fl) {
  const p = flausch(0, -4, 124, 88, 13, 0.17, 0.1);
  c.beginPath(); p(c); strich(c, 20, "#fff");
  form(c, p, FED, () => { fleck(c, 10, 74, 150, 56, FEDD); for (const [x, y, r] of [[-70, -60, 24], [-10, -80, 28], [54, -62, 24]]) fleck(c, x, y, r * 1.5, r * 0.6, FEDH, -0.1); }, L + 1);
  at(c, 40, -34, fl, 1, () => { // Flügel
    for (const [i, a] of [[0, 2.45], [1, 2.75], [2, 3.05]]) at(c, -40, 14, a, 1.5, () => form(c, q => { q.moveTo(0, -17); q.bezierCurveTo(40, -36, 74, -26, 82, -4); q.bezierCurveTo(80, 20, 40, 26, 0, 17); q.closePath(); }, i % 2 ? WEISS : WEISSD));
    form(c, flausch(-34, 12, 60, 38, 9, 0.2), FEDH, () => { fleck(c, -30, 42, 70, 22, FED); fleck(c, -40, -14, 34, 9, "#7580c4", -0.1); });
  });
}
// ---------- Erde ----------
function wulst(c, a, b, k, t) { // aufgeworfener Gang von a nach b (nach links im Feld), k 0..1
  const e = mix(a, b, clamp(k, 0, 1)), n = Math.max(1, Math.round(Math.abs(a - e) / 46)), st = (e - a) / n; if (Math.abs(a - e) < 6) return;
  form(c, q => { q.moveTo(a, 13); for (let i = 0; i < n; i++) { const x = a + st * i; q.quadraticCurveTo(x + st * 0.5, -36 - 8 * Math.sin(i * 2.3) - 5 * Math.sin(t * 30 + i) * (k < 1 ? 1 : 0), x + st, i === n - 1 ? 13 : -8); } q.quadraticCurveTo((a + e) / 2, 26, a, 13); q.closePath(); }, SAND, () => { c.fillStyle = SANDD; c.fillRect(Math.min(a, e) - 10, 4, Math.abs(a - e) + 20, 30); });
  c.beginPath(); for (let i = 0; i < n; i++) { const x = a + st * (i + 0.5); c.moveTo(x - 8, -12); c.lineTo(x + 2, -5); c.lineTo(x - 4, 3); } strich(c, 3.5, "#8a5626");
}
function haufen(c, x, k, i) { // Erdhäufchen vor der Austrittsstelle
  if (k <= 0.02) return;
  at(c, x, 16, 0, 1, () => {
    form(c, q => { q.moveTo(-58, 0); q.quadraticCurveTo(-52, -22, -34, -22); q.quadraticCurveTo(-24, -42, -4, -34); q.quadraticCurveTo(14, -46, 28, -27); q.quadraticCurveTo(50, -26, 58, 0); q.quadraticCurveTo(0, 12, -58, 0); q.closePath(); }, SAND, () => { fleck(c, 0, 4, 64, 13, SANDD); fleck(c, -10, -30, 22, 6, SANDH, -0.1); }, L);
    const z = rng(7 + i * 13); for (let j = 0; j < 4; j++) shape(c, ell(z(-72, 72), z(-3, 8), z(5, 9), z(4, 7)), SANDD, INK, 3.5);
    for (const a of [-0.5, 0, 0.5]) at(c, -44, -14, a, 1, () => shape(c, poly([[-5, 0], [0, -20], [5, 0]]), "#3ed06f", INK, 3));
  }, k);
}

export default {
  name: "Vogel Strauß", satz: "Der Strauß steckt den Kopf in den Boden und trifft weiter hinten auf seinen eigenen Po.",
  momente: [0.35, 0.72, 1.24],
  szene: {
    dur: K.ENDE, still: 1.24, hoch: 372, ball: true, react: { opp: "vsWeg", me: "vsWeg" }, reaktionen: { vsWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { const k = smooth((s.t - 0.8) / 0.25) * aus(s, 0.24); if (k > 0.02) { dunkel(c, k); feld(c, s, () => glow(c, 560, -230, 620, "255,190,120", 0.4 * k, 0.8)); } },
    front(c, s, a) {
      const t = s.t, gr = mix(0.7, 1, smooth((t - 0.8) / 0.18)), off = 370 * (1 - gr), wx = x => x * gr + off, S = (ort(s, s.i) - off) / gr, O = (ort(s, 1 - s.i) - off) / gr;
      const su = clamp((t - 1.08) / 0.34, 0, 1), sprung = Math.sin(su * Math.PI) * 46, zuck = Math.sin(su * Math.PI);
      const lauf = smooth((t + 0.07) / 0.4), X = mix(-420, BX, lauf) + zuck * 18, rennt = 1 - smooth((t - 0.32) / 0.08), schreck = smooth((t - 0.32) / 0.06), tauch = smooth((t - 0.42) / 0.11), ab = clamp((t - 1.4) / 0.2, 0, 1) ** 2;
      const w1 = eo((t - 0.5) / 0.16), k1 = back((t - 0.6) / 0.15), w2 = smooth((t - 0.7) / 0.06), k2 = back((t - 0.74) / 0.15), w3 = smooth((t - 0.83) / 0.05), kb = smooth((t - 0.86) / 0.22), stups = t > 1.07 ? Math.exp(-(t - 1.07) * 11) * Math.sin((t - 1.07) * 34) : 0;
      if (t > 0.05 && t < 0.36) K.staub(s, a, wx(X - 60), 30, 1, "rgba(255,224,170,.8)");
      K.einmal(s, "rumms", 0.52, () => { a.shake(20); K.staub(s, a, wx(HX), 60, 14, "rgba(240,190,120,.9)"); });
      K.einmal(s, "eins", 0.62, () => { a.shake(8); K.staub(s, a, wx(GX), 90, 8, "rgba(240,190,120,.8)"); }); K.einmal(s, "zwei", 0.75, () => { a.shake(8); K.staub(s, a, wx(SX), 90, 8, "rgba(240,190,120,.8)"); });
      feld(c, s, () => {
        c.translate(off, 0); c.scale(gr, gr); if (ab > 0) { c.beginPath(); c.rect(-400, -1500, 2400, 1530); c.clip(); c.translate(0, 760 * ab); }   // zum Schluss versinkt alles im Rasen
        K.schatten(c, X, 170, 0.32, 6);
        // Gang in der Erde
        const unten = k => q => q.rect(-400, -1200, 2400, 1200 + (k || 12));
        wulst(c, HX, GX + 104, w1, t); wulst(c, GX - 104, SX + 92, w2, t); wulst(c, SX - 92, 150, w3, t);
        // Strauß
        const ph = X / 62, huepf = rennt * Math.abs(Math.sin(ph)) * 14, fuss = o => (rennt > 0.02 ? [Math.cos(ph + o) * 104 * rennt, -Math.max(0, Math.sin(ph + o)) * 74 * rennt] : [Math.sin(o + 0.8) * -22 * zuck, -sprung * (o ? 0.75 : 1.15)]);
        const hy = -286 - huepf - sprung, f1 = fuss(0), f2 = fuss(Math.PI);
        const B1 = [X + 24, hy + 60, X + 62 * (1 - rennt) + f2[0], f2[1], s.col], B2 = [X - 26, hy + 66, X - 30 * (1 - rennt) + f1[0], f1[1], s.col];
        bein(c, ...B1, true, true); bein(c, ...B2, false, true); bein(c, ...B1, true);
        // Hals vorn: hoch erhoben, dann senkrecht in den Rasen
        const nx = X + 84, ny = hy - 22, oben = [nx, ny, nx + 90, ny - 30, nx - 6, ny - 150 - schreck * 40, nx + 26, ny - 214 - schreck * 46], tief = [nx, ny, nx + 72, ny - 172, nx + 196, ny - 60, HX, 46], N = oben.map((v, i) => mix(v, tief[i], tauch) + (i > 3 && i % 2 === 0 ? Math.sin(tauch * Math.PI) * 120 : 0));
        at(c, X, hy, 0, 1, () => po(c, t, stups)); const KY = -352 - sprung * 0.25, kr = 0.1 + stups * 0.12 - zuck * 0.06, beisst = t > 1.07; if (beisst) { at(c, 600, KY, kr, 1.3, () => { c.translate(26, -10); kiefer(c); }); bueschel(c, X - 92, hy - 24, 706, KY + 3); }
        inside(c, unten(14), () => { const e = hals(c, bahn(N), 1); if (tauch < 0.97) at(c, e.x, e.y, mix(0, 1.5, tauch), 1.05, () => kopf(c, s, t, schreck, 0, 0)); });
        at(c, X, hy, mix(0, 0.05, tauch) - rennt * 0.06 + stups * 0.06, 1, () => koerper(c, t, Math.sin(t * 22) * 0.12 * rennt + schreck * (1 - tauch) * 0.5));
        bein(c, ...B2, false); kragen(c, X + mix(98, 104, tauch), hy + mix(-52, -56, tauch), mix(-0.9, -1.02, tauch));
        haufen(c, HX, back((t - 0.5) / 0.1), 0);
        // Ball rollt am Boden, bis ihn der Kopf mitnimmt
        const nimmt = t > 0.86; if (!nimmt) drawBall(c, s.skin, mix(-40, 96, eo(t / 0.4)), -28 - Math.abs(Math.sin(t * 16)) * 40 * Math.max(0, 1 - t / 0.4), 30, t * 6 * Math.max(0.2, 1 - t));
        // Gegner: hochgehoben, dann steckt er in der ersten Schlaufe
        const gx = mix(O, GX, smooth((t - 0.44) / 0.16)), gh = -Math.sin(clamp((t - 0.56) / 0.2, 0, 1) * Math.PI) * 130;
        const eng = smooth((t - 0.74) / 0.06); K.schatten(c, gx, 56, 0.3, 3);
        at(c, gx, gh, gh < -4 ? 0.25 : 0, 1, () => { drawHead(c, s.gegner, 0, -58, 56, { dir: 1, mood: t > 0.5 && t < 0.95 ? "sad" : "", look: t > 0.95 ? -1.9 : 0, t }); }, 1 + eng * 0.04);
        inside(c, unten(14), () => { hals(c, SCHLAUFE1.map(([x, y]) => [x, mix(60, y, k1)]), k1 > 0.05 ? 1 : 0); });
        if (gh < -20) at(c, gx, gh, 0.25, 1, () => drawHead(c, s.gegner, 0, -58, 55, { dir: 1, mood: "sad", look: 0, t }));
        at(c, gx, gh, gh < -4 ? 0.25 : 0, 1, () => drawWornShoe(c, undefined, 10, -7, 22, 1, team(1 - s.i), 0, 0));
        haufen(c, GX + 104, Math.min(1.1, k1), 1); haufen(c, GX - 104, Math.min(1.1, k1), 2);
        // Schütze reitet auf der zweiten Schlaufe
        const sx = mix(S, SX, smooth((t - 0.5) / 0.2)), auf = k2, sy = -160 * auf - Math.sin(clamp((t - 0.76) / 0.2, 0, 1) * Math.PI) * 60;
        inside(c, unten(14), () => { hals(c, SCHLAUFE2.map(([x, y]) => [x, mix(60, y, k2)]), k2 > 0.05 ? 1 : 0); });
        if (auf < 0.05) K.schatten(c, sx, 56, 0.3, 3);
        at(c, sx, sy, Math.sin(t * 8) * 0.07 * auf, 1, () => {
          if (auf > 0.3) { for (const d of [-1, 1]) { rohr(c, q => { q.moveTo(d * 44, -56); q.quadraticCurveTo(d * 92, -70, d * 88, -124 - Math.sin(t * 14 + d) * 10); }, 14, s.col); hand(c, d * 88, -128 - Math.sin(t * 14 + d) * 10); } }
          drawHead(c, s.ch, 0, -62 - auf * 8, 55, { dir: 1, mood: "happy", look: 0, t }); drawWornShoe(c, undefined, 10, -8 + auf * 14, 22, 1, s.col, auf * 0.25, 0);
        });
        haufen(c, SX + 92, Math.min(1.1, k2), 3); haufen(c, SX - 92, Math.min(1.1, k2), 4);
        // Großer Bogen zurück zum Po
        if (kb > 0) {
          let e; inside(c, unten(14), () => { e = hals(c, BOGEN, Math.max(0.03, kb)); at(c, beisst ? 600 : e.x, beisst ? KY : e.y, beisst ? kr : mix(e.rot, 0.1, smooth((kb - 0.8) / 0.2)), 1.3, () => kopf(c, s, t, smooth((t - 1.05) / 0.05), beisst ? 1 : 0, smooth((t - 1) / 0.08), smooth((t - 1.27) / 0.08))); });
        }
        const mk = back((t - 0.98) / 0.12); if (mk > 0.02) inside(c, unten(14), () => at(c, 224, mix(100, 4, mk), 0, 0.92, () => maulwurf(c, t)));
        haufen(c, 150, back((t - 0.85) / 0.1), 5);
        if (nimmt) { // Ball mit kurzer Rollspur
          const huepf2 = Math.abs(Math.sin((t - 1.19) * 16)) * 12 * clamp(1 - (t - 1.19) / 0.12, 0, 1) * (t > 1.19 ? 1 : 0), bo = q => ballOrt(q, 604, -352 - 138), [bx, by] = bo(t), y = by - huepf2 - sprung * 0.25;
          const li = [], re = []; for (let i = 0; i <= 10; i++) { const q0 = Math.max(0.87, Math.min(t, 1.19) - i * 0.011), [x1, y1] = bo(q0), [x2, y2] = bo(q0 - 0.008), d = Math.hypot(x2 - x1, y2 - y1) || 1, w = 27 * (1 - i / 10); li.push([x1 - (y2 - y1) / d * w, y1 + (x2 - x1) / d * w]); re.push([x1 + (y2 - y1) / d * w, y1 - (x2 - x1) / d * w]); }
          c.beginPath(); poly([...li, ...re.reverse()])(c); c.fillStyle = `rgba(255,255,255,${0.62 * (1 - smooth((t - 1.26) / 0.1))})`; c.fill();
          shape(c, ell(bx, y, 43), "#fff", null); drawBall(c, s.skin, bx, y, 36, Math.min(t, 1.2) * 14);
        }
        if (t > 1.07) { // Zwick: Federn fliegen, der Po hüpft
          const u = eo((t - 1.07) / 0.14); for (let i = 0; i < 3; i++) at(c, 812, -470 - sprung, 0.75 - i * 0.55, 1.15, () => { c.beginPath(); c.moveTo(0, -40 - u * 12); c.lineTo(0, -54 - u * 28); strich(c, 17, INK); strich(c, 8, "#ffe14d"); });
          const f = clamp((t - 1.08) / 0.4, 0, 1); for (const [vx, vy, r] of [[-30, -330, -0.7], [20, 170, 0.8]]) feder(c, 772 + vx * eo(f * 1.2) * 0.9 + Math.sin(t * 12 + r) * 8, -350 + (vy > 0 ? vy * f * 1.1 + 40 * smooth(f * 5) : vy * eo(f) * 0.62), r + Math.sin(t * 11) * 0.3, 1.15);
        }
      });
    },
  },
};
