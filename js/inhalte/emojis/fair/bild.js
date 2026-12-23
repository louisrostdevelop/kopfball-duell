import { INK, bei, ell, gesichtAuge, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, gesichtTeil, herz, linienLagen, mix, smooth, star } from "../../zeichnen.js";

const { sin, PI } = Math, DAUER = 2, RAND = 0.19, CREME = "#fff3df", GROSS = 1.6;
// Zwei Herzhälften, Herzspitze bei (0, 0.82); seite -1 = rot, 1 = blau
const FREUNDE = [
  { seite: -1, form: gesichtPfad("M0-.42C-.13-.78-.86-.82-.86-.14C-.86 .32-.32 .56 0 .82Z"),
    farben: ["#ff9db0", "#ff4766", "#c21d47"], glanz: [-0.55, -0.5, -0.7] },
  { seite: 1, form: gesichtPfad("M0-.42C.13-.78 .86-.82 .86-.14C.86 .32 .32 .56 0 .82Z"),
    farben: ["#a8e2ff", "#3fa9ff", "#1c68d0"], glanz: [0.36, -0.54, -0.3] },
];
const HERZ = herz(0, 0, 1);
const MUND = gesichtPfad("M-1 0Q0 .3 1 0C.9 1.75-.9 1.75-1 0Z"), KNALL = gesichtPfad(star(0, 0, 0.58, 1, 9));
// Offene Hand: Finger nach oben, Daumen links
const HAND = gesichtPfad("M-.11 .19C-.14 .1-.18 .07-.27 0C-.36-.08-.26-.19-.17-.11L-.13-.08L-.13-.2C-.13-.33 .17-.33 .17-.2L.17 .1C.17 .24-.06 .28-.11 .19Z");
const FINGER = gesichtPfad("M-.03-.28V-.13M.07-.28V-.13");

function lachen(c, x, y, breite) {
  bei(c, x, y, 0, breite, () => {
    gesichtFlaeche(c, MUND, "#8a1f3b");
    gesichtInnen(c, MUND, () => { gesichtFlaeche(c, ell(0, 1.25, 0.7, 0.45), "#ff9aa8"); gesichtFlaeche(c, k => k.rect(-1, -0.2, 2, 0.6), "#fff"); });
    gesichtLinie(c, MUND, 0.065 / breite);
  });
}
/** seite 1: Daumen links, -1: gespiegelt; rot kippt die Finger zur Daumen-Gegenseite */
const hand = (c, seite, x, y, rot, gross, malen) => bei(c, x, y, seite * rot, gross, () => { c.scale(seite, 1); malen(); });
function handschuh(c, seite, x, y, rot, gross) {
  hand(c, seite, x, y, rot, gross, () => { gesichtForm(c, HAND, CREME, 0.07 / gross); gesichtLinie(c, FINGER, 0.045 / gross); });
}

/** Gesicht einer Hälfte: offen mit Blick zum Freund, im ganzen Herz ein lachendes Auge */
function gesicht(c, seite, offen) {
  gesichtFlaeche(c, ell(seite * 0.62, 0.14, 0.1, 0.065), "#ff8fb0", 0.8);
  if (offen < 0.4) { gesichtLinie(c, k => k.arc(seite * 0.4, -0.08, 0.17, PI * 1.08, PI * 1.92), 0.11); return; }
  for (const x of [0.24, 0.57]) gesichtAuge(c, seite * x, -0.18, 0.18, -seite * 0.32, -0.2, 0.55);
  lachen(c, seite * 0.38, 0.08, 0.21);
}

