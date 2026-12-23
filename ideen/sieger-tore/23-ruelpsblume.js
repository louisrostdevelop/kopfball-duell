// Rülpsblume: Die Riesentulpe schnappt den Ball, die Beule wandert den Stiel hinunter und wieder hoch, die Backen platzen fast, dann rülpst sie
// alles quer übers Feld: Ball, Gegner und was sie sonst noch gefressen hat. Mama schämt sich, das Blumenkind macht es stolz nach.
import * as K from "../kit.js";
import { CHARS } from "/js/content/config.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, eo, feld, inside, lin, mix, poly, shape, smooth, star, staub, strich } = K;
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;

// ---------- Farben ----------
const MUTTER = { haut: "#7b3ff2", hell: "#a77bff", dunkel: "#4d1fb0", tief: "#35127f", flamme: "#ffe9b8", lippe: "#ffa63d", lippeL: "#ffd58c", lippeD: "#e26a1c", kragen: "#ff4fa0", kragenL: "#ff9ccb", kragenD: "#b01f6e", rand: "#d9c6ff" };
const KIND = { haut: "#ff6fb0", hell: "#ffa6d0", dunkel: "#d13a84", tief: "#a11f62", flamme: "#fff1c9", lippe: "#ffd23f", lippeL: "#fff0a8", lippeD: "#e89a17", kragen: "#ffd93b", kragenL: "#fff09a", kragenD: "#e89a17", rand: "#ffe0ef" };
const GRUEN = "#4cc23f", GRUENL = "#a4ee5e", GRUEND = "#1d7a40", GAS = "#a9dc2c", GASL = "#dcf760", GASLL = "#f6ffae", GASD = "#74b01c", GASK = "#2c5a12";
// ---------- Ablauf ----------
const SCHNAPP = 0.3, SCHLUCK = 0.385, RUELPS = 0.82, NACH = 1.1, SCHLUSS = 1.17, KLEIN = 1.27, WEG = 1.43;   // NACH: letzter kleiner Stoß, WEG: ab ins Erdloch
const LANDUNG = 1.31;
const BX = 330, KX = 350, KY = -318;   // Fuß der Blume, Mitte des Kopfes

// ---------- Zeichenhilfen ----------
let KL = 1;   // Konturfaktor: kleine Figuren behalten eine kräftige Kontur
const pos = v => Math.max(0, v), wert = (t, a, d) => smooth((t - a) / d), feder = (k, n = 3, z = 5) => (k <= 0 || k > 1.2 ? 0 : sin(k * n * TAU) * Math.exp(-k * z));
const ell = (x, y, rx, ry = rx, rot = 0) => K.ell(x, y, pos(rx), pos(ry), rot);
const form = (c, pfad, col, innen, lw = 5) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw * KL); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, pos(rx), pos(ry), rot, 0, TAU); c.fill(); };
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], mixP = (A, B, k) => A.map((p, i) => mix2(p, B[i], k));
const catmull = (a, b, e, h, f) => b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - h + f * (3 * (b - e) + h - a)));
const kurve = (P, n = 8, zu = false) => { const m = P.length, g = i => (zu ? P[(i + m) % m] : P[clamp(i, 0, m - 1)]), o = []; for (let i = 0; i < (zu ? m : m - 1); i++) for (let j = 0; j < n; j++) o.push([0, 1].map(k => catmull(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], j / n))); if (!zu) o.push(P[m - 1]); return o; };
const zug = (c, P) => P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), weiter = (c, P) => P.forEach(([x, y]) => c.lineTo(x, y));
const rund = (P, n) => { const q = kurve(P, n, true); return c => { zug(c, q); c.closePath(); }; };
const linie = (c, P, w, col) => { c.beginPath(); zug(c, P); strich(c, w, col); };
const bz = (f, a, b, e, d) => (1 - f) ** 3 * a + 3 * (1 - f) ** 2 * f * b + 3 * (1 - f) * f * f * e + f ** 3 * d;
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const spitz = (l, b) => q => { q.moveTo(0, -b * 0.4); q.bezierCurveTo(l * 0.3, -b * 1.15, l * 0.75, -b * 0.9, l, 0); q.bezierCurveTo(l * 0.75, b * 0.9, l * 0.3, b * 1.15, 0, b * 0.4); q.closePath(); };
/** Flammen der Tulpe: an beiden Enden spitz, hinten am breitesten */
const flammen = (c, F, col) => { c.fillStyle = col; for (const [x0, y0, mx, my, x1, y1, b] of F) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * b, ny = dx / l * b; c.beginPath(); const ax = mix(x0, mx, 0.6), ay = mix(y0, my, 0.6); c.moveTo(x0, y0); c.bezierCurveTo(ax + nx * 1.5, ay + ny * 1.5, mx + nx, my + ny, x1, y1); c.bezierCurveTo(mx - nx, my - ny, ax - nx * 1.5, ay - ny * 1.5, x0, y0); c.closePath(); c.fill(); } };
const wolk = (c, B, lw = 11) => { const p = g => { c.beginPath(); for (const [x, y, r] of B) { c.moveTo(x + pos(r * g), y); c.arc(x, y, pos(r * g), 0, TAU); } }; p(1); strich(c, lw, GASK); p(1); c.fillStyle = GASD; c.fill(); c.save(); c.clip(); for (const [x, y, r] of B) { fleck(c, x - r * 0.06, y - r * 0.12, r * 0.9, r * 0.86, GAS); fleck(c, x - r * 0.14, y - r * 0.4, r * 0.55, r * 0.34, GASL, -0.15); } c.restore(); };

// ---------- Stiel mit Beule ----------
function stiel(c, P, beule, dick, skin, t, gruenlicht) {
  const n = P.length - 1, li = [], re = [], [bx, by] = P[Math.round(clamp(beule, 0, 1) * n)], br = 80 * dick;
  P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(33, 25, i / n) + dick * 20 * Math.exp(-(((i / n - beule) / 0.2) ** 2)), nx = (b[1] - a[1]) / d * w, ny = -(b[0] - a[0]) / d * w; li.push([x + nx, y + ny]); re.push([x - nx, y - ny]); });
  const p = q => { zug(q, li); weiter(q, [...re].reverse()); q.closePath(); }, kugel = ell(bx, by, br * 1.04, br * 0.96);
  shape(c, p, null, INK, 12); if (br > 4) shape(c, kugel, null, INK, 12);
  shape(c, p, GRUEN, null); inside(c, p, () => {
    linie(c, li, 30, GRUEND); linie(c, re, 20, GRUENL); linie(c, P.map(([x, y]) => [x - 4, y]), 4, "rgba(29,122,64,.55)");
    if (gruenlicht > 0.02) { c.globalAlpha *= gruenlicht; linie(c, re, 11, GASLL); }
  });
  if (br > 4) { shape(c, kugel, GRUEN, null); inside(c, kugel, () => {
    fleck(c, bx - 16, by + 28, br * 1.08, br * 0.92, GRUEND); fleck(c, bx, by, br * 0.92, br * 0.9, "#d8f56a"); fleck(c, bx, by + 12, br * 0.82, br * 0.78, "#a8da3c");
    c.save(); c.beginPath(); c.arc(bx, by + 2, br * 0.72 + 5, 0, TAU); c.fillStyle = INK; c.fill(); c.restore(); drawBall(c, skin, bx, by + 2, br * 0.72, t * 9);
    c.beginPath(); c.arc(bx, by, br * 0.86, -PI * 0.55, -PI * 0.08); strich(c, 9, "#fbffd8");
  }); }
}
/** Hand aus einem Blatt, wächst nach +x; gerollte Finger links und rechts */
function blatt(c) {
  form(c, q => { q.moveTo(-6, 0); q.bezierCurveTo(6, -42, 52, -52, 76, -34); q.quadraticCurveTo(70, -22, 75, -17); q.quadraticCurveTo(102, -18, 108, 0); q.quadraticCurveTo(88, 6, 83, 12); q.quadraticCurveTo(97, 20, 92, 34); q.bezierCurveTo(56, 48, 10, 40, -6, 0); }, GRUEN, () => { fleck(c, 38, -32, 48, 15, GRUENL, 0.1); fleck(c, 42, 40, 60, 17, GRUEND, -0.05); });
  c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(44, -8, 82, -2); c.moveTo(32, -4); c.lineTo(48, -22); c.moveTo(38, -4); c.lineTo(56, 18); strich(c, 4 * KL, GRUEND);
}

