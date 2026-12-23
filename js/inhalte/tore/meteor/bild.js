// Meteor: kracht in den Rasen, bekommt glühende Risse und klappt auf wie eine Eierschale; darin jubelt der Torschütze im Goldpokal.
// Die Kappe landet dem Gegner als Helm auf dem Kopf, dann startet der Pokal als Rakete
import {
  back, bei, blit, box, clamp, drawBall, drawHead, einmal, ell, ENDE, eo, feld, frei, glut, GOAL_W, INK, inside, layer, mix, poly,
  rng, rohr, shade, shape, smooth, star, strich, TAU, W, welt, zungen,
} from "../../zeichnen.js";

// Zeitplan in Sekunden nach dem Tor (ton.js hat dieselben Zeiten)
const AUFPRALL = 0.2, SCHUB = [0.33, 0.45, 0.56], PLATZT = 0.68, HELM = 1.02, START = 1.37, BRUCH = 1.42;
const L = 5, R = 148, B = 162;   // Kontur, Halbmesser des Meteors, halbe Breite des Kraters
const FELS = "#6f4b7a", HELL = "#a07a9c", GLANZ = "#c7a3b8", DUNKEL = "#46305a", TIEF = "#2c1c3c", LAVA = "#f04a16", GLUT = "#ffb01f", HEISS = "#fff6c4";
const GOLD = "#ffc42e", GOLD_HELL = "#fff0a0", GOLD_DUNKEL = "#e08a14", GOLD_TIEF = "#a8560c", SAND = "#e9cfa6";

// ---------- Orte und Bewegung ----------
/** Ort im Spiel -> Feld, vom Krater aus; s.ort zählt ohne Maß, damit der Krater bei der Kamerafahrt am selben Fleck bleibt */
const vomKrater = (s, x) => ((x - welt(s, 0, 0).x) * s.dir - s.ort) / s.gr;
const abstand = (s, x) => Math.min(...s.pos.map(p => Math.abs(vomKrater(s, p) - x)));
/** 0 -> 1 mit Überschwingen, das ausklingt */
const feder = (k, w, d) => (k <= 0 ? 0 : 1 - Math.exp(-d * k) * Math.cos(w * k));
/** Hügel 0 -> 1 -> 0 über k 0..1 */
const huegel = k => Math.sin(Math.PI * clamp(k, 0, 1));
/** Reaktion am Kopf: Sprung, wenn der Boden bebt */
const hopser = t => ({ feet: true, dy: -34 * huegel((t - AUFPRALL - 0.02) / 0.2) - 9 * huegel((t - PLATZT) / 0.13) });

export default {
  vorschau: [350, 1320],
  dur: ENDE, still: 1.18, hoch: 384, ball: true, react: { opp: helmLandet, me: (_p, _r, _k, _e, s) => hopser(s.t) },
  start(s) {
    s.ort = frei(s, [200, 520, 610, 700, 780, 820, 860, 910, 950, 330].map(x => x / s.ende), 268) * s.ende;
    s.glut = glut(s);
  },
  back(c, s, a) {
    const t = s.t, k = t - PLATZT, flug = t - START;
    const krater = back((t - AUFPRALL) / 0.14) * (1 - smooth((flug - 0.1) / 0.09));
    einmal(s, "rums", AUFPRALL, () => a.shake(26));
    SCHUB.forEach((z, i) => einmal(s, "knack" + i, z, () => a.shake(5 + i * 3)));
    einmal(s, "bumm", PLATZT, () => a.shake(26));
    feld(c, s, () => {
      c.translate(s.ort / s.gr, 0);
      if (t >= AUFPRALL) { risseImRasen(c, eo((t - AUFPRALL) / 0.12) * Math.min(1, krater)); druckwelle(c, (t - AUFPRALL) / 0.3); }
      knall(c, -40, (t - AUFPRALL) / 0.17, 1.25, 0.8);
      if (krater > 0.02) kraterHinten(c, krater);
      if (k < 0) meteor(c, s, a);
      else {
        kappeFliegt(c, s, k);
        strahlen(c, -170, Math.sin(t * 5) * 0.08, back(k / 0.22) * 1.05, 1 - smooth(flug / 0.08));
        knall(c, -150, k / 0.19, 1, 1);
        if (krater > 0.02) schale(c, k, krater);
        riesenpokal(c, s, k, flug);
      }
      if (krater > 0.02) kraterVorn(c, krater);
      if (t < AUFPRALL) return;
      flammen(c, s, t - AUFPRALL);
      staubwolken(c, s, (t - AUFPRALL) / 0.42, 200, 1.2); staubwolken(c, s, (flug - 0.01) / 0.19, 40, 1.45);
      schollen(c, s, t - AUFPRALL);
      if (k > 0 && k < 0.3) splitter(c, s, k);
    });
  },
};

