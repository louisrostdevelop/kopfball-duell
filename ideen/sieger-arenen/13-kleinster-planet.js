// Kleinster Planet (ausgearbeitet): ein Garten im All. Das Feld liegt auf dem Bauch einer winzigen Kugel, die döst, kichert und zwinkert.
// Ein Schuss über das Tor verschwindet hinter dem Horizont, kitzelt den Planeten am Rücken und kommt dem Schützen von hinten auf den Kopf: Trickschuss.
// Licht: warme Sonne links oben, kühler Widerschein vom türkisen Riesen rechts. Alles hängt nur von t ab und schließt sich nach PER Sekunden.
import * as K from "../kit.js";
import { fx } from "/js/ui/render/render.js";
const { FT, G, INK, M, TAU, W, at, box, clamp, drawBall, ell, glow, inside, layer, blit, lin, linX, mix, poly, rng, shape, smooth, star, strich } = K;

// ---------- Zeitplan ----------
const PER = 9.6, T_KICK = 1.2, T_DA = 3.9, T_TOR = 4.6, T_HICK = 6.3;
const uhr = t => ((t % PER) + PER) % PER;
/** Weich zwischen Stützwerten [Zeit, Wert] */
const bei = (u, S) => { let i = 1; while (i < S.length - 1 && S[i][0] < u) i++; const [a, v] = S[i - 1], [b, w] = S[i]; return mix(v, w, smooth((u - a) / (b - a))); };
const huepf = (u, a, b, h) => (u > a && u < b ? 4 * h * (u - a) * (b - u) / (b - a) ** 2 : 0);
/** Schwingung, die in die Schleife passt: n Wellen je Durchlauf */
const welle = (t, n, ph = 0) => Math.sin(TAU * n * t / PER + ph);

/** Kurzer Stoß: springt an und klingt in etwa 0,9 s aus (s = Sekunden seit dem Anstoß) */
const stoss = s => (s < -0.07 || s > 1.2 ? 0 : smooth((s + 0.07) / 0.12) * Math.exp(-3.4 * Math.max(0, s)) * smooth((1.2 - s) / 0.3));

// ---------- Kugel ----------
/** Breitbild (Handy quer): oben fehlt viel Himmel. Der Horizont liegt tiefer, die Aufbauten sind kleiner und weichen der Anzeige aus */
const BREIT = (globalThis.innerWidth || 16) / (globalThis.innerHeight || 9) > 2, je = (normal, handy) => (BREIT ? handy : normal);
const OBEN = je(105, 138), KA = 970, KB = 480, KY = OBEN + KB;
const breit = y => KA * Math.sqrt(1 - (Math.max(0, KY - y) / KB) ** 2);
const kante = x => KY - KB * Math.sqrt(Math.max(0, 1 - ((x - M) / KA) ** 2));
const HINTEN = 346, SINK = 122;
const kugel = (e = 0) => d => { d.ellipse(M, KY, KA + e, KB + e, 0, Math.PI, TAU); d.lineTo(M + KA + e, 1400); d.lineTo(M - KA - e, 1400); d.closePath(); };
/** Flacher Boden → Kugel */
const beule = (x, y) => { const t = (G - y) / (G - FT); if (t <= 0) return [x, y]; const u = (x - M) / K.tiefe(y) / KA, z = G - t * (G - HINTEN) + t * SINK * u * u; return [M + u * mix(KA, breit(z), Math.min(1, t * 1.5)), z]; };
const neig = x => { const u = (x - M) / KA; return Math.atan(KB / KA * u / Math.sqrt(1 - u * u)) * 1.45; };
const steh = (c, x, tief, s, fn) => at(c, x, kante(x) + tief, neig(x), s, fn);
const ort = (x, tief, s, lx, ly) => { const a = neig(x), k = Math.cos(a), q = Math.sin(a); return [x + (lx * k - ly * q) * s, kante(x) + tief + (lx * q + ly * k) * s]; };
function gebogen(b) {
  let p = [0, 0];
  return { save() { b.save(); }, restore() { b.restore(); }, rect() {}, clip() {}, beginPath() { b.beginPath(); }, stroke() { b.stroke(); }, fill() { b.fill(); }, closePath() { b.closePath(); },
    moveTo(x, y) { p = [x, y]; b.moveTo(...beule(x, y)); }, lineTo(x, y) { for (let i = 1; i <= 24; i++) b.lineTo(...beule(mix(p[0], x, i / 24), mix(p[1], y, i / 24))); p = [x, y]; },
    ellipse(x, y, ...r) { b.ellipse(...beule(x, y), ...r); }, setLineDash(d) { b.setLineDash(d); },
    set strokeStyle(v) { b.strokeStyle = v; }, set fillStyle(v) { b.fillStyle = v; }, set lineWidth(v) { b.lineWidth = v; }, set lineJoin(v) { b.lineJoin = v; }, set lineCap(v) { b.lineCap = v; }, set globalAlpha(v) { b.globalAlpha = v; } };
}
/** Nur der Himmel hinter der Kugel */
const dahinter = (c, fn) => { c.save(); c.beginPath(); c.rect(-1200, -900, W + 2400, 2600); kugel(3)(c); c.clip("evenodd"); fn(); c.restore(); };

// ---------- Licht ----------
const SCHATTEN = "rgba(74,12,96,.34)", KANTE = "rgba(255,240,196,.85)";
/** Alles innerhalb der Form, was die verschobene Form nicht deckt: Schattenseite oder Lichtkante */
const saum = (c, p, dx, dy, col) => { c.fillStyle = col; c.beginPath(); c.rect(-2000, -2000, 4000, 4000); c.save(); c.translate(dx, dy); p(c); c.restore(); c.fill("evenodd"); };
let spiegel = 1;                                          // -1, wenn eine Figur gespiegelt gezeichnet wird: das Licht bleibt links
/** Körper mit Schattenseite rechts unten, warmer Lichtkante links oben, dunkler Kontur */
function koerper(c, p, farbe, o = {}) {
  const { lw = 6, d = 9, k = 1, muster, licht = KANTE, dunkel = SCHATTEN } = o;
  shape(c, p, farbe, null); inside(c, p, () => { muster?.(); if (d) saum(c, p, -d * spiegel, -d * 0.7, dunkel); if (k) saum(c, p, (lw / 2 + 2.6 * k) * spiegel, lw / 2 + 1.8 * k, licht); }); shape(c, p, null, INK, lw);
}
/** Schlagschatten auf der Kugel: der Umriss fällt nach rechts vorn */
const schlag = (b, x, tief, s, fn, a = 0.36) => { b.save(); b.beginPath(); kugel(-3)(b); b.clip(); steh(b, x, tief, s, () => { b.transform(1, 0, -0.92, -0.3, 0, 0); b.fillStyle = `rgba(104,14,96,${a})`; b.strokeStyle = b.fillStyle; b.beginPath(); fn(b); b.fill(); }); b.restore(); };

// ---------- Umlaufbahn: x, y, Größe ----------
function linie(S, zu = false) {
  const roh = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), n = S.length, g = i => (zu ? S[(i + n) % n] : S[clamp(i, 0, n - 1)]);
  for (let i = 0; i < n - (zu ? 0 : 1); i++) for (let j = 0; j < 24; j++) roh.push([0, 1, 2].map(k => cr(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], j / 24)));
  roh.push(zu ? S[0] : S[n - 1]);
  let l = 0, z = 0; const P = roh.map((p, i) => { if (i) { const d = Math.hypot(p[0] - roh[i - 1][0], p[1] - roh[i - 1][1]); l += d; z += d / p[2] ** 1.15; } const a = roh[Math.max(0, i - 1)], b = roh[Math.min(roh.length - 1, i + 1)]; return { x: p[0], y: p[1], w: p[2], l, z, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; });
  const such = (f, v) => { let i = 1; while (i < P.length - 1 && P[i][f] < v) i++; const A = P[i - 1], B = P[i], k = clamp((v - A[f]) / (B[f] - A[f] || 1), 0, 1); return { x: mix(A.x, B.x, k), y: mix(A.y, B.y, k), w: mix(A.w, B.w, k), l: mix(A.l, B.l, k), a: B.a }; };
  return { P, lang: l, auf: v => such("l", v), zeit: k => such("z", k * z), nahe: (x, y, ab = 0) => P.reduce((b, p) => (p.l >= ab && Math.hypot(p.x - x, p.y - y) < Math.hypot(b.x - x, b.y - y) ? p : b), P[P.length - 1]).l };
}
const RECHTS = je([[1240, 350, 1], [1450, 262, 1], [1605, 168, 0.97], [1692, 66, 0.9], [1684, -28, 0.82], [1596, -72, 0.74], [1478, -42, 0.66], [1366, 42, 0.58], [1268, 130, 0.53]],
  [[1240, 352, 1], [1440, 282, 1], [1588, 206, 0.97], [1662, 128, 0.92], [1636, 62, 0.84], [1552, 36, 0.76], [1464, 58, 0.68], [1390, 122, 0.6], [1326, 204, 0.53]]);
const HINTER = [1170, 1040, 882, 724, 594].map((x, i) => [x, je([176, 168, 164, 168, 176][i], 206), 0.4]);
const LINKS = je([[496, 130, 0.54], [398, 38, 0.62], [282, -44, 0.72], [158, -66, 0.84], [66, -14, 0.96], [36, 92, 1.06], [60, 214, 1.14], [146, 322, 1.18], [282, 402, 1.14]],
  [[430, 200, 0.54], [366, 122, 0.62], [276, 66, 0.72], [166, 50, 0.84], [80, 84, 0.96], [44, 152, 1.06], [62, 240, 1.14], [146, 330, 1.18], [282, 402, 1.14]]);
const BAHN = linie([[662, 572, 1], [800, 506, 1], [1010, 432, 1], ...RECHTS, ...HINTER, ...LINKS, [420, 446, 1.06], [554, 468, 1]]), LANG = BAHN.lang;
const RING = linie([[470, 420, 1], [680, 402, 1], [882, 398, 1], [1080, 384, 1], ...RECHTS, ...HINTER, ...LINKS], true);          // geschlossen, für die verlorenen Sachen
const X_R = je(1262, 1328), X_L = je(506, 436), L_R = BAHN.nahe(X_R - 6, kante(X_R) + 4), L_L = BAHN.nahe(X_L + 4, kante(X_L) + 4, L_R + 300);      // hier taucht der Ball hinter den Rand und wieder auf
const flug = u => BAHN.zeit((u - T_KICK) / (T_DA - T_KICK));

// ---------- Ball: Hüpfer, Umlauf, Kopfball ins Tor, Schluckauf ----------
const R = 30, B0 = G - R;
const HUEPF = [[0, 780, B0, 12], [0.18, 760, B0, 0], [0.98, 668, B0, 0], [T_KICK, 662, 572, 0]];
const DANACH = [[T_DA, 554, 468, 150], [T_TOR, 1694, 496, 0], [4.7, 1716, 510, -1], [5.06, 1702, B0, 26], [5.36, 1696, B0, 8], [5.56, 1694, B0, 0], [T_HICK + 0.2, 1694, B0, 100], [6.95, 1480, B0, 250], [7.7, 1000, B0, 150], [8.28, 925, B0, 96], [8.745, 868, B0, 60], [9.11, 826, B0, 32], [9.38, 800, B0, 18], [PER, 780, B0, 0]];      // der Rückweg führt in einem hohen Bogen über die Gegnerin
const spring = (u, S) => { let i = 1; while (i < S.length - 1 && S[i][0] < u) i++; const [a, x, y, h] = S[i - 1], [b, x1, y1] = S[i], k = clamp((u - a) / (b - a), 0, 1), e = k; return { x: mix(x, x1, e), y: h < 0 ? mix(y, y1, k * k) : mix(y, y1, k) - 4 * h * k * (1 - k), w: 1 }; };
function ballOrt(u) { if (u < T_KICK) return spring(u, HUEPF); if (u < T_DA) { const p = flug(u); p.weg = p.l > L_R && p.l < L_L; p.um = true; return p; } return spring(u, DANACH); }
const DRALL = [[0, 0], [T_KICK, -3], [T_TOR, 31], [5.5, 34], [6.5, 34], [7.7, 12], [PER, TAU]];
const drall = u => { let i = 1; while (i < DRALL.length - 1 && DRALL[i][0] < u) i++; const [a, v] = DRALL[i - 1], [b, w] = DRALL[i]; return mix(v, w, (u - a) / (b - a)); };
/** 0..1: wie stark der Ball gerade hinten kitzelt */
const kitzelt = u => bei(u, [[0, 0], [2.32, 0], [2.48, 1], [3, 1], [3.2, 0], [PER, 0]]);
const T_WEG = (() => { let a = 0, b = 0; for (let u = T_KICK; u < T_DA; u += 0.005) { const l = flug(u).l; if (!a && l > L_R) a = u; if (!b && l > L_L) b = u; } return [a, b]; })();
/** Wo der Lichtpunkt hinter dem Rand gerade ist, und wann er an x vorbeizieht */
const lichtX = u => mix(X_R, X_L, zurueck(u)), wannBei = x => mix(T_WEG[0], T_WEG[1], (X_R - x) / (X_R - X_L));
/** 0..1: Anstoß, sobald der Ball hinten an x vorbeifliegt */
const wink = (u, x) => stoss(u - wannBei(x));
function zurueck(u) { return clamp((u - T_WEG[0]) / (T_WEG[1] - T_WEG[0]), 0, 1); }

