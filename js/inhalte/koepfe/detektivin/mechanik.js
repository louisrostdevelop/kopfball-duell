// Super Roter Faden: Nadel für Nadel um den Gegner herum. Jede wird erst gesteckt, wenn die letzte sitzt, und zwar nach dem
// Ort des Gegners in diesem Moment. Wer den Ball berührt, ist kurz winzig (p.miniT: verkehrt herum durch die Lupe)
import { G, GOAL_W, W, barY, clamp, dhypot, ev } from "../../werkzeug.js";

// Pause vor Nadel 1, 2, 3, Tempo am Faden, höchste Nadel (unter der Anzeigetafel), Abstand der zweiten Nadel hinter dem Gegner
const P0 = 0.3, P1 = 0.25, P2 = 0.2, V = 1750, HOCH = 230, HINTER = 220, ENDE = 2.8, WINZIG = 1.5;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);

/** Nächste Nadel (b.fxP = Nummer der Strecke 0, 1, 2) nach dem Ort des Gegners b.fxK; (x, y) = Nadel, an der der Ball sitzt */
function stecke(st, b, x, y) {
  const s = seite(b), gl = linie(b), by = barY(st, b.fxO ? 0 : 1), rest = (gl - x) * s, u = clamp((b.fxK - x) * s, 0, rest);
  b.fxBX = x; b.fxBY = y;
  if (b.fxP === 0) {   // über ihn
    const hin = rest < 420 ? Math.min(rest * 0.35, rest - b.r - 30) : clamp(u, 160, rest - 260);   // dicht am Tor ein Stück zurück, sonst streift der Ball die Latte
    b.fxTX = x + s * hin; b.fxTY = Math.max(HOCH, y - 40 - 1.4 * Math.abs(hin));
  } else if (b.fxP === 1) {   // hinter ihn knapp über den Boden; ist dort kein Platz, vor ihn; dicht am Tor schon unter Lattenhöhe
    const davor = u + HINTER > rest - 180;
    b.fxTX = x + s * Math.max(20, davor ? Math.min(rest - 180, u - 240) : u + HINTER);
    b.fxTY = !davor ? Math.min(G - 29, G - b.r - 5) : rest < 200 ? by + Math.max(60, b.r + 20) : Math.max(400, by - 35);
  } else { b.fxTX = gl + s * 12; b.fxTY = by + Math.max(80, b.r + 14); }   // oben ins Tor, für einen Sprung noch erreichbar; auch ein großer Ball streift die Latte nicht
}
const nadel = (x, y) => ({ x, y });

export default {
  super: {
    start(st, p, b) { b.vx = 0; b.vy = 0; b.fxK = st.p[1 - p.i].x; stecke(st, b, b.x, b.y); b.fxDX = P0; },
    // fxP: Strecke 0, 1, 2 (3 = ins Netz), fxBX/fxBY letzte, fxTX/fxTY nächste Nadel, fxDX Abfahrt
    flug(st, b, dt) {
      if (b.fxP === 3) { b.vx = seite(b) * 1500; b.vy = 0; return b.fxT > ENDE; }
      const L = dhypot(b.fxTX - b.fxBX, b.fxTY - b.fxBY) || 1, k = clamp((b.fxT - b.fxDX) * V / L, 0, 1);
      const x = b.fxBX + (b.fxTX - b.fxBX) * k, y = b.fxBY + (b.fxTY - b.fxBY) * k;
      b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt;
      if (k === 1) {
        b.fxP++; ev(st, { t: "launch", x, y });
        if (b.fxP < 3) { stecke(st, b, x, y); b.fxDX = b.fxT + (b.fxP === 1 ? P1 : P2); }
      }
      return b.fxT > ENDE;
    },
    preis(st, p) { p.miniT = Math.max(p.miniT, WINZIG); p.bigT = 0; },   // wie das Power-up: ein Riesenkopf ist damit vorbei
    wirkung: { dauer: 0.9 },   // nur das Bild der Lupe, bremst nicht
  },
  // Für das Bild (feld): gesteckte Nadeln, Ruck am Faden bei jeder neuen Nadel und Riss (laufen von 1 auf 0) mit Ort, eigenes oder fremdes Tor gerade gefallen
  zustand: () => ({ nadeln: [], riss: 0, ruck: 0, x: 0, y: 0, an: false, tor: false }),
  grenzen: { nadeln: { liste: 4, von: { x: [-500, 9000], y: [-900, 1500] } }, riss: [-1, 1], ruck: [-1, 1], x: [-500, 9000], y: [-900, 1500], an: true, tor: true },
  schritt(st, z, dt, i) {
    const b = st.b, an = b.fx === "faden" && b.fxO === i;
    if (z.riss > 0) z.riss = Math.max(0, z.riss - dt / 0.8);
    if (z.ruck > 0) z.ruck = Math.max(0, z.ruck - dt / 0.35);
    if (an) {
      b.fxK = st.p[1 - i].x;
      if (!z.an || b.fxT === 0) { z.nadeln = [nadel(b.fxBX, b.fxBY), nadel(b.fxTX, b.fxTY)]; z.riss = 0; z.ruck = 1; }
      if (b.fxP < 3 && z.nadeln.length < b.fxP + 2) { z.nadeln.push(nadel(b.fxTX, b.fxTY)); z.ruck = 1; }
      z.x = clamp(b.x, -500, 9000); z.y = clamp(b.y, -900, 1500);
    } else if (z.an) z.riss = 1;
    z.an = an;
  },
  spieler(st, z, p, dt, i) { if (p.i === i) z.tor = st.ph === "goal"; },
};
