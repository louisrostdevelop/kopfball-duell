// Die Riesenrübe: Schütze, Gegner, Ziege, Gans und Dackel ziehen vergeblich. Dann nimmt die winzige Maus eine Pfote dazu, und
// die haushohe Rübe springt mit dem Ball im Mund aus dem Rasen. Der Ruck reißt die ganze Kette in einem
// großen Bogen durch die Luft, von der Rübe bis zur Maus. Nur die steht am Boden und hält alle an einem Dackelschwanz fest.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rohr, shape, smooth, star, strich } = K;
const back = k => Math.max(0, K.back(k));
const L = 5, MAG = "#d92b86", MAGD = "#96135f", MAGL = "#ff74b4", WEISSR = "#fff0f4", BL = "#58bf3c", BLD = "#2c8a37", BLL = "#a5e664", ERDE = "#6b3f26", ERDED = "#3f2318", ERDEL = "#9c6338";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 15) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);
const RX = 190, PLOPP = 0.92, GRIFF = 0.74, MX = 1172;                   // Loch, die Rübe kommt, die Maus packt zu, Platz der Maus

// ---------- Gesichter der Tiere: k 0 verkniffen, 1 verdutzt ----------
function tierauge(c, x, y, r, k, ri = 1) {
  if (k > 0.5) { shape(c, ell(x, y, r * 1.15, r * 1.25), "#fff", INK, 4); fleck(c, x + 1.5 * ri, y, r * 0.42, r * 0.46, INK); return; }
  c.beginPath(); c.moveTo(x - r * ri, y - r * 0.8); c.lineTo(x + r * 0.8 * ri, y); c.lineTo(x - r * ri, y + r * 0.8); strich(c, 4.5, INK);
}
const rot = (c, x, y, r, k) => { if (k < 0.5) fleck(c, x, y, r, r * 0.72, "rgba(255,70,80,.55)"); };

