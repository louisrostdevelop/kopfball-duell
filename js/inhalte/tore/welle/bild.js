// Riesenwelle: rollt aus dem Tor übers Feld, der Torschütze surft; der Gegner hat danach einen Fisch auf dem Kopf
import { aus, bei, blit, COL, drawBall, drawHead, ENDE, eo, feld, INK, inside, layer, rand, rohr, shape, strich, TAU, welt } from "../../zeichnen.js";

const L = 5;   // Kontur

const ort = s => -260 + 1240 * Math.max(0, s.t - 0.04) ** 1.05 / 1.4;

export default {
  dur: ENDE, still: 0.95, hoch: 348, react: { opp: ["nass", 0.85] }, ball: true,
  start(s, a) { a.shake(12); },
  back(c, s, a) {
    const t = s.t, x = ort(s), h = eo(t / 0.4) * aus(s, 0.24); if (h < 0.08) return;
    feld(c, s, () => {
      c.scale(1, h);
      // Wasser hinter der Welle
      shape(c, q => { q.moveTo(-300, 4); q.lineTo(-300, -70); for (let u = -300; u < x - 40; u += 40) q.quadraticCurveTo(u + 20, -92 - Math.sin(u * 0.02 + t * 6) * 10, u + 40, -76); q.lineTo(x + 60, -80); q.lineTo(x + 60, 4); }, "#1f8fe0", INK, L);
      blit(c, layer("gn-welle", -330, -350, 260, 8, q => {
        const w = u => { u.moveTo(-320, 4); u.bezierCurveTo(-220, -70, -150, -300, 40, -326); u.bezierCurveTo(150, -338, 226, -268, 216, -186); u.bezierCurveTo(196, -232, 132, -240, 96, -196); u.bezierCurveTo(52, -140, 84, -50, 190, 4); u.closePath(); };
        shape(q, w, "#2aa7f0", null); inside(q, w, () => {
          q.fillStyle = "#1677c9"; q.beginPath(); q.moveTo(-320, 10); q.bezierCurveTo(-150, -20, -40, -120, 60, -190); q.bezierCurveTo(20, -110, 60, -30, 190, 10); q.fill();
          q.beginPath(); for (const [o, y0] of [[0, -250], [-46, -190], [-96, -130]]) { q.moveTo(-150 + o, y0 + 120); q.quadraticCurveTo(-90 + o, y0, 40 + o, y0 - 18); } strich(q, 9, "#8fdcff");
        });
        shape(q, w, null, INK, L + 1);
        shape(q, u => { u.moveTo(-30, -312); for (const [x0, y0, r] of [[10, -330, 24], [58, -336, 27], [108, -326, 28], [156, -302, 28], [194, -262, 27], [214, -216, 24], [212, -180, 18]]) { u.moveTo(x0 + r, y0); u.arc(x0, y0, r, 0, TAU); } }, "#fff", INK, L);
        q.fillStyle = "#fff"; q.beginPath(); for (const [x0, y0, r] of [[10, -326, 22], [34, -326, 20], [58, -330, 25], [84, -326, 22], [108, -320, 26], [132, -308, 22], [156, -296, 26], [178, -276, 20], [194, -258, 24], [206, -234, 18], [212, -212, 20], [212, -190, 16]]) { q.moveTo(x0 + r, y0); q.arc(x0, y0, r, 0, TAU); } q.fill();
      }), x);
      // Torschütze auf dem Brett, Ball obenauf
      bei(c, x + 100, -160 + Math.sin(t * 9) * 7, 0.42 + Math.sin(t * 7) * 0.06, 1, () => {
        shape(c, q => { q.moveTo(-112, -4); q.quadraticCurveTo(0, 26, 122, -22); q.quadraticCurveTo(10, 2, -112, -4); }, COL.gold, INK, L); c.beginPath(); c.moveTo(-60, 4); c.quadraticCurveTo(10, 12, 76, -5); strich(c, 5, s.col);
        rohr(c, q => { q.moveTo(-40, -52); q.lineTo(-84, -78); q.moveTo(40, -52); q.lineTo(86, -66); }, 10, "#fff");
        drawHead(c, s.ch, 0, -58, 56, { dir: 1, mood: "happy", look: 0, t }); drawBall(c, s.skin, 112, -84, 24, t * 8);
      });
    });
    if (!a.calm && t > 0.2 && t < 1.3) for (let i = 0; i < (a.hi ? 2 : 1); i++) { const p = welt(s, x + rand(150, 230), rand(-250, -120)); a.P({ type: "dot", ...p, vx: s.dir * rand(100, 420), vy: rand(-260, 20), g: 900, life: rand(0.4, 0.7), size: rand(5, 11), col: i ? "#fff" : "#8fdcff" }); }
  },
  front(c, s) {
    const t = s.t, x = ort(s) + 180, h = eo(t / 0.4) * aus(s, 0.24); if (h < 0.08) return;
    feld(c, s, () => {
      // Flut vor den Spielern bis zum unteren Bildrand: steigt mit der Welle, läuft am Ende nach unten ab
      c.translate(0, (1 - h) * 260); const v = Math.round((x + 300) / 46), x1 = -300 + v * 46, u = (t * 160) % 46;
      const flut = (o, r) => q => { q.moveTo(-340, 420); q.lineTo(-340, o); for (let k = 0; k < v; k++) q.arc(-300 + k * 46 + u - 23, o, r, Math.PI, TAU); q.quadraticCurveTo(x1 + u + 60, o + 40, x1 + u + 14, o + 110); q.quadraticCurveTo(x1 + u + 80, o + 180, x1 + u + 30, 420); q.closePath(); };
      shape(c, flut(-10, 24), "#fff", INK, 10); shape(c, flut(12, 24), "#2aa7f0", null); c.beginPath(); for (let k = 0; k < v - 1; k++) { const b = -290 + k * 46 + u; c.moveTo(b, 40 + (k % 3) * 22); c.lineTo(b + 26, 40 + (k % 3) * 22); } strich(c, 6, "#8fdcff");
    });
  },
};
