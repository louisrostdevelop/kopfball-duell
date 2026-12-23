// Popcorn-Ball 2: Jahrmarkt-Maschine mit Gesicht. Sie futtert den Ball, bekommt pralle Glasbacken und prustet eine Lawine übers Feld; der Ball landet als Riesenflocke auf dem Gegner
import { COL, GOAL_W, INK, L, TAU, W as BREIT, at, auge, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, G, inside, layer, mix, rng, rohr, shape, smooth, staub, strich } from "/skizzen/h.js";
import { klein, riese, schatten } from "./teile.js";
const P = 0.72, AN = 1.0, X = 165;
const lauf = s => eo((s.t - P - 0.02) / 0.42);
export const react = { pophut2: (p, r, k, e) => ({
  mood: k < 0.35 ? "sad" : "happy", rot: Math.sin(k * 22) * 0.1 * Math.max(0, 1 - k * 2.5),
  front: ctx => { const q = Math.min(1, k * 7), sq = 1 + 0.25 * Math.sin(q * Math.PI); ctx.save(); ctx.globalAlpha = Math.min(1, e * 4); at(ctx, p.x, p.y - r * 0.62, 0.06 * p.dir, r / 82 * sq, () => blit(ctx, riese(), 0, -128), r / 82 / sq); ctx.restore(); },
}) };
/** Haufen aus Flocken, einmal gezeichnet; hoch = Höhe hinten, läuft nach rechts aus */
const haufen = (name, hoch, n, saat) => layer(name, -40, -hoch - 40, 940, 40, q => {
  const h = x => hoch * (0.74 + 0.16 * Math.sin(x * 0.017 + saat) + 0.1 * Math.sin(x * 0.041)) * Math.sqrt(clamp((900 - x) / 260, 0, 1) * clamp((x + 40) / 110, 0, 1)), r = rng(saat), l = [];
  shape(q, u => { u.moveTo(-40, 14); for (let x = -40; x <= 900; x += 20) u.lineTo(x, -h(x) + 6); u.lineTo(900, 14); u.closePath(); }, "#f6cf80", INK, 9);
  for (let i = 0; i < n; i++) { const x = r(-30, 900); l.push([x, -h(x) * Math.sqrt(r(0, 1)), i]); }
  for (let x = -20; x < 900; x += 27) l.push([x, -h(x) + 2, x]);
  if (hoch < 60) for (let x = -20; x < 890; x += 31) l.push([x, 9 + (x % 4) * 2, x]);
  l.sort((u, v) => u[1] - v[1]).forEach(([x, y, i], j) => at(q, x, y, j * 1.7, r(0.8, 1.15), () => blit(q, klein(Math.abs(i | 0)))));
  if (hoch > 60) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(206,120,40,.26)'; q.fillRect(-40, -hoch - 40, 980, hoch + 60); }
}, 0.9);
export default {
  dur: 1.6, still: 1.15, hoch: 372, ball: true, react: { opp: ["pophut2", AN - 0.05] },
  start(s) { const x = ((s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : BREIT - GOAL_W)) * s.dir) / s.gr; s.gx = x; },

  back(c, s, a) {
    const t = s.t, W = a.calm ? 0 : 1, weg = aus(s, 0.2), da = back(t / 0.26), voll = smooth((t - 0.34) / 0.34), leer = smooth((t - P) / 0.5), k = t - P, pop = k > 0;
    const prall = voll * (1 - smooth((t - 1.0) / 0.2)), zit = pop ? 0 : W * Math.sin(t * 60) * voll, sp = smooth(k / 0.05) * (1 - smooth((t - 1.18) / 0.1));
    einmal(s, "prust", P, () => { a.shake(24); staub(s, a, 420, 260, 14, "rgba(255,244,210,.7)"); });
    feld(c, s, () => {
      // Lawine hinter den Spielern
      const l = lauf(s);
      if (l > 0) inside(c, q => q.rect(X + 40, -400, 1700, 460), () => { c.scale(1, weg); blit(c, haufen("pc-berg", 128, 170, 5), mix(-700, 235, l)); });
      const ho = W * Math.abs(Math.sin(t * 21)) * 16 * (pop ? 0 : voll), neig = pop ? 0.13 * sp - 0.02 : -0.13 * smooth((t - 0.5) / 0.2);
      schatten(c, X, 125 * da * weg);
      at(c, X + zit * 3 + mix(-420, 0, da), -ho, neig, weg * (1 + prall * 0.02), () => {
        // Wagen
        blit(c, layer("pc-wagen", -135, -130, 135, 8, q => {
          rohr(q, u => { u.moveTo(-88, -84); u.lineTo(-128, -118); }, 10, COL.gold);
          shape(q, box(-98, -116, 196, 74, 10), "#e63b3b", INK, L + 1); shape(q, box(-86, -104, 172, 14, 6), "#ff7a6b", null); shape(q, ell(0, -74, 18, 13), COL.gold, INK, 4);
          for (const x of [-60, 60]) { shape(q, ell(x, -32, 32), COL.gold, INK, L + 1); shape(q, ell(x, -32, 21), "#8c2130", INK, 4); q.beginPath(); for (let i = 0; i < 3; i++) { const w = i * Math.PI / 3; q.moveTo(x + Math.cos(w) * 20, -32 + Math.sin(w) * 20); q.lineTo(x - Math.cos(w) * 20, -32 - Math.sin(w) * 20); } strich(q, 5, COL.gold); shape(q, ell(x, -32, 7), COL.gold, INK, 3); }
        }));
        // Glasbacken: beulen aus, je voller der Kasten
        const b = 88 + prall * 46, glas = q => { q.moveTo(-84, -116); q.bezierCurveTo(-b - 22 * prall, -140, -b - 22 * prall, -220, -84, -242); q.lineTo(84, -242); q.bezierCurveTo(b + 22 * prall, -220, b + 22 * prall, -140, 84, -116); q.closePath(); };
        shape(c, glas, "#bdeaff", null);
        inside(c, glas, () => {
          const st = (voll * 0.98 - leer * 0.62) * 128;
          if (t > 0.3) blit(c, layer("pc-fuell", -140, -10, 140, 150, q => { const r = rng(3); q.fillStyle = "#f6cf80"; q.fillRect(-140, 10, 280, 140); for (let y = 6; y < 140; y += 25) for (let x = -135; x < 140; x += 32) at(q, x + r(-7, 7), y + r(-5, 5), r(0, 6), 1, () => blit(q, klein(r(0, 9) | 0))); }), 0, -114 - st);
          if (!pop && t > 0.4) for (let i = 0; i < 6; i++) { const q = W ? (t * 3.4 + i * 0.19) % 1 : 0.5; at(c, -70 + i * 28, -116 - st - Math.sin(q * Math.PI) * 60, q * 6, 0.9, () => blit(c, klein(i))); }
          if (t > 0.3 && t < 0.52) drawBall(c, s.skin, 0, mix(-250, -150, smooth((t - 0.3) / 0.12)), 34, t * 6);
        });
        shape(c, glas, null, INK, L + 1); c.beginPath(); c.moveTo(-70 - prall * 26, -218); c.quadraticCurveTo(-84 - prall * 40, -180, -72 - prall * 28, -144); strich(c, 9, "rgba(255,255,255,.85)");
        // Mund: zugepresst, dann weit offen nach rechts
        if (!pop) shape(c, q => { q.moveTo(26, -166); q.quadraticCurveTo(52, -180 - 6 * voll, 78, -166); q.quadraticCurveTo(52, -152 + 6 * voll, 26, -166); }, "#ff8f7d", INK, L);
        else shape(c, ell(62, -172, mix(20, 34, sp), mix(9, 42, sp), 0.1), "#7a2036", "#ff8f7d", 11);
        if (pop) { c.beginPath(); c.ellipse(62, -172, mix(26, 40, sp), mix(15, 48, sp), 0.1, 0, TAU); strich(c, 4, INK); }
        // Dach mit Streifen, darin die Augen
        blit(c, layer("pc-dach", -125, -330, 125, -224, q => {
          const d = u => { u.moveTo(-92, -318); u.lineTo(92, -318); u.lineTo(114, -250); u.lineTo(-114, -250); u.closePath(); };
          shape(q, d, "#fff", null); inside(q, d, () => { q.fillStyle = "#e63b3b"; for (let i = -2; i < 3; i++) { q.beginPath(); q.moveTo(i * 42 - 9, -320); q.lineTo(i * 42 + 9, -320); q.lineTo(i * 51 + 12, -248); q.lineTo(i * 51 - 12, -248); q.fill(); } }); shape(q, d, null, INK, L + 1);
          for (let i = 0; i < 7; i++) shape(q, u => { const x = -98 + i * 32.6; u.moveTo(x - 16, -252); u.arc(x, -252, 16.3, Math.PI, 0, true); u.closePath(); }, i % 2 ? "#fff" : "#e63b3b", INK, 4);
        }));
        const zu = pop && t < 1.16, gr = 26 + voll * 6 * (pop ? 0 : 1);
        for (const x of [-20, 42]) if (zu) { shape(c, ell(x, -284, 25), "#fff", INK, 4); c.beginPath(); c.moveTo(x - 13, -296 + (x > 0 ? 0 : 0)); c.lineTo(x + 9, -284); c.lineTo(x - 13, -272); if (x > 0) { c.beginPath(); c.moveTo(x + 13, -296); c.lineTo(x - 9, -284); c.lineTo(x + 13, -272); } strich(c, 7, INK); } else auge(c, x, -284, gr, t < 0.34 ? -0.05 : 0.3);
        // Trichter, der den Ball schluckt
        if (t < 0.42) { const y = mix(-420, -330, clamp((t - 0.12) / 0.16, 0, 1) ** 2); if (t > 0.1 && t < 0.29) drawBall(c, s.skin, 0, y - 6, 34, t * 5); }
      });
      if (pop) {
      // Strahl aus dem Mund: Flocken auf Wurfbahnen, dicht hintereinander
      const r = rng(21), n = a.n(54);
      for (let i = 0; i < n; i++) { const t0 = i / n * 0.44, vx = r(500, 1000), vy = r(-300, -40), e = W ? k - t0 : r(0.02, 0.42), g = r(0.85, 1.45); if (e <= 0 || e > 0.7) continue; const y = -178 + vy * e + 1500 * e * e; if (y > -105) continue; at(c, X + 78 + vx * e, y, e * 9 + i, g * weg, () => blit(c, klein(i))); }
      }
    });
  },
  front(c, s, a) {
    const t = s.t, k = t - P, W = a.calm ? 0 : 1, weg = aus(s, 0.2); if (k <= 0) return;
    feld(c, s, () => {
      // niedriger Haufen vor den Füßen
      const l = lauf(s); inside(c, q => q.rect(X + 70, -200, 1700, 260), () => { c.translate(0, 24); c.scale(1, weg); blit(c, haufen("pc-saum", 14, 20, 12), mix(-760, 215, l)); });
      // der Ball: als Riesenflocke zum Gegner
      const f = k / (AN - P); if (W && f < 1) { const g = mix(0.25, 50 / 82 / s.gr, eo(f * 1.5)); at(c, mix(X + 90, s.gx, f), mix(-180, -190, f) - Math.sin(f * Math.PI) * 70, (1 - f) * -6, g, () => blit(c, riese())); }
    });
  },
};
