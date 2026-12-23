// Meteor: Ein riesiger Feuerbrocken kracht in den Rasen, glühende Risse wachsen in Schüben, die Schale platzt genau entlang
// der Risse. In der aufgeklappten unteren Hälfte steht ein Riesenpokal, der Torschütze schießt jubelnd heraus. Die Kappe
// fliegt hoch hinter das Band und landet dem Gegner als rauchender Helm auf dem Kopf. Dann duckt sich der Pokal, zündet und
// startet mit dem Torschützen wie eine Rakete; der Helm bricht am Riss entzwei, der Krater schließt sich unter Staub.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { ENDE, INK, L, TAU, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, glut, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, strich, welt, zungen } from "../kit.js";

const AUF = 0.2, SCHUB = [0.33, 0.45, 0.56], PLATZ = 0.68, HUT = 1.02, START = 1.39, BRUCH = 1.43;   // Aufprall, Risse, Platzen, Landung des Helms, Abflug, Helm zerbricht
const R = 148, B = 162;   // Halbmesser des Meteors, halbe Breite des Kraters
const FELS = "#6f4b7a", HELL = "#a07a9c", GLANZ = "#c7a3b8", DUNKEL = "#46305a", TIEF = "#2c1c3c";
const GOLD = ["#ffc42e", "#fff0a0", "#e08a14", "#a8560c"], WEISS = ["#fff6cc", "#ffffff", "#ffeb9a", "#ffd969"], LAVA = ["#ff7a1f", "#ffe36b", "#f04a16"];

/** Ort eines Spielers (Welt) im Feld der Szene */
const ort = (s, x) => (x - welt(s, 0, 0).x) * s.dir / s.gr;
/** Mitte des Kraters im Feld: bleibt am selben Fleck Rasen, auch wenn die Maschine die Szene mit der Kamera größer zieht */
const mitte = s => s.ort / s.gr;
/** Abstand des nächsten Spielers von x (vom Krater aus gemessen) */
const abstand = (s, x) => Math.min(...s.pos.map(p => Math.abs(ort(s, p) - mitte(s) - x)));
const leer = (s, x, b) => abstand(s, x) > b;
/** 0 → 1 mit Überschwingen, das ausklingt */
const feder = (k, w = 20, d = 7) => (k <= 0 ? 0 : 1 - Math.exp(-d * k) * Math.cos(w * k));
/** Hügel 0 → 1 → 0 über k 0..1 */
const huegel = k => Math.sin(Math.PI * clamp(k, 0, 1));

export default {
  dur: ENDE, still: 1.18, hoch: 384, ball: true, react: { opp: ["steinhelm", 0], me: ["huepfer", 0] },
  reaktionen: {
    // k zählt ab dem Tor: beide hüpfen beim Aufprall, später landet der Helm und bleibt über den Augen sitzen
    huepfer: (p, r, k) => ({ feet: true, dy: hopser(k) }),
    steinhelm: (p, r, k) => {
      const ruhe = reducedMotion(), e = ruhe ? 1 : k - HUT; if (e < -0.13) return { feet: true, dy: hopser(k), mood: "sad" };
      const fall = clamp(1 + e / 0.13, 0, 1), stoss = Math.max(0, e), bruch = ruhe ? 0 : clamp((k - BRUCH) / 0.14, 0, 1), ducken = huegel(e / 0.16), wackeln = Math.sin(stoss * 26) * Math.exp(-8 * stoss);
      return {
        mood: "sad", dy: r * 0.3 * ducken, sc: 1 - 0.07 * ducken, rot: 0.1 * Math.sin(bruch * 14) * (1 - bruch),
        front: c => at(c, p.x, p.y, 0, r / 53, () => {
          c.lineJoin = c.lineCap = "round";
          if (e > 0 && e < 0.34 && !ruhe) for (const f of [-1, 1]) at(c, f * (64 + 24 * eo(e / 0.3)), -44 - 50 * e, 0, 1 - smooth((e - 0.1) / 0.24), () => wolke(c, f, 19, "#efe4ec"));
          at(c, 0, mix(-390, -37, fall * fall) - 12 * huegel((e - 0.04) / 0.12), (1 - fall) * 2.4 - p.dir * 0.1 + 0.16 * wackeln, 1 + 0.16 * ducken, () => { if (e > 0 && !bruch) dampf(c, ruhe ? 0 : k); if (bruch) helmHaelften(c, bruch); else helm(c); }, 1 - 0.2 * ducken);
          const g = back(e / 0.14) * (1 - bruch);
          if (e > 0 && g > 0.35) for (let i = 0; i < 3; i++) { const w = (ruhe ? 0.5 : e * 6) + i * TAU / 3; shape(c, star(Math.cos(w) * 52, -128 + Math.sin(w) * 12, 7 * g, 17 * g), "#ffd21f", INK, 3.5); }
        }),
      };
    },
  },
  start(s) { s.ort = frei(s, [200, 520, 610, 700, 780, 820, 860, 910, 945, 985, 330].map(x => x / s.ende), 268) * s.ende; s.f = glut(s); },
  back(c, s, a) {
    const t = s.t, k = t - PLATZ, flug = t - START, offen = t < AUF ? 0 : back((t - AUF) / 0.14) * (1 - smooth((t - START - 0.1) / 0.085));
    einmal(s, "rums", AUF, () => a.shake(26));
    SCHUB.forEach((z, i) => einmal(s, "knack" + i, z, () => a.shake(5 + i * 3)));
    einmal(s, "bumm", PLATZ, () => { a.shake(26); funken(s, a); });
    feld(c, s, () => {
      c.translate(mitte(s), 0);
      if (t >= AUF) { risseImRasen(c, eo((t - AUF) / 0.12) * Math.min(1, offen)); druckwelle(c, (t - AUF) / 0.3); }
      knall(c, 0, -40, (t - AUF) / 0.17, 1.25, 0.8);
      if (offen > 0.02) kraterHinten(c, offen);
      if (k < 0) meteor(c, s, a); else {
        if (k < 0.17 && !a.calm) at(c, (ort(s, s.ox) - mitte(s)) * 0.6 * eo(k / 0.17), mix(-200, -465, eo(k / 0.15)), k * 16, 1.15, () => helm(c));   // verschwindet hinter dem Band
        strahlen(c, 0, -170, a.calm ? 0 : Math.sin(t * 5) * 0.08, back(k / 0.22) * 1.05, 1 - smooth((t - START) / 0.08));
        knall(c, 0, -150, k / 0.23, 1, 1);
        if (offen > 0.02) schale(c, k, offen);
        rauchsaeule(c, flug);
        riesenpokal(c, s, a, k, flug);
      }
      if (offen > 0.02) kraterVorn(c, offen);
      if (t < AUF) return;
      flammen(c, s, t - AUF);
      if (a.calm) return;
      wolken(c, s, (t - AUF) / 0.42, 200, 1.2); wolken(c, s, (t - START - 0.01) / 0.2, 60, 1.35);
      schollen(c, s, t - AUF); splitter(c, s, k);
    });
  },
  ton({ osc, noise }) {
    osc("sawtooth", 1100, 130, 0.2, 0.07, 0); noise(0.21, 0.17, "bandpass", 2600, 0.8, 0, 350);            // Anflug
    osc("sine", 120, 30, 0.42, 0.42, AUF); noise(0.36, 0.3, "lowpass", 1000, 0.7, AUF, 110);               // Aufprall
    SCHUB.forEach((z, i) => { noise(0.05, 0.22, "highpass", 1700 + i * 500, 1, z); noise(0.03, 0.16, "highpass", 2600 + i * 500, 1, z + 0.045); osc("sine", 150 + i * 70, 210 + i * 90, 0.11, 0.1, z); });
    noise(0.3, 0.3, "bandpass", 1600, 0.6, PLATZ, 260); osc("sine", 170, 50, 0.2, 0.28, PLATZ);             // Platzen
    [523, 659, 784, 1047].forEach((f, i) => osc("triangle", f, f, i === 3 ? 0.42 : 0.12, 0.16, PLATZ + 0.06 + i * 0.06));
    osc("triangle", 900, 260, 0.13, 0.07, HUT - 0.13); osc("square", 260, 120, 0.09, 0.13, HUT); osc("sine", 520, 470, 0.22, 0.12, HUT + 0.04);   // Helm: pfeift, klonkt, klingt nach
    noise(0.1, 0.12, "lowpass", 300, 0.8, START - 0.1, 900); noise(0.2, 0.2, "bandpass", 500, 0.7, START, 2600); osc("sine", 260, 1300, 0.16, 0.09, START);          // Abflug
    noise(0.04, 0.16, "highpass", 2400, 1, BRUCH); osc("sine", 190, 620, 0.06, 0.24, 1.54);                  // Helm knackt, Plopp
  },
};

