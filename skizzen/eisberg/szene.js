// Eisberg: Im Eis steckt ein dunkler Schatten, zwei Augen gehen auf. Ein Mammut bricht heraus, der Torschütze reitet
// darauf. Es pustet den Gegner mit einer Schneewolke zum Eiswürfel ein und lässt den Ball auf der Rüsselfontäne tanzen.
// Zum Abschied wirft es den Ball auf den Würfel: Der zerspringt, der Gegner schüttelt sich den Schnee ab.
import { COL, ENDE, INK, L, TAU, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, strich, welt } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

const AUGEN = 0.22, RISSE = [0.38, 0.46], KNALL = 0.54, PUSTEN = 0.58, FROST = 0.75, ABRISS = 0.8, STAMPF = 0.92, AB = 1.26, WURF = 1.29, TREFFER = 1.42, TAKT = 0.18;
const FELL = "#a8592f", DUNKEL = "#6b331e", MITTE = "#86432a", HELL = "#d58a4c", ZAHN = "#fff4d8";
const EIS = ["#f4fdff", "#c3eefb", "#86d3f2", "#4aa6dd", "#2877bd"];
const SOCKEL = 26;   // Höhe der Scholle, auf der das Mammut steht
const IM_EIS = { x: -34, gr: 0.8 };   // Lage des Mammuts, solange es im Berg steckt

// ---------- Eisberg: Punkte, Flächen [Ton, Punkte…], Schneekappen ----------
const P = [[-262, 30], [-284, -62], [-232, -128], [-208, -214], [-150, -304], [-100, -246], [-14, -396], [48, -290], [108, -330], [158, -236], [212, -206], [238, -128], [288, -70], [264, 30],
  [-166, -120], [-60, -210], [40, -196], [130, -150], [-20, -80], [80, 30], [-90, 30], [196, -60]];
const FLAECHEN = [[1, 0, 1, 2, 14], [0, 2, 3, 14], [0, 3, 4, 5], [1, 3, 5, 15, 14], [0, 5, 6, 15], [2, 6, 16, 15], [3, 6, 7, 16], [1, 7, 8, 16], [3, 8, 9, 17, 16], [2, 9, 10, 17], [3, 10, 11, 17], [2, 11, 12, 21, 17], [4, 12, 13, 21],
  [3, 21, 13, 19], [4, 17, 21, 19], [3, 17, 19, 18], [2, 16, 17, 18], [1, 15, 16, 18], [2, 14, 15, 18], [3, 14, 18, 20], [2, 0, 14, 20], [4, 18, 19, 20]].map(([ton, ...n]) => {
  const q = n.map(i => P[i]), x = q.reduce((m, v) => m + v[0], 0) / q.length, y = q.reduce((m, v) => m + v[1], 0) / q.length;
  return { ton, n, q, x, y, r: Math.max(...q.map(v => Math.hypot(v[0] - x, v[1] - y))) };
});
const UMRISS = poly(P.slice(0, 14));
const KAPPEN = [[[-90, -410], [70, -410], [44, -272], [26, -304], [6, -262], [-14, -300], [-36, -258], [-56, -292], [-86, -256]], [[-230, -320], [-104, -320], [-104, -232], [-124, -254], [-146, -216], [-168, -246], [-190, -204], [-220, -200]], [[74, -340], [150, -340], [170, -214], [148, -240], [126, -212], [108, -250], [88, -232], [62, -270]]];
/** Kanten im Berg, je einmal */
const KANTEN = [...new Set(FLAECHEN.flatMap(({ n }) => n.map((a, i) => [a, n[(i + 1) % n.length]].sort((u, v) => u - v).join())))].map(k => k.split(",").map(Number)).filter(([a, b]) => b > 13 || b - a > 1 && b - a < 13).map(k => k.map(i => P[i]));

