// Phönix-Ritt: Der Torschütze reitet auf einem Feuervogel aus dem brennenden Tor, der Ball glüht in den Krallen. Eine Feder
// landet im Haar des Gegners und verpufft; aus der Asche schlüpft ein Küken und saust dem großen Vogel nach.
import {
  back, bei, blit, box, clamp, drawBall, drawHead, einmal, ell, ENDE, eo, feld, glow, INK, inside, layer, mix, poly, rand, rohr, shape, smooth, strich, TAU, welt, zungen,
} from "../../zeichnen.js";

const L = 5;   // Kontur

// ---------- Farben: der Vogel ist immer rot und gold, die Teamfarbe tragen Schal und Reiter ----------
const FEUER = ["#d81f3c", "#ff6a1c", "#ffc02b", "#fff6c4"], FLAMME = FEUER.slice(1);   // von außen nach innen
const SCHWEIF = ["#86103a", "#c92a2c", "#f5762a"];   // dunkler, damit sich Feder, Küken und Spieler davor abheben
const LEIB = "#ee3a20", LICHT = "#ff8a3c", DUNKEL = "#a5143a", GOLD = "#ffc727", GOLD_HELL = "#fff3b0";
const ASCHE = ["#6b6579", "#a8a2b6", "#d6d2de"], RUSS = "#38323f";

// ---------- Zeitplan ----------
const FEDER_AB = 0.4, LANDET = 0.74, PUFF = 0.9, SCHLUEPFT = 1.0, STILL = 1.12, ABFLUG = 1.2, HINTERHER = 1.29, SCHUETTELT = [1.36, 1.49];

/** Kurve aus Stützstellen [Zeit, Wert], dazwischen weich */
const kurve = l => t => {
  const k = l.findIndex(p => p[0] > t);
  return k === 0 ? l[0][1] : k < 0 ? l.at(-1)[1] : mix(l[k - 1][1], l[k][1], smooth((t - l[k - 1][0]) / (l[k][0] - l[k - 1][0])));
};
const schlag = kurve([[0.2, 0.3], [0.42, -0.9], [0.63, 0.7], [0.83, -0.5], [1.04, 0.62], [1.16, 0.8], [1.26, -0.6]]);   // Flügel: 1 hoch, -1 unten
const falte = kurve([[0.12, 0.85], [0.32, 0], [ABFLUG - 0.04, 0], [ABFLUG + 0.08, 1]]);   // 1: Flügel angelegt wie ein Pfeil
const tiefe = kurve([[0.3, 0], [0.42, 14], [0.7, 14], [0.95, 0], [ABFLUG - 0.08, 0], [ABFLUG, 22], [ABFLUG + 0.1, 32]]);   // weicht dem Band aus, duckt sich
const neigung = kurve([[0.1, -0.2], [0.24, 0.12], [0.46, 0.03], [0.86, -0.05], [1.12, 0.02], [ABFLUG, -0.06], [ABFLUG + 0.12, 0.36]]);
const lodern = kurve([[0, 0.3], [0.09, 1.08], [0.3, 0.8], [0.7, 0.42], [1.25, 0.3], [1.52, 0]]);   // Feuer im Tor
const vorNetz = kurve([[0, 0.4], [0.09, 1], [0.32, 0]]);   // Flammen vor dem Netz

/** Linienzug: erster Punkt, dann je nach Länge Gerade [x, y], Bogen [2 Punkte] oder Kurve [3 Punkte] */
const linie = (start, ...l) => q => { q.moveTo(...start); for (const p of l) (p.length === 2 ? q.lineTo(...p) : p.length === 4 ? q.quadraticCurveTo(...p) : q.bezierCurveTo(...p)); };
const flaeche = (...l) => q => { linie(...l)(q); q.closePath(); };
const zug = (c, pfad, breite, farbe) => { c.beginPath(); pfad(c); strich(c, breite, farbe); };
/** Fläche ohne Kontur */
const fleck = (c, pfad, farbe) => shape(c, pfad, farbe, null);
/** Mehrere Ellipsen [x, y, rx, ry, rot] in einem Pfad: spart je Bild Füllungen */
const ellipsen = l => q => { for (const [x, y, rx, ry, rot = 0] of l) { q.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx); q.ellipse(x, y, rx, ry, rot, 0, TAU); } };
/** Fläche, deren Bemalung an der Kontur endet */
const bemalt = (c, pfad, farbe, breite, malen) => { fleck(c, pfad, farbe); inside(c, pfad, malen); zug(c, pfad, breite, INK); };
/** Streifen: mit geraden Enden gezeichnet */
const stumpf = (c, fn) => { c.lineCap = "butt"; fn(); c.lineCap = "round"; };
/** Für beide Seiten: f = -1 gespiegelt, f = 1 wie gezeichnet */
const beidseits = (c, fn) => { for (const f of [-1, 1]) { c.save(); c.scale(f, 1); fn(f); c.restore(); } };

