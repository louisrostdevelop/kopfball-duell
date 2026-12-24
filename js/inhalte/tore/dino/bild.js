// Dino: Der Torschütze reitet einen T-Rex aufs Tor zu, der den zurückspringenden Ball mit der Stirn wieder hineindonnert, dann
// den Gegner vom Kinn bis über die Haare hochschleckt und mit einem Satz aus dem Bild fegt. Zurück bleibt eine nasse Tolle.
import { back, bei, blit, clamp, drawBall, drawHead, auge, einmal, ell, ENDE, eo, feld, GOAL_W, INK, inside, layer, mix, poly, rohr, shape, smooth, star, strich, TAU, W } from "../../zeichnen.js";

// ---------- Zeitplan ----------
const TRITTE = [0.08, 0.2, 0.33, 0.47], KOPFBALL = 0.77, ABFLUG = 0.82, NETZ = 0.89;
const SPRUNG = 0.9, LANDUNG = 1, LECKT = 1.02, OBEN = 1.14, ZIEHT_EIN = 1.29, ABGANG = 1.36, DRAUSSEN = 1.5;
const POINTE = 1.23;

// ---------- Farben und Maße ----------
const HAUT = "#ffcb2e", HELL = "#ffe88a", DUNKEL = "#e8982a", FERN = "#b86a1f", BAUCH = "#fff3cf", FALTE = "#e3bd7c", STREIFEN = "#7a3fd0";
const RACHEN = "#7d1838", ZUNGE = "#ff6f9f", FURCHE = "#c93a70", SABBER = "#a6ecff", LEDER = "#a55a2a";
const L = 5, RAND = 20;                          // Kontur, Strich des weißen Rands um die ganze Figur
const START = 1200, HUEFTE = 164, TIEFE = 14;    // Beginn des Anlaufs, Höhe der Hüfte, Abstand hinter den Spielern
const STAND = [-98, 130];                        // Füße im Stand: nah, fern
const KOPFMASS = 1.22;
const BEULE = [-78, -92];                        // Einschlag im Netz

// ---------- Formen ----------
/** Linie aus Punkten: [x, y] gerade, mit einem oder zwei Steuerpunkten davor gebogen */
const linie = (...punkte) => q => punkte.forEach((p, i) => (!i ? q.moveTo(...p) : p.length < 4 ? q.lineTo(...p) : p.length < 6 ? q.quadraticCurveTo(...p) : q.bezierCurveTo(...p)));
const form = (...punkte) => q => { linie(...punkte)(q); q.closePath(); };
const kurve = (c, pfad, breite, col) => { c.beginPath(); pfad(c); strich(c, breite, col); };
/** Beide Hälften eines Spiegelbilds zeichnen */
const paar = (c, fn) => { for (const v of [-1, 1]) bei(c, 0, 0, 0, v, fn, 1); };
/** Glied mit runden Enden, das von r0 auf r1 zuläuft; offen: ohne die Kante hinten oben, damit der Schenkel aus dem Rumpf wächst */
const glied = (x0, y0, r0, x1, y1, r1, offen) => q => {
  const w = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
  q.moveTo(x0 + Math.cos(w) * r0, y0 + Math.sin(w) * r0);
  q.arc(x1, y1, r1, w, w + Math.PI); q.arc(x0, y0, r0, w + Math.PI, w + Math.PI * (offen ? 1.36 : 2)); if (!offen) q.closePath();
};
/** Band um eine Bézierkurve P, breite(q) = halbe Breite: Punkte beider Kanten und der Mitte */
function band(P, breite, N = 16) {
  const oben = [], mitte = [], unten = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, r = 1 - q, ort = i => r ** 3 * P[0][i] + 3 * r * r * q * P[1][i] + 3 * r * q * q * P[2][i] + q ** 3 * P[3][i];
    const zug = i => r * r * (P[1][i] - P[0][i]) + 2 * r * q * (P[2][i] - P[1][i]) + q * q * (P[3][i] - P[2][i]);
    const n = breite(q) / (Math.hypot(zug(0), zug(1)) || 1), nx = -zug(1) * n, ny = zug(0) * n, x = ort(0), y = ort(1);
    oben.push([x + nx, y + ny]); mitte.push([x, y]); unten.push([x - nx, y - ny]);
  }
  return { oben, mitte, unten };
}
const zwischen = (a, b, k) => a.map(([x, y], i) => [mix(x, b[i][0], k), mix(y, b[i][1], k)]);