/** Sprung der Spieler, wenn der Boden bebt */
function hopser(k) { return reducedMotion() ? 0 : -34 * huegel((k - AUF - 0.02) / 0.2) - 9 * huegel((k - PLATZ) / 0.13); }

// ---------- Meteor ----------
const UMRISS = [[-0.98, -0.12], [-0.8, -0.62], [-0.36, -0.93], [0.16, -1], [0.66, -0.76], [0.97, -0.3], [0.94, 0.26], [0.68, 0.74], [0.18, 0.98], [-0.38, 0.9], [-0.82, 0.52]];
const pfad = (pts, r = R) => poly(pts.map(([x, y]) => [x * r, y * r]));
function brocken(c) {
  blit(c, layer("met-fels", -R - 8, -R - 8, R + 8, R + 8, q => {
    shape(q, pfad(UMRISS), FELS, null);
    inside(q, pfad(UMRISS), () => {
      for (const [f, l] of [[HELL, [[-1, -0.1], [-0.8, -0.65], [-0.35, -1], [0.2, -1], [0.05, -0.64], [-0.4, -0.46], [-0.58, 0.02]]], [GLANZ, [[-0.8, -0.62], [-0.36, -0.93], [-0.18, -0.74], [-0.58, -0.42]]], ["#805889", [[0.05, -0.64], [0.6, -0.72], [0.4, -0.28], [-0.05, -0.2]]],
        [DUNKEL, [[1, -0.3], [1, 1], [-0.6, 1], [-0.42, 0.62], [0.3, 0.6], [0.62, 0.2]]], [TIEF, [[1, 0.24], [1, 1], [-0.1, 1], [0.22, 0.82], [0.68, 0.54]]], ["#5d3f6b", [[-0.98, 0.1], [-0.6, 0.24], [-0.42, 0.62], [-0.6, 1], [-1, 0.6]]]]) shape(q, pfad(l), f, null);
      for (const [x, y, b] of [[0.38, -0.44, 0.2], [-0.46, 0.3, 0.17], [0.76, -0.06, 0.1], [-0.12, -0.78, 0.09], [0.3, 0.76, 0.12], [-0.72, -0.16, 0.07]]) { shape(q, ell(x * R, y * R, b * R, b * R * 0.8), TIEF, null); q.beginPath(); q.ellipse(x * R, y * R + 3, b * R, b * R * 0.8, 0, 0.2, 2.9); strich(q, 6, HELL); }
    });
    shape(q, pfad(UMRISS), null, INK, L + 2);
  }));
}
/** Risse in drei Schüben: jeder Ast [Schub, reicht bis zur Kante, Punkte …] wächst vom Kern nach außen */
const RISSE = [[0, 0, [0.05, -0.1], [-0.2, -0.32], [-0.13, -0.6]], [0, 0, [0.05, -0.1], [0.24, 0.18], [0.2, 0.42]], [0, 0, [0.05, -0.1], [0.32, -0.2]],
  [1, 1, [-0.13, -0.6], [-0.36, -0.93]], [1, 1, [0.32, -0.2], [0.5, -0.5], [0.66, -0.76]], [1, 0, [0.05, -0.1], [-0.24, 0.08], [-0.58, -0.06]], [1, 1, [0.2, 0.42], [0.32, 0.64], [0.18, 0.98]],
  [2, 1, [-0.58, -0.06], [-0.98, -0.12]], [2, 1, [0.24, 0.18], [0.6, 0.27], [0.94, 0.26]], [2, 1, [-0.24, 0.08], [-0.18, 0.5], [-0.38, 0.9]], [2, 1, [0.32, -0.2], [0.66, -0.1], [0.97, -0.3]]].map(([n, kante, ...l]) => ({ n, kante, l: ader(l) }));
