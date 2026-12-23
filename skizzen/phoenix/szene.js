// Phönix „Feuerritt“: Das Tor lodert auf, der Phönix bricht aus den Flammen, steigt steil auf und steht mit gewaltigen
// Flammenflügeln in der Luft. Auf seinem Rücken jubelt der Torschütze, in den Krallen glüht der Ball. Eine brennende Feder
// landet im Haar des Gegners und verpufft zu Asche. Aus der Asche schlüpft ein Phönixküken und saust dem großen Vogel nach.
import { ENDE, INK, L, TAU, W, at, aus, back, blit, box, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, rand, rohr, shape, smooth, strich, welt, zungen } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

/** Feuer von außen nach innen; der Vogel ist immer rot und gold, die Teamfarbe tragen Schal und Reiter */
const FEUER = ["#d81f3c", "#ff6a1c", "#ffc02b", "#fff6c4"], LEIB = "#ee3a20", LICHT = "#ff8a3c", DUNKEL = "#a5143a", GOLD = "#ffc727", GOLD_H = "#fff3b0";
/** Schweif eine Stufe dunkler, damit sich Feder, Küken und Spieler davor abheben */
const GLUT = ["#86103a", "#c92a2c", "#f5762a"];

/** Wert zur Zeit t zwischen Stützstellen [Zeit, Wert], weich überblendet */
const takt = (t, l) => { const k = l.findIndex(([z]) => z > t); return k < 0 ? l.at(-1)[1] : k ? mix(l[k - 1][1], l[k][1], smooth((t - l[k - 1][0]) / (l[k][0] - l[k - 1][0]))) : l[0][1]; };
/** Flügelschlag: 1 hoch, -1 unten; der letzte Abschlag schießt den Vogel davon */
const schlag = t => takt(t, [[0.26, 1], [0.44, -1], [0.66, 0.85], [0.86, -0.5], [1.08, 0.6], [1.25, 0.85], [1.37, -1.1]]);
/** 1: Flügel nach hinten angelegt wie ein Pfeil, 0: offen */
const falte = t => takt(t, [[0.19, 1], [0.35, 0], [1.36, 0], [1.46, 0.8]]);
/** Abflug: fast senkrecht, damit Schweif und Spur den Gegner frei lassen */
const AB = 1.27;

/** Flugbahn der Brust: aus dem Tor steil hinauf, im Bogen zum Platz X, dort im Takt der Flügel wippen, dann davon.
 *  X steht in Welteinheiten, damit der Vogel bei fahrender Kamera neben den Spielern bleibt */
function lage(s, t) {
  const k = eo((t - 0.08) / 0.4), r = 1 - k, ab = Math.max(0, t - AB), b = (p1, p2, p3, p4) => p1 * r ** 3 + 3 * p2 * r * r * k + 3 * p3 * r * k * k + p4 * k ** 3;
  const steht = smooth((t - 0.3) / 0.2);
  return {
    x: b(-60, 170, 210, s.X / s.gr) + (t - 0.8) * 30 * steht + ab * ab * 7000,
    y: b(-60, -90, -385, -200) + schlag(t - 0.05) * 13 * steht - ab * ab * 26000,
    rot: takt(t, [[0.1, 1.2], [0.24, 0.95], [0.5, -0.07], [0.86, -0.05], [1.12, 0.04], [AB, 0.08], [1.4, 0.36]]),
    g: mix(0.4, 1, back((t - 0.06) / 0.3)),
  };
}

