// B „Sonnenkönig“: ein brennendes Feuerrad rollt aus dem Tor, springt in die Luft, bremst,
// darin leuchtet der Kopf des Schützen, und obenauf zünden fünf Fontänen als Krone. Der Gegner braucht eine Sonnenbrille.
import { COL, ENDE, INK, TAU, L, at, aus, back, clamp, einmal, ell, eo, feld, frei, glut, inside, layer, blit, mix, rand, shade, shape, smooth, staub, strich, welt } from "../kit.js";
import { zungen } from "../kit.js";
import { bild, funkenbild, nacht } from "./bild.js";

const DA = 0.72, KRONE = 0.86, RAD = 124;
const lage = (s, a) => {
  const t = a.calm ? 1.05 : s.t, r = clamp(t / 0.46, 0, 1), h = smooth((t - 0.4) / 0.26), fort = clamp((t - 1.34) / 0.26, 0, 1) ** 2;
  return { t, x: mix(-190, s.X, 1 - (1 - r) ** 1.6), y: mix(-150, -168, h) - Math.sin(clamp((t - 0.4) / 0.3, 0, 1) * Math.PI) * 22, dreh: 9 * (1 - (1 - clamp(t / 0.95, 0, 1)) ** 2.4) + t * 0.5, g: Math.min(1, 0.7 + r * 0.3) * (1 - fort), fort };
};
export default {
  dur: ENDE, still: 1.05, hoch: 398, react: { opp: ["shades", 0.6] },
  start(s, a) { s.X = frei(s, [470, 400, 560, 640, 330], 120); s.b = bild(s.ch, 1, 222, 188, 5.6); a.shake(12); staub(s, a, 0, 100, 12); },
  back(c, s, a) {
    const p = lage(s, a), t = p.t; nacht(c, s, "#2a0f45", 0.74);
    einmal(s, "auf", DA, () => a.shake(14)); einmal(s, "kr", KRONE, () => a.shake(22));
    einmal(s, "platz", 1.44, () => { for (let i = 0; i < a.n(36); i++) { const w = i / 18 * TAU, v = rand(300, 700); a.P({ type: "spark", ...welt(s, p.x, p.y), vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 400, life: rand(0.25, 0.5), size: rand(4, 8), col: i % 2 ? COL.gold : s.col }); } });
    if (p.g < 0.02) return;
    const dk = shade(s.col, -0.35);
    feld(c, s, () => {
      // Brandspur auf dem Rasen
      if (t < 1) { c.globalAlpha = s.deck * (1 - smooth((t - 0.6) / 0.4)); const l = []; for (let x = -130, i = 0; x < p.x - 30; x += 62, i++) l.push({ x, w: 30, h: 92 * (1 - smooth((t - 0.55) / 0.4)) * (0.65 + 0.35 * Math.sin(i * 2.1) ** 2) * smooth((p.x - x) / 120), p: i * 2 }); if (l.length) zungen(c, l, t, glut(s)); c.globalAlpha = s.deck; }
      at(c, p.x, p.y, 0, p.g, () => {
        // Strahlen: Sichelflammen, drehen mit
        at(c, 0, 0, p.dreh, 1, () => blit(c, layer("fwb-sonne" + s.col, -205, -205, 205, 205, q => {
          const zack = (n, r, br, o) => u => { for (let i = 0; i < n; i++) { const w = (i + o) / n * TAU, P = (v, d) => [Math.cos(w + v) * d, Math.sin(w + v) * d]; u.moveTo(...P(-br, RAD)); u.quadraticCurveTo(...P(-br * 1.1, r * 0.86), ...P(-br * 1.5, r)); u.quadraticCurveTo(...P(br * 0.7, r * 0.95), ...P(br, RAD)); u.closePath(); } };
          shape(q, zack(9, 186, 0.3, 0.5), dk, INK, L); shape(q, zack(9, 198, 0.27, 0), s.col, INK, L + 1); shape(q, zack(9, 176, 0.17, 0), COL.gold, null); shape(q, zack(9, 155, 0.09, 0), "#fff6c4", null);
        })));
        blit(c, layer("fwb-rad", -140, -140, 140, 140, q => { shape(q, ell(0, 0, RAD + 4), COL.gold, INK, L + 2); shape(q, ell(0, 0, RAD - 13), "#1b1450", INK, L); q.beginPath(); q.arc(0, 0, RAD - 5, 3.4, 4.6); strich(q, 7, "#fff6c4"); }));
        at(c, 0, 0, p.dreh, 1, () => { for (let i = 0; i < 12; i++) { const w = i / 12 * TAU; shape(c, ell(Math.cos(w) * (RAD - 4), Math.sin(w) * (RAD - 4), 8), i % 2 ? "#fff" : s.col, INK, 3.5); } });
        const da = smooth((t - DA + 0.1) / 0.16);
        if (da < 1) { c.globalAlpha = s.deck * (1 - da); at(c, 0, 0, p.dreh * 1.4, 1, () => blit(c, layer("fwb-wirbel" + s.col, -115, -115, 115, 115, q => inside(q, ell(0, 0, 111), () => { for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; shape(q, u => { u.moveTo(0, 0); u.quadraticCurveTo(Math.cos(w + 0.7) * 70, Math.sin(w + 0.7) * 70, Math.cos(w) * 130, Math.sin(w) * 130); u.lineTo(Math.cos(w + 0.4) * 130, Math.sin(w + 0.4) * 130); u.quadraticCurveTo(Math.cos(w + 1.1) * 70, Math.sin(w + 1.1) * 70, 0, 0); }, [s.col, COL.gold, "#fff"][i % 3], INK, 4); } })))); c.globalAlpha = s.deck; }
        if (da > 0) at(c, 0, 13, a.calm ? 0 : (1 - back((t - DA + 0.1) / 0.3)) * -1.4 + Math.sin(t * 6) * 0.03, da * 1, () => blit(c, funkenbild("fwb-kopf" + s.ch + s.col, s.b, "#ffd84a", 2.3, 0.92)));
        // Krone: Fontänen in Zackenform auf goldenem Reif
        const kr = back((t - KRONE) / 0.18);
        if (kr > 0.02) at(c, 0, -RAD + 8, 0, 1, () => {
          const z = [[-74, -50, -98], [-39, -66, -46], [0, -80, 0], [39, -66, 46], [74, -50, 98]], fl = i => (a.calm ? 1 : 1 + 0.07 * Math.sin(t * 15 + i * 2)) * kr;
          for (const [w, col, ll] of [[1, "#ff9a1f", 1], [0.58, COL.gold, 0.86], [0.26, "#fffbe0", 0.7]]) { c.beginPath(); z.forEach(([x, h, tx], i) => { const H = h * fl(i) * ll; c.moveTo(x - 20 * w, 0); c.quadraticCurveTo(x - 15 * w, H * 0.55, mix(x, tx, ll), H); c.quadraticCurveTo(x + 15 * w, H * 0.55, x + 20 * w, 0); c.closePath(); }); if (w === 1) strich(c, 12, INK); c.fillStyle = col; c.fill(); }
          z.forEach(([, h, tx], i) => shape(c, ell(tx, h * fl(i), 9 * kr), i % 2 ? "#fff" : s.col, INK, 4));
          shape(c, q => { q.moveTo(-98 * kr, -12); q.quadraticCurveTo(0, 8, 98 * kr, -12); q.lineTo(92 * kr, 18); q.quadraticCurveTo(0, 38, -92 * kr, 18); q.closePath(); }, COL.gold, INK, L + 1);
          for (const x of [-60, 0, 60]) shape(c, ell(x * kr, x ? 7 : 13, 8 * kr), s.col, INK, 3.5);
        });
      });
    });
    if (!a.calm && t < 1.36) for (let i = 0; i < a.n(t < 0.7 ? 4 : 2); i++) { const w = rand(0, TAU), v = rand(200, 480), q = welt(s, p.x + Math.cos(w) * 165, p.y + Math.sin(w) * 150); a.P({ type: "spark", ...q, vx: s.dir * (Math.cos(w) - Math.sin(w)) * v, vy: (Math.sin(w) + Math.cos(w) * 0.8) * v * 0.6, g: 700, life: rand(0.3, 0.6), size: rand(3, 6), col: i % 2 ? COL.gold : s.col }); }
  },
  ton({ osc, noise }) {
    for (let i = 0; i < 9; i++) { const z = 0.07 * i * (1 + i * 0.05); noise(0.09, 0.28, "bandpass", 1500 - i * 70, 1.6, z); osc("triangle", 240 + i * 30, 190 + i * 30, 0.08, 0.14, z); }
    noise(0.8, 0.2, "highpass", 3800, 0.7, 0, 6000);
    [523, 659, 784, 1047].forEach((f, i) => { osc("sawtooth", f, f, i === 3 ? 0.5 : 0.1, 0.09, KRONE - 0.02 + i * 0.05); osc("sine", f / 2, f / 2, 0.3, 0.14, KRONE + i * 0.05); }); noise(0.5, 0.3, "highpass", 3000, 0.7, KRONE);
  },
};
