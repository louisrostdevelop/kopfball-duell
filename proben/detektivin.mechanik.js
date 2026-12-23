// Roter Faden: Nadel für Nadel um den Gegner herum, jede erst gesteckt, wenn die letzte sitzt
import { G, GOAL_W, W, barY, clamp, dhypot, ev } from "../../werkzeug.js";
const P0 = 0.3, P1 = 0.25, P2 = 0.16, V = 1750, HOCH = 150, HINTER = 220;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
// nächste Nadel (b.fxP = Nummer der Strecke 0, 1, 2) nach dem Ort des Gegners b.fxK
function stecke(st, b) {
  const s = seite(b), gl = linie(b), rest = (gl - b.x) * s, u = clamp((b.fxK - b.x) * s, 0, rest);
  b.fxBX = b.x; b.fxBY = b.y;
  if (b.fxP === 0) { const hin = rest < 420 ? rest * 0.35 : clamp(u, 160, rest - 260); b.fxTX = b.x + s * hin; b.fxTY = Math.max(HOCH, b.y - 40 - 1.4 * hin); }
  else if (b.fxP === 1) { const davor = u + HINTER > rest - 180; b.fxTX = b.x + s * Math.max(20, davor ? Math.min(rest - 180, u - 240) : u + HINTER); b.fxTY = davor ? 400 : G - 29; }
  else { b.fxTX = gl + s * 12; b.fxTY = barY(st, b.fxO ? 0 : 1) + 37 + 6; }
}
export default {
  super: {
    start(st, p, b) { b.vx = 0; b.vy = 0; b.fxK = st.p[1 - p.i].x; stecke(st, b); b.fxDX = P0; b.fxDY = 0; },
    flug(st, b, dt) {
      // fxDX: Abfahrt der laufenden Strecke
      const s = seite(b), L = dhypot(b.fxTX - b.fxBX, b.fxTY - b.fxBY) || 1;
      if (b.fxP === 3) { b.vx = s * 1500; b.vy = 0; return b.fxT > 2.8; }
      const k = clamp((b.fxT - b.fxDX) * V / L, 0, 1), x = b.fxBX + (b.fxTX - b.fxBX) * k, y = b.fxBY + (b.fxTY - b.fxBY) * k;
      b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt;
      if (k === 1) {
        b.fxP++; ev(st, { t: "launch", x, y });
        if (b.fxP < 3) { const ox = b.x, oy = b.y; b.x = x; b.y = y; stecke(st, b); b.x = ox; b.y = oy; b.fxDX = b.fxT + (b.fxP === 1 ? P1 : P2); }
      }
      return b.fxT > 2.8;
    },
    preis(st, p) { p.miniT = Math.max(p.miniT, 1.5); },
  },
  schritt(st, z, dt, i) { const b = st.b; if (b.fx === "faden" && b.fxO === i) b.fxK = st.p[1 - i].x; },
};
