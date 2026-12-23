// Skizze 1: Überschlag. Der Hamster rennt, die Birne geht an, er stolpert vor Freude und saust im Rad einmal rundherum; dann sitzt er schwindlig grinsend da
import { INK, TAU, at, aus, back, clamp, einmal, feld, mix, smooth, staub, strich } from "/skizzen/h.js";
import { birne, kabel, laeufer, rad, sterne, vorn } from "/skizzen/hamster/figur.js";
const X = 188, RR = 142, Y = -166, B = 690, AN = 0.76, SITZ = 1.08;
export default {
  dur: 1.6, still: 1.2, hoch: 335,
  start(s, a) { staub(s, a, X, 150, 12); },
  back(c, s, a) {
    const t = s.t, g = back(t / 0.34) * aus(s); if (g < 0.03) return;
    // einmal schwach glimmen, dann richtig an; zum Schluss geht sie aus, weil keiner mehr läuft
    const an = t < AN ? 0.4 * smooth((t - 0.38) / 0.1) * (1 - smooth((t - 0.5) / 0.1)) : smooth((t - AN) / 0.05) * (1 - smooth((t - 1.4) / 0.06));
    feld(c, s, () => {
      kabel(c, [[X + 90, -14], [X + 200, -80 * g], [B - 190, 30], [B, -14]], t < 1.1 ? smooth((t - 0.3) / 0.1) : 0, t);
      const pop = t > AN ? 1 + 0.16 * Math.sin(clamp((t - AN) / 0.2, 0, 1) * Math.PI) : 1;
      at(c, B, -8, 0, 1.14 * g * (2 - pop), () => birne(c, an, t, a.calm), 1.14 * g * pop);
    });
  },
  front(c, s, a) {
    const t = s.t, g = back(t / 0.34) * aus(s); if (g < 0.03) return;
    einmal(s, "an", AN, () => a.shake(12)); einmal(s, "plumps", SITZ, () => { a.shake(10); staub(s, a, X, 90, 8); });
    const tempo = t < AN ? 5 * t + 11 * t * t : 5 * AN + 11 * AN * AN + 14 * (1 - Math.exp(-(t - AN) * 3)) , k = clamp((t - AN) / (SITZ - AN), 0, 1);
    feld(c, s, () => {
      at(c, X, Y * g, 0, g, () => {
        rad(c, RR, tempo, s.col, 166);
        if (t < AN) at(c, 0, 62, -0.03, 1.08, () => laeufer(c, t * 34, t));
        else if (k < 1) {
          const w = Math.PI / 2 + TAU * (0.9 * k + 0.1 * smooth(k)), r = 60;
          c.save(); c.beginPath(); for (const d of [44, 70, 96]) { c.moveTo(Math.cos(w - 2) * d, Math.sin(w - 2) * d); c.arc(0, 0, d, w - 2, w - 0.9); } strich(c, 9, "#fff"); c.restore();
          at(c, Math.cos(w) * r, Math.sin(w) * r, w - Math.PI / 2, 0.98, () => vorn(c, { arme: 1, beine: 1, augen: "gross", t, auf: 1.2 }));
        } else {
          const e = t - SITZ, st = 1 - 0.24 * Math.exp(-e * 12) * Math.cos(e * 34), wank = Math.sin(e * 11) * 0.13;
          at(c, 0, 128, wank, 1.18 * (2 - st), () => { c.translate(0, -74); vorn(c, { arme: 0.35 + 0.2 * Math.sin(e * 11), beine: 1, augen: "spirale", t }); sterne(c, t, 74, -78); }, 1.18 * st);
        }
      });
    });
  },
};
