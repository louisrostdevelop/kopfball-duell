// Riesenseifenblasen: Schlossgarten am frühen Morgen. Ein Otter zieht Riesenblasen aus dem Ring. Wen sie berühren, den
// tragen sie nach oben, bis ein Treffer sie platzen lässt. Der Kiesplatz ist geharkt, die Feldlinien gleich mit.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, blit, box, clamp, ell, glow, inside, layer, lin, linX, mix, poly, rng, rohr, shape, smooth, streu, strich } = K;

// ---------- Ablauf (P Sekunden): Schuss, Platzen, Plumps, Rückpass, nächste Blase kommt ----------
const P = 6, SCHUSS = 1.3, TREFF = 1.86, PLATZ = 2.1, UNTEN = 2.62, RUECK = 3.05, AN = 4.05, AB = 2.7, FANG = 4.95;
const uhr = t => ((t % P) + P) % P;
const qu = (a, k, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * k[0] + u * u * b[0], v * v * a[1] + 2 * v * u * k[1] + u * u * b[1]]; };
const OBEN = [1232, 112], STAND = 1232, R = 192, KALLE = 545;
const DELLE = 160 * Math.PI / 180, TIEF = 46, BALL = 39;                                   // Richtung und Tiefe der Delle
const FUSS = [KALLE + 78, 590], ZIEL = [OBEN[0] + Math.cos(DELLE) * (R - TIEF + 24), OBEN[1] + Math.sin(DELLE) * (R - TIEF + 24)], KNICK = [820, 300];
/** Große Blase: Mitte und Größe; null, solange keine frei fliegt */
function blase(u) {
  if (u < PLATZ) { const k = (u + P - FANG) / (PLATZ - 0.24 + P - FANG); return { x: OBEN[0] + Math.sin(u * 1.7 - 3.4) * 5, y: mix(G - R + 8, OBEN[1], smooth(k)), r: R }; }
  if (u < AB) return null;
  const k = clamp((u - AB) / (FANG - AB), 0, 1);
  if (u < FANG) return { x: mix(692, STAND, smooth(k)), y: mix(50, G - R + 8, smooth(k) ** 1.5) + Math.sin(k * 9) * 8 * (1 - k), r: mix(162, R, smooth(k * 1.6)) };
  const e = (u - FANG) / (PLATZ - 0.24 + P - FANG); return { x: STAND + Math.sin(u * 1.7) * 3 * e, y: mix(G - R + 8, OBEN[1], smooth(e)), r: R };
}
const delle = u => (u < TREFF || u > PLATZ ? 0 : smooth((u - TREFF) / 0.12));
/** Wie weit die Haut an der Delle schon aufgerissen ist (0 bis 1) */
const riss = u => (u < TREFF || u > PLATZ ? 0 : smooth((u - TREFF - 0.03) / 0.16));
/** Kurz vor dem Schuss nimmt die Blase die Form der Gefangenen an: zwei Haarknoten */
const knoten = u => (u < PLATZ ? smooth((u + 0.7) / 0.5) * smooth((TREFF - 0.25 - u) / 0.35) : u > FANG ? smooth((u - P + 0.7) / 0.5) : 0);
/** Länge des Schlauchs, der noch am Ring hängt */
const schlauch = u => { const v = u < AB ? u + P - AB : u - AB; return 40 + 288 * smooth((v - 0.9) / 4.4); };

// ---------- Seifenhaut ----------
const BUNT = ["#ff6fc0", "#ffa65c", "#fff07a", "#6ff0b4", "#5cd3ff", "#a583ff", "#ff6fc0"];
const farben = (c, x, y, a) => { if (!c.createConicGradient) { const g = c.createLinearGradient(x - 150, y - 150, x + 150, y + 150); BUNT.forEach((f, i) => g.addColorStop(i / 6, f)); return g; } const g = c.createConicGradient(a, x, y); BUNT.forEach((f, i) => { g.addColorStop(i / 12, f); g.addColorStop(0.5 + i / 12, f); }); return g; };
/** Kontur der Seifenhaut: dünn, dunkel schillernd statt Tusche */
const SCHILLER = ["#b3218f", "#d4483f", "#8a35c9", "#2c62d6", "#0f8a9c", "#6a35c4", "#b3218f"];
const saum = (c, x, y, a = 0.4) => { if (!c.createConicGradient) return "#7a35c4"; const g = c.createConicGradient(a, x, y); SCHILLER.forEach((f, i) => g.addColorStop(i / 6, f)); return g; };
/** Farbschlieren: weiche, breite Bahnen, die langsam durch die Haut fließen */
function fluss(c, form, x, y, r, t) {
  inside(c, form, () => { c.lineCap = "round"; [["#ff7fcb", -0.55, 0.2], ["#ffe98a", -0.2, 1.7], ["#74e6ff", 0.22, 3.1], ["#b78cff", 0.6, 4.4]].forEach(([f, q, ph]) => {
    c.beginPath(); for (let i = 0; i <= 16; i++) { const k = i / 8 - 1, X = x + k * r * 1.1, Y = y + (q + 0.17 * Math.sin(k * 2.6 + ph + t * 0.7) + k * 0.28) * r; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }
    for (const w of [0.36, 0.28, 0.2, 0.12]) { c.globalAlpha = 0.12; strich(c, r * w, f); } }); c.globalAlpha = 1; });
}
const linie = pts => c => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
/** Umriss: wabbelt, bei tief > 0 mit Delle in Richtung w */
function rand(b, t, w = 0, tief = 0, wab = 1, kn = 0) {
  const p = [], n = 150; for (let i = 0; i < n; i++) {
    const a = i / n * TAU, d = Math.atan2(Math.sin(a - w), Math.cos(a - w)), z = b.r * wab * (0.016 * Math.sin(2 * a + t * 3) + 0.010 * Math.sin(3 * a - t * 4.1));
    let q = b.r + z - tief * Math.exp(-((d / 0.25) ** 2)) + tief * 0.2 * Math.exp(-(((Math.abs(d) - 0.62) / 0.24) ** 2));
    if (kn > 0) for (const o of [4.02, 5.4]) { const d = Math.cos(a - o) * b.r * 1.02, e = (0.34 * kn * b.r) ** 2 - (Math.sin(a - o) * b.r * 1.02) ** 2; if (e > 0 && d > 0) q = Math.max(q, d + Math.sqrt(e)); }
    p.push([b.x + Math.cos(a) * q, b.y + Math.sin(a) * q]);
  } return linie(p);
}
/** Haut hinter dem Inhalt: zarte Füllung, bunter Rand nach innen, Schlieren */
function haut(c, form, x, y, r, t, kr = 1) {
  const f = farben(c, x, y, t * 0.35 - 0.7);
  inside(c, form, () => {
    const g = c.createRadialGradient(x, y, r * 0.2, x, y, r * 1.05); g.addColorStop(0, "rgba(255,250,255,.20)"); g.addColorStop(0.7, "rgba(236,214,255,.26)"); g.addColorStop(1, "rgba(190,140,255,.55)"); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 2, r * 6, r * 4);
    c.beginPath(); form(c);
    for (const [w, a] of [[0.8, 0.22], [0.46, 0.45], [0.2, 0.95]]) { c.globalAlpha = a * kr; strich(c, r * w, f); }
    c.globalAlpha = 1;
  });
}
/** Glanz und Kontur vor dem Inhalt */
function glanz(c, form, x, y, r, lw = 6) {
  inside(c, form, () => { c.beginPath(); form(c); c.globalAlpha = 0.85; strich(c, lw * 2.1, "#fff"); c.globalAlpha = 1; });
  c.beginPath(); form(c); strich(c, lw, saum(c, x, y));
  c.lineCap = "round"; c.beginPath(); c.arc(x, y, r * 0.79, -2.75, -2.05); strich(c, r * 0.105, "rgba(255,255,255,.95)"); c.beginPath(); c.arc(x, y, r * 0.79, -1.84, -1.8); strich(c, r * 0.105, "rgba(255,255,255,.95)");
  c.beginPath(); c.arc(x, y, r * 0.83, 0.35, 1.05); strich(c, r * 0.055, "rgba(255,255,255,.7)");
}
const klein = (c, x, y, r, t, fn) => { const f = rand({ x, y, r }, t, 0, 0, 1.3); haut(c, f, x, y, r, t + x); if (fn) fn(); glanz(c, f, x, y, r, Math.max(3, Math.min(5, r * 0.1))); };
// Riss: gezacktes Loch um den Ball
const zacken = k => { const p = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.12, q = (i % 2 ? 62 : [112, 94, 116, 90, 106, 96, 114, 92, 104][i / 2]) * k; p.push([ZIEL[0] + 6 + Math.cos(a) * q, ZIEL[1] + Math.sin(a) * q]); } return linie(p); };
const ohneLoch = (c, k, fn) => { if (k <= 0) return fn(); c.save(); c.beginPath(); c.rect(-400, -600, W + 800, 1600); zacken(k)(c); c.clip("evenodd"); fn(); c.restore(); };

