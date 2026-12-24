// Hungriges Tor: Es verputzt den Ball, bläht sich kugelrund und rülpst eine Wolke übers Feld samt Gräte und
// Hütchen für den Gegner. Der Ball ploppt hinterher, das Tor hält sich ertappt die Hand vor und hickst noch einmal
import {
  ENDE, GOAL_H, GOAL_W, INK, TAU, back, bei, blit, bogen, box, clamp, drawBall, einmal, ell, eo, feder, feld, form, frei, gefuellt, inside, layer,
  linie, mix, poly, rohr, schatten, shape, smooth, staub, strich, welt,
} from "../../zeichnen.js";

// Ablauf: schnappen, schlucken und schwellen, rülpsen, Ball hinterher, Hand vor den Mund, Hickser, zurück ins echte Tor
const HAPS = 0.24, SCHLUCK = 0.36, RUELPS = 0.7, PLOPP = 1.08, HAND = 1.13, HICKS = 1.3, HEIM = 1.44;
// Hütchen: fliegt los, sitzt auf dem Kopf; Zwinkern über der Latte
const HUT = 0.76, HUT_DA = 0.95, ZWINKER = 1.54;
const WEISS = "#fff", TUCH = "#d6dff2", DACH = "#94a2c6", SCHLUND = "#6b1440", ZUNGE = "#ff6f91";
/** Weite des Rülpsers ab dem Maul */
const WEIT = 720;
// Umriss der Figur: Kiefergelenk hinten, Pfosten vorn, Latte, Unterkante, Versatz zum hinteren Rahmen
const GELENK_X = -112, GELENK_Y = -128, PFOSTEN = 124, LATTE = -222, UNTEN = -42, TIEF_X = 25, TIEF_Y = -40;
/** Nullpunkt der Figur, verdeckt das echte Tor */
const platz = s => -(GOAL_W - 8) / s.gr + 114;
/** Auf kleinen Schirmen höher gestreckt, sonst schaut das echte Tor hervor */
const streck = s => Math.max(1, (GOAL_H + 48) / s.gr / (-LATTE - TIEF_Y));
/** Mitte des offenen Mauls im Feld */
const maul = s => [platz(s) + PFOSTEN + 10, GELENK_Y * streck(s) - 34];

const graete = c => {
  rohr(c, q => { linie([-44, 0], [30, 0])(q); for (const x of [-22, -2, 18]) linie([x - 6, -20], [x + 6, 0, x - 6, 20])(q); }, 7, WEISS);
  shape(c, poly([[-40, 0], [-64, -22], [-58, 0], [-64, 22]]), WEISS, INK, 6);
  shape(c, form([26, -24], [66, -18, 72, 6], [54, 26, 26, 24]), WEISS, INK, 6);
  shape(c, ell(46, -4, 7), INK, null);
};
const huetchen = c => {
  gefuellt(c, poly([[-29, -5], [-7, -80], [7, -80], [29, -5]]), "#ff7a1a", () => { c.fillStyle = WEISS; for (const y of [-60, -34]) c.fillRect(-40, y, 80, 14); });
  shape(c, box(-42, -9, 84, 15, 6), "#ff7a1a", INK, 5);
};

