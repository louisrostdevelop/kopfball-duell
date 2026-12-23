// Ruhe da oben: Vom Jubel geweckt zieht er sich den Rasen als Bettdecke über, der Ball ist das Kopfkissen
import { COL, INK, TAU, L, at, aus, back, blit, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, shape, smooth, staub, strich, welt, rohr, clamp } from "/skizzen/h.js";
import { GRAS, GRASD, ERDE, ERDED, arm, erde, huegel, kopf, krumen, pfote, rumpf, fuss, wurm } from "/skizzen/maulwurf/figur.js";
export const react = { leise: (p, r, k, e) => ({ mood: "sad", rot: -p.dir * 0.1 * e }) };
export default {
  dur: 1.6, still: 1.15, hoch: 300, ball: true, react: { opp: ["leise", 0.8] },
  start(s) { s.X = frei(s, [840, 300, 760, 660, 520], 280); },
  back(c, s) { const k = smooth((s.t - 0.4) / 0.26); if (k > 0) feld(c, s, () => { c.globalAlpha *= aus(s, 0.16); erde(c, s.X + mix(330, -250, k), s.X + 330); }); },
  front(c, s, a) {
    const t = s.t, X = s.X, auf = back((t - 0.05) / 0.2), zug = smooth((t - 0.4) / 0.26), lieg = smooth((t - 0.54) / 0.17), weg = aus(s, 0.16), atem = a.calm ? 0.6 : Math.sin((t - 0.72) * 9) * lieg, plumps = t > 0.7 ? Math.sin(Math.min(1, (t - 0.7) / 0.14) * Math.PI) : 0;
    einmal(s, "raus", 0.06, () => krumen(s, a, welt(s, X, -40), 14)); einmal(s, "plumps", 0.7, () => { a.shake(12); staub(s, a, X, 260, 14); });
    feld(c, s, () => {
      c.translate(X, 24); c.scale(weg, weg);
      if (lieg < 1) {   // aufgewacht, sauer, greift nach der Rasenkante
        huegel(c, -130, auf * (1 - lieg), 1.2);
        inside(c, q => q.rect(-400, -500, 900, 454), () => at(c, -130 - lieg * 10, mix(170, 40, auf) + lieg * 90, -0.35 * lieg + Math.sin(t * 30) * 0.03, 1, () => { rumpf(c, true); at(c, 0, -196, 0, 1.15, () => kopf(c, "sauer", "muetze", "schief")); }));
      }
      if (lieg > 0.15) { drawBall(c, s.skin, -196, -52, 60, 0.5); }
      // Füße gucken hinten raus
      if (lieg > 0.4) for (const f of [0, 1]) at(c, 236 + f * 34, -26 + f * 8, -1.35 + f * 0.2 + (a.calm ? 0 : Math.sin(t * 14 + f * 2) * 0.12), 1.35, () => fuss(c, 0, 0));
      if (lieg > 0.15) at(c, mix(-60, -146, lieg), mix(-160, -108, lieg) + atem * 3 + plumps * 10, -0.5, 1.3, () => kopf(c, "zu", "muetze", "froh"));
      // Rasendecke: fliegt als Welle von rechts herüber und legt sich
      if (zug > 0.02) {
        const li = mix(300, -52, zug), hu = mix(20, 122, zug) + Math.sin(zug * Math.PI) * 130, y = -hu - atem * 7 + plumps * 26;
        const d = q => { q.moveTo(li - 26, 6); q.bezierCurveTo(li - 40, y * 0.5, li - 16, y * 0.92, li + 46, y); q.bezierCurveTo(mix(300, 120, zug), y * 1.08, 190, y * 0.62, 280, -36); q.quadraticCurveTo(318, -8, 300, 14); q.quadraticCurveTo(120, 34, li - 26, 6); q.closePath(); };
        c.beginPath(); d(c); strich(c, 26, INK); strich(c, 15, ERDE);
        shape(c, d, GRAS, null); inside(c, d, () => {
          c.fillStyle = GRASD; c.beginPath(); for (let x = -120; x < 330; x += 104) { c.moveTo(x, 40); c.quadraticCurveTo(x + 6, y * 0.6, x + 60, y * 1.3); c.lineTo(x + 108, y * 1.3); c.quadraticCurveTo(x + 54, y * 0.6, x + 52, 40); } c.fill();
          c.beginPath(); c.moveTo(li + 96, y * 1.3); c.quadraticCurveTo(li + 60, y * 0.5, li + 92, 40); strich(c, 17, "#fff");
        });
        for (const [u, v, g] of [[0.32, 0.45, 0], [0.62, 0.55, 1], [0.8, 0.2, 0], [0.2, 0.16, 1], [0.5, 0.16, 0]]) at(c, mix(li, 290, u), y * v, 0, 1, () => { if (g) blit(c, layer("mw3-blume", -18, -18, 18, 18, q => { for (let i = 0; i < 6; i++) shape(q, ell(Math.cos(i) * 9, Math.sin(i * TAU / 6) * 9, 6), "#fff", INK, 2.5); for (let i = 0; i < 6; i++) shape(q, ell(Math.cos(i * TAU / 6) * 9, Math.sin(i * TAU / 6) * 9, 6), "#fff", null); shape(q, ell(0, 0, 6), COL.gold, INK, 2.5); })); else { c.beginPath(); c.moveTo(-10, 0); c.lineTo(-13, -13); c.moveTo(0, 0); c.lineTo(1, -17); c.moveTo(10, 0); c.lineTo(15, -12); strich(c, 5, "#a5f7a0"); } });
        // umgeschlagene Kante mit Erdseite, Pfoten halten sie fest
        if (lieg > 0.5) { rohr(c, q => { q.moveTo(li - 20, 4); q.bezierCurveTo(li - 34, y * 0.5, li - 8, y * 0.9, li + 46, y); }, 24, "#b0764a"); pfote(c, li - 22, y * 0.36, 1.2, 1); pfote(c, li + 62, y * 0.97, 0.7, 0.95); }
        else pfote(c, li + 4, y * 0.8, 1.2, 1.1);
        // Eckfahne steckt noch drin
        at(c, 200, y * 0.56, 0.22 + (a.calm ? 0 : atem * 0.04 + plumps * 0.3), Math.min(1, zug * 1.4), () => { rohr(c, q => { q.moveTo(0, 8); q.lineTo(0, -104); }, 7, "#fff"); shape(c, poly([[4, -104], [64, -84], [4, -62]]), s.col, INK, L); });
      }
      // Wurm schläft mit
      const y0 = -122 - atem * 7;
      const w = back((t - 0.78) / 0.18); if (w > 0.05) { at(c, 104, y0 * 0.86, 0, w, () => { rohr(c, q => { q.moveTo(-20, 0); q.bezierCurveTo(-40, -50, 20, -40, 8, -72); }, 22, "#ff8f7a"); c.beginPath(); for (const x of [0, 17]) { c.moveTo(x - 5, -74); c.quadraticCurveTo(x, -67, x + 5, -74); } strich(c, 4, INK); shape(c, q => { q.moveTo(-10, -82); q.quadraticCurveTo(-14, -124, -44, -104); q.quadraticCurveTo(-10, -118, 26, -82); q.closePath(); }, "#5fd0ff", INK, 4); shape(c, ell(-44, -102, 8), "#fff", INK, 3.5); }); }
      // Schlafblase
      const b = smooth((t - 0.8) / 0.5), pl = t > 1.38; if (b > 0.03 && !pl) at(c, -14, -186 + atem * 3, 0, 1, () => { const r = 10 + 34 * b * (1 + atem * 0.12); shape(c, ell(r * 0.6, -r * 0.7, r), "rgba(190,240,255,.8)", INK, 4); shape(c, ell(r * 0.3, -r * 1.05, r * 0.24, r * 0.15, -0.6), "#fff", null); });
    });
  },
};
