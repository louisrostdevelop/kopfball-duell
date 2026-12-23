// Bauch des Riesen: Schlafzimmer bei Nacht, das Feld ist das Schlafanzughemd eines schlafenden Riesen. Beim Einatmen
// wölbt es sich zum Berg (der Ball rollt zu den Toren), beim Ausatmen sinkt es zur Mulde (er rollt zur Mitte).
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, box, clamp, ell, glow, inside, lin, linX, mix, poly, rng, shape, smooth, strich, tiefe } = K;

// ---------- Atem: ein Zug dauert 8 s, bei 2 s ist der Bauch ganz voll ----------
const P = 8, HOCH = 178, TIEF = -58, VORN = G + 32;
const uhr = t => ((t % P) + P) % P;
/** 1 = ganz eingeatmet, 0 = ganz ausgeatmet */
const luft = t => { const u = uhr(t); return u < 1.4 ? mix(0.55, 1, smooth(u / 1.4)) : u < 3 ? 1 + Math.sin((u - 1.4) * 3.9) * 0.008 : u < 5.2 ? 1 - smooth((u - 3) / 2.2) : u < 6.3 ? 0 : 0.55 * (((u - 6.3) / 1.7) ** 2); };
const amp = t => mix(TIEF, HOCH, luft(t));
const glocke = x => { const u = clamp(Math.abs(x - M) / 765, 0, 1); return 0.5 + 0.5 * Math.cos(Math.PI * u); };
const tiefW = v => v < G ? mix(0.8, 1, smooth((v - FT) / (G - FT))) : 1 - 0.24 * clamp((v - G) / 110, 0, 1.4) ** 1.4;
/** Höhe des Bauchs unter Ort x auf der Spielerlinie */
const hoehe = (x, A) => A * glocke(x);
/** Punkt auf dem Hemd: x wie im Feld, v = Bildhöhe, wenn der Boden flach wäre */
const auf = (x, v, A) => [M + (x - M) * tiefe(v), v - A * glocke(x) * tiefW(v)];
const zug = (c, pts) => pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
const quer = (v, A, x0 = -480, x1 = W + 480, n = 60) => Array.from({ length: n + 1 }, (_, i) => auf(mix(x0, x1, i / n), v, A));

