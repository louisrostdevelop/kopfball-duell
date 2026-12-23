// Eisberg: Im Eis steckt ein dunkler Schatten, zwei Augen gehen auf. Ein Mammut bricht heraus, der Torschütze reitet
// darauf. Es pustet dem Gegner Schnee entgegen (der steckt danach im Eiswürfel) und trägt den Ball auf der Rüsselfontäne.
import { COL, ENDE, INK, L, TAU, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, staub, strich, welt } from "../kit.js";

const AUGEN = 0.27, RISSE = [0.46, 0.54], KNALL = 0.62, PUSTEN = 0.68, FROST = 0.8, STAMPF = 0.92, AB = 1.36, TAKT = 0.2;
const FELL = "#a8592f", DUNKEL = "#6b331e", MITTE = "#86432a", HELL = "#d58a4c", ZAHN = "#fff4d8";
const EIS = ["#f4fdff", "#c3eefb", "#86d3f2", "#4aa6dd", "#2877bd"], SCHNEE = "rgba(232,247,255,.85)";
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
const RUESSEL = [[[58, 0], [112, 40], [84, 110], [146, 128]], [[58, 0], [100, 62], [146, 34], [212, 14]], [[58, 0], [128, 82], [176, 52], [156, -18]]];
const ruessel = (pust, hoch) => RUESSEL[0].map((p, i) => p.map((v, j) => mix(mix(v, RUESSEL[1][i][j], pust), RUESSEL[2][i][j], hoch)));
/** Haltung des Mammuts im Eis */
const RUHE = { pust: 0, hoch: 0, wulst: -1, kopf: 0, ohr: 0, fell: 0, schweif: 0, bein: [0, 0, 0, 0], tritt: 0, blick: [0, 0], lid: 0, mund: 0 };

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
  shape(c, q => { q.moveTo(66, 24); q.bezierCurveTo(108, 112, 226, 104, 230, -26); q.bezierCurveTo(196, 26, 132, 44, 98, 2); q.closePath(); }, "#e3cb9c", INK, L);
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
  shape(c, q => { q.moveTo(8, 38); q.bezierCurveTo(30, 138, 178, 136, 196, 8); q.bezierCurveTo(164, 84, 92, 92, 54, 30); q.closePath(); }, ZAHN, INK, L + 1);
  c.beginPath(); c.moveTo(34, 66); c.bezierCurveTo(66, 118, 140, 110, 172, 66); strich(c, 7, "#e6cf9f");
}
/** Schlauch entlang der Kurve, vorn dünner; wulst: Ort der Luftblase, die durch den Rüssel läuft */
function ruesselMalen(c, p) {
  const q = ruessel(p.pust, p.hoch), N = 14, li = [], re = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, m = 1 - u, b = [m * m * m, 3 * m * m * u, 3 * m * u * u, u * u * u], d = [-m * m, m * m - 2 * m * u, 2 * m * u - u * u, u * u], w = mix(31, 17, u) + 12 * Math.exp(-(((u - p.wulst) / 0.13) ** 2)) + (k === N ? 5 : 0);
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
function mammut(c, p) { rumpf(c, p); at(c, ...KOPF, p.kopf, 1, () => kopf(c, p)); }

/** Satteldecke und jubelnder Torschütze */
function reiter(c, s, p) {
  blit(c, layer("eisberg-decke" + s.col, -130, -266, 40, -108, q => {
    const decke = u => { u.moveTo(-112, -224); u.quadraticCurveTo(-60, -250, 12, -260); u.lineTo(20, -146); u.lineTo(-120, -138); u.closePath(); };
    q.beginPath(); for (let x = -112; x < 20; x += 15) { q.moveTo(x, -140); q.lineTo(x, -122); } strich(q, 13, INK); strich(q, 6, COL.gold);
    shape(q, decke, s.col, INK, L + 1); q.beginPath(); q.moveTo(-108, -154); q.lineTo(10, -161); strich(q, 9, "#fff"); shape(q, star(-76, -188, 11, 25), "#fff", INK, 4);
  }));
  at(c, -46, -244 - p.hopp, p.wipp, 1, () => {
    for (const d of [-1, 1]) at(c, d * 34, -26, d * (0.12 + p.wink), 1, () => { rohr(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(d * 30, -14, d * 36, -62); }, 14, s.col); shape(c, ell(d * 36, -68, 12), "#fff", INK, 4); });
    shape(c, box(-26, -24, 52, 34, 12), s.col, INK, L);
    drawHead(c, s.ch, 0, -52, 47, { dir: 1, mood: "happy", look: 0, t: s.t });
    rohr(c, q => { q.moveTo(6, 8); q.quadraticCurveTo(24, 14, 20, 34 + p.hopp * 0.5); }, 15, "#33457c");
    at(c, 20, 42 + p.hopp * 0.5, 0, 1, () => shape(c, q => { q.moveTo(-14, -12); q.lineTo(8, -12); q.quadraticCurveTo(14, 0, 32, 2); q.quadraticCurveTo(36, 14, 26, 14); q.lineTo(-14, 14); q.closePath(); }, "#fff", INK, L));
  });
}
/** Schneeballen [x, y, r] mit gemeinsamer Kontur, unten bläulich */
const ballen = (c, l) => { for (const [col, dick, hoch] of [[INK, L, 0], ["#b5e4f8", 0, 0], ["#fff", -2, 0.24]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y - r * hoch, r + dick, 0, TAU); } c.fill(); } };
/** Schneefontäne aus dem Rüssel, der Ball tanzt obenauf; 0,0 = Rüsselspitze */
function fontaene(c, s, h, t) {
  if (h < 0.05) return; const y = -58 * h - 6 * Math.sin(t * 16), puls = i => 1 + 0.12 * Math.sin(t * 16 + i * 2);
  for (let i = 0; i < 8; i++) { const u = (t * 2.2 + i * 0.37) % 1; shape(c, ell((i % 2 ? 40 + 70 * u + i * 3 : -40 - 22 * u), y - 46 * u + 150 * u * u, 10 * (1 - u * 0.5)), "#fff", INK, 4); }
  shape(c, q => { q.moveTo(-17, 4); q.quadraticCurveTo(-12, y * 0.5, -32, y); q.lineTo(32, y); q.quadraticCurveTo(12, y * 0.5, 17, 4); q.closePath(); }, "#fff", INK, L);
  c.beginPath(); c.moveTo(7, -4); c.quadraticCurveTo(6, y * 0.6, 18, y * 0.8); strich(c, 7, "#a9def5");
  ballen(c, [[-70, 46, 8], [84, 48, 8], [-63, 28, 11], [76, 27, 12], [-52, 12, 14], [60, 9, 15], [-36, 1, 17], [40, -1, 17], [-14, -2, 18], [16, -3, 18]].map(([x, dy, r], i) => [x, y + dy, r * puls(i) * Math.min(1, h)]));
  drawBall(c, s.skin, 4 * Math.sin(t * 11), y - 38, 34, t * 7);
}
/** Schneestoß: Fächer vom Rüssel (x0, y0) auf den Gegner (x1), spritzt am Boden auseinander und sackt dort zusammen */
function schneestoss(c, t, x0, y0, x1) {
  const g = eo((t - PUSTEN) / (FROST - PUSTEN)), rest = 1 - smooth((t - FROST - 0.03) / 0.12), d = Math.sign(x1 - x0) || 1; if (g < 0.05 || rest < 0.05) return;
  const [fx, fy, gr] = rest < 1 ? [x1, 10, 1] : [x0, y0, g];   // wächst aus dem Rüssel, sackt am Boden zusammen
  at(c, fx, fy, 0, gr, () => {
    c.translate(-fx, -fy);
    const ort = (u, q) => { const m = 1 - u, aussen = x1 + d * (10 + 110 * q); return [m * m * x0 + 2 * m * u * mix(x0, aussen, 0.62) + u * u * aussen, m * m * (y0 - 14 * q) + 2 * m * u * mix(y0 - 18, y0 * 0.5, (1 - q) / 2) - 26 * u * u]; };
    const zacken = [[132, -62], [104, -40], [128, -10], [78, -14], [56, 14], [22, -6], [-14, 16], [-44, -8], [-88, 12], [-86, -18], [-122, -34]];
    shape(c, q => {
      q.moveTo(...ort(0, 1)); for (let i = 1; i <= 8; i++) q.lineTo(...ort(i / 9, 1));
      for (const [x, y] of zacken) q.lineTo(x1 + d * x, y);
      for (let i = 8; i >= 0; i--) q.lineTo(...ort(i / 9, -1)); q.closePath();
    }, "#fff", INK, L + 1);
    c.save(); c.setLineDash([46, 34]); c.lineDashOffset = -t * 1500; c.beginPath();
    for (const q of [-0.62, -0.1, 0.45]) { c.moveTo(...ort(0.12, q)); for (let i = 2; i <= 9; i++) c.lineTo(...ort(i / 9.4, q)); }
    strich(c, 9, "#a9def5"); c.restore();
    for (const [u, q, r] of [[0.45, 1.5, 9], [0.7, 1.35, 13], [0.92, 1.45, 9], [0.55, -1.7, 8], [0.85, -1.5, 12]]) shape(c, ell(...ort(u, q), r), "#fff", INK, 4);
  }, gr * rest);
}

