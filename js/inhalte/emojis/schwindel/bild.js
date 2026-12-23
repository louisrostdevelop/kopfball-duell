// Wirbelkreisel: Der Brummkreisel saust los, eiert immer wilder, kippt um, sieht Sterne und springt wieder auf (Schleife 2 s)
import { TAU, bei, ell, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, huegel, rahmenVerlauf, star, zeitkurve } from "../../zeichnen.js";

const GRIFF = gesichtPfad("M-.09 -.5V-.89Q-.09 -.98 0 -.98T.09 -.89V-.5Z");
const KOERPER = gesichtPfad("M0 -.6C.5 -.6 .82 -.34 .82 .16C.76 .46 .4 .58 .14 .66H-.14C-.4 .58 -.76 .46 -.82 .16C-.82 -.34 -.5 -.6 0 -.6Z");
// Ring von schräg oben: ragt weit über den Körper und ist vorn nach unten gewölbt
const RING = gesichtPfad("M-.86 .1Q0 .5 .86 .1Q.97 .1 .97 .2Q.97 .29 .88 .33Q0 .72 -.88 .33Q-.97 .29 -.97 .2Q-.97 .1 -.86 .1Z");
const SPITZE = gesichtPfad("M-.14 .6H.14L.045 .97Q0 1.02 -.045 .97Z");
const TEILE = [GRIFF, SPITZE, KOERPER, RING];
const MUND = gesichtPfad("M-.19 .2Q-.09 .1 0 .19T.19 .18"), ZUNGE = gesichtPfad("M-.02 .19Q.07 .25 .16 .19V.36Q.15 .46 .07 .46T-.02 .36Z");

/** Felder, die um den Körper laufen, als ein Pfad: form(x0, x1) mit den Seiten -1..1; vorn anzahl Felder und ebenso viele Lücken */
function rundum(anzahl, drehung, form) {
  let pfad = "";
  for (let i = -1; i < anzahl; i++) {
    const a = (i + drehung % 1) * TAU / 2 / anzahl - TAU / 4, b = a + TAU / 4 / anzahl;
    if (b > -TAU / 4) pfad += form(Math.sin(Math.max(a, -TAU / 4)), Math.sin(Math.min(b, TAU / 4)));
  }
  return gesichtPfad(pfad);
}
function spirale(c, x, w, sinn) {
  const s = 0.29, y = -0.2;
  gesichtForm(c, ell(x, y, s), "#fff", 0.06);
  gesichtLinie(c, gesichtPfad(p => {
    for (let i = 0; i <= 18; i++) { const a = sinn * (i / 18 * 1.3 * TAU - w), q = s * 0.66 * i / 18; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  }), s * 0.27);
}
function kreisel(c, drehung, augenwinkel, zunge) {
  gesichtRand(c, TEILE, 0.24, 0.12);
  gesichtForm(c, GRIFF, rahmenVerlauf(c, -0.07, 0, 0.07, 0, "#ffe98a", "#f59a1c"));
  gesichtForm(c, SPITZE, rahmenVerlauf(c, -0.13, 0, 0.13, 0, "#f4f8ff", "#b4c2dc", "#6f7fa3"));
  gesichtFlaeche(c, KOERPER, rahmenVerlauf(c, -0.5, -0.5, 0.6, 0.4, "#ff6f9f", "#ff4080", "#d9266a"));
  // Spiralstreifen: laufen vom Griff schräg um den Körper zur Spitze
  const streifen = rundum(2, drehung, (a, b) => `M0 -.62Q${a * 0.5} -.4 ${a * 0.85} .1Q${a * 0.8 + 0.1} .5 .1 .7L${b * 0.85} .1Q${b * 0.9} -.4 0 -.62Z`);
  gesichtInnen(c, KOERPER, () => gesichtFlaeche(c, streifen, "#ffa9c9"));
  gesichtLinie(c, KOERPER);
  gesichtFlaeche(c, RING, rahmenVerlauf(c, 0, 0.06, 0, 0.55, "#fff0a0", "#ffc52e", "#f59a1c"));
  const felder = rundum(2, drehung, (a, b) => {
    const y = x => 0.1 + 0.2 * (1 - x * x);
    return `M${a * 0.95} ${y(a)}L${b * 0.95} ${y(b)}V${y(b) + 0.24}L${a * 0.95} ${y(a) + 0.24}Z`;
  });
  gesichtInnen(c, RING, () => gesichtFlaeche(c, felder, "#25cdf0"));
  gesichtLinie(c, RING);
  if (zunge > 0.1) bei(c, 0, 0.15 * (1 - zunge), 0, 1, () => gesichtForm(c, ZUNGE, "#ffd0dc", 0.05), zunge);
  gesichtLinie(c, MUND, 0.085);
  spirale(c, -0.31, augenwinkel, 1); spirale(c, 0.31, augenwinkel, -1);
}
/** Schwungbögen links und rechts neben Griff und Spitze, stark = 0..1 */
function schwung(c, stark) {
  const weg = 0.08 * (1 - stark), boegen = gesichtPfad([-1, 1].map(s => `M${s * 0.38} -.8Q${s * (0.72 + weg)} -.72 ${s * (0.86 + weg)} -.4
    M${s * 0.36} .86Q${s * (0.6 + weg)} .8 ${s * (0.74 + weg)} .62`).join(""));
  c.save(); c.globalAlpha *= stark;
  gesichtLinie(c, boegen, 0.24, "#fff"); gesichtLinie(c, boegen, 0.11, "#4aa8ff"); c.restore();
}
function sterne(c, u, da) {
  for (const i of [0, 1]) {
    const a = u * TAU * 2 + i * TAU / 2, p = gesichtPfad(star(-0.42 + Math.cos(a) * 0.32, -0.68 + Math.sin(a) * 0.1, 0.09 * da, 0.18 * da, 5, a));
    gesichtRand(c, [p], 0.2, 0.12); gesichtFlaeche(c, p, "#ffd92e");
  }
}

export default (c, r, t = 0.1) => {
  const u = t / 2 % 1, liegt = zeitkurve(u, [[0.54, 0], [0.62, 1], [0.66, 0.93], [0.7, 1], [0.86, 1], [0.95, 0]]);
  const wild = zeitkurve(u, [[0.12, 0.04], [0.5, 0.62], [0.58, 0], [0.94, 0], [1, 0.04]]), neigung = wild * Math.sin(u * TAU * 5) + 1.32 * liegt;
  // Saust anfangs, wird bis zum Umfallen langsamer, liegt still und holt beim Aufspringen wieder Schwung: volle Runden schließen die Schleife
  const drehung = 5 * (1 - (1 - Math.min(u / 0.6, 1)) ** 1.7) + Math.max(0, (u - 0.86) / 0.14) ** 2, sprung = huegel(u, 0.86, 0.98),
    da = zeitkurve(u, [[0.6, 0], [0.67, 1], [0.84, 1], [0.88, 0]]), stark = zeitkurve(u, [[0.14, 1], [0.34, 0], [0.92, 0], [1, 1]]);
  c.save(); c.scale(r * 0.93, r * 0.93); c.lineJoin = c.lineCap = "round";
  if (stark > 0.05) schwung(c, stark);
  bei(c, 0.02 * liegt, 0.16 * liegt - 0.04 * sprung, neigung, 1 - 0.1 * liegt - 0.12 * Math.min(1, wild * 1.6), () => kreisel(c, drehung, u * TAU * 3, liegt));
  if (da > 0.1) sterne(c, u, da);
  c.restore();
};
