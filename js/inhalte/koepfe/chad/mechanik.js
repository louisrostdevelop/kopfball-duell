// Super Rizz: Schlangenlinie mit Herzchen aufs Tor. Wer abwehrt, läuft kurz verliebt hinterher
import { aim, dcos, dhypot, dsin, ev, steer } from "../../werkzeug.js";

export default {
  super: {
    phasen: false,
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y - 60, 1000); },   // verliebt erst beim Abwehren (wie jeder Super: erst abwehrbar, dann Preis)
    flug(st, b, dt, ziel) {
      steer(b, ziel.x, ziel.y, 2.4 + 900 / Math.max(150, dhypot(ziel.x - b.x, ziel.y - b.y)), 1050, dt);
      // Schlangenlinie, für beide Seiten gespiegelt (gleiche Drehrichtung von links wie von rechts)
      const w = (b.fxO ? 1 : -1) * dcos(b.fxT * 11) * 0.9 * dt * 11, c = dcos(w), s = dsin(w), vx = b.vx;
      b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c;
      return b.fxT > 2.6;
    },
    preis(st, p) { p.charmT = Math.max(p.charmT || 0, 0.6); ev(st, { t: "charm", i: p.i, x: p.x, y: p.y }); },
  },
};
