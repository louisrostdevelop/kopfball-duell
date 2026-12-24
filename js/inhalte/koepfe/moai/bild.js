// Stonehead: Moai mit Augenhöhlen, langer Nase, langem Kinn
import { G, INK, circ, shade, stroke, poly, shape, jawBack, jawCover, stuecke, wolke, kern, gedreht, warnkreis, ballScheibe } from "../../zeichnen.js";

// Außenkante des langen Kinns
function moaiJaw(ctx, x, y, r) {
  return () => { ctx.moveTo(x - r * 0.88, y + r * 0.34); ctx.lineTo(x - r * 0.74, y + r * 0.98); ctx.quadraticCurveTo(x, y + r * 1.08, x + r * 0.74, y + r * 0.98); ctx.lineTo(x + r * 0.88, y + r * 0.34); };
}

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) {
      jawBack(ctx, moaiJaw(ctx, x, y, r), lw);
    },
    face: {
      eye: "socket", eyeY: -0.06, eyeGap: 0.95, brow: "heavy", browW: 1.5, blush: false,
      browCol: c => shade(c.skin, -0.4),
      under(ctx, c, x, y, r, dir, lw) { jawCover(ctx, c, x, y, r, moaiJaw(ctx, x, y, r), lw); },
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const fx = P.fx, by = P.ey - P.es * 0.6, ny = y + r * 0.34, off = dir * r * 0.1;
        ctx.beginPath(); ctx.moveTo(fx - r * 0.07, by); ctx.lineTo(fx + r * 0.07, by); ctx.lineTo(fx + r * 0.19 + off, ny); ctx.lineTo(fx - r * 0.17 + off, ny); ctx.closePath();
        ctx.fillStyle = shade(c.skin, 0.12); ctx.fill(); stroke(ctx, lw * 0.7);
        const mx = fx + off * 0.5, my = y + r * 0.6, m = P.mood;
        const bend = m === "happy" ? 0.1 : m === "sad" ? -0.1 : 0;
        ctx.beginPath(); ctx.moveTo(mx - r * 0.3, my - r * bend); ctx.quadraticCurveTo(mx, my + r * bend, mx + r * 0.3, my - r * bend);
        if (m === "angry") { ctx.moveTo(mx - r * 0.24, my + r * 0.07); ctx.lineTo(mx + r * 0.24, my + r * 0.07); }
        stroke(ctx, lw * 1.1);
        ctx.beginPath(); ctx.moveTo(mx - r * 0.2, my + r * 0.14); ctx.lineTo(mx + r * 0.2, my + r * 0.14); ctx.strokeStyle = shade(c.skin, -0.3); ctx.lineWidth = lw * 0.7; ctx.stroke();
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      ctx.fillStyle = shade(c.skin, -0.25);
      [[-0.55, -0.55, 0.05], [0.5, -0.7, 0.04], [-0.7, 0.2, 0.045], [0.62, 0.05, 0.05], [-0.25, -0.82, 0.035], [-0.5, 0.8, 0.04]].forEach(([dx, dy, s]) => { circ(ctx, x + dx * r, y + dy * r, s * r); ctx.fill(); });
      ctx.beginPath(); ctx.moveTo(x - dir * r * 0.75, y - r * 0.35); ctx.lineTo(x - dir * r * 0.6, y - r * 0.2); ctx.lineTo(x - dir * r * 0.66, y - r * 0.02);
      ctx.strokeStyle = shade(c.skin, -0.35); ctx.lineWidth = lw * 0.6; ctx.stroke();
    },
  },
  // Steinschlag: Staubwolken und Splitter; rollt der Stein, reißt der Boden auf
  spur(c, o) {
    if (o.b.fxP === 3) { c.lineCap = "round"; for (const [lw, col] of [[7, "rgba(10,18,48,.75)"], [2.5, "rgba(255,255,255,.35)"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); o.B.forEach((p, i) => { const y = G + 3 + (p.id % 2 ? 6 : -2); if (i) c.lineTo(p.x, y); else c.moveTo(p.x, y); }); c.stroke(); } }
    stuecke(c, o.B, 2, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 50, y = p.y + p.ny * (z - 0.5) * 50; if (p.id % 6) wolke(c, x, y, 15 + k * 17, k < 0.4 ? "#d6d4c8" : "#b4b3a8"); else gedreht(c, x, y - 10, z * 6 + k * 5, () => shape(c, poly([[-17, -7], [-3, -18], [17, -6], [11, 14], [-11, 15]]), "#7b7e75", INK, 4)); });
    kern(c, o, "#e6e4d8", 1.2);
  },
  // Warnung am Boden, wo der Stein aufschlägt
  dazu(c, b, t) { if (b.fxP === 0) warnkreis(c, b.fxTX - (b.fxO ? -1 : 1) * 160, t); },
  // Der Ball ist ein Stein mit Rissen
  kleid(c, r, b) {
    c.rotate(b.a || 0); ballScheibe(c, r, "#c2c5bb", "#6e716a");
    c.strokeStyle = "#4b4e48"; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.2); c.lineTo(-r * 0.1, 0); c.lineTo(r * 0.2, -r * 0.5); c.moveTo(-r * 0.1, 0); c.lineTo(r * 0.1, r * 0.6); c.stroke();
  },
};
