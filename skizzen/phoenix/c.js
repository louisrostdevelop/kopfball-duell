// Phönix C „Kleines Feuer“: Der Ball schwillt in der Glut zum Riesenei und springt auf. Heraus schaut ein Küken mit Ballschale
// auf dem Kopf, breitet die Stummelflügel aus, und hinter ihm lodert ein gewaltiger Phönix in genau derselben Haltung auf.
import { ENDE, G, INK, L, TAU, at, aus, back, blit, drawBall, einmal, ell, eo, feld, frei, glow, glut, inside, layer, mix, poly, rand, shape, smooth, staub, strich, welt, zungen } from "../kit.js";
import { fluegel, funken, gefieder, hals, kopf, leib } from "./teile.js";

const AUF = 0.56;
const zack = (y, f) => k => { k.moveTo(-140, y); for (let i = 0; i <= 10; i++) k.lineTo(-100 + i * 20, y + (i % 2 ? 13 : -13)); k.lineTo(140, y); k.lineTo(140, y + f * 260); k.lineTo(-140, y + f * 260); k.closePath(); };
/** Halbe Eischale mit Ballmuster; f: -1 obere, 1 untere Hälfte */
const schale = (c, s, f) => { inside(c, zack(0, f), () => at(c, 0, 0, 0, 1, () => drawBall(c, s.skin, 0, 0, 80, 0.3), 1.22)); inside(c, ell(0, 0, 84, 101), () => { c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(-100 + i * 20, i % 2 ? 13 : -13); strich(c, 7, INK); }); };