// ---------- Formschnitt (Kulisse: dünne grüne Kontur, dunstig) ----------
const GRUEN = { hell: "#b9e2b6", mitte: "#86c1a2", tief: "#68a596", rand: "#3f8578" }, TOPF = "#a27fae";
const kurve = (pts, st = 10) => { const n = pts.length, aus = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[(i + k + n) % n]); for (let j = 0; j < st; j++) { const u = j / st, q = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3); aus.push([q(0), q(1)]); } } return aus; };
function busch(b, pts, r = 11, saat = 5, eck = false) {
  let p = eck ? pts : kurve(pts); let fl = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; fl += x * v - u * y; }); if (fl < 0) p = [...p].reverse();
  const f = new Path2D(); p.forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); f.closePath();
  let rest = 0; const z = rng(saat); p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - y); while (rest < l) { const q = r * z(0.85, 1.15), X = mix(x, u, rest / l), Y = mix(y, v, rest / l); f.moveTo(X + q, Y); f.arc(X, Y, q, 0, TAU); rest += r * 1.35; } rest -= l; });
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs) - r, x1 = Math.max(...xs) + r, y0 = Math.min(...ys) - r, y1 = Math.max(...ys) + r;
  b.save(); b.lineJoin = "round"; b.lineWidth = 7; b.strokeStyle = GRUEN.rand; b.stroke(f); b.clip(f);
  b.fillStyle = GRUEN.hell; b.fill(f); b.save(); b.translate(9, 11); b.fillStyle = GRUEN.mitte; b.fill(f); b.restore();
  b.save(); const neg = new Path2D(); neg.addPath(f, new DOMMatrix([1, 0, 0, 1, -13, -14])); const aus = document.createElement("canvas"); aus.width = 2 * (x1 - x0); aus.height = 2 * (y1 - y0); const a = aus.getContext("2d"); a.setTransform(2, 0, 0, 2, -2 * x0, -2 * y0); a.fillStyle = GRUEN.tief; a.fill(f); a.globalCompositeOperation = "destination-out"; a.fill(neg); b.drawImage(aus, x0, y0, x1 - x0, y1 - y0); b.restore();
  b.lineCap = "round"; for (let i = 0, n = (x1 - x0) * (y1 - y0) / 620; i < n; i++) { const x = z(x0, x1), y = z(y0, y1), w = z(-0.5, 0.5); b.beginPath(); b.ellipse(x, y, 6, 4.5, w, 0.15, Math.PI - 0.15); strich(b, 3, i % 3 ? "rgba(70,136,124,.38)" : "rgba(206,240,200,.7)"); }
  b.restore();
}
const topf = (b, x, y, w, h = 34) => { shape(b, poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 - 8, y], [x - w / 2 + 8, y]]), linX(b, x - w / 2, x + w / 2, [[0, "#fff0e4"], [0.6, "#e9c9cf"], [1, "#b796c4"]]), TOPF, 3.5); shape(b, box(x - w / 2 - 7, y - h - 8, w + 14, 14, 5), "#fff4ea", TOPF, 3.5); };
const loch = (b, x, y, r) => { shape(b, ell(x, y, r, r * 1.15), "#3f7a72", null); b.fillStyle = "#fff6e6"; b.beginPath(); b.arc(x + r * 0.25, y - r * 0.3, r * 0.36, 0, TAU); b.fill(); };
function hase(b, x, y) { b.save(); b.translate(x, y);
  busch(b, [[-6, -196], [-30, -250], [-34, -304], [-16, -312], [2, -262], [14, -206]], 9, 3);
  busch(b, [[30, -200], [30, -254], [48, -306], [64, -296], [56, -240], [44, -194]], 9, 4);
  busch(b, [[-62, -40], [-70, -90], [-44, -128], [-18, -140], [-30, -172], [-12, -206], [30, -214], [62, -192], [66, -160], [42, -138], [54, -110], [66, -72], [66, -40]], 10, 6);
  busch(b, [[-84, -60], [-62, -66], [-54, -48], [-66, -34], [-86, -40]], 8, 8);
  loch(b, 34, -178, 9); shape(b, ell(68, -168, 7, 5), "#ff9d9d", TOPF, 3); topf(b, 0, 0, 132, 30); b.restore(); }
function schwan(b, x, y) { b.save(); b.translate(x, y);
  busch(b, [[-92, -118], [-66, -84], [-20, -78], [26, -96], [40, -150], [22, -196], [24, -246], [62, -268], [92, -248], [92, -222], [66, -218], [66, -190], [84, -140], [82, -80], [50, -44], [-30, -38], [-78, -64]], 9, 9);
  busch(b, [[-70, -92], [-30, -112], [22, -92], [30, -66], [-10, -56], [-50, -68]], 8, 10);
  shape(b, poly([[94, -244], [126, -226], [92, -218]]), "#ff9f5a", TOPF, 3.5); loch(b, 70, -242, 8); topf(b, 0, 0, 150, 30); b.restore(); }
