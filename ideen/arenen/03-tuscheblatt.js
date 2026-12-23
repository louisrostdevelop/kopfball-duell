// Tuscheblatt: Das ganze Feld ist ein Bogen Büttenpapier. Der Ball zieht einen nassen Pinselstrich, auf dem man laufen
// kann; hinten trocknet er aus und zerfällt in Tropfen. Nur Creme, Schwarz, Grau und eine zinnoberrote Sonne.
import * as K from "../kit.js";
const { FT, G, M, TAU, W, at, blit, box, clamp, ell, eo, inside, layer, lin, linX, mix, poly, rng, shape, smooth, strich } = K;
const T = "#17151a", GRAU = "#77736f", PAPIER = "#f8f0dc", ROT = "#e23a22";
const SONNE = [1166, 34, 140];

// ---------- Wege ----------
/** Bezierkette gleichmäßig abgetastet: Punkte mit Normale (zeigt nach oben) */
function weg(ab, n) {
  const roh = [];
  for (const [p, q, r, s] of ab) for (let i = 0; i < 80; i++) { const t = i / 80, u = 1 - t, f = k => u * u * u * p[k] + 3 * u * u * t * q[k] + 3 * u * t * t * r[k] + t * t * t * s[k]; roh.push([f(0), f(1)]); }
  roh.push(ab[ab.length - 1][3]);
  const l = [0]; for (let i = 1; i < roh.length; i++) l.push(l[i - 1] + Math.hypot(roh[i][0] - roh[i - 1][0], roh[i][1] - roh[i - 1][1]));
  const L = l[l.length - 1], pt = []; let j = 1;
  for (let i = 0; i <= n; i++) { const z = L * i / n; while (j < l.length - 1 && l[j] < z) j++; const k = (z - l[j - 1]) / (l[j] - l[j - 1]); pt.push([mix(roh[j - 1][0], roh[j][0], k), mix(roh[j - 1][1], roh[j][1], k)]); }
  return pt.map(([x, y], i) => { const a = pt[Math.max(0, i - 1)], b = pt[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x, y, nx: (b[1] - a[1]) / d, ny: -(b[0] - a[0]) / d }; });
}
const N = 180;
const NEU = weg([[[172, 604], [340, 632], [460, 560], [600, 456]], [[600, 456], [720, 367], [800, 285], [886, 192]]], N);
const ALT = weg([[[1636, 540], [1540, 520], [1450, 380], [1262, 268]]], N);
const auf = (w, u) => { const f = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), k = f - i, a = w[i], b = w[i + 1]; return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), nx: mix(a.nx, b.nx, k), ny: mix(a.ny, b.ny, k) }; };
const breite = u => 50 * (0.56 + 0.44 * smooth(u / 0.42) - 0.42 * smooth((u - 0.58) / 0.4)) + Math.sin(u * 37) * 1.6 + Math.sin(u * 91) * 1.1 + Math.sin(u * 23 + 1) * 1.2;   // halbe Strichbreite
const HAAR = 26, wurf = (() => { const r = rng(913), a = []; for (let i = 0; i < HAAR * 64; i++) a.push(r()); return a; })();

