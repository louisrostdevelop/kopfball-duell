// Tank: grimmiger Brocken mit weichem Kern. Glatze, Schweißband, buschige Brauen, Lockenbart. Der Bart geht mit dem Kiefer mit, das
// Band rutscht, seine Enden flattern, und vor dem Superschuss dampfen die Ohren.
import { drin, flaeche, G, glanz, INK, kern, kopfLinie, mund, oval, stuecke, svgPfad, teil, wolke } from "../../zeichnen.js";

const BART = "#a94f22", DUNKEL = "#773818", HELL = "#d98244", BUSCH = "#8a3c18", DAMPF = "M-.26 .12 Q-.36 -.02 -.2 -.1 Q-.14 -.3 .04 -.22 Q.24 -.3 .24 -.08 Q.38 .04 .22 .14 Q.1 .26 -.02 .18 Q-.16 .26 -.26 .12 Z", klemm = v => Math.max(0, Math.min(1, v));
/** Kopf mit hoher Glatze: über dem Schweißband bleibt Platz */
const FORM = "M0 -1.13 C.58 -1.13 .957 -.68 .957 -.06 C.957 .55 .55 .957 0 .957 C-.55 .957 -.957 .55 -.957 -.06 C-.957 -.68 -.58 -1.13 0 -1.13 Z";
/** Vollbart: zur Mitte hin am längsten, seitlich kurz (dort bleibt der Teamring am Boden frei). Er sinkt mit dem Kiefer (d) und schaukelt nach (q), sträubt sich beim Super zur Seite, plustert sich vor Angst auf (z zieht die Locken nach außen), schwingt benommen zur Seite und hängt bei Kummer lang und schmal herab. hell > 0: die beleuchtete Fläche, auf der Schattenseite und unten schmaler */
function bart(K, hell = 0) {
  const { M, li } = K, kummer = klemm(-M.lidT * 1.25), angst = klemm(M.tropfen), z = Math.max(klemm(M.lidT * 1.8 - 0.8), klemm(M.kneif), angst * 0.65), d = M.o * 0.1 + 0.02 * M.hoch + 0.17 * kummer - 0.07 * angst;
  const q = (K.ruhig ? 0 : Math.sin(K.t * 2.8) * 0.018 + Math.sin(K.t * 11) * 0.035 * klemm(M.bogen) + Math.sin(K.t * 19) * 0.02 * angst) - klemm(M.wirbel) * (0.2 + (K.ruhig ? 0 : Math.sin(K.t * 4) * 0.08));
  const n = (x0, y0, f = 1) => { const x = x0 * (1 - 0.16 * kummer * f); return `${(x + q * f + li * hell * Math.max(0, 1.1 - x * li)).toFixed(3)} ${(y0 + d * f - hell * y0).toFixed(3)}`; };
  const l = (x, y, f = 1) => n(x * (1 + 0.24 * z), y + 0.07 * z, f);   // Außenpunkt einer Locke
  return new Path2D(`M-.97 -.06 Q-1.2 .06 -1.12 .24 Q${l(-1.28, 0.36, 0.2)} ${n(-1.04, 0.45, 0.3)} Q${l(-1.05, 0.66, 0.4)} ${n(-0.74, 0.67, 0.5)} Q${l(-0.6, 0.93, 0.7)} ${n(-0.32, 0.92)} Q${l(0, 1.24)} ${n(0.32, 0.93)} Q${l(0.6, 0.92, 0.7)} ${n(0.74, 0.66, 0.5)} Q${l(1.05, 0.64, 0.4)} ${n(1.04, 0.43, 0.3)} Q${l(1.28, 0.34, 0.2)} 1.12 .23 Q1.2 .06 .97 -.06 Q.86 .36 .6 .34 Q.16 .24 -.3 .34 Q-.78 .38 -.97 -.06 Z`);
}
/** Schweißband: rutscht bei Kummer und Anstrengung nach unten, hüpft vor Schreck hoch; auf die Kopfform beschnitten */
function band(K) {
  const { M } = K, h = klemm(-M.lidT * 1.25) * 0.1 + klemm(M.kneif) * 0.06 - klemm(M.hoch) * 0.05, u = -0.42 + h, o = -0.74 + h;
  const k = 0.13 * klemm(M.wirbel) + 0.07 * klemm(M.tropfen);   // sitzt schief
  return new Path2D(`M-1.2 ${u + 0.1 + k} Q0 ${u - 0.24} 1.2 ${u + 0.1 - k} L1.2 ${o + 0.1 - k} Q0 ${o - 0.22} -1.2 ${o + 0.1 + k} Z`);
}
/** Zwei Bandenden am Knoten hinten: Winkel (+ hängt), Biegung, Länge. Sie flattern mit der Laune */
const ENDEN = [0.5, 0.5, 0.46], LAGE = { froh: [-1.1, 0.5, 0.6], schreck: [-1.6, 0.5, 0.66], kampf: [-0.85, 0.9, 0.62], kummer: [0.8, 0.75, 0.56], angst: [0.1, 1, 0.52], wirbel: [-0.75, 1.7, 0.66] };
const KNOTEN = [-0.87, -0.55];
function enden(K) {
  const { M, t } = K, k = { froh: klemm(M.bogen), schreck: klemm(M.hoch * (1 - M.bogen)), kampf: klemm(Math.max(M.lidT * 1.8 - 0.8, M.kneif)), angst: klemm(M.tropfen), wirbel: klemm(M.wirbel), kummer: klemm(-M.lidT * 1.25) };
  const [a0, b, L] = ENDEN.map((v, i) => { let q = v; for (const n in k) q += (LAGE[n][i] - v) * k[n]; return q; }), weh = K.ruhig ? 0 : Math.sin(t * 3) * 0.1 + Math.sin(t * 12) * 0.16 * Math.max(k.froh, k.kampf, k.angst), p = new Path2D();
  for (const s of [-1, 1]) {
    const a = a0 + s * 0.36 + weh, e = a + b * 0.8 + s * 0.12, l = L * (s < 0 ? 1 : 0.84), mx = KNOTEN[0] - Math.cos(a) * l * 0.5, my = KNOTEN[1] + Math.sin(a) * l * 0.5, x = mx - Math.cos(e) * l * 0.5, y = my + Math.sin(e) * l * 0.5, u = Math.sin(e), v = Math.cos(e), P = (h, r) => `${(x + u * h - v * r).toFixed(3)} ${(y + v * h + u * r).toFixed(3)}`, Q = h => `${(mx + Math.sin(a) * h).toFixed(3)} ${(my + Math.cos(a) * h).toFixed(3)}`;
    p.addPath(new Path2D(`M${KNOTEN[0]} ${KNOTEN[1] - 0.04} Q${Q(-0.08)} ${P(-0.12, 0.05)} L${P(0, -0.05)} L${P(0.12, 0.05)} Q${Q(0.08)} ${KNOTEN[0]} ${KNOTEN[1] + 0.04} Z`));
  }
  return p;
}
const ohr = s => oval(s * 1.01, -0.12, 0.18, 0.21);