function elefant(b, x, y) { b.save(); b.translate(x, y);
  for (const q of [70, 150]) busch(b, [[q - 24, -110], [q + 26, -110], [q + 26, -4], [q - 24, -4]], 9, q);
  busch(b, [[-66, -190], [-30, -236], [40, -244], [130, -238], [196, -190], [206, -120], [170, -78], [60, -76], [-10, -96], [-44, -120]], 11, 12);
  for (const q of [24, 186]) busch(b, [[q - 26, -110], [q + 26, -110], [q + 26, -4], [q - 26, -4]], 9, q);
  busch(b, [[-24, -240], [-70, -246], [-108, -216], [-122, -214], [-130, -250], [-122, -300], [-146, -308], [-164, -280], [-166, -220], [-150, -172], [-112, -146], [-70, -140], [-20, -156], [0, -200]], 9, 13);
  busch(b, [[-36, -232], [10, -250], [44, -214], [36, -152], [2, -128], [-26, -156], [-40, -196]], 10, 14);
  loch(b, -78, -204, 9); shape(b, c => { c.moveTo(-104, -150); c.quadraticCurveTo(-122, -118, -150, -122); c.quadraticCurveTo(-126, -106, -98, -118); c.quadraticCurveTo(-84, -126, -84, -146); c.closePath(); }, "#fff6e6", TOPF, 3.5); b.restore(); }

// ---------- Himmel, Garten ----------
function himmel(b, Q) {
  b.fillStyle = lin(b, -270, FT, [[0, "#9c86dc"], [0.3, "#c9a0e0"], [0.58, "#f7b4bd"], [0.8, "#ffcf9f"], [1, "#ffe9bd"]]); b.fillRect(Q.x0, Q.y0, Q.x1 - Q.x0, FT - Q.y0 + 4);
  // Die Sonne geht hinter den Hügeln auf, weich und ohne harte Kante
  glow(b, 900, 205, 620, "255,232,180", 0.9); b.save(); b.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + 0.1; b.moveTo(900, 205); b.arc(900, 205, 1300, a, a + 0.15); } const st = b.createRadialGradient(900, 205, 90, 900, 205, 900); st.addColorStop(0, "rgba(255,246,214,.34)"); st.addColorStop(1, "rgba(255,246,214,0)"); b.fillStyle = st; b.fill(); b.restore();
  glow(b, 900, 205, 150, "255,248,220", 0.9); shape(b, ell(900, 205, 66), "#fff6d6", null);
  const wolke = (x, y, s, f) => { b.fillStyle = f; b.beginPath(); for (const [u, v, r] of [[-90, 0, 22], [-50, -14, 34], [0, -26, 44], [48, -10, 32], [92, 2, 20]]) { b.moveTo(x + u * s + r * s, y + v * s); b.arc(x + u * s, y + v * s, r * s, 0, TAU); } b.rect(x - 92 * s, y - 6 * s, 184 * s, 28 * s); b.fill(); };
  for (const [x, y, s] of [[150, -150, 1.1], [1400, -205, 0.8], [330, 60, 0.7], [1690, 10, 0.75]]) { wolke(x, y + 7, s, "#dba6d6"); wolke(x, y, s, "#ffe3dc"); }
  const berg = (p, f) => { b.fillStyle = f; b.beginPath(); b.moveTo(Q.x0, FT + 5); kurve([[-200, 500], ...p, [1960, 500]], 12).slice(12, (p.length + 1) * 12).forEach(([x, y]) => b.lineTo(x, y)); b.lineTo(Q.x1, FT + 5); b.closePath(); b.fill(); };
  berg([[-60, 170], [180, 120], [420, 200], [700, 238], [1000, 236], [1240, 170], [1480, 110], [1820, 180]], "#d6a2d8");
  berg([[-60, 240], [240, 226], [520, 262], [720, 246], [960, 268], [1240, 226], [1500, 246], [1820, 220]], "#a986cf");
  b.fillStyle = lin(b, 200, FT, [[0, "rgba(255,226,196,0)"], [1, "rgba(255,226,196,.65)"]]); b.fillRect(Q.x0, 200, Q.x1 - Q.x0, FT - 200);
}
function hecke(b, Q) {
  const p = [[Q.x0 - 30, FT + 4], [Q.x0 - 30, 268]]; for (let x = Q.x0 - 30; x <= Q.x1 + 30; x += 60) p.push([x, 268]); p.push([Q.x1 + 30, FT + 4]); busch(b, p, 10, 21, true);
}
// Boden: geharkter Kies in Bodenkoordinaten (x längs, z nach hinten)
const VY = -1082, pr = (x, z) => { const k = 1 / (1 + 0.000417 * z); return [M + (x - M) * k, VY + (G - VY) * k]; };
function kies(b, Q) {
  b.fillStyle = lin(b, FT, Q.y1, [[0, "#ecc6bd"], [0.3, "#fbe2cb"], [0.75, "#fff0da"], [1, "#f3d3c4"]]); b.fillRect(Q.x0, FT, Q.x1 - Q.x0, Q.y1 - FT);
  b.save(); b.beginPath(); b.rect(Q.x0, FT, Q.x1 - Q.x0, Q.y1 - FT); b.clip();
  // Rillen fließen wie Wasser um den Mittelkreis: jede Bahn weicht dem äußersten Ring aus, nichts bricht ab
  const rille = pts => { for (const [d, f] of [[2.6, "rgba(255,255,255,.6)"], [0, "rgba(232,176,146,.42)"]]) { b.beginPath(); pts.forEach(([x, y], i) => (i ? b.lineTo(x, y + d) : b.moveTo(x, y + d))); strich(b, 3.2, f); } };
  const RR = 292, bahn = (x, z0) => { const v = Math.sign(z0), n = Math.abs(z0); let a = Math.sqrt(Math.max(0, RR * RR - x * x)), e = n + RR; for (let i = 0; i < 26; i++) { const q = (a + e) / 2; if (q * (1 - RR * RR / (x * x + q * q)) < n) a = q; else e = q; } return v * a; };
  for (let k = -3; k < 11; k++) { const z0 = (k + 0.5) * 54, p = []; for (let x = -1150; x <= 1150; x += 10) p.push(pr(M + x, bahn(x, z0))); rille(p); }
  for (const q of [188, 240, RR]) { const p = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU; p.push(pr(M + Math.cos(a) * q, Math.sin(a) * q)); } rille(p); }
  const z = rng(77); for (let i = 0; i < 120; i++) { const [x, y] = pr(z(-150, W + 150), z(-130, 520)), s = z(1.5, 3.6) * mix(0.6, 1.2, (y - FT) / 390); b.fillStyle = ["#d9a9b4", "#fffaf0", "#c39bc4", "#f0c39c"][i % 4]; b.beginPath(); b.ellipse(x, y, s * 1.5, s, 0, 0, TAU); b.fill(); }
  // Morgenlicht: lange weiche Bahnen
  const l = b.createRadialGradient(930, 440, 30, 930, 440, 620); l.addColorStop(0, "rgba(255,250,225,.75)"); l.addColorStop(1, "rgba(255,250,225,0)"); b.fillStyle = l; b.fillRect(Q.x0, FT, Q.x1 - Q.x0, Q.y1 - FT);
  b.fillStyle = lin(b, FT, FT + 46, [[0, "rgba(120,72,150,.42)"], [1, "rgba(120,72,150,0)"]]); b.fillRect(Q.x0, FT, Q.x1 - Q.x0, 46); b.restore();
  b.save(); b.translate(0, 3.5); K.fieldLines(b, "rgba(255,255,255,.95)", Q); b.restore(); for (const d of [-0.9, 0.9]) { b.save(); b.translate(d, d * 0.6); K.fieldLines(b, "#7446b4", Q); b.restore(); }
}

