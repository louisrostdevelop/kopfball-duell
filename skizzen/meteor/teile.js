// Gemeinsame Teile der Meteor-Skizzen: Brocken, Feuerschweif, Splitter, Krater, Pokal
import { INK, L, TAU, at, blit, box, ell, eo, inside, layer, poly, rng, rohr, shape, smooth, star, strich } from "../kit.js";

const FELS = "#6b4a72", HELL = "#96708f", DUNKEL = "#432c50", TIEF = "#2b1b38";
export const GOLD = ["#ffc42e", "#fff0a0", "#e08a14", "#a8560c"];
const UMRISS = [[-0.98, -0.12], [-0.8, -0.62], [-0.36, -0.93], [0.16, -1], [0.66, -0.76], [0.97, -0.3], [0.94, 0.26], [0.68, 0.74], [0.18, 0.98], [-0.38, 0.9], [-0.82, 0.52]];
const pfad = (r, l = UMRISS) => poly(l.map(([x, y]) => [x * r, y * r]));

/** Meteorbrocken mit Halbmesser r um 0,0 */
export const brocken = (c, r) => blit(c, layer("met-fels" + r, -r - 8, -r - 8, r + 8, r + 8, q => {
  shape(q, pfad(r), FELS, null);
  inside(q, pfad(r), () => {
    for (const [f, l] of [[HELL, [[-1, -0.1], [-0.8, -0.65], [-0.35, -1], [0.2, -1], [0.02, -0.62], [-0.46, -0.44], [-0.6, 0.02]]], ["#b894a8", [[-0.8, -0.62], [-0.36, -0.93], [-0.2, -0.72], [-0.6, -0.42]]],
      [DUNKEL, [[1, -0.3], [1, 1], [-0.5, 1], [-0.3, 0.62], [0.32, 0.6], [0.62, 0.2]]], [TIEF, [[1, 0.2], [1, 1], [0, 1], [0.24, 0.82], [0.66, 0.56]]]]) shape(q, pfad(r, l), f, null);
    for (const [x, y, b] of [[0.36, -0.42, 0.21], [-0.42, 0.3, 0.17], [0.74, -0.08, 0.1], [-0.1, -0.76, 0.09]]) { shape(q, ell(x * r, y * r, b * r, b * r * 0.8), TIEF, null); q.beginPath(); q.ellipse(x * r, y * r + 2, b * r, b * r * 0.8, 0, 0.3, 2.8); strich(q, r * 0.035, HELL); }
  });
  shape(q, pfad(r), null, INK, L + 2);
}));

const RISSE = [[[0.05, -0.1], [-0.2, -0.34], [-0.14, -0.62], [-0.36, -0.93]], [[0.05, -0.1], [0.3, -0.18], [0.5, -0.5], [0.66, -0.76]], [[0.05, -0.1], [0.22, 0.2], [0.6, 0.28], [0.94, 0.26]], [[0.05, -0.1], [-0.22, 0.08], [-0.6, -0.08], [-0.98, -0.12]], [[-0.22, 0.08], [-0.16, 0.5], [-0.38, 0.9]], [[0.22, 0.2], [0.3, 0.6], [0.18, 0.98]]];
/** Leuchtende Risse, k 0..1 wächst von der Mitte nach außen */
export function risse(c, r, k, farben) {
  c.beginPath();
  for (const l of RISSE) { let n = k * (l.length - 1); c.moveTo(l[0][0] * r, l[0][1] * r); for (let i = 1; i < l.length && n > 0; i++, n--) { const m = Math.min(1, n); c.lineTo((l[i - 1][0] + (l[i][0] - l[i - 1][0]) * m) * r, (l[i - 1][1] + (l[i][1] - l[i - 1][1]) * m) * r); } }
  strich(c, r * 0.15, farben[0]); strich(c, r * 0.095, farben[1]); strich(c, r * 0.04, farben[2]);
}