// ---------- Hemd ----------
const ROT = "#d8345f", ROTD = "#a82350", ROTH = "#f4688a", CREME = "#ffeacb", GELB = "#ffd23c", LINIE = "#fff1dc";
const STOFF = ["#ca3461", "#ad234b"];   // zwei nahe Töne: Ball und Köpfe bleiben der stärkste Kontrast
const STREIF = [FT, 362, 402, 452, 514, 590, 680, 790];
const km = (W - 224) / 105, kc = 0.0003893, kz = 35.2, vVon = z => -1082 + 1722 / (1 + kc * (kz + z * km));
function linie(c, A, pts, w = 5) { c.beginPath(); zug(c, pts.map(([x, v]) => auf(x, v, A))); strich(c, w, LINIE); }
const weg = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]);
/** Bildhöhe der hinteren Bauchkante unter Bildort X */
const kamm = (X, A) => FT - A * glocke(M + (X - M) / tiefe(FT)) * tiefW(FT);
function knopf(c, x, y, r, rot) {
  at(c, x, y, rot, 1, () => {
    c.fillStyle = "rgba(60,8,50,.4)"; c.beginPath(); c.ellipse(3, 9, r * 1.06, r * 0.95, 0, 0, TAU); c.fill();
    shape(c, ell(0, 4, r), "#b9772a", INK, 5); shape(c, ell(0, 0, r), "#f7c25a", INK, 5); shape(c, ell(0, 1, r * 0.68), "#e2a040", null); shape(c, ell(0, 3, r * 0.62), "#f5c566", null);
    c.beginPath(); c.arc(0, 0, r * 0.83, 3.5, 4.7); strich(c, 4, "#fff0c0");
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) shape(c, ell(a * r * 0.24, b * r * 0.24, r * 0.12), INK, null);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-r * 0.24, s * r * 0.24); c.lineTo(r * 0.24, s * -r * 0.24); strich(c, 4.5, "#fffaf0"); }
  });
}
/** Knopfleiste: ein durchgehendes Band bis zum Bildrand, vier Knöpfe in ihren Knopflöchern, in der Mitte lugt der Bauch heraus */
function leiste(c, A, t, g = 9) {
  const k = A / HOCH, vO = 730, vK = 776, kn = [M - 272, M - 98, M + 98, M + 272];
  c.beginPath(); zug(c, quer(vO, A)); c.lineTo(W + 500, 900); c.lineTo(-500, 900); c.closePath(); c.fillStyle = "#982049"; c.fill();
  c.beginPath(); zug(c, quer(vO + 4, A)); strich(c, 20, INK); strich(c, 9, CREME);
  c.beginPath(); zug(c, quer(vO + 22, A)); c.setLineDash([13, 11]); strich(c, 3, "rgba(255,214,206,.55)"); c.setLineDash([]);
  if (k > 0.2) { // ein Spalt mit Bauchnabel
    const [x, y] = auf(M, vK, A), o = clamp((k - 0.2) / 0.8, 0, 1), p = f => { f.moveTo(x - 58, y + 4); f.quadraticCurveTo(x, y - 46 * o, x + 58, y + 4); f.quadraticCurveTo(x, y + 44 * o, x - 58, y + 4); f.closePath(); };
    shape(c, p, "#ffb890", INK, 5.5); inside(c, p, () => { c.beginPath(); c.moveTo(x - 58, y); c.quadraticCurveTo(x, y - 46 * o, x + 58, y); strich(c, 14, "rgba(176,62,84,.5)"); c.beginPath(); c.arc(x, y + 1, 7, 0.1, Math.PI - 0.1); strich(c, 5, "#a34a52"); });
  }
  kn.forEach((x, i) => {
    const [px, py] = auf(x, vK, A), n = Math.atan2(auf(x + 20, vK, A)[1] - auf(x - 20, vK, A)[1], 40), los = i === 2 && k > 0.3 ? (k - 0.3) / 0.7 : 0;
    at(c, px, py, n, 1, () => { shape(c, box(-50, -6, 100, 12, 6), "#4d0f33", CREME, 4); });   // Knopfloch
    if (i === 2 && g < 1.5) return;   // beim Tor springt er ab (vorn)
    knopf(c, px + 7 * los, py - 7 * los + Math.sin(t * 9) * los, 30, n + i * 0.7);
  });
}
/** ganzes Hemd; nurVorn: nur der Teil vor den Spielern */
function hemd(c, A, nurVorn, t, g) {
  const k = A / HOCH, U = 900; c.save(); c.lineJoin = c.lineCap = "round";
  c.beginPath(); zug(c, quer(nurVorn ? VORN : FT, A)); c.lineTo(W + 500, U); c.lineTo(-500, U); c.closePath(); c.save(); c.clip();
  STREIF.forEach((v, i) => {
    if (nurVorn && STREIF[i + 1] < VORN) return;
    c.beginPath(); zug(c, quer(v, A)); c.lineTo(W + 500, U); c.lineTo(-500, U); c.closePath(); c.fillStyle = STOFF[i % 2]; c.fill();
  });
  // Licht: Lampe von rechts, linker Hang im Nachtblau, die Kuppe leuchtet
  const L = clamp(k, 0, 1), T = clamp(-k / 0.33, 0, 1), n = "44,8,92";
  c.fillStyle = linX(c, 0, W, [[0, `rgba(${n},${0.2 + 0.4 * L})`], [0.22, `rgba(${n},${0.12 + 0.24 * L})`], [0.42, `rgba(${n},${0.34 * T})`], [0.5, `rgba(${n},${0.4 * T})`], [0.58, `rgba(${n},${0.34 * T})`], [0.8, `rgba(${n},${0.08 + 0.18 * L})`], [1, `rgba(${n},${0.16 + 0.36 * L})`]]); c.fillRect(-500, -100, W + 1000, 1000);
  if (L > 0) { const [gx, gy] = auf(M, 420, A); glow(c, gx, gy, 560, "255,150,130", 0.55 * L, 0.52); glow(c, gx, gy - 50, 330, "255,226,176", 0.62 * L, 0.42); }
  // Feldlinien: heller Zwirn
  const z0 = -26, zb = 34, tor = [112, W - 112];
  if (!nurVorn) linie(c, A, weg([112, vVon(zb)], [W - 112, vVon(zb)], 60));
  linie(c, A, weg([M, vVon(zb)], [M, vVon(z0)]));
  linie(c, A, Array.from({ length: 61 }, (_, i) => { const a = i / 60 * TAU; return [M + Math.cos(a) * 9.15 * km, vVon(Math.sin(a) * 9.15)]; }));
  tor.forEach((x, i) => { const s = i ? -1 : 1; linie(c, A, weg([x, vVon(zb)], [x, vVon(z0)])); for (const [d, z] of [[16.5, 20.16], [5.5, 9.16]]) { const X = x + s * d * km; linie(c, A, [...weg([x, vVon(z)], [X, vVon(z)]), ...weg([X, vVon(z)], [X, vVon(-z)])]); } });
  if (!nurVorn) winkel(c, A, t);
  leiste(c, A, t, g); c.restore();
  // Kante des Bauchs von Bildrand zu Bildrand
  if (!nurVorn) { const r = quer(FT, A); c.beginPath(); zug(c, r); strich(c, 7, INK); c.beginPath(); zug(c, r.map(([x, y]) => [x, y + 6])); strich(c, 4, linX(c, 0, W, [[0, "rgba(255,176,190,.3)"], [0.5, "rgba(255,240,206,1)"], [1, "rgba(255,176,190,.3)"]])); }
  c.restore();
}
/** Aufgenähte Pfeilflicken liegen im Hang und zeigen, wohin der Ball rollt; zwischen Berg und Mulde wenden sie sich */
function winkel(c, A) {
  const k = clamp(A > 0 ? A / HOCH : A / -TIEF, -1, 1); if (Math.abs(k) < 0.12) return;
  const d = Math.sign(k) * smooth(Math.abs(k) * 1.6), umriss = (g, X, v) => {
    const l = 92 + g, h = 25 + g, H = 57 + g * 1.5, e = [[-l, -h], [6 - g * 0.4, -h], [6 - g * 0.4, -H], [l + g * 0.5, 0], [6 - g * 0.4, H], [6 - g * 0.4, h], [-l, h]], o = [];
    e.forEach((p, i) => { const q = e[(i + 1) % e.length]; for (let j = 0; j < 6; j++) o.push(auf(X.x + X.s * d * mix(p[0], q[0], j / 6), v + mix(p[1], q[1], j / 6), A)); }); return poly(o);
  };
  for (const s of [-1, 1]) {
    const X = { x: M + s * 362, s }, v = 492;
    c.save(); c.translate(3, 9); shape(c, umriss(2, X, v), "rgba(54,4,60,.4)", null); c.restore();
    shape(c, umriss(0, X, v), CREME, INK, 6);
    inside(c, umriss(0, X, v), () => { c.save(); c.translate(0, 34); shape(c, umriss(0, X, v), "rgba(230,160,130,.45)", null); c.restore(); });
    c.beginPath(); umriss(-10, X, v)(c); c.setLineDash([10, 8]); strich(c, 4, ROT); c.setLineDash([]);
  }
}
/** Weiche Bögen über der Kuppe: der Bauch hebt sich (Mulde: er senkt sich, sie liegen tiefer und enger) */
function atembogen(c, A, t) {
  const k = clamp(A / HOCH, 0, 1); if (k < 0.25) return;
  for (let i = 0; i < 3; i++) {
    const b = 112 - i * 27, h = 27 + i * 27 + Math.sin(t * 2.2 - i * 0.7) * 3, p = Array.from({ length: 21 }, (_, j) => { const X = M + mix(-b, b, j / 20); return [X, kamm(X, A) - h + 15 * ((X - M) / b) ** 2 * (1 + i * 0.25)]; }), a = [1, 0.88, 0.72][i] * smooth((k - 0.25) / 0.5);
    c.beginPath(); zug(c, p); strich(c, 19 - i * 2, `rgba(18,20,80,${0.7 * a})`); strich(c, 11 - i * 1.4, `rgba(255,240,200,${a})`);
  }
}

