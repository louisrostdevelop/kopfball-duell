// Klopapier 1 „Nackt!“: die Rolle rollt sich quer übers Feld ab, wickelt im Vorbeirollen den Gegner ein und steht als nackte Papprolle da
import { TAU, INK, at, aus, back, ell, einmal, eo, feld, frei, mix, shape, smooth, staub, strich, clamp, poly } from "/skizzen/h.js";
import { bahn, pappe, rolle, schleife, wickel, PAPIER, SCHATT } from "./teile.js";
const DA = 0.74;
const lage = s => { const k = clamp((s.t - 0.06) / (DA - 0.06), 0, 1), q = k ** 1.15; return { q, x: mix(-170, s.X, q), R: mix(158, 58, q) }; };
export const react = { klomumie: (p, r, k, e) => { const w = clamp(k / 0.2, 0, 1), hop = k > 0.2 ? Math.abs(Math.sin((k - 0.2) * 11)) * 12 * Math.max(0, 1 - (k - 0.2) * 1.2) : 0; return { sc: 1 + 0.3 * e * w, dy: -hop - 8 * w * e, rot: w < 1 ? Math.sin(k * 45) * 0.12 : Math.sin(k * 11) * 0.07, mood: "sad",
  front: c => at(c, p.x, p.y, 0, 1, () => { const r0 = r; c.globalAlpha = e; c.lineJoin = "round"; r *= 1 + 0.3 * e * w; wickel(c, r, w); if (w >= 1) at(c, r * 0.1, -r * 1.16, -0.1, 1, () => schleife(c, r * 0.44, "#ff6fae", back((k - 0.2) / 0.16))); c.globalAlpha = 1; r = r0; }) }; } };
export default {
  dur: 1.6, still: 1.2, hoch: 330, react: { opp: ["klomumie", 0.42] },
  start(s, a) { s.X = frei(s, [900, 850, 950, 780], 100); a.shake(12); staub(s, a, 0, 90, 12); },
  back(c, s) {
    const p = lage(s), weg = smooth((s.t - 1.38) / 0.2); if (p.x < -60) return;
    feld(c, s, () => { const x0 = mix(-40, p.x, weg); if (p.x - x0 < 8) return; bahn(c, q => { q.moveTo(x0, 4); for (let x = x0; x < p.x - 60; x += 60) q.quadraticCurveTo(x + 30, 4 + Math.sin(x * 0.05) * 7, x + 60, 4); q.lineTo(p.x, 4); }, 30); });
  },
  front(c, s, a) {
    const t = s.t, p = lage(s), weg = aus(s, 0.2);
    einmal(s, "plopp", DA, () => { a.shake(12); staub(s, a, s.X, 80, 8); });
    feld(c, s, () => {
      if (t < DA) {
        const hop = Math.abs(Math.sin(p.q * 9)) * 16 * p.q; c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(p.x - 14, 6, p.R * 0.9, 11, 0, 0, TAU); c.fill();
        // loses Ende schlägt hinter der Rolle hoch
        bahn(c, q => { q.moveTo(p.x - 20, -p.R * 2 - hop + 6); q.bezierCurveTo(p.x - p.R, -p.R * 2.2 - hop, p.x - p.R * 1.7, -p.R * 1.7 - hop + Math.sin(t * 30) * 18, p.x - p.R * 2.1, -p.R * 1.2 + Math.sin(t * 30) * 26); }, 26);
        at(c, p.x, -p.R - hop, 0.12, 1, () => rolle(c, p.R, t * 16, { blick: 0.4 }));
        return;
      }
      // nackt: erst Schreck mit abgespreizten Armen, dann zieht sie sich das letzte Blatt vor den Bauch
      const k = t - DA, auf = back(k / 0.16), zu = back((k - 0.2) / 0.14), z = clamp(zu, 0, 1), zit = k > 0.36 ? Math.sin(t * 40) * 1.5 : 0, w = 62, h = 205, sq = 1 + 0.16 * Math.sin(clamp(k / 0.2, 0, 1) * Math.PI);
      c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(s.X, 4, 90 * weg, 11, 0, 0, TAU); c.fill();
      at(c, s.X + (a.calm ? 0 : zit), 0, -0.07 * z, weg * mix(0.75, 1, auf) / sq, () => {
        const arm = [[mix(-120, -118, z), mix(-150, -150, z), mix(-140, -50, z), mix(-215, -92, z)], [mix(120, 118, z), mix(-150, -150, z), mix(140, 50, z), mix(-215, -92, z)]];
        pappe(c, h, w, { bein: mix(1.7, 0.35, z), blick: mix(0, -0.42, z), mund: z > 0.5 ? "~" : "o", rot: z, augen: mix(1.2, 1.06, z) });
        if (z > 0.05) at(c, 0, -112, 0, 1, () => { const b = q => { q.moveTo(-62, 0); q.quadraticCurveTo(0, 12, 62, 0); q.lineTo(66, 74); q.quadraticCurveTo(44, 84, 22, 75); q.quadraticCurveTo(0, 66, -22, 75); q.quadraticCurveTo(-44, 84, -66, 74); q.closePath(); }; shape(c, b, PAPIER, INK, 5); c.beginPath(); for (const x of [-30, 4, 34]) { c.moveTo(x, 16); c.lineTo(x + 2, 54); } strich(c, 4, SCHATT); }, z);
        for (const [i, q] of arm.entries()) { const f = i ? 1 : -1; c.beginPath(); c.moveTo(f * w, -140); c.quadraticCurveTo(q[0], q[1], q[2], q[3]); strich(c, 18, INK); strich(c, 10, "#a66f3c"); shape(c, ell(q[2], q[3], 12), "#a66f3c", INK, 4); }
        if (z > 0.8) for (const [x, y, r] of [[84, -238, 0.5], [104, -206, 0.9]]) at(c, x, y, r, 1, () => shape(c, q => { q.moveTo(0, -17); q.quadraticCurveTo(13, 4, 0, 9); q.quadraticCurveTo(-13, 4, 0, -17); }, "#8fdcff", INK, 4));
      }, weg * mix(0.3, 1, auf) * sq);
    });
  },
};
