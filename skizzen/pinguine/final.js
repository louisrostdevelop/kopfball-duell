// Pinguin-Rutschpartie: drei coole Renn-Pinguine springen über die Eisschanze und stecken kopfüber im Schnee; das Küken im
// Schwimmring segelt hinterher, landet auf den Füßen des Mittleren und fängt den Ball mit dem Kopf. Applaus mit den Füßen,
// dann rutschen die drei weg: Das Küken steht kurz in der Luft und plumpst hinterher
import { GOAL_W, INK, TAU, W, at, back, blit, clamp, drawBall, einmal, ell, eo, feld, glow, inside, layer, lin, mix, rng, rohr, shape, smooth, strich, welt } from "/skizzen/h.js";

const BLAU = "#2f4a8f", HELL = "#4a69b8", GELB = "#ffa21f", MATT = "#b7d2f2", TUCH = ["#ff4f5e", "#ffd23c", "#3fd58a"];
const AN = [0.35, 0.51, 0.67], FLUG = 0.25, HUT = 0.72, LAND = 0.92, BALL = 1.04, KLATSCH = 0.2, WEG = 1.3;   // Zeiten
const ZX = [104, -104, 0], ZY = [-60, -64, -44], ROT = [0.2, -0.24, 0.03];   // Einstich und Neigung der drei
const KANTE = 190, OBEN = -156, BREIT = 178;
/** Nachfedern nach einem Stoß zur Zeit z */
const feder = (t, z, ab = 11, w = 28) => (t > z ? Math.exp((z - t) * ab) * Math.cos((t - z) * w) : 0);
/** Mitte des Haufens. Fest in Welt-Maßen: s.gr wächst mit der Kamerafahrt, sonst wanderte der Haufen über die Spieler */
const mitte = s => s.ort / s.gr;
const platz = s => {
  const tor = s.dir > 0 ? GOAL_W : W - GOAL_W, last = x => s.pos.reduce((n, p) => n + Math.max(0, BREIT * s.ende + 112 - Math.abs((p - tor) * s.dir - x)), Math.abs(x - 740) * 0.04);
  return Array.from({ length: 32 }, (_, i) => 400 + i * 20).reduce((m, x) => (last(x) < last(m) ? x : m));
};
// Die Bahn liegt über Kopfhöhe: auch wer direkt am Tor steht, verdeckt den Absprung nicht
const steil = x => clamp((x - 30) / (KANTE - 30), 0, 1), bahn = x => 152 + 52 * steil(x) ** 2, kipp = x => -0.58 * steil(x);
const fuss = (c, x, y, rot, g, dick = g) => at(c, x, y, rot, g, () => shape(c, q => { q.moveTo(9, -7); q.lineTo(-22, -19); q.quadraticCurveTo(-37, -17, -29, -8); q.quadraticCurveTo(-44, 0, -29, 8); q.quadraticCurveTo(-37, 17, -22, 19); q.lineTo(9, 7); q.closePath(); }, GELB, INK, 4), dick);