/** Ast mit gezackten Zwischenpunkten; je Punkt Ort, Querrichtung und halbe Breite (am Kern breit, zur Kante schmal) */
function ader(l) {
  const streuung = (x, y) => Math.sin(x * 37 + y * 91), p = [];
  l.forEach(([x, y], i) => { if (i) { const [u, v] = l[i - 1], z = 0.12 * Math.sign(streuung(x, y)); p.push([(x + u) / 2 - (y - v) * z, (y + v) / 2 + (x - u) * z]); } p.push([x, y]); });
  return p.map(([x, y], i) => {
    const [ax, ay] = p[Math.max(0, i - 1)], [bx, by] = p[Math.min(p.length - 1, i + 1)], w = Math.hypot(bx - ax, by - ay);
    return { x: x * R, y: y * R, qx: (ay - by) / w, qy: (bx - ax) / w, b: (11.5 - 7 * Math.hypot(x - 0.05, y + 0.1)) * (1 + 0.28 * streuung(y, x)) };
  });
}
/** Glühende Spalten: spitz, solange sie wachsen, und an der Steinkante abgeschnitten */
function risse(c, t) {
  const weit = 1 + 0.9 * smooth((t - 0.4) / 0.28);   // sie klaffen immer weiter auf
  const teile = RISSE.map(({ n, kante, l }) => {
    const m = l.length - 1, k = m * eo((t - SCHUB[n]) / 0.09) + 1.5 * smooth((t - (kante ? SCHUB[n] + 0.06 : SCHUB[n + 1])) / 0.08); if (k <= 0.01) return [];
    const p = l.filter((_, i) => i < k).map((q, i) => ({ ...q, b: q.b * Math.min(1, (k - i) / 1.5) }));
    if (k < m) { const i = p.length - 1, a = l[i], b = l[i + 1]; p.push({ ...b, x: mix(a.x, b.x, k - i), y: mix(a.y, b.y, k - i), b: 0 }); }
    return p;
  }).filter(p => p.length > 1);
  inside(c, pfad(UMRISS, R - 2), () => {
    for (const [f, rand, col] of [[1, 5, TIEF], [1, 0, LAVA[2]], [0.68, 0, "#ffb01f"], [0.34, 0, "#fff6c4"]]) {
      c.beginPath();
      for (const p of teile) { const seite = (q, v) => c.lineTo(q.x + v * q.qx * (q.b * weit * f + rand), q.y + v * q.qy * (q.b * weit * f + rand)); c.moveTo(p[0].x, p[0].y); p.forEach(q => seite(q, 1)); p.toReversed().forEach(q => seite(q, -1)); c.closePath(); }
      c.fillStyle = col; c.fill();
    }
  });
}
/** Anflug, Aufprall mit kurzem Standmoment, dann das Zittern bis zum Platzen */
function meteor(c, s, a) {
  const t = s.t, e = t - AUF;
  if (e < 0) {
    const k = (t + 0.05) / (AUF + 0.05), von = s.ort > 450 ? -1 : 1, w = Math.atan2(560, -500 * von);   // aus der Bildmitte, damit er ab dem ersten Bild zu sehen ist
    at(c, von * 500 * (1 - k), mix(-678, -118, k), w, 1, () => { schweif(c, 760, t, s.f); at(c, 0, 0, von * (1 - k) * 1.2 - w - 0.1, 1, () => brocken(c)); });
    return;
  }
  // gestaucht stehen bleiben (0,06 s), hochfedern, dann mit jedem Schub größer werden
  const platt = e < 0.06 ? 1 : Math.exp(-13 * (e - 0.06)) * Math.cos(30 * (e - 0.06)), blaeh = SCHUB.reduce((n, z, i) => n + (0.02 + 0.012 * i) * feder(t - z, 34, 14), 0) + 0.05 * smooth((t - 0.6) / 0.08), z = smooth((t - 0.36) / 0.3);
  if (a.hi) strahlen(c, 0, -130, 0.3, 0.55 + 0.35 * z, z * 0.9);
  imKrater(c, () => at(c, a.calm ? 0 : Math.sin(t * 75) * 5 * z, 24, a.calm ? 0 : Math.sin(t * 58) * 0.022 * z, 1 + 0.24 * platt + blaeh, () => { c.translate(0, -142); c.rotate(-0.1); brocken(c); risse(c, t); }, 1 - 0.33 * platt + blaeh));
}
/** Feuerhülle eines nach +x fliegenden Brockens: Bugwelle vorn, lange Zungen hinten */
function schweif(c, len, t, farben) {
  for (const [k, col] of [[1, farben[0]], [0.72, farben[1]], [0.4, farben[2]]]) {
    const b = R * (0.5 + 0.8 * k), l = len * (0.35 + 0.65 * k), v = R * (0.75 + 0.55 * k), sp = [[-0.62, 0.62], [-0.3, 0.86], [0.04, 1], [0.36, 0.8], [0.66, 0.55]];
    c.beginPath(); c.moveTo(0, -b); c.bezierCurveTo(v * 0.9, -b, v, -b * 0.4, v, 0); c.bezierCurveTo(v, b * 0.4, v * 0.9, b, 0, b);
    for (let i = 4; i >= 0; i--) { const [y, h] = sp[i], w = Math.sin(t * 22 + i * 2.1) * 15, x = -l * h * (1 + 0.06 * Math.sin(t * 27 + i * 1.7)); c.quadraticCurveTo(x * 0.55, y * b + b * 0.26 + w, x, y * b * 0.72 + w); if (i) c.quadraticCurveTo(x * 0.62, y * b - b * 0.05, x * 0.42, (y + sp[i - 1][0]) / 2 * b); }
    c.quadraticCurveTo(-l * 0.3, -b, 0, -b); c.closePath();
    if (k === 1) strich(c, 14, INK);
    c.fillStyle = col; c.fill();
  }
}

