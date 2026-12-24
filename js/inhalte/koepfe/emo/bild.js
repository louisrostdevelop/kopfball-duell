// Emo: schwarze Stachelhaare, langer Seitenpony mit pinker Strähne über einem Auge, Kajal, Lippenpiercing. Der Pony spielt mit:
// er zittert vor Angst, weht im Kampf, wird beim Aufatmen hochgepustet, fliegt beim Tor zur Seite und steht vor Schreck senkrecht. Die
// Stacheln am Hinterkopf spreizen sich mit oder hängen nach einem Gegentor.
import { augenpaar, brauen, drin, ell, flaeche, G, INK, kern, KOPFRUND, kopfLinie, misch, oval, regenwolke, shape, stuecke, svgPfad, zunge } from "../../zeichnen.js";

const HAAR = "#262334", SCHATTEN = "#1b1924", GLANZ = "#5b5678", E = { x: 0.3, y: 0.03, rx: 0.28, ry: 0.32, lid: "#a77f9f" }, BRAUE = { x: 0.32, y: -0.42, l: 0.25, h: 0.085, col: HAAR };
// Stacheln am Hinterkopf: Spitze, dann die Kerbe danach
const STACHELN = [[-1.16, 0.56, -1.05, 0.18], [-1.42, 0.16, -1.12, -0.14], [-1.56, -0.36, -1.1, -0.5], [-1.46, -0.92, -0.98, -0.86], [-1, -1.32, -0.56, -1.12], [-0.36, -1.46, -0.06, -1.18]];
// Pony in drei Lagen (hängt, fliegt zur Seite, steht hoch), dazwischen wird gemischt: Startpunkt, dann Kurven (je zwei Punkte)
const FAELLT = [-0.5, -1.06, 0.3, -1.36, 0.8, -0.96, 1.2, -0.5, 1.12, 0.3, 1.08, 0.7, 0.84, 0.98, 0.9, 0.6, 0.76, 0.4, 0.68, 0.48, 0.6, 0.56, 0.6, 0.1, 0.3, -0.16, -0.05, -0.46, -0.6, -0.56];
const FLIEGT = [-0.5, -1.06, -0.1, -1.38, 0.4, -1.32, 0.8, -1.3, 1.06, -1.42, 1.3, -1.54, 1.44, -1.7, 1.46, -1.3, 1.16, -1.06, 1.08, -0.96, 1, -0.82, 0.96, -0.68, 0.6, -0.7, 0, -0.72, -0.6, -0.56];
const STEHT = [-0.5, -1.06, -0.2, -1.3, 0.02, -1.5, 0.2, -1.86, 0.62, -2.06, 0.5, -1.8, 0.62, -1.56, 0.7, -1.3, 0.84, -1.06, 0.94, -0.84, 0.9, -0.62, 0.6, -0.74, 0, -0.76, -0.6, -0.56];
const PONY = [FAELLT, FLIEGT, STEHT], ROSA = [[0.1, -1.2, 0.86, -0.76, 0.92, 0.84], [-0.15, -1.5, 0.5, -0.98, 1.4, -1.6], [0.52, -0.6, 0.16, -1.4, 0.56, -2]], KANTE = [[0.3, -1.36, 1.24, -0.9, 1.08, 0.7], [0.4, -1.32, 1.1, -1.4, 1.46, -1.66], [0.62, -2.06, 0.6, -1.2, 0.95, -0.7]], HELL = [[-0.76, -0.86, 0.4, -1.16, 0.66, -0.4], [-0.76, -0.86, 0.1, -1.16, 0.8, -1.12], [-0.76, -0.86, 0, -0.9, 0.2, -1.5]];
function kurve([a, b, d], { k, hoch }, zu) {
  const z = a.map((v, i) => { const u = v + (b[i] - v) * k; return u + (d[i] - u) * hoch; }), p = new Path2D(); p.moveTo(z[0], z[1]);
  for (let i = 2; i < z.length; i += 4) p.quadraticCurveTo(z[i], z[i + 1], z[i + 2], z[i + 3]);
  if (zu) p.closePath(); return p;
}
/** Lage des Ponys: k 0 verdeckt das Auge, 1 weht zur Seite, unter 0 hängt er; hoch 1 steht er senkrecht */
function schwung(K) {
  const { M } = K, wind = K.ruhig ? 0 : Math.sin(K.t * 2.3) * 0.02 + Math.sin(K.t * 9) * 0.07 * M.atem + Math.sin(K.t * 4) * 0.1 * M.wirbel + Math.sin(K.t * 17) * 0.02 * M.tropfen + (0.13 + Math.sin(K.t * 7) * 0.05) * M.z * (1 - M.bogen);
  return { k: Math.min(1, M.bogen + M.atem * 0.42) + wind - (M.s < 0 ? 0.1 * M.traene : 0), hoch: Math.min(1, Math.max(0, M.hoch - M.bogen) * 1.2) };
}
/** Hinterkopf mit Stacheln: spreizen sich vor Schreck und beim Tor, hängen nach einem Gegentor, zittern vor Angst; am Pfosten drückt die Hand einen platt */
function frisur(K) {
  const { M } = K, spreiz = 0.42 * Math.min(1, Math.max(0, M.hoch - M.bogen) * 1.2) + 0.16 * M.bogen, schlaff = M.traene, griff = Math.max(0, M.hoch - 1) * 6, p = new Path2D(); p.moveTo(-0.84, 0.36);
  STACHELN.forEach(([x, y, a, b], i) => {
    const [u, v] = i ? STACHELN[i - 1].slice(2) : [-0.84, 0.36], mx = (u + a) / 2, my = (v + b) / 2, f = i === 4 ? 1 + spreiz - griff : 1 + spreiz, zitter = K.ruhig ? 0 : Math.sin(K.t * 19 + i * 2) * 0.03 * M.tropfen + Math.sin(K.t * 9 + i) * 0.03 * M.bogen;
    p.lineTo(mx + (x - mx) * f + schlaff * (i > 3 ? -0.2 : 0.06) + zitter, my + (y - my) * f + schlaff * [0.12, 0.24, 0.34, 0.36, 0.3, 0.24][i] + zitter); p.lineTo(a, b);
  });
  p.quadraticCurveTo(0.6, -1.28, 0.86, -0.88); p.quadraticCurveTo(0.98, -0.7, 0.97, -0.3); p.quadraticCurveTo(0.4, -0.8, -0.2, -0.62); p.quadraticCurveTo(-0.7, -0.5, -0.84, 0.36); p.closePath(); return p;
}

