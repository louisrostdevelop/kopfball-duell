// High Five mit sich selbst: Beide Arme kommen hinter dem Kopf hervor, holen weit aus und klatschen ab, später noch ein kleiner Klaps
import { INK, TAU, aufkleber, back, bei, blit, box, clamp, figurKopf, fuellen, huegel, layer, linienLagen, mix, shade, smooth, star, zeitkurve } from "../../zeichnen.js";

const KLATSCH = 0.6, KLAPS = 1.42;          // Zeitpunkte der beiden Treffer
const TREFF_X = 0.6, TREFF_Y = -0.43;       // Mitte des Klatschens, in Kopfradien neben und über der Kopfmitte
const HAND_R = 0.72, KOPF_R = 0.76, KOPF_X = -0.52;
const ROT = { name: "rot", hand: "#ff5a4f", bund: "#ffd23b", arm: "#d93636" }, BLAU = { name: "blau", hand: "#25b9ee", bund: "#ffffff", arm: "#3553d8" };

/** Finger als Kapsel vom Fuß (x, y) aus, um a geneigt; dick = halbe Breite */
const kapsel = (x, y, lang, a, dick) => c => {
  const sx = Math.cos(a) * dick, sy = Math.sin(a) * dick, ex = x + Math.sin(a) * lang, ey = y - Math.cos(a) * lang;
  c.moveTo(x - sx, y - sy); c.lineTo(ex - sx, ey - sy); c.arc(ex, ey, dick, Math.PI + a, TAU + a); c.lineTo(x + sx, y + sy); c.closePath();
};
const FINGER = [[-0.27, 0.3], [-0.09, 0.4], [0.09, 0.38], [0.27, 0.25]];   // Fuß und Länge je Finger
const HANDFLAECHE = box(-0.38, -0.68, 0.76, 0.72, [0.1, 0.1, 0.26, 0.26]), BUND = box(-0.34, -0.03, 0.68, 0.2, 0.08);

/** Hand mit Bund, Handgelenk bei (0, 0), Daumen links; spreiz = wie weit die Finger auseinander stehen */
const hand = (farben, spreiz) => layer(`highfive-${farben.name}-${spreiz}`, -1, -1.35, 0.8, 0.4, c => {
  const finger = FINGER.map(([x, lang]) => kapsel(x, -0.58, lang, x * spreiz, 0.1)), daumen = kapsel(-0.24, -0.2, 0.42, -0.9 - 0.2 * spreiz, 0.125);
  aufkleber(c, [[BUND, farben.bund]], 0.085);
  linienLagen(c, q => [daumen, ...finger, HANDFLAECHE].forEach(teil => teil(q)), [0.27, "#fff"], [0.17, INK]);
  for (const teil of finger) { c.beginPath(); teil(c); fuellen(c, farben.hand, 0.05); }
  c.beginPath(); daumen(c); HANDFLAECHE(c); fuellen(c, farben.hand, 0);
  c.beginPath(); BUND(c); fuellen(c, farben.bund, 0.085);
  linienLagen(c, q => { q.moveTo(-0.3, -0.42); q.quadraticCurveTo(-0.08, -0.34, -0.1, -0.1); }, [0.055, shade(farben.hand, -0.4)]);
  linienLagen(c, q => { q.moveTo(0.29, -0.5); q.lineTo(0.29, -0.2); }, [0.08, shade(farben.hand, -0.18)]);
}, 80);
const knallstern = () => layer("highfive-knall", -1.2, -1.2, 1.2, 1.2, c => {
  aufkleber(c, [[star(0, 0, 0.7, 1, 11), "#ffc91f"]], 0.085); c.beginPath(); star(0, 0, 0.54, 0.79, 11)(c); fuellen(c, "#fff6b0", 0);
}, 70);
/** Knallstern hinter den Händen, u = Sekunden seit dem Treffer */
function knall(c, u, gross) {
  const s = u < 0 ? 0 : gross * back((u + 0.03) / 0.12) * smooth((0.42 - u) / 0.16);
  if (s > 0.05) bei(c, TREFF_X, TREFF_Y, u * 0.4, s, () => blit(c, knallstern()));
}
/** Tempostriche außen hinter dem äußeren Handschuh bei (x, y), da = 0..1 */
function tempo(c, x, y, da) {
  if (da < 0.05) return;
  linienLagen(c, q => {
    for (const [dx, dy, lang] of [[-0.02, -1.02, 0.2], [0.2, -0.94, 0.28], [0.4, -0.8, 0.2]]) { q.moveTo(x + dx, y + dy); q.lineTo(x + dx + lang * 0.5 * da, y + dy - lang * da); }
  }, [0.22 * da, "#fff"], [0.1 * da, "#3553d8"]);
}

