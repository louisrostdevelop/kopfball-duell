// Maulwurf: deckt sich mit dem Rasen zu und träumt vom Schaf, bis es ihm aus der Traumwolke auf den Bauch plumpst
import {
  COL, ENDE, G, INK, abstand, auge, back, bei, blit, bogen, clamp, drawBall, einmal, ell, feder, feld, form, frei, gefuellt, inside, layer, linie, mix, poly, rand, rohr,
  shape, smooth, star, strich, welt,
} from "../../zeichnen.js";

const L = 5, FELL = "#8472b4", FELLD = "#5f4f8c", ROSA = "#ff9fae", ERDE = "#9a6238", ERDED = "#5b321c", KANTE = "#b0764a", BLAU = "#3d8bff", BLAUD = "#1f5fd0";
// Zeiten
const GRIFF = 0.12;   // packt den Rasen
const LIEGT = 0.46;   // Kopf auf dem Ball, die Traumwolke geht auf
const PSST = 0.5;     // Schütze: Finger vor den Mund
const BRUCH = 0.72;   // das Schaf bricht durch die Wolke
const WACH = 0.82;    // es landet auf dem Bauch
const MAEH = 0.95;    // es blökt ihm ins Gesicht
const ZU = 1.24;      // Decke über den Kopf, das Schaf fliegt hoch
const WEG = 1.36;     // er versinkt
// Maße, x = 0 ist die Mitte
const HALB = 300;     // halbe Breite
const LOCH = -150;    // x des Hügels
const BODEN = 18;     // Unterkante der Decke

/** Schlüsselbilder [Zeit, Werte, "auf" = schwingt über] */
const lage = (l, t) => {
  let i = 1; while (i < l.length - 1 && l[i][0] < t) i++;
  const [ta, a] = l[i - 1], [tb, b, auf] = l[i], q = clamp((t - ta) / (tb - ta), 0, 1), k = auf ? back(q) : smooth(q);
  return a.map((v, n) => mix(v, b[n], k));
};
/** Kopf x, y, Drehung; Zipfel der Mütze x, y */
const SCHLAF = [-176, -132, -0.2, -64, -100], STARR = [-178, -156, -0.02, -40, -128], SAUER = [-168, -132, 0.02, -72, -96], DRUNTER = [-172, -92, -0.62, 54, -116];
const KOPF = [
  [0.02, [-150, 90, 0, -60, -120]], [0.09, [-150, -165, 0, -100, -34], "auf"], [0.22, [-216, -176, -0.16, -92, -10], "auf"], [0.39, [-226, -176, -0.6, -30, -138]],
  [LIEGT, [-176, -122, -0.2, -66, -112]], [LIEGT + 0.07, SCHLAF, "auf"], [WACH, SCHLAF],
  [WACH + 0.06, STARR, "auf"], [WACH + 0.25, STARR], [WACH + 0.32, SAUER, "auf"], [ZU, SAUER], [ZU + 0.08, DRUNTER, "auf"], [WEG + 0.03, DRUNTER],
  [WEG + 0.16, [-84, 92, 0, 14, -180], "auf"],
];
/** Die Augen nach dem Aufprall: Größe, Lidkante, Blick zum Schaf, Pupille */
const AUGEN = [
  [0, [14, -20, 0, 0.3]], [0.06, [34, -46, 6, 0.24], "auf"], [0.25, [34, -46, 6, 0.24]], [0.31, [29, -4, 7, 0.42], "auf"], [0.36, [29, 0, 10, 0.42]],
];
/** Decke: x von (Hand) bis (Fußende), neun Höhen */
const BETT = [-20, 210, -66, -112, -134, -130, -106, -90, -96, -80, -24], HAUBE = [-256, 190, -38, -165, -236, -230, -190, -112, -112, -124, -22];
const DECKE = [
  [GRIFF, [4, 290, -10, -10, -10, -10, -10, -10, -10, -10, -10]],
  [0.22, [-8, 286, -236, -270, -240, -186, -128, -78, -40, -16, -12], "auf"],
  [0.39, [-10, 268, -192, -240, -256, -242, -206, -156, -104, -56, -16]],
  [LIEGT, BETT], [ZU, BETT], [ZU + 0.08, HAUBE, "auf"], [WEG + 0.03, HAUBE],
  [WEG + 0.17, [-236, 84, 14, -36, -64, -76, -74, -62, -46, -24, 14], "auf"],
];