/** Pinguin auf dem Bauch, Blick nach +x; 0,0 = Mitte unten */
function bauch(c, n, t, arm = 0) {
  const w = Math.sin(t * 24) * 0.12;
  fuss(c, -84, -46, 0.2 + w, 1); fuss(c, -86, -26, -0.1 - w, 1);
  blit(c, layer("pg-leib", -110, -100, 90, 8, k => {
    const leib = q => { q.moveTo(-96, -40); q.bezierCurveTo(-70, -88, 0, -94, 66, -74); q.lineTo(74, -8); q.bezierCurveTo(30, 6, -50, 4, -74, -10); q.quadraticCurveTo(-90, -20, -96, -40); q.closePath(); };
    shape(k, leib, BLAU, null);
    inside(k, leib, () => { shape(k, ell(6, 0, 92, 34, -0.04), "#fff", null); shape(k, ell(0, 6, 90, 15), "#cfdcf2", null); k.beginPath(); k.moveTo(-58, -70); k.quadraticCurveTo(-20, -84, 24, -78); strich(k, 7, HELL); });
    shape(k, leib, null, INK, 6);
  }));
  const f = Math.sin(t * 19) * 9; rohr(c, q => { q.moveTo(34, -78); q.quadraticCurveTo(4, -100 + f, -44, -92 - f); }, 14, TUCH[n]);
  at(c, 14, -48, 0.12 + arm + w * 0.6, 1, () => shape(c, q => { q.moveTo(8, -10); q.bezierCurveTo(-20, -20, -56, -12, -72, 6); q.quadraticCurveTo(-34, 18, 6, 10); q.closePath(); }, HELL, INK, 5));
  blit(c, layer("pg-kopf" + n, 10, -120, 135, 6, k => {
    const kopf = ell(68, -58, 40, 41);
    shape(k, ell(38, -48, 15, 38, 0.1), TUCH[n], INK, 5); shape(k, kopf, BLAU, null);
    inside(k, kopf, () => { shape(k, ell(90, -46, 34, 30), "#fff", null); shape(k, ell(60, -92, 24, 9, -0.1), HELL, null); });
    shape(k, kopf, null, INK, 6);
    shape(k, q => { q.moveTo(94, -52); q.quadraticCurveTo(122, -52, 127, -39); q.quadraticCurveTo(112, -28, 92, -32); q.closePath(); }, GELB, INK, 5);
    k.translate(68, -66); brille(k, TUCH[n]);
  }));
}
const brille = (k, col) => { k.beginPath(); k.moveTo(-36, 0); k.lineTo(10, 0); strich(k, 15, INK); strich(k, 7, col); for (const x of [30, 4]) { shape(k, ell(x, 0, 16, 15), "#ffe58a", INK, 5); shape(k, ell(x + 4, -5, 4, 5, 0.5), "#fff", null); } };

