// Brezelini Kickerini: Brezel-Krone, Salzkörner, Schnurrbart
import { INK, circ, shade, box, shape, blob, mouthStd, flamme, stuecke, kern, gedreht } from "../../zeichnen.js";

// Salzkörner mit Schatten
function salt(ctx, r, pts) {
  pts.forEach(([px, py], k) => {
    ctx.save(); ctx.translate(px, py); ctx.rotate(k * 0.9);
    ctx.fillStyle = "rgba(10,18,48,.25)"; ctx.fillRect(-r * 0.035, -r * 0.015, r * 0.08, r * 0.055);
    ctx.fillStyle = "#fff"; ctx.fillRect(-r * 0.045, -r * 0.03, r * 0.08, r * 0.055);
    ctx.restore();
  });
}

export default {
  kopf: {
    back(ctx, c, x, y, r, dir, lw) {
      const k = 0.66, X = dx => x + dx * r * k, Y = dy => y - r * 1.16 + (dy + 0.78) * r * k;
      const brezel = () => {
        ctx.beginPath(); ctx.moveTo(X(-0.35), Y(-0.78));
        ctx.bezierCurveTo(X(0.2), Y(-1.05), X(0.95), Y(-1.0), X(0.7), Y(-1.45));
        ctx.bezierCurveTo(X(0.5), Y(-1.75), X(0.05), Y(-1.62), X(0), Y(-1.35));
        ctx.bezierCurveTo(X(-0.05), Y(-1.62), X(-0.5), Y(-1.75), X(-0.7), Y(-1.45));
        ctx.bezierCurveTo(X(-0.95), Y(-1.0), X(-0.2), Y(-1.05), X(0.35), Y(-0.78));
      };
      const w = r * 0.22;
      brezel(); ctx.lineWidth = w + lw * 4.2; ctx.strokeStyle = "#fff"; ctx.stroke();
      brezel(); ctx.lineWidth = w + lw * 2; ctx.strokeStyle = INK; ctx.stroke();
      brezel(); ctx.lineWidth = w; ctx.strokeStyle = c.hair; ctx.stroke();
      brezel(); ctx.lineWidth = w * 0.28; ctx.strokeStyle = shade(c.hair, 0.3); ctx.stroke();
      salt(ctx, r, [[X(0.55), Y(-1.58)], [X(0.82), Y(-1.2)], [X(-0.55), Y(-1.58)], [X(-0.82), Y(-1.2)], [X(0.28), Y(-1.0)], [X(-0.28), Y(-1.0)]]);
    },
    face: {
      eye: "std", eyeY: -0.08, brow: "heavy", browCol: () => "#3b1f0e",
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const mx = P.fx + dir * r * 0.04;
        mouthStd(ctx, mx, y + r * 0.56, r, dir, lw, P.mood, 0.8);
        const my = y + r * 0.36;
        [-1, 1].forEach(s => blob(ctx, () => {
          ctx.beginPath(); ctx.moveTo(mx, my - r * 0.04);
          ctx.quadraticCurveTo(mx + s * r * 0.3, my - r * 0.12, mx + s * r * 0.48, my + r * 0.04);
          ctx.quadraticCurveTo(mx + s * r * 0.56, my - r * 0.14, mx + s * r * 0.44, my - r * 0.2);
          ctx.quadraticCurveTo(mx + s * r * 0.62, my - r * 0.16, mx + s * r * 0.56, my + r * 0.06);
          ctx.quadraticCurveTo(mx + s * r * 0.45, my + r * 0.18, mx + s * r * 0.2, my + r * 0.1);
          ctx.quadraticCurveTo(mx + s * r * 0.08, my + r * 0.08, mx, my + r * 0.06); ctx.closePath();
        }, "#3b1f0e", lw * 0.7, false));
        blob(ctx, () => circ(ctx, mx + dir * r * 0.04, my - r * 0.12, r * 0.13), shade(c.skin, 0.12), lw * 0.7, false);
      },
    },
    front(ctx, c, x, y, r) {
      salt(ctx, r, [[x - r * 0.58, y - r * 0.52], [x + r * 0.55, y - r * 0.6], [x - r * 0.25, y - r * 0.8], [x + r * 0.74, y - r * 0.22]]);
    },
  },
  // Brezel-Looping: Ofenglut mit Brezeln und Salz
  spur(c, o) {
    flamme(c, o.B, o.r, [["#8a3f12", 1.75, 0.95], ["#e8791e", 1.4, 0.8], ["#ffcf70", 1.05, 0.55]], o.t, 0.2, 3);
    stuecke(c, o.B, 3, (p, k, z) => {
      const x = p.x + p.nx * (z - 0.5) * 80, y = p.y + p.ny * (z - 0.5) * 80 + k * 14;
      if (p.id % 9) { shape(c, box(x - 4, y - 4, 8, 8, 1), "#fff", INK, 3); return; }
      gedreht(c, x, y, z * 2 - 1 + k * 2, () => { c.lineCap = "round"; for (const [lw, col] of [[14, INK], [7.5, "#c9752c"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(-13, 13); c.bezierCurveTo(20, -4, 24, -22, 9, -19); c.quadraticCurveTo(0, -16, 0, -6); c.quadraticCurveTo(0, -16, -9, -19); c.bezierCurveTo(-24, -22, -20, -4, 13, 13); c.stroke(); } });
    });
    kern(c, o, "#fff0cf");
  },
};
