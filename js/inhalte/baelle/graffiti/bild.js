// Graffiti: gesprühte Tags mit laufenden Farbtropfen; Spur aus bunten Sprühpunkten
import { BALL_TINTE, ballDeckkraft, ballFunke, ballPunkte, circ, hash } from "../../zeichnen.js";

// frei erfundene Tags aus der Gaming-/Meme-Sprache, als Bubble-Letters gesprüht
const TAGS = [
  { txt: "GG", x: -0.08, y: -0.3, z: 0.64, rot: -0.16, col: "#ff3d8b" },
  { txt: "W", x: 0.36, y: 0.36, z: 0.62, rot: 0.2, col: "#ffd23f" },
  { txt: "KO", x: -0.45, y: 0.4, z: 0.42, rot: 0.28, col: "#2bd9fe" },
];
const SPLAT = Array.from({ length: 26 }, (_, i) => [hash(i * 3.3) * 2 - 1, hash(i * 7.7) * 2 - 1, 0.015 + hash(i * 1.9) * 0.035, ["#ff3d8b", "#ffd23f", "#2bd9fe", "#7d5cff", BALL_TINTE][i % 5]]);

export default {
  draw(c, r, s) {
    c.fillStyle = "#f3efe6"; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.rotate(s.a);
    SPLAT.forEach(([x, y, z, col]) => { circ(c, x * r, y * r, z * r); c.fillStyle = col; c.fill(); });
    ballFunke(c, r * 0.58, -r * 0.5, r * 0.2, "#7d5cff");
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    TAGS.forEach(tg => {
      c.save(); c.translate(tg.x * r, tg.y * r); c.rotate(tg.rot);
      c.font = `900 ${tg.z * r}px "Arial Black", "Segoe UI Black", system-ui, sans-serif`;
      c.fillStyle = BALL_TINTE; c.strokeStyle = BALL_TINTE; c.lineWidth = r * 0.13;
      c.strokeText(tg.txt, r * 0.05, r * 0.06); c.fillText(tg.txt, r * 0.05, r * 0.06);
      c.strokeText(tg.txt, 0, 0);
      c.fillStyle = tg.col; c.fillText(tg.txt, 0, 0);
      c.lineWidth = r * 0.025; c.strokeStyle = "rgba(255,255,255,.75)"; c.strokeText(tg.txt, -r * 0.02, -r * 0.03);
      c.restore();
    });
    c.restore();
    // Tropfen laufen immer nach unten, egal wie der Ball steht
    const ca = Math.cos(s.a), sa = Math.sin(s.a);
    TAGS.forEach((tg, i) => {
      const X = (tg.x * ca - tg.y * sa) * r, Y = (tg.x * sa + tg.y * ca) * r + tg.z * r * 0.28;
      const u = (s.t * 0.35 + hash(i * 5.1)) % 1, len = r * 0.4 * u, w = r * 0.045;
      c.beginPath(); c.moveTo(X - w, Y); c.lineTo(X - w * 0.8, Y + len); c.arc(X, Y + len, w * 0.8, Math.PI, 0, true); c.lineTo(X + w, Y); c.closePath();
      c.globalAlpha = ballDeckkraft * (1 - u * u); c.fillStyle = tg.col; c.fill(); c.globalAlpha = ballDeckkraft;
    });
  },
  trail(c, pts, r) {
    const pal = ["#ff3d8b", "#ffd23f", "#2bd9fe", "#7d5cff"];
    ballPunkte(pts, 1, (p, u) => {
      for (let j = 0; j < 5; j++) {
        const h1 = hash(p.id * 3 + j), h2 = hash(p.id * 7 + j * 11), spread = r * (0.45 + u * 1.1);
        circ(c, p.x + (h1 - 0.5) * 2 * spread, p.y + (h2 - 0.5) * 2 * spread, r * (0.06 + 0.1 * hash(p.id + j * 5)) * (1 - u * 0.4));
        c.fillStyle = pal[(p.id + j) % 4]; c.globalAlpha = ballDeckkraft * (p.k * (1 - u) * 0.9); c.fill();
      }
    });
    c.globalAlpha = ballDeckkraft;
  },
};
