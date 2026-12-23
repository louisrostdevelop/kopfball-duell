// Vaporwave: Sonnenuntergang über laufendem Neon-Gitter; Spur als Farbband von Pink nach Cyan
import { ballBand, circ, mix } from "../../zeichnen.js";

export default {
  shade: 0.75,
  draw(c, r, s) {
    // Szene bleibt aufrecht wie ein Bildschirm; das Rollen zeigt das Gitter, das mit dem Drehwinkel läuft
    const hy = r * 0.1, run = (((s.t * 0.6 + s.a * 0.3) % 1) + 1) % 1;
    c.save();
    const sky = c.createLinearGradient(0, -r, 0, hy);
    sky.addColorStop(0, "#3a0b6b"); sky.addColorStop(0.55, "#ff3d9a"); sky.addColorStop(1, "#ff9e3d");
    c.fillStyle = sky; c.fillRect(-r * 1.1, -r * 1.1, 2.2 * r, r * 1.1 + hy);
    c.save(); c.beginPath(); c.rect(-r * 1.1, -r * 1.1, 2.2 * r, r * 1.1 + hy); c.clip();
    const sun = c.createLinearGradient(0, -r * 0.7, 0, hy); sun.addColorStop(0, "#fff06a"); sun.addColorStop(1, "#ff4fd8");
    circ(c, 0, -r * 0.12, r * 0.56); c.fillStyle = sun; c.fill();
    c.fillStyle = sky; for (let k = 0; k < 5; k++) c.fillRect(-r, -r * 0.05 + k * r * 0.09, 2 * r, r * (0.012 + k * 0.014));
    c.restore();
    c.fillStyle = "#1b0736"; c.fillRect(-r * 1.1, hy, 2.2 * r, r * 1.1);
    c.beginPath();
    for (let k = 0; k < 6; k++) { const z = (k + run) / 6, y = hy + r * 1.05 * z * z; c.moveTo(-r * 1.1, y); c.lineTo(r * 1.1, y); }
    for (let i = -6; i <= 6; i++) { c.moveTo(i * r * 0.07, hy); c.lineTo(i * r * 0.5, r * 1.1); }
    c.strokeStyle = "rgba(255,79,216,.35)"; c.lineWidth = r * 0.09; c.stroke();
    c.strokeStyle = "#ff6ae0"; c.lineWidth = r * 0.03; c.stroke();
    c.beginPath(); c.moveTo(-r * 1.1, hy); c.lineTo(r * 1.1, hy); c.strokeStyle = "#ffd6f5"; c.lineWidth = r * 0.04; c.stroke();
    c.restore();
  },
  trail(c, pts, r) {
    ballBand(c, pts, u => r * 1.5 * (1 - u), (u, p) => { const q = [mix(255, 34, u), mix(79, 211, u), mix(216, 238, u)]; return `rgba(${q.map(Math.round).join(",")},${0.45 * p.k * (1 - u)})`; });
    ballBand(c, pts, u => r * 0.35 * (1 - u), (u, p) => `rgba(255,240,255,${0.8 * p.k * (1 - u)})`);
  },
};
