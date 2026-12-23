// Knettisch: eine Landschaft aus Knete in der Vormittagssonne. Wer hart landet, stanzt den Abdruck seines Kopfes in den
// cremefarbenen Boden, der Ball rollt hinein. Kräftiges Lila gehört nur den Kuhlen. Hinten walzt ein Nudelholz den Hügel platt.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, box, clamp, ell, glow, inside, lin, linX, mix, poly, rng, shape, smooth, strich, tiefe } = K;

const BROMD = "#4b2a63", LIME = "#b4e043", LIMED = "#7db52b", WEISS = "#fffaf2", RAND = "#7d78b4";
const TON = "#ffe9bd", TONH = "#fffaea", TOND = "#e3b777", HG = "#bcc3ee", HGH = "#dfe4ff", HGD = "#979fd8";

// ---------- Ablauf: 9 s, im Standbild (2 s) federt der rechte Kopf gerade aus seinem frischen Abdruck hoch ----------
const P = 9, KNALL = 1.76, uhr = t => ((t % P) + P) % P;
const KX = 292, DX = 598, NX = 1296, WALZ = 5.35;             // linker Kopf, alte Kuhle, neue Kuhle, Walze erreicht die Spieler
const RX = 102, RY = 62, DY = 610, BX = DX - 8;               // Größe der Abdrücke; der Ball liegt an der tiefsten Stelle, als Nase im Gesicht
const hops = (u, a, b, h) => u > a && u < b ? h * 4 * (u - a) * (b - u) / (b - a) ** 2 : 0;
/** Tiefe der alten und der neuen Delle, 0 bis 1 */
const alt = u => u > 7.7 ? smooth((u - 7.7) / 0.08) : 1 - smooth((u - WALZ + 0.1) / 0.25);
const neu = u => u < KNALL ? 0 : u < WALZ + 0.2 ? K.back((u - KNALL) / 0.12) * 0.98 : 1 - smooth((u - WALZ + 0.1) / 0.25);
/** Ort der Walze: v = Bildhöhe, auf der sie den Boden berührt */
const walze = u => u < 3.4 ? 272 + 9 * u / 3.4 : u < 6.6 ? 281 + 359 * ((u - 3.4) / 1.95) ** 2 : u < 7.2 ? 2000 : mix(112, 272, smooth((u - 7.2) / 1.8));

// ---------- Knete ----------
/** Form aus Knete: unten satter Schatten, oben breites weiches Licht */
function knet(c, path, fill, hell, dunkel, w = 16, lw = 6) {
  shape(c, path, fill, null);
  inside(c, path, () => {
    c.save(); c.translate(-w * 0.12, -w * 0.3); c.beginPath(); path(c); strich(c, w, dunkel); c.restore();
    c.save(); c.translate(w * 0.16, w * 0.42); c.beginPath(); path(c); strich(c, w * 0.62, hell); c.restore();
    c.save(); c.translate(0, -w * 0.3); c.beginPath(); path(c); c.restore();
  });
  shape(c, path, null, INK, lw);
}
/** Fingerabdruck: Rillen als ineinanderliegende Bögen */
function finger(c, x, y, r, rot, col, sy = 1, w = 0.075) {
  c.save(); c.translate(x, y); c.scale(1, sy); c.rotate(rot); c.beginPath();
  for (let i = 1; i < 6; i++) { const q = i / 6 * r, e = 0.25 + i * 0.05; c.moveTo(-q, q * e + r * 0.5 * (1 - i / 9)); c.lineTo(-q, 0); c.bezierCurveTo(-q, -q * 1.45, q, -q * 1.45, q, 0); c.lineTo(q, q * e + r * 0.5 * (1 - i / 9)); }
  c.moveTo(0, -r * 0.02); c.lineTo(0, r * 0.62); strich(c, r * w, col); c.restore();
}
/** Gerolltes Würstchen entlang von Punkten, Dicke je Punkt */
function wurst(c, pts, dick, fill, licht, rand, lw = 4) {
  const n = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const zeichne = (extra, col, dx = 0, dy = 0, k = 1) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => { const w = dick(p) * k / 2 + extra; c[i ? "lineTo" : "moveTo"](p[0] + n[i][0] * w + dx, p[1] + n[i][1] * w + dy); }); for (let i = pts.length - 1; i >= 0; i--) { const w = dick(pts[i]) * k / 2 + extra; c.lineTo(pts[i][0] - n[i][0] * w + dx, pts[i][1] - n[i][1] * w + dy); } c.closePath(); c.fill(); for (const p of [pts[0], pts.at(-1)]) { c.beginPath(); c.arc(p[0] + dx, p[1] + dy, Math.max(0.5, dick(p) * k / 2 + extra), 0, TAU); c.fill(); } };
  zeichne(1, "rgba(160,100,40,.2)", 2, 5); zeichne(lw, rand); zeichne(0, fill); zeichne(0, licht, -0.5, -1.5, 0.45);
}
const spirale = (x, y, r, n, rot = 0, sy = 1) => c => { const N = n * 26; for (let i = 0; i <= N; i++) { const a = i / 26 * TAU + rot, q = r * (i / N); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q * sy); } };

