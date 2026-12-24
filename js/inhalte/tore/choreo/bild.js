// Choreo der Fans: riesiges Banner mit dem Torschützen geht hoch, vorn springen die Fans mit Schals und Rauchfackeln
import { aus, bei, blit, box, COL, drawHead, ell, ENDE, eo, feld, frei, INK, inside, layer, rand, rng, rohr, shade, shape, star, strich, TAU, welt } from "../../zeichnen.js";

const L = 5;   // Kontur

export default {
  dur: ENDE, still: 1, hoch: 308,
  start(s, a) { s.X = frei(s, [400, 340, 480, 560], 110); a.shake(6); },
  back(c, s, a) {
    const t = s.t, auf = eo((t - 0.08) / 0.34), weg = aus(s, 0.26), H = 288, k = Math.min(auf, weg); if (k < 0.02) return;
    const wel = a.calm ? 0 : Math.sin(t * 5) * 5;
    feld(c, s, () => {
      c.translate(s.X, 0);
      for (const f of [-1, 1]) rohr(c, q => { q.moveTo(f * 318, 0); q.lineTo(f * 318, -H * k - 16); }, 11, "#e8c170");
      inside(c, q => q.rect(-340, -H * k - 80, 680, H * k + 80), () => {   // Platz für hohe Köpfe (Brezel)
        c.translate(0, H * (1 - k)); const w = 316, ob = -H - 6, un = -26;
        const tuch = q => { q.moveTo(-w, ob); q.quadraticCurveTo(-w / 2, ob + 16 + wel, 0, ob + 8); q.quadraticCurveTo(w / 2, ob - wel, w, ob); q.lineTo(w, un); q.quadraticCurveTo(w / 2, un + 14 + wel, 0, un + 4); q.quadraticCurveTo(-w / 2, un - wel, -w, un); q.closePath(); };
        inside(c, tuch, () => {
          blit(c, layer("gn-tuch" + s.col, -330, -345, 330, 0, q => {
            q.fillStyle = s.col; q.fillRect(-330, -345, 660, 345); q.fillStyle = "#fff"; q.beginPath(); for (let i = 0; i < 12; i++) { const u = i / 12 * TAU; q.moveTo(0, -156); q.lineTo(Math.cos(u) * 460, -156 + Math.sin(u) * 460); q.lineTo(Math.cos(u + 0.26) * 460, -156 + Math.sin(u + 0.26) * 460); } q.fill();
            shape(q, ell(0, -156, 134), INK, null); shape(q, ell(0, -156, 125), COL.gold, null); shape(q, ell(0, -156, 111), shade(s.col, -0.35), null);
            for (const f of [-1, 1]) for (const [x, y, r] of [[226, -218, 40], [250, -96, 30]]) shape(q, star(f * x, y, r * 0.45, r), COL.gold, INK, L);
          }));
        });
        shape(c, tuch, null, INK, L + 2);
        bei(c, 0, -148, a.calm ? 0 : Math.sin(t * 6) * 0.05, 1, () => drawHead(c, s.ch, 0, 0, 94, { dir: 1, mood: "happy", look: 0, t }));
      });
    });
  },
  front(c, s, a) {
    const t = s.t, k = eo((t - 0.05) / 0.25) * aus(s, 0.26); if (k < 0.02) return;
    feld(c, s, () => {
      const r = rng(9);
      for (let i = 0; i < 15; i++) {
        const x = -100 + i * 104 + r(-12, 12), hop = a.calm ? 0 : Math.abs(Math.sin(t * 8.5 + i * 1.9)) * 26, y = 126 - 74 * k - hop, n = i % 4, f = i % 3 ? s.col : "#fff", haut = ["#f1c08c", "#8a5a3a", "#ffd9b0", "#b97a4c"][n];
        bei(c, x, y, 0, 1, () => {
          const u = a.calm ? 0 : Math.sin(t * 8.5 + i) * 10;
          if (n === 1) { rohr(c, q => { q.moveTo(-26, 30); q.lineTo(-44, -46); q.moveTo(26, 30); q.lineTo(44, -46); }, 11, haut); shape(c, q => { q.moveTo(-56, -62); q.quadraticCurveTo(0, -44 + u, 56, -62); q.lineTo(56, -38); q.quadraticCurveTo(0, -20 + u, -56, -38); q.closePath(); }, s.col, INK, 4); c.beginPath(); for (const v of [-34, 0, 34]) { c.moveTo(v, -55 + (v ? 0 : 3)); c.lineTo(v, -31 + (v ? 0 : 3)); } strich(c, 9, "#fff"); }
          else if (n === 3) { rohr(c, q => { q.moveTo(22, 30); q.lineTo(38 + u * 0.4, -48); }, 11, haut); rohr(c, q => { q.moveTo(38 + u * 0.4, -44); q.lineTo(42 + u * 0.5, -74); }, 8, "#ff5a4f"); if (!a.calm && t < 1.35 && Math.random() < (a.hi ? 0.8 : 0.4)) { const p = welt(s, x + 42, y - 80); a.P({ type: "dot", ...p, vx: rand(-120, 120), vy: rand(-300, -100), g: 600, life: rand(0.35, 0.6), size: rand(3, 7), col: Math.random() < 0.5 ? COL.gold : s.col }); } }
          else rohr(c, q => { q.moveTo(-24, 30); q.lineTo(-38 - u * 0.4, -40); q.moveTo(24, 30); q.lineTo(38 + u * 0.4, -40); }, 11, haut);
          shape(c, box(-32, 20, 64, 90, 20), f, INK, L); shape(c, ell(0, 0, 25), haut, INK, L); shape(c, q => { q.arc(0, -3, 25, Math.PI, TAU); q.closePath(); }, i % 2 ? INK : s.col, INK, 4);
        });
      }
    });
  },
};
