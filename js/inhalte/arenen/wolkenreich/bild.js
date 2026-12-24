// Wolkenreich: Gespielt wird auf dem Rücken eines Regenbogens. Dahinter liegt Wolle, ein Widder, halb Schaf, halb Wolke. Die
// Lämmer mit Sprungtuch (wolkenreich-wolke) und der rot-weiße Heißluftballon sind die Bauteile, ihr Bild folgt aus o.z in
// mechanik.js: nur sie haben Rot-Weiß und die dunkle Kontur INK, alles dahinter ist weicher.
// Licht: tiefe Morgensonne rechts, also goldener Saum oben rechts und violetter Schatten unten links.
// Alle Orte gelten für die normale Feldbreite; mittig() rückt die Kulisse in die Mitte des Felds im laufenden Spiel.
import { FT, INK, G, TAU, TEAMFARBE, W, W0, back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, mittig, poly, rng, shade, shape, smooth, tile } from "../../zeichnen.js";

const M = W0 / 2;
const OUT = "#3b2a6e", DUNST = "#7b77cf", SAUM = "#ffe3a6", FACE = "#7a62b4", FACE2 = "#5b4598";   // Kulissenkontur, Kontur in der Ferne, Sonnensaum, Gesicht
const WOLLE = ["#fff4de", "#eebfa4"];                 // warmes Creme: Reinweiß hat nur der Ball
const TX = 385, TY = 124, KB = FT + 20, AX = 480;     // Wolles Kopf, Auflage ihres Körpers, um AX und FT wird sie kleiner
const JUBEL = 3.6, HOCH = 1.4;                        // so lange feiert die Kulisse; Höhepunkt, wenn das Torband weg ist
/** Vorgezeichnetes Bild, auf seinen Rahmen beschnitten (Vorschaubilder malen es ohne eigenen Canvas direkt ins Ziel) */
const ebene = (name, x0, y0, x1, y1, malen, k) => layer("wolkenreich-" + name, x0, y0, x1, y1, b => inside(b, box(x0, y0, x1 - x0, y1 - y0, 0), () => malen(b)), k);

// ---------- Wolken ----------
/** Bäusche [x, y, r] von hinten nach vorn: gemeinsame Kontur, jeder Bausch mit Sonnensaum rechts oben */
function wolle(b, list, line, lw, hell, tief, saum = SAUM, s = 0.1) {
  if (line) { b.fillStyle = line; b.beginPath(); for (const [x, y, r] of list) { b.moveTo(x + r + lw, y); b.arc(x, y, r + lw, 0, TAU); } b.fill(); }
  for (const [x, y, r] of list) {
    b.fillStyle = saum; b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill();
    b.save(); b.clip(); b.fillStyle = lin(b, y - r * 0.7, y + r, [[0, hell], [0.45, hell], [1, tief]]); b.beginPath(); b.arc(x - r * s, y + r * s * 1.1, r, 0, TAU); b.fill(); b.restore();
  }
}
/** Waagerecht nahtlose Wolkenreihe */
function reihe(b, per, y, r0, r1, seed, hell, tief, saum, fuss) {
  const r = rng(seed), l = []; for (let x = 0; x < per - r0;) { const q = r(r0, r1); l.push([x, y + r(-0.35, 0.4) * q, q]); x += q * 1.2; }
  l.sort((p, q) => p[1] - q[1]);
  wolle(b, l.flatMap(([x, yy, q]) => [[x - per, yy, q], [x, yy, q], [x + per, yy, q]]), null, 0, hell, tief, saum, 0.09);
  b.fillStyle = lin(b, y, y + r1 * 0.9, [[0, fuss + "00"], [1, fuss]]); b.fillRect(0, y, per, 200);
}
/** Himmelswolke mit flacher Unterkante */
function hochwolke(b, k) {
  inside(b, box(-130 * k, -90 * k, 260 * k, 104 * k, [0, 0, 24 * k, 24 * k]), () => wolle(b, [[-14, -42, 46], [44, -30, 40], [-62, -18, 34], [92, -12, 26], [-96, 0, 24], [-20, 0, 40], [50, 4, 36]].map(l => l.map(v => v * k)), null, 0, "#bdbaf7", "#8f8fe6", "#ffe9ee", 0.12));
}

