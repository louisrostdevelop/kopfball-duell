// Kaugummi-Krake: frisst den Ball, kaut ihn durch und bläst ihn in einer riesigen Kaugummiblase wieder heraus. PLOPP: Krake und Gegner
// tragen Kaugummi-Hauben, der Ball landet auf ihrem Kopf. Zwinkernd taucht sie ab und zieht ihn mit ins Loch. Orte relativ zu s.X (Mitte)
import { back, bei, blit, box, clamp, drawBall, einmal, ell, ENDE, eo, feld, frei, INK, inside, layer, mix, poly, rand, rng, rohr, shade, shape, smooth, star, staub, TAU, welt } from "../../zeichnen.js";

// ---------- Zeitplan ----------
const WURF = 0.27, MAUL = 0.35, HAPS = 0.4;           // Ball fliegt, steckt im Maul, Maul zu
const PUST = 0.55, VOLL = 0.81, PLOPP = 0.95;         // Blase wächst, ist voll, platzt
const RISS = 0.05, LANDET = 0.16;                     // nach dem Knall: Fetzen lösen sich, Ball ist auf dem Kopf
const GRINS = 1.12, STILL = 1.25;
const WEG = 1.3, SINKT = 1.4, ZUG = 1.47, ZU = 1.53;  // duckt sich (der Fangarm greift zu), taucht ab, zieht den Ball nach, Rasen schließt sich
const REST = 1.42;                                    // die kleine Blase des Gegners platzt

const LILA = { haut: "#8a3ff0", dunkel: "#5f1fbd", tief: "#45138f", hell: "#bb8cff", lippe: "#e85bc0" };
const ROT = { haut: "#cf37bd", dunkel: "#96208f", tief: "#6d1570", hell: "#ff9cf0", lippe: "#ff6fae" };   // so läuft der Kopf vor Anstrengung an
const BAUCH = "#ffd9a0", NAPF = "#ff9a4d", GRAS = "#3fc763", GUM = "#ff9ad6", GUM_DUNKEL = "#ee5fb2", GUM_HELL = "#ffe3f4", RACHEN = "#5c0f38";
const BLASE = { x: 326, y: -192, r: 126 };            // volle Blase im Feld
const ARM_LINKS = -214, ARM_RECHTS = 226, SCHWER = 5200;

/** 0..1 zwischen den Zeiten a und b */
const teil = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Steigt ab a und fällt ab b wieder, je Flanke d lang */
const puls = (t, a, b, d) => smooth((t - a) / d) * (1 - smooth((t - b) / d));
/** [x, y] im Winkel w und Abstand r vom Punkt x0,y0 */
const pol = (w, r, x0 = 0, y0 = 0, ry = r) => [x0 + Math.cos(w) * r, y0 + Math.sin(w) * ry];
/** Pfad aus Stücken: Anfang [x, y], dann [x, y] gerade, vier Zahlen Bogen, sechs Zahlen Kurve */
const zug = (...p) => c => p.forEach((q, i) => c[i ? { 2: "lineTo", 4: "quadraticCurveTo", 6: "bezierCurveTo" }[q.length] : "moveTo"](...q));
const form = (...p) => c => { zug(...p)(c); c.closePath(); };
/** Linien ohne Kontur, jede [Pfad, Breite, Farbe] */
const linien = (c, ...l) => { for (const [pfad, w, col] of l) shape(c, pfad, null, col, w); };

// ---------- Bänder: Fangarme und Kaugummifaden ----------
/** Zieht den Pfad weich an den Punkten entlang (Kurven von Mitte zu Mitte) */
const glatt = (c, p) => p.forEach(([x, y], i) => { const z = p[i + 1]; if (z) c.quadraticCurveTo(x, y, (x + z[0]) / 2, (y + z[1]) / 2); else c.lineTo(x, y); });
/** Mittellinie [[x, y], …] mit Richtung w und halber Breite breite(u) je Punkt */
const band = (linie, breite) => linie.map(([x, y], i) => {
  const n = linie.length - 1, [x0, y0] = linie[Math.max(0, i - 1)], [x1, y1] = linie[Math.min(n, i + 1)];
  return { x, y, w: Math.atan2(y1 - y0, x1 - x0), b: breite(i / n) };
});
/** Punkte im Abstand von o halben Breiten neben dem Band (1 = rechter Rand in Laufrichtung) */
const neben = (q, o) => q.map(({ x, y, w, b }) => [x - Math.sin(w) * b * o, y + Math.cos(w) * b * o]);
/** Umriss eines Bands mit runden Enden */
const umriss = q => c => {
  const a = q[0], e = q.at(-1), l = neben(q, -1);
  c.moveTo(...l[0]); glatt(c, l); c.arc(e.x, e.y, e.b, e.w - Math.PI / 2, e.w + Math.PI / 2);
  glatt(c, neben(q, 1).reverse()); c.arc(a.x, a.y, a.b, a.w + Math.PI / 2, a.w - Math.PI / 2); c.closePath();
};
const kubisch = (u, a, b, c, d) => { const v = 1 - u; return v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * c + u ** 3 * d; };

