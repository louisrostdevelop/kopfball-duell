// Brezelini Kickerini: ofenfrisch glänzend, mit Brezel-Krone, Salzkörnern und Zwirbelbart. Die Krone lebt mit: Sie hüpft beim Tor,
// hebt beim Schreck ab, sackt nach dem Gegentor zusammen, und dabei rieselt das Salz. Der Bart zwirbelt sich nach der Laune.
import { box, clamp, drin, flaeche, flamme, gedreht, glanz, INK, kern, KOPFRUND, kopfLinie, oval, shape, stuecke, svgPfad, teil } from "../../zeichnen.js";

const TEIG = "#b4611f", RINDE = "#7a3b12", LICHT = "#f0b368", BART = "#4a2611", BRAUE = "#3b1f0e", DICK = 0.23;
// Krone um den Knoten (0, 0): zwei Stränge, der zweite liegt über dem ersten
const STRANG = [1, -1].map(s => `M${s * 0.36} .24 Q${s * -0.08} .04 ${s * -0.5} -.12 Q${s * -0.9} -.28 ${s * -0.76} -.54 Q${s * -0.56} -.8 ${s * -0.22} -.68 Q${s * -0.03} -.6 0 -.42`), SITZ = [0.02, -0.8];
// Halstuch, hinten geknotet: dort schauen Knoten und Zipfel am Schuh vorbei
const TUCH = "M-.72 .66 Q.04 1.06 .76 .72 L.62 1.02 Q.04 1.26 -.62 .96 Z", ZIPFEL = "M-.66 .82 L-1.18 .6 L-1.06 .84 L-1.2 1.06 L-.98 1.02 L-.92 1.2 Z", KNOTEN = [-0.7, 0.83];

/** Salzkörner an den Orten, jedes anders gedreht, als ein Pfad */
const koerner = (orte, f = 1) => svgPfad(orte.map(([x, y], i) => { const a = Math.cos(i * 0.9) * f, b = Math.sin(i * 0.9) * f; return [[-0.055, -0.04], [0.05, -0.045], [0.055, 0.035], [-0.045, 0.045]].map(([u, v], k) => `${k ? "L" : "M"}${(x + u * a - v * b).toFixed(3)} ${(y + u * b + v * a).toFixed(3)}`).join(" ") + "Z"; }).join(" "));
const salz = (K, p) => { if (!K.klein) kopfLinie(K.c, p, 0.045, RINDE); flaeche(K.c, p, "#fff"); };
const HAUTSALZ = [[-0.66, -0.36], [0.74, -0.3], [-0.6, 0.5], [0.64, 0.5]], KRONSALZ = [[0.78, -0.4], [-0.76, -0.3], [0.38, -0.7], [-0.42, -0.7], [0.02, 0.06], [-0.26, 0.18]];

/** Eigene Lage aus der Miene: sprung: Krone hebt ab, stauch: sackt zusammen (−) oder streckt sich, kipp: sie sitzt schief, zwirbel: Bartspitzen auf (+) oder ab, riesel: Salz fällt */
function lage(M) {
  const traurig = clamp(-M.lidT / 0.6, 0, 1), kampf = clamp((M.lidT - 0.1) / 0.6, 0, 1), pfosten = clamp(-M.s * M.o * 1.2 - 0.2, 0, 1), gespannt = clamp((M.pup - 1) * 7, 0, 1);
  return {
    sprung: gespannt * 0.03 + M.bogen * 0.04 + pfosten * 0.04 + M.striche * 0.26 - traurig * 0.04,
    stauch: gespannt * 0.08 + M.bogen * 0.06 + kampf * 0.1 + M.striche * 0.1 - M.tropfen * 0.12 - traurig * 0.3 - M.atem * 0.08 - M.kneif * 0.2,
    kipp: M.tropfen * 0.06 + pfosten * 0.22 + kampf * 0.1 - traurig * 0.2 - M.wirbel * 0.28,
    zwirbel: clamp(gespannt * 0.5 + M.bogen + M.atem * 0.3 + kampf * 0.7 + M.striche * 0.9 + M.kneif * 0.2 - M.tropfen * 0.35 - traurig - pfosten * 0.6 - M.wirbel * 0.4, -1.1, 1.15), riesel: Math.max(M.bogen, pfosten, M.striche),
  };
}

