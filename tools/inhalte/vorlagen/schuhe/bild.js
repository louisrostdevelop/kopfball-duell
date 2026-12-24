// Vorlage: Sneaker mit kleinem Flügel an der Ferse, der leicht schlägt
import { schuhLinien, schuhTeil, schuhVerlauf } from "../../zeichnen.js";

// Maßstab: Ferse etwa -1, Spitze etwa 1,9, Sohle unten 0,85. s.low(), s.high(), s.boot() sind fertige Schuhformen, s.sole(oben, unten) die Sohle
export default {
  outline: s => [() => s.low(), () => s.sole(0.3, 0.85)],   // alles, was einen weißen Rand bekommt
  draw(s, t, lw) {
    const c = s.c, schlag = Math.sin((t || 0) * 6) * 0.12;
    schuhTeil(c, () => s.low(), schuhVerlauf(c, -0.7, 0.4, [[0, "#8fe3ff"], [1, "#2f8fd0"]]), lw);
    schuhLinien(c, "#fff", lw * 0.7, [[0.12, -0.45, 0.32, -0.5], [0.36, -0.34, 0.56, -0.38], [0.6, -0.22, 0.8, -0.26]]);
    schuhTeil(c, () => { c.beginPath(); c.moveTo(-0.5, 0.1); c.quadraticCurveTo(-1.1, -0.3, -1.5, -0.55 - schlag); c.quadraticCurveTo(-1.3, 0, -0.9, 0.12); c.quadraticCurveTo(-0.8, 0.25, -0.5, 0.1); c.closePath(); }, "#fff", lw * 0.8);
    schuhTeil(c, () => s.sole(0.3, 0.85), "#ffe9b8", lw);
  },
  // Laufspur (freiwillig): Wölkchen an jedem achten Fußpunkt
  spur(c, pts, r) { for (const p of pts) if (p.id % 8 === 0) { c.globalAlpha = p.k * (1 - p.age / 0.55); c.fillStyle = "#fff"; c.beginPath(); c.arc(p.x, p.y - r * (0.2 + p.age), r * (0.15 + p.age * 0.4), 0, 7); c.fill(); } },
};
