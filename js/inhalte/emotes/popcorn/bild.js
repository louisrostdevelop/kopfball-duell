// Popcorn: Kino im Sessel mit 3D-Brille, beim Schreck quellen die Augen heraus, Popcorn fliegt, die Riesenflocke landet im Mund.
// Maße in Kopfradien: Boden = 0, +x = Blickrichtung
import { HR, INK, TAU, amBoden, aufkleber, back, bei, blit, box, clamp, ell, eo, figurKopf, huegel, inside, layer, mix, poly, shape, smooth } from "../../zeichnen.js";

const LW = 0.075, ROT = "#ff3b45", GOLD = "#ffc93c", CREME = "#fff8e0", SESSEL = "#d8324a", POLSTER = "#ff7d86";
const SCHRECK = 0.92, FANG = 1.6, HAPPEN = [0.48, 0.75], TUETE_X = 1.05;   // Zeitpunkte: Knall im Film, Riesenflocke im Mund, zwei Häppchen
// Flocken beim Schreck: Landepunkt x, Bogenhöhe über der Tüte, Größe, Flugdauer, fällt hinter die Lehne
const FLUG = [[-1, 0.2, 0.25, 0.6, true], [-0.2, 0.32, 0.29, 0.5, true], [0.85, 0.28, 0.21, 0.46, false], [1.18, 0.1, 0.24, 0.4, false]];
const BAUSCH = [[-0.52, 0.1, 0.5], [0, -0.48, 0.56], [0.52, 0.02, 0.5], [0.04, 0.42, 0.5]];

