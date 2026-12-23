// Roboterfuß: der Schaft sitzt auf einer gelben Feder, duckt sich und schnellt hoch, die Antenne wippt nach. Spur: Leiterbahn mit Lichtpunkten
import { INK, TAU, box, ell, inside, schuhBogen, schuhFarben, schuhForm, schuhLinien, schuhStrich, shape, smooth } from "../../zeichnen.js";

const TUERKIS = "#19c9c4", HELL = "#6ff5ea", TIEF = "#0c8f9c", GRAU = "#b9c7de", LICHT = "#8dfff4", GELB = "#ffd23f";
const FERSE = schuhForm([-1.06, 0.6], [-1.1, 0.16], [-1.08, -0.06, -0.84, -0.06], [0.3, -0.06], [0.9, 0.6]);
const MITTE = schuhForm([0.5, 0.6], [0.5, -0.36], [1.06, -0.42, 1.3, -0.1], [1.3, 0.6]);
const KAPPE = schuhForm([1.02, 0.6], [0.98, -0.1, 1.2, -0.32], [1.98, -0.3, 1.98, 0.6]);
const SOHLE = box(-1.14, 0.44, 3.16, 0.42, 0.18), SCHAFT = box(-1.16, -1.56, 1.3, 0.46, 0.16);
const AUGE = [0.42, -0.28, 0.56], GLAS = ell(...AUGE), FUEHLER = [0.62, -0.74], KNOPF = [0.98, -1.34];
// Weißer Rand um alles, was stehen bleibt, dahinter die Säule der Feder
const RAND = schuhForm([-1, 1.08], [-1.36, 1.08, -1.36, 0.7], [-1.36, -0.1], [-1.28, -0.28, -1.14, -0.28], [-1.14, -0.9], [0.06, -0.9],
  [0.24, -1.06, 0.46, -1.06], [0.92, -1.04, 1.14, -0.6], [2.16, -0.56, 2.22, 0.5], [2.3, 1.08, 1.9, 1.08]);
const SCHAFTRAND = box(-1.38, -1.78, 1.74, 1.1, 0.34);

/** Nachschwingen: ab 0 s, nach etwa 0,8 s still; anfang 1 = voll ausgelenkt, 0 = aus der Ruhe */
const wippe = (s, tempo, anfang) => (s > 0 && s < 0.8 ? Math.exp(-s * 5) * (anfang ? Math.cos(s * tempo) : Math.sin(s * tempo)) : 0);
/** Wie tief der Schaft sitzt: 0 = gestreckt, 1 = geduckt; alle 1,6 s ducken, halten, hochschnellen */
function ducken(t) {
  const u = t % 1.6;
  return u < 0.95 ? smooth((u - 0.4) / 0.4) : 0.6 * wippe(u - 0.95, 17, 1);
}
/** Drei schräge Windungen, rücken beim Ducken zusammen */
function feder(c, oben, unten) {
  const h = (unten - oben) / 3, windungen = [0, 1, 2].map(i => [-0.92, oben + h * (i + 0.72), -0.12, oben + h * (i + 0.28)]);
  schuhStrich(c, INK, 0.56, [[-0.52, oben], [-0.52, unten]]);
  schuhLinien(c, INK, 0.33, windungen); schuhLinien(c, GELB, 0.17, windungen);
}
function auge(c, t, lw) {
  const [x, y, r] = AUGE, u = t % 3 - 2, zu = u > 0 && u < 0.34 ? Math.sin(u / 0.34 * Math.PI) : 0, bx = x + 0.06 + Math.sin(t * 1.7) * 0.08;
  shape(c, GLAS, LICHT, null);
  inside(c, GLAS, () => {
    shape(c, ell(bx, y + 0.04, 0.33), "#0fa9b4", null); shape(c, ell(bx, y + 0.04, 0.21), INK, null); shape(c, ell(bx - 0.1, y - 0.08, 0.1), "#fff", null);
    // Metalllider: das obere ruht freundlich halb hoch, beim Blinzeln treffen sich beide; Glanz und Nieten bleiben sichtbar
    const oben = y - 0.3 + 0.4 * zu, unten = y + 0.54 - 0.42 * zu;
    shape(c, box(x - r, unten, 2 * r, r, 0), TUERKIS, null);
    shape(c, schuhForm([x - r, y - r], [x + r, y - r], [x + r, oben - 0.06], [x, oben + 0.12, x - r, oben - 0.06]), "#3fe0d6", INK, 0.1);
    schuhStrich(c, "#fff", 0.09, () => c.arc(x, y, 0.4, -2.2, -1.45));
    if (zu > 0.5) shape(c, () => [-0.22, 0, 0.22].forEach(dx => ell(x + dx, y + 0.32, 0.05)(c)), TIEF, null);
  });
  shape(c, GLAS, null, INK, lw * 0.9);
}

