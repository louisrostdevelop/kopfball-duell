// Der Hase zaubert: Zylinder klappt auf und schluckt den Schützen, der Hase zieht ihn am Schopf wieder heraus.
import * as K from "../kit.js";
import { CHARS } from "/js/content/config.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rng, rohr, schatten, shade, shape, smooth, star, strich } = K;
const L = 5, TAFEL = 8, HUT = "#25213f", HUTL = "#4b4478", HUTD = "#15122a", VIO = "#9a4dff", VIOD = "#6322cf", VIOL = "#c79bff", FRACK = "#3b2d78", FRACKL = "#6a55bd", FRACKD = "#251a52", AERMEL = "#7a5ce0", AERMELL = "#b9a4ff", AERMELD = "#4f38a8", FELL = "#ffffff", FELLD = "#c9cff0", ROSA = "#ffa3c4", ROT = "#ff3d5e";
/** Form mit Schatten- und Lichtflächen, die nicht über die Kontur laufen */
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x - dir * r * 0.18, y - r * 0.16, r * 0.4, dir, col, rot, 0);

/** Ball mit weißem Rand wie an den Köpfen */
const ballR = (c, s, x, y, r, rot) => { shape(c, ell(x, y, r + 9), "#fff", null); shape(c, ell(x, y, r + 2.5), INK, null); drawBall(c, s.skin, x, y, r, rot, 1, null, { t: 0 }); inside(c, ell(x, y, r - 2), () => glow(c, x - r * 0.25, y - r * 0.25, r * 1.5, "255,255,255", 0.55)); shape(c, ell(x, y, r + 1), null, INK, 5); };
/** Saal verdunkeln: Ränge und Anzeigetafel treten hinter die Pointe zurück */
const saal = (c, k) => { if (k < 0.02) return; c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, K.FT - 60, K.FT + 60, [[0, "rgba(12,12,48,.5)"], [1, "rgba(12,12,48,0)"]]); c.fillRect(-900, -1200, W + 1800, 1200 + K.FT + 60); shape(c, box(K.M - 175, TAFEL - 26, 350, 200, 22), "rgba(12,12,48,.8)", null); c.restore(); };

/** Alle Zeitverläufe an einer Stelle */
function lauf(s) {
  const t = s.t, zug = back((t - 0.86) / 0.24);
  return { t, zug, auf: back((t - 0.02) / 0.24), such: smooth((t - 0.54) / 0.08) * (1 - smooth((t - 0.86) / 0.08)), da: back((t - 0.24) / 0.24), gr: 1 + 0.27 * back((t - 0.94) / 0.22), vor: 236 * smooth((t - 0.94) / 0.2), weg: aus(s, 0.2), X: ort(s, s.i), G2: ort(s, 1 - s.i) };
}

// ---------- Zylinder (Öffnung oben, Krempe rx 138) ----------
const HH = 172;
function hutInnen(c) { shape(c, ell(0, -HH, 138, 32), HUTL, INK, L + 1); shape(c, ell(0, -HH, 98, 20), "#0b0818", INK, 4); }
function hutVorn(c) {
  const rumpf = q => { q.moveTo(-100, -HH + 6); q.quadraticCurveTo(-84, -90, -104, -12); q.quadraticCurveTo(0, 22, 104, -12); q.quadraticCurveTo(84, -90, 100, -HH + 6); q.quadraticCurveTo(0, -HH + 46, -100, -HH + 6); };
  form(c, rumpf, linX(c, -104, 104, [[0, HUTD], [0.25, HUT], [0.42, HUTL], [0.6, HUT], [1, HUTD]]), () => {
    c.beginPath(); c.moveTo(-120, -146); c.quadraticCurveTo(0, -108, 120, -146); c.lineTo(120, -100); c.quadraticCurveTo(0, -62, -120, -100); c.closePath(); c.fillStyle = linX(c, -104, 104, [[0, VIOD], [0.4, VIOL], [0.62, VIO], [1, VIOD]]); c.fill(); strich(c, 4, INK);
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.moveTo(-58, -78); c.quadraticCurveTo(-54, -40, -62, 4); c.lineTo(-44, 6); c.quadraticCurveTo(-38, -40, -42, -74); c.fill();
  }, L + 1);
  shape(c, star(0, -104, 13, 29), COL.gold, INK, 4); shape(c, star(-3, -108, 5, 11), "#fff8c8", null);
  // vordere Krempe: nur die untere Hälfte des Rings
  shape(c, q => { q.ellipse(0, -HH, 138, 32, 0, 0, Math.PI); q.ellipse(0, -HH, 98, 20, 0, Math.PI, 0, true); q.closePath(); }, linX(c, -138, 138, [[0, HUT], [0.35, "#6e66a6"], [0.7, HUTL], [1, HUT]]), INK, L + 1);
}