// ---------- Kopf: Trichterblüte in Dreiviertelansicht, schaut nach +x. Kragen aus Blütenblättern, dicke Lippen als Ring ----------
const ZU = [[106, -34], [88, -92], [26, -134], [-62, -126], [-124, -64], [-132, 22], [-84, 92], [4, 114], [80, 88], [110, 30]];
const AUF = [[112, -140], [62, -186], [-14, -188], [-92, -152], [-140, -72], [-138, 38], [-92, 124], [-14, 176], [62, 184], [112, 146]];
const VOLL = [[4, -4], [4, -26], [-2, -30], [-14, -24], [-26, -8], [-24, 20], [-18, 46], [6, 62], [38, 50], [20, 18]];
/** o: offen 0..1, voll 0..1 (Backen), kniff (Augen zu), scham, satt, wind -1..1 (Kragen nach vorn / hinten geweht), zit, zunge, gas, skin */
function kopf(c, o, F) {
  const { t, offen = 0, voll = 0, scham = 0, satt = 0, wind = 0, zit = 0, zunge = 0, gas = 0, gier = 0, stern = 0, backen = 0, klapp = 0, frei = 0, happen = null, skin, blick = [6, 3] } = o, m = clamp(offen, 0, 1.12), z = zit * sin(t * 70);
  const lx = mix(98, 116, m) + voll * 8, ly = mix(6, 2, m) + z * 3, rx = mix(50, 68, m) - voll * 14, ry = mix(9, 146, m) + voll * 4, lr = -0.05 + z * 0.03, ld = mix(30, 33, m) + voll * 5;
  // Kragen: hintere Reihe dunkel, vordere hell; wind dreht die Blätter nach hinten
  const spr = mix(1.95, 1.28, clamp(wind, 0, 1)) + 0.28 * clamp(-wind, 0, 1) + 0.75 * klapp - 0.75 * frei, blaetter = (n, l, b, col, hell, d) => {
    const R = Array.from({ length: n }, (_, i) => (i / (n - 1) - 0.5) * 2).sort((a, b1) => abs(b1) - abs(a));
    for (const u of R) { const a = PI + u * spr + d + sin(t * (wind > 0.3 ? 34 : 6) - abs(u) * 5 + u) * (wind > 0.3 ? 0.13 : 0.03), len = l * (1 - 0.1 * abs(sin(u * 7))) * (1 + 0.12 * wind + (wind > 0.3 ? 0.06 * sin(t * 40 + u * 9) : 0)) * (1 - 0.3 * klapp); at(c, -52 + cos(a) * 44, sin(a) * 92, a, 1, () => form(c, spitz(len, b), col, () => { fleck(c, len * 0.5, b * 0.9, len * 0.6, b * 0.55, F.kragenD); fleck(c, len * 0.55, -b * 0.62, len * 0.36, b * 0.22, hell, 0.05); c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(len * 0.5, -5, len * 0.82, 0); strich(c, 5, F.kragenD); })); }
  };
  blaetter(8, 168, 42, F.kragenD, F.kragen, 0.0); blaetter(7, 136, 46, F.kragen, F.kragenL, 0.0);
  // Staubfäden wippen nach
  for (const [x, y, a, l] of [[-46, -128, -2.1, 66], [-14, -140, -1.72, 78], [-78, -112, -2.5, 58]]) { const w = a - 0.75 * wind + sin(t * 9 + l) * 0.05, X = x, Y = y - 44 * m - 20 * voll, ex = X + cos(w) * l, ey = Y + sin(w) * l; c.beginPath(); c.moveTo(X, Y + 20); c.quadraticCurveTo(X + cos(a) * l * 0.6, Y + sin(a) * l * 0.6, ex, ey); strich(c, 15 * Math.min(KL, 1.3), INK); strich(c, 7, "#ffe27a"); form(c, ell(ex, ey, 14, 12, w), "#ffc21f", () => fleck(c, ex - 3, ey - 4, 7, 4, "#fff0a8"), 4.5); }
  // Schädel
  const S = ZU.map((p, i) => { const q = mix2(p, AUF[i], m); return [q[0] + VOLL[i][0] * (voll * 1.1 + 0.4 * backen) + z * 2, q[1] + VOLL[i][1] * (voll * 1.1 + 0.5 * backen)]; }), schaedel = rund(S, 7);
  form(c, schaedel, F.haut, () => {
    fleck(c, -30, mix(116, 176, m) + 40 * voll, 190, mix(62, 84, m), F.dunkel, -0.12); fleck(c, -128, 30, 46, 150, F.dunkel, 0.12); fleck(c, -60, mix(134, 196, m) + 46 * voll, 170, 46, F.tief, -0.1);
    fleck(c, 10, mix(-128, -180, m) - 26 * voll, 118, 34, F.hell, 0.06);
    c.beginPath(); c.moveTo(-134, 0); c.quadraticCurveTo(-60, mix(-60, -100, m), lx - rx * 0.9, ly - ry * 0.75 - 16); c.moveTo(-132, 20); c.quadraticCurveTo(-50, mix(66, 104, m) + 26 * voll, lx - rx, ly + ry * 0.6 + 18); strich(c, 6, F.dunkel);
    flammen(c, [[-130, 8, -60, -6 + 4 * voll, lx - rx - 26, ly, 15], [-122, -30, -50, mix(-86, -126, m) - 14 * voll, lx - rx * 0.75 - 16, ly - ry * 0.62 - 22, 13], [-118, 44, -50, mix(82, 126, m) + 40 * voll, lx - rx * 0.8 - 12, ly + ry * 0.66 + 26, 13], [-96, -78, -30, mix(-124, -178, m) - 20 * voll, mix(60, 58, m), mix(-104, -164, m) - 20 * voll, 10], [-88, 84, -24, mix(118, 170, m) + 56 * voll, mix(66, 58, m), mix(82, 172, m) + 30 * voll, 9]], F.flamme);
    if (scham > 0.05) { c.save(); c.globalAlpha *= scham; fleck(c, 26, -26, 36, 22, "#ff4f7b"); fleck(c, 20, -32, 18, 8, "#ff86a4"); c.restore(); }
    // Kantenlicht: Flutlicht oben hinten, Wolkenlicht vorn
    linie(c, kurve([S[1], S[2], S[3], S[4]].map(([x, y]) => [x * 0.955, y * 0.95]), 7), 7, F.rand); if (gas > 0.05) { c.save(); c.globalAlpha *= gas; linie(c, kurve([S[9], S[8], S[7], S[6]].map(([x, y]) => [x * 0.95, y * 0.955]), 7), 9, GASL); c.restore(); }
  }, 6);
  if (voll > 0.02) { // Froschbacke: grün vor lauter Gas, der Ball drückt von innen
    const bx = 26 + z * 3, by = 96 + z * 4, br = 124 * voll; form(c, ell(bx, by, br, br * 0.95), GAS, () => {
      fleck(c, bx - 10, by + br * 0.74, br * 1.1, br * 0.6, GASD); fleck(c, bx + 8, by - br * 0.2, br * 0.84, br * 0.66, "#c4ed44");
      if (skin) { c.save(); c.globalAlpha *= 0.95; drawBall(c, skin, bx + 4, by + 4, br * 0.68, t * 4); c.restore(); fleck(c, bx + 4, by + 4, br * 0.72, br * 0.72, "rgba(190,236,60,.22)"); }
      c.beginPath(); c.arc(bx, by, br * 0.82, -2.3, -1.2); strich(c, 11, "#fbffd8"); c.beginPath(); c.arc(bx, by, br * 0.82, -0.95, -0.78); strich(c, 11, "#fbffd8");
    }, 5.5);
  }
  if (backen > 0.03) for (const [x, y, q] of [[44, 56, 74]]) form(c, ell(x, y, q * backen, q * 0.92 * backen), F.haut, () => { fleck(c, x - 6, y + q * 0.7 * backen, q * backen, q * 0.5 * backen, F.dunkel); fleck(c, x - q * 0.2, y - q * 0.42 * backen, q * 0.5 * backen, q * 0.24 * backen, F.hell, -0.2); }, 5);
  // Rachen
  const ring = ell(lx, ly, rx, ry, lr);
  if (m > 0.04) form(c, ring, "#7c1650", () => {
    fleck(c, lx - 12, ly, rx * 0.92, ry * 0.86, "#570e40", lr); fleck(c, lx - 20, ly - 2, rx * 0.72, ry * 0.68, "#380729", lr); fleck(c, lx - 26, ly - 4, rx * 0.5, ry * 0.46, "#1d0318", lr);
    if (gas > 0.05) { c.save(); c.globalAlpha *= gas; fleck(c, lx - 20, ly, rx * 0.8, ry * 0.62, "#8fbf1f"); c.restore(); }
    const zw = zunge > 0.1 ? 0.9 + 0.16 * sin(t * 55) : 0.12 * sin(t * 14), zx = lx - 8, zy = ly - ry + 8; at(c, zx, zy, -zw, 1, () => form(c, q => { q.moveTo(-15, -10); q.quadraticCurveTo(-7, 24, -14, 44 * m); q.arc(0, 48 * m, 15 * m, PI, 0, true); q.quadraticCurveTo(7, 24, 15, -10); q.closePath(); }, "#ff6c8f", () => fleck(c, 6, 40, 8, 34, "#d63a68"), 4.5));
    if (zunge < 0.1) form(c, ell(lx + 4, ly + ry * 0.86, rx * 0.8, ry * 0.4), "#ff6c8f", () => { fleck(c, lx + 4, ly + ry * 1.05, rx * 0.8, ry * 0.36, "#d63a68"); }, 4.5);
    if (happen) { const [hx, hy, hr, ht] = happen; fleck(c, lx + hx - 6, ly + hy + 10, hr * 1.25, hr * 1.2, "rgba(20,0,16,.55)"); drawBall(c, skin, lx + hx, ly + hy, hr, ht); }
  }, 4);
  // Lippen: Ring mit Licht, Schatten und Punkten
  // Im Luftstrom läuft eine Welle durch die Lippen
  const fl = zunge > 0.1 ? 0.055 * zunge : 0, bog = (a, b, f = 1, dx = 0, dy = 0) => { const n = Math.ceil((b - a) * 9), ca = cos(lr), sa = sin(lr); c.beginPath(); for (let i = 0; i <= n; i++) { const w = a + (b - a) * i / n, g = f * (1 + fl * sin(w * 4 - t * 38) + fl * 0.6 * sin(w * 7 + t * 27)), X = cos(w) * pos(rx * g), Y = sin(w) * pos(ry * g); c[i ? "lineTo" : "moveTo"](lx + dx + X * ca - Y * sa, ly + dy + X * sa + Y * ca); } };
  bog(0, TAU); strich(c, ld + 11 * KL, INK); bog(0, TAU); strich(c, ld, F.lippe);
  if (m > 0.15) { bog(0.25, 2.5, 1, 1, 6); strich(c, ld * 0.38, F.lippeD); bog(PI * 0.98, PI * 1.72, 1, -3, -5); strich(c, ld * 0.3, F.lippeL); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + 0.2; fleck(c, lx + cos(a) * rx, ly + sin(a) * ry, 4.6, 5.6, F.flamme, a); } if (gas > 0.05) { c.save(); c.globalAlpha *= gas; bog(PI * 0.62, PI * 1.4, 0.86, 3); strich(c, 6, GASLL); c.restore(); } }
  else {
    fleck(c, lx, ly + ry + ld * 0.24, rx * 0.95, ld * 0.2, F.lippeD); fleck(c, lx - 8, ly - ry - ld * 0.2, rx * 0.7, ld * 0.12, F.lippeL);
    const wl = voll > 0.3 ? 5 : 0, la = satt > 0.5 ? -9 : scham > 0.3 ? 7 : 0, L = Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [lx + u * (rx + 6), ly + la * u * u + wl * sin(u * 9 + t * 60)]; }); linie(c, L, 5.5 * KL, INK);
  }
  if (zunge > 0.05) { // flattert über die Unterlippe
    const w = sin(t * 36) * 20, l = (158 + 16 * sin(t * 23)) * zunge, y0 = ly + ry * 0.52; form(c, q => { q.moveTo(lx - 34, y0 - 4); q.bezierCurveTo(lx + 10, y0 - 12, lx + 40, y0 + 10 + w, lx + 66, y0 + 34); q.bezierCurveTo(lx + 84, y0 + 54 - w, lx + l * 0.9, y0 + 36 + w, lx + l, y0 + 60 + w * 1.6); q.bezierCurveTo(lx + l + 10, y0 + 104 + w, lx + 70, y0 + 118 - w * 0.5, lx + 26, y0 + 72); q.quadraticCurveTo(lx - 14, y0 + 52, lx - 34, y0 - 4); q.closePath(); }, "#ff6c8f", () => { linie(c, kurve([[lx - 30, y0 + 40], [lx + 24, y0 + 84], [lx + 84, y0 + 112], [lx + l, y0 + 100]]), 22, "#d63a68"); linie(c, kurve([[lx - 10, y0 + 14], [lx + 36, y0 + 40], [lx + 76, y0 + 72 - w * 0.3], [lx + l - 24, y0 + 74 + w]]), 5, "#d63a68"); linie(c, kurve([[lx + 14, y0 + 6], [lx + 50, y0 + 30 + w * 0.6], [lx + l * 0.8, y0 + 48 + w]]), 7, "#ffb3c5"); });
  }
  // Glubschaugen
  const zu = o.kniff > 0.5; for (const [a, b, r0, f] of [[[84, -118], [78, -186], 31, -1], [[22, -132], [4, -196], 37, 1]]) {
    const [x, y0] = mix2(a, b, m), y = y0 - 32 * voll, r = r0 * (1 + 0.24 * voll + 0.1 * gier + 0.1 * stern);
    c.beginPath(); for (const w of [-2.2, -1.65, -1.1]) { c.moveTo(x + cos(w) * r, y + sin(w) * r); c.lineTo(x + cos(w - 0.25 * wind) * (r + 19), y + sin(w - 0.25 * wind) * (r + 19)); } strich(c, 6.5 * KL, INK);
    if (zu) { form(c, ell(x, y, r, r * 0.96), F.hell, () => { fleck(c, x, y + r * 0.8, r, r * 0.5, F.haut); fleck(c, x - r * 0.2, y - r * 0.55, r * 0.5, r * 0.2, F.rand); }); linie(c, [[x - 16 * f, y - 17], [x + 13 * f, y + 1], [x - 16 * f, y + 18]], 9 * KL, INK); continue; }
    const lid = scham > 0.5 ? 0.4 : voll > 0.4 ? 0 : gier > 0.4 || stern > 0.4 ? 0.02 : satt > 0.5 ? 0.52 : 0.26, pr = mix(mix(12, 17, Math.max(gier, stern)), 5, voll), [gx, gy] = scham > 0.5 ? [2, 13] : voll > 0.4 ? [sin(t * 60 + f) * 1.5, 0] : blick;
    form(c, ell(x, y, r, r * 1.06), "#fff", () => { fleck(c, x, y + r * 0.95, r, r * 0.4, "#cfd3f2"); fleck(c, x + gx, y + gy, pr, pr * 1.1, INK); fleck(c, x + gx + pr * 0.32, y + gy - pr * 0.42, pr * 0.34, pr * 0.34, "#fff"); if (stern > 0.4) fleck(c, x + gx - pr * 0.4, y + gy + pr * 0.4, pr * 0.2, pr * 0.2, "#fff"); if (lid > 0.03) shape(c, q => q.rect(x - r - 6, y - r * 1.3, r * 2 + 12, r * 2.2 * lid + r * 0.24), F.hell, INK, 5 * KL); });
  }
}

