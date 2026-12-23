// Rakete: Turnschuh als liegende Rakete, Spitze voraus, Feuerstoß an der Ferse
import { INK, TAU, bei, blit, ell, hash, layer, mix, schuhBallen, schuhBogen, schuhFarben, schuhForm, schuhJeder, schuhRand, schuhTeilInnen, shape, smooth, star } from "../../zeichnen.js";

const ROT = ["#ff655a", "#d3202f"], GELB = "#ffe14d";
const RUMPF = schuhForm([-0.36, 0.7], [-0.62, 0.1, -0.46, -0.9], [0.54, -0.8], [0.7, -0.7, 0.9, -0.74], [1.56, -0.7, 2.14, 0.04], [1.88, 0.42, 1.4, 0.7]);
const NASE = schuhForm([1.2, -0.9], [1.04, 0, 1.2, 0.9], [2.4, 0.9], [2.4, -0.9]);
const KRAGEN = schuhForm([-0.6, -1.18], [0.0, -0.84, 0.62, -1.02], [0.78, -0.74, 0.58, -0.64], [0.04, -0.52, -0.5, -0.7], [-0.74, -0.84, -0.6, -1.18]);
const EINSTIEG = ell(0.0, -1.1, 0.6, 0.23, 0.13);
const SOHLE = schuhForm([-0.4, 0.46], [1.4, 0.46], [1.8, 0.46, 1.72, 0.68], [1.62, 0.9, 1.3, 0.9],
  [-0.36, 0.9], [-0.62, 0.9, -0.62, 0.68], [-0.62, 0.46, -0.4, 0.46]);
const FLOSSE = schuhForm([-0.02, -0.52], [-0.56, -0.6, -1.2, -1.1], [-1.12, -0.36, -0.62, 0.06], [-0.34, 0.2, -0.04, 0.12]);

/** Schub 0 bis 1 im Takt von 1,2 s: Luft holen, Stoß, ausklingen */
const schub = t => {
  const q = t / 1.2 % 1;
  if (q < 0.3) return 0.4 * (1 - smooth(q / 0.3));
  return q < 0.42 ? smooth((q - 0.3) / 0.12) : 1 - 0.6 * smooth((q - 0.42) / 0.58);
};

/** Feuerzunge nach hinten: Länge l, halbe Breite b, runde Spitze um k ausgelenkt */
const zunge = (l, b, k) => schuhForm([0.2, -b * 0.7], [-l * 0.2, -b * 1.5, -l * 0.5, -b * 0.8 + k, -l * 0.86, k - b * 0.36],
  [-l * 1.05, k - b * 0.2, -l * 1.05, k + b * 0.2, -l * 0.86, k + b * 0.36], [-l * 0.5, b * 0.8 + k, -l * 0.2, b * 1.5, 0.2, b * 0.7]);

function flamme(c, t, kraft, lw) {
  const lang = 0.78 + 0.46 * kraft + 0.05 * Math.sin(t * 17), k = Math.sin(t * 13) * 0.08, feuer = zunge(lang, 0.46, k);
  bei(c, -0.5, 0.36, 0, 1, () => {
    schuhRand(c, lw, feuer);
    shape(c, feuer, "#ff7a12", INK, lw * 0.8);
    shape(c, zunge(lang * 0.66, 0.26, k * 0.7), GELB, null);
  });
}

/** Unbewegtes vorgezeichnet, so fein wie der Schuh auf dem Bildschirm erscheint; in Stufen, damit Wachsen nicht jedes Bild neu malt */
function ebene(c, name, lw, [x0, y0, x1, y1], malen) {
  const m = c.getTransform(), fein = 2 ** (Math.ceil(Math.log2(Math.hypot(m.a, m.b)) * 2) / 2), mass = layer("rakete-mass", 0, 0, 1, 1, () => {}).sc;
  return layer(`${name}-${fein}-${lw.toFixed(2)}`, x0, y0, x1, y1, malen, fein / mass);
}

