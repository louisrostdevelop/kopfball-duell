// 2 Kopfüber: drei springen über die Schanze und stecken mit dem Kopf im Schnee; auf ihren strampelnden Füßen landet das Küken und hisst die Fahne
import { INK, TAU, at, back, blit, clamp, einmal, ell, eo, feld, frei, inside, layer, mix, rohr, shape, smooth, star, staub, strich, aus, welt } from "/skizzen/h.js";
import { BLAU, BLAU2, GELB, bauch, eis, fuss, kueken, tempo } from "./figur.js";
const AN = [0.46, 0.56, 0.66], ZX = [104, -104, 0], LAND = 0.94, FY = [-150, -150, -186];
const haufen = q => { q.moveTo(-218, 6); q.bezierCurveTo(-214, -40, -176, -50, -152, -62); q.bezierCurveTo(-120, -104, -70, -90, -52, -104); q.bezierCurveTo(-20, -128, 40, -124, 62, -100); q.bezierCurveTo(90, -92, 128, -100, 154, -60); q.bezierCurveTo(186, -48, 214, -34, 218, 6); q.closePath(); };
/** Unterleib eines Kopfüber-Pinguins: 0,0 = Einstich, ragt nach oben */
const steiss = (c, t, k, st) => {
  for (const f of [-1, 1]) { const w = Math.sin(t * 26 + k * 2 + (f > 0 ? Math.PI : 0)) * st; at(c, f * 22, -76, f * 0.12 + w * 0.28, 1, () => { rohr(c, q => { q.moveTo(0, 8); q.lineTo(0, -16 - w * 7); }, 11, GELB); fuss(c, 0, -18 - w * 7, Math.PI / 2 + f * 0.28, 1.05); }); }
  blit(c, layer("pg-steiss", -60, -100, 60, 40, q => {
    const l = u => { u.moveTo(-50, 34); u.bezierCurveTo(-56, -30, -44, -82, 0, -84); u.bezierCurveTo(44, -82, 56, -30, 50, 34); u.closePath(); };
    shape(q, l, BLAU, null); inside(q, l, () => { q.fillStyle = "#fff"; q.beginPath(); q.ellipse(14, 10, 33, 66, 0.05, 0, TAU); q.fill(); q.beginPath(); q.moveTo(-34, -20); q.quadraticCurveTo(-34, -56, -16, -68); strich(q, 7, BLAU2); }); shape(q, l, null, INK, 6);
    shape(q, u => { u.moveTo(-34, -62); u.quadraticCurveTo(-60, -84, -56, -58); u.quadraticCurveTo(-52, -44, -44, -40); u.closePath(); }, BLAU, INK, 5);
  }));
};
const stauch = t => {
    let sq = 0; for (const [z, w] of [...AN.map(z => [z, 0.08]), [LAND, 0.13]]) { const e = t - z; if (e > 0) sq += w * Math.exp(-e * 12) * Math.cos(e * 28); }
    return sq;
};
export default {
  dur: 1.6, still: 1.15, hoch: 418, react: { opp: ["schnee", 0.72] },
  start(s, a) { a.shake(10); s.X = frei(s, [560, 470, 660, 760, 400], 200); },
  back(c, s, a) { const X = s.X, R = X - 330, t = s.t, sq = stauch(t), uhr = a.calm ? 0.1 : t; feld(c, s, () => { const w = aus(s, 0.16); eis(c, -110, mix(-110, R + 10, eo(s.t / 0.25)), w); const auf = back((s.t - 0.02) / 0.3) * w; if (auf < 0.03) return;
      // Schanze aus Eis
      at(c, R, 0, 0, auf, () => shape(c, q => { q.moveTo(-110, 4); q.quadraticCurveTo(10, 0, 52, -62); q.lineTo(74, -58); q.lineTo(80, 4); q.closePath(); }, "#a9e6ff", INK, 6));
      at(c, R, 0, 0, auf, () => { c.beginPath(); c.moveTo(-50, -5); c.quadraticCurveTo(18, -8, 50, -46); strich(c, 6, "#fff"); });
      c.save(); c.translate(X, 0); c.scale(auf * (1 + sq * 0.5), auf * (1 - sq));
      // Gestecktes zuerst, der Haufen verdeckt die Köpfe
      for (const k of [2, 0, 1]) if (t >= AN[k]) at(c, ZX[k], k === 2 ? -112 : -78, [0.24, -0.24, 0][k], 1, () => steiss(c, uhr, k, t >= LAND && k === 2 ? 0.3 : 1));
      blit(c, layer("pg-haufen", -230, -130, 230, 14, q => {
        shape(q, haufen, "#fff", null); inside(q, haufen, () => { q.fillStyle = "#cfe3fa"; q.beginPath(); q.ellipse(-30, 24, 250, 48, 0.03, 0, TAU); q.fill(); q.beginPath(); for (const [x, y] of [[-120, -52], [-20, -72], [86, -56], [30, -38]]) { q.moveTo(x, y); q.quadraticCurveTo(x + 18, y + 11, x + 38, y); } strich(q, 6, "#b7d2f2"); }); shape(q, haufen, null, INK, 6);
        for (const x of ZX) { q.beginPath(); const y = x ? -82 : -112; q.moveTo(x - 44, y); q.quadraticCurveTo(x, y + 22, x + 44, y); strich(q, 5, "#b7d2f2"); }
      }));
      c.restore();
    }); },
  front(c, s, a) {
    const t = s.t, X = s.X, auf = back((t - 0.02) / 0.3) * aus(s, 0.18), R = X - 330; if (auf < 0.03) return;
    AN.forEach((z, k) => einmal(s, "an" + k, z, () => { a.shake(8); for (let i = 0; i < a.n(9); i++) { const g = Math.random(); a.P({ type: "dot", ...welt(s, X + ZX[k], -110), vx: (g - 0.5) * 620, vy: -240 - 300 * Math.random(), life: 0.7, size: 5 + g * 7, col: "#fff", g: 900 }); } }));
    einmal(s, "oben", LAND, () => a.shake(12));
    const sq = stauch(t);
    const uhr = a.calm ? 0.1 : t, fertig = t >= LAND;
    feld(c, s, () => {
      // Flug der drei: Anlauf, Schanze, Kopfsprung
      for (let k = 0; k < 3; k++) {
        const f = (t - (AN[k] - 0.2)) / 0.2; if (f >= 1) continue; const lauf = Math.min(0, f) * 0.2 * 1700, x0 = R + 40;
        if (x0 + lauf < -200) continue;
        if (f <= 0) { const h = smooth((lauf + 110) / 110); at(c, x0 + lauf, -h * 46, -0.6 * h, 0.9, () => { tempo(c, -110, -14, 90); bauch(c, { n: k, t: t + k, wind: 1 }); }); }
        else at(c, mix(x0, X + ZX[k], f), mix(-46, -100, f) - Math.sin(f * Math.PI) * 130, mix(-0.6, 1.5, f ** 1.3), 0.9, () => bauch(c, { n: k, t: t + k, wind: 1, arm: 0.2 }));
      }
      // Küken: gemächlich rückwärts, dann im hohen Bogen auf die Füße des Mittleren
      const q = clamp((t - 0.68) / (LAND - 0.68), 0, 1), kx = q > 0 ? mix(R + 50, X, q) : R + 50 + (t - 0.68) * 1150, ram = smooth((kx - R + 60) / 110);
      const ziel = -224, ky = q > 0 ? mix(-62, ziel, q) - Math.sin(q * Math.PI) * 60 : -62 * ram;
      const wipp = fertig ? sq * 230 + (a.calm ? 0 : Math.sin(t * 26) * 2) : 0;
      if (kx > -170) at(c, kx, fertig ? (ziel + wipp) * auf : ky, fertig ? Math.sin(uhr * 13) * 0.05 : q > 0 ? 0.35 * Math.sin(q * TAU) : -0.25 * ram, 0.98 * (fertig ? auf : 1), () => {
        const hoch = back((t - 0.98) / 0.16);
        // Fahne in der Hand
        if (fertig && hoch > 0.03) at(c, 68, -84, 0.16, 1.1 * hoch, () => { rohr(c, u => { u.moveTo(0, 44); u.lineTo(0, -46); }, 6, "#fff"); const w = a.calm ? 0 : Math.sin(t * 12) * 6; shape(c, u => { u.moveTo(2, -46); u.quadraticCurveTo(34, -60 + w, 82, -44 + w); u.lineTo(80, 2 + w); u.quadraticCurveTo(36, -8 - w, 2, 4); u.closePath(); }, s.col, INK, 5); shape(c, star(39, -26 + w * 0.4, 7, 15), "#fff", INK, 3); });
        kueken(c, { col: s.col, t: uhr, dreh: fertig ? 0 : Math.PI * (1 + q * 3), arm: fertig ? 0.85 : 0.5, stolz: t > LAND + 0.1 });
      });
    });
  },
};
/** Eine Portion Schnee landet auf dem Kopf des Gegners */
export const react = { schnee: (p, r, k, e) => ({ mood: "sad", front: c => {
  const f = Math.min(1, k * 6), y = p.y - r * 0.86 - (1 - f) * 90; c.save(); c.globalAlpha = e; c.translate(p.x, y); c.lineJoin = "round";
  shape(c, q => { q.moveTo(-r * 0.86, r * 0.16); q.bezierCurveTo(-r * 0.9, -r * 0.4, -r * 0.35, -r * 0.62, 0, -r * 0.62); q.bezierCurveTo(r * 0.4, -r * 0.62, r * 0.92, -r * 0.36, r * 0.86, r * 0.16); q.quadraticCurveTo(r * 0.62, r * 0.42, r * 0.44, r * 0.08); q.quadraticCurveTo(r * 0.2, r * 0.3, 0, r * 0.06); q.quadraticCurveTo(-r * 0.26, r * 0.44, -r * 0.46, r * 0.08); q.quadraticCurveTo(-r * 0.7, r * 0.3, -r * 0.86, r * 0.16); q.closePath(); }, "#fff", INK, 4); c.restore();
} }) };