/** Fangarm entlang seiner Mittellinie; seite: Saugnäpfe rechts (1) oder links (-1) der Laufrichtung. Liefert den Ort der Spitze */
function fangarm(c, linie, dick, seite) {
  const q = band(linie, u => dick / 2 * (1 - 0.74 * u ** 1.25)), n = q.length - 1, kante = neben(q, seite).reverse(), bauch = neben(q, seite * 0.66), napf = [];
  shape(c, umriss(q), null, INK, 11); c.fillStyle = LILA.haut; c.fill();
  for (const [o, col] of [[0.05, LILA.dunkel], [0.26, BAUCH]]) shape(c, u => { const l = neben(q, seite * o); u.moveTo(...l[0]); glatt(u, l); u.lineTo(...kante[0]); glatt(u, kante); }, col, null);
  const glanz = neben(q, -seite * 0.5).slice(2, Math.round(n * 0.55)); linien(c, [u => { u.moveTo(...glanz[0]); glatt(u, glanz); }, dick * 0.13, LILA.hell]);
  // Saugnäpfe in festem Abstand; erst alle dunkel, dann alle hell: billiger als je eine Kontur
  for (let i = 0, weg = 0, d = dick * 0.4; i < n - 1; i++) {
    const [x0, y0] = bauch[i], [x1, y1] = bauch[i + 1], l = Math.hypot(x1 - x0, y1 - y0);
    for (; d < weg + l; d += napf.at(-1)[2] * 2.9) { const k = (d - weg) / l; napf.push([mix(x0, x1, k), mix(y0, y1, k), Math.max(2.6, q[i].b * 0.4)]); }
    weg += l;
  }
  for (const [mehr, col] of [[1.5, INK], [-1.5, NAPF]]) shape(c, u => { for (const [x, y, r] of napf) { u.moveTo(x + r + mehr, y); u.arc(x, y, r + mehr, 0, TAU); } }, col, null);
  return q[n];
}
/** Fangarm ab x,y: rot Richtung (0 = nach oben), bieg Biegung im Ganzen, roll Einrollen der Spitze */
function arm(c, x, y, { dick = 56, l, rot = 0, bieg = 0, roll }) {
  const n = l < 180 ? 15 : 19, linie = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = rot + bieg * u + roll * u ** 3;
    linie.push([x, y]); x += Math.sin(a) * l / n; y -= Math.cos(a) * l / n;
  }
  return fangarm(c, linie, dick, Math.sign(roll));
}
// Vorgezeichnete Fangarme: Ausschnitt der Ebene, Haltung; im Schreck rollen sich die seitlichen auf
const ARME = {
  aussen: [[-75, -250, 150, 34], { l: 255, rot: -0.06, bieg: -0.3, roll: 4.6 }], locke: [[-36, -130, 130, 34], { dick: 50, l: 150, rot: 0.95, bieg: 0.5, roll: -3.8 }],
  seite: [[-32, -190, 210, 50], { dick: 52, l: 185, rot: 1.15, bieg: 0.35, roll: -4.2 }], schreck: [[-32, -190, 210, 50], { dick: 52, l: 185, rot: 1.15, bieg: 0.35, roll: -2 }],
};
/** Fangarm, der sich wiegt und streckt; f Spiegelung, k Größe, ph Phase */
const ruhearm = (c, name, x, y, f, k, ph) => bei(c, x, y, Math.sin(ph) * 0.07, f * k * (1 + Math.cos(ph) * 0.04), () => {
  const [ausschnitt, haltung] = ARME[name]; blit(c, layer("krake-arm-" + name, ...ausschnitt, q => { arm(q, 0, 0, haltung); }));
}, k * (1 - Math.cos(ph) * 0.03));
/** Der letzte Fangarm: wächst aus dem Loch und legt sich um den Ball bei x,y; k 0..1 ausgefahren, tief: so weit ist er schon hinabgezogen */
function greifarm(c, x, y, k, tief) {
  const n = 26, rund = 12, w0 = Math.PI + 0.5, [ax, ay] = pol(w0, 40, x, y), linie = [];
  for (let i = 0; i <= n * k; i++) {
    const u = i / (n - rund);
    linie.push(u > 1 ? pol(w0 + (u - 1) * 4.1, 40, x, y) : [kubisch(u, -122, -240, ax - 55, ax), kubisch(u, 40 + tief, Math.min(y, -40), ay + 78, ay)]);
  }
  if (linie.length > 3) fangarm(c, linie, 54, 1);
}