// ---------- Boden: der Rücken des Regenbogens (hinten pastellig, Köpfe und Ball stehen fast immer auf Blau und Indigo) ----------
const BAND = [["#ea7f9a", 330, 26], ["#f3a87c", 362, 30], ["#f3d080", 387, 34], ["#5cba94", 415, 38], ["#3487d6", 455, 44], ["#4b3ab8", 556, 56]];
function boden(b, R, L) {
  const w = R.x1 - R.x0, kante = (y, q, neu = true) => { for (let x = R.x0; x <= R.x1 + 40; x += 40) { const yy = y + q * ((x - M) / 900) ** 2; if (neu && x === R.x0) b.moveTo(x, yy); else b.lineTo(x, yy); } };
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  b.fillStyle = "#c9a6e6"; b.fillRect(R.x0, FT, w, 60);
  BAND.forEach(([col, y, q], i) => { // jedes Band ein gewölbter Schlauch: Lichtgrat oben, Schatten unten
    const h = (BAND[i + 1]?.[1] ?? 730) - y;
    b.fillStyle = lin(b, y, y + h, [[0, shade(col, 0.16)], [0.3, col], [0.72, col], [1, shade(col, -0.12)]]); b.beginPath(); kante(y, q); b.lineTo(R.x1, R.y1 + 80); b.lineTo(R.x0, R.y1 + 80); b.fill();
    b.strokeStyle = shade(col, -0.3); b.lineWidth = 3; b.beginPath(); kante(y, q); b.stroke();
    b.strokeStyle = "rgba(255,255,255,.42)"; b.lineWidth = 2 + h * 0.025; b.beginPath(); kante(y + 4 + h * 0.07, q); b.stroke();
  });
  b.strokeStyle = "rgba(96,52,140,.45)"; b.lineWidth = 3; b.beginPath(); kante(FT + 3, 26); b.stroke();
  // Wölbung: Glanz auf dem Scheitel, zu den Enden kühler; Sonnenbahn von rechts hinten
  glow(b, M + 160, 470, 760, "255,250,226", 0.16, 0.3);
  b.fillStyle = lin(b, 580, 720, [[0, "rgba(30,16,92,0)"], [1, "rgba(30,16,92,.45)"]]); b.fillRect(R.x0, 580, w, R.y1 - 580);
  b.fillStyle = linX(b, M - 1000, M + 1000, [[0, "rgba(52,26,130,.42)"], [0.3, "rgba(52,26,130,0)"], [0.72, "rgba(52,26,130,0)"], [1, "rgba(52,26,130,.34)"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  b.fillStyle = "rgba(255,240,196,.14)"; for (const [a, e] of [[1330, 1500], [1550, 1600]]) { b.beginPath(); b.moveTo(a, FT); b.lineTo(e, FT); b.lineTo(e - 420, R.y1); b.lineTo(a - 640, R.y1); b.fill(); }
  b.fillStyle = "rgba(88,40,140,.12)"; b.beginPath(); b.ellipse(840, FT + 6, 540, 24, 0, 0, TAU); b.fill();   // Schatten des Schafs
  b.restore();
  b.save(); b.translate(0, 2.5); L.fieldLines(b, "rgba(62,34,128,.42)", R); b.restore(); L.fieldLines(b, "#ffffff", R);   // Schattenlinie hält Weiß auch auf Gelb lesbar
  L.front(b, R, "", "#24175e", "", true);
}
/** Dunkle Wolkentürme rahmen das Bild, hinter den Toren */
const tuerme = c => { for (const d of [-1, 1]) blit(c, ebene("turm" + d, M + d * 1010 - 245, -10, M + d * 1010 + 245, FT + 4, b => turm(b, d))); };
function turm(b, d) {
  wolle(b, [[930, 150, 74], [1010, 120, 120], [872, 226, 62], [1010, 240, 150], [900, 290, 70], [826, 312, 46], [1130, 300, 100], [960, 320, 80]].map(([x, y, q]) => [M + d * x, y, q]), OUT, 5, "#a583de", "#6446ae", d > 0 ? "#ffd693" : "#ffc3dc", 0.12);
}
/** Wolkenkante, auf der Wolle liegt, folgt der Wölbung des Bogens */
function wolkenkante(b) {
  const r = rng(41), l = []; for (let x = -420; x < W0 + 420; x += r(24, 40)) { const u = ((x - M) / 900) ** 2; l.push([x, FT + 2 + 24 * u, r(15, 27) + 12 * Math.min(u, 1.6)]); }
  b.beginPath(); b.moveTo(-440, 200); b.lineTo(W0 + 440, 200); for (let x = W0 + 440; x >= -440; x -= 40) b.lineTo(x, FT + 4 + 26 * ((x - M) / 900) ** 2); b.clip(); wolle(b, l, null, 0, "#f7e2f6", "#bf9fe6", "#fff3cf", 0.1);
}

// ---------- Heißluftballons ----------
const SEIL = 22, FELL = ["#ff9d4f", "#f4ead8", "#9fb0c8"];
// Ein Zug, gleiches Tempo: Kein Umriss schneidet je einen anderen. dunst: blasser, damit nur der Ballon im Spiel kräftig ist
const FLUG = [
  { x: 118, y: -84, k: 0.8, f: ["#f2a65a", "#fff3e0"], tier: 0, dunst: 0.2 }, { x: 800, y: -134, k: 0.34, f: ["#ffc79a", "#fff3e0"], tier: 1, dunst: 0.42 },
  { x: 1270, y: -84, k: 0.62, f: ["#4f8fe6", "#fff0d8"], tier: 2, wal: true, dunst: 0.12 }, { x: 1690, y: -66, k: 0.68, f: ["#35b5b0", "#ffd45c"], tier: 1, dunst: 0.2 }, { x: 2120, y: -90, k: 0.78, f: ["#7f6be8", "#ffd45c"], tier: 2, dunst: 0.2 }, { x: 2480, y: -130, k: 0.36, f: ["#8fe0d0", "#fff3e0"], tier: 0, dunst: 0.42 },
];
const SPIELBALLON = { f: ["#ff3f74", "#fff6e6"], tier: 0, rand: INK };
const HUELLE = c => { c.moveTo(-26, 98); c.bezierCurveTo(-50, 62, -112, 34, -112, -34); c.bezierCurveTo(-112, -104, -60, -142, 0, -142); c.bezierCurveTo(60, -142, 112, -104, 112, -34); c.bezierCurveTo(112, 34, 50, 62, 26, 98); c.closePath(); };
const WAL = c => { c.moveTo(-26, 98); c.bezierCurveTo(-90, 94, -152, 62, -154, -2); c.bezierCurveTo(-156, -72, -92, -106, -20, -102); c.bezierCurveTo(54, -98, 96, -46, 134, -36); c.bezierCurveTo(120, -70, 122, -102, 150, -118); c.bezierCurveTo(162, -100, 170, -88, 172, -74); c.bezierCurveTo(190, -84, 210, -84, 226, -72); c.bezierCurveTo(220, -28, 184, -2, 158, 8); c.bezierCurveTo(122, 66, 80, 94, 26, 98); c.closePath(); };
function huelle(b, f) {
  const [a, e] = f.f, h = f.wal ? WAL : HUELLE; shape(b, h, null, f.rand || DUNST, 12);
  inside(b, h, () => {
    b.fillStyle = a; b.fillRect(-170, -150, 420, 260); b.fillStyle = e;
    if (f.wal) { b.beginPath(); b.ellipse(-60, 86, 134, 58, 0.1, 0, TAU); b.fill();
      for (const [w, col] of [[20, DUNST], [11, "#ffd45c"]]) { b.strokeStyle = col; b.lineWidth = w; for (const x of [-46, 40]) { b.beginPath(); b.moveTo(x, -120); b.quadraticCurveTo(x * 1.7, 0, x, 110); b.stroke(); } } }   // Gurte tragen den Korb
    else {
      for (const [x0, x1] of [[-74, -36], [36, 74]]) { b.beginPath(); b.moveTo(0, -142); b.bezierCurveTo(x0 * 1.5, -110, x0 * 1.45, 20, x0 * 0.36, 98); b.lineTo(x1 * 0.36, 98); b.bezierCurveTo(x1 * 1.45, 20, x1 * 1.5, -110, 0, -142); b.fill(); }
      b.fillStyle = shade(a, -0.24); b.beginPath(); b.moveTo(-130, -18); for (let k = 0; k < 9; k++) b.quadraticCurveTo(-115 + k * 29, 18, -101 + k * 29, -18); b.lineTo(130, -34); b.lineTo(-130, -34); b.fill();
    }
      const kante = (dx, dy, col) => { b.fillStyle = col; b.beginPath(); b.rect(-200, -190, 480, 330); b.save(); b.translate(dx, dy); h(b); b.restore(); b.fill("evenodd"); };
    kante(20, -8, "rgba(66,30,130,.3)"); kante(-9, 9, "rgba(255,232,160,.95)");
    b.fillStyle = `rgba(176,176,246,${f.dunst || 0})`; b.fillRect(-170, -160, 420, 300);
  });
  if (f.wal) { shape(b, ell(-104, 6, 10, 13), DUNST, null); shape(b, ell(-107, 1, 4), "#fff", null); b.strokeStyle = DUNST; b.lineWidth = 6; b.beginPath(); b.moveTo(-150, 28); b.quadraticCurveTo(-122, 48, -90, 32); b.stroke(); shape(b, c => { c.moveTo(-26, 24); c.quadraticCurveTo(26, 28, 42, 80); c.quadraticCurveTo(-12, 80, -40, 46); c.closePath(); }, shade(a, -0.2), DUNST, 6); }
}
function korb(b, f) {
  const fell = FELL[f.tier], rand = f.rand || DUNST; b.strokeStyle = rand; b.lineWidth = 4;
  if (f.wal) { b.beginPath(); for (const [x, q] of [[-46, -26], [-46, 6], [40, -6], [40, 26]]) { b.moveTo(x, 86); b.lineTo(q, 98 + SEIL); } b.stroke(); b.translate(0, SEIL); }
  for (const x of [-24, 24]) { b.beginPath(); b.moveTo(x, 98); b.lineTo(x * 0.95, 156); b.stroke(); }
  for (const d of [-1, 1]) shape(b, f.tier === 1 ? ell(d * 8, 112, 5.5, 17, d * 0.16) : f.tier ? ell(d * 17, 126, 9) : poly([[d * 4, 124], [d * 17, 106], [d * 19, 130]]), fell, rand, 3.5);
  shape(b, ell(0, 140, 19, 18), fell, rand, 3.5); for (const d of [-1, 1]) shape(b, ell(d * 7, 137, 3), rand, null); shape(b, ell(0, 145, 4, 3), rand, null);
  shape(b, box(-27, 94, 54, 10, 4), shade(f.f[0], -0.3), rand, 4); shape(b, box(-29, 150, 58, 38, 8), "#d08a4a", rand, 5);
  b.strokeStyle = "rgba(90,40,50,.45)"; b.lineWidth = 3; for (const y of [163, 174]) { b.beginPath(); b.moveTo(-25, y); b.lineTo(25, y); b.stroke(); } b.fillStyle = "rgba(255,226,150,.8)"; b.fillRect(20, 161, 5, 22); shape(b, box(-33, 146, 66, 11, 5), "#f0b56a", rand, 4);
}
/** Ballon um 0,0 (Hüllenmitte bei -34); an: Brenner 0 bis 1, winkt: Fahrgast hebt die Pfoten */
function ballon(c, key, f, t, an, winkt, k = 1) {
  blit(c, ebene("ballon" + key, -166, -152, 236, 226, b => {
    b.save(); korb(b, f); b.restore(); huelle(b, f);
  }, k));
  const y = f.wal ? SEIL : 0;
  if (an > 0.04) { shape(c, q => { q.moveTo(-9, 124 + y); q.quadraticCurveTo(-15, 106 + y, 0, 122 + y - 46 * an); q.quadraticCurveTo(15, 106 + y, 9, 124 + y); q.closePath(); }, "#ffb52e", null); shape(c, ell(0, 116 + y, 4.5, 9 * an), "#fff6c4", null); }
  if (winkt) for (const d of [-1, 1]) { c.save(); c.translate(d * 18, 142 + y); c.rotate(d * (0.7 + Math.sin(t * 9) * 0.5)); shape(c, box(-5, -30, 10, 32, 5), FELL[f.tier], f.rand || DUNST, 4); c.restore(); }
}
function ballons(c, { t, x0, x1, hoch, oben, top, k: kl }) {
  const sp = Math.max(x1 - x0, 1790) + 1000;
  FLUG.forEach((f, i) => {
    const x = x0 - 300 + ((((f.x + 300 - t * 8) % sp) + sp) % sp), k = f.k * kl; if (x > x1 + 170 || x < x0 - 150) return;
    // Unter der Anzeige durch, nie dahinter; ist das Bild niedrig, taucht der Zug hinter Wolles Rücken in die Wolken
    const mitte = 1 - smooth((Math.abs(x - M) - (f.wal ? 420 : 300)) / 210), frei = oben + (top + 8 - oben) * mitte + (f.wal ? 118 : 146) * k, ph = (t * 0.17 + f.x * 0.37) % 1;
    c.save(); c.translate(x, Math.max(f.y - hoch * 34, frei) + Math.sin(t * 0.6 + i * 1.9) * 8); if (hoch) c.rotate(hoch * Math.sin(t * 5 + i) * 0.06); c.scale(k, k);
    ballon(c, i, f, t, Math.max(hoch, ph < 0.2 ? Math.sin(ph / 0.2 * Math.PI) : 0), hoch > 0.05, k); c.restore();
  });
}

// ---------- Wolle, das Wolkenschaf ----------
/** Bäusche entlang Rücken und Hinterteil, von der Schulter bis zum Schwanz */
const RUMPF = [[535, 300, 60], [540, 230, 60], [560, 156, 70], [655, 140, 62], [748, 132, 58], [840, 130, 62], [936, 132, 60], [1030, 136, 62], [1118, 154, 62], [1190, 200, 64], [1226, 268, 62], [1222, 330, 56]];
const RUMPFWEG = c => { c.moveTo(540, KB + 60); for (const [x, y] of RUMPF) c.lineTo(x, y); c.lineTo(1222, KB + 60); c.closePath(); for (const [x, y, r] of RUMPF) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
/** Höhe der Rückenkante an der Stelle x */
const ruecken = x => RUMPF.reduce((m, [a, y, r]) => (Math.abs(x - a) < r ? Math.min(m, y - Math.sqrt(r * r - (x - a) ** 2)) : m), KB);
const HAAR = "#bd8a9c", BUG = "#94669f";   // weiche Linie zwischen den Wollbüscheln
function koerper(b) {
  b.lineJoin = "round"; b.beginPath(); RUMPFWEG(b); b.lineWidth = 13; b.strokeStyle = OUT; b.stroke();
  inside(b, RUMPFWEG, () => {
    b.fillStyle = "#ffcf73"; b.fillRect(480, 40, 860, 400);   // Sonnenkante
    b.save(); b.translate(-5, 8); b.fillStyle = lin(b, 70, KB, [[0, "#fff3dc"], [0.17, "#ffdcc6"], [0.5, "#ebb6c4"], [1, "#b98eca"]]); b.beginPath(); RUMPFWEG(b); b.fill(); b.restore();
    const bueschel = (l, line) => wolle(b, l, line, 6, "#f8cfc4", "#cc9ac8", "#ffdf9e", 0.08);
    // Wollbüschel: drei Bögen mit Sonnenkante, nach unten offen
    b.lineCap = "round"; for (const [x, y, k] of [[838, 172, 1], [968, 196, 0.85], [896, 262, 1.1], [792, 300, 0.85], [1000, 288, 0.8], [740, 158, 0.7]]) for (const [dy, lw, col] of [[6, 5, "#f3cfb6"], [0, 5, "#c597a6"]]) { b.lineWidth = lw * k; b.strokeStyle = col; b.beginPath(); for (const [dx, e, q] of [[-38, 7, 20], [0, 0, 25], [39, 8, 19]]) { b.moveTo(x + (dx - q) * k, y + (e + dy) * k); b.arc(x + dx * k, y + (e + dy) * k, q * k, Math.PI, TAU); } b.stroke(); }
    bueschel([[1080, 226, 52], [1146, 214, 54], [1050, 284, 50], [1184, 276, 52], [1118, 288, 72], [1040, 322, 34]], BUG);   // Hinterschenkel, läuft vorn in den Huf aus
    bueschel([[600, 190, 62], [676, 194, 54], [716, 250, 50], [560, 270, 66], [690, 310, 52], [630, 276, 72]], HAAR);   // Schulter
    b.fillStyle = lin(b, 220, KB, [[0, "rgba(120,60,150,0)"], [1, "rgba(120,60,150,.2)"]]); b.fillRect(480, 220, 860, 160);
    glow(b, 1200, 110, 260, "255,214,120", 0.45); glow(b, TX + 90, TY + 90, 270, "112,48,130", 0.5, 1.1);   // Sonne rechts, Kopfschatten links
  });
}
/** Brust: links dunkle Kontur, rechts weiche Linie, damit sie in den Rücken übergeht */
const BRUST = [[300, 226, 52], [470, 226, 54], [336, 190, 56], [440, 190, 56], [272, 290, 50], [502, 288, 52], [340, 300, 62], [430, 300, 62], [385, 270, 70]];
function brust(b) {
  for (const [x, w, col] of [[200, 236, OUT], [436, 160, HAAR]]) inside(b, box(x, 100, w, 300, 0), () => wolle(b, BRUST, col, 6, ...WOLLE));
  b.beginPath(); for (const [x, y, q] of BRUST) { b.moveTo(x + q, y); b.arc(x, y, q, 0, TAU); }
  b.fillStyle = linX(b, 230, 560, [[0, "rgba(116,70,170,.36)"], [0.4, "rgba(116,70,170,0)"], [0.62, "rgba(190,130,170,0)"], [1, "rgba(190,130,170,.5)"]]); b.fill();
}
/** Jubel: kleine Wipper unter dem Banner, dann reckt sich Wolle hoch, hält lachend oben und sinkt weich zurück. Hufe bleiben stehen. */
const recken = (g, eng) => (g < 0.2 || g > JUBEL ? 0 : (Math.abs(Math.sin((g - 0.2) * 7)) * 18 * clamp(HOCH - g, 0, 1) + (back((g - HOCH) / 0.45) * 84 + Math.sin(g * 11) * 7 * clamp(g - HOCH - 0.25, 0, 1)) * (g > HOCH ? 1 : 0) * (1 - smooth((g - 2.8) / 0.6))) * eng);

/** Wolle macht dem Ballon Platz: Solange er vor ihrer Brust schwebt, hebt sie den Kopf (0 bis 1), Tuch und Glocke bleiben zu sehen. Am Handy nur bis unter den Bildrand */
function platz({ st, k, dx }) {
  const o = st?.obs?.find(q => q.t === "wolkenreich-ballon"), z = o?.z; if (!z?.ph) return 0;
  return (z.ph === 1 ? smooth(z.k * 1.4) : z.ph === 3 ? 1 - smooth(z.k) : 1) * (1 - smooth((Math.abs(o.x - dx - AX - (TX - AX) * k) - 70) / 110));
}
function schaf(c, z) {
  const { t, g, calm } = z, hy = Math.max(calm ? 0 : recken(g, z.k ** 3), platz(z) * clamp((FT - z.oben) / z.k - 372, 0, 52)), sy = 1 + hy / 1100;
  c.save(); c.translate(0, KB * (1 - sy)); c.scale(1, sy);
  c.save(); c.translate(1272, 262); c.rotate(-0.12 + (g < JUBEL && !calm ? Math.sin(g * 15) * 0.32 : Math.sin(t * 2.6) * 0.16)); blit(c, ebene("schwanz", -40, -60, 110, 60, b => wolle(b, [[58, 0, 22], [34, -12, 30], [6, 4, 30]], OUT, 6, "#fff6e2", "#e3b7bb", "#ffcf73"))); c.restore();
  blit(c, ebene("koerper", 480, 40, 1310, FT + 3, koerper));
  knaeuel(c, z); laemmchen(c, z); voegel(c, z);
  c.restore();
  const l = ebene("brust", 210, 120, 565, FT + 3, brust); if (hy > 40) blit(c, l, 0, -hy * 0.95); if (hy > 1) blit(c, l, 0, -hy * 0.5); blit(c, l);   // Hals wächst aus der Wolle nach
  kopf(c, z, hy);
}
/** Jedes Tor liegt als Wollknäuel auf der Rückenkante: Orange links vom Lämmchen, Türkis rechts, höchstens fünf */
function knaeuel(c, { st, g, gi, calm }) {
  for (const i of [0, 1]) for (let n = Math.min(st?.s?.[i] ?? 0, 5), k = 0; k < n; k++) {
    const neu = k === n - 1 && gi === i && g < 2.4 ? back((g - 1.6) / 0.5) : 1; if (neu <= 0) continue;
    const x = i ? 964 + k * 40 : 800 - k * 40, h = g > 2.1 && g < JUBEL && gi === i && !calm ? Math.abs(Math.sin(g * 6 + k * 0.7)) * 22 * clamp((JUBEL - g) * 2, 0, 1) : 0, y = ruecken(x);
    c.fillStyle = "rgba(150,70,110,.34)"; c.beginPath(); c.ellipse(x, y + 6, 22 - h * 0.3, 6, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y - 13 - h); c.scale(neu, neu); c.rotate(h * 0.03 * (i ? 1 : -1));
    blit(c, ebene("knaeuel" + i, -32, -30, 36, 44, b => {
      const f = TEAMFARBE[i], p = ell(0, 0, 21);
      shape(b, p, shade(f, -0.12), OUT, 6);
      inside(b, p, () => { b.fillStyle = f; b.beginPath(); b.arc(4, -5, 21, 0, TAU); b.fill(); b.lineWidth = 3; for (const [w, col] of [[0.5, shade(f, 0.45)], [-0.9, shade(f, -0.35)]]) { b.save(); b.rotate(w); b.strokeStyle = col; for (const q of [6, 13, 20]) { b.beginPath(); b.ellipse(-12, 0, q + 6, 24, 0, -1.2, 1.2); b.stroke(); } b.restore(); } });
      shape(b, p, null, OUT, 5);
    })); c.restore();
  }
}
/** Wolles Lämmchen schläft auf dem Rücken und hüpft beim Tor im Schal des Schützen */
function laemmchen(c, { t, g, gi, calm }) {
  const x = 882, y = ruecken(x) + 6, wach = g < JUBEL, u = wach && !calm ? Math.abs(Math.sin(g * 5)) * clamp(JUBEL - g, 0, 1) : 0;
  c.fillStyle = "rgba(150,70,110,.32)"; c.beginPath(); c.ellipse(x, y + 1, 42 - u * 10, 7, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y - u * 34); c.scale(1.2 - u * 0.05, 1.2 + (wach ? u * 0.08 : Math.sin(t * 1.5) * 0.025));
  if (wach) { c.strokeStyle = OUT; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); for (const [a, d] of [[-14, -1], [-5, 1], [9, -1], [18, 1]]) { c.moveTo(a, -4); c.lineTo(a + d * u * 7, 7); } c.stroke(); }
  blit(c, ebene("kind", -44, -46, 50, 14, b => wolle(b, [[-14, -14, 15], [4, -20, 17], [22, -13, 15], [34, -14, 8], [4, -8, 16]], OUT, 4, "#ffffff", "#dcc4ee", "#ffe09a", 0.12)));
  c.save(); c.translate(-24, wach ? -24 : -13); c.rotate(wach ? Math.sin(g * 10) * 0.12 : -0.12);
  if (wach) shape(c, box(-6, 8, 26, 10, 5), TEAMFARBE[gi], OUT, 3.5);
  blit(c, ebene("kindkopf", -26, -26, 26, 20, b => { for (const d of [-1, 1]) shape(b, ell(d * 15, -3, 9, 5, d * 0.35), "#ffa9bd", OUT, 3.5); shape(b, ell(0, 0, 13, 13), "#ffc3cf", OUT, 4); wolle(b, [[-6, -12, 6], [6, -12, 6], [0, -15, 7]], OUT, 3, "#fff", "#e6d4f2"); shape(b, ell(0, 5, 3, 2), "#d94f7a", null); }));
  c.strokeStyle = OUT; c.lineWidth = 2.8; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 5.5, wach ? 0 : -3, 3.4, wach ? Math.PI + 0.2 : 0.2, wach ? TAU - 0.2 : Math.PI - 0.2); c.stroke(); }
  c.restore(); c.restore();
}
/** Drei Vögel auf dem Hinterteil: schauen dem Ball nach, ducken sich, fliegen beim Tor vor die Sonne (nie hinauf zum Wal) */
function voegel(c, { t, g, bx, by, calm }) {
  [[1166, "#ffd45c"], [1224, "#ff8fa8"], [1262, "#6fd3e8"]].forEach(([x, col], i) => {
    const y = ruecken(x) - 10, f = g < JUBEL && !calm ? smooth(Math.min(g, JUBEL - g) / 0.7) : 0, nah = clamp(1 - Math.hypot(bx - x, by - y) / 240, 0, 1), d = f > 0.05 ? (Math.cos(g * 2.4 + i * 2.1) > 0 ? 1 : -1) : bx > x ? 1 : -1;
    c.save(); c.translate(x + f * (190 - i * 14 + Math.sin(g * 2.4 + i * 2.1) * 90), y + f * (196 - y + (i - 1) * 42) + nah * 12 * (1 - f) + Math.max(0, Math.sin(t * 1.7 + i * 2)) ** 14 * -10); c.scale(d, 1);
    blit(c, ebene("vogel" + i, -40, -26, 38, 26, b => { shape(b, poly([[-14, 2], [-34, -6], [-30, 10]]), shade(col, -0.2), OUT, 3.5); shape(b, ell(0, 0, 20, 18), col, OUT, 4); shape(b, poly([[17, -6], [31, -1], [17, 5]]), "#ff9a3d", OUT, 3); shape(b, ell(9, -5, 3.6), OUT, null); }));
    if (f > 0.05) shape(c, poly([[-15, -3], [-13, Math.sin(g * 16 + i) * 22 - 6], [-1, 6]]), shade(col, 0.3), OUT, 3.5); else shape(c, ell(-5, 4, 9, 6, 0.4), shade(col, -0.16), null);
    c.restore();
  });
}
function kopf(c, z, hy) {
  const { t, g, bx, by, calm } = z, jubel = g < JUBEL - 0.2, lacht = jubel && g > 0.28;
  const look = calm ? 0 : clamp((bx - TX) / 620, -1, 1), hoch = calm ? 0 : clamp((by - TY - 40) / 330, -1, 1);
  const nah = clamp(1 - Math.hypot(bx - TX, by - TY) / 250, 0, 1), staunt = !lacht && (nah > 0.42 || jubel || by < -200);
  const kipp = lacht && !calm ? Math.sin(g * 6.5) * 0.09 : look * 0.06 + Math.sin(t * 0.9) * 0.012, x = TX + look * 12, y = TY - hy + hoch * 8 + Math.sin(t * 1.5 - 0.5) * 3;
  c.save(); c.translate(x, y); c.rotate(kipp);
  // Ohren stellen sich auf, wenn der Ball nah ist, und schlackern beim Lachen
  for (const d of [-1, 1]) { c.save(); c.translate(d * 92, -10); c.rotate(d * (0.42 - nah * 0.5 - (lacht ? 0.42 + (calm ? 0 : Math.sin(g * 11) * 0.16) : Math.max(0, Math.sin(t * 1.3 + d)) ** 18 * 0.3))); c.scale(d, 1); blit(c, ebene("ohr", -20, -44, 120, 44, ohr)); c.restore(); }
  blit(c, ebene("kopf", -205, -210, 205, 200, kopfbild));
  c.lineCap = "round"; c.strokeStyle = OUT;
  const lid = !calm && !jubel && Math.sin(t * 0.7) > 0.993;
  for (const d of [-1, 1]) {
    const ex = d * 45, ey = -14;
    if (lacht) { c.lineWidth = 10; c.beginPath(); c.moveTo(ex - 27, ey + 9); c.quadraticCurveTo(ex, ey - 37, ex + 27, ey + 9); c.stroke(); continue; }
    if (lid) { c.lineWidth = 8; c.beginPath(); c.arc(ex, ey - 4, 28, 0.35, Math.PI - 0.35); c.stroke(); continue; }
    const gr = 1 + (staunt ? 0.1 : 0), rx = 34 * gr, ry = 38 * gr, dx = bx - x - ex, dy = by - y - ey, n = Math.hypot(dx, dy) + 70, p = ell(ex, ey, rx, ry), px = ex + dx / n * 17, py = ey + dy / n * 19;
    shape(c, p, "#fffdf6", OUT, 7); shape(c, ell(px, py, 19, 22), "#2a1b57", null); shape(c, ell(px, py + 8, 12, 9), "#6d59c9", null); shape(c, ell(px + 7, py - 9, 7), "#fff", null); shape(c, ell(px - 6, py + 8, 3.4), "#fff", null);
    const zu = staunt ? 0 : 0.2 * (1 - nah); if (zu > 0.03) { const w = Math.acos(1 - 2 * zu); c.fillStyle = FACE; c.lineWidth = 7; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, -Math.PI / 2 - w, -Math.PI / 2 + w); c.closePath(); c.fill(); c.stroke(); }
  }
  // Maul: kaut gemütlich, staunt mit rundem Mund, lacht beim Tor aus vollem Hals
  if (lacht) { const o = calm ? 1 : 0.86 + 0.14 * Math.sin(g * 9), p = q => { q.moveTo(-44, 62); q.quadraticCurveTo(0, 74, 44, 62); q.bezierCurveTo(46, 62 + 74 * o, -46, 62 + 74 * o, -44, 62); q.closePath(); }; shape(c, p, "#7d2450", OUT, 7); inside(c, p, () => { shape(c, ell(0, 70 + 46 * o, 27, 18), "#ff8fa8", null); shape(c, box(-17, 62, 34, 17, 5), "#fffdf6", OUT, 4); }); c.lineWidth = 7; c.beginPath(); p(c); c.stroke(); }
  else if (staunt) shape(c, ell(0, 86, 14, 17), "#7d2450", OUT, 6);
  else { const k = calm ? 0 : Math.sin(t * 3.2) * 5; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 62); c.lineTo(0, 70); c.moveTo(-26, 70); c.quadraticCurveTo(-13 + k, 85, k * 0.4, 72); c.quadraticCurveTo(13 + k, 85, 26, 70); c.stroke(); }
  c.save(); c.translate(0, 134); c.rotate(lacht && !calm ? Math.sin(g * 14) * 0.5 * (1 - g / JUBEL) : -kipp * 1.6); blit(c, ebene("glocke", -40, -14, 40, 66, b => { shape(b, ell(0, 46, 8), "#a8621f", OUT, 4); shape(b, q => { q.moveTo(-30, 44); q.quadraticCurveTo(-20, 34, -20, 18); q.bezierCurveTo(-20, -6, 20, -6, 20, 18); q.quadraticCurveTo(20, 34, 30, 44); q.closePath(); }, "#ffc83f", OUT, 5); shape(b, ell(8, 16, 4.5, 11), "#fff3b8", null); })); c.restore();
  c.restore();
}
const ohr = b => { shape(b, q => { q.moveTo(0, -20); q.bezierCurveTo(40, -46, 98, -30, 106, 4); q.bezierCurveTo(84, 36, 30, 32, 0, 20); q.closePath(); }, FACE, OUT, 6); shape(b, q => { q.moveTo(20, -8); q.bezierCurveTo(44, -24, 80, -14, 88, 4); q.bezierCurveTo(68, 18, 40, 16, 20, 8); q.closePath(); }, "#ffa9bd", null); };
function kopfbild(b) {
  // Brustwolle und Halsband
  wolle(b, [[-88, 118, 34], [88, 118, 34], [-54, 142, 36], [54, 142, 36], [0, 152, 38]], OUT, 6, ...WOLLE);
  shape(b, q => { q.moveTo(-84, 92); q.quadraticCurveTo(0, 156, 84, 92); q.lineTo(92, 120); q.quadraticCurveTo(0, 188, -92, 120); q.closePath(); }, "#ff5f82", OUT, 6);
  const p = q => { q.moveTo(-104, -50); q.bezierCurveTo(-112, 20, -84, 60, -66, 92); q.bezierCurveTo(-44, 142, 44, 142, 66, 92); q.bezierCurveTo(84, 60, 112, 20, 104, -50); q.bezierCurveTo(96, -120, -96, -120, -104, -50); q.closePath(); };
  shape(b, p, FACE, OUT, 7);
  inside(b, p, () => {
    b.fillStyle = FACE2; b.beginPath(); b.rect(-140, -140, 280, 300); b.ellipse(20, -4, 104, 132, 0, 0, TAU); b.fill("evenodd");
    b.fillStyle = "#ffc58f"; b.beginPath(); b.rect(-140, -140, 280, 300); b.save(); b.translate(-7, 3); p(b); b.restore(); b.fill("evenodd");   // Sonnensaum an der Wange
    b.fillStyle = "#c4adea"; b.beginPath(); b.ellipse(0, 86, 66, 52, 0, 0, TAU); b.fill(); b.fillStyle = "#e6d8f9"; b.beginPath(); b.ellipse(6, 79, 56, 42, 0, 0, TAU); b.fill();
    b.fillStyle = "rgba(255,126,164,.66)"; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(d * 78, 38, 17, 12, 0, 0, TAU); b.fill(); }
  });
  shape(b, p, null, OUT, 7);
  shape(b, q => { q.moveTo(-17, 44); q.quadraticCurveTo(0, 36, 17, 44); q.quadraticCurveTo(12, 60, 0, 62); q.quadraticCurveTo(-12, 60, -17, 44); q.closePath(); }, "#ff8fa8", OUT, 5);
  // Goldene Schneckenhörner, rechts heller als links
  for (const d of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = -2.5 + u * 7.4, r = 58 * (1 - u * 0.78); pts.push([d * (118 + Math.cos(a) * r * 0.98), -58 + Math.sin(a) * r, 23 * (1 - u * 0.62)]); }
    const kugeln = (m, col, dx = 0, dy = 0, f = 1) => { b.fillStyle = col; for (const [x, y, r] of pts) { b.beginPath(); b.arc(x + r * dx, y + r * dy, r * f + m, 0, TAU); b.fill(); } };
    kugeln(6, OUT); kugeln(0, d > 0 ? "#e8952f" : "#cf7a3a"); kugeln(0, d > 0 ? "#ffc545" : "#f0a53c", 0.12, -0.14, 0.8); kugeln(0, "#fff0ae", 0.42, -0.42, 0.2);
    b.strokeStyle = "rgba(120,56,48,.55)"; b.lineWidth = 4; for (let i = 5; i < 56; i += 6) { const [x, y, r] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; b.beginPath(); b.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); b.lineTo(x - Math.cos(a) * r * 0.9, y - Math.sin(a) * r * 0.9); b.stroke(); }
  }
  wolle(b, [[26, -152, 38], [-30, -146, 34], [68, -116, 33], [-66, -114, 34], [0, -122, 42], [34, -96, 29], [-34, -96, 30], [0, -86, 27]], OUT, 6, "#fffaf0", "#f0c8b0");
}
function hufe(c, { t, g, calm }) {
  const huf = b => { shape(b, q => { q.moveTo(-32, 24); q.quadraticCurveTo(-34, -8, 0, -9); q.quadraticCurveTo(34, -8, 32, 24); q.quadraticCurveTo(0, 32, -32, 24); q.closePath(); }, FACE2, OUT, 6); b.strokeStyle = OUT; b.lineWidth = 5; b.beginPath(); b.moveTo(0, 26); b.lineTo(0, 6); b.stroke(); b.fillStyle = "rgba(255,206,150,.7)"; b.beginPath(); b.ellipse(19, 5, 7, 5, 0.6, 0, TAU); b.fill(); };
  const l = ebene("huf", -62, -68, 62, 40, b => { wolle(b, [[22, -26, 27], [-24, -24, 26], [0, -34, 26], [0, -14, 28]], OUT, 6, ...WOLLE); huf(b); }), hinten = ebene("huf2", -44, -16, 44, 40, huf);
  // Hufe bleiben auf der Wolkenkante; im Jubel klopfen sie abwechselnd, sonst wippt ab und zu einer
  const froh = g < JUBEL && g > HOCH && !calm; [284, 486, 1040].forEach((x, i) => blit(c, i > 1 ? hinten : l, x, FT - (i > 1 ? 32 : 26) - (froh ? Math.max(0, Math.sin(g * 11 + i * Math.PI)) * 12 : i === 1 && !calm ? Math.max(0, Math.sin(t * 1.1)) ** 14 * 12 : 0)));
}

