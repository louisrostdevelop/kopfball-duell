// Hase: Plüschhase im Profil; ein Ohr steht, eines knickt um und wippt, Nase und Puschelschwanz zucken
import { INK, TAU, bei, clamp, ell, hash, box, schuhBallen, schuhBogen, schuhForm, schuhJeder, schuhLinien, schuhStrich, shape } from "../../zeichnen.js";

// Alles um diesen Faktor zum Boden hin verkleinert, damit der hohe Schuh auch im Shopbild ganz zu sehen ist
const KLEINER = 0.88;
/** Kreise rund um eine Ellipse: Plüsch */
const plusch = (x, y, rx, ry, n, r) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry, r]);
const BUND = plusch(-0.4, -0.5, 0.55, 0.17, 8, 0.19), SCHWANZ = plusch(0, 0, 0.17, 0.17, 6, 0.17), EINSTIEG = ell(-0.4, -0.52, 0.49, 0.18);
const FUTTER = schuhForm([-0.72, -0.44], [-0.36, -0.55, 0, -0.45], [-0.18, -0.34, -0.4, -0.34], [-0.62, -0.34, -0.72, -0.44]);
// Kopf vorn mit hoher Schnauze, dahinter der flache Rücken bis zum Einstieg
const LEIB = schuhForm([-0.62, 0.54], [-1.16, 0.54, -1.14, -0.1, -0.98, -0.5], [0.2, -0.42],
  [0.36, -0.66, 0.74, -0.78, 1.06, -0.68], [1.32, -0.62, 1.44, -0.44],
  [2.04, -0.62, 2.4, -0.04, 2.14, 0.3], [2.0, 0.5, 1.5, 0.55, 1.2, 0.54]);
const BAUCH = schuhForm([-0.62, 0.5], [-1.1, 0.48, -1.06, 0.02], [-0.8, 0.34, 0.2, 0.3], [1.1, 0.28, 1.5, 0.1], [1.56, 0.5]);
const SCHNAUZE = schuhForm([1.44, -0.44], [2.04, -0.62, 2.4, -0.04, 2.14, 0.3], [2.0, 0.52, 1.56, 0.48], [1.22, 0.32, 1.24, 0], [1.26, -0.32, 1.44, -0.44]);
// Weißer Rand um Bund, Leib, Nase und Sohle
const RAND = schuhForm([-0.62, 1.1], [-1.34, 1.1, -1.34, 0.4], [-1.34, -0.5], [-1.34, -1.08, -0.4, -1.08], [0.2, -1.08, 0.42, -0.86], [0.8, -1.02, 1.12, -0.92],
  [1.4, -0.84, 1.54, -0.7], [2.3, -0.78, 2.5, -0.14], [2.5, 0.34, 2.3, 0.5], [2.2, 0.8, 1.9, 0.92], [1.6, 1.1, 0.9, 1.1]);
// Weiche Sohle, vorn leicht hochgezogen
const SOHLE = schuhForm([-0.98, 0.44], [-0.6, 0.56, 0.8, 0.6, 1.3, 0.54], [1.6, 0.5, 1.78, 0.44],
  [2.0, 0.42, 1.98, 0.6, 1.84, 0.68], [1.56, 0.87, 1.2, 0.88, 0.9, 0.88], [-0.62, 0.88], [-1.02, 0.88, -1.18, 0.56, -0.98, 0.44]);
// Fellbüschel: Bögen auf Flanke und Rücken
const FELL = [[-0.62, 0.04], [0.3, -0.24]];

// Ohr um 0/0 (Wurzel), Spitze oben; das vordere besteht aus kurzem Schaft und derselben Form als umgeklappter Spitze
const OHR = schuhForm([-0.12, 0.06], [-0.3, -0.3, -0.24, -0.86, 0, -0.86], [0.24, -0.86, 0.3, -0.3, 0.12, 0.06], [0, 0.14, -0.12, 0.06]);
const OHRRAND = schuhForm([-0.3, 0.06], [-0.52, -0.36, -0.44, -1.09, 0, -1.09], [0.44, -1.09, 0.52, -0.36, 0.3, 0.06]);
const INNEN = schuhForm([-0.04, -0.12], [-0.16, -0.36, -0.12, -0.7, 0, -0.7], [0.12, -0.7, 0.16, -0.36, 0.04, -0.12]);
function malOhr(c, farbe, lw) { shape(c, OHR, farbe, INK, lw); shape(c, INNEN, "#f0508c", null); }
/** fn für jedes Ohrteil in dessen Lage aufrufen: hinten angelegt, vorn Schaft, dann Spitze */
const HINTEN = (c, t, fn) => bei(c, 0.3, -0.48, -0.66 + 0.14 * Math.sin(t * 8), 1.12, fn);
const SCHAFT = (c, t, fn) => bei(c, 0.84, -0.54, 0.05 * Math.sin(t * 8), 0.8, fn, 0.86);
const KNICK = (c, t, fn) => bei(c, 0.9, -1.09, 1.8 + 0.2 * Math.sin(t * 8 - 0.9), 0.98, fn);

