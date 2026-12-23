// Popcorn-Ball 1: Topf mit klapperndem Deckel. POPP: der Ball steckt als Riesenflocke im Topf wie in einer Hose, der Deckel ist sein Hut
import { COL, INK, L, TAU, at, auge, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, rohr, shade, shape, smooth, staub, strich } from "/skizzen/h.js";
import { klein, knall, krone, riese, schatten, wurf } from "./teile.js";
export const react = { popkrone1: krone };
const P = 0.76;
export default {
  dur: 1.6, still: 1.12, hoch: 412, ball: true, react: { opp: ["popkrone1", 0.95] },
  start(s) { s.X = frei(s, [270, 200, 350, 520, 820], 150); },
  back(c, s, a) {
    const t = s.t, X = s.X, col = s.col, k = t - P, pop = k > 0, weg = aus(s, 0.2), da = back(t / 0.24) * weg, W = a.calm ? 0 : 1;
    const druck = pop ? 0 : smooth((t - 0.36) / 0.38), zit = W * Math.sin(t * 62) * druck, g = pop ? eo(k / 0.09) * (1 + 0.1 * Math.sin(clamp(k / 0.3, 0, 1) * TAU) * (1 - k)) : 0;
    einmal(s, "zu", 0.36, () => a.shake(8));
    einmal(s, "popp", P, () => { a.shake(26); staub(s, a, X, 150, 12, "rgba(255,244,210,.8)"); });
    feld(c, s, () => {
      wurf(c, s, a, X, -200, a.calm ? 0.2 : P, 46, -900, 1500, 110);
      schatten(c, X, 130 * da);
      c.translate(X + zit * 4, 0);
      if (da < 0.05) return;
      c.scale(da, da);
      // Flammen unter dem Topf
      for (let i = 0; i < 5; i++) { const x = -64 + i * 32, h = 30 + 8 * Math.sin(t * 19 + i * 2) * W + druck * 12; shape(c, q => { q.moveTo(x - 15, 0); q.quadraticCurveTo(x - 14, -h * 0.5, x, -h); q.quadraticCurveTo(x + 14, -h * 0.5, x + 15, 0); q.closePath(); }, i % 2 ? "#ffb01f" : "#ff6a2a", INK, 4); }
      const sq = pop ? 1 + 0.1 * Math.exp(-k * 9) * Math.cos(k * 40) : 1 + druck * 0.05 * Math.sin(t * 40) * W;
      const rand = -148;   // Topfrand
      knall(c, 0, -215, 190, k);
      // Riesenflocke wächst aus dem Topf; Deckel fliegt mit und landet als Hut
      if (pop) {
        const hick = W * Math.sin(clamp((t - 1.12) / 0.14, 0, 1) * Math.PI) * 0.04;
        at(c, 0, -84, 0, g * (1 - hick), () => { at(c, 0, -112, 0, 0.93, () => blit(c, riese()));
          const gr = smooth((k - 0.02) / 0.1);
          c.globalAlpha *= gr; for (const f of [-1, 1]) auge(c, f * 37 + 3, -124, 27, 0.05 + 0.18 * Math.sin(t * 5) * W);
          for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 20 + 3, -166); c.quadraticCurveTo(f * 40 + 3, -180, f * 60 + 3, -164); strich(c, 7, INK); shape(c, ell(f * 76, -92, 16, 10), "rgba(255,120,110,.5)", null); }
          shape(c, ell(3, -72, 14, 17 + hick * 120), "#7a2036", INK, L); c.globalAlpha = s.deck;
        }, g * (1 + hick * 2.4));
      } else if (t > 0.15 && t < 0.36) drawBall(c, s.skin, 0, mix(-330, -120, clamp((t - 0.15) / 0.17, 0, 1) ** 2), 40, t * 5);
      // Topf: spannt sich vor dem Knall
      const eng = pop ? mix(1, 0.8, eo(k / 0.1)) : 1;   // danach sitzt der Topf wie eine zu enge Hose
      at(c, 0, -20, 0, sq * (1 + druck * 0.1) * eng, () => {
        for (const f of [-1, 1]) rohr(c, q => { q.moveTo(f * 98, -98); q.bezierCurveTo(f * 142, -108, f * 142, -58, f * 98, -64); }, 11, COL.gold);
        blit(c, layer("pc-topf" + col, -122, -142, 122, 12, q => {
          const leib = u => { u.moveTo(-106, -124); u.lineTo(106, -124); u.quadraticCurveTo(110, -20, 88, -4); u.quadraticCurveTo(0, 12, -88, -4); u.quadraticCurveTo(-110, -20, -106, -124); u.closePath(); };
          shape(q, leib, col, null); inside(q, leib, () => { q.fillStyle = shade(col, -0.25); q.beginPath(); q.ellipse(20, 6, 120, 34, 0, 0, TAU); q.fill(); q.fillStyle = "#fff"; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(-95 + i * 38, -58 + (i % 2) * 26, 11, 0, TAU); q.fill(); } q.fillStyle = "rgba(255,255,255,.45)"; q.fillRect(-92, -112, 13, 82); });
          shape(q, leib, null, INK, L + 1); shape(q, box(-114, -136, 228, 20, 9), shade(col, 0.3), INK, L);
        }));
      }, (1 / Math.sqrt(sq) + druck * 0.06) * eng);
      // Deckel
      const klap = druck * (W ? Math.abs(Math.sin(t * 34)) : 0.5);
      let dy = rand - 6 - klap * 26 - druck * 12, dr = zit * 0.14 + druck * 0.06, dx = 0, z = mix(-420, 0, clamp((t - 0.28) / 0.09, 0, 1) ** 2), gd = 1;
      if (pop) { const f = clamp(k / 0.26, 0, 1); dy = mix(rand - 6, -332, eo(k / 0.1)) - Math.sin(f * Math.PI) * 26; dr = mix(0.05, 0.17, f) + Math.sin(f * Math.PI) * 0.7; dx = mix(0, 30, f); z = 0; gd = mix(1, 0.62, f); if (t > 1.12 && t < 1.26) dy -= W * 12 * Math.sin((t - 1.12) / 0.14 * Math.PI); }
      if (druck > 0.1 && !pop) for (let i = 0; i < 4; i++) { const q = W ? (t * 3.2 + i * 0.27) % 1 : 0.5; at(c, (i - 1.5) * 42 + (i - 1.5) * 34 * q, rand - 8 - Math.sin(q * Math.PI) * 74, q * 7, 0.85 * druck, () => blit(c, klein(i))); }
      if (t > 0.27) at(c, dx, dy + z, dr, gd, () => blit(c, layer("pc-deckel" + col, -124, -72, 124, 16, q => {
        shape(q, box(-15, -64, 30, 26, 11), COL.gold, INK, L);
        const d = u => { u.moveTo(-108, 0); u.quadraticCurveTo(-84, -44, 0, -46); u.quadraticCurveTo(84, -44, 108, 0); u.closePath(); }; shape(q, d, shade(col, 0.12), INK, L + 1);
        q.beginPath(); q.moveTo(-74, -18); q.quadraticCurveTo(-50, -34, -14, -36); strich(q, 8, "rgba(255,255,255,.65)"); shape(q, box(-116, -8, 232, 16, 8), shade(col, 0.3), INK, L);
      })));
    });
  },
};
