// Super: der Ball steigt wie ein Drachen, bleibt kurz im Wind stehen und stürzt dann aufs Tor. Wer abwehrt, läuft kurz langsamer
import { aim, dsin, ev } from "../../werkzeug.js";

const STEIGEN = 0.45, STEHEN = 0.35, SCHUSS = 1450;

export default {
  super: {
    start(st, p, b) { b.vx = (p.i ? -1 : 1) * 420; b.vy = -700; },
    // jeden Schritt; ziel = Punkt im Tor. true = Super zu Ende. Eigene Merker am Ball: fxP (Phase), fxK, fxBX, fxBY, fxDX, fxDY, fxTX, fxTY
    flug(st, b, dt, ziel) {
      if (b.fxP === 0 && (b.fxT > STEIGEN || b.y < 200)) b.fxP = 1;
      if (b.fxP === 1) {
        b.vx = (b.fxO ? -1 : 1) * 60; b.vy = 90 * dsin(b.fxT * 14);
        if (b.fxT > STEIGEN + STEHEN) { b.fxP = 2; aim(b, ziel.x, ziel.y, SCHUSS); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.4;
    },
    wirkung: { dauer: 1.2, tempo: 0.6 },
  },
};
