// Tiefsee: Ganz unten ist es Nacht, und ein kugelrunder Laternenfisch ist das Flutlicht. Seine Lampe folgt dem Ball und
// wirft einen Lichtkegel auf den Sand. Beim Tor läuft eine Leuchtwelle in Teamfarbe durch den Pflanzensaum, dann färbt
// sich die Lampe, dann stellt sich ein Schwarm Leuchtfische als Pokal auf. Reine Zeichnung.
//   bg, mid, lite, obs, air   wie in arena-plus.js und arena-welten.js. Fisch, Tauchboot, Publikum und Schwarm schauen
//                             zu und fehlen deshalb im ruhenden Hintergrund (s.still ohne Spielstand): lite zeichnet sie live
import { W, W0, G, GOAL_W, COL } from "../../content/config.js";
import { geyserState } from "../../content/layouts.js";
import { INK, TAU, shade } from "./paint.js";
import { blit, box, clamp, ell, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu } from "./layers.js";

const FT = 330, VY = G - (G - FT) / 0.18;           // hintere Feldkante, Fluchtpunkt (wie render.js)
const JUBEL = 3.4;                                  // so lange feiert die Kulisse (wie arena-plus.js)
const TEAM = [COL.p1, COL.p2], RGB = ["255,107,26", "34,211,238"];
const NACHT = "#0b0d2b", LAMPE = "255,232,150";
let schnell = false;                                // Grafik „Schnell“: kleinere Lichtflecke, kein ziehender Schwarm
let M = W / 2;                                      // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };
const wx = x => x * W / W0;                         // Ort bei normaler Feldbreite → Ort jetzt
const kAt = y => (y - VY) / (G - VY);
const at = (x, y) => M + (x - M) * kAt(y);          // x in der Bodenebene auf Bildhöhe y
const rgbOf = col => [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)).join(",");
/** Pfad erst dick in der Konturfarbe, dann dünner in der Farbe nachziehen */
function strang(c, path, col, lw, line = NACHT, rand = 4) {
  c.lineCap = c.lineJoin = "round"; c.beginPath(); path(c);
  c.strokeStyle = line; c.lineWidth = lw + rand * 2; c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.stroke();
}
/** Lichtfleck aus dem Speicher: ein Verlauf je Farbe, je Bild nur kopiert */
function licht(c, x, y, r, rgb, a, sy = 1) {
  if (a <= 0.01) return; if (schnell) r *= 0.62;
  const l = layer("ts-licht" + rgb, -64, -64, 64, 64, b => {
    const g = b.createRadialGradient(0, 0, 0, 0, 0, 64); for (const [o, k] of [[0, 1], [0.25, 0.62], [0.5, 0.28], [0.75, 0.08], [1, 0]]) g.addColorStop(o, `rgba(${rgb},${k})`);
    b.fillStyle = g; b.fillRect(-64, -64, 128, 128);
  });
  c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.scale(r / 64, r / 64 * sy); blit(c, l); c.restore();
}

// ---------- Blick und Ablauf ----------
/** Lampe und Laune ziehen dem Spiel weich hinterher */
const folge = { t: -1, x: 0, staun: 0 };
function schau(s) {
  const b = (!s.still && s.view && s.view.b) || { x: M + wx(90), y: 440 }, dt = s.t - folge.t, neu = s.still || dt < 0 || dt > 0.5;
  const gefahr = !s.still && s.view && s.view.ph === "play" && s.goalT >= JUBEL && Math.min(b.x, W - b.x) < GOAL_W + wx(210);
  const zieh = (von, zu, tempo) => (neu ? zu : von + (zu - von) * (1 - Math.exp(-dt * tempo)));
  const x = zieh(folge.x, b.x, s.calm ? 2 : 12), staun = zieh(folge.staun, gefahr ? 1 : 0, 8);
  if (!s.still) Object.assign(folge, { t: s.t, x, staun });
  return { b, x, staun };
}
/** Torjubel in Stufen, jede 0..1: Welle im Saum, Farbe an Lampe und Leuchtpunkten, Pokal; am Ende klingt alles zusammen aus.
 *  ball: Lichtkegel zum Ball, erlischt, bevor die Lampe die Farbe wechselt */
function jubel(s) {
  const g = s.goalT, ab = smooth((JUBEL - g) / 0.5);
  if (g >= JUBEL) return { ab: 0, welle: 0, farbe: 0, ball: 1, pokal: 0, rgb: LAMPE, i: 0 };
  return { ab, welle: s.calm ? 1 : clamp(g / 0.95, 0, 1), farbe: smooth((g - 0.4) / 0.35) * ab, ball: Math.max(1 - smooth(g / 0.35), smooth(1 - ab * 2)), pokal: g - 0.75, rgb: RGB[s.goalI], i: s.goalI };
}
/** Maße der Szene: Auf flachen Handys ist unter der Anzeige wenig Platz, dann rückt alles kleiner und tiefer zusammen */
function lage(s, u, j) {
  const top = s.top ?? s.y0 + 40, hoch = FT - top, k = clamp(hoch / 520, 0.62, 1.1), t = s.calm ? 2 : s.t, froh = s.calm ? 0 : j.farbe;
  const x = M - wx(455) + (u.x - M) * 0.1 * (1 - j.farbe) - 16 * j.farbe;
  // Beim Jubel steigt der Fisch auf und wird etwas kleiner, damit die hüpfenden Zuschauer unter ihm frei bleiben
  const kf = k * (1 - 0.12 * j.farbe), ruhe = 235 - 165 * k - Math.max(0, hoch - 560) * 0.35, y = ruhe + (Math.min(ruhe, FT - 156 - 168 * kf) - ruhe) * j.farbe + Math.sin(t * 0.9) * 9 * k * (1 - j.farbe) - Math.abs(Math.sin(t * 5.6)) * 24 * k * froh;
  // Im Spiel hängt die Lampe über dem Ball, beim Jubel holt der Fisch sie zu sich und strahlt den Pokal an
  const min = x + 226 * k, frei = clamp(M + (u.x - M) * 0.86, min, M + wx(385)), lx = frei + (min + 4 - frei) * smooth(j.farbe);
  return { k, kf, t, top, x, y, lx, ly: top + 22 + 78 * k + Math.sin(t * 1.3) * 6 * k, px: M, py: FT - 122 - 148 * k };
}

export const makeArenaTiefsee = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const oben = R.y0 + Math.max(0, -R.x0);   // Oberkante des sichtbaren Bilds (ohne den Rand für Wackler)
    wasser(b, R); wrack(b, M + wx(330), FT - 8);
    kante(b, R, 46, 21, "#1b3a80", "#3462ab"); boden(b, R, { pitch, fieldLines, front });
    hinterLinie(b, () => { saum(b, null); for (const d of [-1, 1]) ecke(b, d, oben); });
  },
  mid(c, s) {
    frisch(); schnell = false; fernQuallen(c, s.calm ? 2 : s.t);
    if (!s.still || s.st) szene(c, s);
  },
  lite(c, s) { frisch(); schnell = true; szene(c, s); },
  obs(c, o, q, t, el, s) {
    if (o.t === "bubbles") { saeule(c, o, q, t, el, s); return true; }
    if (o.t === "bump") { qualle(c, o, q, t, s.calm); return true; }
    if (o.t === "plat" && o.block) { truhe(c, q.x - o.w / 2, q.y, o.w, G - q.y, t, s.calm); return true; }
    return false;
  },
  /** Leuchtplankton und Luftblasen */
  air(c, s) {
    const t = s.calm ? 2 : s.t;
    for (let i = 0; i < 34; i++) {
      const [u, v] = streu(i + 3), tempo = 16 + (i % 6) * 7, x = -120 + u * (W + 240) + Math.sin(t * 0.7 + i) * 18, y = 690 - ((v * 960 + t * tempo) % 960);
      if (i % 5 === 0) { blase(c, x, y, 4 + i % 4 * 1.6, 0.6); continue; }
      c.fillStyle = `rgba(${i % 3 ? "178,240,255" : "255,206,240"},${0.25 + 0.4 * Math.abs(Math.sin(t * 0.8 + i * 2))})`; c.beginPath(); c.arc(x, y, 2.2 + i % 3 * 0.7, 0, TAU); c.fill();
    }
  },
});

/** Alles, was dem Spiel zuschaut, von hinten nach vorn */
function szene(c, s) {
  const u = schau(s), j = jubel(s), l = lage(s, u, j);
  if (j.ab) leuchtwelle(c, s, j);
  kegel(c, l, u, j);
  schwarm(c, s, l, j);
  boot(c, s, l, u, j);
  publikum(c, s, l, u, j);
  fisch(c, l, u, j);
}

