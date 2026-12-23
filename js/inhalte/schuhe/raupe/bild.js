// Raupen-Stiefel: läuft auf Ketten mit Stollen, hebt seine Schaufel und lässt sie fallen, blickt entschlossen. Spur: Kettenabdruck, Staub, Erdkrümel
import { INK, box, clamp, ell, gedreht, hash, inside, schuhBallen, schuhBogen, schuhFarben, schuhForm, schuhJeder, schuhLinien, shape, smooth } from "../../zeichnen.js";

const GELB = "#ffd23a", ORANGE = "#ff7d12", STAHL = "#cfd9ec", ERDE = "#8a5630", ERDTIEF = "#5a3418";
// Hoher Schaft, Knick am Spann, große runde Kappe
const STIEFEL = schuhForm([-1.02, 0.5], [-1.1, -0.3, -1, -1.3], [0.02, -1.3], [0, -0.92, 0.42, -0.9], [1.5, -0.86, 1.5, 0.1], [1.46, 0.5]);
const BUND = box(-1.2, -1.62, 1.42, 0.42, 0.2);
// Räumschild von schräg vorn, fast so hoch wie die Kappe: hohl gewölbt, unten die gelbe Schneide mit drei Zähnen
const SCHILD = schuhForm([1.74, -0.92], [2.86, -0.92], [2.46, -0.1, 2.76, 0.52], [1.6, 0.52], [1.3, -0.1, 1.74, -0.92]);
const ZAEHNE = schuhForm([1.54, 0.42], [2.8, 0.42], [2.88, 0.9], [2.56, 0.9], [2.44, 0.7], [2.32, 0.9], [2, 0.9], [1.88, 0.7], [1.76, 0.9], [1.48, 0.9]);
const RAEDER = [[-0.7, 0.5], [0.09, 0.5], [0.88, 0.5]];
// Weißer Rand um den Schuh samt Kette und einer um den Schild
const RAND = schuhForm([-0.6, 1.08], [-1.36, 1.08, -1.38, 0.5], [-1.36, 0.22, -1.24, 0.1], [-1.28, -0.6, -1.2, -1.02], [-1.42, -1.06, -1.42, -1.36],
  [-1.42, -1.84, -0.98, -1.84], [0, -1.84], [0.44, -1.84, 0.44, -1.4], [0.44, -1.16, 0.3, -1.1], [1.7, -1.08, 1.7, 0.1], [1.72, 1.08, 0.9, 1.08]);
const SCHILDRAND = schuhForm([1.66, -1.15], [2.94, -1.15], [3.16, -1.12, 3.04, -0.82], [2.74, -0.1, 2.98, 0.42], [3.1, 0.92], [3.08, 1.12, 2.88, 1.12],
  [1.46, 1.12], [1.24, 1.12, 1.26, 0.9], [1.36, 0.5], [1.08, -0.2, 1.48, -1], [1.54, -1.15, 1.66, -1.15]);
/** Alles so verkleinert und nach hinten gerückt, dass der große Schild auch im Shopbild ganz zu sehen ist */
const KLEINER = 0.88;
/** Laufbahn der Kette, um e nach innen versetzt */
const bahn = e => box(-1.14 + e, 0.14 + e, 2.46 - 2 * e, 0.72 - 2 * e, 0.36 - e);
const GLIEDER = 9, GLIED = (2 * (2.46 - 0.72) + Math.PI * 0.52) / GLIEDER;

/** Schild 0 = am Boden, 1 = oben: weich hoch, kurz halten, fallen lassen, alle 2,4 s */
const hub = t => { const u = t % 2.4 / 2.4; return smooth((u - 0.12) / 0.33) - clamp((u - 0.66) / 0.09, 0, 1) ** 2; };
/** Ruck beim Absetzen: kurzes, abklingendes Nachfedern */
const ruck = t => { const u = t % 2.4 - 1.8; return u > 0 && u < 0.5 ? Math.sin(u * 25) * (1 - u / 0.5) ** 2 : 0; };

