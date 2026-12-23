// Uraltes Mosaik: Erdmännchen graben eine Tafel aus. Darauf: genau dieses Tor, genau dieses Gesicht, und am Rand schon das Erdmännchen mit Lupe.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, inside, layer, lin, linX, mix, poly, rng, rohr, shape, smooth, staub, strich } = K;
const L = 5, TERR = "#cf5f38", TERRL = "#ee9460", TERRD = "#8f3521", TUER = "#2fb3ad", TUERL = "#86ddcd", TUERD = "#14707c", ELF = "#fdf2da", ELFD = "#d9c3a0", GOLD = "#f7bd35", SAND = "#efc27a", SANDL = "#ffe3a8", SANDD = "#bb8440", HOLZ = "#a8652f", HOLZL = "#d8964f", HOLZD = "#6c3a1a", FELL = "#dca765", FELLL = "#ffe9c4", FELLD = "#a56e38";
const X = 700, PB = 850, PH = 340, R = 30, BB = PB + 2 * R, HH = PH + 2 * R, UNTEN = -236, TAFEL = 8;   // Tafel: Mitte, Bildfläche, Rand, Unterkante am Ende
const EX = 52, SX = 334, BXX = 512, GX = 692, YB = 292;                                         // Erdmännchen, Schütze, Ball, Gegner im Bild; darunter stehen sie genau senkrecht
/** Museumslicht: Ränge fast schwarz, Rasen gedimmt, ein warmer Lichtkegel auf Tafel und Figuren */
const saal = (c, k) => { if (k < 0.02) return; c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, K.FT - 60, G0 + 80, [[0, "rgba(10,10,40,.84)"], [0.3, "rgba(8,14,40,.62)"], [1, "rgba(8,14,40,.5)"]]); c.fillRect(-900, -1200, W + 1800, 2400); shape(c, box(K.M - 178, TAFEL - 28, 356, 206, 22), "rgba(12,12,42,.96)", null); c.restore(); };
const G0 = K.G;
const kegel = (c, k) => { if (k < 0.02) return; c.save(); c.globalAlpha *= k; for (const [o, u, a] of [[150, 720, 0.2], [90, 560, 0.22]]) { c.beginPath(); c.moveTo(X - o, -1000); c.lineTo(X + o, -1000); c.lineTo(X + u, 0); c.ellipse(X, 0, u, 40, 0, 0, Math.PI); c.closePath(); c.fillStyle = lin(c, -1000, 40, [[0, `rgba(255,222,140,${a * 0.5})`], [1, `rgba(255,216,130,${a})`]]); c.fill(); } c.restore(); };
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const hand = (c, x, y, r = 14) => form(c, ell(x, y, r, r * 0.94), "#fff", () => fleck(c, x + 2, y + r * 0.8, r, r * 0.45, "#cfd8ea"), 4);

