// Neon: dunkler Ball mit pulsierenden Leuchtnähten; Spur aus zwei Leuchtlinien
import { ballDeckkraft, ballLinien, clamp, flaechenPfad, FUSSBALL, kugelDrehung, mischeRgb, TAU, hash } from "../../zeichnen.js";

export default {
  shade: 0.55,
  draw(c, r, s) {
    const R = kugelDrehung(s.a), beat = 0.55 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(s.t * TAU * 2), 3), fl = hash(Math.floor((s.t + s.seed) * 9)) > 0.93 ? 0.25 : 1, k = beat * fl;
    c.fillStyle = "#0b0716"; c.fillRect(-r, -r, 2 * r, 2 * r);
    FUSSBALL.forEach(f => { const z = R(f.c)[2]; if (z < -0.3) return; flaechenPfad(c, f, R, r); c.fillStyle = f.pent ? "#1a0f33" : mischeRgb([10, 6, 20], [24, 16, 44], clamp(z, 0, 1)); c.fill(); });
    c.lineJoin = "round";
    const pass = (pent, col, glow) => {
      FUSSBALL.forEach(f => { if (f.pent !== pent || R(f.c)[2] < -0.3) return; flaechenPfad(c, f, R, r); c.globalAlpha = ballDeckkraft * (0.28 * k); c.strokeStyle = glow; c.lineWidth = r * 0.17; c.stroke(); });
      FUSSBALL.forEach(f => { if (f.pent !== pent || R(f.c)[2] < -0.3) return; flaechenPfad(c, f, R, r); c.globalAlpha = ballDeckkraft * (0.4 + 0.6 * k); c.strokeStyle = col; c.lineWidth = r * 0.06; c.stroke(); });
    };
    pass(false, "#ff6ae0", "#ff4fd8"); pass(true, "#7ff3ff", "#22d3ee");
    c.globalAlpha = ballDeckkraft;
  },
  trail(c, pts, r) {
    ballLinien(c, pts, r, [-0.3, 0.3, -0.3, 0.3], (u, p, j) => (j < 2 ? `rgba(${j ? "34,211,238" : "255,79,216"},${0.3 * p.k * (1 - u)})` : `rgba(${j === 3 ? "190,250,255" : "255,190,245"},${0.9 * p.k * (1 - u)})`), (u, p, j) => r * (j < 2 ? 0.3 : 0.08) * (1 - u * 0.5));
  },
};
