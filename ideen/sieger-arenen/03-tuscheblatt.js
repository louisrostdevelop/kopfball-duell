// Tuscheblatt (ausgearbeitet): Das Feld ist ein Bogen Büttenpapier im Gegenlicht einer zinnoberroten Sonne. Der Ball zieht
// einen nassen Pinselstrich, auf dem man rutschen kann; nach drei Sekunden trocknet er vom Ende her aus und zerfällt.
// Das Bild beginnt fast schwarz-weiß; erst der Schuss bringt Farbe: Wo der Strich vorbeizieht, blüht der Baum rot auf.
import * as K from "../kit.js";
const { FT, G, M, TAU, W, at, box, clamp, ell, eo, inside, lin, linX, mix, poly, rng, shape, smooth, streu, strich } = K;
const T = "#15141b", PAPIER = "#fbf2dc", ROT = "#e23a22", LICHT = "#ffa562", KUEHL = "#5d6378";
const SONNE = [1075, 98, 180], SEE = 262, RUNDE = 9, OM = TAU / RUNDE;      // alles, was schwingt, schließt nach einer Runde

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
const NEU = weg([[[275, 606], [428, 650], [616, 612], [728, 458]], [[728, 458], [806, 351], [866, 268], [950, 184]]], N);
const ALT = weg([[[1505, 604], [1436, 600], [1400, 430], [1270, 285]]], N);
const auf = (w, u) => { const f = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), k = f - i, a = w[i], b = w[i + 1]; return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), nx: mix(a.nx, b.nx, k), ny: mix(a.ny, b.ny, k) }; };
const breite = u => 52 * (0.5 + 0.5 * smooth(u / 0.4) - 0.4 * smooth((u - 0.6) / 0.4)) + Math.sin(u * 37) * 1.6 + Math.sin(u * 91) * 1.1 + Math.sin(u * 23 + 1) * 1.2;   // halbe Strichbreite
const wurf = (() => { const r = rng(913), a = []; for (let i = 0; i < 1200; i++) a.push(r()); return a; })();
const farbe = (a, b, k) => { k = clamp(k, 0, 1); const h = (s, i) => parseInt(s.slice(i, i + 2), 16); return `rgb(${[1, 3, 5].map(i => Math.round(mix(h(a, i), h(b, i), k))).join(",")})`; };
/** Tropfen, Spitze gegen die Flugrichtung */
const tropfen = (c, x, y, r, rot = 0, col = T, g = true, hof = 0) => at(c, x, y, rot, 1, () => {
  c.beginPath(); c.moveTo(0, -r * 2.1); c.bezierCurveTo(r * 0.35, -r * 1.1, r, -r * 0.6, r, 0); c.arc(0, 0, r, 0, Math.PI); c.bezierCurveTo(-r, -r * 0.6, -r * 0.35, -r * 1.1, 0, -r * 2.1); if (hof) strich(c, hof, "#fffaf0"); c.fillStyle = col; c.fill();
  if (g && r > 5) { c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.05, r * 0.2, r * 0.34, 0.4, 0, TAU); c.fill(); }
});

/** Freie Pinsellinie mit an- und abschwellender Breite */
function zug(b, pts, w0, w1, col = T) {
  const p = weg([pts], 40); b.fillStyle = col; b.beginPath();
  for (const s of [1, -1]) for (let k = 0; k <= 40; k++) { const i = s > 0 ? k : 40 - k, h = mix(w0, w1, i / 40) / 2 * s; b.lineTo(p[i].x + p[i].nx * h, p[i].y + p[i].ny * h); }
  b.closePath(); b.fill();
}
/** Faser: Pinsellinie, die an beiden Enden spitz ausläuft */
function faser(b, pts, br, col) {
  const p = weg([pts], 30); b.fillStyle = col; b.beginPath();
  for (const s of [1, -1]) for (let k = 0; k <= 30; k++) { const i = s > 0 ? k : 30 - k, h = br / 2 * Math.sin(Math.PI * i / 30) ** 0.7 * s; b.lineTo(p[i].x + p[i].nx * h, p[i].y + p[i].ny * h); }
  b.closePath(); b.fill();
}
/** Streifen längs des Wegs: o = Lage quer (-1 unten bis 1 oben), br(z) = Breite, plus = zusätzlicher Abstand */
function streif(c, w, a, b, o, br, d = 1, plus = 0) {
  a = clamp(a, 0, 1); b = clamp(b, 0, 1); const i0 = Math.round(a * N), i1 = Math.round(b * N), n = i1 - i0; if (n < 2) return;
  c.beginPath(); for (const s of [1, -1]) for (let k = 0; k <= n; k++) { const j = s > 0 ? k : n - k, i = i0 + j, p = w[i], q = breite(i / N) * d * o + plus + s * br(j / n, i / N) / 2; c.lineTo(p.x + p.nx * q, p.y + p.ny * q); }
  c.closePath(); c.fill();
}
const bauch = (b, e = 0.6) => z => b * Math.sin(Math.PI * clamp(z, 0, 1)) ** e;
const HAAR = 30;
const tusche = alt => farbe(T, "#5d5758", alt * 1.15 - 0.1);
/** Pinselstrich von u0 (zerfällt) bis u1 (nass). alt 0..1: Die volle Fläche weicht nach vorn, übrig bleiben einzelne trockene Borstenzüge */
function pinsel(c, w, u0, u1, { alt = 0, d = 1, fleck = 1 }) {
  if (u1 - u0 < 0.012) return;
  const un = mix(u0, u1, 0.3 + 0.76 * smooth(alt / 0.62)), i1 = Math.round(u1 * N), iN = clamp(Math.round(un * N), 0, i1), voll = iN < i1 - 2, dunkel = tusche(alt);
  // Wasserfleck: viele hauchdünne Lagen, jede etwas breiter und kürzer, damit nirgends eine Kante steht
  if (fleck > 0) for (let l = 0; l < 8; l++) { c.fillStyle = `rgba(128,88,84,${(0.045 - alt * 0.027) * fleck})`; streif(c, w, l * 0.022, u1 - l * 0.012 * alt, 0, (z, u) => (breite(u) * d * (1.25 + l * (0.11 + 0.05 * alt)) + (2 + l * 0.7) * (Math.sin(u * 17 + l * 1.7) + 0.7 * Math.sin(u * 39 + l * 2.9)) * (0.4 + alt)) * smooth(z / (0.16 + l * 0.02)) ** 0.7 * mix(1, smooth((1 - z) / 0.14) ** 0.6, alt)); }
  if (voll && alt < 0.5) { const a0 = c.globalAlpha; c.globalAlpha = a0 * (1 - alt * 2); for (const q of [1, -1]) { c.beginPath(); for (let i = iN; i <= i1; i++) { const p = w[i], h = (breite(i / N) * d + 2) * q; c.lineTo(p.x + p.nx * h, p.y + p.ny * h); } strich(c, 10, PAPIER); } c.globalAlpha = a0; }
  // trockene Borsten: lange Züge, die an- und abschwellen; was hinten liegt, reißt zuerst auf
  for (let h = 0; h < HAAR; h++) { const o = (h / (HAAR - 1) * 2 - 1) * 0.96, a = u0 + (wurf[h] * 0.13 + Math.abs(o) * 0.03) * (u1 - u0), br = breite(0.3) * d * 2.3 / HAAR, ph = wurf[h + 50] * 9, f1 = 17 + wurf[h + 90] * 12, f2 = 43 + wurf[h + 130] * 22, zaeh = (wurf[h + 170] - 0.5) * 0.9;
    c.fillStyle = (alt > 0 ? farbe(T, ["#5d5758", "#6d6664", "#4b474b"][h % 3], alt * 1.15 - 0.1) : T);
    streif(c, w, a, voll ? un + 0.05 : u1 - (wurf[h + 210] * 0.13 + Math.abs(o) * 0.05) * smooth((alt - 0.45) / 0.4), o, (z, u) => { const lang = (u - u0) / (u1 - u0), dz = smooth(clamp((alt * 1.7 - lang * 0.6) / 0.7, 0, 1)); return br * clamp(mix(z * 1.9, lang * 1.9, Math.min(1, alt * 6)) + 0.1 + 0.62 * Math.sin(u * f1 + ph) + 0.36 * Math.sin(u * f2 + ph * 2) + 0.12 - dz * (1.5 + zaeh), 0, 1.12) * smooth(z / 0.12) * (voll ? 1 : mix(1, smooth((1 - z) / 0.16) ** 0.7, smooth((alt - 0.45) / 0.25))); }, 1); }
  if (!voll) return;
  // nasser Teil: volle Fläche, hinten in Zacken auslaufend
  c.fillStyle = dunkel; c.beginPath(); for (let i = iN; i <= i1; i++) { const p = w[i], h = breite(i / N) * d; c.lineTo(p.x + p.nx * h, p.y + p.ny * h); } for (let i = i1; i >= iN; i--) { const p = w[i], h = -breite(i / N) * d; c.lineTo(p.x + p.nx * h, p.y + p.ny * h); }
  for (let h = 0; h <= 22; h++) { const i = clamp(iN - (h % 2 ? 9 + Math.round(wurf[h + 30] * 24 * Math.min(1, (un - u0) * 6)) : -2), 0, N), p = w[i], q = breite(i / N) * d * (h / 11 - 1); c.lineTo(p.x + p.nx * q, p.y + p.ny * q); }
  c.fill();
  // Relief: oben kühler Himmelsglanz, unten tiefes Schwarz
  const gl = 1 - clamp(alt * 2.4, 0, 1), ende = u1 - 0.03;
  if (gl > 0) { const a0 = c.globalAlpha;
    c.globalAlpha = a0 * gl; for (let h = 0; h < 15; h++) { const o = 0.76 - h * 0.115, a = un - 0.05 + wurf[h * 7 + 200] * 0.2, m = a + 0.1 + wurf[h * 7 + 201] * 0.24; c.fillStyle = h < 5 ? "#6c728a" : h < 9 ? "#434759" : "#2b2c39"; streif(c, w, a, Math.min(m, ende), o, bauch(2.6 + wurf[h + 3] * 3), d); streif(c, w, m + 0.04, Math.min(m + 0.16 + wurf[h * 7 + 202] * 0.24, ende), o, bauch(2 + wurf[h + 5] * 2.6), d); }
    // Lauffläche: helle nasse Kante, hier rutscht man
    c.fillStyle = "#fffaf0"; streif(c, w, un - 0.05, u1 - 0.035, 1, bauch(8.5, 0.45), d, -9); streif(c, w, mix(un, u1, 0.3), mix(un, u1, 0.62), 1, bauch(3.4), d, -19);
    // Gegenlicht der Sonne auf der Unterkante
    c.fillStyle = "#ff7a3a"; streif(c, w, Math.max(un, 0.4), u1 - 0.02, -1, bauch(7.5, 0.5), d, 6.5); c.fillStyle = "#ffc890"; streif(c, w, Math.max(un, 0.62), u1 - 0.05, -1, bauch(2.8), d, 6.8);
    c.globalAlpha = a0; }
}
/** Der Strich gibt unter dem Schuh nach: Delle quer zum Weg, davor eine kleine Welle */
const biege = (w, u, tief) => tief < 0.2 ? w : w.map((p, i) => { const z = (i / N - u) / 0.05, h = -tief * Math.exp(-z * z) + tief * 0.45 * Math.exp(-((z - 2.4) ** 2)); return { ...p, x: p.x + p.nx * h, y: p.y + p.ny * h }; });
const L4 = k => 56 * (0.35 + 0.65 * k);
/** Wellenkrone am Strichende: Finger, die sich wie Gischt nach oben einrollen. k = Kraft */
function krone(c, w, u1, k, q, d = 1, alt = 0) {
  const col = tusche(alt), frisch = 1 - alt * 1.8, duenn = 1 - 0.72 * smooth(alt / 0.9), rumpf = 1 - smooth((alt - 0.25) / 0.4);
  const e = auf(w, u1), h = breite(u1) * d, wi = Math.sin(q * OM * 8) * 3 * k;
  at(c, e.x, e.y, Math.atan2(e.nx, -e.ny), 1, () => {
    const F = [[-0.74, 62, -46, 24], [-0.36, 92, -40, 24], [0.02, 108, -12, 23], [0.38, 86, 18, 23], [0.74, 56, 38, 23]];
    const finger = (plus, col) => F.forEach(([y, l, b, br], i) => { const L = l * (0.35 + 0.65 * k), B = b * (0.4 + 0.6 * k) + wi * (i % 2 ? 1 : -1), Y = y * h; zug(c, [[-40 - (30 + i * 37 % 64) * (1 - rumpf), Y * mix(0.62, 0.95, 1 - rumpf)], [L * 0.4, Y * 0.98 - B * 0.12], [L, Y + B * 0.15], [L * 0.9 + 4, Y + B]], br * duenn * mix(0.1, 1, rumpf) + plus, mix(3.6, 3, rumpf) * duenn + plus * 0.9, col); });
    if (frisch > 0.3) { c.save(); c.beginPath(); c.rect(-14, -300, 400, 600); c.clip(); finger(12, PAPIER); c.restore(); } c.fillStyle = col; c.save(); c.scale(1, Math.max(0.02, rumpf)); if (rumpf > 0.02) { c.beginPath(); c.moveTo(-30, -h * 0.9); c.lineTo(0, -h); c.quadraticCurveTo(26, -h * 0.9, 26, 0); c.quadraticCurveTo(26, h * 0.9, 0, h); c.lineTo(-30, h * 0.9); c.fill(); } c.restore(); finger(0, col); if (frisch <= 0.3) return;
    // Glanz läuft aus dem Strich ohne Absatz in die Finger
    for (const [i, br, dy, col2] of [[0, 7, -5, "#fffaf0"], [1, 4, -3, "#8d93ab"], [2, 4, -4, "#fffaf0"], [3, 4, -2, "#5d6378"]]) { const [y, l, b] = F[i], L = l * (0.35 + 0.65 * k), B = b * (0.4 + 0.6 * k), Y = y * h; faser(c, [[-64, Y * (i ? 0.8 : 1.02) + dy], [-10, Y * 0.95 + dy], [L * 0.55, Y - B * 0.06 + dy], [L * 0.84, Y + B * 0.28 + dy * 0.4]], br, col2); }
    faser(c, [[-56, 0.93 * h], [-10, 0.86 * h], [L4(k) * 0.5, 0.82 * h + 2], [L4(k) * 0.86, 0.8 * h + 14 * k + 4]], 7, "#ff7a3a");
    if (k > 0.05) for (const [x, y, r] of [[92, -64, 8], [64, -88, 6], [30, -74, 4.5], [84, 58, 9], [48, 70, 5], [112, 44, 5], [128, -52, 4]]) tropfen(c, x * (0.6 + 0.4 * k), y * (0.6 + 0.4 * k), r * k, Math.atan2(y, x) + Math.PI / 2 + Math.PI);
  });
}
/** Schlagschatten des Strichs auf dem Papier: weicher, je höher der Strich hängt */
function strichSchatten(c, w, u0, u1, a) {
  const i0 = Math.round(u0 * N), i1 = Math.round(u1 * N); if (i1 - i0 < 4) return;
  for (const [f, al] of [[1.25, 0.08], [0.9, 0.09], [0.55, 0.1]]) { c.beginPath(); for (const s of [1, -1]) for (let k = i0; k <= i1; k++) { const i = s > 0 ? k : i1 + i0 - k, p = w[i], h = clamp((G - p.y) / 560, 0, 1), sx = p.x + (p.x - SONNE[0]) * 0.16 * h, z = (i - i0) / (i1 - i0); c.lineTo(sx, G + 8 + 34 * h + s * f * (15 - 4 * h) * Math.sin(Math.PI * clamp(z, 0.02, 0.98)) ** 0.5); } c.closePath(); c.fillStyle = `rgba(74,38,48,${al * a})`; c.fill(); }
}