/** Mitte an ihren Platz im Feld (start) */
const buehne = (c, s, fn) => feld(c, s, () => bei(c, s.ort / s.gr, 0, 0, s.mass, fn));

/** Schlafanzug: gestreifter Schlauch */
const stoff = (c, w, zug) => { rohr(c, zug, w, "#f2f7ff"); c.save(); c.lineCap = "butt"; c.setLineDash([13, 17]); strich(c, w, BLAU); c.restore(); };
const pfote = (c, x, y, rot, sc) => bei(c, x, y, rot, sc, () => blit(c, layer("maulwurf-pfote", -46, -66, 48, 24, q => {
  for (const [a, b, w] of [[-26, -26, -0.4], [-9, -38, -0.1], [11, -38, 0.12], [28, -24, 0.45]])
    bei(q, a, b, w, 1, () => shape(q, form([-9, 8], [-6, -14, 0, -22], [6, -14, 9, 8]), "#fff", INK, 4));
  shape(q, form([-18, 14], [-46, 0, -38, -34, -22, -32], [-10, -46, 0, -36], [12, -46, 22, -30], [42, -28, 38, 4, 18, 14]), ROSA, INK, L);
})));
const fuss = (c, x, rot, sx) => bei(c, x, -4, rot, sx, () => blit(c, layer("maulwurf-fuss", -44, -112, 44, 8, q => {
  for (const [a, b, r] of [[-22, -80, 12], [-3, -88, 10], [14, -84, 9], [27, -72, 8]]) shape(q, ell(a, b, r, r * 1.25), ROSA, INK, L);
  shape(q, form([0, 0], [-26, 0, -20, -28, -24, -42], [-44, -84, -8, -86, 4, -82], [46, -80, 34, -48, 21, -34], [20, -20, 24, 0, 0, 0]), ROSA, INK, L);
  shape(q, ell(1, -61, 23, 13), "#ff7b91", null);
})), 1);
/** Auge mit Lid: lid Höhe der Lidkante, schief zur Nase hin gesenkt */
const lidauge = (c, x, r, [lid, blick, pup], schief) => {
  const rund = ell(x, -6, r), p = r * pup;
  shape(c, rund, "#fff", null); shape(c, ell(x + blick, -1, p), INK, null); shape(c, ell(x + blick + p * 0.3, -1 - p * 0.3, p * 0.35), "#fff", null);
  inside(c, rund, () => shape(c, poly([[x - 50, -70], [x + 50, -70], [x + 50, lid - 6 + schief], [x - 50, lid - 6 - schief]]), FELLD, INK, 6)); shape(c, rund, null, INK, L);
};
/** Gesicht: wach, zu, boese (die offenen Augen kommen je Bild dazu) */
const gesicht = (c, art) => blit(c, layer("maulwurf-" + art, -84, -110, 116, 82, q => {
  const kontur = form([-68, 4], [-70, -72, 40, -84, 62, -32], [78, -12, 90, -8], [106, 12, 88, 34], [66, 58, 34, 62], [-10, 78, -66, 58, -68, 4]);
  gefuellt(q, kontur, FELL, () => { shape(q, ell(-50, 52, 66, 34, 0.5), FELLD, null); shape(q, ell(56, 36, 54, 31, -0.2), "#d9cdf0", null); }, L);
  q.beginPath();
  linie(...(art === "zu" ? [[18, 36], [44, 62, 74, 38]] : art === "wach" ? [[26, 50], [48, 30, 72, 46]] : [[22, 58], [46, 24, 76, 50]]))(q);
  if (art === "zu") for (const [x, r] of [[-8, 24], [43, 18]]) linie([x - r, -8], [x, 16, x + r, -8])(q);
  strich(q, 7, INK);
  if (art === "wach") { lidauge(q, -8, 25, [-4, 5, 0.42], 5); lidauge(q, 43, 22, [-4, 5, 0.42], -5); }
  shape(q, ell(88, 10, 23, 20), "#ff6f8c", INK, L);
}, 1.5));
/** Schlafmütze: Zipfel hinter dem Gesicht, Haube davor */
const zipfel = (c, x, y) => {
  shape(c, form([-50, -48], [-66, -100, mix(-40, x, 0.6), y - 34, x, y], [mix(-30, x, 0.6), y + 26, -40, -50, 10, -60]), BLAUD, INK, L);
  shape(c, star(x, y + 6, 13, 27, 5, x * 0.012 - 1.57), COL.gold, INK, L);
};
const haube = c => blit(c, layer("maulwurf-muetze", -84, -122, 80, -16, q => {
  gefuellt(q, form([-62, -28], [-74, -122, 40, -128, 58, -48], [-4, -56, -62, -28]), BLAU, () => {
    for (const [x, y] of [[-32, -66], [4, -82], [34, -68]]) shape(q, star(x, y, 5, 11), "#fff3a8", null);
  }, L);
  rohr(q, linie([-64, -28], [0, -60, 60, -46]), 13, "#fff");
}, 1.5));

