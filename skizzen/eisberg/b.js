// Eisberg B „Mammut“: Im Eis blinzeln zwei Augen. Dann bricht ein zotteliges Mammut heraus, der Schütze reitet darauf,
// und der Rüssel trompetet den Ball in die Luft. Der Gegner bekommt eine Ladung Schnee ab.
import { ENDE, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, rohr, shape, smooth, staub, star, strich, welt } from "../kit.js";
import { auftauchen, eisTon, ganz, netz, risse, scherben, schollen, splitter } from "./eis.js";
const KNALL = 0.6;
const N = netz("b", [[-265, 30], [-282, -90], [-226, -176], [-186, -278], [-112, -262], [-46, -330], [42, -346], [104, -270], [176, -286], [236, -180], [284, -96], [268, 30], [-150, -120], [-70, -220], [30, -236], [-20, -110], [96, -150], [180, -120], [-90, 30], [80, 30]],
  [[2, 0, 1, 12], [1, 1, 2, 12], [0, 2, 3, 13, 12], [1, 3, 4, 13], [0, 4, 5, 13], [1, 5, 6, 14, 13], [3, 6, 7, 14], [2, 7, 16, 14], [2, 7, 8, 17, 16], [3, 8, 9, 17], [4, 9, 10, 17], [3, 10, 11, 17], [4, 11, 19, 17], [3, 19, 16, 17], [2, 19, 15, 16], [1, 13, 14, 15], [2, 14, 16, 15], [2, 12, 13, 15], [3, 18, 12, 15], [2, 0, 18, 12], [3, 18, 19, 15]],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [[[-80, -400], [110, -400], [98, -262], [74, -288], [48, -262], [22, -292], [-8, -270], [-36, -298], [-60, -276], [-84, -294]], [[-240, -300], [-130, -300], [-126, -240], [-148, -252], [-168, -222], [-190, -238], [-212, -196]], [[140, -300], [200, -300], [240, -170], [214, -196], [194, -226], [170, -214], [150, -242], [132, -256]]]);
