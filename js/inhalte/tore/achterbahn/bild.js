// Achterbahn: aus dem Tor in den Looping; vorn der Torschütze, dahinter der Ball, hinten der Gegner
import { aus, back, bei, blit, clamp, COL, drawBall, drawHead, ell, ENDE, feld, INK, layer, mix, rohr, shape, staub, strich, TAU } from "../../zeichnen.js";

const L = 5;   // Kontur
let pts = null;   // Strecke, einmal ausgerechnet

function bahn() {
  if (pts) return pts;
  const p = [], R = 142, y0 = -34; for (let x = -160; x < 300; x += 12) p.push([x, y0]);
  for (let k = 0; k <= 54; k++) { const a = k / 54 * TAU; p.push([300 + Math.sin(a) * R + k / 54 * 90, y0 - R + Math.cos(a) * R]); }
  for (let k = 1; k <= 80; k++) p.push([390 + k * 12, y0 - 62 * (1 - Math.cos(clamp((k - 8) / 50, 0, 1) * TAU)) ]);
  let d = 0; const l = p.map(([x, y], k) => { if (k) d += Math.hypot(x - p[k - 1][0], y - p[k - 1][1]); return { x, y, d }; }); l.ges = d;
  pts = l; return l;
}
function ort(d) { const l = bahn(); let i = 1; while (i < l.length - 1 && l[i].d < d) i++; const a = l[i - 1], b = l[i], q = (d - a.d) / (b.d - a.d); return { x: mix(a.x, b.x, q), y: mix(a.y, b.y, q), r: Math.atan2(b.y - a.y, b.x - a.x) }; }

export default {
  dur: ENDE, still: 1.02, hoch: 335, ball: true,
  start(s, a) { a.shake(10); staub(s, a, 420, 420, 18); },
  back(c, s) {
    const l = bahn(), auf = back(s.t / 0.32) * aus(s); if (auf < 0.09) return;
    feld(c, s, () => {
      c.scale(1, auf);
      blit(c, layer("gn-bahn" + s.col, -170, -350, 1370, 10, k => {
        const steg = x => { const y = l.filter(p => Math.abs(p.x - x) < 9).reduce((m, p) => Math.max(m, p.y), -999); rohr(k, q => { q.moveTo(x, y); q.lineTo(x, 0); }, 8, "#dfe6f2"); };
        for (let x = -60; x < 1300; x += 120) steg(x);
        rohr(k, q => { q.moveTo(345, -308); q.lineTo(238, 0); q.moveTo(345, -308); q.lineTo(452, 0); }, 9, "#c3cde0");
        const zieh = q => l.forEach((p, i) => (i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y)));
        k.beginPath(); zieh(k); strich(k, 27, INK); strich(k, 19, s.col); k.setLineDash([5, 13]); k.lineCap = "butt"; strich(k, 19, INK); k.setLineDash([]); k.lineCap = "round"; strich(k, 7, "#fff");
      }));
    });
  },
  // Der Zug fährt vor den Spielern vorbei, damit er im Looping immer zu sehen ist
  front(c, s, a) {
    const l = bahn(), auf = back(s.t / 0.32) * aus(s); if (auf < 0.09 || s.t < 0.2) return;
    const zug = 40 + (l.ges + 60) * Math.max(0, (s.t - 0.26) / 1.24) ** 1.12;
    feld(c, s, () => {
      c.scale(1, auf);
      for (const n of [2, 1, 0]) {
        const p = ort(Math.max(0, zug - n * 98)); if (p.x < -110) continue;
        bei(c, p.x, p.y, p.r, 1, () => {
          c.translate(0, -12);
          if (n === 1) drawBall(c, s.skin, 2, -62, 30, -s.t * 4);
          else {
            if (!n) rohr(c, q => { q.moveTo(-30, -52); q.lineTo(-46, -112); q.moveTo(30, -52); q.lineTo(46, -112); }, 9, "#fff");
            drawHead(c, n ? s.gegner : s.ch, 0, -70, 40, { dir: 1, mood: n ? "sad" : "happy", look: 0, t: s.t });
          }
          blit(c, layer("gn-wagen" + s.col + !n, -60, -60, 70, 20, k => {
            shape(k, q => { q.moveTo(-46, -46); q.quadraticCurveTo(-52, 0, -36, 2); q.lineTo(38, 2); q.quadraticCurveTo(n ? 46 : 66, -8, n ? 46 : 44, -46); q.quadraticCurveTo(0, -32, -46, -46); }, n ? "#fff" : COL.gold, INK, L);
            shape(k, q => { q.moveTo(-46, -24); q.lineTo(48, -24); q.lineTo(44, -10); q.lineTo(-44, -10); }, s.col, INK, 3);
            for (const x of [-24, 24]) shape(k, ell(x, 4, 10), "#dfe6f2", INK, 4);
          }));
        });
      }
      if (!a.calm && s.t > 0.35 && a.hi) { const p = ort(Math.max(0, zug - 260)); c.beginPath(); for (let k = 0; k < 4; k++) { const q = ort(Math.max(0, zug - 260 - k * 26)); c.moveTo(p.x + (q.x - p.x) - 16, q.y - 30 - k * 14); c.lineTo(q.x - 70, q.y - 30 - k * 14); } c.globalAlpha *= 0.7; strich(c, 5, "#fff"); }
    });
  },
};
