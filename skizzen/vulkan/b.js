// Vulkan B „Lavariese“: zwei Lavahände greifen über den Kraterrand, dann stemmt sich der Torschütze als Riese aus Lava
// heraus, Muskelpose, Flammenkranz, den Ball auf dem Zeigefinger.
import { ENDE, INK, L, TAU, at, aus, back, blit, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, shape, smooth, staub, strich, zungen } from "../kit.js";
import { brocken, lava, qualm, soden } from "./hilfe.js";
const RAUS = 0.62, H = -128;
const kegel = q => { q.moveTo(-262, 8); q.lineTo(-214, -26); q.lineTo(-186, -34); q.lineTo(-146, -88); q.lineTo(-124, -92); q.lineTo(-104, H - 6); q.lineTo(-78, H + 8); q.lineTo(-44, H + 12); q.lineTo(-10, H + 20); q.lineTo(34, H + 12); q.lineTo(70, H + 12); q.lineTo(104, H - 4); q.lineTo(120, -86); q.lineTo(150, -78); q.lineTo(182, -34); q.lineTo(222, -24); q.lineTo(262, 8); q.closePath(); };
/** Arm: Schulter, Ellbogen, Faust; drei Lavatöne mit Bizeps */
function arm(c, F, sx, sy, ex, ey, hx, hy, f, bi) {
  const zug = (kw, o) => { c.beginPath(); c.moveTo(sx, sy + o); c.quadraticCurveTo(mix(sx, ex, 0.75), ey + 12 + o, ex, ey + o); c.lineTo(hx, hy); return kw; };
  const mus = (r, col, o = 0) => { const x = mix(sx, ex, 0.52), y = mix(sy, ey, 0.55) - 16 * bi; c.fillStyle = col; c.beginPath(); c.ellipse(x, y + o, r * 1.15, r, f * -0.25, 0, TAU); c.fill(); };
  zug(1, 0); strich(c, 68, INK); mus(43 * bi, INK); zug(1, 0); strich(c, 56, F[0]); mus(37 * bi, F[0]);
  zug(1, -5); strich(c, 32, F[1]); mus(24 * bi, F[1], -4); c.beginPath(); c.moveTo(ex + f * 2, ey - 22); c.lineTo(hx, hy + 14); strich(c, 10, F[2]);
  // Krustenplatten
  for (const [q, w, g] of [[0.22, 0.4, 15], [0.62, -0.5, 13]]) { const x = mix(ex, hx, q) + f * 17, y = mix(ey, hy, q); at(c, x, y, w * f, 1, () => shape(c, poly([[-g * 0.7, -g], [g * 0.6, -g * 0.8], [g * 0.8, g * 0.5], [0, g], [-g * 0.8, g * 0.4]]), "#4d3a5e", INK, 4)); }
}
const faust = (k, F, zeig) => { // Faust, optional mit gestrecktem Zeigefinger
  if (zeig) { shape(k, q => { q.moveTo(-14, -20); q.lineTo(-12, -62); q.quadraticCurveTo(0, -78, 12, -62); q.lineTo(14, -20); q.closePath(); }, F[1], INK, 6); }
  shape(k, q => { q.moveTo(-36, 22); q.quadraticCurveTo(-46, -8, -34, -28); q.quadraticCurveTo(0, -44, 34, -28); q.quadraticCurveTo(46, -8, 36, 22); q.quadraticCurveTo(0, 38, -36, 22); }, F[0], INK, 6);
  k.fillStyle = F[1]; k.beginPath(); k.ellipse(-2, -20, 29, 10, 0, 0, TAU); k.fill(); k.beginPath(); for (const x of [-16, 1, 18]) { k.moveTo(x, -30); k.lineTo(x, -8); } strich(k, 5, INK); shape(k, q => { q.moveTo(-26, 0); q.quadraticCurveTo(0, -14, 26, 2); q.quadraticCurveTo(22, 18, -20, 14); q.closePath(); }, F[1], INK, 4);
};
export default {
  dur: ENDE, still: 1.08, hoch: 382, ball: true, react: { opp: ["russ", 0.8] },
  start(s, a) { s.X = frei(s, [215, 270, 330, 410, 510], 225); a.shake(16); staub(s, a, s.X, 240, 18); },
  back(c, s, a) {
    const t = s.t, F = lava(s), auf = back(t / 0.28) * (aus(s, 0.16)); if (auf < 0.03) return;
    einmal(s, "raus", RAUS, () => a.shake(26)); einmal(s, "griff", 0.36, () => a.shake(12));
    const k = back((t - RAUS) / 0.26), sinkt = smooth((t - 1.34) / 0.2), hoch = k * (1 - sinkt), griff = back((t - 0.3) / 0.14) * (1 - smooth((t - RAUS) / 0.08)), puls = a.calm ? 0 : Math.sin((t - 0.85) * 13) * Math.max(0, hoch - 0.2), beb = a.calm || t > RAUS ? 0 : Math.sin(t * 60) * 3 * smooth((t - 0.3) / 0.2);
    feld(c, s, () => {
      c.translate(s.X + beb, 0); c.scale(auf, auf);
      if (t > RAUS) { const q = eo((t - RAUS) / 0.45); for (const [x, y, r] of [[-216, -190, 66], [214, -160, 66], [-120, -250, 58], [112, -250, 60]]) qualm(c, x * q, mix(H, y, q), r * q); }
      blit(c, layer("vkb-krater" + s.i, -120, H - 40, 120, H + 40, q => { shape(q, ell(0, H - 2, 104, 26), "#33203f", INK, L + 1); shape(q, ell(0, H + 4, 88, 18), F[1], null); shape(q, ell(0, H + 7, 58, 10), F[2], null); }));
      // Vorbote: Flammen schlagen aus dem Krater
      const vor = back((t - 0.06) / 0.2) * (1 - smooth((t - 0.34) / 0.1)); if (vor > 0.05) zungen(c, [[-58, 96, 30], [58, 104, 30], [0, 168, 44]].map(([x, h, w], p) => ({ x, h: h * vor, w, y: H + 6, p: p * 2 })), t, F);
      if (!a.calm && t < 1.4) brocken(c, s, a, 0, H, RAUS, 10, F);
      if (hoch > 0.02) inside(c, q => { q.rect(-600, -700, 1200, 700 + H + 8); }, () => {
        c.translate(0, (1 - hoch) * 250); c.scale(mix(0.42, 1, clamp(hoch, 0, 1) ** 5), 1);
        const wink = 6 * puls;
        // Flammenkranz
        zungen(c, [[-98, 104, 26, -176], [98, 108, 26, -176], [-62, 148, 34, -196], [62, 150, 34, -196], [0, 142, 42, -216]].map(([x, h, w, y], p) => ({ x, h: h * clamp(hoch, 0, 1.1), w, y, p: p * 2 })), a.calm ? 0 : t, F);
        // Rumpf, Arme, Kopf
        arm(c, F, -58, -146, -196, -150, -188, -246 - wink, -1, 1 + puls * 0.12);
        arm(c, F, 58, -146, 196, -148, 192, -232 - wink, 1, 1 + puls * 0.12);
        blit(c, layer("vkb-brust" + s.i, -110, -190, 110, 20, q => {
          const r = u => { u.moveTo(-88, 10); u.bezierCurveTo(-112, -90, -92, -172, -30, -176); u.lineTo(30, -176); u.bezierCurveTo(92, -172, 112, -90, 88, 10); u.closePath(); };
          shape(q, r, F[0], INK, L + 1); inside(q, r, () => { for (const f of [-1, 1]) { shape(q, ell(f * 40, -146, 38, 24, f * 0.15), F[1], null); shape(q, ell(f * 34, -154, 20, 8, f * 0.15), F[2], null); } });
        }));
        at(c, -188, -262 - wink, -0.12, 1, () => blit(c, layer("vkb-f0" + s.i, -52, -84, 52, 44, q => faust(q, F, false))));
        at(c, 192, -240 - wink, 0, 1, () => blit(c, layer("vkb-f1" + s.i, -52, -84, 52, 44, q => faust(q, F, true))));
        drawBall(c, s.skin, 192, -336 - wink, 34, t * 9);
        drawHead(c, s.ch, 0, -238, 70, { dir: 1, mood: "happy", look: 0, t });
      });
      // Kegel mit Lavarissen
      blit(c, layer("vkb-kegel" + s.i, -275, H - 20, 275, 20, q => {
        shape(q, kegel, "#5b4470", null);
        inside(q, kegel, () => {
          q.fillStyle = "#7a5f92"; for (const p of [[[-104, H - 6], [-60, H + 10], [-92, -60], [-170, 8], [-262, 8], [-146, -88]], [[10, H + 16], [50, H + 12], [44, -70], [8, -40]]]) { q.beginPath(); poly(p)(q); q.fill(); }
          q.fillStyle = "#3f2d52"; for (const p of [[[104, H - 4], [70, H + 12], [96, -56], [70, 8], [262, 8], [150, -78]], [[-30, -50], [0, -20], [-20, 8], [-70, 8]]]) { q.beginPath(); poly(p)(q); q.fill(); }
        });
        shape(q, kegel, null, INK, L + 2);
        const riss = u => { u.moveTo(-20, H + 12); u.lineTo(-34, -78); u.lineTo(-8, -56); u.lineTo(-30, 0); u.moveTo(-34, -78); u.lineTo(-80, -44); u.lineTo(-108, 0); u.moveTo(62, H + 10); u.lineTo(74, -74); u.lineTo(50, -40); u.lineTo(84, 0); u.moveTo(74, -74); u.lineTo(124, -40); u.lineTo(152, 0); };
        q.beginPath(); riss(q); strich(q, 22, INK); strich(q, 13, F[0]); strich(q, 6, F[1]);
      }));
      soden(c, 250);
      // Hände am Kraterrand; dazwischen lugt der Ball hervor
      if (griff > 0.03) {
        if (t < RAUS) inside(c, q => q.rect(-200, -500, 400, 500 + H + 16), () => drawBall(c, s.skin, 0, H + 30 - 46 * griff, 40, 0.2));
        for (const f of [-1, 1]) at(c, f * 74, H + 4, f * 0.14, Math.min(1.1, griff), () => blit(c, layer("vkb-hand" + s.i, -44, -40, 44, 50, q => { shape(q, ell(0, -10, 36, 24), F[1], INK, 6); for (const x of [-24, -8, 8, 24]) shape(q, u => { u.moveTo(x - 9, -14); u.lineTo(x - 9, 26); u.quadraticCurveTo(x, 40, x + 9, 26); u.lineTo(x + 9, -14); }, F[1], INK, 4); q.fillStyle = F[2]; q.fillRect(-28, -22, 56, 10); })));
      }
    });
  },
  ton({ osc, noise }) {
    noise(0.5, 0.5, "lowpass", 220, 1, 0, 480); osc("sine", 90, 40, 0.2, 0.6, 0.36); noise(0.3, 0.3, "lowpass", 500, 1, 0.36, 200);
    osc("sine", 110, 32, 0.5, 0.8, 0.62); noise(0.8, 0.5, "lowpass", 900, 0.8, 0.62, 2200);
    [147, 220, 294, 440].forEach((f, i) => osc("sawtooth", f, f, 0.55, 0.07, 0.84 + i * 0.015)); osc("triangle", 880, 1175, 0.25, 0.12, 0.92);
  },
};
