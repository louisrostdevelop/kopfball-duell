// Wintervorrat: Ein Eichhörnchen zieht den Ball in seinen Baum. Die Rinde klappt auf: Der Ball wird zugedeckt, zwei sind schon eingeweckt, die einzige Nuss steht im Museum.
import * as K from "../kit.js";
const { COL, G, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rohr, shape, smooth, strich } = K;
const L = 5, ROST = "#d9561f", ROSTD = "#a53512", ROSTH = "#f47f36", CREME = "#ffe6c0", RINDE = "#8b4a28", RINDED = "#5d2c1a", RINDEH = "#b06a3a", HOLZ = "#f0bf7a", HOLZD = "#c98a48", HONIG = "#ffd777", MX = 480;
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, rx = 15, ry = 12) => shape(c, ell(x, y, rx, ry), "#fff", INK, 4);

/** Bodenringe der versteckten Spieler: Rasen vor dem Zeichnen merken, danach wieder darüberlegen */
function merken(c, s) {
  const m = c.getTransform(); s.rasen = s.pos.map(x => { const X = Math.floor(m.a * (x - 68) + m.e), Y = Math.floor(m.d * (G - 16) + m.f), w = Math.ceil(m.a * 136), h = Math.ceil(m.d * 40), b = document.createElement("canvas"); b.width = w; b.height = h; b.getContext("2d").drawImage(c.canvas, -X, -Y); return [b, X, Y]; });
}
const ringeWeg = (c, s) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; for (const [b, x, y] of s.rasen || []) c.drawImage(b, x, y); c.restore(); };

