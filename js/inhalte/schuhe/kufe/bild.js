// Kufe: Eiskunstlauf-Stiefel mit Plüschbund und Schneckenkufe
// Ein Lichtstreif läuft über den Stahl, an der Spitze ploppt ein Eisstern auf, der Bommel schwingt nach
import { INK, TAU, back, bei, box, ell, hash, poly, schuhBallen, schuhBogen, schuhForm, schuhJeder, schuhLinien, schuhStrich, shape, star, strich } from "../../zeichnen.js";

// KLEINER: alles zum Boden hin verkleinert, damit der hohe Schuh auch im Shopbild ganz zu sehen ist; RUNDE: Sekunden je Durchlauf
const ROT = "#ff4668", BLAU = "#2f7fe8", KLEINER = 0.88, RUNDE = 2.4;
const BUND = [[-0.7, -1.07, 0.19], [-0.46, -1.14, 0.2], [-0.2, -1.15, 0.2], [0.05, -1.1, 0.2], [0.2, -1.03, 0.16], [-0.3, -1.01, 0.2]];
// Hoher Schaft, schmale Fessel, runde Kappe
const STIEFEL = schuhForm([-0.86, 0.26], [-1.02, -0.12, -0.72, -0.36, -0.74, -1.05], [0.2, -1.05],
  [0.14, -0.6, 0.28, -0.4, 0.72, -0.34], [1.24, -0.26, 1.5, -0.14, 1.48, 0.26]);
const KAPPE = schuhForm([0.98, 0.2], [0.98, -0.2, 1.2, -0.21], [1.46, -0.12, 1.48, 0.2]);
const FERSE = schuhForm([-0.86, 0.2], [-0.93, 0, -0.88, -0.16], [-0.56, -0.12, -0.54, 0.2]);
const SCHATTEN = schuhForm([-0.88, 0.2], [-0.9, -0.08], [-0.1, 0.1, 0.62, -0.06], [1.1, -0.16, 1.36, -0.1], [1.42, 0.2]);
// Weißer Rand um Klinge und Stiefel, der Bund bringt seinen eigenen mit
const RAND = schuhForm([-1.08, 1.04], [-1.38, 1.04, -1.38, 0.74], [-1.38, 0.48, -1.2, 0.44], [-1.22, 0.1, -1.1, -0.06], [-0.94, -0.4, -0.96, -1.05],
  [0.42, -1.05], [0.4, -0.6, 0.8, -0.55], [1.2, -0.5, 1.42, -0.42], [1.56, -0.46, 1.8, -0.46], [2.24, -0.44, 2.32, 0.1], [2.34, 1.04, 1.3, 1.04]);
const SOHLE = box(-0.98, 0.12, 2.58, 0.25, 0.1);
// Mittellinie der Klinge: gerade Kufe, vorn als offene Schnecke hochgezogen
const KLINGE = c => {
  c.moveTo(-1.08, 0.74); c.lineTo(1.3, 0.74);
  c.bezierCurveTo(1.8, 0.74, 2.06, 0.46, 2.02, 0.12); c.bezierCurveTo(1.98, -0.26, 1.54, -0.26, 1.58, 0.08);
};
const STUETZEN = c => { c.rect(-0.62, 0.26, 0.3, 0.44); c.rect(0.72, 0.26, 0.3, 0.44); };
const SENKEL = [[0, -0.42, 0.28, -0.56], [0.32, -0.12, 0.55, -0.37], [0.66, -0.03, 0.82, -0.32]];

