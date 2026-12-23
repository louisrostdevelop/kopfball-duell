// Tortenkatapult 3 „Scheibe“: die Torte fliegt aus dem Tor genau in die Kamera und klatscht an die Bildschirmscheibe. Von hinten schleckt eine riesige Zunge
// ein Guckloch frei, und dahinter strahlt der Gegner in Großaufnahme mit Sahnebart
import { INK, L, TAU, at, aus, back, blit, clamp, einmal, ell, eo, feld, inside, layer, mix, rohr, shape, smooth, strich } from "/skizzen/h.js";
import { feldX, gesicht, haube, kirsche, platz, sahne, spritzer, torte, versteckt } from "./teile.js";
export const react = { toweg: versteckt };
const PL = 0.44, Y = -168;
// Schlecker: Beginn, Dauer, von, nach (um die Mitte des Lochs)
const LECK = [[0.56, 0.14, -92, 66, 96, 0], [0.7, 0.14, 112, 44, -92, -44], [0.84, 0.13, -84, 60, 52, -64]];
const kapsel = (c, x0, y0, x1, y1, r) => { const w = Math.atan2(y1 - y0, x1 - x0); c.moveTo(x0 + Math.cos(w + Math.PI / 2) * r, y0 + Math.sin(w + Math.PI / 2) * r); c.arc(x0, y0, r, w + Math.PI / 2, w + Math.PI * 1.5); c.arc(x1, y1, r, w - Math.PI / 2, w + Math.PI / 2); c.closePath(); };
export default {
  dur: 1.6, still: 1.2, hoch: 345, react: { opp: ["toweg", PL] },
  start(s) { s.o = feldX(s, 1 - s.i); s.X = platz(s, 225, 260, 850); },
  front(c, s, a) {
    const t = s.t, k = t - PL, al = aus(s, 0.2);
    einmal(s, "platsch", PL, () => a.shake(28));
    feld(c, s, () => {
      if (k < 0) { const q = clamp((t - 0.04) / (PL - 0.04), 0, 1), g = 0.16 + 1.0 * q ** 2.4; at(c, mix(20, s.X, q), mix(-110, Y, q) - Math.sin(q * Math.PI) * 50, q * TAU, g, () => { c.translate(0, 125); torte(c); }); return; }
      const X = mix(s.o, s.X, al), P = back(k / 0.13), rutsch = 14 * smooth(k / 0.8);
      at(c, X, mix(-60, Y, al), 0, 1, () => {
        // Klecks an der Scheibe, mit Nasen, die herunterlaufen
        at(c, 0, 0, 0, P * al, () => {
          c.fillStyle = "#fff"; for (const [x, l, r] of [[-128, 26, 13], [-88, 62, 17], [-22, 34, 14], [30, 78, 16], [112, 20, 12]]) { const y = 74 + l * eo(k / 0.9); rohr(c, q => { q.moveTo(x, 40); q.lineTo(x, y); }, r * 1.7, "#fff"); }
          blit(c, layer("to-scheibe", -260, -170, 260, 170, q => {
            const l = [[0, 0, 118]]; for (let i = 0; i < 17; i++) { const u = i / 17 * TAU; l.push([Math.cos(u) * (150 + i % 2 * 18), Math.sin(u) * (92 + i % 3 * 8), 34 + i * 7 % 13]); } l.length = 1; for (let i = 0; i < 13; i++) { const u = i / 13 * TAU + 0.2, w = [1.42, 1.02, 1.24, 1.08][i % 4]; for (let j = 0; j <= 6; j++) { const v = 0.62 + (w - 0.62) * j / 6; l.push([Math.cos(u) * 158 * v, Math.sin(u) * 100 * v, mix(44, j === 6 ? 15 : 9, j / 6)]); } } l.push([-248, 30, 9], [238, -66, 10]); sahne(q, l, 7);
            for (const [x, y, w, col] of [[-158, -62, 0.4, "#ffcf6b"], [166, -34, -0.5, "#ffcf6b"], [150, 74, 0.9, "#7a3d22"], [-172, 26, -0.3, "#7a3d22"], [92, -106, 0.2, "#ff86bd"], [-84, -110, 1, "#ff86bd"]]) at(q, x, y, w, 1, () => { shape(q, u => { u.moveTo(-23, 15); u.lineTo(24, 12); u.lineTo(17, -16); u.lineTo(-18, -13); u.closePath(); }, col, INK, L); q.beginPath(); q.moveTo(-19, 1); q.lineTo(20, -1); strich(q, 6, "#fff"); });
          }));
        });
        if (t < 0.97) { c.beginPath(); c.moveTo(-132, -30); c.lineTo(-92, -78); c.moveTo(-112, -6); c.lineTo(-60, -70); strich(c, 9, "#dcefff"); }
        // Guckloch: wächst mit der Zunge
        const fertig = back((t - 0.95) / 0.16), loch = q => { LECK.forEach(([z, d, x0, y0, x1, y1]) => { const e = smooth((t - z) / d); if (e > 0) kapsel(q, x0, y0, mix(x0, x1, e), mix(y0, y1, e), 44); }); if (t > LECK[0][0]) kapsel(q, -30, 84, 14, 84, 34); if (t > 0.95) { const r = 60 + 66 * fertig; q.moveTo(r * 1.12, 0); q.ellipse(0, 0, r * 1.12, r, 0, 0, TAU); } };
        if (t > LECK[0][0]) {
          const klar = t > 0.97, g = mix(0.56 / s.ende, klar ? 1.02 : 1.3, al), hoch = klar ? 1 : 0;
          c.save(); if (al < 1) c.scale(Math.max(al, 0.3), Math.max(al, 0.3));
          c.beginPath(); loch(c); strich(c, 13, INK); c.fillStyle = "#9fe3ff"; c.fill(); c.restore();
          const kopf = () => at(c, 0, klar ? 6 : 22, a.calm ? 0.05 : Math.sin(t * 9) * 0.05, g * (klar ? 1 + 0.07 * Math.exp(-(t - 0.97) * 9) * Math.cos((t - 0.97) * 32) : 1), () => gesicht(c, s, { mood: klar ? "happy" : undefined, look: -1.2, bart: klar ? 1 : 0.9, leck: klar && t > 1.08 ? Math.sin((t - 1.08) * 10 - 1.2) : null }));
          if (klar) kopf(); else inside(c, loch, kopf);
          // Riesenzunge am Glas
          for (const [z, d, x0, y0, x1, y1] of LECK) { const e = (t - z) / d; if (e < 0 || e > 1.02 || klar) continue; const q = smooth(e), tx = mix(x0, x1, q), ty = mix(y0, y1, q), z0 = u => { u.moveTo(-14, 92); u.quadraticCurveTo(tx * 0.5 + 30, 66, tx, ty); }; rohr(c, z0, 66, "#ff6f91"); c.beginPath(); z0(c); strich(c, 7, "#d9426c"); shape(c, ell(tx - 14, ty - 14, 10, 6, -0.6), "#ffc3d2", null); }
          if (klar) at(c, 0, -84 * g / 1.02, 0, al * back((t - 0.97) / 0.14), () => haube(c, t, { licht: back((t - 1.08) / 0.16), fall: 0, calm: a.calm }));
          // Glanz der Scheibe
          if (klar) { c.save(); c.globalAlpha *= 0.5 * al; c.beginPath(); c.moveTo(74, -84); c.lineTo(112, -40); c.moveTo(98, -92); c.lineTo(126, -58); strich(c, 9, "#fff"); c.restore(); }
        }
        if (t < 0.99) kirsche(c, 26, -96 + rutsch * 0.4, 27 * P);
      });
      if (!a.calm) spritzer(c, X, Y, k, a.n(18), al, 1.1);
    });
  },
};
