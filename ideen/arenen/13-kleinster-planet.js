// Kleinster Planet: ein Garten im All. Das Feld liegt auf dem Bauch einer winzigen Kugel mit schläfrigem Gesicht.
// Ein Ball, der über ein Tor fliegt, umrundet die Kugel (hinten kitzelt er sie) und kommt dem Schützen in den Rücken.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, box, clamp, drawBall, ell, glow, inside, layer, blit, lin, mix, poly, rng, shape, smooth, star, strich } = K;

// ---------- Kugel ----------
// Umriss: halbe Ellipse, oben eng gewölbt, an den Seiten so breit, dass beide Tore ganz auf dem Boden stehen
const OBEN = 105, KA = 970, KB = 480, KY = OBEN + KB;
const breit = y => KA * Math.sqrt(1 - (Math.max(0, KY - y) / KB) ** 2);        // halbe Breite auf Höhe y
const kante = x => KY - KB * Math.sqrt(Math.max(0, 1 - ((x - M) / KA) ** 2));   // Horizont über x
const HINTEN = 334, SINK = 130;                                  // hintere Feldlinie in der Mitte; so weit sinkt sie zum Rand hin
const kugel = (e = 0) => d => { d.ellipse(M, KY, KA + e, KB + e, 0, Math.PI, TAU); d.lineTo(M + KA + e, 1400); d.lineTo(M - KA - e, 1400); d.closePath(); };
/** Flacher Boden → Kugel: Längslinien laufen wie Längengrade zum Scheitel, Querlinien biegen sich mit dem Horizont */
const beule = (x, y) => { const t = (G - y) / (G - FT); if (t <= 0) return [x, y]; const u = (x - M) / K.tiefe(y) / KA, z = G - t * (G - HINTEN) + t * SINK * u * u; return [M + u * mix(KA, breit(z), Math.min(1, t * 1.5)), z]; };
/** Neigung auf dem Horizont, etwas übertrieben: alles steht strahlenförmig ab */
const neig = x => { const u = (x - M) / KA; return Math.atan(KB / KA * u / Math.sqrt(1 - u * u)) * 1.45; };
/** Auf dem Horizont stehen: tief = wie weit unter der Kante */
const steh = (c, x, tief, s, fn) => at(c, x, kante(x) + tief, neig(x), s, fn);
/** Derselbe Ort in Weltkoordinaten */
const ort = (x, tief, s, lx, ly) => { const a = neig(x), k = Math.cos(a), q = Math.sin(a); return [x + (lx * k - ly * q) * s, kante(x) + tief + (lx * q + ly * k) * s]; };
/** Linien der Maschine auf die Wölbung biegen */
function gebogen(b) {
  let p = [0, 0];
  return { save() { b.save(); }, restore() { b.restore(); }, rect() {}, clip() {}, beginPath() { b.beginPath(); }, stroke() { b.stroke(); }, fill() { b.fill(); }, closePath() { b.closePath(); },
    moveTo(x, y) { p = [x, y]; b.moveTo(...beule(x, y)); }, lineTo(x, y) { for (let i = 1; i <= 24; i++) b.lineTo(...beule(mix(p[0], x, i / 24), mix(p[1], y, i / 24))); p = [x, y]; },
    ellipse(x, y, ...r) { b.ellipse(...beule(x, y), ...r); }, setLineDash(d) { b.setLineDash(d); },
    set strokeStyle(v) { b.strokeStyle = v; }, set fillStyle(v) { b.fillStyle = v; }, set lineWidth(v) { b.lineWidth = v; }, set lineJoin(v) { b.lineJoin = v; }, set lineCap(v) { b.lineCap = v; }, set globalAlpha(v) { b.globalAlpha = v; } };
}

