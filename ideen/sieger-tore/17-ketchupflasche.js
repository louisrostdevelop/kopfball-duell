// Ketchupflasche (ausgearbeitet): Der Schütze klopft auf den Flaschenboden. Nichts. Klopft. Nichts. Ein Tröpfchen. Er gibt auf und dreht sich um, genau dann
// schwillt hinter ihm die Flasche an, und alles kommt auf einmal. Salz, Pfeffer und Senf haben es kommen sehen. Zum Schluss wischt eine Riesenserviette auf.
import * as K from "../kit.js";
const { COL, INK, TAU, W, at, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, eo, glow, inside, lin, linX, mix, poly, rng, shape, smooth, star, strich } = K;
const { sin, cos, exp, abs, max, min, PI, hypot, atan2 } = Math;
const ROT = "#e8251f", ROTL = "#ff5b3c", ROTLL = "#ff9470", ROTD = "#a90f22", ROTT = "#74081d", GLANZ = "#ffe0d2", GELB = "#ffc531", GELBL = "#ffe78a", GELBD = "#d5831a", KROSS = "#a85a12", TINTE = INK;
// ---------- Zeitplan ----------
const KLOPF = [0.2, 0.34, 0.48], LOS = 0.53, TIPP = 0.6, RUCK = 0.75, SCHWALL = 0.8, KLATSCH = 0.88, PFFT = 1.25, NASE = 1.38, WISCH = 1.42, FERTIG = 1.59;
const SX = 1165, SY = 598, RX = 462, RY = 82, FX0 = 1055, FX1 = 1272, BODEN = 640, KX = 655, TX = 262, SPITZE = 292;
// ---------- Zeichenhilfen ----------
const pos = v => max(0, v), teil = (t, a, d) => clamp((t - a) / d, 0, 1), wert = (t, a, d) => smooth((t - a) / d);
const ell = (x, y, rx, ry = rx, rot = 0) => K.ell(x, y, pos(rx), pos(ry), rot);
const form = (c, pfad, col, innen, lw = 5) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, pos(rx), pos(ry), rot, 0, TAU); c.fill(); };
const catmull = (a, b, e, h, f) => b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - h + f * (3 * (b - e) + h - a)));
const kurve = (P, n = 8, zu = false) => { const m = P.length, g = i => (zu ? P[(i + m) % m] : P[clamp(i, 0, m - 1)]), o = []; for (let i = 0; i < (zu ? m : m - 1); i++) for (let j = 0; j < n; j++) o.push([0, 1].map(k => catmull(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], j / n))); if (!zu) o.push(P[m - 1]); return o; };
const zug = (c, P) => P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
const rund = (P, n = 7) => { const q = kurve(P, n, true); return c => { zug(c, q); c.closePath(); }; };
const linie = (c, P, w, col) => { c.beginPath(); zug(c, P); strich(c, w, col); };
const rohr = (c, P, w, col) => { linie(c, P, w + 9, INK); linie(c, P, w, col); };
const biege = (a, b, d, f) => [(1 - f) ** 2 * a[0] + 2 * f * (1 - f) * b[0] + f * f * d[0], (1 - f) ** 2 * a[1] + 2 * f * (1 - f) * b[1] + f * f * d[1]];
const bogen = (a, b, d, n = 18) => Array.from({ length: n + 1 }, (_, i) => biege(a, b, d, i / n));
/** Weltkoordinaten, für das rechte Tor gespiegelt: Das Tor des Treffers liegt immer bei x = 0. Was die Serviette schon gewischt hat, ist weg */
const wischX = t => mix(1960, -330, teil(t, WISCH, FERTIG - WISCH) ** 1.15);
const buehne = (c, s, fn, frei) => { c.save(); if (s.dir < 0) { c.translate(W, 0); c.scale(-1, 1); } c.lineJoin = c.lineCap = "round"; if (!frei && s.t > WISCH) { c.beginPath(); c.rect(-900, -1200, 900 + wischX(s.t), 2600); c.clip(); } fn(); c.restore(); };
/** Zeichnung auf eigener Ebene: danach fällt Licht (nachher) nur auf das Gezeichnete */
const EB = {};
function ebene(c, key, x0, y0, x1, y1, malen, nachher) {
  const m = c.getTransform(), sc = min(3, max(0.3, hypot(m.a, m.b))), w = Math.ceil((x1 - x0) * sc), h = Math.ceil((y1 - y0) * sc);
  let l = EB[key]; if (!l || l.w < w || l.h < h) { const cv = document.createElement("canvas"); cv.width = w + 8; cv.height = h + 8; l = EB[key] = { cv, c: cv.getContext("2d"), w: w + 8, h: h + 8 }; }
  const b = l.c; b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = "source-over"; b.clearRect(0, 0, l.w, l.h); b.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc); b.lineJoin = b.lineCap = "round";
  b.save(); malen(b); b.restore(); b.globalCompositeOperation = "source-atop"; b.save(); nachher(b); b.restore();
  c.drawImage(l.cv, 0, 0, w, h, x0, y0, w / sc, h / sc);
}
/** Kopf mit Schuh, Füße bei 0,0; licht: warm von oben, rot = Widerschein vom See */
function figur(c, key, ch, col, o = {}, licht = 0, rot = 0) {
  const R = 55, d = o.dir || 1, malen = b => { drawHead(b, ch, 0, -R, R, { dir: 1, look: 0, t: 1, ...o }); if (!o.ohneSchuh) drawWornShoe(b, undefined, d * R * 0.16, -R * 0.08, R * 0.4, d, col, o.srot || 0, 1); };
  ebene(c, key, -125, -175, 125, 30, malen, b => { b.fillStyle = lin(b, -120, 0, [[0, "rgba(40,20,90,0)"], [0.55, "rgba(40,16,80,.04)"], [1, "rgba(40,16,80,.34)"]]); b.fillRect(-130, -180, 260, 215); if (licht > 0) glow(b, 40, -104, 84, "255,214,110", 0.34 * licht); if (rot > 0) { b.fillStyle = lin(b, -78, 4, [[0, "rgba(255,50,24,0)"], [1, `rgba(255,50,24,${0.62 * rot})`]]); b.fillRect(-130, -90, 260, 130); } });
}
/** Weiße Handschuhhand, zeigt nach +x; offen = flache Hand */
function hand(c, x, y, w, k = 1, offen = false) {
  at(c, x, y, w, k, () => {
    if (offen) { form(c, rund([[-14, -12], [4, -17], [24, -19], [30, -13], [22, -8], [34, -5], [34, 3], [23, 4], [30, 9], [26, 16], [8, 16], [0, 26], [-9, 23], [-14, 12]], 5), "#fff", () => fleck(c, 6, 20, 34, 9, "#c9d4ea"), 4.5); return; }
    form(c, box(-18, -17, 38, 35, 14), "#fff", () => fleck(c, 0, 18, 26, 8, "#c9d4ea"), 4.5); linie(c, [[18, -5], [7, -5]], 3.5, INK); linie(c, [[18, 6], [7, 6]], 3.5, INK);
  });
}
/** Gesichter für Etikett und Zuschauer; s = halber Augenabstand */
function miene(c, x, y, s, art, t = 0, hell = false) {
  const lw = max(3, s * 0.26), ink = INK, augen = (r, px, py) => { for (const f of [-1, 1]) { shape(c, ell(x + f * s, y, r, r * 1.14), "#fff", INK, lw * 0.85); fleck(c, x + f * s + px * r, y + py * r, r * 0.46, r * 0.5, INK); fleck(c, x + f * s + px * r + r * 0.16, y + py * r - r * 0.2, r * 0.15, r * 0.15, "#fff"); } };
  const bg = (f, auf) => { c.beginPath(); c.moveTo(x + f * s - s * 0.42, y); c.quadraticCurveTo(x + f * s, y + (auf ? -0.62 : 0.5) * s, x + f * s + s * 0.42, y); strich(c, lw * (hell ? 1.1 : 1), hell ? "#fff" : ink); }, m = y + s * 1.15;
  if (art === "schlaf") { bg(-1); bg(1); shape(c, ell(x, m, s * 0.22, s * (0.2 + 0.08 * sin(t * 9))), "#7a1f2b", INK, lw * 0.7); }
  else if (art === "froh") { bg(-1, true); bg(1, true); shape(c, q => { q.moveTo(x - s * 0.6, m - s * 0.2); q.quadraticCurveTo(x, m + s * 0.95, x + s * 0.6, m - s * 0.2); q.closePath(); }, "#7a1f2b", INK, lw * 0.8); }
  else if (art === "satt") { bg(-1); bg(1); c.beginPath(); c.moveTo(x - s * 0.5, m - s * 0.1); c.quadraticCurveTo(x, m + s * 0.4, x + s * 0.5, m - s * 0.1); strich(c, lw, hell ? "#fff" : ink); }
  else if (art === "press") { for (const f of [-1, 1]) linie(c, [[x + f * s * 1.45, y - s * 0.4], [x + f * s * 0.7, y], [x + f * s * 1.45, y + s * 0.4]], lw, ink); linie(c, [[x - s * 0.3, m], [x - s * 0.1, m - s * 0.14], [x + s * 0.1, m + s * 0.14], [x + s * 0.3, m]], lw, ink); }
  else if (art === "schreck") { augen(s * 0.72, 0.12, -0.12); shape(c, ell(x, m + s * 0.34, s * 0.34, s * 0.44), "#7a1f2b", INK, lw * 0.8); }
  else if (art === "neugier") { augen(s * 0.62, 0.3, -0.24); linie(c, [[x - s * 0.24, m], [x + s * 0.3, m - s * 0.04]], lw * 0.9, ink); }
}

