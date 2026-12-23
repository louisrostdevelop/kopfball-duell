// Der alte Trick: Opa Zwirbel zieht mit der Bartspitze die Mütze, sie plustert sich zum alten Lederball auf, tanzt von
// Spitze zu Spitze und wird mit einem Plopp wieder Mütze. Kopf, Bart und Mütze zeichnet sein Kopf-Modul (o.trick = Sekunden)
import { back, bei, blit, clamp, drawHead, ell, ENDE, eo, feld, frei, INK, layer, mix, shape, smooth, star, staub, einmal, strich, TAU } from "../../zeichnen.js";

const R = 92, GARN = "#ffe9bd", HELL = "#d98a4a";

export default {
  dur: ENDE, still: 0.64, hoch: 352,
  start(s) { s.X = frei(s, [330, 150, 240, 430, 540], 175); },
  back(c, s) {
    const k = smooth(s.t / 0.25) * smooth((s.dur - s.t) / 0.2);
    feld(c, s, () => {
      // Bühne: Lichtkegel und Teppichrund in Cognac und Creme
      c.globalAlpha *= k; shape(c, q => { q.moveTo(s.X - 60, -520); q.lineTo(s.X + 60, -520); q.lineTo(s.X + 178, 0); q.lineTo(s.X - 178, 0); q.closePath(); }, "rgba(255,240,205,.2)", null);
      shape(c, ell(s.X, -2, 172 * k, 21), HELL, INK, 6); shape(c, ell(s.X, -5, 142 * k, 14), GARN, null);
    });
  },
  front(c, s, a) {
    const t = s.t, auf = back(clamp(t / 0.24, 0, 1)), ab = smooth((s.dur - t) / 0.1), u = Math.max(0, t - 0.05), plopp = (t - 1.16) / 0.26;
    einmal(s, "an", 0.02, () => staub(s, a, s.X, 90, 8));
    feld(c, s, () => {
      const wipp = a.calm ? 0 : Math.sin(clamp((t - 0.51) / 0.5, 0, 1) * TAU) * 0.06;
      bei(c, s.X, 0, wipp, Math.max(0.01, auf * ab), () => {
        c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, -3, 84, 9, 0, 0, TAU); c.fill();
        drawHead(c, "opa", 0, -R - 12, R, { dir: 1, trick: u, t });
        // Hüpfbögen über dem Ball, solange er tanzt
        if (t > 0.51 && t < 1.01) { const k = smooth((t - 0.51) / 0.08) * smooth((1.01 - t) / 0.08); c.globalAlpha *= k;
          blit(c, layer("opa-meister-bogen", -95, -385, 130, -300, q => { q.beginPath(); q.arc(17, -243, 130, Math.PI * 1.22, Math.PI * 1.78); q.setLineDash([3, 17]); strich(q, 13, INK); strich(q, 6, "#fff"); })); c.globalAlpha /= Math.max(k, 1e-3);
        }
      });
      // Plopp: Strahlen und Sterne um die Mütze
      if (plopp > 0 && plopp < 1.1) {
        const k = eo(plopp), f = clamp((1.1 - plopp) * 1.6, 0, 1), y = -R - 104; c.beginPath();
        for (let i = 0; i < 9; i++) { const w = Math.PI * (1 + i / 8), r0 = mix(100, 138, k), r1 = r0 + 34 * f; c.moveTo(s.X + Math.cos(w) * r0 * 1.15, y + Math.sin(w) * r0 * 0.8); c.lineTo(s.X + Math.cos(w) * r1 * 1.15, y + Math.sin(w) * r1 * 0.8); }
        strich(c, 14, INK); strich(c, 7, GARN);
        for (const [x, h, r] of [[-168, 70, 20], [-128, 128, 15], [178, -30, 17]]) shape(c, star(s.X + x, y - h * k, r * 0.4 * ab, r * k * ab, 4), GARN, INK, 5);
      }
      // Zwinkern: ein Funke springt vom Auge
      const z = clamp((t - 1.24) / 0.18, 0, 1); if (z > 0) bei(c, s.X + mix(60, 176, eo(z)), -R - mix(24, 132, eo(z)), z * 0.8, back(z) * ab, () => shape(c, star(0, 0, 14, 42, 4), "#ffe14d", INK, 7));
    });
  },
};
