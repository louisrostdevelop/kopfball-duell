// Domino C „Mit einem Finger“: Riesige Steine mit Angstaugen fallen der Reihe nach um. Der letzte ist aus Gold, trägt das
// Stirnband des Torschützen, hält die ganze Reihe mit einem Finger auf und dreht dabei lässig den Ball.
import { ENDE, INK, L, TAU, COL, feld, welt, frei, aus, at, einmal, staub, strich, rohr, shape, box, ell, star, layer, blit, drawBall, back, eo, clamp, mix, smooth, rand, shade } from "../kit.js";
import { stein, reihe, kipp } from "./stein.js";
const HS = 236, AB = 94, N = 5, STOPP = 0.72;
export default {
  dur: ENDE, still: 1.1, hoch: 350, ball: true,
  start(s) {
    s.X = frei(s, [570, 610, 540, 650], 90);
    s.reihe = Array.from({ length: N }, (_, i) => ({ x: s.X - 206 - (N - 1 - i) * AB, t0: 0.1 + i * 0.1, n: [1 + (i * 2 + 2) % 6, 1 + (i * 3 + 3) % 6] }));
  },
  back(c, s, a) {
    const t = s.t, weg = aus(s, 0.2), k = clamp((t - STOPP) / 0.14, 0, 1), rutsch = 16 * eo(k), zitter = t > STOPP && t < STOPP + .25 && !a.calm ? Math.sin(t * 70) * 3 : 0;
    einmal(s, "los", 0.1, () => a.shake(10));
    einmal(s, "stopp", STOPP, () => { a.shake(26); staub(s, a, s.X, 110, 16); });
    const f = { kante: s.col, oben: "#fff", vorn: "#fff6dc", hinten: "#fff6dc", auge: INK, augeH: INK };
    feld(c, s, () => {
      const l = s.reihe.map((r, i) => { const m = N - 1 - i, ende = [0.46, 0.78, 1.02, 1.16, 1.2][m]; return { ...r, w: kipp((t - r.t0) / (0.2 * Math.sqrt(ende)), ende) }; });
      if (t > STOPP) { c.save(); c.translate(s.X, -160); c.scale(weg, weg); c.fillStyle = "rgba(255,241,160,.55)"; c.beginPath(); const R = 270 * eo((t - STOPP) / .15); for (let j = 0; j < 11; j++) { const g = j / 11 * TAU + (a.calm ? 0 : t * .5); c.moveTo(0, 0); c.lineTo(Math.cos(g) * R, Math.max(-180, Math.sin(g) * R)); c.lineTo(Math.cos(g + .27) * R, Math.max(-180, Math.sin(g + .27) * R)); } c.fill(); c.restore(); }
      reihe(l, (r, i) => { const g = back((t + 0.12 - i * 0.02) / 0.2) * weg, angst = clamp((t - r.t0 + 0.3) / 0.25, 0.15, 1); if (g > 0.03) at(c, r.x + (r.w ? 0 : (a.calm ? 0 : Math.sin(t * 60 + i) * 2.5 * angst)), 0, 0, g, () => stein(c, 0, 0, HS, r.w, f, r.n, angst)); });
      // der goldene Stein
      const auf = back((t - 0.06) / 0.24) * weg; if (auf < 0.03) return;
      c.translate(s.X + rutsch + zitter, 0); c.scale(auf, auf);
      const lehn = t > STOPP ? -0.05 : 0.02, sq = 1 + 0.05 * Math.sin(k * Math.PI);
      for (const x of [-38, 42]) { rohr(c, q => { q.moveTo(x, -40); q.lineTo(x + (x < 0 ? -14 : 12), -12); }, 18, "#ffc21a"); shape(c, box(x - (x < 0 ? 44 : 14), -20, 58, 22, 11), s.col, INK, L); }
      c.rotate(lehn); c.scale(sq, 2 - sq);
      // rechter Arm: Ball auf dem Finger
      const hoch = eo((t - 0.6) / 0.25), hx = mix(116, 146, hoch), hy = mix(-74, -232, hoch);
      rohr(c, q => { q.moveTo(74, -136); q.quadraticCurveTo(mix(120, 158, hoch), -120, hx, hy); }, 20, "#ffc21a");
      if (hoch > .5) rohr(c, q => { q.moveTo(hx, hy - 10); q.lineTo(hx, hy - 34); }, 9, "#fff"); shape(c, ell(hx, hy, 21), "#fff", INK, L);
      drawBall(c, s.skin, hx, hy - 34 - 30 - (1 - hoch) * 60, 30 * clamp(t * 6, 0, 1), a.calm ? 0 : t * 16);
      blit(c, layer("do-c-gold" + s.i, -110, -320, 130, 0, q => {
        shape(q, box(-66, -300, 160, 270, 22), "#c98a00", INK, L + 1); shape(q, box(-84, -304, 160, 276, 22), COL.gold, INK, L + 2);
        q.save(); q.beginPath(); box(-80, -300, 152, 268, 18)(q); q.clip(); q.fillStyle = "#ffc21a"; q.fillRect(-90, -62, 180, 40); q.fillRect(56, -304, 20, 280); q.fillStyle = "#fff6b8"; q.fillRect(-72, -296, 130, 9); q.restore();
        shape(q, box(-68, -134, 128, 8, 4), INK, null); for (const x of [-46, -4, 38]) for (const y of [-104, -62]) shape(q, ell(x, y, 12), INK, null);
        shape(q, box(-90, -282, 172, 30, 6), s.col, INK, L); shape(q, u => { u.moveTo(80, -274); u.lineTo(120, -294); u.lineTo(112, -268); u.lineTo(124, -246); u.closePath(); }, s.col, INK, L); q.fillStyle = "rgba(255,255,255,.45)"; q.fillRect(-84, -277, 158, 7);
      }));
      // Gesicht: schaut zur Reihe, danach cool nach vorn mit Zwinkern
      const cool = t > STOPP + .06, bx = cool ? 0 : -9;
      for (const x of [-40, 30]) {
        if (cool && x > 0) { c.beginPath(); c.arc(x, -208, 20, Math.PI * 1.1, Math.PI * 1.9); strich(c, 9, INK); }
        else { shape(c, ell(x, -212, 25, 28), "#fff", INK, L); shape(c, ell(x + bx, -209, 13, 15), INK, null); shape(c, ell(x + bx + 4, -215, 5), "#fff", null); }
      }
      c.beginPath(); c.moveTo(-66, -240); c.lineTo(-18, cool ? -246 : -238); c.moveTo(8, cool ? -240 : -238); c.lineTo(56, cool ? -250 : -240); strich(c, 9, INK);
      if (cool) { shape(c, q => { q.moveTo(-42, -172); q.quadraticCurveTo(0, -168, 40, -182); q.quadraticCurveTo(30, -140, -6, -142); q.quadraticCurveTo(-34, -146, -42, -172); q.closePath(); }, "#fff", INK, L); } else { c.beginPath(); c.moveTo(-26, -164); c.lineTo(18, -164); strich(c, 8, INK); }
      // linker Arm: ein Finger hält alles
      const st = eo((t - 0.5) / 0.18), fx = mix(-104, -148, st), fy = mix(-80, -180, st);
      rohr(c, q => { q.moveTo(-82, -130); q.quadraticCurveTo(-112, -120, fx + 14, fy); }, 20, "#ffc21a"); if (st > .3) rohr(c, q => { q.moveTo(fx - 8, fy - 3); q.lineTo(fx - 40, fy - 5); }, 12, "#fff"); shape(c, ell(fx, fy, 22), "#fff", INK, L);
      const b = (t - STOPP) / .24; if (b > 0 && b < 1) shape(c, star(fx - 46, fy - 5, 24 * (1 - b), 66 * (1 - b * b), 8), "#fff", INK, 4);
    });
  },
  ton({ osc, noise }) {
    for (let i = 0; i < N; i++) { const t = 0.12 + i * 0.1; osc("sine", 170 - i * 12, 70, 0.14, 0.6, t); noise(0.05, 0.35, "bandpass", 1500 - i * 100, 1.5, t); }
    osc("square", 1800, 1800, 0.03, 0.12, STOPP); osc("sine", 1320, 1320, 0.5, 0.25, STOPP); osc("sine", 2640, 2640, 0.3, 0.1, STOPP); for (let i = 0; i < 6; i++) noise(0.05, 0.12, "highpass", 3000, 1, 0.85 + i * 0.1); [523, 659, 784].forEach((f, i) => osc("triangle", f, f, 0.3, 0.12, 0.9 + i * 0.07));
  },
};
