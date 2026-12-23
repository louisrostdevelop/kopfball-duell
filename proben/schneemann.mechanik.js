// Eimerpost: wer den Eimer tritt, schickt ihn zurück; wer nur dasteht, hat ihn am Fuß
import { BAR_T, G, barY, clamp, dhypot, ev, pr } from "../../werkzeug.js";
const SENKEN = 0.2, ANFAHRT = 0.2, V = 860, JE = 130, MAX = 4, HUPF = 0.45, HV = 480, HOCH = 135, DANACH = 360;
const seite = b => (b.fxO ? -1 : 1);
const tritt = p => p.lgS === 1 || (p.lgS === 3 && p.lgT < 0.08 && !p.lgBl) || p.slide > 0 || !!p.bomb;
export default {
  super: {
    groesse: 1.4,
    start(st, p, b) { b.vx = 0; b.vy = 0; b.fxBY = b.y; b.fxDX = 0; },
    flug(st, b, dt) {
      const s = seite(b), T = b.fxT, unten = G - b.r - 2;
      if (b.fxP === 1) {                                   // Hüpfer über den, der ihn mit dem Körper traf
        const k = (T - b.fxTY) / HUPF; b.ghost = 0.02;
        if (k >= 1) { b.vx = s * DANACH; b.vy = 0; return true; }
        const y = Math.max(barY(st, b.fxO ? 0 : 1) + BAR_T / 2 + b.r + 6, unten - HOCH * 4 * k * (1 - k));
        b.vx = s * HV; b.vy = (Math.min(y, unten) - b.y) / dt; return false;
      }
      const v = V + JE * b.fxK, k = b.fxK || T >= SENKEN ? clamp((T - (b.fxK ? 0 : SENKEN)) / ANFAHRT, 0, 1) : 0;
      b.vx = s * v * k; b.vy = ((T < SENKEN && !b.fxK ? b.fxBY + (unten - b.fxBY) * T / SENKEN : unten) - b.y) / dt;
      return T > 2.9;
    },
    boden: () => true,
    schon: b => b.fxDX === 1,                              // tritt der Gegner gerade? dann kein Preis, Blase bleibt
    wirkung: { dauer: 1.2, tempo: 0.85, sprung: 0.6 },
    beruehrt(st, p, b, sicher) {
      if (b.fxP === 1) return true;
      if (b.fxDX === 1) {
        if (b.fxK >= MAX) return false;
        b.fxO = p.i; b.lt = p.i; b.ltk = "super"; b.ltx = p.x; b.fxK++; b.fxT = 0; b.fxDX = 0; b.nhT = 0;
        ev(st, { t: "obs", x: b.x, y: b.y, v: 600, k: "eimer" }); return true;
      }
      if (sicher) return false;
      b.fxP = 1; b.fxTY = b.fxT; return true;
    },
  },
  schritt(st) {
    const b = st.b; if (b.fx !== "eimer") return;
    const q = st.p[1 - b.fxO]; b.fxDX = tritt(q) ? 1 : 0;
    if (dhypot(b.x - q.x, b.y - q.y) < pr(q) + b.r + 60) q.pushCD = Math.max(q.pushCD, 0.02);
  },
};