export default {
  kopf: {
    form: KOPFRUND, symbol: 0.93, wangen: "#f2b9c0",
    mienen: { ruhe: { oben: 0.24, s: -0.3, w: 0.62, bt: -0.35, schief: 0.2 }, gespannt: { oben: 0.08, s: 0.45 }, jubel: { w: 1.4, bh: -0.15 }, pfosten: { bh: 0 }, schreck: { bh: 0.1 }, kampf: { w: 1.3 } },
    augen: E, mund: { y: 0.59, b: 0.27, h: 0.38, x: -0.04 },
    bewegt(K) {
      const { c, w } = K, haar = frisur(K), rand = new Path2D(haar); rand.addPath(kurve(PONY, schwung(K), true));
      return { rand: [rand], malen() {
        flaeche(c, haar, HAAR); if (!K.klein) kopfLinie(c, svgPfad("M-.64 -.2 Q-.54 -.42 -.3 -.52"), 0.08, SCHATTEN);
        kopfLinie(c, haar, w * (K.klein ? 0.62 : 1));
        if (!K.klein) kopfLinie(c, svgPfad("M-1.2 -.3 L-.92 -.3 M-1.12 -.68 L-.86 -.58 M-.8 -1.04 L-.66 -.82 M-1.1 .1 L-.9 .04"), 0.05, GLANZ);
      } };
    },
    gesicht: {
      augen(K) {
        const { c, M } = K, x = K.gx - E.x;
        const zu = M.bogen > 0.5 || M.kneif > 0.5;   // um Lachbögen und Kneifaugen bleibt ein zarter Lidschatten
        for (const s of [-1, 1]) flaeche(c, oval(K.gx + s * E.x, E.y + 0.03 - M.hoch * 0.07, E.rx + (zu ? 0.03 : 0.085), E.ry + (zu ? -0.02 : 0.08)), zu ? misch(K.C.skin, E.lid, 0.62) : "#43294a");
        if (M.traene > 0.1 && !K.klein) { // Kajal verläuft
          c.save(); c.globalAlpha *= Math.min(1, M.traene); c.translate(x, 0.36); kopfLinie(c, svgPfad("M-.12 0 Q-.17 .14 -.12 .28 M.06 .02 Q.11 .1 .06 .2"), 0.05, "#43294a"); c.restore();
        }
        augenpaar(K, E, K.C);
      },
      brauen(K) { // der Pony liegt über allem
        const { c, w } = K, k = schwung(K), p = kurve(PONY, k, true);
        brauen(K, BRAUE);
        flaeche(c, p, HAAR);
        drin(c, p, () => {
          if (!K.klein) kopfLinie(c, kurve(KANTE, k), 0.12, SCHATTEN);
          kopfLinie(c, kurve(ROSA, k), K.klein ? 0.24 : 0.19, K.C.acc); if (!K.klein) kopfLinie(c, kurve(HELL, k), 0.05, GLANZ);
        });
        kopfLinie(c, kurve(PONY, k), w * (K.klein ? 0.62 : 1));   // hinten offen, dort wächst er aus den Stacheln
      },
    },
    ueber(K) { // Ring knapp unter der Lippe, geht mit dem Mund mit
      const { c, M, w } = K, b = 0.27 * M.w, y0 = 0.59 - M.hoch * 0.1, x = K.gx - 0.04 - b * 0.4, h = Math.min(0.38, (0.84 - y0) / Math.max(0.3, M.o)), y = Math.min(0.83, y0 + b * (M.s * 0.22 + M.schief * 0.17) + M.o * h * 0.9 + 0.1 + 0.07 * Math.max(0, M.v, -M.s) * (1 - Math.min(1, M.o))), p = oval(x, y, 0.045);
      kopfLinie(c, p, 0.035 + w * 0.8); kopfLinie(c, p, 0.04, "#e4eaf5");
    },
  },
  // Sad-Ball: Tränenspur, Tropfen fallen und platschen
  spur(c, o) {
    if (zunge(c, o.B, o.r * 1.35, 0.7, 0, 3, o.t)) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#5f7fe8"; c.fill(); } if (zunge(c, o.B, o.r, 0.5, 0, 2, o.t)) { c.fillStyle = "#a9c4ff"; c.fill(); }
    stuecke(c, o.B, 3, (p, k, z) => { const y = p.y + 20 + k * k * 260 + z * 20, x = p.x + (z - 0.5) * 34; if (y < G - 6) shape(c, q => { q.moveTo(x, y - 22); q.quadraticCurveTo(x + 18, y + 6, x, y + 10); q.quadraticCurveTo(x - 18, y + 6, x, y - 22); q.closePath(); }, "#7fd0ff", INK, 3.5); else shape(c, ell(x, G, 16, 4), "#7fd0ff", INK, 3); });
    kern(c, o, "#dbe6ff");
  },
  // Regenwolke zieht über dem Ball mit
  dazu(c, b, t) { regenwolke(c, b.x, b.y - b.r - 26, 20, t); },
};
