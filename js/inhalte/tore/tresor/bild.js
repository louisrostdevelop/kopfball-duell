// Tresor: schlägt auf, das Rad dreht, die Tür fliegt weg und rollt davon; Gold sprudelt, drin liegt der Ball
import { aus, back, bei, blit, box, COL, drawBall, einmal, ell, ENDE, feld, frei, glow, INK, inside, layer, mix, poly, rng, rohr, shape, smooth, staub, strich, TAU } from "../../zeichnen.js";

const L = 5;   // Kontur

export default {
  dur: ENDE, still: 1.05, hoch: 306, ball: true,
  start(s) { s.X = frei(s, [290, 230, 380, 470], 150); },
  back(c, s, a) {
    const X = s.X, t = s.t, fall = Math.min(1, t / 0.17) ** 2, y = -620 * (1 - fall), offen = t >= 0.62, weg = aus(s);
    einmal(s, "rums", 0.17, () => { a.shake(18); staub(s, a, X, 170, 16); });
    einmal(s, "bumm", 0.62, () => { a.shake(24); staub(s, a, X, 120, 10, "rgba(255,225,120,.8)"); });
    const druck = t > 0.42 && !offen ? Math.sin(t * 60) * 3 * smooth((t - 0.42) / 0.2) : 0, sq = t > 0.17 && t < 0.35 ? 1 - 0.09 * Math.sin((t - 0.17) / 0.18 * Math.PI) : 1;
    feld(c, s, () => {
      c.translate(X + druck, y); c.scale(weg * (2 - sq), weg * sq);
      if (offen && a.hi) { c.save(); c.globalAlpha *= 0.55; c.fillStyle = "#fff3a8"; c.beginPath(); for (let k = 0; k < 9; k++) { const w = k / 9 * TAU + (a.calm ? 0 : t * 0.7); c.moveTo(0, -150); c.lineTo(Math.cos(w) * 330, -150 + Math.sin(w) * 330); c.lineTo(Math.cos(w + 0.3) * 330, -150 + Math.sin(w + 0.3) * 330); } c.fill(); c.restore(); }
      blit(c, layer("gn-tresor", -165, -310, 165, 10, k => {
        for (const x of [-100, 100]) shape(k, box(x - 26, -22, 52, 24, 5), "#2f3b5c", INK, L);
        shape(k, box(-150, -300, 300, 286, 22), "#6f80a6", INK, L + 2); shape(k, box(-132, -282, 264, 250, 12), "#56658a", INK, 4);
        k.fillStyle = "rgba(255,255,255,.22)"; k.fillRect(-140, -292, 280, 9);
        for (const x of [-136, 136]) for (const yy of [-284, -30]) shape(k, ell(x, yy, 7), COL.gold, INK, 3);
        shape(k, ell(0, -157, 118), "#1d2747", INK, L + 1);
      }));
      if (offen) {
        inside(c, ell(0, -157, 114), () => {
          glow(c, 0, -120, 150, "255,214,80", 1);
          blit(c, layer("gn-barren", -130, -120, 130, -30, k => { for (const [x, yy] of [[-74, -62], [0, -62], [74, -62], [-38, -92], [38, -92]]) { shape(k, poly([[x - 38, yy + 26], [x - 28, yy], [x + 28, yy], [x + 38, yy + 26]]), COL.gold, INK, 4); k.fillStyle = "#fff8c8"; k.fillRect(x - 20, yy + 6, 24, 5); } }));
        });
        const p = back((t - 0.62) / 0.3); drawBall(c, s.skin, 0, -150 - 14 * p, 40 * p, s.t * 2);
      }
    });
  },
  front(c, s, a) {
    const X = s.X, t = s.t, y = -620 * (1 - Math.min(1, t / 0.17) ** 2), k = t - 0.62;
    feld(c, s, () => {
      if (k > 0 && !a.calm) {
        // Goldstücke: Wurfbahn aus der Zeit, drehen sich; bleiben am Boden liegen
        const m = layer("gn-taler", -18, -18, 18, 18, q => { shape(q, ell(0, 0, 14), COL.gold, INK, 4); shape(q, ell(0, 0, 8), "#ffc21a", null); }), r = rng(11), n = a.n(44), al = aus(s);
        for (let i = 0; i < n; i++) {
          const vx = r(-430, 620), vy = r(-820, -260), e = k - r(0, 0.3), sp = r(5, 9), gr = r(0.8, 1.35); if (e <= 0) continue;
          const yy = -150 + vy * e + 1150 * e * e, liegt = yy > -12;
          bei(c, X + vx * Math.min(e, 1.1), liegt ? -10 : yy, 0, gr * al, () => blit(c, m), liegt ? gr * 0.45 * al : gr * Math.max(0.25, Math.abs(Math.cos(e * sp))) * al);
        }
      }
      // Tür: erst zu mit drehendem Rad, dann fliegt sie ab, landet und rollt ins Feld davon
      let x = X, yy = y - 157, rot = 0, g = 1;
      if (k > 0) { const f = Math.min(1, k / 0.3); x = X + 160 * f + Math.max(0, k - 0.3) * 760; yy = mix(-157, -112, f) - Math.sin(f * Math.PI) * 40; g = 1 + 0.12 * Math.sin(f * Math.PI); rot = k * 6; }
      if (a.calm && k > 0) { x = X + 330; yy = -112; rot = 0.4; }
      bei(c, x, yy, rot, g * aus(s, 0.15), () => {
        blit(c, layer("gn-tuer", -125, -125, 125, 125, q => {
          shape(q, ell(0, 0, 112), "#8fa0c4", INK, L + 2); shape(q, ell(0, 0, 92), "#b9c6e0", INK, 4);
          for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; shape(q, ell(Math.cos(w) * 104, Math.sin(w) * 104, 6), COL.gold, INK, 3); }
          q.beginPath(); q.arc(0, 0, 76, 3.5, 4.5); strich(q, 9, "rgba(255,255,255,.75)");
        }));
        bei(c, 0, 0, k > 0 ? 0 : 7 * smooth((t - 0.2) / 0.36), 1, () => blit(c, layer("gn-rad", -66, -66, 66, 66, q => { rohr(q, u => { for (let i = 0; i < 3; i++) { const w = i / 3 * Math.PI; u.moveTo(Math.cos(w) * 56, Math.sin(w) * 56); u.lineTo(-Math.cos(w) * 56, -Math.sin(w) * 56); } }, 9, COL.gold); q.beginPath(); q.arc(0, 0, 40, 0, TAU); strich(q, 17, INK); strich(q, 9, COL.gold); shape(q, ell(0, 0, 14), "#ff5a4f", INK, 4); })));
      });
    });
  },
};
