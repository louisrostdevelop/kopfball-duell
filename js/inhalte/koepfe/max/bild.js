// Max: Astronaut, Glaskuppel mit Spiegelungen, Halsring des Anzugs
import { INK, circ, poly, shape, lokal, hair, flamme, stuecke, kern, gedreht, warnkreis } from "../../zeichnen.js";

export default {
  kopf: {
    face: { brow: "std" },
    front(ctx, c, x, y, r, dir, lw) {
      lokal(ctx, x, y, dir, () => {
        hair(ctx, r, lw, [["M", -0.97, -0.16], ["Q", -0.96, -1.02, 0.05, -1.0], ["Q", 0.85, -0.98, 0.95, -0.42], ["Q", 0.55, -0.66, 0.05, -0.6], ["Q", -0.6, -0.56, -0.97, -0.16], ["Z"]], c.hair, { white: false });
        // Glaskuppel
        circ(ctx, 0, -0.06 * r, r * 1.3); ctx.fillStyle = "rgba(170,225,255,.13)"; ctx.fill();
        ctx.lineWidth = lw * 2.4; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = "#f4f8ff"; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.06 * r, r * 1.12, Math.PI * 1.1, Math.PI * 1.42); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = lw * 1.3; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.06 * r, r * 1.12, Math.PI * 1.48, Math.PI * 1.56); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -0.06 * r, r * 1.16, Math.PI * 0.05, Math.PI * 0.22); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = lw; ctx.stroke();
        // Halsring des Anzugs am unteren Rand der Kuppel
        const ring = () => { ctx.beginPath(); ctx.arc(0, -0.06 * r, r * 1.26, Math.PI * 0.27, Math.PI * 0.73); };
        ring(); ctx.lineCap = "round"; ctx.lineWidth = r * 0.24 + lw * 2.2; ctx.strokeStyle = INK; ctx.stroke();
        ring(); ctx.lineWidth = r * 0.24; ctx.strokeStyle = "#e9eef8"; ctx.stroke();
        ring(); ctx.lineWidth = r * 0.08; ctx.strokeStyle = c.acc; ctx.stroke();
      });
    },
  },
  // Meteor: breite, dunkle Glut mit Gesteinsbrocken
  spur(c, o) {
    flamme(c, o.B, o.r, [["#a3200f", 2.5, 0.95], ["#ff5a1f", 2, 0.75], ["#ffb02e", 1.5, 0.5]], o.t, 0.45, 5);
    stuecke(c, o.B, 4, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 96, p.y + p.ny * (z - 0.5) * 96, z * 6 + k * 6, () => { const s = 7 + z * 8; shape(c, poly([[-s, -s * 0.5], [0, -s], [s, -s * 0.3], [s * 0.7, s * 0.8], [-s * 0.6, s * 0.9]]), "#5b3a33", INK, 4); }));
    kern(c, o, "#ffe9b0", 1.3);
  },
  // Warnung am Boden, wo der Meteor einschlägt
  dazu(c, b, t) { if (b.fxP !== 2) warnkreis(c, b.fxTX, t); },
};