/** Feuerhülle eines nach +x fliegenden Brockens: Bugwelle vorn, lange Zungen hinten */
export function schweif(c, r, len, t, farben) {
  const f = (k, col) => {
    const b = r * (0.5 + 0.8 * k), l = len * (0.35 + 0.65 * k), v = r * (0.75 + 0.55 * k), sp = [[-0.62, 0.62], [-0.3, 0.86], [0.04, 1], [0.36, 0.8], [0.66, 0.55]];
    c.beginPath(); c.moveTo(0, -b); c.bezierCurveTo(v * 0.9, -b, v, -b * 0.4, v, 0); c.bezierCurveTo(v, b * 0.4, v * 0.9, b, 0, b);
    for (let i = 4; i >= 0; i--) { const [y, h] = sp[i], w = Math.sin(t * 22 + i * 2.1) * r * 0.1, x = -l * h * (1 + 0.06 * Math.sin(t * 27 + i * 1.7)); c.quadraticCurveTo(x * 0.55, y * b + b * 0.26 + w, x, y * b * 0.72 + w); if (i) c.quadraticCurveTo(x * 0.62, y * b - b * 0.05, x * 0.42, (y + sp[i - 1][0]) / 2 * b); }
    c.quadraticCurveTo(-l * 0.3, -b, 0, -b); c.closePath();
    if (k === 1) strich(c, 14, INK);
    c.fillStyle = col; c.fill();
  };
  f(1, farben[0]); f(0.72, farben[1]); f(0.4, farben[2]);
}

/** Schalenstücke auf Wurfbahn; k Sekunden seit dem Platzen */
export function splitter(c, x, y, r, k, n, zahl, al = 1, steig = 0.45) {
  al *= 1 - smooth((k - 0.26) / 0.2); if (k <= 0 || al < 0.03) return;
  const z = rng(zahl);
  for (let i = 0; i < n; i++) {
    const w = i / n * TAU + z(-0.2, 0.2), v = z(620, 1050), g = z(0.55, 1.05), dr = z(-9, 9), s0 = i % 3, px = x + Math.cos(w) * (r * 0.6 + v * k), py = y + Math.sin(w) * (r * 0.6 + v * steig * k) - 170 * steig * k + 1300 * k * k, u = Math.min(py, -12);
    at(c, px, u, py > -12 ? dr * 0.3 : dr * k, g * al, () => blit(c, layer("met-split" + s0 + r, -r * 0.42, -r * 0.42, r * 0.42, r * 0.42, q => {
      const l = [[[-0.34, -0.1], [-0.08, -0.34], [0.32, -0.2], [0.26, 0.2], [-0.12, 0.32]], [[-0.3, 0.2], [-0.16, -0.3], [0.2, -0.26], [0.34, 0.12], [0.02, 0.3]], [[-0.34, 0.04], [0.02, -0.28], [0.34, 0.02], [0.08, 0.28]]][s0];
      shape(q, pfad(r, l), FELS, null); inside(q, pfad(r, l), () => { shape(q, pfad(r, [[-0.4, -0.4], [0.4, -0.4], [0.1, -0.12], [-0.4, 0.1]]), HELL, null); shape(q, pfad(r, [[0.4, -0.1], [0.4, 0.4], [-0.2, 0.4], [0.06, 0.12]]), DUNKEL, null); }); shape(q, pfad(r, l), null, INK, L);
    })));
  }
}

/** Kraterloch (vor dem Inhalt zeichnen), b = halbe Breite, h 0..1 aufgeworfen */
export const kraterHinten = (c, b, h, farben) => at(c, 0, 4, 0, h, () => {
  blit(c, layer("met-loch" + b + farben[0], -b - 60, -70, b + 60, 50, q => {
    shape(q, u => { u.moveTo(-b - 34, 6); for (let i = 0; i <= 10; i++) { const w = i / 10; u.lineTo(-b - 20 + w * (2 * b + 40), -14 - Math.sin(w * Math.PI) * 26 - (i % 2 ? 16 : 0)); } u.lineTo(b + 34, 6); u.closePath(); }, "#7a4a2c", INK, L);
    shape(q, ell(0, 2, b, 27), "#3a1f1c", INK, L); shape(q, ell(0, 9, b * 0.78, 17), farben[0], null); shape(q, ell(0, 12, b * 0.55, 11), farben[1], null);
  }));
});
/** Aufgeworfener Rand vor dem Inhalt */
export const kraterVorn = (c, b, h) => at(c, 0, 4, 0, h, () => {
  blit(c, layer("met-rand" + b, -b - 70, -40, b + 70, 70, q => {
    const l = [], n = 14, z = rng(5); for (let i = 0; i <= n; i++) { const w = Math.PI * (1 - i / n), k = i % 2 ? 1 : 0.4; l.push([Math.cos(w) * (b + 8), 4 + Math.sin(w) * 24 - k * z(12, 20)]); }
    for (let i = n; i >= 0; i--) { const w = Math.PI * (1 - i / n); l.push([Math.cos(w) * (b + 42), 8 + Math.sin(w) * 42]); }
    shape(q, poly(l), "#a5683a", null); inside(q, poly(l), () => { q.beginPath(); q.ellipse(0, 12, b + 34, 40, 0, 0, Math.PI); strich(q, 18, "#6e4026"); }); shape(q, poly(l), null, INK, L);
    for (const [x, y, r] of [[-b * 0.72, 32, 11], [b * 0.4, 44, 13], [b * 0.93, 22, 9]]) { shape(q, ell(x, y, r * 1.3, r), FELS, INK, 4); shape(q, ell(x - 3, y - 3, r * 0.6, r * 0.35), HELL, null); }
  }));
});

