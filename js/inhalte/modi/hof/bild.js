// Hof der Freunde-Serie „Bis 5 Siege“: Mit jedem Spiel wird es später, beim 4:4 brennt nur noch die Laterne. Der Stand hängt
// als Strichliste in Kreide an der Mauer. Alles folgt aus st.rules.serie { n, a, b }: Tageszeit, Striche, Matchball, Fenster.
// Was sich im Spiel nicht ändert, steckt in bg (fassung sagt, wann es neu gemalt wird); mid bewegt nur Kleines.
import { FT, G, GOAL_H, GOAL_W, INK, SERIE_SIEGE, TAU, W, bauschwolke, bigText, blit, bodenX, box, clamp, displayFont, drawHead, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, t } from "../../zeichnen.js";

// ---------- Maße (Welt; waagerecht ab Feldmitte M) ----------
const HAUS = 551, MO = 170, TAFEL = 285;            // Hauskante, Oberkante der Mauer, Mitte einer Strichliste
const ETAGEN = [214, 74, -66], FENSTER = [92, 254, 402], FB = 86, FH = 92;
let M = W / 2, OBEN = -40;                          // Feldmitte; Unterkante der Anzeige (folgen Feld und Bildschirm)
let zuletzt = null;                                 // Spielstand der letzten bg: das ruhende mid danach bekommt keinen
const wx = (seite, d) => M + (seite ? 1 : -1) * (HAUS + d);   // d Einheiten hinter der Hauskante

// ---------- Serienstand und Tageszeit ----------
const RUHE = { n: 4, a: 2, b: 2 };                  // ohne Serie (Vorschaubild, Labor): goldener Abend
const FARBE = ["#ff8a3d", "#35d6f0"];
const stand = st => { const q = st || zuletzt; return (q && q.rules && q.rules.serie) || RUHE; };
const MATCHBALL = SERIE_SIEGE - 1, FINALE = 2 * MATCHBALL;   // so viele Siege: einer fehlt noch; so viele Spiele: das nächste entscheidet
const LICHTER = 8;                                  // so viele Fenster gehen im Finale noch auf, je Tor eins (wie in mechanik.js)
const zeitVon = n => (n < FINALE ? Math.min(3, n >> 1) : 4);
/** ton: Licht auf allem Gebauten; boden: zwei Asphalttöne; fern: Dächer hinten und vorn; glas: Scheiben ohne Licht */
const ZEIT = [
  { ton: [255, 255, 255], himmel: [[0, "#1f7fd6"], [0.5, "#4fb3f0"], [0.82, "#9fe0f5"], [1, "#e6f7ea"]], boden: ["#93a3bd", "#8fa0ba"], fern: ["#a9cfe0", "#7fa9c6"], glas: ["#bfe6f5", "#5f9cc4"], kante: "#fff4d0", linien: "rgba(255,255,255,.72)" },
  { ton: [255, 230, 188], himmel: [[0, "#5aa7d8"], [0.45, "#a9d3cf"], [0.75, "#f7c873"], [1, "#ffe7a8"]], boden: ["#a99a94", "#a59691"], fern: ["#e3bd86", "#bd8f74"], glas: ["#ffe9b8", "#c79a6a"], kante: "#fff0b0", linien: "rgba(255,250,228,.72)" },
  { ton: [238, 158, 132], himmel: [[0, "#4b2f78"], [0.4, "#a8447a"], [0.68, "#f0673f"], [0.86, "#ffa347"], [1, "#ffdf7a"]], boden: ["#7d5a72", "#79566f"], fern: ["#d9694a", "#8f3f58"], glas: ["#ffd27a", "#e07a3e"], kante: "#ffd36a", linien: "rgba(255,226,190,.62)" },
  { ton: [146, 116, 178], himmel: [[0, "#1f1c52"], [0.45, "#4a3585"], [0.75, "#9a4f97"], [1, "#f08a8a"]], boden: ["#514a7c", "#4e4779"], fern: ["#5b3f80", "#3c2c66"], glas: ["#4c4585", "#2c2a5e"], kante: "#e79ac0", linien: "rgba(226,214,255,.52)" },
  { ton: [88, 82, 150], himmel: [[0, "#0a0c2c"], [0.5, "#14163f"], [0.8, "#262361"], [1, "#40357c"]], boden: ["#24255c", "#222359"], fern: ["#221f55", "#171642"], glas: ["#2a2b62", "#171843"], kante: "#8f86d8", linien: "rgba(206,210,255,.46)" },
];
/** Farbe im Licht der Tageszeit: f(hex, heller > 0 oder dunkler < 0) */
const imLicht = Z => (hex, k = 0) => {
  const v = parseInt(hex.slice(1), 16), q = [v >> 16, (v >> 8) & 255, v & 255].map((x, i) => { const y = x * Z.ton[i] / 255; return Math.round(k < 0 ? y * (1 + k) : y + (255 - y) * k); });
  return `rgb(${q})`;
};

