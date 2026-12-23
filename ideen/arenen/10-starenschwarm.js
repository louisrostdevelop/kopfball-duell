// Starenschwarm: Abendhimmel über dem Stoppelfeld. Der Schwarm zieht als Wolke umher; kommt ein hoher Ball, formt er sich
// zum Fußballschuh, holt aus und tritt ihn zurück. Den Schnürsenkel bindet ein Wurm. Zwischen den Bällen übt der Schwarm andere Formen.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, box, clamp, ell, glow, inside, lin, linX, mix, poly, rng, shape, smooth, star, strich } = K;

// ---------- Ablauf ----------
const P = 6.4, SCHUSS = 0.45, FORM = 0.75, STEHT = 1.55, TRITT = 1.98, LOS = 2.16, AN = 3.25, WOLKE = 3.7, OFFEN = 4.7;
const uhr = t => ((t % P) + P) % P;
/** 0 = Wolke, 1 = Schuh */
const form = u => u < WOLKE ? smooth((u - FORM) / (STEHT - FORM)) : 1 - smooth((u - WOLKE) / (OFFEN - WOLKE));
/** Drehung um den Knöchel: ausholen, treten, nachschwingen */
const schwung = u => u < STEHT - 0.3 ? 0 : u < TRITT - 0.13 ? -0.5 * smooth((u - STEHT + 0.3) / 0.45) : u < TRITT ? mix(-0.5, 0, ((u - TRITT + 0.13) / 0.13) ** 2) : u < LOS ? 0 : 0.13 * Math.sin((u - LOS) * 9) * Math.exp(-(u - LOS) * 3);
const SX = 1204, SY = 52, SC = 1, NEIG = 0.2, KN = [225, -120];
const qu = (a, k, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * k[0] + u * u * b[0], v * v * a[1] + 2 * v * u * k[1] + u * u * b[1]]; };
function ort([x, y], a) { // Schuh-Koordinaten in die Welt, a = Schwung
  const s = Math.sin(a), c = Math.cos(a), dx = x - KN[0], dy = y - KN[1], X = KN[0] + dx * c - dy * s, Y = KN[1] + dx * s + dy * c, S = Math.sin(NEIG) * SC, C = Math.cos(NEIG) * SC;
  return [SX + X * C - Y * S, SY + X * S + Y * C];
}
const SPITZE = (() => { const [x, y] = ort([-318, 46], 0); return [x - 25, y - 4]; })(), FUSS = [548, 566], AUF = [640, 90], BOG = [500, -70], TOR = [40, 560];