// ---------- Umlaufbahn: x, y, Größe (1 = ganz nah) ----------
const STUETZ = [[668, 572, 1], [800, 500, 1], [1000, 428, 1], [1240, 362, 1], [1470, 292, 1], [1640, 202, 0.96], [1722, 74, 0.9], [1682, -62, 0.82], [1556, -108, 0.75], [1436, -36, 0.66], [1366, 78, 0.6], [1286, 151, 0.56], [1170, 108, 0.53], [1040, 78, 0.52], [881, 66, 0.52], [722, 78, 0.52], [592, 108, 0.53], [476, 151, 0.56], [396, 78, 0.62], [336, -36, 0.7], [226, -104, 0.8], [118, -56, 0.88], [84, 74, 0.95], [128, 220, 1], [236, 336, 1], [390, 440, 1], [548, 552, 1]];
const BAHN = (() => {
  const S = STUETZ, roh = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < 24; j++) roh.push([0, 1, 2].map(k => cr((S[i - 1] || S[i])[k], S[i][k], S[i + 1][k], (S[i + 2] || S[i + 1])[k], j / 24)));
  roh.push(S[S.length - 1]);
  let l = 0; return roh.map((p, i) => { if (i) l += Math.hypot(p[0] - roh[i - 1][0], p[1] - roh[i - 1][1]); const a = roh[Math.max(0, i - 1)], b = roh[Math.min(roh.length - 1, i + 1)]; return { x: p[0], y: p[1], w: p[2], l, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; });
})();
const LANG = BAHN[BAHN.length - 1].l;
const auf = l => { let i = 1; while (i < BAHN.length - 1 && BAHN[i].l < l) i++; const A = BAHN[i - 1], B = BAHN[i], f = clamp((l - A.l) / (B.l - A.l), 0, 1); return { x: mix(A.x, B.x, f), y: mix(A.y, B.y, f), w: mix(A.w, B.w, f), a: B.a, l }; };
const nahe = (x, y, ab) => BAHN.reduce((b, p) => (p.l > ab && Math.hypot(p.x - x, p.y - y) < Math.hypot(b.x - x, b.y - y) ? p : b), BAHN[BAHN.length - 1]).l;
const L_RECHTS = nahe(1366, 78, 0), L_LINKS = nahe(396, 78, L_RECHTS + 300), L_BALL = nahe(286, 376, L_LINKS);
const PER = 4, AN = 2.3;                                         // Runde, Ankunft im Rücken
const weg = u => (u < 2 ? L_BALL * (u / 2) : L_BALL + (LANG - L_BALL) * (u - 2) / (AN - 2));
const uhr = t => ((t % PER) + PER) % PER;
const stand = t => { const u = uhr(t); return u < AN ? weg(u) : 0; };

