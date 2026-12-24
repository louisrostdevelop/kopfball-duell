// Bolt: der Schnellste. Gelber Irokese wie ein Blitz, nach hinten gefegt, rasierte Seiten, Blitz an der Schläfe.
// Der Kamm steht unter Strom: Er lädt sich beim Super auf und knistert, stellt sich vor Schreck steil auf und klappt bei Kummer um.
import { drin, flaeche, hash, INK, kern, kopfLinie, misch, svgPfad, TAU, teil } from "../../zeichnen.js";

const GELB = "#ffd43b", GRUND = "#ff9f1c", HELL = "#fff3a6", RASUR = "#ad784c";
const FORM = "M0 -.957 C.58 -.957 .957 -.56 .957 -.04 C.957 .4 .74 .72 .42 .9 Q0 1.05 -.42 .9 C-.74 .72 -.957 .4 -.957 -.04 C-.957 -.56 -.58 -.957 0 -.957 Z";
const BLITZ = "M-.62 -.42 L-.87 -.05 L-.71 -.07 L-.81 .26 L-.5 -.19 L-.66 -.17 L-.46 -.46 Z";
// Zacken von hinten nach vorn: Tal davor x, y, Richtung (0 = oben, − nach hinten), Länge
const TAL = [[-0.86, -0.4], [-0.82, -0.86], [-0.5, -1.08], [-0.1, -1.16], [0.28, -1.12], [0.62, -0.72]], ZACKE = [[-1.35, 0.56], [-0.95, 0.72], [-0.58, 0.84], [-0.2, 0.74], [0.62, 0.44]];
// bei Kummer klappt der Kamm auseinander: hinten hängen zwei breite Zacken, vorn kippt eine in die Stirn
const WELK = [[-2, 0.46], [-1.5, 0.62], [-0.85, 0.42], [1.2, 0.5], [1.9, 0.42]];
const BOGEN = 0.12;   // Dicke des Lichtbogens
const zu = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

function kamm(K) {
  const { M } = K, gespannt = zu(M.pup, 1, 1.14), kampf = zu(M.z, 0.5, 0.95) * zu(M.bt, 0.4, 0.8) * (1 - M.kneif), schreck = Math.max(M.striche, zu(-M.s * M.o, 0.5, 1)), t = K.ruhig ? 0 : K.t;
  const auf = 0.75 * schreck + 0.3 * kampf - 0.35 * M.kneif, lang = (K.uhr ? 1 : K.klein ? 0.5 : 0.68) + 0.12 * M.bogen + 0.24 * kampf + 0.22 * schreck - 0.1 * M.tropfen - 0.14 * M.atem + 0.06 * gespannt, wild = 0.035 + 0.06 * M.bogen + 0.03 * kampf;
  const S = ZACKE.map(([a0, l0], i) => {
    const a = a0 + (WELK[i][0] - a0) * M.traene, l = l0 + (WELK[i][1] - l0) * M.traene;
    const w = a * (1 - auf) - 0.18 * M.tropfen - 0.12 * M.atem + 0.28 * gespannt + 0.4 * M.wirbel * (i % 2 ? 1 : -1) + Math.sin(t * 5 - i * 0.7) * wild, x = (TAL[i][0] + TAL[i + 1][0]) / 2, y = (TAL[i][1] + TAL[i + 1][1]) / 2;
    return { x: x + Math.sin(w) * l * lang, y: y - Math.cos(w) * l * lang, w, n: l * lang };
  });
  // jede große Zacke hat hinten einen Knick wie ein Blitz
  const p = new Path2D(); p.moveTo(...TAL[0]); const knick = 0.03 + 0.1 * (1 - M.traene);
  S.forEach(({ x, y, w, n }, i) => {
    const c = Math.cos(w), s = Math.sin(w), [vx, vy] = TAL[i];
    if (i && i < 4) { const mx = vx + (x - vx) * 0.45, my = vy + (y - vy) * 0.45; p.lineTo(mx - c * 0.03, my - s * 0.03); p.lineTo(mx - c * knick - s * n * 0.02, my - s * knick + c * n * 0.02); }
    p.lineTo(x, y); p.lineTo(...TAL[i + 1]);
  });
  for (const q of [[0.42, -0.66], [0.3, -0.8], [0.08, -0.68], [-0.08, -0.84], [-0.32, -0.66], [-0.44, -0.78], [-0.66, -0.5], [-0.72, -0.58]]) p.lineTo(...q);
  p.closePath(); return { p, S, kampf };
}