// ---------- Flug ----------
/** Platz des Vogels in Welteinheiten vom Tor (die Kamera fährt): der Ball hängt frei neben den Spielern, vor allem neben dem Gegner */
function platz(s) {
  const [ich, er] = [s.i, 1 - s.i].map(i => Math.abs(s.pos[i] - welt(s, 0, 0).x)), nah = (p, x, b) => Math.max(0, b - Math.abs(p - x));
  const eng = x => nah(er, x, 165) * 2 + nah(ich, x, 110) + nah(er, x + 125 * s.ende, 110);
  return [775, 810, 840, 870, 900, 740, 700, 640, 580, 520, 460, 400].reduce((m, x) => (eng(x) < eng(m) ? x : m));
}
/** Lage der Brust: flach aus dem Tor zum Platz, dort im Takt der Flügel wippen, ducken und unter dem Band davonschießen */
function lage(s, t) {
  const k = eo((t - 0.08) / 0.36), r = 1 - k, X = s.X / s.gr, steht = smooth((t - 0.3) / 0.2), ab = Math.max(0, t - ABFLUG);
  const bahn = (a, b, c, d) => a * r ** 3 + 3 * b * r * r * k + 3 * c * r * k * k + d * k ** 3;
  return {
    x: bahn(-60, 200, X * 0.7, X) + (t - 0.8) * 30 * steht + ab ** 3 * 84000,
    y: bahn(-60, -120, -215, -182) + schlag(t - 0.05) * 11 * steht + tiefe(t) - ab * ab * 1200,
    rot: neigung(t), g: mix(0.4, 1, back((t - 0.06) / 0.3)),
  };
}