// ---------- Aufprall ----------
/** Die Feuerhülle schlägt am Boden auseinander und läuft in kleinen Flammen am Kraterrand aus */
function flammen(c, s, e) {
  const l = [], weit = eo(e / 0.2);
  if (e < 0.3) for (let i = 0; i < 2; i++) for (const f of [-1, 1]) { const x = f * (170 + i * 84 * weit); if (leer(s, x, 105)) l.push({ x, y: 16 - i * 4, w: 44 - i * 8, h: (190 - i * 60) * huegel(0.25 + e / 0.36), p: i * 1.9 + f }); }
  const rest = smooth((e - 0.16) / 0.12) * (1 - smooth((e - 0.62) / 0.3));
  for (const [x, y, h, p] of [[-196, 16, 74, 0], [-158, 30, 46, 2], [150, 32, 52, 4], [198, 15, 80, 1]]) if (leer(s, x, 70)) l.push({ x, y, w: 20, h: h * rest, p });
  if (l.some(f => f.h >= 6)) zungen(c, l, s.t, s.f);
}
function druckwelle(c, k) {
  if (k <= 0 || k >= 1) return;
  const u = eo(k), d = 34 * (1 - k); c.beginPath(); c.ellipse(0, 10, 190 + 420 * u, 26 + 46 * u, 0, 0, TAU); strich(c, d + 9 * (1 - k), INK); strich(c, d, "#fff1cf");
}
function risseImRasen(c, k) {
  c.beginPath(); for (const [x, y, x1, y1, x2, y2] of [[-190, 14, -250, 8, -320, 22], [-150, 36, -200, 54, -236, 50], [180, 20, 250, 30, 316, 16], [120, 42, 160, 62, 214, 60], [-30, 46, -44, 66, -20, 82]]) { c.moveTo(x, y); c.lineTo(mix(x, x1, k), mix(y, y1, k)); c.lineTo(mix(x, x2, k), mix(y, y2, k)); }
  strich(c, 7 * k, "#0f3d28");
}
/** Wölkchen aus drei Ballen, der große in der Mitte */
function wolke(c, f, r, col) {
  c.beginPath(); for (const [x, y, g] of [[0, 0, r], [f * r, r * 0.25, r * 0.7], [-f * r * 0.9, r * 0.3, r * 0.6]]) { c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); }
  strich(c, 9, INK); c.fillStyle = col; c.fill();
}
/** Sandfarbene Staubwolken rollen zu beiden Seiten am Boden weg, um die Spieler herum; k 0..1, g Größe */
function wolken(c, s, k, x, g) {
  if (k <= 0 || k >= 1) return;
  for (const f of [-1, 1]) for (const [d, y, r] of [[230, 14, 30], [120, 24, 36], [40, 34, 24]]) { const wo = f * (x + d * g * eo(k)); if (leer(s, wo, 62)) at(c, wo, y - 26 * k, 0, g * (1 - smooth((k - 0.35) / 0.65)) * back(k / 0.2), () => wolke(c, f, r, "#e9cfa6")); }
}
/** Wenige große Rasensoden fliegen als Fächer davon, die flachen am weitesten; vor Spielern schrumpfen sie weg */
function schollen(c, s, e) {
  if (e > 0.75) return;
  for (let i = 0; i < 8; i++) {
    const f = i % 2 ? 1 : -1, n = i >> 1, w = 0.32 + n * 0.3, v = 1330 - n * 90, x = f * (118 + n * 22 + Math.sin(w) * v * e), y = -50 - Math.cos(w) * v * e + 2500 * e * e, g = (1.15 + 0.22 * n) * (y < -260 ? 1 : smooth((abstand(s, x) - 100) / 60)); if (y > 6 || g < 0.05) continue;
    at(c, x, y, f * (5 + n * 1.5) * e, g, () => blit(c, layer("met-scholle" + i % 3, -44, -44, 44, 44, q => {
      const l = [[[-32, -8], [30, -12], [34, 8], [12, 30], [-18, 24]], [[-26, -10], [28, -8], [20, 22], [-8, 32], [-30, 12]], [[-22, -8], [22, -10], [26, 10], [-4, 24]]][i % 3];
      shape(q, poly(l), "#8a5530", INK, L); inside(q, poly(l), () => shape(q, poly([[40, -20], [40, 40], [-20, 40], [8, 10]]), "#643a22", null));
      if (i % 3 < 2) shape(q, u => { u.moveTo(-36, -4); for (let j = 0; j <= 6; j++) { u.lineTo(-34 + j * 11, -28 - (j % 2) * 6); u.lineTo(-29 + j * 11, -17); } u.lineTo(38, -4); u.quadraticCurveTo(20, 6, 8, -3); u.quadraticCurveTo(-8, 8, -36, -4); u.closePath(); }, "#49c265", INK, 4);
    })));
  }
}

