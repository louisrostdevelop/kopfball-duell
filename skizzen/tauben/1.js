// Luftfracht: Vier Tauben schleppen den Gegner an Seilen hoch, da plumpst ihm die dicke Kollegin auf den Kopf und macht Brotzeit. Alles sackt durch
import { TAU, back, clamp, einmal, eo, feld, mix, smooth, staub, welt } from "/skizzen/h.js";
import { brezel, federn, feldX, fort, gegner, merke, platz, seil, taube } from "/skizzen/tauben/figur.js";
const PL = 0.74, R = 56;
// Zugtauben: Platz neben dem Gegner, Seil an der linken oder rechten Seite
const CREW = [[-292, -164, 0], [-176, -204, 1.3], [176, -204, 2.4], [292, -164, 3.6]];
export const react = { tb1: fort };
export default {
  dur: 1.6, still: 1.1, hoch: 376, react: { opp: "tb1" },
  start(s) { merke(s); s.X = platz(s, 330, 720, 75, 75); },
  front(c, s, a) {
    const t = s.t, k = t - PL, weg = clamp((t - 1.34) / 0.26, 0, 1) ** 2, da = eo(t / 0.36), zug = smooth((t - 0.34) / 0.1), auf = smooth((t - 0.44) / 0.26);
    const sack = k > 0 ? 1 - Math.exp(-k * 9) * Math.cos(k * 17) : 0, zit = a.calm ? 0 : Math.sin(t * 26) * 2;
    const x = mix(feldX(s, 1 - s.i), s.X, auf) + weg * 1300 + (k > 0 ? Math.sin(k * 7) * 5 : 0), y = -82 - auf * 70 + sack * 26 + zit * auf - weg * 20;
    const rot = k > 0 ? Math.sin(k * 7) * 0.07 - weg * 0.3 : Math.sin(t * 16) * 0.08 * auf, dehn = 1 + 0.12 * zug * (1 - auf) - (k > 0 ? 0.16 * Math.exp(-k * 12) : 0);
    einmal(s, "plumps", PL, () => { a.shake(16); staub(s, a, s.X, 90, 8); });
    feld(c, s, () => {
      const tb = CREW.map(([dx, dy, ph], i) => ({ x: x + dx + (1 - da) * (900 + i * 90) + (a.calm ? 0 : Math.sin(t * 9 + ph) * 6), y: y + 125 + dy - (1 - auf) * 26 * zug + (1 - zug) * -14 - sack * (Math.abs(dx) > 200 ? 34 : 20) + (a.calm ? 0 : Math.sin(t * 21 + ph) * 5) - (1 - da) * 60, ph, dx }));
      if (da > 0.9) for (const q of tb) seil(c, q.x + 6, q.y + 6, x + Math.sign(q.dx) * R * 0.98, y - R * 0.45, (1 - zug) * 46);
      gegner(c, s, x, y, R, rot, { ring: false, dehn, fuss: (a.calm ? 0.2 : Math.sin(t * 13) * 0.35) * auf, look: k > 0 ? -1.3 : -0.8, dir: 1 });
      for (const q of tb) taube(c, q.x, q.y, 0.78, { flug: 1, art: zug > 0.5 ? "mueh" : "starr", ph: q.ph, rot: -0.12 - sack * 0.1, schweiss: k > 0 }, t, a.calm);
      // Die Dicke: fällt heran, sitzt, kaut
      if (t > 0.52) {
        const f = clamp((t - 0.52) / (PL - 0.52), 0, 1), st = k > 0 ? 0.26 * Math.exp(-k * 9) * Math.cos(k * 24) : -0.08;
        const px = x + 4 + (1 - f) ** 1.5 * 520, py = mix(-190, y - R * 1.1, f);
        taube(c, px, py, 0.95, { sitzt: k > 0, flug: k > 0 ? 0 : 1, rot: (1 - f) * 0.25, breit: 1.22 + st * 0.6, hoch: 1 - st, art: "satt", ph: 5, nick: k > 0.2 && !a.calm ? Math.sin(t * 17) * 0.25 : 0 }, t, a.calm);
        if (k > 0) brezel(c, px + 84, py - 82 + (a.calm ? 0 : Math.sin(t * 17) * 4), 1, 0.3);
      }
      federn(c, x, y - 60, k, a.calm ? 0 : 8);
    });
  },
};
