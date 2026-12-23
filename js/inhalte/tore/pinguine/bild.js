// Pinguin-Pyramide: Zwei dicke Pinguine in Badehosen schießen aus dem Tor und stecken kopfüber im Schnee,
// nur ihre Köpfe schauen seitlich heraus. Das Küken im
// Schwimmring landet auf ihren Füßen und fängt den Ball mit dem Kopf. Dann saust der ganze Haufen davon
import {
  ENDE, INK, TAU, abstand, back, bei, blit, bogen, clamp, drawBall, einmal, ell, eo, feder, feld, form, frei, gefuellt, glow, layer, linie, mix, rng, rohr,
  schatten, shape, smooth, strich,
} from "../../zeichnen.js";

const BLAU = "#2f4a8f", HELL = "#4a69b8", GELB = "#ffa21f";
// Die beiden Großen: Einstich (Zeit), Seite, Neigung, Größe, Badehose
const GROSSE = [
  { an: 0.32, seite: -1, rot: -0.17, gr: 1.62, hose: "#ff4f5e", tupf: "#fff" },
  { an: 0.5, seite: 1, rot: 0.2, gr: 1.5, hose: "#ffd23c", tupf: "#ff7a2e" },
];
const FLUG = 0.28;       // Flugdauer der Großen
const LAND = 0.72;       // Küken landet
const BALL = 0.84;       // Ball landet auf dem Küken
const WURF = 0.56;       // Ball verlässt das Tor
const AUSHOLEN = 1.34;   // der Haufen holt Schwung
const LOS = 1.42;        // und saust davon
// Maße im Feld
const BREIT = 232;       // halbe Breite des Haufens
const STECK = 90;        // Einstich neben der Mitte
const SITZ = -150;       // Füße des Kükens auf den Füßen der Großen
const KIND = 1.4;        // Größe des Kükens
const SCHEITEL = 122;    // Höhe des Kükens vor dem Vergrößern
const RADIUS = 34;       // Ball

// ---------- Pinguine ----------
const fuss = (c, x, y, rot, g) => bei(c, x, y, rot, g, () => blit(c, layer("pinguine-fuss", -42, -24, 14, 24, q =>
  shape(q, form([9, -7], [-22, -19], [-37, -17, -29, -8], [-44, 0, -29, 8], [-37, 17, -22, 19], [9, 7]), GELB, INK, 4), 1.6)));
const fluegel = c => shape(c, form([8, -10], [-20, -20, -56, -12, -72, 6], [-34, 18, 6, 10]), HELL, INK, 5);
/** Tupfen der Badehose */
const tupfen = (c, col, ...orte) => { for (const [x, y] of orte) shape(c, ell(x, y, 7), col, null); };

/** Im Flug auf dem Bauch, Blick nach +x; 0,0 = Mitte */
function flieger(c, g, t) {
  const w = Math.sin(t * 24) * 0.14;
  fuss(c, -84, -4, 0.2 + w, 1.1); fuss(c, -86, 18, -0.1 - w, 1.1);
  blit(c, layer("pinguine-flug" + g.hose, -112, -66, 135, 52, q => {
    gefuellt(q, form([-96, 2], [-72, -50, 0, -54, 66, -32], [74, 34], [30, 50, -50, 46, -74, 32], [-90, 22, -96, 2]), BLAU, () => {
      shape(q, ell(10, 42, 92, 34, -0.04), "#fff", null);
      shape(q, form([-110, -60], [-22, -60], [-8, 0, -26, 60], [-110, 60]), g.hose, INK, 5);
      tupfen(q, g.tupf, [-78, -6], [-52, -26], [-52, 12], [-28, -8], [-32, 32], [-72, 24]);
    }, 5);
    gefuellt(q, ell(68, -16, 40, 41), BLAU, () => shape(q, ell(90, -4, 34, 30), "#fff", null), 5);
    shape(q, form([92, -10], [122, -20, 130, -6], [112, 0, 98, 2], [116, 8, 120, 20], [100, 26, 88, 8]), GELB, INK, 4);   // ruft
    rohr(q, linie([32, -24], [78, -24]), 7, g.hose);
    for (const x of [98, 72]) { shape(q, ell(x, -24, 16, 15), "#ffe58a", INK, 5); shape(q, ell(x + 4, -29, 4, 5, 0.5), "#fff", null); }   // Fliegerbrille
  }));
  bei(c, 20, -6, 0.3 + w * 2, 1, () => fluegel(c));
}

