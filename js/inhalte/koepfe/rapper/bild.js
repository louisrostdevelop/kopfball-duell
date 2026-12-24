// Rapper: Snapback mit flachem Schirm, Bartschatten, Ziegenbart, Brauen-Schlitze, Goldzähne, dicke Goldkette
import { INK, circ, shade, stroke, poly, shape, star, blob, headClip, chain, flamme, stuecke, kern, ballScheibe } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      eye: "std", lid: 0.3, eyeY: 0.02, brow: "heavy", browW: 1.15, blush: false,
      browCol: () => "#1a1210",
      under(ctx, c, x, y, r, dir, lw, o, P) {
        headClip(ctx, x, y, r, lw);
        ctx.globalAlpha = 0.22; ctx.fillStyle = shade(c.skin, -0.5);
        ctx.beginPath(); ctx.moveTo(x - r, y + r * 0.1); ctx.quadraticCurveTo(x - r * 0.7, y + r * 0.42, P.fx - r * 0.25, y + r * 0.3);
        ctx.quadraticCurveTo(P.fx, y + r * 0.27, P.fx + r * 0.25, y + r * 0.3); ctx.quadraticCurveTo(x + r * 0.7, y + r * 0.42, x + r, y + r * 0.1);
        ctx.lineTo(x + r, y + r * 1.1); ctx.lineTo(x - r, y + r * 1.1); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
      },
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const mx = P.fx, my = y + r * 0.5, m = P.mood, beard = "#1a1210";
        // Schnurrbart + Kinnbart
        ctx.beginPath(); ctx.moveTo(mx - r * 0.28, my - r * 0.04); ctx.quadraticCurveTo(mx, my - r * 0.2, mx + r * 0.28, my - r * 0.04 - dir * r * 0.03);
        ctx.quadraticCurveTo(mx, my - r * 0.11, mx - r * 0.28, my - r * 0.04); ctx.fillStyle = beard; ctx.fill();
        ctx.beginPath(); ctx.moveTo(mx - r * 0.14, my + r * 0.2); ctx.quadraticCurveTo(mx, my + r * 0.16, mx + r * 0.14, my + r * 0.2); ctx.lineTo(mx + r * 0.1, my + r * 0.38); ctx.quadraticCurveTo(mx, my + r * 0.42, mx - r * 0.1, my + r * 0.38); ctx.closePath(); ctx.fillStyle = beard; ctx.fill();
        if (m === "sad") { ctx.beginPath(); ctx.moveTo(mx - r * 0.18, my + r * 0.07); ctx.quadraticCurveTo(mx, my, mx + r * 0.18, my + r * 0.07); stroke(ctx, lw); return; }
        const w = m === "happy" ? 0.28 : 0.24, d = m === "happy" ? 0.36 : m === "angry" ? 0.22 : 0.3;
        ctx.beginPath(); ctx.moveTo(mx - r * w, my); ctx.quadraticCurveTo(mx, my + r * d, mx + r * w, my - dir * r * 0.05); ctx.closePath();
        ctx.fillStyle = c.acc; ctx.fill(); stroke(ctx, lw * 0.8);
        ctx.save(); ctx.clip();
        ctx.beginPath(); for (let k = -2; k <= 2; k++) { ctx.moveTo(mx + k * r * w * 0.38, my - r * 0.04); ctx.lineTo(mx + k * r * w * 0.38, my + r * 0.3); }
        ctx.moveTo(mx - r * w, my + r * 0.06); ctx.lineTo(mx + r * w, my + r * 0.06); stroke(ctx, lw * 0.4);
        ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(mx - r * w * 0.55, my + r * 0.01, r * 0.07, r * 0.03);
        ctx.restore();
      },
    },
    front(ctx, c, x, y, r, dir, lw) {
      // Schlitze in der vorderen Braue
      const fx = x + dir * r * 0.14, bx = fx + dir * r * 0.27, by = y + r * 0.02 - r * 0.22 * 1.25;
      ctx.strokeStyle = c.skin; ctx.lineWidth = lw * 0.55;
      [0.02, 0.1].forEach(k => { ctx.beginPath(); ctx.moveTo(bx + dir * r * k - r * 0.02, by - r * 0.06); ctx.lineTo(bx + dir * r * k + r * 0.02, by + r * 0.06); ctx.stroke(); });
      // Diamant-Ohrstecker hinten
      const ex = x - dir * r * 0.92, ey = y + r * 0.22;
      ctx.beginPath(); ctx.moveTo(ex, ey - r * 0.09); ctx.lineTo(ex + r * 0.07, ey); ctx.lineTo(ex, ey + r * 0.09); ctx.lineTo(ex - r * 0.07, ey); ctx.closePath();
      ctx.fillStyle = "#e8fbff"; ctx.fill(); stroke(ctx, lw * 0.6);
      // Kappe
      ctx.beginPath(); ctx.arc(x, y - r * 0.04, r * 1.0, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath();
      ctx.fillStyle = c.hair; ctx.fill(); stroke(ctx, lw);
      ctx.strokeStyle = shade(c.hair, 0.28); ctx.lineWidth = lw * 0.55;
      ctx.beginPath(); ctx.moveTo(x + dir * r * 0.08, y - r * 1.02); ctx.quadraticCurveTo(x + dir * r * 0.32, y - r * 0.7, x + dir * r * 0.3, y - r * 0.38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - dir * r * 0.1, y - r * 1.02); ctx.quadraticCurveTo(x - dir * r * 0.55, y - r * 0.75, x - dir * r * 0.68, y - r * 0.38); ctx.stroke();
      circ(ctx, x, y - r * 1.02, r * 0.06); ctx.fillStyle = shade(c.hair, 0.12); ctx.fill(); stroke(ctx, lw * 0.5);
      // Schirm nach vorn: leicht gewölbt, zur Spitze dünner, abgerundet (wirkt wie eine Kappe in Dreiviertel-Ansicht)
      blob(ctx, () => {
        ctx.beginPath(); ctx.moveTo(x + dir * r * 0.1, y - r * 0.5);
        ctx.quadraticCurveTo(x + dir * r * 0.72, y - r * 0.6, x + dir * r * 1.12, y - r * 0.45);
        ctx.quadraticCurveTo(x + dir * r * 1.22, y - r * 0.39, x + dir * r * 1.1, y - r * 0.34);
        ctx.quadraticCurveTo(x + dir * r * 0.68, y - r * 0.36, x + dir * r * 0.1, y - r * 0.27); ctx.closePath();
      }, shade(c.hair, -0.15), lw, false);
      ctx.beginPath(); ctx.moveTo(x + dir * r * 0.18, y - r * 0.33); ctx.quadraticCurveTo(x + dir * r * 0.68, y - r * 0.4, x + dir * r * 1.06, y - r * 0.37); ctx.strokeStyle = shade(c.hair, 0.22); ctx.lineWidth = lw * 0.5; ctx.stroke();
      // Panzerkette mit Medaillon
      const m = chain(ctx, x, y, r, dir, lw, r * 0.12, c.acc, true);
      blob(ctx, () => circ(ctx, m.px, m.py, r * 0.13), c.acc, lw * 0.7, true);
      ctx.fillStyle = shade(c.acc, -0.45); ctx.font = `900 ${Math.round(r * 0.17)}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("$", m.px, m.py + r * 0.01);
    },
  },
  // Flex-Ball: Goldband, Glitzersterne und Diamanten
  spur(c, o) {
    flamme(c, o.B, o.r, [["#e0a200", 1.15, 0.95], ["#ffd23f", 0.8, 0.85], ["#fffbe0", 0.35, 0.7]], o.t, 0, 0);
    stuecke(c, o.B, 4, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 96, y = p.y + p.ny * (z - 0.5) * 96 + k * 18; if (p.id % 8) shape(c, star(x, y, 7, 23 * (0.75 + 0.25 * Math.sin(o.t * 12 + p.id)), 4, 0), "#fff", INK, 3); else { shape(c, poly([[x - 18, y - 6], [x - 10, y - 16], [x + 10, y - 16], [x + 18, y - 6], [x, y + 17]]), "#8ef3ff", INK, 4); c.fillStyle = "#fff"; c.beginPath(); poly([[x - 7, y - 4], [x - 4, y - 10], [x + 2, y - 10], [x - 1, y - 4]])(c); c.fill(); } });
    kern(c, o, "#fffbe0", 1.32);
  },
  // Der Ball glänzt in Gold
  kleid(c, r, b) {
    c.rotate(b.a || 0); ballScheibe(c, r, "#fff3a0", "#e0a800");
    c.strokeStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(-r * 0.2, -r * 0.2, r * 0.45, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
  },
};
