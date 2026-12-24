// Rocco: Rennpilot. Dicke Tolle und eine rote Rennbrille auf der Stirn. Die Brille spielt mit: Ist der Super bereit, klappt sie vor
// die Augen, vor Schreck hüpft sie hoch, bei Kummer und benommen rutscht sie schief.
import { augenpaar, brauen, drin, flaeche, gedreht, glanz, INK, kern, kopfLinie, misch, poly, shape, stuecke, svgPfad, TAU, teil, warnstrich, wolke } from "../../zeichnen.js";

const HAAR = "#3f2718", STRAEHNE = "#8f5d3a", GLAS = "#ff3d6e", DURCH = "#ff7fa3", TIEF = "#c21f55", RAHMEN = "#e8edf8";
const FORM = "M0 -.957 C.6 -.957 .957 -.56 .957 -.02 L.945 .3 Q.92 .74 .56 .9 Q0 1.03 -.56 .9 Q-.92 .74 -.945 .3 L-.957 -.02 C-.957 -.56 -.6 -.957 0 -.957 Z";
const FASSUNG = "M-.64 -.2 Q-.62 -.32 -.46 -.32 L.46 -.32 Q.62 -.32 .64 -.2 L.62 .1 Q.56 .3 .38 .3 L.22 .3 Q.09 .28 0 .13 Q-.09 .28 -.22 .3 L-.38 .3 Q-.56 .3 -.62 .1 Z";
const SCHEIBE = "M-.52 -.19 L.52 -.19 Q.53 .06 .44 .15 Q.31 .22 .2 .15 Q.11 0 0 0 Q-.11 0 -.2 .15 Q-.31 .22 -.44 .15 Q-.53 .06 -.52 -.19 Z";
const AUGEN = { x: 0.3, y: 0.04, rx: 0.28, ry: 0.32 };
const BRAUE = { x: 0.33, y: -0.35, l: 0.28, h: 0.11, col: "#2a170c" };
const zu = (x, a, b) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const schreckVon = M => Math.max(M.striche, zu(-M.s * M.o, 0.5, 1));
const visier = M => zu(M.z, 0.2, 0.6) * zu(M.bt, 0.3, 0.6) * (1 - zu(M.kneif, 0.1, 0.6));

function haare(K) {
  const { M } = K, s = schreckVon(M), g = zu(M.pup, 1, 1.14), t = K.ruhig ? 0 : K.t, x = 0.12 * g - 0.08 * M.atem + 0.1 * visier(M) - 0.16 * M.kneif - 0.05 * s + 0.1 * M.traene + Math.sin(t * 4.5) * (0.02 + 0.05 * M.bogen), y = (K.uhr ? 0 : 0.11) - 0.07 * M.bogen - 0.18 * s + 0.2 * M.traene + Math.cos(t * 4.5) * (0.012 + 0.04 * M.bogen);
  const P = (a, b, f = 1) => `${(a + x * f).toFixed(3)} ${(b + y * f).toFixed(3)}`;
  return new Path2D(`M-.97 .16 Q-1.12 -.6 -.82 -.95 Q-.5 -1.26 0 -1.2 Q${P(0.08, -1.62, 0.7)} ${P(0.64, -1.6)} Q${P(1.2, -1.54)} ${P(1.2, -1.04)} Q${P(1.08, -1.24)} ${P(0.9, -1.2, 0.8)} Q1.04 -.94 .97 -.3 Q.88 -.6 .6 -.74 Q.1 -.9 -.4 -.76 Q-.74 -.56 -.79 .12 Q-.88 .2 -.97 .16 Z`);
}
/** Lage der Brille: y, Drehung, Größe, zu = vor den Augen */
function lage(K) {
  const { M } = K, z = visier(M), s = schreckVon(M), g = zu(M.pup, 1, 1.14), t = K.ruhig ? 0 : K.t;
  return { zu: z, y: -0.91 + 0.92 * z - 0.24 * s - 0.1 * g - 0.1 * M.atem + 0.16 * M.traene + 0.05 * M.kneif + 0.26 * M.wirbel + 0.05 * M.tropfen - (K.ruhig ? 0 : Math.abs(Math.sin(t * 6)) * 0.1 * M.bogen), rot: 0.1 * g - 0.08 * M.atem + 0.24 * M.traene - 0.36 * M.wirbel + 0.16 * s + Math.sin(t * 6) * 0.05 * M.bogen + Math.sin(t * 16) * 0.025 * M.tropfen, gx: 1 + 0.27 * z, gy: 0.92 + 0.78 * z };
}
/** Leinwand auf die Brille setzen */
function aufBrille({ c, gx }, L) { c.translate(0.15 + (gx - 0.15) * L.zu, L.y); c.rotate(L.rot); c.scale(L.gx, L.gy); }
function band(L) { const p = new Path2D(); p.moveTo(-0.94, L.y + 0.16 * (1 - L.zu)); p.quadraticCurveTo(0, L.y - 0.2, 0.94, L.y + 0.14 * (1 - L.zu)); return p; }