// ---------- Boden ----------
const km = (W - 224) / 105, kc = 0.0003893, kz = 35.2, vVon = z => -1082 + 1722 / (1 + kc * (kz + z * km));
const auf = (x, v) => [M + (x - M) * tiefe(v), v];
const weg = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => auf(mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)));
function boden(b, R) {
  b.fillStyle = lin(b, FT, 723, [[0, "#f6d79c"], [0.22, "#fde4b2"], [0.6, "#fff0cf"], [1, "#fff3d8"]]); b.fillRect(R.x0 - 50, FT, R.x1 - R.x0 + 100, 600);
  const r = rng(11);
  for (let i = 0; i < 18; i++) { const v = FT + 24 + 370 * r() ** 0.8, k = (v - 150) / 490, x = r(-60, W + 60); shape(b, ell(x, v, 170 * k, 24 * k, r(-0.05, 0.05)), i % 2 ? "rgba(255,255,244,.35)" : "rgba(232,176,98,.13)", null); }
  for (const [x, v, q] of [[210, 470, 0.5], [1530, 420, -0.7], [1010, 400, 1.9], [180, 690, 0.2], [1650, 690, -1.2]]) { const k = (v - 100) / 540; finger(b, x, v, 46 * k, q, "rgba(204,142,70,.32)", 0.44); }
  // Feldlinien: aufgelegte weiße Würstchen
  const zb = 34, z0 = -26, d = p => mix(6, 12, clamp((p[1] - FT) / 330, 0, 1.2)), L = p => wurst(b, p, d, "#f7f3ff", "#fff", "#d3a673", 2);
  const tx = [112, W - 112]; L(weg([112, vVon(zb)], [W - 112, vVon(zb)], 40));
  tx.forEach((x, i) => { const s = i ? -1 : 1; for (const [e, z] of [[16.5, 20.16], [5.5, 9.16]]) { const X = x + s * e * km; L([...weg([x, vVon(z)], [X, vVon(z)]), ...weg([X, vVon(z)], [X, vVon(-z)])]); } });
  L(Array.from({ length: 73 }, (_, i) => { const a = i / 72 * TAU; return auf(M + Math.cos(a) * 9.15 * km, vVon(Math.sin(a) * 9.15)); }));
  L(weg([M, vVon(zb)], [M, vVon(z0)])); tx.forEach(x => L(weg([x, vVon(zb)], [x, vVon(z0)])));
  // Sonne von rechts oben, kühle Ecken
  glow(b, 1250, 430, 620, "255,255,236", 0.8, 0.4); glow(b, -20, 760, 520, "226,140,84", 0.34, 0.5); glow(b, W + 20, 770, 420, "226,140,84", 0.26, 0.5);
  // hintere Kante: dicker, weich gedrückter Wulst
  const kante = f => { f.moveTo(R.x0 - 40, FT + 14); for (let x = R.x0 - 40; x < R.x1 + 80; x += 90) f.quadraticCurveTo(x + 22, FT - 20 + ((x * 7) % 5), x + 90, FT - 8 + ((x * 3) % 7)); f.lineTo(R.x1 + 80, FT + 12); f.quadraticCurveTo(M, FT + 18, R.x0 - 40, FT + 14); f.closePath(); };
  knet(b, kante, "#ffe3a8", "#fff8e2", "#dda961", 10, 5);
}

