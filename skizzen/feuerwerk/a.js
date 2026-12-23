// A „Knaller und Knallerbse“: zwei Raketen steigen. Die des Gegners verpufft zu einem winzigen Köpfchen,
// die des Schützen malt seinen Kopf riesig in den Nachthimmel.
import { COL, ENDE, INK, TAU, L, at, aus, back, clamp, einmal, ell, eo, feld, layer, blit, mix, poly, rand, rng, shape, smooth, staub, welt, GOAL_W, W } from "../kit.js";
import { bild, funkenbild, glitzer, nacht, tropfen } from "./bild.js";

const KNALL = 0.5, PUFF = 0.36, Y = -214;
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.ende;
function rakete(c, col, t) {
  const f = 1 + 0.18 * Math.sin(t * 40);
  shape(c, q => { q.moveTo(-15, 44); q.quadraticCurveTo(-20, 78, 0, 104 * f); q.quadraticCurveTo(20, 78, 15, 44); }, "#ff9a1f", INK, L); shape(c, q => { q.moveTo(-7, 44); q.quadraticCurveTo(-9, 62, 0, 78 * f); q.quadraticCurveTo(9, 62, 7, 44); }, "#fff3b0", null);
  blit(c, layer("fwa-rak" + col, -50, -90, 50, 60, q => {
    for (const d of [-1, 1]) shape(q, poly([[d * 20, 12], [d * 42, 50], [d * 18, 42]]), COL.gold, INK, L);
    shape(q, u => u.rect(-24, -38, 48, 84), "#fff", INK, L); q.fillStyle = col; for (const y of [-26, 4, 34]) { q.beginPath(); q.moveTo(-22, y); q.lineTo(22, y - 16); q.lineTo(22, y - 2); q.lineTo(-22, y + 12); q.fill(); }
    q.fillStyle = "rgba(20,24,60,.22)"; q.fillRect(10, -36, 12, 80);
    shape(q, poly([[-34, -36], [0, -84], [34, -36]]), col, INK, L); q.fillStyle = "rgba(255,255,255,.55)"; q.beginPath(); q.moveTo(-18, -42); q.lineTo(-4, -64); q.lineTo(-6, -42); q.fill();
  }));
}
export default {
  dur: ENDE, still: 1.05, hoch: 372, react: { opp: ["russ", 0.42] },
  start(s, a) {
    s.g = ort(s, 1 - s.i); const p = ort(s, s.i);
    s.X = [430, 340, 540, 650, 760, 250].reduce((m, x) => { const n = v => Math.max(0, 300 - Math.abs(v - s.g)) * 3 + Math.abs(v - p) * 0.4; return n(x) < n(m) ? x : m; });
    s.b = bild(s.ch, 1, 310, 238, 6.6); s.kl = bild(s.gegner, 1, 84, 74, 6);
    a.shake(8); staub(s, a, s.X, 70, 10);
  },
  back(c, s, a) {
    const t = s.t, k = t - KNALL, ende = clamp((t - 1.32) / 0.28, 0, 1);
    nacht(c, s);
    einmal(s, "bumm", KNALL, () => { a.shake(26); for (let i = 0; i < a.n(34); i++) { const w = rand(0, TAU), v = rand(300, 760); a.P({ type: "spark", ...welt(s, s.X, Y), vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.6, g: 500, drag: 2, life: rand(0.5, 0.9), size: rand(3, 6), col: i % 2 ? COL.gold : s.col }); } });
    feld(c, s, () => {
      const r = rng(5); c.fillStyle = "#fff"; c.globalAlpha = s.deck * smooth(t / 0.3) * aus(s) * 0.85; c.beginPath(); for (let i = 0; i < 46; i++) { const x = r(-150, 1500), y = r(-372, -120), g = r(1.5, 3.6); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fill(); c.globalAlpha = s.deck;
      if (k < 0) {
        const f = eo(t / KNALL), x = s.X + Math.sin(t * 12) * 10, y = mix(60, Y, f);
        shape(c, q => tropfen(q, s.X, 0, x, y + 60, 15), COL.gold, INK, L); shape(c, q => tropfen(q, s.X, 0, x, y + 60, 7), "#fff", null);
        at(c, x, y, Math.cos(t * 12) * 0.12, 1.75, () => rakete(c, s.col, t));
        return;
      }
      // Blüte: dicke Leuchtspuren in drei Farben, wächst aus der Mitte
      const auf = eo(k / 0.3), fall = ende * ende;
      c.save(); c.translate(s.X, Y + fall * 60); c.globalAlpha = s.deck * (1 - ende);
      c.scale(auf, auf); blit(c, layer("fwa-blume" + s.col, -400, -172, 400, 222, q => {
        for (const [n, r0, w0, col, o] of [[14, 1, 21, s.col, 0], [14, 0.82, 16, COL.gold, 0.5]]) for (let i = 0; i < n; i++) {
          const w = (i + o) / n * TAU, co = Math.cos(w), si = Math.sin(w), l = r0 * (i % 2 ? 1 : 0.88), x = co * 372 * l, y = si * (si < 0 ? 152 : 200) * l;
          shape(q, u => tropfen(u, 0, 0, x, y, w0), col, INK, L); shape(q, ell(x - 2, y - 3, w0 * 0.42), "#fff", null);
        }
      }));
      c.restore();
      // Kopf: Funken fliegen aus der Mitte an ihren Platz, stehen, rieseln herab
      const z = clamp(k / 0.26, 0, 1), sp = back(k / 0.3);
      if (z < 1 && !a.calm) punkte(c, s, s.b, s.X, Y, eo(z), 0);
      else if (ende > 0 && !a.calm) punkte(c, s, s.b, s.X, Y, 1, ende);
      else at(c, s.X, Y, a.calm ? 0 : Math.sin(k * 7) * 0.035, a.calm ? 1 : Math.max(1, 1 + (sp - 1) * 0.6 + Math.sin(k * 9) * 0.012), () => {
        blit(c, funkenbild("fwa-kopf" + s.ch + s.col, s.b, s.col, 2.7, 0.92));
      });
      if (!ende && z >= 1) for (const [x, y, o] of [[-178, -96, 0], [186, -62, 1.4], [-206, 58, 2.6], [170, 96, 3.6]]) glitzer(c, s.X + x, Y + y, 26 * (a.calm ? 1 : 0.8 + 0.2 * Math.sin(k * 7 + o)), "#fff8c8");
    });
  },
  front(c, s, a) {
    // Die kleine Rakete des Gegners: hüpft hoch, „pfft“, graues Wölkchen mit Köpfchen
    const t = s.t, k = t - PUFF;
    feld(c, s, () => {
      const y = -212;
      if (k < 0) { const f = t / PUFF; at(c, s.g + Math.sin(t * 34) * 9, mix(-110, y, eo(f)), Math.sin(t * 34) * 0.35, 0.62, () => rakete(c, "#93a0bd", t)); return; }
      const g = back(k / 0.2) * aus(s, 0.2), sinkt = a.calm ? 0 : Math.max(0, k - 0.2) * 16;
      at(c, s.g, y + sinkt, a.calm ? 0 : Math.sin(k * 8) * 0.08, g, () => {
        blit(c, layer("fwa-puff" + s.gegner, -90, -75, 90, 75, q => {
          const w = [[-46, 6, 26], [-26, -24, 28], [12, -34, 27], [44, -10, 28], [34, 24, 26], [-8, 32, 28], [-38, 26, 20]];
          q.beginPath(); for (const [x, yy, r] of w) { q.moveTo(x + r, yy); q.arc(x, yy, r, 0, TAU); } q.lineWidth = 10; q.strokeStyle = INK; q.stroke(); q.fillStyle = "#aab4cc"; q.fill(); q.beginPath(); for (const [x, yy, r] of w) { q.moveTo(x + r - 7, yy - 5); q.arc(x - 1, yy - 5, r - 6, 0, TAU); } q.fillStyle = "#d5dbea"; q.fill();
          q.save(); q.scale(0.92, 0.92); q.drawImage(s.kl.cv, s.kl.ox, s.kl.oy, s.kl.g, s.kl.g); q.restore();
        }));
      });
    });
  },
  ton({ osc, noise }) {
    osc("sine", 500, 1900, 0.46, 0.12); noise(0.45, 0.16, "bandpass", 900, 2, 0, 3200);
    osc("triangle", 620, 140, 0.22, 0.16, PUFF); noise(0.12, 0.12, "lowpass", 900, 1, PUFF);
    osc("sine", 120, 34, 0.55, 0.8, KNALL); noise(0.5, 0.5, "lowpass", 1600, 0.7, KNALL, 200);
    for (let i = 0; i < 14; i++) noise(0.04, 0.16, "highpass", 4200, 1, KNALL + 0.22 + i * 0.06);
  },
};
/** Funken einzeln, nach Farbe gebündelt; f 0..1 Flug aus der Mitte, e 0..1 herabrieseln */
function punkte(c, s, b, X, Y0, f, e) {
  if (!b.topf) { b.topf = new Map(); b.pts.forEach((p, i) => { const l = b.topf.get(p[2]) || []; l.push([p[0], p[1], (i * 0.618) % 1]); b.topf.set(p[2], l); }); }
  c.save(); c.translate(X, Y0); c.globalAlpha = s.deck * (1 - e * e); c.lineWidth = 6.4 * (1 - e * 0.4);
  for (const [col, l] of b.topf) { c.strokeStyle = col; c.beginPath(); for (const [x, y, u] of l) { const g = e * e * (90 + 190 * u), q = f * (0.9 + 0.1 * f + (1 - f) * u * 0.5), v = Math.max(0, q - (1 - f) * 0.35); c.moveTo(x * v * (1 + e * 0.15), y * v + g * 0.75); c.lineTo(x * q * (1 + e * 0.15) + 0.1, y * q + g); } c.stroke(); }
  c.restore();
}