// ---------- Rülpswolke: Bäusche fliegen aus dem Maul an ihren Platz und rollen weiter ----------
const BALLEN = [[330, -170, 84], [430, -208, 96], [548, -238, 92], [672, -214, 104], [796, -186, 92], [250, -96, 80], [876, -120, 92], [150, -50, 82], [70, -16, 84], [-14, 0, 86], [360, -76, 118], [500, -108, 134], [650, -92, 140], [786, -66, 126], [922, -26, 98], [200, 20, 86], [110, 34, 74], [300, 58, 98], [430, 60, 124], [570, 56, 130], [706, 62, 124], [832, 62, 104], [930, 72, 72], [250, 112, 62], [360, 136, 84], [486, 160, 88], [612, 168, 94], [736, 158, 82], [838, 146, 60]];
// Nach dem Rülpser zerfällt die Wolke (zf 0..1): jeder Ballen schrumpft für sich und treibt nach außen weg
const bausch = (b, i, k, t, zu, zf, nach) => {
  const [x0, y, r] = b, x = x0 * 0.9, q = pos(x) / 1000, d = 0.02 + q * 0.03, f = eo((k - d * 0.6) / (0.13 + 0.1 * q)), g = smooth((k - d) / 0.03) * mix(0.55, 1, smooth((k - d) / (0.13 + 0.05 * q))), nah = clamp(1 - q * 2.4, 0, 1);
  const quell = pos(Math.min(k, 0.42) - 0.12), puls = sin(t * 17 - q * 9 + i * 0.4), nw = nach * Math.exp(-(((q - 0.45) / 0.4) ** 2)), u = x < 330 ? 0 : (i * 0.618) % 1, dx = Math.max(x - 470, 40 - x * 0.1), dy = y - 10, l = Math.hypot(dx, dy) || 1, zf1 = eo(zf * 1.15), treib = (150 + 170 * u) * zf1;
  return [x * f * (1 + 0.32 * quell) + zu * (1 - q) * 200 + puls * 7 + 26 * nw + dx / l * treib, y * mix(0.2, 1, f) * (1 + 0.75 * quell) - 26 * zu * (1 - q) + sin(t * 9 + i * 1.7) * 7 + dy / l * treib * 0.75 - 70 * zf1 * u, pos(r * g * (1 + 0.075 * puls + 0.5 * quell + 0.08 * nw) * (1 - nah * zu * 0.7) * (1 - 0.42 * smooth(zf * 3.2)) * (1 - smooth((zf - 0.2 - 0.38 * u) / 0.4)))];
};
/** Nachschub: Ballen quellen laufend aus dem Maul und wandern durch die Wolke nach außen */
const nachschub = (k, t, zu) => Array.from({ length: 9 }, (_, i) => { const n = (k - 0.05) * 2.5 + i / 9, q = n % 1, y = [-0.5, 0.35, -0.12, 0.62, -0.8, 0.12][(i + Math.floor(n) * 2) % 6]; return n < 0.02 + i / 9 ? [0, 0, 0] : [10 + 760 * q ** 0.9, y * 250 * smooth(q * 1.5), pos((44 + 92 * sin(Math.min(q * 1.25, 1) * PI) ** 0.8 * smooth(q * 3 + 0.3)) * smooth((1 - q) * 5) * (1 - zu))]; });
const kringel = (c, x, y, r, f, w) => { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 9.6, q = r * (1 - i / 32); c[i ? "lineTo" : "moveTo"](x + cos(-a * f + PI + w) * q, y + sin(-a * f + PI + w) * q * 0.9); } strich(c, 8, "rgba(70,112,14,.6)"); };
const socke = c => form(c, q => { q.moveTo(-20, -44); q.lineTo(18, -44); q.lineTo(20, 4); q.quadraticCurveTo(58, 6, 58, 26); q.quadraticCurveTo(56, 44, 30, 42); q.lineTo(-6, 40); q.quadraticCurveTo(-26, 34, -22, 10); q.closePath(); }, "#fff", () => { c.fillStyle = "#ff4d5e"; for (const y of [-34, -12, 10]) c.fillRect(-40, y, 74, 11); fleck(c, 56, 30, 18, 24, "#ff4d5e"); fleck(c, -14, 34, 16, 14, "#ff4d5e"); fleck(c, 10, 46, 60, 9, "rgba(20,30,90,.22)"); });
const kanne = c => { c.beginPath(); c.ellipse(-46, 2, 30, 34, 0, 1.3, 5.0); strich(c, 19, INK); strich(c, 9, "#3aa7ff"); form(c, q => { q.moveTo(26, 14); q.lineTo(74, -40); q.lineTo(88, -28); q.lineTo(38, 38); q.closePath(); }, "#3aa7ff"); form(c, poly([[62, -50], [84, -64], [106, -26], [90, -10]]), "#bfe4ff"); form(c, box(-42, -36, 78, 80, 12), "#3aa7ff", () => { c.fillStyle = "#1a72d6"; c.fillRect(-42, 24, 90, 30); c.fillStyle = "#a9dcff"; c.fillRect(-32, -30, 12, 50); c.fillStyle = "#ffe14d"; c.fillRect(-42, -8, 90, 11); }); };
const fahne = c => { c.beginPath(); c.moveTo(-10, 74); c.lineTo(0, -70); strich(c, 18, INK); strich(c, 9, "#f4f6ff"); form(c, q => { q.moveTo(2, -72); q.quadraticCurveTo(38, -82, 78, -52); q.quadraticCurveTo(40, -36, 0, -18); q.closePath(); }, "#ff4d5e", () => fleck(c, 30, -30, 50, 12, "#c42a45", -0.4)); };
const blueten = c => form(c, q => { q.moveTo(0, 6); q.bezierCurveTo(20, -52, 90, -74, 140, -34); q.bezierCurveTo(118, -26, 128, -10, 120, 6); q.bezierCurveTo(84, 4, 40, 30, 0, 6); q.closePath(); }, MUTTER.kragen, () => { fleck(c, 60, 14, 90, 22, MUTTER.kragenD, -0.1); fleck(c, 72, -44, 50, 9, MUTTER.kragenL, 0.05); linie(c, kurve([[8, 2], [60, -22], [122, -24]]), 5, MUTTER.kragenD); }, 6);
function wolke(c, k, t, zu, sk, zf, nach) {
  const B = [...BALLEN.map((b, i) => bausch(b, i, k, t, zu, zf, nach)), ...nachschub(k, t, smooth(zu * 2))], pf = (g, dx = 0, dy = 0) => { c.beginPath(); for (const [x, y, r] of B) if (r > 0.5) { c.moveTo(x + dx + r * g, y + dy); c.arc(x + dx, y + dy, r * g, 0, TAU); } };
  c.save(); c.globalAlpha *= 0.3; pf(1 + 0.3 * (1 - zf), 14, -4); c.fillStyle = "#c9f04a"; c.fill(); c.restore();
  // hintere Reihe, eine Spur dunkler: gibt der Wolke Tiefe
  const H = B.filter((b, i) => i < 24 && i % 3 === 1 && b[2] > 4).map(([x, y, r]) => [x + 34, y - r * 0.46 - 14, r * 0.74]); c.beginPath(); for (const [x, y, r] of H) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } strich(c, 11, GASK); c.fillStyle = "#6fa41f"; c.fill(); for (const [x, y, r] of H) fleck(c, x - r * 0.1, y - r * 0.4, r * 0.6, r * 0.34, "#8fc42a", -0.1);
  pf(1); strich(c, 12, GASK); pf(1); c.fillStyle = GASD; c.fill(); c.save(); c.clip();
  B.forEach(([x, y, r], i) => {
    if (r < 1) return; const nah = clamp(1 - x / 300, 0, 1), unten = clamp((y + 40) / 260, 0, 1);
    fleck(c, x + r * 0.03, y + r * 0.05, r * 1.02, r * 1.02, unten > 0.5 ? "#6aa31a" : "#86c022"); fleck(c, x - r * 0.05, y - r * 0.07, r * 0.94, r * 0.92, unten > 0.62 ? "#97cd26" : GAS); fleck(c, x - r * 0.08, y - r * 0.2, r * 0.78, r * 0.68, nah > 0.4 ? "#cdf04e" : unten > 0.5 ? "#acdb2e" : "#bbe838");
    if (y < 70 && r > 70) { fleck(c, x - r * 0.2, y - r * 0.46, r * 0.44, r * 0.22, "#d6f55c", -0.22); if (i % 2 && nah < 0.4) fleck(c, x - r * 0.26, y - r * 0.54, r * 0.22, r * 0.09, GASLL, -0.25); }
  });
  c.globalAlpha *= 1 - zu; c.fillStyle = K.linX(c, 0, 420, [[0, "rgba(255,255,170,.6)"], [1, "rgba(255,255,170,0)"]]); c.fillRect(-120, -420, 560, 800); c.fillStyle = lin(c, 20, 270, [[0, "rgba(40,110,30,0)"], [1, "rgba(30,96,34,.42)"]]); c.fillRect(-120, 20, 1300, 300);
  // Strömung am Maul
  for (const [y, l, d] of [[-44, 120, 0], [6, 170, 0.36], [50, 110, 0.7]]) { const q = (t * 2.4 + d) % 1, x = 10 + 190 * q; c.save(); c.globalAlpha *= 0.85 * sin(q * PI) * sk * (1 - zu); linie(c, [[x, y * (1 + x * 0.003)], [x + l, y * (1 + (x + l) * 0.003)]], 8, "#ffffe0"); c.restore(); }
  kringel(c, 330 + 40 * k, 40, 34 * sk, 1, t * 2); kringel(c, 520 + 50 * k, -116, 44 * sk, 1, t * 2 + 1); kringel(c, 640 + 60 * k, 96, 38 * sk, -1, t * 2); kringel(c, 800 + 60 * k, -90, 38 * sk, 1, t * 2 + 2);
  c.restore();
}

