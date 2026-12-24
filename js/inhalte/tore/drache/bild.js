// Drache: steigt aus dem Tor, holt Luft und faucht quer übers Feld; der Gegner steht verrußt da
import { aus, back, bei, blit, COL, einmal, ell, ENDE, eo, feld, glow, glut, INK, inside, layer, mix, poly, shade, shape, smooth, staub, strich, TAU } from "../../zeichnen.js";

const L = 5;   // Kontur

function lage(s) {
  const t = s.t, hoch = back(t / 0.4) * aus(s, 0.26), luft = smooth((t - 0.34) / 0.14) * (1 - smooth((t - 0.52) / 0.07)), f = smooth((t - 0.54) / 0.06) * (1 - smooth((t - 1.2) / 0.12));
  return { hoch, f, luft, x: mix(-70, 190, hoch) - luft * 60 + f * 14, y: mix(10, -204, hoch) - luft * 26 + Math.sin(t * 15) * 3 * f, rot: 0.16 * f - luft * 0.3 };
}
function feuer(c, s, p) {
  const t = s.t, von = 900 * smooth((t - 1.12) / 0.26), bis = 900 * eo((t - 0.55) / 0.26); if (bis - von < 20) return;
  const n = 16, rand0 = (q, kw) => (q < 0.04 ? 0 : 1) * (14 + q * 92) * kw * (1 - 0.72 * Math.max(0, q - 0.82) / 0.18) + Math.sin(q * 17 - t * 17) * (4 + 15 * q) * kw;
  const pfad = (kw, kl) => {
    c.beginPath(); const pt = [];
    for (let k = 0; k <= n; k++) { const q = k / n; pt.push([von + (bis * kl - von) * q, q]); }
    pt.forEach(([x, q], k) => (k ? c.lineTo(x, -rand0(q, kw)) : c.moveTo(x, 0)));
    const [xe] = pt[n]; c.quadraticCurveTo(xe + 60 * kw, 0, xe, rand0(1, kw)); for (let k = n; k >= 0; k--) c.lineTo(pt[k][0], rand0(pt[k][1] + 0.05, kw)); c.closePath();
  };
  bei(c, p.x + 150, p.y + 34, 0.15, 1, () => { pfad(1, 1); strich(c, 12, INK); [[1, 1], [0.64, 0.93], [0.3, 0.8]].forEach(([kw, kl], k) => { if (bis * kl > von + 10) { pfad(kw, kl); c.fillStyle = glut(s)[k]; c.fill(); } }); });
}

