// King: goldene Krone mit Edelsteinen, weiße gewellte Haare an den Seiten, gezwirbelter Schnurrbart
import { INK, TAU, circ, shade, stroke, poly, shape, mouthStd, glint, lokal, pfad, hair, flamme, stuecke, kern, gedreht, drillinge, nebenbaelle } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      brow: "heavy", browW: 0.85, browCol: c => shade(c.hair, -0.25),
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        mouthStd(ctx, P.fx, y + r * 0.55, r, dir, lw, P.mood, 0.8);
        lokal(ctx, x, y, dir, () => {
          [-1, 1].forEach(sd => {
            const m = u => 0.14 + sd * u;
            pfad(ctx, r, [["M", m(0.02), 0.28], ["Q", m(0.2), 0.2, m(0.34), 0.28], ["Q", m(0.42), 0.32, m(0.44), 0.22], ["Q", m(0.46), 0.38, m(0.26), 0.37], ["Q", m(0.1), 0.37, m(0.02), 0.33], ["Z"]]);
            ctx.fillStyle = c.hair; ctx.fill(); stroke(ctx, lw * 0.6);
          });
        });
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        // Haare: Kappe und Wellen an den Seiten
        hair(ctx, r, lw, [["M", -1.0, 0.2], ["Q", -1.16, 0.0, -1.04, -0.18], ["Q", -1.14, -0.4, -0.98, -0.54], ["Q", -0.92, -1.04, 0.05, -1.02], ["Q", 0.92, -1.0, 0.98, -0.48],
          ["Q", 1.1, -0.3, 1.0, -0.16], ["Q", 0.94, -0.3, 0.86, -0.4], ["Q", 0.4, -0.66, -0.1, -0.6], ["Q", -0.62, -0.56, -0.8, -0.3], ["Q", -0.86, 0.0, -1.0, 0.2], ["Z"]], c.hair);
        // Krone, leicht schräg
        ctx.save(); ctx.translate(0.05 * r, -0.86 * r); ctx.rotate(-0.1);
        const crown = () => pfad(ctx, r, [["M", -0.62, 0.2], ["L", -0.7, -0.36], ["L", -0.32, -0.08], ["L", 0.0, -0.5], ["L", 0.32, -0.08], ["L", 0.7, -0.36], ["L", 0.62, 0.2], ["Q", 0, 0.28, -0.62, 0.2], ["Z"]]);
        crown(); ctx.lineWidth = lw * 2.8; ctx.strokeStyle = "#fff"; ctx.stroke();
        crown(); const g = ctx.createLinearGradient(0, -0.5 * r, 0, 0.25 * r); g.addColorStop(0, "#fff3a0"); g.addColorStop(0.5, "#ffc82e"); g.addColorStop(1, "#d48a00");
        ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw);
        pfad(ctx, r, [["M", -0.6, 0.06], ["Q", 0, 0.14, 0.6, 0.06]]); ctx.strokeStyle = "rgba(160,90,0,.55)"; ctx.lineWidth = lw * 0.6; ctx.stroke();
        [[-0.7, -0.36], [0, -0.5], [0.7, -0.36]].forEach(([u, v]) => { circ(ctx, u * r, v * r, r * 0.07); ctx.fillStyle = "#fff3a0"; ctx.fill(); stroke(ctx, lw * 0.6); });
        [[-0.36, "#ff3d6e"], [0, "#22d3ee"], [0.36, "#3ddc84"]].forEach(([u, col]) => { ctx.beginPath(); ctx.ellipse(u * r, 0.1 * r, r * 0.085, r * 0.07, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); stroke(ctx, lw * 0.55); glint(ctx, (u - 0.03) * r, 0.08 * r, r * 0.025); });
        ctx.restore();
      });
    },
  },
  // Dreifach: drei goldene Bänder mit Kronen, alle gleich
  spur(c, o) {
    if (!o.an) return;
    for (const B of drillinge(o)) {
      flamme(c, B, o.r, [["#ffc81f", 1, 0.95], ["#fff6c0", 0.45, 0.75]], o.t, 0, 0);
      stuecke(c, B, 9, (p, k) => gedreht(c, p.x, p.y - 6, (p.id % 2 ? 0.3 : -0.3) + k, () => shape(c, poly([[-20, 14], [-23, -12], [-9, 0], [0, -19], [9, 0], [23, -12], [20, 14]]), "#ffe14d", INK, 4)));
      if (B[0]) kern(c, { ...o, x: B[0].x, y: B[0].y }, "#fff6c0");
    }
  },
  // Die beiden anderen Bälle: wie der echte
  dazu(c, b, t, o) { nebenbaelle(c, b, o); },
};
