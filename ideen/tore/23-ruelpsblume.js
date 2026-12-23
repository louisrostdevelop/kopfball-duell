// Rülpsblume, eine geflammte Riesentulpe: Schnappt den Ball, die Beule wandert runter und rauf, dann kommt alles auf einmal wieder raus. Danach ein winziges Bäuerchen, und es ist ihr sehr peinlich.
import * as K from "../kit.js";
import { CHARS } from "/js/content/config.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, inside, layer, lin, linX, mix, poly, rng, rohr, shape, smooth, star, staub, strich } = K;
const L = 5, LILA = "#7b3ff2", LILAL = "#b48aff", LILAD = "#4d1fb0", FLAMME = "#ffe9b8", LIP = "#ffb35a", LIPD = "#e8762c", GELB = "#ffd93b", GELBD = "#eaa21c", GRUEN = "#4cc23f", GRUENL = "#9bea5a", GRUEND = "#1f8040", GIFT = "#d2e636", GIFTL = "#f2ff8f", GIFTD = "#a3c424";
const TAFEL = 8, BX = 322, KX = 352, KY = -318, SCHNAPP = 0.3, RUELPS = 0.82, KLEIN = 1.38;           // Fuß der Blume, Maulwinkel, Zeitpunkte
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, o.srot || 0, 1); };
const hand = (c, x, y, r = 14) => form(c, ell(x, y, r, r * 0.94), "#fff", () => fleck(c, x + 2, y + r * 0.8, r, r * 0.45, "#cfd8ea"), 4);
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], mixP = (A, B, k) => A.map((p, i) => mix2(p, B[i], k));
const kurve = (P, n = 10) => { const o = [], g = i => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const f = j / n; o.push([0, 1].map(k => { const [a, b, e, h] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - h + f * (3 * (b - e) + h - a))); })); } o.push(P[P.length - 1]); return o; };
const zug = (c, P) => P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));

// ---------- Stiel mit Beule ----------
function stiel(c, P, beule, dick, skin, t) {   // beule: Ort 0..1 von unten, dick: Stärke
  const n = P.length - 1, li = [], re = [], [bx, by] = P[Math.round(clamp(beule, 0, 1) * n)], br = 72 * dick;
  P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(27, 21, i / n) + dick * 14 * Math.exp(-(((i / n - beule) / 0.2) ** 2)), nx = (b[1] - a[1]) / d * w, ny = -(b[0] - a[0]) / d * w; li.push([x + nx, y + ny]); re.push([x - nx, y - ny]); });
  const p = q => { zug(q, li); zug2(q, [...re].reverse()); q.closePath(); }, kugel = ell(bx, by, br, br * 0.96);
  shape(c, p, null, INK, 2 * L + 2); if (br > 4) shape(c, kugel, null, INK, 2 * L + 2);
  shape(c, p, GRUEN, null); inside(c, p, () => { c.beginPath(); zug(c, li); strich(c, 22, GRUENL); c.beginPath(); zug(c, re); strich(c, 24, GRUEND); });
  if (br > 4) { shape(c, kugel, GRUEN, null); inside(c, kugel, () => {
    fleck(c, bx + 14, by + 26, br * 1.05, br * 0.9, GRUEND); fleck(c, bx - 4, by - 8, br * 0.96, br * 0.9, GRUEN);
    c.save(); c.globalAlpha *= 0.5; drawBall(c, skin, bx, by + 2, br * 0.74, t * 5); c.restore(); fleck(c, bx, by + 2, br * 0.82, br * 0.82, "rgba(96,205,72,.5)");
    c.beginPath(); c.arc(bx, by, br * 0.84, Math.PI * 1.05, Math.PI * 1.5); strich(c, 8, "#e9ffc4");
  }); }
}
const bz = (f, a, b, e, d) => (1 - f) ** 3 * a + 3 * (1 - f) ** 2 * f * b + 3 * (1 - f) * f * f * e + f ** 3 * d;
const zug2 = (c, P) => P.forEach(([x, y]) => c.lineTo(x, y));
function blatt(c, g, farbe = [GRUEN, GRUENL, GRUEND]) {   // Hand aus einem Blatt, wächst nach +x
  form(c, q => { q.moveTo(-6, 0); q.bezierCurveTo(8, -40, 56, -48, 74, -30); q.quadraticCurveTo(68, -20, 72, -16); q.quadraticCurveTo(98, -16, 104, 0); q.quadraticCurveTo(84, 6, 80, 12); q.quadraticCurveTo(92, 20, 88, 32); q.bezierCurveTo(56, 44, 10, 38, -6, 0); }, farbe[0], () => { fleck(c, 36, -30, 44, 13, farbe[1], 0.1); fleck(c, 42, 36, 56, 15, farbe[2], -0.05); }, L);
  c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(44, -8, 78, -2); c.moveTo(32, -4); c.lineTo(46, -20); c.moveTo(38, -4); c.lineTo(54, 16); strich(c, 4, farbe[2]);
}
/** Saal verdunkeln: Ränge und Anzeigetafel treten hinter die Pointe zurück */
const saal = (c, k) => { if (k < 0.02) return; c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, K.FT - 60, K.FT + 60, [[0, "rgba(10,12,48,.56)"], [1, "rgba(10,12,48,0)"]]); c.fillRect(-900, -1200, W + 1800, 1200 + K.FT + 60); shape(c, box(K.M - 178, TAFEL - 28, 356, 206, 22), "rgba(12,14,50,.86)", null); c.restore(); };