const strampeln = [
  t => [-0.72 + Math.sin(t * 15) * 0.1, 0.72 - Math.sin(t * 15) * 0.1, 14, 14],                                                      // gespreizt
  t => [-0.1 + Math.sin(t * 25) * 0.42, 0.16 - Math.sin(t * 25) * 0.42, 14 + Math.cos(t * 25) * 12, 14 - Math.cos(t * 25) * 12],   // zappelt
  t => [-0.2 + Math.sin(t * 20) * 0.12, 0.2 + Math.sin(t * 20) * 0.12, 18, 18],
];
/** Was von einem Pinguin aus dem Schnee ragt: Füße, Bauch, abgespreizte Flügel, Schal; 0,0 = Einstich. klatsch 0..1: vom Strampeln zum Fußapplaus */
function steiss(c, k, t, klatsch, traegt) {
  const takt = Math.abs(Math.sin((t - BALL - 0.07) / KLATSCH * Math.PI)), p = strampeln[k](t), seite = Math.sign(ZX[k]);
  if (!traegt) [-1, 1].forEach((f, i) => at(c, f * 24, -70, mix(p[i], f * (takt * 0.7 - 0.1), klatsch), 1, () => {
    const lang = mix(p[i + 2], 20, klatsch); rohr(c, q => { q.moveTo(0, 10); q.lineTo(0, -lang); }, 12, GELB); fuss(c, 0, -lang - 4, Math.PI / 2 + f * 0.08, 1.35, mix(1.35, 1.1, klatsch));
  }));
  if (klatsch === 1 && takt < 0.4) { c.beginPath(); for (const w of [-0.5, 0, 0.5]) { c.moveTo(Math.sin(w) * 78, -88 - Math.cos(w) * 72); c.lineTo(Math.sin(w) * 98, -88 - Math.cos(w) * 92); } strich(c, 13, INK); strich(c, 6, "#fff"); }
  const fluegel = f => at(c, f * 38, -26, 0, f, () => { c.rotate(-0.3 + Math.sin(t * 23 + k) * 0.3); shape(c, q => { q.moveTo(-8, -10); q.bezierCurveTo(16, -22, 44, -18, 56, 2); q.bezierCurveTo(40, 14, 14, 16, -6, 12); q.closePath(); }, HELL, INK, 5); }, 1);
  if (seite) fluegel(seite);
  blit(c, layer("pg-steiss" + k, -56, -96, 56, 40, q => {
    const l = u => { u.moveTo(-40, 34); u.bezierCurveTo(-54, -20, -50, -84, 0, -84); u.bezierCurveTo(50, -84, 54, -20, 40, 34); u.closePath(); };
    shape(q, l, BLAU, null); inside(q, l, () => {
      shape(q, u => { u.moveTo(-28, 40); u.bezierCurveTo(-38, -20, -34, -64, 0, -64); u.bezierCurveTo(34, -64, 38, -20, 28, 40); u.closePath(); }, "#fff", null);
      shape(q, ell(28, -6, 11, 46, 0.05), "#cfdcf2", null); q.beginPath(); q.moveTo(-34, -48); q.quadraticCurveTo(-26, -68, -8, -73); strich(q, 6, HELL);
      rohr(q, u => { u.moveTo(-54, -14); u.quadraticCurveTo(0, 2, 54, -14); }, 17, TUCH[k]);
    });
    shape(q, l, null, INK, 6);
  }));
}
/** Die Brille schaut aus dem Schnee: Da unten steckt der Kopf */
const guckt = (c, k, t) => at(c, 0, 20 + Math.sin(t * 21 + k * 2) * 1.5, Math.sin(t * 13 + k) * 0.1, 0.9, () => {
  rohr(c, q => { q.moveTo(-39, -5); q.quadraticCurveTo(0, 4, 39, -5); }, 8, TUCH[k]);
  for (const f of [-1, 1]) { shape(c, ell(f * 15, 0, 15, 14), "#ffe58a", INK, 5); shape(c, ell(f * 15 + 4, -5, 4, 5, 0.5), "#fff", null); }
});
/** Schalende flattert neben dem Hals; beim Mittleren ist dafür kein Platz */
const schal = (c, k, t) => { const f = Math.sign(ZX[k]); if (f) for (const d of [0, 1]) { const w = Math.sin(t * 17 + k * 2 + d) * 7; rohr(c, q => { q.moveTo(f * 34, -10); q.quadraticCurveTo(f * 48, 6 - d * 8 + w, f * (66 - d * 6), 12 - d * 20 - w); }, 11, TUCH[k]); } };
/** Beine und Füße des Mittleren unter dem Ring; druck > 0 biegt sie unter dem Gewicht. Die Zehen liegen vor dem Ring */
const beine = (c, y, druck) => { for (const f of [-1, 1]) rohr(c, q => { q.moveTo(f * 18, ZY[2] - 78); q.quadraticCurveTo(f * (50 + druck * 26), (y + ZY[2] - 78) / 2, f * 30, y + 12); }, 14, GELB); };
const zeh = q => {
  q.moveTo(-14, 2); q.quadraticCurveTo(20, -20, 58, -6); q.quadraticCurveTo(74, 4, 66, 18); q.quadraticCurveTo(56, 26, 46, 13); q.quadraticCurveTo(42, 32, 27, 27); q.quadraticCurveTo(18, 24, 18, 13); q.quadraticCurveTo(4, 26, -8, 17); q.quadraticCurveTo(-18, 10, -14, 2); q.closePath();
};
const zehen = (c, y, druck, t) => { for (const f of [-1, 1]) at(c, f * 24, y + 6, f * (0.1 + druck * 0.3 + Math.sin(t * 22) * 0.12), f, () => {
  shape(c, zeh, GELB, null); inside(c, zeh, () => shape(c, ell(14, -12, 60, 17, 0.12), "#d9780f", null)); shape(c, zeh, null, INK, 5);   // Schatten des Rings
}, 1); };