export default {
  dur: ENDE, still: 1.1, hoch: 392, ball: true,
  start(s, a) {
    a.shake(10); s.X = frei(s, [850, 890, 250, 800, 580], 90);
    s.z = [[-150, 60, 34], [-104, 112, 42], [104, 112, 42], [150, 62, 34], [-52, 150, 48], [52, 150, 48]].map(([x, h0, w], p) => ({ x, h0, w, p: p * 2 }));
    s.v = [[-96, 38, 28], [-48, 52, 32], [0, 44, 30], [48, 54, 32], [96, 38, 28]].map(([x, h0, w], p) => ({ x, h0, w, p: p * 3 }));
  },
  back(c, s, a) {
    const t = s.t, P = gefieder(s), X = s.X, weg = aus(s, 0.16), gr = back((t - 0.66) / 0.3); if (weg < 0.08) return;
    einmal(s, "platz", AUF, () => { a.shake(22); staub(s, a, X, 190, 16, "rgba(255,210,120,.75)"); });
    if (t > 0.6 && t < 1.35) funken(s, a, () => welt(s, X + rand(-420, 420), rand(-220, -40)), a.hi ? 3 : 1, P, rand);
    feld(c, s, () => {
      c.translate(X, 0);
      if (a.hi) glow(c, 0, -140, 320, s.i ? "110,210,255" : "255,190,70", 0.55 * smooth(t / 0.3) * weg * s.deck);
      if (t > 0.66) at(c, 0, mix(60, -170, Math.min(1, gr)), 0, Math.max(0.05, mix(0.2, 1, gr)) * weg, () => {
        // Der große Geist aus Feuer
        const o = { auf: 0.3 + Math.sin(t * 7) * 0.09, zu: 1 - Math.min(1, gr), t, g: 1.06 };
        for (const f of [-1, 1]) { c.save(); c.translate(f * 30, -14); c.scale(f, 1); fluegel(c, P, o); c.restore(); }
        at(c, 0, 30, 0, 1.15, () => leib(c, P)); hals(c, P, [[0, -20], [-34, -70], [-20, -100], [6, -122]], 42, 24); at(c, 8, -130, -0.08, 1, () => kopf(c, P, t));
      });
      const f = eo((t - 0.2) / 0.2) * weg; for (const q of s.z) q.h = q.h0 * f * (t > AUF ? 0.8 : 1); if (f > 0.05) zungen(c, s.z, t, glut(s));
    });
  },
  front(c, s, a) {
    const t = s.t, P = gefieder(s), X = s.X, weg = aus(s, 0.16), k = eo(t / 0.36), g = mix(0.3, 1.18, back((t - 0.06) / 0.28)), offen = t >= AUF, y0 = s.y - G; if (weg < 0.08) return;
    feld(c, s, () => {
      if (!offen) {
        const w = Math.sin(t * 38) * 0.07 * smooth((t - 0.3) / 0.2);
        at(c, mix(-50, X, k), mix(Math.max(-150, y0), 0, k) - Math.sin(k * Math.PI) * 110, w + (1 - k) * -6, g, () => {
          c.translate(0, -100); at(c, 0, 0, 0, 1, () => drawBall(c, s.skin, 0, 0, 80, 0.3), 1.22);
          // Risse glühen auf
          const r = smooth((t - 0.3) / 0.22); if (r > 0.05) { c.beginPath(); for (let i = 0; i <= 10; i++) { const u = -80 + i * 16; if (Math.abs(u) <= 82 * r) c.lineTo(u, i % 2 ? 13 : -13); } strich(c, 17, INK); strich(c, 9, P.hell); }
        });
      } else {
        const p = back((t - AUF) / 0.2), fl = back((t - 0.7) / 0.22), hut = Math.max(0, 1 - (t - AUF) / 0.24), hop = Math.abs(Math.sin((t - AUF) * 9)) * 7 * (t > 0.85 ? 1 : 0);
        at(c, X, 0, 0, weg * 1.02, () => {
          c.save(); c.translate(0, -58 - 46 * p - hop);
          // Stummelflügel in derselben Haltung wie der große Vogel
          for (const f of [-1, 1]) at(c, f * 46, 4, 0, 1, () => { c.scale(f * 1.35, 1.35); c.rotate(mix(1.2, -0.35, fl) + Math.sin(t * 22) * 0.1); shape(c, q => { q.moveTo(-14, -16); q.quadraticCurveTo(30, -40, 74, -32); q.quadraticCurveTo(62, -18, 78, -6); q.quadraticCurveTo(58, 0, 64, 16); q.quadraticCurveTo(20, 30, -14, 16); q.closePath(); }, P.hell, INK, L + 2); c.beginPath(); c.moveTo(12, -18); c.quadraticCurveTo(34, -28, 56, -24); strich(c, 8, P.hellH); });
          blit(c, layer("phx-kueken" + P.k, -84, -84, 84, 76, q => {
            const w = ell(0, 0, 70, 66); shape(q, w, P.hell, null); inside(q, w, () => { q.fillStyle = P.mitteH; q.beginPath(); q.ellipse(0, 64, 84, 30, 0, 0, TAU); q.fill(); q.fillStyle = P.hellH; q.beginPath(); q.ellipse(0, -40, 60, 22, 0, 0, TAU); q.fill(); }); shape(q, w, null, INK, L + 1);
            for (const f of [-1, 1]) { shape(q, ell(f * 27, -10, 16, 19), INK, null); shape(q, ell(f * 27 + 5, -17, 6.5), "#fff", null); shape(q, ell(f * 27 - 5, -3, 3), "#fff", null); shape(q, ell(f * 48, 12, 11, 7), "rgba(255,80,80,.45)", null); }
          }));
          const auf = 0.5 + 0.5 * Math.sin(t * 20) * (a.calm ? 0 : 1); shape(c, q => { q.moveTo(-15, 6); q.lineTo(15, 6); q.lineTo(0, 24 + auf * 14); q.closePath(); }, "#d8342c", INK, 4); shape(c, poly([[-17, 8], [0, -8], [17, 8], [0, 15]]), "#ff8a1c", INK, 4);
          at(c, 5, -20 - hut * 190 * 4 * hut * (1 - hut) - hut * 40, 0.16 + hut * 5, 0.76, () => { c.translate(0, -36); schale(c, s, -1); });
          c.restore();
          at(c, 0, -76, 0, 1, () => { c.translate(0, 8); inside(c, q => q.rect(-140, -20, 280, 90), () => schale(c, s, 1)); });
        });
      }
      c.translate(X, 0); const f = eo((t - 0.2) / 0.2) * weg; for (const q of s.v) q.h = q.h0 * f; if (f > 0.1) zungen(c, s.v, t + 3, glut(s));
    });
  },
  ton({ osc, noise }) {
    noise(0.5, 0.14, "lowpass", 200, 0.8, 0.05, 900); [0.32, 0.4, 0.47].forEach(z => noise(0.04, 0.25, "highpass", 2400, 1, z)); noise(0.12, 0.35, "bandpass", 1500, 0.7, AUF);
    [0.72, 0.8].forEach(z => osc("sine", 1900, 2600, 0.07, 0.16, z)); noise(0.5, 0.26, "lowpass", 300, 0.7, 0.7, 1300); osc("triangle", 520, 1240, 0.3, 0.15, 0.9); osc("triangle", 1240, 930, 0.35, 0.12, 1.18);
  },
};
