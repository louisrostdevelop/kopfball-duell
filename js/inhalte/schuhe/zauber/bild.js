// Zauber: Schnabelschuh mit Gesicht und Spitzhut; der Hut klappt nach hinten auf, zwei Sterne springen aus der Öffnung
import { INK, TAU, bei, ell, eo, hash, mix, schuhBallen, schuhBogen, schuhForm, schuhJeder, schuhLinien, shape, smooth, star } from "../../zeichnen.js";

// Alles um diesen Faktor zum Boden hin verkleinert, damit der hohe Schuh auch im Shopbild ganz zu sehen ist
const KLEINER = 0.88;
const GOLD = "#ffd23f", HELL = "#ffe14d", RUNDE = 2.4;
// Die Schnabelspitze rollt sich vor dem Gesicht hoch, ihr Ende zeigt zurück
const LEIB = schuhForm([-0.96, 0.5], [-1.12, 0.24, -1.0, -0.1, -1.08, -0.5], [-0.14, -0.5], [0.1, -0.42, 0.5, -0.42], [0.86, -0.4, 1.08, -0.22],
  [1.4, 0.02, 1.76, -0.6, 1.34, -0.7], [1.2, -0.72, 1.24, -0.94, 1.38, -0.94], [2.3, -0.92, 2.2, 0.5, 0.9, 0.6]);
const BAUCH = schuhForm([-0.96, 0.46], [-1.02, 0.08], [-0.2, 0.4, 0.7, 0.32], [1.5, 0.26, 1.9, -0.36], [1.84, 0.46, 0.9, 0.6]);
const BAENDER = [[1.3, -0.12, 1.62, 0.22], [1.56, -0.4, 1.96, -0.36]];
// Sohle mit geschwungenem Absatz, läuft unter der Spitze dünn aus
const SOHLE = schuhForm([-1.02, 0.4], [-0.94, 0.8], [-0.92, 0.92, -0.8, 0.92], [-0.6, 0.92], [-0.48, 0.92, -0.45, 0.8],
  [-0.38, 0.72, -0.12, 0.74], [0.2, 0.76, 0.3, 0.9, 0.8, 0.9], [1.5, 0.88, 1.74, 0.24], [1.3, 0.54, 0.8, 0.52], [0, 0.52, -1.02, 0.4]);
// Weißer Rand um Einstieg, Leib, Absatz und Sohle
const RAND = schuhForm([-0.62, -0.92], [-1.42, -0.92, -1.42, -0.5], [-1.42, -0.14, -1.24, -0.04], [-1.26, 0.4], [-1.16, 0.88],
  [-1.12, 1.13, -0.84, 1.13], [-0.6, 1.13], [-0.4, 1.12, -0.3, 0.96], [0.1, 0.96, 0.3, 1.1, 0.8, 1.1], [1.7, 1.08, 1.94, 0.3],
  [2.6, -0.6, 1.9, -1.16, 1.38, -1.16], [1.0, -1.1, 1.0, -0.76], [0.8, -0.62, 0.16, -0.62], [0.2, -0.92, -0.62, -0.92]);
const KRAGEN = schuhForm([-1.18, -0.52], [-1.2, -0.3, -1.04, -0.28], [-0.88, 0.16], [-0.7, -0.24, -0.6, -0.24], [-0.36, 0.16],
  [-0.26, -0.26, -0.06, -0.3], [-0.06, -0.52]);
const EINSTIEG = ell(-0.62, -0.53, 0.57, 0.16), SCHLUND = ell(-0.62, -0.51, 0.4, 0.075), SCHELLE = [1.2, -0.76];
// Hut um 0/0 (Mitte der Krempe), Spitze oben
const HUT = schuhForm([-0.44, 0.02], [-0.26, -0.4, -0.12, -0.84], [0.24, -0.5, 0.44, 0.02]);
const HUTBAND = schuhForm([-0.4, -0.08], [-0.27, -0.36], [0.27, -0.36], [0.4, -0.08]), HUTSTERN = [-0.12, -0.84];
const HUTRAND = schuhForm([-0.82, 0], [-0.8, -0.3, -0.62, -0.3], [-0.44, -0.6, -0.36, -0.94], [-0.12, -1.3, 0.12, -0.94], [0.44, -0.6, 0.62, -0.3],
  [0.8, -0.3, 0.82, 0], [0.7, 0.36, 0, 0.36], [-0.7, 0.36, -0.82, 0]);
const STERNE = [[0.36, -1.1, HELL], [0.95, -1.05, "#7cf0ff"]];

