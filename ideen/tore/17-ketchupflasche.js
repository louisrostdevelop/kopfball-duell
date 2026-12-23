// Ketchupflasche: Der Schütze klopft und klopft. Ein Tröpfchen. Dann kommt alles, und der Gegner trägt eine Ketchupfrisur.
import * as K from "../kit.js";
const { COL, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, inside, lin, linX, mix, poly, rng, rohr, shape, smooth, strich } = K;
const L = 5, ROT = "#ea2a22", ROTL = "#ff6a4d", ROTD = "#ae1424", GLANZ = "#ffd2c0", GELB = "#ffc93c", GELBL = "#ffe88f", GELBD = "#d98a1f", PAP = "#fffaf0", PAPD = "#e3d6c4";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); if (!o.ohneSchuh) drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, o.srot || 0, 1); };
/** Weltkoordinaten, für das rechte Tor gespiegelt: Das Tor des Treffers liegt immer bei x = 0 */
const buehne = (c, s, fn) => { c.save(); if (s.dir < 0) { c.translate(W, 0); c.scale(-1, 1); } c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const ort = (s, x, y) => ({ x: s.dir > 0 ? x : W - x, y });
const SX = 1192, SY = 596, RX = 392, RY = 80, PX = 880, FX0 = 1040, FX1 = 1218, BODEN = 640, SCHWALL = 0.78, KLATSCH = 0.88, KLOPF = [0.2, 0.34, 0.48];
/** Weicher geschlossener Zug durch Punkte */
const weich = (q, P) => { const n = P.length, m = i => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; q.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) q.quadraticCurveTo(...P[i], ...m(i)); q.closePath(); };

// ---------- Tisch: Karopapier ----------
function papier(c, k) {
  const y0 = 392, y1 = 742, o = f => mix(PX, 150, f), breite = y => mix(560, 860, (y - y0) / (y1 - y0)) * k, z = rng(9);
  const P = []; for (let i = 0; i <= 14; i++) P.push([PX - breite(y0) + i / 14 * 2 * breite(y0), y0 + z(-7, 7)]); P.push([PX + breite(y1), y1], [PX - breite(y1), y1]);
  form(c, poly(P), PAP, () => {
    c.fillStyle = "rgba(58,186,196,.5)"; const n = 14;
    for (let i = 0; i < n; i += 2) { const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n; c.beginPath(); c.moveTo(PX + a * breite(y0), y0 - 20); c.lineTo(PX + b * breite(y0), y0 - 20); c.lineTo(PX + b * breite(y1), y1); c.lineTo(PX + a * breite(y1), y1); c.fill(); }
    let y = y0 + 8; for (let i = 0; y < y1; i++) { const h = 24 + i * 7; if (i % 2 === 0) c.fillRect(PX - 900, y, 1800, h); y += h; }
    c.fillStyle = lin(c, y0, y0 + 90, [[0, "rgba(20,50,90,.3)"], [1, "rgba(20,50,90,0)"]]); c.fillRect(-100, y0 - 20, W + 200, 120);
  }, L + 1);
}
/** Pommes liegend von a nach b, Dicke d */
function pommes(c, x0, y0, x1, y1, d, dip = 0) {
  const w = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0);
  at(c, x0, y0, w, 1, () => form(c, q => { q.moveTo(0, -d * 0.5); q.quadraticCurveTo(l * 0.5, -d * 0.62, l - 4, -d * 0.48); q.quadraticCurveTo(l + d * 0.1, 0, l - 2, d * 0.5); q.quadraticCurveTo(l * 0.5, d * 0.4, 0, d * 0.5); q.closePath(); }, GELB, () => {
    c.fillStyle = GELBL; c.fillRect(-5, -d, l + 20, d * 0.72); c.fillStyle = GELBD; c.fillRect(-5, d * 0.22, l + 20, d); 
    const z = rng(7); for (let i = 0; i < l / 34; i++) fleck(c, z(8, l - 8), z(-d * 0.2, d * 0.14), d * 0.13, d * 0.06, "#e9a52c");
    if (dip) { c.beginPath(); weich(c, [[l - dip, -d], [l - dip * 0.7, -d * 0.2], [l - dip * 1.15, d * 0.15], [l - dip * 0.8, d], [l + 30, d], [l + 30, -d]]); c.fillStyle = ROT; c.fill(); strich(c, 4, INK); }
  }, Math.min(L + 1, 3 + d * 0.06)));
}
/** Lange Pommes, die sich unter Last durchbiegt: Bogen von a über b nach d */
const biege = (a, b, d, f) => [(1 - f) ** 2 * a[0] + 2 * f * (1 - f) * b[0] + f * f * d[0], (1 - f) ** 2 * a[1] + 2 * f * (1 - f) * b[1] + f * f * d[1]];
function sitzpommes(c, a, b, d, D) {
  const n = 20, O = o => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = biege(a, b, d, i / n), [X, Y] = biege(a, b, d, i / n + 0.01), l = Math.hypot(X - x, Y - y); return [x + (Y - y) / l * o, y - (X - x) / l * o]; }), band = (u, v) => poly([...O(u), ...O(v).reverse()]);
  form(c, band(D / 2, -D / 2), GELB, () => { for (const [u, v, col] of [[D / 2 + 4, D * 0.2, GELBL], [-D * 0.22, -D / 2 - 4, GELBD]]) { c.beginPath(); band(u, v)(c); c.fillStyle = col; c.fill(); } const z = rng(5), M_ = O(0); for (let i = 2; i < n; i += 2) fleck(c, M_[i][0], M_[i][1] + z(-6, 8), 7, 3.5, "#e9a52c", -0.2); }, 6);
}
/** Weiße Hand: Faust mit Daumen, zeigt nach +x */
function hand(c, x, y, w, k = 1) { at(c, x, y, w, k, () => { form(c, box(-18, -17, 38, 35, 14), "#fff", () => { fleck(c, 0, 18, 26, 8, "#cfd8ea"); }, 4.5); c.beginPath(); c.moveTo(18, -5); c.lineTo(7, -5); c.moveTo(18, 6); c.lineTo(7, 6); strich(c, 3.5, INK); }); }
/** Pommestüte, Mitte unten bei 0,0, 330 hoch */
function tuete(c, vorn) {
  const st = [[-108, 292, 34, -0.2], [-66, 330, 36, -0.1], [104, 296, 34, 0.22], [-22, 300, 36, 0.05], [62, 348, 36, 0.12], [20, 372, 38, -0.03], [-88, 246, 34, -0.3], [118, 236, 32, 0.32]];
  if (!vorn) { for (const [x, h, d, w] of st) at(c, x * 0.75, -60, w, 1, () => pommes(c, 0, 0, 0, -(h - 60), d)); return; }
  const p = q => { q.moveTo(-98, 0); q.lineTo(-146, -196); q.quadraticCurveTo(0, -128, 146, -196); q.lineTo(98, 0); q.quadraticCurveTo(0, 16, -98, 0); };
  form(c, p, "#fff", () => { for (let i = -3; i < 4; i += 2) { c.beginPath(); c.moveTo(i * 21 - 14, 20); c.lineTo(i * 31 - 21, -220); c.lineTo(i * 31 + 21, -220); c.lineTo(i * 21 + 14, 20); c.fillStyle = "#2f7fe0"; c.fill(); } c.beginPath(); c.moveTo(-146, -190); c.quadraticCurveTo(0, -122, 146, -190); strich(c, 20, "rgba(255,255,255,.55)"); c.fillStyle = "rgba(10,20,80,.24)"; c.beginPath(); c.moveTo(60, 20); c.lineTo(96, -220); c.lineTo(200, -220); c.lineTo(200, 20); c.fill(); }, 6);
}