/** Der Luftstoß des Rülpsers bläst beide Köpfe nach hinten */
const wind = s => {
  const w = smooth((s.t - RUELPS - 0.04) / 0.07) * (1 - smooth((s.t - RUELPS - 0.28) / 0.12));
  return { dx: s.dir * w * 20, rot: s.dir * w * (0.24 + 0.05 * Math.sin(s.t * 47)) };
};
/** Der Gegner bekommt das Hütchen aus der Wolke auf den Kopf und lacht mit */
function behuetet(p, r, k, e, s) {
  s.wer[p.i] = [p.x, p.y, r];
  const { dx, rot } = wind(s); if (s.t < HUT) return { feet: true, dx, rot };
  const da = clamp((s.t - HUT) / (HUT_DA - HUT), 0, 1), weg = 1 - da, wackel = 0.25 * feder(s.t - HUT_DA, 6, 26);
  const y = p.y - r * (0.84 + 3.5 * (1 - da * da));
  const x = p.x + dx + rot * r * 0.8 + s.dir * weg * r * 2.6, gr = r / 50 * smooth((s.t - HUT) / 0.06);
  s.hut = c => bei(c, x, y, rot + s.dir * (0.16 + weg * 2.4) + wackel, gr, () => blit(c, layer("hungertor-hut", -50, -90, 50, 15, huetchen, 1.2)));
  return { feet: true, mood: da === 1 ? "happy" : p.mood, dx, rot };
}
const jubel = (p, r, k, e, s) => {
  s.wer[p.i] = [p.x, p.y, r];
  return { feet: true, mood: "happy", ...wind(s), dy: s.t > PLOPP && s.t < HEIM ? -Math.abs(Math.sin((s.t - PLOPP) * 17.4)) * 26 : 0 };
};
/** Fenster um Spieler dicht am Tor: Dort liegt die Figur hinter ihnen, sonst vor dem echten Tor */
const fenster = (s, saum) => s.wer.filter(([x]) => (x - welt(s, platz(s) + 250, 0).x) * s.dir < saum)
  .map(([x, y, r]) => ell(x, y, 1.3 * r + saum, 1.75 * r + saum));

const schuh = (c, col) => {
  shape(c, form([-24, -8], [-28, -40, -6, -40], [8, -40, 17, -27], [48, -25, 48, -8]), col, INK, 5);
  shape(c, box(-28, -12, 80, 13, 6), WEISS, INK, 5);
};
/** Blick bx, by von -1 bis 1, pupille Größe, zu: vergnügt zugekniffen */
function glubsch(c, x, y, g, [bx, by], pupille, zu) {
  shape(c, ell(x, y, g), zu ? "#c9d3ea" : WEISS, INK, 6);
  if (zu) return shape(c, q => q.arc(x, y + g * 0.4, g * 0.58, Math.PI + 0.2, TAU - 0.2), null, INK, 8);
  const px = x + bx * g * 0.46, py = y + by * g * 0.46, p = g * pupille;
  shape(c, ell(px, py, p), INK, null); shape(c, ell(px + p * 0.35, py - p * 0.4, p * 0.34), WEISS, null);
}
/** Schaut nach +x, das Netz klappt am Gelenk hinten auf wie eine Handpuppe. auf Winkel, bauch Blähung, backe dicke Backen, ball Ort darin,
 *  rot verlegene Wangen, brauen besorgt (1), welle zitternder Mund */