// ---------- Meteor ----------
const UMRISS = [[-0.98, -0.12], [-0.8, -0.62], [-0.36, -0.93], [0.16, -1], [0.66, -0.76], [0.97, -0.3], [0.94, 0.26], [0.68, 0.74], [0.18, 0.98], [-0.38, 0.9], [-0.82, 0.52]];
const FACETTEN = [
  [HELL, [[-1, -0.1], [-0.8, -0.65], [-0.35, -1], [0.2, -1], [0.05, -0.64], [-0.4, -0.46], [-0.58, 0.02]]],
  [GLANZ, [[-0.8, -0.62], [-0.36, -0.93], [-0.18, -0.74], [-0.58, -0.42]]],
  ["#805889", [[0.05, -0.64], [0.6, -0.72], [0.4, -0.28], [-0.05, -0.2]]],
  [DUNKEL, [[1, -0.3], [1, 1], [-0.6, 1], [-0.42, 0.62], [0.3, 0.6], [0.62, 0.2]]],
  [TIEF, [[1, 0.24], [1, 1], [-0.1, 1], [0.22, 0.82], [0.68, 0.54]]],
  ["#5d3f6b", [[-0.98, 0.1], [-0.6, 0.24], [-0.42, 0.62], [-0.6, 1], [-1, 0.6]]],
];
const MULDEN = [[0.38, -0.44, 0.2], [-0.46, 0.3, 0.17], [0.76, -0.06, 0.1], [-0.12, -0.78, 0.09], [0.3, 0.76, 0.12], [-0.72, -0.16, 0.07]];
/** Punkte in Halbmessern des Meteors */
const mal = pts => pts.map(([x, y]) => [x * R, y * R]);
const stein = pts => poly(mal(pts));

const linie = (c, pts, breit, farbe) => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); strich(c, breit, farbe); };
function mulde(c, x, y, b) {
  shape(c, ell(x, y, b, b * 0.8), TIEF, null);
  c.beginPath(); c.ellipse(x, y + 3, b, b * 0.8, 0, 0.2, 2.9); strich(c, 5, HELL);
}
function brocken(c) {
  blit(c, layer("meteor-brocken", -R - 8, -R - 8, R + 8, R + 8, q => {
    shape(q, stein(UMRISS), FELS, null);
    inside(q, stein(UMRISS), () => {
      for (const [farbe, l] of FACETTEN) shape(q, stein(l), farbe, null);
      for (const [x, y, b] of MULDEN) mulde(q, x * R, y * R, b * R);
    });
    shape(q, stein(UMRISS), null, INK, L + 2);
  }));
}
/** Anflug aus der Bildmitte, gestaucht aufschlagen, dann Zittern bis zum Platzen */
function meteor(c, s, a) {
  const t = s.t, e = t - AUFPRALL;
  if (e < 0) {
    const k = (t + 0.05) / (AUFPRALL + 0.05), von = s.ort > 450 ? -1 : 1, w = Math.atan2(560, -500 * von);
    bei(c, von * 500 * (1 - k), mix(-678, -118, k), w, 1, () => { feuerhuelle(c, 760, 0.72, t, s.glut); bei(c, 0, 0, von * (1 - k) * 1.2 - w - 0.1, 1, () => brocken(c)); });
    return;
  }
  const platt = e < 0.06 ? 1 : Math.exp(-13 * (e - 0.06)) * Math.cos(30 * (e - 0.06)), druck = smooth((t - 0.36) / 0.3);
  const dick = 1 + SCHUB.reduce((n, z, i) => n + (0.02 + 0.012 * i) * feder(t - z, 34, 14), 0) + 0.05 * smooth((t - 0.6) / 0.08);
  if (a.hi) strahlen(c, -130, 0.3, 0.55 + 0.35 * druck, druck * 0.9);
  imKrater(c, () => bei(c, Math.sin(t * 75) * 5 * druck, 24, Math.sin(t * 58) * 0.022 * druck, dick + 0.24 * platt, () => {
    c.translate(0, -142); c.rotate(-0.1); brocken(c); risse(c, t);
  }, dick - 0.33 * platt));
}
/** Feuer um etwas, das nach +x fliegt; spreiz: wie weit die Zungen hinten auseinanderlaufen */
function feuerhuelle(c, len, spreiz, t, farben) {
  const zipfel = [[-0.62, 0.62], [-0.3, 0.86], [0.04, 1], [0.36, 0.8], [0.66, 0.55]];
  [1, 0.72, 0.4].forEach((k, n) => {
    const b = R * (0.5 + 0.8 * k), l = len * (0.35 + 0.65 * k), v = R * (0.75 + 0.55 * k);
    c.beginPath(); c.moveTo(0, -b); c.bezierCurveTo(v * 0.9, -b, v, -b * 0.4, v, 0); c.bezierCurveTo(v, b * 0.4, v * 0.9, b, 0, b);
    for (let i = 4; i >= 0; i--) {
      const [y, h] = zipfel[i], w = Math.sin(t * 22 + i * 2.1) * 15, x = -l * h * (1 + 0.06 * Math.sin(t * 27 + i * 1.7));
      c.quadraticCurveTo(x * 0.55, y * b + b * 0.26 + w, x, y * b * spreiz + w);
      if (i) c.quadraticCurveTo(x * 0.62, y * b - b * 0.05, x * 0.42, (y + zipfel[i - 1][0]) / 2 * b);
    }
    c.quadraticCurveTo(-l * 0.3, -b, 0, -b); c.closePath();
    if (!n) strich(c, 14, INK);
    c.fillStyle = farben[n]; c.fill();
  });
}