// ---------- Bewegung ----------
/** Haltung zu festen Zeiten: vor Schub nach vorn, y Stauchen, neig Rumpf, kx ky Kopfgelenk, kopf Drehung, auf Maul, arm */
const WERTE = ["vor", "y", "neig", "kx", "ky", "kopf", "auf", "arm"];
const HALTUNG = [
  [0, 0, 0, 0.04, 126, -72, 0.02, 0.26, 0.35],
  [0.36, 0, 18, 0.08, 128, -56, -0.02, 0.22, 0.35],
  [0.52, 0, 10, 0.06, 126, -60, 0.02, 0.22, 0.35],
  [0.7, -62, 54, -0.2, 106, -58, -0.16, 0.14, 0.7],              // holt aus
  [KOPFBALL, 58, 0, 0.12, 158, -84, 0.32, 0.42, -0.5],
  [ABFLUG, 60, 0, 0.11, 159, -83, 0.3, 0.66, -0.6],              // brüllt
  [SPRUNG, 48, 4, 0.02, 148, -78, 0.12, 0.74, -0.6],
  [SPRUNG + 0.03, 0, 40, -0.02, 112, -58, 0.1, 0.4, 0.5],        // duckt sich in die Drehung
  [LANDUNG, 0, 34, 0.02, 130, -68, 0.1, 0.5, -0.3],
  [LECKT + 0.02, 6, 30, 0.03, 140, -72, 0.18, 0.56, 0.2],
  [OBEN, -14, 34, -0.05, 126, -70, -0.1, 0.52, -0.4],            // Kopf zieht mit der Zunge hoch
  [ZIEHT_EIN, -20, 36, -0.06, 122, -68, -0.1, 0.48, -0.4],
  [ABGANG - 0.03, -52, 44, -0.12, 106, -62, 0.03, 0.16, 0.5],    // duckt sich zum Absprung
  [ABGANG, -50, 42, -0.08, 112, -58, 0.02, 0.16, 0.5],
  [ABGANG + 0.06, 0, 22, 0.07, 164, -50, -0.06, 0.4, -0.6],      // gestreckt wie ein Pfeil
  [ENDE, 0, 22, 0.05, 168, -48, -0.06, 0.46, -0.6],
];
/** Nachbarn der Zeit t in einer Liste [Zeit, …] und der Anteil dazwischen */
function abschnitt(liste, t) {
  const n = liste.findIndex(([z]) => z > t), i = n < 0 ? liste.length - 1 : Math.max(1, n), a = liste[i - 1], b = liste[i];
  return [a, b, clamp((t - a[0]) / (b[0] - a[0]), 0, 1)];
}
function haltung(t) {
  const [a, b, q] = abschnitt(HALTUNG, t);
  return Object.fromEntries(WERTE.map((n, i) => [n, mix(a[i + 1], b[i + 1], smooth(q))]));
}
/** Zurückgelegter Anteil des Anlaufs */
const anlauf = t => 1 - (1 - clamp(t / 0.5, 0, 1)) ** 1.8;
/** Fuß im Anlauf (auftritte: Zeit und Strecke ab Start): steht fest, bis er in hohem Bogen zum nächsten Auftritt schwingt */
function schritt(t, auftritte) {
  let ort = [auftritte[0][1], 0];
  for (let k = 1; k < auftritte.length; k++) {
    const q = clamp((t - auftritte[k][0]) / 0.14 + 1, 0, 1);
    if (q > 0) ort = [mix(auftritte[k - 1][1], auftritte[k][1], smooth(q)), -88 * Math.sin(Math.PI * q ** 1.5)];
  }
  return ort;
}
/** Lage der ganzen Figur; blick 1 = zum Tor, -1 = ins Feld, dazwischen dreht sie sich im Sprung */
function lage(s, t) {
  const p = haltung(t), flug = clamp((t - ABGANG) / 0.16, 0, 1), sprung = clamp((t - SPRUNG) / (LANDUNG - SPRUNG), 0, 1), lief = s.weg * anlauf(t), satz = 34 * Math.sin(Math.PI * flug ** 0.7);
  const letzter = Math.max(...[...TRITTE, LANDUNG].filter(z => z < t), -1), stoss = Math.max(0, 1 - (t - letzter) / 0.12);
  p.hop = 26 * Math.sin(sprung * Math.PI); p.streck = smooth(flug * 4); p.y += stoss * 13 - p.hop - satz; p.neig += flug * 0.05;
  p.wedel = Math.sin(t * 15) * (t > ABFLUG && t < ABGANG ? 1 : 0.55) + p.hop * 0.027 + flug * 0.6;
  p.roll = s.dreht ? smooth(sprung) * (1 - p.streck) : 0; p.blick = s.dreht ? Math.cos(smooth(sprung) * Math.PI) : 1;
  p.breit = -p.blick * (1 + 0.16 * p.streck); p.hoch = 1 - 0.07 * p.streck;
  p.lehnt = smooth((t - 0.56) / 0.12) * (1 - smooth((t - ABFLUG - 0.04) / 0.06)); p.jubelt = t > SPRUNG;
  const flucht = t < DRAUSSEN ? s.raus * (Math.max(0, t - ABGANG) / (DRAUSSEN - ABGANG)) ** 1.2 : s.raus + 5200 * (t - DRAUSSEN);
  p.x = mix(START - lief, s.halt, smooth(sprung)) - p.blick * (p.vor + flucht);
  // Füße: im Anlauf nach Plan, dann im Stand, beim Abgang nach vorn und hinten gestreckt
  p.fuesse = s.auftritte.map((plan, i) => {
    const [x, y] = t < SPRUNG ? schritt(t, plan) : [lief + STAND[i], 0];
    return [mix(x - lief - p.vor, i ? 150 : -150, p.streck), mix(y - p.hop, -43 - satz, p.streck)];
  });
  return p;
}
/** Punkt am Kopf (Kopfmaße) -> Feld */
function amKopf(p, x, y) {
  const dreh = (a, u, v) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)], [hx, hy] = dreh(p.kopf, x * KOPFMASS, y * KOPFMASS), [X, Y] = dreh(p.neig, p.kx + hx, p.ky + hy);
  return [p.x + p.breit * X, -TIEFE + (Y + p.y - HUEFTE) * p.hoch];
}