// ---------- Krater ----------
function kraterHinten(c, h) {
  at(c, 0, 4, 0, h, () => blit(c, layer("met-loch", -B - 76, -76, B + 76, 62, q => {
    shape(q, ell(0, 14, B + 66, 40), "#1f8145", null);   // angesengter Rasen
    const wall = []; for (let i = 0; i <= 12; i++) { const w = i / 12; wall.push([-B - 22 + w * (2 * B + 44), -8 - Math.sin(w * Math.PI) * 34 - (i % 2 ? 15 : 0)]); }
    const erde = poly([[-B - 40, 10], ...wall, [B + 40, 10]]);
    shape(q, erde, "#94603a", null); inside(q, erde, () => shape(q, poly([[-B - 60, 20], ...wall.map(([x, y], i) => [x + 5, y + (i % 2 ? 24 : 13)]), [B + 60, 20]]), "#6e4026", null)); shape(q, erde, null, INK, L);
    shape(q, ell(0, 2, B, 34), "#5b3226", INK, L);
    inside(q, ell(0, 2, B, 34), () => { shape(q, ell(0, 12, B * 0.94, 33), "#3f211e", null); shape(q, ell(0, 21, B * 0.82, 27), "#271315", null); shape(q, ell(0, 4, B * 0.86, 19), LAVA[2], null); shape(q, ell(0, 5, B * 0.76, 12), "#ffb01f", null); shape(q, ell(4, 3, 100, 15), "#4a1612", null); });   // Stufen, Glut, Schatten des Sockels
  })));
}
/** Aufgeworfener Rand vor dem Inhalt: verdeckt den unteren Teil des Sockels */
function kraterVorn(c, h) {
  at(c, 0, 4, 0, h, () => blit(c, layer("met-rand", -B - 76, -44, B + 76, 74, q => {
    const n = 16, z = rng(5), innen = [], aussen = [];
    for (let i = 0; i <= n; i++) { const w = Math.PI * (1 - i / n), x = Math.cos(w), y = Math.sin(w); innen.push([x * (B + 6), 4 + y * 22 - (i % 2 ? 1 : 0.35) * z(12, 19)]); aussen.unshift([x * (B + 44 - (i % 2) * 8), 8 + y * (i % 2 ? 36 : 43)]); }
    const l = poly([...innen, ...aussen]);
    shape(q, l, "#a5683a", null);
    inside(q, l, () => {
      q.beginPath(); aussen.forEach(([x, y]) => q.lineTo(x, y)); strich(q, 30, "#7a4729");
      q.beginPath(); innen.forEach(([x, y]) => q.lineTo(x, y + 3)); strich(q, 13, "#d09259");
    });
    shape(q, l, null, INK, L);
    for (const [x, y, b, h] of [[-B * 0.9, 27, 13, 9], [-B * 0.42, 41, 18, 12], [B * 0.62, 38, 12, 9], [B * 0.8, 31, 17, 12]]) { shape(q, poly([[x - b, y + h * 0.6], [x - b * 0.7, y - h * 0.7], [x + b * 0.2, y - h], [x + b, y - h * 0.1], [x + b * 0.6, y + h * 0.8]]), FELS, INK, 4); shape(q, poly([[x - b * 0.6, y - h * 0.4], [x + b * 0.15, y - h * 0.7], [x, y - h * 0.1]]), GLANZ, null); }
  })));
}
/** Was im Krater steckt, unten am Loch abgeschnitten */
const imKrater = (c, draw) => inside(c, q => { q.rect(-900, -1500, 1800, 1504); q.ellipse(0, 4, B, 36, 0, 0, Math.PI); }, draw);

// ---------- Platzen ----------
/** Strahlenfächer: nach oben lang und golden, über dem Rasen blass und kurz */
function strahlen(c, x, y, rot, g, al) {
  if (al < 0.02 || g < 0.02) return;
  c.save(); c.globalAlpha *= al;
  at(c, x, y, rot, g, () => blit(c, layer("met-strahlen", -400, -400, 400, 240, q => {
    const f = q.createRadialGradient(0, 0, 60, 0, 0, 400); for (const [o, col] of [[0, "255,250,200,.9"], [0.3, "255,240,140,.85"], [0.62, "255,206,48,.8"], [1, "255,180,30,0"]]) f.addColorStop(o, `rgba(${col})`);
    const kurz = q.createRadialGradient(0, 0, 60, 0, 0, 235); for (const [o, col] of [[0, "255,250,200,.9"], [0.55, "252,250,170,.55"], [1, "240,255,170,0"]]) kurz.addColorStop(o, `rgba(${col})`);
    for (const breit of [0.15, 0.08]) for (let i = 0; i < 14; i++) {
      const w = (i + 0.5) / 14 * TAU, b = breit * (i % 2 ? 0.62 : 1), unten = Math.sin(w) > -0.3, l = unten ? 235 : 420;
      q.fillStyle = unten ? kurz : f; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(w - b) * l, Math.sin(w - b) * l); q.lineTo(Math.cos(w + b) * l, Math.sin(w + b) * l); q.fill();
    }
  }, 0.5)));
  c.restore();
}
/** Comic-Knall um x, y: springt auf und fällt wieder zusammen; k 0..1, g Größe, sy Stauchung */
function knall(c, x, y, k, g, sy) {
  const u = g * eo(k / 0.7) * (1 - smooth((k - 0.56) / 0.44)); if (k <= 0 || u < 0.1) return;
  inside(c, q => q.rect(-900, -900, 1800, 912), () => [[170, 300, LAVA[0], INK], [150, 262, "#ffd23f", null], [128, 222, "#fffbe3", null]].forEach(([i, o, col, kante], n) =>
    shape(c, star(x, y, i * (0.3 + 0.8 * u), o * (0.2 + 0.92 * u), 12, 0.2 + n * 0.03, 0.86 * sy), col, kante, 7)));
}
// Die Schale zerfällt an den Rissen: [Zahl der Punkte an der Bruchkante, Punkte …]. Die ersten drei Stücke fliegen davon,
// die beiden letzten bleiben als aufgeklappte Schale im Krater, die Kappe wird der Helm
const STUECKE = [[5, [0.66, -0.76], [0.5, -0.5], [0.32, -0.2], [0.66, -0.1], [0.97, -0.3]], [7, [0.97, -0.3], [0.66, -0.1], [0.32, -0.2], [0.05, -0.1], [0.24, 0.18], [0.6, 0.27], [0.94, 0.26]],
  [7, [-0.98, -0.12], [-0.58, -0.06], [-0.24, 0.08], [0.05, -0.1], [-0.2, -0.32], [-0.13, -0.6], [-0.36, -0.93], [-0.8, -0.62]],
  [9, [0.85, -0.48], [0.66, -0.4], [0.7, -0.24], [0.5, -0.08], [0.56, 0.26], [0.34, 0.34], [0.32, 0.56], [0.12, 0.66], [0.02, 0.96], [0.18, 0.98], [0.68, 0.74], [0.94, 0.26], [0.97, -0.3]],
  [9, [0.06, 0.96], [-0.12, 0.66], [-0.32, 0.56], [-0.32, 0.34], [-0.56, 0.24], [-0.5, -0.04], [-0.72, -0.2], [-0.66, -0.36], [-0.86, -0.46], [-0.98, -0.12], [-0.82, 0.52], [-0.38, 0.9]]]
  .map(([n, ...l]) => ({ n, l, x: l.reduce((m, p) => m + p[0], 0) / l.length, y: l.reduce((m, p) => m + p[1], 0) / l.length }));