export default (_c, p, r, k, e, t, schuh) => {
  const d = p.dir, u = k - KLATSCH, u2 = k - KLAPS, froh = u > 0, geh = clamp((2.14 - k) * 9, 0, 1), weg = k > 0.03 && k < 2.16;
  // 0 = Hände aufeinander, 1 = weit ausgeholt
  const offen = zeitkurve(k, [[0.08, 0.7], [0.36, 1], [0.48, 1.05], [KLATSCH, 0], [0.72, 0], [0.92, 0.5], [1.24, 0.6],
    [KLAPS, 0], [1.54, 0], [1.7, 0.1], [2, 0.05], [2.14, 0.4]]);
  const stauch = huegel(u, -0.02, 0.14) + 0.5 * huegel(u2, -0.02, 0.14), schmerz = huegel(k, 0.76, 1.24);
  const kopfR = zeitkurve(k, [[0.02, 1], [0.16, KOPF_R], [2.04, KOPF_R], [2.16, 1]]), rein = back((k - 0.04) / 0.2) * geh;
  const duck = zeitkurve(k, [[0.2, 0], [0.42, 1], [0.5, 1], [KLATSCH, -0.8], [0.8, 0], [1.2, 0.3], [KLAPS, -0.5], [1.6, 0]]), sy = 1 - 0.08 * duck;
  const hops = u2 > 0.2 ? Math.abs(Math.sin((u2 - 0.2) * 9)) * geh * 0.08 : 0, mood = froh ? "happy" : k > 0.26 ? "angry" : "";
  const kopfX = KOPF_X * (1 - kopfR) / (1 - KOPF_R), dreh = froh ? 0.05 * Math.sin(u * 8) * geh : -0.05 * duck;
  /** seite -1: innere Hand, holt unten aus; 1: äußere Hand, holt oben aus. Beim Treffer lehnen beide wie ein Dach aneinander. [x, y, Drehung] des Handgelenks */
  const gelenk = seite => [TREFF_X + seite * (0.38 + (seite < 0 ? 0.06 : 0.12) * offen), TREFF_Y + 0.5 - hops + (seite < 0 ? 0.84 : -0.18) * offen,
    -seite * (0.3 + (seite < 0 ? 0.12 : -0.15) * offen) + schmerz * Math.sin(k * 34 + seite) * 0.16];
  /** Ärmel von der Schulter hinter dem Kopf über den Ellbogen ins Handgelenk */
  const zeichneArm = (c, seite, farben) => {
    const [x, y, rot] = gelenk(seite), vonX = kopfX + 0.35, vonY = 0.62 - hops, ziel = q => [x - Math.sin(rot) * q, y + Math.cos(rot) * q];
    const [hx, hy] = ziel(0.05), [ex, ey] = ziel(0.62);
    linienLagen(c, q => { q.moveTo(vonX, vonY); q.quadraticCurveTo(mix(vonX, ex, rein), mix(vonY, ey, rein), mix(vonX, hx, rein), mix(vonY, hy, rein)); },
      [0.5, "#fff"], [0.37, INK], [0.24, farben.arm]);
  };
  const zeichneHand = (c, seite, farben) => {
    const [x, y, rot] = gelenk(seite), gross = HAND_R * rein;
    if (seite > 0 && !froh) tempo(c, x, y, smooth((k - 0.1) / 0.1) * smooth((KLATSCH - k) / 0.06));
    bei(c, x, y, rot, -seite * gross * (1 - 0.12 * stauch), () => blit(c, hand(farben, froh ? 0.8 : 0.4)), gross * (1 + 0.08 * stauch));
  };
  return {
    weg, mood, sc: kopfR,
    front: c => {
      if (!weg) return;
      c.translate(p.x, p.y); c.scale(r, r); c.lineCap = c.lineJoin = "round";
      c.save(); c.scale(d, 1); knall(c, u, 0.92); knall(c, u2, 0.84); if (rein > 0.03) { zeichneArm(c, 1, BLAU); zeichneArm(c, -1, ROT); } c.restore();
      figurKopf(c, p, d * kopfX, 1 - kopfR * sy - hops, kopfR, d * dreh, 2 - sy, sy, { mood, t, look: d > 0 ? -0.5 : Math.PI + 0.5 });
      c.save(); c.scale(d, 1); if (rein > 0.03) { zeichneHand(c, -1, ROT); zeichneHand(c, 1, BLAU); } c.restore();
      c.scale(1 / r, 1 / r); schuh(c, d * (kopfX - 0.1) * r, (1.25 - hops) * r, r * 0.296, d, 0);
    },
  };
};