const haufen = q => {
  q.moveTo(-178, -8); q.bezierCurveTo(-184, -40, -160, -34, -150, -52); q.bezierCurveTo(-136, -80, -82, -36, -58, -62); q.bezierCurveTo(-42, -84, -28, -50, 0, -52);
  q.bezierCurveTo(28, -50, 42, -84, 58, -62); q.bezierCurveTo(82, -36, 136, -80, 150, -52); q.bezierCurveTo(160, -34, 184, -40, 178, -8);
  for (const [x, y] of [[134, 9], [78, 5], [24, 13], [-38, 7], [-98, 12], [-146, 6], [-178, -8]]) q.quadraticCurveTo(x + 34, y + 11, x, y);
  q.closePath();
};
const berg = () => layer("pg-haufen", -190, -92, 190, 24, q => {
  shape(q, haufen, "#fff", null);
  inside(q, haufen, () => {
    shape(q, u => { u.moveTo(-200, -14); u.bezierCurveTo(-146, -36, -112, 0, -72, -18); u.bezierCurveTo(-34, -34, -8, 2, 34, -16); u.bezierCurveTo(78, -34, 112, -2, 138, -30); u.quadraticCurveTo(156, -50, 150, -70); u.lineTo(210, -70); u.lineTo(210, 30); u.lineTo(-200, 30); u.closePath(); }, "#c3dbf8", null);
    shape(q, u => { u.moveTo(-200, 2); u.quadraticCurveTo(-78, -10, 26, 3); u.quadraticCurveTo(112, 8, 200, -22); u.lineTo(200, 30); u.lineTo(-200, 30); u.closePath(); }, "#94b8e8", null);
    q.beginPath(); for (const [x, y] of [[-146, -36], [-22, -34], [62, -40]]) { q.moveTo(x, y); q.quadraticCurveTo(x + 15, y + 10, x + 32, y); } strich(q, 6, MATT);
  });
  shape(q, haufen, null, INK, 6);
});
/** Schneekrone, die beim Einschlag hinter dem Pinguin aufspritzt */
const krone = () => layer("pg-krone", -112, -104, 112, 12, q => shape(q, u => {
  u.moveTo(-70, 8); u.quadraticCurveTo(-84, -30, -106, -44); u.quadraticCurveTo(-78, -50, -58, -34); u.quadraticCurveTo(-60, -70, -76, -92); u.quadraticCurveTo(-38, -84, -24, -48); u.lineTo(24, -48);
  u.quadraticCurveTo(38, -84, 76, -92); u.quadraticCurveTo(60, -70, 58, -34); u.quadraticCurveTo(78, -50, 106, -44); u.quadraticCurveTo(84, -30, 70, 8); u.closePath();
}, "#fff", INK, 6));
const brocken = () => layer("pg-brocken", -26, -26, 26, 26, q => { shape(q, u => { u.moveTo(-20, 4); u.bezierCurveTo(-24, -14, -8, -22, 4, -19); u.bezierCurveTo(20, -18, 25, 0, 17, 11); u.bezierCurveTo(8, 23, -16, 21, -20, 4); u.closePath(); }, "#fff", INK, 5); q.beginPath(); q.arc(0, 0, 11, 0.3, 1.9); strich(q, 5, MATT); });