export default {
  dur: ENDE, still: 1, hoch: 335, react: { opp: ["russ", 0.8] },
  start(s, a) { a.shake(14); staub(s, a, 0, 110, 14); },
  back(c, s, a) {
    const p = lage(s); if (p.hoch < 0.02) return;
    einmal(s, "fauch", 0.55, () => a.shake(16));
    const col = s.col, dk = shade(col, -0.3);
    feld(c, s, () => {
      feuer(c, s, p);
      // Hals: Schlauch entlang einer Kurve, hinten breit, dazu Zacken und Bauchschuppen
      const P = [[-86, 20], [-150, -225 * p.hoch], [p.x - 130, p.y - 60], [p.x - 16, p.y + 16]], N = 12, li = [], re = [], mi = [];
      for (let k = 0; k <= N; k++) {
        const q = k / N, r = 1 - q, b = [r * r * r, 3 * r * r * q, 3 * r * q * q, q * q * q], g = [r * r, 2 * r * q, q * q], w = mix(74, 42, q);
        const x = P.reduce((n, v, i) => n + v[0] * b[i], 0), y = P.reduce((n, v, i) => n + v[1] * b[i], 0);
        let dx = 0, dy = 0; for (let i = 0; i < 3; i++) { dx += (P[i + 1][0] - P[i][0]) * g[i]; dy += (P[i + 1][1] - P[i][1]) * g[i]; }
        const d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d; li.push([x + nx * w, y + ny * w]); re.push([x - nx * w, y - ny * w]); mi.push([x, y, nx, ny, w]);
      }
      inside(c, k => k.rect(-400, -700, 1400, 700), () => {
        c.beginPath();
        for (let k = 1; k < N; k += 2) { const [x, y, nx, ny, w] = mi[k], [x2, y2] = mi[k + 1]; c.moveTo(li[k - 1][0], li[k - 1][1]); c.lineTo(x + nx * (w + 34) - (x2 - x) * 0.4, y + ny * (w + 34) - (y2 - y) * 0.4); c.lineTo(li[k + 1][0], li[k + 1][1]); }
        c.fillStyle = COL.gold; c.fill(); strich(c, L, INK);
        shape(c, poly([...li, ...re.reverse()]), col, INK, L + 1); re.reverse();
        c.beginPath(); mi.forEach(([x, y, nx, ny, w], k) => (k ? c.lineTo(x - nx * w * 0.3, y - ny * w * 0.3) : c.moveTo(x - nx * w * 0.3, y - ny * w * 0.3))); [...re].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = "#ffe9b0"; c.fill(); strich(c, 4, INK);
        c.beginPath(); for (let k = 1; k < N; k++) { const [x, y, nx, ny, w] = mi[k]; c.moveTo(x - nx * w * 0.34, y - ny * w * 0.34); c.lineTo(re[k][0], re[k][1]); } strich(c, 3, "#c98f3c");
      });
      const auf = 0.1 + p.f * 0.42 + p.luft * 0.2;
      bei(c, p.x, p.y, p.rot, 1.2, () => {
        bei(c, -14, 16, auf, 1, () => {
          shape(c, k => { k.moveTo(-26, 0); k.lineTo(104, 6); k.quadraticCurveTo(124, 14, 108, 30); k.quadraticCurveTo(50, 50, -8, 40); k.quadraticCurveTo(-40, 28, -26, 0); }, dk, INK, L);
          shape(c, k => { for (const x of [62, 82, 100]) { k.moveTo(x - 8, 8); k.lineTo(x, -9); k.lineTo(x + 7, 9); } }, "#fff", INK, 3);
        });
        if (p.f > 0.05 || p.luft > 0.1) { c.globalAlpha *= Math.max(p.f, p.luft); glow(c, 60, 22, 70, "255,190,60", 0.95); c.globalAlpha = s.deck; }
        blit(c, layer("gn-drk" + col, -120, -140, 160, 60, k => {
          for (const [x, y] of [[-34, -96], [4, -104]]) shape(k, q => { q.moveTo(x + 14, -46); q.quadraticCurveTo(x - 26, y + 20, x - 56, y); q.quadraticCurveTo(x - 6, y - 10, x + 44, -52); }, "#ffe9b0", INK, L);
          shape(k, q => { q.moveTo(-36, -30); q.lineTo(-100, -44); q.lineTo(-78, -14); q.lineTo(-106, 8); q.lineTo(-40, 14); }, COL.gold, INK, L);
          const kopf = q => { q.moveTo(-46, 24); q.bezierCurveTo(-66, -34, -22, -72, 30, -62); q.quadraticCurveTo(62, -56, 82, -36); q.bezierCurveTo(116, -46, 144, -26, 140, 0); q.quadraticCurveTo(136, 16, 112, 17); q.lineTo(8, 22); q.quadraticCurveTo(-20, 40, -46, 24); q.closePath(); };
          shape(k, q => { for (const x of [52, 74, 96, 118]) { q.moveTo(x - 9, 14); q.lineTo(x, 34); q.lineTo(x + 8, 13); } }, "#fff", INK, 3);
          shape(k, kopf, col, INK, L + 1);
          inside(k, kopf, () => { k.fillStyle = shade(col, 0.28); k.beginPath(); k.ellipse(20, -58, 60, 16, 0.12, 0, TAU); k.fill(); k.fillStyle = dk; k.beginPath(); k.ellipse(30, 26, 100, 13, -0.03, 0, TAU); k.fill(); });
          shape(k, ell(122, -20, 7, 5, 0.5), INK, null);
          shape(k, ell(28, -30, 18, 18), "#fff", INK, 4); shape(k, ell(34, -29, 5, 13), INK, null);
          k.beginPath(); k.moveTo(2, -58); k.lineTo(54, -40); strich(k, 11, INK);
        }));
      });
    });
  },
};