// ---------- Rasenloch ----------
/** Aufgebrochener Rasen um x, b halbe Breite, k 0..1 offen; vorn: Erdschollen und Büschel, die vor der Krake liegen */
function loch(c, x, b, k, vorn) {
  if (k < 0.05) return;
  bei(c, x, 0, 0, k, () => blit(c, layer(`krake-loch${b}${vorn}`, -b - 45, -60, b + 45, 45, q => {
    const kranz = (n, fn) => form(...Array.from({ length: n }, (_, i) => fn(i))), r = rng(b + 5), n = Math.round(b / 15);
    if (!vorn) {
      shape(q, kranz(15, i => { const z = i % 2 ? 1.24 : 1.02; return pol((1 + i / 14) * Math.PI, (b + 8) * z, 0, 4, 22 * z); }), GRAS, INK, 5);
      shape(q, ell(0, 4, b, 16), "#3a2230", INK, 5); return;
    }
    // zwei Reihen, in der Mitte hoch aufgeworfen, nach außen flach auslaufend
    for (const reihe of [0, 1]) for (let i = 0; i <= n; i++) {
      const u = clamp((i + reihe / 2 + r(-0.3, 0.3)) / n * 2 - 1, -1.04, 1.04), hoch = Math.sqrt(Math.max(0, 1 - u * u)), g = mix(7, 17, hoch) * r(0.75, 1.35);
      const sx = u * (b + 6 + reihe * 10), sy = hoch * 10 + reihe * 13 - 3;
      shape(q, kranz(6, j => pol(j / 6 * TAU + r(0, 0.5), g * 1.15, sx, sy, g * 0.8)), reihe ? (i % 3 === 1 ? "#a87148" : "#8a5a3c") : "#6d432c", INK, 4);
      if (r() > 0.42) continue;
      const h = mix(0.6, 1.25, hoch) * r(0.75, 1.2), halme = [[-17, 6], [-15, -20], [-6, -9], [-1, -31], [6, -11], [15, -23], [17, 6]];
      shape(q, poly(halme.map(([x0, y0]) => [sx + 9 + (x0 - y0 * u * 0.26) * h, sy + y0 * h])), GRAS, INK, 3.5);
    }
  })), smooth(k * 1.4));
}
/** Alles unter der Rasenlinie wegschneiden: was darüber ist, kommt aus dem Boden */
const ausBoden = (c, fn) => inside(c, q => q.rect(-1500, -1500, 4000, 1508), fn);
/** Kurze Strahlen um 0,0, die nach außen fliegen und dünner werden; von, bis: Winkel */
function platzstriche(c, k, r, col, von = 0, bis = TAU, n = 8) {
  const a = r * (0.6 + 0.8 * k);
  rohr(c, u => { for (let i = 0; i < n; i++) { const w = mix(von, bis, i / n); zug(pol(w, a), pol(w, a + r / 2))(u); } }, r * 0.36 * (1 - k), col);
}

// ---------- Kopf ----------
const kopfForm = form([-178, 60], [-168, -24, -116, -40, -109, -98], [-106, -130, -131, -160, -131, -214], [-131, -300, -72, -338, 0, -338],
  [72, -338, 131, -300, 131, -214], [131, -160, 106, -130, 109, -98], [116, -40, 168, -24, 178, 60]);
/** Kopf ohne Gesicht mit Stirnband in der Farbe des Torschützen, unten laufen die Arme aus; Fuß bei 0,0 */
const kopf = (c, col, ton) => blit(c, layer("krake-kopf" + col + ton.haut, -190, -346, 190, 20, q => {
  const stirnband = (y, h) => form([-150, y], [0, y + 52, 150, y], [150, y + h], [0, y + 52 + h, -150, y + h]);
  shape(q, kopfForm, ton.haut, null);
  inside(q, kopfForm, () => {
    shape(q, form([60, -345], [128, -260, 104, -150, 40, -104], [-40, -70, -190, -84], [-190, 70], [190, 70], [190, -345]), ton.dunkel, null);
    for (const [x, y, r] of [[34, -318, 15], [64, -302, 9], [-96, -138, 12], [-80, -116, 7]]) shape(q, ell(x, y, r, r * 0.75), ton.dunkel, null);
    // Falten zwischen den Armansätzen
    for (const f of [-1, 1]) for (const [oben, bogen, innen] of [[[42, -64], [46, -4, 74, 70], [20, 70]], [[88, -70], [98, -28, 150, 70], [92, 70]]]) {
      const kante = [oben, bogen].map(p => p.map((v, i) => (i % 2 ? v : v * f)));
      shape(q, form(...kante, [f * innen[0], 70]), ton.tief, null); linien(q, [zug(...kante), 5, INK]);
    }
    linien(q, [zug([-104, -72], [-112, -42, -132, -20]), 9, ton.haut], [zug([-62, -70], [-64, -48, -72, -24]), 9, ton.haut],
      [u => u.ellipse(0, -214, 108, 104, 0, Math.PI * 1.22, Math.PI * 1.42), 15, ton.hell]);
    shape(q, stirnband(-308, 34), col, INK, 5); shape(q, stirnband(-285, 9), shade(col, -0.3), null); shape(q, stirnband(-303, 5), "#fff", null);
  });
  shape(q, kopfForm, null, INK, 7);
}));
/** Enden des Stirnbands, sie flattern hinter dem Kopf */
function zipfel(c, col, w) {
  for (const [y, ph, tief, farbe] of [[-280, 0, 0, col], [-268, 1.4, 38, shade(col, -0.3)]]) {
    const z = y + Math.sin(w * 14 + ph) * 12;
    shape(c, form([-112, y - 12], [-150, z - 26, -186, z - 14 + tief], [-176, z + 13 + tief], [-146, z + 4, -112, y + 12]), farbe, INK, 5);
  }
}
/** Schnute beim Pusten: wächst als runde Wange aus dem Umriss des Kopfs und endet in einem Lippenring */
const schnute = (c, ton) => blit(c, layer("krake-schnute" + ton.haut, 60, -250, 206, -76, q => {
  const kante = [[131, -230], [132, -210, 150, -207, 176, -210], [178, -154], [152, -152, 122, -132, 113, -88]], wange = form(...kante, [98, -100], [98, -225]);
  shape(q, wange, ton.dunkel, null);
  inside(q, wange, () => { shape(q, ell(142, -186, 46, 17, -0.1), ton.haut, null); shape(q, ell(150, -193, 15, 5, -0.05), ton.hell, null); });
  linien(q, [zug(...kante), 7, INK], [u => u.arc(116, -146, 27, Math.PI * 0.72, Math.PI * 1.22), 6, INK]);
  shape(q, ell(180, -182, 15, 33, 0.04), ton.lippe, INK, 6); shape(q, ell(184, -182, 6, 16, 0.04), RACHEN, INK, 4); shape(q, ell(173, -197, 3.5, 8, 0.2), "#ffd0ee", null);
}));
/** Großes Auge: bx, by Blick (-1..1), lid 0 offen bis 1 zu, pup Größe der Pupille */
function glupschauge(c, [x, y, r], bx, by, lid = 0, pup = 1) {
  const e = ell(x, y, r, r * 1.1), px = x + bx * r * 0.42, py = y + by * r * 0.45, g = r * pup;
  shape(c, e, "#fff", null);
  for (const [dx, dy, rx, ry, col] of [[0, 0, 0.54, 0.6, INK], [-0.18, -0.24, 0.19, 0.19, "#fff"], [0.2, 0.22, 0.09, 0.09, "#fff"]]) shape(c, ell(px + dx * g, py + dy * g, rx * g, ry * g), col, null);
  if (lid > 0) inside(c, e, () => shape(c, box(x - r - 6, y - r * 1.15 - 6, r * 2 + 12, r * 2.3 * lid + 6, 0), LILA.dunkel, INK, 5));
  shape(c, e, null, INK, 5);
}
/** Offener Mund, die Zunge um x,y mit halber Breite b */
const mund = (c, path, x, y, b) => { shape(c, path, RACHEN, null); inside(c, path, () => shape(c, ell(x, y, b, b * 0.7), "#ff7a94", INK, 4)); shape(c, path, null, INK, 6); };
/** Der Ball in der Backe beult den Umriss des Kopfs aus, sein Muster drückt sich durch; u von -1 (Torseite) bis 1 (Feldseite) */
function beule(c, u) {
  const f = Math.sign(u), g = 58 * smooth((Math.abs(u) - 0.3) / 0.5), x = Math.abs(u) * 116; if (g < 1) return;
  const ecken = l => poly(l.map(([i, r]) => [x + Math.sin(i / 5 * TAU + u) * 50 * r, -143 - Math.cos(i / 5 * TAU + u) * 50 * r]));
  const kante = [[131, -210], [131 + g * 0.5, -212, 118 + g, -186, 118 + g, -146], [118 + g, -104, 112 + g * 0.6, -84, 108, -84]], backe = form(...kante, [84, -84], [84, -210]);
  bei(c, 0, 0, 0, f, () => {
    shape(c, backe, LILA.dunkel, null); inside(c, backe, () => shape(c, ell(x - 6, -156, 56, 50), LILA.haut, null));
    shape(c, ecken([0, 1, 2, 3, 4].map(i => [i, 0.36])), LILA.tief, LILA.tief, 4);
    for (let i = 0; i < 5; i++) {
      shape(c, ecken([[i, 0.36], [i, 0.72]]), null, LILA.tief, 5);
      shape(c, ecken([[i - 0.27, 0.98], [i - 0.2, 0.78], [i, 0.68], [i + 0.2, 0.78], [i + 0.27, 0.98]]), LILA.tief, LILA.tief, 4);
    }
    shape(c, ell(x + f * 16 - 4, -186, 17, 7, 0.35 * f), "#e3ccff", null); linien(c, [zug(...kante), 7, INK]);
  }, 1);
}

