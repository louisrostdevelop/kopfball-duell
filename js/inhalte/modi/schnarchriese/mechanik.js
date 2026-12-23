// Der Atem des Riesen in der Feldmitte: Einatmen saugt hohe Bälle zur Mitte, Ausatmen pustet sie auf die Tore. Eine reine
// Formel aus Atemzeit und Ballort: Die Vorausrechnung des Computers kennt den Wind deshalb von selbst.
import { W, clamp, ev } from "../../werkzeug.js";

// Ein Atemzug in Sekunden: Ruhe, ab EIN Einatmen, ab HALT Luft anhalten, ab AUS Ausatmen, ab ENDE Ausklang
const ZUG = 8, EIN = 2, HALT = 4, AUS = 5, ENDE = 7.5;
const SOG = 350, STOSS = 650, RAND = 0.3;   // px/s², Anstieg und Abfall in Sekunden
const FLACH = 530, VOLL = 80;               // unter y 530 kein Wind, darüber wächst er auf VOLL Pixeln

/** Zeit im Atemzug, 0 bis 8. z.ab zählt mit, solange das Spiel steht: dann hält auch der Riese still */
const atem = (st, z) => Math.max(0, st.el - z.ab) % ZUG;
const huelle = (t, von, bis) => clamp(Math.min(t - von, bis - t) / RAND, 0, 1);

export default {
  zustand: st => ({ ab: st.el }),
  grenzen: { ab: [0, 5000] },
  vorher(st, z, dt) {
    if (st.ph !== "play") z.ab += dt;
    // Niesen kurz nach dem Tor, am Ende der Zeitlupe
    if (st.ph === "goal" && st.pt > 3.42 && st.pt - dt <= 3.42) ev(st, { t: "modus", k: "schnarchriese-hatschi", x: W / 2, y: 290 });
  },
  schritt(st, z, dt) {
    const t = atem(st, z), v = t - dt;
    for (const [ab, k] of [[EIN, "ein"], [HALT, "halt"], [AUS, "aus"]]) if (v < ab && t >= ab) ev(st, { t: "modus", k: "schnarchriese-" + k, x: W / 2, y: 290 });
  },
  ball(st, z, b, dt) {
    if (b.fx || b.stick || st.ph === "goal" || b.y >= FLACH) return true;
    const t = atem(st, z), a = STOSS * huelle(t, AUS, ENDE) - SOG * huelle(t, EIN, HALT);
    b.vx += a * Math.min(1, (FLACH - b.y) / VOLL) * clamp((b.x - W / 2) / 40, -1, 1) * dt;
    return true;   // schiebt nur: Effet bleibt
  },
};
