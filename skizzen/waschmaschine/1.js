// Schleudergang 1 „Flauschkugel“: die Maschine kracht über den Gegner, hüpft bebend übers Feld, PLING, und heraus platzt eine
// Flauschkugel, größer als die Maschine, aus der er grummelig herausschaut
import { COL, INK, TAU, at, aus, auge, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, glow, inside, layer, mix, rohr, shade, shape, smooth, star, staub, strich } from "/skizzen/h.js";
import { blase, feldX, pling, schaum, schuh, trommel, tuer, versteckt } from "./teile.js";

export const react = { wmweg: versteckt };
const R = 72, AUF = 0.74;
const flausch = (n, rx, ry, r) => Array.from({ length: n }, (_, i) => { const u = i / n * TAU; return [Math.cos(u) * rx, Math.sin(u) * ry, r * (i % 2 ? 1 : 0.84)]; });
export default {
  dur: 1.6, still: 1.12, hoch: 335, react: { opp: ["wmweg", 0.17] },
  // zu: Ort, an dem sie aufgeht; die Kugel (zu + 158) möglichst frei vom Schützen und nah am Fundort
  start(s) { const o = feldX(s, 1 - s.i), m = feldX(s, s.i), frei = x => Math.max(0, 215 - Math.abs(x + 158 - m)) * 3 + Math.abs(x - o); s.X = clamp(o, 230, 830); s.zu = [300, 400, 500, 600, 700].reduce((b, x) => (frei(x) < frei(b) ? x : b)); },
  back(c, s, a) {
    const t = s.t, fall = Math.min(1, t / 0.18) ** 2, weg = aus(s, 0.2), auf = back((t - AUF) / 0.16);
    einmal(s, "rums", 0.18, () => { a.shake(18); staub(s, a, s.X, 150, 14); });
    einmal(s, "plopp", AUF + 0.04, () => { a.shake(14); staub(s, a, s.zu + 160, 160, 10, "rgba(255,255,255,.8)"); });
    // Drei Hüpfer, jeder höher; dazwischen gestaucht
    const h = clamp((t - 0.24) / 0.48, 0, 1), hz = h * 3, ph = hz % 1, akt = t > 0.24 && h < 1, hop = akt ? Math.sin(ph * Math.PI) * (24 + 15 * Math.floor(hz)) : 0;
    const X = mix(s.X, s.zu - 110, smooth(h)), sq = akt ? (hop < 8 ? 0.1 : -0.05) : t > 0.18 && t < 0.24 ? 0.12 : t > AUF ? 0.1 * Math.exp(-(t - AUF) * 9) * Math.sin((t - AUF) * 40) : 0;
    const kipp = akt ? (Math.floor(hz) % 2 ? 1 : -1) * 0.11 * Math.sin(ph * Math.PI) + Math.sin(t * 46) * 0.012 : 0;
    feld(c, s, () => {
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(X, 3, 120 * weg * fall, 12, 0, 0, TAU); c.fill();
      at(c, X, -hop - 560 * (1 - fall), kipp, weg * (1 + sq), () => {
        blit(c, layer("wm1-korpus" + s.col, -130, -260, 130, 6, k => {
          for (const x of [-78, 78]) shape(k, box(x - 20, -20, 40, 22, 7), "#4b5878", INK, 5);
          shape(k, box(-112, -248, 224, 234, 26), "#f4f8ff", INK, 7); inside(k, box(-109, -245, 218, 228, 23), () => { k.fillStyle = "#c5d3ea"; k.fillRect(72, -250, 60, 250); k.fillRect(-120, -34, 240, 40); k.fillStyle = s.col; k.fillRect(-120, -250, 240, 66); k.fillStyle = "rgba(255,255,255,.35)"; k.fillRect(-120, -246, 240, 10); });
          k.beginPath(); k.moveTo(-110, -184); k.lineTo(110, -184); strich(k, 5, INK); shape(k, box(56, -226, 40, 22, 6), "#fff", INK, 4);
        }));
        // Augen im Bedienfeld: rollen beim Schleudern, staunen danach
        for (const x of [-62, -14]) { if (t < AUF && t > 0.24) { shape(c, ell(x, -215, 19, 21), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x + Math.cos(t * 26) * 8, -215 + Math.sin(t * 26) * 9, 8, 0, TAU); c.fill(); } else auge(c, x, -215, 20, 0.42); }
        at(c, 0, -100, 0, 1, () => {
          const w = h * h * 6 + h * 8; trommel(c, s, R, w, { kopf: t < AUF + 0.03 ? 40 : 0, wasser: t < AUF ? 1 : 0 });
          tuer(c, R, t > AUF ? auf : 0, "#aebfdd");
        });
        pling(c, 0, -240, 40, (t - AUF + 0.04) / 0.22);
      }, weg * (1 - sq));
      // Flauschkugel
      const k = t < AUF + 0.03 ? 0 : back((t - AUF - 0.03) / 0.2), v = eo((t - AUF - 0.03) / 0.17); if (k <= 0) return;
      const wab = a.calm ? 0 : Math.sin((t - AUF) * 34) * 0.07 * Math.exp(-(t - AUF - 0.1) * 6), x = mix(X, X + 268, v), y = mix(-100, -164 * weg, v) - Math.sin(v * Math.PI) * 24;
      if (a.hi) glow(c, x, y, 230, "255,255,255", 0.45);
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, 3, 110 * k * weg, 12, 0, 0, TAU); c.fill();
      if (v > 0.9) for (const f of [-1, 1]) at(c, x + f * 34 - 6, 0, 0, weg, () => schuh(c, s.i ? COL.p1 : COL.p2));
      at(c, x, y, 0, k * weg * (1 + wab), () => {
        blit(c, layer("wm1-flausch", -172, -166, 172, 166, q => {
          schaum(q, [...flausch(15, 118, 100, 33), [0, 0, 108]], 12);
          q.fillStyle = "#ffd3ea"; q.beginPath(); for (const [x0, y0, r] of flausch(15, 118, 100, 24)) if (y0 > 10) { q.moveTo(x0 + r, y0 + 5); q.arc(x0, y0 + 5, r, 0, TAU); } q.fill();
          q.fillStyle = "#fff"; q.beginPath(); for (const [x0, y0, r] of flausch(13, 92, 78, 30)) { q.moveTo(x0 + r, y0); q.arc(x0, y0, r, 0, TAU); } q.fill();
          q.beginPath(); for (const [x0, y0, u] of [[-104, -52, 2.6], [-62, -104, 3.4], [58, -106, 4.4], [106, -48, 5], [116, 34, 5.6], [-118, 30, 2.2]]) { q.moveTo(x0 + Math.cos(u) * 17, y0 + Math.sin(u) * 17); q.arc(x0, y0, 17, u, u + 2); } strich(q, 5, "#f3a9d0");
        }));
        drawHead(c, s.gegner, 0, 2, 68, { dir: 1, mood: "angry", look: 0, t });
        // Flauschkragen vor dem Kinn und Pony davor
        blit(c, layer("wm1-kragen", -110, -90, 110, 120, q => { schaum(q, [[-74, 52, 25], [-42, 76, 27], [0, 86, 29], [42, 76, 27], [74, 52, 25]], 9); q.fillStyle = "#fff"; q.fillRect(-60, 80, 120, 26); }));
        at(c, 52, -118, 0.3, 1.1, () => { shape(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(-46, -36, -44, 2); q.quadraticCurveTo(-42, 32, 0, 0); q.quadraticCurveTo(46, -36, 44, 2); q.quadraticCurveTo(42, 32, 0, 0); }, "#ff5fa8", INK, 5); shape(c, ell(0, 0, 10), "#ff9ccb", INK, 4); });
      }, k * weg * (1 - wab));
      // Glanzsterne und Seifenblasen
      const b = eo((t - AUF - 0.12) / 0.3); for (const [dx, dy, r, p] of [[-190, -120, 17, 0], [176, -30, 22, 2], [196, -110, 14, 4], [-178, 40, 13, 1], [160, 70, 12, 3]]) blase(c, x + dx * (0.5 + b * 0.5) + Math.sin(t * 5 + p) * 6, Math.max(-318, y + dy - (a.calm ? 0 : (t - AUF) * 36)), r * b * weg + 0.01);
      for (const [dx, dy, g] of [[-146, -104, 34], [160, -84, 28], [150, 76, 24]]) { const u = b * (0.75 + 0.25 * Math.sin(t * 9 + dx)) * weg; if (u > 0.05) shape(c, star(x + dx, y + dy, g * 0.26 * u, g * u, 4), "#fff6a0", INK, 4); }
    });
  },
};
