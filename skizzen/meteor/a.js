// Meteor A „Schlüpft“: Ein riesiger Brocken kracht in den Rasen, Licht bricht aus den Rissen, die Schale platzt wie ein Ei –
// im Krater steht ein Riesenpokal mit dem Torschützen darin. Ein Stück Schale landet als Mütze auf dem Gegner.
import { ENDE, INK, TAU, at, aus, back, blit, drawBall, drawHead, einmal, ell, eo, feld, frei, glut, inside, layer, mix, poly, shape, smooth, star, staub, strich } from "../kit.js";
import { DUNKEL, FELS, HELL, arm, brocken, funkel, kraterHinten, kraterVorn, pokal, risse, schweif, splitter } from "./teile.js";

const AUF = 0.22, PLATZ = 0.66, R = 150;
export default {
  dur: ENDE, still: 1.1, hoch: 352, ball: true, react: { opp: ["schale", 0.88] },
  reaktionen: {
    // halbe Steinschale rutscht über die Stirn
    schale: (p, r, k, e) => ({
      mood: "sad",
      front: c => {
        const q = Math.min(1, k * 6); c.save(); c.globalAlpha = Math.min(1, e * 2); c.translate(p.x, p.y - r * 0.34 - (1 - q * q) * 230); c.rotate((1 - q) * 3 + p.dir * 0.13 + Math.sin(k * 22) * 0.16 * Math.max(0, 1 - k * 2.5)); c.scale(r / 50, r / 50); c.lineJoin = "round";
        const m = u => { u.moveTo(-60, 2); u.lineTo(-52, -34); u.lineTo(-22, -62); u.lineTo(20, -64); u.lineTo(52, -38); u.lineTo(60, 0); for (const [x, y] of [[44, 12], [30, -6], [14, 12], [-2, -5], [-18, 12], [-34, -6], [-46, 11]]) u.lineTo(x, y); u.closePath(); };
        shape(c, m, FELS, null); inside(c, m, () => { shape(c, poly([[-64, 0], [-52, -40], [-20, -70], [14, -64], [-14, -44], [-36, -18]]), HELL, null); shape(c, poly([[64, 14], [64, -30], [40, -36], [30, -10], [10, 14]]), DUNKEL, null); }); shape(c, m, null, INK, 5); shape(c, ell(14, -36, 9, 7), "#2b1b38", null);
        c.restore();
      },
    }),
  },
  start(s) { s.X = frei(s, [215, 600, 700, 340, 860], 120); s.f = glut(s); },
  back(c, s, a) {
    const t = s.t, k = t - PLATZ, h = back((t - AUF) / 0.16) * smooth((1.6 - t) / 0.1);
    einmal(s, "rums", AUF, () => { a.shake(30); staub(s, a, s.X, 230, 20, "rgba(214,176,130,.75)"); });
    einmal(s, "bumm", PLATZ, () => { a.shake(26); });
    feld(c, s, () => {
      c.translate(s.X, 0);
      if (t >= AUF && h > 0.02) kraterHinten(c, 172, h, s.f);
      // Lichtbalken aus den Rissen, beim Platzen ein Stern
      if (t > 0.36) {
        const l = k < 0 ? smooth((t - 0.36) / 0.3) : 1, al = k < 0 ? 1 : 1 - smooth((k - 0.5) / 0.3);
        if (al > 0) { c.save(); c.globalAlpha *= al * 0.8; c.beginPath(); for (const [w, b] of [[-2.0, 0.1], [-0.86, 0.12], [0.02, 0.08], [3.12, 0.1], [-1.42, 0.07], [-2.62, 0.08], [-0.4, 0.07]]) { const u = l * (k < 0 ? 250 : 330), v = b * (k < 0 ? 1 : 1.5); c.moveTo(0, -140); c.lineTo(Math.cos(w - v) * u, -140 + Math.sin(w - v) * u * 0.66); c.lineTo(Math.cos(w + v) * u, -140 + Math.sin(w + v) * u * 0.66); } c.fillStyle = s.f[2]; c.fill(); c.restore(); }
      }
      if (k >= 0) {
        const weg = smooth((t - 1.38) / 0.18), g = 0.72 + 0.28 * back(k / 0.2), hoch = back((k - 0.1) / 0.2);
        if (k < 0.3) { const u = eo(k / 0.2), al = 1 - smooth((k - 0.16) / 0.14); c.save(); c.globalAlpha *= al; shape(c, star(0, -140, 130 * u + 60, 250 * u + 60, 11, 0.2, 0.75), s.f[1], INK, 6); shape(c, star(0, -140, 80 * u + 40, 170 * u + 40, 11, 0.3, 0.75), s.f[2], null); c.restore(); }
        c.save(); c.beginPath(); c.rect(-420, -900, 840, 904); c.ellipse(0, 4, 172, 27, 0, 0, Math.PI); c.clip();
        at(c, 0, 16 + weg * 420, a.calm ? 0 : Math.sin(k * 26) * 0.05 * Math.max(0, 1 - k * 3), g, () => pokal(c, () => {
          if (hoch < 0.02) return; const y = mix(-120, -254, hoch), w = a.calm ? 0 : Math.sin(t * 13) * 5;
          arm(c, 40, y + 30, 92, y - 6 + w); drawHead(c, s.ch, -10, y, 62, { dir: 1, mood: "happy", look: 0, t }); drawBall(c, s.skin, 100, y - 38 + w, 33, t * 5);
        }, s.col, (k - 0.3) / 0.28));
        c.restore();
        if (!weg) { funkel(c, -140, -222, 40 * Math.sin(Math.PI * smooth((k - 0.2) / 0.5))); funkel(c, 168, -150, 32 * Math.sin(Math.PI * smooth((k - 0.38) / 0.4))); }
      } else if (t >= AUF) {
        const e = t - AUF, z = smooth((t - 0.4) / 0.26), sq = e < 0.16 ? 1 - 0.13 * Math.sin(e / 0.16 * Math.PI) : 1 + 0.05 * z;
        at(c, Math.sin(t * 70) * 6 * z, -118, -0.12 + Math.sin(t * 52) * 0.03 * z, 2 - sq, () => { brocken(c, R); risse(c, R, smooth((t - 0.27) / 0.32), s.f); }, sq);
      }
      if (t >= AUF && h > 0.02) kraterVorn(c, 172, h);
    });
  },
  front(c, s) {
    const t = s.t;
    feld(c, s, () => {
      if (t < AUF) { const k = Math.min(1, (t + 0.03) / (AUF + 0.03)), w = Math.atan2(560, -430); at(c, s.X + 430 * (1 - k), mix(-690, -118, k), w, 1, () => { schweif(c, R, 720, t, s.f); at(c, 0, 0, -w - 0.12 + (1 - k), 1, () => brocken(c, R)); }); }
      splitter(c, s.X, -130, R, t - PLATZ, 11, 23, aus(s, 0.3));
    });
  },
  ton({ osc, noise }) {
    osc("sawtooth", 900, 120, 0.22, 0.07, 0); noise(0.24, 0.16, "bandpass", 2400, 0.8, 0, 400);
    osc("sine", 110, 32, 0.4, 0.4, AUF); noise(0.35, 0.3, "lowpass", 900, 0.7, AUF, 120);
    for (const [i, z] of [0.36, 0.44, 0.51, 0.57, 0.61].entries()) noise(0.04, 0.2, "highpass", 1800 + i * 500, 1, z);
    noise(0.3, 0.3, "bandpass", 1500, 0.6, PLATZ, 300); [523, 659, 784, 1047].forEach((f, i) => osc("triangle", f, f, i === 3 ? 0.5 : 0.14, 0.16, 0.74 + i * 0.07));
    osc("square", 240, 130, 0.09, 0.1, 1.04);
  },
};
