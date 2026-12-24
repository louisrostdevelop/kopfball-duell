// Tiger: lauernder Blick aus schmalen Augen; Treffer: er brüllt, Krallenhiebe schlagen heraus, Spur aus drei Krallenstreifen
import { INK, ballBlick, ballLinien, bei, circ, ell, inside, poly, shape, trefferKranz, trefferStoss } from "../../zeichnen.js";

const STREIFEN = [[[-0.1, -1.1], [0.1, -1.1], [0, -0.42]], ...[-1, 1].flatMap(d => [
  [[0.24, -1.1], [0.48, -1], [0.2, -0.56]], [[0.98, -0.62], [1.1, -0.34], [0.6, -0.42]], [[1.1, -0.12], [1.1, 0.14], [0.62, 0.03]], [[1.1, 0.34], [0.96, 0.62], [0.62, 0.32]], [[0.72, 0.96], [0.44, 1.1], [0.42, 0.72]],
].map(p => p.map(([x, y]) => [x * d, y])))];
const auge = c => { c.moveTo(0.12, 0.04); c.quadraticCurveTo(0.3, -0.3, 0.7, -0.32); c.quadraticCurveTo(0.62, 0.06, 0.12, 0.04); c.closePath(); };
const hieb = c => { c.moveTo(0, -1.6); c.quadraticCurveTo(0.7, 0, 0, 1.6); c.quadraticCurveTo(0.15, 0, 0, -1.6); };

export default {
  shade: 0.5,
  draw(c, r, s) {
    const auf = trefferStoss(s), [lx] = ballBlick(s);
    c.fillStyle = "#ff8a12"; c.fillRect(-r, -r, 2 * r, 2 * r);
    bei(c, 0, 0, 0.05 * Math.sin(s.t * 1.6), r, () => {
      c.lineJoin = c.lineCap = "round";
      for (const d of [-1, 1]) { shape(c, ell(d * 0.27, 0.44 + 0.05 * auf, 0.36, 0.27), "#fff4dc", null); shape(c, ell(d * 0.44, -0.46, 0.24, 0.1, d * -0.4), "#fff4dc", null); }
      shape(c, ell(0, 0.78, 0.34, 0.24), "#fff4dc", null);
      for (const p of STREIFEN) shape(c, poly(p), INK, INK, 0.05);
      const mund = k => k.ellipse(0, 0.6 + 0.04 * auf, 0.36, 0.1 + 0.24 * auf, 0, 0, Math.PI * 2);
      shape(c, mund, "#8f0f2c", INK, 0.07);
      inside(c, mund, () => { shape(c, ell(0, 0.82 + 0.05 * auf, 0.22, 0.14), "#ff6f8d", null); });
      for (const d of [-1, 1]) shape(c, poly([[d * 0.12, 0.52 - 0.16 * auf], [d * 0.3, 0.52 - 0.12 * auf], [d * 0.22, 0.84 + 0.04 * auf]]), "#fff", INK, 0.045);
      shape(c, poly([[-0.17, 0.2], [0.17, 0.2], [0, 0.38]]), "#ff5f6d", INK, 0.08);
      for (const d of [-1, 1]) bei(c, 0, 0, 0, 1, () => {
        c.save(); c.scale(d, 1); shape(c, auge, "#eaff3d", INK, 0.13);
        inside(c, auge, () => { circ(c, 0.42 + lx * d * 0.06, -0.12, 0.17); c.fillStyle = "#38c728"; c.fill(); shape(c, ell(0.42 + lx * d * 0.06, -0.12, 0.055 + 0.05 * auf, 0.17), INK, null); circ(c, 0.36 + lx * d * 0.06, -0.18, 0.04); c.fillStyle = "#fff"; c.fill(); });
        shape(c, auge, null, INK, 0.07); c.restore();
      });
    });
  },
  over(c, r, s) { trefferKranz(c, r, s, 6, () => { shape(c, hieb, "#fff", "#fff", 0.6); shape(c, hieb, INK, INK, 0.12); }, { dreh: 0, weit: 0.45, gross: 0.24 }); },
  trail(c, pts, r) {
    const VERSATZ = [-0.6, 0, 0.6];
    ballLinien(c, pts, r, VERSATZ, () => INK, (u, p) => r * 0.46 * p.k * (1 - u));
    ballLinien(c, pts, r, VERSATZ, u => `rgb(255,${Math.round(190 - 90 * u)},30)`, (u, p) => r * 0.26 * p.k * (1 - u));
  },
};
