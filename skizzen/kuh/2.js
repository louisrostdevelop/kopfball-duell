// Nahaufnahme: ein riesiger Kuhkopf schiebt sich vor die Kamera, die Scheibe beschlägt, und dann bohrt sie sich mit der Zunge in der Nase
import { INK, TAU, back, ell, eo, feld, frei, mix, at, rohr, shape, smooth, strich, drawBall } from "/skizzen/h.js";
import { blume, feldX, halme, kopf, zuck } from "/skizzen/kuh/figur.js";
export const react = {
  // beugt sich vor, will sehen, was sie da macht, und weicht zurück
  igitt: (p, r, k, e) => ({ mood: "sad", rot: p.dir * (-0.28 * smooth(k / 0.15)) * e + Math.sin(k * 30) * 0.05 * Math.max(0, 1 - k * 3), dx: -p.dir * 14 * smooth(k / 0.15) * e,
    front: c => { c.lineJoin = "round"; const q = smooth(k / 0.15) * e; for (const [f, o] of [[-0.7, 0], [0.75, 0.5]]) at(c, p.x + f * r, p.y - r * 0.9 + ((k * 1.2 + o) % 1) * 14, 0, q, () => shape(c, u => { u.moveTo(0, -14); u.quadraticCurveTo(12, 6, 0, 9); u.quadraticCurveTo(-12, 6, 0, -14); u.closePath(); }, "#8fdcff", INK, 3)); } }),
};
export default {
  dur: 1.6, still: 1.08, hoch: 372, ball: true, react: { opp: ["igitt", 0.88] },
  start(s) { s.X = frei(s, [225, 520, 760, 930], 205); },
  back() {},
  front(c, s, a) {
    const t = s.t, k = mix(eo((t - 0.1) / 0.4), back((t - 0.1) / 0.4), 0.4), ab = smooth((t - 1.4) / 0.18), h = k * (1 - ab), S = 1.5;
    const z = eo((t - 0.74) / 0.16) * (1 - smooth((t - 1.32) / 0.08)), bohr = z * Math.sin(t * 15) * 5, kau = Math.sin(t * 11) * (1 - z), hauch = Math.max(smooth((t - 0.45) / 0.1) * (1 - smooth((t - 0.6) / 0.25)), smooth((t - 1.1) / 0.1) * 0.7 * (1 - smooth((t - 1.2) / 0.2)));
    if (h < 0.02) return;
    feld(c, s, () => at(c, s.X, mix(330, -146, h), 0.03 * Math.sin(t * 3) + (1 - Math.min(1, k)) * 0.3, S, () => {
      // Hals und Brust füllen den Bildrand
      shape(c, q => { q.moveTo(-58, 40); q.quadraticCurveTo(-100, 120, -110, 260); q.lineTo(110, 260); q.quadraticCurveTo(100, 120, 58, 40); q.closePath(); }, "#fffaf0", INK, 5);
      rohr(c, q => { q.moveTo(-88, 112); q.quadraticCurveTo(0, 170, 88, 112); }, 18, s.col);
      kopf(c, { kau, schnauze: 1.2, zuck: zuck(t, 1.0), lid: t > 0.64 && t < 0.71 ? 1 : 0.34, blick: null,
        maul: q => { halme(q, -46 + kau * 16, 100, 5, 40, -18 + kau * 6); blume(q, -78 + kau * 16, 138, 8); },
        vorn: q => {
          drawBall(q, s.skin, 56, -104, 18, 0.5);   // der Ball steckt auf dem Horn
          if (z > 0.02) { // Zunge: aus dem Mundwinkel hoch ins Nasenloch
            const p = [[24, 100], [104, 136], [112, 20 + bohr], [42 + bohr * 0.5, 60 + bohr * 0.6]], n = 14, pt = [];
            for (let i = 0; i <= n; i++) { const u = i / n * z, v = 1 - u; pt.push([0, 1].map(d => v ** 3 * p[0][d] + 3 * v * v * u * p[1][d] + 3 * v * u * u * p[2][d] + u ** 3 * p[3][d])); }
            const bahn = u => pt.forEach((q0, i) => u[i ? "lineTo" : "moveTo"](...q0)); q.lineJoin = q.lineCap = "round";
            shape(q, ell(36 + bohr * 0.4, 56 + bohr * 0.4, 16 + 15 * z, 12 + 15 * z, 0.3), "#5a2540", INK, 5); q.beginPath(); bahn(q); strich(q, 36, INK); strich(q, 26, "#e8335f"); q.beginPath(); bahn(q); strich(q, 4, "#a81c48");
            // Nüsterrand über der Spitze
            q.beginPath(); q.ellipse(36 + bohr * 0.4, 56 + bohr * 0.4, 25, 21, 0.3, Math.PI * 0.75, Math.PI * 1.75); strich(q, 7, "#5a2540");
          }
          if (hauch > 0) { q.save(); q.globalAlpha *= hauch * 0.62; for (const f of [-1, 1]) { q.fillStyle = "#eaf6ff"; q.beginPath(); q.ellipse(f * 78, 84, 58 * (0.6 + hauch * 0.4), 30, f * 0.25, 0, TAU); q.fill(); q.beginPath(); q.ellipse(f * 110, 70, 30, 24, 0, 0, TAU); q.fill(); } q.restore(); }
        } }, 1.6);
    }));
  },
};
