// Glitch: Fußball mit versetzten Farbkanälen, ab und zu verrutschen Streifen; Spur aus Pixelfehlern
import { BALL_FUENFECKE, ballDeckkraft, ballEbene, ballPunkte, fuenfeckPfad, TAU, hash } from "../../zeichnen.js";

const glitchOn = t => (hash(Math.floor(t * 5) * 3.1) > 0.7 ? 1 : 0);
function seamPath(c, r) {
  c.beginPath();
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; c.moveTo(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34); c.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); }
}

export default {
  draw(c, r, s) {
    const ev = glitchOn(s.t + s.seed), L = ballEbene(c, r), d = r * (0.07 + 0.13 * ev);
    L.fillStyle = "#f4f4f8"; L.fillRect(-r, -r, 2 * r, 2 * r);
    const pents = (col, dx) => { L.save(); L.translate(dx, 0); L.rotate(s.a); L.fillStyle = col; BALL_FUENFECKE.forEach(p => { fuenfeckPfad(L, r, p); L.fill(); }); L.restore(); };
    L.globalCompositeOperation = "multiply"; pents("#ff2a6d", -d); pents("#05d9e8", d);
    L.globalCompositeOperation = "source-over"; pents("#15121f", 0);
    L.save(); L.rotate(s.a); seamPath(L, r); L.strokeStyle = "#555a66"; L.lineWidth = r * 0.05; L.stroke(); L.restore();
    for (let y = -r; y < r; y += r * 0.12) { L.fillStyle = "rgba(0,0,0,.07)"; L.fillRect(-r, y, 2 * r, r * 0.04); }
    if (ev) {
      const f = Math.floor((s.t + s.seed) * 20);
      for (let i = 0; i < 3; i++) { L.fillStyle = ["#ff2a6d", "#05d9e8", "#39ff14"][i]; L.fillRect((hash(f + i) - 0.6) * 2 * r, (hash(f * 2 + i) - 0.6) * 2 * r, r * (0.2 + hash(f + i * 9) * 0.5), r * 0.12); }
    }
    L.restore();
    c.fillStyle = "#f4f4f8"; c.fillRect(-r, -r, 2 * r, 2 * r);
    const n = 10, N = L.n, fr = Math.floor((s.t + s.seed) * 24);
    for (let i = 0; i < n; i++) {
      const off = ev && hash(i * 5 + fr * 7) > 0.55 ? (hash(i * 13 + fr) - 0.5) * r * 0.55 : 0;
      c.drawImage(L.canvas, 0, i * N / n, N, N / n, -r + off, -r + i * 2 * r / n, 2 * r, 2 * r / n + 0.5);
    }
  },
  trail(c, pts, r, t) {
    const g = r * 0.2, cols = ["#ff2a6d", "#05d9e8", "#39ff14", "#ffffff"];
    ballPunkte(pts, 1, (p, u) => {
      if (hash(p.id + Math.floor(t * 20)) < 0.25) return;
      const x = Math.round((p.x + (hash(p.id * 3) - 0.5) * r * 1.4) / g) * g, y = Math.round((p.y + (hash(p.id * 7) - 0.5) * r * 1.4) / g) * g, z = g * (hash(p.id * 11) > 0.6 ? 1.6 : 0.9) * (1 - u * 0.5);
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u)); c.fillStyle = cols[p.id % 4]; c.fillRect(x - z / 2, y - z / 2, z, z);
    });
    c.globalAlpha = ballDeckkraft;
  },
};