/** Ballen vor einem Ding: es steckt halb in der Wolke */
const davor = (c, x, y, r, g) => { if (r * g < 2) return; const B = [[x - r * 0.95, y + r * 0.2, r * 0.7 * g], [x + r * 0.95, y + r * 0.16, r * 0.74 * g], [x, y, r * g]]; for (const [a, b, q] of B) { c.beginPath(); c.arc(a, b, q, PI * 1.12, PI * 1.88); strich(c, 7, GASD); } for (const [a, b, q] of B) { c.save(); c.beginPath(); c.arc(a, b, q, 0, TAU); c.clip(); c.fillStyle = lin(c, b - q, b + q, [[0, "#c9ee48"], [0.5, GAS], [1, "#97cd26"]]); c.fillRect(a - q, b - q, q * 2, q * 2); fleck(c, a - q * 0.2, b - q * 0.52, q * 0.46, q * 0.2, "#d6f55c", -0.2); c.restore(); } };
/** Erdkrümel im Bogen, dt seit dem Aufplatzen */
const kruemel = (c, x, dt, n, w, h, gr = 1) => { if (dt <= 0 || dt > 0.42) return; for (let i = 0; i < n; i++) { const u = (i * 0.618 + 0.13) % 1, v = (i * 0.732 + 0.3) % 1, f = dt / (0.26 + 0.16 * v), X = x + (u * 2 - 1) * w * (0.35 + f), Y = -h * (0.5 + 0.5 * v) * 4 * f * (1 - f) + 14, q = (9 + 13 * v) * gr * smooth((1 - f) * 5); if (f < 1 && q > 1) at(c, X, Y, dt * 14 * (u - 0.5) + i, 1, () => form(c, poly([[-q, q * 0.5], [-q * 0.6, -q * 0.7], [q * 0.5, -q * 0.8], [q, q * 0.2], [q * 0.2, q * 0.8]]), i % 3 ? "#8f5228" : "#4cc23f", () => fleck(c, 0, q * 0.6, q, q * 0.5, i % 3 ? "#5d3216" : GRUEND), 4)); } };
/** Staubkranz beim Aufprall */
const plumps = (c, x, dt, gr) => { const f = eo(dt / 0.24); if (dt <= 0 || dt > 0.3) return; for (const [u, h, r] of [[-1, 0, 26], [-0.62, 12, 20], [0.62, 12, 20], [1, 0, 26], [-1.35, 6, 15], [1.35, 6, 15]]) { const q = r * gr * smooth(dt * 30) * (1 - smooth((f - 0.45) / 0.55)); if (q > 1) form(c, ell(x + u * (50 + 105 * f) * gr, 4 - (h + 26 * f) * gr, q), "#e9f3d2", () => fleck(c, x + u * (50 + 105 * f) * gr, 4 - (h + 26 * f) * gr + q * 0.6, q, q * 0.5, "#b9d19a"), 5); } };

// ---------- Kleine Figuren ----------
/** Gänseblümchen (von oben oder mit Stiel im Rasen) */
function gaense(c, x, y, r, w = 0, sy = 1) { if (r > 1) at(c, x, y, w, 1, () => { for (const [q, col] of [[4, INK], [0, "#fff"]]) { c.fillStyle = col; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; c.beginPath(); c.ellipse(cos(a) * r * 0.62, sin(a) * r * 0.62, r * 0.46 + q, r * 0.27 + q, a, 0, TAU); c.fill(); } } shape(c, ell(0, 0, r * 0.32), "#ffc21f", INK, 2.5); }, sy); }
function biene(c, x, y, rot, t, o = {}) {
  at(c, x, y, rot, o.gr || 1.15, () => {
    for (const [a, l] of [[-2.0, 40], [-1.35, 44]]) at(c, -2, -16, a + sin(t * 34 + l) * 0.22, 1, () => { c.save(); c.globalAlpha *= 0.85; form(c, ell(l * 0.55, 0, l * 0.56, 14), "#dff4ff", () => fleck(c, l * 0.5, -6, 14, 4, "#fff"), 4); c.restore(); });
    form(c, q => { q.moveTo(-26, 0); q.lineTo(-44, 3); q.lineTo(-26, 9); }, INK); form(c, ell(0, 2, 31, 23), "#ffc928", () => { fleck(c, 0, 24, 34, 14, "#e08a12"); c.fillStyle = INK; c.fillRect(-18, -24, 9, 52); c.fillRect(-1, -24, 9, 52); fleck(c, -4, -13, 20, 4, "#fff0a0"); }, 5);
    c.beginPath(); c.moveTo(20, -16); c.quadraticCurveTo(26, -34, 38, -34); c.moveTo(12, -18); c.quadraticCurveTo(14, -38, 24, -42); strich(c, 4, INK);
    if (o.wirr) { for (const [ex, ey] of [[18, -4], [30, -3]]) { c.beginPath(); c.moveTo(ex - 5, ey - 5); c.lineTo(ex + 5, ey + 5); c.moveTo(ex + 5, ey - 5); c.lineTo(ex - 5, ey + 5); strich(c, 3.6, INK); } } else { for (const ex of [18, 30]) { shape(c, ell(ex, -4, 7.5, 9), "#fff", INK, 3); fleck(c, ex + 2, -3, 3.4, 4.4, INK); } }
  });
}
const herz = (c, x, y, r) => form(c, q => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.35); q.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); q.closePath(); }, "#ff4f86", () => fleck(c, x - r * 0.45, y - r * 0.4, r * 0.3, r * 0.2, "#ffc0d4", -0.5), 4);
function klammer(c) { // zwickt unten die Nase bei 0,0
  c.beginPath(); for (const f of [-1, 1]) { c.moveTo(f * 11, 0); c.lineTo(f * 10, -36); c.lineTo(f * 20, -78); } strich(c, 32, "#fff");
  form(c, ell(0, 1, 12, 11), "#ff8d7a", () => fleck(c, -3, -3, 5, 4, "#ffc0b0"), 5);
  for (const f of [-1, 1]) form(c, q => { q.moveTo(f * 4, 8); q.quadraticCurveTo(f * 19, 10, f * 19, -4); q.lineTo(f * 17, -34); q.lineTo(f * 27, -76); q.quadraticCurveTo(f * 26, -88, f * 13, -86); q.lineTo(f * 1.5, -40); q.lineTo(f * 1.5, -12); q.quadraticCurveTo(f * 9, -4, f * 4, 8); q.closePath(); }, "#ffd23f", () => { c.beginPath(); c.moveTo(f * 21, 6); c.lineTo(f * 20, -34); c.lineTo(f * 30, -80); strich(c, 11, "#e08f16"); }, 6);
  form(c, box(-23, -46, 46, 15, 7), "#eef2fb", () => { c.fillStyle = "#9aa7c4"; c.fillRect(-24, -38, 50, 9); }, 5);
}
function tafel(c, spiegel) {
  form(c, box(-8, -4, 16, 196, 5), "#d79a55", () => { c.fillStyle = "#9c6630"; c.fillRect(2, 0, 12, 200); fleck(c, 0, 12, 20, 14, "rgba(60,30,10,.5)"); });
  form(c, box(-72, -118, 144, 122, 18), "#fff", () => { c.fillStyle = "#cdd6ea"; c.fillRect(-80, -16, 160, 30); c.fillRect(58, -120, 20, 130); }, 6); shape(c, box(-58, -106, 112, 90, 10), "#fff8e2", MUTTER.haut, 6);
  c.save(); c.translate(-2, 0); c.scale(spiegel, 1); c.font = "88px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = INK; c.fillText("10", 0, -29); c.restore();
}
/** Haare im Sturm: runder Knoten (Nala) oder nur Strähnen; wehen nach +x voraus */
function straehnen(c, x, y, r, z, col, t, i, knoten) {
  const S = [[-0.62, 84, -18], [-0.12, 116, -6], [0.36, 100, 8], [0.78, 66, 16]], X1 = x + (knoten ? z * 22 : 0), H = K.shade(col, 0.2), p = q => { for (const [v, l, d] of S) { const y0 = y + r * v, w = sin(t * 24 + i + v * 3) * 7, e = X1 + r * 0.5 + l * z; q.moveTo(X1, y0 - 10); q.bezierCurveTo(X1 + l * 0.5 * z, y0 - 15 + w, X1 + l * 0.7 * z, y0 + d + 8 - w, e, y0 + d + w); q.bezierCurveTo(X1 + l * 0.7 * z, y0 + d + 18 - w, X1 + l * 0.4 * z, y0 + 9 + w, X1, y0 + 10); q.closePath(); } }, ball = ell(X1, y, r * (1 + 0.16 * z), r * (1 - 0.05 * z), 0.05);
  shape(c, p, null, "#fff", 18); if (knoten) shape(c, ball, null, "#fff", 18); shape(c, p, H, INK, 9); shape(c, p, H, null);
  if (knoten) form(c, ball, H, () => { fleck(c, X1 + 6, y + r * 0.8, r * 1.2, r * 0.5, K.shade(col, -0.2)); fleck(c, X1 - 4, y - r * 0.6, r * 0.6, r * 0.22, K.shade(col, 0.4)); c.beginPath(); c.arc(X1 - 2, y, r * 0.55, 2.6, 5.2); strich(c, 4.5, K.shade(col, 0.4)); }, 5.5);
}
/** Fan an der Bande: jubelt, hält sich die Nase zu, der Hut fliegt oder der Schirm klappt um */
function fan(c, f, t, k, team, nacht) {
  const [x, haut, haar, art, ph] = f, d = q => K.shade(q, -0.26 * nacht), an = smooth((t - 0.68 - ph * 0.05) / 0.1), hop = (1 - an) * abs(sin(t * 9 + ph * 3)) * -16, bo = smooth((k - 0.1) / 0.12), Y = hop + 12 * an, arm = (a, b, e) => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...e); strich(c, 21, INK); strich(c, 12, d(haut)); };
  at(c, x, 0, 0.12 * bo * (x > 700 ? 1 : 0), 1, () => {
    if (art === "schirm" && an > 0.05) at(c, 8, Y - 78, mix(-1.0, -0.55, an) + 0.1 * bo * sin(t * 22), an, () => { c.beginPath(); c.moveTo(0, 60); c.lineTo(0, -40); strich(c, 13, INK); strich(c, 5, "#e9edf8"); const u = bo > 0.5 ? 1 : 0; form(c, q => { if (u) { q.moveTo(-66, -96); q.quadraticCurveTo(-40, -44, 0, -36); q.quadraticCurveTo(40, -44, 66, -96); q.quadraticCurveTo(34, -72, 0, -78); q.quadraticCurveTo(-34, -72, -66, -96); } else { q.moveTo(-70, -36); q.quadraticCurveTo(-60, -98, 0, -100); q.quadraticCurveTo(60, -98, 70, -36); q.quadraticCurveTo(48, -50, 24, -36); q.quadraticCurveTo(0, -50, -24, -36); q.quadraticCurveTo(-48, -50, -70, -36); } q.closePath(); }, d(team), () => { c.fillStyle = d("#ffffff"); c.beginPath(); c.moveTo(0, u ? -30 : -104); c.lineTo(-26, u ? -90 : -34); c.lineTo(26, u ? -90 : -34); c.fill(); }); });
    form(c, q => { q.moveTo(-36, 40); q.quadraticCurveTo(-38, -20 + Y, 0, -22 + Y); q.quadraticCurveTo(38, -20 + Y, 36, 40); q.closePath(); }, d(team), () => { c.fillStyle = d("#ffffff"); c.fillRect(-7, -30 + Y, 14, 90); });
    form(c, ell(0, Y - 48, 30, 31), d(haut), () => { fleck(c, 0, Y - 24, 30, 12, K.shade(d(haut), -0.18)); fleck(c, 0, Y - 80, 34, 18, d(haar)); });
    if (art === "hut") { const hf = eo((k - 0.1) / 0.5), hx = 210 * hf, hy = -170 * sin(hf * 2.2); at(c, hx, Y - 70 + hy, hf * 5, 1, () => { form(c, q => { q.moveTo(-26, 0); q.quadraticCurveTo(-24, -34, 0, -34); q.quadraticCurveTo(24, -34, 26, 0); q.closePath(); }, d(team), () => fleck(c, 10, -2, 30, 9, "rgba(0,0,40,.25)")); form(c, box(-32, -8, 64, 13, 6), d("#ffffff")); }); }
    c.fillStyle = INK; if (an > 0.5) { linie(c, [[-14, Y - 53], [-5, Y - 49], [-14, Y - 45]], 4, INK); linie(c, [[16, Y - 53], [7, Y - 49], [16, Y - 45]], 4, INK); } else { fleck(c, -9, Y - 50, 3.6, 5, INK); fleck(c, 11, Y - 50, 3.6, 5, INK); form(c, q => { q.moveTo(-9, Y - 39); q.lineTo(11, Y - 39); q.quadraticCurveTo(9, Y - 26, 1, Y - 26); q.quadraticCurveTo(-7, Y - 26, -9, Y - 39); q.closePath(); }, "#c93a4e", () => { c.fillStyle = "#fff"; c.fillRect(-10, Y - 40, 22, 4.5); }, 2.6); }
    if (an > 0.5) { arm([-30, 6], [-34, Y - 20], [-2, Y - 36]); shape(c, ell(0, Y - 38, 10, 9), d(haut), INK, 4); if (art !== "schirm") arm([30, 8], [40, Y - 16], [26, Y - 2]); } else { arm([-30, -2], [-50, Y - 40], [-40, Y - 82]); if (art !== "schirm") arm([30, -2], [50, Y - 40], [40, Y - 82]); }
  });
}
const FANS = [[16, "#f2c79b", "#7a3e1d", "hut", 0], [104, "#8d5a3b", "#1a0f0a", "schirm", 1], [196, "#ffe0c4", "#e9a23b", "nase", 0.5], [1476, "#d9a374", "#2b1a12", "nase", 0.6], [1566, "#ffe0c4", "#c2452d", "schirm", 1.2], [1660, "#7a4a2e", "#1a0f0a", "hut", 0.2]];

