// Netz fängt Feuer: der Ball brennt sich durchs Netz, das Feuer läuft wie an einer Zündschnur über den Rasen und lodert dort um den Ball hoch auf
import { aus, back, drawBall, einmal, ell, ENDE, eo, feld, frei, G, glut, INK, rand, rng, shape, smooth, staub, TAU, welt, zungen } from "../../zeichnen.js";

const L = 5;   // Kontur

function brand(s, x) { const an = eo((s.t - 0.12 - Math.max(0, x) / 1500) / 0.24), ab = smooth((s.t - 1.06 - Math.max(0, x) / 3200) / 0.3); return an * (1 - ab); }

export default {
  dur: ENDE, still: 1.05, ball: true,
  start(s, a) {
    a.shake(16); const r = rng(5); s.X = frei(s, [600, 860, 760, 520, 300], 100); s.z = [];
    for (let k = 0; k * 60 + 60 < s.X - 60; k++) s.z.push({ x: 60 + k * 60 + r(-12, 12), h0: r(62, 118) * (k % 2 ? 1 : 0.7), w: r(32, 42), p: r(0, 9) });
    s.g = [[-104, 118, 40], [104, 128, 40], [-58, 196, 52], [60, 184, 52], [0, 262, 66]].map(([x, h0, w], p) => ({ x: s.X + x, h0, w, p: p * 2 }));
    s.o = []; for (let k = 0; k < 5; k++) s.o.push({ x: -104 + k * 27, h0: r(110, 170), w: r(24, 32), p: r(0, 9), y: -k % 2 * 6 });
    s.d = []; for (let k = 0; k < 4; k++) s.d.push({ x: -92 + k * 30, h0: r(62, 100), w: r(20, 27), p: r(0, 9), y: -220 });
  },
  back(c, s, a) {
    const k = back((s.t - 0.6) / 0.24) * aus(s, 0.26); einmal(s, "wumm", 0.6, () => { a.shake(20); staub(s, a, s.X, 130, 10, "rgba(60,50,60,.5)"); });
    feld(c, s, () => {
      for (const f of s.z) f.h = f.h0 * brand(s, f.x); zungen(c, s.z, s.t, glut(s));
      if (k > 0.05) { for (const f of s.g) f.h = f.h0 * k; zungen(c, s.g, s.t, glut(s)); }
    });
  },
  front(c, s, a) {
    if (!a.calm && s.t < 1.3 && Math.random() < (a.hi ? 0.6 : 0.3)) { const p = welt(s, rand(-90, 900), rand(-140, -30)); a.P({ type: "dot", ...p, vx: rand(-40, 40), vy: rand(-260, -120), life: rand(0.4, 0.8), size: rand(3, 6), col: glut(s)[1] }); }
    feld(c, s, () => {
      for (const l of [s.o, s.d]) for (const f of l) f.h = f.h0 * brand(s, 0);
      zungen(c, s.d, s.t + 2, glut(s)); zungen(c, s.o, s.t, glut(s));
      // Loch im Netz mit glühendem Rand, davor der glimmende Ball
      const k = back((s.t - 0.05) / 0.2) * aus(s), y = s.y - G;
      if (s.t > 0.6) { const g = back((s.t - 0.6) / 0.24) * aus(s, 0.2); if (g > 0.05) { shape(c, ell(s.X, -84, 47 * g), glut(s)[2], INK, L); drawBall(c, s.skin, s.X, -84 + (a.calm ? 0 : Math.sin(s.t * 9) * 4), 40 * g, s.t * 5); } }
      const loch = q => { for (let i = 0; i < 14; i++) { const w = i / 14 * TAU, r = (i % 2 ? 38 : 50) * k; q[i ? "lineTo" : "moveTo"](-58 + Math.cos(w) * r * 0.8, Math.min(-60, y) + Math.sin(w) * r); } q.closePath(); };
      if (k > 0.02) { shape(c, loch, "#1a0f1c", glut(s)[0], 11); shape(c, loch, null, glut(s)[2], 4); }
    });
  },
};
