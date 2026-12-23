// Falter-Schlüpfer: Eine Raupe frisst den Ball, verpuppt sich und schlüpft als riesiger Fußballfalter.
import * as K from "../kit.js";
const { COL, FT, G, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, lin, mix, poly, rng, rohr, schatten, shape, smooth, star, staub, strich } = K;
const L = 5, LIM = "#a4e034", LIML = "#d6f774", LIMD = "#5fa31f", GOLD = "#ffcb37", GOLDL = "#fff0a0", GOLDD = "#d98c14", PINK = "#ff4f93", AST = "#8a5a34", ASTL = "#c08a52", ASTD = "#5b371d";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x + dir * r * 0.16, y - r * 0.08, r * 0.4, dir, col, rot, 1);
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); schuh(c, 0, 0, r, col, o.dir || 1, o.srot || 0); };
const FRISS = [0.2, 0.28, 0.36, 0.44], KIPP = 0.21, SPINN = 0.48, PLATZ = 0.9;

// ---------- Fußballmuster ----------
const eck5 = (x, y, r, w) => Array.from({ length: 5 }, (_, i) => [x + Math.cos(w + i / 5 * TAU) * r, y + Math.sin(w + i / 5 * TAU) * r]);
/** Schwarzes Fünfeck in der Mitte, fünf weitere ringsum, dazwischen Nähte */
function muster(c, x, y, r, w, col = "#1a2036", naht = INK, lw = 5) {
  const ring = Array.from({ length: 5 }, (_, i) => { const v = w + i / 5 * TAU; return { v, m: [x + Math.cos(v) * r * 2.85, y + Math.sin(v) * r * 2.85] }; });
  c.beginPath(); eck5(x, y, r, w).forEach(([a, b], i) => { const v = ring[i].v; c.moveTo(a, b); c.lineTo(x + Math.cos(v) * r * 1.85, y + Math.sin(v) * r * 1.85); });
  ring.forEach((q, i) => { const n = ring[(i + 1) % 5], a = eck5(...q.m, r, q.v + Math.PI), b = eck5(...n.m, r, n.v + Math.PI); c.moveTo(...a[4]); c.lineTo(...b[1]); }); strich(c, lw, naht);
  for (const [p, m, v] of [[0, [x, y], w], ...ring.map(q => [1, q.m, q.v + Math.PI])]) { shape(c, poly(eck5(...m, r, v)), col, col, lw); }
}