/** Kopfüber im Schnee, von hinten; 0,0 = Einstich. Beide Füße strampeln; traegt: nur der äußere, der innere hält das Küken (stapel) */
function steiss(c, g, t, traegt) {
  const klatsch = t > BALL && t < AUSHOLEN, takt = Math.sin(t * (t > AUSHOLEN ? 60 : klatsch ? 26 : 34));
  for (const f of traegt ? [g.seite] : [-1, 1]) bei(c, f * 27, -72, f * 0.45 + takt * 0.42 * f, 1, () => {
    rohr(c, linie([0, 10], [0, -22]), 13, GELB); fuss(c, 0, -26, Math.PI / 2, 1.3);
  });
  bei(c, g.seite * 40, -22, 0, -g.seite, () => { c.rotate(0.35 - takt * 0.35); fluegel(c); }, 1);
  blit(c, layer("pinguine-steckt" + g.hose, -66, -94, 66, 40, q => {
    gefuellt(q, form([-40, 18], [-58, -20, -54, -84, 0, -84], [54, -84, 58, -20, 40, 18]), BLAU, () => {
      for (const f of [-1, 1]) shape(q, ell(f * 52, -6, 25, 44, f * -0.12), "#fff", null);
      shape(q, form([-70, -96], [70, -96], [70, -30], [0, -14, -70, -30]), g.hose, INK, 5);
      tupfen(q, g.tupf, [-34, -58], [34, -58], [-20, -36], [20, -36], [-46, -38], [46, -38], [-14, -78], [14, -78]);
      q.beginPath(); linie([-60, -34], [0, -18, 60, -34])(q); strich(q, 5, "rgba(255,255,255,.75)");   // Bündchen
    }, 5);
  }));
  // Bürzel wackelt im Takt
  bei(c, 0, -60, takt * 0.3, 0.8, () => blit(c, layer("pinguine-buerzel", -32, -50, 32, 14, q => shape(q, form([-10, 4], [-22, -18, -26, -34],
    [-16, -44, -9, -35], [0, -50, 9, -35], [16, -44, 26, -34], [22, -18, 10, 4], [0, 12, -10, 4]), HELL, INK, 5), 1.4)));
}