/** Pinselstrich von u0 (zerfällt) bis u1 (nass). trocken: bis wohin die Borsten Lücken lassen */
function pinsel(c, w, u0, u1, { col = T, trocken = 0.5, glanz = true, rand = true, dick = 1 }) {
  if (u1 - u0 < 0.01) return;
  const i1 = Math.round(u1 * N), kante = (von, seite, plus) => { const l = []; for (let i = von; i <= i1; i++) { const p = w[i], h = breite(i / N) * dick * seite + plus * seite; l.push([p.x + p.nx * h, p.y + p.ny * h]); } return l; };
  const band = (von, plus) => { const o = kante(von, 1, plus), u = kante(von, -1, plus).reverse(); c.beginPath(); [...o, ...u].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const iN = clamp(Math.round(mix(u0, u1, trocken) * N), 0, i1 - 1);
  if (rand) { band(iN, 0); strich(c, 13, PAPIER); }                           // heller Hof trennt Strich und Berge
  // trockene Borsten
  c.save(); c.strokeStyle = col; c.lineCap = "round"; c.lineWidth = breite(0.3) * dick * 2 / HAAR + 1.1; c.beginPath();
  for (let h = 0; h < HAAR; h++) {
    const o = (h / (HAAR - 1) * 2 - 1) * 0.97, i0 = Math.round((u0 + (wurf[h] * 0.09 + Math.abs(o) * 0.02) * (u1 - u0)) * N); let an = false;
    for (let i = i0; i <= iN + 5 && i <= i1; i++) {
      const z = (i / N - u0) / ((u1 - u0) * trocken), da = wurf[h * 64 + ((i / (3 + h % 3)) | 0) % 64] < (trocken < 1 ? 0.36 + 0.72 * z : 0.42 + 0.42 * Math.sin(Math.PI * clamp(z, 0, 1)) - (z > 0.93 ? 0.3 : 0)), p = w[i], q = breite(i / N) * dick * o;
      if (da) c[an ? "lineTo" : "moveTo"](p.x + p.nx * q, p.y + p.ny * q); an = da;
    }
  }
  c.stroke(); c.restore();
  if (trocken >= 1) return;
  // nasser Teil: volle Fläche, Übergang als Zacken
  c.fillStyle = col; const o = kante(iN, 1, 0), u = kante(iN, -1, 0).reverse(); c.beginPath(); o.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); u.forEach(([x, y]) => c.lineTo(x, y));
  for (let h = 0; h <= 14; h++) { const i = clamp(iN - (h % 2 ? 10 + Math.round(wurf[h + 30] * 22) : 0), 0, N), p = w[i], q = breite(i / N) * dick * (h / 7 - 1); c.lineTo(p.x + p.nx * q, p.y + p.ny * q); }
  c.fill();
  if (!glanz) return;
  const nass = mix(u0, u1, trocken);
  const spur = (a, b, o, br, f) => { a = Math.max(a, nass - 0.03, 0); b = Math.min(b, u1 - 0.045); if (b <= a) return; c.beginPath(); for (let i = Math.round(a * N); i <= Math.round(b * N); i++) { const p = w[i], q = breite(i / N) * dick * o; c.lineTo(p.x + p.nx * q, p.y + p.ny * q); } strich(c, br, f); };
  c.lineCap = "round";
  for (let h = 0; h < 13; h++) { const o = 0.8 - h * 0.128, a = nass - 0.03 + wurf[h * 7] * 0.16, m = a + 0.08 + wurf[h * 7 + 1] * 0.2; spur(a, Math.min(m, u1 - 0.05), o, 1.8 + wurf[h + 3] * 1.8, h < 5 ? "#6b666d" : "#3f3b42"); spur(m + 0.05, Math.min(m + 0.12 + wurf[h * 7 + 2] * 0.22, u1 - 0.05), o, 1.6 + wurf[h + 5] * 2, h < 5 ? "#5d5960" : "#38343b"); }
  
  // helle Lauflinie auf der Oberkante: hier rutscht man
  { const p = []; const a = Math.max(nass - 0.1, u0 + 0.05); for (let i = Math.round(a * N); i <= Math.round((u1 - 0.07) * N); i++) p.push(i); if (p.length > 4) { c.fillStyle = "#fffaf0"; c.beginPath(); for (const d of [1, -1]) for (let k = 0; k < p.length; k++) { const i = p[d > 0 ? k : p.length - 1 - k], z = (i - p[0]) / (p.length - 1), q = breite(i / N) * dick - 9 + d * 4.6 * Math.sin(Math.PI * z) ** 0.5; c.lineTo(w[i].x + w[i].nx * q, w[i].y + w[i].ny * q); } c.fill(); } }
  // einzelne Haare stehen am Rand ab
  c.strokeStyle = col; for (let h = 0; h < 12; h++) { const f = -1, a = nass - 0.12 + wurf[h + 90] * 0.42; if (a < u0 || a + 0.09 > u1) continue; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= 8; k++) { const v = a + k * 0.011, z = auf(w, v), q = (breite(v) - 2 + Math.sin(k / 8 * Math.PI) * (4 + wurf[h] * 5)) * f; c.lineTo(z.x + z.nx * q, z.y + z.ny * q); } c.stroke(); }
}
/** Verblassender Strich: läuft als nasse Tusche aus. Drei klare Graustufen, gezackter Wasserrand, trockene Borstenlücken. alt 0..1 */
function verwaschen(c, w, alt) {
  const g0 = 0.34 + alt * 0.4, hw = u => (24 + 19 * Math.sin(Math.PI * clamp((u - 0.1) / 0.84, 0, 1))) * clamp((1.02 - u) / 0.2, 0, 1) ** 0.55 + Math.sin(u * 41) * 1.5 + Math.sin(u * 97);
  const P = (u, o) => { const p = auf(w, u), n = clamp(-u, 0, 1) * N; return [p.x + p.nx * o + p.ny * n * 3, p.y + p.ny * o - p.nx * n * 3]; };
  // eine Stufe: reicht von u = a bis zum oberen Ende, das untere Ende läuft in spitzen Zungen aus
  const stufe = (a, dick, zunge, nr) => { const i0 = Math.round(clamp(a, 0, 1) * N), rand = (i, d) => { const u = i / N, nass = clamp((g0 + 0.05 - u) / 0.25, 0, 1); return P(u, d * (hw(u) * dick + nass * (Math.abs((i * 0.15 + nr * 0.4 + d) % 2 - 1) * 7 - 2))); };
    c.beginPath(); for (let i = N; i >= i0; i--) c.lineTo(...rand(i, 1));
    const n = 5, h = hw(a) * dick; for (let k = 0; k < n; k++) { const o = h * (1 - (2 * k + 1) / n), l = zunge * (0.35 + 0.65 * wurf[k * 5 + nr * 31]); c.lineTo(...P(a - l * 0.75, o + h * 0.13)); c.lineTo(...P(a - l, o)); c.lineTo(...P(a - l * 0.7, o - h * 0.12)); if (k < n - 1) c.lineTo(...P(a + 0.012 + 0.03 * wurf[k + nr * 17], o - h / n)); }
    for (let i = i0; i <= N; i++) c.lineTo(...rand(i, -1)); c.closePath(); };
  c.lineJoin = "round";
  stufe(g0 - 0.02, 1, 0.1, 3); strich(c, 14, "#fbf0d6");
  stufe(g0 - 0.38, 1.12, 0.09, 0); strich(c, 5, "#a89f90"); c.fillStyle = "#d8cdb8"; c.fill();              // Wasser: blass, dunkler Trockenrand
  stufe(g0 - 0.22, 1.02, 0.1, 1); c.fillStyle = "#a0988c"; c.fill();
  stufe(g0 - 0.05, 1, 0.1, 2); c.fillStyle = "#625c5b"; c.fill();
  stufe(g0 + 0.12, 1, 0.1, 3); c.fillStyle = T; c.fill();
  // Borstenlücken: hier ist das Papier schon wieder trocken
  c.fillStyle = "#fbf0d6"; [[-0.2, 0.42, 0.15, 4.5], [-0.1, -0.4, 0.19, 5.5], [0.02, 0.2, 0.16, 5], [-0.3, -0.1, 0.13, 4.5], [0.14, -0.35, 0.1, 3.5]].forEach(([a, o, l, br]) => { const m = 16; c.beginPath(); for (const d of [1, -1]) for (let k = 0; k <= m; k++) { const z = (d > 0 ? k : m - k) / m, u = clamp(g0 + a + l * z, 0, 1); c.lineTo(...P(u, hw(u) * o + d * br * Math.sin(Math.PI * z) ** 0.7 * (0.75 + 0.25 * Math.sin(k * 2.3)))); } c.fill(); });
  // abgesetzter Pinsel: ein paar Haare laufen über das Ende hinaus, matter Glanz
  for (const [o, l, bg, br] of [[-13, 44, -12, 7], [-5, 66, -6, 9], [3, 52, 3, 8], [11, 74, 14, 7]]) { const p = w[N - 9], X = (a, b) => [p.x - p.ny * a + p.nx * b, p.y + p.nx * a + p.ny * b]; zug(c, [X(0, o), X(l * 0.4, o), X(l * 0.75, o + bg * 0.3), X(l, o + bg)], br, 1); }
  for (const [o, a, e] of [[0.5, 0.2, 0.36], [0.24, 0.24, 0.32]]) { c.beginPath(); for (let i = Math.round((g0 + a) * N); i <= Math.min(N - 8, (g0 + e) * N); i++) { const p = w[i]; c.lineTo(p.x + p.nx * hw(i / N) * o, p.y + p.ny * hw(i / N) * o); } strich(c, 3, "#6b666d"); }
}
/** Tropfen, Spitze gegen die Flugrichtung */
const tropfen = (c, x, y, r, rot = 0, col = T, g = true, hof = 0) => at(c, x, y, rot, 1, () => {
  c.beginPath(); c.moveTo(0, -r * 2.1); c.bezierCurveTo(r * 0.35, -r * 1.1, r, -r * 0.6, r, 0); c.arc(0, 0, r, 0, Math.PI); c.bezierCurveTo(-r, -r * 0.6, -r * 0.35, -r * 1.1, 0, -r * 2.1); if (hof) strich(c, hof, "#fffaf0"); c.fillStyle = col; c.fill();
  if (g && r > 5) { c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.05, r * 0.2, r * 0.34, 0.4, 0, TAU); c.fill(); }
});

// ---------- Ablauf (8 s im Kreis) ----------
const RUNDE = 8, AUF = [0.6, 3.75];
const lauf = t => ((t % RUNDE) + RUNDE) % RUNDE;
const malt = q => { const k = clamp((q - AUF[0]) / (AUF[1] - AUF[0]), 0, 1); return k * (1.25 - 0.25 * k); };
const weicht = q => clamp((q - 2.9) / 3.6, 0, 1) ** 1.25;                   // der Zerfall wandert hinterher
const VOR = 146;                                                          // so weit fliegt der Ball vor dem Strichende
const NALA = 1284;