const dreh = ([x, y], [px, py], w) => [px + (x - px) * Math.cos(w) - (y - py) * Math.sin(w), py + (x - px) * Math.sin(w) + (y - py) * Math.cos(w)];
/** Haltung zur Zeit t: aufbäumen und pusten, mit Stampfer landen, dann im Takt marschieren und tröten */
function haltung(t) {
  const k = t - KNALL, baeum = k < 0.12 ? eo(k / 0.12) : 1 - clamp((t - 0.8) / (STAMPF - 0.8), 0, 1) ** 2, n = Math.max(0, t - STAMPF), takt = n / TAKT, hub = Math.sin(takt % 1 * Math.PI), links = Math.floor(takt) % 2 === 0;
  const hoch = back((t - 0.86) / 0.13), pust = eo(k / 0.08), nach = Math.sin(n * 26) * Math.exp(-n * 5);
  const p = {
    baeum: -0.25 * baeum, stauch: n > 0 && n < 0.14 ? 1 - 0.09 * Math.sin(n / 0.14 * Math.PI) : 1, pust, hoch, tritt: 0.75 * baeum, wulst: t < 0.84 ? (t - KNALL) / 0.08 : (takt % 1) * 1.5 - 0.2,
    kopf: 0.2 * baeum * pust - 0.1 * hoch + 0.035 * Math.sin(takt * Math.PI), ohr: 0.5 * baeum + 0.4 * nach + 0.22 * hub, fell: 0.22 * baeum - 0.2 * nach + 0.07 * Math.sin(takt * Math.PI), schweif: 0.5 * Math.sin(t * 14),
    bein: links ? [0, 26 * hub, 14 * hub, 0] : [14 * hub, 0, 0, 26 * hub], hopp: 16 * hub + 10 * baeum, wipp: -0.1 * baeum + 0.09 * Math.sin(takt * Math.PI), wink: 0.16 * Math.sin(takt * TAU), blick: hoch > 0.5 ? [0.6, -0.9] : [1, 0.5], lid: 1, mund: Math.max(baeum, hoch),
  };
  const spitze = dreh(dreh(ruessel(pust, hoch)[3].map((v, i) => v + KOPF[i]), KOPF, p.kopf), HUEFTE, p.baeum);
  return { ...p, spitze: [spitze[0], spitze[1] * p.stauch - SOCKEL] };
}
/** Schneewall vor dem Loch im Rasen */
const wall = (c, g) => { if (g > 0.12) at(c, 0, 10, 0, 1, () => blit(c, layer("eisberg-wall", -322, -46, 384, 40, q => {
  const r = rng(7); ballen(q, Array.from({ length: 19 }, (_, i) => [mix(-284, 346, i / 18), 0, r(17, 30)]));
})), g); };
/** Loch im Rasen: alles darunter ist verdeckt */
const loch = (c, g, malen) => { shape(c, ell(0, 4, 290 * g, 20 * g), "#0c3d2c", INK, 4); inside(c, q => q.rect(-700, -900, 1400, 908), malen); };