const vorn = kurve([[0.45, 0.7], [0.75, 0.88]]);   // vorderer Flügel offen: perspektivisch kürzer, bleibt so ganz im Bild
// ---------- Flügel ----------
/** Schulter bei 0,0, zeigt nach rechts: drei Lagen Flammenfedern, Kiele und Arm als Pfade; an: Winkel des angelegten Flügels */
function fluegelPfade(t, an) {
  const auf = schlag(t), spaet = schlag(t - 0.05), zu = falte(t), kurz = mix(1, 0.62, zu) - Math.sin(zu * Math.PI) * 0.15;
  const oberarm = mix(-0.3 - auf * 0.42, an - 0.3, zu), unterarm = mix(0.02 - spaet * 0.5, an, zu), spitze = mix(-0.06 - spaet * 0.52, an + 0.05, zu), innen = mix(1.72, an + 0.22, zu);
  const E = [Math.cos(oberarm) * 104 * kurz, Math.sin(oberarm) * 104 * kurz], H = [E[0] + Math.cos(unterarm) * 128 * kurz, E[1] + Math.sin(unterarm) * 128 * kurz];
  const amArm = u => [0, 1].map(i => (u < 0.45 ? E[i] * u / 0.45 : mix(E[i], H[i], (u - 0.45) / 0.55)));
  const kiele = new Path2D();
  const lagen = [[9, 1], [6, 0.66], [4, 0.36]].map(([n, lang], nr) => {
    // Jede Feder rechnet Punkte aus Anteil der Länge und Abstand zur Mitte
    const federn = Array.from({ length: n }, (_, j) => {
      const q = j / (n - 1), [x, y] = amArm(1 - q * 0.94), w = mix(spitze, innen, q ** 0.85), l = mix(238, 128, q ** 0.7) * lang * kurz * (1 + 0.05 * Math.sin(t * 13 + j * 1.9 + nr));
      return (v, quer) => [x + (Math.cos(w) * v - Math.sin(w) * quer) * l, y + (Math.sin(w) * v + Math.cos(w) * quer) * l];
    });
    const p = new Path2D(), punkte = [[0, -8], [E[0], E[1] - 10, H[0], H[1] - 6], [...federn[0](0.6, -0.13), ...federn[0](1, -0.06)]];
    federn.forEach((f, j) => {
      if (!nr) linie(f(0.62, -0.05), [...f(0.8, -0.07), ...f(0.9, -0.06)])(kiele);
      const g = federn[j + 1]; if (!g) return;
      const a = f(0.7, 0.06), b = g(0.7, -0.06);
      punkte.push([...f(0.84, 0.1), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [...g(0.86, -0.17), ...g(1, -0.06)]);
    });
    flaeche(...punkte, [...federn[n - 1](0.6, 0.2), -6, 26])(p);
    return p;
  });
  const S = [mix(E[0], H[0], 0.93), mix(E[1], H[1], 0.93) - 5], sichel = (oben, unten, y0, y1) => flaeche([-6, y0], [E[0], E[1] + oben, ...S], [E[0] * 0.9, E[1] * 0.9 + unten, -6, y1]);
  return { lagen, kiele, arm: sichel(-13, 17, -24, 30), licht: sichel(-9, 2, -15, -1) };
}
function fluegel(c, { lagen, kiele, arm, licht }) {
  c.lineWidth = 13; c.strokeStyle = INK; c.stroke(lagen[0]);
  lagen.forEach((p, k) => { c.fillStyle = FEUER[k]; c.fill(p); if (!k) { c.lineWidth = 7; c.strokeStyle = FEUER[1]; c.stroke(kiele); } });
  shape(c, arm, LEIB, INK, 8); fleck(c, arm, LEIB); fleck(c, licht, LICHT);
}

// ---------- Schweif und Feuerspur ----------
/** Flammenbänder: je Band Punkte { x, y, b halbe Breite }; innere Lagen schmaler und kürzer */
function baender(c, l, farben) {
  const pfad = (breit, lang) => {
    c.beginPath();
    for (const p of l) {
      const n = Math.round((p.length - 1) * lang);
      const kante = f => p.slice(0, n + 1).map((q, k) => {
        const v = p[Math.max(0, k - 1)], w = p[Math.min(p.length - 1, k + 1)], b = k === n ? 0 : q.b * breit * f / (Math.hypot(w.x - v.x, w.y - v.y) || 1);
        return [q.x - (w.y - v.y) * b, q.y + (w.x - v.x) * b];
      });
      const mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], hin = kante(1), her = kante(-1);
      c.moveTo(...hin[0]);
      for (let k = 1; k < n; k++) c.quadraticCurveTo(...hin[k], ...(k === n - 1 ? hin[k] : mitte(hin[k], hin[k + 1])));
      c.lineTo(...hin[n]);
      for (let k = n - 1; k > 0; k--) c.quadraticCurveTo(...her[k], ...mitte(her[k], her[k - 1]));
      c.lineTo(...her[0]); c.closePath();
    }
  };
  pfad(1, 1); strich(c, 12, INK);
  [[1, 1], [0.62, 0.9], [0.28, 0.78]].forEach((m, k) => { pfad(...m); c.fillStyle = farben[k]; c.fill(); });
}
/** Schweiffedern hinken der Flugbahn nach: zur Pointe schwenken sie weg vom Küken, beim Abflug liegen sie eng hinter dem Leib */
function schweif(s, t) {
  const eng = smooth((t - ABFLUG) / 0.08), hoch = 0.24 * smooth((t - 0.8) / 0.25), folgt = mix(mix(0.05, 0.12, smooth((t - 0.2) / 0.2)), 0.012, eng);
  return [[-0.2, 310], [-0.01, 410], [0.18, 430], [0.37, 340]].map(([winkel, lang], i) => Array.from({ length: 8 }, (_, k) => {
    const q = k / 7, p = lage(s, t - q * folgt), l = q * lang * smooth((t - 0.06) / 0.34) * mix(1, 0.62, eng), w = mix(winkel + hoch, (winkel - 0.08) * 0.5 - 0.06, eng);
    const weht = (Math.sin(t * 9 - q * 5 + i * 1.3) * 24 * q - q * q * 26) * (1 - eng * 0.7);
    return {
      x: p.x - Math.cos(p.rot) * 30 * eng - Math.sin(p.rot) * 56 * p.g - Math.cos(w) * l,
      y: p.y + Math.cos(p.rot) * mix(56, 20, eng) * p.g - Math.sin(w) * l + weht,
      b: (7 + 21 * Math.sin(q * 2.6) ** 2 * (0.7 + q * 0.5)) * p.g,
    };
  }));
}
/** Schmuckaugen auf den Schweifspitzen, wie beim Pfau */
function pfauenaugen(c, federn) {
  const auge = r => ellipsen(federn.map(p => [mix(p[5].x, p[6].x, 0.3), mix(p[5].y, p[6].y, 0.3), r * 1.5, r, Math.atan2(p[6].y - p[5].y, p[6].x - p[5].x)]));
  fleck(c, auge(13), INK); fleck(c, auge(9), GOLD); fleck(c, auge(4.5), FEUER[0]);
}
/** Feuerspur entlang der letzten Flugbahn; k: Stärke 0 bis 1 */
const feuerspur = (s, t, k) => Array.from({ length: 10 }, (_, j) => {
  const q = j / 9, [zurueck, breit] = t > ABFLUG ? [0.16, 118] : [0.2, 82], { x, y } = lage(s, t - q * zurueck);
  return { x, y, b: k * breit * Math.sqrt(1 - q) * Math.min(1, 0.3 + q * 4) * (1 + 0.28 * Math.sin(j * 2.4 - t * 30)) };
});

