// Meteor: Ein riesiger Feuerbrocken kracht in den Rasen, glühende Risse wachsen in Schüben, die Schale platzt wie ein Ei.
// Drin steht ein glutflüssiger Riesenpokal, der zu Gold abkühlt, und der Torschütze schießt jubelnd heraus. Ein Stück Schale
// fliegt hoch hinter das Band, fällt dem Gegner auf den Kopf und rutscht ihm über die Augen. Dann startet der Pokal wie eine
// Rakete, der Krater schließt sich mit einem Plopp.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { ENDE, INK, L, TAU, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, glut, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, strich, welt, zungen } from "../kit.js";

const AUF = 0.2, SCHUB = [0.33, 0.45, 0.56], PLATZ = 0.68, HUT = 1.02, START = 1.4;   // Aufprall, Risse, Platzen, Landung der Steinmütze, Abflug
const R = 150, B = 176;   // Halbmesser des Meteors, halbe Breite des Kraters
const FELS = "#6f4b7a", HELL = "#a07a9c", GLANZ = "#c7a3b8", DUNKEL = "#46305a", TIEF = "#2c1c3c";
const GOLD = ["#ffc42e", "#fff0a0", "#e08a14", "#a8560c"], LAVA = ["#ff7a1f", "#ffe36b", "#f04a16", "#b52a10"];

/** Ort eines Spielers (Welt) im Feld der Szene */
const ort = (s, x) => (x - welt(s, 0, 0).x) * s.dir / s.gr;
/** Mitte des Kraters im Feld: bleibt am selben Fleck Rasen, auch wenn die Maschine die Szene mit der Kamera größer zieht */
const mitte = s => s.ort / s.gr;
/** 0 → 1 mit Überschwingen, das ausklingt */
const feder = (k, w = 20, d = 7) => (k <= 0 ? 0 : 1 - Math.exp(-d * k) * Math.cos(w * k));
/** Hügel 0 → 1 → 0 über k 0..1 */
const huegel = k => Math.sin(Math.PI * clamp(k, 0, 1));

