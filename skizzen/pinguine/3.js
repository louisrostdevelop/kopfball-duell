// 3 Gegen die Scheibe: die Rennpinguine rutschen auf die Kamera zu und kleben platt am Bildschirm; das Küken kommt rückwärts, mit dem Po voran, und klebt am besten
import { INK, TAU, at, back, blit, clamp, einmal, ell, eo, feld, inside, layer, mix, rohr, shape, smooth, strich, aus } from "/skizzen/h.js";
import { BLAU, BLAU2, GELB, KUEKEN, TUCH, eis } from "./figur.js";
const ZU = [{ x: 205, y: -222, z: 0.5, r: -0.13 }, { x: 440, y: -216, z: 0.62, r: 0.1 }, { x: 905, y: -220, z: 0.74, r: 0.12 }], K = { x: 672, y: -218, z: 0.95 };
const fuesse = (c, y, w = 0) => { for (const f of [-1, 1]) at(c, f * 44, y, f * 0.35 + w * f, 1, () => { shape(c, q => { q.moveTo(-15, -12); q.quadraticCurveTo(-36, 18, -25, 25); q.quadraticCurveTo(-14, 32, -10, 22); q.quadraticCurveTo(0, 36, 10, 22); q.quadraticCurveTo(17, 32, 26, 25); q.quadraticCurveTo(36, 16, 15, -12); q.closePath(); }, GELB, INK, 5); }); };
/** Von vorn auf dem Bauch heranrutschend (Kopf voran) */
const vorn = (c, n, t) => { const w = Math.sin(t * 22) * 0.12; for (const f of [-1, 1]) at(c, f * 52, 6, f * (0.35 + w), 1, () => shape(c, ell(f * 34, 0, 44, 15), BLAU2, INK, 5)); shape(c, ell(0, 4, 72, 52), BLAU, INK, 6); shape(c, ell(0, 30, 52, 24), "#fff", null); shape(c, ell(0, 14, 58, 26), TUCH[n], INK, 5); kopf(c, n, 0); };
const kopf = (c, n, p) => blit(c, layer("pg-k3" + n + p, -80, -100, 80, 50, k => {
  const h = ell(0, -24, p ? 66 : 54, p ? 54 : 52); shape(k, h, BLAU, null);
  inside(k, h, () => { k.fillStyle = "#fff"; k.beginPath(); k.ellipse(-24, -14, 32, 35, 0, 0, TAU); k.ellipse(24, -14, 32, 35, 0, 0, TAU); k.fill(); k.fillStyle = BLAU2; k.beginPath(); k.ellipse(-14, -70, 26, 7, -0.15, 0, TAU); k.fill(); }); shape(k, h, null, INK, 6);
  if (p) {   // platt: Schielaugen, Brille auf der Stirn, Schnabel und Backen breitgedrückt
    for (const f of [-1, 1]) { shape(k, ell(f * 23, -26, 20, 21), "#fff", INK, 5); shape(k, ell(f * 13, -22 + f * 4, 7), INK, null); shape(k, ell(f * 47, 0, 13, 10), "#ffb3bd", null); }
    k.beginPath(); k.moveTo(-58, -58); k.quadraticCurveTo(0, -74, 58, -58); strich(k, 15, INK); strich(k, 7, TUCH[n]);
    for (const f of [-1, 1]) at(k, f * 21, -66, f * 0.12, 1, () => { shape(k, ell(0, 0, 20, 13), "#ffe58a", INK, 5); shape(k, ell(-6, -4, 5, 3), "#fff", null); });
    shape(k, q => { q.moveTo(-36, 6); q.bezierCurveTo(-34, -12, -12, -8, 0, -8); q.bezierCurveTo(12, -8, 34, -12, 36, 6); q.bezierCurveTo(34, 24, 12, 22, 0, 18); q.bezierCurveTo(-12, 22, -34, 24, -36, 6); q.closePath(); }, GELB, INK, 5); shape(k, ell(0, 6, 17, 5), "#a83b2d", INK, 3.5);
  } else {
    k.beginPath(); k.moveTo(-52, -34); k.lineTo(52, -34); strich(k, 17, INK); strich(k, 8, TUCH[n]); for (const f of [-1, 1]) { shape(k, ell(f * 21, -32, 21, 19), "#ffe58a", INK, 5); shape(k, ell(f * 21 - 7, -39, 6, 5), "#fff", null); }
    shape(k, q => { q.moveTo(-18, -6); q.quadraticCurveTo(0, -22, 18, -6); q.quadraticCurveTo(8, 16, 0, 16); q.quadraticCurveTo(-8, 16, -18, -6); q.closePath(); }, GELB, INK, 5);
  }
}));
/** Platt an der Scheibe: Bauch als breiter Fladen, Flügel gespreizt */
const platt = (c, n) => blit(c, layer("pg-platt" + n, -145, -130, 145, 140, k => {
  for (const f of [-1, 1]) at(k, f * 66, -14, -f * 0.55, 1, () => { shape(k, ell(f * 34, 0, 42, 20), BLAU2, INK, 6); shape(k, ell(f * 38, 2, 27, 10), "#6f8fdc", null); });
  fuesse(k, 98); const l = ell(0, 40, 92, 66); shape(k, l, BLAU, INK, 6); shape(k, ell(0, 44, 74, 54), "#fff", null); shape(k, ell(0, 48, 52, 37), "#dfeafb", null); shape(k, ell(0, 48, 40, 27), "#fff", null);
  shape(k, ell(0, 0, 66, 21), TUCH[n], INK, 5); at(k, 0, -28, 0, 1, () => kopf(k, n, 1));
}));
/** Küken von hinten: Po an der Scheibe, Ring als Saugnapf, Blick über die Schulter; da = festgeklebt */
const po = (c, col, t, da, wink) => {
  const w = da ? 1 : 0.8;
  at(c, 62, -48, 0.75 + wink * 0.35, 1, () => shape(c, ell(0, -34, 14, 40), "#7f98c6", INK, 6)); at(c, -60, -34, -2.1, 1, () => shape(c, ell(0, -26, 13, 34), "#7f98c6", INK, 6));
  shape(c, ell(0, -64, 56, 60), KUEKEN, INK, 6);
  c.beginPath(); for (const x of [-10, 0, 10]) { c.moveTo(x * 0.5, -122); c.quadraticCurveTo(x * 0.6, -132, x * 1.5, -138); } strich(c, 5, INK);
  inside(c, ell(0, -64, 53, 57), () => { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(4, -74, 21, 25, 0, 0, TAU); c.ellipse(38, -74, 21, 25, 0, 0, TAU); c.fill(); });
  if (da) { c.beginPath(); for (const x of [6, 38]) { c.moveTo(x - 10, -76); c.quadraticCurveTo(x, -92, x + 10, -76); } strich(c, 6.5, INK); } else for (const x of [6, 38]) shape(c, ell(x, -80, 7, 9), INK, null);
  shape(c, q => { q.moveTo(12, -66); q.quadraticCurveTo(26, -78, 38, -66); q.quadraticCurveTo(34, -48, 25, -48); q.quadraticCurveTo(16, -50, 12, -66); q.closePath(); }, GELB, INK, 5); shape(c, ell(-6, -62, 8, 6), "#ff9fb0", null); shape(c, ell(49, -62, 6, 6), "#ff9fb0", null);
  fuesse(c, 96, Math.sin(t * 20) * 0.2);
  // Ring rundum, darin der Po
  c.lineCap = "butt"; c.beginPath(); c.arc(0, 46, 60, 0, TAU); strich(c, 40, INK); strich(c, 29, "#fff"); for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(0, 46, 60, k / 6 * TAU, k / 6 * TAU + 0.52); strich(c, 29, col); } c.lineCap = "round"; c.beginPath(); c.arc(0, 46, 66, 3.6, 4.5); strich(c, 6, "rgba(255,255,255,.85)");
  c.save(); c.translate(0, 47); c.scale(w * 0.8, w * 0.8); shape(c, ell(0, 0, 58, 54), KUEKEN, INK, 5); for (const f of [-1, 1]) shape(c, ell(f * 25, 10, 27, 32), "#b9cbea", null); c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(3, 22, 0, 42); strich(c, 5, INK);
  at(c, 0, -10, Math.sin(t * 22) * 0.35, 1, () => shape(c, q => { q.moveTo(-15, 8); q.quadraticCurveTo(-10, -28, 0, -32); q.quadraticCurveTo(10, -28, 15, 8); q.quadraticCurveTo(0, 18, -15, 8); q.closePath(); }, "#7f98c6", INK, 5)); c.restore();
};
/** Atemwolke auf dem Glas */
const hauch = (c, k) => { c.save(); c.globalAlpha *= 0.42 * k; c.fillStyle = "#e6f6ff"; c.beginPath(); c.ellipse(0, 0, 150 * k, 116 * k, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = "#fff"; c.stroke(); c.restore(); };
/** Spiegelstreifen vor der Figur: hier ist eine Scheibe */
const glas = (c, k) => inside(c, ell(0, 0, 150 * k, 116 * k), () => { c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); for (const [x, b] of [[-96, 34], [-48, 13]]) { c.moveTo(x - 60, 130); c.lineTo(x + 60, -130); c.lineTo(x + 60 + b, -130); c.lineTo(x - 60 + b, 130); } c.fill(); });
export default {
  dur: 1.6, still: 1.14, hoch: 376, react: { opp: ["zuck", 0.5] },
  start(s, a) { a.shake(8); },
  back(c, s) { feld(c, s, () => eis(c, -110, mix(-110, 1080, eo(s.t / 0.3)), aus(s, 0.2))); },
  front(c, s, a) {
    const t = s.t;
    ZU.forEach((p, k) => einmal(s, "zu" + k, p.z, () => a.shake(13))); einmal(s, "zuK", K.z, () => a.shake(20));
    const nass = e => 1 + 0.2 * Math.exp(-e * 12) * Math.cos(e * 30);   // Klatsch: erst breit, dann zurück
    feld(c, s, () => {
      ZU.forEach((p, n) => {
        const e = t - p.z; if (e < -0.36) return;
        if (e < 0) { const q = 1 + e / 0.36, g = 0.22 + 0.9 * q ** 2.4; at(c, mix(-20, p.x, q), mix(-26, p.y, q ** 2.2), Math.sin(t * 16 + n) * 0.12, g, () => vorn(c, n, t)); return; }
        // quietschend abwärts: ruckweise, am Schluss ganz weg
        const ab = Math.max(0, e - 0.25) * 26 + smooth((t - 1.32 - n * 0.03) / 0.22) * 420, w = nass(e), ruck = a.calm ? 0 : Math.sin(t * 40) * 1.5 * smooth(e * 4);
        c.save(); c.globalAlpha *= 1 - smooth((t - 1.42) / 0.14); at(c, p.x, p.y - 6, 0, 1, () => hauch(c, eo(e / 0.2))); at(c, p.x + ruck, p.y + ab, p.r, w * 1.1, () => platt(c, n), (2 - w) * 0.84); at(c, p.x, p.y, 0, 1, () => glas(c, eo(e / 0.2))); c.restore();
      });
      const e = t - K.z;
      if (e > -0.42) {
        if (e < 0) { const q = 1 + e / 0.42; at(c, mix(-20, K.x, q), mix(-30, K.y, q ** 2) - Math.sin(q * Math.PI) * 30, (1 - q) * -9, 0.2 + 0.95 * q ** 2.4, () => po(c, s.col, t, false, 0)); }
        else {
          const w = 1 + 0.26 * Math.exp(-e * 11) * Math.cos(e * 28), weg = smooth((t - 1.48) / 0.12);
          if (weg < 0.99) at(c, K.x, K.y, 0, 1 - weg, () => {
            hauch(c, eo(e / 0.2)); if (e < 0.22) { c.save(); c.globalAlpha *= 1 - e / 0.22; c.beginPath(); for (let k = 0; k < 10; k++) { const v = k / 10 * TAU + 0.3; c.moveTo(Math.cos(v) * (125 + e * 100), Math.sin(v) * (110 + e * 70)); c.lineTo(Math.cos(v) * (150 + e * 160), Math.sin(v) * (128 + e * 90)); } strich(c, 14, INK); strich(c, 7, "#fff"); c.restore(); }
            c.save(); c.scale(w * 1.04, (2 - w) * 0.88); po(c, s.col, a.calm ? 0 : t, true, a.calm ? 0 : Math.sin(t * 16)); c.restore(); glas(c, eo(e / 0.2));
          });
        }
      }
    });
  },
};
export const react = { zuck: (p, r, k, e) => ({ mood: "sad", dy: -Math.max(0, Math.sin(Math.min(1, k * 5) * Math.PI)) * 16 * e, rot: -p.dir * 0.1 * e }) };