// ---------- Kaugummi ----------
/** Haube um 0,0: b halbe Breite, h Höhe darüber, tropf Längen der Nasen von rechts nach links */
function haube(c, b, h, tropf) {
  const w = 2 * b / tropf.length, nasen = tropf.flatMap((l, i) => { const x = b - i * w; return [[x, l, x - w * 0.7, l, x - w * 0.68, 4], [x - w * 0.85, -6, x - w, 0]]; });
  shape(c, form([-b, 0], [-b * 0.98, -h * 1.3, b * 0.98, -h * 1.3, b, 0], ...nasen), GUM, INK, 5);
  linien(c, [zug([-b * 0.7, -h * 0.3], [-b * 0.5, -h * 0.75, -b * 0.1, -h * 0.8]), Math.max(4, b * 0.08), GUM_HELL]);
}
/** Blase mit Radius r um 0,0; deck Dichte der Haut, innen zeichnet, was darin schwebt */
function blase(c, r, deck, innen) {
  const alpha = c.globalAlpha; c.globalAlpha = alpha * deck; shape(c, ell(0, 0, r), GUM, null); c.globalAlpha = alpha;
  innen?.();
  bei(c, 0, 0, 0, r / 140, () => blit(c, layer("krake-blase", -142, -142, 142, 142, q => {
    const bogen = (r1, a, b) => u => u.arc(0, 0, r1, a, b);
    q.globalAlpha = 0.8; inside(q, ell(0, 0, 140), () => { q.fillStyle = GUM_DUNKEL; q.beginPath(); q.rect(-150, -150, 300, 300); q.ellipse(-14, -18, 136, 132, 0, 0, TAU); q.fill("evenodd"); });
    q.globalAlpha = 1; linien(q, [bogen(112, 3.35, 4.3), 17, "#fff"], [bogen(112, 4.52, 4.6), 17, "#fff"], [bogen(118, 0.3, 1.1), 8, GUM_HELL]);
  })));
  shape(c, ell(0, 0, r), null, INK, 6);
}
/** Vorgezeichneter Kaugummi-Klumpen: dunkle Unterkante um schatten versetzt, Glanzlichter wie bei ell */
const klumpen = (name, [x0, y0, x1, y1], umfang, schatten, glanz) => c => blit(c, layer("krake-" + name, x0, y0, x1, y1, q => {
  shape(q, umfang, GUM_DUNKEL, null); inside(q, umfang, () => { q.translate(...schatten); shape(q, umfang, GUM, null); }); shape(q, umfang, null, INK, 6);
  for (const g of glanz) shape(q, ell(...g), "#fff", null);
}));
/** Dicker Batzen Blasenhaut, fliegt mit dem runden Ende voran nach oben */
const batzen = klumpen("batzen", [-56, -62, 56, 92], form([-7, 80], [-13, 46, -28, 34, -42, 14], [-58, -10, -40, -34, -18, -30], [-14, -62, 34, -60, 34, -28],
  [58, -22, 52, 8, 34, 16], [20, 28, 11, 50, 7, 80], [4, 88, -4, 88, -7, 80]), [-3, -8], [[-1, -38, 11, 5, -0.4], [-34, -10, 5, 8, 0.4]]);
