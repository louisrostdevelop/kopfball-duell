// Tornado C „Karussell“: Der Wirbel fegt übers Feld und nimmt beide Spieler mit. Dach drauf, Boden drunter: aus dem Tornado
// wird ein prächtiges Karussell. Der Schütze reitet vorn auf dem Einhorn, der Gegner zuckelt auf der Schnecke hinterher.
import { ENDE, INK, TAU, L, GOAL_W, W, feld, aus, mix, at, einmal, staub, strich, rohr, shape, inside, ell, box, layer, blit, back, eo, smooth, clamp, shade, drawBall, drawHead } from "../kit.js";
import { BUNT, wirbel, schnipsel, wurf, ding } from "./wirbel.js";
const BAU = 0.56, R = 232, TRAUF = -244;
const TIER = {
  einhorn(k) {
    for (const [x, d] of [[-38, -10], [-22, 8], [30, 16], [44, 30]]) rohr(k, q => { q.moveTo(x, 10); q.lineTo(x + d, 46); }, 13, "#fff");
    ["#ff3f8e", "#ffd83a", "#27c7e8"].forEach((f, i) => rohr(k, q => { q.moveTo(-52, -14 + i * 7); q.quadraticCurveTo(-86, -30 + i * 14, -92, 14 + i * 12); }, 9, f));
    shape(k, q => { q.moveTo(-58, -6); q.bezierCurveTo(-56, -40, 10, -30, 28, -34); q.lineTo(52, -84); q.quadraticCurveTo(70, -98, 84, -80); q.lineTo(108, -58); q.quadraticCurveTo(108, -42, 92, -44); q.lineTo(76, -52); q.quadraticCurveTo(72, 0, 48, 20); q.quadraticCurveTo(-30, 34, -58, -6); }, "#fff", INK, L);
    k.beginPath(); k.moveTo(-42, 8); k.quadraticCurveTo(10, 24, 50, 4); strich(k, 8, "#d5d6ee");
    shape(k, q => { q.moveTo(70, -90); q.lineTo(98, -138); q.lineTo(86, -82); q.closePath(); }, "#ffd22e", INK, L);
    ["#ff3f8e", "#ffd83a", "#27c7e8"].forEach((f, i) => shape(k, ell(52 - i * 9, -80 + i * 20, 15, 12, 0.8), f, INK, 4));
    shape(k, ell(82, -68, 5, 7), INK, null); shape(k, ell(88, -54, 6, 4), "#ff9dbd", null);
  },
  schnecke(k) {
    shape(k, q => { q.moveTo(-84, 44); q.quadraticCurveTo(-20, 16, 38, 22); q.quadraticCurveTo(48, -10, 56, -34); q.quadraticCurveTo(78, -52, 94, -30); q.quadraticCurveTo(100, 40, 66, 46); q.closePath(); }, "#b9e04a", INK, L);
    for (const x of [66, 86]) { rohr(k, q => { q.moveTo(x, -38); q.lineTo(x + 5, -66); }, 6, "#b9e04a"); shape(k, ell(x + 6, -70, 10), "#fff", INK, 4); shape(k, ell(x + 9, -69, 4), INK, null); }
    k.beginPath(); k.arc(82, -16, 9, 0.3, 2.2); strich(k, 4, INK);
    shape(k, ell(-14, -2, 47, 42), "#ff8a1f", INK, L); k.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.32, r = 38 * (1 - i / 42); k[i ? "lineTo" : "moveTo"](-14 + Math.cos(a) * r, -2 + Math.sin(a) * r * 0.9); } strich(k, 6, "#a8470d");
  },
  schwein(k) {
    for (const x of [-34, -14, 24, 42]) rohr(k, q => { q.moveTo(x, 14); q.lineTo(x, 44); }, 14, "#ff8fb8");
    shape(k, ell(0, 0, 60, 38), "#ff9fc4", INK, L); shape(k, ell(56, -16, 32, 30), "#ff9fc4", INK, L); shape(k, ell(80, -10, 13, 15), "#ff6fa2", INK, 4); shape(k, ell(58, -26, 5, 7), INK, null);
  },
};
const tier = (c, n) => blit(c, layer("to-" + n, -110, -145, 115, 56, TIER[n]));
const SZENE = {
  dur: ENDE, still: 1.12, hoch: 350, ball: true,
  start(s, a) { const o = i => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende; s.X = clamp((o(0) + o(1)) / 2, 260, 900); a.shake(14); staub(s, a, 0, 130, 12); },
  back() {},
  // Alles vor den Spielern: der Wirbel hat sie ja mitgenommen
  front(c, s, a) {
    const t = s.t, k = clamp((t - BAU) / 0.2, 0, 1), bau = back(k), m = smooth((t - 0.48) / 0.16), weg = aus(s, 0.18), x = mix(-150, s.X, eo(t / 0.42)), h = mix(338 * back(t / 0.28), 262, m);
    einmal(s, "rums", BAU + 0.1, () => { a.shake(24); staub(s, a, s.X, 230, 18, "rgba(255,240,200,.8)"); });
    const o = { t, h, b: q => mix(24 + 165 * q ** 0.9, 30, m), n: 9, farben: BUNT, sw: 22 * (1 - m), tempo: mix(11, 4, m), zipfel: 30 * (1 - m) };
    // Drehwinkel: rasend im Wirbel, läuft auf dem Karussell langsam aus; Schütze steht dann vorn rechts
    const stand = 0.62, w0 = stand - (a.calm ? 0 : 0.55 * (t - 1.1) - 6.5 * Math.max(0, 0.85 - t) ** 1.4 * 3);
    const reiter = [["einhorn", s.ch, "happy"], ["schnecke", s.gegner, "sad"], ["schwein", null], ["trommel", null]].map(([n, ch, mood], i) => {
      const w = w0 + i * TAU / 4 + (i === 1 ? 0.12 : 0), z = Math.sin(w), rad = mix(215 - i * 14, 158, m), auf = a.calm ? [-8, 4, 0, 0][i] : Math.sin(t * 9 + i * 2) * 9;
      return { n, ch, mood, i, z, x: Math.cos(w) * rad, y: mix(-90 - i * 52, -78, m) + z * 20 + auf, g: (0.84 + 0.2 * z) * smooth((t - 0.14 - i * 0.03) / 0.14) };
    }).sort((u, v) => u.z - v.z);
    const setz = r => {
      if (r.g < 0.03) return;
      if (k > 0) { c.beginPath(); c.moveTo(r.x, TRAUF + 10); c.lineTo(r.x, -30 + r.z * 14); strich(c, 15 * bau, INK); strich(c, 7 * bau, "#ffd22e"); }
      at(c, r.x, r.y, (1 - m) * Math.sin(t * 14 + r.i) * 0.4, r.g, () => {
        if (r.n === "trommel") return at(c, 0, 0, 0, 1.2, () => ding(c, "trommel"));
        tier(c, r.n);
        if (r.ch) drawHead(c, r.ch, -16, -74, 46, { dir: 1, mood: r.mood, look: 0, t }); else drawBall(c, s.skin, -10, -62, 30, t * 3);
        if (r.ch) { shape(c, ell(10, -26, 11), "#fff", INK, 4); }
      });
    };
    feld(c, s, () => {
      c.translate(x, 0); if (weg < 1) { c.translate(0, -20 * (1 - weg)); c.scale(weg, weg); }
      if (!a.calm) wurf(c, t - BAU - 0.06, a.n(64), 0, -200, [-2300, 2300], [-560, 300], 21, BUNT, weg);
      if (k > 0) {
        // Boden, dann die Rückwand mit Spiegeln
        at(c, 0, 0, 0, bau, () => blit(c, layer("to-boden" + s.col, -260, -80, 260, 34, q => {
          shape(q, u => { u.ellipse(0, -8, R + 14, 32, 0, 0, Math.PI); u.lineTo(-R - 14, -34); u.ellipse(0, -34, R + 14, 32, 0, Math.PI, 0, true); u.closePath(); }, s.col, INK, L + 2);
          for (let i = 1; i < 12; i++) { const w = i / 12 * Math.PI; shape(q, ell(Math.cos(w) * (R + 12), -21 + Math.sin(w) * 32, 8), "#ffe14d", INK, 3); }
          shape(q, ell(0, -34, R + 14, 32), "#ffe9b8", INK, L + 1); q.beginPath(); q.ellipse(0, -34, R - 26, 23, 0, 0, TAU); strich(q, 5, "#e2ae62");
        })), 1);
        const wh = (TRAUF + 40) * bau;
        at(c, 0, -40, 0, 1, () => blit(c, layer("to-wand", -205, -215, 205, 12, q => {
          const p = u => { u.moveTo(-196, -210); u.lineTo(196, -210); u.lineTo(196, 0); u.quadraticCurveTo(0, 16, -196, 0); u.closePath(); }; shape(q, p, "#4a2a94", INK, L + 1);
          for (const px of [-148, -78, 78, 148]) { shape(q, box(px - 27, -186, 54, 158, 26), "#6d43c9", "#ffd22e", 6); q.beginPath(); q.moveTo(px - 12, -60); q.lineTo(px + 12, -130); strich(q, 7, "#9a78ea"); }
        })), wh / (TRAUF + 40));
      }
      if (t < 0.62) schnipsel(c, o, a.n(36), false, 1.5);
      reiter.filter(r => r.z <= 0).forEach(setz);
      at(c, 0, -30 * m, 0, 1, () => wirbel(c, o));
      reiter.filter(r => r.z > 0).forEach(setz);
      if (t < 0.62) schnipsel(c, o, a.n(30), true, 1.4);
      if (k > 0) SZENE.dach(c, s, a, smooth((t - BAU) / 0.24), 1);
    });
  },
  dach(c, s, a, auf, g) {
    const n = 12, dreh = a.calm ? 0.1 : s.t * 0.9, e = R + 20, ry = 26, sp = [0, -342];
    c.save(); c.globalAlpha *= g; c.translate(0, TRAUF); c.scale(0.25 + 0.75 * auf, auf); c.translate(0, -TRAUF);
    // Streifen wandern mit der Drehung
    const rand = u => { u.moveTo(...sp); u.quadraticCurveTo(-70, -290, -e, TRAUF - 14); u.ellipse(0, TRAUF - 14, e, ry, 0, Math.PI, 0, true); u.quadraticCurveTo(70, -290, ...sp); u.closePath(); };
    shape(c, rand, "#fff4dc", INK, L + 2);
    inside(c, rand, () => {
      const f = ((dreh % (TAU / n)) + TAU / n) % (TAU / n);
      c.beginPath(); for (let i = -1; i < n / 2 + 1; i++) { const w = i * TAU / n + f; if (i % 2 !== Math.floor(dreh / (TAU / n)) % 2) continue; const p = v => { const q = clamp(v, 0, Math.PI); return [-Math.cos(q) * e, TRAUF - 14 + Math.sin(q) * ry]; }, [x0, y0] = p(w), [x1, y1] = p(w + TAU / n); c.moveTo(...sp); c.quadraticCurveTo(x0 * 0.32, -290, x0, y0 + 2); c.lineTo(x1, y1 + 2); c.quadraticCurveTo(x1 * 0.32, -290, ...sp); } c.fillStyle = s.col; c.fill();
      c.beginPath(); c.moveTo(0, -342); c.quadraticCurveTo(80, -285, 130, TRAUF + 20); c.lineTo(300, TRAUF + 20); c.lineTo(300, -342); c.fillStyle = "rgba(40,10,80,.22)"; c.fill();
    });
    shape(c, rand, null, INK, L + 2);
    // Volant mit Lampen
    blit(c, layer("to-volant", -275, -275, 275, -185, q => {
      const m = 11; for (let i = 0; i < m; i++) { const w0 = i / m * Math.PI, w1 = (i + 1) / m * Math.PI, x0 = -Math.cos(w0) * e, x1 = -Math.cos(w1) * e, y0 = TRAUF - 14 + Math.sin(w0) * ry, y1 = TRAUF - 14 + Math.sin(w1) * ry; shape(q, u => { u.moveTo(x0, y0); u.lineTo(x0, y0 + 14); u.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 48, x1, y1 + 14); u.lineTo(x1, y1); u.closePath(); }, i % 2 ? "#ffd22e" : "#ff3f8e", INK, L); }
      for (let i = 0; i <= m; i++) { const w = i / m * Math.PI; shape(q, ell(-Math.cos(w) * e, TRAUF - 12 + Math.sin(w) * ry, 9), "#fffbd0", INK, 4); }
    }));
    shape(c, ell(0, -344, 13), "#ffd22e", INK, L); c.restore();
  },
  ton({ osc, noise }) {
    noise(0.7, 0.5, "bandpass", 260, 1.2, 0, 1700); osc("sine", 90, 40, 0.3, 0.6, BAU + 0.1); noise(0.12, 0.4, "highpass", 3000, 1, BAU + 0.1);
    // Drehorgel im Walzertakt
    [[784, 0], [1047, 0.12], [1319, 0.24], [1568, 0.36], [1319, 0.48], [1047, 0.6]].forEach(([f, z]) => { osc("square", f, f, 0.11, 0.07, 0.8 + z); osc("triangle", f / 2, f / 2, 0.11, 0.16, 0.8 + z); });
  },
};
export default SZENE;
