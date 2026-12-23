import { TAU, bei, ell, gesichtAuge, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, gesichtTeil, smooth } from "../../zeichnen.js";

const DAUER = 1.6, RAND = 0.19;
const GRUEN = ["#d2fa72", "#74dc30", "#33962a"], HORN = ["#fff8d8", "#ffd97a", "#e8982a"], ZUNGE = ["#ff86a8", "#ff5c8a", "#d42f66"];
const KOPF = gesichtPfad("M0-.4C.42-.4 .64-.18 .64 .12C.64 .46 .32 .64 0 .64C-.32 .64-.64 .46-.64 .12C-.64-.18-.42-.4 0-.4Z");
const HOERNER = [gesichtPfad("M-.1-.3Q-.16-.64-.42-.86Q-.5-.54-.48-.22Z"), gesichtPfad("M.05-.3Q.06-.56 .27-.75Q.48-.52 .47-.2Z")];
const RINGE = [gesichtPfad("M-.52-.42L-.1-.48M-.52-.6L-.2-.66"), gesichtPfad("M0-.46L.52-.39M.1-.6L.5-.54")];
// Schiefes Grinsen: der rechte Mundwinkel ist hochgezogen
const MUND = gesichtPfad("M-.42 .24Q.2 .4 .5 .1C.56 .5 .14 .56 .02 .55C-.3 .55-.4 .42-.42 .24Z");
const ZAHN = gesichtPfad("M-.33 .24L-.23 .43L-.11 .285Z"), ZWINKERN = gesichtPfad("M.45-.25L.17-.13L.45-.03"), BRAUE = gesichtPfad("M-.45-.22Q-.27-.4-.08-.25");
const FUNKE = gesichtPfad("M0-1Q.2-.2 1 0Q.2 .2 0 1Q-.2 .2-1 0Q-.2-.2 0-1Z");

/** Abstand zum Zeitpunkt m in der Schleife, von -DAUER/2 bis DAUER/2 */
const abstand = (t, m) => ((t - m) % DAUER + DAUER * 1.5) % DAUER - DAUER / 2;
const puls = (t, m, breite) => smooth((breite - Math.abs(abstand(t, m))) / (breite * 0.45));

const ohr = (d, hoch) => c => {
  c.moveTo(d * 0.46, -0.18); c.quadraticCurveTo(d * 0.66, -0.3, d * 0.88, -0.24 - hoch); c.quadraticCurveTo(d * 0.83, 0.12, d * 0.52, 0.26); c.closePath();
};
const ohrMuschel = (d, hoch) => c => {
  c.moveTo(d * 0.62, -0.1); c.quadraticCurveTo(d * 0.7, -0.16, d * 0.78, -0.16 - hoch); c.quadraticCurveTo(d * 0.75, 0.02, d * 0.63, 0.1); c.closePath();
};
/** Zunge hängt aus dem Mund, die Spitze schlenkert um seite */
const zunge = (lang, seite) => c => {
  const x = 0.1, y = 0.31, b = 0.19, s = x + seite;
  c.moveTo(x - b * 0.85, y); c.bezierCurveTo(x - b * 1.05, y + lang * 0.5, s - b * 1.2, y + lang, s, y + lang);
  c.bezierCurveTo(s + b * 1.2, y + lang, x + b * 1.05, y + lang * 0.5, x + b * 0.85, y); c.closePath();
};

function kobold(c, t, w) {
  const drin = puls(t, 0.86, 0.26), raus = 1 - drin, zwinkert = puls(t, 0, 0.58), hoch = zwinkert * 0.08, seite = Math.sin(w * 3) * 0.1 * raus;
  c.translate(-0.09, 0.12 - raus * 0.02); c.rotate(0.06 + Math.sin(w) * 0.1 - drin * 0.14); c.scale(0.94, 0.94 - drin * 0.05);
  const lang = 0.12 + 0.43 * raus, lappen = zunge(lang, seite), ohren = [-1, 1].map(d => ohr(d, hoch - drin * 0.1));
  gesichtRand(c, [...ohren, ...HOERNER, KOPF], RAND, 0); if (raus > 0.3) gesichtRand(c, [lappen], RAND, 0);
  ohren.forEach((o, i) => { gesichtTeil(c, o, GRUEN); gesichtFlaeche(c, ohrMuschel(i * 2 - 1, hoch - drin * 0.1), "#ff9db5"); });
  HOERNER.forEach((h, i) => gesichtTeil(c, h, HORN, () => gesichtLinie(c, RINGE[i], 0.05, "#e8982a"), 0.03, 0.03, 0.07));
  gesichtTeil(c, KOPF, GRUEN);
  gesichtFlaeche(c, ell(0.02, -0.29, 0.09, 0.045, -0.1), "#fff", 0.85);
  for (const [x, y] of [[-0.52, 0.17], [0.56, 0.02]]) gesichtFlaeche(c, ell(x, y, 0.08, 0.055), "#ff968c", 0.8);
  gesichtAuge(c, -0.23, 0, 0.225, 0.24, 0.05);
  if (zwinkert > 0.5) gesichtLinie(c, ZWINKERN, 0.1); else gesichtAuge(c, 0.27, -0.06, 0.2, -0.1, 0.05);
  bei(c, 0, -hoch * 0.6, 0, 1, () => gesichtLinie(c, BRAUE, 0.1, "#0f3d1c"));
  gesichtForm(c, MUND, "#a3204a", 0.06);
  if (raus > 0.3) {
    gesichtTeil(c, lappen, ZUNGE, null, 0.03, 0.05, 0.07);
    const falte = k => { k.moveTo(0.1, 0.37); k.quadraticCurveTo(0.1 + seite * 0.3, 0.31 + lang * 0.45, 0.1 + seite * 0.6, 0.31 + lang * 0.68); };
    gesichtLinie(c, falte, 0.045, "#b31f55");
  } else gesichtInnen(c, MUND, () => gesichtFlaeche(c, ell(0.1, 0.56, 0.24, 0.12), ZUNGE[1]));
  gesichtForm(c, ZAHN, "#fff", 0.045);
}

/** Kobold: zwinkert mit einem Funkeln, die Zunge schnellt heraus und schlenkert */
export default (c, r, t = 0) => {
  c.save(); c.scale(r * 0.95, r * 0.95); c.lineJoin = c.lineCap = "round";
  c.save(); kobold(c, t, t / DAUER * TAU); c.restore();
  const u = abstand(t, 0) + 0.45, gross = 0.2 * smooth(u * 4) * smooth((1 - u) * 4);
  if (gross > 0.05) bei(c, 0.64, -0.58, (u - 0.45) * 0.7, gross, () => {
    gesichtRand(c, [FUNKE], 0.23 / gross, 0.13 / gross); gesichtFlaeche(c, FUNKE, "#fff27a");
  });
  c.restore();
};
