// Gähnmond: Die Mondsichel gähnt, nickt ein und schreckt hoch, wenn ihre Schlafblase platzt (Schleife 2 s)
import { INK, TAU, ell, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, huegel, rahmenVerlauf, smooth, star, zeitkurve } from "../../zeichnen.js";

// Sichel nach rechts offen: obere Spitze schaut unter der Mütze hervor, untere läuft lang aus, an der Innenkante die Nase
const MOND = gesichtPfad("M.76 -.4C.64 -.58 .4 -.7 .1 -.66C-.4 -.54 -.66 -.2 -.64 .16C-.62 .56 -.26 .83 .12 .82" +
  "C.54 .8 .88 .54 .86 .14C.74 .38 .56 .47 .4 .42C.28 .39 .22 .33 .22 .27C.42 .28 .44 .05 .25 .03C.17 -.2 .36 -.38 .76 -.4Z");
const BUND = gesichtPfad("M-.47 -.21Q-.06 -.43 .4 -.45");
const NASE = [0.36, 0.17];

/** Schlafmütze, der Zipfel fällt nach hinten und schwingt */
const muetze = s => gesichtPfad(`M.4 -.45C.4 -.7 .2 -.86 -.12 -.84C-.46 -.82 -.76 -.72
  ${-0.86 - s * 0.3} ${-0.34 + s}L${-0.68 - s * 0.3} ${-0.26 + s}Q-.62 -.44 -.46 -.44L-.46 -.18Z`);

function auge(c, x, y, wach) {
  if (wach < 0.4) { gesichtLinie(c, gesichtPfad(`M${x - 0.135} ${y}Q${x} ${y + 0.18} ${x + 0.135} ${y}`), 0.09); return; }
  gesichtForm(c, ell(x, y, 0.15, 0.17), "#fff"); gesichtFlaeche(c, ell(x + 0.02, y, 0.07), INK); gesichtFlaeche(c, ell(x - 0.005, y - 0.03, 0.028), "#fff");
}
/** Im Schlaf ein ruhiger Bogen, beim Gähnen reißt das Maul auf, beim Schreck ein kleines O */
function maul(c, gaehnt, wach) {
  const auf = Math.max(gaehnt, wach * 0.3);
  if (auf < 0.12) { gesichtLinie(c, gesichtPfad("M-.22 .45Q-.1 .57 .05 .45"), 0.09); return; }
  const form = ell(-0.09, 0.47 + 0.02 * gaehnt, 0.08 + 0.17 * auf, 0.03 + 0.235 * auf);
  gesichtFlaeche(c, form, "#6b1740");
  gesichtInnen(c, form, () => gesichtFlaeche(c, ell(-0.08, 0.52 + 0.22 * gaehnt, 0.22, 0.16), "#ff7f9f"));
  gesichtLinie(c, form, 0.075);
}
function blase(c, gross) {
  const x = NASE[0] + gross * 0.7, y = NASE[1] - gross * 0.86, form = ell(x, y, gross);
  gesichtLinie(c, form, 0.24, "#fff");
  gesichtForm(c, form, rahmenVerlauf(c, x - gross * 0.6, y - gross, x + gross * 0.6, y + gross, "#b9ecff", "#6cc9ff", "#3a9ff2"), 0.08);
  gesichtFlaeche(c, ell(x - gross * 0.36, y - gross * 0.38, gross * 0.27, gross * 0.2), "#fff");
  gesichtLinie(c, gesichtPfad(`M${x + gross * 0.2} ${y + gross * 0.62}Q${x + gross * 0.56} ${y + gross * 0.5} ${x + gross * 0.64} ${y + gross * 0.14}`), 0.05, "#d8f5ff");
}
/** Die Blase zerplatzt zu einem kurzen Sternblitz */
function platzer(c, k) {
  const s = 0.42 * huegel(k, -0.7, 1.1), x = 0.6, y = -0.12;
  gesichtForm(c, star(x, y, s * 0.55, s, 7, k * 0.4), "#8fdcff", 0.065); gesichtFlaeche(c, star(x, y, s * 0.3, s * 0.55, 7, k * 0.4), "#fff");
}

export default (c, r, t = 0) => {
  const u = t / 2 % 1, gaehnt = zeitkurve(u, [[0.2, 1], [0.32, 0], [0.9, 0], [1, 1]]) * (1 + 0.06 * Math.sin(u * TAU * 5));
  const nickt = zeitkurve(u, [[0.3, 0], [0.56, 1], [0.7, 1], [0.73, 0]]), wach = zeitkurve(u, [[0.7, 0], [0.73, 1], [0.84, 1], [0.92, 0]]);
  const schwung = 0.05 * Math.sin(u * TAU) + 0.07 * nickt - 0.16 * wach,
    gross = 0.37 * smooth((u - 0.36) / 0.32) + 0.012 * Math.sin(u * TAU * 4);
  c.save(); c.scale(r * 0.97, r * 0.97); c.lineJoin = c.lineCap = "round";
  c.rotate(-0.12 * gaehnt + 0.26 * nickt - 0.16 * wach); c.translate(0.01, 0.02 - 0.05 * huegel(u, 0.7, 0.8));
  const kappe = muetze(schwung), bommel = gesichtPfad(star(-0.8 - schwung * 0.3, -0.2 + schwung, 0.085, 0.16, 5, schwung * 5 - TAU / 4));
  gesichtLinie(c, BUND, 0.4, "#fff"); gesichtRand(c, [MOND, kappe, bommel]); gesichtLinie(c, BUND, 0.27);
  gesichtForm(c, MOND, rahmenVerlauf(c, -0.5, -0.5, 0.5, 0.8, "#fffbe0", "#ffe795", "#f4b04f"));
  gesichtFlaeche(c, ell(0.36, 0.62, 0.1, 0.075), "rgba(222,140,50,.45)"); gesichtFlaeche(c, ell(-0.46, 0.33, 0.1, 0.075), "rgba(255,110,110,.5)");
  maul(c, gaehnt, wach);
  for (const [x, y] of [[-0.4, 0.08], [0, 0.05]]) auge(c, x, y - 0.04 * gaehnt, wach);
  gesichtForm(c, kappe, rahmenVerlauf(c, 0.2, -0.8, -0.7, -0.1, "#b79bff", "#8a62ff", "#7046ea"));
  for (const [x, y, w] of [[0.18, -0.62, 0.2], [-0.24, -0.53, -0.25]]) gesichtFlaeche(c, star(x, y, 0.057, 0.11, 5, w - TAU / 4), "#ffe14d");
  gesichtLinie(c, gesichtPfad("M-.36 -.7Q-.24 -.76 -.1 -.76"), 0.06, "rgba(255,255,255,.75)");
  gesichtLinie(c, BUND, 0.25); gesichtLinie(c, BUND, 0.15, "#fff"); gesichtForm(c, bommel, "#ffd62e");
  if (u > 0.4 && u < 0.7) blase(c, gross);
  if (u >= 0.7 && u < 0.8) platzer(c, (u - 0.7) / 0.1);
  c.restore();
};
