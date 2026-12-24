// Slime: giftgrüner Schleim läuft über eine dunkle Kugel, alles innerhalb des Kreises; Treffer: er schwappt und spritzt, Spur aus fallenden Tropfen
import { INK, ballBand, ballPunkte, bei, ell, hash, inside, lin, shape, strich, trefferFeder, trefferKranz } from "../../zeichnen.js";

// Nasen des Schleims: Mitte x, halbe Breite, wie tief sie hängen, Tempo
const NASEN = [[-0.74, 0.2, 0.2, 0.9], [-0.32, 0.22, 0.62, 0.7], [0.1, 0.2, 0.22, 1.1], [0.46, 0.18, 0.74, 0.8], [0.84, 0.2, 0.1, 1]];
const TROPFEN = c => { c.moveTo(0, -1.3); c.quadraticCurveTo(1, 0, 0, 0.95); c.quadraticCurveTo(-1, 0, 0, -1.3); };
/** Unterkante des Schleims: jede Nase wird länger und kürzer, der Treffer schüttelt alle */
const schleim = s => c => {
  const feder = trefferFeder(s, 26, 5); c.moveTo(-1.2, -1.2); c.lineTo(-1.2, -0.05);
  NASEN.forEach(([x, b, tief, tempo], i) => {
    const y = tief + 0.09 * Math.sin(s.t * tempo * 1.6 + i * 2) + 0.22 * feder * (i % 2 ? 1 : -1), oben = -0.12 + 0.04 * Math.sin(i * 3);
    c.quadraticCurveTo(x - b, oben - 0.06, x - b, oben + 0.12); c.lineTo(x - b, y - b); c.arc(x, y - b, b, Math.PI, 0, true); c.lineTo(x + b, oben + 0.12);
  });
  c.lineTo(1.2, -0.05); c.lineTo(1.2, -1.2); c.closePath();
};

export default {
  wobble: true, shade: 0.45,
  draw(c, r, s) {
    bei(c, 0, 0, 0, r, () => {
      c.lineJoin = "round"; c.fillStyle = "#3a1463"; c.fillRect(-1, -1, 2, 2);
      // dunkle Kugel darunter rollt sichtbar mit
      c.save(); c.rotate(s.a); for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; shape(c, ell(Math.cos(w) * 0.72, Math.sin(w) * 0.72, 0.17, 0.17), "#6a2bb0", null); } c.restore();
      const form = schleim(s); shape(c, form, lin(c, -1, 0.9, [[0, "#d9ff5c"], [0.5, "#6df01c"], [1, "#33b50b"]]), INK, 0.12);
      inside(c, form, () => {
        c.beginPath(); for (const [x, b, tief] of NASEN) { c.moveTo(x - b * 0.45, 0); c.lineTo(x - b * 0.45, tief - b); } c.lineCap = "round"; strich(c, 0.07, "rgba(240,255,200,.7)");
        for (let i = 0; i < 5; i++) { const u = (s.t * (0.16 + 0.05 * i) + hash(i * 3)) % 1, x = hash(i * 5.3) * 1.3 - 0.65; shape(c, ell(x, 0.05 - u * 0.95, 0.05 + 0.06 * hash(i), 0.05 + 0.06 * hash(i)), "rgba(30,120,0,.35)", "rgba(235,255,190,.8)", 0.03); }
      });
      shape(c, ell(-0.42, -0.58, 0.24, 0.11, -0.65), "#fff", null); shape(c, ell(-0.1, -0.78, 0.06, 0.05), "#fff", null);
    });
  },
  over(c, r, s) { trefferKranz(c, r, s, 7, () => { shape(c, TROPFEN, "#fff", "#fff", 0.6); shape(c, TROPFEN, "#6df01c", "#1d6b05", 0.24); }, { dreh: 0, weit: 0.7 }); },
  trail(c, pts, r) {
    const dick = (u, p) => r * p.k * (1 - u) * (0.9 + 0.35 * Math.sin(p.id * 1.1));
    ballBand(c, pts, (u, p) => dick(u, p) * 1.3, () => INK); ballBand(c, pts, dick, () => "#6df01c");
    ballPunkte(pts, 3, (p, u) => bei(c, p.x + (hash(p.id) - 0.5) * r * 0.6, p.y + r * (0.3 + 2.6 * u * u), 0, r * 0.32 * p.k * (1 - u * 0.7), () => shape(c, TROPFEN, "#6df01c", INK, 0.3)));
    ballBand(c, pts, (u, p) => dick(u, p) * 0.3, () => "#dcff8a");
  },
};
