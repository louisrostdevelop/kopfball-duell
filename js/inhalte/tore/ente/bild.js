// Schiedsrichter-Ente: watschelt herein, pfeift mit dicken Backen und zückt die goldene Karte
import { auge, aus, back, bei, blit, box, COL, einmal, ell, ENDE, eo, feld, frei, INK, inside, layer, mix, shape, smooth, star, staub, strich, TAU } from "../../zeichnen.js";

const L = 5;   // Kontur

export default {
  dur: ENDE, still: 1.2, hoch: 306,
  start(s) { s.X = frei(s, [300, 200, 400, 480], 110); },
  front(c, s, a) {
    const t = s.t, k = eo(t / 0.55), geht = t < 0.55, x = mix(-190, s.X, k), wat = geht ? Math.sin(t * 21) : 0, pf = smooth((t - 0.56) / 0.08) * (1 - smooth((t - 0.92) / 0.08)), karte = back((t - 0.92) / 0.2), weg = aus(s, 0.18);
    einmal(s, "tritt", 0.5, () => staub(s, a, s.X, 70, 8));
    feld(c, s, () => {
      c.translate(x, 0); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 2, 92 * weg, 11, 0, 0, TAU); c.fill();
      for (const f of [-1, 1]) { const h = geht ? Math.max(0, Math.sin(t * 21 + (f > 0 ? Math.PI : 0))) * 20 : 0; bei(c, f * 30 + 10, -h, 0, weg, () => shape(c, q => { q.moveTo(-14, -34); q.lineTo(2, -34); q.lineTo(4, -14); q.quadraticCurveTo(40, -14, 42, 0); q.lineTo(-22, 0); q.quadraticCurveTo(-20, -10, -12, -14); q.closePath(); }, "#ff9a1f", INK, L)); }
      c.rotate(wat * 0.09); c.scale(weg * (1 + pf * 0.03), weg * (1 - Math.abs(wat) * 0.03 + pf * 0.03));
      // Flügel mit der Karte (hinter dem Körper) und Körper mit Trikot
      if (karte > 0.02) bei(c, 44, -120, -0.25, 1, () => {
        bei(c, 70 * karte, -104 * karte, 0.18, Math.min(1, karte), () => { shape(c, box(-30, -84, 60, 84, 8), COL.gold, INK, L); shape(c, star(0, -43, 10, 23), "#fff", INK, 3.5); });
        shape(c, q => { q.moveTo(-26, 26); q.quadraticCurveTo(20 * karte, -20, 50 * karte, -118 * karte); q.quadraticCurveTo(92 * karte, -112 * karte, 82 * karte, -84 * karte); q.quadraticCurveTo(66, 10, 6, 52); q.closePath(); }, "#fff", INK, L);
      });
      blit(c, layer("gn-ente", -130, -225, 110, -10, q => {
        shape(q, u => { u.moveTo(-64, -96); u.quadraticCurveTo(-112, -128, -122, -98); u.quadraticCurveTo(-112, -60, -62, -44); }, "#fff", INK, L);
        const rumpf = u => { u.moveTo(-34, -166); u.bezierCurveTo(-100, -120, -92, -28, -8, -26); u.bezierCurveTo(86, -26, 88, -112, 40, -166); u.closePath(); };
        shape(q, rumpf, "#fff", null); inside(q, rumpf, () => { q.fillStyle = INK; for (let x0 = -84; x0 < 90; x0 += 36) q.fillRect(x0, -190, 17, 132); q.fillStyle = "#1b2550"; q.fillRect(-110, -62, 220, 50); }); shape(q, rumpf, null, INK, L + 1);
        shape(q, box(-34, -128, 30, 32, 4), "#fff", INK, 3); shape(q, star(-19, -112, 4.5, 10), "#ff5a4f", null);
      }));
      bei(c, 6, -168, pf * -0.12 + wat * 0.05, 1, () => {
        blit(c, layer("gn-entkopf", -80, -120, 130, 40, q => {
          shape(q, u => { u.moveTo(-14, -94); u.quadraticCurveTo(-34, -120, -8, -112); u.quadraticCurveTo(-4, -122, 14, -98); }, "#fff", INK, 4);
          shape(q, ell(4, -44, 62, 57), "#fff", INK, L + 1); shape(q, ell(18, -20, 34, 12), "rgba(255,120,120,.35)", null);
          auge(q, 26, -58, 15); q.beginPath(); q.moveTo(8, -88); q.lineTo(44, -80); strich(q, 8, INK);
          shape(q, u => { u.moveTo(50, -46); u.quadraticCurveTo(96, -58, 112, -34); u.quadraticCurveTo(90, -14, 48, -18); u.closePath(); }, "#ff9a1f", INK, L); q.beginPath(); q.moveTo(54, -32); q.lineTo(104, -34); strich(q, 4, INK);
        }));
        if (pf > 0.05) shape(c, ell(40, -14, 24 * pf, 19 * pf), "#fff", INK, 4);
        // Trillerpfeife
        bei(c, 116, -30, 0, 1 + pf * 0.15, () => { shape(c, q => { q.moveTo(-10, -9); q.lineTo(26, -9); q.arc(24, 6, 15, -1.4, 2.6); q.lineTo(-10, 4); q.closePath(); }, "#ff5a4f", INK, 4); shape(c, ell(24, 6, 5), "#fff", INK, 3); });
        if (pf > 0.1) { c.beginPath(); const w = a.calm ? 0 : Math.sin(t * 17) * 4; for (const q of [-0.62, -0.12, 0.38]) { c.moveTo(152 + Math.cos(q) * 14, -30 + Math.sin(q) * 14); c.lineTo(152 + Math.cos(q) * (62 + w), -30 + Math.sin(q) * (62 + w)); } strich(c, 15, INK); strich(c, 7, "#fff"); }
      });
    });
  },
};
