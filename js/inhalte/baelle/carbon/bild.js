// Carbon: Kohlefaser mit giftgrüner Neonnaht; Treffer lässt die Naht aufleuchten, Spur aus Tempostreifen
import { ballDeckkraft, ballLinien, ballTextur, circ, poly, shape, strich, trefferKranz, trefferStoss } from "../../zeichnen.js";

const NEON = "#b6ff1f";
const gewebe = () => ballTextur("carbon", 256, (x, n) => {
  const k = n / 14; x.fillStyle = "#14161c"; x.fillRect(0, 0, n, n);
  for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) {
    const quer = (i + j) % 4 < 2, g = quer ? x.createLinearGradient(i * k, 0, i * k + k, 0) : x.createLinearGradient(0, j * k, 0, j * k + k);
    g.addColorStop(0, quer ? "#2a2e39" : "#0d0f14"); g.addColorStop(0.5, quer ? "#6a7285" : "#2b2f3a"); g.addColorStop(1, quer ? "#2a2e39" : "#0d0f14"); x.fillStyle = g; x.fillRect(i * k + 0.6, j * k + 0.6, k - 1.2, k - 1.2);
  }
});
const pfeil = poly([[-1, 0.6], [0, -0.9], [1, 0.6], [0, 0.1]]);

export default {
  shade: 0.7,
  draw(c, r, s) {
    const auf = trefferStoss(s);
    c.save(); c.rotate(s.a); c.scale(r, r);
    c.drawImage(gewebe(), -1, -1, 2, 2);
    c.lineCap = "round"; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 1.18 + Math.cos(d > 0 ? 2 : -1.14) * 0.84, Math.sin(d > 0 ? 2 : -1.14) * 0.84); c.arc(d * 1.18, 0, 0.84, d > 0 ? 2 : -1.14, d > 0 ? Math.PI * 2 - 2 : 1.14); }
    strich(c, 0.34 + 0.12 * auf, "rgba(150,255,20,.3)"); strich(c, 0.19, "#0b0d10"); strich(c, 0.11, auf > 0.4 ? "#f3ffd0" : NEON);
    // Stiche quer zur Naht
    c.beginPath(); for (const d of [-1, 1]) for (let i = -3; i <= 3; i++) { const w = i * 0.3, x = d * (1.18 - Math.cos(w) * 0.84), y = Math.sin(w) * 0.84, nx = d * Math.cos(w) * 0.15, ny = -Math.sin(w) * 0.15; c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); }
    strich(c, 0.06, NEON); c.restore();
  },
  over(c, r, s) {
    trefferKranz(c, r, s, 6, () => { shape(c, pfeil, "#14161c", "#14161c", 0.8); shape(c, pfeil, NEON, null); }, { dreh: 0, weit: 0.6, gross: 0.2 });
    const auf = trefferStoss(s); if (auf > 0) { c.globalAlpha = ballDeckkraft * auf * 0.7; circ(c, 0, 0, r * (1.12 + 0.3 * Math.min(1, s.hit * 3))); strich(c, r * 0.08, NEON); c.globalAlpha = ballDeckkraft; }
  },
  trail(c, pts, r) {
    const O = [-0.75, -0.25, 0.3, 0.7];
    ballLinien(c, pts, r, O, () => "#10131a", (u, p, j) => r * (j % 2 ? 0.4 : 0.26) * p.k * (1 - u));
    ballLinien(c, pts, r, O, () => NEON, (u, p, j) => r * (j % 2 ? 0.22 : 0.12) * p.k * (1 - u));
  },
};
