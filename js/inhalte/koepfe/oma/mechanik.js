// Super Strickmuster: der Ball strickt Maschen (Kreise) Richtung Tor, dann schießt er los. Wer abwehrt, ist kurz
// eingewickelt und kann nicht springen (p.yarnT, player.js)
import { aim, dcos, dsin, ev } from "../../werkzeug.js";

// Vorlauf, Kreistempo, Dauer einer Masche, Zahl der Maschen, Schuss
const RUN = 520, TURN = 800, LOOP = 0.55, N = 2, SHOT = 1550;

export default {
  super: {
    // Maschen steigen, wenn der Ball tief startet, und sinken, wenn er hoch startet (fxBY: Tempo dafür)
    start(st, p, b) { b.fxBY = b.y > 500 ? -110 : b.y < 400 ? 70 : 0; b.vx = (p.i ? -1 : 1) * RUN; b.vy = b.fxBY; },
    flug(st, b, dt, ziel) {
      if (b.fxP === 0) {
        const side = b.fxO ? -1 : 1, a = 2 * Math.PI * b.fxT / LOOP;
        b.vx = side * (RUN + TURN * dcos(a)); b.vy = b.fxBY - TURN * dsin(a);
        if (b.fxT >= LOOP * N || (ziel.x - b.x) * side < 330) { b.fxP = 1; aim(b, ziel.x, ziel.y, SHOT); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.6;
    },
    preis(st, p) { p.yarnT = Math.max(p.yarnT || 0, 1.3); ev(st, { t: "yarn", i: p.i, x: p.x, y: p.y }); },
  },
};