// Alle Tiere schauen nach +x, Füße auf y = 0
function ziege(c, k, t) {
  const F = "#f4ead9", D = "#cdb79b", b = k > 0.5;
  const bein = (x, x2, col) => rohr(c, q => { q.moveTo(x, -42); q.lineTo(x2, -7); }, 15, col), huf = x => form(c, box(x - 10, -11, 21, 13, 4), "#4b3a4a", null, 4);
  for (const [x, a] of [[-26, -70], [44, 84]]) { bein(x, b ? a : x + 16, D); huf(b ? a : x + 16); }
  form(c, q => { q.moveTo(-54, -78); q.quadraticCurveTo(-88, -104, -84, -76); q.quadraticCurveTo(-76, -62, -52, -62); }, F);
  form(c, q => { q.moveTo(-60, -58); q.bezierCurveTo(-64, -96, -20, -98, 14, -92); q.quadraticCurveTo(34, -112, 44, -134); q.lineTo(86, -108); q.quadraticCurveTo(72, -70, 58, -42); q.bezierCurveTo(30, -18, -56, -18, -60, -58); q.closePath(); }, F, () => { fleck(c, 0, -20, 80, 20, D); fleck(c, -26, -80, 24, 15, "#b98a5e", 0.2); });
  for (const [x, a] of [[-46, -96], [22, 100]]) { bein(x, b ? a : x + 18, F); huf(b ? a : x + 18); }
  at(c, 66, -128, b ? -0.5 : 0.12, 1.12, () => {
    for (const x of [-10, 6]) form(c, q => { q.moveTo(x - 7, -18); q.quadraticCurveTo(x - 10, -58, x - 44, -58); q.quadraticCurveTo(x - 16, -48, x + 8, -20); }, "#a88a5c", null, 4.5);
    form(c, q => { q.moveTo(28, 22); q.quadraticCurveTo(26, 50, 12, 58); q.quadraticCurveTo(6, 40, 8, 20); }, "#fff", null, 4.5);
    form(c, q => { q.moveTo(-24, -8); q.quadraticCurveTo(-14, -32, 12, -24); q.quadraticCurveTo(48, -12, 56, 6); q.quadraticCurveTo(58, 24, 38, 26); q.quadraticCurveTo(-4, 34, -22, 14); q.closePath(); }, F, () => { fleck(c, 52, 8, 17, 20, "#eba9a4"); rot(c, 14, 12, 14, k); });
    form(c, q => { q.moveTo(-18, -8); q.quadraticCurveTo(-46, -14, -56, b ? -30 : 10); q.quadraticCurveTo(-30, 14, -14, 4); }, D, null, 4.5);
    tierauge(c, 12, -6, 9, k); c.beginPath(); c.moveTo(54, 14); c.quadraticCurveTo(44, b ? 10 : 20, 30, 16); strich(c, 4, INK); fleck(c, 50, 2, 3, 3, INK);
  });
}
function gans(c, k, t) {
  const b = k > 0.5, F = "#ffffff", D = "#c5d4ea", O = "#ff9a1f";
  for (const x of [-14, 12]) { rohr(c, q => { q.moveTo(x, -30); q.lineTo(x + (b ? 6 : 14), -5); }, 7, O); form(c, poly([[x + 6, -10], [x + 38, -2], [x + 8, 4]]), O, null, 4); }
  form(c, q => { q.moveTo(-72, -96); q.quadraticCurveTo(-52, -66, -24, -84); q.bezierCurveTo(0, -98, 36, -100, 48, -70); q.bezierCurveTo(56, -26, 4, -14, -26, -26); q.bezierCurveTo(-60, -38, -72, -66, -72, -96); q.closePath(); }, F, () => fleck(c, -8, -20, 74, 20, D));
  const hx = b ? 64 : 74, hy = b ? -158 : -112, hals = q => { q.moveTo(30, -72); b ? q.bezierCurveTo(60, -90, 16, -124, hx - 6, hy + 4) : q.quadraticCurveTo(46, -100, hx - 6, hy + 2); };
  c.beginPath(); hals(c); strich(c, 33, INK); strich(c, 23, F); shape(c, ell(24, -72, 18, 20), F, null);
  for (const w of b ? [-0.9, -0.5] : [0.1]) at(c, 14, -72, w, 1, () => form(c, q => { q.moveTo(10, -12); q.quadraticCurveTo(-34, -30, -78, -8); q.quadraticCurveTo(-62, 0, -66, 8); q.quadraticCurveTo(-44, 6, -44, 18); q.quadraticCurveTo(0, 28, 10, -12); }, "#eef4ff", () => fleck(c, -30, 20, 50, 12, D)));
  at(c, hx, hy, b ? -0.35 : 0.1, 1.1, () => {
    if (b) form(c, poly([[14, 4], [48, 16], [12, 16]]), "#d9630c", null, 4);
    form(c, q => { q.moveTo(12, -10); q.quadraticCurveTo(34, -6, 50, 2); q.quadraticCurveTo(40, 10, 12, 9); q.closePath(); }, O, () => fleck(c, 28, -8, 20, 4, "#ffd07a"), 4.5);
    form(c, ell(0, -2, 21, 19), F, () => rot(c, 4, 9, 11, k)); tierauge(c, 5, -6, 7.5, k);
  });
}
function dackel(c, k, t) {
  const F = "#a4562a", D = "#6d3318", b = k > 0.5, w = Math.sin(t * 20) * 2 * (1 - k);
  rohr(c, q => { q.moveTo(-74, -48); q.quadraticCurveTo(-100, -56, -134, -58 - w); }, 9, F);
  const bein = (x, dx, col) => { rohr(c, q => { q.moveTo(x, -28); q.lineTo(x + dx, -7); }, 14, col); form(c, ell(x + dx + 5, -5, 13, 8), "#e0a064", null, 4); };
  bein(-54, b ? -20 : 10, D); bein(44, b ? 26 : 10, D);
  form(c, q => { q.moveTo(-80, -44); q.quadraticCurveTo(-78, -68, -40, -64); q.quadraticCurveTo(10, -58, 40, -68); q.lineTo(78, -84); q.lineTo(88, -50); q.quadraticCurveTo(74, -20, 44, -20); q.quadraticCurveTo(-10, -26, -52, -20); q.quadraticCurveTo(-82, -22, -80, -44); q.closePath(); }, F, () => { fleck(c, 0, -18, 90, 12, "#e0a064"); });
  bein(-62, b ? -26 : 12, F); bein(30, b ? 34 : 12, F);
  at(c, 62, -68, 0.1, 1, () => { c.beginPath(); c.moveTo(-10, -16); c.lineTo(8, 16); strich(c, 17, INK); strich(c, 8, "#ffd62e"); });
  at(c, 86, -86, b ? -0.5 : 0.05, 1.12, () => {
    form(c, q => { q.moveTo(-22, 2); q.bezierCurveTo(-24, -30, 10, -32, 22, -14); q.quadraticCurveTo(50, -10, 62, -2); q.quadraticCurveTo(66, 12, 50, 14); q.quadraticCurveTo(10, 24, -10, 20); q.quadraticCurveTo(-22, 16, -22, 2); q.closePath(); }, F, () => { fleck(c, 36, 16, 36, 11, "#e0a064"); rot(c, 18, 7, 12, k); });
    fleck(c, 60, -2, 8, 7, INK); tierauge(c, 12, -9, 7.5, k);
    at(c, -8, -14, b ? 2.3 : 0.25, 1, () => form(c, q => { q.moveTo(-10, -4); q.bezierCurveTo(-26, 24, -20, 50, -2, 48); q.bezierCurveTo(16, 44, 14, 10, 10, -4); q.closePath(); }, D, null, 4.5));
  });
}
/** Maus mit Stirnband: zieht lässig mit einer Pfote nach +x, die andere in der Hüfte */
function maus(c, t, zug, stolz) { // stolz 0..1: die Zugpfote geht nach oben
  const F = "#c3ccdf", D = "#8791b0", RO = "#ff9fb0", band = "#ff3d4d";
  rohr(c, q => { q.moveTo(-20, -16); q.bezierCurveTo(-66, 4, -78, -44, -52, -62 + Math.sin(t * 6) * 4); }, 6, RO);
  for (const x of [-18, 18]) form(c, ell(x + 5, -5, 19, 9), RO, null, 5);
  form(c, q => { q.moveTo(-30, -28); q.bezierCurveTo(-34, -88, 36, -88, 32, -28); q.bezierCurveTo(32, 0, -30, 0, -30, -28); q.closePath(); }, F, () => { fleck(c, 6, -28, 18, 25, "#f2f5fc"); fleck(c, -28, -20, 12, 40, D); }, 6);
  // Hand in der Hüfte
  rohr(c, q => { q.moveTo(-22, -58); q.quadraticCurveTo(-62, -52, -34, -28); }, 11, F);
  { const hx = mix(64, 76, stolz), hy = mix(-62 - zug * 3, -112, stolz), arm = () => { c.beginPath(); c.moveTo(20, -56); c.quadraticCurveTo(mix(40, 62, stolz), mix(-60, -58, stolz), hx, hy); }; arm(); strich(c, 23, INK); shape(c, ell(mix(38, 50, stolz), mix(-60, -66, stolz), 9 + 6 * stolz), F, INK, 5); arm(); strich(c, 13, F); }
  at(c, -6 * stolz, -100, mix(-0.06, -0.2, stolz), 1.06, () => {
    form(c, ell(-34, -36, 29, 30), F, () => fleck(c, -33, -34, 18, 19, RO), 6);
    form(c, q => { q.moveTo(-36, 0); q.bezierCurveTo(-40, -46, 30, -48, 36, -12); q.quadraticCurveTo(54, -4, 56, 6); q.quadraticCurveTo(46, 26, 6, 27); q.quadraticCurveTo(-32, 26, -36, 0); q.closePath(); }, F, () => { fleck(c, 14, 24, 36, 12, "#f2f5fc"); c.beginPath(); c.moveTo(-46, -12); c.quadraticCurveTo(0, -36, 48, -22); strich(c, 21, INK); strich(c, 13, band); }, 6);
    const w = Math.sin(t * 12) * 0.2; for (const r of [0.35, -0.15]) at(c, -38, -12, r + w, 1.1, () => form(c, poly([[4, -6], [-34, -13], [-26, 0], [-34, 10], [4, 6]]), band, null, 5));
    form(c, ell(20, -42, 25, 27), F, () => fleck(c, 21, -40, 15, 16, RO), 6);
    for (const x of [5, 30]) { shape(c, ell(x, -2, 10.5, 11), "#fff", INK, 4.5); fleck(c, x + 2, 2, 5, 5, INK); inside(c, ell(x, -2, 10.5, 11), () => { c.fillStyle = D; c.fillRect(x - 14, -18, 28, 14); }); c.beginPath(); c.moveTo(x - 11, -4); c.lineTo(x + 11, -4); strich(c, 4.5, INK); }
    fleck(c, 55, 5, 8, 7, "#e8485a"); c.beginPath(); c.moveTo(44, 13); c.quadraticCurveTo(28, 25, 15, 13); strich(c, 4.5, INK);
  });
  shape(c, ell(mix(66, 76, stolz), mix(-62 - zug * 3, -114, stolz), 13, 12), RO, INK, 5);
}
/** Eigener Lichtkegel für die Kleinste */
function kegel(c, x, k) {
  if (k <= 0) return; c.save(); c.globalAlpha *= k;
  c.beginPath(); c.moveTo(x - 40, -640); c.lineTo(x + 40, -640); c.lineTo(x + 128, 4); c.quadraticCurveTo(x, 46, x - 128, 4); c.closePath(); c.fillStyle = lin(c, -640, 10, [[0, "rgba(255,250,215,0)"], [0.3, "rgba(255,248,200,.36)"], [1, "rgba(255,244,170,.92)"]]); c.fill();
  c.beginPath(); c.ellipse(x, 6, 128, 24, 0, 0, TAU); c.fillStyle = "#fff8c9"; c.fill(); c.restore();
}

