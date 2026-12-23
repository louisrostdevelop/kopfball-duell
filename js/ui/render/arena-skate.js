// Skatepark „Das Wandbild lebt“: Hinterhof in der Abendsonne. Auf der Brandmauer wohnt eine gesprühte Riesenkrake mit
// sechs Sprühdosen, davor steht eine Halfpipe. Die Krake sieht dem Ball zu; beim Tor lacht sie, alle Dosen füllen sich mit
// der Farbe des Schützen und sprühen, dicke Kleckse fliegen auf Mauer und Hof. Reine Zeichnung.
//   bg, mid, lite, obs, air   Vertrag wie in arena-plus.js und arena-welten.js. Grafik „Schnell“: Der Hof liegt ruhend im
//                             Hintergrund, je Bild kommen nur die Augen dazu und beim Tor Krake, Farbe und Lichter
import { W, W0, G, COL } from "../../content/config.js";
import { INK, TAU } from "./paint.js";
import { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu } from "./layers.js";

const FT = 330, JUBEL = 3.4;                        // hintere Feldkante; so lange feiert die Kulisse (wie arena-plus.js)
const TEAM = [COL.p1, COL.p2], RGB = ["255,107,26", "34,211,238"];
const K2 = "#35193f", KR = "#0f3b4a";               // Kontur im Hof und in der Krake
const PETROL = "#2f9f9c", PFIRSICH = "#ffd2a6", CREME = "#fff3d6", METALL = "#f6fbff";
let M = W / 2, Q = 1;                               // Feldmitte und Verhältnis zur normalen Feldbreite
const frisch = () => { M = W / 2; Q = W / W0; };
const boden = (dx, y) => M + dx * (1 - 0.18 * (G - y) / (G - FT));   // Ort in der Bodenebene auf Bildhöhe y
/** Linienzug mit dunkler Kontur */
function strich(c, pts, w, col, line = K2, lw = 7) {
  c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (line) { c.lineWidth = w + lw; c.strokeStyle = line; c.stroke(); }
  c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
const punkt = (c, x, y, rx, ry = rx) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };

// ---------- Kinder ----------
const LEUTE = [["#f2695a", "#f7c945", "#e9b98f"], ["#f2c14b", "#ee6f9f", "#8d5a3b"], ["#7ccf7f", "#fbeed8", "#c98b5e"], ["#ee6f9f", "#4b93e0", "#f3d2b3"], ["#f6ead6", "#f2695a", "#a86f4a"], ["#4b93e0", "#7ccf7f", "#e9b98f"]];
/** Körper mit Helm, ohne Gesicht. Nullpunkt unter den Rollen (ohne Brett: unter den Schuhen) */
function koerper(c, wer, { auf, dir, hocke, brett }) {
  const [col, helm, haut] = LEUTE[wer], H = huefte(brett, hocke), F = brett ? -14 : -3, S = H - 21, ky = S - 19;
  if (brett) { for (const d of [-1, 1]) shape(c, ell(d * 17, -4, 5), "#fff", K2, 3); strich(c, [[-32, -15], [-23, -9], [23, -9], [32, -15]], 5, brett, K2, 6); }
  for (const d of [-1, 1]) { const f = brett ? 15 : 8; strich(c, [[d * 5, H], [d * (f + hocke * 5), (H + F) / 2 + 1], [d * f, F]], 8.5, "#3b4574", K2, 6); shape(c, ell(d * f + 2 * dir, F, 8, 5), "#fff", K2, 3); }
  for (const d of [-1, 1]) strich(c, [[d * 9, S + 4], [d * (18 + 2 * auf), S + 6], auf > 0.05 ? [d * (19 + 5 * auf), S + 6 - 30 * auf] : brett ? [d * 27, S + 3 - d * dir * 5] : [d * 14, H - 4]], 7, haut, K2, 6);
  shape(c, box(-12, S - 4, 24, H - S + 9, 9), col, K2, 3.5); c.fillStyle = "rgba(255,255,255,.3)"; punkt(c, -5, S + 5, 3, 7);
  shape(c, ell(0, ky, 19), haut, K2, 3.8);
  shape(c, q => { q.arc(0, ky - 1, 20.5, Math.PI, TAU); q.quadraticCurveTo(0, ky - 8, -20.5, ky - 1); q.closePath(); }, helm, K2, 3.8);
  c.fillStyle = "rgba(255,255,255,.5)"; punkt(c, -8, ky - 14, 6, 2.6);
}
const huefte = (brett, hocke) => (brett ? -34 + hocke * 9 : -24);
/** Kind, das dem Ball zusieht; auf: Arme oben 0..1, hocke 0..1, brett: Farbe des Skateboards (sonst steht es) */
function kind(c, x, y, k, wer, { ball, auf = 0, dir = 1, rot = 0, hocke = 0, brett = null }) {
  const ky = huefte(brett, hocke) - 40, o = { auf, dir, hocke, brett };
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
  if (!brett && (auf === 0 || auf === 1)) blit(c, layer(`skate-kind${wer}|${dir}|${auf}`, -34, -90, 34, 8, b => koerper(b, wer, o), 1.06)); else koerper(c, wer, o);
  const a = ball ? Math.atan2(ball.y - y, ball.x - x) - rot : dir > 0 ? 0 : Math.PI, lx = Math.cos(a), ly = Math.sin(a);
  for (const d of [-1, 1]) { c.fillStyle = "#fff"; punkt(c, d * 7 + lx * 2, ky + 3, 5.2, 6); c.fillStyle = K2; punkt(c, d * 7 + lx * 4.4, ky + 3 + ly * 2.8, 2.8); }
  c.beginPath(); c.arc(lx * 2, ky + 9, auf > 0.4 ? 5 : 4.5, auf > 0.4 ? 0 : 0.4, Math.PI - (auf > 0.4 ? 0 : 0.4));
  if (auf > 0.4) { c.closePath(); c.fillStyle = "#7c2233"; c.fill(); } else { c.lineWidth = 2.5; c.strokeStyle = K2; c.stroke(); }
  c.restore();
}

