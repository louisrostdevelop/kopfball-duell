// Zebra ohne Streifen: Der Ball trifft das Zebra, alle Streifen fliegen zum Gegner. Das Zebra braucht ein Handtuch, der Schütze malt nach.
import * as K from "../kit.js";
const { COL, INK, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, inside, layer, lin, linX, mix, rng, rohr, shape, smooth, strich } = K;
const L = 5, SCHW = "#171a2e", FELL = "#ffffff", FELLD = "#cfd9ec", FELLDD = "#a9b8d4", MANGO = "#ffb52e", MANGOL = "#ffdc6b", MANGOD = "#ef8420", PINK = "#ff5fa2", PINKL = "#ff9cc6", PINKD = "#d43579";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, o.srot || 0, 1); };
/** Weltkoordinaten, für das rechte Tor gespiegelt: Das Tor des Treffers liegt immer bei x = 0 */
const buehne = (c, s, fn) => { c.save(); if (s.dir < 0) { c.translate(W, 0); c.scale(-1, 1); } c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const ZX = 800, ZX0 = 900, GX0 = 1212, GX1 = 1345, BX = 476, BODEN = 646, TREFF = 0.44, LAND = 0.8, WENDE = 0.84;
/** Spitz zulaufender Streifen von a über b (Bauch der Kurve) nach d, größte Breite w */
const keil = (q, a, b, d, w) => { const l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1, nx = -(d[1] - a[1]) / l * w, ny = (d[0] - a[0]) / l * w; q.moveTo(...a); q.quadraticCurveTo(b[0] + nx, b[1] + ny, ...d); q.quadraticCurveTo(b[0] - nx, b[1] - ny, ...a); };

// ---------- Zebra (schaut nach +x, Hufe bei y = 0) ----------
function zbein(c, x, y, w, knie, l, fern, streif) {
  at(c, x, y, w, 1, () => {
    const p = q => { q.moveTo(-31, -20); q.bezierCurveTo(-30, l * 0.3, -19, l * 0.4, -18, l * 0.52); q.lineTo(-17, l - 24); q.lineTo(17, l - 24); q.lineTo(18, l * 0.52); q.bezierCurveTo(21, l * 0.4, 31, l * 0.3, 33, -20); q.closePath(); };
    form(c, p, fern ? FELLDD : FELL, () => { if (!fern) { c.fillStyle = FELLD; c.beginPath(); c.moveTo(-34, -20); c.quadraticCurveTo(-8, l * 0.5, -8, l); c.lineTo(-40, l); c.fill(); } if (streif) for (let i = 0; i < 4; i++) { c.beginPath(); const Y = l * (0.2 + i * 0.17); keil(c, [-34, Y - 6], [0, Y + 9], [30 - i * 3, Y + (i % 2) * 5], 9); c.fillStyle = SCHW; c.fill(); } });
    form(c, q => { q.moveTo(-18, l - 28); q.lineTo(18, l - 28); q.lineTo(27, l); q.lineTo(-24, l); q.closePath(); }, "#4b5270", () => fleck(c, -4, l - 22, 7, 5, "#7d86a8"), L);
  });
}
const LEIB = q => { q.moveTo(-178, -214); q.bezierCurveTo(-182, -318, -90, -330, -20, -306); q.bezierCurveTo(30, -296, 60, -306, 92, -326); q.bezierCurveTo(172, -330, 196, -236, 172, -176); q.bezierCurveTo(140, -108, 50, -112, -10, -112); q.bezierCurveTo(-60, -104, -174, -96, -178, -214); };
const HALS = q => { q.moveTo(58, -300); q.bezierCurveTo(100, -340, 112, -380, 122, -440); q.lineTo(222, -420); q.bezierCurveTo(212, -340, 206, -280, 178, -208); q.bezierCurveTo(120, -200, 80, -240, 58, -300); };
const KSTR = [[-150, 0.2], [-116, 0.14], [-82, 0.05], [-46, 0], [-8, -0.04], [30, -0.05], [68, -0.1], [108, -0.16]];
function zebra(c, o) {
  const { streif, schock: z, gang, t } = o, v = 0, B = f => (gang ? Math.sin(t * 20 + f) * 0.26 : 0) + z * Math.sin(f * 2.1) * 0.22;
  zbein(c, -92, -140, B(1.6) + 0.1 * v, 0, 140, true, streif); zbein(c, 126, -138, B(4.7) - 0.1 * v, 0, 138, true, streif);
  // Schwanz: hängt, steht im Schreck
  const sx = mix(-226, -238, z), sy = mix(-176, -206, z); rohr(c, q => { q.moveTo(-168, -254); q.quadraticCurveTo(-218, -262, sx, sy); }, 12, FELL);
  at(c, sx, sy, mix(0.15, 0.7, z) + Math.sin(t * 9) * 0.12, 1, () => form(c, q => { q.moveTo(-9, -4); q.bezierCurveTo(-24, 24, -18, 48, -4, 66); q.lineTo(3, 50); q.lineTo(13, 62); q.bezierCurveTo(22, 40, 18, 18, 9, -4); q.closePath(); }, streif ? SCHW : FELLD, null, 4.5));
  zbein(c, -132, -144, B(0) - 0.05, 0, 144, false, streif);
  if (v < 0.5) zbein(c, 82, -138, B(3.1), 0, 138, false, streif);
  form(c, HALS, FELL, () => { c.fillStyle = FELLD; c.beginPath(); c.moveTo(70, -290); c.quadraticCurveTo(150, -310, 150, -450); c.lineTo(100, -450); c.lineTo(40, -290); c.fill(); if (streif) for (let i = 0; i < 4; i++) { c.beginPath(); keil(c, [92 + i * 9, -296 - i * 36], [150 + i * 7, -304 - i * 32], [214, -268 - i * 34], 10); c.fillStyle = SCHW; c.fill(); } }, L + 1);
  form(c, LEIB, lin(c, -330, -100, [[0, FELL], [0.6, FELL], [1, "#dfe7f5"]]), () => {
    c.beginPath(); c.moveTo(-190, -170); c.bezierCurveTo(-130, -120, 80, -140, 190, -190); c.lineTo(190, -80); c.lineTo(-190, -80); c.fillStyle = FELLD; c.fill(); fleck(c, -104, -296, 54, 8, "#fff");
    if (streif) for (const [x, w] of KSTR) { c.beginPath(); keil(c, [x - 20 * w, -340], [x + 26 - 100 * w, -236], [x - 8 + 90 * w, -126 - Math.abs(x) * 0.12], 15); c.fillStyle = SCHW; c.fill(); }
  }, L + 1);
  // Hals in den Leib übergehen lassen
  c.beginPath(); c.moveTo(84, -304); c.quadraticCurveTo(130, -330, 178, -238); c.quadraticCurveTo(150, -220, 110, -250); c.closePath(); c.fillStyle = FELL; c.fill();
  if (streif) { c.beginPath(); keil(c, [92, -310], [136, -286], [178, -240], 9); c.fillStyle = SCHW; c.fill(); }
  // Oberschenkel hinten
  c.beginPath(); c.moveTo(-86, -132); c.quadraticCurveTo(-58, -168, -76, -206); strich(c, 4.5, FELLDD);
  // Mähne: eine weiche Zackenform
  maehne(c, [[62, -310], [84, -352], [98, -392], [106, -430], [122, -466], [152, -486]], 34 + 10 * z, streif);
  at(c, 176, -428, mix(0.08, -0.12, z) + (gang ? Math.sin(t * 20) * 0.03 : 0), 1.12, () => zkopf(c, { ...o, schock: z, scham: v }));
}
/** Mähne längs der Punkte P, h hoch: runde Zacken nach außen, mit Streifen im Wechsel */
function maehne(c, P, h, streif) {
  const n = P.length - 1, zack = P.slice(0, n).map(([x, y], i) => { const [X, Y] = P[i + 1], l = Math.hypot(X - x, Y - y), nx = (Y - y) / l, ny = -(X - x) / l; return [(x + X) / 2 + nx * h + (X - x) * 0.35, (y + Y) / 2 + ny * h + (Y - y) * 0.35, nx, ny]; });
  const p = q => { q.moveTo(P[0][0] + 16, P[0][1] + 10); q.lineTo(...P[0]); for (let i = 0; i < n; i++) { const [sx, sy, nx, ny] = zack[i], [x, y] = P[i], [X, Y] = P[i + 1]; q.bezierCurveTo(x + nx * h * 0.5, y + ny * h * 0.5, sx - (X - x) * 0.3, sy - (Y - y) * 0.3, sx, sy); q.bezierCurveTo(sx + nx * 2, sy + ny * 2, X + nx * h * 0.55, Y + ny * h * 0.55, X + nx * h * 0.16, Y + ny * h * 0.16); } q.lineTo(P[n][0] + 14, P[n][1] + 22); for (let i = n; i >= 0; i--) q.lineTo(P[i][0] + 24, P[i][1] + 12); q.closePath(); };
  form(c, p, streif ? FELL : "#dde6f5", () => { if (streif) for (let i = 0; i < n; i += 2) { const [x, y] = P[i], [X, Y] = P[i + 1], [sx, sy] = zack[i]; c.beginPath(); c.moveTo(x, y); c.lineTo(sx - (X - x) * 0.6, sy); c.lineTo(sx + 14, sy - 14); c.lineTo(X, Y); c.lineTo(X + 20, Y + 10); c.lineTo(x + 20, y + 10); c.fillStyle = SCHW; c.fill(); } else { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x + 4, y + 4) : c.moveTo(x + 4, y + 4))); strich(c, 13, "#bccae2"); } }, 5);
}
function zkopf(c, o) {
  const { streif, schock: z = 0, scham: v = 0 } = o;
  {
    const ohr = (x, w, k) => at(c, x, -44, w, k, () => { form(c, q => { q.moveTo(-15, 8); q.bezierCurveTo(-30, -30, -12, -62, 4, -72); q.bezierCurveTo(24, -50, 24, -16, 15, 8); q.closePath(); }, FELL, () => { fleck(c, 4, -22, 9, 32, "#ffb9cf"); if (streif) fleck(c, 4, -70, 24, 15, SCHW); }, L); });
    ohr(34 + 10 * v, mix(0.35, 1.35, v) + z * 0.6, 0.9); ohr(-22 - 12 * v, mix(-0.3, -1.6, v) - z * 0.9, 1);
    const kopf = q => { q.moveTo(-52, -14); q.bezierCurveTo(-52, -62, 40, -74, 62, -34); q.bezierCurveTo(78, -8, 126, 8, 132, 40); q.bezierCurveTo(136, 76, 84, 84, 52, 68); q.bezierCurveTo(26, 58, -4, 62, -24, 48); q.bezierCurveTo(-44, 34, -52, 14, -52, -14); };
    form(c, kopf, lin(c, -66, 78, [[0, FELL], [0.6, FELL], [1, FELLD]]), () => {
      c.beginPath(); c.moveTo(82, -20); c.quadraticCurveTo(66, 30, 74, 90); c.lineTo(160, 90); c.lineTo(160, -20); c.fillStyle = "#6d7694"; c.fill(); fleck(c, 104, 22, 16, 7, "#959fbe", 0.5);
      if (streif) for (const [a, b, d, w] of [[[4, -76], [6, -54], [2, -38], 7], [[26, -76], [24, -56], [18, -40], 6], [[-18, -72], [-14, -52], [-16, -40], 6], [[-60, 6], [-36, 12], [-20, 28], 7], [[-50, 34], [-28, 32], [-10, 44], 6], [[60, 80], [56, 58], [64, 40], 6], [[36, 80], [36, 60], [42, 46], 6]]) { c.beginPath(); keil(c, a, b, d, w); c.fillStyle = SCHW; c.fill(); }
      if (v > 0) { c.globalAlpha *= clamp(v, 0, 1); fleck(c, -22, 24, 19, 12, "#ff86a8"); fleck(c, 54, 22, 14, 11, "#ff86a8"); }
    }, L + 1);
    fleck(c, 116, 26, 5, 7.5, INK, 0.4); fleck(c, 98, 20, 4, 6, INK, 0.4);
    if (z > 0.4) form(c, ell(92, 62, 14 * z, 17 * z), "#7a2440", () => fleck(c, 92, 74, 11, 7, "#ff7d9c"), 4);
    else { c.beginPath(); if (v > 0.5) { c.moveTo(74, 58); c.quadraticCurveTo(82, 48, 90, 57); c.quadraticCurveTo(98, 66, 106, 56); } else { c.moveTo(72, 50); c.quadraticCurveTo(88, 66, 108, 60); } strich(c, 5, INK); }
    for (const [x, r] of [[-10, 19], [36, 17]]) { const R = r * (1 + z * 0.22), y = -10 - z * 4; shape(c, ell(x, y, R, R * 1.14), "#fff", INK, 4.5); const bx = v > 0.5 ? 7 : 5 * (1 - z), by = v > 0.5 ? 5 : 2; fleck(c, x + bx, y + by, mix(9, 5.5, z), mix(10, 6, z), INK); fleck(c, x + bx + 3, y + by - 4, 3, 3.4, "#fff"); }
    c.beginPath(); if (v > 0.5) { c.moveTo(-28, -36); c.quadraticCurveTo(-16, -46, -2, -45); c.moveTo(28, -44); c.quadraticCurveTo(42, -44, 52, -33); } else if (z > 0.3) { c.moveTo(-26, -44); c.quadraticCurveTo(-12, -56, 4, -48); c.moveTo(24, -47); c.quadraticCurveTo(38, -54, 50, -40); } strich(c, 6, INK);
    if (o.hut) at(c, 6, -44, -0.12, 1, () => strohhut(c));
  }
}
/** Nacktes Zebra auf zwei Beinen, Handtuch um den Bauch, beide Vorderhufe halten es fest. Füße bei y = 0, 640 hoch */
const KRUMM = Array.from({ length: 25 }, (_, i) => [62 - i * 4.7, -346 + Math.sin(i / 24 * TAU * 0.9) * 10]);
const NACKEN = f => { const g = 1 - f, B = (a, b, d, e) => g ** 3 * a + 3 * g * g * f * b + 3 * g * f * f * d + f ** 3 * e; return [B(-94, -74, -52, -56), B(-352, -410, -470, -550)]; };
function zebraSteht(c, t, mal, tuch) {
  const wp = Math.sin(t * 9) * 0.02, band = (P, w) => { c.beginPath(); keil(c, P[0], P[1], P[2], w); c.fillStyle = SCHW; c.fill(); };
  rohr(c, q => { q.moveTo(-96, -190); q.quadraticCurveTo(-160, -196, -176, -140); }, 12, FELL); at(c, -176, -142, 0.2 + Math.sin(t * 9) * 0.1, 1, () => form(c, q => { q.moveTo(-9, -4); q.bezierCurveTo(-24, 24, -18, 48, -4, 66); q.lineTo(3, 50); q.lineTo(13, 62); q.bezierCurveTo(22, 40, 18, 18, 9, -4); q.closePath(); }, "#dde6f5", null, 4.5));
  zbein(c, -58, -150, -0.12, 0, 150, true, false); zbein(c, 58, -150, 0.12, 0, 150, false, false);
  // Hals und Rumpf in einem Stück
  form(c, q => { q.moveTo(-56, -550); q.bezierCurveTo(-52, -470, -74, -410, -94, -352); q.bezierCurveTo(-124, -290, -136, -230, -124, -170); q.bezierCurveTo(-116, -104, 116, -104, 124, -170); q.bezierCurveTo(136, -230, 124, -290, 96, -352); q.bezierCurveTo(80, -400, 66, -450, 70, -550); q.closePath(); }, FELL, () => { c.beginPath(); c.moveTo(-40, -560); c.bezierCurveTo(-34, -420, -92, -330, -92, -180); c.lineTo(-170, -180); c.lineTo(-170, -560); c.fillStyle = FELLD; c.fill(); fleck(c, 26, -448, 84, 24, FELLD, 0.1);
    // zwei fertige Streifen, ein nasser dritter
    band([[-88, -440], [6, -404], [88, -444]], 14); band([[-104, -396], [0, -366], [104, -404]], 14);
    if (mal > 0) { const n = mal * (KRUMM.length - 1), P = [KRUMM[0]]; for (let i = 1; i < KRUMM.length; i++) { const f = clamp(n - i + 1, 0, 1); if (f > 0) P.push([mix(KRUMM[i - 1][0], KRUMM[i][0], f), mix(KRUMM[i - 1][1], KRUMM[i][1], f)]); }
      const zugP = d => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y + d) : c.moveTo(x, y + d))); }; zugP(0); strich(c, 30, SCHW); for (const [i, l] of [[3, 34], [9, 20]]) if (n > i + 1) { c.beginPath(); c.moveTo(...KRUMM[i]); c.lineTo(KRUMM[i][0], KRUMM[i][1] + l * clamp((n - i) / 6, 0, 1) + 8); strich(c, 10, SCHW); } zugP(-7); strich(c, 3.5, "#6a739c"); }
  }, L + 2);
  // Handtuch, rundum gewickelt
  at(c, 0, (1 - tuch) * 90, 0, 1, () => { form(c, q => { q.moveTo(-134, -268); q.quadraticCurveTo(0, -240, 134, -268); q.quadraticCurveTo(152, -180, 150, -92); q.quadraticCurveTo(122, -72, 98, -86); q.quadraticCurveTo(70, -100, 44, -80); q.quadraticCurveTo(16, -62, -12, -80); q.quadraticCurveTo(-42, -98, -70, -80); q.quadraticCurveTo(-104, -62, -150, -90); q.quadraticCurveTo(-152, -180, -134, -268); }, linX(c, -150, 150, [[0, PINKD], [0.2, PINK], [0.75, PINK], [1, PINKL]]), () => {
    c.beginPath(); c.moveTo(-170, -132); c.quadraticCurveTo(0, -100, 170, -134); strich(c, 14, "#ffe1ee"); c.beginPath(); c.moveTo(-170, -109); c.quadraticCurveTo(0, -77, 170, -111); strich(c, 5, "#ffe1ee"); c.beginPath(); c.moveTo(-136, -258); c.quadraticCurveTo(0, -230, 136, -258); strich(c, 9, PINKL);
    c.beginPath(); c.moveTo(4, -250); c.quadraticCurveTo(58, -180, 52, -70); strich(c, 16, PINKD); c.beginPath(); c.moveTo(4, -250); c.quadraticCurveTo(58, -180, 52, -70); strich(c, 5, INK); c.beginPath(); c.moveTo(-34, -236); c.quadraticCurveTo(-50, -200, -54, -150); c.moveTo(-12, -236); c.quadraticCurveTo(-8, -200, -14, -160); c.moveTo(-100, -246); c.quadraticCurveTo(-106, -200, -102, -150); c.moveTo(102, -246); c.quadraticCurveTo(112, -210, 110, -160); strich(c, 5, PINKD);
  }, L + 2); }, tuch * 0.88);
  // Zipfel des Tuchs, den die Hufe zusammenhalten
  form(c, q => { q.moveTo(-16, -222); q.quadraticCurveTo(-34, -262, -20, -276); q.quadraticCurveTo(-4, -262, 2, -274); q.quadraticCurveTo(22, -278, 28, -262); q.quadraticCurveTo(18, -240, 16, -222); q.closePath(); }, PINKL, () => { c.beginPath(); c.moveTo(0, -226); c.lineTo(-2, -254); strich(c, 4.5, PINKD); }, L);
  // Vorderbeine mit Ellbogen, beide Hufe klemmen den Rand fest
  for (const f of [-1, 1]) {
    const S = [f * 98, -322], E = [f * 176, -238], H = [f * 62, -224], arm = q => { q.moveTo(...S); q.lineTo(...E); q.lineTo(...H); };
    c.beginPath(); arm(c); strich(c, 53, INK); strich(c, 39, f < 0 ? "#dfe7f5" : FELL);
    c.beginPath(); c.arc(f * 88, -326, 25, 0, TAU); c.fillStyle = f < 0 ? "#e9effa" : FELL; c.fill(); c.beginPath(); c.moveTo(f * 150, -240); c.quadraticCurveTo(f * 146, -252, f * 134, -256); strich(c, 4.5, FELLDD);
    if (f > 0) { c.save(); c.beginPath(); arm(c); c.lineWidth = 40; c.beginPath(); const nx = 0.73, ny = 0.68; c.moveTo(132 + nx * 19 + 8, -285 - ny * 19 + 9); c.lineTo(132 - nx * 19 + 8, -285 + ny * 19 + 9); c.lineTo(132 - nx * 19 - 5, -285 + ny * 19 - 6); c.lineTo(132 + nx * 19 - 5, -285 - ny * 19 - 6); c.closePath(); c.fillStyle = SCHW; c.fill(); c.restore(); }
    at(c, f * 38, -226, f * -0.08, 1, () => form(c, box(-24, -25, 48, 50, 13), "#4b5270", () => fleck(c, -6, -15, 10, 5, "#7d86a8"), L));
  }
  // Mähne: liegt auf der Nackenlinie
  maehne(c, [...Array.from({ length: 7 }, (_, i) => NACKEN(0.12 + i * 0.135)), [-52, -580], [-24, -604]], 25, false);
  at(c, 18, -536, 0.16 + wp, 1.22, () => zkopf(c, { scham: 1 }));
}
function strohhut(c) { form(c, ell(0, 0, 88, 20), MANGOL, () => { fleck(c, 0, 12, 90, 12, MANGOD); }, L); form(c, q => { q.moveTo(-46, -2); q.bezierCurveTo(-46, -66, 46, -66, 46, -2); q.quadraticCurveTo(0, 12, -46, -2); }, MANGOL, () => { fleck(c, 30, -20, 16, 46, MANGO); c.fillStyle = PINK; c.fillRect(-60, -22, 120, 18); }, L); }

