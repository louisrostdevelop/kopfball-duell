// Turbo-Oma: strickt im Schaukelstuhl mit qualmenden Nadeln einen endlosen Schal, der den Gegner wie eine Spule einwickelt; Mütze drauf, Nadeln hoch
import { G, INK, L, TAU, aus, back, box, ell, einmal, eo, feld, frei, inside, mix, at, poly, rohr, shade, shape, smooth, staub, strich, welt } from "/skizzen/h.js";
import { HAUT, JACKE, JACKE2, ROCK, bommel, feldX, hand, kopf, maschen, muetze, nadel, schal } from "/skizzen/oma/figur.js";
let S = null;
const HOLZ = "#c97b3c", HOLZ2 = "#8f4f22";
const wicklung = (c, w, h, col, off) => { const b = box(-w, -h / 2, w * 2, h, h / 2); shape(c, b, col, null); inside(c, b, () => { c.fillStyle = "#fff"; for (let x = -w - 60 + (off % 60); x < w + 40; x += 60) { c.beginPath(); c.moveTo(x, h / 2); c.lineTo(x + 10, -h / 2); c.lineTo(x + 30, -h / 2); c.lineTo(x + 20, h / 2); c.fill(); } maschen(c, -w, -h / 2 + 5, w, h / 2 - 6, 15); c.fillStyle = "rgba(10,10,50,.16)"; c.fillRect(-w, h * 0.22, w * 2, h); }); shape(c, b, null, INK, L); };
export const react = {
  mummel: (p, r, k, e) => {
    const col = S?.col || "#ff6b1a", auf = back(k / 0.28) * e, dy = -92 * auf, m = smooth((k - 0.2) / 0.1), wackel = Math.sin(k * 24) * Math.max(0, 1 - k * 2.2);
    return { dy, rot: wackel * 0.12, mood: k > 0.3 ? "happy" : "sad", front: c => {
      c.lineJoin = c.lineCap = "round"; c.translate(p.x, G - dy);
      for (let i = 0; i < 4; i++) { const q = back((k - i * 0.055) / 0.12) * e; if (q > 0.03) at(c, wackel * (6 + i * 5) * (i % 2 ? -1 : 1), -17 - i * 27, 0, q, () => wicklung(c, [92, 86, 76, 66][i], 35, col, 18 * i + Math.min(k, 0.4) * 300), 1); }
      if (m > 0) at(c, 34, -92, -0.12 + wackel * 0.2, m, () => { c.beginPath(); for (let x = -14; x <= 14; x += 9) { c.moveTo(x, 58); c.lineTo(x * 1.1, 72); } strich(c, 9, INK); strich(c, 4, "#fff"); const b = box(-20, -6, 40, 66, 6); shape(c, b, col, null); inside(c, b, () => { c.fillStyle = "#fff"; c.fillRect(-20, 34, 40, 13); maschen(c, -20, 0, 20, 56, 13); }); shape(c, b, null, INK, L); });
      const f = Math.min(1, Math.max(0, (k - 0.16) / 0.13)); if (f > 0) at(c, wackel * 8, -158 - (1 - f * f) * 80, wackel * 0.12, e, () => muetze(c, r, col), e * (1 - 0.25 * Math.max(0, 1 - Math.abs(k - 0.33) / 0.06)));
    } };
  },
};
export default {
  dur: 1.6, still: 1.15, hoch: 330, react: { opp: ["mummel", 0.56] },
  start(s, a) { S = s; s.X = frei(s, [205, 190, 560, 800], 130); s.opp = feldX(s, s.ox); s.f = s.opp > s.X ? 1 : -1; },
  back(c, s, a) {
    const t = s.t, k = back((t - 0.02) / 0.3) * aus(s), fertig = smooth((t - 0.84) / 0.09); if (k < 0.02) return;
    // Schal: von den Nadeln auf den Rasen, in Wellen zum Gegner
    const pr = eo((t - 0.22) / 0.36), weg = Math.abs(s.opp - s.X), P = q => { const x0 = mix(92, 165, fertig), x = x0 + (weg - x0) * q, f = smooth(q / 0.16); return [s.X + s.f * x, mix(mix(-128, -17, fertig), -17, f) - f * Math.abs(Math.sin(q * 9 - t * 12)) * 26 * (1 - fertig * 0.75) * (1 - q * 0.4)]; };
    feld(c, s, () => { c.globalAlpha *= Math.min(1, k); if (pr > 0.02) schal(c, q => { for (let i = 0; i <= 36; i++) q[i ? "lineTo" : "moveTo"](...P(i / 36 * pr)); }, 32, s.col, fertig ? 0 : -t * 700); });
  },
  front(c, s, a) {
    const t = s.t, k = back((t - 0.02) / 0.3) * aus(s), fertig = back((t - 0.84) / 0.2) * (t > 0.84 ? 1 : 0), rast = 1 - Math.min(1, fertig); if (k < 0.02) return;
    const wipp = a.calm ? -0.08 : Math.sin(t * 15) * 0.07 * rast - 0.1 * fertig, z = Math.sin(t * 58), zz = Math.cos(t * 47), bob = Math.abs(z) * 3 * rast;
    if (!a.calm && t > 0.25 && t < 1.35 && Math.random() < (rast > 0.5 ? 0.75 : 0.3)) { const p = welt(s, s.X + s.f * (rast > 0.5 ? 98 : (Math.random() < 0.5 ? 118 : -18)), rast > 0.5 ? -175 : -290); a.P({ type: "smoke", ...p, vx: (Math.random() - 0.5) * 60, vy: -110, life: 0.5, size: 13, col: "rgba(235,238,250,.7)", drag: 1.5 }); }
    einmal(s, "da", 0.1, () => staub(s, a, s.X, 110, 8));
    feld(c, s, () => at(c, s.X, 0, 0, s.f * k, () => {
      c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 3, 140, 11, 0, 0, TAU); c.fill();
      // Wollknäuel hüpft und wird kleiner
      const kr = mix(48, 26, smooth((t - 0.25) / 0.6)); at(c, -142, -kr - Math.abs(Math.sin(t * 17)) * 16 * rast, t * 14 * (rast > 0 ? 1 : 0), kr / 48, () => { shape(c, ell(0, 0, 48), s.col, INK, L); c.beginPath(); for (const r of [0.2, 1.3, 2.4]) { c.moveTo(Math.cos(r) * 44, Math.sin(r) * 44); c.quadraticCurveTo(Math.cos(r + 1.5) * 24, Math.sin(r + 1.5) * 24, Math.cos(r + 3) * 44, Math.sin(r + 3) * 44); c.moveTo(Math.cos(r + 0.4) * 44, Math.sin(r + 0.4) * 44); c.quadraticCurveTo(Math.cos(r + 1.6) * 6, Math.sin(r + 1.6) * 6, Math.cos(r + 2.7) * 44, Math.sin(r + 2.7) * 44); } strich(c, 4.5, shade(s.col, -0.3)); });
      c.rotate(wipp); c.translate(0, -2);
      // Schaukelstuhl
      for (const x of [-92, -62, -32]) rohr(c, q => { q.moveTo(x + 6, -100); q.lineTo(x - 18, -262); }, x === -62 ? 8 : 12, HOLZ);
      shape(c, q => { q.moveTo(-122, -254); q.quadraticCurveTo(-88, -306, -34, -262); q.lineTo(-38, -236); q.quadraticCurveTo(-84, -262, -116, -230); q.closePath(); }, HOLZ, INK, L);
      rohr(c, q => { q.moveTo(-74, -92); q.lineTo(-84, -14); q.moveTo(46, -92); q.lineTo(60, -14); }, 13, HOLZ2);
      rohr(c, q => { q.moveTo(-150, -34); q.quadraticCurveTo(-10, 22, 136, -38); }, 14, HOLZ);
      shape(c, box(-96, -106, 158, 18, 8), HOLZ, INK, L);
      // Beine mit Pantoffeln, Rock, Jacke
      const str = 34 * fertig; for (const v of [-10, 14]) { rohr(c, q => { q.moveTo(48 + v, -80); q.lineTo(76 + v + str, -36 - str * 0.7); }, 17, v < 0 ? shade(HAUT, -0.15) : HAUT); at(c, 88 + v + str, -28 - str * 0.8, -0.7 * fertig, 1, () => { shape(c, ell(0, 0, 24, 13), "#ff5b8c", INK, L); bommel(c, 12, -11, 9); }); }
      shape(c, q => { q.moveTo(-70, -128); q.bezierCurveTo(-20, -150, 40, -138, 84, -110); q.quadraticCurveTo(100, -84, 84, -50); q.lineTo(30, -52); q.quadraticCurveTo(18, -84, -72, -86); q.closePath(); }, ROCK, INK, L); c.fillStyle = "#fff"; for (const [x, y] of [[-40, -108], [-4, -118], [30, -104], [60, -88], [48, -66], [74, -64]]) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
      const arm = (x0, y0, x1, y1, x2, y2, col) => { rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo(x1, y1, x2, y2); }, 24, col); hand(c, x2, y2, 16); };
      const hx = mix(68, 100, Math.min(1.1, fertig)), hy = mix(-128, -226, fertig);
      if (rast < 0.5) { nadel(c, -80, -232, -1.05, 62); arm(-44, -170, -86, -176, -80, -228, JACKE2); }
      else { nadel(c, 72 + zz * 5, -146 - zz * 8, -0.85 + zz * 0.35, 78); arm(-10, -168, 30, -112, 72 + zz * 5, -140 - zz * 8, JACKE2); }
      shape(c, q => { q.moveTo(-34, -196); q.bezierCurveTo(-78, -186, -84, -130, -74, -104); q.quadraticCurveTo(-30, -92, 20, -112); q.bezierCurveTo(28, -150, 24, -186, 4, -196); q.closePath(); }, JACKE, INK, L);
      for (const y of [-160, -138, -118]) shape(c, ell(8, y, 5), "#ffe14d", INK, 3);
      at(c, 0, -222 + bob, (a.calm ? 0 : z * 0.03 * rast) + 0.1 * rast - 0.08 * fertig, 0.96, () => kopf(c, rast > 0.5 ? "eifer" : "froh", { blick: 0.45, tief: 0.6 }));
      if (rast > 0.5) { // Nadeln so schnell, dass man drei sieht
        const ga = c.globalAlpha; for (const g of a.calm ? [0] : [0.5, 0.25, 0]) { c.globalAlpha = ga * (g ? 0.35 : 1); nadel(c, 66 + z * 6, -128 + z * 8, -0.35 - z * 0.45 - g * 1.4, 78); } c.globalAlpha = ga;
      } else nadel(c, hx, hy, -1.2, 62);
      arm(-38, -166, 14, -96 - 50 * Math.min(1, fertig), hx + z * 6 * rast, hy + z * 8 * rast, JACKE);
    }, k));
  },
};
