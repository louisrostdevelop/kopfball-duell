// Pixel: 16 × 16 Bildpunkte großer Fußball; Spur aus Pixel-Kreuzen
import { ballDeckkraft, ballPunkte, flaechenPfad, FUSSBALL, kugelDrehung, TAU } from "../../zeichnen.js";

// 24 Drehstufen werden einmal gerendert und danach nur noch skaliert
const PIXF = [];
function pixFrame(st) {
  const N = 16, hr = N / 2, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const x = cv.getContext("2d", { willReadFrequently: true }), R = kugelDrehung(st * TAU / 24);
  x.setTransform(1, 0, 0, 1, hr, hr); x.fillStyle = "#fff"; x.fillRect(-hr, -hr, N, N);
  FUSSBALL.forEach(f => { if (!f.pent || R(f.c)[2] < -0.2) return; flaechenPfad(x, f, R, hr); x.fillStyle = f.id % 4 === 1 ? "#0f0" : "#000"; x.fill(); });
  const im = x.getImageData(0, 0, N, N), d = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = (j * N + i) * 4, px = (i + 0.5) / hr - 1, py = (j + 0.5) / hr - 1, rr = Math.hypot(px, py);
    let col = d[o + 1] > 160 && d[o] < 100 ? PIX.green : d[o] > 128 ? PIX.white : PIX.black;
    if (rr > 0.78 && col !== PIX.black) col = col === PIX.green ? [37, 163, 95] : [190, 194, 206];
    if (Math.hypot(px + 0.42, py + 0.42) < 0.2) col = [255, 255, 255];
    d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return cv;
}
const PIX = { white: [247, 245, 239], black: [20, 22, 31], green: [61, 220, 132] };

export default {
  shade: false,
  draw(c, r, s) {
    const st = ((Math.round(s.a / (TAU / 24)) % 24) + 24) % 24;
    if (!PIXF[st]) PIXF[st] = pixFrame(st);
    c.imageSmoothingEnabled = false; c.drawImage(PIXF[st], -r, -r, 2 * r, 2 * r); c.imageSmoothingEnabled = true;
  },
  trail(c, pts, r) {
    const g = r * 0.25;
    ballPunkte(pts, 3, (p, u) => {
      const al = Math.ceil((1 - u) * 4) / 4 * p.k;
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j], n) => {
        const x = Math.round(p.x / g) * g + i * g, y = Math.round(p.y / g) * g + j * g;
        c.globalAlpha = ballDeckkraft * (al * (n ? 0.6 : 1)); c.fillStyle = n ? "#3ddc84" : "#f7f5ef"; c.fillRect(x - g / 2, y - g / 2, g, g);
      });
    });
    c.globalAlpha = ballDeckkraft;
  },
};
