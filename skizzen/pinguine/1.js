// 1 Der Turm: drei Rennpinguine laufen am Ball auf und stapeln sich, das Küken schleudert im Ring hinterher und landet mit dem Ball obenauf
import { TAU, at, clamp, drawBall, einmal, eo, feld, frei, mix, smooth, staub } from "/skizzen/h.js";
import { bauch, eis, kueken, tempo } from "./figur.js";
const AN = [0.42, 0.54, 0.66], LAND = 0.93, H = 59, V = 1500;
export default {
  dur: 1.6, still: 1.12, hoch: 418, ball: true, react: { opp: ["baff", 0.9] },
  start(s, a) { a.shake(10); s.X = frei(s, [330, 620, 480, 760, 240], 120); },
  back(c, s) { feld(c, s, () => { const k = eo(s.t / 0.3); eis(c, -110, mix(-110, s.X + 520, k), 1 - smooth((s.t - 1.45) / 0.15)); }); },
  front(c, s, a) {
    const t = s.t, X = s.X, los = Math.max(0, t - 1.36), weg = los * los * 21000 - 90 * Math.sin(clamp(los / 0.1, 0, 1) * Math.PI) * 0.35;
    AN.forEach((z, k) => einmal(s, "an" + k, z, () => { a.shake(6 + k * 2); staub(s, a, X + 70, 60, 5, "rgba(225,245,255,.8)"); }));
    einmal(s, "oben", LAND, () => { a.shake(16); staub(s, a, X, 130, 12, "rgba(225,245,255,.8)"); });
    // Stauchen: jeder Aufprall drückt den Stapel, der des Kükens am meisten
    let sq = 0; for (const [z, w] of [...AN.map(z => [z, 0.1]), [LAND, 0.2]]) { const e = t - z; if (e > 0) sq += w * Math.exp(-e * 13) * Math.cos(e * 30); }
    const wank = t > 0.6 ? Math.sin((t - 0.6) * 11) * 0.035 * Math.exp(-(t - 0.6) * 0.9) : 0, fertig = t > LAND;
    feld(c, s, () => {
      c.translate(X + weg, 0); c.save(); c.rotate(wank - Math.min(0.1, los * 0.9)); c.scale(1 + sq * 0.6, 1 - sq);
      for (let k = 0; k < 3; k++) {
        const e = t - AN[k], spr = 0.15, vor = Math.min(0, e + (k ? spr : 0)) * V, h = k ? smooth((e + spr) / spr) : 1;
        if (vor < -X - 220) continue;
        const da = e >= 0, dx = [-6, 16, -14][k], y = k ? -H * k * h - Math.sin(h * Math.PI) * 60 : 0, r = k && h < 1 ? -0.5 * Math.sin(h * Math.PI) : da ? [0, 0.05, -0.06][k] : 0;
        at(c, dx + (e < 0 ? Math.min(0, vor) - (1 - h) * 170 * (k ? 1 : 0) : 0), y, r, 1, () => { if (!da) tempo(c, -110, -14, 90); bauch(c, { n: k, t: a.calm ? 0.3 : t + k * 0.13, wind: da ? 0.15 : 1, benommen: da, stramp: da ? 0.5 : 0, arm: da ? -0.25 : 0 }); });
      }
      // Küken: rückwärts im Ring, über den Stapel geschleudert
      const q = clamp((t - 0.7) / (LAND - 0.7), 0, 1), vor = Math.min(0, t - 0.7) * 1250;
      const kx = q > 0 ? mix(-160, 0, q) : -160 + vor, ky = q > 0 ? -(3 * H + 4) * q - Math.sin(q * Math.PI) * 78 : -4, dreh = fertig ? 0 : Math.PI + q * Math.PI * 3;
      if (kx + X > -200) at(c, kx, ky, q > 0 && q < 1 ? -0.3 * Math.sin(q * Math.PI) : 0, 0.92, () => kueken(c, { col: s.col, t: a.calm ? 0 : t, dreh, arm: fertig ? 1 : 0.55 + 0.2 * Math.sin(t * 30), stolz: t > LAND + 0.08 }));
      c.restore();
      // Ball: Prellbock, springt hoch und fällt dem Küken auf den Kopf
      const b = clamp((t - AN[0]) / 0.61, 0, 1), oben = -3 * H - 154, by = b <= 0 ? -30 : b >= 1 ? oben + sq * 200 - Math.abs(Math.sin((t - 1.03) * 12)) * 12 * Math.exp(-(t - 1.03) * 7) : mix(-30, oben, b) - Math.sin(b * Math.PI) * 60 * (1 - b);
      if (t > 0.1) at(c, (b < 1 ? mix(128, 4, smooth(b * 1.1)) : 4) + (b > 0 && b < 1 ? Math.sin(b * Math.PI) * 60 : 0) + (b >= 1 ? wank * 330 : 0), by, 0, Math.min(1, t * 5), () => drawBall(c, s.skin, 0, 0, 27, t * 5));
    });
  },
};
export const react = { baff: (p, r, k, e) => ({ mood: "sad", rot: -p.dir * 0.16 * e * Math.min(1, k * 6), dy: -Math.abs(Math.sin(k * 12)) * 12 * Math.exp(-k * 4) }) };