/** Kopf eines Großen, schaut neben ihm aus dem Schnee zum Küken hoch, Blick nach +x; 0,0 = Mitte */
const kopf = c => blit(c, layer("pinguine-kopf", -54, -62, 66, 50, q => {
  gefuellt(q, ell(0, 0, 42, 43), BLAU, () => { for (const x of [-4, 24]) shape(q, ell(x, 8, 23, 30), "#fff", null); }, 5);
  for (const x of [-6, 25]) { shape(q, ell(x, -4, 11, 13), "#fff", INK, 4); shape(q, ell(x - 2, -8, 5, 6), INK, null); }
  shape(q, form([4, 12], [14, 32, 26, 14]), "#c93a4e", INK, 4); shape(q, form([-2, 10], [16, -4, 48, 10], [20, 18, -2, 10]), GELB, INK, 4);
  shape(q, ell(-22, 14, 7, 5), "#ff8fa3", null);
  shape(q, form([-36, -26], [-40, -50, -14, -50], [2, -64, 18, -48], [42, -46, 34, -24], [18, -34, 6, -28], [-12, -22, -36, -26]), "#fff", INK, 4);   // Schneehäubchen
}, 1.6));
/** Küken im Schwimmring, 0,0 = Füße; froh: Augen zu und Schnabel auf */
function kueken(c, col, t, froh) {
  for (const f of [-1, 1]) bei(c, f * 30, -66, -f * (froh ? 2.2 + Math.sin(t * 26) * 0.3 : 1.7 + Math.sin(t * 40) * 0.45), 1,
    () => shape(c, form([-11, -4], [-17, 24, -8, 50, f * 5, 52], [15, 42, 15, 16, 11, -4]), "#93aedd", INK, 4));
  blit(c, layer("pinguine-kueken" + col + froh, -78, -132, 78, 14, q => {
    const reif = (von, bis) => {
      q.beginPath(); q.ellipse(0, -28, 54, 15, 0, von, bis); strich(q, 36, INK); strich(q, 28, "#fff"); q.lineCap = "butt";
      for (let w = von + 0.22; w < bis; w += TAU / 6) { q.beginPath(); q.ellipse(0, -28, 54, 15, 0, w, w + 0.52); strich(q, 28, col); }
      q.lineCap = "round";
    };
    reif(Math.PI, TAU);
    gefuellt(q, form([-34, -6], [-52, -46, -46, -124, 0, -124], [46, -124, 52, -46, 34, -6]), "#bccdf0", () => {
      for (const [x, y, r] of [[0, -34, 31], [-15, -86, 20], [15, -86, 20]]) shape(q, ell(x, y, r, r * 1.1), "#fff", null);
    }, 4);
    if (froh) shape(q, form([-13, -76], [0, -46, 13, -76]), "#c93a4e", INK, 4);
    for (const f of [-1, 1]) {
      if (froh) { q.beginPath(); linie([f * 17 - 9, -86], [f * 17, -102, f * 17 + 9, -86])(q); strich(q, 5, INK); }
      else { shape(q, ell(f * 17, -92, 10, 12), INK, null); shape(q, ell(f * 17 + 3, -97, 4), "#fff", null); }
      shape(q, ell(f * 29, -74, 7, 6), "#ff8fa3", null);
    }
    shape(q, form([-14, -76], [0, -92, 14, -76], [0, -68, -14, -76]), GELB, INK, 4);
    reif(0, Math.PI);
  }));
}

// ---------- Schnee ----------
const haufen = () => layer("pinguine-haufen", -BREIT - 14, -104, BREIT + 14, 22, q => {
  gefuellt(q, form([-222, 4], [-246, -34, -212, -44, -198, -44], [-190, -70, -146, -70, -132, -48], [-104, -76, -52, -74, -40, -52], [0, -66, 34, -52],
    [48, -74, 104, -78, 134, -50], [150, -72, 194, -70, 200, -44], [232, -44, 242, -18, 222, 4], [110, 16, 0, 6], [-110, 16, -222, 4]), "#fff", () => {
    shape(q, form([-250, -16], [-180, -44, -128, -8], [-60, -38, 0, -8], [64, -36, 124, -10], [190, -44, 250, -20], [250, 30], [-250, 30]), "#c3dbf8", null);
    shape(q, form([-250, 2], [-110, -14, 0, 2], [120, 8, 250, -12], [250, 30], [-250, 30]), "#94b8e8", null);
  });
});
const brocken = () => layer("pinguine-brocken", -26, -26, 26, 26, q =>
  shape(q, form([-20, 4], [-24, -14, -8, -22, 4, -19], [20, -18, 25, 0, 17, 11], [8, 23, -16, 21, -20, 4]), "#fff", INK, 4));
/** Schneebrocken spritzen von x,y im Bogen weg; k = 0..1 */
function spritzer(c, x, y, k, n, weit) {
  if (k <= 0 || k >= 1) return;
  const r = rng(77);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n * 2 - 1, mass = r(0.8, 1.5) * (1 - k * k);
    bei(c, x + u * weit * (0.3 + eo(k)), y - r(0, 26) - Math.sin(k * 2.6) * r(0.5, 1) * weit, u * 6 + k * 4, mass, () => blit(c, brocken()));
  }
}