// ---------- Otter ----------
const RING = [536, 62], RX = 46, RY = 144;
const FELL = "#a8674a", FELL2 = "#7f4540", CREME = "#ffe6c6";
const wiege = t => Math.sin(t * 1.5) * 0.035;
function wanneHinten(c) { shape(c, ell(300, 318, 126, 24), "#7d8fb5", INK, 6); }
function wanneVorn(c, t) {
  const f = k => { k.moveTo(174, 318); k.lineTo(200, 420); k.quadraticCurveTo(300, 446, 400, 420); k.lineTo(426, 318); k.quadraticCurveTo(300, 366, 174, 318); k.closePath(); };
  shape(c, f, linX(c, 174, 426, [[0, "#dbe7f5"], [0.25, "#f6fbff"], [0.55, "#a9bbd6"], [1, "#6f7fae"]]), INK, 7);
  inside(c, f, () => { for (const y of [366, 392]) { c.beginPath(); c.moveTo(170, y - 12); c.quadraticCurveTo(300, y + 30, 430, y - 12); strich(c, 5, "rgba(62,72,122,.45)"); c.beginPath(); c.moveTo(170, y - 6); c.quadraticCurveTo(300, y + 36, 430, y - 6); strich(c, 3, "rgba(255,255,255,.7)"); } });
  c.beginPath(); c.moveTo(174, 318); c.quadraticCurveTo(300, 366, 426, 318); strich(c, 15, INK); strich(c, 6, "#f6fbff");
  c.beginPath(); c.ellipse(410, 362, 13, 18, 0.2, -1.4, 1.7); strich(c, 13, INK); strich(c, 5, "#dbe7f5");
  // Schaum quillt über den Rand
  for (const [x, y, r] of [[196, 316, 17], [222, 328, 22], [254, 338, 18], [372, 332, 21], [402, 320, 16], [246, 358, 13], [226, 356, 10]]) { const q = r + Math.sin(t * 2 + x) * 1.2; shape(c, ell(x, y, q), "#fff", INK, 5); }
  for (const [x, y, r] of [[196, 316, 17], [222, 328, 22], [254, 338, 18], [372, 332, 21], [402, 320, 16], [246, 358, 13]]) { shape(c, ell(x, y, r - 1), "#fbf6ff", null); c.beginPath(); c.arc(x, y, r * 0.62, 0.2, 1.7); strich(c, 3.5, "#d9b8f0"); }
}
function otter(c, t) {
  const w = wiege(t), blick = Math.sin(t * 0.6) * 1.5;
  wanneHinten(c);
  // Schwanz hängt aus der Wanne
  shape(c, k => { k.moveTo(236, 330); k.bezierCurveTo(190, 262, 150, 262, 138, 314 + Math.sin(t * 2.4) * 8); k.bezierCurveTo(134, 332, 152, 336, 162, 322); k.bezierCurveTo(176, 300, 196, 330, 226, 352); k.closePath(); }, FELL2, INK, 7);
  c.save(); c.translate(300, 330); c.rotate(w); c.translate(-300, -330);
  const leib = k => { k.moveTo(224, 348); k.bezierCurveTo(214, 292, 252, 232, 300, 172); k.lineTo(374, 172); k.bezierCurveTo(392, 214, 396, 286, 376, 348); k.closePath(); };
  shape(c, leib, FELL, INK, 7);
  inside(c, leib, () => { shape(c, ell(338, 312, 32, 62, 0.1), CREME, null); c.fillStyle = "rgba(96,40,72,.35)"; c.beginPath(); c.ellipse(234, 276, 30, 120, 0.42, 0, TAU); c.fill(); c.beginPath(); c.ellipse(338, 182, 58, 20, 0, 0, TAU); c.fill(); });
  c.translate(300, 180); c.rotate(0.07); c.translate(-258, -178);
  // Kopf: breit, flache Schnauze
  for (const x of [240, 352]) { shape(c, ell(x, 104, 15), FELL, INK, 6); shape(c, ell(x, 106, 6), "#ff9f94", null); }
  const kopf = k => { k.moveTo(296, 66); k.bezierCurveTo(346, 66, 372, 96, 372, 130); k.bezierCurveTo(372, 170, 340, 188, 300, 188); k.bezierCurveTo(258, 188, 226, 168, 226, 130); k.bezierCurveTo(226, 92, 252, 66, 296, 66); k.closePath(); };
  shape(c, kopf, FELL, INK, 7); inside(c, kopf, () => { c.fillStyle = "rgba(96,40,72,.32)"; c.beginPath(); c.ellipse(228, 144, 26, 60, 0.2, 0, TAU); c.fill(); });
  shape(c, k => { k.moveTo(318, 136); k.bezierCurveTo(346, 124, 370, 134, 366, 154); k.bezierCurveTo(362, 180, 336, 184, 318, 178); k.bezierCurveTo(298, 186, 268, 180, 268, 154); k.bezierCurveTo(268, 134, 294, 126, 318, 136); k.closePath(); }, CREME, INK, 5);
  shape(c, ell(320, 136, 16, 11), "#3a2142", INK, 4); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(315, 132, 5, 3, 0, 0, TAU); c.fill();
  shape(c, k => { k.moveTo(300, 158); k.quadraticCurveTo(320, 164, 340, 157); k.quadraticCurveTo(334, 180, 318, 179); k.quadraticCurveTo(304, 178, 300, 158); k.closePath(); }, "#a3304d", INK, 4.5); shape(c, box(313, 160, 13, 9, 2), "#fff", null);
  for (const x of [288, 346]) { shape(c, ell(x, 112, 11, 14), INK, null); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 3 + blick, 107, 5, 0, TAU); c.fill(); }
  c.fillStyle = "rgba(255,120,120,.5)"; c.beginPath(); c.ellipse(262, 142, 12, 8, 0, 0, TAU); c.fill();
  c.beginPath(); for (const [x, d, y] of [[272, -44, -6], [272, -42, 8], [364, 34, -6], [364, 32, 8]]) { c.moveTo(x, 156 + y * 0.5); c.lineTo(x + d, 156 + y * 1.6); } strich(c, 3.5, INK);
  // Strohhut
  shape(c, ell(298, 78, 98, 21, -0.05), "#ffd873", INK, 7); inside(c, ell(298, 78, 98, 21, -0.05), () => { c.beginPath(); for (let x = 210; x < 392; x += 16) { c.moveTo(x, 60); c.lineTo(x - 12 + (x - 298) * 0.12, 100); } strich(c, 3.5, "#d99a45"); });
  const krone = k => { k.moveTo(246, 74); k.bezierCurveTo(248, 22, 272, 12, 298, 12); k.bezierCurveTo(328, 12, 346, 24, 350, 72); k.quadraticCurveTo(298, 90, 246, 74); k.closePath(); };
  shape(c, krone, "#ffe291", INK, 7); inside(c, krone, () => { c.beginPath(); c.moveTo(236, 58); c.quadraticCurveTo(298, 76, 360, 55); strich(c, 20, "#a26be0"); c.beginPath(); c.moveTo(236, 40); c.quadraticCurveTo(298, 54, 360, 37); c.moveTo(240, 24); c.quadraticCurveTo(298, 38, 356, 21); strich(c, 3.5, "#d99a45"); });
  c.beginPath(); c.moveTo(262, 40); c.quadraticCurveTo(268, 26, 284, 22); strich(c, 6, "#fff8d8");
  c.restore();
}
/** Arm mit Ellbogen: vom Oberarm zum Handgelenk schmaler */
function arm(c, S, E, H) {
  const p = [], ecke = 0.72; for (let i = 0; i <= 34; i++) { const k = i / 34, a = [mix(S[0], E[0], ecke), mix(S[1], E[1], ecke)], b = [mix(H[0], E[0], ecke), mix(H[1], E[1], ecke)]; let q; if (k < 0.38) q = [mix(S[0], a[0], k / 0.38), mix(S[1], a[1], k / 0.38)]; else if (k < 0.62) q = qu(a, E, b, (k - 0.38) / 0.24); else q = [mix(b[0], H[0], (k - 0.62) / 0.38), mix(b[1], H[1], (k - 0.62) / 0.38)]; p.push([...q, k < 0.5 ? mix(21, 16.5, k * 2) : mix(16.5, 10.5, k * 2 - 1)]); }
  const zug = (d, f, dy = 0, n0 = 0) => { c.fillStyle = f; c.beginPath(); for (const [x, y, r] of p.slice(n0)) { c.moveTo(x + r + d, y + dy); c.arc(x, y + dy, Math.max(1, r + d), 0, TAU); } c.fill(); };
  zug(6, INK, 0, 3); zug(0, FELL2); zug(-2.5, FELL, -3);
}
/** Pfote: Handrücken an einer Seite des Stiels, drei Finger schließen sich darum (seite 1 = von unten, -1 = von oben) */
const pfote = (c, x, y, w, seite) => at(c, x, y, w, 1, () => {
  shape(c, ell(-21, 3, 8, 6), FELL2, INK, 5);
  shape(c, ell(0, 14, 23, 15), FELL2, INK, 6);
  for (const q of [-14, 0, 14]) { const f = k => { k.moveTo(q, 13); k.lineTo(q * 1.04, -9); }; c.beginPath(); f(c); strich(c, 20, INK); c.beginPath(); f(c); strich(c, 11, "#9a5c4c"); }
  shape(c, ell(0, 18, 18, 8), "#9a5c4c", null);
}, seite);
function arme(c, t) {
  const w = wiege(t), dreh = ([x, y]) => [404 + (x - 404) * Math.cos(w) - (y - 268) * Math.sin(w), 268 + (x - 404) * Math.sin(w) + (y - 268) * Math.cos(w)], st = w - 0.446;
  const o = dreh([462, 247]), u = dreh([392, 281]);
  arm(c, [364, 232], [428, 214], [o[0] - 6, o[1] - 18]); pfote(c, ...o, st, -1);
  arm(c, [304, 222], [312, 322], [u[0] - 4, u[1] + 20]); pfote(c, ...u, st, 1);
}
const RINGROT = "#ff7a59";
function ringHinten(c, t) { ringDreh(c, t, () => { c.beginPath(); c.ellipse(RING[0], RING[1], RX, RY, 0, Math.PI / 2, Math.PI * 1.5); strich(c, 25, INK); strich(c, 14, "#c94a55"); }); }
function ringVorn(c, t) {
  ringDreh(c, t, () => {
    rohr(c, k => { k.moveTo(352, 300); k.lineTo(RING[0] - 4, RING[1] + RY + 6); }, 13, "#e7a75f"); c.beginPath(); c.moveTo(356, 294); c.lineTo(RING[0] - 18, RING[1] + RY + 9); strich(c, 4, "#ffd79a");
    c.beginPath(); c.ellipse(RING[0], RING[1], RX, RY, 0, -Math.PI / 2 - 0.02, Math.PI / 2 + 0.02); strich(c, 25, INK); strich(c, 14, RINGROT); c.beginPath(); c.ellipse(RING[0] - 3, RING[1], RX, RY - 2, 0, -1.3, -0.2); strich(c, 4, "#ffd0b0");
    shape(c, ell(RING[0], RING[1] + RY, 17, 14), "#ffd873", INK, 6);
  });
}
const ringDreh = (c, t, fn) => at(c, 404, 268, wiege(t), 1, () => { c.translate(-404, -268); fn(); });
/** Schlauchblase, die sich aus dem Ring wölbt */
function schlauchForm(t, L) {
  const o = [], n = [], N = 70, w = wiege(t) * 160, z = clamp((L - 40) / 288, 0, 1), hoch = mix(118, 166, z), cx = L * mix(0.4, 0.53, z), rx = L - cx;
  for (let i = 0; i <= N; i++) {
    const q = Math.sin(i / N * Math.PI / 2), X = q * L, hals = (RY - 6) * (1 - smooth(q / 0.62)), kugel = hoch * Math.sqrt(Math.max(0, 1 - ((X - cx) / rx) ** 2)), h = (hals ** 3 + kugel ** 3) ** (1 / 3) * (1 + 0.018 * Math.sin(q * 7 + t * 3.4) * q);
    const x = RING[0] + w * 0.4 + X, y = RING[1] + w * 0.3 - 16 * q * z + Math.sin(q * 4 - t * 2.6) * 5 * q;
    o.push([x, y - h]); n.unshift([x, y + h]);
  }
  const h0 = []; for (let i = 1; i < 16; i++) { const a = Math.PI / 2 + i / 16 * Math.PI; h0.push([RING[0] + w * 0.4 + Math.cos(a) * (RX - 5), RING[1] + w * 0.3 + Math.sin(a) * (RY - 6)]); }
  return linie([...o, ...n, ...h0]);
}
function schlauchMalen(c, t, u) {
  const L = schlauch(u), z = clamp((L - 40) / 288, 0, 1), f = schlauchForm(t, L), x = RING[0] + L * 0.52, y = RING[1] - 12, r = mix(70, 160, z);
  haut(c, f, x, y, 150, t, 0.9); fluss(c, f, x, y, 165, t + 2);
  inside(c, f, () => { c.beginPath(); f(c); c.globalAlpha = 0.8; strich(c, 10, "#fff"); c.globalAlpha = 1; });
  c.beginPath(); f(c); strich(c, 5, saum(c, x, y));
  inside(c, f, () => { c.lineCap = "round"; c.globalAlpha = smooth(z * 2); c.beginPath(); c.ellipse(x, y, r * 0.8, r * 0.82, 0, -1.25, -0.5); strich(c, r * 0.1, "rgba(255,255,255,.95)"); c.beginPath(); c.arc(x, y, r * 0.8, 1.0, 1.55); strich(c, r * 0.05, "rgba(255,255,255,.7)"); c.globalAlpha = 1; });
}

