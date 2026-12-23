// Skizze 2: Kaugummi. Das Tor kaut den Ball, bläst eine riesige rosa Blase mit Ballmuster, schielt sie an, hebt ab – plopp, alles klebt im Gesicht
import { INK, TAU, at, aus, back, clamp, drawBall, einmal, ell, eo, feld, frei, inside, mix, poly, rng, shape, smooth, staub, strich, layer, blit } from "/skizzen/h.js";
import { maul, schnute, vorn } from "/skizzen/hungertor/figur.js";
const HAPS = 0.27, BLAS = 0.48, PLOPP = 1.0, ROSA = "#ff8fd0", DUNKEL = "#e0519f";
const fuenf = (x, y, r, w) => poly(Array.from({ length: 5 }, (_, k) => [x + Math.cos(w + k / 5 * TAU) * r, y + Math.sin(w + k / 5 * TAU) * r]));
function blase(c, x, y, r) {
  at(c, x, y, 0, r / 100, () => blit(c, layer("ht-blase", -110, -110, 110, 110, q => {
    const k = ell(0, 0, 100); shape(q, k, ROSA, INK, 5);
    inside(q, k, () => {
      q.fillStyle = "rgba(200,50,140,.28)"; q.beginPath(); q.ellipse(0, 78, 120, 52, 0, 0, TAU); q.fill();
      shape(q, fuenf(0, 4, 31, -Math.PI / 2), DUNKEL, null); q.beginPath();
      for (let n = 0; n < 5; n++) { const w = -Math.PI / 2 + n / 5 * TAU; q.moveTo(Math.cos(w) * 31, 4 + Math.sin(w) * 31); q.lineTo(Math.cos(w) * 66, 4 + Math.sin(w) * 66); for (const d of [-0.32, 0.32]) { q.moveTo(Math.cos(w) * 66, 4 + Math.sin(w) * 66); q.lineTo(Math.cos(w + d * 1.9) * 80, 4 + Math.sin(w + d * 1.9) * 80); } }
      strich(q, 6, DUNKEL); for (let n = 0; n < 5; n++) { const w = -Math.PI / 2 + (n + 0.5) / 5 * TAU; shape(q, fuenf(Math.cos(w) * 95, 4 + Math.sin(w) * 95, 25, w), DUNKEL, null); }
      q.beginPath(); q.arc(0, 0, 80, 3.5, 4.35); strich(q, 13, "rgba(255,255,255,.9)"); q.beginPath(); q.arc(0, 0, 80, 4.6, 4.7); strich(q, 13, "rgba(255,255,255,.9)");
    });
    shape(q, k, null, INK, 5);
  }), 0, 0));
}
// Fladen im Gesicht: Zacken mit runden Enden und Tropfen
function fladen(c, k, t) {
  const n = 11, rr = rng(9), sp = Array.from({ length: n }, () => rr(0.82, 1.2));
  const p = q => { for (let i = 0; i <= n; i++) { const w = i / n * TAU, w2 = (i - 0.5) / n * TAU, w1 = (i - 1) / n * TAU, a = sp[i % n], x = Math.cos(w) * 142 * a * k, y = Math.sin(w) * 92 * a * k; if (!i) { q.moveTo(x, y); continue; } const b = sp[i - 1]; q.bezierCurveTo(Math.cos(w1 + 0.24) * 150 * b * k, Math.sin(w1 + 0.24) * 98 * b * k, Math.cos(w1 + 0.2) * 78 * k, Math.sin(w1 + 0.2) * 56 * k, Math.cos(w2) * 90 * k, Math.sin(w2) * 62 * k); q.bezierCurveTo(Math.cos(w - 0.2) * 78 * k, Math.sin(w - 0.2) * 56 * k, Math.cos(w - 0.24) * 150 * a * k, Math.sin(w - 0.24) * 98 * a * k, x, y); } };
  const trief = Math.max(0, t) * 60;
  for (const [x, l, b] of [[-78, 66, 13], [-22, 74, 10], [46, 70, 14], [94, 48, 10]]) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x, l + trief * (b / 13)); strich(c, b * 2 + 9, INK); }
  shape(c, p, ROSA, INK, 10);
  for (const [x, l, b] of [[-78, 66, 13], [-22, 74, 10], [46, 70, 14], [94, 48, 10]]) { c.beginPath(); c.moveTo(x, 10); c.lineTo(x, l + trief * (b / 13)); strich(c, b * 2, ROSA); }
  c.fillStyle = ROSA; c.beginPath(); p(c); c.fill();
  c.beginPath(); c.moveTo(-74, -38); c.quadraticCurveTo(-52, -52, -26, -50); strich(c, 11, "rgba(255,255,255,.85)");
}
export const react = {
  kleber: (p, r, k, e) => ({
    rot: -p.dir * 0.2 * e * Math.max(0, 1 - k * 4), mood: "sad",
    front: c => {
      const q = Math.min(1, k * 9), l = r * (0.3 + 0.5 * Math.min(1, k * 2)); c.save(); c.globalAlpha = e; c.lineJoin = c.lineCap = "round"; c.translate(p.x, p.y - r * 0.8); c.scale(q, q);
      shape(c, z => { z.moveTo(-r * 0.95, r * 0.25); z.bezierCurveTo(-r * 1.1, -r * 0.75, r * 1.1, -r * 0.75, r * 0.95, r * 0.25); z.quadraticCurveTo(r * 0.9, r * 0.25 + l, r * 0.7, r * 0.2); z.quadraticCurveTo(r * 0.4, r * 0.05, r * 0.25, r * 0.15); z.quadraticCurveTo(r * 0.1, r * 0.2 + l * 0.5, -r * 0.08, r * 0.12); z.quadraticCurveTo(-r * 0.4, 0, -r * 0.6, r * 0.2); z.quadraticCurveTo(-r * 0.8, r * 0.2 + l * 0.9, -r * 0.95, r * 0.25); }, ROSA, INK, 5);
      c.beginPath(); c.moveTo(-r * 0.5, -r * 0.28); c.quadraticCurveTo(-r * 0.25, -r * 0.42, 0, -r * 0.42); strich(c, 7, "rgba(255,255,255,.85)"); c.restore();
    },
  }),
};
const r0 = rng(77), FETZEN = Array.from({ length: 16 }, (_, k) => ({ w: k / 16 * TAU + r0(-0.15, 0.15), d: r0(170, 330), g: r0(9, 19) }));
export default {
  dur: 1.6, still: 1.26, hoch: 350, ball: true, react: { opp: ["kleber", 1.06] },
  start(s, a) { s.X = frei(s, [235, 200, 290], 170); staub(s, a, 100, 130, 10); },
  back(c, s, a) {
    const t = s.t, raus = back(t / 0.32), weg = aus(s, 0.2);
    einmal(s, "haps", HAPS, () => a.shake(8)); einmal(s, "plopp", PLOPP, () => { a.shake(20); });
    const b = t < BLAS || t >= PLOPP ? 0 : 0.16 * smooth((t - BLAS) / 0.07) + 0.28 * back((t - 0.54) / 0.14) + 0.28 * back((t - 0.66) / 0.14) + 0.28 * back((t - 0.78) / 0.12);
    const flug = 30 * smooth((t - 0.72) / 0.16) * (t < PLOPP ? 1 : 1 - Math.min(1, (t - PLOPP) / 0.07) ** 2), nach = t > PLOPP ? Math.exp(-(t - PLOPP) * 9) * Math.sin((t - PLOPP) * 34) : 0;
    const hub = t < 0.32 ? Math.abs(Math.sin(t / 0.32 * TAU)) * 22 : 0, kauen = t > HAPS && t < BLAS, kw = (t - HAPS) * 30, z = Math.sin(kw);
    feld(c, s, () => {
      const g = weg * Math.min(1, 0.55 + 0.45 * raus);
      at(c, mix(-60, s.X, raus), -flug, t < PLOPP && flug ? Math.sin(t * 13) * 0.04 : 0, g * (1 + nach * 0.09), () => {
        const o = { col: s.col, skin: s.skin, schritt: [hub, flug ? 0 : 22 * (hub > 0) - hub] };
        if (t < HAPS) { const k = 128 * smooth(t / 0.1); vorn(c, { ...o, blick: [0.5, 0.1], mund: q => maul(q, k, 176) }); const u = smooth(t / HAPS); drawBall(c, s.skin, mix(-150, 0, u), -130 - Math.sin(u * Math.PI) * 80, mix(30, 40, u), t * 8); }
        else if (kauen) vorn(c, { ...o, bl: 8 + 42 * Math.max(0, -z), br: 8 + 42 * Math.max(0, z), ball: { x: z * 104, y: -128, r: 44, a: kw * 0.3 }, froh: true, mund: q => schnute(q, kw) });
        else if (t < PLOPP) {
          vorn(c, { ...o, bl: 24 * (1 - b), br: 24 * (1 - b), hoch: 32 * b, blick: [0, mix(0.2, 0.5, b)], schiel: 0.85 * smooth(b * 1.6), gross: 0.1 * b, schritt: [Math.sin(t * 40) * 7 * (flug > 4), -Math.sin(t * 40) * 7 * (flug > 4)] });
          shape(c, ell(0, -112, 24, 20), "#ff8fa8", INK, 5); blase(c, 0, -112 - 24 * b, 118 * Math.max(0.05, b) + Math.sin(t * 40) * 2 * b);
        } else {
          const e = t - PLOPP, blinzel = e > 0.13 && e < 0.2 ? 1 : 0.42;
          vorn(c, { ...o, blick: [0, 0.15], lid: blinzel, brauen: null, mund: null, rosa: 0 }); at(c, 0, -138, 0, (0.7 + 0.3 * back(e / 0.12)) * (1 + nach * 0.12), () => fladen(c, 1, e));
          // schmaler, bedröppelter Mund im Kaugummi, eine Zahnlücke
          c.beginPath(); c.moveTo(-36, -116); c.quadraticCurveTo(-12, -130, 6, -118); c.quadraticCurveTo(20, -108, 40, -120); strich(c, 8, INK);
          at(c, 52, -276, 0.5, 1, () => { shape(c, q => { q.moveTo(-34, 6); q.quadraticCurveTo(-30, -20, 0, -18); q.quadraticCurveTo(32, -18, 30, 4); q.quadraticCurveTo(20, 34, 8, 8); q.quadraticCurveTo(-10, 0, -16, 12); q.quadraticCurveTo(-28, 26, -34, 6); }, ROSA, INK, 5); });
        }
      });
      if (t >= PLOPP + 0.02 && t < PLOPP + 0.4) {
        const e = t - PLOPP, k = eo(e / 0.22), ab = 1 - smooth((e - 0.16) / 0.22);
        c.save(); c.translate(s.X, -128);
        for (const f of FETZEN) at(c, Math.cos(f.w) * f.d * k, Math.sin(f.w) * f.d * 0.52 * k + e * e * 500, f.w, ab * Math.min(1, 0.2 + k), () => shape(c, ell(0, 0, f.g * 1.7, f.g), ROSA, INK, 5)); c.restore();
      }
    });
  },
};
