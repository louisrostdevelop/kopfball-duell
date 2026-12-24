// Nala: selbstsichere Trickserin. Zwei Locken-Puffs, grünes Stirnband, goldene Creolen. Die Puffs hüpfen mit der Laune, sträuben
// sich vor Schreck und hängen bei Kummer; beim Tor zwinkert sie.
import { drin, flaeche, flamme, gedreht, INK, kern, kopfAuge, kopfLinie, KOPFRUND, oval, shape, stuecke, svgPfad, teil } from "../../zeichnen.js";

const HAAR = "#3d2622", DUNKEL = "#271816", LOCKE = "#80574a", GOLD = "#ffcb2e", LID = "#a87e61", SAUM = "#9c6c48", ZWEI = [-1, 1];
const AUGE = { x: 0.3, y: 0.03, rx: 0.285, ry: 0.32 };
const OHNE_KOPF = "M-1.7 -1.8 L1.7 -1.8 L1.7 .1 L-1.7 .1 Z M0 -.98 A.98 .98 0 1 0 0 .98 A.98 .98 0 1 0 0 -.98 Z";   // Umgebung der Puffs ohne den Kopf: sie sitzen dahinter
const WANGE = "M0 -1.13 A1.13 1.13 0 1 1 0 1.13 A1.13 1.13 0 1 1 0 -1.13 Z";
const laune = M => ({ froh: Math.max(0, M.bogen), schreck: Math.max(0, M.hoch * (1 - M.bogen)), kummer: Math.max(0, -M.lidT), kampf: Math.max(0, M.lidT), angst: Math.max(0, M.tropfen) });
/** Lockenbausch: acht Bögen um die Mitte; kraus zieht sie nach außen */
function bausch(x, y, r, kraus, rot) {
  const p = new Path2D(), P = (i, q) => [x + Math.cos(rot + i * Math.PI / 8) * q, y + Math.sin(rot + i * Math.PI / 8) * q];
  p.moveTo(...P(0, r)); for (let i = 1; i < 16; i += 2) p.quadraticCurveTo(...P(i, r * (1.22 + kraus)), ...P(i + 1, r)); p.closePath(); return p;
}
function puffs(K) {
  const { M, t } = K, { froh, schreck, kummer, kampf, angst } = laune(M);
  return ZWEI.map(s => {
    const wipp = K.ruhig ? 0 : Math.sin(t * 3.1 + s * 0.6) * 0.022 + Math.sin(t * 11 + s) * 0.05 * froh + Math.sin(t * 17 + s) * 0.02 * angst;
    return { s, x: s * (0.85 + 0.1 * kummer + 0.05 * schreck - 0.12 * kampf), y: -0.84 + wipp - 0.1 * froh - 0.1 * schreck + 0.24 * kummer - 0.1 * kampf + 0.08 * angst + s * 0.12 * M.wirbel, r: 0.455 * (1 + 0.05 * froh + 0.08 * schreck - 0.07 * kummer - 0.1 * angst), kraus: 0.3 * schreck + 0.12 * kampf, rot: s * (0.3 * kummer + wipp) };
  });
}
/** Creole: pendelt am Ohr, fliegt vor Freude und Schreck nach außen, beim Super nach hinten, kippt bei Kummer nach innen */
function creole(K, s, weit = 0) {
  const { M } = K, { froh, schreck, kummer, kampf, angst } = laune(M), g = Math.max(0, M.kneif), a = -s * (1.15 * schreck + 0.75 * froh - 0.45 * kummer) + (0.65 - 0.3 * s) * kampf - 0.6 * g + (K.ruhig ? 0 : Math.sin(K.t * 5 + s) * (0.14 + 0.25 * froh + 0.4 * M.wirbel) + Math.sin(K.t * 19 + s) * 0.14 * (angst + g));
  return oval(s * 0.93 - Math.sin(a) * 0.21, 0.3 + Math.cos(a) * 0.21, 0.225 - 0.05 * Math.min(1, Math.abs(a)) + weit, 0.235 + weit, a);
}

