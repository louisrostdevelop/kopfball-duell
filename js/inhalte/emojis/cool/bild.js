// Coolwürfel: Der Eiswürfel schiebt seine Spiegelbrille hoch, zwinkert und lässt sie wieder auf die Nase rutschen (Schleife 2 s)
import { INK, TAU, bei, gesichtAuge, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, huegel, mix, rahmenVerlauf, star, zeitkurve } from "../../zeichnen.js";

/** Vieleck aus Ecken [x, y, Rundung] */
const rundeck = (...ecken) => gesichtPfad(p => {
  const [a, b] = [ecken.at(-1), ecken[0]];
  p.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  ecken.forEach(([x, y, rund], i) => p.arcTo(x, y, ...ecken[(i + 1) % ecken.length].slice(0, 2), rund));
  p.closePath();
});
const WUERFEL = rundeck([-0.74, -0.5, 0.14], [-0.52, -0.76, 0.16], [0.76, -0.76, 0.28], [0.76, 0.5, 0.17], [0.54, 0.8, 0.17], [-0.74, 0.8, 0.26]);
const VORN = rundeck([-0.74, -0.5, 0.2], [0.54, -0.5, 0.22], [0.54, 0.8, 0.2], [-0.74, 0.8, 0.26]);
const SEITE = gesichtPfad("M.48 -.44L.8 -.82V.54L.44 .9Z");
const GLAESER = [-1, 1].map(s => gesichtPfad(`M${s * 0.07} -.2L${s * 0.72} -.25Q${s * 0.88} -.24 ${s * 0.85} -.06
  Q${s * 0.79} .27 ${s * 0.47} .27Q${s * 0.11} .26 ${s * 0.07} -.2Z`));
const GESTELL = [gesichtPfad("M-.12 -.12Q0 -.2 .12 -.12"), ...GLAESER];
const SPIEGELUNG = gesichtPfad("M-.67 -.15L-.47 -.165L-.6 .1Q-.69 .04 -.67 -.15ZM.25 -.15L.45 -.165L.32 .1Q.23 .04 .25 -.15Z");
const GLANZBAND = gesichtPfad("M.3 -1H.55L-.05 1H-.3Z");
const MUND = gesichtPfad("M-.4 .37Q0 .5 .32 .27Q.3 .63 -.03 .63Q-.3 .63 -.4 .37Z");

/** Glanz läuft schräg von links nach rechts, lauf = 0..1 */
function glanz(c, lauf, deckung) {
  if (lauf <= 0 || lauf >= 1) return;
  bei(c, -1.4 + lauf * 2.8, 0, 0, 1, () => gesichtFlaeche(c, GLANZBAND, "#fff", deckung));
}
function koerper(c) {
  gesichtFlaeche(c, WUERFEL, "#fff");
  gesichtInnen(c, WUERFEL, () => gesichtFlaeche(c, SEITE, rahmenVerlauf(c, 0.5, -0.5, 0.75, 0.5, "#5bc0f8", "#2585e0")));
  gesichtFlaeche(c, VORN, rahmenVerlauf(c, -0.5, -0.5, 0.2, 0.8, "#f4fdff", "#c6f0ff", "#74d0fa"));
  gesichtLinie(c, gesichtPfad("M-.56 .42V.52Q-.56 .62 -.46 .63"), 0.07, "#fff");
  gesichtLinie(c, VORN, 0.075);
}
/** Erst zu sehen, wenn die Brille sie ganz freigibt: sonst schauen angeschnittene Reste hervor */
function augen(c, hoch, zwinkert) {
  if (hoch < 0.8) return;
  gesichtAuge(c, -0.4, 0.02, 0.27, 0.12, 0, 0.56);
  if (zwinkert) gesichtLinie(c, gesichtPfad("M-.05 .1Q.2 -.28 .45 .1"), 0.15); else gesichtAuge(c, 0.2, 0.02, 0.27, 0.12, 0, 0.56);
}
function brille(c, lauf) {
  for (const p of GESTELL) gesichtLinie(c, p, 0.22);
  for (const p of GESTELL) gesichtLinie(c, p, 0.1, "#ffd92e");
  const farbe = rahmenVerlauf(c, 0, -0.24, 0, 0.26, "#7a2ff0", "#ff3f8e", "#ffae2e");
  for (const p of GLAESER) { gesichtFlaeche(c, p, farbe); gesichtInnen(c, p, () => glanz(c, lauf, 0.9)); }
  gesichtFlaeche(c, SPIEGELUNG, "rgba(255,255,255,.6)");
}

export default (c, r, t = 0) => {
  const u = t / 2 % 1, hoch = zeitkurve(u, [[0.26, 0], [0.36, 1.06], [0.41, 1], [0.82, 1], [0.92, 0]]), zwinkert = u > 0.5 && u < 0.74;
  const sitz = mal => bei(c, -0.04 * hoch, mix(-0.12, -0.62, hoch), -0.06 * hoch, 1, mal, 1 - 0.1 * hoch);
  c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round";
  c.rotate(-0.04 + 0.03 * Math.sin(u * TAU) - 0.03 * hoch); c.translate(0, 0.09 * hoch - 0.01);
  gesichtLinie(c, WUERFEL, 0.26, "#fff"); sitz(() => { for (const p of GLAESER) gesichtLinie(c, p, 0.32, "#fff"); });
  gesichtRand(c, [WUERFEL], 0, 0.15);
  koerper(c); augen(c, hoch, zwinkert);
  gesichtForm(c, MUND, "#fff", 0.1);
  sitz(() => brille(c, (u + 0.12) % 1 / 0.36));
  const blitz = 0.34 * huegel(u, 0.5, 0.72);
  if (blitz > 0.06) {
    const funke = gesichtPfad(star(0.66, -0.2, blitz * 0.28, blitz, 4, u * TAU / 2 - TAU / 4));
    gesichtLinie(c, funke, 0.13, INK); gesichtFlaeche(c, funke, "#fff");
  }
  c.restore();
};