// ---------- Rex von der Seite (blickt nach rechts, 0,0 = Boden unter der Hüfte) ----------
// Beine, Schweif und Rumpf entstehen in drei Lagen (weißer Rand, Kontur, Füllung): so verschmelzen die Teile ohne Nähte.
const FUSS = form([-46, 0], [-52, -52, -6, -52], [72, -46, 90, 0]), FUSS_LICHT = form([-38, -13], [-40, -46, -6, -46], [54, -42, 74, -13]);
const FUSS_RAND = form([-56, 10], [-64, -62, -6, -62], [80, -56, 102, 10]);
/** Bein von der Hüfte zum Fuß; das Knie ergibt sich aus zwei gleich langen Knochen */
function bein(c, alsRand, hx, hy, [fx, fy], fern) {
  const ax = fx - 14, ay = fy - 34, dx = ax - hx, dy = ay - hy, n = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, 84 * 84 - Math.min(168, n) ** 2 / 4)), kx = hx + dx / 2 + dy / n * h, ky = hy + dy / 2 - dx / n * h;
  // Schenkel, Schienbein und Fuß in einem Pfad; d schmaler und v zum Licht verschoben für die helle Fläche
  const umriss = (fuss, d, v, offen) => q => {
    glied(hx + v, hy - v, 60 - d, kx + v, ky - v, 35 - d, offen)(q); glied(kx + v, ky - v, 35 - d, ax + v, ay - v, 25 - d)(q);
    q.save(); q.translate(fx, fy); fuss(q); q.restore();
  };
  if (alsRand) { shape(c, umriss(FUSS_RAND, -RAND / 2, 0), "#fff", null); return; }
  shape(c, umriss(FUSS, 0, 0, true), null, INK, L * 2); shape(c, umriss(FUSS, 0, 0), fern ? FERN : DUNKEL, null); shape(c, umriss(FUSS_LICHT, 6, 3), fern ? DUNKEL : HAUT, null);
  if (!fern) bei(c, hx, hy, Math.atan2(ky - hy, kx - hx), 1, () => { for (const x of [4, 34]) shape(c, poly([[x - 9, 58 - x * 0.28], [x + 11, 56 - x * 0.28], [x + 6, 24]]), STREIFEN, null); });
  bei(c, fx, fy, 0, 1, () => { for (const x of [20, 50, 80]) shape(c, form([x - 13, 1], [x - 8, -27, x + 10, 1]), "#fff", INK, 4); });
}
/** Schweif: läuft spitz zu und wedelt; roll 0..1 rollt ihn über dem Tor hoch */
function schweif(w, roll) {
  const m = (a, b) => mix(a, b, roll), P = [[-10, -8], [m(-140, -130), m(40, 8)], [m(-240, -285), m(-40, 0) - w * m(40, 10)], [m(-372, -196), m(-96, -168) - w * m(70, 16)]];
  return band(P, q => 66 * (1 - q) ** 0.85 + 3, 28);
}
const schweifUmriss = ({ oben, unten }) => poly([...unten, ...oben.toReversed()]);
function schweifFarbe(c, b) {
  shape(c, schweifUmriss(b), HAUT, null); shape(c, poly([...zwischen(b.mitte, b.unten, 0.2), ...b.unten.toReversed()]), DUNKEL, null);
  for (let k = 6; k < 28; k += 4) shape(c, poly([b.oben[k - 2], b.oben[k], zwischen([b.oben[k]], [b.unten[k]], 0.72)[0]]), STREIFEN, null);
}
/** Rumpf und Hals in einem Stück, der Hals folgt dem Kopfgelenk */
const rumpfUmriss = (kx, ky) => form([-104, -36], [-62, -92, kx - 118, ky - 2, kx - 58, ky - 56], [kx + 34, ky + 24], [kx + 34, ky + 92, 122, 66, 26, 78], [-60, 88, -122, 24, -104, -36]);
function rumpfFarbe(c, { kx, ky }) {
  const pfad = rumpfUmriss(kx, ky); shape(c, pfad, HAUT, null);
  inside(c, pfad, () => {
    shape(c, ell(-30, 84, 150, 46, -0.1), DUNKEL, null);
    shape(c, form([kx - 104, ky + 44], [kx - 50, ky + 84, kx + 16, ky + 92], [kx + 90, ky + 20], [kx - 40, ky + 22]), DUNKEL, null);   // Schatten des Kopfs
    shape(c, form([kx + 44, ky - 10], [kx - 16, ky + 54, 70, 34, -30, 66], [20, 120], [kx + 90, ky + 90]), BAUCH, null);
    kurve(c, q => { for (const v of [0.2, 0.42, 0.64, 0.84]) { const x = mix(kx + 4, -6, v), y = mix(ky + 36, 58, v ** 0.7); q.moveTo(x, y); q.lineTo(x + 46, y + 30); } }, 5, FALTE);
  });
}

// Kopf (0,0 = Kopfgelenk): die Kontur ist hinten offen, damit er in den Hals übergeht
const KONTUR = [[-63, -26], [-62, -65, -37, -97, 10, -100], [56, -102, 80, -72], [104, -82, 134, -88, 158, -72], [186, -54, 184, -6, 158, 8], [112, 18, 66, 10], [32, 6, 18, 24], [10, 38, -8, 42]];
const SCHAEDEL = form(...KONTUR, [-50, 46, -63, -26]), KIEFER = form([-34, -8], [134, 0], [164, 12, 142, 38], [66, 70, -4, 50], [-46, 34, -34, -8]);
/** Oberkopf mit Zähnen; wild = offenes Auge, sonst fröhlich zugekniffen */
const oberkopf = (c, wild) => blit(c, layer("dino-kopf" + wild, -90, -116, 196, 60, k => {
  for (const x of [64, 88, 112, 136, 158]) shape(k, linie([x - 12, 4], [x, 42, x + 12, 4]), "#fff", INK, 4);
  shape(k, SCHAEDEL, HAUT, null);
  inside(k, SCHAEDEL, () => {
    shape(k, form([-80, 26], [40, 24, 190, -26], [190, 60], [-80, 60]), DUNKEL, null);
    shape(k, ell(30, -96, 44, 13), HELL, null); shape(k, ell(134, -80, 28, 10), HELL, null);
    for (const [x, y, w] of [[-52, -72, -0.5], [-26, -92, -0.25], [6, -106, 0]]) bei(k, x, y, w, 1, () => shape(k, poly([[-13, -14], [13, -14], [3, 44]]), STREIFEN, null));
  });
  shape(k, linie(...KONTUR), null, INK, L + 1); shape(k, ell(156, -48, 8, 6, 0.4), INK, null); shape(k, ell(8, -8, 16, 11), "#ff8f6b", null);
  if (wild) { auge(k, 44, -46, 24, 0.35); kurve(k, linie([14, -84], [72, -66]), 11, INK); } else kurve(k, q => q.arc(46, -42, 21, Math.PI * 1.08, TAU * 0.96), 9, INK);
}, KOPFMASS));
/** Rachen und Unterkiefer; leckt: die Zunge ist draußen (sie zeichnet front) */
function maul(c, auf, leckt) {
  shape(c, form([10, 0], [150, 0], [70, 34, -4 + 118 * Math.cos(auf), 16 + 118 * Math.sin(auf)], [0, 50]), RACHEN, INK, L);
  bei(c, -4, 14, auf, 1, () => {
    if (!leckt) shape(c, linie([14, 6], [50, -34, 92, -18, 124, 10]), ZUNGE, INK, 4);
    for (const x of [100, 122, 142]) shape(c, linie([x - 9, 6], [x + 1, -13], [x + 9, 8]), "#fff", INK, 4);
    shape(c, KIEFER, DUNKEL, INK, L + 1);
  });
}
const KRALLE = linie([-9, -3], [10, -14, 15, 3], [8, 9, -3, 9]);
function arm(c, x, y, rot, col) {
  bei(c, x, y, rot, 1, () => {
    for (const [X, Y] of [[62, -18], [73, -2]]) bei(c, X, Y, 0, 1, () => shape(c, KRALLE, "#fff", INK, 4));
    rohr(c, linie([0, 0], [28, 26, 58, -4]), 26, col); shape(c, ell(58, -4, 17, 16), col, INK, L); kurve(c, linie([47, 2], [56, 5]), 10, col);
  });
}

