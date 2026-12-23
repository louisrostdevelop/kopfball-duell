// Maschine C „Jubelfabrik“: Oben fällt der Ball hinein, der Hammer schlägt im Takt, und jeder Schlag schießt eine Kopie des
// Torschützen aus dem Rohr. Sechs Stück landen als Menschenpyramide, obenauf der Ball. Der Gegner hat einen Aufziehschlüssel.
import { COL, ENDE, G, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rohr, shade, shape, smooth, staub, strich } from "../kit.js";
import { DUNKEL, MESSING, ROT, STAHL, hammer, knall, niete, strahlen, zahnrad } from "./teile.js";

const T0 = 0.32, DT = 0.085, FLUG = 0.18, ZIEL = [[-108, 0], [108, 0], [0, 0], [-54, -92], [54, -92], [0, -184]], BALLT = T0 + 6 * DT;
const MUND = [352, -232];
function kopie(c, s, sq = 0) {
  at(c, 0, 0, 0, 1 + sq, () => blit(c, layer("mas-kopie" + s.ch + s.col, -110, -170, 110, 8, q => {
    rohr(q, u => { for (const f of [-1, 1]) { u.moveTo(f * 26, -44); u.quadraticCurveTo(f * 56, -52, f * 58, -96); } }, 11, "#fff");
    for (const f of [-1, 1]) shape(q, box(f * 16 - 14, -12, 28, 13, 6), "#fff", INK, 4);
    const r = box(-30, -52, 60, 42, 13); shape(q, r, s.col, null); inside(q, r, () => { q.fillStyle = shade(s.col, -0.28); q.fillRect(-30, -24, 60, 16); }); shape(q, r, null, INK, L);
    drawHead(q, s.ch, 0, -84, 43, { dir: 1, mood: "happy", look: 0, t: 0 });
  }, 1.1)), 1 - sq);
}
export default {
  dur: ENDE, still: 1.15, hoch: 365, ball: true, react: { opp: ["masSchluessel", 0.9] },
  reaktionen: { masSchluessel: (p, r, k, e) => ({ mood: "sad", rot: Math.sin(k * 16) * 0.1 * e, front: c => { const f = Math.min(1, k * 7); c.globalAlpha = e; at(c, p.x, p.y - r * 0.98 - (1 - f) * 120, 0, r / 46, () => { rohr(c, q => { q.moveTo(0, 6); q.lineTo(0, -26); }, 11, MESSING); at(c, 0, -46, 0, 0.62 + 0.42 * Math.cos(k * 7), () => { for (const x of [-1, 1]) { shape(c, ell(x * 24, 0, 24, 22), MESSING, INK, 7); shape(c, ell(x * 25, 0, 9, 8), DUNKEL, INK, 4); } }, 1.05); shape(c, ell(0, -40, 9), "#fff1b8", INK, 4); }); c.globalAlpha = 1; } }) },
  start(s, a) { s.X = frei(s, [660, 740, 820, 900], 170); a.shake(10); staub(s, a, 140, 200, 14); },
  back(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s), auf = back(t / 0.24) * weg, tt = a.calm ? 0 : t; if (auf < 0.03) return;
    const n = Math.floor((t - T0) / DT), seit = t < T0 ? 1 : n > 6 ? t - BALLT : (t - T0) % DT, stoss = t < T0 ? 0 : Math.exp(-seit * 22), fertig = t - BALLT - FLUG;
    einmal(s, "voll", BALLT + FLUG, () => a.shake(16));
    feld(c, s, () => {
      if (fertig > 0 && a.hi) { c.save(); c.globalAlpha *= weg; strahlen(c, X, -180, 400 * eo(fertig / 0.15), tt * 0.5); c.restore(); }
      // Maschine
      at(c, 140, 0, 0, 1 + stoss * 0.03, () => {
        c.translate(-140, 0);
        // Rohr nach rechts oben
        at(c, 280, -160, 0, 1, () => { const z = -stoss * 16; at(c, z, 0, 0.82, 1, () => { shape(c, box(-44, -90, 88, 130, 10), "#8d6bff", INK, L + 1); c.fillStyle = "#b8a2ff"; c.fillRect(-32, -86, 12, 110); shape(c, poly([[-46, -78], [46, -78], [66, -124], [-66, -124]]), MESSING, INK, L + 1); shape(c, ell(0, -124, 66, 16), DUNKEL, INK, L); }); });
        blit(c, layer("mas-fabrik" + s.col, -80, -345, 330, 8, q => {
          shape(q, poly([[-60, -336], [100, -336], [62, -262], [-22, -262]]), MESSING, INK, L + 1); q.beginPath(); q.moveTo(-34, -324); q.lineTo(-10, -278); strich(q, 9, "#fff1b8");
          const f = box(-50, -266, 350, 262, 24); shape(q, f, "#23b5a8", null); inside(q, f, () => { q.fillStyle = "#7ff0dc"; q.fillRect(-50, -266, 350, 16); q.fillStyle = "#147f86"; q.fillRect(-50, -54, 350, 60); for (let x = -70; x < 320; x += 50) shape(q, poly([[x, 0], [x + 25, 0], [x + 50, -34], [x + 25, -34]]), COL.gold, null); }); shape(q, f, null, INK, L + 2); q.beginPath(); q.moveTo(-50, -36); q.lineTo(300, -36); strich(q, L, INK);
          shape(q, box(-26, -240, 302, 180, 18), DUNKEL, INK, L + 1); niete(q, [[-38, -250], [288, -250], [-38, -48], [288, -48]], 6);
        }));
        inside(c, box(-23, -237, 296, 174, 16), () => {
          const g = tt * 6; zahnrad(c, 48, -98, 58, g, MESSING); zahnrad(c, 152, -130, 44, -g * 1.3, "#ff7aa8", "#c43d70"); zahnrad(c, 232, -100, 36, g * 1.6, "#7fe3d0", "#2a9c8c"); zahnrad(c, 234, -190, 30, -g * 1.9);
          // Rutsche
          rohr(c, q => { q.moveTo(-20, -196); q.lineTo(170, -166); }, 11, s.col);
          if (t > 0.2 && t < 0.36) { const q = (t - 0.2) / 0.16; drawBall(c, s.skin, mix(10, 190, q), mix(-226, -196, q) + 2, 24, q * 9); }
        });
        c.beginPath(); c.moveTo(-6, -222); c.lineTo(-6, -170); strich(c, 7, "rgba(255,255,255,.5)");
        if (t < 0.22) { const q = clamp((t - 0.03) / 0.17, 0, 1); if (q < 1) { c.save(); c.beginPath(); c.rect(-400, -700, 900, 366); c.rect(-400, -700, 340, 800); c.clip(); drawBall(c, s.skin, mix(-90, 20, q), mix(s.y - G, -290, q) - Math.sin(q * Math.PI) * 60, 30, q * 8); c.restore(); } }
        // Taktknopf und Hammer obendrauf
        const h = t < T0 ? smooth((t - 0.12) / 0.14) * (1 - clamp((t - T0 + 0.05) / 0.05, 0, 1) ** 2) : n < 6 ? Math.sin(clamp(seit / DT, 0, 1) * Math.PI) : eo((t - BALLT) / 0.2);
        shape(c, box(118, -282 + stoss * 8, 56, 20, 7), ROT, INK, L); hammer(c, 268, -262, -1.28 + h * 0.75, 122, 0.62);
      }, auf * (1 - stoss * 0.05));
      // Pyramide
      const wip = a.calm || fertig < 0 ? 0 : Math.sin(fertig * 14) * 0.035 * Math.exp(-fertig * 2);
      at(c, X, 0, wip, weg, () => ZIEL.forEach(([zx, zy], i) => {
        const e = t - T0 - i * DT; if (e < 0) return; const q = clamp(e / FLUG, 0, 1), la = e - FLUG, hop = fertig > 0 && !a.calm ? -Math.abs(Math.sin(fertig * 9)) * 7 * (-zy / 92) * Math.min(1, fertig * 5) : 0;
        const x = mix(MUND[0] - X, zx, q), y = mix(MUND[1] + 60, zy, q) - Math.sin(q * Math.PI) * (50 - zy * 0.1) + hop;
        at(c, x, y, 0, 1, () => { if (q < 1) { c.translate(0, -60); c.rotate(q * TAU); c.translate(0, 60); const g = 0.5 + 0.5 * q; c.scale(g, g); } kopie(c, s, la > 0 && la < 0.16 && !a.calm ? 0.16 * Math.sin(la / 0.16 * Math.PI) : 0); });
      }));
      const e = t - BALLT; if (e > 0) { const q = clamp(e / FLUG, 0, 1); at(c, X, 0, wip, weg, () => drawBall(c, s.skin, mix(MUND[0] - X, 0, q), mix(MUND[1], -336 - (fertig > 0 && !a.calm ? Math.abs(Math.sin(fertig * 9)) * 16 * Math.min(1, fertig * 5) : 0), q) - Math.sin(q * Math.PI) * 30, 28, q * 6 + tt * 4)); }
      if (t >= T0 && n <= 6) knall(c, MUND[0] + 10, MUND[1] - 6, 56, 0.25 + seit / DT * 0.7);
    });
  },
  ton({ osc, noise }) {
    noise(0.2, 0.2, "bandpass", 900, 2, 0.03, 2400);
    for (let i = 0; i < 7; i++) { const f = [262, 294, 330, 392, 440, 523, 659][i], z = T0 + i * DT; osc("square", 1500, 1200, 0.02, 0.07, z); osc("sine", 140, 60, 0.07, 0.4, z); osc("triangle", f, f * 1.02, 0.12, 0.22, z + 0.02); }
    [523, 659, 784].forEach(f => osc("sawtooth", f, f, 0.4, 0.07, BALLT + FLUG));
  },
};
