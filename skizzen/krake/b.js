// Kaugummi-Krake: schnappt sich den Ball, kaut ihn durch und bläst eine riesige Kaugummiblase mit dem Ball darin. PLOPP:
// Der Kaugummi klebt ihm im Gesicht, und der Gegner trägt auch eine Portion.
import { ENDE, INK, TAU, aus, back, clamp, drawBall, einmal, ell, eo, feld, frei, inside, mix, rand, shape, smooth, staub, star, strich, welt } from "../kit.js";
import { KORALLE as F, arm, ausBoden, glotz, lachen, loch, rumpf, wangen } from "./arm.js";

const HAPS = 0.4, PLOPP = 1.02, GUM = "#ff8fe0", GUMD = "#e35cc0", GUMH = "#ffd6f5";
const klecks = (c, x, y, b, h, tropf, k = 1) => shape(c, u => { u.moveTo(x - b, y); u.bezierCurveTo(x - b * 1.05, y - h * 1.2, x + b * 1.05, y - h * 1.2, x + b, y); for (let i = 0; i < tropf.length; i++) { const n = tropf.length, x0 = x + b - i / n * 2 * b, w = 2 * b / n, l = tropf[i] * k; u.bezierCurveTo(x0, y + l, x0 - w * 0.7, y + l, x0 - w * 0.68, y + 4); u.quadraticCurveTo(x0 - w * 0.85, y - 5, x0 - w, y); } u.closePath(); }, GUM, INK, 5);