/** Schneeflocke um 0/0: sechs Arme, groß mit Gabel, in der Spur ohne; saum = Farbe dahinter */
function flocke(c, R, rot, w, farbe, saum) {
  c.save(); c.rotate(rot); c.beginPath();
  for (let k = 0; k < 6; k++) {
    c.rotate(TAU / 6); c.moveTo(0, 0); c.lineTo(0, -R);
    if (!saum) { c.moveTo(-R * 0.34, -R * 0.92); c.lineTo(0, -R * 0.56); c.lineTo(R * 0.34, -R * 0.92); }
  }
  if (saum) strich(c, w * 2.3, saum); strich(c, w, farbe); c.restore();
}
/** Ein Bommel an der Schnur hinter der Ferse, eigener weißer Rand, weil er weit ausschwingt */
const BOMMEL = star(0, 0, 0.29, 0.34, 11);
function bommel(c, winkel, lw) {
  const x = -0.7 - 0.66 * Math.sin(winkel), y = -0.86 + 0.66 * Math.cos(winkel), schnur = [-0.7, -0.92, -1, -0.92, x, y];
  shape(c, ell(x, y, 0.33 + lw * 1.35), "#fff", null);
  schuhBogen(c, "#fff", lw * 2.2, ...schnur); schuhBogen(c, INK, lw * 1.05, ...schnur); schuhBogen(c, "#ffd23f", lw * 0.42, ...schnur);
  bei(c, x, y, winkel, 1, () => { shape(c, BOMMEL, ROT, INK, lw * 0.85); shape(c, ell(-0.1, -0.12, 0.11, 0.07, -0.6), "#ffb3c0", null); });
}
/** Eisstern an der Kufenspitze, ploppt mit drei Splittern auf; u = Sekunden seit dem Auftreffen des Lichts */
function eisstern(c, u, lw) {
  if (u <= 0 || u >= 0.95) return;
  const g = back(u / 0.2) * Math.min(1, (0.95 - u) / 0.25), k = Math.sqrt(Math.min(1, u / 0.6)), stern = star(0, 0, 0.17 * g, 0.5 * g, 4);
  bei(c, 1.86, -0.42, 0, 1, () => {
    if (k < 1) for (const [w, weit] of [[-2.4, 0.85], [-0.8, 0.8], [0.3, 0.68]]) {
      bei(c, Math.cos(w) * weit * k, Math.sin(w) * weit * k, w, 1.3 - k, () => shape(c, star(0, 0, 0.11, 0.24, 4, 0), "#e2f6ff", INK, lw * 0.5));
    }
    shape(c, stern, null, INK, lw * 1.2); shape(c, stern, "#8fe0ff", null); shape(c, star(0, 0, 0.07 * g, 0.24 * g, 4), "#fff", null);
  });
}
const SCHLAUFEN = schuhForm(...[-1, 1].flatMap(m => [[0, 0], [m * 0.16, -0.26, m * 0.4, -0.2, m * 0.36, 0], [m * 0.36, 0.18, m * 0.16, 0.14, 0, 0]]));
function schleife(c, lw) {
  for (const [farbe, w] of [[INK, 0.2], [ROT, 0.09]]) schuhStrich(c, farbe, w, [[-0.12, 0.28], [0, 0], [0.12, 0.28]]);
  shape(c, SCHLAUFEN, ROT, INK, lw * 0.65); shape(c, ell(0, 0, 0.09), "#ff8a9e", INK, lw * 0.55);
}
function klinge(c, t, lw) {
  shape(c, STUETZEN, "#6d86ad", INK, lw * 0.7);
  schuhStrich(c, INK, 0.17 + lw, KLINGE); schuhStrich(c, "#829cc4", 0.17, KLINGE); schuhStrich(c, "#e8f5ff", 0.055, [[-1.04, 0.7], [1.3, 0.7]]);
  c.save(); c.lineCap = "butt"; c.setLineDash([0.12, 0.1, 0.34, 9]); c.lineDashOffset = 0.56 - (t % RUNDE) * 3.4;
  schuhStrich(c, "#eaf6ff", 0.17, KLINGE); c.restore();
}

export default {
  umfang: [-1.67, -1.37, 2.29, 1.02],
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, zeit, lw) {
    const c = s.c, t = zeit ?? 0.6, u = (t - 1.2 + RUNDE) % RUNDE; // u = Sekunden, seit das Licht die Spitze erreicht hat
    const schwung = 0.55 * Math.exp(-u * 1.3) * Math.sin(u * 7.5);
    c.save(); c.translate(0.05, 0.12); c.scale(KLEINER, KLEINER);
    shape(c, RAND, "#fff", null); shape(c, schuhBallen(BUND, lw * 1.35), "#fff", null);
    bommel(c, 0.72 + schwung, lw); klinge(c, t, lw);
    shape(c, STIEFEL, "#f1f9ff", null); shape(c, SCHATTEN, "#bfe2ff", null);
    shape(c, FERSE, BLAU, null); shape(c, KAPPE, BLAU, null); schuhBogen(c, "#9cc8ff", 0.07, 1.14, -0.05, 1.3, -0.08, 1.35, 0.06);
    shape(c, STIEFEL, null, INK, lw);
    schuhLinien(c, ROT, 0.1, SENKEL); shape(c, schuhBallen(SENKEL.map(([x, y]) => [x, y, 0.055])), INK, null);
    bei(c, -0.34, -0.2, 0, 1, () => flocke(c, 0.25, 0.12 * Math.sin(t * 1.5), 0.075, BLAU));
    shape(c, SOHLE, BLAU, INK, lw * 0.7);
    shape(c, schuhBallen(BUND, lw * 0.7), INK, null); shape(c, schuhBallen(BUND), "#f2f9ff", null);
    bei(c, 0.22, -0.72, 0.12 + 0.4 * schwung, 1, () => schleife(c, lw));
    eisstern(c, u, lw);
    c.restore();
  },
  spur(c, pts, r, t) {
    // Eisrille, nach hinten schmaler; darüber wirbeln Flocken auf
    const ende = pts.findIndex((p, i) => p.age >= 0.5 || (i && Math.abs(p.x - pts[i - 1].x) > r * 2));
    const bahn = ende < 0 ? pts : pts.slice(0, ende);
    if (bahn.length > 1) for (const [breite, farbe] of [[0.62, "#2f86dd"], [0.38, "#e2f6ff"]]) {
      const kante = seite => bahn.map(p => [p.x, p.y - r * 0.1 + seite * r * breite * (0.5 - p.age) * p.k]);
      shape(c, poly([...kante(-1), ...kante(1).reverse()]), farbe, null);
    }
    schuhJeder(c, pts, 7, 0, (a, g, p) => {
      const h = hash(p.id); c.translate(-p.dir * r * a * 0.4, -r * (0.3 + (0.5 + h * 0.75) * Math.sin(Math.min(1, a * 1.25) * 1.9)));
      flocke(c, r * (0.32 + h * 0.16) * g, h * 6 + t * 2, r * 0.09, "#fff", "#1f6fd0");
    });
  },
};
