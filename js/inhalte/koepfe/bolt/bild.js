// Bolt: hoher gelber Irokese mit Sticker-Rand, rasierte Seiten, Blitz-Tattoo an der Schläfe
import { INK, TAU, shade, stroke, headClip, lokal, pfad, hair, shine, kern, hash } from "../../zeichnen.js";

export default {
  kopf: {
    face: { brow: "heavy", browW: 0.85, browCol: c => shade(c.hair, -0.45) },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        // rasierte Seiten: etwas dunklere Haut oben
        headClip(ctx, 0, 0, r, lw);
        pfad(ctx, r, [["M", -1.1, -0.2], ["Q", -0.2, -0.62, 1.1, -0.42], ["L", 1.1, -1.2], ["L", -1.1, -1.2], ["Z"]]);
        const sg = ctx.createLinearGradient(0, -r, 0, -r * 0.3); sg.addColorStop(0, shade(c.skin, -0.22)); sg.addColorStop(1, shade(c.skin, -0.1));
        ctx.fillStyle = sg; ctx.fill();
        ctx.restore();
        // Irokese
        hair(ctx, r, lw, [["M", -0.55, -0.8], ["L", -0.74, -1.2], ["L", -0.36, -1.06], ["L", -0.36, -1.44], ["L", -0.06, -1.14], ["L", 0.08, -1.52], ["L", 0.3, -1.12],
          ["L", 0.56, -1.38], ["L", 0.6, -1.0], ["L", 0.88, -1.04], ["L", 0.72, -0.72], ["Q", 0.1, -0.98, -0.55, -0.8], ["Z"]], c.hair);
        shine(ctx, r, lw, c.hair, [["M", -0.2, -1.04], ["L", -0.28, -1.28]]); shine(ctx, r, lw, c.hair, [["M", 0.16, -1.06], ["L", 0.12, -1.32]]);
        // Blitz an der hinteren Schläfe
        pfad(ctx, r, [["M", -0.6, -0.42], ["L", -0.74, -0.18], ["L", -0.62, -0.2], ["L", -0.72, 0.02], ["L", -0.5, -0.26], ["L", -0.62, -0.24], ["L", -0.5, -0.42], ["Z"]]);
        ctx.fillStyle = c.acc; ctx.fill(); stroke(ctx, lw * 0.45);
      });
    },
  },
  // Donner: gezackter Blitz als Bahn, kleine Entladungen am Ball
  spur(c, o) {
    const B = o.B.filter((p, i) => !i || p.id % 3 === 0);
    for (const [w, col] of [[26, INK], [17, "#ffb800"], [8, "#fffbd0"]]) { c.lineJoin = "miter"; c.lineCap = "round"; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); B.forEach((p, i) => { const q = i ? (p.id % 2 ? 1 : -1) * 24 : 0, x = p.x + p.nx * q, y = p.y + p.ny * q; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke(); }
    const s = Math.floor(o.t * 14);
    for (let k = 0; k < (o.hi ? 4 : 2); k++) { const a = hash(s + k * 9) * TAU, r = o.r; for (const [w, col] of [[9, INK], [4.5, "#ffe14d"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); c.lineTo(o.x + Math.cos(a + 0.35) * r * 1.6, o.y + Math.sin(a + 0.35) * r * 1.6); c.lineTo(o.x + Math.cos(a - 0.1) * r * 1.8, o.y + Math.sin(a - 0.1) * r * 1.8); c.lineTo(o.x + Math.cos(a + 0.15) * r * 2.5, o.y + Math.sin(a + 0.15) * r * 2.5); c.stroke(); } }
    kern(c, o, "#fff3a0");
  },
};
