// Kaugummi-Krake: Fangarme brechen aus dem Rasen, der Krake wirft sich den Ball ins Maul, kaut ihn durch und bläst eine
// riesige Kaugummiblase mit dem Ball darin, bis er vor Anstrengung anläuft. PLOPP: Krake und Gegner hängen mit Kaugummi-Hauben an
// einem Faden, der Ball landet auf dem Krakenkopf.
// Zum Schluss taucht der Krake zwinkernd ab, ein letzter Fangarm winkt mit dem Ball und zieht ihn ins Loch.
// Feld-Koordinaten wie in goalfx-neu.js, alles relativ zu s.X (Mitte des Kraken).
import { ENDE, INK, TAU, at, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, rng, shade, shape, smooth, staub, strich, welt } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

// Zeitplan. VOLL: Blase fertig, LANDET: Ball auf dem Kopf (nach dem Knall), REST: die Blase des Gegners platzt
const WURF = 0.24, MAUL = 0.32, HAPS = 0.38, PUST = 0.54, VOLL = 0.81, PLOPP = 0.95, LANDET = 0.16, GRINS = 1.12, STILL = 1.25, WEG = 1.3, GRIFF = 1.3, SINKT = 1.4, REST = 1.42, ZUG = 1.5;
const SCHWER = 5200, RISS = 0.05;   // Fall der Hautfetzen; so lange steht die gerissene Blase, bevor sie auseinanderfliegt
const LILA = { haut: "#8a3ff0", dunkel: "#5f1fbd", tief: "#45138f", hell: "#bb8cff" }, ROT = { haut: "#cf37bd", dunkel: "#96208f", tief: "#6d1570", hell: "#ff9cf0" };   // ROT: so läuft der Kopf vor Anstrengung an
const BAUCH = "#ffd9a0", NAPF = "#ff9a4d", GUM = "#ff9ad6", GUMD = "#ee5fb2", GUMH = "#ffe3f4";
const BLASE = { x: 180, y: -196, r: 126, mx: 326, my: -186 };   // Lippen, Höhe und Größe der vollen Blase im Kopf; mx, my: ihre Mitte im Feld beim Platzen
/** 0..1 zwischen den Zeiten a und b */
const teil = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Steigt ab a und fällt ab b wieder, je Flanke d lang */
const puls = (t, a, b, d) => smooth((t - a) / d) * (1 - smooth((t - b) / d));

// ---------- Bänder: Fangarme und Kaugummifäden ----------
/** Zieht den Pfad weich an den Punkten entlang (Kurven von Mitte zu Mitte) */
const glatt = (c, p) => p.forEach(([x, y], i) => { const z = p[i + 1]; if (z) c.quadraticCurveTo(x, y, (x + z[0]) / 2, (y + z[1]) / 2); else c.lineTo(x, y); });
/** Mittellinie [[x, y], …] mit Richtung w und halber Breite b(u) je Punkt */
const spur = (linie, b) => linie.map(([x, y], i) => {
  const n = linie.length - 1, [x0, y0] = linie[Math.max(0, i - 1)], [x1, y1] = linie[Math.min(n, i + 1)];
  return { x, y, w: Math.atan2(y1 - y0, x1 - x0), b: b(i / n) };
});
/** Punkte im Abstand o halber Breiten neben der Spur (1 = rechter Rand in Laufrichtung) */
const neben = (q, o) => q.map(({ x, y, w, b }) => [x - Math.sin(w) * b * o, y + Math.cos(w) * b * o]);
/** Umriss einer Spur mit runden Enden */
const umriss = q => c => {
  const a = q[0], e = q[q.length - 1], l = neben(q, -1);
  c.moveTo(...l[0]); glatt(c, l); c.arc(e.x, e.y, e.b, e.w - Math.PI / 2, e.w + Math.PI / 2);
  glatt(c, neben(q, 1).reverse()); c.arc(a.x, a.y, a.b, a.w + Math.PI / 2, a.w - Math.PI / 2); c.closePath();
};
/** Breite entlang einer Liste von Stützwerten */
const breiten = (l, f = 1) => u => { const i = Math.min(l.length - 2, Math.floor(u * (l.length - 1))); return f * mix(l[i], l[i + 1], smooth(u * (l.length - 1) - i)); };

/** Fangarm ab x,y: rot Richtung (0 = nach oben), bieg Biegung im Ganzen, roll Einrollen der Spitze, wip Schlängeln.
 *  Die Saugnäpfe sitzen innen, also auf der Seite, zu der er sich einrollt. Gibt den Ort der Spitze zurück. */
function arm(c, x, y, { w = 50, l = 220, rot = 0, bieg = 0, roll = 1, wip = 0, ph = 0 }) {
  const n = l < 180 ? 15 : 19, linie = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = rot + bieg * u + roll * u ** 3 + wip * u * Math.sin(ph - u * 4);
    linie.push([x, y]); x += Math.sin(a) * l / n; y -= Math.cos(a) * l / n;
  }
  return schlauch(c, linie, w, Math.sign(roll) || 1);
}
/** Zeichnet den Fangarm entlang seiner Mittellinie; m: Saugnäpfe rechts (1) oder links (-1) der Laufrichtung */
function schlauch(c, linie, w, m) {
  const q = spur(linie, u => w / 2 * (1 - 0.74 * u ** 1.25)), n = q.length - 1;
  shape(c, umriss(q), null, INK, 11); c.fillStyle = LILA.haut; c.fill();
  const rand = neben(q, m).reverse();
  for (const [o, col] of [[0.05, LILA.dunkel], [0.26, BAUCH]]) { const l = neben(q, m * o); c.beginPath(); c.moveTo(...l[0]); glatt(c, l); c.lineTo(...rand[0]); glatt(c, rand); c.closePath(); c.fillStyle = col; c.fill(); }
  // Glanz auf dem Rücken: ein langer und ein kurzer Strich
  const ruecken = neben(q, -m * 0.5); c.beginPath(); for (const [a, b] of [[0.1, 0.5], [0.6, 0.68]]) { const l = ruecken.slice(Math.round(a * n), Math.round(b * n) + 1); c.moveTo(...l[0]); glatt(c, l); } strich(c, w * 0.13, LILA.hell);
  // Saugnäpfe in festem Abstand: erst alle dunkel, dann alle hell (billiger als je eine Kontur)
  const napf = [], bauch = neben(q, m * 0.66);
  for (let i = 0, weg = 0, d = w * 0.4; i < n - 1; i++) {
    const [x0, y0] = bauch[i], [x1, y1] = bauch[i + 1], l = Math.hypot(x1 - x0, y1 - y0);
    for (; d < weg + l; d += napf.at(-1)[2] * 2.9) { const k = (d - weg) / l; napf.push([mix(x0, x1, k), mix(y0, y1, k), Math.max(2.6, q[i].b * 0.4)]); }
    weg += l;
  }
  for (const [mehr, col] of [[1.5, INK], [-1.5, NAPF]]) { c.beginPath(); for (const [x, y, r] of napf) { c.moveTo(x + r + mehr, y); c.arc(x, y, r + mehr, 0, TAU); } c.fillStyle = col; c.fill(); }
  return q[n];
}