/** Erdloch, wo der Rasen fehlt, um x mit halber Breite b */
const grube = (c, x, b) => gefuellt(c, ell(x, 14, b, b * 0.1 + 4), ERDED, () => shape(c, ell(x, 29, b, b * 0.1 + 4), KANTE, null));
/** Maulwurfshügel vor ihm */
const huegel = c => shape(c, form([-124, 24], [-98, 0, -82, -46], [0, -14, 82, -46], [98, 0, 124, 24], [0, 36, -124, 24]), ERDE, INK, L + 5);
/** Bodenfarbe der Arena; k gleicht nach Augenmaß aus, dass moments.js das Feld abdunkelt */
const bodenfarbe = (c, k) => {
  const w = c.canvas.width, m = c.getTransform();
  const q = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d"); q.imageSmoothingQuality = "medium";
  q.drawImage(c.canvas, w * 0.3, G * m.d + m.f + 4, w * 0.4, 24 * m.d, 0, 0, 1, 1); q.globalAlpha = k;
  for (const art of ["lighter", "multiply"]) { q.globalCompositeOperation = art; q.drawImage(q.canvas, 0, 0); }
  return q.canvas;
};
/** Der Spielfeldboden als Decke: P Oberkante, tief Höhe der Vorderseite */
const decke = (c, boden, { P, tief }) => {
  const U = P.map(([x, y]) => [x + 8, Math.min(BODEN, y + tief)]), ort = (i, v) => [mix(P[i][0], U[i][0], v), mix(P[i][1], U[i][1], v)];
  const zug = l => l.slice(1).map((p, i) => (i < 7 ? [...p, (p[0] + l[i + 2][0]) / 2, (p[1] + l[i + 2][1]) / 2] : p));
  const oben = linie(P[0], ...zug(P)), R = [...U].reverse(), umriss = form(P[0], ...zug(P), R[0], ...zug(R));
  shape(c, umriss, KANTE, INK, 38); strich(c, 24, KANTE);
  inside(c, umriss, () => {
    c.drawImage(boden, -500, -500, 1000, 600);
    for (const i of [1, 3, 5, 7]) shape(c, poly([ort(i, -1), ort(i + 1, -1), ort(i + 1, 2), ort(i, 2)]), "rgba(255,255,150,.2)", null);
    shape(c, linie(ort(2, -1), ort(2, 2)), null, "#fff", 16);
    shape(c, oben, null, "rgba(255,255,235,.75)", 20);
  });
};
/** Bausch aus Kreisen [x, y, r] mit gemeinsamer Kontur */
const bausch = (c, kreise, col, lw = 10, kontur = INK) => { for (const k of kreise) shape(c, ell(...k), col, kontur, lw); for (const k of kreise) shape(c, ell(...k), col, null); };
/** Schaf, steht auf 0,0: wach, maeh, zu */
const schafBild = art => layer("maulwurf-schaf-" + art, -92, -136, 72, 10, q => {
  for (const x of [-24, -4, 18, 36]) rohr(q, linie([x, -24], [x, -4]), 9, "#5a4766");
  bausch(q, [[-24, -44, 25], [6, -34, 26], [36, -46, 25], [-14, -74, 24], [18, -76, 25], [40, -64, 18]], "#fff");
  for (const [x, w] of [[-76, -0.5], [-14, 0.5]]) shape(q, ell(x, -84, 15, 8, w), "#5a4766", INK, L);
  shape(q, ell(-46, -66, 27, 34), "#7a6388", INK, L); bausch(q, [[-60, -100, 12], [-44, -106, 14], [-28, -98, 11]], "#fff", 8);
  for (const x of [-59, -33]) if (art === "zu") shape(q, linie([x - 9, -74], [x, -62, x + 9, -74]), null, INK, L); else auge(q, x, -74, 13, -0.35);
  if (art === "maeh") gefuellt(q, ell(-49, -46, 14, 12), "#7d2036", () => shape(q, ell(-49, -37, 11, 7), ROSA, null), 4);
  else shape(q, linie([-56, -48], [-48, -43, -40, -48]), null, INK, 4);
}, 1.5);
/** Traumwolke mit Nachthimmel */
const TRAUM = [78, -242];
const traumwolke = c => blit(c, layer("maulwurf-traum", -130, -90, 130, 84, q => {
  const kreise = [[-62, 6, 42], [-28, -26, 44], [26, -28, 46], [66, 2, 42], [24, 26, 42], [-26, 26, 42]];
  bausch(q, kreise, "#fff", 24); bausch(q, kreise, "#33448f", 12, "#fff");
  shape(q, form([44, -52], [74, -44, 62, -16], [48, -28, 44, -52]), "#ffe27a", null);
}));
/** Der Traum: Bläschen von der Stirn zur Wolke; beim Durchbruch verpufft sie */
const traum = (c, t) => {
  const auf = back((t - LIEGT) / 0.12), puff = clamp((t - BRUCH) / 0.12, 0, 1); if (t < LIEGT || puff === 1) return;
  c.save(); c.globalAlpha *= 1 - puff; for (const [x, y, r] of [[-78, -212, 8], [-56, -234, 12]]) shape(c, ell(x, y, r * auf), "#fff", INK, L);
  bei(c, ...TRAUM, 0, auf + puff * 0.35, () => traumwolke(c)); c.restore();
};
/** Schaf: hüpft im Traum, fällt heraus, schläft auf dem Hügel ein */
const schaf = (c, { t, wach, P }) => {
  const fall = clamp((t - BRUCH) / (WACH - BRUCH), 0, 1), flug = clamp((t - ZU) / 0.22, 0, 1), auf = back((t - LIEGT - 0.03) / 0.12); if (auf < 0.02) return;
  const maeh = t > MAEH && t < MAEH + 0.17, stoss = feder(wach, 12, 30) * 0.3 + (maeh ? Math.sin(t * 90) * 0.03 : 0), m = mix(0.78, 1.3, fall) * auf;
  const x = mix(TRAUM[0] + 8, P[5][0] + 30 + flug * 56, fall), y = mix(TRAUM[1] + 46 - bogen((t - 0.58) / 0.13) * 22, P[5][1] + 8, fall * fall) - bogen(flug) * 120;
  bei(c, x, y, smooth(flug) * Math.PI * 2 - bogen(fall) * 0.25, m * (1 + stoss), () => blit(c, schafBild(maeh ? "maeh" : flug === 1 ? "zu" : "wach")), m * (1 - stoss));
};

