// Der dritte Höcker: Das Kamel zählt nach. Eins, zwei, und da hinten hält einer unter der Wolldecke ganz still.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, mix, poly, rohr, shape, smooth, strich } = K, M = K.M;
const L = 5, FELL = "#dd9b4c", FELLD = "#b36f2c", FELLH = "#f6cb84", ZOTT = "#8f5122", ZOTTD = "#6b3815", WOLLE = "#e9b061", WOLLED = "#c08038", WOLLEH = "#ffdd9c", ROST = "#d2492a", TUERK = "#19c3b8", HIMB = "#e8326f", GOLD = "#ffd34d";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);

const H1 = 836, H2 = 574, H3 = 352, SITZ = 706, MULDE = 350; // Höcker eins, zwei, der falsche dritte; Sattel und seine Höhe
const rumpf = q => {
  q.moveTo(300, -250); q.bezierCurveTo(300, -336, 350, -352, 440, -346); q.bezierCurveTo(510, -346, 500, -494, H2, -494); q.bezierCurveTo(650, -494, 636, -350, 690, -344);
  q.bezierCurveTo(772, -344, 756, -506, H1, -506); q.bezierCurveTo(916, -506, 900, -372, 952, -330); q.bezierCurveTo(1000, -280, 980, -186, 900, -166); q.bezierCurveTo(760, -132, 560, -140, 430, -166); q.bezierCurveTo(340, -166, 300, -200, 300, -250); q.closePath();
};
function zottel(c, x, y) {
  form(c, q => { q.moveTo(x - 52, y + 54); q.quadraticCurveTo(x - 44, y + 2, x - 14, y - 4); q.quadraticCurveTo(x - 16, y - 24, x - 2, y - 30); q.quadraticCurveTo(x, y - 14, x + 8, y - 12); q.quadraticCurveTo(x + 14, y - 26, x + 28, y - 26); q.quadraticCurveTo(x + 22, y - 8, x + 30, y + 4); q.quadraticCurveTo(x + 48, y + 18, x + 52, y + 54); q.quadraticCurveTo(x + 40, y + 46, x + 34, y + 62); q.quadraticCurveTo(x + 22, y + 46, x + 12, y + 68); q.quadraticCurveTo(x, y + 48, x - 14, y + 66); q.quadraticCurveTo(x - 22, y + 46, x - 34, y + 62); q.quadraticCurveTo(x - 40, y + 46, x - 52, y + 54); q.closePath(); }, ZOTT, () => { fleck(c, x + 24, y + 14, 10, 22, "#b87236", -0.4); fleck(c, x - 40, y + 50, 24, 40, ZOTTD); });
}
function koerper(c) {
  form(c, rumpf, FELL, () => {
    c.beginPath(); c.moveTo(280, -230); c.bezierCurveTo(420, -170, 800, -170, 1000, -262); c.lineTo(1000, -100); c.lineTo(280, -100); c.closePath(); c.fillStyle = FELLD; c.fill();
    for (const [x, y] of [[H2, -470], [H1, -482]]) fleck(c, x + 34, y + 62, 13, 46, FELLH, -0.28);
    c.beginPath(); for (const [x, y] of [[520, -232], [596, -210], [810, -222], [880, -240], [460, -226]]) { c.moveTo(x, y); c.quadraticCurveTo(x + 9, y + 12, x + 18, y); } strich(c, 4, "#8f5122");
  }, L + 1);
  // Zottel auf den echten Höckern
  zottel(c, H2, -494); zottel(c, H1, -506);
}
function bein(c, hx, hy, fx, fy, vorn, hinten) { // Knie aus der Beinlänge, damit das Kamel wirklich in die Knie geht
  const l = 195, d = Math.min(l - 1, Math.hypot(fx - hx, fy - 16 - hy)), o = Math.sqrt(l * l - d * d) / 2 * (vorn ? 1 : -0.8), kx = (hx + fx) / 2 + o, ky = (hy + fy - 16) / 2 - 4, F = hinten ? FELLD : FELL;
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); strich(c, 60, INK); c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy - 18); strich(c, 42, INK);
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); strich(c, 49, F); c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy - 18); strich(c, 31, F);
  shape(c, ell(kx, ky, 29, 26), F, INK, 4); fleck(c, kx + 6, ky - 6, 12, 8, hinten ? "#c98444" : FELLH); fleck(c, kx, ky, 0.1, 0.1, F);
  form(c, q => { q.moveTo(fx - 34, fy + 2); q.quadraticCurveTo(fx - 36, fy - 30, fx + 2, fy - 32); q.quadraticCurveTo(fx + 46, fy - 30, fx + 48, fy - 2); q.quadraticCurveTo(fx + 6, fy + 9, fx - 34, fy + 2); q.closePath(); }, hinten ? "#9a5a26" : ZOTT, () => fleck(c, fx + 14, fy - 26, 22, 6, "#b87236")); c.beginPath(); c.moveTo(fx + 20, fy - 14); c.lineTo(fx + 24, fy + 2); strich(c, 4, INK);
}
function sattel(c, t) {
  // flacher Sattel, der sich in die Mulde schmiegt, darunter die Decke
  const p = q => { q.moveTo(636, -352); q.quadraticCurveTo(SITZ, -330, 776, -356); q.lineTo(790, -196); q.quadraticCurveTo(SITZ, -176, 622, -196); q.closePath(); };
  for (let i = 0; i < 7; i++) { const x = 634 + i * 24; rohr(c, q => { q.moveTo(x, -192); q.lineTo(x + Math.sin(t * 8 + i) * 3, -170); }, 7, i % 2 ? HIMB : GOLD); }
  form(c, p, TUERK, () => { c.fillStyle = "#0d8f8f"; c.fillRect(600, -226, 220, 60); c.fillStyle = HIMB; c.fillRect(600, -318, 220, 26); c.fillRect(600, -232, 220, 20); c.fillStyle = "#ff84a8"; c.fillRect(600, -318, 220, 7); for (let i = 0; i < 5; i++) shape(c, poly([[SITZ - 74 + i * 37, -262 - 18], [SITZ - 58 + i * 37, -262], [SITZ - 74 + i * 37, -262 + 18], [SITZ - 90 + i * 37, -262]]), i % 2 ? HIMB : GOLD, INK, 3); }, L + 1);
}
// ---------- Kopf und Hals ----------
const kub = (P, u) => { const v = 1 - u; return [0, 1].map(j => v * v * v * P[j] + 3 * v * v * u * P[2 + j] + 3 * v * u * u * P[4 + j] + u * u * u * P[6 + j]); };
function hals(c, P) {
  const p = []; for (let k = 0; k <= 24; k++) p.push(kub(P, k / 24)); const li = [], re = [];
  p.forEach(([x, y], k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(24, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(66, 33, eo(k / 24 * 0.9)), nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; li.push([x + nx * w, y + ny * w]); re.push([x - nx * w, y - ny * w]); });
  // Zottelbart an der Unterseite des Halses
  c.beginPath(); for (let k = 3; k < 21; k += 3) { const [x, y] = li[k], [x2, y2] = li[k + 3], [mx, my] = p[k + 1]; c.moveTo(x, y); c.quadraticCurveTo(x + (x - mx) * 0.7, y + (y - my) * 0.7 + 8, x2, y2); } c.fillStyle = ZOTT; c.fill(); strich(c, L, INK);
  form(c, poly([...li, ...[...re].reverse()]), FELL, () => { c.beginPath(); li.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 38, FELLD); c.beginPath(); re.slice(4).forEach(([x, y], k) => { const [mx, my] = p[k + 4], X = mix(x, mx, 0.42), Y = mix(y, my, 0.42); k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); strich(c, 11, FELLH); }, L + 1);
  fleck(c, P[0] - 16, P[1] + 4, 74, 58, FELL);            // Ansatz verschwindet im Körper
}
function kopf(c, t, zaehlt, kaut) { // schaut nach +x, 0,0 = Halsende
  at(c, -30, -44, -0.5 - zaehlt * 0.2, 1, () => form(c, q => { q.moveTo(-10, 14); q.quadraticCurveTo(-34, -20, -8, -44); q.quadraticCurveTo(22, -24, 14, 12); q.closePath(); }, FELLD, () => fleck(c, 0, -12, 8, 18, "#f0a5a0")));
  const m = Math.sin(t * 16) * 5 * kaut;
  form(c, q => { q.moveTo(8, 24); q.lineTo(118, 26); q.quadraticCurveTo(134, 44 + m, 112, 55 + m); q.quadraticCurveTo(50, 60 + m, 4, 40); q.closePath(); }, FELLD);
  form(c, q => { q.moveTo(-42, 26); q.bezierCurveTo(-60, -40, -34, -92, 24, -90); q.bezierCurveTo(74, -88, 92, -46, 124, -38); q.bezierCurveTo(162, -32, 168, 12, 150, 30); q.bezierCurveTo(134, 44, 116, 28, 96, 34); q.bezierCurveTo(50, 46, -20, 58, -42, 26); q.closePath(); }, FELL, () => { fleck(c, 0, 42, 70, 22, FELLD); fleck(c, 128, 18, 50, 34, "#f8d9a8"); fleck(c, 34, -84, 34, 8, FELLH, 0.2); fleck(c, 60, 6, 17, 11, "rgba(255,110,120,.5)"); }, L + 1);
  c.beginPath(); c.moveTo(134, -14); c.quadraticCurveTo(144, -20, 150, -10); strich(c, 6, INK); c.beginPath(); c.moveTo(88, 32); c.quadraticCurveTo(80, 24, 82, 14); strich(c, 5, INK);
  at(c, -20, -16, -0.12, 1, () => form(c, q => { q.moveTo(-32, -44); q.quadraticCurveTo(-44, -78, -14, -84); q.quadraticCurveTo(-16, -104, 6, -104); q.quadraticCurveTo(10, -92, 20, -92); q.quadraticCurveTo(32, -102, 44, -92); q.quadraticCurveTo(36, -80, 42, -66); q.quadraticCurveTo(24, -72, 14, -56); q.quadraticCurveTo(4, -70, -8, -50); q.quadraticCurveTo(-18, -62, -32, -44); q.closePath(); }, ZOTT));
  // Augen: schwere Lider, dicke Wimpern; beim Zählen schielt es misstrauisch ganz nach hinten zum dritten Höcker
  for (const [x, y, r, i] of [[70, -40, 23, 1], [24, -36, 29, 0]]) {
    const lid = mix(0.6, i ? 0.06 : 0.36, zaehlt), ry = r * 1.08; shape(c, ell(x, y, r, ry), "#fff", INK, L);
    inside(c, ell(x, y, r - 1, ry - 1), () => { const px = x + r * mix(0.4, 0.6, zaehlt), py = y + r * mix(0.2, 0.16, zaehlt); fleck(c, px, py, r * 0.46, r * 0.5, INK); fleck(c, px + r * 0.12, py - r * 0.18, r * 0.15, r * 0.15, "#fff"); c.fillStyle = FELLD; c.fillRect(x - r, y - r * 1.2, r * 2, r * (0.2 + lid * 1.45)); });
    const ly = y - r + r * lid * 1.45, lw = Math.sqrt(Math.max(0.1, 1 - ((ly - y) / ry) ** 2)) * r;
    c.beginPath(); c.moveTo(x - lw, ly); c.lineTo(x + lw + 6, ly); for (const d of [0, 1, 2]) { c.moveTo(x + lw - d * 9, ly); c.lineTo(x + lw + 15 - d * 9, ly - 12 - d * 2); } strich(c, 6, INK);
    // Braue sitzt direkt über dem Auge: eine drückt aufs Lid, die andere geht hoch
    const by = i ? mix(y - r - 5, y - r - 11, zaehlt) : mix(y - r - 6, y - r + 7, zaehlt), n = i ? -5 : mix(0, 9, zaehlt);
    c.beginPath(); c.moveTo(x - r - 1, by + 5 - n * 0.4); c.quadraticCurveTo(x, by - 9 - (i ? zaehlt * 5 : 0), x + r + 1, by + 5 + n); strich(c, 13, ZOTTD);
  }
}
// ---------- Falscher Höcker ----------
/** Kopf des Gegners unter der Decke */
const versteckt = (c, s, k, t, still, w) => drawHead(c, s.gegner, H3 + w, mix(-290, -336, k), mix(54, 62, k), { dir: 1, mood: still ? "" : "sad", look: still ? -0.55 : 0, t });
function decke(c, s, k, t, zappel, still, zupf) { // k 0 = liegt flach, 1 = Buckel wie die echten; zupf: hinten angehoben
  const w = Math.sin(t * 46) * 7 * zappel, X = H3 + w, top = mix(-366, -494, k), hz = -zupf * 74, hi = q => { q.quadraticCurveTo(H3, -236, H3 - 60, -248 + hz * 0.1); q.quadraticCurveTo(H3 - 90, -252 + hz * 0.6, H3 - 108, -256 + hz); };
  // gleiche Glockenform wie Höcker eins und zwei
  const p = q => { q.moveTo(H3 - 108, -256 + hz); q.bezierCurveTo(H3 - 112, mix(-330, -372, k) + hz * 0.5, X - mix(90, 80, k), top, X, top); q.bezierCurveTo(X + mix(90, 78, k), top, X + mix(120, 72, k), mix(-352, -362, k), H3 + 128, -344); q.lineTo(H3 + 122, -256); hi(q); q.closePath(); };
  for (let i = 0; i < 11; i++) { const x = H3 - 100 + i * 21.5, y = -254 + (i < 3 ? hz * (1 - i * 0.33) : 0); rohr(c, q => { q.moveTo(x, y); q.lineTo(x + Math.sin(t * 9 + i) * 3 + w * 0.3, y + 22); }, 7, i % 2 ? ROST : "#ff8a4c"); }
  form(c, p, WOLLE, () => {
    fleck(c, X - 92, -340, 34, 120, WOLLED, 0.14);
    c.beginPath(); for (let i = -4; i < 6; i++) { c.moveTo(X + i * 22, -510); c.quadraticCurveTo(X + i * 32, -390, H3 + i * 32, -245); } strich(c, 3, "rgba(150,90,30,.22)");
    fleck(c, X + 34, top + 62, 12, 44 * Math.max(0.1, k), WOLLEH, -0.28); c.beginPath(); c.moveTo(H3 + 140, -272); c.lineTo(H3 + 100, -272); hi({ quadraticCurveTo: (a, b, d, e) => c.quadraticCurveTo(a, b - 18, d, e - 18) }); strich(c, 13, ROST);
  }, L + 1);
  if (k > 0.6) { // Vorn ein Guckloch: der Gegner hält ganz still
    const o = smooth((k - 0.6) / 0.4), auf = q => { q.moveTo(X, -404); q.bezierCurveTo(X + 48 * o, -402, X + 66 * o, -350, X + 66 * o, -240); q.lineTo(X - 66 * o, -240); q.bezierCurveTo(X - 66 * o, -350, X - 48 * o, -402, X, -404); q.closePath(); };
    inside(c, auf, () => { c.fillStyle = "#4a2116"; c.fillRect(X - 130, -500, 260, 300); versteckt(c, s, k, t, still, w); }); shape(c, auf, null, INK, 15); shape(c, auf, null, WOLLED, 6);
    for (const d of [-1, 1]) hand(c, X + d * 68 * o, -300, 16 * o);
    at(c, X + 8, -254, 0, o, () => drawWornShoe(c, undefined, 0, 0, 31, 1, team(1 - s.i), 0, 0));
  }
  at(c, H3 + 82, -352, 0.12, 0.8 * Math.max(0, k), () => { form(c, box(-20, -18, 40, 36, 5), ROST); c.setLineDash([6, 5]); shape(c, box(-14, -12, 28, 24, 3), null, "#fff", 3); c.setLineDash([]); });
  if (k > 0.5) { // angeklebtes Haarbüschel, schief wie eine Perücke
    at(c, X, top + 2, 0.14 + Math.sin(t * 30) * 0.05 * zappel, k, () => zottel(c, 0, 0));
    for (const [x, y, a] of [[-33, 64, -0.95], [34, 62, 0.95]]) at(c, X + x, top + y, a, k, () => { form(c, box(-21, -8, 42, 16, 2), "#f4f7ff", () => { c.fillStyle = "#c5cfe8"; c.fillRect(-30, 3, 60, 8); }, 4); });
  }
}
function dunkel(c, k) { c.save(); c.fillStyle = K.lin(c, -300, 340, [[0, `rgba(9,14,48,${0.6 * k})`], [0.8, `rgba(9,14,48,${0.5 * k})`], [1, `rgba(9,14,48,${0.2 * k})`]]); c.fillRect(-300, -400, W + 600, 730); c.beginPath(); box(M - 166, -30, 332, 176, 12)(c); c.fillStyle = `rgba(12,18,58,${0.92 * k})`; c.fill(); c.restore(); }
function vogel(c, t) {
  const h = Math.max(0, Math.sin(t * 20)) * 5; c.translate(0, -h);
  rohr(c, q => { q.moveTo(-6, -6); q.lineTo(-8, 6 + h); q.moveTo(8, -6); q.lineTo(10, 6 + h); }, 4, "#ff8a1f");
  form(c, q => { q.moveTo(-26, -22); q.lineTo(-54, -34); q.lineTo(-46, -14); q.closePath(); }, "#d8447c");
  form(c, ell(0, -30, 31, 28), "#ff6b9d", () => { fleck(c, 6, -12, 28, 14, "#ffd6e4"); fleck(c, -4, -54, 22, 7, "#ffa3c4"); }); form(c, q => { q.moveTo(-4, -34); q.quadraticCurveTo(-34, -36, -30, -14); q.quadraticCurveTo(-8, -12, -4, -34); }, "#d8447c", null, 4);
  form(c, poly([[26, -40], [48, -32], [27, -24]]), GOLD, null, 4); shape(c, ell(13, -40, 9.5, 11), "#fff", INK, 4); fleck(c, 14, -36, 4.5, 5, INK); rohr(c, q => { q.moveTo(0, -58); q.quadraticCurveTo(-6, -72, -16, -72); }, 4, "#d8447c");
}
function kaefer(c, t) { // Prüfer mit Klemmbrett: drei Striche, der letzte in Pink
  const B = "#8f7bff", BD = "#5b48c8", BH = "#c9bdff", KP = "#6f5be0";
  for (const [a, b] of [[-34, -42], [-12, -14], [10, 14]]) rohr(c, q => { q.moveTo(a, -18); q.lineTo(b, 0); }, 5, KP);
  form(c, q => { q.moveTo(-54, -14); q.bezierCurveTo(-62, -78, 12, -90, 20, -30); q.quadraticCurveTo(20, -12, 0, -12); q.closePath(); }, B, () => { fleck(c, -20, -12, 50, 14, BD); fleck(c, -26, -64, 20, 7, BH, -0.2); }); c.beginPath(); c.moveTo(-20, -73); c.quadraticCurveTo(-32, -40, -26, -12); strich(c, 4, INK);
  form(c, ell(26, -50, 26, 25), KP); rohr(c, q => { q.moveTo(12, -70); q.quadraticCurveTo(4, -96, -10, -94); q.moveTo(34, -74); q.quadraticCurveTo(36, -98, 48, -100); }, 4, KP);
  for (const x of [18, 39]) { shape(c, ell(x, -60, 11.5, 13.5), "#fff", INK, 4); fleck(c, x + 2, -65, 5, 5.5, INK); }
  c.beginPath(); c.moveTo(26, -35); c.quadraticCurveTo(34, -39, 40, -34); strich(c, 4, INK);
  at(c, 88, -52, 0.08, 1, () => { form(c, box(-32, -40, 64, 74, 6), "#b87236"); shape(c, box(-25, -30, 50, 58, 3), "#fff", INK, 3.5); shape(c, box(-13, -47, 26, 13, 4), GOLD, INK, 4); for (const [x, f] of [[-14, HIMB], [1, INK], [15, INK]]) { c.beginPath(); c.moveTo(x, -17); c.lineTo(x, 17); strich(c, 8, f); } });
  rohr(c, q => { q.moveTo(14, -24); q.quadraticCurveTo(34, -8, 56, -24); }, 5, KP);
}
function zahl(c, s, x, y, k, txt, col, rot = 0) {
  if (k <= 0.02) return; at(c, x, y, rot, k, () => { c.save(); c.scale(s.dir, 1); c.font = "104px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = 30; c.strokeStyle = "#fff"; c.strokeText(txt, 0, 0); c.lineWidth = 19; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); });
}

export default {
  name: "Der dritte Höcker", satz: "Das Kamel hat plötzlich drei Höcker. Einer davon ist der Gegner.",
  momente: [0.35, 0.72, 1.24],
  szene: {
    dur: K.ENDE, still: 1.25, hoch: 372, ball: true, react: { opp: "dhWeg", me: "dhWeg" }, reaktionen: { dhWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { const k = smooth((s.t - 0.8) / 0.25) * aus(s, 0.24); if (k > 0.02) { dunkel(c, k); feld(c, s, () => glow(c, 560, -250, 640, "110,215,225", 0.42 * k, 0.75)); } },
    front(c, s, a) {
      const t = s.t, gr = mix(0.54, 0.94, smooth((t - 0.78) / 0.2)), off = mix(190, 46, (gr - 0.54) / 0.4), wx = x => x * gr + off, S = (ort(s, s.i) - off) / gr, O = (ort(s, 1 - s.i) - off) / gr;
      const lauf = smooth((t + 0.08) / 0.38), fort = Math.max(0, (t - 1.4) / 0.2), OFF = mix(-1250, 0, lauf) + fort ** 1.8 * 1100, geht = Math.max(1 - smooth((t - 0.24) / 0.07), smooth(fort * 4));
      const knie = smooth((t - 0.42) / 0.1) * (1 - smooth((t - 0.76) / 0.14)), bueck = smooth((t - 0.42) / 0.11) * (1 - smooth((t - 0.575) / 0.09)), wurf = smooth((t - 0.575) / 0.09) * (1 - smooth((t - 0.8) / 0.1)), dreh = smooth((t - 0.88) / 0.13) * (1 - smooth(fort * 3));
      const ph = OFF / 68, HY = knie * 112 - geht * Math.abs(Math.sin(ph)) * 13, kitzel = t > 1 ? Math.sin(t * 30) * 0.4 : 0;
      if (t > 0.04 && t < 0.36) K.staub(s, a, wx(OFF + 330), 60, 1, "rgba(255,224,170,.8)");
      K.einmal(s, "knie", 0.5, () => { a.shake(12); K.staub(s, a, wx(640), 300, 14, "rgba(240,200,140,.85)"); }); K.einmal(s, "auf", 0.9, () => { a.shake(6); });
      // Schütze: weicht vor dem Kamel aus, wird aufgeschaufelt und landet im Sattel
      const vor = smooth(t / 0.3), u = clamp((t - 0.575) / 0.25, 0, 1), GRX = 1090, sitzt = u >= 1;
      const sx = sitzt ? SITZ : mix(mix(S, GRX, vor), SITZ, smooth(u / 0.56)), sy = sitzt ? 0 : -Math.abs(Math.sin(vor * Math.PI * 3)) * 70 * (vor < 1 ? 1 : 0) - Math.sin(u * Math.PI) * 372 - MULDE * u + knie * 112 * u;
      const reiter = () => at(c, sx, sy, u > 0 && u < 1 ? -smooth(u / 0.5) * TAU + (u > 0.5 ? 0.16 : 0) : 0, mix(Math.min(1.5, 1 / gr), 1, u), () => { const q = sitzt ? back((t - 0.92) / 0.14) : 0, w = Math.sin(t * 9) * 6;
        if (sitzt) { rohr(c, z => { z.moveTo(-36, -44); z.quadraticCurveTo(-74, -70, -46, -146 - w); z.moveTo(36, -44); z.quadraticCurveTo(74, -70, 46, -146 - w); }, 14, s.col); drawBall(c, s.skin, 0, -172 - w, 36, 0.3); hand(c, -40, -150 - w, 16); hand(c, 40, -150 - w, 16); }
        drawHead(c, s.ch, 0, -56, 54, { dir: 1, mood: "happy", look: 0, t }); drawWornShoe(c, undefined, 12, -6 + q * 6, 25, 1, s.col, 0, 0); });
      // Gegner: schleicht nach hinten und hüpft unter die Decke
const spr = clamp((t - 0.13) / 0.15, 0, 1), rein = smooth((t - 0.42) / 0.13), gx = mix(O, 206 + OFF, smooth(spr)) + rein * 120, gy = -Math.sin(spr * Math.PI) * 130 - spr * 238 - rein * 20 + (t > 0.28 ? Math.sin(t * 40) * 4 : 0), drin = rein >= 1, zupf = smooth((t - 0.24) / 0.06) * (1 - smooth((t - 0.5) / 0.07)), kug = back((t - 0.5) / 0.14);
      const gegner = () => at(c, gx, gy + HY * (spr >= 1 ? 1 : 0), spr >= 1 ? 0.18 : spr * 0.5, mix(1 / gr, 1.4, spr), () => { drawHead(c, s.gegner, 0, -56, 54, { dir: 1, mood: spr >= 1 ? "" : "sad", look: spr >= 1 ? -0.5 : 0, t }); drawWornShoe(c, undefined, -14 - 8 * spr, -5, 23, -1, team(1 - s.i), 0, 0); });
      feld(c, s, () => {
        c.translate(off, 0); c.scale(gr, gr);
        K.schatten(c, 640 + OFF, 390, 0.32, 8); if (!sitzt) K.schatten(c, sx, 54 * (1 + sy / 700), 0.28, 4); if (!drin) K.schatten(c, gx, 52 * (1 - spr), 0.28, 4);
        const schritt = o => (geht > 0.02 ? [Math.cos(ph + o) * 62 * geht, -Math.max(0, Math.sin(ph + o)) * 50 * geht] : [0, 0]), B = (x, o, vorn, hinten) => { const f = schritt(o); bein(c, x, -206 + HY, x + (vorn ? 6 : 0) + f[0], f[1], vorn, hinten); };
        c.save(); c.translate(OFF, 0);
        // Schwanz und abgewandte Beine
        at(c, 312, -222 + HY, Math.sin(t * 9) * 0.12, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.bezierCurveTo(-34, -14, -58, 10, -62, 48); }, 14, FELL); at(c, -62, 48, 0.12, 1.05, () => form(c, q => { q.moveTo(-11, -4); q.quadraticCurveTo(-30, 36, -4, 66); q.quadraticCurveTo(26, 36, 11, -4); q.closePath(); }, ZOTT, () => fleck(c, -8, 26, 6, 20, "#b87236"))); });
        B(500, 2, false, true); B(900, 5, true, true);
        // Hals: traben, bücken, hochwerfen, nach hinten drehen
        const BA = [930, -246, 1070, -190, 1030, -400, 1078, -500], BB = [930, -246, 1060, -330, 1150, -260, 1096, -96 - 112], BW = [930, -246, 1060, -210, 1010, -420, 1010, -600], BD = [930, -246, 1160, -170, 1262, -520, 1100, -578];
        const N = BA.map((v, i) => { let w = mix(v, BB[i], bueck); w = mix(w, BW[i], wurf); return mix(w, BD[i], dreh); }); N[1] += 0;
        c.translate(0, HY);
        const blick = Math.cos(dreh * Math.PI), kr = mix(0.18 * geht * Math.sin(ph * 2) * 0.4, 0.5, bueck) - wurf * 0.7, nick = dreh > 0.9 ? Math.max(0, Math.sin((t - 1) * 26)) * 7 * (t < 1.22 ? 1 : 0) : 0;
        hals(c, N); at(c, N[6], N[7] - 6 + nick, mix(kr, 0, dreh), 1.18 * (Math.abs(blick) < 0.12 ? 0.12 : blick), () => kopf(c, t, smooth((dreh - 0.6) / 0.4), t < 0.9 ? 1 : 0), 1.18);
        if (u > 0.4 && !sitzt) { c.save(); c.translate(-OFF, -HY); reiter(); c.restore(); }
        koerper(c);
        if (sitzt) { c.save(); sattel(c, t); c.translate(0, -MULDE); at(c, SITZ, 0, Math.sin(t * 9) * 0.03, 1, () => { c.translate(-sx, 0); reiter(); }); c.restore(); }
        if (!sitzt) sattel(c, t);
        if (!drin && spr >= 1) { c.save(); c.translate(-OFF, -HY); gegner(); c.restore(); }
        decke(c, s, kug, t, smooth((t - 0.5) / 0.04) * (1 - smooth((t - 0.9) / 0.06)), t > 0.95, zupf);
        if (t > 0.94 && !fort) at(c, mix(150, H3 + 2, eo((t - 0.94) / 0.14)), mix(-760, -520, eo((t - 0.94) / 0.14)), kitzel * 0.2, 1.08, () => vogel(c, t));
        c.translate(0, -HY); B(424, 0, false, false); B(840, 3.4, true, false); c.restore();
        // Figuren vor dem Kamel
        if (spr < 1) gegner();
        if (t > 0.24 && !drin) { const hx = 262 + OFF, y = -330 + HY; hand(c, hx, y, 16); }
        if (u <= 0.4) reiter();
        if (!sitzt && u < 1) drawBall(c, s.skin, u > 0 ? sx + mix(84, -170, smooth(u / 0.5)) * (1 - smooth((u - 0.72) / 0.28)) : mix(-40, sx + 84, smooth(t / 0.4)), u > 0 ? sy - 30 - 60 * smooth(u / 0.4) - 88 * smooth((u - 0.72) / 0.28) : -30 - Math.abs(Math.sin(t * 15)) * 60 * (1 - vor), 40, t * 9);
        const kf = back((t - 0.94) / 0.15) * (1 - smooth(fort * 3)); if (kf > 0.02) at(c, 34, 8, 0, 1.5 * kf, () => kaefer(c, t));
        const ab = 1 - smooth(fort * 4); zahl(c, s, H1 - 6, -558, back((t - 0.98) / 0.1) * ab, "1", GOLD, 0.06); zahl(c, s, H2 - 8, -548, back((t - 1.06) / 0.1) * ab, "2", GOLD, -0.05); zahl(c, s, 146, -462, back((t - 1.14) / 0.1) * ab * 1.3, "3?", "#ff5f86", -0.08);
      });
    },
  },
};
