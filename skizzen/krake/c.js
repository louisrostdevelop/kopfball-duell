// Hütchenspiel: Drei gewaltige Fangarme mischen riesige Trainingshütchen. Wo ist der Ball? Alle drei lupfen ihr Hütchen,
// und darunter sitzt der Besitzer der Riesenarme: ein winziger Babykrake mit dem Ball auf dem Kopf.
import { ENDE, INK, TAU, aus, back, blit, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, shade, shape, smooth, staub, strich, box, welt } from "../kit.js";
import { BLAU as F, arm, ausBoden, glotz, lachen, loch, rumpf, wangen } from "./arm.js";

const AB = 212, ZU = 0.27, T1 = 0.34, AUF = 0.86;
const huetchen = (c, col) => blit(c, layer("krake-huetchen" + col, -110, -226, 110, 22, q => {
  shape(q, u => { u.moveTo(-100, 4); u.lineTo(-92, -14); u.lineTo(92, -14); u.lineTo(100, 4); u.quadraticCurveTo(0, 26, -100, 4); u.closePath(); }, shade(col, -0.25), INK, 6);
  const p = u => { u.moveTo(-74, -10); u.lineTo(-20, -206); u.quadraticCurveTo(0, -218, 20, -206); u.lineTo(74, -10); u.quadraticCurveTo(0, 12, -74, -10); u.closePath(); };
  shape(q, p, col, null); inside(q, p, () => {
    for (const [y0, y1] of [[-152, -114], [-76, -38]]) { q.beginPath(); q.moveTo(-90, y0); q.quadraticCurveTo(0, y0 + 20, 90, y0); q.lineTo(90, y1); q.quadraticCurveTo(0, y1 + 20, -90, y1); q.fillStyle = "#fff"; q.fill(); }
    q.fillStyle = "rgba(20,10,60,.24)"; q.beginPath(); q.moveTo(8, -230); q.lineTo(26, 30); q.lineTo(120, 30); q.lineTo(120, -230); q.fill();
    q.fillStyle = "rgba(255,255,255,.5)"; q.beginPath(); q.moveTo(-16, -196); q.lineTo(-9, -196); q.lineTo(-40, -20); q.lineTo(-56, -20); q.fill();
  }); shape(q, p, null, INK, 6);
}));
/** Platz und Tiefe von Hütchen i: { x, y, g, z } */
function lage(s, i, calm) {
  const t = s.t, platz = [0, 1, 2]; let x = (i - 1) * AB, z = 0;
  // vier Tausche, danach steht jedes wieder vor seinem Arm: so lösen sich die verknoteten Arme für die Pointe
  const folge = [[0, 1, T1, 0.12], [0, 2, T1 + 0.12, 0.13], [1, 2, T1 + 0.25, 0.12], [0, 2, T1 + 0.37, 0.13]]; let p = i;
  for (const [u, v, t0, d] of folge) { if (p !== u && p !== v) continue; const nach = p === u ? v : u, k = smooth((t - t0) / d); if (k <= 0) break; x = mix((p - 1) * AB, (nach - 1) * AB, k); z = Math.sin(k * Math.PI) * (p === u ? 1 : -1); if (k < 1) break; z = 0; p = nach; }
  const fall = Math.min(1, clamp((t - 0.08 - i * 0.03) / (ZU - 0.12), 0, 1) ** 2), lupf = back((t - AUF - Math.abs(p - 1) * 0.07) / 0.2);
  const mitte = p === 1, hoch = 158 * lupf;
  return { x: x + (t > AUF ? (p < 1 ? -46 : p > 1 ? 104 : 118) * lupf : 0), y: -260 * (1 - fall) - (mitte ? hoch : 46 * lupf) + z * 20, rot: lupf * (mitte ? 0.78 : (p - 1) * 0.3), g: 1 + z * 0.13, z, fall, p, lupf };
}
export default {
  dur: ENDE, still: 1.1, hoch: 372, ball: true, react: { opp: ["krakeHut", 1.02] },
  reaktionen: {
    // dem Gegner sitzt ein kleines Hütchen auf dem Kopf
    krakeHut: (p, r, k, e) => ({ mood: "sad", front: c => { const q = Math.min(1, k * 6); c.save(); c.globalAlpha = e; c.lineJoin = "round"; c.translate(p.x, p.y - r * 0.72 - (1 - q * q) * 150); c.rotate(-0.16 * p.dir + Math.sin(k * 26) * 0.1 * Math.exp(-k * 7)); c.scale(0.5, 0.46); huetchen(c, "#ffc21a"); c.restore(); } }),
  },
  start(s, a) { s.X = frei(s, [580, 620, 660, 700, 740, 520, 330, 280], 80); a.shake(12); },
  back(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s, 0.22), k = eo(t / 0.12) * aus(s, 0.12), H = [0, 1, 2].map(i => ({ i, ...lage(s, i) })).toSorted((u, v) => u.z - v.z), W = [-268, 40, 300], lu = H[0].lupf;
    einmal(s, "auf", 0.03, () => { for (const x of W) { staub(s, a, X + x, 50, 5); for (let i = 0; i < a.n(6); i++) a.P({ type: "rock", ...welt(s, X + x + rand(-40, 40), -4), vx: rand(-300, 300), vy: rand(-700, -300), life: rand(0.5, 0.8), size: rand(7, 13), col: i % 2 ? "#8a5a3c" : "#3fc763", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) }); } });
    einmal(s, "zu", ZU, () => { a.shake(18); staub(s, a, X, 280, 12); });
    einmal(s, "ta", AUF + 0.08, () => { for (let i = 0; i < a.n(20); i++) { const w = rand(-2.9, -0.25); a.P({ type: "dot", ...welt(s, X + Math.cos(w) * 60, -90), vx: Math.cos(w) * rand(300, 700), vy: Math.sin(w) * rand(300, 700), g: 1000, life: rand(0.4, 0.7), size: rand(5, 10), col: ["#ffe14d", "#fff", s.col][i % 3] }); } });
    feld(c, s, () => {
      c.translate(X, 0); for (const x of W) loch(c, x, 54, k);
      ausBoden(c, () => {
        const auf = back((t - 0.02) / 0.2) * weg;
        // Fangarme hinter den Hütchen, die Spitze greift oben um das Hütchen
        for (const h of H) { const w = W[h.i], sx = h.x + Math.sin(h.rot) * 190 * h.g, sy = h.y - Math.cos(h.rot) * 186 * h.g, d = h.i === 1 ? 1 : Math.sign(w), ueber = Math.max(-352, sy - 62), ax = d * Math.max(d * mix(w, sx, 0.35) + 66, h.lupf > 0 ? d * sx + 92 : -999);
          c.save(); c.translate(0, (1 - auf) * 420); arm(c, [[w, 60], [w + d * 20, -70], [ax, -190], [mix(ax, sx, 0.42), Math.max(-338, ueber + 8)], [sx + d * 18, Math.max(-334, sy - 26)], [sx + d * 6, sy + 6]], 72, 36, F, { seite: -d }); c.restore(); }
        // Babykrake (oder zu Beginn nur der Ball)
        if (t < T1) drawBall(c, s.skin, 0, -34, 34 * back((t + 0.05) / 0.12), 0.3);
        if (t > AUF - 0.02) {
          const b = back((t - AUF) / 0.26), h = a.calm ? 0 : Math.abs(Math.sin((t - AUF) * 10)) * 12 * smooth((t - AUF - 0.2) / 0.1); c.save(); c.translate(0, -h + (1 - weg) * 220); c.scale(1.12, 1.12 * (0.55 + 0.45 * b));
          c.fillStyle = "rgba(255,236,120,.9)";
          for (const f of [-1, 1]) { const w = a.calm ? 0 : Math.sin((t - AUF) * 20 + f) * 8; arm(c, [[f * 34, -26], [f * 72, -22], [f * 92, -60 + w], [f * 80, -98 + w], [f * 104, -118 + w]], 24, 11, F, { seite: f }); arm(c, [[f * 22, -12], [f * 48, -4], [f * 76, -6], [f * 88, -22]], 24, 11, F, { seite: -f }); }
          rumpf(c, 126, 124, F); for (const f of [-1, 1]) glotz(c, f * 27, -66, 23, 0, 0.1, F, t > 1.2 && f > 0 && t < 1.42 ? 1 : 0); wangen(c, 0, -36, 42); lachen(c, 0, -36, 17);
          drawBall(c, s.skin, 0, -124 - 27, 32, a.calm ? 0.2 : Math.sin(t * 14) * 0.2); c.restore();
        }
      });
      ausBoden(c, () => {
        c.translate(0, (1 - weg) * 420);
        for (const h of H) if (t > 0.05) {
          c.save(); c.translate(h.x, h.y); c.rotate(h.rot); c.scale(h.g, h.g); if (h.lupf > 0.05) shape(c, ell(0, 4, 82, 15), INK, null); huetchen(c, s.col);
          // Spitze einmal vorn ums Hütchen
          const d = h.i === 1 ? 1 : Math.sign(W[h.i]); arm(c, [[d * 44, -192], [d * 30, -166], [-d * 2, -156], [-d * 34, -168], [-d * 40, -190]], 34, 17, F, { seite: d }); c.restore();
        }
      });
      for (const x of W) loch(c, x, 54, k, true);
      // Wischspuren beim Mischen
      if (t > T1 && t < 0.8 && !a.calm) { c.beginPath(); for (const h of H) if (Math.abs(h.z) > 0.3) for (const y of [-40, -90, -140]) { const r = h.z > 0 ? -1 : 1; c.moveTo(h.x + r * 100, y); c.lineTo(h.x + r * (100 + 60 * Math.abs(h.z)), y); } strich(c, 7, "rgba(255,255,255,.8)"); }
    });
  },
  ton({ osc, noise }) {
    noise(0.25, 0.3, "lowpass", 300, 1, 0.02, 120); for (let k = 0; k < 3; k++) osc("square", 190, 90, 0.07, 0.14, 0.2 + k * 0.03);
    for (let k = 0; k < 4; k++) { noise(0.12, 0.24, "bandpass", 600 + k * 250, 2, T1 + k * 0.125, 1600 + k * 300); osc("triangle", 300 + k * 90, 480 + k * 90, 0.12, 0.09, T1 + k * 0.125); }
    osc("sine", 400, 1100, 0.1, 0.22, AUF); [523, 659, 784, 1047].forEach((f, k) => osc("triangle", f, f, 0.16, 0.15, AUF + 0.08 + k * 0.06)); osc("sine", 900, 1500, 0.07, 0.14, 1.2); osc("sine", 700, 200, 0.12, 0.16, 1.05);
  },
};