// ---------- Kulisse im Hintergrund ----------
function wasser(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, Math.max(R.y0, -420), FT, [[0, "#08123c"], [0.42, "#112a70"], [0.76, "#1f4f9e"], [1, "#3f7fc0"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0 + 10);
  b.save(); b.translate(M + wx(120), 250); b.scale(1, 0.55); const g = b.createRadialGradient(0, 0, 0, 0, 0, 820); for (const [o, a] of [[0, 0.5], [0.5, 0.2], [1, 0]]) g.addColorStop(o, `rgba(86,160,240,${a})`); b.fillStyle = g; b.fillRect(-820, -820, 1640, 1640); b.restore();
  const r = rng(12); for (let i = 0; i < 80; i++) { b.fillStyle = `rgba(180,220,255,${r(0.12, 0.5)})`; b.beginPath(); b.arc(r(R.x0, R.x1), r(R.y0, 240), r(1, 2.6), 0, TAU); b.fill(); }
  nadeln(b, R, 13, 250, 3, 62, "#2a559f"); kante(b, R, 78, 3, "#2a559f", "#3b6bb6");
}
/** Ferne Felsnadeln und Schlote, zur Mitte hin niedriger */
function nadeln(b, R, n, hoch, seed, breit, col) {
  const r = rng(seed); b.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = R.x0 + (i + r(0.1, 0.9)) * (R.x1 - R.x0) / n, h = hoch * clamp(Math.abs(x - M) / wx(660), 0.3, 1.35) * r(0.6, 1.15), w = breit * r(0.7, 1.2);
    b.beginPath(); b.moveTo(x - w, FT + 4); b.quadraticCurveTo(x - w * 0.42, FT - h * 0.4, x - w * 0.34, FT - h); b.lineTo(x - w * 0.1, FT - h - 12); b.lineTo(x + w * 0.2, FT - h + 5); b.quadraticCurveTo(x + w * 0.36, FT - h * 0.4, x + w, FT + 4); b.fill();
  }
}
/** Riffkante quer durchs Bild; rand: helle Oberkante */
function kante(b, R, h, seed, col, rand = null) {
  const y = x => FT - h - Math.sin(x * 0.0085 + seed) * h * 0.42 - Math.sin(x * 0.031 + seed) * h * 0.16 - clamp(Math.abs(x - M) / wx(800), 0, 1.2) * h * 0.7;
  b.beginPath(); b.moveTo(R.x0 - 20, FT + 6); for (let x = R.x0 - 20; x <= R.x1 + 20; x += 9) b.lineTo(x, y(x)); b.lineTo(R.x1 + 20, FT + 6); b.closePath(); b.fillStyle = col; b.fill();
  if (rand) { b.strokeStyle = rand; b.lineWidth = 4; b.stroke(); }
}
/** Altes Segelschiff als blasse Silhouette: schief auf Grund, Masten, zerrissene Segel, Licht in zwei Luken */
function wrack(b, x, y) {
  const F = "#3a69b4", D = "#284c94", S = "#5587cc"; b.save(); b.translate(x, y); b.rotate(-0.1); b.lineCap = b.lineJoin = "round";
  const linie = (lw, col, ...pts) => { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); pts.forEach(([X, Y]) => b.lineTo(X, Y)); b.stroke(); };
  for (const [X, h, br] of [[-104, 250, 66], [26, 290, 82], [140, 196, 50]]) {
    linie(10, F, [X, -60], [X + 5, -h]); linie(7, F, [X - br, -h + 46], [X + br + 8, -h + 40]);
    b.fillStyle = S; b.beginPath(); b.moveTo(X - br + 6, -h + 50); b.lineTo(X + br, -h + 45); b.quadraticCurveTo(X + br * 0.8, -h + 92, X + br * 0.72, -h + 118); b.lineTo(X + br * 0.4, -h + 96); b.lineTo(X + br * 0.1, -h + 132); b.lineTo(X - br * 0.3, -h + 100); b.lineTo(X - br * 0.7, -h + 124); b.quadraticCurveTo(X - br * 0.72, -h + 84, X - br + 6, -h + 50); b.fill();
    linie(3, F, [X + 5, -h + 6], [X - br - 40, -74]); linie(3, F, [X + 5, -h + 6], [X + br + 40, -74]);
  }
  linie(9, F, [226, -92], [316, -146]); linie(3, F, [312, -144], [146, -190]);
  b.fillStyle = F; b.beginPath(); b.moveTo(-222, -140); b.lineTo(-150, -132); b.lineTo(-142, -84); b.lineTo(146, -78); b.lineTo(156, -106); b.lineTo(250, -114); b.quadraticCurveTo(222, -20, 168, 40); b.lineTo(-176, 40); b.quadraticCurveTo(-214, -40, -222, -140); b.fill();
  linie(5, D, [-206, -58], [226, -52]); linie(4, D, [-194, -18], [206, -14]);
  b.fillStyle = D; b.beginPath(); b.moveTo(20, -40); b.lineTo(52, -48); b.lineTo(74, -26); b.lineTo(98, -34); b.lineTo(90, 6); b.lineTo(48, 12); b.lineTo(28, -6); b.fill();   // Leck im Rumpf
  for (const X of [-184, -120, -66]) { b.fillStyle = X < -100 ? "#bfeee0" : D; b.beginPath(); b.arc(X, X < -160 ? -98 : -36, 9, 0, TAU); b.fill(); }
  b.restore();
}
/** Dunkle Riesenpflanzen, in den Bildecken angeschnitten */
function ecke(b, d, oben) {
  const X = x => M + d * (W / 2 + x), blatt = (x, y, l, a, col, rippe) => {
    b.save(); b.translate(X(x), y); b.scale(d, 1); b.rotate(a); shape(b, c => { c.moveTo(0, 0); c.bezierCurveTo(l * 0.3, -l * 0.24, l * 0.72, -l * 0.2, l, 0); c.bezierCurveTo(l * 0.7, l * 0.13, l * 0.3, l * 0.16, 0, 0); c.closePath(); }, col, NACHT, 5);
    b.strokeStyle = rippe; b.lineWidth = 4; b.beginPath(); b.moveTo(l * 0.08, 0); b.quadraticCurveTo(l * 0.5, -l * 0.05, l * 0.88, -1); b.stroke(); b.restore();
  };
  // Tang vom Boden, an den Rändern hinter den Toren
  for (const [x, h, s, col, r] of [[34, 520, 1, "#241f5e", "rgba(130,110,220,.4)"], [-22, 330, 0.8, "#2c2670", "rgba(140,120,230,.45)"]]) {
    strang(b, c => { c.moveTo(X(x), FT + 20); c.bezierCurveTo(X(x - 34), FT - h * 0.3, X(x + 26), FT - h * 0.65, X(x - 14), FT - h); }, col, 13 * s);
    for (let k = 1; k < 9; k++) { const u = k / 8.4; blatt(x - Math.sin(u * 3) * 12, FT + 16 - h * u, (104 - k * 4) * s, k % 2 ? -2.5 : -0.75, col, r); }
  }
  // Blätter von oben
  for (const [x, y, l, a, col] of [[30, -30, 330, 2.62, "#1b1850"], [40, -20, 300, 2.12, "#231e60"], [-70, -40, 230, 2.32, "#1b1850"], [30, 40, 210, 1.86, "#2a2470"]]) blatt(x, oben + y, l * 0.86, a, col, "rgba(130,110,220,.35)");
}
/** Tiefseesand: gewellte Rippeln in Perspektive, hinten farbiger Widerschein vom Riff, Muscheln und Seesterne vorn */
function boden(b, R, L) {
  const w = R.x1 - R.x0; b.fillStyle = "#bd87a4"; b.fillRect(R.x0, FT, w, R.y1 - FT); L.pitch(b, R, "#c28ca6", "#b880a2", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  const r = rng(17);
  for (let i = 0; i < 34; i++) { const y = FT + 14 + r() ** 1.4 * 370, a = r(90, 230) * kAt(y); b.fillStyle = i % 2 ? "rgba(104,44,130,.1)" : "rgba(255,214,176,.15)"; b.beginPath(); b.ellipse(r(R.x0, R.x1), y, a, a * 0.16, 0, 0, TAU); b.fill(); }
  // Rippeln: geschwungene Kämme, die an- und abschwellen; unter jedem Schatten ein heller Rücken
  for (let i = 0, y0 = FT + 12; y0 < R.y1; i++) {
    const k = kAt(y0), f = r(0, TAU), yy = y0, kamm = X => yy + (Math.sin(X / 52 + i * 0.8) * 7 + Math.sin(X / 173 + f) * 10) * k, dick = X => Math.max(0, Math.sin(X / 131 + f) + Math.sin(X / 57 + f * 2) * 0.5 + 0.35) * 4.2 * k;
    for (const [d, col] of [[1, "rgba(98,36,120,.2)"], [-0.8, "rgba(255,222,196,.27)"]]) {
      b.fillStyle = col; b.beginPath(); for (let X = -500; X <= W + 500; X += 14) b.lineTo(at(X, yy), kamm(X)); for (let X = W + 500; X >= -500; X -= 14) b.lineTo(at(X, yy), kamm(X) + d * dick(X)); b.fill();
    }
    y0 += 27 * k * r(0.85, 1.15);
  }
  for (let i = 0; i < 190; i++) { const y = FT + 20 + r() ** 1.3 * 370, k = kAt(y); b.fillStyle = i % 3 ? "rgba(88,40,110,.26)" : "rgba(255,238,226,.45)"; b.beginPath(); b.ellipse(r(R.x0, R.x1), y, r(1.6, 3.4) * k, r(1.2, 2.2) * k, 0, 0, TAU); b.fill(); }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 140, [[0, "rgba(44,22,104,.6)"], [1, "rgba(44,22,104,0)"]]); b.fillRect(R.x0, FT, w, 140);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, 120); b.clip(); for (let x = R.x0, i = 0; x < R.x1; x += 118, i++) licht(b, x, FT + 8, 150, rgbOf(LEUCHT[i * 5 % 6]), 0.5, 0.42); b.restore();
  L.fieldLines(b, "rgba(240,248,255,.9)", R);
  for (const [x, y, k, art] of [[-600, 688, 1, 0], [-405, 700, 0.8, 1], [-150, 694, 0.7, 0], [265, 702, 0.9, 1], [470, 686, 0.8, 0], [668, 700, 1, 0]]) fund(b, M + wx(x), y, k, art);
  L.front(b, R, "", NACHT, "", true);
}
/** Strandgut: Seestern (0) oder Muschel (1) */
function fund(b, x, y, k, art) {
  b.save(); b.translate(x, y); b.scale(k, k); b.fillStyle = "rgba(40,24,90,.3)"; b.beginPath(); b.ellipse(3, 7, 26, 9, 0, 0, TAU); b.fill();
  if (!art) { shape(b, star(0, 0, 9, 23, 5, -1.3, 0.62), "#f0909c", "#4a2a6c", 4); b.fillStyle = "#ffd3cc"; for (let i = 0; i < 5; i++) { b.beginPath(); b.arc(Math.cos(-1.3 + i * TAU / 5) * 10, Math.sin(-1.3 + i * TAU / 5) * 6, 2, 0, TAU); b.fill(); } }
  else { shape(b, c => { c.moveTo(-6, 8); c.bezierCurveTo(-34, -2, -22, -24, 0, -23); c.bezierCurveTo(22, -24, 34, -2, 6, 8); c.closePath(); }, "#f3dcc8", "#4a2a6c", 4); b.strokeStyle = "rgba(150,90,120,.6)"; b.lineWidth = 2.5; b.beginPath(); for (const X of [-15, -5, 5, 15]) { b.moveTo(X * 0.25, 5); b.lineTo(X, -16); } b.stroke(); }
  b.restore();
}

