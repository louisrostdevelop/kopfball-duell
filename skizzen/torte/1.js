// Tortenkatapult 1 „Volltreffer“: ein Kochlöffel-Katapult schleudert die Hochzeitstorte im Bogen auf den Gegner. PLATSCH: er taucht aus der Sahne auf,
// stutzt, leckt sich den Sahnebart, und zuletzt plumpst ihm die Kirsche auf den Kopf
import { INK, L, TAU, at, aus, back, blit, box, clamp, einmal, ell, eo, feld, layer, mix, rohr, shape, smooth, staub, strich } from "/skizzen/h.js";
import { boden, feldX, gesicht, haube, platz, sahne, spritzer, torte, versteckt } from "./teile.js";
export const react = { toweg: versteckt };
const PL = 0.64, AB = 0.4, K = 175, HOLZ = "#d08a48", HOLZ2 = "#9a5a2a";
const ARM = t => (t < AB ? Math.PI + 0.32 - 0.34 * smooth((t - 0.16) / 0.2) : mix(Math.PI - 0.02, Math.PI * 1.5 + 0.42, back((t - AB) / 0.15)) + Math.sin((t - AB) * 40) * 0.12 * Math.exp(-(t - AB) * 6));
export default {
  dur: 1.6, still: 1.2, hoch: 345, react: { opp: ["toweg", PL] },
  start(s) { s.o = feldX(s, 1 - s.i); s.X = platz(s, 200, 440, 850); },
  back(c, s, a) {
    const t = s.t, k = back(t / 0.22) * aus(s, 0.2), w = ARM(t); if (k < 0.02) return;
    einmal(s, "ab", AB, () => { a.shake(8); staub(s, a, K, 110, 10); });
    feld(c, s, () => at(c, K, 0, 0, k, () => {
      c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 3, 130, 11, 0, 0, TAU); c.fill();
      rohr(c, q => { q.moveTo(-4, -96); q.lineTo(74, -26); }, 15, HOLZ2);
      at(c, 0, -96, w, 1, () => blit(c, layer("to-loeffel", -70, -60, 220, 60, q => { rohr(q, u => { u.moveTo(-46, 0); u.lineTo(120, 0); }, 17, HOLZ); shape(q, ell(158, 0, 50, 27), HOLZ, INK, L + 1); shape(q, ell(160, 5, 36, 16), HOLZ2, null); shape(q, box(-64, -20, 34, 40, 8), s.col, INK, L); })));
      rohr(c, q => { q.moveTo(-74, -26); q.lineTo(0, -96); }, 15, HOLZ); shape(c, box(-100, -44, 200, 24, 8), s.col, INK, L); shape(c, ell(0, -96, 13), "#ffe14d", INK, L);
      for (const x of [-66, 66]) { shape(c, ell(x, -24, 25), HOLZ, INK, L); c.beginPath(); c.moveTo(x - 17, -24); c.lineTo(x + 17, -24); c.moveTo(x, -41); c.lineTo(x, -7); strich(c, 5, HOLZ2); shape(c, ell(x, -24, 7), "#ffe14d", INK, 4); }
    }));
  },
  front(c, s, a) {
    const t = s.t, k = t - PL, w = ARM(t), auf = back(t / 0.22);
    einmal(s, "platsch", PL, () => a.shake(26));
    feld(c, s, () => {
      if (k < 0) {   // Torte: erst im Löffel, dann im Bogen; wird im Flug riesig
        const lx = K + Math.cos(w) * 158, ly = -96 + Math.sin(w) * 158, q = clamp((t - AB - 0.05) / (PL - AB - 0.05), 0, 1), sq = t < AB ? 0.1 * smooth((t - 0.2) / 0.16) : 0;
        const x0 = K + Math.cos(ARM(AB + 0.05)) * 158, y0 = -96 + Math.sin(ARM(AB + 0.05)) * 158;
        const x = q > 0 ? mix(x0, s.X, q) : lx, y = q > 0 ? mix(Math.max(y0, -205), -140, q * q) : ly - 8, gr = mix(0.6, 1, q * q) * auf, rot = q > 0 ? mix(w - Math.PI, TAU, q) : w - Math.PI;
        if (q > 0 && !a.calm) { c.save(); c.globalAlpha *= 0.55; c.beginPath(); for (const v of [-60, 0, 60]) { c.moveTo(x - 110, y + v + 30); c.quadraticCurveTo(x - 190, y + v + 40, x - 250 + Math.abs(v), y + v + 80); } strich(c, 8, "#fff"); c.restore(); }
        at(c, x, y, rot, gr * (1 + sq), () => { c.translate(0, q > 0 ? 125 : 0); torte(c); }, gr * (1 - sq)); return;
      }
      const al = aus(s, 0.2), X = mix(s.o, s.X, al), P = back(k / 0.14), wab = a.calm ? 0 : Math.sin(k * 34) * 0.09 * Math.exp(-k * 7);
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(X, 4, 190 * al, 13, 0, 0, TAU); c.fill();
      // Gesicht steigt aus der Sahne: erst stutzen, dann schlecken
      const hoch = back((k - 0.07) / 0.2), froh = t > 0.93, leck = t > 0.97 && t < 1.42 ? Math.sin((t - 0.97) * 10.5 - 1.3) : t >= 1.42 ? 1 : null, kf = clamp((t - 1.0) / 0.12, 0, 1), tup = t > 1.12 ? 0.1 * Math.exp(-(t - 1.12) * 12) * Math.cos((t - 1.12) * 30) : 0;
      const g = mix(0.56 / s.ende, 0.92, al); c.save(); c.beginPath(); c.rect(X - 400, -700, 800, 702); c.clip();
      at(c, X, mix(20, -176, hoch) * mix(0.35, 1, al), a.calm ? 0.04 : Math.sin(t * 9) * 0.05, g * (1 + tup), () => {
        gesicht(c, s, { mood: froh ? "happy" : undefined, look: 1.4, leck: froh ? leck : null, kau: froh ? null : 0 });
        at(c, 0, -88, 0, 1, () => haube(c, t, { h: 1, kir: kf > 0 ? 1 : 0, quer: -330 * (1 - kf), fall: kf < 1 ? 62 * Math.sin(kf * Math.PI) - 60 * (1 - kf) : 0, licht: back((t - 1.12) / 0.16), calm: a.calm }));
      }, g * (1 - tup)); c.restore();
      at(c, X, 0, 0, al * (1 + wab), () => {
        at(c, 0, 0, 0, 1.08 * Math.min(P, 1.15), () => boden(c), 0.8);
        at(c, 0, -76, 0, P, () => blit(c, layer("to-kragen", -230, -90, 230, 70, q => sahne(q, [[-168, 8, 27], [-128, -8, 36], [-82, 2, 38], [-36, 12, 36], [12, 14, 36], [58, 8, 37], [104, -2, 38], [146, 4, 30], [178, 16, 20], [-150, 34, 18], [-62, 36, 17], [86, 34, 20], [30, 42, 13]], 6))));
        for (const [x, r] of [[-120, -0.3], [118, 0.35]]) at(c, x, -104, r, Math.min(1, P), () => { shape(c, q => { q.moveTo(-26, 8); q.lineTo(26, 8); q.lineTo(20, -26); q.lineTo(-18, -30); q.closePath(); }, "#ffcf6b", INK, L); c.beginPath(); c.moveTo(-22, -8); c.lineTo(23, -7); strich(c, 7, "#ff86bd"); });
      }, al * (1 - wab));
      if (!a.calm) { spritzer(c, X, -110, k, a.n(16), al); const b = 1 - k / 0.13; if (b > 0) at(c, X, -130, 0, 0.7 + 0.5 * eo(1 - b), () => { c.globalAlpha *= Math.min(1, b * 2.5); sahne(c, Array.from({ length: 13 }, (_, i) => { const u = i / 13 * TAU; return [Math.cos(u) * 125, Math.sin(u) * 92, 38 + i % 3 * 12]; }).concat([[0, 0, 120]]), 6); }); }
    });
  },
};