export default {
  kopf: {
    orte: { tropfen: [0.93, -0.42] },
    form: FORM, wangen: "#e8876b",
    mienen: { ruhe: { s: 0.65, schief: 0.7, w: 0.95, bt: 0.38, bh: -0.1, ba: 0.5, oben: 0.12, lidT: 0.35 }, jubel: { schief: 0.2, w: 1.6 }, gespannt: { schief: 0.4, w: 1.05 } },
    augen: { x: 0.3, y: 0.03, rx: 0.285, ry: 0.32 }, braue: { x: 0.33, y: -0.4, l: 0.28, h: 0.13, col: "#8f6207" }, mund: { y: 0.57, b: 0.29, h: 0.42 },
    vorn(K) {
      const { c } = K, F = svgPfad(FORM);
      drin(c, F, () => { flaeche(c, svgPfad("M-1.1 -.12 Q-.72 -.6 -.1 -.62 Q.66 -.6 1.1 -.24 L1.1 -1.2 L-1.1 -1.2 Z"), RASUR); if (!K.klein) kopfLinie(c, svgPfad("M-.84 -.34 l.06 -.08 M-.74 -.52 l.06 -.08 M.72 -.52 l.05 -.08 M.84 -.42 l.04 -.08"), 0.035, "#8a5a34"); });
      kopfLinie(c, F, K.w);
    },
    bewegt(K) {
      const { c, M } = K, H = kamm(K);
      // Super: ein Lichtbogen springt über die drei großen Spitzen
      let bogen;
      if (H.kampf > 0.3) {
        const takt = K.ruhig ? 0 : Math.floor(K.t * 5); bogen = new Path2D(); bogen.moveTo(H.S[1].x, H.S[1].y);
        for (const i of [2, 3]) for (let k = 1, v = H.S[i - 1], z = H.S[i]; k < 5; k++) bogen.lineTo(v.x + (z.x - v.x) * k / 4, v.y + (z.y - v.y) * k / 4 - (k < 4 ? 0.02 + ((k + takt) % 2 ? 0.1 : -0.1) : 0));
      }
      return { rand: bogen ? [H.p, [bogen, BOGEN]] : [H.p], malen() {
        teil(K, H.p, GELB, 1, 0.1, 0.24, 0);
        if (!K.klein) {
          drin(c, H.p, () => {
            flaeche(c, svgPfad("M-.95 -.3 L-.9 -.86 L-.72 -.76 L-.56 -1.04 L-.36 -.88 L-.12 -1.12 L.06 -.9 L.3 -1.08 L.44 -.84 L.7 -.8 L.6 -.6 Z"), GRUND);
            for (const { x, y, w, n } of H.S.slice(1, 4)) { const s = Math.sin(w), q = Math.cos(w), p = new Path2D(); p.moveTo(x - s * n * 0.3, y + q * n * 0.3); p.lineTo(x - s * n * 0.62 + q * 0.02, y + q * n * 0.62); kopfLinie(c, p, 0.06 + 0.05 * H.kampf, HELL); }
          });
          kopfLinie(c, H.p, K.w);
        }
        const b = svgPfad(BLITZ), an = Math.max(H.kampf, 0.6 * M.bogen); kopfLinie(c, b, K.w * (K.klein ? 1 : 1.3)); flaeche(c, b, misch(GELB, "#fffbe0", an));
        if (bogen) { kopfLinie(c, bogen, BOGEN + K.w); kopfLinie(c, bogen, BOGEN, GELB); kopfLinie(c, bogen, BOGEN * 0.42, "#fff"); }
      } };
    },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M.02 .3 L.13 .39 L.02 .42"), w * 0.8); c.restore(); },
  },
  // Donner: gezackter Blitz als Bahn, kleine Entladungen am Ball
  spur(c, o) {
    const B = o.B.filter((p, i) => !i || p.id % 3 === 0);
    for (const [w, col] of [[26, INK], [17, "#ffb800"], [8, "#fffbd0"]]) { c.lineJoin = "miter"; c.lineCap = "round"; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); B.forEach((p, i) => { const q = i ? (p.id % 2 ? 1 : -1) * 24 : 0, x = p.x + p.nx * q, y = p.y + p.ny * q; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke(); }
    const s = Math.floor(o.t * 5);
    for (let k = 0; k < (o.hi ? 4 : 2); k++) { const a = hash(s + k * 9) * TAU, r = o.r; for (const [w, col] of [[9, INK], [4.5, "#ffe14d"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); c.lineTo(o.x + Math.cos(a + 0.35) * r * 1.6, o.y + Math.sin(a + 0.35) * r * 1.6); c.lineTo(o.x + Math.cos(a - 0.1) * r * 1.8, o.y + Math.sin(a - 0.1) * r * 1.8); c.lineTo(o.x + Math.cos(a + 0.15) * r * 2.5, o.y + Math.sin(a + 0.15) * r * 2.5); c.stroke(); } }
    kern(c, o, "#fff3a0");
  },
};
