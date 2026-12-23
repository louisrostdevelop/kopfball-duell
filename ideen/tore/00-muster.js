// Muster: Riesenhand. Zeigt den Aufbau, nicht das Niveau.
import * as K from "../kit.js";
const { INK, at, aus, box, ell, eo, feld, shape } = K;
export default {
  name: "Stempel", satz: "Ein Riesenstempel knallt ein TOR-Siegel auf den Rasen.",
  momente: [0.3, 0.7, 1.1],                                                        // drei Momente (s), der dritte ist die Pointe und wird groß gezeigt
  szene: {
    dur: K.ENDE, still: 1, hoch: 330, ball: false, react: { opp: ["russ", 0.8] },
    back(c, s, a) { feld(c, s, () => { const y = -330 * (1 - eo(s.t / 0.35)); at(c, 420, y, 0, aus(s), () => { shape(c, box(-90, -120, 180, 120, 14), "#c8472f", INK, 6); shape(c, ell(0, -190, 40, 70), "#8a4a2a", INK, 6); }); }); },
    front(c, s, a) {},
  },
};
