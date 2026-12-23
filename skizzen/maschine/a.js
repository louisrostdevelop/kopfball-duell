// Maschine A „Ein einziges Popcorn“: Der Ball fährt ins Popcornwägelchen, wird im Glaskasten heiß und dick, der Hammer haut
// auf den Knopf, und PLOPP: der Ball ist zu einem einzigen Riesenpopcorn aufgepoppt, das Dach sitzt ihm als Hütchen auf.
import { COL, ENDE, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, glow, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, staub, star, strich, welt } from "../kit.js";
import { CREME, DUNKEL, MESSING, ROT, band, flocke, hammer, knall, niete, popcorn, strahlen, zahnrad } from "./teile.js";

const POP = 0.8;
const KU = [[-150, 40, 62], [150, 44, 60], [-60, 72, 58], [62, 76, 56], [-184, -28, 56], [186, -24, 58], [-118, -66, 66], [120, -62, 68], [-6, -84, 74], [-66, 0, 78], [74, 4, 76], [2, 30, 66]];
const dach = c => blit(c, layer("mas-dach", -180, -80, 180, 30, q => {
  const f = u => { u.moveTo(-120, -58); u.lineTo(120, -58); u.lineTo(164, 0); for (let k = 0; k < 8; k++) u.arc(143.5 - k * 41, 0, 20.5, 0, Math.PI); u.closePath(); };
  shape(q, f, "#fff", null); inside(q, f, () => { for (let k = 0; k < 8; k += 2) shape(q, poly([[-164 + k * 41, 24], [-123 + k * 41, 24], [-123 + k * 41, 0], [-90 + k * 30, -60], [-120 + k * 30, -60], [-164 + k * 41, 0]]), ROT, null); q.fillStyle = "rgba(20,20,70,.18)"; q.fillRect(-180, 0, 360, 30); });
  shape(q, f, null, INK, L + 1); shape(q, box(-128, -70, 256, 16, 7), MESSING, INK, L);
}));
/** Kleines Popcorn spritzt hinter dem Riesen hervor (vorn = 0), am Boden liegt es vor ihm (vorn = 1) */
function regen(c, s, a, vorn) {
  const k = s.t - POP, weg = aus(s, 0.15), n = a.n(26);
  for (let i = 0; i < n; i++) { const [vx, vy, g, vr, x] = s.fl[i], y = -190 + vy * k + 1500 * k * k, liegt = y > -60; if (liegt === !!vorn) flocke(c, s.X + x + vx * Math.min(k, 0.75), Math.min(y, -10), vr * Math.min(k, 0.7), g * weg); }
}
export default {
  dur: ENDE, still: 1.08, hoch: 368, ball: true, react: { opp: ["masPopcorn", 0.98] },
  reaktionen: { masPopcorn: (p, r, k, e) => ({ mood: "sad", front: c => { c.globalAlpha = e; const f = Math.min(1, k * 6), y = p.y - r * 1.02 - (1 - f) * 120; for (const [x, o, w, g] of [[-0.55, 0.12, 0.4, 1], [0.55, 0.1, 2, 1], [0, -0.28, 1, 1.35]]) flocke(c, p.x + x * r, y + o * r, w, g * r / 36); c.globalAlpha = 1; } }) },
  start(s, a) { s.X = frei(s, [600, 550, 500], 160); s.fl = []; const r = rng(23); for (let k = 0; k < 26; k++) s.fl.push([r(-900, 900), r(-620, -120), r(0.7, 1.5), r(-9, 9), r(-120, 120)]); a.shake(8); staub(s, a, s.X, 190, 12); },
  back(c, s, a) {
    const t = s.t, X = s.X, auf = back(t / 0.26), weg = aus(s), k = t - POP, pop = k > 0, lauf = a.calm ? 0 : t;
    einmal(s, "bumm", POP, () => { a.shake(30); staub(s, a, X, 230, 14, "rgba(255,240,190,.8)"); });
    feld(c, s, () => {
      c.globalAlpha *= Math.min(1, weg * 1.5);
      if (pop && a.hi) { c.save(); c.globalAlpha *= weg; strahlen(c, X, -200, 470 * eo(k / 0.15), lauf * 0.5); c.restore(); }
      c.translate(0, (1 - weg) * 60); 
      // Förderband vom Tor herauf
      c.save(); c.scale(1, auf * weg);
      rohr(c, q => { q.moveTo(60, 0); q.lineTo(60, -90); q.moveTo(X - 270, 0); q.lineTo(X - 270, -190); }, 12, "#8fa0c4");
      band(c, -70, -30, X - 170, -262, lauf * 700, s.col);
      c.restore();
      // Wagen
      const heiß = smooth((t - 0.42) / 0.36), wa = pop || a.calm ? 0 : heiß * Math.sin(t * 55) * 0.018, sq = pop ? 0.16 * Math.sin(clamp(k / 0.16, 0, 1) * Math.PI) : 0;
      at(c, X, 0, wa, weg * (1 + sq), () => {
        blit(c, layer("mas-wagen", -190, -310, 190, 10, q => {
          for (const x of [-96, 96]) { shape(q, ell(x, -28, 30), MESSING, INK, L + 1); shape(q, ell(x, -28, 11), "#fff", INK, 4); }
          shape(q, box(-160, -124, 320, 96, 12), ROT, INK, L + 1); q.fillStyle = "#ff7d78"; q.fillRect(-150, -118, 300, 10); q.fillStyle = "#b81f35"; q.fillRect(-152, -46, 304, 12);
          shape(q, box(-100, -112, 200, 70, 34), DUNKEL, INK, L); niete(q, [[-140, -100], [-140, -56], [140, -100], [140, -56]]);
        }));
        const g = lauf * (pop ? 2 : 9); inside(c, box(-97, -109, 194, 64, 31), () => { zahnrad(c, -52, -76, 34, g); zahnrad(c, 16, -84, 28, -g * 1.2 + 0.2, "#7fe3d0", "#2a9c8c"); zahnrad(c, 70, -70, 24, g * 1.4); });
        if (!pop) {
          // Glaskasten mit dem Ball, der anschwillt
          shape(c, box(-146, -278, 292, 158, 8), "#1f3566", INK, L + 1);
          inside(c, box(-143, -275, 286, 152, 6), () => {
            if (heiß > 0) glow(c, 0, -170, 200, "255,140,40", heiß * 0.95);
            for (let i = 0; i < 7; i++) flocke(c, -120 + i * 40, -128 - (heiß > 0.05 && !a.calm ? Math.abs(Math.sin(t * 13 + i * 2)) * 70 * heiß : 0), i + t * 5 * (i % 2 ? 1 : -1), 0.75);
          });
        } else {
          for (const f of [-1, 1]) at(c, f * 142, -122, f * (0.55 * eo(k / 0.14)), 1, () => shape(c, box(-9, -128, 18, 130, 5), MESSING, INK, L));
        }
      }, auf * weg * (1 - sq));
      if (!pop) at(c, X, 0, wa, weg, () => {
        const f = clamp((t - 0.34) / 0.1, 0, 1); if (t > 0.34) { const r = 34 + 34 * heiß, y = mix(-250, -190, f * f); drawBall(c, s.skin, mix(-150, 0, f), y, r, t * 6); c.fillStyle = `rgba(255,90,20,${0.5 * heiß})`; c.beginPath(); c.arc(mix(-150, 0, f), y, r, 0, TAU); c.fill(); }
        c.beginPath(); c.moveTo(-122, -250); c.lineTo(-122, -160); c.moveTo(-104, -250); c.lineTo(-104, -210); strich(c, 7, "rgba(255,255,255,.7)");
        at(c, 0, -282, 0, 1, () => dach(c));
        c.fillStyle = INK;
      }, auf * weg);
      if (t < 0.34) { const f = clamp((t - 0.05) / 0.29, 0, 1); drawBall(c, s.skin, mix(-80, X - 175, f), mix(-66, -300, f), 34, f * 14); }
      // Knopf und Hammer
      const aush = smooth((t - 0.45) / 0.2), hau = clamp((t - 0.72) / 0.08, 0, 1) ** 2, ab = pop ? 0.5 * Math.exp(-k * 9) * Math.sin(k * 26) : 0;
      if (weg > 0.05) at(c, X + 236, 0, 0, auf * weg, () => { shape(c, box(-40, -34, 80, 36, 8), "#3b466f", INK, L); hammer(c, 0, -34, 0.22 + aush * 0.75 - hau * 1.32 + (pop ? Math.abs(ab) + 0.75 * eo(k / 0.25) : 0), 176, 0.95); });
      if (pop) {
        regen(c, s, a, 0);
        const g = back(k / 0.2) * (1 + (a.calm ? 0 : 0.05 * Math.exp(-k * 5) * Math.sin(k * 40))), gg = (0.35 + 0.65 * g) * weg;
        at(c, X, -196, 0.02 * Math.sin(lauf * 9), gg, () => {
          blit(c, layer("mas-riese", -265, -175, 265, 150, q => {
            popcorn(q, KU);
            // Ballmuster: der Ball ist aufgepoppt
            const f5 = (x, y, r, w, sy = 1) => { shape(q, star(x, y, r * 0.86, r, 5, w, sy), DUNKEL, INK, 4); q.beginPath(); q.arc(x - r * 0.1, y - r * 0.1, r * 0.55, 3.5, 4.6); strich(q, 5, "#5a6694"); };
            f5(4, 0, 38, -1.57); f5(-134, -44, 27, -1.2); f5(142, -40, 28, -1.9); f5(-120, 60, 24, 0.3); f5(122, 66, 24, 0.9); f5(0, 104, 24, 1.57);
            q.beginPath(); for (const [x0, y0, x1, y1] of [[-30, -14, -106, -38], [38, -14, 112, -36], [-20, 34, -98, 52], [28, 34, 100, 58]]) { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 14, x1, y1); } strich(q, 5, INK);
          }));
        });
        at(c, X + 8, -196 - 128 * gg - Math.max(0, Math.sin(clamp(k / 0.3, 0, 1) * Math.PI)) * 30, 0.12 + 0.1 * Math.exp(-k * 6) * Math.sin(k * 30), 0.62 * weg, () => dach(c));
      }
    });
  },
  front(c, s, a) {
    const k = s.t - POP, X = s.X; if (k <= 0) return;
    feld(c, s, () => { knall(c, X + 150, -170, 90, k / 0.14); if (k > 0.3) regen(c, s, a, 1); });
  },
  ton({ osc, noise }) {
    for (let i = 0; i < 6; i++) osc("square", 300 + i * 40, 280 + i * 40, 0.03, 0.06, 0.05 + i * 0.05);
    for (let i = 0; i < 8; i++) osc("sine", 500 + (i * 270) % 500, 1100, 0.04, 0.16, 0.44 + i * 0.04);
    osc("sine", 160, 900, 0.09, 0.5, POP); noise(0.35, 0.6, "lowpass", 2600, 1, POP, 300); osc("sine", 120, 40, 0.4, 0.7, POP + 0.02);
    for (let i = 0; i < 9; i++) osc("sine", 420 + (i * 310) % 600, 900, 0.04, 0.14, 0.95 + i * 0.05);
  },
};