// ---------- Ablauf (eine Runde, 9 s, dazu zwei kurze Standbilder bei Treffer und Abwehr) ----------
const MAL1 = [0.6, 2.9], MAL2 = [5.3, 6.05], VOR = 146, VOR2 = 96, TB = 3.5, TA = TB + 1 / 3, HALT1 = 0.1, HALT2 = 1 / 15, PERIODE = RUNDE + HALT1 + HALT2;
const runde = t => ((t % PERIODE) + PERIODE) % PERIODE;
/** Filmzeit → Ablaufzeit: bei Treffer und Abwehr steht alles drei bzw. zwei Bilder lang */
const lauf = t => { let q = runde(t); if (q < TB) return q; q = Math.max(TB, q - HALT1); return q < TA ? q : Math.max(TA, q - HALT2); };
/** Sekunden seit Treffer und seit Abwehr, laufen im Standbild weiter */
const echt = t => ({ e1: runde(t) - TB + 1e-6, e2: runde(t) - TA - HALT1 + 1e-6 });
const malt1 = q => { const k = clamp((q - MAL1[0]) / (MAL1[1] - MAL1[0]), 0, 1); return 1.6 * k - 1.15 * k * k + 0.55 * k ** 3; };
const malt2 = q => { const k = clamp((q - MAL2[0]) / (MAL2[1] - MAL2[0]), 0, 1); return k * (1.3 - 0.3 * k); };
const zerfall = a => clamp((a - 1.9) / 5.5, 0, 1) ** 2.9;                  // a = Alter des Strichs: drei Sekunden fest, dann frisst sich die Lücke hoch
const grau = a => smooth((a - 2.9) / 3.7), weg0 = a => 1 - smooth((a - 6.5) / 0.9);
const wechsel = (q, a, b, d = 0.25) => smooth((q - a) / d) * (1 - smooth((q - b) / d));
const hermite = (a, va, b, vb, T0, z) => { const k = clamp(z / T0, 0, 1), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * a + (k3 - 2 * k2 + k) * T0 * va + (-2 * k3 + 3 * k2) * b + (k3 - k2) * T0 * vb; };
const buckel = (z, m, b) => Math.exp(-(((z - m) / b) ** 2));
const spitze1 = (() => { const e = NEU[N]; return [e.x - e.ny * VOR, e.y + e.nx * VOR]; })(), spitze2 = (() => { const e = ALT[N]; return [e.x - e.ny * VOR2, e.y + e.nx * VOR2]; })();
const KOPFBALL = [1140, 52], ABWEHR = [1510, 304], KONTAKT = 78;           // Ballmitte bei Kopfball und Abwehr, Abstand Kopfmitte zu Ballmitte
const TREFF = [-0.8, 0.6], BLOCK = [0.8, 0.6];                             // Richtung vom Ball zum Kopf
const SCHUSS = Math.atan2(ABWEHR[1] - KOPFBALL[1], ABWEHR[0] - KOPFBALL[0]);
const wurfbahn = (a, b, D, g, z) => a + ((b - a) / D - g * D / 2) * z + g * z * z / 2;
function ball(q) {
  const E = NEU[N], F = ALT[N], ux = -F.ny, boden = G - 26;
  if (q < MAL1[0]) return [275, boden - Math.abs(Math.sin((q + 0.05) * 7.2)) * 14 * (1 - q / 0.6)];
  if (q < MAL1[1]) { const u = malt1(q), p = auf(NEU, u), v = VOR * smooth(u * 4); return [p.x - p.ny * v, mix(boden, p.y + p.nx * v, smooth(u * 30))]; }
  // steigt im echten Bogen über die Spitze hinaus und fällt schon wieder, wenn Kalle kommt
  if (q < TB) { const z = q - MAL1[1], D = TB - MAL1[1]; return [hermite(spitze1[0], -E.ny * 370, KOPFBALL[0], 70, D, z), wurfbahn(spitze1[1], KOPFBALL[1], D, 720, z)]; }
  // Geschoss: fast gerade und flach aufs rechte Toreck
  if (q < TA) { const z = q - TB, D = TA - TB; return [mix(KOPFBALL[0], ABWEHR[0], z / D), wurfbahn(KOPFBALL[1], ABWEHR[1], D, 700, z)]; }
  // Abwehr: steil hoch, tropft einmal auf und liegt Nala schussbereit vor dem Fuß
  if (q < MAL2[0]) { const z = q - TA, D = 1.08, R = MAL2[0] - TA - D, x = mix(ABWEHR[0], ALT[0].x, eo(z / (D + R))); return z < D ? [x, wurfbahn(ABWEHR[1], boden, D, 1850, z)] : [x, wurfbahn(boden, boden, R, 1850, z - D)]; }
  if (q < MAL2[1]) { const u = malt2(q), p = auf(ALT, u), v = VOR2 * smooth(u * 3); return [p.x - p.ny * v, mix(boden, p.y + p.nx * v, smooth(u * 12))]; }
  const D = 1.5, z = q - MAL2[1], AUF = 540, R = 8.45 - MAL2[1] - D;
  if (z < D) { const v = -390, g = 2 * (boden - spitze2[1] - v * D) / (D * D); return [hermite(spitze2[0], ux * 540, AUF, -300, D, z), spitze2[1] + v * z + g * z * z / 2]; }
  if (z < D + R) return [mix(AUF, 302, (z - D) / R), wurfbahn(boden, boden, R, 900, z - D)];
  const y = q - 8.45, h = y < 0.36 ? 46 * Math.sin(Math.PI * y / 0.36) : Math.abs(Math.sin((y - 0.55 + 0.05) * 7.2)) * 14; return [mix(302, 275, smooth(y / 0.45)), boden - h];
}
const SOHLE = G + 19;
/** Hüpflauf: n Sprünge zu je dt Sekunden von x0 nach x1. Am Boden kurz stauchen, abdrücken, Zehen runter, beim Landen Zehen hoch */
function huepf(q, { t0, n, dt, x0, x1, H }) {
  const f = clamp((q - t0) / dt, 0, n), i = Math.min(n - 1, Math.floor(f)), r = f - i, am = 0.24;
  if (f <= 0) return { x: x0, h: 0, st: 1, fr: 0, hy: 0, lauf: 0 };
  if (f >= n) { const z = q - t0 - n * dt; return { x: x1, h: 0, st: 1 - 0.13 * buckel(z, 0.05, 0.05), fr: 0, hy: 0, lauf: 0 }; }
  if (r < am) { const k = Math.sin(Math.PI * r / am); return { x: mix(x0, x1, i / n), h: 0, st: 1 - 0.17 * k, fr: 0, hy: 0, lauf: 1 }; }
  const p = (r - am) / (1 - am), b = Math.sin(Math.PI * p); return { x: mix(x0, x1, (i + p) / n), h: H * 4 * p * (1 - p), st: 1 + 0.07 * b, fr: 0.62 * Math.sin(TAU * p) * (p < 0.5 ? 1 : 0.75), hy: -7 * Math.sin(Math.PI * clamp(p * 1.15 - 0.15, 0, 1)), lauf: 1 };
}
const KR = 0.1, XB = KOPFBALL[0] + TREFF[0] * KONTAKT - Math.sin(KR) * 73, YB = KOPFBALL[1] + TREFF[1] * KONTAKT + Math.cos(KR) * 73;   // Kalles Sohle beim Treffer
const LANDET = Math.sqrt((SOHLE - YB) / 550), XL = XB + 80 * LANDET, AB1 = 3.1, RITT = 1.1;
const LAUF_K = { t0: TB + LANDET + 0.42, n: 12, dt: 0.29, x0: XL, x1: 190, H: 36 };
const NR = 1572, NH = ABWEHR[1] + BLOCK[1] * KONTAKT, NX0 = 1252, NTOR = 1614;
const LAUF_N = [{ t0: 2.7, n: 3, dt: 0.25, x0: NX0, x1: NR, H: 38 }, { t0: 4.86, n: 1, dt: 0.3, x0: NTOR, x1: 1582, H: 30 }, { t0: 6.45, n: 5, dt: 0.29, x0: 1582, x1: NX0, H: 36 }];
/** Fahrt auf dem Strich: erst hocken, dann immer schneller */
const steig = z => 0.08 + 0.1 * z + 0.6 * (z / 2) ** 1.95;
const delle = q => q < 3.3 ? 9 * smooth((q - 1.08) / 0.06) * (1 - smooth((q - AB1) / 0.12)) + 9 * buckel(q, 1.18, 0.09) + 7 * buckel(q, AB1 - 0.06, 0.07) : 0;
/** Kalle: Sohle x, y, Neigung, Stauchung, Schussbein, wind = Fahrtwind im Stirnband (0..1) */
function kalle(q) {
  const o = { id: "kalle", x: 190, y: SOHLE, rot: 0, st: 1, kick: 0, dir: 1, mood: "", rutscht: false, u: 0, fr: 0, hy: 0, vor: 0, br: 1, wind: 0.12 };
  o.kick = smooth((q - 0.5) / 0.1) * (1 - smooth((q - 0.72) / 0.2));
  if (q < 0.6) { o.x = 190 - 26 * smooth(q / 0.3) * (1 - smooth((q - 0.36) / 0.22)); o.rot = -0.12 * wechsel(q, 0.12, 0.38, 0.12) + 0.1 * smooth((q - 0.42) / 0.16); o.st = 1 - 0.1 * buckel(q, 0.34, 0.08); o.y -= 9 * Math.sin(Math.PI * clamp(q / 0.22, 0, 1)); return o; }
  const oben = (u, tief = 0) => { const p = auf(NEU, u), h = breite(u) + 1 - tief; return [p.x + p.nx * h, p.y + p.ny * h, Math.atan2(p.nx, -p.ny)]; };
  if (q < RITT) { const z = (q - 0.6) / 0.5, [X, Y] = oben(steig(0)); o.x = mix(190, X, z); o.y = mix(SOHLE, Y, z) - 62 * Math.sin(Math.PI * z); o.rot = 0.1 + 0.16 * Math.sin(Math.PI * z) - 0.1 * z; o.st = 1 + 0.1 * Math.sin(Math.PI * z); o.fr = -0.3 * Math.sin(Math.PI * z); o.wind = 0.12 + 0.3 * z; return o; }
  if (q < AB1) {
    const z = q - RITT, u = steig(z), [X, Y, r] = oben(u, delle(q)), v = clamp((z - 0.2) / 1.2, 0, 1), hocke = smooth(z / 0.09) * (1 - smooth((z - 0.3) / 0.3)), sprung = smooth((z - 1.78) / 0.14) * (1 - smooth((z - 1.94) / 0.06)), feder = Math.sin((z - 0.3) * 15) * smooth((z - 0.35) / 0.2) * (1 - sprung);
    // hocken, dann schiebt der Körper nach vorn und federt über dem Schuh
    Object.assign(o, { x: X, y: Y, rot: r, st: 1 - 0.23 * hocke - 0.07 * v * (1 - sprung) + 0.055 * feder - 0.24 * sprung, vor: -0.16 * hocke + 0.26 * smooth(v * 1.3) + 0.05 * Math.sin((z - 0.3) * 7.5) * v, hy: 3 * feder, rutscht: true, u, mood: hocke > 0.4 && z < 0.4 ? "angry" : "happy", wind: 0.42 + 0.58 * v }); return o;
  }
  const [X, Y, r] = oben(steig(AB1 - RITT)), D = TB - AB1;
  if (q < TB) { // Absprung: streckt sich, holt mit dem Kopf nach hinten aus und schnappt auf den Punkt nach vorn
    const z = q - AB1, k = z / D, aus = smooth(k / 0.55), zu = smooth((k - 0.72) / 0.28); o.x = mix(X, XB, k); o.y = YB + (Y - YB) * (1 - k) ** 2; o.rot = mix(mix(r + 0.2, -0.62, aus), KR, zu * zu); o.st = 1 + 0.17 * buckel(k, 0.16, 0.2) + 0.06 * aus; o.fr = 0.75 * Math.sin(Math.PI * k); o.mood = "angry"; o.wind = 1 - 0.3 * k; return o; }
  const z = q - TB; o.mood = "happy";
  if (z < LANDET) { const nach = smooth(z / 0.12) * (1 - smooth((z - 0.14) / 0.4)); o.x = XB + 80 * z; o.y = YB + 550 * z * z; o.rot = KR * (1 - smooth(z / LANDET)) + 0.55 * nach; o.st = 1 - 0.2 * buckel(z, 0, 0.05) + 0.08 * smooth((z - 0.3) / 0.3); o.fr = -0.35 * smooth((z - 0.4) / 0.3) * (1 - smooth((z - 0.75) / 0.12)) + 0.5 * nach; o.wind = 0.3 + 0.5 * smooth(z / 0.6); o.auf = smooth((z - 0.2) / 0.5); return o; }
  // Landung federt aus, dann dreht er sich über vier Bilder und hüpft heim
  const l = z - LANDET, dreh = clamp((l - 0.25) / 0.14, 0, 1), heim = clamp((q - 8.5) / 0.14, 0, 1), ph = dreh < 1 ? dreh : heim > 0 && heim < 1 ? heim : 0; o.dir = dreh < 0.5 || heim >= 0.5 ? 1 : -1; o.br = ph > 0 ? Math.max(0.3, Math.abs(Math.cos(Math.PI * ph))) : 1;
  const g = huepf(q, LAUF_K); o.x = g.x; o.y -= g.h; o.st = g.st - 0.24 * buckel(l, 0.06, 0.07) + 0.07 * buckel(l, 0.2, 0.05); o.fr = g.fr; o.hy = g.hy; o.rot = -0.12 * g.lauf * smooth((q - LAUF_K.t0) / 0.2) * (1 - smooth((q - LAUF_K.t0 - 11.4 * 0.29) / 0.15));
  o.wind = 0.12 + 0.45 * g.lauf + 0.5 * buckel(l, 0.42, 0.14); o.mood = q < 6 ? "happy" : ""; return o;
}
/** Nala: x, y der Sohle, sonst wie Kalle */
function nala(q) {
  const o = { id: "nala", x: NX0, y: SOHLE, rot: 0, st: 1, kick: 0, dir: -1, mood: "", fr: 0, hy: 0, vor: 0, br: 1 }, g = huepf(q, LAUF_N[q < 4 ? 0 : q < 6 ? 1 : 2]);
  Object.assign(o, { x: g.x, st: g.st, fr: q < 4 ? -g.fr : g.fr, hy: g.hy, y: SOHLE - g.h }); o.rot = (q < 4 ? 0.1 : -0.12) * g.lauf;
  if (q > TROPF && q < TROPF + 0.4) { const z = (q - TROPF) / 0.4; o.y -= 17 * Math.sin(Math.PI * z); o.rot = 0.12 * Math.sin(Math.PI * z); }
  o.kick = smooth((q - 5.2) / 0.1) * (1 - smooth((q - 5.45) / 0.25)); o.st -= 0.1 * buckel(q, 5.17, 0.05);
  // Abwehr: tief in die Knie, steil hoch, Kopf holt aus; der Ball drückt sie Richtung Tor
  const t0 = LAUF_N[0].t0 + 0.75, SH = SOHLE - 73 - NH, D = TA - t0, vorher = q - t0;
  if (vorher >= 0 && q < TA) { const k = vorher / D; o.x = NR; o.y = SOHLE - SH * (1 - (1 - k) ** 2); o.st = 1 - 0.2 * buckel(vorher, 0.03, 0.05) + 0.14 * buckel(k, 0.4, 0.25); o.rot = 0.42 * Math.sin(Math.PI * clamp(k, 0, 1)) * (1 - k * 0.4); o.fr = 0.5 * Math.sin(Math.PI * k); o.mood = "angry"; }
  const z = q - TA, land = Math.sqrt(SH / 950);
  if (z >= 0 && q < 4.86) { const zurueck = 1 - Math.exp(-z * 9); o.x = mix(NR, NTOR, zurueck); o.mood = q > 4.4 ? "happy" : "angry";
    if (z < land) { o.y = SOHLE - SH + 950 * z * z; o.rot = 0.5 * smooth(z / 0.08) * (1 - smooth((z - 0.12) / 0.3)); o.st = 1 - 0.3 * buckel(z, 0, 0.07) + 0.1 * buckel(z, 0.17, 0.06); o.fr = -0.4 * smooth(z / 0.1) * (1 - smooth((z - 0.3) / 0.15)); }
    else { const l = z - land; o.y = SOHLE; o.st = 1 - 0.25 * buckel(l, 0.05, 0.06) + 0.05 * buckel(l, 0.17, 0.05); o.rot = 0; o.fr = 0; } }
  if (q > 2.9 && q < t0) o.mood = "angry"; if (q > 5.4 && q < 7) o.mood = "happy";
  return o;
}
/** Aufsetzer: Ort und Zeit, jeder hinterlässt kurz einen Tuschetupfer */
const TUPFER = [LAUF_K, ...LAUF_N].flatMap(l => Array.from({ length: l.n }, (_, i) => [l.t0 + (i + 1) * l.dt, mix(l.x0, l.x1, (i + 1) / l.n), Math.sign(l.x1 - l.x0)])).concat([[TB + LANDET, XL, 0], [TA + Math.sqrt((SOHLE - 73 - NH) / 950), NTOR, 0]]);
const TROPF = 2.2;                                                        // dann landet der Tropfen auf Nalas Wange

