// AI-Slop-Glitch: Bild zerfällt in verschobene Streifen, Farbbalken, ein falsch geschriebenes, schmelzendes "GOAOOL"
import { displayFont, fade, INK, rand, schriftOrt, screenSize, TAU, zufallAus } from "../../zeichnen.js";

const WOERTER = ["GOAOOL", "GOOAL", "G0AL", "GOAAAOL", "GAOL", "GOAOOL"];

// Streifen des Bildes verschieben, vor dem eigenen Schriftzug und der Anzeige: beide bleiben lesbar. Springt 6-mal pro
// Sekunde, dazwischen steht das Bild (wirkt gewollt statt flackernd)
function streifen(ctx, s) {
  const [w, h] = screenSize(ctx), k = 1 - s.t / s.dur, step = Math.floor(s.t * 6), u = w / 900;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < (s.q ? 9 : 5); i++) {
    const r = n => zufallAus(step * 31 + i * 7 + n), sh = Math.round((6 + r(1) * 34) * u), sy = Math.round(r(2) * (h - sh)), dx = Math.round((r(3) - 0.5) * 80 * k * u);
    ctx.drawImage(ctx.canvas, 0, sy, w, sh, dx, sy, w, sh);
  }
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? `rgba(0,240,255,${0.22 * k})` : `rgba(255,0,212,${0.22 * k})`; ctx.fillRect(0, zufallAus(step * 17 + i) * h, w, (4 + zufallAus(step * 5 + i) * 22) * u); }
  ctx.restore();
  if (s.q) { ctx.fillStyle = `rgba(0,0,0,${0.12 * k})`; const ls = Math.max(3, Math.round(h / 180)); for (let y = 0; y < h; y += ls * 2) ctx.fillRect(0, y, w, ls); }
  ctx.restore();
}

export default {
  dur: 3,
  react: { opp: "glitch" },
  start(s, a) {
    a.shake(16); a.flash("#ff00d4", 0.3);
    const cols = ["#ff00d4", "#00f0ff", "#b6ff00", "#fff"];
    for (let i = 0; i < a.n(50); i++) { const ang = rand(0, TAU), sp = rand(200, 900); a.P({ type: "pix", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, drag: 2, life: rand(0.6, 1.4), size: rand(6, 14), col: cols[i % 4] }); }
    s.q = a.n(10) >= 10;
  },
  front(ctx, s, a) {
    if (!a.calm) streifen(ctx, s);
    const word = WOERTER[Math.floor(s.t * 3) % WOERTER.length];
    const { x: cx, y: cy, k } = schriftOrt(s), sp = 60, x0 = cx - (word.length - 1) * sp / 2, step = Math.floor(s.t * 6);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); ctx.globalAlpha = fade(s); ctx.font = `80px ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    [...word].forEach((ch, j) => {
      const melt = Math.max(0, s.t - 0.6) * (0.3 + ((j * 37) % 5) * 0.06), x = x0 + j * sp + (zufallAus(step * 7 + j) < 0.15 ? (zufallAus(step + j) - 0.5) * 16 : 0), y = cy + Math.sin(s.t * 6 + j) * 10 + melt * 60;
      ctx.save(); ctx.translate(x, y); ctx.scale(1 - melt * 0.25, 1 + melt);
      ctx.fillStyle = "rgba(255,0,212,.8)"; ctx.fillText(ch, -5, 0); ctx.fillStyle = "rgba(0,240,255,.8)"; ctx.fillText(ch, 5, 0);
      ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText(ch, 0, 0); ctx.fillStyle = "#fff"; ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  },
};