// ---------- Rübe ----------
function blatt(c, w, l, br, k, col = BL) {
  at(c, 0, -84, w, k, () => {
    rohr(c, q => { q.moveTo(0, 10); q.quadraticCurveTo(w * -14, -l * 0.3, 0, -l * 0.5); }, 13, "#ffd3e6");
    form(c, q => { q.moveTo(0, -l * 0.22); for (const e of [1, -1]) { const y = f => -l * f; if (e > 0) { q.quadraticCurveTo(br * 0.5, y(0.2), br * 0.62, y(0.36)); q.quadraticCurveTo(br * 1.05, y(0.4), br * 0.95, y(0.58)); q.quadraticCurveTo(br * 1.12, y(0.74), br * 0.7, y(0.84)); q.quadraticCurveTo(br * 0.5, y(1), 0, y(1.02)); } else { q.quadraticCurveTo(-br * 0.5, y(1), -br * 0.7, y(0.84)); q.quadraticCurveTo(-br * 1.12, y(0.74), -br * 0.95, y(0.58)); q.quadraticCurveTo(-br * 1.05, y(0.4), -br * 0.62, y(0.36)); q.quadraticCurveTo(-br * 0.5, y(0.2), 0, y(0.22)); } } q.closePath(); }, col, () => {
      c.fillStyle = "rgba(12,70,40,.28)"; c.fillRect(0, -l * 1.1, br * 1.3, l); c.beginPath(); c.moveTo(0, -l * 0.2); c.lineTo(0, -l * 0.95); for (const f of [0.42, 0.6, 0.76]) for (const e of [-1, 1]) { c.moveTo(0, -l * f); c.lineTo(e * br * 0.62, -l * (f + 0.12)); } strich(c, 5, BLL);
    });
  });
}
const schopf = (c, k, t, z) => { const v = Math.sin(t * 26) * 0.03 * z; blatt(c, -0.72 + v, 150, 40, k, BLD); blatt(c, 0.78 + v, 150, 40, k, BLD); blatt(c, -0.36 - v, 184, 46, k); blatt(c, 0.42 + v, 178, 46, k); blatt(c, 0.03, 204, 48, k, "#6bd146"); };
const leib = q => { q.moveTo(0, -92); q.bezierCurveTo(60, -110, 138, -76, 136, 0); q.bezierCurveTo(134, 74, 62, 96, 34, 126); q.bezierCurveTo(16, 146, 12, 172, -8, 204); q.bezierCurveTo(-12, 168, -20, 142, -38, 124); q.bezierCurveTo(-70, 94, -134, 70, -136, 0); q.bezierCurveTo(-138, -76, -60, -110, 0, -92); q.closePath(); };
function ruebe(c, s, t, frei, kb, z) {
  schopf(c, kb, t, z);
  if (frei > 0) for (const [x, y, a, b] of [[-92, 70, -126, 96], [94, 68, 128, 98], [-24, 146, -52, 160], [16, 144, 44, 164]]) rohr(c, q => { q.moveTo(x, y); q.quadraticCurveTo(a, y + 6, a, b); }, 5, "#ffd9e4");
  form(c, leib, MAG, () => {
    c.fillStyle = lin(c, 40, 130, [[0, "#ffc4da"], [0.5, WEISSR], [1, "#ffdbe4"]]); c.beginPath(); c.moveTo(-150, 48); for (let i = 0; i <= 10; i++) c.quadraticCurveTo(-150 + i * 30 - 15, i % 2 ? 24 : 66, -150 + i * 30, 46 + (i % 3) * 5); c.lineTo(150, 220); c.lineTo(-150, 220); c.fill();
    c.globalAlpha *= 0.55; c.beginPath(); c.moveTo(160, -100); c.bezierCurveTo(116, -40, 128, 60, 20, 130); c.lineTo(0, 220); c.lineTo(180, 220); c.closePath(); c.fillStyle = MAGD; c.fill(); c.globalAlpha /= 0.55;
    fleck(c, -78, -48, 34, 20, MAGL, -0.75); fleck(c, -106, -8, 10, 15, MAGL, 0.15);
    c.beginPath(); for (const [x, y, w] of [[30, -78, 40], [62, -58, 38], [-30, -76, 30], [-16, 112, 32], [8, 132, 22], [20, 100, 28]]) { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + 9, x + w / 2, y); } strich(c, 4, "rgba(120,10,80,.5)");
  }, 6);
  if (frei < 0.05) return;
  // verdutztes Gesicht, Ball im Mund; es bleibt aufrecht, auch wenn die Rübe schräg hängt
  c.save(); c.rotate(-0.5 * frei); c.translate(0, -4);
  for (const x of [-44, 40]) { shape(c, ell(x, -24, 25, 29), "#fff", INK, L); fleck(c, x + (x < 0 ? 6 : -6), -15, 9, 10, INK); fleck(c, x + (x < 0 ? 9 : -3), -19, 3.4, 3.4, "#fff"); }
  c.beginPath(); c.moveTo(-74, -62); c.quadraticCurveTo(-54, -82, -28, -70); c.moveTo(70, -62); c.quadraticCurveTo(50, -80, 24, -70); strich(c, 9, INK);
  for (const x of [-90, 86]) fleck(c, x, 14, 18, 12, "rgba(255,150,190,.8)");
  form(c, ell(-2, 46, 46, 42), "#6d1038", null, 6); drawBall(c, s.skin, -2, 46, 35, 0.5);
  c.restore();
}