// ---------- Reiter ----------
const HUT = 1.45, SIEGER = { dir: 1, mood: "happy", look: 0, t: 0 };
/** Cowboyhut mit kräftigem weißem Rand, damit er sich vom Publikum abhebt */
const hut = (c, x, y, rot, sc) => bei(c, x, y, rot, sc, () => blit(c, layer("dino-hut", -60, -58, 60, 30, k => {
  const krone = form([-26, 2], [-27, -44, -11, -40], [0, -31, 11, -40], [27, -44, 26, 2]), krempe = form([-45, -10], [0, 7, 45, -10], [32, 16, 0, 15], [-32, 16, -45, -10]);
  for (const f of [krone, krempe]) shape(k, f, "#fff", "#fff", 18);
  shape(k, krone, "#c97f3f", null); inside(k, krone, () => {
    k.fillStyle = LEDER; k.fillRect(10, -50, 20, 60); k.fillStyle = "#fff6d8"; k.fillRect(-30, -16, 60, 15); kurve(k, linie([-30, -17], [30, -17]), 3, INK);
  });
  shape(k, krone, null, INK, L); shape(k, krempe, "#e2a05c", INK, L);
}, HUT)));
const hand = (c, x, y) => shape(c, ell(x, y, 13), "#fff", INK, L);
/** Torschütze im Sattel wie beim Rodeo (0,0 = Sattel): eine Hand am Hals, die andere schwenkt den Hut */
function reiter(c, s, p, t) {
  const l = p.lehnt, schwung = Math.sin(t * 24), hx = -100 - 18 * l - 8 * schwung, hy = -86 + 16 * l + 9 * schwung, zu = -24 * l, gx = p.kx - 86, gy = p.ky + 26 + 18 * l;
  const hutarm = linie([-20 + zu * 0.6, -36], [-62 + zu * 0.6, -34, hx, hy]);
  kurve(c, hutarm, 36, "#fff"); rohr(c, hutarm, 14, s.col); hut(c, hx - 6, hy - 12, -0.42 - 0.3 * schwung, HUT); hand(c, hx, hy);
  shape(c, form([-32, 2], [-38 + zu * 0.6, -46, zu * 0.7, -50], [38 + zu * 0.5, -46, 32, 2]), s.col, INK, L);
  bei(c, p.neig * 50 + zu, -82, p.neig * 0.7, 1, () => blit(c, layer("dino-reiter" + s.ch, -100, -110, 100, 75, k => drawHead(k, s.ch, 0, 0, 49, SIEGER))));
  rohr(c, linie([22 + zu * 0.5, -32], [34, -8, gx, gy]), 14, s.col); hand(c, gx, gy);
}
/** Satteldecke und das vordere Bein mit Stiefel */
const sattel = c => shape(c, form([-46, -8], [0, 2, 46, -20], [54, 44], [4, 70, -44, 52]), STREIFEN, INK, L);
const reiterbein = (c, col) => blit(c, layer("dino-reiterbein" + col, -30, -36, 84, 84, k => {
  rohr(k, linie([-6, -8], [34, -16, 34, 18]), 25, col);
  shape(k, form([18, 16], [51, 14], [50, 40], [76, 44, 76, 62], [16, 64]), LEDER, INK, L);
  shape(k, form([13, 12], [55, 9], [55, 23], [14, 26]), "#fff6d8", INK, L); kurve(k, linie([15, 66], [77, 66]), 7, INK);
}));

function rex(c, s, p, t) {
  const b = schweif(p.wedel, p.roll), pfade = [schweifUmriss(b), rumpfUmriss(p.kx, p.ky)], hops = -10 * Math.abs(Math.sin(t * 19)) * (1 - p.lehnt);
  const imRumpf = fn => bei(c, 0, -HUEFTE + p.y, p.neig, 1, fn), imKopf = fn => bei(c, p.kx, p.ky, p.kopf, KOPFMASS, fn);
  const beine = (alsRand, i) => bein(c, alsRand, i ? 26 : -24, p.y - HUEFTE + 8, p.fuesse[i], !!i);
  beine(true, 1); beine(true, 0);
  imRumpf(() => {
    for (const f of pfade) shape(c, f, null, "#fff", RAND);
    imKopf(() => { shape(c, SCHAEDEL, null, "#fff", RAND); bei(c, -4, 14, p.auf, 1, () => shape(c, KIEFER, null, "#fff", RAND)); });
  });
  beine(false, 1);
  imRumpf(() => {
    for (const f of pfade) shape(c, f, null, INK, L * 2);
    schweifFarbe(c, b); rumpfFarbe(c, p);
    bei(c, -4, -40 + hops, 0, 1, () => reiter(c, s, p, t)); bei(c, -4, -40, 0, 1, () => sattel(c)); bei(c, -4, -40 + hops, 0, 1, () => reiterbein(c, s.col));
    const schlag = Math.sin(t * (p.jubelt ? 34 : 20)) * (p.jubelt ? 0.42 : 0.16);
    arm(c, p.kx + 6, p.ky + 92, p.arm - schlag, DUNKEL); arm(c, p.kx - 42, p.ky + 112, p.arm + schlag, HAUT);
    imKopf(() => { maul(c, p.auf, t > LECKT && t < ZIEHT_EIN + 0.05); oberkopf(c, t < KOPFBALL - 0.02); });
  });
  beine(false, 0);
}

