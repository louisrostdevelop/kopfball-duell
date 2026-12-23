// Skizze 3: Nachtisch. Mit Lätzchen verputzt das Tor den Ball, schielt gierig zum Gegner (auch so schön rund!) und schleckt ihn mit einer Riesenzunge ab
import { G, GOAL_W, INK, TAU, W, at, aus, back, clamp, drawBall, einmal, eo, feld, frei, inside, mix, rohr, shape, smooth, staub, strich, box, ell, poly } from "/skizzen/h.js";
import { ZUNGE, maul, schnute, vorn } from "/skizzen/hungertor/figur.js";
const HAPS = 0.26, GIER = 0.46, ZACK = 0.68, WEG = 1.26;
export const react = {
  schleck: (p, r, k, e) => {
    const l = Math.min(1, k / 0.46), nass = smooth((k - 0.16) / 0.26);
    return {
      dx: p.dir * -14 * Math.sin(l * Math.PI) * e, rot: -p.dir * (0.34 * Math.sin(Math.min(1, l * 1.3) * Math.PI) + 0.1) * e, mood: "happy",
      front: c => {
        c.save(); c.globalAlpha = e; c.lineJoin = c.lineCap = "round";
        // Sabber: hochgeschleckte Tolle und Tropfen
        c.translate(p.x, p.y); c.scale(p.dir, 1); const n = nass;
        if (n > 0.02) {
          shape(c, q => { q.moveTo(-r * 0.85, -r * 0.5); q.quadraticCurveTo(-r * 0.6, -r * (1 + 0.5 * n), -r * 0.45, -r * (1 + 1.0 * n)); q.quadraticCurveTo(r * 0.0, -r * (1 + 0.45 * n), r * 0.15, -r * (1 + 0.8 * n)); q.quadraticCurveTo(r * 0.6, -r * (0.9 + 0.3 * n), r * 0.85, -r * 0.5); q.quadraticCurveTo(r * 0.7, -r * 0.1, r * 0.5, -r * 0.52); q.quadraticCurveTo(0, -r * 0.8, -r * 0.45, -r * 0.55); q.quadraticCurveTo(-r * 0.7, 0, -r * 0.85, -r * 0.5); }, "rgba(170,232,255,.88)", INK, 4);
          c.beginPath(); c.moveTo(-r * 0.4, -r * 0.92); c.quadraticCurveTo(-r * 0.3, -r * 1.1, -r * 0.1, -r * 1.12); strich(c, 6, "#fff");
          for (const [x, o] of [[-0.95, 0], [0.98, 0.5]]) { const h = (k * 1.6 + o) % 1, y = -r * 0.1 + h * r * 1.1; shape(c, q => { q.moveTo(x * r, y - 13); q.quadraticCurveTo(x * r + 11, y + 6, x * r, y + 8); q.quadraticCurveTo(x * r - 11, y + 6, x * r, y - 13); }, "#aae8ff", INK, 3); }
        }
        c.restore();
      },
    };
  },
};
/** Zunge als Schlauch entlang einer Kurve, zur Spitze breiter */
function zunge(c, P, bis, b0, b1) {
  const N = 20, li = [], re = [], mi = [];
  for (let k = 0; k <= N; k++) { const q = k / N * bis, r = 1 - q, b = [r * r * r, 3 * r * r * q, 3 * r * q * q, q * q * q], g = [r * r, 2 * r * q, q * q]; const x = P.reduce((n, v, i) => n + v[0] * b[i], 0), y = P.reduce((n, v, i) => n + v[1] * b[i], 0); let dx = 0, dy = 0; for (let i = 0; i < 3; i++) { dx += (P[i + 1][0] - P[i][0]) * g[i]; dy += (P[i + 1][1] - P[i][1]) * g[i]; } const d = Math.hypot(dx, dy) || 1, w = mix(b0, b1, (k / N) ** 1.5); li.push([x + dy / d * w, y - dx / d * w]); re.push([x - dy / d * w, y + dx / d * w]); mi.push([x, y]); }
  const [ex, ey] = mi[N], w = Math.atan2(li[N][1] - ey, li[N][0] - ex);
  const p = q => { li.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.arc(ex, ey, b1, w, w + Math.PI); [...re].reverse().forEach(([x, y]) => q.lineTo(x, y)); const v = Math.atan2(re[0][1] - mi[0][1], re[0][0] - mi[0][0]); q.arc(...mi[0], b0, v, v + Math.PI); q.closePath(); };
  shape(c, p, ZUNGE, INK, 11); c.beginPath(); p(c); c.fillStyle = ZUNGE; c.fill();
  c.beginPath(); li.forEach(([x, y], i) => { const u = mix(x, mi[i][0], 0.4), v = mix(y, mi[i][1], 0.4); if (i) c.lineTo(u, v); else c.moveTo(u, v); }); strich(c, 7, "#ffb3c5");
  c.beginPath(); mi.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 5, "#d6416c");
}
const gegnerX = s => (s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const szene = {
  dur: 1.6, still: 0.98, hoch: 330, ball: true, react: { opp: ["schleck", 0.76] },
  start(s, a) { s.X = frei(s, [215, 190, 260, 480], 170); staub(s, a, 100, 130, 10); },
  lage(s) {
    const t = s.t, raus = back(t / 0.32), z = eo((t - ZACK) / 0.1) * (1 - smooth((t - WEG) / 0.1)), ox = gegnerX(s) || 600, f = ox < s.X ? -1 : 1;
    return { t, raus, z, ox, f, g: aus(s, 0.2) * Math.min(1, 0.55 + 0.45 * raus), x: mix(-60, s.X, raus) };
  },
  back(c, s, a) {
    const { t, raus, z, f, g, x } = szene.lage(s);
    einmal(s, "haps", HAPS, () => a.shake(8)); einmal(s, "zack", ZACK + 0.08, () => a.shake(14));
    const hub = t < 0.32 ? Math.abs(Math.sin(t / 0.32 * TAU)) * 22 : 0, kw = (t - HAPS) * 34, k = Math.sin(kw), gier = smooth((t - GIER) / 0.08), hol = smooth((t - 0.58) / 0.08) * (t < ZACK ? 1 : 0), satt = smooth((t - WEG - 0.05) / 0.06);
    feld(c, s, () => at(c, x - hol * f * 16 + z * f * 10, 0, -hol * f * 0.09 + z * f * 0.07, g, () => {
      const o = { col: s.col, skin: s.skin, schritt: [hub, 22 * (hub > 0) - hub] };
      if (t < HAPS) { vorn(c, { ...o, blick: [0.5, 0.1], mund: q => maul(q, 128 * smooth(t / 0.1), 176) }); const u = smooth(t / HAPS); drawBall(c, s.skin, mix(-150, 0, u), -130 - Math.sin(u * Math.PI) * 80, mix(30, 40, u), t * 8); }
      else if (t < GIER) vorn(c, { ...o, bl: 8 + 42 * Math.max(0, -k), br: 8 + 42 * Math.max(0, k), ball: { x: k * 104, y: -128, r: 44, a: kw * 0.3 }, froh: true, mund: q => schnute(q, kw) });
      else if (satt > 0.3) vorn(c, { ...o, bl: 16, br: 16, froh: true, mund: q => { maul(q, 62, 150, 0); shape(q, u => { u.moveTo(18, -112); u.lineTo(20, -86); u.quadraticCurveTo(38, -66, 56, -86); u.lineTo(58, -112); }, ZUNGE, INK, 5); } });
      else vorn(c, { ...o, blick: [0.8 * f * gier, 0.25], gross: 0.14 * gier, brauen: z > 0.1 ? -0.6 : 0.6, mund: q => maul(q, mix(20, 118, Math.max(z, gier * 0.55)), 172, 0) });
      // Lätzchen
      shape(c, q => { q.moveTo(-64, -72); q.quadraticCurveTo(0, -56, 64, -72); q.quadraticCurveTo(66, -22, 0, -14); q.quadraticCurveTo(-66, -22, -64, -72); }, "#fff", INK, 5);
      c.beginPath(); c.moveTo(-54, -58); c.quadraticCurveTo(-48, -30, 0, -25); c.quadraticCurveTo(48, -30, 54, -58); strich(c, 5, s.col); drawBall(c, s.skin, 0, -46, 13, 0);
      if (gier > 0.1 && t < ZACK) { const h = (t - GIER) * 90; shape(c, q => { q.moveTo(f * 62 - 9, -98); q.lineTo(f * 62 - 8, -90 + h); q.arc(f * 62, -90 + h, 9, Math.PI, 0, true); q.lineTo(f * 62 + 9, -98); }, "#aae8ff", INK, 4); }
    }));
  },
  front(c, s) {
    const { t, z, ox, f, g, x } = szene.lage(s); if (z < 0.03) return;
    // von unten nach oben über die Wange, danach ringelt sich die Spitze über dem Kopf
    const l = smooth((t - ZACK - 0.12) / 0.34), zx = ox - f * mix(74, 40, l), zy = mix(-46, -150, l), x0 = x + f * 14, y0 = -122, d = zx - x0;
    feld(c, s, () => zunge(c, [[x0, y0], [x0 + d * 0.4, y0 - 190], [zx - f * mix(90, 70, l), mix(-120, 10, l)], [zx, zy]], z, 27, 38));
  },
};
export default szene;
