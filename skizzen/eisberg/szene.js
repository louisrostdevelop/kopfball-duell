// Eisberg: Im Eis steckt ein dunkler Schatten, zwei Augen gehen auf. Ein Mammut bricht heraus, der Torschütze reitet
// darauf. Es pustet den Gegner mit einer Schneewolke zum Eiswürfel ein und lässt den Ball auf der Rüsselfontäne tanzen.
// Zum Abschied wirft es den Ball auf den Würfel: Der zerspringt, der Gegner schüttelt sich den Schnee ab.
import { COL, ENDE, INK, L, TAU, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, strich, welt } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

const AUGEN = 0.22, RISSE = [0.38, 0.46], KNALL = 0.54, PUSTEN = 0.63, FROST = 0.78, ABRISS = 0.82, STAMPF = 0.93, AB = 1.26, WURF = 1.29, WOLKE_AB = 1.38, SAUBER = 1.55, TREFFER = 1.42, TAKT = 0.18;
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
    if (i % 2 || f.y > -70) continue;
    const vx = f.x * 4.6 + r(-60, 60), vy = (f.y + 90) * 3.2 - r(120, 260), g = 1 - smooth((k - 0.08) / 0.3), w = r(-5, 5) * k; if (g < 0.04) continue;
    at(c, f.x + vx * k, f.y + vy * k + 1100 * k * k, w, g, () => blit(c, layer("eisberg-scherbe" + i, -f.r - 8, -f.r - 8, f.r + 8, f.r + 8, q => { q.translate(-f.x, -f.y); eisflaeche(q, f); shape(q, poly(f.q), null, INK, L + 2); }, 0.7)));
  }
}
/** Stehen gebliebene Zacken des Berges: hoch hinter dem Rücken, niedrig vor der Brust, frei zwischen den Beinen [links, rechts, Spitze x, y] */
const RESTE = [[-268, -166, -236, -196], [-206, -130, -176, -150], [-60, 4, -26, -120], [208, 292, 262, -84], [140, 230, 176, -132]];
const reste = c => blit(c, layer("eisberg-reste", -330, -330, 304, 20, q => {
  for (const [x0, x1, x, y] of RESTE) {
    const m = mix(x0, x1, 0.56), form = poly([[x0, 10], [mix(x0, x, 0.45), y * 0.62], [x, y], [mix(x1, x, 0.5), y * 0.5], [x1, 10]]);
    shape(q, form, EIS[2], null);
    inside(q, form, () => { shape(q, poly([[x, y], [x1 + 20, y], [x1 + 20, 10], [m, 10], [m - 6, y * 0.42]]), EIS[4], null); shape(q, poly([[x, y], [m - 6, y * 0.42], [x0, 10], [x0 - 20, y]]), EIS[1], null); shape(q, poly([[x - 60, y - 9], [x + 60, y - 9], [x + 30, y * 0.72], [x + 6, y * 0.82], [x - 12, y * 0.68], [x - 40, y * 0.8]]), "#fff", null); });
    shape(q, form, null, INK, L + 1);
  }
}));
/** Wenige große Brocken fliegen hinter Mammut und Spielern weg, kein Gesicht wird verdeckt [Start x, vx, vy, Größe, Drehung] */
const BROCKEN = [[-190, -900, -1250, 1.5, -5], [250, 900, -2100, 1.4, 5]];
function brocken(c, k) {
  if (k < 0 || k > 0.28) return;
  for (const [x, vx, vy, gr, w] of BROCKEN) at(c, x + vx * k, -110 + vy * k + 4600 * k * k, w * k, gr * (0.7 + 0.9 * k) * (1 - smooth((k - 0.18) / 0.1)), () => blit(c, layer("eisberg-brocken", -64, -58, 64, 58, q => {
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
const HUEFTE = [-112, 0], KOPF = [120, -192];
/** Fellzotteln von x0 nach x1 an der Kante y: lange und kurze, breite und schmale, mal nach vorn, mal nach hinten [Breite, Länge, Neigung] */
const ZOTTEL = [[1.15, 1, 0.7], [0.75, 0.6, 0.45], [1.25, 1.2, 0.35], [0.85, 0.78, 0.75], [0.7, 0.5, 0.5], [1.3, 1.08, 0.62]];
function zotteln(q, x0, x1, y, h, n) {
  const l = Array.from({ length: n }, (_, i) => ZOTTEL[i % 6]), w = (x1 - x0) / l.reduce((m, z) => m + z[0], 0); let x = x0;
  for (const [b, lang, neig] of l) { const e = x + w * b, u = y + h * lang; q.quadraticCurveTo(x, y + h * lang * 0.6, x + (e - x) * neig, u); q.quadraticCurveTo(e - (e - x) * 0.12, y + h * lang * 0.5, e, y); x = e; }
}
const straehnen = (q, l, col, w = 6) => { q.beginPath(); for (const [x, y, h] of l) { q.moveTo(x, y); q.quadraticCurveTo(x - 2, y + h * 0.6, x + h * 0.4, y + h); } strich(q, w, col); };
// Rüssel: Stützpunkte ab dem Gesicht für hängend, schräg nach unten pustend, zur Schale hochgebogen, zum Abschied senkrecht
const RUESSEL = [[[58, 0], [112, 40], [84, 110], [146, 128]], [[56, 4], [84, -56], [124, -44], [164, 8]], [[56, 0], [112, 58], [178, 68], [152, 18]], [[56, 0], [130, 44], [150, -40], [122, -128]]];
const ruessel = p => RUESSEL[0].map((q, i) => q.map((v, j) => mix(mix(mix(v, RUESSEL[1][i][j], p.pust), RUESSEL[2][i][j], p.hoch), RUESSEL[3][i][j], p.gruss)));
/** Haltung des Mammuts im Eis */
const RUHE = { pust: 0, hoch: 0, gruss: 0, wulst: -1, kopf: 0, ohr: 0, fell: 0, schweif: 0, bein: [0, 0, 0, 0], tritt: 0, hebe: 0, hals: KOPF, blick: [0, 0], lid: 0, mund: 0 };

const bein = (c, x, y, rot, dunkel) => at(c, x, -108 - y, rot, 1, () => blit(c, layer("eisberg-bein" + dunkel, -48, -10, 52, 114, q => {
  shape(q, u => { u.moveTo(-34, 0); u.lineTo(-31, 92); u.quadraticCurveTo(-34, 108, -18, 108); u.lineTo(26, 108); u.quadraticCurveTo(42, 108, 38, 92); u.lineTo(34, 0); }, dunkel ? DUNKEL : FELL, INK, L + 1);
  if (!dunkel) { q.fillStyle = MITTE; q.beginPath(); q.moveTo(-28, 0); q.lineTo(-26, 92); q.lineTo(-8, 104); q.lineTo(-12, 0); q.fill(); }
  for (const o of [-14, 8, 28]) shape(q, u => { u.arc(o, 106, 10, Math.PI, TAU); u.closePath(); }, dunkel ? "#d9b98f" : "#ffe9c9", INK, 3.5);
})));
const LEIB = q => { q.moveTo(-158, -104); q.bezierCurveTo(-188, -160, -170, -216, -114, -224); q.bezierCurveTo(-66, -230, -44, -262, 22, -260); q.bezierCurveTo(100, -254, 130, -210, 128, -104); };
function rumpf(c, p) {
  // Schwanz mit Quaste, hinten die dunklen Beine, darüber das lange Bauchfell
  at(c, -158, -182, p.schweif, 1, () => { rohr(c, q => { q.moveTo(6, 0); q.quadraticCurveTo(-26, 4, -28, 46); }, 13, MITTE); shape(c, q => { q.moveTo(-38, 40); q.lineTo(-18, 40); q.quadraticCurveTo(-10, 70, -22, 94); q.quadraticCurveTo(-30, 82, -38, 90); q.quadraticCurveTo(-50, 66, -38, 40); }, DUNKEL, INK, L); });
  bein(c, -56, p.bein[2], 0, 1); bein(c, 98, p.bein[3], -p.tritt * 0.8, 1); bein(c, -112, p.bein[0], 0, 0); bein(c, 30, p.bein[1], -p.tritt, 0);
  c.save(); c.transform(1, 0, p.fell, 1, p.fell * 120, 0);
  blit(c, layer("eisberg-bauchfell", -186, -130, 146, -10, q => {
    const form = u => { u.moveTo(-162, -124); u.lineTo(-162, -88); zotteln(u, -162, 130, -88, 50, 9); u.lineTo(130, -124); u.closePath(); };
    shape(q, form, DUNKEL, null); inside(q, form, () => shape(q, u => { u.moveTo(-170, -130); u.lineTo(-170, -84); zotteln(u, -170, 140, -88, 26, 8); u.lineTo(140, -130); }, MITTE, null)); shape(q, form, null, INK, L + 1);
  }));
  c.restore();
  blit(c, layer("eisberg-leib", -196, -274, 146, -50, q => {
    const form = u => { LEIB(u); zotteln(u, 128, -158, -108, 38, 7); u.closePath(); };
    shape(q, form, FELL, null);
    inside(q, form, () => {
      // Schatten unter dem Bauch mit Fransen, Licht auf dem Rücken
      shape(q, u => { u.moveTo(140, -50); u.lineTo(140, -134); zotteln(u, 140, -176, -140, 30, 6); u.lineTo(-176, -50); u.closePath(); }, MITTE, null);
      q.beginPath(); q.moveTo(-160, -176); q.bezierCurveTo(-148, -214, -90, -210, -52, -234); q.bezierCurveTo(-16, -248, 40, -246, 80, -232); strich(q, 20, HELL);
    });
    shape(q, form, null, INK, L + 1);
    straehnen(q, [[-140, -178, 26], [-118, -158, 20], [40, -168, 26], [62, -190, 20]], MITTE, 7);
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
  zahn(c, 1);
  blit(c, layer("eisberg-kopf", -106, -152, 104, 110, q => {
    const form = u => { u.moveTo(-72, 40); u.bezierCurveTo(-98, -34, -72, -114, 2, -118); u.bezierCurveTo(66, -118, 98, -62, 90, -10); u.bezierCurveTo(88, 26, 70, 48, 44, 52); zotteln(u, 44, -72, 48, 40, 4); u.closePath(); };
    shape(q, form, FELL, INK, L + 1);
    inside(q, form, () => { q.beginPath(); q.moveTo(-80, 10); q.quadraticCurveTo(-60, 44, 6, 58); strich(q, 26, MITTE); shape(q, ell(26, 2, 58, 44), "#c0703d", null); });
    shape(q, form, null, INK, L + 1);
    shape(q, ell(-22, 14, 15, 9), "rgba(255,150,120,.75)", null);
    straehnen(q, [[-54, 36, 24], [-26, 42, 24]], DUNKEL, 5);
  }));
  // offenes Lachen hinter der Zahnwurzel, der Mundwinkel zieht in die Wange
  if (p.mund > 0.05) at(c, 14, 34, 0.1, 1, () => {
    const maul = q => { q.moveTo(-28, -4); q.quadraticCurveTo(4, 8, 30, 2); q.bezierCurveTo(30, 48, -20, 48, -28, -4); q.closePath(); };
    shape(c, maul, "#5a1420", null); inside(c, maul, () => shape(c, ell(6, 34, 20, 14), "#ff7f8f", null)); shape(c, maul, null, INK, L);
    c.beginPath(); c.moveTo(-36, -2); c.quadraticCurveTo(-29, -2, -25, -10); strich(c, L, INK);
  }, p.mund);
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
  zahn(c, 0);
}
/** Schlanker Stoßzahn: wächst neben dem Maul aus einem Wulst unter dem Rüssel, schwingt durch und ragt vorn frei nach oben */
const zahn = (c, hinten) => blit(c, layer("eisberg-zahn" + hinten, 34, -44, 250, 132, q => {
  if (hinten) q.translate(32, -22);
  const form = u => { u.moveTo(56, 34); u.bezierCurveTo(64, 122, 172, 146, 206, 14); u.quadraticCurveTo(206, 2, 196, 8); u.bezierCurveTo(160, 88, 104, 92, 88, 30); u.closePath(); };
  shape(q, form, hinten ? "#cfae7c" : ZAHN, null);
  inside(q, form, () => { q.beginPath(); q.moveTo(54, 40); q.bezierCurveTo(64, 124, 170, 146, 208, 14); strich(q, 13, hinten ? "#a5855a" : "#e3c78f"); });
  shape(q, form, null, INK, L + 1);
  if (!hinten) { shape(q, ell(71, 34, 23, 13, -0.12), "#c0703d", INK, L); q.beginPath(); q.moveTo(58, 31); q.quadraticCurveTo(68, 25, 80, 28); strich(q, 5, HELL); }
}));
/** Schlauch entlang der Kurve, vorn dünner; wulst: Ort der Luftblase, die durch den Rüssel läuft */
function ruesselMalen(c, p) {
  const q = ruessel(p), N = 14, li = [], re = [];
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
  blit(c, layer("eisberg-decke" + s.col, -120, -270, 40, -100, q => {
    const decke = u => { u.moveTo(-102, -227); u.quadraticCurveTo(-50, -250, 16, -260); u.lineTo(24, -140); u.lineTo(-110, -132); u.closePath(); };
    q.beginPath(); for (let x = -102; x < 24; x += 15) { q.moveTo(x, -134); q.lineTo(x, -114); } strich(q, 13, INK); strich(q, 6, COL.gold);
    shape(q, decke, s.col, INK, L + 1); q.beginPath(); q.moveTo(-98, -148); q.lineTo(13, -155); strich(q, 9, "#fff"); shape(q, star(-76, -186, 10, 23), "#fff", INK, 4);
  }));
  at(c, -44, -246 - p.hopp, p.wipp, 1, () => {
    for (const d of [-1, 1]) at(c, d * 22, -28, d * (0.08 + p.wink) + p.winkt * 0.45 * (d > 0), 1, () => { rohr(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(d * 58, 4, d * 64, -70); }, 17, s.col); shape(c, ell(d * 64, -80, 14), "#fff", INK, 4); });
    // Bein: Oberschenkel von der Hüfte nach vorn, Knie auf der Decke, Unterschenkel federt beim Hüpfen nach
    const knie = [52, 26], fuss = [42 - p.hopp * 0.5, 84 + p.hopp * 0.4];
    rohr(c, q => { q.moveTo(...knie); q.lineTo(...fuss); }, 19, "#fff");
    c.beginPath(); c.moveTo(mix(knie[0], fuss[0], 0.62) - 9, mix(knie[1], fuss[1], 0.62)); c.lineTo(mix(knie[0], fuss[0], 0.62) + 9, mix(knie[1], fuss[1], 0.62) + 1); strich(c, 7, s.col);
    rohr(c, q => { q.moveTo(-8, 8); q.quadraticCurveTo(30, 4, ...knie); }, 32, "#33457c"); c.beginPath(); c.moveTo(-4, 1); c.quadraticCurveTo(30, -3, 50, 17); strich(c, 7, "#5a70b4");
    at(c, fuss[0], fuss[1] + 8, 0.12, 1, () => { shape(c, q => { q.moveTo(-16, -15); q.lineTo(11, -15); q.quadraticCurveTo(18, -2, 40, 1); q.quadraticCurveTo(45, 15, 33, 16); q.lineTo(-16, 16); q.closePath(); }, s.col, INK, L); c.beginPath(); c.moveTo(-13, 12); c.lineTo(35, 12); strich(c, 5, "#fff"); });
    blit(c, layer("eisberg-reiter" + s.ch + s.col, -110, -190, 110, 34, q => {
      const trikot = u => { u.moveTo(-26, -44); u.lineTo(26, -44); u.quadraticCurveTo(34, -20, 30, 6); u.quadraticCurveTo(4, 24, -32, 22); u.quadraticCurveTo(-36, -20, -26, -44); u.closePath(); };
      shape(q, trikot, s.col, null); inside(q, trikot, () => { q.fillStyle = "#fff"; q.fillRect(-40, -18, 80, 11); q.fillStyle = "rgba(10,18,50,.22)"; q.fillRect(-40, -50, 20, 80); }); shape(q, trikot, null, INK, L);
      drawHead(q, s.ch, 0, -76, 45, { dir: 1, mood: "happy", look: 0, t: 0 });
    }));
  });
}
/** Schneeballen [x, y, r] mit gemeinsamer Kontur, unten bläulich */
const ballen = (c, alle) => { const l = alle.filter(b => b[2] > 5); for (const [col, dick, hoch] of [[INK, L, 0], ["#b5e4f8", 0, 0], ["#fff", -2, 0.24]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y - r * hoch, r + dick, 0, TAU); } c.fill(); } };
/** Schneefontäne aus dem Rüssel: schlanker Strahl, der oben aufspringt und zu beiden Seiten in Bögen fällt; darauf liegt der Ball. h Höhe 0..1; 0,0 = Rüsselspitze */
const fontHoehe = (h, takt) => -76 * h - 4 * Math.sin(takt * Math.PI) ** 2;
function fontaene(c, h, t) {
  if (h < 0.05) return;
  const takt = Math.max(0, t - STAMPF) / TAKT, y = fontHoehe(h, takt), w = Math.min(1.1, h), schwung = 4 * Math.sin(takt * Math.PI);
  // Tropfen lösen sich von den Bögen und fallen weiter
  ballen(c, [-1, 1].flatMap(d => [0, 0.33, 0.67].map(o => { const u = (takt * 0.6 + o + (d > 0 ? 0.15 : 0)) % 1; return [d * (54 + 12 * u) * w, y + (24 + 56 * u * u) * w, 10 * w * (1 - u * u)]; })));
  // Strahl und zwei überfallende Bögen mit je zwei Spitzen
  const strahl = q => { q.moveTo(-12, 6); q.quadraticCurveTo(-8, y * 0.5, -17, y + 6); q.lineTo(17, y + 6); q.quadraticCurveTo(8, y * 0.5, 12, 6); q.closePath(); };
  const bogen = d => q => { q.moveTo(0, y - 10); q.bezierCurveTo(d * 26 * w, y - 34 * w, d * 60 * w, y - 26 * w, d * 62 * w, y + (26 + schwung) * w); q.quadraticCurveTo(d * 50 * w, y + 4 * w, d * 40 * w, y + 4 * w); q.quadraticCurveTo(d * 38 * w, y + 12 * w, d * 35 * w, y + (30 - schwung) * w); q.bezierCurveTo(d * 28 * w, y + 12 * w, d * 18 * w, y + 12 * w, d * 9 * w, y + 32 * w); q.closePath(); };
  const alle = [strahl, bogen(-1), bogen(1)];
  for (const f of alle) shape(c, f, INK, INK, L * 2);
  for (const f of alle) shape(c, f, "#fff", null);
  // Strömungslinien laufen mit dem Schnee nach oben und über die Bögen nach unten
  c.save(); c.setLineDash([24, 13]); c.lineDashOffset = -t * 420; c.beginPath();
  for (const d of [-1, 1]) { c.moveTo(d * 4, 2); c.quadraticCurveTo(d * 2, y * 0.5, d * 7, y + 10); c.moveTo(d * 16 * w, y - 2); c.quadraticCurveTo(d * 46 * w, y - 16 * w, d * 55 * w, y + 12 * w); }
  strich(c, 4.5, "#6cc6ee"); c.restore();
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
/** Schneestoß: schießt aus der Rüsselspitze (x0, y0) nach vorn, biegt schräg zum Ziel (x1, y1) ab und wird immer dicker; am Ende läuft er aus */
function schneestoss(c, t, x0, y0, x1, y1) {
  const vorn = eo((t - PUSTEN) / 0.12), hinten = smooth((t - ABRISS) / 0.08); if (vorn < 0.04 || hinten > 0.96) return;
  const xm = mix(x0, x1, 0.5), ym = mix(y0, y1, 0.22), dick = u => mix(17, 46, u);
  // Ort auf der Bahn, q quer dazu in Strahlbreiten
  const ort = (u, q) => { const m = 1 - u, dx = m * (xm - x0) + u * (x1 - xm), dy = m * (ym - y0) + u * (y1 - ym), l = Math.hypot(dx, dy) || 1, b = q * dick(u); return [m * m * x0 + 2 * m * u * xm + u * u * x1 - dy / l * b, m * m * y0 + 2 * m * u * ym + u * u * y1 + dx / l * b]; };
  const l = []; for (let i = 0; i < 14; i++) { const u = (i / 14 + t * 2.4) % 1; if (u <= vorn && u >= hinten) l.push([...ort(u, [0.1, -0.22, 0.24][i % 3]), dick(u) * [0.9, 0.78, 0.84][i % 3]]); }
  for (let u = hinten; u <= vorn; u += 0.12) l.push([...ort(u, 0), dick(u) * 0.8]);
  ballen(c, l);
  // Tempolinien folgen der Bahn
  c.beginPath(); for (const [q, o] of [[-0.5, 0.1], [0, 0.45], [0.45, 0.75]]) { const a = Math.max(hinten, (t * 3 + o) % 1 * 0.6 + 0.06), b = Math.min(vorn, a + 0.32); if (b - a < 0.1) continue; c.moveTo(...ort(a, q)); for (let k = 1; k <= 4; k++) c.lineTo(...ort(mix(a, b, k / 4), q)); } strich(c, 8, "#8fd3f3");
}
/** Schneewolke am Gegner, vom Strahl nach hinten geblasen (+x): Schopf und Schuh schauen heraus. 0,0 = Boden, in Welteinheiten */
const WOLKE = [[-30, -60, 32], [-40, -28, 24], [12, -58, 44], [66, -78, 42], [70, -36, 40], [116, -104, 32], [122, -54, 38], [104, -14, 24], [166, -84, 24], [164, -34, 26], [202, -112, 14], [210, -58, 15]];
/** Bälle der platzenden Wolke [Weite, Höhe, Größe] */
const WEG = [[190, 210, 20], [230, 110, 22], [150, 30, 17]];
function schneewolke(c, t) {
  const g = back((t - PUSTEN - 0.08) / 0.12), k = clamp((t - ABRISS - 0.03) / 0.13, 0, 1); if (g < 0.05 || t < PUSTEN + 0.08 || k >= 1) return;
  // danach zerplatzt sie: wenige Bälle fliegen im Bogen vom Würfel weg, jeder zieht zwei kleinere nach
  const l = k ? [] : WOLKE.map(([x, y, r], i) => [(x + 30) * g - 30, y * g, r * g * (1 + 0.06 * Math.sin(t * 30 + i * 2))]);
  if (k) for (const [vx, vy, r] of WEG) for (const n of [0, 1, 2]) { const u = Math.max(0, k * 1.1 - n * 0.13); l.push([84 + vx * u, -84 - vy * u + 150 * u * u, (r - n * 5) * (1 - k * k)]); }
  ballen(c, l);
  c.beginPath(); for (const [x, y, r] of l) if (r > 26) { c.moveTo(x + r * 0.62, y + r * 0.1); c.arc(x, y - r * 0.1, r * 0.64, 0.3, 1.5); } strich(c, 6, "#b5e4f8");
  for (const [x, y, w] of [[96, -178, 1], [214, -160, -1]]) flocke(c, x * g + 90 * eo(k), y * g + 60 * k, 32 * g * (1 - k), w * t * 5);
}
/** Schneewolke, unter der das Mammut verschwindet: quillt aus dem Loch, halb so hoch wie das Tier, und sackt dann auseinander */
const DECKE = [[-250, -20, 36], [-196, -62, 50], [-128, -112, 58], [-52, -150, 62], [34, -162, 64], [116, -124, 58], [186, -72, 50], [240, -24, 38], [-90, -52, 66], [10, -76, 76], [106, -48, 64], [-170, -14, 44], [170, -14, 44], [0, -10, 50], [286, -40, 46], [318, -12, 34]];
function abgang(c, t) {
  const g = smooth((t - WOLKE_AB) / 0.11), k = clamp((t - WOLKE_AB - 0.12) / (SAUBER - WOLKE_AB - 0.12), 0, 1); if (t < WOLKE_AB || k >= 1) return;
  const l = DECKE.map(([x, y, r], i) => [x * mix(0.85, 1, g) * (1 + 0.15 * k), y * g * (1 - k) + 10 * k, r * back((t - WOLKE_AB - i % 3 * 0.012) / 0.09) * (1 - k ** 1.5)]);
  ballen(c, l);
  c.beginPath(); for (const [x, y, r] of l) if (r > 30 && y < -40) { c.moveTo(x + r * 0.62, y + r * 0.1); c.arc(x, y - r * 0.1, r * 0.64, 0.3, 1.5); } strich(c, 7, "#b5e4f8");
}

const dreh = ([x, y], [px, py], w) => [px + (x - px) * Math.cos(w) - (y - py) * Math.sin(w), py + (x - px) * Math.sin(w) + (y - py) * Math.cos(w)];
/** Haltung zur Zeit t: aufbäumen und pusten, mit Stampfer landen, dann im Takt marschieren und tröten */
function haltung(t) {
  const k = t - KNALL, baeum = k < 0.12 ? eo(k / 0.12) : 1 - clamp((t - ABRISS - 0.02) / (STAMPF - ABRISS - 0.02), 0, 1) ** 2, n = Math.max(0, t - STAMPF), takt = n / TAKT, hub = Math.sin(takt % 1 * Math.PI), links = Math.floor(takt) % 2 === 0;
  // Abgang: kurz ducken und aufrecht im Schnee versinken, Haarschopf und winkender Reiter zuletzt
  const a = t - AB, duck = Math.sin(clamp(a / 0.07, 0, 1) * Math.PI), sinkt = clamp((a - 0.02) / 0.24, 0, 1), gruss = back((a - 0.03) / 0.1);
  const hoch = back((t - ABRISS - 0.08) / 0.13), pust = eo(k / 0.08), nach = Math.sin(n * 26) * Math.exp(-n * 5);
  const p = {
    baeum: -0.17 * baeum + 0.05 * Math.sin(sinkt * 9), x: -44 * baeum, hebe: 470 * sinkt ** 2, stauch: 1 - 0.08 * duck - (n < 0.14 ? 0.09 * Math.sin(n / 0.14 * Math.PI) : 0), pust, hoch, gruss, tritt: 0.75 * baeum, wulst: t < ABRISS ? (t - PUSTEN + 0.05) / 0.08 : (takt % 1) * 1.5 - 0.2,
    kopf: 0.17 * baeum * pust - 0.2 * hoch - 0.06 * gruss + 0.04 * Math.sin(takt * Math.PI), ohr: 0.5 * baeum + 0.4 * nach + 0.5 * hub, fell: 0.22 * baeum - 0.2 * nach + 0.07 * Math.sin(takt * Math.PI), schweif: 2.3 * hoch + 0.3 * Math.sin(t * 14),
    bein: links ? [0, 26 * hub, 14 * hub, 0] : [14 * hub, 0, 0, 26 * hub], hopp: 20 * hub + 10 * baeum, wipp: -0.1 * baeum + 0.12 * Math.sin(takt * Math.PI), wink: 0.16 * Math.sin(takt * TAU), winkt: sinkt > 0 ? Math.sin(a * 40) : 0, blick: hoch > 0.5 ? [0.6, -0.9] : [1, 0.5], lid: 1, mund: Math.max(baeum, hoch), hals: [KOPF[0], KOPF[1] - 18 * hoch - 34 * gruss],
  };
  const spitze = dreh(dreh(ruessel(p)[3].map((v, i) => v + p.hals[i]), p.hals, p.kopf), HUEFTE, p.baeum);
  return { ...p, spitze: [spitze[0] + p.x, spitze[1] * p.stauch - SOCKEL + p.hebe] };
}
/** Lage des Gegners vor dem Mammut (in dessen Blickrichtung), k Welteinheit in Feldmaß */
const ziel = s => ({ x: (s.gegner0 / s.gr - s.X) * s.blick, k: 1 / s.gr });
/** Ball: hüpft im Takt auf der Fontäne, fliegt im Bogen auf den Eiswürfel und springt von dort weg */
function ballOrt(s, t) {
  const oben = z => { const { spitze: [x, y] } = haltung(Math.min(z, WURF)); const takt = Math.max(0, z - STAMPF) / TAKT; return [x + 5 * Math.sin(takt * Math.PI), y + fontHoehe(back((z - STAMPF) / 0.12), takt) - 26 - 7 * Math.sin(takt % 1 * Math.PI)]; };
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
  const front = box(-128, OBEN, 256, UNTEN - OBEN, 12); shape(q, front, "rgba(226,250,255,.22)", null);
  inside(q, front, () => {
    // klar über dem Gesicht, zum Rand hin gefroren
    for (const [r, col] of [[140, "rgba(96,196,240,.4)"], [156, "rgba(214,246,255,.6)"]]) { q.fillStyle = col; q.beginPath(); q.rect(-140, -160, 280, 310); ell(0, 0, r * 0.88, r)(q); q.fill("evenodd"); }
    q.beginPath(); q.moveTo(-112, 104); q.lineTo(-112, 60); q.moveTo(-112, 34); q.lineTo(-112, 32); q.moveTo(90, 118); q.lineTo(112, 96); strich(q, 11, "#fff");
    for (const [x, y, r] of [[112, 62, 7], [106, 40, 4.5], [-86, 118, 6]]) shape(q, ell(x, y, r), null, "#fff", 4);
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
      const n = reducedMotion() ? -1 : k - (TREFFER - FROST), frei = n > 0.05, m = r / 100, g = (n < 0 && reducedMotion() ? 1 : back((k - 0.04) / 0.09)) * (k < 1 ? 1 : e), zittern = n > -0.5 && n < 0 ? Math.sin(k * 75) * 3.5 : 0, ruck = n > 0 && !frei ? Math.sin(n / 0.05 * Math.PI) * 0.09 : 0;
      const bild = (c, fn) => at(c, p.x + zittern, p.y + UNTEN * m, zittern * 0.006, g * m * (1 + ruck), () => { c.lineJoin = c.lineCap = "round"; c.translate(0, -UNTEN); fn(); }, g * m * (1 - ruck));
      return {
        mood: "sad", dx: frei ? Math.sin((n - 0.05) * 70) * 6 : zittern, rot: frei ? Math.sin((n - 0.05) * 70) * 0.16 : 0,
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
    const tor = welt(s, 0, 0).x, x = (s.gegner0 = (s.pos[1 - s.i] - tor) * s.dir) / s.ende, platz = 262 + 45 / s.ende;
    s.blick = x < 320 ? -1 : 1; s.X = s.blick < 0 ? clamp(x + platz, 380, 580) : clamp(x - platz, 150, 262);
    a.shake(12);
  },
  back(c, s, a) {
    const t = s.t, k = t - KNALL, X = s.X;
    RISSE.forEach((z, i) => einmal(s, "riss" + i, z, () => { a.shake(9 + i * 4); splitter(s, a, X, -60, 6, 0.5); }));
    einmal(s, "knall", KNALL, () => { a.shake(26); for (const d of [-1, 1]) splitter(s, a, X + d * 200, -150, 7, 0.8); });
    einmal(s, "stampf", STAMPF, () => a.shake(18)); einmal(s, "weg", WOLKE_AB, () => a.shake(14)); einmal(s, "treffer", TREFFER, () => a.shake(10));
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
      const p = haltung(t), raus = back(k / 0.12), gr = mix(IM_EIS.gr, 1, raus), sinkt = 0.9 * p.hebe, z = ziel(s);
      loch(c, smooth((t - AB + 0.04) / 0.06) * smooth((SAUBER - t) / 0.05), () => {
        at(c, 0, sinkt, 0, 1, () => reste(c), 1 + 0.45 * (1 - eo(k / 0.14)));
        scherben(c, k); brocken(c, k);
        at(c, 0, sinkt, 0, 1, () => scholle(c));
        at(c, mix(IM_EIS.x, 0, raus) + p.x, p.hebe - SOCKEL * raus, 0, gr, () => {
          at(c, ...HUEFTE, p.baeum, 1, () => { c.translate(-HUEFTE[0], -HUEFTE[1]); rumpf(c, p); reiter(c, s, p); at(c, ...p.hals, p.kopf, 1, () => kopf(c, p)); });
        }, gr * p.stauch);
        at(c, ...p.spitze, 0, 1, () => fontaene(c, back((t - STAMPF) / 0.12) * (1 - smooth((t - WURF) / 0.06)), t));
        if (t > STAMPF && t < WURF) drawBall(c, s.skin, ...ballOrt(s, t), 34 * eo((t - STAMPF) / 0.05), t * 13, c.globalAlpha);
      });
      if (t > PUSTEN) schneestoss(c, t, ...p.spitze, z.x + 24 * z.k, -52 * z.k);
      wall(c, Math.max(1 - smooth(k / 0.1), back((t - AB) / 0.08) * smooth((SAUBER - t) / 0.06)));
      spritzer(c, k, 240, 1300, 9); spritzer(c, t - STAMPF, 240, 800, 5); abgang(c, t);
    });
  },
  front(c, s) {
    const t = s.t; if (t < KNALL) return;
    feld(c, s, () => {
      c.translate(s.X, 0); c.scale(s.blick, 1);
      const z = ziel(s); at(c, z.x, 0, 0, z.k, () => schneewolke(c, t));
      if (t >= WURF) drawBall(c, s.skin, ...ballOrt(s, t), 34, t * 13, c.globalAlpha);
    });
  },
  ton({ osc, noise }) {
    // Grollen, zwei Lidschläge, Risse, Klirren
    noise(0.3, 0.34, "lowpass", 140, 1, 0, 520); osc("sine", 46, 95, 0.3, 0.3, 0);
    for (const [t, f] of [[AUGEN, 520], [0.33, 700]]) osc("sine", f, f * 1.5, 0.07, 0.16, t);
    RISSE.forEach((t, i) => { noise(0.05, 0.3, "highpass", 2600 + i * 500, 1, t); osc("square", 1500 + i * 300, 260, 0.05, 0.1, t); });
    noise(0.16, 0.5, "lowpass", 900, 1, KNALL, 200); noise(0.4, 0.26, "highpass", 4200, 1, KNALL, 7500);
    // Schneestoß, der Gegner friert ein
    noise(0.22, 0.34, "bandpass", 700, 1, PUSTEN, 2600); [2093, 2637, 3136].forEach((f, i) => osc("sine", f, f * 0.98, 0.3, 0.08, ABRISS + 0.06 + i * 0.04));
    // Stampfer und Törööö im Takt
    osc("sine", 95, 38, 0.22, 0.5, STAMPF); [1, 2].forEach(i => osc("sine", 80, 42, 0.12, 0.3, STAMPF + i * TAKT));
    for (const [art, f, v] of [["sawtooth", 1, 0.2], ["square", 1.01, 0.07], ["sawtooth", 1.5, 0.07]]) { osc(art, 330 * f, 660 * f, 0.1, v, STAMPF); osc(art, 660 * f, 700 * f, 0.16, v, STAMPF + 0.1); osc(art, 700 * f, 520 * f, 0.2, v, STAMPF + 0.26); }
    // Wurf, Versinken im Schnee, der Ball knackt den Würfel
    osc("sine", 160, 420, 0.09, 0.2, AB + 0.02); osc("sine", 280, 60, 0.2, 0.25, AB + 0.04); noise(0.2, 0.36, "lowpass", 900, 1, WOLKE_AB, 160);
    osc("triangle", 520, 180, 0.07, 0.3, TREFFER); noise(0.1, 0.34, "highpass", 3200, 1, TREFFER + 0.03, 7000); [2793, 3520].forEach((f, i) => osc("sine", f, f * 0.96, 0.1, 0.07, TREFFER + 0.04 + i * 0.03));
  },
};
