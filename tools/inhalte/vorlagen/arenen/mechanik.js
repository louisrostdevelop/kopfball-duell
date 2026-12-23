// Eigener Zustand: alle 8 s hebt eine Böe hohe Bälle leicht an. Eigenes Bauteil: Luftkissen am Boden, das den Ball nach oben wirft und danach kurz Luft holt (o.z.leer, Sekunden)
import { G, STEP, ballG, ev, pr } from "../../werkzeug.js";

const LADEN = 1.2, HOCH = 260, ZEIT = LADEN;   // Pause danach, Höhe des Wurfs in Pixeln

const BOE = 8, AB = 7;   // Takt, die letzte Sekunde weht es

export default {
  // Zustand der Arena: reist im Spielstand mit, die Zeichnung bekommt ihn als s.z. grenzen beschreibt jedes Feld
  zustand: () => ({ uhr: 0 }), grenzen: { uhr: [0, BOE] },
  schritt(st, z, dt) { z.uhr += dt; if (z.uhr >= BOE) z.uhr = 0; },
  ball(st, z, b, dt) { if (z.uhr > AB && !b.fx && !b.stick && b.y < 450) b.vy -= 900 * dt; },   // z nur lesen
  hindernisse: {
    "ID-kissen": {
      // Zustand des Bauteils liegt in o.z und wird mit übertragen; grenzen sagt, was darin stehen darf
      grenzen: { leer: [-1, ZEIT] },
      start(st, o) { o.z = { leer: 0 }; },
      takt(st, o) {   // einmal je Schritt, auch bei Anstoß und Torjubel
        const b = st.b, drauf = Math.abs(b.x - o.x) < o.w / 2 && b.y + b.r > G - 30;
        if (o.z.leer > 0) o.z.leer -= STEP;
        else if (drauf && st.ph === "play") { o.z.leer = ZEIT; ev(st, { t: "obs", x: b.x, y: G, v: 600, k: "ID-kissen" }); }
      },
      ball(st, b, o) {   // auch in der Vorausrechnung des Bots: nur den Ball ändern
        if (o.z.leer > 0 || Math.abs(b.x - o.x) > o.w / 2 || b.y + b.r < G - 12) return;
        b.y = G - 12 - b.r; b.vy = -Math.sqrt(2 * ballG(st) * HOCH);
      },
      spieler(st, p, o) {
        if (o.z.leer <= 0 && p.onG && p.vy >= 0 && Math.abs(p.x - o.x) < o.w / 2 - pr(p) * 0.4) { p.vy = -420; p.onG = false; p.coy = 0; }
      },
    },
  },
};
