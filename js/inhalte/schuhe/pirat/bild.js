// Pirat: Stulpenstiefel reitet eine Welle, auf dem Rist sitzt ein Papagei
import { INK, bei, blit, box, ell, hash, layer, schuhBogen, schuhFarben, schuhForm, schuhJeder, schuhRand, schuhStrich, schuhTeilInnen, shape, star } from "../../zeichnen.js";

const LEDER = schuhForm([-0.7, -0.9], [0.2, -0.9], [0.14, -0.36, 0.5, -0.28], [0.86, -0.22, 1.1, -0.3], [1.88, -0.5, 1.92, 0.3], [1.92, 0.74], [-1.0, 0.74],
  [-1.04, 0.2, -0.82, -0.1], [-0.68, -0.4, -0.7, -0.9]);
const STULPE = schuhForm([-1.24, -1.62], [-0.3, -1.48, 0.66, -1.66], [0.7, -1.0, 0.42, -0.68], [-0.26, -0.54, -0.96, -0.66], [-1.24, -1.04, -1.24, -1.62]);
const RIEMEN = [[-1.1, 0.16], [-0.2, 0.2], [0.66, -0.34]];

// Papagei: Füße bei 0/0
const VOGEL = schuhForm([-0.3, 0.04], [-0.42, -0.4, -0.3, -0.7], [-0.18, -1.02, 0.1, -1], [0.42, -0.96, 0.38, -0.6], [0.42, -0.2, 0.24, 0.04]);
const SCHNABEL = schuhForm([0.26, -0.86], [0.82, -0.86, 0.68, -0.36], [0.52, -0.52, 0.26, -0.5]);
const FLUEGEL = schuhForm([0.14, -0.1], [-0.04, -0.24, -0.24, -0.04], [-0.5, 0.16, -0.4, 0.38], [0.1, 0.4, 0.14, -0.1]);

/** Oberkante der Welle als weiche Bögen: ein Kamm läuft in 1,2 s von der Ferse zur Spitze und hebt dort die Brandung */
function kante(t) {
  const kamm = -1.9 + (t / 1.2 % 1) * 4.4, y = i => 0.62 - 0.26 * Math.min(1, i / 3) * Math.exp(-(((i * 0.29 - 1.16 - kamm) / 0.42) ** 2));
  return Array.from({ length: 10 }, (_, i) => [i * 0.29 - 1.16, y(i), i * 0.29 - 1.015, (y(i) + y(i + 1)) / 2]);
}
const hub = t => 0.18 * Math.sin(Math.max(0, (t / 1.2 + 0.32) % 1 - 0.1) / 0.9 * Math.PI) ** 2;
/** Brandung vorn: rollt sich über die Schuhspitze zurück */
const brandung = h => [[1.98, 0.5, 1.72, 0.24 - h], [1.86, -0.14 - h, 2.3, -0.08 - h, 2.28, 0.56]];
const welle = (oben, h) => schuhForm([-0.98, 0.94], [-1.32, 0.94, -1.16, 0.62], ...oben, ...brandung(h), [2.24, 0.94, 1.94, 0.94]);

const papageiRaum = (c, t, schlag, fn) => bei(c, 1.05, -0.27 - schlag * 0.24, Math.sin(t * 3.1) * 0.06 - schlag * 0.12, 0.92, fn);

/** Unbewegtes vorgezeichnet, so fein wie der Schuh auf dem Bildschirm erscheint; in Stufen, damit Wachsen nicht jedes Bild neu malt */
function ebene(c, name, lw, [x0, y0, x1, y1], malen) {
  const m = c.getTransform(), fein = 2 ** (Math.ceil(Math.log2(Math.hypot(m.a, m.b)) * 2) / 2), mass = layer("pirat-mass", 0, 0, 1, 1, () => {}).sc;
  return layer(`${name}-${fein}-${lw.toFixed(2)}`, x0, y0, x1, y1, malen, fein / mass);
}

function vogel(c, lw) {
  shape(c, VOGEL, "#3ddc5c", INK, lw * 0.8);
  shape(c, ell(0.2, -0.16, 0.12, 0.17, 0.3), "#b8f26a", null);
  shape(c, SCHNABEL, "#ffb51f", INK, lw * 0.65);
  shape(c, ell(0.07, -0.67, 0.19), "#fff", INK, lw * 0.4);
  for (const [farbe, breite] of [[INK, 0.25], ["#ffc928", 0.12]])
    for (const x of [-0.12, 0.14]) schuhBogen(c, farbe, breite, x - 0.02, 0.02, x + 0.05, 0.04, x + 0.05, 0.15);
}

function papagei(c, t, schlag, lw) {
  const fest = ebene(c, "pirat-vogel", lw, [-0.5, -1.1, 0.8, 0.3], e => vogel(e, lw));
  papageiRaum(c, t, schlag, () => {
    blit(c, fest);
    if (t % 1.9 > 1.78) schuhBogen(c, INK, 0.07, -0.07, -0.66, 0.07, -0.59, 0.21, -0.66);
    else { shape(c, ell(0.12, -0.66, 0.12), INK, null); shape(c, ell(0.07, -0.71, 0.05), "#fff", null); }
    bei(c, -0.1, -0.34, schlag * (1.9 + Math.sin(t * 22) * 0.7), 1, () => shape(c, FLUEGEL, "#149a48", INK, lw * 0.5));
  });
}