// ---------- Die beiden Haltungen: im Bild und davor dieselben ----------
/** Schütze beim Schuss; p: 0 steht, 1 Schuss */
function schuss(c, ch, col, p, o = {}) { at(c, 0, -8 * p, -0.3 * p, 1, () => { drawHead(c, ch, 0, -55, 55, { dir: 1, mood: "", look: 0, t: 1, ...o }); drawWornShoe(c, undefined, mix(9, 54, p), mix(-4, -14, p), mix(22, 27, p), 1, col, -0.6 * p, 1); }); }
/** Gegner mit runden Augen und offenem Mund; p: 0 steht, 1 verdutzt */
function verdutzt(c, ch, col, p, o = {}) {
  at(c, 0, 0, 0.13 * p, 1, () => {
    drawHead(c, ch, 0, -55, 55, { dir: -1, mood: "", look: Math.PI, t: 1, ...o }); drawWornShoe(c, undefined, -9, -4, 22, -1, col, 0, 1);
    if (p > 0.4) { for (const f of [-1, 1]) { shape(c, ell(-8 + f * 16, -58, 15.5, 17), "#fff", INK, 4.5); shape(c, ell(-10 + f * 16, -57, 4.6), INK, null); } shape(c, ell(-8, -28, 8.5, 10.5), "#7a1f2b", INK, 4.5); }
    if (p > 0.1) for (const f of [-1, 1]) hand(c, f * 66 - 2, -52 - 34 * p, 13);
  });
}
// ---------- Erdmännchen, 0,0 = zwischen den Füßen, etwa 150 hoch, schaut nach +x ----------
function erdmann(c, o) {
  const { arm = [[34, -60], [-26, -50]], blick = 0, lupe = 0, mund = 0, hut = 0 } = o;
  rohr(c, q => { q.moveTo(-18, -14); q.quadraticCurveTo(-52, -4, -62, -30); }, 9, FELL);
  for (const f of [-1, 1]) form(c, ell(f * 15 + 5, -5, 17, 9), FELL, () => fleck(c, f * 15 + 5, 2, 18, 5, FELLD), 4.5);
  const zieh = i => rohr(c, q => { q.moveTo(i ? -16 : 16, -76); q.quadraticCurveTo(...(o.ell?.[i] || [i ? -34 : 32, -52]), ...arm[i]); }, 11, FELL);
  zieh(1);
  form(c, q => { q.moveTo(-18, -92); q.bezierCurveTo(-34, -60, -38, -12, -16, -6); q.quadraticCurveTo(4, 0, 22, -6); q.bezierCurveTo(40, -16, 32, -62, 18, -92); q.closePath(); }, FELL, () => { fleck(c, -26, -40, 12, 44, FELLD); fleck(c, 8, -42, 17, 38, FELLL); });
  // Kopf
  at(c, 2, -104, blick * 0.12, 1, () => {
    for (const f of [-1, 1]) shape(c, ell(f * 27, -2, 8, 10), FELLD, INK, 4.5);
    form(c, q => { q.moveTo(-28, -8); q.bezierCurveTo(-28, -38, 28, -38, 28, -8); q.bezierCurveTo(28, 12, 16, 26, 0, 26); q.bezierCurveTo(-16, 26, -28, 12, -28, -8); }, FELL, () => { fleck(c, 2, 22, 21, 15, FELLL); });
    for (const f of [-1, 1]) { fleck(c, f * 12 + 1, -5, 10.5, 12, "#5c351c", f * 0.35); shape(c, ell(f * 11 + 1, -5, 7, 7.6), "#fff", null); fleck(c, f * 11 + 1 + blick * 3, -4 + (o.tief || 0) * 3, 3.6, 4, INK); }
    if (mund > 0.1) shape(c, ell(1, 18, 7, 8 * mund), "#8f2438", INK, 3.5); else { c.beginPath(); c.moveTo(-7, 15); c.quadraticCurveTo(-1, 20, 1, 14); c.quadraticCurveTo(3, 20, 9, 15); strich(c, 3.5, INK); }
    shape(c, ell(1, 8, 6.5, 5), INK, null); fleck(c, -1, 6.5, 2, 1.4, "#fff");
    // Tropenhelm
    at(c, 0, -22 - hut * 12, -0.05 - hut * 0.2, 1, () => { form(c, q => { q.moveTo(-26, 2); q.bezierCurveTo(-28, -36, 28, -36, 26, 2); q.closePath(); }, ELF, () => { fleck(c, 20, -4, 11, 26, ELFD); c.fillStyle = TERR; c.fillRect(-30, -8, 60, 8); }, 4.5); form(c, ell(0, 3, 40, 8.5), ELF, () => fleck(c, 0, 9, 38, 5, ELFD), 4.5); shape(c, ell(0, -26, 4.5, 4), ELFD, INK, 3.5); });
  });
  zieh(0);
  if (lupe) { const [x, y] = arm[0]; c.save(); c.translate(x, y); c.rotate(o.lw ?? 0); rohr(c, q => { q.moveTo(0, 14); q.lineTo(0, -16); }, 8, HOLZ); at(c, 0, -46, 0, 1, () => { shape(c, ell(0, 0, 32), "#d6fbff", null); inside(c, ell(0, 0, 30), () => { if (lupe > 1) { fleck(c, 0, 4, 36, 36, FELL); fleck(c, 0, 2, 27, 28, "#5c351c"); fleck(c, 0, 2, 20, 21, "#fff"); fleck(c, blick * 7, 4 + (o.tief || 0) * 6, 10, 11, INK); fleck(c, blick * 7 + 4, -1 + (o.tief || 0) * 6, 3.5, 3.5, "#fff"); } c.globalAlpha *= 0.5; fleck(c, -14, -16, 13, 6, "#fff", -0.7); }); c.beginPath(); c.arc(0, 0, 31, 0, TAU); strich(c, 15, INK); strich(c, 7, GOLD); }); c.restore(); }
  for (const i of [0, 1]) form(c, ell(...arm[i], 9, 8.5), FELL, null, 4);
}
// ---------- Mosaik: Grund aus Steinreihen, darauf jede Figur als eigene Einlage: kräftige Außenkontur, innen nur feine Fugen im eigenen Farbton ----------
const HA = 1.62, KR = 55 * HA;                                                                   // Vergrößerung der Köpfe im Bild, Kopfradius
const imSchuetzen = (c, fn) => at(c, SX, YB, 0, HA, () => at(c, 0, -8, -0.3, 1, fn));
const MITTE = [[SX - Math.sin(0.3) * KR, YB - 8 * HA - Math.cos(0.3) * KR], [GX + Math.sin(0.13) * KR, YB - Math.cos(0.13) * KR]];
const SCHUH = [SX + (Math.cos(0.3) * 58 - Math.sin(0.3) * 14) * HA, YB + (-8 - Math.sin(0.3) * 58 - Math.cos(0.3) * 14) * HA];
const PAL = ["#231a33", "#4a2620", "#6f3f28", "#8f5a3a", "#b98056", TERRD, TERR, "#ff7d1f", "#f5c799", "#ffdcb0", SAND, ELF, "#fffaf0", GOLD, "#ffe48a", TUERD, TUER, "#25c4dc", TUERL, "#e0332c", "#2f8f5a", "#5fd08a"].map(h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
const F = 2, blatt = fn => { const cv = document.createElement("canvas"); cv.width = PB * F; cv.height = PH * F; const q = cv.getContext("2d", { willReadFrequently: true }); q.scale(F, F); q.lineJoin = q.lineCap = "round"; fn(q); return cv; };
/** Bild auf Steinfarben runden, Ränder hart */
function flach(cv) {
  const q = cv.getContext("2d"), I = q.getImageData(0, 0, cv.width, cv.height), D = I.data, merk = new Map();
  for (let i = 0; i < D.length; i += 4) { if (D[i + 3] < 128) { D[i + 3] = 0; continue; } const k = (D[i] >> 2) << 12 | (D[i + 1] >> 2) << 6 | D[i + 2] >> 2; let best = merk.get(k); if (!best) { let bd = 1e9; for (const p of PAL) { const d = (p[0] - D[i]) ** 2 * 0.9 + (p[1] - D[i + 1]) ** 2 * 1.3 + (p[2] - D[i + 2]) ** 2 * 0.8; if (d < bd) { bd = d; best = p; } } merk.set(k, best); } D[i] = best[0]; D[i + 1] = best[1]; D[i + 2] = best[2]; D[i + 3] = 255; }
  q.putImageData(I, 0, 0); return cv;
}
const FUGE = "rgba(70,60,66,.62)", FEIN = "rgba(48,14,30,.44)";
function mosaik(c, s, colG) { // 0,0 = links oben im Bild
  const z = rng(77), ton = v => { const u = z(-1, 1); return u > 0 ? `rgba(255,250,225,${u * v})` : `rgba(30,10,50,${-u * v * 0.7})`; };
  const stein = (q, p, f, b, v) => { q.beginPath(); p(q); q.fillStyle = ton(v); q.fill(); strich(q, b, f); };
  // Grund: ruhige Reihen in Türkis, Terrakotta unten, eine Sonne hinter dem Schützen
  c.fillStyle = lin(c, 0, YB, [[0, "#1f9aa0"], [1, "#5cc9bf"]]); c.fillRect(0, 0, PB, PH); c.fillStyle = TERR; c.fillRect(0, YB - 8, PB, PH); c.fillStyle = TERRD; c.fillRect(0, YB - 8, PB, 7);
  const Y = (x, j) => j * 28 + Math.sin(x * 0.011 + j * 0.8) * 3.5;
  for (let j = -1; j < PH / 28 + 1; j++) { let x = -z(0, 26), a0 = z(-3, 3); while (x < PB) { const x1 = x + z(28, 42), a1 = z(-3, 3), A = x, b0 = a0; stein(c, q => { q.moveTo(A + b0, Y(A, j)); q.lineTo(x1 + a1, Y(x1, j)); q.lineTo(x1 - a1, Y(x1, j + 1)); q.lineTo(A - b0, Y(A, j + 1)); q.closePath(); }, FUGE, 2.6, 0.2); x = x1; a0 = a1; } }
  const ringe = (q, mx, my, R0, f, b, v, br = 27) => { let r = R0[0]; for (const r1 of R0.slice(1)) { const m = Math.max(3, Math.round((r + r1) / 2 * TAU / br)), d = z(0, 1); for (let i = 0; i < m; i++) { const a = (i + d) / m * TAU, e = (i + 1 + d) / m * TAU, r0 = r; stein(q, p => { p.arc(mx, my, r1, a, e); p.arc(mx, my, Math.max(0.1, r0), e, a, true); p.closePath(); }, f, b, v); } r = r1; } };
  const [sm, gm] = MITTE; fleck(c, sm[0], sm[1], 136, 136, GOLD); fleck(c, sm[0], sm[1], 112, 112, "#ffe48a"); ringe(c, ...sm, [88, 112, 136], FUGE, 2.6, 0.2);
  /** Einlage: cv flach, netz zeichnet Fugen, glatt sind Kreise ohne Fugen (Augen, Mund) */
  const einlage = (malen, netz, glatt = [], rand = 6) => {
    const cv = flach(blatt(malen)), um = blatt(q => { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(cv, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#1c1233"; q.fillRect(0, 0, cv.width, cv.height); q.restore(); });
    for (let i = 0; i < 24; i++) { const w = i / 24 * TAU; c.drawImage(um, Math.cos(w) * rand, Math.sin(w) * rand, PB, PH); }
    c.drawImage(cv, 0, 0, PB, PH);
    const L0 = blatt(q => { netz(q); q.globalCompositeOperation = "destination-out"; q.fillStyle = "#000"; for (const [x, y, r] of glatt) { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } q.globalCompositeOperation = "destination-in"; q.drawImage(cv, 0, 0, PB, PH); }); c.drawImage(L0, 0, 0, PB, PH);
  };
  const dreh = ([mx, my], w, P) => P.map(([u, v, r]) => [mx + (u * Math.cos(w) - v * Math.sin(w)) * HA, my + (u * Math.sin(w) + v * Math.cos(w)) * HA, r * HA]), kopfringe = [18, 42, KR - 20, KR + 8, KR + 34, KR + 60];
  // Erdmännchen ganz außen
  const EH = [EX + 2, YB + 2 - 104 * 1.32];
  einlage(q => at(q, EX, YB + 2, 0, 1.32, () => erdmann(q, { arm: [[36, -74], [-24, -50]], lupe: 1, lw: 0.36, blick: 1 })), q => { ringe(q, ...EH, [36, 58], FEIN, 2, 0.1, 24); for (let y = YB - 100; y < YB + 10; y += 22) { q.beginPath(); q.moveTo(EX - 90, y); q.quadraticCurveTo(EX, y + 12, EX + 60, y); strich(q, 2, FEIN); } }, [[EX + 69, YB - 152, 50]], 5);
  // Gegner
  einlage(q => at(q, GX, YB, 0, HA, () => verdutzt(q, s.gegner, colG, 1)), q => ringe(q, ...gm, kopfringe, FEIN, 2, 0.1, 30), dreh([GX, YB], 0.13, [[-14, -7, 25], [2, -7, 23], [-24, -58, 18], [8, -58, 18], [-8, -28, 13]]));
  // Schütze mit schmalem Goldlorbeer über dem roten Stirnband
  einlage(q => imSchuetzen(q, () => { drawHead(q, s.ch, 0, -55, 55, { dir: 1, mood: "", look: 0, t: 1 }); for (let i = 0; i < 9; i++) { const w = -2.98 + i * 0.35, x = Math.cos(w) * 52, y = -84 + Math.sin(w) * 34; for (const f of [-1, 1]) shape(q, ell(x + Math.cos(w) * f * 6, y + Math.sin(w) * f * 6, 9.5, 4.2, w + Math.PI / 2 + f * 0.55), f > 0 ? "#ffd23c" : "#ffe48a", "#4a2620", 2.6); } }), q => ringe(q, ...sm, kopfringe, FEIN, 2, 0.1, 30), dreh([SX, YB - 8 * HA], -0.3, [[-7, -56, 14], [23, -56, 14], [8, -32, 13]]));
  einlage(q => imSchuetzen(q, () => drawWornShoe(q, undefined, 58, -14, 28, 1, s.col, -0.6, 1)), q => ringe(q, SCHUH[0] - 40, SCHUH[1] + 40, [40, 62, 84, 106], FEIN, 2, 0.1, 30));
  einlage(q => { shape(q, ell(BXX, 150, 45), "#fffaf0", null); drawBall(q, "klassik", BXX, 150, 41, 0.3); }, () => {});
}
const umriss = q => { const x = -BB / 2, y = -HH; q.moveTo(x + 8, y); q.lineTo(BB / 2 - 170, y); q.lineTo(BB / 2 - 146, y + 42); q.lineTo(BB / 2 - 102, y + 36); q.lineTo(BB / 2 - 78, y + 80); q.lineTo(BB / 2 - 30, y + 78); q.lineTo(BB / 2, y + 128); q.lineTo(BB / 2, -8); q.lineTo(BB / 2 - 8, 0); q.lineTo(x + 8, 0); q.lineTo(x, -8); q.lineTo(x, y + 8); q.closePath(); };
const eckstueck = q => { const x = BB / 2, y = -HH; q.moveTo(x - 168, y); q.lineTo(x - 8, y); q.lineTo(x, y + 8); q.lineTo(x, y + 124); q.lineTo(x - 29, y + 75); q.lineTo(x - 76, y + 77); q.lineTo(x - 100, y + 33); q.lineTo(x - 144, y + 39); q.closePath(); };
/** Rand und Bild; pfad: ganze Tafel oder nur das abgebrochene Eckstück */
function tafel(c, s, colG, pfad = umriss) {   // 0,0 = Mitte unten
  const v = pfad === umriss ? 13 : 5; c.save(); c.translate(-v, v); shape(c, pfad, ELFD, INK, 9); c.restore(); shape(c, pfad, "#94705a", INK, 9);
  inside(c, pfad, () => {
    const x0 = -BB / 2, y0 = -HH, stein = (P, col) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); };
    // Zickzackband aus großen Dreiecken
    const e = 2; const zick = (len, k, setz) => { const b = len / k; for (let i = 0; i <= k; i++) { setz([[i * b + e, R - 4], [(i + 0.5) * b, 5 + e], [(i + 1) * b - e, R - 4]], i % 2 ? TERR : TUERD); setz([[(i - 0.5) * b + e + 1, 4], [(i + 0.5) * b - e - 1, 4], [i * b, R - 6 - e]], ELF); } };
    zick(BB, 22, (P, col) => { stein(P.map(([x, y]) => [x0 + x, y0 + y]), col); stein(P.map(([x, y]) => [x0 + x, -y]), col); });
    c.fillStyle = "#94705a"; c.fillRect(x0, y0 + R, R, PH); c.fillRect(-x0 - R, y0 + R, R, PH); zick(PH, 8, (P, col) => { stein(P.map(([x, y]) => [x0 + y, y0 + R + x]), col); stein(P.map(([x, y]) => [-x0 - y, y0 + R + x]), col); });
    c.fillStyle = "#94705a"; c.fillRect(-PB / 2 - 3, y0 + R - 3, PB + 6, PH + 6);
    inside(c, q => q.rect(-PB / 2, y0 + R, PB, PH), () => { c.translate(-PB / 2, y0 + R); mosaik(c, s, colG); });
  });
  shape(c, pfad, null, INK, 8);
}
// ---------- Grabung ----------
function mast(c, x, h) { for (const [a, b] of [[-46, -4], [40, 4]]) { c.beginPath(); c.moveTo(x + a, 4); c.lineTo(x + b, -h); strich(c, 27, INK); strich(c, 17, HOLZ); c.beginPath(); c.moveTo(x + a - 3, 0); c.lineTo(x + b - 3, -h); strich(c, 5, HOLZL); } c.beginPath(); c.moveTo(x - 32, -h * 0.35); c.lineTo(x + 28, -h * 0.35); strich(c, 21, INK); strich(c, 12, HOLZD); }
function seil(c, x0, y0, x1, y1, faser, t) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); strich(c, 16, INK); strich(c, 8, SANDL); c.save(); c.setLineDash([5, 8]); strich(c, 8, SANDD); c.restore();
  if (faser) { const mx = mix(x0, x1, 0.5), my = mix(y0, y1, 0.5); fleck(c, mx, my, 5, 9, INK); c.beginPath(); for (const [a, b] of [[-26, -16], [-30, 4], [27, -14], [30, 6], [-18, 20], [20, 22]]) { c.moveTo(mx, my); c.quadraticCurveTo(mx + a * 0.6, my + b * 0.2, mx + a + Math.sin(t * 18 + a) * 2, my + b); } strich(c, 9, INK); strich(c, 4, SANDL); }
}
/** Sandhaufen mit weicher Kuppe */
function haufen(c, x, b, h, z = 0, y0 = 9) { if (h < 2) return; form(c, q => { q.moveTo(x - b, y0); q.bezierCurveTo(x - b * 0.62, y0 - h * 0.1, x - b * 0.42 + z, y0 - h, x + z, y0 - h); q.bezierCurveTo(x + b * 0.42 + z, y0 - h, x + b * 0.62, y0 - h * 0.1, x + b, y0); q.closePath(); }, SAND, () => { fleck(c, x + z - b * 0.08, y0 - h, b * 0.36, h * 0.34, SANDL); fleck(c, x + b * 0.1, y0 + 3, b, h * 0.3, SANDD); const g = rng((b | 0) + 7); for (let i = 0; i < b / 26; i++) fleck(c, x + g(-b * 0.55, b * 0.55), y0 - g(4, h * 0.6), 4, 3, SANDD); }); }
function pinsel(c, w) { at(c, 0, 0, w, 1, () => { form(c, box(-5, -12, 10, 46, 5), TERR, null, 4); form(c, box(-12, 30, 24, 12, 3), GOLD, null, 4); form(c, q => { q.moveTo(-11, 42); q.lineTo(-14, 64); q.quadraticCurveTo(0, 72, 14, 64); q.lineTo(11, 42); q.closePath(); }, ELF, () => fleck(c, 7, 60, 7, 16, ELFD), 4); }); }