// ---------- Kulisse ----------
function himmel(b, R) {
  // dicke, waagerecht gerollte Würste, nach unten heller
  const farb = ["#a5d73a", "#b8e44c", "#aadc40", "#c3ea5c", "#d2f27a", "#c5ec64", "#e0f894"], H = 82;
  b.fillStyle = farb[6]; b.fillRect(R.x0, R.y0, R.x1 - R.x0, 700);
  for (let i = 0; i < 8; i++) {
    const y = -318 + i * H, z = (dy, an) => { for (let x = -80; x <= W + 80; x += 30) b[an && x === -80 ? "moveTo" : "lineTo"](x, y + dy + Math.sin(x * 0.0046 + i * 1.9) * 9 + Math.sin(x * 0.0121 + i) * 3); };
    b.beginPath(); z(0, 1); b.lineTo(W + 90, y + H + 60); b.lineTo(-90, y + H + 60); b.closePath(); b.fillStyle = lin(b, y, y + H, [[0, farb[Math.max(0, i - 1)]], [0.3, farb[Math.min(6, i)]], [0.62, farb[Math.min(6, i)]], [1, i < 4 ? "#83bb2b" : "#a3d048"]]); b.fill();
    b.beginPath(); z(0, 1); strich(b, 4, "rgba(95,148,38,.75)"); b.beginPath(); z(24, 1); strich(b, 15, "rgba(255,255,226,.3)"); b.beginPath(); z(20, 1); strich(b, 5, "rgba(255,255,240,.35)");
  }
  for (const [x, y, r, q] of [[640, 70, 34, 0.4], [1240, 60, 40, -0.6], [90, -170, 40, 1.2], [1690, -30, 42, 0.3]]) finger(b, x, y, r, q, "rgba(104,156,26,.3)", 0.8);
}
/** Wolke: ein weißes Würstchen, am Ende eingerollt */
function wolke(b, x, y, s) { at(b, x, y, 0, s, () => { const p = f => { f.moveTo(-96, 18); f.lineTo(56, 18); f.bezierCurveTo(112, 18, 112, -54, 62, -54); f.bezierCurveTo(22, -54, 22, -8, 60, -14); }; for (const [w, col, dy] of [[44, INK, 0], [32, "#d9cdeb", 0], [23, "#fff", -3]]) { b.beginPath(); b.save(); b.translate(0, dy); p(b); b.restore(); strich(b, w, col); } }); }
function sonne(c, t) {
  const x = 1476, y = -112; glow(c, x, y, 330, "255,252,206", 0.9);
  at(c, x, y, Math.sin(t * 0.5) * 0.06, 1, () => {
    for (let i = 0; i < 12; i++) at(c, 0, 0, i / 12 * TAU, 1, () => knet(c, box(120, -13, 38 + (i % 2) * 14, 26, 13), "#ffe37a", "#fff6c4", "#f0b83e", 10, 5));
    shape(c, ell(0, 3, 110, 108), "#f3bd3f", INK, 7);
    const sp = spirale(0, 0, 90, 2.75, 0.4);
    c.beginPath(); sp(c); strich(c, 35, "#e09a2a"); c.beginPath(); sp(c); strich(c, 28, "#ffe05a"); c.save(); c.translate(-3, -5); c.beginPath(); sp(c); strich(c, 10, "#fff3b4"); c.restore();
    finger(c, 34, 46, 27, -0.6, "rgba(196,120,24,.55)", 0.9, 0.09);
  });
}
const HUG = f => { f.moveTo(-60, 400); f.lineTo(-60, 100); f.bezierCurveTo(60, 40, 220, 60, 330, 82); f.bezierCurveTo(450, 0, 720, -20, 830, 70); f.bezierCurveTo(930, 150, 1010, 270, 1190, 330); f.lineTo(1190, 420); f.closePath(); };
const HX = 610, bahnB = y => mix(104, 226, clamp((y - 20) / 320, 0, 1) ** 0.85);   // halbe Breite der Walzbahn auf Höhe y
function huegel(b) {
  const fern = f => { f.moveTo(760, 400); f.lineTo(760, 210); f.bezierCurveTo(880, 90, 1050, 110, 1140, 190); f.bezierCurveTo(1260, 60, 1500, 50, 1620, 170); f.bezierCurveTo(1690, 130, 1760, 130, 1840, 160); f.lineTo(1840, 400); f.closePath(); };
  const duenn = (p, a, h, d, w) => { knet(b, p, a, h, d, w, 0.01); shape(b, p, null, RAND, 4); };
  duenn(fern, "#d9def7", "#eef1ff", "#c2c9ee", 26);
  for (const [x, y, s] of [[1085, 160, 0.9], [1712, 128, 0.9]]) baum(b, x, y, s);
  const nah = f => { f.moveTo(980, 400); f.bezierCurveTo(1080, 260, 1240, 220, 1380, 250); f.bezierCurveTo(1520, 200, 1700, 200, 1840, 230); f.lineTo(1840, 400); f.closePath(); };
  duenn(nah, "#c8cef2", "#e4e8ff", "#abb3e4", 24); duenn(HUG, HG, HGH, HGD, 30);
  inside(b, HUG, () => { glow(b, 900, 200, 170, "255,255,255", 0.35); finger(b, 300, 180, 46, -0.3, "rgba(98,98,176,.28)"); finger(b, 60, 190, 42, 0.6, "rgba(98,98,176,.25)"); finger(b, 950, 270, 34, 0.7, "rgba(98,98,176,.28)"); });
  shape(b, ell(962, 236, 44, 9), "rgba(70,70,150,.3)", null); at(b, 948, 232, 0.13, 1, () => baum(b, 0, -36, 1.12, true));
}
/** Flach gewalzte Bahn: tiefer als der Hügel, seitlich quillt Knete in Lappen heraus; reicht nur bis unter das Nudelholz */
function bahn(c, u) {
  const v = walze(u), bis = Math.min(FT - 12, v - 30), a = u > 6.7 && u < 7.2 ? 1 - smooth((u - 6.7) / 0.5) : 1; if (bis < 30 || a <= 0) return;
  const oben = -30, N = 60, kant = (s, e = 0) => Array.from({ length: N + 1 }, (_, i) => { const y = mix(oben, bis, i / N), g = bahnB(y); return [HX + s * (g + e * (0.5 + g / 226) + Math.abs(Math.sin(y * 0.052 + s)) * 15 * g / 200), y]; });
  const flaeche = (e, dy = 0) => poly([...kant(-1, e), ...kant(1, e).reverse()].map(([x, y]) => [x, y + dy]));
  c.save(); c.globalAlpha *= a; c.beginPath(); HUG(c); c.clip();
  shape(c, flaeche(17, 5), "#8d94d2", null); shape(c, flaeche(15), HGH, RAND, 4); shape(c, flaeche(2), "#8f95d4", null);
  const p = flaeche(-3, 7); shape(c, p, lin(c, 0, 300, [[0, "#f3f4ff"], [0.6, "#dde1fb"], [1, "#c3c9f0"]]), null);
  inside(c, p, () => { for (const [y, w, o] of [[34, 7, 0.9], [58, 4, 0.7], [204, 9, 0.6]]) { const g = bahnB(y); c.beginPath(); c.moveTo(HX - g * 0.86, y); c.quadraticCurveTo(HX - g * 0.4, y + 9, HX + g * (y > 100 ? -0.3 : 0.5), y + 5); strich(c, w, `rgba(255,255,255,${o})`); } });
  if (v > 215) platt(c, HX, 112);
  c.restore(); c.save(); c.globalAlpha *= a; c.beginPath(); c.rect(HX - 150, -60, 300, 110); c.clip(); shape(c, HUG, null, RAND, 4); c.restore();
}
/** Baum, den die Walze erwischt hat: liegt flach auf der Bahn (gestaucht wie der Boden), Stamm breit ausgewalzt */
function platt(b, x, y) {
  const lage = (dx, dy, fn) => { b.save(); b.translate(x - 48 + dx, y - 22 + dy); b.scale(1, 0.56); b.rotate(-1.05); fn(); b.restore(); };
  const krone = f => { const n = 90; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = 90 * (0.97 + 0.06 * Math.abs(Math.sin(a * 4.5))); f[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } f.closePath(); };
  const stamm = f => { f.moveTo(-31, 60); f.lineTo(-33, 168); f.quadraticCurveTo(-34, 186, -16, 187); f.lineTo(18, 187); f.quadraticCurveTo(35, 186, 34, 168); f.lineTo(31, 60); f.closePath(); };
  lage(3, 7, () => { for (const p of [stamm, krone]) { b.beginPath(); p(b); b.fillStyle = "#7f86c8"; b.fill(); strich(b, 6, "#7f86c8"); } });
  lage(0, 0, () => {
    shape(b, stamm, "#f2d7a0", INK, 6); inside(b, stamm, () => { for (const q of [-0.5, 0.05, 0.55]) { b.beginPath(); b.moveTo(q * 34, 80); b.quadraticCurveTo(q * 34 + 6, 130, q * 36, 168); strich(b, 5, "#cf9f60"); } });
    shape(b, krone, LIMED, INK, 6.5); inside(b, krone, () => { shape(b, ell(3, -4, 78), LIME, null); b.beginPath(); spirale(0, 0, 66, 2, 1)(b); strich(b, 9, "#d4f280"); });
  });
  at(b, x - 50, y - 20, -0.12, 1, () => gesicht(b, 0, 0, 1.6, 0.9, "platt"));
}
/** Baumgesicht: "angst" schaut zur Walze, "platt" ist verdutzt */
function gesicht(b, x, y, sx, sy, art) {
  for (const s of [-1, 1]) { shape(b, ell(x + s * 15 * sx, y - 4 * sy, 9.5 * sx, 11 * sy), "#fff", INK, 4); shape(b, ell(x + s * 15 * sx + (art === "platt" ? -s * 4 : -4), y - 2 * sy, 4.6), INK, null); }
  if (art === "platt") { b.beginPath(); b.moveTo(x - 24, y + 17); b.quadraticCurveTo(x - 12, y + 10, x, y + 16); b.quadraticCurveTo(x + 12, y + 22, x + 24, y + 15); strich(b, 5, INK); } else shape(b, ell(x - 2, y + 18 * sy, 6, 8), BROMD, INK, 3.5);
}
function baum(b, x, y, s, angst) { at(b, x, y, 0, s, () => { knet(b, box(-10, -30, 20, 70, 9), "#f2d7a0", "#fff1cf", "#c99a62", 9, 5); knet(b, ell(0, -62, 42, 44), LIMED, LIME, "#568a22", 18, 6); b.beginPath(); spirale(0, -62, 27, 1.8, 1)(b); strich(b, 6, "#d4f280"); if (angst) gesicht(b, -3, -64, 1.05, 1, "angst"); }); }
/** Knetdose, offen */
function dose(b, x, y, w, h, band, bandD) {
  const p = f => { f.moveTo(x - w / 2, y - h); f.lineTo(x - w / 2 + 7, y - 12); f.quadraticCurveTo(x, y + 16, x + w / 2 - 7, y - 12); f.lineTo(x + w / 2, y - h); f.closePath(); };
  shape(b, ell(x + 10, y, w * 0.56, 16), "rgba(60,60,130,.3)", null);
  shape(b, p, linX(b, x - w / 2, x + w / 2, [[0, "#fff"], [0.6, "#f4e8f6"], [1, "#c9add6"]]), INK, 6);
  inside(b, p, () => { shape(b, f => { f.moveTo(x - w, y - h * 0.68); f.quadraticCurveTo(x, y - h * 0.68 + 26, x + w, y - h * 0.68); f.lineTo(x + w, y - h * 0.16); f.quadraticCurveTo(x, y - h * 0.16 + 26, x - w, y - h * 0.16); f.closePath(); }, band, INK, 4); b.fillStyle = bandD; b.fillRect(x + w * 0.27, y - h * 0.66 + 12, w, h * 0.55); shape(b, box(x - w * 0.4, y - h, w * 0.08, h, 5), "rgba(255,255,255,.75)", null); });
  // Klecks als Marke
  shape(b, spirale(x, y - h * 0.42 + 17, h * 0.15, 1.6, 2), null, WEISS, 6); shape(b, p, null, INK, 6);
}
const dosenrand = (c, x, y, w, h) => { c.beginPath(); c.ellipse(x, y - h, w / 2 + 5, 17, 0, 0, Math.PI); strich(c, 19, INK); strich(c, 9, "#fff"); };
const loch = (c, x, y, w, h) => shape(c, ell(x, y - h, w / 2 + 5, 17), BROMD, INK, 6);
/** Runder Knetzuschauer; n = Nasen [x, y, Farbe] */
function gast(c, x, y, r, col, h, d, n, o = {}) {
  knet(c, f => { f.moveTo(x - r, y + r * 1.5); f.bezierCurveTo(x - r * 1.25, y - r * 1.35, x + r * 1.25, y - r * 1.35, x + r, y + r * 1.5); f.closePath(); }, col, h, d, r * 0.34, 5);
  const a = o.blick ?? 0; for (const s of [-1, 1]) { shape(c, ell(x + s * r * 0.36, y - r * 0.2, r * 0.23, r * 0.27), "#fff", INK, 4); shape(c, ell(x + s * r * 0.36 + a * r * 0.09, y - r * 0.15, r * 0.11), INK, null); }
  if (o.mund === "o") shape(c, ell(x, y + r * 0.52, r * 0.13, r * 0.16), BROMD, INK, 4); else if (o.mund === "froh") shape(c, f => { f.moveTo(x - r * 0.36, y + r * 0.36); f.quadraticCurveTo(x, y + r * 0.42, x + r * 0.36, y + r * 0.36); f.quadraticCurveTo(x, y + r * 0.95, x - r * 0.36, y + r * 0.36); f.closePath(); }, BROMD, INK, 4); else { c.beginPath(); c.moveTo(x - r * 0.24, y + r * 0.5); c.quadraticCurveTo(x, y + r * 0.66, x + r * 0.28, y + r * 0.44); strich(c, 4.5, INK); }
  for (const [nx, ny, k] of n) nase(c, x + nx * r, y + ny * r, r * 0.21, k);
}
const nase = (c, x, y, r, k) => { shape(c, ell(x, y, r * 1.1, r), k, INK, 4); shape(c, ell(x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.24), "rgba(255,255,255,.85)", null); };
const arm = (c, p, col, w = 17) => { c.beginPath(); c.moveTo(...p[0]); c.quadraticCurveTo(...p[1], ...p[2]); strich(c, w + 10, INK); strich(c, w, col); };
const DOSEN = [[122, 326, 178, 104], [1455, 326, 256, 92], [1688, 326, 158, 92]];
function tribuene(c, t) {
  const j = (k, a = 7) => Math.abs(Math.sin(t * 3.2 + k)) * a, RT = "#ff7d5c", GE = "#ffd23c";
  for (const d of DOSEN) loch(c, ...d);
  const drin = (d, fn) => { c.save(); c.beginPath(); c.rect(d[0] - 250, -400, 500, 400 + d[1] - d[3]); c.ellipse(d[0], d[1] - d[3], d[2] / 2 + 2, 17, 0, 0, TAU); c.clip(); fn(); c.restore(); };
  drin(DOSEN[0], () => { gast(c, 82, 178 - j(0), 38, "#fff3da", "#fff", "#dfc5e0", [[0, 0.16, "#ff7d5c"]], { mund: "froh", blick: 1 }); gast(c, 162, 184 - j(1.6), 36, "#b4e043", "#e4f8a0", "#7db52b", [[0, 0.16, "#ff7d5c"]], { mund: "froh", blick: 1 }); });
  // Nasentausch: links zwei, rechts keine
  const k = Math.sin(t * 1.6 - 2.6) * 4;
  drin(DOSEN[1], () => { gast(c, 1390, 168, 60, "#b4e043", "#e4f8a0", "#7db52b", [[-0.26, 0.16, GE]], { blick: 1, mund: "o" }); gast(c, 1530, 160, 54, RT, "#ffb295", "#d0483f", [], { blick: -1, mund: "froh" }); });
  drin(DOSEN[2], () => { gast(c, 1656, 194 - j(2.4), 34, "#fff3da", "#fff", "#dfc5e0", [[0, 0.16, "#ff7d5c"]], { mund: "froh", blick: -1 }); gast(c, 1724, 200 - j(4), 33, "#e58ad8", "#fbc6f2", "#b252aa", [[0, 0.16, "#ffd23c"]], { mund: "froh", blick: -1 }); });
  for (const d of DOSEN) dosenrand(c, ...d);
  // Der Nachbar ohne Nase zupft sich die zweite Nase ab: sie zieht sich wie Kaugummi
  const hx = 1470 + k, hy = 190 - k * 0.5, z = f => { f.moveTo(1408, 162); f.quadraticCurveTo(1434, hy - 4, hx, hy - 9); f.lineTo(hx, hy + 9); f.quadraticCurveTo(1434, hy + 6, 1408, 194); f.arc(1406, 178, 16, 1.4, 4.8); f.closePath(); };
  arm(c, [[1540, 240], [1520, 214], [hx + 16, hy + 2]], RT, 19); knet(c, z, GE, "#fff2ae", "#e09a24", 8, 4.5); for (const d of [-11, 1, 13]) shape(c, box(hx - 8, hy + d - 6, 26, 12, 6), "#ff9a7c", INK, 4);
}
/** Schnecke, stolz auf ihr neues Haus mit Daumenabdruck */
function schnecke(c, t) {
  const x = 222, y = 72, w = Math.sin(t * 1.8) * 3; at(c, x, y, 0.03, 1.18, () => {
    const leib = f => { f.moveTo(-118, 4); f.quadraticCurveTo(-60, -24, 0, -22); f.bezierCurveTo(46, -22, 50, -40, 50, -76); f.bezierCurveTo(50, -118, 112, -118, 112, -74); f.bezierCurveTo(112, -20, 100, 6, 56, 8); f.closePath(); };
    for (const [a, b] of [[66, 52], [96, 106]]) { c.beginPath(); c.moveTo(a, -96); c.quadraticCurveTo(a, -120, b + w, -136); strich(c, 17, INK); strich(c, 8, "#fff3da"); }
    knet(c, leib, "#fff3da", "#fff", "#e0c0dc", 15, 6);
    for (const b of [52, 106]) { shape(c, ell(b + w, -142, 14, 15), "#fff", INK, 5); shape(c, ell(b + w - 5, -139, 6), INK, null); }
    c.beginPath(); c.moveTo(66, -64); c.quadraticCurveTo(80, -48, 98, -66); strich(c, 5, INK); shape(c, ell(62, -72, 8, 5), "#ffa0b8", null); shape(c, ell(104, -74, 6, 5), "#ffa0b8", null);
    // Haus
    shape(c, ell(-26, -66, 76, 72), "#d84a90", INK, 7); const sp = spirale(-26, -66, 57, 2.1, 0.7);
    c.beginPath(); sp(c); strich(c, 35, "#c03c82"); c.beginPath(); sp(c); strich(c, 26, "#f77fb4"); c.save(); c.translate(-2, -6); c.beginPath(); sp(c); strich(c, 8, "#ffd0e4"); c.restore();
    // Daumenabdruck
    at(c, -60, -44, 0.55, 1, () => { shape(c, ell(0, 0, 25, 34), "#c23a80", "#8f2560", 4); shape(c, ell(1, 4, 20, 27), "#dd5a98", null); finger(c, 0, -2, 22, 0, "#8f2560", 1.15, 0.12); c.beginPath(); c.ellipse(0, 0, 27, 36, 0, 0.5, 2.2); strich(c, 5, "#ffd0e4"); });
  });
}