// ---------- Leib, Kopf, Beute ----------
const HALS = [140, -92], BEUTE = [4, 120];   // Mitte von Kopf und Ball am Leib
/** Dunkles Rückengefieder wie ein aufgestellter Mantel: hebt den Reiter ab und bindet die Flügel in die Schultern ein */
function mantel(c) {
  const federn = f => q => [104, 128, 134, 124, 110, 96, 78].forEach((lang, j) => {
    const w = -3.05 + j * 0.4, x = Math.cos(w), y = Math.sin(w), ort = (v, quer) => [(x * v * lang - y * quer * 24) * f, (y * v * lang + x * quer * 24) * f];
    flaeche(ort(0, 1), [...ort(0.6, 1.2), ...ort(1, 0)], [...ort(0.6, -1.2), ...ort(0, -1)])(q);
  });
  zug(c, federn(1), 11, INK); [1, 0.72, 0.4].forEach((f, n) => fleck(c, federn(f), [SCHWEIF[0], DUNKEL, SCHWEIF[1]][n]));
}
/** Beine und Krallen, die den Ball bei BEUTE umklammern */
const krallen = c => beidseits(c, () => {
  rohr(c, linie([14, -72], [20, -56, 20, -40]), 11, GOLD);
  for (const zehe of [linie([20, -38], [44, -28, 35, 0]), linie([20, -38], [22, -24, 13, -8])]) rohr(c, zehe, 8, GOLD);
  zug(c, linie([17, -66], [23, -54, 22, -40]), 3, GOLD_HELL);
});
/** Rumpf und geschwungener Hals in einem Umriss, stolze Brust nach rechts */
const leib = c => blit(c, layer("phoenix-leib", -182, -186, 166, 136, k => {
  bei(k, -30, -34, 0, 1, () => mantel(k)); bei(k, ...BEUTE, 0, 1, () => krallen(k));
  const umriss = flaeche([120, -124], [80, -112, 66, -62, 14, -64], [-42, -72, -76, -40, -70, 6], [-64, 50, -34, 76, -4, 84], [42, 78, 80, 46, 82, 4], [83, -26, 108, -46, 156, -66]);
  // Flammenlatz: folgt der Brust bis in den Hals, unten gezackt
  const latz = (b, h, farbe) => fleck(k, flaeche(
    [136, -84], [74, -70 + b * 0.2, 28 - b, -46, 26 - b, h * 0.3], [24 - b, h * 0.7, 30 - b * 0.6, h * 0.9], [30 - b * 0.42, h * 0.56], [26, h * 1.25],
    [30 + b * 0.42, h * 0.56], [36 + b * 0.6, h * 0.85], [34 + b, h * 0.3, 36 + b, -10], [40 + b, -40, 106, -54, 150, -68]), farbe);
  bemalt(k, umriss, LEIB, L + 2, () => {
    fleck(k, ell(-24, 88, 92, 46, 0.12), DUNKEL);
    latz(52, 50, FEUER[1]); latz(39, 35, FEUER[2]); latz(23, 18, FEUER[3]);
    for (const [x, y] of [[-52, -8], [-34, 16], [-54, 28]]) zug(k, linie([x - 11, y - 8], [x, y + 12, x + 11, y - 8]), 6, DUNKEL);
    zug(k, linie([112, -112], [80, -100, 62, -52, 14, -54], [-22, -60, -46, -48, -56, -26]), 9, LICHT);
  });
}));
/** Kopf im Profil nach rechts, Mitte 0,0 */
const kopf = (c, lacht) => blit(c, layer(`phoenix-kopf${lacht}`, -106, -122, 102, 46, k => {
  const kamm = f => q => {
    for (const [w, l] of [[-3.05, 60], [-2.66, 90], [-2.24, 82], [-1.78, 50]]) {
      const x = Math.cos(w), y = Math.sin(w), a = l * f, b = 17 * f, ort = (v, quer) => [x * v - y * quer, y * v + x * quer];
      flaeche(ort(20, b), [...ort(24 + a * 0.6, b * 1.2), x * (24 + a) - 8 * f, y * (24 + a)], [...ort(24 + a * 0.5, -b * 1.3), ...ort(20, -b)])(q);
    }
  };
  zug(k, kamm(1), 11, INK); [1, 0.7, 0.36].forEach((f, n) => fleck(k, kamm(f), FLAMME[n]));
  shape(k, flaeche([22, -20], [56, -26, 88, -10, 92, 26], [76, 12, 56, 16, 24, 20]), GOLD, INK, L + 1);
  zug(k, linie([40, -13], [64, -13, 78, 2]), 5, GOLD_HELL); zug(k, linie([30, 7], [48, 10, 66, 5]), 4, INK);
  shape(k, ell(0, 0, 39, 36), LEIB, INK, L + 1);
  inside(k, ell(0, 0, 36, 33), () => { fleck(k, ell(-4, -28, 34, 14), LICHT); fleck(k, ell(-8, 36, 40, 14), DUNKEL); });
  if (lacht) return zug(k, q => q.arc(8, 2, 15, Math.PI * 1.08, Math.PI * 1.92), 7, INK);
  shape(k, ell(7, -3, 18, 20), "#fff", INK, 4); fleck(k, ell(12, -2, 11.5, 14), GOLD); fleck(k, ell(13, -2, 8, 11), INK); fleck(k, ell(16, -8, 4.5), "#fff");
  zug(k, linie([-18, -17], [-4, -32, 18, -27]), 6, INK);
}));
/** Der glühende Ball vor einer Flammensonne */
function beute(c, s, t) {
  bei(c, 0, 0, Math.sin(t * 6) * 0.1, 1 + Math.sin(t * 9) * 0.05, () => blit(c, layer("phoenix-sonne", -72, -72, 72, 72, k => {
    const ort = (r, j) => [Math.cos(j / 9 * TAU) * r, Math.sin(j / 9 * TAU) * r], stern = r => flaeche(ort(r, 0), ...Array.from({ length: 9 }, (_, j) => [...ort(r * 0.62, j + 0.5), ...ort(r, j + 1)]));
    shape(k, stern(66), FEUER[1], INK, L); fleck(k, stern(58), FEUER[2]); fleck(k, ell(0, 0, 40), FEUER[3]);
  })));
  drawBall(c, s.skin, 0, 0, 33, t * 3);
}