/** Kurzer, eingerollter Arm vor dem Körper: bewegt sich kaum, darum vorgezeichnet */
const locke = c => blit(c, layer("krake-locke", -36, -130, 130, 34, q => { arm(q, 0, 0, { w: 50, l: 150, rot: 0.95, bieg: 0.5, roll: -3.8 }); }));

// ---------- Rasenloch ----------
/** Aufgebrochener Rasen, b halbe Breite, k 0..1 offen; vorn: Erdbrocken, die vor dem Kraken liegen */
function loch(c, x, b, k, vorn) {
  if (k < 0.12) return;
  at(c, x, 0, 0, k, () => blit(c, layer(`krake-loch${b}${vorn}`, -b - 45, -45, b + 45, 45, q => {
    const r = rng(b + 5);
    if (!vorn) {
      shape(q, u => { for (let i = 0; i <= 14; i++) { const w = Math.PI + i / 14 * Math.PI, z = i % 2 ? 1.24 : 1.02; u.lineTo(Math.cos(w) * (b + 8) * z, 4 + Math.sin(w) * 22 * z); } u.closePath(); }, "#3fc763", INK, 5);
      shape(q, ell(0, 4, b, 16), "#3a2230", INK, 5); return;
    }
    // vorn: Büschel in zwei Größen hinter zwei Reihen Erdschollen, damit der Körper im Loch steckt
    const gras = (x, y, g) => shape(q, poly([[-17, 6], [-15, -20], [-6, -9], [-1, -31], [6, -11], [15, -23], [17, 6]].map(([u, v]) => [x + u * g, y + v * g])), "#3fc763", INK, 4);
    const scholle = (x, y, g, col) => shape(q, v => { for (let j = 0; j < 6; j++) { const w = j / 6 * TAU + r(0, 0.5); v.lineTo(x + Math.cos(w) * g, y + Math.sin(w) * g * 0.8); } v.closePath(); }, col, INK, 4);
    const n = Math.round(b / 13), rand = u => 5 + Math.sqrt(Math.max(0, 1 - u * u)) * 10;
    for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; scholle(u * (b + 4), rand(u) - 8, r(13, 19), "#6d432c"); if (i % 3 === 1) gras(u * (b + 4), rand(u) - 12, r(1, 1.35)); }
    for (let i = 0; i <= n; i++) { const u = (i + 0.5) / (n + 1) * 2 - 1; scholle(u * (b + 14), rand(u) + 6, r(12, 18), i % 3 ? "#8a5a3c" : "#a87148"); if (i % 3 === 0) gras(u * (b + 14), rand(u) + 6, r(0.8, 1)); }
  })), k);
}
/** Alles unter der Rasenlinie wegschneiden: was darüber ist, kommt aus dem Boden */
const ausBoden = (c, fn) => inside(c, q => q.rect(-1500, -1500, 4000, 1508), fn);