function schuh(c, lw) {
  schuhTeilInnen(c, RUMPF, schuhFarben(c, -0.8, 0.5, "#fff", "#b9c4d8"), lw, () => {
    shape(c, NASE, schuhFarben(c, -0.5, 0.5, ...ROT), INK, lw * 0.8);
    schuhBogen(c, "rgba(255,255,255,.85)", 0.12, 1.4, -0.38, 1.62, -0.28, 1.82, -0.06);
  });
  shape(c, EINSTIEG, "#6f93d6", INK, lw);
  shape(c, KRAGEN, "#fff6e0", INK, lw);
  for (const [farbe, breite] of [[INK, 0.3], ["#ffc928", 0.16]])
    for (const x of [0.84, 1.08]) schuhBogen(c, farbe, breite, x, -0.74, x, -0.62, x - 0.05, -0.52);
  shape(c, SOHLE, "#fff6e0", null);
  schuhBogen(c, "#f0c98a", 0.12, -0.36, 0.8, 1.3, 0.82, 1.58, 0.72);
  shape(c, SOHLE, null, INK, lw);
  shape(c, FLOSSE, schuhFarben(c, -1.1, 0.1, ...ROT), INK, lw);
  schuhBogen(c, "rgba(255,255,255,.75)", 0.1, -1.0, -0.82, -0.7, -0.58, -0.32, -0.42);
  shape(c, ell(0.55, 0.0, 0.38), "#4aaef5", INK, lw * 0.9);
  shape(c, ell(0.41, -0.14, 0.09), "#fff", null);
}

export default {
  outline: () => [],
  draw(s, zeit, lw) {
    const c = s.c, t = zeit ?? 0.3, kraft = schub(t),
      strecken = zeit === undefined ? 0 : (kraft - 0.45) * 0.2, lauf = 0.62 + Math.sin(t * 2.6) * 0.08,
      fest = ebene(c, "rakete-schuh", lw, [-1.35, -1.45, 2.25, 1], e => schuh(e, lw));
    c.save(); c.translate(0.8, 0.9); c.transform(1 + strecken * 0.7, 0, -strecken * 0.5, 1 - strecken, 0, 0); c.translate(-0.8, -0.9);
    schuhRand(c, lw, RUMPF, EINSTIEG, KRAGEN, SOHLE, FLOSSE);
    flamme(c, t, kraft, lw);
    blit(c, fest);
    schuhBogen(c, "rgba(255,255,255,.75)", 0.1, lauf - 0.04, 0.16, lauf, 0, lauf + 0.06, -0.15);
    c.restore();
  },
  // Rückstoß: kleine Feuerzungen werden zu Rauchwölkchen, dazwischen Sterne
  spur(c, pts, r) {
    schuhJeder(c, pts, 5, 0, (a, g, p) => {
      const q = r * (0.26 + a * 0.2) * g,
        puff = [[-0.7, 0.2, 0.55], [0.66, 0.2, 0.52], [0, -0.16, 0.8]].map(([x, y, k]) => [x * q, y * q, k * q]);
      c.translate(-p.dir * a * r * 0.9, -r * (0.34 + a * 0.4 + hash(p.id) * 0.14));
      shape(c, schuhBallen(puff, 1.6), INK, null); shape(c, schuhBallen(puff), a < 0.3 ? "#ff8a2b" : "#fff", null);
      if (a < 0.7) shape(c, ell(p.dir * q * 0.2, 0, q * mix(0.75, 0, a / 0.7)), a < 0.3 ? GELB : "#ffb45e", null);
    });
    schuhJeder(c, pts, 5, 1, (a, g, p) => {
      const z = hash(p.id + 0.4);
      c.translate(-p.dir * a * r * 0.4, -r * (0.45 + Math.sin(a * 2.6) * (0.35 + z * 0.35)));
      shape(c, star(0, 0, r * 0.32 * g, r * 0.58 * g, 5, a * 3 * p.dir - TAU / 4), z > 0.5 ? GELB : "#35d6e8", INK, r * 0.1 * g);
    });
  },
};