// ---------- Raupe ----------
function socke(c, x, y, rot, k = 1) {
  at(c, x, y, rot, k, () => {
    rohr(c, q => { q.moveTo(0, -20); q.lineTo(0, -4); }, 13, LIMD);
    const p = q => { q.moveTo(-10, -8); q.lineTo(10, -8); q.lineTo(10, 6); q.quadraticCurveTo(28, 6, 27, 17); q.quadraticCurveTo(26, 22, 18, 22); q.lineTo(-4, 22); q.quadraticCurveTo(-12, 21, -11, 10); q.closePath(); };
    form(c, p, "#fff", () => { c.fillStyle = PINK; c.fillRect(-14, -3, 30, 6); c.fillRect(-14, 9, 28, 6); fleck(c, 27, 17, 10, 9, PINK); }, 4);
  });
}
function glied(c, x, y, r, dick = 0) { form(c, ell(x, y, r + dick, r * 1.02 + dick), LIM, () => { fleck(c, x + 4, y + r * 0.95 + dick, r * 1.1 + dick, r * 0.55, LIMD); fleck(c, x - r * 0.1, y - r * 0.68 - dick, r * 0.62, r * 0.17, LIML); }, L + 1); }
/** Gesicht: bleibt in jeder Gestalt gleich. auf: Mund offen, zu: Augen zu */
function raupenkopf(c, r, o) {
  const { t, auf = 0, zu = 0, blick = 0.3, froh = 0, back = 0 } = o;
  if (!o.ohne) fuehler(c, r, t);
  form(c, ell(0, 0, r, r * 0.95), LIM, () => { fleck(c, 6, r * 0.95, r * 1.1, r * 0.42, LIMD); fleck(c, -r * 0.2, -r * 0.72, r * 0.5, r * 0.13, LIML, -0.15); for (const f of [-1, 1]) fleck(c, f * r * 0.66, r * 0.32, r * 0.19, r * 0.13, "rgba(255,90,140,.65)"); }, L + 1);
  for (const f of [-1, 1]) {
    const x = f * r * 0.36, y = -r * 0.16, a = r * 0.31;
    if (zu) { c.beginPath(); c.arc(x, y - a * 0.2, a * 0.75, 0.25, Math.PI - 0.25); strich(c, 6, INK); }
    else { shape(c, ell(x, y, a, a * 1.14), "#fff", INK, 4.5); shape(c, ell(x + a * blick, y + a * (o.hoch || 0.1), a * 0.56, a * 0.62), INK, null); shape(c, ell(x + a * blick + a * 0.2, y - a * 0.16, a * 0.2), "#fff", null); shape(c, ell(x + a * blick - a * 0.15, y + a * 0.32, a * 0.1), "#fff", null); }
  }
  if (auf > 0.05) form(c, ell(o.mx || 0, r * 0.42, r * 0.32, r * 0.3 * auf), "#7a1f3c", () => fleck(c, o.mx || 0, r * 0.42 + r * 0.24 * auf, r * 0.22, r * 0.12, "#ff7d9c"), 4.5);
  else if (froh) form(c, q => { q.moveTo(-r * 0.3, r * 0.3); q.quadraticCurveTo(0, r * 0.42, r * 0.3, r * 0.3); q.quadraticCurveTo(r * 0.22, r * 0.74, 0, r * 0.74); q.quadraticCurveTo(-r * 0.22, r * 0.74, -r * 0.3, r * 0.3); }, "#7a1f3c", () => { fleck(c, 0, r * 0.76, r * 0.22, r * 0.16, "#ff7d9c"); c.fillStyle = "#fff"; c.fillRect(-r * 0.09, r * 0.3, r * 0.18, r * 0.15); }, 4.5);
  else { c.beginPath(); c.arc(0, r * 0.26, r * 0.24, 0.3, Math.PI - 0.3); strich(c, 5, INK); }
}
function fuehler(c, r, t) {
  for (const f of [-1, 1]) { const w = Math.sin(t * 13 + f) * 4, x = f * r * 0.4, X = f * r * 0.75, Y = -r * 1.75; rohr(c, q => { q.moveTo(x, -r * 0.7); q.bezierCurveTo(x + f * r * 0.1, -r * 1.3, X - f * 6 + w, Y - r * 0.35, X + f * r * 0.34 + w, Y - r * 0.05); q.bezierCurveTo(X + f * r * 0.55 + w, Y + r * 0.28, X + f * r * 0.12 + w, Y + r * 0.42, X + f * r * 0.12 + w, Y + r * 0.14); }, 8, GOLD); shape(c, ell(X + f * r * 0.13 + w, Y + r * 0.12, 9), PINK, INK, 4); }
}
/** Beim Falter biegen sich die Fühler weit nach außen, der Reiter hält sie wie einen Lenker */
function lenker(c, t) { for (const f of [-1, 1]) { const w = Math.sin(t * 13 + f) * 4; rohr(c, q => { q.moveTo(f * 34, -50); q.bezierCurveTo(f * 66, -74, f * 96, -74, f * 132, -96 + w); q.bezierCurveTo(f * 172, -120 + w, f * 206, -150 + w, f * 190, -172 + w); q.bezierCurveTo(f * 174, -190 + w, f * 154, -166 + w, f * 172, -156 + w); }, 11, GOLD); shape(c, ell(f * 173, -158 + w, 12), PINK, INK, 4); } }
function angebissen(c, s, x, y, r, n, t) {
  const B = [[0.8, -0.62, 0.42], [0.02, -0.98, 0.4], [0.86, 0.5, 0.42]].slice(0, n), ohne = d => B.forEach(([a, b, g]) => { const w = Math.atan2(b, a); for (const [u, h] of [[0, g], [-0.42, g * 0.62], [0.42, g * 0.62]]) { const q = u ? 0.86 : 1; c.beginPath(); c.rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r); const X = x + Math.cos(w + u) * Math.hypot(a, b) * q * r, Y = y + Math.sin(w + u) * Math.hypot(a, b) * q * r; c.moveTo(X + h * r + d, Y); c.arc(X, Y, h * r + d, 0, TAU); c.clip("evenodd"); } });
  c.save(); ohne(0); shape(c, ell(x, y, r * 1.0), INK, null); c.restore();
  c.save(); ohne(7); drawBall(c, s.skin, x, y, r, 0.35); c.restore(); if (!n) drawBall(c, s.skin, x, y, r, 0.35 + t * 8);
}
function raupe(c, s, t, x0) {
  // x0 = Kopfmitte; der Körper läuft in einem Buckel nach hinten
  const N = 6, voll = FRISS.filter(z => t > z).length, geh = t < 0.2 ? 1 : 0, kau = Math.abs(Math.sin((t - 0.2) * Math.PI / 0.08)), P = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1), h = Math.sin(u * Math.PI) * (46 + 26 * Math.sin(t * 24) * geh); P.push([x0 + 58 + i * 66 * (1 - 0.1 * Math.sin(t * 24) * geh), -66 - h - (1 - u) * 34, 57 - i * 2.4]); }
  schatten(c, x0 + 190, 260, 0.3, 4);
  for (let i = N - 1; i >= 0; i--) {
    const [x, y, r] = P[i], b = clamp((t - FRISS[0]) * 9 - i * 1.0, 0, 1) * voll * 4.2 + 9 * Math.max(0, 1 - Math.abs((t - FRISS[0]) * 14 - i * 1.1)), g = Math.max(0, Math.sin(t * 40 + i * 1.7)) * 12 * geh;
    rohr(c, q => { q.moveTo(x - 6, y + r * 0.7); q.lineTo(x - 8, -30 - g); }, 14, LIMD); socke(c, x - 8, -24 - g, 0, 1);
    c.save(); c.scale(1, 1); glied(c, x, y - b * 0.35, r, b); c.restore();
    rohr(c, q => { q.moveTo(x + 18, y + r * 0.8); q.lineTo(x + 18, -28 - (geh ? 12 - g : 0)); }, 14, LIMD); socke(c, x + 18, -20 - (geh ? 12 - g : 0), 0, 1.08);
  }
  // Kopf beißt nach rechts (Richtung Ball)
  const beiss = t > FRISS[0] - 0.02 && t < FRISS[3] ? kau : 0;
  at(c, x0 - 12 - beiss * 16, -134 + beiss * 6, -0.08 - beiss * 0.08, 1, () => { c.scale(-1, 1); raupenkopf(c, 70, { t, auf: 0.25 + beiss * 0.9, mx: 14, blick: 0.42, zu: t > FRISS[3] }); });
}