// ---------- Kopf ----------
const kopfForm = u => {
  u.moveTo(-178, 60); u.bezierCurveTo(-168, -24, -116, -40, -109, -98); u.bezierCurveTo(-106, -130, -131, -160, -131, -214);
  u.bezierCurveTo(-131, -300, -72, -338, 0, -338); u.bezierCurveTo(72, -338, 131, -300, 131, -214);
  u.bezierCurveTo(131, -160, 106, -130, 109, -98); u.bezierCurveTo(116, -40, 168, -24, 178, 60); u.closePath();
};
/** Kopf ohne Gesicht, mit Stirnband in der Farbe des Torschützen, unten laufen die Arme aus; Fuß bei 0,0 */
const kopf = (c, col, ton) => blit(c, layer("krake-kopf" + col + ton.haut, -190, -346, 190, 20, q => {
  shape(q, kopfForm, ton.haut, null);
  inside(q, kopfForm, () => {
    shape(q, u => { u.moveTo(60, -345); u.bezierCurveTo(128, -260, 104, -150, 40, -104); u.quadraticCurveTo(-40, -70, -190, -84); u.lineTo(-190, 70); u.lineTo(190, 70); u.lineTo(190, -345); u.closePath(); }, ton.dunkel, null);
    for (const [x, y, r] of [[34, -318, 15], [64, -302, 9], [-96, -138, 12], [-80, -116, 7]]) shape(q, ell(x, y, r, r * 0.75), ton.dunkel, null);
    // Armansätze: zwischen ihnen dunkle Falten, auf den hellen ein Lichtstreif
    for (const f of [-1, 1]) {
      shape(q, u => { u.moveTo(f * 20, 70); u.quadraticCurveTo(f * 26, -20, f * 42, -64); u.quadraticCurveTo(f * 46, -4, f * 74, 70); u.closePath(); }, ton.tief, null);
      shape(q, u => { u.moveTo(f * 92, 70); u.quadraticCurveTo(f * 78, -30, f * 88, -70); u.quadraticCurveTo(f * 98, -28, f * 150, 70); u.closePath(); }, ton.tief, null);
      q.beginPath(); q.moveTo(f * 42, -64); q.quadraticCurveTo(f * 46, -4, f * 74, 70); q.moveTo(f * 88, -70); q.quadraticCurveTo(f * 98, -28, f * 150, 70); strich(q, 5, INK);
    }
    q.beginPath(); q.moveTo(-104, -72); q.quadraticCurveTo(-112, -42, -132, -20); q.moveTo(-62, -70); q.quadraticCurveTo(-64, -48, -72, -24); q.moveTo(-10, -64); q.lineTo(-12, -30); strich(q, 9, ton.haut);
    q.beginPath(); q.ellipse(0, -214, 108, 104, 0, Math.PI * 1.22, Math.PI * 1.42); strich(q, 15, ton.hell);
    // Stirnband
    const band = (o, h) => u => { u.moveTo(-150, -308 + o); u.quadraticCurveTo(0, -256 + o, 150, -308 + o); u.lineTo(150, -308 + o + h); u.quadraticCurveTo(0, -256 + o + h, -150, -308 + o + h); u.closePath(); };
    shape(q, band(0, 34), col, INK, 5); shape(q, band(23, 9), shade(col, -0.3), null); shape(q, band(5, 5), "#fff", null);
  });
  shape(q, kopfForm, null, INK, 7);
}));
/** Schnute beim Pusten: wächst als runde Wange aus dem Umriss des Kopfs und endet in einem Lippenring */
const schnute = (c, ton) => blit(c, layer("krake-schnute" + ton.haut, 60, -250, 206, -76, q => {
  const kante = u => { u.moveTo(131, -230); u.bezierCurveTo(132, -210, 150, -207, 176, -210); u.lineTo(178, -154); u.bezierCurveTo(152, -152, 122, -132, 113, -88); };
  const form = u => { kante(u); u.lineTo(98, -100); u.lineTo(98, -225); u.closePath(); };
  shape(q, form, ton.dunkel, null);
  inside(q, form, () => { shape(q, ell(142, -186, 46, 17, -0.1), ton.haut, null); shape(q, ell(150, -193, 15, 5, -0.05), ton.hell, null); });
  shape(q, kante, null, INK, 7);
  q.beginPath(); q.arc(116, -146, 27, Math.PI * 0.72, Math.PI * 1.22); strich(q, 6, INK);   // Backenfalte
  q.beginPath(); q.moveTo(160, -192); q.quadraticCurveTo(154, -188, 151, -181); q.moveTo(161, -170); q.quadraticCurveTo(156, -171, 151, -169); strich(q, 4, INK);   // Fältchen am Mund
  shape(q, ell(180, -182, 15, 33, 0.04), ton === ROT ? "#ff6fae" : "#e85bc0", INK, 6);
  shape(q, ell(184, -182, 6, 16, 0.04), "#5c0f38", INK, 4); shape(q, ell(173, -197, 3.5, 8, 0.2), "#ffd0ee", null);
}));
/** Auge: bx, by Blick (-1..1), lid 0 offen bis 1 zu, col Farbe des Lids, pup Größe der Pupille */
function auge(c, x, y, r, bx, by, lid = 0, col = LILA.dunkel, pup = 1) {
  const e = ell(x, y, r, r * 1.1);
  shape(c, e, "#fff", null);
  inside(c, e, () => {
    const px = x + bx * r * 0.42, py = y + by * r * 0.45, g = r * pup;
    shape(c, ell(px, py, g * 0.54, g * 0.6), INK, null); shape(c, ell(px - g * 0.18, py - g * 0.24, g * 0.19), "#fff", null); shape(c, ell(px + g * 0.2, py + g * 0.22, g * 0.09), "#fff", null);
    if (lid > 0) { const h = r * 2.3 * lid; shape(c, box(x - r - 6, y - r * 1.15 - 6, r * 2 + 12, h + 6, 0), col, INK, 5); }
  });
  shape(c, e, null, INK, 5);
}
/** Zugekniffenes Auge (Zwinkern) */
const zwinker = (c, x, y, r) => { c.beginPath(); c.arc(x, y + r * 0.45, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); strich(c, 11, INK); };
/** Offener Mund mit Zunge */
const mund = (c, path, x, y, b) => { shape(c, path, "#5c0f38", null); inside(c, path, () => shape(c, ell(x, y, b, b * 0.7), "#ff7a94", INK, 4)); shape(c, path, null, INK, 6); };

// ---------- Kaugummi ----------
/** Kaugummi-Haube um x,y, b halbe Breite, h Höhe darüber, tropf Längen der Nasen von rechts nach links */
function haube(c, x, y, b, h, tropf) {
  const n = tropf.length, w = 2 * b / n;
  shape(c, u => {
    u.moveTo(x - b, y); u.bezierCurveTo(x - b * 0.98, y - h * 1.3, x + b * 0.98, y - h * 1.3, x + b, y);
    tropf.forEach((l, i) => { const x0 = x + b - i * w; u.bezierCurveTo(x0, y + l, x0 - w * 0.7, y + l, x0 - w * 0.68, y + 4); u.quadraticCurveTo(x0 - w * 0.85, y - 6, x0 - w, y); });
    u.closePath();
  }, GUM, INK, 5);
  c.beginPath(); c.moveTo(x - b * 0.7, y - h * 0.3); c.quadraticCurveTo(x - b * 0.5, y - h * 0.75, x - b * 0.1, y - h * 0.8); strich(c, Math.max(4, b * 0.08), GUMH);
}
/** Blase im Umkreis r um 0,0: Haut vorgezeichnet, Kontur in gleicher Stärke; deck Dichte der Haut, innen zeichnet, was darin schwebt */
function blase(c, r, deck, innen) {
  c.save(); c.globalAlpha *= deck; shape(c, ell(0, 0, r), GUM, null); c.restore();
  innen?.();
  at(c, 0, 0, 0, r / 140, () => blit(c, layer("krake-blase", -142, -142, 142, 142, q => {
    const rund = ell(0, 0, 140);
    q.globalAlpha = 0.14; shape(q, rund, GUM, null); q.globalAlpha = 0.8;
    inside(q, rund, () => { q.fillStyle = GUMD; q.beginPath(); q.rect(-150, -150, 300, 300); q.ellipse(-14, -18, 136, 132, 0, 0, TAU); q.fill("evenodd"); });
    q.globalAlpha = 1;
    q.beginPath(); q.arc(0, 0, 112, 3.35, 4.3); strich(q, 17, "#fff"); q.beginPath(); q.arc(0, 0, 112, 4.52, 4.6); strich(q, 17, "#fff");
    q.beginPath(); q.arc(0, 0, 118, 0.3, 1.1); strich(q, 8, GUMH);
  })));
  shape(c, ell(0, 0, r), null, INK, 6);
}
/** Hautfetzen aus Strängen [Punkte [Winkel, Tiefe] an der Blasenhaut, halbe Breiten]: ein dicker Batzen, der in lange, dünne
 *  Fäden mit Tropfen ausläuft */
