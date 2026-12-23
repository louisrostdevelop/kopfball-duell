// Grüne Welle (ausgearbeitet): eine Prachtstraße im Abendlicht nach dem Regen. Zwischen den Häusern hängen Signalbrücken
// hintereinander bis zur Sonne. Rot und Grün rollen als Welle vom Horizont heran; ist die vorderste Brücke rot, bleibt alles
// hängen, was gerade in der Luft ist: Ball, Skaterin, Tauben, Pizzateig. Köpfe laufen weiter. Lichtspuren statt Autos.
import * as K from "../kit.js";
const { INK, TAU, FT, G, M, W, GOAL_W, ell, shape, box, poly, lin, linX, at, mix, clamp, smooth, eo, back, inside, glow, strich, feld, aus, einmal } = K;
const PI = Math.PI;

// ---------- Farbwelt ----------
const GRN = "#17695a", GRND = "#0a3436", GRNH = "#35ad8d", LAV = "#a794ea", LAVH = "#d9cfff", LAVD = "#6f5bb8", ASP = "#6d6a86", HELLA = "#efecf7";
const KOR = "#ff7a6b", GELB = "#ffd23a", ORA = "#ff9a3d", ROT = "#ff3148", GRUEN = "#25e58f", TUERK = "#2fc4c6", LICHTK = "#ffb489", NACHT = "#2a1d5e";
const LICHT = { r: [ROT, "#ffc9bd", "#5e2338", "255,48,66"], n: ["#ffc81f", "#fff6c2", "#5f4c2c", "255,205,60"], g: [GRUEN, "#dcffea", "#134b43", "50,240,150"] };
const zug = (c, l) => l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), misch = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], clamp(k, 0, 1)))).join(",")})`; };
const stueck = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

// ---------- Takt ----------
const TAKT = 10, TR = 2.4, TG = 5.4;                                               // die vorderste Brücke: Rot von TR bis TG
const NAH = [1, 0.56, 0.31, 0.175, 0.1, 0.058];                                    // Größe der Brücken von vorn nach hinten
const takt = t => ((t % TAKT) + TAKT) % TAKT;
/** Zeit der Luft: steht bei Rot */
const luft = p => (p < TR ? p : p < TG ? TR : p - TG + TR);
let ZW = 0, FRISCH = 0, BALLF = "g";                                               // die Toranimation schaltet die Brücken selbst; Farbe des Balls
const lauf = t => (FRISCH > 0 ? { p: ZW, tr: 0.22, tg: 1.0, st: 0.02, ge: 0.06, tor: true } : { p: takt(t), tr: TR, tg: TG, st: 0.17, ge: 0.34 });
/** Lampe der j-ten Brücke: hinten schaltet zuerst */
const farbe = (l, j) => { const p = l.p + j * l.st; return p >= l.tr && p < l.tg ? "r" : p >= l.tr - l.ge && p < l.tr ? "n" : "g"; };
const seitUm = (l, j) => { const p = l.p + j * l.st; return p < l.tr ? 9 : p < l.tg ? p - l.tr : p - l.tg; };
const rotK = l => smooth((l.p - l.tr) / 0.12) * (1 - smooth((l.p - l.tg) / 0.16));

// ---------- Lampe und Signal ----------
/** Zeichen im Glas: Pause bei Rot, Vorlauf bei Grün. So liest man das Signal auch ohne Farbe */
function zeichen(c, f, r, col) { c.fillStyle = col; c.beginPath(); if (f === "r") { c.roundRect(-r * 0.42, -r * 0.46, r * 0.3, r * 0.92, r * 0.07); c.roundRect(r * 0.12, -r * 0.46, r * 0.3, r * 0.92, r * 0.07); } else if (f === "g") for (const x of [-0.42, 0.06]) { c.moveTo(r * x, -r * 0.44); c.lineTo(r * (x + 0.5), 0); c.lineTo(r * x, r * 0.44); c.closePath(); } else c.arc(0, 0, r * 0.2, 0, TAU); c.fill(); }
/** Eine Lampe mit Schirm; an 0..1, klapp: Schirm nach unten geklappt (0..1), neig: Schirm schräg wie eine Braue */
function lampe(c, x, y, r, f, an, { lw = 5, klapp = 0, neig = 0, schirm = true, z = true, hof = 0.75 } = {}) {
  const [F, H, D, rgb] = LICHT[f];
  if (an > 0 && hof) glow(c, x, y, r * 2.7, rgb, hof * an);
  shape(c, ell(x, y, r), INK, INK, lw);
  const g = c.createRadialGradient(x, y - r * 0.1, r * 0.05, x, y, r); if (an > 0.5) { g.addColorStop(0, H); g.addColorStop(0.3, K.shade(F, 0.35)); g.addColorStop(0.72, F); g.addColorStop(1, K.shade(F, -0.25)); } else { g.addColorStop(0, K.shade(D, 0.12)); g.addColorStop(1, K.shade(D, -0.15)); }
  shape(c, ell(x, y, r * 0.9), g, null);
  inside(c, ell(x, y, r * 0.9), () => {                                             // Wabenglas, Glanz unten
    if (r > 16) { c.fillStyle = an > 0.5 ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.05)"; const d = r * 0.24; c.beginPath(); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const a = x + (i + (j & 1) * 0.5) * d, b = y + j * d * 0.86; c.moveTo(a + d * 0.34, b); c.arc(a, b, d * 0.34, 0, TAU); } c.fill(); }
    c.beginPath(); c.arc(x, y, r * 0.78, PI * 0.2, PI * 0.62); strich(c, r * 0.1, an > 0.5 ? "rgba(255,255,255,.65)" : "rgba(255,255,255,.16)");
  });
  if (z) at(c, x, y + r * 0.08, 0, 1, () => zeichen(c, f, r, an > 0.5 ? "#fff" : "rgba(255,255,255,.1)"));
  if (schirm) at(c, x, y, neig, 1, () => {
    const u = mix(-0.95, 0.1, klapp), p = q => { q.moveTo(-r * 1.18, r * 0.05); q.bezierCurveTo(-r * 1.28, -r * 1.58, r * 1.28, -r * 1.58, r * 1.18, r * 0.05); q.bezierCurveTo(r * 0.98, u * r, -r * 0.98, u * r, -r * 1.18, r * 0.05); q.closePath(); };
    shape(c, p, lin(c, -r * 1.2, 0, [[0, GRNH], [0.4, GRN], [1, GRND]]), INK, lw);
    c.beginPath(); c.moveTo(-r * 0.86, -r * 0.66); c.quadraticCurveTo(-r * 0.45, -r * 1.04, r * 0.05, -r * 1.05); strich(c, r * 0.09, "rgba(220,255,240,.55)");
  });
}
/** Liegendes Signal, 0,0 = Mitte: 470 breit, 164 hoch. f: leuchtende Lampe, puls: 0..1 kurz nach dem Umspringen */
function signal(c, f, puls, lw = 6, hof = 1) {
  const rgb = LICHT[f][3], ix = { r: -146, n: 0, g: 146 };
  glow(c, ix[f], 0, 330 + 120 * puls, rgb, 0.7 * hof);
  shape(c, box(-235, -82, 470, 164, 60), lin(c, -82, 82, [[0, "#2b8c78"], [0.14, GRN], [0.7, GRND], [1, "#061f28"]]), INK, lw * 1.3);
  shape(c, box(-222, -69, 444, 138, 50), null, "rgba(160,255,220,.2)", lw * 0.6);
  c.beginPath(); c.moveTo(-196, 72); c.lineTo(196, 72); strich(c, lw * 0.9, "rgba(255,170,130,.85)");      // Abendsonne von hinten unten
  inside(c, box(-232, -79, 464, 158, 57), () => glow(c, ix[f], 0, 190, rgb, 0.75));
  for (const q of ["r", "n", "g"]) if (q !== f) lampe(c, ix[q], 6, 53, q, 0, { lw });
  lampe(c, ix[f], 6, 58 + 9 * puls, f, 1, { lw, hof: 0.95 });
}

// ---------- Straße in Zentralperspektive ----------
const VY = 222, BD = 108;                                                          // Fluchtpunkt (M, VY), Boden liegt BD darunter (bei k = 1 auf FT)
/** Ort im Raum: u quer, h Höhe über der Straße, k Größe (1 = Feldkante, 0 = Horizont) */
const O = (u, h, k) => [M + u * k, VY + (BD - h) * k];
const ECKE = 0.6, WAND = 860;                                                       // Eckhäuser und Häuserflucht
/** Häuserflucht einer Seite von hinten nach vorn: Straßenwand im Streiflicht, Stirnseite im Schatten */
function flucht(b, s, seed, hEck) {
  const r = K.rng(seed), kk = [0.05, 0.07, 0.1, 0.145, 0.2, 0.272, 0.36, 0.47, ECKE];
  for (let i = 0; i < kk.length - 1; i++) {
    const k1 = kk[i], k0 = kk[i + 1], vorn = i === kk.length - 2, h = vorn ? hEck : r(430, 830) - (i % 2) * 90, d = smooth((k0 - 0.05) / 0.5), lw = 1.4 + 4 * k0;
    const nah = misch("#ff9f86", "#5b3f9e", d), fern = misch("#ffb48e", "#8b56a6", d), stirn = misch("#f08d8b", "#3b2a78", d), kante = misch("#c76a8e", "#1d1547", d);
    // Stirnseite
    const [x0, y0] = O(s * WAND, h, k0), [, yb] = O(0, 0, k0), aussen = s * 1300, bx = Math.min(x0, x0 + aussen), F = box(bx, y0, 1300, yb - y0, 2);
    shape(b, F, lin(b, y0, yb, [[0, misch("#ff9d92", "#54398f", d)], [1, stirn]]), kante, lw);
    // Straßenwand
    const Q = poly([O(s * WAND, 0, k1), O(s * WAND, h, k1), O(s * WAND, h, k0), O(s * WAND, 0, k0)]);
    shape(b, Q, linX(b, O(s * WAND, 0, k1)[0], x0, [[0, fern], [1, nah]]), kante, lw);
    // Fenster der Straßenwand, in der Tiefe gleich verteilt
    const n = 5, zeilen = Math.floor((h - 120) / 74), z = q => 1 / mix(1 / k1, 1 / k0, q);
    for (let a = 0; a < n; a++) for (let q = 0; q < zeilen; q++) { const an = r() < 0.4; if (k0 < 0.12) continue; const ka = z((a + 0.24) / n), kb = z((a + 0.8) / n), hu = 124 + q * 74; b.fillStyle = an ? misch("#fff0b4", "#ffc870", d) : `rgba(30,14,80,${0.12 + 0.2 * d})`; b.beginPath(); poly([O(s * WAND, hu, ka), O(s * WAND, hu + 42, ka), O(s * WAND, hu + 42, kb), O(s * WAND, hu, kb)])(b); b.fill(); }
    // Läden im Erdgeschoss
    b.fillStyle = misch("#ffe2a0", "#ffb765", d); b.beginPath(); poly([O(s * WAND, 10, k1), O(s * WAND, 74, k1), O(s * WAND, 74, k0), O(s * WAND, 10, k0)])(b); b.globalAlpha = 0.75; b.fill(); b.globalAlpha = 1;
    b.beginPath(); zug(b, [O(s * WAND, 86, k1), O(s * WAND, 86, k0)]); strich(b, 12 * k0, kante);
    // Kantenlicht der tiefen Sonne: Dachkante zur Straße
    b.beginPath(); zug(b, [O(s * WAND, h - 7, k1), O(s * WAND, h - 7, k0)]); strich(b, 1.5 + 3 * k0, "rgba(255,226,170,.9)");
    if (vorn) eckhaus(b, s, x0, y0, yb, r);
  }
}
/** Stirnseite des Eckhauses, die man groß sieht */
function eckhaus(b, s, x0, y0, yb, r) {
  // Abendlicht um die Hausecke, Wandpfeiler und Gesims
  const breit = 700, xx = s < 0 ? x0 - breit : x0; b.fillStyle = linX(b, x0, x0 + s * 250, [[0, "rgba(255,150,130,.5)"], [1, "rgba(255,150,130,0)"]]); b.fillRect(xx, y0 + 2, breit, yb - y0 - 4);
  for (let i = 0; i < 4; i++) { const x = x0 + s * (13 + i * 186); b.fillStyle = "rgba(255,190,190,.13)"; b.fillRect(x - 9, y0, 18, yb - y0 - 60); b.fillStyle = "rgba(20,8,60,.28)"; b.fillRect(x + (s < 0 ? -15 : 9), y0, 6, yb - y0 - 60); }
  b.fillStyle = "rgba(20,8,60,.3)"; b.fillRect(xx, y0 + 16, breit, 9); shape(b, box(s < 0 ? x0 - breit : x0 - 9, y0 - 5, breit + 9, 20, 3), linX(b, x0, x0 + s * 420, [[0, "#d987b0"], [1, "#6a4aa6"]]), "#1d1547", 4);
  // Fensterreihen
  for (let y = y0 + 40, j = 0; y < yb - 112; y += 58, j++) for (let i = 0; i < 9; i++) { const x = x0 + s * (52 + i * 55 + Math.floor(i / 3) * 21), an = r() < 0.34, f = box(x - 17, y, 34, 36, 5); b.fillStyle = an ? "#ffc76c" : "rgba(20,10,60,.42)"; b.beginPath(); f(b); b.fill(); if (an) { glow(b, x, y + 18, 44, "255,190,100", 0.28); b.fillStyle = "rgba(120,50,60,.35)"; if (r() < 0.5) b.fillRect(x - 17, y, 11, 36); else { b.beginPath(); b.arc(x + 4, y + 28, 8, 0, TAU); b.rect(x - 7, y + 32, 22, 4); b.fill(); } } b.beginPath(); b.moveTo(x, y); b.lineTo(x, y + 36); b.moveTo(x - 17, y + 13); b.lineTo(x + 17, y + 13); strich(b, 2.5, an ? "rgba(110,50,80,.55)" : "rgba(150,120,210,.28)"); b.fillStyle = "rgba(255,205,195,.5)"; b.fillRect(x - 20, y + 37, 40, 3.5); b.fillStyle = "rgba(20,8,60,.35)"; b.fillRect(x - 20, y + 40.5, 40, 4); }
  // Laden mit Markise
  const lx = s < 0 ? x0 - 330 : x0 + 26, lb = 304, ly = yb - 82;
  shape(b, box(lx, ly + 14, lb, 68, 4), lin(b, ly, yb, [[0, "#ffe9ae"], [1, "#ff9f58"]]), "#1d1547", 4); glow(b, lx + lb / 2, ly + 60, 240, "255,190,110", 0.4);
  b.fillStyle = "rgba(90,40,90,.45)"; for (const [x, h] of [[24, 34], [58, 26], [196, 40], [250, 28]]) { b.beginPath(); b.roundRect(lx + x, yb - 6 - h, 22, h, 5); b.fill(); } b.beginPath(); b.moveTo(lx + lb * 0.42, ly + 14); b.lineTo(lx + lb * 0.42, yb); b.moveTo(lx + lb * 0.6, ly + 14); b.lineTo(lx + lb * 0.6, yb); strich(b, 4, "#1d1547");
  const n = 12, w = (lb + 20) / n; for (let i = 0; i < n; i++) { const x = lx - 10 + i * w; shape(b, q => { q.moveTo(x + 3, ly - 8); q.lineTo(x + w - 1, ly - 8); q.lineTo(x + w, ly + 18); q.arc(x + w / 2, ly + 18, w / 2, 0, PI); q.closePath(); }, i % 2 ? (s < 0 ? TUERK : KOR) : "#fff1e2", "#1d1547", 2.5); }
  // Dachkante und Hausecke im Gegenlicht
  b.beginPath(); b.moveTo(x0, y0 - 1); b.lineTo(x0 + s * 1200, y0 - 1); strich(b, 3.5, "rgba(255,214,180,.7)"); b.beginPath(); b.moveTo(x0 + s * 3, y0 + 18); b.lineTo(x0 + s * 3, yb - 2); strich(b, 5, "#ffd2a0");
}
/** Fahrspur: aus der Tiefe heran, an der Kreuzung nach außen */
const spur = (s, u, kq) => { const l = []; for (let i = 0; i <= 40; i++) { const k = 0.045 * (0.5 / 0.045) ** (i / 40); l.push([...O(s * u, 0, k), k]); } const [a, b] = [O(s * u, 0, 0.5), O(s * u, 0, kq * 0.98)], y = O(0, 0, kq)[1]; for (let i = 1; i <= 30; i++) { const q = i / 30, p = 1 - q, f = (A, B, C, D) => p ** 3 * A + 3 * p * p * q * B + 3 * p * q * q * C + q ** 3 * D; l.push([f(a[0], b[0], M + s * (u * kq + 190), M + s * 1150), f(a[1], b[1], y, y + 5), mix(0.5, kq, q)]); } return l; };
const SPUR = [[-1, 90, 0.95], [-1, 235, 0.82], [-1, 385, 0.7], [1, 90, 0.95], [1, 235, 0.82], [1, 385, 0.7]].map(([s, u, k]) => [s, spur(s, u, k)]);
const VERKEHR = 6.5;                                                                // Fahrsekunden je Takt
/** gefahrene Zeit und Tempo: bremst bei Gelb sanft ab, fährt bei Grün an */
function verkehr(p) { const a = TR - 0.5, b = TG + 0.5; if (p < a) return [p, 1]; if (p < TR) { const q = (p - a) / 0.5; return [a + 0.5 * (q - q * q / 2), 1 - q]; } if (p < TG) return [a + 0.25, 0]; if (p < b) { const q = (p - TG) / 0.5; return [a + 0.25 + 0.25 * q * q, q]; } return [a + 0.5 + p - b, 1]; }
function lichtspuren(c, p) {
  const [weg, v] = verkehr(p); c.save(); c.lineCap = "butt"; c.globalCompositeOperation = "lighter"; const st = (l, w, col) => { for (let i = 0; i < l.length - 1; i += 3) { const e = Math.min(l.length - 1, i + 3); c.beginPath(); zug(c, l.slice(i, e + 1)); strich(c, w * l[e][2], col); } };
  SPUR.forEach(([s, l], n) => {
    const col = s < 0 ? "255,196,92" : "178,128,255", hell = s < 0 ? "255,240,196" : "232,214,255"; st(l, 6, `rgba(${col},.3)`);
    const N = 4, L = l.length - 1; for (let i = 0; i < N; i++) {
      const f0 = (i / N + n * 0.083 + weg / VERKEHR * 7 / N) % 1, f = s < 0 ? f0 : 1 - f0, len = (0.035 + 0.3 * v) * (s < 0 ? -1 : 1), T = 9;
      for (let q = 0; q < T; q++) { const a = f + len * (q + 1) / T, b = f + len * q / T, pt = z => { const y = clamp(z, 0, 1) * L, g = Math.min(L - 1, Math.floor(y)); return [0, 1, 2].map(m => mix(l[g][m], l[g + 1][m], y - g)); }; if ((a < 0 && b < 0) || (a > 1 && b > 1)) continue; const A = pt(a), B = pt(b), al = (1 - q / T) ** 1.3; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); strich(c, 20 * B[2], `rgba(${col},${0.3 * al})`); strich(c, 6.5 * B[2], `rgba(${hell},${0.95 * al})`); }
      if (f > 0 && f < 1) { const y = f * L, g = Math.min(L - 1, Math.floor(y)), [x, yy, k] = l[g]; glow(c, x, yy, 34 * k, hell, 0.8); }
    }
  }); c.restore();
}
/** Signalbrücke bei k: zwei Masten, Fachwerkträger, Signal in der Mitte */
function bruecke(c, j, l, t) {
  const k = NAH[j], f = farbe(l, j), puls = Math.max(0, 1 - seitUm(l, j) / 0.35), d = smooth((k - 0.05) / 0.6), hell = misch("#f3a59c", "#8f7bd6", d), dunkel = misch("#c9748f", "#43318a", d), li = misch("#a85c86", "#120d38", d);
  c.save(); c.translate(M, VY); c.scale(k, k); const lw = Math.max(5, 2.2 / k), U = 832;
  for (const s of [-1, 1]) {
    shape(c, box(s * U - 17, BD - 548, 34, 548, 6), linX(c, s * U - 17, s * U + 17, s < 0 ? [[0, dunkel], [0.6, hell], [1, "#ffcfae"]] : [[0, "#ffcfae"], [0.4, hell], [1, dunkel]]), li, lw); shape(c, box(s * U - 30, BD - 26, 60, 28, 5), dunkel, li, lw);
    shape(c, poly([[s * (U - 12), BD - 440], [s * (U - 100), BD - 512], [s * (U - 78), BD - 512], [s * (U - 12), BD - 462]]), hell, li, lw * 0.8);
  }
  shape(c, box(-U - 26, BD - 556, 2 * U + 52, 14, 4), hell, li, lw); shape(c, box(-U - 10, BD - 516, 2 * U + 20, 12, 4), dunkel, li, lw);
  if (k > 0.15) { c.beginPath(); for (let x = -U + 30, i = 0; x < U - 20; x += 44, i++) { c.moveTo(x, i % 2 ? BD - 540 : BD - 516); c.lineTo(x + 44, i % 2 ? BD - 516 : BD - 540); } strich(c, 11, li); strich(c, 5, hell); }
  c.beginPath(); c.moveTo(-U, BD - 508); c.lineTo(U, BD - 508); strich(c, 3.5, "rgba(255,206,160,.9)");
  for (const x of [-130, 130]) shape(c, box(x - 9, BD - 512, 18, 34, 3), dunkel, li, lw * 0.8);
  at(c, 0, BD - 408, j ? 0 : Math.sin(t * 1.1) * 0.006, 1, () => signal(c, f, puls, lw, j ? 0.55 : 0.8));
  c.restore();
}
const himmel = (c, x0, x1, y0) => { c.fillStyle = lin(c, y0, VY + 20, [[0, "#35216f"], [0.28, "#7a3a97"], [0.56, "#e0608f"], [0.8, "#ff956f"], [1, "#ffd899"]]); c.fillRect(x0, y0, x1 - x0, VY + 120 - y0); };
/** Kulisse, die steht: Himmel, Sonne, ferne Türme, Häuserflucht, nasse Straße */
function kulisse(b, x0, x1, y0) {
  himmel(b, x0, x1, y0);
  inside(b, box(x0, y0, x1 - x0, VY + 60 - y0, 0), () => { for (let i = 0; i < 15; i++) { const a = PI + (i + 0.5) / 15 * PI; b.beginPath(); b.moveTo(M, VY - 20); b.lineTo(M + Math.cos(a - 0.045) * 1300, VY + Math.sin(a - 0.045) * 1300); b.lineTo(M + Math.cos(a + 0.045) * 1300, VY + Math.sin(a + 0.045) * 1300); b.closePath(); b.fillStyle = "rgba(255,214,150,.09)"; b.fill(); } });
  for (const [x, y, r] of [[M - 330, -120, 1], [M + 250, -40, 1.25], [M + 420, -190, 0.8], [M - 210, 20, 0.7]]) { for (const [dx, dy, w, h] of [[0, 0, 150, 13], [46, -14, 100, 11], [-40, 13, 110, 9]]) { b.fillStyle = "rgba(255,196,170,.42)"; b.beginPath(); b.roundRect(x + (dx - w / 2) * r, y + dy * r, w * r, h * r, h * r / 2); b.fill(); } }
  glow(b, M, VY - 20, 470, "255,226,150", 0.95); shape(b, ell(M, VY - 16, 128), lin(b, VY - 144, VY + 100, [[0, "#fffbe0"], [1, "#ffcf7e"]]), null);
  // ferne Türme im Dunst
  const r = K.rng(41); for (let x = M - 520; x < M + 520;) { const w = r(26, 54), d = Math.abs(x + w / 2 - M), h = r(20, 60) + smooth((d - 90) / 330) * 170; if (d > 66) { b.fillStyle = lin(b, VY - h, VY, [[0, "#f0828a"], [1, "#ffb98c"]]); b.beginPath(); b.roundRect(x, VY - h, w, h + 12, 3); b.fill(); } x += w + r(-6, 8); }
  // Boden der Prachtstraße bis zur Feldkante: nass, spiegelt den Himmel
  b.fillStyle = lin(b, VY, FT, [[0, "#ffcf92"], [0.18, "#e58a96"], [0.55, "#7d569f"], [1, "#4b3a80"]]); b.fillRect(x0, VY + 2, x1 - x0, FT - VY + 4);
  for (const s of [-1, 1]) { b.fillStyle = "rgba(214,190,255,.24)"; b.beginPath(); poly([O(s * 560, 0, 0.03), O(s * WAND, 0, 0.03), O(s * WAND, 0, ECKE), O(s * 560, 0, ECKE)])(b); b.fill(); }
  flucht(b, -1, 23, 560); flucht(b, 1, 57, 930);
  dach(b);
  // Gehweg der Eckhäuser und Zebrastreifen an der Einmündung
  for (const s of [-1, 1]) { const [x, y] = O(s * 560, 0, ECKE); b.fillStyle = "#8f7cc4"; b.fillRect(s < 0 ? x0 : x, y - 2, s < 0 ? x - x0 : x1 - x, 9); b.fillStyle = "#ffc9a0"; b.fillRect(s < 0 ? x0 : x, y - 3, s < 0 ? x - x0 : x1 - x, 2.5); }
  b.fillStyle = "rgba(255,236,226,.6)"; for (let u = -510; u < 520; u += 86) { b.beginPath(); poly([O(u, 0, 0.5), O(u + 46, 0, 0.5), O(u + 46, 0, 0.575), O(u, 0, 0.575)])(b); b.fill(); }
  glow(b, M, VY + 8, 420, "255,232,170", 0.8, 0.22);
}
/** Dachgarten auf dem linken Eckhaus: Wassertank mit Kantenlicht, Antenne, Wäscheleine */
function dach(b) {
  const y = O(0, 560, ECKE)[1], T = 176; for (const x of [T - 34, T + 34]) { b.beginPath(); b.moveTo(x, y); b.lineTo(x * 0.94 + T * 0.06, y - 44); strich(b, 8, "#1d1547"); }
  shape(b, box(T - 46, y - 112, 92, 72, 6), linX(b, T - 46, T + 46, [[0, "#432f86"], [0.72, "#6b4aa6"], [1, "#ffbe96"]]), "#1d1547", 5); shape(b, poly([[T - 56, y - 110], [T, y - 150], [T + 56, y - 110]]), linX(b, T - 56, T + 56, [[0, "#4c3692"], [0.6, "#8258b0"], [1, "#ffd0a0"]]), "#1d1547", 5); b.beginPath(); b.moveTo(T - 44, y - 76); b.lineTo(T + 44, y - 76); strich(b, 3, "#1d1547");
  b.beginPath(); b.moveTo(320, y); b.lineTo(320, y - 78); b.moveTo(304, y - 62); b.lineTo(336, y - 62); b.moveTo(308, y - 48); b.lineTo(332, y - 48); strich(b, 5, "#1d1547");
}

// ---------- Leben am Rand: alles, was in der Luft ist, bleibt bei Rot hängen ----------
const L4 = 4.5, glied = (c, pts, w, col) => { c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]); else c.lineTo(...pts[1]); strich(c, w + L4 * 2, INK); strich(c, w, col); };
/** Skaterin, 0,0 = Boden unter dem Brett, fährt nach +x; hocke 0..1, luftig 0..1, wink: Winken in der Luft */
function skaterin(c, { hocke = 0, luftig = 0, wink = 0, schub = 0, t = 0 }) {
  const by = -13, h = mix(0, 20, hocke), kipp = -0.34 * luftig;
  at(c, 0, by, kipp, 1, () => { for (const x of [-25, 25]) shape(c, ell(x, 7, 7.5), "#fff4d8", INK, 4); shape(c, q => { q.moveTo(-50, -9); q.quadraticCurveTo(-40, 0, -28, 0); q.lineTo(28, 0); q.quadraticCurveTo(42, 0, 50, -9); q.lineTo(47, -14); q.quadraticCurveTo(38, -7, 28, -7); q.lineTo(-28, -7); q.quadraticCurveTo(-38, -7, -47, -14); q.closePath(); }, KOR, INK, 4.5); });
  const hx = -4, hy = -60 + h - 10 * luftig, fl = [-24, by - 9 + 24 * 0.33 * luftig], fr = [22 + schub * 14, by - 9 - 22 * 0.33 * luftig];
  glied(c, [[hx - 5, hy], [-30, hy + 16], fl], 14, "#3e3c86"); glied(c, [[hx + 6, hy], [28, hy + 10], fr], 14, "#5452ae");
  for (const [x, y] of [fl, fr]) at(c, x + 4, y - 1, kipp, 1, () => shape(c, box(-13, -8, 25, 11, [5, 8, 3, 3]), "#fff", INK, 4));
  // hinterer Arm, Rumpf, vorderer Arm
  const sx = hx + 4, sy = hy - 40; glied(c, [[sx - 6, sy + 8], [sx - 34, sy + 10], [sx - 44, sy + 22 - 34 * luftig]], 11, "#e0a512"); 
  shape(c, q => { q.moveTo(hx - 15, hy + 7); q.quadraticCurveTo(hx - 21, hy - 26, sx - 14, sy - 3); q.quadraticCurveTo(sx, sy - 11, sx + 15, sy - 2); q.quadraticCurveTo(hx + 22, hy - 20, hx + 17, hy + 7); q.closePath(); }, linX(c, hx - 18, hx + 20, [[0, "#e8a514"], [0.55, GELB], [1, "#fff0a6"]]), INK, L4);
  const w = Math.sin(t * 9) * 0.35 * wink, hand = wink > 0.02 ? [mix(sx + 46, sx + 50 + w * 26, wink), mix(sy + 16, sy - 30, wink)] : [sx + 46, sy + 16 - 26 * luftig]; glied(c, [[sx + 8, sy + 8], [sx + 34, sy + 14], hand], 11, GELB); shape(c, ell(hand[0], hand[1], 7.5), "#c98358", INK, 4);
  // Kopf mit Zopf und Helm; der Zopf steht in der Luft nach oben
  const kx = sx + 4, ky = sy - 25; c.beginPath(); c.moveTo(kx - 14, ky + 2); c.quadraticCurveTo(kx - 34, ky + mix(8, -6, luftig), kx - 42, ky + mix(24, -26, luftig)); strich(c, 20, INK); strich(c, 11, "#4a2320");
  shape(c, ell(kx, ky, 20.5), linX(c, kx - 20, kx + 20, [[0, "#a86542"], [0.6, "#d08c5f"], [1, "#ffd0a0"]]), INK, L4); c.fillStyle = INK; for (const x of [6, 15]) { c.beginPath(); c.ellipse(kx + x, ky + 2, 2.6, 3.8, 0, 0, TAU); c.fill(); } c.beginPath(); c.arc(kx + 9, ky + 8, 5, 0.2, PI - 0.4); strich(c, 3, INK);
  shape(c, q => { q.moveTo(kx - 23, ky - 1); q.bezierCurveTo(kx - 26, ky - 34, kx + 24, ky - 36, kx + 24, ky - 5); q.quadraticCurveTo(kx, ky - 9, kx - 23, ky - 1); q.closePath(); }, linX(c, kx - 24, kx + 24, [[0, "#1f8f9a"], [0.6, TUERK], [1, "#b8fff2"]]), INK, L4);
}
/** Nach dem Regen tropft es von der Brücke; bei Rot hängen die Tropfen wie Perlen in der Luft */
function tropfen(c, p) { const lu = luft(p); for (let i = 0; i < 15; i++) { const [a, b] = K.streu(i + 5), x = 70 + a * 1620, u = (lu / 1.75 + b) % 1, y = -196 + 540 * u * u; if (Math.abs(x - M) < 260 || y > FT - 8) continue; const l = 5 + 9 * u; shape(c, q => { q.moveTo(x, y - l); q.bezierCurveTo(x + 5, y, x + 5, y + 7, x, y + 7); q.bezierCurveTo(x - 5, y + 7, x - 5, y, x, y - l); q.closePath(); }, "#fff4ea", "rgba(40,20,96,.75)", 2.5); } }
/** Taube im Flug, 0,0 = Körpermitte; flug: Flügelschlag -1..1, sitzt: Flügel angelegt */
function taube(c, s, flug, sitzt, dir = 1) {
  c.save(); c.scale(dir * s, s); if (!sitzt) { shape(c, q => { q.moveTo(-12, -4); q.quadraticCurveTo(-26, -20 - 40 * flug, -4, -14 - 54 * flug); q.quadraticCurveTo(10, -26 - 18 * flug, 14, -4); q.closePath(); }, "#9d8fd6", INK, 4); }
  shape(c, q => { q.moveTo(-46, 4); q.lineTo(-24, -6); q.quadraticCurveTo(4, -20, 20, -18); q.bezierCurveTo(22, -34, 44, -32, 42, -16); q.lineTo(51, -12); q.lineTo(42, -8); q.quadraticCurveTo(34, 14, 4, 13); q.quadraticCurveTo(-16, 13, -46, 12); q.closePath(); }, lin(c, -30, 14, [[0, "#fff3ea"], [0.5, "#d9d0f5"], [1, "#8d7cc6"]]), INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(33, -19, 3, 0, TAU); c.fill();
  if (sitzt) { shape(c, q => { q.moveTo(-34, 4); q.quadraticCurveTo(-6, -16, 12, -4); q.quadraticCurveTo(4, 12, -34, 4); q.closePath(); }, "#a596dc", INK, 3.5); } else shape(c, q => { q.moveTo(-14, -2); q.quadraticCurveTo(-40, -26 * flug, -30, -20 - 58 * flug); q.quadraticCurveTo(0, -30 - 22 * flug, 12, -2); q.closePath(); }, "#f2ecff", INK, 4);
  c.restore();
}
/** Pizzabäckerin hinter dem Stand; teig: Höhe des Teigs über den Händen, 0,0 = Boden Mitte */
function pizzastand(c, t, p) {
  const lu = luft(p), rot = p >= TR && p < TG;
  // Wurfplan in Luftzeit: hoch zum Rotlicht, danach fällt der Teig auf die Mütze
  let H = 0, dreh = lu * 7, platt = 0; const wurf = (a, b, h) => { const q = stueck(lu, a, b); return q > 0 && q < 1 ? 4 * h * q * (1 - q) : 0; };
  H = wurf(0.4, 1.2, 60) + wurf(1.85, 2.95, 132) + wurf(5.2, 6, 60) + wurf(6.15, 6.95, 60); platt = lu > 2.86 && lu < 4.6 ? smooth((lu - 2.86) / 0.08) * (1 - smooth((lu - 4.3) / 0.3)) : 0;
  const stups = rot ? Math.max(0, Math.sin((p - TR - 0.6) * 3.4)) * smooth((p - TR - 0.6) / 0.2) : 0, arm = H > 4 ? 1 : 0.35, blick = H > 20 ? 1 : 0;
  c.save(); const sch = -152 - 2 * Math.sin(t * 3);
  // Arme, Körper, Kopf
  for (const s of [-1, 1]) glied(c, [[s * 22, -104], [s * 46, -112], [s * mix(34, 40, arm), mix(-96, -168 - (s > 0 ? stups * 26 : 0), arm)]], 12, "#fff");
  shape(c, box(-30, -122, 60, 66, 18), linX(c, -30, 30, [[0, "#ffe0c0"], [0.3, "#fff"], [1, "#cfc4ec"]]), INK, L4); shape(c, poly([[-12, -120], [12, -120], [0, -106]]), ROT, INK, 3.5);
  shape(c, ell(0, sch + 6, 23), linX(c, -23, 23, [[0, "#ffd9ae"], [0.4, "#f0b083"], [1, "#c27d64"]]), INK, L4);
  c.fillStyle = INK; for (const x of [-8, 8]) { c.beginPath(); c.ellipse(x, sch + 5 - blick * 6, 2.8, 4, 0, 0, TAU); c.fill(); } if (blick) shape(c, ell(0, sch + 16, 4, 4.6), "#7a1f2b", INK, 3); else { c.beginPath(); c.arc(0, sch + 12, 7, 0.25, PI - 0.25); strich(c, 3.4, INK); } c.fillStyle = "rgba(255,90,90,.45)"; for (const x of [-15, 15]) { c.beginPath(); c.arc(x, sch + 13, 4, 0, TAU); c.fill(); }
  shape(c, q => { q.moveTo(-20, sch - 8); q.lineTo(-19, sch - 24); q.bezierCurveTo(-42, sch - 34, -26, sch - 58, -8, sch - 50); q.bezierCurveTo(0, sch - 64, 24, sch - 60, 22, sch - 46); q.bezierCurveTo(40, sch - 42, 34, sch - 24, 19, sch - 23); q.lineTo(20, sch - 8); q.quadraticCurveTo(0, sch - 3, -20, sch - 8); q.closePath(); }, linX(c, -30, 32, [[0, "#ffe2c4"], [0.35, "#fff"], [1, "#cbbdf0"]]), INK, L4);
  // Teig: hängt als Scheibe in der Luft oder liegt über der Mütze
  const ty = platt > 0 ? sch - 50 : -186 - H, kip = 0.24 * Math.sin(dreh * 1.3), rx = 52;
  if (rot) glow(c, 0, ty, 100, "255,214,190", 0.6);
  at(c, 0, ty, platt > 0 ? 0.08 : kip, 1, () => {
    if (platt > 0) shape(c, q => { q.moveTo(-34, -6); q.bezierCurveTo(-30, -26, 30, -26, 34, -6); q.bezierCurveTo(46, 10, 40, 34, 32, 32); q.bezierCurveTo(24, 28, 24, 10, 10, 12); q.bezierCurveTo(-2, 14, -4, 26, -14, 24); q.bezierCurveTo(-22, 20, -20, 12, -26, 22); q.bezierCurveTo(-34, 36, -46, 20, -34, -6); q.closePath(); }, lin(c, -24, 34, [[0, "#fff6da"], [1, "#eec48a"]]), INK, L4);
    else { shape(c, ell(0, 5, rx, 15), "#dca769", INK, L4); shape(c, ell(0, 0, rx, 14), lin(c, -14, 14, [[0, "#fff8e0"], [1, "#f6d7a0"]]), INK, 3.5); shape(c, ell(0, 1, rx * 0.72, 8.5), "#ff8a5c", null); for (const [x, y] of [[-20, 0], [2, 4], [20, -1]]) shape(c, ell(x, y, 6.5, 3), "#fff1b8", null); }
  });
  // Stand mit Ofenlicht
  K.schatten(c, 0, 104, 0.4, 2); for (const x of [-58, 58]) { shape(c, ell(x, -11, 14), "#2b2550", INK, 5); shape(c, ell(x, -11, 5), HELLA, null); }
  shape(c, box(-88, -78, 176, 62, 9), linX(c, -88, 88, [[0, "#ffb08a"], [0.25, "#f0605c"], [1, "#a83460"]]), INK, 5.5); shape(c, box(-98, -90, 196, 18, 7), linX(c, -98, 98, [[0, "#fff6e4"], [1, "#d3c4f0"]]), INK, 5);
  shape(c, q => { q.moveTo(-34, -22); q.lineTo(-34, -42); q.arc(0, -42, 34, PI, 0); q.lineTo(34, -22); q.closePath(); }, "#2a1236", INK, 4.5); inside(c, box(-31, -70, 62, 46, 20), () => { glow(c, 0, -26, 44, "255,150,40", 1); for (const x of [-14, 2, 16]) { const h = 18 + 7 * Math.sin(t * 7 + x); shape(c, q => { q.moveTo(x - 9, -22); q.quadraticCurveTo(x - 8, -22 - h * 0.6, x, -22 - h); q.quadraticCurveTo(x + 8, -22 - h * 0.6, x + 9, -22); q.closePath(); }, "#ffd048", null); } });
  c.restore();
}
function hydrant(c) { K.schatten(c, 0, 30, 0.35, 2); shape(c, box(-22, -9, 44, 11, 4), "#c22a4e", INK, 4.5); shape(c, box(-15, -48, 30, 42, 4), linX(c, -15, 15, [[0, "#b9264d"], [0.55, "#f34a5c"], [1, "#ffc2a0"]]), INK, 4.5); shape(c, box(-24, -38, 48, 13, 5), linX(c, -24, 24, [[0, "#b9264d"], [0.6, "#f34a5c"], [1, "#ffc2a0"]]), INK, 4.5); shape(c, q => { q.moveTo(-18, -48); q.quadraticCurveTo(0, -72, 18, -48); q.closePath(); }, "#f34a5c", INK, 4.5); }
const TAUBEN = [[205, -32, 173, 1.02, 0], [292, 10, 246, 0.9, 0.05], [374, 28, 118, 1.12, 0.02], [456, 46, 214, 0.86, 0.06], [540, 20, 300, 1, 0.03]];
function tauben(c, p, t) {
  const lu = luft(p); TAUBEN.forEach(([x, ax, ay, s, v], i) => { const u = stueck(lu, 1.98 + v, 6.1 + v * 3), q = 1 - (1 - u) ** 2, flug = u > 0 && u < 1, sitzY = O(0, 556, 1)[1] - 13 * s;
    const px = x + ax * Math.sin(TAU * q) * (1 + 0.6 * smooth((q - 0.3) / 0.3)), py = sitzY + ay * Math.sin(PI * q), dir = flug ? (Math.cos(TAU * q) * ax > 0 ? 1 : -1) : i % 2 ? -1 : 1;
    at(c, px, py + (flug ? 0 : Math.max(0, Math.sin(t * 2 + i * 2)) * 2), 0, 1, () => taube(c, s, Math.sin(lu * 21 + i * 1.9) * 0.9, !flug, dir)); });
}
function skate(c, p, t) {
  const lu = luft(p), T0 = 2.02, T1 = 2.78, hin = lu < 3.7, x = hin ? mix(-150, 352, lu / T0) + 0 : 0, X = lu < T0 ? x : lu < T1 ? mix(352, 508, stueck(lu, T0, T1)) : lu < 3.7 ? mix(508, 610, eo(stueck(lu, T1, 3.7))) : mix(610, -170, stueck(lu, 3.7, 6.5) ** 1.35);
  const q = stueck(lu, T0, T1), h = 4 * 96 * q * (1 - q), rot = p >= TR && p < TG, duck = Math.max(1 - Math.abs(lu - T0) / 0.3, 1 - Math.abs(lu - T1 - 0.1) / 0.28, 0), y = FT - 9;
  if (X < -140) return; if (rot) glow(c, X, y - h - 70, 130, "255,214,190", 0.5); K.schatten(c, X, 46 - h * 0.12, 0.34 - h * 0.0012, y + 2); at(c, X, y - h, 0, 1, () => { c.scale(hin ? 1.06 : -1.06, 1.06); skaterin(c, { hocke: smooth(duck), luftig: Math.sin(q * PI), wink: rot ? smooth((p - TR - 0.7) / 0.3) * (1 - smooth((p - TG + 0.4) / 0.3)) : 0, t }); });
}

/** Spiegelbild eines Lichts auf nassem Boden: weiche Säule, darin schmale wandernde Glanzstreifen */
function spiegel(c, x0, x1, y0, y1, w, rgb, t) {
  c.save(); c.globalCompositeOperation = "lighter"; at(c, mix(x0, x1, 0.4), mix(y0, y1, 0.36), 0, 1, () => { c.scale(1, (y1 - y0) / w / 2.6); glow(c, 0, 0, w * 1.5, rgb, 0.42); });
  for (let i = 0; i < 34; i++) { const [a, b] = K.streu(i + 2), q = i / 33, y = y0 + q ** 1.3 * (y1 - y0), l = w * (0.35 + 0.5 * a) * (0.7 + 0.3 * Math.sin(t * 2 + i * 1.7)) * (1 + q * 0.4), x = mix(x0, x1, q) + (b - 0.5) * w * 0.8; c.beginPath(); c.moveTo(x - l, y); c.lineTo(x + l, y); strich(c, 2 + 3 * q, `rgba(${rgb},${0.34 * (1 - q * 0.75)})`); } c.restore();
}

// ---------- Arena ----------
const BR = 36, HOF = 80, RUHE = [1268, 235], ZIEL = 1450, ERDE = 1400;             // Ballradius, Lichtscheibe, Haltepunkt, Landestelle, Schwerkraft
const arena = {
  bg(b, R) {
    b.lineJoin = b.lineCap = "round"; const B = R.x1 - R.x0; kulisse(b, R.x0, R.x1, R.y0);
    K.boden(b, R, "#b6a9dc", "#a094cd", null, "#241a52");
    b.save(); b.beginPath(); b.rect(R.x0, FT, B, R.y1 - FT); b.clip();
    // warmes Licht aus der Straßenflucht, die Häuser werfen lange Schatten nach vorn
    b.fillStyle = lin(b, FT, R.y1, [[0, "rgba(255,196,150,.75)"], [1, "rgba(255,190,150,.12)"]]); b.beginPath(); zug(b, [[M - 372, FT], [M + 372, FT], [M + 760, R.y1], [M - 760, R.y1]]); b.fill();
    for (const s of [-1, 1]) { b.fillStyle = lin(b, FT, R.y1, [[0, "rgba(38,22,100,.42)"], [1, "rgba(38,22,100,.08)"]]); b.beginPath(); zug(b, [[M + s * 372, FT], [M + s * 1500, FT], [M + s * 1500, R.y1], [M + s * 760, R.y1]]); b.fill(); }
    const r = K.rng(9); for (let i = 0; i < 220; i++) { b.fillStyle = i % 2 ? "rgba(50,34,110,.16)" : "rgba(255,240,236,.3)"; b.beginPath(); b.ellipse(r(R.x0, R.x1), r(FT, R.y1), r(2, 5), r(1, 2.2), 0, 0, TAU); b.fill(); }
    b.restore(); K.fieldLines(b, "rgba(60,36,120,.35)", R); b.save(); b.translate(0, -2.5); K.fieldLines(b, "#fff4ea", R); b.restore();
    // Zwei flache Pfützen spiegeln den Abendhimmel
    for (const [x, y, w, h] of [[262, 486, 116, 20], [1206, 694, 128, 17]]) { const P = q => { q.moveTo(x - w, y + 2); q.bezierCurveTo(x - w * 0.96, y - h * 0.9, x - w * 0.5, y - h * 0.6, x - w * 0.3, y - h * 0.86); q.bezierCurveTo(x, y - h * 1.2, x + w * 0.5, y - h * 1.1, x + w * 0.66, y - h * 0.5); q.bezierCurveTo(x + w * 0.8, y - h * 0.2, x + w * 1.1, y - h * 0.3, x + w * 1.06, y + h * 0.2); q.bezierCurveTo(x + w, y + h * 0.9, x + w * 0.4, y + h * 0.7, x + w * 0.1, y + h * 0.95); q.bezierCurveTo(x - w * 0.3, y + h * 1.15, x - w * 1.02, y + h * 0.9, x - w, y + 2); q.closePath(); }; b.save(); b.translate(0, 3.5); shape(b, P, "rgba(255,244,238,.55)", null); b.restore(); shape(b, P, lin(b, y - h, y + h, [[0, "#7c62b4"], [0.6, "#c583ae"], [1, "#f5b39c"]]), null); inside(b, P, () => { b.beginPath(); b.moveTo(x - w * 0.62, y + h * 0.2); b.lineTo(x - w * 0.1, y + h * 0.2); b.moveTo(x + w * 0.05, y - h * 0.35); b.lineTo(x + w * 0.4, y - h * 0.35); strich(b, 3, "rgba(255,250,240,.7)"); }); }
    // Bordstein
    shape(b, box(R.x0 - 10, FT - 13, B + 20, 17, 3), lin(b, FT - 13, FT + 4, [[0, "#ffe9dc"], [0.45, "#c9b6e8"], [1, "#8a76bf"]]), INK, 5); b.beginPath(); for (let x = -200; x < 2000; x += 92) { b.moveTo(x, FT - 11); b.lineTo(x, FT + 1); } strich(b, 3, "rgba(40,24,96,.5)");
  },
  mid(c, s) {
    c.lineJoin = c.lineCap = "round"; const t = s.t, l = lauf(t), p = takt(t), rk = rotK(l), f0 = farbe(l, 0); if (FRISCH > 0) FRISCH--; BALLF = rk > 0.5 ? "r" : "g";
    lichtspuren(c, l.tor ? (rk > 0.3 ? 3 : 0.5 + t * 0.2) : p);
    for (let j = NAH.length - 1; j >= 0; j--) bruecke(c, j, l, t);
    // die Stadt nimmt die Farbe des Signals an
    c.save(); c.globalCompositeOperation = "soft-light"; if (rk > 0) { c.fillStyle = `rgba(255,20,60,${0.54 * rk})`; c.fillRect(-900, -900, 3600, 1900); } if (rk < 1) { c.fillStyle = `rgba(40,255,170,${0.2 * (1 - rk)})`; c.fillRect(-900, -900, 3600, 1900); } c.restore();
    // nasser Boden: Spiegelbild der Signale als flackernde Lichtbänder
    const rgb = LICHT[f0][3], ix = { r: -146, n: 0, g: 146 }[f0]; glow(c, M + ix * 0.8, FT + 60, 560, rgb, 0.5, 0.42);
    spiegel(c, M + ix, M + ix * 1.35, FT + 6, 720, 74, rgb, t);
    skate(c, p, t); at(c, 386, FT - 9, 0, 0.94, () => hydrant(c));
    at(c, 1578, FT - 6, 0, 1.08, () => pizzastand(c, t, p)); tropfen(c, p); tauben(c, p, t);
  },
};

// ---------- Bewegungsstudie: 10 Sekunden, ein Trick ----------
// Lupfer, Rot, die Gegnerin rennt zur Landestelle, die Schützin wartet unter dem Ball und köpft ihn beim ersten Grün anders
const wurf = (x0, y0, x1, y1, d, u) => { const vy = (y1 - y0 - 0.5 * ERDE * d * d) / d; return [mix(x0, x1, u / d), y0 + vy * u + 0.5 * ERDE * u * u]; };
const YB = G - BR, TK = 1.245, FLUG = 1.614, KOPF = TG + 0.05, bahn = u => wurf(835, YB, ZIEL, YB, FLUG, u);
const STEHT = bahn(TR - TK);
function ballOrt(p) {
  if (p < TK) { const q = stueck(p, 0.15, TK); return [545 + 290 * q * q * (1.6 - 0.6 * q), YB]; }
  if (p < TR) return bahn(p - TK); if (p < KOPF) return STEHT; const u = p - KOPF;
  if (u < 0.5) return wurf(...STEHT, 1613, 384, 0.5, u); if (u < 1.7) return wurf(1613, 384, 880, YB, 1.2, u - 0.5); if (u < 2.45) return wurf(880, YB, 650, YB, 0.75, u - 1.7); if (u < 2.9) return wurf(650, YB, 562, YB, 0.45, u - 2.45);
  return [mix(562, 545, eo((u - 2.9) / 0.7)), YB];
}
/** Weg aus Stützpunkten [Zeit, x]; sanft: an Halten weich */
const weg = (l, p) => { for (let i = 0; i < l.length - 1; i++) { const [a, x, s] = l[i], [b, y] = l[i + 1]; if (p <= b) { const q = stueck(p, a, b); return mix(x, y, s === 0 ? q : smooth(q)); } } return l[l.length - 1][1]; };
const sprung = (p, a, b, h) => { const q = stueck(p, a, b); return 4 * h * q * (1 - q); };
const WEG0 = [[0, 467], [0.15, 467], [TK, 757], [1.7, 800], [2.65, 800], [4.05, 1130], [4.95, 1130, 0], [5.93, 1330], [6.2, 1330], [8.36, 668], [8.42, 668, 0], [9.02, 467], [10, 467]], WEG1 = [[0, 1230], [0.1, 1230], [1.3, 1100], [1.55, 1100, 0], [2.2, 1070], [2.6, 1070], [3.8, ZIEL], [6.6, ZIEL], [9.2, 1230], [10, 1230]];
function lage(t) {
  const p = takt(t), x0 = p < TK ? ballOrt(p)[0] - 78 : weg(WEG0, p), x1 = weg(WEG1, p), [bx, by] = ballOrt(p);
  const h0 = sprung(p, 4.96, 5.92, 232) + sprung(p, 8.4, 9.02, 128) + sprung(p, 6.35, 6.7, 26), h1 = sprung(p, 1.52, 2.18, 170) + sprung(p, 5.52, 6.2, 200);
  const lf = (a, b) => (p > a && p < b ? 0.32 + 0.32 * Math.sin(p * 19) : 0);
  return { p: [
    { x: x0, h: h0, dir: p > 6.15 && p < 9.0 ? -1 : 1, mood: p < TK ? "" : p < TR ? "happy" : p < 2.75 ? "" : p < 4.1 ? "angry" : p < 4.9 ? "" : p < KOPF ? "angry" : p < 6 ? "happy" : p < 6.4 ? "sad" : "", kick: p > TK - 0.07 && p < TK + 0.25 ? 1 - Math.abs(p - TK - 0.06) / 0.2 : Math.max(lf(0.2, TK - 0.1), lf(2.8, 3.95), lf(6.45, 8.3)) },
    { x: x1, h: h1, dir: (p > 2.55 && p < 3.85) || (p > 5.75 && p < 6.5) ? 1 : -1, mood: p > 1.5 && p < 2.7 ? "" : p < 3.75 ? "angry" : p < KOPF ? "happy" : p < KOPF + 0.55 ? "" : p < 8 ? "happy" : "", kick: Math.max(lf(2.7, 3.7), lf(6.8, 9)) },
  ], b: { x: bx, y: by, r: BR, a: bx / 40, vx: 0, vy: 0 } };
}
/** schmal werdendes Lichtband hinter dem Ball durch die Punkte l */
function schweif(c, l, br, col, hell, rand = INK) {
  const n = l.length - 1; if (n < 2) return; const kante = f => { const a = [], b = []; l.forEach(([x, y], i) => { const [p, q] = [l[Math.max(0, i - 1)], l[Math.min(n, i + 1)]], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = br * f * smooth(i / n) + 0.6; a.push([x - (q[1] - p[1]) / d * w, y + (q[0] - p[0]) / d * w]); b.push([x + (q[1] - p[1]) / d * w, y - (q[0] - p[0]) / d * w]); }); return q => { zug(q, a); b.reverse().forEach(([x, y]) => q.lineTo(x, y)); q.closePath(); }; };
  if (rand) shape(c, kante(1), null, rand, 12); shape(c, kante(1), col, null); if (hell) shape(c, kante(0.5), hell, null);
}
const spurBis = (p, d, n = 18) => Array.from({ length: n + 1 }, (_, i) => ballOrt(Math.max(TK, p - d + d * i / n)));
/** Fahrbahnstriche entlang der Restbahn, bis zur Landestelle */
function restbahn(c, t, q) {
  const l = []; for (let i = 0; i <= 80; i++) l.push(bahn(mix(TR - TK, FLUG, i / 80))); const len = [0]; for (let i = 1; i < l.length; i++) len.push(len[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const pt = z => { const i = Math.min(l.length - 2, Math.max(0, len.findIndex(v => v > z) - 1)), k = (z - len[i]) / (len[i + 1] - len[i]); return [mix(l[i][0], l[i + 1][0], k), mix(l[i][1], l[i + 1][1], k)]; }, ges = len[len.length - 1], n = 6, a = HOF + 20, d = (ges - a - 34) / n;
  for (const [w, col] of [[21, INK], [12, GELB], [5, "#fff6c8"]]) for (let i = 0; i < n; i++) { const auf = smooth(q * 9 - i); if (auf <= 0) continue; const z = a + i * d + Math.sin(t * 5 - i * 0.9) * 3; c.beginPath(); zug(c, [0, 0.33, 0.66, 1].map(k => pt(z + d * 0.52 * k * auf))); strich(c, w * (0.8 + 0.07 * i), col); }
}
function hintenA(c, s) {
  const p = takt(s.t), l = lauf(s.t), [bx, by] = [s.b.x, s.b.y], rk = rotK(l);
  // Schlagschatten nach vorn: das Licht kommt aus der Straßenflucht und vom Signal
  for (const q of s.p) { const h = Math.max(0, G - 54 - q.y), k = 1 / (1 + h / 260), dx = clamp((q.x - M) * 0.09, -70, 70); c.fillStyle = `rgba(30,14,84,${0.34 * k})`; c.beginPath(); c.moveTo(q.x - 46 * k, G + 2); c.quadraticCurveTo(q.x - 58 + dx, G + 92, q.x + dx, G + 96); c.quadraticCurveTo(q.x + 58 + dx, G + 92, q.x + 46 * k, G + 2); c.closePath(); c.fill(); }
  const hb = G - by; c.fillStyle = `rgba(30,14,84,${0.34 / (1 + hb / 400)})`; c.beginPath(); c.ellipse(bx, G + 6, 34, 7, 0, 0, TAU); c.fill();
  // Grün: der Ball zieht ein grünes Lichtband
  if (rk < 0.5) { const nach = p > KOPF ? stueck(p, KOPF, KOPF + 0.14) * (1 - stueck(p, 6.5, 7.1)) : p > TK ? stueck(p, TK, TK + 0.15) : 0; if (nach > 0.02) { const a = p > KOPF ? Math.max(KOPF, p - 0.3) : Math.max(TK, p - 0.4), P = Array.from({ length: 19 }, (_, i) => ballOrt(mix(a, p, i / 18))); glow(c, bx, by, 130, "60,245,160", 0.7 * nach); schweif(c, P, 33 * nach, GRUEN, "#e2ffee"); } }
  // Kopfball: Stern im ersten Grün
  const st = (p - KOPF) / 0.28; if (st > 0 && st < 1) { const [x, y] = STEHT; shape(c, K.star(x - 6, y + 20, 60 + 40 * eo(st), (150 + 60 * eo(st)) * (1 - st * 0.4), 11, 0.2), "#fff", INK, 10); shape(c, K.star(x - 6, y + 20, 40 + 30 * eo(st), (104 + 50 * eo(st)) * (1 - st * 0.4), 11, 0.2), GRUEN, null); }
  if (rk <= 0.02) return;
  const auf = back(stueck(p, TR, TR + 0.3)), zu = 1 - stueck(p, TG, TG + 0.05); if (zu <= 0) return; c.globalAlpha = zu;
  // Landestelle: Markierung wie auf die Straße gemalt
  const e = smooth((p - TR - 0.3) / 0.4); if (e > 0) at(c, ZIEL, G + 4, 0, e, () => { c.save(); c.scale(1, 0.27); glow(c, 0, 0, 150, "255,206,60", 0.9); c.restore(); shape(c, ell(0, 0, 78, 20), "rgba(255,190,30,.42)", INK, 17); shape(c, ell(0, 0, 78, 20), null, GELB, 9); c.setLineDash([16, 14]); c.lineDashOffset = -s.t * 22; c.lineCap = "butt"; c.beginPath(); c.ellipse(0, 0, 50, 12, 0, 0, TAU); strich(c, 7, "#fff6c8"); c.setLineDash([]); c.lineCap = "round"; });
  // eingefrorene Flugspur mit Nachbildern
  schweif(c, spurBis(TR, 1.0, 26), 34, linX(c, STEHT[0] - 340, STEHT[0], [[0, "rgba(255,236,224,0)"], [0.5, "rgba(255,226,214,.4)"], [1, "rgba(255,246,238,.85)"]]), null, null);
  for (const [d, a] of [[0.7, 0.42], [0.44, 0.72]]) { const [x, y] = ballOrt(TR - d); shape(c, ell(x, y, BR * 0.9), `rgba(255,238,230,${a})`, `rgba(120,24,74,${a})`, 5); shape(c, K.star(x, y, 13, 16, 5, x / 40), `rgba(255,90,100,${a})`, null); }
  restbahn(c, s.t, stueck(p, TR + 0.1, TR + 0.7));
  // ruhige Lichtscheibe hinter dem Ball; ihr Rand läuft ab wie die Restzeit
  const R = HOF * auf, k = stueck(p, TR, TG); glow(c, bx, by, 210 * auf, "255,70,80", 0.75);
  if (R > 20) { shape(c, ell(bx, by, R), "#fff", INK, 8); shape(c, ell(bx, by, R - 2), "#4a3a86", null); c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, R - 2, -PI / 2, -PI / 2 + TAU * (1 - k)); c.closePath(); c.fillStyle = ROT; c.fill(); shape(c, ell(bx, by, R - 15), lin(c, by - 60, by + 60, [[0, "#fffdf6"], [1, "#ffdcd2"]]), INK, 5); }
  c.globalAlpha = 1;
}
function vornA(c, s) {
  const p = takt(s.t);
  // Pausezeichen am Rand der Scheibe
  if (p >= TR && p < TG) { const a = back(stueck(p, TR + 0.08, TR + 0.34)); if (a > 0.05) at(c, s.b.x + HOF * 0.74, s.b.y - HOF * 0.74, 0, a, () => { shape(c, ell(0, 0, 25), ROT, INK, 6); for (const x of [-10.5, 2.5]) shape(c, box(x, -11, 8, 22, 2.5), "#fff", null); }); }
  // Kantenlicht des Signals auf den Köpfen
  const rgb = LICHT[farbe(lauf(s.t), 0)][3]; for (const q of s.p) { const w = Math.atan2(-78 - q.y, M - q.x); c.beginPath(); c.arc(q.x, q.y, 47, w - 0.6, w + 0.6); strich(c, 5, `rgba(${rgb},.55)`); }
  // Staub hinter der, die bei Rot rennt
  for (const [q, a, b] of [[s.p[1], 2.72, 3.72], [s.p[0], 2.95, 3.9]]) { if (p < a || p > b + 0.35) continue; const e = smooth((p - a) / 0.2) * (1 - smooth((p - b) / 0.35)); if (e < 0.04) continue;
    const w = i => { const u = (i / 6 + p * 2.6) % 1, [r1, r2] = K.streu(i + 3); return [q.x - 62 - u * 128, G + 2 - 10 - r2 * 16 * u - 8 * u, (13 + r1 * 12) * (1 - u * 0.75) * e]; }; for (let i = 0; i < 6; i++) { const [x, y, r] = w(i); if (r > 2) shape(c, ell(x, y, r), "#fff", INK, 9); } for (let i = 0; i < 6; i++) { const [x, y, r] = w(i); if (r > 2) { shape(c, ell(x, y, r - 1), "#fff", null); shape(c, ell(x + 1, y + r * 0.35, r * 0.6, r * 0.38), "#dccff2", null); } }
    c.globalAlpha = e; c.beginPath(); for (const [y, z] of [[-66, 84], [-94, 54]]) { c.moveTo(q.x - 86, G + y); c.lineTo(q.x - 86 - z, G + y); } strich(c, 15, INK); strich(c, 7, "#fff"); c.globalAlpha = 1; }
  // Latte: Aufprall
  const lt = (p - KOPF - 0.5) / 0.3; if (lt > 0 && lt < 1) { c.beginPath(); for (const a of [-2.6, -2.1, -1.6, 2.6, 3.1]) { const r = 34 + 40 * eo(lt), z = 34 * (1 - lt); c.moveTo(1640 + Math.cos(a) * r, 402 + Math.sin(a) * r); c.lineTo(1640 + Math.cos(a) * (r + z), 402 + Math.sin(a) * (r + z)); } strich(c, 15, INK); strich(c, 7, GELB); }
}

// ---------- Kopf: Ampelina ----------
const HAUS = (c, r) => { c.beginPath(); c.roundRect(-r * 1.08, -r * 1.2, r * 2.16, r * 2.2, [r * 0.34, r * 0.34, r * 0.62, r * 0.62]); }, BALKEN = (c, r) => { c.beginPath(); c.roundRect(-r * 1.26, -r * 1.74, r * 2.52, r * 0.78, r * 0.36); };
const MUSCHEL = (c, r, s, k = 1) => { c.beginPath(); c.roundRect(s * r * 1.3 - r * 0.23 * k, r * 0.1 - r * 0.45 * k, r * 0.46 * k, r * 0.9 * k, r * 0.22 * k); }, BUEGEL = (c, r, s) => { c.beginPath(); c.moveTo(s * r * 1.05, -r * 0.62); c.quadraticCurveTo(s * r * 1.34, -r * 0.56, s * r * 1.34, -r * 0.1); };
/** Lampen je Stimmung: froh Grün, wütend Rot mit geklappten Schirmen, sonst Gelb; traurig alle aus, eine hängt am Kabel */
const LAMPEN = m => [["r", -0.74], ["n", 0], ["g", 0.74]].map(([f, x], i) => { const y = -1.38; if (m === "sad" && i === 2) return { f, x0: x, x: 1.42, y: -0.86, lose: true, an: 0 }; const an = { "": f === "n", happy: f === "g", angry: f === "r", sad: false }[m] ? 1 : 0; return { f, x, y: an ? y - 0.05 : y, R: an ? 0.46 : 0.27, an, klapp: m === "angry" ? 1 : m === "sad" ? 0.55 : 0, neig: m === "angry" ? [0.42, 0, -0.42][i] : 0 }; });
const ampelina = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || ""; c.save(); c.translate(x, y); c.scale(dir, 1);
    for (const q of LAMPEN(m)) if (!q.lose) { c.beginPath(); c.arc(q.x * r, q.y * r, r * (q.R + 0.07), 0, TAU); strich(c, lw * 2.8, "#fff"); }
    BALKEN(c, r); strich(c, lw * 3.8, "#fff"); for (const s of [-1, 1]) { BUEGEL(c, r, s); strich(c, r * 0.14 + lw * 3.8, "#fff"); MUSCHEL(c, r, s); strich(c, lw * 3.6, "#fff"); }
    K.blob(c, () => HAUS(c, r), GRN, lw * 1.1, true);
    c.restore();
  },
  face: {
    eye: "std", eyeS: 1.16, eyeY: 0.04, eyeGap: 1.08, brow: "none", blushCol: "#ff6a5c",
    mouth(c, ch, x, y, r, dir, lw, o, P) { const m = P.mood, X = P.fx, Y = y + r * 0.33;
      for (const s of [-1, 1]) {                                                 // Brauen je Stimmung, dazu zwei Wimpern
        const ex = X + s * P.gap, h = P.ey - P.es * { "": 1.36, happy: 1.0, sad: 1.3, angry: 1.14 }[m], q = { "": 0.05, happy: 0.05, sad: -0.45, angry: 0.5 }[m] * P.es, bg = { "": 0.5, happy: 0.4, sad: 0.12, angry: 0 }[m] * P.es;
        c.beginPath(); c.moveTo(ex - s * P.es * 0.72, h + q); c.quadraticCurveTo(ex, h - bg, ex + s * P.es * 0.78, h - q); strich(c, lw * 1.5, "#2c1710");
        if (m !== "happy") { c.beginPath(); c.moveTo(ex + s * P.es * 0.74, P.ey - P.es * 0.42); c.lineTo(ex + s * P.es * 1.12, P.ey - P.es * 0.66); c.moveTo(ex + s * P.es * 0.8, P.ey - P.es * 0.1); c.lineTo(ex + s * P.es * 1.2, P.ey - P.es * 0.16); strich(c, lw * 0.7, INK); }
      }
      if (!m) { c.beginPath(); c.moveTo(X - r * 0.2, Y + r * 0.03); c.quadraticCurveTo(X + r * 0.04, Y + r * 0.2, X + r * 0.26, Y - r * 0.05); strich(c, lw * 1.05, INK); c.beginPath(); c.arc(X + r * 0.3, Y - r * 0.05, r * 0.07, PI * 0.6, PI * 1.6); strich(c, lw * 0.6, "rgba(90,30,30,.6)"); return; }   // schiefes, sicheres Lächeln
      if (m === "happy") { shape(c, q => { q.moveTo(X - r * 0.34, Y - r * 0.12); q.quadraticCurveTo(X, Y - r * 0.02, X + r * 0.34, Y - r * 0.12); q.quadraticCurveTo(X + r * 0.24, Y + r * 0.25, X, Y + r * 0.25); q.quadraticCurveTo(X - r * 0.24, Y + r * 0.25, X - r * 0.34, Y - r * 0.12); q.closePath(); }, "#7a1f2b", INK, lw * 0.8); inside(c, box(X - r * 0.3, Y - r * 0.1, r * 0.6, r * 0.38, 0), () => { c.fillStyle = "#ff7f8c"; c.beginPath(); c.ellipse(X, Y + r * 0.2, r * 0.14, r * 0.085, 0, 0, TAU); c.fill(); }); c.beginPath(); c.moveTo(X - r * 0.24, Y - r * 0.05); c.quadraticCurveTo(X, Y + r * 0.03, X + r * 0.24, Y - r * 0.05); strich(c, lw * 0.9, "#fff"); return; }
      K.mouthStd(c, X, Y + r * 0.08, r, dir, lw, m, 1.05); },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0, L = LAMPEN(m), an = L.find(q => q.an), rgb = an ? LICHT[an.f][3] : null; c.save(); c.translate(x, y); c.scale(dir, 1);
    // Stirnlocken: drei dicke Kringel mit Glanz
    inside(c, ell(0, 0, r * 0.98), () => { c.fillStyle = "rgba(60,20,20,.28)"; c.beginPath(); c.ellipse(0, -r * 0.6, r * 0.95, r * 0.3, 0, 0, TAU); c.fill(); const H = q => { q.moveTo(-r, -r * 0.3); q.quadraticCurveTo(-r * 0.86, -r * 0.42, -r * 0.72, -r * 0.5); q.bezierCurveTo(-r * 0.7, -r * 0.24, -r * 0.36, -r * 0.3, -r * 0.3, -r * 0.56); q.bezierCurveTo(-r * 0.22, -r * 0.34, r * 0.12, -r * 0.36, r * 0.16, -r * 0.6); q.bezierCurveTo(r * 0.26, -r * 0.4, r * 0.56, -r * 0.4, r * 0.6, -r * 0.6); q.quadraticCurveTo(r * 0.84, -r * 0.44, r, -r * 0.3); q.lineTo(r, -r * 1.2); q.lineTo(-r, -r * 1.2); q.closePath(); }; shape(c, H, lin(c, -r, -r * 0.3, [[0, "#22110f"], [1, "#4c2920"]]), INK, lw * 0.9); c.beginPath(); for (const a of [-0.5, -0.05, 0.4]) { c.moveTo((a - 0.1) * r, -r * 0.54); c.quadraticCurveTo(a * r, -r * 0.44, (a + 0.14) * r, -r * 0.56); } strich(c, lw * 0.8, "#99614a"); if (rgb) glow(c, an.x * r * 0.5, -r * 1.0, r * 1.15, rgb, 0.5); });
    // Kopfhörer
    for (const s of [-1, 1]) { BUEGEL(c, r, s); strich(c, r * 0.14 + lw * 1.7, INK); strich(c, r * 0.14, "#d9cfff"); }
    // Gehäuse mit runder Öffnung, Licht von oben, Abendsonne an der Unterkante
    HAUS(c, r); c.arc(0, 0, r * 0.93, 0, TAU, true); c.fillStyle = lin(c, -r * 1.2, r * 1.1, [[0, GRNH], [0.32, GRN], [1, GRND]]); c.fill("evenodd");
    c.beginPath(); c.arc(0, 0, r * 0.93, 0, TAU); strich(c, lw, INK); c.beginPath(); c.arc(0, 0, r * 1.0, PI * 0.74, PI * 1.26); strich(c, lw * 0.65, "rgba(200,255,235,.6)"); c.beginPath(); c.arc(0, 0, r * 1.0, -PI * 0.2, PI * 0.2); strich(c, lw * 0.65, "rgba(255,180,137,.75)");
    HAUS(c, r); strich(c, lw * 1.1, INK);
    for (const s of [-1, 1]) { MUSCHEL(c, r, s); c.fillStyle = lin(c, -r * 0.35, r * 0.55, [[0, "#fff08e"], [0.45, GELB], [1, "#ee9a1c"]]); c.fill(); strich(c, lw, INK); MUSCHEL(c, r, s, 0.5); c.fillStyle = m === "sad" ? "#7f78a8" : m === "angry" ? ROT : "#fff"; c.fill(); strich(c, lw * 0.65, INK); }
    // Lampenbalken: die leuchtende Lampe färbt ihn
    BALKEN(c, r); c.fillStyle = lin(c, -r * 1.75, -r * 0.95, [[0, "#1c6a60"], [0.4, "#0e3d42"], [1, "#07222c"]]); c.fill(); if (rgb) { c.save(); c.clip(); glow(c, an.x * r, an.y * r, r * 1.1, rgb, 0.75); c.restore(); BALKEN(c, r); } strich(c, lw * 1.1, INK); c.beginPath(); c.moveTo(-r * 0.86, -r * 1.68); c.lineTo(r * 0.86, -r * 1.68); strich(c, lw * 0.5, "rgba(200,255,235,.5)");
    for (const q of L.sort((a, b) => a.an - b.an)) {
      if (q.lose) { const a = Math.sin(t * 2.6) * 0.12; shape(c, ell(q.x0 * r, -r * 1.24, r * 0.3, r * 0.13), INK, INK, lw * 0.6); for (const [w, col] of [[lw * 2.3, INK], [lw * 1.0, "#ffb01f"]]) { c.beginPath(); c.moveTo(q.x0 * r, -r * 1.26); c.bezierCurveTo(r * 1.1, -r * 2.0, r * 1.62, -r * 1.6, q.x * r, q.y * r - r * 0.36); strich(c, w, col); } at(c, q.x * r, q.y * r, 0.35 + a, 1, () => { shape(c, ell(0, 0, r * 0.4), null, "#fff", lw * 3); shape(c, ell(0, 0, r * 0.38), GRND, INK, lw); lampe(c, 0, 0, r * 0.31, q.f, 0, { lw: lw * 0.85 }); }); continue; }
      shape(c, ell(q.x * r, q.y * r, r * (q.R + 0.07)), "#0a2f34", INK, lw);
      lampe(c, q.x * r, q.y * r, r * q.R, q.f, q.an, { lw: lw * 0.85, klapp: q.klapp, neig: q.neig, z: q.an > 0 });
    }
    c.restore();
  },
};

// ---------- Super: drei Lichtringe ----------
const RING = [[M - 290, 428, 92], [M + 30, 418, 130], [M + 452, 424, 172]];
function lichtring(c, [x, y, R], vorn, hell, t) {
  c.save(); c.beginPath(); c.rect(vorn ? x : x - 400, y - 400, 400, 800); c.clip(); const rx = R * 0.42, e = (k, w, col) => { c.beginPath(); c.ellipse(x, y, rx * k, R * k, 0, 0, TAU); strich(c, w, col); }; const w = R * 0.2;
  e(1, w * 1.9 + 14, INK); e(1, w * 1.9, GRN); e(1.05, w * 0.5, GRNH); e(0.97, w * 1.0, INK); e(0.97, w * 0.72, hell ? GRUEN : "#1fb877"); e(0.97, w * 0.28, hell ? "#e2ffee" : "#8ff5c4"); c.restore();
}
const SBX = M + 150, SBY = 418;
const superbild = {
  zeit: 1, arena: "weltarena", chars: ["idee", "nala"],
  lage: t => ({ p: [{ x: M - 560, dir: 1, mood: "happy", kick: 0.45 }, { x: M - 130, dir: -1, mood: "sad", h: 0 }], b: { x: SBX + (t - 1) * 700, y: SBY, a: t * 9, vx: 0, vy: 0 } }),
  hinten(c, s) {
    const t = s.t, bx = s.b.x; RING.forEach((q, i) => { glow(c, q[0], q[1], q[2] * 1.9, "60,245,160", i < 2 ? 0.75 : 0.4); });
    RING.forEach((q, i) => lichtring(c, q, false, i < 2, t));
    // Spur: wird mit jedem Ring breiter und heller
    const X0 = M - 500, b = x => (x < RING[0][0] ? mix(5, 15, (x - X0) / (RING[0][0] - X0)) : x < RING[1][0] ? mix(15, 32, (x - RING[0][0]) / (RING[1][0] - RING[0][0])) : mix(32, 46, smooth((x - RING[1][0]) / 46))) * Math.sqrt(Math.max(0, 1 - Math.max(0, (x - bx + 34) / 60) ** 2)), y = x => mix(540, SBY + 8, eo((x - X0) / 250)), pf = (k, ende) => q => { const o = [], u = []; for (let i = 0; i <= 90; i++) { const x = mix(X0, ende, i / 90), w = b(x) * k * smooth(i / 14); o.push([x, y(x) - w]); u.push([x, y(x) + w]); } zug(q, o); u.reverse().forEach(([x, y]) => q.lineTo(x, y)); q.closePath(); };
    shape(c, pf(1, bx + 26), null, INK, 14); shape(c, pf(1, bx + 26), linX(c, X0, bx, [[0, "#1fae74"], [0.36, "#1fc981"], [0.6, GRUEN], [1, "#7dffc6"]]), null); shape(c, pf(0.5, bx + 14), linX(c, X0, bx, [[0, "#6fe3b0"], [0.4, "#b9ffdd"], [1, "#fff"]]), null);
    // Tempopfeile auf dem Rest der Bahn
    for (let i = 0; i < 4; i++) { const x = bx + 78 + i * 64 + (i > 2 ? 90 : 0); at(c, x, SBY + i * 3, 0, 1, () => { c.beginPath(); zug(c, [[-14, -26], [12, 0], [-14, 26]]); strich(c, 20, INK); strich(c, 10, i ? "#fff" : GRUEN); }); }
  },
  vorn(c, s) {
    RING.forEach((q, i) => lichtring(c, q, true, i < 2, s.t));
    const q = s.p[1]; c.beginPath(); for (const [a, b] of [[-0.75, 0], [-0.3, 1], [0.15, 0]]) { c.moveTo(q.x + 74 + b * 6, G - 62 + a * 60); c.lineTo(q.x + 100 + b * 14, G - 66 + a * 84); } strich(c, 13, INK); strich(c, 6, "#fff");
  },
};

// ---------- Schuh: Laufsteg aus Licht ----------
// Hoher Turnschuh: drei Lampen am Knöchel, gelber Mittelstrich als Naht, durch die Glassohle läuft ein grünes Licht zur Spitze
const TIEF = 0.3;
const SCHAFT = c => { c.beginPath(); c.moveTo(-1.04, 0.36); c.bezierCurveTo(-1.16, 0, -0.98, -0.3, -1.1, -0.92); c.quadraticCurveTo(-1.08, -1.08, -0.92, -1.06); c.quadraticCurveTo(-0.5, -0.92, -0.14, -1.08); c.lineTo(0.06, -1.24); c.quadraticCurveTo(0.26, -1.26, 0.34, -1.06); c.bezierCurveTo(0.5, -0.66, 0.86, -0.4, 1.2, -0.3); c.bezierCurveTo(1.76, -0.2, 2.0, 0.02, 1.96, 0.4); c.closePath(); };
const SOHLE = c => { c.beginPath(); c.moveTo(-1.16, 0.24); c.lineTo(2.0, 0.24); c.quadraticCurveTo(2.2, 0.26, 2.12, 0.46); c.quadraticCurveTo(2.04, 0.66, 1.78, 0.66); c.lineTo(-0.98, 0.66); c.quadraticCurveTo(-1.26, 0.66, -1.26, 0.42); c.quadraticCurveTo(-1.26, 0.26, -1.16, 0.24); c.closePath(); };
const schuh = {
  outline: s => [SCHAFT, SOHLE].map(f => () => { s.c.save(); s.c.translate(0, TIEF); f(s.c); s.c.restore(); }),
  draw(s, t, lw) {
    const c = s.c, st = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }, rot = BALLF === "r";
    c.save(); c.translate(0, TIEF); SCHAFT(c); c.fillStyle = lin(c, -1.2, 0.4, [[0, "#cfc1ff"], [0.4, "#a48cf2"], [1, "#6f55c8"]]); c.fill();
    c.save(); SCHAFT(c); c.clip();
    c.beginPath(); c.arc(2.02, 0.5, 0.86, 0, TAU); c.fillStyle = "#fff8ec"; c.fill(); st(lw * 0.55, INK);                                                // Zehenkappe
    c.beginPath(); c.moveTo(-1.3, -0.96); c.quadraticCurveTo(-0.6, -0.72, 0.02, -0.92); st(lw * 2.6, INK); c.beginPath(); c.moveTo(-1.3, -1.02); c.quadraticCurveTo(-0.6, -0.8, 0.02, -1.0); st(lw * 1.7, GELB);     // Bund
    c.beginPath(); c.moveTo(0.1, -1.0); c.bezierCurveTo(0.24, -0.5, 0.7, -0.12, 1.2, 0.0); st(lw * 0.5, INK);
    c.beginPath(); c.moveTo(-1.0, 0.05); c.quadraticCurveTo(0.2, 0.12, 1.14, 0.1); c.setLineDash([0.24, 0.2]); st(lw * 0.8, GELB); c.setLineDash([]); c.restore();
    SCHAFT(c); st(lw, INK);
    for (const [x, y] of [[0.42, -0.72], [0.66, -0.5], [0.94, -0.34]]) { c.beginPath(); c.moveTo(x - 0.22, y + 0.2); c.lineTo(x + 0.08, y - 0.06); st(lw * 2.0, INK); st(lw * 0.95, "#fff"); }
    // drei Lampen am Knöchel
    c.beginPath(); c.roundRect(-0.97, -0.6, 1.04, 0.42, 0.2); c.fillStyle = GRND; c.fill(); st(lw * 0.7, INK); [["r", -0.76], ["n", -0.45], ["g", -0.14]].forEach(([f, x]) => { const an = rot ? f === "r" : f === "g"; c.beginPath(); c.arc(x, -0.39, an ? 0.17 : 0.12, 0, TAU); c.fillStyle = an ? LICHT[f][0] : K.shade(LICHT[f][0], -0.45); c.fill(); if (an) { c.beginPath(); c.arc(x, -0.41, 0.08, 0, TAU); c.fillStyle = "#fff"; c.fill(); } });
    // Glassohle mit laufendem Licht
    SOHLE(c); c.fillStyle = rot ? "#8e2140" : "#0f7a55"; c.fill(); c.save(); SOHLE(c); c.clip(); const q = ((t || 0) * 1.1 % 1) * 4.6 - 1.6; c.fillStyle = linX(c, q - 1.9, q + 0.35, rot ? [[0, ROT], [1, ROT]] : [[0, "rgba(37,229,143,.25)"], [0.75, GRUEN], [0.93, "#eafff4"], [1, "rgba(37,229,143,.4)"]]); c.fillRect(-1.4, 0.2, 3.8, 0.6); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-1.2, 0.3, 3.3, 0.06); c.restore(); SOHLE(c); st(lw, INK);
    c.restore();
  },
};

// ---------- Ball: Fußball mit Lampenfeldern ----------
// Die Fünfecke sind Signalglas: Grün, solange er fliegt, Rot, wenn er steht
const ball = { shade: 0.35,
  under(c, r) { c.beginPath(); c.arc(0, 0, r * 1.2, 0, TAU); c.fillStyle = "#fff"; c.fill(); },
  draw(c, r, s) {
    const f = BALLF, [F, H, , rgb] = LICHT[f]; c.lineJoin = c.lineCap = "round"; c.fillStyle = "#fffaf0"; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.rotate(s.a || 0); const eck = (x, y, R, w, sx = 1) => q => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, u = Math.cos(a) * R * sx, v = Math.sin(a) * R; q[i ? "lineTo" : "moveTo"](x + Math.cos(w) * u - Math.sin(w) * v, y + Math.sin(w) * u + Math.cos(w) * v); } q.closePath(); };
    c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, m = a + PI / 5; c.moveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4); c.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); c.lineTo(Math.cos(m) * r * 0.86, Math.sin(m) * r * 0.86); c.lineTo(Math.cos(a + TAU / 5) * r * 0.72, Math.sin(a + TAU / 5) * r * 0.72); c.moveTo(Math.cos(m) * r * 0.86, Math.sin(m) * r * 0.86); c.lineTo(Math.cos(m) * r * 1.1, Math.sin(m) * r * 1.1); } strich(c, r * 0.075, INK);
    const P = [[eck(0, 0, r * 0.43, 0), 0, 0, 0.43], ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * TAU; return [eck(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, r * 0.36, a + PI, 0.75), Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 0.3]; })];
    for (const [p, x, y, R] of P) { glow(c, x, y, r * R * 1.7, rgb, 0.55); const g = c.createRadialGradient(x, y, 0, x, y, r * R); g.addColorStop(0, H); g.addColorStop(0.55, K.shade(F, 0.12)); g.addColorStop(1, K.shade(F, -0.18)); shape(c, p, g, INK, r * 0.1); }
    c.restore();
  },
  over(c, r) { c.beginPath(); c.arc(0, 0, r * 0.98, 0, TAU); strich(c, r * 0.14, INK); },
};

// ---------- Rahmen: Lichterring ----------
/** Ring aus Signallampen: eine grüne Welle läuft einmal herum, dann steht alles kurz auf Rot */
function rahmen(c, f, x, y, r, t, lw, layer) {
  const m = 1.62, b = r * 0.36, kreis = () => { c.beginPath(); c.arc(0, 0, r * m, 0, TAU); }; c.save(); c.translate(x, y);
  if (layer === "back") {
    kreis(); strich(c, b + lw * 4, "#fff"); kreis(); strich(c, b + lw * 2, INK); shape(c, ell(0, 0, r * (m - 0.18)), lin(c, -r * 1.4, r * 1.4, [[0, "#7a3a97"], [0.5, "#f0708a"], [1, "#ffd08e"]]), INK, lw);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(0, r * 0.7); c.lineTo(Math.cos(a - 0.08) * r * 1.4, Math.sin(a - 0.08) * r * 1.4); c.lineTo(Math.cos(a + 0.08) * r * 1.4, Math.sin(a + 0.08) * r * 1.4); c.closePath(); c.fillStyle = "rgba(255,230,170,.16)"; c.fill(); }
    kreis(); strich(c, b, lin(c, -r * 1.8, r * 1.8, [[0, "#2b8c78"], [0.4, GRN], [1, GRND]])); c.beginPath(); c.arc(0, 0, r * (m + 0.12), PI * 1.05, PI * 1.6); strich(c, r * 0.04, "rgba(200,255,235,.6)"); c.restore(); return;
  }
  const p = t % 4, rot = p > 3, N = 14, welle = (p + 0.9) / 3 * TAU; for (let i = 0; i < N; i++) { const a = i / N * TAU, w = a - PI / 2, an = rot ? 1 : clamp(1 - (((welle - a) % TAU) + TAU) % TAU / 4.6, 0, 1), [F, H, D, rgb] = LICHT[rot ? "r" : "g"], X = Math.cos(w) * r * m, Y = Math.sin(w) * r * m; if (an > 0.1) glow(c, X, Y, r * 0.34, rgb, 0.9 * an); shape(c, ell(X, Y, r * (0.115 + 0.04 * an)), an > 0.72 ? H : an > 0.04 ? misch(D, F, 0.35 + an) : D, INK, lw * 0.7); }
  // oben sitzt ein kleines Signal
  at(c, 0, -r * m, 0, r * 0.0031, () => { shape(c, box(-235, -82, 470, 164, 60), null, "#fff", lw * 2.6 / (r * 0.0031)); signal(c, rot ? "r" : "g", 0, lw * 0.75 / (r * 0.0031), 0.5); });
  c.restore();
}

// ---------- Toranimation: Kurz mal Rot ----------
// Rot hält alles an, was fliegt: Gegner, Ball, Splitter. Der Schütze läuft weiter und richtet darunter einen Liegeplatz ein.
const ZR = 0.22, ZG = 1.0, zluft = t => (t < ZR ? t : t < ZG ? ZR : t - ZG + ZR);
const HOLZ = [["#ffd9a0", 0], ["#c9824a", 1]];
function liegestuhl(c, durch, teil) {
  const latte = (a, b) => K.rohr(c, q => { q.moveTo(...a); q.lineTo(...b); }, 11, linX(c, -80, 80, HOLZ.map(([f, o]) => [o, f])));
  if (teil === "hinten") { latte([-84, 0], [74, -150]); latte([84, 0], [-84, -74]); return; }
  const T = q => { q.moveTo(-86, -78); q.bezierCurveTo(-50, -38 + durch, 10, -34 + durch, 34, -78); q.lineTo(72, -152); q.lineTo(88, -144); q.lineTo(52, -62); q.bezierCurveTo(16, -4 + durch, -62, -10 + durch, -96, -66); q.closePath(); };
  shape(c, T, "#fff4e4", INK, 6); inside(c, T, () => { c.fillStyle = KOR; for (let i = 0; i < 9; i += 2) { c.beginPath(); zug(c, [[-104 + i * 24, 20], [-82 + i * 24, 20], [-58 + i * 24, -170], [-80 + i * 24, -170]]); c.fill(); } c.fillStyle = "rgba(60,20,90,.22)"; c.fillRect(-110, -26 + durch, 230, 60); }); shape(c, T, null, INK, 6);
}
function schirm(c, auf, t) {
  K.rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -292); }, 9, "#fff4e4"); const b = mix(17, 168, auf), h = mix(118, 84, auf), y0 = mix(-176, -232, auf) + Math.sin(t * 40) * 3 * (auf < 1 ? auf : 0);
  const P = q => { q.moveTo(-b, y0); q.quadraticCurveTo(-b * 0.72, y0 - h * 0.92, 0, y0 - h); q.quadraticCurveTo(b * 0.72, y0 - h * 0.92, b, y0); for (let i = 0; i < 6; i++) { const x1 = b - (i + 1) * b / 3; q.quadraticCurveTo(x1 + b / 6, y0 + 13 * auf - 4, x1, y0); } q.closePath(); };
  shape(c, P, "#fff4e4", INK, 6); inside(c, P, () => { for (const [i, col] of [[-3, TUERK], [-1, TUERK], [1, TUERK]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y0 - h); c.quadraticCurveTo(i * b / 3 * 0.8, y0 - h * 0.8, i * b / 3, y0 + 14); c.lineTo((i + 1) * b / 3, y0 + 14); c.quadraticCurveTo((i + 1) * b / 3 * 0.8, y0 - h * 0.8, 0, y0 - h); c.fill(); } c.fillStyle = "rgba(60,20,90,.2)"; c.fillRect(-b, y0 - 16, 2 * b, 34); c.beginPath(); c.moveTo(-b * 0.7, y0 - h * 0.62); c.quadraticCurveTo(-b * 0.4, y0 - h * 0.93, 0, y0 - h * 0.95); strich(c, 7, "rgba(255,255,255,.6)"); }); shape(c, P, null, INK, 6); shape(c, ell(0, y0 - h - 6, 8), GELB, INK, 5);
}
function getraenk(c, t, schwapp) {
  K.rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -62); }, 8, "#ffd9a0"); shape(c, ell(0, -2, 26, 7), "#c9824a", INK, 5); shape(c, ell(0, -66, 40, 9), "#ffe3b4", INK, 5.5);
  K.rohr(c, q => { q.moveTo(-4, -84); q.lineTo(16, -152); q.lineTo(30, -156); }, 4, "#fff"); shape(c, poly([[-20, -122], [20, -122], [14, -70], [-14, -70]]), "rgba(255,255,255,.75)", INK, 5); shape(c, poly([[-17, -108 + schwapp], [17, -108 - schwapp], [13, -73], [-13, -73]]), lin(c, -110, -72, [[0, "#ffd23a"], [1, "#ff6f61"]]), null); shape(c, poly([[-20, -122], [20, -122], [14, -70], [-14, -70]]), null, INK, 5); shape(c, ell(-19, -122, 14), "#ffb01f", INK, 4.5); shape(c, ell(-19, -122, 8), "#ffe680", null);
}
function sonnenbrille(c, r, dir) { const p = s => q => { const x = dir * r * 0.14 + s * r * 0.36; q.moveTo(x - r * 0.33, -r * 0.2); q.lineTo(x + r * 0.33, -r * 0.2); q.quadraticCurveTo(x + r * 0.34, r * 0.24, x, r * 0.25); q.quadraticCurveTo(x - r * 0.34, r * 0.24, x - r * 0.33, -r * 0.2); q.closePath(); }; c.beginPath(); c.moveTo(-r * 0.92, -r * 0.16); c.lineTo(r * 0.92, -r * 0.16); strich(c, r * 0.13, INK); for (const s of [-1, 1]) { shape(c, p(s), lin(c, -r * 0.2, r * 0.25, [[0, "#3b2a78"], [1, KOR]]), INK, r * 0.1); inside(c, p(s), () => { const x = dir * r * 0.14 + s * r * 0.36; c.beginPath(); c.moveTo(x - r * 0.2, r * 0.2); c.lineTo(x + r * 0.02, -r * 0.26); strich(c, r * 0.1, "rgba(255,255,255,.75)"); }); } }
const RASTER = s => { const t0 = s.dir > 0 ? GOAL_W : W - GOAL_W, X = i => (s.pos[i] - t0) * s.dir / s.gr; return { r: 54 / s.gr, XG: Math.max(250, X(1 - s.i)), XS: X(s.i) }; };
const tor = {
  name: "Kurz mal Rot", satz: "Bei Rot hängt der Gegner in der Luft. Schnell noch einen Liegestuhl drunter.", momente: [0.5, 0.93, 1.3], probe: { pos: [1130, 386] },
  szene: {
    dur: K.ENDE, still: 1.3, hoch: 385, ball: true, react: { opp: ["pausiert", 0], me: ["flitzt", 0] },
    reaktionen: { pausiert: () => ({ sc: 0.001, dy: 6000, feet: true }), flitzt: () => ({ sc: 0.001, dy: 6000, feet: true }) },
    start(s, a) { a.shake(10); },
    back(c, s, a) {
      const t = s.t, e = aus(s, 0.14), { r, XG } = RASTER(s), z = zluft(t), rk = smooth((t - ZR) / 0.05) * (1 - smooth((t - ZG) / 0.07)); ZW = t; FRISCH = 3; BALLF = rk > 0.5 ? "r" : "g";
      einmal(s, "halt", ZR, () => a.shake(9)); einmal(s, "plumps", ZG + 0.13, () => a.shake(7));
      feld(c, s, () => {
        c.globalAlpha *= e;
        // Splitter des Einschlags: fliegen, bleiben hängen, fliegen weiter
        const auf = eo(z / 0.3), weg = smooth((t - ZG - 0.05) / 0.3); if (weg < 1) for (let i = 0; i < 9; i++) { const w = -1.0 + i * 0.22, d = (60 + 170 * auf) * (1 + 0.5 * weg) * (i % 2 ? 0.8 : 1), l = (30 + 9 * (i % 3)) * (1 - weg) * smooth(z / 0.08), x = -46 + Math.cos(w) * d, y = -132 + Math.sin(w) * d; if (y > -8 || l < 9) continue; at(c, x, y, w, 1, () => shape(c, poly([[-l * 0.5, -l * 0.36], [l * 0.6, 0], [-l * 0.5, l * 0.36]]), i % 2 ? GELB : "#fff", INK, 5)); }
        const da = back((t - 0.28) / 0.16), hx = XG + mix(620, 0, eo((t - 0.27) / 0.2)), fall = stueck(t, ZG, ZG + 0.13) ** 2, feder = t > ZG + 0.13 ? Math.exp(-(t - ZG - 0.13) * 9) * Math.cos((t - ZG - 0.13) * 34) : 0;
        // Lichtkreis: hier hängt jemand
        if (rk > 0.02) { glow(c, XG, -222, 210, "255,60,80", 0.75 * rk); }
        const auftritt = t > 0.27; if (auftritt) { K.schatten(c, hx, 118, 0.32, 4); at(c, hx + 112, 0, 0.05, 1, () => schirm(c, back(stueck(t, ZG + 0.02, ZG + 0.16)), t)); liegeAt(c, hx, () => liegestuhl(c, 0, "hinten")); }
        // Gegner: springt, hängt, plumpst weich
        const jx = XG + mix(70, 4, smooth(z / ZR)), jy = -r - mix(0, 222 - r, Math.sin(smooth(z / ZR) * PI / 2)), gx = mix(jx, XG + 4, fall), gy = mix(jy, -106 + 16 * feder, fall), rot = mix(-0.36 * smooth(z / ZR), 0.3, fall), brille = back((t - 0.6) / 0.1), sitz = fall >= 1;
        if (t < ZG) K.schatten(c, XG, r * 0.8, 0.3, 4);
        const kopf = () => at(c, gx, gy, rot, 1, () => { const col = s.i ? K.COL.p1 : K.COL.p2; K.drawHead(c, s.gegner, 0, 0, r, { dir: -1, mood: sitz ? "happy" : "", look: t < ZR ? PI : t < ZG ? PI * 0.5 + 0.5 * Math.sin(t * 9) : 0, t }); K.drawWornShoe(c, undefined, sitz ? -r * 0.95 : r * 0.35, sitz ? r * 0.72 : r * 1.08, r * 0.4, -1, col, sitz ? 0.5 : 0.5, t); if (brille > 0.05) at(c, 0, mix(-r * 0.7, 0, clamp(brille, 0, 1)), 0, 1, () => sonnenbrille(c, r, -1)); });
        kopf(); if (auftritt) liegeAt(c, hx, () => liegestuhl(c, sitz ? 14 + 16 * feder : 0, "vorn"));
        // Schweißtropfen und Schuhstaub hängen mit in der Luft
        if (t < ZG + 0.2) for (const [x, y, vx, vy, q] of [[58, -40, 260, -420, 9], [-52, -52, -240, -380, 8], [72, 6, 330, -260, 7], [-66, 2, -330, -240, 6]]) { const u = z, X = XG + x + vx * u * 0.7, Y = -190 + y + vy * u * 0.3 + 900 * Math.max(0, u - ZR) ** 2 * 3; if (Y > -6) continue; shape(c, k => { k.moveTo(X, Y - q * 1.9); k.bezierCurveTo(X + q * 1.3, Y - q * 0.2, X + q, Y + q, X, Y + q); k.bezierCurveTo(X - q, Y + q, X - q * 1.3, Y - q * 0.2, X, Y - q * 1.9); k.closePath(); }, "#c9f4ff", INK, 4.5); }
        // Pausezeichen am hängenden Gegner
        const pz = back((t - ZR - 0.02) / 0.1) * (1 - smooth((t - ZG) / 0.05)); if (pz > 0.05) at(c, XG - r * 1.45, -222 - r * 1.05, 0, pz, () => { shape(c, ell(0, 0, 29), ROT, INK, 6); for (const x of [-12, 3]) shape(c, box(x, -13, 9, 26, 3), "#fff", null); });
        const gl = back((t - 0.72) / 0.12); if (gl > 0.05) at(c, XG - 142, 2, 0, gl, () => { K.schatten(c, 0, 36, 0.3, 2); getraenk(c, t, sitz ? feder * 7 : 0); });
        // Plumps: weiche Wölkchen
        const st = (t - ZG - 0.12) / 0.19; if (st > 0 && st < 1) for (const rand of [true, false]) for (const [d, q] of [[-1, 22], [1, 22], [-1.5, 14], [1.5, 14]]) { const R = q * (0.7 + 0.5 * eo(st)) * (1 - smooth((st - 0.5) / 0.5)); if (R > 1) shape(c, ell(XG + d * (84 + 40 * eo(st)), -4 - 10 * st, R), "#fff", rand ? INK : null, 9); }
      });
    },
    front(c, s) {
      const t = s.t, e = aus(s, 0.14), { r, XG, XS } = RASTER(s), z = zluft(t);
      // Weg des Schützen: heran mit dem Stuhl, hoch zur Brille, hinüber mit dem Glas, zurück auf den Aussichtsplatz
      const bei = XG + 244, W2 = q => [weg([[0, XS], [0.25, XS], [0.47, XG + 150, 0], [0.52, XG + 150], [0.6, XG + 92], [0.72, XG - 60], [0.76, XG - 60], [0.92, bei], [2, bei]], q), sprung(q, 0.52, 0.68, 150) + sprung(q, 0.76, 0.92, 120) + (q > ZG + 0.1 ? sprung((q - ZG - 0.1) % 0.24, 0, 0.24, 30) : 0)];
      feld(c, s, () => {
        c.globalAlpha *= e; const A = c.globalAlpha, [sx, sh] = W2(t), v = Math.abs(W2(t + 0.01)[0] - W2(t - 0.01)[0]) / 0.02;
        if (v > 500) for (const d of [0.075, 0.05, 0.025]) { const [x, h] = W2(t - d); c.globalAlpha = A * (0.42 - d * 4); K.drawHead(c, s.ch, x, -r - h, r, { dir: x > sx ? -1 : 1, mood: "", t }); } c.globalAlpha = A;
        K.schatten(c, sx, r * (1 - sh / 500), 0.32, 4); const di = t < 0.76 || t > 0.9 ? -1 : 1; K.drawHead(c, s.ch, sx, -r - sh, r, { dir: di, mood: t < ZR || t > ZG ? "happy" : "", look: di < 0 ? PI : 0, t }); K.drawWornShoe(c, "weltschuh", sx, -sh + r * 0.02, r * 0.4, di, s.i ? K.COL.p2 : K.COL.p1, v > 500 ? -0.35 : 0, t);
        if (v > 700) { const q = Math.sign(W2(t + 0.01)[0] - W2(t - 0.01)[0]); c.beginPath(); for (const [y, l] of [[-r * 0.5, 120], [-r * 1.1, 170], [-r * 1.7, 110]]) { c.moveTo(sx - q * r * 1.5, y - sh); c.lineTo(sx - q * (r * 1.5 + l), y - sh); } strich(c, 14, INK); strich(c, 6, "#fff"); }
        // der Ball hängt im Netz, bis es Grün wird
        const u = Math.max(0, z - ZR), f = stueck(u, 0, 0.17), hop = u > 0.17 ? Math.abs(Math.sin((u - 0.17) * 17)) * 40 * Math.max(0, 1 - (u - 0.17) / 0.36) : 0, rb = 39, bx = mix(6, -44, eo(z / ZR)) + 96 * eo((u - 0.12) / 0.4), by = mix(-150, -rb, f * f) - hop, rk = smooth((t - ZR) / 0.05) * (1 - smooth((t - ZG) / 0.05));
        if (rk > 0.02) { const k = stueck(t, ZR, ZG); glow(c, bx, by, 130, "255,60,80", 0.8 * rk); c.globalAlpha = A * rk; shape(c, ell(bx, by, 66), "#fff", INK, 7); c.beginPath(); c.moveTo(bx, by); c.arc(bx, by, 64, -PI / 2, -PI / 2 + TAU * (1 - k)); c.closePath(); c.fillStyle = ROT; c.fill(); shape(c, ell(bx, by, 53), "#fff2ea", INK, 4.5); c.globalAlpha = A; }
        K.drawBall(c, s.skin, bx, by, rb, bx / 30, 1, null, { t });
      });
    },
  },
};
const liegeAt = (c, x, fn) => at(c, x, 0, 0, 1, fn);

// ---------- Startseite ----------
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; BALLF = "g"; const S = 1.15, VX = 930, HY = 350, l = { p: 0, tr: 90, tg: 99, st: 0.17, ge: 0.3 }, B = (u, k) => { const [x, y] = O(u, 0, k); return [VX + (x - M) * S, HY + (y - VY) * S]; };
  at(c, VX, HY, 0, S, () => {
    c.translate(-M, -VY); kulisse(c, M - VX / S - 10, M + 360 / S, VY - HY / S - 10); c.save(); c.beginPath(); c.rect(-400, -400, 2600, FT + 400); c.clip(); lichtspuren(c, 0.2 + t * 0.5); c.restore();
    c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(40,255,170,.22)"; c.fillRect(-900, -900, 3600, 1900); c.restore();
    for (let j = NAH.length - 1; j > 0; j--) { const q = clamp(1 - Math.abs(((t * 1.5) % 3) - (NAH.length - 1 - j) * 0.34) / 0.3, 0, 1); bruecke(c, j, l, t); if (q > 0) glow(c, M + 146 * NAH[j], O(0, 408, NAH[j])[1], 260 * NAH[j], LICHT.g[3], 0.8 * q); }
  });
  // nasse Kreuzung mit großem Zebrastreifen, Licht aus der Straßenflucht
  const y0 = HY + BD * S; c.fillStyle = lin(c, y0, 720, [[0, "#7d62ae"], [1, "#4a3888"]]); c.fillRect(0, y0, 1280, 720 - y0); c.fillStyle = lin(c, y0, 720, [[0, "rgba(255,180,140,.75)"], [1, "rgba(255,160,140,.1)"]]); c.beginPath(); zug(c, [B(-560, 1), B(560, 1), B(700, 3.2), B(-900, 3.2)]); c.fill();
  c.save(); c.beginPath(); c.rect(0, y0, 1280, 300); c.clip(); for (let u = -1360; u < 700; u += 172) { shape(c, poly([B(u, 1.36), B(u + 96, 1.36), B(u + 96, 2.42), B(u, 2.42)]), lin(c, y0, 700, [[0, "#fff1e6"], [1, "#d8c8f6"]]), null); shape(c, poly([B(u, 2.42), B(u + 96, 2.42), B(u + 96, 2.47), B(u, 2.47)]), "rgba(40,20,100,.35)", null); }
  c.restore(); spiegel(c, VX + 95, VX + 190, y0 + 4, 716, 66, "50,240,150", t);
  shape(c, box(-10, y0 - 9, 1300, 13, 3), lin(c, y0 - 9, y0 + 4, [[0, "#ffe9dc"], [1, "#8a76bf"]]), INK, 4.5);
  // nahe Lichtspuren: eine lange Belichtung zieht um den Kopf herum
  c.save(); c.lineCap = "butt"; c.globalCompositeOperation = "lighter"; for (const [dy, w, col, v] of [[0, 9, "255,196,92", 0.5], [22, 6, "255,226,150", 0.62], [44, 4, "255,170,110", 0.4]]) { const pt = q => { const a = 1 - q; return [a * a * -80 + 2 * a * q * 560 + q * q * 1370, a * a * (560 + dy) + 2 * a * q * (700 + dy * 0.5) + q * q * (590 + dy * 0.7)]; }; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...pt(i / 30)); strich(c, w * 1.4, `rgba(${col},.28)`); for (let i = 0; i < 3; i++) { const f = (i / 3 + t * v + dy) % 1.25; for (let k = 0; k < 10; k++) { const a = clamp(f - k * 0.022, 0, 1), b = clamp(f - (k + 1) * 0.022, 0, 1); if (a === b) continue; c.beginPath(); c.moveTo(...pt(a)); c.lineTo(...pt(b)); strich(c, w * 2.6, `rgba(${col},${0.3 * (1 - k / 10)})`); strich(c, w, `rgba(255,248,220,${0.9 * (1 - k / 10)})`); } } } c.restore();
  // Skaterin rollt rechts vorbei, Tauben fliegen auf
  K.schatten(c, 1118, 66, 0.4, 566); at(c, 1118 + Math.sin(t * 0.9) * 10, 562, 0, 1.45, () => skaterin(c, { t, wink: 1, hocke: 0.15 + 0.1 * Math.sin(t * 2) }));
  for (const [x, y, s, v] of [[226, 150, 1.0, 0], [130, 236, 0.8, 1.4]]) at(c, x + Math.sin(t * 0.7 + v) * 12, y + Math.sin(t * 1.1 + v) * 9, -0.1, 1, () => taube(c, s, Math.sin(t * 9 + v) * 0.9, false, 1));
  // Kopf im Sprint, der Ball zieht sein grünes Band
  const hy = Math.abs(Math.sin(t * 2.6)) * 10; c.fillStyle = "rgba(24,10,74,.42)"; c.beginPath(); c.ellipse(372, 606, 150, 20, 0, 0, TAU); c.fill();
  const bt = q => { const a = 1 - q; return [a * a * 470 + 2 * a * q * 610 + q * q * 742, a * a * 560 + 2 * a * q * 520 + q * q * 352]; }, [bx, by] = bt(1); glow(c, bx, by, 170, "60,245,160", 0.75); schweif(c, Array.from({ length: 22 }, (_, i) => bt(i / 21)), 42, GRUEN, "#e2ffee");
  h.kopf(390, 408 - hy, 134, { look: -0.3, mood: "happy" }); h.ball(bx, by, 50);
}
export default {
  name: "Grüne Welle", satz: "Zeigt die Ampel Rot, bleibt der Ball in der Luft stehen. Köpfe dürfen weiterlaufen.", zeit: 3.4, szenen: [1.75, 3.4, 5.7], filmdauer: 10,
  arena, hinten: hintenA, vorn: vornA, lage,
  kopf: { name: "Ampelina", char: { skin: "#a9683f", hair: "#3a2019", acc: GRUEN }, stil: ampelina, superName: "Grüne Welle", superSatz: "Drei Lichtringe machen den Ball immer schneller. Vor dem ersten Ring ist er noch zu stoppen.", superFarbe: GRUEN, superbild },
  schuh, ball, rahmen, tor, knopf: GRUEN, start,
};