// ---------- Farbe aus der Dose ----------
/** Sprühkegel: Düse im Nullpunkt, nach rechts; vorne dicht, hinten in Körnchen ausfransend */
const kegel = rgb => layer("skate-kegel" + rgb, -6, -130, 270, 130, b => {
  const q = rng(17);
  for (const [w, l, a] of [[0.34, 215, 0.3], [0.24, 200, 0.4], [0.13, 180, 0.55]]) { b.fillStyle = linX(b, 0, l, [[0, `rgba(${rgb},${a + 0.4})`], [0.45, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]); b.beginPath(); b.moveTo(0, -3); b.lineTo(l, -l * w); b.quadraticCurveTo(l * 1.12, 0, l, l * w); b.lineTo(0, 3); b.fill(); }
  for (let i = 0; i < 560; i++) { const u = Math.sqrt(q(0.02, 1)), w = (q() + q() + q() - 1.5) * 0.52, x = 262 * u, r = q(0.8, 1.4 + 2.6 * u); b.fillStyle = `rgba(${rgb},${1 - u * 0.62})`; punkt(b, x * Math.cos(w), x * Math.sin(w), r); }
}, 0.8);
/** Farbwolke mit körnigem Rand, Mitte im Nullpunkt */
const nebel = rgb => layer("skate-nebel" + rgb, -80, -64, 80, 64, b => {
  const q = rng(5); b.fillStyle = `rgba(${rgb},.85)`; b.beginPath(); for (const [x, y, r] of [[-32, 8, 24], [-10, -12, 30], [22, -6, 27], [36, 12, 18], [2, 14, 28]]) { b.moveTo(x + r, y); b.arc(x, y, r, 0, TAU); } b.fill();
  for (let i = 0; i < 260; i++) { const w = q(0, TAU), r = 0.72 + q() * q() * 0.75; b.fillStyle = `rgba(${rgb},${1.35 - r * 0.9})`; punkt(b, Math.cos(w) * 54 * r, Math.sin(w) * 40 * r, q(0.8, 3)); }
}, 0.6);
/** Weicher Tupfer Sprühstaub */
const tupfer = rgb => layer("skate-tupfer" + rgb, -20, -20, 20, 20, b => { glow(b, 0, 0, 20, rgb, 0.9); b.fillStyle = `rgba(${rgb},.7)`; punkt(b, 0, 0, 5); });
/** Fetter Klecks mit Spritzern (an der Mauer mit Nasen), Mitte im Nullpunkt */
const klecks = (i, wand) => layer(`skate-klecks${i}${wand}`, -76, -70, 76, wand ? 112 : 70, b => {
  const q = rng(23 + i), T = []; for (let k = 0; k < 9; k++) { const w = k / 9 * TAU + q(-0.2, 0.2), r = q(38, 60); T.push([Math.cos(w) * r, Math.sin(w) * r * 0.9, q(5, 12)]); }
  for (const [e, col] of [[5, K2], [0, TEAM[i]]]) {
    b.fillStyle = b.strokeStyle = col; punkt(b, 0, 0, 38 + e, 35 + e);
    for (const [x, y, r] of T) { b.lineWidth = r * 1.3 + e * 2; b.beginPath(); b.moveTo(x * 0.5, y * 0.5); b.lineTo(x, y); b.stroke(); punkt(b, x, y, r + e); }
    if (wand) for (const [x, l, w] of [[-20, 66, 9], [4, 96, 11], [24, 58, 8]]) { b.lineWidth = w + e * 2; b.beginPath(); b.moveTo(x, 10); b.lineTo(x, l); b.stroke(); }
  }
  b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); b.ellipse(-15, -16, 14, 7, -0.6, 0, TAU); b.fill(); punkt(b, 5, -24, 4);
}, 0.8);
const setze = (c, l, x, y, kx, ky = kx, a = 1, rot = 0) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); if (rot) c.rotate(rot); c.scale(kx, ky); blit(c, l); c.restore(); };

// Ziele der Kleckse beim Tor: Abstand zur Mitte, Höhe, Größe, Dose, Abflug in s; unter FT liegen sie flach auf dem Hof
const ZIELE = [[-436, -112, 0.8, 0, 0.12], [430, -118, 0.9, 1, 0.3], [-196, -112, 0.62, 4, 0.5], [212, -104, 0.7, 5, 0.18], [-352, 232, 0.66, 2, 0.4], [366, 226, 0.74, 3, 0.55], [-640, 360, 1, 2, 0.25], [634, 356, 1.05, 3, 0.42]];
const FLUG = 0.55;
/** Gelandete Kleckse; amBoden: die auf dem Hof, sonst die an der Mauer */
function kleckse(c, s, amBoden) {
  if (s.goalT >= JUBEL) return;
  for (const [dx, y, k, , ab] of ZIELE) { const u = s.goalT - ab - FLUG; if (amBoden !== y > FT || u < 0) continue; const p = s.calm ? 1 : back(u / 0.22), a = clamp((JUBEL - s.goalT) / 1.2, 0, 1) * (s.calm ? clamp(u / 0.3, 0, 1) : 1); setze(c, klecks(s.goalI, !amBoden), M + dx, y, k * p, k * p * (amBoden ? 0.34 : 1), a); }
}
function fliegendeKleckse(c, s, dosen) {
  if (s.calm) return;
  for (const [dx, y, k, n, ab] of ZIELE) {
    const u = (s.goalT - ab) / FLUG; if (u <= 0 || u >= 1) continue;
    const d = dosen[n], ort = v => [d.x + (M + dx - d.x) * v, d.y + (y - d.y) * v - Math.sin(v * Math.PI) * 130], [x, py] = ort(u), [vx, vy] = ort(u - 0.05), r = 20 * k + 6;
    c.save(); c.translate(x, py); c.rotate(Math.atan2(py - vy, x - vx)); shape(c, b => { b.moveTo(-r * 2.3, 0); b.quadraticCurveTo(-r * 0.6, -r, r * 0.2, -r); b.arc(r * 0.2, 0, r, -Math.PI / 2, Math.PI / 2); b.quadraticCurveTo(-r * 0.6, r, -r * 2.3, 0); }, TEAM[s.goalI], K2, 6); c.fillStyle = "rgba(255,255,255,.6)"; punkt(c, r * 0.3, -r * 0.4, r * 0.34, r * 0.2); c.restore();
  }
}

// ---------- Krake ----------
const AUGE = 60, DOSEN = ["#ee4f7d", "#ffc933", "#ffc933", "#8f6bea", "#ff8636", "#3f9df0"], REIHE = [0, 3, 4, 1, 2, 5];
// Arme von hinten nach vorne: Seite, Ansatz, zwei Führungspunkte, Ende, Neigung des Sprühstrahls, Nasen (Stelle, Länge)
const ARME = [
  [-1, [104, 112], [236, 178], [280, 6], [386, -32], -0.42, []], [1, [104, 112], [236, 178], [280, 6], [386, -32], -0.42, []],
  [-1, [84, 150], [232, 226], [296, 92], [408, 128], -0.12, [[14, 34], [16, 20]]], [1, [84, 150], [232, 226], [296, 92], [408, 128], -0.12, [[13, 22], [15, 38]]],
  [-1, [40, 168], [104, 236], [212, 252], [240, 176], -0.35, []], [1, [40, 168], [104, 236], [212, 252], [240, 176], -0.35, []]];
