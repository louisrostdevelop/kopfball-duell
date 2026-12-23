// Rocco: kurze Haare mit Tolle, Rennbrille hochgeschoben auf der Stirn (Augen frei)
import { INK, TAU, shade, stroke, poly, shape, headClip, glint, lokal, pfad, hair, shine, stuecke, wolke, kern, gedreht, warnstrich } from "../../zeichnen.js";

export default {
  kopf: {
    face: { brow: "heavy", browW: 0.85 },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        hair(ctx, r, lw, [["M", -0.99, -0.02], ["Q", -1.05, -1.0, -0.05, -1.08], ["Q", 0.5, -1.25, 0.86, -1.02], ["Q", 0.78, -0.92, 0.9, -0.74], ["Q", 0.98, -0.6, 0.94, -0.42],
          ["Q", 0.3, -0.62, -0.5, -0.5], ["Q", -0.82, -0.36, -0.99, -0.02], ["Z"]], c.hair);
        shine(ctx, r, lw, c.hair, [["M", 0.05, -1.04], ["Q", 0.45, -1.12, 0.7, -1.0]]);
        // Gummiband rund um den Kopf
        headClip(ctx, 0, 0, r, lw * 0.5);
        pfad(ctx, r, [["M", -1.1, -0.66], ["Q", 0.1, -0.86, 1.1, -0.62]]); ctx.lineWidth = r * 0.13; ctx.strokeStyle = INK; ctx.stroke();
        ctx.lineWidth = r * 0.07; ctx.strokeStyle = "#3a3f55"; ctx.stroke();
        ctx.restore();
        // Gläser
        [-1, 1].forEach(s => {
          const gx = (0.14 + s * 0.28) * r, gy = -0.74 * r, gr = r * 0.2;
          ctx.beginPath(); ctx.roundRect(gx - gr * 1.05, gy - gr * 0.82, gr * 2.1, gr * 1.64, gr * 0.7);
          ctx.lineWidth = lw * 2.6; ctx.strokeStyle = "#fff"; ctx.stroke();
          ctx.fillStyle = "#2b2f45"; ctx.fill(); stroke(ctx, lw);
          ctx.beginPath(); ctx.roundRect(gx - gr * 0.78, gy - gr * 0.56, gr * 1.56, gr * 1.12, gr * 0.5);
          const g = ctx.createLinearGradient(gx - gr, gy - gr, gx + gr, gy + gr); g.addColorStop(0, shade(c.acc, 0.45)); g.addColorStop(0.5, c.acc); g.addColorStop(1, shade(c.acc, -0.35));
          ctx.fillStyle = g; ctx.fill();
          glint(ctx, gx - gr * 0.35, gy - gr * 0.2, gr * 0.22);
        });
        pfad(ctx, r, [["M", 0.0, -0.74], ["L", 0.28, -0.74]]); stroke(ctx, lw * 1.4);
      });
    },
  },
  // Rakete: Flossen und Spitze am Ball, Qualm in Ballen
  spur(c, o) {
    const los = o.b.fxP === 1 || !o.an, a = los ? Math.atan2(o.b.vy || -1, o.b.vx || o.dir) : -Math.PI / 2, r = o.r;
    if (los) stuecke(c, o.B, 2, (p, k, z) => wolke(c, p.x + p.nx * (z - 0.5) * 26, p.y + p.ny * (z - 0.5) * 26, 13 + k * 22, k < 0.35 ? "#ffd9a0" : "#dfe5f2"));
    else for (let k = 0; k < 5; k++) { const ph = (o.t * 1.8 + k / 5) % 1; c.globalAlpha = 1 - ph; wolke(c, o.x + Math.sin(k * 2.6) * 34 * ph, o.y + r * 2 + ph * 46, 8 + ph * 13, "#dfe5f2"); } c.globalAlpha = 1;
    if (o.an) gedreht(c, o.x, o.y, a, () => {
      const f = 1 + 0.18 * Math.sin(o.t * 60); shape(c, poly([[-r * 0.9, -r * 0.7], [-r * (los ? 3.4 : 2.3) * f, 0], [-r * 0.9, r * 0.7]]), "#ff9a26", INK, 5); c.fillStyle = "#ffe14d"; c.beginPath(); poly([[-r * 0.9, -r * 0.4], [-r * (los ? 2.4 : 1.7) * f, 0], [-r * 0.9, r * 0.4]])(c); c.fill();
      for (const s of [-1, 1]) shape(c, poly([[-r * 0.1, s * r * 0.9], [-r * 1.5, s * r * 1.75], [-r * 1.05, s * r * 0.5]]), "#ff3d6e", INK, 5);
      shape(c, q => { q.moveTo(r * 0.5, -r); q.quadraticCurveTo(r * 1.6, -r * 0.7, r * 2.2, 0); q.quadraticCurveTo(r * 1.6, r * 0.7, r * 0.5, r); q.closePath(); }, "#ff3d6e", INK, 5);
    });
    kern(c, o, "#fff");
  },
  // Vor dem Start: gestrichelte Flugbahn und Kreis am Ziel
  dazu(c, b, t) {
    if (b.fxP !== 0) return;
    warnstrich(c, t); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.fxTX, b.fxTY); c.stroke();
    c.setLineDash([]); c.beginPath(); c.arc(b.fxTX, b.fxTY, 26, 0, TAU); c.stroke();
  },
};