// ---------- Loch ----------
function risse(c, k) {
  const R = [[[-60, 6], [-120, 16], [-150, 4], [-210, 18]], [[50, 10], [100, 30], [150, 18], [230, 34], [300, 24]], [[-20, 14], [-40, 36], [-20, 50]], [[70, 0], [140, -12], [190, -4], [250, -16]]];
  c.save(); c.translate(RX, 0); for (const r of R) { c.beginPath(); c.moveTo(...r[0]); const n = (r.length - 1) * k; for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - i + 1); c.lineTo(mix(r[i - 1][0], r[i][0], f), mix(r[i - 1][1], r[i][1], f)); } strich(c, 9, INK); strich(c, 3, ERDEL); } c.restore();
}
function krater(c, k, t) {
  at(c, RX, 14, 0, k, () => {
    // weicher, krümeliger Erdwall aus runden Klumpen
    const K0 = []; for (let i = 0; i < 26; i++) { const w = i / 26 * TAU, [a] = K.streu(i + 40), r = 19 + a * 13; K0.push([Math.cos(w) * 172, Math.sin(w) * 47, r * (0.8 + 0.25 * Math.sin(w))]); }
    const wall = q => { for (const [x, y, r] of K0) { q.moveTo(x + r * 1.25, y); q.ellipse(x, y, r * 1.25, r, 0, 0, TAU); } };
    c.beginPath(); wall(c); strich(c, 12, INK); c.beginPath(); wall(c); c.fillStyle = "#7d4a2a"; c.fill();
    for (const [x, y, r] of K0) fleck(c, x + 2, y - r * 0.32, r * 0.82, r * 0.45, "#a56a3c");
    // Öffnung: durchgehend dunkel, hinten schimmert die Lochwand
    const loch = ell(0, 0, 156, 38); form(c, loch, "#1d0e0a", () => { fleck(c, 0, -30, 170, 32, "#4a2917"); fleck(c, 0, -40, 160, 26, "#663b20"); fleck(c, 0, 26, 130, 26, "#120706"); for (const [x, y] of [[-88, -17], [-22, -25], [62, -22]]) shape(c, ell(x, y, 8, 5), "#c9b49a", INK, 3); }, 5.5);
    for (const [x, y, r] of [[-216, 14, 9], [-190, 44, 7], [204, 34, 10], [232, 10, 6], [96, 66, 7]]) shape(c, ell(x, y, r * 1.2, r), "#8f5932", INK, 4);
  });
}
function wurm(c, k, t) { // empörter Regenwurm zieht mit Köfferchen aus
  if (k < 0.02) return; const w = Math.sin(t * 14) * 3;
  inside(c, q => { q.rect(RX - 220, -300, 440, 330); }, () => at(c, RX + 74, mix(90, 0, k), 0, 1.25, () => {
    const p = q => { q.moveTo(-8, 44); q.bezierCurveTo(-20, 10, 14, -4, 2 + w, -42); };
    c.beginPath(); p(c); strich(c, 36, INK); strich(c, 26, "#ff9a8f"); c.save(); c.translate(5, 0); c.beginPath(); p(c); strich(c, 9, "#e06a70"); c.restore();
    c.beginPath(); for (const [x, y] of [[-10, 14], [-3, 2], [3, -10]]) { c.moveTo(x - 11, y - 2); c.quadraticCurveTo(x, y + 5, x + 12, y); } strich(c, 3, "#c9505c");
    rohr(c, q => { q.moveTo(-6, 0); q.quadraticCurveTo(-26, 2, -34, -10); }, 7, "#ff9a8f"); at(c, -46, 2, -0.12, 1, () => { rohr(c, q => { q.moveTo(-9, -14); q.quadraticCurveTo(0, -28, 9, -14); }, 3, "#ffd62e"); form(c, box(-23, -14, 46, 31, 6), "#3f7fd6", () => { c.fillStyle = "#ffd62e"; c.fillRect(-15, -20, 6, 50); c.fillRect(9, -20, 6, 50); }, 4.5); });
    for (const e of [-6, 8]) { shape(c, ell(e + w, -44, 7, 8), "#fff", INK, 3.5); fleck(c, e + w + 2, -46, 3, 3, INK); }
    c.beginPath(); c.moveTo(-14 + w, -58); c.lineTo(-1 + w, -52); c.moveTo(17 + w, -58); c.lineTo(4 + w, -52); c.moveTo(-3 + w, -27); c.quadraticCurveTo(2 + w, -33, 8 + w, -27); strich(c, 4.5, INK);
  }));
}
const dreck = (c, t) => { const u = t - PLOPP; if (u < 0) return; for (let i = 0; i < 22; i++) { const [a, b] = K.streu(i + 1), vx = (a - 0.5) * 760, vy = -720 - b * 620, x = RX + (a - 0.5) * 170 + vx * u, y = vy * u + 1500 * u * u; if (y > 18) continue; const r = 6 + (i % 4) * 4; at(c, x, y, u * 9 + i, 1, () => form(c, poly([[-r, -r * 0.6], [r * 0.3, -r], [r, 0], [r * 0.4, r * 0.8], [-r * 0.8, r * 0.7]]), i % 3 ? ERDE : i % 2 ? ERDEL : BL, null, 4)); } };