export default {
  name: "Uraltes Mosaik", satz: "Ein uraltes Bild wird ausgegraben. Darauf ist genau dieses Tor.",
  momente: [0.32, 0.66, 1.18],
  szene: {
    dur: K.ENDE, still: 1.18, hoch: 590, ball: true, react: { opp: "moWeg", me: "moWeg" }, reaktionen: { moWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s) { saal(c, smooth((s.t - 0.78) / 0.14) * aus(s, 0.18)); },
    front(c, s, a) {
      const t = s.t, weg = aus(s, 0.15), colG = [COL.p1, COL.p2][1 - s.i], an = back(t / 0.18) * weg, dreh = smooth((t - 0.36) / 0.2), zieh = smooth((t - 0.38) / 0.36), hoch = back((t - 0.76) / 0.2), pend = clamp((t - 0.9) / 0.4, 0, 1);
      const ty = mix(mix(mix(330, 214, back(t / 0.24)), 30, zieh), UNTEN, hoch), rot = mix(0.52, 0, dreh) + Math.sin(clamp((t - 0.56) / 0.2, 0, 1) * Math.PI) * 0.035 + Math.sin(pend * TAU * 1.2) * 0.012 * (1 - pend);
      einmal(s, "hub", 0.38, () => { a.shake(16); staub(s, a, X, 380, 22, "rgba(240,200,130,.8)"); }); einmal(s, "hoch", 0.8, () => { a.shake(14); staub(s, a, X, 380, 16, "rgba(240,200,130,.7)"); });
      const licht = smooth((t - 0.86) / 0.12) * aus(s, 0.18), eck = (u, v) => [X + Math.cos(rot) * u - Math.sin(rot) * v, ty + Math.sin(rot) * u + Math.cos(rot) * v], S = [eck(-270, -HH + 6), eck(240, -HH + 6)], schau = clamp((t - 0.34) / 0.12, 0, 1);
      feld(c, s, () => {
        kegel(c, licht);
        c.translate(X, 0); c.scale(weg, weg); c.translate(-X, 0);
        form(c, ell(X, 8, 700 * clamp(an, 0, 1.04), 34), SAND, () => { fleck(c, X, 36, 700, 18, SANDD); fleck(c, X - 40, -12, 500, 10, SANDL); });
        const gr = smooth((t - 0.38) / 0.14); if (gr > 0) shape(c, ell(X, -4, 490 * gr, 16), "#4a2718", INK, L);
        // Gerüst: klappt beim Hochziehen auf, fährt nach dem Schriftzug aus
        const ge = back((t - 0.34) / 0.16), GH = mix(500, 700, hoch) * clamp(ge, 0, 1.05);
        if (ge > 0.02) { mast(c, X - 536, GH); mast(c, X + 536, GH); c.beginPath(); c.moveTo(X - 574, -GH); c.lineTo(X + 574, -GH); strich(c, 36, INK); strich(c, 25, HOLZ); c.beginPath(); c.moveTo(X - 570, -GH - 6); c.lineTo(X + 570, -GH - 6); strich(c, 6, HOLZL); for (const x of [-536, 536]) form(c, box(X + x - 16, -GH - 19, 32, 38, 6), SANDL, () => { c.beginPath(); for (let y = -14; y < 20; y += 9) { c.moveTo(X + x - 17, -GH + y + 5); c.lineTo(X + x + 17, -GH + y - 3); } strich(c, 3.4, SANDD); }, 4.5); }
        // Tafel steckt schräg im Sand, richtet sich auf und kommt an zwei Seilen aus der Grube
        c.save(); c.beginPath(); c.rect(-400, -1200, 2200, 1200); if (gr > 0.02) c.ellipse(X, -4, 490 * gr, 14, 0, 0, Math.PI); c.clip();
        if (schau > 0) S.forEach((e, i) => { const o = [X + (i ? 240 : -270), -GH + 8]; seil(c, o[0], o[1], mix(o[0], e[0], schau), mix(o[1], e[1], schau), false, t); });
        at(c, X, ty, rot, 1, () => blit(c, layer("mosaik-" + s.ch + s.gegner + s.i, -BB / 2 - 30, -HH - 10, BB / 2 + 20, 30, q => tafel(q, s, colG), 1.25)));
        if (schau > 0.9) for (const e of S) { form(c, box(e[0] - 18, e[1] - 17, 36, 32, 6), "#8b93a8", () => fleck(c, e[0], e[1] - 14, 18, 6, "#cfd6e6"), L); shape(c, ell(e[0], e[1] - 1, 5), INK, null); }
        c.restore();
        if (gr > 0) { c.beginPath(); c.ellipse(X, -4, 490 * gr, 16, 0, 0.02, Math.PI - 0.02); strich(c, L, INK); }
        // steinerner Schütze zwinkert dem echten zu
        const zw = smooth((t - 1.24) / 0.03) * (1 - smooth((t - 1.4) / 0.04));
        if (zw > 0.05) at(c, X, ty, rot, 1, () => { c.translate(-PB / 2, -HH + R); imSchuetzen(c, () => { shape(c, ell(22.5, -56, 13.5, 14.5 * zw), "#f5c799", "#8f5a3a", 2); c.beginPath(); c.arc(22.5, -54, 9, Math.PI * 1.1, Math.PI * 1.9); strich(c, 5, "#231a33"); }); });
        // Sandhügel: erst ein großer über dem Fund, dann weiche Haufen am Grubenrand
        const berg = clamp(an, 0, 1.05) * (1 - smooth((t - 0.37) / 0.16)); if (berg > 0.03) haufen(c, X + 60, 520 * (0.5 + berg * 0.5), 92 * berg, 120);
        const rand = smooth((t - 0.44) / 0.16); for (const [x, b, h] of [[-250, 190, 44], [40, 170, 34], [300, 170, 48]]) haufen(c, X + x, b, h * rand * (1 - smooth((t - 0.84) / 0.12)), 0, 16);
        for (const [x, b, h] of [[X + 704, 90, 40]]) haufen(c, x, b * an, h * an);

        // Schütze und Gegner: schauen erst zu, stehen dann genau unter ihrem Bild in derselben Haltung
        const p = back((t - 0.92) / 0.13) * smooth(weg * 3 - 2), lauf = smooth((t - 0.04) / 0.26), h = Math.abs(Math.sin(clamp((t - 0.04) / 0.26, 0, 1) * TAU)) * -24, g = 1.3, hin = smooth((t - 0.8) / 0.13), h2 = -Math.sin(hin * Math.PI) * 50;
        const sx = mix(mix(startX(s, s.i), X - 674, lauf), X - PB / 2 + SX, hin), gx = mix(mix(startX(s, 1 - s.i), X + 742, lauf), X - PB / 2 + GX, hin); for (const x of [sx, gx]) { if (licht > 0.02) K.glow(c, x, -20, 170, "255,240,180", 0.75 * licht); fleck(c, x, 9, 66, 10, "rgba(90,40,10,.35)"); }
        const hoehe = 8 + h + h2 - 14 * (1 - hin) * lauf;
        // Ball
        { const f = clamp((t - 0.02) / 0.3, 0, 1), bx = mix(mix(10, X - 768, eo(f)), X - PB / 2 + BXX, hin), y = mix(mix(-110, -30, Math.min(1, f * 1.6) ** 2), -96 + Math.sin(t * 8) * 2, p); fleck(c, bx, 9, 30, 6, "rgba(90,40,10,.35)"); drawBall(c, s.skin, bx, y, 34, p > 0 ? 0.3 : f * 6); }
        at(c, sx, hoehe, 0, g, () => schuss(c, s.ch, s.col, clamp(p, 0, 1.15), { look: p < 0.2 ? -0.7 : 0 })); at(c, gx, hoehe, 0, g, () => verdutzt(c, s.gegner, colG, clamp(p, 0, 1.15), { look: p < 0.2 ? Math.PI + 0.7 : Math.PI }));

        // Erdmännchen: pinseln hastig, dann steht eins mit Lupe unter seinem Bild, das andere bringt das fehlende Eckstück
        const wisch = Math.sin(t * 46), weit = eo((t - 0.36) / 0.18), bogen = -Math.sin(clamp((t - 0.36) / 0.18, 0, 1) * Math.PI) * 80, da = smooth((t - 0.88) / 0.1), sc = clamp(an, 0.01, 1.1), hin2 = smooth((t - 0.86) / 0.13), sprung = -Math.sin(hin2 * Math.PI) * 60;
        { const x = mix(mix(X - 410, X - 524, weit), X - PB / 2 + EX, hin2), y = mix(-8, 8, weit) + bogen + sprung; const A = da > 0 ? [mix(38, 36, da), mix(-52, -74, da)] : [38 + wisch * 14, -58];
          at(c, x, y, 0, 1.24 * sc, () => { erdmann(c, { arm: [A, [-24, -50]], ell: [[44, -58], [-36, -56]], blick: 1, tief: da > 0.5 ? (Math.sin(t * 11) > 0 ? -1 : 0.4) : t < 0.36 ? 1 : -1, lupe: da > 0.4 ? 2 : 0, lw: 0.36 }); if (weit < 0.5) at(c, ...A, 0, 1, () => pinsel(c, -0.6 + wisch * 0.3)); }); }
        { const x = mix(mix(X + 60, X + 566, weit), X + 704, hin2), y = mix(-64, -22, weit) + bogen, hopp = da > 0.5 ? -Math.abs(Math.sin(t * 12)) * 12 : 0, trag = smooth((t - 0.86) / 0.1);
          at(c, x, y + hopp, 0, 1.24 * sc, () => { c.scale(1, 1); c.save(); c.scale(-1, 1); const A = trag > 0 ? [mix(38, 30, trag), mix(-52, -146, trag)] : [38 - wisch * 14, -52], B = trag > 0 ? [mix(-26, -30, trag), mix(-50, -146, trag)] : [-26, -50]; erdmann(c, { arm: [A, B], ell: trag > 0.3 ? [[46, -100], [-46, -100]] : [[44, -60], [-36, -56]], blick: 1, tief: t < 0.36 ? 1 : -1, mund: da }); if (weit < 0.5) at(c, ...A, 0, 1, () => pinsel(c, -0.6 - wisch * 0.3)); c.restore();
            if (trag > 0.02) at(c, 0, -192, Math.sin(t * 12) * 0.03, trag, () => { const l = layer("eck-" + s.ch + s.gegner + s.i, BB / 2 - 190, -HH - 10, BB / 2 + 14, -HH + 150, q => tafel(q, s, colG, eckstueck), 1.25); c.translate(-BB / 2 + 72, HH - 66); blit(c, l); }); }); }
        // die Ecke blitzt auf
        if (t > 0.12 && t < 0.42) { const [ex, ey] = eck(-BB / 2 + 20, -HH + 20); for (const [dx, dy, g, o] of [[-6, -4, 62, 0], [78, -34, 34, 1], [-64, 66, 28, 2]]) { const q = g * smooth((t - 0.14 - o * 0.03) / 0.08) * (1 - smooth((t - 0.36) / 0.06)) * (0.9 + 0.1 * Math.sin(t * 16 + o)); if (q > 2) shape(c, K.star(ex + dx, ey + dy, q, q * 0.24, 4), "#fffbe0", INK, 4.5); } }
        // Sandspritzer beim Pinseln
        if (t < 0.4) for (let i = 0; i < 12; i++) { const o = (t * 4 + i * 0.37) % 1, l = i % 2, x = (l ? X - 20 : X - 370) + (l ? -1 : 1) * o * (40 + i * 9); shape(c, ell(x, -80 - Math.sin(o * Math.PI) * (60 + i * 7), 8 * (1 - o * 0.5)), SANDL, INK, 3); }
        // Blitz auf der frisch enthüllten Tafel
        const gl = (t - 0.9) / 0.22; if (gl > 0 && gl < 1) at(c, X, ty, rot, 1, () => inside(c, umriss, () => { const x = mix(-BB / 2 - 160, BB / 2 + 160, gl); c.fillStyle = "rgba(255,250,220,.3)"; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 90, 0); c.lineTo(x + 190, -HH); c.lineTo(x + 100, -HH); c.fill(); }));
      });
    },
  },
};
