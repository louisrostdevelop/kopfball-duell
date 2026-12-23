// Crashout: das Bild springt wie Glas, rot flackernder Rand, Dampf zischt aus dem Netz
import { back, bigText, eo, fade, G, INK, rand, schriftOrt, screenSize, TAU } from "../../zeichnen.js";

export default {
  dur: 2.6,
  start(s, a) {
    a.shake(26); a.flash("#ff2a2a", 0.55);
    s.x += s.dir * 30; // Einschlag knapp vor dem Netz, damit die Risse im Bild liegen
    const line = (x, y, ang, n, len) => { const pts = [[x, y]]; for (let k = 0; k < n; k++) { ang += rand(-0.45, 0.45); const l = rand(len * 0.7, len * 1.3); x += Math.cos(ang) * l; y += Math.sin(ang) * l; pts.push([x, y]); } return pts; };
    s.cracks = [];
    for (let j = 0; j < 10; j++) {
      const c = line(s.x, s.y, j / 10 * TAU + rand(-0.2, 0.2), 7, 42); s.cracks.push(c);
      const b = c[3]; s.cracks.push(line(b[0], b[1], Math.atan2(b[1] - s.y, b[0] - s.x) + rand(0.5, 0.9) * (j % 2 ? 1 : -1), 3, 30));
    }
    s.hole = Array.from({ length: 12 }, (_, k) => 18 + (k % 2 ? rand(0, 8) : rand(12, 22)));
    for (let i = 0; i < a.n(26); i++) { const ang = rand(0, TAU), sp = rand(300, 900); a.P({ type: "shard", x: s.x, y: s.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 200, life: rand(0.8, 1.4), size: rand(6, 12), col: i % 2 ? "#fff" : "#ff8a80", rot: ang, vr: rand(-10, 10), g: 1000, drag: 1.2 }); }
    for (let i = 0; i < a.n(16); i++) a.P({ type: "smoke", x: s.x + rand(-40, 40), y: G - 20, vx: rand(-60, 60) + s.dir * 40, vy: rand(-280, -120), life: rand(1, 1.7), size: rand(14, 24), col: "rgba(255,255,255,.6)", drag: 1 });
  },
  front(ctx, s) {
    const pr = eo(s.t / 0.25);
    ctx.save(); ctx.globalAlpha = fade(s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.rect(s.x - 1000, -2000, 2000, G - 4 + 2000); ctx.clip(); // nicht unter den Rasen
    // Risse: vorne dick, nach außen dünn; erst dunkle Kontur, dann weißes Glas
    for (const [k0, col] of [[1, INK], [0.45, "#fff"]]) {
      ctx.strokeStyle = col;
      for (const c of s.cracks) {
        const n = (c.length - 1) * pr;
        for (let k = 0; k < n; k++) {
          const q = Math.min(1, n - k), [x0, y0] = c[k], [x1, y1] = c[k + 1];
          ctx.lineWidth = (2 + 9 * (1 - k / (c.length - 1))) * k0 + (k0 < 1 ? 0 : 2);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); ctx.stroke();
        }
      }
    }
    // Einschlag-Loch
    const hs = back(s.t / 0.15);
    ctx.beginPath(); s.hole.forEach((r, k) => { const a = k / s.hole.length * TAU; ctx.lineTo(s.x + Math.cos(a) * r * hs, s.y + Math.sin(a) * r * hs); }); ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
    if (s.t > 0.15) {
      const q = s.t - 0.15, sh = Math.max(0, 1 - q * 1.5), { x, y, k } = schriftOrt(s);
      ctx.globalAlpha = fade(s); bigText(ctx, "CRASH OUT", x + Math.sin(q * 40) * 5 * sh, y + Math.cos(q * 33) * 4 * sh, 66 * k, "#ff3b30", -0.06 * s.dir, back(q / 0.25)); ctx.globalAlpha = 1;
    }
  },
  screen(ctx, s) {
    if (s.t > 1.5) return;
    const [w, h] = screenSize(ctx), a = (0.26 + 0.1 * Math.sin(s.t * 14)) * (1 - s.t / 1.5) ** 1.5;
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7);
    g.addColorStop(0, "rgba(255,0,0,0)"); g.addColorStop(1, `rgba(255,20,20,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  },
};
