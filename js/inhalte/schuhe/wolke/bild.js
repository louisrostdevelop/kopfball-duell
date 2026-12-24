// Schlafwolke: Wolkenschuh aus dicken Bauschen, aus dem Schaft ragt eine Schlafmütze; der Bommel pendelt, die Schnarchblase platzt
import { INK, TAU, ell, ovalPfad, schuhBallen, schuhBogen, schuhForm, schuhJeder, schuhRand, schuhStrich, shape, star } from "../../zeichnen.js";

const GOLD = "#ffcb2e", SCHATTEN = "#a5c2ff", LILA = "#8b74f7";
// Bauschen [x, y, r]: zwei an der Ferse, einer auf dem Rist, die Kappe; nur die oberen (ab dem vierten) heben sich beim Atmen
const WOLKE = [[-0.86, 0.25, 0.41], [-0.1, 0.22, 0.46], [0.62, 0.24, 0.44], [-0.72, -0.22, 0.38], [0.1, -0.06, 0.5], [0.68, 0.02, 0.48], [1.36, 0.1, 0.57]];
const SOHLE = schuhForm([-1.12, 0.54], [1.6, 0.54], [1.94, 0.52, 1.88, 0.72], [1.76, 0.92, 1.5, 0.92], [0.12, 0.92],
  [0.04, 0.84, -0.1, 0.84], [-0.24, 0.84, -0.32, 0.92], [-0.9, 0.92], [-1.2, 0.9, -1.12, 0.54]);
const schaftVorn = c => { c.moveTo(-0.84, -0.5); c.quadraticCurveTo(-0.18, -0.16, 0.48, -0.5); };
/** Spitze der Mütze, w = Ausschlag */
const zipfel = w => [-1.2 + w * 0.6, -0.98 - w * 0.3];
const muetze = w => {
  const [x, y] = zipfel(w);
  return schuhForm([0.14, -0.38], [0.24, -1.18, -0.24, -1.42], [-0.7, -1.62, -1.24 + w * 0.4, -1.46, x - 0.1, y],
    [x + 0.12, y], [-0.94 + w * 0.3, -1.3, -0.62, -1.14, -0.56, -0.38]);
};

/** Schlafgesicht: Augenbögen, Wange, Stupsnase, kleiner Schnarchmund */
function gesicht(c, atem) {
  shape(c, () => { ovalPfad(c, 0.04, 0.38, 0.17, 0.11); ovalPfad(c, 1.34, 0.32, 0.13, 0.1); }, "#ff8fbc", null);
  schuhStrich(c, INK, 0.16, () => [0.2, 0.86].forEach(x => { c.moveTo(x + 0.24, 0.1); c.arc(x, 0.05, 0.24, 0.2, Math.PI - 0.2); }));
  shape(c, ell(0.62, 0.42, 0.1 + atem * 0.05, 0.06 + atem * 0.08), INK, null);
}
/** Schnarchblase an der Nase: wächst nach vorn oben über den Rand hinaus, platzt bei u = 0,84 */
function blase(u) { const g = 0.15 + 0.25 * Math.sin(Math.min(1, u / 0.84) * Math.PI / 2); return [1.48 + g * 0.95, 0.24 - g * 1.05, g]; }
function schnarchblase(c, u, lw) {
  const [x, y, g] = blase(u);
  if (u < 0.84) {
    shape(c, ell(x, y, g), "#5ccbff", INK, lw * 0.5);
    schuhStrich(c, "#fff", g * 0.2, () => c.arc(x, y, g * 0.62, 3.3, 4.4));
    return;
  }
  const k = (u - 0.84) / 0.16, innen = 0.2 + k * 0.18;
  schuhStrich(c, "#2fa8f0", 0.11 * (1 - k * 0.7), () => {
    for (let i = 0; i < 7; i++) {
      const cos = Math.cos(i * TAU / 7), sin = Math.sin(i * TAU / 7);
      c.moveTo(x + cos * innen, y + sin * innen); c.lineTo(x + cos * (innen + 0.12), y + sin * (innen + 0.12));
    }
  });
}

