// Streetball: Basketball vom Freiplatz, Orange und Violett im Wechsel; Treffer mit Knall-Zacken, Spur aus zwei Farbbahnen und Staub
import { INK, ballBand, ballLinien, ballPunkte, circ, hash, lin, poly, shape, strich, trefferKranz } from "../../zeichnen.js";

const ORANGE = "#ff7a1a", VIOLETT = "#6a2bd9", zacke = poly([[-0.55, 0.9], [0, -1.4], [0.55, 0.9]]);
const NOPPEN = Array.from({ length: 44 }, (_, i) => { const w = i * 2.4, d = Math.sqrt((i + 0.5) / 44) * 0.96; return [Math.cos(w) * d, Math.sin(w) * d]; });
/** Seitennähte: Kreisbögen, die in die Kugel schneiden */
const bogen = d => c => c.arc(d * 1.32, 0, 0.95, 0, Math.PI * 2);

export default {
  shade: 0.6,
  draw(c, r, s) {
    c.save(); c.rotate(s.a + 0.35); c.scale(r, r);
    for (const [x, y, o] of [[-1, -1, 1], [0, -1, 0], [-1, 0, 0], [0, 0, 1]]) { c.fillStyle = o ? ORANGE : VIOLETT; c.fillRect(x, y, 1, 1); }
    for (const d of [-1, 1]) { c.save(); c.beginPath(); bogen(d)(c); c.clip(); for (const y of [-1, 0]) { c.fillStyle = (d > 0) === (y < 0) ? ORANGE : VIOLETT; c.fillRect(d > 0 ? 0 : -1, y, 1, 1); } c.restore(); }
    c.fillStyle = "rgba(10,18,48,.22)"; c.beginPath(); for (const [x, y] of NOPPEN) { c.moveTo(x + 0.028, y); c.arc(x, y, 0.028, 0, Math.PI * 2); } c.fill();
    c.beginPath(); c.moveTo(-1, 0); c.lineTo(1, 0); c.moveTo(0, -1); c.lineTo(0, 1); strich(c, 0.1, INK);
    for (const d of [-1, 1]) { c.beginPath(); bogen(d)(c); strich(c, 0.1, INK); }
    c.restore();
  },
  over(c, r, s) { trefferKranz(c, r, s, 8, i => { shape(c, zacke, "#fff", "#fff", 0.6); shape(c, zacke, i % 2 ? "#ffd23a" : ORANGE, INK, 0.2); }, { dreh: 0, weit: 0.4, gross: 0.22 }); },
  trail(c, pts, r) {
    ballPunkte(pts, 3, (p, u) => { const x = p.x + (hash(p.id * 3) - 0.5) * r, y = p.y + r * 0.5, z = r * (0.3 + 0.6 * u); c.fillStyle = lin(c, y - z, y + z, [[0, `rgba(255,236,205,${0.6 * p.k * (1 - u)})`], [1, "rgba(255,236,205,0)"]]); circ(c, x, y, z); c.fill(); });
    ballBand(c, pts, u => r * 1.35 * (1 - u), (u, p) => `rgba(106,43,217,${0.85 * p.k * (1 - u)})`);
    ballBand(c, pts, u => r * 0.7 * (1 - u), (u, p) => `rgba(255,122,26,${p.k * (1 - u)})`);
    ballLinien(c, pts, r, [0], () => "#fff0be", (u, p) => r * 0.16 * p.k * (1 - u));
  },
};