// ---------- Eichhörnchen (0,0 = Boden, schaut nach +x) ----------
/** Buschschwanz als grosses S: Mittellinie mit Breiten, Fellzacken aussen, helle Spitze */
function schwanz(c, w) {
  const m = [[8, 2, 12], [-20, 10, 20], [-54, 4, 29], [-80, -26, 32], [-76, -62, 32], [-54, -92, 29], [-48, -122, 27], [-66, -148, 23], [-94, -152, 15], [-112, -138, 5]];
  at(c, -18, -12, w, 0.87, () => {
    const seite = f => m.map(([x, y, b], i) => { const a = m[Math.max(0, i - 1)], e = m[Math.min(m.length - 1, i + 1)], l = Math.hypot(e[0] - a[0], e[1] - a[1]); return [x + f * -(e[1] - a[1]) / l * b, y + f * (e[0] - a[0]) / l * b]; });
    const zug = (q, l) => { for (let i = 1; i < l.length; i++) { const [x, y] = l[i - 1], [X, Y] = l[i]; q.quadraticCurveTo(x, y, (x + X) / 2, (y + Y) / 2); } q.lineTo(...l[l.length - 1]); };
    const p = q => { const A = seite(1), B = seite(-1).reverse(); q.moveTo(...A[0]); zug(q, A); zug(q, B); q.closePath(); };
    form(c, p, "#f0702a", () => {
      const linie = k => { c.beginPath(); const l = m.map(([x, y, b], i) => { const a = m[Math.max(0, i - 1)], e = m[Math.min(m.length - 1, i + 1)], q = Math.hypot(e[0] - a[0], e[1] - a[1]); return [x - (e[1] - a[1]) / q * b * k, y + (e[0] - a[0]) / q * b * k]; }); c.moveTo(...l[0]); zug(c, l); };
      linie(-0.85); strich(c, 20, ROSTD); linie(0.42); strich(c, 11, "#ffa04e");
      fleck(c, -112, -144, 34, 30, CREME);
    }, L + 1);
  });
}
function rumpf(c) {
  form(c, ell(-14, -9, 32, 13), ROSTD); form(c, ell(26, -8, 30, 12), ROST, () => fleck(c, 26, 2, 30, 7, ROSTD));
  form(c, q => { q.moveTo(-10, -76); q.bezierCurveTo(-48, -60, -50, -10, -20, -6); q.lineTo(24, -6); q.bezierCurveTo(46, -16, 42, -60, 24, -78); q.closePath(); }, ROST, () => { fleck(c, -34, -20, 20, 50, ROSTD); fleck(c, 18, -36, 21, 36, CREME); });
}
function kopf(c, { brille, froh, w = 0 } = {}) {
  at(c, 8, -94, w, 1.06, () => {
    // kurze runde Ohren mit dunklen Pinseln
    for (const [x, r] of [[-22, -0.34], [12, 0.12]]) at(c, x, -24, r, 1, () => { shape(c, q => { q.moveTo(-6, -20); q.quadraticCurveTo(-9, -36, -4, -47); q.quadraticCurveTo(-1, -41, 2, -45); q.quadraticCurveTo(8, -34, 7, -20); q.closePath(); }, "#7a2410", INK, 4); form(c, q => { q.moveTo(-14, 8); q.bezierCurveTo(-18, -16, -8, -30, 0, -30); q.bezierCurveTo(9, -30, 18, -16, 14, 8); q.closePath(); }, ROST, () => fleck(c, 1, -6, 7, 13, "#ffb7a0")); });
    form(c, q => { q.moveTo(-38, 2); q.bezierCurveTo(-40, -42, 34, -46, 38, -4); q.bezierCurveTo(54, 2, 50, 34, 22, 36); q.bezierCurveTo(0, 40, -40, 40, -38, 2); q.closePath(); }, ROST, () => { fleck(c, -36, 24, 16, 24, ROSTD); fleck(c, -4, -32, 26, 8, ROSTH, -0.1); fleck(c, 14, 24, 26, 19, CREME); fleck(c, 40, 20, 18, 17, CREME); });
    c.beginPath(); c.arc(8, 19, 17, 0.5, 2.5); strich(c, 4, "#c98a5a"); fleck(c, 1, 17, 8, 6, "rgba(255,90,80,.5)");
    shape(c, box(29, 22, 13, 13, 3), "#fff", INK, 3.5); c.beginPath(); c.moveTo(20, 19); c.quadraticCurveTo(29, 27, 36, 17); c.quadraticCurveTo(41, 25, 46, 19); strich(c, 4, INK); shape(c, ell(38, 8, 8, 6), "#4a1f1a", INK, 3);
    if (froh) { c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(6, -17, 16, -2); strich(c, 6, INK); }
    else { shape(c, ell(8, -7, 10, 12), INK, null); fleck(c, 12, -11, 4, 4.5, "#fff"); }
    if (brille) { c.beginPath(); c.moveTo(-8, -6); c.lineTo(-32, -10); strich(c, 5, INK); for (const x of [36, 8]) { shape(c, ell(x, -4, x > 20 ? 10 : 17, 17), "rgba(215,244,255,.55)", INK, 5); } fleck(c, 9, -2, 7, 8, INK); fleck(c, 12, -5, 3, 3, "#fff"); }
  });
}
const pfote = (c, x0, y0, xm, ym, x1, y1) => { rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo(xm, ym, x1, y1); }, 15, ROST); shape(c, ell(x1, y1, 11, 10), ROSTD, INK, 4); };

