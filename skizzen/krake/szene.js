// Kaugummi-Krake: Fangarme brechen aus dem Rasen, der Krake wirft sich den Ball ins Maul, kaut ihn durch und bläst eine
// riesige Kaugummiblase mit dem Ball darin. PLOPP: Der Gegner trägt eine Kaugummi-Haube, der Ball landet auf dem Krakenkopf.
// Zum Schluss taucht der Krake ab, ein letzter Fangarm schnappt sich den Ball und zieht ihn mit ins Loch.
// Feld-Koordinaten wie in goalfx-neu.js, alles relativ zu s.X (Mitte des Kraken).
import { ENDE, INK, TAU, at, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, rng, shade, shape, smooth, staub, strich, welt } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

const WURF = 0.24, MAUL = 0.32, HAPS = 0.38, PUST = 0.55, PLOPP = 0.97, LANDET = 0.17, GRINS = 1.16, WEG = 1.34, GRIFF = 1.35, SINKT = 1.44, ZUG = 1.48, STILL = 1.27, REST = PLOPP + 0.46;   // LANDET: Ball auf dem Kopf (nach dem Knall), REST: die Blase des Gegners platzt
const SCHWER = 5200, RISS = 0.05;   // Fall der Hautfetzen; so lange steht die gerissene Blase, bevor sie auseinanderfliegt
const HAUT = "#8a3ff0", DUNKEL = "#5f1fbd", TIEF = "#45138f", HELL = "#bb8cff", BAUCH = "#ffd9a0", NAPF = "#ff9a4d";
const GUM = "#ff9ad6", GUMD = "#ee5fb2", GUMH = "#ffe3f4";
const BLASE = { x: 114, y: -180, r: 130, mx: 250 };   // Ansatz am Mund, Höhe und Größe der vollen Blase, mx: ihre Mitte beim Platzen
/** 0..1 zwischen den Zeiten a und b */
const teil = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Steigt ab a und fällt ab b wieder, je Flanke d lang */
const puls = (t, a, b, d) => smooth((t - a) / d) * (1 - smooth((t - b) / d));

// ---------- Fangarm ----------
/** Fangarm ab x,y: rot Richtung (0 = nach oben), bieg Biegung im Ganzen, roll Einrollen der Spitze, wip Schlängeln.
 *  Die Saugnäpfe sitzen innen, also auf der Seite, zu der er sich einrollt. Gibt den Ort der Spitze zurück. */
function arm(c, x, y, { w = 50, l = 220, rot = 0, bieg = 0, roll = 1, wip = 0, ph = 0 }) {
  const n = l < 180 ? 14 : 18, linie = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = rot + bieg * u + roll * u ** 3 + wip * u * Math.sin(ph - u * 4);
    linie.push([x, y]); x += Math.sin(a) * l / n; y -= Math.cos(a) * l / n;
  }
  return schlauch(c, linie, w, Math.sign(roll) || 1);
}
/** Zeichnet den Fangarm entlang einer Mittellinie [[x, y], …]; m: Saugnäpfe rechts (1) oder links (-1) der Laufrichtung */
function schlauch(c, linie, w, m) {
  const n = linie.length - 1, q = linie.map(([x, y], i) => {
    const [x0, y0] = linie[Math.max(0, i - 1)], [x1, y1] = linie[Math.min(n, i + 1)], d = Math.hypot(x1 - x0, y1 - y0) || 1;
    return { x, y, nx: (y0 - y1) / d * m, ny: (x1 - x0) / d * m, w: mix(w, w * 0.32, i / n) / 2 };
  });
  const seite = (o, a, b) => { for (let i = a; i !== b; i += Math.sign(b - a)) c.lineTo(q[i].x + q[i].nx * q[i].w * o, q[i].y + q[i].ny * q[i].w * o); };
  const band = (o0, o1, a, b, col) => { c.beginPath(); seite(o0, a, b); seite(o1, b, a); c.closePath(); c.fillStyle = col; c.fill(); };
  const e = q[n], w0 = Math.atan2(-e.ny, -e.nx);
  c.beginPath(); seite(-1, 0, n); c.arc(e.x, e.y, e.w, w0, w0 + Math.PI, m < 0); seite(1, n, -1);
  c.lineJoin = "bevel"; strich(c, 11, INK); c.lineJoin = "round"; c.fillStyle = HAUT; c.fill();
  band(-0.72, -0.36, 1, n - 3, HELL); band(0.1, 1, 0, n, DUNKEL); band(0.28, 1, 0, n, BAUCH);
  // Saugnäpfe: erst alle dunkel, dann alle hell (billiger als je eine Kontur)
  const napf = [];
  for (let d = w * 0.4, weg = 0, i = 1; i < n - 1; i++) {
    weg += Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y); if (weg < d) continue;
    const p = q[i], r = Math.max(3, p.w * 0.4); d = weg + r * 2.5; napf.push([p.x + p.nx * p.w * 0.68, p.y + p.ny * p.w * 0.68, r]);
  }
  for (const [mehr, col] of [[1.5, INK], [-1.5, NAPF]]) { c.beginPath(); for (const [px, py, r] of napf) { c.moveTo(px + r + mehr, py); c.arc(px, py, r + mehr, 0, TAU); } c.fillStyle = col; c.fill(); }
  return e;
}

