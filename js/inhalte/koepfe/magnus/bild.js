// Magnus: silberne, nach hinten gekämmte Haare mit Kammspuren, runde pinke Brille mit Bügel
import { INK, circ, shade, stroke, box, shape, lokal, pfad, hair, shine, stuecke, kern, gedreht } from "../../zeichnen.js";

export default {
  kopf: {
    face: { brow: "heavy", browW: 0.8, browCol: c => shade(c.hair, -0.35) },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        hair(ctx, r, lw, [["M", -0.99, 0.02], ["Q", -1.06, -1.0, -0.1, -1.12], ["Q", 0.62, -1.18, 0.9, -0.82], ["Q", 1.0, -0.66, 0.93, -0.5], ["Q", 0.62, -0.7, 0.2, -0.64],
          ["Q", -0.4, -0.58, -0.7, -0.36], ["Q", -0.9, -0.2, -0.99, 0.02], ["Z"]], c.hair);
        ctx.strokeStyle = shade(c.hair, -0.25); ctx.lineWidth = lw * 0.45;
        [0, 0.14, 0.28].forEach(k => { pfad(ctx, r, [["M", 0.78 - k * 0.3, -0.74 + k * 0.06], ["Q", 0.1 - k * 0.4, -1.0 + k * 0.12, -0.75 + k * 0.05, -0.55 + k * 0.4]]); ctx.stroke(); });
        shine(ctx, r, lw, c.hair, [["M", 0.45, -0.98], ["Q", 0.0, -1.06, -0.4, -0.95]], 0.55);
        // Brille: Bügel nach hinten, zwei runde Gläser, Steg
        pfad(ctx, r, [["M", -0.37, -0.05], ["Q", -0.65, -0.1, -0.93, -0.06]]); stroke(ctx, lw * 1.6); ctx.strokeStyle = c.acc; ctx.lineWidth = lw * 0.7; ctx.stroke();
        [-1, 1].forEach(s => {
          const gx = (0.14 + s * 0.27) * r, gy = -0.02 * r, gr = r * 0.24;
          circ(ctx, gx, gy, gr); ctx.fillStyle = "rgba(255,180,235,.18)"; ctx.fill();
          ctx.lineWidth = lw * 1.6; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw * 0.75; ctx.strokeStyle = c.acc; ctx.stroke();
          ctx.beginPath(); ctx.arc(gx, gy, gr * 0.7, Math.PI * 1.15, Math.PI * 1.45); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = lw * 0.5; ctx.stroke();
        });
        pfad(ctx, r, [["M", 0.11, -0.06], ["Q", 0.14, -0.12, 0.17, -0.06]]); stroke(ctx, lw * 1.4); ctx.strokeStyle = c.acc; ctx.lineWidth = lw * 0.6; ctx.stroke();
      });
    },
  },
  // Magnetschuss: Hufeisen zieht den Ball, Feldlinien schließen sich um ihn
  spur(c, o) {
    stuecke(c, o.B, 4, (p, k) => { for (const s of [-1, 1]) for (const [lw, col] of [[14, INK], [8, "#ff4fd8"]]) { c.lineWidth = lw * (1 - k * 0.4); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.arc(p.x, p.y, 20 + k * 32, Math.atan2(p.ny * s, p.nx * s) - 0.55, Math.atan2(p.ny * s, p.nx * s) + 0.55); c.stroke(); } });
    if (o.an) gedreht(c, o.x, o.y, Math.atan2(o.b.vy, o.b.vx), () => {
      const r = o.r * 1.55; c.lineCap = "butt"; for (const [lw, col, e] of [[26, INK, 0.08], [17, "#ff3b5c", 0]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.arc(-2, 0, r, Math.PI * 0.5 - e, Math.PI * 1.5 + e); c.stroke(); }
      for (const s of [-1, 1]) shape(c, box(-3, s * r - 8, 17, 16, 2), "#f2f5ff", INK, 4);
    });
    kern(c, o, "#ffd9f6", 1.2);
  },
};
