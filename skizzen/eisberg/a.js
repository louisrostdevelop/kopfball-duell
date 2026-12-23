// Eisberg A „Eisfigur“: Der Berg zerplatzt, übrig bleibt der Schütze als Eisfigur im Volleyschuss vor einem Kranz aus
// Eiskristallen, der echte Ball am Fuß. Der Gegner steckt in einem Eiswürfel.
import { ENDE, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, eo, feld, frei, inside, layer, poly, rohr, shape, smooth, staub, strich } from "../kit.js";
import { EIS, auftauchen, eisTon, funkeln, ganz, netz, risse, scherben, schollen, splitter } from "./eis.js";
const KNALL = 0.62;
const N = netz("a", [[-200, 30], [-215, -70], [-158, -128], [-136, -222], [-78, -236], [-22, -352], [34, -312], [72, -212], [122, -246], [172, -150], [215, -84], [200, 30], [-95, -90], [-40, -180], [35, -196], [14, -84], [112, -112], [-62, 30], [64, 30]],
  [[2, 0, 1, 12], [1, 1, 2, 12], [0, 2, 3, 13, 12], [1, 3, 4, 13], [0, 4, 5, 13], [1, 5, 14, 13], [3, 5, 6, 14], [4, 6, 7, 14], [2, 7, 8, 16, 14], [3, 8, 9, 16], [4, 9, 10, 16], [3, 10, 11, 16], [4, 11, 18, 16], [3, 18, 15, 16], [2, 14, 16, 15], [1, 13, 14, 15], [2, 12, 13, 15], [3, 17, 12, 15], [2, 0, 17, 12], [4, 17, 18, 15]],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [[[-90, -400], [70, -400], [58, -262], [36, -282], [18, -252], [-4, -286], [-26, -244], [-48, -270], [-70, -230]], [[90, -270], [150, -270], [166, -176], [142, -200], [126, -180], [108, -204], [92, -196], [80, -222]], [[-170, -250], [-90, -250], [-94, -196], [-112, -208], [-124, -180], [-150, -186]]]);