// ---------- Tischdecke mit Lichtkegel ----------
const PX = 880, Y0 = 394, Y1 = 744, breit = y => mix(566, 864, (y - Y0) / (Y1 - Y0));
function decke(c, k, t, nass) {
  const z = rng(9), b0 = breit(Y0) * k, b1 = breit(Y1) * k, P = [], w = (1 - k) * 26;
  for (let i = 0; i <= 28; i++) { const u = i / 28; P.push([PX - b0 + u * 2 * b0, Y0 + 5 * sin(i * 1.7) + z(-2, 2) - w * abs(sin(i * 0.9 + t * 30))]); }
  const pf = q => { zug(q, [...P, [PX + b1, Y1], [PX - b1, Y1]]); q.closePath(); };
  // Schlagschatten der Decke auf dem Rasen
  c.save(); c.translate(0, 9); c.beginPath(); c.moveTo(PX - b0 - 16, Y0 + 6); c.lineTo(PX + b0 + 16, Y0 + 6); c.lineTo(PX + b1 + 26, Y1); c.lineTo(PX - b1 - 26, Y1); c.fillStyle = "rgba(4,10,40,.4)"; c.fill(); c.restore();
  form(c, pf, "#fff8ea", () => {
    const n = 14; c.fillStyle = "rgba(38,170,184,.52)";
    for (let i = 0; i < n; i += 2) { const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n; c.beginPath(); c.moveTo(PX + a * b0, Y0 - 30); c.lineTo(PX + b * b0, Y0 - 30); c.lineTo(PX + b * b1, Y1); c.lineTo(PX + a * b1, Y1); c.fill(); }
    let y = Y0 + 12; for (let i = 0; y < Y1; i++) { const h = 22 + i * 7; if (i % 2 === 0) c.fillRect(PX - 900, y, 1800, h); y += h; }
    // Webkante
    linie(c, P.map(([x, q]) => [x, q + 11]), 3, "rgba(255,255,255,.75)"); linie(c, P.map(([x, q]) => [x, q + 3]), 9, "rgba(18,110,140,.55)");
    // Bügelfalten: helle und dunkle Kante
    for (const [u, br] of [[-0.42, 26], [0.13, 22], [0.66, 28]]) { const xa = PX + u * b0, xb = PX + u * b1; for (const [d, col] of [[0, "rgba(20,50,110,.2)"], [br * 0.5, "rgba(255,255,255,.42)"]]) { c.beginPath(); c.moveTo(xa + d - br * 0.2, Y0 - 9); c.lineTo(xb + d - br * 0.5, Y1); c.lineTo(xb + d + br * 0.5, Y1); c.lineTo(xa + d + br * 0.2, Y0 - 9); c.fillStyle = col; c.fill(); } }
    // Abend: Ränder kühl, in der Mitte ein warmer Lichtkegel
    c.fillStyle = linX(c, PX - 860, PX + 860, [[0, "rgba(22,16,92,.62)"], [0.24, "rgba(22,16,92,.2)"], [0.42, "rgba(22,16,92,0)"], [0.78, "rgba(22,16,92,0)"], [1, "rgba(22,16,92,.55)"]]); c.fillRect(-100, Y0 - 40, W + 200, 420);
    c.fillStyle = lin(c, Y0 - 10, Y0 + 100, [[0, "rgba(22,16,92,.5)"], [1, "rgba(22,16,92,0)"]]); c.fillRect(-100, Y0 - 40, W + 200, 150);
    glow(c, mix(FX0 - 120, SX, nass), 590, 540, "255,224,140", 0.42, 0.34);
    if (nass > 0) glow(c, SX, SY + 20, 640, "255,40,24", 0.5 * nass, 0.3);
  }, 6);
}

/** Decke mit dem Schatten der Flasche, solange sie schräg hängt */
function tisch(c, t, nass) { decke(c, eo(t / 0.16), t, nass); const sch = 1 - wert(t, RUCK, 0.1); if (sch > 0) at(c, 860, 634, -0.05, 1, () => fleck(c, 0, 0, 190 * eo(t / 0.16), 22, `rgba(24,10,80,${0.32 * sch})`)); }

// ---------- Pommes ----------
/** Kantige Fritte entlang der Punkte P: helle Oberseite, dunkle Unterkante, krosse Ränder, helle Schnittfläche am Ende */
function fritte(c, P, d, o = {}) {
  const n = P.length - 1, N = P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const f = N[n >> 1][1] > 0.02 || (abs(N[n >> 1][1]) <= 0.02 && N[n >> 1][0] < 0) ? -1 : 1, O = u => P.map((p, i) => [p[0] + N[i][0] * u * d * f, p[1] + N[i][1] * u * d * f]), band = (u, v) => q => { zug(q, [...O(u), ...O(v).reverse()]); q.closePath(); };
  const flach = (u, v, col) => { c.beginPath(); band(u, v)(c); c.fillStyle = col; c.fill(); };
  form(c, band(0.5, -0.5), GELB, () => {
    flach(0.6, 0.1, GELBL); flach(-0.24, -0.6, GELBD); linie(c, O(0.1), max(2, d * 0.05), "#fff3b8"); linie(c, O(-0.45), max(3, d * 0.09), KROSS);
    const z = rng(o.saat || 7); for (let i = 0; i < n * 1.4; i++) { const j = Math.floor(z(0, n)), u = z(-0.18, 0.4), q = O(u)[j]; fleck(c, q[0], q[1], d * z(0.05, 0.12), d * 0.05, z() > 0.4 ? "rgba(214,132,24,.75)" : "#fffdf0", z(0, 3)); }
    if (o.dip) { const m = Math.floor(n * (1 - o.dip)); c.beginPath(); zug(c, [...P.slice(m).map((p, i) => [p[0] + N[m + i][0] * d, p[1] + N[m + i][1] * d]), ...P.slice(max(0, m - 1)).map((p, i) => [p[0] - N[min(n, m + i)][0] * d, p[1] - N[min(n, m + i)][1] * d]).reverse()]); c.closePath(); c.fillStyle = ROT; c.fill(); strich(c, 4, INK); c.save(); c.clip(); flach(-0.12, -0.7, ROTD); linie(c, O(0.24).slice(m + 1), d * 0.13, GLANZ); c.restore(); }
    if (o.rotlicht) { c.fillStyle = `rgba(255,60,30,${o.rotlicht})`; c.fillRect(-2000, -2000, 5000, 5000); }
  }, o.lw || min(6, 3.5 + d * 0.05));
  if (o.ende) { const [ex, ey] = P[n], w = atan2(P[n][1] - P[n - 1][1], P[n][0] - P[n - 1][0]); at(c, ex, ey, w, 1, () => form(c, poly([[-3, -d * 0.5], [d * 0.24, -d * 0.4], [d * 0.24, d * 0.32], [-3, d * 0.5]]), "#fff1b4", () => { fleck(c, d * 0.1, d * 0.05, d * 0.06, d * 0.2, "#f3cf6a"); }, 5)); }
}
const gerade = (x0, y0, x1, y1, bauch = 0) => bogen([x0, y0], [(x0 + x1) / 2 - (y1 - y0) * bauch, (y0 + y1) / 2 + (x1 - x0) * bauch], [x1, y1], 9);
/** Pommestüte, Mitte unten bei 0,0 */
function tuete(c, vorn, wackel) {
  const st = [[-84, 250, 34, -0.34], [98, 226, 33, 0.36], [-62, 318, 36, -0.16], [74, 296, 35, 0.2], [36, 344, 37, 0.1], [-24, 292, 36, 0.02], [8, 236, 36, -0.12], [58, 232, 34, 0.28], [-58, 226, 34, -0.24]];
  if (!vorn) { st.forEach(([x, h, d, w], i) => { const v = w + wackel * sin(i * 2.4) * 0.09, x0 = x * 0.7, y0 = -90; fritte(c, gerade(x0, y0, x0 + sin(v) * h, y0 - cos(v) * h * 0.86, i % 2 ? 0.02 : -0.03), d, { ende: true, saat: i + 3 }); }); return; }
  const p = q => { q.moveTo(-94, 0); q.lineTo(-142, -190); q.quadraticCurveTo(-120, -202, -98, -178); q.quadraticCurveTo(0, -128, 98, -178); q.quadraticCurveTo(120, -202, 142, -190); q.lineTo(94, 0); q.quadraticCurveTo(0, 20, -94, 0); };
  form(c, p, "#fffdf6", () => {
    for (let i = -3; i < 4; i += 2) { c.beginPath(); c.moveTo(i * 20 - 13, 20); c.lineTo(i * 30 - 20, -220); c.lineTo(i * 30 + 20, -220); c.lineTo(i * 20 + 13, 20); c.fillStyle = "#2b74dd"; c.fill(); }
    c.fillStyle = linX(c, -140, 140, [[0, "rgba(14,14,86,.5)"], [0.3, "rgba(14,14,86,.06)"], [0.7, "rgba(255,240,190,.12)"], [1, "rgba(255,240,190,.4)"]]); c.fillRect(-170, -230, 340, 270);
    c.fillStyle = lin(c, -60, 10, [[0, "rgba(14,14,86,0)"], [1, "rgba(14,14,86,.35)"]]); c.fillRect(-170, -60, 340, 90);
    c.beginPath(); c.moveTo(-142, -186); c.quadraticCurveTo(-120, -196, -98, -172); c.quadraticCurveTo(0, -122, 98, -172); c.quadraticCurveTo(120, -196, 142, -186); strich(c, 13, "rgba(255,255,255,.7)");
  }, 6);
}

