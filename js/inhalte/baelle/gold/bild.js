// Gold: glänzender Goldball mit wandernden Funken; Spur aus Münzen und Goldstaub
import { ballDeckkraft, ballFunke, ballPunkte, clamp, dot3, farbRampe, flaechenPfad, FUSSBALL, KUGEL_LICHT, kugelDrehung, kugelPunkt, nrm3, TAU, hash } from "../../zeichnen.js";

const GOLD = [[90, 58, 0], [190, 135, 15], [255, 214, 80], [255, 248, 205]];
const ramp = (stops, u) => { const q = farbRampe(stops, u); return `rgb(${Math.round(q[0])},${Math.round(q[1])},${Math.round(q[2])})`; };
function glints(c, r, s, R, n, speed, col = "#fff") {
  for (let i = 0; i < n; i++) {
    const w = s.t * speed + i / n + s.seed, u = w % 1; if (u > 0.2) continue;
    const f = FUSSBALL[Math.floor(hash(Math.floor(w) * 7 + i) * FUSSBALL.length)], p = R(f.pts[0]); if (p[2] < 0.2) continue;
    const [x, y] = kugelPunkt(p, r), z = r * 0.42 * Math.sin(u / 0.2 * Math.PI);
    c.globalAlpha = ballDeckkraft * (0.55); ballFunke(c, x, y, z * 1.3, col); c.globalAlpha = ballDeckkraft; ballFunke(c, x, y, z);
  }
}

export default {
  shade: 0.45,
  draw(c, r, s) {
    const R = kugelDrehung(s.a), Ls = nrm3([Math.cos(s.t * 1.3) * 0.8, -0.45, 0.55]);
    FUSSBALL.forEach(f => {
      const n = R(f.c); if (n[2] < -0.3) return;
      const sp = Math.pow(Math.max(0, dot3(n, Ls)), 10), b = clamp(0.2 + 0.45 * Math.max(0, dot3(n, KUGEL_LICHT)) + 0.2 * n[2] + 0.5 * sp, 0, 1);
      flaechenPfad(c, f, R, r); c.fillStyle = ramp(GOLD, f.pent ? b * 0.55 : b); c.fill();
    });
    c.lineJoin = "round";
    FUSSBALL.forEach(f => { if (R(f.c)[2] < -0.3) return; flaechenPfad(c, f, R, r); c.strokeStyle = f.pent ? "rgba(255,226,120,.85)" : "#7a5200"; c.lineWidth = r * (f.pent ? 0.035 : 0.03); c.stroke(); });
  },
  over(c, r, s) { glints(c, r, s, kugelDrehung(s.a), 3, 0.9, "#fff1b0"); },
  trail(c, pts, r, t) {
    ballPunkte(pts, 1, (p, u) => {
      const x = p.x + (hash(p.id * 3) - 0.5) * r * 1.4, y = p.y + (hash(p.id * 5) - 0.5) * r * 1.2 + u * u * r;
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u));
      if (p.id % 4 === 0) {
        const fl = Math.cos(t * 12 + p.id), w = r * 0.3 * Math.max(0.15, Math.abs(fl)), h = r * 0.3;
        c.globalAlpha = ballDeckkraft * (p.k * Math.min(1, (1 - u) * 1.8));
        c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fillStyle = fl > 0 ? "#ffe066" : "#f5c518"; c.fill(); c.strokeStyle = "#b07d00"; c.lineWidth = Math.max(1, r * 0.035); c.stroke();
        c.beginPath(); c.ellipse(x - w * 0.25, y - h * 0.3, w * 0.25, h * 0.2, 0, 0, TAU); c.fillStyle = "rgba(255,255,240,.8)"; c.fill();
      } else ballFunke(c, x, y, r * 0.12 * (0.5 + 0.5 * Math.abs(Math.sin(t * 10 + p.id))), "#ffe27a");
    });
    c.globalAlpha = ballDeckkraft;
  },
};
