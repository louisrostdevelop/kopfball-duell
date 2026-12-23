// Schmelzeis: Die Eiskugel sackt unter ihrer Waffel zusammen, gerät in Panik und schnappt wieder hoch (Schleife 2 s)
import { TAU, bei, gesichtAuge, gesichtFlaeche, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, huegel, mix, rahmenVerlauf, zeitkurve } from "../../zeichnen.js";

const TUETE = gesichtPfad("M-.32 .02L-.05 -.4Q0 -.46 .05 -.4L.32 .02Q0 .12 -.32 .02Z");
const WAFFEL = gesichtPfad("M-.4 -.18L0 .2M-.26 -.42L.3 .14M.4 -.18L0 .2M.26 -.42L-.3 .14");
const STREUSEL = gesichtPfad("M-.055 0H.055");
const MUND = gesichtPfad("M-.25 .07Q-.17 -.01 -.09 .06T.08 .05Q.18 .01 .24 -.1M.17 -.14Q.27 -.13 .31 -.04");
const EISFARBEN = ["#d2fff8", "#5fe6da", "#2cc4c4"], ROSA = "#ff5fa2", GELB = "#ffd62e";

/** Umriss: runde Kugel, die unten offen in ihre Pfütze läuft. m = 0 fest … 1 geschmolzen, oben = Scheitel, wabern = Pfützenrand */
function eisPfad(m, oben, wabern) {
  const b = 0.56 + 0.12 * m, seite = oben + 0.5 - 0.08 * m, hals = 0.42 + 0.26 * m, ansatz = 0.45 + 0.08 * m;
  const w = 0.66 + 0.22 * m, links = -w - wabern, rechts = w - wabern, x = v => v * w;
  return gesichtPfad(`M0 ${oben}C${b * 0.62} ${oben} ${b} ${oben + 0.22} ${b} ${seite}C${b} ${seite + 0.2} ${hals} ${ansatz - 0.1} ${hals} ${ansatz}
    C${hals + 0.05} ${ansatz + 0.06} ${rechts} .46 ${rechts} .61C${rechts} .74 ${x(0.76)} .69 ${x(0.62)} .74C${x(0.48)} .82 ${x(0.36)} .84 ${x(0.19)} .8
    C${x(0.05)} .77 ${x(-0.12)} .8 ${x(-0.24)} .82C${x(-0.43)} .85 ${x(-0.52)} .74 ${x(-0.67)} .74C${x(-0.83)} .74 ${links} .72 ${links} .6
    C${links} .46 ${-hals - 0.05} ${ansatz + 0.06} ${-hals} ${ansatz}C${-hals} ${ansatz - 0.1} ${-b} ${seite + 0.2} ${-b} ${seite}C${-b} ${oben + 0.22} ${-b * 0.62} ${oben} 0 ${oben}Z`);
}
const streusel = (c, x, y, w, col) => bei(c, x, y, w, 1, () => { gesichtLinie(c, STREUSEL, 0.13); gesichtLinie(c, STREUSEL, 0.07, col); });