export default {
  umfang: [-1.47, -1.97, 2.22, 1.07],
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, zeit, lw) {
    const t = zeit ?? 0, c = s.c, tief = 0.5 * ducken(t), u = t % 1.6 - 0.95, schwung = 0.3 * wippe(u, 15, 0) + 0.05 * Math.sin(t * 4),
      knopf = [KNOPF[0] + schwung, KNOPF[1] + Math.abs(schwung) * 0.4];
    const fuehler = () => { c.moveTo(...FUEHLER); c.quadraticCurveTo(0.7, -1.08, ...knopf); };
    shape(c, RAND, "#fff", null); c.save(); c.translate(0, tief); shape(c, SCHAFTRAND, "#fff", null); c.restore();
    schuhStrich(c, "#fff", 0.58, fuehler); shape(c, ell(...knopf, 0.4), "#fff", null);
    feder(c, -1.14 + tief, -0.06);
    c.save(); c.translate(0, tief);
    shape(c, SCHAFT, schuhFarben(c, -1.56, -1.1, "#52ebe0", TIEF), INK, lw); schuhLinien(c, "#fff", 0.1, [[-0.94, -1.39, -0.46, -1.39]]); c.restore();
    schuhStrich(c, INK, 0.17, fuehler);
    shape(c, ell(...knopf, 0.18), u > 0 && u < 0.33 ? "#fff6c8" : GELB, INK, lw * 0.8);   // leuchtet beim Hochschnellen
    shape(c, FERSE, schuhFarben(c, -0.06, 0.5, "#fff", GRAU), INK, lw);
    schuhLinien(c, INK, 0.24, [[-0.78, 0.2, -0.5, 0.2]]); schuhLinien(c, "#2fd8d2", 0.1, [[-0.78, 0.2, -0.5, 0.2]]);
    shape(c, MITTE, schuhFarben(c, -0.4, 0.5, "#fff", GRAU), INK, lw * 0.8);
    shape(c, KAPPE, schuhFarben(c, -0.3, 0.5, HELL, TUERKIS), INK, lw); schuhBogen(c, "#fff", 0.13, 1.3, -0.12, 1.68, -0.08, 1.76, 0.22);
    auge(c, t, lw);
    shape(c, SOHLE, "#16224a", INK, lw);
    for (let i = 0; i < 3; i++) {   // Lauflicht, wandert nach vorn
      const h = Math.cos(t * 4 - i * TAU / 3);
      shape(c, box(-0.9 + i * 0.94, 0.55, 0.74, 0.2, 0.07), h > 0.6 ? "#f2fffd" : h > 0.1 ? LICHT : "#2fd8d2", null);
    }
  },
  // Die Bahn knickt schräg zwischen zwei Höhen, an den Knoten sitzen eckige Lichtpunkte
  spur(c, pts, r) {
    const knoten = pts.filter(p => p.id % 4 === 0 && p.age < 0.5).map(p => ({ x: p.x, y: p.y - r * (p.id % 8 ? 0.8 : 0.22), rest: (1 - p.age / 0.5) * p.k, id: p.id }));
    const deckkraft = c.globalAlpha;
    knoten.forEach((a, i) => {
      const b = knoten[i + 1]; if (!b || a.id - b.id !== 4) return;
      const m = (a.x + b.x) / 2, s = (b.x - a.x) * 0.15, bahn = [[a.x, a.y], [m - s, a.y], [m + s, b.y], [b.x, b.y]];
      c.globalAlpha = deckkraft * Math.min(1, b.rest * 1.5); schuhStrich(c, INK, r * 0.31, bahn); schuhStrich(c, TUERKIS, r * 0.16, bahn);
    });
    for (const { x, y, rest, id } of knoten) {
      const g = r * (0.4 + 0.24 * rest), kern = g - r * 0.2; c.globalAlpha = deckkraft * Math.min(1, rest * 2);
      shape(c, box(x - g / 2, y - g / 2, g, g, r * 0.06), INK, null);
      shape(c, box(x - kern / 2, y - kern / 2, kern, kern, 0), rest > 0.7 ? "#fff" : id % 12 ? LICHT : GELB, null);
    }
    c.globalAlpha = deckkraft;
  },
};