// ---------- Zimmer ----------
function zimmer(b, R) {
  b.fillStyle = lin(b, R.y0, 400, [[0, "#141a52"], [0.6, "#26327f"], [1, "#35429a"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, 900);
  for (let x = -350; x < R.x1; x += 76) { b.fillStyle = "rgba(120,140,240,.09)"; b.fillRect(x, R.y0, 38, 900); }
  for (let j = 0; j < 6; j++) for (let x = -331 + (j & 1) * 76; x < R.x1; x += 152) shape(b, K.star(x, -230 + j * 88, 4, 9, 4), "rgba(150,170,255,.22)", null);
  // Fenster mit Mond
  const F = box(676, R.y0 - 40, 486, 470 - R.y0 - 200, 10);
  shape(b, box(654, R.y0 - 50, 530, 470 - R.y0 - 170, 10), "#7d6ac0", INK, 6);
  shape(b, F, lin(b, R.y0, 230, [[0, "#0c1a66"], [0.55, "#2c5bc4"], [1, "#86b8f2"]]), INK, 6);
  inside(b, F, () => {
    const r = rng(5); for (let i = 0; i < 46; i++) { const x = r(680, 1160), y = r(R.y0, 150), q = r(1.5, 3.6); b.fillStyle = "#fff"; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
    for (const [x, y, q] of [[735, -150, 13], [872, -118, 10], [1122, -165, 12], [960, 30, 9]]) { glow(b, x, y, q * 3, "255,244,190", 0.6); shape(b, K.star(x, y, q * 0.32, q, 4), "#fff6cf", null); }
    glow(b, 1050, -62, 210, "214,232,255", 0.75); shape(b, ell(1050, -62, 70), "#fff8da", INK, 5);
    inside(b, ell(1050, -62, 67), () => { shape(b, ell(1078, -40, 80), "rgba(255,255,255,0)", null); b.fillStyle = "#ecdcae"; for (const [x, y, q] of [[1026, -84, 13], [1072, -46, 18], [1036, -32, 9], [1084, -94, 9]]) { b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); } });
shape(b, f => { f.moveTo(660, 260); f.lineTo(660, 120); f.quadraticCurveTo(790, 60, 910, 128); f.quadraticCurveTo(1040, 70, 1180, 122); f.lineTo(1180, 260); f.closePath(); }, "#3a62b8", null);
    // winziges Dorf: so groß ist der Riese
    shape(b, f => { f.moveTo(660, 300); f.lineTo(660, 168); f.quadraticCurveTo(860, 120, 1180, 176); f.lineTo(1180, 300); f.closePath(); }, "#1d3a86", INK, 4);
    for (const [x, y, q] of [[1012, 158, 1.1], [1104, 168, 1.15], [1146, 174, 0.85]]) at(b, x, y, 0, q, () => { shape(b, box(-15, -20, 30, 26, 1), "#4a58ae", INK, 4); shape(b, poly([[-22, -18], [0, -42], [22, -18]]), "#8a4a96", INK, 4); shape(b, box(-6, -13, 12, 12, 1), GELB, null); });
    shape(b, poly([[1047, 162], [1047, 110], [1058, 80], [1069, 110], [1069, 162]]), "#5b69c0", INK, 4); shape(b, ell(1058, 118, 6), GELB, null);
    for (const [x, y] of [[806, 158], [830, 162], [982, 164], [1080, 172]]) shape(b, poly([[x - 11, y], [x, y - 36], [x + 11, y]]), "#16506e", INK, 3.5);
  });
  b.beginPath(); b.moveTo(934, R.y0); b.lineTo(934, 240); b.moveTo(676, 50); b.lineTo(1162, 50); strich(b, 20, INK); strich(b, 10, "#9c8ada");
  // links ein ruhiger dunkler Vorhang als Grund für Nase und Blase, rechts ein geraffter im Lampenlicht
  const vl = f => { f.moveTo(500, R.y0 - 10); f.lineTo(772, R.y0 - 10); f.bezierCurveTo(764, -60, 780, 60, 790, 300); f.lineTo(500, 300); f.closePath(); };
  shape(b, vl, linX(b, 520, 790, [[0, "#1c1c5c"], [0.7, "#282569"], [1, "#4a3c98"]]), INK, 6);
  inside(b, vl, () => { for (const x of [742, 766]) { b.beginPath(); b.moveTo(x - 10, R.y0); b.quadraticCurveTo(x - 6, 40, x + 8, 300); strich(b, 5, "rgba(14,12,64,.4)"); } });
  const x = 1204, vr = f => { f.moveTo(x - 86, R.y0 - 10); f.quadraticCurveTo(x - 66, -60, x + 16, 40); f.quadraticCurveTo(x - 4, 150, x - 18, 300); f.lineTo(x + 74, 300); f.lineTo(x + 74, R.y0 - 10); f.closePath(); };
  shape(b, vr, linX(b, x - 80, x + 80, [[0, "#5b3fa8"], [1, "#8a54b8"]]), INK, 6);
  inside(b, vr, () => { for (const d of [-40, -8, 26, 54]) { b.beginPath(); b.moveTo(x + d, R.y0); b.quadraticCurveTo(x + d + 14, -40, x + 30 + d * 0.3, 40); b.lineTo(x + 10 + d * 0.8, 300); strich(b, 6, "rgba(20,14,80,.35)"); } });
  shape(b, box(x - 6, 32, 76, 16, 8), "#b9a2ee", INK, 5);
  // Kopfteil des Betts und Kissen
  shape(b, f => { f.moveTo(R.x0 - 30, 420); f.lineTo(R.x0 - 30, -60); f.quadraticCurveTo(180, -170, 470, -10); f.lineTo(500, 420); f.closePath(); }, lin(b, -120, 330, [[0, "#8a4f6c"], [1, "#4f2c62"]]), INK, 7);
  b.beginPath(); b.moveTo(R.x0 - 30, -34); b.quadraticCurveTo(180, -140, 460, 12); strich(b, 6, "#b9738a");
  const kis = f => { f.moveTo(-60, 30); f.bezierCurveTo(60, -50, 400, -40, 490, 60); f.bezierCurveTo(570, 130, 610, 230, 590, 400); f.lineTo(-90, 420); f.closePath(); };
  shape(b, kis, lin(b, -30, 330, [[0, "#e6e6ff"], [1, "#97a0dc"]]), INK, 7);
  for (const p of [[[-20, 60], [30, 100], [40, 160]], [[590, 220], [560, 230], [530, 250]]]) { b.beginPath(); b.moveTo(...p[0]); b.quadraticCurveTo(...p[1], ...p[2]); strich(b, 6, "#8088cc"); }
}
/** Kleine Hängelampe an der Zimmerdecke; ihr Schein steht als warmer Hof hinter beiden Füßen */
function lampe(c, t) {
  const x = 1632, y = -178, w = Math.sin(t * 0.9) * 0.02; glow(c, 1520, 60, 620, "255,176,84", 0.85); glow(c, 1520, 70, 330, "255,220,140", 0.6); glow(c, x, y + 30, 210, "255,238,170", 0.9);
  at(c, x, -330, w, 1, () => {
    c.translate(0, 330 + y); c.beginPath(); c.moveTo(0, -160); c.lineTo(0, -44); strich(c, 13, INK); strich(c, 5, "#c9862f");
    shape(c, ell(0, 30, 19, 17), "#fffbe0", INK, 5);
    const s = f => { f.moveTo(-26, -44); f.lineTo(26, -44); f.quadraticCurveTo(38, 0, 74, 26); f.quadraticCurveTo(0, 42, -74, 26); f.quadraticCurveTo(-38, 0, -26, -44); f.closePath(); };
    shape(c, s, lin(c, -44, 34, [[0, "#f0a02c"], [0.6, "#ffd452"], [1, "#fff3b0"]]), INK, 6);
    inside(c, s, () => { for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(d * 40, -44); c.quadraticCurveTo(d * 60, 0, d * 130, 40); strich(c, 4, "rgba(200,100,30,.4)"); } });
    shape(c, box(-15, -56, 30, 14, 5), "#c9862f", INK, 5);
  });
}

// ---------- Riese ----------
const HAUT = "#ffbd96", HAUTD = "#e58a78", BART = "#a8482c", BARTH = "#dc7a42", BARTD = "#7d3030";
const KX = 292, KY = 88, KR = -0.26, KS = 0.9;
const kopfOrt = (x, y, h) => [KX + KS * (Math.cos(KR) * x - Math.sin(KR) * y), KY + h + KS * (Math.sin(KR) * x + Math.cos(KR) * y)];
const kopfHeb = t => -7 * luft(t);
/** Zackiger Büschel entlang einer Linie von Spitzen */
function bueschel(c, oben, spitzen, fill, lw = 6) { shape(c, f => { f.moveTo(...oben[0]); f.bezierCurveTo(...oben[1], ...oben[2], ...oben[3]); let p = oben[3]; for (const [x, y, kx, ky] of spitzen) { f.quadraticCurveTo((p[0] + x) / 2 + 5, (p[1] + y) / 2 + 9, x, y); f.lineTo(kx, ky); p = [kx, ky]; } f.closePath(); }, fill, INK, lw); }
/** wach: beim Tor blinzelt er kurz mit einem Auge */
function riese(c, t, wach) {
  const hy = kopfHeb(t), l = luft(t); c.save(); c.lineJoin = c.lineCap = "round";
  at(c, KX, KY + hy, KR, KS, () => {
    shape(c, ell(-196, 26, 38, 50, -0.2), HAUTD, INK, 7); c.beginPath(); c.arc(-194, 28, 20, 1.6, 5); strich(c, 6, "#b85a62");
    const kopf = f => { f.moveTo(-190, -60); f.bezierCurveTo(-190, -190, 190, -200, 208, -50); f.bezierCurveTo(222, 40, 226, 90, 190, 150); f.bezierCurveTo(140, 230, -60, 250, -140, 180); f.bezierCurveTo(-196, 130, -204, 30, -190, -60); f.closePath(); };
    shape(c, kopf, HAUT, INK, 7);
    inside(c, kopf, () => {
      shape(c, f => { f.moveTo(-230, -120); f.bezierCurveTo(-130, 40, -120, 150, 60, 260); f.lineTo(-260, 260); f.closePath(); }, "rgba(196,84,122,.36)", null);
      glow(c, 170, -40, 170, "255,232,170", 0.7); glow(c, -42, 54, 84, "255,80,110", 0.6);
    });
    // ein Auge, ganz frei
    if (wach) { shape(c, ell(18, -14, 40, 28), "#fff", INK, 7); shape(c, ell(32, -10, 15, 17), INK, null); shape(c, ell(38, -17, 5), "#fff", null); }
    else { c.beginPath(); c.moveTo(-42, -18); c.quadraticCurveTo(18, 40, 78, -18); strich(c, 10, INK); for (const q of [-0.72, -0.25, 0.25, 0.72]) { const X = 18 + q * 60, Y = -18 + 29 * (1 - q * q); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + q * 14, Y + 17); strich(c, 7.5, INK); } }
    bueschel(c, [[-62, -66], [-40, -124], [54, -124], [74, -80]], [[58, -62, 48, -78], [26, -60, 16, -80], [-12, -56, -22, -76], [-62, -46, -62, -66]], BART);
    // Vollbart, Mund, Schnurrbart
    const sch = Math.sin(t * 2.1) * 3;
    bueschel(c, [[250, 84], [120, 50], [-90, 70], [-160, 78]], [[-178, 124, -150, 122], [-160, 176, -118, 162], [-122, 216, -76, 192], [-70, 244, -28, 208], [-10, 254, 30, 212], [62, 256, 88, 214], [136, 246, 156, 200], [204, 216, 212, 170], [254, 170, 250, 128]], BARTD);
    // Mund: rund und mitten im Bart, er geht mit dem Atem auf
    const mr = 1 + l * 0.1; shape(c, ell(142, 142, 40 * mr, 38 * mr), "#5a1238", INK, 7); inside(c, ell(142, 142, 37 * mr, 35 * mr), () => { shape(c, ell(140, 178, 34, 22), "#ff7f8e", INK, 4); });
    // Schnurrbart: zwei gleiche, geschlossene Hälften mit Schwung, die sich unter der Nase treffen
    const fl = (r, b, h) => f => { f.moveTo(156, 56); f.bezierCurveTo(156 + r * b * 0.4, 36, 156 + r * b * 0.74, 92, 156 + r * b, 56 - sch); f.bezierCurveTo(156 + r * b * 1.08, 100 - sch, 156 + r * b * 0.92, 78 + h, 156 + r * b * 0.72, 72 + h); f.quadraticCurveTo(156 + r * b * 0.62, 90 + h, 156 + r * b * 0.46, 70 + h); f.quadraticCurveTo(156 + r * b * 0.3, 74 + h, 156, 104); f.closePath(); };
    for (const [r, b, h] of [[-1, 240, 50], [1, 150, 52]]) { const p = fl(r, b, h); shape(c, p, BART, INK, 7); inside(c, p, () => { for (const [a, y, e, g] of [[0.2, 80, 0.62, 94], [0.26, 98, 0.78, 110]]) { c.beginPath(); c.moveTo(156 + r * b * a, y); c.quadraticCurveTo(156 + r * b * (a + e) / 2, y - 6, 156 + r * b * e, g); strich(c, 8, BARTH); } }); }
    // Knollennase ragt frei vor den Vorhang
    const nase = ell(178, 8, 76, 66); shape(c, nase, "#ff9a80", INK, 7);
    inside(c, nase, () => { shape(c, ell(158, 70, 98, 46), "rgba(196,58,96,.45)", null); glow(c, 206, -28, 56, "255,240,200", 0.9); });
    shape(c, ell(222, 40, 15, 10, -0.5), "#7a2146", null); shape(c, ell(168, 54, 14, 8, 0.1), "#7a2146", null); shape(c, ell(206, -24, 14, 8, 0.6), "#fff", null);
    // Zipfelmütze: ein Berggipfel
    const m = f => { f.moveTo(-216, -52); f.bezierCurveTo(-206, -160, -120, -250, 6, -300); f.bezierCurveTo(60, -270, 190, -190, 214, -76); f.bezierCurveTo(110, -150, -110, -140, -216, -52); f.closePath(); };
    shape(c, m, ROT, INK, 7);
    inside(c, m, () => { c.fillStyle = CREME; for (const [a, b] of [[-150, -116], [-226, -190]]) { c.beginPath(); c.moveTo(-260, a + 70); c.quadraticCurveTo(0, a - 84, 260, a + 50); c.lineTo(260, b + 50); c.quadraticCurveTo(0, b - 84, -260, b + 70); c.fill(); } shape(c, f => { f.moveTo(-230, 0); f.lineTo(-230, -340); f.lineTo(-20, -340); f.quadraticCurveTo(-120, -200, -110, 0); f.closePath(); }, "rgba(70,20,110,.34)", null); });
    shape(c, m, null, INK, 7);
    const krempe = f => { f.moveTo(-226, -34); f.bezierCurveTo(-130, -128, 120, -136, 216, -56); f.quadraticCurveTo(240, -84, 214, -104); f.bezierCurveTo(110, -186, -120, -178, -234, -80); f.quadraticCurveTo(-252, -46, -226, -34); f.closePath(); };
    shape(c, krempe, "#fff4dd", INK, 7); inside(c, krempe, () => { for (let i = -6; i < 7; i++) { c.beginPath(); c.moveTo(i * 38, -190 + i * i * 2); c.lineTo(i * 35, -80 + i * i * 2); strich(c, 5, "#e2bfa6"); } });
  });
  // Zipfel fällt nach links, Bommel schwingt
  const sw = Math.sin(t * 1.4) * 5, bx = 44 + sw, by = 34, z0 = kopfOrt(40, -276, hy), z1 = kopfOrt(-96, -236, hy), zi = f => { f.moveTo(...z0); f.bezierCurveTo(z0[0] - 40, z0[1] - 46, z1[0] - 40, z1[1] - 64, bx + 26, by - 70); f.quadraticCurveTo(bx - 10, by - 30, bx - 16, by); f.lineTo(bx + 20, by); f.bezierCurveTo(bx + 30, by - 70, z1[0] - 30, z1[1] - 20, ...z1); f.quadraticCurveTo((z0[0] + z1[0]) / 2, z1[1] - 6, ...z0); f.closePath(); };
  shape(c, zi, ROT, INK, 7); inside(c, zi, () => { c.beginPath(); c.moveTo(z0[0] - 10, z0[1] - 14); c.bezierCurveTo(z0[0] - 50, z0[1] - 34, z1[0] - 30, z1[1] - 46, bx + 30, by - 74); strich(c, 9, ROTH); });
  shape(c, f => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + sw * 0.02; f.arc(bx + Math.cos(a) * 30, by + 26 + Math.sin(a) * 30, 14, a - 1, a + 1); } f.closePath(); }, "#fff4dd", INK, 6); shape(c, ell(bx + 9, by + 16, 15, 12), "#fff", null);
  at(c, ...kopfOrt(132, -196, hy), 0.2, 1, () => nest(c, 0, 0, t));
  c.restore();
}
/** Brust: derselbe Schlafanzug, aber im Schatten unter dem Kinn, damit der helle Bauch davor als Feld steht */
function schulter(c, t, A) {
  const h = -9 * luft(t), k = Math.min(kamm(600, A), 300);
  const p = f => { f.moveTo(-80, 262); f.bezierCurveTo(20, 240, 100, 268 + h, 220, 272 + h); f.bezierCurveTo(330, 272 + h, 420, 234 + h, 500, 236 + h); f.bezierCurveTo(560, 242 + h, 584, k - 14, 640, k + 40); f.lineTo(660, 420); f.lineTo(-80, 420); f.closePath(); };
  shape(c, p, linX(c, 0, 640, [[0, "#6d1c5c"], [0.55, "#8a2160"], [1, "#a82a62"]]), INK, 7);
  inside(c, p, () => { for (const d of [34, 92]) { c.beginPath(); c.moveTo(-80, 262 + d); c.bezierCurveTo(100, 246 + d + h, 420, 232 + d + h, 640, k + 40 + d); strich(c, 20, "rgba(60,10,80,.32)"); } });
}
function kragen(c, t) {
  const h = -9 * luft(t);
  for (const [o, m, e, sp] of [[[204, 276], [300, 272], [412, 248], [322, 328]], [[402, 250], [456, 230], [520, 234], [496, 306]]]) {
    const p = f => { f.moveTo(o[0], o[1] + h); f.quadraticCurveTo(m[0], m[1] + h, e[0], e[1] + h); f.quadraticCurveTo((e[0] + sp[0]) / 2 + 12, (e[1] + sp[1]) / 2 + h, sp[0], sp[1] + h); f.quadraticCurveTo((o[0] + sp[0]) / 2, (o[1] + sp[1]) / 2 + 12 + h, o[0], o[1] + h); f.closePath(); };
    c.save(); c.translate(3, 10); shape(c, p, "rgba(40,4,60,.4)", null); c.restore();
    shape(c, p, "#fff0d6", INK, 7);
    inside(c, p, () => {
      c.beginPath(); c.moveTo(o[0], o[1] + h); c.quadraticCurveTo((o[0] + sp[0]) / 2, (o[1] + sp[1]) / 2 + 12 + h, sp[0], sp[1] + h); c.quadraticCurveTo((e[0] + sp[0]) / 2 + 12, (e[1] + sp[1]) / 2 + h, e[0], e[1] + h); strich(c, 22, ROT);
      for (const [b, a] of [[44, 0.18], [24, 0.3]]) { c.beginPath(); c.moveTo(o[0], o[1] + h); c.quadraticCurveTo(m[0], m[1] + h, e[0], e[1] + h); strich(c, b, `rgba(80,24,96,${a})`); }   // Schatten unter dem Kinn
    });
    shape(c, p, null, INK, 7);
  }
}
/** Arm: runde Schulternaht am Kragen, Ärmel mit durchgehender Kontur, cremefarbenes Bündchen; die Hand ruht auf dem Hang */
function arm(c, t, A) {
  const h = -9 * luft(t), y = X => kamm(X, A), w = Math.sin(t * 1.7) * 2;
  const S = [438, 296 + h], E = [560, y(560) + 62], H = [668, y(668) + 26], a = Math.atan2(H[1] - E[1], H[0] - E[0]), a0 = Math.atan2(E[1] - S[1], E[0] - S[0]);
  const rand = (g, von = 0) => Array.from({ length: 25 }, (_, i) => { const q = von + (1 - von) * i / 24, p = 1 - q, dx = p * (E[0] - S[0]) + q * (H[0] - E[0]), dy = p * (E[1] - S[1]) + q * (H[1] - E[1]), l = Math.hypot(dx, dy), b = mix(48, 36, smooth(q)) * g; return [p * p * S[0] + 2 * p * q * E[0] + q * q * H[0] - dy / l * b, p * p * S[1] + 2 * p * q * E[1] + q * q * H[1] + dx / l * b]; });
  const ob = rand(-1), un = rand(1), kappe = [S[0] - Math.cos(a0) * 62, S[1] - Math.sin(a0) * 62];
  const p = f => { zug(f, ob); [...un].reverse().forEach(q => f.lineTo(...q)); f.bezierCurveTo(kappe[0] - Math.sin(a0) * 40, kappe[1] + Math.cos(a0) * 40, kappe[0] + Math.sin(a0) * 40, kappe[1] - Math.cos(a0) * 40, ...ob[0]); f.closePath(); };
  c.save(); c.translate(5, 15); shape(c, p, "rgba(50,6,60,.42)", null); c.restore();
  // Hand
  at(c, H[0] + 40, H[1] - 14, a * 0.8, 1, () => {
    for (const [x, yy, r, l] of [[52, 12, 1.0, 30], [36, 24, 1.15, 38], [16, 30, 1.3, 38], [-6, 30, 1.45, 30]]) { const f = q => { q.save(); q.translate(x, yy); q.rotate(r + w * 0.01); q.roundRect(-16, -15, l + 26, 28, 14); q.restore(); }; shape(c, f, HAUT, INK, 6); }
    shape(c, f => { f.moveTo(-44, -26); f.bezierCurveTo(-10, -44, 58, -38, 68, 0); f.bezierCurveTo(66, 34, 0, 46, -44, 30); f.closePath(); }, HAUT, INK, 6);
    inside(c, ell(12, 0, 54, 34), () => { shape(c, box(-50, 0, 118, 46, 20), HAUT, null); glow(c, 30, -24, 50, "255,236,190", 0.8); });
    for (const [x, yy] of [[46, 20], [26, 29], [4, 31]]) { c.beginPath(); c.arc(x, yy - 6, 8, 0.6, 2.4); strich(c, 4, HAUTD); }
  });
  shape(c, p, "#e04a74", INK, 7);
  inside(c, p, () => {
    c.beginPath(); zug(c, rand(-0.62)); strich(c, 13, "#ff8aa2"); c.beginPath(); zug(c, rand(0.8)); strich(c, 30, "#ac2656");
    // Schulternaht
    c.save(); c.translate(...S); c.rotate(a0); c.beginPath(); c.ellipse(4, 0, 26, 50, 0, Math.PI * 0.5, Math.PI * 1.5); strich(c, 5, INK); c.beginPath(); c.ellipse(15, 0, 26, 50, 0, Math.PI * 0.55, Math.PI * 1.45); c.setLineDash([9, 8]); strich(c, 3.5, CREME); c.setLineDash([]); c.restore();
  });
  shape(c, p, null, INK, 7);
  // zwei kurze Falten in der Armbeuge
  for (const [q, g, l] of [[14, 0.95, 26], [17, 0.95, 18]]) { const [x, yy] = rand(g)[q]; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x - 2, yy - l * 0.6, x + 9, yy - l); strich(c, 6, INK); }
  at(c, H[0], H[1], a, 1, () => { shape(c, box(-10, -46, 38, 92, 13), "#fff0d6", INK, 6.5); c.beginPath(); c.moveTo(9, -40); c.lineTo(9, 40); strich(c, 7, ROT); });
}
/** Schlafblase: ein Tropfen direkt am Nasenloch. Die Atemuhr: sie wächst mit dem Bauch; platz: 0..1 nach dem Tor */
function blase(c, t, platz, voll) {
  const l = luft(t), [nx, ny] = kopfOrt(226, 38, kopfHeb(t)), r = (mix(46, 88, l) + Math.sin(t * 2.4) * 1.5) * mix(0.2, 1, platz < 1 ? 1 : voll), a = -0.7, d = r * 1.42, X = nx + Math.cos(a) * d, Y = ny + Math.sin(a) * d;
  if (platz < 1) { for (let i = 0; i < 10; i++) { const w = i / 10 * TAU, q = r + 60 * platz; c.beginPath(); c.moveTo(X + Math.cos(w) * q, Y + Math.sin(w) * q); c.lineTo(X + Math.cos(w) * (q + 24 * (1 - platz)), Y + Math.sin(w) * (q + 24 * (1 - platz))); strich(c, 9 * (1 - platz) + 1, "#d8f3ff"); } return; }
  const o = 0.8, p = f => { f.moveTo(nx, ny); f.quadraticCurveTo(nx + Math.cos(a + 0.22) * d * 0.42, ny + Math.sin(a + 0.22) * d * 0.42, X + Math.cos(a + Math.PI - o) * r, Y + Math.sin(a + Math.PI - o) * r); f.arc(X, Y, r, a + Math.PI - o, a - Math.PI + o, true); f.quadraticCurveTo(nx + Math.cos(a - 0.22) * d * 0.42, ny + Math.sin(a - 0.22) * d * 0.42, nx, ny); f.closePath(); };
  c.save(); c.lineJoin = "round"; shape(c, p, "rgba(150,205,255,.3)", null);
  inside(c, p, () => { glow(c, X + r * 0.5, Y + r * 0.5, r * 0.9, "255,130,214", 0.6); glow(c, X - r * 0.4, Y - r * 0.4, r * 0.9, "110,240,255", 0.55); glow(c, X + r * 0.6, Y - r * 0.6, r * 0.6, "255,240,140", 0.5); });
  // schillernder Rand
  const g = c.createLinearGradient(X - r, Y - r, X + r, Y + r); for (const [q, f] of [[0, "#8ff6ff"], [0.3, "#fff7b8"], [0.55, "#ffb4ea"], [0.8, "#b9a4ff"], [1, "#8ff6ff"]]) g.addColorStop(q, f);
  c.beginPath(); p(c); strich(c, 13, INK); strich(c, 6, g);
  c.beginPath(); c.arc(X, Y, r * 0.7, 3.5, 4.5); strich(c, r * 0.13, "#fff"); c.beginPath(); c.arc(X, Y, r * 0.7, 4.85, 4.9); strich(c, r * 0.13, "#fff"); c.beginPath(); c.arc(X, Y, r * 0.74, 0.5, 1.2); strich(c, 5, "rgba(255,255,255,.6)");
  c.restore();
}
/** Schnarchen: drei runde Wölkchen ziehen aus dem Mund und lösen sich über der Hand auf */
function atem(c, t) {
  const u = uhr(t), da = smooth((u - 0.9) / 0.6) * (1 - smooth((u - 5.2) / 0.7)); if (da < 0.02) return;
  const [mx, my] = kopfOrt(196, 142, kopfHeb(t));
  for (let i = 2; i >= 0; i--) {
    const q = (t * 0.32 + 0.57 + i / 3) % 1, x = mix(mx + 26, 776, q), y = mix(my + 2, 128, q) + Math.sin(t * 2 + i * 2) * 3 - 6 * Math.sin(q * Math.PI), r = mix(14, 25, q) * da * smooth(q * 9) * smooth((1 - q) * 9); if (r < 3) continue;
    const teile = [[-0.95, 0.2, 0.62], [-0.3, -0.42, 0.78], [0.55, -0.24, 0.7], [1.05, 0.26, 0.54], [0.1, 0.36, 0.72]], p = d => f => teile.forEach(([a, b, g]) => { f.moveTo(x + a * r + g * r + d, y + b * r); f.arc(x + a * r, y + b * r, g * r + d, 0, TAU); });
    c.fillStyle = INK; c.beginPath(); p(Math.min(5.5, r * 0.4))(c); c.fill(); c.fillStyle = "#b7c6f4"; c.beginPath(); p(0)(c); c.fill();
    c.save(); c.beginPath(); p(0)(c); c.clip(); c.translate(-r * 0.08, -r * 0.26); c.fillStyle = "#ffffff"; c.beginPath(); p(0)(c); c.fill(); c.restore();
  }
}
function nest(c, x, y, t) {
  const h = Math.sin(t * 2) * 1.5; at(c, x, y, -0.06, 1.12, () => {
    // Vogel
    shape(c, ell(0, -30, 33, 30 + h), "#4fb6e8", INK, 6); inside(c, ell(0, -30, 30, 27 + h), () => { shape(c, ell(12, -14, 24, 20), "#e8f8ff", null); shape(c, ell(-22, -22, 18, 30), "#2f86c4", null); });
    for (const X of [-3, 21]) { c.beginPath(); c.arc(X, -36, 6, 0.2, Math.PI - 0.2); strich(c, 4.5, INK); }
    shape(c, poly([[7, -29], [24, -24], [8, -19]]), GELB, INK, 4);
    shape(c, f => { f.moveTo(-26, -48); f.quadraticCurveTo(-8, -96, -44, -84 + h); f.quadraticCurveTo(6, -122, 24, -54); f.closePath(); }, "#2fb5a0", INK, 5); shape(c, box(-30, -58, 58, 12, 6), "#fff4dd", INK, 4.5); shape(c, ell(-46, -82 + h, 9), "#fff4dd", INK, 4.5);
    const r = 11 + h * 1.6; c.beginPath(); c.arc(27 + r, -24, r, 0, TAU); c.fillStyle = "rgba(190,232,255,.6)"; c.fill(); strich(c, 4, INK); shape(c, ell(24 + r, -28, 3.5), "#fff", null);
    // Nest
    const n = f => { f.moveTo(-58, -16); f.quadraticCurveTo(0, 0, 58, -16); f.quadraticCurveTo(52, 26, 0, 26); f.quadraticCurveTo(-52, 26, -58, -16); f.closePath(); };
    for (const [a, b, d, e] of [[-54, -10, -76, -24], [54, -10, 74, -26], [-48, 8, -70, 8], [48, 8, 68, 12]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); strich(c, 11, INK); strich(c, 5, "#c98a45"); }
    shape(c, n, "#a8672f", INK, 6); inside(c, n, () => { for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-60 + i * 14, -14); c.quadraticCurveTo(-46 + i * 14, 6, -66 + i * 17, 28); strich(c, 4, i % 2 ? "#e0a558" : "#74401f"); } });
  });
}
// ---------- Füße, Zelt, Decke ----------
/** Fußsohle in der Ringelsocke, großer Zeh rechts (sp = -1: gespiegelt) */
function fuss(c, x, y, rot, sp, loch) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sp, 1);
  const p = f => { f.moveTo(-56, 60); f.bezierCurveTo(-84, 10, -62, -50, -84, -112); f.bezierCurveTo(-112, -186, -84, -226, -44, -232); f.bezierCurveTo(-10, -262, 78, -286, 92, -214); f.bezierCurveTo(102, -150, 44, -108, 52, -46); f.bezierCurveTo(60, 0, 66, 30, 54, 60); f.closePath(); };
  const zeh = f => { f.moveTo(0, -210); f.bezierCurveTo(-22, -372, 108, -376, 92, -210); f.closePath(); };
  if (loch) { shape(c, zeh, HAUT, INK, 7); inside(c, zeh, () => shape(c, ell(10, -240, 22, 70), "rgba(196,84,122,.4)", null)); shape(c, f => { f.moveTo(24, -282); f.bezierCurveTo(20, -334, 78, -334, 74, -282); f.quadraticCurveTo(49, -266, 24, -282); f.closePath(); }, "#fff0e2", INK, 4.5); }
  shape(c, p, "#ff9a3c", INK, 7);
  inside(c, p, () => {
    for (let j = 0; j < 4; j++) { const Y = -166 + j * 58; c.beginPath(); c.moveTo(-120, Y); c.quadraticCurveTo(0, Y - 26, 120, Y - 6); c.lineTo(120, Y + 24); c.quadraticCurveTo(0, Y + 4, -120, Y + 30); c.closePath(); c.fillStyle = "#fff0cf"; c.fill(); }
    if (sp > 0) shape(c, f => { f.moveTo(-130, -260); f.lineTo(-52, -260); f.quadraticCurveTo(-64, -120, -26, 70); f.lineTo(-130, 70); f.closePath(); }, "rgba(60,20,120,.3)", null);
    c.beginPath(); c.moveTo(sp > 0 ? 80 : -76, -212); c.quadraticCurveTo(sp > 0 ? 92 : -98, -170, sp > 0 ? 58 : -72, -124); strich(c, 10, "rgba(255,246,190,.8)");
  });
  for (const X of [-52, -20]) { c.beginPath(); c.moveTo(X, -234 - (X + 52) * 0.4); c.lineTo(X + 4, -206); strich(c, 6, INK); }
  if (loch) { const l = [[-2, -236], [10, -216], [24, -228], [38, -210], [54, -226], [70, -208], [94, -226]]; shape(c, f => { zug(f, l); f.quadraticCurveTo(46, -252, -2, -236); f.closePath(); }, HAUT, null); c.beginPath(); zug(c, l); strich(c, 7, INK); }
  else { c.beginPath(); c.moveTo(8, -244); c.lineTo(12, -210); strich(c, 6, INK); }
  shape(c, p, null, INK, loch ? 0.01 : 7);
  c.restore();
}
function zelt(c, x, y, t) {
  glow(c, x, y - 34, 170, "255,214,110", 0.75 + Math.sin(t * 5) * 0.04);
  at(c, x, y, 0, 1.12, () => {
    shape(c, poly([[-66, 4], [-14, -78], [60, 4]]), "#2f9c8c", INK, 6); shape(c, poly([[-14, -78], [60, 4], [30, 4]]), "#1f6f77", null);
    shape(c, poly([[-46, 4], [-14, -62], [18, 4]]), lin(c, -60, 4, [[0, "#ffe98c"], [1, "#ffb63c"]]), INK, 5);
    shape(c, f => { f.moveTo(-14, -62); f.quadraticCurveTo(-24, -24, -46, 4); f.lineTo(-58, 4); f.closePath(); }, "#5cc9b2", INK, 4.5);
    c.beginPath(); c.moveTo(-14, -78); c.lineTo(-14, -100); strich(c, 9, INK); shape(c, poly([[-14, -100], [16, -92], [-14, -82]]), ROT, INK, 4.5);
    // Maus sitzt davor
    const w = Math.sin(t * 2.3) * 2; at(c, 34, 4, 0, 1.08, () => {
      c.beginPath(); c.moveTo(14, -4); c.quadraticCurveTo(44, 6, 42, -20 + w); strich(c, 10, INK); strich(c, 4.5, "#ff9fae");
      shape(c, ell(0, -16, 18, 20), "#b8b4d6", INK, 5); shape(c, ell(-4, -12, 9, 12), "#f0ecff", null);
      for (const X of [-17, 15]) { shape(c, ell(X, -58, 13), "#b8b4d6", INK, 5); shape(c, ell(X, -57, 6.5), "#ff9fae", null); }
      shape(c, ell(-2, -42, 20, 17), "#cbc7e6", INK, 5); c.fillStyle = INK; for (const X of [-11, 4]) { c.beginPath(); c.arc(X, -45, 3.4, 0, TAU); c.fill(); } shape(c, ell(-6, -36, 4.5, 3.5), "#ff6b8a", null);
    });
  });
}
/** Bettdecke: liegt mit umgeschlagenem Saum auf dem Bauch und läuft über beide Beine zu den Füßen */
function decke(c, R1, A) {
  const x0 = 1092, y0 = kamm(x0, A) - 2, ys = Math.min(y0 + 4, 262), sa = [1196, auf(1240, FT, A)[1] + 46];
  const oben = f => { f.bezierCurveTo(1130, y0 - 34, 1180, ys - 42, 1244, ys - 26); f.bezierCurveTo(1330, 196, 1400, 262, 1476, 254); f.bezierCurveTo(1550, 226, 1640, 262, 1706, 246); f.quadraticCurveTo(1760, 236, R1 + 40, 240); };
  const p = f => { f.moveTo(x0, y0); oben(f); f.lineTo(R1 + 40, 348); f.bezierCurveTo(1640, 340, 1560, 354, 1480, 346); f.bezierCurveTo(1380, 340, 1290, kamm(1290, A) + 50, ...sa); f.closePath(); };
  c.save(); c.translate(-4, 12); shape(c, p, "rgba(50,6,60,.35)", null); c.restore();
  shape(c, p, lin(c, 170, 350, [[0, "#6677ec"], [1, "#2d3aa0"]]), INK, 7);
  inside(c, p, () => {
    // zwei Beine unter der Decke
    for (const [x, y, q, z] of [[1250, 236, 1420, 268], [1430, 296, 1640, 268]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + q) / 2, y + 6, q, z); strich(c, 26, "rgba(150,170,255,.3)"); c.save(); c.translate(0, 26); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + q) / 2, y + 6, q, z); strich(c, 9, "rgba(20,22,100,.4)"); c.restore(); }
    for (const [x, y] of [[1330, 262], [1450, 312], [1560, 296], [1680, 306]]) shape(c, K.star(x, y, 7, 16, 5), GELB, INK, 4);
    c.save(); c.translate(0, -11); c.beginPath(); c.moveTo(R1 + 40, 348); c.bezierCurveTo(1640, 340, 1560, 354, 1480, 346); c.bezierCurveTo(1380, 340, 1290, kamm(1290, A) + 50, ...sa); strich(c, 7, "rgba(255,226,140,.75)"); c.restore();
  });
  // umgeschlagener Saum: gleich breites Band quer über den Bauch
  const R = Array.from({ length: 13 }, (_, i) => { const q = i / 12, p = 1 - q; return [p * p * x0 + 2 * p * q * (x0 + 26) + q * q * sa[0], p * p * (y0 - 4) + 2 * p * q * (sa[1] - 6) + q * q * sa[1]]; });
  const um = f => { zug(f, R); f.quadraticCurveTo(sa[0] + 30, sa[1] + 2, sa[0] + 24, sa[1] - 34); [...R].reverse().forEach(([x, y], i) => { const q = 1 - i / 12; f.lineTo(x + 44 - 20 * q, y - 14 - 20 * q); }); f.quadraticCurveTo(x0 + 18, y0 - 32, ...R[0]); f.closePath(); };
  shape(c, um, "#8f9cff", INK, 6.5); inside(c, um, () => { c.save(); c.translate(6, 2); c.beginPath(); zug(c, R); strich(c, 14, "#6373de"); c.restore(); c.save(); c.translate(20, -16); c.beginPath(); zug(c, R); strich(c, 6, "#ffe29a"); c.restore(); });
}
// ---------- Spiel ----------
let torT = 9;   // Zeit seit dem letzten Tor, aus mid für vorn gemerkt
const KALLE = M - 74, NALA = 1378;
/** Ort des Balls: liegt oben, rollt den Hang hinab, wird gestoppt, rollt in die Mulde */
function ballX(t) {
  const u = uhr(t), a = M + 40, b = NALA - 84; if (u < 0.9) return a; if (u < 2.55) return mix(a, b, ((u - 0.9) / 1.65) ** 1.45); if (u < 3.9) return b + Math.sin(u * 20) * 2;
  if (u < 6) { const k = (u - 3.9) / 2.1; return mix(b, a, smooth(k)); } return a + Math.sin((u - 6) * 6) * 30 * Math.exp(-(u - 6) * 2.4) * 1;
}
const steig = (x, A) => Math.atan2(-(hoehe(x + 5, A) - hoehe(x - 5, A)), 10);
const fleck = (c, x, A, w) => at(c, x, G - hoehe(x, A) + 3, steig(x, A), 1, () => { c.fillStyle = "rgba(70,8,64,.42)"; c.beginPath(); c.ellipse(0, 0, w, 9, 0, 0, TAU); c.fill(); });