export default {
  dur: ENDE, still: 1.22, hoch: 414, ball: true, react: { opp: ["eiswuerfel", FROST - 0.08] },   // der Würfel wächst unter dem Schneefächer
  reaktionen: {
    eiswuerfel: (p, r, k, e) => ({ mood: "sad", front: c => {
      const g = back(k * 12) * (k < 1 ? 1 : e), b = r * 1.34; if (g < 0.03) return;
      at(c, p.x, p.y + r * 0.98, 0, g, () => {
        c.lineJoin = c.lineCap = "round"; shape(c, box(-b, -b * 1.86, b * 2, b * 1.94, 10), "rgba(130,222,255,.36)", null);
        shape(c, poly([[b, -b * 1.8], [b * 1.26, -b * 2.1], [b * 1.26, -b * 0.16], [b, b * 0.08]]), EIS[3], INK, 5); shape(c, box(-b, -b * 1.84, b * 2, b * 1.92, 8), null, INK, 6);
        // Schneehaube auf dem Würfel, Glanz auf der Scheibe
        shape(c, q => { q.moveTo(-b * 1.12, -b * 1.72); q.quadraticCurveTo(-b * 1.12, -b * 2.2, -b * 0.5, -b * 2.18); q.quadraticCurveTo(b * 0.1, -b * 2.5, b * 0.7, -b * 2.22); q.quadraticCurveTo(b * 1.42, -b * 2.24, b * 1.36, -b * 1.76); zotteln(q, b * 1.36, -b * 1.12, -b * 1.74, b * 0.3, 5); q.closePath(); }, "#fff", INK, 5);
        c.beginPath(); c.moveTo(-b * 0.76, -b * 0.5); c.lineTo(-b * 0.76, -b * 1.2); c.moveTo(-b * 0.76, -b * 0.2); c.lineTo(-b * 0.76, -b * 0.24); c.moveTo(b * 0.5, -b * 0.14); c.lineTo(b * 0.78, -b * 0.42); strich(c, 7, "#fff");
      });
    } }),
  },
  start(s, a) {
    // Das Mammut schaut zum Gegner; steht der nah am Tor, kommt es weiter vorn heraus
    const gegner = Math.abs(s.pos[1 - s.i] - welt(s, 0, 0).x) / s.ende; s.blick = gegner < 240 ? -1 : 1;
    s.X = frei(s, s.blick < 0 ? [350, 380, 410] : [185, 215, 160], 230); s.ziel = gegner - s.X;
    a.shake(12);
  },
  back(c, s, a) {
    const t = s.t, X = s.X, k = t - KNALL;
    einmal(s, "rauf", 0.03, () => staub(s, a, X, 270, 14, SCHNEE));
    RISSE.forEach((z, i) => einmal(s, "riss" + i, z, () => { a.shake(9 + i * 4); splitter(s, a, X, -60, 6, 0.5); }));
    einmal(s, "knall", KNALL, () => { a.shake(24); for (const d of [-1, 1]) splitter(s, a, X + d * 230, -150, 8, 0.8); staub(s, a, X, 280, 14, SCHNEE); });
    einmal(s, "stampf", STAMPF, () => { a.shake(18); staub(s, a, X, 260, 14, SCHNEE); });
    einmal(s, "weg", AB + 0.06, () => { a.shake(12); staub(s, a, X, 270, 16, SCHNEE); });
    feld(c, s, () => {
      c.translate(X, 0); c.scale(s.blick, 1);
      if (k < 0) {
        const zit = t > RISSE[0] ? Math.sin(t * 70) * 4 : 0, auf = smooth((t - AUGEN) / 0.05) * (1 - Math.sin(clamp((t - 0.37) / 0.07, 0, 1) * Math.PI)), rueber = smooth((t - 0.42) / 0.04);
        loch(c, eo(t / 0.12), () => at(c, zit, (1 - back(t / 0.26)) * 420, 0, 1, () => {
          berg(c); risse(c, t < RISSE[0] ? 0 : t < RISSE[1] ? 0.5 : 1);
          if (t > AUGEN) for (const [x, y] of AUGE) auge(c, IM_EIS.x + (KOPF[0] + x + (x > 30 ? 9 : -9)) * IM_EIS.gr, (KOPF[1] + y) * IM_EIS.gr, 26, { lid: auf, blick: [mix(-0.5, 1, rueber), mix(0, 0.5, rueber)] });
        }));
        wall(c, back((t - 0.02) / 0.16)); return;
      }
      const p = haltung(t), tief = clamp((t - AB) / 0.2, 0, 1) ** 2 * 440, raus = back(k / 0.12), gr = mix(IM_EIS.gr, 1, raus);
      loch(c, smooth((t - AB + 0.04) / 0.06) * smooth((ENDE - 0.02 - t) / 0.05), () => {
        scherben(c, k);
        c.translate(0, tief); scholle(c);
        at(c, mix(IM_EIS.x, 0, raus), -SOCKEL * raus, 0, gr, () => {
          at(c, ...HUEFTE, p.baeum, 1, () => { c.translate(-HUEFTE[0], -HUEFTE[1]); rumpf(c, p); reiter(c, s, p); at(c, ...KOPF, p.kopf, 1, () => kopf(c, p)); });
        }, gr * p.stauch);
        at(c, ...p.spitze, 0, 1, () => fontaene(c, s, back((t - STAMPF) / 0.14), t));
      });
      wall(c, Math.max(1 - smooth(k / 0.1), back((t - AB) / 0.08) * smooth((ENDE - 0.02 - t) / 0.07)));
    });
  },
  front(c, s) {
    const t = s.t; if (t < PUSTEN || t > FROST + 0.15) return;
    feld(c, s, () => { c.translate(s.X, 0); schneestoss(c, t, haltung(t).spitze[0] * s.blick, haltung(t).spitze[1], s.ziel); });
  },
  ton({ osc, noise }) {
    // Grollen, zwei Lidschläge, Risse, Klirren
    noise(0.4, 0.3, "lowpass", 140, 1, 0, 420); osc("sine", 46, 95, 0.3, 0.3, 0);
    for (const [t, f] of [[AUGEN, 520], [0.41, 700]]) osc("sine", f, f * 1.5, 0.07, 0.16, t);
    RISSE.forEach((t, i) => { noise(0.05, 0.3, "highpass", 2600 + i * 500, 1, t); osc("square", 1500 + i * 300, 260, 0.05, 0.1, t); });
    noise(0.16, 0.5, "lowpass", 900, 1, KNALL, 200); noise(0.4, 0.26, "highpass", 4200, 1, KNALL, 7500);
    // Schneestoß, der Gegner friert ein
    noise(0.18, 0.34, "bandpass", 700, 1, PUSTEN, 2600); [2093, 2637, 3136].forEach((f, i) => osc("sine", f, f * 0.98, 0.3, 0.08, FROST + 0.02 + i * 0.04));
    // Stampfer und Törööö im Takt
    osc("sine", 95, 38, 0.22, 0.5, STAMPF); [1, 2].forEach(i => osc("sine", 80, 42, 0.12, 0.3, STAMPF + i * TAKT));
    for (const [art, f, v] of [["sawtooth", 1, 0.2], ["square", 1.01, 0.07], ["sawtooth", 1.5, 0.07]]) { osc(art, 330 * f, 660 * f, 0.1, v, STAMPF); osc(art, 660 * f, 700 * f, 0.16, v, STAMPF + 0.1); osc(art, 700 * f, 520 * f, 0.2, v, STAMPF + 0.26); }
    noise(0.22, 0.3, "lowpass", 700, 1, AB, 160); osc("sine", 300, 70, 0.2, 0.25, AB);
  },
};