function gesicht(c, t, lw) {
  if ((t + 1.3) % 2.4 < 0.13) schuhBogen(c, INK, lw * 0.65, 0.82, -0.2, 0.99, -0.04, 1.16, -0.2);
  else { shape(c, ell(0.99, -0.2, 0.19, 0.24), INK, null); shape(c, schuhBallen([[0.94, -0.29, 0.08], [1.05, -0.1, 0.035]]), "#fff", null); }
  shape(c, ell(0.86, 0.18, 0.17, 0.11), "rgba(255,60,125,.45)", null);
  // Zwei große Hasenzähne unter dem Maul, darüber die zuckende Nase
  shape(c, box(1.54, 0.1, 0.5, 0.36, 0.1), "#fff", INK, lw * 0.6); schuhStrich(c, INK, lw * 0.3, [[1.79, 0.16], [1.79, 0.42]]);
  schuhBogen(c, INK, lw * 0.65, 1.4, 0, 1.7, 0.24, 2.1, 0.02);
  const zuck = 0.035 * Math.sin(t * 17) * Math.max(0, Math.sin(t * 3.1 + 0.6));
  bei(c, 1.96, -0.27 + zuck, 0, 1 + zuck * 3, () => {
    shape(c, ell(0, 0, 0.23, 0.17), "#ff5f98", INK, lw * 0.55); shape(c, ell(-0.07, -0.06, 0.065, 0.045), "#fff", null);
  }, 1 - zuck * 3);
}
const KRAUT = schuhForm([0, 0.06], [-0.44, -0.14, -0.42, -0.5], [-0.24, -0.48, -0.15, -0.34], [-0.16, -0.6, 0, -0.72],
  [0.16, -0.6, 0.15, -0.34], [0.24, -0.48, 0.42, -0.5], [0.44, -0.14, 0, 0.06]);
/** Möhre um 0/0 (Spitze unten), Höhe H ohne Kraut */
function moehre(c, H, lw) {
  bei(c, 0, -H * 0.88, 0, H, () => shape(c, KRAUT, "#4fcb50", INK, lw / H));
  const form = [[0, 0], [-0.2, -0.2, -0.42, -0.62, -0.3, -0.86], [0, -1.08, 0.3, -0.86], [0.42, -0.62, 0.2, -0.2, 0, 0]].map(p => p.map(v => v * H));
  shape(c, schuhForm(...form), "#ff8a1f", INK, lw); shape(c, ell(-H * 0.13, -H * 0.68, H * 0.06, H * 0.14, 0.2), "#ffc27a", null);
}

export default {
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, zeit, lw) {
    const c = s.c, t = zeit ?? 0.6, wackel = 0.09 * Math.sin(t * 11) * (0.4 + 0.6 * Math.max(0, Math.sin(t * 2.4)));
    c.save(); c.translate(0.05, 0.12); c.scale(KLEINER, KLEINER);
    shape(c, RAND, "#fff", null);
    for (const ohr of [HINTEN, SCHAFT, KNICK]) ohr(c, t, () => shape(c, OHRRAND, "#fff", null)); // weißer Rand wandert mit
    bei(c, -1.03, 0.14 + wackel, wackel * 3, 1, () => {
      shape(c, ell(0, 0, 0.32 + lw * 1.35), "#fff", null); shape(c, schuhBallen(SCHWANZ, lw * 0.65), INK, null); shape(c, schuhBallen(SCHWANZ), "#fff", null);
    });
    HINTEN(c, t, () => malOhr(c, "#ffb3d0", lw)); SCHAFT(c, t, () => shape(c, OHR, "#ffb9d4", INK, lw));
    shape(c, SOHLE, "#b5307a", INK, lw);
    shape(c, LEIB, "#ffb9d4", null); shape(c, BAUCH, "#ff96bf", null);
    shape(c, SCHNAUZE, "#fff", null); schuhBogen(c, "#fff", 0.09, 0.6, -0.52, 0.76, -0.6, 0.9, -0.59);
    schuhStrich(c, "#fff0f6", 0.075, () => {
      for (const [x, y] of FELL) for (const d of [x, x + 0.17]) { c.moveTo(d, y); c.quadraticCurveTo(d + 0.03, y + 0.15, d + 0.17, y + 0.1); }
    });
    shape(c, LEIB, null, INK, lw);
    // Flauschkragen, darin tief und dunkel der Einstieg
    shape(c, schuhBallen(BUND, lw * 0.65), INK, null); shape(c, schuhBallen(BUND), "#fff6fa", null);
    shape(c, EINSTIEG, "#5c1040", null);
    shape(c, FUTTER, "#c23a78", null);
    // Vorderpfote vor Körper und Sohle
    shape(c, ell(0.42, 0.48, 0.42, 0.25), "#fff", INK, lw * 0.8); schuhLinien(c, INK, lw * 0.4, [[0.5, 0.46, 0.52, 0.6], [0.67, 0.46, 0.69, 0.6]]);
    gesicht(c, t, lw); KNICK(c, t, () => malOhr(c, "#ffd0e2", lw));
    c.restore();
  },
  spur(c, pts, r) {
    // Möhren ploppen aus der Erde
    schuhJeder(c, pts, 7, 0, (a, g, p) => {
      const h = hash(p.id); shape(c, ell(0, 0, r * 0.3 * g, r * 0.09), "rgba(110,64,30,.75)", null);
      bei(c, 0, r * 0.04 - r * 0.3 * Math.sin(clamp(a / 0.6, 0, 1) * Math.PI), (h - 0.5) * 0.7, 1, () => moehre(c, r * (0.8 + h * 0.2) * g, r * 0.09 * g));
    });
  },
};