const tropfen = klumpen("tropfen", [-20, -24, 20, 46], form([0, 40], [-4, 16, -15, 8, -15, -4], [-15, -24, 15, -24, 15, -4], [15, 8, 4, 16, 0, 40]), [-2, -3], [[-5, -9, 4.5, 3.5]]);
/** Gelandeter Kaugummi auf dem Rasen */
const klecks = klumpen("klecks", [-92, -34, 92, 34], form([-62, 10], [-96, 8, -84, -12, -58, -6], [-52, -26, -24, -20, -16, -20], [4, -36, 34, -28, 38, -12], [60, -20, 90, -8, 78, 6],
  [70, 14, 56, 8, 48, 14], [36, 28, 10, 18, -2, 22], [-22, 32, -50, 26, -62, 10]), [0, -9], [[2, -15, 19, 5, -0.05], [-42, -7, 8, 3]]);
/** Faden aus der vorderen Nase der Krakenhaube zum Kopf des Gegners bei x,y: an den Enden breit, in der Mitte dünn; k 1 bis 0 gerissen */
function faden(c, x, y, k, schwingt) {
  const breit = [15, 13, 8, 5, 3.6, 3, 3, 3.4, 5, 10, 19], linie = breit.map((_, i) => [kubisch(i / 10, 112, 118, mix(112, x, 0.55), x), kubisch(i / 10, -246, -150, y + 34 + schwingt, y)]);
  shape(c, umriss(band(linie, u => k * breit[Math.round(u * 10)])), null, INK, 10 * k); c.fillStyle = GUM; c.fill();
  shape(c, ell(111, -254, 11, 15), GUM, null);   // deckt die Naht zur Haube zu
}

