// Skizze A „Schlepptau“: Das Tor ist die Startrampe. Eine riesige Rakete schiebt sich quer heraus, zündet, qualmt alles voll
// und zischt übers Feld. Pointe: Am Seil hinter ihr balanciert der Gegner auf dem Ball wie beim Wasserski.
import { ENDE, INK, TAU, COL, L, feld, aus, at, mix, eo, einmal, smooth, back, shape, poly, rohr, strich, inside, layer, blit, drawHead, drawBall } from "../kit.js";
import { rakete, rauch, flamme, glutF } from "./teile.js";
const ort = (s, a) => {
  const t = s.t, bebt = a.calm ? 0 : Math.sin(t * 70) * 4 * smooth((t - 0.28) / 0.1) * (1 - smooth((t - 0.6) / 0.08));
  const x = mix(-420, 110, eo(t / 0.28)) + 30 * smooth((t - 0.28) / 0.25) + 440 * eo((t - 0.52) / 0.3) + 110 * Math.max(0, Math.min(1, (t - 0.7) / 0.5)) + 5200 * Math.max(0, t - 1.2) ** 1.6;
  return { x, y: -186 + bebt - (a.calm ? 0 : Math.sin(t * 9) * 5), rot: -0.09, schub: smooth((t - 0.34) / 0.16) };
};
export default {
  dur: ENDE, still: 1.0, hoch: 345, ball: true,
  start(s, a) { a.shake(12); },
  back(c, s, a) {
    const t = s.t, p = ort(s, a), weg = aus(s, 0.2);
    einmal(s, "zuend", 0.36, () => a.shake(18)); einmal(s, "los", 0.54, () => a.shake(26));
    feld(c, s, () => {
      // Rampe aus dem Tor
      const auf = back(t / 0.2) * weg;
      if (auf > 0.05) at(c, 0, 0, 0, 1, () => blit(c, layer("rakete-rampe", -150, -130, 330, 10, k => {
        rohr(k, q => { for (let x = -100; x < 290; x += 65) { q.moveTo(x, 0); q.lineTo(x + 32, -58 - (x + 120) * 0.09); q.lineTo(x + 65, 0); } }, 9, "#8fa0c4");
        const b = poly([[-140, -72], [310, -112], [310, -84], [-140, -44]]); shape(k, b, COL.gold, null);
        inside(k, b, () => { k.fillStyle = INK; for (let x = -160; x < 320; x += 56) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x + 26, 0); k.lineTo(x + 86, -130); k.lineTo(x + 60, -130); k.fill(); } }); shape(k, b, null, INK, L + 1);
      })), auf);
      // Rauch: quillt aus dem Tor, füllt das Feld bis zum Heck
      const n = 13, heck = Math.min(p.x - 330, 420), l = [];
      for (let i = 0; i < n; i++) { const q = i / (n - 1), x = mix(-150, 400, q), da = back((t - 0.24 - q * 0.42) / 0.26); if (x < heck + 160) l.push([x, -46 - 74 * Math.abs(Math.sin(i * 2.4)) - 50 * (1 - q), (74 + 22 * Math.sin(i * 5)) * da * weg]); }
      rauch(c, l);
      at(c, p.x, p.y, p.rot, 1, () => { if (p.schub > 0.05) at(c, -256, 0, 0, 1, () => flamme(c, (130 + 60 * smooth((t - 1.2) / 0.1)) * p.schub, 52, a.calm ? 0 : t, glutF(s.i))); rakete(c, s, p.rot); });
    });
  },
  front(c, s, a) {
    const t = s.t, p = ort(s, a), weg = aus(s, 0.2);
    feld(c, s, () => {
      const zug = smooth((t - 0.52) / 0.12);
      if (zug > 0) {
        const gx = p.x - 505 - 70 * smooth((t - 1.2) / 0.1), hop = a.calm ? 0 : Math.abs(Math.sin((t - 0.55) * 9)) * 16, wk = a.calm ? -0.12 : Math.sin(t * 15) * 0.1 - 0.12, hx = p.x - 160, hy = p.y + 104;
        at(c, gx, -hop, 0, zug, () => {
          // Seil und Griff
          rohr(c, q => { q.moveTo(82, -92); q.quadraticCurveTo(180, -70, hx - gx, hy + hop); }, 6, "#fff");
          rohr(c, q => { q.moveTo(82, -110); q.lineTo(84, -74); }, 9, COL.gold);
          drawBall(c, s.skin, 0, -44, 44, t * 16);
          at(c, 0, -84, wk, 1, () => {
            rohr(c, q => { q.moveTo(-14, 0); q.lineTo(-8, -20); q.moveTo(18, 0); q.lineTo(10, -20); }, 11, "#fff");
            rohr(c, q => { q.moveTo(26, -34); q.lineTo(80, -10); }, 12, s.gegner.skin || "#f0c09a");
            drawHead(c, s.gegner, 0, -58, 46, { dir: 1, mood: "sad", look: 0, t });
          });
        });
      }
      // Bodenrauch vor den Spielern
      const l = []; for (let i = 0; i < 20; i++) { const x = -140 + i * 76, da = back((t - 0.3 - i * 0.02) / 0.24), gross = 62 + 30 * Math.sin(i * 2.3) + 12 * Math.sin(i * 5.1); l.push([x + (a.calm ? 0 : (t - 0.5) * 60), 94 - gross * 0.3 + (1 - weg) * 160, gross * da]); }
      rauch(c, l);
    });
  },
  ton({ osc, noise }) {
    noise(0.25, 0.3, "lowpass", 300, 1, 0, 900); osc("square", 660, 660, 0.06, 0.12, 0.12); osc("square", 660, 660, 0.06, 0.12, 0.26);
    noise(1.0, 0.6, "lowpass", 180, 1, 0.36, 1600); osc("sawtooth", 50, 220, 0.7, 0.25, 0.5); osc("sine", 500, 950, 0.35, 0.2, 0.8); noise(0.4, 0.45, "bandpass", 900, 1, 1.18, 3500);
  },
};
