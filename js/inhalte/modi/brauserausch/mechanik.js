// Jeder hat eine Brauseflasche: Sie füllt sich nur mit der Zeit. Ist sie voll, wird der nächste eigene Schuss zum Super des
// Kopfs. Die Flasche ist die Super-Leiste (p.meter, p.full; daten.js: eigeneLeiste), z merkt sich nur, was Bild und Ton brauchen.
import { charById, ev, fireSuper } from "../../werkzeug.js";

const START = 50, JE_S = 12.5;   // voll nach 8 s, das erste Mal nach 4 s
const FAST = 80;                 // ab hier hebt sich der Korken
const KONTER = 0.2;              // so kurz nach dem Super des Gegners gilt der eigene als Konter
const TORE = 25;                 // so viele Tore einer Seite beenden das Spiel (der Server nimmt höchstens 30)
const LANGE = 99;

const melde = (st, p, k, v = 1) => ev(st, { t: "modus", k: `brauserausch-${k}`, i: p.i, x: p.x, y: p.y, v });
/** Korken ab */
function knall(st, z, p) {
  p.full = z.voll[p.i] = false; p.meter = 0; z.knall[p.i] = 0;
  melde(st, p, "knall"); if (z.fremd > 0 && z.wer !== p.i) { z.fremd = 0; melde(st, p, "konter"); }
}

export default {
  // knall: Sekunden seit dem letzten Korken je Seite; fremd, wer: Rest der Zeit für einen Konter und von wem der Super war
  zustand(st) { for (const p of st.p) p.meter = START; return { knall: [LANGE, LANGE], voll: [false, false], fremd: 0, wer: 0 }; },
  grenzen: { knall: { liste: 2, von: [0, LANGE] }, voll: { liste: 2, von: true }, fremd: [0, KONTER], wer: [0, 1] },
  bleibt: true,
  vorher(st, z, dt) { for (const i of [0, 1]) z.knall[i] = Math.min(LANGE, (z.knall[i] ?? LANGE) + dt); },
  schritt(st, z, dt) {
    if (st.b.fx) { z.fremd = KONTER; z.wer = st.b.fxO; } else z.fremd = Math.max(0, z.fremd - dt);
    for (const p of st.p) {
      if (z.voll[p.i] && !p.full) { z.fremd = 0; knall(st, z, p); }   // mit der Super-Taste gezündet
      if (p.full) continue;
      const vor = p.meter; p.meter = Math.min(100, vor + JE_S * dt);
      if (vor < FAST && p.meter >= FAST) melde(st, p, "fast");
      if (p.meter >= 100) { p.full = z.voll[p.i] = true; ev(st, { t: "full", i: p.i }); melde(st, p, "voll"); }
    }
  },
  /** Abgewehrt wird vor dem eigenen Schuss (touch); läuft ein fremder Super danach weiter, bleibt die Flasche voll */
  beruehrt(st, z, p, b) {
    if (!p.full || b.fx || b.lt !== p.i || b.ltk !== "kick" || p.lgS !== 1) return;
    fireSuper(st, p, charById(p.ch).super);
    knall(st, z, p);
  },
  schluss: st => Math.max(...st.s) >= TORE,
};