// ---------- Ablauf ----------
/** Augen und Mund je nach Abschnitt */
function gesicht(c, s, { t, n, kau }) {
  const blaest = t > PUST && n < 0, augen = (dx, dy, ...blick) => { glupschauge(c, [-48 + dx, -207 + dy, 40], ...blick); glupschauge(c, [48 + dx, -211 + dy, 43], ...blick); };
  for (const x of blaest ? [-88] : [-88, 84]) shape(c, ell(x, n > 0 ? -160 : -146, 19, 12), "rgba(255,140,200,.6)", null);
  if (n >= 0) { verklebt(c, t, n); return; }
  if (blaest) {
    // gelangweilt beim Pusten; kurz vor dem Knall gehen die Augen auf
    const bang = smooth((t - VOLL) / 0.05); augen(0, 0, 0.95, 0.1, 0.42 * (1 - bang), 1 - 0.4 * bang);
  } else if (t >= HAPS) {
    beule(c, kau); augen(0, 0, kau * 0.6, 0.35, 0.38 + (1 - Math.abs(kau)) * 0.14);
    const x = kau * -14, h = kau * 6; linien(c, [zug([x - 22, -122], [x - 11, -108 - h, x, -122], [x + 11, -108 + h, x + 22, -122]), 8, INK]);
  } else {
    // schielt zum Ball und reißt das Maul auf
    const auf = smooth((t - 0.12) / 0.12) * (1 - smooth((t - HAPS + 0.02) / 0.03)), b = mix(26, 52, auf), h = mix(9, 47, auf), y = -122 - h * 0.3, maul = ell(38, y, b, h);
    augen(-26 * auf, -6 * auf, 0.95, mix(-0.6, 0.1, auf));
    mund(c, maul, 38, y + h * 0.9, b * 0.7);
    if (t < MAUL) return;
    // der Ball steckt tief im Maul, die Unterlippe schiebt sich davor
    inside(c, maul, () => drawBall(c, s.skin, 38, y + 6, 35, t * 9)); shape(c, maul, null, INK, 6);
    const lippe = u => u.ellipse(38, y + 5, b * 0.98, h * 0.98, 0, 0.35, Math.PI - 0.35); linien(c, [lippe, 24, INK], [lippe, 13, LILA.hell]);
  }
}
const lachgesicht = c => blit(c, layer("krake-lacht", -100, -270, 100, -100, q => {
  glupschauge(q, [-48, -216, 40], 0.55, 0.1, 0, 0.85); linien(q, [u => u.arc(48, -201, 34, Math.PI * 1.1, Math.PI * 1.9), 11, INK]);
  mund(q, form([-84, -176], [-18, -160, 50, -182], [48, -110, -16, -108], [-76, -110, -84, -176]), -14, -110, 34);
}));
/** Nach dem Knall: Augen weit auf, dann klatscht die Haube auf den Kopf, sie schielt zum Ball hoch, lacht und zwinkert dem Schützen zu */
function verklebt(c, t, n) {
  const hoch = smooth((n - 0.07) / 0.05), gross = 1 + 0.14 * (1 - hoch), pup = mix(0.55, 0.85, hoch), blick = mix(0.05, -0.95, hoch);
  if (t > GRINS) { lachgesicht(c); bei(c, 64, -178, 0, back((t - GRINS) / 0.12), () => blase(c, 21, 0.95)); }
  else { glupschauge(c, [-48, -216, 40 * gross], 0.55, blick, 0, pup); glupschauge(c, [48, -220, 43 * gross], mix(0.75, -0.55, hoch), blick, 0, pup); mund(c, ell(22, -128, 19, 22), 22, -108, 14); }
  const da = back((n - 0.06) / 0.1), lauf = 0.35 + 0.65 * smooth((n - 0.08) / 0.32), platt = puls(n, LANDET, LANDET + 0.02, 0.03);
  if (n > 0.06) bei(c, 4, -286, 0, da * (1 + 0.07 * platt), () => haube(c, 119, 62, [96, 34, 22, 58, 26, 38, 112].map(l => l * lauf)), da * (1 - 0.3 * platt));
}
/** Kaugummiblase vor den Lippen mit dem Ball darin: drei Atemstöße, dann hält sie zitternd bis zum Knall */
function blaeht(c, s, t, w) {
  const p = 3 * teil(t, PUST, VOLL), stoss = (Math.floor(p) + eo(p % 1)) / 3;
  const r = mix(32, BLASE.r, stoss) * smooth((t - PUST + 0.02) / 0.05) + teil(t, VOLL, PLOPP) * (5 + Math.sin(t * 95) * 3);
  const y = mix(-206, -196, r / BLASE.r), rb = Math.min(44, r * 0.6), h = Math.min(20, r * 0.5);
  shape(c, form([182, -192], [190, -192, 200, -185 - h], [200, -185 + h], [190, -172, 182, -172]), GUM_DUNKEL, INK, 5);
  bei(c, 192 + r, y, 0, 1, () => blase(c, r, 0.74, () => drawBall(c, s.skin, Math.sin(w * 7) * 8, (r - rb) * 0.2 + Math.sin(w * 9) * 6, rb, w * 4)));
}
/** Fischt den Ball aus dem Boden, wirft ihn ins Maul, verschwindet für die Blase im Loch und jubelt nach dem Knall wieder hervor */
function wurfarm(c, s, { t, n, w }, raus) {
  const holt = smooth((t - 0.16) / 0.06), schwung = smooth((t - WURF + 0.02) / 0.08), da = 1 - smooth((t - HAPS - 0.02) / 0.12), jubel = back((n - 0.05) / 0.16);
  if (n < 0 && da > 0.05) {
    const spitze = arm(c, ARM_RECHTS, 24, { l: 255 * raus * da, rot: mix(mix(0.1, 0.4, holt), 0.05, schwung), bieg: mix(0.1, -0.5, schwung), roll: mix(-1, -1.5, schwung) });
    if (t < WURF) { s.hand = [spitze.x - 6, spitze.y - 30]; drawBall(c, s.skin, ...s.hand, 34, t * 9); }
  } else if (jubel > 0.05) ruhearm(c, "aussen", ARM_RECHTS, 24, -1, 0.86 * jubel * Math.min(1, raus), w * 14);
}
/** Weg des Balls von der geplatzten Blase auf den Kopf, k 0..1 */
const flugweg = k => [mix(BLASE.x, 6, k), mix(BLASE.y, -314, 1 - (1 - k) ** 1.7) - Math.sin(k * Math.PI) * 8];
/** Der Ball außerhalb der Blase: im Bogen ins Maul, nach dem Knall auf den Kopf, dort hüpft er aus, bis ihn der letzte Fangarm holt */
function ballFlug(c, s, { t, n, sitz }) {
  if (t >= WURF && t < MAUL) { const k = teil(t, WURF, MAUL), [x, y] = s.hand; drawBall(c, s.skin, mix(x, 40, k), mix(y, -140, k) - Math.sin(k * Math.PI) * 26, 34, t * 9); }
  if (n <= 0 || t >= ZU + 0.03) return;
  const k = teil(n, 0.03, LANDET), h = teil(n, LANDET + 0.05, LANDET + 0.15), tief = smooth((t - ZUG) / (ZU - ZUG)) * 330, winkt = Math.sin((t - WEG) * 40) * 34 * puls(t, WEG + 0.06, ZUG, 0.03);
  const spur = Array.from({ length: 9 }, (_, i) => flugweg(mix(Math.max(0, k - 0.62), k, i / 8)));
  if (k > 0.05 && k < 1) for (const [b, col] of [[30, GUM], [16, GUM_HELL]]) shape(c, umriss(band(spur, u => b * u)), col, null);
  const x = spur[8][0] + winkt, y = spur[8][1] - Math.sin(h * Math.PI) * 15 + sitz + tief;
  drawBall(c, s.skin, x, y, 34, -n * 5 * (1 - 0.6 * k));
  if (t > WEG) greifarm(c, x, y, eo((t - WEG) / 0.08), tief);
}
/** Der Knall: Zackenstern hinter den Fetzen, weg, sobald sie fliegen */
function knallstern(c, n) {
  const z = 1 - smooth((n - RISS) / 0.05); if (z <= 0) return;
  bei(c, BLASE.x, BLASE.y, 0, mix(0.7, 1, eo((n + 0.02) / 0.05)) * z, () => {
    shape(c, star(0, 0, 165, 265, 13, 0, 0.56), "#fff3a8", GUM_DUNKEL, 9); shape(c, star(0, 0, 122, 196, 13, 0, 0.56), "#ffb8e2", null);
  });
}
// Flugbahn je Stück: [Winkel an der Blase, Tempo nach außen, Größe]; erst die Batzen, dann die Tropfen
const BATZEN = 5, FETZEN = [
  [0.42, 820, 1.05], [-0.55, 1100, 1.2], [-1.3, 640, 0.85], [-2.2, 480, 1], [1.5, 420, 0.8],
  [-0.05, 1650, 1.15], [-0.28, 1250, 0.8], [-0.9, 1500, 1], [-1.65, 1050, 1.1], [0.2, 1250, 0.7], [0.95, 1300, 0.9],
];
/** Fetzen: erst stehen sie als Kranz um den Ball, dann fliegen sie strahlenförmig hinaus und bleiben als Kleckse liegen */
function fetzenFlug(c, s, a, n) {
  const weg = 1 - smooth((s.t - 1.46) / 0.12); if (weg <= 0) return;
  FETZEN.slice(0, a.hi ? FETZEN.length : 8).forEach(([w, tempo, gr], i) => {
    const dick = i < BATZEN, cw = Math.cos(w), sw = Math.sin(w), auf = sw < 0, r = BLASE.r - 18 + eo(n / RISS) * 14, boden = 6 + (i * 17) % 34;
    const y0 = BLASE.y + sw * r * (auf ? 0.84 : 1), vy = sw * tempo * (auf ? 0.26 : 0.6), dauer = (Math.sqrt(vy * vy + 2 * SCHWER * (boden - y0)) - vy) / SCHWER;
    const z = clamp(n - RISS, 0, dauer), liegt = n - RISS - dauer, x = BLASE.x + cw * (r + tempo * z);
    if (liegt < 0) {
      const g = gr * weg, streck = 1 + 0.22 * smooth(z / 0.1), rot = dick ? w + z * cw * 1.2 : Math.atan2(vy + SCHWER * z * 0.6, cw * tempo);
      bei(c, x, y0 + vy * z + SCHWER / 2 * z * z, rot + Math.PI / 2, (i % 2 ? -g : g) / streck, () => (dick ? batzen : tropfen)(c), g * streck);
    } else {
      const g = gr * (dick ? 0.72 : 0.27) * weg; bei(c, x, boden, 0, g * mix(1.25, 1, teil(liegt, 0, 0.08)), () => klecks(c), g * mix(0.45, 1, back(liegt / 0.1)));
    }
  });
}
/** Einmalige Stöße und Teilchen */
function wirbel(s, a) {
  const erde = (n, breit, hoch) => {
    for (let i = 0; i < a.n(n); i++) a.P({ type: "rock", ...welt(s, s.X + rand(-breit, breit), -4), vx: rand(-420, 420), vy: rand(-hoch, -hoch * 0.35), g: 1800,
      life: rand(0.5, 0.9), size: rand(8, 15), col: i % 2 ? "#8a5a3c" : GRAS, rot: rand(0, TAU), vr: rand(-10, 10) });
  };
  einmal(s, "auf", 0.04, () => { staub(s, a, s.X, 230, 18); erde(22, 240, 800); });
  einmal(s, "plopp", PLOPP, () => {
    a.shake(26);
    for (let i = 0; i < a.n(20); i++) {
      const w = rand(0, TAU), [vx, vy] = pol(w, rand(200, 860), 0, -160);
      a.P({ type: "dot", ...welt(s, ...pol(w, 100, s.X + BLASE.x, BLASE.y)), vx, vy, g: 1100, life: rand(0.35, 0.65), size: rand(6, 17), col: i % 3 ? GUM : GUM_HELL });
    }
  });
  einmal(s, "ab", SINKT, () => { a.shake(8); staub(s, a, s.X, 170, 22, "rgba(196,150,112,.5)"); erde(12, 150, 560); });
}
/** Alles, was mehrere Teile je Bild brauchen: Zeiten, Kauen, Haltung des Kopfs */
function lage(s) {
  const t = s.t, n = t - PLOPP, w = s.calm ? 0 : t, kau = puls(t, HAPS, PUST - 0.02, 0.03) * clamp(-1.6 * Math.sin((t - HAPS) * 40), -1, 1), knall = smooth(n / 0.07);
  const duck = smooth((t - WEG) / 0.08), atem = t > PUST && t < VOLL ? Math.sin(3 * teil(t, PUST, VOLL) % 1 * Math.PI) * 0.045 : 0, stauch = puls(n, LANDET, LANDET + 0.02, 0.035) * 0.07 + duck * 0.2;
  const platt = kau * 0.03 + puls(t, HAPS, PLOPP, 0.05) * 0.055 + knall * 0.115 + puls(t, HAPS, HAPS + 0.01, 0.04) * 0.08 + stauch + atem;
  return {
    t, n, w, kau, platt, weg: smooth((t - WEG) / 0.1), sinkt: smooth((t - SINKT) / 0.12), schreck: puls(t, PLOPP, PLOPP + 0.16, 0.06), sitz: stauch * 314,
    neig: (s.calm ? 0 : Math.sin(t * 20) * 0.02) - knall * 0.03, rot: smooth((t - 0.72) / 0.18) * (1 - smooth(n / 0.1)),
  };
}
/** Kopf mit Gesicht, Stirnband und Blase; steigt aus dem Loch, staucht sich und taucht ab */
function krakenkopf(c, s, z) {
  const { t, n, w, rot, platt } = z, pustet = t > PUST && n < 0, deck = c.globalAlpha;
  c.save(); c.translate(0, (1 - back((t - 0.06) / 0.26)) * 360 + z.sinkt * 330); c.scale(1 + platt * 0.6, 1 - platt); c.rotate(z.neig);
  if (z.sinkt < 0.5) zipfel(c, s.col, w);
  for (const [ton, k] of [[LILA, rot < 1 ? 1 : 0], [ROT, rot]]) if (k) { c.globalAlpha = deck * k; kopf(c, s.col, ton); if (pustet) schnute(c, ton); }
  c.globalAlpha = deck;
  gesicht(c, s, z); if (pustet) blaeht(c, s, t, w);
  c.restore();
}