// ---------- Tulpenkopf: Maulwinkel bei 0,0, schaut nach +x. Drei spitze Blütenblätter mit Flammenmuster, ihre Ränder sind die Lippen ----------
const flammen = (c, L0) => { for (const [x0, y0, mx, my, x1, y1, b] of L0) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * b, ny = dx / l * b; c.beginPath(); c.moveTo(x0 + nx, y0 + ny); c.quadraticCurveTo(mx + nx, my + ny, x1, y1); c.quadraticCurveTo(mx - nx, my - ny, x0 - nx, y0 - ny); c.closePath(); c.fillStyle = FLAMME; c.fill(); } };
const spitz = (l, b) => q => { q.moveTo(0, -b * 0.4); q.bezierCurveTo(l * 0.3, -b * 1.15, l * 0.75, -b * 0.9, l, 0); q.bezierCurveTo(l * 0.75, b * 0.9, l * 0.3, b * 1.15, 0, b * 0.4); q.closePath(); };
function lippe(c, P, d) { const k = kurve(P, 8); c.beginPath(); zug(c, k); strich(c, d + 10, INK); c.beginPath(); zug(c, k); strich(c, d, LIP); c.beginPath(); zug(c, k.map(([x, y]) => [x, y + d * 0.28])); strich(c, d * 0.3, LIPD); c.beginPath(); zug(c, k.slice(3, -4).map(([x, y]) => [x, y - d * 0.24])); strich(c, d * 0.16, "#ffe2b0"); }
/** teil 0: hintere Blätter und Rachen, teil 1: Kiefer, Augen, Wangenblatt; dazwischen kommt das Gas heraus */
function kopf(c, o, teil) {
  const { offen: m, t, voll, peinlich: pe, zit, kniff = 0, zunge = 0 } = o, z = zit * Math.sin(t * 75) * 0.05, mo = clamp(m, 0, 1.1);
  const b = 1 + voll * 0.12, auf = -m * 0.72 + z, ab = m * 0.7 - z;
  if (!teil) {
    for (const [w0, w1, l, br, x, y] of [[-0.95, -1.75, 205, 66, -30, -20], [-0.62, -1.3, 218, 66, -10, -26], [0.72, 1.35, 176, 58, -20, 26]]) if (!(o.fehlt && l === 205)) at(c, x, y, mix(w0, w1, mo) + Math.sin(t * 7 + l) * 0.02, 1, () => form(c, spitz(l, br), LILAD, () => { fleck(c, l * 0.45, br * 0.8, l * 0.6, br * 0.5, "#35127f"); flammen(c, [[l * 0.3, 0, l * 0.6, -6, l * 0.96, 0, 8]]); }));
    if (m > 0.05) { form(c, q => { q.moveTo(-40, 0); q.lineTo(Math.cos(auf) * 176, Math.sin(auf) * 176 - 20 * mo); q.bezierCurveTo(168, -50 * mo, 168, 50 * mo, Math.cos(ab) * 160, Math.sin(ab) * 160 + 20 * mo); q.closePath(); }, "#5a0f3e", () => { fleck(c, 10, 0, 86, 80, "#2c0526"); fleck(c, 96, 66 * m, 70, 30, "#ff6c8f", ab * 0.7); }); if (zunge > 0.05) at(c, 40, 40 * m, ab * 0.8 + Math.sin(t * 60) * 0.06, 1, () => form(c, q => { q.moveTo(0, -14); q.bezierCurveTo(40, -34, 100, -24, 40 + 118 * zunge, 6); q.bezierCurveTo(96, 40, 40, 32, 0, 18); q.closePath(); }, "#ff6c8f", () => fleck(c, 60, 22, 70, 12, "#d63a68"), 4.5)); }
    return;
  }
  // Unterkiefer
  at(c, 0, 0, ab, b, () => {
    const tx = mix(168, 180, mo), ty = mix(0, 50, mo);
    form(c, q => { q.moveTo(-70, -16); q.bezierCurveTo(-84, 74, 4, 116, 72, 98); q.bezierCurveTo(118, 88, 142, 66, tx, ty); q.quadraticCurveTo(130, 0, 60, -4); q.closePath(); }, LILA, () => { fleck(c, 30, 106, 120, 36, LILAD); flammen(c, [[-10, 70, 60, 84, 150, 40, 9], [20, 40, 70, 50, 124, 30, 7]]); });
    lippe(c, [[-6, 6], [50, 14 - 16 * mo], [108, 12 - 16 * mo], [150, 6 + 2 * mo], [tx - 4 + 6 * mo, ty + 6 * mo]], mix(24, 32, mo));
  });
  // Oberkiefer mit Augen
  at(c, 0, 0, auf, b, () => {
    const tx = mix(182, 194, mo), ty = mix(-2, -52, mo);
    form(c, q => { q.moveTo(-74, 14); q.bezierCurveTo(-112, -78, -40, -146, 38, -142); q.bezierCurveTo(112, -140, 146, -96, tx, ty); q.quadraticCurveTo(130, -4, 60, 0); q.closePath(); }, LILA, () => {
      fleck(c, 20, -138, 96, 26, LILAL, 0.04); fleck(c, -74, -20, 34, 80, LILAD, 0.2); flammen(c, [[-46, -40, 20, -66, 112, -44, 9], [96, -64, 130, -70, 166, -34, 7], [-40, -84, -16, -112, 24, -122, 7]]);
      if (pe > 0.1) { c.globalAlpha *= pe; fleck(c, 128, -38, 30, 19, "#ff4f7b"); fleck(c, 6, -44, 34, 21, "#ff4f7b"); }
    }, L + 1);
    lippe(c, [[-6, -6], [50, -12 + 16 * mo], [112, -14 + 18 * mo], [158, -8 - 4 * mo], [tx - 5 + 6 * mo, ty - 8 * mo]], mix(26, 34, mo));
    for (const [x, y, r] of [[40, -106, 31], [98, -98, 28]]) {
      c.beginPath(); for (const w of [-2.1, -1.6, -1.1]) { c.moveTo(x + Math.cos(w) * r, y + Math.sin(w) * r); c.lineTo(x + Math.cos(w) * (r + 17), y + Math.sin(w) * (r + 17)); } strich(c, 6, INK);
      form(c, ell(x, y, r, r * 1.08), "#fff", () => {
        const gx = pe > 0.5 ? -9 : voll > 0.4 ? 0 : 9, gy = pe > 0.5 ? 11 : m > 0.3 ? -10 : o.satt > 0.5 ? 9 : 3, pr = voll > 0.4 ? 5.5 : 11; fleck(c, x + gx, y + gy, pr, pr * 1.1, INK); fleck(c, x + gx + 3, y + gy - 4, 3, 3, "#fff");
        if (kniff > 0.5) { fleck(c, x, y, r + 4, r * 1.3, LILAL); return; } const lid = pe > 0.5 ? 0.42 : voll > 0.4 || m > 0.3 ? 0.08 : o.satt > 0.5 ? 0.5 : 0.3; shape(c, q => q.rect(x - r - 4, y - r * 1.2, r * 2 + 8, r * 2.2 * lid + 4), LILAL, INK, 4);
      });
      if (kniff > 0.5) { const f = x < 80 ? 1 : -1; c.beginPath(); c.moveTo(x - 15 * f, y - 15); c.lineTo(x + 13 * f, y + 1); c.lineTo(x - 15 * f, y + 16); strich(c, 8, INK); }
    }
  });
  // Wangenblatt vorn, darunter die grünen Kelchblätter
  for (const w of [2.5, 1.95]) at(c, -62, 34, w + 0.04 * Math.sin(t * 9 + w), 1, () => form(c, spitz(74, 24), GRUEN, () => fleck(c, 40, 18, 50, 12, GRUEND)));
  at(c, -104, 8, mix(-0.03, 0.02, mo), 1, () => form(c, spitz(mix(196, 146, mo) + voll * 20, 74), "#8d55ff", () => { fleck(c, 60, 70, 110, 34, LILA); fleck(c, 50, -62, 70, 14, LILAL, 0.05); flammen(c, [[12, 0, 70, -8, mix(178, 132, mo), 0, 11], [14, -16, 50, -44, 100, -40, 7], [14, 18, 50, 44, 96, 40, 7]]); }));
}
function gaense(c, x, y, r, w = 0) { if (r > 1) at(c, x, y, w, 1, () => { for (const [q, col] of [[4, INK], [0, "#fff"]]) { c.fillStyle = col; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; c.beginPath(); c.ellipse(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.46 + q, r * 0.27 + q, a, 0, TAU); c.fill(); } } shape(c, ell(0, 0, r * 0.32), "#ffc21f", INK, 2.5); }); }