// ---------- Ast und Kokon ----------
function ast(c, k) {
  at(c, 850, 0, (1 - k) * 0.9, Math.max(0.01, k), () => { c.scale(1, 0.8);
    const p = q => { q.moveTo(10, 6); q.bezierCurveTo(30, -260, -60, -440, -330, -452); }, z = q => { q.moveTo(-60, -352); q.quadraticCurveTo(-20, -420, 34, -430); };
    for (const [w, col] of [[36, INK], [26, AST]]) { c.beginPath(); p(c); strich(c, w, col); c.beginPath(); z(c); strich(c, w * 0.62, col); }
    c.save(); c.translate(-6, -4); c.beginPath(); p(c); strich(c, 6, ASTL); c.restore();
    for (const [x, y, r, g] of [[-326, -452, -2.7, 1.15], [-215, -440, -1.2, 0.95], [36, -430, -0.5, 1.2], [-20, -392, 0.6, 0.8], [14, -160, 0.2, 1]]) at(c, x, y, r + Math.sin(k * 9 + x) * 0.05, g, () => form(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(26, -34, 74, -6); q.quadraticCurveTo(34, 26, 0, 0); }, "#4fbf4a", () => { fleck(c, 40, 14, 40, 12, "#2f8f3c"); c.beginPath(); c.moveTo(4, 0); c.lineTo(64, -4); strich(c, 3, "#1f6a30"); }, 4.5));
  });
}
const kokonform = q => { q.moveTo(0, -140); q.bezierCurveTo(74, -130, 108, -50, 98, 22); q.bezierCurveTo(90, 92, 42, 132, 0, 142); q.bezierCurveTo(-42, 132, -90, 92, -98, 22); q.bezierCurveTo(-108, -50, -74, -130, 0, -140); };
/** Kokon mit dunkel durchscheinendem Ball: derselbe für Raupe und Gegner */
function kokonleib(c, licht, hell) {
  form(c, kokonform, lin(c, -140, 140, hell ? [[0, "#fffdf0"], [0.5, "#ffeeb0"], [1, "#e6c25c"]] : [[0, "#fffbd0"], [0.45, "#ffe680"], [1, "#cdb42c"]]), () => {
    if (licht) glow(c, 0, 50, 130, "255,255,225", licht);
    c.save(); c.globalAlpha *= hell ? 0.26 : 0.86; muster(c, 0, 62, 35, Math.PI / 2, "#5b3f1c", "#7a5a26", 5); c.restore();
    c.beginPath(); for (let i = 0; i < 6; i++) { const y = -112 + i * 46; c.moveTo(-120, y + 14); c.quadraticCurveTo(0, y + 48, 120, y - 6); } strich(c, 9, "rgba(255,250,205,.62)");
    fleck(c, 86, 20, 26, 120, "rgba(110,90,10,.35)", 0.1); fleck(c, -72, -10, 9, 52, "rgba(255,255,255,.8)", 0.12);
  }, L + 1);
}
function kokon(c, t) {
  const puls = 0.5 + 0.5 * Math.sin((t - SPINN) * 16);
  glow(c, 0, 0, 230, "255,215,90", 0.55 + 0.35 * puls);
  rohr(c, q => { q.moveTo(0, -178); q.lineTo(0, -130); }, 7, "#f4ffd0");
  for (const [x, y, r] of [[-34, 134, 0.3], [30, 136, -0.2]]) at(c, x, y + 16, r + Math.sin(t * 30 + x) * 0.25, 1, () => socke(c, 0, 0, 0, 1.05));
  kokonleib(c, 0.3 + 0.5 * puls);
  // Der Kopf schaut noch heraus
  at(c, 0, -62, Math.sin(t * 26) * 0.05, 0.86, () => { shape(c, ell(0, 4, 76, 71), "#8f9a24", INK, 5); raupenkopf(c, 64, { t, zu: 1 }); });
}