/** Gegner: schaut erschrocken zur Blase hoch, trägt dann eine Haube und bläst selbst eine kleine Blase */
function verklebterGegner(p, r, _k, _e, s) {
  const t = s.t, n = t - PLOPP - RISS, zu = p.i ? 1 : -1, x = p.x + p.dir * r * 0.14;
  if (t < 0.6) return {};
  if (n < 0) return {
    mood: "sad", rot: -zu * 0.16 * smooth((t - 0.6) / 0.12), dx: Math.sin(t * 60) * 2 * teil(t, 0.8, 0.86),
    face: c => {
      for (const f of [-1, 1]) glupschauge(c, [x + f * r * 0.31, p.y - r * 0.01, r * 0.35], zu * 0.7, -1, 0, 0.7);
      shape(c, ell(x, p.y + r * 0.5, r * 0.14, r * 0.18), RACHEN, INK, 3);
    },
  };
  const auf = back(n / 0.16), lauf = 0.45 + 0.55 * smooth(n / 0.35), rest = eo(teil(n, 0.12, 0.3)), peng = teil(t, REST, REST + 0.1);
  return {
    mood: "sad",
    front: c => {
      c.lineJoin = c.lineCap = "round";
      bei(c, p.x, p.y - r * 0.5, 0, 1.3 - 0.3 * auf, () => haube(c, r * 1.08, r * 0.78, [1.25, 0.36, 0.2, 0.32, 1.4].map(l => l * r * lauf)), auf);
      if (rest > 0 && peng < 1) bei(c, x + p.dir * r * 0.82 * rest, p.y + r * 0.56, 0, rest * r * 0.42 / 50, () => (peng ? platzstriche(c, peng, 50, GUM) : blase(c, 50, 0.95)));
    },
  };
}
/** Schütze: hüpft nach dem Knall vor Freude */
const lacht = (p, r, _k, _e, s) => ({ mood: "happy", feet: true, dy: s.calm || s.t < PLOPP ? 0 : -Math.abs(Math.sin((s.t - PLOPP) * 11)) * r * 0.4 * (1 - teil(s.t, 1.3, 1.55)) });