/** Laufende Kette: Stollen ragen heraus und wandern um den Umfang, die Räder drehen mit */
function kette(c, t, lw) {
  c.save(); c.lineCap = "butt";
  for (const [farbe, breite, laenge] of [[INK, 0.36, 0.76], [STAHL, 0.2, 0.44]]) {
    c.beginPath(); bahn(0.1)(c); c.lineDashOffset = -t * 1.5 + GLIED * laenge / 2; c.setLineDash([GLIED * laenge, GLIED * (1 - laenge)]);
    c.lineWidth = breite; c.strokeStyle = farbe; c.stroke();
  }
  c.restore();
  shape(c, bahn(0.17), "#4a5b8c", INK, lw * 0.8);
  shape(c, schuhBallen(RAEDER.map(([x, y]) => [x, y, 0.17])), GELB, INK, lw * 0.6);
  const dx = Math.cos(t * 3.4) * 0.12, dy = Math.sin(t * 3.4) * 0.12;   // ein Speichenkreuz je Rad
  schuhLinien(c, INK, 0.07, RAEDER.flatMap(([x, y]) => [[x - dx, y - dy, x + dx, y + dy], [x + dy, y - dx, x - dy, y + dx]]));
}
/** Großes Auge unter einem schrägen Lid, das beim Blinzeln ganz herunterfährt */
function auge(c, x, y, r, t, lw) {
  const u = t % 3 - 2.05, zu = u > 0 && u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0, rund = ell(x, y, r), bx = x + 0.1 + 0.04 * Math.sin(t * 1.5), by = y + 0.08 - hub(t) * 0.12;
  const lid = y - r * 0.5 + r * 1.3 * zu;
  shape(c, rund, "#fff", null);
  inside(c, rund, () => {
    shape(c, ell(bx, by, r * 0.52), INK, null); shape(c, ell(bx - r * 0.18, by - r * 0.16, r * 0.2), "#fff", null);
    shape(c, schuhForm([x - r * 1.2, y - r * 1.2], [x + r * 1.2, y - r * 1.2], [x + r * 1.2, lid + 0.14], [x - r * 1.2, lid - 0.12]), ORANGE, INK, lw);
  });
  shape(c, rund, null, INK, lw);
}
/** Abdruck eines Kettenglieds, Spitze in Laufrichtung */
const ABDRUCK = schuhForm([-0.44, 0.38], [-0.19, -0.06], [0.44, -0.06], [0.19, 0.38]);

export default {
  umfang: [-1.62, -1.59, 2.49, 1.09],
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, zeit, lw) {
    const t = zeit ?? 0.3, c = s.c, h = hub(t), k = ruck(t), hoch = -0.4 * h + 0.05 * k;
    const amSchild = fn => gedreht(c, 1.5, 0.3 + hoch, -0.12 * h, () => { c.translate(-1.5, -0.3); fn(); });
    c.save(); c.translate(-0.28, 0.11); c.scale(KLEINER, KLEINER);
    shape(c, RAND, "#fff", null); amSchild(() => shape(c, SCHILDRAND, "#fff", null));
    c.save(); c.translate(0, -0.07 * k); c.rotate(0.03 * h);   // der Stiefel nickt unter der Last
    shape(c, STIEFEL, ORANGE, INK, lw);
    shape(c, BUND, GELB, INK, lw * 0.9); schuhLinien(c, "#fff0a8", 0.1, [[-0.94, -1.46, -0.5, -1.46]]);
    const senkel = [[-0.36, -0.94, -0.06, -1.02], [-0.24, -0.62, 0.08, -0.74]]; schuhLinien(c, INK, 0.3, senkel); schuhLinien(c, "#fff", 0.15, senkel);
    auge(c, 0.62, -0.32, 0.44, t, lw * 0.7); c.restore();
    kette(c, t, lw);
    const arm = [[...RAEDER[2], 1.6, 0.3 + hoch]]; schuhLinien(c, INK, 0.32, arm); schuhLinien(c, GELB, 0.15, arm);
    shape(c, ell(...RAEDER[2], 0.1), "#ffe574", INK, lw * 0.5);
    amSchild(() => {
      shape(c, ZAEHNE, GELB, INK, lw * 0.65); shape(c, SCHILD, schuhFarben(c, -0.92, 0.52, "#f4f8ff", "#8797bd", "#dbe4f5"), INK, lw * 0.9);
      schuhBogen(c, "#fff", 0.1, 1.84, -0.7, 1.54, -0.1, 1.72, 0.36);
    });
    c.restore();
  },
  spur(c, pts, r) {
    schuhJeder(c, pts, 3, 0, (a, g, p) => { c.globalAlpha *= Math.min(1, (1 - a) * 2); c.scale(p.dir * r * g, r * g); shape(c, ABDRUCK, ERDTIEF, null); });
    schuhJeder(c, pts, 7, 0, (a, _g, p) => {
      const g = r * (0.16 + 0.2 * Math.sin(Math.min(1, a + 0.15) * Math.PI)) * p.k, ballen = [[0, 0, g], [-0.9 * g, 0.2 * g, 0.7 * g], [0.9 * g, 0.25 * g, 0.65 * g]];
      c.globalAlpha *= Math.min(1, (1 - a) * 2); c.translate(0, -g * 0.7 - a * r * 0.35);
      shape(c, schuhBallen(ballen, 1.7), ERDTIEF, null); shape(c, schuhBallen(ballen), "#e2b583", null);
    });
    schuhJeder(c, pts, 5, 1, (a, _g, p) => {   // Krümel fliegen im Bogen nach hinten und landen
      const z = hash(p.id), g = r * (0.15 + 0.12 * z) * p.k * (1 - a * 0.4);
      c.globalAlpha *= Math.min(1, (1 - a) * 2.5); c.translate(-p.dir * a * r * (0.3 + z * 0.6), -g - Math.sin(Math.min(1, a * 1.5) * Math.PI) * r * (0.35 + 0.5 * z));
      c.rotate(z * 6 + a * 5); shape(c, box(-g, -g * 0.8, 2 * g, 1.6 * g, g * 0.5), z > 0.5 ? "#a86a3a" : ERDE, INK, 1.6);
    });
  },
};