// ---------- Reiter ----------
/** Fanschal in Teamfarbe und Weiß: das Ende flattert vor der Brust, der Ring liegt eng um den Hals */
function schal(c, s, t) {
  const weht = k => 88 + Math.sin(t * 15 - k) * 8, ende = y => linie([88, -22], [106, -4, weht(0), 16, weht(1) + 16, y]), ring = linie([50, -78], [54, -46, 68, -26, 95, -22]);
  const streifen = (pfad, breite, muster) => { c.setLineDash(muster); zug(c, pfad, breite, s.col); c.setLineDash([]); };
  stumpf(c, () => { zug(c, ende(61), 42, "#fff"); zug(c, ende(57), 34, INK); zug(c, ende(52), 24, "#fff"); streifen(ende(52), 24, [30, 10, 13, 10, 13, 10, 60]); });
  zug(c, ring, 38, INK); zug(c, ring, 28, "#fff"); stumpf(c, () => streifen(ring, 28, [8, 11, 13, 11, 13, 11]));
}
/** Torschütze im Sattel, Hüfte bei 0,0: ein Arm jubelt, die andere Hand hält den Schal wie einen Zügel */
function reiter(c, s, t) {
  bei(c, -14, -38, Math.sin(t * 13) * 0.08, 1, () => blit(c, layer(`phoenix-arm${s.i}`, -108, -94, 16, 16, k => {
    const arm = linie([0, 0], [-52, 10, -78, -54]);
    zug(k, arm, 29, "#fff"); fleck(k, ell(-84, -70, 20), "#fff");
    rohr(k, arm, 16, "#fff"); stumpf(k, () => zug(k, linie([-69, -41], [-75, -50]), 18, s.col));
    shape(k, ell(-84, -70, 15), "#fff", INK, L); for (const x of [-89, -81]) zug(k, linie([x, -74], [x + 1, -66]), 3, INK);
  }, 1.25)));
  blit(c, layer(`phoenix-reiter${s.i}${s.ch}`, -100, -170, 110, 100, k => {
    const decke = flaeche([-42, -8], [0, -20, 42, -10], [46, 40], [30, 52], [14, 44], [-2, 56], [-18, 44], [-32, 50]);
    const rumpf = flaeche([-20, -52], [0, -58, 20, -50], [22, -24, 18, 2], [-26, 2], [-28, -28, -20, -52]);
    const hose = flaeche([-27, -4], [16, -6], [44, -2, 53, 16], [30, 34], [18, 20, -10, 20], [-30, 18, -27, -4]);
    const schuh = flaeche([12, 58], [39, 62], [44, 70, 62, 73], [74, 77, 70, 89], [8, 87]);
    const bein = linie([39, 22], [38, 42, 26, 62]), zuegel = linie([6, -34], [30, -8, 68, -26]);
    // Schatten auf dem Vogelrücken, damit der Reiter aufsitzt
    bei(k, -7, 9, 0, 1, () => { for (const teil of [decke, schuh]) shape(k, teil, "rgba(70,4,44,.42)", "rgba(70,4,44,.42)", 14); });
    bemalt(k, decke, "#4a1048", L, () => zug(k, decke, 13, GOLD));
    for (const teil of [rumpf, hose, schuh]) zug(k, teil, 13, "#fff");
    for (const teil of [bein, zuegel]) zug(k, teil, 29, "#fff");
    rohr(k, bein, 18, "#fff"); stumpf(k, () => { for (const [u, v] of [[36, 41], [33, 49]]) zug(k, linie([u - 9, v - 3], [u + 9, v + 3]), 4, s.col); });
    shape(k, schuh, s.col, INK, L); shape(k, box(6, 82, 66, 11, 5), "#fff", INK, 4);
    for (const [u, v] of [[42, 68], [52, 72]]) zug(k, linie([u, v], [u - 5, v + 7]), 4, "#fff");
    bemalt(k, rumpf, "#fff", L, () => { for (const [m, farbe] of [[[-34, 80, 13], s.col], [[-14, 80, 8], s.col], [[-60, 24, 70], "rgba(20,24,60,.16)"]]) fleck(k, box(-40, ...m, 0), farbe); });
    shape(k, hose, s.col, INK, L); zug(k, linie([47, 12], [27, 27]), 5, "#fff");
    rohr(k, zuegel, 16, "#fff"); stumpf(k, () => zug(k, linie([48, -18], [55, -20]), 16, s.col)); shape(k, ell(70, -28, 13), "#fff", INK, L);
    drawHead(k, s.ch, 2, -84, 41, { dir: 1, mood: "happy", look: 0, t: 0 });
  }, 1.25));
}