// ---------- Schuhform ----------
const kurve = (p, ...q) => { const r = [p]; let a = p; for (const [x1, y1, x2, y2, x, y] of q) { const n = Math.max(3, Math.round(Math.hypot(x - a[0], y - a[1]) / 9)); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v ** 3 * a[0] + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u ** 3 * x, v ** 3 * a[1] + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u ** 3 * y]); } a = [x, y]; } return r; };
const OBEN = kurve([-318, 50], [-330, -14, -290, -62, -226, -62], [-176, -62, -160, -44, -132, -46], [-90, -56, -40, -100, 24, -112], [66, -122, 72, -158, 108, -166], [150, -180, 244, -184, 276, -164], [300, -148, 292, -104, 306, -50], [322, 10, 336, 70, 288, 84], [200, 92, 110, 62, 40, 70], [-60, 80, -200, 104, -290, 92], [-314, 88, -316, 70, -318, 50]);
// Nähte: Reihen heller Vögel an Kappe und Ferse
const NAHT = [kurve([-206, -52], [-150, -20, -148, 40, -176, 84]), kurve([216, -92], [190, -40, 200, 30, 226, 74])];
const EINSTIEG = { x: 194, y: -141, a: 86, b: 23 };
// Sohle mit Kerbe: hier fehlt der vierte Stollen, der Zapfen des getragenen Stollens passt genau hinein
const KERBE = 164, SOHLE = [...kurve([-306, 106], [-200, 120, -60, 96, 40, 86], [110, 78, 200, 106, 304, 96], [314, 112, 308, 130, 296, 134], [262, 138, 226, 136, KERBE + 25, 131]), [KERBE + 18, 107], [KERBE - 18, 104], ...kurve([KERBE - 25, 126], [120, 120, 80, 114, 40, 120], [-60, 130, -200, 154, -290, 140], [-304, 134, -308, 118, -306, 106])];
const stolle = (x, y, w, h) => [[x - w, y], [x + w, y], [x + w * 0.62, y + h], [x - w * 0.62, y + h]];
const STOLLEN = [stolle(-246, 144, 21, 38), stolle(-158, 143, 21, 38), stolle(-70, 133, 21, 38), stolle(KERBE, 128, 21, 38), stolle(262, 136, 21, 38)];
const drin = (pts, x, y) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [e, f] = pts[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) d = !d; } return d; };
// Schwarmschleife: Mittellinie in der Welt mit halber Breite
const SCHLEIFE = [[1556, 122, 4], [1606, 118, 8], [1668, 84, 14], [1712, 14, 20], [1708, -70, 24], [1662, -140, 23], [1590, -178, 19], [1506, -186, 14], [1430, -172, 9]];
const band = u => { const n = SCHLEIFE.length - 1, k = clamp(u, 0, 0.9999) * n, i = Math.floor(k), f = k - i, g = j => SCHLEIFE[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };

// Übungsformen zwischen den Bällen: [Linie, halbe Breite, Anteil]
const FIGUR = [
  [[kurve([-84, -80], [-90, -200, 110, -200, 92, -84], [84, -30, 0, -36, 0, 56]), 20, 0.88], [[[-12, 124], [12, 124]], 24, 1]], // Fragezeichen
  [[[[-250, 96], [70, -34]], 11, 0.45], [[[96, -46], [176, -78]], 52, 1]], // Kochlöffel
  [[[[60, -170], [56, 60]], 54, 0.66], [[[40, 92], [-120, 100]], 36, 1]], // Gummistiefel
];
const figurOrt = (nr, v) => { let ab = 0; for (const [l, b, bis] of FIGUR[nr]) { if (v.q > bis) { ab = bis; continue; } const k = (v.q - ab) / (bis - ab) * (l.length - 1), i = Math.min(Math.floor(k), l.length - 2), f = k - i; return [1190 + mix(l[i][0], l[i + 1][0], f) + v.k * b, -14 + mix(l[i][1], l[i + 1][1], f) + v.k2 * b]; } return [1190, 0]; };

// ---------- Vögel des Schwarms ----------
let SCHAR = null, KERN = null;
/** Abstand zur Lichtkante oben links */
const LICHT = OBEN.filter((p, i) => { const q = OBEN[(i + 1) % OBEN.length]; return (q[1] - p[1]) * -0.55 + (q[0] - p[0]) * 0.83 > 0.3 * Math.hypot(q[0] - p[0], q[1] - p[1]) && p[0] < -20; });
const naheLicht = (x, y) => Math.min(...LICHT.map(p => Math.hypot(p[0] - x, p[1] - y)));
const naheRand = (x, y) => Math.min(...OBEN.map(p => Math.hypot(p[0] - x, p[1] - y)));
const welle = (x, y) => Math.sin(x * 0.021 + y * 0.012 + Math.sin(y * 0.026 + x * 0.006) * 1.7);
/** Dunkler Kern: kleiner als der Schuh, zur Ferse hin lockerer, mit Himmelslöchern */
function kern() {
  if (KERN) return KERN; const r = rng(12), n = OBEN.length;
  const rand = OBEN.map((p, i) => { const a = OBEN[(i + n - 1) % n], b = OBEN[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = smooth((p[0] - 60) / 230), d = 4 + 2 * f + r(0, 4); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
  const loch = []; for (let i = 0; i < 900 && loch.length < 16; i++) { const x = r(-300, 300), y = r(-175, 88); if (!drin(rand, x, y)) continue; const e = naheRand(x, y); if (e > 24 || y < 0) continue; const f = smooth((x - 40) / 230); if (r() > 0.015 + 0.42 * f * (0.45 + 0.55 * (welle(x, y) > 0)) + 0.5 * smooth((44 - e) / 30) || loch.some(o => Math.hypot(o.x - x, o.y - y) < 21)) continue; const g = r(5, 8) + f * 3, w = r(0, TAU); loch.push({ x, y, p: [0, 1, 2, 3, 4, 5].map(k => [x + Math.cos(w + k * 1.047) * g * r(0.6, 1.5), y + Math.sin(w + k * 1.047) * g * r(0.45, 1)]) }); }
  return KERN = { rand, loch };
}
function schar() {
  if (SCHAR) return SCHAR; const r = rng(77), v = []; const gauss = () => (r() + r() + r() - 1.5) / 1.5;
  const neu = (x, y, d, g, ton, art) => { const a = r(0, TAU), q = Math.sqrt(r()); v.push({ x, y, d, g, ton, art, wx: Math.cos(a) * q * 330 + gauss() * 90, wy: Math.sin(a) * q * 88 + gauss() * 46 + Math.sin(Math.cos(a) * q * 2.6) * 46, z: r(0, 0.42), ph: r(0, TAU), k: r(-1, 1), k2: r(-1, 1), q: r() }); };
  const kante = (pts, ab, g) => { let rest = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (let s = rest; s < l; s += ab) { const x = p[0] + (q[0] - p[0]) * s / l + r(-2, 2), y = p[1] + (q[1] - p[1]) * s / l + r(-2, 2); neu(x, y, a + Math.PI + r(-0.45, 0.45), g * r(0.8, 1.35), 0, 0); } rest = (rest - l) % ab; if (rest < 0) rest += ab; }); };
  kante(OBEN, 6.5, 10); kante(SOHLE.filter(p => Math.abs(p[0] - KERBE) > 34 || p[1] < 100), 10, 8); STOLLEN.forEach((s, i) => i !== 3 && kante(s, 10, 8));
  // Innen: Wellen aus dichten kleinen und lockeren größeren Vögeln, alle folgen einer Strömung
  for (let i = 0, da = []; i < 9000; i++) { const x = r(-316, 312), y = r(-186, 94); if (!drin(OBEN, x, y)) continue; const w = welle(x, y), f = smooth((x - 60) / 240), g = naheLicht(x, y) < 31 ? r(8.5, 12) : r(7, 10), ab = g * 1.5; if (da.some(o => Math.abs(o[0] - x) < ab && Math.hypot(o[0] - x, o[1] - y) < ab)) continue; da.push([x, y]);
    const l = naheLicht(x, y) + r(-7, 7), u = (y + 150 - x * 0.1) / 240 + r(-0.12, 0.12), rauf = w > 0.55 && r() < 0.4, ton = l < 9 ? 0 : l < 33 ? [5, 4, 4, 2, 1, 1][Math.floor(r() * 6)] : l < 50 ? 3 : l < 84 ? 2 : u > 0.8 ? 0 : rauf ? 2 : w > -0.2 ? 1 : 0; neu(x, y, Math.PI - 0.1 + Math.cos(x * 0.021 + y * 0.012) * 0.75 + r(-0.25, 0.25), g, ton, 0); }
  for (const [n, z] of [[NAHT[0], 3], [NAHT[1], 2]]) for (let i = 1; i < n.length - 1; i += 2) { const a = Math.atan2(n[i + 1][1] - n[i][1], n[i + 1][0] - n[i][0]); neu(n[i][0], n[i][1], a + Math.PI, 9.5, z, 0); }
  // Ausreißer rund um die Kante, nach hinten mehr
  for (let i = 0; i < 60; i++) { const p = OBEN[Math.floor(r(0, OBEN.length))], f = clamp((p[0] + 330) / 640, 0.12, 1), a = Math.atan2(p[1] + 20, p[0]) + r(-0.5, 0.5), q = 10 + -Math.log(1 - r() * 0.95) * 15 * f; if (p[0] > 40 && p[1] < 60) neu(p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q, r(2.4, 3.6), r(6, 12), 0, 0); }
  for (let i = 0; i < 250; i++) { const u = i / 250 + r(-0.01, 0.01), [x, y, b] = band(u), [x2, y2] = band(u + 0.01), a = Math.atan2(y2 - y, x2 - x), q = gauss() * b * (1.3 + u * 0.7), tw = Math.sin(u * 17); neu(x - Math.sin(a) * q, y + Math.cos(a) * q, a + Math.PI + r(-0.4, 0.4), r(7, 13) * (0.72 + 0.28 * Math.sin(u * 3.1)), tw * q > 8 && u < 0.85 ? (tw * q > 22 ? 3 : 2) : 0, 1); }
  // drei große Vögel, die noch dazustoßen: [x, y, Richtung, Größe, Ton]
  for (const [x, y, d, g, ton] of GROSS) { neu(x, y, d, g, ton, 2); }
  return SCHAR = v;
}
const GROSS = [[372, -120, 3.6, 23, 0], [372, 128, 2.7, 22, 0], [404, 40, 3, 24, 0]];
const TON = ["#260e36", "#46204f", "#743765", "#a85670", "#f08f62", "#ffcf94"];
/** Vogel-Keil: Schnabel in Richtung d, Flügel mit Schlag f */
function keil(c, x, y, d, g, f) {
  const C = Math.cos(d) * g, S = Math.sin(d) * g, p = (a, b, n) => c[n ? "lineTo" : "moveTo"](x + a * C - b * S, y + a * S + b * C);
  p(1.05, 0, 0); p(0.25, 0.22, 1); p(-0.35, f, 1); p(-0.3, 0.2, 1); p(-1.05, 0.26, 1); p(-0.82, 0, 1); p(-1.05, -0.26, 1); p(-0.3, -0.2, 1); p(-0.35, -f, 1); p(0.25, -0.22, 1); c.closePath();
}
/** Großer Vogel von oben: geschwungene Flügel, Schnabel, Schwanz */
function grossvogel(c, x, y, d, g, f, ton) {
  at(c, x, y, d, g, () => {
    const fl = q => k => { k.moveTo(0.42, q * 0.1); k.bezierCurveTo(0.4, q * 0.6 * f, 0.12, q * 1.1 * f, -0.5, q * 1.5 * f); k.bezierCurveTo(-0.32, q * 0.95 * f, -0.4, q * 0.6 * f, -0.34, q * 0.1); k.closePath(); };
    const leib = k => { k.moveTo(0.86, 0); k.bezierCurveTo(0.66, 0.3, 0.1, 0.32, -0.5, 0.12); k.lineTo(-1.1, 0.28); k.lineTo(-0.96, 0); k.lineTo(-1.1, -0.28); k.lineTo(-0.5, -0.12); k.bezierCurveTo(0.1, -0.32, 0.66, -0.3, 0.86, 0); k.closePath(); };
    const rand = ton ? TON[0] : null, w = 0.2;
    shape(c, poly([[0.72, 0.13], [1.24, 0], [0.72, -0.13]]), ton ? "#ffc23d" : TON[0], rand, w * 0.7); shape(c, fl(1), TON[ton], rand, w); shape(c, fl(-1), TON[Math.min(ton + (ton ? 1 : 0), 5)], rand, w); shape(c, leib, TON[ton], rand, w);
  });
}
const wolkeX = t => 1080 + 300 * Math.sin(t * TAU / P - 1.1), wolkeY = t => -10 + 34 * Math.sin(t * TAU / P * 2);
const fuell = (c, pts, a, col) => { c.beginPath(); pts.forEach((p, i) => { const q = ort(p, a); i ? c.lineTo(...q) : c.moveTo(...q); }); c.closePath(); c.fillStyle = col; c.fill(); };
function schwarm(c, t) {
  const u = uhr(t), f = form(u), a = schwung(u), wx = wolkeX(t), wy = wolkeY(t), pf = TON.map(() => new Path2D()), gr = [];
  const fest = smooth((f - 0.8) / 0.2), weich = 1 - smooth(f / 0.6), platz = u < TRITT ? 0 : smooth((u - TRITT) / 0.35) * (1 - smooth((u - 2.75) / 0.8));
  const runde = Math.floor(t / P) - (u < 2 ? 1 : 0), nr = ((runde % 3) + 3) % 3, fig = u > 2 ? smooth((u - 4.6) / 0.6) : 1 - smooth((u - 0.35) / 0.5);
  if (weich > 0) for (const [dx, dy, r, y] of [[-150, 20, 210, 0.42], [120, -20, 230, 0.4], [0, 10, 260, 0.36]]) glow(c, wx + dx, wy + dy, r, "42,16,56", 0.5 * weich * (1 - fig), y);
  if (fest > 0) {
    c.save(); c.globalAlpha *= fest;
    const K0 = kern(), o = ort([-120, -110], a), e = ort([-60, 110], a), gv = c.createLinearGradient(...o, ...e); for (const [k, q] of [[0, "#a04e66"], [0.3, "#5c2a5a"], [0.75, "#2e123f"], [1, "#1f0a2e"]]) gv.addColorStop(k, q);
    c.beginPath(); for (const pts of [K0.rand, ...K0.loch.map(q => q.p)]) { pts.forEach((p, i) => { const q = ort(p, a); i ? c.lineTo(...q) : c.moveTo(...q); }); c.closePath(); } c.fillStyle = gv; c.fill("evenodd");
    // warme Lichtkante oben links, die Vögel zerlegen sie
    c.beginPath(); LICHT.forEach((p, i) => { const v = LICHT[i - 1], n = LICHT[Math.min(i + 1, LICHT.length - 1)], w = v || p, l = Math.hypot(n[0] - w[0], n[1] - w[1]) || 1, q = ort([p[0] - (n[1] - w[1]) / l * 17, p[1] + (n[0] - w[0]) / l * 17], a); v && Math.hypot(p[0] - v[0], p[1] - v[1]) < 40 ? c.lineTo(...q) : c.moveTo(...q); }); strich(c, 19, "#e27a58");
    fuell(c, SOHLE, a, "#1f0a2e"); STOLLEN.forEach((s, i) => i !== 3 && fuell(c, s, a, "#1f0a2e")); c.restore();
  }
  for (const v of schar()) {
    const k = smooth(clamp((f * 1.42 - v.z) / 1, 0, 1)), tail = v.art === 1, sw = tail ? 5 : 1.6;
    let [zx, zy] = tail ? [v.x, v.y] : ort([v.x, v.y], a); const Z = tail ? 0 : a + NEIG;
    // Treffer: Vögel an der Spitze platzen auseinander und taumeln
    if (platz && v.x < -215 && !tail) { const n = platz * smooth((-215 - v.x) / 90), w = v.ph + t * 5; zx += (Math.cos(w) * 40 - 26) * n; zy += (Math.sin(w) * 46 + v.k * 30) * n; }
    const dr = t * 0.55 + v.ph * 0.02, ox = v.wx * Math.cos(Math.sin(dr) * 0.35) + v.wy * 0.5 * Math.sin(dr), oy = v.wy * Math.cos(dr * 0.7) - v.wx * 0.16 * Math.sin(dr * 1.3);
    let X = wx + ox, Y = wy + oy; if (fig > 0) { const [fx, fy] = figurOrt(nr, v), fk = smooth(clamp(fig * 1.4 - v.z, 0, 1)); X = mix(X, fx, fk); Y = mix(Y, fy, fk); }
    const bg = Math.sin(k * Math.PI) * 80 * v.k, x = mix(X, zx, k) + Math.sin(t * 5 + v.ph) * sw + bg * 0.4, y = mix(Y, zy, k) + Math.cos(t * 4.3 + v.ph) * sw + bg, d = mix(Math.PI + Math.sin(dr * 3 + v.wx * 0.01) * 0.6, v.d + Z, k), fl = 0.55 + 0.5 * Math.abs(Math.sin(t * 9 + v.ph)), ton = k > 0.8 ? v.ton : 0;
    if (v.art === 2) gr.push([x, y, d, v.g, 0.7 + fl * 0.3, ton]); else keil(pf[ton], x, y, d, v.g, fl);
  }
  pf.forEach((p, i) => { c.fillStyle = TON[i]; c.fill(p); }); for (const g of gr) grossvogel(c, ...g);
  if (fest > 0) { // Einstieg: dunkle Ellipse mit hellem Rand
    const e = EINSTIEG, [x, y] = ort([e.x, e.y], a); c.save(); c.globalAlpha *= fest;
    at(c, x, y, a + NEIG + 0.02, SC, () => {
      shape(c, ell(0, 0, e.a + 8, e.b + 8), "#ffcf94", TON[0], 6); shape(c, ell(0, -1, e.a - 3, e.b - 3), "#1a0827", null);
      inside(c, ell(0, -1, e.a - 3, e.b - 3), () => { c.fillStyle = "#5c2a5a"; c.beginPath(); c.ellipse(0, -e.b - 1, e.a, e.b * 0.95, 0, 0, TAU); c.fill(); });
      c.beginPath(); c.ellipse(0, 0, e.a + 3, e.b + 3, 0, 0.35, 2.5); strich(c, 5, "#fff3d0");
    }); c.restore();
  }
  return { u, f, a, fest };
}

// ---------- Ein Star aus der Nähe ----------
/** o: blick [x,y], fl (null = sitzt, sonst Flügelschlag), mund, zu (Augen zu), kopfüber macht der Aufrufer */
function vogel(c, x, y, s, dir, rot, o = {}) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s * dir, s); c.lineJoin = c.lineCap = "round"; const lw = 5;
  if (o.rand) { const fl = o.fl, p = new Path2D(); p.moveTo(26, -34); p.bezierCurveTo(48, -30, 46, 2, 34, 12); p.bezierCurveTo(20, 30, -14, 30, -28, 8); p.lineTo(-50, 22); p.lineTo(-54, 8); p.lineTo(-20, -2); p.lineTo(-38, -52 * fl); p.lineTo(-6, -30 * fl - 8); p.lineTo(-16, -62 * fl); p.quadraticCurveTo(6, -42 * fl - 8, 12, -26); p.closePath(); p.moveTo(42, -22); p.lineTo(66, -20); p.lineTo(42, -8); p.closePath(); c.lineWidth = 17; c.strokeStyle = "#fff3d0"; c.stroke(p); }
  const FED = o.col || "#4b2358", HELL = "#7d4580", fl = o.fl;
  if (fl == null) for (const q of [-7, 7]) { c.beginPath(); c.moveTo(q, 20); c.lineTo(q, 33); strich(c, 9, INK); strich(c, 4, "#ffb347"); }
  if (fl != null) shape(c, f => { f.moveTo(2, -8); f.quadraticCurveTo(-6, -34 * fl - 12, -38, -52 * fl); f.quadraticCurveTo(-34, -14 * fl, -18, 4); f.closePath(); }, "#38184a", INK, lw);
  shape(c, f => { f.moveTo(-20, -2); f.lineTo(-54, 8); f.lineTo(-50, 22); f.lineTo(-16, 16); f.closePath(); }, "#38184a", INK, lw);
  const leib = f => { f.moveTo(26, -34); f.bezierCurveTo(48, -30, 46, 2, 34, 12); f.bezierCurveTo(20, 30, -14, 30, -28, 8); f.bezierCurveTo(-24, -10, -10, -14, -2, -22); f.bezierCurveTo(4, -34, 14, -38, 26, -34); f.closePath(); };
  shape(c, leib, FED, null); inside(c, leib, () => { c.fillStyle = HELL; c.beginPath(); c.ellipse(16, -34, 30, 16, 0.2, 0, TAU); c.fill(); c.fillStyle = "#ffcf9d"; for (const [a, b] of [[24, 2], [14, 12], [30, 10], [4, 20], [20, 20], [8, 2]]) { c.beginPath(); c.ellipse(a, b, 2.6, 3.6, 0.4, 0, TAU); c.fill(); } }); shape(c, leib, null, INK, lw);
  if (fl == null) shape(c, f => { f.moveTo(6, -8); f.quadraticCurveTo(-14, -14, -36, 12); f.quadraticCurveTo(-8, 18, 6, -8); f.closePath(); }, "#38184a", INK, 4);
  else shape(c, f => { f.moveTo(12, -6); f.quadraticCurveTo(6, -42 * fl - 8, -16, -62 * fl); f.quadraticCurveTo(-26, -18 * fl, -10, 6); f.closePath(); }, HELL, INK, lw);
  if (o.mund) { shape(c, poly([[42, -22], [66, -30], [45, -14]]), "#ffc23d", INK, 4); shape(c, poly([[43, -13], [60, -2], [38, -6]]), "#f29a2e", INK, 4); } else shape(c, poly([[42, -24], [68, -13], [41, -8]]), "#ffc23d", INK, 4);
  if (o.zu) { c.beginPath(); c.arc(28, -19, 7, 0.2, Math.PI - 0.2); strich(c, 4, "#ffe9d0"); }
  else { const [bx, by] = o.blick || [0.3, 0]; shape(c, ell(27, -20, 11, 12), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(27 + bx * 5, -20 + by * 6, 5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(29 + bx * 5, -22 + by * 6, 1.8, 0, TAU); c.fill(); }
  o.extra?.(c); c.restore();
}

// ---------- Wurm als Schnürsenkel ----------
const wurmzug = (c, path) => { c.beginPath(); path(c); strich(c, 25, INK); strich(c, 15, "#ff7f9f"); c.save(); c.translate(-1.5, -3); c.beginPath(); path(c); strich(c, 4, "#ffc0cb"); c.restore(); c.setLineDash([3, 13]); c.beginPath(); path(c); strich(c, 13, "rgba(170,40,90,.5)"); c.setLineDash([]); };
const WD = -0.16, WS = 0.86, KNOTEN = [-48, -126];
/** Ein Wurm, ein Zug: Kopf vorn, im Zickzack durch die Ösen, Schleife, Schwanz im Schnabel. zug = Schwanzende in der Welt */
function wurm(c, t, a, zug) {
  const wo = (x, y) => ort([x, y], a); c.save(); c.lineJoin = c.lineCap = "round";
  const oes = [[-78, 26], [-134, -8], [-42, -8], [-100, -38], [-10, -40], [-66, -70]].map(p => wo(...p)), [x, y] = wo(...KNOTEN), kopf = wo(-136, 44);
  for (const [X, Y] of oes) { shape(c, ell(X, Y, 19), "#ffe3ad", INK, 5); }
  // Schwanz zum Star
  wurmzug(c, k => { k.moveTo(x, y); k.bezierCurveTo(x - 40, y + 34, zug[0] + 50, zug[1] + 26, ...zug); });
  wurmzug(c, k => { k.moveTo(...kopf); k.quadraticCurveTo(kopf[0] + 40, kopf[1] + 12, ...oes[0]); for (let i = 1; i < 6; i++) k.lineTo(...oes[i]); k.quadraticCurveTo(oes[5][0] + 16, oes[5][1] - 40, x, y); });
  // vordere Hälfte jeder Öse liegt über dem Wurm
  oes.forEach(([X, Y], i) => { const w = i % 2 ? 0.55 : 0.55 + Math.PI; c.beginPath(); c.arc(X, Y, 16, w + Math.PI - 0.75, w + Math.PI + 0.75); strich(c, 14, INK); strich(c, 6.5, "#ffe3ad"); });
  at(c, x, y, WD + Math.sin(t * 3) * 0.03, WS, () => {
    wurmzug(c, k => { k.moveTo(0, 0); k.bezierCurveTo(-30, -66, -112, -60, -98, -10); k.bezierCurveTo(-86, 22, -34, 16, 0, 0); });
    wurmzug(c, k => { k.moveTo(0, 0); k.bezierCurveTo(28, -70, 116, -62, 102, -10); k.bezierCurveTo(92, 20, 36, 16, 0, 0); });
    shape(c, ell(0, 0, 17, 15), "#ff7f9f", INK, 5); c.fillStyle = "#ffc0cb"; c.beginPath(); c.ellipse(-4, -5, 6, 3.5, -0.4, 0, TAU); c.fill();
  });
  // Kopf: schaut dem Ball nach
  at(c, kopf[0] - 6, kopf[1] - 2 + Math.sin(t * 9) * 1.5, 0.1, 1.12, () => { shape(c, ell(0, 0, 23, 20), "#ff7f9f", INK, 5); c.fillStyle = "#ffc0cb"; c.beginPath(); c.ellipse(2, -12, 12, 4, 0, 0, TAU); c.fill(); for (const q of [-13, 4]) { shape(c, ell(q, -5, 7.5, 9), "#fff", INK, 3); c.fillStyle = INK; c.beginPath(); c.arc(q - 2.5, -6, 3.8, 0, TAU); c.fill(); } c.beginPath(); c.arc(-5, 6, 7, 0.1, Math.PI - 0.1); c.closePath(); c.fillStyle = "#7a1c3c"; c.fill(); strich(c, 3, INK); });
  c.restore();
}

// ---------- Kulisse ----------
const HORI = [1112, 74, 338];
function himmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#7b3a80"], [0.24, "#b9527f"], [0.48, "#ec7c70"], [0.72, "#ffab72"], [1, "#ffdb9c"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  const [x, y, r] = HORI; glow(b, x, y, 940, "255,214,140", 0.75);
  b.fillStyle = lin(b, y - r, y + r * 0.5, [[0, "#fff6cf"], [1, "#ffd267"]]); b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); b.lineWidth = 10; b.strokeStyle = "rgba(255,250,220,.55)"; b.stroke();
  b.fillStyle = "rgba(255,160,90,.55)"; for (const [d, h] of [[150, 5], [178, 8], [208, 11], [240, 14]]) { const w = Math.sqrt(r * r - d * d); b.fillRect(x - w, y + d, w * 2, h); };
  // Wolkenbänke: unten vom Licht getroffen
  const bank = (x, y, w, h, c1, c2) => { const p = k => { k.moveTo(x - w, y); k.bezierCurveTo(x - w * 0.8, y - h, x - w * 0.55, y - h * 0.7, x - w * 0.4, y - h * 1.1); k.bezierCurveTo(x - w * 0.2, y - h * 2, x + w * 0.15, y - h * 1.9, x + w * 0.3, y - h * 1.1); k.bezierCurveTo(x + w * 0.5, y - h * 1.4, x + w * 0.75, y - h * 0.9, x + w, y); k.quadraticCurveTo(x, y + h * 0.45, x - w, y); k.closePath(); }; b.fillStyle = c2; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.translate(0, -h * 0.34); b.fillStyle = c1; b.beginPath(); p(b); b.fill(); }); };
  bank(330, -196, 260, 22, "#93457f", "#e0708a"); bank(60, -40, 230, 24, "#c25c80", "#ff9d88"); bank(500, 40, 200, 18, "#e07a7c", "#ffc08f"); bank(1720, 60, 200, 20, "#e98075", "#ffc890"); bank(300, 190, 260, 16, "#f29a7a", "#ffd79c");
}
function ferne(b, R) {
  const huegel = (y, h, ph, col) => { b.beginPath(); b.moveTo(R.x0, FT + 4); for (let x = R.x0; x <= R.x1 + 20; x += 20) b.lineTo(x, y - Math.sin(x * 0.0031 + ph) * h - Math.sin(x * 0.0083 + ph * 2) * h * 0.35); b.lineTo(R.x1 + 20, FT + 4); b.fillStyle = col; b.fill(); };
  huegel(276, 22, 0.6, "#f2a283");
  // Dorf im Dunst mit Kirchturm
  const D = "#c9706f", D2 = "#e08a78"; const haus = (x, w, h) => { b.fillStyle = D2; b.fillRect(x, FT - 34 - h, w, h + 34); b.fillStyle = D; poly([[x - 6, FT - 34 - h], [x + w / 2, FT - 62 - h], [x + w + 6, FT - 34 - h]])(b.beginPath() || b); b.fill(); b.fillStyle = "#ffe08c"; b.fillRect(x + w / 2 - 4, FT - 24 - h, 8, 10); };
  haus(664, 50, 4); haus(776, 48, 8); haus(836, 56, 14); haus(560, 54, 10);
  b.fillStyle = D2; b.fillRect(724, 226, 40, 104); b.fillStyle = D; b.fillRect(746, 226, 18, 104); b.beginPath(); poly([[716, 228], [744, 150], [772, 228]])(b); b.fill(); b.fillRect(742, 130, 4, 24); b.fillRect(736, 136, 16, 4); shape(b, ell(742, 246, 9), "#ffe9b0", D, 3);
  huegel(318, 14, 2.4, "#a8566a");
  // Baumreihe
  const r = rng(5), baum = (x, h, q) => { b.fillStyle = "#6b2f57"; b.fillRect(x - 4, FT - h * 0.5, 8, h * 0.5 + 6); b.fillStyle = "#6b2f57"; b.beginPath(); b.ellipse(x, FT - h * 0.66, q, h * 0.44, 0, 0, TAU); b.fill(); b.fillStyle = "#94476a"; b.beginPath(); b.ellipse(x + (x < HORI[0] ? q * 0.22 : -q * 0.22), FT - h * 0.74, q * 0.62, h * 0.3, 0, 0, TAU); b.fill(); };
  for (let x = R.x0 - 10; x < 330; x += r(34, 52)) baum(x, r(64, 118), r(20, 32)); for (let x = 1590; x < R.x1 + 30; x += r(34, 52)) baum(x, r(60, 110), r(20, 32));
  b.fillStyle = "#6b2f57"; for (let x = R.x0; x < R.x1; x += 26) { b.beginPath(); b.ellipse(x, FT + 2, 26, r(7, 15), 0, 0, TAU); b.fill(); }
}
function acker(b, R) {
  b.fillStyle = lin(b, FT, R.y1, [[0, "#f0a860"], [0.22, "#f7c777"], [0.55, "#fbdc95"], [1, "#f0c47c"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  const VY = FT - 330 * 0.9, r = rng(31), q = (x, y) => M + (x - M) * (y - VY) / (G - VY);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Drillreihen mit Stoppeln: Reihen laufen auf den Horizont zu
  for (let i = -15; i < 15; i += 2) { const x = M + i * 114 - 57; b.fillStyle = "rgba(255,240,186,.5)"; b.beginPath(); poly([[q(x, FT), FT], [q(x + 114, FT), FT], [q(x + 114, R.y1), R.y1], [q(x, R.y1), R.y1]])(b); b.fill(); }
  for (let y = FT + 13; y < R.y1 + 24;) { const k = (y - VY) / (G - VY), hell = [], dunkel = [], fuss = [];
    for (let i = -30; i <= 30; i++) { const x = q(M + i * 57, y) + r(-2, 2); if (x < R.x0 - 20 || x > R.x1 + 20 || r() < 0.12) continue; const h = 15 * k * r(0.8, 1.15); fuss.push([x, y, k]); for (const [d, z, l] of [[-5, -5, 0.8], [0, -1, 1], [5, 5, 0.75]]) (z > 0 ? dunkel : hell).push([x + d * k, y, x + (d + z) * k, y - h * l]); }
    b.beginPath(); for (const [x, Y, K2] of fuss) { b.moveTo(x + 9 * K2 - 26 * K2, Y + 4 * K2); b.lineTo(x + 7 * K2, Y); } strich(b, 5 * k, "rgba(205,128,84,.3)");
    for (const [l, col] of [[dunkel, "#d6924e"], [hell, "#e9b061"]]) { b.beginPath(); for (const [x, y1, x2, y2] of l) { b.moveTo(x, y1); b.lineTo(x2, y2); } strich(b, 4.2 * k, col); }
    b.beginPath(); for (const [x, y1, x2, y2] of hell) { b.moveTo(mix(x, x2, 0.6), mix(y1, y2, 0.6)); b.lineTo(x2, y2); } strich(b, 3 * k, "#fff3c4"); y += 27 * k * k + 3; }
  // Mählinien: breite helle Schwaden mit dunklem Rand
  b.translate(0, 5); K.fieldLines(b, "rgba(178,98,60,.5)", R); b.translate(0, -5); for (const d of [0, 1.7, 3.2]) { b.translate(0, d); K.fieldLines(b, "#fffbe2", R); b.translate(0, -d); } K.front(b, R, "", "#6b2a4e", "", true);
  glow(b, HORI[0], FT + 10, 620, "255,236,160", 0.6, 0.42);
  b.fillStyle = linX(b, R.x0, R.x1, [[0, "rgba(120,40,90,.22)"], [0.35, "rgba(120,40,90,0)"], [1, "rgba(120,40,90,.06)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.restore();
}
function ballen(b, x, y, r, seite) {
  b.fillStyle = "rgba(110,40,80,.34)"; poly([[x - r * 0.9, y - 4], [x + r * 1.1, y - 4], [x + r * 0.7 + seite * r * 1.5, y + r * 0.75], [x - r * 1.1 + seite * r * 1.5, y + r * 0.75]])(b.beginPath() || b); b.fill();
  const w = r * 0.95; shape(b, k => { k.moveTo(x, y - 2 * r); k.lineTo(x + w, y - 2 * r + 6); k.bezierCurveTo(x + w + r * 0.95, y - 1.9 * r, x + w + r * 0.95, y - 4, x + w, y - 3); k.lineTo(x, y); k.closePath(); }, lin(b, y - 2 * r, y, [[0, "#f6b657"], [0.5, "#dd8b45"], [1, "#a85448"]]), INK, 5);
  for (const q of [0.45, 0.85, 1.2]) { b.beginPath(); b.ellipse(x + w * q, y - r, r * 0.8, r * 0.96, 0, -1.4, 1.4); strich(b, 2.5, "rgba(120,50,50,.45)"); }
  shape(b, ell(x, y - r, r * 0.93, r), "#ffd585", INK, 5); b.beginPath(); for (let i = 0; i < 90; i++) { const a = i * 0.21, q = r * 0.84 * i / 90; b.lineTo(x + Math.cos(a) * q * 0.93, y - r + Math.sin(a) * q); } strich(b, 3, "#cd8443");
}
function mast(b, x, yo) {
  shape(b, box(x - 9, yo, 18, FT - yo + 14, 4), linX(b, x - 9, x + 9, [[0, "#6a3350"], [0.55, "#8d4a58"], [1, "#d07a5e"]]), INK, 5); shape(b, box(x - 52, yo + 24, 104, 13, 4), "#8d4a58", INK, 5);
  for (const q of [-42, 42]) shape(b, box(x + q - 7, yo + 8, 14, 17, 5), "#ffe9d0", INK, 4);
}
// Stromleitung der Ersatzbank: Durchhang zwischen Bildrand und Mast
const LX = 166, MY = -138, seil = x => { const u = (x + 80) / (LX - 42 + 80); return MY + 30 + 60 * u * (1 - u) - 14 * u; };

const STX = 1330, STY = 262;
const BANK = [[10, 1], [76, 1.04], [LX - 2, 1.24]];
function bank(c, t, u) {
  c.beginPath(); for (let x = -80; x <= LX - 42; x += 14) c.lineTo(x, seil(x)); strich(c, 7, INK); 
  const jub = (u > TRITT && u < WOLKE) || (u > 4.5 && u < 5.1), h = i => jub ? Math.abs(Math.sin((u - TRITT) * 8 + i)) * 9 : Math.sin(t * 2 + i * 2) * 1.2;
  BANK.forEach(([x, s], i) => {
    const y = (i === 2 ? MY - 2 : seil(x)) - 33 * s, bl = [0.8, 0.4];
    if (i === 1) return vogel(c, x, seil(x) + 33 * s, s, 1, Math.PI + Math.sin(t * 1.7) * 0.08, { blick: [-0.6, 0.5], mund: true });
    if (i === 2) return vogel(c, x, y - h(i), s, 1, 0, { blick: bl, extra: k => { // Trainer mit Pfeife und Kappe
      shape(k, f => { f.moveTo(6, -33); f.bezierCurveTo(8, -56, 42, -56, 42, -32); f.closePath(); }, "#ff6b4a", INK, 4); shape(k, box(34, -37, 24, 8, 4), "#ff6b4a", INK, 4);
      shape(k, ell(72, -8, 11, 10), "#ffe9d0", INK, 4); shape(k, box(62, -18, 14, 9, 2), "#ffe9d0", INK, 4); k.fillStyle = INK; k.beginPath(); k.arc(73, -7, 4, 0, TAU); k.fill();
      if (jub) for (const [a, l] of [[-0.7, 20], [-0.1, 24], [0.5, 20]]) { k.beginPath(); k.moveTo(72 + Math.cos(a) * 20, -8 + Math.sin(a) * 20); k.lineTo(72 + Math.cos(a) * (20 + l), -8 + Math.sin(a) * (20 + l)); strich(k, 5, INK); }
    } });
    vogel(c, x, y - h(i), s, 1, 0, { blick: bl, zu: true });
  });
}

// ---------- Flugbahn ----------
/** Schweif aus Tempolinien: am Ball kräftig, zum Tor hin schmaler und durchsichtiger. Keile in Flugrichtung, endet hinter dem vorderen Pfosten */
const BEINE = 0.965;
function schweif(c, bis) {
  const pt = (q, d) => { const [x, y] = qu(SPITZE, BOG, TOR, q), [x2, y2] = qu(SPITZE, BOG, TOR, q + 0.004), a = Math.atan2(y2 - y, x2 - x); return [x - Math.sin(a) * d, y + Math.cos(a) * d]; };
  const [ax, ay] = SPITZE, [ex, ey] = pt(BEINE, 0), farbe = (rgb, a, e) => { const g = c.createLinearGradient(ax, ay, ex, ey); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${mix(a, e, 0.4)})`); g.addColorStop(1, `rgba(${rgb},${e})`); return g; };
  const breit = q => mix(14, 6, q), stueck = (a, b, w, spitz) => { b = Math.min(b, bis * BEINE); if (b <= a) return; const l = [], r = []; for (let i = 0; i <= 14; i++) { const q = mix(a, b, i / 14); l.push(pt(q, -breit(q) * w)); r.unshift(pt(q, breit(q) * w)); } poly([...l, pt(b + spitz, 0), ...r, pt(a + spitz, 0)])(c); };
  const T = [[0.06, 0.3], [0.325, 0.5], [0.525, 0.67], [0.695, 0.81], [0.835, 0.92]];
  c.beginPath(); for (const [a, b] of T) stueck(a, b, 1, 0.02); c.fillStyle = farbe("255,96,36", 1, 0.62); c.fill();
  c.beginPath(); for (const [a, b] of T) stueck(a + 0.012, b - 0.004, 0.42, 0.014); c.fillStyle = farbe("255,246,208", 1, 0.75); c.fill();
  // Tempolinien daneben
  for (const [a, b, d] of [[0.13, 0.34, -27], [0.4, 0.56, -22], [0.2, 0.43, 27], [0.52, 0.7, 21]]) { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...pt(Math.min(mix(a, b, i / 12), bis * BEINE), d)); strich(c, 5, farbe("255,246,208", 0.95, 0.4)); }
}
/** Der Wurm nach dem Aufziehen der Schleife: fällt auf den Strohballen und wundert sich, bis der Schwarm ihn wieder braucht */
function wurmPause(c, t, u) {
  const ab = u > 3 ? smooth((u - WOLKE - 0.1) / 0.6) : 1 - smooth((u - 0.5) / 0.5); if (ab <= 0 || (u > 1 && u < WOLKE + 0.1)) return;
  const x = mix(1200, 1608, ab), y = mix(-40, 268, ab * ab) - Math.sin(ab * Math.PI) * 60;
  at(c, x, y, (1 - ab) * 7, 1, () => {
    wurmzug(c, k => { k.moveTo(58, 4); k.bezierCurveTo(44, 22, 26, -26, 8, -4); k.bezierCurveTo(-4, 14, -26, 14, -26, -28); });
    shape(c, ell(-28, -40, 23, 20), "#ff7f9f", INK, 5); for (const q of [-40, -21]) { shape(c, ell(q, -46, 8, 10), "#fff", INK, 3); c.fillStyle = INK; c.beginPath(); c.arc(q + Math.cos(t * 5) * 3, -46 + Math.sin(t * 5) * 3, 3.6, 0, TAU); c.fill(); } shape(c, ell(-30, -29, 4, 4.5), "#7a1c3c", INK, 3);
  });
}
const staunen = (c, x, y, dir, farbe) => { const X = x + dir * 7.6, Y = y + 28; c.fillStyle = farbe; c.beginPath(); c.ellipse(X, Y - 1, 22, 13, 0, 0, TAU); c.fill(); shape(c, ell(X, Y, 11, 14), "#5c1230", INK, 4.5); inside(c, ell(X, Y, 9, 12), () => { c.fillStyle = "#ff7f8f"; c.beginPath(); c.ellipse(X, Y + 11, 9, 7, 0, 0, TAU); c.fill(); }); };

export default {
  name: "Starenschwarm", satz: "Tausend Stare bilden am Himmel einen Schuh und kicken hohe Bälle zurück.",
  zeit: 2.1,
  arena: {
    bg(b, R) {
      b.save(); b.lineJoin = b.lineCap = "round"; himmel(b, R); ferne(b, R); acker(b, R); mast(b, LX, MY);
      ballen(b, 420, 354, 32, -1); ballen(b, 1496, 352, 30, 1); ballen(b, 1590, 366, 44, 1); b.restore();
    },
    mid(c, s) { c.save(); c.lineJoin = c.lineCap = "round"; bank(c, s.t, uhr(s.t)); c.restore(); },
  },
  lage(t) {
    const u = uhr(t); let b;
    if (u < SCHUSS) b = FUSS; else if (u < TRITT) { const k = (u - SCHUSS) / (TRITT - SCHUSS); b = qu(FUSS, AUF, SPITZE, 1 - (1 - k) ** 1.5); } else if (u < LOS) b = SPITZE; else if (u < AN) b = qu(SPITZE, BOG, TOR, ((u - LOS) / (AN - LOS)) ** 1.15); else { const k = smooth((u - AN) / 1.6); b = [mix(TOR[0], FUSS[0], k), mix(TOR[1], FUSS[1], k) + 50 * k * (1 - k) - Math.abs(Math.sin(k * 6.28)) * 60 * (1 - k)]; }
    return { p: [{ x: 462, dir: 1, kick: u > SCHUSS - 0.1 && u < 1 ? 0.75 : 0, mood: u > AN && u < 4.6 ? "sad" : "" }, { x: 1262, dir: -1, mood: u > AN && u < 4.6 ? "happy" : "" }], b: { x: b[0], y: b[1] } };
  },
  hinten(c, s) {
    const t = s.t; c.save(); c.lineJoin = c.lineCap = "round";
    // lange Schatten im Gegenlicht
    for (const p of s.p || []) { const d = p.x < HORI[0] - 100 ? -1 : -0.35, h = clamp((G - 54 - p.y) / 300, 0, 1); c.fillStyle = `rgba(112,38,84,${0.36 * (1 - h)})`; poly([[p.x - 34, G + 2], [p.x + 34, G + 2], [p.x + 46 + d * 190, G + 120], [p.x - 74 + d * 190, G + 120]])(c.beginPath() || c); c.fill(); }
    const u = uhr(t);
    if (u > TRITT - 0.02 && u < LOS + 0.25) { const k = K.back((u - TRITT + 0.02) / 0.09) * (1 - smooth((u - LOS) / 0.25)), [x, y] = SPITZE; at(c, x - 22, y, 0, Math.max(k, 0.01), () => { shape(c, star(0, 0, 52, 92, 11, 0.15), "#ff7a3d", INK, 7); shape(c, star(0, 0, 39, 66, 11, 0.4), "#fff1b0", null); }); }
    const z = schwarm(c, t);
    // Hinweg: dünne blasse Strichlinie vom Kopf zum Schuh
    if (u > SCHUSS && u < AN) { c.save(); c.globalAlpha *= 0.85 * (1 - smooth((u - LOS) / 0.8)); const bis = u < TRITT ? 1 - (1 - (u - SCHUSS) / (TRITT - SCHUSS)) ** 1.5 : 1; c.beginPath(); for (let q = 0.08; q < Math.min(bis, 0.86); q += 0.01) c.lineTo(...qu(FUSS, AUF, SPITZE, q)); c.setLineDash([15, 14]); strich(c, 5, "#fff6dc"); c.restore(); }
    if (z.fest > 0.5) {
      c.save(); c.globalAlpha *= smooth((z.fest - 0.5) * 2); const sx = 984 + Math.sin(t * 9) * 3, sy = -72 + z.a * 60; wurm(c, t, z.a, [sx + 58, sy - 10]); c.restore();
      // Helfer zieht am Schwanzende, vor der Sonne
      vogel(c, sx, sy, 0.95, 1, 0.02, { rand: true, fl: 0.5 + 0.2 * Math.sin(t * 13), blick: [0.8, 0.1] });
      // Nachzügler eilen zum fehlenden Stollen
      const w = Math.sin(t * 5) * 4, [kx, ky] = ort([KERBE, 128], z.a), [k0x, k0y] = ort([KERBE, 128], 0), X = STX + w + kx - k0x, Y = STY - w * 0.5 + ky - k0y, tr = (dx, dy, q, dir, rot, i) => vogel(c, X + dx, Y + dy, q, dir, rot, { fl: 0.65 + 0.35 * Math.sin(t * 14 + i * 2), blick: [0.7, -0.6] });
      tr(-74, 4, 0.82, 1, -0.2, 0); tr(76, 24, 0.82, -1, 0.1, 1);
      at(c, X, Y, NEIG, 1, () => { const st = poly([[-17, -46], [17, -46], [20, -24], [31, -24], [19, 26], [-19, 26], [-31, -24], [-20, -24]]); shape(c, st, "#260e36", "#fff3d0", 13); shape(c, st, "#260e36", TON[0], 5); inside(c, st, () => { c.fillStyle = "#743765"; c.fillRect(-32, -24, 14, 60); c.fillRect(-18, -46, 8, 22); }); });
      tr(-46, 66, 0.82, 1, -0.75, 2);
    }
    if (u > TRITT && u < AN + 0.35) { c.save(); c.globalAlpha *= 1 - smooth((u - AN) / 0.35); schweif(c, smooth((u - TRITT) / 0.1)); c.restore(); }
    wurmPause(c, t, u);
    c.restore();
  },
  vorn(c, s) {
    const u = uhr(s.t); c.save(); c.lineJoin = c.lineCap = "round";
    if (u > 1.0 && u < AN && s.p) { staunen(c, s.p[0].x, s.p[0].y, 1, "#f0c39d"); staunen(c, s.p[1].x, s.p[1].y, -1, "#8a563a"); }
    c.restore();
  },
};