// ---------- Hase ----------
function pfote(c, x, y, rot, griff) {
  at(c, x, y, rot, 1, () => {
    if (griff) { form(c, ell(0, 0, 27, 23), FELL, () => fleck(c, 4, 18, 26, 12, FELLD)); for (const k of [-14, 0, 14]) shape(c, ell(k, 12, 8.5, 13), FELL, INK, 4); }
    else { form(c, ell(0, 0, 24, 21), FELL, () => fleck(c, 0, 16, 24, 10, FELLD)); shape(c, ell(-16, -11, 8, 12, -0.7), FELL, INK, 4); }
  });
}
/** Weicher Arm auf einer Bezierkurve: runde Schulter mit Naht, Ärmel läuft zur Hand hin schmaler zu, weiße Manschette, Fell */
function arm(c, S, A, B, E, b0 = 27, b1 = 15) {
  const N = 26, ort = u => { const v = 1 - u; return [0, 1].map(i => v ** 3 * S[i] + 3 * v * v * u * A[i] + 3 * v * u * u * B[i] + u ** 3 * E[i]); };
  const quer = u => { const p = ort(Math.max(0, u - 0.01)), q = ort(Math.min(1, u + 0.01)), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / d, -(q[0] - p[0]) / d]; };
  let l = 0, u1 = 1; for (let u = 1; u > 0.3; u -= 0.02) { const p = ort(u), q = ort(u - 0.02); l += Math.hypot(p[0] - q[0], p[1] - q[1]); if (l > 32) { u1 = u; break; } }
  const breit = u => mix(b0, b1, smooth(u / u1)), rand = (o0, o1, von = 0, bis = u1) => q => { for (let k = 0; k <= N; k++) { const u = mix(von, bis, k / N), [x, y] = ort(u), n = quer(u), b = breit(u) * o0; if (k) q.lineTo(x + n[0] * b, y + n[1] * b); else q.moveTo(x + n[0] * b, y + n[1] * b); } for (let k = N; k >= 0; k--) { const u = mix(von, bis, k / N), [x, y] = ort(u), n = quer(u), b = breit(u) * o1; q.lineTo(x + n[0] * b, y + n[1] * b); } q.closePath(); };
  const m = ort(u1), f = quer(0.6)[1] > 0 ? -1 : 1;
  rohr(c, q => { q.moveTo(m[0], m[1]); q.lineTo(E[0], E[1]); }, b1 * 1.5, FELL);
  const umriss = q => { rand(-1, 1)(q); }; c.beginPath(); umriss(c); c.moveTo(S[0] + b0, S[1]); c.arc(S[0], S[1], b0, 0, TAU); strich(c, 12, INK); c.fillStyle = AERMEL; c.beginPath(); umriss(c); c.fill(); shape(c, ell(S[0], S[1], b0), AERMEL, null);
  c.fillStyle = AERMELD; c.beginPath(); rand(-f, -f * 0.35)(c); c.fill(); c.fillStyle = AERMELL; c.beginPath(); rand(f * 0.82, f * 0.5, 0.04, u1 * 0.96)(c); c.fill();
  const w = Math.atan2(E[1] - m[1], E[0] - m[0]); at(c, m[0], m[1], w, b1 / 15, () => { form(c, box(-9, -21, 19, 42, 6), "#fff", () => { c.fillStyle = FELLD; c.fillRect(-9, 6, 19, 20); }, L); shape(c, ell(1, -7, 4), COL.gold, INK, 2.5); });
}
function ohr(c, x, y, rot, knick) {
  at(c, x, y, rot, 1, () => {
    const p = q => { q.moveTo(-19, 8); q.bezierCurveTo(-36, -60, -28, -112, -2 + knick * 14, -134); q.bezierCurveTo(28 + knick * 10, -110, 32, -56, 19, 8); q.closePath(); };
    form(c, p, FELL, () => { fleck(c, -24, -40, 13, 80, FELLD); shape(c, q => { q.moveTo(-6, 0); q.bezierCurveTo(-16, -50, -10, -92, 2 + knick * 12, -108); q.bezierCurveTo(16, -90, 18, -50, 9, 0); }, ROSA, null); }, L + 1);
  });
}
function haseKoerper(c) {
  for (const f of [-1, 1]) form(c, ell(f * 38 + 6, -12, 43, 17), FELL, () => fleck(c, f * 38 + 6, 2, 44, 9, FELLD));
  for (const f of [-1, 1]) shape(c, q => { q.moveTo(f * 20, -70); q.quadraticCurveTo(f * 100, -60, f * 92, -10); q.quadraticCurveTo(f * 62, -22, f * 24, -30); }, FRACKD, INK, L);
  const leib = q => { q.moveTo(-42, -178); q.bezierCurveTo(-84, -130, -84, -40, -44, -20); q.quadraticCurveTo(0, -8, 44, -20); q.bezierCurveTo(84, -40, 84, -130, 42, -178); q.closePath(); };
  form(c, leib, FRACK, () => {
    c.fillStyle = FRACKL; c.beginPath(); c.moveTo(-80, -180); c.quadraticCurveTo(-60, -100, -66, -20); c.lineTo(-90, -20); c.fill();
    shape(c, q => { q.moveTo(-30, -190); q.quadraticCurveTo(-44, -90, 0, -56); q.quadraticCurveTo(44, -90, 30, -190); }, "#fff", INK, 4);
    shape(c, poly([[-34, -92], [0, -70], [34, -92], [22, -44], [0, -58], [-22, -44]]), VIO, INK, 4);
    for (const f of [-1, 1]) shape(c, poly([[f * 24, -190], [f * 62, -150], [f * 34, -92], [f * 30, -140]]), VIO, INK, 4);
  }, L + 1);
  for (const y of [-122, -100]) shape(c, ell(0, y, 5), COL.gold, INK, 3);
}
function haseKopf(c, mode, wackel) {
  ohr(c, -26, -46, -0.24 + wackel, -0.4); ohr(c, 26, -48, 0.2 + wackel * 0.6, 0.6);
  form(c, q => { q.moveTo(0, -64); q.bezierCurveTo(58, -64, 72, -20, 70, 10); q.bezierCurveTo(68, 48, 34, 58, 0, 58); q.bezierCurveTo(-34, 58, -68, 48, -70, 10); q.bezierCurveTo(-72, -20, -58, -64, 0, -64); }, FELL, () => { fleck(c, 0, 66, 80, 24, FELLD); fleck(c, -72, 10, 16, 60, FELLD); }, L + 1);
  for (const f of [-1, 1]) fleck(c, 6 + f * 47, 20, 14, 9, "rgba(255,110,150,.45)");
  c.beginPath();
  if (mode === "kneif") for (const f of [-1, 1]) { c.moveTo(6 + f * 40, -24); c.lineTo(6 + f * 16, -10); c.lineTo(6 + f * 40, 2); }
  else for (const f of [-1, 1]) { c.moveTo(6 + f * 28 - 15, -4); c.quadraticCurveTo(6 + f * 28, -28, 6 + f * 28 + 15, -4); }
  strich(c, 7, INK);
  if (mode !== "kneif") { c.beginPath(); c.moveTo(-38, -38); c.quadraticCurveTo(-22, -48, -8, -40); c.moveTo(20, -42); c.quadraticCurveTo(36, -54, 52, -40); strich(c, 6, INK); }
  // Schnauze
  if (mode === "kneif") { shape(c, box(-10, 28, 32, 16, 6), "#fff", INK, 4); shape(c, ell(24, 44, 9, 12, -0.4), "#ff6b8f", INK, 4); }
  else { shape(c, q => { q.moveTo(-22, 22); q.quadraticCurveTo(6, 32, 34, 22); q.quadraticCurveTo(30, 54, 6, 54); q.quadraticCurveTo(-18, 54, -22, 22); }, "#8c1f3f", INK, 4); shape(c, box(-5, 26, 22, 14, 3), "#fff", INK, 3); }
  shape(c, ell(-9, 18, 17, 12), FELL, null); shape(c, ell(21, 18, 17, 12), FELL, null);
  c.beginPath(); c.moveTo(-26, 20); c.quadraticCurveTo(-8, 34, 6, 18); c.quadraticCurveTo(20, 34, 38, 20); strich(c, 4, INK);
  shape(c, poly([[-5, 2], [17, 2], [6, 14]]), "#ff6b8f", INK, 4);
  c.beginPath(); for (const f of [-1, 1]) for (const y of [10, 21]) { c.moveTo(6 + f * 42, y); c.lineTo(6 + f * 80, y + (y - 15) * 1.1); } strich(c, 3, INK);
}
const fliege = (c, x, y, k, col = ROT) => at(c, x, y, 0, k, () => { for (const f of [-1, 1]) form(c, q => { q.moveTo(0, 0); q.lineTo(f * 36, -20); q.quadraticCurveTo(f * 42, 0, f * 36, 20); q.closePath(); }, col, () => fleck(c, f * 24, 18, 24, 9, shade(col, -0.3)), 4); shape(c, box(-9, -11, 18, 22, 6), shade(col, 0.2), INK, 4); });