function vogel(c, s) {
  const t = s.t, p = lage(s, t), zu = falte(t), federn = schweif(s, t);
  baender(c, federn, SCHWEIF); if (t > 0.3) pfauenaugen(c, federn);
  bei(c, p.x, p.y, p.rot, p.g, () => {
    // Angelegt zeigen beide Flügel nach hinten, der vordere schwingt dafür unter dem Leib durch
    const offen = !zu && fluegelPfade(t, 0);
    const schwung = 1 - Math.sin(zu * Math.PI) * 0.65;
    beidseits(c, f => bei(c, 40, -30, 0, f < 0 ? 1 : mix(vorn(t), 1, zu) * schwung, () => fluegel(c, offen || fluegelPfade(t, f < 0 ? 0.2 : 2.95)), f < 0 ? 1 : schwung));
    bei(c, ...BEUTE, 0, 1, () => beute(c, s, t));
    leib(c); schal(c, s, t);
    bei(c, -30, -44 - schlag(t - 0.09) * 4, zu * 0.16 - p.rot * 0.4, 1, () => reiter(c, s, t));
    bei(c, ...HALS, -p.rot * 0.5 + schlag(t - 0.08) * 0.08, 1.06, () => kopf(c, t > SCHLUEPFT - 0.02 && t < ABFLUG - 0.02));
  });
}
/** Der Flügelschlag wirbelt Glut vom Rasen auf */
function wirbel(s, a) {
  for (let i = 0; i < a.n(14); i++) {
    const u = rand(-1, 1);
    a.P({ type: "spark", ...welt(s, s.X / s.gr + u * 330, rand(-30, -4)), vx: u * s.dir * 420, vy: rand(-260, -40), life: rand(0.3, 0.6), size: rand(4, 7), col: FLAMME[i % 3], drag: 2.5 });
  }
}

// ---------- Pointe am Kopf des Gegners ----------
/** Goldene Flammenfeder mit hellem Rand, Kiel bei 0,0, zeigt nach rechts, 150 lang */
const feder = c => blit(c, layer("phoenix-feder", -38, -66, 170, 48, k => {
  const umriss = flaeche(
    [6, 4], [2, -12, 14, -20], [18, -14, 24, -14], [40, -34, 62, -40, 84, -40], [82, -31], [104, -44, 132, -50, 152, -46], [136, -36, 132, -22],
    [126, -10, 112, -4], [108, -13], [98, 8, 74, 17], [70, 7], [52, 26, 26, 25], [28, 19, 24, 16], [12, 16, 6, 4]), kiel = linie([-22, 12], [40, 6, 104, -28]);
  zug(k, q => { umriss(q); kiel(q); }, 26, "#fff"); zug(k, kiel, 10, INK);
  bemalt(k, umriss, GOLD_HELL, 6, () => {
    fleck(k, flaeche([-4, 9], [50, 6, 92, -20], [88, 34], [0, 34]), FEUER[2]);
    fleck(k, flaeche([78, -60], [92, -26, 66, 30], [170, 30], [170, -60]), FEUER[1]);
    fleck(k, flaeche([116, -60], [118, -26, 98, 14], [170, 30], [170, -60]), FEUER[0]);
  });
  zug(k, kiel, 6, INK);
}));
/** Aschewolke: platzt auf und zerfällt in einzelne Bällchen; k: 0 bis 1 */
function aschewolke(c, k) {
  const auf = back(k * 3), rest = 1 - smooth(k * 1.8 - 0.8), weit = auf * (1 + smooth(k * 1.5 - 0.4) * 0.6); if (rest < 0.25) return;
  const ballen = g => ellipsen([[-54, 2, 29], [-25, -28, 38], [24, -30, 36], [55, 2, 27], [2, 6, 38]].map(([x, y, r]) => [x * weit, y * weit - k * 26, r * auf * rest * g, r * auf * rest * g]));
  zug(c, ballen(1), 22, "#fff"); zug(c, ballen(1), 12, INK); fleck(c, ballen(1), ASCHE[0]);
  bei(c, -4 * auf, -7 * auf, 0, 1, () => fleck(c, ballen(0.66), ASCHE[1]));
}
/** Krümeliges Aschehäufchen mit Glutresten, Scheitel bei 0,0 */
const aschehaufen = c => blit(c, layer("phoenix-asche", -66, -36, 66, 40, k => {
  const umriss = flaeche([-46, 10], [-37, -3], [-27, -4], [-17, -17], [-6, -15], [5, -23], [16, -13], [26, -11], [34, 0], [45, 12], [0, 2, -46, 12]);
  zug(k, umriss, 16, "#fff");
  bemalt(k, umriss, ASCHE[1], 6, () => { fleck(k, ell(-8, -14, 30, 11, -0.1), ASCHE[2]); fleck(k, ell(6, 13, 52, 9), ASCHE[0]); });
  for (const [x, y] of [[-20, -1], [12, -3], [28, 0]]) fleck(k, ell(x, y, 4.5, 3), FEUER[1]);
}, 1.25));
/** Asche rieselt vom geschüttelten Kopf; k: 0 bis 1 */
function broesel(c, k) {
  const stuecke = q => [13, 8, 11, 7, 10, 14, 9].forEach((g, i) => {
    const u = i / 3 - 1, r = g * (1 - k ** 2), x = u * (30 + k * 80) + g, y = 2 - Math.sin(k * 2.8) * (4 + (i * 19) % 58) + k * k * 95;
    poly([[x - r, y + r * 0.3], [x - r * 0.2, y - r * 0.8], [x + r, y - r * 0.2], [x + r * 0.3, y + r * 0.7]])(q);
  });
  zug(c, stuecke, 7 * (1 - k ** 3), INK); fleck(c, stuecke, ASCHE[1]);
}
/** Phönixküken, sitzt bei 0,0, schaut den Betrachter an und flattert mit Stummelflügeln */
function kueken(c, t) {
  beidseits(c, () => bei(c, 24, -34, -0.35 - Math.sin(t * 17) * 0.45, 1, () => blit(c, layer("phoenix-stummel", -16, -32, 56, 34, k => {
    const umriss = flaeche([-4, -10], [16, -22, 42, -15], [37, -5, 30, -3], [36, 3, 33, 9], [26, 10, 21, 8], [23, 15, 18, 19], [4, 18, -4, 8]);
    zug(k, umriss, 21, "#fff"); shape(k, umriss, FEUER[1], INK, 7); fleck(k, flaeche([0, -5], [14, -13, 28, -10], [16, 0, 2, 2]), FEUER[2]);
  }, 1.25))));
  blit(c, layer("phoenix-kueken", -48, -118, 48, 14, k => {
    const ei = ell(0, -38, 32, 36), schopf = flaeche([-20, -60], [-30, -80, -20, -94], [-14, -84, -7, -82], [-6, -98, 6, -104], [6, -90, 12, -82], [18, -86, 24, -94], [30, -78, 20, -60]);
    zug(k, schopf, 22, "#fff"); zug(k, ei, 22, "#fff");
    shape(k, schopf, FEUER[0], INK, 7); fleck(k, poly([[-12, -62], [-13, -78], [-3, -73], [3, -88], [8, -73], [16, -78], [13, -62]]), FEUER[2]);
    shape(k, ei, GOLD, INK, 7);
    inside(k, ell(0, -38, 29, 33), () => { fleck(k, ell(0, -2, 38, 18), FEUER[1]); fleck(k, ell(-6, -66, 22, 9), GOLD_HELL); });
    beidseits(k, f => { fleck(k, ell(13, -45, 9.5, 12), INK); fleck(k, ell(13 + 3 * f, -50, 4), "#fff"); fleck(k, ell(23, -31, 5, 3.5), "#ff7a4a"); });
    shape(k, flaeche([-9, -35], [0, -41, 9, -35], [5, -21, 0, -19], [-5, -21, -9, -35]), FEUER[1], INK, 4);
  }, 1.25));
}
/** Warmer Schein, der das Küken von Flügel und Schweif des großen Vogels trennt */
const schein = c => blit(c, layer("phoenix-schein", -140, -140, 140, 140, k => glow(k, 0, 0, 140, "255,246,205", 1), 0.5));

