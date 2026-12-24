// Lavakugel: schwarze Kruste, darunter pulsierende Glut; Treffer sprengt glühende Brocken ab, Spur aus Feuer mit dunklen Brocken
import { INK, ballBand, ballDeckkraft, ballPunkte, ballTextur, bei, clamp, farbRampe, hash, poly, shape, trefferKranz, trefferStoss } from "../../zeichnen.js";

const N = 13, PUNKTE = Array.from({ length: N }, (_, i) => { const w = i * 2.4, d = Math.sqrt((i + 0.3) / N) * 1.12; return [Math.cos(w) * d + (hash(i * 3.1) - 0.5) * 0.16, Math.sin(w) * d + (hash(i * 5.7) - 0.5) * 0.16]; });
const GLUT = [[255, 250, 170], [255, 214, 60], [255, 122, 20], [214, 40, 10]];
/** Schollen: Abstand zur Grenze zwischen den beiden nächsten Punkten; glut: nur die Risse, breiter */
const schollen = glut => ballTextur(glut ? "lava-glut" : "lava", 224, (x, n) => {
  const im = x.createImageData(n, n), d = im.data;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const px = (i + 0.5) / n * 2.1 - 1.05, py = (j + 0.5) / n * 2.1 - 1.05, wx = px + Math.sin(py * 9) * 0.03, wy = py + Math.sin(px * 11) * 0.03;
    let a = 9, b = 9, k = 0; for (let q = 0; q < N; q++) { const e = Math.hypot(wx - PUNKTE[q][0], wy - PUNKTE[q][1]); if (e < a) { b = a; a = e; k = q; } else if (e < b) b = e; }
    const v = b - a, o = (j * n + i) * 4, breit = glut ? 0.34 : 0.13;
    if (glut) { d.set([255, 96, 10, 255 * clamp(1 - v / breit, 0, 1) ** 1.6], o); continue; }
    if (v < breit) { d.set([...farbRampe(GLUT, v / breit), 255], o); continue; }
    const h = 0.75 + 0.5 * hash(k * 9.3) + (v < breit + 0.06 ? 0.5 : 0); d.set([48 * h, 30 * h, 34 * h, 255], o);
  }
  x.putImageData(im, 0, 0);
});
const brocken = poly([[-1, 0.5], [-0.5, -0.8], [0.5, -1], [1, 0], [0.4, 0.9]]);

export default {
  shade: 0.5,
  draw(c, r, s) {
    const puls = 0.35 + 0.25 * Math.sin(s.t * 3.2) + 0.4 * trefferStoss(s);
    c.save(); c.rotate(s.a);
    c.drawImage(schollen(false), -r * 1.05, -r * 1.05, r * 2.1, r * 2.1);
    c.globalAlpha = ballDeckkraft * clamp(puls, 0, 1); c.drawImage(schollen(true), -r * 1.05, -r * 1.05, r * 2.1, r * 2.1);
    c.restore();
  },
  over(c, r, s) { trefferKranz(c, r, s, 6, i => { shape(c, brocken, i % 2 ? "#ff8a1c" : "#33201f", "#fff", 0.9); shape(c, brocken, i % 2 ? "#ffc53a" : "#3a2424", i % 2 ? "#d62c0a" : "#ff6a12", 0.4); }); },
  trail(c, pts, r) {
    for (const [farbe, dick, lang] of [["#c41f08", 1.5, 1], ["#ff7a14", 1.05, 0.8], ["#ffe05a", 0.55, 0.55]])
      ballBand(c, pts, (u, p) => r * dick * p.k * Math.max(0, 1 - u / lang) * (0.8 + 0.2 * Math.sin(p.id * 1.7)), () => farbe);
    ballPunkte(pts, 3, (p, u) => bei(c, p.x + (hash(p.id * 3) - 0.5) * r * 1.6, p.y + (hash(p.id * 5) - 0.5) * r * 1.5 + u * u * r, p.id, r * 0.22 * p.k * (1 - u), () => shape(c, brocken, p.id % 2 ? INK : "#ffb52e", p.id % 2 ? "#ff6a12" : "#d62c0a", 0.4)));
  },
};