// ---------- Seidentücher: Kette aus verknoteten Tüchern auf einer Wurfbahn ----------
const TUCH = ["#ff3d5e", "#ffb01f", "#ffe14d", "#35d07f", "#35c8ff", "#ff7ac8"];
function tuecher(c, s, k, t) {
  const l = [[70, -168], [70, -350], [180, -400], [196, -262]], b = u => { const v = 1 - u; return [0, 1].map(i => v ** 3 * l[0][i] + 3 * v * v * u * l[1][i] + 3 * v * u * u * l[2][i] + u ** 3 * l[3][i]); };
  if (k < 0.04) return; const n = 5;
  for (let i = 0; i < n; i++) {
    const p = b(k * i / n), q = b(k * (i + 1) / n), w = Math.atan2(q[1] - p[1], q[0] - p[0]), d = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 + 3, sw = Math.sin(t * 9 + i) * 4, h = Math.min(1, d / 22);
    at(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, w, 1, () => form(c, z => { z.moveTo(-d, 0); z.quadraticCurveTo(-d * 0.3, (-42 + sw) * h, d, 0); z.quadraticCurveTo(d * 0.2, (44 + sw) * h, -d, 0); }, TUCH[i], () => fleck(c, 0, 20 * h, d, 11 * h, shade(TUCH[i], -0.25)), 4));
    if (i) shape(c, ell(p[0], p[1], 8), "#fff", INK, 3.5);
  }
  // am Ende der Kette hängt schon der Schuh des Schützen
  const e = b(k), sc = Math.min(1, k * 1.6); at(c, e[0], e[1], Math.sin(t * 12) * 0.25, sc, () => { shape(c, ell(0, 0, 8), "#fff", INK, 3.5); schuh(c, 0, 44, 74, s.col, 1); });
}