// ---------- Die Kette ----------
// Beim Ruck hängen alle an einem Bogen (P0 = Mauspfote, P2 = Rübenblätter). Jedes Tier hat Schwanz (T) und Maul (M) als Haken.
const HAKEN = { dackel: [[-134, -58], [147, -119]], gans: [[-72, -96], [116, -175]], ziege: [[-84, -88], [123, -150]] };
function kurve(P0, P1, P2) {
  const p = [], l = [0]; for (let i = 0; i <= 60; i++) { const u = i / 60, v = 1 - u; p.push([v * v * P0[0] + 2 * u * v * P1[0] + u * u * P2[0], v * v * P0[1] + 2 * u * v * P1[1] + u * u * P2[1]]); if (i) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); }
  return f => { const z = clamp(f, 0, 1) * l[60]; let i = 1; while (i < 60 && l[i] < z) i++; const k = (z - l[i - 1]) / (l[i] - l[i - 1]); return [mix(p[i - 1][0], p[i][0], k), mix(p[i - 1][1], p[i][1], k)]; };
}
const wink = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Tier vom Boden (x, dreh, gr) an den Bogen (A Schwanz, B Maul) bringen; kopf = am Ende Beine nach oben */
function haengen(c, [T, Mu], x, dreh, gr, A, B, u, uw, kopf, fn) {
  const mx = (T[0] + Mu[0]) / 2, my = (T[1] + Mu[1]) / 2, co = Math.cos(dreh), si = Math.sin(dreh), gx = x - co * mx * gr - si * my * gr, gy = -si * mx * gr + co * my * gr;
  const dx = -(Mu[0] - T[0]), dy = (Mu[1] - T[1]) * (kopf ? -1 : 1), w = wink(Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(dy, dx)), z = Math.hypot(B[0] - A[0], B[1] - A[1]) / Math.hypot(dx, dy);
  const g = mix(gr, z, uw), rolle = kopf ? Math.cos(uw * Math.PI) : 1;
  at(c, mix(gx, (A[0] + B[0]) / 2, u), mix(gy, (A[1] + B[1]) / 2, u), dreh + wink(w - dreh) * uw, 1, () => { c.scale(-g, g * (Math.abs(rolle) < 0.15 ? 0.15 : rolle)); c.translate(-mx, -my); fn(); });
}
const wolke = (c, x, y, r) => { const p = q => { for (const [a, b, d] of [[-1.1, 0, 0.62], [-0.35, -0.42, 0.85], [0.55, -0.2, 0.75], [1.25, 0.05, 0.5]]) { q.moveTo(x + a * r + d * r, y + b * r); q.arc(x + a * r, y + b * r, d * r, 0, TAU); } }; c.beginPath(); p(c); c.fillStyle = "#fff"; c.fill(); fleck(c, x, y + r * 0.4, r * 1.2, r * 0.22, "#d5ecd6"); };