export default {
  kopf: {
    form: KOPFRUND, wangen: "#e8653a",
    mienen: {
      ruhe: { s: 0.95, w: 1.15, bh: 0.1 },
      jubel: { o: 1.05, w: 1.45 },
      pfosten: { hoch: 0.5 },
      angst: { hoch: -0.3, w: 1.5 },
      anstrengung: { hoch: -0.3, w: 1.5 },
      schreck: { hoch: 0.4 },
      benommen: { hoch: -0.3, w: 1.4 },
    },
    augen: { x: 0.29, y: -0.12, rx: 0.225, ry: 0.255 }, mund: { y: 0.59, b: 0.27, h: 0.34, unten: 0.88 }, braue: { x: 0.3, y: -0.47, l: 0.28, h: 0.15, col: BRAUE, kante: "#eaa25c" },
    umriss: () => [svgPfad(ZIPFEL), svgPfad(TUCH)],
    vorn(K) {
      const { c } = K;
      drin(c, svgPfad(KOPFRUND), () => { if (!K.klein) { kopfLinie(c, svgPfad(K.li < 0 ? "M-.76 .2 Q-.86 -.36 -.5 -.66" : "M.76 .2 Q.86 -.36 .5 -.66"), 0.1, "rgba(255,226,170,.55)"); glanz(c, K.li * 0.7, 0.42, 0.045, 0.06, 0, 0.45); } });
      salz(K, koerner(HAUTSALZ));
      for (const p of [svgPfad(ZIPFEL), svgPfad(TUCH), oval(...KNOTEN, 0.12, 0.14, -0.3)]) teil(K, p, K.C.acc, 1, 0.06);
      if (!K.klein) for (const [x, y] of [[-1, 0.76], [-0.98, 0.95], [-0.44, 0.9], [-0.16, 1.02], [0.36, 1.01], [0.6, 0.9]]) flaeche(c, oval(x, y, 0.035), "#fff");
    },
    bewegt(K) {
      const { c, M, w } = K, L = lage(M), zeit = K.ruhig ? 0 : K.t, wippt = Math.sin(zeit * 3) * 0.015, freude = Math.min(1, Math.max(0, M.bogen)) * (K.ruhig ? 0 : Math.abs(Math.sin(zeit * 7)) * 0.07);
      const wo = new DOMMatrix().translate(SITZ[0], SITZ[1] - L.sprung - freude).rotate((L.kipp + wippt) * 57.3).scale(1.1 - L.stauch * 0.3, 0.9 * (1 + L.stauch + wippt));
      const S = STRANG.map(d => { const p = new Path2D(); p.addPath(svgPfad(d), wo); return p; }), beide = new Path2D(S[0]); beide.addPath(S[1]);
      return { rand: [[beide, DICK]], malen() {
        for (const p of S) {
          kopfLinie(c, p, DICK + w * 2); kopfLinie(c, p, DICK, RINDE);
          c.save(); c.translate(K.li * 0.022, -0.028); kopfLinie(c, p, DICK * 0.72, TEIG); if (!K.klein) { c.translate(K.li * 0.02, -0.03); kopfLinie(c, p, DICK * 0.17, LICHT); } c.restore();
        }
        c.save(); c.transform(wo.a, wo.b, wo.c, wo.d, wo.e, wo.f); salz(K, koerner(K.klein ? KRONSALZ.slice(0, 2) : KRONSALZ, 1.15)); c.restore();
      } };
    },
    ueber(K) { // Zwirbelbart, darüber die Knollennase; rieselndes Salz
      const { c, M, w, gx } = K, hoch = M.o * 0.07, L = lage(M), z = Math.round(L.zwirbel * 12) / 12;
      const y = (v, f) => (v - z * f).toFixed(2), spitze = svgPfad(`M0 -.08 Q.22 -.17 .42 ${y(0, 0.02)} Q.6 ${y(0.1, 0.1)} .66 ${y(-0.03, 0.13)} Q.67 ${y(-0.13, 0.12)} .57 ${y(-0.12, 0.1)} Q.62 ${y(-0.27, 0.12)} .75 ${y(-0.17, 0.14)} Q.86 ${y(-0.02, 0.14)} .72 ${y(0.14, 0.1)} Q.54 ${y(0.29, 0.06)} .28 .18 Q.12 .14 0 .09 Z`);
      for (const s of [-1, 1]) {
        c.save(); c.translate(gx + 0.03 + s * M.o * 0.02, 0.28 - hoch); c.scale(s > 0 ? 0.8 : -0.94, 1); c.rotate(-z * 0.1 + (K.ruhig ? 0 : Math.sin(K.t * 3) * 0.02)); flaeche(c, spitze, BART); if (!K.klein) kopfLinie(c, svgPfad("M.12 -.03 Q.26 -.06 .38 .05"), 0.045, "#96592e"); kopfLinie(c, spitze, w * 0.85); c.restore();
      }
      const n = oval(gx + 0.05, 0.14 - hoch * 0.5, 0.165, 0.13); teil(K, n, "#e8984c", 0.85, 0.05); if (!K.klein) glanz(c, gx + 0.05 + K.li * 0.06, 0.09 - hoch * 0.5, 0.045, 0.03);
      if (K.klein || K.ruhig || L.riesel < 0.5) return;
      for (let i = 0; i < 6; i++) { const f = (K.t * 0.9 + i * 0.37) % 1, g = 1 - f * 0.4; c.save(); c.translate((i % 2 ? 1 : -1) * (1.2 + (i * 0.13) % 0.3 + f * 0.25), -1.2 + f * f * 1.7); c.scale(g * 1.5, g * 1.5); salz(K, koerner([[0, 0]], 1.3)); c.restore(); }
    },
  },
  // Brezel-Looping: Ofenglut mit Brezeln und Salz
  spur(c, o) {
    flamme(c, o.B, o.r, [["#8a3f12", 1.75, 0.95], ["#e8791e", 1.4, 0.8], ["#ffcf70", 1.05, 0.55]], o.t, 0.2, 3);
    stuecke(c, o.B, 3, (p, k, z) => {
      const x = p.x + p.nx * (z - 0.5) * 80, y = p.y + p.ny * (z - 0.5) * 80 + k * 14;
      if (p.id % 9) { shape(c, box(x - 4, y - 4, 8, 8, 1), "#fff", INK, 3); return; }
      gedreht(c, x, y, z * 2 - 1 + k * 2, () => { c.lineCap = "round"; for (const [lw, col] of [[14, INK], [7.5, "#c9752c"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(-13, 13); c.bezierCurveTo(20, -4, 24, -22, 9, -19); c.quadraticCurveTo(0, -16, 0, -6); c.quadraticCurveTo(0, -16, -9, -19); c.bezierCurveTo(-24, -22, -20, -4, 13, 13); c.stroke(); } });
    });
    kern(c, o, "#fff0cf");
  },
};