function eis(c, pfad, m, oben, u) {
  gesichtFlaeche(c, pfad, rahmenVerlauf(c, -0.3, oben, 0.3, 0.8, ...EISFARBEN));
  gesichtInnen(c, pfad, () => {
    gesichtFlaeche(c, gesichtPfad(`M.66 ${oben + 0.2}C.5 ${mix(0.2, 0.46, m)} .3 ${mix(0.42, 0.56, m)} -.3 ${mix(0.5, 0.6, m)}C.1 .62 .3 .58 .56 .54Z`),
      "rgba(0,110,130,.28)");
    for (const [x, b, v] of [[-0.42, 0.12, 0], [0.4, 0.1, 0.5]]) {
      gesichtLinie(c, gesichtPfad(`M${x} ${oben + 0.6 - 0.2 * m}V${0.52 + 0.17 * huegel((u * 2 + v) % 1)}`), b, "#b4fbf1");
    }
    gesichtLinie(c, gesichtPfad("M-.72 .6Q-.62 .56 -.54 .6M.6 .6Q.68 .56 .76 .6"), 0.055, "#fff");
  });
  gesichtLinie(c, gesichtPfad(`M-.43 ${oben + 0.5 - 0.16 * m}Q-.45 ${oben + 0.31 - 0.1 * m} -.33 ${oben + 0.17 - 0.04 * m}`), 0.085, "#fff");
}
/** Verlegenes Schiefmaul; je flacher das Eis, desto größer die Augen und kleiner die Pupillen, der Blick weicht zur Seite aus */
function gesicht(c, m, oben, zittern) {
  const y = oben + 0.5 - 0.14 * m, pupille = 0.54 - 0.2 * m, s = 0.2 + 0.07 * m;
  gesichtAuge(c, -0.22 - 0.24 * m, y + 0.04 * m, s, -0.16 - 0.1 * m, -0.1 - 0.12 * m, pupille, true);
  gesichtAuge(c, 0.2 - 0.09 * m, y - 0.02 * m, s, -0.24 - 0.08 * m, -0.1 - 0.12 * m, pupille, true);
  for (const x of [-0.42 - 0.2 * m, 0.36 - 0.02 * m]) gesichtFlaeche(c, k => k.ellipse(x, y + 0.24 + 0.04 * m, 0.1, 0.06, 0, 0, TAU), "#ff7fae", 0.85);
  bei(c, zittern - 0.02 - 0.13 * m, y + 0.34 + 0.02 * m, 0.12 * m, 0.95 + 0.05 * m, () => gesichtLinie(c, MUND, 0.09));
}

export default (c, r, t = 0.5) => {
  const u = t / 2 % 1, m = zeitkurve(u, [[0, 0.04], [0.24, 0.36], [0.58, 1], [0.76, 1], [0.84, 0], [1, 0.04]]);
  const streckt = zeitkurve(u, [[0.76, 0], [0.84, 1], [0.9, -0.5], [0.95, 0.2], [1, 0]]), oben = -0.44 + 0.34 * m - 0.1 * streckt;
  const tuete = [mix(0.08, 0.5, m), oben + 0.09 + 0.06 * m, mix(0.16, 0.8, m) - 0.2 * streckt];
  c.save(); c.scale(r * 0.98, r * 0.98); c.lineJoin = c.lineCap = "round";
  c.translate(0, 0.04 - 0.14 * m);
  const pfad = eisPfad(m, oben, 0.02 * Math.sin(u * TAU * 2)), [x, y, w] = tuete;
  bei(c, x, y, w, 1, () => gesichtLinie(c, TUETE, 0.28, "#fff")); gesichtRand(c, [pfad]); bei(c, x, y, w, 1, () => gesichtLinie(c, TUETE, 0.14));
  eis(c, pfad, m, oben, u);
  streusel(c, -0.24 + 0.08 * m, oben + 0.13 + 0.01 * m, -0.5, ROSA); streusel(c, mix(0.42, 0.38, m), oben + 0.42 + 0.07 * m, 1.2, GELB);
  streusel(c, mix(-0.4, -0.64, m), 0.66, 0.4, GELB); streusel(c, mix(0.3, 0.24, m), 0.72, -0.3, ROSA);
  gesicht(c, m, oben, m > 0.9 ? 0.014 * Math.sin(t * TAU * 6) : 0);
  bei(c, x, y, w, 1, () => {
    gesichtFlaeche(c, TUETE, rahmenVerlauf(c, -0.3, 0, 0.3, 0, "#ffd07a", "#f09a35", "#b9601a"));
    gesichtInnen(c, TUETE, () => gesichtLinie(c, WAFFEL, 0.045, "#a04f16")); gesichtLinie(c, TUETE);
  });
  c.restore();
};