// ---------- Ablauf ----------
/** Mitte des Haufens, fest in Weltmaßen: s.gr wächst mit der Kamerafahrt */
const mitte = s => s.ort / s.gr;

/** Haltung des Turms: x, Füße des Kükens (sitz), Stauchung beim Aufprall (druck), Schwanken und Lage in der Kurve (kipp) */
function haltung(s) {
  const t = s.t, druck = feder(t - LAND, 9, 25) + feder(t - BALL, 9, 26) * 0.6;
  const schwung = smooth((t - AUSHOLEN) / 0.07) * (1 - smooth((t - LOS) / 0.05)), fahrt = Math.max(0, t - LOS) / (ENDE - LOS);
  return {
    x: mitte(s) - schwung * 34 + fahrt ** 1.7 * 1900 / s.gr, fahrt, sitz: SITZ + druck * 24 + schwung * 14,
    druck: druck + schwung * 0.5, kipp: Math.sin((t - LAND) * 11) * 0.09 * smooth((t - LAND) / 0.1) + schwung * 0.12 - Math.min(1, fahrt * 4) * 0.2,
  };
}

/** Ball an jeder Stelle des Ablaufs: liegt im Netz, fliegt (gleich steil hoch, über die Köpfe am Tor), tanzt auf dem Küken */
function ballOrt(s) {
  const t = s.t, h = haltung(s), da = t >= BALL;   // im Flug zielt er auf den ruhenden Turm, sonst ruckt er, wenn das Küken landet
  const hoch = SCHEITEL * KIND * (1 - (da ? h.druck : 0) * 0.16) + RADIUS - 11;
  const oben = { x: h.x + Math.sin(h.kipp) * hoch,
    y: (da ? h.sitz : SITZ) - Math.cos(h.kipp) * hoch - (da ? Math.abs(Math.sin((t - BALL) * 13)) * 9 * (1 - Math.min(1, h.fahrt * 3)) : 0) };
  const k = clamp((t - WURF) / (BALL - WURF), 0, 1);
  return { x: mix(-46, oben.x, k), y: mix(-RADIUS, oben.y, k ** 0.6) - bogen(k) * 40, rot: k < 1 ? t * 12 : h.kipp * 9 };
}
const ball = (c, s) => { const b = ballOrt(s); drawBall(c, s.skin, b.x, b.y, RADIUS, b.rot, s.deck); };

/** Haufen mit allem, was darin steckt */
function stapel(c, s) {
  const t = s.t, { x, sitz, druck, kipp, fahrt } = haltung(s);
  const quetsch = (1 - back((t - 0.06) / 0.18)) * 0.9 + GROSSE.reduce((n, g) => n + feder(t - g.an) * 0.16, 0) + feder(t - LAND) * 0.14;
  if (t > LAND && t < LOS) glow(c, x, sitz - 90, 260, "255,250,215", 0.8 * smooth((t - LAND) / 0.1));   // hebt das Küken ab
  schatten(c, x, BREIT + 14, 18);
  c.save(); c.translate(x, 0); c.transform(1 + quetsch * 0.3, 0, -fahrt * 0.35, 1 - quetsch, 0, 0);   // legt sich in die Fahrt
  for (const g of GROSSE) {
    const e = t - g.an; if (e < 0) continue;
    const wabbel = feder(e, 9, 30) * 0.16 + druck * 0.1, px = g.seite * STECK;
    if (t >= LAND) {   // das innere Bein trägt das Küken
      const fx = g.seite * (46 + druck * 10);
      rohr(c, linie([px - g.seite * 30, -120], [g.seite * (20 - druck * 14), -134, fx, sitz + 10]), 18, GELB);
    }
    bei(c, px, -46 - 60 * feder(e, 18, 24), g.rot + feder(e, 7, 22) * 0.2 * g.seite, g.gr * (1 + wabbel), () => steiss(c, g, t, t >= LAND), g.gr * (1 - wabbel));
  }
  if (t >= LAND) {
    const froh = t > BALL + 0.04 && t < LOS;
    bei(c, 0, sitz, kipp, KIND * (1 + druck * 0.16), () => kueken(c, s.col, t, froh), KIND * (1 - druck * 0.16));
    for (const g of GROSSE) fuss(c, g.seite * (46 + druck * 10), sitz + 16, Math.PI / 2 + g.seite * (0.45 + druck * 0.3), 1.6);
  }
  for (const g of GROSSE) {
    const raus = back((t - g.an - 0.1) / 0.14); if (raus < 0.05) continue;
    bei(c, g.seite * 182, 10 - 92 * raus + druck * 8, g.seite * (0.12 + Math.sin(t * 9) * 0.06), g.seite * 1.05, () => kopf(c), 1.05);
  }
  blit(c, haufen());
  for (const g of GROSSE) spritzer(c, g.seite * STECK, -60, (t - g.an) / 0.28, 5, 130);
  c.restore();
  if (fahrt > 0) for (let i = 0; i < 4; i++) spritzer(c, mix(mitte(s), x, i / 4) - BREIT * 0.8, -20, fahrt * 1.5 - i * 0.22, 4, 90);   // Schneespur
}