function flocke(c, x, y, s, dreh = 0) {
  if (s < 0.02) return;
  bei(c, x, y, dreh, s, () => {
    for (const [farbe, mehr, hoch] of [["#fff", 0.1 / s, 0], [INK, 0.05 / s, 0], ["#f5cd68", 0, 0], [CREME, -0.1, 0.09]]) {
      shape(c, () => { for (const [u, v, q] of BAUSCH) { c.moveTo(u, v); c.arc(u - hoch, v - hoch, q + mehr, 0, TAU); } }, farbe, null);
    }
    shape(c, ell(0.04, 0.06, 0.2, 0.13, 0.5), "#e39a2b", null);
  });
}
/** Gestreifte Tüte, unten Mitte im Ursprung; voll = Höhe des Bergs 0..1 */
function tuete(c, voll, dir) {
  const rand = Array.from({ length: 11 }, (_, i) => [-0.43 + 0.086 * i, -0.82 - (i % 2 ? 0.1 : 0)]), umriss = poly([[-0.3, 0], ...rand, [0.3, 0]]);
  const streifen = (a, b, farbe) => shape(c, poly([[0.43 * a, -1], [0.43 * b, -1], [0.3 * b, 0.1], [0.3 * a, 0.1]]), farbe, null);
  aufkleber(c, [[umriss, "#8f1226"]], LW, 2.9);
  for (const [x, y, s] of [[0, 0.3, 0.16], [-0.23, 0.14, 0.15], [0.24, 0.15, 0.15], [0.02, 0.08, 0.15]]) flocke(c, x, -0.82 - y * voll, s, x * 5);
  shape(c, umriss, "#fff", null);
  inside(c, umriss, () => { for (const a of [-1, -0.2, 0.6]) streifen(a, a + 0.4, ROT); streifen(dir * 0.45, dir, "rgba(10,18,48,.2)"); });
  shape(c, umriss, null, INK, LW);
}
/** Offener Mund (auf 0.1 bis 1.3) oder kauendes Grinsen mit v = -1..1 */
function mund(c, auf, v) {
  if (auf < 0.12) {
    shape(c, box(-0.18, 0.29 - 0.03 * v, 0.64, 0.27 + 0.06 * v, 0.12), "#fff", INK, 0.07);
    shape(c, () => { c.moveTo(-0.13, 0.41); c.quadraticCurveTo(0.14, 0.47 + v * 0.04, 0.41, 0.41); }, null, INK, 0.05); return;
  }
  const w = 0.2 + 0.13 * auf, h = 0.1 + 0.24 * auf, umriss = ell(0.14, 0.44 + 0.04 * auf, w, h);
  shape(c, umriss, "#7a1f2b", null);
  inside(c, umriss, () => { shape(c, ell(0.14, 0.46 + h, w * 0.8, h * 0.62), "#ff7a8a", null); shape(c, box(-0.3, 0.44 - h, 1, h * 0.42, 0), "#fff", null); });
  shape(c, umriss, null, INK, LW);
}
/** Dicke Backen links und rechts vom Mund */
function backen(c, voll, kauen) {
  for (const s of [-1, 1]) {
    const q = voll * (0.27 + 0.03 * Math.sin(kauen + s)), x = 0.14 + s * 0.5;
    shape(c, ell(x, 0.4, q * 0.8), "rgba(255,110,130,.55)", null);
    shape(c, () => c.arc(x, 0.4, q, s > 0 ? -1.1 : 1.7, s > 0 ? 1.45 : 4.25), null, INK, 0.065);
  }
}
/** Pappbrille; quell 0..1 = die Augen quellen aus den Gläsern, hoch = Pupillen nach oben */
function brille(c, quell, hoch) {
  aufkleber(c, [[box(-0.7, -0.32, 1.4, 0.64, 0.15), "#fff"]], LW, 2.9);
  for (const [x, farbe] of [[-0.32, ROT], [0.32, "#1fb8ff"]]) {
    shape(c, box(x - 0.25, -0.21, 0.5, 0.42, 0.09), farbe, INK, 0.055);
    shape(c, () => { c.moveTo(x - 0.07, -0.12); c.lineTo(x - 0.13, 0.1); }, null, "rgba(255,255,255,.8)", 0.09);
    if (quell > 0.05) bei(c, x * (1 + 0.1 * quell), 0, 0, quell, () => {
      shape(c, ell(0, 0, 0.37), farbe, INK, LW); shape(c, ell(0, 0, 0.27), "#fff", INK, 0.05);
      shape(c, ell(0.05 + 0.05 * hoch, -0.1 * hoch, 0.11), INK, null); shape(c, ell(0.01 + 0.05 * hoch, -0.04 - 0.1 * hoch, 0.04), "#fff", null);
    });
  }
}
function lehne(c) {
  const umriss = q => box(-1.42 + q, -2.42 + q, 2.36 - 2 * q, 2.42 - q, [0.62 - q, 0.62 - q, 0, 0]);
  aufkleber(c, [[umriss(0), GOLD]], LW, 2.9); shape(c, umriss(0.13), SESSEL, INK, 0.05); shape(c, umriss(0.26), POLSTER, null); shape(c, umriss(0.33), SESSEL, null);
  shape(c, ell(-0.29, -1.2, 0.9, 0.92), CREME, null);   // heller Hof: trennt dunkles Haar vom Sessel
}
/** Sitzkante, Armlehnen und auf der vorderen die Ablage für die Tüte */
function vorderteil(c) {
  shape(c, box(-1.2, -0.46, 1.95, 0.44, 0.15), SESSEL, INK, LW); shape(c, box(-1.05, -0.39, 1.65, 0.09, 0.045), POLSTER, null);
  for (const x of [-1.2, 0.92]) {
    aufkleber(c, [[() => { c.moveTo(x - 0.2, 0); c.lineTo(x - 0.2, -0.62); c.arc(x, -0.7, 0.24, 2.5, TAU + 0.64); c.lineTo(x + 0.2, 0); c.closePath(); }, SESSEL]], LW, 2.9);
    shape(c, ell(x, -0.7, 0.12), GOLD, INK, 0.05);
  }
  aufkleber(c, [[box(0.64, -0.98, 0.84, 0.2, 0.1), GOLD]], LW, 2.9);
}
/** Popcorn, das beim Schreck aus der Tüte fliegt, s = Sekunden seitdem; hinten = nur die Flocken, die gerade hinter der Figur sind */
function wurf(c, s, ende, hinten) {
  FLUG.forEach(([ziel, h, g, dauer, dahinter], i) => {
    const u = clamp(s / dauer, 0, 1), a = 2 * h + 2 * Math.sqrt(h * h + 1.75 * h);   // von y = -1.85 auf den Boden
    if (s > 0 && !(dahinter && u > 0.8) && hinten === (dahinter && u > 0.42)) flocke(c, mix(TUETE_X, ziel, u ** 0.6), -1.85 - a * u + (1.7 + a) * u * u,
      g * smooth(u * 9) * ende, i + u * (i % 2 ? 4 : -4));
  });
}
/** Flocke der Größe g auf dem Weg u = 0..1 in den Mund: von vorn oben, nie über die Augen */
function happen(c, mundX, mundY, u, g) {
  if (u > 0 && u < 1) flocke(c, mix(0.64, mundX, u ** 3), mix(-2.2, mundY, Math.sin(u * Math.PI / 2)), g * smooth(u * 8) * (1 - 0.35 * smooth(u * 5 - 4)), u * 5);
}