// ---------- Kulisse ----------
/** Bergkette: oben satt, unten im Nebel verlaufen; Grat als Pinselzug */
function berge(b, pts, y1, rgb, a, grat, seed, dk) {
  const r = rng(seed), l = [];
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(3, Math.round((x2 - x0) / 13)); for (let k = 0; k < n; k++) { const u = k / n; l.push([mix(x0, x2, u) + r(-3, 3), mix(y0, y2, smooth(u) * 0.6 + u * 0.4) + r(-4, 4)]); } }
  l.push(pts[pts.length - 1]); const oben = Math.min(...pts.map(p => p[1]));
  b.beginPath(); l.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.lineTo(pts[pts.length - 1][0], y1); b.lineTo(pts[0][0], y1);
  b.fillStyle = lin(b, oben, y1, [[0, `rgba(${rgb},${a})`], [0.55, `rgba(${rgb},${a * 0.9})`], [1, `rgba(${rgb},0)`]]); b.fill();
  // Schattenseite: Schraffur vom Grat nach rechts unten
  b.save(); b.clip(); for (const [x, y] of pts.filter((p, i) => i && i < pts.length - 1 && p[1] < pts[i - 1][1] && p[1] < pts[i + 1][1])) for (let k = 0; k < 7; k++) { const h = (y1 - y) * (0.2 + 0.09 * k); b.beginPath(); b.moveTo(x + 2 + k * 5, y + 6 + k * 9); b.quadraticCurveTo(x + 6 + k * 9, y + h * 0.6, x + 16 + k * 15, y + h); b.lineWidth = 9 - k * 0.7; b.strokeStyle = `rgba(${dk},.16)`; b.stroke(); } b.restore();
  for (let i = 1; i < l.length; i++) { b.beginPath(); b.moveTo(...l[i - 1]); b.lineTo(...l[i]); b.lineWidth = grat * (0.55 + 0.45 * Math.sin(i * 0.31 + seed)) + 1; b.strokeStyle = `rgb(${dk})`; b.stroke(); }
}
const nebel = (b, x, y, w, h) => { b.save(); b.translate(x, y); b.scale(1, h / w); const g = b.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, "rgba(249,242,224,.98)"); g.addColorStop(0.55, "rgba(249,242,224,.75)"); g.addColorStop(1, "rgba(249,242,224,0)"); b.fillStyle = g; b.beginPath(); b.arc(0, 0, w, 0, TAU); b.fill(); b.restore(); };
/** Freie Pinsellinie mit an- und abschwellender Breite */
function zug(b, pts, w0, w1, col = T) {
  const p = weg([pts], 40); b.fillStyle = col; b.beginPath();
  for (const s of [1, -1]) for (let k = 0; k <= 40; k++) { const i = s > 0 ? k : 40 - k, h = mix(w0, w1, i / 40) / 2 * s; b.lineTo(p[i].x + p[i].nx * h, p[i].y + p[i].ny * h); }
  b.closePath(); b.fill();
}
const BLASS = "#8d877f";
const polster = (b, x, y, w, h) => { // Kiefernpolster
  const p = c => { c.moveTo(x - w, y + h * 0.45); c.bezierCurveTo(x - w * 1.15, y - h * 0.2, x - w * 0.7, y - h * 0.6, x - w * 0.5, y - h * 0.45); c.bezierCurveTo(x - w * 0.35, y - h * 1.2, x + w * 0.2, y - h * 1.2, x + w * 0.28, y - h * 0.6); c.bezierCurveTo(x + w * 0.6, y - h * 0.95, x + w * 1.05, y - h * 0.3, x + w, y + h * 0.45); c.quadraticCurveTo(x, y + h * 0.8, x - w, y + h * 0.45); c.closePath(); };
  shape(b, p, "#bdb5a7", BLASS, 6); inside(b, p, () => { b.fillStyle = "#a39c90"; b.beginPath(); b.ellipse(x + w * 0.1, y + h * 0.75, w * 1.1, h * 0.75, 0, 0, TAU); b.fill(); b.strokeStyle = "#d9d1c0"; b.lineWidth = 4; for (let k = -3; k < 3; k++) { const a = x + k * w * 0.26, c = y - h * (0.35 + 0.2 * Math.cos(k * 0.7)); b.beginPath(); b.moveTo(a, c + 11); b.lineTo(a + 5, c - 1); b.moveTo(a + 10, c + 12); b.lineTo(a + 16, c + 1); b.stroke(); } });
};
function baum(b) {
  at(b, 372, 338, 0, 0.8, () => { b.translate(-388, -338); const Z = (p, a, e, f = BLASS) => zug(b, p, a, e, f);
    Z([[388, 338], [318, 236], [500, 206], [436, 70]], 46, 18); Z([[412, 226], [380, 170], [350, 160], [318, 148]], 20, 9); Z([[452, 170], [490, 172], [500, 140], [530, 138]], 16, 7);
    Z([[372, 318], [340, 250], [450, 220], [446, 160]], 7, 3, "#c4bcad"); Z([[388, 330], [350, 326], [330, 342], [306, 340]], 18, 4); Z([[388, 330], [420, 322], [440, 342], [470, 338]], 18, 4);
    polster(b, 316, 130, 66, 36); polster(b, 540, 126, 54, 28); polster(b, 440, 44, 98, 50); });
}
// Froschhüpfer: drei Sprünge, die Tinte an den Füßen wird weniger
const TAPSER = [[272, 26, 0.75, "#1d1a1f"], [462, -104, 1.1, "#3a3538"], [690, -112, 1.6, "#625b57"], [900, -72, 1.95, "#8b8277"]];
const HUPF = [[150, 60], ...TAPSER.map(p => [p[0], p[1]]), [1130, 20]];
/** Froschfuß: drei Zehen mit runden Kuppen */
const fuss = (c, x, y, rot, sc, col = T) => at(c, x, y, rot, sc, () => {
  const Z = [[-1.05, 30], [-0.38, 39], [0.28, 40], [0.95, 32]].map(([a, l]) => [Math.sin(a) * l, 6 - Math.cos(a) * l]);
  c.fillStyle = c.strokeStyle = col; c.lineWidth = 4.6; c.lineCap = "round";
  for (const [X, Y] of Z) { c.beginPath(); c.moveTo(0, 8); c.lineTo(X, Y); c.stroke(); c.beginPath(); c.arc(X, Y, 6, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(-3, 16); Z.forEach(([X, Y], i) => { const a = X * 0.72, b = 6 + (Y - 6) * 0.72; if (i) c.quadraticCurveTo((Z[i - 1][0] + X) * 0.23, 6 + (Z[i - 1][1] + Y - 12) * 0.23, a, b); else c.lineTo(a, b); }); c.lineTo(4, 16); c.fill(); c.beginPath(); c.ellipse(0, 15, 8, 12, 0, 0, TAU); c.fill();
});
function tintenfass(b) {
  b.fillStyle = "rgba(60,55,52,.3)"; b.beginPath(); b.ellipse(150, 336, 140, 13, 0, 0, TAU); b.fill();
  const g = c => { c.moveTo(88, 150); c.lineTo(88, 172); c.quadraticCurveTo(30, 186, 28, 226); c.lineTo(34, 316); c.quadraticCurveTo(36, 336, 58, 336); c.lineTo(224, 336); c.quadraticCurveTo(246, 336, 248, 316); c.lineTo(254, 226); c.quadraticCurveTo(252, 186, 194, 172); c.lineTo(194, 150); c.closePath(); };
  shape(b, g, "#d8d3c8", T, 7);
  inside(b, g, () => { b.fillStyle = "#2a272d"; b.fillRect(20, 204, 250, 140); b.fillStyle = "#4b474f"; b.beginPath(); b.ellipse(141, 204, 116, 11, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(0,0,0,.32)"; b.fillRect(212, 160, 50, 190); b.fillStyle = "rgba(255,250,240,.9)"; b.beginPath(); b.roundRect(44, 212, 11, 74, 6); b.roundRect(44, 296, 11, 13, 6); b.fill(); });
  shape(b, box(76, 124, 130, 30, 9), "#efe8d8", T, 6); b.fillStyle = "#b9b3a8"; b.fillRect(168, 128, 33, 22);
  shape(b, box(84, 228, 118, 76, 6), PAPIER, T, 5); zug(b, [[102, 280], [128, 232], [148, 304], [186, 250]], 5, 15, ROT);
  // Tinte schwappt über den Rand
  b.fillStyle = T; b.beginPath(); b.moveTo(82, 128); b.quadraticCurveTo(100, 112, 118, 118); b.quadraticCurveTo(134, 84, 142, 116); b.quadraticCurveTo(170, 98, 200, 128); b.lineTo(200, 150); b.quadraticCurveTo(194, 186, 187, 150); b.quadraticCurveTo(182, 138, 176, 144); b.quadraticCurveTo(172, 168, 165, 146); b.lineTo(160, 134); b.lineTo(100, 134); b.quadraticCurveTo(94, 158, 88, 134); b.fill();
  tropfen(b, 152, 78, 8, 0.3); tropfen(b, 196, 92, 10, 0.9); tropfen(b, 108, 92, 6, -0.5); tropfen(b, 224, 122, 6, 1.3);
}
function reiher(b) {
  // Wasser: gewischte Bänder, Ringe um das Standbein
  b.fillStyle = lin(b, 284, FT, [[0, "rgba(120,115,110,0)"], [1, "rgba(120,115,110,.55)"]]); b.beginPath(); b.moveTo(1290, FT); b.quadraticCurveTo(1400, 286, 1560, 284); b.lineTo(1900, 280); b.lineTo(1900, FT); b.fill();
  b.strokeStyle = T; for (const [x, y, w, l] of [[1590, 316, 62, 4], [1590, 316, 34, 3]]) { b.lineWidth = l; b.beginPath(); b.ellipse(x, y, w, w * 0.14, 0, 0, TAU); b.stroke(); }
  for (const [x, y, w] of [[1360, 318, 60], [1690, 300, 70], [1440, 304, 44], [1735, 322, 50]]) zug(b, [[x - w / 2, y], [x - w / 6, y - 4], [x + w / 6, y + 4], [x + w / 2, y]], 5, 2, "#55514f");
  // Standbein
  zug(b, [[1596, 150], [1601, 190], [1592, 230], [1594, 318]], 15, 11); b.fillStyle = T; b.beginPath(); b.arc(1596, 232, 12, 0, TAU); b.fill(); zug(b, [[1594, 314], [1610, 316], [1624, 320], [1636, 324]], 9, 4); zug(b, [[1594, 314], [1580, 316], [1570, 320], [1560, 324]], 9, 4);
  // zweites Bein: malt er sich gerade selbst, mit Rotstift. Bis zum Knie fertig, darunter erst gestrichelt
  { const oben = c => { c.moveTo(1560, 152); c.quadraticCurveTo(1538, 196, 1512, 226); }, unten = c => { c.moveTo(1514, 240); c.lineTo(1528, 296); }, zehen = c => { c.moveTo(1528, 300); c.lineTo(1490, 308); c.moveTo(1528, 300); c.lineTo(1516, 324); c.moveTo(1528, 300); c.lineTo(1556, 314); };
    b.beginPath(); oben(b); unten(b); zehen(b); strich(b, 25, "rgba(251,245,230,.92)"); b.beginPath(); oben(b); strich(b, 13, ROT); b.fillStyle = ROT; b.beginPath(); b.arc(1512, 228, 11, 0, TAU); b.fill();
    b.save(); b.setLineDash([12, 13]); b.beginPath(); unten(b); strich(b, 9, ROT); b.setLineDash([11, 12]); b.beginPath(); zehen(b); strich(b, 8, ROT); b.restore(); }
  b.save(); b.translate(0, -46);
  // Körper
  const k = c => { c.moveTo(1498, 142); c.bezierCurveTo(1512, 92, 1590, 92, 1640, 128); c.quadraticCurveTo(1690, 156, 1728, 204); c.quadraticCurveTo(1650, 206, 1610, 206); c.bezierCurveTo(1540, 214, 1496, 190, 1498, 142); c.closePath(); };
  const hals = () => { b.beginPath(); b.moveTo(1522, 140); b.bezierCurveTo(1476, 130, 1520, 48, 1462, 36); b.bezierCurveTo(1412, 28, 1396, 74, 1410, 118); };
  hals(); strich(b, 42, T); shape(b, k, "#fffaf0", T, 7); hals(); strich(b, 29, "#fffaf0");
  inside(b, k, () => { b.fillStyle = "#cfc9be"; b.beginPath(); b.ellipse(1590, 214, 110, 34, 0.1, 0, TAU); b.fill(); b.fillStyle = "#fffaf0"; b.beginPath(); b.arc(1524, 138, 13, 0, TAU); b.fill(); });
  shape(b, c => { c.moveTo(1556, 126); c.bezierCurveTo(1600, 104, 1660, 130, 1752, 220); c.quadraticCurveTo(1690, 206, 1650, 200); c.bezierCurveTo(1590, 196, 1556, 170, 1556, 126); c.closePath(); }, "#96918a", T, 6);
  zug(b, [[1590, 160], [1630, 162], [1680, 180], [1738, 212]], 5, 17); zug(b, [[1582, 142], [1620, 138], [1660, 152], [1692, 170]], 4, 9);
  b.strokeStyle = "#a8a298"; b.lineWidth = 4; b.beginPath(); b.moveTo(1494, 88); b.quadraticCurveTo(1492, 62, 1474, 50); b.stroke();
  // Kopf nach unten, Bleistift im Schnabel
  const h = c => c.ellipse(1416, 130, 27, 24, 0.55, 0, TAU);
  zug(b, [[1404, 112], [1380, 104], [1368, 84], [1352, 86]], 13, 3); zug(b, [[1402, 120], [1376, 118], [1362, 106], [1346, 112]], 10, 3);
  at(b, 1457, 202, 0.9, 1.22, () => { shape(b, box(-54, -9, 94, 18, 3), ROT, T, 5); b.fillStyle = "#ff7a5c"; b.fillRect(-50, -6, 86, 5); shape(b, box(-66, -9, 15, 18, 4), "#cfc9be", T, 5); shape(b, poly([[40, -9], [66, 0], [40, 9]]), "#f3e3c2", T, 5); b.fillStyle = T; b.beginPath(); b.moveTo(56, -5); b.lineTo(69, 0); b.lineTo(56, 5); b.fill(); });
  shape(b, poly([[1430, 116], [1490, 198], [1478, 204], [1414, 146]]), "#8d8780", T, 5); b.beginPath(); b.moveTo(1424, 134); b.lineTo(1482, 198); strich(b, 3, T);
  shape(b, h, "#fffaf0", T, 6); b.fillStyle = T; b.beginPath(); b.arc(1421, 128, 6.5, 0, TAU); b.fill(); b.fillStyle = "#fff"; b.beginPath(); b.arc(1423, 126, 2.2, 0, TAU); b.fill(); b.beginPath(); b.moveTo(1410, 114); b.lineTo(1428, 116); strich(b, 4, T);
  b.restore();
}
function sonne(b) {
  const [x, y, r] = SONNE, z = rng(5); K.glow(b, x, y, 330, "255,150,100", 0.5); b.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, q = r + Math.sin(a * 3 + 1) * 2 + Math.sin(a * 17) * 0.7; b.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } b.closePath();
  b.fillStyle = lin(b, y - r, y + r, [[0, "#f0523a"], [0.5, ROT], [1, "#cf2d1c"]]); b.fill();
  b.save(); b.clip(); for (let i = 0; i < 26; i++) { const yy = y - r + i * 14 + z(-5, 5), xx = x + z(-150, 60); b.beginPath(); b.moveTo(xx, yy); b.quadraticCurveTo(xx + 70, yy - 7, xx + z(90, 190), yy + z(-3, 3)); b.lineWidth = z(2, 7); b.strokeStyle = i % 3 ? "rgba(255,140,104,.22)" : "rgba(150,20,16,.16)"; b.stroke(); } b.restore();
}
/** Feldlinien als sichere Pinselzüge: jede Strecke ein Zug, setzt voll an, schwillt und läuft spitz aus */
function pinselLinien(b, col) {
  let l = [], nr = 0;
  const flach = (p, br) => { b.fillStyle = col; b.beginPath(); for (const d of [1, -1]) for (let k = 0; k < p.length; k++) { const i = d > 0 ? k : p.length - 1 - k, a = p[Math.max(0, i - 1)], e = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, h = br(i / (p.length - 1)) * (0.62 + 0.5 * clamp((p[i][1] - FT) / (G - FT), 0, 1.3)) / 2 * d; b.lineTo(p[i][0] + (e[1] - a[1]) / L * h, p[i][1] - (e[0] - a[0]) / L * h); } b.closePath(); b.fill(); };
  const zieh = () => { for (const s of l) {
    if (s.length > 60) { flach(s, k => 7.5 + 2.6 * Math.sin(k * TAU + 0.6)); continue; }        // Kreis: geschlossen, ohne Ansatz
    if (s.length > 6) { flach(s, k => 5.5 + 4 * Math.sin(Math.PI * k)); continue; }
    for (let i = 1; i < s.length; i++) { const um = nr++ % 2, [x, y] = s[um ? i : i - 1], [X, Y] = s[um ? i - 1 : i], n = 44, L = Math.hypot(X - x, Y - y) || 1, bg = Math.min(3, L * 0.006), p = []; for (let k = 0; k <= n; k++) { const u = mix(-3 / L, 1 + 3 / L, k / n), q = Math.sin(Math.PI * u) * bg; p.push([mix(x, X, u) + (Y - y) / L * q, mix(y, Y, u) - (X - x) / L * q]); }
      flach(p, k => 7.6 + 1.9 * Math.cos(k * TAU) - 1.2 * Math.sin(Math.PI * k)); } } l = []; };
  return { save: () => b.save(), restore: () => b.restore(), clip: () => b.clip(), rect: (...a) => b.rect(...a), beginPath: () => { l = []; b.beginPath(); }, moveTo: (x, y) => l.push([[x, y]]), lineTo: (x, y) => l[l.length - 1].push([x, y]), stroke: zieh, ellipse: (x, y, w, h, ...a) => b.ellipse(x, y, w * 1.5, h * 1.6, ...a), fill: () => { b.fillStyle = col; b.fill(); } };
}

// ---------- Tore: getuschter Bambus mit roter Wicklung (über dem Metalltor der Maschine) ----------
const LATTE = G - K.GOAL_H, HK = 1 - 0.18 * 46 / (G - FT), hint = (x, y) => [M + (x - M) * HK, y - 46];
function bambus(c, [x1, y1], [x2, y2], w, kern, knoten = 0) {
  const p = () => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); }; c.lineCap = "round"; p(); strich(c, w + 9, T); p(); strich(c, w, kern);
  const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, o = w * 0.27 * (nx > 0 || (nx === 0 && ny > 0) ? 1 : -1);
  c.beginPath(); c.moveTo(x1 + nx * o, y1 + ny * o); c.lineTo(x2 + nx * o, y2 + ny * o); strich(c, w * 0.4, "rgba(70,58,50,.3)");
  for (let k = 1; k <= knoten; k++) { const u = k / (knoten + 1), x = mix(x1, x2, u), y = mix(y1, y2, u), h = w / 2 + 4; c.beginPath(); c.moveTo(x - nx * h, y - ny * h); c.lineTo(x + nx * h, y + ny * h); strich(c, 5, T); }
}
const torSeiten = fn => { for (const s of [0, 1]) fn(s ? W - K.GOAL_W : K.GOAL_W, s ? W - 8 : 8, s ? -1 : 1); };
function torHinten(c) {
  torSeiten((gl, xb) => {
    const a = hint(gl, LATTE), b = hint(xb, LATTE), d = hint(xb, G), e = hint(gl, G);
    c.beginPath(); for (const p of [a, b, d, e]) c.lineTo(...p); c.closePath(); c.fillStyle = "rgba(255,247,226,.62)"; c.fill();
    c.beginPath(); for (let k = 1; k < 5; k++) { const x = mix(a[0], b[0], k / 5); c.moveTo(x, a[1]); c.quadraticCurveTo(x + 3, (a[1] + e[1]) / 2, x, e[1]); } for (let k = 1; k < 9; k++) { const y = mix(a[1], e[1], k / 9); c.moveTo(a[0], y); c.quadraticCurveTo((a[0] + b[0]) / 2, y + 5, b[0], y); } strich(c, 2.2, "rgba(40,35,38,.5)");
    const g = "#cdc2ab"; bambus(c, d, e, 4, g); bambus(c, [xb, G], d, 4, g); bambus(c, b, d, 5, g); bambus(c, [xb, LATTE], b, 4, g); bambus(c, e, a, 7, g, 3); bambus(c, a, b, 6, g, 1);
  });
}
function torVorn(c) {
  torSeiten((gl, xb, d) => {
    const g = "#fff3d6", a = hint(gl, LATTE); bambus(c, [gl, LATTE], a, 8, g); bambus(c, [xb, LATTE], [xb, G], 5, g, 3); bambus(c, [gl, G], [xb, G], 4, g); bambus(c, [gl, LATTE], [xb, LATTE], 10, g, 1); bambus(c, [gl, G], [gl, LATTE], 11, g, 3);
    // rote Schnur hält die Ecke, zwei Enden hängen
    zug(c, [[gl - d * 4, LATTE + 6], [gl - d * 16, LATTE + 26], [gl - d * 10, LATTE + 40], [gl - d * 20, LATTE + 58]], 8, 4, ROT); zug(c, [[gl - d * 3, LATTE + 6], [gl - d * 26, LATTE + 18], [gl - d * 24, LATTE + 30], [gl - d * 36, LATTE + 42]], 8, 4, ROT);
    shape(c, box(gl - 13, LATTE - 13, 26, 26, 7), ROT, T, 5); c.beginPath(); c.moveTo(gl - 7, LATTE - 6); c.lineTo(gl + 7, LATTE + 6); strich(c, 3.5, "#ff8a6c");
  });
}
function siegel(b, x, y) { // Künstlerstempel: das Gesicht des letzten Torschützen
  at(b, x, y, 0.07, 1, () => { b.fillStyle = ROT; b.beginPath(); b.roundRect(-40, -40, 80, 80, 9); b.fill(); b.beginPath(); b.roundRect(-32, -32, 64, 64, 5); strich(b, 3.5, "#fbf0d6");
    b.fillStyle = "#fbf0d6"; b.beginPath(); b.arc(0, 7, 18, 0, TAU); b.fill(); b.beginPath(); for (const [X, Y] of [[-18, 6], [-27, -4], [-17, -7], [-20, -21], [-8, -14], [0, -28], [8, -14], [20, -21], [16, -6], [19, 4]]) b.lineTo(X, Y); b.fill();
    b.fillStyle = ROT; b.fillRect(-18, -4, 36, 5); b.beginPath(); b.arc(-6, 8, 3, 0, TAU); b.arc(7, 8, 3, 0, TAU); b.fill(); b.beginPath(); b.arc(0, 11, 8, 0.4, Math.PI - 0.4); strich(b, 3, ROT); });
}
function frosch(c, t) {
  const [sx, sy, r] = SONNE, phi = 0.54, R = a => [sx + Math.sin(a) * r, sy - Math.cos(a) * r], a = Math.sin(t * 2.2) * 1.5, [x, y] = R(phi);
  // Hinterfüße sitzen auf der Sonnenkante, Zehen nach außen
  for (const s of [-1, 1]) { const w = phi + (s < 0 ? -0.42 : 0.42), [X, Y] = R(w); fuss(c, X, Y + 4, w + s * 1.25, 0.82); }
  at(c, x, y + 4, 0.24, 0.94, () => {
    // winkender Arm: hinter dem Körper
    const wi = Math.sin(t * 5) * 0.12; c.beginPath(); c.moveTo(28, -40); c.quadraticCurveTo(62, -34, 70, -66); strich(c, 25, T); strich(c, 13, "#dcd6ca"); fuss(c, 72, -80, 0.35 + wi, 0.86);
    for (const s of [-1, 1]) shape(c, ell(s * 41, -11, 27, 20, s * 0.5), "#b9b3a8", T, 6);
    shape(c, c2 => { c2.moveTo(-40, -6); c2.bezierCurveTo(-46, -58, -30, -78 + a, 0, -78 + a); c2.bezierCurveTo(30, -78 + a, 46, -58, 40, -6); c2.quadraticCurveTo(0, 12, -40, -6); c2.closePath(); }, "#dcd6ca", T, 6);
    c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(4, -20, 26, 19, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-22, -34); c.quadraticCurveTo(-24, -12, -12, 8); strich(c, 23, T); strich(c, 11, "#dcd6ca"); fuss(c, -10, 14, Math.PI - 0.1, 0.8);
    // Kopf schaut hinunter auf den Abdruck
    at(c, -4, -74 + a, -0.3, 1, () => {
      shape(c, ell(0, 0, 47, 31), "#dcd6ca", T, 6);
      c.fillStyle = "#b9b3a8"; for (const [q, w, r] of [[10, -20, 6], [-6, -23, 4], [26, -13, 4]]) { c.beginPath(); c.arc(q, w, r, 0, TAU); c.fill(); }
      for (const s of [-1, 1]) { shape(c, ell(s * 24 - 2, -26, 17), "#fffaf0", T, 6); c.fillStyle = T; c.beginPath(); c.arc(s * 24 - 8, -19, 8.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 24 - 5, -22, 3, 0, TAU); c.fill(); }
      c.fillStyle = "rgba(226,58,34,.75)"; c.beginPath(); c.ellipse(-34, 6, 7, 5, 0, 0, TAU); c.ellipse(28, 6, 8, 5, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(-4, 24, 20, 3); strich(c, 5, T);
    });
  });
}
/** Spieler 1 auf dem Strich: Fußpunkt (Sohle) x, y, Neigung, Weg u */
function rutscher(q) {
  const u = 0.53 * smooth((q - 0.9) / 2.7) + 0.02, f = auf(NEU, u), h = breite(u) + 1; let x = f.x + f.nx * h, y = f.y + f.ny * h, rot = Math.atan2(f.nx, -f.ny);
  const boden = G + 19, an = smooth((q - 0.7) / 0.5); x = mix(170, x, an); y = mix(boden, y, an); rot *= an;
  if (q > 3.7) { const z = q - 3.7, w = Math.min(z, 0.95); x += w * 260; y = Math.min(boden, y - 260 * w + 800 * w * w); rot *= 1 - smooth(z / 0.5); if (q > 5) { x = mix(x, 170, smooth((q - 5) / 2.6)); y = boden; } }
  return { x, y, rot, u, rutscht: q > 1.2 && q < 3.75 };
}

export default {
  name: "Tuscheblatt", satz: "Der Ball malt einen Strich, und der hält drei Sekunden lang als Rampe.",
  zeit: 3.6,
  arena: {
    bg(b, R) {
      const r = rng(19), w = R.x1 - R.x0; b.lineJoin = b.lineCap = "round";
      b.fillStyle = lin(b, R.y0, FT, [[0, "#ecdcb8"], [0.4, "#f6ebd0"], [1, "#fbf3df"]]); b.fillRect(R.x0, R.y0, w, R.y1 - R.y0);
      sonne(b);
      // zwei Tuschetöne: hinten blass, vorn satt, dazwischen blankes Papier als Nebel
      berge(b, [[R.x0, 60], [60, 10], [200, 90], [330, -24], [450, 60], [560, 20], [700, 110], [860, 60], [1010, 170], [1180, 200], [1330, 150], [1450, 186], [1620, 60], [R.x1, 110]], 280, "214,203,183", 1, 3, 3, "168,157,141");
      nebel(b, 760, 200, 460, 46); nebel(b, 1400, 214, 420, 40); nebel(b, 180, 180, 340, 46);
      berge(b, [[R.x0, 236], [220, 196], [420, 236], [540, 140], [600, 164], [690, 66], [800, 186], [880, 170], [1010, 250], [1200, 236], [1350, 268], [1560, 236], [R.x1, 250]], 344, "138,130,122", 1, 5, 8, "84,78,75");
      nebel(b, 480, 290, 380, 28); nebel(b, 1100, 286, 380, 30); nebel(b, 1520, 268, 330, 34);
      reiher(b);
      // Boden: eigener Bogen Papier, heller und wärmer als der Himmel, die Sonne färbt ihn
      b.fillStyle = lin(b, FT, G + 40, [[0, "#f3dcb4"], [0.2, "#fdebc6"], [0.6, "#fff4da"], [1, "#fff8e6"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
      b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); K.glow(b, SONNE[0], FT + 20, 420, "240,110,70", 0.42, 0.4);
      b.restore();
      K.fieldLines(pinselLinien(b, "#4b423e"), "", R);
      // Uferlinie mit Steinen und Gras
      zug(b, [[R.x0, FT + 3], [400, FT - 5], [900, FT + 8], [R.x1, FT]], 9, 5);
      for (const [x, s] of [[1010, 0.7], [1062, 0.5]]) { shape(b, c => { c.moveTo(x - 34 * s, FT + 4); c.quadraticCurveTo(x - 30 * s, FT - 26 * s, x - 2, FT - 27 * s); c.quadraticCurveTo(x + 30 * s, FT - 24 * s, x + 36 * s, FT + 4); c.closePath(); }, "#a9a399", T, 5); b.beginPath(); b.moveTo(x - 16 * s, FT - 15 * s); b.lineTo(x + 2, FT - 18 * s); strich(b, 4 * s, "#e9e2d2"); }
      for (const x of [890, 1110, 1290]) for (let k = -2; k < 3; k++) zug(b, [[x + k * 7, FT + 4], [x + k * 8, FT - 10], [x + k * 12, FT - 20], [x + k * 17 + 3, FT - 30 + Math.abs(k) * 6]], 6, 1.5);
      baum(b); tintenfass(b);
      // Sprungbögen zwischen den Tapsern: getupft
      HUPF.slice(1).forEach(([x, y], i) => { const [a, e] = HUPF[i], w = weg([[[a, e], [mix(a, x, 0.3), Math.min(e, y) - 50], [mix(a, x, 0.7), Math.min(e, y) - 50], [x, y]]], 60), L = Math.hypot(x - a, y - e); b.beginPath(); for (let u = 62 / L; u < 1 - 62 / L; u += 24 / L) { const p = w[Math.round(u * 60)]; b.moveTo(p.x, p.y); b.arc(p.x, p.y, 4, 0, TAU); } b.fillStyle = "#b5aa98"; b.fill(); });
      TAPSER.forEach(([x, y, d, col]) => { const nx = Math.cos(d), ny = Math.sin(d); for (const q of [-1, 1]) fuss(b, x + nx * q * 36, y + ny * q * 36, d + q * 0.2, 1.16, col); });
      fuss(b, SONNE[0] - 18, SONNE[1] + 8, 0.75, 1.6, "#a92316"); siegel(b, 1688, -178);
      // Fasern und Sprenkel im Papier
      for (let i = 0; i < 22; i++) { const x = r(R.x0, R.x1), y = r(R.y0, R.y1), a = r(0, TAU), l = r(8, 26); b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.9) * l * 1.5, y + Math.sin(a + 0.9) * l * 1.5); b.lineWidth = r(1, 2); b.strokeStyle = i % 3 ? "rgba(140,112,70,.13)" : "rgba(255,255,250,.4)"; b.stroke(); }
      // gerissene Kante: darunter die dunkle Tischplatte
      const riss = d => { const z = rng(41 + d); b.beginPath(); b.moveTo(R.x0, R.y1 + 9); for (let x = R.x0; x <= R.x1 + 12; x += 11) b.lineTo(x, 692 + d + Math.sin(x * 0.011) * 6 + Math.sin(x * 0.043) * 3 + z(-4, 4)); b.lineTo(R.x1 + 12, R.y1 + 9); b.closePath(); };
      riss(-9); b.fillStyle = "#fffdf6"; b.fill(); strich(b, 2.5, "rgba(120,105,80,.55)"); riss(4); b.fillStyle = "#2c292d"; b.fill(); strich(b, 4, T);
    },
    mid(c, s) {
      const t = s.t;
      frosch(c, t);
    },
  },
  lage(t) {
    const q = lauf(t), u = malt(q), k = auf(NEU, u);
    let bx = k.x - k.ny * VOR * smooth(u * 4), by = k.y + k.nx * VOR * smooth(u * 4); if (q > AUF[1]) { const z = q - AUF[1]; bx += 330 * z; by += -260 * z + 420 * z * z; if (by > G - 24) by = G - 24; bx = Math.min(bx, 1560); if (q > 6.6) { const m = smooth((q - 6.6) / 1.4); bx = mix(bx, NEU[0].x, m); by = mix(by, NEU[0].y, m) - Math.sin(m * Math.PI) * 420; } }
    // Spieler 1 kippt mit der Steigung: Die Maschine kann das nicht, er wird in vorn() gezeichnet und steht hier außerhalb
    return { p: [{ x: -900, dir: 1, mood: "" }, { x: NALA, dir: -1, mood: "" }], b: { x: bx, y: by, vx: 60, vy: -60, a: t * 4 } };
  },
  hinten(c, s) {
    const q = lauf(s.t), u1 = malt(q), u0 = weicht(q), alt = clamp(q / 7, 0, 1);
    torHinten(c);
    // alter Strich vom letzten Schuss: vom Boden her in Wasser aufgelöst, oben noch satt
    c.save(); c.globalAlpha = 1 - smooth((q - 4.6) / 2.4); verwaschen(c, ALT, alt); c.restore();
    for (let i = 0; i < 5; i++) { const p = auf(ALT, 0.12 + i * 0.13), k = (s.t * 0.4 + i * 0.37) % 1; c.globalAlpha = clamp(3 - k * 3, 0, 1) * (q < 6 ? 1 : 0); tropfen(c, p.x, p.y + 66 + k * k * 60, 5 + i % 3 * 2, 0, "#8b8580", false); } c.globalAlpha = 1;
    { const p = rutscher(q), h = clamp((G + 19 - p.y) / 420, 0, 0.75); c.fillStyle = `rgba(60,40,30,${0.3 * (1 - h)})`; c.beginPath(); c.ellipse(p.x, G + 3, 50 * (1 - h * 0.5), 8, 0, 0, TAU); c.fill(); if (h < 0.1) { c.beginPath(); c.ellipse(p.x, G + 3, 57, 11, 0, 0, TAU); strich(c, 3, K.COL.p1); } }
    // blanker Papierhof um den Ball
    if (q < 4.1) { c.globalAlpha = 1 - smooth((q - 3.75) / 0.3); const h = c.createRadialGradient(s.b.x, s.b.y, 26, s.b.x, s.b.y, 84); h.addColorStop(0, "rgba(252,243,222,1)"); h.addColorStop(0.35, "rgba(252,243,222,.82)"); h.addColorStop(0.7, "rgba(252,243,222,.3)"); h.addColorStop(1, "rgba(252,243,222,0)"); c.fillStyle = h; c.beginPath(); c.arc(s.b.x, s.b.y, 84, 0, TAU); c.fill(); c.globalAlpha = 1; }
    // neuer Strich
    if (q < 7) pinsel(c, NEU, clamp(u0, 0, u1), u1, { trocken: 0.42 });
    // Zerfall am hinteren Ende
    if (q > 2.4 && q < 7) for (let i = 0; i < 11; i++) { const p = auf(NEU, u0 + 0.07 - i * 0.011), k = (s.t * 0.7 + i * 0.29) % 1, z = (i * 0.618) % 1; tropfen(c, p.x - 6 - i * 4.5 - k * 20, p.y - 34 + z * 58 + k * k * 36, (3.4 + (i * 5 % 7) * 1.35) * (1 - k * 0.3), 0.9 - k * 0.7); }
    // Tropfen hängen unter dem nassen Teil
    if (u1 > 0.7 && q < 6.4) for (const [u, r, f] of [[0.62, 11, 0.75], [0.8, 8, 0.45]]) { if (u < u0 + 0.08) continue; const p = auf(NEU, Math.min(u, u1 - 0.05)), k = (s.t * 0.6 + f) % 1; tropfen(c, p.x - p.nx * breite(u) + 6, p.y - p.ny * breite(u) + 12 + k * k * 90, r * (1 - 0.3 * k)); }
    // Strichende: Pinselwelle, die in ungleichen Spitzen ausläuft
    if (q > AUF[0] + 0.2 && q < 6.5) { const e = auf(NEU, u1), w = Math.atan2(e.nx, -e.ny), h = breite(u1);
      at(c, e.x, e.y, w, 1, () => { const f = Math.sin(s.t * 9) * 2, p = () => { c.beginPath(); c.moveTo(-34, -h - 3); c.bezierCurveTo(-8, -h - 8, 26, -h - 6, 58, -h - 25 + f); c.bezierCurveTo(42, -h + 2, 34, -h + 10, 24, -10); c.quadraticCurveTo(52, -14, 84, -7 - f); c.quadraticCurveTo(50, 1, 25, 7); c.quadraticCurveTo(40, 12, 50, 22 + f); c.quadraticCurveTo(28, 18, 14, 19); c.quadraticCurveTo(16, h, 27, h + 15 - f); c.quadraticCurveTo(0, h + 6, -34, h + 1); c.closePath(); };
        c.fillStyle = T; p(); c.fill(); c.beginPath(); c.moveTo(-26, -h + 9); c.quadraticCurveTo(8, -h + 6, 30, -h - 5 + f); strich(c, 5, "#fffaf0"); c.beginPath(); c.moveTo(-18, -4); c.quadraticCurveTo(8, -5, 34, -8); strich(c, 3, "#6b666d"); });
      if (q < AUF[1] + 0.06) for (const [x, y, r] of [[84, -58, 6], [58, -76, 9], [66, 38, 8], [36, 64, 5], [98, 54, 4.5]]) tropfen(c, e.x + Math.cos(w) * x - Math.sin(w) * y, e.y + Math.sin(w) * x + Math.cos(w) * y, r, w + Math.PI / 2 + y * 0.006); }
  },
  vorn(c, s) {
    const q = lauf(s.t), n = s.p[1], p = rutscher(q), u1 = malt(q);
    if (p.rutscht) {
      // Tempolinien liegen parallel zum Strich
      for (const [o, a, l, br] of [[34, 0.085, 0.1, 7], [70, 0.105, 0.15, 9], [106, 0.085, 0.1, 7]]) { const m = 24; c.fillStyle = T; c.beginPath(); for (const d of [1, -1]) for (let k = 0; k <= m; k++) { const i = (d > 0 ? k : m - k) / m, z = auf(NEU, Math.max(0, p.u - a - l * (1 - i))), h = breite(p.u - a) + o + d * br * i / 2; c.lineTo(z.x + z.nx * h, z.y + z.ny * h); } c.fill(); }
      // Tusche spritzt unter der Sohle weg
      at(c, p.x, p.y, p.rot, 1, () => { const f = Math.sin(s.t * 9) * 3; c.fillStyle = T; c.beginPath(); c.moveTo(-8, 5); c.quadraticCurveTo(-34, 2, -46, -20 + f); c.quadraticCurveTo(-46, -8, -56, -6); c.quadraticCurveTo(-66, -14, -80, -14 - f); c.quadraticCurveTo(-68, 0, -60, 8); c.closePath(); c.fill(); for (const [x, y, r, a] of [[-60, -30, 7, 2.3], [-92, -24, 8, 2.0], [-78, -44, 5, 2.4], [38, -5, 5, -2.2], [50, -18, 4, -2.5]]) tropfen(c, x, y + f, r, a + Math.PI / 2); });
    }
    at(c, p.x, p.y, p.rot, 1, () => { K.drawHead(c, "kalle", 0, -76, 54, { dir: 1, look: Math.atan2(s.b.y - p.y, s.b.x - p.x) - p.rot, mood: q > 1 && q < 5 ? "happy" : "", t: s.t }); K.drawWornShoe(c, null, 1, -13, 26, 1, K.COL.p1, 0, s.t); });
    // Der Ball ist der Pinsel: hinten trieft er von Tusche, drei kurze Spuren zeigen zum Strich
    if (q > AUF[0] + 0.3 && q < AUF[1] + 0.5) { const e = auf(NEU, u1), w = Math.atan2(e.nx, -e.ny);
      at(c, s.b.x, s.b.y, w, 1, () => { c.save(); c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.clip(); c.fillStyle = T; c.beginPath(); c.moveTo(-30, -30); c.lineTo(-6, -30); c.bezierCurveTo(-10, -20, 1, -16, -4, -10); c.bezierCurveTo(-13, -4, -14, 0, -6, 4); c.bezierCurveTo(4, 9, -8, 14, -2, 30); c.lineTo(-30, 30); c.fill(); c.restore();
        c.beginPath(); c.arc(0, 0, 17, 2.7, 3.5); strich(c, 3.5, "#fffaf0"); c.fillStyle = T; for (const [y, a, l, br] of [[-17, 26, 48, 6], [0, 33, 62, 8], [17, 26, 46, 6]]) { c.beginPath(); c.moveTo(-a, y - br / 2); c.quadraticCurveTo(-a + 4, y, -a, y + br / 2); c.quadraticCurveTo(-(a + l) / 2, y + br / 2, -l, y); c.quadraticCurveTo(-(a + l) / 2, y - br / 2, -a, y - br / 2); c.fill(); } }); }
    // Ein Tropfen vom alten Strich landet auf der Wange
    const nx = n.x + 38, ny = n.y + 4, k = clamp((q - 2.75) / 0.6, 0, 1);
    if (q > 2.2 && k < 1) tropfen(c, nx, mix(400, ny, k * k), 9, 0);
    if (q > 3.35 && q < 5.6) { const z = eo((q - 3.35) / 0.2), lauf2 = 26 + 12 * smooth((q - 3.4) / 1.6);
      at(c, nx, ny, 0, z * 0.7, () => {
        // Spritzer mit Fingern und Perlen, dazu eine Laufspur neben dem Auge
        const form = plus => { c.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, d = 16 + 2.4 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 5); c.lineTo(Math.cos(a) * d * 1.12, Math.sin(a) * d * 0.9); } c.closePath(); c.lineJoin = "round"; c.lineWidth = 3 + plus * 2; c.fill(); c.stroke();
          c.lineWidth = 8 + plus * 2; c.beginPath(); c.moveTo(3, 8); c.lineTo(4, lauf2); c.stroke(); c.beginPath(); c.arc(4, lauf2, 6 + plus, 0, TAU); c.fill(); };
        c.fillStyle = c.strokeStyle = "#fffaf0"; form(2.8); c.fillStyle = c.strokeStyle = T; form(0);
        c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(-6, -5, 5, 2.4, -0.4, 0, TAU); c.fill(); });
      for (const [a, d, r] of [[-0.5, 40, 6], [0.05, 36, 4]]) tropfen(c, nx + Math.cos(a) * d * z, ny + Math.sin(a) * d * z, r, a + Math.PI / 2 * 1); }
  },
  ganzvorn: torVorn,
};