/** Rot und Blau umarmen sich zu einem Herz, lassen los, holen aus, klatschen ab und fallen sich wieder in die Arme */
export default (c, r, t = 0) => {
  const u = (t / DAUER + 0.1) % 1, phase = (von, bis) => smooth((u - von) / (bis - von));
  const offen = phase(0.36, 0.44) - phase(0.74, 0.84), griff = 1 - phase(0.31, 0.38) + phase(0.79, 0.88), hoch = phase(0.36, 0.46) - phase(0.74, 0.83);
  const klatsch = phase(0.52, 0.58);
  const knall = phase(0.56, 0.6) - phase(0.72, 0.78), druecken = phase(0.9, 1) + 1 - phase(0, 0.12);
  c.save(); c.scale(r * 0.83, r * 0.83); c.lineJoin = c.lineCap = "round"; c.translate(0, 0.88);

  c.save(); c.rotate(sin(u * PI * 2) * 0.03); c.scale(1 + druecken * 0.05 - offen * 0.2, 1 - druecken * 0.05 - offen * 0.2);
  const kippt = offen * (0.13 - klatsch * 0.07);
  const haelfte = (seite, malen) => bei(c, seite * offen * 0.06, 0, seite * kippt, 1, () => { c.translate(0, -0.82); malen(); });
  const arme = FREUNDE.map(({ seite, farben }) => {
    const x = seite * mix(0.6, mix(1.02, 0.25, klatsch), hoch), y = mix(-0.7, mix(-1.9, -1.86, klatsch), hoch);
    const pfad = k => { k.moveTo(seite * 0.7, -0.8); k.quadraticCurveTo(seite * 1.15, mix(-0.8, -1.5, hoch), x, y); };
    return { x, y, farbe: farben[1], seite, pfad, rot: mix(-0.35, 0.45, klatsch) };
  });
  // Weißer Rand um alles, dann von hinten nach vorn
  for (const { seite, form } of FREUNDE) haelfte(seite, () => gesichtRand(c, [form], RAND, 0));
  if (hoch > 0.02) for (const a of arme) {
    linienLagen(c, a.pfad, [0.38, "#fff"]);
    hand(c, -a.seite, a.x, a.y, a.rot, GROSS, () => gesichtRand(c, [HAND], RAND / GROSS, 0));
  }
  if (knall > 0.1) bei(c, 0, -1.76, 0.1, 0.9 * knall, () => { gesichtRand(c, [KNALL], 0.25, 0.12); gesichtFlaeche(c, KNALL, "#ffd21f"); });
  if (hoch > 0.02) for (const a of arme) { linienLagen(c, a.pfad, [0.28, INK], [0.15, a.farbe]); handschuh(c, -a.seite, a.x, a.y, a.rot, GROSS); }
  for (const { seite, form, farben, glanz: [x, y, rot] } of FREUNDE) haelfte(seite, () => {
    gesichtTeil(c, form, farben); gesichtFlaeche(c, ell(x, y, 0.13, 0.06, rot), "#fff", 0.85);
    gesicht(c, seite, offen);
  });
  if (offen < 0.4) lachen(c, 0, -0.84, 0.27);

  // Umarmung: die Hand des Freundes greift von hinten um die Außenkante
  if (griff > 0.05) for (const { seite, farben } of FREUNDE) bei(c, -seite * 0.8, -0.56, 0, griff, () => {
    const aermel = k => { k.moveTo(-seite * 0.03, 0.04); k.lineTo(seite * 0.16, -0.02); };
    linienLagen(c, aermel, [0.42, "#fff"], [0.31, INK], [0.17, farben[1]]);
    handschuh(c, seite, seite * 0.22, 0.05, PI / 2 - 0.05, 0.9);
  });
  c.restore();

  const v = ((u + 0.04) % 1) / 0.32, gross = 0.25 * smooth(v * 5) * smooth((1 - v) * 5);
  if (gross > 0.04) bei(c, sin(v * 6) * 0.04, -1.55 - smooth(v * 1.4) * 0.1, sin(v * 6) * 0.16, gross, () => {
    gesichtRand(c, [HERZ], 0.2 / gross, 0.12 / gross); gesichtFlaeche(c, HERZ, "#ff7ab8"); gesichtFlaeche(c, ell(-0.4, -0.35, 0.17, 0.1, -0.7), "#fff");
  });
  c.restore();
};
