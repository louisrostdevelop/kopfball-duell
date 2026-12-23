// Vulkanstiefel: der Schaft ist ein offener Krater, Lava läuft über den Spann, blubbert und bricht aus. Spur: Lavatropfen, die zu Stein abkühlen
import { INK, bei, clamp, ell, hash, mischeRgb, mix, schuhBallen, schuhFarben, schuhForm, schuhJeder, schuhLinien, schuhStrich, shape } from "../../zeichnen.js";

const ORANGE = "#ff9420", GLUT = "#ff4a16", GELB = "#ffe25a", KERN = "#fff6b8", DUNKELROT = "#b3200f", KANTE = "#6d5796";
// Felsstiefel: gerader Schaft mit wulstigem Kraterrand, Knick am Spann, runde Kappe
const STIEFEL = schuhForm([-1.06, 0.6], [-0.98, -0.1], [-1, -0.5], [-1.2, -0.68, -1.14, -0.92],
  [0.22, -0.92], [0.3, -0.7, 0.14, -0.52], [0.22, -0.3, 0.66, -0.26], [1.1, -0.26], [1.9, -0.26, 1.86, 0.6]);
const WULST = ell(-0.46, -0.96, 0.74, 0.32), KRATER = ell(-0.46, -0.99, 0.57, 0.22), MITTE = [-0.46, -1];
const KAPPE = schuhForm([1.18, 0.6], [1.1, 0.1, 1.32, -0.24], [1.89, -0.13, 1.86, 0.6]);
// Weißer Rand um Stiefel, Krater und Sohle
const RAND = schuhForm([-1.2, 1.08], [-1.42, 1.08, -1.4, 0.8], [-1.38, 0.46], [-1.22, 0.3], [-1.24, -0.44], [-1.48, -0.7, -1.42, -1.04],
  [-1.2, -1.5, -0.46, -1.5], [0.3, -1.5, 0.5, -1.04], [0.54, -0.8, 0.44, -0.56], [0.56, -0.5, 0.9, -0.48], [2.1, -0.6, 2.1, 0.42], [2.18, 0.6], [2.14, 0.9], [2.1, 1.08, 1.9, 1.08]);
const FELSEN = [schuhForm([-1.01, -0.54], [-0.76, -0.46], [-0.72, -0.12], [-0.98, 0]), schuhForm([1.5, -0.2], [1.62, 0.02], [1.84, 0.2], [1.8, -0.06, 1.5, -0.2])];
const SOHLE = schuhForm([-1.18, 0.56], [-1.1, 0.46], [1.78, 0.46], [1.92, 0.6], [1.86, 0.88], [-1.13, 0.88]);
const FUGEN = [[-0.41, 0.52, -0.36, 0.84], [0.36, 0.52, 0.4, 0.84], [1.18, 0.52, 1.14, 0.84]];
const RISSE = c => [[[-1.02, 0.12], [-0.7, -0.02], [-0.46, 0.16], [-0.1, 0.06], [0.12, 0.24]], [[-0.46, 0.16], [-0.52, 0.5]], [[-0.7, -0.02], [-0.62, -0.4]], [[1.3, 0.3], [1.5, 0.14], [1.74, 0.3]]]
  .forEach(ast => ast.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))));
/** Lavastrom: läuft vorn über den Kraterrand, folgt dem Spann und endet in drei Zungen; w lässt die Enden atmen */
const strom = w => schuhForm([-0.3, -0.9], [-0.14, -0.84, 0.02, -0.92], [0.42, -0.8, 0.3, -0.56], [0.36, -0.4, 0.7, -0.38],
  [1.2, -0.4, 1.26, -0.12], [1.3, 0.16 + w, 1.12, 0.16 + w], [0.98, 0.16 + w, 0.94, 0],
  [0.86, -0.06, 0.8, 0.04], [0.78, 0.34 - w, 0.62, 0.34 - w], [0.44, 0.34 - w, 0.42, 0.02], [0.32, -0.12, 0.2, -0.12], [0.16, 0 + w, 0.02, -0.04 + w], [-0.1, -0.1 + w, -0.1, -0.42],
  [-0.18, -0.54, -0.26, -0.5], [-0.34, -0.26 + w, -0.46, -0.34 + w], [-0.56, -0.46 + w, -0.42, -0.6], [-0.3, -0.7, -0.3, -0.9]);
