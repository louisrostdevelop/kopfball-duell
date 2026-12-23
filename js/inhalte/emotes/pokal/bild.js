// Pokal: duckt sich im Riesenpokal, drückt, schnellt strahlend mit einer Konfettifontäne heraus und reckt die Faust
import { INK, TAU, aufkleber, back, bei, blit, box, clamp, ell, figurKopf, fuellen, huegel, inside, layer, linienLagen, star, streu, zeitkurve } from "../../zeichnen.js";

const SPRUNG = 0.48, STEIGT = 0.26, KOPF_R = 0.71, BUNT = ["#ffc21f", "#ff4f7b", "#35b6ff", "#ffe14a", "#5fdc6b", "#a46bff"];
// Pokal in Kopfradien: Boden bei y = 1, Rand als Ellipse um (0, RAND_Y)
const GOLD = "#ffc21f", HELL = "#fff0a0", TIEF = "#e8860c", RAND_B = 0.92, RAND_H = 0.14, RAND_Y = 0.02;
const kelch = c => {
  c.moveTo(-RAND_B, RAND_Y); c.ellipse(0, RAND_Y, RAND_B, RAND_H, 0, Math.PI, 0, true);
  c.bezierCurveTo(RAND_B, 0.4, 0.46, 0.47, 0.13, 0.56); c.lineTo(-0.13, 0.56); c.bezierCurveTo(-0.46, 0.47, -RAND_B, 0.4, -RAND_B, RAND_Y); c.closePath();
};
const henkel = c => { for (const v of [-1, 1]) { c.moveTo(v * 0.86, 0.14); c.bezierCurveTo(v * 1.4, -0.02, v * 1.32, 0.48, v * 0.66, 0.44); } };
const hals = c => {
  c.moveTo(-0.13, 0.52); c.lineTo(0.13, 0.52); c.quadraticCurveTo(0.13, 0.64, 0.34, 0.69); c.lineTo(-0.34, 0.69); c.quadraticCurveTo(-0.13, 0.64, -0.13, 0.52); c.closePath();
};
const FUSS = [[hals, TIEF], [box(-0.45, 0.66, 0.9, 0.12, 0.05), "#8d9bff"], [box(-0.62, 0.74, 1.24, 0.26, 0.07), "#5567f2"]];

/** Hinter dem Kopf: weißer Rand, Henkel, dunkles Innere */
const hinten = () => layer("pokal-hinten", -1.6, -0.75, 1.6, 1.2, c => {
  linienLagen(c, q => { kelch(q); for (const [teil] of FUSS) teil(q); }, [0.24, "#fff"]);
  linienLagen(c, henkel, [0.4, "#fff"], [0.27, INK], [0.13, TIEF]); c.translate(-0.012, -0.02); linienLagen(c, henkel, [0.07, HELL]); c.translate(0.012, 0.02);
  aufkleber(c, [[ell(0, RAND_Y, RAND_B, RAND_H), GOLD]], 0.075, 0); c.beginPath(); ell(0, RAND_Y + 0.02, RAND_B - 0.1, RAND_H - 0.03)(c); fuellen(c, "#8a430a", 0);
}, 80);
/** Vor dem Kopf: Kelch mit Stern, Randlippe, Sockel mit goldenem Schild */
const vorn = () => layer("pokal-vorn", -1.6, -0.75, 1.6, 1.2, c => {
  aufkleber(c, [...FUSS, [kelch, GOLD]], 0.075, 0);
  aufkleber(c, [[box(-0.32, 0.8, 0.64, 0.15, 0.05), GOLD]], 0.05, 0);
  inside(c, kelch, () => {
    c.beginPath(); c.rect(-1, -0.5, 2, 1.1); c.ellipse(-0.15, -0.02, 0.92, 0.46, 0, 0, TAU, true); c.fillStyle = TIEF; c.fill("evenodd");
    linienLagen(c, star(0, 0.3, 0.095, 0.19), [0.1, TIEF]); c.fillStyle = "#fffbe2"; c.fill();
    c.beginPath(); ell(-0.68, 0.25, 0.055, 0.1, -0.4)(c); fuellen(c, "rgba(255,255,255,.75)", 0);
  });
  linienLagen(c, q => q.ellipse(0, RAND_Y, RAND_B, RAND_H, 0, 0, Math.PI), [0.2, INK], [0.1, GOLD]);
  linienLagen(c, q => q.ellipse(0, RAND_Y - 0.02, RAND_B, RAND_H, 0, Math.PI * 0.5, Math.PI * 0.93), [0.045, HELL]);
}, 80);

