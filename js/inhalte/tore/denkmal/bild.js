// Denkmal: goldene Büste des Torschützen kracht auf den Rasen; eine Taube landet darauf und lässt etwas fallen
import { auge, aus, bei, blit, box, clamp, COL, drawHead, einmal, ell, ENDE, eo, feld, frei, glow, INK, layer, mix, poly, rand, rohr, shape, star, staub, strich, TAU, welt } from "../../zeichnen.js";

const L = 5;   // Kontur

export default {
  dur: ENDE, still: 1.3, hoch: 372,
  start(s) { s.X = frei(s, [320, 240, 400, 490], 110); },
  back(c, s, a) {
    const t = s.t, X = s.X, y = -640 * (1 - Math.min(1, t / 0.22) ** 2), sq = t > 0.22 && t < 0.42 ? Math.sin((t - 0.22) / 0.2 * Math.PI) * 0.1 : 0, weg = aus(s, 0.2);
    einmal(s, "rums", 0.22, () => { a.shake(24); staub(s, a, X, 190, 20); for (let i = 0; i < a.n(14); i++) a.P({ type: "rock", ...welt(s, X + rand(-90, 90), -4), vx: rand(-420, 420), vy: rand(-620, -240), life: rand(0.5, 0.9), size: rand(6, 12), col: i % 2 ? "#7a5a40" : "#2f9e4c", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) }); });
    feld(c, s, () => {
      c.translate(X, 0);
      if (t > 0.22) { const k = eo((t - 0.22) / 0.12) * weg; c.beginPath(); for (const [x, y1, x2, y2] of [[-110, 6, -190, 14], [-190, 14, -250, 4], [110, 6, 180, 16], [180, 16, 262, 6], [-90, 14, -130, 34], [90, 14, 140, 36]]) { c.moveTo(x * k, y1); c.lineTo(x2 * k, y2); } strich(c, 6, "#123f28"); }
      c.translate(0, y); c.scale((1 + sq) * weg, (1 - sq) * weg);
      if (t > 0.25 && a.hi) glow(c, 0, -190, 210, "255,220,90", 0.6 * s.deck);
      blit(c, layer("gn-sockel", -130, -116, 130, 10, q => {
        shape(q, box(-120, -26, 240, 30, 5), "#aab4c8", INK, L + 1); shape(q, poly([[-94, -26], [-80, -96], [80, -96], [94, -26]]), "#cfd7e6", INK, L); shape(q, box(-96, -112, 192, 20, 5), "#aab4c8", INK, L);
        shape(q, box(-44, -80, 88, 42, 5), COL.gold, INK, 4); for (const x of [-24, 0, 24]) shape(q, star(x, -59, 4.6, 10.5), "#fff", INK, 2.5);
      }));
      // Büste: Kopf einmal gezeichnet und vergoldet
      blit(c, layer("gn-gold" + s.ch, -170, -390, 170, -90, q => {
        shape(q, u => { u.moveTo(-58, -110); u.quadraticCurveTo(-44, -146, -30, -150); u.lineTo(30, -150); u.quadraticCurveTo(44, -146, 58, -110); u.closePath(); }, "#ffc21a", INK, L);
        drawHead(q, s.ch, 0, -226, 86, { dir: 1, mood: "happy", look: 0, t: 0 });
        q.save(); q.globalCompositeOperation = "source-atop"; q.fillStyle = "rgba(255,184,0,.56)"; q.fillRect(-170, -390, 340, 300); q.fillStyle = "rgba(255,255,255,.4)"; q.beginPath(); for (const x of [-60, -18]) { q.moveTo(x, -400); q.lineTo(x + 24, -400); q.lineTo(x - 70, -90); q.lineTo(x - 94, -90); } q.fill(); q.restore();
      }));
    });
  },
  front(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s, 0.2); if (t < 0.4) return;
    feld(c, s, () => {
      c.translate(X, 0); c.scale(weg, weg);
      if (t < 0.85 && !a.calm) { const k = (t - 0.42) / 0.36; for (const [x, y, d] of [[-70, -280, 0], [66, -250, 0.25], [-86, -190, 0.5]]) { const q = clamp(1 - Math.abs(k - d - 0.25) / 0.3, 0, 1); if (q > 0) shape(c, star(x, y, 7 * q, 28 * q, 4), "#fff", INK, 3); } }
      // Taube: fliegt ein, setzt sich, drückt, der Klecks läuft über die Stirn
      const k = eo((t - 0.4) / 0.36), sitzt = t > 0.76, x = mix(430, -6, k), y = mix(-345, -312, k) - Math.sin(k * Math.PI) * 24, fl = sitzt || a.calm ? 0 : Math.sin(t * 34), druck = sitzt ? Math.sin(clamp((t - 0.82) / 0.22, 0, 1) * Math.PI) : 0;
      const kl = eo((t - 0.95) / 0.16); if (kl > 0) shape(c, q => { q.moveTo(-34, -290); q.quadraticCurveTo(-10, -302, 14, -290); q.quadraticCurveTo(18, -276, 8, -274); q.lineTo(6, -274 + 34 * kl); q.quadraticCurveTo(0, -264 + 34 * kl, -5, -274 + 34 * kl); q.lineTo(-7, -272); q.lineTo(-14, -272 + 16 * kl); q.quadraticCurveTo(-20, -264 + 16 * kl, -25, -273 + 16 * kl); q.closePath(); }, "#fff", INK, 4);
      bei(c, x, y, sitzt ? 0 : -0.1, 1.15 * (1 + druck * 0.12), () => {
        rohr(c, q => { q.moveTo(-6, 16); q.lineTo(-8, 30); q.moveTo(8, 16); q.lineTo(10, 30); }, 3, "#ff8a6a");
        blit(c, layer("gn-taube", -70, -66, 66, 34, q => {
          shape(q, poly([[30, -4], [64, 2], [60, 18], [26, 16]]), "#8a97b8", INK, 4); shape(q, ell(2, 2, 38, 24, 0.1), "#a9b6d6", INK, L); shape(q, u => { u.moveTo(-34, 6); u.quadraticCurveTo(-42, -28, -26, -44); u.lineTo(-6, -36); u.quadraticCurveTo(-10, -14, 6, -8); }, "#5fb08d", INK, 4); shape(q, ell(-22, -40, 18, 17), "#a9b6d6", INK, 4); shape(q, poly([[-38, -44], [-58, -36], [-37, -32]]), "#ffb01f", INK, 3); auge(q, -25, -43, 7, -0.2);
        }));
        bei(c, 6, -6, sitzt || a.calm ? 0.2 : fl * 0.8 - 0.3, 1, () => shape(c, q => { q.moveTo(-14, 0); q.quadraticCurveTo(4, sitzt || a.calm ? -14 : -46, 46, sitzt || a.calm ? 2 : -42); q.quadraticCurveTo(34, 14, -4, 14); q.closePath(); }, "#7c8bb0", INK, 4));
      }, 1.15 * (1 - druck * 0.16));
    });
  },
};