// ---------- Flügel ----------
/** Drei Lagen Flammenfedern als Pfade, Schulter bei 0,0, zeigt nach rechts; an: Winkel des angelegten Flügels */
function fluegelPfade(t, an) {
  const auf = schlag(t), spaet = schlag(t - 0.05), zu = falte(t);
  const w1 = mix(-0.3 - auf * 0.42, an - 0.3, zu), w2 = mix(0.02 - spaet * 0.5, an, zu), spitze = mix(-0.06 - spaet * 0.52, an + 0.05, zu), innen = mix(1.72, an + 0.22, zu);
  const E = [Math.cos(w1) * 104, Math.sin(w1) * 104], H = [E[0] + Math.cos(w2) * 128, E[1] + Math.sin(w2) * 128];
  const ort = u => (u < 0.45 ? [E[0] * u / 0.45, E[1] * u / 0.45] : [mix(E[0], H[0], (u - 0.45) / 0.55), mix(E[1], H[1], (u - 0.45) / 0.55)]);
  const kiele = new Path2D(), lagen = [[9, 1, 0], [7, 0.66, 1], [5, 0.36, 2]].map(([n, lang, nr]) => {
    const p = new Path2D(), feder = Array.from({ length: n }, (_, j) => {
      const q = j / (n - 1), [x, y] = ort(1 - q * 0.94), w = mix(spitze, innen, q ** 0.85), l = mix(238, 128, q ** 0.7) * lang * (1 + 0.05 * Math.sin(t * 13 + j * 1.9 + nr));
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
  // schlanker Arm, zur Spitze hin dünner
  const arm = new Path2D(), n = [Math.sin(w2) * 7, -Math.cos(w2) * 7]; arm.moveTo(-4, -15); arm.quadraticCurveTo(E[0], E[1] - 17, H[0] + n[0], H[1] + n[1]); arm.quadraticCurveTo(H[0] + n[1] * -2, H[1] + n[0] * 2, H[0] - n[0], H[1] - n[1]); arm.quadraticCurveTo(E[0], E[1] + 15, 0, 18); arm.closePath();
  return { lagen, kiele, arm, E, H };
}
function fluegel(c, { lagen, kiele, arm, E, H }) {
  c.lineWidth = 13; c.strokeStyle = INK; c.stroke(lagen[0]);
  lagen.forEach((p, k) => { c.fillStyle = FEUER[k]; c.fill(p); if (!k) { c.lineWidth = 7; c.strokeStyle = FEUER[1]; c.stroke(kiele); } });
  c.lineWidth = 9; c.strokeStyle = INK; c.stroke(arm); c.fillStyle = LEIB; c.fill(arm);
  c.beginPath(); c.moveTo(6, -5); c.quadraticCurveTo(E[0], E[1] - 6, H[0], H[1] - 4); strich(c, 6, LICHT);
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
/** Schweiffedern: jeder Punkt hinkt der Flugbahn nach; beim Abflug legen sie sich eng unter den Vogel */
const schweif = (s, t) => { const fort = smooth((t - AB - 0.02) / 0.1); return [[-0.2, 310], [-0.01, 410], [0.18, 430], [0.37, 340]].map(([w, lang], i) => Array.from({ length: 8 }, (_, k) => {
  const q = k / 7, p = lage(s, t - q * mix(0.12, 0.015, fort)), l = q * lang * smooth((t - 0.1) / 0.4) * mix(1, 0.62, fort), v = mix(w, -1.62 + w * 0.5, fort);
  return { x: p.x - Math.sin(p.rot) * 56 * p.g - Math.cos(v) * l, y: p.y + Math.cos(p.rot) * 56 * p.g - Math.sin(v) * l + (Math.sin(t * 9 - q * 5 + i * 1.3) * 24 * q - q * q * 26) * (1 - fort), b: (7 + 21 * Math.sin(q * 2.6) ** 2 * (0.7 + q * 0.5)) * p.g };
})); };
/** Schmuckaugen auf den Schweifspitzen, wie beim Pfau */
function augen(c, l) {
  for (const [r, f] of [[13, INK], [9, GOLD], [4.5, FEUER[0]]]) { c.beginPath(); for (const p of l) { const x = mix(p[5].x, p[6].x, 0.3), y = mix(p[5].y, p[6].y, 0.3), w = Math.atan2(p[6].y - p[5].y, p[6].x - p[5].x); c.moveTo(x + Math.cos(w) * r * 1.5, y + Math.sin(w) * r * 1.5); c.ellipse(x, y, r * 1.5, r, w, 0, TAU); } c.fillStyle = f; c.fill(); }
}
/** Feuerspur entlang der letzten 0,2 s Flugbahn, beim Abflug schmaler */
const spur = (s, t) => [Array.from({ length: 10 }, (_, k) => { const q = k / 9, p = lage(s, t - q * (t > 1 ? 0.12 : 0.2)); return { x: p.x, y: p.y, b: Math.sqrt(1 - q) * Math.min(1, 0.3 + q * 4) * (82 + 24 * Math.sin(k * 2.4 - t * 30)) * (t > 1 ? 0.6 : 1) }; })];

// ---------- Leib, Kopf, Reiter ----------
/** Rumpf und geschwungener Hals in einem Umriss; stolze Brust nach rechts, der Kopf sitzt bei HALS */
const HALS = [121, -74];
const leib = c => blit(c, layer("phx-leib", -82, -122, 142, 94, k => {
  const w = q => { q.moveTo(98, -108); q.bezierCurveTo(66, -94, 56, -60, 14, -64); q.bezierCurveTo(-42, -72, -76, -40, -70, 6); q.bezierCurveTo(-64, 50, -34, 76, -4, 84); q.bezierCurveTo(42, 78, 80, 46, 82, 4); q.bezierCurveTo(83, -20, 100, -34, 136, -54); q.closePath(); };
  // Flammenlatz: folgt der Brust bis in den Hals, unten gezackt
  const latz = (b, h, f) => shape(k, q => { q.moveTo(118, -70); q.bezierCurveTo(70, -64 + b * 0.2, 28 - b, -46, 26 - b, h * 0.3); q.quadraticCurveTo(24 - b, h * 0.7, 30 - b * 0.6, h * 0.9); q.lineTo(30 - b * 0.42, h * 0.56); q.lineTo(26, h * 1.25); q.lineTo(30 + b * 0.42, h * 0.56); q.lineTo(36 + b * 0.6, h * 0.85); q.quadraticCurveTo(34 + b, h * 0.3, 36 + b, -10); q.bezierCurveTo(40 + b, -36, 100, -46, 130, -56); q.closePath(); }, f, null);
  shape(k, w, LEIB, null);
  inside(k, w, () => {
    k.fillStyle = DUNKEL; k.beginPath(); k.ellipse(-24, 88, 92, 46, 0.12, 0, TAU); k.fill();
    latz(52, 50, FEUER[1]); latz(39, 35, FEUER[2]); latz(23, 18, FEUER[3]);
    // Federschuppen auf der Flanke und Licht auf dem Nacken
    k.beginPath(); for (const [x, y] of [[-52, -8], [-34, 16], [-54, 28]]) { k.moveTo(x - 11, y - 8); k.quadraticCurveTo(x, y + 12, x + 11, y - 8); } strich(k, 6, DUNKEL);
    k.beginPath(); k.moveTo(92, -98); k.bezierCurveTo(66, -84, 54, -50, 14, -54); k.bezierCurveTo(-22, -60, -46, -48, -56, -26); strich(k, 9, LICHT);
  });
  shape(k, w, null, INK, L + 2);
}));
const TUCH = [30, 10, 13, 10, 13, 10, 60];
/** Fanschal in Teamfarbe und Weiß: das Ende flattert vor der Brust, der Ring liegt eng um den Hals */
function schal(c, s, t) {
  const weht = k => Math.sin(t * 15 - k) * 8, ende = y => { c.beginPath(); c.moveTo(94, -28); c.bezierCurveTo(112, -8, 92 + weht(0), 14, 108 + weht(1), y); };
  const ring = k => { k.moveTo(54, -84); k.bezierCurveTo(58, -52, 74, -32, 101, -28); };
  c.lineCap = "butt"; ende(61); strich(c, 42, "#fff"); ende(57); strich(c, 34, INK); ende(52); strich(c, 24, "#fff"); c.setLineDash(TUCH); strich(c, 24, s.col); c.setLineDash([]);
  c.lineCap = "round"; c.beginPath(); ring(c); strich(c, 38, INK); strich(c, 28, "#fff"); c.lineCap = "butt"; c.setLineDash([13, 11]); c.lineDashOffset = 5; strich(c, 28, s.col); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = "round";
}
/** Kopf im Profil nach rechts, Mitte 0,0; zwinkert: Auge zu */
function kopf(c, t, zwinkert) {
  const kamm = [[-3.05, 60], [-2.66, 90], [-2.24, 82], [-1.78, 50]].map(([w, l], i) => [w + Math.sin(t * 9 + i) * 0.07, l]);
  const pfad = f => { c.beginPath(); for (const [w, l] of kamm) { const x = Math.cos(w), y = Math.sin(w), a = l * f, b = 17 * f; c.moveTo(x * 20 - y * b, y * 20 + x * b); c.quadraticCurveTo(x * (24 + a * 0.6) - y * b * 1.2, y * (24 + a * 0.6) + x * b * 1.2, x * (24 + a) - 8 * f, y * (24 + a)); c.quadraticCurveTo(x * (24 + a * 0.5) + y * b * 1.3, y * (24 + a * 0.5) - x * b * 1.3, x * 20 + y * b, y * 20 - x * b); c.closePath(); } };
  pfad(1); strich(c, 11, INK); [[1, 1], [0.7, 2], [0.36, 3]].forEach(([f, n]) => { pfad(f); c.fillStyle = FEUER[n]; c.fill(); });
  blit(c, layer("phx-kopf" + zwinkert, -48, -46, 102, 46, k => {
    shape(k, q => { q.moveTo(22, -20); q.bezierCurveTo(56, -26, 88, -10, 92, 26); q.bezierCurveTo(76, 12, 56, 16, 24, 20); q.closePath(); }, GOLD, INK, L + 1);
    k.beginPath(); k.moveTo(40, -13); k.quadraticCurveTo(64, -13, 78, 2); strich(k, 5, GOLD_H); k.beginPath(); k.moveTo(30, 7); k.quadraticCurveTo(48, 10, 66, 5); strich(k, 4, INK);
    shape(k, ell(0, 0, 39, 36), LEIB, INK, L + 1);
    inside(k, ell(0, 0, 36, 33), () => { k.fillStyle = LICHT; k.beginPath(); k.ellipse(-4, -28, 34, 14, 0, 0, TAU); k.fill(); k.fillStyle = DUNKEL; k.beginPath(); k.ellipse(-8, 36, 40, 14, 0, 0, TAU); k.fill(); });
    if (zwinkert) { k.beginPath(); k.arc(8, 2, 15, Math.PI * 1.08, Math.PI * 1.92); strich(k, 7, INK); return; }
    shape(k, ell(7, -3, 18, 20), "#fff", INK, 4); shape(k, ell(12, -2, 11.5, 14), GOLD, null); shape(k, ell(13, -2, 8, 11), INK, null); shape(k, ell(16, -8, 4.5), "#fff", null);
    k.beginPath(); k.moveTo(-18, -17); k.quadraticCurveTo(-4, -32, 18, -27); strich(k, 6, INK);
  }));
}
/** Torschütze auf dem Rücken, Sitz bei 0,0; ein Arm jubelt */
function reiter(c, s, t) {
  const hub = Math.sin(t * 13) * 7;
  at(c, 0, -62, t * 0.8, 1.12, () => blit(c, sonne()));
  const arm = k => { k.moveTo(-18, -22); k.quadraticCurveTo(-64, -22, -86, -66 + hub); };
  c.beginPath(); arm(c); strich(c, 34, "#fff"); shape(c, ell(-88, -78 + hub, 20), "#fff", null);
  rohr(c, arm, 16, s.col); shape(c, ell(-88, -78 + hub, 14), "#fff", INK, L);
  blit(c, layer("phx-reiter" + s.i + s.ch, -100, -170, 100, 20, k => {
    shape(k, q => { q.moveTo(-24, -34); q.lineTo(24, -34); q.lineTo(30, 14); q.lineTo(-30, 14); q.closePath(); }, s.col, INK, L);
    drawHead(k, s.ch, 0, -64, 49, { dir: 1, mood: "happy", look: 0, t: 0 });
  }, 1.25));
}
/** Vor dem Vogelleib: das Bein liegt über der Flanke, die zweite Hand hält den Schal wie einen Zügel */
const sitz = (c, s) => blit(c, layer("phx-sitz" + s.i, -100, -104, 90, 72, k => {
  const bein = q => { q.moveTo(-54, -20); q.quadraticCurveTo(-62, 0, -58, 22); }, hose = q => { q.moveTo(-34, -62); q.quadraticCurveTo(-74, -58, -78, -14); q.quadraticCurveTo(-58, -4, -38, -12); q.quadraticCurveTo(-38, -26, -18, -34); q.closePath(); }, arm = q => { q.moveTo(-14, -62); q.quadraticCurveTo(16, -40, 48, -66); };
  const schuh = q => { q.moveTo(-74, 18); q.lineTo(-44, 16); q.quadraticCurveTo(-38, 28, -18, 32); q.quadraticCurveTo(-8, 36, -10, 48); q.lineTo(-74, 48); q.closePath(); };
  k.beginPath(); bein(k); strich(k, 38, "#fff"); shape(k, schuh, null, "#fff", 18); shape(k, hose, null, "#fff", 18); k.beginPath(); arm(k); strich(k, 32, "#fff");
  rohr(k, bein, 20, "#fff"); for (const y of [4, 13]) { k.beginPath(); k.moveTo(-68, y); k.lineTo(-51, y + 1); strich(k, 4, s.col); }
  shape(k, hose, s.col, INK, L); k.beginPath(); k.moveTo(-70, -22); k.quadraticCurveTo(-56, -16, -42, -20); strich(k, 5, "#fff");
  shape(k, schuh, s.col, INK, L); shape(k, box(-77, 42, 70, 12, 6), "#fff", INK, 4); k.beginPath(); k.moveTo(-42, 26); k.lineTo(-48, 33); k.moveTo(-32, 30); k.lineTo(-38, 37); strich(k, 4, "#fff");
  rohr(k, arm, 16, s.col); shape(k, ell(54, -70, 13), "#fff", INK, L);
}, 1.25));
/** Flammensonne, hinter Ball und Reiter */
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
  const t = s.t, p = lage(s, t), federn = schweif(s, t), fort = t > 1;
  baender(c, federn, GLUT); if (t > 0.3) augen(c, federn);
  at(c, p.x, p.y, p.rot, p.g, () => {
    // im Steigflug liegen beide Flügel nach hinten, also gegen die Flugrichtung
    for (const f of [-1, 1]) { c.save(); c.translate(f * 40, -30); c.scale(f, 1); fluegel(c, fluegelPfade(t, fort ? 1.4 : f < 0 ? 0.95 : 1.85)); c.restore(); }
    const wippt = schlag(t - 0.09) * -4;
    at(c, -34, -42 + wippt, -p.rot * 0.4, 1, () => reiter(c, s, t));
    at(c, 4, 108, -p.rot * 0.6, 1, () => beute(c, s, t));
    leib(c); schal(c, s, t); sitz(c, s);
    at(c, ...HALS, -p.rot * 0.5 + schlag(t - 0.08) * 0.08, 1.06, () => kopf(c, t, t > 1.04 && t < 1.26));
  });
}

// ---------- Pointe ----------
/** Goldene Flammenfeder mit hellem Rand, Kiel bei 0,0, zeigt nach rechts, 150 lang */
const feder = (c, glueht) => blit(c, layer("phx-feder" + glueht, -34, -62, 164, 44, k => {
  const w = q => {
    q.moveTo(6, 4); q.quadraticCurveTo(2, -12, 14, -20); q.quadraticCurveTo(18, -14, 24, -14); q.bezierCurveTo(40, -34, 62, -40, 84, -40); q.lineTo(82, -31); q.bezierCurveTo(104, -44, 132, -50, 152, -46);
    q.quadraticCurveTo(136, -36, 132, -22); q.quadraticCurveTo(126, -10, 112, -4); q.lineTo(108, -13); q.quadraticCurveTo(98, 8, 74, 17); q.lineTo(70, 7); q.quadraticCurveTo(52, 26, 26, 25); q.quadraticCurveTo(28, 19, 24, 16); q.quadraticCurveTo(12, 16, 6, 4);
  }, kiel = q => { q.moveTo(-22, 12); q.quadraticCurveTo(40, 6, 96, -24); };
  k.beginPath(); w(k); kiel(k); strich(k, 19, "#fff"); k.beginPath(); kiel(k); strich(k, 9, INK);
  shape(k, w, FEUER[glueht ? 3 : 2], null);
  if (!glueht) inside(k, w, () => {
    k.fillStyle = FEUER[1]; k.beginPath(); k.moveTo(96, -60); k.quadraticCurveTo(108, -26, 88, 30); k.lineTo(170, 30); k.lineTo(170, -60); k.fill();
    k.fillStyle = FEUER[0]; k.beginPath(); k.moveTo(128, -60); k.quadraticCurveTo(128, -26, 112, 10); k.lineTo(170, 30); k.lineTo(170, -60); k.fill();
    k.fillStyle = FEUER[3]; k.beginPath(); k.moveTo(4, 8); k.quadraticCurveTo(40, 2, 92, -26); k.lineTo(84, -50); k.lineTo(0, -30); k.fill();
  });
  shape(k, w, null, INK, 6); k.beginPath(); kiel(k); strich(k, 4.5, INK);
}));
const BALLEN = [[-54, 2, 29], [-25, -28, 38], [24, -30, 36], [55, 2, 27], [2, 6, 38]];
/** Aschewolke mit heller Außenkontur: k 0 bis 1, platzt auf und zerfällt in einzelne Bällchen */
function russ(c, k) {
  const h = back(k * 3), rest = 1 - smooth(k * 1.9 - 0.9), weit = h * (1 + smooth(k * 1.5 - 0.4) * 0.6); if (rest < 0.08) return;
  const ballen = g => { c.beginPath(); for (const [x, y, r] of BALLEN) { const q = r * h * rest * g; c.moveTo(x * weit + q, y * weit - k * 26); c.arc(x * weit, y * weit - k * 26, q, 0, TAU); } };
  ballen(1); strich(c, 22, "#fff"); strich(c, 12, INK); c.fillStyle = ASCHE[0]; c.fill(); c.save(); c.translate(-4 * h, -7 * h); ballen(0.66); c.fillStyle = ASCHE[1]; c.fill(); c.restore();
}
const ASCHE = ["#6b6579", "#a8a2b6", "#d6d2de"];
/** Aschehäufchen auf dem Kopf, Scheitel bei 0,0: krümelig, mit Glutresten */
const haufen = c => blit(c, layer("phx-asche", -66, -36, 66, 40, k => {
  const w = q => { q.moveTo(-46, 10); q.lineTo(-37, -3); q.lineTo(-27, -4); q.lineTo(-17, -17); q.lineTo(-6, -15); q.lineTo(5, -23); q.lineTo(16, -13); q.lineTo(26, -11); q.lineTo(34, 0); q.lineTo(47, 9); q.quadraticCurveTo(38, 18, 30, 11); q.quadraticCurveTo(20, 24, 11, 13); q.quadraticCurveTo(-1, 20, -9, 12); q.quadraticCurveTo(-21, 25, -29, 12); q.quadraticCurveTo(-40, 18, -46, 10); };
  const kruemel = q => { for (const [x, y, r] of [[-52, 16, 5], [51, 18, 5.5], [-39, 27, 4]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } };
  shape(k, w, null, "#fff", 16); shape(k, w, ASCHE[1], INK, 7);
  inside(k, w, () => { k.fillStyle = ASCHE[2]; k.beginPath(); k.ellipse(-8, -14, 30, 11, -0.1, 0, TAU); k.fill(); k.fillStyle = ASCHE[0]; k.beginPath(); k.ellipse(6, 20, 52, 12, 0, 0, TAU); k.fill(); });
  shape(k, w, null, INK, 6); shape(k, kruemel, ASCHE[1], INK, 4);
  for (const [x, y] of [[-20, 1], [14, 3], [29, 4]]) shape(k, ell(x, y, 4.5, 3), FEUER[1], null);
}, 1.5));
/** Phönixküken, sitzt bei 0,0 und schaut den Betrachter an; flattert mit Stummelflügeln */
function kueken(c, t) {
  const hoch = Math.sin(t * 17) * 0.45;
  for (const f of [-1, 1]) { c.save(); c.scale(f, 1); at(c, 24, -34, -0.35 - hoch, 1, () => blit(c, layer("phx-stummel", -12, -28, 54, 32, k => {
    const w = q => { q.moveTo(-4, -10); q.quadraticCurveTo(16, -22, 42, -15); q.quadraticCurveTo(37, -5, 30, -3); q.quadraticCurveTo(36, 3, 33, 9); q.quadraticCurveTo(26, 10, 21, 8); q.quadraticCurveTo(23, 15, 18, 19); q.quadraticCurveTo(4, 18, -4, 8); q.closePath(); };
    shape(k, w, null, "#fff", 16); shape(k, w, FEUER[1], INK, 7); shape(k, q => { q.moveTo(0, -5); q.quadraticCurveTo(14, -13, 28, -10); q.quadraticCurveTo(16, 0, 2, 2); q.closePath(); }, FEUER[2], null);
  }, 1.5))); c.restore(); }
  blit(c, layer("phx-kueken", -46, -112, 46, 12, k => {
    const schopf = q => { q.moveTo(-20, -60); q.quadraticCurveTo(-30, -80, -20, -94); q.quadraticCurveTo(-14, -84, -7, -82); q.quadraticCurveTo(-6, -98, 6, -104); q.quadraticCurveTo(6, -90, 12, -82); q.quadraticCurveTo(18, -86, 24, -94); q.quadraticCurveTo(30, -78, 20, -60); q.closePath(); };
    const ei = ell(0, -38, 32, 36);
    k.beginPath(); schopf(k); ei(k); strich(k, 17, "#fff"); shape(k, schopf, FEUER[0], INK, 7); shape(k, q => { q.moveTo(-12, -62); q.lineTo(-13, -78); q.lineTo(-3, -73); q.lineTo(3, -88); q.lineTo(8, -73); q.lineTo(16, -78); q.lineTo(13, -62); q.closePath(); }, FEUER[2], null);
    shape(k, ei, GOLD, INK, 7);
    inside(k, ell(0, -38, 29, 33), () => { shape(k, ell(0, -2, 38, 18), FEUER[1], null); shape(k, ell(-6, -66, 22, 9), GOLD_H, null); });
    for (const f of [-1, 1]) { shape(k, ell(f * 13, -45, 9.5, 12), INK, null); shape(k, ell(f * 13 + 3, -50, 4), "#fff", null); shape(k, ell(f * 23, -31, 5, 3.5), "#ff7a4a", null); }
    shape(k, q => { q.moveTo(-9, -35); q.quadraticCurveTo(0, -41, 9, -35); q.quadraticCurveTo(5, -21, 0, -19); q.quadraticCurveTo(-5, -21, -9, -35); }, FEUER[1], INK, 4);
  }, 1.5));
}
/** Rauchfähnchen mit Kringel, steigt bei 0,0 auf; h: Höhe */
const kringel = (c, h, t) => { const w = Math.sin(t * 8) * 4; for (const [b, f] of [[17, "#fff"], [11, INK], [5, ASCHE[2]]]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-20, -h * 0.25, 18 + w, -h * 0.45, w, -h * 0.72); c.bezierCurveTo(-12 + w, -h * 0.98, -34 + w, -h * 0.86, -24 + w, -h * 0.68); c.bezierCurveTo(-20 + w, -h * 0.6, -10 + w, -h * 0.66, -14 + w, -h * 0.76); strich(c, b, f); } };

/** Der Flügelschlag wirbelt Glut vom Rasen auf */
function wirbel(s, a) { for (let i = 0; i < a.n(20); i++) { const u = rand(-1, 1); a.P({ type: "spark", ...welt(s, s.X / s.gr + u * 330, rand(-30, -4)), vx: u * s.dir * 420, vy: rand(-260, -40), life: rand(0.3, 0.6), size: rand(4, 7), col: FEUER[1 + i % 3], drag: 2.5 }); } }
/** Platz der Brust in Welteinheiten vom Tor: der Ball hängt frei neben den Spielern, vor allem neben dem Gegner */
function platz(s) {
  const [ich, er] = [s.i, 1 - s.i].map(i => Math.abs(s.pos[i] - welt(s, 0, 0).x)), nah = (p, x, b) => Math.max(0, b - Math.abs(p - x));
  const eng = x => nah(er, x, 145) * 2 + nah(ich, x, 110) + nah(er, x + 125 * s.ende, 110);
  return [745, 775, 810, 840, 870, 900, 700, 640, 580, 520, 460, 400].reduce((m, x) => (eng(x) < eng(m) ? x : m));
}
/** Uhr der Pointe: Feder landet, verpufft, Küken schlüpft, Küken fliegt davon */
const AN = 0.42, LANDET = 0.8, PUFF = 0.98, KUEKEN = 1.12, FORT = 1.46;

export default {
  dur: ENDE, still: 1.24, hoch: 414, ball: true, react: { opp: ["phxfeder", AN] },
  reaktionen: {
    // Feder schaukelt herab, steckt wippend im Haar und verpufft; aus der Asche schlüpft das Küken und fliegt der Mama nach
    phxfeder(p, r, k) {
      const t = reducedMotion() ? 1.24 : k + AN, q = Math.min(1, (t - AN) / (LANDET - AN)), w = (1 - q) * 6.2, nach = Math.max(0, t - LANDET), russig = smooth((t - PUFF) / 0.05), ab = Math.max(0, t - FORT);
      // kommt von der Seite, die vom Reiter weg liegt
      const seite = (p.i ? -1 : 1) * ((p.i ? W - p.x : p.x) > 850 ? 1 : -1), x = Math.sin(w) * 62 + seite * (1 - q) * 110, wippt = Math.sin(nach * 30) * Math.exp(-nach * 8) * 0.4, g = r / 50;
      const steckt = q > 0.86, federn = c => at(c, p.x + x + r * 0.3 * q, p.y - r * 0.72 - (1 - q) * 220, mix(-0.35, -1.2, smooth(q * 3 - 2)) + Math.cos(w) * 0.5 * (1 - q) + wippt, g * mix(0.6, 1.15, eo((t - AN) * 5)), () => feder(c, t > PUFF - 0.06));
      const blinzelt = (t > PUFF && t < PUFF + 0.1) || (t > 1.36 && t < 1.43);
      return {
        mood: "sad", rot: wippt * 0.16,
        back(c) { if (steckt && t < PUFF + 0.03) federn(c); },
        face(c) {
          c.lineCap = "round";
          if (russig) {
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
          const auf = back((t - PUFF) * 9), raus = back((t - KUEKEN) / 0.14), weg = aus({ dur: ENDE, t }, 0.1);
          at(c, p.x, p.y - r * 1.02, 0, g, () => {
            at(c, 0, -34, 0, 1, () => russ(c, (t - PUFF) / 0.36));
            if (t > 1.2) { c.save(); c.globalAlpha *= weg; at(c, -47, 2, 0, 1, () => kringel(c, 84 * eo(reducedMotion() ? 1 : (t - 1.2) * 6), t)); c.restore(); }
            if (raus > 0.05) at(c, 0, -6 - Math.abs(Math.sin((t - KUEKEN) * 13)) * 8 - ab * ab * 52000, ab ? 0 : Math.sin(t * 11) * 0.08, 1.12 * raus, () => {
              if (ab) at(c, 0, -20, Math.PI, 1, () => zungen(c, [{ x: 0, y: 0, w: 24, h: Math.min(150, ab * 3200), p: 0 }], t, FEUER.slice(1)));
              kueken(c, t);
            });
            at(c, 0, 0, 0, auf, () => haufen(c));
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
    einmal(s, "abflug", AB + 0.03, () => { a.shake(16); wirbel(s, a); });
    if (!a.calm && t > 0.12 && t < 1.35) for (let i = 0; i < (a.hi ? 2 : 1); i++) a.P({ type: "dot", ...welt(s, p.x + rand(-300, 120), p.y + rand(-30, 90)), vx: rand(-60, 60), vy: rand(-160, 60), life: rand(0.35, 0.7), size: rand(4, 8), col: FEUER[i + 1] });
    feld(c, s, () => {
      // Tor lodert auf und glimmt lange nach
      const h = takt(t, [[0, 0.3], [0.09, 1.08], [0.3, 0.8], [0.7, 0.42], [1.25, 0.3], [1.52, 0]]);
      for (const f of s.z) f.h = f.h0 * h; zungen(c, s.z, t, FEUER.slice(1));
      const schnell = t < 0.6 ? smooth((t - 0.1) / 0.08) * smooth((0.62 - t) / 0.22) : smooth((t - 1.34) / 0.06);
      if (schnell > 0.02 && !a.calm) { c.save(); c.globalAlpha *= schnell; baender(c, spur(s, t), FEUER.slice(1)); c.restore(); }
      if (t > 0.09) vogel(c, s);
    });
  },
  front(c, s) {
    // Flammen vor dem Netz, aus denen der Vogel hervorbricht
    const t = s.t, h = takt(t, [[0, 0.4], [0.09, 1], [0.32, 0]]);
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
