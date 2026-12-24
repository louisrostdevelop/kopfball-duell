// Honigteppich: Die Rolle läuft aus, der Ball schwebt als Bienchen am Start. Dann ziehen die Hofbienen den Teppich weg, und
// der Ball fliegt im selben Augenblick los. Wer hochspringt, bleibt stehen und kommt an den Ball.
import { GOAL_W, W, aim, barY, clamp, dsin, ev } from "../../werkzeug.js";

// Beginn und Tempo der Rolle, trockene Strecke vor dem Tor, Ansage, Zug, Tempo im Zug, Lauftempo im Honig, Schuss, Klebeschuh, höchstens so tief schweben (über stehende Köpfe hinweg)
const ROLLE0 = 0.35, ROLLE = 2100, FREI = 330, FALTE = 0.15, ZUG = 0.3, ZIEH = 620, LAUF = 280, SCHUSS = 1800, KLEBT = 1, HOCH = 500;
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);
/** Steht p auf dem Teppich, den Kopf i gerade ausrollt? */
function klebt(st, p, i) {
  const b = st.b; if (b.fx !== "honig" || b.fxO !== i || p.i === i || !p.onG || p.shieldT > 0 || !b.fxTX) return false;
  const u = (p.x - b.fxBX) * seite(b);
  return u >= 0 && u <= Math.min(b.fxTX, ROLLE * (b.fxT - ROLLE0));
}

export default {
  super: {
    // fxBX, fxBY Start; fxTX Länge des Teppichs (nah am Tor: keiner); fxDX Zeitpunkt von Zug und Abflug; fxTY Höhe beim Schweben, fxDY im Tor (gleich, nur bei kleinen Toren tiefer)
    start(st, p, b) {
      const L = (linie(b) - b.x) * seite(b), by = barY(st, b.fxO ? 0 : 1); b.fxBX = b.x; b.fxBY = b.y; b.vx = 0; b.vy = 0;
      b.fxTX = L < 450 ? 0 : L - FREI; b.fxDX = b.fxTX ? ROLLE0 + b.fxTX / ROLLE + FALTE : ROLLE0; b.fxDY = Math.max(by + 56, Math.min(by + 86, HOCH)); b.fxTY = Math.min(b.fxDY, HOCH);
    },
    flug(st, b, dt) {
      if (b.fxP === 0) {
        if (b.fxT < ROLLE0) b.ghost = 0.02;   // beim Aufsteigen nicht zu fassen: Sonst endet der Super im Gedränge, bevor die Rolle läuft
        const k = Math.min(1, b.fxT / ROLLE0), y = b.fxBY + (b.fxTY - b.fxBY) * k * (2 - k) + 6 * dsin(b.fxT * 16);
        b.vx = (b.fxBX - b.x) / dt; b.vy = (y - b.y) / dt;
        if (b.fxT >= b.fxDX) { b.fxP = 1; aim(b, linie(b) + seite(b) * 60, b.fxDY, SCHUSS); ev(st, { t: "launch", x: b.x, y: b.y }); }
      }
      return b.fxT > 2.9;
    },
    wirkung: { dauer: KLEBT, tempo: 0.3, sprung: 0.75 },
  },
  // Nur fürs Bild: die Krone ist lose und pendelt dem Kopf nach (kipp quer, hub nach oben, v… ihr Tempo)
  zustand: () => ({ kipp: 0, vk: 0, hub: 0, vh: 0 }),
  grenzen: { kipp: [-1, 1], vk: [-60, 60], hub: [-1, 1], vh: [-60, 60] },
  schritt(st, z, dt, i) {
    const p = st.p[i], k = clamp(-p.vx / 1500, -0.34, 0.34), h = p.onG ? 0 : clamp(p.vy / 2600, -0.05, 0.3);
    z.vk = clamp(z.vk + ((k - z.kipp) * 210 - z.vk * 11) * dt, -60, 60) || 0; z.kipp = clamp(z.kipp + z.vk * dt, -1, 1) || 0;
    z.vh = clamp(z.vh + ((h - z.hub) * 320 - z.vh * 15) * dt, -60, 60) || 0; z.hub = clamp(z.hub + z.vh * dt, -1, 1) || 0;
  },
  // Computer als Königin: Während Teppich und Bienchen arbeiten, geht sie zurück und sichert ihr Tor
  bot(st, z, p, x, i) { const b = st.b; if (p.i === i && b.fx === "honig" && b.fxO === i) return { x: (b.fxO ? W - 420 : 420) }; },
  spieler(st, z, p, dt, i) {
    // Klebeschuh: die Zeit läuft erst am Boden (gehalten wird meist im Sprung), der nächste Absprung reißt ihn los
    if (p.wk && p.wk.k === "honig" && p.i !== i && !p.onG) { if (p.jHeld && p.jT < 0.012) delete p.wk; else p.wk.t = Math.min(KLEBT, p.wk.t + dt); }
    if (!klebt(st, p, i)) return;
    const b = st.b;
    if (b.fxT >= b.fxDX && b.fxT < b.fxDX + ZUG) p.vx = -seite(b) * ZIEH; else p.vx = clamp(p.vx, -LAUF, LAUF);
  },
};
