// Gitternase: der Wagen rast von vorn auf uns zu, Vollbremsung, der Gegner klebt platt am Gitter und rutscht quietschend daran herunter
import { COL, INK, TAU, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rohr, shade, shape, smooth, staub, strich } from "/skizzen/h.js";
import { fort, gegenfarbe, handschuh, hopp, merke, schuh, ware, zettel } from "/skizzen/einkaufswagen/teile.js";
import { charById } from "/js/content/config.js";

const X = 500, BR = 0.7;
const front = q => { q.moveTo(-158, -212); q.lineTo(158, -212); q.lineTo(126, -58); q.lineTo(-126, -58); q.closePath(); };
const gitter = q => { for (let k = -3; k <= 3; k++) { q.moveTo(k * 46, -214); q.lineTo(k * 37, -56); } for (const y of [-162, -110]) { q.moveTo(-158, y); q.lineTo(158, y); } };
export const react = { ekGegner3: fort(0.06), ekSchuetze3: fort(0.1) };
export default {
  dur: 1.6, still: 1.1, hoch: 378, ball: true, react: { opp: "ekGegner3", me: "ekSchuetze3" },
  start(s, a) { merke(s); a.shake(8); staub(s, a, 90, 90, 10); },
  front(c, s, a) {
    const t = s.t, weg = aus(s, 0.16), f = clamp((t - 0.14) / (BR - 0.14), 0, 1) ** 1.7, faehrt = t < BR, p = t - BR;
    const stoss = p > 0 ? Math.exp(-p * 9) * Math.cos(p * 24) : 0, x = mix(110, X, f) + (faehrt ? Math.sin(t * 17) * 30 * f * (1 - f) * 3 : 0), y = -46 * (1 - f), sc = mix(0.34, 1, f) * back(t / 0.18) * weg, rot = faehrt ? Math.sin(t * 17 + 1) * 0.13 * (1 - f * 0.4) : 0;
    if (sc < 0.02) return;
    einmal(s, "bremse", BR, () => { a.shake(26); staub(s, a, X, 220, 18); });
    const platt = p > 0 ? eo(p / 0.05) * (1 - smooth((t - 1.42) / 0.05)) : 0, rut = 20 * smooth((p - 0.25) / 0.4), eier = faehrt ? Math.sin(t * 46) : 0, haut = charById(s.gegner).skin || "#f1c08c";
    feld(c, s, () => {
      const ort = (px, py) => ({ x: x + px * sc, y: y + py * sc });
      // Spur aus der Tiefe
      if (t > 0.3) { c.save(); c.globalAlpha *= 0.6 * weg; c.beginPath(); for (const o of [-1, 1]) { c.moveTo(110 + o * 30, -46); c.quadraticCurveTo(mix(110, x, 0.6) + o * 40, -40, x + o * 104 * sc, y - 2); } strich(c, 7, INK); c.restore(); }
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, y + 3, 170 * sc, 14 * sc, 0, 0, TAU); c.fill();
      // Zettel flattert hinter dem Schützen
      if (t > 0.3) { const z = [], g = ort(120, -214); for (let k = 0; k <= 8; k++) { const q = k / 8; z.push([g.x + q * mix(120, 300, smooth(p / 0.25)) * sc, g.y - Math.sin(q * 8 - (a.calm ? 0 : t * 14)) * 30 * q * sc + q * q * mix(20, 190, smooth(p / 0.3)) * sc]); } zettel(c, z, 26 * sc); }
      const sch = hopp(s, s.i, 0.1, 0.22, { ...ort(0, -272 + stoss * 14), r: 54 * sc });
      at(c, x, y, rot, sc, () => { rohr(c, q => { q.moveTo(-120, -210); q.lineTo(-104, -238); q.lineTo(104, -238); q.lineTo(120, -210); }, 12, s.col); });
      at(c, sch.x, sch.y, sch.da ? rot : sch.rot, 1, () => drawHead(c, s.ch, 0, 0, sch.r, { dir: 1, mood: "happy", look: 0, t }));
      if (sch.da) at(c, x, y, rot, sc, () => { const j = smooth((p - 0.1) / 0.14) * (1 - smooth((t - 1.38) / 0.06)); for (const o of [-1, 1]) { const hx = o * mix(74, 122, j), hy = mix(-238, -306, j) - j * (a.calm ? 0 : Math.sin(t * 20) * 5); if (j > 0.05) rohr(c, q => { q.moveTo(o * 44, -258); q.lineTo(hx, hy); }, 10, "#fff"); handschuh(c, hx, hy, 14); } });
      at(c, x, y, rot, sc, () => {
        shape(c, front, "#24305c", INK, 10);
        ware(c, "brot", -118, -196, -0.28); ware(c, "ananas", 116, -196, 0.2); ware(c, "milch", -84, -92, 0); ware(c, "dose", 88, -86, 0);
      });
      // Gegner: sitzt im Korb, klatscht ans Gitter, rutscht ab
      const geg = hopp(s, 1 - s.i, 0.06, 0.24, { ...ort(0, -144 + rut - (faehrt ? Math.abs(Math.sin(t * 30)) * 6 : 0)), r: mix(66, 80, platt) * sc });
      at(c, geg.x, geg.y, geg.da ? rot + 0 : geg.rot, 1 + platt * 0.14, () => {
        drawHead(c, s.gegner, 0, 0, geg.r, { dir: 1, mood: "sad", look: 0, t });
      }, 1 - platt * 0.04);
      if (!geg.da) schuh(c, geg.x, geg.y + geg.r + 10 * sc, geg.rot, gegenfarbe(s), 0.8);
      at(c, x, y, rot, sc, () => {
        blit(c, layer("ek-gitter" + s.col, -180, -235, 180, -20, q => {
          inside(q, front, () => { q.beginPath(); gitter(q); strich(q, 10, INK); strich(q, 5, "#eef3fc"); });
          shape(q, front, null, INK, 18); shape(q, front, null, "#dfe6f2", 9); q.beginPath(); q.moveTo(-158, -212); q.lineTo(158, -212); strich(q, 24, INK); strich(q, 15, s.col); q.beginPath(); q.moveTo(-146, -215); q.lineTo(-40, -215); strich(q, 4, "rgba(255,255,255,.7)");
          rohr(q, u => { u.moveTo(-112, -54); u.lineTo(-112, -34); u.moveTo(112, -54); u.lineTo(112, -34); u.moveTo(-112, -44); u.lineTo(112, -44); }, 9, "#c3cde0");
        }));
        // Was durchs Gitter quillt: Augen, Backen, Zähne
        if (platt > 0.1) {
          const hell = shade(haut, 0.16), beule = (bx, by, rx, ry, col = hell) => { shape(c, ell(bx, by, rx * platt, ry * platt), col, INK, 5); c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(bx - rx * 0.3, by - ry * 0.4, rx * 0.3 * platt, ry * 0.2 * platt, 0, 0, TAU); c.fill(); };
          c.save(); c.translate(0, rut);
          for (const o of [-1, 1]) { beule(o * 62, -118, 23, 20); shape(c, ell(o * 31, -166, 27 * platt, 23 * platt), "#fff", INK, 5); shape(c, ell(o * 20, -160, 9 * platt), INK, null); shape(c, ell(o * 20 + 3, -164, 3), "#fff", null); }
          at(c, 0, -106, 0, platt, () => { const m = box(-30, -14, 60, 27, 11); shape(c, m, "#fff", null); inside(c, m, () => { c.beginPath(); c.moveTo(-32, 0); c.lineTo(32, 0); for (const u of [-15, 0, 15]) { c.moveTo(u, -16); c.lineTo(u, 16); } strich(c, 3, INK); }); shape(c, m, null, INK, 5); });
          // Quietschstriche
          if (p > 0.25) { c.beginPath(); for (const o of [-1, 1]) { c.moveTo(o * 92, -146); c.lineTo(o * 92, -146 - rut * 1.3); c.moveTo(o * 104, -132); c.lineTo(o * 104, -132 - rut); } strich(c, 10, INK); strich(c, 4.5, "#fff"); }
          c.restore();
        }
        // Finger am Gitter
        if (geg.da) for (const o of [-1, 1]) for (let k = 0; k < 3; k++) shape(c, box(o * 122 - 17 + k * 12, -158 + (platt > 0.1 ? 0 : 6), 11, 26, 5), "#fff", INK, 4);
        for (const o of [-1, 1]) at(c, o * 112 + (o > 0 ? eier * 9 : 0), -18, o > 0 ? eier * 0.5 : 0, 1, () => { shape(c, box(-11, -18, 22, 36, 9), "#3a4568", INK, 5); c.beginPath(); c.moveTo(-3, -9); c.lineTo(-3, 9); strich(c, 4, "#9fb0d8"); });
      });
      // Ware fliegt weiter: auf die Kamera zu, an den Seiten vorbei
      if (p > 0) {
        for (const [n, vx, vy, w] of [["melone", -560, -330, -5], ["kaese", 620, -200, 4], ["banane", -760, -80, 6], ["ball", 480, -420, 3]]) { const q = p / 0.6; if (a.calm ? false : q >= 1) continue; const e = a.calm ? 0.3 : p, wx = x + Math.sign(vx) * 110 * smooth(e / 0.06) + vx * e, wy = -170 + vy * e + 1100 * e * e, g = 0.9 + e * 2.4; if (wy < 160) (n === "ball" ? at(c, wx, wy, 0, g, () => drawBall(c, s.skin, 0, 0, 27, w * e)) : ware(c, n, wx, wy, w * e, g)); }
      }
    });
  },
};
