// Rollschuh: weißer Stiefel mit breitem Regenbogen, helle Speichenrollen, am Schaft baumelt ein Bommel. Spur: Regenbogenband mit Funkeln
import { INK, TAU, bei, box, ell, poly, schuhBallen, schuhBogen, schuhForm, schuhJeder, schuhLinien, shape, star } from "../../zeichnen.js";

const BUNT = ["#ff3f56", "#ffb01f", "#2fcf76", "#2f9bff"], PINK = "#ff5fa8", GELB = "#ffe14d", TUERKIS = "#4fdcff";
const ROLLEN = [-0.56, 1.1], RADIUS = 0.45;
const STIEFEL = schuhForm([-0.98, 0.1], [-1.16, -0.3, -0.92, -0.62], [-1, -1.2], [-1, -1.44, -0.76, -1.44], [-0.1, -1.44], [0.12, -1.42, 0.12, -1.2],
  [0.16, -0.86], [0.4, -0.62, 1, -0.62], [1.66, -0.62, 1.94, -0.3, 1.86, 0.1]);
// Weißer Rand um Stiefel und Fahrgestell
const RAND = schuhForm([-1.05, 0.45], [-1.34, 0.4, -1.32, 0], [-1.34, -0.3, -1.14, -0.62], [-1.22, -1.2], [-1.22, -1.66, -0.76, -1.66], [-0.1, -1.66],
  [0.34, -1.64, 0.34, -1.2], [0.36, -0.98], [0.5, -0.84, 1, -0.84], [1.9, -0.84, 2.09, -0.1], [2.12, 0.4]);
// Teile am Stiefel folgen genau seinem Umriss, so braucht nichts beschnitten zu werden
const LASCHE = schuhForm([-0.3, -1.2], [-0.28, -0.86], [0, -0.36, 0.76, -0.34], [0.94, -0.62], [0.4, -0.62, 0.16, -0.86], [0.12, -1.2]);
const BUND = schuhForm([-1, -1.16], [-1, -1.44, -0.76, -1.44], [-0.1, -1.44], [0.12, -1.42, 0.12, -1.16]);
const KAPPE = schuhForm([1.14, 0.1], [1.02, -0.32, 1.22, -0.61], [1.72, -0.54, 1.92, -0.26, 1.86, 0.1]);
// Jeder Streifen reicht bis zur Sohle, der nächste liegt darüber
const REGENBOGEN = BUNT.map((_, i) => {
  const y = i * 0.17, v = i * 0.14;
  return schuhForm([-0.92 - i * 0.04, -0.9 + y], [-0.42, -0.94 + y, 0.1, -0.46 + v, 1.1, -0.46 + v], [1.1, 0.1], [-0.98, 0.1], [-1.06, -0.2, -0.98, -0.5]);
});
const SCHIENE = box(-1.1, -0.06, 3, 0.3, 0.13), HALTER = poly([[1.65, -0.05], [2.05, -0.05], [2.15, 0.45], [1.8, 0.45]]), STOPPER = ell(1.99, 0.42, 0.24);
const SENKEL = [[-0.24, -0.98, 0.12, -1], [-0.1, -0.68, 0.24, -0.8], [0.22, -0.46, 0.5, -0.64]];
const SCHLEIFE = schuhForm([0, 0], [-0.2, -0.4, -0.62, -0.32, -0.5, 0], [-0.4, 0.2, 0, 0], [0.4, 0.2, 0.5, 0], [0.62, -0.32, 0.2, -0.4, 0, 0]);
// Bommel: acht weiche Büschel im Kreis
const rund = (w, r) => [Math.cos(w) * r, Math.sin(w) * r];
const FLAUSCH = schuhForm(rund(0, 0.33),
  ...Array.from({ length: 8 }, (_, i) => [0, 1, 1].map((dazu, k) => rund((i + dazu) * TAU / 8, k < 2 ? 0.41 : 0.33)).flat()));

// Kunststück einmal je Runde: auf die hintere Rolle kippen, halten, vorn aufsetzen und nachfedern
const kippen = z => {
  if (z < 1.1) return 0; if (z < 1.45) return 0.4 * Math.sin((z - 1.1) / 0.35 * Math.PI / 2); if (z < 1.8) return 0.4 + 0.03 * Math.sin((z - 1.45) * 27);
  if (z < 1.95) return 0.4 * (1 - ((z - 1.8) / 0.15) ** 2); return 0.07 * Math.exp(-(z - 1.95) * 7) * Math.abs(Math.sin((z - 1.95) * 16));
};
// Der Bommel schwingt immer etwas und nach dem Kippen und dem Aufsetzen weit aus
const nach = (z, ab) => (z > ab ? Math.exp(-(z - ab) * 2.6) * Math.sin((z - ab) * 11) : 0);

