// Phönix „Feuerritt“: Das Tor lodert auf, der Phönix schießt aus den Flammen und steht mit gewaltigen Flammenflügeln in der
// Luft. Auf seinem Rücken jubelt der Torschütze, in den Krallen glüht der Ball. Eine brennende Feder landet im Haar des
// Gegners und verpufft zu Asche. Aus der Asche schlüpft ein Phönixküken und saust dem großen Vogel nach.
import { ENDE, INK, L, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rand, rohr, shape, smooth, star, strich, welt, zungen } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

/** Feuer von außen nach innen; der Vogel ist immer rot und gold, die Teamfarbe tragen Schal und Reiter */
const FEUER = ["#d81f3c", "#ff6a1c", "#ffc02b", "#fff6c4"], LEIB = "#ee3a20", LICHT = "#ff8a3c", DUNKEL = "#a5143a", GOLD = "#ffc727", GOLD_H = "#fff3b0";
/** Schweif eine Stufe dunkler, damit sich Feder, Küken und Spieler davor abheben */
const GLUT = ["#86103a", "#c92a2c", "#f5762a"];

/** Kurve aus Stützstellen [Zeit, Wert], dazwischen weich überblendet */
const kurve = l => t => {
  let k = 0; while (k < l.length && l[k][0] <= t) k++;
  return !k ? l[0][1] : k === l.length ? l[k - 1][1] : mix(l[k - 1][1], l[k][1], smooth((t - l[k - 1][0]) / (l[k][0] - l[k - 1][0])));
};
/** Uhr: Feder löst sich, landet, verpufft, Küken schlüpft, Phönix schießt davon, Küken hinterher; STILL ist das Standbild */
const AN = 0.4, LANDET = 0.76, PUFF = 0.92, KUEKEN = 1.03, AB = 1.24, FORT = 1.36, STILL = 1.17;
/** Flügelschlag: 1 hoch, -1 unten */
const schlag = kurve([[0.2, 0.3], [0.42, -0.9], [0.63, 0.7], [0.83, -0.5], [1.04, 0.62], [1.2, 0.8], [1.3, -0.6]]);
/** 1: Flügel nach hinten angelegt wie ein Pfeil, 0: offen */
const falte = kurve([[0.17, 1], [0.34, 0], [AB - 0.04, 0], [AB + 0.08, 1]]);

/** Weicht nach unten aus: dem großen Kopf im Band, dann vor dem Abflug ducken */
const tiefe = kurve([[0.3, 0], [0.42, 16], [0.7, 16], [0.95, 0], [AB - 0.1, 0], [AB, 24], [AB + 0.1, 32]]);
const neigung = kurve([[0.1, -0.2], [0.24, 0.12], [0.46, 0.03], [0.86, -0.05], [1.12, 0.02], [AB, -0.06], [AB + 0.12, 0.36]]);

/** Flugbahn der Brust: flach aus dem Tor zum Platz X, dort im Takt der Flügel wippen, ducken und unter dem Band davonschießen.
 *  X steht in Welteinheiten, damit der Vogel bei fahrender Kamera neben den Spielern bleibt */
function lage(s, t) {
  const k = eo((t - 0.08) / 0.36), r = 1 - k, ab = Math.max(0, t - AB), X = s.X / s.gr, b = (p1, p2, p3, p4) => p1 * r ** 3 + 3 * p2 * r * r * k + 3 * p3 * r * k * k + p4 * k ** 3;
  const steht = smooth((t - 0.3) / 0.2);
  return {
    x: b(-60, 200, X * 0.7, X) + (t - 0.8) * 30 * steht + ab ** 3 * 84000,
    y: b(-60, -120, -215, -178) + schlag(t - 0.05) * 11 * steht + tiefe(t) - ab * ab * 1200,
    rot: neigung(t),
    g: mix(0.4, 1, back((t - 0.06) / 0.3)),
  };
}