const rgb = (a, b, k) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join()})`;
const DUNKEL = [122, 26, 84], DUNST = [84, 44, 146];
/** Flugspur von l0 bis l1 als ein durchgehendes Band: vorn sattes Gelb mit dunklem Rand, hinter der Kugel schmal und gedämpft */
function spur(c, l0, l1, kopf) {
  if (l1 - l0 < 4) return;
  const n = Math.ceil((l1 - l0) / 8), P = []; for (let i = 0; i <= n; i++) P.push(auf(mix(l0, l1, i / n)));
  const komet = d => Math.max(0, 1 - d / 190) ** 2;                // kurz vor dem Ball schwillt das Leuchten an
  c.save(); c.lineCap = "butt"; c.lineJoin = "round";
  for (const [w, a] of [[66, 0.05], [54, 0.05], [44, 0.06], [35, 0.08]]) { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); strich(c, w * mix(P[0].w, P[n].w, 0.5), `rgba(255,190,50,${a})`); }
  const band = (h, farbe) => { for (let i = 0; i < n; i++) {
    const A = P[i], B = P[i + 1], fern = smooth((0.92 - A.w) / 0.34), v = Math.min(1, 0.45 + A.l / 500);
    const q = (p, d, vor) => { const b = (h * v + (h > 3 ? 12 * komet(kopf - p.l) : 7 * komet(kopf - p.l))) * p.w, x = p.x + Math.cos(p.a) * vor, y = p.y + Math.sin(p.a) * vor; return [x - Math.sin(p.a) * b * d, y + Math.cos(p.a) * b * d]; };
    c.fillStyle = farbe(fern); c.beginPath(); poly([q(A, 1, -0.7), q(B, 1, 0.7), q(B, -1, 0.7), q(A, -1, -0.7)])(c); c.fill();
  } };
  band(15, f => rgb(DUNKEL, DUNST, f)); band(10.5, f => rgb([255, 168, 24], [214, 142, 92], f)); band(7.5, f => rgb([255, 226, 48], [240, 190, 104], f)); band(2.6, f => rgb([255, 253, 214], [255, 222, 150], f));
  c.restore();
}
/** Richtungspfeil auf der Spur */
const pfeil = (c, l, s, fern) => { const p = auf(l); at(c, p.x, p.y, p.a, s, () => shape(c, poly([[34, 0], [-18, -31], [-6, 0], [-18, 31]]), fern ? "#f0c27c" : "#ffe52e", fern ? "#4a2488" : INK, 7)); };
/** Aufprall am Kopf des Schützen: hier ist die Spur losgegangen */
function aufprall(c, u) {
  const k = u < 0.25 ? 0.7 + u * 2.4 : 1.3 - 0.3 * smooth((u - 0.25) * 3); if (u > AN + 0.5) return;
  at(c, 684, 562, -0.3, k, () => { shape(c, star(0, 0, 27, 56, 8), "#ff9a1f", INK, 6); shape(c, star(0, 0, 16, 36, 8), "#fff6b8", null); });
}

// ---------- Himmel ----------
function himmel(b, R) {
  b.fillStyle = lin(b, R.y0, 620, [[0, "#190f45"], [0.45, "#35197a"], [0.8, "#5b2597"], [1, "#7c33a6"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
  b.save(); b.translate(M, -30); b.rotate(-0.3); b.fillStyle = "rgba(170,100,230,.13)"; for (const h of [160, 90]) { b.beginPath(); b.ellipse(0, 0, 1200, h, 0, 0, TAU); b.fill(); } b.restore();
  const r = rng(11); for (let i = 0; i < 70; i++) { b.fillStyle = `rgba(255,236,255,${r(0.2, 0.65)})`; b.beginPath(); b.arc(r(R.x0, R.x1), r(R.y0, 420), r(1.4, 3), 0, TAU); b.fill(); }
  // ferner Nachbar: klein, blass, ohne Kontur
  at(b, 1318, -138, -0.3, 1, () => {
    const ring = (von, bis) => { b.beginPath(); b.ellipse(0, 0, 88, 17, 0, von, bis); strich(b, 8, "#7d5cc0"); };
    ring(Math.PI, TAU); shape(b, ell(0, 0, 46), "#5a7fc0", null); inside(b, ell(0, 0, 46), () => { b.fillStyle = "#6c95cc"; b.fillRect(-60, -30, 120, 16); b.fillRect(-60, 2, 120, 12); b.fillStyle = "rgba(44,22,110,.4)"; b.beginPath(); b.arc(0, 0, 60, 0, TAU); b.arc(-15, -13, 48, 0, TAU, true); b.fill(); }); ring(0, Math.PI);
  });
  // dünne Lufthülle, links zur Sonne hin wärmer
  for (const [h, a] of [[84, 0.08], [50, 0.12], [22, 0.2]]) { b.fillStyle = K.linX(b, 0, W, [[0, `rgba(255,190,170,${a * 1.35})`], [1, `rgba(190,130,255,${a})`]]); b.beginPath(); kugel(h)(b); b.fill(); }
}

// ---------- Boden ----------
const BAHNEN = 13;
function bodenMalen(b, R) {
  b.save(); b.beginPath(); kugel()(b); b.clip();
  b.fillStyle = "#f8707a"; b.fillRect(R.x0, 60, R.x1 - R.x0, R.y1);
  // Rasenbahnen sind Längengrade: vom Scheitel aus nach außen gebogen
  const grad = u => { const P = []; for (let k = 0; k <= 60; k++) { const y = OBEN + (KY - OBEN) * (k / 60) ** 2; P.push([M + u * breit(y), y]); } P.push([M + u * KA * 1.02, 660], [M + u * KA * 1.06, R.y1 + 20]); return P; };
  for (let i = 0; i < BAHNEN; i += 2) { const u = k => Math.sin((k / BAHNEN - 0.5) * Math.PI * 0.98) * 1.02; b.fillStyle = "#ff9084"; b.beginPath(); poly([...grad(u(i)), ...grad(u(i + 1)).reverse()])(b); b.fill(); }
  // Rundung: Licht von links oben, der Rand läuft in Violett
  const g = b.createRadialGradient(M - 130, 470, 60, M - 130, 470, 800); g.addColorStop(0, "rgba(255,226,180,.6)"); g.addColorStop(0.55, "rgba(255,200,160,.22)"); g.addColorStop(1, "rgba(255,190,160,0)"); b.fillStyle = g; b.fillRect(R.x0, 60, R.x1 - R.x0, R.y1);
  for (const [w, a] of [[300, 0.07], [220, 0.09], [150, 0.11], [90, 0.13], [46, 0.15]]) { b.beginPath(); b.ellipse(M, KY, KA, KB, 0, Math.PI, TAU); strich(b, w, K.linX(b, 0, W, [[0, `rgba(150,30,120,${a * 0.75})`], [1, `rgba(100,20,120,${a * 1.25})`]])); }
  // flache Dellen, zum Rand hin schmaler
  for (const [x, y, r] of [[300, 300, 34], [1452, 300, 36], [1560, 452, 24], [1330, 236, 22], [214, 520, 22], [470, 226, 22]]) { const q = (x - M) / breit(y); at(b, x, y, q * 0.75, 1, () => { b.fillStyle = "rgba(120,22,100,.3)"; b.beginPath(); b.ellipse(0, 0, r, r * 0.38, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(255,190,170,.35)"; b.beginPath(); b.ellipse(0, r * 0.12, r * 0.86, r * 0.26, 0, 0, TAU); b.fill(); }); }
  K.fieldLines(gebogen(b), "rgba(150,30,100,.32)", R); b.save(); b.translate(0, -3); b.lineWidth = 5; K.fieldLines(gebogen(b), "#fff3e6", R); b.restore();
  b.fillStyle = lin(b, G + 12, R.y1, [[0, "rgba(120,24,96,0)"], [1, "rgba(96,20,100,.5)"]]); b.fillRect(R.x0, G + 12, R.x1 - R.x0, R.y1 - G);
  // Tore: Schatten auf dem Boden, dahinter heller Dunst, damit das Netz sich abhebt
  for (const d of [1, -1]) { b.save(); if (d < 0) { b.translate(W, 0); b.scale(-1, 1); }
    b.fillStyle = "rgba(92,16,92,.5)"; b.beginPath(); poly([[-20, 652], [122, 652], [206, 604], [40, 590], [-20, 590]])(b); b.fill();
    b.fillStyle = "rgba(255,232,224,.42)"; b.beginPath(); poly([[8, 415], [34, 366], [135, 366], [135, 592], [112, 638], [8, 638]])(b); b.fill(); b.restore(); }
  // schmaler Lichtsaum
  b.beginPath(); kugel(-8)(b); strich(b, 8, K.linX(b, 0, W, [[0, "#ffe6c4"], [0.6, "#ffc3b4"], [1, "#d98be0"]]));
  b.restore();
  b.beginPath(); kugel()(b); strich(b, 7, INK);
}
const gras = (b, x, s) => steh(b, x, 6, s, () => { for (const [a, h] of [[-0.7, 22], [0, 34], [0.6, 24]]) shape(b, d => { d.moveTo(-8 + a * 9, 4); d.quadraticCurveTo(a * 12, -h * 0.5, a * h, -h); d.quadraticCurveTo(a * 12 + 8, -h * 0.4, 8 + a * 9, 4); d.closePath(); }, "#2bb59a", INK, 4); });


// ---------- Leuchtturm mit Rundenbuch ----------
const X_TURM = 930, S_TURM = 0.96, X_KROETE = 782, S_KROETE = 1.24, X_BAUM = 1186;
function turm(b) {
  steh(b, X_TURM, 16, S_TURM, () => {
    b.fillStyle = "rgba(120,30,96,.35)"; b.beginPath(); b.ellipse(26, 4, 92, 13, 0, 0, TAU); b.fill();
    const p = d => { d.moveTo(-58, 0); d.lineTo(-38, -196); d.lineTo(38, -196); d.lineTo(58, 0); d.quadraticCurveTo(0, 12, -58, 0); d.closePath(); };
    shape(b, p, "#fff6ea", INK, 7);
    inside(b, p, () => { b.fillStyle = "#f5455c"; for (const [y, h] of [[-200, 38], [-46, 60]]) { b.beginPath(); b.moveTo(-70, y); b.quadraticCurveTo(0, y + 12, 70, y); b.lineTo(70, y + h); b.quadraticCurveTo(0, y + h + 12, -70, y + h); b.fill(); } b.fillStyle = "rgba(110,30,110,.24)"; b.beginPath(); poly([[16, -200], [70, -200], [70, 20], [26, 20]])(b); b.fill(); });
    // Strichliste
    b.beginPath(); for (const [x, y] of [[-34, -146], [4, -146], [6, -98]]) { for (let i = 0; i < 4; i++) { b.moveTo(x + i * 8, y); b.lineTo(x + i * 8 - 1, y + 28); } b.moveTo(x - 6, y + 23); b.lineTo(x + 30, y + 5); } strich(b, 4.5, "#4a2a80");
    shape(b, d => { d.moveTo(-15, 4); d.lineTo(-15, -20); d.arc(0, -20, 15, Math.PI, 0); d.lineTo(15, 4); d.closePath(); }, "#4a2a80", INK, 5);
    // Umgang, Laterne, Dach
    shape(b, box(-52, -210, 104, 15, 5), "#4a2a80", INK, 6); shape(b, box(-26, -252, 52, 43, 5), "#fff0a0", INK, 6); b.beginPath(); b.moveTo(0, -250); b.lineTo(0, -212); strich(b, 4, INK);
    shape(b, d => { d.moveTo(-40, -250); d.quadraticCurveTo(0, -300, 40, -250); d.closePath(); }, "#f5455c", INK, 6); shape(b, ell(0, -280, 7), "#ffe52e", INK, 5);
  });
}
function lichtkegel(c, t) { steh(c, X_TURM, 16, S_TURM, () => { for (const d of [-1, 1]) { const a = 0.75 + 0.25 * Math.sin(t * 1.4 + d); c.fillStyle = K.linX(c, 0, d * 330, [[0, `rgba(255,244,160,${0.55 * a})`], [1, "rgba(255,244,160,0)"]]); c.beginPath(); c.moveTo(d * 24, -240); c.lineTo(d * 330, -300); c.lineTo(d * 330, -180); c.lineTo(d * 24, -218); c.fill(); } }); }


// ---------- Der Planet hat ein Gesicht: hinten kitzelt der Ball ----------
function gesicht(c, t, l, ball) {
  const kitzel = l > L_RECHTS && l < L_LINKS, D = "#7d1d62", w = kitzel ? Math.sin(t * 26) * 2.5 : 0, y = 212 + w;
  c.save(); c.translate(M, y); c.scale(1.2, 1.2); c.translate(0, -y);
  for (const d of [-1, 1]) { c.fillStyle = "rgba(255,72,110,.5)"; c.beginPath(); c.ellipse(d * 172, y + 38, 34, 19, d * 0.12, 0, TAU); c.fill(); c.fillStyle = "rgba(125,29,98,.6)"; for (const [x, z] of [[-13, -3], [2, 5], [15, -4]]) { c.beginPath(); c.arc(d * 172 + x, y + 38 + z, 3, 0, TAU); c.fill(); } }
  for (const d of [-1, 1]) {
    if (kitzel) { c.beginPath(); c.moveTo(d * 104 - 34, y + 10); c.quadraticCurveTo(d * 104, y - 34, d * 104 + 34, y + 10); strich(c, 11, D); continue; }
    if (d > 0 || !l) { c.beginPath(); c.moveTo(d * 104 - 36, y - 4); c.quadraticCurveTo(d * 104, y + 28, d * 104 + 36, y - 4); for (const k of [-1, 0, 1]) { c.moveTo(d * 104 + k * 22, y + 10 - Math.abs(k) * 4); c.lineTo(d * 104 + k * 30, y + 25 - Math.abs(k) * 6); } strich(c, 9, D); continue; }
    // ein Auge blinzelt dem Ball nach
    const e = ell(-104, y, 37, 27), a = Math.atan2(ball.y - y, ball.x - M + 104); shape(c, e, "#fff6ea", D, 8);
    inside(c, e, () => { c.fillStyle = D; c.beginPath(); c.arc(-104 + Math.cos(a) * 17, y + 3 + Math.sin(a) * 8, 15, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-108 + Math.cos(a) * 17, y - 1 + Math.sin(a) * 8, 5, 0, TAU); c.fill(); c.fillStyle = "#f0697a"; c.fillRect(-150, y - 40, 92, 32); c.beginPath(); c.moveTo(-150, y - 8); c.lineTo(-58, y - 8); strich(c, 7, D); });
    c.beginPath(); e(c); strich(c, 8, D);
  }
  if (kitzel) { const m = d => { d.moveTo(-36, y + 34); d.quadraticCurveTo(0, y + 44, 36, y + 34); d.quadraticCurveTo(28, y + 80, 0, y + 80); d.quadraticCurveTo(-28, y + 80, -36, y + 34); d.closePath(); }; shape(c, m, "#8c1f4c", D, 8); inside(c, m, () => { c.fillStyle = "#ff8b98"; c.beginPath(); c.ellipse(0, y + 80, 22, 14, 0, 0, TAU); c.fill(); }); shape(c, m, null, D, 8); }
  else { c.beginPath(); c.moveTo(-42, y + 40); c.quadraticCurveTo(-4, y + 74, 40, y + 34); c.moveTo(32, y + 28); c.quadraticCurveTo(42, y + 32, 46, y + 42); strich(c, 10, D); }
  c.restore();
}

// ---------- Die alte Schildkröte, Leuchtturmwärterin, zählt die Runden ----------
const STRICH = [-33, -24, -15];                                   // angefangenes Bündel, der letzte Strich entsteht gerade
function rundenbuch(c, u) {
  const k = u < 1.2 ? 0 : clamp((u - 1.2) / 1.1, 0, 1), y = mix(-100, -70, k);
  steh(c, X_TURM, 16, S_TURM, () => { c.beginPath(); STRICH.forEach((x, i) => { const e = i === 2 ? y : -70; if (e > -99) { c.moveTo(x, -100); c.lineTo(x - (e + 100) / 28, e); } }); strich(c, 5, "#4a2a80"); });
  return ort(X_TURM, 16, S_TURM, STRICH[2] - 1, y);
}
/** Arm mit Ellbogen: Schulter, Ellbogen, Hand */
const arm = (c, a, b, h, k = 1) => { const p = () => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...h); }; c.lineJoin = "round"; p(); strich(c, 28 * k, INK); p(); strich(c, 17 * k, "#8fd76c"); };
function schildkroete(c, t, ziel, ball) {
  const G1 = "#8fd76c", G2 = "#57ad5e", s = S_KROETE, a0 = neig(X_KROETE);
  steh(c, X_KROETE, 18, s, () => {
    c.fillStyle = "rgba(100,20,96,.35)"; c.beginPath(); c.ellipse(8, 3, 62, 9, 0, 0, TAU); c.fill();
    for (const x of [-20, 24]) shape(c, box(x - 16, -22, 32, 26, 11), G2, INK, 5);
    const p = ell(6, -60, 52, 50); shape(c, p, "#7d4fd0", INK, 5.5);
    inside(c, p, () => { c.fillStyle = "#b48cf4"; for (let i = 0; i < 9; i++) { const w = i * TAU / 9 + 0.2; c.beginPath(); c.ellipse(6 + Math.cos(w) * 45, -60 + Math.sin(w) * 43, 11, 9, w, 0, TAU); c.fill(); } });
    const q = ell(0, -54, 34, 39); shape(c, q, "#ffe0a0", INK, 4.5); inside(c, q, () => { c.beginPath(); for (const y of [-70, -52, -34]) { c.moveTo(-40, y); c.quadraticCurveTo(0, y + 8, 40, y); } strich(c, 4, "#dba25c"); });
    // Hals und Kopf
    c.beginPath(); c.moveTo(0, -94); c.lineTo(0, -114); strich(c, 32, INK); strich(c, 22, G1);
    const kopf = ell(0, -138, 38, 33); shape(c, kopf, G1, INK, 5.5);
    inside(c, kopf, () => { c.fillStyle = "rgba(40,120,80,.3)"; c.beginPath(); c.rect(-50, -180, 100, 90); c.ellipse(-5, -146, 38, 33, 0, 0, TAU, true); c.fill(); });
    c.fillStyle = "rgba(255,100,110,.55)"; c.beginPath(); c.ellipse(23, -122, 8, 5, 0, 0, TAU); c.fill();
    shape(c, ell(2, -117, 7, 6), "#7c1f3c", INK, 4);
    // Mütze der Leuchtturmwärterin
    shape(c, d => { d.moveTo(-33, -160); d.quadraticCurveTo(-46, -186, -20, -190); d.quadraticCurveTo(6, -198, 30, -188); d.quadraticCurveTo(46, -180, 34, -160); d.closePath(); }, "#fff6ea", INK, 5);
    shape(c, d => { d.moveTo(-35, -168); d.quadraticCurveTo(0, -178, 36, -168); d.lineTo(36, -155); d.quadraticCurveTo(0, -166, -35, -155); d.closePath(); }, "#f5455c", INK, 4.5); shape(c, ell(-4, -174, 6), "#ffe52e", INK, 3.5);
    // offenes Auge, staunend zum Ball; darüber eine weiße Altersbraue
    const [ax, ay] = ort(X_KROETE, 18, s, -17, -139); let w = Math.atan2(ball.y - ay, ball.x - ax); w = clamp((w + TAU) % TAU, 1.95, 3.6) - a0;
    shape(c, ell(17, -139, 15, 16), "#fff", INK, 4.5); c.fillStyle = INK; c.beginPath(); c.arc(17 + Math.cos(w) * 6, -139 + Math.sin(w) * 6, 7.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(15 + Math.cos(w) * 6, -142 + Math.sin(w) * 6, 2.6, 0, TAU); c.fill();
    // Fernrohr sitzt am anderen Auge und zeigt auf den Ball
    at(c, -17, -139, w, 1, () => { shape(c, box(-8, -14, 14, 28, 5), "#4a2a80", INK, 4.5); shape(c, box(5, -9, 30, 18, 3), "#ffc22e", INK, 4.5); shape(c, box(32, -12, 32, 24, 3), "#f5455c", INK, 4.5); shape(c, box(61, -17, 14, 34, 4), "#ffc22e", INK, 4.5); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(36, w > 1.57 ? 3 : -8, 23, 5); });
    const hx = -17 + Math.cos(w) * 42 - 2, hy = -139 + Math.sin(w) * 42 + 13;
    arm(c, [-30, -84], [-60, -72], [hx, hy], 0.8); shape(c, ell(hx, hy, 11, 10), G1, INK, 4.5);
  });
  // kurzer, geknickter Arm mit Kreide an der Turmwand
  const [zx, zy] = ziel, hand = [zx - 17, zy + 12];
  c.beginPath(); c.moveTo(zx, zy); c.lineTo(zx - 15, zy + 11); strich(c, 15, INK); strich(c, 7, "#a983ff");
  arm(c, ort(X_KROETE, 18, s, 34, -84), [mix(ort(X_KROETE, 18, s, 34, -84)[0], hand[0], 0.52), Math.max(zy, 40) + 34], hand); shape(c, ell(hand[0], hand[1], 14, 13), G1, INK, 5);
}

// ---------- Baum mit Schaukel ----------
function baum(b) {
  steh(b, X_BAUM, 18, 0.86, () => {
    b.fillStyle = "rgba(120,30,96,.35)"; b.beginPath(); b.ellipse(20, 4, 110, 13, 0, 0, TAU); b.fill();
    const st = d => { d.moveTo(-28, 4); d.quadraticCurveTo(-10, -30, -16, -120); d.lineTo(14, -120); d.quadraticCurveTo(10, -30, 32, 4); d.closePath(); };
    b.beginPath(); b.moveTo(0, -92); b.quadraticCurveTo(-50, -118, -112, -112); strich(b, 25, INK); strich(b, 13, "#a8527a");
    shape(b, st, "#a8527a", INK, 6); b.beginPath(); b.moveTo(-6, -20); b.quadraticCurveTo(0, -60, -5, -100); strich(b, 5, "#cf7a94");
    const KR = [[-72, -152, 46], [-34, -196, 52], [30, -204, 54], [78, -160, 48], [6, -146, 54]];
    b.fillStyle = INK; for (const [x, y, r] of KR) { b.beginPath(); b.arc(x, y, r + 6, 0, TAU); b.fill(); }
    b.fillStyle = "#1c9c8e"; for (const [x, y, r] of KR) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); }
    b.fillStyle = "#35c7a4"; for (const [x, y, r] of KR) { b.beginPath(); b.arc(x - 7, y - 9, r * 0.76, 0, TAU); b.fill(); }
    b.fillStyle = "#86ecbc"; for (const [x, y, r] of [[-48, -218, 15], [20, -232, 17], [-88, -170, 11]]) { b.beginPath(); b.ellipse(x, y, r, r * 0.6, -0.4, 0, TAU); b.fill(); }
    for (const [x, y] of [[-40, -160], [40, -180], [72, -140], [-8, -204], [4, -132]]) shape(b, ell(x, y, 10), "#ff6f61", INK, 4);
  });
}
function schaukel(c, t) { steh(c, X_BAUM, 18, 0.86, () => at(c, -88, -108, Math.sin(t * 2.2) * 0.3 - 0.05, 1, () => { for (const x of [-15, 15]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 74); strich(c, 7, INK); strich(c, 3, "#ffe9c8"); } shape(c, box(-26, 70, 52, 12, 4), "#ffc22e", INK, 5); })); }

// ---------- Verlorene Sachen, vom Ball mitgerissen ----------
function turnschuh(c) { shape(c, d => { d.moveTo(-34, -24); d.lineTo(-8, -26); d.quadraticCurveTo(4, -6, 30, -2); d.quadraticCurveTo(42, 2, 40, 14); d.lineTo(-36, 14); d.closePath(); }, "#3f8cf0", INK, 6); shape(c, box(-40, 10, 84, 12, 5), "#fff", INK, 5); c.beginPath(); for (const x of [-6, 5, 16]) { c.moveTo(x, -16 + (x + 6) * 0.6); c.lineTo(x + 6, -6 + (x + 6) * 0.4); } strich(c, 5, "#fff"); c.beginPath(); c.moveTo(-8, -24); c.bezierCurveTo(10, -46, 22, -30, 30, -46); strich(c, 8, INK); strich(c, 3.5, "#fff"); }
function socke(c) { const p = d => { d.moveTo(-18, -40); d.lineTo(12, -40); d.lineTo(12, 0); d.quadraticCurveTo(38, 4, 38, 20); d.quadraticCurveTo(36, 34, 14, 32); d.quadraticCurveTo(-18, 30, -18, 4); d.closePath(); }; shape(c, p, "#fff6ea", INK, 6); inside(c, p, () => { c.fillStyle = "#ff6f61"; for (const y of [-30, -12]) c.fillRect(-30, y, 60, 9); c.beginPath(); c.arc(38, 20, 17, 0, TAU); c.arc(-18, 18, 13, 0, TAU); c.fill(); }); shape(c, p, null, INK, 6); }
function kanne(c) { c.beginPath(); c.ellipse(-28, 0, 20, 18, 0, 0, TAU); strich(c, 14, INK); strich(c, 6, "#22aeb8"); c.beginPath(); c.moveTo(22, 14); c.lineTo(54, -18); strich(c, 18, INK); strich(c, 9, "#22aeb8"); shape(c, poly([[44, -26], [62, -8], [72, -26], [60, -38]]), "#7deade", INK, 5); shape(c, poly([[-26, -22], [22, -22], [28, 26], [-30, 26]]), "#2fc9c4", INK, 6); c.fillStyle = "#8ff0e2"; c.fillRect(-20, -14, 9, 32); }
const FUNDE = [[turnschuh, 215, 1.12, 0.5], [kanne, 400, 1.15, 0.35], [socke, 590, 1.2, 0.9]];   // Abstand hinter dem Ball
function fundstuecke(c, t, vorn) {
  for (const [f, ab, k, ph] of FUNDE) {
    const l = ((L_BALL - ab + (uhr(t) - 2) * LANG / PER) % LANG + LANG) % LANG, p = auf(l), weit = l > L_RECHTS - 30 && l < L_LINKS + 30; if (weit === vorn) continue;
    c.save(); c.globalAlpha = smooth(l / 160) * smooth((LANG - l) / 160); at(c, p.x + Math.sin(t * 1.3 + ph) * 6, p.y + Math.cos(t * 1.7 + ph) * 6, ph + t * 0.6 - 1.4, k * Math.max(0.5, p.w), () => f(c)); c.restore();
  }
}

const hell = (c, x, y, s, t, i) => { const k = s * (0.88 + 0.12 * Math.sin(t * 1.6 + i * 2)); glow(c, x, y, k * 1.9, "255,226,170", 0.5); shape(c, star(x, y, k * 0.3, k, 4), "#fff2b8", null); };

export default {
  name: "Kleinster Planet", satz: "Schießt du übers Tor, fliegt der Ball um den Planeten und kommt von hinten zurück.",
  zeit: 2,
  arena: {
    bg(b, R) {
      b.save(); b.lineJoin = b.lineCap = "round"; himmel(b, R); bodenMalen(b, R);
      gras(b, 432, 0.9); gras(b, 1340, 0.9); gras(b, 626, 0.8);
      b.restore();
    },
    mid(c, s) {
      const t = s.t, l = stand(t); c.save(); c.lineJoin = c.lineCap = "round";
      [[330, -196, 26], [1690, -190, 32], [60, -170, 20]].forEach(([x, y, k], i) => hell(c, x, y, k, t, i));
      // hinter der Kugel: das Band streift den Horizont, was darunter sinkt, ist verdeckt
      c.save(); c.beginPath(); c.rect(s.x0 - 50, -400, s.x1 - s.x0 + 100, 1800); kugel(3)(c); c.clip("evenodd");
      if (l > L_RECHTS) { const e = Math.min(l, L_LINKS); spur(c, L_RECHTS, e, l); for (const [x, y] of [[1090, 82], [640, 88]]) { const q = nahe(x, y, L_RECHTS); if (q < e - 40 && q < L_LINKS) pfeil(c, q, 0.78, true); } }
      fundstuecke(c, t, false);
      if (l > L_RECHTS && l < L_LINKS) { const p = auf(l); glow(c, p.x, p.y, 60, "255,244,150", 0.8); shape(c, ell(p.x, p.y, 25), "#fff", null); drawBall(c, "klassik", p.x, p.y, 21, -t * 8, 1, null, { t }); }
      c.restore();
      lichtkegel(c, t); gesicht(c, t, l, l ? auf(l) : { x: 600, y: 600 });
      blit(c, layer("kp-dinge", 760, -260, 1420, 330, b => { turm(b); baum(b); }));
      schaukel(c, t); schildkroete(c, t, rundenbuch(c, uhr(t)), l ? auf(l) : { x: 500, y: 500 });
      c.restore();
    },
  },
  lage(t) {
    const u = uhr(t), da = u < AN, p = auf(da ? weg(u) : LANG), v = clamp((u - AN) / (PER - AN), 0, 1);
    const versteckt = da && weg(u) > L_RECHTS && weg(u) < L_LINKS;          // hinten zeichnet ihn die Kulisse
    // Nach dem Rückentreffer hüpft der Ball über den Schützen vor seinen Fuß; vx/vy 0 = kugelrund
    const b = { vx: 0, vy: 0, ...(da ? { x: p.x, y: p.y, r: 38 * clamp(p.w, 0.5, 1), alpha: versteckt ? 0 : 1 } : { x: mix(548, 668, smooth(v)), y: mix(548, 602, v) - Math.sin(v * Math.PI) * 190, r: 36 }) };
    return { p: [{ x: 612 + (u > AN && u < AN + 0.5 ? Math.sin((u - AN) / 0.5 * Math.PI) * 16 : 0), dir: 1, mood: u > 0.15 && u < 1.6 ? "happy" : "", kick: u < 0.2 || u > PER - 0.12 ? 0.8 : 0, h: u > 0.5 && u < 1.6 ? Math.abs(Math.sin((u - 0.5) * Math.PI / 0.55)) * 34 : 0, vx: 0 }, { x: 1235, dir: -1, vx: 0 }], b };
  },
  hinten(c, s) {
    const t = s.t, l = stand(t); c.save(); c.lineCap = "round";
    if (l) {
      // der letzte Rest bis zum Hinterkopf des Schützen
      for (let q = l + 66, i = 0; q < LANG - 6 && l > L_LINKS; q += 40, i++) { const p = auf(q); shape(c, ell(p.x, p.y, Math.max(6, 10 - i * 0.4)), "#ffe94a", "#7a1a54", 5); }
      spur(c, 0, Math.min(l, L_RECHTS), l); if (l > L_LINKS) spur(c, L_LINKS, l, l);
      for (const [x, y, k] of [[1010, 425, 0.95], [1450, 298, 1.05], [1716, 40, 1.05]]) { const q = nahe(x, y, 0); if (q < l - 50) pfeil(c, q, k); }
      aufprall(c, uhr(t));
      if (l < L_RECHTS || l > L_LINKS) { const p = auf(l); glow(c, p.x, p.y, 100 * p.w, "255,244,150", 0.85); }
    }
    fundstuecke(c, t, true); c.restore();
  },
  vorn(c, s) {
    const u = uhr(s.t); if (u < 1.6 || u > 2.6) return;
    // Kalle schielt grinsend nach hinten
    if (u < AN) at(c, s.p[0].x + 5, s.p[0].y + 19, 0.06, 1, () => { const m = d => { d.moveTo(-20, -4); d.quadraticCurveTo(0, 4, 21, -6); d.quadraticCurveTo(18, 21, 0, 20); d.quadraticCurveTo(-17, 19, -20, -4); d.closePath(); }; shape(c, m, "#7c1f3c", INK, 5); inside(c, m, () => { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-24, -8); c.lineTo(24, -10); c.lineTo(22, 5); c.quadraticCurveTo(0, 11, -20, 6); c.fill(); }); shape(c, m, null, INK, 5); });
    // Der Gegner hat es gemerkt: große Augen, offener Mund
    const p = s.p[1], x = p.x - 8, y = p.y - 2, a = Math.atan2(s.b.y - y, s.b.x - x);
    for (const d of [-1, 1]) { shape(c, ell(x + d * 17, y - 4, 17, 20), "#fff", INK, 4.5); c.fillStyle = INK; c.beginPath(); c.arc(x + d * 17 + Math.cos(a) * 9, y - 4 + Math.sin(a) * 9, 6.5, 0, TAU); c.fill(); }
    shape(c, ell(x, y + 29, 9, 11), "#7c1f3c", INK, 4);
    c.beginPath(); for (const w of [-2.2, -1.75, -1.3]) { c.moveTo(p.x + Math.cos(w) * 88, p.y + Math.sin(w) * 88); c.lineTo(p.x + Math.cos(w) * 116, p.y + Math.sin(w) * 116); } strich(c, 13, INK); strich(c, 6, "#fff");
  },
};