// ---------- Pflanzensaum ----------
/** Zeichnet nur oberhalb der hinteren Feldlinie, damit Wurzeln sie nicht unterbrechen */
function hinterLinie(c, malen) { c.save(); c.beginPath(); c.rect(-W, -4 * G, 3 * W, 4 * G + FT + 12); c.clip(); malen(); c.restore(); }
const LEUCHT = ["#ff8ac6", "#5fe0a6", "#a98cff", "#ffc65e", "#ff7f9e", "#b06ff0"];
/** Ganzer Saum an der hinteren Feldkante; team: alle Leuchtfarben in Teamfarbe (für die Welle beim Tor) */
function saum(b, team) {
  const r = rng(30), n = 40; for (let i = -6; i < n + 6; i++) {
    const x = (i + r(0, 0.7)) * W / n, m = clamp(Math.abs(x - M) / wx(760), 0.34, 1.15), art = (i * 5 + 40) % 7, s = (0.42 + 0.6 * m) * r(0.8, 1.18), col = LEUCHT[(i * 7 + 42) % 6];
    pflanze(b, x, FT + 7, art, s, team || col);
  }
}
/** Vorderste Reihe: kleine Büschel, zwischen denen das Publikum hervorschaut */
function saumVorn(b, team) { for (const [X, i] of PLAETZE) for (const [n, [dx, k]] of [[-34, 0.6], [32, 0.44], [2, 0.5]].entries()) pflanze(b, M + wx(X) + dx * (X % 20 ? 1 : -1), FT + 9, [3, [5, 6, 4][Math.abs(X) % 3], 3][n], k, team || LEUCHT[(Math.abs(X) + n + i) % 6]); }
/** Leuchtende Tiefseepflanzen, Fuß bei (x, y): 0 Pilze, 1 Röhren, 2 Fühler, 3 Fels mit Leuchtknollen, 4 Fächerkoralle, 5 Röhrenkoralle, 6 Pilzgruppe */
function pflanze(b, x, y, art, s, col) {
  const rgb = rgbOf(col), hell = shade(col, 0.6), stiel = "#7d72c6", dunkel = "#2d2768", lw = 4.5;
  const schein = (X, Y, r, a) => { b.save(); b.globalCompositeOperation = "lighter"; const g = b.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); b.fillStyle = g; b.beginPath(); b.arc(X, Y, r, 0, TAU); b.fill(); b.restore(); };
  const hut = (X, h, w) => {
    shape(b, box(X - 5, -h, 10, h + 6, 4), stiel, NACHT, lw); schein(X, -h, w * 1.9, 0.42);
    shape(b, c => { c.moveTo(X - w, -h + 6); c.bezierCurveTo(X - w, -h - w * 1.1, X + w, -h - w * 1.1, X + w, -h + 6); c.quadraticCurveTo(X, -h + 14, X - w, -h + 6); }, col, NACHT, lw);
    b.fillStyle = "rgba(255,255,255,.72)"; for (const u of [-0.45, 0, 0.45]) { b.beginPath(); b.arc(X + u * w, -h - 8 + Math.abs(u) * 10, 3.8, 0, TAU); b.fill(); }
  };
  b.save(); b.translate(x, y); b.scale(s, s); b.lineCap = b.lineJoin = "round";
  if (art === 0) for (const p of [[-26, 46, 24], [24, 62, 28], [0, 94, 37]]) hut(...p);
  else if (art === 6) for (const p of [[-14, 30, 18], [16, 48, 22]]) hut(...p);
  else if (art === 1) for (const [X, h] of [[-26, 40], [24, 52], [-8, 78], [10, 100]]) { shape(b, box(X - 9, -h, 18, h + 6, 6), dunkel, NACHT, lw); schein(X, -h, 34, 0.55); shape(b, ell(X, -h, 11, 6), hell, NACHT, lw); }
  else if (art === 2) for (const [X, Y] of [[-44, -58], [-18, -96], [16, -84], [46, -50]]) { strang(b, c => { c.moveTo(0, 6); c.quadraticCurveTo(X * 0.2, Y * 0.7, X, Y); }, stiel, 5); schein(X, Y, 36, 0.5); shape(b, ell(X, Y, 9), hell, NACHT, lw); }
  else if (art === 3) { shape(b, c => { c.moveTo(-48, 6); c.bezierCurveTo(-50, -50, 50, -50, 48, 6); c.closePath(); }, "#3b3482", NACHT, lw); for (const [X, Y, r] of [[-22, -14, 6], [4, -24, 7], [26, -10, 5]]) { schein(X, Y, r * 4, 0.5); shape(b, ell(X, Y, r), hell, NACHT, lw); } }
  else if (art === 4) {
    schein(0, -44, 82, 0.34); shape(b, c => { c.moveTo(-5, 6); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.06 + i * 0.11); c.quadraticCurveTo(Math.cos(a - 0.17) * 84, Math.sin(a - 0.17) * 84, Math.cos(a) * 70, Math.sin(a) * 74); } c.lineTo(5, 6); c.closePath(); }, col, NACHT, lw);
    b.strokeStyle = "rgba(255,255,255,.5)"; b.lineWidth = 3; b.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i * 0.14); b.moveTo(0, 0); b.lineTo(Math.cos(a) * 58, Math.sin(a) * 60); } b.stroke();
  } else for (const [X, h, w] of [[-32, 46, 20], [30, 58, 20], [-13, 78, 22], [10, 98, 24]]) { schein(X, -h, 30, 0.4); shape(b, box(X - w / 2, -h, w, h + 8, [w / 2, w / 2, 2, 2]), col, NACHT, lw); b.fillStyle = hell; b.beginPath(); b.ellipse(X, -h + 9, w * 0.28, 4.5, 0, 0, TAU); b.fill(); }
  b.restore();
}
/** Der Saum im Bereich, den die Welle schon erreicht hat, in Teamfarbe; an ihrer Spitze ein heller Kamm */
function wellenteil(c, s, j, key, h, malen) {
  if (!j.ab) return;
  const vorn = (W + 260) * j.welle, x = j.i ? -130 : W + 130 - vorn; c.save(); c.beginPath(); c.rect(x, FT - 200, vorn, 212); c.clip(); c.globalAlpha = j.ab;
  blit(c, layer(key + j.i, s.x0, FT - h, s.x1, FT + 12, b => malen(b, TEAM[j.i]))); c.restore();
}
function leuchtwelle(c, s, j) {
  wellenteil(c, s, j, "ts-saum", 142, saum);
  const kopf = j.i ? -130 + (W + 260) * j.welle : W + 130 - (W + 260) * j.welle, d = j.i ? -1 : 1, k = s.calm ? 0 : 1 - smooth((s.goalT - 0.8) / 0.3);
  licht(c, kopf, FT - 40, 230, j.rgb, 0.95 * k, 0.8); licht(c, kopf + d * 190, FT - 30, 260, j.rgb, 0.55 * k, 0.6);
  licht(c, M, FT + 36, 640, j.rgb, 0.32 * j.farbe, 0.15);
}