// ---------- Flügel ----------
/** Drei Lagen Flammenfedern als Pfade, Schulter bei 0,0, zeigt nach rechts; an: Winkel des angelegten Flügels */
function fluegelPfade(t, an) {
  const auf = schlag(t), spaet = schlag(t - 0.05), zu = falte(t);
  const w1 = mix(-0.3 - auf * 0.42, an - 0.3, zu), w2 = mix(0.02 - spaet * 0.5, an, zu), spitze = mix(-0.06 - spaet * 0.52, an + 0.05, zu), innen = mix(1.72, an + 0.22, zu), kurz = mix(1, 0.62, zu) - Math.sin(zu * Math.PI) * 0.5;
  const E = [Math.cos(w1) * 104 * kurz, Math.sin(w1) * 104 * kurz], H = [E[0] + Math.cos(w2) * 128 * kurz, E[1] + Math.sin(w2) * 128 * kurz];
  const ort = u => (u < 0.45 ? [E[0] * u / 0.45, E[1] * u / 0.45] : [mix(E[0], H[0], (u - 0.45) / 0.55), mix(E[1], H[1], (u - 0.45) / 0.55)]);
  const kiele = new Path2D(), lagen = [[9, 1, 0], [6, 0.66, 1], [4, 0.36, 2]].map(([n, lang, nr]) => {
    const p = new Path2D(), feder = Array.from({ length: n }, (_, j) => {
      const q = j / (n - 1), [x, y] = ort(1 - q * 0.94), w = mix(spitze, innen, q ** 0.85), l = mix(238, 128, q ** 0.7) * lang * kurz * (1 + 0.05 * Math.sin(t * 13 + j * 1.9 + nr));
      return { ort: (v, seite) => [x + Math.cos(w) * l * v - Math.sin(w) * l * seite, y + Math.sin(w) * l * v + Math.cos(w) * l * seite] };
    });
    p.moveTo(0, -8); p.quadraticCurveTo(E[0], E[1] - 10, H[0], H[1] - 6); p.quadraticCurveTo(...feder[0].ort(0.6, -0.13), ...feder[0].ort(1, -0.06));
    feder.forEach((f, j) => {
      if (!nr) { kiele.moveTo(...f.ort(0.62, -0.05)); kiele.quadraticCurveTo(...f.ort(0.8, -0.07), ...f.ort(0.9, -0.06)); }
      if (j === n - 1) return;
      const g = feder[j + 1], a = f.ort(0.7, 0.06), b = g.ort(0.7, -0.06), kerbe = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      p.quadraticCurveTo(...f.ort(0.84, 0.1), ...kerbe); p.quadraticCurveTo(...g.ort(0.86, -0.17), ...g.ort(1, -0.06));
    });
    p.quadraticCurveTo(...feder[n - 1].ort(0.6, 0.2), -6, 26); p.closePath();
    return p;
  });
  // Arm: breit in der Schulter, läuft auf der Flügelkante spitz aus; licht: heller Streif darauf
  const S = [mix(E[0], H[0], 0.93), mix(E[1], H[1], 0.93) - 5], sichel = (oben, unten, y0, y1) => { const p = new Path2D(); p.moveTo(-6, y0); p.quadraticCurveTo(E[0], E[1] + oben, ...S); p.quadraticCurveTo(E[0] * 0.9, E[1] * 0.9 + unten, -6, y1); p.closePath(); return p; };
  return { lagen, kiele, arm: sichel(-13, 17, -24, 30), licht: sichel(-9, 2, -15, -1) };
}
function fluegel(c, { lagen, kiele, arm, licht }) {
  c.lineWidth = 13; c.strokeStyle = INK; c.stroke(lagen[0]);
  lagen.forEach((p, k) => { c.fillStyle = FEUER[k]; c.fill(p); if (!k) { c.lineWidth = 7; c.strokeStyle = FEUER[1]; c.stroke(kiele); } });
  c.lineWidth = 8; c.strokeStyle = INK; c.stroke(arm); c.fillStyle = LEIB; c.fill(arm); c.fillStyle = LICHT; c.fill(licht);
}

// ---------- Schweif und Feuerspur ----------
/** Flammenbänder: je Band Punkte { x, y, b halbe Breite }; innere Lagen schmaler und kürzer */
function baender(c, l, tone) {
  const pfad = (kb, ende) => {
    c.beginPath();
    for (const p of l) {
      const n = Math.max(2, Math.round((p.length - 1) * ende)), seite = f => p.slice(0, n + 1).map((q, k) => { const v = p[Math.max(0, k - 1)], w = p[Math.min(p.length - 1, k + 1)], d = Math.hypot(w.x - v.x, w.y - v.y) || 1, b = k === n ? 0 : q.b * kb * f; return [q.x - (w.y - v.y) / d * b, q.y + (w.x - v.x) / d * b]; });
      const pt = [...seite(1), ...seite(-1).reverse().slice(1)]; c.moveTo(...pt[0]);
      for (let k = 1; k < pt.length - 1; k++) { if (k === n) c.lineTo(...pt[k]); else c.quadraticCurveTo(...pt[k], k === n - 1 ? pt[k][0] : (pt[k][0] + pt[k + 1][0]) / 2, k === n - 1 ? pt[k][1] : (pt[k][1] + pt[k + 1][1]) / 2); }
      c.lineTo(...pt.at(-1)); c.closePath();
    }
  };
  pfad(1, 1); strich(c, 12, INK);
  tone.forEach((f, k) => { pfad([1, 0.62, 0.28][k], [1, 0.9, 0.78][k]); c.fillStyle = f; c.fill(); });
}
/** Schweiffedern: jeder Punkt hinkt der Flugbahn nach. Zur Pointe schwenken sie nach oben, weg vom Küken; beim Abflug liegen sie eng hinter dem Leib */
const schweif = (s, t) => { const eng = smooth((t - AB) / 0.08), hoch = 0.24 * smooth((t - 0.8) / 0.25); return [[-0.2, 310], [-0.01, 410], [0.18, 430], [0.37, 340]].map(([w, lang], i) => Array.from({ length: 8 }, (_, k) => {
  const q = k / 7, p = lage(s, t - q * mix(0.12, 0.012, eng)), l = q * lang * smooth((t - 0.1) / 0.4) * mix(1, 0.62, eng), v = mix(w + hoch, (w - 0.08) * 0.5 - 0.06, eng);
  return { x: p.x - Math.cos(p.rot) * 30 * eng - Math.sin(p.rot) * 56 * p.g - Math.cos(v) * l, y: p.y + Math.cos(p.rot) * mix(56, 20, eng) * p.g - Math.sin(v) * l + (Math.sin(t * 9 - q * 5 + i * 1.3) * 24 * q - q * q * 26) * (1 - eng * 0.7), b: (7 + 21 * Math.sin(q * 2.6) ** 2 * (0.7 + q * 0.5)) * p.g };
})); };
/** Schmuckaugen auf den Schweifspitzen, wie beim Pfau */
function augen(c, l) {
  for (const [r, f] of [[13, INK], [9, GOLD], [4.5, FEUER[0]]]) { c.beginPath(); for (const p of l) { const x = mix(p[5].x, p[6].x, 0.3), y = mix(p[5].y, p[6].y, 0.3), w = Math.atan2(p[6].y - p[5].y, p[6].x - p[5].x); c.moveTo(x + Math.cos(w) * r * 1.5, y + Math.sin(w) * r * 1.5); c.ellipse(x, y, r * 1.5, r, w, 0, TAU); } c.fillStyle = f; c.fill(); }
}
/** Feuerspur entlang der letzten 0,2 s Flugbahn, beim Abflug länger als der Vogel; breit 0 bis 1 */
const spur = (s, t, breit) => [Array.from({ length: 10 }, (_, k) => { const q = k / 9, p = lage(s, t - q * (t > 1 ? 0.16 : 0.2)); return { x: p.x, y: p.y, b: breit * Math.sqrt(1 - q) * Math.min(1, 0.3 + q * 4) * (t > 1 ? 118 : 82) * (1 + 0.28 * Math.sin(k * 2.4 - t * 30)) }; })];