/** Was gerade aus dem Tor fliegt, vor den Spielern */
function fliegend(c, s) {
  const t = s.t, X = mitte(s);
  for (const g of GROSSE) {
    const f = (t - g.an) / FLUG + 1; if (f <= 0 || f >= 1) continue;
    bei(c, mix(-40, X + g.seite * STECK, f), mix(-120, -215, f) - bogen(f) * 120, mix(-0.5, 1.5, f ** 1.7), g.gr * Math.min(1, 0.5 + f * 3), () => flieger(c, g, t));
  }
  const k = (t - LAND) / 0.3 + 1;   // das Küken segelt flatternd hinterher
  if (k > 0 && k < 1) bei(c, mix(-40, X, k), mix(-90, SITZ, k) - bogen(k) * 90, 0.35 * Math.sin(k * TAU - 0.8), KIND * Math.min(1, 0.5 + k * 3), () => kueken(c, s.col, t, false));
}

/** Beide Spieler schauen hin, jeder Aufprall lässt sie hüpfen; ab der Landung lachen und schunkeln sie mit */
function mitlachen(p, r, k, e, s) {
  const t = s.t, hops = [...GROSSE.map(g => g.an), LAND].reduce((n, z, i) => n + bogen((t - z) / 0.17) * (16 + i * 8), 0), froh = t > LAND;
  return { dir: (s.ort > abstand(s, p.x) ? 1 : -1) * s.dir, mood: froh ? "happy" : undefined, dy: -hops * e, rot: froh ? Math.sin((t - LAND) * 13) * 0.12 * e : 0 };
}

export default {
  vorschau: [340, 1320],
  dur: ENDE, still: 1.02, hoch: 455, ball: true, react: { opp: [mitlachen, 0.1], me: [mitlachen, 0.1] },
  start(s, a) {
    a.shake(10);
    // Der freieste Platz zwischen 360 und 1040 vor dem Tor (Weltmaß), bei Gleichstand der nächste an 700
    s.ort = s.ende * frei(s, Array.from({ length: 34 }, (_, i) => (700 + (i % 2 ? -10 : 10) * (i + i % 2)) / s.ende), BREIT * s.ende);
  },
  // Hinter den Spielern: Niemand wird verdeckt
  back(c, s) {
    feld(c, s, () => {
      if (s.t > 0.06) stapel(c, s);
      if (s.t <= WURF || s.t >= BALL) ball(c, s);
    });
  },
  front(c, s, a) {
    for (const g of GROSSE) einmal(s, "an" + g.seite, g.an, () => a.shake(12));
    einmal(s, "oben", LAND, () => a.shake(16));
    feld(c, s, () => { fliegend(c, s); if (s.t > WURF && s.t < BALL) ball(c, s); });
  },
};