// ---------- Streifen auf Kopf und Schuh ----------
const zebrafell = (c, y, r) => { // wenige breite weiße Streifen mit dunklem Rand: Stirn, Wangen, Kinn, Haarknoten; Augen und Mund bleiben frei
  const p = ([a, b]) => [a * r, y + b * r];
  for (const f of [-1, 1]) for (const [d, l] of [[0.08, 0.7], [0.44, 0.62]]) { c.beginPath(); c.ellipse(f * 0.66 * r, y - 0.62 * r, (0.2 + d) * r * 1.35, (0.32 + d) * r * 1.2, f * 0.7, -Math.PI / 2 - l * 1.9, -Math.PI / 2 + l * 1.9); strich(c, 15, INK); strich(c, 8.5, "#fff"); }
  for (const [a, b, d, w] of [[[-1.3, -0.08], [-0.8, 0.12], [-0.42, 0.14], 0.14], [[-1.25, 0.34], [-0.76, 0.48], [-0.42, 0.42], 0.14], [[-1.1, 0.8], [-0.6, 0.86], [-0.34, 0.68], 0.13], [[1.35, -0.08], [1.0, 0.12], [0.7, 0.14], 0.14], [[1.3, 0.34], [0.96, 0.48], [0.68, 0.42], 0.14], [[1.15, 0.8], [0.84, 0.86], [0.58, 0.68], 0.13], [[0.12, -1.3], [0.15, -0.9], [0.14, -0.28], 0.13], [[-0.36, -1.2], [-0.3, -0.86], [-0.2, -0.36], 0.12], [[0.62, -1.2], [0.56, -0.86], [0.48, -0.36], 0.12]]) { c.beginPath(); keil(c, p(a), p(b), p(d), w * r * 1.7); c.fillStyle = "#fff"; strich(c, 6.5, INK); c.fill(); }
};
/** Sauberer weißer Schuh mit genau drei Streifen, Spitze nach +x */
function zebraschuh(c) {
  const p = q => { q.moveTo(-20, -20); q.quadraticCurveTo(-10, -13, 2, -21); q.bezierCurveTo(12, -8, 38, -10, 40, 4); q.lineTo(40, 8); q.lineTo(-22, 8); q.quadraticCurveTo(-26, -8, -20, -20); q.closePath(); };
  c.beginPath(); p(c); strich(c, 13, "#fff"); form(c, p, "#fff", () => { for (const x of [-9, 6, 21]) { c.beginPath(); c.moveTo(x - 3, -26); c.lineTo(x + 4, -26); c.lineTo(x + 6, 10); c.lineTo(x - 2, 10); c.fillStyle = SCHW; c.fill(); } }, 4);
  form(c, box(-25, 4, 67, 9, 4), "#dfe7f5", null, 3.5);
}
const gegnerbild = s => layer("zebrakopf8" + s.gegner, -130, -165, 130, 20, c => { drawHead(c, s.gegner, 0, -55, 55, { dir: 1, look: 0.15, mood: "happy", t: 1 }); c.globalCompositeOperation = "source-atop"; zebrafell(c, -55, 55); }, 1.8);
/** Fliegender Streifen: eine glatte Sichel quer zur Flugbahn, 2 l lang, b dick */
function sichel(c, x, y, w, l, b, krumm) { at(c, x, y, w, 1, () => { const p = q => { q.moveTo(0, -l); q.quadraticCurveTo(krumm * 2 + b, 0, 0, l); q.quadraticCurveTo(krumm * 2 - b * 1.3, 0, 0, -l); q.closePath(); }; c.beginPath(); p(c); strich(c, 17, "#fff"); c.fillStyle = SCHW; c.fill(); strich(c, 5, SCHW); }); }

