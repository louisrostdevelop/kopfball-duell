// Torte: Förmchen als Sohle, Schuh aus Zuckerguss, Sahne quillt aus dem Schaft, obenauf federt eine Kirsche
import { INK, bei, blit, ell, hash, layer, schuhBogen, schuhFarben, schuhForm, schuhJeder, schuhRand, schuhStrich, shape } from "../../zeichnen.js";

const BUNT = ["#ffd23f", "#35b8ff", "#3ddc84", "#fff06a", "#a66bff"], LILA = "#c9a2f2", ROSA = ["#ff8cc2", "#f0468f"];
const FALTEN = [0, 1, 2, 3, 4, 5].map(i => -0.94 + i * 0.45);
const FORM = schuhForm([1.98, 0], [-1.1, 0], [-0.94, 0.78], ...FALTEN.map(x => [x + 0.225, 1.0, x + 0.45, 0.78]));
const GUSS = schuhForm([-1.02, -0.5], [0.14, -0.5], [0.26, -0.2, 0.8, -0.24], [1.0, -0.26, 1.16, -0.34],
  [2.0, -0.68, 2.1, 0.06], [2.1, 0.3, 1.94, 0.28], [1.8, 0.26, 1.76, 0.14], [1.68, 0.08, 1.6, 0.14], [1.18, 0.14], [1.0, 0.06, 0.78, 0.12], [0.76, 0.3, 0.6, 0.3],
  [0.44, 0.3, 0.42, 0.12], [0.24, 0.06, 0.04, 0.12], [0.02, 0.56, -0.17, 0.56], [-0.36, 0.56, -0.38, 0.12], [-0.54, 0.06, -0.7, 0.12], [-0.74, 0.34, -0.9, 0.34],
  [-1.22, 0.34, -1.14, 0], [-1.08, -0.3, -1.02, -0.5]);
/** Vordere Nase im Guss, oben offen: hängt um n länger und schwingt um m zur Seite */
const nase = (n, m) => c => { c.moveTo(1.6, 0.14); c.quadraticCurveTo(1.62 + m, 0.52 + n, 1.4 + m, 0.52 + n); c.quadraticCurveTo(1.16 + m, 0.52 + n, 1.18, 0.14); };
/** Sahnewulst: Mitte x, Unterkante y, halbe Breite w, Höhe h; schräg wie aus der Tülle gedreht */
const wulst = ([x, y, w, h]) => schuhForm([x - w * 0.8, y + h * 0.12], [x - w * 1.25, y, x - w * 1.12, y - h * 0.8, x - w * 0.6, y - h * 0.82],
  [x, y - h * 0.9, x + w * 0.62, y - h * 1.1],
  [x + w * 1.16, y - h * 1.08, x + w * 1.2, y - h * 0.2, x + w * 0.8, y - h * 0.1], [x, y + h * 0.3, x - w * 0.8, y + h * 0.12]);
const UNTEN = [-0.44, -0.36, 0.74, 0.44];
/** Stups alle 1,6 s, der gedämpft ausschwingt (-1 bis 1) */
const feder = (t, tempo) => { const q = (t + 1.6) % 1.6; return Math.exp(-2.4 * q) * Math.sin(q * tempo) * 1.2; };

function kirsche(c, u, lw) {
  const r = 0.26, frucht = ell(0, -r * 0.8, r), stiel = (farbe, breite) => schuhBogen(c, farbe, breite, 0, -r * 1.6, r * 0.1, -r * 2.1, -r * 0.9, -r * 2.15);
  bei(c, -0.6 + u * 0.17, -0.96 - Math.abs(u) * 0.1, u * 0.5, 1, () => {
    schuhRand(c, lw, frucht); stiel("#fff", 0.42); stiel(INK, 0.27); stiel("#5fd544", 0.12);
    shape(c, frucht, schuhFarben(c, -r * 2, 0, "#ff4a5e", "#c80f35"), INK, lw * 0.9);
    shape(c, ell(-r * 0.36, -r * 1.1, r * 0.3, r * 0.2, -0.7), "#fff", null);
  });
}

/** Unbewegtes vorgezeichnet, so fein wie der Schuh auf dem Bildschirm erscheint; in Stufen, damit Wachsen nicht jedes Bild neu malt */
function ebene(c, name, lw, [x0, y0, x1, y1], malen) {
  const m = c.getTransform(), fein = 2 ** (Math.ceil(Math.log2(Math.hypot(m.a, m.b)) * 2) / 2), mass = layer("torte-mass", 0, 0, 1, 1, () => {}).sc;
  return layer(`${name}-${fein}-${lw.toFixed(2)}`, x0, y0, x1, y1, malen, fein / mass);
}

