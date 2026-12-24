// Candy: Lutscher-Wirbel; Spur aus bunten Zuckerstreuseln
import { ballDeckkraft, ballGlanz, ballPunkte, ballTextur, clamp, mix, TAU, hash } from "../../zeichnen.js";

const CANDY = [[255, 79, 139], [255, 246, 250], [62, 224, 180], [255, 246, 250], [255, 210, 63], [255, 246, 250], [142, 125, 255], [255, 246, 250]];
const candyTex = () => ballTextur("candy", 256, (x, S) => {
  const im = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const dx = (i + 0.5) / S * 2 - 1, dy = (j + 0.5) / S * 2 - 1, v = (Math.atan2(dy, dx) / TAU + Math.hypot(dx, dy) * 1.2) * 8;
    const k = ((Math.floor(v) % 8) + 8) % 8, f = v - Math.floor(v), e = clamp((f - 0.94) / 0.06, 0, 1), p = CANDY[k], q = CANDY[(k + 1) % 8], o = (j * S + i) * 4;
    im.data[o] = mix(p[0], q[0], e); im.data[o + 1] = mix(p[1], q[1], e); im.data[o + 2] = mix(p[2], q[2], e); im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0);
});

export default {
  shade: 0.8,
  draw(c, r, s) {
    c.save(); c.rotate(s.a + s.t * 1.3); c.drawImage(candyTex(), -r * 1.05, -r * 1.05, 2.1 * r, 2.1 * r); c.restore();
    ballGlanz(c, r, 0.75);
  },
  trail(c, pts, r) {
    const pal = ["#ff4f8b", "#3ee0b4", "#ffd23f", "#8e7dff", "#ffffff"];
    ballPunkte(pts, 1, (p, u) => {
      const x = p.x + (hash(p.id * 3) - 0.5) * r * 1.3, y = p.y + (hash(p.id * 5) - 0.5) * r * 1.1 + u * u * r * 1.5;
      c.save(); c.translate(x, y); c.rotate(hash(p.id) * TAU + u * 6); c.globalAlpha = ballDeckkraft * (p.k * (1 - u));
      c.beginPath(); c.lineCap = "round"; c.moveTo(-r * 0.1, 0); c.lineTo(r * 0.1, 0); c.strokeStyle = pal[p.id % 5]; c.lineWidth = r * 0.08; c.stroke();
      c.restore();
    });
  },
};