/** Farbeimer mit schwarzer Farbe, Mitte unten bei 0,0 */
function eimer(c) {
  c.beginPath(); c.arc(0, -78, 50, Math.PI * 1.08, Math.PI * 1.92); strich(c, 13, INK); strich(c, 5, "#dfe9f2");
  form(c, q => { q.moveTo(-54, -82); q.lineTo(-42, -4); q.quadraticCurveTo(0, 12, 42, -4); q.lineTo(54, -82); q.closePath(); }, linX(c, -54, 54, [[0, "#8fa3c4"], [0.3, "#e9f0fa"], [1, "#a9b8d4"]]), () => { c.beginPath(); c.moveTo(-56, -84); c.lineTo(-40, -84); c.lineTo(-38, -44); c.quadraticCurveTo(-31, -34, -24, -46); c.lineTo(-22, -66); c.lineTo(-4, -66); c.lineTo(-2, -30); c.quadraticCurveTo(5, -20, 12, -32); c.lineTo(14, -68); c.lineTo(60, -72); c.lineTo(60, -90); c.closePath(); c.fillStyle = SCHW; c.fill(); }, L + 1);
  form(c, ell(0, -83, 56, 15), "#dfe9f2", null, L); form(c, ell(0, -82, 44, 9.5), SCHW, () => fleck(c, 14, -86, 16, 3, "#59608a"), 3);
}
/** Großer Malerpinsel, Spitze bei 0,0, Stiel nach -x */
function pinsel(c) {
  c.beginPath(); c.moveTo(-262, 0); c.lineTo(-100, 0); strich(c, 40, "#fff"); c.beginPath(); c.moveTo(-100, -33); c.lineTo(-58, -31); c.lineTo(-16, -9); c.lineTo(-16, 9); c.lineTo(-58, 31); c.lineTo(-100, 33); c.closePath(); c.fillStyle = "#fff"; strich(c, 18, "#fff"); c.fill();
  form(c, q => { q.moveTo(-92, -9); q.quadraticCurveTo(-190, -20, -262, -11); q.quadraticCurveTo(-276, 0, -262, 11); q.quadraticCurveTo(-190, 20, -92, 9); q.closePath(); }, "#e08a3c", () => { fleck(c, -180, -10, 90, 5, "#ffc386"); fleck(c, -180, 18, 100, 8, "#a85a20"); }, L);
  form(c, q => { q.moveTo(-58, -31); q.bezierCurveTo(-30, -36, -14, -16, 4, 0); q.bezierCurveTo(-14, 18, -30, 36, -58, 31); q.closePath(); }, "#f0c37a", () => { c.beginPath(); c.moveTo(-60, -10); c.lineTo(-30, -7); c.moveTo(-60, 9); c.lineTo(-32, 7); strich(c, 4, "#b97f35"); c.beginPath(); c.moveTo(10, -40); c.lineTo(-30, -40); c.quadraticCurveTo(-22, -14, -34, -6); c.quadraticCurveTo(-22, 8, -30, 40); c.lineTo(10, 40); c.closePath(); c.fillStyle = SCHW; c.fill(); }, L);
  form(c, box(-100, -33, 46, 66, 8), "#dfe9f2", () => { fleck(c, -78, 30, 40, 13, FELLDD); c.fillStyle = "#8fa3c4"; c.fillRect(-86, -40, 6, 80); }, L);
}
/** Die Sonne steht hinter dem Feld am Horizont, davor eine Schirmakazie */
function sonne(c, k) {
  c.save(); c.beginPath(); c.rect(-200, -600, W + 400, 600 + K.FT + 2); c.clip(); const R = 198 * k, X = ZX, Y = 336;
  form(c, ell(X, Y, R), lin(c, Y - R, Y, [[0, MANGOL], [0.55, MANGO], [1, MANGOD]]), () => { fleck(c, X, Y - 60, R * 0.66, R * 0.62, "rgba(255,240,160,.5)"); }, 6);
  for (const [x, g] of [[X - 262, 0.95], [X + 268, 0.78]]) at(c, x, Y + 4, 0, g * k, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -40, -4, -74); c.moveTo(2, -40); c.quadraticCurveTo(26, -58, 34, -84); strich(c, 20, INK); strich(c, 10, "#8a4a2a"); form(c, q => { q.moveTo(-92, -76); q.bezierCurveTo(-88, -118, -20, -112, -6, -124); q.bezierCurveTo(30, -132, 88, -112, 94, -80); q.quadraticCurveTo(0, -62, -92, -76); }, "#4f9a3a", () => { fleck(c, 0, -72, 96, 12, "#2f6e33"); fleck(c, -20, -108, 40, 8, "#8cc84e", -0.08); }, L); });
  c.restore();
}
/** Savannenboden: läuft mit Halmen in den Rasen aus */
function savanne(c, k) {
  const b = 720 * k, X = ZX + 50, Y = 640, rand = (n, saat, f, u) => { const z = rng(saat); return Array.from({ length: n }, (_, i) => { const w = i / n * TAU, r = f + (i % 2 ? u : -u) + z(-u, u) * 0.6; return [X + Math.cos(w) * b * r, Y + Math.sin(w) * 62 * r]; }); }, fleckig = (P, col) => { c.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % P.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; i ? c.quadraticCurveTo(...p, ...m) : c.moveTo(...m); }); c.closePath(); c.fillStyle = col; c.fill(); };
  fleckig(rand(44, 3, 1.02, 0.03), "#8fae3f"); fleckig(rand(36, 5, 0.96, 0.03), "#e0a636"); fleckig(rand(30, 8, 0.89, 0.02), MANGO); fleck(c, X, Y - 12, b * 0.7, 26, "#ffc64c");
  const z = rng(17), halm = (x, y, h, col) => { c.beginPath(); for (const [d, l, n] of [[-7, 0.7, -8], [0, 1, 1], [7, 0.75, 8]]) { c.moveTo(x + d * 0.5 - 4, y); c.quadraticCurveTo(x + d * 0.5 - 2, y - h * l * 0.6, x + d + n * 0.5, y - h * l); c.quadraticCurveTo(x + d * 0.5 + 4, y - h * l * 0.5, x + d * 0.5 + 4, y); } c.fillStyle = col; c.fill(); };
  for (let i = 0; i < 60; i++) { const w = i / 60 * TAU + z(-0.04, 0.04), f = z(0.93, 1.06), y = Y + Math.sin(w) * 62 * f; halm(X + Math.cos(w) * b * f, y + 4, z(12, 22), ["#2f8f4c", "#46b65a", "#7fae3d"][i % 3]); }
  for (const [x, g] of [[640, 0.6], [1020, 0.5], [1110, 0.7]]) if (Math.abs(x - X) < b * 0.9) at(c, x, 628, 0, g, () => { for (const [dx, h, d] of [[-15, 30, -13], [15, 34, 12], [0, 50, 1]]) shape(c, q => { q.moveTo(dx - 8, 8); q.quadraticCurveTo(dx - 6, -h * 0.5, dx + d, -h); q.quadraticCurveTo(dx + 8, -h * 0.4, dx + 9, 8); q.closePath(); }, dx ? MANGOD : MANGOL, INK, 4); });
}