// ---------- Falter ----------
const OBEN = q => { q.moveTo(16, 6); q.bezierCurveTo(60, -120, 200, -262, 338, -238); q.bezierCurveTo(420, -220, 408, -120, 372, -62); q.bezierCurveTo(346, -8, 270, 34, 176, 40); q.bezierCurveTo(110, 44, 50, 36, 16, 6); };
const UNTEN = q => { q.moveTo(14, 10); q.bezierCurveTo(80, 12, 220, 20, 286, 58); q.bezierCurveTo(334, 92, 296, 166, 238, 184); q.bezierCurveTo(214, 192, 206, 178, 196, 196); q.bezierCurveTo(184, 232, 142, 220, 118, 184); q.bezierCurveTo(80, 140, 30, 80, 14, 10); };
function fluegel(c, pfad, mx, my, r, w, oben) {
  c.beginPath(); pfad(c); strich(c, 37, INK); strich(c, 26, GOLD);
  shape(c, pfad, "#fff", null);
  inside(c, pfad, () => {
    muster(c, mx, my, r, w);
    // Wölbung: hell zur Mitte oben, weich dunkler nach unten außen
    const g = c.createRadialGradient(mx - r * 0.9, my - r * 1.5, r * 0.6, mx, my, r * 4.4); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(0.42, "rgba(120,140,200,0)"); g.addColorStop(1, "rgba(50,66,140,.5)"); c.fillStyle = g; c.fillRect(-20, -300, 480, 560);
    glow(c, 0, 10, 130, "255,214,80", 0.8);
    // sauberer Glanzbogen am oberen Rand
    c.beginPath(); if (oben) { c.moveTo(112, -112); c.bezierCurveTo(180, -192, 262, -232, 330, -218); c.bezierCurveTo(366, -208, 380, -180, 378, -150); c.bezierCurveTo(366, -178, 346, -190, 318, -192); c.bezierCurveTo(256, -196, 180, -162, 112, -112); } else { c.moveTo(130, 42); c.bezierCurveTo(200, 46, 262, 56, 284, 88); c.bezierCurveTo(250, 68, 190, 62, 130, 42); } c.fillStyle = "rgba(255,255,255,.72)"; c.fill();
  });
  shape(c, pfad, null, INK, 4.5);
}
function falter(c, s, t, k) {
  // Erst liegen die vier Flügel als runder Ball beisammen, dann ploppen sie auf. Der vordere Flügel ist verkürzt: der Falter legt sich in die Kurve
  const schlag = Math.cos((t - 1.2) * 15), zu = 1 - smooth((k - 0.05) / 0.05), prall = f => back((k - (f > 0 ? 0.05 : 0.07)) / 0.17);
  for (const f of [1, -1]) { const p = prall(f), w = f > 0 ? 0.66 : 1, br = mix(0.06, w * (0.93 + 0.07 * schlag), clamp(p, 0, 1.12)), ho = mix(0.3, f > 0 ? 0.92 : 1.03, clamp(p, 0, 1.08)); if (p > 0.01) at(c, 0, 0, f * (-0.05 * (schlag - 1) + 0.7 * (1 - clamp(p, 0, 1))) - (f > 0 ? 0.06 : 0), f * br, () => { fluegel(c, UNTEN, 176, 104, 33, 0.35); fluegel(c, OBEN, 232, -100, 47, -0.35, true); }, ho); }
  if (zu > 0.02) at(c, 0, 10, k * 6, zu * (1 + 0.25 * eo(k / 0.08)), () => { shape(c, ell(0, 0, 146), GOLD, INK, 7); drawBall(c, s.skin, 0, 0, 132, 0); });
  // Leib: dieselbe Raupe, dieselben Socken
  const sw = Math.sin(t * 11) * 7;
  for (const [i, y, r] of [[3, 176, 26], [2, 136, 34], [1, 90, 42], [0, 42, 48]]) {
    const x = sw * (i / 3); for (const f of [-1, 1]) at(c, x + f * (r - 6), y + 14, f * (-0.5 - 0.18 * Math.sin(t * 20 + i * 1.4 + f)), 1, () => { c.scale(f, 1); socke(c, 3, 22, 0, 0.92); });
    glied(c, x, y, r);
  }
}
/** Zerknitterter Tropfenflügel: noch feucht vom Schlüpfen */
function knitter(c, t, f) {
  const zuck = Math.max(0, Math.sin(t * 15)) * 0.3;
  at(c, f * 84, -14, 0, 1, () => { c.scale(f, 1); c.rotate(-0.3 - zuck);
    for (const [r, k] of [[0.95, 0.72], [0, 1]]) at(c, 0, 0, r, k, () => {
      const p = q => { q.moveTo(-10, 0); q.quadraticCurveTo(26, -34, 52, -40); q.lineTo(62, -30); q.quadraticCurveTo(82, -38, 96, -24); q.lineTo(92, -12); q.quadraticCurveTo(110, 4, 92, 18); q.lineTo(80, 16); q.quadraticCurveTo(66, 32, 48, 22); q.quadraticCurveTo(20, 16, -10, 0); q.closePath(); };
      c.beginPath(); p(c); strich(c, 20, INK); strich(c, 11, GOLD); shape(c, p, "#fff", null); inside(c, p, () => { shape(c, poly(eck5(66, -6, 15, 0.2)), "#1a2036", null); fleck(c, 60, 26, 50, 13, "rgba(80,95,150,.3)"); }); shape(c, p, null, INK, 4);
      c.beginPath(); c.moveTo(8, -4); c.lineTo(30, -14); c.lineTo(42, -8); c.moveTo(12, 3); c.lineTo(34, 8); strich(c, 3.4, "#7d89ad");
    });
  });
}
function huelle(c, s, t, colG, k) {
  // Gegner steckt im zweiten Kokon: Beinchen strampeln schon, nur die Flügel wollen nicht
  const hop = Math.abs(Math.sin(t * 15)) * 9, st = Math.sin((t - 1.2) * 22);
  schatten(c, 0, 84, 0.34, 4);
  at(c, 0, -hop - 178 * k, Math.sin(t * 15) * 0.05, k, () => {
    for (const f of [-1, 1]) knitter(c, t, f);
    for (const f of [-1, 1]) { const x = f * 40 + 4, y = 150 - (f * st > 0 ? 18 * Math.abs(st) : 0) - (f > 0 ? 14 : 0); rohr(c, q => { q.moveTo(f * 30, 96); q.quadraticCurveTo(f * 48, 122, x, y); }, 15, "#fff"); schuh(c, x, y + 14, 62, colG, 1, f > 0 ? -0.28 : 0.08); }
    kokonleib(c, 0, true);
    // Helle Schalenrisse und aufgebrochener Rand ums Gesicht
    for (const z of [[[-58, 118], [-46, 92], [-54, 80], [-40, 62]], [[34, 132], [38, 104], [28, 92], [40, 72]], [[92, 40], [74, 34], [70, 20], [56, 16]]]) { const l = q => z.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); c.beginPath(); l(c); strich(c, 9, "#fffdf2"); strich(c, 3.6, "#a07a2a"); }
    shape(c, q => { for (let i = 0; i < 22; i++) { const w = i / 22 * TAU, r = i % 2 ? 67 : 80; q.lineTo(Math.cos(w) * r, -54 + Math.sin(w) * r * 0.95); } q.closePath(); }, "#fffdf2", INK, L);
    drawHead(c, s.gegner, 0, -58, 57, { dir: 1, mood: "", look: -0.75, t });
  });
}
/** Kleiner Fußballfalter: vier klare Flügel, grüner Leib, Fühler */
function winzig(c, x, y, r, g, t, i) {
  const b = 0.72 + 0.28 * Math.cos((t - 1.2) * 15 + i * 0.9);
  at(c, x, y, r, g, () => {
    for (const f of [1, -1]) at(c, 0, 0, 0, f * b * (f > 0 ? 0.78 : 1), () => { for (const [p, mx, my, q, v] of [[UNTEN, 190, 112, 46, 0.35], [OBEN, 246, -104, 66, -0.35]]) { c.beginPath(); p(c); strich(c, 78, INK); strich(c, 46, GOLD); shape(c, p, "#fff", null); inside(c, p, () => muster(c, mx, my, q, v, "#1a2036", INK, 11)); } }, 1);
    for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 16, -60); c.quadraticCurveTo(f * 30, -170, f * 90, -190); strich(c, 40, INK); strich(c, 18, GOLD); }
    for (const [y0, r0] of [[150, 34], [90, 46], [20, 56]]) shape(c, ell(0, y0, r0), LIM, INK, 20);
    shape(c, ell(0, -56, 68), LIM, INK, 20); for (const f of [-1, 1]) shape(c, ell(f * 25, -60, 13), INK, null);
  });
}
const funkel = (c, x, y, r, col = GOLD) => shape(c, star(x, y, r * 0.36, r, 4), col, INK, r > 9 ? 3.4 : 2.4);

