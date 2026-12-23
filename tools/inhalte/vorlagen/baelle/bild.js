// Vorlage: Marienkäfer
import { INK, TAU, ballDeckkraft } from "../../zeichnen.js";

export default {
  shade: 0.6,   // Stärke des gemeinsamen Schattens, false = keiner
  // Ball um (0, 0), schon rund beschnitten. s: { t, a Drehung, vx, vy, hit Zeit seit dem Treffer }
  draw(c, r, s) {
    c.fillStyle = "#ff4b3e"; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.rotate(s.a);
    c.fillStyle = INK; for (const [x, y, q] of [[-0.45, -0.3, 0.18], [0.45, -0.3, 0.18], [-0.4, 0.4, 0.2], [0.4, 0.4, 0.2]]) { c.beginPath(); c.arc(x * r, y * r, q * r, 0, TAU); c.fill(); }
    c.fillRect(-r * 0.05, -r, r * 0.1, 2 * r); c.beginPath(); c.arc(0, -r * 1.05, r * 0.5, 0, TAU); c.fill();
    c.restore();
  },
  // Flugspur hinter dem Ball. pts: neueste zuerst { x, y, r, age }
  trail(c, pts, r) { pts.forEach((p, i) => { if (i % 3) return; c.globalAlpha = ballDeckkraft * Math.max(0, 0.5 - p.age); c.fillStyle = i % 2 ? INK : "#ff4b3e"; c.beginPath(); c.arc(p.x, p.y, r * 0.3, 0, TAU); c.fill(); }); c.globalAlpha = ballDeckkraft; },
};