export default {
  name: "Zebra ohne Streifen", satz: "Der Ball trifft ein Zebra, und alle Streifen landen beim Gegner.",
  momente: [0.34, 0.63, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 420, ball: true, react: { opp: ["zeWeg", 0], me: ["zeWeg", 0] }, reaktionen: { zeWeg: () => ({ dy: -9000, feet: true }) },
    front(c, s, a) {
      const t = s.t, colG = [COL.p1, COL.p2][1 - s.i], k = t - TREFF, x0 = i => (s.dir > 0 ? s.pos[i] : W - s.pos[i]), g = 1.1, Z = 0.75 * Math.min(1.05, s.gr / 0.95), Z2 = 0.78;
      einmal(s, "treff", TREFF, () => a.shake(22));
      buehne(c, s, () => {
        c.globalAlpha = aus(s, 0.16) * clamp(t / 0.05, 0, 1);
        if (t > WENDE) sonne(c, back((t - WENDE) / 0.16), t); savanne(c, eo(t / 0.18));
        // Wende: Das Zebra dreht sich um und steht plötzlich auf zwei Beinen
        const an = t < 0.36, zx = mix(mix(1130, ZX0, smooth(t / 0.36)), ZX, smooth((t - WENDE) / 0.14)), schock = smooth(k / 0.05), u = clamp((t - WENDE) / 0.14, 0, 1), hops = k > 0 ? Math.sin(clamp(k / 0.3, 0, 1) * Math.PI) * 26 : 0, POX = ZX0 - 184 * Z, POY = BODEN - 222 * Z, steht = u > 0.5, dr = Math.max(0.05, Math.abs(Math.cos(u * Math.PI)));
        fleck(c, zx, 648, mix(200 * Z, 150, u), 16, "rgba(120,50,0,.35)");
        const malen = clamp((t - 1.02) / 0.16, 0, 1);
        if (!steht) at(c, zx + hops * 0.6, BODEN - hops - (an ? Math.abs(Math.sin(t * 20)) * 6 : 0), k > 0 ? Math.sin(clamp(k / 0.3, 0, 1) * Math.PI) * 0.07 : 0, 1, () => { c.scale(-Z * dr, Z); zebra(c, { streif: k < 0, schock, gang: an, t, hut: k < 0 }); });
        else at(c, zx + (t > 1 ? Math.sin(t * 50) * 1.2 : 0), BODEN, 0, 1, () => { c.scale(Z2 * dr, Z2 * mix(0.86, 1, back((u - 0.5) * 2))); zebraSteht(c, t, malen, 1); });
        // Hut fliegt im Bogen davon
        if (k >= 0 && k < 0.4) { const f = k / 0.4; at(c, mix(ZX0 - 180 * Z, 440, eo(f)), mix(BODEN - 490 * Z, 690, f ** 2.4), -f * TAU, Z, () => { c.globalAlpha *= 1 - smooth((f - 0.7) / 0.3); strohhut(c); }); }

        // Gegner: guckt, wird gestreift, stolziert davon
        const gx = mix(mix(x0(1 - s.i), GX0, smooth(t / 0.24)), GX1, smooth((t - 0.86) / 0.2)), stolz = t > 0.86 ? Math.abs(Math.sin((t - 0.86) * 15)) : 0, gestreift = t > LAND, GS = mix(g, 1.52, back((t - LAND) / 0.14));
        fleck(c, gx, 650, 58 * (gestreift ? GS : g), 10, "rgba(120,50,0,.35)");
        if (!gestreift) at(c, gx, BODEN, k > 0.2 ? Math.sin(t * 50) * 0.04 : 0, g, () => figur(c, s.gegner, colG, 55, { dir: -1, mood: "", look: k > 0 ? -2.4 : Math.PI, t }));
        else {
          const kopf = gegnerbild(s); at(c, gx, BODEN - 16 * stolz, Math.sin((t - LAND) * 15) * 0.07, GS, () => { blit(c, kopf); at(c, 8, -3, -0.2 * stolz, 1, () => zebraschuh(c)); });
          if (t > 0.94) for (const [dx, dy, r, p] of [[-124, -196, 20, 0], [132, -168, 26, 1.6], [128, -36, 15, 3]]) { const e = back((t - 0.94) / 0.12) * (0.8 + 0.2 * Math.sin(t * 12 + p)); shape(c, K.star(gx + dx, BODEN + dy, r * 0.3 * e, r * e, 4), MANGOL, INK, 4); }
        }
        // Streifen: neun Sicheln ziehen mit Abstand in einem Bogen vom Bauch zum Gegner und kleben ihm nacheinander im Gesicht
        const N = 9, bahn = (q0, f) => { const q1 = [1084, 96], q2 = [GX0 - 10, BODEN - 84]; return [(1 - f) ** 2 * q0[0] + 2 * f * (1 - f) * q1[0] + f * f * q2[0], (1 - f) ** 2 * q0[1] + 2 * f * (1 - f) * q1[1] + f * f * q2[1]]; }, KLEBT = [[36, -34, -0.4], [-42, -30, 0.5], [-6, -112, 1.5], [-52, -118, 0.7], [50, -120, -0.7], [-44, -76, 0.2], [44, -72, -0.2], [2, -14, 1.6], [16, -96, 1.2]];
        if (k >= 0 && t <= LAND) for (let i = N - 1; i >= 0; i--) {
          const f = clamp((k - 0.004 - i * 0.0205) / 0.17, 0, 1), [ax, ay, aw] = KLEBT[i]; if (f >= 1) { const e = back((k - 0.174 - i * 0.0205) / 0.05); sichel(c, gx + ax * g, BODEN + ay * g, aw, 25, 9 * (2 - clamp(e, 0.3, 1)), 3); continue; }
          const q0 = [ZX0 + (118 - i * 30) * Z, BODEN - (218 + (i % 2) * 6) * Z], [x, y] = bahn(q0, f), [X, Y] = bahn(q0, f + 0.02), los = smooth(f / 0.16), w = Math.atan2(Y - y, X - x);
          sichel(c, x, y, w * los, mix(84 * Z, mix(52, 38, f), los), mix(9, 14, los), mix(3, 12, los));
        }

        // Ball: fliegt an, drückt sich platt, prallt zurück und dient dem Schützen als Hocker
        const HIN = (f) => [mix(70, POX - 26, f), mix(500, POY, f) - Math.sin(f * Math.PI) * 70], ks = k / 0.2;
        if (k >= 0 && k < 0.265) { const e = back(clamp(k / 0.07, 0, 1)) * (1 - smooth((k - 0.22) / 0.06)); shape(c, K.star(POX - 26, POY, 58 * e, 122 * e, 10, 0.15), "#fff", INK, 6); shape(c, K.star(POX - 26, POY, 44 * e, 94 * e, 10, 0.15), MANGO, null); shape(c, K.star(POX - 26, POY, 32 * e, 64 * e, 10, 0.15), MANGOL, null); }
        if (k < 0) { const f = clamp((t - 0.12) / (TREFF - 0.12), 0, 1), [bx, by] = HIN(f); if (f > 0.05) { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...HIN(f * i / 12)); c.save(); c.setLineDash([3, 22]); strich(c, 14, INK); strich(c, 7, "#fff"); c.restore(); } drawBall(c, s.skin, bx, by, 36, t * 12); }
        else { const f = clamp((k - 0.21) / 0.28, 0, 1), pl = Math.sin(clamp(ks / 0.9, 0, 1) * Math.PI) * 0.26, bx = mix(POX - 30 - k * 60 * (1 - f), BX, f), by = mix(POY, BODEN - 40, f ** 2) - Math.sin(f * Math.PI) * 60; if (f > 0.6) fleck(c, bx, 650, 38, 8, "rgba(120,50,0,.35)"); at(c, bx, by, 0, 1 - pl, () => drawBall(c, s.skin, 0, 0, 40, -f * 5), 1 + pl * 0.5); }

        // Schütze: jubelt, hüpft auf den Ball, malt mit großem Pinsel einen krummen Streifen
        const ei = back((t - 0.88) / 0.12), auf = smooth((t - 0.9) / 0.12), sx = mix(mix(x0(s.i), 330, smooth(t / 0.3)), BX, auf), sy = mix(BODEN, BODEN - 74, auf) - Math.sin(auf * Math.PI) * 70 - (t < 0.3 ? Math.abs(Math.sin(t / 0.3 * TAU)) * 20 : 0);
        if (t > 0.88) { fleck(c, 262, 652, 62 * ei, 10, "rgba(120,50,0,.35)"); at(c, 262, 652, 0, 1.3 * ei, () => eimer(c)); }
        if (auf < 1) fleck(c, sx, 650, 56 * g * (1 - auf), 9, "rgba(120,50,0,.35)");
        at(c, sx, sy, auf >= 1 ? Math.sin(t * 14) * 0.04 : k > 0 ? Math.sin(k * 14) * 0.06 : 0.05, mix(g, 1.22, auf), () => figur(c, s.ch, s.col, 55, { dir: 1, mood: k > 0 ? "happy" : "", look: -0.4, t }));
        if (t > 0.96) { const e = back((t - 0.96) / 0.08), n = malen * (KRUMM.length - 1), i = Math.min(KRUMM.length - 2, Math.floor(n)), px = ZX + mix(KRUMM[i][0], KRUMM[i + 1][0], n - i) * Z2, py = BODEN + mix(KRUMM[i][1], KRUMM[i + 1][1], n - i) * Z2, w = Math.atan2(py - (sy - 40), px - (sx + 80)); at(c, px, py, w, e * 0.88, () => { pinsel(c); form(c, box(-226, -18, 38, 36, 15), "#fff", () => fleck(c, -206, 18, 26, 8, "#cfd8ea"), 4.5); }); }
      });
    },
  },
};