/** Küken im Schwimmring; 0,0 = Füße. blick -1..1 = Kopfdrehung, dreh = Drehung des Rings, arm 0..1 = hoch, froh: Augen zu und Schnabel auf */
function kueken(c, { col, t, blick = 0, dreh = 0, arm, froh }) {
  const x = blick * 24, z = 1 - Math.abs(blick) * 0.25;
  const ring = (von, bis) => {
    c.beginPath(); c.ellipse(0, -30, 54, 15, 0, von, bis); c.lineCap = "round"; strich(c, 37, INK); strich(c, 27, "#fff"); c.lineCap = "butt";
    for (let k = 0; k < 6; k++) { const w = ((k / 6 * TAU - dreh) % TAU + TAU) % TAU, a = Math.max(von, w), b = Math.min(bis, w + 0.52); if (b > a) { c.beginPath(); c.ellipse(0, -30, 54, 15, 0, a, b); strich(c, 27, col); } }
    c.lineCap = "round";
  };
  const leib = q => { q.moveTo(-34, -6); q.bezierCurveTo(-52, -46, -46, -124, 0, -124); q.bezierCurveTo(46, -124, 52, -46, 34, -6); q.closePath(); };
  const arme = () => { for (const f of [-1, 1]) at(c, f * 30, -66, -f * (0.3 + arm * 1.75 + Math.sin(t * 17) * 0.2), 1, () => shape(c, q => { q.moveTo(-11, -4); q.bezierCurveTo(-17, 24, -8, 50, f * 5, 52); q.bezierCurveTo(15, 42, 15, 16, 11, -4); q.closePath(); }, "#93aedd", INK, 5)); };
  ring(Math.PI, TAU); for (const f of [-1, 1]) shape(c, ell(f * 17 + x * 0.3, -4, 19, 8), GELB, INK, 4);
  arme(); shape(c, leib, "#bccdf0", null);
  inside(c, leib, () => {
    for (const [dx, y, r] of [[0, -34, 31], [-15, -86, 20], [15, -86, 20]]) shape(c, ell(x + dx, y, r, r * 1.1), "#fff", null);
    shape(c, ell(-47, -50, 16, 70), "rgba(20,30,80,.16)", null);
  });
  shape(c, leib, null, INK, 6); c.beginPath(); for (const k of [-1, 1]) { c.moveTo(k * 30, -106); c.quadraticCurveTo(k * 38, -114, k * 46, -112); } strich(c, 4.5, INK);
  if (froh) { c.beginPath(); for (const f of [-1, 1]) { c.moveTo(x + (f * 17 - 9) * z, -86); c.quadraticCurveTo(x + f * 17 * z, -102, x + (f * 17 + 9) * z, -86); } strich(c, 6, INK); }
  else for (const f of [-1, 1]) { shape(c, ell(x + f * 16 * z, -91, 8 * z, 10), INK, null); shape(c, ell(x + f * 16 * z + 2, -95, 3), "#fff", null); }
  for (const f of [-1, 1]) shape(c, ell(x + f * 28 * z, -74, 7 * z, 6), "#ff8fa3", null);
  if (froh) { shape(c, q => { q.moveTo(x - 13, -76); q.quadraticCurveTo(x, -48, x + 13, -76); q.closePath(); }, "#c93a4e", INK, 4); }
  shape(c, q => { q.moveTo(x - 14 * z, -76); q.quadraticCurveTo(x, -92, x + 14 * z, -76); q.quadraticCurveTo(x, -68, x - 14 * z, -76); q.closePath(); }, GELB, INK, 4);
  ring(0, Math.PI);
}