// ---------- Flugspur ----------
const rgb = (a, b, k) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()})`;
function spur(c, Q, l0, l1, kopf, o = {}) {
  if (l1 - l0 < 6) return;
  const n = Math.ceil((l1 - l0) / 9), P = []; for (let i = 0; i <= n; i++) P.push(Q.auf(mix(l0, l1, i / n)));
  const zug = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); }, mw = P[n >> 1].w, komet = l => Math.max(0, 1 - (kopf - l) / 230) ** 2;
  c.save(); c.lineCap = "butt"; c.lineJoin = "round"; c.globalAlpha = o.a ?? 1;
  for (const [w, a] of [[92, 0.045], [68, 0.06], [48, 0.09]]) { zug(); strich(c, w * mw, `rgba(255,186,60,${a})`); }
  const band = (h, farbe) => { for (let i = 0; i < n; i++) {
    const A = P[i], B = P[i + 1], fern = smooth((0.95 - A.w) / 0.4), v = Math.min(1, 0.3 + (A.l - (o.ab || 0)) / 520) * Math.min(1, 0.06 + (A.l - (o.ab || 0)) / 90, 0.06 + (o.spitz ?? 1) + (kopf - A.l) / 200) * (o.duenn || 1);
    const q = (p, d, vor) => { const b = (h * v + (h > 3 ? 13 : 8) * komet(p.l) * (o.spitz ?? 1)) * p.w, x = p.x + Math.cos(p.a) * vor, y = p.y + Math.sin(p.a) * vor; return [x - Math.sin(p.a) * b * d, y + Math.cos(p.a) * b * d]; };
    c.fillStyle = farbe(fern); c.beginPath(); poly([q(A, 1, -0.8), q(B, 1, 0.8), q(B, -1, 0.8), q(A, -1, -0.8)])(c); c.fill();
  } };
  band(17, f => rgb([112, 20, 84], [66, 28, 130], f)); band(12.5, f => rgb([255, 148, 28], [236, 122, 92], f)); band(8.8, f => rgb([255, 222, 44], [255, 196, 96], f)); band(3.2, f => rgb([255, 254, 222], [255, 238, 178], f));
  c.restore();
}
const pfeil = (c, l, s) => { const p = BAHN.auf(l); at(c, p.x, p.y, p.a, s * p.w, () => { c.fillStyle = "rgba(90,12,80,.35)"; c.beginPath(); c.save(); c.translate(5, 9); poly([[38, 0], [-20, -34], [-6, 0], [-20, 34]])(c); c.restore(); c.fill(); shape(c, poly([[38, 0], [-20, -34], [-6, 0], [-20, 34]]), "#ffe52e", INK, 7); c.fillStyle = "#fffbd0"; c.beginPath(); poly([[28, -2], [-12, -24], [-4, -4]])(c); c.fill(); }); };
/** Sternenstaub, der von der Spur abfällt */
function funken(c, t, l0, l1, vorn) { for (let i = 0; i < 26; i++) { const l = (i + 0.5) / 26 * LANG; if (l < l0 || l > l1 - 40) continue; const p = BAHN.auf(l); if ((p.w > 0.97) !== vorn) continue; const [a, b] = K.streu(i + 3), z = (0.55 + 0.45 * welle(t, 9, i * 2.1)) * 11 * p.w, d = (a < 0.5 ? -1 : 1) * (30 + b * 26) * p.w; shape(c, star(p.x - Math.sin(p.a) * d, p.y + Math.cos(p.a) * d + 6, z * 0.3, z, 4), "#fff3b0", null); } }

// ---------- Himmel ----------
const RIESE = je([1606, -186, 138], [1650, -26, 60]), SONNE = je([84, -206], [70, -30]), S_SONNE = je(1, 0.8);
function himmel(b, V) {
  b.fillStyle = lin(b, V.y0, 520, [[0, "#120a3a"], [0.38, "#2a1470"], [0.66, "#552196"], [0.88, "#9a38ae"], [1, "#d056a8"]]); b.fillRect(V.x0, V.y0, V.x1 - V.x0, V.y1 - V.y0);
  // Nebel in zwei Farben, davor ein Sternenband
  for (const [x, y, r, col, a, q] of [[SONNE[0], SONNE[1], 760, "255,140,150", 0.5, 0.8], [520, 60, 460, "230,80,190", 0.28, 0.5], [1240, -120, 520, "70,110,240", 0.3, 0.5], [1720, 120, 420, "40,190,210", 0.26, 0.9], [880, 90, 700, "255,120,180", 0.26, 0.35]]) glow(b, x, y, r, col, a, q);
  const r = rng(11);
  at(b, 940, -60, -0.26, 1, () => { for (const [h, a] of [[130, 0.05], [92, 0.06], [54, 0.07]]) { b.fillStyle = `rgba(200,150,255,${a})`; b.beginPath(); b.ellipse(0, 0, 1300, h, 0, 0, TAU); b.fill(); } for (let i = 0; i < 190; i++) { const h = r(-1, 1); b.fillStyle = `rgba(255,232,255,${r(0.25, 0.8)})`; b.beginPath(); b.arc(r(-1250, 1250), h * Math.abs(h) * 130, r(0.8, 2.3), 0, TAU); b.fill(); } });
  for (let i = 0; i < 60; i++) { b.fillStyle = `rgba(255,240,255,${r(0.3, 0.8)})`; b.beginPath(); b.arc(r(V.x0, V.x1), r(V.y0, 330), r(1.2, 3), 0, TAU); b.fill(); }
  // Sonne mit Strahlen
  glow(b, ...SONNE, 330, "255,190,120", 0.85); b.save(); b.translate(...SONNE); { const g = b.createRadialGradient(0, 0, 40, 0, 0, 760); g.addColorStop(0, "rgba(255,226,160,.3)"); g.addColorStop(0.4, "rgba(255,206,160,.12)"); g.addColorStop(1, "rgba(255,190,170,0)"); b.fillStyle = g; } for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.12; b.beginPath(); b.moveTo(0, 0); b.lineTo(Math.cos(a - 0.09) * 760, Math.sin(a - 0.09) * 760); b.lineTo(Math.cos(a + 0.09) * 760, Math.sin(a + 0.09) * 760); b.fill(); } b.restore();
  shape(b, ell(...SONNE, 50 * S_SONNE), "#ffd98a", null); shape(b, ell(SONNE[0] - 3, SONNE[1] - 3, 41 * S_SONNE), "#fff6d8", null);
  riese(b);
  // Lufthülle in Schichten, links warm, rechts kühl
  for (const [h, a] of [[120, 0.07], [84, 0.09], [52, 0.13], [24, 0.24]]) { b.fillStyle = linX(b, 0, W, [[0, `rgba(255,196,150,${a * 1.5})`], [0.55, `rgba(255,150,210,${a})`], [1, `rgba(120,220,255,${a * 1.2})`]]); b.beginPath(); kugel(h)(b); b.fill(); }
}
/** Der türkise Riese: Bänder, Sturmauge, Ring mit Schatten auf der Kugel */
function riese(b) {
  const [x, y, gr] = RIESE, r = 138; glow(b, x, y, gr * 2.1, "60,210,220", 0.4);
  at(b, x, y, -0.32, gr / r, () => {
    const ring = (v, z) => { for (const [k, w, col] of [[1.92, 9, "#6a86d8"], [1.72, 20, "#ffc9b0"], [1.5, 13, "#f08fb0"], [1.36, 5, "#8f7be0"]]) { b.beginPath(); b.ellipse(0, 0, r * k, r * k * 0.2, 0, v, z); b.lineCap = "butt"; strich(b, w, col); } };
    ring(Math.PI, TAU); shape(b, ell(0, 0, r), "#2aa7b8", null);
    inside(b, ell(0, 0, r), () => {
      for (const [q, h, col] of [[-128, 34, "#5fd6cf"], [-78, 22, "#8ff0dc"], [-40, 30, "#3cbcc4"], [2, 18, "#7be4d8"], [36, 34, "#2593b0"], [84, 60, "#1c6f9e"]]) { b.fillStyle = col; b.beginPath(); b.moveTo(-r, q); for (let k = 0; k <= 12; k += 0.25) b.lineTo(-r + k * r / 6, q + 13 * Math.sin(k * 0.5) + Math.sin(k * 1.5 + q) * 4); for (let k = 12; k >= 0; k -= 0.25) b.lineTo(-r + k * r / 6, q + h + 13 * Math.sin(k * 0.5) + Math.sin(k * 1.2 + h) * 4); b.fill(); }
      shape(b, ell(-36, 58, 26, 12, 0.1), "#aef7e4", "#1f86a4", 4); b.beginPath(); b.ellipse(-36, 58, 12, 5, 0.1, 0, TAU); strich(b, 3, "#1f86a4");
      b.beginPath(); b.ellipse(0, 26, r * 1.5, r * 0.32, 0, 0, Math.PI); strich(b, 16, "rgba(14,40,100,.35)");
      saum(b, ell(0, 0, r), -34, -6, "rgba(28,20,104,.4)"); saum(b, ell(0, 0, r), -74, -14, "rgba(28,20,104,.35)"); saum(b, ell(0, 0, r), 7, 3, "rgba(255,240,214,.85)");
    });
    ring(0, Math.PI);
  });
}

// ---------- Boden ----------
const BAHNEN = 13;
function krater(b, x, y, r, tief = 1) { at(b, x, y, (x - M) / breit(y) * 0.75, 1, () => {
  shape(b, ell(0, 0, r * 1.16, r * 0.5), "#ffa08c", null); saum0(b, ell(0, 0, r * 1.16, r * 0.5), "rgba(150,24,104,.4)", -4, -4);
  shape(b, ell(0, -1, r * 0.92, r * 0.34), "#b8326f", null); inside(b, ell(0, -1, r * 0.92, r * 0.34), () => { b.fillStyle = "#e2607c"; b.beginPath(); b.ellipse(r * 0.24, r * 0.16 * tief, r * 0.86, r * 0.3, 0, 0, TAU); b.fill(); });
  b.beginPath(); b.ellipse(0, 0, r * 1.16, r * 0.5, 0, Math.PI * 0.95, Math.PI * 1.6); strich(b, 3.5, "#ffe0b8");
}); }
const saum0 = (b, p, col, dx, dy) => inside(b, p, () => saum(b, p, dx, dy, col));
function bodenMalen(b, V) {
  b.save(); b.beginPath(); kugel()(b); b.clip();
  b.fillStyle = "#f0616f"; b.fillRect(V.x0, 60, V.x1 - V.x0, V.y1);
  const grad = u => { const P = []; for (let k = 0; k <= 60; k++) { const y = OBEN + (KY - OBEN) * (k / 60) ** 2; P.push([M + u * breit(y), y]); } P.push([M + u * KA * 1.02, 660], [M + u * KA * 1.06, V.y1 + 20]); return P; };
  for (let i = 0; i < BAHNEN; i += 2) { const u = k => Math.sin((k / BAHNEN - 0.5) * Math.PI * 0.98) * 1.02; b.fillStyle = "#ff8379"; b.beginPath(); poly([...grad(u(i)), ...grad(u(i + 1)).reverse()])(b); b.fill(); }
  // Spielfläche gemäht und heller als der wilde Garten dahinter
  const feld = []; for (let i = 0; i <= 40; i++) feld.push(beule(W * i / 40, FT)); b.fillStyle = "rgba(255,196,150,.26)"; b.beginPath(); poly([...feld, [W + 200, G], [W + 200, V.y1], [-200, V.y1], [-200, G]])(b); b.fill();
  // Sonne links oben, Wärme auf der Mitte, die rechte Schulter dreht in den Schatten
  let g = b.createRadialGradient(560, 380, 40, 560, 380, 860); g.addColorStop(0, "rgba(255,238,184,.72)"); g.addColorStop(0.5, "rgba(255,210,160,.28)"); g.addColorStop(1, "rgba(255,190,160,0)"); b.fillStyle = g; b.fillRect(V.x0, 60, V.x1 - V.x0, V.y1);
  g = b.createRadialGradient(650, 560, 620, 650, 560, 1240); g.addColorStop(0, "rgba(96,16,120,0)"); g.addColorStop(0.55, "rgba(96,16,120,.3)"); g.addColorStop(1, "rgba(60,14,120,.72)"); b.fillStyle = g; b.fillRect(V.x0, 60, V.x1 - V.x0, V.y1);
  for (const [w, a] of [[220, 0.05], [140, 0.07], [80, 0.1], [40, 0.12]]) { b.beginPath(); b.ellipse(M, KY, KA, KB, 0, Math.PI, TAU); strich(b, w, linX(b, 0, W, [[0, `rgba(170,30,110,${a * 0.6})`], [1, `rgba(80,16,130,${a * 1.7})`]])); }
  // Moosbüschel: kurze Striche, die der Wölbung folgen
  const r = rng(5); for (let i = 0; i < 130; i++) { const u = r(-0.95, 0.95), y = OBEN + 14 + r() ** 1.5 * 520, x = M + u * breit(y), s = mix(0.6, 1.3, (y - OBEN) / 520); if ((Math.abs(x - M) < 320 && y < 335) || (y > 350 && Math.abs(x - M) < 640 && i % 3)) continue; at(b, x, y, u * 0.75, s, () => { b.beginPath(); b.moveTo(-9, 0); b.quadraticCurveTo(-7, -7, -9, -11); b.moveTo(0, 0); b.lineTo(0, -14); b.moveTo(8, 0); b.quadraticCurveTo(7, -7, 11, -10); strich(b, 3.4, r() < 0.5 ? "rgba(196,44,108,.32)" : "rgba(255,218,176,.42)"); }); }
  for (const q of [[262, 300, 30], [1512, 282, 28], [1580, 470, 26], [196, 530, 22], [1250, 206, 24], [1392, 250, 44]]) krater(b, ...q);
  K.fieldLines(gebogen(b), "rgba(150,24,100,.4)", V); b.save(); b.translate(0, -3); b.lineWidth = 5; K.fieldLines(gebogen(b), "#fff6ea", V); b.restore();
  b.fillStyle = lin(b, G + 8, V.y1, [[0, "rgba(110,20,100,0)"], [1, "rgba(80,14,100,.62)"]]); b.fillRect(V.x0, G + 8, V.x1 - V.x0, V.y1 - G);
  // Torschatten fällt mit der Sonne nach rechts, als Gitter; dahinter heller Dunst für das Netz
  for (const [x0, x1] of [[6, 150], [1614, 1757]]) {
    b.fillStyle = "rgba(255,236,226,.36)"; b.beginPath(); poly([[x0, 415], [x0 < 100 ? 34 : 1628, 366], [x1 - (x0 < 100 ? 0 : 26), 366], [x1, 592], [x1, 640], [x0, 640]])(b); b.fill();
    b.save(); b.beginPath(); poly([[x0, 640], [x0 + 112, 640], [x0 + 290, 684], [x0 + 178, 684]])(b); b.fillStyle = "rgba(92,12,92,.24)"; b.fill(); b.clip(); b.beginPath(); for (let i = -4; i < 14; i++) { b.moveTo(x0 + i * 20, 640); b.lineTo(x0 + i * 20 + 178, 684); b.moveTo(x0 - 40, 640 + i * 8); b.lineTo(x0 + 340, 640 + i * 8); } strich(b, 2.4, "rgba(92,12,92,.3)"); b.restore();
    b.beginPath(); b.moveTo(x0, 640); b.lineTo(x0 + 178, 684); b.lineTo(x0 + 290, 684); b.lineTo(x0 + 112, 640); strich(b, 7, "rgba(92,12,92,.42)");
  }
  // Schlagschatten der Dinge auf dem Horizont
  schlag(b, X_TURM, 16, S_TURM, d => { poly([[-58, 0], [-38, -196], [-52, -210], [-26, -252], [0, -290], [26, -252], [52, -210], [38, -196], [58, 0]])(d); });
  schlag(b, X_KROETE, 18, S_KROETE, d => { d.ellipse(6, -56, 54, 56, 0, 0, TAU); d.moveTo(40, -138); d.ellipse(0, -142, 40, 44, 0, 0, TAU); }, 0.3);
  schlag(b, X_BAUM, 18, S_BAUM, d => { poly([[-28, 4], [-14, -120], [14, -120], [32, 4]])(d); for (const [x, y, q] of KRONE) { d.moveTo(x + q, y); d.arc(x, y, q, 0, TAU); } });
  schlag(b, X_POST, 14, S_POST, d => { box(-5, -60, 10, 62, 2)(d); box(-34, -98, 70, 46, 14)(d); });
  // Kantenlicht: links warm, rechts der Widerschein des Riesen
  b.beginPath(); kugel(-10)(b); strich(b, 13, linX(b, 0, W, [[0, "rgba(255,232,180,.95)"], [0.45, "rgba(255,214,180,.85)"], [0.72, "rgba(255,150,180,.25)"], [0.86, "rgba(90,226,232,.6)"], [1, "rgba(120,250,240,.95)"]]));
  b.beginPath(); kugel(-26)(b); strich(b, 20, linX(b, 0, W, [[0, "rgba(255,220,170,.3)"], [0.6, "rgba(255,200,180,.12)"], [0.8, "rgba(80,210,230,.14)"], [1, "rgba(80,230,240,.4)"]]));
  b.restore();
  b.beginPath(); kugel()(b); strich(b, 7, INK);
}
const gras = (b, x, s, tief = 6) => steh(b, x, tief, s, () => { for (const [a, h] of [[-0.7, 24], [0, 38], [0.6, 26]]) koerper(b, d => { d.moveTo(-8 + a * 9, 4); d.quadraticCurveTo(a * 12, -h * 0.5, a * h, -h); d.quadraticCurveTo(a * 12 + 8, -h * 0.4, 8 + a * 9, 4); d.closePath(); }, "#2bb59a", { lw: 4, d: 4 }); });

// ---------- Leuchtturm mit Rundenbuch ----------
const X_TURM = je(1074, 1240), S_TURM = je(0.94, 0.84), X_KROETE = je(910, 1108), S_KROETE = je(1.18, 0.74), X_BAUM = je(556, 494), S_BAUM = je(0.84, 0.72), X_POST = je(1398, 880), S_POST = je(0.95, 0.9), X_PFAHL = je(762, 684), S_PFAHL = je(1, 0.85), X_HASE = je(338, 232), S_HASE = je(0.86, 0.68);
function turm(b) {
  steh(b, X_TURM, 16, S_TURM, () => {
    for (const [x, y, q] of [[-66, 0, 16], [70, 2, 20], [48, 8, 13]]) koerper(b, ell(x, y, q, q * 0.7), "#b06ad0", { lw: 5, d: 5 });
    const p = d => { d.moveTo(-60, 0); d.quadraticCurveTo(-44, -100, -38, -196); d.lineTo(38, -196); d.quadraticCurveTo(44, -100, 60, 0); d.quadraticCurveTo(0, 14, -60, 0); d.closePath(); };
    koerper(b, p, "#fff6ea", { lw: 7, d: 24, muster: () => { b.fillStyle = "#f5455c"; for (const [y, h] of [[-200, 38], [-46, 60]]) { b.beginPath(); b.moveTo(-70, y); b.quadraticCurveTo(0, y + 14, 70, y); b.lineTo(70, y + h); b.quadraticCurveTo(0, y + h + 14, -70, y + h); b.fill(); } b.fillStyle = "rgba(255,255,255,.35)"; b.beginPath(); poly([[-30, -200], [-16, -200], [-22, 10], [-42, 10]])(b); b.fill(); } });
    b.beginPath(); for (const [x, y] of [[-34, -146], [4, -146], [4, -98]]) { for (let i = 0; i < 4; i++) { b.moveTo(x + i * 8, y); b.lineTo(x + i * 8 - 1, y + 28); } b.moveTo(x - 6, y + 23); b.lineTo(x + 30, y + 5); } strich(b, 4.5, "#4a2a80");
    koerper(b, d => { d.moveTo(-17, 5); d.lineTo(-17, -20); d.arc(0, -20, 17, Math.PI, 0); d.lineTo(17, 5); d.closePath(); }, "#ffb43c", { lw: 5, d: 0, k: 0 }); b.beginPath(); b.moveTo(0, -36); b.lineTo(0, 5); strich(b, 3.5, INK); shape(b, ell(6, -14, 2.6), INK, null);
    // Umgang mit Geländer, Laterne, Dach
    koerper(b, box(-54, -210, 108, 16, 5), "#5b36a0", { lw: 6, d: 6 }); b.beginPath(); for (let x = -46; x <= 46; x += 15) { b.moveTo(x, -211); b.lineTo(x, -226); } b.moveTo(-50, -227); b.lineTo(50, -227); strich(b, 4, INK);
    shape(b, box(-26, -254, 52, 44, 5), "#fff0a0", INK, 6); shape(b, ell(0, -232, 13), "#fffbe0", null); b.beginPath(); b.moveTo(-9, -252); b.lineTo(-9, -212); b.moveTo(9, -252); b.lineTo(9, -212); strich(b, 3.5, INK);
    koerper(b, d => { d.moveTo(-42, -250); d.quadraticCurveTo(-8, -268, 0, -294); d.quadraticCurveTo(8, -268, 42, -250); d.closePath(); }, "#f5455c", { lw: 6, d: 11 }); koerper(b, ell(0, -296, 8), "#ffe52e", { lw: 5, d: 3 });
  });
}
/** Lichtkegel: wandert ruhig, fängt den Ball rechts, dreht mit ihm um und wartet links schon auf ihn */
function kegel(c, u, t) {
  const [x, y] = ort(X_TURM, 16, S_TURM, 0, -232), w = bei(u, [[0, 0.1], [1.3, 0.1], [1.9, 0.1], [2.35, 0.16], [2.75, -1.57], [3.25, -3.0], [5, -3.05], [6.2, -3.2], [7.8, -4.7], [PER, 0.1 - TAU]]), l = 1080, kraft = bei(u, [[0, 1], [T_WEG[0] - 0.3, 1], [T_WEG[0], 0.25], [T_WEG[1], 0.25], [T_WEG[1] + 0.5, 1], [PER, 1]]);        // solange der Ball hinten fliegt, gehört das Licht ihm
  dahinter(c, () => { for (const [q, k] of [[0, 1], [Math.PI, 0.45]]) for (const [b, a] of [[0.12, 0.2], [0.075, 0.26]]) { const g = c.createRadialGradient(x, y, 10, x, y, l * k); g.addColorStop(0, `rgba(255,246,176,${a * 2 * kraft})`); g.addColorStop(0.5, `rgba(255,240,160,${a * 0.75 * kraft})`); g.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, l * k, w + q - b, w + q + b); c.closePath(); c.fill(); } });
  glow(c, x, y, 74 + welle(t, 6) * 5 + 60 * wink(u, X_TURM), "255,240,150", 0.8);
}

// ---------- Gesicht ----------
const DG = "#7d1d62";
const SUCHE = { links: [[0, 0], [1.12, 0], [1.3, 1], [3.1, 1], [3.28, 0.84], [4.52, 1], [4.68, 0], [6.02, 0], [6.18, 1], [6.8, 1], [7.7, 0.95], [8.6, 0.3], [9.2, 0], [PER, 0]], rechts: [[0, 0], [1.16, 0], [1.34, 1], [3.3, 1], [3.46, 0], [4.02, 0], [4.18, 0.9], [4.52, 1], [4.68, 0], [6.02, 0], [6.18, 1], [6.8, 1], [7.7, 0.95], [8.6, 0.3], [9.2, 0], [PER, 0]],
  bogen: [[0, -1], [4.56, -0.8], [4.72, 1], [5.98, 1], [6.1, -0.6], [9, -1], [PER, -1]], mund: [[0, 0], [1.24, 0], [1.36, 0.5], [2.26, 0.42], [2.44, 1], [3, 1], [3.2, 0], [4.54, 0], [4.72, 1], [5.86, 0.9], [6.06, 0], [T_HICK - 0.08, 0], [T_HICK + 0.04, 0.6], [6.75, 0.2], [7, 0], [PER, 0]], rund: [[0, 0], [1.2, 0], [1.26, 1], [2.28, 1], [2.36, 0], [6, 0], [6.1, 1], [7, 1], [7.05, 0], [PER, 0]] };
function hicks(c, u) {
  const k = (u - T_HICK + 0.03) / 0.75; if (k <= 0 || k >= 1) return;
  inside(c, kugel(-6), () => { for (const [q, w] of [[0, 20], [0.1, 11]]) { const r = (k - q) * 2700; if (r <= 0) continue; c.beginPath(); c.ellipse(M, 300, r, r * 0.52, 0, 0, TAU); strich(c, w, `rgba(255,250,236,${0.55 * (1 - k)})`); c.beginPath(); c.ellipse(M, 300 + w, r, r * 0.52, 0, 0, TAU); strich(c, w, `rgba(150,24,104,${0.25 * (1 - k)})`); } });
}
function gesicht(c, t, u, ball) {
  hicks(c, u);
  const w = k => bei(u, SUCHE[k]), lachen = Math.max(kitzelt(u), bei(u, [[0, 0], [4.56, 0], [4.75, 0.7], [5.8, 0.5], [6, 0], [PER, 0]])), backe = 1 + bei(u, [[0, 0], [5.95, 0], [T_HICK - 0.05, 0.42], [T_HICK + 0.08, -0.08], [6.7, 0], [PER, 0]]) + 0.07 * lachen;
  const atem = welle(t, 3) * 3, zit = welle(t, 58) * 4 * lachen, hick = bei(u, [[0, 0], [T_HICK - 0.05, 0], [T_HICK + 0.05, -14], [6.7, 0], [PER, 0]]), y = 216 + atem * 0.6 + zit + hick;
  c.save(); c.translate(M, je(0, 236 * (1 - 0.86) + 22)); if (BREIT) c.scale(0.86, 0.86);
  ball = { x: M + (ball.x - M) / je(1, 0.86), y: (ball.y - je(0, 55)) / je(1, 0.86) };
  // Backen sind zwei flache Krater, die glühen
  for (const d of [-1, 1]) at(c, d * 258, y + 60, d * 0.2, backe, () => { glow(c, 0, 0, 78, "255,60,110", 0.55 + 0.3 * lachen, 0.62); shape(c, ell(0, 0, 45, 25), "rgba(255,84,118,.75)", null); c.beginPath(); c.ellipse(0, 0, 45, 25, 0, Math.PI, Math.PI * 1.75); strich(c, 4, "rgba(255,214,190,.8)"); c.beginPath(); c.ellipse(0, 0, 45, 25, 0, 0.1, Math.PI * 0.7); strich(c, 4, "rgba(150,24,92,.45)"); for (const [a, b] of [[-17, -4], [2, 7], [19, -5]]) shape(c, ell(a, b, 4), "rgba(140,20,90,.55)", null); });
  const augeMalen = (x, o, bg) => {
    if (o < 0.1) { c.beginPath(); c.moveTo(x - 50, y - bg * 4); c.quadraticCurveTo(x, y - bg * 48, x + 50, y - bg * 4); strich(c, 13, DG); if (bg < 0) { c.beginPath(); for (const k of [-1, 0, 1]) { c.moveTo(x + k * 28, y - bg * (22 - Math.abs(k) * 8)); c.lineTo(x + k * 39, y - bg * (42 - Math.abs(k) * 10)); } strich(c, 10, DG); } return; }
    const ry = 48 * Math.min(1, 0.16 + o * 1.15), e = ell(x, y, 54, ry), a = Math.atan2(ball.y - y, ball.x - M - x), n = Math.min(1, Math.hypot(ball.x - M - x, ball.y - y) / 220), ix = x + Math.cos(a) * 21 * n, iy = y + 4 + Math.sin(a) * 14 * n;
    c.fillStyle = "rgba(130,16,92,.3)"; c.beginPath(); c.ellipse(x + 5, y + 8, 60, ry + 6, 0, 0, TAU); c.fill(); shape(c, e, "#fffaf0", null);
    inside(c, e, () => { shape(c, ell(ix, iy, 29), "#1c9fb0", DG, 6); shape(c, ell(ix + 3, iy + 7, 19, 15), "#5fe0d4", null); shape(c, ell(ix, iy, 15), "#2b0d45", null); shape(c, ell(ix - 10, iy - 11, 9), "#fff", null); shape(c, ell(ix + 11, iy + 9, 4.5), "#fff", null);
      c.fillStyle = "rgba(90,20,110,.2)"; c.fillRect(x - 60, y - 50, 120, 100 * (1 - o) + 26); const l = y - ry * 1.08 + ry * 0.95 * (1 - o); c.fillStyle = "#f5707c"; c.beginPath(); c.moveTo(x - 62, y - 60); c.lineTo(x + 62, y - 60); c.lineTo(x + 62, l); c.quadraticCurveTo(x, l + 16, x - 62, l); c.fill(); c.beginPath(); c.moveTo(x - 62, l); c.quadraticCurveTo(x, l + 16, x + 62, l); strich(c, 9, DG); });
    shape(c, e, null, DG, 9); c.beginPath(); c.ellipse(x - 1, y - 6, 62, ry + 8, 0, Math.PI * 1.2, Math.PI * 1.55); strich(c, 5, "rgba(255,230,190,.8)");
  };
  augeMalen(-140, w("links"), w("bogen")); augeMalen(140, w("rechts"), w("bogen"));
  // Mund: Lächeln, rundes Staunen oder Lachen
  const m = w("mund"), rund = w("rund"), my = y + 62;
  if (m < 0.08) { c.beginPath(); const wach = Math.max(w("links"), 0.3); c.moveTo(-46 * wach - 14, my + 4); c.quadraticCurveTo(-4, my + 4 + 40 * wach + 8, 44 * wach + 14, my - 6 * wach); if (wach > 0.6) { c.moveTo(44, my - 15); c.quadraticCurveTo(58, my - 9, 62, my + 5); } strich(c, 12, DG); }
  else { const b = mix(62, 26, rund), h = mix(66, 50, rund) * (0.35 + 0.65 * m), p = d => { d.moveTo(-b, my - 6); d.bezierCurveTo(-b * 0.5, my - 6 + mix(12, -26, rund), b * 0.5, my - 6 + mix(12, -26, rund), b, my - 6); d.bezierCurveTo(b, my + h * 0.9, -b, my + h * 0.9, -b, my - 6); d.closePath(); };
    shape(c, p, "#7a163f", DG, 10); inside(c, p, () => { c.fillStyle = "#ff7f8f"; c.beginPath(); c.ellipse(0, my + h * 0.72, b * 0.7, h * 0.36, 0, 0, TAU); c.fill(); if (rund < 0.5) { c.fillStyle = "#fffaf0"; c.fillRect(-b, my - 20, 2 * b, 26); } }); shape(c, p, null, DG, 10); }
  // Schlafblase wächst mit dem Atem und platzt beim Schuss
  const bl = bei(u, [[0, 1], [T_KICK - 0.02, 1], [T_KICK, 0], [8.6, 0], [PER, 1]]), br = (17 + 9 * welle(t, 3, 0.6)) * bl; if (br > 1) { shape(c, ell(52 + br * 0.8, my - 4 - br * 0.7, br), "rgba(190,246,255,.6)", DG, 5); shape(c, ell(52 + br * 0.45, my - 4 - br * 1.05, br * 0.24), "#fff", null); }
  const pl = (u - T_KICK) / 0.25; if (pl > 0 && pl < 1) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; c.moveTo(66 + Math.cos(a) * (14 + 16 * pl), my - 18 + Math.sin(a) * (14 + 16 * pl)); c.lineTo(66 + Math.cos(a) * (20 + 22 * pl), my - 18 + Math.sin(a) * (20 + 22 * pl)); } strich(c, 6 * (1 - pl), "#e6fbff"); }
  // Lachtränen
  if (lachen > 0.3) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const k = (u * 1.9 + i * 0.5) % 1, x = d * (200 + k * 70), z = y - 14 - 46 * k + 92 * k * k; c.globalAlpha = (1 - k) * smooth((lachen - 0.3) * 3); at(c, x, z, -d * (0.9 - k), 1, () => shape(c, dd => { dd.moveTo(0, -17); dd.quadraticCurveTo(13, 3, 0, 9); dd.quadraticCurveTo(-13, 3, 0, -17); }, "#8df0f2", DG, 4)); c.globalAlpha = 1; }
  c.restore();
}

// ---------- Schildkröte: Wärterin, führt Buch ----------
const STRICH = [-30, -21, -12];
function rundenbuch(c, u) {
  const k = clamp((u - 3.2) / 0.62, 0, 1), y = mix(-100, -70, k), a = 1 - smooth((u - 8.3) / 0.7);
  steh(c, X_TURM, 16, S_TURM, () => STRICH.forEach((x, i) => { const e = i === 2 ? y : -70; if (e < -99) return; c.globalAlpha = i === 2 ? a : 1; c.beginPath(); c.moveTo(x, -100); c.lineTo(x - (e + 100) / 28, e); strich(c, 5, "#4a2a80"); c.globalAlpha = 1; }));
  return ort(X_TURM, 16, S_TURM, STRICH[2] - 1, y);
}
/** Weicher Arm: ein Bogen von der Schulter über den Ellbogen (Stützpunkt) zur Hand */
const arm = (c, a, b, h, k = 1) => { const p = () => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...h); }; p(); strich(c, 25 * k, INK); p(); strich(c, 15 * k, "#7cc862"); c.save(); c.translate(-1.5 * k, -3 * k); p(); strich(c, 5 * k, "#b6f08a"); c.restore(); };
const zwei = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
/** Welt → Maße der Schildkröte */
const lokal = (x, y, X, tief, s) => { const a = neig(X), dx = x - X, dy = y - kante(X) - tief; return [(dx * Math.cos(a) + dy * Math.sin(a)) / s, (dy * Math.cos(a) - dx * Math.sin(a)) / s]; };
const ROHR = (c, x, y, w) => at(c, x, y, w, 1, () => { koerper(c, box(-8, -13, 14, 26, 5), "#4a2a80", { lw: 4.5, d: 3, k: 0 }); koerper(c, box(5, -9, 28, 18, 3), "#ffc22e", { lw: 4.5, d: 5 }); koerper(c, box(30, -12, 30, 24, 3), "#f5455c", { lw: 4.5, d: 6 }); koerper(c, box(57, -16, 13, 32, 4), "#ffc22e", { lw: 4.5, d: 4 }); });
/** Steht links vom Turm: schaut erst rechts dem Ball nach, dann links, wo er wiederkommt, und schreibt dabei die Runde an den Turm */
function schildkroete(c, t, u, ziel, ball) {
  const G1 = "#8fd76c", G2 = "#57ad5e", s = S_KROETE, kz = kitzelt(u), hopp = Math.abs(welle(t, 24)) * 7 * kz + huepf(u, 4.75, 5.15, 26) + huepf(u, 5.2, 5.6, 22), wk = wink(u, X_KROETE), ruhig = Math.PI / 2;
  const nachR = bei(u, [[0, 0], [1.25, 0], [1.5, 1], [2.24, 1], [2.42, 0], [PER, 0]]), nachL = bei(u, [[0, 0], [2.98, 0], [3.2, 1], [4.5, 1], [4.75, 0], [PER, 0]]), schreibt = bei(u, [[0, 0], [2.98, 0], [3.16, 1], [4.3, 1], [4.6, 0], [PER, 0]]);
  const [bx, by] = lokal(ball.x, ball.y, X_KROETE, 18, s), blick = Math.atan2(by + 139, bx);
  // Fernrohr: ruht vor dem Bauch, sonst frei gegen den Himmel
  const wR = clamp(blick, -0.75, -0.3), wL = Math.PI + clamp(Math.atan2(-(by + 139), -bx), 0.12, 0.6), d = nachL > 0 ? -1 : 1, seh = Math.max(nachR, nachL), w = mix(ruhig, d > 0 ? wR : wL, seh), F = zwei([0, -86], [d * 19, -140], seh), hand = q => [F[0] + Math.cos(w) * q, F[1] + Math.sin(w) * q + 9 * seh];
  steh(c, X_KROETE, 18 - hopp, s, () => {
    for (const x of [-26, 20]) koerper(c, box(x - 17, -22, 34, 27, 11), G2, { lw: 5, d: 6 });
    koerper(c, ell(-6, -60, 54, 52), "#7d4fd0", { lw: 5.5, d: 13, muster: () => { for (let i = 0; i < 9; i++) { const q = i * TAU / 9 + 0.2; shape(c, ell(-6 + Math.cos(q) * 47, -60 + Math.sin(q) * 45, 12, 10, q), "#b48cf4", "#5b36a0", 3); } } });
    koerper(c, ell(0, -54, 35, 40), "#ffe0a0", { lw: 4.5, d: 8, muster: () => { c.beginPath(); for (const y of [-72, -54, -36]) { c.moveTo(-40, y); c.quadraticCurveTo(0, y + 8, 40, y); } strich(c, 4, "#dba25c"); } });
    c.beginPath(); c.moveTo(0, -94); c.lineTo(0, -114); strich(c, 32, INK); strich(c, 22, "#6fbf58");
    koerper(c, e => { e.moveTo(-27, -104); e.quadraticCurveTo(0, -88, 27, -104); e.lineTo(24, -92); e.quadraticCurveTo(0, -76, -24, -92); e.closePath(); }, "#ff8a3c", { lw: 4.5, d: 4 });
    koerper(c, ell(0, -138, 39, 34), G1, { lw: 5.5, d: 11 });
    c.fillStyle = "rgba(255,100,110,.6)"; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 25, -121, 8, 5, 0, 0, TAU); c.fill(); }
    const froh = (u > 4.6 && u < 6.1) || (u > 2.4 && u < 2.98); if (u < 1.3 || u > 6.1) { c.beginPath(); c.arc(0, -124, 9, 0.2, Math.PI - 0.2); strich(c, 4.5, INK); } else if (froh) shape(c, e => { e.moveTo(-12, -122); e.quadraticCurveTo(0, -118, 12, -122); e.quadraticCurveTo(8, -104, 0, -105); e.quadraticCurveTo(-8, -104, -12, -122); }, "#7c1f3c", INK, 4); else shape(c, ell(0, -116, 7, 6), "#7c1f3c", INK, 4);
    // Die Mütze fliegt hoch, wenn hinten der Ball vorbeizieht
    at(c, wk * 8, -wk * 46 - kz * 4 * Math.abs(welle(t, 24, 0.6)), wk * 0.5, 1, () => { koerper(c, e => { e.moveTo(-33, -160); e.quadraticCurveTo(-46, -186, -20, -190); e.quadraticCurveTo(6, -198, 30, -188); e.quadraticCurveTo(46, -180, 34, -160); e.closePath(); }, "#fff6ea", { lw: 5, d: 8 }); koerper(c, e => { e.moveTo(-35, -168); e.quadraticCurveTo(0, -178, 36, -168); e.lineTo(36, -155); e.quadraticCurveTo(0, -166, -35, -155); e.closePath(); }, "#f5455c", { lw: 4.5, d: 3, k: 0.5 }); shape(c, ell(-1, -174, 6.5), "#ffe52e", INK, 3.5); });
    for (const q of [-1, 1]) { shape(c, ell(q * 17, -139, 15, 16), "#fff", INK, 4.5); shape(c, ell(q * 17 + Math.cos(blick) * 6, -139 + Math.sin(blick) * 6, 7.5), INK, null); shape(c, ell(q * 17 - 2 + Math.cos(blick) * 6, -142 + Math.sin(blick) * 6, 2.6), "#fff", null); }
    // Arme: links [-37,-84], rechts [37,-84]; wer nicht hält oder schreibt, stützt sich in die Hüfte
    const Z = lokal(ziel[0], ziel[1] + hopp, X_KROETE, 18, s), kreide = [Z[0] - 15, Z[1] + 9], bauch = [[-15, -48], [15, -40]], huefte = q => [q * 45, -38];
    const hL = nachL > 0 ? zwei(bauch[0], hand(34), nachL) : zwei(bauch[0], huefte(-1), nachR), eL = nachL > 0 ? zwei([-76, -42], [-94, -84], nachL) : zwei([-76, -42], [-92, -66], nachR);
    const hR = schreibt > 0 ? zwei(bauch[1], kreide, schreibt) : zwei(bauch[1], hand(34), nachR), eR = schreibt > 0 ? zwei([76, -36], [66, -40], schreibt) : zwei([76, -36], [94, -84], nachR);
    ROHR(c, ...F, w);
    if (schreibt > 0.02) { c.beginPath(); c.moveTo(hR[0] - 2, hR[1] + 1); c.lineTo(hR[0] + 14, hR[1] - 9); strich(c, 13, INK); strich(c, 6, "#ffe52e"); }
    arm(c, [-37, -84], eL, hL); arm(c, [37, -84], eR, hR); for (const h of [hL, hR]) koerper(c, ell(...h, 12, 11), G1, { lw: 4.5, d: 3 });
  });
}

// ---------- Baum, Schaukel, Wäscheleine mit einsamer Socke ----------
const KRONE = [[-72, -152, 46], [-34, -196, 52], [30, -204, 54], [78, -160, 48], [6, -146, 54]];
function baum(b) {
  steh(b, X_BAUM, 18, S_BAUM, () => {
    b.beginPath(); b.moveTo(0, -92); b.quadraticCurveTo(-50, -118, -112, -112); strich(b, 25, INK); strich(b, 13, "#a8527a"); b.save(); b.translate(0, -4); strich(b, 4, "#e59aa0"); b.restore();
    koerper(b, d => { d.moveTo(-40, 6); d.quadraticCurveTo(-10, -26, -16, -120); d.lineTo(14, -120); d.quadraticCurveTo(12, -26, 46, 8); d.quadraticCurveTo(16, -4, 2, 8); d.quadraticCurveTo(-14, -4, -40, 6); d.closePath(); }, "#a8527a", { lw: 6, d: 10, k: 1.6 });
    b.fillStyle = INK; for (const [x, y, r] of KRONE) { b.beginPath(); b.arc(x, y, r + 6, 0, TAU); b.fill(); }
    for (const [dx, dy, k, col] of [[0, 0, 1, "#12707e"], [-5, -6, 0.9, "#1f9f92"], [-12, -14, 0.7, "#3dcfa6"]]) { b.fillStyle = col; for (const [x, y, r] of KRONE) { b.beginPath(); b.arc(x + dx, y + dy, r * k, 0, TAU); b.fill(); } }
    for (const [x, y, r] of [[-58, -226, 20], [12, -240, 22], [-98, -172, 14]]) { b.fillStyle = "#b8f7c4"; b.beginPath(); b.ellipse(x, y, r, r * 0.55, -0.45, 0, TAU); b.fill(); }
    b.beginPath(); for (const [x, y] of [[-20, -168], [58, -196], [28, -128], [92, -140]]) { b.moveTo(x - 10, y); b.quadraticCurveTo(x, y + 9, x + 10, y); } strich(b, 4, "rgba(8,70,90,.55)");
    for (const [x, y] of [[-52, -158], [36, -182], [78, -134], [-10, -210], [2, -126]]) { koerper(b, ell(x, y, 12), "#ff5f57", { lw: 4, d: 4 }); }
  });
}
/** Der Baum biegt sich weg, wenn hinten der Ball vorbeirauscht */
const biegen = u => { const s = u - wannBei(X_BAUM); return -0.13 * wink(u, X_BAUM) * Math.cos(Math.max(0, s) * 13); };
function schaukel(c, t, u) { const w = 0.16 + 0.55 * bei(u, [[0, 0], [2.7, 0], [3.1, 1], [6.5, 0.1], [PER, 0]]); steh(c, X_BAUM, 18, S_BAUM, () => at(c, -92, -108, welle(t, 5) * w, 1, () => { for (const x of [-15, 15]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 78); strich(c, 7, INK); strich(c, 3, "#ffe9c8"); } koerper(c, box(-28, 74, 56, 13, 4), "#ffc22e", { lw: 5, d: 4 }); })); }
const sockenform = d => { d.moveTo(-18, -40); d.lineTo(12, -40); d.lineTo(12, 0); d.quadraticCurveTo(38, 4, 38, 20); d.quadraticCurveTo(36, 34, 14, 32); d.quadraticCurveTo(-18, 30, -18, 4); d.closePath(); };
function socke(c) { koerper(c, sockenform, "#fff6ea", { lw: 6, d: 8, muster: () => { c.fillStyle = "#ff6f61"; for (const y of [-30, -12]) c.fillRect(-30, y, 60, 9); c.beginPath(); c.arc(38, 20, 17, 0, TAU); c.arc(-18, 18, 13, 0, TAU); c.fill(); } }); }
function waesche(c, t, u) {
  const wind = 0.07 * welle(t, 7), auf = wink(u, mix(X_BAUM, X_PFAHL, 0.6)), A = ort(X_BAUM, 18, S_BAUM, 70, -112), B = ort(X_PFAHL, 12, S_PFAHL, 0, -112), an = k => [mix(A[0], B[0], k), mix(A[1], B[1], k) + 4 * 13 * k * (1 - k) - auf * 14 * Math.sin(k * 9)];
  steh(c, X_PFAHL, 12, S_PFAHL, () => { koerper(c, box(-6, -116, 12, 120, 4), "#a8527a", { lw: 5, d: 5 }); });
  const q = () => { c.beginPath(); c.moveTo(...A); for (let i = 1; i <= 12; i++) c.lineTo(...an(i / 12)); }; q(); strich(c, 7, INK); q(); strich(c, 2.6, "#fff6ea");
  const haenge = (k, fn) => { const [x, y] = an(k); const w = wink(u, x); at(c, x, y, wind * (1 + k) + Math.min(1, w * 1.25) * (1.75 + 0.14 * welle(t, 30, k * 4)), S_PFAHL, () => { fn(); koerper(c, box(-4, -8, 8, 17, 2), "#ffc22e", { lw: 3.5, d: 0, k: 0 }); }); };
  haenge(0.34, () => { const p = d => { d.moveTo(-27, 2); d.lineTo(27, 2); d.lineTo(26, 58); d.quadraticCurveTo(12, 50 + wind * 60, 0, 58); d.quadraticCurveTo(-12, 64 - wind * 60, -26, 56); d.closePath(); }; koerper(c, p, "#5fe0d4", { lw: 5, d: 7, muster: () => { c.fillStyle = "#fff6ea"; c.fillRect(-40, 14, 80, 9); c.fillRect(-40, 34, 80, 9); } }); });
  haenge(0.66, () => at(c, 4, 36, 0, 0.86, () => socke(c)));
  haenge(0.88, () => {});                                    // leere Klammer: die zweite Socke kreist
}

// ---------- Hase mit einem Turnschuh ----------
function turnschuh(c) { koerper(c, d => { d.moveTo(-34, -24); d.lineTo(-8, -26); d.quadraticCurveTo(4, -6, 30, -2); d.quadraticCurveTo(42, 2, 40, 14); d.lineTo(-36, 14); d.closePath(); }, "#3f8cf0", { lw: 6, d: 7 }); shape(c, box(-40, 10, 84, 12, 5), "#fff", INK, 5); c.beginPath(); for (const x of [-6, 5, 16]) { c.moveTo(x, -16 + (x + 6) * 0.6); c.lineTo(x + 6, -6 + (x + 6) * 0.4); } strich(c, 5, "#fff"); }
const senkel = (c, w) => { c.beginPath(); c.moveTo(-8, -24); c.bezierCurveTo(10, -46 + w * 8, 22, -30 - w * 8, 32, -46 + w * 6); strich(c, 8, INK); strich(c, 3.5, "#fff"); };
function hase(c, t, u, schuh) {
  const nah = smooth((420 - Math.hypot(schuh.x - X_HASE, schuh.y - 20)) / 240), ph = welle(t, 8), h = Math.max(0, ph) * 74 * nah, hoch = nah, F = "#f3e6ff", stau = nah * Math.max(0, -ph) * 0.12;
  const w = Math.atan2(schuh.y - 60, schuh.x - X_HASE);
  steh(c, X_HASE, 16, S_HASE, () => {
    c.fillStyle = "rgba(104,14,96,.35)"; c.beginPath(); c.ellipse(26 + h * 0.4, 6, 48 - h * 0.14, 9, 0, 0, TAU); c.fill(); c.translate(0, -h); c.scale(1 + stau, 1 - stau);
    // Ohren schlackern
    for (const d of [-1, 1]) at(c, d * 14, -112, d * (0.16 + 0.3 * (1 - hoch)) + 0.12 * welle(t, 8, 1 + d) * hoch, 1, () => { koerper(c, ell(0, -34, 13, 38), F, { lw: 5, d: 6 }); shape(c, ell(0, -32, 5.5, 25), "#ff9ab8", null); });
    // Füße: links Turnschuh, rechts nackt
    at(c, -24, -10, h > 4 ? 0.35 : 0, 0.62, () => { c.scale(-1, 1); turnschuh(c); });
    koerper(c, ell(24, -8, 22, 11, h > 4 ? 0.4 : 0), F, { lw: 5, d: 4 }); c.beginPath(); for (const x of [30, 38]) { c.moveTo(x, -12); c.lineTo(x + 2, -5); } strich(c, 3, INK);
    koerper(c, ell(0, -42, 32, 34), "#ffb43c", { lw: 5, d: 9, muster: () => { c.fillStyle = "#ff7b3c"; for (const y of [-62, -40, -18]) c.fillRect(-40, y, 80, 9); } });
    for (const d of [-1, 1]) { const a = mix(d * 1.1 + 1.57, w, hoch) + d * 0.3 * hoch * (1 - Math.abs(ph)), x = d * 26, y = -56, l = 34, ex = x + mix(-d * 6, Math.cos(a) * l, hoch), ey = y + mix(22, Math.sin(a) * l, hoch); c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); strich(c, 21, INK); strich(c, 12, F); }
    koerper(c, ell(0, -92, 35, 31), F, { lw: 5.5, d: 10 });
    for (const d of [-1, 1]) { shape(c, ell(d * 14 + Math.cos(w) * 4 * hoch, -96 + Math.sin(w) * 4 * hoch, 5.5, 7.5), INK, null); shape(c, ell(d * 14 - 1.5 + Math.cos(w) * 4 * hoch, -99 + Math.sin(w) * 4 * hoch, 2.2), "#fff", null); c.fillStyle = "rgba(255,110,150,.6)"; c.beginPath(); c.ellipse(d * 23, -83, 6.5, 4, 0, 0, TAU); c.fill(); }
    shape(c, ell(0, -86, 5, 3.6), "#ff6f8f", null); if (hoch > 0.5) shape(c, ell(0, -76, 5.5, 6), "#7c1f3c", INK, 3); else { c.beginPath(); c.arc(-4, -80, 4, 0, Math.PI); c.arc(4, -80, 4, 0, Math.PI); strich(c, 3, INK); }
  });
}

// ---------- Briefkasten und Gänseblümchen ----------
function briefkasten(c, t, u) {
  const k = bei(u, [[0, 0], [2.1, 0], [2.32, 1], [5.6, 1], [6.4, 0], [PER, 0]]), zit = welle(t, 40) * 0.05 * bei(u, [[0, 0], [2.1, 0], [2.3, 1], [3, 0], [PER, 0]]) + 0.2 * wink(u, X_POST) * je(0, 1);
  steh(c, X_POST, 14, S_POST, () => { koerper(c, box(-6, -62, 12, 66, 3), "#a8527a", { lw: 5, d: 5 }); c.translate(0, -58); c.rotate(zit);
    at(c, 30, -22, mix(1.5, 0, k), 1, () => { shape(c, box(-3, -34, 7, 36, 2), "#ffe52e", INK, 4); shape(c, box(-3, -36, 24, 15, 3), "#ffe52e", INK, 4); });
    koerper(c, d => { d.moveTo(-36, 4); d.lineTo(-36, -20); d.arc(-16, -20, 20, Math.PI, Math.PI * 1.5); d.lineTo(20, -40); d.arc(20, -20, 20, -Math.PI / 2, 0); d.lineTo(40, 4); d.closePath(); }, "#3f8cf0", { lw: 6, d: 9 });
    const o = ell(-16, -17, 14, 17); shape(c, o, "#1c2c6e", INK, 4.5); if (k > 0.05) at(c, -20 - 12 * k, -18, -0.15, 1, () => { shape(c, box(-18, -10, 30, 20, 2), "#fff6ea", INK, 4); shape(c, d => { d.moveTo(-3, 5); d.bezierCurveTo(-14, -3, -6, -9, -3, -3); d.bezierCurveTo(0, -9, 8, -3, -3, 5); }, "#ff5f77", null); }); });
}
/** Gänseblümchen drehen die Köpfe zum Ball */
function bluemchen(c, x, y, s, t, i, ball, u) {
  const w = Math.atan2(ball.y - y + 40, ball.x - x), q = (x - M) / breit(y) * 0.7, hop = huepf(u, T_HICK, T_HICK + 0.4, 16);
  at(c, x, y, q, s, () => { const kx = Math.cos(w) * 9 + welle(t, 5, i) * 3, ky = -40 - hop + Math.sin(w) * 4; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(-4, -20, kx, ky); strich(c, 9, INK); strich(c, 4, "#2bb59a"); shape(c, ell(9, -8, 10, 4.5, -0.5), "#2bb59a", INK, 3.5);
    at(c, kx, ky, w * 0.15, 1, () => { c.scale(0.96, 0.9); for (const [r, col] of [[10.5, INK], [7, "#fff"]]) for (let k = 0; k < 8; k++) { const a = k * TAU / 8; shape(c, ell(Math.cos(a) * 14, Math.sin(a) * 14, r, r * 0.8, a), col, null); } shape(c, ell(Math.cos(w) * 4, Math.sin(w) * 4, 9), "#ffc22e", INK, 3); }); });
}
const BLUMEN = [[1366, 256, 0.92], [1400, 262, 1.08], [1434, 266, 0.86], [246, 304, 0.8], [272, 312, 0.95], [1514, 290, 0.8]].map(([x, y, k]) => [x, y + je(0, 26), k * je(1, 0.85)]);

// ---------- Verlorene Sachen auf der Umlaufbahn ----------
function kanne(c) { c.beginPath(); c.ellipse(-28, 0, 20, 18, 0, 0, TAU); strich(c, 14, INK); strich(c, 6, "#22aeb8"); c.beginPath(); c.moveTo(22, 14); c.lineTo(54, -18); strich(c, 18, INK); strich(c, 9, "#22aeb8"); koerper(c, poly([[44, -26], [62, -8], [72, -26], [60, -38]]), "#7deade", { lw: 5, d: 4 }); koerper(c, poly([[-26, -22], [22, -22], [28, 26], [-30, 26]]), "#2fc9c4", { lw: 6, d: 9 }); for (const [x, y, r] of [[84, -30, 5], [94, -14, 4]]) shape(c, ell(x, y, r), "#a8f4ff", INK, 3); }
const ZEIT = 3.73, L_SCHUH = RING.nahe(...je([346, -4], [262, 62]), 1000);
const FUNDE = [[c => { turnschuh(c); }, L_SCHUH, 0.92, 0.25, true, 1], [kanne, RING.nahe(...je([128, -62], [140, 54]), 1000), 0.78, -0.1, false, -1], [socke, RING.nahe(...je([1650, -48], [1600, 46]), 0), 0.88, 0.5, false, -1]];
/** Solange die Leuchtspur steht, schweben die Sachen neben der Bahn: der Schuh außen, Kanne und Socke innen */
const fundOrt = (i, u) => { const p = RING.auf((((FUNDE[i][1] + (u - ZEIT) * RING.lang / PER) % RING.lang) + RING.lang) % RING.lang), n = FUNDE[i][5] * je(66, 54) * p.w * bei(u, [[0, 0], [1.2, 0], [1.7, 1], [4.2, 1], [5, 0], [PER, 0]]); return { ...p, x: p.x - Math.sin(p.a) * n, y: p.y + Math.cos(p.a) * n }; };
/** Weicher Schatten auf dem Planeten: die Sachen schweben */
function glowSchatten(c, x, y, r) { c.save(); c.translate(x, y); c.scale(1, 0.36); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, "rgba(96,14,96,.42)"); g.addColorStop(0.5, "rgba(96,14,96,.3)"); g.addColorStop(1, "rgba(96,14,96,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); }
function fundstuecke(c, t, u, lage, ball) {
  FUNDE.forEach(([f, , k, ph, s], i) => {
    const p = fundOrt(i, u), hinten = p.x > 500 && p.x < 1262 && p.y < 200, fern = p.w < 0.985; if (lage === "hinten" ? !fern : fern) return; if (hinten && lage !== "hinten") return;
    if (!fern) { c.save(); c.beginPath(); kugel(-4)(c); c.clip(); glowSchatten(c, p.x + 40, p.y + 62, 46 * k); c.restore(); }
    const nahB = ball.um ? 0 : Math.max(0, 1 - Math.hypot(ball.x - p.x, ball.y - p.y) / 190), weg = Math.atan2(p.y - ball.y - 60, p.x - ball.x); p.x += Math.cos(weg) * 90 * smooth(nahB); p.y += Math.sin(weg) * 90 * smooth(nahB);      // dem Ball weichen sie aus
    const schubs = ball.um ? Math.max(0, 1 - Math.hypot(ball.x - p.x, ball.y - p.y) / 200) : 0;
    at(c, p.x + welle(t, 3, ph * 9) * 6, p.y + welle(t, 4, ph * 5) * 6 - schubs * 14, ph + welle(t, 2, ph * 4) * 0.4 + TAU * smooth((u - ZEIT - 0.5 - i * 0.3) / 3) * (i % 2 ? -1 : 1), k * Math.max(0.5, p.w), () => { if (s) senkel(c, welle(t, 12)); f(c); });
  });
}

// ---------- Himmelsleben ----------
/** Winziger Nachbar: dort wird auch gespielt, und auch dort fliegt der Ball außen herum */
function nachbar(c, t) {
  const w = -TAU * 3 * t / PER + 1.5, bx = Math.cos(w) * 62, by = Math.sin(w) * 20;
  const ball = () => { c.beginPath(); c.ellipse(0, 0, 62, 20, 0, w + 0.15, w + 1.3); strich(c, 4, "rgba(255,224,90,.75)"); shape(c, ell(bx, by, 7), "#fff", INK, 3); };
  at(c, ...je([402, -160, -0.28, 1.45], [408, -40, -0.28, 0.82]), () => { glow(c, 0, 0, 80, "255,170,220", 0.4); if (by < 0) ball();
    for (const [x, col, n] of [[-15, "#ffc22e", 6], [15, "#5fe0d4", 5]]) at(c, x, -29 - Math.abs(welle(t, n * 2)) * 6, x * 0.02, 1, () => { shape(c, box(-6, -4, 12, 6, 2), "#fff", INK, 2.5); koerper(c, ell(0, -12, 10), col, { lw: 3, d: 3, k: 0 }); for (const q of [-4, 3]) shape(c, ell(q + (by < 0 ? 0 : Math.cos(w) * 2), -13, 1.8), INK, null); });
    koerper(c, ell(0, 0, 34), "#c07af0", { lw: 4.5, d: 10, muster: () => { for (const [x, y, r] of [[-12, 8, 7], [10, 16, 5], [8, -10, 6]]) shape(c, ell(x, y, r, r * 0.7), "#9a52d0", null); } });
    if (by >= 0) ball(); });
}
const WOLKEN = [[1530, 236, 1.05, 0], [1704, 330, 0.9, 1], [1010, 116, 0.8, 2], [700, 128, 0.9, 3], [222, 250, 1, 4], [76, 346, 0.85, 5]].map(([x, y, s, i]) => [x, y + OBEN - 105, s, i]);
function wolken(c, t, u) { WOLKEN.forEach(([x, y, s, i]) => { const weg = bei(u, [[0, 0], [2.2 + 0.12 * i, 0], [2.6 + 0.12 * i, 1], [6, 0], [PER, 0]]); at(c, x + welle(t, 1, i) * 22 - weg * 20, y + welle(t, 2, i * 2) * 5 - weg * 10, neig(clamp(x, 60, 1700)) * 0.7, s, () => { const P = [[-66, 2, 26], [-30, -18, 38], [20, -26, 42], [62, -2, 30]], g = lin(c, -60, 34, [[0, "#f3a3cf"], [1, "#9a50c6"]]);
  for (const [a, b, r] of P) { const p = ell(a, b, r); shape(c, p, g, null); inside(c, p, () => { saum(c, p, -r * 0.2, -r * 0.14, "rgba(110,44,176,.4)"); saum(c, p, r * 0.16, r * 0.2, "rgba(255,218,190,.9)"); }); } }); }); }
const hell = (c, x, y, s, t, i) => { const k = s * (0.86 + 0.14 * welle(t, 4 + i, i * 2)); glow(c, x, y, k * 2, "255,226,170", 0.5); shape(c, star(x, y, k * 0.26, k, 4), "#fff6c8", null); };
/** Gegenlicht: wo der Ball hinter der Kugel fliegt, glüht der Horizont */
function gegenlicht(c, t, u, l) {
  const nach = bei(u, [[0, 0], [T_WEG[0] - 0.05, 0], [T_WEG[0] + 0.1, 1], [T_DA + 0.1, 1], [T_DA + 0.8, 0], [PER, 0]]); if (nach < 0.01) return;
  const z = zurueck(u), x = lichtX(u), stark = z > 0 && z < 1 ? Math.min(1, z * 9, (1 - z) * 9) : 0, bleibt = 1 - 0.55 * smooth((u - T_WEG[1]) / 0.4);
  dahinter(c, () => {
    const zug = () => { c.beginPath(); for (let q = X_R; q >= x; q -= 6) (q === X_R ? c.moveTo(q, kante(q)) : c.lineTo(q, kante(q))); };
    if (X_R - x > 12) for (const [w, a] of [[110, 0.12], [64, 0.2], [36, 0.45], [18, 1]]) { zug(); c.lineCap = "butt"; strich(c, w, linX(c, x, X_R, [[0, `rgba(255,216,90,${a * nach * bleibt * (z < 1 ? 1 : 0)})`], [0.2, `rgba(255,206,80,${a * nach * bleibt})`], [0.84, `rgba(255,190,80,${a * nach * bleibt * 0.8})`], [1, "rgba(255,190,80,0)"]])); }
    if (stark) komet(c, t, x, stark);
  });
  // Der Rand selbst leuchtet mit
  if (stark) { c.save(); c.beginPath(); kugel(-3)(c); c.clip(); glow(c, x + 20, kante(x) + 6, 150, "255,240,150", 0.9 * stark, 0.4); c.restore(); }
  // Funken hüpfen über den Horizont
  for (let i = 0; i < 14; i++) { const q = 0.03 + i / 14.4, zeit = u - mix(T_WEG[0], T_WEG[1], q); if (zeit < 0 || zeit > 0.7) continue; const k = zeit / 0.7, X = mix(X_R, X_L, q), h = 80 + 60 * K.streu(i)[0], r = 17 * (1 - k); shape(c, star(X + k * 40, kante(X) - 30 - 4 * h * k * (1 - k * 0.8), r * 0.35, r, 4, k * 3), "#fff0a0", null); }
}
/** Der Ball hinter dem Rand: ein gleißender Komet, der halb über den Horizont schaut */
function komet(c, t, x, a) {
  const y = q => kante(q) - 20; c.save(); c.globalAlpha = a; glow(c, x, y(x), 250, "255,228,120", 1, 0.85);
  c.save(); c.translate(x, y(x)); { const g = c.createRadialGradient(0, 0, 20, 0, 0, 210); g.addColorStop(0, "rgba(255,250,214,.85)"); g.addColorStop(1, "rgba(255,232,150,0)"); c.fillStyle = g; } for (let i = 0; i < 9; i++) { const w = Math.PI + (i + 0.5) * Math.PI / 9 + 0.08 * welle(t, 14, i), r = 170 + 44 * (i % 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(w - 0.07) * r, Math.sin(w - 0.07) * r); c.lineTo(Math.cos(w + 0.07) * r, Math.sin(w + 0.07) * r); c.fill(); } c.restore();
  const lang = Math.min(330, X_R - x + 30);
  for (const [h, f, l] of [[34, "#ff9a1f", 1], [25, "#ffd83a", 0.82], [15, "#fffbe0", 0.6]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i <= 14; i++) { const q = x + i / 14 * lang * l; c.lineTo(q, y(q) - h * Math.sqrt(1 - i / 14)); } for (let i = 14; i >= 0; i--) { const q = x + i / 14 * lang * l; c.lineTo(q, y(q) + h * Math.sqrt(1 - i / 14)); } c.arc(x, y(x), h, Math.PI / 2, Math.PI * 1.5); c.fill(); }
  shape(c, ell(x, y(x), 25), "#fff", null); c.restore();
}

// ---------- Vordergrund ----------
function nah(c, t, u) {
  const ruck = huepf(u, T_HICK, T_HICK + 0.5, 0.18) + huepf(u, T_KICK, T_KICK + 0.35, 0.12);
  const halm = (x, h, w, col, licht) => { const n = w + welle(t, 3, x * 0.01) * 0.06 + ruck, sx = x + Math.sin(n) * h, sy = 740 - Math.cos(n) * h; shape(c, d => { d.moveTo(x - 13, 750); d.quadraticCurveTo(x - 6, 750 - h * 0.5, sx, sy); d.quadraticCurveTo(x + 12, 750 - h * 0.45, x + 15, 750); d.closePath(); }, col, null); c.beginPath(); c.moveTo(x - 11, 746); c.quadraticCurveTo(x - 5, 750 - h * 0.5, sx, sy); strich(c, 3.5, licht); return [sx, sy]; };
  for (const [x, h, w] of [[-90, 120, 0.2], [-52, 90, -0.1], [-20, 74, 0.25], [18, 58, 0.1], [52, 66, 0.35], [84, 44, 0.5], [262, 46, -0.2], [288, 60, 0.12], [314, 42, 0.4], [1470, 44, -0.35], [1496, 58, -0.05], [1522, 46, 0.3], [1690, 46, -0.5], [1722, 64, -0.3], [1752, 60, 0], [1790, 88, -0.2], [1830, 120, 0]]) halm(x, h, w, "#54125f", x < 900 ? "#ff9a8a" : "#52c9d6");
  for (const [x, h, w, r] of [[30, 82, 0.12, 17], [1738, 86, -0.14, 17]]) { const [a, b] = halm(x, h, w, "#54125f", "#c2489a"); for (let k = 0; k < 7; k++) { const q = k * TAU / 7 + 0.2; shape(c, ell(a + Math.cos(q) * r, b + Math.sin(q) * r, r * 0.66, r * 0.5, q), "#8a2a86", null); } shape(c, ell(a, b, r * 0.62), "#ff9a4a", null); c.beginPath(); c.arc(a, b, r * 1.35, Math.PI * 1.05, Math.PI * 1.5); strich(c, 3.5, x < 900 ? "#ffc2a0" : "#7be4e0"); }
}

/** Aufprall: Stern, der in einem Augenblick aufplatzt und verschwindet (z = 0..1) */
function platzt(c, x, y, k, z) {
  if (z <= 0 || z >= 1) return; const g = k * (z < 0.3 ? 0.5 + 0.5 * smooth(z / 0.3) : 1 + 0.12 * z), a = 1 - smooth((z - 0.55) / 0.45);
  c.save(); c.globalAlpha = a; at(c, x, y, -0.3 + z * 0.25, g, () => { shape(c, star(0, 0, 28, 60, 9), "#ff9a1f", INK, 6); shape(c, star(0, 0, 18, 42, 9), "#ffe052", null); shape(c, star(0, 0, 9, 24, 9), "#fffbe0", null); });
  c.beginPath(); for (let i = 0; i < 9; i++) { const w = i * TAU / 9 + 0.1; c.moveTo(x + Math.cos(w) * k * (64 + 20 * z), y + Math.sin(w) * k * (64 + 20 * z)); c.lineTo(x + Math.cos(w) * k * (72 + 44 * z), y + Math.sin(w) * k * (72 + 44 * z)); } strich(c, 9 * k * (1 - z) + 0.1, "#fff3b0"); c.restore();
}

// ---------- Hüpfer der beiden: [Absprung, Landung, Höhe] ----------
const HOCH = [[[0.2, 0.62, 16], [0.66, 1.06, 16], [3.56, 4.26, 82], [4.78, 5.28, 112], [5.4, 5.86, 92], [6.72, 7.1, 44], [7.2, 7.58, 44], [7.68, 8.06, 38]], [[0.2, 0.62, 14], [0.7, 1.12, 14], [1.24, 1.82, 92], [2.1, 2.38, 24], [2.42, 2.7, 24], [7.86, 8.22, 36], [8.32, 8.68, 32]]];
const schritte = (u, a, b, S) => mix(a, b, S.reduce((k, [v, z]) => k + clamp((u - v) / (z - v), 0, 1), 0) / S.length);
/** Stauchen: kurz vor dem Absprung und beim Landen; die Gegnerin duckt sich außerdem unter dem Ball weg */
const staucht = (u, i) => Math.max(i ? 0.3 * bei(u, [[0, 0], [7.04, 0], [7.2, 1], [7.46, 1], [7.66, 0], [PER, 0]]) : 0, ...HOCH[i].map(([a, z, h]) => { const k = Math.min(1, h / 60), v = (u - a + 0.09) / 0.09, n = (u - z) / 0.2; return v > 0 && v < 1 ? 0.13 * k * Math.sin(v * Math.PI) : n > 0 && n < 1 ? 0.24 * k * Math.sin(Math.sqrt(n) * Math.PI) : 0; }));
/** Schuhspitze: hebt sich beim Absprung und kippt vor der Landung nach unten */
const fuss = (u, i) => { for (const [a, z] of HOCH[i]) if (u > a && u < z) { const k = (u - a) / (z - a); return 0.2 * Math.sin(k * TAU) * (k < 0.5 ? 1 : 0.6); } return 0; };

// ---------- Nach dem Tor ----------
/** Spielstand 3:1 bis zum Einschlafen. Die Anzeige schreibt die Zahl mit der Schrift, die beim Umwandeln eingestellt ist: so ploppt sie auf */
let stift = null;
const zahl = (n, g, hell) => ({ toString() { if (stift) { stift.font = stift.font.replace(/[\d.]+px/, `${(34 * g).toFixed(1)}px`); if (hell) stift.fillStyle = "#fff6b0"; } return String(n); } });
function anzeige(u) { const k = u - T_TOR - 0.1, z = k > 0 && u < 9.25; return [zahl(z ? 3 : 2, z && k < 0.7 ? 1 + 0.75 * Math.exp(-4.5 * k) * Math.max(-0.12, Math.cos(k * 9)) * Math.min(1, 0.4 + k * 12) : 1, z && k < 0.24), zahl(1, 1)]; }
/** Strahlen hinter der Anzeige, genau hinter der neuen Zahl */
function tafelstrahlen(c, u) {
  const k = (u - T_TOR - 0.08) / 0.8; if (k <= 0 || k >= 1) return;
  const m = c.getTransform(), d = c.canvas.width / (globalThis.innerWidth || c.canvas.width), s = m.a / d, y = (Math.max(8, 31 - 28 * s) - m.f / d) / s + 28, r = eo2(k), x = M - 40;
  c.save(); glow(c, x, y, 230, "255,214,80", 0.9 * (1 - k));
  for (let i = 0; i < 16; i++) { const w = i * TAU / 16 + 0.1, lang = i % 2 ? 78 : 50, a = 34 + 70 * smooth((k - 0.35) / 0.65), b = 46 + lang * r, h = 17 * (1 - k); if (b - a < 6) continue; const p = poly([[x + Math.cos(w) * a - Math.sin(w) * h, y + Math.sin(w) * a + Math.cos(w) * h], [x + Math.cos(w) * b, y + Math.sin(w) * b], [x + Math.cos(w) * a + Math.sin(w) * h, y + Math.sin(w) * a - Math.cos(w) * h]]); shape(c, p, i % 2 ? "#ffe52e" : "#ffa62a", INK, 5 * (1 - k)); shape(c, p, i % 2 ? "#ffe52e" : "#ffa62a", null); }
  c.restore();
}
/** Netz beult aus: Maschen spannen sich um den Ball */
function netzbeule(c, u) {
  const n = u - T_TOR; if (n <= 0 || n > 0.95) return;
  // Hinter dem Pfosten wölbt sich das Netz prall nach außen, federt zweimal nach und fällt zusammen
  const b = Math.min(1, n / 0.07) * (n < 0.12 ? 1 : 0.74 + 0.26 * Math.cos((n - 0.12) * 17)) * (1 - smooth((n - 0.3) / 0.4)); if (b < 0.04) return;
  const o = ballOrt(Math.min(u, T_TOR + 0.1)), R1 = 30 + 62 * b, X = 1660 + R1 * 0.62, Y = o.y + 8, lage = (x, y) => { const q = Math.hypot(x, y), v = q ? Math.sin(Math.min(1, q) * Math.PI / 2) / q : 1; return [X + x * v * R1 * 1.04, Y + y * v * R1]; };
  c.save(); c.beginPath(); c.rect(1654, 300, 300, 500); c.clip(); c.globalAlpha = Math.min(1, b * 2); const g = c.createRadialGradient(X - 26, Y - 30, 8, X, Y, R1 * 1.04); g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(0.6, "rgba(255,240,250,.16)"); g.addColorStop(1, "rgba(120,40,130,.34)"); c.fillStyle = g; c.beginPath(); ell(X, Y, R1 * 1.04, R1)(c); c.fill();
  for (const [w, f] of [[6.5, "rgba(50,14,84,.55)"], [3, "#fff"]]) { c.beginPath(); for (const e of [1, -1]) for (let i = -4; i <= 4; i++) { const q = i * 0.215, h = Math.sqrt(1 - q * q); for (let k = -8; k <= 8; k++) { const v = k / 8 * h, p = lage((q + v * e) * 0.7071, (v - q * e) * 0.7071); if (k === -8) c.moveTo(...p); else c.lineTo(...p); } } strich(c, w, f); }
  c.beginPath(); ell(X, Y, R1 * 1.04, R1)(c); strich(c, 9, INK); strich(c, 4, "#fff"); c.restore();
}
/** Große Sterne regnen aus dem Tor ins Feld (hinter den Köpfen) */
function sternenregen(c, u) {
  const n = u - T_TOR; if (n <= 0 || n > 2.1) return;
  if (n < 0.35) { const k = n / 0.35; c.beginPath(); c.arc(1668, 500, 40 + 210 * eo2(k), Math.PI * 0.55, Math.PI * 1.45); strich(c, 26 * (1 - k) + 0.1, "rgba(255,226,110,.7)"); }
  for (let i = 0; i < 26; i++) {
    const [a, q] = K.streu(i + 1), start = (i % 3) * 0.09, k = n - start, dauer = 1.25 + 0.5 * q; if (k <= 0 || k > dauer) continue;
    const boden = (G + 20 - 26 * q), vx = -(150 + 760 * a), vy = -(420 + 620 * q), x = 1668 + vx * k * (1 - 0.18 * k), y0 = 500 + vy * k + 830 * k * k, y = y0 > boden ? boden - Math.abs(Math.sin((y0 - boden) / 60)) * 26 : y0, r = (i % 3 ? 27 : 44) * Math.min(1, 0.35 + k * 6) * (1 - smooth((k - dauer + 0.35) / 0.35)); if (r < 1) continue;
    const f = i % 4 === 3 ? ["#ffe052", "#fffbe0"] : i % 2 ? ["#ffb020", "#ffe052"] : ["#ff8a1f", "#ffc83a"];
    shape(c, star(x, y, r * 0.5, r, 5, k * (i % 2 ? 4 : -3) + i), f[0], INK, Math.min(5, r * 0.17)); shape(c, star(x, y, r * 0.28, r * 0.58, 5, k * (i % 2 ? 4 : -3) + i), f[1], null);
  }
}

export default {
  name: "Kleinster Planet", satz: "Schießt du übers Tor, fliegt der Ball um den Planeten und kommt von hinten zurück.",
  zeit: ZEIT, szenen: [0.7, 2.78, 4.16], filmdauer: PER,
  arena: {
    bg(b, V) { b.save(); b.lineJoin = b.lineCap = "round"; himmel(b, V); bodenMalen(b, V); for (const [x, s, q] of je([[452, 0.9], [1322, 0.9], [668, 0.8], [1558, 1], [1176, 0.8], [1222, 0.6], [186, 0.95]], [[372, 0.8], [600, 0.7], [1400, 0.8], [1558, 0.9], [1004, 0.7], [760, 0.6], [140, 0.8]])) gras(b, x, s, q); b.restore(); },
    mid(c, s) {
      const t = s.t, u = uhr(t), ball = ballOrt(u), l = ball.um ? ball.l : u >= T_DA && u < T_DA + 1.2 ? LANG : 0, ab = LANG * smooth((u - T_DA - 0.05) / 1.1);
      c.save(); c.lineJoin = c.lineCap = "round";
      je([[250, -212, 24], [1330, -206, 26], [560, -120, 15], [1290, -60, 16]], [[230, -58, 18], [1440, -52, 20], [520, -40, 11], [1346, 40, 12], [760, 60, 10]]).forEach(([x, y, k], i) => hell(c, x, y, k, t, i));
      kegel(c, u, t); nachbar(c, t);
      dahinter(c, () => {
        wolken(c, t, u); gegenlicht(c, t, u, l);
        const o = { ab, spitz: 1 - smooth((u - T_DA) / 0.25) }, V = (a, b) => spur(c, BAHN, Math.max(a, ab), Math.min(b, l), l, o);
        if (l > ab) { V(RIN, L_R + 60); V(L_L - 60, LIN); funken(c, t, ab, l, false); }
        const q = BAHN.nahe(...je([1420, 0], [1424, 88]), 1000); if (l > q + 60 && ab < q) pfeil(c, q, 1.05); const q2 = BAHN.nahe(...je([420, 58], [326, 90]), L_L); if (l > q2 + 60 && ab < q2) pfeil(c, q2, 1.15);
        fundstuecke(c, t, u, "hinten", ball);
        if (ball.um && ball.w < 0.985 && !ball.weg) { glow(c, ball.x, ball.y, 100 * ball.w, "255,244,150", 0.85); shape(c, ell(ball.x, ball.y, R * 1.16 * ball.w), "#fff", null); drawBall(c, "klassik", ball.x, ball.y, R * ball.w, drall(u), 1, null, { t }); }
      });
      const kz = kitzelt(u), hopp = -Math.abs(welle(t, 29)) * 5 * kz - huepf(u, T_HICK, T_HICK + 0.35, 14);
      const ziel = ball.weg ? { x: lichtX(u), y: kante(lichtX(u)) - 40 } : ball;      // hinter dem Rand folgen alle Blicke dem Lichtpunkt
      gesicht(c, t, u, ziel);
      c.save(); c.translate(0, hopp); blit(c, layer("kp3-turm", X_TURM - 120, -260, X_TURM + 120, 330, turm)); at(c, X_BAUM, kante(X_BAUM) + 18, biegen(u), 1, () => { c.translate(-X_BAUM, -kante(X_BAUM) - 18); blit(c, layer("kp3-baum", X_BAUM - 170, -200, X_BAUM + 170, 330, baum)); schaukel(c, t, u); }); waesche(c, t, u); briefkasten(c, t, u); c.restore();
      hase(c, t, u, fundOrt(0, u)); schildkroete(c, t, u, rundenbuch(c, u), ziel); BLUMEN.forEach(([x, y, k], i) => bluemchen(c, x, y, k, t, i, ziel, u));
      c.restore();
    },
  },
  lage(t) {
    const u = uhr(t), b = ballOrt(u), gang = (S, k) => S.reduce((h, [a, z, q]) => h + huepf(u, a, z, q), 0);
    // Zurück geht es in Hüpfern: am Boden steht der Fuß, in der Luft kommt man voran
    const du = { x: bei(u, [[0, 470], [0.2, 470], [1.08, 602], [3.5, 602], [4.3, 640], [6.6, 640], [PER, 640]]), dir: 1, kick: u > T_KICK - 0.1 && u < T_KICK + 0.16 ? 0.85 : fuss(u, 0), mood: (u > 1.5 && u < 3.86) || (u > 4.5 && u < 6.6) ? "happy" : u > 3.86 && u < 4.2 ? "angry" : "", h: gang(HOCH[0]) };
    if (u > 6.6) du.x = schritte(u, 640, 470, HOCH[0].slice(-3));
    const ge = { x: u > 7.8 ? schritte(u, 1180, 1262, HOCH[1].slice(-2)) : bei(u, [[0, 1262], [0.2, 1262], [1.15, 1180], [PER, 1180]]), dir: u > 4.4 && u < 6.2 ? 1 : -1, kick: fuss(u, 1), mood: u > 1.95 && u < 2.9 ? "happy" : u > 4.4 && u < 6.4 ? "sad" : "", h: gang(HOCH[1]) };
    // Das Netz fängt den Ball: Stärke hängt nur von u ab
    const n = u - T_TOR; if (n > -0.05 && n < 1.5) fx.net(1, 505, n < 0 || n > 1.35 ? 0 : 5.5 * Math.min(1, n / 0.05) * Math.exp(-2.6 * n) * Math.cos(n * 13));
    const eigen = b.um && b.w < 0.985;                    // auf der fernen Bahn zeichnet ihn die Kulisse
    return { p: [du, ge], stand: anzeige(u), b: { x: b.x, y: eigen ? Math.max(40, b.y) : b.y, r: R * (b.w || 1), alpha: eigen ? 0 : 1, vx: 0, vy: 0, a: drall(u) } };
  },
  hinten(c, s) {
    const t = s.t, u = uhr(t), ball = ballOrt(u), l = ball.um ? ball.l : u >= T_DA && u < T_DA + 1.2 ? LANG : 0, ab = LANG * smooth((u - T_DA - 0.05) / 1.1); stift = c; c.save(); c.lineCap = "round";
    s.p.forEach((p, i) => { p.land = staucht(u, i); });
    // lange weiche Schatten der Köpfe
    for (const p of s.p) { const h = G - 54 - p.y; at(c, p.x + 20 + h * 0.5, G + 8, 0.1, 1 / (1 + Math.max(0, h) / 90), () => { c.fillStyle = `rgba(96,14,96,${0.3 - Math.min(0.14, h * 0.001)})`; c.beginPath(); c.ellipse(58, 4, 88, 13, 0, 0, TAU); c.fill(); }); }
    if (l > ab) {
      // Schatten der Spur auf der Kugel: die Bahn schwebt
      const S = (a, b, dx, dy) => { a = Math.max(a, ab); b = Math.min(b, l); if (b - a < 10) return; c.save(); c.beginPath(); kugel(-4)(c); c.clip(); c.beginPath(); for (let q = a; q <= b; q += 14) { const p = BAHN.auf(q), k = Math.min(1, (q < L_R ? q : LANG - q) / 420); c.lineTo(p.x + dx * k, p.y + dy * k); } for (const [w, d] of [[34, 0.1], [20, 0.16]]) strich(c, w, `rgba(104,14,96,${d})`); c.restore(); };
      S(0, RIN + 200, 44, 74); S(LIN - 100, LANG, 44, 74);
      if (l > LIN) for (let q = l + 74, i = 0; q < LANG - 30; q += 42, i++) { const p = BAHN.auf(q); shape(c, ell(p.x, p.y, 10.5 - i * 0.35), "#ffe94a", "#7a1a54", 5.5); }
      const o = { ab, spitz: 1 - smooth((u - T_DA) / 0.25) }; spur(c, BAHN, ab, Math.min(l, RIN), l, o); if (l > LIN) spur(c, BAHN, Math.max(LIN, ab), l, l, o); funken(c, t, ab, l, true);
      for (const [x, y, k] of [[1000, 435, 1], [1440, 267, 1.12]]) { const q = BAHN.nahe(x, y); if (q < l - 60 && q > ab) pfeil(c, q, k); }
      platzt(c, 672, 566, 1.25, (u - T_KICK) / 0.26);
      if (ball.um && ball.w >= 0.985) glow(c, ball.x, ball.y, 105 * ball.w, "255,244,150", 0.9);
    }
    fundstuecke(c, t, u, "vorn", ball);
    // Kopfball: zweite, kurze Spur ins Tor
    if (u > T_DA && u < T_TOR + 0.45) { const a = clamp((u - T_DA) / (T_TOR - T_DA), 0, 1), z = clamp((u - T_DA - 0.32) / 0.8, 0, 1); spur(c, KOPFBALL, KOPFBALL.lang * z, KOPFBALL.lang * a, KOPFBALL.lang * a, { duenn: 0.85, ab: KOPFBALL.lang * z - 60 * (1 - z), spitz: 1 - z }); }
    platzt(c, 566, 474, 2.3, (u - T_DA) / 0.36);          // der einzige große Knall: hinter Kopf und Ball
    sternenregen(c, u);
    c.restore();
  },
  vorn(c, s) {
    const u = uhr(s.t), p = s.p[1];
    netzbeule(c, u);
    // Der Gegner merkt es: große Augen, offener Mund
    const oben = u > 6.98 && u < 7.62; if ((u < 3.12 || u > 4.38) && !oben) return;      // zweites Mal: der Ball fliegt über ihre Haarknoten
    const auf = oben ? Math.min(smooth((u - 6.98) / 0.1), smooth((7.62 - u) / 0.1)) : smooth((u - 3.12) / 0.14), x = p.x - 8, y = p.y - 2 + 60 * staucht(u, 1), a = Math.atan2(s.b.y - y, s.b.x - x), b = ballOrt(u), w = u < 3.45 ? Math.atan2(b.y - y, b.x - x) : a;
    for (const d of [-1, 1]) { shape(c, ell(x + d * 17, y - 4, 17, 20 * auf + 0.1), "#fff", INK, 4.5); shape(c, ell(x + d * 17 + Math.cos(w) * 9, y - 4 + Math.sin(w) * 9 * auf, 6.5 * auf + 0.1), INK, null); }
    shape(c, ell(x, y + 29, 9 * auf + 0.1, 12 * auf + 0.1), "#7c1f3c", INK, 4);
    if (oben) return;
    c.beginPath(); for (const q of [-2.2, -1.75, -1.3]) { c.moveTo(p.x + Math.cos(q) * 90, p.y + Math.sin(q) * 90); c.lineTo(p.x + Math.cos(q) * (90 + 30 * auf), p.y + Math.sin(q) * (90 + 30 * auf)); } strich(c, 13, INK); strich(c, 6, "#fff");
  },
  ganzvorn(c, s) { nah(c, s.t, uhr(s.t)); tafelstrahlen(c, uhr(s.t)); },
};
const eo2 = k => 1 - (1 - k) ** 3;
const RIN = BAHN.nahe(...je([1560, 196], [1545, 230])), LIN = BAHN.nahe(...je([52, 24], [58, 112]), L_L);         // hier wechselt die Spur zwischen vorn und Ferne
const KOPFBALL = linie(Array.from({ length: 13 }, (_, i) => { const p = spring(mix(T_DA, T_TOR, i / 12), DANACH); return [p.x, p.y, 1]; }));
