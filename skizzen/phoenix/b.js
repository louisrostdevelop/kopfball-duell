// Phönix B „Krönung“: Aus einer Glutknospe reißt der Phönix seine Flügel auf, neigt den langen Hals und setzt dem
// Torschützen eine Feuerkrone auf. Der Gegner darf zusehen.
import { ENDE, G, GOAL_W, W, at, aus, back, einmal, eo, feld, glow, glut, mix, rand, smooth, staub, welt, zungen } from "../kit.js";
import { fluegel, funken, gefieder, hals, kopf, krone, leib, schweif } from "./teile.js";

const SITZ = 0.92;
const lage = s => { const t = s.t, auf = back((t - 0.3) / 0.3), weg = aus(s, 0.15), neig = smooth((t - 0.62) / 0.28) * (1 - 0.35 * smooth((t - 1.2) / 0.2)); return { t, auf, weg, neig, da: eo(t / 0.24), x: mix(-60, s.X, eo(t / 0.34)) }; };

export default {
  dur: ENDE, still: 1.08, hoch: 388, react: { me: ["phxkrone", SITZ] },
  reaktionen: { phxkrone: (p, r, k, e) => ({ mood: "happy", rot: 0, front: c => { const q = Math.min(1, k * 6), sq = Math.sin(q * Math.PI) * 0.22; c.save(); c.globalAlpha = k < 1 ? 1 : e; c.lineJoin = c.lineCap = "round"; c.translate(p.x, p.y - r * 0.86); c.scale(r / 46 * (1 + sq), r / 46 * (1 - sq)); krone(c, gefieder(p)); c.restore(); } }) },
  start(s, a) {
    a.shake(14); s.px = (s.pos[s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende;
    // steht neben dem Schützen, dort wo beide Flügel ganz ins Bild passen und der Gegner am wenigsten im Weg ist
    const go = (s.pos[1 - s.i] - s.pos[s.i]) * s.dir / s.ende, voll = b => Math.max(0, 110 - Math.abs(go + b * 262)) * 0.8 + Math.max(0, 330 - s.px + b * 262);
    s.b = voll(1) <= voll(-1) ? 1 : -1; s.X = s.px - s.b * 262;
    s.z = [[-150, 70, 36], [-98, 130, 46], [-44, 190, 52], [44, 196, 52], [98, 136, 46], [150, 74, 36], [0, 250, 60]].map(([x, h0, w], p) => ({ x, h0, w, p: p * 2 }));
    staub(s, a, s.X, 130, 12, "rgba(255,200,90,.7)");
  },
  back(c, s, a) {
    const { t, auf, weg, neig, da, x: X } = lage(s), P = gefieder(s); if (weg < 0.08) return;
    einmal(s, "auf", 0.36, () => { a.shake(22); staub(s, a, X, 330, 18, "rgba(255,210,120,.7)"); });
    if (t < 1.3) funken(s, a, () => welt(s, X + rand(-380, 380) * Math.max(0.3, auf), rand(-200, -20)), a.hi ? 2 : 1, P, rand);
    feld(c, s, () => {
      const f = da * mix(1, 0.62, smooth((t - 0.35) / 0.3)) * weg; for (const q of s.z) q.h = q.h0 * f;
      c.translate(X, 0); if (a.hi) glow(c, 0, -150, 330, s.i ? "110,210,255" : "255,190,70", 0.5 * da * weg * s.deck);
      zungen(c, s.z, t, glut(s));
      c.scale(s.b * weg, weg);
      at(c, 0, -146 + (1 - da) * 150 + neig * 10, 0, mix(0.8, 1, da), () => {
        // Schweif fließt nach hinten über den Rasen
        const z = Math.max(0.15, auf), wi = i => Math.sin(t * 6 - i) * 8;
        at(c, -8, 60, 0, 1, () => schweif(c, P, [[-150 * z, 30, -330 * z, 40 + wi(0), 26, "tief"], [130 * z, 40, 250 * z, 52 + wi(2), 22, "tief"], [-110 * z, 60, -230 * z, 66 + wi(1), 25, "mitte"], [70 * z, 60, 140 * z, 74 + wi(3), 22, "mitte"], [-50 * z, 60, -110 * z, 76, 22, "hell"]]));
        const o = { auf: 0.36 - (t > 0.6 ? 0.16 * neig : 0) + (t > 0.4 ? Math.sin(t * 6) * 0.05 : 0), zu: 1 - auf, t, g: mix(0.62, 1, Math.min(1, auf)) };
        for (const f of [-1, 1]) { c.save(); c.translate(f * 30, -36); c.scale(f, 1); fluegel(c, P, o); c.restore(); }
        leib(c, P);
      });
    });
  },
  front(c, s) {
    const { t, weg, neig, da, x } = lage(s), P = gefieder(s);
    if (da < 0.1 || weg < 0.08) return;
    // Hals: erst stolz hoch, dann im Bogen hinüber zum Kopf des Schützen; die Krone hängt am Schnabel
    feld(c, s, () => {
      c.translate(x, 0); c.scale(s.b * weg, weg);
      const y0 = -196 + (1 - da) * 150, hx = mix(34, 176, neig), hy = mix(-264, -258, neig) + (1 - da) * 150 - Math.sin(neig * Math.PI) * 20;
      hals(c, P, [[0, y0 + 20], [mix(-30, 0, neig), y0 - 70], [mix(-6, 84, neig), hy + mix(44, -74, neig)], [hx - mix(4, 20, neig), hy + mix(10, -8, neig)]], 40, 23);
      if (t < SITZ) at(c, hx + mix(90, 74, neig), hy + mix(92, 148, neig), 0.08 * Math.sin(t * 12) * (1 - neig), 0.9 * da, () => krone(c, P));
      at(c, hx, hy, mix(-0.05, 0.62, neig), 1, () => kopf(c, P, t, neig > 0.8));
    });
  },
  ton({ osc, noise }) {
    noise(0.35, 0.2, "lowpass", 260, 0.8, 0, 1100); noise(0.32, 0.3, "lowpass", 1200, 0.7, 0.32, 160); osc("triangle", 660, 1320, 0.28, 0.15, 0.34); osc("triangle", 1320, 990, 0.3, 0.12, 0.6);
    [523, 659, 784, 1047].forEach((f, i) => { osc("sawtooth", f, f, i === 3 ? 0.5 : 0.12, 0.07, 0.9 + (i === 3 ? 0.12 : 0)); osc("sine", f * 2, f * 2, 0.4, 0.06, 0.9 + i * 0.04); });
  },
};