/** Rußflecken, dazwischen bleibt das Gesicht frei */
function russflecken(c, p, r, deck) {
  c.save(); c.translate(p.x, p.y); c.scale(r, r); c.globalAlpha *= deck;
  fleck(c, ellipsen([
    [-0.52, 0.34, 0.27, 0.17, 0.4], [0.62, 0.3, 0.24, 0.19, -0.5], [0.1, 0.24, 0.15, 0.12, 0], [-0.4, -0.5, 0.36, 0.15, -0.4], [0.34, -0.58, 0.34, 0.13, 0.3], [-0.3, 0.7, 0.17, 0.09, 0.4],
  ]), RUSS);
  c.restore();
}
/** Augen des Gegners schauen der Feder und dann dem Küken nach (blick -1 bis 1); zu: kneift sie in der Asche zusammen */
function blicke(c, p, r, blick, zu) {
  for (const f of [-1, 1]) bei(c, p.x + p.dir * r * 0.14 + f * r * 0.27, p.y - r * 0.02, 0, r, () => {
    shape(c, ell(0, 0, 0.23, 0.27), "#fff", INK, 0.06);
    if (zu) { fleck(c, ell(0, 0, 0.2, 0.24), ASCHE[1]); zug(c, linie([-0.17, 0.04], [0.17, 0.04]), 0.08, INK); } else fleck(c, ell(blick * 0.08, -0.12, 0.11), INK);
  });
}
/** Die Feder schaukelt herab, steckt wippend im Haar und verpufft; aus der Asche schlüpft das Küken und fliegt der Mama nach */
function gegner(p, r, _k, _e, s) {
  if (s.t < FEDER_AB) return null;   // nach s.t: das Standbild zeigt Asche und Küken von Anfang an
  const t = s.t, faellt = 1 - clamp((t - FEDER_AB) / (LANDET - FEDER_AB), 0, 1), seit = Math.max(0, t - LANDET), wippt = Math.sin(seit * 30) * Math.exp(-seit * 8) * 0.4;
  const seite = p.x < welt(s, s.X / s.gr, 0).x ? -1 : 1, pendel = faellt * 6.2, x = Math.sin(pendel) * 62 + seite * faellt * 110, g = r / 50;   // seite: weg vom Vogel
  const [von, bis] = SCHUETTELT, weg = clamp((t - von) / (bis - von), 0, 1), russig = smooth((t - PUFF) / 0.05) * (1 - smooth(weg * 1.4 - 0.4));
  const blinzelt = (t > PUFF && t < PUFF + 0.1) || (weg > 0 && weg < 0.7);
  const raus = back((t - SCHLUEPFT) / 0.14), ab = Math.max(0, t - HINTERHER);
  const steckt = faellt < 0.14, brennt = 1 - smooth((t - PUFF + 0.07) / 0.08);   // die Feder verglüht zum Kiel hin, bevor die Wolke aufgeht
  const lehnt = mix(-1.2, -0.35, smooth(faellt * 3)) + Math.cos(pendel) * 0.5 * faellt + wippt, gross = g * mix(0.6, 1.3, eo((t - FEDER_AB) * 5)) * brennt;
  const federn = c => bei(c, p.x + x + r * 0.3 * (1 - faellt), p.y - r * 0.72 - faellt * 104, lehnt, gross, () => feder(c));
  return {
    mood: "sad", rot: wippt * 0.16 + Math.sin(weg * 14) * 0.22 * (1 - weg),
    back(c) {
      if (steckt && brennt > 0.05) federn(c);
      if (raus > 0.05 && !ab) bei(c, p.x, p.y - r * 2.3, 0, g * 1.1 * raus, () => schein(c));
    },
    face(c) { if (russig > 0.02) russflecken(c, p, r, russig); blicke(c, p, r, faellt ? x / 62 : 0, blinzelt); },
    front(c) {
      if (!steckt) federn(c);
      if (t < PUFF) return;
      const auf = back((t - PUFF) * 9), eilt = smooth(ab * 12);
      c.lineCap = c.lineJoin = "round";
      bei(c, p.x, p.y - r * 1.02, 0, g, () => {
        bei(c, 0, -34, 0, 1, () => aschewolke(c, (t - PUFF) / 0.24));
        const huepft = Math.abs(Math.sin((t - SCHLUEPFT) * 13)) * 8 * (1 - eilt);
        if (raus > 0.05) bei(c, -seite * ab ** 2 * 16500, -6 - huepft - ab ** 2 * 1800, mix(Math.sin(t * 11) * 0.08, -seite * 1.1, eilt), 1.64 * raus, () => {
          if (ab) bei(c, 0, -16, Math.PI, 1, () => zungen(c, [{ x: 0, y: 0, w: 24, h: 130 * smooth(ab * 7), p: 0 }], t, FLAMME));
          kueken(c, t);
        });
        if (weg < 1) bei(c, 0, 0, 0, auf, () => aschehaufen(c), auf * (1 - weg));
        if (weg > 0 && weg < 1) broesel(c, weg);
      });
    },
  };
}