// ---------- Leib, Kopf, Reiter ----------
/** Rumpf und geschwungener Hals in einem Umriss; stolze Brust nach rechts, der Kopf sitzt bei HALS */
const HALS = [140, -92];
const leib = c => blit(c, layer("phx-leib", -82, -132, 166, 94, k => {
  const w = q => { q.moveTo(120, -124); q.bezierCurveTo(80, -112, 66, -62, 14, -64); q.bezierCurveTo(-42, -72, -76, -40, -70, 6); q.bezierCurveTo(-64, 50, -34, 76, -4, 84); q.bezierCurveTo(42, 78, 80, 46, 82, 4); q.bezierCurveTo(83, -26, 108, -46, 156, -66); q.closePath(); };
  // Flammenlatz: folgt der Brust bis in den Hals, unten gezackt
  const latz = (b, h, f) => shape(k, q => { q.moveTo(136, -84); q.bezierCurveTo(74, -70 + b * 0.2, 28 - b, -46, 26 - b, h * 0.3); q.quadraticCurveTo(24 - b, h * 0.7, 30 - b * 0.6, h * 0.9); q.lineTo(30 - b * 0.42, h * 0.56); q.lineTo(26, h * 1.25); q.lineTo(30 + b * 0.42, h * 0.56); q.lineTo(36 + b * 0.6, h * 0.85); q.quadraticCurveTo(34 + b, h * 0.3, 36 + b, -10); q.bezierCurveTo(40 + b, -40, 106, -54, 150, -68); q.closePath(); }, f, null);
  shape(k, w, LEIB, null);
  inside(k, w, () => {
    k.fillStyle = DUNKEL; k.beginPath(); k.ellipse(-24, 88, 92, 46, 0.12, 0, TAU); k.fill();
    latz(52, 50, FEUER[1]); latz(39, 35, FEUER[2]); latz(23, 18, FEUER[3]);
    // Federschuppen auf der Flanke und Licht auf dem Nacken
    k.beginPath(); for (const [x, y] of [[-52, -8], [-34, 16], [-54, 28]]) { k.moveTo(x - 11, y - 8); k.quadraticCurveTo(x, y + 12, x + 11, y - 8); } strich(k, 6, DUNKEL);
    k.beginPath(); k.moveTo(112, -112); k.bezierCurveTo(80, -100, 62, -52, 14, -54); k.bezierCurveTo(-22, -60, -46, -48, -56, -26); strich(k, 9, LICHT);
  });
  shape(k, w, null, INK, L + 2);
}));
const TUCH = [30, 10, 13, 10, 13, 10, 60];
/** Fanschal in Teamfarbe und Weiß: das Ende flattert vor der Brust, der Ring liegt eng um den Hals */
function schal(c, s, t) {
  const weht = k => Math.sin(t * 15 - k) * 8, ende = y => { c.beginPath(); c.moveTo(88, -22); c.bezierCurveTo(106, -4, 88 + weht(0), 16, 104 + weht(1), y); };
  const ring = k => { k.moveTo(50, -78); k.bezierCurveTo(54, -46, 68, -26, 95, -22); };
  c.lineCap = "butt"; ende(61); strich(c, 42, "#fff"); ende(57); strich(c, 34, INK); ende(52); strich(c, 24, "#fff"); c.setLineDash(TUCH); strich(c, 24, s.col); c.setLineDash([]);
  c.lineCap = "round"; c.beginPath(); ring(c); strich(c, 38, INK); strich(c, 28, "#fff"); c.lineCap = "butt"; c.setLineDash([13, 11]); c.lineDashOffset = 5; strich(c, 28, s.col); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = "round";
}
/** Kopf im Profil nach rechts, Mitte 0,0; zwinkert: Auge zu */
const kopf = (c, zwinkert) => blit(c, layer("phx-kopf" + zwinkert, -106, -122, 102, 46, k => {
  // Flammenkamm: vier Zungen [Winkel, Länge] in drei Tonwerten
  const kamm = f => { k.beginPath(); for (const [w, l] of [[-3.05, 60], [-2.66, 90], [-2.24, 82], [-1.78, 50]]) { const x = Math.cos(w), y = Math.sin(w), a = l * f, b = 17 * f; k.moveTo(x * 20 - y * b, y * 20 + x * b); k.quadraticCurveTo(x * (24 + a * 0.6) - y * b * 1.2, y * (24 + a * 0.6) + x * b * 1.2, x * (24 + a) - 8 * f, y * (24 + a)); k.quadraticCurveTo(x * (24 + a * 0.5) + y * b * 1.3, y * (24 + a * 0.5) - x * b * 1.3, x * 20 + y * b, y * 20 - x * b); k.closePath(); } };
  kamm(1); strich(k, 11, INK); [[1, 1], [0.7, 2], [0.36, 3]].forEach(([f, n]) => { kamm(f); k.fillStyle = FEUER[n]; k.fill(); });
  shape(k, q => { q.moveTo(22, -20); q.bezierCurveTo(56, -26, 88, -10, 92, 26); q.bezierCurveTo(76, 12, 56, 16, 24, 20); q.closePath(); }, GOLD, INK, L + 1);
  k.beginPath(); k.moveTo(40, -13); k.quadraticCurveTo(64, -13, 78, 2); strich(k, 5, GOLD_H); k.beginPath(); k.moveTo(30, 7); k.quadraticCurveTo(48, 10, 66, 5); strich(k, 4, INK);
  shape(k, ell(0, 0, 39, 36), LEIB, INK, L + 1);
  inside(k, ell(0, 0, 36, 33), () => { k.fillStyle = LICHT; k.beginPath(); k.ellipse(-4, -28, 34, 14, 0, 0, TAU); k.fill(); k.fillStyle = DUNKEL; k.beginPath(); k.ellipse(-8, 36, 40, 14, 0, 0, TAU); k.fill(); });
  if (zwinkert) { k.beginPath(); k.arc(8, 2, 15, Math.PI * 1.08, Math.PI * 1.92); strich(k, 7, INK); return; }
  shape(k, ell(7, -3, 18, 20), "#fff", INK, 4); shape(k, ell(12, -2, 11.5, 14), GOLD, null); shape(k, ell(13, -2, 8, 11), INK, null); shape(k, ell(16, -8, 4.5), "#fff", null);
  k.beginPath(); k.moveTo(-18, -17); k.quadraticCurveTo(-4, -32, 18, -27); strich(k, 6, INK);
}));
/** Dunkles Rückengefieder wie ein aufgestellter Mantel: trägt den Reiter optisch und bindet die Flügel in die Schultern ein */
const mantel = c => blit(c, layer("phx-mantel", -170, -170, 130, 60, k => {
  const w = f => q => { for (let j = 0; j < 7; j++) { const a = -3.05 + j * 0.4, l = [104, 128, 134, 124, 110, 96, 78][j] * f, x = Math.cos(a), y = Math.sin(a), b = 24 * f; q.moveTo(-y * b, x * b); q.quadraticCurveTo(x * l * 0.6 - y * b * 1.2, y * l * 0.6 + x * b * 1.2, x * l, y * l); q.quadraticCurveTo(x * l * 0.6 + y * b * 1.2, y * l * 0.6 - x * b * 1.2, y * b, -x * b); q.closePath(); } };
  shape(k, w(1), null, INK, 11); shape(k, w(1), GLUT[0], null); shape(k, w(0.72), DUNKEL, null); shape(k, w(0.4), GLUT[1], null);
}));
/** Torschütze im Sattel, Hüfte bei 0,0: ein Arm jubelt, die andere Hand hält den Schal wie einen Zügel */
function reiter(c, s, t) {
  const hub = Math.sin(t * 13) * 6, fx = -98, fy = -108 + hub, arm = k => { k.moveTo(-14, -38); k.quadraticCurveTo(-66, -28, fx + 6, fy + 16); };
  c.beginPath(); arm(c); strich(c, 34, "#fff"); shape(c, ell(fx, fy, 22), "#fff", null);
  rohr(c, arm, 16, "#fff"); c.beginPath(); c.moveTo(fx + 15, fy + 29); c.lineTo(fx + 9, fy + 20); c.lineCap = "butt"; strich(c, 18, s.col); c.lineCap = "round"; shape(c, ell(fx, fy, 15), "#fff", INK, L);
  c.beginPath(); c.moveTo(fx - 5, fy - 4); c.lineTo(fx - 4, fy + 4); c.moveTo(fx + 3, fy - 5); c.lineTo(fx + 4, fy + 3); strich(c, 3, INK);
  blit(c, layer("phx-reiter" + s.i + s.ch, -100, -170, 110, 100, k => {
    const decke = q => { q.moveTo(-42, -8); q.quadraticCurveTo(0, -20, 42, -10); q.lineTo(46, 40); q.lineTo(30, 52); q.lineTo(14, 44); q.lineTo(-2, 56); q.lineTo(-18, 44); q.lineTo(-32, 50); q.closePath(); };
    const rumpf = q => { q.moveTo(-20, -52); q.quadraticCurveTo(0, -58, 20, -50); q.quadraticCurveTo(22, -24, 18, 2); q.lineTo(-26, 2); q.quadraticCurveTo(-28, -28, -20, -52); q.closePath(); };
    const hose = q => { q.moveTo(-27, -4); q.lineTo(16, -6); q.quadraticCurveTo(44, -2, 53, 16); q.lineTo(30, 34); q.quadraticCurveTo(18, 20, -10, 20); q.quadraticCurveTo(-30, 18, -27, -4); q.closePath(); };
    const bein = q => { q.moveTo(39, 22); q.quadraticCurveTo(38, 42, 26, 62); }, zuegel = q => { q.moveTo(6, -34); q.quadraticCurveTo(30, -8, 68, -26); };
    const schuh = q => { q.moveTo(12, 58); q.lineTo(39, 62); q.quadraticCurveTo(44, 70, 62, 73); q.quadraticCurveTo(74, 77, 70, 89); q.lineTo(8, 87); q.closePath(); };
    shape(k, decke, "#4a1048", INK, L + 1); inside(k, decke, () => shape(k, decke, null, GOLD, 13)); shape(k, decke, null, INK, L);
    for (const w of [rumpf, hose, schuh]) shape(k, w, null, "#fff", 18);
    for (const w of [bein, zuegel]) { k.beginPath(); w(k); strich(k, 34, "#fff"); }
    rohr(k, bein, 18, "#fff"); k.lineCap = "butt"; for (const [x, y] of [[36, 41], [33, 49]]) { k.beginPath(); k.moveTo(x - 9, y - 3); k.lineTo(x + 9, y + 3); strich(k, 4, s.col); } k.lineCap = "round";
    shape(k, schuh, s.col, INK, L); shape(k, box(6, 82, 66, 11, 5), "#fff", INK, 4); k.beginPath(); k.moveTo(42, 68); k.lineTo(37, 75); k.moveTo(52, 72); k.lineTo(47, 78); strich(k, 4, "#fff");
    shape(k, rumpf, "#fff", null); inside(k, rumpf, () => { k.fillStyle = s.col; k.fillRect(-40, -34, 80, 13); k.fillRect(-40, -14, 80, 8); k.fillStyle = "rgba(20,24,60,.16)"; k.fillRect(-40, -60, 24, 70); }); shape(k, rumpf, null, INK, L);
    shape(k, hose, s.col, INK, L); k.beginPath(); k.moveTo(47, 12); k.lineTo(27, 27); strich(k, 5, "#fff");
    rohr(k, zuegel, 16, "#fff"); k.beginPath(); k.moveTo(48, -18); k.lineTo(55, -20); k.lineCap = "butt"; strich(k, 16, s.col); k.lineCap = "round"; shape(k, ell(70, -28, 13), "#fff", INK, L);
    drawHead(k, s.ch, 2, -84, 41, { dir: 1, mood: "happy", look: 0, t: 0 });
  }, 1.25));
}
/** Flammensonne hinter dem Ball */
const sonne = () => layer("phx-sonne", -66, -66, 66, 66, k => {
  const stern = r => q => { q.moveTo(r, 0); for (let j = 1; j <= 9; j++) { const w = j / 9 * TAU, v = w - TAU / 18; q.quadraticCurveTo(Math.cos(v) * r * 0.62, Math.sin(v) * r * 0.62, Math.cos(w) * r, Math.sin(w) * r); } q.closePath(); };
  shape(k, stern(60), FEUER[1], INK, L); shape(k, stern(53), FEUER[2], null); shape(k, ell(0, 0, 36), FEUER[3], null);
});
/** Glühender Ball in den Krallen */
function beute(c, s, t) {
  at(c, 0, 0, Math.sin(t * 6) * 0.1, 1 + Math.sin(t * 9) * 0.05, () => blit(c, sonne()));
  drawBall(c, s.skin, 0, 0, 30, t * 3);
  blit(c, layer("phx-krallen", -42, -54, 42, 2, k => { for (const f of [-1, 0, 1]) rohr(k, q => { q.moveTo(f * 9, -46); q.quadraticCurveTo(f * 30, -34, f * 25, -10); }, 8, GOLD); }, 1.25));
}
function vogel(c, s) {
  const t = s.t, p = lage(s, t), federn = schweif(s, t);
  baender(c, federn, GLUT); if (t > 0.3) augen(c, federn);
  at(c, p.x, p.y, p.rot, p.g, () => {
    // angelegt zeigen beide Flügel nach hinten, der vordere schwingt dafür unter dem Leib durch
    const offen = !falte(t) && fluegelPfade(t, 0);
    for (const f of [-1, 1]) { c.save(); c.translate(f * 40, -30); c.scale(f, 1); fluegel(c, offen || fluegelPfade(t, f < 0 ? 0.2 : 2.95)); c.restore(); }
    at(c, -30, -34, falte(t) * -0.35, 1, () => mantel(c));
    at(c, 4, 104, -p.rot * 0.6, 1, () => beute(c, s, t));
    leib(c); schal(c, s, t);
    at(c, -30, -44 + schlag(t - 0.09) * -4, falte(t) * 0.16 - p.rot * 0.4, 1, () => reiter(c, s, t));
    at(c, ...HALS, -p.rot * 0.5 + schlag(t - 0.08) * 0.08, 1.06, () => kopf(c, t > 1.0 && t < 1.22));
  });
}

