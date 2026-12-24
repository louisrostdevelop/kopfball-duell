// NPC: grau, Punktaugen, flacher Mund, Tipp-Blase „…“ am Hinterkopf
import { INK, TAU, circ, shade, stroke, box, shape, blob, stuecke, kern, drillinge, nebenbaelle } from "../../zeichnen.js";

export default {
  kopf: {
    face: {
      eye: "dot", brow: "flat", browMoods: ["angry"], blush: false, browCol: c => shade(c.hair, -0.35),
      mouth(ctx, c, x, y, r, dir, lw, o, P) {
        const mx = P.fx, my = y + r * 0.45, m = P.mood;
        ctx.beginPath(); ctx.moveTo(P.fx + dir * r * 0.05, y + r * 0.02); ctx.lineTo(P.fx + dir * r * 0.1, y + r * 0.2); ctx.lineTo(P.fx, y + r * 0.21); stroke(ctx, lw * 0.6);
        const tilt = m === "happy" ? 0.04 : m === "sad" ? -0.04 : 0;
        ctx.beginPath(); ctx.moveTo(mx - r * 0.2, my + r * tilt); ctx.lineTo(mx + r * 0.2, my - r * tilt);
        if (m === "angry") { ctx.moveTo(mx - r * 0.2, my + r * 0.05); ctx.lineTo(mx + r * 0.2, my + r * 0.05); }
        stroke(ctx, lw * 0.9);
      },
    },
    front(ctx, c, x, y, r, dir, lw, o) {
      ctx.beginPath(); ctx.arc(x, y, r * 0.78, Math.PI * 1.2, Math.PI * 1.45); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = lw * 1.3; ctx.stroke();
      // Tipp-Blase „…“ seitlich am Hinterkopf, die Punkte pulsieren nacheinander
      const bx = x - dir * r * 1.02, by = y - r * 0.62, bw = r * 0.62, bh = r * 0.36;
      // eine geschlossene Form: Pille mit Spitze unten Richtung Kopf (lokal gespiegelt, +x zeigt zum Kopf)
      ctx.save(); ctx.translate(bx, by); ctx.scale(dir, 1);
      const hw = bw / 2, hh = bh / 2, e = hw - hh;
      blob(ctx, () => {
        ctx.beginPath(); ctx.moveTo(-e, -hh); ctx.lineTo(e, -hh);
        ctx.arc(e, 0, hh, -Math.PI / 2, Math.PI / 2);
        ctx.quadraticCurveTo(e + r * 0.01, hh + r * 0.08, e + r * 0.11, hh + r * 0.15);
        ctx.quadraticCurveTo(e - r * 0.06, hh + r * 0.12, e - r * 0.14, hh);
        ctx.lineTo(-e, hh);
        ctx.arc(-e, 0, hh, Math.PI / 2, Math.PI * 1.5);
        ctx.closePath();
      }, "#fff", lw * 0.7, true);
      ctx.restore();
      const t = o.t;
      [-1, 0, 1].forEach(k => {
        // weiche Welle: jeder Punkt hebt sich nacheinander (Kosinus-Buckel, 1,3 s Zyklus), Größe bleibt gleich
        const f = t === undefined ? 0.25 : (((t / 1.3 - (k + 1) * 0.16) % 1) + 1) % 1;
        const ph = f < 0.5 ? (1 - Math.cos(f / 0.5 * TAU)) / 2 : 0;
        ctx.globalAlpha = 0.4 + 0.6 * ph;
        circ(ctx, bx + k * bw * 0.26, by + r * 0.015 - ph * r * 0.05, r * 0.055); ctx.fillStyle = shade(c.skin, -0.5); ctx.fill();
      });
      ctx.globalAlpha = 1;
    },
  },
  // Copy-Paste: Fenster stapeln sich hinter allen drei Bällen
  spur(c, o) {
    if (!o.an) return;
    for (const B of drillinge(o)) {
      stuecke(c, B, 4, (p, k) => { const w = 52 - k * 14, h = 40 - k * 10; shape(c, box(p.x - w / 2, p.y - h / 2, w, h, 4), "#eef2fb", INK, 4); c.fillStyle = "#4a7dff"; c.fillRect(p.x - w / 2 + 2, p.y - h / 2 + 2, w - 4, 8); c.fillStyle = "#aab6d3"; c.fillRect(p.x - w / 2 + 7, p.y - 1, w - 22, 4); c.fillRect(p.x - w / 2 + 7, p.y + 7, w - 14, 4); });
      if (B[0]) kern(c, { ...o, x: B[0].x, y: B[0].y }, "#fff");
    }
  },
  // Die beiden anderen Bälle: wie der echte
  dazu(c, b, t, o) { nebenbaelle(c, b, o); },
};
