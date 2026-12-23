// Klopapier 2 „Karussell“: die Rolle saust um den Riesenkopf des Gegners, bis nur noch die Augen gucken; oben landet die leere Pappe wie ein Hütchen
import { TAU, INK, at, aus, back, drawHead, einmal, eo, feld, frei, mix, rohr, shape, smooth, staub, strich, clamp, ell, glow } from "/skizzen/h.js";
import { react } from "./1.js";
import { bahn, pappe, rolle, schleife, wickel, PAPIER } from "./teile.js";
const VON = 0.26, BIS = 0.8, RK = 98, Y = -122;
const lage = s => { const k = clamp((s.t - VON) / (BIS - VON), 0, 1), w = Math.PI * 0.5 + k * TAU * 2.5; return { k, w, x: Math.cos(w) * -205, vorn: Math.sin(w) > 0, y: mix(-60, -200, k) + Math.sin(w) * 22, R: mix(72, 40, k) }; };
function kreis(c, s, vorn) {
  const p = lage(s); if (s.t < VON || s.t >= BIS) return;
  // Papierspur: letzte halbe Runde hinter der Rolle
  let an = false; const n = 16, pts = []; for (let i = 0; i <= n; i++) { const k = Math.max(0, p.k - (n - i) * 0.0135), w = Math.PI * 0.5 + k * TAU * 2.5; pts.push([Math.cos(w) * -205, mix(-60, -200, k) + Math.sin(w) * 22, Math.sin(w) > 0]); }
  const zieh = q => { an = false; pts.forEach(([x, y, v]) => { if (v !== vorn) { an = false; return; } if (an) q.lineTo(x, y); else q.moveTo(x, y); an = true; }); };
  bahn(c, zieh, 34); if (p.vorn === vorn) at(c, p.x, p.y, 0, vorn ? 1.1 : 0.85, () => rolle(c, p.R, s.t * 22, { blick: 0.3, tiefe: 0.7 }));
}
const da = s => back(s.t / 0.26) * aus(s, 0.2);
export { react };
export default {
  dur: 1.6, still: 1.15, hoch: 372, react: { opp: ["klomumie", 0.78] },
  start(s, a) { s.X = frei(s, [860, 900, 820, 950, 170], 190); a.shake(8); },
  back(c, s) { feld(c, s, () => { c.translate(s.X, 0); kreis(c, s, false); }); },
  front(c, s, a) {
    const t = s.t, d = da(s), p = lage(s), n = t - BIS, zug = n > 0 ? Math.sin(clamp(n / 0.16, 0, 1) * Math.PI) : 0, hop = n > 0.3 && !a.calm ? Math.abs(Math.sin((n - 0.3) * 13)) * 9 : 0, wa = a.calm ? 0 : n < 0 && t > VON ? Math.sin(t * 38) * 0.05 : n > 0.16 ? Math.sin(n * 11) * 0.05 : 0;
    einmal(s, "zu", BIS + 0.1, () => { a.shake(14); staub(s, a, s.X, 120, 10); });
    if (d < 0.03) return;
    feld(c, s, () => {
      c.translate(s.X, 0); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 6, 120 * d, 13, 0, 0, TAU); c.fill();
      c.save(); c.scale(d * (1 + zug * 0.1), d * (1 - zug * 0.13)); c.translate(0, -hop); c.rotate(wa);
      // Schuhe
      for (const f of [-1, 1]) at(c, f * 42, 0, 0, 1, () => { shape(c, q => { q.moveTo(-26, -34); q.lineTo(12, -34); q.quadraticCurveTo(16, -22, 40, -18); q.quadraticCurveTo(48, -2, 38, 0); q.lineTo(-28, 0); q.closePath(); }, s.i ? "#ff7a1c" : "#26b8e8", INK, 5); c.beginPath(); c.moveTo(-26, -5); c.lineTo(40, -5); strich(c, 7, "#fff"); });
      drawHead(c, s.gegner, 0, Y, RK, { dir: 1, mood: "sad", look: n > 0.14 ? -1.35 : a.calm ? -1.35 : p.w, t });
      c.translate(0, Y); wickel(c, RK, (t - VON - 0.06) / (BIS - VON - 0.08));
      if (n > 0) {
        // loses Ende zappelt seitlich, Schleife ploppt auf
        bahn(c, q => { q.moveTo(-88, 60); q.quadraticCurveTo(-140, 40, -150, 84 + Math.sin(t * 12) * 8); q.quadraticCurveTo(-158, 118, -196, 100 + Math.sin(t * 12 + 1) * 10); }, 28);
        at(c, 0, -RK * 1.06, 0, 1, () => {
          const f = Math.min(1, n / 0.1), kipp = a.calm ? 0.1 : Math.sin(n * 15) * 0.22 * Math.max(0.35, 1 - n * 1.6);
          at(c, 0, mix(-70, 10, f * f), kipp, 1, () => pappe(c, 92, 34, { beine: 0, blick: n > 0.3 ? -0.05 : 0.4, augen: 1.25 }));
          at(c, 0, 8, 0, 1, () => schleife(c, 47, s.col, back((n - 0.08) / 0.16)));
        });
      }
      c.restore(); kreis(c, s, true);
    });
  },
};
