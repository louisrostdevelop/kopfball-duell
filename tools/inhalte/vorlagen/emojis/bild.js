// Vorlage: Drachen, der im Wind wippt und blinzelt
import { bei, gesichtAuge, gesichtFlaeche, gesichtLinie, gesichtPfad, gesichtRand, gesichtTeil } from "../../zeichnen.js";

// Maße in Gesichts-Radien, Mitte bei 0/0; mit weißem Rand alles innerhalb von 1
const FORM = gesichtPfad("M0-.8L.66-.05L0 .8L-.66-.05Z"), MUND = gesichtPfad("M-.2 .2Q0 .46 .2 .2");

// r = Radius, t = Sekunden seit dem Senden (fehlt in stehenden Bildern)
export default (c, r, t = 0) => bei(c, 0, 0, 0.1 * Math.sin(t * 4), r, () => {
  gesichtRand(c, [FORM]);
  gesichtTeil(c, FORM, ["#bdf0ff", "#5ad1ff", "#2f7fd0"]);
  for (const x of [-0.2, 0.2]) {
    if (t % 1.6 > 1.45) gesichtLinie(c, k => { k.moveTo(x - 0.12, -0.12); k.lineTo(x + 0.12, -0.12); }, 0.08);
    else gesichtAuge(c, x, -0.12, 0.16);
  }
  gesichtLinie(c, MUND, 0.08); gesichtFlaeche(c, k => k.arc(-0.34, 0.12, 0.08, 0, 7), "#ff8fb0", 0.8);
});