// ---------- Rülpswolke: runde Bäusche in drei Tönen, füllt schon am Maul (0,0) die ganze Öffnung ----------
const BALLEN = [[34, 4, 62], [96, -46, 58], [100, 44, 56], [120, 0, 70], [184, -78, 66], [188, 74, 62], [220, 0, 92], [282, -104, 76], [290, 96, 70], [340, -4, 112], [392, -126, 80], [404, 112, 72], [460, -10, 118], [508, -124, 78], [520, 104, 74], [590, -84, 78], [606, 64, 80], [628, -10, 88], [688, -32, 60]];
const gas = (g, dx = 0, dy = 0) => q => { for (const [x, y, r] of BALLEN) { q.moveTo(x + dx + r * g, y + dy); q.arc(x + dx, y + dy, r * g, 0, TAU); } };
const kringel = (c, x, y, r, f = 1) => { c.beginPath(); for (let i = 0; i <= 26; i++) { const w = i / 26 * 4.6 * Math.PI / 1.5, q = r * (1 - i / 32); c[i ? "lineTo" : "moveTo"](x + Math.cos(-w * f + Math.PI) * q, y + Math.sin(-w * f + Math.PI) * q * 0.9); } strich(c, 8, "rgba(98,136,14,.75)"); };
const gasEbene = art => layer("ruelps2-" + art, -90, -270, 830, 270, c => {
  if (art === "dunst") { c.fillStyle = "rgba(206,232,84,.36)"; c.beginPath(); gas(1.24, 0, 0)(c); c.fill(); return; }
  c.beginPath(); gas(1)(c); strich(c, 11, "#5c7d12"); c.beginPath(); gas(1)(c); c.fillStyle = "#a6c92c"; c.fill(); c.save(); c.clip();
  c.beginPath(); gas(0.88, -4, -13)(c); c.fillStyle = "#c9e23f"; c.fill();
  for (const [x, y, r] of BALLEN) if (y < 0 || r > 85) fleck(c, x - r * 0.16, y - r * 0.42, r * 0.56, r * 0.34, "#e9f98a", -0.12);
  // Bogenfalten zwischen den Bäuschen und Kringel in Blasrichtung
  c.beginPath(); for (const [x, y, r, a, b] of [[184, 74, 62, 0.4, 2.2], [290, 96, 70, 0.3, 2.4], [404, 112, 72, 0.4, 2.3], [520, 104, 74, 0.4, 2.4], [282, -104, 76, -0.2, 1.1], [392, -126, 80, 0, 1.3], [508, -124, 78, 0.1, 1.5], [590, -84, 78, 0.5, 1.8]]) { c.moveTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); c.arc(x, y, r * 0.86, a, b); } strich(c, 7, "rgba(122,160,20,.7)");
  kringel(c, 236, 10, 34); kringel(c, 372, -44, 42); kringel(c, 446, 58, 36, -1); kringel(c, 580, -20, 40);
  c.restore();
});
const FETZEN = [[700, -164, 30], [800, 70, 26], [452, -236, 20], [330, 214, 18]];
function wolke(c, k, t) {
  const f = eo(k / 0.2), h = mix(0.45, 1, smooth(k / 0.16)), bl = 1 + 0.05 * smooth((k - 0.2) / 0.4), w = Math.sin(t * 11) * 0.012;
  at(c, 0, 0, -w, f * bl * 1.02, () => blit(c, gasEbene("dunst")), h * bl * (1.02 + w)); at(c, 0, 0, w, f * bl, () => blit(c, gasEbene("kern")), h * bl);
  FETZEN.forEach(([x, y, r], i) => { const g = back((k - 0.12 - i * 0.015) / 0.12); if (g < 0.05) return; const px = x + 60 * (k - 0.2) + Math.sin(t * 7 + i) * 4, p = q => { q.arc(px, y, r * g, 0, TAU); q.moveTo(px + r * 1.7 * g, y + 4); q.arc(px + r * 0.95 * g, y + 4, r * 0.66 * g, 0, TAU); }; c.beginPath(); p(c); strich(c, 10, "#5c7d12"); c.fillStyle = "#c3dc48"; c.fill(); fleck(c, px - 2, y - r * 0.32, r * 0.5 * g, r * 0.26 * g, "#eefc9a"); });
}
function klammer(c) { // Wäscheklammer senkrecht: zwickt unten die Nase bei 0,0, die Griffe stehen oben auseinander
  c.beginPath(); for (const f of [-1, 1]) { c.moveTo(f * 11, 0); c.lineTo(f * 10, -36); c.lineTo(f * 20, -78); } strich(c, 32, "#fff");
  form(c, ell(0, 1, 12, 11), "#ff8d7a", () => fleck(c, -3, -3, 5, 4, "#ffc0b0"), 4.5);
  for (const f of [-1, 1]) form(c, q => { q.moveTo(f * 4, 8); q.quadraticCurveTo(f * 19, 10, f * 19, -4); q.lineTo(f * 17, -34); q.lineTo(f * 27, -76); q.quadraticCurveTo(f * 26, -88, f * 13, -86); q.lineTo(f * 1.5, -40); q.lineTo(f * 1.5, -12); q.quadraticCurveTo(f * 9, -4, f * 4, 8); q.closePath(); }, "#4cc9ff", () => { c.beginPath(); c.moveTo(f * 21, 6); c.lineTo(f * 20, -34); c.lineTo(f * 30, -80); strich(c, 11, "#1c86d6"); }, 5.5);
  form(c, box(-23, -46, 46, 15, 7), "#eef2fb", () => { c.fillStyle = "#9aa7c4"; c.fillRect(-24, -38, 50, 9); }, 4.5);
}
/** Gesicht mit Klammer: schielt darauf, Backen aufgeblasen (Kopf mit Radius 55 über 0,0) */
function dickeBacken(c, haut, k, t) {
  const fx = 8, H = K.shade(haut, 0.03);
  fleck(c, fx, -30, 34, 20, H); for (const f of [-1, 1]) fleck(c, fx + f * 16, -56, 17, 16, H);
  for (const f of [-1, 1]) { shape(c, ell(fx + f * 32, -59, 13, 15), "#fff", INK, 4); shape(c, ell(fx + f * 28, -53, 5.6, 6.2), INK, null); fleck(c, fx + f * 28 - 1.6, -55, 1.7, 1.7, "#fff"); }
  const g = k * (1 + 0.04 * Math.sin(t * 26)); for (const f of [-1, 1]) form(c, ell(fx + f * 29, -27, 21 * g, 18 * g), H, () => { fleck(c, fx + f * 31, -21, 15, 11, "#ff8f8f"); fleck(c, fx + f * 27, -36, 8, 4.5, "#fff", f * 0.3); }, 4.5);
  c.beginPath(); c.moveTo(fx - 5, -21); c.lineTo(fx + 5, -21); strich(c, 5, INK);
}
function tafel(c, spiegel) { rohr(c, q => { q.moveTo(0, 0); q.lineTo(12, -170); }, 10, "#c98a45"); at(c, 16, -216, 0, 0.92, () => { form(c, box(-68, -57, 136, 114, 18), "#fff", () => { c.fillStyle = "#d5dcec"; c.fillRect(-80, 40, 160, 20); }, 6); shape(c, box(-55, -45, 110, 86, 10), null, LILA, 6); c.scale(spiegel, 1); c.font = "86px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = INK; c.fillText("10", 0, 29); }); }
/** Haarknoten im Sturm: bleibt ein runder Knoten, nach hinten gezogen, dahinter flattern vier dünne Strähnen */
function knoten(c, x, y, r, z, col, t, i) {
  const X1 = x + z * 26, S = [[-0.62, 78, -14], [-0.12, 104, -4], [0.36, 92, 8], [0.78, 62, 16]], p = q => { for (const [v, l, d] of S) { const y0 = y + r * v, w = Math.sin(t * 24 + i + v * 3) * 6, e = X1 + r * 0.5 + l * z; q.moveTo(X1, y0 - 9); q.bezierCurveTo(X1 + l * 0.5 * z, y0 - 14 + w, X1 + l * 0.7 * z, y0 + d + 8 - w, e, y0 + d + w); q.bezierCurveTo(X1 + l * 0.7 * z, y0 + d + 18 - w, X1 + l * 0.4 * z, y0 + 8 + w, X1, y0 + 9); q.closePath(); } }, ball = ell(X1, y, r * (1 + 0.16 * z), r * (1 - 0.05 * z), 0.05), H = K.shade(col, 0.2);
  c.beginPath(); p(c); strich(c, 17, "#fff"); shape(c, ball, null, "#fff", 17); shape(c, p, H, INK, 9); shape(c, p, H, null);
  form(c, ball, H, () => { fleck(c, X1 + 6, y + r * 0.8, r * 1.2, r * 0.5, K.shade(col, -0.2)); fleck(c, X1 - 4, y - r * 0.6, r * 0.6, r * 0.22, K.shade(col, 0.4)); c.beginPath(); c.arc(X1 - 2, y, r * 0.55, 2.6, 5.2); strich(c, 4.5, K.shade(col, 0.4)); }, 5.5);
}

export default {
  name: "Rülpsblume", satz: "Sie frisst den Ball, dann hat sie furchtbar schlechte Manieren.",
  momente: [0.26, 0.55, 1.16],
  szene: {
    dur: K.ENDE, still: 1.16, hoch: 575, ball: true, react: { opp: "rbWeg", me: "rbWeg" }, reaktionen: { rbWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s) { saal(c, smooth((s.t - RUELPS) / 0.12) * aus(s, 0.18)); },
    front(c, s, a) {
      const t = s.t, k = t - RUELPS, weg = aus(s, 0.14), colG = [COL.p1, COL.p2][1 - s.i], cg = CHARS.find(q => q.id === s.gegner) || {}, haar = cg.hair || "#4a2c20";
      einmal(s, "auf", 0.03, () => { a.shake(8); staub(s, a, BX, 70, 10, "rgba(120,80,40,.7)"); }); einmal(s, "schnapp", SCHNAPP, () => a.shake(12)); einmal(s, "ruelps", RUELPS, () => a.shake(32)); einmal(s, "klein", KLEIN, () => a.shake(4));
      const wuchs = back(t / 0.24) * weg, f1 = clamp((t - SCHNAPP - 0.05) / 0.2, 0, 1), f2 = clamp((t - 0.58) / 0.2, 0, 1), beule = 1.12 - 0.74 * smooth(f1) + 0.78 * smooth(f2), dick = f1 > 0 && f2 < 1 ? smooth(f1 * 5) : 0;
      const zu = smooth((t - 1.26) / 0.07), k2 = t - KLEIN, baeuer = k2 > 0 ? Math.sin(clamp(k2 / 0.09, 0, 1) * Math.PI) : 0;
      const offen = t < SCHNAPP ? smooth((t - 0.1) / 0.12) * (1 - smooth((t - SCHNAPP + 0.05) / 0.05)) : k > 0 ? back(k / 0.07) * (1 - zu) * (1 + 0.035 * Math.sin(t * 50)) + baeuer * 0.28 : 0;
      const zit = smooth((t - 0.66) / 0.08) * (1 - smooth(k / 0.03)), pe = smooth((t - 1.27) / 0.07), voll = smooth((t - 0.72) / 0.07) * (1 - smooth(k / 0.03)), blaest = k > 0 ? 1 - zu : 0;
      const stoss = blaest * back(k / 0.1), hol = smooth((t - 0.7) / 0.1) * (1 - smooth(k / 0.04)), wieg = Math.sin(t * 6) * 0.02, gr = mix(1, 1.13, back((t - 0.84) / 0.16));
      feld(c, s, () => {
        c.translate(620 + 84 * smooth((gr - 1) / 0.13), 0); c.scale(gr, gr); c.translate(-620, 0);
        fleck(c, BX, 6, 130 * weg, 15, "rgba(0,30,20,.3)");
        // Schütze: Klammer auf der Nase, Tafel hoch
        const sx = mix(startX(s, s.i), 84, smooth((t - 0.02) / 0.2)), sh = Math.abs(Math.sin(clamp((t - 0.02) / 0.2, 0, 1) * Math.PI)) * -40, kl = back((t - 0.68) / 0.12) * weg, ta = back((k - 0.18) / 0.12) * weg;
        fleck(c, sx, 4, 66, 9, "rgba(0,30,20,.3)");
        const schild = () => { at(c, sx - 84, -70, 0.02 + Math.sin(t * 9) * 0.03, ta, () => tafel(c, s.dir)); hand(c, sx - 84, -76, 17); };

        // ---- Blume
        c.save(); c.translate(BX, 4); c.rotate(wieg); c.scale(weg < 1 ? weg : 1, wuchs); c.translate(-BX, 0);
        const kx = KX - 40 * hol + 30 * stoss, ky = KY + 26 * hol - 4 * stoss + (dick > 0 && f1 < 1 ? Math.sin(f1 * Math.PI) * 14 : 0) + 10 * pe, P = kurve([[BX, -8], [BX - 34 - 10 * hol, -84], [BX + 12, -170], [kx - 62, ky + 84], [kx - 62, ky + 30]]);
        const arm = (von, A, mi) => { const Q = kurve(A, 8); c.beginPath(); c.moveTo(...von); zug2(c, Q); strich(c, 28, INK); c.beginPath(); c.moveTo(...von); zug2(c, Q); strich(c, 18, mi); return Q[Q.length - 1]; };
        const bauch = smooth((t - 0.4) / 0.1) * (1 - smooth(k / 0.06)), pB = P[Math.round(clamp(beule, 0, 1) * (P.length - 1))], by = clamp(pB[1], -250, -60), bm = pB[0], reib = Math.sin(t * 40) * 9, schwing = Math.sin(t * 9) * 8;
        const S0 = [BX - 18, -112], V = [BX + 6, -122];
        // Arme: halten den Bauch, stemmen sich beim Rülpser in die Hüften, am Ende verlegen vor dem Mund
        const A1 = [[BX - 62, -150], [BX - 104, -164 + schwing * 0.5], [BX - 112, -204 + schwing]], A1b = [[bm - 104, by - 34], [bm - 142, by + 34], [bm - 102, by + 40 + reib]], A1c = [[BX - 56, -146], [BX - 96, -122], [BX - 60, -72]];
        stiel(c, P, beule, dick, s.skin, t);
        { let A = mixP(mixP(A1, A1b, bauch), A1c, blaest); const e = arm(mix2(S0, [bm - 56, by - 12], bauch), A, GRUEN); at(c, ...e, mix(mix(-2.0, -1.45, bauch), 0.5, blaest), mix(0.85, 0.54, bauch), () => blatt(c, 1)); }
        const MX = kx + 78, MY = ky + 4, KW = mix(-0.05, -0.26, hol) + 0.04 * blaest + 0.12 * pe, KO = { offen, t, voll, peinlich: pe, zit, kniff: blaest, zunge: blaest * back(k / 0.12), fehlt: k > 0.05, satt: dick };
        at(c, kx, ky, KW, 1.06, () => kopf(c, KO, 0));
        if (k > 0) { c.save(); c.globalAlpha *= smooth(weg * 1.4 - 0.2); c.translate(MX + 12 + 300 * zu, MY - 14); c.rotate(-0.05); c.scale(1 - 0.2 * zu, 1); wolke(c, k, t); c.restore(); }
        at(c, kx, ky, KW, 1.06, () => kopf(c, KO, 1));
        { const A2 = [[BX + 60, -118], [BX + 110, -140 - schwing], [BX + 132, -172 - schwing]], A2b = [[bm + 104, by - 34], [bm + 142, by + 34], [bm + 102, by + 40 - reib]], A2c = [[BX + 62, -152], [BX + 116, -124], [BX + 70, -72]], A3 = [[BX + 82, -124], [BX + 150, -150], [BX + 176, -204]];
          const mund = smooth((t - 1.28) / 0.08) * (1 - 0.35 * baeuer), A = mixP(mixP(mixP(A2, A2b, bauch), A2c, blaest), A3, mund), e = arm(mix2(V, [bm + 56, by - 12], bauch), A, GRUEN); at(c, ...e, mund > 0 ? mix(2.6, -1.75, mund) : mix(mix(-0.9, -1.7, bauch), 2.6, blaest), mix(mix(1, 0.54, bauch), 1.18, mund), () => blatt(c, 1)); }
        c.restore();
        for (const [x, r, y] of [[-66, 30, 4], [62, 34, 4], [-20, 32, 8], [26, 30, 9]]) { const g = back((t - 0.02) / 0.14) * weg; form(c, q => { q.moveTo(BX + x - r * 1.4 * g, y + 6); q.quadraticCurveTo(BX + x - r * g, y - r * 1.1 * g, BX + x, y - r * g); q.quadraticCurveTo(BX + x + r * g, y - r * g, BX + x + r * 1.4 * g, y + 6); q.closePath(); }, "#9a5b2c", () => { fleck(c, BX + x - 6, y - r * g, r, 9, "#c98548"); fleck(c, BX + x, y + 6, r * 1.6, 9, "#6b3a18"); }); }

        // am Ende ein winziges Bäuerchen

        if (k2 > 0) { const f = eo(k2 / 0.14), bx = kx + 190 + 60 * f, y = ky - 26 - 34 * f, r = 22 * f * weg, p = q => { for (const [dx, dy, u] of [[0, 0, 1], [24, -10, 0.8], [18, 12, 0.7]]) { q.moveTo(bx + dx + r * u, y + dy); q.arc(bx + dx, y + dy, r * u, 0, TAU); } }; if (r > 1) { c.beginPath(); p(c); strich(c, 10, "#5c7d12"); c.fillStyle = GIFT; c.fill(); fleck(c, bx + 4, y - 8, r * 0.6, r * 0.3, GIFTL); } }
        // abgerissenes Blütenblatt segelt mit
        if (k > 0.05) { const f = eo((k - 0.05) / 0.4); at(c, mix(kx + 70, 770, f), mix(ky - 130, -478, f) + Math.sin(t * 9) * 6, -0.7 + f * 1.3 + Math.sin(t * 8) * 0.14, 0.62 * weg, () => form(c, spitz(170, 56), LILA, () => { fleck(c, 70, 48, 110, 26, LILAD); flammen(c, [[14, 0, 80, -8, 150, 0, 10]]); }, 7)); }

        at(c, sx, sh, 0, 1.38, () => { drawHead(c, s.ch, 0, -55, 55, { dir: 1, mood: t < 0.66 ? "happy" : "", look: -0.6, t }); if (kl > 0.2) dickeBacken(c, (CHARS.find(q => q.id === s.ch) || {}).skin || "#f2c79c", kl, t); drawWornShoe(c, undefined, 12, 7, 21, 1, s.col, 0, 1); if (kl > 0.03) at(c, 8, -42, Math.sin(t * 12) * 0.05, kl * 0.84, () => klammer(c)); });
        if (ta > 0.03) schild();

        // Ball: fliegt ins Maul, kommt blitzblank wieder heraus
        if (t < SCHNAPP) { const f = clamp(t / SCHNAPP, 0, 1); drawBall(c, s.skin, bz(f, 10, 200, 640, KX + 108), bz(f, -150, -700, -600, KY - 4), 36, t * 9); }
        if (k > 0) { const f = eo(k / 0.24), bx = mix(MX, 1258, f) + 30 * clamp((k - 0.24) / 0.4, 0, 1), y = mix(MY, -392, f) - Math.sin(f * Math.PI) * 24 + Math.sin(t * 6) * 4, g = 46 * weg;
          c.save(); c.globalAlpha *= weg; c.beginPath(); for (const [dx, dy, l] of [[-60, -26, 34], [-68, 2, 48], [-58, 28, 30]]) { c.moveTo(bx + dx, y + dy); c.lineTo(bx + dx - l, y + dy * 1.1); } strich(c, 14, INK); strich(c, 7, "#fff"); c.restore();
          K.glow(c, bx, y, 120, "255,255,220", 0.75 * weg); drawBall(c, s.skin, bx, y, g, k * 3); fleck(c, bx - g * 0.35, y - g * 0.45, g * 0.28, g * 0.17, "rgba(255,255,255,.95)", -0.6);
          for (const [dx, dy, r, o] of [[36, -48, 30, 0], [56, 24, 17, 2]]) { const q = r * weg * (0.85 + 0.2 * Math.sin(t * 9 + o)) * smooth((k - 0.1) / 0.1); shape(c, star(bx + dx, y + dy, q, q * 0.26, 4), "#fff", INK, 3.5); } }

        // Gegner: schaut neugierig, dann Sturmfrisur mit Gänseblümchen, rutscht rückwärts
        const GX = 860, gx0 = startX(s, 1 - s.i), an = smooth((t - 0.06) / 0.3), wind = back((k - 0.08) / 0.12) * smooth(weg * 2), w1 = clamp(wind, 0, 1), gx = mix(gx0, GX - 20, an) + 90 * eo((k - 0.08) / 0.5), gh = Math.abs(Math.sin(clamp((t - 0.06) / 0.3, 0, 1) * TAU)) * -24;
        fleck(c, gx, 4, 66, 9, "rgba(0,30,20,.35)");
        if (w1 > 0.3) { c.beginPath(); for (const [dx, l] of [[-74, 60], [-92, 40]]) { c.moveTo(gx + dx, dx < -80 ? -12 : 4); c.lineTo(gx + dx - l * w1, dx < -80 ? -12 : 4); } strich(c, 12, INK); strich(c, 6, "#d9f5b0"); }
        at(c, gx, gh, 0.2 * wind, 1.28, () => {
          const o = { dir: -1, mood: "", blink: wind > 0.5, look: Math.PI + 0.5, t };
          if (wind > 0.05) {
            knoten(c, -24, -136, 28, w1, haar, t, 0); knoten(c, 46, -98, 28, w1, haar, t, 2);
            if (cg.style === "puffs") { inside(c, ell(0, -55, 55 * 1.119), () => drawHead(c, s.gegner, 0, -55, 55, o)); drawWornShoe(c, undefined, -9, -4, 22, -1, colG, -0.25 * w1, 1); } else figur(c, s.gegner, colG, 55, { ...o, srot: -0.25 * w1 });
          } else figur(c, s.gegner, colG, 55, o);
          if (wind > 0.4) {
            fleck(c, -6, -32, 26, 12, K.shade(cg.skin || "#c98", 0)); form(c, q => { q.moveTo(-24, -34); q.bezierCurveTo(-14, -48, 12, -44, 24, -36 + Math.sin(t * 40) * 2); q.bezierCurveTo(14, -16, -14, -14, -24, -34); }, "#7a1f2b", () => fleck(c, 4, -20, 14, 7, "#ff7d98"), 4.5);
            for (const [x, y, r, d] of [[-36, -92, 16, 0], [128, -92, 15, 0.05]]) gaense(c, x, y, r * back((k - 0.14 - d) / 0.1) * smooth(weg * 2 - 0.5), x);
          }
        });
      });
    },
  },
};