// ---------- Flasche: Spitze bei 0,0, Boden oben ----------
const FH = 416, FB = 106;
/** halbe Breite des Körpers in Höhe v (0 Hals, 1 Boden); f = Seite */
const taille = (v, f, dick, leer, t) => { const hals = v < 0.2 ? mix(46, FB, smooth(v / 0.2) ** 0.8) : v > 0.93 ? FB - 20 * ((v - 0.93) / 0.07) ** 2 : FB; return hals + dick * (74 * exp(-(((v - 0.42) / 0.3) ** 2)) + 5 * sin(t * 90 + v * 9)) - leer * (f < 0 ? 58 * exp(-(((v - 0.58) / 0.17) ** 2)) : 66 * exp(-(((v - 0.5) / 0.19) ** 2))); };
function flasche(c, { H = FH, dick = 0, leer = 0, t = 0, miene: m = "schlaf", rotlicht = 0 }) {
  const y = v => -98 - v * (H - 98), seite = (f, g = 1, a = 0, b = 1, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const v = mix(a, b, i / n); return [f * taille(v, f, dick, leer, t) * g, y(v)]; });
  const p = q => { zug(q, [...seite(-1), ...seite(1).reverse()]); q.closePath(); }, B = FB + 60 * dick;
  // Flaschenboden: fester Ring, darauf wird geklopft
  form(c, box(-84, -H - 15, 168, 30, 10), ROTD, () => { fleck(c, 0, -H - 14, 92, 9, "#d8323a"); fleck(c, 40, -H - 14, 26, 4, ROTLL); }, 5.5);
  if (leer < 1) { c.save(); c.globalAlpha *= 1 - leer; shape(c, p, linX(c, -B, B, [[0, ROTT], [0.12, ROTD], [0.34, ROT], [0.62, ROT], [0.84, ROTL], [0.93, ROTLL], [1, ROT]]), null); c.restore(); }
  if (leer > 0) { // leer: durchscheinende Hülle, innen laufen Reste herunter
    c.save(); c.globalAlpha *= leer; shape(c, p, linX(c, -B, B, [[0, "rgba(150,14,34,.92)"], [0.18, "rgba(232,64,58,.72)"], [0.5, "rgba(255,150,128,.6)"], [0.82, "rgba(255,112,90,.72)"], [1, "rgba(214,36,40,.92)"]]), null);
    inside(c, p, () => {
      for (const [x, l, b] of [[-66, 0.5, 17], [-38, 0.24, 13], [10, 0.34, 15], [52, 0.6, 18], [80, 0.36, 13]]) { linie(c, [[x, -H - 20], [x * 0.96, mix(y(1), y(0), l) - 20]], b, "rgba(196,20,28,.85)"); fleck(c, x * 0.96, mix(y(1), y(0), l) - 16, b * 0.72, b * 0.95, "rgba(196,20,28,.95)"); }
      shape(c, rund([[-140, -40], [-120, y(0.22)], [-70, y(0.16)], [-30, y(0.24)], [14, y(0.17)], [52, y(0.25)], [120, y(0.18)], [140, -40]], 6), "#cf1a20", null); linie(c, kurve([[-120, y(0.22)], [-70, y(0.16)], [-30, y(0.24)], [14, y(0.17)], [52, y(0.25)], [120, y(0.18)]], 6), 5, ROTLL);
    }); c.restore();
  }
  inside(c, p, () => {
    c.fillStyle = lin(c, y(1), y(0.8), [[0, "rgba(70,0,40,.5)"], [1, "rgba(70,0,40,0)"]]); c.fillRect(-220, -H - 4, 440, 90);
    c.fillStyle = lin(c, y(0.26), y(0), [[0, "rgba(70,0,40,0)"], [1, "rgba(70,0,40,.45)"]]); c.fillRect(-220, y(0.26), 440, 110);
    for (const v of [0.86, 0.91]) { linie(c, [[-B, y(v)], [-B * 0.4, y(v) - 7], [B * 0.4, y(v) - 7], [B, y(v)]], 4, "rgba(100,0,30,.42)"); linie(c, [[-B, y(v) + 5], [-B * 0.4, y(v) - 2], [B * 0.4, y(v) - 2], [B, y(v) + 5]], 3, "rgba(255,190,160,.4)"); }
    // Fensterglanz folgt der Form, gegenüber ein warmes Kantenlicht
    linie(c, seite(1, 0.72, 0.22, 0.62), 17, "rgba(255,240,230,.86)"); linie(c, seite(1, 0.72, 0.7, 0.75), 17, "rgba(255,240,230,.86)"); linie(c, seite(1, 0.93, 0.16, 0.9), 5, "rgba(255,214,140,.8)"); linie(c, seite(-1, 0.93, 0.12, 0.92), 6, "rgba(255,120,150,.5)");
    if (leer > 0.3) { c.globalAlpha *= leer; for (const [f, v] of [[-1, 0.58], [1, 0.5]]) { const x = f * taille(v, f, dick, leer, t), Y = y(v); for (const [dx, d1, d2] of [[30, -34, 7], [40, 4, 6], [26, 34, 6]]) { c.beginPath(); c.moveTo(x + f * 3, Y + d1 * 0.3); c.quadraticCurveTo(x - f * dx * 0.5, Y + d1 * 0.35, x - f * dx, Y + d1); strich(c, d2, "rgba(110,4,30,.78)"); c.beginPath(); c.moveTo(x, Y + d1 * 0.3 + 6); c.quadraticCurveTo(x - f * dx * 0.5, Y + d1 * 0.35 + 6, x - f * dx, Y + d1 + 5); strich(c, 3, "rgba(255,206,184,.75)"); } } }
    if (rotlicht) { c.fillStyle = lin(c, y(0.5), y(0), [[0, "rgba(255,90,40,0)"], [1, `rgba(255,90,40,${rotlicht})`]]); c.fillRect(-200, y(0.5), 400, 300); }
  });
  // Etikett: die Tomate leidet mit
  const ey = y(0.52), eb = 1 + 0.3 * dick;
  c.save(); c.beginPath(); p(c); c.clip(); at(c, 0, ey, 0, eb * (1 - 0.1 * leer), () => {
    form(c, ell(0, 0, 63, 70), "#fffaf0", () => { fleck(c, -34, 42, 74, 40, "#e6d6bd"); c.beginPath(); c.ellipse(0, 0, 54, 61, 0, 0, TAU); strich(c, 3.5, "#3fae57"); }, 5);
    const pr = m === "press" ? 1.1 : 1; at(c, 0, 9, 0, pr, () => { form(c, rund([[-42, -6], [-30, -30], [0, -26], [30, -30], [42, -6], [36, 22], [0, 34], [-36, 22]], 6), ROT, () => { fleck(c, -14, 34, 48, 20, ROTD, 0.1); fleck(c, 24, -16, 9, 6, GLANZ, 0.5); }, 4); shape(c, star(0, -29, 7, 25, 5, PI / 2 + 0.3, 0.62), "#49b851", INK, 3.5); linie(c, [[0, -30], [5, -44]], 8, INK); linie(c, [[0, -30], [5, -44]], 3.5, "#2c8a3c"); });
    miene(c, 0, 5, 15, m, t);
  }); c.restore();
  shape(c, p, null, INK, 6);
  // Kappe mit Rillen und Düse
  form(c, box(-60, -106, 120, 34, 11), "#fff", () => { for (let i = -4; i < 5; i++) linie(c, [[i * 13, -104], [i * 13, -76]], 3.5, "#c4cbe0"); c.fillStyle = linX(c, -60, 60, [[0, "rgba(40,30,110,.45)"], [0.4, "rgba(40,30,110,0)"], [1, "rgba(255,236,180,.3)"]]); c.fillRect(-70, -110, 140, 44); }, 5);
  form(c, q => { q.moveTo(-40, -74); q.bezierCurveTo(-34, -40, -19, -34, -15, -3); q.quadraticCurveTo(0, 6, 15, -3); q.bezierCurveTo(19, -34, 34, -40, 40, -74); q.closePath(); }, "#fff", () => { c.fillStyle = linX(c, -40, 40, [[0, "rgba(40,30,110,.5)"], [0.45, "rgba(40,30,110,0)"], [1, "rgba(255,236,180,.35)"]]); c.fillRect(-50, -80, 100, 90); fleck(c, 0, -74, 44, 8, "rgba(40,30,110,.35)"); if (t > LOS - 0.02) fleck(c, 0, 1, 17, 8, ROT); }, 5);
}

// ---------- Ketchup ----------
const glanz = (c, x, y, a, b, rot = 0) => { fleck(c, x, y, a, b, GLANZ, rot); };
/** Schwall und Faden: von (x, y0) bis y1, unten breiter, mit gedrehten Strähnen */
function strahl(c, x, y0, y1, b0, b1, t, ruhig = 0) {
  const n = 16, w = f => sin(f * 5 - t * 26) * 6 * sin(f * PI) * (1 - ruhig * 0.6), b = f => mix(b0, b1, f ** 2) * (1 + 0.11 * sin(f * 10 - t * 34)), S = u => Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return [x + w(f) + u * b(f), mix(y0, y1, f)]; });
  form(c, q => { zug(q, [...S(-1), ...S(1).reverse()]); q.closePath(); }, linX(c, x - b1, x + b1, [[0, ROTT], [0.25, ROTD], [0.5, ROT], [0.85, ROTL], [1, ROTLL]]), () => {
    if (b1 > 34) for (const u of [-0.5, -0.05]) linie(c, S(u), max(3, b0 * 0.22), "rgba(120,6,26,.4)"); linie(c, S(0.52), max(3.5, b0 * 0.34), GLANZ);
  }, 6);
}
function tropfen(c, x, y, r, w = 0) { at(c, x, y, w, 1, () => form(c, q => { q.moveTo(0, -r * 2); q.bezierCurveTo(r * 0.3, -r * 0.9, r, -r * 0.6, r, 0.1 * r); q.bezierCurveTo(r, r * 1.3, -r, r * 1.3, -r, 0.1 * r); q.bezierCurveTo(-r, -r * 0.6, -r * 0.3, -r * 0.9, 0, -r * 2); }, ROT, () => { fleck(c, -r * 0.3, r * 0.8, r, r * 0.5, ROTD); fleck(c, r * 0.4, -0.05 * r, r * 0.2, r * 0.38, GLANZ, -0.3); }, r > 14 ? 5 : 4)); }
const klecks = (c, x, y, r) => { if (r <= 1) return; fleck(c, x - 3, y + r * 0.2, r * 1.12, r * 0.4, "rgba(30,6,60,.3)"); form(c, rund([[x - r, y], [x - r * 0.6, y - r * 0.3], [x, y - r * 0.26], [x + r * 0.62, y - r * 0.32], [x + r * 1.05, y + r * 0.04], [x + r * 0.5, y + r * 0.34], [x - r * 0.1, y + r * 0.28], [x - r * 0.62, y + r * 0.36]], 5), ROT, () => { fleck(c, x, y + r * 0.34, r, r * 0.16, ROTD); glanz(c, x + r * 0.38, y - r * 0.12, r * 0.24, r * 0.07); }, 4.5); };
/** Kronenwand: Film mit Fingern, nach oben dünner und durchleuchtet. ZF: [Lage 0..1 auf dem hinteren Rand, Höhe, Dicke] */
const HINTEN = [[0.085, 52, 0.7], [0.18, 78, 0.8], [0.28, 128, 1.0], [0.365, 82, 0.8], [0.45, 118, 0.9], [0.675, 112, 0.9], [0.755, 204, 1.25], [0.84, 104, 0.85], [0.915, 140, 1.05]];
function krone(c, k, h, t, spät) {
  if (h < 0.04) return; const rx = RX * k, ry = RY * k, fuss = f => [SX - cos(f * PI) * rx, SY - sin(f * PI) * ry], n = HINTEN.length;
  const Z = HINTEN.map(([f, H, b], i) => { const [x, y] = fuss(f), hh = H * h * (1 - spät * 0.22 * (0.5 + 0.5 * sin(i * 2.1))) + sin(t * 10 + i * 2) * 4 * h, aus = (f - 0.5) * 2 * hh * 0.62; return { x, y, hh, aus, r: (14 * b + 4) * (0.7 + 0.3 * h) * (1 + 0.12 * sin(t * 12 + i)), tx: x + aus, ty: y - hh }; });
  const pf = q => {
    q.moveTo(SX - rx * 1.01, SY + 20); let v = [SX - rx, SY - 4 * h];
    q.lineTo(...v);
    Z.forEach((z, i) => { const nx = Z[i + 1], [mx, my] = fuss(nx ? (HINTEN[i][0] + HINTEN[i + 1][0]) / 2 : 1), tal = nx ? min(z.hh, nx.hh) * (nx.x - z.x > 180 * k ? 0.16 : 0.4) : 4 * h, w = nx ? [mx + (mx - SX) / rx * tal * 0.6, my - tal] : [SX + rx, SY - 4 * h], hals = z.r * 0.58, ny = z.ty + z.r * 1.5;
      q.bezierCurveTo(mix(v[0], z.x, 0.55), v[1], z.tx - hals - z.aus * 0.16, ny + z.hh * 0.24, z.tx - hals, ny);
      q.bezierCurveTo(z.tx - z.r * 1.7, z.ty - z.r * 0.2, z.tx - z.r * 0.9, z.ty - z.r * 1.35, z.tx + z.r * 0.08, z.ty - z.r * 1.3); q.bezierCurveTo(z.tx + z.r * 1.2, z.ty - z.r * 1.25, z.tx + z.r * 1.6, z.ty - z.r * 0.2, z.tx + hals, ny);
      q.bezierCurveTo(z.tx + hals - z.aus * 0.16, ny + z.hh * 0.24, mix(w[0], z.x, 0.55), w[1], ...w); v = w; });
    q.lineTo(SX + rx * 1.01, SY + 20); q.closePath();
  };
  form(c, pf, lin(c, SY - RY - 190 * h, SY + 6, [[0, "#ff6a42"], [0.35, "#f2392b"], [0.75, "#cc1722"], [1, ROTT]]), () => {
    c.beginPath(); pf(c); strich(c, 25, "rgba(255,128,84,.62)");   // dünner Rand: Licht scheint durch
    c.fillStyle = lin(c, SY - RY - 60, SY, [[0, "rgba(90,0,30,0)"], [1, "rgba(90,0,30,.55)"]]); c.fillRect(SX - 700, SY - RY - 60, 1400, 160);
    for (const z of Z) { linie(c, bogen([z.tx + z.r * 0.1 - 2, z.ty + z.r * 1.7], [z.tx - z.aus * 0.14, z.ty + z.hh * 0.45], [z.x + z.aus * 0.12, z.y - z.hh * 0.16], 8), z.r * 0.36, "rgba(255,206,184,.7)"); glanz(c, z.tx + z.r * 0.36, z.ty - z.r * 0.42, z.r * 0.36, z.r * 0.5, 0.35); }
  }, 6);
}
/** Seefläche: Klecksform mit runden Lappen, dicker dunkler Rand, Spiegelungen */
const LAPPEN = (() => { // Finger nach Bogenlänge verteilt: [Weg entlang des vorderen Rands, Länge, halbe Breite]
  const F = [[4, 40, 20], [58, 12, 24], [128, 44, 27], [196, 8, 30], [300, 27, 56], [392, 9, 30], [505, 20, 74], [640, 30, 40], [712, 8, 26], [792, 36, 46], [868, 10, 26], [930, 48, 26], [988, 16, 20]], P = [], n = 240; let weg = -20, vx = null, vy = 0;
  for (let i = 0; i <= n; i++) { const w = PI + 0.1 - (i / n) * (PI + 0.2), x = cos(w) * RX, y = sin(w) * RY; if (vx !== null) weg += hypot(x - vx, y - vy); vx = x; vy = y; const l = hypot(cos(w) / RX, sin(w) / RY), nx = cos(w) / RX / l, ny = sin(w) / RY / l; let d = 0; for (const [a, h, b] of F) { const u = abs(weg - a) / b; if (u < 1) d = max(d, h * cos(u * PI / 2) ** 0.75); } P.push([x, y, nx, ny, d]); }
  const roh = P.map(p => p[4]); P.forEach((p, i) => { let q = 0, g = 0; for (let j = -5; j <= 5; j++) { const h = 6 - abs(j); q += h * (roh[i + j] ?? 0); g += h; } p[4] = q / g; });
  for (let i = 1; i < 12; i++) { const w = -0.1 - i / 12 * (PI - 0.2); P.push([cos(w) * RX, sin(w) * RY, 0, 0, 0]); } return P; })();