export default {
  name: "Die Riesenrübe", satz: "Alle ziehen und ziehen. Erst als die Maus mitmacht, kommt die Rübe heraus.",
  momente: [0.3, 0.79, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 372, ball: true, react: { opp: "ruebeWeg", me: "ruebeWeg" }, reaktionen: { ruebeWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) {
      const k = smooth((s.t - PLOPP) / 0.12) * aus(s, 0.24); if (k < 0.01) return;
      c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, -300, 345, [[0, "rgba(12,18,70,.78)"], [0.9, "rgba(12,18,70,.74)"], [1, "rgba(12,18,70,0)"]]); c.fillRect(-900, -900, W + 1800, 1245); c.restore();
      feld(c, s, () => { c.globalAlpha *= k; at(c, 235, -250, s.t * 0.25, 1, () => { c.beginPath(); for (let i = 0; i < 14; i++) { const w = i * TAU / 14; c.moveTo(0, 0); c.lineTo(Math.cos(w) * 640, Math.sin(w) * 640); c.lineTo(Math.cos(w + 0.2) * 640, Math.sin(w + 0.2) * 640); } const g = c.createRadialGradient(0, 0, 60, 0, 0, 620); g.addColorStop(0, "rgba(255,240,150,.95)"); g.addColorStop(1, "rgba(255,240,150,0)"); c.fillStyle = g; c.fill(); }); glow(c, 235, -250, 380, "255,226,120", 0.8); });
    },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), O = ort(s, 1 - s.i), p = eo((t - PLOPP) / 0.2), f = i => back((t - PLOPP - i * 0.012) / 0.2), uw = i => smooth((t - PLOPP - i * 0.012) / 0.17), b = i => (uw(i) > 0.35 ? 1 : 0);
      K.einmal(s, "spross", 0.1, () => { a.shake(8); K.staub(s, a, RX, 90, 10, "rgba(150,95,60,.8)"); });
      K.einmal(s, "plopp", PLOPP, () => { a.shake(20); K.staub(s, a, RX, 190, 22, "rgba(150,95,60,.85)"); });
      K.einmal(s, "griff", GRIFF, () => a.shake(4));
      const kommt = i => eo((t - 0.2 - i * 0.075) / 0.2), zieht = smooth((t - 0.34) / 0.1), ruck = Math.sin(t * 24) * 0.04 * zieht * (1 - p), lehn = 0.27 * zieht + ruck;
      const TIER = 0.84;                                                  // so groß sind die Tiere neben den Spielern
      feld(c, s, () => {
        const z = mix(mix(1, 0.86, smooth((t - 0.38) / 0.24)), 1, p); c.scale(z, z);
        c.globalAlpha *= aus(s, 0.2);
        const kr = smooth((t - 0.45) / 0.4); if (kr > 0) risse(c, kr);
        if (p > 0) { krater(c, Math.min(1, 0.6 + p * 0.45), t); }
        const spross = back((t - 0.08) / 0.2), schweb = Math.sin((t - 1) * 7) * 6 * p;
        const rx = mix(RX, 224, p), ry = mix(104 - 26 * smooth((t - 0.5) / 0.35), -262, back((t - PLOPP) / 0.24)) + schweb, rr = mix(0.2 + lehn * 0.5, 0.86, back((t - PLOPP) / 0.3));
        if (p > 0) K.schatten(c, RX + 10, 120, 0.25, 14);
        if (p > 0) dreck(c, t);
        const zeichne = () => at(c, rx, ry - 26 * p, rr, 1 + 0.2 * p, () => ruebe(c, s, t, p, Math.max(0.01, spross), 1 - p));
        if (p < 0.35) { inside(c, q => { q.rect(-600, -900, 2600, 906); }, zeichne); form(c, q => { q.moveTo(RX - 160, 14); for (let i = 0; i <= 10; i++) q.quadraticCurveTo(RX - 160 + i * 32 - 16, -18 - Math.sin(i / 10 * Math.PI) * 14, RX - 160 + i * 32, i === 10 ? 14 : -6 - Math.sin(i / 10 * Math.PI) * 6); q.quadraticCurveTo(RX, 40, RX - 160, 14); }, ERDE, () => fleck(c, RX, -16, 130, 12, ERDEL)); }
        else { wurm(c, smooth((t - 1) / 0.12), t); zeichne(); }

        // Bogen: von der Mauspfote über alle hinweg bis in die Blätter
        const X = [372, 520, 690, 852, 1015], sw = Math.sin((t - 1) * 9) * 9, bg = kurve([MX - 78, -118], [MX - 14, -618 + sw], [rx + 214, ry - 26 * p - 196]);
        const mk = smooth((t - 0.56) / (GRIFF - 0.56)), halt = smooth((t - GRIFF) / 0.06);
        kegel(c, mix(MX + 12, MX, p), mix(0.75 * halt, 1, p));
        // Staub, wo eben noch alle standen, und Schwunglinien außen am Bogen
        if (p > 0) { const u = (t - PLOPP) / 0.5; c.save(); c.globalAlpha *= clamp(1.25 - u, 0, 0.9); for (const [x, r] of [[520, 17], [585, 30], [735, 20], [880, 33], [945, 18]]) wolke(c, x + (x - 700) * 0.12 * u, 2 - u * 16, r * (0.6 + 0.6 * eo(u * 2))); c.restore(); for (const x of [470, 620, 760, 890]) K.schatten(c, x, 48 * p, 0.16, 6); }
        if (uw(2) > 0.6) for (const [a0, a1, d] of [[0.07, 0.18, 66], [0.1, 0.16, 90], [0.26, 0.39, 62], [0.29, 0.36, 88], [0.56, 0.64, 92]]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const v = mix(a0, a1, i / 8), P = bg(v), Q = bg(v + 0.01), l = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1; c[i ? "lineTo" : "moveTo"](P[0] - (Q[1] - P[1]) / l * d, P[1] + (Q[0] - P[0]) / l * d); } strich(c, 6, "rgba(255,255,255,.85)"); }
        const tier = (i, art, f0, f1, kopf, fn) => {
          const k = kommt(i); if (k <= 0) return; const x = mix(X[i] + 900, X[i], k); if (p < 0.4) K.schatten(c, x, 72, 0.26, 4);
          c.save(); c.translate(0, -Math.abs(Math.sin(k * 9)) * 26 * (1 - k)); haengen(c, HAKEN[art], x, lehn * 0.75 * (1 - uw(i)), TIER, bg(f0), bg(f1), f(i), uw(i), kopf, () => fn(c, b(i), t)); c.restore();
        };
        // Maus: tritt erst ganz zum Schluss dazu und bleibt als Einzige stehen
        if (mk > 0) { const mx = mix(mix(1560, 1192, mk), MX, p); K.schatten(c, mx, 52, 0.32, 5); at(c, mx, -Math.abs(Math.sin(mk * 9)) * 22 * (1 - mk), 0, mix(0.92, 1.04, p), () => { c.scale(-1, 1); maus(c, t, Math.sin(t * 24) * (1 - p) * halt, uw(4)); }); }
        tier(4, "dackel", 0, 0.262, 0, dackel); tier(3, "gans", 0.25, 0.435, 0, gans); tier(2, "ziege", 0.425, 0.625, 1, ziege);
        // Pfote umschließt den Dackelschwanz
        if (halt > 0.5) { const m = mix(1192 - 66 * 0.92, MX - 76 * 1.04, uw(4)), n = mix(-62 * 0.92 - Math.sin(t * 24) * (1 - p) * 3, -114 * 1.04, uw(4)); shape(c, ell(m, n, 13, 14), "#ff9fb0", INK, 5); }
        if (p > 0.6) { const g = back((t - PLOPP - 0.16) / 0.12); for (const [x, y, r] of [[MX + 78, -168, 17], [MX + 100, -112, 11], [MX - 104, -40, 12]]) if (g > 0) shape(c, star(x, y, r * 0.4 * g, r * g, 4), "#fffbe0", INK, 4); }
        // Federn trudeln innen am Bogen herunter
        if (t > PLOPP + 0.14) for (let i = 0; i < 4; i++) { const u = t - PLOPP - 0.14; at(c, 900 - i * 34 + Math.sin(t * 6 + i) * 14, -236 + (i % 2) * 44 + u * 160, i + Math.sin(t * 5 + i), 1, () => form(c, q => { q.moveTo(-20, 0); q.quadraticCurveTo(0, -13, 20, 0); q.quadraticCurveTo(0, 13, -20, 0); }, "#fff", null, 3.5)); }
        const col = team(1 - s.i), u1 = f(1), u0 = f(0), w1 = uw(1), w0 = uw(0), k1 = smooth((t - 0.06) / 0.22), k0 = smooth((t - 0.1) / 0.16);
        const G1 = bg(0.725), G0 = bg(0.885), ox = mix(mix(O, X[1], k1), G1[0], u1), oy = mix(-57, G1[1], u1), sx = mix(mix(S, X[0], k0), G0[0], u0), sy = mix(-59, G0[1], u0);
        if (p < 0.4) { K.schatten(c, ox, 54, 0.28, 3); K.schatten(c, sx, 60, 0.32, 3); }
        // Gegner: beim Ziehen am Schützen, im Flug hält er dessen Schuh fest; die Ziege hängt an seinem Ärmel
        const zv = bg(0.632);
        if (b(1)) { rohr(c, q => { q.moveTo(ox + 34, oy - 4); q.lineTo(zv[0] - 6, zv[1]); }, 15, col); hand(c, zv[0], zv[1], 16); }
        else if (zieht > 0.5) { rohr(c, q => { q.moveTo(ox + 38, oy + 12); q.lineTo(ox + 76, oy - 6); }, 14, col); hand(c, ox + 82, oy - 8); }
        const dreher = lehn + 0.04;
        at(c, ox, oy + 57 * (1 - w1), mix(dreher, -0.5, w1), mix(1, 1.08, w1), () => { c.translate(0, -57 * (1 - w1));
          drawWornShoe(c, undefined, mix(-9, 10, w1), mix(49, 56, w1), 22, -1, col, 0.3 * w1, 0);
          drawHead(c, s.gegner, 0, 0, 55, { dir: -1, mood: b(1) ? "sad" : zieht > 0.5 ? "angry" : "", look: b(1) ? Math.PI - 0.9 : Math.PI, t });
          if (zieht > 0.4 && !b(1)) { for (const x of [-26, 20]) fleck(c, x, 17, 15, 10, "rgba(255,50,70,.5)"); }
          if (w1 < 0.5) drawWornShoe(c, undefined, -9, 49, 22, -1, col, 0, 0);
        });
        // Schütze: beide Hände in den Blättern
        const blh = bg(1);
        at(c, sx, sy + 59 * (1 - w0), mix(lehn, -0.42, w0), mix(1, 1.2, w0), () => { c.translate(0, -59 * (1 - w0));
          if (w0 >= 0.5) drawWornShoe(c, undefined, 14, 60, 23, -1, s.col, 0.35, 0);
          drawHead(c, s.ch, 0, 0, 57, { dir: -1, mood: zieht > 0.5 && !b(0) ? "angry" : "happy", look: Math.PI, t });
          if (zieht > 0.4 && !b(0)) for (const x of [-27, 20]) fleck(c, x, 17, 15, 10, "rgba(255,50,70,.5)");
          if (w0 < 0.5) drawWornShoe(c, undefined, -9, 51, 23, -1, s.col, 0, 0);
          if (!b(0) && k0 > 0.6) { rohr(c, q => { q.moveTo(-36, 23); q.lineTo(-86, 9); }, 14, s.col); rohr(c, q => { q.moveTo(-36, 9); q.lineTo(-84, -19); }, 14, s.col); hand(c, -90, 9, 16); hand(c, -88, -21, 16); }
        });
        if (b(0)) for (const [dy, hx, hy] of [[-14, 2, -26], [26, 8, 20]]) { rohr(c, q => { q.moveTo(sx - 48, sy + dy); q.quadraticCurveTo(sx - 72, sy + dy + 14, blh[0] + hx, blh[1] + hy); }, 16, s.col); hand(c, blh[0] + hx - 4, blh[1] + hy, 18); }
        // Griff des Gegners liegt vorn auf dem Schützen
        if (b(1)) { const E = [sx + 54, sy + 34]; rohr(c, q => { q.moveTo(ox - 40, oy + 14); q.quadraticCurveTo((ox + E[0]) / 2 - 6, oy + 40, E[0], E[1]); }, 15, col); hand(c, E[0], E[1], 17); }
        else if (zieht > 0.5) { const h = lehn; rohr(c, q => { q.moveTo(ox - 26, -56); q.quadraticCurveTo(ox - 56, -44, sx + 60 + h * 30, -72); }, 14, col); hand(c, sx + 54 + h * 30, -74, 17); }
        // Schweiß in der Ziehphase
        if (zieht > 0.5 && p <= 0) for (const [i, x] of [440, 590, 790, 950].entries()) { const u = (t * 3 + i * 0.3) % 1; at(c, x + u * 26, -138 - u * 34, 0.7, 1 - u * 0.4, () => form(c, q => { q.moveTo(0, -13); q.quadraticCurveTo(11, 4, 0, 8); q.quadraticCurveTo(-11, 4, 0, -13); }, "#a9e6ff", null, 3.5)); }
      });
    },
  },
};
