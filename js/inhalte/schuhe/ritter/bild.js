// Ritterstiefel: Schaft mit Klappvisier und goldenem Kragen, gepanzerte Schnabelspitze, wehender Federbusch und Sporn. Spur: Funken
import { INK, TAU, bei, box, ell, gedreht, mix, schuhBallen, schuhBogen, schuhFarben, schuhForm, schuhJeder, schuhStrich, shape, star } from "../../zeichnen.js";

const GOLD = "#ffc933", ROT = "#ee3650";
const SCHAFT = schuhForm([-0.88, 0.6], [-1, -0.3, -0.76, -0.98], [0.54, -0.98], [0.92, -0.4, 0.9, 0.6]), GESICHT = box(-0.04, -0.52, 0.98, 1.08, 0.3);
const KRAGEN = ell(-0.11, -0.98, 0.76, 0.24), OEFFNUNG = ell(-0.11, -1, 0.54, 0.11);
const SOHLE = schuhForm([-0.9, 0.44], [1.9, 0.44], [2.24, 0.42, 2.2, 0.6], [2.12, 0.85, 1.84, 0.85], [-0.9, 0.85], [-1.1, 0.85, -1.1, 0.65], [-1.1, 0.44, -0.9, 0.44]);
// Drei Platten: die rote Schnabelspitze und zwei Lamellen aus Stahl, die hintere liegt oben: [x, y] der Vorderkante
const SPITZE = schuhForm([1.4, 0.5], [1.44, -0.14], [1.98, 0.04, 2.18, -0.34], [2.3, -0.54, 2.43, -0.34], [2.62, 0.16, 2.18, 0.5]);
const LAMELLEN = [[1.86, -0.08], [1.43, -0.32]];
const lamelle = (x, y) => schuhForm([0.5, 0.52], [0.5, y - 0.12], [x - 0.24, y - 0.14, x, y + 0.12], [x + 0.14, 0.3, x + 0.06, 0.52]);
const NIETEN = schuhBallen(LAMELLEN.map(([x]) => [x - 0.2, 0.28, 0.09]));
// Weißer Rand um den ganzen Stiefel und um die Feder
const RAND = schuhForm([-0.9, 1.06], [-1.32, 1.06, -1.3, 0.6], [-1.2, 0.4, -1.1, 0.3], [-1.2, -0.4, -1.09, -0.98], [-1, -1.43, -0.11, -1.43], [0.8, -1.43, 0.88, -0.9],
  [0.98, -0.66], [1.44, -0.74, 1.62, -0.38], [1.84, -0.34, 2, -0.46], [2.28, -0.86, 2.61, -0.46], [2.8, 0.1, 2.44, 0.62], [2.28, 1.06, 1.84, 1.06]);
const FEDER = schuhForm([-0.42, -0.94], [-0.5, -1.5, -1, -1.52, -1.32, -1.2], [-1.68, -0.82, -1.7, -0.36, -1.62, 0.06], [-1.5, -0.2, -1.34, -0.22],
  [-1.28, -0.1, -1.28, 0.06], [-1.14, -0.24, -0.98, -0.28], [-0.7, -0.4, -0.5, -0.6]);
const FEDERRAND = schuhForm([-0.2, -0.94], [-0.36, -1.74, -1.08, -1.78, -1.48, -1.34], [-1.92, -0.88, -1.94, -0.3, -1.82, 0.14], [-1.64, 0.44, -1.48, 0.1],
  [-1.3, 0.46, -1.1, 0.16], [-0.9, -0.06, -0.5, -0.3]);