// ---------- Kulisse ----------
const nebel = (b, x, y, w, h) => { b.save(); b.translate(x, y); b.scale(1, h / w); const g = b.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, "rgba(249,242,224,.98)"); g.addColorStop(0.55, "rgba(249,242,224,.75)"); g.addColorStop(1, "rgba(249,242,224,0)"); b.fillStyle = g; b.beginPath(); b.arc(0, 0, w, 0, TAU); b.fill(); b.restore(); };
/** Weiche Kurve durch Punkte */
const kurve = (b, l) => { b.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) b.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); b.lineTo(...l[l.length - 1]); };
/** Felsnadel wie aus einem Rollbild: Schattenseite kühl, Sonnenseite warm, unten im Nebel verloren. li = Seite der Sonne */
function gipfel(b, x, w, h, y1, { dunkel, hell, rand, seed, li = 1, linie = 4, busch = 1 }) {
  const r = rng(seed), n = 11, prof = s => { const l = []; for (let k = 0; k <= n; k++) { const u = k / n, halb = w / 2 * (1 - u) ** 0.42 * (0.62 + 0.38 * (1 - u)); l.push([x + s * (halb + (k % 2 ? 0.045 : -0.03) * w * (1 - u) + r(-0.03, 0.03) * w), y1 - h * u + r(-0.02, 0.02) * h * (k < n)]); } return l; };
  const L = prof(-1), Rr = prof(1), P = c => { kurve(c, [...L, ...Rr.slice().reverse()]); c.closePath(); };
  b.beginPath(); P(b); b.fillStyle = lin(b, y1 - h, y1, [[0, `rgba(${dunkel},1)`], [0.5, `rgba(${dunkel},.94)`], [0.78, `rgba(${dunkel},.5)`], [1, `rgba(${dunkel},0)`]]); b.fill();
  inside(b, P, () => {
    // Sonnenseite
    const S = li > 0 ? Rr : L, gr = []; for (let k = 0; k <= 8; k++) gr.push([x + li * w * (0.02 + 0.09 * Math.sin(k * 1.9 + seed) * (1 - k / 9)), y1 - h * k / 8]);
    b.beginPath(); kurve(b, gr); [...S].reverse().forEach(([X, Y]) => b.lineTo(X + li * 9, Y)); b.closePath(); b.fillStyle = lin(b, y1 - h, y1, [[0, `rgba(${hell},1)`], [0.55, `rgba(${hell},.8)`], [0.92, `rgba(${hell},0)`]]); b.fill();
    // Felsfalten: Pinselzüge vom Grat nach unten
    for (let k = 0; k < 15; k++) { const X = x + r(-0.42, 0.42) * w, o = Math.abs(X - x) / (w / 2), Y = y1 - h * (1 - o) ** 0.6 * r(0.62, 0.95), l = h * r(0.16, 0.36), sch = (X - x) * li < 0; zug(b, [[X, Y], [X + (X - x) * 0.06, Y + l * 0.3], [X + (X - x) * 0.12 + r(-5, 5), Y + l * 0.7], [X + (X - x) * 0.22, Y + l]], r(5, 11) * w / 150, 1.5, sch ? "rgba(20,20,34,.2)" : "rgba(90,50,40,.17)"); }
  });
  // Kontur: Tusche auf der Schattenseite, Kantenlicht zur Sonne hin; beide verlieren sich im Nebel
  const kante = (S, br, col) => { for (let k = 3; k < S.length - 1; k++) { b.beginPath(); b.moveTo((S[k - 1][0] + S[k][0]) / 2, (S[k - 1][1] + S[k][1]) / 2); b.quadraticCurveTo(S[k][0], S[k][1], (S[k][0] + S[k + 1][0]) / 2, (S[k][1] + S[k + 1][1]) / 2); b.globalAlpha = clamp((k - 2) / 4, 0, 1); strich(b, br * (0.7 + 0.5 * (k / n)), col); } b.globalAlpha = 1; };
  kante(li > 0 ? L : Rr, linie, `rgb(${dunkel.split(",").map(v => Math.round(v * 0.5))})`); kante(li > 0 ? Rr : L, linie + 1, rand);
  // Kiefern auf Kuppe und Absätzen
  if (busch) { b.fillStyle = `rgb(${dunkel.split(",").map(v => Math.round(v * 0.45))})`; for (let k = 0; k < 9; k++) { const S = k % 2 ? L : Rr, e = S[3 + k % 6], p = k < 4 ? [x + (k - 1.5) * w * 0.06, y1 - h + 7 + Math.abs(k - 1.5) * 4] : [mix(e[0], x, 0.2), e[1]], q = w * r(0.035, 0.06); b.beginPath(); b.ellipse(p[0], p[1] - q * 0.4, q * 1.5, q * 0.75, 0, 0, TAU); b.ellipse(p[0] + q * 0.5, p[1] - q * 1.1, q, q * 0.6, 0, 0, TAU); b.fill(); } }
}
function pagode(b, x, y, sc) {
  at(b, x, y, 0, sc, () => {
    for (const [dy, w, h] of [[0, 62, 26], [-40, 48, 22], [-74, 34, 18]]) {
      shape(b, box(-w / 2, dy - h, w, h, 2), "#8f2a1e", T, 4); b.fillStyle = "#ffd36b"; b.fillRect(-w * 0.28, dy - h + 7, w * 0.2, h - 9); b.fillRect(w * 0.08, dy - h + 7, w * 0.2, h - 9);
      shape(b, c => { c.moveTo(-w * 0.95, dy - h - 1); c.quadraticCurveTo(-w * 0.5, dy - h - 3, -w * 0.32, dy - h - 17); c.lineTo(w * 0.32, dy - h - 17); c.quadraticCurveTo(w * 0.5, dy - h - 3, w * 0.95, dy - h - 1); c.quadraticCurveTo(0, dy - h + 7, -w * 0.95, dy - h - 1); c.closePath(); }, "#2b2a36", T, 4);
      b.beginPath(); b.moveTo(w * 0.32, dy - h - 16); b.quadraticCurveTo(w * 0.5, dy - h - 4, w * 0.92, dy - h - 2); strich(b, 3, LICHT);
    }
    b.beginPath(); b.moveTo(0, -108); b.lineTo(0, -130); strich(b, 5, T); b.fillStyle = ROT; b.beginPath(); b.arc(0, -132, 5, 0, TAU); b.fill();
  });
}
const STAMM = [[[[374, 341], [352, 236], [462, 214], [386, 84]], 54, 24], [[[388, 100], [372, 40], [330, 30], [296, 4]], 24, 8], [[[392, 120], [408, 46], [452, 20], [448, -30]], 21, 7], [[[386, 256], [306, 226], [300, 110], [238, 66]], 25, 7], [[[416, 186], [476, 166], [500, 96], [556, 64]], 22, 6], [[[404, 140], [430, 110], [396, 60], [404, 30]], 12, 5]];
function stamm(b, schatten) {
  const f = schatten ? "#000" : T; STAMM.forEach(([p, a, e], i) => { zug(b, p, a, e, f); if (i) { b.fillStyle = f; b.beginPath(); b.arc(...p[0], a / 2 - 1, 0, TAU); b.fill(); } });
  for (const [X, br] of [[288, 20], [326, 22], [436, 22], [478, 15]]) zug(b, [[372 + (X - 372) * 0.15, 322], [mix(372, X, 0.4), 326], [mix(372, X, 0.7), 344], [X, 341]], br, 3, f);
  if (schatten) return;
  // Rinde: kühler Glanz links, Sonnenkante rechts
  for (const [o, a, e, col] of [[-13, 7, 3, KUEHL], [-4, 4, 2, "#3d4152"], [5, 4, 2, "#3d4152"]]) zug(b, [[374 + o * 0.9, 322], [354 + o, 240], [460 + o, 212], [390 + o * 0.6, 100]], a, e, col);
  zug(b, [[395, 322], [376, 244], [480, 212], [398, 92]], 8, 3, LICHT); zug(b, [[452, 182], [490, 160], [510, 96], [556, 69]], 5, 2, LICHT); zug(b, [[409, 78], [424, 46], [458, 22], [451, -26]], 4, 2, LICHT);
  for (const [x, y, r] of [[374, 276, 8], [402, 214, 7]]) { b.beginPath(); b.ellipse(x, y, r, r * 1.3, 0.4, 0, TAU); strich(b, 3, KUEHL); }
}
// Blütenpolster: x, y, halbe Breite, halbe Höhe, Anzahl
const POLSTER = [[236, 54, 64, 30, 15], [298, -10, 76, 34, 19], [446, -44, 78, 34, 19], [556, 48, 62, 30, 15], [400, 26, 58, 24, 12]];
const BLUETEN = (() => { const r = rng(77), l = []; POLSTER.forEach(([x, y, w, h, n], p) => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / n); l.push({ x: x + Math.cos(a) * d * w + r(-5, 5), y: y + Math.sin(a) * d * h + r(-4, 4), r: r(13, 19), a: r(0, TAU), f: i % 3, z: r(), p }); } }); return l.sort((a, b) => a.y - b.y); })();
const bluehtAuf = (q, b) => 0.3 + 0.7 * K.back(clamp((q - 0.95 - (b.x - 180) / 400 * 1.05 - b.z * 0.15) / 0.45, 0, 1)) * (1 - smooth((q - 6.7 - b.z * 1.5) / 0.6));
function blueten(c, q) {
  POLSTER.forEach(([x, y, w, h], i) => { const k = clamp((bluehtAuf(q, { x, z: 0.5 }) - 0.3) / 0.7, 0, 1); if (k > 0) { K.glow(c, x, y, w * 1.9 * k, "255,120,80", 0.34, 0.62); } });
  const S = BLUETEN.map(b => ({ ...b, s: Math.max(0.05, bluehtAuf(q, b)) * b.r }));
  c.fillStyle = "#6f1712"; c.beginPath(); for (const b of S) for (let k = 0; k < 5; k++) { const a = b.a + k * TAU / 5, X = b.x + Math.cos(a) * b.s * 0.56, Y = b.y + Math.sin(a) * b.s * 0.56; c.moveTo(X + b.s * 0.5 + 2.6, Y); c.arc(X, Y, b.s * 0.5 + 2.6, 0, TAU); } c.fill();
  for (const f of [0, 1, 2]) { c.fillStyle = [ROT, "#ff6a48", "#ffb595"][f]; c.beginPath(); for (const b of S) if (b.f === f) for (let k = 0; k < 5; k++) { const a = b.a + k * TAU / 5, X = b.x + Math.cos(a) * b.s * 0.56, Y = b.y + Math.sin(a) * b.s * 0.56; c.moveTo(X + b.s * 0.5, Y); c.arc(X, Y, b.s * 0.5, 0, TAU); } c.fill(); }
  c.fillStyle = "#fff3cf"; c.beginPath(); for (const b of S) if (b.s > 8) { c.moveTo(b.x + b.s * 0.24, b.y); c.arc(b.x, b.y, b.s * 0.24, 0, TAU); } c.fill();
}
/** Blütenblätter im Wind, geboren während der Baum blüht */
function flugblaetter(c, q) {
  for (let i = 0; i < 30; i++) { const [a, b] = streu(i + 3), z = (q - 2 - a * 4.6) / 2.4; if (z <= 0 || z >= 1) continue; const p = POLSTER[i % 5], x = p[0] + (b - 0.5) * 110 + z * (210 + a * 330), y = p[1] + 20 + z * z * 250 + Math.sin(z * 9 + i) * 24, s = 6 + b * 5;
    at(c, x, y, z * 7 + i, 1, () => { c.globalAlpha = Math.min(1, z * 8, (1 - z) * 4); shape(c, k => { k.moveTo(-s, 0); k.quadraticCurveTo(0, -s * 0.95, s, 0); k.quadraticCurveTo(0, s * 0.95, -s, 0); k.closePath(); }, i % 3 ? "#ff6a48" : "#ffb595", "#6f1712", 2.4); }, 1); }
}
// ---------- Frosch, Tintenfass ----------
// Er kommt vom Baum und tapst quer hinüber zur Sonne: vier ganze Abdrücke, jeder blasser, alle unter der Anzeige
const TAPSER = [[668, 28, 1.3, "#1b1a21"], [736, 64, 1.75, "#37353d"], [804, 32, 1.45, "#625e5d"], [870, 66, 1.7, "#8a8076"]];
/** Froschfuß: drei Zehen mit runden Kuppen */
const fuss = (c, x, y, rot, sc, col = T) => at(c, x, y, rot, sc, () => {
  const Z = [[-1.05, 30], [-0.38, 39], [0.28, 40], [0.95, 32]].map(([a, l]) => [Math.sin(a) * l, 6 - Math.cos(a) * l]);
  c.fillStyle = c.strokeStyle = col; c.lineWidth = 4.6; c.lineCap = "round";
  for (const [X, Y] of Z) { c.beginPath(); c.moveTo(0, 8); c.lineTo(X, Y); c.stroke(); c.beginPath(); c.arc(X, Y, 6, 0, TAU); c.fill(); }
  c.beginPath(); c.moveTo(-3, 16); Z.forEach(([X, Y], i) => { const a = X * 0.72, b = 6 + (Y - 6) * 0.72; if (i) c.quadraticCurveTo((Z[i - 1][0] + X) * 0.23, 6 + (Z[i - 1][1] + Y - 12) * 0.23, a, b); else c.lineTo(a, b); }); c.lineTo(4, 16); c.fill(); c.beginPath(); c.ellipse(0, 15, 8, 12, 0, 0, TAU); c.fill();
});
const GLAS = c => { c.moveTo(88, 150); c.lineTo(88, 170); c.bezierCurveTo(30, 182, 22, 214, 24, 250); c.lineTo(32, 312); c.quadraticCurveTo(36, 338, 62, 338); c.lineTo(222, 338); c.quadraticCurveTo(248, 338, 252, 312); c.lineTo(260, 250); c.bezierCurveTo(262, 214, 254, 182, 196, 170); c.lineTo(196, 150); c.closePath(); };
function tintenfass(b, schatten) {
  if (schatten) { b.beginPath(); GLAS(b); b.rect(72, 118, 138, 40); b.fill(); return; }
  // Lache am Fuß
  b.fillStyle = T; b.beginPath(); b.moveTo(10, 340); b.bezierCurveTo(40, 326, 240, 326, 282, 338); b.bezierCurveTo(318, 346, 262, 352, 236, 350); b.bezierCurveTo(212, 362, 176, 348, 150, 352); b.bezierCurveTo(100, 360, 60, 350, 10, 340); b.fill(); b.fillStyle = "#fffaf0"; b.beginPath(); b.ellipse(250, 341, 14, 2.6, 0.06, 0, TAU); b.fill();
  shape(b, GLAS, lin(b, 150, 338, [[0, "#f3ecdb"], [1, "#cfc9c0"]]), T, 8);
  inside(b, GLAS, () => {
    b.fillStyle = lin(b, 208, 338, [[0, "#34364a"], [0.4, "#1e1e29"], [1, "#101016"]]); b.fillRect(10, 210, 270, 140); b.fillStyle = "#62687f"; b.beginPath(); b.ellipse(142, 210, 124, 12, 0, 0, TAU); b.fill(); b.fillStyle = "#23232f"; b.beginPath(); b.ellipse(142, 213, 116, 9, 0, 0, TAU); b.fill();
    // Fenster- und Sonnenlicht im Glas
    b.fillStyle = "rgba(255,250,240,.92)"; b.beginPath(); b.roundRect(41, 214, 12, 72, 6); b.roundRect(42, 296, 11, 14, 6); b.fill(); b.fillStyle = "rgba(255,250,240,.35)"; b.beginPath(); b.roundRect(60, 218, 6, 58, 3); b.fill();
    b.beginPath(); b.moveTo(250, 206); b.quadraticCurveTo(254, 230, 252, 254); b.lineTo(244, 312); b.quadraticCurveTo(240, 330, 224, 331); strich(b, 10, "#ff8a48"); b.beginPath(); b.moveTo(250, 214); b.lineTo(247, 280); strich(b, 4, "#ffdcae");
    b.beginPath(); b.moveTo(196, 176); b.bezierCurveTo(236, 184, 250, 200, 252, 214); strich(b, 8, "#ffdcae");
  });
  shape(b, box(72, 122, 140, 34, 10), linX(b, 72, 212, [[0, "#d9d2c5"], [0.5, "#fbf2dc"], [0.8, "#ffd3a0"], [1, "#ff9a5a"]]), T, 7); b.beginPath(); b.moveTo(80, 146); b.lineTo(204, 146); strich(b, 4, "rgba(60,50,60,.3)");
  // Etikett mit gemaltem Strich
  shape(b, box(82, 230, 122, 78, 7), PAPIER, T, 5); b.fillStyle = "rgba(90,70,70,.16)"; b.fillRect(85, 292, 116, 13); zug(b, [[98, 286], [128, 232], [150, 312], [190, 250]], 5, 17, ROT);
  // Tinte läuft über den Rand
  b.fillStyle = T; b.beginPath(); b.moveTo(80, 128); b.quadraticCurveTo(100, 110, 142, 112); b.quadraticCurveTo(184, 110, 204, 128); b.lineTo(204, 150); b.quadraticCurveTo(202, 196, 192, 198); b.quadraticCurveTo(182, 196, 184, 152); b.quadraticCurveTo(178, 140, 172, 148); b.quadraticCurveTo(168, 176, 160, 150); b.lineTo(156, 134); b.lineTo(104, 134); b.quadraticCurveTo(96, 166, 88, 134); b.fill();
  zug(b, [[196, 134], [200, 150], [198, 172], [193, 188]], 5, 2, "#8a90a8");
}
/** Jemand wohnt in der Tinte: schaut heraus, taucht ab, wenn es laut wird */
function kaulquappe(c, q, b) {
  const h = Math.max(wechsel(q, 0.9, 3.45, 0.3), wechsel(q, 4.6, 7.6, 0.3), q > 8.5 ? smooth((q - 8.5) / 0.3) : 1 - smooth((q - 0.1) / 0.2)); if (h < 0.02) return;
  c.save(); c.beginPath(); c.rect(60, 0, 170, 121); c.clip(); at(c, 142, 128 - 44 * h + Math.sin(q * OM * 6) * 1.5, 0, 1, () => { shape(c, c2 => { c2.moveTo(-37, 60); c2.bezierCurveTo(-44, -30, 44, -30, 37, 60); c2.closePath(); }, T, T, 4); c.beginPath(); c.arc(0, 16, 30, -1.1, -0.35); strich(c, 4, LICHT); const a = Math.atan2(b[1] - 90, b[0] - 142); for (const s of [-1, 1]) { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(s * 14, 9, 11, 0, TAU); c.fill(); c.fillStyle = T; c.beginPath(); c.arc(s * 14 + Math.cos(a) * 4.5, 9 + Math.sin(a) * 4.5, 5.5, 0, TAU); c.fill(); } }); c.restore();
}
function frosch(c, q, b) {
  const [sx, sy, r] = SONNE, phi = 1.52, R = a => [sx + Math.sin(a) * r, sy - Math.cos(a) * r], at0 = Math.sin(q * OM * 3) * 1.5, z = clamp((q - TB) / 0.6, 0, 1), patsch = smooth((q - TB - 0.56) / 0.1) * (1 - smooth((q - TB - 0.95) / 0.3)), hoch = 62 * Math.sin(Math.PI * z), st = 1 - 0.16 * wechsel(q, TB - 0.3, TB, 0.12) - 0.2 * Math.exp(-(((q - TB - 0.66) / 0.07) ** 2)) + 0.1 * Math.sin(Math.PI * z);
  const [x, y] = R(phi), fell = "#e4decf", dunkel = "#a9a6a6";
  // beim Landen patscht er einen frischen Abdruck auf die Sonne, der langsam verblasst
  const druck = q > TB + 0.66 ? 1 - smooth((q - TB - 1.4) / 3) : 0; if (druck > 0) { c.globalAlpha = druck; fuss(c, x + 4 - 84, y + 20, -1.62, 1, "#7d120f"); c.globalAlpha = 1; }
  for (const s of [-1, 1]) { const w = phi + s * 0.29, [X, Y] = R(w); fuss(c, X + hoch * 0.25, Y + 4 - hoch * (z > 0 ? 0.85 : 0), w + s * 1.2, 0.8); }
  at(c, x + 4 + hoch * 0.25, y + 4 - hoch, 0.3, 0.92, () => {
    const wi = Math.sin(q * OM * 7) * 0.14 - 0.5 * Math.sin(Math.PI * z); c.beginPath(); c.moveTo(28, -40); c.quadraticCurveTo(62, -34, 70, -66); strich(c, 25, T); strich(c, 13, fell); fuss(c, 72, -80, 0.35 + wi, 0.86);
    for (const s of [-1, 1]) shape(c, ell(s * 41, -11, 27, 20, s * 0.5), dunkel, T, 6);
    const K0 = c2 => { c2.moveTo(-40, -6); c2.bezierCurveTo(-46, -58, -30, -78 + at0, 0, -78 + at0); c2.bezierCurveTo(30, -78 + at0, 46, -58, 40, -6); c2.quadraticCurveTo(0, 12, -40, -6); c2.closePath(); };
    shape(c, K0, fell, T, 6); inside(c, K0, () => { c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(2, -20, 26, 22, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(80,76,96,.28)"; c.beginPath(); c.ellipse(38, -30, 18, 46, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-36, -4); c.bezierCurveTo(-42, -50, -28, -70, -10, -74); strich(c, 7, LICHT); });
    const hx = mix(-10, -76, patsch), hy = mix(14, 40, patsch); c.beginPath(); c.moveTo(-22, -34); c.quadraticCurveTo(mix(-24, -52, patsch), mix(-12, -26, patsch), hx - 2 + 10 * patsch, hy - 6); strich(c, 23, T); strich(c, 11, fell); fuss(c, hx, hy, mix(Math.PI - 0.1, 4.36, patsch), 0.8);
    const schau = Math.atan2(b[1] - (y - 74), b[0] - x) - 0.1;
    at(c, -4, -74 + at0, -0.26 + 0.14 * Math.sin(q * OM * 2), 1, () => {
      const kf = ell(0, 0, 47, 31); shape(c, kf, fell, T, 6); inside(c, kf, () => { c.fillStyle = "rgba(80,76,96,.24)"; c.beginPath(); c.ellipse(16, 26, 50, 18, -0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 0, 42, 26, 0, 2.2, 3.6); strich(c, 6, LICHT); });
      c.fillStyle = dunkel; for (const [X, Y, w] of [[10, -20, 6], [-6, -23, 4], [26, -13, 4]]) { c.beginPath(); c.arc(X, Y, w, 0, TAU); c.fill(); }
      for (const s of [-1, 1]) { const X = s * 24 - 2; shape(c, ell(X, -26, 17), "#fffaf0", T, 6); c.fillStyle = T; c.beginPath(); c.arc(X + Math.cos(schau) * 7, -26 + Math.sin(schau) * 7, 8.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(X + Math.cos(schau) * 7 + 3, -29 + Math.sin(schau) * 7, 3, 0, TAU); c.fill(); }
      c.fillStyle = "rgba(226,58,34,.8)"; c.beginPath(); c.ellipse(-34, 6, 7, 5, 0, 0, TAU); c.ellipse(28, 6, 8, 5, 0, 0, TAU); c.fill();
      if (z > 0 && z < 1) shape(c, ell(-3, 13, 12, 11), "#7c1a14", T, 5); else { c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(-4, 24, 20, 3); strich(c, 5, T); }
    });
  }, 0.92 * st);
}
// ---------- Reiher malt sich sein zweites Bein ----------
const RUMPF = c => { c.moveTo(1498, 98); c.bezierCurveTo(1512, 44, 1592, 44, 1644, 82); c.quadraticCurveTo(1694, 112, 1732, 160); c.quadraticCurveTo(1656, 164, 1612, 162); c.bezierCurveTo(1540, 170, 1494, 146, 1498, 98); c.closePath(); };
function reiherSteht(b, schatten) {
  const col = schatten ? "#000" : T;
  zug(b, [[1596, 140], [1602, 180], [1592, 226], [1594, 316]], 17, 11, col); b.fillStyle = col; b.beginPath(); b.arc(1596, 232, 12, 0, TAU); b.fill(); for (const [X, Y] of [[1640, 322], [1552, 322], [1606, 330]]) zug(b, [[1594, 312], [mix(1594, X, 0.4), 313], [mix(1594, X, 0.7), Y - 3], [X, Y]], 10, 4, col);
  if (schatten) { b.beginPath(); RUMPF(b); b.fill(); zug(b, [[1530, 110], [1470, 60], [1520, 0], [1450, 6]], 46, 40, col); zug(b, [[1450, 6], [1410, 20], [1410, 60], [1420, 90]], 40, 50, col); zug(b, [[1560, 100], [1520, 200], [1515, 230], [1528, 300]], 20, 10, col); return; }
  zug(b, [[1589, 160], [1595, 186], [1587, 226], [1589, 300]], 4, 2.5, LICHT);
}
function reiherRumpf(b) {
  shape(b, RUMPF, "#fffaf0", T, 7);
  inside(b, RUMPF, () => { b.fillStyle = "#c9c5c6"; b.beginPath(); b.ellipse(1590, 168, 112, 34, 0.1, 0, TAU); b.fill(); b.beginPath(); b.moveTo(1503, 110); b.bezierCurveTo(1510, 54, 1588, 50, 1640, 86); strich(b, 8, "#ffc48c"); for (let k = 0; k < 4; k++) { b.beginPath(); b.arc(1524 + k * 20, 128 + k * 4, 11, 0.2, 2.6); strich(b, 3, "#a5a1a6"); } });
  // Flügel aus drei Reihen Federn
  const F = c => { c.moveTo(1552, 86); c.bezierCurveTo(1598, 58, 1664, 86, 1764, 184); c.quadraticCurveTo(1694, 170, 1652, 160); c.bezierCurveTo(1590, 156, 1552, 130, 1552, 86); c.closePath(); };
  shape(b, F, "#8b8d9b", T, 6); inside(b, F, () => { b.fillStyle = "#b7b8c1"; b.beginPath(); b.ellipse(1588, 84, 44, 24, 0.4, 0, TAU); b.fill(); for (const [n, x0, y0, dx, dy, l, a] of [[5, 1566, 98, 21, 7, 26, 0.75], [5, 1590, 124, 21, 7, 32, 0.65]]) for (let k = 0; k < n; k++) at(b, x0 + k * dx, y0 + k * dy, a, 1, () => { b.beginPath(); b.moveTo(0, -8); b.quadraticCurveTo(l, -8, l, 0); b.quadraticCurveTo(l, 8, 0, 8); strich(b, 3.5, "#4b4d5c"); }); });
  for (const [a, e, w] of [[[1604, 142], [1742, 180], 17], [[1622, 120], [1756, 178], 14], [[1640, 104], [1750, 168], 10]]) zug(b, [a, [mix(a[0], e[0], 0.35), a[1] + 2], [mix(a[0], e[0], 0.7), mix(a[1], e[1], 0.5)], e], 6, w * 0.35, T);
  b.beginPath(); b.moveTo(1560, 82); b.bezierCurveTo(1602, 64, 1654, 84, 1712, 136); strich(b, 4, "#ffd9ae");
}
const BEIN = [[1512, 228], [1528, 296], [1492, 308], [1528, 298], [1516, 324], [1528, 298], [1556, 314]], BL = (() => { const l = [0]; for (let i = 1; i < BEIN.length; i++) l.push(l[i - 1] + Math.hypot(BEIN[i][0] - BEIN[i - 1][0], BEIN[i][1] - BEIN[i - 1][1]) * (i === 3 || i === 5 ? 0.4 : 1)); return l; })();
function reiherMalt(c, q, b) {
  const soll = clamp((q - 0.4) / 4.8, 0, 1), L = BL[BL.length - 1] * soll, aus = 1 - smooth((q - 7.2) / 0.9), hoch = Math.max(wechsel(q, 2.85, 4.2, 0.35), wechsel(q, 5.4, 8.2, 0.5));
  // Oberschenkel fertig, der Rest als Vorzeichnung gepunktet, darüber wächst der rote Strich
  const oben = k => { k.moveTo(1558, 150); k.quadraticCurveTo(1540, 192, 1512, 226); }; c.beginPath(); oben(c); strich(c, 21, "#fdf1d8"); c.beginPath(); BEIN.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 15, "rgba(253,241,216,.6)");
  c.save(); c.setLineDash([1, 13]); c.beginPath(); BEIN.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 5, "#9b8f86"); c.restore();
  c.beginPath(); oben(c); strich(c, 13, ROT); c.fillStyle = ROT; c.beginPath(); c.arc(1512, 228, 11, 0, TAU); c.fill();
  let tip = BEIN[0]; c.globalAlpha = aus; c.beginPath(); c.moveTo(...BEIN[0]); for (let i = 1; i < BEIN.length; i++) { const k = clamp((L - BL[i - 1]) / (BL[i] - BL[i - 1]), 0, 1); if (k <= 0) break; tip = [mix(BEIN[i - 1][0], BEIN[i][0], k), mix(BEIN[i - 1][1], BEIN[i][1], k)]; c.lineTo(...tip); } strich(c, 9, ROT); c.globalAlpha = 1;
  if (q > 5.25) tip = [mix(BEIN[6][0], BEIN[0][0], smooth((q - 5.3) / 2.4)), mix(BEIN[6][1], BEIN[0][1], smooth((q - 5.3) / 2.4))];
  const kr = hoch < 0.3 && q < 5.25 ? Math.sin(q * 22) * 2.2 * smooth((q - 0.5) / 0.3) : 0, hx = mix(tip[0] - 95 + kr, 1446, hoch), hy = mix(tip[1] - 141, 14, hoch), rot = -0.42 * hoch;
  // Hals schwingt mit dem Kopf
  const hals = () => { c.beginPath(); c.moveTo(1524, 98); c.bezierCurveTo(1470, 84, hx + 106, hy - 74, hx + 46, hy - 92); c.bezierCurveTo(hx - 6, hy - 102, hx - 22, hy - 54, hx - 4, hy - 12); };
  hals(); strich(c, 42, T); hals(); strich(c, 29, "#fffaf0"); c.save(); hals(); c.lineCap = "butt"; c.restore();
  c.beginPath(); c.moveTo(1500, 96); c.bezierCurveTo(1466, 80, hx + 92, hy - 66, hx + 44, hy - 82); strich(c, 6, "#cfcacb"); c.beginPath(); c.moveTo(hx + 40, hy - 103); c.bezierCurveTo(hx - 4, hy - 108, hx - 28, hy - 60, hx - 14, hy - 20); strich(c, 5, "#ffc48c");
  c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(1532, 98, 24, 13, 0.25, 0, TAU); c.fill();
  at(c, hx, hy, rot, 1, () => {
    zug(c, [[-12, -18], [-36, -26], [-48, -46], [-66, -44]], 13, 3); zug(c, [[-14, -10], [-40, -12], [-54, -24], [-72, -18]], 10, 3);
    at(c, 41, 72, 0.9, 1.22, () => { shape(c, box(-54, -9, 94, 18, 3), ROT, T, 5); c.fillStyle = "#ff8a68"; c.fillRect(-50, -6, 86, 5); shape(c, box(-66, -9, 15, 18, 4), "#ffd36b", T, 5); shape(c, poly([[40, -9], [66, 0], [40, 9]]), "#f3e3c2", T, 5); c.fillStyle = ROT; c.beginPath(); c.moveTo(56, -5); c.lineTo(69, 0); c.lineTo(56, 5); c.fill(); });
    shape(c, poly([[14, -14], [74, 68], [62, 74], [-2, 16]]), "#e9a23b", T, 5); c.beginPath(); c.moveTo(8, 4); c.lineTo(66, 68); strich(c, 3, T);
    shape(c, ell(0, 0, 27, 24, 0.55), "#fffaf0", T, 6); c.beginPath(); c.ellipse(0, 0, 21, 18, 0.55, 2.4, 3.8); strich(c, 5, "#ffc48c");
    const s = hoch > 0.5 ? Math.atan2(b[1] - hy, b[0] - hx) - rot : 1; c.fillStyle = T; c.beginPath(); c.arc(4 + Math.cos(s) * 2.5, -3 + Math.sin(s) * 2.5, 7.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(6 + Math.cos(s) * 2, -6 + Math.sin(s) * 2, 2.6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-8, -15 - 4 * hoch); c.lineTo(12, -13 - 5 * hoch); strich(c, 4, T);
  });
}
// ---------- See: Katze angelt, der Koi springt ihr davon ----------
const KOI = [1.95, 3.1];
function katzenboot(c, q, b) {
  const wk = Math.sin(q * OM * 3) * 0.03 + 0.12 * Math.sin((q - KOI[0]) * 9) * Math.exp(-Math.max(0, q - KOI[0]) * 1.4) * (q > KOI[0]), y = 296 + Math.sin(q * OM * 3 + 1) * 2, zieht = wechsel(q, 1.5, 2.1, 0.2);
  c.fillStyle = "rgba(40,16,22,.42)"; for (const [d, w] of [[10, 74], [17, 54], [24, 32]]) { c.beginPath(); c.ellipse(1014 + Math.sin(q * OM * 4 + d) * 3, y + d, w, 3.2, 0, 0, TAU); c.fill(); }
  at(c, 1012, y, wk, 1, () => {
    // Katze: rundlich, schwarzer Rücken, Sonnenkante rechts, roter Schal
    c.beginPath(); c.moveTo(-34, -8); c.bezierCurveTo(-66, -10, -60, -46 + Math.sin(q * OM * 6) * 5, -46, -52); strich(c, 11, T);
    shape(c, ell(-10, -20, 25, 28), "#2a2934", T, 5); at(c, -4, -54, 0.05 + 0.22 * Math.sin(clamp((q - KOI[0]) / 1.2, 0, 1) * Math.PI) * -1, 1, () => { const kf = k => { k.moveTo(-24, 2); k.lineTo(-23, -32); k.lineTo(-7, -19); k.lineTo(9, -19); k.lineTo(24, -32); k.lineTo(26, 2); k.bezierCurveTo(24, 26, -22, 26, -24, 2); k.closePath(); }; shape(c, kf, "#2a2934", T, 5); inside(c, kf, () => { c.beginPath(); c.moveTo(22, -26); c.lineTo(24, 2); c.quadraticCurveTo(20, 18, 6, 20); strich(c, 6, LICHT); }); const staunt = wechsel(q, KOI[0], KOI[1] + 0.4, 0.15); for (const s of [-1, 1]) { c.fillStyle = "#ffe9a8"; c.beginPath(); c.ellipse(3 + s * 10, -2, 6.5 + staunt * 1.5, 6 + staunt * 2.5, 0, 0, TAU); c.fill(); c.fillStyle = T; c.beginPath(); c.arc(5 + s * 10, -2 - staunt * 3, 3.4, 0, TAU); c.fill(); } });
    c.beginPath(); c.moveTo(-26, -34); c.quadraticCurveTo(-4, -24, 16, -33); strich(c, 9, ROT); zug(c, [[-22, -32], [-34, -26], [-40, -30], [-50 , -22 + Math.sin(q * OM * 9) * 3]], 9, 5, ROT);
    shape(c, k => { k.moveTo(-84, -20); k.quadraticCurveTo(-60, -4, 0, -4); k.quadraticCurveTo(54, -4, 82, -24); k.quadraticCurveTo(66, 14, 40, 15); k.lineTo(-44, 15); k.quadraticCurveTo(-70, 12, -84, -20); k.closePath(); }, "#3a2a2c", T, 6); c.beginPath(); c.moveTo(-62, -3); c.quadraticCurveTo(0, 7, 66, -5); strich(c, 4, "#a5452c"); c.beginPath(); c.moveTo(80, -20); c.quadraticCurveTo(68, 8, 42, 11); strich(c, 4, LICHT);
    // Angel
    const bg = 26 * zieht, ex = 124, ey = -72 + bg; c.beginPath(); c.moveTo(12, -22); c.quadraticCurveTo(70, -66, ex, ey); strich(c, 5, T); c.beginPath(); c.moveTo(ex, ey); c.quadraticCurveTo(ex + 6, -30, ex + 10, 8); strich(c, 2.2, "#3a3038"); if (q < KOI[0] || q > 4) { c.fillStyle = ROT; c.beginPath(); c.arc(ex + 10, 8 + Math.sin(q * OM * 5) * 2 + zieht * 6, 6, 0, TAU); c.fill(); strich(c, 2.5, T); }
  });
}
function koi(c, q) {
  const z = (q - KOI[0]) / (KOI[1] - KOI[0]), X = k => mix(1146, 1252, k), Y = k => 312 - 118 * 4 * k * (1 - k);
  for (const [t0, x] of [[KOI[0], 1146], [KOI[1], 1252]]) { const a = (q - t0) / 0.9; if (a > 0 && a < 1) { for (const d of [0, 0.25]) if (a > d) { c.beginPath(); c.ellipse(x, 312, 50 * eo(a - d) + 6, 8 * eo(a - d) + 1, 0, 0, TAU); c.globalAlpha = 1 - a; strich(c, 4, "#fffaf0"); } for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 2; tropfen(c, x + u * 46 * a, 308 - (80 - 34 * Math.abs(u)) * 4 * a * (1 - a) * 0.8, 4.4 * (1 - a) + 1, u * 0.5 + (a > 0.5 ? 0 : Math.PI), "#fffaf0", false); } c.globalAlpha = 1; } }
  if (z <= 0 || z >= 1) return;
  c.save(); c.beginPath(); c.rect(1000, 0, 340, 314); c.clip();
  const w = Math.atan2(Y(z + 0.02) - Y(z), (X(z + 0.02) - X(z)) * 1.6), s = Math.sin(q * 16) * 7;
  at(c, X(z), Y(z), w, 1.3, () => {
    shape(c, k => { k.moveTo(-24, 0); k.quadraticCurveTo(-44, -8 + s, -58, -20 + s); k.quadraticCurveTo(-50, s, -58, 18 + s); k.quadraticCurveTo(-42, 8 + s, -24, 4); k.closePath(); }, "#ff9a78", T, 4.5);
    shape(c, k => { k.moveTo(-6, -13); k.quadraticCurveTo(-14, -30, -24, -28); k.quadraticCurveTo(-18, -14, -16, -8); k.closePath(); }, "#ff9a78", T, 4); shape(c, k => { k.moveTo(8, 10); k.quadraticCurveTo(2, 26, -12, 26); k.quadraticCurveTo(-8, 14, -4, 8); k.closePath(); }, "#ff9a78", T, 4);
    const kp = k => { k.moveTo(36, 2); k.bezierCurveTo(26, -18, -6, -20, -30, -3); k.lineTo(-30, 5); k.bezierCurveTo(-6, 18, 26, 18, 36, 2); k.closePath(); };
    shape(c, kp, "#fffaf0", T, 5); inside(c, kp, () => { c.fillStyle = ROT; for (const [X2, Y2, a, e] of [[16, -9, 13, 9], [-10, -4, 11, 9], [-30, 0, 7, 9]]) { c.beginPath(); c.ellipse(X2, Y2, a, e, 0.1, 0, TAU); c.fill(); } });
    c.fillStyle = T; c.beginPath(); c.arc(25, -1, 3.6, 0, TAU); c.fill();
  }); c.restore();
}
/** Hängendes Bambuslaub ganz vorn in den oberen Ecken: rahmt das Bild */
function laub(c, q) {
  const blatt = (x, y, rot, l, col) => at(c, x, y, rot, 1, () => { shape(c, k => { k.moveTo(0, 0); k.bezierCurveTo(l * 0.25, -l * 0.15, l * 0.7, -l * 0.1, l, 0); k.bezierCurveTo(l * 0.7, l * 0.06, l * 0.25, l * 0.13, 0, 0); k.closePath(); }, col, null); c.beginPath(); c.moveTo(l * 0.12, -l * 0.045); c.quadraticCurveTo(l * 0.55, -l * 0.075, l * 0.86, -l * 0.02); strich(c, 3, LICHT); });
  const zweig = (x, y, m, ph, L) => at(c, x, y, 0, m, () => { c.rotate(Math.sin(q * OM * 2 + ph) * 0.035); zug(c, [[-60, -40], [10, -20], [70, 0], [130, 40]], 12, 4); L.forEach(([X, Y, r, l], i) => blatt(X, Y, r + Math.sin(q * OM * 3 + i + ph) * 0.05, l, i % 3 === 1 ? "#33343f" : T)); }, 1);
  zweig(-10, -268, 1.35, 0, [[20, -18, 1.35, 100], [52, -8, 0.95, 118], [84, 8, 1.5, 92], [104, 20, 0.45, 104], [130, 40, 0.95, 100], [2, -24, 1.85, 84]]);
}

const vogel = (c, x, y, s, f) => { c.beginPath(); c.moveTo(x - 20 * s, y - 9 * s * f); c.quadraticCurveTo(x - 9 * s, y - 11 * s * f, x, y); c.quadraticCurveTo(x + 9 * s, y - 11 * s * f, x + 20 * s, y - 9 * s * f); strich(c, 4.5 * s, T); };

/** Feldlinien als Pinselzüge; der Mittelkreis ist ein Ensō, ein einziger offener Schwung */
function pinselLinien(b, col) {
  let l = [], nr = 0;
  const flach = (p, br, qu = 0) => { b.fillStyle = col; b.beginPath(); for (const d of [1, -1]) for (let k = 0; k < p.length; k++) { const i = d > 0 ? k : p.length - 1 - k, a = p[Math.max(0, i - 1)], e = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, m = 0.62 + 0.5 * clamp((p[i][1] - FT) / (G - FT), 0, 1.3), h = (br(i / (p.length - 1)) / 2 * d + qu) * m; b.lineTo(p[i][0] + (e[1] - a[1]) / L * h, p[i][1] - (e[0] - a[0]) / L * h); } b.closePath(); b.fill(); };
  const zieh = () => { for (const s of l) {
    if (s.length > 60) { const p = []; for (let i = 0; i < s.length - 5; i++) p.push(s[(i + 62) % (s.length - 1)]); for (let h = 0; h < 7; h++) flach(p, k => 2.7 * clamp(1.6 - k * 1.3 + 0.6 * Math.sin(k * 31 + h * 2.1) + (k < 0.45 ? 0.6 : 0), 0, 1.25) * smooth(k / 0.02) * smooth((1 - k) / (0.03 + wurf[h] * 0.12)), (h - 3) * 2.3); continue; }
    if (s.length > 6) { flach(s, k => 5.5 + 4 * Math.sin(Math.PI * k)); continue; }
    for (let i = 1; i < s.length; i++) { const um = nr++ % 2, [x, y] = s[um ? i : i - 1], [X, Y] = s[um ? i - 1 : i], n = 44, L = Math.hypot(X - x, Y - y) || 1, bg = Math.min(3, L * 0.006), p = []; for (let k = 0; k <= n; k++) { const u = mix(-3 / L, 1 + 3 / L, k / n), q = Math.sin(Math.PI * u) * bg; p.push([mix(x, X, u) + (Y - y) / L * q, mix(y, Y, u) - (X - x) / L * q]); }
      flach(p, k => 7.4 + 1.9 * Math.cos(k * TAU) - 1.2 * Math.sin(Math.PI * k)); } } l = []; };
  return { save: () => b.save(), restore: () => b.restore(), clip: () => b.clip(), rect: (...a) => b.rect(...a), beginPath: () => { l = []; b.beginPath(); }, moveTo: (x, y) => l.push([[x, y]]), lineTo: (x, y) => l[l.length - 1].push([x, y]), stroke: zieh, ellipse: (x, y, w, h, ...a) => b.ellipse(x, y, w * 1.5, h * 1.6, ...a), fill: () => { b.fillStyle = col; b.fill(); } };
}
/** Langer Schatten im Gegenlicht: die Form wird am Fuß umgeklappt und nach vorn aufs Papier gelegt */
function langerSchatten(b, x0, x1, y0, fuss0, schraeg, lang, a, malen) {
  const cv = document.createElement("canvas"); cv.width = x1 - x0; cv.height = fuss0 - y0; const c = cv.getContext("2d"); c.lineCap = c.lineJoin = "round"; c.translate(-x0, -y0); malen(c);
  c.globalCompositeOperation = "source-in"; c.fillStyle = lin(c, y0, fuss0, [[0, "rgba(82,38,50,0)"], [0.35, `rgba(82,38,50,${a * 0.45})`], [1, `rgba(82,38,50,${a})`]]); c.fillRect(x0, y0, x1 - x0, fuss0 - y0);
  b.save(); b.beginPath(); b.rect(-400, FT, W + 800, 500); b.clip(); b.transform(1, 0, -schraeg, -lang, schraeg * fuss0, fuss0 * (1 + lang)); b.drawImage(cv, x0, y0); b.restore();
}
function sonne(b) {
  const [x, y, r] = SONNE, z = rng(5);
  K.glow(b, x, y, 560, "255,150,90", 0.62); K.glow(b, x, y, 330, "255,196,120", 0.6);
  // Lichthof: ein trockener Pinselring
  for (let h = 0; h < 15; h++) { const R = r + 36 + h * 3.6, a0 = 2.2 + z(0, 0.3), n = 5; let a = a0; for (let k = 0; k < n; k++) { const l = z(0.5, 1.25); b.beginPath(); b.arc(x, y, R, a, a + l); a += l + z(0.03, 0.16); strich(b, z(1.5, 3.6), "rgba(255,246,222,.62)"); } }
  const rund = c => { for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, q = r + Math.sin(a * 3 + 1) * 2.4 + Math.sin(a * 17) * 0.8; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  b.beginPath(); rund(b); b.fillStyle = lin(b, y - r, y + r, [[0, "#ff6a3c"], [0.45, "#ec4225"], [1, "#c9281b"]]); b.fill();
  inside(b, rund, () => { for (let i = 0; i < 42; i++) { const yy = y - r + i * 9.2 + z(-5, 5), xx = x + z(-200, 80), l = z(110, 260); zug(b, [[xx, yy], [xx + l * 0.3, yy - 6], [xx + l * 0.7, yy - 6], [xx + l, yy + z(-3, 3)]], z(3, 9), 1, i % 3 ? "rgba(255,156,104,.2)" : "rgba(140,14,18,.15)"); } K.glow(b, x - 50, y - 90, 190, "255,190,120", 0.55); });
}

/** Kopf mit Schuh: neigt und staucht sich über der Sohle, der Schuh kippt eigenständig (fr > 0: Zehen nach unten) */
function figur(c, f, b, t, col, q, extra) {
  const d = f.dir, k = f.kick, KY = -73 + f.hy;
  at(c, f.x, f.y, f.rot, 1, () => {
    c.save(); c.translate(0, -13); c.rotate(f.vor); c.scale(f.br * (1 + (1 - f.st) * 0.7), f.st); c.translate(0, 13);
    if (f.id === "kalle") { // lange Enden des Stirnbands wehen im Fahrtwind
      const L = 26 + 74 * f.wind, hoch = (f.auf || 0) * 46, w = i => Math.sin(q * OM * 17 - i * 1.5) * (3 + 8 * f.wind);
      for (const [dy, l, col2] of [[9, 0.8, "#c22a22"], [0, 1, "#ff3b30"]]) { const P = [[-46 * d, KY - 34 + dy], [-(50 + L * 0.35) * d, KY - 38 + dy + w(0) * 0.5 - hoch * 0.3], [-(50 + L * 0.7 * l) * d, KY - 28 + dy + w(1) + 10 * (1 - f.wind) - hoch * 0.8], [-(50 + L * l) * d, KY - 32 + dy * 1.6 + w(2) + 24 * (1 - f.wind) - hoch * 1.2]]; zug(c, P, 21, 17, "#fff"); zug(c, P, 17, 13, K.INK); zug(c, P, 9, 5, col2); }
    }
    K.drawHead(c, f.id, 0, KY, 54, { dir: d, look: Math.atan2(b[1] - f.y + 73, b[0] - f.x) - f.rot - f.vor, mood: f.mood, t }); if (extra) { c.translate(0, KY); extra(); }
    c.restore(); K.drawWornShoe(c, null, (d + d * 30 * k) * f.br, -13 - 20 * k, 26, d, col, -d * k + d * f.fr, t);
  });
}

export default {
  name: "Tuscheblatt", satz: "Der Ball malt einen Strich, und der hält drei Sekunden lang als Rampe.",
  zeit: 2.6, szenen: [0.56, 1.72, 3.57], filmdauer: PERIODE,
  arena: {
    bg(b, R) {
      const r = rng(19), w = R.x1 - R.x0; b.lineJoin = b.lineCap = "round";
      // Himmel: oben eine breite, graublaue Lavur, zur Sonne hin immer wärmer
      b.fillStyle = lin(b, R.y0, SEE, [[0, "#a9a5a4"], [0.16, "#d3c6b2"], [0.4, "#f4e4c4"], [0.75, "#ffe2b4"], [1, "#ffcf98"]]); b.fillRect(R.x0, R.y0, w, R.y1 - R.y0);
      for (let i = 0; i < 9; i++) { const y = R.y0 + 8 + i * 13, x = r(R.x0 - 100, R.x0 + 500); zug(b, [[x, y], [x + 400, y - 8], [x + 900, y + 8], [x + r(1100, 1700), y]], r(12, 26), 2, `rgba(92,92,108,${0.1 - i * 0.008})`); }
      sonne(b);
      // Ferne: drei Reihen Felsnadeln, nach vorn dunkler
      const fern = { dunkel: "190,176,168", hell: "255,214,164", rand: "#ffeccb", linie: 2.5, busch: 0 };
      for (const [x, W0, h, s, li] of [[40, 190, 210, 3, 1], [178, 150, 260, 5, 1], [330, 170, 190, 7, 1], [690, 150, 190, 9, 1], [790, 120, 120, 11, 1], [1330, 130, 150, 13, -1], [1440, 160, 250, 15, -1], [1590, 180, 300, 17, -1], [1720, 170, 230, 21, -1]]) gipfel(b, x, W0, h, SEE + 12, { ...fern, seed: s * 31, li });
      nebel(b, 200, 200, 420, 40); nebel(b, 1560, 190, 380, 44); nebel(b, 760, 214, 260, 28);
      const mitte = { dunkel: "118,116,128", hell: "240,164,118", rand: "#ffd29a", linie: 4, busch: 1 };
      gipfel(b, 110, 210, 190, SEE + 40, { ...mitte, seed: 211, li: 1 }); gipfel(b, 676, 160, 166, SEE + 44, { ...mitte, seed: 97, li: 1 }); gipfel(b, 566, 150, 138, SEE + 40, { ...mitte, dunkel: "92,91,106", seed: 131, li: 1 }); gipfel(b, 1398, 120, 150, SEE + 40, { ...mitte, seed: 171, li: -1 });
      pagode(b, 678, 147, 0.7);
      nebel(b, 420, 262, 520, 40); nebel(b, 1420, 250, 300, 30); nebel(b, 700, 250, 200, 26);
      // See mit Sonnenspur
      b.fillStyle = lin(b, SEE, FT, [[0, "rgba(255,226,180,.0)"], [0.1, "rgba(255,214,160,.95)"], [0.5, "#ecc79b"], [1, "#b9a294"]]); b.fillRect(R.x0, SEE - 4, w, FT - SEE + 6);
      K.glow(b, SONNE[0], SEE + 34, 330, "240,80,44", 0.75, 0.24); zug(b, [[R.x0, SEE], [500, SEE - 5], [1200, SEE + 3], [R.x1, SEE - 2]], 3, 2, "rgba(120,80,74,.55)");
      for (let i = 0; i < 26; i++) { const y = r(SEE + 8, FT - 8), x = r(R.x0, R.x1), l = r(40, 130); zug(b, [[x, y], [x + l * 0.3, y - 3], [x + l * 0.7, y + 3], [x + l, y]], 3.5, 1, i % 2 ? "rgba(90,78,92,.4)" : "rgba(255,248,226,.8)"); }
      // Boden: helleres Büttenpapier, die Sonne färbt den hinteren Rand
      b.fillStyle = lin(b, FT, G + 60, [[0, "#f6cf9c"], [0.22, "#fce2b6"], [0.6, "#fff1d3"], [1, "#fff8e8"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
      b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); K.glow(b, SONNE[0], FT + 6, 560, "255,104,60", 0.6, 0.42);
      // weiche Lichtbahn unter der Sonne, quer gewischt wie auf nassem Papier
      for (let i = 0; i < 26; i++) { const y = FT + 14 + i * 9, l = (300 - i * 6) * r(0.5, 1), x = SONNE[0] + r(-70, 70); zug(b, [[x - l, y], [x - l * 0.3, y - 5], [x + l * 0.3, y + 5], [x + l, y]], 2, r(5, 13), i % 3 ? `rgba(255,120,72,${0.2 - i * 0.007})` : `rgba(255,250,228,${0.5 - i * 0.012})`); }
      b.restore();
      langerSchatten(b, 0, 300, 100, 340, -0.55, 0.8, 0.44, c => tintenfass(c, 1)); langerSchatten(b, 180, 620, -60, 340, -0.42, 0.72, 0.46, c => { stamm(c, 1); POLSTER.forEach(([x, y, p, h]) => { c.beginPath(); c.ellipse(x, y, p, h, 0, 0, TAU); c.fill(); }); }); langerSchatten(b, 1380, 1770, -40, 326, 0.34, 0.74, 0.42, c => reiherSteht(c, 1));
      K.fieldLines(pinselLinien(b, "#54474a"), "", R);
      // Ufer: Kante mit Lichtsaum, Steine, Gras
      zug(b, [[R.x0, FT + 3], [400, FT - 5], [900, FT + 8], [R.x1, FT]], 10, 6); zug(b, [[600, FT - 3], [850, FT], [1000, FT + 1], [1380, FT - 3]], 3, 3, LICHT);
      for (const [x, s, f] of [[1330, 0.95, 1], [1384, 0.62, 1], [700, 0.8, 0]]) { const p = c => { c.moveTo(x - 38 * s, FT + 5); c.bezierCurveTo(x - 36 * s, FT - 30 * s, x - 10 * s, FT - 38 * s, x + 6 * s, FT - 34 * s); c.bezierCurveTo(x + 30 * s, FT - 28 * s, x + 40 * s, FT - 12 * s, x + 40 * s, FT + 5); c.closePath(); }; shape(b, p, "#8b8893", T, 5); inside(b, p, () => { b.fillStyle = "#63626f"; b.beginPath(); b.ellipse(x + (f ? 14 : -10) * s, FT + 4, 40 * s, 20 * s, 0, 0, TAU); b.fill(); const d = f ? -1 : 1; b.beginPath(); b.moveTo(x + d * 32 * s, FT - 4); b.quadraticCurveTo(x + d * 28 * s, FT - 27 * s, x + d * 4 * s, FT - 32 * s); strich(b, 5 * s, LICHT); }); }
      for (const [x, s] of [[740, 1], [870, 0.8], [1296, 1.2], [1430, 1.1], [300, 0.9]]) for (let k = -2; k < 3; k++) zug(b, [[x + k * 7, FT + 4], [x + k * 8, FT - 10 * s], [x + k * 12, FT - 22 * s], [x + k * 18 + 3, FT - (34 - Math.abs(k) * 6) * s]], 7, 1.5, k === 2 ? "#4b4d5c" : T);
      stamm(b); tintenfass(b); reiherSteht(b);
      b.strokeStyle = T; for (const [q, l] of [[62, 4], [36, 3]]) { b.lineWidth = l; b.beginPath(); b.ellipse(1596, 322, q, q * 0.13, 0, 0, TAU); b.stroke(); }
      reiherRumpf(b);
      // Froschspur: ein Fuß nach dem anderen, zuletzt tiefrot auf der Sonne
      for (const [x, y, d, col] of TAPSER) fuss(b, x, y, d, 0.94, col); fuss(b, 946, 40, 1.4, 0.98, "#8f1812"); fuss(b, 1030, 72, 1.75, 1, "#8f1812"); siegel(b, 1690, -186);
      // Tuschespritzer und Fasern im Papier
      for (let i = 0; i < 24; i++) { const x = r(200, 1560), y = r(400, 672); b.fillStyle = `rgba(84,71,74,${r(0.1, 0.3)})`; b.beginPath(); b.ellipse(x, y, r(1.5, 5), r(1.2, 3), 0, 0, TAU); b.fill(); }
      for (let i = 0; i < 46; i++) { const x = r(R.x0, R.x1), y = r(R.y0, R.y1), a = r(0, TAU), l = r(8, 26); b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.9) * l * 1.5, y + Math.sin(a + 0.9) * l * 1.5); b.lineWidth = r(1, 2); b.strokeStyle = i % 3 ? "rgba(140,96,60,.16)" : "rgba(255,255,250,.45)"; b.stroke(); }
      // gerissene Kante: darunter die dunkle Tischplatte
      const riss = d => { const z = rng(41 + d); b.beginPath(); b.moveTo(R.x0, R.y1 + 9); for (let x = R.x0; x <= R.x1 + 12; x += 11) b.lineTo(x, 692 + d + Math.sin(x * 0.011) * 6 + Math.sin(x * 0.043) * 3 + z(-4, 4)); b.lineTo(R.x1 + 12, R.y1 + 9); b.closePath(); };
      riss(-12); b.fillStyle = "rgba(120,80,70,.22)"; b.fill(); riss(-8); b.fillStyle = "#fffdf6"; b.fill(); strich(b, 2.5, "rgba(120,95,80,.55)"); riss(5); b.fillStyle = "#232129"; b.fill(); strich(b, 4, T);
    },
    mid(c, s) {
      c.lineJoin = c.lineCap = "round";
      const q = lauf(s.t), b = ball(q);
      // Vogelzug hinter dem Kopf der Pagode
      for (const [i, dx, dy] of [[0, 0, 0], [1, -38, -20], [2, -42, 18], [3, -80, -36], [4, -84, 34]]) { const x = -150 + 2150 * (1 - (1 - q / RUNDE) ** 1.35) + dx * 1.1, y = -72 + dy * 0.8 + Math.sin(q * OM * 3 + i) * 7 - 40 * Math.sin(Math.PI * q / RUNDE); vogel(c, x, y, 0.8, Math.sin(q * OM * 14 + i * 1.3)); }
      // Sonnenspur auf dem Wasser glitzert
      for (let i = 0; i < 17; i++) { const [a, z] = streu(i + 1), y = SEE + 5 + i * 3.7, l = (150 - i * 5) * (0.45 + 0.55 * a) * (0.8 + 0.2 * Math.sin(q * OM * (5 + i % 4) + i * 2)), x = SONNE[0] + (z - 0.5) * 90 + Math.sin(q * OM * 3 + i) * 6; zug(c, [[x - l, y], [x - l * 0.3, y - 3], [x + l * 0.3, y + 3], [x + l, y]], 1.5, 4.5, i % 3 ? ROT : "#ffd9a6"); }
      // Der Kopfball lässt den Lichthof der Sonne aufspringen
      const zr = echt(s.t).e1 / 1; if (zr > 0 && zr < 1) for (let h = 0; h < 6; h++) { c.globalAlpha = Math.min(1, zr * 12) * (1 - zr) * 0.8; c.beginPath(); c.arc(SONNE[0], SONNE[1], SONNE[2] + 10 + 120 * eo(zr) + h * 5, h * 1.1, h * 1.1 + 4.6); strich(c, 3.4 * (1 - zr) + 0.5, "#fffaf0"); } c.globalAlpha = 1;
      koi(c, q); katzenboot(c, q, b); kaulquappe(c, q, b); blueten(c, q); reiherMalt(c, q, b); frosch(c, q, b); laub(c, q);
    },
  },
  lage(t) {
    // Köpfe und Ball brauchen Neigung und Stauchung, die die Maschine nicht kennt: vorn() zeichnet sie, hier stehen sie außerhalb
    const b = ball(lauf(t)), p = { x: -900, mood: "", vx: 0, vy: 0 };
    return { p: [{ ...p, dir: 1 }, { ...p, dir: -1 }], b: { x: b[0], y: b[1], vx: 60, vy: -60, a: 0, alpha: 0 } };
  },
  hinten(c, s) {
    const q = lauf(s.t), k = kalle(q), n = nala(q), [bx, by] = ball(q); torHinten(c);
    const alt1 = q - MAL1[0], alt2 = q >= MAL2[0] ? q - MAL2[0] : q + RUNDE - MAL2[0], u1 = malt1(q), u2 = q >= MAL2[0] ? malt2(q) : 1, bahn = biege(NEU, k.u, k.rutscht ? delle(q) : 0);
    const strichAlles = (w, u, a, d) => { if (a < 0 || a > 7.4 || u < 0.012) return; const u0 = Math.min(zerfall(a), u), alt = grau(a); c.save(); c.globalAlpha = weg0(a); strichSchatten(c, w, u0, u, 1 - alt * 0.8); pinsel(c, w, u0, u, { alt, d, fleck: 1 }); krone(c, w, u, Math.max(0.3, 1 - smooth((a - (w === ALT ? 0.95 : 2.5)) / 0.5)) * smooth(u * 5), q, d, alt); c.restore();
      // Zerfall am hinteren Ende: Tropfen lösen sich
      const los = smooth((a - 1.7) / 0.6) * (1 - smooth((a - 3.6) / 1.2)); if (los > 0) for (let i = 0; i < 13; i++) { const p = auf(w, Math.min(1, u0 + 0.09 - i * 0.01)), z = (q / RUNDE * (6 + i % 3) + i * 0.417) % 1, y = (i * 0.37) % 1, rechts = w === ALT ? 1 : -1; c.globalAlpha = los * Math.min(1, (1 - z) * 4); tropfen(c, p.x + rechts * (4 + i * 3.4 + z * 22), p.y - 30 + y * 56 + z * z * 58, (3.4 + (i * 5 % 7) * 1.35) * (1 - z * 0.3) * d, -rechts * (0.7 - z * 0.7), tusche(alt), a < 4); }
      c.globalAlpha = 1; };
    strichAlles(ALT, u2, alt2, 0.86);
    // Tuschetupfer, wo die Schuhe aufsetzen
    for (const [t0, x, d] of TUPFER) { const z = (q - t0) / 0.75; if (z < 0 || z > 1) continue; const e = eo(z * 3), gr = d ? 1 : 1.7; c.globalAlpha = 1 - smooth((z - 0.35) / 0.65); c.fillStyle = T; c.beginPath(); c.ellipse(x, G + 9, 25 * gr * (0.6 + 0.4 * e), 5 * gr * (0.7 + 0.3 * e), 0, 0, TAU); c.fill();
      for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 2 - d * 0.35, w = clamp(z * 2.4, 0, 1); if (w < 1) tropfen(c, x + a * 44 * gr * w + a * 14, G + 4 - 30 * gr * 4 * w * (1 - w) * (1 - Math.abs(a) * 0.4), (6.5 - Math.abs(a) * 2) * (1 - w * 0.5), a * 0.6 + (w < 0.5 ? Math.PI : 0), T, false); } } c.globalAlpha = 1;
    // Schatten liegen am Boden, je höher der Kopf, desto blasser und breiter
    for (const [f, col] of [[k, K.COL.p1], [n, K.COL.p2]]) { const h = clamp((SOHLE - f.y) / 560, 0, 1), x = f.x + (f.x - SONNE[0]) * 0.1 * h; c.fillStyle = `rgba(74,38,48,${0.34 * (1 - h * 0.7)})`; c.beginPath(); c.ellipse(x, G + 4 + 20 * h, 50 + 16 * h, 8 + 3 * h, 0, 0, TAU); c.fill(); const ring = 1 - smooth((h - 0.06) / 0.08); if (ring > 0) { c.globalAlpha = ring; c.beginPath(); c.ellipse(f.x, G + 3, 57, 11, 0, 0, TAU); strich(c, 3, col); c.globalAlpha = 1; } }
    { const h = clamp((G - by - 24) / 450, 0, 1); c.fillStyle = `rgba(74,38,48,${0.34 * (1 - h)})`; c.beginPath(); c.ellipse(bx, G + 3, 26 * (1 - h * 0.4), 6 * (1 - h * 0.5), 0, 0, TAU); c.fill(); }
    strichAlles(bahn, u1, alt1, 1);
    // Tropfen hängen unter dem nassen Teil und fallen
    if (u1 > 0.6 && q < 5) for (const [u, r, f] of [[0.55, 11, 0.75], [0.72, 9, 0.35], [0.87, 7, 0.1]]) { if (u > u1 - 0.05) continue; const p = auf(NEU, u), z = (q / RUNDE * 7 + f) % 1; c.globalAlpha = 1 - smooth((q - 4.4) / 0.5); tropfen(c, p.x - p.nx * breite(u) + 5, p.y - p.ny * breite(u) + 8 + z * z * 130, r * smooth(z * 5) * (1 - 0.3 * z)); } c.globalAlpha = 1;
    // Treffer und Abwehr: Papierstern genau am Berührpunkt, steht mit dem Bild still und platzt dann auf
    const { e1, e2 } = echt(s.t);
    for (const [e, P, v, gr, halt] of [[e1, KOPFBALL, TREFF, 1, HALT1], [e2, ABWEHR, BLOCK, 0.72, HALT2]]) { const auf0 = clamp((e - halt) / 0.16, 0, 1); if (e < 0 || auf0 >= 1) continue; const x = P[0] + v[0] * 24, y = P[1] + v[1] * 24, pop = gr * (0.86 + 0.14 * eo(e / 0.07) + 0.3 * eo(auf0)); c.globalAlpha = 1 - auf0 ** 1.5; shape(c, K.star(x, y, 134 * pop, 66 * pop, 11, 0.12 + 0.12 * auf0), "#fffaf0", T, 6); c.globalAlpha = 1; }
    for (const [e, P, v, gr] of [[e1, KOPFBALL, TREFF, 1], [e2, ABWEHR, BLOCK, 0.72]]) { const z = e / 0.5; if (z < 0 || z >= 1) continue; const x = P[0] + v[0] * 24, y = P[1] + v[1] * 24, w = eo(z); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.3, d = gr * (96 + 105 * w + (i % 3) * 16); tropfen(c, x + Math.cos(a) * d, y + Math.sin(a) * d + 60 * z * z, (10 - i % 3 * 2.4) * (1 - z), a - Math.PI / 2); } }
  },
  vorn(c, s) {
    const q = lauf(s.t), n = nala(q), p = kalle(q), u1 = malt1(q), [bx, by] = ball(q), { e1, e2 } = echt(s.t);
    // Kurzer Tuscheschweif hinter dem Geschoss
    if (q > TB && q < TA + 0.12) { const kopf = Math.min(q, TA), l = Math.min(0.13, kopf - TB) * (1 - smooth((q - TA) / 0.12)); if (l > 0.012) { const P = [1, 0.66, 0.33, 0].map(k => ball(kopf - l * k)); zug(c, P, 6, 50, PAPIER); zug(c, P, 2, 36); const X = -Math.sin(SCHUSS), Y = Math.cos(SCHUSS); for (const o of [-1, 1]) { const Q = [1.5, 1.1, 0.8, 0.45].map(k => ball(Math.max(TB, kopf - l * k))).map(([x, y]) => [x + X * o * 25, y + Y * o * 25]); faser(c, Q, 6, T); } } }
    if (p.rutscht) {
      const v = smooth((q - 1.5) / 0.7), auftr = buckel(q, 1.16, 0.12), kr = Math.max(0.35 * smooth((q - 1.2) / 0.2) + 0.75 * v, auftr);
      // Tempolinien parallel zum Strich, erst wenn er wirklich schnell wird
      c.fillStyle = T; if (v > 0.05) for (const [o, a, l, br] of [[34, 0.085, 0.13, 7], [70, 0.1, 0.19, 9], [106, 0.085, 0.14, 7]]) streif(c, NEU, p.u - a - l * v, p.u - a, 1, z => br * z * v, 1, o);
      // Bugwelle: Tusche spritzt unter der Sohle weg
      at(c, p.x, p.y, p.rot, kr, () => { const f = Math.sin(q * OM * 13) * 3; for (const [x, y, br] of [[-84, -14 - f, 16], [-70, -34 + f, 14], [-46, -46, 11]]) zug(c, [[-6, 4], [x * 0.4, 6], [x * 0.8, y * 0.3 + 4], [x, y]], br, 2.5); zug(c, [[-18, 0], [-36, 1], [-54, -4], [-66, -11 - f]], 4, 1.5, "#8a90a8"); for (const [x, y, r, a] of [[-60, -56, 6, 2.3], [-102, -26, 8, 2.0], [-84, -50, 5, 2.4], [-112, -6, 5, 1.8], [40, -6, 5, -2.2], [53, -19, 4, -2.5]]) tropfen(c, x, y + f, r, a + Math.PI / 2); });
    }
    // Absprung: Tusche spritzt vom Strich
    { const z = (q - AB1) / 0.45; if (z > 0 && z < 1) { const e = auf(NEU, steig(AB1 - RITT)), h = breite(0.88); for (let i = 0; i < 8; i++) { const a = -2.75 + i * 0.24, d = 24 + (70 + i % 3 * 26) * eo(z); tropfen(c, e.x + e.nx * h + Math.cos(a) * d, e.y + e.ny * h + Math.sin(a) * d + 90 * z * z, (9 - i % 3 * 2) * (1 - z), a - Math.PI / 2); } } }
    // Ein Tropfen vom alten Strich landet auf Nalas Wange, die Wucht der Abwehr schleudert ihn davon
    const nx = NX0 + 34, ny = G - 54 + 6, k = clamp((q - 1.53) / (TROPF - 1.53), 0, 1), ab = clamp((q - TA) / 0.5, 0, 1);
    if (q > 1.18 && k < 1) { const a = clamp((q - 1.18) / 0.35, 0, 1); tropfen(c, nx - 12 * (1 - k), mix(342, ny, k * k), 11 * a, 0); }
    const klecks = () => { const z = eo((q - TROPF) / 0.18), l2 = 26 + 12 * smooth((q - TROPF) / 1.4); c.scale(z * 0.78, z * 0.78); const form = plus => { c.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, d = 16 + 2.4 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 5); c.lineTo(Math.cos(a) * d * 1.12, Math.sin(a) * d * 0.9); } c.closePath(); c.lineJoin = "round"; c.lineWidth = 3 + plus * 2; c.fill(); c.stroke();
      c.lineWidth = 8 + plus * 2; c.beginPath(); c.moveTo(3, 8); c.lineTo(4, l2); c.stroke(); c.beginPath(); c.arc(4, l2, 6 + plus, 0, TAU); c.fill(); };
      c.fillStyle = c.strokeStyle = "#fffaf0"; form(2.8); c.fillStyle = c.strokeStyle = T; form(0); c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(-6, -5, 5, 2.4, -0.4, 0, TAU); c.fill(); };
    figur(c, n, [bx, by], s.t + 3, K.COL.p2, q, q > TROPF && q <= TA ? () => at(c, 34, 6, 0, 1, klecks) : null);
    if (ab > 0 && ab < 1) for (const [a, d, r] of [[-0.5, 1, 11], [-0.1, 0.8, 8], [0.35, 0.9, 7], [-1, 0.7, 6]]) tropfen(c, NR + 34 + Math.cos(a) * 95 * d * eo(ab), NH + 6 + Math.sin(a) * 95 * d * eo(ab) + 170 * ab * ab, r * (1 - ab * 0.7), a - Math.PI / 2);
    if (q > TROPF) { const sp = (q - TROPF) / 0.5; if (sp < 1) for (const a of [-2.5, -1.7, -0.9, -0.2]) tropfen(c, nx + Math.cos(a) * (20 + 46 * eo(sp)), ny + Math.sin(a) * (20 + 46 * eo(sp)) + 26 * sp * sp, 6.5 * (1 - sp * 0.7), a - Math.PI / 2); }
    figur(c, p, [bx, by], s.t, K.COL.p1, q);
    // Ball: beim Treffer platt, im Schuss lang gezogen
    const imFlug = q > TB && q < TA, platt = e1 >= 0 && e1 < HALT1 + 0.02 ? { ang: Math.atan2(TREFF[1], TREFF[0]), k: 0.62 } : e2 >= 0 && e2 < HALT2 + 0.02 ? { ang: Math.atan2(BLOCK[1], BLOCK[0]), k: 0.62 } : imFlug ? { ang: SCHUSS, k: 1.32 } : null;
    if (q < 3 || q > MAL2[0] - 0.05 && q < 6.2) { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(bx, by, 31, 0, TAU); c.fill(); }
    // plattgedrückt rückt er an den Kopf heran, damit sich beide wirklich berühren
    const nah = platt && platt.k < 1 ? 9 : 0, v = e2 >= 0 ? BLOCK : TREFF, X = bx + v[0] * nah, Y = by + v[1] * nah;
    K.drawBall(c, "klassik", X, Y, 24, q * TAU * 6 / RUNDE + (imFlug ? (q - TB) * 9 : 0), 1, platt, { t: s.t, vx: 0, vy: 0 });
    // Der Ball ist der Pinsel: hinten trieft er von Tusche, kurze Spuren zeigen zum Strich
    const nass = Math.max(q > 0.75 ? 1 - smooth((q - MAL1[1]) / 0.45) : 0, q > MAL2[0] + 0.05 ? 1 - smooth((q - MAL2[1]) / 0.6) : 0), W0 = q < 5 ? NEU : ALT, uu = q < 5 ? u1 : malt2(q);
    if (nass > 0) { const e = auf(W0, uu), w = Math.atan2(e.nx, -e.ny);
      at(c, bx, by, w, 1, () => { c.save(); c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.clip(); c.translate(-26 * (1 - nass), 0); c.fillStyle = T; c.beginPath(); c.moveTo(-30, -30); c.lineTo(-6, -30); c.bezierCurveTo(-10, -20, 1, -16, -4, -10); c.bezierCurveTo(-13, -4, -14, 0, -6, 4); c.bezierCurveTo(4, 9, -8, 14, -2, 30); c.lineTo(-30, 30); c.fill(); c.restore();
        c.globalAlpha = nass; c.fillStyle = T; for (const [y, a, l, br] of [[-17, 26, 50, 7], [0, 33, 66, 9], [17, 26, 48, 7]]) { c.beginPath(); c.moveTo(-a, y - br / 2); c.quadraticCurveTo(-a + 4, y, -a, y + br / 2); c.quadraticCurveTo(-(a + l) / 2, y + br / 2, -l, y); c.quadraticCurveTo(-(a + l) / 2, y - br / 2, -a, y - br / 2); c.fill(); } }); }
    flugblaetter(c, q);
  },
  ganzvorn(c, s) {
    torVorn(c);
    // Bildwackler: Das fertige Bild rückt beim Treffer kurz heran und zittert aus, genauso schwächer bei der Abwehr
    const { e1, e2 } = echt(s.t), a = e1 >= 0 && e1 < 0.42 ? 1 - e1 / 0.42 : 0, b = e2 >= 0 && e2 < 0.34 ? 0.7 * (1 - e2 / 0.34) : 0, k = Math.max(a, b); if (k <= 0) return;
    const e = a > b ? e1 : e2, [X, Y] = a > b ? KOPFBALL : ABWEHR, m = c.getTransform(), px = m.a * X + m.e, py = m.d * Y + m.f, z = 1 + 0.032 * k * k, dx = Math.sin(e * 62 + 1) * 8 * k * k * m.a, dy = Math.cos(e * 51) * 6 * k * k * m.a, w = c.canvas.width, h = c.canvas.height;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(c.canvas, clamp(px - px * z + dx, w - w * z, 0), clamp(py - py * z + dy, h - h * z, 0), w * z, h * z);
  },
};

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
