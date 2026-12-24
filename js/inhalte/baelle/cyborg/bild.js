// Cyborg: Stahlkopf mit Visier, dahinter sucht ein rotes Auge; Treffer: Alarm und fliegende Schrauben, Spur aus Laserstrahl und Pixeln
import { INK, ballBand, ballBlick, ballLinien, ballPunkte, bei, box, circ, ell, glow, hash, inside, lin, poly, shape, star, strich, trefferKranz, trefferStoss } from "../../zeichnen.js";

const VISIER = poly([[-0.9, -0.38], [0.9, -0.38], [0.8, 0.2], [0.26, 0.2], [0.12, 0.08], [-0.12, 0.08], [-0.26, 0.2], [-0.8, 0.2]]), MUTTER = star(0, 0, 0.94, 1.05, 6);

export default {
  shade: 0.5,
  draw(c, r, s) {
    const auf = trefferStoss(s), v = Math.hypot(s.vx, s.vy), x = v > 60 ? ballBlick(s)[0] * 0.42 : Math.sin(s.t * 1.9) * 0.5;
    bei(c, 0, 0, 0.04 * Math.sin(s.t * 1.4), r, () => {
      c.lineJoin = c.lineCap = "round";
      c.fillStyle = lin(c, -1, 1, [[0, "#dfe8f3"], [0.42, "#8fa2ba"], [0.6, "#5a6a82"], [1, "#28334a"]]); c.fillRect(-1, -1, 2, 2);
      // Stirnplatte, Wangen und Kieferplatte
      shape(c, poly([[-0.22, -1.1], [0.22, -1.1], [0.14, -0.38], [-0.14, -0.38]]), "#e3203a", INK, 0.06);
      c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 0.5, -0.9); c.lineTo(d * 0.44, -0.62); c.lineTo(d * 0.86, -0.48); c.moveTo(d * 0.86, 0.32); c.lineTo(d * 0.52, 0.42); c.lineTo(d * 0.46, 0.92); } strich(c, 0.055, INK);
      for (const d of [-1, 1]) shape(c, ell(d * 0.66, 0.56, 0.07, 0.07), "#f3f7fc", INK, 0.04);
      shape(c, VISIER, "#0b0711", INK, 0.1);
      inside(c, VISIER, () => {
        glow(c, x, -0.1, 0.62, "255,30,40", 0.75 + 0.25 * auf); circ(c, x, -0.1, 0.2 + 0.06 * auf); c.fillStyle = "#ff2b32"; c.fill(); circ(c, x, -0.1, 0.1 + 0.05 * auf); c.fillStyle = "#fff2c9"; c.fill();
        shape(c, poly([[-0.7, -0.4], [-0.5, -0.4], [-0.68, 0.22], [-0.88, 0.22]]), "rgba(255,255,255,.16)", null);
      });
      shape(c, VISIER, null, "#ff5a5f", 0.03);
      shape(c, box(-0.36, 0.4, 0.72, 0.36 + 0.06 * auf, 0.08), "#10131d", INK, 0.07);
      c.beginPath(); for (const q of [-0.18, 0, 0.18]) { c.moveTo(q, 0.46); c.lineTo(q, 0.7); } strich(c, 0.07, auf > 0.3 ? "#ff5a5f" : "#8fa2ba");
    });
  },
  over(c, r, s) { trefferKranz(c, r, s, 5, i => { shape(c, MUTTER, "#fff", "#fff", 0.7); shape(c, MUTTER, i % 2 ? "#ff3a44" : "#b9c8da", INK, 0.26); shape(c, ell(0, 0, 0.36, 0.36), INK, null); }, { weit: 0.7, gross: 0.2 }); },
  trail(c, pts, r) {
    ballBand(c, pts, u => r * 1.1 * (1 - u * 0.8), (u, p) => `rgba(255,30,50,${0.38 * p.k * (1 - u)})`);
    ballLinien(c, pts, r, [0], () => "#ff2b32", (u, p) => r * 0.46 * p.k * (1 - u)); ballLinien(c, pts, r, [0], () => "#fff0dc", (u, p) => r * 0.18 * p.k * (1 - u));
    ballPunkte(pts, 1, (p, u) => { const z = r * (0.12 + 0.16 * hash(p.id * 7)); c.fillStyle = `rgba(${p.id % 2 ? "255,90,95" : "200,215,235"},${0.95 * p.k * (1 - u)})`; c.fillRect(p.x + (hash(p.id * 3) - 0.5) * r * 1.9 - z / 2, p.y + (hash(p.id * 5) - 0.5) * r * 1.9 - z / 2, z, z); });
  },
};