export default {
  kopf: {
    form: KOPFRUND,
    schatten: [0.2, 0.24, 0],
    mienen: { ruhe: { oben: 0.14, s: 0.5, schief: 0.6, bh: 0.2, bt: 0.12, ba: 0.6, w: 0.8 }, jubel: { bh: 0.45, ba: 0.5, schief: 0.35, w: 1.35 }, kampf: { schief: 0.5, ba: 0.7 }, erleichtert: { schief: 0.4 } },
    augen: AUGE, braue: { x: 0.33, y: -0.42, l: 0.25, h: 0.075, col: "#24120f", kante: "#b07a58" }, mund: { y: 0.58, b: 0.27, h: 0.42 },
    orte: { kopf: [1.27, -0.14, 0.1], hoch: [1.36, -0.3, 0.3], atem: [1.56, 0.4], striche: [1.36, 1.98] },
    bewegt(K) {
      const { c, w } = K, P = puffs(K), wege = P.map(p => bausch(p.x, p.y, p.r, p.kraus, p.rot)), ringe = ZWEI.map(s => creole(K, s));
      return { rand: [...wege, ...ZWEI.map(s => creole(K, s, 0.06))], malen() {
        drin(c, svgPfad(OHNE_KOPF), () => P.forEach((p, n) => {
          flaeche(c, wege[n], K.klein ? HAAR : DUNKEL); if (!K.klein) flaeche(c, bausch(p.x + K.li * 0.055, p.y - 0.045, p.r * 0.9, p.kraus, p.rot), HAAR);
          kopfLinie(c, wege[n], w * (K.klein ? 0.62 : 1));
          if (K.klein) return;
          const L = new Path2D(); for (const [u, v] of [[-0.4, -0.45], [0.3, -0.38], [-0.02, 0.05], [-0.58, 0.14], [0.55, 0.12]]) { const x = p.x + u * p.r, y = p.y + v * p.r; L.moveTo(x - 0.075, y); L.arc(x, y, 0.075, Math.PI, Math.PI * 1.9); }
          kopfLinie(c, L, 0.045, LOCKE);
        }));
        drin(c, svgPfad(WANGE), () => ringe.forEach(p => flaeche(c, p, K.C.skin)));   // durch den Ring sieht man die Wange, daneben ist er offen
        for (const p of ringe) { kopfLinie(c, p, 0.06 + w * 1.3); kopfLinie(c, p, 0.06, GOLD); }
      } };
    },
    vorn(K) {
      const { c } = K, B = svgPfad("M-.97 -.4 Q0 -1.12 .97 -.4 L.86 -.74 Q0 -1.5 -.86 -.74 Z");
      teil(K, svgPfad("M-.96 -.02 C-1 -.7 -.55 -.96 0 -.96 C.55 -.96 .92 -.74 .93 -.36 Q.7 -.62 .08 -.66 Q-.66 -.64 -.96 -.02 Z"), HAAR, 1, 0.1, 0.34, 0);
      teil(K, B, K.C.acc, 1, 0.06);
      if (K.klein) return;
      drin(c, B, () => kopfLinie(c, svgPfad("M-.66 -.86 Q-.3 -1.05 .12 -1.07"), 0.06, "#c5ffdc"));
    },
    gesicht: {
      augen(K) { // beim Tor zwinkert sie: hinten Freudenbogen, vorn offen mit Glanz
        const { M } = K, z = Math.max(0, (M.bogen - 0.52) / 0.3);
        for (const s of ZWEI) {
          const k = s > 0 && z ? { ...K, M: { ...M, bogen: 0, oben: Math.max(0, 1 - z), auge: 1.06, pup: 1.2 } } : K;
          kopfAuge(k, { ...AUGE, lid: LID, kante: SAUM, x: K.gx + s * AUGE.x, rx: AUGE.rx * (s > 0 ? 0.95 : 1), s });
        }
      },
    },
    nase({ c, w }) { kopfLinie(c, svgPfad("M.1 .35 Q.19 .43 .29 .35"), w * 0.8); },
    ueber(K) { // zwei Wimpern am hinteren Augenwinkel, dort ist Platz bis zum Rand
      const { c, M, w, gx } = K; if (K.klein || M.kneif > 0.5) return;
      const t = M.bogen > 0.52 ? 0.12 : Math.max(0, M.oben - 0.3) * 0.2 - M.hoch * 0.07;
      c.save(); c.translate(gx - 0.18, t); kopfLinie(c, svgPfad("M-.38 -.13 Q-.48 -.17 -.53 -.27 M-.42 -.01 Q-.53 -.02 -.61 -.09"), w * 0.95); c.restore();
    },
  },
  // Bananenflanke: gelber Bogen, Bananen wirbeln heraus
  spur(c, o) {
    flamme(c, o.B, o.r, [["#ffc21f", 1.05, 0.95], ["#fff0a0", 0.5, 0.75]], o.t, 0, 0);
    stuecke(c, o.B, 6, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 60, p.y + p.ny * (z - 0.5) * 60 + k * 26, z * 6 + k * 5, () => { shape(c, q => { q.moveTo(-26, -10); q.quadraticCurveTo(0, 20, 26, -10); q.quadraticCurveTo(21, 30, 0, 30); q.quadraticCurveTo(-21, 30, -26, -10); q.closePath(); }, "#ffe14d", INK, 4); c.fillStyle = "#6a4a1c"; c.fillRect(-30, -15, 8, 8); }));
    kern(c, o, "#fff6c0");
  },
};
