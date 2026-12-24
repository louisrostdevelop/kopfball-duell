// Super Geisterball: unterwegs fast unsichtbar, kurz vor dem Tor wieder zu sehen
import { aim } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y, 1400); },
    flug(st, b, dt, ziel) { b.alpha = b.fxT < 0.2 ? 1 : Math.abs(b.x - ziel.x) < 320 ? 0.95 : 0.2; return b.fxT > 1.6; },
  },
};