// ---------- Rex von vorn, mitten in der Drehung ----------
const vornBild = s => layer("dino-vorn" + s.ch + s.col, -210, -460, 210, 20, k => {
  const BAUCHIG = ell(0, -132, 88, 84), BEIN = glied(66, -92, 42, 82, -32, 26), TATZE = form([34, 0], [36, -46, 84, -46], [134, -44, 136, 0]);
  const KOPF = form([-74, -262], [-64, -322, 64, -322, 74, -262], [102, -242, 92, -204, 74, -196], [92, -160, 78, -118, 46, -116],
    [0, -104, -46, -116], [-78, -118, -92, -160, -74, -196], [-92, -204, -102, -242, -74, -262]);
  const MAUL = form([-62, -140], [62, -140], [70, -32, -70, -32, -62, -140]), hutarm = linie([22, -318], [84, -300, 104, -346]), zuegel = linie([-22, -318], [-58, -322, -62, -300]);
  for (const f of [BAUCHIG, KOPF, MAUL]) shape(k, f, null, "#fff", RAND);
  paar(k, () => { for (const f of [BEIN, TATZE]) shape(k, f, null, "#fff", RAND); });
  for (const f of [hutarm, zuegel]) { kurve(k, f, 38, "#fff"); rohr(k, f, 15, s.col); }
  shape(k, form([-34, -280], [-36, -334, 0, -338], [36, -334, 34, -280]), s.col, INK, L);
  drawHead(k, s.ch, 0, -374, 47, SIEGER); hut(k, 114, -364, 0.35, 1.3); hand(k, 106, -350);
  shape(k, BAUCHIG, HAUT, INK, L + 1); inside(k, BAUCHIG, () => shape(k, ell(0, -80, 58, 90), BAUCH, null));
  paar(k, () => {
    shape(k, BEIN, DUNKEL, INK, L + 1); shape(k, glied(70, -98, 32, 84, -40, 18), HAUT, null); shape(k, TATZE, HAUT, INK, L + 1);
    for (const x of [58, 86, 114]) shape(k, linie([x - 13, 1], [x, -30, x + 13, 1]), "#fff", INK, 4);
  });
  shape(k, MAUL, DUNKEL, INK, L + 1); shape(k, form([-48, -130], [48, -130], [54, -48, -54, -48, -48, -130]), RACHEN, INK, 4);
  shape(k, form([-30, -92], [0, -112, 30, -92], [40, -14, -40, -14, -30, -92]), ZUNGE, INK, L); kurve(k, linie([0, -92], [0, -52]), 6, FURCHE);
  for (const x of [-52, -31, -10, 11, 32, 53]) shape(k, poly([[x - 11, -120], [x - 1, -88], [x + 10, -120]]), "#fff", INK, 4);
  shape(k, KOPF, DUNKEL, INK, L + 1);
  inside(k, KOPF, () => {
    shape(k, ell(0, -218, 112, 84), HAUT, null); shape(k, ell(0, -176, 34, 12), HELL, null);
    for (const [x, l] of [[-34, 34], [0, 48], [34, 34]]) shape(k, poly([[x - 13, -312], [x + 13, -312], [x * 0.8, -306 + l]]), STREIFEN, null);
  });
  shape(k, KOPF, null, INK, L + 1); hand(k, -58, -300);
  paar(k, () => {
    rohr(k, linie([84, -140], [104, -112, 74, -100]), 20, HAUT); shape(k, ell(72, -99, 13), HAUT, INK, L);
    shape(k, ell(20, -152, 9, 7, -0.4), INK, null); shape(k, ell(66, -178, 13, 10), "#ff8f6b", null);
  });
  for (const v of [-1, 1]) { auge(k, v * 44, -232, 22, -0.3 * v); kurve(k, linie([v * 18, -254], [v * 74, -270]), 11, INK); }
});
function vorn(c, s, p) {
  const b = schweif(p.wedel, 0);
  bei(c, 0, -120, 0, 1, () => { shape(c, schweifUmriss(b), null, "#fff", RAND + L); shape(c, schweifUmriss(b), null, INK, L * 2); schweifFarbe(c, b); });
  blit(c, vornBild(s));
}

