// Tortenkatapult 2 „Aufgefuttert“: die Riesentorte rollt auf dem Servierteller aus dem Tor und verschluckt den Gegner. Kurz Ruhe, dann: mampf, mampf, mampf,
// Bissen um Bissen verschwindet die Torte von innen; übrig bleibt ein leerer Teller und ein Gegner mit dicken Backen
import { INK, L, TAU, at, aus, back, blit, box, clamp, einmal, ell, eo, feld, inside, layer, mix, shape, smooth, star, staub, strich } from "/skizzen/h.js";
import { feldX, gesicht, haube, platz, sahne, torte, umriss, versteckt } from "./teile.js";
export const react = { toweg: versteckt };
const AN = 0.34;
// Bissen: Zeit, Ort, Radius
const BISS = [[0.5, 70, -150, 62], [0.565, -62, -156, 64], [0.63, 6, -92, 74], [0.695, 8, -232, 84], [0.76, -128, -62, 84], [0.825, 128, -58, 86], [0.88, 0, -20, 130]];
const kerbe = (c, x, y, r) => { for (let i = 0; i <= 9; i++) { const u = i / 9 * TAU; c[i ? "lineTo" : "moveTo"](x + Math.cos(u) * r, y + Math.sin(u) * r); if (i < 9) { const v = (i + 0.5) / 9 * TAU; c.quadraticCurveTo(x + Math.cos(v) * r * 1.2, y + Math.sin(v) * r * 1.2, x + Math.cos((i + 1) / 9 * TAU) * r, y + Math.sin((i + 1) / 9 * TAU) * r); } } c.closePath(); };
export default {
  dur: 1.6, still: 1.15, hoch: 350, react: { opp: ["toweg", AN - 0.03] },
  start(s, a) { s.o = feldX(s, 1 - s.i); s.X = platz(s, 205, 300, 850); a.shake(10); },
  front(c, s, a) {
    const t = s.t, al = aus(s, 0.2), fahrt = clamp((t - 0.02) / (AN - 0.02), 0, 1), x = t < AN ? mix(-230, s.X, fahrt ** 1.15) : mix(s.o, s.X, al), br = t - AN, kipp = t < AN ? -0.07 : 0.17 * Math.exp(-br * 9) * Math.cos(br * 26);
    einmal(s, "stopp", AN, () => { a.shake(14); staub(s, a, s.X, 160, 14); });
    BISS.forEach(([z], i) => einmal(s, "b" + i, z, () => a.shake(6)));
    const n = BISS.filter(b => t >= b[0]).length, letzt = n ? t - BISS[n - 1][0] : 9, ruck = a.calm ? 0 : Math.exp(-letzt * 22) * (n < 7 ? 1 : 1.4), leer = n === 7, k = t - 0.88;
    feld(c, s, () => {
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, 4, 190 * al, 13, 0, 0, TAU); c.fill();
      c.translate(x, 0);
      // Servierteller auf Rollen
      const teller = v => at(c, 0, 0, 0, al, () => blit(c, layer("to-teller" + v, -210, -60, 210, 10, q => {
        if (v) { shape(q, k0 => { k0.moveTo(-196, -40); k0.quadraticCurveTo(-150, -14, -70, -12); k0.lineTo(70, -12); k0.quadraticCurveTo(150, -14, 196, -40); k0.quadraticCurveTo(0, -4, -196, -40); }, "#cfdcf5", INK, L + 1); }
        else { for (const x0 of [-86, 86]) shape(q, ell(x0, -9, 12), "#ffe14d", INK, L); shape(q, ell(0, -40, 196, 17), "#fff", INK, L + 1); shape(q, ell(0, -39, 150, 10), "#dfe8fa", null); }
      })));
      teller(0);
      // Gegner sitzt drin und kaut
      if (n) { c.save(); c.beginPath(); c.rect(-400, -700, 800, 690); c.clip();
        const g = mix(0.56 / s.ende, 0.98, al) * [0, 0.66, 0.82][Math.min(n, 3)] ** (n < 3 ? 1 : 0) * (1 + ruck * 0.07) * (leer ? 1 + 0.1 * Math.exp(-k * 9) * Math.sin(k * 34 + 1.2) : 1), satt = t > 1.2, kau = t * 34;
        at(c, 0, mix(-56, -134, al), a.calm ? 0.05 : Math.sin(t * (leer ? 9 : 40)) * (leer ? 0.05 : 0.03), g, () => {
          gesicht(c, s, { mood: leer ? "happy" : undefined, look: leer ? 0 : t * 9, bart: 1, backen: leer ? mix(1, 0.75, smooth((t - 1.2) / 0.08)) : 0.35 + n * 0.09, kau: satt ? null : a.calm ? 0.4 : kau, leck: satt ? Math.sin((t - 1.2) * 12 - 1.2) : null });
          const f = clamp((t - 0.7) / 0.2, 0, 1); if (n >= 4) at(c, 0, -86, 0, 1, () => haube(c, t, { h: back(k / 0.12) * (leer ? 1 : 0), kir: 1, fall: 26 * (1 - f * f), licht: back((t - 0.95) / 0.16), calm: a.calm }));
        }); c.restore();
      }
      // Torte, um die Bissen beschnitten; Schnittkante zeigt Teig
      if (!leer) {
        const sq = t < AN ? 0.05 * Math.sin(t * 50) : 0.12 * Math.exp(-br * 10) * Math.sin(br * 40) + ruck * 0.05;
        at(c, 0, -34, kipp, 0.96 * (1 + sq), () => {
          c.save();
          for (let i = 0; i < n; i++) { const [, bx, by, r] = BISS[i]; c.beginPath(); c.rect(-300, -420, 600, 520); kerbe(c, bx, by, r); c.clip("evenodd"); }
          torte(c, { ohne: n >= 4 });
          if (n) inside(c, umriss, () => { for (const [w, col] of [[44, INK], [36, "#ffcf6b"], [14, "#fff0c2"], [8, INK]]) { c.beginPath(); for (let i = 0; i < n; i++) kerbe(c, BISS[i][1], BISS[i][2], BISS[i][3]); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } });
          c.restore();
        }, 0.96 * (1 - sq));
      }
      teller(1);
      if (leer) at(c, 0, 0, 0, al * Math.min(1, back(k / 0.12)), () => blit(c, layer("to-reste", -200, -70, 200, 0, q => { sahne(q, [[-138, -36, 14], [-120, -32, 11], [132, -36, 13]], 4); for (const [x0, y0, r] of [[-104, -30, 8], [110, -30, 9], [152, -38, 6], [-160, -40, 6], [66, -24, 6]]) shape(q, box(x0 - r, y0 - r, r * 2, r * 1.6, 4), "#ffcf6b", INK, 4); })));
      // Krümel fliegen bei jedem Bissen
      if (!a.calm) for (let i = 0; i < n; i++) { const [z, bx, by] = BISS[i], e = t - z; if (e < 0.45) for (let j = 0; j < (a.hi ? 7 : 4); j++) { const u = -Math.PI * (j + 0.5) / 7 + i, v = 380 + (j * 97 + i * 53) % 220, y = by + Math.sin(u) * v * e - 160 * e + 1500 * e * e; if (y < -8) at(c, bx + Math.sign(Math.cos(u)) * 100 + Math.cos(u) * v * e * 1.5, y - 30, e * 12 + j, 1, () => (j % 3 ? shape(c, box(-9, -7, 18, 14, 4), j % 2 ? "#ffcf6b" : "#ff86bd", INK, 4) : shape(c, ell(0, 0, 10), "#fff", INK, 4))); } }
    });
  },
};