// ---------- Rasenloch ----------
/** Aufgebrochener Rasen, b halbe Breite, k 0..1 offen; vorn: Erdbrocken, die vor dem Kraken liegen */
function loch(c, x, b, k, vorn) {
  if (k < 0.03) return;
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
const kopfForm = u => { u.moveTo(-104, 60); u.bezierCurveTo(-84, -50, -128, -120, -130, -212); u.bezierCurveTo(-132, -300, -72, -338, 0, -338); u.bezierCurveTo(72, -338, 132, -300, 130, -212); u.bezierCurveTo(128, -120, 84, -50, 104, 60); u.closePath(); };
/** Kopf ohne Gesicht, mit Stirnband in der Farbe des Torschützen; Fuß bei 0,0 */
const kopf = (c, col) => blit(c, layer("krake-kopf" + col, -140, -346, 140, 20, q => {
  shape(q, kopfForm, HAUT, null);
  inside(q, kopfForm, () => {
    shape(q, u => { u.moveTo(60, -345); u.bezierCurveTo(128, -260, 104, -150, 40, -104); u.quadraticCurveTo(-40, -70, -120, -100); u.lineTo(-120, 70); u.lineTo(150, 70); u.lineTo(150, -345); u.closePath(); }, DUNKEL, null);
    for (const [x, y, r] of [[34, -318, 15], [64, -302, 9], [-92, -150, 12], [-76, -128, 7]]) shape(q, ell(x, y, r, r * 0.75), DUNKEL, null);
    shape(q, u => { u.moveTo(-150, 70); u.lineTo(-150, -14); u.quadraticCurveTo(-60, -48, 0, -30); u.quadraticCurveTo(70, -52, 150, -14); u.lineTo(150, 70); u.closePath(); }, TIEF, null);
    q.beginPath(); q.ellipse(0, -214, 108, 104, 0, Math.PI * 1.22, Math.PI * 1.42); strich(q, 15, HELL);
    // Stirnband
    const band = (o, h) => u => { u.moveTo(-150, -308 + o); u.quadraticCurveTo(0, -256 + o, 150, -308 + o); u.lineTo(150, -308 + o + h); u.quadraticCurveTo(0, -256 + o + h, -150, -308 + o + h); u.closePath(); };
    shape(q, band(0, 34), col, INK, 5); shape(q, band(23, 9), shade(col, -0.3), null); shape(q, band(5, 5), "#fff", null);
  });
  shape(q, kopfForm, null, INK, 7);
}));
/** Auge: bx, by Blick (-1..1), lid 0 offen bis 1 zu, col Farbe des Lids, pup Größe der Pupille */
function auge(c, x, y, r, bx, by, lid = 0, col = DUNKEL, pup = 1) {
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
/** Gerissene Blasenhaut um 0,0, außen ist oben: außen die Rundung der Blase (halber Winkel h), innen der Riss durch die Stützpunkte [Winkel -1..1, Tiefe] */
const hautForm = (h, riss) => u => {
  const p = (w, d) => [Math.sin(w * h) * (BLASE.r - d * 0.3), BLASE.r - 20 - Math.cos(w * h) * (BLASE.r - d)], q = riss.map(l => p(...l));
  u.moveTo(...p(-1, 9)); u.quadraticCurveTo(...p(-1, -3), ...p(-0.8, 0)); u.quadraticCurveTo(...p(-0.4, -h * 11), ...p(0, 0)); u.quadraticCurveTo(...p(0.4, -h * 11), ...p(0.8, 0)); u.quadraticCurveTo(...p(1, -3), ...p(1, 9));
  q.forEach(([x, y], i) => { const [x1, y1] = q[i + 1] || p(-1, 9); u.quadraticCurveTo(x, y, (x + x1) / 2, (y + y1) / 2); }); u.closePath();
};
/** Je Stück eine lange und höchstens eine kurze Nase, dazwischen glatte Haut */
const HAEUTE = [
  [0.6, [[0.92, 24], [0.6, 30], [0.46, 32], [0.42, 78], [0.1, 80], [0.12, 34], [-0.1, 32], [-0.38, 32], [-0.4, 54], [-0.64, 54], [-0.62, 28], [-0.94, 22]]],
  [0.48, [[0.94, 22], [0.6, 30], [0.2, 34], [-0.08, 32], [-0.1, 72], [-0.52, 72], [-0.48, 30], [-0.92, 24]]],
  [0.34, [[0.95, 24], [0.5, 32], [0.45, 60], [-0.15, 60], [-0.15, 30], [-0.9, 24]]],
];
/** Hautfetzen, art 0 bis 2 von breit nach schmal */
const haut = (c, art) => blit(c, layer("krake-haut" + art, -84, -32, 84, 72, q => {
  const [h, riss] = HAEUTE[art], form = hautForm(h, riss);
  shape(q, form, GUMD, null); inside(q, form, () => { q.translate(0, -9); shape(q, form, GUM, null); });
  for (const [a, b] of [[-0.68, 0.05], [0.24, 0.34]]) { q.beginPath(); q.arc(0, BLASE.r - 20, BLASE.r - 13, h * a - Math.PI / 2, h * b - Math.PI / 2); strich(q, 8, "#fff"); }
  shape(q, form, null, INK, 6);
}));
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
  const p = 3 * teil(t, PUST, 0.84), stoss = Math.min(3, Math.floor(p) + eo(p % 1)) / 3, halt = teil(t, 0.84, PLOPP);
  return 14 + (BLASE.r - 14) * stoss + halt * (5 + Math.sin(t * 95) * 3);
}
const blasenMitte = r => [BLASE.x + r * 0.97, mix(-150, BLASE.y, r / BLASE.r)];

// ---------- Teile des Ablaufs ----------
/** Fischt den Ball aus dem Boden, wirft ihn ins Maul, verschwindet für die Blase im Loch und jubelt nach dem Knall wieder hervor */
function wurfarm(c, s, t, w, raus) {
  const holt = smooth((t - 0.16) / 0.05), schwung = smooth((t - WURF + 0.02) / 0.08), da = 1 - smooth((t - 0.4) / 0.12), jubel = back((t - PLOPP - 0.05) / 0.16);
  if (t < PLOPP) {
    if (da < 0.05) return;
    const e = arm(c, 214, 24, { w: 56, l: 255 * raus * da, rot: mix(mix(0.1, 0.4, holt), 0.05, schwung), bieg: mix(0.1, -0.5, schwung), roll: mix(-1, -1.5, schwung) });
    if (t < WURF) { s.hand = [e.x - 6, e.y - 30]; drawBall(c, s.skin, ...s.hand, 34, t * 9); }
  } else if (jubel > 0.05) arm(c, 214, 24, { w: 54, l: 215 * jubel * Math.min(1, raus), rot: 0.1, bieg: 0.35, roll: -4.2, wip: 0.25, ph: w * 14 });
}
/** Der letzte Fangarm: wächst aus dem Loch, legt sich um den Ball bei x,y und zieht ihn um zug hinab; k 0..1 ausgefahren */
function greifarm(c, x, y, k, zug) {
  const n = 24, rund = 10, linie = [], x0 = -104, y0 = 40 + zug, r = 37, w0 = Math.PI + 0.5, ax = x + Math.cos(w0) * r, ay = y + Math.sin(w0) * r, oben = Math.min(y, -40);
  for (let i = 0; i <= n * k; i++) {
    if (i > n - rund) { const w = w0 + (i - n + rund) / rund * 3.5; linie.push([x + Math.cos(w) * r, y + Math.sin(w) * r]); continue; }
    const u = i / (n - rund), v = 1 - u, b = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3];
    linie.push([b[0] * x0 + b[1] * -178 + b[2] * (ax - 55) + b[3] * ax, b[0] * y0 + b[1] * oben + b[2] * (ay + 78) + b[3] * ay]);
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
/** Dicke Backe mit Radius g; steckt der Ball darin, drückt sich sein Muster durch */
function backe(c, x, y, g) {
  const ball = smooth((g - 38) / 8), rund = ell(x, y, g * 1.06, g);
  shape(c, rund, HAUT, null);
  inside(c, rund, () => {
    c.beginPath(); c.rect(x - 80, y - 80, 160, 160); c.ellipse(x - 4, y - 9, g * 1.06, g, 0, 0, TAU); c.fillStyle = DUNKEL; c.fill("evenodd");
    if (ball > 0.05) {
      c.save(); c.globalAlpha *= ball; const ecke = (i, r) => [x + Math.sin(i / 5 * TAU) * r, y - Math.cos(i / 5 * TAU) * r];
      shape(c, poly([0, 1, 2, 3, 4].map(i => ecke(i, g * 0.36))), DUNKEL, null);
      c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(...ecke(i, g * 0.36)); c.lineTo(...ecke(i, g * 0.78)); } strich(c, 5, DUNKEL); c.restore();
    }
  });
  shape(c, ell(x - g * 0.42, y - g * 0.6, g * 0.3, g * 0.13, -0.5), HELL, null); shape(c, rund, null, INK, 6);
}
/** Augen und Mund je nach Abschnitt: kau -1..1 Kaubewegung, kaut 0..1 dicke Backen, r Radius der Blase */
function gesicht(c, s, kau, kaut, r) {
  const t = s.t, n = t - PLOPP, blaest = t > PUST && n < 0, bang = smooth((t - 0.82) / 0.05), L = [-48, -207, 40], R = [48, -211, 43];
  c.fillStyle = "rgba(255,140,200,.6)"; for (const x of [-88, 84]) { c.beginPath(); c.ellipse(x, -146, 19, 12, 0, 0, TAU); c.fill(); }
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
      c.beginPath(); c.ellipse(38, my + 5, b * 0.98, h * 0.98, 0, 0.35, Math.PI - 0.35); strich(c, 24, INK); strich(c, 13, HELL);
    }
  } else if (!blaest) {
    // dicke Backen: der Ball wandert beim Kauen von einer in die andere
    const lid = 0.38 + Math.abs(kau) * 0.22; auge(c, ...L, kau * 0.4, 0.3, lid); auge(c, ...R, kau * 0.4, 0.3, lid);
    for (const f of [-1, 1]) backe(c, 4 + f * 92, -122, (38 + f * kau * 13) * (0.4 + 0.6 * kaut));
    c.beginPath(); c.moveTo(-18, -122); c.quadraticCurveTo(-7, -109 - kau * 6, 4, -122); c.quadraticCurveTo(15, -109 + kau * 6, 26, -122); strich(c, 8, INK);
  } else {
    // gelangweilt beim Pusten; kurz vor dem Knall gehen die Augen auf
    const lid = 0.42 * (1 - bang), pup = 1 - 0.4 * bang; auge(c, ...L, 0.95, 0.1, lid, DUNKEL, pup); auge(c, ...R, 0.95, 0.1, lid, DUNKEL, pup);
    const p = 4 * Math.sin(r * 0.3); shape(c, u => { u.moveTo(26, -168 - p); u.quadraticCurveTo(76, -168 - p, 88, -148); u.lineTo(112, -164); u.quadraticCurveTo(122, -142, 112, -120); u.lineTo(88, -134); u.quadraticCurveTo(74, -106 + p, 22, -108 + p); }, HAUT, INK, 6);
    shape(c, ell(54, -150, 14, 6, 0.1), HELL, null);
  }
}
/** Nach dem Knall: Augen weit auf, dann klatscht die Haube auf den Kopf, sie schielt zum Ball hoch, grinst und zwinkert dem Schützen zu */
function verklebt(c, s, n, L, R) {
  const t = s.t, froh = t > GRINS && t < SINKT, hoch = smooth((n - 0.07) / 0.05), gross = 1 + 0.14 * (1 - hoch), pup = mix(0.55, 0.85, hoch), blick = froh ? 0.1 : mix(0.05, -0.95, hoch);
  auge(c, L[0], L[1], L[2] * gross, 0.55, blick, 0, GUM, pup);
  if (froh) zwinker(c, ...R); else auge(c, R[0], R[1], R[2] * gross, mix(0.75, -0.55, hoch), blick, 0, GUM, pup);
  if (froh) mund(c, u => { u.moveTo(-46, -158); u.quadraticCurveTo(18, -138, 84, -162); u.quadraticCurveTo(82, -92, 22, -90); u.quadraticCurveTo(-36, -92, -46, -158); u.closePath(); }, 26, -92, 34);
  else mund(c, ell(22, -118, 19, 22), 22, -98, 14);
  if (froh) at(c, 100, -150, 0, back((t - GRINS) / 0.12), () => blase(c, 25, 0.95));   // ein Rest Kaugummi im Mundwinkel
  const kl = back((n - 0.06) / 0.1), lauf = 0.35 + 0.65 * smooth((n - 0.08) / 0.32), platt = puls(n, LANDET, LANDET + 0.02, 0.03);
  if (n > 0.06) at(c, 4, -286, 0, kl * (1 + 0.07 * platt), () => haube(c, 0, 0, 119, 62, [96, 34, 22, 66, 26, 38, 112].map(l => l * lauf)), kl * (1 - 0.3 * platt));
}
/** Kaugummiblase am Mund, darin der Ball */
function blaeht(c, s, t, w) {
  const r = blasenRadius(t), [x, y] = blasenMitte(r), rb = Math.min(44, r * 0.55);
  at(c, x, y, 0, 1, () => {
    blase(c, r, 0.74, () => drawBall(c, s.skin, Math.sin(w * 7) * 8, (r - rb) * 0.2 + Math.sin(w * 9) * 6, rb, w * 4));
  });
  shape(c, ell(BLASE.x + 3, y * 0.25 - 107, 10, 19), GUMD, INK, 5);
}
/** Weg des Balls von der geplatzten Blase auf den Kopf, k 0..1 */
const bogenweg = k => [mix(BLASE.mx, 6, k), mix(BLASE.y, -314, 1 - (1 - k) ** 2) - Math.sin(k * Math.PI) * 26];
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
  const k = teil(n, 0.03, LANDET), h = n - LANDET - 0.05, huepf = h > 0 && h < 0.18 ? Math.abs(Math.sin(h / 0.1 * Math.PI)) * (h < 0.1 ? 15 : 6) : 0, zug = smooth((t - ZUG) / 0.08) * 290;
  if (k > 0.05 && k < 1) wischspur(c, k);
  const [bx, by] = bogenweg(k), x = bx + dx + Math.sin(n * 16) * 4 * k * (1 - teil(t, WEG, GRIFF)), y = by - huepf + dy + zug;
  drawBall(c, s.skin, x, y, 34, -n * 5 * (1 - 0.6 * k));
  if (t > GRIFF) greifarm(c, x, y, eo((t - GRIFF) / 0.08), zug);
}
/** Der Knall: heller Stern hinter der gerissenen Blase, weg, sobald die Fetzen fliegen */
function knallstern(c, n) {
  const k = eo((n + 0.02) / 0.05), z = 1 - smooth((n - RISS) / 0.05); if (z <= 0) return;
  at(c, BLASE.mx, BLASE.y, 0, mix(0.7, 1, k) * z, () => {
    for (const [f, col] of [[1, GUMH], [0.8, "#fff"]]) {
      const r = rng(23); shape(c, u => { for (let i = 0; i < 26; i++) { const w = (i + r(-0.3, 0.3)) / 26 * TAU, g = (i % 2 ? r(150, 175) : r(225, 285)) * f; u.lineTo(Math.cos(w) * g, Math.sin(w) * g * 0.62); } u.closePath(); }, col, f === 1 ? GUMD : null, 9);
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
  const weg = 1 - smooth((s.t - 1.42) / 0.12), ring = eo(n / RISS) * 16; if (weg <= 0) return;
  FLUG.slice(0, a.calm ? 4 : a.hi ? FLUG.length : 6).forEach(([art, w, v], i) => {
    const spritz = art === 3, cw = Math.cos(w), sw = Math.sin(w), r = BLASE.r - 20 + ring, y0 = BLASE.y + sw * r, vy = sw * v * 0.6, boden = 6 + (i * 17) % 34;
    const T = (Math.sqrt(vy * vy + 2 * SCHWER * (boden - y0)) - vy) / SCHWER, z = clamp(n - RISS, 0, T), liegt = n - RISS - T, x = BLASE.mx + cw * (r + v * z);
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
  start(s, a) { s.X = frei(s, [235, 290, 345], 110); s.hand = [200, -250]; a.shake(16); },
  back(c, s, a) {
    const t = s.t, n = t - PLOPP, w = a.calm ? 0 : t, weg = smooth((t - WEG) / 0.1), duck = smooth((t - WEG) / 0.07), sinkt = smooth((t - SINKT) / 0.07);   // duckt sich, die Augen bleiben über den Spielern, dann verschwindet er vor dem Ball
    const auf = back((t - 0.06) / 0.26), kaut = puls(t, HAPS + 0.02, PUST - 0.04, 0.03), kau = kaut * Math.sin((t - HAPS) * 44), r = blasenRadius(t);
    const schreck = puls(t, PLOPP, PLOPP + 0.16, 0.06), stauch = puls(n, LANDET, LANDET + 0.02, 0.035) * 0.07, knall = smooth(n / 0.07), wippe = a.calm ? 0 : Math.sin(t * 20) * 0.02;
    einmal(s, "auf", 0.04, () => {
      staub(s, a, s.X, 230, 18);
      for (let i = 0; i < a.n(22); i++) a.P({ type: "rock", ...welt(s, s.X + rand(-240, 240), -4), vx: rand(-420, 420), vy: rand(-800, -300), life: rand(0.5, 0.9), size: rand(8, 15), col: i % 2 ? "#8a5a3c" : "#3fc763", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) });
    });
    einmal(s, "plopp", PLOPP, () => {
      a.shake(26);
      for (let i = 0; i < a.n(30); i++) { const w = rand(0, TAU), v = rand(200, 860); a.P({ type: "dot", ...welt(s, s.X + BLASE.mx + Math.cos(w) * 100, BLASE.y + Math.sin(w) * 100), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 160, g: 1100, life: rand(0.35, 0.65), size: rand(6, 17), col: i % 3 ? GUM : GUMH }); }
    });
    /** Wie weit ein Fangarm draußen ist, wenn er bei t0 hervorschießt */
    const raus = t0 => back((t - t0) / 0.2) * (1 - weg);
    feld(c, s, () => {
      c.translate(s.X, 0);
      const zu = 1 - smooth((t - 1.545) / 0.03), auf0 = eo(t / 0.12), seiten = auf0 * (1 - smooth((t - WEG - 0.06) / 0.1)), pustet = puls(t, PUST - 0.04, PLOPP, 0.06);
      loch(c, -206, 40, seiten, false); loch(c, 214, 40, seiten, false); loch(c, 0, 132, auf0 * zu, false);
      ausBoden(c, () => {
        const links = raus(0), wurf = raus(0.02);
        // Fangarme an den Seiten, jeder aus seinem eigenen Loch
        if (links > 0.05) arm(c, -206, 24, { w: 56, l: 270 * links, rot: -0.12, bieg: -0.3, roll: mix(4.6, 1.8, schreck), wip: 0.16, ph: w * 13 });
        if (n > 0) knallstern(c, n);
        if (wurf > 0.05) wurfarm(c, s, t, w, wurf);
        // Zwei Fangarme wachsen seitlich aus dem Körper, zwei kommen vor ihm aus dem Loch
        const rest = raus(0.07), b = kau * 0.1, locker = 1 - schreck * 0.6;
        const paar = (x, y, l, rot, bieg, roll, ph) => { if (rest > 0.05) for (const f of [-1, 1]) arm(c, f * x, y, { w: 52, l: l * rest, rot: f * (rot + b), bieg: f * bieg, roll: -f * roll * locker, wip: 0.16, ph: w * 12 + ph + f }); };
        paar(52, -62, 235 - pustet * 40, 1.62 + pustet * 0.4, 0.3 + pustet * 0.3, mix(4.4, 1.6, pustet), 0);
        // Kopf
        c.save(); c.translate(-10 * duck, (1 - auf) * 360 + duck * 88 + sinkt * 290);
        const q = kau * 0.03 + puls(t, HAPS, PLOPP, 0.05) * 0.055 + knall * 0.115 - puls(t, PLOPP, PLOPP + 0.03, 0.04) * 0.05 + puls(t, HAPS, HAPS + 0.01, 0.04) * 0.08 + stauch;
        c.scale(1 + q * 0.6, 1 - q); c.rotate(wippe + knall * -0.03);
        if (sinkt < 0.3) zipfel(c, s, w); kopf(c, s.col); gesicht(c, s, kau, kaut, r);
        c.restore();
        if (t > PUST && n < 0) blaeht(c, s, t, w);
        paar(44, 26, 150, 0.95, 0.5, 3.8, 2);
      });
      if (n > 0) fetzenFlug(c, s, a, a.calm ? 9 : n);
      ausBoden(c, () => ballFlug(c, s, t, n, -10 * duck, duck * 88 + stauch * 300));
      loch(c, -206, 40, seiten, true); loch(c, 214, 40, seiten, true); loch(c, 0, 132, auf0 * zu, true);
    });
  },
  ton({ osc, noise }) {
    // Rasen bricht auf, Fangarme schnalzen hervor
    noise(0.35, 0.34, "lowpass", 280, 1, 0.02, 110); for (let k = 0; k < 3; k++) osc("sine", 180 + k * 70, 420 + k * 90, 0.07, 0.12, 0.04 + k * 0.05);
    // Wurf, Haps, zweimal schmatzen
    osc("triangle", 300, 700, 0.12, 0.08, WURF); osc("sine", 420, 130, 0.12, 0.26, HAPS); for (let k = 0; k < 2; k++) { noise(0.06, 0.24, "bandpass", 800 - k * 150, 4, HAPS + 0.05 + k * 0.07, 380); osc("sine", 190, 120, 0.05, 0.12, HAPS + 0.05 + k * 0.07); }
    // drei Atemstöße, jeder höher, dann quietscht die Blase
    for (let k = 0; k < 3; k++) { osc("triangle", 180 + k * 120, 330 + k * 170, 0.09, 0.14, PUST + k * 0.097); noise(0.08, 0.07, "highpass", 2400, 1, PUST + k * 0.097); }
    osc("sine", 1250, 1700, 0.13, 0.05, 0.84); osc("sine", 1290, 1780, 0.13, 0.04, 0.84);
    // PLOPP, Klatscher auf dem Gegner, Ball hüpft auf dem Kopf
    osc("sine", 1300, 90, 0.12, 0.45, PLOPP); noise(0.1, 0.42, "bandpass", 1500, 1, PLOPP, 400); noise(0.09, 0.2, "lowpass", 900, 2, PLOPP + 0.09, 250);
    osc("triangle", 420, 980, 0.13, 0.07, PLOPP + 0.03); osc("sine", 300, 150, 0.1, 0.18, PLOPP + LANDET); osc("sine", 340, 180, 0.08, 0.12, PLOPP + LANDET + 0.15);
    // Zwinkern, die Restblase des Gegners platzt, der Krake taucht ab
    osc("triangle", 880, 1320, 0.09, 0.1, GRINS); osc("sine", 1500, 500, 0.05, 0.16, REST); noise(0.12, 0.16, "lowpass", 500, 1, WEG, 160);
    // letzter Fangarm schnappt den Ball: schnalzen, dann gluckst das Loch zu
    osc("sine", 260, 620, 0.07, 0.13, GRIFF + 0.03); osc("sine", 460, 90, 0.11, 0.24, ZUG); noise(0.07, 0.16, "bandpass", 600, 3, ZUG + 0.06, 220);
  },
};