// ---------- Schütze im Zauberumhang ----------
/** Kopf, am Schopf langgezogen: Der gezeichnete Kopf wird in Streifen nach oben gestreckt und in der Faust gebündelt. zug 0..1 */
const PU = 1.36;                       // Griffhöhe (in Radien, unverzerrt)
const hoehe = (u, z) => u < 0.1 ? u : u + z * 0.52 * (Math.min(u, PU) - 0.1) ** 1.5;
let blattK = null;
function kopfAmSchopf(c, s, x, y, r, z, t) {
  const Q = 4, R = 2.1 * r, w = Math.ceil(2 * R * Q); blattK ||= document.createElement("canvas"); if (blattK.width !== w) blattK.width = blattK.height = w;
  const b = blattK.getContext("2d"); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, w, w); b.lineJoin = b.lineCap = "round"; b.setTransform(Q, 0, 0, Q, R * Q, R * Q); drawHead(b, s.ch, 0, 0, r, { dir: 1, mood: "happy", look: -0.6, t });
  const breit = u => u < 0.55 ? 1 : u < PU ? mix(1, 1 - 0.7 * z, smooth((u - 0.55) / (PU - 0.55))) : 1 - 0.7 * z;
  const unten = 0.1; c.save(); c.imageSmoothingQuality = "high"; const teil = (u0, u1) => { const y0 = -hoehe(u1, z) * r, y1 = -hoehe(u0, z) * r, k = breit((u0 + u1) / 2), sy = (R - u1 * r) * Q; c.drawImage(blattK, 0, sy, w, (u1 - u0) * r * Q + 1, x - R * k, y + y0, 2 * R * k, y1 - y0 + 0.35); };
  teil(-2.05, unten); for (let u = unten; u < 2.05; u += 0.009) teil(u, Math.min(2.08, u + 0.009)); c.restore();
}
function zauberer(c, s, y, k, t) {
  const sw = Math.sin(t * 8) * 6 * k;
  form(c, q => { q.moveTo(-46, y + 24); q.bezierCurveTo(-92, y + 80, -84 + sw, -150, -78 + sw, -120); q.lineTo(78 + sw, -120); q.bezierCurveTo(84 + sw, -150, 92, y + 80, 46, y + 24); q.closePath(); }, VIO, () => {
    c.fillStyle = VIOD; c.beginPath(); c.moveTo(-22, y); c.quadraticCurveTo(-46, y + 100, -34, -100); c.lineTo(34, -100); c.quadraticCurveTo(46, y + 100, 22, y); c.fill();
    for (const [x, d, g] of [[-56, 92, 1], [57, 84, 0.9], [-66, 128, 0.6], [68, 122, 0.7]]) shape(c, star(x, y + d, 4 * g, 11 * g), COL.gold, null);
  }, L);
  for (const f of [-1, 1]) form(c, q => { q.moveTo(f * 14, y + 62); q.quadraticCurveTo(f * 66, y + 50, f * 82, y - 14); q.quadraticCurveTo(f * 58, y + 18, f * 40, y + 20); }, VIOD, () => fleck(c, f * 74, y + 8, 10, 30, VIOL));
  kopfAmSchopf(c, s, 0, y, 56, k, t);
  fliege(c, 0, y + 64, 0.8, "#fff");
}