export default {
  dur: ENDE, still: STILL, hoch: 404, ball: true, react: { opp: gegner },
  start(s, a) {
    a.shake(12); s.X = platz(s);
    s.feuer = [[-112, 170, 34], [-72, 236, 42], [-26, 262, 46], [18, 196, 38], [54, 112, 30]].map(([x, hoehe, w], i) => ({ x, hoehe, w, p: i * 2 }));
  },
  back(c, s, a) {
    const t = s.t, { x, y } = lage(s, t);
    einmal(s, "steht", 0.4, () => { a.shake(14); wirbel(s, a); });
    einmal(s, "fort", ABFLUG + 0.02, () => { a.shake(16); wirbel(s, a); });
    if (!a.calm && t > 0.12 && t < ABFLUG && rand(0, 1) < 0.5) {
      const ort = welt(s, x + rand(-300, 120), y + rand(-30, 90));
      a.P({ type: "dot", ...ort, vx: rand(-60, 60), vy: rand(-160, 60), life: rand(0.35, 0.7), size: rand(5, 9), col: FLAMME[Math.floor(rand(0, 2))] });
    }
    feld(c, s, () => {
      zungen(c, s.feuer.map(f => ({ ...f, h: f.hoehe * lodern(t) })), t, FLAMME);
      const tempo = t < 0.6 ? 0.75 * smooth((t - 0.1) / 0.08) * smooth((0.5 - t) / 0.22) : smooth((t - ABFLUG - 0.03) / 0.05) * smooth((1.47 - t) / 0.08);
      if (tempo > 0.05 && !a.calm) baender(c, [feuerspur(s, t, tempo)], FLAMME);
      if (t > 0.09) vogel(c, s);
    });
  },
  front(c, s) {
    const h = vorNetz(s.t);
    if (h > 0.05) feld(c, s, () => zungen(c, s.feuer.slice(1, 4).map(f => ({ x: f.x + 24, w: f.w * 0.8, h: f.hoehe * 0.5 * h, p: f.p + 1 })), s.t, FLAMME));
  },
};