function tor(c, s, { auf = 0, bauch = 0, backe = 0, rot = 0, ball, blick = [0, 0], pupille = 0.5, zu, brauen, welle = 0 }) {
  const t = s.t, offen = auf > 0.03, ab = auf * 0.36, hinten = GELENK_X + 14, vorn = PFOSTEN - 12 * bauch;
  const rundHinten = GELENK_X - 40 * bauch, rundVorn = PFOSTEN + 40 * backe + 14 * bauch;
  // d -1 obere, 1 untere Hälfte: hinterer Rahmen mit Streben, Netz mit Inhalt, Pfosten
  const haelfte = (d, ecken) => {
    const y = d < 0 ? LATTE : UNTEN, umriss = linie([rundHinten, GELENK_Y],
      [rundHinten, GELENK_Y + d * (34 + 15 * bauch), hinten - 50 * bauch, y - d * (26 - 22 * bauch), hinten, y],
      [0, y + d * 21 * bauch, vorn, y], [rundVorn + 6 * bauch, mix(GELENK_Y, y, 0.7), rundVorn, GELENK_Y]);
    bei(c, TIEF_X, TIEF_Y, 0, 1, () => { rohr(c, umriss, 15, TUCH); shape(c, umriss, DACH, null); });
    bei(c, 13, -21, 0, 1, () => shape(c, umriss, DACH, null));
    for (const x of ecken) rohr(c, linie([x, y], [x + TIEF_X, y + TIEF_Y]), 13, WEISS);
    shape(c, umriss, TUCH, null);
    inside(c, umriss, () => {
      if (ball) { shape(c, ell(...ball, 45), INK, null); drawBall(c, s.skin, ...ball, 40, t * 5); }
      bei(c, 0, GELENK_Y, 0, 1 + 0.35 * bauch, () => blit(c, layer("hungertor-netz" + s.col, -170, -125, 170, 125, k => {
        k.beginPath(); for (const f of [-1, 1]) for (let x = -272; x < 280; x += 34) linie([x - f * 105, -125], [x + f * 105, 125])(k);
        strich(k, 5, s.col);
      })));
    });
    rohr(c, umriss, 21, "#aab5d3"); bei(c, -1, -3, 0, 1, () => shape(c, umriss, null, WEISS, 14));
  };
  const kiefer = (w, fn) => bei(c, GELENK_X, GELENK_Y, w, 1, () => { c.translate(-GELENK_X, -GELENK_Y); fn(); });
  for (const x of [-70, 62]) bei(c, x, 0, 0, 1.1, () => schuh(c, s.col));
  const lippe = w => [GELENK_X + (PFOSTEN - GELENK_X) * Math.cos(w), GELENK_Y + (PFOSTEN - GELENK_X) * Math.sin(w)];
  if (offen) shape(c, poly([[GELENK_X, GELENK_Y], lippe(-auf), [PFOSTEN - 40, GELENK_Y], lippe(ab)]), SCHLUND, INK, 6);
  kiefer(ab, () => {
    if (offen) rohr(c, linie([-20, GELENK_Y + 14], [50, GELENK_Y - 40, 98, GELENK_Y - 14 + Math.sin(t * 34) * 9]), 26, ZUNGE);
    haelfte(1, [vorn]);
  });
  kiefer(-auf, () => {
    if (offen) shape(c, q => { for (const x of [60, 95]) q.rect(x - 15, GELENK_Y - 5, 30, 34); }, WEISS, INK, 5);
    haelfte(-1, [hinten, vorn]);
    for (const x of [-62, 100]) shape(c, ell(x + 14 * backe, GELENK_Y - 20, 26 + 12 * backe + 6 * rot, 17 + 12 * backe + 5 * rot), `rgba(255,70,110,${0.6 + 0.3 * rot})`, null);
    const g = 38 + 6 * bauch, y = LATTE + 10 - 8 * bauch;
    for (const [x, f] of [[-20, 1], [54, -1]]) {
      glubsch(c, x, y, g, blick, pupille, zu);
      if (brauen) shape(c, linie([x - 23, y - g - 5 + f * brauen * 9], [x + 21, y - g - 5 - f * brauen * 9]), null, INK, 10);
    }
  });
  if (offen || rot > 0.5) return;
  // Mund mit Grübchen, lächelt oder zittert zusammengepresst
  const y = GELENK_Y + 2, lache = 16 * (1 - welle);
  shape(c, q => {
    for (let k = 0; k <= 24; k++) q[k ? "lineTo" : "moveTo"](-34 + k * 4.5, y + lache * bogen(k / 24) + 6 * welle * Math.sin(k * 0.52 + t * 40));
    for (const [x, f] of [[-34, -1], [74, 1]]) { q.moveTo(x + f * 2, y - 11); q.quadraticCurveTo(x + f * 9, y, x + f * 2, y + 11); }
  }, null, INK, 9);
}
/** Großer Torwarthandschuh, kommt vorn um den Pfosten und legt sich vor den Mund (h 1) */
function arm(c, h, col, hub) {
  const x = mix(190, 12, h), y = mix(-190, GELENK_Y + 16 - hub, h);
  rohr(c, linie([PFOSTEN, y - 68], [PFOSTEN + 125, y - 50, PFOSTEN + 60, y + 16, x + 74, y + 8]), 29, col);
  bei(c, x, y, 0.12, 1.4, () => {
    shape(c, box(36, -25, 22, 50, 8), col, INK, 4);
    for (const [v, l, w] of [[-26, 34, -34], [28, 36, 33], [-8, 48, -12], [12, 47, 12]]) rohr(c, linie([10, v], [-l, w]), 17, WEISS);
    shape(c, box(-2, -36, 44, 72, 16), WEISS, INK, 4); shape(c, ell(21, 0, 13, 20), col, null);
  });
}
/** Angaben für tor, dazu Versatz x, Drehung w, Höhe sy und Hand h */
function haltung(t) {
  if (t < HAPS) return { auf: 0.32 * smooth((t - 0.04) / 0.1) * (1 - smooth((t - HAPS + 0.05) / 0.05)), blick: [0.7, 0.2] };
  if (t < SCHLUCK) { const k = Math.sin((t - HAPS) * 45); return { backe: 0.5 + 0.35 * k, zu: true, sy: 1 - 0.07 * k }; }
  if (t < RUELPS) {
    // Der Bauch schwillt in drei Schüben und bebt, der Ball hüpft darin; dann holt das Tor Schwung
    const k = t - SCHLUCK, q = smooth(k / 0.1), hol = smooth((t - RUELPS + 0.045) / 0.045);
    const bauch = 0.5 * back((k - 0.03) / 0.09) + 0.35 * back((k - 0.13) / 0.07) + 0.4 * back((k - 0.21) / 0.06), z = Math.sin(t * 62) * k / 0.3 * (1 - hol);
    return {
      bauch: bauch * (1 - 0.4 * hol), backe: 0.3 + 0.7 * bauch, ball: [mix(20, -55, q), mix(GELENK_Y + 46, -80, q) + 9 * z], welle: smooth(k / 0.08),
      blick: [0.35, 0.1 - 0.5 * hol], pupille: 0.5 - 0.24 * bauch, brauen: 0.4 + 0.7 * bauch,
      x: 6 * z - 16 * hol, w: -0.06 * hol, sy: 1 + 0.09 * bauch + 0.03 * z - 0.2 * hol,
    };
  }
  if (t < PLOPP) {
    const k = t - RUELPS, los = back(k / 0.09), bauch = 1 - eo(k / 0.38), fl = Math.sin(t * 52);
    return { welle: 1, auf: 0.42 * los + 0.035 * fl, bauch, blick: [0.5, 0.1], pupille: 0.25, brauen: 1, x: 26 - 20 * bauch + fl * 3, w: 0.05 * los };
  }
  // Rückstoß vom Ball, Kichern hinter der Hand, dann schreckt es vom eigenen Hickser hoch
  const k = t - PLOPP, stoss = Math.exp(-k * 16), hick = feder(t - HICKS, 14, 30), lacht = t > HAND + 0.04 && t < HICKS;
  return {
    auf: 0.3 * (1 - smooth((k - 0.01) / 0.06)), backe: 0.7 * stoss + 0.6 * Math.max(0, hick), rot: smooth((t - HAND) / 0.12), zu: lacht, brauen: lacht ? 0 : 1,
    blick: t < HICKS ? [0.7, -0.1] : [0.6, 0.3], pupille: t < HICKS ? 0.34 : 0.24, x: -22 * stoss, w: -0.09 * stoss - 0.05 * hick,
    sy: 1 + 0.13 * hick + (lacht ? 0.045 * Math.sin((t - HAND) * 62) : 0), h: back((t - HAND + 0.025) / 0.08),
  };
}
/** Quillt aus dem echten Tor und sackt zurück; die Augen gucken noch über die Latte und zwinkern */
function figur(c, s, hand) {
  const t = s.t, heim = smooth((t - HEIM) / 0.06), leer = clamp((t - HEIM - 0.05) / 0.09, 0, 1), hoch = GOAL_H / s.gr;
  if (leer > 0 && !hand) {
    const y = -hoch - 14 - 22 * back(leer / 0.5), zu = t > ZWINKER;
    inside(c, box(-260, -hoch - 160, 400, 152, 0), () => { for (const u of [-34, 34]) glubsch(c, -56 / s.gr + u, y, 35, [0.8, 0.1], 0.5, zu && u > 0); });
  }
  if (leer === 1) return;
  const { x = 0, w = 0, h = 0, sy: hoehe = 1, ...o } = haltung(t), da = back(t / 0.2) * (1 - heim);
  const sx = mix(GOAL_W / s.gr / 250, 1, da), sy = hoehe * mix(hoch / -LATTE, streck(s), da);
  const X = platz(s) + x + 38 * (o.bauch || 0) - 114 * (1 - sx);
  const zeig = () => bei(c, X, 0, w, sx, () => (hand ? arm(c, h * (1 - heim), s.col, fenster(s, 0).length ? 24 : 0) : tor(c, s, o)), sy);
  if (hand) { if (h > 0 && heim < 0.9) { zeig(); } return; }
  schatten(c, X, 150 * sx * (1 - leer), 13, 0.4);
  if (leer) inside(c, box(-400, -0.64 * hoch * (1 - leer), 800, 600, 0), zeig); else zeig();
}