// ---------- Gegner als Assistent im Glitzerumhang ----------
function taube(c, x, y, k, dir, fl) {
  at(c, x, y, 0, dir * k, () => {
    const fluegel = (rot, dk) => at(c, -6, 2, rot, 1, () => form(c, q => { q.moveTo(-12, 8); q.quadraticCurveTo(-30, -26, -22, -66); q.quadraticCurveTo(-10, -62, -8, -50); q.quadraticCurveTo(4, -60, 6, -44); q.quadraticCurveTo(18, -50, 18, -32); q.quadraticCurveTo(24, -8, 12, 10); q.closePath(); }, dk ? FELLD : "#fff", () => { if (!dk) { c.beginPath(); c.moveTo(-9, -48); c.lineTo(-6, -16); c.moveTo(6, -42); c.lineTo(5, -14); strich(c, 3, "#9aa4d6"); } }, 4));
    fluegel(0.5 + fl * 0.5, true);
    for (const w of [-0.62, 0.12, -0.25]) at(c, -26, 12, w, 1, () => form(c, q => { q.moveTo(6, -7); q.lineTo(-38, -11); q.quadraticCurveTo(-46, 0, -38, 11); q.lineTo(6, 8); q.closePath(); }, w === -0.25 ? "#fff" : FELLD, null, 4));
    form(c, q => { q.moveTo(-32, 12); q.bezierCurveTo(-20, -8, -2, -6, 6, -24); q.bezierCurveTo(12, -46, 44, -42, 42, -18); q.bezierCurveTo(52, 14, 34, 36, 6, 36); q.bezierCurveTo(-16, 36, -30, 28, -32, 12); q.closePath(); }, "#fff", () => { fleck(c, 2, 38, 38, 12, FELLD); fleck(c, 30, 4, 12, 8, "#ffd9e6"); }, 4.5);
    shape(c, poly([[41, -26], [55, -19], [41, -14]]), "#ffb01f", INK, 3); shape(c, ell(30, -25, 4.4, 5.2), INK, null); shape(c, ell(31.5, -27, 1.6), "#fff", null);
    fluegel(-0.45 - fl * 0.5, false);
  }, k);
}
/** Offener Handschuh: Handfläche, drei Finger, Daumen, Manschette */
function handschuh(c, x, y, rot, dreh) {
  at(c, x, y, rot, 1, () => { c.scale(1, dreh);
    for (const w of [-0.5, 0, 0.5]) rohr(c, q => { q.moveTo(4, 0); q.lineTo(4 + Math.cos(w) * 23, Math.sin(w) * 25); }, 8, "#fff"); form(c, ell(0, 0, 17, 16), "#fff", null);
    rohr(c, q => { q.moveTo(-2, -10); q.lineTo(4, -23); }, 8, "#fff"); shape(c, ell(0, 0, 13, 12), "#fff", null); shape(c, box(-23, -13, 11, 26, 5), COL.gold, INK, 3.5); });
}
function assistent(c, s, x, p) {
  const t = p.t, um = back((t - 0.5) / 0.2), ta = back((t - 0.98) / 0.18), r = 54, y = -54 - 58 * um, hops = Math.sin(clamp((t - 0.4) / 0.24, 0, 1) * Math.PI) * 46, col = team(1 - s.i), T = "#19c3c9";
  schatten(c, x, 84 - hops * 0.4, 0.4, 3);
  at(c, x, -hops, 0, 1, () => {
    if (um > 0.05) at(c, 0, y + 30, 0, um, () => { // Umhang weht hinter dem Kopf nach hinten weg
      const a = Math.sin(t * 11) * 7, b = Math.cos(t * 11) * 7, tuch = q => { q.moveTo(-40, -22); q.quadraticCurveTo(-74, 8, -70, 52); q.quadraticCurveTo(-44, 66 + a * 0.4, -20, 54); q.quadraticCurveTo(10, 44, 40, 60 + b * 0.5); q.quadraticCurveTo(84, 78 + a, 116, 50 + b); q.quadraticCurveTo(146, 26 + a, 182, 34 + b); q.quadraticCurveTo(158, -6, 170, -44 + a); q.quadraticCurveTo(116, -24 + b, 84, -52); q.quadraticCurveTo(58, -74, 30, -50); q.closePath(); };
      form(c, tuch, linX(c, -70, 180, [[0, T], [0.45, "#0f93a8"], [0.7, "#2fdcd8"], [1, "#7ff5ea"]]), () => {
        c.fillStyle = "rgba(6,80,110,.45)"; for (const [x0, x1, w] of [[20, 78, 16], [30, 128, 13]]) { c.beginPath(); c.moveTo(x0, -10); c.quadraticCurveTo((x0 + x1) / 2, -8 + a, x1, 66); c.lineTo(x1 + w, 66); c.quadraticCurveTo((x0 + x1) / 2 + 26, -16 + a, x0, -10); c.fill(); }
        const z = rng(5); for (let i = 0; i < 24; i++) shape(c, star(z(-60, 165), z(-46, 60), 2, 8, 4), i % 3 ? "#fff" : COL.gold, null);
      }, L);
    });
    drawHead(c, s.gegner, 0, y, r, { dir: -1, mood: ta > 0.3 ? "" : "sad", look: Math.PI + 0.5, t });
    schuh(c, 0, 0, r, col, -1);
    if (um > 0.05) { fliege(c, 0, y + 52, 0.6 * um, COL.gold);
      const fl = smooth((t - 0.84) / 0.18); if (fl > 0.02) taube(c, mix(110, 6, fl), y - 74 - 60 * Math.sin(fl * Math.PI) + Math.sin(t * 9) * 2 - 6, 0.88 * Math.min(1, fl * 2), -1, fl < 1 ? Math.sin(t * 40) : Math.sin(t * 9) * 0.3); }
    // Ta-da: beide Arme präsentieren
    if (ta > 0.05) for (const [f, hx, hy, ex, ey] of [[-1, -122, -150, -104, -72], [1, 122, -158, 112, -76]]) {
      const S = [f * 50, y + 32], E = [mix(S[0], ex, ta), mix(S[1], ey, ta)], H = [mix(S[0], hx, ta), mix(S[1], hy, ta)], q0 = q => { q.moveTo(S[0], S[1]); q.quadraticCurveTo(E[0], E[1], H[0], H[1]); }; rohr(c, q0, 17, "#3fe0dc"); c.save(); c.translate(0, -3); c.beginPath(); q0(c); strich(c, 6, "#b9fff6"); c.restore();
      handschuh(c, H[0], H[1] - 6, f < 0 ? -2.1 : -1.0, f < 0 ? -1 : 1);
    }
  });
}