// ---------- Flasche: Spitze bei 0,0, Boden oben, H hoch ----------
function flasche(c, H, leer, dick) {
  const B = 94, e = leer, rein = 42 * e, yb = -H + 24, ym = (yb - 150) / 2, B2 = B + 40 * dick, h = -150 - yb;
  const RUND = [[-42, -94], [-78, -95], [-112, -110], [-126, -138], [-134, -152], [-138, -162], [-138, -176], [-138, -208], [-116, -230], [-90, -240], [-84, -242], [-78, -244]], KANTIG = [[-42, -94], [-46, -116], [-B, -112], [-B, -150], [-B + rein * 0.1, -150 - h * 0.22], [-B + rein, ym + h * 0.2], [-B + rein, ym], [-B + rein, ym - h * 0.2], [-B + rein * 0.1, yb + h * 0.22], [-B, yb], [-B, -H], [-B + 24, -H]], P = KANTIG.map(([x, y], i) => [mix(x, RUND[i][0], dick), mix(y, RUND[i][1], dick)]), S = P.map(([x, y]) => [-x, y]);
  const p = q => { q.moveTo(...P[0]); q.bezierCurveTo(...P[1], ...P[2], ...P[3]); q.bezierCurveTo(...P[4], ...P[5], ...P[6]); q.bezierCurveTo(...P[7], ...P[8], ...P[9]); q.quadraticCurveTo(...P[10], ...P[11]); q.lineTo(...S[11]); q.quadraticCurveTo(...S[10], ...S[9]); q.bezierCurveTo(...S[8], ...S[7], ...S[6]); q.bezierCurveTo(...S[5], ...S[4], ...S[3]); q.bezierCurveTo(...S[2], ...S[1], ...S[0]); q.closePath(); };
  // voll: sattes Rot; leer: durchscheinendes rotes Plastik mit Resten
  if (e < 1) { c.save(); c.globalAlpha *= 1 - e; shape(c, p, linX(c, -B, B, [[0, ROTD], [0.22, ROT], [0.72, ROT], [1, ROTL]]), null); c.restore(); }
  if (e > 0) { c.save(); c.globalAlpha *= e; shape(c, p, linX(c, -B, B, [[0, "rgba(206,34,42,.94)"], [0.3, "rgba(250,92,78,.84)"], [0.7, "rgba(250,92,78,.84)"], [1, "rgba(222,46,46,.94)"]]), null); inside(c, p, () => { c.beginPath(); weich(c, [[-130, -60], [-120, -150], [-70, -132], [-36, -154], [0, -130], [40, -146], [74, -132], [130, -160], [130, -60]]); c.fillStyle = "#d81f22"; c.fill(); for (const [x, y, l] of [[-58, -H + 52, 26], [52, -H + 62, 36]]) fleck(c, x, y, 8, l, "#d81f22"); }); c.restore(); }
  inside(c, p, () => {
    c.fillStyle = "rgba(120,10,30,.42)"; c.fillRect(-160, -H - 4, 320, 24);
    c.beginPath(); c.moveTo(B2 - 26 - 14 * dick, -164); c.quadraticCurveTo(B2 - rein - 24, ym, B2 - 26 - 24 * dick, yb + 26); strich(c, 13, "rgba(255,232,222,.8)");
    if (e > 0.5) for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * (B2 - rein + 2), ym - 4); c.quadraticCurveTo(f * (B2 - rein - 18), ym - 2, f * (B2 - rein - 28), ym - 20); c.moveTo(f * (B2 - rein + 2), ym + 8); c.quadraticCurveTo(f * (B2 - rein - 14), ym + 12, f * (B2 - rein - 20), ym + 28); strich(c, 5, "rgba(130,10,30,.8)"); }
  });
  // Flaschenboden als fester Rand, damit man sieht, wo oben und unten ist
  if (dick > 0.05) form(c, box(-86 - 4 * dick, -H - 12 * dick, 172 + 8 * dick, 24, 9), ROTD, () => fleck(c, 0, -H - 12 * dick, 90, 9, "#d9333a"), 5);
  // Etikett: nur eine Tomate, gerade in der Mitte
  at(c, 0, mix(ym, -172, dick), 0, mix(1, 0.84, e) * mix(Math.min(1, h / 82), 1.08, dick), () => { form(c, ell(0, 0, 52, 56), PAP, () => fleck(c, -30, 40, 60, 24, PAPD), 5); form(c, ell(0, 8, 32, 28), ROT, () => { fleck(c, -8, 30, 34, 16, ROTD); fleck(c, 13, -4, 8, 5, GLANZ, 0.4); }, 4); shape(c, K.star(0, -16, 20, 8, 5, -Math.PI / 2, 0.7), "#4cae4f", INK, 3.5); });
  shape(c, p, null, INK, 6);
  form(c, box(-56, -102, 112, 30, 10), "#fff", () => { fleck(c, -20, -73, 80, 9, "#c9d0de"); }, L);
  form(c, q => { q.moveTo(-38, -72); q.lineTo(-14, -4); q.quadraticCurveTo(0, 5, 14, -4); q.lineTo(38, -72); q.closePath(); }, "#fff", () => { c.beginPath(); c.moveTo(-32, -74); c.lineTo(-10, 0); strich(c, 18, "#c9d0de"); }, L);
}
/** Ketchupstrahl von (x, y0) bis y1, unten breiter */
function strahl(c, x, y0, y1, b0, b1, t) {
  const n = 12, w = f => Math.sin(f * 5 - t * 26) * 5 * Math.sin(f * Math.PI), b = f => mix(b0, b1, f ** 2.2) * (1 + 0.12 * Math.sin(f * 9 - t * 30));
  const p = q => { for (let i = 0; i <= n; i++) { const f = i / n; q[i ? "lineTo" : "moveTo"](x + w(f) - b(f), mix(y0, y1, f)); } for (let i = n; i >= 0; i--) { const f = i / n; q.lineTo(x + w(f) + b(f), mix(y0, y1, f)); } q.closePath(); };
  form(c, p, linX(c, x - b1, x + b1, [[0, ROTD], [0.35, ROT], [0.8, ROT], [1, ROTL]]), () => { c.beginPath(); for (let i = 0; i <= n; i++) { const f = i / n; c.lineTo(x + w(f) + b(f) * 0.45, mix(y0, y1, f)); } strich(c, Math.max(3, b0 * 0.3), GLANZ); }, 6);
}
/** Ketchupfrisur: gedreht wie Softeis, Unterkante bei 0,0 */
function frisur(c, k, t) {
  const w = Math.sin(t * 10) * 3; at(c, 0, 0, 0, k, () => {
    form(c, q => weich(q, [[-62, 6], [-66, -20], [-40, -34], [0, -30], [44, -34], [66, -18], [62, 8], [47, 0], [40, 26], [28, 2], [8, 0], [-10, 2], [-24, 18], [-34, 0], [-48, 6]]), ROT, () => { fleck(c, 6, 2, 62, 11, ROTD); fleck(c, 30, -24, 16, 5, GLANZ, 0.1); });
    for (const [x, y, a, b] of [[2 + w * 0.3, -40, 46, 17], [-1 + w * 0.7, -62, 31, 15], [2 + w, -80, 17, 12]]) form(c, ell(x, y, a, b, -0.12), ROT, () => { fleck(c, x - 4, y + b * 0.8, a, b * 0.6, ROTD); fleck(c, x + a * 0.4, y - b * 0.35, a * 0.28, b * 0.22, GLANZ, -0.1); });
  }); }