// ---------- Licht der Laterne ----------
/** Kegel von der Lampe zum Ball und heller Fleck auf dem Sand darunter; beim Jubel strahlt er den Pokal an */
function kegel(c, l, u, j) {
  const { lx, ly, k } = l, by = Math.min(u.b.y, G - 20), f = clamp((by - ly) / (G - 14 - ly), 0.35, 1);
  // der Strahl zielt so, dass er auch einen hohen Ball noch trifft
  const zx = u.x + clamp((lx + (u.x - lx) / f - u.x) * 0.6, -120, 120);
  strahl(c, LAMPE, lx, ly, zx, G + 40, 205, 0.62 * j.ball); licht(c, u.x, G - 10, 230, LAMPE, 0.42 * j.ball, 0.2);
  if (j.ab) strahl(c, j.rgb, lx, ly, lx + (l.px - lx) * 1.5, ly + (l.py - ly) * 1.5, 175 * k, 0.8 * smooth(j.farbe * 2 - 1));
}
/** Lichtkegel von (x, y) nach (zx, zy), am Ende br breit nach jeder Seite; als Fläche statt Ebene, die wäre halb leer */
function strahl(c, rgb, x, y, zx, zy, br, a) {
  if (a <= 0.01) return;
  const l = Math.hypot(zx - x, zy - y) || 1, flach = Math.abs(zx - x) > Math.abs(zy - y), nx = flach ? -(zy - y) / l : 1, ny = flach ? (zx - x) / l : 0;
  const g = c.createLinearGradient(x, y, zx, zy); for (const [o, h] of [[0, 0.5], [0.55, 0.21], [1, 0]]) g.addColorStop(o, `rgba(${rgb},${h * a})`);
  c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g;
  for (const b of schnell ? [1] : [1, 0.76]) { const n = 7, m = br * b; c.beginPath(); c.moveTo(x - nx * n, y - ny * n); c.lineTo(x + nx * n, y + ny * n); c.lineTo(zx + nx * m, zy + ny * m); c.lineTo(zx - nx * m, zy - ny * m); c.fill(); }
  c.restore();
}