// ---------- Risse ----------
/** Äste vom Kern oder von einer Gabel bis zur Steinkante */
const RISSE = [
  [[0.05, -0.1], [-0.2, -0.32], [-0.13, -0.6], [-0.36, -0.93]], [[0.05, -0.1], [0.24, 0.18], [0.2, 0.42], [0.32, 0.64], [0.18, 0.98]],
  [[0.05, -0.1], [0.32, -0.2], [0.5, -0.5], [0.66, -0.76]], [[0.05, -0.1], [-0.24, 0.08], [-0.58, -0.06], [-0.98, -0.12]],
  [[0.24, 0.18], [0.6, 0.27], [0.94, 0.26]], [[-0.24, 0.08], [-0.18, 0.5], [-0.38, 0.9]], [[0.32, -0.2], [0.66, -0.1], [0.97, -0.3]],
].map(gezackt);
/** Ast mit Zwischenpunkten; je Punkt Ort, Abstand zum Kern, Querrichtung und halbe Breite (am Kern breit, zur Kante schmal) */
function gezackt(l) {
  const streuung = (x, y) => Math.sin(x * 37 + y * 91);
  const p = l.flatMap(([x, y], i) => {
    if (!i) return [[x, y]];
    const [u, v] = l[i - 1], z = 0.12 * Math.sign(streuung(x, y)); return [[(x + u) / 2 - (y - v) * z, (y + v) / 2 + (x - u) * z], [x, y]];
  });
  return p.map(([x, y], i) => {
    const [ax, ay] = p[i - 1] || [x, y], [bx, by] = p[i + 1] || [x, y], w = Math.hypot(bx - ax, by - ay), weg = Math.hypot(x - 0.05, y + 0.1);
    return { x: x * R, y: y * R, weg, qx: (ay - by) / w, qy: (bx - ax) / w, b: (11.5 - 7 * weg) * (1 + 0.28 * streuung(y, x)) };
  });
}
/** Glühende Spalten wachsen je Schub ein Stück weiter, laufen spitz aus und klaffen immer mehr auf */
function risse(c, t) {
  const weit = 1 + 0.9 * smooth((t - 0.4) / 0.28), front = [0.75, 0.35, 0.75].reduce((n, d, i) => n + d * eo((t - SCHUB[i]) / 0.09), 0);
  inside(c, stein(UMRISS), () => {
    for (const [anteil, saum, farbe] of [[1, 5, TIEF], [1, 0, LAVA], [0.68, 0, GLUT], [0.34, 0, HEISS]]) shape(c, u => RISSE.forEach((ast, i) => {
      const ufer = f => q => { const b = f * (q.b * weit * anteil + saum) * clamp((front * (0.85 + 0.15 * (i % 3)) - q.weg) / 0.3, 0, 1); return [q.x + b * q.qx, q.y + b * q.qy]; };
      poly([...ast.map(ufer(1)), ...ast.toReversed().map(ufer(-1))])(u);
    }), farbe, null);
  });
}

