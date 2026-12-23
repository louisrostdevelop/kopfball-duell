// Vorlage: ein Ballon in Teamfarbe steigt vor dem Tor auf und platzt zu Konfetti
import { G, INK, TAU, clamp, ell, eo, poly, rand, shape } from "../../zeichnen.js";

export default {
  dur: 1.6,        // Sekunden; danach beginnt die Wiederholung
  hoch: 330,       // Höhe der Zeichnung: das Spiel wählt s.gr so, dass sie unter das Band mit dem Tor-Text passt
  // s: { x, y Tor, dir ins Feld, i Schütze, col Teamfarbe, t, dur, gr Größe, pos Orte der Spieler }, a: { P(teilchen), n(anzahl), shake(k) … }
  start(s) { s.platz = s.x + s.dir * 260; },
  back(c, s) { const k = clamp(s.t / 0.3, 0, 1); shape(c, ell(s.platz, G - 4, 90 * k * s.gr, 12 * k), "rgba(10,18,48,.25)", null); },
  front(c, s, a) {
    const k = eo(s.t / 1), y = G - (60 + 200 * k) * s.gr, r = 70 * s.gr * Math.min(1, s.t * 4);
    if (s.t < 1.05) {
      shape(c, q => { q.moveTo(s.platz, y + r); q.quadraticCurveTo(s.platz + 12, y + r * 1.6, s.platz, y + r * 2.2); }, null, INK, 4);
      shape(c, ell(s.platz, y, r * 0.88, r), s.col, INK, 6); shape(c, ell(s.platz - r * 0.3, y - r * 0.4, r * 0.16, r * 0.26, 0.5), "rgba(255,255,255,.7)", null);
      return;
    }
    if (!s.geplatzt && a) { s.geplatzt = true; for (let i = 0; i < a.n(60); i++) { const w = rand(0, TAU), v = rand(200, 700); a.P({ type: "conf", x: s.platz, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 200, life: rand(0.5, 0.9), size: rand(6, 12), col: i % 2 ? s.col : "#fff", g: 1200, rot: rand(0, 6), vr: rand(-9, 9) }); } }
    const q = (s.t - 1.05) / 0.4; if (q < 1) shape(c, poly(Array.from({ length: 16 }, (_, i) => { const w = i / 16 * TAU, d = r * (i % 2 ? 0.7 : 1.5) * (0.6 + q); return [s.platz + Math.cos(w) * d, y + Math.sin(w) * d]; })), `rgba(255,255,255,${1 - q})`, null);
  },
};