function stiefel(c, lw) {
  schuhTeilInnen(c, LEDER, schuhFarben(c, -0.7, 0.6, "#a8432f", "#6b1f22"), lw, () => {
    schuhBogen(c, "rgba(50,10,20,.5)", 0.2, -0.7, -0.52, -0.2, -0.42, 0.3, -0.52);
    schuhBogen(c, "#f09a72", 0.12, 1.42, -0.18, 1.66, -0.2, 1.74, 0.06);
    for (const [farbe, breite] of [[INK, 0.42], ["#ffc928", 0.24]]) schuhBogen(c, farbe, breite, ...RIEMEN.flat());
  });
  bei(c, -0.16, 0.06, -0.12, 1, () => {
    shape(c, box(-0.36, -0.34, 0.72, 0.68, 0.14), "#ffd83d", INK, lw * 0.8);
    shape(c, box(-0.14, -0.13, 0.28, 0.26, 0.05), "#6b1f22", INK, lw * 0.5);
  });
  shape(c, STULPE, schuhFarben(c, -1.6, -0.6, "#ff5a4e", "#d3242f"), null);
  schuhBogen(c, "#ffd34d", 0.18, -0.92, -0.75, -0.26, -0.64, 0.38, -0.77);
  shape(c, STULPE, null, INK, lw);
  schuhBogen(c, "rgba(255,255,255,.7)", 0.1, -1.04, -1.4, -1.04, -1.22, -0.98, -1.06);
  for (const kopf of [ell(-0.28, -1.21, 0.35), ell(-0.28, -0.94, 0.21, 0.19)]) shape(c, kopf, "#fff", null);
  for (const x of [-0.41, -0.13]) shape(c, ell(x, -1.17, 0.11), INK, null);
}

/** Münze um (0, y), dreht sich um die Hochachse */
function muenze(c, y, r, dreh) {
  const w = Math.max(0.28, Math.abs(Math.cos(dreh)));
  bei(c, 0, y, 0, 1, () => {
    shape(c, ell(0, 0, r * w, r), "#e69a00", INK, 3);
    shape(c, ell(-r * 0.08, -r * 0.08, r * w * 0.82, r * 0.82), "#ffe066", null);
    if (w > 0.5) bei(c, 0, 0, 0, w, () => shape(c, star(0, 0, r * 0.25, r * 0.52), "#d98a00", null), 1);
  });
}

export default {
  outline: s => [STULPE, LEDER].map(f => () => f(s.c)),
  draw(s, zeit, lw) {
    const c = s.c, t = zeit ?? 0.5, takt = t % 1.5, schlag = takt > 0.6 && takt < 1.4 ? Math.sin((takt - 0.6) / 0.8 * Math.PI) : 0,
      h = hub(t), oben = kante(t), wasser = welle(oben, h);
    schuhRand(c, lw, wasser);
    papageiRaum(c, t, schlag, () => schuhRand(c, lw, VOGEL, SCHNABEL));
    blit(c, ebene(c, "pirat-stiefel", lw, [-1.35, -1.75, 2, 0.85], e => stiefel(e, lw)));
    papagei(c, t, schlag, lw);
    shape(c, wasser, schuhFarben(c, 0.3, 0.94, "#4cc9ff", "#2a86ea"), null);
    schuhStrich(c, "#fff", 0.13, () => { for (const [x, y, x1, y1] of oben.slice(1, -1)) c.quadraticCurveTo(x, y + 0.09, x1, y1 + 0.09); });
    schuhBogen(c, "#fff", 0.16, 1.92, 0.18 - h, 2.16, 0.1 - h, 2.16, 0.54);
    shape(c, wasser, null, INK, lw * 0.85);
  },
  // Wellenkämme mit Schaum, daraus hüpfen drehende Münzen
  spur(c, pts, r) {
    schuhJeder(c, pts, 7, 3, (a, g, p) => {
      const h = r * 0.72 * g * (1 - a * 0.35), b = r * 0.8 * g; c.scale(p.dir, 1);
      shape(c, schuhForm([-b, 0], [-b * 0.3, 0, -b * 0.3, -h, b * 0.35, -h], [b * 0.85, -h * 0.95, b * 0.75, -h * 0.45],
        [b * 0.3, -h * 0.6, b * 0.35, -h * 0.1, b, 0]), "#4cc9ff", INK, 3);
      schuhBogen(c, "#fff", r * 0.17 * g, -b * 0.15, -h * 0.72, b * 0.2, -h * 1.05, b * 0.62, -h * 0.72);
    });
    schuhJeder(c, pts, 7, 0, (a, g, p) => {
      const z = hash(p.id), hoch = a < 0.6 ? Math.sin(a / 0.6 * Math.PI) * (0.8 + z * 0.35) : Math.sin((a - 0.6) / 0.4 * Math.PI) * 0.35;
      c.translate(-p.dir * a * r * (0.2 + z), 0); muenze(c, -r * (0.42 * g + hoch), r * 0.42 * g, a * 9 + z * 6);
    });
  },
};