// ---------- Aufprall ----------
/** Das Feuer schlägt am Boden auseinander; am Kraterrand bleiben Flammen, nach dem Platzen nur noch kleine */
function flammen(c, s, e) {
  const l = [], klein = smooth((e - 0.16) / 0.12) * (1 - 0.55 * smooth((e - 0.42) / 0.14)) * (1 - smooth((s.t - START) / 0.1));
  const dazu = (x, y, w, h, p, platz) => { if (h >= 6 && abstand(s, x) > platz) l.push({ x, y, w, h, p }); };
  if (e < 0.3) for (const f of [-1, 1]) for (const i of [0, 1]) dazu(f * (170 + i * 84 * eo(e / 0.2)), 16 - i * 4, 44 - i * 8, (190 - i * 60) * huegel(0.25 + e / 0.36), i * 1.9 + f, 105);
  for (const [x, y, h, p] of [[-196, 16, 74, 0], [-158, 30, 46, 2], [150, 32, 52, 4], [198, 15, 80, 1]]) dazu(x, y, 11 + 9 * klein, h * klein, p, 70);
  if (l.length) zungen(c, l, s.t, s.glut);
}
function druckwelle(c, k) {
  if (k >= 1) return;
  const u = eo(k), d = 34 * (1 - k); c.beginPath(); c.ellipse(0, 10, 190 + 420 * u, 26 + 46 * u, 0, 0, TAU); strich(c, d * 1.26, INK); strich(c, d, "#fff1cf");
}
function risseImRasen(c, k) {
  c.beginPath();
  const spalten = [[-190, 14, -250, 8, -320, 22], [-150, 36, -200, 54, -236, 50], [180, 20, 250, 30, 316, 16], [120, 42, 160, 62, 214, 60], [-30, 46, -44, 66, -20, 82]];
  for (const [x, y, x1, y1, x2, y2] of spalten) { c.moveTo(x, y); c.lineTo(mix(x, x1, k), mix(y, y1, k)); c.lineTo(mix(x, x2, k), mix(y, y2, k)); }
  strich(c, 7 * k, "#0f3d28");
}
function wolke(c, f, r) {
  c.beginPath(); for (const [x, y, g] of [[0, 0, r], [f * r, r * 0.25, r * 0.7], [-f * r * 0.9, r * 0.3, r * 0.6]]) { c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); }
  strich(c, 9, INK); c.fillStyle = SAND; c.fill();
}
/** Staub rollt von x aus zu beiden Seiten weg, um die Spieler herum; k 0..1, g Größe */
function staubwolken(c, s, k, x, g) {
  if (k <= 0 || k >= 1) return;
  for (const f of [-1, 1]) for (const [d, y, r] of [[230, 14, 30], [120, 24, 36], [40, 34, 24]]) {
    const ort = f * (x + d * g * eo(k));
    if (abstand(s, ort) > 62) bei(c, ort, y - 26 * k, 0, g * (1 - smooth((k - 0.5) / 0.5)) * back(k / 0.2), () => wolke(c, f, r));
  }
}
/** Rasensoden fliegen als Fächer davon, große steil und kleine flach; vor Spielern schrumpfen sie weg */
function schollen(c, s, e) {
  if (e > 0.75) return;
  for (let i = 0; i < 8; i++) {
    const f = i % 2 ? 1 : -1, n = i >> 1, w = 0.3 + n * 0.35, v = [1400, 1150, 1330, 900][n], x = f * (110 + n * 26 + Math.sin(w) * v * e), y = -50 - Math.cos(w) * v * e + 2500 * e * e;
    const g = [1.25, 0.75, 1.05, 0.6][n] * (y < -260 ? 1 : smooth((abstand(s, x) - 100) / 60));
    if (y < 6 && g > 0.05) bei(c, x, y, f * (5 + n * 1.5) * e, g, () => blit(c, layer("meteor-scholle", -44, -44, 44, 44, sode)));
  }
}
function sode(c) {
  const erde = poly([[-32, -8], [30, -12], [34, 8], [12, 30], [-18, 24]]);
  shape(c, erde, "#8a5530", INK, L); inside(c, erde, () => shape(c, poly([[40, -20], [40, 40], [-20, 40], [8, 10]]), "#643a22", null));
  const halme = Array.from({ length: 7 }, (_, j) => [[-34 + j * 11, -28 - (j % 2) * 6], [-29 + j * 11, -17]]).flat();
  shape(c, poly([[-36, -4], ...halme, [38, -4], [24, 1], [8, -3], [-10, 2]]), "#49c265", INK, 4);
}

// ---------- Krater ----------
function kraterHinten(c, h) {
  bei(c, 0, 4, 0, h, () => blit(c, layer("meteor-loch", -B - 76, -76, B + 76, 62, q => {
    shape(q, ell(0, 14, B + 66, 40), "#1f8145", null);   // angesengter Rasen
    const wall = Array.from({ length: 13 }, (_, i) => [(i / 6 - 1) * (B + 22), -8 - huegel(i / 12) * 34 - (i % 2 ? 15 : 0)]), erde = poly([[-B - 40, 10], ...wall, [B + 40, 10]]);
    shape(q, erde, "#94603a", null);
    inside(q, erde, () => shape(q, poly([[-B - 60, 20], ...wall.map(([x, y], i) => [x + 5, y + (i % 2 ? 24 : 13)]), [B + 60, 20]]), "#6e4026", null));
    shape(q, erde, null, INK, L);
    shape(q, ell(0, 2, B, 34), "#5b3226", INK, L);
    // Stufen im Loch, Glut, Schatten des Sockels
    inside(q, ell(0, 2, B, 34), () => {
      const ringe = [[12, 152, 33, "#3f211e"], [21, 133, 27, "#271315"], [4, 139, 19, LAVA], [5, 123, 12, GLUT], [3, 100, 15, "#4a1612"]];
      for (const [y, b, hoch, farbe] of ringe) shape(q, ell(0, y, b, hoch), farbe, null);
    });
  })));
}
function kraterVorn(c, h) {
  bei(c, 0, 4, 0, h, () => blit(c, layer("meteor-rand", -B - 76, -44, B + 76, 74, q => {
    const z = rng(5), innen = [], aussen = [];
    for (let i = 0; i <= 16; i++) {
      const w = Math.PI * (1 - i / 16), x = Math.cos(w), y = Math.sin(w), zacke = i % 2;
      innen.push([x * (B + 6), 4 + y * 22 - (zacke ? 1 : 0.35) * z(12, 19)]); aussen.unshift([x * (B + 44 - zacke * 8), 8 + y * (zacke ? 36 : 43)]);
    }
    const wall = poly([...innen, ...aussen]);
    shape(q, wall, "#a5683a", null);
    inside(q, wall, () => { linie(q, aussen, 30, "#7a4729"); linie(q, innen, 19, "#d09259"); });
    shape(q, wall, null, INK, L);
    for (const [x, y, b] of [[-146, 27, 13], [-68, 41, 18], [100, 38, 12], [130, 31, 17]]) bei(q, x, y, 0, b, () => {
      shape(q, poly([[-1, 0.4], [-0.7, -0.5], [0.2, -0.7], [1, -0.07], [0.6, 0.55]]), FELS, INK, 4 / b); shape(q, poly([[-0.6, -0.28], [0.15, -0.5], [0, -0.07]]), GLANZ, null);
    });
  })));
}
/** Was im Krater steckt, unten am Loch abgeschnitten */
const imKrater = (c, malen) => inside(c, q => { q.rect(-900, -1500, 1800, 1504); q.ellipse(0, 4, B, 36, 0, 0, Math.PI); }, malen);

