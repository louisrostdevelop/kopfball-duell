// Marienkäfer-Gummistiefel: hoher roter Schaft mit Punkten, die Kappe ist ein Käferkopf; er blinzelt, schwirrt mit den Flügeln und hüpft dabei
import { INK, bei, blinzeln, ell, hash, ovalPfad, schuhBallen, schuhBogen, schuhForm, schuhRand, schuhStrich, shape } from "../../zeichnen.js";

const ROT = "#f0303a", HELLROT = "#ff6a5e", TIEFROT = "#b5122f", KAEFER = "#33254f", CREME = "#fff0d6";
const STIEFEL = schuhForm([-1.02, -1.2], [-0.92, -0.5, -1.02, -0.1], [-1.18, 0.3, -1.06, 0.66], [1.5, 0.66], [1.6, -0.4, 0.98, -0.42],
  [0.66, -0.36, 0.42, -0.36], [0.1, -0.5, 0.16, -1.2]);
// Schatten ohne Beschneiden (teuer): ihre Außenkanten liegen unter der Kontur
const SCHAFT_SCHATTEN = schuhForm([0.14, -1.0], [-0.1, -1.0], [-0.12, -0.24, 0.4, -0.12], [0.8, 0, 0.98, -0.42],
  [0.66, -0.36, 0.42, -0.36], [0.1, -0.5, 0.14, -1.0]);
const FUSS_SCHATTEN = schuhForm([-1.12, 0.36], [0.2, 0.52, 1.5, 0.3], [1.5, 0.66], [-1.06, 0.66]);
/** Ovale [x, y, a, b] in einem Pfad */
const ovale = (...l) => c => l.forEach(o => ovalPfad(c, ...o));
const KOPF = ell(1.24, 0.02, 0.64, 0.6), OEFFNUNG = ell(-0.43, -1.2, 0.62, 0.19);
const BUND = schuhForm([-1.1, -1.22], [-1.06, -0.84], [-0.43, -0.62, 0.2, -0.84], [0.24, -1.22]);
const SOHLE = schuhForm([-1.1, 0.5], [0.2, 0.56, 1.5, 0.5], [1.9, 0.42, 1.92, 0.52], [1.88, 0.86, 1.54, 0.88], [0.24, 0.88],
  [0.14, 0.76], [-0.22, 0.76], [-0.3, 0.9], [-0.94, 0.9], [-1.18, 0.88, -1.1, 0.5]);
const PUNKTE = [[-0.62, -0.4, 0.2], [-0.08, -0.3, 0.17], [-0.62, 0.16, 0.22], [0.08, 0.24, 0.19], [0.4, -0.12, 0.13]];
const FLUEGEL = schuhForm([0, 0], [-0.3, -0.62, -0.72, -0.56], [-1.0, -0.44, -0.78, -0.12], [-0.5, 0.16, 0, 0]);
/** Fühler vom Kopf aus: [Ansatz x, y, Bogen x, y, Spitze x, y]; w = Ausschlag */
const fuehler = w => [[1.02, -0.5, 1.0, -0.86, 0.76 + w, -0.98], [1.42, -0.5, 1.46, -0.86, 1.74 + w, -0.96 + w * 0.4]];

const KANTE = "#12347e", WASSER = "#62d2ff";
/** Tropfen im Bogen: weit = Weite, hoch = Scheitelhöhe, u = Flugzeit 0..1 */
function tropfen(c, weit, hoch, u, g) {
  if (u >= 1) return;
  bei(c, weit * u, -4 * hoch * u * (1 - u), Math.atan2(4 * hoch * (2 * u - 1), weit) - Math.PI / 2, g, () => {
    shape(c, schuhForm([0, -1.7], [1, -0.3, 0.9, 0.15], [0.8, 1, 0, 1], [-0.8, 1, -0.9, 0.15], [-1, -0.3, 0, -1.7]), WASSER, KANTE, 2 / g);
    shape(c, ell(-0.25, 0.1, 0.3), "#fff", null);
  });
}