// ---------- Pointe ----------
/** Goldene Flammenfeder mit hellem Rand, Kiel bei 0,0, zeigt nach rechts, 150 lang */
const feder = (c, glueht) => blit(c, layer("phx-feder" + glueht, -38, -66, 170, 48, k => {
  const w = q => {
    q.moveTo(6, 4); q.quadraticCurveTo(2, -12, 14, -20); q.quadraticCurveTo(18, -14, 24, -14); q.bezierCurveTo(40, -34, 62, -40, 84, -40); q.lineTo(82, -31); q.bezierCurveTo(104, -44, 132, -50, 152, -46);
    q.quadraticCurveTo(136, -36, 132, -22); q.quadraticCurveTo(126, -10, 112, -4); q.lineTo(108, -13); q.quadraticCurveTo(98, 8, 74, 17); q.lineTo(70, 7); q.quadraticCurveTo(52, 26, 26, 25); q.quadraticCurveTo(28, 19, 24, 16); q.quadraticCurveTo(12, 16, 6, 4);
  }, kiel = q => { q.moveTo(-22, 12); q.quadraticCurveTo(40, 6, 96, -24); };
  k.beginPath(); w(k); kiel(k); strich(k, 26, "#fff"); k.beginPath(); kiel(k); strich(k, 9, INK);
  shape(k, w, FEUER[3], null);
  if (!glueht) inside(k, w, () => {
    k.fillStyle = FEUER[1]; k.beginPath(); k.moveTo(96, -60); k.quadraticCurveTo(108, -26, 88, 30); k.lineTo(170, 30); k.lineTo(170, -60); k.fill();
    k.fillStyle = FEUER[0]; k.beginPath(); k.moveTo(128, -60); k.quadraticCurveTo(128, -26, 112, 10); k.lineTo(170, 30); k.lineTo(170, -60); k.fill();
    k.fillStyle = FEUER[2]; k.beginPath(); k.moveTo(-4, 9); k.quadraticCurveTo(50, 6, 92, -20); k.lineTo(88, 34); k.lineTo(0, 34); k.fill();
  });
  shape(k, w, null, INK, 6); k.beginPath(); kiel(k); strich(k, 4.5, INK);
}));
const BALLEN = [[-54, 2, 29], [-25, -28, 38], [24, -30, 36], [55, 2, 27], [2, 6, 38]];
/** Aschewolke mit heller Außenkontur: k 0 bis 1, platzt auf und zerfällt in einzelne Bällchen */
function russ(c, k) {
  const h = back(k * 3), rest = 1 - smooth(k * 1.8 - 0.8), weit = h * (1 + smooth(k * 1.5 - 0.4) * 0.6); if (rest < 0.25) return;
  const ballen = g => { c.beginPath(); for (const [x, y, r] of BALLEN) { const q = r * h * rest * g; c.moveTo(x * weit + q, y * weit - k * 26); c.arc(x * weit, y * weit - k * 26, q, 0, TAU); } };
  ballen(1); strich(c, 22, "#fff"); strich(c, 12, INK); c.fillStyle = ASCHE[0]; c.fill(); c.save(); c.translate(-4 * h, -7 * h); ballen(0.66); c.fillStyle = ASCHE[1]; c.fill(); c.restore();
}
const ASCHE = ["#6b6579", "#a8a2b6", "#d6d2de"];
/** Aschehäufchen auf dem Kopf, Scheitel bei 0,0: krümelig, mit Glutresten */
const haufen = c => blit(c, layer("phx-asche", -66, -36, 66, 40, k => {
  const w = q => { q.moveTo(-46, 10); q.lineTo(-37, -3); q.lineTo(-27, -4); q.lineTo(-17, -17); q.lineTo(-6, -15); q.lineTo(5, -23); q.lineTo(16, -13); q.lineTo(26, -11); q.lineTo(34, 0); q.lineTo(45, 12); q.quadraticCurveTo(0, 2, -46, 12); q.closePath(); };
  shape(k, w, null, "#fff", 16); shape(k, w, ASCHE[1], INK, 7);
  inside(k, w, () => { k.fillStyle = ASCHE[2]; k.beginPath(); k.ellipse(-8, -14, 30, 11, -0.1, 0, TAU); k.fill(); k.fillStyle = ASCHE[0]; k.beginPath(); k.ellipse(6, 13, 52, 9, 0, 0, TAU); k.fill(); });
  shape(k, w, null, INK, 6);
  for (const [x, y] of [[-20, -1], [12, -3], [28, 0]]) shape(k, ell(x, y, 4.5, 3), FEUER[1], null);
}, 1.5));
/** Phönixküken, sitzt bei 0,0 und schaut den Betrachter an; flattert mit Stummelflügeln */
function kueken(c, t) {
  const hoch = Math.sin(t * 17) * 0.45;
  for (const f of [-1, 1]) { c.save(); c.scale(f, 1); at(c, 24, -34, -0.35 - hoch, 1, () => blit(c, layer("phx-stummel", -16, -32, 56, 34, k => {
    const w = q => { q.moveTo(-4, -10); q.quadraticCurveTo(16, -22, 42, -15); q.quadraticCurveTo(37, -5, 30, -3); q.quadraticCurveTo(36, 3, 33, 9); q.quadraticCurveTo(26, 10, 21, 8); q.quadraticCurveTo(23, 15, 18, 19); q.quadraticCurveTo(4, 18, -4, 8); q.closePath(); };
    shape(k, w, null, "#fff", 21); shape(k, w, FEUER[1], INK, 7); shape(k, q => { q.moveTo(0, -5); q.quadraticCurveTo(14, -13, 28, -10); q.quadraticCurveTo(16, 0, 2, 2); q.closePath(); }, FEUER[2], null);
  }, 1.5))); c.restore(); }
  blit(c, layer("phx-kueken", -48, -118, 48, 14, k => {
    const schopf = q => { q.moveTo(-20, -60); q.quadraticCurveTo(-30, -80, -20, -94); q.quadraticCurveTo(-14, -84, -7, -82); q.quadraticCurveTo(-6, -98, 6, -104); q.quadraticCurveTo(6, -90, 12, -82); q.quadraticCurveTo(18, -86, 24, -94); q.quadraticCurveTo(30, -78, 20, -60); q.closePath(); };
    const ei = ell(0, -38, 32, 36);
    k.beginPath(); schopf(k); ei(k); strich(k, 22, "#fff"); shape(k, schopf, FEUER[0], INK, 7); shape(k, q => { q.moveTo(-12, -62); q.lineTo(-13, -78); q.lineTo(-3, -73); q.lineTo(3, -88); q.lineTo(8, -73); q.lineTo(16, -78); q.lineTo(13, -62); q.closePath(); }, FEUER[2], null);
    shape(k, ei, GOLD, INK, 7);
    inside(k, ell(0, -38, 29, 33), () => { shape(k, ell(0, -2, 38, 18), FEUER[1], null); shape(k, ell(-6, -66, 22, 9), GOLD_H, null); });
    for (const f of [-1, 1]) { shape(k, ell(f * 13, -45, 9.5, 12), INK, null); shape(k, ell(f * 13 + 3, -50, 4), "#fff", null); shape(k, ell(f * 23, -31, 5, 3.5), "#ff7a4a", null); }
    shape(k, q => { q.moveTo(-9, -35); q.quadraticCurveTo(0, -41, 9, -35); q.quadraticCurveTo(5, -21, 0, -19); q.quadraticCurveTo(-5, -21, -9, -35); }, FEUER[1], INK, 4);
  }, 1.5));
}
/** Was von der Feder blieb: ein Federchen schaukelt über der Asche herab, darum glimmen Funken. f: Seite, k: 0 bis 1 */
function rest(c, f, k) {
  const w = k * 9;
  at(c, f * (102 + Math.sin(w) * 8), -108 + k * 62, (f > 0 ? -0.9 : -2.2) + Math.cos(w) * 0.25, 0.62 * back(k * 5) * (1 - smooth(k * 5 - 4)), () => feder(c, false));
  for (const [x, y, r] of [[72, -178, 8], [160, -126, 7], [92, -18, 8]]) at(c, f * x, y - k * 26, 0.6, back(k * 4) * (1 - smooth(k * 3 - 2)), () => { shape(c, star(0, 0, r * 0.75, r * 1.7, 4), "#fff", INK, 5); shape(c, star(0, 0, r * 0.6, r * 1.5, 4), FEUER[2], null); });
}
/** Asche rieselt vom geschüttelten Kopf, k: 0 bis 1 */
function broesel(c, k) {
  c.beginPath();
  [13, 8, 11, 7, 10, 14, 9].forEach((g, i) => { const u = i / 3 - 1, r = g * (1 - k ** 3), x = u * (30 + k * 80) + g, y = 2 - Math.sin(k * 2.8) * (4 + (i * 19) % 58) + k * k * 95; poly([[x - r, y + r * 0.3], [x - r * 0.2, y - r * 0.8], [x + r, y - r * 0.2], [x + r * 0.3, y + r * 0.7]])(c); });
  strich(c, 7, INK); c.fillStyle = ASCHE[1]; c.fill();
}