export default {
  kopf: {
    orte: { kopf: [1.3, -0.34, 0], hoch: [1.5, -1.3, 0.15] },
    form: FORM, wangen: "#d9705c",
    mienen: { ruhe: { s: 0.6, schief: 0.55, w: 0.95, bt: 0.3, ba: 0.45, oben: 0.08 }, kampf: { oben: 0.06, lidT: 0.5, bh: 1.5, pup: 1, bt: 1, schief: 0.4 }, jubel: { schief: 0.2 } },
    augen: AUGEN, braue: BRAUE, mund: { y: 0.6, b: 0.29, h: 0.42 },
    bewegt(K) {
      const { c } = K, H = haare(K), L = lage(K), B = band(L);
      return { rand: [H, [B, 0.2]], malen() {
        teil(K, H, HAAR, 1, 0.13, 0.34);
        if (!K.klein) { drin(c, H, () => kopfLinie(c, svgPfad("M.2 -1.3 Q.44 -1.46 .78 -1.4 M-.68 -.98 Q-.44 -1.1 -.16 -1.08"), 0.07, STRAEHNE)); kopfLinie(c, H, K.w); }
        kopfLinie(c, B, 0.17 + K.w * 1.7); kopfLinie(c, B, 0.17, GLAS);
        if (!K.klein) { c.save(); c.setLineDash([0.09, 0.09]); c.lineCap = "butt"; kopfLinie(c, B, 0.06, "#ffd3de"); c.restore(); }
      } };
    },
    gesicht: { augen(K) {
      // vorgeklappt liegt die Scheibe hinter den Augen: so bleibt das Glas pink und das Augenweiß klar
      const { c } = K, L = lage(K);
      if (L.zu) { c.save(); c.globalAlpha *= L.zu; aufBrille(K, L); kopfLinie(c, svgPfad(FASSUNG), K.w * 1.9); flaeche(c, svgPfad(FASSUNG), DURCH); c.restore(); }
      augenpaar(K, { ...AUGEN, rx: AUGEN.rx * (1 - 0.14 * L.zu), ry: AUGEN.ry * (1 - 0.2 * L.zu), ...(L.zu > 0.5 ? { lid: GLAS } : {}) }, K.C);
    }, brauen(K) {
      const { c, w, M } = K, L = lage(K); if (!L.zu) brauen(K, BRAUE);
      c.save(); aufBrille(K, L);
      // Fassung als Ring, damit man die Augen durch die Scheibe sieht
      const ring = new Path2D(svgPfad(FASSUNG)); ring.addPath(svgPfad(SCHEIBE)); if (L.zu < 1) kopfLinie(c, svgPfad(FASSUNG), w * 1.9);
      c.save(); c.globalAlpha *= 1 - L.zu; flaeche(c, svgPfad(SCHEIBE), GLAS); if (!K.klein && L.zu < 0.5) drin(c, svgPfad(SCHEIBE), () => flaeche(c, svgPfad("M-.6 .03 L.6 -.05 L.6 .3 L-.6 .3 Z"), TIEF)); c.restore();
      c.fillStyle = RAHMEN; c.fill(ring, "evenodd"); if (!K.klein) drin(c, svgPfad(FASSUNG), () => { c.fillStyle = misch(RAHMEN, INK, 0.3); c.save(); c.clip(ring, "evenodd"); c.translate(-K.li * 0.05, 0.06); c.fill(ring, "evenodd"); c.restore(); });
      kopfLinie(c, svgPfad(SCHEIBE), w * 0.75); kopfLinie(c, svgPfad(FASSUNG), w * 0.4);
      if (!K.klein) drin(c, svgPfad(SCHEIBE), () => kopfLinie(c, svgPfad("M-.38 .2 L-.2 -.24 M-.25 .2 L-.07 -.24 M.32 .2 L.46 -.24"), 0.05, `rgba(255,255,255,${0.8 - 0.5 * L.zu})`));
      c.restore(); if (L.zu) brauen(K, BRAUE);
      if (M.bogen > 0.5 && !K.klein) glanz(c, 0.5, L.y - 0.12, 0.06, 0.06, 0, 0.95);
    } },
    nase({ c, w, gx }) { c.save(); c.translate(gx, 0); kopfLinie(c, svgPfad("M.0 .34 Q.16 .38 .02 .45"), w * 0.85); c.restore(); },
  },
  // Rakete: Flossen und Spitze am Ball, Qualm in Ballen
  spur(c, o) {
    const los = o.b.fxP === 1 || !o.an, a = los ? Math.atan2(o.b.vy || -1, o.b.vx || o.dir) : -Math.PI / 2, r = o.r;
    if (los) stuecke(c, o.B, 2, (p, k, z) => wolke(c, p.x + p.nx * (z - 0.5) * 26, p.y + p.ny * (z - 0.5) * 26, 13 + k * 22, k < 0.35 ? "#ffd9a0" : "#dfe5f2"));
    else for (let k = 0; k < 5; k++) { const ph = (o.t * 1.8 + k / 5) % 1; c.globalAlpha = 1 - ph; wolke(c, o.x + Math.sin(k * 2.6) * 34 * ph, o.y + r * 2 + ph * 46, 8 + ph * 13, "#dfe5f2"); } c.globalAlpha = 1;
    if (o.an) gedreht(c, o.x, o.y, a, () => {
      const f = 1 + 0.18 * Math.sin(o.t * 18); shape(c, poly([[-r * 0.9, -r * 0.7], [-r * (los ? 3.4 : 2.3) * f, 0], [-r * 0.9, r * 0.7]]), "#ff9a26", INK, 5); c.fillStyle = "#ffe14d"; c.beginPath(); poly([[-r * 0.9, -r * 0.4], [-r * (los ? 2.4 : 1.7) * f, 0], [-r * 0.9, r * 0.4]])(c); c.fill();
      for (const s of [-1, 1]) shape(c, poly([[-r * 0.1, s * r * 0.9], [-r * 1.5, s * r * 1.75], [-r * 1.05, s * r * 0.5]]), "#ff3d6e", INK, 5);
      shape(c, q => { q.moveTo(r * 0.5, -r); q.quadraticCurveTo(r * 1.6, -r * 0.7, r * 2.2, 0); q.quadraticCurveTo(r * 1.6, r * 0.7, r * 0.5, r); q.closePath(); }, "#ff3d6e", INK, 5);
    });
    kern(c, o, "#fff");
  },
  // Vor dem Start: gestrichelte Flugbahn und Kreis am Ziel
  dazu(c, b, t) {
    if (b.fxP !== 0) return;
    warnstrich(c, t); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.fxTX, b.fxTY); c.stroke();
    c.setLineDash([]); c.beginPath(); c.arc(b.fxTX, b.fxTY, 26, 0, TAU); c.stroke();
  },
};