/** Der Schütze macht „psst“; ruht mit dem Bild */
const psst = (p, r, _, e, { t, deck }) => (t < PSST ? null : {
  mood: "happy",
  front: c => bei(c, p.x + p.dir * r * 0.3, p.y + r * (1.48 - 0.5 * back((t - PSST) * 5)), p.dir * 0.08, r / 46 * Math.min(1, (t - PSST) * 6), () => {
    c.globalAlpha *= deck;
    c.lineJoin = c.lineCap = "round"; rohr(c, linie([0, 0], [0, -31]), 11, "#fff"); shape(c, ell(0, 6, 17, 14), "#fff", INK, 4);
  }),
});

/** Alle Maße eines Augenblicks: Kopf k*, Oberkante der Decke P, Pfoten oben und unten; li mischt Sitzen/Liegen, un Liegen/Zugedeckt */
const haltung = t => {
  const wach = t - WACH, atem = wach < 0 ? Math.sin((t - LIEGT) * 13) * smooth((t - LIEGT) / 0.12) : 0;
  const druck = bogen((t - LIEGT) / 0.12) * 24 + (wach > 0 ? 12 + feder(wach, 10, 30) * 34 : 0) * (1 - smooth((t - ZU) / 0.06));
  const liegt = smooth((t - LIEGT + 0.12) / 0.12), unter = smooth((t - ZU) / 0.08), weg = smooth((t - WEG) / 0.12);
  const [kx, ky, krot, zx, zy] = lage(KOPF, t), [von, bis, ...hoch] = lage(DECKE, t);
  const li = (a, b) => mix(a, b, liegt), un = (a, b) => mix(a, b, unter);
  const P = hoch.map((h, i) => [mix(von, bis, i / 8), h - (atem * 9 - druck) * bogen(i / 8)]), hy = P[0][1], tief = li(48, 270), ho = Math.min(BODEN, hy + tief) - hy;
  return {
    li, un, t, wach, atem, liegt, unter, weg, kx, ky: ky + atem * 4, krot, zx, zy, P, tief, hx: von, hy, ho, bis,
    oben: [li(von - 4, P[2][0] - un(24, 4)), li(hy + ho * 0.2, P[2][1] + un(14, 24))],
    unten: [li(von - 8, von + un(34, 24)), li(hy + ho * 0.78, hy + un(ho * 0.56, -34))],
  };
};
/** Ball: fliegt heraus, wird Kissen, ploppt davon */
const ball = (c, s, t) => {
  const flug = clamp((t - 0.02) / 0.2, 0, 1), plopp = clamp((t - WEG - 0.04) / 0.2, 0, 1);
  drawBall(c, s.skin, mix(LOCH, -232, flug) - plopp * 34, -46 - bogen(flug) * 90 - bogen(plopp) * 170, 62, flug * -5 - plopp * 4);
};
/** Füße: zappeln, schnellen beim Aufprall hoch, zucken am Ende unter die Decke */
const fuesse = (c, { t, wach, bis }) => {
  const f = back((t - LIEGT + 0.03) / 0.12), rein = smooth((t - WEG + 0.02) / 0.06), wk = Math.sin(t * 21) * 0.1 + feder(wach, 9, 26) * 0.35; if (f < 0.02 || rein === 1) return;
  const x = mix(90, Math.min(210, bis + 20), f) - rein * 110;
  bei(c, x, 0, 0, 1, () => { stoff(c, 56, linie([-60, -34], [6, -30])); fuss(c, 36, 0.2 + wk, 1); fuss(c, 0, -0.1 - wk, -1); }, 1 - rein * 0.6);
};
const rumpf = (c, { li, kx, ky }) => {
  inside(c, q => q.rect(-500, -600, 1000, li(570, 626)), () =>
    stoff(c, li(104, 122), linie([li(LOCH, 70), li(60, -52)], [li(LOCH, -10), li(-60, -58), kx + li(-8, 74), li(ky + 30, -54)])));
};
const kopf = (c, { t, wach, atem, liegt, kx, ky, krot, zx, zy }) => inside(c, q => q.rect(-500, -700, 1000, liegt ? 712 : 670), () => bei(c, kx, ky, krot, 1.4, () => {
  const w = t < 0.25 ? Math.sin((t - 0.05) * 17) * -16 : atem * 8;
  zipfel(c, zx + w * 0.4, zy + w); gesicht(c, t < LIEGT - 0.03 ? "wach" : wach < 0 ? "zu" : "boese");
  if (wach >= 0) { const [r, ...rest] = lage(AUGEN, wach); lidauge(c, -16, r, rest, 8); lidauge(c, 44, r * 0.88, rest, -8); }
  haube(c);
}));
/** Saum, Arm, Pfoten */
const saum = (c, { li, un, unter, weg, kx, ky, P, hx, hy, ho, oben, unten }) => {
  const sx = un(hx, P[2][0]), sy = un(hy, P[2][1]), ey = un(hy + ho, hy + 10); rohr(c, linie([sx, sy], [mix(sx, hx, 0.4) - 14, mix(sy, ey, 0.4), hx, ey]), 22, KANTE);
  if (unter < 0.1) stoff(c, li(38, 48), linie([kx + li(18, 80), ky + li(84, 70)], [li(kx + 90, -60), li(ky + 104, 2), unten[0] - li(0, 20), unten[1] + 6]));
  pfote(c, ...oben, li(0.6, un(1.95, 2.4)), 1 - weg); pfote(c, ...unten, li(0.8, un(1.2, 2.2)), 1.08 - weg);
};
const szene = (c, s) => buehne(c, s, () => {
  const z = haltung(s.t), { t, liegt, unter, weg } = z, auf = back((t - 0.01) / 0.1);
  ball(c, s, t); fuesse(c, z); if (unter < 0.3) rumpf(c, z);
  if (liegt < 0.95) bei(c, LOCH, 0, 0, auf, () => huegel(c), auf * (1 - liegt));
  kopf(c, z);
  if (t > GRIFF) { decke(c, s.boden, z); if (weg < 0.9) saum(c, z); }
  traum(c, t); schaf(c, z);
});