/** Der Flügelschlag wirbelt Glut vom Rasen auf */
function wirbel(s, a) { for (let i = 0; i < a.n(14); i++) { const u = rand(-1, 1); a.P({ type: "spark", ...welt(s, s.X / s.gr + u * 330, rand(-30, -4)), vx: u * s.dir * 420, vy: rand(-260, -40), life: rand(0.3, 0.6), size: rand(4, 7), col: FEUER[1 + i % 3], drag: 2.5 }); } }
/** Platz der Brust in Welteinheiten vom Tor: der Ball hängt frei neben den Spielern, vor allem neben dem Gegner */
function platz(s) {
  const [ich, er] = [s.i, 1 - s.i].map(i => Math.abs(s.pos[i] - welt(s, 0, 0).x)), nah = (p, x, b) => Math.max(0, b - Math.abs(p - x));
  const eng = x => nah(er, x, 150) * 2 + nah(ich, x, 110) + nah(er, x + 125 * s.ende, 110);
  return [775, 810, 840, 870, 900, 740, 700, 640, 580, 520, 460, 400].reduce((m, x) => (eng(x) < eng(m) ? x : m));
}

/** Tor lodert auf und glimmt lange nach; davor schlagen kurz Flammen übers Netz */
const lodern = kurve([[0, 0.3], [0.09, 1.08], [0.3, 0.8], [0.7, 0.42], [1.25, 0.3], [1.52, 0]]);
const vorn = kurve([[0, 0.4], [0.09, 1], [0.32, 0]]);