// ---------- Nudelholz ----------
function nudelholz(c, u, t, nurBahn) {
  const v = walze(u); if (v > 1150) return;
  const kk = v < 281 ? 0.36 + 0.31 * (v - 112) / 169 : 0.67 + (v - 281) / 560, w = smooth((v - 290) / 330), cx = mix(HX, M, w), R = 72 * kk, L = v < 281 ? bahnB(v - 40) + 6 : mix(bahnB(241) + 6, 600, w), dr = v / 72 * 1.4, cy = v - R;
  // spiegelglatte Bahn auf dem Feld
  if (nurBahn && v > FT + 6) { c.save(); const b0 = 226, X = HX, h = v - R * 0.6; shape(c, poly([[X - b0, FT + 3], [X + b0, FT + 3], [cx + L, h], [cx - L, h]]), "#fff6df", null); for (const [a, q] of [[-0.75, 0.1], [-0.58, 0.28], [0.45, 0.06], [0.6, 0.2]]) shape(c, poly([[X + a * b0, FT + 3], [X + (a + q) * b0, FT + 3], [cx + (a + q) * L, h], [cx + a * L, h]]), "rgba(255,255,255,.75)", null); c.restore(); }
  if (nurBahn) return;
  at(c, cx, cy, -0.022, 1, () => {
    shape(c, ell(-10, R + 12 * kk, L * 1.34, R * 0.42), v < FT ? "rgba(62,60,140,.38)" : "rgba(150,90,40,.35)", null); shape(c, ell(-6, R + 8 * kk, L * 1.14, R * 0.27), v < FT ? "rgba(52,48,128,.45)" : "rgba(130,70,30,.4)", null);
    for (const s of [-1, 1]) {
      shape(c, box(s > 0 ? L - 8 : -L - 30 * kk, -R * 0.22, 38 * kk, R * 0.44, 4), "#a96a2c", INK, 6);
      const g = f => { const a = s * (L + 24 * kk); f.moveTo(a, -R * 0.36); f.bezierCurveTo(a + s * 40 * kk, -R * 0.62, a + s * 70 * kk, -R * 0.3, a + s * 92 * kk, -R * 0.42); f.bezierCurveTo(a + s * 122 * kk, -R * 0.5, a + s * 122 * kk, R * 0.5, a + s * 92 * kk, R * 0.42); f.bezierCurveTo(a + s * 70 * kk, R * 0.3, a + s * 40 * kk, R * 0.62, a, R * 0.36); f.closePath(); };
      knet(c, g, "#ff7a5c", "#ffc0a0", "#cf4a3c", 18 * kk, 6);
    }
    const p = box(-L, -R, L * 2, R * 2, 26 * kk);
    shape(c, p, lin(c, -R, R, [[0, "#ffd98a"], [0.22, "#ffe9b4"], [0.5, "#f7b95a"], [0.8, "#dc8c3c"], [1, "#a85a34"]]), INK, 6);
    inside(c, p, () => {
      for (let i = 0; i < 9; i++) { const a = ((i / 9 * TAU + dr) % TAU + TAU) % TAU; if (a > Math.PI) continue; const y = -Math.cos(a) * R, q = Math.sin(a); c.beginPath(); c.moveTo(-L, y); c.bezierCurveTo(-L * 0.4, y + 9 * q, L * 0.2, y - 10 * q, L * (0.4 + 0.1 * (i % 4)), y + 3); c.lineTo(L * (0.6 + 0.1 * (i % 4)), y + 2); strich(c, 4 * q + 1, "rgba(166,88,30,.45)"); if (i % 3 === 1) { shape(c, ell(-L * 0.35 + i * 34 * kk, y, 25 * kk, 11 * kk * q + 1), "#d88e40", "rgba(150,76,30,.7)", 4); shape(c, ell(-L * 0.35 + i * 34 * kk, y, 11 * kk, 5 * kk * q), "#b26a30", null); } }
      shape(c, box(-L + 30 * kk, -R * 0.72, L * 1.24, R * 0.2, 9), "rgba(255,255,240,.85)", null); shape(c, box(L * 0.42, -R * 0.72, L * 0.16, R * 0.2, 9), "rgba(255,255,240,.85)", null);
    });
    // Knetwelle, die es vor sich herschiebt
    const n = 9, we = f => { f.moveTo(-L - 14, R + 9); for (let i = 0; i < n; i++) { const a = mix(-L - 14, L + 14, i / n), b = mix(-L - 14, L + 14, (i + 1) / n); f.quadraticCurveTo((a + b) / 2, R - (30 + (i * 7 % 4) * 5) * kk, b, R + 2); } f.quadraticCurveTo(L + 30, R + 19 * kk, L - 20, R + 19 * kk); f.lineTo(-L + 20, R + 19 * kk); f.quadraticCurveTo(-L - 30, R + 19 * kk, -L - 14, R + 9); f.closePath(); };
    knet(c, we, v < FT ? HG : TON, v < FT ? "#f2f4ff" : "#fff", v < FT ? HGD : TOND, 12 * kk, 5);
  });
}