// ---------- Schlecken ----------
/** 0 = Kinn, 1 = über den Haaren; dabei hebt die Zunge den Gegner vom Boden (Welt) */
const wisch = t => smooth((t - LECKT) / (OBEN - LECKT)), hub = t => (t < OBEN ? -34 * wisch(t) : -34 * Math.max(0, 1 - ((t - OBEN) / 0.07) ** 2));
/** Zunge aus dem Rachen über den Unterkiefer zur Spitze, die vom Kinn zum Haar wischt und dann hochschnalzt. Liefert die Spitze */
function zunge(c, p, [gx, gy], r, t) {
  const raus = smooth((t - LANDUNG) / 0.05) * (1 - smooth((t - ZIEHT_EIN) / 0.05)), frei = back((t - OBEN + 0.03) / 0.08), v = Math.sign(p.breit);
  const wurzel = amKopf(p, 24, 14), lippe = amKopf(p, 116 * Math.cos(p.auf), 6 + 116 * Math.sin(p.auf));
  const ziel = [gx - v * r * mix(0.42, 0.3, frei), Math.max(mix(gy + r * 0.62, gy - r * 1.75, wisch(t)) - r * 1.6 * frei, lippe[1] - r * 1.05)];
  const P = [wurzel, lippe, [ziel[0] - v * r * 0.35, ziel[1] + r * 1.25], ziel].map(([x, y]) => [mix(wurzel[0], x, raus), mix(wurzel[1], y, raus)]);
  if (raus < 0.05) return ziel;
  const { oben, mitte, unten } = band(P, q => r * mix(0.12, 0.5, smooth(q * 2.6)) * mix(0.5, 1, raus)), [sx, sy] = P[3], a = oben.at(-1), w = Math.atan2(a[1] - sy, a[0] - sx);
  const pfad = q => { unten.forEach(k => q.lineTo(...k)); q.arc(sx, sy, Math.hypot(a[0] - sx, a[1] - sy), w - Math.PI, w); oben.toReversed().forEach(k => q.lineTo(...k)); q.closePath(); };
  const [licht, schatten] = v > 0 ? [unten, oben] : [oben, unten];
  shape(c, pfad, ZUNGE, INK, L * 2);
  inside(c, pfad, () => { kurve(c, linie(...schatten), r * 0.32, "#dc4a80"); kurve(c, linie(...zwischen(mitte, licht, 0.6)), r * 0.13, "#ffb3cd"); kurve(c, linie(...mitte.slice(0, -1)), 7, FURCHE); });
  return ziel;
}
const tropfen = (c, x, y, g) => bei(c, x, y, 0, g, () => {
  shape(c, form([0, -1.7], [1.7, 0.2, 0.9, 1.2, 0, 1.2], [-0.9, 1.2, -1.7, 0.2, 0, -1.7]), SABBER, INK, 0.26); shape(c, ell(-0.25, 0.3, 0.34), "#fff", null);
});
/** Sabberfaden von der Zunge [x0, y0] zum Haar [x1, y1]: an beiden Enden breit, in der Mitte dünn */
function faden(c, [x0, y0], [x1, y1], b) {
  const h = y1 - y0, m = (x0 + x1) / 2; if (h < 6) return;
  const kante = v => linie([x0 + v * b, y0], [m + v * b * 0.3, y0 + h * 0.2, m + v * b * 0.3, y0 + h * 0.6, x1 + v * b * 1.1, y1]);
  shape(c, q => { kante(-1)(q); q.lineTo(x1 + b * 1.1, y1); q.bezierCurveTo(m + b * 0.3, y0 + h * 0.6, m + b * 0.3, y0 + h * 0.2, x0 + b, y0); }, SABBER, null);
  for (const v of [-1, 1]) kurve(c, kante(v), 4, INK);
}
/** Seite des Rex vom Gegner aus: 1 = im Feld, -1 = auf der Torseite, dann muss er sich umdrehen */
const imFeld = (s, x) => (s.dir > 0 ? x - GOAL_W : W - GOAL_W - x) / s.ende;
const TOLLE = form([-1.02, -0.26], [-1.42, -1.1, -1.05, -1.95, -0.2, -2.2], [0.5, -2.4, 1.2, -2.2, 1.52, -1.5],
  [1.16, -1.8, 0.72, -1.72, 0.7, -1.4], [0.7, -1.16, 1.18, -0.98, 1.03, -0.3], [0.5, -0.74, 0, -0.64], [-0.5, -0.66, -1.02, -0.26]);
const GUSS = form([-1.2, -1.36], [-1.08, -1.95, -0.7, -2.2, -0.2, -2.29], [0.42, -2.45, 1, -2.28, 1.33, -1.84], [0.96, -2.02, 0.62, -2, 0.42, -1.8], [0.24, -1.6, 0.4, -1.2, 0.2, -1.12],
  [-0.02, -1.06, -0.04, -1.3, -0.08, -1.5], [-0.12, -1.74, -0.38, -1.74, -0.46, -1.5],
  [-0.56, -1.2, -0.44, -0.82, -0.68, -0.8], [-0.92, -0.8, -0.8, -1.2, -0.9, -1.36], [-0.98, -1.5, -1.1, -1.5, -1.2, -1.36]);
/** Nass geschleckte Haare als hohe Welle (Kopfmaße); n = Zeit, seit die Zunge sie hat; wind = Fahrtwind des davonfegenden Rex */
function tolle(c, s, p, r, n, wind) {
  const feder = n > 0.13 ? Math.sin((n - 0.13) * 26) * 0.16 * Math.exp((0.13 - n) * 9) : 0, hoch = mix(0.25, 1, smooth(n / 0.13)) * (1 + feder);
  c.translate(p.x, p.y); c.scale(s.kipp * r, r); c.lineJoin = c.lineCap = "round";
  c.save(); c.translate(0, -0.5); c.transform(1, 0, (1 - hoch) * 0.25 - wind * 0.42, hoch * (1 - wind * 0.16), 0, 0); c.translate(0, 0.5);
  shape(c, TOLLE, null, "#fff", 17 / r); shape(c, TOLLE, "#4a3a5c", null);
  inside(c, TOLLE, () => {
    // Die eigene Haarfarbe: ein Ausschnitt vom Scheitel des Gegners, stark vergrößert und nass abgedunkelt
    bei(c, 0.1, 9.1, 0, 0.3, () => blit(c, layer("dino-haar" + s.gegner, -7, -38, 7, -31, k => drawHead(k, s.gegner, 0, 0, 40, SIEGER), 0.5)));
    shape(c, TOLLE, "rgba(20,22,60,.28)", null);
    kurve(c, linie([1.1, -0.2], [1, -0.9, 0.3, -1.1, 0.5, -1.7], [0.8, -2, 1.2, -1.9, 1.6, -1.4]), 0.34, "rgba(11,16,48,.4)");
    for (const x of [-0.3, 0.36]) kurve(c, linie([x, -0.62], [x - 0.02, -0.86, x + 0.02, -1.08]), 0.1, "rgba(255,255,255,.3)");
  });
  shape(c, TOLLE, null, INK, 9 / r);
  shape(c, GUSS, SABBER, INK, 5 / r); kurve(c, linie([-0.92, -1.72], [-0.7, -2.04, -0.3, -2.1]), 0.13, "#fff");
  c.restore();
  // Ein Tropfen fällt von der Spitze, einer läuft die Wange hinab
  if (n > 0.06) tropfen(c, 1.5, -0.2 - 1.02 * hoch + 1.5 * clamp((n - 0.24) / 0.3, 0, 1) ** 2, 0.22 * smooth((n - 0.02) / 0.08));
  tropfen(c, -1.04, 0.1 + ((n * 1.3) % 1) * 0.75, 0.19);
}