const eisflaeche = (q, f) => {
  q.fillStyle = EIS[f.ton]; q.beginPath(); poly(f.q)(q); q.fill();
  inside(q, poly(f.q), () => { for (const [dy, col] of [[13, "#9bdcf5"], [0, "#fff"]]) { q.fillStyle = col; for (const k of KAPPEN) { q.beginPath(); poly(k.map(([x, y]) => [x + dy * 0.4, y + dy]))(q); q.fill(); } } });
};
const berg = c => blit(c, layer("eisberg-berg", -296, -408, 300, 36, q => {
  for (const f of FLAECHEN) eisflaeche(q, f);
  // Schatten des Mammuts, wie es gleich herauskommt
  inside(q, UMRISS, () => at(q, IM_EIS.x, 0, 0, IM_EIS.gr, () => { q.globalAlpha = 0.8; blit(q, layer("eisberg-schatten", -250, -330, 340, 8, u => { mammut(u, RUHE); u.globalCompositeOperation = "source-atop"; u.fillStyle = "rgba(20,66,138,.8)"; u.fillRect(-260, -340, 610, 360); })); }));
  q.beginPath(); for (const [a, b] of KANTEN) { q.moveTo(...a); q.lineTo(...b); } strich(q, 3, "rgba(255,255,255,.38)");
  q.beginPath(); q.moveTo(-196, -226); q.lineTo(-160, -276); q.moveTo(-250, -70); q.lineTo(-222, -104); q.moveTo(-60, -304); q.lineTo(-28, -352); strich(q, 8, "#fff");
  shape(q, UMRISS, null, INK, L + 3);
}));
/** Risse laufen vom Fuß des Berges an den Kanten entlang, k 0..1 */
function risse(c, k) {
  if (k <= 0) return;
  c.beginPath();
  for (const kante of KANTEN) {
    const [[a, da], [b]] = kante.map(p => [p, Math.hypot(p[0] + 20, p[1] + 80)]).sort((u, v) => u[1] - v[1]), u = Math.min(1, (k * 420 - da) / 90); if (u <= 0) continue;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); c.moveTo(...a);
    if (u > 0.4) c.lineTo(a[0] + dx * 0.4 - dy / l * 8, a[1] + dy * 0.4 + dx / l * 8);
    c.lineTo(a[0] + dx * u, a[1] + dy * u);
  }
  strich(c, 12, "#fff"); strich(c, 6, "#0d2f66");
}
/** Scherben fliegen vom Mammut weg nach außen und schmelzen in der Luft */
function scherben(c, k) {
  const r = rng(11);
  for (const [i, f] of FLAECHEN.entries()) {
    const vx = f.x * 4.6 + r(-60, 60), vy = (f.y + 90) * 3.2 - r(120, 260), g = 1 - smooth((k - 0.08) / 0.3), w = r(-5, 5) * k; if (g < 0.04) continue;
    at(c, f.x + vx * k, f.y + vy * k + 1100 * k * k, w, g, () => blit(c, layer("eisberg-scherbe" + i, -f.r - 8, -f.r - 8, f.r + 8, f.r + 8, q => { q.translate(-f.x, -f.y); eisflaeche(q, f); shape(q, poly(f.q), null, INK, L + 2); }, 0.7)));
  }
}
/** Stehen gebliebene Zacken des Berges hinter dem Mammut [links, rechts, Spitze x, y] */
const RESTE = [[-150, -50, -96, -150], [-40, 70, 8, -128], [60, 160, 104, -140], [-318, -226, -290, -128], [-262, -140, -216, -262], [130, 226, 196, -176], [196, 292, 252, -92]];
const reste = c => blit(c, layer("eisberg-reste", -330, -274, 304, 20, q => {
  for (const [x0, x1, x, y] of RESTE) {
    const m = mix(x0, x1, 0.56), form = poly([[x0, 10], [mix(x0, x, 0.45), y * 0.62], [x, y], [mix(x1, x, 0.5), y * 0.5], [x1, 10]]);
    shape(q, form, EIS[2], null);
    inside(q, form, () => { shape(q, poly([[x, y], [x1 + 20, y], [x1 + 20, 10], [m, 10], [m - 6, y * 0.42]]), EIS[4], null); shape(q, poly([[x, y], [m - 6, y * 0.42], [x0, 10], [x0 - 20, y]]), EIS[1], null); shape(q, poly([[x - 60, y - 9], [x + 60, y - 9], [x + 30, y * 0.72], [x + 6, y * 0.82], [x - 12, y * 0.68], [x - 40, y * 0.8]]), "#fff", null); });
    shape(q, form, null, INK, L + 1);
  }
}));
/** Große Brocken, die nach vorn und zur Seite aus dem Bild fliegen [Start x, vx, vy, Größe, Drehung] */
const BROCKEN = [[-190, -720, -760, 1.25, -5], [-120, -380, -980, 0.8, 4], [90, 260, -1000, 0.8, -4], [190, 1000, -800, 1.3, 5], [230, 1500, -620, 0.75, 7], [-230, -1200, -560, 0.7, -8]];
function brocken(c, k) {
  if (k < 0 || k > 0.4) return;
  for (const [x, vx, vy, gr, w] of BROCKEN) at(c, x + vx * k, -110 + vy * k + 4200 * k * k, w * k, gr * (0.6 + 1.8 * k), () => blit(c, layer("eisberg-brocken", -64, -58, 64, 58, q => {
    const form = [[-56, 6], [-34, -42], [14, -50], [54, -20], [44, 32], [-10, 48]], M = [2, -8];
    form.forEach((p, i) => { const n = form[(i + 1) % 6]; shape(q, poly([p, n, M]), EIS[[1, 0, 1, 3, 4, 3][i]], EIS[[1, 0, 1, 3, 4, 3][i]], 1); });
    q.beginPath(); q.moveTo(-34, -16); q.lineTo(-22, -32); q.lineTo(4, -38); strich(q, 7, "#fff"); shape(q, poly(form), null, INK, L + 1);
  })));
}
const splitter = (s, a, x, y, n, kraft) => { for (let i = 0; i < a.n(n); i++) { const w = rand(-Math.PI, 0), v = rand(260, 900) * kraft; a.P({ type: "shard", ...welt(s, x + rand(-60, 60), y + rand(-60, 60)), vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 1300, life: rand(0.35, 0.6), size: rand(5, 13), col: ["#fff", "#c3eefb", "#5fc0ee"][i % 3], rot: rand(0, TAU), vr: rand(-12, 12) }); } };
const scholle = c => blit(c, layer("eisberg-scholle", -270, -50, 280, 40, q => {
  const form = poly([[-268, 5], [-250, -10], [-214, -30], [-120, -24], [-40, -34], [70, -26], [160, -36], [232, -22], [272, 5]]);
  shape(q, form, "#fff", null);
  inside(q, form, () => { [[[-262, 2], [-190, -8], [-130, 0], [-60, -10], [20, 0], [110, -8], [180, 0], [270, -10], [270, 40], [-262, 40]], [[-130, 0], [-60, -10], [-40, 40], [-150, 40]], [[20, 0], [110, -8], [130, 40], [30, 40]], [[180, 0], [270, -10], [270, 40], [200, 40]]].forEach((v, i) => shape(q, poly(v), EIS[i ? 3 : 2], null)); });
  shape(q, form, null, INK, L + 1);
}));

// ---------- Mammut: 0,0 = Boden zwischen den Füßen, schaut nach +x ----------
const HUEFTE = [-150, 0], KOPF = [120, -192];
/** Fellzotteln von x0 nach x1 an der Kante y */
const zotteln = (q, x0, x1, y, h, n) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + i * w, l = h * [1, 0.7, 0.9][i % 3]; q.quadraticCurveTo(x + w * 0.05, y + l * 0.7, x + w * 0.62, y + l); q.quadraticCurveTo(x + w * 0.7, y + l * 0.4, x + w, y); } };
const straehnen = (q, l, col, w = 6) => { q.beginPath(); for (const [x, y, h] of l) { q.moveTo(x, y); q.quadraticCurveTo(x - 2, y + h * 0.6, x + h * 0.4, y + h); } strich(q, w, col); };
// Rüssel: Stützpunkte ab dem Gesicht für hängend, pustend, hochgereckt
const RUESSEL = [[[58, 0], [112, 40], [84, 110], [146, 128]], [[58, 0], [100, 62], [146, 34], [212, 14]], [[56, -6], [120, 62], [196, 40], [160, -36]]];
const ruessel = (pust, hoch) => RUESSEL[0].map((p, i) => p.map((v, j) => mix(mix(v, RUESSEL[1][i][j], pust), RUESSEL[2][i][j], hoch)));
/** Haltung des Mammuts im Eis */
const RUHE = { pust: 0, hoch: 0, wulst: -1, kopf: 0, ohr: 0, fell: 0, schweif: 0, bein: [0, 0, 0, 0], tritt: 0, hebe: 0, hals: KOPF, blick: [0, 0], lid: 0, mund: 0 };

