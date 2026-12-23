// Super Stachelkugel: Bogen vor das Tor, bleibt dort kurz im Boden stecken, dann Schuss. Wer abwehrt oder in die
// steckende Kugel läuft, wird gepikst; abwehren geht nur im Flug
import { G, GOAL_W, W, aim, clamp, ev, pv } from "../../werkzeug.js";

// Abstand zum Tor, Flugzeit, Fallbeschleunigung im Bogen, Zeit im Boden, Schuss
const GAP = 190, FLY = 0.6, FALL = 2600, STICK = 0.3, SHOT = 1900;
// b.fxK: bis zu dieser Zeit zählt derselbe Zusammenstoß; SPARED (länger als jeder Super): die Blase hat ihn abgefangen und
// gilt für den ganzen Super, nicht nur für den ersten Schritt der Berührung
const SPARED = 9;

export default {
  super: {
    // Bogen zu einem Punkt vor dem Tor, aus der Nähe kurz vor den Schützen
    start(st, p, b) {
      const side = p.i ? -1 : 1, gl = p.i ? GOAL_W : W - GOAL_W, far = (gl - b.x) * side - GAP, d = far > 120 ? far : clamp(far, 0, 60);
      b.fxDX = side * d / FLY; b.fxDY = (G - b.r - 14 - b.y) / FLY - FALL * FLY / 2; b.vx = b.fxDX; b.vy = b.fxDY;
    },
    flug(st, b, dt, ziel) {
      if (b.fxP === 0) {
        b.vx = b.fxDX; b.vy = b.fxDY + FALL * b.fxT;
        if (b.vy > 0 && b.y + b.r > G - 18) { b.fxP = 1; b.fxTY = b.fxT + STICK; b.fxTX = b.x; ev(st, { t: "stuck", x: b.x, y: G }); }
      }
      if (b.fxP === 1) {
        b.x = b.fxTX; b.y = G - b.r - 2; b.vx = 0; b.vy = 0;   // sitzt fest, auch wenn jemand dagegenläuft
        if (b.fxT > b.fxTY) { b.fxP = 2; aim(b, ziel.x, ziel.y, SHOT); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.6;
    },
    preis(st, p, b, away) { p.vx = away * 340; p.vy = Math.min(p.vy, -pv(520)); p.onG = false; p.knock = Math.max(p.knock, 0.3); p.stun = Math.max(p.stun, 0.35); ev(st, { t: "prick", i: p.i, x: p.x, y: p.y }); },
    schon: b => b.fxK === SPARED,
    beruehrt(st, p, b, sicher) {
      if (b.fxP !== 1 || (b.fxK && !(b.fxT < b.fxK))) return false;
      if (sicher) b.fxK = SPARED; else if (!b.fxK) b.fxK = b.fxT + 0.3;
      return true;
    },
    boden: (st, b) => b.fxP === 1,
  },
};