// ---------- Köpfe der echten Spieler ----------
/** Bei jedem Stampfer hüpfen beide hoch, beim nächsten höher */
const huepf = t => TRITTE.reduce((y, z, i) => { const q = (t - z) / 0.15; return q > 0 && q < 1 ? -(14 + i * 9) * 4 * q * (1 - q) : y; }, 0);
const huepft = (p, r, k, e, s) => (s.calm ? null : { dy: huepf(k), feet: true });
function geschleckt(p, r, k, e, s) {
  const t = s.calm ? s.t : k; if (t < LECKT) return huepft(p, r, k, e, s);
  const n = t - LECKT - 0.07, w = Math.max(0, t - OBEN);
  const kontakt = Math.sin(Math.PI * clamp((t - LECKT) / 0.14, 0, 1)), g = clamp((t - ABGANG - 0.03) / 0.2, 0, 1), wind = Math.sin(Math.PI * g) * (1 + 0.25 * Math.sin(t * 60));
  return {
    mood: t < OBEN ? "happy" : "sad", dy: hub(t), feet: true, sc: 1 - 0.07 * kontakt, rot: s.kipp * 0.22 * wisch(t) * Math.cos(w * 30) * Math.exp(-w * 14),
    front: c => { if (n > 0) tolle(c, s, p, r, n, wind); },
  };
}

// ---------- Ball, Netz, Staub ----------
/** Netz wölbt sich um den Ball weit auf und federt zurück; k = Zeit seit dem Einschlag */
function netzbeule(c, s, k) {
  const x0 = -GOAL_W * 0.94 / s.gr, y0 = -186 / s.gr, [bx, by] = BEULE, wucht = 46 * Math.cos(k * 20) * Math.exp(-k * 5);
  c.save(); c.globalAlpha *= clamp((0.36 - k) / 0.12, 0, 1); c.beginPath();
  for (const steig of [1.15, -1.15]) for (let y1 = y0 - 60; y1 < 180; y1 += 36) for (let i = 0, an = false; i <= 8; i++) {
    const x = x0 * (1 - i / 8), y = y1 + steig * (x - x0 / 2), innen = y >= y0 && y <= 0, d = Math.hypot(x - bx, y - by) || 1, w = wucht * Math.exp(-((d - 26) ** 2) / 2600) / d;
    if (innen) c[an ? "lineTo" : "moveTo"](x + (x - bx) * w, y + (y - by) * w);
    an = innen;
  }
  strich(c, 4.5, "#fff"); c.restore();
}
/** Staubwölkchen quillt hinter der Ferse weg und schrumpft; v = Seite, q = 0..1 */
function wolke(c, x, weite, q, v) {
  if (q <= 0 || q >= 1) return;
  const ballen = (d, r) => k => { for (const [X, Y, R] of [[-30, 6, 20], [0, -14, 30], [32, 2, 23], [2, 8, 20]]) { k.moveTo(X + R + r, Y + d); k.arc(X, Y + d, R + r, 0, TAU); } };
  bei(c, x + v * (50 + weite * eo(q)), -14 - 12 * eo(q), 0, 0.8 * back(q * 5) * (1 - smooth((q - 0.4) / 0.6)), () => blit(c, layer("dino-wolke", -60, -52, 62, 34, k => {
    shape(k, ballen(0, 4), INK, null); shape(k, ballen(0, 0), "#d9b98a", null); inside(k, ballen(0, 0), () => shape(k, ballen(-9, 0), "#fff1cf", null));
  })));
}
/** Tempostriche des Abgangs vom Absprung x0 bis hinter den Rex x1: vorn dick, hinten spitz */
function tempo(c, x0, x1, deck) {
  c.save(); c.globalAlpha *= deck;
  for (const [y, an, w, col] of [[-262, 0.45, 8, "#fff"], [-222, 0.1, 15, HAUT], [-178, 0.35, 10, "#fff"], [-122, 0, 17, HAUT], [-76, 0.4, 9, "#fff"]]) {
    shape(c, form([mix(x0, x1, an), y], [x1, y - w], [x1 + Math.sign(x1 - x0) * w * 1.4, y, x1, y + w]), col, null);
  }
  c.restore();
}
/** Bodenwelle: läuft als heller Ring vom Auftritt weg */
function bodenwelle(c, x, weite, q) {
  if (q <= 0 || q >= 1) return;
  c.save(); c.globalAlpha *= 1 - q ** 2; c.beginPath(); c.ellipse(x, 6, 50 + weite * eo(q), 12 + 30 * eo(q), 0, 0, TAU);
  strich(c, 13 * (1 - q) + 3, "#fff6d8"); c.restore();
}