/** Heller Kern des Stroms: Punkt bei u = 0..1 */
const fluss = u => [mix(0.02, 0.06, u) + 0.96 * u * u, -0.78 + 0.86 * u - 0.28 * u * u];

/** Anteil 0..1 eines Moments, der alle 2,4 s bei ab beginnt, sonst 0 */
const moment = (t, ab, dauer) => { const u = (t % 2.4 - ab) / dauer; return u > 0 && u < 1 ? u : 0; };
/** Helle Rauchballen steigen aus dem Krater, wachsen und lösen sich auf: [x, y, Radius] */
const rauch = t => [0, 1, 2, 3]
  .map(i => { const u = (t * 0.4 + i / 4) % 1; return [-0.68 - 0.3 * u * u + 0.1 * Math.sin(u * 7), -1.2 - 0.55 * u, 0.2 * Math.sin((0.14 + u * 0.86) * Math.PI)]; })
  .filter(b => b[2] > 0.05);
/** Glühende Brocken im Bogen: [Tempo quer, Höhe, Größe, Verzögerung]; Tropfen mit Schweif gegen die Flugrichtung */
const FUNKEN = [[-0.8, 0.5, 0.11, 0.14], [-0.35, 0.86, 0.2, 0], [0.25, 0.66, 0.13, 0.22], [0.75, 0.9, 0.17, 0.06], [1.5, 0.62, 0.12, 0.02]];
const TROPFEN = schuhForm([-2.2, 0], [-0.7, -0.95, 0.1, -0.95], [1, -0.9, 1, 0], [1, 0.9, 0.1, 0.95], [-0.7, 0.95, -2.2, 0]);
function funken(c, u) {
  const jeder = fn => {
    for (const [quer, hoehe, groesse, ab] of FUNKEN) {
      const k = (u - ab) / (1 - ab), g = groesse * Math.min(1, k * 5, (1 - k) * 3.5); if (g < 0.02) continue;
      const winkel = Math.atan2(-hoehe * 3.2 * (1 - 2 * k), quer);
      bei(c, MITTE[0] + quer * k, MITTE[1] - 0.1 - hoehe * 3.2 * k * (1 - k), winkel, g * (0.7 + 0.3 * k), () => fn(g), g);
    }
  };
  jeder(g => shape(c, TROPFEN, null, DUNKELROT, 0.12 / g));   // erst alle Ränder, dann alle Füllungen: dicht beieinander bleiben sie ein Schwall
  jeder(() => { shape(c, TROPFEN, ORANGE, null); shape(c, ell(0.1, 0, 0.58), KERN, null); });
}
/** Tropfen an der mittleren Zunge: dehnt sich, reißt ab und fällt; alle 1,8 s */
function tropfen(c, t, lw) {
  const u = t % 1.8 / 1.8, zug = Math.min(1, u / 0.6), fall = clamp((u - 0.6) / 0.24, 0, 1), x = 0.62; if (u > 0.84) return;
  const y = 0.3 + 0.1 * zug * zug + 0.3 * fall * fall, g = 0.05 + 0.09 * zug, oben = fall ? y - g * 2.4 : 0.2;
  const form = schuhForm([x - 0.05, oben], [x - 0.04, y - g, x - g, y], [x - g, y + g * 1.2, x, y + g * 1.2], [x + g, y + g * 1.2, x + g, y],
    [x + 0.04, y - g, x + 0.05, oben]);
  shape(c, form, null, INK, lw * 0.9); shape(c, form, ORANGE, null); shape(c, ell(x - g * 0.2, y + g * 0.1, g * 0.45), KERN, null);
}
/** Farbe beim Abkühlen: hellgelb, orange, rot, Stein */
const STUFEN = [[255, 246, 184], [255, 148, 32], [201, 42, 28], [109, 87, 150]];
const kuehl = u => { const s = Math.min(2.999, u * 3.4), i = Math.floor(s); return mischeRgb(STUFEN[i], STUFEN[i + 1], s - i); };