const RAEDCHEN = star(0, 0, 0.23, 0.36, 6), MUND = schuhForm([0.14, 0.04], [0.47, 0.12, 0.8, 0.04], [0.78, 0.36, 0.48, 0.36], [0.16, 0.36, 0.14, 0.04]);
// Visier zu und offen, Punkt für Punkt: hinten bleibt es am goldenen Scharnier, vorn wandert es hoch und verkürzt sich auf der Stirn
const SCHARNIER = [-0.14, -0.24];
const VISIER = [
  [[-0.26, -0.2], [-0.28, -0.26]], [[-0.12, -0.6, 0.2, -0.58], [-0.24, -0.84, 0.1, -0.96]], [[0.8, -0.56], [0.62, -0.94]],
  [[1.02, -0.2, 1.14, 0.14], [0.96, -0.86, 1.12, -0.58]], [[1.04, 0.42, 0.82, 0.46], [1.04, -0.5, 0.86, -0.5]],
  [[0.3, 0.44], [0.24, -0.5]], [[-0.18, 0.34, -0.26, -0.2], [-0.04, -0.46, -0.28, -0.26]],
];
const SCHLITZ = [
  [[0.1, -0.4], [0.12, -0.79]], [[0.86, -0.4], [0.66, -0.82]], [[1, -0.14], [0.84, -0.72]], [[0.98, 0.12], [0.76, -0.67]], [[0.1, 0.12], [0.12, -0.66]],
];
const klappForm = (teile, a) => schuhForm(...teile.map(([zu, auf]) => zu.map((v, i) => mix(v, auf[i], a))));

// Klappern im Schritt-Takt: kurzer Ausschlag beim Auftreten, klingt schnell ab; i verschiebt je Platte
const klapp = (t, i) => {
  if (t === undefined) return 0; const u = Math.max(0, ((t * 7 / TAU - 0.5) % 1 + 1) % 1 - i * 0.06); return Math.exp(-u * 4.5) * Math.sin(u * 34);
};
// Öffnung 0..1: meist zu, die Augen lugen durch den Schlitz; einmal je Runde springt es auf, federt und fällt wieder zu
const offen = u => (u < 1.5 ? 0 : u < 1.66 ? (u - 1.5) / 0.16
  : u < 2.5 ? 1 + 0.08 * Math.exp(-(u - 1.66) * 8) * Math.sin((u - 1.66) * 30) : u < 2.62 ? (2.62 - u) / 0.12 : 0);
const nach = (u, ab) => (u > ab ? Math.exp(-(u - ab) * 4) * Math.sin((u - ab) * 15) : 0);

// Zu sind die Augen nur zwei Lidbögen, im dunklen Schlitz hell
function augen(c, T, zu, y, hoch, lid) {
  const schau = 0.05 * Math.sin(T * 2.1);
  const paar = (dx, dy, breit, h) => k => { for (const x of [0.3 + dx, 0.69 + dx]) { k.moveTo(x + breit, y + dy); ell(x, y + dy, breit, h)(k); } };
  if (zu) { for (const x of [0.3, 0.69]) schuhBogen(c, lid, 0.08, x - 0.12, y - 0.02, x, y + 0.12, x + 0.12, y - 0.02); return; }
  shape(c, paar(0, 0, 0.18, hoch), "#fff", null); shape(c, paar(0.04 + schau, 0.02, 0.11, hoch * 0.62), INK, null);
}