/** Alles, was zum Haufen gehört: federt bei jedem Aufprall; am Ende verschluckt der Schnee erst die drei, dann Küken und Ball, und zerfällt */
function stapel(c, s, a) {
  const t = s.t, sitzt = t >= LAND, weg = t > WEG, klatsch = weg ? 0 : smooth((t - BALL) / 0.07), platt = clamp((t - 1.52) / 0.07, 0, 1);
  const sack = k => 215 * smooth((t - WEG - [0.03, 0.05, 0][k]) / 0.08), sturz = z => 340 * clamp((t - z) / 0.09, 0, 1) ** 2;
  let sq = (1 - back((t - 0.12) / 0.18)) * 0.9 + feder(t, LAND) * 0.2 + feder(t, BALL) * 0.08 + feder(t, WEG + 0.14) * 0.2 + platt * 0.97; for (const z of AN) sq += feder(t, z) * 0.13;
  sq = Math.min(0.97, sq);
  c.translate(mitte(s), 0);
  if (platt) { const r = rng(77); for (let i = 0, n = a.n(14); i < n; i++) { const u = r(-1, 1); at(c, u * (90 + platt * 130), -20 - Math.sin((platt * 0.75 + 0.1) * Math.PI) * r(30, 120), u * 6 + platt * 4, r(0.5, 1.1) * (1 - platt * 0.7), () => blit(c, brocken())); } }
  c.scale(1 + sq * 0.45 * (1 - platt), 1 - sq); shape(c, ell(6, 8, BREIT + 14, 17), "rgba(8,24,50,.32)", null);
  if (a.hi && sitzt && !weg) glow(c, 0, OBEN - 80, 175, "8,14,48", 0.75 * smooth((t - LAND) / 0.08) * smooth((WEG - t) / 0.08));   // dunkler Hof trennt das Küken von der Tribüne
  const druck = feder(t, LAND, 9, 25) + feder(t, BALL, 10, 28) * 0.5, hops = smooth((t - BALL) / 0.07) * smooth((WEG - t) / 0.05) * Math.abs(Math.sin((t - BALL - 0.07) / KLATSCH * Math.PI)), y = OBEN + druck * 24 - hops * 9;
  const einstich = (k, fn) => { const e = t - AN[k]; if (e >= 0) at(c, ZX[k], ZY[k] - 56 * Math.exp(-e * 20) * Math.cos(e * 24), ROT[k] * (1 + feder(t, AN[k], 7, 22)), 1.06, fn); };
  const spitze = () => {
    const wipp = Math.sin((t - LAND) * 13) * 0.1 * smooth((WEG + 0.04 - t) / 0.08);
    at(c, 0, y + sturz(WEG + 0.07), wipp, 1.08 * (1 + druck * 0.16), () => kueken(c, { col: s.col, t: weg ? t * 3 : t, arm: weg ? 1 : 0.85, froh: t > BALL + 0.05 && t < WEG + 0.04 }), 1.08 * (1 - druck * 0.2));
    if (t >= BALL) drawBall(c, s.skin, Math.sin(wipp) * 155 - wipp * 60, y - 156 + druck * 28 - Math.abs(Math.sin((t - BALL) * 14)) * (4 + 18 * Math.exp((BALL - t) * 7)) + sturz(WEG + 0.08), 25, wipp * 9);
    at(c, 0, sack(2), 0, 1, () => zehen(c, y, druck, t));
  };
  inside(c, q => q.rect(-400, -500, 800, 494), () => {
    AN.forEach((z, k) => { const e = (t - z) / 0.24; if (e > 0 && e < 1) at(c, ZX[k], -38 + e * e * 20, 0, 0.7 + eo(e * 2) * 0.25, () => blit(c, krone()), Math.sin(Math.sqrt(e) * Math.PI) * 1.25); });
    if (sitzt) at(c, 0, sack(2), 0, 1, () => beine(c, y, druck));
    AN.forEach((_, k) => at(c, 0, sack(k), 0, 1, () => einstich(k, () => { schal(c, k, t); steiss(c, k, t, k === 2 ? 0 : klatsch, k === 2 && sitzt); })));
    if (weg) spitze();
  });
  blit(c, berg()); AN.forEach((z, k) => { const g = Math.min(1, (t - z) / 0.08) * (1 - sack(k) / 215); if (g > 0) at(c, ZX[k], -46, 0, g, () => guckt(c, k, t)); });
  if (!sitzt || weg) return;
  const e = t - LAND;
  if (e < 0.22) { c.beginPath(); for (const f of [-1, 1]) for (const w of [-0.95, -0.6, -0.25]) { const r0 = mix(80, 150, eo(e / 0.12)), r1 = mix(112, 172, eo(e / 0.2)); c.moveTo(f * Math.cos(w) * r0, OBEN + Math.sin(w) * r0); c.lineTo(f * Math.cos(w) * r1, OBEN + Math.sin(w) * r1); } strich(c, 15, INK); strich(c, 7, "#fff"); }
  spitze();
}