// ---------- Bewohner ----------
/** Auge, das deutlich zum Ball schaut (b = null: ohne Pupille). zu: vor Freude zugekniffen; lid: Blinzeln; staun: weit offen */
function auge(c, x, y, r, b, { zu = 0, lid = 0, staun = 0, lw = 3 } = {}) {
  if (zu > 0.5 || lid > 0.6) { c.strokeStyle = NACHT; c.lineWidth = lw * 1.5; c.lineCap = "round"; c.beginPath(); if (zu > 0.5) c.arc(x, y + r * 0.42, r * 0.8, Math.PI * 1.12, Math.PI * 1.88); else c.arc(x, y - r * 0.3, r * 0.85, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); return; }
  shape(c, ell(x, y, r * (1 + staun * 0.1)), "#fffdf2", NACHT, lw); if (b) pupille(c, x, y, r, b, staun);
}
function pupille(c, x, y, r, b, staun = 0) {
  const a = Math.atan2(b.y - y, b.x - x), d = Math.min(1, Math.hypot(b.x - x, b.y - y) / 160) * r * 0.42, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, p = r * (0.52 - staun * 0.14);
  c.fillStyle = NACHT; c.beginPath(); c.arc(X, Y, p, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(X - p * 0.34, Y - p * 0.36, p * 0.36, 0, TAU); c.arc(X + p * 0.36, Y + p * 0.34, p * 0.17, 0, TAU); c.fill();
}
/** Lid über dem oberen Rand eines großen Auges */
const lider = (c, x, y, r) => shape(c, b => { b.arc(x, y, r, Math.PI * 1.16, Math.PI * 1.84); b.quadraticCurveTo(x, y - r * 0.72, x + Math.cos(Math.PI * 1.16) * r, y + Math.sin(Math.PI * 1.16) * r); b.closePath(); }, "#8f7be0", NACHT, 6);
const LEIB = q => { q.moveTo(-196, 10); q.bezierCurveTo(-172, -150, -40, -186, 58, -150); q.bezierCurveTo(144, -116, 176, -52, 170, 8); q.bezierCurveTo(168, 120, 66, 168, -20, 162); q.bezierCurveTo(-112, 154, -176, 104, -196, 10); q.closePath(); };
/** Laternenfisch links, schaut ins Feld; k: Größe */
function fisch(c, l, u, j) {
  const { k, kf, t, x, y, lx, ly } = l, froh = j.farbe, L = NACHT, F2 = "#6b4fc0", flap = Math.sin(t * (froh > 0.3 ? 11 : 3)) * (9 + froh * 12), punkt = froh > 0.4 ? j.rgb : "150,255,232";
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 5.6) * 0.05 * froh); c.scale(kf, kf);
  c.save(); c.translate(-170, 10); c.rotate(flap * 0.012); c.scale(1 - Math.abs(flap) * 0.006, 1); blit(c, layer("ts-schwanz", -134, -130, 16, 106, b => {
    shape(b, q => { q.moveTo(8, -26); q.quadraticCurveTo(-46, -50, -106, -122); q.quadraticCurveTo(-122, -68, -76, -10); q.quadraticCurveTo(-126, 36, -104, 94); q.quadraticCurveTo(-44, 54, 8, 28); q.closePath(); }, F2, L, 6);
    b.strokeStyle = "rgba(214,190,255,.35)"; b.lineWidth = 5; b.beginPath(); for (const [Y, Y2] of [[-14, -88], [0, -10], [14, 64]]) { b.moveTo(-26, Y); b.lineTo(-80, Y2); } b.stroke();
  })); c.restore();
  blit(c, layer("ts-leib", -206, -226, 186, 176, b => {
    shape(b, q => { q.moveTo(-104, -122); q.quadraticCurveTo(-134, -188, -84, -212); q.quadraticCurveTo(-62, -204, -50, -186); q.quadraticCurveTo(-36, -214, -8, -216); q.quadraticCurveTo(12, -190, 14, -150); q.closePath(); }, F2, L, 6);
    shape(b, LEIB, lin(b, -170, 160, [[0, "#a78cf2"], [0.45, "#7a60d2"], [1, "#4c3c9e"]]), L, 7);
    inside(b, LEIB, () => {
      b.fillStyle = "#c9b8f4"; b.beginPath(); b.ellipse(36, 166, 178, 74, -0.1, 0, TAU); b.fill(); b.strokeStyle = "rgba(76,60,158,.35)"; b.lineWidth = 5; for (const X of [-60, -18, 26, 70]) { b.beginPath(); b.moveTo(X, 104); b.quadraticCurveTo(X + 10, 132, X + 4, 168); b.stroke(); }
      b.fillStyle = "rgba(60,38,140,.34)"; for (const [X, Y, a, q] of [[-120, -62, 22, 15], [-76, -108, 15, 10], [-66, -56, 13, 9], [-138, -18, 11, 8], [-20, -136, 12, 7]]) { b.beginPath(); b.ellipse(X, Y, a, q, -0.4, 0, TAU); b.fill(); }
      b.fillStyle = "rgba(236,224,255,.45)"; b.beginPath(); b.ellipse(-34, -146, 62, 12, -0.16, 0, TAU); b.fill(); b.beginPath(); b.ellipse(44, -143, 10, 7, 0.3, 0, TAU); b.fill();
      b.save(); b.translate(-9, 7); b.lineWidth = 11; b.strokeStyle = linX(b, -60, 160, [[0, "rgba(140,240,255,0)"], [0.6, "rgba(140,240,255,.7)"], [1, "rgba(170,248,255,.95)"]]); b.beginPath(); LEIB(b); b.stroke(); b.restore();   // Kantenlicht der Lampe
    });
    shape(b, LEIB, null, L, 7);
  }));
  for (let i = 0; i < 6; i++) { const a = 0.55 + 0.45 * Math.sin(t * 2 - i * 0.8), X = -166 + i * 27, Y = 24 + Math.sin(i * 0.9) * 10; for (const [m, h] of [[1.9, 0.25], [1, 1]]) { c.fillStyle = `rgba(${punkt},${a * h})`; c.beginPath(); c.arc(X, Y, (8 - i * 0.6) * m, 0, TAU); c.fill(); } }
  c.fillStyle = "rgba(255,130,190,.55)"; c.beginPath(); c.ellipse(6, 22, 27, 15, 0, 0, TAU); c.fill();
  if (froh || u.staun > 0.5) maul(c, froh, u.staun); else blit(c, layer("ts-maul", -14, 20, 180, 104, b => maul(b, 0, 0)));
  c.save(); c.translate(-56, 60); c.rotate(0.3 + Math.sin(t * (froh > 0.3 ? 12 : 2.4)) * (0.2 + froh * 0.35) - froh * 0.5); blit(c, layer("ts-flosse", -120, -46, 18, 50, b => { shape(b, q => { q.moveTo(6, -16); q.bezierCurveTo(-30, -46, -92, -40, -112, -8); q.quadraticCurveTo(-94, -4, -100, 14); q.quadraticCurveTo(-80, 14, -78, 32); q.quadraticCurveTo(-56, 28, -44, 42); q.quadraticCurveTo(-12, 34, 6, 16); q.quadraticCurveTo(14, 0, 6, -16); q.closePath(); }, "#a78cf2", L, 6); b.strokeStyle = "rgba(76,60,158,.5)"; b.lineWidth = 4; b.beginPath(); b.moveTo(-20, -8); b.quadraticCurveTo(-56, -20, -84, -10); b.moveTo(-20, 2); b.quadraticCurveTo(-50, 0, -74, 10); b.moveTo(-18, 12); b.lineTo(-48, 24); b.stroke(); })); c.restore();
  // Augen: das hintere lugt über die Stirn
  const bl = { x: (u.b.x - x) / kf, y: (u.b.y - y) / kf }, lid = u.staun < 0.3 && t * 0.21 % 1 < 0.03 ? 1 : 0, o = { zu: froh, lid, staun: u.staun, lw: 6 }, h = -58 - u.staun * 8;
  if (froh <= 0.5 && !lid) shape(c, ell(138, h - 6, 38), "#8f7be0", L, 6);
  for (const [X, Y, R] of [[138, h - 4, 32], [60, h + 6, 48]]) { auge(c, X, Y, R, bl, o); if (froh <= 0.5 && !lid && u.staun < 0.5) lider(c, X, Y, R); }
  c.restore();
  // Angel und Lampe
  const ax = x + 22 * kf, ay = y - 146 * kf, ey = ly - 40 * k, yc = Math.min((l.top + 20 - (ay + ey) / 8) * 4 / 3, ay - 20 * k);
  strang(c, q => { q.moveTo(ax, ay); q.bezierCurveTo(ax + (lx - ax) * 0.1, yc, lx - (lx - ax) * 0.06, yc, lx, ey); }, "#a78cf2", 8 * k, L, 4.5 * k);
  licht(c, lx, ly, 165 * k, LAMPE, 1 - froh); licht(c, lx, ly, 165 * k, j.rgb, froh);
  c.save(); c.translate(lx, ly); c.scale(k, k); if (froh) c.rotate(Math.sin(t * 5.6) * 0.2 * froh);
  const glas = froh > 0.5 ? TEAM[j.i] : "#ffdf7a"; blit(c, layer("ts-lampe" + glas, -40, -50, 40, 40, b => { shape(b, ell(0, 0, 36), glas, L, 6); b.fillStyle = "rgba(255,255,255,.9)"; b.beginPath(); b.arc(0, 4, 21, 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(-17, -16, 9, 5, -0.7, 0, TAU); b.fill(); shape(b, box(-19, -46, 38, 17, 7), "#a78cf2", L, 5); })); c.restore();
}
/** Breites Grinsen mit runden Zähnchen; weit offen vor Freude, rund vor Staunen */
function maul(c, froh, staun) {
  const L = NACHT; if (staun > 0.5 && froh < 0.3) { shape(c, ell(112, 74, 25, 31 * staun), "#3a1a52", L, 6); c.fillStyle = "#ff8fae"; c.beginPath(); c.ellipse(112, 74 + 18 * staun, 15, 9 * staun, 0, 0, TAU); c.fill(); return; }
  const auf = 16 + froh * 58, p = q => { q.moveTo(10, 46); q.quadraticCurveTo(88, 70, 160, 30); q.quadraticCurveTo(170, 58 + auf * 0.5, 136, 66 + auf); q.quadraticCurveTo(56, 84 + auf, 10, 46); q.closePath(); };
  shape(c, p, "#3a1a52", L, 6);
  inside(c, p, () => { c.fillStyle = "#ff8fae"; c.beginPath(); c.ellipse(92, 88 + auf * 0.85, 52, 24, -0.2, 0, TAU); c.fill(); c.fillStyle = "#fff6dd"; for (const [X, Y] of [[48, 56], [78, 58], [108, 52], [136, 41]]) { c.beginPath(); box(X - 11, Y - 12, 22, 24, 9)(c); c.fill(); } });
  shape(c, p, null, L, 6); c.strokeStyle = L; c.lineWidth = 6; c.beginPath(); c.arc(4, 42, 10, 0.3, 2.2); c.stroke();
}
/** Gelbes Tauchboot rechts; die Besatzung schaut durch die Bullaugen und schwenkt beim Tor einen Wimpel aus der Luke */
function boot(c, s, l, u, j) {
  const { k, t } = l, g = 0.84 * Math.max(k, 0.78), weg = smooth((l.lx - M - wx(130)) / wx(230)), hoch = l.top + 155 * g, tief = 250 - 208 * k;
  // Kommt die Lampe nach rechts, weicht das Boot nach oben außen aus und bleibt neben dem Lichtkegel
  const x = M + wx(588 + 48 * weg), y = tief + (Math.min(tief, hoch) - tief) * weg + Math.sin(t * 0.8) * 8 * k, L = NACHT, froh = j.farbe, dreh = Math.sin(t * 0.7) * 0.03;
  c.save(); c.translate(x, y); c.rotate(dreh); c.scale(g, g);
  if (froh > 0.02) {   // Mast fährt gerade aus der Luke, oben entfaltet sich der Wimpel
    const auf = smooth(froh / 0.6), tuch = smooth(froh * 2.5 - 1.5), f = Math.sin(t * 9) * 8;
    c.save(); c.translate(-14, -112); c.rotate((-0.14 + (s.calm ? 0 : Math.sin(t * 5) * 0.24)) * tuch); c.translate(0, 122 * (1 - auf)); shape(c, box(-4, -128, 8, 132, 3), "#fff2cf", L, 4);
    if (tuch > 0.05) { c.translate(4, 0); c.scale(tuch, 1); shape(c, q => { q.moveTo(0, -126); q.quadraticCurveTo(50, -136 + f, 104, -96 + f); q.quadraticCurveTo(48, -78 - f, 0, -66); q.closePath(); }, TEAM[j.i], L, 5); }
    c.restore();
  }
  c.save(); c.translate(168, 6); const p = Math.cos(t * 5); for (const d of [-1, 1]) shape(c, ell(8, 26 * p * d, 8, Math.abs(p) * 24 + 5), "#e88a6a", L, 4.5); c.restore();
  blit(c, layer("ts-boot", -176, -186, 176, 96, b => {
    const rumpf = q => { q.moveTo(-160, 0); q.bezierCurveTo(-160, -104, -60, -92, 20, -92); q.bezierCurveTo(110, -92, 150, -34, 158, 4); q.bezierCurveTo(140, 58, 90, 80, 10, 80); q.bezierCurveTo(-80, 80, -160, 80, -160, 0); q.closePath(); };
    shape(b, box(142, -5, 32, 18, 4), "#9aa2c8", L, 5); shape(b, poly([[96, -64], [146, -104], [160, -100], [146, -30]]), "#e8a52e", L, 6);
    shape(b, q => { q.moveTo(40, -112); q.lineTo(40, -154); q.quadraticCurveTo(40, -170, 24, -170); q.lineTo(2, -170); q.lineTo(2, -150); q.lineTo(20, -150); q.lineTo(20, -112); q.closePath(); }, "#9aa2c8", L, 5); shape(b, ell(3, -160, 6, 12), "#c9f6ff", L, 4);
    shape(b, box(-46, -118, 104, 46, 12), "#f2b733", L, 6);
    shape(b, rumpf, lin(b, -92, 80, [[0, "#ffe07a"], [0.5, "#f7bd3a"], [1, "#b97526"]]), L, 7);
    inside(b, rumpf, () => { b.fillStyle = "#fff6dc"; b.fillRect(-170, 42, 340, 12); b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(-20, -76, 100, 8, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(120,66,20,.4)"; for (let X = -130; X < 150; X += 28) { b.beginPath(); b.arc(X, 64, 3.4, 0, TAU); b.fill(); } });
    shape(b, rumpf, null, L, 7);
  }));
  const bl = { x: (u.b.x - x) / g, y: (u.b.y - y) / g };
  if (froh > 0.02) luken(c, froh, s.calm ? 0 : t, bl, j.i);
  else { blit(c, layer("ts-luken", -150, -74, 148, 42, b => luken(b, 0, 0, null, 0))); for (const [X, r] of LUKEN) for (const d of [-1, 1]) pupille(c, X + d * r * 0.27, -16 + r * 0.22, r * 0.23, bl); }
  c.restore();
}
const LUKEN = [[-92, 50, "#d79a6a", "#41345c"], [10, 50, "#f6cfaa", "#b04f36"], [103, 38, "#9c6644", "#2b2340"]];
/** Bullaugen mit Besatzung; bl = null: ohne Pupillen */
function luken(c, froh, t, bl, team) {
  for (const [i, [X, r, haut, haar]] of LUKEN.entries()) {
    const Y = -16, y = Y + r * 0.2 - Math.abs(Math.sin(t * 6 + i)) * 9 * froh * (t ? 1 : 0), q = r * 0.7;
    shape(c, ell(X, Y, r), "#d98f2c", NACHT, 5); inside(c, ell(X, Y, r - 7), () => {
      c.fillStyle = froh > 0.4 ? shade(TEAM[team], 0.62) : "#fff3bd"; c.fillRect(X - r, Y - r, r * 2, r * 2);
      shape(c, ell(X, y, q), haut, NACHT, 4); shape(c, b => { b.arc(X, y - q * 0.16, q * 0.98, Math.PI * 1.02, Math.PI * 1.98); b.quadraticCurveTo(X, y - q * 0.62, X - q * 0.96, y - q * 0.22); b.closePath(); }, haar, NACHT, 3);
      for (const d of [-1, 1]) auge(c, X + d * r * 0.27, y + r * 0.02, r * 0.23, bl, { zu: froh, lw: 2.4 });
      if (froh > 0.4) shape(c, b => { b.arc(X, y + q * 0.4, q * 0.32, 0, Math.PI); b.closePath(); }, "#7c2440", NACHT, 2.4); else { c.strokeStyle = NACHT; c.lineWidth = 3; c.beginPath(); c.arc(X, y + q * 0.34, q * 0.26, 0.3, Math.PI - 0.3); c.stroke(); }
    });
    shape(c, ell(X, Y, r - 7), null, NACHT, 4); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 4; c.beginPath(); c.arc(X, Y, r - 13, 3.5, 4.3); c.stroke();
  }
}
// Publikum: [Abstand von der Mitte, Team]; Krabbe, Oktopus, Kugelfisch im Wechsel
const PLAETZE = [[-800, 0], [-655, 0], [-512, 0], [-376, 0], [380, 1], [520, 1], [668, 1], [806, 1]];
function publikum(c, s, l, u, j) {
  const reihe = (b, f) => PLAETZE.forEach(([X, team], n) => { b.save(); b.translate(M + wx(X), FT - 10); f(n % 3, team, n); b.restore(); });
  const rand = (key, malen) => { for (const d of [-1, 1]) { const a = M + d * wx(315), e = M + d * (W / 2 + 60); blit(c, layer(key + d, Math.min(a, e), FT - 92, Math.max(a, e), FT + 12, malen)); } };
  // Grafik „Schnell“: Publikum und vorderste Pflanzen als ein Bild, solange kein Tor fällt
  if (schnell && !j.ab) { rand("ts-rang", b => { reihe(b, (art, team) => { b.scale(1.12, 1.12); zuschauer(b, art, team, 0, { x: 0, y: 200 }, 0); }); saumVorn(b, null); }); return; }
  reihe(c, (art, team, n) => {
    const mein = j.farbe * (j.i === team ? 1 : 0.3), f = n * 1.7, dy = s.calm ? 0 : -Math.abs(Math.sin(l.t * 6.2 + f)) * 36 * mein - Math.sin(l.t * 1.7 + f) * 2.5;
    c.translate(0, dy); c.scale(1.12, 1.12); const bl = { x: (u.b.x - M - wx(PLAETZE[n][0])) / 1.12, y: (u.b.y - FT + 10 - dy) / 1.12 };
    if (mein > 0.02) { zuschauer(c, art, team, l.t + f, bl, mein); return; }
    blit(c, layer(`ts-ruhig${art}${team}`, -62, -74, 62, 26, b => zuschauer(b, art, team, 0, null, 0))); const [ax, ay, ar] = AUGEN[art]; for (const d of [-1, 1]) pupille(c, d * ax, ay, ar, bl);
  });
  rand("ts-vorn", b => saumVorn(b, null)); wellenteil(c, s, j, "ts-vornfarbe", 50, saumVorn);
}
const AUGEN = [[11, -52, 11], [11, -32, 10.5], [12, -34, 10.5]];   // je Art: Abstand, Höhe, Größe
/** Körper: Krabbe, Oktopus, Kugelfisch */
const KOERPER = [
  b => { for (const d of [-1, 1]) for (const k of [0, 1]) strang(b, q => { q.moveTo(d * 20, -10); q.lineTo(d * (36 + k * 4), -4 - k * 9); }, "#ff8f7a", 3, NACHT, 3); shape(b, ell(0, -20, 31, 21), "#ff9a80", NACHT, 4.5); b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); b.ellipse(-10, -32, 11, 4, -0.2, 0, TAU); b.fill(); },
  b => { shape(b, q => { q.moveTo(-23, 4); q.bezierCurveTo(-42, -76, 42, -76, 23, 4); q.closePath(); }, "#c58bf0", NACHT, 4.5); b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); b.ellipse(-10, -46, 8, 4, -0.6, 0, TAU); b.fill(); },
  b => { for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + 0.2, e = q => [Math.cos(a + q) * 27, -28 + Math.sin(a + q) * 27]; shape(b, poly([e(-0.17), [Math.cos(a) * 40, -28 + Math.sin(a) * 40], e(0.17)]), "#fff0c0", NACHT, 3.4); } shape(b, ell(0, -28, 29), "#ffd166", NACHT, 4.5); b.fillStyle = "#fff6dc"; b.beginPath(); b.ellipse(0, -14, 20, 13, 0, 0, TAU); b.fill(); },
];
/** Ein Zuschauer, sitzt bei (0,0); Schal in Teamfarbe, froh: Arme hoch; b = null: ohne Pupillen */
function zuschauer(c, art, i, t, b, froh) {
  const L = NACHT, T = TEAM[i], arm = -16 - froh * 34 + Math.sin(t * 6) * 7 * froh, o = { zu: froh, lw: 3.4 };
  if (art === 0) for (const d of [-1, 1]) { strang(c, q => { q.moveTo(d * 24, -22); q.lineTo(d * 41, arm - 14); }, "#ff8f7a", 4, L, 3); shape(c, ell(d * 43, arm - 24, 12, 11), "#ff9a80", L, 4); c.fillStyle = L; c.beginPath(); c.moveTo(d * 43, arm - 22); c.lineTo(d * 38, arm - 37); c.lineTo(d * 49, arm - 36); c.fill(); strang(c, q => { q.moveTo(d * 11, -36); q.lineTo(d * 11, -46); }, "#ff8f7a", 4, L, 3); }
  if (art === 1) for (const d of [-1, 1]) strang(c, q => { q.moveTo(d * 14, -8); q.quadraticCurveTo(d * 34, -4, d * 40, arm - 6); }, "#c58bf0", 7, L, 3.4);
  if (art === 2) for (const d of [-1, 1]) { const fl = Math.sin(t * 12) * 8 * froh; shape(c, poly([[d * 24, -34], [d * 50, -44 + fl], [d * 48, -24 + fl], [d * 26, -20]]), "#f0a23c", L, 4); }
  KOERPER[art](c); const [ax, ay, ar] = AUGEN[art]; for (const d of [-1, 1]) auge(c, d * ax, ay, ar, b, o);
  if (froh > 0.4) shape(c, q => { q.arc(0, ay + (art ? 13 : 26), 7, 0, Math.PI); q.closePath(); }, "#7c2440", L, 3); else { c.strokeStyle = L; c.lineWidth = 3; c.beginPath(); c.arc(0, ay + (art ? 11 : 24), 5.5, 0.3, Math.PI - 0.3); c.stroke(); }
  // Schal; beim Tor weht das Ende hoch
  shape(c, box(-25, -9, 50, 11, 4), T, L, 3.6); c.save(); c.translate(15, -4); c.rotate(-froh * 2.2 + Math.sin(t * 8) * 0.3 * froh); shape(c, box(-6, 0, 12, 19, 3), T, L, 3.6); c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(-4, 11, 8, 4); c.restore();
}
/** Ferne Quallen: blass, ohne Kontur und Gesicht, damit sie niemand mit den Hindernissen verwechselt */
function fernQuallen(c, t) {
  for (const [i, [X, Y, r, f]] of [[-800, -140, 0.9, 0], [-150, -30, 0.55, 1], [240, 118, 0.42, 0], [800, 150, 0.7, 1], [330, -150, 0.6, 1]].entries()) {
    const p = 1 + Math.sin(t * 1.5 + i) * 0.06, l = layer("ts-fern" + f, -40, -40, 40, 86, b => { const col = f ? "170,150,250" : "128,170,250"; b.strokeStyle = `rgba(${col},.55)`; b.lineWidth = 4; b.beginPath(); for (const x of [-18, -6, 6, 18]) { b.moveTo(x, 4); b.bezierCurveTo(x + 8, 28, x - 9, 48, x + 4, 76); } b.stroke(); b.fillStyle = lin(b, -32, 14, [[0, `rgba(${col},.85)`], [1, `rgba(${col},.45)`]]); b.beginPath(); b.moveTo(-32, 8); b.bezierCurveTo(-34, -42, 34, -42, 32, 8); b.quadraticCurveTo(16, 16, 0, 8); b.quadraticCurveTo(-16, 16, -32, 8); b.fill(); });
    c.save(); c.globalAlpha = 0.5; c.translate(M + wx(X) + Math.sin(t * 0.14 + i * 2) * 40, Y + Math.sin(t * 0.5 + i) * 14); c.rotate(Math.sin(t * 0.4 + i) * 0.12); c.scale(r * p, r / p); blit(c, l); c.restore();
  }
}
// ---------- Schwarm und Pokal ----------
const POKAL = []; {   // Kelch, Stiel, Fuß in einem gleichmäßigen Raster, dazu die Henkel
  const drin = (x, y) => (y > -104 && y < 20 && Math.abs(x) < 78 - Math.max(0, y + 34) ** 2 * 0.021) || (y >= 20 && y < 66 && Math.abs(x) < 13) || (y >= 66 && y < 96 && Math.abs(x) < 54);
  for (let y = -98; y < 96; y += 14.5) for (let x = -126; x <= 126; x += 18) { const X = x + Math.round(y / 14.5) % 2 * 9; if (drin(X, y)) POKAL.push([X, y]); }
  for (const d of [-1, 1]) for (let k = 0; k < 7; k++) { const a = -1.35 + k * 0.45; POKAL.push([d * (88 + Math.cos(a) * 34), -56 + Math.sin(a) * 36]); }
}
const RUHIG = 26, STEHT = 1.05;   // Fische, die im Ruhezustand vorbeiziehen (der Rest kommt beim Tor von den Seiten); ab wann der Pokal steht
function leuchtfisch(c, i) {
  shape(c, poly([[-6, 0], [-15, -8], [-15, 8]]), TEAM[i], NACHT, 2); shape(c, ell(2, 0, 11.5, 7), ["#ff9a4d", "#6ff0ff"][i], NACHT, 2);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(7, -1.4, 2.8, 0, TAU); c.fill(); c.fillStyle = NACHT; c.beginPath(); c.arc(7.8, -1.4, 1.5, 0, TAU); c.fill();
}
function schwarm(c, s, l, j) {
  const { t, k, px, py } = l, an = smooth((j.pokal - 0.4) / 0.5) * j.ab;
  licht(c, px, py, 270 * k, j.rgb, 0.7 * an);
  // Steht der Pokal, ist er ein einziges Bild und wiegt sich als Ganzes
  if (j.pokal > 0 && (s.calm || j.pokal > STEHT && j.ab === 1)) {
    c.save(); c.globalAlpha = j.ab; c.translate(px, py); if (!s.calm) c.rotate(Math.sin((j.pokal - STEHT) * 4) * 0.025); c.scale(k, k);
    // dunkler Hof, der genau der Fischkontur folgt: hebt den Pokal vom Licht ab
    const hof = s.calm ? an : smooth((j.pokal - STEHT) / 0.4); c.globalAlpha = j.ab * hof * 0.8; blit(c, layer("ts-pokalhof" + j.i, -176, -148, 176, 138, b => { b.fillStyle = ["#6b2430", "#0b3a72"][j.i]; for (const [x, y] of POKAL) { b.beginPath(); b.ellipse(x * 1.22, y * 1.22, 21, 14, 0, 0, TAU); b.fill(); } })); c.globalAlpha = j.ab;
    blit(c, layer("ts-pokal" + j.i, -170, -142, 170, 132, b => { for (const [x, y] of POKAL) { b.save(); b.translate(x * 1.22, y * 1.22); b.scale(x > 0 ? -1.15 : 1.15, 1.15); leuchtfisch(b, j.i); b.restore(); } })); c.restore(); return;
  }
  for (let i = 0; i < (j.pokal > 0 ? POKAL.length : schnell ? 0 : RUHIG); i++) {
    const zieht = i < RUHIG, [u, v] = streu(i + 5), w = smooth((j.pokal - i % 13 * 0.035) / 0.6) * j.ab; if (!zieht && w <= 0.01) continue;
    // Ruheplatz: locker gestreutes Band, das langsam nach rechts zieht, oder neben dem Bild
    const rx = zieht ? ((u * 900 + t * (20 + i % 5)) % (W + 300)) - 150 : M + (i % 2 ? 1 : -1) * (W / 2 + 80 + v * 200), ry = zieht ? py + 20 + ((v - 0.5) * 190 + Math.sin(rx * 0.006 + i % 4) * 34) * k : FT - 60 - v * 330 * k;
    const x = rx + (px + POKAL[i][0] * 1.22 * k - rx) * w, y = ry + (py + POKAL[i][1] * 1.22 * k - ry) * w - Math.sin(w * Math.PI) * 40 * k;
    c.save(); c.translate(x, y); c.scale(k * (w > 0.5 && POKAL[i][0] > 0 || w > 0 && w <= 0.5 && px < x ? -1 : 1), k);   // im Pokal schauen beide Hälften zur Mitte
    if (w < 0.5 && zieht && !schnell) { c.globalAlpha = 0.5 * (1 - w * 2); blit(c, layer("ts-blass", -14, -9, 14, 9, b => { b.fillStyle = "#a9b4f4"; b.beginPath(); poly([[-5, 0], [-12, -6.4], [-12, 6.4]])(b); b.fill(); b.beginPath(); ell(1.6, 0, 9.2, 5.6)(b); b.fill(); b.fillStyle = "rgba(30,30,90,.6)"; b.beginPath(); b.arc(5.6, -1.1, 1.5, 0, TAU); b.fill(); })); }
    if (w > 0) { c.globalAlpha = Math.min(1, w * 2.5); c.scale(0.8 + 0.35 * w, 0.8 + 0.35 * w); blit(c, layer("ts-fisch" + j.i, -17, -11, 17, 11, b => leuchtfisch(b, j.i))); }
    c.restore();
  }
}