function see(c, k, t, x0) {
  const pf = d => q => { LAPPEN.forEach(([x, y, nx, ny, l], i) => { const e = l * clamp(k * 1.5 - 0.5, 0, 1) * (1 + 0.07 * sin(t * 8 + i * 0.05)); q[i ? "lineTo" : "moveTo"](SX + x * k + nx * e, SY + y * k + ny * e * 0.9 + d); }); q.closePath(); };
  c.beginPath(); pf(26)(c); c.save(); c.translate(-12, 0); c.fillStyle = "rgba(30,6,70,.36)"; c.fill(); c.restore();
  const dick = pf(14); c.beginPath(); dick(c); strich(c, 12, INK); c.fillStyle = lin(c, SY, SY + 130, [[0, ROTD], [1, ROTT]]); c.fill(); inside(c, dick, () => { c.beginPath(); pf(8)(c); strich(c, 4, "rgba(255,120,90,.55)"); });
  const oben = pf(0); form(c, oben, lin(c, SY - RY, SY + RY + 14, [[0, "#b41322"], [0.36, "#e0211f"], [0.72, "#f33a28"], [1, "#ff6040"]]), () => {
    // Wellen laufen vom Einschlag nach außen
    for (let i = 0; i < 4; i++) { const u = ((t - KLATSCH) * 1.7 + i / 4) % 1, a = sin(u * PI) * 0.5; c.beginPath(); c.ellipse(x0, SY + 4, RX * (0.2 + 0.85 * u), RY * (0.2 + 0.85 * u), 0, 0, TAU); strich(c, 9 * (1 - u) + 4, `rgba(140,8,26,${a})`); c.beginPath(); c.ellipse(x0, SY + 9, RX * (0.2 + 0.85 * u), RY * (0.2 + 0.85 * u), 0, 0.1, PI - 0.1); strich(c, 4, `rgba(255,160,126,${a})`); }
    // Spiegelbild der Flasche, darin zittert das helle Etikett
    c.save(); c.globalAlpha *= 0.5 * smooth((k - 0.6) / 0.4); for (let i = 0; i < 6; i++) fleck(c, x0 + sin(t * 12 + i * 2) * (3 + i), SY + 26 + i * 11, 96 - i * 7, 5.5, i === 2 || i === 3 ? "#ffd9c6" : "#8c0a20"); c.restore();
    // Lichterkette spiegelt sich
    for (let i = 0; i < 7; i++) { const x = SX - RX * 0.8 + i * RX * 0.265 + sin(t * 7 + i) * 4; if (abs(x - x0) > 120) { fleck(c, x, SY - 34 + (i % 2) * 13, 13, 4, "rgba(255,214,130,.85)"); fleck(c, x + 3, SY - 24 + (i % 2) * 13, 7, 2.5, "rgba(255,214,130,.6)"); } }
    const bo = (r, a, b, w, col) => { c.beginPath(); c.ellipse(SX, SY + 2, RX * k * r, RY * k * r * 1.03, 0, a, b); strich(c, w, col); };
    bo(0.93, 0.32, 1.2, 15, GLANZ); bo(0.93, 1.27, 1.34, 15, GLANZ); bo(0.92, 1.7, 2.7, 9, ROTLL); bo(0.9, 3.3, 5.9, 8, "rgba(90,0,30,.45)");
  }, 6);
}
const ringe = (c, x, y, r, a = 1) => { fleck(c, x - 4, y + 4, r * 1.04, r * 0.23, `rgba(110,4,28,${0.55 * a})`); for (const [f, col] of [[1.02, ROTT], [1.16, ROTLL], [1.5, "rgba(255,160,130,.5)"]]) { c.beginPath(); c.ellipse(x, y, r * f, r * f * 0.24, 0, f > 1.1 ? 0.2 : 0, f > 1.1 ? PI - 0.2 : TAU); strich(c, 5, col); } };
/** Ketchupfrisur: gedreht wie Softeis, läuft über Stirn und Wangen; Unterkante bei 0,0 */
function frisur(c, k, t, lauf) {
  const w = sin(t * 11) * 3, l = 12 + 22 * lauf; at(c, 0, 0, 0, k, () => {
    form(c, rund([[-66, 10], [-70, -18], [-44, -36], [0, -32], [48, -36], [70, -16], [66, 12 + l * 0.5], [57, 22 + l], [48, 8 + l * 0.3], [42, 2], [34, 10 + l * 0.3], [26, 16 + l * 0.5], [18, 2], [2, -1], [-10, 3], [-18, 12 + l * 0.55], [-27, 5], [-38, 1], [-47, 14 + l * 0.6], [-57, 28 + l * 0.9], [-65, 14 + l * 0.4]], 6), ROT, () => { fleck(c, -10, 6, 72, 13, ROTD); fleck(c, 57, 14 + l, 5, 6, GLANZ); fleck(c, 38, -25, 19, 6, GLANZ, 0.12); fleck(c, -54, 18 + l, 4, 6, ROTLL); });
    for (const [x, y, a, b] of [[2 + w * 0.3, -44, 52, 19], [-2 + w * 0.6, -70, 38, 17], [3 + w * 0.9, -93, 25, 15]]) form(c, ell(x, y, a, b, -0.13), ROT, () => { fleck(c, x - 6, y + b * 0.8, a, b * 0.62, ROTD); fleck(c, x + a * 0.42, y - b * 0.36, a * 0.27, b * 0.22, GLANZ, -0.1); });
    form(c, q => { q.moveTo(-13 + w, -103); q.bezierCurveTo(-12 + w, -122, 2 + w, -126, 6 + w * 2, -140); q.bezierCurveTo(18 + w, -124, 20 + w, -112, 15 + w, -102); q.quadraticCurveTo(1 + w, -94, -13 + w, -103); }, ROT, () => fleck(c, 9 + w, -114, 3.5, 8, GLANZ, 0.1));
  });
}
function woelkchen(c, x, y, r) { if (r < 1) return; const B = [[0, 0, 1], [0.95, 0.15, 0.68], [-0.9, 0.2, 0.62], [0.3, -0.55, 0.65]], p = () => { c.beginPath(); for (const [a, b, q] of B) { c.moveTo(x + a * r + r * q, y + b * r); c.arc(x + a * r, y + b * r, r * q, 0, TAU); } }; p(); strich(c, 10, INK); p(); c.fillStyle = "#fff"; c.fill(); c.save(); p(); c.clip(); fleck(c, x - 4, y + r * 0.75, r * 1.7, r * 0.42, "#ffc9bb"); c.restore(); }