export default {
  vorschau: [350, 1400],
  dur: ENDE, still: 1.02, hoch: 345, ball: true, react: { opp: (_p, _r, _k, _e, s) => (s.t < 0.86 ? null : { mood: "happy" }), me: psst },
  /** ort: Mitte ab der Torlinie, mass: größte Stufe, die neben oder zwischen die Spieler passt */
  start(s) {
    for (const mass of [1, 0.94, 0.875, 0.8, 0.7]) {
      const halb = HALB * mass * s.ende, orte = Array.from({ length: 60 }, (_, i) => 580 + (i % 2 ? -10 : 10) * i).filter(x => x > 40 + halb && x < 1350 - halb);
      s.mass = mass; s.ort = frei(s, orte.map(x => x / s.ende), halb) * s.ende;
      if (s.pos.every(p => Math.abs(abstand(s, p) - s.ort) >= halb + 40)) break;
    }
  },
  back(c, s, a) {
    const { t } = s; s.boden ||= bodenfarbe(c, a.calm ? 0 : 0.6); if (t < GRIFF) return;   // nur der erste Aufruf misst
    const breit = smooth((t - 0.26) / 0.14), weg = smooth((t - WEG) / 0.16);
    buehne(c, s, () => grube(c, mix(mix(152, 5, breit), -75, weg), mix(mix(148, 295, breit), 145, weg)));
  },
  front(c, s, a) {
    if (s.t < 0.02) return;
    szene(c, s);
    einmal(s, "raus", 0.02, () => {
      const p = welt(s, s.ort / s.gr + LOCH * s.mass, -12); a.shake(8);
      for (let i = a.n(16); i--;) a.P({
        type: "rock", x: p.x + rand(-40, 40), y: p.y, vx: rand(-420, 420), vy: rand(-820, -330), life: rand(0.4, 0.8), size: rand(7, 16), col: ERDE, g: 1900,
      });
    });
    einmal(s, "bauch", WACH, () => a.shake(14));
  },
};
