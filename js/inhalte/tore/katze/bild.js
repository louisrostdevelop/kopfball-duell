// Katze: lauert, schnappt sich den Ball und saust damit über den Platz
import { bei, blit, drawBall, ell, ENDE, eo, feld, INK, inside, layer, mix, poly, rohr, shape, smooth, strich, TAU, welt } from "../../zeichnen.js";

const L = 5;   // Kontur

export default {
  dur: ENDE, still: 1.12, hoch: 225, ball: true,
  start() {},
  front(c, s, a) {
    const t = s.t, lauf = Math.max(0, t - 0.68), x = mix(-150, 120, eo(t / 0.36)) + (lauf > 0 ? 130 * smooth(lauf / 0.12) + lauf * lauf * 1750 + lauf * 200 : 0), hat = t > 0.66, w = lauf * 19, duck = smooth((t - 0.3) / 0.1) * (1 - smooth((t - 0.6) / 0.08)), po = duck * Math.sin(t * 24) * 5;
    const hop = hat ? Math.abs(Math.sin(w / 2)) * 26 : 0, sprung = smooth((t - 0.58) / 0.05) * (1 - smooth((t - 0.66) / 0.06)), F = "#ff9d3c", D = "#d8701a";
    if (hat && !a.calm && lauf < 0.75 && Math.floor(t * 14) !== s.tapp) { s.tapp = Math.floor(t * 14); const p = welt(s, x - 110, -6); a.P({ type: "smoke", ...p, vx: -s.dir * 60, vy: -40, life: 0.45, size: 15, col: "rgba(255,255,255,.55)", drag: 2 }); }
    feld(c, s, () => {
      if (!hat) { const bx = 300 + 14 * Math.sin(t * 4); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(bx, 2, 30, 6, 0, 0, TAU); c.fill(); drawBall(c, s.skin, bx, -30, 30, t * 3); }
      c.translate(x + sprung * 60, -hop - sprung * 40); c.scale(1.12, 1.12);
      c.fillStyle = "rgba(0,0,20,.22)"; c.beginPath(); c.ellipse(-10, 2 + hop, 120, 10, 0, 0, TAU); c.fill();
      // Schwanz, Beine hinten, Körper, Beine vorn
      const sch = Math.sin(t * 8) * 16; rohr(c, q => { q.moveTo(-96, -78 + duck * 14); q.bezierCurveTo(-150, -80, -128 + sch, -150, -166 + sch, -176); }, 17, F);
      const bein = (bx, ph, hinten) => { const st = hat ? Math.sin(w + ph) * 40 : duck * (hinten ? -6 : 22), he = hat ? Math.max(0, Math.cos(w + ph)) * 16 : 0; rohr(c, q => { q.moveTo(bx, -48); q.quadraticCurveTo(bx + st * 0.2, -26, bx + st, -9 + hop * 0.5 - he); }, 19, hinten ? D : F); shape(c, ell(bx + st + 6, -7 + hop * 0.5 - he, 15, 9), "#fff", INK, 4); };
      bein(-72, 0.6, true); bein(46, 3.4, true);
      bei(c, -10, -66 + duck * 12, (hat ? Math.sin(w) * 0.07 : duck * -0.1) + po * 0.006, 1, () => blit(c, layer("gn-katze", -110, -56, 100, 56, q => {
        const leib = u => { u.moveTo(-92, -8); u.bezierCurveTo(-92, -52, -30, -44, 20, -42); u.bezierCurveTo(74, -46, 92, -20, 86, 8); u.bezierCurveTo(70, 46, -20, 32, -50, 40); u.bezierCurveTo(-86, 42, -94, 18, -92, -8); u.closePath(); };
        shape(q, leib, F, null); inside(q, leib, () => { q.fillStyle = "#fff"; q.beginPath(); q.ellipse(20, 44, 78, 20, 0, 0, TAU); q.fill(); q.beginPath(); for (const x0 of [-66, -36, -6, 24]) { q.moveTo(x0, -56); q.quadraticCurveTo(x0 + 12, -26, x0 + 4, -8); } strich(q, 11, D); }); shape(q, leib, null, INK, L + 1);
      })));
      bein(-50, 0, false); bein(66, 2.8, false);
      // Kopf; der Ball sitzt im Maul
      bei(c, 92 + duck * 12 + sprung * 16, -104 + duck * 34 + (hat ? Math.sin(w + 1) * 5 : 0), duck * 0.1, 1, () => {
        const groß = duck > 0.4;
        blit(c, layer("gn-katzkopf" + groß, -80, -80, 80, 60, q => {
          for (const f of [-1, 1]) { shape(q, poly([[f * 14, -44], [f * 46, -76], [f * 56, -20]]), F, INK, L); shape(q, poly([[f * 28, -44], [f * 42, -60], [f * 47, -30]]), "#ffc4c4", null); }
          shape(q, ell(0, -4, 60, 50), F, INK, L + 1); q.beginPath(); for (const x0 of [-14, 0, 14]) { q.moveTo(x0, -50); q.lineTo(x0 * 0.8, -32); } strich(q, 7, D);
          shape(q, ell(10, 20, 30, 20), "#fff", null);
          for (const x0 of [-20, 32]) { shape(q, ell(x0, -10, 15, 17), "#d8ff6a", INK, 4); shape(q, ell(x0 + 3, -9, groß ? 10 : 5, 13), INK, null); shape(q, ell(x0 + 6, -14, 3.5), "#fff", null); }
          shape(q, poly([[4, 8], [18, 8], [11, 16]]), "#ff7d9c", INK, 3); q.beginPath(); for (const f of [-1, 1]) for (const y0 of [10, 20]) { q.moveTo(10 + f * 30, y0); q.lineTo(10 + f * 62, y0 + (y0 - 14)); } strich(q, 3, INK);
        }));
        if (hat) { drawBall(c, s.skin, 34, 36, 30, 0.4); shape(c, q => { q.moveTo(4, 18); q.quadraticCurveTo(26, 4, 52, 18); q.quadraticCurveTo(30, 24, 4, 18); }, "#fff", INK, 4); shape(c, q => { for (const x0 of [16, 38]) { q.moveTo(x0 - 5, 18); q.lineTo(x0, 30); q.lineTo(x0 + 6, 18); } }, "#fff", INK, 2.5); }
      });
    });
  },
};