// ---------- Igel und Maulwurf ----------
function igel(c, x, y, t) {
  const v = t % 26, FALL = 13, RUECKEN = 196; // einmal alle 26 s: Plopp, weiche Landung auf dem Heckenelefanten
  if (v > FALL && v < FALL + 5) { const k = clamp((v - FALL) / 0.55, 0, 1), auf = smooth((v - FALL - 3.4) / 1.6), R0 = RUECKEN - 52; if (k < 0.5) { c.save(); c.globalAlpha = 1 - k * 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = 82 + k * 60; shape(c, ell(x + Math.cos(a) * q, y + Math.sin(a) * q, 6), BUNT[i % 6], INK, 3); } c.restore(); }
    const Y = auf > 0 ? mix(R0, y, auf) : mix(y, R0, k * k) - (k >= 1 ? Math.abs(Math.sin((v - FALL - 0.55) * 7)) * 22 * Math.exp(-(v - FALL - 0.55) * 3) : 0); igelBlase(c, x, Y, t, auf > 0 ? smooth(auf * 5) : 0); return; }
  igelBlase(c, x + Math.sin(t * 0.7) * 5 * smooth((v - 18) / 2 + (v < 14 ? 9 : 0)), y + Math.sin((v - 18) * 1.1) * 6 * (v < 14 ? smooth((FALL - v) / 1) : smooth((v - 18) / 2)), t, 1);
}
/** Haut mit Beulen dort, wo die Stacheln drücken */
const beulen = (x, y, r, t) => { const p = []; for (let i = 0; i < 180; i++) { const a = i / 180 * TAU; let q = r + 1.2 * Math.sin(2 * a + t * 3); for (let k = 1; k < 30; k += 2) { const w = Math.PI * 0.78 + k / 29 * Math.PI * 1.44, d = Math.atan2(Math.sin(a - w), Math.cos(a - w)); q += (k % 4 === 1 ? 8 : 3) * Math.exp(-((d / 0.05) ** 2)); } p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return linie(p); };
function igelBlase(c, x, y, t, da) {
  const s = 1 + Math.sin(t * 2.2) * 0.008; const f0 = beulen(x, y, 76, t);
  c.save(); c.globalAlpha *= da; if (da > 0) haut(c, f0, x, y, 76, t); c.restore(); (() => at(c, x, y + 3, Math.sin(t * 0.9) * 0.05, 1.12 * s, () => {
    const st = []; for (let k = 0; k < 30; k++) { const a = Math.PI * 0.78 + k / 29 * Math.PI * 1.44, r = k % 2 ? 66 : 47; st.push([Math.cos(a) * r, Math.sin(a) * r * 0.98]); } shape(c, poly(st), "#8a5a72", INK, 5);
    c.beginPath(); for (const [a, r] of [[-2.7, 38], [-2.2, 40], [-1.6, 40], [-1, 40], [-0.45, 38]]) { c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * (r - 9), Math.sin(a) * (r - 9)); } strich(c, 3.5, "#d3a0a8");
    // schmaler Bauch, dicke Backen
    shape(c, k => { k.moveTo(-15, 12); k.quadraticCurveTo(-9, 28, -16, 42); k.quadraticCurveTo(0, 50, 16, 42); k.quadraticCurveTo(9, 28, 15, 12); k.closePath(); }, "#ffd9b0", INK, 4.5);
    shape(c, ell(-10, 45, 8, 5), "#c9836c", INK, 3.5); shape(c, ell(10, 45, 8, 5), "#c9836c", INK, 3.5);
    shape(c, k => { k.moveTo(0, -24); k.bezierCurveTo(20, -26, 26, -12, 28, -2); k.bezierCurveTo(34, 14, 14, 20, 0, 16); k.bezierCurveTo(-14, 20, -34, 14, -28, -2); k.bezierCurveTo(-26, -12, -20, -26, 0, -24); k.closePath(); }, "#ffe6c6", INK, 4.5);
    for (const d of [-1, 1]) { shape(c, ell(d * 11, -9, 9, 10), "#fff", INK, 3.5); c.fillStyle = INK; c.beginPath(); c.arc(d * 11 + d * 4, -10, 4.2, 0, TAU); c.fill(); c.fillStyle = "rgba(255,110,120,.55)"; c.beginPath(); c.ellipse(d * 19, 6, 7, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(d * 7, 27); c.lineTo(d * 14, 21); strich(c, 7, INK); }
    shape(c, ell(0, 1, 5, 4), INK, null); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 17, 5, 11, d > 0 ? -0.6 : Math.PI - 0.9, d > 0 ? 0.9 : Math.PI + 0.6); strich(c, 3, "#c9836c"); } shape(c, ell(0, 11, 4, 3), INK, null);
    shape(c, k => { k.moveTo(28, -34); k.quadraticCurveTo(38, -20, 28, -17); k.quadraticCurveTo(18, -20, 28, -34); k.closePath(); }, "#8fe3ff", INK, 3);
  }))();
  if (da > 0) { c.save(); c.globalAlpha *= da; glanz(c, f0, x, y, 76, 4.5); c.restore(); }
}
const pranke = (c, x, y, rot, sc = 1) => at(c, x, y, rot, sc, () => { // breite Schaufelhand mit runden Fingern und hellen Krallen
  const f = d => { c.beginPath(); for (const k of [-1.5, -0.5, 0.5, 1.5]) { const a = k * 0.5; c.moveTo(Math.sin(a) * 10, -Math.cos(a) * 10); c.lineTo(Math.sin(a) * d, -Math.cos(a) * d); } };
  f(31); strich(c, 20, INK); shape(c, ell(0, 0, 21, 19), "#ff9d9d", INK, 5); f(31); strich(c, 11, "#fff3dc"); f(22); strich(c, 11, "#ff9d9d"); shape(c, ell(0, 1, 18, 15), "#ff9d9d", null);
  c.beginPath(); c.arc(0, 0, 11, 0.4, 2.6); strich(c, 4, "#e0707f"); });