export default {
  dur: ENDE, still: STILL, hoch: 404, ball: true, react: { opp: ["phxfeder", AN] },
  reaktionen: {
    // Feder schaukelt herab, steckt wippend im Haar und verpufft; aus der Asche schlüpft das Küken und fliegt der Mama nach
    phxfeder(p, r, k) {
      const t = reducedMotion() ? STILL : k + AN, q = Math.min(1, (t - AN) / (LANDET - AN)), w = (1 - q) * 6.2, nach = Math.max(0, t - LANDET), zerfall = clamp((t - 1.43) / 0.14, 0, 1), russig = smooth((t - PUFF) / 0.05) * (1 - smooth(zerfall * 1.4 - 0.4)), ab = Math.max(0, t - FORT);
      // kommt von der Seite, die vom Reiter weg liegt
      const seite = (p.i ? -1 : 1) * ((p.i ? W - p.x : p.x) > 850 ? 1 : -1), x = Math.sin(w) * 62 + seite * (1 - q) * 110, wippt = Math.sin(nach * 30) * Math.exp(-nach * 8) * 0.4, g = r / 50;
      const steckt = q > 0.86, federn = c => at(c, p.x + x + r * 0.3 * q, p.y - r * 0.72 - (1 - q) * 175, mix(-0.35, -1.2, smooth(q * 3 - 2)) + Math.cos(w) * 0.5 * (1 - q) + wippt, g * mix(0.6, 1.3, eo((t - AN) * 5)), () => feder(c, t > PUFF - 0.06));
      const blinzelt = (t > PUFF && t < PUFF + 0.1) || (t > 1.42 && t < 1.52);
      return {
        mood: "sad", rot: wippt * 0.16 + Math.sin(zerfall * 14) * 0.22 * (1 - zerfall),
        back(c) { if (steckt && t < PUFF + 0.03) federn(c); },
        face(c) {
          c.lineCap = "round";
          if (russig > 0.02) {
            // Rußflecken, dazwischen bleibt das Gesicht frei
            c.save(); c.globalAlpha *= russig; c.fillStyle = "#38323f"; c.beginPath();
            for (const [a, b, l, h, v] of [[-0.52, 0.34, 0.27, 0.17, 0.4], [0.62, 0.3, 0.24, 0.19, -0.5], [0.1, 0.24, 0.15, 0.12, 0], [-0.4, -0.5, 0.36, 0.15, -0.4], [0.34, -0.58, 0.34, 0.13, 0.3], [-0.3, 0.7, 0.17, 0.09, 0.4]]) { c.moveTo(p.x + a * r + Math.cos(v) * l * r, p.y + b * r + Math.sin(v) * l * r); c.ellipse(p.x + a * r, p.y + b * r, l * r, h * r, v, 0, TAU); }
            c.fill(); c.restore();
          }
          for (const f of [-1, 1]) {
            const ex = p.x + p.dir * r * 0.14 + f * r * 0.27, ey = p.y - r * 0.02;
            shape(c, ell(ex, ey, r * 0.23, r * 0.27), "#fff", INK, r * 0.06);
            if (blinzelt) { shape(c, ell(ex, ey, r * 0.2, r * 0.24), ASCHE[1], null); c.beginPath(); c.moveTo(ex - r * 0.17, ey + r * 0.04); c.lineTo(ex + r * 0.17, ey + r * 0.04); strich(c, r * 0.08, INK); }
            else shape(c, ell(ex + mix(-f * r * 0.07, x / 62 * r * 0.08, 1 - q), ey - r * 0.12, r * 0.11), INK, null);
          }
        },
        front(c) {
          if (!steckt) return federn(c);
          if (t < PUFF) return;
          const auf = back((t - PUFF) * 9), raus = back((t - KUEKEN) / 0.14);
          at(c, p.x, p.y - r * 1.02, 0, g, () => {
            at(c, 0, -34, 0, 1, () => russ(c, (t - PUFF) / 0.24));
            if (t > KUEKEN + 0.05) rest(c, seite, clamp((t - KUEKEN - 0.05) / 0.42, 0, 1));
            // das Küken fliegt im Bogen der Mama nach, die auf seiner anderen Seite davonzog
            if (raus > 0.05) at(c, -seite * ab ** 3 * 78000, -6 - Math.abs(Math.sin((t - KUEKEN) * 13)) * 8 * (ab ? 0 : 1) - ab ** 3 * 112000, ab ? -seite * smooth(ab * 12) * 0.6 : Math.sin(t * 11) * 0.08, 1.46 * raus, () => {
              if (ab) at(c, 0, -16, Math.PI, 1, () => zungen(c, [{ x: 0, y: 0, w: 24, h: Math.min(120, ab ** 3 * 60000) * smooth((1.55 - t) / 0.04), p: 0 }], t, FEUER.slice(1)));
              kueken(c, t);
            });
            if (zerfall < 1) at(c, 0, 0, 0, auf, () => haufen(c), auf * (1 - zerfall));
            if (zerfall > 0) broesel(c, zerfall);
          });
        },
      };
    },
  },
  start(s, a) {
    a.shake(12); s.X = platz(s);
    s.z = [[-112, 170, 34], [-72, 236, 42], [-26, 262, 46], [18, 196, 38], [54, 112, 30]].map(([x, h0, w], i) => ({ x, h0, w, p: i * 2 }));
  },
  back(c, s, a) {
    const t = s.t, p = lage(s, t);
    einmal(s, "wusch", 0.4, () => { a.shake(14); wirbel(s, a); });
    einmal(s, "rauch", 1.36, () => { for (let i = 0; i < a.n(9); i++) a.P({ type: "smoke", ...welt(s, rand(-120, 50), rand(-60, -10)), vx: rand(-20, 20), vy: rand(-240, -120), life: rand(0.2, 0.32), size: rand(10, 18), col: "rgba(190,184,204,.7)", drag: 1 }); });
    einmal(s, "abflug", AB + 0.02, () => { a.shake(16); wirbel(s, a); });
    if (!a.calm && t > 0.12 && t < AB) a.P({ type: "dot", ...welt(s, p.x + rand(-300, 120), p.y + rand(-30, 90)), vx: rand(-60, 60), vy: rand(-160, 60), life: rand(0.35, 0.7), size: rand(4, 8), col: FEUER[Math.random() < 0.5 ? 1 : 2] });
    feld(c, s, () => {
      const h = lodern(t);
      for (const f of s.z) f.h = f.h0 * h; zungen(c, s.z, t, FEUER.slice(1));
      const schnell = t < 0.6 ? smooth((t - 0.1) / 0.08) * smooth((0.62 - t) / 0.22) : smooth((t - AB - 0.03) / 0.05) * smooth((1.5 - t) / 0.08);
      if (schnell > 0.05 && !a.calm) baender(c, spur(s, t, schnell), FEUER.slice(1));
      if (t > 0.09) vogel(c, s);
    });
  },
  front(c, s) {
    // Flammen vor dem Netz, aus denen der Vogel hervorbricht
    const t = s.t, h = vorn(t);
    if (h > 0.05) feld(c, s, () => zungen(c, s.z.slice(1, 4).map(f => ({ ...f, x: f.x + 24, w: f.w * 0.8, h: f.h0 * 0.5 * h, p: f.p + 1 })), t, FEUER.slice(1)));
  },
  ton({ osc, noise }) {
    // Aufflammen, Schrei, zwei Flügelschläge, Feder klingelt herab, verpufft, das Küken piepst, Abflug, Küken hinterher
    noise(0.4, 0.26, "bandpass", 260, 0.8, 0, 1500); osc("triangle", 560, 1320, 0.22, 0.16, 0.12); osc("triangle", 1320, 860, 0.34, 0.13, 0.33);
    noise(0.22, 0.28, "lowpass", 800, 0.7, 0.3, 150); noise(0.24, 0.2, "lowpass", 620, 0.7, 0.7, 140);
    [1319, 1175, 988, 784].forEach((f, i) => osc("sine", f, f * 0.97, 0.16, 0.08, 0.45 + i * 0.1));
    noise(0.2, 0.26, "bandpass", 900, 1, PUFF, 260); osc("triangle", 1900, 2900, 0.07, 0.13, KUEKEN + 0.03); osc("triangle", 2100, 3200, 0.08, 0.14, KUEKEN + 0.14);
    noise(0.34, 0.26, "bandpass", 400, 0.8, AB - 0.03, 2400); osc("triangle", 1500, 3400, 0.12, 0.1, FORT);
  },
};
