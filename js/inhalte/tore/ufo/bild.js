// UFO: schwebt heran, beamt den Ball hoch; das Männchen hält die 10 hoch, dann sausen sie davon
import { back, bei, blit, box, clamp, COL, drawBall, ell, ENDE, feld, frei, INK, inside, layer, lin, mix, poly, rohr, shape, smooth, strich, TAU } from "../../zeichnen.js";

const L = 5;   // Kontur

function lage(s) {
  const t = s.t, an = back(t / 0.38), fort = clamp((t - 1.3) / 0.3, 0, 1) ** 2;
  return { x: mix(1150, s.X, an) + fort * 1250, y: mix(-520, -196, an) + Math.sin(t * 5) * 7 - fort * 420, r: (1 - clamp(t / 0.38, 0, 1)) * -0.3 + Math.sin(t * 5 + 1) * 0.03 - fort * 0.4, fort, st: smooth((t - 0.36) / 0.1) * (1 - smooth((t - 0.98) / 0.08)) };
}

export default {
  dur: ENDE, still: 1.12, hoch: 335, ball: true,
  start(s) { s.X = frei(s, [360, 290, 440, 520], 60); },
  back(c, s, a) {
    const p = lage(s), t = s.t; if (p.st < 0.02) return;
    feld(c, s, () => {
      const w = 150 * p.st; c.globalAlpha *= 0.78; c.fillStyle = lin(c, p.y, 0, [[0, "#fbffd0"], [1, "#b4ff7a"]]); c.beginPath(); c.moveTo(p.x - 52, p.y + 20); c.lineTo(p.x + 52, p.y + 20); c.lineTo(p.x + w, 0); c.lineTo(p.x - w, 0); c.closePath(); c.fill();
      c.beginPath(); c.ellipse(p.x, 0, w, 15, 0, 0, TAU); c.fill(); c.globalAlpha = s.deck;
      c.beginPath(); c.moveTo(p.x - 52, p.y + 20); c.lineTo(p.x - w, 0); c.moveTo(p.x + 52, p.y + 20); c.lineTo(p.x + w, 0); strich(c, 5, "#fff");
      for (let k = 0; k < 3; k++) { const q = a.calm ? k / 3 : (t * 1.4 + k / 3) % 1, y = mix(0, p.y + 20, q), b = mix(w, 52, q); c.globalAlpha = s.deck * (1 - q) * 0.9; c.beginPath(); c.ellipse(p.x, y, b, b * 0.13, 0, 0, TAU); strich(c, 5, "#fff"); } c.globalAlpha = s.deck;
      // mitgerissen: Grasbüschel und Eckfahne
      const k = clamp((t - 0.45) / 0.6, 0, 1); for (const [x, d, w0] of [[-70, 0.1, 2], [62, 0, -3], [28, 0.25, 4]]) bei(c, p.x + x * (1 - k * 0.6), -200 * Math.max(0, k - d) - 8, w0 * k, 1 - k * 0.4, () => shape(c, poly([[-16, 8], [-14, -8], [-7, 0], [0, -13], [6, 0], [14, -9], [16, 8]]), "#3ddc6a", INK, 3.5));
    });
  },
  front(c, s, a) {
    const t = s.t, p = lage(s), k = smooth((t - 0.42) / 0.55), zehn = back((t - 0.95) / 0.16);
    feld(c, s, () => {
      if (t < 1.02) bei(c, mix(s.X, p.x, k), mix(-30, p.y + 26, k), 0, 1 - 0.45 * smooth((t - 0.85) / 0.14), () => drawBall(c, s.skin, 0, 0, 34, t * 7));
      bei(c, p.x, p.y, p.r, 1.12 + p.fort * 0.3, () => {
        // Kuppel mit Männchen
        shape(c, q => { q.arc(0, -26, 76, Math.PI, TAU); q.closePath(); }, "rgba(190,240,255,.55)", INK, L);
        blit(c, layer("gn-alien" + s.col, -60, -110, 60, 0, q => { shape(q, box(-28, -44, 56, 40, 14), s.col, INK, 4); shape(q, u => { u.moveTo(0, -92); u.bezierCurveTo(50, -92, 44, -44, 0, -34); u.bezierCurveTo(-44, -44, -50, -92, 0, -92); }, "#8ef06a", INK, L); for (const f of [-1, 1]) { shape(q, ell(f * 17, -66, 9, 13, f * -0.5), INK, null); shape(q, ell(f * 17 + 3, -71, 3), "#fff", null); } q.beginPath(); q.arc(0, -52, 9, 0.3, Math.PI - 0.3); strich(q, 3.5, INK); }));
        if (zehn > 0.02) bei(c, 74, -36, 0.12, Math.min(1.1, zehn), () => { rohr(c, q => { q.moveTo(-14, 10); q.lineTo(6, -30); }, 8, "#8ef06a"); shape(c, box(-36, -86, 88, 68, 10), "#fff", INK, L); c.save(); c.translate(8, -51); c.scale(s.dir, 1); c.font = "52px 'Lilita One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#e8302a"; c.fillText("10", 0, 3); c.restore(); });
        c.beginPath(); c.arc(0, -26, 60, 3.6, 4.3); strich(c, 7, "rgba(255,255,255,.9)");
        blit(c, layer("gn-ufo", -190, -50, 190, 56, q => {
          shape(q, u => { u.moveTo(-60, 26); u.lineTo(60, 26); u.lineTo(44, 46); u.lineTo(-44, 46); u.closePath(); }, "#56658a", INK, L);
          const r = ell(0, 0, 178, 38); shape(q, r, "#c9d4ea", INK, L + 1); inside(q, r, () => { q.fillStyle = "#8fa0c4"; q.fillRect(-190, 6, 380, 50); q.fillStyle = "#fff"; q.beginPath(); q.ellipse(-60, -22, 90, 7, -0.04, 0, TAU); q.fill(); }); shape(q, r, null, INK, L + 1);
        }));
        const n = a.calm ? 0 : Math.floor(t * 5); for (let i = 0; i < 7; i++) { const x = -132 + i * 44; shape(c, ell(x, 12 - Math.abs(x) * 0.05, 11), (i + n) % 2 ? COL.gold : s.col, INK, 4); }
      }, 1.12 - p.fort * 0.3);
    });
  },
};