/** Gärtner-Maulwurf an der Hecke: schaut hoch und zeigt auf die Gefangene */
function maulwurf(c, t) {
  const x = 1474, y = 346, hub = Math.sin(t * 3.2);
  K.schatten(c, x + 2, 50, 0.24, y);
  at(c, x, y, 0, 0.85, () => {
    for (const q of [-24, 24]) shape(c, ell(q - 3, -5, 22, 10), "#ff9d9d", INK, 5);
    // freie Hand vor Staunen gespreizt
    c.beginPath(); c.moveTo(36, -66); c.quadraticCurveTo(64, -58, 62, -84); strich(c, 28, INK); strich(c, 17, "#57488a"); pranke(c, 63, -94 + hub * 2, 0.25, 0.72);
    const f = k => { k.moveTo(-44, -12); k.bezierCurveTo(-58, -50, -48, -92, -38, -112); k.bezierCurveTo(-28, -150, 26, -156, 40, -118); k.bezierCurveTo(54, -84, 60, -48, 46, -12); k.quadraticCurveTo(0, 4, -44, -12); k.closePath(); };
    shape(c, f, "#7a68ae", INK, 6);
    inside(c, f, () => { c.fillStyle = "#57488a"; c.beginPath(); c.ellipse(54, -62, 24, 90, -0.08, 0, TAU); c.fill(); c.fillStyle = "#a596d6"; c.beginPath(); c.ellipse(-2, -142, 30, 9, 0.05, 0, TAU); c.fill(); shape(c, box(-40, -56, 72, 80, 16), "#ffcf6b", INK, 5); shape(c, box(-22, -40, 36, 20, 7), "#ffb04d", INK, 4); });
    // Schnauze zeigt schräg nach oben, Mund offen
    shape(c, k => { k.moveTo(-14, -112); k.quadraticCurveTo(-44, -134, -66, -142); k.quadraticCurveTo(-76, -132, -66, -118); k.quadraticCurveTo(-50, -88, -20, -82); k.closePath(); }, "#cdbbe8", INK, 5);
    shape(c, ell(-26, -87, 10, 9, 0.5), "#8a2748", INK, 4.5);
    shape(c, ell(-70, -138, 12, 11), "#ff7f93", INK, 5); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-73, -142, 4, 2.6, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(20, -122); c.lineTo(42, -116); strich(c, 5, INK);
    for (const [q, h] of [[-24, -130], [8, -124]]) { shape(c, ell(q, h, 16), "#f4fcff", INK, 5); c.fillStyle = INK; c.beginPath(); c.arc(q - 5, h - 6, 6, 0, TAU); c.fill(); }
    // Zeigearm unter der Schnauze
    const hx = -72, hy = -74 + hub * 3; c.beginPath(); c.moveTo(-26, -58); c.quadraticCurveTo(-48, -44, hx, hy); strich(c, 28, INK); strich(c, 17, "#7a68ae"); shape(c, ell(-24, -60, 10), "#7a68ae", null);
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - 22, hy - 32); strich(c, 21, INK); shape(c, ell(hx - 2, hy, 16, 15), "#ff9d9d", INK, 5); c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - 22, hy - 32); strich(c, 12, "#ff9d9d"); c.beginPath(); c.moveTo(hx - 20, hy - 29); c.lineTo(hx - 23, hy - 34); strich(c, 11, "#fff3dc");
  });
}