function sahne(c, stufe, lw) {
  const [x, y, w, h] = stufe, form = wulst(stufe);
  shape(c, form, "#fffafc", null);
  schuhBogen(c, LILA, h * 0.3, x - w * 0.8, y - h * 0.22, x + w * 0.3, y - h * 0.22, x + w * 0.88, y - h * 0.52);
  shape(c, form, null, INK, lw * 0.6);
}

function toertchen(c, lw) {
  sahne(c, UNTEN, lw);
  shape(c, FORM, "#4fe6d8", null);
  for (const x of FALTEN) shape(c, schuhForm([x + 0.25, 0], [x + 0.45, 0], [x + 0.45, 0.78], [x + 0.25, 0.87]), "#1fb0ab", null);
  shape(c, FORM, null, INK, lw);
  shape(c, GUSS, schuhFarben(c, -0.6, 0.5, ...ROSA), INK, lw * 0.8);
  schuhBogen(c, "rgba(255,255,255,.9)", 0.13, 1.42, -0.27, 1.76, -0.3, 1.88, -0.02);
  for (const [farbe, breite] of [[INK, 0.27], ["#fff", 0.15]])
    for (const [x, y] of [[0.54, -0.28], [0.82, -0.22], [1.1, -0.27]]) schuhBogen(c, farbe, breite, x, y, x - 0.02, y + 0.12, x - 0.09, y + 0.21);
  const streusel = [[-0.74, -0.24, 0.6], [-0.3, -0.16, -0.5], [-0.86, 0.08, -0.7], [0.06, -0.02, 0.5], [1.5, -0.06, 0.7]];
  streusel.forEach(([x, y, w], i) => bei(c, x, y, w, 1, () => schuhBogen(c, BUNT[i], 0.13, -0.08, 0, 0, 0, 0.08, 0)));
}

export default {
  outline: s => [GUSS, FORM, wulst(UNTEN)].map(f => () => { s.c.beginPath(); f(s.c); }),
  draw(s, zeit, lw) {
    const c = s.c, t = zeit ?? 0, u = feder(t, 13), tropfen = feder(t - 0.12, 9),
      oben = [-0.53 + u * 0.1, -0.68, 0.48, 0.36], vorn = nase(0.02 + tropfen * 0.09, -tropfen * 0.14);
    schuhRand(c, lw, wulst(oben));
    kirsche(c, u, lw);
    sahne(c, oben, lw);
    blit(c, ebene(c, "torte-schuh", lw, [-1.45, -1, 2.2, 1.05], e => toertchen(e, lw)));
    schuhStrich(c, INK, lw * 0.8, vorn);
    shape(c, k => { vorn(k); k.lineTo(1.22, 0.05); k.lineTo(1.56, 0.05); }, schuhFarben(c, -0.6, 0.5, ...ROSA), null);
  },
  // Streusel springen im Bogen auf, dazwischen Sahnetupfen
  spur(c, pts, r) {
    schuhJeder(c, pts, 9, 2, (a, g) => {
      const b = r * 0.58 * g, h = b * (1 - a * 0.4),
        stufen = [[0, 0, b * 0.95, h * 0.7], [0, -h * 0.6, b * 0.56, h * 0.75]].map(wulst);
      for (const f of stufen) { f(c); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
      for (const f of stufen) shape(c, f, "#fff", LILA, 1.2);
    });
    schuhJeder(c, pts, 3, 0, (a, g, p) => {
      const z = hash(p.id), v = Math.min(1, a * 1.7), l = r * 0.22 * g, farbe = ["#ff4d8d", ...BUNT][Math.floor(hash(p.id + 0.8) * 6)];
      c.translate(-p.dir * r * v * (0.1 + z * 0.6), -r * 0.18 - Math.sin(v * Math.PI) * r * (0.35 + hash(p.id + 0.4) * 0.7)); c.rotate(z * 6 + v * 7 * p.dir);
      schuhBogen(c, INK, r * 0.29 * g + 3, -l, 0, 0, 0, l, 0); schuhBogen(c, farbe, r * 0.29 * g, -l, 0, 0, 0, l, 0);
    });
  },
};