/** Lage der Dinge zu jeder Zeit, einmal gerechnet für vorn und hinten */
function lage(s) {
  const t = s.t, k = t - RUELPS, weg = 1 - wert(t, 1.5, 0.08), gr = mix(1, 1.07, smooth((t - 0.82) / 0.2)), zu = wert(t, SCHLUSS, 0.09);
  return { t, k, weg, gr, zu, dunkel: wert(t, 0.7, 0.14) * (1 - wert(t, 1.36, 0.2)), blaest: k > 0 ? 1 - zu : 0, zf: clamp((t - 1.2) / 0.36, 0, 1), nach: k > 0 ? Math.exp(-(((t - NACH) / 0.035) ** 2)) : 0, ab: clamp((t - WEG) / 0.13, 0, 1) };
}
const buehne = (c, s, l, fn) => feld(c, s, () => { c.translate(14 * (l.gr - 1) / 0.07, 0); c.scale(l.gr, l.gr); fn(); });

export default {
  name: "Rülpsblume", satz: "Sie frisst den Ball, dann hat sie furchtbar schlechte Manieren.",
  momente: [0.27, 0.75, 1.07],
  szene: {
    dur: K.ENDE + 0.01, still: 1.07, hoch: 590, ball: true, react: { opp: "rbWeg", me: "rbWeg" }, reaktionen: { rbWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s) {
      const l = lage(s), { t, k, dunkel: n } = l;
      if (n > 0.01) { // Ränge treten zurück, zwei Flutlichter suchen die Blume, die Wolke färbt den Dunst
        c.save(); c.globalAlpha *= n; c.fillStyle = lin(c, -300, K.FT + 40, [[0, "rgba(10,10,52,.72)"], [0.75, "rgba(18,14,66,.6)"], [1, "rgba(14,14,50,.1)"]]); c.fillRect(-900, -1200, W + 1800, 1200 + K.FT + 40); c.restore();
      }
      buehne(c, s, l, () => { const f = smooth(t / 0.12) * (1 - wert(t, 1.47, 0.1)), y = (K.FT - 640) / s.gr / l.gr + 6; if (f > 0.02) { c.save(); c.beginPath(); c.rect(-200, y - 420, 2400, 452); c.clip(); at(c, 0, y + 250 * (1 - f), 0, 1, () => FANS.forEach(q => fan(c, q, t, k, q[0] < 700 ? s.col : [COL.p1, COL.p2][1 - s.i], n))); c.restore(); } }); // tauchen hinter der Bande auf und ab
      if (n > 0.01) buehne(c, s, l, () => { K.glow(c, BX - 20, -330, 470, "150,120,255", 0.5 * n * l.weg);
        c.save(); c.globalAlpha *= 0.13 * n * l.weg; for (const [x0, w, u] of [[40, 14, 230], [40, 6, 180], [40, 0, 130], [760, 14, 230], [760, 6, 180], [760, 0, 130]]) { c.fillStyle = lin(c, -900, 0, [[0, "rgba(255,250,214,1)"], [1, "rgba(255,250,214,.12)"]]); c.beginPath(); c.moveTo(x0 - w, -900); c.lineTo(x0 + w, -900); c.lineTo(BX + u, 10); c.lineTo(BX - u, 10); c.fill(); } c.restore(); });
      if (k > 0) buehne(c, s, l, () => { const a = smooth(k / 0.12) * l.weg; K.glow(c, 980, -360, 900, "190,240,60", 0.34 * a, 0.62); });
    },
    front(c, s, a) {
      const l = lage(s), { t, k, weg, zu, blaest, zf, nach, ab } = l, colG = [COL.p1, COL.p2][1 - s.i], cg = CHARS.find(q => q.id === s.gegner) || {}, haar = cg.hair || "#4a2c20";
      einmal(s, "auf", 0.02, () => { a.shake(12); staub(s, a, BX, 80, 12, "rgba(120,80,40,.7)"); }); einmal(s, "schnapp", SCHNAPP, () => a.shake(14)); einmal(s, "ruelps", RUELPS, () => a.shake(34)); einmal(s, "nach", NACH, () => a.shake(14)); einmal(s, "plumps", LANDUNG, () => a.shake(9)); einmal(s, "klein", KLEIN, () => a.shake(5)); einmal(s, "loch", WEG + 0.09, () => { a.shake(8); staub(s, a, BX, 80, 10, "rgba(120,80,40,.7)"); });
      // ---- Bewegung der Mutter
      const g1 = clamp((t - 0.015) / 0.2, 0, 1), wuchs = back(g1) + 0.1 * sin(g1 * PI) * g1, duck = smooth(ab / 0.3) , tauch = pos((ab - 0.22) / 0.78) ** 2;
      const f1 = clamp((t - SCHLUCK) / 0.13, 0, 1), f2 = clamp((t - 0.575) / 0.09, 0, 1), stop = clamp((t - 0.52) / 0.07, 0, 1), beule = 1.08 - 0.8 * smooth(f1) - 0.05 * sin(stop * PI) + 0.8 * f2 * f2, dick = f1 > 0 && f2 < 1 ? smooth(f1 * 5) * smooth((1 - f2) * 6) * (1 + 0.16 * sin(stop * PI)) : 0;
      const pump = 0.62 * back((t - 0.645) / 0.05) * smooth((t - 0.645) / 0.015) + 0.42 * back((t - 0.72) / 0.06), voll = (pump > 0 ? pump : 0) * (1 - smooth(k / 0.025)), zit = Math.max(wert(t, 0.72, 0.06) * (1 - smooth(k / 0.03)), 0.55 * blaest * smooth(k / 0.1)), scham = wert(t, 1.19, 0.07), hol = wert(t, 0.7, 0.1) * (1 - smooth(k / 0.04)), schnappt = feder((t - SCHNAPP - 0.02) / 0.2, 1.5, 3.2), backen = wert(t, SCHNAPP + 0.015, 0.02) * (1 - wert(t, SCHLUCK - 0.01, 0.05)) * (1 + 0.12 * sin((t - SCHNAPP) * 80));
      const offen = t < SCHNAPP + 0.03 ? back((t - 0.1) / 0.1) * smooth((t - 0.1) / 0.03) * (1 - smooth((t - SCHNAPP + 0.005) / 0.03)) : k > 0 ? back(k / 0.08) * (1 - zu) * (1 + 0.03 * sin(t * 46)) + 0.07 * nach : 0;
      const stoss = blaest * back(k / 0.1) * (1 + 0.1 * sin(t * 31)) + 0.45 * nach, wieg = sin(t * 6) * 0.018 - 0.05 * hol + 0.04 * stoss, stauch = (1 - 0.07 * hol + 0.05 * stoss + 0.05 * schnappt) * (1 - 0.13 * duck);
      const kx = KX - 46 * hol + 36 * stoss + 20 * schnappt, ky = KY + 34 * hol - 12 * stoss + 26 * schnappt + 12 * scham - 112 * wert(t, 0.37, 0.07) * (1 - wert(t, 0.68, 0.07)), P = kurve([[BX, -6], [BX - 40 - 22 * hol + 10 * stoss, -84], [BX + 8 - 14 * hol, mix(-168, ky * 0.5, 0.6)], [kx - 58, ky + 126], [kx - 70, ky + 60]], 9);
      const satt = t > 0.37 && t < 0.52 ? 1 : 0, bauch = wert(t, 0.385, 0.06) * (1 - wert(t, 0.63, 0.05)), panik = wert(t, 0.63, 0.07) * (1 - smooth(k / 0.05)), pB = P[Math.round(clamp(beule, 0, 1) * (P.length - 1))], by = clamp(pB[1], -200, -96), bm = pB[0], reib = sin(t * 38) * 10, schwing = sin(t * 9) * 9;
      // ---- Flug des Balls: im Bogen über die Blume, von vorn mitten ins Maul, dann hinein auf die Zunge
      const FLUG = 0.225, M0 = [KX + 108 * 1.1 + 6, KY - 26], flug = v => { const f = clamp(v / FLUG, 0, 1); return [bz(f, 10, 150, 900, M0[0]), bz(f, -150, -960, -860, M0[1])]; }, rein = clamp((t - FLUG) / (SCHNAPP + 0.02 - FLUG), 0, 1), bk = flug(t);
      const augen = t < FLUG ? [clamp((bk[0] - 470) / 14, -13, 13), clamp((bk[1] + 520) / 22, -13, 13)] : [9, 12];
      const KO = { t, offen, voll, zit, scham, satt, kniff: blaest, zunge: blaest * back(k / 0.12), gas: blaest, gier: wert(t, 0.1, 0.06) * (1 - wert(t, SCHNAPP, 0.03)), wind: t < SCHNAPP ? -0.5 * offen : Math.min(stoss, 1.25) - 0.9 * hol, skin: k > 0 ? null : s.skin, backen, klapp: duck, frei: bauch, happen: t >= FLUG && t < SCHNAPP + 0.035 ? [mix(-2, -14, rein), mix(-24, 74, rein ** 1.5), mix(38, 33, rein), t * 9] : null, blick: t < 0.35 ? augen : t < 0.62 ? [2, 13] : [9, 4] };
      const KW = -0.08 - 0.2 * hol + 0.07 * stoss + 0.16 * scham + 0.08 * schnappt, KG = 1.1, maul = [kx + 112 * KG, ky - 14];
      const arm = (von, A) => { const Q = kurve(A, 8); c.beginPath(); c.moveTo(...von); weiter(c, Q); strich(c, 31, INK); strich(c, 20, GRUEN); c.save(); c.translate(1, -4); c.beginPath(); c.moveTo(...von); weiter(c, Q); strich(c, 5, GRUENL); c.restore(); return Q[Q.length - 1]; };

      const erde = () => { c.beginPath(); c.rect(-1500, -1600, 4500, 1612); if (tauch > 0) c.clip(); };   // im Erdloch verschwindet alles unter der Grasnarbe
      const armR = drin => {
        if (wuchs < 0.02) return;
        const V = [BX + 4, -124], A2 = [[BX + 62, -112], [BX + 124, -122 - schwing], [BX + 160, -156 - schwing]], A2b = [[bm + 108, by - 34], [bm + 146, by + 34], [bm + 104, by + 40 - reib]], A2c = [[BX + 72, -150], [BX + 122, -122], [BX + 76, -76]], A2p = [[BX + 90, -84], [BX + 170, -66], [BX + 226, -128 - reib]], A3 = [[BX + 92, -130], [BX + 168, -160], [BX + 180, -236]], mund = wert(t, 1.18, 0.08);
        c.save(); if (!drin) { erde(); c.translate(BX, 4); c.rotate(wieg); c.scale(mix(0.45, 1, clamp(wuchs, 0, 1)) * (1 - 0.35 * tauch), wuchs * stauch); c.translate(0, 800 * tauch); c.translate(-BX, 0); }
        const e = arm(mix2(V, [bm + 58, by - 12], bauch), mixP(mixP(mixP(mixP(A2, A2b, bauch), A2p, panik), A2c, Math.min(1, blaest * (1 - mund))), A3, mund)); at(c, ...e, mund > 0 ? mix(2.6, -1.72, mund) : mix(mix(-0.9, -1.7, bauch), 2.6, blaest), mix(mix(1.05, 0.58, bauch), 1.16, mund), () => blatt(c)); c.restore();
      };

      buehne(c, s, l, () => {
        // ---- Licht und Schlagschatten auf dem Rasen
        const licht = smooth(k / 0.16) * weg;
        if (licht > 0.02) { K.glow(c, 960, 10, 800, "214,255,70", 0.5 * licht, 0.16); c.save(); c.globalAlpha *= 0.34 * licht; fleck(c, 1000, 16, 520 * eo(k / 0.24), 34, "#0d4a1c"); fleck(c, 1010, 14, 380 * eo(k / 0.24), 20, "#0a3c18"); c.restore(); }
        c.save(); c.globalAlpha *= 0.42 * weg; c.fillStyle = "#04301f"; c.beginPath(); c.moveTo(BX + 60, 0); c.quadraticCurveTo(BX - 60, -10, BX - 190 * wuchs * (1 - tauch), 8); c.bezierCurveTo(BX - 420, 2, BX - 420, 52, BX - 210, 44); c.quadraticCurveTo(BX - 40, 42, BX + 90, 16); c.closePath(); c.fill(); c.restore();
        // Gänseblümchen sprießen, wo die Wolke vorbeizieht
        if (k > 0) [[560, 48, 17], [640, 20, 11], [812, 26, 12], [900, 50, 17], [1010, 30, 13], [1080, 62, 20], [1210, 46, 15], [1330, 60, 18], [1420, 28, 13], [1500, 54, 17]].forEach(([x, y, r], i) => { const g = back((k - 0.08 - (x - 500) * 0.00024) / 0.14) * weg; if (g < 0.05) return; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 3, y - r, x + 7 + sin(t * 14 + i) * 4, y - r * 1.9 * g); strich(c, 9, INK); strich(c, 4.5, GRUENL); gaense(c, x + 7 + sin(t * 14 + i) * 4, y - r * 2 * g, r * g, i, 0.86); });

        // ---- Mutter Blume
        const sod = (x, y, r, w, g) => at(c, BX + x * g, y, w * g, g, () => form(c, poly([[-r, 4], [-r * 0.8, -r * 0.62], [r * 0.1, -r * 0.86], [r * 0.95, -r * 0.4], [r, 6]]), "#8f5228", () => { fleck(c, 0, 8, r * 1.2, r * 0.36, "#5d3216"); c.fillStyle = "#2fae55"; c.beginPath(); c.moveTo(-r, -r * 0.3); c.lineTo(-r * 0.85, -r); c.lineTo(r, -r); c.lineTo(r, -r * 0.24); c.lineTo(r * 0.5, -r * 0.44); c.lineTo(r * 0.16, -r * 0.3); c.lineTo(-r * 0.2, -r * 0.5); c.lineTo(-r * 0.6, -r * 0.22); c.fill(); c.fillStyle = "#7be08a"; c.fillRect(-r, -r * 0.9, r * 2, r * 0.18); }));
        const g0 = back((t - 0.005) / 0.1) * (1 - wert(t, 1.55, 0.045)); if (g0 > 0.03) { fleck(c, BX, 8, 92 * g0, 20 * g0, INK); fleck(c, BX, 9, 84 * g0, 14 * g0, "#3a1c0c"); sod(-74, -4, 38, -0.5, g0); sod(70, -4, 40, 0.5, g0); }
        c.save(); erde(); c.translate(BX, 4); c.rotate(wieg); c.scale((2 - stauch) * mix(0.45, 1, clamp(wuchs, 0, 1)) * (1 - 0.35 * tauch), wuchs * stauch); c.translate(0, 800 * tauch); c.translate(-BX, 0);
        const S0 = [BX - 22, -116], A1 = [[BX - 66, -152], [BX - 112, -166 + schwing * 0.5], [BX - 122, -206 + schwing]], A1b = [[bm - 108, by - 34], [bm - 146, by + 34], [bm - 104, by + 40 + reib]], A1c = [[BX - 66, -150], [BX - 112, -122], [BX - 70, -76]], A1p = [[BX - 86, -84], [BX - 150, -86], [BX - 176, -140 + reib]];
        if (wuchs > 0.02 && ab < 1) {
          if (panik >= 0.05) armR(true);
          stiel(c, P, beule, dick, s.skin, t, blaest);
          { const e = arm(mix2(S0, [bm - 58, by - 12], bauch), mixP(mixP(mixP(A1, A1b, bauch), A1p, panik), A1c, blaest)); at(c, ...e, mix(mix(-2.0, -1.45, bauch), 0.5, blaest), mix(0.9, 0.58, bauch), () => blatt(c)); }
          for (const w of [2.75, 2.2, 1.65, 1.1]) at(c, kx - 66, ky + 88 + 60 * clamp(offen, 0, 1) * 0.5, w + 0.05 * sin(t * 9 + w) + 0.25 * stoss, 1, () => form(c, spitz(84, 25), GRUEN, () => { fleck(c, 40, 18, 52, 12, GRUEND); fleck(c, 40, -14, 34, 5, GRUENL); }));
          at(c, kx, ky, KW, KG * (1 + 0.13 * schnappt), () => kopf(c, KO, MUTTER), KG * (1 - 0.2 * schnappt));
        }
        c.restore();
        if (g0 > 0.03) { sod(-28, 12, 36, -0.18, g0); sod(34, 13, 38, 0.2, g0); }
        kruemel(c, BX, (t - 0.012) * 1.2, 16, 190, 250, 1.3); kruemel(c, BX, (t - WEG - 0.035) * 3.6, 16, 230, 230, 1.2);

        // ---- Gas leckt vorher schon aus dem Mundwinkel
        if (voll > 0.2) for (let i = 0; i < 4; i++) { const q = (t * 6 + i * 0.27) % 1; wolk(c, [[maul[0] + 46 + q * 70, maul[1] + 20 - q * 60 + sin(i * 9) * 26, 17 * voll * (1 - q * 0.7)], [maul[0] + 62 + q * 78, maul[1] + 14 - q * 64 + sin(i * 9) * 26, 12 * voll * (1 - q * 0.7)]], 8); }
        // ---- Wolke mit allem, was die Blume sonst noch gefressen hat
        if (k > 0) {
          c.save();
          const fall = pos(t - 1.21), sturz = 9500 * fall * fall;
          for (let i = 0; i < 6; i++) { const q = eo((k - (i < 4 ? i * 0.035 : NACH - RUELPS + (i - 4) * 0.03)) / 0.3), al = (1 - q) * smooth(q * 8); if (al > 0.02) { c.save(); c.globalAlpha *= al * 0.8; c.beginPath(); c.ellipse(maul[0] + 180 + 900 * q, maul[1] + 10, 60 + 60 * q, 130 + 220 * q, 0, -1.1, 1.1); strich(c, 13, "#f4ffc4"); c.restore(); } }
          at(c, maul[0] - 4, maul[1] + 4, -0.03, 1, () => { const m = clamp(offen, 0, 1.1); c.beginPath(); c.ellipse(8, 8, 66 * KG * 0.8, pos(146 * KG * 0.8 * mix(m, 1, zu)), -0.05 + KW, 0, TAU); c.rect(14 + 60 * (1 - zu), -520, 1500, 1000); c.moveTo(14, -520); c.lineTo(80, -520); c.lineTo(80, 480); c.lineTo(40, 480); c.lineTo(26, 0); c.closePath(); if (zu < 0.5) c.clip(); wolke(c, k, t, zu, smooth((k - 0.12) / 0.1) * (1 - smooth(zf * 3)), zf, nach); });
          // Zum Maul hin kleiner und halb versunken; trudeln weiter, bis die Wolke zerfällt, dann plumpsen sie nach vorn aus dem Bild
          const blt = c => at(c, -70, 0, 0, 1.05, () => blueten(c));
          for (const [x, y, r, sc, fn, d, tx, ty] of [[176, 52, 0.4, 0.72, socke, 0.05, 8, 40], [330, -186, 2.2, 0.8, blt, 0.03, 0, 46], [318, 60, -0.2, 1.16, kanne, 0.03, -6, 62]]) {
            const f = eo((k - d) / 0.24), g = back((k - d) / 0.12), w = pos(k - 0.14); if (g < 0.05) continue;
            const X = maul[0] + x * f + 210 * w + 24 * nach, Y = maul[1] + y * f - 40 * sin(f * PI) + sin(t * 11 + x) * 11 - 14 * nach;
            if (Y + sturz < 260) at(c, X + 950 * fall, Y + sturz, r + (1 - f) * 5 + (x > 400 ? 1.5 : -2.2) * w + sin(t * 9 + x) * 0.14 + fall * 6, sc * g * (1 + fall), () => fn(c));
            davor(c, X + tx, Y + ty * 1.05, 44 * sc, smooth((f - 0.5) * 2) * (1 - smooth(zf * 6)));
          }
          for (const [x, y, r, d] of [[850, -250, 26, 0.12], [900, 190, 24, 0.13], [500, -366, 22, 0.1], [190, 160, 17, 0.08]]) { const g = back((k - d) / 0.12) * (1 - smooth((zf - 0.15) / 0.5)), q = maul[0] + x * eo((k - d + 0.06) / 0.2) + 260 * pos(k - 0.2); if (g > 0.05) wolk(c, [[q, maul[1] + y + sin(t * 6 + x) * 4, r * g], [q + r * 0.95 * g, maul[1] + y + 6 + sin(t * 6 + x) * 4, r * 0.66 * g]], 10); }
          c.restore();
          // ein abgerissenes Blütenblatt segelt über der Wolke mit und schaukelt davon
          { const f = eo((k - 0.03) / 0.42), z = pos(t - 1.2); at(c, mix(kx - 40, 800, f) + 1500 * z * z * 4, mix(ky - 120, -676, f) - sin(f * PI) * 60 + sin(t * 12) * 14 - 900 * z * z * 4, -0.6 + f * 2 + sin(t * 11) * 0.4, 0.8 * smooth(k * 20), () => blueten(c)); }
        }
        if (panik < 0.05 && ab < 1) armR(); // liegt vor allem; am Ende verlegen vor dem Mund

        // ---- Biene: verliebt in die Blume, dann mitgerissen
        { const an = smooth((t - 0.06) / 0.14), w = t * 7, ruh = wert(t, 0.66, 0.08), fl = eo((k - 0.03) / 0.5), bx = mix(mix(560 + cos(w) * 40, 600, ruh), 1010, fl) + 900 * pos(t - 1.24) + (k > 0 ? cos(t * 12) * 14 * (1 - fl) : 210 * (1 - wert(t, 0.3, 0.2))), fort = pos(t - 1.24), y = mix(mix(-430 + sin(w * 1.4) * 24, -404, ruh), -640, fl) + sin(t * 10) * 9 - 7000 * fort * fort;
          if (k > 0.05 && fort < 0.25) { c.save(); c.globalAlpha *= 0.8; c.setLineDash([2, 17]); linie(c, kurve([[bx - 260 * fl, y + 130 * fl], [bx - 150 * fl, y + 34], [bx - 90, y + 50], [bx - 46, y + 8]]), 6, "#fff"); c.restore(); }
          if (an > 0.03 && fort < 0.3) { if (t < 0.66) herz(c, bx - 6, y - 72 - 8 * sin(t * 8), 14 * an); biene(c, bx, y, k > 0 ? -0.5 + fl * 6.6 : 0.1 * sin(t * 9), t, { gr: 1.05 * an, wirr: k > 0 }); } }

        // ---- Blumenkind: staunt, hält sich die Augen zu, macht es nach
        { const x = 732, d1 = clamp((t - 0.85) / 0.12, 0, 1), d2 = clamp((t - 1.415) / 0.07, 0, 1), dreh = d1 < 0.5 || d2 > 0.5 ? -1 : 1, dh = Math.max(sin(d1 * PI), sin(d2 * PI)), eng = 1 - 0.24 * dh ** 3, kt = clamp((t - 1.5) / 0.075, 0, 1) ** 2, g = back((t - 0.16) / 0.18), k2 = t - KLEIN, holt = wert(t, 1.19, 0.06) * (1 - smooth(k2 / 0.025)), auf2 = k2 > 0 ? back(k2 / 0.06) * (1 - smooth((k2 - 0.1) / 0.05)) : 0, staunt = wert(t, 0.9, 0.06) * (1 - wert(t, 1.18, 0.05)), stolz = wert(t, 1.41, 0.04), guckt = wert(t, 0.3, 0.05) * (1 - wert(t, 0.84, 0.05));
          const hop = -8 * pos(sin(clamp(k2 / 0.14, 0, 1) * PI)) - 5 * abs(sin(t * 10)) * staunt, huepf = -42 * dh - 26 * pos(sin(clamp(k2 / 0.12, 0, 1) * PI)), nei = -0.08 - 0.16 * holt + 0.1 * auf2 + 0.05 * sin(t * 8) - 0.14 * staunt + 0.16 * stolz;
          if (g > 0.03) {
            c.save(); c.globalAlpha *= 0.4 * (1 - kt); fleck(c, x - 34, 40, 92 * g, 13, "#04301f"); c.restore();
            c.save(); if (kt > 0) { c.beginPath(); c.rect(-1500, -1600, 4500, 1642); c.clip(); }
            if (kt < 1) at(c, x, 36 + huepf + 230 * kt, nei, g * dreh * eng * (1 - 0.25 * kt), () => {
              const top = [4 - 8 * holt, -92 + 12 * holt + hop], Q = kurve([[0, 0], [-9, -34], [top[0] - 12, top[1] + 26]], 6); linie(c, Q, 24, INK); linie(c, Q, 14, GRUEN); linie(c, Q.map(([a1, b1]) => [a1 + 3, b1]), 4, GRUENL);
              for (const f of [-1, 1]) { const h = mix(mix(0.35, 1.05, staunt), 0.2, holt), hx = f * 40, hy = -40 - 34 * h; const R = kurve([[-6, -36], [f * 26, -34], [hx, hy]], 5); linie(c, R, 17, INK); linie(c, R, 9, GRUEN); at(c, hx, hy, f > 0 ? -0.9 : -2.2, 0.36, () => { KL = 1.9; blatt(c); KL = 1; }); }
              KL = 2; at(c, top[0], top[1] - 28, 0.02, 0.4, () => kopf(c, { t: t + 2, offen: Math.max(auf2, 0.42 * staunt, 0.2 * wert(t, 0.68, 0.05) * guckt), voll: 0.8 * holt, zit: holt, kniff: k2 > 0 && k2 < 0.12 ? 1 : 0, stern: Math.max(staunt, guckt, stolz), gier: 0.3, wind: 0.6 * auf2 - 0.3 * holt, gas: auf2, satt: 0, blick: staunt > 0.4 ? [-8, -9] : t < 0.9 || stolz > 0.3 ? [10, -9] : [4, -4] }, KIND)); KL = 1;
              form(c, q => { q.moveTo(-26, 8); q.quadraticCurveTo(-20, -14, 0, -13); q.quadraticCurveTo(22, -13, 26, 8); q.closePath(); }, "#8f5228", () => { fleck(c, 0, 8, 30, 7, "#5d3216"); fleck(c, -2, -12, 22, 7, "#2fae55"); });
            }, g * (1 + 0.1 * dh)); c.restore(); kruemel(c, x, (t - 1.505) * 5, 8, 110, 110, 0.8);
            if (k2 > 0) { const f = eo(k2 / 0.2), u = 1 - wert(t, 1.47, 0.09); wolk(c, [[x + 74 + 40 * f, -100 - 22 * f, 34 * f * u], [x + 116 + 64 * f, -120 - 30 * f, 44 * f * u], [x + 164 + 78 * f, -100 - 22 * f, 33 * f * u], [x + 114 + 64 * f, -80 - 20 * f, 33 * f * u]].filter(q => q[2] > 1), 10); }
          } }

        // ---- Schütze: Klammer auf der Nase, Tafel hoch
        { const sx = mix(Math.min(startX(s, s.i), 108), 74, smooth(t / 0.14)), sh = abs(sin(clamp(t / 0.2, 0, 1) * PI)) * -46, kf = pos(t - 1.46), kl = back((t - 0.68) / 0.12), ta = back((k - 0.13) / 0.12), ts = 5200 * pos(t - 1.44) ** 2 * 5, hop = k > 0.2 ? -10 * abs(sin(t * 11)) : 0;
          c.save(); c.globalAlpha *= 0.4; fleck(c, sx - 26, 10, 92, 12, "#04301f"); c.restore();
          if (ta > 0.03 && ts < 330) { c.save(); c.beginPath(); c.rect(-900, -1600, 2000, 1622); c.clip(); at(c, sx - 92, -196 + hop + ts, -0.08 + sin(t * 9) * 0.04, ta * 1.04, () => tafel(c, s.dir)); c.restore(); }
          at(c, sx, sh + hop, 0.05 * sin(t * 11) * (k > 0.2 ? 1 : 0), 1.42, () => {
            drawHead(c, s.ch, 0, -55, 55, { dir: 1, mood: "happy", look: -0.6, t }); if (blaest > 0.1) inside(c, ell(0, -55, 52), () => { c.globalAlpha *= 0.75 * blaest; c.beginPath(); c.arc(0, -55, 49, -0.7, 0.9); strich(c, 7, GASL); });
            drawWornShoe(c, undefined, 12, 7, 21, 1, s.col, 0, 1); if (kl > 0.03) at(c, 17 + 900 * kf, -39 - 1500 * kf + 9000 * kf * kf, 1.9 + 40 * kf + sin(t * 12) * 0.06, kl * 0.6, () => klammer(c));
          });
          if (ta > 0.03 && ts < 60) form(c, ell(sx - 92, -92 + hop + ts, 18, 17), "#fff", () => fleck(c, sx - 88, -80 + hop, 18, 9, "#cfd8ea"), 4.5); }

        // ---- Ball: fliegt ins Maul, kommt blitzblank wieder heraus
        if (t < FLUG) { for (let i = 5; i > 0; i--) { const [x, y] = flug(t - i * 0.012); c.save(); c.globalAlpha *= 0.1 * (6 - i); fleck(c, x, y, 36 - i * 4, 36 - i * 4, "#fff"); c.restore(); } drawBall(c, s.skin, ...bk, 38, t * 9); }
        if (k > 0) { // der Star: schießt mit Leuchtspur nach vorn, am Ende hinaus über die Mittellinie
          const z = pos(t - 1.2), ort = v => { const f = eo(v / 0.24); return [mix(maul[0], 1170, f) + 320 * pos(v - 0.2) + 7000 * pos(v - 0.38) ** 2, mix(maul[1] - 20, -500, f) - sin(f * PI) * 30 + 60 * pos(v - 0.2) - 1500 * pos(v - 0.38) ** 2]; }, [bx, y0] = ort(k), y = y0 + sin(t * 9) * 6, g = mix(40, 74, eo(k / 0.2));
          if (bx < 2400) {
            const S = Array.from({ length: 15 }, (_, i) => { const u = i / 14; return [mix(maul[0] + 60, bx, clamp(mix(1 - 1.0 * (1 - smooth(z * 4)) * 1 - 0.35 * smooth(z * 4), 1, u), 0, 1)), 0, u]; }).map(([x, , u]) => { const f = clamp((x - maul[0]) / (bx - maul[0] || 1), 0, 1); return [x, mix(maul[1] - 20, y, f) - sin(f * PI) * 46 + sin(u * 9 - t * 40) * 5 * (1 - u), u]; });
            const spur = b => q => { zug(q, S.map(([x, y1, u]) => [x, y1 - b * (0.08 + 0.92 * u ** 1.2)])); weiter(q, [...S].reverse().map(([x, y1, u]) => [x, y1 + b * (0.08 + 0.92 * u ** 1.2)])); q.closePath(); };
            shape(c, spur(g * 0.98), GASK, GASK, 9); shape(c, spur(g * 0.94), "#ffb21f", null); shape(c, spur(g * 0.68), "#ffe14d", null); shape(c, spur(g * 0.36), "#fffde0", null);
            K.glow(c, bx, y, 190, "255,250,190", 0.85); fleck(c, bx, y, g + 9, g + 9, "#fffbe0"); drawBall(c, s.skin, bx, y, g, k * 9); fleck(c, bx - g * 0.35, y - g * 0.45, g * 0.28, g * 0.17, "rgba(255,255,255,.95)", -0.6);
            for (const [dx, dy, r, o] of [[62, -70, 38, 0], [92, 34, 22, 2], [-30, -96, 17, 4]]) { const q = r * (0.85 + 0.2 * sin(t * 9 + o)) * smooth((k - 0.1) / 0.1); if (q > 1) shape(c, star(bx + dx, y + dy, q, q * 0.26, 4), "#fff", INK, 3.5); }
          } }

        // ---- Gegner: schaut neugierig, stemmt sich dagegen, hebt ab, segelt mit Gänseblümchen im Haar davon
        { const an = smooth((t - 0.06) / 0.3), schreck = smooth((k + 0.005) / 0.02) * (1 - smooth((k - 0.07) / 0.03)), wind = back((k - 0.075) / 0.08) * (1 - wert(t, 1.24, 0.09)), w1 = clamp(wind, 0, 1), rutsch = 0;
          const F0 = 0.085, fd = LANDUNG - RUELPS - F0, flug1 = clamp((k - F0) / fd, 0, 1), nl = t - LANDUNG, h1 = clamp(nl / 0.1, 0, 1), h2 = clamp((nl - 0.1) / 0.06, 0, 1), land = nl > 0 ? Math.exp(-nl * 26) * Math.cos(nl * 34) + 0.5 * (h1 >= 1 ? Math.exp(-(nl - 0.1) * 34) : 0) : 0;
          const gx = mix(startX(s, 1 - s.i), 930, an) + 265 * (0.8 * eo(flug1) + 0.2 * flug1) + 34 * h1 + 10 * h2, gh = abs(sin(clamp((t - 0.06) / 0.3, 0, 1) * TAU)) * -26 - 215 * (4 * flug1 * (1 - flug1)) ** 0.8 - 40 * sin(h1 * PI) - 11 * sin(h2 * PI), hoch = clamp(-gh / 170, 0, 1) * (k > 0 ? 1 : 0);
          // Salto rückwärts: hochgerissen, in Schräglage durch die Mitte, dann überschlägt sie sich zu Ende und landet auf dem Schuh
          const salto = TAU * (0.2 * smooth(flug1 / 0.3) + 0.1 * flug1 + 0.7 * smooth((flug1 - 0.5) / 0.5)), rot = salto % TAU + 0.05 * sin(t * 26) * hoch + (nl > 0 ? 0.14 * sin(nl * 24) * Math.exp(-nl * 9) + 0.1 * smooth(nl * 8) : 0);
          c.save(); c.globalAlpha *= mix(0.42, 0.26, hoch); fleck(c, gx - 10 + 30 * hoch, 12, mix(88, 62, hoch), mix(12, 8, hoch), "#04301f"); c.restore();
          plumps(c, gx - 20, k - F0, 0.8);
          if (hoch > 0.2) { c.save(); c.globalAlpha *= smooth((hoch - 0.2) * 3); for (const [dx, dy, ln] of [[-104, -164, 46], [-92, -8, 50]]) { const p = [[gx + dx, gh + dy], [gx + dx - ln, gh + dy + ln * (flug1 < 0.5 ? 0.3 : -0.3)]]; linie(c, p, 15, GASK); linie(c, p, 7, "#fbffd8"); } c.restore(); }
          const g = 1.4 * mix(1, 1.12, hoch), zieh = 0.1 * hoch;
          at(c, gx, gh, 0, g * (1 + 0.16 * land + 0.14 * schreck - zieh * 0.3), () => { c.translate(0, -55); c.rotate(rot); c.translate(0, 55);
            const o = { dir: -1, mood: "", blink: false, look: k > 0 ? (nl > 0 ? PI * 0.5 : PI) : PI + 0.5, t }, schuh = () => drawWornShoe(c, undefined, -9 - 14 * hoch, -4 + 8 * hoch, 22, -1, colG, -0.25 * w1 + 0.7 * hoch + 0.25 * sin(t * 18) * hoch, 1);
            if (wind > 0.05) {
              const pf = cg.style === "puffs"; for (const [hx, hy, i] of pf ? [[-24, -136, 0], [46, -98, 2]] : [[-2, -98, 0], [26, -72, 2]]) at(c, hx, hy, -rot * 0.85, 1, () => straehnen(c, 0, 0, 28, w1, haar, t, i, pf)); // Haare wehen immer mit dem Wind
              if (pf) inside(c, ell(0, -55, 55 * 1.119), () => drawHead(c, s.gegner, 0, -55, 55, o)); else drawHead(c, s.gegner, 0, -55, 55, o);
            } else drawHead(c, s.gegner, 0, -55, 55, o);
            if (blaest > 0.1) inside(c, ell(0, -55, 51), () => { c.globalAlpha *= 0.8 * w1; c.beginPath(); c.arc(0, -55, 48, 2.2 - rot, 4.0 - rot); strich(c, 8, GASL); });
            const angst = Math.max(schreck, k > 0.08 && nl < 0 ? 1 : 0);
            if (angst > 0.05) for (const f of [-1, 1]) { const ex = -7.7 + f * 16.5, er = mix(12, 18, angst) * (1 + 0.12 * schreck); shape(c, ell(ex, -58, er * 0.92, er * 1.08), "#fff", INK, 4); fleck(c, ex - 5, -57, 5.4, 6.2, INK); fleck(c, ex - 7, -60, 2, 2, "#fff"); }
            if (nl > 0) for (const f of [-1, 1]) { const ex = -7.7 + f * 16.5; shape(c, ell(ex, -58, 15, 16), "#fff", INK, 4); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.72 + t * 9 * f, q = i * 0.72; c[i ? "lineTo" : "moveTo"](ex + cos(a) * q, -58 + sin(a) * q); } strich(c, 3, INK); }
            if (angst > 0.4 || nl > 0) {
              const wa = sin(t * 34) * 3; fleck(c, -6, -30, 27, 14, cg.skin || "#c98"); form(c, q => { q.moveTo(-28, -36); q.bezierCurveTo(-18, -50, 14, -48, 22, -38); q.bezierCurveTo(30, -16 + wa, 4, -6 + wa, -10, -9); q.bezierCurveTo(-26, -12, -32, -24, -28, -36); }, "#6d1626", () => { fleck(c, 2, -12 + wa, 18, 9, "#ff7d98"); c.fillStyle = "#fff"; c.fillRect(-24, -48, 44, 9); }, 4.5);
              for (const [x, y, r, d] of [[-36, -96, 17, 0], [18, -112, 14, 0.04], [42, -84, 16, 0.07], [-10, -122, 13, 0.1]]) gaense(c, x, y, r * back((k - 0.14 - d) / 0.1), x + sin(t * 6) * 0.1);
            }
            schuh();
          }, g * (1 - 0.26 * land - 0.24 * schreck + zieh * 0.5)); plumps(c, gx - 20, nl, 1.25); if (h1 >= 1) plumps(c, gx - 10, nl - 0.1, 0.7);
        }
      });
    },
  },
};