/** Konfetti i zur Zeit u: große Stücke steigen aus dem Becher verschieden hoch und fallen außen herab; vorn = die Stücke vor der Figur */
function konfetti(c, u, sicht, vorne) {
  c.lineJoin = "round";
  for (let i = 0; i < 16; i++) {
    const quer = ((i * 7) % 16 - 7.5) / 5.4, a = streu(i + 1)[0], v = u + 0.06 - (i % 4) * 0.04,
      hoch = 1.36 - 0.25 * Math.abs(quer) - 0.35 * (i % 3 === 1);
    if (v <= 0) continue;
    const y = RAND_Y - hoch * (1 - (1 - Math.min(1, v / STEIGT)) ** 2) + Math.max(0, v - STEIGT) * (0.45 + 0.75 * a),
      x = quer * (1 - Math.exp(-v * 9)) + Math.sin(v * 6 + i) * 0.05;
    if (vorne !== (i % 2 === 0 && Math.abs(x) > 0.7)) continue;
    const da = sicht * clamp((0.95 - y) * 6, 0, 1); if (da <= 0) continue;
    c.save(); c.globalAlpha *= da;
    bei(c, x, y, i + v * (2 + 3 * a), 1, () => { c.beginPath(); (i % 4 ?
      box(-0.1, -0.14, 0.2, 0.28, 0.03) : ell(0, 0, 0.12))(c); fuellen(c, BUNT[i % 6], 0.06); }, 0.45 + 0.55 * Math.abs(Math.cos(v * 6 + i)));
    c.restore();
  }
}
const HANDSCHUH = "#fff", STULPE = "#ff4f4f";
/** Hand greift von innen über den Rand: rote Stulpe, zwei dicke Finger klar über die Kante; seite = -1 links, 1 rechts, zu = 0..1 */
const griff = (c, seite, zu) => bei(c, seite * 0.82, RAND_Y + 0.05 + (1 - zu) * 0.15, seite * 0.2, seite * (0.55 + 0.3 * zu), () => {
  aufkleber(c, [[box(-0.19, -0.38, 0.4, 0.2, 0.06), STULPE], [box(-0.24, -0.24, 0.5, 0.26, 0.11), HANDSCHUH]], 0.055, 0);
  aufkleber(c, [-0.23, 0.01].map(x => [box(x, -0.1, 0.24, 0.38, 0.11), HANDSCHUH]), 0.05, 0);
}, 0.55 + 0.3 * zu);
/** Hochgereckte Faust mit Ärmel aus dem Becher */
function faust(c, d, x, y, s) {
  if (s < 0.05) return;
  linienLagen(c, q => { q.moveTo(d * 0.7, RAND_Y + 0.05); q.quadraticCurveTo(d * 1.12, RAND_Y - 0.1, x, y + 0.2); }, [0.46, "#fff"], [0.31, INK], [0.17, STULPE]);
  bei(c, x, y, d * 0.12, s, () => aufkleber(c, [[box(-0.18, 0.12, 0.36, 0.16, 0.06), STULPE], [box(-0.25, -0.2, 0.5, 0.38, 0.16), HANDSCHUH],
    ...[-0.21, -0.105, 0, 0.105].map(v => [box(v, -0.24, 0.11, 0.21, 0.05), HANDSCHUH]), [box(-0.17, -0.04, 0.3, 0.11, 0.05), HANDSCHUH]], 0.045, 4.5));
}
const tropfen = c => { c.moveTo(0, -0.17); c.quadraticCurveTo(0.21, 0.11, 0, 0.12); c.quadraticCurveTo(-0.21, 0.11, 0, -0.17); };
/** Schweiß spritzt nur beim Drücken nach beiden Seiten */
function schweiss(c, k) {
  for (const [seite, ab] of [[1, 0.2], [-1, 0.26]]) {
    const q = (k - ab) / 0.22;
    if (q > 0 && q < 1) bei(c, seite * (0.95 + q * 0.4), -0.6 - huegel(q) * 0.25 + q * 0.2, seite * (0.5 + q), 1.2 * clamp((1 - q) * 5, 0, 1),
      () => aufkleber(c, [[tropfen, "#6fd2ff"]], 0.05));
  }
}
const funkeln = (c, x, y, s, rot) => { if (s > 0.04) bei(c, x, y, rot, s, () => aufkleber(c, [[star(0, 0, 0.42, 1, 4), "#ffe14a"]], 0.15)); };