export default {
  name: "Bauch des Riesen", satz: "Atmet der Riese ein, wird das Feld zum Berg. Atmet er aus, rollt der Ball in die Mulde.",
  zeit: 2,
  arena: {
    bg(b, R) { b.lineJoin = b.lineCap = "round"; zimmer(b, R); },
    mid(c, s) {
      const t = s.t, A = amp(t), l = luft(t); c.save(); c.lineJoin = c.lineCap = "round";
      const g = torT = s.goalT ?? 9, jub = g < 1.6 ? Math.abs(Math.sin(g * 9)) * (1.6 - g) : 0;   // Tor: Blase platzt, ein Auge blinzelt, der Zeh wackelt
      lampe(c, t);
      const w = Math.sin(t * 1.1) * 0.02; fuss(c, 1604, 240, 0.16 - w, -1, false); fuss(c, 1400, 268, -0.1 + w + jub * 0.05, 1, true);
      zelt(c, 1420 + w * 290 + jub * 14, -58 - jub * 34, t);
      riese(c, t, g > 0.15 && g < 1.1); schulter(c, t, A); atembogen(c, A, t); hemd(c, A, false, t, g); decke(c, s.x1 || W + 100, A); arm(c, t, A); kragen(c, t);
      atem(c, t); blase(c, t, g < 0.35 ? g / 0.35 : 1, smooth((g - 0.35) / 1.4));
      c.restore();
    },
  },
  lage(t) {
    const u = uhr(t), A = amp(t), x = ballX(t), n = NALA + (u > 2.5 && u < 3.9 ? Math.sin(u * 22) * 3 : 0);
    return { p: [{ x: KALLE, h: hoehe(KALLE, A), dir: 1, mood: u > 1 && u < 4 ? "happy" : "" }, { x: n, h: hoehe(n, A), dir: -1, mood: u > 1.2 && u < 4 ? "angry" : "happy" }], b: { x, y: G - hoehe(x, A) - 23, a: (x - M) / 24 } };
  },
  hinten(c, s) {
    const t = s.t, u = uhr(t), A = amp(t), x = ballX(t); c.save(); c.lineJoin = c.lineCap = "round";
    s.p.forEach(p => fleck(c, p.x, A, 52)); fleck(c, x, A, 26);
    // Rollspur
    const rollt = u > 1 && u < 2.55 ? 1 : u > 4.1 && u < 5.9 ? -1 : 0;
    if (rollt) {
      const von = rollt > 0 ? M + 40 : NALA - 84, l = Math.min(Math.abs(x - von), 330), o = [], n = [];
      for (let i = 0; i <= 20; i++) { const q = i / 20, X = x - rollt * l * q, Y = G - hoehe(X, A) - 23, r = 21 * (1 - q) ** 0.8; o.push([X, Y - r]); n.unshift([X, Y + r]); }
      if (l > 8) { shape(c, poly([...o, ...n]), linX(c, x, x - rollt * l, [[0, "rgba(255,255,255,.95)"], [0.5, "rgba(255,236,224,.6)"], [1, "rgba(255,226,214,.12)"]]), null); }
    }
    c.restore();
  },
  vorn(c, s) {
    const t = s.t, u = uhr(t), A = amp(t), N = s.p[1]; c.save(); c.lineJoin = c.lineCap = "round";
    hemd(c, A, true, t, torT);
    if (torT < 1.5) { const g = torT, [x, y] = auf(M + 98, 776, A); knopf(c, x + 130 * g * (1.5 - g), y - 1000 * g * (1.5 - g), 30, g * 12); }   // er kichert im Schlaf, der Knopf hüpft hoch und landet wieder
    if (u > 1.5 && u < 3.9) { // Nala stemmt sich dagegen
      const k = K.back((u - 1.5) / 0.25); for (const [dx, dy, r, q] of [[60, -66, 0.7, 12], [80, -30, 1.1, 10]]) at(c, N.x + dx, N.y + dy, r, k, () => shape(c, f => { f.moveTo(0, -q * 1.9); f.bezierCurveTo(q * 1.2, 0, q, q * 1.2, 0, q * 1.2); f.bezierCurveTo(-q, q * 1.2, -q * 1.2, 0, 0, -q * 1.9); }, "#8fdcff", INK, 5));
    }
    c.restore();
  },
};