const bein = (c, x, y, rot, dunkel) => at(c, x, -108 - y, rot, 1, () => blit(c, layer("eisberg-bein" + dunkel, -48, -10, 52, 114, q => {
  shape(q, u => { u.moveTo(-34, 0); u.lineTo(-31, 92); u.quadraticCurveTo(-34, 108, -18, 108); u.lineTo(26, 108); u.quadraticCurveTo(42, 108, 38, 92); u.lineTo(34, 0); }, dunkel ? DUNKEL : FELL, INK, L + 1);
  if (!dunkel) { q.fillStyle = MITTE; q.beginPath(); q.moveTo(-28, 0); q.lineTo(-26, 92); q.lineTo(-8, 104); q.lineTo(-12, 0); q.fill(); }
  for (const o of [-14, 8, 28]) shape(q, u => { u.arc(o, 106, 10, Math.PI, TAU); u.closePath(); }, dunkel ? "#d9b98f" : "#ffe9c9", INK, 3.5);
})));
const LEIB = q => { q.moveTo(-196, -104); q.bezierCurveTo(-226, -160, -206, -212, -148, -220); q.bezierCurveTo(-90, -226, -60, -262, 22, -260); q.bezierCurveTo(100, -254, 130, -210, 128, -104); };
function rumpf(c, p) {
  // Schwanz mit Quaste, hinten die dunklen Beine, darüber das lange Bauchfell
  at(c, -198, -178, p.schweif, 1, () => { rohr(c, q => { q.moveTo(6, 0); q.quadraticCurveTo(-30, 6, -32, 50); }, 13, MITTE); shape(c, q => { q.moveTo(-42, 44); q.lineTo(-22, 44); q.quadraticCurveTo(-14, 74, -26, 98); q.quadraticCurveTo(-34, 86, -42, 94); q.quadraticCurveTo(-54, 70, -42, 44); }, DUNKEL, INK, L); });
  bein(c, -88, p.bein[2], 0, 1); bein(c, 112, p.bein[3], -p.tritt * 0.8, 1); bein(c, -146, p.bein[0], 0, 0); bein(c, 54, p.bein[1], -p.tritt, 0);
  c.save(); c.transform(1, 0, p.fell, 1, p.fell * 120, 0);
  blit(c, layer("eisberg-bauchfell", -216, -130, 146, -20, q => { shape(q, u => { u.moveTo(-200, -124); u.lineTo(-200, -92); zotteln(u, -200, 128, -84, 48, 9); u.lineTo(128, -124); u.closePath(); }, MITTE, INK, L + 1); straehnen(q, [[-176, -92, 26], [-104, -96, 30], [-30, -94, 28], [42, -96, 28], [98, -92, 26]], DUNKEL); }));
  c.restore();
  blit(c, layer("eisberg-leib", -226, -274, 146, -60, q => {
    shape(q, u => { LEIB(u); zotteln(u, 128, -196, -108, 34, 8); u.closePath(); }, FELL, INK, L + 1);
    inside(q, u => { LEIB(u); u.closePath(); }, () => { q.beginPath(); q.moveTo(-196, -176); q.bezierCurveTo(-180, -214, -100, -206, -60, -232); q.bezierCurveTo(-20, -248, 40, -246, 80, -232); strich(q, 20, HELL); });
    straehnen(q, [[-182, -160, 30], [-158, -136, 26], [-134, -166, 22], [36, -150, 30], [-196 + 26, -190, 18]], MITTE, 7);
  }));
}
const auge = (c, x, y, r, p) => {
  if (p.lid < 0.15) { c.beginPath(); c.moveTo(x - r * 0.9, y); c.quadraticCurveTo(x, y + r * 0.7, x + r * 0.9, y); strich(c, 6, INK); return; }
  const weiss = ell(x, y, r, r * 1.15 * p.lid); shape(c, weiss, "#fff", null);
  inside(c, weiss, () => { shape(c, ell(x + p.blick[0] * r * 0.4, y + p.blick[1] * r * 0.4, r * 0.56, r * 0.64), INK, null); shape(c, ell(x + p.blick[0] * r * 0.4 + r * 0.2, y + p.blick[1] * r * 0.4 - r * 0.26, r * 0.2), "#fff", null); });
  shape(c, weiss, null, INK, 5);
};
const AUGE = [[4, -26, 19], [54, -28, 19]];
function kopf(c, p) {
  // hinterer Stoßzahn, Schädel, Gesicht
  shape(c, q => { q.moveTo(64, 28); q.bezierCurveTo(92, 104, 172, 104, 196, 44); q.bezierCurveTo(160, 72, 120, 60, 98, 14); q.closePath(); }, "#c4a676", INK, L);
  blit(c, layer("eisberg-kopf", -106, -152, 104, 110, q => {
    const form = u => { u.moveTo(-72, 40); u.bezierCurveTo(-98, -34, -72, -114, 2, -118); u.bezierCurveTo(66, -118, 98, -62, 90, -10); u.bezierCurveTo(88, 26, 70, 48, 44, 52); zotteln(u, 44, -72, 48, 40, 4); u.closePath(); };
    shape(q, form, FELL, INK, L + 1);
    inside(q, form, () => { q.beginPath(); q.moveTo(-80, 10); q.quadraticCurveTo(-60, 44, 6, 58); strich(q, 26, MITTE); shape(q, ell(26, 2, 58, 44), "#c0703d", null); });
    shape(q, form, null, INK, L + 1);
    shape(q, ell(-22, 14, 15, 9), "rgba(255,150,120,.75)", null);
    straehnen(q, [[-54, 36, 24], [-26, 42, 24]], DUNKEL, 5);
  }));
  if (p.mund > 0.05) at(c, 26, 34, 0.25, 1, () => { const q = ell(0, 0, 24, 21 * p.mund); shape(c, q, "#5a1420", null); inside(c, q, () => shape(c, ell(4, 16 * p.mund, 18, 11), "#ff7f8f", null)); shape(c, q, null, INK, L); });
  for (const [x, y, r] of AUGE) auge(c, x, y, r, p);
  c.beginPath(); for (const [x] of AUGE) { const h = -56 - 5 * p.mund; c.moveTo(x - 15, h + 3); c.quadraticCurveTo(x, h - 7, x + 15, h + 2); } strich(c, 9, DUNKEL);
  // Haarschopf mit Schneekrümeln, schwingt mit
  at(c, 0, -96, p.fell * 0.7, 1, () => blit(c, layer("eisberg-schopf", -70, -60, 90, 60, q => {
    shape(q, u => { u.moveTo(-56, 8); u.quadraticCurveTo(-60, -34, -18, -34); u.quadraticCurveTo(-10, -58, 22, -46); u.quadraticCurveTo(52, -48, 54, -20); u.quadraticCurveTo(82, -8, 74, 28); u.quadraticCurveTo(66, 10, 50, 10); u.quadraticCurveTo(50, 28, 34, 34); u.quadraticCurveTo(34, 12, 18, 10); u.quadraticCurveTo(14, 30, -4, 34); u.quadraticCurveTo(0, 12, -14, 10); u.quadraticCurveTo(-24, 30, -48, 30); u.quadraticCurveTo(-38, 18, -56, 8); }, HELL, INK, L);
    q.beginPath(); q.moveTo(-34, -8); q.quadraticCurveTo(-24, -20, -8, -18); q.moveTo(14, -30); q.quadraticCurveTo(28, -32, 36, -18); strich(q, 7, "#f2b577");
  })));
  // Ohr
  at(c, -44, -44, p.ohr, 1, () => blit(c, layer("eisberg-ohr", -62, -20, 24, 84, q => { shape(q, u => { u.moveTo(10, -10); u.quadraticCurveTo(-46, -18, -54, 26); u.quadraticCurveTo(-56, 52, -34, 72); u.quadraticCurveTo(-28, 58, -16, 60); u.quadraticCurveTo(12, 44, 14, 6); u.closePath(); }, MITTE, INK, L); shape(q, u => { u.moveTo(-2, 4); u.quadraticCurveTo(-36, 2, -38, 30); u.quadraticCurveTo(-34, 48, -24, 48); u.quadraticCurveTo(-2, 36, -2, 4); }, "#d98a6a", null); })));
  ruesselMalen(c, p);
  shape(c, q => { q.moveTo(-4, 44); q.bezierCurveTo(12, 146, 168, 158, 212, 42); q.bezierCurveTo(166, 104, 84, 106, 44, 50); q.quadraticCurveTo(18, 34, -4, 44); q.closePath(); }, ZAHN, INK, L + 1);
  c.beginPath(); c.moveTo(22, 78); c.bezierCurveTo(54, 136, 134, 132, 176, 92); strich(c, 7, "#e6cf9f");
}
/** Schlauch entlang der Kurve, vorn dünner; wulst: Ort der Luftblase, die durch den Rüssel läuft */
function ruesselMalen(c, p) {
  const q = ruessel(p.pust, p.hoch), N = 14, li = [], re = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, m = 1 - u, b = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u], d = [-m * m, m * m - 2 * m * u, 2 * m * u - u * u, u * u], w = mix(37, 17, Math.sqrt(u)) + 12 * Math.exp(-(((u - p.wulst) / 0.13) ** 2)) + (k === N ? 5 : 0);
    const [x, y] = [0, 1].map(i => q.reduce((n, v, j) => n + v[i] * b[j], 0)), [dx, dy] = [0, 1].map(i => q.reduce((n, v, j) => n + v[i] * d[j], 0)), l = Math.hypot(dx, dy) || 1;
    li.push([x + dy / l * w, y - dx / l * w]); re.push([x - dy / l * w, y + dx / l * w]);
  }
  const zug = l => l.forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v))), quer = (a, b, von, bis) => { c.moveTo(mix(a[0], b[0], von), mix(a[1], b[1], von)); c.lineTo(mix(a[0], b[0], bis), mix(a[1], b[1], bis)); };
  c.fillStyle = FELL; c.beginPath(); zug([...li, ...[...re].reverse()]); c.fill();
  c.beginPath(); zug(li.map((v, i) => [mix(v[0], re[i][0], 0.24), mix(v[1], re[i][1], 0.24)]).slice(1)); strich(c, 9, HELL);
  c.beginPath(); for (let k = 3; k < N; k += 2) quer(li[k], re[k], 0.45, 1); strich(c, 5, DUNKEL);
  c.beginPath(); zug(li); strich(c, L + 1, INK); c.beginPath(); zug(re); strich(c, L + 1, INK);
  const [a, b] = [li[N], re[N]]; at(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), 1, () => { shape(c, ell(0, 0, 24, 10), "#e79a7a", INK, L); shape(c, ell(-8, 0, 5, 3.5), INK, null); shape(c, ell(8, 0, 5, 3.5), INK, null); });
}
function mammut(c, p) { rumpf(c, p); at(c, ...p.hals, p.kopf, 1, () => kopf(c, p)); }