const schanze = () => layer("pg-schanze", -170, -230, 250, 30, c => {
  const eis = q => {
    q.moveTo(-150, -146); q.lineTo(30, -146); q.quadraticCurveTo(120, -146, KANTE + 6, -196); q.quadraticCurveTo(KANTE - 14, -100, KANTE + 14, 4);
    q.lineTo(104, 4); q.bezierCurveTo(108, -108, -26, -108, -22, 4); q.lineTo(-150, 4); q.closePath();
  };
  shape(c, ell(40, 6, 200, 17), "rgba(8,24,50,.32)", null);
  shape(c, eis, lin(c, -190, 4, [[0, "#c9f1ff"], [0.55, "#8fd8f8"], [1, "#58aee6"]]), null);
  inside(c, eis, () => {
    // Schattenseite links, Laibung des Bogens, Blöcke mit Fuge und Glanz
    shape(c, q => { q.moveTo(-160, -150); q.lineTo(-20, -150); q.quadraticCurveTo(-70, -80, -40, 10); q.lineTo(-160, 10); q.closePath(); }, "rgba(40,110,190,.32)", null);
    c.beginPath(); c.moveTo(-22, 4); c.bezierCurveTo(-26, -108, 108, -108, 104, 4); strich(c, 30, "#4a9ddb");
    for (const [x, y, b, h] of [[126, -44, 74, 46], [116, -88, 40, 40], [160, -88, 40, 40], [66, -130, 52, 34], [122, -132, 66, 40], [8, -128, 54, 24], [-60, -128, 64, 34]]) {
      c.beginPath(); c.roundRect(x, y, b, h, 8); strich(c, 4, "#4fa6dd"); c.beginPath(); c.moveTo(x + 9, y + 18); c.quadraticCurveTo(x + 9, y + 9, x + 22, y + 9); strich(c, 5, "#f2fcff");
    }
    c.beginPath(); c.moveTo(KANTE - 4, -178); c.quadraticCurveTo(KANTE - 22, -96, KANTE + 4, 4); strich(c, 7, "#fff");
  });
  shape(c, eis, null, INK, 6);
  shape(c, q => {   // Schneekrone mit Zapfen; ihre Oberkante ist die Bahn
    q.moveTo(-150, -152); q.lineTo(30, -152); q.quadraticCurveTo(120, -152, KANTE, -206); q.quadraticCurveTo(KANTE + 24, -204, KANTE + 14, -184); q.lineTo(KANTE + 8, -158); q.lineTo(KANTE - 6, -176);
    for (const [x, y] of [[158, -142], [132, -150], [104, -118], [78, -134], [44, -128], [8, -136], [-34, -122], [-80, -136], [-150, -130]]) q.quadraticCurveTo(x + 16, y + 10, x, y);
    q.closePath();
  }, "#fff", INK, 5);
  c.beginPath(); c.moveTo(-140, -140); c.lineTo(30, -140); c.quadraticCurveTo(96, -140, 150, -164); strich(c, 6, MATT);
  for (const [x, b] of [[-60, 46], [120, 30], [206, 40]]) { shape(c, q => { q.moveTo(x - b, 10); q.bezierCurveTo(x - b, -14, x - b * 0.4, -10, x - b * 0.25, -20); q.bezierCurveTo(x + b * 0.2, -34, x + b * 0.5, -12, x + b * 0.7, -10); q.quadraticCurveTo(x + b, -6, x + b, 10); q.closePath(); }, "#fff", INK, 5); c.beginPath(); c.moveTo(x - b * 0.6, 3); c.lineTo(x + b * 0.65, 3); strich(c, 5, MATT); }
});

/** Anlauf auf der Schanze (hinter den Spielern) oder Flug (davor) */
function springer(c, s, flug) {
  const t = s.t, X = mitte(s);
  // Ball: liegt oben im Tor, dann rollt er dem Küken hinterher
  const ab = 0.8, b = (t - ab) / (BALL - ab), bx = Math.max(-30, KANTE + (t - ab) * 1220);
  if (b < 1 && b > 0 === flug) drawBall(c, s.skin, b > 0 ? mix(KANTE, X, b) : bx, b > 0 ? mix(-231, OBEN - 156, b) - Math.sin(b * Math.PI) * 26 : -27 - bahn(bx) * eo(t / 0.2), 27, t * 9);
  AN.forEach((z, k) => {
    const f = (t - z) / FLUG + 1; if (f >= 1 || f > 0 !== flug) return;
    if (flug) return at(c, mix(KANTE, X + ZX[k], 1 - (1 - f) ** 1.8), mix(-240, ZY[k] - 74, f) - Math.sin(f * Math.PI) * 74, mix(-0.58, 1.5, f ** 1.5), 1, () => { c.translate(0, 42); bauch(c, k, t + k, 0.5 * Math.sin(f * Math.PI)); });
    const x = KANTE + f * FLUG * 2600; if (x > -220) at(c, x, -bahn(x), kipp(x), 1, () => bauch(c, k, t + k));
  });
  const q = (t - LAND) / 0.26 + 1, x = q > 0 ? mix(KANTE, X, q) : KANTE + q * 640;
  if (q < 1 && q > 0 === flug && x > -140) at(c, x, q > 0 ? mix(-204, OBEN, q) - Math.sin(q * Math.PI) * 32 : -bahn(x), q > 0 ? 0.3 * Math.sin(q * TAU - 0.8) : kipp(x) * 0.4, 1.05, () => kueken(c, { col: s.col, t: t * 2, blick: 0.75 * (1 - clamp(q, 0, 1)), dreh: t * 14, arm: 0.55 }));
}