// ---------- See ----------
const ZUNGEN = [[0.04, 26, 0.5], [0.13, 52, 0.8], [0.22, 84, 1], [0.31, 60, 0.85], [0.4, 104, 1], [0.66, 116, 1.1], [0.74, 74, 0.9], [0.82, 136, 1.1], [0.9, 78, 0.9], [0.97, 44, 0.6]];
function krone(c, k, h, t) { // hinterer Rand mit hohen Zungen
  const rx = RX * k, ry = RY * k, pt = f => { const w = Math.PI + f * Math.PI; return [SX + Math.cos(w) * rx, SY + Math.sin(w) * ry]; };
  const p = q => { q.moveTo(SX - rx * 1.0, SY + 10); let n = 0; for (const [f, H, b] of ZUNGEN) { const [x, y] = pt(f), aus_ = (f - 0.5) * 2 * H * 0.75 * h, w = 13 * b + 4, hh = H * h + Math.sin(t * 9 + n++ * 2) * 4; const [vx, vy] = pt(Math.max(0, f - 0.037)); q.quadraticCurveTo(vx, vy + 2, x - w + aus_ * 0.4, y - hh * 0.45); q.bezierCurveTo(x - w * 0.8 + aus_ * 0.7, y - hh * 0.72, x - w * 1.6 + aus_, y - hh * 0.8, x - w * 1.3 + aus_, y - hh); q.bezierCurveTo(x - w * 0.9 + aus_, y - hh - w * 1.7, x + w * 0.9 + aus_, y - hh - w * 1.7, x + w * 1.3 + aus_, y - hh); q.bezierCurveTo(x + w * 1.6 + aus_, y - hh * 0.8, x + w * 0.8 + aus_ * 0.7, y - hh * 0.72, x + w + aus_ * 0.4, y - hh * 0.45); } q.quadraticCurveTo(SX + rx, SY - 10, SX + rx, SY + 10); q.closePath(); };
  form(c, p, lin(c, SY - 250 * k, SY, [[0, ROTL], [0.35, ROT], [1, ROTD]]), () => { for (const [f, H, b] of ZUNGEN) { const [x, y] = pt(f), o = (f - 0.5) * 2 * H * 0.75 * h; fleck(c, x + o - 5 * b, y - H * h - 4, 5 * b, 9 * b, GLANZ, 0.2); } }, 6);
}
function see(c, k, t) { // Fläche mit runden Lappen vorn
  const P = [], z = rng(21); for (let i = 0; i < 26; i++) { const w = i / 26 * TAU, v = Math.max(0, Math.sin(w)), r = 1.02 + (i % 2 ? 0.1 : -0.02) * (0.5 + v) + z(-0.02, 0.02); P.push([SX + Math.cos(w) * RX * k * r, SY + Math.sin(w) * RY * k * r + 6]); }
  c.save(); c.translate(0, 13); c.beginPath(); weich(c, P); strich(c, 12, INK); c.fillStyle = ROTD; c.fill(); c.restore();
  form(c, q => weich(q, P), lin(c, SY - RY, SY + RY, [[0, "#cf1b22"], [0.4, ROT], [1, "#ff4a34"]]), () => {
    c.beginPath(); c.ellipse(SX, SY, RX * k * 0.94, RY * k * 0.9, 0, 0.25, 1.35); strich(c, 11, ROTL); c.beginPath(); c.ellipse(SX, SY, RX * k * 0.95, RY * k * 0.92, 0, 1.75, 2.75); strich(c, 13, GLANZ); c.beginPath(); c.ellipse(SX, SY, RX * k * 0.95, RY * k * 0.92, 0, 2.86, 2.92); strich(c, 13, GLANZ);
  }, 6);
}
const ringe = (c, x, y, r) => { for (const f of [1, 1.35]) { c.beginPath(); c.ellipse(x, y, r * f, r * f * 0.24, 0, 0, TAU); strich(c, 5, f > 1 ? "rgba(255,150,120,.7)" : ROTD); } };
function tropfen(c, x, y, r, w = 0) { at(c, x, y, w, 1, () => form(c, q => { q.moveTo(0, -r * 1.9); q.bezierCurveTo(r * 0.3, -r * 0.9, r, -r * 0.6, r, 0.1 * r); q.bezierCurveTo(r, r * 1.3, -r, r * 1.3, -r, 0.1 * r); q.bezierCurveTo(-r, -r * 0.6, -r * 0.3, -r * 0.9, 0, -r * 1.9); }, ROT, () => { fleck(c, r * 0.3, r * 0.8, r, r * 0.5, ROTD); fleck(c, -r * 0.4, 0, r * 0.2, r * 0.36, GLANZ, 0.3); }, r > 14 ? 5 : 4)); }
const klecks = (c, x, y, r) => form(c, ell(x, y, r, r * 0.36), ROT, () => { fleck(c, x, y + r * 0.3, r, r * 0.14, ROTD); fleck(c, x + r * 0.35, y - r * 0.1, r * 0.25, r * 0.07, GLANZ); }, 4.5);
function woelkchen(c, x, y, r) { c.beginPath(); for (const [a, b, q] of [[0, 0, 1], [0.95, 0.15, 0.68], [-0.9, 0.2, 0.62], [0.3, -0.55, 0.65]]) { c.moveTo(x + a * r + r * q, y + b * r); c.arc(x + a * r, y + b * r, r * q, 0, TAU); } strich(c, 9, INK); c.fillStyle = "#fff"; c.fill(); fleck(c, x, y + r * 0.6, r * 1.1, r * 0.25, "#cfdcf0"); }