// Kristallkranz: [Winkel ab senkrecht, Länge, halbe Breite, Ton]
const KRANZ = [[-1.34, 225, 26, 0], [1.36, 235, 26, 0], [-0.99, 290, 34, 1], [1.03, 265, 34, 1], [-0.62, 325, 38, 0], [0.66, 310, 38, 0], [-0.24, 362, 42, 1], [0.27, 362, 42, 1]];
const TIEF = ["#2a6fc0", "#1f59a6", "#184684"];
const glied = (q, pfad, w) => { rohr(q, pfad, w, "#9fe0f8"); q.save(); q.translate(-w * 0.13, -w * 0.15); q.beginPath(); pfad(q); strich(q, w * 0.5, "#f0fcff"); q.restore(); };
const schuh = (q, x, y, rot, col) => at(q, x, y, rot, 1, () => { shape(q, u => { u.moveTo(-22, -20); u.lineTo(10, -20); u.quadraticCurveTo(18, -6, 42, -4); u.quadraticCurveTo(52, 4, 48, 16); u.lineTo(-22, 16); u.closePath(); }, col, INK, L); q.beginPath(); q.moveTo(-18, 12); q.lineTo(44, 12); strich(q, 6, "#fff"); });
export default {
  dur: ENDE, still: 1.1, hoch: 372, ball: true, react: { opp: ["eiswuerfel", 0.9] },
  reaktionen: {
    eiswuerfel: (p, r, k, e) => ({ mood: "sad", front: c => {
      const g = back(k * 9) * e, b = r * 1.32; if (g < 0.03) return;
      at(c, p.x, p.y + r * 0.95, 0, g, () => {
        c.lineJoin = "round"; c.globalAlpha *= 0.5; c.fillStyle = "#7fd6f8"; c.beginPath(); box(-b, -b * 1.86, b * 2, b * 1.95, 14)(c); c.fill(); c.globalAlpha = 1;
        shape(c, poly([[-b, -b * 1.8], [-b * 0.7, -b * 2.12], [b * 1.22, -b * 2.12], [b, -b * 1.8]]), "#e9fbff", INK, 5); shape(c, poly([[b, -b * 1.8], [b * 1.22, -b * 2.12], [b * 1.22, -b * 0.12], [b, b * 0.1]]), "#4aa6dd", INK, 5);
        shape(c, box(-b, -b * 1.82, b * 2, b * 1.92, 8), null, INK, 6);
        c.beginPath(); c.moveTo(-b * 0.78, -b * 1.0); c.lineTo(-b * 0.78, -b * 1.58); c.lineTo(-b * 0.4, -b * 1.58); strich(c, 8, "#fff");
      });
    } }),
  },
  start(s, a) { s.X = frei(s, [235, 180, 290, 520, 640], 190); a.shake(12); },
  back(c, s, a) {
    const t = s.t, k = t - KNALL, X = s.X, weg = aus(s, 0.2);
    einmal(s, "rauf", 0.03, () => staub(s, a, X, 200, 14, "rgba(225,245,255,.8)"));
    [0.36, 0.45, 0.54].forEach((z, i) => einmal(s, "riss" + i, z, () => { a.shake(7 + i * 3); splitter(s, a, X, -180, 5, 0.5); }));
    einmal(s, "knall", KNALL, () => { a.shake(26); splitter(s, a, X, -170, 26); staub(s, a, X, 190, 14, "rgba(225,245,255,.85)"); });
    feld(c, s, () => {
      c.translate(X, 0);
      if (k < 0) {
        const stufe = t < 0.36 ? 0 : t < 0.45 ? 0.35 : t < 0.54 ? 0.68 : 1, zit = t > 0.36 ? Math.sin(t * 70) * 3 * (stufe + 0.2) : 0;
        auftauchen(c, 195, t / 0.2, () => at(c, zit, (1 - back(t / 0.3)) * 390, 0, 1 + 0.03 * smooth((t - 0.5) / 0.12), () => { ganz(c, N); risse(c, N, 14, -200, stufe); }));
        schollen(c, 200, eo((t - 0.05) / 0.15)); return;
      }
      // Kristalle schießen auf, davor die Figur
      
      KRANZ.forEach(([w, l, b, ton], i) => { const g = back((k - i * 0.012) / 0.2) * weg; if (g < 0.03) return; at(c, 0, -14, w, 1, () => { c.scale(0.6 + 0.4 * g, g);
        shape(c, poly([[-b * 0.7, 0], [-b, -l * 0.74], [0, -l], [b, -l * 0.7], [b * 0.7, 0]]), TIEF[ton], INK, L + 1); c.fillStyle = TIEF[ton + 1]; c.beginPath(); poly([[b * 0.15, -4], [b * 0.2, -l * 0.7], [0, -l + 9], [b - 4, -l * 0.7], [b * 0.7 - 3, -4]])(c); c.fill(); c.beginPath(); c.moveTo(-b * 0.62, -l * 0.35); c.lineTo(-b * 0.68, -l * 0.7); strich(c, 6, "#5fb4ea"); }); });
      scherben(c, s, a, N, k, false);
      const auf = Math.min(1, 0.72 + 0.28 * back(k / 0.22)) * weg, wipp = k < 0.3 ? 1 + 0.07 * Math.sin(k / 0.3 * Math.PI) : 1;
      at(c, 0, 0, 0, auf * wipp, () => {
        blit(c, layer("eis-a-figur" + s.ch + s.i, -210, -372, 235, 14, q => {
          shape(q, poly([[-125, 8], [-104, -30], [-50, -46], [44, -44], [100, -28], [124, 8]]), "#c3eefb", INK, L + 1); q.fillStyle = "#4aa6dd"; q.beginPath(); poly([[-118, 5], [-60, -14], [10, -8], [70, -20], [117, 5]])(q); q.fill();
          glied(q, u => { u.moveTo(-60, -172); u.lineTo(-122, -150); u.lineTo(-162, -196); }, 25);           // Arm hinten
          glied(q, u => { u.moveTo(-6, -126); u.lineTo(-44, -96); u.lineTo(-28, -58); }, 33); schuh(q, -26, -54, 0, s.col);   // Standbein
          glied(q, u => { u.moveTo(6, -126); u.lineTo(76, -128); u.lineTo(136, -180); }, 35); schuh(q, 146, -192, -0.8, s.col);   // Schussbein
          shape(q, u => { u.moveTo(-84, -196); u.lineTo(-14, -208); u.lineTo(34, -140); u.lineTo(14, -106); u.lineTo(-30, -104); u.closePath(); }, "#9fe0f8", INK, L + 1); q.fillStyle = "#f0fcff"; q.beginPath(); poly([[-76, -190], [-40, -198], [-6, -112], [-28, -110]])(q); q.fill();
          glied(q, u => { u.moveTo(-14, -188); u.lineTo(40, -196); u.lineTo(74, -242); }, 25);
        }));
        // Kopf: einmal gezeichnet und zu Eis gefärbt
        at(c, -52, -258, -0.1, 1, () => blit(c, layer("eis-a-kopf" + s.ch, -130, -130, 130, 110, q => {
          drawHead(q, s.ch, 0, 0, 72, { dir: 1, mood: "happy", look: 0, t: 0 });
          q.save(); q.globalCompositeOperation = "source-atop"; q.fillStyle = "rgba(128,218,255,.55)"; q.fillRect(-130, -130, 260, 240);
          q.fillStyle = "rgba(20,90,170,.22)"; q.beginPath(); poly([[130, -60], [44, -20], [62, 26], [10, 52], [-30, 110], [130, 110]])(q); q.fill();
          q.fillStyle = "rgba(255,255,255,.6)"; q.beginPath(); for (const x of [-52, -14]) { q.moveTo(x, -140); q.lineTo(x + 20, -140); q.lineTo(x - 60, 110); q.lineTo(x - 80, 110); } q.fill(); q.restore();
        })));
        drawBall(c, s.skin, 188, -240, 35, a.calm ? 0 : t * 3);
        funkeln(c, [[-122, -318, 26, 0.1], [118, -276, 30, 0.45], [38, -148, 22, 0.75]], k, a.calm);
      });
    });
  },
  front(c, s, a) { if (s.t >= KNALL) feld(c, s, () => { c.translate(s.X, 0); scherben(c, s, a, N, s.t - KNALL, true); }); },
  ton(w) { eisTon(w, [0.36, 0.45, 0.54], KNALL); w.osc("triangle", 1047, 1568, 0.3, 0.14, 0.84); w.noise(0.08, 0.25, "bandpass", 1900, 3, 0.9); },
};
