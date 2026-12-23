// Honigteppich: Rolle läuft aus, der Ball schwebt als Bienchen am Start; dann ziehen die Hofbienen am Teppich und der Ball fliegt los
import { GOAL_W, W, aim, barY, dsin, ev } from "../../werkzeug.js";
const ROLLE0 = 0.35, ROLLE = 1600, FREI = 330, FALTE = 0.2, ZUG = 0.3, ZIEH = 620, LAUF = 280, SCHUSS = 1300;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
export default {
  super: {
    start(st, p, b) {
      const L = (linie(b) - b.x) * seite(b); b.fxBX = b.x; b.fxBY = b.y; b.vx = 0; b.vy = 0;
      b.fxTX = Math.max(0, L - FREI);                                  // Länge des Teppichs
      if (L < 450) b.fxTX = 0;
      b.fxDX = b.fxTX ? ROLLE0 + b.fxTX / ROLLE + FALTE : ROLLE0;      // Zug und Abflug
      b.fxTY = barY(st, b.fxO ? 0 : 1) + 56;
    },
    flug(st, b, dt) {
      if (b.fxP === 0) {
        const k = Math.min(1, b.fxT / 0.35), y = b.fxBY + (b.fxTY - b.fxBY) * k * (2 - k) + 6 * dsin(b.fxT * 16);
        b.vx = (b.fxBX - b.x) / dt; b.vy = (y - b.y) / dt;
        if (b.fxT >= b.fxDX) { b.fxP = 1; aim(b, linie(b) + seite(b) * 60, b.fxTY, SCHUSS); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.9;
    },
    wirkung: { dauer: 0.6, tempo: 0.3, sprung: 0.75 },
  },
  spieler(st, z, p, dt, i) {
    const b = st.b;
    if (p.wk && p.wk.k === "honig" && !p.onG && p.vy < 0 && p.jHeld) delete p.wk;     // Sprung reißt los
    if (b.fx !== "honig" || b.fxO !== i || p.i === i || !p.onG || p.shieldT > 0 || !b.fxTX) return;
    const u = (p.x - b.fxBX) * seite(b), vorn = Math.min(b.fxTX, ROLLE * (b.fxT - ROLLE0));
    if (u < 0 || u > vorn) return;
    if (b.fxT >= b.fxDX && b.fxT < b.fxDX + ZUG) p.vx = -seite(b) * ZIEH;
    else p.vx = Math.max(-LAUF, Math.min(LAUF, p.vx));
  },
};