const FELL = "#9a5430", DUNKEL = "#673222", HELL = "#c67a43";
const zotteln = (q, x0, x1, y, h, n) => { for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, x = x0 + i * w; q.quadraticCurveTo(x + w * 0.35, y + h * (i % 2 ? 1 : 0.7), x + w * 0.62, y + h * (i % 2 ? 1.25 : 0.95)); q.quadraticCurveTo(x + w * 0.8, y + h * 0.3, x + w, y); } };
const bein = (q, x, col, h = 96) => { shape(q, box(x - 33, -h, 66, h, 16), col, INK, L + 1); for (const o of [-18, 2, 22]) shape(q, ell(x + o, -7, 9, 8), "#ffe9c9", INK, 3); };
export default {
  dur: ENDE, still: 1.08, hoch: 402, ball: true, react: { opp: ["schneehaufen", 0.98] },
  reaktionen: {
    schneehaufen: (p, r, k, e) => ({ mood: "sad", front: c => {
      const q = clamp(k * 7, 0, 1), y = p.y - r * 0.5 - (1 - q * q) * 150; c.globalAlpha = e;
      at(c, p.x, y, 0, 1, () => { c.lineJoin = "round"; shape(c, u => { u.moveTo(-r * 1.15, 0); u.quadraticCurveTo(-r * 1.2, -r * 0.7, -r * 0.6, -r * 0.8); u.quadraticCurveTo(-r * 0.3, -r * 1.5, r * 0.2, -r * 1.2); u.quadraticCurveTo(r * 0.8, -r * 1.15, r * 0.85, -r * 0.6); u.quadraticCurveTo(r * 1.3, -r * 0.4, r * 1.12, 0); u.quadraticCurveTo(r * 0.85, r * 0.25, r * 0.6, 0); u.quadraticCurveTo(r * 0.3, r * 0.2, 0, 0); u.quadraticCurveTo(-r * 0.4, r * 0.3, -r * 0.62, 0); u.quadraticCurveTo(-r * 0.9, r * 0.25, -r * 1.15, 0); u.closePath(); }, "#fff", INK, 5); c.beginPath(); c.moveTo(r * 0.2, -r * 0.28); c.quadraticCurveTo(r * 0.7, -r * 0.28, r * 0.85, -r * 0.5); strich(c, 7, "#a9def5"); }); c.globalAlpha = 1;
    } }),
  },
  start(s, a) { s.X = frei(s, [270, 220, 330, 480], 250); a.shake(12); },
  back(c, s, a) {
    const t = s.t, k = t - KNALL, X = s.X, weg = aus(s, 0.2);
    einmal(s, "rauf", 0.03, () => staub(s, a, X, 260, 14, "rgba(225,245,255,.8)"));
    [0.42, 0.52].forEach((z, i) => einmal(s, "riss" + i, z, () => { a.shake(9 + i * 4); splitter(s, a, X + 60, -180, 6, 0.5); }));
    einmal(s, "knall", KNALL, () => { a.shake(24); splitter(s, a, X + 60, -170, 24); staub(s, a, X, 240, 14, "rgba(225,245,255,.85)"); });
    einmal(s, "stampf", 0.86, () => { a.shake(16); staub(s, a, X + 110, 90, 10); });
    feld(c, s, () => {
      c.translate(X, 0);
      if (k < 0) {
        const stufe = t < 0.42 ? 0 : t < 0.52 ? 0.45 : 1, zit = t > 0.42 ? Math.sin(t * 70) * 4 : 0;
        auftauchen(c, 262, t / 0.2, () => at(c, zit, (1 - back(t / 0.28)) * 390, 0, 1, () => {
          ganz(c, N);
          // Schatten im Eis, Augen gehen auf
          blit(c, layer("eis-b-schatten", -230, -290, 240, 20, q => { q.fillStyle = "rgba(14,52,112,.5)"; q.beginPath(); q.moveTo(-190, 10); q.bezierCurveTo(-230, -210, -120, -250, -10, -236); q.bezierCurveTo(20, -300, 130, -300, 150, -210); q.bezierCurveTo(200, -170, 215, -80, 196, -20); q.lineTo(160, -20); q.bezierCurveTo(172, -80, 150, -110, 130, -110); q.lineTo(120, 10); q.closePath(); q.fill(); q.beginPath(); q.moveTo(120, -140); q.bezierCurveTo(140, -40, 226, -60, 222, -140); strich(q, 17, "rgba(225,247,255,.75)"); }));
          const auf = t > 0.52 ? 1 : smooth((t - 0.3) / 0.06), bl = t > 0.4 ? 5 : -5;
          if (auf > 0.05) for (const x of [58, 112]) { shape(c, ell(x, -196, 20, 23 * auf), "#fff", INK, 5); c.fillStyle = INK; c.beginPath(); c.ellipse(x + bl, -195, 9, 11 * auf, 0, 0, TAU); c.fill(); }
          risse(c, N, 96, -150, stufe);
        }));
        schollen(c, 262, eo((t - 0.05) / 0.15)); return;
      }
      scherben(c, s, a, N, k, false, { vx: 120 });
      const vor = mix(-40, 24, eo(k / 0.3)), baeum = k < 0.26 ? Math.sin(Math.min(1, k / 0.26) * Math.PI) : 0, r = -0.24 * baeum, g = weg * Math.min(1, 0.86 + 0.14 * eo(k / 0.1)), tr = back((t - 0.84) / 0.14), blas = tr > 0.9 && !a.calm ? Math.sin(t * 30) * 0.02 : 0, st = t > 0.86 && t < 1 ? 1 - 0.05 * Math.sin((t - 0.86) / 0.14 * Math.PI) : 1;
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(vor, 4, 235 * g, 14, 0, 0, TAU); c.fill();
      at(c, vor - 130, 0, r, g, () => { c.translate(130, 0);
        // Schütze sitzt hinter der Kopfkuppe
        at(c, -62, -296 - (st < 1 ? 14 : 0), a.calm ? 0 : Math.sin(t * 10) * 0.07, 1, () => { rohr(c, q => { q.moveTo(-34, 14); q.lineTo(-84, -30 + baeum * 20); q.moveTo(34, 14); q.lineTo(78, -34); }, 12, s.col); drawHead(c, s.ch, 0, -8, 56, { dir: 1, mood: "happy", look: 0, t }); });
        blit(c, layer("eis-b-koerper" + s.i, -240, -300, 160, 8, q => {
          rohr(q, u => { u.moveTo(-190, -190); u.quadraticCurveTo(-228, -170, -222, -112); }, 13, FELL); shape(q, ell(-222, -102, 13, 22), DUNKEL, INK, L);
          bein(q, -112, DUNKEL); bein(q, 66, DUNKEL); 
          const leib = u => { u.moveTo(-204, -80); u.bezierCurveTo(-222, -200, -170, -262, -70, -258); u.bezierCurveTo(20, -262, 100, -250, 110, -170); u.lineTo(112, -74); }; 
          bein(q, -156, FELL); bein(q, 22, FELL);
          shape(q, u => { leib(u); const m = 8; for (let i = 0; i < m; i++) { const x = 112 - i * 39.5, h = i % 2 ? 34 : 22; u.quadraticCurveTo(x - 8, -74 + h, x - 22, -74 + h + 10); u.quadraticCurveTo(x - 26, -74 + h * 0.4, x - 39.5, -76); } u.closePath(); }, FELL, INK, L + 2);
          inside(q, u => { leib(u); u.closePath(); }, () => { q.beginPath(); q.moveTo(-190, -190); q.quadraticCurveTo(-160, -246, -60, -244); strich(q, 15, HELL); });
          q.beginPath(); for (const [x, y] of [[-176, -130], [-140, -104], [-100, -118], [20, -106], [-20, -96], [-186, -168]]) { q.moveTo(x, y); q.quadraticCurveTo(x + 3, y + 18, x + 14, y + 28); } strich(q, 6, DUNKEL);
          shape(q, u => { u.moveTo(-118, -260); u.quadraticCurveTo(-60, -272, -4, -262); u.lineTo(6, -150); u.lineTo(-24, -134); u.lineTo(-56, -150); u.lineTo(-88, -134); u.lineTo(-120, -150); u.closePath(); }, s.col, INK, L + 1); shape(q, star(-57, -196, 13, 30), "#fff", INK, 4);
        }));
        // Kopf mit Rüssel: hängt erst, schnellt dann hoch
        at(c, 108, -190, -0.1 * tr + blas, 1, () => {
          const ex = mix(120, 158, tr), ey = mix(120, -66, tr);
          shape(c, u => { u.moveTo(24, 34); u.bezierCurveTo(70, 118, 170, 90, 150, -8); u.bezierCurveTo(148, 44, 100, 60, 66, 18); u.closePath(); }, "#e8d3a6", INK, L + 1);
          const ru = q => { q.moveTo(56, 4); q.bezierCurveTo(98, 34, mix(104, 160, tr), mix(60, 40, tr), ex, ey); };
          rohr(c, ru, 42, FELL); c.beginPath(); for (let i = 1; i < 6; i++) { const u = 0.3 + i * 0.11, m = 1 - u, bx = [56, 98, mix(104, 160, tr), ex], by = [4, 34, mix(60, 40, tr), ey], f = v => m * m * m * v[0] + 3 * m * m * u * v[1] + 3 * m * u * u * v[2] + u * u * u * v[3], d = v => 3 * m * m * (v[1] - v[0]) + 6 * m * u * (v[2] - v[1]) + 3 * u * u * (v[3] - v[2]), x = f(bx), y = f(by), dx = d(bx), dy = d(by), l = Math.hypot(dx, dy); c.moveTo(x - dy / l * 13, y + dx / l * 13); c.lineTo(x + dy / l * 13, y - dx / l * 13); } strich(c, 5, DUNKEL);
          at(c, ex, ey, 0.12 * tr, 1, () => shape(c, ell(0, 0, 27, 10), "#e79a7a", INK, L));
          blit(c, layer("eis-b-kopf", -100, -140, 110, 100, q => {
            shape(q, u => { u.moveTo(-72, 40); u.bezierCurveTo(-96, -40, -60, -112, 6, -114); u.bezierCurveTo(70, -112, 98, -50, 80, 6); u.bezierCurveTo(76, 44, 50, 52, 36, 46); u.quadraticCurveTo(28, 78, 10, 82); u.quadraticCurveTo(14, 60, 0, 50); u.quadraticCurveTo(-14, 78, -34, 78); u.quadraticCurveTo(-26, 58, -40, 46); u.closePath(); }, FELL, INK, L + 2);
            shape(q, u => { u.moveTo(-34, -92); u.quadraticCurveTo(-30, -138, 14, -128); u.quadraticCurveTo(56, -130, 58, -84); u.quadraticCurveTo(66, -62, 46, -56); u.quadraticCurveTo(44, -74, 30, -78); u.quadraticCurveTo(26, -58, 8, -56); u.quadraticCurveTo(10, -76, -4, -80); u.quadraticCurveTo(-16, -64, -34, -66); u.quadraticCurveTo(-26, -80, -34, -92); }, HELL, INK, L);
            shape(q, u => { u.moveTo(-48, -44); u.quadraticCurveTo(-100, -40, -92, 14); u.quadraticCurveTo(-74, 44, -46, 12); u.closePath(); }, DUNKEL, INK, L);
            for (const x of [16, 58]) { shape(q, ell(x, -26, 17, 20), "#fff", INK, 5); q.fillStyle = INK; q.beginPath(); q.ellipse(x + 5, -26, 9, 11, 0, 0, TAU); q.fill(); q.fillStyle = "#fff"; q.beginPath(); q.arc(x + 8, -31, 3.5, 0, TAU); q.fill(); }
            q.fillStyle = "rgba(255,140,110,.6)"; q.beginPath(); q.ellipse(8, 10, 15, 9, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(24, 20, 16, 0.2, 2); strich(q, 6, INK);
          }));
          shape(c, u => { u.moveTo(30, 26); u.bezierCurveTo(66, 124, 192, 104, 186, -14); u.bezierCurveTo(170, 54, 112, 66, 76, 14); u.closePath(); }, "#fff6de", INK, L + 1);
          // Schneefontäne und Ball
          if (tr > 0.5) { const h = a.calm ? 34 : 34 + Math.sin(t * 14) * 6, al = eo((t - 0.86) / 0.1); at(c, ex, ey - 4, 0.12, al, () => { shape(c, u => { u.moveTo(-14, 0); u.quadraticCurveTo(-26, -h * 0.6, -52, -h * 0.8); u.quadraticCurveTo(-24, -h * 1.1, 0, -h * 0.9); u.quadraticCurveTo(26, -h * 1.1, 54, -h * 0.8); u.quadraticCurveTo(26, -h * 0.5, 14, 0); u.closePath(); }, "#fff", INK, L); drawBall(c, s.skin, 0, -h - 26, 34, t * 7); }); }
        });
      }, g * st);
    });
    if (!a.calm && t > 0.88 && t < 1.3) for (let i = 0; i < (a.hi ? 2 : 1); i++) a.P({ type: "dot", ...welt(s, X + 300 + rand(-20, 20), -330), vx: s.dir * rand(-160, 420), vy: rand(-240, -20), g: 700, life: rand(0.4, 0.8), size: rand(5, 11), col: i ? "#fff" : "#c3eefb" });
  },
  front(c, s, a) { if (s.t >= KNALL) feld(c, s, () => { c.translate(s.X, 0); scherben(c, s, a, N, s.t - KNALL, true); }); },
  ton(w) { eisTon(w, [0.42, 0.52], KNALL); w.osc("sine", 95, 38, 0.2, 0.5, 0.86); w.osc("sawtooth", 330, 640, 0.14, 0.2, 0.87); w.osc("sawtooth", 640, 520, 0.36, 0.2, 1.0); w.osc("square", 648, 530, 0.34, 0.08, 1.01); },
};