const N = 18;
/** Haltung eines Arms: Mittellinie mit Richtung und halber Breite */
function armForm([d, a, p1, p2, e], n, t, an) {
  const sw = Math.sin(t * 1.4 + n * 1.3) * (8 + an * 13) * d, P = [[M + d * a[0], a[1] + atem(t, an)], [M + d * p1[0], p1[1]], [M + d * p2[0] + sw, p2[1]], [M + d * e[0] + sw, e[1] + Math.cos(t * 1.2 + n) * 7 - an * 12]];
  const bz = (k, u) => (1 - u) ** 3 * P[0][k] + 3 * (1 - u) ** 2 * u * P[1][k] + 3 * (1 - u) * u * u * P[2][k] + u ** 3 * P[3][k], mitte = [];
  for (let i = 0; i <= N; i++) { const u = i / N; mitte.push([bz(0, u), bz(1, u), Math.atan2(bz(1, u + 0.01) - bz(1, u - 0.01), bz(0, u + 0.01) - bz(0, u - 0.01)), 30 - 17 * u]); }
  return { d, sw, mitte };
}
/** Punkt am Arm: Stelle m, quer zur Mittellinie (1 Bauch, -1 Rücken), dazu e Einheiten nach außen */
const amArm = ({ d, mitte }, m, quer, e = 0) => { const [x, y, w, r] = mitte[m], l = (quer * r + Math.sign(quer) * e) * d; return [x - Math.sin(w) * l, y + Math.cos(w) * l]; };
/** Streifen des Arms an den Pfad; gefüllt billiger als eine breite Kontur */
function streifen(c, a, q0, q1, e = 0) { for (let m = 0; m <= N; m++) c[m ? "lineTo" : "moveTo"](...amArm(a, m, q0, e)); for (let m = N; m >= 0; m--) c.lineTo(...amArm(a, m, q1, e)); c.closePath(); }
function fuelle(c, farbe, pfad) { c.fillStyle = farbe; c.beginPath(); pfad(); c.fill(); }
const atem = (t, an) => Math.sin(t * 1.3) * 4 - an * 8;
const kopfForm = y => b => { b.moveTo(M - 116, 128 + y); b.bezierCurveTo(M - 140, 96 + y, M - 172, 62 + y, M - 156, -2 + y); b.bezierCurveTo(M - 134, -102 + y, M + 134, -102 + y, M + 156, -2 + y); b.bezierCurveTo(M + 172, 62 + y, M + 140, 96 + y, M + 116, 128 + y); b.bezierCurveTo(M + 86, 218 + y, M - 86, 218 + y, M - 116, 128 + y); b.closePath(); };
/** Dose mit Armspitze, nach rechts sprühend, Nullpunkt in der Armspitze */
const dose = farbe => layer("skate-dose" + farbe, -38, -96, 38, 34, b => {
  const leib = box(-17, -52, 34, 64, 6);
  shape(b, leib, CREME, CREME, 20); shape(b, box(-13, -76, 26, 24, 5), CREME, CREME, 16); shape(b, leib, farbe, KR, 6);
  b.fillStyle = CREME; b.fillRect(-14, -30, 28, 12); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(-11, -47, 6, 52);
  shape(b, box(-13, -62, 26, 12, 4), "#cfd9e6", KR, 5); shape(b, box(-8, -76, 18, 14, 4), METALL, KR, 5); shape(b, ell(10, -69, 3.6), KR, null);
  shape(b, ell(-2, -4, 23, 13), PETROL, KR, 6); b.fillStyle = PFIRSICH; punkt(b, -9, -4, 4); punkt(b, 4, -4, 4);
});
/** Miene folgt dem Spiel weich: nah (Ball vor einem Tor), wucht (harter Schuss) */
const miene = { t: 0, nah: 0, wucht: 0 };
function fuehle(ball, t) {
  const dt = clamp(t - miene.t, 0, 0.1), zu = (k, ziel) => { miene[k] += (ziel - miene[k]) * (1 - Math.exp(-dt * 9)); }; miene.t = t;
  zu("nah", ball ? smooth((330 - Math.min(ball.x, W - ball.x)) / 130) : 0); zu("wucht", ball ? smooth((Math.hypot(ball.vx || 0, ball.vy || 0) - 800) / 500) : 0);
  return miene;
}
const RUHE = { nah: 0, wucht: 0 };
/** Augen mit Pupillen am Ball; zu: Lid 0..1, froh: Unterlid 0..1 */
function augen(c, y0, ball, { nah }, zu = 0, froh = 0) {
  for (const d of [-1, 1]) {
    const x = M + d * 66, y = AUGE + y0, rx = 51, ry = 53 + nah * 5, form = ell(x, y, rx, ry), dx = (ball ? ball.x : M) - x, dy = (ball ? ball.y : 480) - y, w = Math.atan2(dy, dx), m = Math.min(1, Math.hypot(dx, dy) / 230), px = x + Math.cos(w) * m * 24, py = y + Math.sin(w) * m * 26;
    shape(c, form, "#fff1d2", KR, 7);
    inside(c, ell(x, y, rx - 3, ry - 3), () => {
      c.fillStyle = "rgba(70,110,130,.2)"; c.beginPath(); c.rect(x - 60, y - 64, 120, 128); c.ellipse(x, y + 11, rx, ry, 0, 0, TAU, true); c.fill();
      const r = 23 - nah * 3 + froh * 3; shape(c, ell(px, py, r, r + 3), "#ff9a3d", KR, 5); shape(c, ell(px, py, r * 0.55, r * 0.66), K2, null); shape(c, ell(px - 8, py - 9, 6.5), "#fff", null); shape(c, ell(px + 7, py + 8, 3), "#fff", null);
      if (froh > 0) shape(c, ell(x, y + ry * 2 - froh * 24, 74, ry), "#3db0a9", KR, 6);
      if (zu > 0) { shape(c, box(x - 64, y - ry - 66, 128, 66 + zu * (ry * 2 + 6), 0), "#3db0a9", KR, 6); }
    });
    c.lineWidth = 7; c.strokeStyle = KR; c.beginPath(); form(c); c.stroke();
  }
}
/** Kopf ohne Gesicht */
const schaedel = () => layer("skate-kopf", M - 176, -90, M + 176, 206, b => {
  const kopf = kopfForm(0);
  shape(b, kopf, lin(b, -80, 200, [[0, "#5fcdbd"], [0.55, "#37aaa5"], [1, "#25858d"]]), KR, 9);
  inside(b, kopf, () => {
    b.fillStyle = "#a6ead6"; for (const [x, y, rx] of [[-104, -28, 15], [-76, -52, 9], [106, -12, 12], [92, -42, 18], [56, -58, 8], [-128, 10, 8], [122, 92, 9], [-118, 100, 11], [-100, 124, 6]]) punkt(b, M + x, y, rx, rx * 0.8);
    b.fillStyle = "rgba(15,59,74,.16)"; b.beginPath(); b.ellipse(M + 158, 110, 44, 150, 0.2, 0, TAU); b.fill();
    b.lineWidth = 9; b.strokeStyle = "rgba(255,255,255,.75)"; b.lineCap = "round"; b.beginPath(); b.ellipse(M, 40, 132, 98, 0, -2.45, -1.95); b.stroke(); b.beginPath(); b.ellipse(M, 40, 132, 98, 0, -1.84, -1.79); b.stroke();
    b.fillStyle = "rgba(255,142,134,.72)"; for (const d of [-1, 1]) punkt(b, M + d * 100, 130, 21, 13);
  });
});
/** Haltung der Krake: Arme, Drehung der Dosen, Düsen (Ort und Richtung), Miene. an: Jubel 0..1, bewegt: mit Bewegung */
function haltung(s, an, bewegt) {
  const ruht = s.calm || !bewegt, t = ruht ? 2 : s.t, zug = ruht ? 0 : an, ball = s.view && s.view.b, { n: wer, u } = stoss(t);
  const arme = ARME.map((a, n) => armForm(a, n, t, zug)), dreh = arme.map((a, n) => a.d * 0.2 + a.sw * 0.01 + (!ruht && !an && n === wer && u > -0.7 && u < 0 ? Math.sin(u * 40) * 0.14 : 0));
  const dosen = arme.map(({ d, mitte }, n) => { const [x, y] = mitte[N], sn = Math.sin(dreh[n]), k = Math.cos(dreh[n]); return { x: x + d * 13 * k + 69 * sn, y: y + d * 13 * sn - 69 * k, d, rot: dreh[n] * d + ARME[n][5] }; });
  return { an, arme, dreh, dosen, wer, u, ball, y0: atem(t, zug), miene: ruht ? RUHE : fuehle(ball, t), lid: ruht || an ? 0 : clamp(1 - Math.abs((t % 4.3) - 0.12) / 0.11, 0, 1) };
}
/** Wandbild: heller Aufkleberrand, dann Arme mit Dosen und Kopf */
function krake(c, { an, arme, dreh, ball, y0, miene: M0, lid }, i) {
  const kopf = kopfForm(y0);
  const nasen = (k, farbe, line, lw) => { for (const [m, l] of ARME[k][6]) { const [x, y, , r] = arme[k].mitte[m]; strich(c, [[x, y], [x, y + r + l]], 11, farbe, line, lw); } };
  fuelle(c, CREME, () => arme.forEach(a => streifen(c, a, 1, -1, 13))); ARME.forEach((_, n) => nasen(n, CREME, CREME, 20)); shape(c, kopf, null, CREME, 28);
  arme.forEach((a, n) => {
    nasen(n, PETROL, KR, 9); fuelle(c, KR, () => streifen(c, a, 1, -1, 3.5)); fuelle(c, PETROL, () => streifen(c, a, 1, -1, -3.5));
    // Bauchseite mit Saugnäpfen, Glanz auf dem Rücken
    fuelle(c, "#23838a", () => streifen(c, a, 0.86, 0.2)); fuelle(c, "#7fdccb", () => { for (let m = 6; m < N - 3; m++) c[m > 6 ? "lineTo" : "moveTo"](...amArm(a, m, -0.65)); for (let m = N - 4; m > 5; m--) c.lineTo(...amArm(a, m, -0.42)); });
    for (const [farbe, k] of [[PFIRSICH, 0.32], ["#e58a6a", 0.13]]) fuelle(c, farbe, () => { for (let m = 4; m < N; m += 2) { const [x, y] = amArm(a, m, 0.5), r = a.mitte[m][3] * k; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } });
    const [x, y] = a.mitte[N]; if (an < 1) setze(c, dose(DOSEN[n]), x, y, a.d, 1, 1, dreh[n]); setze(c, dose(TEAM[i]), x, y, a.d, 1, an, dreh[n]);
  });
  blit(c, schaedel(), 0, y0);
  augen(c, y0, ball, M0, lid, smooth((an - 0.4) / 0.5));
  c.lineCap = "round"; c.lineWidth = 11; c.strokeStyle = KR;
  for (const d of [-1, 1]) { const x = M + d * 66, y = AUGE - 68 + y0 - an * 9 - M0.nah * 11, z = M0.wucht * 13 * (1 - an); c.beginPath(); c.moveTo(x - d * 36, y + 3 + z); c.quadraticCurveTo(x, y - 14 + z * 0.4, x + d * 38, y + 6 - z * 0.4); c.stroke(); }
  mund(c, 143 + y0, an, M0);
}
function mund(c, y, an, { nah, wucht }) {
  const auf = Math.max(an, wucht * 0.45), lachen = b => { const w = 34 + auf * 24; b.moveTo(M - w, y - 5); b.quadraticCurveTo(M, y + 8, M + w, y - 5); b.quadraticCurveTo(M + w * 0.8, y + 52 * auf, M, y + 54 * auf); b.quadraticCurveTo(M - w * 0.8, y + 52 * auf, M - w, y - 5); b.closePath(); };
  if (auf > 0.12) { shape(c, lachen, "#7c2233", KR, 7); inside(c, lachen, () => { c.fillStyle = "#ff8a92"; punkt(c, M, y + 56 * auf, 32, 18); c.fillStyle = "#fff"; c.fillRect(M - 60, y - 14, 120, 18); }); }
  else if (nah > 0.35) shape(c, ell(M, y + 8, 9 + nah * 7, 8 + nah * 11), "#7c2233", KR, 7);
  else { c.lineWidth = 8; c.strokeStyle = KR; c.beginPath(); c.moveTo(M - 40, y - 2); c.quadraticCurveTo(M + 4, y + 26, M + 44, y - 8); c.stroke(); }
}
/** Zwischendurch sprüht eine Dose kurz: welche, und Zeit seit dem Drücken (davor schüttelt sie der Arm) */
const stoss = t => ({ n: REIHE[Math.floor(t / 3.6) % 6], u: (t % 3.6) - 2.2 });
const rgbVon = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(",");
/** Sprühkegel an den Düsen und Wolken, die über den Mauerrand hinausziehen; innen: die beiden inneren Dosen, sie sprühen hinter den Armen auf die Mauer */
function spruehen(c, s, { dosen, wer, u }, innen) {
  const strahl = (d, rgb, l, a) => { c.save(); c.globalAlpha *= a; c.translate(d.x, d.y); c.scale(d.d, 1); c.rotate(d.rot); c.scale(l, l); blit(c, kegel(rgb)); c.restore(); }, g = s.goalT;
  const wolke = (d, rgb, ph, k, a) => { const w = d.rot, l = (120 + ph * 190) * k; setze(c, nebel(rgb), d.x + d.d * Math.cos(w) * l, d.y + Math.sin(w) * l - ph * 26 * k, d.d * (0.5 + ph * 1.1) * k, (0.5 + ph * 1.1) * k, a); };
  if (g < JUBEL) {
    const an = smooth((g - 0.15) / 0.25) * smooth((2.9 - g) / 0.5), rgb = RGB[s.goalI];
    dosen.forEach((d, n) => {
      if (innen !== n > 3) return;
      const k = innen ? 0.8 : 1;
      for (let j = 0; j < 2; j++) { const start = 0.3 + j * 0.85 + n * 0.07, ph = s.calm ? 0.4 + j * 0.4 : (g - start) / 1.6; if (ph > 0 && ph < 1) wolke(d, rgb, eo(ph), k, 0.9 * Math.min(1, ph * 6) * Math.sqrt(1 - ph) * (s.calm ? an : 1)); }
      if (an > 0) strahl(d, rgb, k * (0.55 + 0.45 * an) * (s.calm ? 1 : 1 + 0.05 * Math.sin(s.t * 11 + n)), an);
    });
  } else if (!s.calm && innen === wer > 3 && u > 0 && u < 1.3) {
    const rgb = rgbVon(DOSEN[wer]), a = smooth(u / 0.1) * smooth((0.6 - u) / 0.15); if (u > 0.12) wolke(dosen[wer], rgb, eo((u - 0.12) / 1.2), 0.55, 0.8 * (1 - (u - 0.12) / 1.18)); if (a > 0) strahl(dosen[wer], rgb, 0.58, a);
  }
}
/** Mauerfugen über der Farbe: Das Bild bleibt ein Bild. Im Gesicht fehlen sie fast */
const fugen = c => blit(c, layer("skate-fugen", M - WAND, OBEN + 8, M + WAND, SOHLE, b => {
  const linien = () => { b.beginPath(); for (let k = 1; k < 25; k++) { const y = OBEN + k * 20; b.moveTo(M - WAND, y); b.lineTo(M + WAND, y); for (let x = M - WAND + (k % 2) * 21; x < M + WAND; x += 42) { b.moveTo(x, y); b.lineTo(x, y + 20); } } b.stroke(); };
  b.lineWidth = 2; b.strokeStyle = "rgba(96,38,48,.17)"; b.save(); b.beginPath(); b.rect(M - WAND, OBEN, WAND * 2, 480); b.ellipse(M, 70, 142, 130, 0, 0, TAU, true); b.clip(); linien(); b.restore();
}));