export default {
  dur: ENDE, still: 0.95, hoch: 345, ball: true, react: { opp: ["krakeGummi", PLOPP + 0.04] },
  reaktionen: {
    krakeGummi: (p, r, k, e) => ({ mood: "sad", front: c => { const q = Math.min(1, k * 9); c.save(); c.globalAlpha = e; c.lineJoin = "round"; c.translate(p.x, p.y - r * 0.62); c.scale(1.25 - 0.25 * q, q); klecks(c, 0, 0, r * 0.98, r * 0.72, [26, 48, 18, 36], 0.6 + Math.min(1, k * 2)); c.beginPath(); c.arc(-r * 0.3, -r * 0.2, r * 0.3, 3.5, 4.6); strich(c, 6, GUMH); c.restore(); } }),
  },
  start(s, a) { s.X = frei(s, [215, 260, 330], 150); a.shake(16); },
  back(c, s, a) {
    const t = s.t, X = s.X, auf = back((t - 0.02) / 0.28), weg = aus(s, 0.24), k = eo(t / 0.14) * aus(s, 0.12), kau = t > HAPS && t < 0.6 ? Math.sin((t - HAPS) * 42) : 0, nach = t - PLOPP;
    const blas = smooth((t - 0.56) / 0.1) * (nach > 0 ? 0 : 1), zu = clamp(nach / 0.09, 0, 1);
    einmal(s, "auf", 0.04, () => { staub(s, a, X, 170, 16); for (let i = 0; i < a.n(16); i++) a.P({ type: "rock", ...welt(s, X + rand(-150, 150), -4), vx: rand(-420, 420), vy: rand(-760, -300), life: rand(0.5, 0.9), size: rand(8, 15), col: i % 2 ? "#8a5a3c" : "#3fc763", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) }); });
    feld(c, s, () => {
      c.translate(X, 0); loch(c, 0, 196, k);
      ausBoden(c, () => {
        c.translate(0, (1 - auf * weg) * 380); const w = a.calm ? 0 : t, S = (f, o) => Math.sin(w * f + o);
        // Arme: links hinten hoch, rechts hinten hoch; beim Plopp fahren sie erschrocken auseinander
        const h = zu * 30;
        arm(c, [[-120, 60], [-168, -40], [-200 - h, -130], [-172 + S(9, 0) * 16 - h, -222 - h], [-218 + S(9, 0) * 20 - h, -262 - h * 0.6]], 62, 18, F, { seite: -1 });
        arm(c, [[-70, 60], [-150, -6], [-226, -50], [-262, -10 + S(8, 1) * 14], [-228, 4]], 54, 20, F, { seite: -1 });
        c.save(); c.scale(1 + kau * 0.05 - blas * 0.03, 1 - kau * 0.05 + zu * 0.02); rumpf(c, 290, 296, F);
        const g = nach > 0 ? 1 : 0, by = t < HAPS ? -0.5 : g ? 0.5 : 0.1, lid = kau ? 0.35 : blas ? 0.42 : 0;
        glotz(c, -28, -170, 40, t < HAPS ? 1 : g ? 0.6 : 0.95, by, F, lid); glotz(c, 70, -174, 44, t < HAPS ? 1 : g ? -0.5 : 0.95, by, F, lid);
        wangen(c, 30, -106, 82);
        if (t < HAPS) lachen(c, 44, -112, 38 * smooth((t - 0.12) / 0.12) + 12);
        else if (!blas && !g) shape(c, u => { u.ellipse(48, -84, 52 + kau * 7, 26 - kau * 7, 0, 0, TAU); }, F.hell, INK, 5), c.beginPath(), c.moveTo(12, -84), c.quadraticCurveTo(48, -84 + kau * 14, 86, -84), strich(c, 6, INK);
        else if (blas) { shape(c, u => { u.moveTo(40, -136); u.quadraticCurveTo(96, -132, 108, -112); u.lineTo(134, -122); u.lineTo(134, -70); u.lineTo(108, -80); u.quadraticCurveTo(90, -58, 36, -58); u.quadraticCurveTo(12, -96, 40, -136); u.closePath(); }, F.hell, INK, 5); shape(c, ell(134, -96, 11, 27), F.dunkel, INK, 5); }
        else {
          // Kaugummi im Gesicht, verdutzter Mund, Ball klebt auf der Stirn
          const kl = back(nach / 0.16); shape(c, ell(48, -78, 20, 24), "#6b1235", INK, 5);
          klecks(c, 40, -214, 118 * kl, 72, [60, 104, 30, 122, 52], 0.7 + Math.min(0.6, nach * 1.6)); c.beginPath(); c.arc(-4, -222, 40, 3.5, 4.5); strich(c, 9, GUMH);
          glotz(c, -28, -170, 40, 0.7, -0.9, F); drawBall(c, s.skin, 40, -290, 40 * kl, 0.4);
        }
        c.restore();
      });
      loch(c, 0, 196, k, true);
    });
  },
  front(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s, 0.24), nach = t - PLOPP, bl = clamp((t - 0.58) / (0.92 - 0.58), 0, 1), S = (f, o) => (a.calm ? 0 : Math.sin(t * f + o));
    einmal(s, "plopp", PLOPP, () => { a.shake(20); for (let i = 0; i < a.n(26); i++) { const w = rand(0, TAU), v = rand(200, 760); a.P({ type: "dot", ...welt(s, X + 280 + Math.cos(w) * 90, -170 + Math.sin(w) * 90), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 120, g: 900, life: rand(0.35, 0.6), size: rand(8, 19), col: i % 3 ? GUM : GUMH }); } });
    feld(c, s, () => {
      c.translate(X, 0);
      ausBoden(c, () => {
        // Wurfarm: holt den Ball aus dem Tor und schnippt ihn ins Maul
        const auf = back((t - 0.02) / 0.28) * weg, wurf = smooth((t - 0.2) / 0.14), z = nach > 0 ? 24 : 0;
        c.save(); c.translate(0, (1 - auf) * 330 + 260 * smooth((t - 0.36) / 0.16)); arm(c, [[134, 60], [190, -16], [mix(258, 236, wurf) + z, mix(-60, -90, wurf)], [mix(262, 206, wurf) + z + S(10, 0) * 8, mix(-130, -150, wurf)], [mix(214, 150, wurf) + z, mix(-168, -168, wurf)]], 58, 22, F, { seite: -1 }); c.restore();
        if (t < HAPS) { const k = clamp((t - 0.18) / (HAPS - 0.18), 0, 1); c.save(); c.translate(0, k ? 0 : (1 - auf) * 330); drawBall(c, s.skin, mix(206, 46, k), mix(-196, -92, k) - Math.sin(k * Math.PI) * 54, mix(36, 30, k), t * 9); c.restore(); }
      });
      if (t > 0.58 && nach < 0) {
        const pump = a.calm ? 0 : Math.sin(bl * Math.PI * 5) * 5 * (1 - bl), r = 18 + 128 * eo(bl) + pump + (t > 0.92 ? S(38, 0) * 1.6 : 0), x = 132 + r * 0.97, y = mix(-98, -172, eo(bl)), m = ell(x, y, r * 1.03, r);
        c.save(); c.globalAlpha *= 0.8; c.beginPath(); m(c); c.fillStyle = GUM; c.fill(); c.restore();
        drawBall(c, s.skin, x + S(6, 0) * 8, y + r * 0.12 + S(8, 1) * 6, Math.min(46, r * 0.55), t * 4);
        inside(c, m, () => { c.save(); c.globalAlpha *= 0.55; c.beginPath(); c.ellipse(x - r * 0.12, y - r * 0.14, r * 1.02, r * 0.98, 0, 0, TAU); c.rect(x + r * 1.2, y - r * 1.2, -r * 2.4, r * 2.4); c.fillStyle = GUMD; c.fill("evenodd"); c.restore(); });
        shape(c, m, null, INK, 6); shape(c, ell(136, mix(-96, -108, bl), 11, 17), GUMD, INK, 4);
        c.beginPath(); c.arc(x, y, r * 0.78, 3.45, 4.35); strich(c, r * 0.11, "#fff"); c.beginPath(); c.arc(x, y, r * 0.78, 4.6, 4.72); strich(c, r * 0.11, "#fff");
      }
      // Plopp: ein Kranz aus Kaugummifetzen
      if (nach > 0 && nach < 0.24 && !a.calm) { const k = eo(nach / 0.24), z = 1 - smooth((nach - 0.1) / 0.14); c.translate(278, -172); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU + 0.2, r = 100 + 80 * k; c.save(); c.translate(Math.cos(w) * r, Math.sin(w) * r * 0.85); c.rotate(w); c.scale(z * 1.7, z * 1.7); shape(c, u => { u.moveTo(-34, -6); u.quadraticCurveTo(6, -26, 26, -6); u.quadraticCurveTo(34, 8, 18, 14); u.quadraticCurveTo(0, 14, -34, 6); u.closePath(); }, i % 3 ? GUM : GUMH, INK, 5); c.restore(); } }
    });
  },
  ton({ osc, noise }) {
    noise(0.35, 0.32, "lowpass", 280, 1, 0.02, 110); osc("sine", 420, 150, 0.12, 0.22, HAPS); for (let k = 0; k < 3; k++) noise(0.05, 0.22, "bandpass", 700 - k * 90, 4, HAPS + 0.05 + k * 0.07, 400);
    osc("triangle", 170, 760, 0.42, 0.13, 0.58); osc("sine", 340, 1500, 0.42, 0.05, 0.58);
    osc("sine", 1100, 120, 0.11, 0.4, PLOPP); noise(0.08, 0.4, "bandpass", 1500, 1, PLOPP, 500); osc("sine", 260, 130, 0.22, 0.14, PLOPP + 0.14);
  },
};
