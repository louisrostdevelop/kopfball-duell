// Gamer: die ganze Nacht wach. Headset mit Leuchtring und Mikro, Augenringe, Strubbelhaare. Das Headset spielt mit: der Ring
// leuchtet nach der Laune, es hüpft vor Schreck und rutscht in die Stirn, wenn es schlecht läuft; die Augen werden beim Tor zu Pixeln und benommen zum Ladekreis („Lag“).
import { augenpaar, flaeche, glanz, INK, kern, KOPFRUND, kopfLinie, oval, spurBand, stuecke, svgPfad, TAU, teil } from "../../zeichnen.js";

const HAAR = "#6b4226", HELL = "#a06a3d", PLASTIK = "#343a58", BAND = "#7683cc", STREIF = "#c9d3ff", SCHATTEN = "#272b42", E = { x: 0.3, y: 0.03, rx: 0.28, ry: 0.32 };
const FRISUR = "M-.95 -.08 Q-1.12 -.6 -.86 -.88 Q-.62 -1.2 -.24 -1.14 Q-.2 -1.34 .04 -1.42 Q-.02 -1.24 .1 -1.14 Q.24 -1.3 .44 -1.28 Q.36 -1.16 .42 -1.08 Q.86 -1 .96 -.62 Q1.02 -.34 .95 -.1 Q.88 -.42 .7 -.56 Q.72 -.5 .67 -.47 Q.5 -.62 .3 -.64 Q.34 -.5 .26 -.42 Q.1 -.64 -.12 -.66 Q-.12 -.52 -.24 -.44 Q-.3 -.6 -.42 -.64 Q-.8 -.46 -.95 -.08 Z";
const TOLLE = "M-.3 -1.04 Q-.26 -1.32 .04 -1.46 Q-.02 -1.28 .1 -1.18 Q.24 -1.34 .46 -1.32 Q.36 -1.18 .38 -1.02 Q.06 -.92 -.3 -1.04 Z";   // liegt vor dem Bügel und stellt sich vor Schreck auf
const BUEGEL = "M-1 -.16 A1.02 1.02 0 0 1 1 -.16", muschel = s => svgPfad(s < 0 ? "M-1.14 -.26 Q-1.14 -.36 -1.02 -.36 L-.94 -.36 Q-.8 -.36 -.8 -.2 L-.8 .28 Q-.8 .42 -.94 .42 L-1.02 .42 Q-1.14 .42 -1.14 .32 Q-1.22 .02 -1.14 -.26 Z" : "M1.14 -.26 Q1.14 -.36 1.02 -.36 L.96 -.36 Q.84 -.36 .84 -.2 L.84 .28 Q.84 .42 .96 .42 L1.02 .42 Q1.14 .42 1.14 .32 Q1.22 .02 1.14 -.26 Z");
/** Farbe des Leuchtrings: hinten gelb, vorn blau, ruhig atmend; bei großen Gefühlen beide gleich */
function licht(K, s) {
  const { M } = K;
  if (M.bogen > 0.5) return "#5dff9b"; if (M.kneif > 0.5 || M.bt > 0.7) return "#ff4a5e"; if (M.traene > 0.5 || M.wirbel > 0.5) return "#7d86a8"; if (M.striche > 0.5 || M.hoch > 1.05) return "#ffe14d";
  const hell = K.uhr && !K.ruhig ? 60 + Math.sin(K.t * 1.6) * 7 : 60;
  return s < 0 ? `hsl(50,100%,${hell}%)` : `hsl(229,100%,${hell}%)`;
}
/** Lage des Headsets als Matrix: hüpft, rutscht in die Stirn, sitzt benommen schief */
function sitz(K) {
  const { M } = K, truebe = Math.max(0, -M.s) * (1 - Math.min(1, M.hoch)) * (1 - M.v), a = 0.2 * truebe + 0.16 * M.wirbel, takt = K.ruhig ? 0 : Math.sin(K.t * 9) * 0.045 * M.bogen + Math.sin(K.t * 19) * 0.014 * M.tropfen;
  return { a: Math.cos(a), b: Math.sin(a), c: -Math.sin(a), d: Math.cos(a), e: 0, f: 0.24 * truebe + 0.05 * M.wirbel - 0.12 * Math.max(0, M.hoch - M.bogen) - 0.03 * M.bogen + takt };
}
/** Bild aus Pixeln: Zeilen mit # um (x, y) */
function pixel(c, zeilen, x, y, g) { c.fillStyle = INK; zeilen.forEach((z, j) => [...z].forEach((q, i) => { if (q === "#") c.fillRect(x + (i - z.length / 2) * g, y + (j - zeilen.length / 2) * g, g * 1.04, g * 1.04); })); }