// Alle Rollen in gemeinsamen Zügen; drei Speichen in der hellen Nabe zeigen die Drehung
function rollen(c, t, lw) {
  const scheiben = r => schuhBallen(ROLLEN.map(x => [x, 0.42, r])), dreh = (t ?? 0.1) * 6;
  shape(c, scheiben(RADIUS + lw / 2), INK, null); shape(c, scheiben(RADIUS - lw / 2), TUERKIS, null); shape(c, scheiben(RADIUS * 0.66), "#fff", null);
  schuhLinien(c, PINK, 0.13, ROLLEN.flatMap(x => [0, 1, 2].map(i => { const [dx, dy] = rund(dreh + i * TAU / 3, 0.23); return [x, 0.42, x + dx, 0.42 + dy]; })));
}

export default {
  umfang: [-2.69, -1.95, 2.69, 1.09],
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, t, lw) {
    const c = s.c, T = t ?? 0, z = T % 2.6, kipp = kippen(z), pendel = 0.16 + 0.14 * Math.sin(T * 7) + kipp + 0.6 * nach(z, 1.2) - 0.8 * nach(z, 1.92);
    bei(c, ROLLEN[0], 0.87, -kipp, 1, () => {
      c.translate(-ROLLEN[0], -0.87);
      const [px, py] = rund(Math.PI / 2 + pendel, 0.62), bx = -0.98 + px, by = -1.24 + py;   // Bommel hängt hinten am Bund
      shape(c, RAND, "#fff", null);
      shape(c, schuhBallen([[bx, by, 0.32], [0.14, -1.24, 0.3], [1.99, 0.42, 0.24], ...ROLLEN.map(x => [x, 0.42, RADIUS])], lw * 1.2), "#fff", null);
      shape(c, HALTER, INK, null); shape(c, STOPPER, "#ff3f56", INK, lw * 0.8);
      shape(c, STIEFEL, "#fff", null);
      BUNT.forEach((farbe, i) => shape(c, REGENBOGEN[i], farbe, null));
      shape(c, KAPPE, PINK, INK, lw * 0.65); shape(c, LASCHE, "#8f6bff", INK, lw * 0.5); schuhLinien(c, "#fff", 0.13, SENKEL);
      shape(c, BUND, PINK, INK, lw * 0.65); shape(c, STIEFEL, null, INK, lw);
      bei(c, 0.02, -1.18, 0.1 * Math.sin(T * 7), 1, () => shape(c, SCHLEIFE, GELB, INK, lw * 0.6));
      for (const [farbe, w] of [[INK, 0.2], [GELB, 0.09]]) schuhBogen(c, farbe, w, -0.96, -1.24, -1.04, -1.24 + py * 0.5, bx, by);
      c.save(); c.translate(bx, by); shape(c, FLAUSCH, PINK, INK, lw * 0.5); c.restore(); shape(c, ell(bx - 0.1, by - 0.1, 0.12, 0.09, -0.6), "#ffc4df", null);
      rollen(c, t, lw * 0.85);
      shape(c, SCHIENE, "#c3b0ff", INK, lw * 0.85);
    });
    // Beim Aufsetzen sprühen am Stopper Funken
    const u = (z - 1.92) / 0.4;
    if (u > 0 && u < 1) for (const [weit, hoch, g] of [[0.15, 1.5, 0.3], [0.6, 0.5, 0.36], [-0.5, 1, 0.26]]) {
      const k = g * Math.min(1, (1 - u) * 2); shape(c, star(2.05 + weit * u, 0.5 - hoch * u, k * 0.45, k, 5, u * 3), GELB, INK, lw * 0.35);
    }
  },
  // Regenbogenband, wird nach hinten schmal; Lücken durch Sprünge trennen es in Stücke
  spur(c, pts, r) {
    const stuecke = [];
    for (const p of pts) {
      if (p.age > 0.5) continue; const stueck = stuecke.at(-1), davor = stueck?.at(-1);
      if (!davor || davor.id - p.id > 1 || Math.abs(davor.x - p.x) > r * 2) stuecke.push([p]); else stueck.push(p);
    }
    c.save(); c.lineJoin = "round";
    for (const ganz of stuecke.filter(l => l.length > 1)) {
      const stueck = ganz.filter((p, i) => i % 4 === 0 || i === ganz.length - 1);   // weniger Ecken, die Bahn bleibt glatt
      const y = (p, u) => p.y - r * (0.1 + 0.85 * u * Math.sqrt(1 - p.age / 0.5) * p.k);
      const band = u => poly([...stueck.map(p => [p.x, y(p, u)]), ...[...stueck].reverse().map(p => [p.x, y(p, 0)])]);
      shape(c, band(1.1), "#fff", null); BUNT.forEach((farbe, i) => shape(c, band(1 - i / 4), farbe, null));
    }
    c.restore();
    schuhJeder(c, pts, 10, 0, (a, g, p) => {
      const d = r * 0.42 * Math.sin(a * Math.PI) * g;
      shape(c, star(0, -r * (0.95 + (p.id / 10 % 3) * 0.22), d * 0.34, d, 4), p.id % 20 ? "#fff" : "#ffe04a", INK, r * 0.1);
    });
  },
};
