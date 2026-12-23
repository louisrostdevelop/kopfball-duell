// Kanone C „Ein ganzer Zirkus im Rohr“: Kanone steht senkrecht, der Artist reißt beim Abschuss ein Zirkuszelt mit hoch und landet auf dessen Spitze auf dem Ball
import { COL, ENDE, INK, L, TAU, at, aus, back, blit, clamp, drawBall, einmal, ell, eo, feld, frei, glow, layer, mix, poly, rng, rohr, shade, shape, smooth, staub, star, strich } from "../kit.js";
import { CREME, ROT, hand, helmkopf, knall, konfetti, lunte, mund, rad, rohrvorn, wolke } from "./teile.js";
const T1 = 0.46, T2 = 0.92, B = 330, N = 12;

export default {
  dur: ENDE, still: 1.08, hoch: 415, ball: true, react: { opp: ["kanClown", 0.94] },
  // Der Gegner gehört jetzt zum Programm: rote Nase und Hütchen
  reaktionen: { kanClown: (p, r, k, e) => ({ mood: "", rot: Math.sin(k * 8) * 0.08 * e, front: c => {
    const g = back(k / 0.2) * e; if (g < 0.03) return;
    c.save(); c.lineJoin = "round"; c.translate(p.x + p.dir * r * 0.14, p.y + r * 0.2); c.scale(g, g); shape(c, ell(0, 0, r * 0.24), ROT, INK, 4); shape(c, ell(-r * 0.08, -r * 0.09, r * 0.07), "#fff", null); c.restore();
    c.save(); c.lineJoin = "round"; c.translate(p.x, p.y - r * 0.86); c.rotate(p.dir * 0.2); c.scale(g, g); shape(c, poly([[-r * 0.42, 0], [0, -r * 0.95], [r * 0.42, 0]]), COL.gold, INK, 4); shape(c, ell(0, -r * 0.95, r * 0.17), "#fff", INK, 4); for (const [u, v] of [[-0.12, -0.24], [0.14, -0.4]]) shape(c, ell(u * r, v * r, r * 0.09), ROT, null); c.restore();
  } }) },
  start(s, a) { s.X = frei(s, [470, 400, 540, 340], 60); a.shake(12); staub(s, a, s.X, 160, 14); },
  back(c, s, a) {
    const t = s.t, e = t - T1, weg = smooth((t - 1.4) / 0.2), da = back(t / 0.25), druck = smooth((t - 0.33) / 0.12) * (e < 0 ? 1 : 0);
    einmal(s, "bumm", T1, () => { a.shake(28); staub(s, a, s.X, 200, 14); }); einmal(s, "steht", T2, () => { a.shake(12); staub(s, a, s.X, B, 16); });
    // Zeltspitze: schießt hoch, sackt auf ihre Höhe; Tuch geht erst als Fahne mit, dann springt es auf
    const auf = e > 0 ? back((e - 0.14) / 0.3) : 0, hoch = e > 0 ? eo(e / 0.16) : 0, spitze = mix(-250, -226, hoch) - 190 * Math.sin(clamp(e / 0.44, 0, 1) * Math.PI) * (e > 0 ? 1 : 0);
    feld(c, s, () => {
      c.translate(s.X, 0); c.scale(1 - weg * 0.98, 1 - weg);
      if (weg > 0.97) return;
      // Kanone senkrecht
      if (t < 0.78) {
        const sq = 1 - druck * 0.2 + (e > 0 ? 0.12 * Math.exp(-e * 9) : 0);
        at(c, 0, (1 - da) * 330, 0, 1, () => {
          c.save(); c.beginPath(); c.rect(-400, -900, 800, 866); c.clip(); c.scale(0.98 * (2 - sq), 0.98 * sq); c.translate(0, -62); c.rotate(-Math.PI / 2); c.translate(-25, 0); mund(c);
          c.save(); c.translate(230 + 58 * back((t - 0.12) / 0.2) - druck * 26, 0); c.rotate(Math.PI / 2); if (e < 0) helmkopf(c, s, 0, 0, 62, Math.sin(t * 12) * 0.05); c.restore();
          rohrvorn(c, s); c.restore();
          for (const f of [-1, 1]) rad(c, f * 98, -104, 60, 0.4);
          // Zirkuspodest
          blit(c, layer("kanc-podest" + s.col, -190, -60, 190, 10, q => {
            shape(q, u => { u.moveTo(-150, -44); u.lineTo(150, -44); u.lineTo(176, 2); u.lineTo(-176, 2); u.closePath(); }, "#2f6fe0", INK, L + 1);
            for (let i = 0; i < 7; i++) shape(q, star(-135 + i * 45, -19, 6, 14), i % 2 ? "#fff" : COL.gold, null);
            q.beginPath(); q.moveTo(-154, -45); q.lineTo(154, -45); strich(q, 20, INK); strich(q, 11, COL.gold);
          }));
          lunte(c, [[62, -170], [130, -270], [196, -190]], clamp((t - 0.06) / 0.38, 0, 1), t, 1.1);
        });
      }
      if (e <= 0) return;
      // Zelt: Dachbahnen von der Spitze zur Traufe, Wand darunter; b = halbe Breite, u = Traufhöhe, f = Boden
      const b = Math.max(16, B * auf), u = mix(spitze + 130, -128, smooth(auf)), f = mix(spitze + 210, 0, smooth(auf * 1.02)), wand = b * 0.9, hell = CREME, dk = shade(s.col, -0.28);
      const tr = q => q * b * (1 + 0), bauch = Math.sin(clamp(e / 0.5, 0, 1) * Math.PI) * -50;
      shape(c, q => { q.moveTo(-wand, u); q.lineTo(-wand, f); q.lineTo(wand, f); q.lineTo(wand, u); q.closePath(); }, "#ead9bd", INK, L + 2);
      c.fillStyle = dk; for (let i = 0; i < N; i += 2) { const x = mix(-wand, wand, i / N); c.fillRect(x + (i ? 0 : 3), u, wand * 2 / N - 2, f - u - 2); }
      // Eingang mit Licht und gerafftem Vorhang
      const tor = smooth((t - T2 + 0.06) / 0.14);
      if (tor > 0.02) {
        shape(c, q => { q.moveTo(-78 * tor, 0); q.lineTo(-78 * tor, -84); q.quadraticCurveTo(0, -128, 78 * tor, -84); q.lineTo(78 * tor, 0); q.closePath(); }, "#ffdf7a", INK, L);
        shape(c, q => { q.moveTo(-40 * tor, 0); q.lineTo(-30 * tor, -80); q.lineTo(30 * tor, -80); q.lineTo(40 * tor, 0); }, "#fff6cf", null);
        for (const g of [-1, 1]) shape(c, q => { q.moveTo(g * 84 * tor, -104); q.lineTo(g * 14 * tor, -108); q.quadraticCurveTo(g * 34 * tor, -50, g * 70 * tor, -44); q.lineTo(g * 58 * tor, 0); q.lineTo(g * 96 * tor, 0); q.closePath(); }, ROT, INK, L);
      }
      const kante = x => [x * 0.3, mix(spitze, u, 0.62) + bauch * auf];
      for (let i = 0; i < N; i++) {
        const x0 = tr(-1 + 2 * i / N), x1 = tr(-1 + 2 * (i + 1) / N), [a0, h0] = kante(x0), [a1, h1] = kante(x1);
        c.beginPath(); c.moveTo(0, spitze); c.quadraticCurveTo(a0, h0, x0, u); c.lineTo(x1, u); c.quadraticCurveTo(a1, h1, 0, spitze); c.fillStyle = i % 2 ? (i > 7 ? "#e6d3b4" : hell) : (i > 7 ? dk : s.col); c.fill();
      }
      const [aa, hh] = kante(b); c.beginPath(); c.moveTo(-b, u); c.quadraticCurveTo(-aa, hh, 0, spitze); c.quadraticCurveTo(aa, hh, b, u); strich(c, L + 3, INK);
      // Bogenkante
      c.beginPath(); for (let i = 0; i < N; i++) { const x0 = tr(-1 + 2 * i / N), w = b / N; c.moveTo(x0, u); c.lineTo(x0 + 2 * w, u); c.arc(x0 + w, u, w, 0, Math.PI); } strich(c, 11, INK);
      for (let g = 0; g < 2; g++) { c.beginPath(); for (let i = g; i < N; i += 2) { const x0 = tr(-1 + 2 * i / N), w = b / N; c.moveTo(x0, u - 3); c.lineTo(x0 + 2 * w, u - 3); c.arc(x0 + w, u, w, 0, Math.PI); } c.fillStyle = g ? "#fff" : COL.gold; c.fill(); }
      c.beginPath(); c.moveTo(-b, u - 3); c.lineTo(b, u - 3); strich(c, 15, INK); strich(c, 7, COL.gold);
      // Wimpel an den Traufen
      if (auf > 0.7) for (const g of [-1, 1]) at(c, g * b * 0.98, u, 0, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -66); }, 5, "#dfe6f2"); const w = a.calm ? 0 : Math.sin(t * 9 + g) * 7; shape(c, q => { q.moveTo(0, -70); q.quadraticCurveTo(-28, -72 + w, -58, -54 + w); q.quadraticCurveTo(-28, -44 + w, 0, -36); q.closePath(); }, ROT, INK, 4); });
      // Artist auf dem Ball auf der Spitze
      const wa = a.calm ? 0.05 : Math.sin(t * 11) * 0.09 * smooth(auf), by = spitze - 20;
      drawBall(c, s.skin, 0, by, 27, wa * 4);
      at(c, 0, by - 22, wa, 1, () => {
        rohr(c, q => { q.moveTo(-26, -24); q.lineTo(-78, -58 + wa * 90); q.moveTo(26, -24); q.lineTo(78, -58 - wa * 90); }, 14, s.col); hand(c, -84, -62 + wa * 90, 14); hand(c, 84, -62 - wa * 90, 14);
        helmkopf(c, s, 0, -38, 46, 0);
      });
      const g = back(e / 0.14) * (1 - smooth((e - 0.24) / 0.3));
      for (const [dx, dy, r] of [[-120, -200, 66], [120, -200, 66], [-60, -160, 60], [64, -160, 64]]) wolke(c, dx * (1 + e), dy, r, g);
      knall(c, 0, -215, 150, e, 0.1);
    });
  },
  front(c, s, a) { const e = s.t - T2; feld(c, s, () => { for (const f of [-1, 1]) konfetti(c, s, a, s.X + f * B, -150, e, 24, 230, 620, rng(9 + f)); }); },
  ton({ osc, noise }) {
    noise(0.36, 0.14, "highpass", 4200, 1, 0.08, 6500); osc("sine", 110, 30, 0.45, 0.9, T1); noise(0.35, 0.7, "lowpass", 1500, 0.8, T1, 180); osc("sine", 400, 1700, 0.26, 0.14, T1 + 0.02);
    noise(0.3, 0.4, "bandpass", 500, 0.8, 0.62, 1500); osc("sine", 120, 50, 0.2, 0.5, T2);
    [[784, 0], [740, 0.08], [784, 0.16], [740, 0.24], [698, 0.32], [784, 0.42]].forEach(([f, d]) => { osc("square", f, f, 0.08, 0.06, T2 + d); osc("sawtooth", f / 2, f / 2, 0.08, 0.05, T2 + d); });
  },
};