export default {
  name: "Der Hase zaubert", satz: "Diesmal zieht der Hase den Zauberer aus dem Hut, und zwar an den Haaren.",
  momente: [0.45, 0.74, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 470, ball: true, react: { opp: "hzWeg", me: "hzWeg" }, reaktionen: { hzWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(10); K.staub(s, a, 380, 160, 14, "rgba(199,155,255,.75)"); },
    back(c, s, a) {
      const p = lauf(s), k = back((p.t - 0.92) / 0.2) * p.weg; if (k < 0.02) return;
      saal(c, clamp(k, 0, 1));
      feld(c, s, () => { // ruhige Bühnenstrahlen mit weichem Auslauf
        const g = c.createRadialGradient(0, 0, 60, 0, 0, 470); g.addColorStop(0, "rgba(255,232,160,.6)"); g.addColorStop(0.5, "rgba(220,190,255,.28)"); g.addColorStop(1, "rgba(200,160,255,0)");
        c.save(); c.translate(p.X + p.vor, -400); c.scale(clamp(k, 0, 1), clamp(k, 0, 1)); c.fillStyle = g; for (let i = 0; i < 10; i++) { const w = i / 10 * TAU + p.t * 0.25; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(w) * 480, Math.sin(w) * 480); c.lineTo(Math.cos(w + 0.3) * 480, Math.sin(w + 0.3) * 480); c.fill(); }
        c.restore(); glow(c, p.X + p.vor, -400, 260 * k, "255,236,170", 0.7);
      });
    },
    front(c, s, a) {
      const p = lauf(s), t = p.t, X = p.X, ruck = p.such * Math.sin(t * 34) * 5;
      K.einmal(s, "zieh", 0.92, () => { a.shake(12); for (let i = 0; i < a.n(34); i++) { const q = K.welt(s, X, -190), w = K.rand(-2.7, -0.4); a.P({ type: i % 3 ? "conf" : "star", ...q, vx: Math.cos(w) * K.rand(200, 620), vy: Math.sin(w) * K.rand(300, 760), life: K.rand(0.5, 0.9), size: K.rand(6, 11), col: [VIOL, COL.gold, "#fff", "#ff7ac8"][i % 4], g: 900, vr: K.rand(-9, 9), drag: 1.5 }); } });
      feld(c, s, () => {
        c.translate(X + p.vor, 0); c.scale(p.gr * p.weg, p.gr * p.weg); c.translate(-X, 0);
        schatten(c, X, 150, 0.35, 2);
        // Hase (hinter dem Hut, torseitig)
        const HX = X - 252, da = clamp((t - 0.17) / 0.24, 0, 1), lehn = p.such * 0.2 - 0.06 * p.zug, hs = mix(0.42, 1, da) * (1 + 0.07 * Math.sin(clamp((t - 0.41) / 0.12, 0, 1) * Math.PI)), hy = -Math.sin(da * Math.PI) * 90, hz = fn => { c.save(); c.translate(mix(X - 20, HX, eo(da)), hy); c.rotate((1 - da) * -0.35); c.scale(da < 1 ? hs : 2 - hs, hs); c.translate(-HX, 0); fn(); c.restore(); };
        const hut = () => at(c, X + ruck, 0, 0, 1, () => { at(c, 0, 0, 0, 1 + 0.12 * (1 - p.auf), () => hutVorn(c), Math.max(0.1, p.auf)); });
        const kopf = [HX + 6 + lehn * 150, -226 + p.such * 14];
        const haseKopfAn = () => { at(c, kopf[0], kopf[1], 0, 1, () => haseKopf(c, "stolz", (1 - da) * 0.4)); fliege(c, kopf[0] - 2, kopf[1] + 68, 0.95); };
        if (da > 0) hz(() => {
          at(c, 0, 0, 0, 1, () => {
            schatten(c, HX, 92, 0.3, 2);
            // Arm mit der Zaubermöhre, der Ball kreiselt darauf
            const z = p.zug, hx = mix(HX - 70, HX - 138, z), hhy = mix(-106, -186, z);
            at(c, HX, 0, lehn * 0.5, 1, () => haseKoerper(c));
            arm(c, [HX - 48, -140], [HX - 100, -100], [mix(HX - 108, HX - 146, z), mix(-70, -96, z)], [hx, hhy], 25, 14);
            if (t > 0.86) { // Möhre ganz sichtbar: Spitze oben, Kraut unter der Pfote, der Ball kreiselt darauf
              at(c, hx, hhy, -0.12, 0.4 + 0.6 * z, () => { for (const w of [0.62, -0.62, 0]) at(c, 0, 26, w, 1, () => form(c, q => { q.moveTo(0, -6); q.bezierCurveTo(-20, 14, -14, 40, 0, 54); q.bezierCurveTo(14, 40, 20, 14, 0, -6); }, w ? "#2fae55" : "#5fe07c", null, 4));
                form(c, q => { q.moveTo(-23, -10); q.quadraticCurveTo(-20, -62, 0, -104); q.quadraticCurveTo(20, -62, 23, -10); q.quadraticCurveTo(20, 34, 0, 36); q.quadraticCurveTo(-20, 34, -23, -10); }, "#ff8a1f", () => { fleck(c, 18, -20, 11, 80, "#e0620c"); fleck(c, -10, -46, 4, 24, "#ffc070", 0.15); c.beginPath(); for (const [y, b] of [[-70, 9], [-50, 13], [-32, 15]]) { c.moveTo(-b - 4, y); c.lineTo(-b + 12, y + 4); } strich(c, 3.5, "#b84a00"); }, L); });
              const b = back((t - 0.96) / 0.14); if (b > 0.03) { const bx = hx - 14, by = hhy - 100 - 40 * b; glow(c, bx, by, 150 * b, "14,12,50", 0.95); glow(c, bx, by, 96 * b, "255,240,190", 0.55); ballR(c, s, bx, by, 41 * b, t * 9); if (t < 1.42) { c.beginPath(); c.arc(bx, by, 60, -0.4, 0.35); strich(c, 4.5, "#fff"); c.beginPath(); c.arc(bx, by, 60, Math.PI - 0.4, Math.PI + 0.35); strich(c, 4.5, "#fff"); } }
            }
            pfote(c, hx, hhy, 0.2, true);
            if (da < 1) { arm(c, [HX + 50, -140], [HX + 112, -100], [HX + 128, -150], [HX + 104, -214]); pfote(c, HX + 104, -214, 0.2, true); haseKopfAn(); }
          });
        });
        // Öffnung, Schütze fällt hinein und kommt heraus
        at(c, X + ruck, 0, 0, 1, () => {
          at(c, 0, 0, 0, 1 + 0.12 * (1 - p.auf), () => hutInnen(c), Math.max(0.1, p.auf));
          inside(c, q => { q.rect(-700, -1200, 1400, 1200 - HH * Math.max(0.1, p.auf)); q.ellipse(0, -HH * Math.max(0.1, p.auf), 98, 20, 0, 0, Math.PI); }, () => {
            if (t < 0.58) { const u = clamp((t - 0.03) / 0.2, 0, 1), v = clamp((t - 0.3) / 0.28, 0, 1), y = mix(-70, -292, eo(u)) + 340 * v ** 2; at(c, Math.sin(t * 30) * 3 * v, y, -Math.PI * smooth((t - 0.12) / 0.24) + Math.sin(t * 26) * 0.12 * v, 1, () => { drawHead(c, s.ch, 0, 0, 54, { dir: 1, mood: "", look: 1.4, t }); schuh(c, 0, 62, 60, s.col, 1, v * Math.sin(t * 40) * 0.25); }); }
            const f = clamp((t - 0.08) / 0.54, 0, 1); if (f < 1) drawBall(c, s.skin, mix(-X - 50, 14, eo(f * 1.1)), mix(-120, -130, f) - Math.sin(f * Math.PI) * 250, 27, t * 9);
            if (t > 0.84) zauberer(c, s, mix(-70, -300, p.zug), clamp(p.zug, 0, 1.1), t);
          });
        });
        if (t > 0.58) at(c, X, 0, 0, 1, () => tuecher(c, s, smooth((t - 0.58) / 0.14) * (1 - smooth((t - 0.88) / 0.1)), t));
        { const greif = () => {
          // Greifarm: sucht bis zur Schulter im Hut, dann hoch mit dem Schopf
          const u = p.zug, gy = mix(-70, -300, u) - hoehe(PU, clamp(u, 0, 1.1)) * 56, ziel = t < 0.56 ? [mix(HX + 104, X - 60, p.such), mix(-214, -HH - 8, p.such)] : t < 0.88 ? [X - 40 + ruck * 2, -HH + 14 + ruck] : [X, gy];
          const schulter = [HX + 52 + lehn * 60, -140], grab = t >= 0.88;
          if (!grab) { inside(c, q => { q.rect(-900, -1200, 2600, 1200 - HH); q.ellipse(X + ruck, -HH, 98, 20, 0, 0, Math.PI); }, () => arm(c, schulter, [HX + mix(112, 106, p.such), mix(-100, -226, p.such)], [HX + mix(134, 172, p.such), mix(-150, -262, p.such)], ziel)); if (t < 0.56) pfote(c, ziel[0], ziel[1], 0.3, true); }
          else { arm(c, schulter, [HX + mix(120, 128, u), mix(-220, -150, u)], [HX + mix(170, 116, u), mix(-240, -392, u)], [ziel[0] - 6, ziel[1] + 2], 28, 15);
            // Haarspitzen fächern über der Faust auf
            const haar = CHARS.find(q => q.id === s.ch)?.hair || "#2b1a12", buesch = q => { q.moveTo(-15, 4); for (const [x, y] of [[-34, -34], [-13, -26], [-10, -52], [4, -30], [20, -50], [17, -22], [38, -28], [15, 4]]) q.lineTo(x, y); q.closePath(); };
            at(c, ziel[0], ziel[1] - 8, Math.sin(t * 13) * 0.05, clamp(u, 0, 1.1), () => { c.beginPath(); buesch(c); strich(c, 17, "#fff"); form(c, buesch, haar, () => { c.beginPath(); c.moveTo(-6, -6); c.lineTo(-9, -36); c.moveTo(8, -6); c.lineTo(15, -36); strich(c, 4, shade(haar, 0.25)); }, 5); });
            pfote(c, ziel[0], ziel[1], 0.1, true); }
          at(c, kopf[0], kopf[1], lehn * 0.7 + p.zug * -0.06, 1, () => { haseKopf(c, t > 0.56 && t < 0.92 ? "kneif" : "stolz", p.such * Math.sin(t * 30) * 0.1 - lehn); });
          fliege(c, kopf[0] - 2, kopf[1] + 68, 0.95);
        }; if (da >= 1) hz(greif); }
        hut();
        assistent(c, s, p.G2 + 30 + 34 * smooth((t - 0.4) / 0.24), p);
        // Sternchen rund um den Hut
        [[92, -424], [128, -236]].forEach(([x, y], i) => { const q = Math.sin(((t * 1.5 + i * 0.37) % 1) * Math.PI); if (q > 0.8 && (t > 0.98 || y > -260)) shape(c, star(X + x, y, 6 * q, 23 * q, 4), i % 2 ? COL.gold : "#fff", INK, 3.5); });
      });
    },
  },
};