// ---------- Baum (0,0 = Fuß, Krone bis -575) ----------
const stamm = q => { q.moveTo(-338, 14); q.bezierCurveTo(-272, -2, -240, -34, -230, -96); q.bezierCurveTo(-216, -190, -222, -270, -206, -400); q.lineTo(206, -400); q.bezierCurveTo(222, -270, 216, -190, 230, -96); q.bezierCurveTo(240, -34, 272, -2, 338, 14); q.quadraticCurveTo(280, 24, 210, 8); q.quadraticCurveTo(100, 22, 0, 10); q.quadraticCurveTo(-100, 22, -210, 8); q.quadraticCurveTo(-280, 24, -338, 14); q.closePath(); };
const furchen = c => { for (const [w, col, l] of [[8, RINDED, [[-192, -300, -190], [-200, -150, -50], [-120, -330, -210], [-60, -250, -170], [70, -330, -200], [128, -230, -120], [190, -310, -200], [202, -160, -50], [-262, -22, 0], [262, -22, 0]]], [6, RINDEH, [[-182, -270, -190], [-108, -300, -220], [84, -300, -210], [142, -200, -130], [-186, -110, -50]]]]) { c.beginPath(); for (const [x, a, b] of l) { c.moveTo(x, a); c.quadraticCurveTo(x + 11, (a + b) / 2, x - 3, b); } strich(c, w, col); } };
const rinde = c => at(c, 0, 0, 0, 1.2, () => form(c, stamm, linX(c, -230, 230, [[0, RINDED], [0.22, RINDE], [0.45, RINDEH], [0.7, RINDE], [1, RINDED]]), () => furchen(c), L + 1), 1.12);
/** Laubbueschel: Wolke mit Blaetterrand. art 0 = nur Umriss (gemeinsame Kontur), sonst Schatten, Farbe, Licht */
function ballen(c, x, y, r, farben, seed, umriss) {
  const z = K.rng(seed), n = Math.round(r / 8), l = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + z(-0.08, 0.08); l.push([x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.8, r * z(0.19, 0.29)]); }
  const p = (e = 0, dx = 0, dy = 0, f = 1) => { c.beginPath(); c.ellipse(x + dx, y + dy, r * 0.92 * f + e, r * 0.86 * f + e, 0, 0, TAU); for (const [a, b, q] of l) { const X = x + dx + (a - x) * f, Y = y + dy + (b - y) * f; c.moveTo(X + q * f + e, Y); c.arc(X, Y, q * f + e, 0, TAU); } };
  if (umriss) { p(L + 2); c.fillStyle = INK; c.fill(); return; }
  const [col, d, h] = farben; p(); c.fillStyle = d; c.fill(); c.save(); p(); c.clip(); p(0, -r * 0.05, -r * 0.15); c.fillStyle = col; c.fill(); p(0, -r * 0.16, -r * 0.36, 0.56); c.fillStyle = h; c.fill();
  for (let i = 0; i < 6; i++) { const a = z(0, TAU), u = r * z(0.35, 0.8); at(c, x + Math.cos(a) * u, y + Math.sin(a) * u, z(-0.9, 0.9), 0.8, () => { c.fillStyle = i % 2 ? h : d; c.beginPath(); c.moveTo(-19, 0); c.quadraticCurveTo(0, -17, 21, 0); c.quadraticCurveTo(0, 17, -19, 0); c.fill(); }); }
  c.restore();
}
const ROT = ["#e85a2a", "#a92f17", "#ff8a48"], ORG = ["#fb8a28", "#c94d16", "#ffb850"], GLB = ["#fbb52c", "#d97a14", "#ffe07a"];
const LAUB = [[0, -532, 62, GLB, 4], [-122, -526, 70, ORG, 5], [116, -528, 72, GLB, 9], [-222, -500, 72, GLB, 13], [232, -500, 66, ORG, 17], [-338, -424, 62, ORG, 41], [338, -430, 72, ROT, 43], [-276, -444, 60, ROT, 23], [272, -452, 56, GLB, 29], [-176, -486, 66, ROT, 31], [172, -490, 72, ROT, 37], [58, -506, 78, ORG, 47], [-58, -504, 86, ROT, 53]];
/** Zwei Aeste, die unter der Krone sichtbar ansetzen */
function aeste(c) {
  for (const f of [-1, 1]) { rohr(c, q => { q.moveTo(f * 214, -300); q.quadraticCurveTo(f * 268, -330, f * 318, -420); }, 36, RINDE); rohr(c, q => { q.moveTo(f * 276, -346); q.quadraticCurveTo(f * 322, -352, f * 352, -392); }, 16, RINDE); c.beginPath(); c.moveTo(f * 236, -322); c.quadraticCurveTo(f * 272, -348, f * 300, -396); strich(c, 7, RINDEH); }
}
/** Eine Krone aus verschieden grossen Bueschel, aussen eine einzige Kontur */
function krone(c, w) {
  at(c, w * 5, 0, w * 0.012, 1, () => { for (const u of [1, 0]) for (const [x, y, r, f, z] of LAUB) ballen(c, x, y, r, f, z, u); });
}
const blatt = (c, x, y, r, col, g = 1) => at(c, x, y, r, g, () => { form(c, q => { q.moveTo(-20, 0); q.quadraticCurveTo(-6, -17, 20, 0); q.quadraticCurveTo(-6, 17, -20, 0); }, col, null, 4); c.beginPath(); c.moveTo(-26, 0); c.lineTo(10, 0); strich(c, 3, INK); });