// ---------- Platzen ----------
/** Strahlenfächer: nach oben lang und golden, über dem Rasen blass und kurz */
function strahlen(c, y, rot, g, deckkraft) {
  if (deckkraft < 0.02 || g < 0.02) return;
  c.save(); c.globalAlpha *= deckkraft;
  bei(c, 0, y, rot, g, () => blit(c, layer("meteor-strahlen", -400, -400, 400, 240, q => {
    const verlauf = (r, mitte) => {
      const v = q.createRadialGradient(0, 0, 60, 0, 0, r); for (const [o, rgba] of [[0, "255,250,200,.9"], [0.6, mitte], [1, "255,190,40,0"]]) v.addColorStop(o, `rgba(${rgba})`); return v;
    };
    const lang = verlauf(400, "255,208,56,.82"), kurz = verlauf(235, "252,250,170,.5");
    for (const breit of [0.15, 0.08]) for (let i = 0; i < 14; i++) {
      const w = (i + 0.5) / 14 * TAU, b = breit * (i % 2 ? 0.62 : 1), unten = Math.sin(w) > -0.3, l = unten ? 235 : 420;
      shape(q, poly([[0, 0], [Math.cos(w - b) * l, Math.sin(w - b) * l], [Math.cos(w + b) * l, Math.sin(w + b) * l]]), unten ? kurz : lang, null);
    }
  }, 0.5)));
  c.restore();
}
/** Comic-Knall um 0, y; k 0..1, g Größe, sy Stauchung */
function knall(c, y, k, g, sy) {
  const u = g * eo(k / 0.7) * (1 - smooth((k - 0.56) / 0.44)); if (k <= 0 || u < 0.1) return;
  inside(c, box(-900, -900, 1800, 912, 0), () => {
    const zacken = (m, farbe, kante) => shape(c, star(0, y, m * (51 + 136 * u), m * (60 + 276 * u), 12, 0.22, 0.86 * sy), farbe, kante, 7);
    zacken(1, "#ff7a1f", INK); zacken(0.88, "#ffd23f", null); zacken(0.75, "#fffbe3", null);
  });
}
/** Bruchstücke entlang der Risse: [Zahl der Punkte an der Bruchkante, Punkte …] */
const bruchstueck = ([n, ...l]) => ({ n, l, x: l.reduce((m, p) => m + p[0], 0) / l.length, y: l.reduce((m, p) => m + p[1], 0) / l.length });
const FLIEGEND = [
  [5, [0.66, -0.76], [0.5, -0.5], [0.32, -0.2], [0.66, -0.1], [0.97, -0.3]],
  [7, [0.97, -0.3], [0.66, -0.1], [0.32, -0.2], [0.05, -0.1], [0.24, 0.18], [0.6, 0.27], [0.94, 0.26]],
  [7, [-0.98, -0.12], [-0.58, -0.06], [-0.24, 0.08], [0.05, -0.1], [-0.2, -0.32], [-0.13, -0.6], [-0.36, -0.93], [-0.8, -0.62]],
].map(bruchstueck);
const SCHALE = [
  [9, [0.85, -0.48], [0.66, -0.4], [0.7, -0.24], [0.5, -0.08], [0.56, 0.26], [0.34, 0.34], [0.32, 0.56], [0.12, 0.66], [0.02, 0.96], [0.18, 0.98], [0.68, 0.74], [0.94, 0.26], [0.97, -0.3]],
  [9, [0.06, 0.96], [-0.12, 0.66], [-0.32, 0.56], [-0.32, 0.34], [-0.56, 0.24], [-0.5, -0.04], [-0.72, -0.2], [-0.66, -0.36], [-0.86, -0.46], [-0.98, -0.12], [-0.82, 0.52], [-0.38, 0.9]],
].map(bruchstueck);
/** Bruchstück um seine Mitte: außen Stein, an der Bruchkante noch heiß */
function stueck(c, name, { n, l, x, y }) {
  blit(c, layer("meteor-" + name, -R * 0.72, -R * 0.72, R * 0.72, R * 0.72, q => bei(q, -x * R, -y * R, 0, 1, () => {
    inside(q, stein(l), () => { brocken(q); linie(q, mal(l.slice(0, n)), 22, LAVA); linie(q, mal(l.slice(0, n)), 12, GLUT); });
    shape(q, stein(l), null, INK, L + 1);
  })));
}
/** Untere Hälfte des Meteors: klappt auf und bleibt hinter dem Pokal stehen; h 0..1 mit dem Krater */
function schale(c, k, h) {
  SCHALE.forEach((m, i) => {
    const f = i ? -1 : 1; bei(c, f * 14 * h, 8, f * 0.2 * feder(k, 20, 9), h, () => { c.translate(m.x * R, (m.y - 0.94) * R); stueck(c, "schale" + i, m); });
  });
}
/** Bruchstücke und Krümel fliegen weit nach außen, damit Pokal und Gesicht frei sind */
function splitter(c, s, k) {
  FLIEGEND.forEach((m, i) => {
    const f = Math.sign(m.x), g = (1.05 - 0.45 * smooth(k / 0.16)) * (1 - smooth((k - 0.12) / 0.1)), malen = () => stueck(c, "stueck" + i, m);
    if (g > 0.02) bei(c, m.x * R * 1.1 + f * 2700 * k, -118 + m.y * R - 1500 * k + 1080 * k * k, f * (3 + i) * k, g, malen);
    for (const j of [0, 1, 2]) {
      const w = -0.2 - (i + j * 3) / 8 * 2.74, weg = 130 + (1500 + 230 * ((i + j) % 4)) * k, x = Math.cos(w) * weg, klein = (0.16 + 0.05 * j) * (1 - smooth((k - 0.14) / 0.16));
      if (klein > 0.02 && abstand(s, x) > 80) bei(c, x, -150 + Math.sin(w) * weg + 1500 * k * k, k * 12, klein, malen);
    }
  });
}