export default {
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, t, lw) {
    const c = s.c, T = t ?? 0, z = T % 3, a = offen(z), blinzelt = z > 0.86 && z < 1;
    shape(c, RAND, "#fff", null); shape(c, ell(-1.2, 0.36, 0.46), "#fff", null);
    // Der Busch weht im Laufwind und federt nach, wenn das Visier auf- und zuklappt
    bei(c, -0.5, -0.8, 0.07 * Math.sin(T * 7) - 0.16 * nach(z, 1.6) + 0.2 * nach(z, 2.6), 1, () => {
      c.transform(1, 0.06 * Math.sin(T * 7 - 1), 0, 1, 0, 0); c.translate(0.5, 0.8); shape(c, FEDERRAND, "#fff", null); shape(c, FEDER, ROT, INK, lw);
      schuhBogen(c, "#ff9aa2", 0.12, -0.8, -1.16, -1.3, -1.1, -1.42, -0.56);
    });
    // Sporn: goldenes Rädchen, der Bügel steckt hinter der Sohle
    gedreht(c, -1.2, 0.36, T * 1.5 + klapp(t, 0) * 0.6, () => shape(c, RAEDCHEN, GOLD, INK, lw * 0.5));
    shape(c, SPITZE, ROT, INK, lw); schuhBogen(c, "#ff9aa2", 0.1, 2.02, 0.12, 2.24, 0.04, 2.3, -0.2);
    LAMELLEN.forEach(([x, y], i) => gedreht(c, 0.6, 0.5, -Math.abs(klapp(t, i + 1)) * 0.16, () => {
      c.translate(-0.6, -0.5); shape(c, lamelle(x, y), i ? "#d3ddf5" : "#b7c6ea", INK, lw * 0.85);
    }));
    shape(c, NIETEN, "#e59a10", null);
    shape(c, SCHAFT, schuhFarben(c, -0.9, 0.5, "#ffffff", "#a9b9e2"), INK, lw);
    shape(c, KRAGEN, GOLD, INK, lw * 0.85); shape(c, OEFFNUNG, "#26345f", null);
    if (a) {   // Unter dem Visier: helles Gesicht mit breitem Grinsen
      shape(c, GESICHT, "#ffd3a1", INK, lw * 0.6); augen(c, T, blinzelt, -0.18, 0.2, INK);
      shape(c, MUND, "#a3203f", INK, lw * 0.45); schuhStrich(c, "#fff", 0.08, [[0.25, 0.12], [0.69, 0.12]]);
    }
    // Visier aus Stahl: dunkler Sehschlitz, Atemlöcher
    shape(c, klappForm(VISIER, a), "#b3c3ee", INK, lw * 0.85); shape(c, klappForm(SCHLITZ, a), a < 0.6 ? INK : "#6379b6", null);
    if (a < 0.4) shape(c, schuhBallen([0.36, 0.62, 0.88].map(x => [x, mix(0.28, -0.6, a), 0.06 * (1 - a)])), INK, null);
    if (a < 0.6) augen(c, T, blinzelt, mix(-0.14, -0.74, a), mix(0.2, 0.05, a), "#fff");
    shape(c, ell(...SCHARNIER, 0.15), GOLD, INK, lw * 0.65);
    shape(c, SOHLE, GOLD, INK, lw); schuhStrich(c, "#fff0a8", 0.09, [[-0.84, 0.59], [1.8, 0.59]]);
  },
  // Metall auf Stein: je Schritt ein Funkenstoß, dazwischen fliegen Funkenstriche nach hinten und verglühen
  spur(c, pts, r) {
    schuhJeder(c, pts, 12, 0, (a, g, p) => {
      if (a > 0.7) return; const d = r * (0.5 + 0.5 * Math.sin(a / 0.7 * Math.PI)) * (1 - a * 0.8) * g;
      shape(c, star(0, -r * 0.3, d * 0.45, d, 7, p.id), "#ff9a1f", INK, r * 0.12); shape(c, star(0, -r * 0.3, d * 0.27, d * 0.6, 7, p.id), "#fff3a0", null);
    });
    schuhJeder(c, pts, 4, 0, (a, g, p) => {
      const n = p.id / 4, art = n * 7 % 5, vx = -p.dir * (1.6 + art * 0.4), hoch = 2.2 + (n * 3 % 4) * 0.8, vy = -hoch * (1 - 2 * a);
      const x = vx * a * r, y = -r * (0.12 + hoch * a * (1 - a)), l = r * 0.6 * (1 - a * 0.7) / Math.hypot(vx, vy), bahn = [[x, y], [x - vx * l, y - vy * l]];
      schuhStrich(c, INK, r * 0.34 * g * (1 - a * 0.5), bahn); schuhStrich(c, ["#ffe04a", "#ffb52a", "#ff7a1f"][n % 3], r * 0.2 * g * (1 - a * 0.5), bahn);
    });
  },
};
