// Vulkan C „Volltreffer auf die Kamera“: der Vulkan schießt den Ball dem Zuschauer entgegen. Er wird riesig, klatscht mit
// einem Lavaklecks gegen die Scheibe, die Risse bekommt, und rutscht quietschend herunter.
import { ENDE, INK, L, TAU, at, aus, back, blit, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rng, shape, smooth, staub, strich } from "../kit.js";
import { brocken, fontaene, lava, qualm, soden } from "./hilfe.js";
const POP = 0.5, KLATSCH = 0.8, H = -196, Y = -196, R = 110;
const STRAHLEN = [{ x: -150, h: 100, e: 40, w: 21 }, { x: 150, h: 100, e: 36, w: 21 }, { x: -80, h: 118, e: 96, w: 23 }, { x: 82, h: 118, e: 92, w: 23 }, { x: 0, h: 126, e: 122, w: 36 }];
const kegel = q => { q.moveTo(-196, 8); q.bezierCurveTo(-120, -20, -76, -90, -50, H); q.quadraticCurveTo(0, H + 20, 50, H); q.bezierCurveTo(76, -90, 120, -20, 196, 8); q.closePath(); };
/** Klecks: runde Mitte mit dicken Spritzern, dazu lose Tropfen; k wächst, z Tonwert */
const SPR = [[-2.75, 92, 0.15], [-2.2, 40, 0.2], [-1.05, 34, 0.2], [-0.42, 104, 0.15], [0.12, 62, 0.13], [0.62, 104, 0.15], [1.3, 50, 0.2], [2.0, 62, 0.16], [2.5, 58, 0.15], [3.1, 58, 0.13]];
const klecks = (k, z) => q => {
  for (let i = 0; i < 120; i++) { const w = i / 120 * TAU; let l = 132; for (const [g, h, b] of SPR) { const d = Math.atan2(Math.sin(w - g), Math.cos(w - g)); l += h * Math.exp(-((d / b) ** 2)); } l *= k * z; q[i ? "lineTo" : "moveTo"](Math.cos(w) * l * 1.06, Math.max(-146, Math.sin(w) * l)); } q.closePath();
  for (const [g, h] of SPR) if (h > 60) { const r = h * 0.19 * z, d = (132 + h + 34) * k; q.moveTo(Math.cos(g) * d + r, Math.max(-128, Math.sin(g) * d)); q.arc(Math.cos(g) * d, Math.max(-128, Math.sin(g) * d), r, 0, TAU); }
};
export default {
  dur: ENDE, still: 1, hoch: 384, ball: true, react: { opp: ["russ", 0.7] },
  start(s, a) { s.X = frei(s, [190, 150, 240], 150); s.Z = frei(s, [560, 640, 720, 800, 860, 500], 225); a.shake(14); staub(s, a, s.X, 180, 14); },
  back(c, s, a) {
    const t = s.t, F = lava(s), auf = back(t / 0.26) * aus(s, 0.18), los = t >= POP, k = t - POP, d = smooth((t - 0.24) / 0.24) * (los ? 0 : 1); if (auf < 0.03) return;
    einmal(s, "pop", POP, () => a.shake(20));
    feld(c, s, () => {
      c.translate(s.X + (a.calm ? 0 : Math.sin(t * 62) * 5 * d), 0); c.scale(auf * (1 + d * 0.07), auf * (1 - d * 0.09));
      if (los) { const q = eo(k / 0.4); for (const [x, y, r] of [[-104, -262, 56], [104, -256, 56], [0, -290, 62]]) qualm(c, x * q, mix(H, y, q), r * q); at(c, 0, H + 12, 0, 1, () => fontaene(c, STRAHLEN, back(k / 0.2) * (1 - 0.6 * smooth((t - 1.2) / 0.3)), a.calm ? 0 : t, F)); }
      if (!a.calm && t < 1.4) brocken(c, s, a, 0, H, POP, 9, F, 0.9);
      shape(c, ell(0, H, 50, 15), F[1], INK, L); if (!los) drawBall(c, s.skin, 0, H - 12 - d * 8, 38, 0.3);
      blit(c, layer("vkc-kegel" + s.i, -210, H - 12, 210, 20, q => {
        shape(q, kegel, "#a8433a", null); inside(q, kegel, () => {
          q.fillStyle = "#7d2c38"; q.beginPath(); q.moveTo(30, H); q.bezierCurveTo(40, -80, 90, -30, 60, 10); q.lineTo(210, 10); q.lineTo(120, H); q.fill();
          q.fillStyle = "#d0634a"; q.beginPath(); q.moveTo(-60, H); q.lineTo(-34, H); q.bezierCurveTo(-50, -90, -90, -34, -150, 10); q.lineTo(-210, 10); q.fill();
        }); shape(q, kegel, null, INK, L + 2);
        const strom = u => { u.moveTo(-53, H - 2); u.quadraticCurveTo(0, H + 20, 53, H - 2); u.lineTo(58, -150); u.quadraticCurveTo(48, -132, 36, -150); u.quadraticCurveTo(26, -166, 20, -146); u.bezierCurveTo(26, -90, 60, -70, 44, -34); u.quadraticCurveTo(28, -14, 14, -36); u.bezierCurveTo(16, -80, -14, -90, -12, -140); u.quadraticCurveTo(-20, -156, -28, -140); u.lineTo(-40, -92); u.quadraticCurveTo(-56, -78, -64, -98); u.closePath(); };
        shape(q, strom, F[0], INK, L); inside(q, strom, () => { q.beginPath(); q.moveTo(-60, H + 8); q.quadraticCurveTo(0, H + 30, 60, H + 8); q.moveTo(2, H + 20); q.bezierCurveTo(0, -90, 36, -80, 30, -40); strich(q, 12, F[1]); });
      }));
      soden(c, 180);
    });
  },
  front(c, s, a) {
    const t = s.t, F = lava(s); if (t < POP) return;
    feld(c, s, () => {
      if (t < KLATSCH) {
        // Anflug: wächst erst langsam, dann rasend; Lavaschweif aus dem Krater
        const q = (t - POP) / (KLATSCH - POP), b = u => [mix(s.X, s.Z, u ** 1.25), mix(H - 10, Y, u) - 78 * Math.sin(u * Math.PI) * (1 - u * 0.5), mix(34, R * 1.08, u ** 2)], [x, y, r] = b(q);
        for (const [z, o, col] of [[1, 7, INK], [1, 0, F[0]], [0.68, 0, F[1]], [0.36, 0, F[2]]]) { c.beginPath(); for (let i = 0; i <= 30; i++) { const [u, v, w] = b(q * (1 - 0.75 * i / 30)), g = w * 1.12 * (1 - i / 31) * z + o; c.moveTo(u + g, v); c.arc(u, v, g, 0, TAU); } c.fillStyle = col; c.fill(); }
        drawBall(c, s.skin, x, y, r, t * 9); return;
      }
      const e = t - KLATSCH; einmal(s, "klatsch", KLATSCH, () => a.shake(34));
      const k = back(e / 0.13), rutsch = a.calm ? 0 : clamp((t - 1.18) / 0.42, 0, 1) ** 2, weg = smooth((s.dur - t) / 0.1), dy = rutsch * 430, w = a.calm ? 0 : Math.sin(e * 34) * Math.exp(-e * 9);
      c.globalAlpha *= weg; c.translate(s.Z, Y);
      // Risse in der Scheibe
      const riss = q => { const r = rng(31); for (let i = 0; i < 11; i++) { const g = i / 11 * TAU + r(-0.15, 0.15), l = Math.min(r(270, 350), 138 / Math.max(0.01, -Math.sin(g))) * eo(e / 0.1); let u = 0; for (let j = 1; j <= 4; j++) { const v = g + (j % 2 ? 0.1 : -0.09) * (i % 2 ? 1 : -1); u = l * j / 4; const y = Math.sin(v) * u; q[j > 1 ? "lineTo" : "moveTo"](Math.cos(v) * u, y); if (j === 3) { q.lineTo(Math.cos(v + 0.28) * u * 1.02, Math.sin(v + 0.28) * u); q.moveTo(Math.cos(v) * u, y); } } } };
      c.beginPath(); riss(c); strich(c, 15, INK); strich(c, 8, "#eafaff");
      // Klecks und Schmierspur
      const fl = z => { c.beginPath(); klecks(k, z)(c); for (const [x, b, l] of [[-104, 17, 0.55], [-30, 24, 0.9], [44, 19, 0.7], [112, 15, 0.4]]) { const h = 90 * Math.min(1, k) + 150 * l * eo((e - 0.08) / 0.7) + dy * 0.3 * l, bb = b * z * Math.min(1, k); if (k < 0.3) continue; c.moveTo(x + bb, 40); c.lineTo(x + bb, h); c.arc(x, h, bb, 0, Math.PI); c.lineTo(x - bb, 40); c.closePath(); } };
      fl(1); strich(c, 14, INK); c.fillStyle = F[0]; c.fill(); fl(0.84); c.fillStyle = F[1]; c.fill();
      if (dy > 8) { c.fillStyle = F[2]; c.beginPath(); c.moveTo(-84, 0); c.lineTo(-84, dy); c.lineTo(84, dy); c.lineTo(84, 0); c.arc(0, 0, 84, 0, Math.PI, true); c.fill(); } else shape(c, klecks(k, 0.68), F[2], null);
      // Der plattgedrückte Ball
      at(c, 0, dy, 0, 1.08 + w * 0.16, () => drawBall(c, s.skin, 0, 0, R, 0.5 + rutsch * 0.5), 0.98 - w * 0.16 + rutsch * 0.1);
      at(c, 0, dy, -0.5, 1, () => { c.globalAlpha *= 0.8; c.beginPath(); c.arc(0, 0, R * 0.78, 3.6, 4.9); strich(c, 13, "#fff"); c.beginPath(); c.arc(0, 0, R * 0.78, 5.1, 5.25); strich(c, 13, "#fff"); });
    });
  },
  ton({ osc, noise }) {
    noise(0.45, 0.45, "lowpass", 260, 1, 0, 700); osc("sine", 250, 1200, 0.07, 0.45, 0.5); osc("sine", 95, 36, 0.35, 0.7, 0.5); osc("sawtooth", 180, 900, 0.3, 0.12, 0.5);
    noise(0.16, 0.7, "lowpass", 900, 1, 0.8, 200); osc("sine", 150, 45, 0.25, 0.8, 0.8); for (let i = 0; i < 6; i++) osc("triangle", 2300 + (i * 510) % 1700, 1900, 0.11, 0.07, 0.81 + i * 0.035);   // Klatsch und Klirren
    osc("square", 1150, 620, 0.36, 0.05, 1.18); osc("sine", 1700, 900, 0.36, 0.1, 1.18);   // Quietschen
  },
};