export default (_c, p, r, k, e, t) => {
  const d = p.dir, u = k - SPRUNG, raus = u > 0, weg = k > 0.04 && k < 2.12, schluss = clamp((2.08 - k) * 9, 0, 1),
    mood = raus ? "happy" : k > 0.2 ? "angry" : "";
  const da = back((k - 0.02) / 0.16) * clamp((2.2 - k) * 9, 0, 1), kraft = clamp((k - 0.18) * 10, 0, 1) * clamp((0.44 - k) * 14, 0, 1);
  const jubel = Math.sin((u - 0.36) * 8.5) * clamp((u - 0.36) * 8, 0, 1) * clamp((2.04 - k) * 7, 0, 1);
  const kopfR = zeitkurve(k, [[0, 1], [0.16, KOPF_R], [2.02, KOPF_R], [2.16, 1]]);
  const kopfY = zeitkurve(k, [[0, 0], [0.1, 0], [0.2, -0.32], [0.32, -0.2], [0.45, 0.2], [0.6, -0.31], [0.84, -0.33], [2.02, -0.33], [2.16, 0]]) - Math.abs(jubel) * 0.03;
  const hoch = zeitkurve(k, [[0.32, 1], [0.44, 0.84], [0.54, 1], [0.7, 1], [0.8, 0.92], [0.94, 1]]) + Math.abs(jubel) * 0.02;
  const kipp = Math.sin(k * 30) * 0.05 * kraft + (raus ? Math.exp(-u * 2.4) * Math.sin(u * 13) * 0.12 * d : 0) + jubel * 0.04 * d, ecke = Math.sign(kipp) * 0.6;
  const stauch = 0.12 * huegel(k, 0.34, 0.5) - 0.06 * huegel(u, 0, 0.16) + 0.06 * huegel(u, 0.29, 0.45);
  const greift = back((k - 0.16) / 0.12) * schluss, reckt = back(u / 0.12) * schluss;
  return {
    weg, mood, sc: kopfR,
    front: c => {
      c.translate(p.x, p.y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      c.save(); c.translate(ecke, 1); c.rotate(kipp); c.scale(Math.max(0.01, da * (1 + stauch)), Math.max(0.01, da * (1 - stauch))); c.translate(-ecke, -1);
      blit(c, hinten());
      if (weg) {
        konfetti(c, u, e, false);
        figurKopf(c, p, 0, kopfY, kopfR, d * (jubel * 0.1 + kraft * Math.sin(k * 17) * 0.05), 2 - hoch, hoch, { mood, t });
        faust(c, d, d * (1.12 + jubel * 0.04), zeitkurve(u, [[0, -0.3], [0.14, -1.05], [0.34, -0.85]]) - Math.abs(jubel) * 0.12, 1.05 * reckt);
      }
      blit(c, vorn());
      if (greift > 0.3) { griff(c, -d, greift); if (!raus) griff(c, d, greift); }
      if (weg) konfetti(c, u, e, true);
      c.restore();
      if (!raus) schweiss(c, k);
      for (const [x, y, gross, ab] of [[-1.1, 0.36, 0.36, 0.2], [0.56, 0.8, 0.22, 0.45], [-1.18, -0.72, 0.3, 0.75], [1.15, 0.3, 0.32, 1]])
        funkeln(c, d * x, y, gross * huegel(u, ab, ab + 0.5), u);
    },
  };
};