// ---------- Kreide ----------
const PUTZ = "#46406a", putzVon = z => imLicht(ZEIT[z])(PUTZ, z < 2 ? -0.1 : 0);
/** Runde Kreidekrümel: n Stück, ort() nennt je einen Platz [x, y] */
function koerner(c, n, col, a, ort, groesse) { const deck = c.globalAlpha; c.fillStyle = col; c.globalAlpha = deck * a; c.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = ort(), g = groesse(); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fill(); c.globalAlpha = deck; }
/** Kreidestrich mit dunklem Rand und körniger Kante */
function kreide(c, [x0, y0], [x1, y1], b, col, saat, { putz = PUTZ, rand = 0.55 } = {}) {
  const r = rng(saat), L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L, bauch = r(-0.22, 0.22) * b, fein = Math.min(b, 17), n = L * b / fein / fein;
  const ort = (u, v) => { const q = 4 * u * (1 - u) * bauch + v * b; return [x0 + dx * u * L - dy * q, y0 + dy * u * L + dx * q]; };
  const korn = (k, col2, a, v0, v1, g0, g1) => koerner(c, n * k, col2, a, () => ort(r(), r(v0, v1) * (r() < 0.5 ? -1 : 1)), () => fein * r(g0, g1));
  c.save(); c.lineCap = c.lineJoin = "round"; c.beginPath(); for (let i = 0; i <= 8; i++) { const [x, y] = ort(i / 8, 0); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.lineWidth = b * 1.55; c.strokeStyle = `rgba(11,16,48,${rand})`; c.stroke(); c.lineWidth = b * 0.86; c.strokeStyle = col; c.stroke();
  korn(10, col, 0.9, 0.34, 0.54, 0.04, 0.1); korn(6, putz, 0.38, 0.05, 0.5, 0.025, 0.07); korn(5, "#fff", 0.38, 0, 0.36, 0.025, 0.07);
  c.restore();
}
/** Zahl in Kreide; darf nur auf Putz stehen (die Krümel haben dessen Farbe) */
function kreideText(c, txt, x, y, g, col, putz = PUTZ, saat = 5) {
  c.save(); c.font = `${g}px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  c.lineWidth = g * 0.16; c.strokeStyle = "rgba(11,16,48,.6)"; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
  const r = rng(saat), b = c.measureText(txt).width; koerner(c, b / g * 110, putz, 0.42, () => [x + r(-b / 2, b / 2), y + r(-g * 0.42, g * 0.42)], () => g * r(0.006, 0.016));
  c.restore();
}
/** Strich i (0 bis 4) einer Liste L um x, seite s ±1: Es zählt von der Mitte nach außen, der fünfte läuft quer durch alle vier */
const strichOrt = (L, i) => { const x = L.x + L.s * (i - 1.5) * L.d; return i < MATCHBALL ? [[x + L.b * 0.12 * (i % 2 ? 1 : -1), L.y], [x, L.y + L.h]] : [[L.x - L.d * 2.25, L.y + L.h * 0.9], [L.x + L.d * 2.25, L.y + L.h * 0.1]]; };
const strich = (c, L, i, seite, putz) => kreide(c, ...strichOrt(L, i), L.b * (i < MATCHBALL ? 1 : 1.75), FARBE[seite], 11 + i * 7 + seite * 50, { putz, rand: i < MATCHBALL ? 0.6 : 1 });
/** Bis zu vier Striche; der fünfte kommt erst mit dem Seriensieg */
function liste(c, L, n, seite, putz) { for (let i = 0; i < Math.min(n, MATCHBALL); i++) strich(c, L, i, seite, putz); }
/** Matchball: leerer, gestrichelter Platz für den fünften Strich */
function platzFuenf(c, L, tt, calm, a = 1) {
  const [[x0, y0], [x1, y1]] = strichOrt(L, MATCHBALL), l = Math.hypot(x1 - x0, y1 - y0), h = L.b * 1.75, alt = c.globalAlpha;
  c.save(); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.globalAlpha = alt * a * (calm ? 0.9 : 0.66 + 0.34 * Math.sin(tt * 5));
  c.beginPath(); box(-l / 2, -h / 2, l, h, h / 2)(c); c.lineCap = "butt"; c.setLineDash([L.b * 0.85, L.b * 0.6]); c.lineWidth = L.b * 0.62; c.strokeStyle = INK; c.stroke(); c.lineWidth = L.b * 0.3; c.strokeStyle = "#fff6d8"; c.stroke(); c.restore();
}
/** Nur das Stück 0 bis u eines Strichs von p nach e zeigen (fn zeichnet ihn fertig) */
function bisHier(c, [x0, y0], [x1, y1], u, fn) {
  const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); if (u <= 0) return;
  c.save(); c.translate(x0, y0); c.rotate(a); c.beginPath(); c.rect(-60, -80, u < 1 ? 60 + l * u : l + 120, 160); c.clip(); c.rotate(-a); c.translate(-x0, -y0); fn(); c.restore();
}
/** Dunkler Putz auf der Mauer: ruhiger Grund für die Kreide; an den Seiten bröckelt er steinweise ab */
function putzfeld(c, x, y, b, h, col, saat, n = 7) {
  const r = rng(saat), p = [[x + 12, y], [x + b - 12, y]], z = h / n;
  const seite = (x0, d, von, bis2) => { for (let i = von; i !== bis2; i += Math.sign(bis2 - von)) { const e = x0 + d * (i % 2 ? 0 : -15) + r(-3, 3), a = Math.sign(bis2 - von) > 0 ? i : i + 1; p.push([e, y + a * z + r(-2, 2)], [e + r(-3, 3), y + (a + Math.sign(bis2 - von)) * z + r(-2, 2)]); } };
  seite(x + b, 1, 0, n); seite(x, -1, n - 1, -1);
  shape(c, poly(p), col, "rgba(11,16,48,.38)", 5);
  inside(c, poly(p), () => { c.fillStyle = "rgba(255,255,255,.035)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x + r(0, b), y + r(0, h), r(0.08, 0.2) * b, r(0.08, 0.22) * h, r(-0.3, 0.3), 0, TAU); c.fill(); } });
}

// ---------- Himmel ----------
const sterne = (b, x0, x1, y0, y1, n, a) => { const r = rng(31); for (let i = 0; i < n; i++) { const x = r(x0, x1), y = y0 + (y1 - y0) * r() * r(0.4, 1), k = r(1.4, 3.4); b.fillStyle = `rgba(255,246,214,${a * r(0.35, 1)})`; b.beginPath(); if (i % 6) b.arc(x, y, k * 0.7, 0, TAU); else star(x, y, k * 2.6, k * 0.7, 4)(b); b.fill(); } };
function mond(b, x, y, r, sichel) {
  glow(b, x, y, r * 4.2, "190,190,255", 0.34);
  if (sichel) { // Kreis minus versetzter Kreis (Abstand d, Radius q), Öffnung nach rechts oben
    const d = 0.52 * r, q = 0.86 * r, a = Math.acos((d * d + r * r - q * q) / (2 * d * r)), e = Math.atan2(r * Math.sin(a), r * Math.cos(a) - d), w = -0.55;
    b.fillStyle = "#fff1c4"; b.beginPath(); b.arc(x, y, r, w + a, w - a + TAU); b.arc(x + Math.cos(w) * d, y + Math.sin(w) * d, q, w - e, w + e, true); b.fill(); return;
  }
  shape(b, ell(x, y, r), lin(b, y - r, y + r, [[0, "#fffbe2"], [1, "#ffe09a"]]), null);
  inside(b, ell(x, y, r), () => { b.fillStyle = "rgba(226,178,110,.34)"; for (const [dx, dy, k] of [[-0.35, -0.3, 0.24], [0.3, 0.1, 0.32], [-0.2, 0.5, 0.18], [0.5, -0.45, 0.13], [-0.65, 0.2, 0.14]]) { b.beginPath(); b.arc(x + dx * r, y + dy * r, k * r, 0, TAU); b.fill(); } });
}
function sonne(b, x, y, r, rgb, a) { glow(b, x, y, r * 6, rgb, a); shape(b, ell(x, y, r), "#fffbe0", null); }
/** Himmel mit dem, was darin steht; hoch: oberste sichtbare Höhe, u: Horizont, k: Größe */
function himmel(b, z, x0, x1, hoch, u, k = 1, sx = M + 390) {
  const Z = ZEIT[z], frei = Math.max(hoch + 34, u - 300 * k);
  b.fillStyle = lin(b, u - 440 * k, u, Z.himmel); b.fillRect(x0, hoch - 300, x1 - x0, u - hoch + 300);
  if (z === 0) { sonne(b, sx - 60 * k, frei + 28 * k, 40 * k, "255,248,200", 0.75); }
  if (z === 1) { sonne(b, sx - 20 * k, frei + 56 * k, 46 * k, "255,240,170", 0.85); }
  if (z === 2) { // riesige Abendsonne, unten vom Dunst gestreift
    const y = u - 92 * k, r = 98 * k; glow(b, sx - 30 * k, y, 620 * k, "255,206,110", 0.8); b.fillStyle = lin(b, y - r, y + r, [[0, "#fff6c8"], [1, "#ffb04a"]]); b.beginPath(); b.arc(sx - 30 * k, y, r, 0, TAU); b.fill();
    b.fillStyle = "rgba(240,103,63,.45)"; for (const [d, h] of [[-0.3, 4], [-0.06, 7], [0.2, 10]]) b.fillRect(sx - 30 * k - r * 1.2, y + r * d, r * 2.4, h * k);
  }
  if (z === 3) { sterne(b, x0, x1, hoch, u - 120 * k, 26, 0.7); mond(b, sx + 30 * k, frei + 38 * k, 34 * k, true); }
  if (z === 4) { sterne(b, x0, x1, hoch, u - 40 * k, 90, 1); mond(b, sx - 60 * k, frei + 42 * k, 42 * k, false); }
}
/** Dächer hinter der Mauer in zwei Schichten, mit Schornsteinen und Antennen */
function daecher(b, x0, x1, u, Z, z, k = 1) {
  const r = rng(77);
  for (const [i, hoehe] of [[0, 104], [1, 62]]) {
    for (let x = x0 - 40; x < x1; ) {
      const w = r(96, 168) * k, h = hoehe * r(0.62, 1.1) * k, y = u - h, spitz = r() < 0.6, dx = x; b.fillStyle = Z.fern[i];
      b.beginPath(); b.moveTo(dx, u + 6); b.lineTo(dx, y); if (spitz) { b.lineTo(dx + w * 0.5, y - 34 * k); b.lineTo(dx + w, y); } else { b.lineTo(dx + w, y - 5 * k); } b.lineTo(dx + w, u + 6); b.fill();
      b.fillRect(dx + w * 0.72, y - 36 * k, 13 * k, 34 * k);
      if (!spitz) { b.fillRect(dx + w * 0.3, y - 44 * k, 3 * k, 44 * k); b.fillRect(dx + w * 0.3 - 13 * k, y - 38 * k, 29 * k, 3 * k); b.fillRect(dx + w * 0.3 - 9 * k, y - 30 * k, 21 * k, 3 * k); }
      if (z > 2) { b.fillStyle = z === 4 ? "rgba(255,206,110,.75)" : "rgba(255,206,130,.6)"; for (let q = 0; q < 3; q++) if (r() < 0.5) b.fillRect(dx + w * (0.18 + q * 0.24), y + 14 * k + r(0, 14) * k, 9 * k, 11 * k); }
      x += w + r(-6, 12) * k;
    }
  }
}
/** Kastanie hinter der Mauer */
function baum(b, x, u, k, f) {
  b.lineCap = "round"; b.strokeStyle = f("#6b4a3c", -0.2); b.lineWidth = 20 * k; b.beginPath(); b.moveTo(x, u + 20 * k); b.lineTo(x + 4 * k, u - 90 * k); b.stroke();
  const krone = [[-66, -70, 44], [58, -62, 46], [-34, -124, 52], [34, -128, 50], [0, -80, 54], [2, -168, 40]];
  for (const [d, col, g] of [[5, INK, 5], [0, f("#4f8a55", -0.12), 0]]) { b.fillStyle = col; b.beginPath(); for (const [dx, dy, r] of krone) { b.moveTo(x + dx * k + (r + g) * k, u + dy * k); b.arc(x + dx * k, u + dy * k, (r + (d ? 4 : 0)) * k, 0, TAU); } b.fill(); }
  b.fillStyle = f("#6fae62"); b.beginPath(); for (const [dx, dy, r] of krone) { b.moveTo(x + (dx + 6) * k + r * 0.6 * k, u + (dy - 10) * k); b.arc(x + (dx + 6) * k, u + (dy - 10) * k, r * 0.62 * k, 0, TAU); } b.fill();
}

// ---------- Häuser und Mauer ----------
/** Fenster, Mitte oben bei x, y; an: Licht brennt */
function fenster(b, x, y, k, Z, f, an, kasten, saat) {
  const w = FB * k, h = FH * k, x0 = x - w / 2;
  shape(b, box(x0 - 7 * k, y - 7 * k, w + 14 * k, h + 12 * k, 5 * k), f("#e9dcc6"), INK, 4 * k);
  shape(b, box(x0, y, w, h, 3 * k), an ? lin(b, y, y + h, [[0, "#ffe7a6"], [1, "#eeb052"]]) : lin(b, y, y + h, [[0, Z.glas[0]], [1, Z.glas[1]]]), INK, 3.5 * k);
  inside(b, box(x0 + 2 * k, y + 2 * k, w - 4 * k, h - 4 * k, 2 * k), () => {
    if (an) { b.fillStyle = "rgba(214,110,60,.75)"; for (const d of [0, 1]) { b.beginPath(); const e = x0 + (d ? w : 0), s = d ? -1 : 1; b.moveTo(e, y); b.lineTo(e + s * 26 * k, y); b.quadraticCurveTo(e + s * 22 * k, y + h * 0.5, e + s * 7 * k, y + h); b.lineTo(e, y + h); b.fill(); } }
    else { b.fillStyle = "rgba(255,255,255,.26)"; const s = (saat * 13 % 5) * 5 * k; b.beginPath(); b.moveTo(x0 + s + 22 * k, y); b.lineTo(x0 + s + 40 * k, y); b.lineTo(x0 + s + 4 * k, y + h); b.lineTo(x0 + s - 14 * k, y + h); b.fill(); b.fillRect(x - 2.5 * k, y, 5 * k, h); }
  });
  if (kasten) { // Blumenkasten
    const r = rng(saat + 3); b.fillStyle = f("#4f8a55"); for (let i = 0; i < 9; i++) { b.beginPath(); b.arc(x0 + (i + 0.5) * w / 9, y + h - 4 * k, 9 * k, 0, TAU); b.fill(); }
    for (let i = 0; i < 8; i++) { b.fillStyle = f(["#ff6f7d", "#ffd15c", "#ff9ecb"][i % 3]); b.beginPath(); b.arc(x0 + r(0.05, 0.95) * w, y + h - r(2, 13) * k, 5 * k, 0, TAU); b.fill(); }
    shape(b, box(x0 - 3 * k, y + h + 1 * k, w + 6 * k, 17 * k, 4 * k), f("#a4553f"), INK, 3.5 * k);
  } else shape(b, box(x0 - 12 * k, y + h + 1 * k, w + 24 * k, 11 * k, 3 * k), f("#cfc2b4"), INK, 3.5 * k);
}
/** Lichter der Reihe nach: erst die Fenster nah am Hof, abwechselnd links und rechts: [Seite, Etage, Spalte] */
const LICHT = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [0, 0, 1], [1, 1, 1], [0, 1, 1], [0, 2, 0], [1, 2, 1], [1, 2, 0], [0, 2, 1]];
const NACHBARN = ["oma", "rapper", "tina", "gamer", "magnus", "nala", "brezel", "flummi", "kaktus", "rocco"];
const LEUTE = [1, 2, 2, 3, 4], AN = [0, 0, 0, 3, 4];
const lichtOrt = ([s, e, q]) => [wx(s, FENSTER[q]), ETAGEN[e]];
function haus(b, s, R, Z, f, an) {
  const e = wx(s, 0), aussen = s ? R.x1 + 10 : R.x0 - 10, x0 = Math.min(e, aussen), w = Math.abs(aussen - e), ziegel = s ? "#6f95ad" : "#c27a62", d = s ? -1 : 1;
  shape(b, box(x0, -128, w, FT + 128, 0), f(ziegel, -0.08), INK, 5);
  inside(b, box(x0, -128, w, FT + 128, 0), () => {
    const r = rng(s ? 5 : 9); b.fillStyle = f(ziegel, -0.2); for (let i = 0; i < 90; i++) { const y = -110 + Math.floor(r(0, 22)) * 20; b.fillRect(x0 + r(0, w), y, r(20, 34), 9); }
    b.fillStyle = f(ziegel, -0.3); b.fillRect(x0, 316, w, 20);
    for (const y of [190, 50, -92]) shape(b, box(x0 - 20, y, w + 40, 11, 0), f("#dccbb4", -0.06), INK, 3);
    b.fillStyle = linX(b, e, e - d * 150, [[0, "rgba(11,16,48,.0)"], [1, "rgba(11,16,48,.16)"]]); b.fillRect(x0, -128, w, 460);
  });
  // Eckquader und Fallrohr
  for (let y = -84, i = 0; y < 306; y += 28, i++) shape(b, box(s ? e : e - (i % 2 ? 22 : 34), y, i % 2 ? 22 : 34, 24, 2), f("#dccbb4", -0.02), "rgba(11,16,48,.55)", 2.5);
  shape(b, box(wx(s, 173) - 5, -112, 10, 440, 3), f("#8d8fa6", -0.15), INK, 3);
  // Dach
  const dach = c => { c.moveTo(e + d * 26, -122); c.lineTo(e - d * 34, -236); c.lineTo(aussen - d * 60, -236); c.lineTo(aussen - d * 60, -122); c.closePath(); };
  shape(b, dach, f("#7c4a52", -0.1), INK, 5); inside(b, dach, () => { b.fillStyle = "rgba(11,16,48,.2)"; for (let y = -214; y < -124; y += 24) b.fillRect(x0 - 60, y, w + 120, 5); });
  shape(b, box(Math.min(e + d * 30, aussen), -130, Math.abs(aussen - e) + 30, 14, 3), f("#8d8fa6"), INK, 4);
  shape(b, box(wx(s, 118) - 21, -282, 42, 66, 2), f("#a4553f"), INK, 4); shape(b, box(wx(s, 118) - 27, -290, 54, 13, 3), f("#dccbb4"), INK, 4);
  for (const [et, y] of ETAGEN.entries()) for (const [q, dx] of FENSTER.entries()) {
    const i = LICHT.findIndex(l => l[0] === s && l[1] === et && l[2] === q), hell = i >= 0 && i < an, x = wx(s, dx);
    if (hell) glow(b, x, y + 46, 118, "255,196,96", 0.4);
    fenster(b, x, y, 1, Z, f, hell, (et + q + s) % 2 === 1, et * 7 + q * 3 + s + 1);
  }
  if (s) for (const [dx, col] of [[143, "#5f8a63"], [198, "#c79f48"]]) { const x = wx(1, dx); shape(b, poly([[x - 23, 268], [x + 23, 268], [x + 19, 338], [x - 19, 338]]), f(col, -0.4), INK, 4); shape(b, box(x - 27, 256, 54, 14, 5), f(col, -0.28), INK, 4); }
  else rad(b, wx(0, 172), 340, f);
}
function rad(b, x, y, f) {
  b.lineCap = "round"; for (const dx of [-40, 40]) { shape(b, ell(x + dx, y - 27, 25), null, INK, 8); shape(b, ell(x + dx, y - 27, 25), null, f("#a9acc0", -0.2), 3); }
  const r = c => { c.moveTo(x - 40, y - 27); c.lineTo(x - 16, y - 62); c.lineTo(x + 28, y - 62); c.lineTo(x - 4, y - 27); c.lineTo(x - 40, y - 27); c.moveTo(x - 4, y - 27); c.lineTo(x - 18, y - 70); c.moveTo(x + 40, y - 27); c.lineTo(x + 26, y - 78); };
  shape(b, r, null, INK, 11); shape(b, r, null, f("#b8604f", -0.22), 6);
  shape(b, box(x - 32, y - 78, 28, 9, 4), INK, null); shape(b, c => { c.moveTo(x + 12, y - 80); c.lineTo(x + 34, y - 82); }, null, INK, 7);
}
/** Backsteinmauer mit Abdeckung; k: Größe der Steine */
function mauer(b, x0, x1, y0, y1, Z, f, k = 1) {
  b.fillStyle = lin(b, y0, y1, [[0, f("#a98579", -0.02)], [1, f("#8d6b68", -0.12)]]); b.fillRect(x0, y0, x1 - x0, y1 - y0);
  b.strokeStyle = f("#6f5258", -0.1); b.globalAlpha = 0.42; b.lineWidth = 2.5 * k; b.beginPath();
  for (let y = y0 + 22 * k, i = 0; y < y1; y += 20 * k, i++) { b.moveTo(x0, y); b.lineTo(x1, y); for (let x = x0 + (i % 2) * 26 * k; x < x1; x += 52 * k) { b.moveTo(x, y); b.lineTo(x, Math.min(y1, y + 20 * k)); } } b.stroke(); b.globalAlpha = 1;
  const r = rng(12); b.fillStyle = f("#c29b88"); b.globalAlpha = 0.3; for (let i = 0; i < 26; i++) b.fillRect(x0 + Math.floor(r(0, (x1 - x0) / (52 * k))) * 52 * k + 3 * k, y0 + (22 + Math.floor(r(0, (y1 - y0) / (20 * k) - 1)) * 20) * k + 3 * k, 46 * k, 14 * k); b.globalAlpha = 1;
  shape(b, box(x0 - 10, y0 - 13 * k, x1 - x0 + 20, 20 * k, 4 * k), f("#cbb7a8", -0.04), INK, 4.5 * k);
  b.fillStyle = Z.kante; b.globalAlpha = 0.85; b.fillRect(x0 - 4, y0 - 11 * k, x1 - x0 + 8, 4.5 * k); b.globalAlpha = 1;
  b.fillStyle = "rgba(11,16,48,.28)"; b.fillRect(x0, y0 + 8 * k, x1 - x0, 8 * k);
}
const listenOrt = s => ({ s: s ? 1 : -1, x: M + (s ? 1 : -1) * (TAFEL + 4), y: 192, h: 114, d: 43, b: 16 });

// ---------- Boden ----------
/** Punkt in der Bodenebene: x wie an der Torlinie, Bildhöhe y */
const auf = (x, y) => [bodenX(x, y), y];
function hof(b, kit, R, Z, z, f) {
  kit.pitch(b, R, Z.boden[0], Z.boden[1], null);
  const r = rng(41);
  for (let i = 0; i < 7; i++) { const y = r(FT + 30, 700), x = r(M - 900, M + 900), w = r(60, 150), h = r(12, 34); b.fillStyle = i % 2 ? "rgba(11,16,48,.07)" : "rgba(255,255,255,.05)"; b.beginPath(); poly([auf(x, y), auf(x + w, y + 3), auf(x + w + 12, y + h), auf(x - 9, y + h - 2)])(b); b.fill(); }
  b.strokeStyle = "rgba(11,16,48,.2)"; b.lineWidth = 2.5; b.beginPath(); for (let i = 0; i < 6; i++) { let x = r(M - 900, M + 900), y = r(FT + 20, 690); b.moveTo(x, y); for (let q = 0; q < 5; q++) { x += r(8, 34); y += r(-9, 9); b.lineTo(x, y); } } b.stroke();
  schatten(b, R, z); torboden(b, R, z);
  // Hüpfkästchen in Kreide, liegt in der Bodenebene
  b.strokeStyle = "rgba(255,236,170,.5)"; b.lineWidth = 3.5; b.lineJoin = "round"; const hx = M - 540;
  for (const [q, l] of [[0, 1], [1, 1], [2, 2], [3, 1], [4, 2]]) for (let i = 0; i < l; i++) { const y0 = 392 + q * 21, x0 = hx + (l === 2 ? (i - 1) * 50 : -25); b.beginPath(); poly([auf(x0, y0), auf(x0 + 50, y0), auf(x0 + 50, y0 + 21), auf(x0, y0 + 21)])(b); b.stroke(); }
  const [ox, oy] = auf(M + 300, 420); b.strokeStyle = "rgba(255,190,160,.42)"; b.beginPath(); b.ellipse(ox, oy, 26, 11, 0, 0, TAU); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.moveTo(ox + Math.cos(a) * 34, oy + Math.sin(a) * 15); b.lineTo(ox + Math.cos(a) * 50, oy + Math.sin(a) * 22); } b.stroke();
  // Gully
  const [gx, gy] = auf(M + 470, 470); shape(b, ell(gx, gy, 40, 14), f("#6d7188", -0.25), "rgba(11,16,48,.55)", 3); b.strokeStyle = "rgba(11,16,48,.4)"; b.lineWidth = 3; b.beginPath(); for (let i = -2; i <= 2; i++) { b.moveTo(gx + i * 13, gy - 9); b.lineTo(gx + i * 13, gy + 9); } b.stroke();
  kit.fieldLines(b, Z.linien, R);
}
/** Dunkler, frisch geteerter Fleck hinter den Toren: vor ihm stehen die weißen Pfosten klar */
function torboden(b, R, z) {
  for (const d of [-1, 1]) {
    const x = y => bodenX(M + d * (W / 2 - GOAL_W - 34), y), rand = d < 0 ? R.x0 : R.x1; b.fillStyle = ["rgba(28,34,74,.42)", "rgba(44,26,62,.4)", "rgba(34,14,56,.42)", "rgba(16,12,50,.42)", "rgba(8,8,40,.5)"][z];
    b.beginPath(); poly([[rand, 352], [x(352) - d * 10, 352], [x(430), 430], [x(520) + d * 7, 520], [x(600) - d * 3, 600], [x(676), 676], [rand, 676]])(b); b.fill();
  }
}
/** Schatten der Häuser und der Mauer: wandern mit der Sonne und werden länger */
function schatten(b, R, z) {
  const zu = (p, col) => { b.fillStyle = col; b.beginPath(); poly(p)(b); b.fill(); }, e = M + HAUS, l = M - HAUS;
  if (z === 0) { zu([[R.x0, FT], [R.x1, FT], [R.x1, FT + 16], [e - 6, FT + 24], [l - 20, FT + 24], [R.x0, FT + 16]], "rgba(20,30,80,.24)"); return; }
  if (z === 1) { zu([[R.x0, FT], [R.x1, FT], [R.x1, R.y1], [e + 40, R.y1], [e - 190, 480], [e - 262, 402], [l - 80, 402], [l - 130, 380], [R.x0, 380]], "rgba(66,34,70,.27)"); return; }
  if (z === 2) { // nur eine goldene Bahn bleibt
    zu([[R.x0, FT], [R.x1, FT], [R.x1, R.y1], [R.x0, R.y1]], "rgba(46,18,70,.34)");
    for (let i = 6; i >= 0; i--) { // mehrere immer schmalere Lagen: weiche Kante, nach vorn auslaufend
      const w = i * 11; b.fillStyle = lin(b, FT, 700, [[0, "rgba(255,206,110,.17)"], [0.45, "rgba(255,176,86,.1)"], [1, "rgba(255,150,80,0)"]]);
      b.beginPath(); poly([[M + 262 - w * 0.4, FT], [M + 458 + w * 0.4, FT], [M + 300 + w * 1.7, 700], [M - 330 - w * 1.7, 700]])(b); b.fill();
    }
    return;
  }
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(11,10,46,.4)"], [1, "rgba(11,10,46,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60);
}

// ---------- Laterne ----------
const LICHT_H = 52;                                  // Höhe des Lampenkopfs
const lampeY = () => clamp(OBEN + 56, -24, 192);   // unter der Zeile „Serie 4:4“ der Anzeige
const lampe = z => layer("hof-lampe" + z, -52, -34, 52, LICHT_H + 12, c => {
  const f = imLicht(ZEIT[z]);
  shape(c, box(-13, LICHT_H - 4, 26, 13, 3), f("#59618c"), INK, 4);
  shape(c, poly([[-19, LICHT_H - 2], [-31, 0], [31, 0], [19, LICHT_H - 2]]), f("#cfd9e6", 0.1), INK, 4.5);
  c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-9, 2); c.lineTo(-6, LICHT_H - 4); c.moveTo(9, 2); c.lineTo(6, LICHT_H - 4); c.stroke();
  shape(c, poly([[-43, 1], [0, -26], [43, 1]]), f("#59618c"), INK, 4.5); shape(c, ell(0, -28, 5), f("#59618c"), INK, 3.5);
}, 1.5);
const birne = () => layer("hof-birne", -34, -4, 34, LICHT_H + 2, c => shape(c, poly([[-17, LICHT_H - 4], [-28, 2], [28, 2], [17, LICHT_H - 4]]), "#fff3bd", null));
/** Lichtkreis der Laterne auf dem Boden: Mitte und Halbachsen, reicht bis an die Strafräume */
const LICHT_Y = 552, LICHT_B = 650, LICHT_T = 158;
const WARM = { ton: [255, 212, 158], boden: ["#cf9a63", "#c9945f"], linien: "rgba(255,250,226,.95)" };
/** Brennende Scheiben, Kegel, warmer Schein auf der Mauer und der hell beleuchtete Boden mit klarer Kante */
const lampenlicht = kit => layer("hof-kegel" + Math.round(lampeY()), M - LICHT_B - 14, lampeY() - 90, M + LICHT_B + 14, LICHT_Y + LICHT_T + 12, c => {
  const y = lampeY(), kreis = ell(M, LICHT_Y, LICHT_B, LICHT_T), R = { x0: M - LICHT_B, x1: M + LICHT_B, y0: FT, y1: LICHT_Y + LICHT_T + 20 };
  inside(c, box(M - HAUS, MO, 2 * HAUS, FT - MO, 0), () => glow(c, M, 262, 540, "255,176,92", 0.62, 0.6));
  inside(c, kreis, () => {
    hof(c, kit, R, WARM, 4, imLicht(WARM));
    c.save(); c.translate(M, LICHT_Y); c.scale(1, LICHT_T / LICHT_B); const g = c.createRadialGradient(0, 0, 0, 0, 0, LICHT_B); for (const [o, f] of [[0, "rgba(255,232,150,.5)"], [0.5, "rgba(255,206,120,.12)"], [1, "rgba(88,34,92,.4)"]]) g.addColorStop(o, f); c.fillStyle = g; c.fillRect(-LICHT_B, -LICHT_B, 2 * LICHT_B, 2 * LICHT_B); c.restore();
  });
  shape(c, kreis, null, "rgba(255,214,130,.2)", 16); shape(c, kreis, null, "rgba(255,236,180,.6)", 3);
  // Kegel in der Luft: klare Kanten, unten auslaufend
  for (const [q, a] of [[1, 0.2], [0.72, 0.14], [0.44, 0.14]]) { c.fillStyle = lin(c, y + 40, LICHT_Y - 40, [[0, `rgba(255,236,170,${a * 2.6})`], [0.4, `rgba(255,220,140,${a})`], [1, "rgba(255,206,120,0)"]]); c.beginPath(); c.moveTo(M - 18, y + 44); c.lineTo(M + 18, y + 44); c.lineTo(M + LICHT_B * q, LICHT_Y); c.lineTo(M - LICHT_B * q, LICHT_Y); c.fill(); }
  glow(c, M, y + 26, 110, "255,240,180", 0.95);
  shape(c, poly([[M - 18, y + LICHT_H - 3], [M - 29, y + 2], [M + 29, y + 2], [M + 18, y + LICHT_H - 3]]), "#fff6cf", null);
}, 0.8);
/** Wie hell brennt die Laterne (0 bis 1)? Vor dem Finale geht sie im Countdown an */
const brennt = st => (stand(st).n < FINALE || !st ? 0 : st.ph === "cd" && !st.gold ? smooth((1.75 - st.pt) / 0.35) : 1);

// ---------- Leben im Hof ----------
const trikot = (i, z) => layer(`hof-trikot${i}-${z}`, -40, -8, 40, 66, c => {
  const f = imLicht(ZEIT[z]), hinten = z === 2 ? -0.12 : -0.06;
  shape(c, q => { q.moveTo(-15, 0); q.quadraticCurveTo(0, 11, 15, 0); q.lineTo(36, 11); q.lineTo(28, 29); q.lineTo(19, 25); q.lineTo(20, 60); q.lineTo(-20, 60); q.lineTo(-19, 25); q.lineTo(-28, 29); q.lineTo(-36, 11); q.closePath(); }, f(["#e58a50", "#e9c85a", "#5fb8c8"][i], hinten), INK, 4);
  c.font = `25px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = f("#fff8e6"); c.fillText(["5", "9", "4"][i], 0, 39);
  c.fillStyle = f("#d9b27a"); for (const x of [-13, 13]) c.fillRect(x - 3, -7, 6, 13);
}, 1.4);
/** Wäscheleine rechts über der Mauer; hopp: Freude nach einem Tor */
function waesche(c, s, z, hopp) {
  const x0 = M + 6, x1 = M + HAUS + 6, y = 88, bogen = u => y + 4 + (1 - u) * -14 + 4 * u * (1 - u) * 22;
  c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x0, bogen(0)); c.quadraticCurveTo((x0 + x1) / 2, bogen(0.5) + 24, x1, bogen(1)); c.stroke();
  for (let i = 0; i < 3; i++) { const u = 0.61 + i * 0.158, w = s.calm ? 0 : Math.sin(s.t * 1.7 + i * 0.9) * 0.15 + Math.sin(s.t * 0.6) * 0.06; c.save(); c.translate(x0 + (x1 - x0) * u, bogen(u) + 4 - hopp * 26 * Math.abs(Math.sin(s.t * 9 + i * 1.1))); c.rotate(w * (1 + hopp * 2)); blit(c, trikot(i, z)); c.restore(); }
}
const KATZE = "#1d1a36";
/** Katze auf der Mauer: schläft am Mittag, sieht sonst dem Ball nach; hopp: springt beim Tor auf */
function katze(c, s, z, hopp) {
  const x = M - 366, y = MO - 13, rand = ["#5d5a86", "#8a6a62", "#ffb45e", "#8a6bb0", "#5a56a0"][z], tt = s.calm ? 1 : s.t;
  c.lineCap = c.lineJoin = "round";
  if (z === 0 && s.goalT > 3) { // Schläfchen
    const a = 1 + (s.calm ? 0 : Math.sin(tt * 1.8) * 0.03);
    shape(c, q => { q.moveTo(x - 46, y + 1); q.bezierCurveTo(x - 50, y - 34 * a, x + 12, y - 44 * a, x + 34, y - 18); q.quadraticCurveTo(x + 46, y - 4, x + 40, y + 1); q.closePath(); }, KATZE, INK, 4);
    shape(c, q => { q.moveTo(x - 58, y); q.lineTo(x - 60, y - 34); q.lineTo(x - 46, y - 26); q.lineTo(x - 34, y - 27); q.lineTo(x - 22, y - 36); q.lineTo(x - 18, y - 12); q.quadraticCurveTo(x - 26, y + 2, x - 40, y + 2); q.closePath(); }, KATZE, INK, 4);
    c.strokeStyle = "#ffe08a"; c.lineWidth = 2.5; c.beginPath(); c.arc(x - 47, y - 15, 5, 0.2, Math.PI - 0.2); c.moveTo(x - 25, y - 14); c.arc(x - 30, y - 15, 5, 0.2, Math.PI - 0.2); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.moveTo(x + 36, y - 4); c.quadraticCurveTo(x + 62, y - 4, x + 58, y + 22); c.stroke(); c.strokeStyle = KATZE; c.lineWidth = 9; c.stroke();
    return;
  }
  const j = hopp * Math.abs(Math.sin(tt * 7)) * 26, Y = y - j, sw = Math.sin(tt * (hopp ? 9 : 2.1)) * (s.calm ? 0 : 9), b = s.view && s.view.b, a = b ? Math.atan2(b.y - (Y - 58), b.x - x) : 0.6;
  c.beginPath(); c.moveTo(x + 22, Y - 5); c.quadraticCurveTo(x + 62, Y + 2, x + 60 + sw * 0.4, Y - 26); c.quadraticCurveTo(x + 58 + sw, Y - 50, x + 74 + sw, Y - 50); c.lineWidth = 15; c.strokeStyle = INK; c.stroke(); c.lineWidth = 9; c.strokeStyle = KATZE; c.stroke();
  shape(c, q => { q.moveTo(x - 25, Y + 2); q.bezierCurveTo(x - 30, Y - 34, x - 14, Y - 52, x, Y - 52); q.bezierCurveTo(x + 18, Y - 52, x + 34, Y - 28, x + 30, Y + 2); q.closePath(); }, KATZE, INK, 4);
  const kopf = q => { q.moveTo(x - 24, Y - 58); q.lineTo(x - 25, Y - 90); q.lineTo(x - 9, Y - 77); q.lineTo(x + 9, Y - 77); q.lineTo(x + 25, Y - 90); q.lineTo(x + 24, Y - 58); q.bezierCurveTo(x + 22, Y - 36, x - 22, Y - 36, x - 24, Y - 58); q.closePath(); };
  shape(c, kopf, KATZE, INK, 4);
  c.strokeStyle = rand; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 22, Y - 85); c.lineTo(x - 9, Y - 74); c.lineTo(x + 9, Y - 74); c.lineTo(x + 22, Y - 85); c.moveTo(x + 27, Y - 28); c.quadraticCurveTo(x + 22, Y - 43, x + 14, Y - 45); c.stroke();
  const ax = Math.cos(a) * 5, ay = Math.sin(a) * 4;   // Augen wandern mit dem Ball
  for (const d of [-10, 10]) { c.fillStyle = "#ffe37a"; c.beginPath(); c.ellipse(x + d + ax, Y - 60 + ay, 7, 8, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(x + d + ax * 1.7, Y - 60 + ay * 1.6, z > 2 ? 3.8 : 2.4, 5, 0, 0, TAU); c.fill(); }
}
/** Nachbar als fertiges Bildchen: Blick in drei Richtungen, froh oder ruhig */
const nachbar = (id, d, froh) => layer(`hof-n-${id}${d}${froh}`, -60, -60, 60, 60, c => { drawHead(c, id, 0, 6, 33, { dir: d || 1, mood: froh ? "happy" : "", look: d ? (d > 0 ? 0.5 : Math.PI - 0.5) : Math.PI / 2, t: 1 }); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(60,30,80,.16)"; c.fillRect(-60, -60, 120, 120); });
/** Sichere Tore im Finale (mechanik.js zählt sie erst, wenn beide Geräte sie kennen): so viele Lichter und Leute kommen dazu */
const tore = st => (st && stand(st).n === FINALE ? Math.min(LICHTER, st.ix?.arena?.tore ?? 0) : 0);
/** Wie weit ist das neueste Fenster schon hell (0 bis 1)? Folgt der Zeitlupe nach dem Tor */
const neuestes = (st, ab = 0) => (st.ph === "goal" && st.slow > 0 && st.ix?.arena?.tore === st.s[0] + st.s[1] && st.s[0] + st.s[1] <= LICHTER ? smooth((0.6 - ab - st.slow) / 0.3) : 1);
const leute = st => { const n = stand(st).n, q = st || zuletzt, da = q ? q.p.map(p => p.ch) : []; return NACHBARN.filter(id => !da.includes(id)).slice(0, Math.min(LICHTER, LEUTE[zeitVon(n)] + tore(st))); };
const hellesFenster = z => layer("hof-fenster" + z, -80, -40, 80, 140, b => { glow(b, 0, 46, 100, "255,196,96", 0.4); fenster(b, 0, 0, 1, ZEIT[z], imLicht(ZEIT[z]), true, false, 1); });
/** Fenster, die erst im laufenden Finale angegangen sind; das neueste wird weich hell */
function neueFenster(c, s) {
  const st = s.st, z = tore(st);
  for (let i = 0; i < z; i++) { const [x, y] = lichtOrt(LICHT[AN[4] + i]); c.globalAlpha = i === z - 1 ? neuestes(st) : 1; blit(c, hellesFenster(4), x, y); }
  c.globalAlpha = 1;
}
/** wer schaut aus den Fenstern (Reihenfolge wie LICHT); da: wie weit der i-te schon aufgetaucht ist, froh: lacht er? */
function nachbarn(c, wer, { b, t: tt, calm, hopp, da, froh }) {
  wer.forEach((id, i) => {
    const [x, y] = lichtOrt(LICHT[i]), d = b ? (Math.abs(b.x - x) < 90 ? 0 : Math.sign(b.x - x)) : 0;
    const h = calm ? 0 : Math.sin(tt * 1.6 + i * 2) * 1.6 - hopp * Math.abs(Math.sin(tt * 8 + i)) * 20;
    c.save(); c.beginPath(); c.rect(x - FB / 2 + 2, y + 2, FB - 4, FH - 4); c.clip(); blit(c, nachbar(id, d, froh(i)), x, y + 54 + h + (1 - da(i)) * 90); c.restore();
  });
}
/** Leute im Spiel: der neueste taucht mit seinem Tor auf */
function zuschauer(c, s, hopp) {
  const st = s.st, wer = leute(st), neu = tore(st), v = s.view || st;
  nachbarn(c, wer, { b: v && v.b, t: s.t, calm: s.calm, hopp, da: i => (neu && i === wer.length - 1 ? neuestes(st, 0.15) : 1), froh: i => s.goalT < 3 || i % 3 === 0 });
}
/** Lange Schatten der Spieler: weg von Sonne oder Laterne */
function langeSchatten(c, st, z, an) {
  if (!st || !st.p || z === 0 || z === 3) return;
  const qx = z === 4 ? M : M + 360, L = [0, 46, 78, 0, 58][z], a = [0, 0.16, 0.26, 0, 0.5 * an][z];
  c.fillStyle = `rgba(14,8,44,${a})`; c.beginPath();
  for (const p of [...st.p, null]) {
    const x = p ? p.x : st.b.x, hoch = clamp((G - (p ? p.y + 71 : st.b.y + st.b.r)) / 500, 0, 1), r = p ? 44 : 20, zug = clamp((x - qx) / 520, -1, 1) * (z === 4 ? 170 : 90), x0 = x + zug * hoch * 1.4, y0 = G + 4 + hoch * 60, x1 = x0 + zug, y1 = y0 + (p ? L : L * 0.4);
    c.moveTo(x0 - r * 0.45, y0); c.lineTo(x1 - r, y1); c.ellipse(x1, y1, r, r * 0.42, 0, Math.PI, 0, true); c.lineTo(x0 + r * 0.45, y0); c.closePath();
  }
  c.fill();
}
/** Wolkenschatten ziehen am Tag über den Hof */
function wolkenschatten(c, s, z) {
  if (z > 1 || s.calm) return;
  const l = layer("hof-wolke" + z, -340, FT, 340, 720, b => { b.fillStyle = "rgba(20,30,80,.1)"; b.beginPath(); for (const [x, y, rx, ry] of [[-120, 500, 190, 66], [60, 470, 200, 74], [150, 540, 170, 60], [-20, 560, 230, 62]]) { b.moveTo(x + rx, y); b.ellipse(x, y, rx, ry, 0, 0, TAU); } b.fill(); }, 0.5), L = W + 1400;
  blit(c, l, (s.t * 38 + 300) % L - 700);
}
/** Warme Kante von der Laterne her auf Kopf oder Ball */
function lichtkante(c, x, y, r, k) {
  const a = Math.atan2(lampeY() - y, M - x), n = k * clamp(1.15 - Math.abs(x - M) / 760, 0.15, 1); if (n <= 0) return;
  c.globalCompositeOperation = "lighter"; glow(c, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, r * 0.95, "255,176,74", 0.5 * n);
}
function falter(c, s) {
  if (s.calm) return;
  const y = lampeY() + 26;
  for (let i = 0; i < 5; i++) { const q = s.t * (0.9 + i * 0.23) + i * 1.9, x = M + Math.cos(q) * (52 + i * 13), yy = y + Math.sin(q * 1.7 + i) * (24 + i * 5), f = Math.abs(Math.sin(s.t * 11 + i)) * 5 + 2.5; c.fillStyle = "#fff3cf"; c.beginPath(); c.moveTo(x, yy + 3); c.lineTo(x - f, yy - 5); c.lineTo(x - f * 0.7, yy + 3); c.lineTo(x, yy + 1); c.lineTo(x + f * 0.7, yy + 3); c.lineTo(x + f, yy - 5); c.fill(); }
}
function voegel(c, s, z) {
  if (s.calm || z > 2) return;
  c.strokeStyle = z === 2 ? "#5a2348" : "#3f5a80"; c.lineWidth = 3.5; c.lineCap = "round"; c.beginPath();
  for (let i = 0; i < 5; i++) { const L = s.x1 - s.x0 + 300, x = s.x0 - 150 + ((s.t * 46 + i * 44 + (i % 2) * 20) % L), y = Math.max(OBEN - 60, -190) + 26 + (i * 37) % 60 + Math.sin(s.t + i) * 8, f = Math.sin(s.t * 6 + i * 1.7) * 7; c.moveTo(x - 13, y - f); c.quadraticCurveTo(x - 5, y - 5, x, y); c.quadraticCurveTo(x + 5, y - 5, x + 13, y - f); }
  c.stroke();
}

// ---------- Strichlisten, Matchball ----------
const matchbaelle = ({ a, b }) => [a === MATCHBALL, b === MATCHBALL];
/**
 * Striche an der Mauer: matt wie alte Kreide, solange gespielt wird (der Ball fliegt davor), kräftig nur im ersten Countdown.
 * Unter dem Band des Torjubels treten sie zurück, sonst schauten sie abgeschnitten darunter hervor
 */
function tafel(c, s) {
  const st = s.st, S = stand(st), z = zeitVon(S.n), putz = putzVon(z), kraft = st && st.ph === "cd" && !st.gold ? smooth(st.pt / 0.5) : 0, weg = smooth(s.goalT / 0.12) * smooth((2.2 - s.goalT) / 0.4), mb = matchbaelle(S);
  for (const i of [0, 1]) {
    const L = listenOrt(i), n = i ? S.b : S.a; if (!n) continue;
    c.globalAlpha = (0.5 + 0.5 * kraft) * (1 - 0.85 * weg); blit(c, layer(`hof-liste${i}${n}${z}`, L.x - 110, L.y - 24, L.x + 110, L.y + L.h + 24, b => liste(b, L, n, i, putz)));
    if (mb[i] && kraft > 0) { c.globalAlpha = 1; platzFuenf(c, L, s.t, s.calm, kraft); }
  }
  c.globalAlpha = 1;
}
/** Laternenlicht auf den Torrahmen: warme Kante innen am Pfosten und unter der Latte */
function torlicht(c, s, k) {
  const o = G - GOAL_H; c.save(); c.globalAlpha = 0.9 * k; c.strokeStyle = "#ffcf7a"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath();
  for (const i of [0, 1]) if (!(s.view.bigGoal[i] > 0)) { const x = i ? W - GOAL_W - 4 : GOAL_W + 4; c.moveTo(x, o + 4); c.lineTo(x, G - 6); }
  c.stroke(); c.restore();
}
/** Band quer über dem Feld im ersten Countdown; mit dem Anpfiff ist es weg, damit der Ball frei bleibt */
function band(c, s) {
  const st = s.st, S = stand(st), [x, y] = matchbaelle(S); if (!(x || y) || st.gold || s.wdh || st.s[0] + st.s[1]) return;
  const k = st.ph === "cd" ? smooth((1.95 - st.pt) / 0.22) * smooth(st.pt / 0.18) : 0; if (k <= 0) return;
  const txt = t(x && y ? "modus.hof.letztes" : "modus.hof.matchball"), g = x && y ? 44 : 62, i = x && y ? -1 : x ? 0 : 1;
  c.save(); c.globalAlpha = k; c.translate(M, 404); if (!s.calm) c.scale(1, 0.6 + 0.4 * k);
  c.font = `${g}px ${displayFont()}`; const w = Math.min(1000, c.measureText(txt).width + 90), h = g + 34;
  shape(c, poly([[-w / 2 - 22, -h / 2 + 4], [w / 2 + 8, -h / 2 - 4], [w / 2 + 22, h / 2 - 4], [-w / 2 - 8, h / 2 + 4]]), i < 0 ? "#ffd75e" : FARBE[i], INK, 7);
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = INK; c.fillText(txt, 0, 3, w - 40); c.restore();
}

/** Merkt sich Feldmitte und Unterkante der Anzeige; liefert die Höhe, ab der der Himmel frei ist (im Vorschaubild fehlt die Anzeige) */
function raender(R) { M = W / 2; const oben = R.oben === undefined ? R.y0 : R.oben - 64; OBEN = oben + 64; return oben; }
/** Alles, was je Spiel nur einmal gemalt wird: Tageszeit z, an Fenster hell, oben: Bildrand */
function szene(b, kit, R, { z, an, oben, sx }) {
  const Z = ZEIT[z], f = imLicht(Z);
  himmel(b, z, R.x0, R.x1, oben, MO, 1, sx);
  if (z < 2) for (const [x, y, k] of z ? [[M - 250, -90, 0.8], [M + 180, -150, 0.6]] : [[M - 210, -60, 1.1], [M + 210, -140, 0.8], [M - 420, 60, 0.6]]) bauschwolke(b, x, y, k);
  if (z === 2) { b.fillStyle = "rgba(255,190,120,.5)"; for (const [x, y, w] of [[M - 330, -20, 250], [M - 120, -74, 330], [M + 60, 22, 260], [M - 420, 60, 180]]) { b.beginPath(); b.ellipse(x, y, w / 2, 9, -0.02, 0, TAU); b.fill(); } }
  daecher(b, M - HAUS, M + HAUS, MO, Z, z);
  baum(b, M - 452, MO, 0.92, f);
  mauer(b, M - HAUS, M + HAUS, MO, FT + 6, Z, f);
  // Pfeiler in der Mitte trägt die Laterne
  shape(b, box(M - 33, MO - 6, 66, FT - MO + 12, 2), f("#8d6b68", -0.16), INK, 4); shape(b, box(M - 42, MO - 20, 84, 20, 4), f("#cbb7a8", -0.08), INK, 4.5); shape(b, box(M - 39, FT - 14, 78, 20, 3), f("#cbb7a8", -0.22), INK, 4);
  const yl = lampeY() + LICHT_H; if (yl + 8 < MO - 20) shape(b, box(M - 7, yl + 6, 14, MO - 26 - yl, 2), f("#59618c"), INK, 4);
  for (const s of [0, 1]) putzfeld(b, listenOrt(s).x - 132, 178, 264, 142, putzVon(z), 21 + s);
  for (const s of [0, 1]) haus(b, s, R, Z, f, an);
  hof(b, kit, R, Z, z, f);
  if (z === 2) glow(b, M + 360, MO - 40, 560, "255,170,80", 0.3);
  kit.front(b, R, "", ["#2c3a66", "#4a2c4c", "#331a4c", "#17133c", "#0a0a28"][z], "", true);
}
/** Seite des Tors, Freude 0 bis 1 */
const freude = s => (s.calm ? 0 : clamp((3 - s.goalT) / 0.8, 0, 1) * clamp(s.goalT / 0.15, 0, 1));
function licht(c, s, kit) {
  const k = brennt(s.st), z = zeitVon(stand(s.st).n);
  if (k > 0) { c.globalAlpha = k; blit(c, lampenlicht(kit)); c.globalAlpha = 1; }
  blit(c, lampe(z), M, lampeY());
  if (z === 3) { c.globalAlpha = 0.5; glow(c, M, lampeY() + 26, 60, "255,200,150", 0.5); c.globalAlpha = 1; }
  if (k > 0) { c.globalAlpha = k; blit(c, birne(), M, lampeY()); c.globalAlpha = 1; }
  if (s.st || z < 4) tafel(c, s);   // über dem Kegel, sonst verschwömmen die orangen Striche im Licht
}

// ---------- Karte: Zwischenstand (3 s) und Siegerbild (5 s) ----------
// Entwurf: 720 hoch, mindestens 1100 breit, Mitte bei x = 0. c ist in Bildschirmpunkten. Alles Ruhende liegt fertig in
// Ebenen: je Bild ein großes Aufkopieren, dazu nur Köpfe, Pokal und Schnipsel
const K_MO = 126, K_FT = 566;
/** Maße der Karte: q Bildschirmpunkte je Einheit, V Breite, rand: Überstand oben und unten (Hochformat) */
const kMass = (w, h) => { const q = Math.min(h / 720, w / 1100); return { w, h, q, V: w / q, rand: (h / q - 720) / 2 }; };
/** Ebene in der Auflösung der Karte, große höchstens 2,2 Millionen Bildpunkte */
function kEbene(name, K, x0, y0, x1, y1, malen) {
  const fein = K.q * Math.min(2, devicePixelRatio || 1), k = Math.min(1, Math.sqrt(2.2e6 / ((x1 - x0) * (y1 - y0) * fein * fein)));
  return layer(`hof-k-${name}|${K.w}x${K.h}`, x0, y0, x1, y1, malen, fein * k / layer("hof-mass", 0, 0, 1, 1, () => {}).sc);
}
/** Ebene über die ganze Karte */
const kGanz = (name, K, malen) => kEbene(name, K, -K.V / 2 - 4, -K.rand, K.V / 2 + 4, 720 + K.rand, malen);
const kListe = (s, V) => ({ s: s ? 1 : -1, x: (s ? 1 : -1) * Math.min(V * 0.235, 380), y: 206, h: 146, d: Math.min(V * 0.045, 62), b: 25 });
/** Schriftband, Mitte bei 0, y */
function kBand(c, K, txt, g, breit, fuell, y) {
  c.font = `${g}px ${displayFont()}`; const w = Math.min(breit, c.measureText(txt).width + g * 1.5), h = g * 1.62;
  blit(c, kEbene(`band${txt}${fuell}`, K, -w / 2 - 20, -g, w / 2 + 20, g, b => {
    shape(b, poly([[-w / 2 - 14, -h / 2 + 3], [w / 2 + 6, -h / 2 - 3], [w / 2 + 14, h / 2 - 3], [-w / 2 - 6, h / 2 + 3]]), fuell, INK, 6);
    b.font = c.font; b.textAlign = "center"; b.textBaseline = "middle"; b.fillStyle = INK; b.fillText(txt, 0, 2, w - g * 0.8);
  }), 0, y);
}
/** Dicke Straßenkreide, steht mit der Spitze auf x, y */
const kreidestueck = (c, x, y, k, col, schraeg = 0.12) => { c.save(); c.translate(x, y); c.rotate(schraeg); c.scale(k, k); shape(c, q => { q.moveTo(-10, 0); q.lineTo(-19, -14); q.lineTo(-17, -88); q.quadraticCurveTo(0, -97, 17, -88); q.lineTo(19, -14); q.lineTo(10, 0); q.closePath(); }, col, INK, 6); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-10, -82, 8, 64); c.restore(); };
/** Krümel und Staub, die beim Ziehen eines Strichs herunterrieseln; seit: Sekunden seit dem Beginn, dauer des Zugs */
function kruemel(c, [x0, y0], [x1, y1], seit, dauer, col, k = 1) {
  if (seit < 0 || seit > dauer + 0.9) return; const r = rng(63);
  for (let i = 0; i < 34; i++) { const g = i / 34 * dauer, a = seit - g, vx = r(-60, 60) * k, v = r(1.8, 4.6) * k, staub = i % 4 === 0; if (a < 0 || a > 0.8) continue; const u = g / dauer; c.globalAlpha = (1 - a / 0.8) * (staub ? 0.16 : 1); c.fillStyle = staub ? "#fff" : col; c.beginPath(); c.arc(x0 + (x1 - x0) * u + vx * a, y0 + (y1 - y0) * u + (staub ? 60 : 420) * k * a * a, staub ? v * (1.5 + a * 7) : v, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
/** Kritzeleien der Hofkinder auf der unteren Mauer, blass, damit die Köpfe davor klar bleiben */
function kritzeleien(b, V) {
  b.save(); b.lineCap = b.lineJoin = "round"; b.lineWidth = 6; b.globalAlpha = 0.4; const zug = (col, fn) => { b.strokeStyle = col; b.beginPath(); fn(b); b.stroke(); };
  for (const [x, y] of [[-V * 0.12, 462], [V * 0.455, 440]]) zug("#ffe08a", c => { c.arc(x, y, 21, 0, TAU); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.moveTo(x + Math.cos(a) * 31, y + Math.sin(a) * 31); c.lineTo(x + Math.cos(a) * 44, y + Math.sin(a) * 44); } });
  { const x = V * 0.125, y = 500; zug("#d8f2ff", c => { c.rect(x - 32, y - 28, 64, 50); c.moveTo(x - 44, y - 26); c.lineTo(x, y - 66); c.lineTo(x + 44, y - 26); c.rect(x - 9, y - 4, 19, 26); }); }
  { const x = -V * 0.455, y = 470; zug("#ffd3e2", c => { c.moveTo(x, y + 26); c.bezierCurveTo(x - 58, y - 14, x - 26, y - 46, x, y - 16); c.bezierCurveTo(x + 26, y - 46, x + 58, y - 14, x, y + 26); }); }
  zug("#fff6e4", c => star(V * 0.075, 424, 19, 8)(c)); zug("#d8f2ff", c => star(-V * 0.07, 530, 16, 7)(c));
  b.restore();
}
/** Löwenzahn und Gras am Fuß der Mauer */
function unkraut(b, x, f) {
  b.lineCap = "round"; b.lineWidth = 6; b.strokeStyle = f("#4f8a55", -0.1); b.beginPath(); for (const [d, h] of [[-22, 20], [-11, 34], [0, 46], [12, 30], [23, 22]]) { b.moveTo(x + d * 0.4, K_FT + 6); b.quadraticCurveTo(x + d * 0.5, K_FT - h * 0.6, x + d, K_FT - h); } b.stroke();
  for (const [d, h] of [[0, 48], [-11, 36]]) shape(b, ell(x + d, K_FT - h, 9), f("#ffd15c"), "rgba(11,16,48,.6)", 3);
}
/** Kulisse des Zwischenstands: die Mauer groß, darüber der Himmel der Tageszeit z */
function kMauer(b, K, z) {
  const { V, rand } = K, x0 = -V / 2 - 4, x1 = V / 2 + 4, Z = ZEIT[z], f = imLicht(Z), putz = putzVon(z);
  himmel(b, z, x0, x1, -rand, K_MO, 0.74, V * 0.27);
  if (z < 2) for (const [x, y, k] of [[-V * 0.1, 30, 0.7], [V * 0.43, 52, 0.6]]) bauschwolke(b, x, y, k);
  daecher(b, x0, x1, K_MO, Z, z, 0.68); baum(b, -V * 0.42, K_MO, 0.9, f);
  mauer(b, x0, x1, K_MO, K_FT, Z, f, 1.7);
  kritzeleien(b, V);
  b.fillStyle = lin(b, K_FT, 720, [[0, Z.boden[0]], [1, f("#5c5a80", -0.3)]]); b.fillRect(x0, K_FT, x1 - x0, 170 + rand); b.fillStyle = "rgba(11,16,48,.3)"; b.fillRect(x0, K_FT, x1 - x0, 12);
  b.strokeStyle = Z.linien; b.lineWidth = 5; b.beginPath(); b.moveTo(x0, K_FT + 64); b.lineTo(x1, K_FT + 64); b.stroke();
  for (const x of [-V * 0.49, -V * 0.2, V * 0.21, V * 0.4]) unkraut(b, x, f);
  const b2 = Math.min(V * 0.27, 380); for (const s of [0, 1]) putzfeld(b, kListe(s, V).x - b2 / 2, 150, b2, 224, putz, 31 + s, 7);
  putzfeld(b, -98, 182, 196, 128, putz, 37, 4);
  if (z === 4) { glow(b, 0, 300, 620, "255,206,112", 0.3, 0.8); }
}
/** Laterne auf der Mauer (x = 0), im letzten Spiel an */
function kLaterne(c, z) {
  c.save(); c.translate(0, K_MO - 14 - LICHT_H * 1.3); c.scale(1.3, 1.3); blit(c, lampe(z));
  if (z === 4) { glow(c, 0, 26, 120, "255,226,140", 0.75); shape(c, poly([[-17, LICHT_H - 4], [-28, 2], [28, 2], [17, LICHT_H - 4]]), "#fff3bd", null); }
  c.restore();
}
/** Ergebnis des letzten Spiels auf einem angeklebten Zettel */
function zettel(b, o) {
  b.save(); b.translate(0, 372); b.rotate(-0.05); shape(b, box(-72, -40, 148, 88, 3), "rgba(11,16,48,.35)", null); shape(b, box(-76, -44, 148, 88, 3), "#fff1cf", INK, 5);
  b.fillStyle = "rgba(255,206,110,.85)"; b.fillRect(-26, -56, 52, 21); b.textAlign = "center"; b.textBaseline = "middle"; b.font = `24px ${displayFont()}`; b.fillStyle = "#7a6a78"; b.fillText(t("modus.hof.spiel", { n: o.n }), -2, -19, 132); b.font = `39px ${displayFont()}`; b.fillStyle = INK; b.fillText(o.tore.join(" : "), -2, 18, 132); b.restore();
}
const kKopf = (c, id, x, y, r, seite, mood, tt, q = 1, look = undefined) => { c.save(); c.translate(x, y + r); c.scale(2 - q, q); drawHead(c, id, 0, -r, r, { dir: seite ? -1 : 1, mood, t: tt, ...(look === undefined ? {} : { look }) }); c.restore(); };
const kSchatten = (c, x, y, r, hoch) => { c.fillStyle = `rgba(11,10,46,${0.34 * (1 - hoch * 0.6)})`; c.beginPath(); c.ellipse(x, y, r * (1.02 - hoch * 0.4), r * 0.17, 0, 0, TAU); c.fill(); };
/** Dicker Schweißtropfen an der Schläfe des Verlierers: „Oje!“, aber freundlich */
function tropfen(c, x, y, r, d, tt, calm) {
  const k = calm ? 0.35 : (tt * 0.55) % 1, X = x + d * r * 0.82, Y = y - r * (0.62 - k * 0.3), g = r * 0.2 * Math.min(1, k * 5); c.save(); c.globalAlpha = 1 - smooth((k - 0.75) / 0.25);
  shape(c, q => { q.moveTo(X, Y - g * 1.7); q.bezierCurveTo(X + g * 0.5, Y - g * 0.8, X + g, Y - g * 0.3, X + g, Y + g * 0.2); q.arc(X, Y + g * 0.2, g, 0, Math.PI); q.bezierCurveTo(X - g, Y - g * 0.3, X - g * 0.5, Y - g * 0.8, X, Y - g * 1.7); }, "#a8e6ff", INK, 5); c.fillStyle = "#fff"; c.beginPath(); c.arc(X - g * 0.32, Y, g * 0.26, 0, TAU); c.fill(); c.restore();
}

/** Zwischenstand: Der Sieger springt mit einem Stück Kreide an die Mauer und zieht im Fallen seinen Strich; danach wird es später */
function zwischenstand(c, K, o) {
  const { V } = K, tt = o.calm ? 9 : o.t, i = o.letzter, neu = Math.min(MATCHBALL - 1, o.siege[i] - 1), z1 = zeitVon(o.n), z0 = zeitVon(o.n - 1), vorher = [...o.siege], L = kListe(i, V), [p, e] = strichOrt(L, neu); vorher[i]--;
  /** Die Mauer mit Listen, Serienstand und Zettel: vor dem Strich in der alten Tageszeit, danach in der neuen */
  const wand = (z, siege, ziffern) => kGanz(`wand${z}${siege}${ziffern ? o.tore + "|" + o.namen : ""}`, K, b => {
    kMauer(b, K, z); kLaterne(b, z); const putz = putzVon(z);
    for (const s of [0, 1]) { const l = kListe(s, V); liste(b, l, siege[s], s, putz); b.font = `36px ${displayFont()}`; b.textAlign = "center"; b.textBaseline = "middle"; b.fillStyle = FARBE[s]; b.fillText(String(o.namen[s] || "").slice(0, 14), l.x, 175, 330); }
    if (ziffern) { blit(b, stand2(siege, putz), 0, 246); zettel(b, o); }
  }), stand2 = (siege, putz) => kEbene(`stand${siege}${putz}`, K, -110, -64, 110, 64, b => [[-52, siege[0], FARBE[0]], [0, ":", "#fff6e4"], [52, siege[1], FARBE[1]]].forEach(([x, txt, col], q) => kreideText(b, String(txt), x, q === 1 ? -8 : 0, 104, col, putz, 5 + q)));
  const alt = wand(z0, vorher, false), fertig = wand(z1, o.siege, true), spaet = smooth((tt - 1.25) / 0.7), putz = putzVon(z0);
  if (spaet < 1) {
    blit(c, alt);
    bisHier(c, p, e, clamp((tt - 0.5) / 0.42, 0, 1), () => blit(c, kEbene(`strich${i}${neu}${z0}`, K, L.x - 170, 160, L.x + 170, 390, b => strich(b, L, neu, i, putz))));
    const gezaehlt = tt > 0.96, stoss = 1 + 0.22 * Math.max(0, 1 - Math.abs(tt - 1.04) / 0.18);
    c.save(); c.translate(0, 246); c.scale(stoss, stoss); blit(c, stand2(gezaehlt ? o.siege : vorher, putz)); c.restore();
    if (gezaehlt) { c.globalAlpha = smooth((tt - 1) / 0.15); blit(c, kEbene(`zettel${o.n}${o.tore}`, K, -100, 300, 100, 440, b => zettel(b, o))); c.globalAlpha = 1; }
    if (spaet > 0) { c.globalAlpha = spaet; blit(c, fertig); c.globalAlpha = 1; }
    kruemel(c, p, e, tt - 0.5, 0.42, FARBE[i]);
  } else blit(c, fertig);
  // Matchball: der leere Platz für den letzten Strich
  const mb = matchbaelle({ a: o.siege[0], b: o.siege[1] }), da = smooth((tt - 1.05) / 0.25); if (da > 0) for (const s of [0, 1]) if (mb[s]) platzFuenf(c, kListe(s, V), tt, o.calm, da);
  // Köpfe unter den Listen: der Sieger groß und vorn, der andere kleiner und zerknirscht
  const ort = s => (s ? 1 : -1) * Math.min(V * 0.31, 460), a = 1 - i, d = i ? -1 : 1, r = Math.min(90, V * 0.074), by = 618 - r, ra = r * 0.8, traurig = tt > 1.05;
  { const x = ort(a), y = 624 - ra + (o.calm ? 0 : Math.sin(tt * 2.2) * 1.5); kSchatten(c, x, 630, ra, 0); kKopf(c, o.koepfe[a], x, y, ra, a, traurig ? "sad" : "", tt, 1, a ? Math.PI + 0.5 : -0.5); if (traurig) tropfen(c, x, y, ra, a ? 1 : -1, tt - 1.05, o.calm); }
  const weit = r * 0.92 + 36, an = [p[0] - d * weit, p[1] + 12], ab = [e[0] - d * weit, e[1] + 12], bx = ort(i); let x = bx, y = by, q = 1;
  if (tt < 0.5) { const k = clamp((tt - 0.12) / 0.38, 0, 1), m = eo(k); x = bx + (an[0] - bx) * m; y = by + (an[1] - by) * m; q = tt < 0.12 ? 1 - tt : 1 + 0.12 * (1 - k); }
  else if (tt < 0.92) { const u = (tt - 0.5) / 0.42; x = an[0] + (ab[0] - an[0]) * u; y = an[1] + (ab[1] - an[1]) * u; q = 1.05; }
  else if (tt < 1.12) { const k = (tt - 0.92) / 0.2; x = ab[0] + (bx - ab[0]) * k; y = ab[1] + (by - ab[1]) * k * k; }
  else if (!o.calm) { const k = tt - 1.12; q = 1 - 0.2 * Math.exp(-k * 7) * Math.cos(k * 22); y = by - Math.abs(Math.sin(k * 6.5)) * 12 * smooth(k / 0.2); }
  kSchatten(c, x, 626, r, clamp((by - y) / 260, 0, 1));
  kKopf(c, o.koepfe[i], x, y, r, i, "happy", tt, q);
  if (tt < 1.02) kreidestueck(c, x + d * weit, y - 12, 1, FARBE[i], d * 0.14);
  // Was jetzt kommt
  const letztes = mb[0] && mb[1], ein = smooth((tt - 1.35) / 0.2);
  if (ein > 0) { c.globalAlpha = ein; kBand(c, K, letztes ? t("modus.hof.letztes") : mb[0] || mb[1] ? t("modus.hof.matchball") : t("modus.hof.gleich", { n: o.n + 1 }), 42, V * 0.8, letztes ? "#ffd75e" : mb[0] ? FARBE[0] : mb[1] ? FARBE[1] : "#fff6e4", 678); c.globalAlpha = 1; }
}

/** Pokal aus einer Konservendose mit Drahthenkeln, steht auf 0, 0 */
const pokal = () => layer("hof-pokal", -96, -176, 96, 14, c => {
  c.lineCap = "round"; for (const d of [-1, 1]) { const p = q => { q.moveTo(d * 42, -118); q.bezierCurveTo(d * 98, -134, d * 96, -44, d * 40, -58); }; shape(c, p, null, INK, 20); shape(c, p, null, "#e9edf8", 10); }
  shape(c, box(-40, -20, 80, 22, 5), "#a4623c", INK, 6); shape(c, box(-22, -38, 44, 20, 3), "#c9d2e6", INK, 6);
  const dose = q => { q.moveTo(-46, -148); q.lineTo(-44, -44); q.quadraticCurveTo(0, -26, 44, -44); q.lineTo(46, -148); q.closePath(); };
  shape(c, dose, linX(c, -46, 46, [[0, "#e59a1c"], [0.3, "#fff0a0"], [0.52, "#ffcf3f"], [1, "#c9790f"]]), INK, 6);
  inside(c, dose, () => { c.fillStyle = "rgba(120,60,0,.28)"; for (const y of [-134, -62]) for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, y + k * 7 - 7, 50, 9, 0, 0, Math.PI); c.lineTo(-50, y + k * 7 - 4); c.fill(); } });
  shape(c, star(0, -94, 25, 11), "#fff8dc", INK, 5);
  shape(c, ell(0, -148, 47, 12), "#8d5a14", INK, 6); shape(c, c2 => { c2.ellipse(0, -148, 47, 12, 0, Math.PI * 0.08, Math.PI * 0.92); }, null, "#ffe88a", 4);
  shape(c, c2 => { c2.ellipse(30, -166, 34, 9, -0.7, 0, TAU); }, "#dfe6f4", INK, 5);   // hochgeklappter Deckel
}, 2);
/** Strahlenkranz hinter dem Sieger */
const strahlen = K => kEbene("strahlen", K, -265, -265, 265, 265, c => { const g = c.createRadialGradient(0, 0, 80, 0, 0, 265); g.addColorStop(0, "rgba(255,222,120,.42)"); g.addColorStop(1, "rgba(255,222,120,0)"); c.fillStyle = g; c.beginPath(); for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.12) * 265, Math.sin(a - 0.12) * 265); c.lineTo(Math.cos(a + 0.12) * 265, Math.sin(a + 0.12) * 265); } c.fill(); });
/** Siegerbild: Der fünfte Strich ist gezogen, im ganzen Hof gehen die Fenster an, der Sieger hüpft mit dem Pokal auf der Mauer */
function siegerbild(c, kit, K, o) {
  const { V, rand } = K, tt = o.calm ? 9 : o.t, i = o.sieger, k = 0.95, z = Math.max(3, zeitVon(o.n - 1)), siege = o.siege.map(n => Math.min(MATCHBALL, n)), my = 452;
  const malt = (b, fn) => { b.save(); b.translate(-M * k, my - MO * k); b.scale(k, k); fn(); b.restore(); };
  M = W / 2; OBEN = -58;
  const R = { x0: M - V / 2 / k - 10, x1: M + V / 2 / k + 10, y0: MO - (my + rand) / k, y1: MO + (720 - my + rand) / k }, L = listenOrt(i), [p, e] = strichOrt(L, MATCHBALL);
  const fuenfter = b => strich(b, L, MATCHBALL, i, putzVon(z)), fenster2 = (b, l) => { const [x, y] = lichtOrt(l); if (y > R.y0 - 120) blit(b, hellesFenster(z), x, y); };
  const hof2 = hell => kGanz(`sieg${z}${siege}${hell ? "hell" + i : ""}`, K, b => malt(b, () => {
    szene(b, kit, R, { z, an: 0, oben: R.y0, sx: M + (z === 3 ? 400 : 520) });
    if (hell) LICHT.forEach(l => fenster2(b, l));
    blit(b, lampenlicht(kit)); blit(b, lampe(z), M, lampeY()); blit(b, birne(), M, lampeY());
    for (const s of [0, 1]) liste(b, listenOrt(s), siege[s], s, putzVon(z));
    if (hell) fuenfter(b);
  }));
  const dunkel = hof2(false), hell = hof2(true), alles = tt > 2.2; blit(c, alles ? hell : dunkel);
  malt(c, () => {
    if (!alles) {
      LICHT.forEach((l, n) => { const a = smooth((tt - 0.75 - n * 0.09) / 0.35); if (a > 0) { c.globalAlpha = a; fenster2(c, l); } }); c.globalAlpha = 1;
      const zug = clamp((tt - 0.3) / 0.4, 0, 1); bisHier(c, p, e, zug, () => blit(c, layer(`hof-fuenf${i}${z}`, L.x - 150, L.y - 40, L.x + 150, L.y + L.h + 40, fuenfter, 1.5)));
      kruemel(c, p, e, tt - 0.3, 0.4, FARBE[i], 1.2); if (tt > 0.1 && tt < 0.78) kreidestueck(c, p[0] + (e[0] - p[0]) * zug, p[1] + (e[1] - p[1]) * zug, 0.8, FARBE[i], 0.3);
    }
    nachbarn(c, NACHBARN.filter(id => !o.koepfe.includes(id)).slice(0, 8), { b: { x: M, y: 0 }, t: tt, calm: o.calm, hopp: smooth((tt - 1.5) / 0.3), da: n => (o.calm ? 1 : eo((tt - 0.95 - n * 0.09) / 0.35)), froh: () => true });
  });
  // Beide sitzen auf der Mauer: der Sieger groß im Strahlenkranz, der andere kleiner, staunt zerknirscht über den Pokal
  const r = [84, 84], px = s => (s ? 1 : -1) * (s === i ? 226 : 250), y0 = s => my - 12 - r[s] * 0.96, da = o.calm ? 1 : smooth((tt - 1.15) / 0.3); r[i] = 120;
  if (da > 0) { c.save(); c.globalAlpha = da; c.translate(px(i), y0(i) - 20); c.rotate(o.calm ? 0.1 : tt * 0.12); blit(c, strahlen(K)); c.restore(); }
  const last = o.calm || tt < 1.1 ? 0 : 0.16 * Math.exp(-(tt - 1.1) * 6) * Math.cos((tt - 1.1) * 18);
  for (const s of [1 - i, i]) {
    const vorn = s === i, h = o.calm || tt < 1.5 || !vorn ? 0 : Math.abs(Math.sin((tt - 1.5) * 5.2)) * 20, q = vorn ? 1 - last : 1 + (o.calm ? 0 : Math.sin(tt * 2.2) * 0.012), Y = y0(s) - h, weg = s ? 1 : -1;
    c.fillStyle = "rgba(11,10,46,.35)"; c.beginPath(); c.ellipse(px(s), my - 14, r[s] * 0.8, 9, 0, 0, TAU); c.fill();
    kKopf(c, o.koepfe[s], px(s), Y, r[s], s, vorn ? "happy" : tt > 0.7 ? "sad" : "", tt, q, vorn ? undefined : s ? Math.PI + 0.45 : -0.45);
    if (!vorn && tt > 0.9) tropfen(c, px(s), Y, r[s], weg, tt - 0.9, o.calm);
    if (vorn) { const f = o.calm ? 1 : clamp((tt - 0.72) / 0.38, 0, 1), y = Y - r[s] * (1.08 * q - 0.08); if (f > 0) { c.save(); c.translate(px(s) + (i ? -4 : 4), y + (f * f - 1) * 420); c.rotate((o.calm ? 0.03 : Math.sin(tt * 3.1) * 0.05) + (1 - f) * 0.6); blit(c, pokal()); c.restore(); } }
  }
  if (!o.calm) konfetti(c, V, tt - 1.1);
  // Endstand und Name
  const g = o.calm ? 1 : clamp((tt - 1.2) / 0.22, 0, 1), sc = o.calm ? 1 : g < 1 ? 0.5 + 0.7 * g : 1 + 0.2 * Math.exp(-(tt - 1.42) * 9);
  if (g > 0) {
    c.globalAlpha = g; c.save(); c.translate(0, 528); c.scale(sc, sc); blit(c, kEbene(`ende${o.siege}`, K, -170, -100, 170, 100, b => { for (const s of [0, 1]) bigText(b, String(o.siege[s]), s ? 72 : -72, 0, 138, FARBE[s], 0, 1); bigText(b, ":", 0, -12, 110, "#fff6e4", 0, 1); })); c.restore();
    kBand(c, K, t("modus.hof.sieg", { name: o.namen[i] || "" }), 54, V * 0.9, "#ffd75e", 660); c.globalAlpha = 1;
  }
}
/** Papierschnipsel aus den Fenstern */
function konfetti(c, V, seit) {
  if (seit < 0) return; const r = rng(17), farben = ["#ffd75e", "#ff8a3d", "#35d6f0", "#ff6f9d", "#fff6e4"];
  for (let i = 0; i < 70; i++) {
    const a = seit - r(0, 1.1), s = i % 2 ? 1 : -1, x0 = s * V * r(0.36, 0.5), vx = -s * r(120, 640), vy = r(-520, -200), g = r(8, 14), dreh = r(3, 8); if (a < 0) continue;
    const luft = (1 - Math.exp(-a * 1.3)) / 1.3, x = x0 + vx * luft, y = 210 + vy * luft + 95 * a * a * 0.5 + 70 * a; if (y > 740) continue;
    c.save(); c.translate(x + Math.sin(a * 3 + i) * 14, y); c.rotate(a * dreh); c.scale(1, Math.cos(a * dreh * 1.3)); c.fillStyle = farben[i % 5]; c.fillRect(-g / 2, -g / 3, g, g * 0.66); c.restore();
  }
}