// ---------- Kammern: oben zwei kleine im Halbdunkel, unten groß und hell das Ballbett ----------
const RAUM = { glas: [-176, -346, 206, 112, 18], nuss: [44, -346, 132, 112, 18], bett: [-176, -222, 352, 214, 24] };
function kammer(c, k, wand, wandD, innen, dunkel = 0) {
  const [x, y, w, h, r] = RAUM[k], p = box(x, y, w, h, r);
  shape(c, p, lin(c, y, y + h, [[0, wand], [1, wandD]]), INK, L + 2); inside(c, p, () => { innen(x, y, w, h); if (dunkel) { c.fillStyle = `rgba(38,14,52,${dunkel})`; c.fillRect(x, y, w, h); } }); shape(c, p, null, INK, L + 1);
}
const boden = (c, x, y, w) => { c.fillStyle = "#9b5528"; c.fillRect(x, y, w, 30); c.fillStyle = "#c97a3c"; c.fillRect(x, y, w, 5); };
function haus(c, s, t) {
  c.fillStyle = HOLZ; c.fillRect(-200, -360, 400, 366); c.beginPath(); for (const x of [-190, 37, 190]) { c.moveTo(x, -350); c.quadraticCurveTo(x + 4, -180, x, 0); } strich(c, 4, HOLZD);
  const ball = (x, y, r, a) => drawBall(c, s.skin, x, y, r, a), zu = back((t - 1.0) / 0.2);
  kammer(c, "glas", "#ffd98a", "#f0963c", (x, y, w, h) => { // zwei Bälle eingeweckt
    const b = y + h - 9; for (const gx of [x + 55, x + 151]) glow(c, gx, b - 44, 74, "255,252,214", 1); boden(c, x, b, w);
    for (const [gx, a, col] of [[x + 55, 0.7, "#e4473a"], [x + 151, 2.1, "#3f9d8c"]]) {
      ball(gx, b - 39, 33, a); form(c, box(gx - 42, b - 80, 84, 79, 17), "rgba(196,240,255,.2)", () => { c.beginPath(); c.moveTo(gx + 35, b - 66); c.lineTo(gx + 35, b - 12); strich(c, 9, "rgba(120,200,235,.5)"); });
      c.beginPath(); c.moveTo(gx - 32, b - 66); c.lineTo(gx - 32, b - 30); c.moveTo(gx - 32, b - 19); c.lineTo(gx - 32, b - 16); strich(c, 7, "#fff");
      form(c, box(gx - 38, b - 96, 76, 19, 6), col, () => { c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 4; i++) c.fillRect(gx - 33 + i * 20, b - 98, 9, 24); });
    }
  });
  kammer(c, "nuss", "#7d2f4a", "#3a1534", (x, y, w, h) => { // die eine Nuss, bewacht wie im Museum
    const m = x + w / 2, b = y + h; c.fillStyle = "rgba(255,240,170,.6)"; c.beginPath(); c.moveTo(m - 9, y); c.lineTo(m + 9, y); c.lineTo(m + 44, b); c.lineTo(m - 44, b); c.fill(); glow(c, m, y + 56, 52, "255,246,190", 0.85);
    form(c, box(m - 27, b - 24, 54, 34, 3), "#fff3d8"); form(c, q => { q.moveTo(m - 36, b - 42); q.quadraticCurveTo(m, b - 32, m + 36, b - 42); q.quadraticCurveTo(m + 30, b - 30, m + 37, b - 19); q.quadraticCurveTo(m, b - 25, m - 37, b - 19); q.quadraticCurveTo(m - 30, b - 30, m - 36, b - 42); }, "#e0263f", null, 4);
    at(c, m, b - 36, 0, 1.05, () => { form(c, q => { q.moveTo(-17, -28); q.bezierCurveTo(-18, -10, -6, -2, 0, 2); q.bezierCurveTo(6, -2, 18, -10, 17, -28); q.closePath(); }, "#c97a2e", () => fleck(c, -7, -18, 4, 10, "#ffc47a"), 4); form(c, q => { q.moveTo(-21, -25); q.quadraticCurveTo(0, -54, 21, -25); q.quadraticCurveTo(0, -19, -21, -25); }, "#7a4420", null, 4); c.beginPath(); c.moveTo(0, -39); c.lineTo(3, -47); strich(c, 5, INK); });
    for (const f of [-1, 1]) { shape(c, box(m + f * 52 - 4, b - 44, 8, 46, 3), HONIG, INK, 3.5); shape(c, ell(m + f * 52, b - 47, 7), HONIG, INK, 3.5); } c.beginPath(); c.moveTo(m - 50, b - 38); c.quadraticCurveTo(m, b - 2, m + 50, b - 38); strich(c, 11, INK); strich(c, 5, "#ff5a6e");
  });
  kammer(c, "bett", "#fff0b8", "#ffb95e", (x, y, w, h) => { // der neue Ball wird zugedeckt
    const b = y + h - 14; glow(c, 60, y + 72, 230, "255,250,214", 0.95); boden(c, x, b, w); form(c, ell(-50, b + 8, 112, 9), "#e4473a", null, 4);
    liste(c, s, back((t - 0.98) / 0.16), t);
    form(c, box(152, b - 86, 20, 90, 9), "#b3622d"); shape(c, box(22, b - 38, 144, 24, 7), "#fff", INK, L); form(c, box(14, b - 74, 20, 80, 9), "#b3622d");
    form(c, q => { q.moveTo(34, b - 34); q.quadraticCurveTo(26, b - 84, 54, b - 88); q.quadraticCurveTo(112, b - 92, 128, b - 60); q.lineTo(126, b - 34); q.closePath(); }, "#fff", () => fleck(c, 76, b - 36, 60, 16, "#d8def2"));
    ball(93, b - 80, 52, 0.3);
    const o = b - 58 - 24 * (1 - zu); form(c, q => { q.moveTo(30, b - 14); q.bezierCurveTo(20, o + 20, 40, o - 4, 68, o + 8); q.quadraticCurveTo(106, o + 20, 140, o - 2); q.quadraticCurveTo(168, o + 6, 164, b - 14); q.closePath(); }, "#3f9d8c", () => { c.fillStyle = "#2a7568"; c.fillRect(0, b - 26, 200, 30); for (const [a, q] of [[60, 30], [97, 38], [134, 28]]) shape(c, K.star(a, o + q, 5, 11), HONIG, null); });
    c.beginPath(); c.moveTo(34, o + 16); c.quadraticCurveTo(44, o, 68, o + 9); c.quadraticCurveTo(106, o + 21, 142, o + 1); strich(c, 22, INK); strich(c, 13, "#fff");
    // Eichhörnchen mit Brille zieht die Decke hoch, der Schwanz steht frei vor der hellen Wand
    const beug = smooth((t - 1.04) / 0.16) * 0.06;
    at(c, -46, b + 5, beug, 1.2, () => { schwanz(c, 0.03 + Math.sin(t * 5) * 0.03); rumpf(c); pfote(c, -4, -46, 14, -22, 34, -34); kopf(c, { brille: true, w: 0.03 }); pfote(c, 20, -48, 44, -34, 72, -46); });
  });
}
/** Wandtafel ueber dem Bett: zwei Baelle sind abgehakt, der dritte eben */
function liste(c, s, k, t) {
  if (k <= 0) return;
  at(c, 93, -190, 0.02, k, () => {
    c.beginPath(); c.moveTo(-44, -12); c.lineTo(0, -34); c.lineTo(44, -12); strich(c, 4, INK);
    form(c, box(-68, -16, 136, 38, 7), "#fffdf2", () => { c.fillStyle = "#e6dcc4"; c.fillRect(-70, 14, 140, 12); }); shape(c, box(-68, -16, 136, 38, 7), null, HOLZD, 2);
    for (let i = 0; i < 3; i++) { const x = 45 - i * 45; drawBall(c, s.skin, x, 3, 13, i); if (i < 2 || t > 1.12) { c.save(); c.translate(x + 5, 7); c.scale(s.dir, 1); c.beginPath(); c.moveTo(-10, -2); c.lineTo(-2, 7); c.lineTo(14, -14); strich(c, 11, INK); strich(c, 6, "#2ec46c"); c.restore(); } }
  });
}
/** Öffnung im Stamm: k 0 Astloch .. 1 ganz aufgeschnitten */
const loch = (k, e = 0) => { const x = mix(-115, -218, k) - e, y = mix(-242, -404, k) - e, b = mix(-15, 0, k) + e, w = -2 * x; return box(x, y, w, b - y, mix(113, 42, k) + e); };