const HAEUTE = [
  [[[[-0.62, 26], [-0.56, 6], [-0.42, -5], [-0.24, 1], [-0.06, 12], [0.14, 10], [0.34, -2], [0.56, -6], [0.74, 6], [0.8, 24]], [6, 14, 23, 21, 9, 4, 2.8, 2.6, 3, 8.5]],
    [[[-0.34, 0], [-0.24, 24], [-0.36, 46], [-0.24, 72], [-0.3, 88]], [19, 6, 2.8, 2.6, 7.5]], [[[0.2, 6], [0.24, 24], [0.17, 38]], [3, 2.4, 5.5]]],
  [[[[-0.7, 20], [-0.52, 2], [-0.32, 0], [-0.12, 10], [0.08, 8], [0.26, -3], [0.44, 4]], [7, 2.8, 2.6, 5, 15, 21, 11]],
    [[[0.28, 2], [0.38, 26], [0.24, 48], [0.32, 70]], [17, 5, 2.6, 7]]],
  [[[[-0.3, 10], [-0.16, 0], [0.04, 2], [0.22, 14], [0.4, 10], [0.52, 20]], [9, 18, 13, 3.4, 2.6, 6.5]],
    [[[-0.14, 4], [-0.24, 28], [-0.14, 46]], [13, 3, 6]]],
];
/** Hautfetzen um 0,0, außen ist oben; art 0 bis 2 von groß nach klein */
const haut = (c, art) => blit(c, layer("krake-haut" + art, [-108, -96, -78][art], -56, [108, 88, 78][art], 80, q => {
  const form = u => { for (const [p, b] of HAEUTE[art]) umriss(spur(p.map(([w, d]) => [Math.sin(w) * (BLASE.r - d), BLASE.r - 20 - Math.cos(w) * (BLASE.r - d)]), breiten(b)))(u); };
  shape(q, form, null, INK, 12); q.fillStyle = GUMD; q.fill(); inside(q, form, () => { q.translate(1, -7); shape(q, form, GUM, null); });
  const w = [-0.36, 0.24, -0.14][art]; q.beginPath(); q.arc(0, BLASE.r - 20, BLASE.r + 5, w - 0.07 - Math.PI / 2, w + 0.05 - Math.PI / 2); strich(q, 7, "#fff");
}));
/** Kaugummifaden, der von x0,y0 nach x1,y1 durchhängt; k 1 dick bis 0 gerissen */
function faden(c, x0, y0, x1, y1, hang, k) {
  const p = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [mix(x0, x1, u), mix(y0, y1, u) + hang * 4 * u * (1 - u)]; });
  const form = umriss(spur(p, breiten([15, 6, 3, 2.6, 8, 3, 2.6, 3, 6, 13], k)));
  shape(c, form, null, INK, 10 * k); c.fillStyle = GUM; c.fill();
}
/** Spritzer um 0,0: Tropfen, der mit dem dicken Ende voran nach oben fliegt */
const spritzer = c => blit(c, layer("krake-spritzer", -20, -24, 20, 46, q => {
  shape(q, u => { u.moveTo(0, 40); u.bezierCurveTo(-4, 16, -15, 8, -15, -4); u.arc(0, -4, 15, Math.PI, 0); u.bezierCurveTo(15, 8, 4, 16, 0, 40); u.closePath(); }, GUM, INK, 5);
  shape(q, ell(-5, -9, 4.5, 3.5), "#fff", null);
}));
/** Gelandeter Kaugummi: dicker, glänzender Klecks auf dem Rasen */
const klecks = c => blit(c, layer("krake-klecks", -92, -34, 92, 34, q => {
  const form = u => { u.moveTo(-62, 10); u.bezierCurveTo(-96, 8, -84, -12, -58, -6); u.bezierCurveTo(-52, -26, -24, -20, -16, -20); u.bezierCurveTo(4, -36, 34, -28, 38, -12); u.bezierCurveTo(60, -20, 90, -8, 78, 6); u.bezierCurveTo(70, 14, 56, 8, 48, 14); u.bezierCurveTo(36, 28, 10, 18, -2, 22); u.bezierCurveTo(-22, 32, -50, 26, -62, 10); u.closePath(); };
  shape(q, form, GUMD, null); inside(q, form, () => { q.translate(0, -9); shape(q, form, GUM, null); }); shape(q, form, null, INK, 6);
  shape(q, ell(2, -15, 19, 5, -0.05), "#fff", null); shape(q, ell(-42, -7, 8, 3), "#fff", null);
}));

/** Radius der Blase: drei Atemstöße, dann hält sie zitternd bis zum Knall */
function blasenRadius(t) {
  const p = 3 * teil(t, PUST, VOLL), stoss = Math.min(3, Math.floor(p) + eo(p % 1)) / 3, halt = teil(t, VOLL, PLOPP);
  return 14 + (BLASE.r - 14) * stoss + halt * (5 + Math.sin(t * 95) * 3);
}
const blasenMitte = r => [BLASE.x + 12 + r, mix(-182, BLASE.y, r / BLASE.r)];

