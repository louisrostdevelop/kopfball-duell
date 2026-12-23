// Kanone A „Ins Schwarze“: Kanone rollt aus dem Tor, der Artist fliegt übers Feld und steckt mitten in der Riesen-Zielscheibe
import { COL, ENDE, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, layer, mix, poly, rng, rohr, shape, smooth, staub, star, strich } from "../kit.js";
import { CREME, ROT, flieger, hand, helmkopf, knall, konfetti, lunte, mund, rad, rohrvorn, wolke } from "./teile.js";
const T1 = 0.5, T2 = 0.82, T3 = 1.0, W0 = -0.5, R = 158, ZY = -178;
const MX = 118 + Math.cos(W0) * 260, MY = -118 + Math.sin(W0) * 260;
const flug = (s, k) => [mix(MX, s.X, k), mix(MY, ZY, k) - Math.sin(k * Math.PI) * 26];

export default {
  dur: ENDE, still: 1.12, hoch: 345, ball: true, react: { opp: ["kanWind", 0.62] },
  reaktionen: { kanWind: (p, r, k, e) => ({ mood: "sad", rot: -p.dir * 0.5 * e * Math.sin(Math.min(1, k * 2.2) * Math.PI), front: () => {} }) },
  start(s, a) { s.X = frei(s, [850, 920, 780], 150); a.shake(8); staub(s, a, 40, 130, 10); },
  back(c, s, a) {
    const t = s.t, e = t - T2, h = back((t - 0.12) / 0.26) * aus(s, 0.2); if (h < 0.03) return;
    einmal(s, "treff", T2, () => { a.shake(20); });
    const wack = e > 0 && !a.calm ? Math.sin(e * 26) * 0.13 * Math.exp(-e * 5) : 0;
    feld(c, s, () => { knall(c, s.X, ZY + 30, 205, e, 0.3); konfetti(c, s, a, s.X, ZY, e, 40, 620, 480, rng(9)); at(c, s.X, 0, wack, h, () => {
      blit(c, layer("kana-ziel", -200, -345, 200, 12, q => {
        rohr(q, u => { u.moveTo(-10, -150); u.lineTo(-120, 0); u.moveTo(10, -150); u.lineTo(120, 0); }, 17, "#b8763a");
        shape(q, ell(8, ZY + 5, R + 10), "#8a4f24", INK, L + 2);
        [[1, ROT], [0.79, CREME], [0.58, "#2f6fe0"], [0.37, COL.gold]].forEach(([k, f]) => shape(q, ell(0, ZY, R * k + 4), f, INK, L));
        q.beginPath(); q.arc(0, ZY, R * 0.9, 3.5, 4.5); strich(q, 11, "rgba(255,255,255,.65)");
        q.beginPath(); q.arc(0, ZY, R * 0.9, 0.3, 1.5); strich(q, 12, "rgba(60,0,40,.25)");
      }));
      if (e < 0) return;
      // Loch mit aufgerissenen Papierzacken, darin der Artist
      const g = back(e / 0.16), za = []; for (let i = 0; i < 26; i++) { const w = i / 26 * TAU; za.push([Math.cos(w) * (i % 2 ? 72 : 102) * g, ZY + Math.sin(w) * (i % 2 ? 72 : 100) * g]); }
      shape(c, poly(za), "#fff", INK, L); shape(c, ell(0, ZY, 72 * g), "#1a1230", INK, 4);
      rohr(c, q => { q.moveTo(-52, ZY + 46); q.lineTo(-112 * g, ZY - 34 * g); q.moveTo(52, ZY + 46); q.lineTo(112 * g, ZY - 34 * g); }, 20, s.col);
      hand(c, -116 * g, ZY - 42 * g, 20); hand(c, 116 * g, ZY - 42 * g, 20);
      helmkopf(c, s, 0, ZY + 8, 66 * g, wack * 1.5);
    }); });
  },
  front(c, s, a) {
    const t = s.t, e = t - T1, da = eo(t / 0.3), weg = smooth((t - 1.36) / 0.2), rs = e > 0 ? 58 * Math.exp(-e * 5) * smooth(e / 0.05) : 0;
    const x = mix(-330, 118, da) - rs - weg * 460, druck = smooth((t - 0.36) / 0.12) * (e < 0 ? 1 : 0), sq = 1 - druck * 0.16 + (e > 0 ? 0.2 * Math.exp(-e * 9) : 0);
    einmal(s, "bumm", T1, () => { a.shake(26); staub(s, a, 100, 140, 12); });
    feld(c, s, () => {
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, 2, 150, 12, 0, 0, TAU); c.fill();
      // Lafette
      shape(c, q => { q.moveTo(x - 190, -6); q.lineTo(x - 174, -40); q.lineTo(x + 10, -140); q.lineTo(x + 46, -78); q.lineTo(x - 150, -6); q.closePath(); }, "#b8763a", INK, L + 1);
      at(c, x, -118, W0 + (e > 0 ? -0.12 * Math.exp(-e * 7) : 0), 1, () => {
        c.scale(sq, 2 - sq); mund(c);
        const raus = back((t - 0.14) / 0.2); if (e < 0) at(c, 210 + 74 * raus - druck * 34, 0, 0, 1, () => helmkopf(c, s, 0, 0, 60, 0.6 - 0.1));
        rohrvorn(c, s);
        lunte(c, [[-70, -84], [-80, -190], [10, -178]], clamp((t - 0.1) / 0.38, 0, 1), t);
      });
      rad(c, x, -76, 78, (x - 118) / 78);
      // Rauch und Knall an der Mündung
      if (e > 0) {
        const g = back(e / 0.16) * (1 - smooth((e - 0.3) / 0.35));
        for (const [dx, dy, r] of [[-46, 44, 62], [40, 42, 70], [-10, -34, 66], [70, -24, 54]]) wolke(c, MX - 30 + dx * (1 + e), MY + 10 + dy * (1 + e) - e * 50, r, g);
        knall(c, MX - 10, MY + 50, 135, e, 0.1);
      }
      // Flug: Rauchspur, Artist, danach der Ball
      if (e > 0) {
        const kk = clamp(e / (T2 - T1), 0, 1), k = kk < 1 ? kk : 0.7, k0 = a.calm ? 1 : clamp((e - 0.16) / 0.36, 0, 1);
        if (k0 < k) { const n = 12, pt = []; for (let i = 0; i <= n; i++) pt.push(flug(s, mix(k0, k, i / n))); for (const [w, f] of [[40, INK], [30, "#fff"], [13, s.col]]) { c.beginPath(); pt.forEach(([u, v], i) => (i ? c.lineTo(u, v + 14) : c.moveTo(u, v + 14))); strich(c, w, f); } }
        if (kk < 1) { const [u, v] = flug(s, k), [u2, v2] = flug(s, k + 0.03); at(c, u, v, Math.atan2(v2 - v, u2 - u), 1 + k * 0.25, () => flieger(c, s, 56, Math.sin(t * 30))); }
      }
      // Der Ball kommt hinterher und prallt dem Artisten auf den Helm
      const b = t - 0.7, bt = T3 - 0.7;
      if (b > 0) {
        const al = aus(s, 0.18), ty = ZY - 128; let u, v;
        if (b < bt) { const k = b / bt; u = mix(MX, s.X, k); v = mix(MY, ty, k) - Math.sin(k * Math.PI) * 30; } else { u = s.X; v = ty - (a.calm ? 0 : Math.abs(Math.sin((b - bt) * 9)) * 16 * Math.exp(-(b - bt) * 4)); }
        at(c, u, v, 0, al, () => drawBall(c, s.skin, 0, 0, 30, t * (b < bt ? 12 : 1)));
      }
    });
  },
  ton({ osc, noise }) {
    noise(0.4, 0.14, "highpass", 4200, 1, 0.1, 6500); osc("sine", 110, 32, 0.45, 0.9, T1); noise(0.35, 0.7, "lowpass", 1500, 0.8, T1, 180);
    osc("sine", 700, 1500, 0.3, 0.14, T1 + 0.02); noise(0.14, 0.5, "bandpass", 1500, 0.7, T2, 500); osc("triangle", 230, 90, 0.2, 0.5, T2); osc("sine", 420, 760, 0.12, 0.28, T3);
    [523, 659, 784, 1046].forEach((f, i) => osc("square", f, f, 0.2, 0.05, T2 + 0.08 + i * 0.06));
  },
};
