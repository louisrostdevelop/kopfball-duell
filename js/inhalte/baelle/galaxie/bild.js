// Galaxie: drehender Spiralnebel mit funkelnden Sternen; Spur aus Sternenstaub
import { ballBand, ballDeckkraft, ballFunke, ballPunkte, ballTextur, circ, TAU, hash } from "../../zeichnen.js";

const nebula = () => ballTextur("nebula", 256, (x, S) => {
  x.fillStyle = "#06021a"; x.fillRect(0, 0, S, S); x.globalCompositeOperation = "lighter";
  const pal = ["123,47,247", "255,79,216", "47,123,255", "34,211,238"];
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 30; i++) {
    const th = i * 0.27 + arm * Math.PI, rad = (0.05 + i * 0.03) * S / 2, px = S / 2 + Math.cos(th) * rad, py = S / 2 + Math.sin(th) * rad, z = S * (0.05 + hash(i * 3 + arm) * 0.09);
    const g = x.createRadialGradient(px, py, 0, px, py, z); g.addColorStop(0, `rgba(${pal[(i + arm) % 4]},.22)`); g.addColorStop(1, `rgba(${pal[(i + arm) % 4]},0)`);
    x.fillStyle = g; x.fillRect(0, 0, S, S);
  }
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.17); g.addColorStop(0, "rgba(255,250,240,.95)"); g.addColorStop(0.4, "rgba(255,180,255,.45)"); g.addColorStop(1, "rgba(255,180,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, S, S);
});
const STARS = Array.from({ length: 46 }, (_, i) => { const a = hash(i * 1.3) * TAU, d = Math.sqrt(hash(i * 2.9)) * 0.98; return [Math.cos(a) * d, Math.sin(a) * d, 0.5 + hash(i * 5.3) * 1.2, 2 + hash(i * 7.1) * 4]; });

export default {
  shade: 0.9,
  draw(c, r, s) {
    c.save(); c.rotate(s.a + s.t * 0.3); c.drawImage(nebula(), -r * 1.2, -r * 1.2, 2.4 * r, 2.4 * r); c.restore();
    c.save(); c.rotate(s.a);
    STARS.forEach(([x, y, z, f], i) => {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.t * f + i)), sz = z * r / 24;
      c.globalAlpha = ballDeckkraft * (tw);
      if (z > 1.45) ballFunke(c, x * r, y * r, sz * 2.6 * tw); else { circ(c, x * r, y * r, sz); c.fillStyle = "#fff"; c.fill(); }
    });
    c.globalAlpha = ballDeckkraft; c.restore();
  },
  trail(c, pts, r, t) {
    ballBand(c, pts, u => r * 1.1 * (1 - u), (u, p) => `rgba(123,47,247,${0.22 * p.k * (1 - u)})`);
    const cols = ["#ffffff", "#ffb3f0", "#9ae6ff"];
    ballPunkte(pts, 1, (p, u) => {
      const x = p.x + (hash(p.id * 3) - 0.5) * r * 1.4 * (1 + u), y = p.y + (hash(p.id * 5) - 0.5) * r * 1.4 * (1 + u), tw = 0.5 + 0.5 * Math.sin(t * 14 + p.id);
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u) * (0.5 + 0.5 * tw));
      if (p.id % 5 === 0) ballFunke(c, x, y, r * 0.22 * (1 - u * 0.5), cols[p.id % 3]); else { circ(c, x, y, r * 0.05); c.fillStyle = cols[p.id % 3]; c.fill(); }
    });
    c.globalAlpha = ballDeckkraft;
  },
};