export default {
  name: "Ketchupflasche", satz: "Erst kommt nichts, dann kommt nichts, dann kommt alles.",
  momente: [0.35, 0.68, 1.14],
  szene: {
    dur: K.ENDE, still: 1.14, hoch: 410, ball: true, react: { opp: ["keWeg", 0], me: ["keWeg", 0] }, reaktionen: { keWeg: () => ({ dy: -9000, feet: true }) },
    front(c, s, a) {
      const t = s.t, colG = [COL.p1, COL.p2][1 - s.i], gr = Math.min(1.08, s.gr), k = t - KLATSCH, x0 = i => (s.dir > 0 ? s.pos[i] : W - s.pos[i]), g = 1.02, jagd = smooth((t - 0.7) / 0.1), FX = mix(FX0, FX1, jagd), PFFT = 1.24, NASE = 1.38;
      einmal(s, "klatsch", KLATSCH, () => { a.shake(30); });
      buehne(c, s, () => {
        c.globalAlpha = aus(s, 0.16) * clamp(t / 0.05, 0, 1);
        papier(c, eo(t / 0.16));
        // Dunkler Grund und warmer Schein lösen die rote Flasche vom Publikum
        const schein = smooth((t - 0.8) / 0.12); if (schein > 0) { c.save(); c.beginPath(); c.rect(-100, -600, W + 200, 930); c.clip(); c.globalAlpha *= schein; for (let i = 0; i < 3; i++) K.glow(c, FX1 + 70, 110, 330, "10,18,64", 1, 1.1); K.glow(c, FX1, 118, 270, "150,214,255", 0.85, 1.15); c.restore(); }
        // Flasche: drei Kopfstöße, dann Stille und Anschwellen, dann alles auf einmal
        const nach = KLOPF.reduce((m, z) => m + (t > z ? Math.exp(-(t - z) * 26) * Math.cos((t - z) * 60) : 0), 0), schlag = KLOPF.reduce((m, z) => Math.max(m, 1 - Math.abs(t - z - 0.012) / 0.05), 0), dick = smooth((t - 0.53) / 0.13) * (1 - smooth((t - SCHWALL) / 0.1)), leer = smooth((t - SCHWALL - 0.02) / 0.14), hoch = smooth((t - SCHWALL) / 0.16), pf = clamp((t - PFFT) / 0.1, 0, 1), pfs = Math.sin(pf * Math.PI);
        const by = mix(BODEN - 138 * g, 306, hoch) - Math.sin(jagd * Math.PI) * 26 + (hoch >= 1 ? Math.sin(t * 6) * 3 : 0) - pfs * 16, bs = mix(1.02, 1, hoch) * back(t / 0.16), H = mix(mix(226, 244, dick), 372, hoch) * (1 - pfs * 0.05), bx = FX + nach * 12, bw = nach * 0.09 - Math.sin(jagd * Math.PI) * 0.1 + Math.sin(t * 75) * 0.025 * dick;
        const se = back(k / 0.16), hk = eo(k / 0.13) * mix(1, 0.8, smooth((k - 0.16) / 0.3));
        if (k > 0) { krone(c, clamp(se, 0, 1.1), hk, t); see(c, clamp(se, 0, 1.08), t); }

        // Gegner: gähnt unter der Flasche, bekommt ein Tröpfchen, dann alles
        const gx = mix(mix(x0(1 - s.i), FX0, smooth(t / 0.16)), FX1, smooth((t - 0.68) / 0.1)), R = 55, DROP = 0.6, tr = clamp((t - 0.53) / (DROP - 0.53), 0, 1), kopfY = BODEN - 2 * R * g - 4;
        if (k < 0) {
          fleck(c, gx, BODEN + 4, 56 * g, 8, "rgba(60,0,30,.3)");
          const gaehnt = t > 0.14 && t < 0.5, duck = t > 0.68 ? 0.5 : t > SCHWALL ? clamp((t - SCHWALL) / 0.1, 0, 1) : 0;
          at(c, gx, BODEN, gaehnt ? -0.06 : 0, g, () => { figur(c, s.gegner, colG, R, { dir: -1, mood: duck > 0.3 ? "sad" : "", blink: gaehnt, look: t < 0.14 ? Math.PI : -1.75, srot: gaehnt ? Math.abs(Math.sin(t * 22)) * 0.35 : 0, t });
            if (gaehnt) { const o = Math.sin(clamp((t - 0.16) / 0.32, 0, 1) * Math.PI) ** 0.5; form(c, ell(-8, -30, 11, 5 + 10 * o), "#7a1f2b", () => fleck(c, -8, -20, 9, 6, "#ff8f9c"), 4); } }, g * (1 - duck * 0.12));
          if (t > 0.5 && tr < 1) tropfen(c, FX, mix(by + 12, kopfY - 6, tr ** 2), 12);
          if (tr >= 1) form(c, q => weich(q, [[FX - 21, kopfY + 6], [FX - 14, kopfY - 9], [FX + 4, kopfY - 13], [FX + 20, kopfY - 3], [FX + 18, kopfY + 8], [FX + 6, kopfY + 7], [FX, kopfY + 20], [FX - 8, kopfY + 7]]), ROT, () => fleck(c, FX + 6, kopfY - 6, 6, 3, GLANZ), 4.5);
        } else {
          const auf = back((k - 0.04) / 0.16), froh = t > 1.04, y = SY + 27 + (1 - auf) * 150 - (froh ? Math.abs(Math.sin((t - 1.04) * 16)) * 7 : 0);
          if (k > 0.04) { ringe(c, FX, SY + 6, 88 * clamp(auf, 0, 1.05));
            c.save(); c.beginPath(); c.rect(FX - 260, -500, 520, SY + 500); c.ellipse(FX, SY, 74, 17, 0, 0, Math.PI); c.clip();
            at(c, FX, y, froh ? Math.sin(t * 16) * 0.05 : 0, 1.36, () => { figur(c, s.gegner, colG, R, { dir: -1, mood: froh ? "happy" : "angry", look: -1.8, t, ohneSchuh: true }); if (froh) form(c, q => { q.moveTo(-16, -26); q.quadraticCurveTo(-18, -8, -8, -8); q.quadraticCurveTo(2, -8, 0, -26); q.closePath(); }, "#ff8f9c", () => { c.beginPath(); c.moveTo(-8, -26); c.lineTo(-8, -16); strich(c, 3, "#d95a72"); }, 3.5); });
            c.restore(); c.beginPath(); c.ellipse(FX, SY, 74, 17, 0, 0.1, Math.PI - 0.1); strich(c, 5, INK); c.beginPath(); c.ellipse(FX, SY + 7, 70, 15, 0, 0.4, 1.9); strich(c, 6, ROTL);
            const reiss = smooth((t - PFFT + 0.06) / 0.07); at(c, FX, y - 112 * 1.3, froh ? Math.sin(t * 16) * 0.05 : 0, 1, () => frisur(c, clamp(auf, 0.1, 1.1), t));
            const nasch = back((t - 1.0) / 0.1); if (t > 1.0) { const tipp = Math.sin((t - 1.0) * 14) * 7, hx = FX + 142, hy = y - 122 + (1 - nasch) * 70; pommes(c, hx + 32, hy + 26, FX + 34 + tipp, y - 186 - tipp * 0.6, 30, 40); hand(c, hx, hy, -2.6, 1.15); }
            // letzter Faden von der Düse bis auf die Frisur
            if (reiss < 1) strahl(c, FX, by - 4, mix(y - 232, by + 6, reiss), 13 * (1 - reiss * 0.6), 20 * (1 - reiss * 0.8), t); }
        }
        // Schwall
        if (t > SCHWALL && k < 0.1) { const u = clamp((t - SCHWALL) / (KLATSCH - SCHWALL), 0, 1), y1 = mix(by, SY + 12, u ** 1.5), zu = 1 - smooth((k - 0.02) / 0.08); strahl(c, FX, by - 6, y1, 15 + 14 * zu, 22 + 50 * clamp(u * 1.4, 0, 1) * zu, t); if (zu > 0.2) { const b = 100 * clamp(u * 1.4, 0.2, 1) * zu; form(c, ell(FX, y1, b * 1.05, b * 0.55), ROT, () => { fleck(c, FX, y1 + b * 0.5, b, b * 0.3, ROTD); fleck(c, FX + b * 0.4, y1 - b * 0.15, b * 0.25, b * 0.1, GLANZ); }, 6); } }
        at(c, bx, by, bw, bs, () => flasche(c, H, leer, dick), bs * (1 - 0.03 * dick));
        // Tröpfchen, das sich lange Zeit lässt
        if (t > 0.42 && t < 0.53) tropfen(c, FX, by + 12, 12 * smooth((t - 0.42) / 0.1));
        if (t > 0.61 && t < SCHWALL) tropfen(c, FX + Math.sin(t * 70) * 2.5, by + 14, 15 * smooth((t - 0.61) / 0.06), Math.sin(t * 60) * 0.12);
        // Zitterstriche an der prallen Flasche
        if (dick > 0.4) { const X = 160 * bs, zz = Math.sin(t * 60) * 5; c.beginPath(); for (const f of [-1, 1]) for (const [dx, dy, l] of [[-14, -222, 36], [6, -172, 54], [-14, -122, 36]]) { const x = FX + f * (X + dx + zz); c.moveTo(x, by + dy * bs - l / 2); c.quadraticCurveTo(x + f * 13, by + dy * bs, x, by + dy * bs + l / 2); } strich(c, 14, INK); strich(c, 7, "#fff"); }

        // Ball: rollt heran, schwimmt später als Knödel im See
        { const f = eo(t / 0.3), BX = 1462, huepf = t > 0.13 && t < 0.55 ? 1 - smooth(Math.abs(Math.sin((t - 0.13) / 0.14 * Math.PI)) * 2.5) : 0, bx1 = mix(mix(80, FX0 - 214, eo(t / 0.15)), 762, smooth((t - 0.54) / 0.16)), by1 = mix(520, BODEN - 33 * g, clamp(t / 0.12, 0, 1) ** 2); if (k < 0) { fleck(c, bx1, BODEN + 3, 30 * g, 6, "rgba(60,0,30,.3)"); at(c, bx1, by1 + 33 * g * 0.22 * huepf, 0, 1 + 0.14 * huepf, () => drawBall(c, s.skin, 0, 0, 33 * g, t < 0.54 ? 1 : 1 - (t - 0.54) * 9), 1 - 0.22 * huepf); }
          else { const X = mix(762, BX, eo(k / 0.22)), Y = SY + 14 - Math.sin(clamp(k / 0.22, 0, 1) * Math.PI) * 210 + Math.sin(t * 7) * 3, im = k > 0.2; if (im) ringe(c, X, SY + 30, 58); c.save(); if (im) { c.beginPath(); c.rect(X - 90, -400, 180, SY + 428); c.ellipse(X, SY + 27, 44, 11, 0, 0, Math.PI); c.clip(); } drawBall(c, s.skin, X, Y - 8, 44, k * 5); if (im) form(c, q => weich(q, [[X - 34, Y - 34], [X - 12, Y - 58], [X + 24, Y - 52], [X + 38, Y - 32], [X + 20, Y - 24], [X + 10, Y - 10], [X - 4, Y - 26], [X - 18, Y - 20]]), ROT, () => fleck(c, X - 6, Y - 45, 11, 4, GLANZ, -0.1), 4.5); c.restore(); } }

        // Pommestüte: eine lange Pommes ragt als Sitzbank heraus
        const pk = back((t - 0.8) / 0.16), wipp = Math.sin(clamp((t - 1.0) / 0.3, 0, 1) * TAU * 1.5) * 8 * (1 - clamp((t - 1.0) / 0.3, 0, 1)), TXX = mix(-260, 322, pk), A = [TXX - 30, 596], B_ = [TXX + 190, 432 + wipp * 0.5], D_ = [TXX + 468, 486 + wipp * 1.6], [EX, EY0] = biege([292, 596], [512, 432 + wipp * 0.5], [790, 486 + wipp * 1.6], 0.68), EY = EY0 - 27;
        if (t > 0.8) { at(c, TXX, 694, 0, 0.86, () => tuete(c, false)); sitzpommes(c, A, B_, D_, 58); at(c, TXX, 694, 0, 0.86, () => tuete(c, true)); }

        // Schütze: köpft gegen die Flasche, wartet, springt auf die Pommes, tunkt
        // Der Ball ist sein Trampolin: Bei jedem Hüpfer klopft die Hand gegen die Flaschenwand
        const ab = clamp((t - SCHWALL - 0.04) / 0.2, 0, 1), hx0 = FX0 - 214, sprung = t > 0.13 && t < 0.55 ? Math.abs(Math.sin((t - 0.13) / 0.14 * Math.PI)) : 0, los = smooth(t / 0.13), lande = smooth((t - 0.55) / 0.1), S = mix(g, 1.16, ab);
        let px = mix(mix(x0(s.i), hx0, los), 884, lande), py = mix(mix(BODEN, BODEN - 64 * g, los) - Math.sin(los * Math.PI) * 50 - 74 * sprung, BODEN, lande ** 2), dreh = t < 0.55 ? 0.1 * sprung : 0;
        if (ab > 0) { px = mix(884, EX, ab); py = mix(BODEN, EY, ab) - Math.sin(ab * Math.PI) * 150; dreh = ab < 1 ? -ab * TAU : Math.max(0, Math.sin((t - 1.0) * 13)) * 0.08; }
        if (ab <= 0 && lande > 0.2) fleck(c, px, BODEN + 4, 56 * g * (1 - (BODEN - py) / 700), 8, "rgba(60,0,30,.3)");
        const nase = t > NASE;
        at(c, px, py, dreh, S, () => { figur(c, s.ch, s.col, 55, { dir: 1, mood: nase ? "" : ab > 0 ? "happy" : t < 0.5 ? "angry" : "", look: nase ? 0.9 : -0.9, t }); if (nase) form(c, q => weich(q, [[-6, -52], [2, -64], [16, -64], [24, -52], [18, -42], [12, -34], [6, -42]]), ROT, () => fleck(c, 13, -57, 5, 3, GLANZ), 4); });
        const tunk = ab >= 1 ? smooth((t - 1.0) / 0.08) : 0;
        if (tunk) { const hx = px + 88, hy = py - 34, sp = [mix(hx + 60, 872, tunk), mix(hy + 60, SY + 6, tunk) + Math.sin(t * 9) * 4], w = Math.atan2(sp[1] - hy, sp[0] - hx); pommes(c, hx - Math.cos(w) * 40, hy - Math.sin(w) * 40, ...sp, 32, 46); ringe(c, sp[0] + 4, SY + 10, 28); hand(c, hx, hy, w - 1.1, 1.15); }
        // Klopfen: Hand an der Flaschenwand, Stern und Bewegungslinien auf der Flasche, das Gesicht bleibt frei
        if (t > 0.13 && t < 0.55) { const X = FX0 - 94, Y = BODEN - 138 * g - 178, e = schlag; if (e <= 0.1) hand(c, px + 66, py - 98, -0.5, 1.15);
          if (e > 0.1) { const Q = X + 14, z = e ** 0.6; shape(c, K.star(Q, Y, 20 * e, 46 * e, 8, 0.2), "#fff", INK, 5); shape(c, K.star(Q, Y, 10 * e, 24 * e, 8, 0.2), GELB, null); hand(c, mix(px + 66, X - 22, z), mix(py - 98, Y + 8, z), -0.5, 1.15);
            c.beginPath(); for (const [dy, l] of [[-222, 34], [-172, 54], [-122, 34]]) { const x = FX + 116 + 14 * (1 - e); c.moveTo(x, by + dy - l / 2); c.quadraticCurveTo(x + 15, by + dy, x, by + dy + l / 2); } strich(c, 15, INK); strich(c, 7, "#fff"); } }
        // leere Flasche: Pffft, der allerletzte Tropfen fliegt dem Schützen auf die Nase
        if (t > PFFT) { const e = clamp((t - PFFT) / 0.2, 0, 1); c.save(); c.globalAlpha *= 1 - smooth((e - 0.6) / 0.4); woelkchen(c, FX - 30 - 60 * e, by + 26 + 10 * e, 16 + 16 * eo(e)); c.restore(); if (!nase) { const f = clamp((t - PFFT) / (NASE - PFFT), 0, 1); tropfen(c, mix(FX - 20, EX + 12, f), mix(by + 10, EY - 60, f) - Math.sin(f * Math.PI) * 90, 13, 1.2 - f); } }
        // Spritzer: nur zur freien Seite
        if (k > 0) {
          for (const [x, y, r, d] of [[1590, 684, 24, 0.12], [1390, 704, 22, 0.12], [940, 702, 20, 0.1]]) if (k > d) klecks(c, x, y, r * back((k - d) / 0.08));
          for (const [vx, vy, r] of [[420, -1150, 15], [640, -980, 20], [860, -760, 14]]) { const X = SX + vx * k * 1.1, Y = SY - 60 + vy * k + 2300 * k * k; if (Y < 660) tropfen(c, X, Y, r, Math.atan2(-vx, vy + 4600 * k) * 0.4); }
        }
      });
    },
  },
};