/** Luftring aus dem Maul: g halbe Höhe, dick Strichstärke */
const ring = (c, x, y, g, dick) => rohr(c, ell(x, y, g * 0.5, g), dick, "#efffcf");
// Weite 0..1, Höhe, Größe
const BALLEN = [[0.44, 14, 44], [0.5, -44, 56], [0.55, 52, 52], [0.64, -14, 104], [0.77, 56, 70], [0.79, -70, 74], [0.88, 0, 78], [1, -52, 34], [1.02, 34, 44]];
/** Heiße Luft: Ringe aus dem Maul, die zur Wolke werden; sie rollt weiter und zerfällt vom Maul nach außen */
function ruelps(c, s, x0, y0) {
  const t = s.t - RUELPS, e = eo(t / 0.22);
  const alle = BALLEN.map(([u, h, g], i) => {
    const bleibt = 1 - smooth((t - 0.32 - u * 0.1) / 0.24), w = t * 14 + i * 1.9;
    return [x0 + WEIT * u * e + 10 * Math.cos(w), mix(y0, -185, e) + h * e + 10 * Math.sin(w), g * bleibt * back((t - u * 0.06) / 0.2)];
  });
  // Zwei Buckel je Ballen, damit Wölkchen bleiben
  const buckel = alle.flatMap(([x, y, g]) => (g > 4 ? [[x, y, g], [x - g * 0.9, y + g * 0.28, g * 0.62], [x + g * 0.88, y + g * 0.32, g * 0.55]] : []));
  const kreise = (dx, dy, mehr) => q => {
    for (const [x, y, g] of buckel) { const r = Math.max(1, g + Math.min(g * 0.4, mehr)); q.moveTo(x + dx + r, y + dy); q.arc(x + dx, y + dy, r, 0, TAU); }
  };
  shape(c, kreise(0, 0, 6), INK, null); shape(c, kreise(0, 0, 0), "#aedc78", null);
  inside(c, kreise(0, 0, 0), () => {
    shape(c, kreise(-5, -14, 0), "#d9f5ae", null); shape(c, kreise(-12, -34, -10), "#f1ffd8", null);
    alle.forEach(([x, y, g], i) => {
      if (BALLEN[i][2] < 50 || g < 12) return;
      c.beginPath();
      for (let k = 0; k <= 18; k++) { const w = (i % 2 ? 1 : -1) * (k * 0.45 + t * 6) + i, l = g * (0.08 + k / 33); c.lineTo(x + Math.cos(w) * l, y + 8 + Math.sin(w) * l * 0.85); }
      strich(c, Math.min(7, g * 0.14), "#8fc45c");
    });
  });
  for (let i = 0; i < 3; i++) {
    const k = (t * 3 + i / 3) % 1, n = t - k / 3;
    if (n >= 0 && n < 0.3) ring(c, x0 + 30 + 270 * k, mix(y0, -180, k), 22 + 46 * k, 15);
  }
}
/** Die Gräte reitet auf der Wolke und plumpst neben die Spieler */
function auswurf(c, s, x0, y0) {
  const t = s.t - RUELPS, e = eo(t / 0.25), f = clamp((t - 0.32) * 7, 0, 1) ** 2, x = mix(x0, s.ort, e), hoch = mix(y0, -170 + Math.sin(t * 16) * 8, e);
  if (f) schatten(c, x, 66 * f, 9);
  bei(c, x, mix(hoch, -34, f), (1 - f) * (3 * (1 - e) - 0.25), mix(1.9, 1.1, f) * e, () => blit(c, layer("hungertor-graete", -75, -35, 85, 40, graete, 1.9)));
}
/** Der Ball schießt hinterher: k Sekunden seit dem Plopp, im Wurfbogen bis zum ersten Aufprall, danach hüpft er weiter */
function nachzuegler(c, s, k) {
  const FLUG = 0.33, BODEN = -40, [x, y0] = maul(s), n = k / FLUG;
  const y = n < 1 ? mix(y0, BODEN, n) - 620 * n * (1 - n) : BODEN - Math.abs(Math.sin((k - FLUG) / 0.2 * Math.PI)) * 70;
  bei(c, x + 50 + k * 1900, y, 0, 1, () => { shape(c, ell(0, 0, 45), INK, null); drawBall(c, s.skin, 0, 0, 41, k * 13); });
}