/** Satteldecke und jubelnder Torschütze */
function reiter(c, s, p) {
  blit(c, layer("eisberg-decke" + s.col, -130, -266, 40, -108, q => {
    const decke = u => { u.moveTo(-112, -224); u.quadraticCurveTo(-60, -250, 12, -260); u.lineTo(20, -146); u.lineTo(-120, -138); u.closePath(); };
    q.beginPath(); for (let x = -112; x < 20; x += 15) { q.moveTo(x, -140); q.lineTo(x, -122); } strich(q, 13, INK); strich(q, 6, COL.gold);
    shape(q, decke, s.col, INK, L + 1); q.beginPath(); q.moveTo(-108, -154); q.lineTo(10, -161); strich(q, 9, "#fff"); shape(q, star(-76, -188, 11, 25), "#fff", INK, 4);
  }));
  at(c, -46, -244 - p.hopp, p.wipp, 1, () => {
    for (const d of [-1, 1]) at(c, d * 22, -28, d * (0.08 + p.wink), 1, () => { rohr(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(d * 42, 0, d * 40, -62); }, 17, s.col); shape(c, ell(d * 40, -70, 13), "#fff", INK, 4); });
    const trikot = q => { q.moveTo(-26, -44); q.lineTo(26, -44); q.quadraticCurveTo(36, -20, 30, 16); q.lineTo(-30, 16); q.quadraticCurveTo(-36, -20, -26, -44); q.closePath(); };
    shape(c, trikot, s.col, null); inside(c, trikot, () => { c.fillStyle = "#fff"; c.fillRect(-40, -16, 80, 11); c.fillStyle = "rgba(10,18,50,.22)"; c.fillRect(-40, -50, 22, 70); }); shape(c, trikot, null, INK, L);
    drawHead(c, s.ch, 0, -76, 45, { dir: 1, mood: "happy", look: 0, t: s.t });
    // Bein liegt vorn über der Decke: Hose, Stutzen, Schuh; federt beim Hüpfen nach
    const tief = 58 + p.hopp * 0.5;
    rohr(c, q => { q.moveTo(26, 34); q.lineTo(26, tief); }, 18, "#fff"); rohr(c, q => { q.moveTo(-4, 14); q.quadraticCurveTo(28, 10, 27, 34); }, 27, "#33457c");
    at(c, 26, tief + 10, 0, 1, () => { shape(c, q => { q.moveTo(-15, -14); q.lineTo(10, -14); q.quadraticCurveTo(16, -2, 36, 1); q.quadraticCurveTo(41, 14, 30, 15); q.lineTo(-15, 15); q.closePath(); }, s.col, INK, L); c.beginPath(); c.moveTo(-13, 11); c.lineTo(32, 11); strich(c, 5, "#fff"); });
  });
}
/** Schneeballen [x, y, r] mit gemeinsamer Kontur, unten bläulich */
const ballen = (c, alle) => { const l = alle.filter(b => b[2] > 2); for (const [col, dick, hoch] of [[INK, L, 0], ["#b5e4f8", 0, 0], ["#fff", -2, 0.24]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y - r * hoch, r + dick, 0, TAU); } c.fill(); } };
/** Schneefontäne aus dem Rüssel, h Höhe 0..1; 0,0 = Rüsselspitze */
const fontHoehe = (h, t) => -32 * h - 6 * Math.sin(t * 16);
function fontaene(c, h, t) {
  if (h < 0.05) return; const y = fontHoehe(h, t), puls = i => 1 + 0.12 * Math.sin(t * 16 + i * 2);
  for (let i = 0; i < 8; i++) { const u = (t * 2.2 + i * 0.37) % 1; shape(c, ell((i % 2 ? 40 + 70 * u + i * 3 : -40 - 22 * u), y - 46 * u + 150 * u * u, 10 * (1 - u * 0.5)), "#fff", INK, 4); }
  shape(c, q => { q.moveTo(-17, 4); q.quadraticCurveTo(-12, y * 0.5, -32, y); q.lineTo(32, y); q.quadraticCurveTo(12, y * 0.5, 17, 4); q.closePath(); }, "#fff", INK, L);
  c.beginPath(); c.moveTo(7, -4); c.quadraticCurveTo(6, y * 0.6, 18, y * 0.8); strich(c, 7, "#a9def5");
  ballen(c, [[-70, 46, 8], [84, 48, 8], [-63, 28, 11], [76, 27, 12], [-52, 12, 14], [60, 9, 15], [-36, 1, 17], [40, -1, 17], [-14, -2, 18], [16, -3, 18]].map(([x, dy, r], i) => [x, y + dy, r * puls(i) * Math.min(1, h)]));
}
const flocke = (c, x, y, r, w) => at(c, x, y, w, r / 20, () => blit(c, layer("eisberg-flocke", -30, -30, 30, 30, q => {
  q.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6, p = (l, d = 0) => [Math.cos(a + d) * l, Math.sin(a + d) * l]; q.moveTo(0, 0); q.lineTo(...p(22)); q.moveTo(...p(21, 0.42)); q.lineTo(...p(13)); q.lineTo(...p(21, -0.42)); }
  strich(q, 8, EIS[4]); strich(q, 3.6, "#fff");
})));
/** Schneebälle, die vom Boden hochspritzen: k Sekunden seit dem Aufschlag, w halbe Breite, v Wucht */
function spritzer(c, k, w, v, samen) {
  if (k < 0 || k > 0.2) return; const r = rng(samen);
  ballen(c, Array.from({ length: 16 }, (_, i) => { const u = r(-1, 1), gross = i % 4 ? 0.55 : 1, h = v * r(0.3, 1) * (1.1 - 0.5 * u * u); return [u * w + u * 700 * k, 8 - h * k + 4200 * k * k, 30 * gross * (1 - smooth((k - 0.06) / 0.14))]; }).filter(([, y, q]) => y < 14 && q > 3));
}
/** Schneestoß: Ballen quellen aus der Rüsselspitze (x0, y0) und werden bis zum Ziel (x1, y1) immer dicker; am Ende läuft der Strahl aus */
function schneestoss(c, t, x0, y0, x1, y1) {
  const vorn = eo((t - PUSTEN) / 0.13), hinten = smooth((t - ABRISS) / 0.1); if (vorn < 0.04 || hinten > 0.96) return;
  const d = Math.sign(x1 - x0) || 1, xm = mix(x0, x1, 0.55) + 40 * d, ym = y0 - 6, dick = u => mix(13, 62, u ** 0.85);
  // Ort auf der Bahn, q quer dazu in Strahlbreiten
  const ort = (u, q) => { const m = 1 - u, dx = m * (xm - x0) + u * (x1 - xm), dy = m * (ym - y0) + u * (y1 - ym), l = Math.hypot(dx, dy) || 1, b = q * dick(u); return [m * m * x0 + 2 * m * u * xm + u * u * x1 - dy / l * b, m * m * y0 + 2 * m * u * ym + u * u * y1 + dx / l * b]; };
  const N = 30, l = [];
  for (let i = 0; i < N; i++) { const u = ((i / N + t * 1.7) % 1) ** 1.35; if (u <= vorn && u >= hinten) l.push([...ort(u, [0, 0.62, -0.5, 0.1, -0.72][i % 5]), dick(u) * [0.95, 0.62, 0.74, 0.9, 0.5][i % 5]]); }
  if (hinten < 0.03) l.push([x0, y0, 15]);
  ballen(c, l);
  // Tempolinien folgen der Bahn, Flocken und Bälle fliegen am Rand mit
  c.beginPath(); for (const [q, o] of [[-0.45, 0.1], [0.02, 0.5], [0.42, 0.8]]) { const a = Math.max(hinten, (t * 3.2 + o) % 1 * 0.7 + 0.08), b = Math.min(vorn, a + 0.24); if (b - a < 0.08) continue; c.moveTo(...ort(a, q)); for (let k = 1; k <= 4; k++) c.lineTo(...ort(mix(a, b, k / 4), q)); } strich(c, 7, "#8fd3f3");
  [[0.3, -2.2], [0.62, 1.75], [0.86, -1.6], [0.48, 1.9], [0.75, -1.9]].forEach(([o, q], i) => { const u = (o + t * 1.3) % 1; if (u > vorn || u < hinten + 0.1) return; const [x, y] = ort(u, q); if (i % 2) ballen(c, [[x, y, 11]]); else flocke(c, x, y, 26, t * 6 + i); });
}
/** Schneewolke um den Gegner: bauscht sich auf, hüllt ihn ein und zerstiebt zu den Seiten. 0,0 = Boden, in Welteinheiten */
const WOLKE = [[0, -150, 44], [-52, -128, 42], [52, -132, 43], [-84, -82, 40], [84, -86, 41], [0, -96, 56], [-42, -66, 50], [44, -64, 50], [-98, -30, 36], [98, -32, 37], [-58, -16, 38], [58, -16, 38], [0, -20, 46]];
function schneewolke(c, t) {
  const g = back((t - PUSTEN - 0.08) / 0.13), k = clamp((t - ABRISS - 0.05) / 0.17, 0, 1); if (g < 0.05 || t < PUSTEN + 0.08 || k >= 1) return;
  const weg = eo(k), l = WOLKE.map(([x, y, r], i) => [x * g * (1 + 1.1 * weg) + 26 * weg * Math.sign(x), -8 + (y + 8) * g * (1 - 0.35 * weg) + 70 * k * k, r * g * (1 + 0.06 * Math.sin(t * 30 + i * 2)) * (1 - (x ? k ** 1.5 : Math.min(1, 7 * k)))]);
  ballen(c, l);
  c.beginPath(); for (const [x, y, r] of l) if (r > 24) { c.moveTo(x + r * 0.62, y + r * 0.1); c.arc(x, y - r * 0.1, r * 0.64, 0.3, 1.5); } strich(c, 6, "#b5e4f8");
  [[-1, -170], [1, -176], [-1.5, -96], [1.5, -110]].forEach(([x, y], i) => flocke(c, x * (80 + 60 * weg) * g, y * g + 40 * k, 24 * (1 - k), t * 5 + i));
}

