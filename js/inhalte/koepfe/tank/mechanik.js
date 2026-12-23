// Super Riesenball: doppelt so groß und schwer. Der erste Blocker wird weggeschoben, der Ball rollt weiter aufs Tor; der
// zweite stoppt ihn
import { aim, pv } from "../../werkzeug.js";

export default {
  super: {
    phasen: false, schwerkraft: 1, groesse: 2.0, haelt: ["latte", "torwand", "hindernis"],
    start(st, p, b, ziel) { aim(b, ziel.x, ziel.y - 60, 1420); },
    flug(st, b, dt, ziel) {
      if (b.fxP === 1) { aim(b, ziel.x, ziel.y - 40, 900); if (b.fxT > b.fxTY) b.fxP = 2; }   // nach dem Durchbrechen wieder aufs Tor
      if (b.fxT > 3) { b.fx = ""; b.fxO = -1; }   // läuft einfach aus (Merker fxP bleibt stehen, deshalb nicht über return true)
      return false;
    },
    beruehrt(st, p, b) {
      if (!b.fxK) { b.fxK = 1; b.fxTY = b.fxT + 0.35; const away = Math.sign(p.x - b.x) || -p.dir; p.vx = away * 300; p.vy = Math.min(p.vy, -pv(700)); p.onG = false; p.knock = Math.max(p.knock, 0.4); p.stun = Math.max(p.stun, 0.45); b.fxP = 1; return true; }   // hochgeschleudert: der Ball rollt unten durch
      return !(b.fxT > b.fxTY);   // derselbe Zusammenstoß zählt nicht doppelt
    },
    boden: () => true,
  },
};