export default {
  kopf: {
    form: FORM, wangen: "#e58a6a",
    mienen: {
      ruhe: { oben: 0.13, lidT: 0.4, bh: -0.12, bt: 0.62, s: -0.32, w: 0.9 }, jubel: { bh: 0.55, o: 1.05, lidT: 0 }, gespannt: { bt: 0.25, lidT: 0 }, kampf: { o: 0.52 }, anstrengung: { o: 0.44 }, angst: { o: 0, v: 1, s: -0.5, w: 0.8, lidT: 0 }, traurig: { w: 0.9, v: 0.35, s: -1.2 }, schreck: { lidT: 0 }, pfosten: { lidT: 0 },
    },
    augen: { x: 0.285, y: -0.03, rx: 0.255, ry: 0.27 }, braue: { x: 0.31, y: -0.33, l: 0.29, h: 0.13, col: BUSCH, kante: "#f3bd8e" }, mund: { y: 0.57, b: 0.29, h: 0.4 },
    orte: { tropfen: [1.04, -0.42], atem: [1.62, 0.34], kopf: [1.2, -0.3, -0.1], hoch: [1.4, -0.2, 0.3], striche: [1.34, 1.56] },
    umriss: () => [ohr(-1), ohr(1)],
    hinten(K) { for (const s of [-1, 1]) { teil(K, ohr(s), K.C.skin, 1, 0.06); if (!K.klein) kopfLinie(K.c, svgPfad(s < 0 ? "M-1.08 -.2 Q-1.13 -.1 -1.05 -.02" : "M1.08 -.2 Q1.13 -.1 1.05 -.02"), K.w * 0.7); } },
    vorn(K) { glanz(K.c, K.li * 0.34, -0.95, 0.15, 0.05, K.li * 0.42, 0.9); },
    bewegt(K) {
      const { c, M } = K, B = bart(K), S = band(K), E = enden(K), F = svgPfad(FORM);
      return { rand: [B, E], malen() {
        const strich = K.w * (K.klein ? 0.62 : 1), knoten = oval(...KNOTEN, 0.1, 0.13, 0.3); flaeche(c, E, K.C.acc); kopfLinie(c, E, strich * 0.85); drin(c, F, () => { flaeche(c, S, K.C.acc); if (!K.klein) { c.save(); c.translate(0, 0.1); kopfLinie(c, S, 0.09, "#ffc27a"); c.restore(); } kopfLinie(c, S, strich * 0.85); }); kopfLinie(c, F, K.w); flaeche(c, knoten, K.C.acc); kopfLinie(c, knoten, strich * 0.85); flaeche(c, B, K.klein ? BART : DUNKEL);
        if (!K.klein) flaeche(c, bart(K, 0.075), BART);
        kopfLinie(c, B, strich); if (K.klein) return;
        const d = M.o * 0.1;
        c.save(); c.translate(0, d); for (const q of ["M-.88 .26 Q-.86 .44 -.7 .5", "M-.48 .64 Q-.42 .78 -.26 .8", "M.92 .22 Q.94 .38 .82 .47", "M.54 .66 Q.48 .77 .34 .8"]) kopfLinie(c, svgPfad(q), 0.055, HELL); c.restore();
        const dampf = klemm((M.lidT - 0.45) * 2.2) + klemm(M.kneif);
        if (dampf > 0.05) for (const s of [-1, 1]) { // Wölkchen aus den Ohren, links und rechts abwechselnd
          const f = K.ruhig ? 0.45 : (K.t * 1.1 + (s > 0 ? 0.5 : 0.1)) % 1, g = Math.sin(Math.PI * Math.min(1, f * 1.15 + 0.1)) * dampf, W = svgPfad(DAMPF);
          if (g > 0.05) { c.save(); c.translate(s * (1.26 + f * 0.34), -0.12 - f * 0.2); c.scale(s * g, g); kopfLinie(c, W, K.w * 2.6 / g, "#fff"); kopfLinie(c, W, K.w * 1.5 / g); flaeche(c, W, "#fff"); kopfLinie(c, svgPfad("M-.1 .06 Q0 .14 .1 .05"), 0.05, "#a9bfe0"); c.restore(); }
        }
      } };
    },
    gesicht: {
      mund(K) { // Mund sitzt in dunklerem Bart, damit er sich absetzt; bei Kummer rutscht er unter dem Schnurrbart hervor
        const { M, c, w } = K, x = K.gx, kummer = klemm(-M.lidT * 1.25), y = 0.57 + (M.s < 0 ? 0.03 : 0) + 0.17 * kummer;
        if (!K.klein) flaeche(c, oval(x, y + M.o * 0.08, 0.34 + M.w * 0.06, 0.2 + M.o * 0.08), "#8c3d19");
        if (M.o < 0.12 && M.zunge < 0.3 && kummer < 0.5 && M.s < 0.3) { // geschlossen: nur die vorgeschobene Unterlippe, vor Angst bebt sie
          const z = K.ruhig ? 0 : Math.sin(K.t * 23) * 0.02 * klemm(M.tropfen), v = 0.05 * klemm(M.v); c.save(); c.translate(x + z, 0.58);
          const p = new Path2D(`M-.2 0 Q-.1 ${-0.03 - v} 0 ${v} Q.1 ${v * 2} .2 0 Q.19 .17 0 .17 Q-.19 .17 -.2 0 Z`); flaeche(c, p, "#ef9a84"); if (!K.klein) glanz(c, K.li * 0.06, 0.095, 0.05, 0.02); kopfLinie(c, p, w * 0.9); c.restore(); return;
        }
        mund(K, x, y, { b: 0.29, h: 0.4, unten: 0.94 });
      },
    },
    ueber(K) { // Schnurrbart: hebt und teilt sich mit dem Mund, darüber die Knollennase
      const { c, M, w, gx } = K, hoch = Math.max(M.o * 0.1, M.s < 0 ? -M.s * 0.05 : 0), kummer = klemm(-M.lidT * 1.25), kipp = -0.1 * M.s - M.o * 0.12 + 0.42 * kummer;
      for (const s of [-1, 1]) {
        c.save(); c.translate(gx + s * (M.o * 0.035 + 0.02 * kummer), 0.41 - hoch); c.scale(s, 1); c.rotate(kipp);
        const p = svgPfad("M-.02 -.08 Q.24 -.2 .48 .02 Q.56 .1 .62 0 Q.62 .24 .36 .17 Q.12 .13 -.02 .07 Z"); flaeche(c, p, "#c9682f"); if (!K.klein) kopfLinie(c, svgPfad("M.12 -.05 Q.28 -.08 .4 .03"), 0.05, "#eda063"); kopfLinie(c, p, w * 0.8); c.restore();
      }
      const n = oval(gx + 0.05, 0.27 - hoch * 0.4, 0.17, 0.125); teil(K, n, "#ef9a78", 0.8, 0.05); if (!K.klein) glanz(c, gx + 0.05 + K.li * 0.06, 0.22 - hoch * 0.4, 0.045, 0.03);
    },
  },
  // Riesenball: Druckwellen vor sich her, Staub am Boden
  spur(c, o) {
    const tief = G - o.y < o.r * 3;
    stuecke(c, o.B, 4, (p, k) => { const w = Math.atan2(p.ny, p.nx) - Math.PI / 2, r = o.r * (1.05 - k * 0.35); for (const [lw, col] of [[22, INK], [14, k < 0.4 ? "#ffd27a" : "#ff9f43"]]) { c.lineWidth = lw * (1 - k * 0.6); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.arc(p.x, p.y, r, w + Math.PI - 0.95, w + Math.PI + 0.95); c.stroke(); } });
    if (tief) stuecke(c, o.B, 5, (p, k, z) => wolke(c, p.x + (z - 0.5) * 50, G - 6 - k * 26, 10 + k * 14, "#e7d3b4"));
    kern(c, o, "#ffd9a0", 1.12);
  },
};