/** Schalenstück um seine Mitte: außen Stein, an der Bruchkante noch heiß */
function stueck(c, i) {
  const { n, l, x, y } = STUECKE[i];
  blit(c, layer("met-stueck" + i, -R * 0.72, -R * 0.72, R * 0.72, R * 0.72, q => at(q, -x * R, -y * R, 0, 1, () => {
    inside(q, pfad(l), () => { brocken(q); for (const [b, col] of [[22, LAVA[2]], [12, "#ffb01f"]]) { q.beginPath(); for (const p of l.slice(0, n)) q.lineTo(p[0] * R, p[1] * R); strich(q, b, col); } });
    shape(q, pfad(l), null, INK, L + 1);
  })));
}
/** Untere Hälfte des Meteors: klappt wie eine Eierschale nach beiden Seiten auf und bleibt hinter dem Pokal stehen; h 0..1 mit dem Krater */
function schale(c, k, h) {
  const auf = 0.2 * feder(k, 20, 9);
  imKrater(c, () => [3, 4].forEach(i => { const { x, y } = STUECKE[i], f = Math.sign(x); at(c, f * 14 * h, 8, f * auf, h, () => at(c, x * R, (y - 0.94) * R, 0, 1, () => stueck(c, i))); }));
}
/** Die oberen Stücke fliegen sofort hoch über die Spieler hinweg, damit Pokal und Gesicht frei sind */
function splitter(c, s, k) {
  if (k <= 0) return; const z = rng(23);
  if (k < 0.22) STUECKE.slice(0, 3).forEach((m, i) => { const v = Math.sign(m.x); at(c, m.x * R * 1.1 + v * 2100 * k, -118 + m.y * R - 1500 * k + 1080 * k * k, v * (3 + i) * k, (1.05 - 0.45 * smooth(k / 0.16)) * (1 - smooth((k - 0.12) / 0.1)), () => stueck(c, i)); });
  if (k < 0.32) for (let i = 0; i < 9; i++) {   // Krümel, jeder anders
    const w = -0.2 - i / 8 * 2.74, v = z(900, 1500), b = z(9, 24) * (1 - smooth((k - 0.14) / 0.16)), x = Math.cos(w) * (130 + v * k), l = [0, 1, 2, 3].slice(0, i % 3 ? 4 : 3).map(j => { const u = j * TAU / (i % 3 ? 4 : 3), q = b * z(0.65, 1.25); return [Math.cos(u) * q, Math.sin(u) * q]; });
    if (b > 2 && leer(s, x, 80)) at(c, x, -150 + Math.sin(w) * (110 + v * k) + 1500 * k * k, k * 12, 1, () => shape(c, poly(l), i % 2 ? FELS : HELL, INK, 4));
  }
}
function funken(s, a) {
  for (let i = 0; i < a.n(26); i++) { const w = rand(0, TAU), v = rand(300, 950); a.P({ type: "spark", ...welt(s, mitte(s) + Math.cos(w) * 140, -150 + Math.sin(w) * 130), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 200, life: rand(0.35, 0.7), size: rand(4, 8), col: i % 2 ? "#ffd23f" : "#ff8a2a", drag: 2, g: 900 }); }
}