// ---------- Pokal ----------
/** Springt aus dem Stein, duckt sich zum Schluss und startet schräg nach außen, weg von der Anzeigetafel */
function riesenpokal(c, s, k, flug) {
  const hoehe = flug > 0 ? 1250 * (flug / 0.2) ** 2.7 : 0; if (hoehe > 1100) return;
  const aussen = s.ort > W / 2 - GOAL_W ? 1 : -1;
  const duck = smooth((flug + 0.1) / 0.06) * (1 - smooth((flug + 0.01) / 0.03)), lang = smooth(flug / 0.04), feuer = smooth((flug + 0.09) / 0.07);
  const g = mix(0.7, 0.95, feder(k, 24, 11)), kippen = 0.2 * aussen * smooth(flug / 0.09) + Math.sin(k * 24) * 0.05 * Math.exp(-5 * k);
  const imLoch = k > 0.2 && flug < -0.1 ? (_, malen) => malen() : imKrater;   // steht er still, verdeckt der Kraterrand alles darunter
  imLoch(c, () => {
    // Zündung: das Feuer schießt flach unter dem Sockel hervor
    const quer = feuer * (1 - smooth((flug - 0.03) / 0.06));
    if (quer > 0.03) for (const f of [-1, 1]) bei(c, f * 50, 6, f * 1.22, 1, () => {
      zungen(c, [{ x: 0, w: 34, h: 190 * quer, p: f }, { x: -f * 30, w: 22, h: 120 * quer, p: 2 + f }], s.t, s.glut);
    });
    bei(c, 0.2 * aussen * hoehe + Math.sin(s.t * 90) * 4 * duck, 26 - hoehe, kippen, g * (1 + 0.09 * duck - 0.06 * lang), () => {
      if (flug > 0) bei(c, 0, 44, -Math.PI / 2, 0.42, () => feuerhuelle(c, 900 * lang, 1.5, s.t, s.glut));
      pokalHinten(c); inside(c, box(-300, -600, 600, 475, 0), () => torschuetze(c, s, k)); pokalVorn(c, s.col, (k - 0.28) / 0.26);
    }, g * (1 - 0.17 * duck + 0.1 * lang));
  });
  const funkeln = 38 * huegel((k - 0.3) / 0.36); if (flug < -0.1 && funkeln > 13) shape(c, star(212, -214, funkeln * 0.3, funkeln, 4), "#fff", INK, L);
}
/** Schießt aus dem Kelch, federt zurück und jubelt im Takt */
function torschuetze(c, s, k) {
  const u = feder(k - 0.05, 19, 17); if (u <= 0) return;
  const takt = Math.sin((k - 0.4) * 17) * smooth((k - 0.25) / 0.15), y = mix(-96, -264, u) - 5 * takt, streck = 0.1 * huegel((k - 0.05) / 0.16);
  const weit = mix(0.35, 1, Math.min(u, 1.05)), ballX = 148 * weit, ballY = y - 44 - 9 * takt;
  trikot(c, s.col, y, [[ballX - 4, ballY + 34], [-150 * weit, y - 42 + 11 * takt]]);
  bei(c, -2, y, 0.05 * takt, 1 - streck * 0.6, () => drawHead(c, s.ch, 0, 0, 58, { dir: 1, mood: "happy", look: 0, t: s.t }), 1 + streck);
  kragen(c, s.col, y);
  drawBall(c, s.skin, ballX, ballY, 36, s.t * 5);
}
/** Oberkörper und beide Arme mit angewinkeltem Ellbogen; y Kopfmitte, haende [unter dem Ball, Faust] */
function trikot(c, farbe, y, haende) {
  const arme = haende.map(([x, v]) => ({ x, v, sx: Math.sign(x) * 64, sy: y + 62, ex: x * 0.94, ey: y + 48 }));
  const rumpf = q => {
    q.moveTo(-24, y + 30); q.bezierCurveTo(-60, y + 34, -84, y + 40, -86, y + 74); q.lineTo(-74, y + 170);
    q.lineTo(74, y + 170); q.lineTo(86, y + 74); q.bezierCurveTo(84, y + 40, 60, y + 34, 24, y + 30); q.closePath();
  };
  // Ärmel über der ersten Hälfte des Arms, in einer Kontur mit dem Rumpf
  const aermel = (breit, col) => {
    c.beginPath(); for (const m of arme) { c.moveTo(m.sx, m.sy); c.quadraticCurveTo((m.sx + m.ex) / 2, (m.sy + m.ey) / 2, (m.sx + 2 * m.ex + m.x) / 4, (m.sy + 2 * m.ey + m.v) / 4); }
    strich(c, breit, col);
  };
  rohr(c, q => { for (const m of arme) { q.moveTo(m.sx, m.sy); q.quadraticCurveTo(m.ex, m.ey, m.x, m.v); } }, 16, "#fff");
  aermel(36, INK); shape(c, rumpf, farbe, INK, 9); aermel(27, farbe);
  const [offen, faust] = arme;
  shape(c, ell(offen.x, offen.v, 19), "#fff", INK, L); shape(c, box(faust.x - 21, faust.v - 21, 42, 38, 14), "#fff", INK, L);
  c.beginPath(); for (const d of [-8, 3]) { c.moveTo(faust.x + d, faust.v - 19); c.lineTo(faust.x + d, faust.v - 5); }
  c.moveTo(faust.x + 15, faust.v - 3); c.lineTo(faust.x - 8, faust.v - 3); strich(c, 4, INK);
}
/** Kragen vor dem Kinn: der Kopf steckt im Trikot, statt davor zu schweben */
function kragen(c, farbe, y) {
  shape(c, q => { q.moveTo(-54, y + 32); q.quadraticCurveTo(0, y + 78, 54, y + 32); q.lineTo(64, y + 52); q.quadraticCurveTo(0, y + 108, -64, y + 52); q.closePath(); }, shade(farbe, -0.22), INK, L);
}