// ---------- Torjubel: Der Regenbogen spannt sich vom Tor des Schützen auf, dann hüpfen Schäfchen zum Zählen darüber ----------
/** Fertiger Bogen: durchscheinend, innen und zu den Enden weich */
const bogenbild = (ry, b1) => ebene("bogen" + Math.round(ry), M - 830, FT - ry - 30, M + 830, FT + 6, b => {
  b.lineCap = "butt"; b.lineWidth = b1 + 1;
  ["#ff7088", "#ffa564", "#ffdf74", "#7fdba4", "#69baf2", "#9b88ee"].forEach((col, i) => { b.globalAlpha = [0.92, 0.9, 0.86, 0.72, 0.5, 0.26][i]; b.strokeStyle = col; b.beginPath(); b.ellipse(M, FT, 800 - i * b1, ry - i * b1, 0, Math.PI, TAU); b.stroke(); });
  b.globalAlpha = 0.9; b.strokeStyle = "#fff3cf"; b.lineWidth = 5; b.beginPath(); b.ellipse(M, FT, 800 + b1 / 2, ry + b1 / 2, 0, Math.PI, TAU); b.stroke();
  b.globalAlpha = 1; b.globalCompositeOperation = "destination-out"; b.fillStyle = lin(b, FT - 150, FT - 20, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.8)"]]); b.fillRect(M - 840, FT - 150, 1680, 160);
});
function torbogen(c, { g, gi, calm, top }) {
  // In flachen Fenstern reicht die Anzeige tiefer als FT, dann bleibt ein niedriger Bogen, den man neben ihr sieht
  const ry = clamp(FT - top - 10, 60, 500), b1 = Math.min(23, ry / 14), bild = bogenbild(ry, b1); if (g >= JUBEL) return;   // Bild liegt schon vor dem ersten Tor bereit
  const k = calm ? 1 : smooth((g - 0.4) / 1.1), aus = clamp((JUBEL - g) / 0.6, 0, 1) * (calm ? clamp(g * 2, 0, 1) : 1); if (k <= 0) return;
  const a0 = gi ? TAU : Math.PI, a1 = a0 + (gi ? -Math.PI : Math.PI) * k;
  c.save(); c.globalAlpha = 0.86 * aus;
  c.save(); if (k < 1) { c.beginPath(); c.moveTo(M, FT); for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; c.lineTo(M + Math.cos(a) * 1200, FT + Math.sin(a) * 1.5 * ry); } c.clip(); } blit(c, bild); c.restore();
  c.restore();
  // Jubelschafe: klein, blass, ohne dicke Kontur, damit nur die Lämmer mit Tuch nach Spielobjekt aussehen
  for (let i = 0; i < 5; i++) {
    const u = calm ? 0.26 + i * 0.12 : (g - 1.4 - i * 0.22) / 1.7; if (u <= 0 || u >= 1) continue;
    const a = gi ? TAU - u * Math.PI : Math.PI + u * Math.PI, h = calm ? 0 : Math.abs(Math.sin(u * 14)) * 30;
    c.save(); c.globalAlpha = aus; c.translate(M + Math.cos(a) * 806, FT + Math.sin(a) * (ry + 8) - 18 - h); c.rotate((a - 1.5 * Math.PI) * 0.6); if (gi) c.scale(-1, 1);
    blit(c, ebene("zaehl", -44, -34, 50, 30, b => { b.strokeStyle = "#8f7cc4"; b.lineWidth = 6; b.lineCap = "round"; b.beginPath(); for (const x of [-17, -7, 8, 18]) { b.moveTo(x, 8); b.lineTo(x + (x < 0 ? -5 : 5), 22); } b.stroke(); wolle(b, [[-20, -4, 15], [-6, -13, 16], [11, -11, 15], [20, 0, 13], [-4, 3, 15]], "#b7a5de", 2, "#fff8f6", "#d9caf2"); shape(b, ell(31, -9, 11, 10), "#a08bd0", null); shape(b, ell(34, -11, 2.2), "#fff", null); })); c.restore();
  }
}
// ---------- Lämmer mit Sprungtuch ----------
const DECK = 44, HALB = 92;                           // Tuch über der Mitte, halbe Tuchbreite
const flocke = () => ebene("flocke", -14, -12, 14, 12, b => wolle(b, [[-5, 2, 6], [5, 1, 6], [0, -3, 6]], "rgba(40,40,110,.55)", 2, "#fff", "#cfe0ff", "#fff"));
/** Das Tuch liegt auf q.y (Rücken der Wolke) und ist so breit wie sie trägt; jubelt: Schütze, dessen Tor gefeiert wird, sonst -1 */
function lamm(c, o, q, t, { bx, jubelt, huepft, calm }) {
  const z = o.z || { auf: 0, tief: 0, nach: 1, kraft: 0 }, i = q.x > W / 2 + 1 ? 1 : 0, mama = o.w > 260, kx = o.w / (2 * HALB + 20), k = Math.min(kx, 1.15), y = q.y + DECK * k, ruhe = calm ? 0 : 1, wer = q.x / 300;
  const e = z.tief || z.nach >= 1 ? 9 : z.nach, hops = huepft ? Math.abs(Math.sin(t * 6 + i * 0.8)) : 0;
  const d = z.tief ? z.tief / k : e < 1 ? -26 * z.kraft * Math.sin(e * 17) * Math.exp(-e * 5) * ruhe : 0, dr = clamp(d / 62, -0.5, 1), froh = jubelt >= 0 || e < 0.9, wach = Math.max(z.auf, froh ? 1 : 0);
  const nah = 1 + (q.y - 480) / 260 - hops * 0.2; c.save(); c.translate(q.x, G + 3); c.scale(kx * nah, nah); c.globalAlpha = clamp(0.42 * nah, 0, 0.6); blit(c, ebene("lschatten", -140, -20, 140, 20, b => glow(b, 0, 0, 136, "24,10,84", 1, 0.13))); c.restore();
  if (e < 0.7) { const u = e / 0.7; c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 8 * (1 - u) + 1; c.beginPath(); c.ellipse(q.x, q.y, (90 + eo(u) * 70) * kx, (20 + eo(u) * 24) * k, 0, 0, TAU); c.stroke(); }
  if (e < 0.9 && !calm) for (let n = 0; n < 7; n++) { const u = e / 0.9, w = Math.PI * (1.08 + n * 0.14), r = 60 + eo(u) * (70 + (n % 3) * 26); c.globalAlpha = 1 - u * u; blit(c, flocke(), q.x + Math.cos(w) * r * 1.3 * kx, y + (Math.sin(w) * r + u * u * 90) * k); c.globalAlpha = 1; }
  // Ankündigung: Der Ball landet gleich, zwei Pfeile wandern über dem Tuch nach oben
  if (z.auf > 0.04 && !z.tief && e > 1) for (const n of [0, 1]) { const u = (t * 0.7 * ruhe + n / 2 + 0.2) % 1, w = smooth(Math.min(z.auf * 1.8, u * 6, (1 - u) * 6)); if (w < 0.3) continue; c.save(); c.translate(q.x, q.y - 64 * k - u * 92); c.scale(w, w); blit(c, ebene("pfeil", -36, -30, 36, 20, b => { for (const [lw, col] of [[18, INK], [9, "#ffe14d"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); b.moveTo(-22, 6); b.lineTo(0, -13); b.lineTo(22, 6); b.stroke(); } })); c.restore(); }
  c.save(); c.translate(q.x, y + Math.max(0, z.tief) * 0.2 - hops * 26); c.rotate(huepft ? Math.sin(t * 6 + i * 0.8) * 0.05 : 0); c.scale(kx * (1 + dr * 0.1), k * (1 - dr * 0.2));
  const wipp = Math.sin(t * 3 + wer) * ruhe, p = { d, dx: clamp((bx - q.x) / kx, -60, 60), wach, lade: z.auf, froh, dr, i, gang: huepft ? Math.sin(t * 12) * 0.75 : 0, wipp, schal: jubelt, eng: k / kx, mama };
  if (wach > 0.02 || Math.abs(d) > 0.6) lammbild(c, p);
  else { c.scale(1 - wipp * 0.006, 1 + wipp * 0.02); blit(c, ebene("ruhe" + i + mama, -160, -96, 160, 72, b => lammbild(b, { ...p, d: 0, wach: 0, lade: 0, wipp: 0 }))); }   // schläft: ein fertiges Bild, das leise wippt
  c.restore();
}
function lammbild(c, { d, dx, wach, lade, froh, dr, i, gang, wipp, schal, eng, mama }) {
  for (const [x, q] of [[-52, 1], [-24, -1], [30, 1], [56, -1]]) { c.save(); c.translate(x, 28); c.rotate(gang * q + dr * 0.7 * Math.sign(x)); blit(c, ebene("bein", -12, -4, 12, 36, b => shape(b, box(-7, 0, 14, 28, 6), "#4a3a86", INK, 4.5))); c.restore(); }
  blit(c, ebene("lamm", -128, -60, 128, 56, b => {
    const l = [[-34, -14, 36], [36, -14, 36], [0, -18, 36], [78, 0, 28], [-78, 0, 28], [46, 14, 28], [-46, 14, 28], [0, 15, 32]]; wolle(b, l, INK, 5, "#d9ddf8", "#8f9fe0", "#f0d08e", 0.12);
    // kühler Bauch und fliederfarbene Schattenseite, damit der weiße Rand der Spieler davor steht
    inside(b, () => { for (const [x, y, r] of l) { b.moveTo(x + r, y); b.arc(x, y, r, 0, TAU); } }, () => { b.fillStyle = lin(b, 2, 50, [[0, "rgba(78,78,186,0)"], [1, "rgba(78,78,186,.62)"]]); b.fillRect(-130, -60, 260, 120); b.fillStyle = linX(b, -118, -20, [[0, "rgba(134,96,200,.42)"], [1, "rgba(134,96,200,0)"]]); b.fillRect(-130, -60, 260, 120); });
  }));
  tuch(c, d, dx, wach, wipp, lade);
  if (schal >= 0) { const s = i ? -1 : 1; shape(c, poly([[s * 92, 12], [s * 78, 40 + gang * 8], [s * 98, 42 + gang * 8], [s * 108, 14]]), shade(TEAMFARBE[schal], -0.15), INK, 4); shape(c, ell(s * 106, 8, 26, 11, s * 0.2), TEAMFARBE[schal], INK, 4); }   // Schal des Schützen
  lammkopf(c, i ? -1 : 1, wach, froh, dr, eng, mama);
}
/** Trampolin auf dem Rücken, leicht von oben gesehen: Federn spannen das Tuch in den Polsterring; es wölbt sich dem Ball entgegen und drückt an der Trefferstelle durch */
function tuch(c, d, dx, wach, wipp, lade) {
  const N = 12, bogen = (rx, ry, weich) => { // geschlossener Ring aus Punkten; weich = gibt voll nach, sonst nur der weiche Ring
    const hin = [], vor = []; for (let n = 0; n <= N; n++) { const u = -Math.cos(n / N * Math.PI), x = u * rx, q = 1 - u * u, h = Math.sqrt(q) * ry, w = weich ? (d * 0.4 - 9 * wach - 3 * wipp) * (0.35 + q * 0.65) + d * 0.45 * Math.exp(-(((x - dx) / 36) ** 2)) : d * 0.24 * q; hin.push([x, -44 - h + w * (weich ? 1 : 0.8)]); vor.unshift([x, -44 + h + w]); } return [...hin, ...vor.slice(1, -1)]; };
  const zug = p => { c.beginPath(); p.forEach(([x, y], n) => c[n ? "lineTo" : "moveTo"](x, y)); c.closePath(); }, ring = bogen(HALB, 26), matte = bogen(62, 11.5, true), my = matte[N / 2][1] / 2 + matte[N * 1.5][1] / 2;
  c.lineJoin = "round"; c.lineCap = "round"; zug(ring); c.fillStyle = "#33429e"; c.fill();
  c.save(); c.clip(); c.lineWidth = 5; c.strokeStyle = "#ffe9b8"; c.beginPath(); for (let n = 1; n < 2 * N; n += 2) { c.moveTo(...ring[n]); c.lineTo(...matte[n]); } c.stroke();
  zug(matte); c.fillStyle = lade > 0.5 ? "#25d3d0" : "#17bcc4"; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  // Aufgedruckter Pfeil: sagt auch im Ruhezustand „hier geht es nach oben“
  const pf = () => { c.beginPath(); c.moveTo(-26, my + 7); c.lineTo(0, my - 6); c.lineTo(26, my + 7); c.stroke(); }; c.lineWidth = 14; c.strokeStyle = "#0b5a78"; pf(); c.lineWidth = 7; c.strokeStyle = lade > 0.5 ? "#ffe14d" : "#fffbe0"; pf(); c.restore();
  zug(ring); c.lineWidth = 20; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = "#fff6e6"; c.stroke(); c.lineCap = "butt"; c.setLineDash([26, 26]); c.strokeStyle = "#ff3f74"; c.stroke(); c.setLineDash([]);   // Polsterring
}
function lammkopf(c, d, auf, froh, dr, eng, mama) {
  c.save(); c.translate(d * 104, -2 + dr * 10); c.scale(d * eng, 1); c.rotate(auf * -0.16 + dr * 0.2);
  for (const e of [-1, 1]) { c.save(); c.translate(e * 24, -4); c.rotate(e * (0.5 - auf * 0.8)); shape(c, ell(e * 11, 0, 14, 8), "#ffa9bd", INK, 4); c.restore(); }
  blit(c, ebene("lammkopf", -36, -48, 36, 36, b => { shape(b, ell(0, 0, 27, 29), "#f0adc0", INK, 5); wolle(b, [[11, -27, 11], [-11, -27, 11], [0, -31, 12]], INK, 4, "#e2e5fb", "#b4c4f0", "#f0d08e"); shape(b, ell(0, 9, 5, 3.5), "#d94f7a", null); b.fillStyle = "rgba(255,110,150,.5)"; for (const e of [-1, 1]) { b.beginPath(); b.arc(e * 17, 8, 5, 0, TAU); b.fill(); } }));
  c.strokeStyle = INK; c.lineWidth = 4; for (const e of [-1, 1]) if (froh || auf < 0.3) { c.beginPath(); c.arc(e * 11, froh ? 0 : -5, 6, froh ? Math.PI + 0.2 : 0.3, froh ? TAU - 0.2 : Math.PI - 0.3); c.stroke(); } else { shape(c, ell(e * 11, -3, 6, 7), INK, null); shape(c, ell(e * 11 + 2, -6, 2.2), "#fff", null); }
  if (froh) shape(c, ell(0, 18, 6, 6), "#a8325c", INK, 3); else { c.beginPath(); c.lineWidth = 3.5; c.arc(0, 14, 5, 0.3, Math.PI - 0.3); c.stroke(); }
  if (mama) { for (const e of [-1, 1]) shape(c, poly([[-14, -36], [-14 + e * 20, -48], [-14 + e * 20, -26]]), "#ffc83f", INK, 4); shape(c, ell(-14, -37, 6), "#ffe27a", INK, 3.5); }   // Schleife für Mama Schaf
  c.restore();
}

/** Der Ballon im Spiel: Hülle genau auf dem Kreis, an dem der Ball abprallt. Steigt klein und blass vor Wolles Wolkenkante auf, Pfeile zeigen seinen Weg */
function spielballon(c, o, q, t, calm) {
  const z = o.z || {}, fest = z.ph === 2, karte = !z.ph; if (karte && t) return;
  const nah = z.ph === 1 ? z.k : z.ph === 3 ? 1 - z.k : 1, ruck = z.ruck || 0, x = q.x, y = karte ? o.hoehe : q.y, k = o.r / 112 * (0.45 + 0.55 * eo(nah));
  if (z.ph === 1) for (const n of [0, 1, 2]) { const an = calm ? 0.8 : clamp(1.4 - Math.abs(((t * 1.4) % 1) * 4 - n - 0.5), 0.25, 1); c.save(); c.globalAlpha = an * Math.min(1, z.k * 4); c.translate(x + z.dir * (o.r + 34 + n * 34), y); c.scale(z.dir, 1); blit(c, ebene("weg", -20, -24, 24, 24, b => { for (const [lw, col] of [[15, INK], [7, "#ffe14d"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); b.moveTo(-6, -13); b.lineTo(8, 0); b.lineTo(-6, 13); b.stroke(); } })); c.restore(); }
  c.save(); c.globalAlpha = fest || karte ? 1 : 0.25 + 0.6 * nah; c.translate(x + (z.rx || 0) * ruck * 12, y + (z.ph === 1 ? 70 : -60) * (1 - nah) + (z.ry || 0) * ruck * 12);
  if (ruck > 0) { const a = Math.atan2(z.ry, z.rx); c.rotate(a); c.scale(1 - ruck * 0.16, 1 + ruck * 0.1); c.rotate(-a); }
  c.rotate(calm ? 0 : Math.sin(t * 1.1) * 0.03 + (z.rx || 0) * ruck * Math.sin(ruck * 12) * 0.14); c.scale(k, k); c.translate(0, 34);
  ballon(c, "spiel", SPIELBALLON, t, ruck > 0.3 || (t * 0.4) % 1 < 0.25 ? 0.8 : 0, ruck > 0.05); c.restore();
  if (ruck > 0.4) { const u = (1 - ruck) / 0.6, px = x - z.rx * o.r, py = y - z.ry * o.r; c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 6; c.beginPath(); for (let n = -1; n < 2; n++) { const a = Math.atan2(-z.ry, -z.rx) + n * 0.7; c.moveTo(px + Math.cos(a) * (10 + u * 20), py + Math.sin(a) * (10 + u * 20)); c.lineTo(px + Math.cos(a) * (22 + u * 36), py + Math.sin(a) * (22 + u * 36)); } c.stroke(); }
}

/** Himmel, Sonne, ferne Wolkentürme und Boden: einmal gemalt. */
function kulisse(b, R, L) {
  const w = R.x1 - R.x0, sx = 1545, sy = 204;
  b.fillStyle = lin(b, Math.max(R.y0, -320), FT, [[0, "#2b56c9"], [0.36, "#5a86ee"], [0.6, "#a9a6f4"], [0.8, "#ffbccb"], [1, "#ffdf9f"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, FT - R.y0); b.clip(); glow(b, sx, sy, 860, "255,214,140", 0.9);
  b.fillStyle = "rgba(255,240,200,.15)"; for (let i = 0; i < 8; i++) { const a = Math.PI + 0.1 + i * 0.4; b.beginPath(); b.moveTo(sx, sy); b.lineTo(sx + Math.cos(a) * 1900, sy + Math.sin(a) * 1900); b.lineTo(sx + Math.cos(a + 0.17) * 1900, sy + Math.sin(a + 0.17) * 1900); b.fill(); }
  // goldener Kern mit zwei weichen Höfen, unten taucht er in die Wolken
  glow(b, sx, sy, 260, "255,236,160", 0.95); for (const [q, a] of [[138, 0.28], [108, 0.4]]) { b.fillStyle = `rgba(255,226,130,${a})`; b.beginPath(); b.arc(sx, sy, q, 0, TAU); b.fill(); }
  b.fillStyle = lin(b, sy - 80, sy + 80, [[0, "#fff3b0"], [1, "#ffb93e"]]); b.beginPath(); b.arc(sx, sy, 80, 0, TAU); b.fill(); b.restore();
  const r = rng(11); // ferne Wolkentürme im Dunst
  for (const [x, h, br, hell, tief] of [[130, 150, 190, "#e6d3f2", "#c4b2e6"], [1370, 70, 130, "#ffe0d6", "#efbfcb"], [1720, 130, 130, "#ffe2d0", "#f0c0c6"]]) { const l = []; for (let i = 0; i < 18; i++) { const u = r(0, 1), d = r(-1, 1) * br * (1 - u * 0.72); l.push([x + d, 260 - u * h, r(30, 50) * (1.15 - u * 0.3)]); } l.sort((p, q) => p[1] - q[1]); wolle(b, l, null, 0, hell, tief, "#ffe6c0", 0.08); }
  for (let x = -1500; x < 3000; x += 1500) { b.save(); b.translate(x, 0); b.beginPath(); b.rect(0, 150, 1500, FT - 150); b.clip(); reihe(b, 1500, 262, 30, 62, 5, "#f6d3e0", "#dcaed2", "#fff0cc", "#cda2d6"); b.restore(); }
  boden(b, R, L);
  if (R.y1 < 860) inside(b, box(R.x0, G + 6, R.x1 - R.x0, 400, 0), () => { for (const d of [-1, 1]) wolle(b, [[M + d * 1180, 720, 110], [M + d * 990, 706, 92], [M + d * 868, 728, 62], [M + d * 790, 748, 46], [M + d * 930, 764, 60]], OUT, 5, "#8263c8", "#46308e", d > 0 ? "#ffd08c" : "#f5b2dc", 0.1); });   // Wolken in den vorderen Ecken, nicht unter den Tasten am Handy
}

// ---------- Arena ----------
let lage = { bx: 0, jubelt: -1, calm: true };         // je Bild neu von mid oder lite, obs liest sie
/**
 * Maße und Stand fürs Bild, x in Kulissenmaßen: Zeit t (steht bei „Weniger Bewegung“), Ball, g und gi des Tors, k = Größe
 * der Figur: Am Handy ist der Himmel niedrig, dann wird Wolle kleiner und bleibt unter und neben der Anzeige
 */
function neueLage(s, dx) {
  const calm = !!(s.calm || s.still), g = s.still ? 99 : s.goalT, b = s.view?.b || s.st?.b, oben = s.top === undefined || s.warm ? s.y0 + 110 : s.top - 88, top = s.top ?? oben + 90, k = clamp(Math.min((FT - oben - 4) / 396, (FT - top + 8) / 315), 0.55, 1), auf = x => AX + (x - dx - AX) / k;
  const x0 = s.x0 - dx, x1 = s.x1 - dx, fest = g < JUBEL && s.st?.ph === "goal";
  lage = { dx, t: calm ? 2 : s.t, g, gi: s.goalI, st: s.st, calm, oben, top, k, x0, x1, bx: b ? auf(b.x) : M, by: b ? FT + (b.y - FT) / k : 300, ballX: b?.x ?? W / 2, jubelt: fest ? s.goalI : -1, huepft: fest && !calm && !s.wdh, hoch: g < JUBEL && !calm ? Math.sin(clamp(g / JUBEL, 0, 1) * Math.PI) : 0 };
  return lage;
}
/** Wolle mit allem, was auf ihr sitzt, davor die Wolkenkante und ihre Hufe */
function figur(c, z) {
  const gross = f => { c.save(); c.translate(AX, FT); c.scale(z.k, z.k); c.translate(-AX, -FT); f(c, z); c.restore(); };
  gross(schaf); blit(c, ebene("saum", -430, FT - 45, W0 + 430, FT + 40, wolkenkante)); gross(hufe);
}

export default ({ fieldLines, front }) => ({
  bg(b, R) {
    b.save(); b.lineJoin = b.lineCap = "round"; const dx = mittig(b), ohne = f => { b.save(); b.translate(-dx, 0); f(); b.restore(); };
    kulisse(b, { ...R, x0: R.x0 - dx, x1: R.x1 - dx }, { fieldLines: (_, col) => ohne(() => fieldLines(b, col, R)), front: () => ohne(() => front(b, R, "", "#24175e", "", true)) });
    b.restore();
  },
  mid(c, s) {
    c.lineJoin = c.lineCap = "round"; const z = neueLage(s, mittig(c)), { t, x0, x1 } = z;
    [[330, -196, 0.8], [1030, -150, 0.5], [1480, -216, 0.9]].forEach(([x, y, k], i) => blit(c, ebene("hoch" + i, -130 * k, -90 * k, 130 * k, 16 * k, b => hochwolke(b, k)), x0 - 130 + (((x - t * 6 - x0) % 2300) + 2300) % 2300, y));
    torbogen(c, z); inside(c, box(x0, -900, x1 - x0, 900 + FT, 0), () => ballons(c, z));   // Körbe nie vor dem Feld
    tile(c, ebene("reihe", 0, 210, 1300, FT + 4, b => reihe(b, 1300, 306, 26, 48, 23, "#c9aeea", "#9c84d6", "#ffe0c0", "#937ace")), t * 18, x0, x1);
    tuerme(c); if (!s.still || s.st) figur(c, z);   // Grafik „Schnell“: Himmel und Wolken stehen im Hintergrund, Wolle lebt in lite
  },
  lite(c, s) { c.lineJoin = c.lineCap = "round"; figur(c, neueLage(s, mittig(c))); },
  obs(c, o, q, t, el, s) {
    const karte = !el && !t;   // Vorschau des Layouts im Menü
    if (o.t === "wolkenreich-wolke") lamm(c, o, q, s.calm ? 2 : t, { bx: lage.ballX, jubelt: karte ? -1 : lage.jubelt, huepft: !karte && lage.huepft, calm: s.calm });
    else if (o.t === "wolkenreich-ballon") spielballon(c, o, q, karte ? 0 : t, s.calm);
    else return false;
    return true;
  },
});
