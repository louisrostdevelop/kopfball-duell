// Chrom: spiegelnde Kugel mit Horizont und Flüssigmetall-Tropfen, die auch die Spur bilden
import { ballDeckkraft, ballGlanz, ballPunkte, circ, hash } from "../../zeichnen.js";

const DROPS = Array.from({ length: 5 }, (_, i) => [Math.cos(i * 2.1) * (0.3 + hash(i) * 0.5), Math.sin(i * 2.1) * (0.3 + hash(i) * 0.5), 0.04 + hash(i * 3) * 0.04]);

export default {
  shade: false,
  draw(c, r, s) {
    const sky = c.createLinearGradient(0, -r, 0, r * 0.2);
    sky.addColorStop(0, "#dceeff"); sky.addColorStop(0.55, "#ffffff"); sky.addColorStop(1, "#a9b4c6");
    c.fillStyle = sky; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.beginPath(); c.moveTo(-r, r);
    for (let x = -r; x <= r + 0.1; x += r / 12) {
      const u = x / r; c.lineTo(x, r * 0.02 + u * u * r * 0.3 + Math.sin(u * 3 + s.t * 2.2 + s.a * 0.5) * r * 0.07 + Math.sin(u * 7 - s.t * 3.1) * r * 0.025);
    }
    c.lineTo(r, r); c.closePath();
    const gr = c.createLinearGradient(0, 0, 0, r);
    gr.addColorStop(0, "#232836"); gr.addColorStop(0.35, "#4b5263"); gr.addColorStop(0.7, "#9aa3b5"); gr.addColorStop(1, "#e2e8f2");
    c.fillStyle = gr; c.fill();
    [[r * 0.55, -r * 0.15, "255,140,220"], [-r * 0.6, r * 0.45, "120,230,255"]].forEach(([x, y, col]) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r * 0.65); g.addColorStop(0, `rgba(${col},.32)`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    });
    c.save(); c.rotate(s.a);
    DROPS.forEach(([x, y, z]) => { circ(c, x * r, y * r, z * r); c.fillStyle = "rgba(40,46,60,.5)"; c.fill(); circ(c, (x - z * 0.3) * r, (y - z * 0.3) * r, z * r * 0.45); c.fillStyle = "#fff"; c.fill(); });
    c.restore();
    const rim = c.createRadialGradient(0, 0, r * 0.7, 0, 0, r); rim.addColorStop(0, "rgba(16,20,32,0)"); rim.addColorStop(1, "rgba(16,20,32,.55)");
    circ(c, 0, 0, r); c.fillStyle = rim; c.fill();
    ballGlanz(c, r, 0.95);
  },
  trail(c, pts, r) {
    ballPunkte(pts, 2, (p, u) => {
      const z = r * (0.12 + hash(p.id) * 0.12) * (1 - u * 0.6), x = p.x + (hash(p.id * 3) - 0.5) * r * 0.8, y = p.y + (hash(p.id * 5) - 0.5) * r * 0.6 + u * u * r * 1.2;
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u * u));
      const g = c.createRadialGradient(x - z * 0.35, y - z * 0.4, z * 0.05, x, y, z);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, "#b9c3d4"); g.addColorStop(1, "#3c4456");
      circ(c, x, y, z); c.fillStyle = g; c.fill();
    });
    c.globalAlpha = ballDeckkraft;
  },
};
