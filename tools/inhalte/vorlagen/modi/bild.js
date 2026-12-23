// Vorlage: Abendwiese; drei Punkte am Ball zählen die Berührungen bis zum Hüpfer
import { COL, INK, W, ell, glow, lin, shape } from "../../zeichnen.js";

const huegel = (c, x0, x1, y, h, col, n) => shape(c, q => { q.moveTo(x0, y + 60); for (let x = x0; x <= x1; x += 24) q.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(x * 0.004 * n + n))); q.lineTo(x1, y + 60); q.closePath(); }, col, INK, 4);

export default kit => ({
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, kit.FT, [[0, "#3b2f7a"], [0.6, "#e2668a"], [1, "#ffc56e"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, kit.FT - R.y0);
    glow(b, W * 0.7, 210, 340, "255,226,150", 0.8);
    huegel(b, R.x0, R.x1, 280, 90, "#7a4f8f", 1); huegel(b, R.x0, R.x1, 320, 70, "#4c7a5a", 2);
    kit.pitch(b, R, "#4fa35c", "#479653", null); kit.fieldLines(b, "rgba(255,255,255,.75)", R); kit.front(b, R, "", "#1d3a2a", "", true);
  },
  // direkt nach dem Ball; s.z = eigener Zustand aus mechanik.js (auch in der Wiederholung)
  amBall(c, ball, s) {
    for (let i = 0; i < 3; i++) shape(c, ell(ball.x + (i - 1) * 14, ball.y - ball.r - 14, 5, 5), i < s.z.n ? COL.gold : "#fff", INK, 2.5);
  },
});
