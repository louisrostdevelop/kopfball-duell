// Vulkan A „Luft anhalten“: ein knubbeliger Vulkan mit Gesicht, der Ball steckt als Korken im Krater. Er wird rot, die
// Backen blähen sich, PLOPP! Der Ball fliegt im Bogen dem verrußten Gegner auf den Kopf, der Vulkan strahlt erleichtert.
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, aus, auge, back, clamp, drawBall, einmal, ell, eo, feld, frei, inside, mix, rohr, shade, shape, smooth, staub, strich } from "../kit.js";
import { brocken, feldx, fontaene, lava, qualm, soden } from "./hilfe.js";
const POP = 0.74, LAND = 1.06;
const STRAHLEN = [{ x: -205, h: 128, e: 40, w: 25 }, { x: 205, h: 128, e: 34, w: 25 }, { x: -118, h: 150, e: 112, w: 27 }, { x: 122, h: 152, e: 116, w: 27 }, { x: 0, h: 150, e: 146, w: 46 }];
export default {
  dur: ENDE, still: 1.14, hoch: 368, ball: true, react: { opp: ["russ", 0.86] },
  start(s, a) { s.X = frei(s, [190, 240, 300, 380, 480], 190); a.shake(14); staub(s, a, s.X, 190, 16); },
  back(c, s, a) {
    const t = s.t, F = lava(s), auf = back(t / 0.3) * aus(s, 0.2); if (auf < 0.03) return;
    einmal(s, "plopp", POP, () => { a.shake(26); });
    const druck = smooth((t - 0.28) / 0.4) * (t < POP ? 1 : 1 - eo((t - POP) / 0.1)), los = t >= POP, k = t - POP;
    const zit = a.calm ? 0 : Math.sin(t * 62) * 4 * druck, froh = los ? 1 + 0.05 * Math.sin(k * 16) * Math.exp(-k * 3) : 1;
    feld(c, s, () => {
      c.translate(s.X + zit, 0); c.scale(auf * (2 - froh) * (1 + druck * 0.03), auf * froh * (1 - druck * 0.05));
      const H = -212;
      // Qualm und Fontäne aus dem Krater
      if (los) {
        const q = eo(k / 0.4); for (const [x, y, r] of [[-150, -262, 62], [150, -258, 64], [-66, -292, 70], [70, -290, 72]]) qualm(c, x * q, mix(H, y, q), r * q);
        c.save(); c.translate(0, H + 14); fontaene(c, STRAHLEN, back(k / 0.2) * (1 - 0.8 * smooth((t - 1.38) / 0.2)), a.calm ? 0 : t, F); c.restore();
      } else if (druck > 0.15) for (const f of [-1, 1]) { const z = a.calm ? 0.5 : (t * 3.2 + (f > 0 ? 0.4 : 0)) % 1; qualm(c, f * (72 + z * 62), H + 6 - z * 26, 12 + 26 * Math.sin(z * Math.PI) * druck, false); }
      if (!a.calm && t < 1.4) brocken(c, s, a, 0, H, POP, 10, F);
      // Leib mit Backen
      const b = druck, leib = q => { const p = 124 + b * 104; q.moveTo(-196, 6); q.bezierCurveTo(-172, -10, -p - 18 - b * 26, -42 + b * 24, -p, -82); q.bezierCurveTo(-p + 18 + b * 18, -122 - b * 40, -78 - b * 14, -158 - b * 14, -64, H); q.quadraticCurveTo(0, H + 24, 64, H); q.bezierCurveTo(78 + b * 14, -158 - b * 14, p - 18 - b * 18, -122 - b * 40, p, -82); q.bezierCurveTo(p + 18 + b * 26, -42 + b * 24, 172, -10, 196, 6); q.closePath(); };
      shape(c, ell(0, H, 64, 19), F[1], INK, L);
      if (!los) drawBall(c, s.skin, 0, H - 14 - druck * 9, 45, 0.25);
      shape(c, leib, "#6d4f86", null);
      inside(c, leib, () => {
        c.fillStyle = "#523a6b"; c.beginPath(); c.moveTo(70, -230); c.bezierCurveTo(60, -120, 120, -40, 60, 10); c.lineTo(300, 10); c.lineTo(300, -230); c.fill(); c.fillRect(-300, -26, 600, 40);
        c.fillStyle = "#8d6da8"; c.beginPath(); c.moveTo(-60, -230); c.bezierCurveTo(-84, -120, -120, -50, -160 - b * 50, -24); c.lineTo(-300, -24); c.lineTo(-300, -230); c.fill();
        if (b > 0.02) { c.globalAlpha *= 0.72 * b; c.fillStyle = "#ff3b45"; c.fillRect(-300, H, 600, 230); c.globalAlpha = s.deck; }
      });
      shape(c, leib, null, INK, L + 2);
      // Zuckerguss aus Lava, läuft nach dem Knall weiter herunter
      const g = 1 + (los ? eo(k / 0.4) * 0.75 : 0), guss = q => { q.moveTo(-67, H - 3); q.quadraticCurveTo(0, H + 22, 67, H - 3); let x = 72; const l = [[20, 34], [15, 14], [19, 26], [15, 10], [21, 42], [17, 18], [22, 34]], ges = l.reduce((n, v) => n + v[0], 0), br = 150 / ges; for (const [w, h] of l) { const x2 = x - w * br, y = H + 14 + h * g; q.lineTo(x, y); q.bezierCurveTo(x, y + 15, x2, y + 15, x2, y); q.lineTo(x2, H + 16 + h * 0.2); x = x2; } q.closePath(); };
      shape(c, guss, F[0], INK, L); c.beginPath(); c.moveTo(-56, H + 11); c.quadraticCurveTo(0, H + 29, 56, H + 11); strich(c, 9, F[1]);
      // Gesicht
      const y = -112;
      for (const f of [-1, 1]) {
        shape(c, ell(f * (78 + b * 62), y + 40, 20 + b * 32, 15 + b * 27), b > 0.1 ? "#ff7a72" : "rgba(255,130,150,.6)", null);
        if (los) { c.beginPath(); c.arc(f * 40, y + 10, 21, Math.PI * 1.08, Math.PI * 1.92); strich(c, 12, INK); }
        else if (b > 0.35) { c.beginPath(); c.moveTo(f * 60, y - 17); c.lineTo(f * 24, y); c.lineTo(f * 60, y + 17); strich(c, 12, INK); }
        else auge(c, f * 38, y, 23, 0.2);
        if (!los) { c.beginPath(); c.moveTo(f * 68, y - 36 - b * 8); c.lineTo(f * 20, y - 26 + b * 8); strich(c, 11, INK); }
      }
      if (los) {
        const m = back(k / 0.16), maul = q => { q.moveTo(-50 * m, y + 34); q.quadraticCurveTo(0, y + 46, 50 * m, y + 34); q.quadraticCurveTo(46 * m, y + 34 + 62 * m, 0, y + 34 + 62 * m); q.quadraticCurveTo(-46 * m, y + 34 + 62 * m, -50 * m, y + 34); };
        shape(c, maul, "#2a1233", null); inside(c, maul, () => { c.fillStyle = F[0]; c.beginPath(); c.ellipse(0, y + 100, 34, 25, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(-28, y + 28, 24, 24); c.fillRect(2, y + 28, 24, 24); }); shape(c, maul, null, INK, L + 1);
      } else { c.beginPath(); const w = 20 - b * 4; c.moveTo(-w, y + 48); c.quadraticCurveTo(-w / 2, y + 48 - 9 * b, 0, y + 48); c.quadraticCurveTo(w / 2, y + 48 + 9 * b, w, y + 48); strich(c, 11, INK); }
      soden(c, 185);
    });
  },
  front(c, s, a) {
    const t = s.t; if (t < POP) return;
    feld(c, s, () => {
      // Ball: im Bogen mit Lavaschweif auf den Kopf des Gegners, hüpft einmal und bleibt liegen
      const zx = feldx(s, s.pos[1 - s.i], GOAL_W, W), zy = -112 / s.gr - 30, bahn = q => [mix(s.X, zx, q), mix(-225, zy, q) - 4 * q * (1 - q) * Math.max(60, 150 + (zy + 225) * 0.3)], q = clamp((t - POP) / (LAND - POP), 0, 1), weg = aus(s, 0.18);
      if (q < 1) {
        const n = 18, pt = []; for (let i = 0; i <= n; i++) pt.push(bahn(Math.max(0, q - 0.34 * i / n)));
        for (const [z, col] of [[1.18, INK], [1, lava(s)[0]], [0.62, lava(s)[1]]]) { c.fillStyle = col; c.beginPath(); pt.forEach(([x, y], i) => { const r = 42 * z * (1 - i / (n + 1)); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }); c.fill(); }
      }
      const h = t - LAND, hop = h > 0 && h < 0.16 ? Math.sin(h / 0.16 * Math.PI) * 26 : 0, [x, y] = bahn(q); einmal(s, "tock", LAND, () => a.shake(9));
      drawBall(c, s.skin, x, y - hop, 36 * weg, q < 1 ? t * 14 : 0.4);
      if (h > 0 && h < 0.4) { c.beginPath(); for (const w of [-2.7, -2.2, -0.95, -0.45]) { const r0 = 50, r1 = 74; c.moveTo(x + Math.cos(w) * r0, y + Math.sin(w) * r0); c.lineTo(x + Math.cos(w) * r1, y + Math.sin(w) * r1); } strich(c, 14, INK); strich(c, 7, COL.gold); }
    });
  },
  ton({ osc, noise }) {
    noise(0.35, 0.45, "lowpass", 260, 1, 0, 700); osc("sawtooth", 110, 330, 0.44, 0.13, 0.28); osc("sine", 180, 720, 0.44, 0.14, 0.28);   // Druck steigt
    osc("sine", 260, 1300, 0.07, 0.5, 0.74); osc("sine", 95, 34, 0.45, 0.8, 0.75); noise(0.6, 0.45, "lowpass", 1500, 0.8, 0.75, 250);       // Plopp und Ausbruch
    osc("sine", 1250, 480, 0.28, 0.12, 0.8); osc("triangle", 420, 170, 0.12, 0.45, 1.06); osc("triangle", 360, 160, 0.08, 0.25, 1.22);         // Ball fällt, tock
  },
};