// ---------- Pokal ----------
/** Ballen aus Rauch, die der startende Pokal auf seiner Bahn zurücklässt */
function rauchsaeule(c, flug) {
  if (flug > 0) [[0, 60], [150, 46], [270, 38], [380, 30]].forEach(([h, r], i) => { const k = flug - 0.06 - 0.022 * i, g = back(k / 0.05) * (1 - smooth((flug - 0.12 - 0.004 * i) / 0.06)); if (k > 0 && g > 0.05) at(c, i % 2 ? 44 : -44, -20 - h, 0, g, () => wolke(c, i % 2 ? 1 : -1, r, "#e9cfa6")); });
}
/** Steht im Krater, blitzt beim Platzen kurz hell auf; duckt sich zum Schluss in den Krater und startet mit Feuerstrahl */
function riesenpokal(c, s, a, k, flug) {
  const t = s.t, y = flug > 0 ? 26 - 1250 * (flug / 0.2) ** 2.4 : 26, hell = a.calm ? 0 : 1 - smooth((k - 0.02) / 0.09), g = mix(0.7, 0.95, feder(k, 24, 11)), wipp = a.calm ? 0 : Math.sin(k * 24) * 0.05 * Math.exp(-5 * k);
  if (y < -1100) return;
  const duck = smooth((flug + 0.1) / 0.06) * (1 - smooth((flug + 0.01) / 0.03)), lang = smooth(flug / 0.04), zuend = smooth((flug + 0.09) / 0.07), beben = a.calm ? 0 : Math.sin(t * 90) * 4 * duck;
  imKrater(c, () => {
    // Zündung: der Strahl prallt im Krater ab und schießt flach unter dem Sockel hervor
    const quer = zuend * (1 - smooth((flug - 0.03) / 0.06));
    if (quer > 0.03) for (const f of [-1, 1]) at(c, f * 50, 6, f * 1.22, 1, () => zungen(c, [{ x: 0, w: 34, h: 190 * quer, p: f }, { x: -f * 30, w: 22, h: 120 * quer, p: 2 + f }], t, s.f));
    at(c, beben, y, wipp, g * (1 + 0.09 * duck - 0.06 * lang), () => {
      if (zuend > 0) at(c, 0, -8, Math.PI, 1, () => zungen(c, [{ x: -38, w: 32, h: 190 * zuend, p: 1 }, { x: 38, w: 32, h: 200 * zuend, p: 3 }, { x: 0, w: 48, h: 330 * zuend, p: 0 }], t, s.f));
      pokalHinten(c, hell); torschuetze(c, s, a, k); pokalVorn(c, s.col, hell, (k - 0.28) / 0.26);
    }, g * (1 - 0.17 * duck + 0.1 * lang));
  });
  if (flug < -0.1) for (const [x, y1, r, z] of [[212, -214, 38, 0.3], [98, -112, 26, 0.5]]) { const q = r * huegel((k - z) / 0.32); if (q > 13) shape(c, star(x, y1, q * 0.3, q, 4), "#fff", INK, 5); }
}
/** Schießt mit beiden Armen oben aus dem Kelch, federt kurz zurück und jubelt im Takt */
function torschuetze(c, s, a, k) {
  const u = feder(k - 0.05, 19, 17); if (u <= 0) return;
  const takt = a.calm ? 0.6 : Math.sin((k - 0.3) * 17) * smooth((k - 0.25) / 0.15), y = mix(-96, -264, u) - 5 * takt, streck = a.calm ? 0 : 0.1 * huegel((k - 0.05) / 0.16);
  const weit = mix(0.35, 1, Math.min(u, 1.05)), ballX = 148 * weit, ballY = y - 44 - 9 * takt;
  trikot(c, s.col, y, [[ballX - 4, ballY + 34], [-150 * weit, y - 42 + 11 * takt]]);
  at(c, -2, y, 0.05 * takt, 1 - streck * 0.6, () => drawHead(c, s.ch, 0, 0, 58, { dir: 1, mood: "happy", look: 0, t: s.t }), 1 + streck);
  drawBall(c, s.skin, ballX, ballY, 36, a.calm ? 0.3 : s.t * 5);
}
/** Oberkörper mit Schultern und Kragen, dazu beide Arme mit angewinkeltem Ellbogen; y Kopfmitte, haende [unter dem Ball, Faust] */
function trikot(c, farbe, y, haende) {
  const arme = haende.map(([x, v]) => { const f = Math.sign(x), ex = x * 0.94, ey = y + 48; return { x, v, sx: f * 64, sy: y + 62, ex, ey, mx: (f * 64 + 2 * ex + x) / 4, my: (y + 62 + 2 * ey + v) / 4 }; });
  const rumpf = q => { q.moveTo(-24, y + 30); q.bezierCurveTo(-60, y + 34, -84, y + 40, -86, y + 74); q.lineTo(-74, y + 170); q.lineTo(74, y + 170); q.lineTo(86, y + 74); q.bezierCurveTo(84, y + 40, 60, y + 34, 24, y + 30); q.closePath(); };
  const aermel = () => { c.beginPath(); for (const m of arme) { c.moveTo(m.sx, m.sy); c.quadraticCurveTo((m.sx + m.ex) / 2, (m.sy + m.ey) / 2, m.mx, m.my); } };
  for (const m of arme) rohr(c, q => { q.moveTo(m.sx, m.sy); q.quadraticCurveTo(m.ex, m.ey, m.x, m.v); }, 16, "#fff");
  aermel(); strich(c, 36, INK); shape(c, rumpf, farbe, INK, 9); aermel(); strich(c, 27, farbe);   // Ärmel und Rumpf in einer Kontur
  inside(c, rumpf, () => { c.fillStyle = "rgba(20,10,40,.32)"; c.beginPath(); c.ellipse(5, y + 20, 68, 52, 0, 0, TAU); c.fill(); });   // Schatten des Kopfes
  const [offen, faust] = arme; shape(c, ell(offen.x, offen.v, 19), "#fff", INK, L);
  shape(c, box(faust.x - 21, faust.v - 21, 42, 38, 14), "#fff", INK, L);
  c.beginPath(); for (const d of [-8, 3]) { c.moveTo(faust.x + d, faust.v - 19); c.lineTo(faust.x + d, faust.v - 5); } c.moveTo(faust.x + 15, faust.v - 3); c.lineTo(faust.x - 8, faust.v - 3); strich(c, 4, INK);
}

