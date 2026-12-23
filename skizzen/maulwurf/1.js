// Rasenklau: Der Maulwurf rollt den Platz wie einen Teppich ein. Darunter: Regenwürmer, einer sitzt gerade in der Badewanne
import { INK, TAU, L, at, aus, back, blit, box, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, shape, smooth, staub, strich, welt, rohr } from "/skizzen/h.js";
import { ERDE, ERDED, GRAS, GRASD, arm, erde, luft, fuss, kopf, krumen, pfote, rumpf, wurm } from "/skizzen/maulwurf/figur.js";
const lage = s => {
  const t = s.t, u = smooth((t - 0.08) / 0.64) ** 0.9, ab = Math.max(0, t - 1.32), stop = t > 0.7 ? Math.sin(Math.min(1, (t - 0.7) / 0.16) * Math.PI) * 16 : 0;
  const x = mix(-90, s.X, u) + stop + ab * ab * 14000, r = mix(46, 128, u); return { x, r, u, ab, halt: smooth((t - 0.7) / 0.1) * (1 - smooth(ab / 0.08)), rot: x / 95 };
};
// Rolle: hinten und vorn ein Kreis, dazwischen der Mantel; vorn die Schnecke aus Gras und Erde
const rolle = (c, s, p) => {
  const f = [p.x, 56 - p.r], h = [p.x + 34, -4 - p.r], w = Math.atan2(h[1] - f[1], h[0] - f[0]), nx = Math.cos(w + Math.PI / 2) * p.r, ny = Math.sin(w + Math.PI / 2) * p.r;
  shape(c, q => { q.arc(h[0], h[1], p.r, w - Math.PI / 2, w + Math.PI / 2); q.arc(f[0], f[1], p.r, w + Math.PI / 2, w + Math.PI * 1.5); q.closePath(); }, ERDED, INK, L + 1);
  at(c, f[0], f[1], p.rot, p.r / 128, () => {
    blit(c, layer("mw1-rolle", -140, -140, 140, 140, q => {
      shape(q, ell(0, 0, 128), ERDE, INK, L + 1);
      const spir = u => { for (let k = 0; k <= 130; k++) { const a = k / 130 * TAU * 3.2, r = 8 + k / 130 * 102; u[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } };
      q.beginPath(); spir(q); strich(q, 27, INK); strich(q, 20, GRASD); strich(q, 11, GRAS);
      q.beginPath(); for (let k = 8; k < 130; k += 3) { const a = k / 130 * TAU * 3.2, r = 3 + k / 130 * 102; q.moveTo(Math.cos(a) * r, Math.sin(a) * r); q.lineTo(Math.cos(a + 0.05) * (r - 9), Math.sin(a + 0.05) * (r - 9)); } strich(q, 4, "#8bf08f");
      for (const a of [0.4, 2.2, 4.4]) shape(q, ell(Math.cos(a) * 120, Math.sin(a) * 120, 5), "#c9a27c", null);
    }));
    drawBall(c, s.skin, 74, -34, 32, 0);
  });
};
export const react = { hopser: (p, r, k, e) => { const q = Math.min(1, k / 0.34); return { mood: "sad", dy: -Math.sin(q * Math.PI) * 58, rot: Math.sin(q * TAU) * 0.3 * e }; } };
export default {
  dur: 1.6, still: 1.05, hoch: 335, ball: true, react: { opp: ["hopser", 0.34] },
  start(s, a) { s.X = frei(s, [930, 880, 800, 700, 560], 260); s.W = frei(s, [150, 110, 330, 420, 480], 100); s.V = [260, 440, 405, 610, 350, 520, 60, 690].filter(x => luft(s, x) > 70 && Math.abs(x - s.W) > 105 && x < s.X - 350).slice(0, 3); a.shake(8); },
  back(c, s) { const p = lage(s); feld(c, s, () => { c.globalAlpha *= aus(s, 0.16); erde(c, -130, Math.min(p.x, 1700)); }); },
  front(c, s, a) {
    const t = s.t, p = lage(s), H = p.halt, weg = aus(s, 0.16), da = x => back((t - 0.12 - smooth(x / s.X) * 0.52) / 0.24) * weg;
    if (!a.calm && t > 0.1 && t < 0.7 && Math.floor(t * 16) !== s.kr) { s.kr = Math.floor(t * 16); krumen(s, a, welt(s, p.x - p.r * 0.5, 10), 3, 0.7); }
    einmal(s, "halt", 0.72, () => { a.shake(14); staub(s, a, p.x, 130, 10); });
    feld(c, s, () => {
      for (const [i, x] of s.V.entries()) wurm(c, x, 34 + i % 2 * 12, 88 * da(x), t, { f: i % 2 ? -1 : 1 });
      // Wanne: ertappt
      const w = da(s.W + 40); if (w > 0.05) at(c, s.W, 52, 0, w, () => {
        wurm(c, 14, -30, 112, t * 1.3, { hut: "#5fd0ff" }); rohr(c, q => { q.moveTo(-52, -60); q.lineTo(-52, -108); q.quadraticCurveTo(-50, -128, -30, -120); }, 7, "#dfe6f2");
        blit(c, layer("mw1-wanne", -100, -100, 100, 10, q => { for (const x of [-46, 46]) shape(q, ell(x, -4, 11, 8), "#ffc21a", INK, 4); shape(q, u => { u.moveTo(-82, -58); u.quadraticCurveTo(-72, -6, -40, -6); u.lineTo(40, -6); u.quadraticCurveTo(72, -6, 82, -58); u.closePath(); }, "#fff", INK, L); shape(q, u => { u.moveTo(-66, -46); u.quadraticCurveTo(-58, -20, -40, -18); u.lineTo(-30, -18); u.quadraticCurveTo(-48, -26, -52, -46); }, "#cfe0f5", null); for (const [x, y, r] of [[-60, -64, 17], [-32, -70, 20], [-4, -64, 17], [26, -70, 20], [56, -64, 18]]) shape(q, ell(x, y, r), "#eafaff", INK, 4); q.fillStyle = "#eafaff"; q.fillRect(-60, -66, 116, 12); rohr(q, u => { u.moveTo(-84, -56); u.lineTo(84, -56); }, 8, "#fff"); }));
      });
      // Maulwurf schiebt, dann lehnt er lässig an der Beute
      const lauf = 1 - H, mx = p.x - p.r - mix(48, 78, H), wat = Math.sin(t * 34) * lauf, my = 34 - Math.abs(wat) * 12;
      rolle(c, s, p);
      at(c, mx, my, 0, 1, () => {
        for (const f of [-1, 1]) fuss(c, f * 32 + f * wat * 26, -Math.max(0, f * wat) * 14, 0);
        c.rotate(0.24 * lauf - 0.06 * H + wat * 0.04);
        if (H > 0.5) { arm(c, -44, -140, -92, -92, -26, -4); pfote(c, -72, -76, 2.2, 0.9); }
        rumpf(c);
        at(c, 6, -196 + (H > 0.5 ? Math.sin(t * 9) * 3 : wat * 4), H * -0.08 - 0.12 * lauf, 1, () => kopf(c, H > 0.5 ? "zwinker" : "froh", "helm"));
        arm(c, 34, -132, mix(96, 116, H), mix(-116, -176, H), 0, 30); pfote(c, mix(96, 116, H), mix(-116, -182, H), mix(1.2, 0.6, H), 1.05);
      });
    });
  },
};
