// Super Ghosting: der Ball verschwindet fast ganz und taucht erst dicht vor dem Tor wieder auf
import { aim } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y, 1250); },
    flug(st, b, dt, ziel) { b.alpha = b.fxT < 0.15 ? 1 : Math.abs(b.x - ziel.x) < 240 ? 0.95 : 0.1; return b.fxT > 1.7; },
  },
};
