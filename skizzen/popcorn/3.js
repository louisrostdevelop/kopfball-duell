// Popcorn-Ball 3: Maiskörner sitzen in der heißen Pfanne und poppen der Reihe nach; alle starren den Ball an, er drückt und drückt ... POPP: riesig und selig, die Kleinen obenauf
import { GOAL_W, INK, W as BREIT, L, TAU, at, auge, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, inside, layer, mix, rohr, shape, smooth, staub, strich } from "/skizzen/h.js";
import { flocke, knall, krone, riese, schatten, wurf } from "./teile.js";
export const react = { popkrone3: krone };
const P = 0.8, B = -44;   // Knall, Pfannenboden
const KORN = [{ x: -248, t: 0.26, zx: -112, zy: -262, r: -0.3 }, { x: -172, t: 0.38, zx: 8, zy: -306, r: 0 }, { x: -96, t: 0.5, zx: 122, zy: -252, r: 0.32 }];
export default {
  dur: 1.6, still: 1.15, hoch: 420, ball: true, react: { opp: ["popkrone3", 0.98] },
  // Platz und Richtung der Reihe (m): möglichst wenig hinter den Spielern
  start(s) {
    const ort = s.pos.map(p => ((p - (s.dir > 0 ? GOAL_W : BREIT - GOAL_W)) * s.dir) / s.gr), voll = ([x, m]) => ort.reduce((n, p) => n + clamp(330 - Math.abs(p - (x - m * 90)) , 0, 330) + 1.5 * clamp(170 - Math.abs(p - x), 0, 170), 0);
    [s.X, s.m] = [[860, -1], [740, -1], [600, -1], [340, 1], [480, 1], [480, -1]].reduce((b, v) => (voll(v) < voll(b) ? v : b));
  },
  back(c, s, a) {
    const t = s.t, k = t - P, pop = k > 0, W = a.calm ? 0 : 1, weg = aus(s, 0.2), da = eo(t / 0.22), prs = pop ? 0 : smooth((t - 0.54) / 0.24);
    einmal(s, "popp", P, () => { a.shake(28); staub(s, a, s.X, 170, 12, "rgba(255,244,210,.8)"); });
    feld(c, s, () => {
      const hub = pop ? Math.sin(clamp(k / 0.2, 0, 1) * Math.PI) * 9 : 0;
      wurf(c, s, a, s.X, -180, a.calm ? 0.2 : P, 40, -900, 1500, 100, 17);
      c.translate(s.X, (1 - weg) * 60 - 500 * (1 - da)); c.scale(weg * s.m, weg); if (weg < 0.03) return;
      schatten(c, -60, 260);
      for (let i = 0; i < 9; i++) { const x = -262 + i * 48, h = 27 + 7 * Math.sin(t * 18 + i * 2.1) * W + prs * 8; shape(c, q => { q.moveTo(x - 17, 2); q.quadraticCurveTo(x - 15, -h * 0.5, x, -h); q.quadraticCurveTo(x + 15, -h * 0.5, x + 17, 2); q.closePath(); }, i % 2 ? "#ffb01f" : "#ff6a2a", INK, 4); }
      // Pfanne: hinterer Rand
      shape(c, ell(-64, B - 12 + hub, 276, 20), "#2b3350", INK, L); shape(c, ell(-64, B - 9 + hub, 254, 13), prs > 0.3 || pop ? "#a8443a" : "#59627f", null);
      knall(c, 0, -190, 200, k);
      // Ball: läuft rot an, bläht die Backen
      if (!pop) at(c, W * Math.sin(t * 62) * 5 * prs, B - 4, 0, (1 + prs * 0.75) * (1 + 0.05 * W * Math.sin(t * 44) * prs), () => {
        const hop = W * Math.abs(Math.sin(t * 14)) * 8 * (1 - prs); drawBall(c, s.skin, 0, -40 - hop, 40, 0.3);
        c.globalAlpha *= 0.72 * prs; shape(c, ell(0, -40, 39), "#ff4a3a", null); c.globalAlpha = s.deck;
        if (prs < 0.35) for (const x of [-15, 13]) auge(c, x, -48 - hop, 12, -0.35);
        else { c.beginPath(); for (const f of [-1, 1]) { c.moveTo(f * 25, -60); c.lineTo(f * 8, -51); c.lineTo(f * 25, -44); } strich(c, 11, "#fff"); strich(c, 5, INK); for (const f of [-1, 1]) shape(c, ell(f * 26, -27, 13, 11), "#ff8f7d", INK, 3); }
        if (prs < 0.35) { c.beginPath(); c.arc(-1, -29 - hop, 5, 0, TAU); c.fillStyle = INK; c.fill(); } else { c.beginPath(); c.moveTo(-9, -27); c.quadraticCurveTo(-4, -32, 0, -27); c.quadraticCurveTo(5, -22, 9, -27); strich(c, 4, INK); }
      }, (1 + prs * 0.62));
      if (pop) {
        const g = eo(k / 0.09), w = Math.exp(-k * 8) * Math.sin(k * 34) * 0.12;
        at(c, 0, B, W * Math.sin((t - 1) * 5) * 0.025, g * (1 + w), () => {
          at(c, 0, -122, 0, 0.88, () => blit(c, riese()));
          // seliges Gesicht
          c.beginPath(); for (const f of [-1, 1]) { c.moveTo(f * 42 - 25, -140); c.quadraticCurveTo(f * 42, -176, f * 42 + 25, -140); } strich(c, 10, INK);
          for (const f of [-1, 1]) shape(c, ell(f * 74, -112, 20, 13), "rgba(255,110,100,.55)", null);
          const mund = q => { q.moveTo(-40, -118); q.quadraticCurveTo(0, -108, 40, -118); q.quadraticCurveTo(36, -62, 0, -62); q.quadraticCurveTo(-36, -62, -40, -118); q.closePath(); };
          shape(c, mund, "#7a2036", null); inside(c, mund, () => shape(c, ell(0, -64, 26, 17), "#ff7d8c", null)); shape(c, mund, null, INK, L + 1);
        }, g * (1 - w));
      }
      // Pfanne vorn mit Stiel
      at(c, 0, hub, 0, 1, () => blit(c, layer("pc-pfanne" + s.col, -350, B - 26, 420, 6, q => {
        rohr(q, u => { u.moveTo(196, B); u.lineTo(372, B - 12); }, 15, s.col); shape(q, ell(368, B - 12, 5), INK, null);
        shape(q, u => { u.moveTo(-340, B - 12); u.quadraticCurveTo(-64, B + 22, 212, B - 12); u.quadraticCurveTo(196, B + 28, 160, B + 28); u.lineTo(-288, B + 28); u.quadraticCurveTo(-324, B + 28, -340, B - 12); u.closePath(); }, "#3a4468", INK, L + 1);
        q.beginPath(); q.moveTo(-300, B + 10); q.quadraticCurveTo(-240, B + 18, -150, B + 19); strich(q, 6, "rgba(255,255,255,.35)");
      })));
      // Körner: poppen nacheinander, starren den Ball an, fliegen beim Knall hoch und landen auf ihm
      KORN.forEach((o, i) => {
        const e = t - o.t, auf = e > 0, f = clamp((k - i * 0.02) / 0.24, 0, 1), sp = auf ? Math.sin(clamp(e / 0.16, 0, 1) * Math.PI) * 52 : 0, vor = smooth((e + 0.12) / 0.12);
        const x = pop ? mix(o.x, o.zx, f) : o.x + (auf ? 0 : W * Math.sin(t * 60) * 3 * vor), y = pop ? mix(B - 8, o.zy, eo(f * 1.2)) - Math.sin(f * Math.PI) * (i === 1 ? 14 : 40) : B - 8 - sp;
        const g = auf ? back(e / 0.13) : 1, dreh = pop ? o.r + (1 - f) * -6 : auf ? prs * 0.16 : 0, wipp = f === 1 ? W * Math.abs(Math.sin(t * 11 + i)) * 7 : 0;
        if (auf && e < 0.16) knall(c, x, y - 34, 52, e);
        at(c, x, y - wipp, dreh, Math.max(0.3, g), () => {
          if (auf) { const h = pop ? 1 : 0; rohr(c, q => { for (const u of [-1, 1]) { q.moveTo(u * 24, -28); q.lineTo(u * 45, h ? -58 : -14); } }, 5, "#ffe9b4");
            blit(c, layer("pc-kerl", -48, -84, 48, 8, q => flocke(q, [[-19, -18, 17], [18, -18, 18], [-21, -44, 18], [21, -45, 18], [0, -58, 18], [0, -32, 24]], 4)));
          } else blit(c, layer("pc-korn", -36, -78, 36, 8, q => { const u = v => { v.moveTo(0, -72); v.bezierCurveTo(24, -66, 34, -30, 27, -10); v.quadraticCurveTo(0, 8, -27, -10); v.bezierCurveTo(-34, -30, -24, -66, 0, -72); v.closePath(); }; shape(q, u, "#ffc21a", null); inside(q, u, () => { shape(q, ell(4, -2, 34, 14), "#e88f12", null); shape(q, ell(0, -70, 16, 11), "#fff0b8", null); shape(q, ell(-17, -44, 5, 13, 0.2), "rgba(255,255,255,.7)", null); }); shape(q, u, null, INK, L); }));
          for (const u of [-1, 1]) auge(c, u * 12 + 4, -40, 10.5, pop ? 0 : auf ? 0.4 : 0.15);
          if (auf) shape(c, q => { q.arc(4, -23, pop ? 8 : 6, 0, pop ? Math.PI : TAU); q.closePath(); }, "#7a2036", INK, 3); else { c.beginPath(); c.moveTo(-2, -22); c.lineTo(10, -22); strich(c, 4, INK); }
        });
      });
    });
  },
};