export default {
  dur: ENDE, still: 1.18, hoch: 372, ball: true, react: { opp: ["steinmuetze", 0], me: ["huepfer", 0] },
  reaktionen: {
    // k zählt ab dem Tor: beide hüpfen beim Aufprall, später landet die Mütze
    huepfer: (p, r, k) => ({ feet: true, dy: hopser(k) }),
    steinmuetze: (p, r, k) => {
      const ruhe = reducedMotion(), e = ruhe ? 1 : k - HUT; if (e < -0.13) return { feet: true, dy: hopser(k), mood: "sad" };
      const fall = clamp(1 + e / 0.13, 0, 1), rutsch = smooth((e - 0.1) / 0.12), stoss = Math.max(0, e), sink = r * 0.3 * huegel(e / 0.16);
      return {
        mood: "sad", dy: sink, sc: 1 - 0.07 * huegel(e / 0.16),
        front: c => at(c, p.x, p.y, 0, r / 50, () => {
          c.lineJoin = c.lineCap = "round";
          if (e > 0 && e < 0.34 && !ruhe) for (const f of [-1, 1]) at(c, f * (60 + 46 * eo(e / 0.3)), -30 - 60 * e, 0, 1 - smooth((e - 0.1) / 0.24), () => wolke(c, f, 19, "#efe4ec"));
          at(c, 0, mix(-390, mix(-40, -3, rutsch), fall * fall), (1 - fall) * 2.4 + p.dir * mix(-0.2, 0.09, rutsch) + 0.12 * Math.sin(stoss * 30) * Math.exp(-9 * stoss), 1 + 0.16 * huegel(e / 0.14), () => { if (e > 0) dampf(c, ruhe ? 0 : k); muetze(c); }, 1 - 0.2 * huegel(e / 0.14));
          if (e > 0) for (let i = 0; i < 3; i++) { const w = (ruhe ? 0.5 : e * 6) + i * TAU / 3, g = back(e / 0.14); shape(c, star(Math.cos(w) * 78, -84 + Math.sin(w) * 17, 7 * g, 17 * g), "#ffd21f", INK, 3.5); }
        }),
      };
    },
  },
  start(s) { s.ort = frei(s, [200, 520, 610, 700, 780, 860, 920, 975, 330].map(x => x / s.ende), 235) * s.ende; s.f = glut(s); },
  back(c, s, a) {
    const t = s.t, k = t - PLATZ, flug = t - START, offen = t < AUF ? 0 : back((t - AUF) / 0.14) * (1 - smooth((t - 1.47) / 0.08));
    einmal(s, "rums", AUF, () => a.shake(26));
    SCHUB.forEach((z, i) => einmal(s, "knack" + i, z, () => a.shake(5 + i * 3)));
    einmal(s, "bumm", PLATZ, () => { a.shake(26); funken(s, a); });
    feld(c, s, () => {
      c.translate(mitte(s), 0);
      if (t >= AUF) { risseImRasen(c, eo((t - AUF) / 0.12) * Math.min(1, offen)); druckwelle(c, (t - AUF) / 0.3); }
      if (offen > 0.02) kraterHinten(c, offen);
      if (k < 0) meteor(c, s, a); else {
        if (k < 0.17 && !a.calm) at(c, (ort(s, s.ox) - mitte(s)) * 0.6 * eo(k / 0.17), mix(-200, -465, eo(k / 0.15)), k * 16, 1.15, () => muetze(c));   // verschwindet hinter dem Band
        strahlen(c, 0, -170, (a.calm ? 0 : t * 0.35), back(k / 0.22) * 1.05, 1 - smooth((t - 1.3) / 0.12));
        platzer(c, k);
        riesenpokal(c, s, a, k, flug);
      }
      if (offen > 0.02) kraterVorn(c, offen);
      if (t >= AUF) { flammen(c, s, t - AUF); if (!a.calm) { wolken(c, t - AUF, 200, 1.2, "#e9cfa6"); wolken(c, t - 1.5, 90, 0.75, "#c9efac"); schollen(c, t - AUF); splitter(c, s, k, 1 - smooth((t - 1.44) / 0.1)); } }
    });
  },
  front(c, s, a) {
    // zwei Brocken fliegen an der Kamera vorbei, der schnelle von den Spielern weg
    const k = s.t - PLATZ; if (k > 0 && k < 0.3 && !a.calm) feld(c, s, () => { for (const [x, vx, vy, dr] of [[150, 2300, 300, 5], [-90, -500, 1300, -6]]) at(c, mitte(s) + (s.ort > 450 ? 1 : -1) * (x + vx * k), -110 + vy * k + 900 * k * k, dr * k + 0.4, 0.7 + 12 * k, () => stueck(c, 1)); });
  },
  ton({ osc, noise }) {
    osc("sawtooth", 1100, 130, 0.2, 0.07, 0); noise(0.21, 0.17, "bandpass", 2600, 0.8, 0, 350);            // Anflug
    osc("sine", 120, 30, 0.42, 0.42, AUF); noise(0.36, 0.3, "lowpass", 1000, 0.7, AUF, 110);               // Aufprall
    SCHUB.forEach((z, i) => { noise(0.05, 0.22, "highpass", 1700 + i * 500, 1, z); noise(0.03, 0.16, "highpass", 2600 + i * 500, 1, z + 0.045); osc("sine", 150 + i * 70, 210 + i * 90, 0.11, 0.1, z); });
    noise(0.3, 0.3, "bandpass", 1600, 0.6, PLATZ, 260); osc("sine", 170, 50, 0.2, 0.28, PLATZ);             // Platzen
    [523, 659, 784, 1047].forEach((f, i) => osc("triangle", f, f, i === 3 ? 0.42 : 0.12, 0.16, PLATZ + 0.06 + i * 0.06));
    osc("triangle", 900, 260, 0.13, 0.07, HUT - 0.13); osc("square", 260, 120, 0.09, 0.13, HUT); osc("sine", 520, 410, 0.16, 0.12, HUT + 0.05);   // Mütze: pfeift, klonk, rutscht
    noise(0.2, 0.2, "bandpass", 500, 0.7, START, 2600); osc("sine", 260, 1300, 0.16, 0.09, START);          // Abflug
    osc("sine", 190, 620, 0.06, 0.24, 1.53);                                                               // Plopp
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
/** Risse in drei Schüben: jeder Ast [Schub, Punkte …] wächst vom Kern zum Rand */
const RISSE = [[0, [0.05, -0.1], [-0.2, -0.32], [-0.13, -0.6]], [0, [0.05, -0.1], [0.24, 0.18], [0.2, 0.42]], [0, [0.05, -0.1], [0.32, -0.2]],
  [1, [-0.13, -0.6], [-0.36, -0.93]], [1, [0.32, -0.2], [0.5, -0.5], [0.66, -0.76]], [1, [0.05, -0.1], [-0.24, 0.08], [-0.58, -0.06]], [1, [0.2, 0.42], [0.32, 0.64], [0.18, 0.98]],
  [2, [-0.58, -0.06], [-0.98, -0.12]], [2, [0.24, 0.18], [0.6, 0.27], [0.94, 0.26]], [2, [-0.24, 0.08], [-0.18, 0.5], [-0.38, 0.9]], [2, [0.32, -0.2], [0.66, -0.1], [0.97, -0.3]]];
function risse(c, t) {
  c.beginPath();
  for (const [n, ...l] of RISSE) {
    let k = eo((t - SCHUB[n]) / 0.09) * (l.length - 1); if (k <= 0) continue;
    c.moveTo(l[0][0] * R, l[0][1] * R);
    for (let i = 1; i < l.length && k > 0; i++, k--) { const m = Math.min(1, k); c.lineTo(mix(l[i - 1][0], l[i][0], m) * R, mix(l[i - 1][1], l[i][1], m) * R); }
  }
  const w = 1 + 0.9 * smooth((t - 0.4) / 0.28);   // die Spalten klaffen immer weiter auf
  strich(c, 14 * w + 9, TIEF); strich(c, 14 * w, LAVA[2]); strich(c, 9 * w, "#ffb01f"); strich(c, 4.5 * w, "#fff6c4");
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
  imKrater(c, () => at(c, a.calm ? 0 : Math.sin(t * 75) * 5 * z, 24, a.calm ? 0 : Math.sin(t * 58) * 0.022 * z, 1 + 0.24 * platt + blaeh, () => { c.translate(0, -142); c.rotate(-0.1); brocken(c); risse(c, t); }, 1 - 0.27 * platt + blaeh));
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
  const l = [], weit = eo(e / 0.22);
  if (e < 0.4) for (let i = 0; i < 5; i++) for (const f of [-1, 1]) l.push({ x: f * (120 + (40 + i * 62) * weit), y: 14 - i * 2, w: 40 - i * 3, h: (270 - i * 34) * huegel(0.22 + e / (0.32 + i * 0.03)), p: i * 1.9 + f });
  const rest = smooth((e - 0.14) / 0.12) * (1 - smooth((e - 0.62) / 0.3));
  for (const [x, y, h, p] of [[-196, 16, 74, 0], [-158, 30, 46, 2], [150, 32, 52, 4], [198, 15, 80, 1], [-226, 10, 40, 3], [228, 10, 44, 5]]) l.push({ x, y, w: 20, h: h * rest, p });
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
/** Staubwolken rollen zu beiden Seiten am Boden weg */
function wolken(c, e, x, g, col) {
  const k = e / 0.42; if (k <= 0 || k >= 1) return;
  for (const f of [-1, 1]) for (const [d, y, r] of [[230, 14, 30], [120, 24, 36], [40, 34, 24]]) at(c, f * (x + d * g * eo(k)), y - 26 * k, 0, g * (1 - smooth((k - 0.35) / 0.65)) * back(k / 0.2), () => wolke(c, f, r, col));
}
/** Rasensoden und Erdklumpen auf Wurfbahn */
function schollen(c, e) {
  if (e > 0.75) return; const z = rng(9);
  for (let i = 0; i < 16; i++) {
    const f = i % 2 ? 1 : -1, x0 = f * z(60, 250), vx = f * z(80, 700), vy = z(-1250, -480), g = z(0.6, 1.25), dr = z(-10, 10), y = z(-70, 10) + vy * e + 2300 * e * e; if (y > 6) continue;
    at(c, x0 + vx * e, y, dr * e, g, () => blit(c, layer("met-scholle" + i % 3, -44, -44, 44, 44, q => {
      const l = [[[-32, -8], [30, -12], [34, 8], [12, 30], [-18, 24]], [[-26, -10], [28, -8], [20, 22], [-8, 32], [-30, 12]], [[-22, -8], [22, -10], [26, 10], [-4, 24]]][i % 3];
      shape(q, poly(l), "#8a5530", INK, L); inside(q, poly(l), () => shape(q, poly([[40, -20], [40, 40], [-20, 40], [8, 10]]), "#643a22", null));
      if (i % 3 < 2) shape(q, u => { u.moveTo(-36, -4); for (let j = 0; j <= 6; j++) { u.lineTo(-34 + j * 11, -28 - (j % 2) * 6); u.lineTo(-29 + j * 11, -17); } u.lineTo(38, -4); u.quadraticCurveTo(20, 6, 8, -3); u.quadraticCurveTo(-8, 8, -36, -4); u.closePath(); }, "#49c265", INK, 4);
    })));
  }
}

// ---------- Krater ----------
function kraterHinten(c, h) {
  at(c, 0, 4, 0, 1, () => blit(c, layer("met-loch", -B - 60, -70, B + 60, 50, q => {
    shape(q, u => { u.moveTo(-B - 34, 6); for (let i = 0; i <= 10; i++) { const w = i / 10; u.lineTo(-B - 20 + w * (2 * B + 40), -14 - Math.sin(w * Math.PI) * 26 - (i % 2 ? 16 : 0)); } u.lineTo(B + 34, 6); u.closePath(); }, "#7a4a2c", INK, L);
    shape(q, ell(0, 2, B, 27), "#3a1f1c", INK, L); shape(q, ell(0, 9, B * 0.8, 17), LAVA[2], null); shape(q, ell(0, 12, B * 0.58, 11), "#ffb01f", null);
  })), h);
}
/** Aufgeworfener Rand vor dem Inhalt */
function kraterVorn(c, h) {
  at(c, 0, 4, 0, 1, () => blit(c, layer("met-rand", -B - 70, -40, B + 70, 74, q => {
    const l = [], n = 14, z = rng(5);
    for (let i = 0; i <= n; i++) { const w = Math.PI * (1 - i / n); l.push([Math.cos(w) * (B + 8), 4 + Math.sin(w) * 24 - (i % 2 ? 1 : 0.4) * z(12, 20)]); }
    for (let i = n; i >= 0; i--) { const w = Math.PI * (1 - i / n); l.push([Math.cos(w) * (B + 42), 8 + Math.sin(w) * 42]); }
    shape(q, poly(l), "#a5683a", null); inside(q, poly(l), () => { q.beginPath(); q.ellipse(0, 12, B + 34, 40, 0, 0, Math.PI); strich(q, 18, "#6e4026"); }); shape(q, poly(l), null, INK, L);
    for (const [x, y, r] of [[-B * 0.72, 34, 12], [B * 0.4, 46, 14], [B * 0.93, 24, 10]]) { shape(q, ell(x, y, r * 1.3, r), FELS, INK, 4); shape(q, ell(x - 3, y - 3, r * 0.6, r * 0.35), GLANZ, null); }
  })), h);
}
/** Was im Krater steckt, unten am Loch abgeschnitten */
const imKrater = (c, draw) => inside(c, q => { q.rect(-900, -1500, 1800, 1504); q.ellipse(0, 4, B, 28, 0, 0, Math.PI); }, draw);

// ---------- Platzen ----------
/** Weiche goldene Strahlen, zur Spitze hin auslaufend */
function strahlen(c, x, y, rot, g, al) {
  if (al < 0.02 || g < 0.02) return;
  c.save(); c.globalAlpha *= al;
  at(c, x, y, rot, g, () => blit(c, layer("met-strahlen", -400, -400, 400, 400, q => {
    for (const [breit, v] of [[0.21, 0.5], [0.12, 0.85]]) {
      const f = q.createRadialGradient(0, 0, 60, 0, 0, 400); f.addColorStop(0, `rgba(255,214,70,${v})`); f.addColorStop(0.55, `rgba(255,178,30,${v * 0.75})`); f.addColorStop(1, "rgba(255,150,20,0)");
      q.fillStyle = f; q.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, b = breit * (i % 2 ? 0.62 : 1); q.moveTo(0, 0); q.lineTo(Math.cos(w - b) * 420, Math.sin(w - b) * 420); q.lineTo(Math.cos(w + b) * 420, Math.sin(w + b) * 420); } q.fill();
    }
  }, 0.5)));
  c.restore();
}
/** Comic-Knall hinter dem Pokal */
function platzer(c, k) {
  const al = 1 - smooth((k - 0.12) / 0.12); if (al <= 0) return;
  const u = eo(k / 0.16); c.save(); c.globalAlpha *= al;
  [[120, 285, LAVA[2], INK], [96, 222, "#ffb01f", null], [66, 160, "#fff3b0", null]].forEach(([i, o, col, rand], n) => shape(c, star(0, -150, i * (0.5 + 0.6 * u), o * (0.4 + 0.72 * u), 13, 0.2 + n * 0.1, 0.8), col, rand, 7));
  c.restore();
}
const STUECKE = [[[-0.34, -0.1], [-0.08, -0.34], [0.32, -0.2], [0.26, 0.2], [-0.12, 0.32]], [[-0.36, 0.2], [-0.2, -0.3], [0.2, -0.32], [0.4, 0.08], [0.06, 0.36]], [[-0.34, 0.04], [0.02, -0.28], [0.34, 0.02], [0.08, 0.28]]];
/** Schalenstück: außen Stein, an der Bruchkante noch heiß */
function stueck(c, i) {
  blit(c, layer("met-stueck" + i, -R * 0.45, -R * 0.45, R * 0.45, R * 0.45, q => {
    const l = pfad(STUECKE[i]); shape(q, l, FELS, null);
    inside(q, l, () => { shape(q, pfad([[-0.4, -0.4], [0.4, -0.4], [0.1, -0.12], [-0.4, 0.1]]), HELL, null); shape(q, pfad([[0.45, -0.1], [0.4, 0.4], [-0.2, 0.4], [0.06, 0.12]]), DUNKEL, null); const n = STUECKE[i].length; q.beginPath(); for (const j of [n - 3, n - 2, n - 1]) q.lineTo(STUECKE[i][j][0] * R, STUECKE[i][j][1] * R); strich(q, 20, LAVA[0]); });
    shape(q, l, null, INK, L);
  }, 2));
}
/** Die Schale fliegt sofort zur Seite, damit Pokal und Gesicht frei sind; ein paar Stücke bleiben liegen */
function splitter(c, s, k, g) {
  if (k <= 0 || g < 0.02) return; const z = rng(23);
  for (let i = 0; i < 14; i++) {
    const f = i % 2 ? 1 : -1, vx = f * z(900, 2300), vy = z(-1250, 150), gr = z(0.55, 1) * g, dr = z(-9, 9), y0 = z(-240, -40), y1 = 4 + (i % 3) * 14, fall = y0 + vy * k + 2600 * k * k;
    const e = Math.min(k, 0.34), x = f * R * 0.8 + vx * e * (1 - e), nah = s.pos.some(p => Math.abs(ort(s, p) - mitte(s) - x) < 130) ? 1 - smooth((k - 0.16) / 0.1) : 1;   // hinter den Spielern stört nichts die Pointe
    if (nah < 0.02 || (fall > y1 && i % 3)) continue;
    at(c, x, Math.min(fall, y1), dr * e, gr * nah, () => stueck(c, i % 3));
  }
}
function funken(s, a) {
  for (let i = 0; i < a.n(26); i++) { const w = rand(0, TAU), v = rand(300, 950); a.P({ type: "spark", ...welt(s, mitte(s) + Math.cos(w) * 140, -150 + Math.sin(w) * 130), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 200, life: rand(0.35, 0.7), size: rand(4, 8), col: i % 2 ? "#ffd23f" : "#ff8a2a", drag: 2, g: 900 }); }
}

// ---------- Pokal ----------
/** Steht im Krater, kühlt von Lava zu Gold ab, fliegt zum Schluss mit Feuerstrahl davon */
function riesenpokal(c, s, a, k, flug) {
  const t = s.t, y = flug > 0 ? 16 - 1150 * (flug / 0.15) ** 2 : 16, heiss = 1 - smooth((k - 0.1) / 0.2), duck = huegel((flug + 0.1) / 0.11), g = mix(0.7, 1, feder(k, 24, 9)), wipp = a.calm ? 0 : Math.sin(k * 24) * 0.05 * Math.exp(-5 * k);
  if (y < -1100) return;
  imKrater(c, () => at(c, 0, y, wipp, g * (1 + 0.1 * duck), () => {
    if (flug > -0.02) at(c, 0, -8, Math.PI, 1, () => zungen(c, [{ x: -34, w: 30, h: 170, p: 1 }, { x: 34, w: 30, h: 180, p: 3 }, { x: 0, w: 44, h: 300, p: 0 }], t, s.f));
    pokalHinten(c, heiss); torschuetze(c, s, a, k); pokalVorn(c, s.col, heiss, (k - 0.32) / 0.26);
  }, g * (1 - 0.16 * duck)));
  if (flug < -0.06) for (const [x, y1, r, z] of [[-150, -226, 40, 0.3], [170, -120, 32, 0.42], [-96, -76, 26, 0.5]]) { const q = r * huegel((k - z) / 0.32); if (q > 1) shape(c, star(x, y1, q * 0.3, q, 4), "#fff", INK, 5); }
}
/** Schießt mit beiden Armen oben aus dem Kelch, federt zurück und jubelt im Takt */
function torschuetze(c, s, a, k) {
  const u = feder(k - 0.05, 19, 8); if (u <= 0) return;
  const takt = a.calm ? 0.6 : Math.sin((k - 0.3) * 17) * smooth((k - 0.25) / 0.15), y = mix(-96, -244, u) - 5 * takt, streck = a.calm ? 0 : 0.14 * huegel((k - 0.05) / 0.16);
  const weit = mix(0.45, 1, u); arm(c, 42, y + 34, 112 * weit, y - 22 - 12 * takt); arm(c, -46, y + 34, -106 * weit, y - 34 - 12 * takt);
  at(c, -2, y, 0.05 * takt, 1 - streck * 0.6, () => drawHead(c, s.ch, 0, 0, 62, { dir: 1, mood: "happy", look: 0, t: s.t }), 1 + streck);
  drawBall(c, s.skin, 118 * weit, y - 50 - 12 * takt, 32, a.calm ? 0.3 : s.t * 5);
}
function arm(c, x0, y0, x1, y1) { rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo(x1 * 0.95, y0 + 8, x1, y1); }, 14, "#fff"); shape(c, ell(x1, y1, 17), "#fff", INK, L); }