export default {
  vorschau: [0, 1060],
  dur: ENDE, still: POINTE, hoch: 398, ball: true, react: { opp: geschleckt, me: huepft },
  start(s, a) {
    // Der Rex landet so, dass die Schnauze vor dem Gegner steht; von der Torseite aus dreht er sich dafür um
    s.calm = a.calm; s.xGegner = imFeld(s, s.ox); s.dreht = s.xGegner * s.ende >= 610;
    const v = s.dreht ? -1 : 1; s.kipp = -s.dir * v;   // weg vom Rex: dorthin kippen Kopf und Tolle (Welt)
    s.halt = Math.max(30, s.xGegner + v * 338); s.raus = s.dreht ? (W - GOAL_W) / s.ende - s.halt : s.halt + GOAL_W / s.ende;
    // Der Anlauf endet dort, wo die Spieler möglichst wenig von Füßen und Maul verdecken
    const luft = z => Math.min(...s.pos.flatMap(x => [...STAND, 260].map(f => Math.abs(z - f - imFeld(s, x)))));
    s.ziel = [490, 470, 510, 450, 530, 430, 550].reduce((m, z) => (luft(z) > luft(m) ? z : m)); s.weg = START - s.ziel;
    s.auftritte = [[[0, -60], [TRITTE[0], s.weg * anlauf(TRITTE[0]) + 95], [TRITTE[2], s.weg + STAND[0]]], [[0, 70], [TRITTE[1], s.weg * anlauf(TRITTE[1]) + 110], [TRITTE[3], s.weg + STAND[1]]]];
    s.tritte = TRITTE.map((z, k) => START - s.auftritte[k % 2][1 + (k >> 1)][1]);
    // Bahn des Balls [Zeit, x, y, Bogen dorthin]: Hüpfer vom Netz zur Stirn, Kopfstoß, Netz, Boden
    const [bx, by] = amKopf(lage(s, KOPFBALL), 88, -98), f = clamp((s.ziel - 350) / 150, 0.4, 1); s.stirn = [bx - 14, by - 20];
    s.bahn = [[0, -60, -120, 0], ...[20, 75, 122, 150].map((x, k) => [TRITTE[k], x * f, -26, [0, 42, 78, 112][k]]), [KOPFBALL, ...s.stirn, 108],
      [ABFLUG, ...s.stirn, 0], [NETZ, ...BEULE, 0], [NETZ + 0.36, ...BEULE, 0], [NETZ + 0.56, BEULE[0] + 16, -26, -12]];
    if (s.dreht) vornBild(s);   // vorzeichnen, damit die Drehung nicht hakt
    a.shake(8);
  },
  back(c, s, a) {
    const t = s.t, p = lage(s, t), hinten = -Math.sign(p.breit);
    [...TRITTE.map((z, k) => [z, 12 + k * 4]), [KOPFBALL, 20], [NETZ, 16], [LANDUNG, 18], [ABGANG, 14]].forEach(([z, wucht]) => einmal(s, "wucht" + z, z, () => a.shake(wucht)));
    feld(c, s, () => {
      if (!a.calm) { s.tritte.forEach((x, k) => bodenwelle(c, x, 230 + k * 50, (t - TRITTE[k]) / 0.3)); bodenwelle(c, s.halt, 330, (t - LANDUNG) / 0.3); }
      shape(c, ell(p.x, 5 - TIEFE, 215 - p.hop * 2 - 30 * p.streck, 18), "rgba(8,30,30,.34)", null);
      if (t > ABGANG + 0.09) tempo(c, s.halt - hinten * 60, p.x + hinten * 150, 0.9 * (1 - smooth((t - DRAUSSEN - 0.02) / 0.08)));
      if (Math.abs(p.blick) < 0.8) bei(c, p.x, -TIEFE - p.hop, 0.1 * p.blick, 1.06 - 0.1 * Math.abs(p.blick), () => vorn(c, s, p), 0.86);
      else bei(c, p.x, -TIEFE, 0, p.breit, () => rex(c, s, p, t), p.hoch);
      if (a.calm) return;
      s.tritte.forEach((x, k) => wolke(c, x, 60 + k * 14, (t - TRITTE[k]) / 0.28, 1));
      wolke(c, s.halt + hinten * 90, 90, (t - LANDUNG + 0.05) / 0.26, hinten);
      for (let k = 0; k < 3; k++) wolke(c, s.halt - hinten * k * 190, 70, (t - ABGANG - 0.01 - k * 0.03) / 0.2, hinten);
    });
  },
  front(c, s) {
    const t = s.t, [von, nach, q] = abschnitt(s.bahn, t), x = mix(von[1], nach[1], q), y = mix(von[2], nach[2], q) - 4 * nach[3] * q * (1 - q), [bx, by] = s.stirn, treffer = (t - KOPFBALL) / 0.14;
    feld(c, s, () => {
      if (t > NETZ && t < NETZ + 0.34) netzbeule(c, s, t - NETZ);
      if (t > ABFLUG && t < NETZ + 0.1) {   // Schweif des Balls, zieht sich nach dem Einschlag nach
        const k = clamp((t - NETZ) / 0.1, 0, 1), n = Math.hypot(x - bx, y - by) || 1, nx = (by - y) / n, ny = (x - bx) / n;
        for (const [w, col] of [[31, INK], [25, s.col], [12, "#fff"]]) shape(c, poly([[mix(bx, x, k), mix(by, y, k)], [x + nx * w, y + ny * w], [x - nx * w, y - ny * w]]), col, null);
      }
      if (treffer > 0 && treffer < 1) bei(c, bx - 16, by - 16, 0.2, back(treffer * 4) * (1 - smooth((treffer - 0.55) / 0.45)), () => {
        shape(c, star(0, 0, 44, 80, 10), "#fff", INK, L); shape(c, star(0, 0, 32, 58, 10), s.col, null);
      });
      const druck = t < KOPFBALL || t > NETZ ? null : { k: t < ABFLUG ? 0.84 : 1.3, ang: Math.atan2(BEULE[1] - by, BEULE[0] - bx) };
      drawBall(c, s.skin, x, y, 28, -Math.min(t, NETZ + 0.36) * 9, s.deck, druck, { t });
      if (t < LANDUNG || t > ABGANG - 0.03) return;
      const p = lage(s, t), r = 62 / s.gr, kopf = [s.xGegner, (hub(t) - 76) / s.gr], v = Math.sign(p.breit), [zx, zy] = zunge(c, p, kopf, r, t);
      bei(c, p.x, -TIEFE, 0, p.breit, () => bei(c, 0, p.y - HUEFTE, p.neig, 1, () => bei(c, p.kx, p.ky, p.kopf, KOPFMASS, () => oberkopf(c, false))));   // die Zunge kommt unter dem Oberkiefer hervor
      const spritz = clamp((t - LECKT) / 0.14, 0, 1);
      if (spritz % 1) for (const [dx, dy] of [[1.3, 0.1], [1.15, -0.7], [0.75, 0.9]]) {
        tropfen(c, zx + v * r * dx * (0.5 + 0.6 * spritz), zy + r * dy * (0.4 + 0.8 * spritz), 12 * Math.sin(Math.PI * spritz) + 1);
      }
      if (t < OBEN + 0.02 || t > ZIEHT_EIN + 0.02) return;
      const haar = kopf[1] - r * mix(0.6, 1.6, smooth((t - LECKT - 0.07) / 0.13)), fall = 90 * ((t - OBEN) / (ZIEHT_EIN - OBEN)) ** 2;
      faden(c, [zx + v * 8, zy + r * 0.42], [kopf[0] + v * r * 0.3, haar], r * 0.13); faden(c, [zx - v * 8, zy + r * 0.46], [kopf[0] - v * r * 0.1, haar], r * 0.24);
      for (const [dx, dy, g] of [[1.55, -2.55, 0.3], [-1.2, -1.85, 0.34]]) tropfen(c, kopf[0] + v * dx * r, kopf[1] + dy * r + fall, r * g);
    });
  },
};