export default (_c, p, r, k, _e, t, schuh) => {
  const s = k - SCHRECK, ende = smooth((2.2 - k) * 5), sitz = smooth(k / 0.18) * ende, hop = huegel(s, 0, 0.4), kauen = k * 26;
  const schreck = smooth(s / 0.05) * smooth((1.34 - k) / 0.1), warten = smooth((k - 1.3) / 0.1) * smooth((FANG + 0.03 - k) / 0.05);
  const voll = smooth((k - FANG) / 0.07) * smooth((2.04 - k) / 0.1), biss = huegel(k, FANG, FANG + 0.14), kaut = (k > HAPPEN[0] && s < 0) || voll > 0.5;
  const mundAuf = Math.max(schreck * 1.2, warten * 1.25, ...HAPPEN.map(h => 0.75 * huegel(k, h - 0.13, h + 0.07)));
  const quell = back(s / 0.12) * smooth((FANG + 0.2 - k) / 0.12), brilleDa = back((k - 0.06) / 0.2) * smooth((2.08 - k) / 0.07);
  const gr = mix(1, 0.76, sitz), x = -0.29 * sitz, y = -0.42 * sitz - 0.15 * hop, rot = 0.03 * voll * Math.sin(kauen / 2) - 0.13 * schreck - 0.24 * warten;
  const breit = 1 - 0.04 * hop + 0.09 * biss + 0.05 * voll, hoch = 1 + 0.06 * hop - 0.1 * biss + (kaut ? 0.02 * Math.sin(kauen) : 0);
  const mundOrt = [x + gr * (0.14 * Math.cos(rot) - 0.44 * Math.sin(rot)), y - gr + gr * 0.44 * Math.cos(rot)];

  const versenkt = (c, fn) => inside(c, box(-2.5, -4, 5, 4.06, 0), () => { c.translate(0, 2.7 * (1 - eo(k / 0.22) * ende)); fn(); });
  const ebene = (name, x0, y0, x1, y1, fn) => layer("popcorn-" + name, x0, y0, x1, y1, fn, HR * 1.5);   // feste Schärfe: reicht auch für den Riesenkopf
  const zeichne = c => {
    const fuellung = s > 0 ? 0.25 : 0.9;
    c.scale(p.dir, 1); c.translate(-0.04 * sitz, 0);
    shape(c, ell(0, 0.02, 1.5 * sitz, 0.09), "rgba(0,0,20,.28)", null);
    versenkt(c, () => blit(c, ebene("lehne", -1.65, -2.6, 1.15, 0.2, lehne))); wurf(c, s, ende, true);
    bei(c, x, y - gr, rot, gr * breit, () => {
      figurKopf(c, p, 0, 0, 1, 0, p.dir, 1, { mood: k > 2.06 ? "happy" : "", t });
      if (voll > 0.05) backen(c, voll, kauen);
      if (mundAuf > 0.12 || kaut) mund(c, mundAuf, Math.sin(kauen));
      if (brilleDa > 0.02) bei(c, 0.14, -0.06, -0.06 * hop, brilleDa, () => brille(c, quell, warten));
    }, gr * hoch);
    versenkt(c, () => blit(c, ebene("vorn", -1.65, -1.2, 1.7, 0.2, vorderteil)));
    bei(c, mix(0.26, -0.3, sitz), -0.24 * gr - 0.16 * hop, 0.1 * sitz * Math.sin(k * 6) - 0.35 * hop, p.dir * gr / r,
      () => schuh(c, 0, 0, r * 16 / 54, p.dir, 0), gr / r);
    versenkt(c, () => bei(c, TUETE_X, -0.98 - 0.2 * hop, 0.1 * hop, 1,
      () => blit(c, ebene(`tuete${fuellung}${p.dir}`, -0.65, -1.5, 0.65, 0.2, b => tuete(b, fuellung, p.dir)))));
    for (const h of HAPPEN) happen(c, ...mundOrt, 1 - (h - k) / 0.27, 0.19);
    wurf(c, s, ende, false); happen(c, ...mundOrt, 1 - (FANG - k) / 0.3, 0.31);
  };
  return { weg: true, back: c => amBoden(c, p, r, zeichne) };
};