export default kit => ({
  fassung: st => { const S = stand(st); return [S.n, S.a, S.b, ...st.p.map(p => p.ch)].join(); },
  bg(b, R, st) { zuletzt = st || null; const z = zeitVon(stand(st).n); szene(b, kit, R, { z, an: AN[z], oben: raender(R) }); },
  mid(c, s) {
    M = W / 2; if (s.top !== undefined) OBEN = s.top;
    const z = zeitVon(stand(s.st).n), h = freude(s);
    wolkenschatten(c, s, z); voegel(c, s, z); waesche(c, s, z, h); katze(c, s, z, h);
    if (s.st || z < 4) { neueFenster(c, s); zuschauer(c, s, h); }   // im Finale kommen sie auch bei niedriger Grafik je Bild (lite)
    licht(c, s, kit);
    if (z === 4 && s.fein && brennt(s.st) > 0.9) falter(c, s);
    langeSchatten(c, s.view, z, brennt(s.st));
  },
  lite(c, s) { M = W / 2; OBEN = s.top; if (stand(s.st).n === FINALE) { neueFenster(c, s); zuschauer(c, s, 0); licht(c, s, kit); } },
  amSpieler(c, p, s) { const k = brennt(s.st); if (k) lichtkante(c, p.x, p.y, 54 * p.sc, k); },
  amBall(c, b, s) { const k = brennt(s.st); if (k) lichtkante(c, b.x, b.y, b.r, k * 0.8 * (b.alpha ?? 1)); },
  vorn(c, s) { const k = brennt(s.st); if (k) torlicht(c, s, k); band(c, s); },
  // Ein hoher Ball flöge sonst unsichtbar hinter dem Spielstand vorbei
  ueber(c, ball, s) { const b = s.view.b; if (b.y - b.r < s.oben && b.y + b.r > s.oben - 56 && Math.abs(b.x - W / 2) < 300 + b.r) ball(); },
  karte(c, w, h, o) {
    const K = kMass(w, h), malt = b => { b.lineJoin = "round"; if (o.aus) siegerbild(b, kit, K, o); else zwischenstand(b, K, o); };
    c.save(); c.translate(w / 2, (h - 720 * K.q) / 2); c.scale(K.q, K.q);
    if (o.calm) blit(c, kGanz(`ruhig${[o.aus, o.siege, o.tore, o.koepfe, o.namen]}`, K, malt)); else malt(c);   // steht still: einmal zeichnen genügt
    c.restore();
  },
  szenen: [
    ...[[0, 0, 0], [3, 2, 1], [5, 2, 3], [7, 4, 3], [FINALE, MATCHBALL, MATCHBALL]].map(([n, a, b]) => ({ name: "spiel" + (n + 1), w: { koepfe: ["kalle", "yuki"], bots: [2, 2], regeln: { serie: { n, a, b } } }, bild: 210, takte: 190 })),
    ...[["matchball", 7, 3], ["finale-anpfiff", FINALE, MATCHBALL]].map(([name, n, b]) => ({ name, w: { koepfe: ["kalle", "yuki"], bots: [2, 2], regeln: { serie: { n, a: MATCHBALL, b } } }, stelle: st => Object.assign(st, { ph: "cd", pt: 2 }), bild: 50, takte: 150 })),
    { name: "finale-2-2", w: { koepfe: ["oma", "tank"], bots: [3, 3], regeln: { serie: { n: FINALE, a: MATCHBALL, b: MATCHBALL } } }, stelle: st => { st.s = [2, 2]; st.ix.arena.tore = 4; }, bild: 200, takte: 260 },
    ...[["karte-3", [2, 1], 0, [4, 2], 0], ["karte-6", [2, 4], 1, [3, 5], 0], ["karte-8", [4, 4], 1, [2, 3], 0], ["karte-sieg", [5, 4], 0, [5, 4], 1], ["karte-sieg-gast", [1, 5], 1, [2, 4], 1]].map(([name, siege, letzter, spiel, aus]) => (
      { name, bild: aus ? 200 : 160, takte: aus ? 300 : 180, karte: { siege, n: siege[0] + siege[1], letzter, sieger: letzter, tore: spiel, aus: !!aus, koepfe: ["kalle", "yuki"], namen: ["Kim", "Jo"] } })),
  ],
});