// ---------- Zuschauer am Tischrand ----------
function streuer(c, art, m, t) {
  const salz = art === "salz";
  fleck(c, -6, 1, 40, 8, "rgba(16,8,70,.45)");
  form(c, q => { q.moveTo(-31, -4); q.lineTo(-25, -80); q.lineTo(25, -80); q.lineTo(31, -4); q.quadraticCurveTo(0, 7, -31, -4); }, salz ? "#cfe6fb" : "#b8a4c4", () => {
    c.fillStyle = salz ? "#ffffff" : "#54405f"; c.beginPath(); c.moveTo(-40, -62); c.quadraticCurveTo(-10, -70, 6, -62); c.quadraticCurveTo(22, -56, 40, -64); c.lineTo(40, 10); c.lineTo(-40, 10); c.fill();
    const z = rng(salz ? 4 : 8); for (let i = 0; i < 16; i++) fleck(c, z(-26, 26), z(-56, 0), 2, 2, salz ? "#c4d6ee" : z() > 0.5 ? "#2f2338" : "#8d7799");
    c.fillStyle = linX(c, -30, 30, [[0, "rgba(20,10,90,.42)"], [0.5, "rgba(20,10,90,0)"]]); c.fillRect(-40, -90, 80, 100); linie(c, [[23, -72], [27, -16]], 5, "rgba(255,255,255,.85)");
  }, 4.5);
  form(c, q => { q.moveTo(-29, -78); q.bezierCurveTo(-30, -116, 30, -116, 29, -78); q.quadraticCurveTo(0, -71, -29, -78); }, salz ? "#dfe6f4" : "#4a4f68", () => { fleck(c, -14, -78, 26, 26, salz ? "#a9b4d0" : "#30344c"); fleck(c, 13, -96, 8, 5, salz ? "#fff" : "#a6adc8", 0.5); for (const [x, y] of [[-9, -96], [2, -100], [-3, -90], [9, -91]]) fleck(c, x, y, 2.6, 2.2, INK); }, 4.5);
  miene(c, 0, -46, 12, m, t, !salz && (m === "schlaf" || m === "satt"));
}
/** Cocktailschirmchen: k = offen 0..1, Griff bei 0,0 */
function schirmchen(c, k, nass, t) {
  const r = 96 * k, h = mix(64, 50, k), Y = -150; linie(c, [[0, 0], [0, Y - 4]], 11, INK); linie(c, [[0, 0], [0, Y - 4]], 5, "#e9b264");
  if (k < 0.05) { form(c, poly([[-7, -80], [0, -156], [7, -80]]), "#ff5fa8", null, 4.5); return; }
  const n = 6, X = i => -r + 2 * r * i / n, dach = q => { q.moveTo(-r, Y + h); q.quadraticCurveTo(-r * 0.62, Y - 4, 0, Y); q.quadraticCurveTo(r * 0.62, Y - 4, r, Y + h); for (let i = n; i > 0; i--) q.quadraticCurveTo((X(i) + X(i - 1)) / 2, Y + h - 15, X(i - 1), Y + h); };
  form(c, dach, "#ff5fa8", () => { for (let i = 0; i < n; i += 2) { c.beginPath(); c.moveTo(0, Y - 4); c.quadraticCurveTo(X(i) * 0.75, Y + 6, X(i), Y + h + 9); c.lineTo(X(i + 1), Y + h + 9); c.quadraticCurveTo(X(i + 1) * 0.75, Y + 6, 0, Y - 4); c.fillStyle = "#ffe08a"; c.fill(); } c.fillStyle = linX(c, -r, r, [[0, "rgba(40,10,110,.42)"], [0.5, "rgba(40,10,110,.05)"], [1, "rgba(255,255,255,.2)"]]); c.fillRect(-r, Y - 10, 2 * r, h + 30); }, 5);
  if (nass > 0) form(c, rund([[r * -0.1, Y - 4], [r * 0.3, Y - 5], [r * 0.7, Y + 16], [r * 0.93, Y + h * 0.7], [r * 0.86, Y + h * 0.75 + 26 * nass], [r * 0.76, Y + h * 0.66], [r * 0.56, Y + h * 0.55], [r * 0.46, Y + h * 0.6 + 34 * nass], [r * 0.34, Y + h * 0.5], [r * 0.12, Y + h * 0.36], [r * 0.02, Y + h * 0.4 + 10 * nass], [r * -0.12, Y + 14]], 5), ROT, () => { fleck(c, r * 0.4, Y + h * 0.6, r * 0.5, 9, ROTD, 0.3); fleck(c, r * 0.5, Y + 11, 13, 4, GLANZ, 0.5); }, 4.5);
  shape(c, ell(0, Y - 5, 5.5, 5.5), "#e9b264", INK, 4);
}
/** Senf: spickt über den Kronenrand und ergibt sich mit einer Serviette */
function senf(c, m, t, flagge, pups) {
  fleck(c, -8, 2, 52, 9, "rgba(16,8,70,.45)");
  if (flagge > 0) { const w = -0.25 + sin(t * 15) * 0.26, hx = 62, hy = -72 - 22 * flagge; rohr(c, bogen([32, -70], [58, -50], [hx, hy], 8), 9, "#f2b61e"); at(c, hx, hy, w, 1, () => { linie(c, [[0, 8], [0, -86 * flagge]], 11, INK); linie(c, [[0, 8], [0, -86 * flagge]], 5, "#e9b264"); if (flagge > 0.6) { const v = sin(t * 15 + 1) * 7; form(c, rund([[2, -86], [28, -92 + v], [58, -84 - v], [60, -58 - v], [56, -40 - v], [28, -46 + v], [2, -40]], 5), "#fff", () => { fleck(c, 14, -42, 40, 13, "#cdd6ec"); fleck(c, 40, -68, 7, 5, ROT); }, 4.5); } }); hand(c, hx, hy + 2, -0.4 + w, 0.7); }
  form(c, rund([[-40, -8], [-42, -60], [-38, -112], [-22, -138], [22, -138], [38, -112], [42, -60], [40, -8], [0, 1]], 6), "#ffc820", () => { fleck(c, -42, -60, 30, 90, "#d98d10"); fleck(c, 0, 0, 60, 14, "#d98d10"); linie(c, [[29, -106], [33, -40]], 9, "rgba(255,250,214,.85)"); }, 5);
  form(c, box(-23, -154, 46, 20, 6), "#4d9e3a", () => fleck(c, -18, -140, 22, 14, "#2e7032"), 4.5); form(c, poly([[-13, -152], [-5, -184], [5, -184], [13, -152]]), "#4d9e3a", null, 4.5);
  if (pups > 0) form(c, rund([[-12, -180], [-15, -194], [-5, -202], [2, -214 - 8 * pups], [9, -201], [15, -192], [11, -180], [0, -176]], 5), "#ffd84a", () => fleck(c, 5, -194, 3.5, 5, "#fff8d0"), 4);
  miene(c, 0, -88, 17, m, t);
}
/** Fans hinter der Bande: spicken erst, reißen dann ihre Pommes hoch */
const FANS = [[78, 0, 1], [262, 1, 0], [548, 3, 0], [812, 4, 1], [1010, 2, 0], [1352, 1, 1], [1462, 0, 0], [1586, 2, 1], [1694, 4, 0]], HAUT = ["#f4c79c", "#8d5a36", "#c98a5a", "#ffdcb8", "#6b4228"], HAAR = ["#5a2f1c", "#1d1830", "#2c2138", "#e0a23a", "#191428"];
function fans(c, t, col, colG) {
  if (t < RUCK - 0.05) return;
  ebene(c, "fans", -40, 130, W + 40, 312, b => FANS.forEach(([x, i, e], j) => {
    const da = back(teil(t, RUCK - 0.04 + (j % 4) * 0.012, 0.1)), jub = back(teil(t, KLATSCH + 0.05 + (j * 5 % 7) * 0.012, 0.12)), hu = abs(sin(t * 15 + j * 1.3)) * 9 * teil(t, 1, 0.08), y = 312 + 70 * (1 - da) + 22 * (1 - jub) - hu, h = HAUT[i], tr = e ? col : colG, sw = sin(t * 15 + j) * 5;
    for (const f of [-1, 1]) { const P = bogen([x + f * 20, y - 20], [x + f * 40, y - 30], [x + f * (30 + 3 * jub) + sw, y - 28 - 54 * jub], 7); linie(b, P, 18, INK); linie(b, P, 11, tr); if (f === (j % 2 ? 1 : -1)) fritte(b, gerade(P[7][0], P[7][1] + 8, P[7][0] + f * 8, P[7][1] - 44), 15, { saat: j + 2, lw: 4 }); shape(b, ell(P[7][0], P[7][1], 9.5, 9), h, INK, 4); }
    form(b, box(x - 25, y - 32, 50, 60, 16), tr, () => { b.fillStyle = "rgba(255,255,255,.8)"; b.fillRect(x - 30, y - 12, 60, 8); }, 4.5);
    form(b, ell(x, y - 48, 23, 22), h, () => fleck(b, x - 8, y - 28, 26, 10, "rgba(60,10,60,.3)"), 4.5); form(b, q => { q.arc(x, y - 50, 24, PI * 1.02, -PI * 0.02); q.quadraticCurveTo(x + 6, y - 62, x - 24, y - 50); q.closePath(); }, HAAR[i], null, 4);
    if (i % 2) shape(b, ell(x, y - 77, 9, 8), HAAR[i], INK, 4); miene(b, x, y - 46, 8, jub > 0.5 ? "froh" : "schreck", t);
  }), b => { b.fillStyle = "rgba(34,14,92,.36)"; b.fillRect(-60, 100, W + 120, 240); glow(b, SX, 330, 420, "255,90,50", 0.35 * wert(t, KLATSCH, 0.1), 0.6); });
}
/** Lichterkette: schaukelt, sobald der Schwall einschlägt */
function kette(c, t) {
  const st = max(0, t - KLATSCH), sw = st > 0 ? sin(st * 21) * exp(-st * 3) : 0;
  for (const [x0, y0, x1, y1, d] of [[-60, -128, 640, -136, 92], [640, -136, 1105, -136, 44], [1105, -136, 1830, -122, 96]]) {
    const n = Math.round((x1 - x0) / 66), p = f => [mix(x0, x1, f) + sw * 16 * sin(f * PI), mix(y0, y1, f) + 4 * f * (1 - f) * d + sw * 14 * sin(f * TAU)]; linie(c, Array.from({ length: 25 }, (_, i) => p(i / 24)), 5, "#0c1236");
    for (let i = 1; i < n; i++) { const [x, y] = p(i / n), col = ["#ffd45e", "#ff8a4a", "#fff0b0"][i % 3]; glow(c, x, y + 17, 46, "255,196,96", 0.6); at(c, x, y, sw * 0.7, 1, () => { linie(c, [[0, 0], [0, 7]], 9, "#0c1236"); shape(c, ell(0, 17, 9.5, 11.5), col, "#0c1236", 4); fleck(c, 3, 13, 3, 4, "#fffdf0"); }); }
  }
}
/** Riesenserviette wischt alles weg */
function serviette(c, t) {
  if (t < WISCH) return; const X = wischX(t), w = sin(t * 40) * 10, P = [[X - 14, -420], [X - 44 + w, -240], [X - 12, -80], [X - 56 - w, 90], [X - 18, 260], [X - 62 + w, 430], [X - 22, 600], [X - 48, 820]], Q = [[X + 236, 820], [X + 280, 620], [X + 226 + w, 450], [X + 276, 250], [X + 214, 90], [X + 266 - w, -90], [X + 224, -260], [X + 260, -420]];
  form(c, q => { zug(q, [...kurve(P, 8), ...kurve(Q, 8)]); q.closePath(); }, "#ffffff", () => {
    c.fillStyle = linX(c, X - 60, X + 280, [[0, "rgba(70,80,150,.42)"], [0.22, "rgba(70,80,150,.04)"], [0.6, "rgba(70,80,150,0)"], [1, "rgba(70,80,150,.38)"]]); c.fillRect(X - 90, -500, 420, 1400);
    for (const [a, y, b] of [[70, -300, 40], [130, -60, -30], [84, 200, 46], [150, 420, -34], [90, 640, 30]]) linie(c, bogen([X + a, y - 130], [X + a + b, y], [X + a - 6, y + 130], 10), 8, "rgba(110,126,186,.45)");
    form(c, rund([[X - 90, 420], [X + 20, 400], [X + 74, 450], [X + 40, 520], [X + 104, 575], [X + 50, 640], [X + 70, 700], [X - 90, 740]], 6), ROT, () => { fleck(c, X + 30, 470, 18, 9, GLANZ, 0.4); fleck(c, X, 700, 90, 30, ROTD); }, 5); for (const [a, y, r] of [[110, 480, 13], [96, 380, 9], [128, 660, 10]]) fleck(c, X + a, y, r, r * 0.9, ROT);
    for (let y = -400; y < 820; y += 34) fleck(c, X + 206, y, 3.5, 3.5, "rgba(110,126,186,.55)");
  }, 7);
  for (const [a, y, r] of [[350, 420, 26], [430, 600, 34], [390, 180, 22]]) shape(c, star(X + a, y, r * 0.22, r, 4), "#fff", INK, 4);
}