// ---------- Hof ----------
const WAND = 486, OBEN = -176, SOHLE = 302, FLACH = 430, BOGEN = 135, KANTE = FLACH + BOGEN, DECK = SOHLE - BOGEN;   // halbe Mauerbreite, Mauerkrone; Halfpipe: flacher Teil, Radius, Kante
const haus = () => 650 * Q;                         // Innenkante der Seitenhäuser ab Feldmitte
const balkon = () => 764 * Q, STOCK = [46, -92];    // Mitte und Böden der Balkone
const LICHT = () => { // Lichterkette: Haus, Mauerkrone, Haus
  const P = [[-haus(), -48], [-WAND, -140], [-243, -146], [0, -146], [243, -146], [WAND, -140], [haus(), -48]], B = [];
  for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], n = i % 5 ? 6 : 5; for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n; B.push([M + a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * (i % 5 ? 17 : 34), k % n === 0]); } }
  return B;
};
function lichterkette(b) {
  const B = LICHT(); b.lineWidth = 4; b.strokeStyle = K2; b.beginPath(); B.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke();
  for (const [x, y, halt] of B) if (halt) shape(b, ell(x, y, 5), K2, null); else { glow(b, x, y + 9, 24, "255,226,140", 0.5); shape(b, ell(x, y + 9, 6, 8), "#fff0b0", K2, 3.5); }
}
/** Beim Tor leuchtet die Kette in der Farbe des Schützen */
const lichterAn = i => layer("skate-lichter" + i, M - haus(), -150, M + haus(), 10, b => { for (const [x, y, halt] of LICHT()) if (!halt) { b.fillStyle = `rgba(${RGB[i]},.3)`; punkt(b, x, y + 9, 19); shape(b, ell(x, y + 9, 7.5, 9.5), TEAM[i], K2, 3.5); b.fillStyle = "#fff"; punkt(b, x - 2, y + 6, 2.4); } });

