// Meteor C „Salto“: Der Torschütze reitet auf dem Meteor herein. Der prallt ab, macht über den Köpfen einen Salto, verliert seine
// Kruste und landet wie beim Flaschenwurf aufrecht: als Riesenpokal. Der Gegner bekommt einen winzigen Trostpokal.
import { ENDE, INK, TAU, at, aus, back, drawBall, drawHead, einmal, ell, eo, feld, frei, glut, mix, shape, smooth, staub, strich } from "../kit.js";
import { arm, brocken, funkel, kraterVorn, pokal, risse, schweif, splitter } from "./teile.js";

const AUF = 0.26, KRUSTE = 0.5, LAND = 0.8, R = 112, X0 = 240;
const bahn = (s, t) => { const k = (t - AUF) / (LAND - AUF); return [mix(X0, s.X, k), mix(-105, -115, k) - 4 * k * (1 - k) * 72]; };
export default {
  dur: ENDE, still: 1.12, hoch: 376, ball: true, react: { opp: ["trost", 0.88] },
  reaktionen: {
    trost: (p, r, k, e) => ({
      mood: "sad",
      front: c => { const q = Math.min(1, k * 7), n = k - 1 / 7, g = r / 50 * 0.46; c.save(); c.globalAlpha = Math.min(1, e * 2); c.translate(p.x, p.y - r * 1.02 - (1 - q * q) * 170 - (n > 0 ? Math.abs(Math.sin(n * 14)) * 16 * Math.max(0, 1 - n * 4) : 0)); c.rotate(Math.sin(k * 12) * 0.1 * Math.max(0, 1 - k)); c.scale(g, g); c.lineJoin = c.lineCap = "round"; pokal(c, null, "#8d97ad"); c.restore(); },
    }),
  },
  start(s) { s.X = frei(s, [890, 960, 800, 700, 600], 165); s.f = glut(s); },
  back(c, s, a) {
    const t = s.t;
    einmal(s, "rums", AUF, () => { a.shake(26); staub(s, a, X0, 200, 16, "rgba(214,176,130,.75)"); });
    einmal(s, "steht", LAND, () => { a.shake(20); staub(s, a, s.X, 170, 14); });
    feld(c, s, () => {
      const h = t > AUF ? back((t - AUF) / 0.12) * smooth((1.5 - t) / 0.12) : 0; if (h > 0.02) at(c, X0, 0, 0, 0.8, () => { shape(c, ell(0, 4, 130 * h, 22 * h), "#3a1f1c", INK, 5); shape(c, ell(0, 9, 90 * h, 12 * h), s.f[0], null); kraterVorn(c, 130, h); });
      if (t < LAND) return;
      const e = t - LAND, weg = smooth((1.58 - t) / 0.16);
      // Stoßring am Boden und Freudenstrahlen
      if (e < 0.3) { const u = eo(e / 0.3); c.beginPath(); c.ellipse(s.X, 4, 90 + 190 * u, 14 + 22 * u, 0, 0, TAU); strich(c, 20 * (1 - u) + 4, INK); strich(c, 13 * (1 - u) + 1, s.f[2]); }
      if (weg > 0.02) { c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(s.X, 4, 120 * weg, 13, 0, 0, TAU); c.fill(); }
    });
  },
  front(c, s, a) {
    const t = s.t;
    feld(c, s, () => {
      if (t < AUF) {
        const k = Math.min(1, (t + 0.05) / (AUF + 0.05)), w = Math.atan2(420, 520);
        at(c, X0 - 520 * (1 - k), mix(-525, -105, k), 0, 1, () => { at(c, 0, 0, w, 1, () => { schweif(c, R, 640, t, s.f); }); brocken(c, R); risse(c, R, 1, s.f); reiter(c, s, -R - 20); });
        return;
      }
      // Feuerbogen hinter dem Salto, bleibt kurz stehen
      const t1 = Math.min(t, LAND), t0 = Math.max(AUF, t1 - 0.34, t - 0.3); if (t1 - t0 > 0.02) {
        [[1, 14, INK], [1, 0, s.f[0]], [0.66, 0, s.f[1]], [0.3, 0, s.f[2]]].forEach(([b, z, col]) => { const o = [], u = []; for (let i = 0; i <= 12; i++) { const [x, y] = bahn(s, mix(t0, t1, i / 12)), br = (i / 12) ** 0.8 * 88 * b * (t > LAND ? 1 - (t - LAND) / 0.3 : 1) + z / 2 + Math.sin(i * 2 + t * 24) * 5 * b; o.push([x, y - br]); u.unshift([x, y + br]); } shape(c, q => [...o, ...u].forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))), col, null); });
      }
      if (t < LAND) {
        const [x, y] = bahn(s, t), k = (t - AUF) / (LAND - AUF), rot = TAU * mix(k, smooth(k), 0.4);
        at(c, x, y, rot, 1, () => {
          if (t < KRUSTE) { brocken(c, R); risse(c, R, 1, s.f); reiter(c, s, -R - 20); }
          else at(c, 0, 115, 0, mix(0.8, 1, smooth((t - 0.7) / 0.1)), () => pokal(c, () => drawHead(c, s.ch, 0, -218, 54, { dir: 1, mood: "happy", look: 0, t }), s.col));
        });
      } else {
        const e = t - LAND, weg = smooth((1.58 - t) / 0.16), kipp = a.calm ? 0 : Math.sin(e * 21) * 0.24 * Math.max(0, 1 - e / 0.34) ** 1.3, sq = a.calm ? 1 : 1 - 0.16 * Math.sin(Math.min(1, e / 0.13) * Math.PI), hoch = back((e - 0.1) / 0.2), w = a.calm ? 0 : Math.sin(t * 13) * 5;
        if (weg > 0.02) at(c, s.X + kipp * 60, 2 - Math.abs(kipp) * 26, kipp, weg * (2 - sq) * 1.04, () => {
          pokal(c, () => { const y = mix(-218, -262, hoch); arm(c, 34, y + 34, 90, y + 4 + w); arm(c, -48, y + 34, -98, y - 16 - w); drawHead(c, s.ch, -4, y, 60, { dir: 1, mood: "happy", look: 0, t }); drawBall(c, s.skin, 100, y - 28 + w, 32, t * 5); }, s.col, (e - 0.22) / 0.28);
          funkel(c, -146, -150, 38 * Math.sin(Math.PI * smooth((e - 0.2) / 0.45))); funkel(c, 160, -230, 32 * Math.sin(Math.PI * smooth((e - 0.34) / 0.4)));
        }, weg * sq * 1.04);
      }
      const [kx, ky] = bahn(s, KRUSTE); splitter(c, kx, ky, R, t - KRUSTE, 10, 41, aus(s, 0.3), 0.15);
    });
  },
  ton({ osc, noise }) {
    osc("sawtooth", 700, 130, 0.26, 0.07, 0); noise(0.27, 0.16, "bandpass", 1800, 0.8, 0, 400);
    osc("sine", 120, 38, 0.28, 0.36, AUF); noise(0.22, 0.24, "lowpass", 900, 0.7, AUF, 150);
    osc("sine", 300, 900, 0.27, 0.12, AUF + 0.04); osc("sine", 900, 330, 0.25, 0.12, 0.55); noise(0.12, 0.2, "highpass", 1700, 0.8, KRUSTE);
    osc("triangle", 170, 80, 0.14, 0.34, LAND); for (const [i, z] of [0.9, 0.99, 1.05].entries()) osc("triangle", 420, 400, 0.05, 0.16 - i * 0.04, z);
    [659, 784, 1047].forEach((f, i) => osc("triangle", f, f, 0.24, 0.13, 0.93 + i * 0.06)); osc("square", 1500, 1480, 0.07, 0.05, 1.14);
  },
};
/** Torschütze obenauf, Ball unterm Arm */
function reiter(c, s, y) { drawHead(c, s.ch, 0, y, 46, { dir: 1, mood: "happy", look: 0, t: s.t }); drawBall(c, s.skin, 60, y + 14, 24, s.t * 6); }
