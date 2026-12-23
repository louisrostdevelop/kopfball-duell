// An der Kasse: der Schütze kassiert ab. Der Gegner fährt zwischen den Einkäufen übers Band, PIEP: Strichcode auf der Stirn, der Zettel nimmt kein Ende
import { COL, INK, TAU, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, glow, inside, layer, mix, poly, rohr, shape, smooth, staub, strich, welt, rand, shade } from "/skizzen/h.js";
import { fort, gegenfarbe, handschuh, hopp, merke, schuh, wagenHinten, wagenVorn, ware, zettel } from "/skizzen/einkaufswagen/teile.js";

const PIEP = 0.8, SX = 330;
export const react = { ekGegner2: fort(0.08), ekSchuetze2: fort(0.1) };
export default {
  dur: 1.6, still: 1.16, hoch: 335, ball: true, react: { opp: "ekGegner2", me: "ekSchuetze2" },
  start(s, a) { merke(s); a.shake(8); staub(s, a, 380, 300, 14); },
  front(c, s, a) {
    const t = s.t, auf = back(t / 0.28) * aus(s, 0.16), band = eo((t - 0.3) / 0.46); if (auf < 0.02) return;
    einmal(s, "piep", PIEP, () => { a.shake(12); for (let i = 0; i < a.n(10); i++) a.P({ type: "dot", ...welt(s, SX, -190), vx: rand(-300, 300), vy: rand(-320, -40), g: 700, life: rand(0.3, 0.6), size: rand(3, 6), col: COL.gold }); });
    const p = t - PIEP, ruck = p > 0 ? Math.exp(-p * 12) : 0;
    feld(c, s, () => {
      // Schütze hinter der Kasse
      const druck = p > 0 && t < 1.42 && !a.calm ? Math.sin(t * 50) * 2 : 0, sch = hopp(s, s.i, 0.1, 0.24, { x: 560, y: -192 - ruck * 16, r: 58 });
      const kopf = () => { at(c, sch.x, sch.y, sch.da ? -0.06 : sch.rot, 1, () => { drawHead(c, s.ch, 0, 0, sch.r, { dir: -1, mood: "happy", look: Math.PI, t }); }); };
      const wx = 850 + (t < 0.35 ? (1 - eo(t / 0.35)) * 500 : 0), voll = smooth((t - 0.4) / 0.4);
      // Einkaufswagen am Ende: nimmt die Ware auf
      at(c, wx, 0, 0, auf, () => { wagenHinten(c); if (t > 0.52) { ware(c, "ananas", -52, -128, -0.2); } if (t > 0.6) ware(c, "milch", 6, -122, 0.12); if (t > 0.68) ware(c, "melone", 64, -120); wagenVorn(c, s, 0, 0); });
      const y0 = -106;
      // Ware vor dem Gegner: läuft durch den Scanner und plumpst in den Wagen
      for (const [k, n] of ["ananas", "milch", "melone"].entries()) { const tw = 0.36 + k * 0.08, q = clamp((t - tw) / 0.16, 0, 1), sx = 470 - k * 62 + band * 40, h = [36, 36, 31][k]; if (t > 0.1 && q < 1) ware(c, n, mix(sx, wx - 52 + k * 58, q), mix(y0 - h, -124, q) - Math.sin(q * Math.PI) * 130, q * 5, auf); }
      if (sch.da) kopf();
      // Theke
      at(c, 0, 0, 0, 1, () => blit(c, layer("ek-theke" + s.col, 90, -150, 760, 10, q => {
        shape(q, box(110, -84, 610, 84, 8), "#e9eefa", INK, 6); q.fillStyle = s.col; q.fillRect(114, -58, 602, 24); q.fillStyle = "rgba(20,30,70,.16)"; q.fillRect(114, -14, 602, 11);
        shape(q, box(98, -106, 634, 26, 12), "#8fa0c4", INK, 6); shape(q, box(112, -106, 400, 16, 7), "#2c365a", INK, 4);
        shape(q, box(604, -152, 112, 50, 8), "#56658a", INK, 5); shape(q, box(616, -144, 40, 22, 4), "#9dffb0", INK, 4); for (let k = 0; k < 6; k++) shape(q, box(666 + (k % 3) * 14, -143 + (k > 2 ? 14 : 0), 9, 9, 2), "#fff", null); shape(q, box(628, -114, 74, 8, 4), INK, null);
      })), auf);
      // laufendes Band
      c.save(); c.globalAlpha *= clamp(auf, 0, 1); c.beginPath(); for (let k = 0; k < 13; k++) { const x = 122 + (k * 31 + band * 330) % 384; c.moveTo(x, -102); c.lineTo(x - 5, -95); } strich(c, 4, "#7e8cb8"); c.restore();
      // Hinter dem Gegner warten Ball und Brot
      if (auf > 0.05) { at(c, mix(20, 204, band), y0 - 25, 0, auf, () => drawBall(c, s.skin, 0, 0, 25, 0.4)); }
      // Gegner sitzt auf dem Band
      const geg = hopp(s, 1 - s.i, 0.08, 0.26, { x: mix(150, SX, band), y: y0 - 66 - ruck * 14, r: 62 }), stau = 1 + ruck * 0.12;
      at(c, geg.x, geg.y, geg.da ? Math.sin(t * 20) * 0.04 * (1 - band) : geg.rot, stau, () => {
        drawHead(c, s.gegner, 0, 0, geg.r, { dir: 1, mood: "sad", look: 0, t });
        // Aufkleber mit Strichcode klatscht auf die Stirn
        const kl = clamp(p / 0.07, 0, 1); if (p > 0 && geg.k > 0.5) at(c, 4, -36, -0.12, mix(2.2, 1, kl), () => blit(c, layer("ek-code", -48, -34, 48, 34, q => { shape(q, box(-41, -26, 82, 52, 6), "#fff", INK, 5); q.fillStyle = INK; let x = -32; for (const w of [4, 2, 6, 3, 2, 5, 2, 4, 6, 2]) { q.fillRect(x, -18, w, 30); x += w + 3.1; } q.fillRect(-32, 15, 64, 3); })));
      }, 2 - stau);
      if (!geg.da) schuh(c, geg.x, geg.y + geg.r + 14, geg.rot, gegenfarbe(s), 0.85); else schuh(c, geg.x + 62, y0 - 3, -0.1, gegenfarbe(s), 0.85);
      // Scannerbügel mit rotem Lichtfächer
      const licht = smooth((t - 0.62) / 0.08) * (1 - smooth((t - 1.0) / 0.1));
      if (licht > 0.02) { c.save(); c.globalAlpha *= 0.55 * licht; c.fillStyle = "#ff3b30"; const h = a.calm ? 0 : Math.sin((t - 0.62) * 14) * 26; c.beginPath(); c.moveTo(456, -196); c.lineTo(geg.x - 58, geg.y - 30 + h); c.lineTo(geg.x - 58, geg.y + 2 + h); c.closePath(); c.fill(); c.restore(); }
      at(c, 0, 0, 0, 1, () => { rohr(c, q => { q.moveTo(478, -104); q.lineTo(478, -186); }, 10, "#c3cde0"); shape(c, box(450, -216, 50, 38, 9), "#56658a", INK, 5); shape(c, box(444, -208, 12, 22, 4), p > 0 ? "#7dff8f" : "#ff3b30", INK, 4); }, auf);
      if (p > 0 && p < 0.5) { c.save(); c.globalAlpha *= 1 - smooth((p - 0.35) / 0.15); c.beginPath(); for (const w of [-2.1, -1.57, -1.04]) { const r0 = 18, r1 = 18 + 30 * eo(p / 0.12); c.moveTo(475 + Math.cos(w) * r0, -222 + Math.sin(w) * r0); c.lineTo(475 + Math.cos(w) * r1, -222 + Math.sin(w) * r1); } strich(c, 15, INK); strich(c, 7, COL.gold); c.restore(); }
      // Schütze: Hand an der Kasse
      if (sch.da) { rohr(c, q => { q.moveTo(sch.x + 40, sch.y + 40); q.quadraticCurveTo(624, -130, 636, -150 + druck); }, 10, "#fff"); handschuh(c, 636, -150 + druck); } else kopf();
      // Kassenzettel: schießt aus der Kasse, im Bogen über den Wagen und in Schlaufen übers Feld
      const lang = eo((p - 0.02) / 0.42) * aus(s, 0.14); if (p > 0.02 && lang > 0.12) {
        const w = [[690, -140], [694, -210], [726, -268], [790, -286], [860, -250], [910, -190], [980, -190], [1030, -240], [1000, -290], [950, -260], [980, -190], [1050, -110], [1080, -40], [1150, -20], [1230, -34], [1330, -14]], n = lang * (w.length - 1), z = [];
        for (let k = 0; k <= Math.floor(n); k++) z.push([w[k][0], w[k][1] + (a.calm ? 0 : Math.sin(t * 12 + k) * 4 * Math.min(1, k / 3))]); const q = Math.floor(n), r = n - q; if (r > 0.02 && w[q + 1]) z.push([mix(w[q][0], w[q + 1][0], r), mix(w[q][1], w[q + 1][1], r)]); if (z.length > 1) zettel(c, z, 34);
      }
    });
  },
};