function himmel(b, R) {
  b.fillStyle = lin(b, -270, 240, [[0, "#3c9cc6"], [0.4, "#86cbc8"], [0.7, "#ffe3a3"], [1, "#ffb469"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 20);
  const sx = M - 566 * Q; glow(b, sx, 60, 380, "255,240,180", 0.95); b.fillStyle = "#fffbe2"; punkt(b, sx, 60, 46);
  for (const [dx, y, k] of [[-600, -128, 0.9], [590, -84, 1], [360, -232, 0.8], [-330, -226, 0.7], [1050, -150, 1.2], [-1050, -170, 1.1]]) { // Wolken, von unten angestrahlt
    const x = M + dx * Q, p = c => { for (const [px, py, r] of [[-46, 6, 20], [-18, -10, 28], [18, -14, 32], [48, 3, 22]]) { c.moveTo(x + (px + r) * k, y + py * k); c.arc(x + px * k, y + py * k, r * k, 0, TAU); } c.rect(x - 46 * k, y, 94 * k, 25 * k); };
    b.fillStyle = "#fff4dc"; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.fillStyle = "rgba(255,150,110,.5)"; b.fillRect(x - 80 * k, y + 10 * k, 160 * k, 30 * k); });
  }
  const stadt = (seed, fuss, hoch, col, licht) => { const q = rng(seed); for (let x = M - 1500; x < M + 1500;) { const w = q(46, 84), h = q(hoch * 0.45, hoch), o = fuss - h; b.fillStyle = col; b.fillRect(x, o, w + 1, h + 200); if (q() < 0.35) { b.beginPath(); b.moveTo(x - 4, o + 1); b.lineTo(x + w / 2, o - 26); b.lineTo(x + w + 4, o + 1); b.fill(); } else if (q() < 0.5) b.fillRect(x + w * 0.6, o - 24, 10, 26); if (licht) { b.fillStyle = licht; for (let fy = o + 14; fy < fuss + 30; fy += 24) for (let fx = x + 9; fx < x + w - 12; fx += 17) if (q() < 0.45) b.fillRect(fx, fy, 8, 11); } x += w; } };
  stadt(11, 180, 190, "#e79a86", null); stadt(37, 190, 120, "#9a5a7c", "#ffd77e");
  const tank = (x, y) => { b.strokeStyle = "#5f3158"; b.lineWidth = 6; b.beginPath(); for (const d of [-20, 0, 20]) { b.moveTo(x + d, y); b.lineTo(x + d * 1.25, y + 70); } b.moveTo(x - 24, y + 48); b.lineTo(x + 22, y + 16); b.stroke(); shape(b, box(x - 28, y - 44, 56, 48, 4), "#7c4168", null); b.fillStyle = "rgba(255,190,130,.35)"; b.fillRect(x - 28, y - 44, 13, 48); shape(b, poly([[x - 35, y - 42], [x, y - 70], [x + 35, y - 42]]), "#5f3158", null); };
  tank(M + 548 * Q, 44); tank(M - 1010 * Q, 20);
}
function mauer(b) {
  for (const [dx, h] of [[-392, 52], [330, 64]]) { shape(b, box(M + dx, OBEN - h, 60, h + 30, 2), "#a94b3e", K2, 5); b.fillStyle = "rgba(255,190,120,.35)"; b.fillRect(M + dx + 3, OBEN - h, 14, h); shape(b, box(M + dx - 7, OBEN - h - 6, 74, 15, 3), "#e39a68", K2, 5); }
  const l = M - WAND, w = WAND * 2, q = rng(8); shape(b, box(l, OBEN, w, FT - OBEN + 10, 0), linX(b, l, l + w, [[0, "#f08a5a"], [0.5, "#dd7450"], [1, "#c9614c"]]), K2, 6);
  inside(b, box(l + 3, OBEN, w - 6, FT - OBEN + 10, 0), () => {
    for (let i = 0; i < 110; i++) { const zeile = Math.floor(q(0, 26)); b.fillStyle = i % 2 ? "rgba(255,206,150,.2)" : "rgba(120,30,50,.14)"; b.fillRect(l + Math.floor(q(-1, 24)) * 42 + (zeile % 2) * 21, OBEN + zeile * 20, 42, 20); }
    // Farbgrund mit gesprühtem Rand und Nasen
    b.fillStyle = b.strokeStyle = "#ffc88a"; const kante = a => 1 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 7), ort = (a, r) => [M + Math.cos(a) * 436 * r * kante(a), 52 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * 196 * r * kante(a)];
    b.beginPath(); for (let a = 0; a < TAU; a += 0.06) b.lineTo(...ort(a, 1)); b.closePath(); b.fill();
    for (let i = 0; i < 1500; i++) { const [x, y] = ort(q(0, TAU), 0.98 + q() * q() * 0.17); b.globalAlpha = q(0.35, 0.95); punkt(b, x, y, q(0.8, 4.2)); } b.globalAlpha = 1; b.lineCap = "round";
    for (const [dx, len, dick] of [[-330, 66, 11], [-262, 34, 8], [-150, 46, 12], [-96, 24, 8], [118, 40, 10], [176, 26, 8], [286, 58, 12], [344, 30, 8]]) { b.lineWidth = dick; b.beginPath(); b.moveTo(M + dx, 190); b.lineTo(M + dx, 226 + len * 0.9); b.stroke(); }
    glow(b, M, 70, 400, "255,238,196", 0.85, 0.62);
    // kleine Sprühbilder am Rand
    for (const [x, y, r, col] of [[-448, 214, 20, "#ffd34f"], [452, 34, 17, "#ff9ab0"]]) shape(b, star(M + x, y, r, r * 0.45), col, K2, 4);
    b.fillStyle = lin(b, OBEN, OBEN + 40, [[0, "rgba(90,24,60,.4)"], [1, "rgba(90,24,60,0)"]]); b.fillRect(l, OBEN, w, 40);
  });
  shape(b, box(l - 12, OBEN - 12, w + 24, 20, 3), "#ffd9a0", K2, 5);
}
/** Fenster mit Licht, Vorhang und Rahmen; Nullpunkt: Mitte der Unterkante */
function fenster(b, x, y, w, h, vorhang) {
  shape(b, box(x - w / 2 - 5, y - h - 5, w + 10, h + 9, 3), "#fff0d2", K2, 4.5); const glas = box(x - w / 2 + 1, y - h + 1, w - 2, h - 2, 2);
  shape(b, glas, lin(b, y - h, y, [[0, "#ffdf7e"], [1, "#ffb452"]]), K2, 3.5);
  inside(b, glas, () => { b.fillStyle = vorhang; for (const d of [-1, 1]) { b.beginPath(); b.moveTo(x + d * w / 2, y - h); b.lineTo(x + d * w * 0.08, y - h); b.quadraticCurveTo(x + d * w * 0.2, y - h * 0.4, x + d * w / 2, y - h * 0.22); b.fill(); } });
  b.fillStyle = K2; b.fillRect(x - 2, y - h, 4, h); b.fillRect(x - w / 2, y - h * 0.5, w, 3.5);
}
function seitenhaus(b, d, R) {
  const x = M + d * haus(), aus = d < 0 ? R.x0 - 20 : R.x1 + 20, o = d < 0 ? -214 : -188, form = poly([[x, FT + 6], [x, o], [aus, o], [aus, FT + 6]]), [wand, tief, licht] = d < 0 ? ["#8d4f78", "#6b3a66", "#a8638a"] : ["#e3a552", "#b8703f", "#f4c274"];
  shape(b, form, wand, K2, 6);
  inside(b, form, () => {
    const q = rng(60 + d); if (d < 0) for (let i = 0; i < 60; i++) { b.fillStyle = i % 2 ? licht : tief; b.globalAlpha = 0.4; const z = Math.floor(q(0, 26)); b.fillRect(x - Math.floor(q(0, 16)) * 40 - (z % 2) * 20, o + z * 21, 36, 17); } b.globalAlpha = 1;
    if (d > 0) { b.fillStyle = "rgba(176,96,56,.4)"; for (const [dx, y, r] of [[52, 20, 3], [168, 128, 4], [186, -30, 3], [350, 60, 4]]) for (let k = 0; k < r * 3; k++) b.fillRect(x + dx + (k % r) * 25 + (Math.floor(k / r) % 2) * 12, y + Math.floor(k / r) * 13, 22, 10); }
    b.fillStyle = tief; b.fillRect(d < 0 ? x - 20 : x, o, 20, 560);                                    // abgewandte Kante
    b.fillStyle = "rgba(53,25,63,.2)"; b.fillRect(Math.min(x, aus), o, Math.abs(aus - x), 26);       // Schatten unter dem Dach
    b.fillStyle = lin(b, 120, FT, [[0, "rgba(53,25,63,0)"], [1, "rgba(53,25,63,.35)"]]); b.fillRect(Math.min(x, aus), 120, Math.abs(aus - x), 230);
    for (let k = 0; k < 4; k++) STOCK.forEach((y, e) => fenster(b, M + d * (balkon() + k * 190) + (e ? 16 : -20) * d, y - 4, 62, 82, [["#ee6f9f", "#4ab0a8"], ["#f7efe0", "#f2695a"]][e][(k + (d > 0 ? 1 : 0)) % 2]));
  });
  shape(b, box(Math.min(x + (d < 0 ? 12 : -12), aus), o - 14, Math.abs(aus - x) + 12, 22, 3), licht, K2, 5);
  const r = x + d * 34; strich(b, [[r, o + 10], [r, 170]], 9, d < 0 ? "#c4b3cf" : "#8f5a3c"); for (const y of [-130, -20, 90]) shape(b, box(r - 9, y, 18, 8, 2), d < 0 ? "#e3d6ea" : "#b27a52", K2, 3.5);   // Regenrohr
}
/** Geländer liegen vor den Kindern: links Balkone mit Blumen, rechts eine Feuertreppe */
const gelaender = (c, d) => blit(c, layer("skate-gelaender" + d, M + d * balkon() - 100, -150, M + d * balkon() + 100, 80, b => {
  const x = M + d * balkon(), eisen = d < 0 ? "#5b3a72" : "#3d5a78";
  if (d > 0) { strich(b, [[x + 78, STOCK[1] + 6], [x + 22, STOCK[0] + 2]], 5, eisen, K2, 5); strich(b, [[x + 58, STOCK[1] + 6], [x + 2, STOCK[0] + 2]], 5, eisen, K2, 5); for (let k = 1; k < 8; k++) strich(b, [[x + 58 - k * 7, STOCK[1] + 6 + k * 17], [x + 78 - k * 7, STOCK[1] + 6 + k * 17]], 3, "#8fb0cc", K2, 4); }
  for (const y of STOCK) {
    for (let k = -4; k <= 4; k++) strich(b, [[x + k * 20, y - 34], [x + k * 20, y]], d < 0 ? 4 : 3, eisen, K2, 4);
    strich(b, [[x - 84, y - 36], [x + 84, y - 36]], 6, d < 0 ? "#b98ad0" : "#8fb0cc", K2, 6); shape(b, box(x - 90, y - 3, 180, 13, 3), d < 0 ? "#e9c9a6" : eisen, K2, 4.5);
  }
  if (d < 0) for (const [bx, y] of [[x + 40, STOCK[0]], [x - 42, STOCK[1]]]) { b.fillStyle = "#4fae72"; for (let k = -3; k <= 3; k++) punkt(b, bx + k * 11, y - 36 - (k & 1) * 6, 11, 9); b.fillStyle = "#ff7b9c"; for (let k = -3; k <= 3; k += 2) punkt(b, bx + k * 11, y - 42, 6); b.fillStyle = "#ffe07a"; for (let k = -2; k <= 2; k += 2) punkt(b, bx + k * 11, y - 45, 5); shape(b, box(bx - 40, y - 34, 80, 17, 4), "#d9684c", K2, 4); }
}));
/** Halfpipe im Schnitt: geschwungene Fahrfläche mit Metallrohr an beiden Kanten */
const halfpipe = c => blit(c, layer("skate-pipe", M - haus() - 70, DECK - 14, M + haus() + 70, FT + 14, b => {
  const l = haus() + 60, kurve = z => { z.arc(M - FLACH, DECK, BOGEN, Math.PI, Math.PI / 2, true); z.lineTo(M + FLACH, SOHLE); z.arc(M + FLACH, DECK, BOGEN, Math.PI / 2, 0, true); };
  const holz = z => { z.moveTo(M - l, FT + 9); z.lineTo(M - l, DECK); z.lineTo(M - KANTE, DECK); kurve(z); z.lineTo(M + l, DECK); z.lineTo(M + l, FT + 9); z.closePath(); };
  shape(b, holz, lin(b, DECK, FT, [[0, "#f0b06a"], [1, "#b8694a"]]), K2, 7);
  inside(b, holz, () => {
    b.strokeStyle = "rgba(90,36,46,.28)"; b.lineWidth = 4; b.beginPath(); for (let y = DECK + 36; y < FT; y += 36) { b.moveTo(M - l, y); b.lineTo(M + l, y); } for (const d of [-1, 1]) for (const x of [KANTE + 22, FLACH + 40]) { b.moveTo(M + d * x, DECK); b.lineTo(M + d * x, FT); } b.stroke();
    for (const d of [-1, 1]) { // gemalte Welle in Petrol auf der Seitenwand
      const x = M + d * (KANTE + 40); b.fillStyle = PETROL; b.beginPath(); b.moveTo(M + d * (l + 6), 206); b.lineTo(x + d * 90, 206); b.bezierCurveTo(x + d * 20, 206, x + d * 30, 276, x - d * 40, 268); b.bezierCurveTo(x - d * 90, 262, x - d * 110, 300, x - d * 190, FT + 8); b.lineTo(M + d * (l + 6), FT + 8); b.fill(); b.lineWidth = 4; b.strokeStyle = KR; b.stroke();
      b.fillStyle = PFIRSICH; for (const [dx, y, r] of [[44, 246, 9], [22, 278, 8], [-14, 292, 7], [-50, 292, 6], [-82, 304, 5]]) punkt(b, x + d * dx, y, r);
    }
    b.fillStyle = "rgba(53,25,63,.25)"; b.fillRect(M - l, FT - 6, l * 2, 20);
  });
  b.lineCap = "round"; for (const [w, col] of [[15, K2], [8, "#ffe2b0"]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); kurve(b); b.stroke(); }
  for (const d of [-1, 1]) { strich(b, [[M + d * KANTE, DECK], [M + d * l, DECK]], 8, "#ffe2b0"); shape(b, ell(M + d * KANTE, DECK, 10), METALL, K2, 5); b.fillStyle = "#a9bccd"; punkt(b, M + d * KANTE + 2, DECK + 3, 4); }
}));
/** Weg des Skaters: s = Strecke ab Mitte, über der Kante fliegt er senkrecht */
function bahn(s) {
  const a = Math.abs(s), d = Math.sign(s), auf = FLACH + BOGEN * Math.PI / 2;
  if (a < FLACH) return { x: M + s, y: SOHLE - 4, rot: 0, luft: 0 };
  if (a < auf) { const w = (a - FLACH) / BOGEN; return { x: M + d * (FLACH + Math.sin(w) * BOGEN - Math.sin(w) * 4), y: DECK + Math.cos(w) * BOGEN - Math.cos(w) * 4, rot: -d * w, luft: 0 }; }
  const h = a - auf; return { x: M + d * (KANTE - 4), y: DECK - h, rot: -d * (Math.PI / 2 - smooth(h / 110) * 1.15), luft: h };
}
function skater(c, s, zug, auf) {
  const t = s.calm ? 2 : s.t, ort = (k, z) => bahn(Math.sin(z * 1.2 + (k ? -0.3 : -2.8)) * (596 + zug * 190));
  for (let k = 0; k < 2; k++) {
    const p = ort(k, t), v = Math.cos(t * 1.2 + (k ? -0.3 : -2.8)); if (zug) for (let j = 9; j > 0; j--) { const h = ort(k, t - j * 0.05); if (h.luft || p.luft) setze(c, nebel(RGB[s.goalI]), h.x, h.y - 8, 0.46 - j * 0.024, 0.5 - j * 0.026, 1.1 - j * 0.09); }
    kind(c, p.x, p.y, 0.96, k * 3, { ball: s.view && s.view.b, rot: p.rot, dir: v > 0 ? 1 : -1, hocke: p.luft ? 1 : 1 - Math.min(1, Math.abs(p.rot)), auf, brett: k ? "#7ccf7f" : "#ee6f9f" });
  }
}
function waesche(c, t) {
  const a = [M - haus(), 10], b = [M - WAND, -22], n = 3, hang = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 14];
  c.lineWidth = 3.5; c.strokeStyle = K2; c.beginPath(); for (let i = 0; i <= 8; i++) c[i ? "lineTo" : "moveTo"](...hang(i / 8)); c.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = hang(0.2 + i * 0.3); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.7 + i * 0.9) * 0.09); if (i === 1) for (const d of [-1, 1]) shape(c, box(d * 9 - 5, -2, 11, 30, [2, 2, 6, 6]), "#fff3d6", K2, 3.5); else shape(c, poly([[-11, -2], [11, -2], [21, 8], [14, 16], [11, 13], [12, 38], [-12, 38], [-11, 13], [-14, 16], [-21, 8]]), i ? "#4b93e0" : "#f2695a", K2, 3.5); c.restore(); }
}
function hof(b, R, pitch, fieldLines, front) {
  b.fillStyle = "#c08a70"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); pitch(b, R, "#dba57d", "#d29a72", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // kühler, weicher Schatten der Häuser und der Halfpipe
  b.fillStyle = linX(b, M - 900 * Q, M + 900 * Q, [[0, "rgba(92,74,170,.28)"], [0.2, "rgba(92,74,150,0)"], [0.68, "rgba(92,74,150,0)"], [1, "rgba(92,74,170,.32)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(72,48,120,.42)"], [1, "rgba(72,48,120,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60);
  const q = rng(41); // alte Farbe nur am Rand
  for (const [dx, y, k, col] of [[-815, 392, 0.8, "#ee6f9f"], [-770, 690, 1.3, "#ffc95c"], [-905, 560, 1.1, PETROL], [806, 384, 0.8, PETROL], [780, 694, 1.35, "#ee6f9f"], [920, 540, 1.1, "#ffc95c"], [-1120, 470, 1.2, "#ee6f9f"], [1130, 440, 1.2, PETROL]]) { const x = boden(dx * Q, y); b.fillStyle = col; b.globalAlpha = 0.6; punkt(b, x, y, 62 * k, 15 * k); for (let j = 0; j < 7; j++) { const w = q(0, TAU); punkt(b, x + Math.cos(w) * q(56, 92) * k, y + Math.sin(w) * q(14, 24) * k, q(5, 14) * k, q(2, 5) * k); } }
  b.globalAlpha = 1; b.strokeStyle = "rgba(92,50,80,.2)"; b.lineWidth = 3; for (const [dx, y] of [[-600, 470], [560, 420]]) { const x = boden(dx * Q, y); b.beginPath(); b.moveTo(x, y); b.lineTo(x + 44, y + 12); b.lineTo(x + 76, y + 5); b.lineTo(x + 120, y + 22); b.stroke(); }
  b.restore(); fieldLines(b, "rgba(255,250,232,.95)", R); front(b, R, "", "#3a2140", "", true);
}

// ---------- Rampen ----------
/** Sperrholzrampe genau auf der Kante der Physik: Alles liegt innerhalb des Umrisses. Kleine Rampen tragen nur Welle und Tupfen */
function rampe(b, { top, L, R, h }) {
  const a = -top / 2, e = top / 2, x0 = a - L, x1 = e + R, y = G - h, gross = top + L + R > 220, form = poly([[x0, G + 3], [x0, G], [a, y], [e, y], [x1, G], [x1, G + 3]]), kante = [[x0, G], [a, y], [e, y], [x1, G]];
  inside(b, form, () => {
    b.fillStyle = lin(b, y, G, [[0, "#ffd790"], [1, "#e8a052"]]); b.fillRect(x0, y, x1 - x0, h + 4);
    b.fillStyle = PETROL; b.beginPath(); b.moveTo(x0, G + 4);
    if (gross) { b.bezierCurveTo(-70, G - 8, -86, y + 14, -34, y + 20); b.bezierCurveTo(-8, y + 24, -14, y + 42, -30, y + 38); b.bezierCurveTo(-20, y + 62, 30, G - 2, x1, y + h * 0.55); } else b.bezierCurveTo(x0 * 0.4, G - h * 0.55, x1 * 0.2, G - 2, x1, G - h * 0.5);
    b.lineTo(x1, G + 4); b.closePath(); b.fill(); b.lineWidth = 3.5; b.strokeStyle = KR; b.stroke();
    b.fillStyle = PFIRSICH; for (const [x, dy, r] of gross ? [[-62, 14, 4.5], [-34, 11, 5], [0, 10, 5.5], [34, 11, 5], [64, 12, 4.5]] : [[-16, 9, 3.4], [2, 9, 4], [20, 9, 3.4]]) punkt(b, x + (gross ? 0 : (x0 + x1) / 2), G - dy, r);
    if (gross) shape(b, star(30, y + 27, 11, 5), "#ee4f7d", KR, 3);
    // Fahrkante: dunkel, helles Metall, dunkel. Doppelte Breite, weil die äußere Hälfte abgeschnitten wird
    for (const [w, col] of [[26, INK], [19, "#ffe9c4"], [6, INK]]) { b.lineWidth = w; b.strokeStyle = col; b.lineJoin = "round"; b.beginPath(); kante.forEach(([x, z], i) => (i ? b.lineTo(x, z) : b.moveTo(x, z))); b.stroke(); }
    b.fillStyle = INK; b.fillRect(x0, G, x1 - x0, 4);
  });
  strich(b, [[a, y + 5], [e, y + 5]], 5, METALL, INK, 5);
}

const skate = ({ pitch, fieldLines, front }) => ({
  bg(b, R) { frisch(); himmel(b, R); mauer(b); for (const d of [-1, 1]) seitenhaus(b, d, R); lichterkette(b); hof(b, R, pitch, fieldLines, front); },
  mid(c, s) { szene(c, s, true); },
  lite(c, s) {
    frisch(); if (s.goalT < JUBEL) { szene(c, s, false); return; }
    augen(c, atem(2, 0), s.view && s.view.b, RUHE);
  },
  obs(c, o, q) {
    if (o.t !== "ramp") return false;
    c.fillStyle = "rgba(53,25,80,.28)"; punkt(c, q.x, G + 4, (o.top + o.L + o.R) / 2 + 12, 8);
    blit(c, layer(`skate-rampe${o.top}|${o.L}|${o.R}|${o.h}`, -o.top / 2 - o.L - 4, G - o.h - 6, o.top / 2 + o.R + 4, G + 6, b => rampe(b, o)), q.x); return true;
  },
  air(c, s) { // Sprühstaub: wenige weiche Tupfer, beim Tor dichter und in der Farbe des Schützen
    const t = s.calm ? 2 : s.t, an = smooth(s.goalT / 0.6) * smooth((JUBEL - s.goalT) / 0.8);
    for (let i = 0; i < (an ? 15 : 8); i++) {
      const [u, v] = streu(i + 1), x = s.x0 + ((u + t * 0.012) % 1) * (s.x1 - s.x0), y = -90 + ((v + t * (i < 8 ? 0.008 : 0.05)) % 1) * 380 + Math.sin(t * 0.8 + i) * 12;
      if (Math.abs(x - M) > 190) setze(c, tupfer(an ? RGB[s.goalI] : ["255,236,170", "255,150,120", "150,232,215"][i % 3]), x, y, 0.5 + (i % 3) * 0.3, undefined, an ? an * 0.8 : 0.6);
    }
  },
});
/** voll: bewegter Hof; sonst liegt alles Ruhende schon im Hintergrund und nur Krake, Farbe und Lichter antworten auf das Tor */
function szene(c, s, voll) {
  frisch(); const t = s.calm ? 2 : s.t, g = s.goalT, an = smooth(g / 0.3) * smooth((JUBEL - g) / 0.6), zug = s.calm || !voll ? 0 : an, ball = s.view && s.view.b;
  if (voll && haus() - WAND > 90) waesche(c, t);
  if (an) { c.globalAlpha = an; blit(c, lichterAn(s.goalI)); c.globalAlpha = 1; }
  const k = haltung(s, an, voll);
  kleckse(c, s, false); spruehen(c, s, k, true); krake(c, k, s.goalI); fugen(c); spruehen(c, s, k, false);
  if (voll) for (const d of [-1, 1]) { STOCK.forEach((y, n) => kind(c, M + d * (balkon() + (n ? -30 : d > 0 ? -48 : 34)), y - 2 - zug * Math.abs(Math.sin(t * 7 + n + d)) * 9, 1.06, (n * 2 + (d > 0 ? 1 : 4)) % 6, { ball, auf: an, dir: -d })); gelaender(c, d); }
  halfpipe(c);
  if (voll) [-1, 1].forEach((d, i) => { for (const n of [0, 1]) kind(c, M + d * (KANTE + 34 + n * 46), DECK - 4 - zug * Math.abs(Math.sin(t * 7.5 + n * 2 + i)) * 15, 0.96, (n * 3 + i + 2) % 6, { ball, auf: an, dir: -d }); });
  skater(c, { ...s, calm: s.calm || !voll }, zug, an); kleckse(c, s, true); fliegendeKleckse(c, s, k.dosen);
}
export const makeArenaSkate = kit => ({ skate: skate(kit) });