/** Schnittkante: unregelmaessig gebrochene Rinde, darin Jahresringe */
function schnitt(c, k) {
  const x = mix(-115, -218, k), y = mix(-242, -404, k), b = mix(-15, 0, k), r = mix(113, 42, k), z = K.rng(77), wo = Array.from({ length: 64 }, () => z(-1, 1));
  const rand = (e, w) => q => { const X = -x + e, Y = (b - y) / 2 + e, m = (y + b) / 2, R = r + e, P = []; // abgerundetes Rechteck in 64 Stuetzpunkten
    for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, ca = Math.cos(a), sa = Math.sin(a), n = mix(2, 5.5, k), l = 1 / (Math.abs(ca / X) ** n + Math.abs(sa / Y) ** n) ** (1 / n), d = 1 + wo[i] * w * k / l; P.push([ca * l * d, m + sa * l * d]); }
    q.moveTo(...P[0]); for (const v of P) q.lineTo(...v); q.closePath(); };
  form(c, rand(26, 6), RINDED, null, L + 1); shape(c, rand(19, 4), "#f7cf90", INK, 3); shape(c, rand(13, 2.5), null, HOLZD, 3.5); shape(c, rand(6, 1.5), null, HOLZD, 3);
}

export default {
  name: "Wintervorrat", satz: "Das Eichhörnchen hortet den Ball im Baum. Es ist nicht sein erster.",
  momente: [0.3, 0.63, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 376, ball: true, react: { opp: "wvWeg", me: "wvWeg" }, reaktionen: { wvWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) {
      const k = smooth((s.t - 0.86) / 0.2) * aus(s, 0.24);
      if (k > 0.02) feld(c, s, () => { // Herbstabend: Ränge dämmern, der Baum leuchtet
        const h = -(G - K.FT) / s.gr; c.save(); c.globalAlpha *= k * 0.72; c.fillStyle = lin(c, h - 620, h, [[0, "#1a1440"], [0.6, "#4a2358"], [1, "#a4502f"]]); c.fillRect(-2500, h - 1600, 6000, 1600); c.restore();
        glow(c, MX, -260, 640, "255,190,90", 0.75 * k, 0.8);
      });
      merken(c, s);
    },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), O = ort(s, 1 - s.i), hoch = back((t - 0.36) / 0.24) * aus(s, 0.2), offen = smooth((t - 0.84) / 0.22), gr = mix(0.96, 1.06, smooth((t - 0.86) / 0.24)), tk = mix(0.52, 1, back((t - 0.84) / 0.22));
      ringeWeg(c, s);
      K.einmal(s, "rums", 0.38, () => { a.shake(16); K.staub(s, a, MX, 280, 22, "rgba(190,130,80,.75)"); });
      K.einmal(s, "auf", 0.88, () => { a.shake(8); });
      feld(c, s, () => {
        c.translate(MX, 0); c.scale(gr, gr); c.translate(-MX, 0);
        const auf = t >= 0.84, HOLE = [MX, -67];
        // Schütze: der wachsende Baum hebt ihn hoch, danach sitzt er auf dem Laubballen an der Seite
        const u = clamp((t - 0.36) / 0.22, 0, 1), px = MX - 306 * tk - 36 * (1 - offen), py = -474 * tk * aus(s, 0.2), gs = mix(1, 1.12, offen);
        const schuetze = () => at(c, mix(S, px, smooth(u)), mix(0, py, eo(u)) - Math.sin(u * Math.PI) * 30, u >= 1 ? Math.sin(t * 9) * 0.05 : u * (1 - u), gs, () => { drawHead(c, s.ch, 0, -56, 54, { dir: 1, mood: u > 0 && u < 0.9 ? "" : "happy", look: 0.6, t }); drawWornShoe(c, undefined, u >= 1 ? 26 : -8, -8, 21, 1, s.col, u >= 1 ? -0.3 : 0, 0); });
        if (hoch > 0.02) {
          K.schatten(c, MX, 380 * tk, 0.34, 8);
          at(c, MX, 0, 0, 1, () => {
            c.save(); c.scale(tk, tk); const wind = auf ? Math.sin(t * 5) * 0.6 : Math.sin(t * 14) * 0.5;
            aeste(c); rinde(c); schnitt(c, offen);
            if (offen <= 0) { shape(c, loch(0), "#3a1710", INK, L); glow(c, 0, -110, 110, "255,170,70", 0.8); }
            else { inside(c, loch(offen), () => { at(c, 0, 0, 0, 1.16, () => haus(c, s, t)); }); shape(c, loch(offen), null, INK, L); }
            krone(c, wind); c.restore();
          }, hoch);
        }
        if (u > 0) schuetze();
        // Blätter wirbeln
        if (t > 0.38) { const q = t - 0.38, al = aus(s, 0.25); c.save(); c.globalAlpha *= al; for (let i = 0; i < 13; i++) { const [a1, b1] = K.streu(i + 3), seite = i % 2 ? 1 : -1, x = MX + seite * (300 + a1 * 190) * eo(q / 0.5) + Math.sin(t * 5 + i) * 24, y = -340 + b1 * 120 - Math.sin(Math.min(1, q / 0.5) * Math.PI) * 60 + q * (190 + a1 * 200); if (y < -10) blatt(c, x, y, t * (3 + a1 * 3) * seite + i, ["#ff8a2a", "#e4532a", "#ffc53a"][i % 3], 1.1); } c.restore(); }
        // Gegner weicht dem Baum aus und lugt staunend um die Ecke
        { const x = mix(mix(Math.max(O, 640), 716, smooth((t - 0.36) / 0.12)), MX + 332, offen), hop = -Math.abs(Math.sin(clamp((t - 0.36) / 0.12, 0, 1) * Math.PI)) * 34 - Math.sin(offen * Math.PI) * 40, g = mix(1, 1.24, offen), k = back((offen - 0.5) * 2) * aus(s, 0.16), lx = MX + 262, ly = -92;
          K.schatten(c, x, 56 * g, 0.3, 3);
          if (offen > 0.5) shape(c, ell(lx, ly, 21 * k, 46 * k), "#fff3b0", INK, L + 1); // Astloch mit Licht von drinnen
          if (offen > 0.5) for (const [y, x1] of [[-216, 244], [-172, 250]]) { rohr(c, q => { q.moveTo(x + (y < -200 ? 30 : -22), y < -200 ? -134 : -126); q.quadraticCurveTo(x + (y < -200 ? 14 : -28), y - 10, mix(x - 40, MX + x1, k), y); }, 15, team(1 - s.i)); hand(c, mix(x - 40, MX + x1, k), y, 17, 15); }
          at(c, x, hop, 0.05 * offen, g, () => { drawHead(c, s.gegner, 0, -56, 54, { dir: -1, mood: t > 0.34 && !auf ? "sad" : "", look: Math.PI, t });
            if (offen > 0.5 && k > 0.05) { // Nase an der Rinde, riesige Augen zum Ball
              inside(c, ell(0, -56, 51), () => { c.globalAlpha *= k * 0.85; glow(c, -46, -66, 74, "255,236,150", 1); });
              for (const [ex, er] of [[-28, 17], [4, 19]]) { shape(c, ell(ex, -62, er * k, er * 1.16 * k), "#fff", INK, 4.5); fleck(c, ex - er * 0.34, -60, er * 0.56 * k, er * 0.66 * k, INK); fleck(c, ex - er * 0.5, -66, er * 0.24 * k, er * 0.26 * k, "#fff"); fleck(c, ex - er * 0.12, -53, er * 0.12 * k, er * 0.12 * k, "#fff"); }
              shape(c, ell(-22, -29, 8 * k, 9 * k), "#7a1f2c", INK, 4);
            } drawWornShoe(c, undefined, 9, -8, 21, -1, team(1 - s.i), 0, 0); }); }
        if (!auf) {
          // Eichhörnchen: angesaust, umarmt den Ball, dann rückwärts ins Loch
          const lauf = eo((t - 0.03) / 0.27), sprung = smooth((t - 0.44) / 0.14), zieh = smooth((t - 0.66) / 0.1);
          if (sprung < 1) {
            const ex = mix(mix(-200, S - 160, lauf), MX - 20, sprung), hop = -Math.abs(Math.sin(lauf * Math.PI * 3)) * 40 * (1 - lauf) - Math.sin(sprung * Math.PI) * 130 - sprung * 42;
            K.schatten(c, ex, 74, 0.3, 4);
            if (lauf < 1) drawBall(c, s.skin, mix(-60, ex + 52, smooth(lauf * 1.05)), -40 - Math.sin(lauf * Math.PI) * 60, 34, t * 10);
            at(c, ex, hop, lauf < 1 ? 0.14 * (1 - lauf) : -sprung * 0.3, 1.18 * (1 - sprung * 0.25), () => { schwanz(c, lauf < 1 ? -0.5 * (1 - lauf) : Math.sin(t * 20) * 0.06); rumpf(c); kopf(c, { froh: t > 0.24, w: t > 0.24 ? 0.12 : 0 }); if (lauf >= 0.96) { drawBall(c, s.skin, 46, -44, 42, 0.5); pfote(c, 16, -66, 54, -92, 78, -64); pfote(c, 12, -40, 34, -14, 64, -14); } else { pfote(c, 20, -60, 50, -66, 76, -58); } });
          } else if (t < 0.8) {
            const r = Math.sin(t * 45) * 4 * (1 - zieh);
            inside(c, ell(HOLE[0], HOLE[1], 60, 59), () => at(c, HOLE[0] - 22 - zieh * 6 + r, HOLE[1] + 74 + zieh * 70, 0, 1.1, () => { schwanz(c, 0.2); rumpf(c); kopf(c, { froh: true, w: 0.1 }); }));
            const bs = 44 * (1 - zieh * 0.45), bx = HOLE[0] + 46 - zieh * 30 + r, by = HOLE[1] + 32 + zieh * 16;
            const b = () => { drawBall(c, s.skin, bx, by, bs, 0.5 - t * 2); for (const [dx, dy] of [[-26, -34], [-40, 6]]) shape(c, ell(bx + dx * bs / 44, by + dy * bs / 44, 14, 12), ROST, INK, 4.5); };
            if (zieh > 0.3) inside(c, ell(HOLE[0], HOLE[1], 60, 59), b); else b();
          }
        }
        if (!u) { K.schatten(c, S, 54, 0.3, 3); schuetze(); }
      });
    },
  },
};