const STERN_UNTEN = star(-0.16, -0.74, 0.1, 0.19, 5, -1.4), STERN_OBEN = star(-0.42, -1.14, 0.08, 0.15, 5, -1.8);
const FLOCKE = [[-0.75, 0.12, 0.5], [0, -0.22, 0.68], [0.75, 0.1, 0.52]];

export default {
  umfang: [-1.87, -1.79, 2.44, 1.12],
  outline: ({ c }) => [() => SOHLE(c)],
  draw({ c }, zeit, lw) {
    const u = ((zeit ?? 1.2) % 2.4) / 2.4, atem = 0.5 - 0.5 * Math.cos(u * TAU), w = Math.sin(u * TAU) * 0.24;
    const muetzenForm = muetze(w), [x, y] = zipfel(w), bommel = ell(x, y + 0.18, 0.24);
    const kreise = WOLKE.map(([kx, ky, r], i) => (i > 2 ? [kx, ky - atem * 0.03, r + atem * 0.04] : [kx, ky, r]));
    shape(c, schuhBallen(kreise, lw * 1.2), "#fff", null);
    schuhRand(c, lw, () => { muetzenForm(c); ovalPfad(c, x, y + 0.18, 0.24); if (u < 0.84) ovalPfad(c, ...blase(u)); });
    // Die Bauschen quellen über die Sohle; gemeinsame Kontur, Licht von oben links
    shape(c, SOHLE, "#7a63f2", INK, lw * 0.8);
    shape(c, schuhBallen(kreise, lw * 0.55), INK, null); shape(c, schuhBallen(kreise), SCHATTEN, null);
    shape(c, schuhBallen(kreise.map(([kx, ky, r]) => [kx - 0.05, ky - 0.12, r - 0.1])), "#fff", null);
    // Schaft: dunkle Öffnung, darin steckt die Mütze, davor der Plüschrand
    shape(c, ell(-0.18, -0.5, 0.64, 0.18), "#3a3a9c", INK, lw);
    schuhStrich(c, INK, lw * 1.25, muetzenForm); shape(c, muetzenForm, LILA, null);
    schuhBogen(c, "#6a50dd", 0.16, 0.08, -0.4, 0.14, -1.06, -0.24, -1.3);
    shape(c, () => { STERN_UNTEN(c); STERN_OBEN(c); }, GOLD, null);
    schuhBogen(c, "#d3c8ff", 0.09, -0.86, -1.36, -0.62, -1.44, -0.38, -1.38);
    shape(c, bommel, GOLD, INK, lw * 0.7); shape(c, ell(x - 0.07, y + 0.1, 0.08), "#fff3b0", null);
    schuhStrich(c, INK, 0.25 + lw, schaftVorn); schuhStrich(c, "#ffdd85", 0.25, schaftVorn);
    gesicht(c, atem);
    schnarchblase(c, u, lw);
  },
  spur(c, pts, r) {
    schuhJeder(c, pts, 7, 0, (a, g, p) => {   // Wölkchen quillt auf und zerfällt in Tupfen
      c.globalAlpha *= p.k; c.translate(0, -5 - a * 7);
      const reif = r * (0.36 + Math.min(0.2, a)) * g, frei = Math.max(0, a - 0.6), weit = reif + frei * 34;
      const kreise = FLOCKE.map(([x, y, q]) => [x * weit, y * weit, q * reif * (1 - frei)]);
      shape(c, schuhBallen(kreise, 1.6), "#3446a0", null); shape(c, schuhBallen(kreise), SCHATTEN, null);
      shape(c, schuhBallen(kreise.map(([x, y, q]) => [x - 0.4, y - q * 0.25, q * 0.72])), "#fff", null);
    });
    schuhJeder(c, pts, 7, 4, (a, g, p) => {
      c.globalAlpha *= p.k; shape(c, star(-p.dir * a * 6, -8 - (p.id % 3) * 3 - a * 7, r * 0.24 * g, r * 0.46 * g, 5, -p.dir * a * 2), GOLD, "#3446a0", 2);
    });
  },
};