const dreh = ([x, y], [px, py], w) => [px + (x - px) * Math.cos(w) - (y - py) * Math.sin(w), py + (x - px) * Math.sin(w) + (y - py) * Math.cos(w)];
/** Haltung zur Zeit t: aufbäumen und pusten, mit Stampfer landen, dann im Takt marschieren und tröten */
function haltung(t) {
  const k = t - KNALL, baeum = k < 0.12 ? eo(k / 0.12) : 1 - clamp((t - ABRISS - 0.02) / (STAMPF - ABRISS - 0.02), 0, 1) ** 2, n = Math.max(0, t - STAMPF), takt = n / TAKT, hub = Math.sin(takt % 1 * Math.PI), links = Math.floor(takt) % 2 === 0;
  // Abgang: kurz ducken, hochspringen und mit dem Kopf voran eintauchen
  const a = t - AB, sprung = smooth((a - 0.03) / 0.07), sturz = clamp((a - 0.08) / 0.18, 0, 1), duck = Math.sin(clamp(a / 0.07, 0, 1) * Math.PI);
  const hoch = back((t - ABRISS - 0.08) / 0.13), pust = eo(k / 0.08), nach = Math.sin(n * 26) * Math.exp(-n * 5);
  const p = {
    baeum: -0.2 * baeum - 0.13 * sprung + 0.36 * sturz, hebe: -30 * sprung + 500 * sturz * sturz, stauch: 1 - 0.08 * duck - (n < 0.14 ? 0.09 * Math.sin(n / 0.14 * Math.PI) : 0), pust, hoch, tritt: 0.75 * baeum, wulst: t < ABRISS ? (t - KNALL) / 0.08 : (takt % 1) * 1.5 - 0.2,
    kopf: 0.2 * baeum * pust - 0.13 * hoch + 0.035 * Math.sin(takt * Math.PI), ohr: 0.5 * baeum + 0.4 * nach + 0.22 * hub, fell: 0.22 * baeum - 0.2 * nach + 0.07 * Math.sin(takt * Math.PI), schweif: 0.5 * Math.sin(t * 14),
    bein: links ? [0, 26 * hub, 14 * hub, 0] : [14 * hub, 0, 0, 26 * hub], hopp: 16 * hub + 10 * baeum, wipp: -0.1 * baeum + 0.09 * Math.sin(takt * Math.PI), wink: 0.16 * Math.sin(takt * TAU), blick: hoch > 0.5 ? [0.6, -0.9] : [1, 0.5], lid: 1, mund: Math.max(baeum, hoch), hals: [KOPF[0], KOPF[1] - 22 * hoch],
  };
  const spitze = dreh(dreh(ruessel(pust, hoch)[3].map((v, i) => v + p.hals[i]), p.hals, p.kopf), HUEFTE, p.baeum);
  return { ...p, spitze: [spitze[0], spitze[1] * p.stauch - SOCKEL + p.hebe] };
}
/** Lage des Gegners vor dem Mammut (in dessen Blickrichtung), k Welteinheit in Feldmaß */
const ziel = s => ({ x: (s.gegner0 / s.gr - s.X) * s.blick, k: 1 / s.gr });
/** Ball: tanzt auf der Fontäne, fliegt im Bogen auf den Eiswürfel und springt von dort weg */
function ballOrt(s, t) {
  const oben = z => { const { spitze: [x, y] } = haltung(Math.min(z, WURF)); return [x + 4 * Math.sin(z * 11), y + fontHoehe(back((z - STAMPF) / 0.12), z) - 38]; };
  if (t < WURF) return oben(t);
  const [x0, y0] = oben(WURF), { x, k } = ziel(s), y1 = -WUERFEL_HOCH * k - 30, u = (t - WURF) / (TREFFER - WURF), v = (t - TREFFER) / 0.13;
  return u < 1 ? [mix(x0, x, u), mix(y0, y1, u * u) - 70 * u * (1 - u)] : [x + 150 * v, y1 - 150 * v + 70 * v * v];
}
/** Schneewall vor dem Loch im Rasen */
const wall = (c, g) => { if (g > 0.12) at(c, 0, 10, 0, 1, () => blit(c, layer("eisberg-wall", -322, -46, 384, 40, q => {
  const r = rng(7); ballen(q, Array.from({ length: 19 }, (_, i) => [mix(-284, 346, i / 18), 0, r(17, 30)]));
})), g); };
/** Loch im Rasen: alles darunter ist verdeckt */
const loch = (c, g, malen) => { shape(c, ell(0, 4, 290 * g, 20 * g), "#0c3d2c", INK, 4); inside(c, q => q.rect(-700, -900, 1400, 908), malen); };

