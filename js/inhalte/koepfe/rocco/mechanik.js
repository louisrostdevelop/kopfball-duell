// Super Rakete: steht kurz in der Luft, dann startet sie unter die Latte (Ziel steht beim Zünden fest: fxTX, fxTY)
import { aim, ev, target } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b) { b.vx = 0; b.vy = -80; const ziel = target(st, p.i, true); b.fxTX = ziel.x; b.fxTY = ziel.y; },
    flug(st, b) {
      if (b.fxP === 0 && b.fxT > 0.5) { b.fxP = 1; aim(b, b.fxTX, b.fxTY, 1400); ev(st, { t: "launch", x: b.x, y: b.y }); }
      return b.fxT > 2;
    },
  },
};
