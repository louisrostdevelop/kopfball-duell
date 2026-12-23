// Kuh frisst das Tornetz: Hühner rasen im Jubelwahn, sie schaut in die Kamera und kaut; zum Schluss gleitet sie reglos davon
import { INK, TAU, L, aus, back, blit, box, ell, einmal, eo, feld, frei, inside, layer, mix, at, poly, rohr, shape, smooth, staub, strich, rand, welt } from "/skizzen/h.js";
import { FELL, SCHATTEN, FLECK, ROSA, HORN, glocke, halme, kopf, zuck } from "/skizzen/kuh/figur.js";
export const react = {
  // steckt an: der Gegner kaut mit, Gras im Mund
  mampf: (p, r, k, e) => { const m = Math.sin(k * 11); return { mood: "sad", rot: m * 0.05 * e, front: c => { c.lineJoin = c.lineCap = "round"; at(c, p.x + p.dir * r * 0.15 + m * 4, p.y + r * 0.5, 0, 0.62 * e, () => halme(c, 0, 0, 5, 44, m * 6)); } }; },
};
function huhn(c, x, y, f, t, col, flug = 0) {
  const w = t * 34;
  at(c, x, y - Math.abs(Math.sin(w / 2)) * 14, 0, f, () => {
    for (const p of [0, Math.PI]) { const b = Math.sin(w + p) * 20; c.beginPath(); c.moveTo(0, -24); c.lineTo(b, -3); c.lineTo(b + 11, -3); strich(c, 9, INK); strich(c, 4, "#ffb01f"); }
    shape(c, q => { q.moveTo(-46, -66); q.quadraticCurveTo(-34, -46, -10, -52); q.quadraticCurveTo(6, -62, 8, -92); q.quadraticCurveTo(24, -106, 36, -88); q.quadraticCurveTo(44, -20, 0, -18); q.quadraticCurveTo(-42, -20, -46, -66); q.closePath(); }, "#fff", INK, L);
    shape(c, q => { q.moveTo(10, -96); q.quadraticCurveTo(8, -114, 18, -108); q.quadraticCurveTo(24, -120, 28, -106); q.quadraticCurveTo(38, -110, 34, -94); q.closePath(); }, "#ff3d4f", INK, 4);
    // offener Schnabel, aufgerissenes Auge, Schal
    shape(c, poly([[36, -86], [60, -96], [40, -78]]), "#ffb01f", INK, 4); shape(c, poly([[38, -76], [56, -64], [36, -66]]), "#ffb01f", INK, 4);
    shape(c, ell(24, -86, 9), "#fff", INK, 4); shape(c, ell(26, -86, 3), INK, null);
    rohr(c, q => { q.moveTo(8, -62); q.lineTo(38, -60); q.moveTo(8, -62); q.quadraticCurveTo(-20, -78 + Math.sin(w) * 6, -44, -86 - Math.sin(w) * 10); }, 10, col);
    at(c, -6, -46, -0.6 + Math.sin(w) * (0.7 + flug * 0.4), 1, () => shape(c, q => { q.moveTo(8, -8); q.quadraticCurveTo(-22, -26, -46, -10); q.quadraticCurveTo(-24, 14, 6, 10); q.closePath(); }, "#dfe4f5", INK, 4));
  }, Math.abs(f));
}
const rumpf = () => layer("kuh-rumpf", -40, -236, 300, 10, c => {
  const bein = (x, col) => { const p = q => { q.moveTo(x - 20, -100); q.lineTo(x - 17, -4); q.lineTo(x + 19, -4); q.lineTo(x + 22, -100); }; shape(c, p, col, INK, L); shape(c, box(x - 20, -24, 42, 22, 6), "#3b3145", INK, L); };
  bein(62, SCHATTEN); bein(212, SCHATTEN);
  shape(c, ell(172, -74, 32, 24), ROSA, INK, L); for (const x of [158, 184]) shape(c, box(x - 6, -58, 12, 17, 6), ROSA, INK, 4);
  const b = q => { q.moveTo(10, -226); q.bezierCurveTo(70, -238, 90, -212, 140, -214); q.bezierCurveTo(190, -218, 250, -236, 262, -196); q.bezierCurveTo(272, -150, 262, -92, 236, -84); q.bezierCurveTo(170, -70, 90, -62, 40, -78); q.bezierCurveTo(-10, -92, -34, -200, 10, -226); q.closePath(); };
  shape(c, b, FELL, null); inside(c, b, () => { c.fillStyle = SCHATTEN; c.beginPath(); c.ellipse(130, -66, 160, 30, 0, 0, TAU); c.fill(); shape(c, q => { q.moveTo(92, -240); q.bezierCurveTo(80, -180, 100, -140, 140, -146); q.bezierCurveTo(186, -150, 170, -200, 196, -240); q.closePath(); }, FLECK, null); shape(c, ell(258, -120, 40, 34, 0.4), FLECK, null); shape(c, ell(56, -92, 34, 24, -0.3), FLECK, null); }); shape(c, b, null, INK, 6);
  bein(22, FELL); bein(246, FELL);
});
export default {
  dur: 1.6, still: 1.05, hoch: 338, react: { opp: ["mampf", 0.95] },
  start(s) { s.X = frei(s, [270, 560, 800, 930], 170); },
  back(c, s, a) {
    const t = s.t, k = back((t - 0.03) / 0.26), ab = Math.max(0, t - 1.34), gleit = ab * ab * 13000, X = s.X - 100 - gleit, dreh = -1 + smooth((t - 0.62) / 0.24), schl = smooth((t - 1.2) / 0.18);
    const kau = Math.sin(t * 11), z = zuck(t, 0.98), bim = t > 0.98 && t < 1.4 ? Math.sin((t - 0.98) * 26) * 0.35 * Math.exp((0.98 - t) * 4) : 0;
    einmal(s, "da", 0.12, () => staub(s, a, s.X, 150, 12));
    if (!a.calm && t < 1.3 && Math.random() < 0.7) { const p = welt(s, rand(0, 1050), -rand(250, 330)); a.P({ type: "conf", ...p, vx: rand(-90, 90), vy: rand(20, 120), life: 0.9, size: rand(7, 12), col: Math.random() < 0.5 ? s.col : "#ffd23c", drag: 1 }); }
    feld(c, s, () => {
      // Hühner im Jubelwahn
      const g = smooth((t - 0.16) / 0.15) * aus(s, 0.12); if (g > 0.05) { const rk = Math.max(0, t - 0.25);
        huhn(c, mix(-100, 1300, rk / 1.3), 6, 1, t, s.col); huhn(c, mix(1150, -60, rk / 1.25), 4, -1, t + 0.3, s.col); huhn(c, mix(1500, 380, rk / 1.25), 8, -1, t + 0.7, s.col);
      }
      // Netz: vom Pfosten bis ins Maul gespannt
      const mx = X - 2 + dreh * 26, my = -146;
      at(c, X, 0, 0, 1, () => {
        c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(120, 3, 170, 12, 0, 0, TAU); c.fill();
        rohr(c, q => { q.moveTo(258, -200); q.quadraticCurveTo(300, -170, 288 + Math.sin(t * 5) * 8, -104); }, 9, FELL); shape(c, ell(288 + Math.sin(t * 5) * 8, -92, 12, 20), FLECK, INK, 4);
        blit(c, rumpf());
      }, Math.max(0.05, k));
      if (k > 0.5) at(c, X, 0, 0, 1, () => {
        rohr(c, q => { q.moveTo(-36, -118); q.quadraticCurveTo(0, -84, 44, -112); }, 15, s.col); 
        at(c, 0, -222 + (k - 1) * 200, 0, 0.84, () => kopf(c, { kau, dreh, zuck: z, lid: t > 1.12 && t < 1.2 ? 1 : 0.36, maul: q => {
          // Netzfetzen hängt aus dem Maul bis zum Tor
          const lg = 1 - schl, fern = -(X + 10) / 0.84 * 1, zx = mix(0, fern, lg), n = 14, zug = Math.abs(kau) * 6;
          const P = (i, j) => { const u = i / n, v = j / 4 - 0.5, br = 26 + u * 150 * lg; return [dreh * 33 + kau * 12 - 24 + (zx + 24) * u, 100 + zug * (1 - u) + Math.sin(u * Math.PI) * 60 + v * br + u * u * 12 * lg]; };
          if (lg < 0.03) return; const linien = u => { u.beginPath(); for (let i = 0; i <= n; i++) for (let j = 0; j <= 4; j++) { if (i < n) { u.moveTo(...P(i, j)); u.lineTo(...P(i + 1, j)); } if (j < 4) { u.moveTo(...P(i, j)); u.lineTo(...P(i, j + 1)); } } };
          linien(q); strich(q, 11, INK); strich(q, 5, "#fff");
        } }));
        glocke(c, 6, -98, bim, 0.8);
      });
      if (t > 0.98 && t < 1.34) { c.beginPath(); for (const f of [-1, 1]) for (const r of [40, 54]) { c.moveTo(X + 6 + f * r, -84); c.arc(X + 6, -74, r, f > 0 ? -0.35 : Math.PI + 0.35, f > 0 ? 0.35 : Math.PI - 0.35, f < 0); } strich(c, 9, INK); strich(c, 4, "#ffe27a"); }
      if (g > 0.05) {
        if (t < 1.42) huhn(c, X + 170, -212, Math.sin(t * 9) > 0 ? 0.8 * g : -0.8 * g, t + 0.5, s.col, 1); }
    });
  },
  front() {},
};