export default {
  dur: 1.6, still: 1.2, hoch: 452, ball: true, react: { opp: ["schnee", HUT] },
  start(s, a) { a.shake(10); s.ort = platz(s); },
  // Schanze und Haufen bleiben hinter den Spielern: niemand wird verdeckt
  back(c, s, a) {
    const t = s.t, rein = back(t / 0.2), raus = clamp((t - 0.86) / 0.18, 0, 1) ** 2;
    feld(c, s, () => { if (raus < 1) at(c, -420 * (1 - rein + raus), 0, 0, 1, () => blit(c, schanze())); springer(c, s, false); });
    if (t > 0.12) feld(c, s, () => stapel(c, s, a));
  },
  front(c, s, a) {
    const t = s.t;
    AN.forEach((z, k) => einmal(s, "an" + k, z, () => a.shake(10)));
    einmal(s, "oben", LAND, () => a.shake(15));
    // Ein Klumpen vom zweiten Einschlag fliegt zum Gegner (Welt-Maße, weil dessen Kopf nicht mitskaliert)
    const f = (t - AN[1]) / (HUT - AN[1]), von = welt(s, mitte(s) + ZX[1], -90), zu = welt({ ...s, gr: 1 }, 0, -112);
    if (f > 0 && f < 1) at(c, mix(von.x, s.pos[1 - s.i], f), mix(von.y, zu.y, f) - Math.sin(f * Math.PI) * 85, f * 7, mix(0.8, 1.5, f), () => blit(c, brocken()));
    feld(c, s, () => springer(c, s, true));
  },
};

/** Der Klumpen sitzt als Schneemütze; der Gegner guckt verdutzt nach oben */
export const react = { schnee: (p, r, k, e) => {
  const sq = Math.exp(-k * 9) * Math.cos(k * 26);
  return { mood: "verdutzt", dy: Math.max(0, sq) * 9, front: c => {
    c.globalAlpha *= k < 0.5 ? 1 : e; c.lineJoin = "round";
    at(c, p.x, p.y - r * 0.8 + Math.max(0, sq) * 9, -p.dir * 0.08, r * (1 + sq * 0.3), () => shape(c, q => { q.moveTo(-0.8, 0.1); q.bezierCurveTo(-0.95, -0.4, -0.5, -0.62, -0.22, -0.56); q.bezierCurveTo(0, -0.86, 0.42, -0.72, 0.46, -0.5); q.bezierCurveTo(0.86, -0.5, 0.92, -0.1, 0.8, 0.1); q.quadraticCurveTo(0.62, 0.24, 0.46, 0); q.quadraticCurveTo(0.22, 0.16, 0, 0); q.quadraticCurveTo(-0.24, 0.18, -0.46, 0); q.quadraticCurveTo(-0.66, 0.26, -0.8, 0.1); q.closePath(); }, "#fff", INK, 4 / r), r * (1 - sq * 0.4));
  } };
} };

export const ton = ({ osc, noise }) => {
  noise(0.4, 0.22, "highpass", 2400, 0.7, 0, 5200);
  AN.forEach((z, k) => { osc("triangle", 420 + k * 90, 900 + k * 120, 0.16, 0.1, z - FLUG); osc("sine", 190 + k * 45, 60, 0.15, 0.6, z); noise(0.16, 0.4, "lowpass", 1300, 0.8, z, 300); });
  osc("sine", 1500, 520, 0.25, 0.16, LAND - 0.26); osc("triangle", 180, 620, 0.2, 0.4, LAND);
  osc("sine", 880, 660, 0.09, 0.35, BALL); [784, 1046].forEach((f, i) => osc("triangle", f, f, 0.18, 0.16, BALL + 0.07 + i * 0.09));
  for (const z of [BALL + 0.07, BALL + 0.07 + KLATSCH]) noise(0.06, 0.35, "bandpass", 1500, 1.2, z);   // Fußapplaus im Takt von steiss()
  [0, 0.03, 0.05].forEach((z, k) => osc("sine", 420 + k * 90, 150, 0.07, 0.4, WEG + z));
  osc("sine", 1300, 240, 0.1, 0.25, WEG + 0.06); osc("sine", 170, 60, 0.12, 0.55, WEG + 0.15); noise(0.12, 0.35, "lowpass", 1500, 0.8, WEG + 0.15, 400);
};
