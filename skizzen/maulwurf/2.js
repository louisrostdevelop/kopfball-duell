// Selbst ins Netz gegangen: Er klaut Fahne, Pfeife, dann das ganze Tor. Nur passt das nicht durchs Loch: Der Dieb sitzt im eigenen Netz
import { COL, INK, TAU, L, at, aus, back, blit, box, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, shape, smooth, staub, strich, welt, rohr } from "/skizzen/h.js";
import { arm, huegel, kopf, krumen, pfote, rumpf } from "/skizzen/maulwurf/figur.js";
const B = 176, H = 182, fest = (t, a, b) => back((t - a) / 0.13) * (1 - smooth((t - b) / 0.08));
const netz = (c, beule) => { c.beginPath(); for (let x = -B + 32; x < B; x += 32) { c.moveTo(x, -H); c.quadraticCurveTo(x + (x - 40) * beule * 0.2, -H / 2, x, 0); } for (let y = -H + 30; y < 0; y += 30) { c.moveTo(-B, y); c.quadraticCurveTo(40, y + (y + 110) * beule * 0.35, B, y); } strich(c, 4.5, "#fff"); };
const rahmen = c => rohr(c, q => { q.moveTo(-B, 0); q.lineTo(-B, -H); q.lineTo(B, -H); q.lineTo(B, 0); }, 15, "#fff");
export const react = { staun: (p, r, k, e) => ({ mood: k > 0.55 ? "happy" : "sad", rot: Math.sin(k * 14) * 0.08 * e }) };
export default {
  dur: 1.6, still: 1.24, hoch: 394, ball: true, react: { opp: ["staun", 0.5] },
  start(s) { s.X = frei(s, [820, 200, 760, 440, 640], 185); s.N = [170, 400, 640, 880].filter(x => Math.abs(x - s.X) > 260).slice(0, 2); if (s.X < 400) s.N.reverse(); },
  back(c, s, a) {
    const t = s.t, weg = aus(s, 0.12);
    feld(c, s, () => {
      // Vorspiel: aus jedem Hügel ein anderes Diebesgut
      s.N.forEach((x, i) => {
        const t0 = 0.08 + i * 0.22, k = fest(t, t0, t0 + 0.24); huegel(c, x, back((t - t0 + 0.05) / 0.12) * weg * (t < 1.55), 0.72);
        if (k > 0.03) inside(c, q => q.rect(x - 200, -400, 400, 372), () => at(c, x, 90 - 160 * k, 0, 0.78, () => {
          at(c, 78, -40, 0.25, 1, () => { if (i) { shape(c, box(-34, -70, 68, 92, 8), COL.gold, INK, L); } else { rohr(c, q => { q.moveTo(0, 40); q.lineTo(0, -140); }, 8, "#fff"); shape(c, poly([[4, -140], [74, -116], [4, -90]]), s.col, INK, L); } pfote(c, 0, 26, 0, 0.9); });
          kopf(c, "froh", "helm");
        }));
      });
    });
  },
  front(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s, 0.12), hoch = back((t - 0.56) / 0.17), tauch = smooth((t - 0.9) / 0.09), wieder = back((t - 1.03) / 0.13);
    s.N.forEach((x, i) => einmal(s, "n" + i, 0.08 + i * 0.22, () => krumen(s, a, welt(s, x, -40), 8)));
    einmal(s, "gross", 0.56, () => { a.shake(16); krumen(s, a, welt(s, X, -50), 18, 1.2); }); einmal(s, "klonk", 0.97, () => { a.shake(20); staub(s, a, X, 180, 12); });
    feld(c, s, () => {
      const hk = back((t - 0.5) / 0.14) * weg; if (hk < 0.08) return;
      // Hinterwand des Lochs, Figur und Tor, dann der Hügel davor
      const ty = mix(mix(120, -158, Math.min(1.04, hoch)), -58, tauch) + (t > 0.98 ? -Math.sin(Math.min(1, (t - 0.98) / 0.12) * Math.PI) * 26 : 0), rk = t < 0.9 ? Math.sin(t * 22) * 0.035 * hoch : Math.sin((t - 0.98) * 40) * 0.07 * Math.max(0, 1 - (t - 0.98) * 5) * (t > 0.98), raus = smooth((t - 1.46) / 0.12);
      const mole = (y, blick, mund) => at(c, X, y, 0, 1, () => {
        rumpf(c); at(c, -4, -196, 0, 1.12, () => kopf(c, blick, "helm", mund));
      });
      const kl = mix(1, 0.1, raus), tor = fn => at(c, X, ty + raus * 30, rk, kl, fn);
      huegel(c, X, hk, 1.25);
      inside(c, q => q.rect(X - 500, -600, 1000, 566), () => {
        const my = mix(230, 74, hoch) + tauch * 170 - wieder * 156 + raus * 190 + (t > 1.16 ? Math.sin(t * 40) * 1.5 : 0);
        if (t < 0.99) {
          tor(() => { c.fillStyle = "rgba(20,30,80,.35)"; c.fillRect(-B, -H, 2 * B, H); netz(c, 0); });
          for (const f of [-1, 1]) arm(c, X + f * 44, my - 128, X + f * 118, ty + 8, f * 34, 20);
          mole(my + 10, "froh", "grins"); tor(() => rahmen(c)); for (const f of [-1, 1]) pfote(c, X + f * 126, ty + 12, f * 0.2, 1);
        } else {
          tor(() => { c.fillStyle = "rgba(20,30,80,.45)"; c.fillRect(-B, -H, 2 * B, H); }); mole(my - 8, "gross", "o"); tor(() => { c.globalAlpha *= 0.8; netz(c, wieder); c.globalAlpha = s.deck; rahmen(c); });
          // Pfoten krallen sich ins Netz, die Nase drückt es heraus
          if (wieder > 0.3 && raus < 0.3) { for (const f of [-1, 1]) pfote(c, X + f * 146 * kl, -96, f * 0.12, 0.92 * wieder); shape(c, ell(X + 119, my - 199, 24, 22), "#ff6f8c", INK, L); c.beginPath(); c.moveTo(X + 120, my - 220); c.lineTo(X + 120, my - 178); c.moveTo(X + 97, my - 199); c.lineTo(X + 142, my - 199); strich(c, 4.5, "#fff"); }
        }
      });
      // Der Ball fällt hinterher und hüpft auf der Latte
      const e = t - 0.95; if (t > 0.7 && raus < 0.5) { const y = e < 0 ? ty - H - 36 : e < 0.14 ? mix(-340, -276, (e / 0.14) ** 2) : -276 - Math.abs(Math.sin((e - 0.14) * 15)) * 26 * Math.max(0, 1 - (e - 0.14) * 3); if (e > 0) drawBall(c, s.skin, X - 60 + e * 80, y, 28, e * 9); }
      inside(c, q => { q.moveTo(X - 200, 40); q.lineTo(X - 200, -62); q.lineTo(X - 92, -60); q.quadraticCurveTo(X, -26, X + 92, -60); q.lineTo(X + 200, -62); q.lineTo(X + 200, 40); q.closePath(); }, () => huegel(c, X, hk, 1.25));
    });
  },
};