export default {
  kopf: {
    form: KOPFRUND, wangen: false,
    mienen: { ruhe: { oben: 0.14, s: 0.45, schief: 0.25, w: 0.8, bt: -0.12, bh: 0.1 }, gespannt: { pup: 1.25, o: 0.24 }, kampf: { o: 0.95, z: 0, w: 1.15, s: -0.3, pup: 0.6, oben: 0.08 }, jubel: { w: 1.35 } },
    augen: E, braue: { x: 0.32, y: -0.39, l: 0.26, h: 0.1, col: HAAR }, mund: { y: 0.53, b: 0.27, h: 0.42, x: -0.04 },
    umriss: () => [svgPfad(FRISUR)],
    bewegt(K) {
      const { c, w } = K, m = sitz(K), b = svgPfad(BUEGEL), mit = p => { const q = new Path2D(); q.addPath(p, m); return q; };
      const auf = 1 + 0.32 * Math.max(0, K.M.hoch - K.M.bogen), tolle = new Path2D(); tolle.addPath(svgPfad(TOLLE), { a: 1, b: 0, c: 0, d: auf, e: 0, f: (auf - 1) * 1.02 });
      return { rand: [[mit(b), 0.15], mit(muschel(-1)), mit(muschel(1)), tolle], malen() {
        c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
        kopfLinie(c, b, 0.16 + w); kopfLinie(c, b, 0.16, BAND); if (!K.klein) kopfLinie(c, b, 0.045, STREIF);
        for (const s of [-1, 1]) {
          const p = muschel(s); flaeche(c, p, K.klein ? PLASTIK : SCHATTEN); if (!K.klein) flaeche(c, oval(s * 0.98 + K.li * 0.05, 0, 0.13, 0.36), PLASTIK);
          kopfLinie(c, p, w * (K.klein ? 0.62 : 1)); kopfLinie(c, oval(s * 0.99, 0.03, 0.075, 0.23), 0.075, licht(K, s)); if (!K.klein) glanz(c, s * 0.99 + K.li * 0.09, -0.24, 0.035, 0.05, 0, 0.55);
        }
        c.restore();
        flaeche(c, tolle, HAAR); kopfLinie(c, tolle, w * (K.klein ? 0.62 : 1)); if (!K.klein) kopfLinie(c, svgPfad("M-.1 -1.12 Q-.08 -1.22 -.02 -1.28"), 0.05, HELL);
      } };
    },
    vorn(K) {
      const { c } = K;
      if (!K.klein) for (const s of [-1, 1]) flaeche(c, oval(0.16 + s * E.x, E.y + 0.29, 0.22, 0.14), "#d3a3b0");
      teil(K, svgPfad(FRISUR), HAAR, 1, 0.12, 0.3);
      if (!K.klein) for (const d of ["M-.02 -1.28 Q0 -1.18 .06 -1.12", "M-.62 -.58 Q-.3 -.86 .1 -.84", "M.5 -.76 Q.68 -.7 .78 -.58"]) kopfLinie(c, svgPfad(d), 0.06, HELL);
    },
    gesicht: {
      augen(K) {
        const { c, M } = K;
        if (M.bogen > 0.52) { for (const s of [-1, 1]) pixel(c, ["..##..", ".####.", "##..##", "#....#"], K.gx + s * E.x, E.y - 0.05, 0.095); return; }
        if (M.wirbel > 0.5) { // Verbindung weg: Ladekreis
          for (const s of [-1, 1]) {
            const x = K.gx + s * E.x, p = oval(x, E.y, E.rx, E.ry), an = K.ruhig ? 0 : Math.floor(K.t * 10); flaeche(c, p, "#e9efff");
            for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, f = ((i - an) % 8 + 8) % 8 / 7; c.globalAlpha = 0.18 + 0.82 * f; flaeche(c, oval(x + Math.cos(a) * 0.15, E.y + Math.sin(a) * 0.17, 0.045), INK); }
            c.globalAlpha = 1; kopfLinie(c, p, K.w * 0.85);
          }
          return;
        }
        augenpaar(K, E, K.C);
      },
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M.02 .33 Q.13 .38 .02 .42"), w * 0.75); c.restore(); },
    ueber(K) { // Mikro: klappt weg, wenn der Mund aufgeht
      const { c, M, w } = K, m = sitz(K), auf = Math.min(1, M.o * M.w), x = 0.62 + auf * 0.1, y = 0.68 + auf * 0.06, p = new Path2D(); p.moveTo(0.98, 0.36); p.quadraticCurveTo(0.98, y + 0.06, x, y);
      c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); kopfLinie(c, p, w * 1.9); kopfLinie(c, p, w * 0.85, "#8993c4");
      const kapsel = oval(x - 0.03, y, 0.12, 0.09, -0.2); flaeche(c, kapsel, PLASTIK); kopfLinie(c, kapsel, w * 0.9); if (!K.klein) glanz(c, x - 0.03 + K.li * 0.03, y - 0.03, 0.035, 0.02, 0, 0.5); c.restore();
    },
  },
  // Aimbot: Zielrahmen am Ball, Messpunkte mit Kästchen auf der Bahn
  spur(c, o) {
    spurBand(c, o.B, 13, INK, 0, 0.9); spurBand(c, o.B, 7, "#ff3d6e", 0, 0.9);
    stuecke(c, o.B, 5, (p, k) => { const s = 16 + k * 8; for (const [lw, col] of [[11, INK], [6, "#ff3d6e"]]) { c.lineWidth = lw; c.strokeStyle = col; c.strokeRect(p.x - s, p.y - s, s * 2, s * 2); } });
    if (o.an) { const s = o.r * (1.65 + 0.12 * Math.sin(o.t * 16)); c.lineCap = "square"; c.lineJoin = "miter"; for (const [lw, col] of [[14, INK], [7.5, "#ff3d6e"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(o.x + u * s, o.y + v * s * 0.45); c.lineTo(o.x + u * s, o.y + v * s); c.lineTo(o.x + u * s * 0.45, o.y + v * s); } c.stroke(); } }
    kern(c, o, "#ffd9e3");
  },
  // Fadenkreuz im Tor, gestrichelte Linie vom Ball dorthin
  dazu(c, b, t, { ziel }) {
    const s = 30 - Math.min(1, b.fxT / 0.3) * 12;
    c.strokeStyle = "rgba(255,61,110,.9)"; c.lineWidth = 3;
    c.beginPath(); c.arc(ziel.x, ziel.y, s, 0, TAU); c.stroke();
    c.beginPath(); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([u, v]) => { c.moveTo(ziel.x + u * (s - 8), ziel.y + v * (s - 8)); c.lineTo(ziel.x + u * (s + 8), ziel.y + v * (s + 8)); }); c.stroke();
    c.setLineDash([6, 6]); c.globalAlpha = 0.6; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(ziel.x, ziel.y); c.stroke();
  },
};