export default {
  vorschau: [200, 1120],
  dur: ENDE, still: STILL, hoch: 362, ball: true, react: { opp: verklebterGegner, me: lacht },
  start(s, a) { s.calm = a.calm; s.X = frei(s, [255, 300, 345], 110); s.hand = [200, -250]; a.shake(16); },
  back(c, s, a) {
    const z = lage(s), { t, n, w, schreck } = z, offen = eo(t / 0.12) * (1 - smooth((t - ZU) / 0.08)), seiten = offen * (1 - smooth((t - WEG - 0.06) / 0.12));
    const raus = t0 => back((t - t0) / 0.2) * (1 - z.weg), loecher = vorn => { for (const x of [ARM_LINKS, ARM_RECHTS]) loch(c, x, 40, seiten, vorn); loch(c, 0, 158, offen, vorn); };
    wirbel(s, a);
    feld(c, s, () => {
      c.translate(s.X, 0);
      loecher(false);
      ausBoden(c, () => {
        const links = raus(0), rechts = raus(0.02), mitte = raus(0.07);
        if (links > 0.05) ruhearm(c, "aussen", ARM_LINKS, 24, 1, links, w * 13);
        if (n > 0) knallstern(c, n);
        if (rechts > 0.05) wurfarm(c, s, z, rechts);
        if (mitte > 0.05) for (const f of [-1, 1]) ruhearm(c, schreck > 0.4 ? "schreck" : "seite", f * 104, -34, f, mitte, w * 12 + f);
        krakenkopf(c, s, z);
        const gegner = Math.abs(s.ox - welt(s, 0, 0).x) / s.gr - s.X, zieht = smooth((n - 0.09) / 0.02) * (1 - smooth((t - WEG) / 0.025));
        if (zieht > 0.05 && gegner > 220 && gegner < 640) faden(c, gegner - 26 / s.gr, -104 / s.gr, zieht, Math.sin(w * 22) * 7);
        for (const f of [-1, 1]) if (mitte > 0.05) bei(c, f * 52, 14, f * (z.kau * 0.1 + schreck * 0.3), 1, () => ruhearm(c, "locke", 0, 0, f, mitte, w * 12 + f));
      });
      if (n > 0) fetzenFlug(c, s, a, a.calm ? 0.17 : n);
      ausBoden(c, () => ballFlug(c, s, z));
      loecher(true);
      if (t > ZU + 0.01) bei(c, 0, -14, 0, 1, () => platzstriche(c, teil(t, ZU, ENDE + 0.03), 62, "#fff", Math.PI * 1.08, Math.PI * 2.1, 6));
    });
  },
};
