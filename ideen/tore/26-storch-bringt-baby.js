// Storch bringt Baby: Aus dem Tuch fällt ein winziger Fußball mit Schnuller. Der Gegner schiebt, und hinter ihm kommt schon der Nachschub.
import { charById } from "/js/content/config.js";
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, mix, poly, rohr, shape, smooth, strich } = K;
const L = 5, WEISS = "#ffffff", WEISSD = "#c9d6f0", ROT = "#f2362f", ROTD = "#b81c2c", ROTH = "#ff7a62", BLAU = "#8fd6ff", BLAUD = "#4d9fdf", BLAUH = "#d3f1ff", VAN = "#fff0c2", VAND = "#eac980", POST = "#2f55c8", POSTD = "#1f3a92", GOLD = "#ffc93c", GOLDD = "#d98a16", SCHWARZ = "#2b2f55", SCHWARZH = "#525a92";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);
const PX = 640, BX = 566, SX = 34;                                   // Kinderwagen, Baby darin

const kub = (P, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * P[0] + b * P[2] + d * P[4] + e * P[6], a * P[1] + b * P[3] + d * P[5] + e * P[7]]; };
/** Hals als Fläche: am Rumpf breit, am Kopf schmal; bg 0 aufrecht .. 1 im weichen S über den Wagen gebeugt */
function hals(c, kx, ky, by, bg) {
  const N = 40, m = []; for (let i = 0; i <= N; i++) { const u = i / N, g = kub([52, by + 12, 140, by - 40, kx - 78, ky + 120, kx - 4, ky + 8], u), w = u < 0.55 ? kub([44, by + 16, 190, by - 30, 66, by - 172, 150, by - 262], u / 0.55) : kub([150, by - 262, 214, by - 330, kx - 26, ky - 128, kx - 6, ky + 6], (u - 0.55) / 0.45); m.push([mix(g[0], w[0], bg), mix(g[1], w[1], bg)]); }
  const li = [], re = [], ha = []; m.forEach((p, i) => { const a = m[Math.max(0, i - 1)], b = m[Math.min(N, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = 20 + 34 * Math.pow(1 - i / N, 1.7); li.push([p[0] + nx * w, p[1] + ny * w]); re.push([p[0] - nx * w, p[1] - ny * w]); ha.push([p[0] + nx * w * 0.8, p[1] + ny * w * 0.8]); });
  form(c, poly([...li, ...re.reverse()]), WEISS, () => { c.beginPath(); ha.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); strich(c, 17, WEISSD); }, L + 1);
}
// ---------- Storch: 0,0 = Boden unter dem Bauch, schaut nach +x ----------
/** o: kx, ky Kopf; kr Kopfdrehung; fl 0 angelegt .. 1 Flügel offen; schlag; bein: 0 steht, 1 Beine nach vorn; stolz: Augen zu */
function storch(c, o) {
  const { kx, ky, kr = 0, fl = 0, schlag = 0, bein = 0, stolz = 0, blick = 0.5 } = o, by = -282;
  const beine = (x, d, col) => { const f = bein, kx2 = x + 14 + f * 60, ky2 = -128 - f * 40, fx = x + f * 130 + d * 6, fy = -8 - f * 40;
    rohr(c, q => { q.moveTo(x, by + 60); q.lineTo(kx2, ky2); q.lineTo(fx, fy); }, 13, col); shape(c, ell(kx2, ky2, 12), col, INK, 4.5);
    form(c, q => { q.moveTo(fx - 14, fy - 4); q.quadraticCurveTo(fx + 8, fy - 14, fx + 50, fy + 3); q.quadraticCurveTo(fx + 52, fy + 10, fx + 42, fy + 9); q.lineTo(fx - 20, fy + 9); q.closePath(); }, col); };
  // ferner Flügel
  if (fl > 0.05) fluegel(c, fl, schlag + 0.25, true);
  beine(26, 1, ROTD);
  // Schwanz und Körper
  form(c, q => { q.moveTo(-60, by - 22); q.lineTo(-186, by + 26); q.lineTo(-166, by + 40); q.lineTo(-180, by + 60); q.lineTo(-148, by + 62); q.lineTo(-40, by + 50); q.closePath(); }, SCHWARZ, () => fleck(c, -120, by + 8, 70, 12, SCHWARZH, -0.35));
  // Hals
  form(c, q => { q.moveTo(-104, by + 20); q.bezierCurveTo(-86, by - 62, 40, by - 82, 88, by - 34); q.bezierCurveTo(124, by + 8, 74, by + 78, -8, by + 80); q.bezierCurveTo(-60, by + 80, -98, by + 58, -104, by + 20); q.closePath(); }, WEISS, () => { fleck(c, 0, by + 82, 130, 38, WEISSD); }, L + 1);
  hals(c, kx, ky, by, o.bogen || 0);
  // Brustfedern
  form(c, q => { q.moveTo(48, by - 46); q.quadraticCurveTo(92, by - 52, 104, by - 14); q.lineTo(112, by + 12); q.lineTo(94, by + 6); q.lineTo(92, by + 36); q.lineTo(74, by + 18); q.lineTo(62, by + 40); q.quadraticCurveTo(38, by, 48, by - 46); q.closePath(); }, WEISS, null, 4);
  beine(-14, -1, ROT);
  if (fl > 0.05) fluegel(c, fl, schlag, false);
  else form(c, q => { q.moveTo(44, by - 26); q.bezierCurveTo(20, by - 58, -70, by - 44, -112, by + 2); q.lineTo(-176, by + 44); q.lineTo(-128, by + 38); q.lineTo(-150, by + 62); q.lineTo(-98, by + 48); q.lineTo(-108, by + 70); q.quadraticCurveTo(10, by + 62, 44, by - 26); q.closePath(); }, WEISS, () => { c.fillStyle = SCHWARZ; c.beginPath(); c.moveTo(-60, by + 80); c.lineTo(-88, by + 12); c.lineTo(-200, by + 30); c.lineTo(-180, by + 90); c.fill(); fleck(c, -20, by + 60, 60, 22, WEISSD, -0.2); c.beginPath(); c.moveTo(-60, by + 10); c.quadraticCurveTo(-36, by + 20, -20, by + 6); c.moveTo(-20, by + 24); c.quadraticCurveTo(0, by + 30, 14, by + 10); strich(c, 4, "#93add6"); });
  at(c, kx, ky, kr, 1, () => { o.halt && o.halt(); kopf(c, stolz, blick, o.auf || 0, o.muetze ?? 0); });
}
function fluegel(c, k, schlag, fern) {
  at(c, 6, -300, mix(0.2, 0, k) - schlag, 1, () => {
    for (let i = 0; i < 6; i++) at(c, -40, 0, -2.3 - i * 0.2 + 0.7, k, () => form(c, q => { q.moveTo(20, -14); q.quadraticCurveTo(140, -26, 226 - i * 14, -4); q.quadraticCurveTo(150, 24, 20, 16); q.closePath(); }, SCHWARZ, () => fleck(c, 90, -10, 80, 6, SCHWARZH)));
    form(c, q => { q.moveTo(50, 14); q.bezierCurveTo(30, -70, -50, -128 * k, -116, -138 * k); q.quadraticCurveTo(-120, -100, -138, -84); q.quadraticCurveTo(-126, -60, -146, -40); q.quadraticCurveTo(-120, -18, -128, 4); q.quadraticCurveTo(-60, 40, 50, 14); q.closePath(); }, fern ? WEISSD : WEISS, () => fleck(c, -70, 20, 110, 26, WEISSD));
  });
}
function kopf(c, stolz, blick, auf) {
  // Schnabel: Unterteil öffnet sich
  at(c, 24, 8, auf * 0.3, 1, () => form(c, q => { q.moveTo(-6, -4); q.lineTo(150, 2); q.quadraticCurveTo(70, 18, -4, 14); q.closePath(); }, ROTD));
  form(c, q => { q.moveTo(18, -14); q.quadraticCurveTo(90, -14, 184, 6); q.quadraticCurveTo(100, 12, 18, 14); q.closePath(); }, ROT, () => { c.fillStyle = ROTH; c.beginPath(); c.moveTo(16, -16); c.quadraticCurveTo(100, -12, 184, 4); c.quadraticCurveTo(90, -2, 16, -4); c.fill(); });
  form(c, ell(0, 0, 38, 36), WEISS, () => fleck(c, -6, 32, 44, 18, WEISSD), L);
  fleck(c, 14, -4, 20, 15, "#ffd9b0");
  if (stolz > 0.5) { c.beginPath(); c.arc(12, -4, 11, Math.PI * 1.08, Math.PI * 1.92); strich(c, 6, INK); fleck(c, 2, 13, 9, 6, "rgba(255,110,120,.6)"); }
  else { shape(c, ell(12, -8, 13, 15), "#fff", INK, 4.5); fleck(c, 12 + blick * 5, -6, 6.5, 7.5, INK); fleck(c, 14 + blick * 5, -9, 2.6, 2.6, "#fff"); }
  // Postmütze
  at(c, -6, -24, -0.12, 1, () => {
    form(c, q => { q.moveTo(-44, -10); q.bezierCurveTo(-58, -52, 24, -64, 44, -34); q.quadraticCurveTo(46, -18, 38, -4); q.lineTo(-36, 0); q.closePath(); }, POST, () => { fleck(c, -6, -48, 44, 14, "#6f92f5", -0.1); });
    form(c, box(-40, -14, 78, 16, 4), GOLD, () => { c.fillStyle = GOLDD; c.fillRect(-50, -4, 100, 10); }, 4);
    form(c, q => { q.moveTo(10, 2); q.lineTo(38, 0); q.quadraticCurveTo(64, 4, 66, 14); q.quadraticCurveTo(38, 8, 12, 12); q.closePath(); }, POSTD, null, 4);
    form(c, box(-2, -44, 30, 22, 4), "#fff", null, 3.5); c.beginPath(); c.moveTo(-1, -42); c.lineTo(13, -30); c.lineTo(27, -42); strich(c, 3.5, INK);
  });
}

// ---------- Baby und Tuch ----------
const kuller = (c, x, y, r, bx, by) => { shape(c, ell(x, y, r, r * 1.14), "#fff", INK, 4); fleck(c, x + bx * r * 0.34, y + by * r * 0.34, r * 0.66, r * 0.74, INK); fleck(c, x + bx * r * 0.34 + r * 0.22, y + by * r * 0.34 - r * 0.28, r * 0.26, r * 0.28, "#fff"); fleck(c, x + bx * r * 0.34 - r * 0.2, y + by * r * 0.34 + r * 0.28, r * 0.13, r * 0.13, "#fff"); };
function schnuller(c, x, y, col) { shape(c, ell(x, y, 15, 11), col, INK, 4); c.beginPath(); c.arc(x, y + 7, 8, 0.1, Math.PI - 0.1); strich(c, 9, INK); strich(c, 3.5, "#fff"); shape(c, ell(x, y, 5.5), "#fff", INK, 3); }
/** Kleiner Ball mit Häubchen; r Größe, arme 0..1 streckt sich nach links oben */
function baby(c, s, r, arme, t, bx = -0.8, by = 0.4, col = BLAU, schnull = true) {
  c.save(); c.scale(r / 54, r / 54);
  // Häubchen hinten
  form(c, q => { for (let i = 0; i <= 11; i++) { const a = 2.55 + i * 0.4, x = Math.cos(a) * 62, y = Math.sin(a) * 62 - 3; i ? q.quadraticCurveTo(Math.cos(a - 0.2) * 82, Math.sin(a - 0.2) * 82 - 3, x, y) : q.moveTo(x, y); } q.closePath(); }, "#fff", null, 4.5);
  drawBall(c, s.skin, 0, 0, 54, 0.5);
  form(c, q => { q.arc(0, -2, 57, Math.PI * 0.98, Math.PI * 2.02); q.quadraticCurveTo(34, -36, 0, -36); q.quadraticCurveTo(-34, -36, -57, 0); q.closePath(); }, col, () => { fleck(c, -14, -54, 34, 10, BLAUH, -0.2); }, 4.5);
  form(c, q => { q.moveTo(0, -56); q.quadraticCurveTo(-30, -84, -32, -58); q.quadraticCurveTo(-26, -44, 0, -56); q.quadraticCurveTo(30, -84, 32, -58); q.quadraticCurveTo(26, -44, 0, -56); }, VAN, null, 4);
  if (arme > 0.02) for (const [x0, y0, x1, y1] of [[-42, 24, -92, 6], [-20, 40, -74, 44]]) { const w = Math.sin(t * 22 + x0) * 7 * arme, x = mix(x0, x1, arme), y = mix(y0, y1, arme) + w; rohr(c, q => { q.moveTo(x0, y0); q.lineTo(x, y); }, 13, col); shape(c, ell(x, y, 12), "#fff", INK, 4); }
  fleck(c, 0, 8, 41, 30, '#fff');
  kuller(c, -17, -6, 14, bx, by); kuller(c, 17, -6, 14, bx, by); fleck(c, -36, 14, 8, 6, "rgba(255,120,140,.7)"); fleck(c, 36, 14, 8, 6, "rgba(255,120,140,.7)");
  if (schnull) schnuller(c, 0, 25, "#ff6f91"); else form(c, q => { q.moveTo(-17, 15); q.quadraticCurveTo(0, 20, 17, 15); q.quadraticCurveTo(16, 38, 0, 39); q.quadraticCurveTo(-16, 38, -17, 15); q.closePath(); }, "#8a1c33", () => fleck(c, 0, 38, 11, 8, "#ff7f93"), 4); c.restore();
}
/** Geknotetes Tuch: 0,0 = Knoten, hängt nach unten */
function tuch(c, r, strampel, muster) {
  const f = Math.sin(strampel) * 0.09, g = Math.cos(strampel * 0.7) * 0.07;
  for (const d of [-1, 1]) form(c, q => { q.moveTo(0, 2); q.quadraticCurveTo(d * r * 0.3, -r * 0.62, d * r * 0.64, -r * 0.4); q.quadraticCurveTo(d * r * 0.5, -r * 0.04, 0, 8); q.closePath(); }, muster, null);
  form(c, q => { q.moveTo(-10, 4); q.bezierCurveTo(-r * (0.9 + f), r * 0.5, -r * (1.12 + f), r * 1.9, 0, r * (1.96 + g)); q.bezierCurveTo(r * (1.12 - f), r * 1.9, r * (0.9 - f), r * 0.5, 10, 4); q.closePath(); }, muster, () => { fleck(c, 0, r * 1.95, r, r * 0.4, BLAUD); c.fillStyle = "#fff"; for (const [x, y] of [[-0.5, 1], [0.1, 0.75], [0.52, 1.15], [-0.12, 1.3], [-0.55, 1.55], [0.32, 1.62], [-0.2, 0.45]]) { c.beginPath(); c.arc(x * r, y * r, r * 0.09, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(-r * 0.3, r * 0.3, -r * 0.5, r * 0.6); c.moveTo(4, 8); c.quadraticCurveTo(r * 0.2, r * 0.3, r * 0.36, r * 0.5); strich(c, 4, BLAUD); }, L + 1);
  shape(c, ell(0, 4, r * 0.17, r * 0.15), BLAU, INK, L);
}

// ---------- Kinderwagen: 0,0 = Boden, Griff rechts ----------
function rad(c, x, r, rot) { shape(c, ell(x, -r, r), "rgba(255,255,255,.16)", INK, 19); c.beginPath(); c.arc(x, -r, r, 0, TAU); strich(c, 9, "#fff"); c.beginPath(); for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; c.moveTo(x, -r); c.lineTo(x + Math.cos(a) * (r - 6), -r + Math.sin(a) * (r - 6)); } strich(c, 9, INK); strich(c, 4, GOLD); shape(c, ell(x, -r, 11), GOLD, INK, 4); }
function wagenHinten(c, dach) {
  // Verdeck
  at(c, 40, -188, 0, 1, () => {
    const a1 = mix(0.2, -1.95, dach); if (dach > 0.02) { form(c, q => { q.moveTo(-6, 4); q.arc(0, 0, 148, a1, 0.12); q.closePath(); }, BLAU, () => { fleck(c, 0, 0, 98, 98, BLAUD); for (let i = 0; i < 5; i++) { const a = mix(0.1, a1, i / 4); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 150, Math.sin(a) * 150); strich(c, 6, BLAUD); } c.beginPath(); c.arc(0, 0, 136, a1, 0.1); strich(c, 9, BLAUH); }, L + 1); }
  });
}
function wagenVorn(c, rot) {
  rohr(c, q => { q.moveTo(120, -112); q.quadraticCurveTo(190, -112, 226, -150); }, 12, "#fff"); rohr(c, q => { q.moveTo(202, -156); q.lineTo(300, -156); }, 19, ROT);
  rohr(c, q => { q.moveTo(-92, -52); q.quadraticCurveTo(-70, -96, 0, -92); q.quadraticCurveTo(70, -96, 92, -52); }, 9, GOLD);
  rad(c, -98, 54, rot); rad(c, 98, 54, rot + 0.3);
  const korb = q => { q.moveTo(-168, -204); q.lineTo(176, -196); q.quadraticCurveTo(176, -84, 60, -82); q.lineTo(-52, -82); q.quadraticCurveTo(-150, -92, -168, -204); q.closePath(); };
  form(c, korb, BLAU, () => { fleck(c, 0, -76, 180, 32, BLAUD); c.beginPath(); for (let i = -4; i < 6; i++) { c.moveTo(i * 44 - 40, -210); c.lineTo(i * 44 + 50, -76); c.moveTo(i * 44 + 40, -210); c.lineTo(i * 44 - 50, -76); } strich(c, 3.5, "rgba(255,255,255,.5)"); }, L + 1.5);
  // Rüschenkante
  form(c, q => { q.moveTo(-180, -216); q.lineTo(186, -210); for (let i = 0; i < 9; i++) { const x = 186 - i * 40.7; q.quadraticCurveTo(x - 20, -156, x - 40.7, -192 - i * 0.7); } q.closePath(); }, VAN, () => { c.fillStyle = "#fff"; c.fillRect(-190, -218, 400, 9); }, L);
  form(c, q => { q.moveTo(-126, -160); q.quadraticCurveTo(-164, -196, -170, -160); q.quadraticCurveTo(-164, -130, -126, -156); q.quadraticCurveTo(-90, -192, -82, -160); q.quadraticCurveTo(-90, -128, -126, -160); }, ROT, null, 4); shape(c, ell(-126, -159, 9), ROTH, INK, 4);
}
function rassel(c, t) { at(c, 0, 0, Math.sin(t * 34) * 0.32, 1, () => { rohr(c, q => { q.moveTo(0, 6); q.lineTo(0, -34); }, 9, GOLD); form(c, ell(0, -62, 30), "#ff7fa3", () => { c.fillStyle = "#fff"; c.fillRect(-40, -69, 80, 13); fleck(c, -10, -80, 10, 6, "#ffd0dd"); }); c.beginPath(); for (const d of [-1, 1]) { c.arc(0, -62, 46, d > 0 ? -0.5 : Math.PI - 0.4, d > 0 ? 0.4 : Math.PI + 0.5); c.moveTo(-46, -62); } }); c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 46, -86); c.quadraticCurveTo(d * 56, -66, d * 46, -46); } strich(c, 10, INK); strich(c, 4.5, "#fff"); }
function flasche(c) { form(c, q => { q.moveTo(-6, -46); q.quadraticCurveTo(0, -58, 6, -46); q.lineTo(12, -36); q.lineTo(-12, -36); q.closePath(); }, "#ffb48a", null, 4); form(c, box(-17, -38, 34, 13, 4), BLAUD, null, 4); form(c, box(-20, -26, 40, 64, 11), "#eefaff", () => { c.fillStyle = "#fffdf2"; c.fillRect(-30, -6, 60, 50); c.fillStyle = VAND; for (const y of [0, 12, 24]) c.fillRect(4, y, 14, 4); }, 4.5); }
/** Müde Augen: Lider in Hautfarbe halb zu, darunter helle Augenringe (Augen wie in drawHead bei dir -1) */
function muedesGesicht(c, id, r, k) {
  const haut = charById(id).skin, fx = -r * 0.14, ey = -r * 0.02, es = r * 0.22;
  for (const d of [-1, 1]) { const x = fx + d * r * 0.27;
    at(c, x, ey + es * 1.28, 0, 1, () => { const f = q => { q.moveTo(-es * 0.98, -es * 0.42); q.quadraticCurveTo(0, es * 0.62, es * 0.98, -es * 0.42); q.quadraticCurveTo(es * 0.92, es * 1.05, 0, es * 1.08); q.quadraticCurveTo(-es * 0.92, es * 1.05, -es * 0.98, -es * 0.42); q.closePath(); }; c.save(); c.globalAlpha *= k; shape(c, f, "#dcc2f5", "rgba(62,24,92,.8)", 3); c.restore(); });
    inside(c, ell(x, ey, es * 0.95, es * 1.14), () => { c.fillStyle = K.shade(haut, -0.12); c.fillRect(x - es * 1.2, ey - es * 1.4, es * 2.4, es * (0.2 + 1.35 * k)); });
    c.beginPath(); c.ellipse(x, ey, es * 0.86, es * 1.04, 0, 0, TAU); strich(c, 4, INK); c.beginPath(); c.moveTo(x - es * 0.84, ey + es * (0.15 * k - 0.1)); c.lineTo(x + es * 0.84, ey + es * (0.15 * k - 0.1)); strich(c, 5.5, INK);
  }
}