const kelch = u => { u.moveTo(-122, -212); u.bezierCurveTo(-118, -120, -84, -84, -24, -70); u.lineTo(-17, -46); u.lineTo(17, -46); u.lineTo(24, -70); u.bezierCurveTo(84, -84, 118, -120, 122, -212); u.bezierCurveTo(100, -184, -100, -184, -122, -212); u.closePath(); };
/** Goldene Ebene, darüber die glühende, solange der Pokal heiß ist */
function goldUndLava(c, name, x0, y0, x1, y1, heiss, malen) {
  if (heiss < 1) blit(c, layer("met-pokal-" + name, x0, y0, x1, y1, q => malen(q, GOLD)));
  if (heiss > 0) { c.save(); c.globalAlpha *= heiss; blit(c, layer("met-pokal-lava-" + name, x0, y0, x1, y1, q => malen(q, LAVA))); c.restore(); }
}
const pokalHinten = (c, heiss) => goldUndLava(c, "hinten", -200, -250, 200, -60, heiss, (q, F) => {
  for (const f of [-1, 1]) {
    const henkel = u => { u.moveTo(f * 112, -190); u.bezierCurveTo(f * 206, -226, f * 200, -104, f * 78, -104); };
    q.beginPath(); henkel(q); strich(q, 35, INK); strich(q, 24, f < 0 ? F[0] : F[2]); at(q, -3, -4, 0, 1, () => { q.beginPath(); henkel(q); strich(q, 7, f < 0 ? F[1] : F[0]); });
  }
  shape(q, ell(0, -212, 122, 25), F[3], INK, L + 1); inside(q, ell(0, -212, 122, 25), () => shape(q, ell(0, -196, 112, 24), "#6e2f0c", null));
});
/** schein 0..1: Glanzstreifen läuft über den Kelch */
function pokalVorn(c, farbe, heiss, schein) {
  goldUndLava(c, "vorn" + farbe, -135, -225, 135, 8, heiss, (q, F) => {
    shape(q, box(-76, -24, 152, 26, 7), farbe, INK, L + 1); q.fillStyle = "rgba(255,255,255,.35)"; q.fillRect(-67, -19, 134, 6);
    shape(q, u => { u.moveTo(-52, -24); u.quadraticCurveTo(-18, -32, -17, -52); u.lineTo(17, -52); u.quadraticCurveTo(18, -32, 52, -24); u.closePath(); }, F[2], INK, L);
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

// ---------- Steinmütze ----------
/** Kantiges Stück Schale mit Krater und glimmendem Riss; Maß für einen Kopf mit Halbmesser 50 */
function muetze(c) {
  blit(c, layer("met-muetze", -82, -96, 82, 36, q => {
    const m = poly([[-70, 4], [-76, -26], [-50, -64], [-14, -86], [34, -78], [66, -46], [74, -8], [66, 10], [48, 0], [34, 20], [14, 4], [-6, 22], [-24, 4], [-44, 18], [-54, 2]]);
    shape(q, m, FELS, null);
    inside(q, m, () => {
      shape(q, poly([[-80, 0], [-80, -30], [-50, -70], [-10, -92], [6, -58], [-36, -34], [-52, 4]]), HELL, null); shape(q, poly([[-50, -64], [-14, -86], [-4, -68], [-38, -44]]), GLANZ, null);
      shape(q, poly([[80, 20], [80, -46], [62, -50], [44, -18], [10, 0], [14, 30]]), DUNKEL, null);
      shape(q, ell(-34, -16, 11, 9), TIEF, null); shape(q, ell(38, -52, 15, 11), TIEF, null); q.beginPath(); q.ellipse(38, -49, 15, 11, 0, 0.2, 2.9); strich(q, 4, HELL);
      q.beginPath(); q.moveTo(12, -92); q.lineTo(2, -62); q.lineTo(18, -40); q.lineTo(2, -18); q.lineTo(14, 8); strich(q, 17, TIEF); strich(q, 11, LAVA[0]); strich(q, 5, LAVA[1]);
    });
    shape(q, m, null, INK, 5.5);
  }, 1.5));
}
/** Zwei Rauchkringel über der heißen Mütze */
function dampf(c, t) { rohr(c, q => { for (const [x, h, p] of [[-22, 34, 0], [24, 44, 2]]) { const w = Math.sin(t * 7 + p) * 5; q.moveTo(x, -74); q.bezierCurveTo(x - 13 + w, -74 - h * 0.35, x + 13 + w, -74 - h * 0.65, x + w, -74 - h); } }, 7, "#e6dfea"); }