export default {
  name: "Falter-Schlüpfer", satz: "Eine Raupe frisst den Ball und schlüpft als fliegender Fußball.",
  momente: [0.35, 0.74, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 448, ball: true, react: { opp: "faWeg", me: "faWeg" }, reaktionen: { faWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s) {
      // Ruhiger Grund: Ränge abgedunkelt, violetter Mondhof hinter dem Falter, die Videotafel verschwindet darin
      const k = s.t - PLATZ + 0.06, g = eo(k / 0.16) * aus(s, 0.16); if (k <= 0 || g <= 0) return; const p = K.welt(s, 580, -330);
      c.save(); c.beginPath(); c.rect(-900, -900, 3600, FT + 900); c.clip(); c.fillStyle = `rgba(22,14,58,${0.58 * g})`; c.fillRect(-900, -900, 3600, FT + 900);
      for (const [r, col] of [[430, "#3a2478"], [350, "#54319a"], [262, "#7a46bd"]]) { c.beginPath(); c.arc(p.x, p.y, r * back(k / 0.22) * Math.max(0.01, g), 0, TAU); c.fillStyle = col; c.fill(); } c.restore();
    },
    front(c, s, a) {
      const t = s.t, k = t - PLATZ, weg = aus(s, 0.16), colG = [COL.p1, COL.p2][1 - s.i], MX = 590;
      einmal(s, "platz", PLATZ, () => { a.shake(20); for (let i = 0; i < a.n(46); i++) { const q = K.welt(s, 540, -185), w = K.rand(0, TAU), v = K.rand(200, 800); a.P({ type: i % 3 ? "conf" : "star", ...q, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 120, life: K.rand(0.4, 0.8), size: K.rand(5, 11), col: [GOLD, GOLDL, LIM, "#fff"][i % 4], g: 500, vr: K.rand(-9, 9), drag: 2 }); } });
      feld(c, s, () => {
        c.translate(MX, 0); c.scale(weg, weg); c.translate(-MX, 0);
        const xo = startX(s, 1 - s.i), xs = startX(s, s.i);
        // Ast: wächst beim Verpuppen, schnellt danach zurück
        const as = back((t - 0.45) / 0.09) * (1 - smooth(k / 0.07)); if (t > 0.45 && as > 0.02) ast(c, as);
        const sx = mix(xs, 142, smooth(t / 0.25)), gx0 = mix(xo, 1080, smooth(t / 0.22));
        if (k < 0.13) at(c, gx0, -Math.abs(Math.sin(clamp(t / 0.22, 0, 1) * TAU)) * 24, 0, 1, () => figur(c, s.gegner, colG, 54, { dir: -1, mood: t < 0.5 ? "sad" : "", look: t < 0.5 ? Math.PI : -2.5, t }));
        if (t < SPINN + 0.05) {
          const rein = eo(t / 0.18), hub = smooth((t - 0.45) / 0.08), bx = mix(-40, 318, eo(t / 0.17)), n = FRISS.filter(z => t > z).length;
          c.save();
          if (n < 4) angebissen(c, s, bx, -102, mix(40, 100, eo(t / 0.17)), n, t);
          if (hub < 0.97) at(c, mix(620, 540, hub), mix(-60, -205, hub), hub * 0.9, 1 - 0.85 * hub, () => { c.translate(-620, 60); raupe(c, s, t, mix(1250, 502, rein)); }); c.restore();
          if (n && n < 4) { const z = rng(31 + n); for (let i = 0; i < 7; i++) { const w = z(-2.6, 0.2), e = t - FRISS[n - 1], v = z(300, 700); at(c, 380 + Math.cos(w) * v * e, -120 + Math.sin(w) * v * e + 1500 * e * e, z(0, 6) + e * 14, 1, () => shape(c, poly([[-9, -6], [7, -9], [10, 5], [-4, 9]]), i % 2 ? "#fff" : "#222a44", INK, 3)); } }
        }
        if (t > SPINN + 0.015 && k < 0) {
          const g = back((t - SPINN - 0.005) / 0.14), pend = Math.sin((t - SPINN) * 13) * 0.13 + smooth((t - 0.76) / 0.14) * Math.sin(t * 75) * 0.035;
          at(c, 540, -358, pend, 1, () => at(c, 0, 172, 0, 0.95 * Math.max(0.05, g) * (1 + 0.1 * smooth((t - 0.8) / 0.1)), () => kokon(c, t)));
          for (let i = 0; i < 5; i++) { const w = i / 5 * TAU + t * 3; funkel(c, 540 + Math.cos(w) * 158, -185 + Math.sin(w) * 150, 9 + 5 * Math.sin(t * 13 + i * 2), GOLDL); }
        }
        if (k < 0) at(c, sx, -Math.abs(Math.sin(t * 11)) * 16, 0, 1, () => figur(c, s.ch, s.col, 54, { dir: 1, mood: t > 0.5 ? "happy" : "", look: 0, t }));
        if (k >= 0) {
          const st = eo(k / 0.28), fx = mix(540, MX - 10, st), fy = mix(-185, -338, st) + Math.sin((t - 1.2) * 15) * 9;
          if (k < 0.16) glow(c, 540, -200, 380, "255,235,140", 1 - k / 0.16);
          schatten(c, fx, 270 * st, 0.24, 6);
          // Ein Zug Goldstaub: vom Tor durch einen Looping am Boden entlang, immer breiter bis in den Hinterleib
          const B = [[-20, -120], [40, -58], [120, -14], [205, -22], [246, -78], [206, -132], [148, -112], [150, -48], [222, 2], [330, 14], [420, 2], [496, -50], [fx - 42, fy + 188]], n = 8 * (B.length - 1), vis = eo(k / 0.3), pts = [], h = i => B[clamp(i, 0, B.length - 1)];
          for (let i = 0; i <= n * vis; i++) { const j = Math.min(B.length - 2, Math.floor(i / 8)), f = i / 8 - j; pts.push([0, 1].map(d => { const [p, q, u, v] = [h(j - 1)[d], h(j)[d], h(j + 1)[d], h(j + 2)[d]]; return q + 0.5 * f * (u - p + f * (2 * p - 5 * q + 4 * u - v + f * (3 * (q - u) + v - p))); })); }
          const band = (m, col, rand) => { if (pts.length < 3) return; const li = [], re = []; pts.forEach(([x, y], i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, b = m * (4 + 24 * (i / n) ** 1.3), nx = (q[1] - p[1]) / d * b, ny = -(q[0] - p[0]) / d * b; li.push([x + nx, y + ny]); re.unshift([x - nx, y - ny]); }); shape(c, poly([...li, ...re]), col, rand ? INK : null, rand); };
          band(1.7, "rgba(255,205,70,.35)"); band(1, "#ffb327"); band(0.66, "#ffd650"); band(0.28, "#fffbe0");
          for (const [i, d, gr] of [[4, 26, 9], [22, 26, 11], [36, -34, 14], [44, 24, 9], [58, 26, 12], [70, -34, 14], [78, 30, 13], [86, 38, 17], [91, -44, 11]]) if (i < pts.length) funkel(c, pts[i][0], pts[i][1] + d + Math.sin(t * 9 + i) * 4, gr * (1 + 0.2 * Math.sin(t * 12 + i)), GOLDL);
          for (let i = 0; i < 3; i++) { const e = eo((k - 0.06 - i * 0.03) / 0.34); if (e > 0) winzig(c, mix(700, [1010, 1165, 1035][i], e) + Math.sin(t * 6 + i) * 6, mix(-240, [-560, -470, -385][i], e), [0.3, 0.05, 0.42][i], 0.2 * e * [0.9, 1.08, 0.82][i], t, i); }
          at(c, fx, fy, KIPP * smooth(k / 0.16) + Math.sin((t - 1.2) * 7) * 0.03, mix(0.7, 1, back(k / 0.2)), () => {
            falter(c, s, t, k);
            // Schütze sitzt hinter dem Kopf, der Schuh baumelt seitlich, die Hände lenken an den Fühlern
            const hop = clamp(k / 0.2, 0, 1), rx = mix(sx - fx, -10, eo(hop)), ry = mix(-fy, -88, eo(hop)) - Math.sin(hop * Math.PI) * 120, da = hop > 0.95;
            at(c, rx, ry, -0.08 + Math.sin(t * 7) * 0.05, 1, () => { drawHead(c, s.ch, 0, -56, 56, { dir: 1, mood: "happy", t }); if (!da) schuh(c, 0, 0, 56, s.col); });
            if (da) { rohr(c, q => { q.moveTo(-52, -92); q.quadraticCurveTo(-96, -70, -100, -14); }, 13, "#fff"); schuh(c, -98, 8, 74, s.col, 1, 0.15 + Math.sin(t * 9) * 0.1); }
            lenker(c, t);
            at(c, 0, -8, 0, 1, () => raupenkopf(c, 66, { t, froh: 1, blick: 0.2, hoch: 0.16, ohne: true }));
            if (da) for (const f of [-1, 1]) { rohr(c, q => { q.moveTo(f * 50 - 10, -138); q.lineTo(f * 104, -88); }, 10, "#fff"); form(c, ell(f * 109, -84, 14), "#fff", null, 4); }
          });
          // Ein zweiter Kokon plumpst über den Gegner
          const hf = clamp(k / 0.13, 0, 1), KX = 1090;
          if (hf < 1) at(c, mix(540, KX, hf), mix(-120, -110, hf) - Math.sin(hf * Math.PI) * 190, (1 - hf) * -5, 0.92, () => kokonleib(c, 0));
          else { const q = Math.sin(clamp((k - 0.13) / 0.14, 0, 1) * Math.PI) * 0.12; at(c, KX, 0, 0, 1 + q, () => huelle(c, s, t, colG, 0.9), 1 - q); }
        }
      });
    },
  },
};