// ---------- Spielregel ----------
/** Aufwind: zwei zarte Bögen unter der Blase, wandern mit nach oben */
function aufwind(c, x, y, r, t, a) {
  for (let i = 0; i < 2; i++) { const k = (i + 1 - (t * 0.5 + 0.42) % 1) / 2, q = mix(0.46, 0.26, k); c.save(); c.globalAlpha = 0.62 * a * smooth(k * 6) * smooth((1 - k) * 6); c.beginPath(); c.arc(x, y + 24 + k * 104, r, Math.PI / 2 - q, Math.PI / 2 + q); strich(c, 11, "#8a5ccf"); strich(c, 6, "#fff"); c.restore(); }
}
/** Schaumbart für den Heckenhasen nach dem Platzen */
function bart(c, x, y, k) { k *= 0.9; for (const [u, v, r] of [[-20, 0, 10], [18, -2, 10], [-12, 13, 12], [12, 12, 12], [0, 26, 11], [0, 4, 11]]) shape(c, ell(x + u, y + v, r * k), "#fff", INK, 4); for (const [u, v, r] of [[-12, 13, 12], [12, 12, 12], [0, 26, 11], [0, 4, 11]]) shape(c, ell(x + u, y + v, (r - 1) * k), "#fbf6ff", null); }
const HASE = [668, 338, 0.37];
export default {
  name: "Riesenseifenblasen", satz: "Fängt dich eine Blase, schwebst du davon, bis dich jemand mit dem Ball herausschießt.",
  zeit: 2.04,
  arena: {
    bg(b, Q) {
      b.save(); b.lineJoin = b.lineCap = "round"; himmel(b, Q); kies(b, Q); hecke(b, Q);
      at(b, 70, 338, 0, 0.72, () => schwan(b, 0, 0)); at(b, ...HASE.slice(0, 2), 0, HASE[2], () => hase(b, 0, 0)); at(b, 1654, 336, 0, 0.56, () => elefant(b, 0, 0)); b.restore();
    },
    mid(c, s) {
      const t = s.t, u = uhr(t); c.save(); c.lineJoin = c.lineCap = "round";
      K.schatten(c, 294, 140, 0.24, 426);
      for (let i = 0; i < 7; i++) { const [p, q] = streu(i + 3), k = (t * 0.05 + q) % 1, x = [46, 170, 30, 112, 1748, 1480, 1716][i] + Math.sin(t + i * 2) * 12, r = 9 + p * 15; c.save(); c.globalAlpha = smooth(k * 6) * smooth((1 - k) * 6); klein(c, x, mix(250, -240, k), r, t + i); c.restore(); }
      c.save(); c.translate(-6, 0); ringHinten(c, t); otter(c, t); schlauchMalen(c, t, u); ringVorn(c, t); arme(c, t); wanneVorn(c, t); c.restore();
      const bk = u > PLATZ ? smooth((u - PLATZ - 0.25) / 0.2) * smooth((5.4 - u) / 0.4) : 0; if (bk > 0) bart(c, HASE[0] + 21, HASE[1] - 54, bk * 0.7);
      maulwurf(c, t); igel(c, 1612, -96, t);
      c.restore();
    },
  },
  lage(t) {
    const u = uhr(t), B = blase(u), drin = u < PLATZ || u >= FANG;
    let ball; if (u < SCHUSS) ball = [FUSS[0], 602]; else if (u < TREFF) ball = qu(FUSS, KNICK, ZIEL, (u - SCHUSS) / (TREFF - SCHUSS)); else if (u < PLATZ) ball = ZIEL;
    else if (u < UNTEN) { const k = (u - PLATZ) / (UNTEN - PLATZ); ball = [mix(ZIEL[0], 1104, k), mix(ZIEL[1], 602, k * k)]; } else if (u < RUECK) ball = [1104, 602 - Math.abs(Math.sin((u - UNTEN) / (RUECK - UNTEN) * Math.PI)) * 44];
    else if (u < AN) { const k = (u - RUECK) / (AN - RUECK); ball = [mix(1104, FUSS[0], k), 602 - Math.sin(k * Math.PI) * 120]; } else ball = [FUSS[0], 602];
    let nx = STAND, ny = G - 54; if (drin && B) { const h = smooth((G - R + 8 - B.y) / 150); nx = B.x + mix(0, 42, h); ny = mix(G - 54, B.y - 14, h) + Math.sin(t * 2.3) * 5 * h; } else if (u < UNTEN) { const k = (u - PLATZ) / (UNTEN - PLATZ); ny = mix(OBEN[1] - 4, G - 54, k * k); }
    const hoch = G - 54 - ny;
    return { p: [{ x: KALLE, dir: 1, mood: u > SCHUSS && u < 3 ? "happy" : "", kick: u > SCHUSS - 0.08 && u < PLATZ ? 0.9 : 0, vx: 0 }, { x: nx, h: hoch > 2 ? hoch : 0, dir: -1, mood: u > 2.62 && u < 3.4 ? "happy" : "", kick: hoch > 40 && drin ? 0.45 + 0.45 * Math.sin(t * 9) : u > RUECK - 0.08 && u < RUECK + 0.25 ? 0.8 : 0, vx: 0, vy: 0 }], b: { x: ball[0], y: ball[1], a: u < TREFF ? u * 7 : 13 } };
  },
  hinten(c, s) {
    const t = s.t, u = uhr(t), B = blase(u);
    if (B) {
      const h = clamp((G - R - B.y) / 300, 0, 1); K.schatten(c, u < PLATZ || u > FANG ? s.p[1].x : B.x, mix(150, 92, h), 0.2, G + 2);
      if (u < PLATZ || u > FANG) { const a = smooth((h - 0.45) / 0.3); if (a > 0) aufwind(c, B.x, B.y, B.r, t, a); }
      const f = rand(B, t, DELLE, TIEF * delle(u), 1, knoten(u)); ohneLoch(c, riss(u), () => { haut(c, f, B.x, B.y, B.r, t); fluss(c, f, B.x, B.y, B.r, t); });
    }
    // Flugspur
    if (u > SCHUSS && u < PLATZ + 0.35) { const e = u < TREFF ? (u - SCHUSS) / (TREFF - SCHUSS) : 1; c.save(); c.globalAlpha = 1 - smooth((u - PLATZ) / 0.35); for (let i = 1; i < 10; i++) { const q = i / 11.3; if (q > e - 0.06) break; const [x, y] = qu(FUSS, KNICK, ZIEL, q), [x2, y2] = qu(FUSS, KNICK, ZIEL, q + 0.03), a = Math.atan2(y2 - y, x2 - x), l = 7 + 6 * q; c.beginPath(); c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); strich(c, 13 + 7 * q, INK); strich(c, 5 + 6 * q, "#fff"); } c.restore(); }
  },
  vorn(c, s) {
    const t = s.t, u = uhr(t), B = blase(u), p = s.p[1];
    if (B && (u < PLATZ || u > FANG + 0.5)) {
      // Staunen: große Augen zum Ball, offener Mund
      const x = p.x - 8, y = p.y - 2, a = Math.atan2(s.b.y - y, s.b.x - x);
      for (const d of [-1, 1]) { shape(c, ell(x + d * 18, y - 8, 18, 20), "#fff", INK, 4.5); c.fillStyle = INK; c.beginPath(); c.arc(x + d * 18 + Math.cos(a) * 9, y - 8 + Math.sin(a) * 9, 7, 0, TAU); c.fill(); }
      shape(c, ell(x - 2, y + 29, 10, 12), "#7c1f3c", INK, 4);
    }
    if (B) { const f = rand(B, t, DELLE, TIEF * delle(u), 1, knoten(u)), k = riss(u); ohneLoch(c, k, () => glanz(c, f, B.x, B.y, B.r, 5.5)); if (k > 0) { const g = c.createRadialGradient(...ZIEL, 30, ...ZIEL, 112); g.addColorStop(0, "#fff3a0"); g.addColorStop(0.42, "#ffcf2e"); g.addColorStop(1, "#ff7d1f"); c.lineJoin = "round"; c.beginPath(); zacken(k)(c); strich(c, 19, "#fff"); shape(c, zacken(k), g, INK, 6); } }
    // Tropfen spritzen aus dem Riss
    if (u >= TREFF && u < PLATZ + 0.2) { const k = riss(Math.min(u, PLATZ)) + Math.max(0, u - PLATZ) * 2; c.save(); c.globalAlpha = 1 - smooth((u - PLATZ) / 0.2); [[1.9, 142, 10], [3.45, 146, 12], [3.98, 140, 10], [4.55, 146, 12], [1.35, 144, 11]].forEach(([w, q, r], i) => { const x = ZIEL[0] + Math.cos(w) * q * k, y = ZIEL[1] + Math.sin(w) * q * k; at(c, x, y, w - Math.PI / 2, 1, () => shape(c, d => { d.moveTo(0, -r * 2.1); d.quadraticCurveTo(r * 1.1, -r * 0.5, r, r * 0.3); d.arc(0, r * 0.3, r, 0, Math.PI); d.quadraticCurveTo(-r * 1.1, -r * 0.5, 0, -r * 2.1); d.closePath(); }, BUNT[i % 6], INK, 4.5)); }); c.restore(); }
    if (u >= PLATZ && u < PLATZ + 0.45) { const k = (u - PLATZ) / 0.45, e = 1 - (1 - k) ** 3; c.save(); c.globalAlpha = 1 - k * k; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = R * (0.95 + e * 0.5) + (i % 3) * 16 * e, x = OBEN[0] + Math.cos(a) * r, y = OBEN[1] + Math.sin(a) * r + k * k * 50; if (i % 2) shape(c, ell(x, y, 11 - k * 5), BUNT[i % 6], INK, 4); else { c.beginPath(); c.arc(OBEN[0], OBEN[1] + k * k * 40, r, a - 0.1, a + 0.1); strich(c, 16, INK); strich(c, 8, BUNT[i % 6]); } } c.restore(); }
    // Ball größer und mit weißem Rand wie die Köpfe
    c.fillStyle = "#fff"; c.beginPath(); c.arc(s.b.x, s.b.y, BALL + 7, 0, TAU); c.fill(); K.drawBall(c, "klassik", s.b.x, s.b.y, BALL, s.b.a || 0, 1, null, { t });
  },
};
