// Hof der Freunde-Serie: greift nicht ins Spiel ein, sondern meldet nur, was im Hof passiert (Laterne geht an, Matchball,
// ein Fenster wird hell), damit Ton und Bild auf beiden Geräten gleich laufen
import { SERIE_SIEGE, ev } from "../../werkzeug.js";

const LICHTER = 8;   // im Finale geht mit jedem der ersten acht Tore ein Fenster auf (wie in bild.js)

export default {
  zustand: () => ({ an: false, tore: 0 }),   // tore: so viele sind sicher gefallen
  grenzen: { an: true, tore: [0, 400] },
  bleibt: true,
  vorher(st, z) {
    const s = st.rules.serie, matchball = SERIE_SIEGE - 1, finale = 2 * matchball; if (!s) return;
    if (!z.an && st.pt <= 1.75) { z.an = true; if (s.a === matchball || s.b === matchball) ev(st, { t: "modus", k: s.n === finale ? "hof-laterne" : "hof-matchball" }); }
    // Online kann ein Tor falsch vorhergesagt sein. 18 Takte danach (die Zeitlupe zählt von 0,9 s herunter) sind die Eingaben
    // beider Seiten da: Erst dann geht das Fenster auf, sonst leuchtete und klänge es auch bei Toren, die es nicht gab
    const n = st.s[0] + st.s[1];
    if (st.ph === "goal" && st.slow <= 0.6 && n !== z.tore) { z.tore = n; if (s.n === finale && n <= LICHTER) ev(st, { t: "modus", k: "hof-fenster" }); }
  },
};