export default {
  name: "Storch bringt Baby", satz: "Der Storch bringt dem Ball ein Baby. Den Kinderwagen schiebt der Gegner.",
  momente: [0.34, 0.7, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 400, ball: true, react: { opp: "babyWeg", me: "babyWeg" }, reaktionen: { babyWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) {
      // Ränge und Anzeigetafel werden dunkel, ein warmer Lichtkegel fällt auf Wagen und Baby
      const k = smooth((s.t - 0.86) / 0.16) * aus(s, 0.2); if (k < 0.02) return;
      c.save(); c.fillStyle = lin(c, -270, 470, [[0, `rgba(10,12,44,${0.62 * k})`], [0.74, `rgba(10,12,44,${0.74 * k})`], [1, "rgba(10,12,44,0)"]]); c.fillRect(-300, -400, W + 600, 870);
      const g = c.createRadialGradient(K.M, 48, 60, K.M, 48, 210); g.addColorStop(0, `rgba(12,14,48,${0.8 * k})`); g.addColorStop(0.75, `rgba(12,14,48,${0.66 * k})`); g.addColorStop(1, "rgba(12,14,48,0)"); c.fillStyle = g; c.fillRect(K.M - 220, -180, 440, 450); c.restore();
      feld(c, s, () => { c.globalCompositeOperation = "lighter"; const f = (o, u, a) => { c.beginPath(); c.moveTo(BX + 10 - o, -760); c.lineTo(BX + 10 + o, -760); c.lineTo(BX + 60 + u, 6); c.quadraticCurveTo(BX + 60, 40, BX + 60 - u, 6); c.closePath(); c.fillStyle = lin(c, -760, 20, [[0, `rgba(255,190,80,${a * 0.6 * k})`], [0.7, `rgba(255,196,90,${a * k})`], [1, `rgba(255,206,110,${a * 0.75 * k})`]]); c.fill(); }; f(46, 330, 0.17); f(26, 250, 0.2); glow(c, BX, -250, 250, "255,226,150", 0.4 * k); });
    },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), O = ort(s, 1 - s.i);
      K.einmal(s, "land", 0.27, () => { a.shake(8); K.staub(s, a, 190, 90, 10); });
      const an = eo((t - 0.0) / 0.3), fl = 1 - smooth((t - 0.27) / 0.14), knoten = smooth((t - 0.56) / 0.08), beug = smooth((t - 0.86) / 0.16), da2 = eo((t - 0.96) / 0.17);
      const SPUCK = 0.99, gro = mix(0.76, 1, smooth((t - 0.84) / 0.15));
      feld(c, s, () => {
        c.globalAlpha *= aus(s, 0.2); c.translate(90 * (1 - gro) * 2, 0); c.scale(gro, gro);
        // Zweiter Storch mit der großen Lieferung
        if (da2 > 0) at(c, mix(1620, 1232, da2), mix(-660, -500, da2) + Math.sin(t * 13) * 5, 0, 1, () => {
          c.scale(-1, 1);
          // Hals kommt von oben außerhalb des Bildes
          const h = q => { q.moveTo(-28, 14); q.bezierCurveTo(-60, -70, -150, -96, -330, -120); q.lineTo(-330, -222); q.bezierCurveTo(-140, -196, 20, -140, 30, -8); q.closePath(); };
          form(c, h, WEISS, () => { c.beginPath(); c.moveTo(-28, 20); c.bezierCurveTo(-60, -62, -150, -88, -330, -112); strich(c, 22, WEISSD); }, L + 1);
          at(c, 0, 0, 0.16, 1, () => { at(c, 158, 4, -0.16, 0.86, () => {
            // drei Köpfchen schauen aus dem dunklen Innenraum, Tuch davor
            const innen = q => { q.moveTo(0, 0); q.bezierCurveTo(-60, 4, -152, 40, -136, 132); q.quadraticCurveTo(0, 210, 136, 132); q.bezierCurveTo(152, 40, 60, 4, 0, 0); q.closePath(); };
            form(c, innen, "#16306e", () => fleck(c, 0, 20, 90, 34, "#0e2050"), L + 1);
            inside(c, q => q.rect(-160, 0, 320, 230), () => { for (const [x, y, w, bx, col] of [[-76, 100, -0.16, 0.8, "#ffd257"], [76, 100, 0.16, -0.2, "#7fe0b0"], [0, 106, 0, 0.5, "#ff9fbc"]]) at(c, x, y + Math.sin(t * 16 + x) * 4, w, 1, () => baby(c, s, 45, 0, t, bx, 0.35, col)); });
            const T = q => { q.moveTo(-138, 126); q.quadraticCurveTo(-70, 158, 0, 152); q.quadraticCurveTo(70, 158, 138, 126); q.bezierCurveTo(162, 244, 70, 288, 0, 288); q.bezierCurveTo(-70, 288, -162, 244, -138, 126); q.closePath(); };
            rohr(c, q => { q.moveTo(0, 2); q.bezierCurveTo(-60, 6, -154, 40, -138, 130); q.moveTo(0, 2); q.bezierCurveTo(60, 6, 154, 40, 138, 130); }, 15, BLAU);
            form(c, T, BLAU, () => { fleck(c, 0, 292, 140, 46, BLAUD); c.fillStyle = "#fff"; for (const [x, y] of [[-100, 172], [-42, 192], [26, 182], [92, 186], [-70, 236], [2, 236], [66, 240]]) { c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); } }, L + 1);
            for (const d of [-1, 1]) form(c, q => { q.moveTo(0, 2); q.quadraticCurveTo(d * 20, -44, d * 44, -26); q.quadraticCurveTo(d * 34, 0, 0, 8); q.closePath(); }, BLAU, null, 4.5); shape(c, ell(0, 3, 14, 12), BLAU, INK, L);
          }); kopf(c, 0, 0.8, 0); });
        });

        // Storch
        const X = mix(-520, SX, an), Y = mix(-230, 0, smooth(an * an));
        K.schatten(c, X + 20, 130 * (0.6 + 0.4 * an), 0.28, 4);
        const wegl = clamp((t - 0.6) / 0.38, 0, 1), KX = mix(150, 338, beug), KY = mix(-440, -456, beug) - (1 - beug) * knoten * 6;
        at(c, X, Y, -0.12 * (1 - an) , 1, () => storch(c, { kx: KX, ky: KY, kr: mix(0.02 + 0.06 * Math.sin(t * 20) * (1 - knoten), 0.66, beug), fl, schlag: Math.sin(t * 34) * 0.5, bein: 1 - smooth((t - 0.16) / 0.14), stolz: beug, blick: 0.9, bogen: beug, auf: knoten * (1 - smooth((t - 0.8) / 0.08)),
          halt: () => { if (knoten < 1) at(c, 166, 6, -0.02 + Math.sin(t * 17) * 0.1, 1 - knoten * 0.12, () => { tuch(c, 74, t * 34, BLAU); if (t > 0.18) { c.beginPath(); for (const d of [-1, 1]) for (const i of [0, 1]) { const x = d * (92 + i * 14); c.moveTo(x, 66 + i * 4); c.quadraticCurveTo(x + d * 10, 90, x, 114 - i * 4); } strich(c, 11, INK); strich(c, 5, "#fff"); } }); } }));

        // Kinderwagen rollt an
        const wx = mix(1500, PX, eo((t - 0.42) / 0.36)), stoss = Math.sin(clamp((t - 0.86) / 0.14, 0, 1) * Math.PI) * 9, wieg = beug * Math.sin((t - 1) * 9) * 0.02;
        const dach = back((t - 0.8) / 0.16), fall = clamp((t - 0.6) / 0.26, 0, 1);
        if (t > 0.4) at(c, wx, stoss, wieg, 1, () => { K.schatten(c, 0, 190, 0.3, 4); wagenHinten(c, dach); shape(c, q => { q.moveTo(-164, -206); q.lineTo(172, -200); q.lineTo(120, -150); q.lineTo(-120, -150); q.closePath(); }, "#2d6aa8", INK, L); form(c, ell(-6, -200, 92, 34, 0.05), "#fff", () => fleck(c, 0, -176, 90, 20, WEISSD)); });
        // Baby fällt, dann sitzt es im Wagen
        const y0 = -300, x0 = 392, sitz = [BX - 8, -252 + stoss + Math.sin(t * 15) * 3 * beug];
        if (t > 0.58) { const u = fall, x = mix(x0, sitz[0], u), y = mix(y0, sitz[1], u) - Math.sin(u * Math.PI) * 74 - Math.abs(Math.sin(clamp((t - 0.86) / 0.13, 0, 1) * Math.PI)) * 26; at(c, x, y, (1 - u) * -0.7 - 0.08 * beug, 1, () => baby(c, s, mix(48, 59, beug), Math.max(0.55 * (1 - u) + 0.1, beug), t, -0.8, 0.4, BLAU, t < SPUCK)); }
        if (t > 0.4) at(c, wx, stoss, wieg, 1, () => wagenVorn(c, wx / 54));
        // Decke mit umgeschlagener Kante liegt über dem Bauch des Babys
        // Milchflasche steckt im Halter am Wagen
        { const f = back((t - 0.9) / 0.12); if (f > 0.02) at(c, PX + 158, -168 + stoss, 0.1, f, () => { at(c, 0, -34, 0, 1.25, () => flasche(c)); form(c, box(-32, -20, 64, 46, 9), GOLD, () => { c.fillStyle = GOLDD; c.fillRect(-40, 12, 90, 20); c.fillStyle = "#fff0a8"; c.fillRect(-40, -20, 90, 8); }, 4.5); }); }
        // Gegner schiebt, beide Hände am Griff, todmüde
        const ox = mix(O, PX + 402, smooth((t - 0.14) / 0.3)), schieb = smooth((t - 0.84) / 0.12), muede = smooth((t - 0.94) / 0.08);
        const schritt = Math.sin(t * 20) * schieb, tc = team(1 - s.i), GRIFF = [[PX + 226, -156 + stoss], [PX + 274, -156 + stoss]], R = 80;
        K.schatten(c, ox, 66, 0.32, 4);
        const nick = Math.sin(t * 9) * 0.05 * muede, neig = -0.1 * schieb + nick;
        at(c, ox, -Math.abs(schritt) * 4, neig, 1, () => {
          drawHead(c, s.gegner, 0, -86, R, { dir: -1, mood: "", look: muede > 0.3 ? Math.PI * 0.72 : Math.PI + 0.5, t });
          at(c, 0, -86, 0, 1, () => { if (muede > 0.05) muedesGesicht(c, s.gegner, R, muede); });
          // Schnuller des Babys landet hier
          if (t > SPUCK + 0.17) { const g = 1 + 0.3 * (1 - eo((t - SPUCK - 0.17) / 0.12)); at(c, -R * 0.14, -86 + R * 0.46, 0, 1.3 * g, () => schnuller(c, 0, 0, "#ff6f91")); }
          drawWornShoe(c, undefined, 2, -3, 25, -1, tc, 0.12 * schritt, 0);
        });
        if (schieb > 0.02) for (const [i, x0, y0] of [[0, ox - 68, -52], [1, ox - 76, -92]]) { const [gx, gy] = GRIFF[i], x = mix(x0, gx, schieb), y = mix(y0, gy, schieb); rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo(mix(x0, x, 0.55), Math.max(y0, y) + (i ? 6 : 30), x, y + 8); }, 15, tc); hand(c, x, y, 19); c.beginPath(); for (const d of [-6, 4]) { c.moveTo(x + d, y + 3); c.lineTo(x + d - 1, y + 14); } strich(c, 3.2, INK); }
        // Schnuller fliegt im hohen Bogen, Pünktchenbahn bleibt kurz stehen
        if (t > SPUCK) { const A = [BX - 8, -230], B = [ox - 10, -46], H = 230, pt = u => [mix(A[0], B[0], u), mix(A[1], B[1], u) - Math.sin(u * Math.PI) * H], u = clamp((t - SPUCK) / 0.17, 0, 1), weg = 1 - smooth((t - 1.3) / 0.1);
          for (let i = 2; i < 13; i++) { const v = i / 16; if (v < u) { const [x, y] = pt(v); shape(c, ell(x, y, 6.5 * weg + 0.01), "#ffd3df", INK, 3.5 * weg + 0.01); } }
          if (u < 1) { const [x, y] = pt(u); at(c, x, y, u * 9, 1.6, () => schnuller(c, 0, 0, "#ff6f91")); } }
        // Tuch segelt zu Boden
        if (t > 0.6 && t < 1.0) { const u = clamp((t - 0.6) / 0.4, 0, 1), x = mix(400, 480, u), y = mix(-404, -150, u * u) - Math.sin(u * Math.PI) * 90, w = Math.sin(t * 20); c.save(); c.globalAlpha *= 1 - smooth((u - 0.7) / 0.3); at(c, x, y, -0.5 + w * 0.3, 1.2, () => form(c, q => { q.moveTo(-40, -20); q.quadraticCurveTo(-6, -44, 34, -22); q.lineTo(40, 26 - w * 12); q.quadraticCurveTo(0, 4, -34, 30 + w * 12); q.closePath(); }, BLAU, () => { c.fillStyle = "#fff"; for (const [a2, b2] of [[-22, -12], [4, -18], [22, -2], [-10, 8], [30, 16]]) { c.beginPath(); c.arc(a2, b2, 6, 0, TAU); c.fill(); } })); c.restore(); }

        // Schütze mit Rassel, daneben der stolze große Ball
        const sx = mix(S / gro, 224, smooth((t - 0.1) / 0.28)), ju = Math.sin(clamp((t - 0.1) / 0.28, 0, 1) * Math.PI) * 130 + Math.sin(clamp((t - 0.62) / 0.24, 0, 1) * Math.PI) * 44;
        const rollt = eo((t - 0.03) / 0.42), bx = mix(-50, 388, rollt), hup = Math.abs(Math.sin(t * 17)) * 34 * smooth((t - 0.44) / 0.05) * (1 - smooth((t - 0.86) / 0.1));
        K.schatten(c, sx, 60, 0.32, 5); K.schatten(c, bx, 60, 0.32, 5);
        at(c, sx, -ju, -0.05, 1, () => { const f = smooth((t - 0.86) / 0.1); drawHead(c, s.ch, 0, -66, 62, { dir: 1, mood: "happy", look: -0.4, t }); drawWornShoe(c, undefined, 10, -9, 25, 1, s.col, 0, 0); if (f > 0) { rohr(c, q => { q.moveTo(46, -56); q.quadraticCurveTo(84, -84, 78, -146); }, 14, s.col); at(c, 78, -152, 0.14, f * 1.15, () => rassel(c, t)); hand(c, 78, -148, 18); } });
        at(c, bx, -60 - hup, 0, 1.2, () => {
          drawBall(c, s.skin, 0, 0, 50, rollt < 1 ? t * 7 : 0.2);
          const g = smooth((t - 0.42) / 0.1); if (g > 0.02) at(c, 0, 0, 0, g, () => { fleck(c, 2, 3, 41, 30, '#fff'); kuller(c, -15, -8, 14, 0.7, -0.9); kuller(c, 19, -8, 14, 0.7, -0.9); c.beginPath(); c.arc(3, 14, 13, 0.15 * Math.PI, 0.85 * Math.PI); strich(c, 5.5, INK); fleck(c, -33, 12, 8, 6, "rgba(255,120,140,.75)"); fleck(c, 38, 12, 8, 6, "rgba(255,120,140,.75)");
            if (beug > 0.5) shape(c, q => { q.moveTo(-22, 6); q.quadraticCurveTo(-12, 22, -22, 24); q.quadraticCurveTo(-32, 22, -22, 6); }, "#8fe0ff", INK, 3.5); });
          const sl = back((t - 0.9) / 0.14); if (sl > 0.02) at(c, -4, -50, -0.08, sl, () => { for (const d of [-1, 1]) form(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(d * 22, -40, d * 46, -22); q.quadraticCurveTo(d * 52, 10, 0, 4); q.closePath(); }, ROT, () => fleck(c, d * 26, -18, 16, 6, ROTH)); shape(c, ell(0, 0, 11, 10), ROTH, INK, 4.5); });
        });
      });
    },
  },
};