// ---------- Ablauf ----------
let RUHE = null;   // läuft die Serviette über einen Spieler, steht er wieder da
export default {
  name: "Ketchupflasche", satz: "Erst kommt nichts, dann kommt nichts, dann kommt alles.",
  momente: [0.345, 0.69, 1.13],
  szene: {
    dur: K.ENDE, still: 1.13, hoch: 410, ball: true, react: { opp: "keWeg", me: "keWeg" },
    reaktionen: { keWeg: (p, r, t) => (RUHE && t > WISCH && wischX(t) + 90 < (RUHE.dir > 0 ? p.x : W - p.x) ? null : { dy: -9000, feet: true }) },
    start(s, a) { RUHE = a.calm ? null : s; },
    // ---------- Hinten: Abend im Stadion, Lichterkette, Tisch, Zuschauer ----------
    back(c, s) {
      const t = s.t, an = wert(t, 0, 0.2), k = t - KLATSCH, nass = wert(k, 0, 0.12), colG = [COL.p1, COL.p2][1 - s.i];
      buehne(c, s, () => {
        c.save(); c.globalAlpha *= an;
        c.fillStyle = lin(c, -300, K.FT + 60, [[0, "rgba(14,8,64,.8)"], [0.55, "rgba(30,12,84,.62)"], [0.94, "rgba(40,14,80,.5)"], [1, "rgba(20,12,70,.34)"]]); c.fillRect(-900, -1200, W + 1800, 2000);
        // Zwei Scheinwerfer auf die Flasche
        const zx = mix(FX0 - 140, FX1, wert(t, RUCK, 0.12)); c.save(); c.globalCompositeOperation = "screen"; for (const x of [zx + 390, zx - 430]) for (const b of [1, 0.78, 0.5]) { c.fillStyle = lin(c, -270, 430, [[0, "rgba(255,206,96,.17)"], [1, "rgba(255,190,90,.03)"]]); c.beginPath(); c.moveTo(x - 26 * b, -330); c.lineTo(x + 26 * b, -330); c.lineTo(zx + 190 * b, 480); c.lineTo(zx - 190 * b, 480); c.fill(); } c.restore();
        glow(c, zx, 130, 380, "255,196,120", 0.36 + 0.18 * nass, 1); if (nass > 0) glow(c, SX, 440, 760, "255,60,40", 0.42 * nass, 0.5);
        kette(c, t); fans(c, t, s.col, colG); c.restore();
        c.save(); c.globalAlpha *= clamp(t / 0.05, 0, 1); tisch(c, t, nass);
        // Salz und Pfeffer: schlafen ein, wachen auf, spannen den Schirm auf
        const da = back(teil(t, 0.05, 0.13)), sm = t < 0.5 ? "schlaf" : t < 0.63 ? "neugier" : t < 0.98 ? "schreck" : "froh", auf = back(teil(t, 0.7, 0.1)), duck = wert(t, 0.76, 0.08) * (1 - wert(t, 0.98, 0.08)), lehn = t < 0.5 ? 0.1 : 0, hu = t > 0.98 ? abs(sin((t - 0.98) * 15)) * 7 : t > 0.5 && t < 0.58 ? sin((t - 0.5) / 0.08 * PI) * 16 : 0;
        const zit = t > 0.64 && t < KLATSCH ? sin(t * 85) * 2 : 0, sc = 0.92;
        at(c, 430 + zit, 430 - hu, lehn, sc * da, () => streuer(c, "salz", sm, t), sc * da * (1 - 0.18 * duck)); at(c, 494 - zit, 434 - hu * 0.7, -lehn, sc * da, () => streuer(c, "pfeffer", sm, t + 0.3), sc * da * (1 - 0.18 * duck));
        if (t > 0.62) at(c, 463, 422 + duck * 16 - hu * 0.6, 0.05 + sin(t * 9) * 0.03 + 0.1 * nass * exp(-k * 6), back(teil(t, 0.62, 0.07)), () => schirmchen(c, auf, wert(k, 0.09, 0.1), t));
        // Senf spickt hinter der Welle hervor
        const se = back(teil(t, 0.93, 0.13)); if (t > 0.93) at(c, 900, mix(560, 448, se), sin(t * 8) * 0.03, 1.02, () => senf(c, t < 1.04 ? "schreck" : "neugier", t, back(teil(t, 1.02, 0.09)), teil(t, 0.96, 0.05)));
        c.restore();
      });
    },
    // ---------- Vorn ----------
    front(c, s, a) {
      /* oberer Bildrand: am Handy hängt die Flasche etwas kleiner */ const M = c.getTransform(), oben = -M.f / M.d, t = s.t, k = t - KLATSCH, x0 = i => (s.dir > 0 ? s.pos[i] : W - s.pos[i]), g = 1.02, colG = [COL.p1, COL.p2][1 - s.i];
      if (!a.calm) { einmal(s, "schwall", SCHWALL, () => a.shake(10)); einmal(s, "klatsch", KLATSCH, () => a.shake(30)); }
      buehne(c, s, () => {
        c.globalAlpha *= clamp(t / 0.05, 0, 1);
        // Die Leuchtringe der beiden Spieler verschwinden unter der Decke
        c.save(); c.beginPath(); for (const x of [x0(0), x0(1)]) { c.moveTo(x + 84, BODEN); c.ellipse(x, BODEN, 84, 22, 0, 0, TAU); } c.clip(); tisch(c, t, wert(k, 0, 0.12)); c.restore();
        // ---------- Flasche: Lage und Zustand ----------
        const nach = KLOPF.reduce((m, z) => m + (t > z ? exp(-(t - z) * 24) * cos((t - z) * 62) : 0), 0), dick = wert(t, 0.57, 0.12) * (1 - wert(t, SCHWALL, 0.1)), leer = wert(t, SCHWALL + 0.02, 0.16), auf = wert(t, RUCK, 0.11), pf = teil(t, PFFT, 0.12), pfs = sin(pf * PI), FX = mix(FX0, FX1, auf);
        const steil = back(teil(t, RUCK, 0.13)), zitt = sin(t * 92) * dick, stoss = t > SCHWALL ? sin((t - SCHWALL) * 60) * exp(-(t - SCHWALL) * 14) * 12 : 0, ein = back(teil(t, 0, 0.16));
        const bw = mix(-1.06, 0, steil) + nach * 0.035 + zitt * 0.014 + (auf >= 1 ? sin(t * 5) * 0.012 : 0), gross = clamp((SPITZE - 16 - oben) / (FH + 15), 0.8, 1), bs = mix(0.8, gross, auf), bx = FX + mix(260, 0, ein) + nach * 13 * (1 - auf) + zitt * 2, by = mix(497, SPITZE, steil) + mix(-60, 0, ein) + nach * 7 * (1 - auf) - stoss - pfs * 14 + (auf >= 1 ? sin(t * 6) * 3 : 0), H = FH * (1 - 0.07 * dick - 0.05 * pfs - 0.05 * max(0, nach) + 0.04 * (stoss / 12));
        const se = back(teil(k, 0, 0.17)), hk = eo(k / 0.13) * mix(1, 0.7, wert(k, 0.2, 0.3)), froh = t > 1.04;
        // ---------- See mit Krone ----------
        // wächst vom Einschlag aus
        if (se > 0.12) { const v = (FX - SX) * pos(1 - se); at(c, v, 0, 0, 1, () => { krone(c, min(se, 1.06), hk, t, wert(k, 0.2, 0.3)); see(c, min(se, 1.06), t, FX - v); }); }
        const inSee = (x, y, d, w, saat, z) => { const q = back(teil(k, z, 0.1)); if (q <= 0) return; ringe(c, x, y, d * 0.95 * q, 0.8); c.save(); c.beginPath(); c.rect(x - 200, y - 400, 400, 400); c.ellipse(x, y, d * 0.8, d * 0.2, 0, 0, PI); c.clip(); at(c, x, y + 26 + (1 - q) * 90 + sin(t * 8 + saat) * 2, w + sin(t * 6 + saat) * 0.03, 1, () => fritte(c, gerade(0, 0, 0, -118), d, { ende: true, saat })); c.restore(); };
        inSee(1528, 610, 31, 0.36, 4, 0.13); inSee(1566, 618, 29, 0.04, 9, 0.16);

        // ---------- Gegner: gähnt, bekommt ein Tröpfchen, sieht es kommen, dann alles ----------
        const gx = mix(mix(x0(1 - s.i), FX0, wert(t, 0, 0.16)), FX1, auf), kopfY = BODEN - 110 * g - 3, tr = teil(t, LOS, TIPP - LOS);
        if (k < 0) {
          fleck(c, gx - 6, BODEN + 4, 58, 9, "rgba(24,10,80,.42)"); const gaehnt = t > 0.14 && t < 0.52, sieht = t > 0.64, duck = wert(t, SCHWALL, 0.07), zi = sieht ? sin(t * 80) * 2.5 : 0;
          at(c, gx + zi, BODEN, gaehnt ? -0.06 : 0, g, () => {
            figur(c, "gegner", s.gegner, colG, { dir: -1, mood: sieht ? "sad" : t > TIPP ? "happy" : "", blink: gaehnt, look: t < 0.14 ? PI : -1.8, srot: gaehnt ? abs(sin(t * 22)) * 0.35 : 0, t }, 0.7);
            if (gaehnt) { const o = pos(sin(teil(t, 0.15, 0.35) * PI)) ** 0.5; form(c, ell(-8, -30, 12, 5 + 11 * o), "#7a1f2b", () => fleck(c, -8, -19, 9, 6, "#ff8f9c"), 4); fleck(c, -30, -36, 4, 6, "#9fe3ff"); }
          }, g * (1 - duck * 0.2 + 0.03 * sin(teil(t, TIPP, 0.06) * PI) * -1));
          if (tr > 0 && tr < 1) tropfen(c, FX0, mix(by + 14, kopfY - 8, tr ** 2), 11);
          if (tr >= 1) { form(c, rund([[gx - 21, kopfY + 6], [gx - 14, kopfY - 9], [gx + 4, kopfY - 13], [gx + 20, kopfY - 3], [gx + 18, kopfY + 8], [gx + 6, kopfY + 7], [gx, kopfY + 22], [gx - 8, kopfY + 7]], 6), ROT, () => fleck(c, gx + 7, kopfY - 6, 6, 3, GLANZ), 4.5); const p = teil(t, TIPP, 0.07); if (p < 1) for (const f of [-1, 1]) tropfen(c, gx + f * (20 + 30 * p), kopfY - 10 - 34 * sin(p * PI * 0.8), 5 * (1 - p * 0.5), f * 1.1); }
        } else if (k > 0.03) {
          const hoch = back(teil(k, 0.05, 0.16)), hu = froh ? abs(sin((t - 1.04) * 16)) * 8 : 0, y = SY + 32 + (1 - hoch) * 165 - hu, wi = froh ? sin(t * 16) * 0.05 : 0, S = 1.42;
          ringe(c, FX, SY + 8, 96 * clamp(hoch, 0, 1.05));
          c.save(); c.beginPath(); c.rect(FX - 260, -500, 520, SY + 502); c.ellipse(FX, SY + 2, 82, 20, 0, 0, PI); c.clip();
          at(c, FX, y, wi, S, () => {
            figur(c, "gegner", s.gegner, colG, { dir: -1, mood: froh ? "happy" : "angry", look: -1.8, t, ohneSchuh: true }, 0.9, 1);
            if (froh) form(c, q => { q.moveTo(-17, -27); q.quadraticCurveTo(-19, -8, -8, -8); q.quadraticCurveTo(3, -8, 1, -27); q.closePath(); }, "#ff8f9c", () => { linie(c, [[-8, -27], [-8, -16]], 3, "#d95a72"); }, 3.5);
            // Sprenkel im Gesicht
            for (const [x, q, r] of [[40, -40, 5.5], [-42, -36, 6.5], [30, -22, 4]]) { fleck(c, x, q, r + 1.6, r + 1.4, ROTT); fleck(c, x, q, r, r * 0.9, ROT); fleck(c, x + r * 0.3, q - r * 0.3, r * 0.3, r * 0.25, GLANZ); }
          });
          c.restore(); c.beginPath(); c.ellipse(FX, SY + 2, 82, 20, 0, 0.08, PI - 0.08); strich(c, 5, INK); c.beginPath(); c.ellipse(FX, SY + 10, 78, 18, 0, 0.35, 1.9); strich(c, 7, ROTLL);
          at(c, FX, y - 104 * S, wi, clamp(hoch, 0.1, 1.1), () => frisur(c, 1.16, t, wert(t, 1.0, 0.45)));
          // Er tunkt selbst: Pommes in die eigene Frisur
          const na = back(teil(t, 1.0, 0.1)); if (t > 1) { const tipp = sin((t - 1) * 14) * 8, hx = FX + 158, hy = SY - 96; ringe(c, FX + 122, SY + 8, 17 * min(1, na), 0.9); c.save(); c.beginPath(); c.rect(FX - 200, -600, 700, SY + 608); c.clip(); c.translate(0, (1 - na) * 240); rohr(c, bogen([FX + 122, SY + 6], [FX + 186, SY - 30], [hx, hy], 9), 13, colG); fritte(c, gerade(hx + 34, hy + 30, FX + 44 + tipp, SY - 202 - tipp * 0.6), 33, { dip: 0.32, saat: 5 }); hand(c, hx, hy, -2.4, 1.25); c.restore(); }
        }
        // ---------- Schwall und letzter Faden ----------
        if (t > SCHWALL && k < 0.12) { const u = teil(t, SCHWALL, KLATSCH - SCHWALL), tuff = SY + 32 + (1 - back(teil(k, 0.05, 0.16))) * 165 - 104 * 1.42 - 118, y1 = mix(mix(by, SY + 12, u ** 1.4), tuff, wert(k, 0.055, 0.06)), zu = 1 - wert(k, 0.05, 0.1), br = clamp(u * 1.5, 0, 1) * zu; strahl(c, FX, by - 6, y1, 17 + 19 * zu, 20 + 74 * br, t);
          if (zu > 0.2) { const b = 136 * clamp(u * 1.3, 0.2, 1) * zu; form(c, rund([[FX - b, y1 + b * 0.1], [FX - b * 0.8, y1 - b * 0.34], [FX - b * 0.3, y1 - b * 0.5], [FX + b * 0.34, y1 - b * 0.48], [FX + b * 0.82, y1 - b * 0.32], [FX + b, y1 + b * 0.12], [FX + b * 0.7, y1 + b * 0.5], [FX, y1 + b * 0.62], [FX - b * 0.7, y1 + b * 0.48]], 6), lin(c, y1 - b * 0.5, y1 + b * 0.6, [[0, ROTL], [0.5, ROT], [1, ROTD]]), () => { fleck(c, FX + b * 0.45, y1 - b * 0.2, b * 0.24, b * 0.09, GLANZ, 0.2); fleck(c, FX + b * 0.1, y1 - b * 0.32, b * 0.1, b * 0.05, GLANZ); }, 6); } }
        const reiss = wert(t, PFFT - 0.05, 0.07); if (k >= 0.12 && reiss < 1) { const oben = SY + 32 - 104 * 1.42 - 138; strahl(c, FX, by - 4, mix(oben + 4, by + 8, reiss), 14 * (1 - reiss * 0.6), 17 * (1 - reiss * 0.8), t, 1); }
        at(c, bx, by, bw, bs, () => flasche(c, { H, dick, leer, t, rotlicht: 0.5 * wert(k, 0, 0.1), miene: t > PFFT + 0.02 ? "satt" : t > 1.0 ? "froh" : t > SCHWALL ? "schreck" : t > 0.57 ? "press" : max(0, nach) > 0.25 ? "press" : "schlaf" }), bs * (1 - 0.02 * dick));
        // Das Tröpfchen lässt sich Zeit; später hängt wieder eins und bebt
        if (t > 0.4 && t < LOS) tropfen(c, bx, by + 13, 11 * wert(t, 0.4, 0.12)); if (t > 0.64 && t < SCHWALL) tropfen(c, bx + zitt * 2, by + 15, 15 * wert(t, 0.64, 0.08), zitt * 0.12);
        // Zitterbögen an der prallen Flasche
        if (dick > 0.4) at(c, bx, by, bw, bs, () => { for (const f of [-1, 1]) for (const [dx, y, l] of [[-14, -330, 48], [8, -262, 74], [-10, -194, 48]]) { const x = f * (200 + dx + zitt * 5), P = bogen([x, y - l / 2], [x + f * 15, y], [x, y + l / 2], 6); linie(c, P, 15, INK); linie(c, P, 7, "#fff"); } });

        // ---------- Ball: Klopfpodest, dann hüpft er weg und schwimmt als Knödel ----------
        { const BX = 1058, hp = t > 0.13 && t < 0.55 ? 1 - smooth(abs(sin((t - 0.13) / 0.14 * PI)) * 2.5) : 0, x1 = mix(mix(90, KX, eo(t / 0.15)), 776, wert(t, 0.54, 0.16)), y1 = mix(520, BODEN - 34, teil(t, 0, 0.12) ** 2);
          if (k < 0) { fleck(c, x1 - 5, BODEN + 3, 34, 7, "rgba(24,10,80,.42)"); at(c, x1, y1 + 8 * hp, 0, 1 + 0.14 * hp, () => drawBall(c, s.skin, 0, 0, 34, t < 0.54 ? 1 : 1 + (t - 0.54) * 9), 1 - 0.22 * hp); }
          else { const u = teil(k, 0, 0.24), X = mix(776, BX, eo(u)), Y = SY + 34 - sin(u * PI) * 330 + (1 - u) * -10 + sin(t * 7) * 3, im = u >= 0.96; if (im) ringe(c, X, SY + 48, 58); c.save(); if (im) { c.beginPath(); c.rect(X - 100, -500, 200, SY + 547); c.ellipse(X, SY + 46, 46, 12, 0, 0, PI); c.clip(); } drawBall(c, s.skin, X, Y - 10, 47, 1 + k * 5); if (im) form(c, rund([[X - 37, Y - 36], [X - 14, Y - 63], [X + 24, Y - 58], [X + 41, Y - 34], [X + 24, Y - 25], [X + 13, Y - 6], [X - 2, Y - 27], [X - 18, Y - 20], [X - 28, Y - 27]], 6), ROT, () => { fleck(c, X, Y - 24, 40, 8, ROTD); fleck(c, X + 14, Y - 50, 12, 4, GLANZ, 0.2); }, 4.5); c.restore(); if (im) { c.beginPath(); c.ellipse(X, SY + 46, 46, 12, 0, 0.1, PI - 0.1); strich(c, 4.5, INK); } } }

        // ---------- Pommestüte mit Sitzbank ----------
        const pk = back(teil(t, 0.8, 0.16)), wq = teil(t, 1.0, 0.34), wipp = sin(wq * TAU * 1.5) * 12 * (1 - wq), TXX = mix(-300, TX, pk), A = [TXX - 20, 600], B_ = [TXX + 200, 420 + wipp * 0.5], D_ = [TXX + 566, 492 + wipp * 1.8], sitz = 0.79, [EX, EY0] = biege([TX - 20, 600], [TX + 200, 420 + wipp * 0.5], [TX + 566, 492 + wipp * 1.8], sitz), EY = EY0 - 29;
        if (t > 0.8) {
          fleck(c, TXX - 26, 694, 150, 20, "rgba(18,8,70,.5)"); // Schatten von Bank und Reiter liegt auf der Decke
          c.beginPath(); c.moveTo(TXX + 90, 640); c.quadraticCurveTo(TXX + 330, 604, TXX + 500, 622); c.quadraticCurveTo(TXX + 520, 640, TXX + 480, 650); c.quadraticCurveTo(TXX + 300, 640, TXX + 90, 672); c.fillStyle = "rgba(18,8,70,.36)"; c.fill();
          at(c, TXX, 690, 0, 0.88, () => tuete(c, false, wipp / 6 + (1 - pk))); fritte(c, bogen(A, B_, D_, 22), 60, { ende: true, saat: 5, lw: 6 }); at(c, TXX, 690, 0, 0.88, () => tuete(c, true, 0));
        }

        // ---------- Schütze: klopft, gibt auf, dreht sich weg, wird überrascht, macht es sich gemütlich ----------
        const ab = teil(t, SCHWALL + 0.03, 0.2), hp = t > 0.13 && t < 0.55 ? abs(sin((t - 0.13) / 0.14 * PI)) : 0, los = wert(t, 0, 0.13), lande = wert(t, 0.55, 0.09), S = mix(g, 1.22, ab), auf_ = t > 0.62 && ab <= 0;
        let px = mix(mix(x0(s.i), KX, los), 610, lande), py = mix(mix(BODEN, BODEN - 66, los) - sin(los * PI) * 50 - 62 * hp, BODEN, lande ** 2), dreh = t < 0.55 ? 0.12 * hp : 0;
        if (ab > 0) { px = mix(610, EX, ab); py = mix(BODEN, EY, ab) - sin(ab * PI) * 170; dreh = ab < 1 ? ab * TAU : sin((t - 1) * 13) * 0.05; }
        if (ab <= 0 && lande > 0.2) fleck(c, px - 6, BODEN + 4, 58, 9, "rgba(24,10,80,.42)");
        const nase = t > NASE, F = [FX0 + 0.87 * FH * 0.8 * -1, 497 - 0.5 * FH * 0.8], schlag = KLOPF.reduce((m, z) => max(m, 1 - abs(t - z - 0.012) / 0.05), 0);
        // Klopfender Arm liegt hinter dem Kopf
        const arm = t > 0.1 && t < 0.56; let hx = 0, hy = 0; if (arm) { const z = pos(schlag) ** 0.6, hol = [px - 8, py - 162]; hx = mix(hol[0], F[0] - 18, z); hy = mix(hol[1], F[1] + 6, z); rohr(c, bogen([px + 30, py - 52], [px + mix(74, 58, z), py - mix(108, 70, z)], [hx, hy], 9), 14, s.col); }
        if (auf_) for (const f of [-1, 1]) { const z = back(teil(t, 0.62, 0.07)) * (0.9 + 0.1 * sin(t * 20)); rohr(c, bogen([px + f * 46, BODEN - 44], [px + f * 82, BODEN - 26], [px + f * (60 + 34 * z), BODEN - 44 - 26 * z], 7), 12, s.col); hand(c, px + f * (64 + 36 * z), BODEN - 50 - 28 * z, f > 0 ? -0.7 : -2.4, 0.95, true); }
        at(c, px, py, dreh, S, () => {
          figur(c, "schuetze", s.ch, s.col, { dir: auf_ ? -1 : 1, ohneSchuh: ab >= 1, mood: nase ? "" : ab > 0 ? "happy" : t < 0.5 ? "angry" : auf_ ? "sad" : "", look: nase ? 0.9 : auf_ ? PI : ab >= 1 ? 0.5 : -0.9, t }, 0.9, ab >= 1 ? 0.35 : 0);
          if (ab >= 1) { const l = back(teil(t, 1.0, 0.09)); at(c, 2, -26, 0, l, () => { form(c, q => { q.moveTo(-34, 0); q.quadraticCurveTo(0, 15, 34, 0); q.quadraticCurveTo(38, 26, 20, 34); q.quadraticCurveTo(0, 42, -20, 34); q.quadraticCurveTo(-38, 26, -34, 0); }, "#fff", () => { fleck(c, -16, 34, 34, 13, "#ccd6ee"); fleck(c, 2, 21, 8.5, 7.5, ROT); shape(c, star(2, 14, 1.8, 6, 5, PI / 2, 0.7), "#49b851", null); }, 4); }); drawWornShoe(c, undefined, 7, 19, 21, 1, s.col, 0.12 + sin(t * 13) * 0.12, 1); }
          if (nase) form(c, rund([[-6, -52], [2, -64], [16, -64], [24, -52], [18, -42], [12, -34], [6, -42]], 6), ROT, () => fleck(c, 13, -57, 5, 3, GLANZ), 4);
        });
        if (arm) { const e = pos(schlag); if (e > 0.1) { shape(c, star(F[0] - 2, F[1], 24 * e, 58 * e, 9, 0.2 + t), "#fff", INK, 5); shape(c, star(F[0] - 2, F[1], 13 * e, 32 * e, 9, 0.2 + t), GELB, null); } hand(c, hx, hy, mix(-1.4, 0.35, pos(schlag)), 1.3); }
        const tunk = ab >= 1 ? wert(t, 1.0, 0.08) : 0;
        if (tunk) { const r = sin(t * 9) * 6, X = px + 104, Y = py - 30, sp = [mix(X + 50, 884 + r, tunk), mix(Y + 70, SY + 14, tunk)]; rohr(c, bogen([px + 58, py - 44], [px + 82, py - 10], [X, Y], 8), 14, s.col); ringe(c, sp[0] + 2, SY + 10, 34); const w = atan2(sp[1] - Y, sp[0] - X); fritte(c, gerade(X - cos(w) * 48, Y - sin(w) * 48, ...sp), 36, { dip: 0.24, saat: 11 }); hand(c, X, Y, w - 1.1, 1.3); c.beginPath(); c.ellipse(sp[0] + 2, SY + 14, 27, 8, 0, 0, PI); strich(c, 5, ROTLL); }

        // ---------- Pffft: der allerletzte Tropfen fliegt dem Schützen auf die Nase ----------
        if (t > PFFT) { const e = teil(t, PFFT, 0.2); c.save(); c.globalAlpha *= 1 - smooth((e - 0.6) / 0.4); woelkchen(c, FX - 34 - 70 * e, by + 28 + 10 * e, 18 + 20 * eo(e)); woelkchen(c, FX + 34 + 46 * e, by + 24 + 14 * e, 11 + 11 * eo(e)); c.restore(); if (!nase) { const f = teil(t, PFFT, NASE - PFFT); tropfen(c, mix(FX - 20, EX + 12, f), mix(by + 10, EY - 64, f) - sin(f * PI) * 90, 14, 1.2 - f); } }
        // ---------- Tropfen fliegen, Kleckse landen ----------
        if (k > 0) {
          for (const [x, y, r, d] of [[1668, 668, 24, 0.13], [676, 690, 27, 0.12], [596, 706, 15, 0.16], [566, 652, 11, 0.18], [1620, 706, 15, 0.17]]) if (k > d) klecks(c, x, y, r * back(teil(k, d, 0.08)));
          for (const [zx, zy, r, d] of [[1416, 300, 14, 0], [1502, 232, 23, 0.01], [1590, 172, 13, 0], [1662, 296, 18, 0.02], [1440, 158, 11, 0.02], [1108, 292, 15, 0], [1030, 196, 11, 0.02], [806, 214, 17, 0.01], [756, 190, 11, 0.02]]) { const q = k - d - 0.025; if (q <= 0) continue; const vx = (zx - SX) / 0.4775, vy = (zy - 680) / 0.225, X = SX + vx * (0.27 + q * 0.95), Y = SY - 60 + vy * q + 2560 * q * q; if (Y < 690) tropfen(c, X, Y, r * back(q / 0.05), atan2(-vx * 0.95, vy + 5120 * q)); }
        }
      });
      buehne(c, s, () => serviette(c, t), true);
    },
    // ---------- Auch die Kamera bekommt etwas ab ----------
    screen(c, s) {
      const t = s.t, d = t - KLATSCH - 0.05; if (d <= 0 || t > FERTIG) return; const w = c.canvas.width, h = c.canvas.height, u = min(w / 1920, h / 1080);
      c.save(); if (s.dir < 0) { c.translate(w, 0); c.scale(-1, 1); } if (t > WISCH) { c.beginPath(); c.rect(0, 0, pos(wischX(t) / W * w), h); c.clip(); } c.lineJoin = c.lineCap = "round";
      for (const [x, y, r, l, z] of [[w - 24 * u, 150 * u, 1.05, 190, 0]]) { const q = back(teil(d, z, 0.07)), L = l * eo((d - z) / 0.6); if (q <= 0) continue;
        at(c, x, y, 0, u * r * 1.25 * q, () => { const p = rund([[-88, -8], [-58, -34], [-66, -76], [-26, -56], [6, -92], [28, -54], [74, -66], [62, -22], [100, 8], [58, 24], [54, 52], [34 + 3, 60 + L], [14, 74 + L], [-2, 60 + L], [-8, 50], [-30, 40], [-40, 64 + L * 0.4], [-54, 66 + L * 0.4], [-60, 34]], 7); c.save(); c.translate(-9, 12); c.fillStyle = "rgba(10,4,50,.35)"; c.beginPath(); p(c); c.fill(); c.restore(); form(c, p, lin(c, -90, 90 + L, [[0, ROTL], [0.4, ROT], [1, ROTD]]), () => { c.beginPath(); p(c); strich(c, 16, "rgba(120,4,28,.45)"); fleck(c, -34, -14, 20, 9, GLANZ, 0.5); fleck(c, -8, -30, 6, 5, GLANZ, 0.6); fleck(c, 22, 52 + L, 5, 12, GLANZ); }, 6); }); }
      c.restore();
    },
  },
};