export default {
  vorschau: [0, 1240],
  dur: ENDE, still: 0.98, hoch: 400, ball: true, react: { opp: behuetet, me: jubel },
  start(s, a) {
    // Setzen die Reaktionen je Bild: s.wer Köpfe [x, y, r] nach Spieler, s.hut zeichnet das Hütchen
    s.wer = []; staub(s, a, 0, 130, 10);
    s.ort = frei(s, [600, 520, 680, 440, 760, 360, 840, 920], 140);
  },
  back(c, s, a) {
    einmal(s, "boeorps", RUELPS, () => { a.shake(26); staub(s, a, platz(s), 130, 10); });
    einmal(s, "puff", HEIM + 0.03, () => staub(s, a, -40, 110, 16));
    // Im ersten Bild fehlt s.wer noch: ganze Figur, danach etwas größere Fenster als vorn
    const wo = fenster(s, 20), malen = () => feld(c, s, () => figur(c, s));
    if (!s.wer.length) malen();
    else if (wo.length) inside(c, q => wo.forEach(w => w(q)), malen);
    if (s.t > RUELPS) feld(c, s, () => { ruelps(c, s, ...maul(s)); auswurf(c, s, ...maul(s)); });
  },
  front(c, s) {
    const t = s.t, u = smooth(t / (HAPS - 0.03));
    c.save();
    for (const w of fenster(s, 0)) { c.beginPath(); c.rect(-3000, -3000, 9000, 9000); w(c); c.clip("evenodd"); }
    feld(c, s, () => figur(c, s)); c.restore();
    feld(c, s, () => figur(c, s, true));
    c.lineJoin = "round"; s.hut?.(c);
    feld(c, s, () => {
      // Der Hickser schickt noch einen Ring zwischen den Fingern hindurch
      const k = (t - HICKS) / 0.14, [x, y] = maul(s); if (k > 0 && k < 1) ring(c, x + 70 + 130 * eo(k), y - 20 * k, 20 + 24 * k, 12 * (1 - k * k));
      if (u < 1) drawBall(c, s.skin, platz(s) + mix(250, 60, u), y + 10 - bogen(u) * 60, 38, t * 9);
      else if (t >= PLOPP) nachzuegler(c, s, t - PLOPP);
    });
  },
};