const kelch = u => { u.moveTo(-122, -212); u.bezierCurveTo(-118, -120, -84, -84, -24, -70); u.lineTo(-17, -46); u.lineTo(17, -46); u.lineTo(24, -70); u.bezierCurveTo(84, -84, 118, -120, 122, -212); u.bezierCurveTo(100, -184, -100, -184, -122, -212); u.closePath(); };
/** Goldene Ebene, darüber die fast weiße, solange der Pokal blitzt */
function goldUndBlitz(c, name, x0, y0, x1, y1, hell, malen) {
  if (hell < 1) blit(c, layer("met-pokal-" + name, x0, y0, x1, y1, q => malen(q, GOLD)));
  if (hell > 0) { c.save(); c.globalAlpha *= hell; blit(c, layer("met-pokal-weiss-" + name, x0, y0, x1, y1, q => malen(q, WEISS))); c.restore(); }
}
const pokalHinten = (c, hell) => goldUndBlitz(c, "hinten", -200, -250, 200, -60, hell, (q, F) => {
  for (const f of [-1, 1]) {
    const henkel = u => { u.moveTo(f * 112, -190); u.bezierCurveTo(f * 196, -226, f * 190, -104, f * 78, -104); };
    q.beginPath(); henkel(q); strich(q, 35, INK); strich(q, 24, f < 0 ? F[0] : F[2]); at(q, -3, -4, 0, 1, () => { q.beginPath(); henkel(q); strich(q, 7, f < 0 ? F[1] : F[0]); });
  }
  shape(q, ell(0, -212, 122, 25), F[3], INK, L + 1); inside(q, ell(0, -212, 122, 25), () => shape(q, ell(0, -196, 112, 24), "#6e2f0c", null));
});
/** schein 0..1: Glanzstreifen läuft über den Kelch */
function pokalVorn(c, farbe, hell, schein) {
  goldUndBlitz(c, "vorn" + farbe, -135, -225, 135, 8, hell, (q, F) => {
    shape(q, box(-82, -38, 164, 42, 8), farbe, INK, L + 1); q.fillStyle = "rgba(255,255,255,.35)"; q.fillRect(-72, -32, 144, 7); q.fillStyle = "rgba(20,10,40,.3)"; q.fillRect(-79, -14, 158, 15);
    shape(q, u => { u.moveTo(-54, -38); u.quadraticCurveTo(-18, -44, -17, -60); u.lineTo(17, -60); u.quadraticCurveTo(18, -44, 54, -38); u.closePath(); }, F[2], INK, L);
    shape(q, kelch, F[0], null);
    inside(q, kelch, () => {
      shape(q, u => { u.moveTo(130, -220); u.lineTo(66, -200); u.bezierCurveTo(66, -130, 40, -92, -10, -74); u.lineTo(0, -40); u.lineTo(130, -40); u.closePath(); }, F[2], null);
      shape(q, u => { u.moveTo(130, -220); u.lineTo(100, -200); u.bezierCurveTo(98, -130, 60, -90, 14, -70); u.lineTo(40, -40); u.lineTo(130, -40); u.closePath(); }, F[3], null);
      q.beginPath(); q.moveTo(-94, -180); q.bezierCurveTo(-90, -136, -72, -108, -46, -94); strich(q, 15, F[1]);
    });
    shape(q, kelch, null, INK, L + 1);
    q.beginPath(); q.moveTo(-119, -205); q.bezierCurveTo(-96, -180, 96, -180, 119, -205); strich(q, 6, F[1]);
    shape(q, ell(0, -70, 32, 11), F[0], INK, L); shape(q, star(0, -138, 14, 33), "#fff", INK, L);
  });
  if (schein > 0 && schein < 1) inside(c, kelch, () => { const x = mix(-210, 170, schein); shape(c, poly([[x, -40], [x + 60, -225], [x + 104, -225], [x + 44, -40]]), "rgba(255,255,255,.75)", null); });
}

// ---------- Steinhelm ----------
const SPALT = [[12, -100], [2, -62], [18, -40], [2, -18], [12, 30]];
/** Die Kappe der Schale als Helm mit gezacktem Rand, Krater und glimmendem Riss; Maß für einen Kopf mit Halbmesser 50 */
function helm(c) {
  blit(c, layer("met-helm", -84, -96, 84, 24, q => {
    const m = poly([[-73, 6], [-77, -26], [-54, -62], [-16, -86], [34, -80], [66, -48], [76, -10], [70, 9], [52, 1], [38, 12], [18, 3], [-4, 13], [-22, 2], [-44, 12], [-56, 1]]);
    shape(q, m, FELS, null);
    inside(q, m, () => {
      shape(q, poly([[-80, 0], [-80, -30], [-54, -68], [-10, -92], [6, -58], [-36, -34], [-52, 4]]), HELL, null); shape(q, poly([[-54, -62], [-16, -86], [-4, -68], [-40, -42]]), GLANZ, null);
      shape(q, poly([[80, 20], [80, -46], [62, -50], [44, -20], [10, -8], [-60, -6], [-60, 20]]), DUNKEL, null);
      shape(q, ell(-32, -22, 11, 9), TIEF, null); shape(q, ell(40, -50, 15, 11), TIEF, null); q.beginPath(); q.ellipse(40, -47, 15, 11, 0, 0.2, 2.9); strich(q, 4, HELL);
      q.beginPath(); SPALT.forEach(([x, y]) => q.lineTo(x, y)); strich(q, 17, TIEF); strich(q, 11, LAVA[0]); strich(q, 5, LAVA[1]);
    });
    shape(q, m, null, INK, 5.5);
  }, 1.5));
}
/** Der Helm bricht am Riss entzwei, die Hälften purzeln links und rechts herunter; k 0..1 */
function helmHaelften(c, k) {
  for (const f of [-1, 1]) at(c, f * (70 * eo(k) + 10 * k), -40 * huegel(k * 1.3) + 90 * k * k, f * 1.5 * k, 1 - smooth((k - 0.55) / 0.45), () => inside(c, poly([...SPALT, [f * 100, 40], [f * 100, -110]]), () => helm(c)));
}
/** Zwei Rauchkringel über dem heißen Helm */
function dampf(c, t) { rohr(c, q => { for (const [x, h, p] of [[-20, 22, 0], [22, 28, 2]]) { const w = Math.sin(t * 7 + p) * 5; q.moveTo(x, -76); q.bezierCurveTo(x - 13 + w, -76 - h * 0.35, x + 13 + w, -76 - h * 0.65, x + w, -76 - h); } }, 7, "#e6dfea"); }