// ---------- Eiswürfel um den Gegner: 0,0 = Kopfmitte, Maße in Kopfradien mal 100 ----------
const UNTEN = 140, OBEN = -146, WUERFEL_HOCH = 160;   // WUERFEL_HOCH: Oberkante der Haube über dem Rasen in Welteinheiten
const HAUBE = q => { q.moveTo(-142, -128); q.quadraticCurveTo(-146, -174, -84, -176); q.quadraticCurveTo(-20, -206, 50, -184); q.quadraticCurveTo(156, -196, 170, -136); zotteln(q, 170, -142, -132, 40, 5); q.closePath(); };
const haube = c => { shape(c, HAUBE, "#fff", null); inside(c, HAUBE, () => { c.beginPath(); c.moveTo(-140, -122); c.quadraticCurveTo(20, -138, 176, -128); strich(c, 20, "#c3eefb"); }); shape(c, HAUBE, null, INK, 9); };
const wuerfel = c => blit(c, layer("eisberg-wuerfel", -160, -216, 184, 140, q => {
  shape(q, poly([[128, OBEN], [162, OBEN - 26], [162, UNTEN - 34], [128, UNTEN]]), EIS[3], INK, 8);
  const front = box(-128, OBEN, 256, UNTEN - OBEN, 12); shape(q, front, "rgba(130,222,255,.4)", null);
  inside(q, front, () => {
    q.fillStyle = "rgba(74,166,221,.45)"; q.beginPath(); poly([[-128, 74], [-50, 92], [30, 76], [128, 96], [128, 150], [-128, 150]])(q); q.fill();
    q.fillStyle = "rgba(255,255,255,.4)"; q.beginPath(); poly([[-128, 10], [-20, OBEN], [22, OBEN], [-128, 64]])(q); q.fill();
    q.beginPath(); q.moveTo(-104, -20); q.lineTo(-104, -76); q.moveTo(-104, 12); q.lineTo(-104, 14); q.moveTo(84, 60); q.lineTo(108, 36); strich(q, 12, "#fff");
    for (const [x, y, r] of [[104, 14, 8], [92, -14, 5], [-88, 92, 7]]) shape(q, ell(x, y, r), null, "#fff", 4);
  });
  shape(q, front, null, INK, 9);
}, 0.6));
/** Bruchstücke der Scheibe: Fächer um eine Stelle neben der Mitte [Ton, Wucht, Ecken…] */
const RAND = [[-128, -146], [-52, -146], [70, -146], [128, -84], [128, 40], [128, 140], [24, 140], [-74, 140], [-128, 66], [-128, -40]], STUECKE = RAND.map((p, i) => [[1, 0, 2, 3, 1, 3, 2, 4, 0, 2][i], [15, 24, 18, 26, 16, 22, 14, 25, 17, 23][i], p, RAND[(i + 1) % 10]]);
const SPRUNG = [0, 2, 4, 6, 8, 9].map(i => RAND[i]), BRUCH = [-14, -30];
function bruch(c, k) {
  for (const [i, [ton, v, a, b]] of STUECKE.entries()) {
    const x = (a[0] + b[0] + BRUCH[0]) / 3, y = (a[1] + b[1] + BRUCH[1]) / 3, g = 1 - smooth((k - 0.05) / 0.1); if (g < 0.05) continue;
    at(c, x * (1 + v * k), y * (1 + v * 0.6 * k) - 260 * k + 3200 * k * k, (i % 2 ? 0.8 : -0.7) * v * k, g, () => shape(c, poly([BRUCH, a, b].map(([u, w]) => [u - x, w - y])), EIS[ton], INK, 8));
  }
}

