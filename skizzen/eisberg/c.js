// Eisberg C „Eisbecher“: Auf der Spitze steht ein Pinguin mit dem Ball. Der Berg reißt mittendurch, die Hälften kippen wie
// Vorhänge zur Seite, und heraus kommt ein riesiger Eisbecher. Pinguin und Ball landen als Kirsche obenauf, der Gegner trägt Eistüte.
import { ENDE, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rohr, shape, smooth, staub, star, strich, auge } from "../kit.js";
import { EIS, auftauchen, eisTon, funkeln, ganz, netz, scherben, schollen, splitter } from "./eis.js";
const KNALL = 0.5, AUF = 0.76, RISS = [[0, -262], [-20, -214], [18, -168], [-16, -112], [14, -60], [0, 30]];
const NL = netz("cl", [...RISS, [-58, -236], [-104, -168], [-160, -140], [-196, -62], [-186, 30], [-84, -86]], [[0, 0, 1, 7, 6], [1, 1, 2, 3, 11, 7], [0, 7, 8, 11], [1, 8, 9, 11], [2, 9, 10, 11], [3, 10, 5, 4, 11], [2, 4, 3, 11]], [0, 1, 2, 3, 4, 5, 10, 9, 8, 7, 6], [[[0, -280], [-80, -280], [-120, -160], [-94, -176], [-76, -150], [-52, -190], [-34, -168], [-14, -200], [24, -190], [10, -280]], [[-150, -150], [-200, -150], [-200, -60], [-180, -84], [-164, -70], [-140, -110]]]);
const NR = netz("cr", [...RISS, [54, -246], [92, -160], [150, -172], [190, -84], [188, 30], [88, -76]], [[2, 0, 1, 2, 7, 6], [2, 2, 3, 11, 7], [1, 7, 8, 11], [3, 8, 9, 11], [4, 9, 10, 11], [3, 10, 5, 4, 11], [2, 4, 3, 11]], [0, 1, 2, 3, 4, 5, 10, 9, 8, 7, 6], [[[-10, -290], [70, -290], [96, -172], [74, -194], [56, -168], [38, -198], [20, -176], [-24, -200]], [[110, -190], [170, -190], [190, -90], [164, -122], [148, -108], [128, -136], [100, -132]]]);
const kugel = (q, x, y, r, col, hell, dunkel) => {
  const u = v => { v.moveTo(x - r, y); v.arc(x, y, r, Math.PI, 0); for (let i = 0; i < 5; i++) v.arc(x + r - (i + 0.5) * r * 0.4, y + 3, r * 0.2, 0, Math.PI); v.closePath(); };
  shape(q, u, col, null); inside(q, u, () => { q.fillStyle = dunkel; q.beginPath(); q.arc(x + r * 0.55, y + r * 0.3, r * 0.78, 0, TAU); q.fill(); q.fillStyle = col; q.beginPath(); q.arc(x - r * 0.12, y - r * 0.12, r * 0.92, 0, TAU); q.fill(); q.beginPath(); q.arc(x, y, r * 0.72, 3.4, 4.5); strich(q, 11, hell); }); shape(q, u, null, INK, L + 1);
};
export default {
  dur: ENDE, still: 1.12, hoch: 384, ball: true, react: { opp: ["tuete", 0.96], me: ["loeffel", 0.9] },
  reaktionen: {
    // Schütze zückt einen Riesenlöffel mit Eis
    loeffel: (p, r, k, e) => ({ mood: "happy", front: c => {
      const g = back(k * 6) * e; if (g < 0.03) return;
      at(c, p.x + p.dir * r * 1.05, p.y + r * 0.75, p.dir * (0.3 + Math.sin(k * 14) * 0.07), g, () => {
        rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -r * 1.25); }, 9, "#dfe8f7"); shape(c, ell(0, -r * 1.6, r * 0.38, r * 0.46), "#dfe8f7", INK, 5);
        shape(c, u => { u.arc(0, -r * 1.76, r * 0.4, Math.PI, 0); u.quadraticCurveTo(r * 0.3, -r * 1.4, r * 0.1, -r * 1.68); u.quadraticCurveTo(-r * 0.16, -r * 1.36, -r * 0.4, -r * 1.76); u.closePath(); }, "#7fe0b0", INK, 5);
        c.beginPath(); c.arc(0, -r * 1.76, r * 0.24, 3.4, 4.6); strich(c, 6, "#d3ffe6");
      });
    } }),
    tuete: (p, r, k, e) => ({ mood: "sad", front: c => {
      const q = clamp(k * 7, 0, 1), y = p.y - r * 0.62 - (1 - q * q) * 170; c.globalAlpha = e;
      at(c, p.x, y, -0.12 * p.dir + Math.sin(k * 12) * 0.08 * Math.max(0, 1 - k * 2), 1, () => {
        c.lineJoin = "round"; const w = poly([[-r * 0.66, -r * 0.5], [0, -r * 2], [r * 0.66, -r * 0.5]]); shape(c, w, "#f0a94e", INK, 5);
        inside(c, w, () => { c.beginPath(); for (let i = -5; i < 6; i++) { c.moveTo(i * 17 - 60, 0); c.lineTo(i * 17 + 60, -130); c.moveTo(i * 17 + 60, 0); c.lineTo(i * 17 - 60, -130); } strich(c, 4, "#c5732a"); }); shape(c, w, null, INK, 5);
        shape(c, u => { u.moveTo(-r * 1.02, 0); u.quadraticCurveTo(-r * 0.98, -r * 0.72, 0, -r * 0.74); u.quadraticCurveTo(r * 0.98, -r * 0.72, r * 1.02, 0); for (const [x, d] of [[0.72, 0.5], [0.3, 0.16], [-0.18, 0.34], [-0.62, 0.12], [-1.02, 0.5]]) { u.quadraticCurveTo(x * r + r * 0.24, r * d, x * r, 0); } u.closePath(); }, "#ff8fc0", INK, 5);
        c.beginPath(); c.arc(0, r * 0.12, r * 0.68, 3.7, 4.4); strich(c, 8, "#ffd3e6");
      }); c.globalAlpha = 1;
    } }),
  },
  start(s, a) { s.X = frei(s, [235, 180, 290, 520, 640], 170); a.shake(12); },
  back(c, s, a) {
    const t = s.t, k = t - KNALL, X = s.X, weg = aus(s, 0.2);
    einmal(s, "rauf", 0.03, () => staub(s, a, X, 200, 14, "rgba(225,245,255,.8)"));
    einmal(s, "riss", 0.36, () => { a.shake(12); splitter(s, a, X, -200, 8, 0.5); });
    einmal(s, "knall", KNALL, () => { a.shake(18); splitter(s, a, X, -150, 18, 0.8); });
    einmal(s, "umkipp", AUF, () => { a.shake(24); splitter(s, a, X - 260, -50, 12, 0.7); splitter(s, a, X + 260, -50, 12, 0.7); staub(s, a, X, 330, 18, "rgba(225,245,255,.85)"); });
    einmal(s, "platsch", 0.94, () => a.shake(8));
    feld(c, s, () => {
      c.translate(X, 0);
      const hoch = (1 - back(t / 0.28)) * 330;
      if (k >= 0) {
        // Becher: wächst hinter den fallenden Hälften, Kugeln ploppen
        const g = Math.min(1.06, back((k + 0.04) / 0.24)) * weg;
        at(c, 0, 0, 0, g, () => {
          // Waffel und Röhrchen
          at(c, 78, -214, 0.36, back((k - 0.1) / 0.16), () => blit(c, layer("eis-c-waffel", -44, -140, 44, 40, q => { const w = poly([[-34, 30], [-34, -112], [0, -132], [34, -112], [34, 30]]); shape(q, w, "#f3b05a", null); inside(q, w, () => { q.beginPath(); for (let i = -8; i < 9; i++) { q.moveTo(-40, i * 24); q.lineTo(40, i * 24 - 80); q.moveTo(-40, i * 24 - 80); q.lineTo(40, i * 24); } strich(q, 5, "#c97a30"); }); shape(q, w, null, INK, L + 1); })));
          at(c, -92, -206, -0.42, back((k - 0.12) / 0.16), () => { shape(c, box(-11, -128, 22, 150, 8), "#fff", INK, L); inside(c, box(-9, -126, 18, 146, 7), () => { c.beginPath(); for (let i = 0; i < 7; i++) { c.moveTo(-14, -120 + i * 24); c.lineTo(14, -132 + i * 24); } strich(c, 10, s.col); }); });
          const kug = [[62, -184, 60, "#7fe0b0", "#d3ffe6", "#45b98a", 0.1], [-62, -184, 60, "#ff8fc0", "#ffd3e6", "#e0609a", 0.06], [0, -226, 62, "#fff0b8", "#fffdf0", "#f0c860", 0.15]];
          kug.forEach(([x, y, r, col, h, d, o], i) => { const p = back((k - o) / 0.16); if (p > 0.03) at(c, x, y + 30, 0, p, () => blit(c, layer("eis-c-kugel" + i, -r - 8, -r - 38, r + 8, -4, q => kugel(q, 0, -30, r, col, h, d)))); });
          // Soße und Sahne auf der obersten Kugel
          const so = back((k - 0.26) / 0.14); if (so > 0.03) at(c, 0, -262, 0, so, () => { shape(c, u => { u.moveTo(-54, 20); u.quadraticCurveTo(-46, -30, 0, -32); u.quadraticCurveTo(46, -30, 54, 20); u.quadraticCurveTo(46, 50, 36, 22); u.quadraticCurveTo(26, 6, 18, 28); u.quadraticCurveTo(8, 62, -4, 26); u.quadraticCurveTo(-14, 6, -24, 26); u.quadraticCurveTo(-42, 54, -54, 20); }, "#7a3a22", INK, L); c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-26, -16, -8, -20); strich(c, 7, "#c07a52"); });
          blit(c, layer("eis-c-glas" + s.i, -150, -190, 150, 10, q => {
            shape(q, poly([[-74, 4], [-58, -16], [58, -16], [74, 4]]), "#c3eefb", INK, L + 1); shape(q, box(-13, -54, 26, 42, 4), "#86d3f2", INK, L); shape(q, ell(0, -50, 24, 11), "#c3eefb", INK, L);
            const w = u => { u.moveTo(-134, -176); u.bezierCurveTo(-122, -92, -66, -58, 0, -56); u.bezierCurveTo(66, -58, 122, -92, 134, -176); u.closePath(); };
            shape(q, w, "#aee6fa", null); inside(q, w, () => { q.fillStyle = "#ff8fc0"; q.fillRect(-140, -154, 280, 34); q.fillStyle = "#fff"; q.fillRect(-140, -124, 280, 22); q.fillStyle = s.col; q.fillRect(-140, -104, 280, 60); q.fillStyle = "rgba(15,60,130,.2)"; q.beginPath(); q.moveTo(150, -180); q.lineTo(66, -180); q.quadraticCurveTo(56, -90, -20, -50); q.lineTo(150, -50); q.fill(); q.beginPath(); q.moveTo(-104, -150); q.quadraticCurveTo(-92, -108, -58, -86); strich(q, 13, "rgba(255,255,255,.85)"); });
            shape(q, w, null, INK, L + 2); shape(q, box(-142, -186, 284, 20, 10), "#e9fbff", INK, L);
            shape(q, star(8, -110, 14, 32), "#ffe14d", INK, L);
          }));
        });
      }
      // Pinguin mit Ball: erst auf der Spitze, dann hochgeworfen, landet in der Sahne
      const f = clamp((t - KNALL) / 0.44, 0, 1), py = k < 0 ? -258 + hoch : mix(-258, -282, f) - Math.sin(f * Math.PI) * 8, sitzt = f >= 1, platt = sitzt ? 1 - 0.22 * Math.max(0, Math.sin((t - 0.94) / 0.16 * Math.PI)) * (t < 1.1 ? 1 : 0) : 1, fl = sitzt || a.calm ? 0.9 : k > 0 ? Math.sin(t * 38) * 0.7 : 0.1;
      const pinguin = () => at(c, 0, py * (sitzt ? weg : 1), 0, (sitzt ? weg : 1) * 0.86, () => {
        for (const o of [-1, 1]) at(c, o * 25, -40, -o * fl * 1.5, 1, () => shape(c, u => { u.moveTo(-9, -4); u.quadraticCurveTo(o * 22, 16, o * 8, 38); u.quadraticCurveTo(-o * 8, 30, 9, -4); u.closePath(); }, "#22305e", INK, 4));
        blit(c, layer("eis-c-pinguin", -44, -84, 44, 14, q => { for (const o of [-1, 1]) shape(q, ell(o * 14, 4, 14, 7), "#ffa21f", INK, 4); shape(q, u => { u.moveTo(-32, 0); u.bezierCurveTo(-42, -52, -30, -78, 0, -78); u.bezierCurveTo(30, -78, 42, -52, 32, 0); u.closePath(); }, "#2c3d75", INK, L); q.fillStyle = "#fff"; q.beginPath(); q.ellipse(0, -18, 22, 20, 0, 0, TAU); q.ellipse(-10, -48, 13, 15, 0, 0, TAU); q.ellipse(10, -48, 13, 15, 0, 0, TAU); q.fill(); q.fillStyle = INK; for (const o of [-1, 1]) { q.beginPath(); q.arc(o * 11, -50, 5, 0, TAU); q.fill(); } shape(q, poly([[-10, -42], [10, -42], [0, -30]]), "#ffa21f", INK, 3); }));
        drawBall(c, s.skin, 0, -104, 27, k > 0 && !a.calm ? t * 6 : 0);
      }, 0.86 * platt * (sitzt ? weg : 1));
      if (k >= 0) pinguin();
      if (sitzt) at(c, 0, -270 * weg, 0, back((t - 0.92) / 0.12) * weg, () => shape(c, u => { u.moveTo(-50, 10); for (const [x, y, r] of [[-34, -4, 17], [-12, -10, 16], [12, -10, 16], [34, -4, 17]]) u.arc(x, y, r, Math.PI * 1.02, -0.02); u.quadraticCurveTo(54, 14, 34, 12); u.quadraticCurveTo(0, 22, -34, 12); u.closePath(); }, "#fff", INK, L));
      if (t < AUF) {
        const kipp = k > 0 ? (k / (AUF - KNALL)) ** 2 : 0, zit = t > 0.36 && k < 0 ? Math.sin(t * 70) * 3 : 0;
        (k < 0 ? auftauchen : (_, b, z, fn) => fn())(c, 180, t / 0.2, () => {
          at(c, -186 + zit, k < 0 ? hoch : 0, -1.45 * kipp, 1, () => { c.translate(186, 0); ganz(c, NL); }); at(c, 188 + zit, k < 0 ? hoch : 0, 1.45 * kipp, 1, () => { c.translate(-188, 0); ganz(c, NR); });
          if (k < 0) { c.save(); c.translate(zit, hoch); const u = t < 0.36 ? 0 : t < 0.43 ? 0.5 : 1; if (!u) inside(c, poly([[-40, -250], [40, -250], [40, 30], [-40, 30]]), () => { c.beginPath(); RISS.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 13, "#a5e2f7"); }); else { const b = 6 + 14 * u; c.beginPath(); RISS.slice(0, u < 1 ? 4 : 6).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, b + 9, INK); strich(c, b, "#ff8fc0"); strich(c, b * 0.4, "#fff"); } c.restore(); }
        });
        if (k < 0) { pinguin(); schollen(c, 188, eo((t - 0.05) / 0.15)); }
      } else for (const [n, o] of [[NL, -1], [NR, 1]]) { c.save(); c.translate(o * 270, 0); scherben(c, s, a, n, (t - AUF) * 0.9, false, { weit: 1.9, vx: o * 90, flach: 0.4 }); c.restore(); }
      if (t > 1) funkeln(c, [[-132, -262, 26, 0.0], [134, -300, 28, 0.35]], t, a.calm);
    });
  },
  front() {},
  ton(w) { eisTon(w, [0.36, 0.43], KNALL); w.noise(0.25, 0.4, "lowpass", 300, 1, AUF, 90); [523, 659, 784].forEach((f, i) => w.osc("sine", f, f * 1.7, 0.08, 0.2, 0.57 + i * 0.06)); w.noise(0.12, 0.3, "bandpass", 600, 2, 0.94, 250); [1047, 1319, 1568, 2093].forEach((f, i) => w.osc("triangle", f, f, 0.16, 0.13, 0.96 + i * 0.07)); },
};