// ---------- Teile des Ablaufs ----------
/** Fischt den Ball aus dem Boden, wirft ihn ins Maul, verschwindet für die Blase im Loch und jubelt nach dem Knall wieder hervor */
function wurfarm(c, s, t, w, raus) {
  const holt = smooth((t - 0.16) / 0.05), schwung = smooth((t - WURF + 0.02) / 0.08), da = 1 - smooth((t - 0.4) / 0.12), jubel = back((t - PLOPP - 0.05) / 0.16);
  if (t < PLOPP) {
    if (da < 0.05) return;
    const e = arm(c, 226, 24, { w: 56, l: 255 * raus * da, rot: mix(mix(0.1, 0.4, holt), 0.05, schwung), bieg: mix(0.1, -0.5, schwung), roll: mix(-1, -1.5, schwung) });
    if (t < WURF) { s.hand = [e.x - 6, e.y - 30]; drawBall(c, s.skin, ...s.hand, 34, t * 9); }
  } else if (jubel > 0.05) arm(c, 226, 24, { w: 54, l: 215 * jubel * Math.min(1, raus), rot: 0.1, bieg: 0.35, roll: -4.2, wip: 0.25, ph: w * 14 });
}
/** Der letzte Fangarm: wächst aus dem Loch, legt sich um den Ball bei x,y und zieht ihn um zug hinab; k 0..1 ausgefahren */
function greifarm(c, x, y, k, zug) {
  const n = 26, rund = 12, linie = [], x0 = -122, y0 = 40 + zug, r = 40, w0 = Math.PI + 0.5, ax = x + Math.cos(w0) * r, ay = y + Math.sin(w0) * r, oben = Math.min(y, -40);
  for (let i = 0; i <= n * k; i++) {
    if (i > n - rund) { const w = w0 + (i - n + rund) / rund * 3.5; linie.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); continue; }
    const u = i / (n - rund), v = 1 - u, b = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3];
    linie.push([b[0] * x0 + b[1] * -240 + b[2] * (ax - 55) + b[3] * ax, b[0] * y0 + b[1] * oben + b[2] * (ay + 78) + b[3] * ay]);
  }
  if (linie.length > 3) schlauch(c, linie, 54, 1);
}
/** Enden des Stirnbands, sie flattern hinter dem Kopf */
function zipfel(c, s, w) {
  for (const [y, ph] of [[-280, 0], [-268, 1.4]]) {
    const z = Math.sin(w * 14 + ph) * 12;
    shape(c, u => { u.moveTo(-112, y - 12); u.quadraticCurveTo(-150, y - 26 + z, -186, y + (ph ? 26 : -14) + z); u.lineTo(-176, y + (ph ? 50 : 14) + z); u.quadraticCurveTo(-146, y + 4 + z, -112, y + 12); u.closePath(); }, ph ? shade(s.col, -0.3) : s.col, INK, 5);
  }
}
/** Dicke Backe auf Seite f mit Radius g, sie beult den Umriss des Kopfs aus; steckt der Ball darin, drückt sich sein Muster durch */
function backe(c, f, g) {
  const ball = smooth((g - 38) / 8), rund = ell(0, 0, g), ecke = (i, r) => [Math.sin(i / 5 * TAU) * g * r, -Math.cos(i / 5 * TAU) * g * r];
  c.save(); c.translate(f * 116, -138); c.scale(f, 1);
  shape(c, rund, LILA.dunkel, null);
  inside(c, rund, () => {
    shape(c, ell(f * -5, -8, g), LILA.haut, null);
    if (ball < 0.05) return;
    c.save(); c.globalAlpha *= ball; c.beginPath();
    for (let i = 0; i < 5; i++) { c.moveTo(...ecke(i, 0.34)); c.lineTo(...ecke(i, 0.72)); } strich(c, 6, LILA.tief);
    const fuenfeck = u => { poly([0, 1, 2, 3, 4].map(i => ecke(i, 0.38)))(u); for (let i = 0; i < 5; i++) poly([[i - 0.3, 1.1], [i - 0.2, 0.78], [i, 0.66], [i + 0.2, 0.78], [i + 0.3, 1.1]].map(l => ecke(...l)))(u); };
    shape(c, fuenfeck, LILA.tief, LILA.tief, 4); c.restore();
  });
  shape(c, ell(f * -g * 0.4, -g * 0.62, g * 0.28, g * 0.13, f * -0.5), "#e3ccff", null);
  c.beginPath(); c.arc(0, 0, g, -1.45, 1.55); strich(c, 7, INK); c.beginPath(); c.arc(0, 0, g, 2.7, 3.7); strich(c, 5, INK);
  c.restore();
}
/** Augen und Mund je nach Abschnitt: kau -1..1 Kaubewegung, kaut 0..1 dicke Backen */
function gesicht(c, s, kau, kaut) {
  const t = s.t, n = t - PLOPP, blaest = t > PUST && n < 0, bang = smooth((t - VOLL) / 0.05), L = [-48, -207, 40], R = [48, -211, 43];
  c.fillStyle = "rgba(255,140,200,.6)"; for (const x of blaest ? [-88] : [-88, 84]) { c.beginPath(); c.ellipse(x, -146, 19, 12, 0, 0, TAU); c.fill(); }
  if (n >= 0) {
    verklebt(c, s, n, L, R);
  } else if (t < HAPS) {
    // schielt zum Ball und reißt das Maul auf
    const auf = smooth((t - 0.12) / 0.12) * (1 - smooth((t - HAPS + 0.02) / 0.03)), b = mix(26, 52, auf), h = mix(9, 47, auf);
    for (const [x, y, g] of [L, R]) auge(c, x - 26 * auf, y - 6 * auf, g, 0.95, mix(-0.6, 0.1, auf));
    const my = -122 - h * 0.3, maul = ell(38, my, b, h);
    mund(c, maul, 38, my + h * 0.9, b * 0.7);
    if (t >= MAUL) {
      // der Ball steckt tief im Maul, die Unterlippe schiebt sich davor
      inside(c, maul, () => drawBall(c, s.skin, 38, my + 6, 35, t * 9)); shape(c, maul, null, INK, 6);
      c.beginPath(); c.ellipse(38, my + 5, b * 0.98, h * 0.98, 0, 0.35, Math.PI - 0.35); strich(c, 24, INK); strich(c, 13, LILA.hell);
    }
  } else if (!blaest) {
    // dicke Backen: der Ball wandert beim Kauen von einer in die andere
    const lid = 0.38 + Math.abs(kau) * 0.22; auge(c, ...L, kau * 0.4, 0.3, lid); auge(c, ...R, kau * 0.4, 0.3, lid);
    for (const f of [-1, 1]) backe(c, f, (40 + f * kau * 15) * (0.4 + 0.6 * kaut));
    c.beginPath(); c.moveTo(-18, -122); c.quadraticCurveTo(-7, -109 - kau * 6, 4, -122); c.quadraticCurveTo(15, -109 + kau * 6, 26, -122); strich(c, 8, INK);
  } else {
    // gelangweilt beim Pusten; kurz vor dem Knall gehen die Augen auf
    const lid = 0.42 * (1 - bang), pup = 1 - 0.4 * bang; auge(c, ...L, 0.95, 0.1, lid, LILA.dunkel, pup); auge(c, ...R, 0.95, 0.1, lid, LILA.dunkel, pup);
  }
}
/** Nach dem Knall: Augen weit auf, dann klatscht die Haube auf den Kopf, sie schielt zum Ball hoch, grinst und zwinkert dem Schützen zu */
function verklebt(c, s, n, L, R) {
  const t = s.t, froh = t > GRINS, hoch = smooth((n - 0.07) / 0.05), gross = 1 + 0.14 * (1 - hoch), pup = mix(0.55, 0.85, hoch), blick = froh ? 0.1 : mix(0.05, -0.95, hoch);
  auge(c, L[0], L[1], L[2] * gross, 0.55, blick, 0, GUM, pup);
  if (froh) zwinker(c, ...R); else auge(c, R[0], R[1], R[2] * gross, mix(0.75, -0.55, hoch), blick, 0, GUM, pup);
  if (froh) mund(c, u => { u.moveTo(-84, -160); u.quadraticCurveTo(-18, -142, 48, -166); u.quadraticCurveTo(46, -92, -16, -90); u.quadraticCurveTo(-76, -92, -84, -160); u.closePath(); }, -14, -92, 34);
  else mund(c, ell(22, -118, 19, 22), 22, -98, 14);
  if (froh) at(c, 62, -164, 0, back((t - GRINS) / 0.12), () => blase(c, 21, 0.95));   // ein Rest Kaugummi im Mundwinkel
  const kl = back((n - 0.06) / 0.1), lauf = 0.35 + 0.65 * smooth((n - 0.08) / 0.32), platt = puls(n, LANDET, LANDET + 0.02, 0.03);
  if (n > 0.06) at(c, 4, -286, 0, kl * (1 + 0.07 * platt), () => haube(c, 0, 0, 119, 62, [96, 34, 22, 66, 26, 38, 112].map(l => l * lauf)), kl * (1 - 0.3 * platt));
}
/** Kaugummiblase vor den Lippen, darin der Ball; ein kurzer Hals verbindet sie mit dem Mund */
function blaeht(c, s, t, w) {
  const r = blasenRadius(t), [x, y] = blasenMitte(r), rb = Math.min(44, r * 0.55), h = Math.min(20, r * 0.5);
  shape(c, u => { u.moveTo(182, -192); u.quadraticCurveTo(190, -192, 200, y * 0.2 - 145.6 - h); u.lineTo(200, y * 0.2 - 145.6 + h); u.quadraticCurveTo(190, -172, 182, -172); u.closePath(); }, GUMD, INK, 5);
  at(c, x, y, 0, 1, () => blase(c, r, 0.74, () => drawBall(c, s.skin, Math.sin(w * 7) * 8, (r - rb) * 0.2 + Math.sin(w * 9) * 6, rb, w * 4)));
}
/** Weg des Balls von der geplatzten Blase auf den Kopf, k 0..1 */
const bogenweg = k => [mix(BLASE.mx, 6, k), mix(BLASE.my, -314, 1 - (1 - k) ** 2) - Math.sin(k * Math.PI) * 26];
/** Wischspur hinter dem fliegenden Ball: spitz zulaufendes Band entlang seines Wegs */
function wischspur(c, k) {
  const n = 8, k0 = Math.max(0, k - 0.62), p = Array.from({ length: n + 1 }, (_, i) => bogenweg(mix(k0, k, i / n)));
  for (const [b, col] of [[30, GUM], [17, GUMH]]) {
    const rand = f => ([x, y], i) => { const [x0, y0] = p[Math.max(0, i - 1)], [x1, y1] = p[Math.min(n, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, d = f * b * i / n / l; return [x + (y0 - y1) * d, y + (x1 - x0) * d]; };
    shape(c, poly([...p.map(rand(1)), ...p.map(rand(-1)).reverse()]), col, null);
  }
}
/** Der Ball außerhalb der Blase: im Bogen ins Maul, nach dem Knall auf den Kopf, dort hüpft er aus; dx, dy: so weit ist der Kopf gerückt */
function ballFlug(c, s, t, n, dx, dy) {
  if (t >= WURF && t < MAUL) { const k = teil(t, WURF, MAUL), [x, y] = s.hand; drawBall(c, s.skin, mix(x, 40, k), mix(y, -140, k) - Math.sin(k * Math.PI) * 26, 34, t * 9); }
  if (n <= 0) return;
  const k = teil(n, 0.03, LANDET), h = n - LANDET - 0.05, huepf = h > 0 && h < 0.18 ? Math.abs(Math.sin(h / 0.1 * Math.PI)) * (h < 0.1 ? 15 : 6) : 0, zug = smooth((t - ZUG) / 0.075) * 330, wink = Math.sin((t - SINKT) * 52) * 46 * puls(t, SINKT, ZUG, 0.03);   // winkt mit dem Ball
  if (k > 0.05 && k < 1) wischspur(c, k);
  const [bx, by] = bogenweg(k), x = bx + dx + Math.sin(n * 16) * 4 * k * (1 - smooth((t - WEG) / 0.03)) + wink, y = by - huepf + dy + zug;
  drawBall(c, s.skin, x, y, 34, -n * 5 * (1 - 0.6 * k));
  if (t > GRIFF) greifarm(c, x, y, eo((t - GRIFF) / 0.08), zug);
}
/** Der Knall: heller Stern hinter der gerissenen Blase, weg, sobald die Fetzen fliegen */
function knallstern(c, n) {
  const k = eo((n + 0.02) / 0.05), z = 1 - smooth((n - RISS) / 0.05); if (z <= 0) return;
  at(c, BLASE.mx, BLASE.my, 0, mix(0.7, 1, k) * z, () => {
    for (const [f, col] of [[1, GUMH], [0.8, "#fff"]]) {
      const r = rng(23); shape(c, u => { for (let i = 0; i < 26; i++) { const w = (i + r(-0.3, 0.3)) / 26 * TAU, g = (i % 2 ? r(150, 175) : r(225, 285)) * f; u.lineTo(Math.cos(w) * g, Math.sin(w) * g * 0.54); } u.closePath(); }, col, f === 1 ? GUMD : null, 9);
    }
  });
}
/** Die Blasenhaut reißt in Stücke, die genau dort losfliegen, wo sie saßen: [Art, Winkel an der Blase, Tempo nach außen]; Art 3 sind Spritzer dazwischen */
const FLUG = [
  [0, 0.33, 800], [0, -0.9, 1250], [1, 1.4, 560], [1, -1.96, 420], [2, 2.2, 260],
  [3, -0.28, 1650], [3, -0.62, 1350], [3, 0.95, 1500], [3, -1.5, 1050],
];
/** Hautfetzen: erst steht der gerissene Ring, dann fliegen sie strahlenförmig hinaus und bleiben als Kleckse liegen */
function fetzenFlug(c, s, a, n) {
  const weg = 1 - smooth((s.t - 1.44) / 0.1), ring = eo(n / RISS) * 10; if (weg <= 0) return;
  FLUG.slice(0, a.hi ? FLUG.length : 6).forEach(([art, w, v], i) => {
    const spritz = art === 3, cw = Math.cos(w), sw = Math.sin(w), flach = sw < 0 ? 0.84 : 1, r = BLASE.r - 20 + ring, y0 = BLASE.my + sw * r * flach, vy = sw * v * (sw < 0 ? 0.24 : 0.6), boden = 6 + (i * 17) % 34;
    const T = (Math.sqrt(vy * vy + 2 * SCHWER * (boden - y0)) - vy) / SCHWER, z = clamp(n - RISS, 0, T);
    const liegt = n - RISS - T, x = BLASE.mx + cw * (r + v * z);
    if (spritz && z <= 0) return;
    if (liegt < 0) {
      const y = y0 + vy * z + SCHWER / 2 * z * z, rot = spritz ? Math.atan2(vy + SCHWER * z, cw * v) : w + z * cw * 1.6, g = spritz ? 0.9 : 1 - 0.1 * smooth(z / 0.15);
      at(c, x, y, rot + Math.PI / 2, g * weg, () => (spritz ? spritzer(c) : haut(c, art)), g * weg * (spritz ? 1.2 : 1));
    } else {
      const g = [0.95, 0.75, 0.55, 0.25][art] * weg; at(c, x, boden, 0, g * mix(1.25, 1, teil(liegt, 0, 0.08)), () => klecks(c), g * mix(0.45, 1, back(liegt / 0.1)));
    }
  });
}

export default {
  dur: ENDE, still: STILL, hoch: 362, ball: true, react: { opp: ["krakeGummi", 0], me: ["krakeLacht", 0] },
  // Beide Reaktionen beginnen mit der Szene: k ist die Szenenzeit
  reaktionen: {
    // Gegner: schaut erschrocken zur Blase hoch, dann Kaugummi-Haube und eine kleine Restblase vor der Nase
    krakeGummi: (p, r, k) => {
      const t = reducedMotion() ? STILL : k, n = t - PLOPP - RISS, zu = p.i ? 1 : -1, x = p.x + p.dir * r * 0.14;
      if (t < 0.6) return {};
      if (n < 0) return {
        mood: "sad", rot: -zu * 0.16 * smooth((t - 0.6) / 0.12), dx: Math.sin(t * 60) * 2 * teil(t, 0.8, 0.86),
        face: c => { for (const f of [-1, 1]) { shape(c, ell(x + f * r * 0.29, p.y - r * 0.06, r * 0.27, r * 0.3), "#fff", INK, 3); shape(c, ell(x + f * r * 0.29 + zu * r * 0.08, p.y - r * 0.22, r * 0.1), INK, null); } shape(c, ell(x, p.y + r * 0.5, r * 0.14, r * 0.18), "#5c0f38", INK, 3); },
      };
      const auf = back(n / 0.16), lauf = 0.45 + 0.55 * smooth(n / 0.35), rest = eo(teil(n, 0.12, 0.3)), peng = teil(t, REST, REST + 0.1);
      return {
        mood: "sad",
        front: c => {
          c.lineJoin = c.lineCap = "round";
          at(c, p.x, p.y - r * 0.5, 0, 1.3 - 0.3 * auf, () => haube(c, 0, 0, r * 1.08, r * 0.78, [1.25, 0.36, 0.2, 0.32, 1.4].map(l => l * r * lauf)), auf);
          if (rest > 0 && peng < 1) at(c, x + p.dir * r * 0.82 * rest, p.y + r * 0.56, 0, rest * r * 0.42 / 50, () => {
            if (!peng) { blase(c, 50, 0.95); return; }
            c.beginPath(); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU + 0.2, a = 30 + 40 * peng; c.moveTo(Math.cos(w) * a, Math.sin(w) * a); c.lineTo(Math.cos(w) * (a + 24), Math.sin(w) * (a + 24)); } strich(c, 18 * (1 - peng) + 7, INK); strich(c, 18 * (1 - peng), GUM);
          });
        },
      };
    },
    // Schütze: lacht und hüpft vor Freude
    krakeLacht: (p, r, k) => ({ mood: "happy", feet: true, dy: reducedMotion() || k < PLOPP ? 0 : -Math.abs(Math.sin((k - PLOPP) * 11)) * r * 0.4 * (1 - teil(k, 1.3, 1.55)) }),
  },
  start(s, a) { s.X = frei(s, [255, 300, 345], 110); s.hand = [200, -250]; a.shake(16); },
  back(c, s, a) {
    const t = s.t, n = t - PLOPP, w = a.calm ? 0 : t, weg = smooth((t - WEG) / 0.1), duck = smooth((t - WEG) / 0.07), sinkt = smooth((t - SINKT) / 0.07);   // duckt sich, die Augen bleiben über den Spielern, dann verschwindet er vor dem Ball
    const auf = back((t - 0.06) / 0.26), kaut = puls(t, HAPS + 0.02, PUST - 0.04, 0.03), kau = kaut * Math.sin((t - HAPS) * 44), stoss = t > PUST && t < VOLL ? 3 * teil(t, PUST, VOLL) % 1 : 1;
    const schreck = puls(t, PLOPP, PLOPP + 0.16, 0.06), stauch = puls(n, LANDET, LANDET + 0.02, 0.035) * 0.07, knall = smooth(n / 0.07), wippe = a.calm ? 0 : Math.sin(t * 20) * 0.02;
    einmal(s, "auf", 0.04, () => {
      staub(s, a, s.X, 230, 18);
      for (let i = 0; i < a.n(22); i++) a.P({ type: "rock", ...welt(s, s.X + rand(-240, 240), -4), vx: rand(-420, 420), vy: rand(-800, -300), life: rand(0.5, 0.9), size: rand(8, 15), col: i % 2 ? "#8a5a3c" : "#3fc763", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) });
    });
    einmal(s, "plopp", PLOPP, () => {
      a.shake(26);
      for (let i = 0; i < a.n(30); i++) { const w = rand(0, TAU), v = rand(200, 860); a.P({ type: "dot", ...welt(s, s.X + BLASE.mx + Math.cos(w) * 100, BLASE.my + Math.sin(w) * 100), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 160, g: 1100, life: rand(0.35, 0.65), size: rand(6, 17), col: i % 3 ? GUM : GUMH }); }
    });
    /** Wie weit ein Fangarm draußen ist, wenn er bei t0 hervorschießt */
    const raus = t0 => back((t - t0) / 0.2) * (1 - weg);
    feld(c, s, () => {
      c.translate(s.X, 0);
      const zu = 1 - smooth((t - 1.545) / 0.03), auf0 = eo(t / 0.12), seiten = auf0 * (1 - smooth((t - WEG - 0.06) / 0.1));
      loch(c, -214, 40, seiten, false); loch(c, 226, 40, seiten, false); loch(c, 0, 158, auf0 * zu, false);
      ausBoden(c, () => {
        const links = raus(0), wurf = raus(0.02);
        // Fangarme an den Seiten, jeder aus seinem eigenen Loch
        if (links > 0.05) arm(c, -214, 24, { w: 56, l: mix(255, 230, schreck) * links, rot: -0.06, bieg: -0.3, roll: mix(4.6, 3, schreck), wip: 0.16, ph: w * 13 });
        if (n > 0) knallstern(c, n);
        if (wurf > 0.05) wurfarm(c, s, t, w, wurf);
        // Zwei Fangarme wachsen seitlich aus dem Körper, zwei kommen vor ihm aus dem Loch
        const rest = raus(0.07), b = kau * 0.1;
        if (rest > 0.05) for (const f of [-1, 1]) arm(c, f * 104, -34, { w: 52, l: 185 * rest, rot: f * (1.15 + b), bieg: f * 0.35, roll: -f * 4.2 * (1 - schreck * 0.6), wip: 0.16, ph: w * 12 + f });
        // Kopf
        c.save(); c.translate(-10 * duck, (1 - auf) * 360 + duck * 66 + sinkt * 290);
        const q = kau * 0.03 + puls(t, HAPS, PLOPP, 0.05) * 0.055 + knall * 0.115 - puls(t, PLOPP, PLOPP + 0.03, 0.04) * 0.05 + puls(t, HAPS, HAPS + 0.01, 0.04) * 0.08 + stauch + Math.sin(stoss * Math.PI) * 0.045;
        c.scale(1 + q * 0.6, 1 - q); c.rotate(wippe + knall * -0.03);
        if (sinkt < 0.3) zipfel(c, s, w);
        const pusten = t > PUST && n < 0, rot = smooth((t - 0.72) / 0.18) * (1 - smooth(n / 0.1)), deck = c.globalAlpha;
        for (const [ton, k] of [[LILA, rot < 1 ? 1 : 0], [ROT, rot]]) if (k) { c.globalAlpha = deck * k; kopf(c, s.col, ton); if (pusten) schnute(c, ton); }
        c.globalAlpha = deck;
        gesicht(c, s, kau, kaut); if (pusten) blaeht(c, s, t, w);
        c.restore();
        // Faden vom Kopf zur Haube des Gegners, er reißt beim Abtauchen
        const gx = Math.abs(s.ox - welt(s, 0, 0).x) / s.gr - s.X, zieht = smooth((n - 0.09) / 0.02) * (1 - smooth((t - WEG) / 0.06));
        if (zieht > 0.05 && gx > 220 && gx < 640) faden(c, 116, -228 + duck * 66, gx - 34 / s.gr, -104 / s.gr, 26 + Math.sin(w * 22) * 7, zieht);
        if (rest > 0.05) for (const f of [-1, 1]) at(c, f * 52, 14, f * (b + schreck * 0.3 + Math.sin(w * 12 + f) * 0.07), f * rest, () => locke(c), rest);
      });
      if (n > 0) fetzenFlug(c, s, a, a.calm ? 0.19 : n);
      ausBoden(c, () => ballFlug(c, s, t, n, -10 * duck, duck * 66 + stauch * 300));
      loch(c, -214, 40, seiten, true); loch(c, 226, 40, seiten, true); loch(c, 0, 158, auf0 * zu, true);
    });
  },
  ton({ osc, noise }) {
    // Rasen bricht auf, Fangarme schnalzen hervor
    noise(0.35, 0.34, "lowpass", 280, 1, 0.02, 110); for (let k = 0; k < 3; k++) osc("sine", 180 + k * 70, 420 + k * 90, 0.07, 0.12, 0.04 + k * 0.05);
    // Wurf, Haps, zweimal schmatzen
    osc("triangle", 300, 700, 0.12, 0.08, WURF); osc("sine", 420, 130, 0.12, 0.26, HAPS); for (let k = 0; k < 2; k++) { noise(0.06, 0.24, "bandpass", 800 - k * 150, 4, HAPS + 0.05 + k * 0.07, 380); osc("sine", 190, 120, 0.05, 0.12, HAPS + 0.05 + k * 0.07); }
    // drei Atemstöße, jeder höher, dann quietscht die Blase
    for (let k = 0; k < 3; k++) { osc("triangle", 180 + k * 120, 330 + k * 170, 0.09, 0.14, PUST + k * 0.09); noise(0.08, 0.07, "highpass", 2400, 1, PUST + k * 0.09); }
    osc("sine", 1250, 1700, 0.13, 0.05, VOLL); osc("sine", 1290, 1780, 0.13, 0.04, VOLL);
    // PLOPP, Klatscher auf dem Gegner, Ball hüpft auf dem Kopf
    osc("sine", 1300, 90, 0.12, 0.45, PLOPP); noise(0.1, 0.42, "bandpass", 1500, 1, PLOPP, 400); noise(0.09, 0.2, "lowpass", 900, 2, PLOPP + 0.09, 250);
    osc("triangle", 420, 980, 0.13, 0.07, PLOPP + 0.03); osc("sine", 300, 150, 0.1, 0.18, PLOPP + LANDET); osc("sine", 340, 180, 0.08, 0.12, PLOPP + LANDET + 0.15);
    // Zwinkern, die Restblase des Gegners platzt, der Krake taucht ab
    osc("triangle", 880, 1320, 0.09, 0.1, GRINS); osc("sine", 1500, 500, 0.05, 0.16, REST); noise(0.12, 0.16, "lowpass", 500, 1, WEG, 160);
    // letzter Fangarm schnappt den Ball: schnalzen, dann gluckst das Loch zu
    osc("sine", 260, 620, 0.07, 0.13, GRIFF + 0.03); osc("sine", 460, 90, 0.11, 0.24, ZUG); noise(0.07, 0.16, "bandpass", 600, 3, ZUG + 0.06, 220);
  },
};
