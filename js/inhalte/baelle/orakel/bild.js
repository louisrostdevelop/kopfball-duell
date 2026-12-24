// Orakel: Kristallkugel mit Nebel, in der ab und zu ein Auge aufgeht; Spur aus violettem Rauch
import { ballDeckkraft, ballFunke, ballGlanz, ballPunkte, circ, TAU, hash } from "../../zeichnen.js";

export default {
  shade: false,
  draw(c, r, s) {
    const g = c.createRadialGradient(0, r * 0.1, 0, 0, 0, r);
    g.addColorStop(0, "#d2b0ff"); g.addColorStop(0.45, "#7a3fd1"); g.addColorStop(1, "#2a0b4a");
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    for (let i = 0; i < 7; i++) {
      const a = s.t * (0.4 + (i % 3) * 0.25) * (i % 2 ? 1 : -1) + i * 0.9 + s.a * 0.4, d = r * (0.15 + 0.14 * (i % 3)), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8, z = r * (0.35 + 0.1 * (i % 2));
      const f = c.createRadialGradient(x, y, 0, x, y, z); f.addColorStop(0, "rgba(238,215,255,.34)"); f.addColorStop(1, "rgba(238,215,255,0)");
      c.fillStyle = f; c.fillRect(-r, -r, 2 * r, 2 * r);
    }
    const u = ((s.t + s.seed * 2) % 5.5) / 5.5;
    if (u > 0.5 && u < 0.95) {
      const al = Math.sin((u - 0.5) / 0.45 * Math.PI), op = Math.min(1, al * 1.8), w = r * 0.62, h = r * 0.24 * op;
      c.save(); c.globalAlpha = ballDeckkraft * (al);
      c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -h * 1.8, w, 0); c.quadraticCurveTo(0, h * 1.8, -w, 0); c.closePath();
      c.fillStyle = "#fff3ff"; c.fill(); c.save(); c.clip();
      const ix = Math.sin(s.t * 1.7) * w * 0.35, ig = c.createRadialGradient(ix, 0, 0, ix, 0, r * 0.24);
      ig.addColorStop(0, "#fff7b0"); ig.addColorStop(0.6, "#ffb326"); ig.addColorStop(1, "#b0420a");
      circ(c, ix, 0, r * 0.24); c.fillStyle = ig; c.fill();
      c.beginPath(); c.ellipse(ix, 0, r * 0.05, r * 0.18, 0, 0, TAU); c.fillStyle = "#14061f"; c.fill();
      c.restore();
      c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -h * 1.8, w, 0); c.quadraticCurveTo(0, h * 1.8, -w, 0); c.closePath();
      c.strokeStyle = "#ffd6ff"; c.lineWidth = r * 0.05; c.stroke();
      c.restore();
    }
    c.beginPath(); c.arc(0, 0, r * 0.84, 0.35, 1.9); c.strokeStyle = "rgba(230,190,255,.6)"; c.lineWidth = r * 0.07; c.lineCap = "round"; c.stroke();
    const rim = c.createRadialGradient(0, 0, r * 0.72, 0, 0, r); rim.addColorStop(0, "rgba(20,0,40,0)"); rim.addColorStop(1, "rgba(20,0,40,.5)");
    circ(c, 0, 0, r); c.fillStyle = rim; c.fill();
    ballGlanz(c, r, 0.85);
  },
  trail(c, pts, r, t) {
    ballPunkte(pts, 2, (p, u) => {
      const x = p.x + (hash(p.id * 3) - 0.5) * r * 0.5, y = p.y - u * r * 0.8, z = r * (0.45 + u * 0.9);
      const g = c.createRadialGradient(x, y, 0, x, y, z); g.addColorStop(0, `rgba(170,110,255,${0.45 * p.k * (1 - u)})`); g.addColorStop(1, "rgba(170,110,255,0)");
      c.fillStyle = g; circ(c, x, y, z); c.fill();
    });
    ballPunkte(pts, 5, (p, u) => { c.globalAlpha = ballDeckkraft * (p.k * (1 - u) * (0.5 + 0.5 * Math.sin(t * 15 + p.id))); ballFunke(c, p.x + (hash(p.id * 7) - 0.5) * r * 1.4, p.y + (hash(p.id * 9) - 0.5) * r * 1.4 - u * r, r * 0.15, "#ffd6ff"); });
    c.globalAlpha = ballDeckkraft;
  },
};