/** Pokal, Fuß bei 0,0, Rand bei y -212, halbe Breite 122. drin(): Inhalt zwischen hinterem und vorderem Rand */
export function pokal(c, drin, farbe, schein = -1) {
  const kelch = u => { u.moveTo(-122, -212); u.bezierCurveTo(-118, -120, -84, -84, -24, -70); u.lineTo(-17, -46); u.lineTo(17, -46); u.lineTo(24, -70); u.bezierCurveTo(84, -84, 118, -120, 122, -212); u.bezierCurveTo(100, -184, -100, -184, -122, -212); u.closePath(); };
  blit(c, layer("met-pokal-h", -200, -250, 200, -60, q => {
    for (const f of [-1, 1]) { const g = u => { u.moveTo(f * 112, -190); u.bezierCurveTo(f * 206, -226, f * 200, -104, f * 78, -104); }; q.beginPath(); g(q); strich(q, 34, INK); strich(q, 23, f < 0 ? GOLD[0] : GOLD[2]); q.translate(-3, -4); q.beginPath(); g(q); strich(q, 7, f < 0 ? GOLD[1] : GOLD[0]); q.translate(3, 4); }
    shape(q, ell(0, -212, 122, 25), GOLD[3], INK, L + 1); inside(q, ell(0, -212, 122, 25), () => shape(q, ell(0, -196, 112, 24), "#6e330c", null));
  }));
  drin?.();
  blit(c, layer("met-pokal-v" + farbe, -135, -225, 135, 8, q => {
    shape(q, box(-72, -26, 144, 28, 7), farbe, INK, L + 1); q.fillStyle = "rgba(255,255,255,.35)"; q.fillRect(-64, -21, 128, 6);
    shape(q, u => { u.moveTo(-50, -26); u.quadraticCurveTo(-18, -34, -17, -52); u.lineTo(17, -52); u.quadraticCurveTo(18, -34, 50, -26); u.closePath(); }, GOLD[2], INK, L);
    shape(q, kelch, GOLD[0], null);
    inside(q, kelch, () => {
      shape(q, u => { u.moveTo(130, -220); u.lineTo(66, -200); u.bezierCurveTo(66, -130, 40, -92, -10, -74); u.lineTo(0, -40); u.lineTo(130, -40); u.closePath(); }, GOLD[2], null);
      shape(q, u => { u.moveTo(130, -220); u.lineTo(100, -200); u.bezierCurveTo(98, -130, 60, -90, 14, -70); u.lineTo(40, -40); u.lineTo(130, -40); u.closePath(); }, GOLD[3], null);
      q.beginPath(); q.moveTo(-92, -182); q.bezierCurveTo(-88, -136, -70, -108, -44, -94); strich(q, 15, GOLD[1]);
    });
    shape(q, kelch, null, INK, L + 1);
    q.beginPath(); q.moveTo(-120, -205); q.bezierCurveTo(-96, -180, 96, -180, 120, -205); strich(q, 6, GOLD[1]);
    shape(q, ell(0, -70, 32, 11), GOLD[0], INK, L); shape(q, star(0, -140, 13, 32), "#fff", INK, L);
  }));
  if (schein > 0 && schein < 1) inside(c, kelch, () => { c.fillStyle = "rgba(255,255,255,.7)"; const x = -190 + 380 * schein; c.beginPath(); c.moveTo(x, -40); c.lineTo(x + 60, -220); c.lineTo(x + 100, -220); c.lineTo(x + 40, -40); c.fill(); });
}
/** Glitzerstern mit vier Zacken */
export const funkel = (c, x, y, r) => { if (r > 1) shape(c, star(x, y, r * 0.3, r, 4), "#fff", INK, 5); };
/** Arm mit Handschuh */
export const arm = (c, x0, y0, x1, y1) => { rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2 + 12, y0 + 6, x1, y1); }, 11, "#fff"); shape(c, ell(x1, y1, 13), "#fff", INK, 4); };
export { FELS, HELL, DUNKEL, TIEF, UMRISS, pfad, eo };