export default {
  umfang: [-2.1, -1.7, 2.25, 1.09],
  outline: ({ c }) => [STIEFEL, BUND, SOHLE, ovale([1.24, 0.02, 0.64, 0.6], [-0.43, -1.2, 0.62, 0.19])].map(form => () => { c.beginPath(); form(c); }),
  draw({ c }, zeit, lw) {
    const t = zeit ?? 0;
    // Alle 2,4 s klappen für 0,8 s die Flügel auf und schwirren; der Stiefel duckt sich davor und streckt sich danach
    const u = (t % 2.4 - 0.9) / 0.8, an = u > 0 && u < 1 ? Math.min(1, u * 5, (1 - u) * 4) : 0;
    const feder = u > -0.2 && u < 1 ? Math.sin((u + 0.2) * Math.PI * 5) * 0.045 * (1 - u) : 0;
    const w = Math.sin(t * 4) * 0.07 + Math.sin(t * 16) * 0.07 * an, lid = blinzeln(t + 0.5, 2.4), fuehlerLage = fuehler(w);
    c.save(); c.translate(0, 0.88); c.scale(1 + feder, 1 - feder); c.translate(0, -0.88);
    if (an > 0.05) for (const [y, dreh, g] of [[-0.02, -0.5, 0.8], [-0.3, 0.1, 1]]) bei(c, -0.86, y, dreh + Math.sin(t * 38) * 0.22, an * g, () => {
      schuhRand(c, lw * 0.9, FLUEGEL); shape(c, FLUEGEL, "#c4efff", INK, lw * 0.7); schuhBogen(c, "#fff", 0.09, -0.28, -0.22, -0.46, -0.36, -0.68, -0.34);
    });
    const stiele = () => fuehlerLage.forEach(([x, y, bx, by, sx, sy]) => { c.moveTo(x, y); c.quadraticCurveTo(bx, by, sx, sy); });
    const kugeln = schuhBallen(fuehlerLage.map(l => [l[4], l[5], 0.13]));
    schuhStrich(c, "#fff", lw * 2.6, () => { kugeln(c); stiele(); });
    schuhStrich(c, INK, 0.15, stiele); schuhStrich(c, INK, lw * 1.1, kugeln); shape(c, kugeln, ROT, null);
    shape(c, STIEFEL, ROT, null); schuhBogen(c, HELLROT, 0.34, -0.62, -0.8, -0.56, -0.3, -0.7, 0.3);
    shape(c, SCHAFT_SCHATTEN, TIEFROT, null); shape(c, FUSS_SCHATTEN, TIEFROT, null);
    shape(c, ovale(...PUNKTE), KAEFER, null);
    schuhStrich(c, "#fff", 0.13, () => { c.moveTo(-0.84, -0.7); c.lineTo(-0.82, -0.26); c.moveTo(-0.86, -0.04); c.lineTo(-0.86, -0.03); });
    schuhStrich(c, INK, lw, STIEFEL);
    // Käferkopf mit Gesicht
    shape(c, KOPF, KAEFER, INK, lw); shape(c, ell(1.21, -0.06, 0.5, 0.44), "#4d3a75", null);
    schuhBogen(c, "rgba(255,255,255,.75)", 0.09, 0.78, -0.2, 0.86, -0.4, 1.06, -0.46);
    const augen = (x, y, a, b, farbe) => shape(c, ovale([1.04 + x, y, a, b * lid], [1.54 + x, y, a, b * lid]), farbe, null);
    if (lid < 0.3) for (const x of [1.04, 1.54]) schuhBogen(c, "#fff", 0.1, x - 0.16, -0.1, x, 0.06, x + 0.16, -0.1);
    else { augen(0, -0.08, 0.2, 0.25, "#fff"); augen(0.05, -0.05, 0.12, 0.16, INK); augen(0.01, -0.12, 0.05, 0.06, "#fff"); }
    shape(c, ovale([0.88, 0.24, 0.12, 0.08], [1.72, 0.22, 0.08, 0.08]), "#ff7f9a", null);
    schuhBogen(c, "#fff", 0.09, 1.14, 0.24, 1.32, 0.24 + 0.16 + an * 0.06, 1.5, 0.24);
    // Umgeschlagener Bund mit offenem Schaft
    shape(c, BUND, CREME, INK, lw);
    shape(c, OEFFNUNG, CREME, INK, lw * 0.7);
    shape(c, ell(-0.43, -1.19, 0.48, 0.11), "#7d0f2a", null);
    shape(c, SOHLE, CREME, INK, lw * 0.85);
    c.restore();
  },
  spur(c, pts, r) {
    const lachen = [];
    for (const p of pts) {
      const u = p.age / 0.5; if (p.id % 3 || u >= 1) continue;
      const b = r * (0.5 + 0.3 * hash(p.id)) * Math.min(1, 0.5 + u * 3) * (1 - u * u) * Math.min(1, p.k); if (b > 2) lachen.push([p.x, p.y + 4, b]);
    }
    // Zusammenhängende Pfütze: flach gedrückte Kreise mit einer gemeinsamen Kontur
    const pfuetze = (plus, dy) => () => { for (const [x, y, b] of lachen) { const w = Math.max(0.5, b + plus); ovalPfad(c, x, y + dy, w, w * 0.32); } };
    if (lachen.length) { shape(c, pfuetze(0, 0), "#2f8fe8", KANTE, 3); shape(c, pfuetze(-2.2, -1), WASSER, null); }
    for (const p of pts) {
      const u = p.age / 0.5; if (p.id % 9 || u >= 1) continue;
      bei(c, p.x, p.y + 2, 0, 1, () => {
        c.globalAlpha *= p.k * Math.min(1, (1 - u) * 2.5);
        for (let i = -2; i < 3; i++) {
          const z = hash(p.id + i), hoch = [22, 13, 9][Math.abs(i)] + z * 6;
          bei(c, i * 4, 0, 0, 1, () => tropfen(c, i * 13 - p.dir * 4, hoch, u * 1.15 + z * 0.3, r * (0.17 + z * 0.08)));
        }
      });
    }
  },
};
