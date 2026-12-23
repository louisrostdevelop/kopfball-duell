// Zahnrad: Um das Kupferrohr dreht sich ein großes Messingrad, der Druck steigt, bis die Dampfpfeife ihren Hebel zieht und Dampf ablässt
import {
  bei, box, circ, clamp, ell, eo, INK, mix, poly, rahmenFuell, rahmenPunkt, rahmenRand, rahmenRaum, rahmenTeile, rahmenVerlauf, shade, shape, smooth, strich, TAU,
} from "../../zeichnen.js";

const PI = Math.PI, TAKT = 4.4, MESSING = "#ffc933", KUPFER = "#ff8a4a", TUERKIS = "#2fdcc8";
const DUNKEL = { [MESSING]: "#e08a12", [KUPFER]: "#b8442a", [TUERKIS]: "#128a88" };
const ZAEHNE = 14, FUSS = 1.28, KOPF = 1.47, ROHR = [0.97, 1.09];
const metall = (c, x, y, r, farbe) => rahmenVerlauf(c, x - r, y - r, x + r, y + r, shade(farbe, 0.5), farbe, DUNKEL[farbe]);

// ---------- Rad und Rohr: liegen hinter dem Kopf, damit Haare und Hüte ganz davor stehen; ein türkiser Zahn macht die Drehung sichtbar ----------
const zahn = k => [[-0.145, FUSS], [-0.095, KOPF], [0.095, KOPF], [0.145, FUSS]].map(([d, R]) => rahmenPunkt((k + 0.5) * TAU / ZAEHNE + d, R));
const RAD = poly(Array.from({ length: ZAEHNE }, (_, k) => zahn(k)).flat()), MERKZAHN = poly(zahn(9));
function rad(c, dreh, lw) {
  const gold = metall(c, 0, 0, 1, MESSING);
  bei(c, 0, 0, dreh, 1, () => {
    rahmenRand(c, lw, [RAD], 4, 1.9);
    c.beginPath(); RAD(c); c.rotate(-dreh); rahmenFuell(c, gold); c.rotate(dreh); // das Licht dreht sich nicht mit
    shape(c, MERKZAHN, TUERKIS, INK, lw * 0.8);
    for (let k = 0; k < ZAEHNE; k += 2) shape(c, ell(...rahmenPunkt(k * TAU / ZAEHNE, 1.21), 0.045), "#5f2614", null);
  });
}
function rohr(c, lw) {
  const mitte = (ROHR[0] + ROHR[1]) / 2, breit = ROHR[1] - ROHR[0], zug = (breite, farbe) => { circ(c, 0, 0, mitte); strich(c, breite, farbe); };
  zug(breit + lw * 1.9, INK); zug(breit, metall(c, 0, 0, 0.8, KUPFER));
  c.beginPath(); c.arc(0, 0, mitte + 0.015, PI * 1.03, PI * 1.36); strich(c, 0.04, "#ffe6cf");
}
// ---------- Druckanzeige unten rechts, sitzt außen auf dem Rad ----------
function anzeige(c, druck, t, lw) {
  const [x, y] = rahmenPunkt(0.78, 1.42), winkel = v => PI * (0.8 + v * 1.4);
  rahmenTeile(c, lw, [[ell(x, y, 0.38), metall(c, x, y, 0.27, TUERKIS)]], 4);
  shape(c, ell(x, y, 0.27), "#fffaf0", INK, lw);
  c.lineCap = "butt";
  for (const [von, bis, farbe] of [[0, 0.6, "#35c46a"], [0.6, 1, "#ff4056"]]) { c.beginPath(); c.arc(x, y, 0.195, winkel(von), winkel(bis)); strich(c, 0.09, farbe); }
  c.lineCap = "round";
  const w = winkel(druck + (druck > 0.8 ? Math.sin(t * 26) * 0.03 : 0)), [zx, zy] = rahmenPunkt(w, 0.19);
  c.beginPath(); c.moveTo(x - zx * 0.25, y - zy * 0.25); c.lineTo(x + zx, y + zy); strich(c, 0.065, INK); circ(c, x, y, 0.06); rahmenFuell(c, INK);
  c.beginPath(); c.arc(x, y, 0.325, PI * 1.05, PI * 1.45); strich(c, 0.045, "#dffffa");
}
// ---------- Dampfpfeife aus Kupfer: Flansch, schlankes Rohr, Schlitz, Glocke mit Knopf; rechts zieht der kurze Hebel nach unten ----------
function pfeife(c, zug, t, lw) {
  bei(c, 0, -1.3, Math.sin(t * 26) * 0.02 * zug, 1, () => {
    const gelenk = [0.1, -0.2], griff = [0.36, mix(-0.38, -0.08, zug)];
    const rund = (x, y, b, h, farbe, ecken) => [box(x - b / 2, y, b, h, ecken), metall(c, x, y + h / 2, b * 0.6, farbe)];
    const arm = k => { k.moveTo(...gelenk); k.lineTo(...griff); };
    shape(c, arm, null, "#fff", 0.1 + lw * 4); shape(c, ell(...griff, 0.08), null, "#fff", lw * 4);
    rahmenTeile(c, lw, [
      rund(0, -0.68, 0.1, 0.12, MESSING, 0.05), rund(0, -0.4, 0.2, 0.4, KUPFER, 0.02),
      rund(0, -0.61, 0.32, 0.24, KUPFER, [0.13, 0.13, 0.02, 0.02]), rund(0, -0.1, 0.42, 0.13, MESSING, 0.04),
    ], 4);
    shape(c, box(-0.13, -0.37, 0.26, 0.08, 0.01), "#3d1610", INK, lw * 0.8);
    c.beginPath(); c.moveTo(-0.08, -0.45); c.lineTo(-0.08, -0.51); strich(c, 0.045, "#ffe6cf");
    shape(c, arm, null, INK, 0.1 + lw * 1.7); shape(c, arm, null, "#cfd8ea", 0.1); shape(c, ell(...griff, 0.08), "#ff4056", INK, lw);
  });
}
/** Drei Wolken steigen nacheinander schräg nach links aus dem Schlitz, jede größer als die vorige, und lösen sich oben auf */
const BALLEN = [[-0.55, 0.15, 0.6], [0.5, 0.2, 0.62], [0, -0.3, 0.72], [0.05, 0.25, 0.6]];
function dampf(c, seit) {
  for (const i of [2, 1, 0]) {
    const k = (seit - i * 0.3) / 1.25; if (k <= 0 || k >= 1) continue;
    const weg = eo(k), s = (0.1 + 0.05 * i + 0.1 * weg) * smooth(k / 0.12), x = -0.16 - (0.62 - i * 0.06) * weg, y = -1.63 - 0.3 * weg ** 1.5;
    const fort = smooth((k - 0.5) / 0.5); // zuerst verblasst die Kante, dann die Wolke
    c.save(); c.globalAlpha *= 1 - fort ** 2;
    for (const [mehr, farbe] of [[0.032, shade("#5f76b4", Math.min(1, fort * 1.6))], [0, "#f4f9ff"]]) {
      c.beginPath(); for (const [dx, dy, q] of BALLEN) { const R = s * q + mehr; c.moveTo(x + dx * s + R, y + dy * s); c.arc(x + dx * s, y + dy * s, R, 0, TAU); }
      rahmenFuell(c, farbe);
    }
    c.restore();
  }
}

export default (ctx, f, x, y, r, t, lwAussen, ebene) => rahmenRaum(ctx, x, y, r, lwAussen, lw => {
  // Takt 4,4 s: Druck steigt bis 2,5, dann zieht der Hebel und Dampf entweicht
  const z = t ?? 3.2, u = z % TAKT, seit = u - 2.5, zug = smooth(seit / 0.12) * (1 - smooth((seit - 0.75) / 0.2));
  if (ebene === "back") { rad(ctx, z * 0.42, lw); rohr(ctx, lw); return; }
  const druck = seit < 0 ? 0.04 + 0.94 * smooth(u / 2.5) : 0.98 - 0.94 * smooth(clamp(seit / 0.85, 0, 1));
  anzeige(ctx, druck, z, lw); dampf(ctx, seit); pfeife(ctx, zug, z, lw);
});