// ---------- Kuhlen: genau die Kopfsilhouette, flach in den Boden gestanzt ----------
/** Kalle: runder Kinnbogen, steile Stacheln, zwei Bandzipfel (Punkte in Kopfradien) */
const STACHEL = [[1.18, -0.78], [0.78, -0.76], [0.9, -1.3], [0.42, -0.98], [0.18, -1.56], [-0.08, -1.04], [-0.56, -1.58], [-0.5, -1.02], [-1.16, -1.24], [-0.9, -0.74], [-1.6, -0.84], [-1.47, -0.64], [-1.72, -0.5], [-1.58, -0.3], [-0.98, -0.36], [-1.34, -0.04], [-0.97, 0.16]];
const igel = (x, k, y = DY, rx = RX, ry = RY) => f => { const X = rx * k, Y = ry * k, a0 = Math.PI - 0.16, a1 = -0.42; f.moveTo(x + Math.cos(a1) * X, y + Math.sin(a1) * Y); for (const q of STACHEL) f.lineTo(x + q[0] * X, y + q[1] * Y); f.ellipse(x, y, X, Y, 0, a0, a1, true); f.closePath(); };
/** Nala: runder Kopf, zwei kleine lockige Haardutts dicht am Kopf (Wellenrand), Punkte in Kopfradien */
const DUTT = [0.7, -0.98, 0.4], NALA = (() => {
  const p = [], [dx, dy, dr] = DUTT, puff = s => { const a0 = Math.atan2(-dy, -dx * s), q = []; for (let i = 0; i <= 80; i++) { const a = a0 + i / 80 * TAU, r = dr * (0.9 + 0.17 * Math.abs(Math.sin((a - a0) * 4))), x = s * dx + Math.cos(a) * r, y = dy + Math.sin(a) * r; if (Math.hypot(x, y) > 1) q.push([x, y]); } return q; };
  const r = puff(1), l = puff(-1), w = q => Math.atan2(q[1], q[0]), bogen = (a, b) => { while (b < a) b += TAU; for (let i = 1; i < 40; i++) { const g = mix(a, b, i / 40); p.push([Math.cos(g), Math.sin(g)]); } };
  p.push(...l); bogen(w(l.at(-1)), w(r[0])); p.push(...r); bogen(w(r.at(-1)), w(l[0])); return p;
})();
const nala = (x, k, y = DY, rx = RX, ry = RY) => poly(NALA.map(q => [x + q[0] * rx * k, y + q[1] * ry * k]));
/** hochgequollener Rand: nur Licht und Schatten, die einzige dunkle Linie ist die Kante der Kuhle */
function rand(c, pf, x, k, frisch) {
  if (k < 0.03) return; const p = pf(x, k), w = (frisch ? 42 : 34) * k, z = (dx, dy, b, col) => { c.save(); c.translate(dx, dy); c.beginPath(); p(c); strich(c, b, col); c.restore(); };
  c.save(); c.lineJoin = c.lineCap = "round"; z(5, 12 * k, w + 12, "rgba(190,118,48,.3)"); z(2, 6 * k, w + 3, "#cf9750"); z(0, 0, w + 2, "#f3c880"); z(-1, -3 * k, w * 0.74, "#ffe4ae"); z(-3, -6 * k, w * 0.3 + 6, "#fff6da"); c.restore();
}
function delle(c, pf, x, k, frisch) {
  if (k < 0.03) return; const p = pf(x, k), X = q => x + q * RX * k, Y = q => DY + q * RY * k; c.save(); c.lineJoin = c.lineCap = "round";
  shape(c, p, frisch ? "#7a35b5" : "#5c2496", INK, 7);
  inside(c, p, () => {
    c.save(); c.translate(0, (frisch ? 13 : 17) * k); shape(c, p, frisch ? lin(c, Y(-1.4), Y(1), [[0, "#a05cd8"], [0.45, "#c993f0"], [1, "#e6c6fb"]]) : lin(c, Y(-1.4), Y(1), [[0, "#7a35b5"], [0.5, "#a05cd8"], [1, "#bb80ea"]]), null); c.restore();
    const tief = () => { for (const [b, o] of [[30, 0.2], [15, 0.3]]) { c.save(); c.translate(-2, 6 * k); c.beginPath(); p(c); strich(c, b * k, `rgba(62,16,122,${o})`); c.restore(); } c.save(); c.translate(0, -5 * k); c.beginPath(); c.ellipse(x, DY, RX * k, RY * k, 0, 0.4, Math.PI - 0.4); strich(c, 5 * k, "rgba(250,236,255,.8)"); c.restore(); };
    const LINIE = frisch ? "#8747bd" : "#7c40b6", HELL = frisch ? "#f1defe" : "#c997f3", m = frisch ? 0 : -0.08;
    // Haar über dem Band, helleres Gesicht darunter, Band als flache Rippe: Ton in Ton, damit Kopf und Ball lauter bleiben
    shape(c, f => { f.moveTo(X(-1.1), Y(-0.2)); f.quadraticCurveTo(X(0), Y(-0.62), X(1.1), Y(-0.2)); f.lineTo(X(1.2), Y(1.3)); f.lineTo(X(-1.2), Y(1.3)); f.closePath(); }, frisch ? "#dcb6f8" : "#ad74e2", null);
    const band = d => { c.beginPath(); if (!frisch) { c.moveTo(X(-1.6), Y(-0.6) + d); c.lineTo(X(-1), Y(-0.36) + d); } else c.moveTo(X(-1.02), Y(-0.36) + d); c.quadraticCurveTo(X(0), Y(-0.8) + d, X(1.02), Y(-0.36) + d); };
    band(3); strich(c, 17 * k, LINIE); band(4.5); strich(c, 10 * k, HELL);
    if (frisch) for (const s of [-1, 1]) for (const [a, b, r] of [[0.7, -1.02, 17], [0.93, -0.92, 8], [0.52, -1.18, 8]]) { c.beginPath(); spirale(X(s * a), Y(b), r * k, 1.4, s, 0.62)(c); strich(c, 3.5 * k, "rgba(108,44,164,.55)"); }
    else for (const [a, b] of [[[0.2, -0.86], [0.17, -1.26]], [[-0.44, -0.86], [-0.52, -1.26]], [[0.68, -0.72], [0.8, -1.02]], [[-0.86, -0.78], [-1, -1]]]) { c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); strich(c, 5 * k, "#6b30a6"); }
    const zug = f => { for (const [d, w, col] of [[3, 7, HELL], [0, 6.5, LINIE]]) { c.save(); c.translate(0, d * k); c.beginPath(); f(); strich(c, w * k, col); c.restore(); } };
    if (!frisch) { shape(c, ell(X(m), Y(0.42), 50 * k, 26 * k), "rgba(84,32,146,.3)", null); shape(c, ell(X(m), Y(0.5), 38 * k, 20 * k), "rgba(70,22,130,.45)", null); }
    for (const s of [-1, 1]) zug(() => { const i = frisch ? 0.2 : 0.42, e = i + 0.26; c.moveTo(X(m + s * e), Y(-0.18)); c.lineTo(X(m + s * i), Y(0.02)); c.lineTo(X(m + s * e), Y(0.22)); });
    // Mund: Nala beißt die Zähne zusammen
    if (frisch) { shape(c, box(X(-0.27), Y(0.28), RX * 0.54 * k, RY * 0.3 * k, 8 * k), HELL, LINIE, 5 * k); c.beginPath(); for (const q of [-0.09, 0.09]) { c.moveTo(X(q), Y(0.28)); c.lineTo(X(q), Y(0.58)); } c.moveTo(X(-0.27), Y(0.43)); c.lineTo(X(0.27), Y(0.43)); strich(c, 3.5 * k, LINIE); }
    tief();
  });
  c.restore();
}
/** vorderer Rand vor Schuh und Kopf: die Lippe schneidet nur die Sohle an */
function lippe(c, x, k) {
  if (k < 0.03) return; const w = 22 * k, a0 = 0.3, a1 = Math.PI - 0.3, N = 40, q = (i, d) => { const a = mix(a0, a1, i / N), e = Math.sin(i / N * Math.PI) ** 0.8; return [x + Math.cos(a) * (RX * k + (d > 0 ? w * 0.3 : 0)), DY + Math.sin(a) * RY * k + (d > 0 ? w * 0.6 * e : -w * 0.5 * e)]; };
  const oben = f => { for (let i = 0; i <= N; i++) f[i ? "lineTo" : "moveTo"](...q(i, -1)); }, zu = f => { oben(f); for (let i = N; i >= 0; i--) f.lineTo(...q(i, 1)); f.closePath(); };
  shape(c, zu, "#ffe2a6", null); inside(c, zu, () => { c.save(); c.translate(0, w * 0.34); c.beginPath(); oben(c); strich(c, w * 0.5, "#fffbee"); c.restore(); });
  c.beginPath(); oben(c); strich(c, 6, INK);
}
/** Falten, die der Aufprall wie Wellen nach außen schiebt */
function wuelste(c, k, u) {
  if (k < 0.05) return; const d = clamp((u - KNALL) / 0.2, 0, 1);
  for (const [r, w, a, b] of [[1.42, 17, -0.1, 0.95], [1.72, 11, -0.02, 0.62]]) for (const s of [-1, 1]) {
    const q = mix(1.05, r, d) * k, N = 26, bogen = (e, o) => { const p = [], z = []; for (let i = 0; i <= N; i++) { const g = mix(a, b, i / N), f = Math.sin(i / N * Math.PI) ** 0.7 * e / 2, x = NX + s * Math.cos(g) * RX * q, y = DY + 6 + o + Math.sin(g) * RY * q; p.push([x + s * f, y]); z.unshift([x - s * f, y]); } return [...p, ...z]; };
    shape(c, poly(bogen(w * 1.4 * k, 6)), "rgba(222,168,98,.45)", null); shape(c, poly(bogen(w * k, 0)), "#fff2d2", null);
  }
}
/** Rollspur: leise, flache Furche, die am Rand der Kuhle endet und nach rechts ausläuft */
function spur(c, u, k) {
  const x0 = 900, x1 = Math.max(ballX(u), DX + RX * 0.9); if (x1 > x0 - 20 || k < 0.1 || u > 7) return;
  c.save(); c.lineCap = "butt"; for (const [d, w, col, o] of [[5, 30, "255,252,236", 0.8], [0, 26, "214,158,88", 0.5], [3, 17, "246,212,150", 0.9]]) { const g = c.createLinearGradient(x0, 0, x0 - 170, 0); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${o * k})`); c.beginPath(); c.moveTo(x0, 652 + d); c.quadraticCurveTo(800, 648 + d, x1, 634 + d); strich(c, w, g); }
  c.restore();
}
/** Frühere Landungen: flache, schon halb verheilte Abdrücke weiter hinten, nur Ton in Ton */
function album(c, u) {
  const a = u > 6.9 ? smooth((u - 7.8) / 1) : 1 - smooth((walze(u) - 380) / 50); if (a <= 0) return; c.save(); c.globalAlpha *= a;
  for (const [pf, x, y, g] of [[nala, 470, 420, 0], [igel, 1120, 402, 1]]) { const p = pf(x, 1, y, 52, 23); c.save(); c.translate(1, 4); shape(c, p, "#fffdf2", null); c.restore(); shape(c, p, "#e2b36e", null); inside(c, p, () => { c.save(); c.translate(0, 6); shape(c, p, "#f1cd90", null); c.restore(); });
    for (const s of [-1, 1]) { c.beginPath(); if (g) c.arc(x + s * 20, y + 5, 8, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(x + s * 28, y - 3); c.lineTo(x + s * 14, y + 2); c.lineTo(x + s * 28, y + 6); } strich(c, 4, "#b87c38"); } c.beginPath(); c.moveTo(x - 9, y + 14); c.quadraticCurveTo(x, y + (g ? 20 : 9), x + 9, y + 14); strich(c, 4, "#b87c38"); }
  c.restore();
}
/** Sechs Kleckse, die vom Muldenrand wegspritzen, jeder mit seinem Flugbogen */
function kruemel(c, u) {
  const d = u - KNALL; if (d < 0 || d > 0.8) return; const a = 1 - smooth((d - 0.6) / 0.2);
  const ort = (s, vx, vy, q) => [NX + s * (118 + vx * q), DY - 24 - vy * q + 1500 * q * q]; c.save(); c.globalAlpha *= a;
  [[-1, 150, 560, 15], [-1, 330, 420, 11], [-1, 300, 190, 9], [1, 170, 520, 13], [1, 330, 400, 15], [1, 310, 170, 9]].forEach(([s, vx, vy, q], i) => {
    const [x, y] = ort(s, vx, vy, d); if (y > 706) return;
    for (let j = 0; j < 10; j++) { const [ax, ay] = ort(s, vx, vy, d * j / 11), [bx, by] = ort(s, vx, vy, d * (j + 1) / 11); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); strich(c, q * 0.85 * (j + 1) / 10, `rgba(214,150,76,${0.08 + j * 0.045})`); }
    const z = rng(31 + i * 17), e = Array.from({ length: 7 }, () => z(0.68, 1.25)), k = f => { for (let j = 0; j < 7; j++) { const g = j / 7 * TAU, h = (j + 1) / 7 * TAU, r0 = (e[j] + e[(j + 6) % 7]) / 2 * q, r1 = (e[j] + e[(j + 1) % 7]) / 2 * q, mi = (g + h) / 2; if (!j) f.moveTo(Math.cos(g) * r0, Math.sin(g) * r0 * 0.8); f.quadraticCurveTo(Math.cos(mi) * e[j] * q * 1.3, Math.sin(mi) * e[j] * q, Math.cos(h) * r1, Math.sin(h) * r1 * 0.8); } f.closePath(); };
    at(c, x, y, s * (0.5 + i * 0.7), 1, () => knet(c, k, "#ffd58c", "#fff3d2", "#dda052", q * 0.45, 2.5));
  });
  c.restore();
}
/** Schwungstriche zwischen Schuh und Abdruck: sie kam von oben und federt wieder hoch */
function sturz(c, u) {
  const a = 1 - smooth((u - KNALL - 0.34) / 0.2), h = nalaH(u); if (u < KNALL - 0.25 || a <= 0) return; c.save(); c.globalAlpha *= a;
  for (const [dx, l, w] of [[-88, 52, 10], [-66, 84, 13], [66, 84, 13], [88, 52, 10]]) { const x = NX + dx, auf = u >= KNALL, y1 = auf ? 610 - h * 0.5 : 480 - h, y0 = y1 - l * (auf ? Math.min(1, h / 110) : 1); shape(c, f => { f.moveTo(x, auf ? y1 : y0); f.lineTo(x + w / 2, auf ? y0 : y1); f.quadraticCurveTo(x, (auf ? y0 - w : y1 + w), x - w / 2, auf ? y0 : y1); f.closePath(); }, "rgba(24,176,208,.75)", null); }
  c.restore();
}

// ---------- Spieler und Ball ----------
const ballX = u => u < 1.7 ? mix(1130, BX, 1 - (1 - clamp(u / 1.7, 0, 1)) ** 2) : u < WALZ - 0.3 ? BX - Math.sin((u - 1.7) * 6) * 9 * Math.exp(-(u - 1.7) * 2) : u < 6.4 ? mix(BX, M, smooth((u - WALZ + 0.3) / 1.35)) : mix(M, 1130, smooth((u - 6.4) / 2));
const nalaH = u => u < KNALL ? hops(u, 0.55, KNALL, 330) : hops(u, KNALL, KNALL + 0.66, 178);
function lage(t) {
  const u = uhr(t), xb = ballX(u), drin = alt(u) * Math.sqrt(Math.max(0, 1 - ((xb - DX) / 115) ** 2)), kx = u < 7.1 ? KX : u < 7.72 ? mix(KX, DX, (u - 7.1) / 0.62) : mix(DX, KX, smooth((u - 7.9) / 1));
  const hn = nalaH(u), nx = u < 0.55 ? mix(1210, NX, smooth(u / 0.55)) : u > 6.6 ? mix(NX, 1210, smooth((u - 6.6) / 1.5)) : NX;
  return { p: [{ x: kx, dir: 1, mood: "happy", h: hops(u, WALZ - 0.42, WALZ + 0.78, 290) + hops(u, 7.1, 7.72, 250) - 12 * (u > 7.72 && u < 8.2 ? 1 - smooth((u - 7.9) / 0.3) : 0) }, { x: nx, dir: -1, mood: "angry", vy: Math.abs(u - KNALL - 0.1) < 0.2 ? 0 : undefined, h: hn || (hops(u, WALZ - 0.42, WALZ + 0.78, 290) || -12 * clamp(neu(u), 0, 1)) }],
    b: { x: xb, y: G - 24 + 14 * drin - hops(u, WALZ - 0.35, WALZ + 0.78, 250), a: -xb / 24 } };
}

export default {
  name: "Knettisch", satz: "Wer hart landet, drückt eine Delle in den Boden, und der Ball kullert hinein.",
  zeit: 2.0,
  arena: {
    bg(b, R) { b.lineJoin = b.lineCap = "round"; himmel(b, R); wolke(b, 530, -84, 0.85); wolke(b, 985, 6, 0.95); huegel(b); dose(b, ...DOSEN[0], LIME, LIMED); dose(b, ...DOSEN[1], "#ff8f5e", "#dd6046"); dose(b, ...DOSEN[2], "#4cc4d8", "#2a97b4"); boden(b, R); },
    mid(c, s) { c.save(); c.lineJoin = c.lineCap = "round"; sonne(c, s.t); tribuene(c, s.t); schnecke(c, s.t); c.restore(); },
  },
  lage,
  hinten(c, s) {
    const u = uhr(s.t), n = clamp(neu(u), 0, 1.2), a = alt(u); c.save(); c.lineJoin = c.lineCap = "round";
    bahn(c, u); album(c, u); nudelholz(c, u, s.t, true); if (walze(u) < G + 10) nudelholz(c, u, s.t);
    wuelste(c, n, u); rand(c, igel, DX, a); rand(c, nala, NX, n, true); spur(c, u, a); delle(c, igel, DX, a); delle(c, nala, NX, n, true); sturz(c, u);
    if (a > 0.5 && ballX(u) < DX + 60 && u < WALZ - 0.35) { const x = ballX(u), y = G - 10; shape(c, ell(x - 9, y + 17, 42, 15), "rgba(44,10,92,.4)", null); shape(c, ell(x - 5, y + 20, 32, 10), "rgba(36,8,78,.75)", null); shape(c, ell(x, y, 30.5), "#fff", null); }
    c.restore();
  },
  vorn(c, s) {
    const u = uhr(s.t), n = clamp(neu(u), 0, 1.2); c.save(); c.lineJoin = c.lineCap = "round";
    lippe(c, NX, n); kruemel(c, u);
    if (walze(u) >= G + 10) nudelholz(c, u, s.t);
    c.restore();
  },
};
