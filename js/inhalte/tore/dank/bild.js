// Dank 2016: Hitmarker, Lens-Flare, Regenbogen-Pixel, bunte "wow"-Schrift, Sonnenbrille fällt auf den Torschützen
import { back, clamp, displayFont, eo, fade, G, INK, rand, schriftOrt, screenSize, TAU } from "../../zeichnen.js";

const WOERTER = ["wow", "such goal", "very dank"];

export default {
  dur: 2.9,
  react: { me: "shades" },
  start(s, a) {
    a.shake(14); a.flash("#fff", 0.35);
    for (let i = 0; i < a.n(60); i++) { const ang = rand(0, TAU), sp = rand(300, 1000); a.P({ type: "pix", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 150, g: 600, drag: 1.5, life: rand(0.8, 1.6), size: rand(6, 12), col: `hsl(${(i * 37) % 360},100%,60%)` }); }
    s.hits = [[-150, 60], [-60, -40], [-200, -60], [40, 70], [-110, 150]].map(([dx, dy], j) => ({ x: s.x + s.dir * (220 + dx), y: Math.min(G - 40, s.y + dy), t0: j * 0.12 }));
    s.words = WOERTER.map((txt, j) => ({ txt, x: [-60, 70, -10][j] * s.dir, y: [-8, 50, 112][j], t0: 0.2 + j * 0.25, col: ["#ff00e6", "#00ffea", "#ffe600"][j], rot: [-0.18, 0.12, -0.05][j] * s.dir }));
  },
  front(ctx, s) {
    const f = fade(s), t = s.t, { x, y, k: m } = schriftOrt(s);
    // Lens-Flare
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.max(0, 1 - t / 1.6);
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 130); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.3, "rgba(255,230,160,.5)"); g.addColorStop(1, "rgba(255,200,120,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, 130, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(s.x, s.y, 360, 4, 0, 0, TAU); ctx.fill();
    for (let k = 1; k <= 3; k++) { ctx.fillStyle = `hsla(${k * 90},100%,70%,.25)`; ctx.beginPath(); ctx.arc(s.x + s.dir * k * 110, s.y - k * 30, 14 + k * 9, 0, TAU); ctx.fill(); }
    ctx.restore();
    // Hitmarker
    ctx.save(); ctx.lineCap = "square";
    for (const h of s.hits) {
      const k = t - h.t0; if (k < 0 || k > 0.4) continue;
      const sc = 1.6 - eo(k / 0.15) * 0.6; ctx.globalAlpha = clamp((0.4 - k) / 0.12, 0, 1);
      for (const [w, c] of [[9, INK], [4.5, "#fff"]]) {
        ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath();
        for (const q of [0.25, 0.75, 1.25, 1.75]) { const ang = q * Math.PI; ctx.moveTo(h.x + Math.cos(ang) * 10 * sc, h.y + Math.sin(ang) * 10 * sc); ctx.lineTo(h.x + Math.cos(ang) * 28 * sc, h.y + Math.sin(ang) * 28 * sc); }
        ctx.stroke();
      }
    }
    ctx.restore();
    // "wow" in bunter Comic-Schrift
    for (const w of s.words) {
      const k = t - w.t0; if (k < 0) continue;
      ctx.save(); ctx.globalAlpha = f; ctx.translate(x + w.x * m, y + w.y * m); ctx.rotate(w.rot); const sc = back(k / 0.2) * m; ctx.scale(sc, sc);
      ctx.font = `56px 'Comic Sans MS', 'Comic Neue', 'Chalkboard SE', ${displayFont()}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      ctx.lineWidth = 20; ctx.strokeStyle = "#fff"; ctx.strokeText(w.txt, 0, 0); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.strokeText(w.txt, 0, 0); ctx.fillStyle = w.col; ctx.fillText(w.txt, 0, 0);
      ctx.restore();
    }
  },
  screen(ctx, s) {
    if (s.t > 1.6) return;
    const [w, h] = screenSize(ctx);
    ctx.save(); ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = `hsla(${(s.t * 300) % 360},100%,50%,${0.22 * (1 - s.t / 1.6)})`; ctx.fillRect(0, 0, w, h); ctx.restore();
  },
};