// ---------- Hindernisse (Maße genau wie die Physik) ----------
/** Luftblase mit Glanz, aus dem Speicher */
function blase(c, x, y, r, a = 1) {
  const l = layer("ts-blase", -24, -24, 24, 24, b => { b.fillStyle = "rgba(200,244,255,.32)"; b.beginPath(); b.arc(0, 0, 20, 0, TAU); b.fill(); b.strokeStyle = "rgba(236,252,255,.95)"; b.lineWidth = 3.6; b.stroke(); b.fillStyle = "rgba(255,255,255,.9)"; b.beginPath(); b.ellipse(-7.2, -8, 5.2, 3, -0.7, 0, TAU); b.fill(); });
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(r / 20, r / 20); blit(c, l); c.restore();
}
/** Blasensäule über einem Glutschlot: Breite o.w, von o.top bis zum Boden. Vor dem Ausbruch glüht der Schlot auf */
function saeule(c, o, q, t, el, s) {
  const g = geyserState(o, el), on = g.active, x = q.x, w = o.w, H = G - o.top, k = on ? clamp(g.ph / 0.35, 0, 1) * clamp((o.on - g.ph) / 0.35, 0, 1) : 0, tt = s.calm ? el : t;
  const glut = on ? 1 : g.warn ? 0.55 + 0.35 * Math.sin(tt * 8) : 0.3, b = s.view && s.view.b;
  licht(c, x, G - 14, w * 1.5, "255,120,110", 0.75 * glut, 0.6);
  if (k > 0) {   // Auftrieb: leuchtender Schlauch, unten warm, mit welligen Rändern; ein Bild, das leise atmet
    c.save(); c.globalAlpha = k; c.translate(x, G); c.scale(1 + Math.sin(tt * 6 + x) * 0.035, 1); blit(c, layer(`ts-schlauch${w}x${H}`, -w / 2 - 6, -H, w / 2 + 6, 0, z => {
      z.fillStyle = lin(z, -H, 0, [[0, "rgba(120,226,255,0)"], [0.16, "rgba(120,226,255,.42)"], [0.7, "rgba(120,214,255,.46)"], [1, "rgba(255,160,150,.6)"]]); z.fillRect(-w / 2 + 3, -H, w - 6, H);
      z.lineCap = z.lineJoin = "round"; z.beginPath(); for (const d of [-1, 1]) for (let y = -18; y >= 40 - H; y -= 12) { const X = d * (w / 2 - 4 + Math.sin(y * 0.05) * 3); if (y === -18) z.moveTo(X, y); else z.lineTo(X, y); }
      z.strokeStyle = "rgba(24,70,140,.5)"; z.lineWidth = 8; z.stroke(); z.strokeStyle = "rgba(214,248,255,.95)"; z.lineWidth = 3.6; z.stroke();
    })); c.restore();
  }
  const n = (on ? 17 : g.warn ? 8 : 4) * (schnell ? 0.6 : 1);
  for (let i = 0; i < n; i++) {
    const [u, v] = streu(i + 1), ph = (tt * (on ? 0.7 + i % 4 * 0.12 : 0.2) + v) % 1, r = (on ? 7 + i % 5 * 3.4 : 4 + i % 3 * 2) * (0.7 + ph * 0.5), X = x + (u - 0.5) * (w - r * 2.4) + Math.sin(tt * 3 + i * 2) * 3 * (1 - Math.abs(u - 0.5) * 2), Y = G - 22 - ph * (H - 30);
    const frei = b ? clamp((Math.hypot(b.x - X, b.y - Y) - b.r - r) / 70, 0.18, 1) : 1;   // nah am Ball blasser, damit er klar bleibt
    blase(c, X, Y, r, Math.min(1, (1 - ph) * 3) * frei);
  }
  c.fillStyle = "#ffd08a"; for (let i = 0; i < (on ? 9 : 3); i++) { const [u, v] = streu(i + 40), ph = (tt * (0.5 + i % 3 * 0.12) + v) % 1; c.globalAlpha = (1 - ph) * (0.4 + glut * 0.6); c.beginPath(); c.arc(x + (u - 0.5) * w * 0.7 + Math.sin(tt * 4 + i) * 5, G - 18 - ph * (on ? 230 : 70), 3.4 - ph * 1.6, 0, TAU); c.fill(); } c.globalAlpha = 1;
  if (on && b && Math.abs(b.x - x) < w / 2 + b.r && b.y > o.top - b.r) platzen(c, b, tt);
  blit(c, layer("ts-schlot" + w, -w * 0.72, -34, w * 0.72, 12, z => {
    const hw = w / 2; shape(z, a => { a.moveTo(-hw * 1.32, 6); a.quadraticCurveTo(-hw * 1.02, -8, -hw * 0.86, -21); a.lineTo(-hw * 0.4, -17); a.lineTo(0, -21); a.lineTo(hw * 0.42, -17); a.lineTo(hw * 0.86, -21); a.quadraticCurveTo(hw * 1.02, -8, hw * 1.32, 6); a.closePath(); }, lin(z, -22, 6, [[0, "#7d5a8e"], [1, "#3f2c63"]]), INK, 4.5);
    z.strokeStyle = "#ff8f5e"; z.lineWidth = 3.4; z.beginPath(); z.moveTo(-hw * 0.7, 2); z.lineTo(-hw * 0.55, -7); z.lineTo(-hw * 0.62, -14); z.moveTo(hw * 0.2, 3); z.lineTo(hw * 0.3, -6); z.lineTo(hw * 0.16, -13); z.moveTo(hw * 0.72, 2); z.lineTo(hw * 0.66, -8); z.stroke(); shape(z, ell(0, -21, hw * 0.84, 6.5), "#5a1f3a", INK, 4);
  }), x, G);
  c.fillStyle = `rgba(255,${150 + glut * 60 | 0},${100 + glut * 40 | 0},${0.35 + glut * 0.6})`; c.beginPath(); c.ellipse(x, G - 20.5, w * 0.36, 3.8, 0, 0, TAU); c.fill();
}
/** Blasen zerplatzen rund um den Ball */
function platzen(c, b, t) {
  c.lineCap = "round"; c.strokeStyle = "#c9f0ff"; for (let i = 0; i < 4; i++) {
    const ph = (t * 1.6 + i * 0.37) % 1, a = i * 2.4 + Math.floor(t * 1.6 + i * 0.37) * 1.3, X = b.x + Math.cos(a) * (b.r + 24), Y = b.y + Math.sin(a) * (b.r + 24);
    if (ph < 0.45) { blase(c, X, Y, 4 + ph * 14, 0.5); continue; }
    const p = (ph - 0.45) / 0.55; c.globalAlpha = (1 - p) * 0.6; c.lineWidth = 2.6; c.beginPath(); for (let n = 0; n < 6; n++) { const w = n / 6 * TAU, r = 10 + p * 10; c.moveTo(X + Math.cos(w) * r, Y + Math.sin(w) * r); c.lineTo(X + Math.cos(w) * (r + 6), Y + Math.sin(w) * (r + 6)); } c.stroke(); c.globalAlpha = 1;
  }
}
/** Hindernisqualle: Schirm genau so groß wie der Physik-Kreis (Mitte q, Radius o.r), staucht sich beim Treffer */
function qualle(c, o, q, t, calm) {
  const r = o.r, hit = clamp(1 - (t - (o.hitT ?? -9)) / 0.35, 0, 1), tt = calm ? 1 : t, p = calm ? 0 : Math.sin(t * 2.6 + o.cx);
  c.save(); c.translate(q.x, q.y); licht(c, 0, 0, r * (2.7 + hit), "255,120,210", 0.75 + hit * 0.25); c.lineCap = c.lineJoin = "round";
  strang(c, z => { for (let i = 0; i < 5; i++) { const X = (i / 4 - 0.5) * r * 1.25, l = i % 2 ? 1.15 : 0.8; z.moveTo(X, r * 0.5); z.bezierCurveTo(X + Math.sin(tt * 3 + i) * 7, r * (0.9 + l * 0.2), X + Math.sin(tt * 3 + i + 1.3) * 9, r * (1.1 + l * 0.6), X * 0.8 + Math.sin(tt * 3 + i + 2.2) * 9, r * (1.2 + l)); } }, "#ffb0e2", 5, INK, 2.4);
  c.scale(1 + hit * 0.16 + p * 0.025, 1 - hit * 0.14 - p * 0.025);
  const dom = b => { b.moveTo(-r * 0.93, r * 0.38); b.arc(0, 0, r, Math.PI - 0.39, 0.39); for (let i = 0; i < 4; i++) { const a = 0.93 - i * 0.465; b.quadraticCurveTo(r * (a - 0.11), r * 0.86, r * (a - 0.2325), r * 0.66); b.quadraticCurveTo(r * (a - 0.35), r * 0.86, r * (a - 0.465), i === 3 ? r * 0.38 : r * 0.62); } b.closePath(); };
  c.strokeStyle = "#fff0fa"; c.lineWidth = 12; c.beginPath(); dom(c); c.stroke();   // heller Umriss wie bei den Köpfen: gehört zum Spiel, nicht zum Publikum
  shape(c, dom, lin(c, -r, r * 0.8, [[0, "#ffd0ef"], [0.4, "#ff6fc6"], [1, "#d83c9c"]]), INK, 4.5); c.strokeStyle = "rgba(255,240,250,.85)"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r - 5, Math.PI * 1.08, Math.PI * 1.62); c.stroke();
  c.fillStyle = "rgba(255,255,255,.6)"; for (const [X, Y, R] of [[0.3, -0.62, 0.11], [0.62, -0.3, 0.08]]) { c.beginPath(); c.arc(X * r, Y * r, R * r, 0, TAU); c.fill(); }
  c.fillStyle = INK; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * r * 0.34, r * 0.02, r * 0.12, r * (hit > 0.2 ? 0.04 : 0.17), 0, 0, TAU); c.fill(); }
  c.fillStyle = "#fff"; if (hit <= 0.2) for (const d of [-1, 1]) { c.beginPath(); c.arc(d * r * 0.34 - 1.2, -r * 0.05, r * 0.045, 0, TAU); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 2.8; c.beginPath(); c.arc(0, r * 0.18, r * 0.15, 0.2, Math.PI - 0.2); c.stroke(); c.restore();
}
/** Schatztruhe, genau w × h: aus dem Spalt unter dem Deckel leuchten Kristalle */
function truhe(c, x, y, w, h, t, calm) {
  const puls = calm ? 0.7 : 0.7 + 0.3 * Math.sin(t * 1.8 + x);
  c.fillStyle = "rgba(20,10,60,.35)"; c.beginPath(); c.ellipse(x + w / 2, G + 3, w * 0.6, 8, 0, 0, TAU); c.fill();
  blit(c, layer(`ts-truhe${w}x${h}`, -6, -6, w + 6, h + 8, b => {
    const d = h * 0.42; shape(b, box(0, d, w, h - d + 2, [2, 2, 6, 6]), lin(b, d, h, [[0, "#b8713f"], [1, "#7c452c"]]), INK, 4.5); b.strokeStyle = "rgba(50,24,20,.5)"; b.lineWidth = 3; b.beginPath(); b.moveTo(4, h * 0.77); b.lineTo(w - 4, h * 0.77); b.stroke();
    shape(b, box(0, 0, w, d, [15, 15, 2, 2]), lin(b, 0, d, [[0, "#e0a062"], [1, "#9d5c36"]]), INK, 4.5); b.fillStyle = "rgba(255,240,200,.75)"; b.beginPath(); box(12, 4, w - 24, 5, 3)(b); b.fill();
    b.fillStyle = "#123c4c"; b.fillRect(3, d - 3, w - 6, 11); b.fillStyle = "#8dffe0"; b.fillRect(3, d - 1, w - 6, 7);
    for (const [u, hh, a] of [[0.26, 15, -0.25], [0.36, 20, 0.12], [0.68, 19, -0.1], [0.77, 13, 0.3]]) { b.save(); b.translate(w * u, d + 7); b.rotate(a); shape(b, poly([[-5, 0], [-5.5, -hh * 0.65], [0, -hh], [5.5, -hh * 0.65], [5, 0]]), lin(b, -hh, 0, [[0, "#f0fff9"], [1, "#52e0bd"]]), INK, 2.8); b.restore(); }
    for (const u of [0.06, 0.83]) shape(b, box(w * u, 1.5, w * 0.11, h, 2), linX(b, w * u, w * (u + 0.11), [[0, "#ffdc78"], [1, "#d08f2c"]]), INK, 3); shape(b, box(w / 2 - 12, d - 7, 24, 27, 5), "#ffd45e", INK, 3.5); b.fillStyle = INK; b.beginPath(); b.arc(w / 2, d + 4, 4, 0, TAU); b.fill(); b.fillRect(w / 2 - 2, d + 4, 4, 9);
  }), x, y);
  licht(c, x + w / 2, y + h * 0.42, w * 0.72, "110,255,214", 0.5 * puls, 0.55);
}
