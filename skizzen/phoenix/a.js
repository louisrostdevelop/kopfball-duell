// Phönix A „Feuerritt“: Der Phönix schießt aus der Glut des Tores und trägt den Torschützen quer übers Feld, der Ball in den
// Krallen. In der Mitte reißt er die Flügel auf und steht: dem Gegner segelt eine goldene Feder auf den Kopf.
import { ENDE, INK, TAU, at, aus, back, drawBall, drawHead, einmal, eo, feld, glut, layer, blit, frei, mix, rand, rohr, shape, smooth, staub, strich, welt, zungen } from "../kit.js";
import { fluegel, funken, gefieder, hals, kopf, kralle, leib, schweif } from "./teile.js";

const lage = s => {
  const t = s.t, k = eo((t - 0.02) / 0.72), ab = Math.max(0, t - 1.24);
  return { x: mix(-120, s.X, k) + ab * ab * 9500, y: mix(-60, -164, eo(t / 0.4)) + Math.sin(t * 7) * 6, rot: mix(-0.3, -0.12, k) + ab * 0.3, g: mix(0.35, 1, back(t / 0.34)) };
};
// Flügelschlag: hoch, kräftig ab, dann weit auf und stehen, zum Schluss noch ein Abschlag
const schlag = t => (t < 0.3 ? mix(0.5, 0.3, t / 0.3) : t < 0.52 ? mix(0.3, -0.75, smooth((t - 0.3) / 0.22)) : t < 1.2 ? mix(-0.75, 0.42, back((t - 0.52) / 0.3)) : mix(0.42, -0.7, smooth((t - 1.2) / 0.18)));

export default {
  dur: ENDE, still: 1.02, hoch: 396, ball: true, react: { opp: ["phxfeder", 0.8] },
  reaktionen: {
    // goldene Feder segelt herunter und bleibt im Haar stecken
    phxfeder: (p, r, k, e) => ({
      mood: "sad", rot: 0,
      front: c => { const q = Math.min(1, k * 4), w = (1 - q) * 5; c.save(); c.globalAlpha = k < 1 ? 1 : e; c.translate(p.x + Math.sin(w) * 34, p.y - r * 0.85 - (1 - q) * 130); c.rotate(-1.15 + Math.sin(w) * 0.5); c.lineJoin = c.lineCap = "round"; c.scale(r / 50, r / 50);
        shape(c, z => { z.moveTo(-10, 0); z.bezierCurveTo(14, -32, 66, -36, 104, -8); z.bezierCurveTo(66, 26, 20, 22, -10, 0); }, "#ffc727", INK, 5); c.beginPath(); c.moveTo(16, -10); c.quadraticCurveTo(50, -24, 84, -10); strich(c, 6, "#fff3b0"); c.beginPath(); c.moveTo(-16, 3); c.quadraticCurveTo(40, -4, 80, -4); strich(c, 4, INK); c.restore(); },
    }),
  },
  start(s, a) { a.shake(14); s.X = frei(s, [790, 830, 740, 870, 600], 60); staub(s, a, 0, 110, 10, "rgba(255,200,90,.7)"); s.z = [[-104, 90, 34], [-62, 170, 44], [-14, 220, 50], [36, 150, 42], [82, 80, 32]].map(([x, h0, w], p) => ({ x, h0, w, p: p * 2 })); },
  back(c, s, a) {
    const t = s.t, p = lage(s), P = gefieder(s), h = eo(t / 0.18) * (1 - smooth((t - 0.7) / 0.35));
    einmal(s, "wusch", 0.56, () => { a.shake(16); staub(s, a, s.X, 360, 14); });
    if (t < 1.3) funken(s, a, () => welt(s, p.x + rand(-380, 60), p.y + rand(-20, 90)), a.hi ? 2 : 1, P, rand);
    feld(c, s, () => {
      if (h > 0.05) { for (const f of s.z) f.h = f.h0 * h; zungen(c, s.z, t, glut(s)); }
      const weg = aus(s, 0.12), wi = i => Math.sin(t * 8 - i) * 16;
      at(c, p.x, p.y, p.rot, p.g * weg, () => {
        const z = mix(0.6, 1, eo(t / 0.6));
        schweif(c, P, [[-170, 90 + wi(0), -430 * z, 40 + wi(1), 26, "tief"], [-150, 130 + wi(1), -350 * z, 112 + wi(2), 24, "mitte"], [-190, 40 + wi(2), -500 * z, -26 + wi(3), 30, "mitte"], [-140, 66 + wi(1.5), -290 * z, 66 + wi(2.5), 22, "hell"]]);
        const auf = schlag(t);
        at(c, 26, -34, 0.05, 0.9, () => fluegel(c, P, { auf, t }));
        c.save(); c.translate(-26, -34); c.scale(-1, 1); c.rotate(-0.1); fluegel(c, P, { auf, t, g: 1.04 }); c.restore();
      });
    });
  },
  front(c, s) {
    const t = s.t, p = lage(s), P = gefieder(s), weg = aus(s, 0.12);
    feld(c, s, () => at(c, p.x, p.y, p.rot, p.g * weg, () => {
      at(c, 20, 84, 0, 1, () => { drawBall(c, s.skin, 0, 0, 34, t * 3); kralle(c, P, 34); });
      // Reiter hinter dem Hals, Leib liegt schräg
      rohr(c, k => { k.moveTo(-34, -66); k.quadraticCurveTo(-76, -86, -92, -128); k.moveTo(20, -64); k.quadraticCurveTo(56, -64, 74, -52); }, 11, "#fff");
      drawHead(c, s.ch, -14, -86, 52, { dir: 1, mood: "happy", look: 0, t });
      at(c, -4, 2, 1.15, 1, () => leib(c, P));
      hals(c, P, [[40, 6], [100, 20], [84, -52], [142, -62]], 44, 23);
      at(c, 152, -72, 0.12, 0.95, () => kopf(c, P, t));
    }));
  },
  ton({ osc, noise }) {
    noise(0.5, 0.2, "bandpass", 300, 0.8, 0, 1600); osc("triangle", 520, 1250, 0.3, 0.16, 0.12); osc("triangle", 1250, 880, 0.35, 0.13, 0.42);
    noise(0.22, 0.24, "lowpass", 700, 0.7, 0.34, 160); noise(0.3, 0.28, "lowpass", 900, 0.7, 0.54, 140); [784, 988, 1319].forEach((f, i) => osc("sine", f, f, 0.4, 0.1, 0.8 + i * 0.07)); noise(0.35, 0.18, "bandpass", 500, 0.8, 1.22, 2200);
  },
};