const kelch = u => {
  u.moveTo(-122, -212); u.bezierCurveTo(-118, -120, -84, -84, -24, -70); u.lineTo(-17, -46); u.lineTo(17, -46); u.lineTo(24, -70);
  u.bezierCurveTo(84, -84, 118, -120, 122, -212); u.bezierCurveTo(100, -184, -100, -184, -122, -212); u.closePath();
};
const pokalHinten = c => blit(c, layer("meteor-pokal-hinten", -200, -250, 200, -60, q => {
  for (const f of [-1, 1]) {
    const henkel = (breit, farbe) => { q.beginPath(); q.moveTo(f * 112, -190); q.bezierCurveTo(f * 196, -226, f * 190, -104, f * 78, -104); strich(q, breit, farbe); };
    henkel(35, INK); henkel(24, f < 0 ? GOLD : GOLD_DUNKEL); q.translate(-3, -4); henkel(7, f < 0 ? GOLD_HELL : GOLD); q.translate(3, 4);
  }
  shape(q, ell(0, -212, 122, 25), GOLD_TIEF, INK, L + 1); inside(q, ell(0, -212, 122, 25), () => shape(q, ell(0, -196, 112, 24), "#6e2f0c", null));
}));
/** Sockel und Kelch; schein 0..1: ein Glanzstreifen läuft darüber */
function pokalVorn(c, farbe, schein) {
  blit(c, layer("meteor-pokal-vorn" + farbe, -135, -225, 135, 8, q => {
    shape(q, box(-82, -38, 164, 42, 8), farbe, INK, L + 1);
    shape(q, box(-72, -32, 144, 7, 0), "rgba(255,255,255,.35)", null); shape(q, box(-79, -14, 158, 15, 0), "rgba(20,10,40,.3)", null);
    shape(q, u => { u.moveTo(-60, -34); u.quadraticCurveTo(-20, -50, -17, -66); u.lineTo(17, -66); u.quadraticCurveTo(20, -50, 60, -34); u.closePath(); }, GOLD_DUNKEL, INK, L);
    shape(q, kelch, GOLD, null);
    inside(q, kelch, () => {
      for (const [x, tief, col] of [[66, -10, GOLD_DUNKEL], [100, 14, GOLD_TIEF]]) {
        shape(q, u => { u.moveTo(130, -220); u.lineTo(x, -200); u.bezierCurveTo(x, -130, x * 0.6, -91, tief, -72); u.lineTo(tief + 18, -40); u.lineTo(130, -40); u.closePath(); }, col, null);
      }
      q.beginPath(); q.moveTo(-94, -180); q.bezierCurveTo(-90, -136, -72, -108, -46, -94); strich(q, 15, GOLD_HELL);
    });
    shape(q, kelch, null, INK, L + 1);
    q.beginPath(); q.moveTo(-119, -205); q.bezierCurveTo(-96, -180, 96, -180, 119, -205); strich(q, 6, GOLD_HELL);
    shape(q, ell(0, -70, 32, 11), GOLD, INK, L); shape(q, star(0, -138, 14, 33), "#fff", INK, L);
  }));
  if (schein <= 0 || schein >= 1) return;
  const x = mix(-210, 170, schein); inside(c, kelch, () => shape(c, poly([[x, -40], [x + 60, -225], [x + 104, -225], [x + 44, -40]]), "rgba(255,255,255,.75)", null));
}