/** Spitzhut; auf = 0 sitzt er, bei 1 schaut man von unten in die dunkle Öffnung */
function hut(c, auf, t, lw) {
  const stern = star(...HUTSTERN, 0.09, 0.19, 5, 0.2 * Math.sin(t * 4) - Math.PI / 2), hoch = 0.13 + 0.12 * auf;
  shape(c, HUT, "#62b2ff", null); shape(c, HUTBAND, GOLD, null); shape(c, HUT, null, INK, lw * 0.9);
  shape(c, ell(0, 0, 0.6, hoch), "#3f8cfa", INK, lw * 0.85);
  if (auf > 0.2) shape(c, ell(0, 0.02, 0.42, hoch * 0.6), "#2a1266", null);
  shape(c, stern, HELL, INK, lw * 1.2); shape(c, stern, HELL, null);
}
/** Große Augen unter dem Hut, schauen beim Aufklappen den Sternen nach */
function gesicht(c, auf, zu, lw) {
  const paar = (dx, y, rx, ry) => () => { for (const x of [0.32 + dx, 0.92 + dx]) { c.moveTo(x + rx, y); ell(x, y, rx, ry)(c); } };
  if (zu) for (const x of [0.32, 0.92]) schuhBogen(c, INK, lw * 0.7, x - 0.2, 0, x, 0.2, x + 0.2, 0);
  else {
    const dx = 0.06, y = 0.04 - 0.14 * auf;
    shape(c, paar(0, 0, 0.27, 0.29), "#fff", INK, lw * 0.6); shape(c, paar(dx, y, 0.155, 0.175), INK, null);
    shape(c, paar(dx - 0.06, y - 0.09, 0.07, 0.07), "#fff", null);
  }
  schuhBogen(c, INK, lw * 0.65, 0.48, 0.38, 0.62, 0.52 + 0.08 * auf, 0.76, 0.38);
}

export default {
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, zeit, lw) {
    const c = s.c, t = zeit ?? 1.9, u = t % RUNDE;
    const auf = smooth((u - 0.1) / 0.22) * smooth((1.1 - u) / 0.25);
    // Der Hut dreht um seine hintere Krempe, so bleibt er auch offen niedrig
    const amHut = fn => bei(c, mix(0.52, 0.16, auf), mix(-0.38, -0.6, auf), -0.12 - 0.95 * auf + 0.03 * Math.sin(t * 5), 1.12, fn);
    const anSchelle = fn => bei(c, ...SCHELLE, 0.5 * Math.sin(t * 7), 1, fn);
    c.save(); c.translate(0.05, 0.12); c.scale(KLEINER, KLEINER);
    shape(c, RAND, "#fff", null); amHut(() => shape(c, HUTRAND, "#fff", null)); anSchelle(() => shape(c, ell(0, 0.14, 0.38), "#fff", null));
    shape(c, SOHLE, "#ffb52b", INK, lw * 0.85);
    shape(c, LEIB, "#cd84ff", null); shape(c, BAUCH, "#b04dfa", null); schuhLinien(c, HELL, 0.2, BAENDER); shape(c, LEIB, null, INK, lw);
    shape(c, KRAGEN, GOLD, INK, lw * 0.8); shape(c, EINSTIEG, "#fff3c4", INK, lw * 0.8); shape(c, SCHLUND, "#5a1fa8", null);
    anSchelle(() => { shape(c, ell(0, 0.14, 0.17), GOLD, INK, lw * 0.8); schuhLinien(c, INK, lw * 0.4, [[0, 0.17, 0, 0.26]]); });
    gesicht(c, auf, u > 1.65 && u < 1.8, lw); amHut(() => hut(c, auf, t, lw));
    // Zwei große Sterne springen aus dem offenen Hut, ohne weißen Rand, damit nichts verklumpt
    STERNE.forEach(([dx, dy, farbe], i) => {
      const q = (u - 0.22 - i * 0.1) / 0.95; if (q <= 0 || q >= 1) return;
      const g = Math.min(1, q * 4, (1 - q) * 6), k = eo(q * 1.8);
      const f = star(0.3 + dx * k, mix(-0.6, dy, k) + 0.3 * q * q, 0.13 * g, 0.27 * g, 5, q * 3 + i);
      shape(c, f, null, INK, lw * 1.3 * g); shape(c, f, farbe, null);
    });
    c.restore();
  },
  spur(c, pts, r, t) {
    // Zauberwölkchen puffen, darüber steigt Glitzer auf
    schuhJeder(c, pts, 7, 0, (a, g, p) => {
      const R = r * 0.3 * g, kreise = [[-0.95, -0.65, 0.7], [0.95, -0.65, 0.7], [0, -1, 1]].map(k => k.map(v => v * R));
      shape(c, schuhBallen(kreise, r * 0.09 * g), "#7b35e0", null); shape(c, schuhBallen(kreise), hash(p.id) > 0.5 ? "#ecd9ff" : "#ffd0f5", null);
    });
    schuhJeder(c, pts, 5, 1, (a, g, p) => {
      const h = hash(p.id), f = star(Math.sin(a * 7 + h * TAU) * r * 0.25, -r * (0.6 + h * 0.35 + a * 0.55), r * 0.15 * g, r * 0.36 * g, 4, t * 2 + h * 6);
      shape(c, f, null, "#5a1fb0", r * 0.16); shape(c, f, [HELL, "#ff8bf0", "#7cf0ff"][p.id % 3], null);
    });
  },
};