export default {
  dur: ENDE, still: 1.12, hoch: 432, ball: true, react: { opp: ["eiswuerfel", FROST] },   // der Würfel wächst in der Schneewolke
  reaktionen: {
    eiswuerfel: (p, r, k, e) => {
      const n = reducedMotion() ? -1 : k - (TREFFER - FROST), frei = n > 0.05, m = r / 100, g = back(k / 0.09) * (k < 1 ? 1 : e), ruck = n > 0 && !frei ? Math.sin(n / 0.05 * Math.PI) * 0.09 : 0;
      const bild = (c, fn) => at(c, p.x, p.y + UNTEN * m, 0, g * m * (1 + ruck), () => { c.lineJoin = c.lineCap = "round"; c.translate(0, -UNTEN); fn(); }, g * m * (1 - ruck));
      return {
        mood: "sad", dx: frei ? Math.sin((n - 0.05) * 70) * 6 : 0, rot: frei ? Math.sin((n - 0.05) * 70) * 0.16 : 0,
        back: c => !frei && bild(c, () => shape(c, ell(14, UNTEN + 2, 178, 20), "rgba(6,40,30,.42)", null)),
        front: c => bild(c, () => {
          if (frei) { bruch(c, n - 0.05); at(c, 0, Math.min(24, -70 * eo((n - 0.05) / 0.04) + 9000 * (n - 0.05) ** 2), 1.2 * (n - 0.05), 1, () => haube(c)); return; }
          wuerfel(c); haube(c);
          if (n > 0) { c.beginPath(); for (const [x, y] of SPRUNG) { c.moveTo(...BRUCH); c.lineTo(x * 0.4 - y * 0.12, y * 0.4 + x * 0.12); c.lineTo(x, y); } strich(c, 15, "#fff"); strich(c, 7, "#0d2f66"); }
        }),
      };
    },
  },
  start(s, a) {
    // Das Mammut schaut ins Feld zum Gegner und hält Abstand, damit Zahn und Würfel nicht aneinanderstoßen;
    // steht der Gegner nah am Tor, kommt es weiter vorn heraus und schaut zurück
    const tor = welt(s, 0, 0).x, x = (s.gegner0 = (s.pos[1 - s.i] - tor) * s.dir) / s.ende, platz = 295 + 45 / s.ende;
    s.blick = x < 320 ? -1 : 1; s.X = s.blick < 0 ? clamp(x + platz, 380, 580) : clamp(x - platz, 115, 225);
    a.shake(12);
  },
  back(c, s, a) {
    const t = s.t, k = t - KNALL, X = s.X;
    RISSE.forEach((z, i) => einmal(s, "riss" + i, z, () => { a.shake(9 + i * 4); splitter(s, a, X, -60, 6, 0.5); }));
    einmal(s, "knall", KNALL, () => { a.shake(26); for (const d of [-1, 1]) splitter(s, a, X + d * 200, -150, 7, 0.8); });
    einmal(s, "stampf", STAMPF, () => a.shake(18)); einmal(s, "weg", AB + 0.17, () => a.shake(14)); einmal(s, "treffer", TREFFER, () => a.shake(10));
    feld(c, s, () => {
      c.translate(X, 0); c.scale(s.blick, 1);
      if (k < 0) {
        // schießt gestreckt aus dem Rasen, schwingt über und setzt sich
        const zit = t > RISSE[0] ? Math.sin(t * 70) * 4 : 0, auf = smooth((t - AUGEN) / 0.05) * (1 - Math.sin(clamp((t - 0.29) / 0.07, 0, 1) * Math.PI)), rueber = smooth((t - 0.34) / 0.04);
        const hoch = smooth(t / 0.13), nach = t > 0.1 ? Math.exp(-(t - 0.1) * 13) * Math.sin((t - 0.1) * 30) * 0.17 : 0;
        loch(c, eo(t / 0.08), () => at(c, zit, (1 - hoch) * 400, 0, 1 - nach * 0.6, () => {
          berg(c); risse(c, t < RISSE[0] ? 0 : t < RISSE[1] ? 0.5 : 1);
          if (t > AUGEN) for (const [x, y] of AUGE) auge(c, IM_EIS.x + (KOPF[0] + x + (x > 30 ? 9 : -9)) * IM_EIS.gr, (KOPF[1] + y) * IM_EIS.gr, 26, { lid: auf, blick: [mix(-0.5, 1, rueber), mix(0, 0.5, rueber)] });
        }, 1 + nach));
        wall(c, back((t - 0.02) / 0.16)); spritzer(c, t - 0.03, 270, 1300, 3); return;
      }
      const p = haltung(t), raus = back(k / 0.12), gr = mix(IM_EIS.gr, 1, raus), sinkt = 330 * clamp((t - AB - 0.05) / 0.16, 0, 1) ** 2, z = ziel(s);
      loch(c, smooth((t - AB + 0.04) / 0.06) * smooth((ENDE - 0.02 - t) / 0.05), () => {
        at(c, 0, sinkt, 0, 1, () => reste(c), 1 + 0.45 * (1 - eo(k / 0.14)));
        scherben(c, k);
        at(c, 0, sinkt, 0, 1, () => scholle(c));
        at(c, mix(IM_EIS.x, 0, raus), p.hebe - SOCKEL * raus, 0, gr, () => {
          at(c, ...HUEFTE, p.baeum, 1, () => { c.translate(-HUEFTE[0], -HUEFTE[1]); rumpf(c, p); reiter(c, s, p); at(c, ...p.hals, p.kopf, 1, () => kopf(c, p)); });
        }, gr * p.stauch);
        at(c, ...p.spitze, 0, 1, () => fontaene(c, back((t - STAMPF) / 0.12) * (1 - smooth((t - WURF) / 0.06)), t));
        if (t > STAMPF && t < WURF) drawBall(c, s.skin, ...ballOrt(s, t), 34 * eo((t - STAMPF) / 0.05), t * 7);
      });
      if (t > PUSTEN) schneestoss(c, t, ...p.spitze, z.x, -70 * z.k);
      wall(c, Math.max(1 - smooth(k / 0.1), back((t - AB) / 0.08) * smooth((ENDE - 0.02 - t) / 0.07)));
      spritzer(c, k, 240, 1300, 9); spritzer(c, t - STAMPF, 240, 800, 5); spritzer(c, t - AB - 0.15, 230, 1500, 13);
    });
  },
  front(c, s) {
    const t = s.t; if (t < KNALL) return;
    feld(c, s, () => {
      c.translate(s.X, 0); c.scale(s.blick, 1); brocken(c, t - KNALL);
      const z = ziel(s); at(c, z.x, 0, 0, z.k, () => schneewolke(c, t));
      if (t >= WURF) drawBall(c, s.skin, ...ballOrt(s, t), 34, t * 7);
    });
  },
  ton({ osc, noise }) {
    // Grollen, zwei Lidschläge, Risse, Klirren
    noise(0.3, 0.34, "lowpass", 140, 1, 0, 520); osc("sine", 46, 95, 0.3, 0.3, 0);
    for (const [t, f] of [[AUGEN, 520], [0.33, 700]]) osc("sine", f, f * 1.5, 0.07, 0.16, t);
    RISSE.forEach((t, i) => { noise(0.05, 0.3, "highpass", 2600 + i * 500, 1, t); osc("square", 1500 + i * 300, 260, 0.05, 0.1, t); });
    noise(0.16, 0.5, "lowpass", 900, 1, KNALL, 200); noise(0.4, 0.26, "highpass", 4200, 1, KNALL, 7500);
    // Schneestoß, der Gegner friert ein
    noise(0.26, 0.34, "bandpass", 700, 1, PUSTEN, 2600); [2093, 2637, 3136].forEach((f, i) => osc("sine", f, f * 0.98, 0.3, 0.08, ABRISS + 0.06 + i * 0.04));
    // Stampfer und Törööö im Takt
    osc("sine", 95, 38, 0.22, 0.5, STAMPF); [1, 2].forEach(i => osc("sine", 80, 42, 0.12, 0.3, STAMPF + i * TAKT));
    for (const [art, f, v] of [["sawtooth", 1, 0.2], ["square", 1.01, 0.07], ["sawtooth", 1.5, 0.07]]) { osc(art, 330 * f, 660 * f, 0.1, v, STAMPF); osc(art, 660 * f, 700 * f, 0.16, v, STAMPF + 0.1); osc(art, 700 * f, 520 * f, 0.2, v, STAMPF + 0.26); }
    // Absprung, Platsch in den Schnee, der Ball knackt den Würfel
    osc("sine", 160, 420, 0.09, 0.2, AB + 0.02); noise(0.2, 0.34, "lowpass", 900, 1, AB + 0.16, 160); osc("sine", 280, 60, 0.18, 0.25, AB + 0.14);
    osc("triangle", 520, 180, 0.07, 0.3, TREFFER); noise(0.1, 0.34, "highpass", 3200, 1, TREFFER + 0.03, 7000); [2793, 3520].forEach((f, i) => osc("sine", f, f * 0.96, 0.1, 0.07, TREFFER + 0.04 + i * 0.03));
  },
};
