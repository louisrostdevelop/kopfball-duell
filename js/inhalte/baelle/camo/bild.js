// Camouflage: Tarnmuster in Rot, Schwarz und Grau; Treffer: Farbkleckse spritzen, Spur aus Tarnflecken
import { ballPunkte, ballTextur, bei, hash, shape, trefferKranz } from "../../zeichnen.js";

const FARBEN = ["#e3203a", "#15161d", "#7d8496", "#f2f3f7"], RGB = [[227, 32, 58], [21, 22, 29], [125, 132, 150], [242, 243, 247]];
const rausch = (x, y, k) => {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), H = (i, j) => hash(i * 17.3 + j * 91.7 + k * 7.1);
  return (H(X, Y) * (1 - a) + H(X + 1, Y) * a) * (1 - b) + (H(X, Y + 1) * (1 - a) + H(X + 1, Y + 1) * a) * b;
};
const muster = () => ballTextur("camo", 256, (x, n) => {
  const im = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const px = i / n * 5, py = j / n * 5, q = k => rausch(px + 9 * k, py * 1.25 + 5 * k, k) * 0.75 + rausch(px * 2.6 + 3, py * 2.6 + k, k + 5) * 0.25, f = q(3) > 0.66 ? 3 : q(1) > 0.54 ? 1 : q(2) > 0.55 ? 2 : 0;
    im.data.set([...RGB[f], 255], (j * n + i) * 4);
  }
  x.putImageData(im, 0, 0);
});
/** Fleck mit weichem, unregelmäßigem Rand, Form aus einer Zahl */
const fleck = n => c => { for (let k = 0; k <= 7; k++) { const w = k / 7 * Math.PI * 2, d = 0.7 + 0.45 * hash(n * 3.3 + k % 7), v = w - Math.PI / 7; if (k) c.quadraticCurveTo(Math.cos(v) * 1.15, Math.sin(v) * 1.15, Math.cos(w) * d, Math.sin(w) * d); else c.moveTo(Math.cos(w) * d, Math.sin(w) * d); } c.closePath(); };

export default {
  shade: 0.75,
  draw(c, r, s) { c.save(); c.rotate(s.a); c.drawImage(muster(), -r, -r, 2 * r, 2 * r); c.restore(); },
  over(c, r, s) { trefferKranz(c, r, s, 7, i => { shape(c, fleck(i), "#fff", "#fff", 0.6); shape(c, fleck(i), FARBEN[i % 3], null); }, { weit: 0.65, gross: 0.22 }); },
  trail(c, pts, r) {
    ballPunkte(pts, 1, (p, u) => bei(c, p.x + (hash(p.id * 3) - 0.5) * r * 0.9, p.y + (hash(p.id * 5) - 0.5) * r * 1.1, p.id * 1.3, r * (0.5 - 0.15 * hash(p.id)) * p.k * (1 - u), () => shape(c, fleck(p.id % 9), FARBEN[p.id % 4], null)));
  },
};
