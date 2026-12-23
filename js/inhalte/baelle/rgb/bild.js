// RGB-Gamer: dunkler Ball mit Waben und umlaufend leuchtenden Nähten; Spur als Regenbogenband
import { BALL_FUENFECKE, ballBand, ballDeckkraft, fuenfeckPfad, kegelVerlauf, TAU } from "../../zeichnen.js";

const HEX = (() => {
  const out = [], h = 0.2, w = Math.sqrt(3) * h;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = i * w + (j % 2 ? w / 2 : 0), y = j * h * 1.5; if (Math.hypot(x, y) < 1.3) out.push([x, y]); }
  return { out, h };
})();
const rainbow = (c, rot, r) => kegelVerlauf(c, rot, r, Array.from({ length: 7 }, (_, i) => `hsl(${i * 60},100%,58%)`));

export default {
  shade: 0.7,
  draw(c, r, s) {
    c.fillStyle = "#0c0d14"; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.rotate(s.a);
    c.strokeStyle = "#1f2232"; c.lineWidth = r * 0.025; c.beginPath();
    HEX.out.forEach(([x, y]) => { for (let k = 0; k <= 6; k++) { const a = Math.PI / 6 + k * TAU / 6, px = (x + Math.cos(a) * HEX.h) * r, py = (y + Math.sin(a) * HEX.h) * r; if (k) c.lineTo(px, py); else c.moveTo(px, py); } });
    c.stroke();
    c.fillStyle = "#171a2a"; BALL_FUENFECKE.forEach(p => { fuenfeckPfad(c, r, p); c.fill(); });
    const path = () => { c.beginPath(); BALL_FUENFECKE.forEach(p => { for (let k = 0; k <= 5; k++) { const a = p[3] - Math.PI / 2 + k * TAU / 5, x = (p[0] + Math.cos(a) * p[2]) * r, y = (p[1] + Math.sin(a) * p[2]) * r; if (k) c.lineTo(x, y); else c.moveTo(x, y); } }); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; c.moveTo(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34); c.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); } };
    const g = rainbow(c, -s.t * 2.5, r); c.lineJoin = "round"; c.lineCap = "round";
    path(); c.strokeStyle = g; c.globalAlpha = ballDeckkraft * (0.28); c.lineWidth = r * 0.2; c.stroke();
    c.globalAlpha = ballDeckkraft; c.lineWidth = r * 0.075; c.stroke();
    c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = r * 0.022; c.stroke();
    c.restore();
  },
  trail(c, pts, r, t) {
    ballBand(c, pts, u => r * 1.3 * (1 - u * 0.8), (u, p) => `hsla(${(p.id * 24 + t * 300) % 360},100%,60%,${0.75 * p.k * (1 - u)})`);
    ballBand(c, pts, u => r * 0.3 * (1 - u), (u, p) => `rgba(255,255,255,${0.7 * p.k * (1 - u)})`);
  },
};