// ---------- Steinhelm ----------
const HELM_RAND = [[-73, 6], [-77, -26], [-54, -62], [-16, -86], [34, -80], [66, -48], [76, -10], [70, 9], [52, 1], [38, 12], [18, 3], [-4, 13], [-22, 2], [-44, 12], [-56, 1]];
const SPALT = [[12, -100], [2, -62], [18, -40], [2, -18], [12, 30]];
/** Die Kappe des Meteors mit glimmendem Riss, für einen Kopf mit Halbmesser 50 */
function helm(c) {
  blit(c, layer("meteor-helm", -84, -96, 84, 24, q => {
    const m = poly(HELM_RAND);
    shape(q, m, FELS, null);
    inside(q, m, () => {
      shape(q, poly([[-80, 0], [-80, -30], [-54, -68], [-10, -92], [6, -58], [-36, -34], [-52, 4]]), HELL, null); shape(q, poly([[-54, -62], [-16, -86], [-4, -68], [-40, -42]]), GLANZ, null);
      shape(q, poly([[80, 20], [80, -46], [62, -50], [44, -20], [10, -8], [-60, -6], [-60, 20]]), DUNKEL, null);
      mulde(q, -32, -22, 11); mulde(q, 40, -50, 14);
      linie(q, SPALT, 17, TIEF); linie(q, SPALT, 11, "#ff7a1f"); linie(q, SPALT, 5, "#ffe36b");
    });
    shape(q, m, null, INK, L);
  }, 1.6));
}
/** Beim Platzen fliegt die Kappe zum Gegner hin hinter das Band */
function kappeFliegt(c, s, k) {
  if (k < 0.17) bei(c, vomKrater(s, s.ox) * 0.6 * eo(k / 0.17), mix(-200, -465, eo(k / 0.15)), k * 16, 1.15, () => helm(c));
}
/** Reaktion am Kopf des Gegners: die Kappe fällt herab, staucht ihn und zerbricht zum Schluss */
function helmLandet(p, r, _k, _e, s) {
  const seit = s.t - HELM, fall = clamp(1 + seit / 0.13, 0, 1), bruch = clamp((s.t - BRUCH) / 0.14, 0, 1), ducken = huegel(seit / 0.18);
  if (!fall) return { ...hopser(s.t), mood: "sad" };
  const wackeln = seit > 0 ? Math.sin(seit * 26) * Math.exp(-8 * seit) : 0, gross = back(seit / 0.14) * (1 - bruch);
  return {
    mood: "sad", dy: r * 0.34 * ducken, sc: 1 - 0.17 * ducken, rot: 0.1 * Math.sin(bruch * 14) * (1 - bruch),
    front: c => bei(c, p.x, p.y, 0, r / 53, () => {
      c.lineJoin = c.lineCap = "round";
      if (seit > 0 && seit < 0.14) for (const [x, y, g] of [[-78, 2, 13], [84, 12, 9]]) bei(c, x * (1 + seit), y, 0, 1 - smooth(seit / 0.14), () => wolke(c, Math.sign(x), g));
      bei(c, 0, mix(-390, -36, fall * fall), (1 - fall) * 2.4 - p.dir * 0.1 + 0.16 * wackeln, 1.15 + 0.18 * ducken, () => (bruch ? helmBricht(c, bruch) : helm(c)), 1.15 - 0.24 * ducken);
      if (gross > 0.35) sterne(c, seit * 6, gross);
    }),
  };
}
function sterne(c, w, g) {
  for (const i of [0, 1, 2]) {
    const u = w + i * TAU / 3, m = g * (1 + 0.2 * Math.sin(u));
    shape(c, star(Math.cos(u) * 54, -168 + Math.sin(u) * 19, 7 * m, 17 * m), "#ffd21f", INK, 3.5);
  }
}
/** Die Hälften purzeln links und rechts herunter; k 0..1 */
function helmBricht(c, k) {
  for (const f of [-1, 1]) bei(c, f * (70 * eo(k) + 10 * k), -40 * huegel(k * 1.3) + 90 * k * k, f * 1.5 * k, 1 - smooth((k - 0.55) / 0.45), () => {
    inside(c, poly([...SPALT, [f * 100, 40], [f * 100, -110]]), () => helm(c));
  });
}