export default {
  umfang: [-1.52, -2.22, 2.15, 1.07],
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, zeit, lw) {
    const t = zeit ?? 1, c = s.c, puls = 0.5 + 0.5 * Math.sin(t * 3.2), u = moment(t, 0.4, 1), aus = Math.sin(u * Math.PI), lava = strom(0.04 * Math.sin(t * 2.4)),
      blub = moment(t, 1.5, 0.7), ballen = rauch(t);
    shape(c, RAND, "#fff", null); shape(c, schuhBallen(ballen, lw * 1.6), "#fff", null);   // weißer Rand hinter dem Stiefel
    shape(c, STIEFEL, "#38275c", null);
    shape(c, KAPPE, "#5c4787", INK, lw * 0.7); FELSEN.forEach(f => shape(c, f, KANTE, null));
    for (const [farbe, breite] of [[GLUT, 0.17], [puls > 0.5 ? KERN : GELB, 0.07]]) schuhStrich(c, farbe, breite, RISSE);
    shape(c, STIEFEL, null, INK, lw);
    // Rauch steigt hinter dem Kraterrand auf, davor liegt der offene Rand mit glühendem See, darin eine Blase, die anschwillt und platzt
    shape(c, schuhBallen(ballen, lw * 0.5), INK, null); shape(c, schuhBallen(ballen), schuhFarben(c, -1.65, -1.2, "#fff", "#ffc9a0"), null);
    shape(c, WULST, "#5c4787", INK, lw * 0.9); shape(c, KRATER, schuhFarben(c, -1.2, -0.8, GLUT, ORANGE, KERN), DUNKELROT, lw * 0.4);
    if (blub) shape(c, ell(-0.6, -1, 0.22 * Math.sin(Math.min(1, blub * 1.1) * Math.PI / 2), 0.3 * blub), KERN, DUNKELROT, lw * 0.5);
    if (aus) shape(c, schuhForm([-0.84, -0.88], [-0.62, -0.9, -0.8, -0.96 - 0.5 * aus, -0.46, -0.96 - 0.5 * aus],
      [-0.12, -0.96 - 0.5 * aus, -0.3, -0.9, -0.08, -0.88], [-0.46, -0.74, -0.84, -0.88]), GELB, DUNKELROT, 0.09);
    shape(c, lava, schuhFarben(c, -0.86, 0.3, GELB, ORANGE, GLUT), INK, lw * 0.85);
    schuhStrich(c, GELB, 0.16, () => { for (let i = 0; i <= 8; i++) c.lineTo(...fluss(i / 8)); });
    shape(c, schuhBallen([0, 1, 2].map(i => { const v = (t * 0.45 + i / 3) % 1; return [...fluss(v), 0.09 * Math.sin(v * Math.PI)]; })), "#fff", null);   // Glut treibt hinab
    if (u) funken(c, u);
    // Sohle: Basaltbrocken, dazwischen glühen die Fugen
    shape(c, SOHLE, "#4d3a78", INK, lw * 0.9);
    schuhLinien(c, INK, 0.27, FUGEN); schuhLinien(c, puls > 0.5 ? KERN : GELB, 0.13, FUGEN);
    schuhLinien(c, "#8f7bbd", 0.09, [[-1, 0.6, -0.74, 0.58], [-0.2, 0.59, 0.06, 0.57], [0.6, 0.59, 0.82, 0.57], [1.42, 0.59, 1.6, 0.57]]);
    tropfen(c, t, lw);
  },
  spur(c, pts, r) {
    schuhJeder(c, pts, 3, 0, (a, g, p) => {
      const h = r * (0.2 + 0.16 * hash(p.id)) * g; c.translate(0, -h * 0.7); shape(c, ell(0, 0, h * 1.4, h), kuehl(a), INK, r * 0.14);
      if (a < 0.6) shape(c, ell(-h * 0.4, -h * 0.35, h * 0.45, h * 0.2), "#fffbe0", null);
    });
    schuhJeder(c, pts, 7, 0, (a, g, p) => { if (a < 0.7) shape(c, ell(-p.dir * a * 9, -6 - Math.sin(a / 0.7 * Math.PI) * r * 0.6, 3 * (1 - a * 0.8) * g), GELB, DUNKELROT, 1.4); });
  },
};
