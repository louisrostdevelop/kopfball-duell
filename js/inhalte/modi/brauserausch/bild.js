// Brause-Bucht: Hinter jedem Tor steht die Flasche eines Spielers mit seinem Kopf auf dem Etikett, dahinter geht eine halbe
// Zitrone auf. Der Pegel ist die Super-Leiste: Korken fest, Korken hebt sich, Schaumkrone, Knall. Mandarinen und
// Heidelbeeren feuern ihre Seite an. Alles rechnet aus Spielstand und Bildzeit, die Wiederholung zeigt dasselbe.
import { bauschwolke, blit, box, clamp, COL, drawHead, ell, eo, feldX, FT, G, glow, INK, inside, JUBEL, layer, lin, linX, poly, rng, shape, shoeGeo, smooth, star, streu, TAU, TEAMFARBE, TEAM_RGB, trn, W } from "../../zeichnen.js";

const HIMMEL = "#12b5cb", HIMBEER = "#ff4f7b", SCHAUM_TIEF = "#ffd9b0";
const SAFT = [["#ffc067", "#ff7d1f", "#d64a0b"], ["#8df6ff", "#24c9ee", "#0a82ba"]];
const RUNTER = 0.3;       // so schnell fällt der Pegel nach dem Knall (s)
const SPRUDEL = 1.9;      // so lange sprudelt sie danach (die Einblendung des Supers verdeckt die erste Sekunde)
const ZU = 2.2;           // dann sitzt ein neuer Korken

// ---------- Schaum ----------
/** Alle Ballen [x, y, r] als eine Fläche, um dr größer */
function kreise(c, ballen, dr = 0) { c.beginPath(); for (const [x, y, r] of ballen) { c.moveTo(x + r + dr, y); c.arc(x, y, r + dr, 0, TAU); } c.fill(); }
/** Schaum aus Ballen: eine gemeinsame Kontur, warmer Schatten unten, weiß oben */
function schaum(c, ballen, lw = 4, rand = INK) {
  if (rand) { c.fillStyle = rand; kreise(c, ballen, lw); }
  c.fillStyle = SCHAUM_TIEF; kreise(c, ballen);
  c.fillStyle = "#fff"; kreise(c, ballen.map(([x, y, r]) => [x - r * 0.06, y - r * 0.14, r * 0.86]));
}
function blase(c, x, y, r, a = 1) {
  c.globalAlpha = a; c.fillStyle = "rgba(255,255,255,.32)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = Math.max(1.5, r * 0.22); c.stroke();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, r * 0.24, 0, TAU); c.fill(); c.globalAlpha = 1;
}

/** Dieselbe Blase aus dem Zwischenbild, für alles, was je Bild schwebt */
function schwebt(c, x, y, r, a) { if (a < 0.02) return; c.globalAlpha = Math.min(1, a); c.save(); c.translate(x, y); c.scale(r / 12, r / 12); blit(c, layer("brauserausch-blase", -15, -15, 15, 15, b => blase(b, 0, 0, 12))); c.restore(); c.globalAlpha = 1; }

// ---------- Kulisse ----------
/** Halbe Zitrone als Sonne: ruhig im Ton, dünne Kontur, weiches Licht */
function zitrone(b, R) {
  const x = W / 2, y = FT + 8, r = 248;
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0); b.clip();
  b.fillStyle = "rgba(255,255,226,.16)"; for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 9; b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a - 0.085) * 1500, y + Math.sin(a - 0.085) * 1500); b.lineTo(x + Math.cos(a + 0.085) * 1500, y + Math.sin(a + 0.085) * 1500); b.fill(); }
  glow(b, x, y, 620, "255,247,190", 0.85);
  shape(b, ell(x, y, r), "#ffdf5e", "#eab42c", 4); shape(b, ell(x, y, r - 20), "#fff8d6", null);
  for (let k = 0; k < 14; k++) {
    b.save(); b.translate(x, y); b.rotate((k + 0.5) * TAU / 14 + Math.PI / 2);
    b.beginPath(); b.moveTo(0, -24); b.lineTo(39, -186); b.quadraticCurveTo(38, -214, 0, -216); b.quadraticCurveTo(-38, -214, -39, -186); b.closePath();
    b.fillStyle = lin(b, -216, -20, [[0, "#ffe883"], [1, "#fff0ac"]]); b.fill(); b.strokeStyle = "rgba(255,255,255,.7)"; b.lineWidth = 3; b.stroke();
    b.fillStyle = "rgba(255,255,255,.5)"; for (const [dx, dy, l] of [[-14, -168, 15], [10, -140, 11], [-4, -106, 9]]) { b.beginPath(); b.ellipse(dx, dy, 3.4, l, 0.1, 0, TAU); b.fill(); }
    b.restore();
  }
  b.restore();
}
/** Eiswürfel: Vorder-, Ober- und Seitenfläche, darin eingefroren eine Himbeere, ein Minzblatt oder nichts */
function eis(b, x, y, s, rot, was, fern) {
  const line = fern ? "rgba(70,150,180,.55)" : INK, lw = fern ? 3 : 5, d = s * 0.42;
  b.save(); b.translate(x, y); b.rotate(rot); b.lineJoin = "round";
  shape(b, poly([[-s, -s], [-s + d, -s - d], [s + d, -s - d], [s, -s]]), fern ? "#e6fbf8" : "#ffffff", line, lw);
  shape(b, poly([[s, -s], [s + d, -s - d], [s + d, s - d], [s, s]]), fern ? "#a9e2de" : "#7fd3e6", line, lw);
  shape(b, box(-s, -s, 2 * s, 2 * s, s * 0.12), lin(b, -s, s, fern ? [[0, "#dcf8f4"], [1, "#b9ebe4"]] : [[0, "#effdff"], [0.55, "#c4f1f8"], [1, "#94dcec"]]), line, lw);
  if (was === "beere") { b.globalAlpha = 0.9; for (const [dx, dy] of [[-0.3, -0.12], [0, -0.2], [0.3, -0.12], [-0.17, 0.12], [0.17, 0.12], [0, 0.36], [0, 0.04]]) shape(b, ell(dx * s, dy * s + s * 0.1, s * 0.2), "#ff6d92", "#c2305a", 2.5); shape(b, star(0, -0.24 * s, s * 0.1, s * 0.3), "#49b56b", "#256b45", 2.5); }
  if (was === "minze") { b.globalAlpha = 0.85; for (const [dx, a] of [[-0.2, -0.5], [0.22, 0.5]]) { shape(b, ell(dx * s, 0, s * 0.22, s * 0.46, a), "#5fce86", "#2c8b5b", 2.5); b.strokeStyle = "rgba(255,255,255,.6)"; b.lineWidth = 2; b.beginPath(); b.moveTo(dx * s - Math.sin(-a) * s * 0.34, Math.cos(a) * s * 0.34); b.lineTo(dx * s + Math.sin(-a) * s * 0.34 * -1, -Math.cos(a) * s * 0.34); b.stroke(); } }
  b.globalAlpha = 1; b.fillStyle = "rgba(255,255,255,.78)"; b.beginPath(); box(-s * 0.8, -s * 0.78, s * 0.2, s * 0.9, s * 0.1)(b); b.fill(); b.beginPath(); b.arc(-s * 0.7, s * 0.34, s * 0.1, 0, TAU); b.fill();
  b.restore();
}
function halm(b, x, d) {
  const y0 = FT + 10, knick = [x + d * 20, 172], ende = [x + d * 84, 130];
  const bahn = () => { b.beginPath(); b.moveTo(x, y0); b.lineTo(...knick); b.lineTo(...ende); };
  b.save(); b.lineCap = "butt"; b.lineJoin = "round";
  for (const [w, col] of [[34, INK], [24, "#fff"]]) { b.lineWidth = w; b.strokeStyle = col; bahn(); b.stroke(); }
  // Streifen quer zur Röhre
  b.strokeStyle = HIMBEER; b.lineWidth = 13;
  const quer = (a, e, n) => { const l = Math.hypot(e[0] - a[0], e[1] - a[1]), ux = (e[0] - a[0]) / l, uy = (e[1] - a[1]) / l; for (let k = 0.5; k < n; k++) { const px = a[0] + ux * l * k / n, py = a[1] + uy * l * k / n; b.beginPath(); b.moveTo(px - uy * 12 - ux * 5, py + ux * 12 - uy * 5); b.lineTo(px + uy * 12 + ux * 5, py - ux * 12 + uy * 5); b.stroke(); } };
  quer([x, y0], knick, 6); quer(knick, ende, 3);
  b.strokeStyle = "rgba(11,20,55,.16)"; b.lineWidth = 7; b.beginPath(); b.moveTo(x + d * 8, y0); b.lineTo(knick[0] + d * 8, knick[1] + 4); b.stroke();
  shape(b, ell(...ende, 5, 12, d * -0.56), "#7a2140", INK, 4);
  b.restore();
}
/** Brandung am hinteren Feldrand */
function brandung(b, x0, x1) {
  const r = rng(41), ballen = []; for (let x = x0; x < x1;) { const q = r(9, 21); ballen.push([x, FT + 4 - q * 0.15, q]); x += q * r(0.9, 1.5); }
  b.save(); b.beginPath(); b.rect(x0, FT - 60, x1 - x0, 60 + 11); b.clip(); schaum(b, ballen, 4); b.restore();
  b.fillStyle = "rgba(6,70,70,.28)"; b.fillRect(x0, FT + 11, x1 - x0, 7);
}
/** Himbeerbrause unter dem Feld, der Schaum darauf ist unregelmäßig und hat Lücken */
function ufer(b, R) {
  const y = G + 36, w = R.x1 - R.x0, r = rng(97);
  b.fillStyle = lin(b, y, R.y1, [[0, "#f5557f"], [0.35, "#bf2c62"], [1, "#5f123b"]]); b.fillRect(R.x0, y, w, R.y1 - y);
  for (let i = 0; i < 60; i++) blase(b, r(R.x0, R.x1), y + 26 + r() * r() * Math.max(20, R.y1 - y), r(2, 6), 0.4);
  const ballen = []; for (let x = R.x0; x < R.x1;) { const q = r(6, 19), tief = 0.5 + 0.5 * Math.sin(x * 0.006 + 1) * Math.sin(x * 0.0171); ballen.push([x, y + tief * 9, q * (0.6 + tief * 0.6)]); if (r() < 0.22) ballen.push([x + r(-8, 8), y + 14 + tief * 16, r(5, 11)]); x += q * r(0.8, 1.35); }
  b.save(); b.beginPath(); b.rect(R.x0, y - 3, w, 80); b.clip(); schaum(b, ballen, 4); b.restore();
  b.fillStyle = INK; b.fillRect(R.x0, y - 4, w, 5);
}

// ---------- Fans ----------
/** Mandarine (0) oder Heidelbeere (1), Augäpfel leer: die Pupillen folgen dem Ball */
function fanBild(b, art, jubel) {
  const k = art ? "#4a6fe0" : "#ff9a2b", tief = art ? "#2e49a8" : "#dd6a10";
  if (jubel) for (const d of [-1, 1]) { b.lineCap = "round"; b.strokeStyle = INK; b.lineWidth = 11; b.beginPath(); b.moveTo(d * 22, 2); b.lineTo(d * 38, -20); b.stroke(); b.strokeStyle = k; b.lineWidth = 5; b.stroke(); }
  shape(b, ell(0, 0, 27, 25), lin(b, -25, 25, [[0, k], [1, tief]]), INK, 4.5);
  if (art) shape(b, star(0, -22, 5, 12, 5, -Math.PI / 2, 0.55), "#2e49a8", INK, 3);
  else { shape(b, ell(9, -31, 12, 6, -0.45), "#4fc26f", INK, 3); shape(b, box(-3, -31, 6, 9, 2), "#8a5a2b", INK, 2.5); b.fillStyle = "rgba(180,70,0,.35)"; for (const [x, y] of [[-17, 9], [16, 12], [20, 0], [-6, 17]]) { b.beginPath(); b.arc(x, y, 1.7, 0, TAU); b.fill(); } }
  b.fillStyle = "rgba(255,255,255,.45)"; b.beginPath(); b.ellipse(-15, -12, 4, 7, 0.7, 0, TAU); b.fill();
  for (const d of [-1, 1]) { shape(b, ell(d * 9, -4, 7.5, 8.5), "#fff", INK, 2.5); b.fillStyle = "rgba(255,90,120,.55)"; b.beginPath(); b.ellipse(d * 18, 7, 4.5, 3, 0, 0, TAU); b.fill(); }
  if (jubel) shape(b, c => { c.moveTo(-8, 6); c.quadraticCurveTo(0, 9, 8, 6); c.quadraticCurveTo(6, 18, 0, 18); c.quadraticCurveTo(-6, 18, -8, 6); }, "#8c1f3f", INK, 2.5);
  else { b.beginPath(); b.arc(0, 5, 6, 0.3, Math.PI - 0.3); b.lineWidth = 3; b.strokeStyle = INK; b.stroke(); }
}
const PLAETZE = [[424, 1.2, 0.1], [478, 1.02, 1.7], [628, 1.22, 3.1], [684, 1, 4.4], [738, 1.12, 5.2]];
function fans(c, s, voll) {
  const ball = s.view?.b, bx = ball ? ball.x : W / 2, by = ball ? ball.y : 300;
  for (const seite of [0, 1]) for (const [x0, k, ph] of PLAETZE) {
    const tor = s.goalI === seite && s.goalT < JUBEL, x = seite ? W - feldX(x0) : feldX(x0);
    // im Takt hüpfen: beim Tor hoch, mit voller Flasche ein bisschen
    const hub = s.calm ? (tor ? 12 : 0) : tor ? Math.abs(Math.sin(s.goalT * 7 + ph)) * 30 : voll[seite] ? Math.abs(Math.sin(s.t * 5 + ph)) * 9 : Math.sin(s.t * 1.3 + ph) * 2;
    c.save(); c.translate(x, FT - 19 - hub); c.scale(k, k);
    blit(c, layer(`brauserausch-fan${seite}${tor || voll[seite] ? "j" : ""}`, -46, -44, 46, 32, b => fanBild(b, seite, tor || voll[seite])));
    const a = Math.atan2(by - FT, bx - x), dx = Math.cos(a) * 3, dy = Math.sin(a) * 3;
    c.fillStyle = INK; c.beginPath(); for (const d of [-9, 9]) { c.moveTo(d + dx + 4, dy - 4); c.arc(d + dx, dy - 4, 4, 0, TAU); } c.fill();
    c.restore();
  }
  // Brandung noch einmal davor: Sie sitzen im Schaum
  blit(c, layer("brauserausch-brandung", s.x0, FT - 24, s.x1, FT + 20, b => brandung(b, s.x0, s.x1)));
}

// ---------- Flaschen ----------
// Maße um den Fuß (0, 0), nach oben negativ: bauchig, damit Hals und Korken am Handy unter der Anzeige bleiben
const BREIT = 88, HALS = 31, SCHULTER = -132, KRAGEN = -204, MUND = -240, BODEN = -10;
const umriss = (d = 0) => q => {
  const w = BREIT - d, h = HALS - d; q.moveTo(-h, MUND); q.lineTo(-h, KRAGEN); q.bezierCurveTo(-h, KRAGEN + 36, -w, SCHULTER - 34, -w, SCHULTER + 8); q.lineTo(-w, -24); q.quadraticCurveTo(-w, -d, -w + 24, -d);
  q.lineTo(w - 24, -d); q.quadraticCurveTo(w, -d, w, -24); q.lineTo(w, SCHULTER + 8); q.bezierCurveTo(w, SCHULTER - 34, h, KRAGEN + 36, h, KRAGEN); q.lineTo(h, MUND); q.closePath();
};
/** Halbe Breite des Innenraums auf Höhe y */
const weite = y => (y > SCHULTER + 8 ? BREIT : y < KRAGEN ? HALS : HALS + (BREIT - HALS) * smooth((y - KRAGEN) / (SCHULTER + 8 - KRAGEN))) - 8;
/** Pegel 0..1 → Höhe des Spiegels */
const spiegel = k => BODEN - k * (BODEN - MUND - 12);

function glasHinten(b, i) {
  b.fillStyle = "rgba(4,50,60,.34)"; b.beginPath(); b.ellipse(i ? -10 : 10, 2, 122, 15, 0, 0, TAU); b.fill();
  shape(b, umriss(3), linX(b, -BREIT, BREIT, [[0, "rgba(120,205,215,.75)"], [0.22, "rgba(236,255,255,.62)"], [0.7, "rgba(214,250,250,.5)"], [1, "rgba(88,178,196,.8)"]]), null);
}
function saft(b, i) {
  const [hell, mitte, tief] = SAFT[i], r = rng(61 + i);
  inside(b, umriss(8), () => {
    b.fillStyle = linX(b, -BREIT, BREIT, [[0, tief], [0.16, mitte], [0.42, hell], [0.68, mitte], [1, tief]]); b.fillRect(-BREIT, MUND, 2 * BREIT, -MUND);
    b.fillStyle = lin(b, -90, 0, [[0, "rgba(0,0,40,0)"], [1, "rgba(40,0,30,.3)"]]); b.fillRect(-BREIT, -90, 2 * BREIT, 90);
    for (let k = 0; k < 26; k++) blase(b, r(-72, 72), r(-200, -14), r(1.6, 4), 0.55);
  });
}
/** Kopf des Spielers auf dem Etikett; voll lacht er */
function glasVorn(b, i, kopf, froh) {
  const p = umriss();
  inside(b, p, () => {   // dunkler Rand des Glases und Lichtkanten
    b.lineWidth = 17; b.strokeStyle = "rgba(8,60,90,.3)"; b.beginPath(); umriss()(b); b.stroke();
    b.lineWidth = 9; b.strokeStyle = "rgba(255,255,255,.5)"; b.beginPath(); umriss(8)(b); b.stroke();
  });
  // Etikett um die Rundung
  const e = q => { q.moveTo(-BREIT + 3, -116); q.quadraticCurveTo(0, -106, BREIT - 3, -116); q.lineTo(BREIT - 3, -34); q.quadraticCurveTo(0, -24, -BREIT + 3, -34); q.closePath(); };
  shape(b, e, linX(b, -BREIT, BREIT, [[0, "#d8c9b4"], [0.25, "#fffaf0"], [0.75, "#fff4e2"], [1, "#cdb9a4"]]), INK, 4);
  inside(b, e, () => { b.lineWidth = 7; b.strokeStyle = TEAMFARBE[i]; for (const y of [-104, -40]) { b.beginPath(); b.moveTo(-BREIT, y - 2); b.quadraticCurveTo(0, y + 8, BREIT, y - 2); b.stroke(); } });
  shape(b, ell(0, -71, 48, 47), "#fff", INK, 4); shape(b, ell(0, -71, 41, 40), TEAMFARBE[i], null);
  b.fillStyle = "rgba(255,255,255,.3)"; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; b.beginPath(); b.moveTo(0, -71); b.arc(0, -71, 41, a, a + TAU / 16); b.fill(); }
  if (kopf) drawHead(b, kopf, 0, -68, 29, { dir: i ? -1 : 1, look: i ? Math.PI : 0, mood: froh ? "happy" : "" }); else shape(b, star(0, -69, 14, 31), "#fff", INK, 4);
  // Kontur, Ring am Hals, Glanz, Tropfen
  shape(b, p, null, INK, 6.5);
  shape(b, box(-HALS - 6, MUND - 2, 2 * HALS + 12, 17, 7), linX(b, -HALS, HALS, [[0, SAFT[i][2]], [0.35, SAFT[i][0]], [1, SAFT[i][2]]]), INK, 4.5);
  b.fillStyle = "rgba(255,255,255,.82)"; b.beginPath(); b.moveTo(-70, -126); b.quadraticCurveTo(-68, -158, -46, -174); b.quadraticCurveTo(-36, -178, -40, -166); b.quadraticCurveTo(-57, -152, -58, -126); b.closePath(); b.fill();
  b.beginPath(); box(-23, -214, 8, 30, 4)(b); b.fill(); b.beginPath(); box(-72, -24, 12, 10, 5)(b); b.fill();
  b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); box(66, -148, 7, 26, 4)(b); b.fill();
  const r = rng(17 + i); for (let k = 0; k < 13; k++) { const y = r(-176, -8), x = r(-0.86, 0.86) * weite(y); if (y > -122 && y < -28) continue; const q = r(2.4, 5); shape(b, ell(x, y, q, q * 1.25), "rgba(235,255,255,.85)", "rgba(11,60,90,.55)", 1.6); }
}
function korkenBild(b) {
  shape(b, poly([[-19, -4], [19, -4], [15, 34], [-15, 34]]), linX(b, -19, 19, [[0, "#b9793e"], [0.4, "#e3a867"], [1, "#a96730"]]), INK, 4.5);
  shape(b, box(-25, -23, 50, 21, 9), linX(b, -25, 25, [[0, "#d99a58"], [0.35, "#ffd9a0"], [1, "#c5823f"]]), INK, 4.5);
  b.fillStyle = "rgba(110,60,20,.5)"; for (const [x, y] of [[-8, 12], [6, 20], [2, 6], [-4, 26], [12, -12], [-14, -10]]) { b.beginPath(); b.arc(x, y, 1.9, 0, TAU); b.fill(); }
}
const korken = (c, x, y, rot) => { c.save(); c.translate(x, y); c.rotate(rot); blit(c, layer("brauserausch-korken", -30, -28, 30, 40, korkenBild)); c.restore(); };

/** Schaumkrone: Kuppel über dem Mund, läuft beidseits über die Schulter; k = wie weit sie steht */
const KRONE = [[0, -22, 26], [-22, -10, 21], [22, -12, 22], [-37, 5, 18], [38, 3, 18], [-42, 21, 16], [43, 18, 15], [-46, 37, 14.5], [47, 32, 13], [-52, 52, 14], [54, 45, 12.5], [-62, 66, 13], [64, 60, 12.5], [-69, 82, 12], [70, 76, 9], [-73, 99, 9.5]];
const krone = (c, k, t) => schaum(c, KRONE.filter((_, n) => n < 3 + k * 13).map(([x, y, r], n) => [x * (0.6 + 0.4 * k), MUND + 2 + y * (y > 0 ? k : 1), r * (0.5 + 0.5 * k) * (1 + 0.07 * Math.sin(t * 3 + n * 1.9))]), 4);
/** Die volle Krone als Bildfolge: Sie wabert langsam, 16 Zwischenbilder je Runde sehen aus wie fließend */
const KRONE_T = TAU / 3, kroneBild = t => { const n = Math.floor((t / KRONE_T % 1) * 16); return layer("brauserausch-krone" + n, -100, MUND - 60, 100, -20, b => krone(b, 1, n * KRONE_T / 16)); };
/** Fontäne aus dem Mund: g Sekunden seit Beginn, dauer, h Höhe: ein dichter Strahl, oben fällt der Schaum nach beiden Seiten */
function fontaene(c, g, dauer, h, n) {
  const ab = smooth((dauer - g) / (dauer * 0.6)), an = eo(g / 0.25), hoch = h * an * (0.35 + 0.65 * ab), ballen = [];
  for (let k = 0; k < 5; k++) ballen.push([Math.sin(g * 16 + k * 2) * k * 1.4, MUND - 4 - hoch * k / 5, 19 + k * 1.6]);
  for (let k = 0; k < n; k++) {
    const [u, v] = streu(k), ph = (g * 1.25 + v) % 1, q = u * 2 - 1;
    ballen.push([q * 104 * ph ** 0.8, MUND - hoch - 26 + 34 * Math.abs(q) - 60 * ph * (1 - ph) + 150 * ph * ph, (25 - 17 * ph) * (0.7 + 0.4 * v)]);
  }
  schaum(c, ballen.map(([x, y, r]) => [x, y, r * (0.3 + 0.7 * ab)]), 4);
}

/** Flasche der Seite i mit allem, was lebt; spar: niedrige Grafik (höchstens 6 Blasen) */
function flasche(c, i, s, spar) {
  const p = s.view?.p?.[i] || s.st?.p?.[i], z = s.z, d = i ? -1 : 1, x = i ? W - feldX(268) : feldX(268), y = FT + 34, k = clamp((y - (s.top ?? -140) - 14) / 316, 0.86, 1.4), t = s.calm ? 1 : s.t;
  const bild = (name, ...a) => blit(c, layer("brauserausch-" + name, ...a, k));   // in der gezeigten Größe scharf
  const probe = p?.meter === undefined, meter = probe ? (i ? 66 : 100) : p.meter, voll = probe ? !i : p.full, g = z ? z.knall[i] : 99;
  const pegel = Math.max(meter / 100, 1 - eo(g / RUNTER)), tor = s.goalT < 2.6 && !s.still, tau = clamp((meter - 80) / 20, 0, 1);
  // Schwappen: nach dem Knall stark, nach jedem Schuss ein wenig
  const b = s.view?.b, wippe = s.calm ? 0 : 1.6 * Math.sin(t * 2.1 + i) + 13 * Math.exp(-g * 2.4) * Math.sin(g * 15) + (b?.ltk === "kick" ? 5 * Math.exp(-(b.tch ?? 9) * 4) * Math.sin((b.tch ?? 9) * 17) * d : 0);
  c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = c.lineCap = "round";
  // Licht durch die Brause auf dem Rasen, voll leuchtet die Flasche
  c.globalAlpha = 0.35 + 0.6 * pegel; bild("licht" + i, -90, -8, 220, 60, q => glow(q, 64, 26, 150, TEAM_RGB[i], 0.56, 0.22));
  if (voll) { c.globalAlpha = 0.8 + (s.calm ? 0 : 0.2 * Math.sin(t * 5)); bild("schein" + i, -200, -320, 200, 20, q => glow(q, 0, -130, 200, i ? "150,245,255" : "255,214,130", 0.62)); }
  c.globalAlpha = 1;
  const ruettel = !s.calm && voll ? Math.sin(t * 15) * 0.008 : 0; if (ruettel) c.rotate(ruettel);
  bild("glas" + i, -130, MUND - 6, 130, 20, q => glasHinten(q, i));
  const ys = spiegel(clamp(pegel, 0, 1)), w = weite(ys);
  c.save(); c.beginPath(); c.moveTo(-BREIT, 4); c.lineTo(-BREIT, ys - wippe); c.quadraticCurveTo(-BREIT / 2, ys - wippe * 1.1 - 3, 0, ys); c.quadraticCurveTo(BREIT / 2, ys + wippe * 1.1 + 3, BREIT, ys + wippe); c.lineTo(BREIT, 4); c.clip();
  bild("saft" + i, -BREIT, MUND, BREIT, 0, q => saft(q, i));
  const n = spar ? 6 : voll ? 18 : 12, tempo = voll ? 0.85 : 0.4, hoch = BODEN - ys;
  c.strokeStyle = "rgba(255,255,255,.95)"; c.fillStyle = "rgba(255,255,255,.4)"; c.lineWidth = 1.8; c.beginPath();
  for (let n1 = 0; n1 < n; n1++) { const [u, v] = streu(n1 + 1), ph = (v + t * tempo * (0.6 + 0.5 * u)) % 1, by = BODEN - 6 - ph * hoch, r = 2.6 + (n1 % 4) * 1.3 + ph * 1.6, bx = (u * 2 - 1) * (weite(by) - 7) + Math.sin(t * 3 + n1) * 2; c.moveTo(bx + r, by); c.arc(bx, by, r, 0, TAU); }
  c.fill(); c.stroke(); c.restore();
  // Spiegel: heller Ring mit Schaumperlen am Rand, ab 80 Prozent werden sie dichter
  if (pegel > 0.02 && pegel < 0.99) {
    c.save(); c.translate(0, ys); c.rotate(clamp(wippe / BREIT, -0.2, 0.2)); shape(c, ell(0, 0, w, w * 0.085 + 2), SAFT[i][0], "rgba(255,255,255,.9)", 2.5);
    c.fillStyle = "#fff"; c.beginPath(); const m = Math.round(w / 7); for (let q = 0; q <= m; q++) { const bx = (q / m * 2 - 1) * (w - 3), r = 2.4 + (q * 7 % 4) + tau * 4; c.moveTo(bx + r, 1); c.arc(bx, 1, r, 0, TAU); } c.fill(); c.restore();
  }
  const ch = p?.ch || ""; bild(`vorn${i}${ch}${voll ? "v" : ""}`, -BREIT - 14, MUND - 8, BREIT + 14, 6, q => glasVorn(q, i, ch, voll));
  // Korken und Schaum: drei Stufen mit eigener Silhouette
  if (tor) { if (s.calm) krone(c, 1, 0); else fontaene(c, s.goalT, 2.6, s.goalI === i ? 74 : 40, spar ? 10 : 20); }
  else if (g < ZU && s.calm) { krone(c, 0.35, 0); korken(c, d * (BREIT + 34), -16, d * 1.45); }
  else if (g < ZU) {
    if (g < SPRUDEL) fontaene(c, g, SPRUDEL, 62, spar ? 8 : 16);
    else { const f = (g - SPRUDEL) / (ZU - SPRUDEL); korken(c, 0, MUND - 12 - (1 - f * f) * 130, (f - 1) * 0.9 * d); }
  } else if (voll) { blit(c, kroneBild(t)); korken(c, 8 * d, MUND - 58 + (s.calm ? 0 : Math.sin(t * 7) * 3), 0.24 * d + (s.calm ? 0 : Math.sin(t * 9) * 0.05)); }
  else {
    const hub = tau && 6 + tau * 14, wackel = s.calm ? 0 : Math.sin(t * 17) * 0.09 * tau;
    if (tau > 0) schaum(c, [-1, 0, 1].map(q => [q * 17, MUND - 2 - (q ? 0 : 3), 8 + tau * 7]), 3.5);
    korken(c, 0, MUND - 12 - hub, wackel);
    if (tau > 0 && !spar) for (let q = 0; q < 5; q++) { const ph = (t * 1.1 + q / 5) % 1; schwebt(c, (q - 2) * 15 * (0.6 + ph), MUND - 24 - ph * 58, 2.5 + (q % 3) * 1.5, tau * (1 - ph)); }
  }
  c.restore();
  // Der Korken fliegt im hohen Bogen in die Schaumkante, nie vor das Feld
  const u = g / 1.35; if (u >= 1 || s.calm || tor) return;
  const y0 = y + MUND * k - 30; c.save(); c.beginPath(); c.rect(s.x0, s.y0, s.x1 - s.x0, FT - s.y0 - 2); c.clip();
  korken(c, x + d * u * 190, y0 + (FT + 24 - y0) * u - 640 * u * (1 - u), d * g * 9); c.restore();
}
const volleFlasche = s => [0, 1].map(i => !!s.view?.p?.[i]?.full);

// ---------- Schaumspur hinter dem Super ----------
const SPUR = 0.42, ABSTAND = 19;   // so lange hält ein Schaumballen (s), so dicht liegen sie
let spur = [];
/** Folgt dem gezeichneten Ball, auch in der Wiederholung; springt er oder die Uhr, beginnt sie neu */
function schaumspur(c, s) {
  const b = s.view.b, t = s.t;
  if (spur[0] && (t < spur[0].t || Math.hypot(b.x - spur[0].x, b.y - spur[0].y) > 220)) spur = [];
  // gleicher Abstand auf der Bahn, gleich wie viele Bilder je Sekunde gezeichnet werden
  for (let v = spur[0]; b.fx; v = spur[0]) {
    const weg = v ? Math.hypot(b.x - v.x, b.y - v.y) : ABSTAND, u = v ? ABSTAND / weg : 1; if (weg < ABSTAND) break;
    spur.unshift(v ? { x: v.x + (b.x - v.x) * u, y: v.y + (b.y - v.y) * u, r: b.r, t: v.t + (t - v.t) * u, n: v.n + 1 } : { x: b.x, y: b.y, r: b.r, t, n: 0 });
    if (!v) break;
  }
  spur = spur.filter(q => t - q.t < SPUR); if (!spur.length) return;
  // beidseits ein Schaumrand: am Ball dicht, nach hinten schmaler, zuletzt einzelne Bläschen
  const ballen = [];
  for (const q of spur) {
    if (!s.fein && q.n % 2) continue;
    const k = 1 - (t - q.t) / SPUR;
    for (const d of [-1, 1]) { const [u, v] = streu(q.n * 2 + (d > 0)), r = q.r * (0.38 + 0.32 * u) * Math.sqrt(k); if (v < k * 1.9) ballen.push([q.x, q.y + d * q.r * (0.62 + 0.3 * k + (0.7 - 0.55 * k) * (v - 0.3)) + (1 - k) * 8, r]); }
  }
  schaum(c, ballen, s.fein ? 3 : 0, s.fein ? INK : null);
}

// Szenen fürs Labor: jede Stufe der Flasche und die großen Momente
const satt = (p, v) => Object.assign(p, { meter: v, full: v >= 100 });
const lage = (st, W1, a, b, ball) => { Object.assign(st.p[0], { x: W1 * a }); Object.assign(st.p[1], { x: W1 * b }); Object.assign(st.b, { vx: 0, vy: 0, ...ball, x: W1 * ball.x }); };

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0;
    b.fillStyle = lin(b, Math.min(R.y0, -60), FT, [[0, "#0b9dbd"], [0.4, HIMMEL], [0.78, "#6fdcc6"], [1, "#c9f0b4"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    zitrone(b, R);
    for (const [x, y, k] of [[330, -40, 1], [1470, -86, 1.15], [90, 96, 0.7], [1690, 70, 0.75], [700, -150, 0.7], [1120, -190, 0.6]]) { b.globalAlpha = 0.9; bauschwolke(b, feldX(x), y, k); b.globalAlpha = 1; }
    // Eis in zwei Tiefen: hinten blass, vorn wenige große Würfel mit Früchten
    for (const [x, s, r] of [[96, 60, 0.12], [500, 58, -0.1], [588, 38, 0.2], [1175, 38, -0.2], [1264, 58, 0.1], [1668, 60, -0.12]]) eis(b, feldX(x), FT - s * 0.72, s, r, "", true);
    for (const d of [-1, 1]) halm(b, W / 2 + d * feldX(334), -d);
    for (const [x, s, r, was] of [[30, 72, -0.14, "beere"], [548, 47, 0.1, "minze"], [1216, 47, -0.1, "beere"], [1734, 72, 0.14, "minze"]]) eis(b, feldX(x), FT - s * 0.62, s, r, was, false);
    pitch(b, R, "#2fbf8a", "#3acb96", null); fieldLines(b, "rgba(255,255,255,.88)", R);
    b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(255,246,180,.3)"], [1, "rgba(255,246,180,0)"]]); b.beginPath(); b.ellipse(W / 2, FT, 420, 84, 0, 0, Math.PI); b.fill();
    front(b, R, "#35c490", "#7c1746", "", true); ufer(b, R); brandung(b, R.x0, R.x1);
  },
  mid(c, s) {
    if (s.still && !s.st) return;   // ruhender Hintergrund der schnellen Grafik: Lebendes kommt in lite dazu
    const voll = s.still ? [true, false] : volleFlasche(s), t = s.calm ? 1 : s.t;
    // Bläschen steigen am Himmel auf
    for (let k = 0; k < 9; k++) { const [u, v] = streu(k + 3), ph = (v + t * 0.045 * (0.6 + u)) % 1; schwebt(c, s.x0 + (s.x1 - s.x0) * ((u * 3.7) % 1) + Math.sin(t * 0.8 + k) * 9, FT - 20 - ph * 520, 4 + (k % 4) * 2.4, 0.75 * Math.sin(ph * Math.PI)); }
    fans(c, s, voll);
    for (const i of [0, 1]) flasche(c, i, s, false);
    // am Ufer platzt ab und zu eine Blase
    if (!s.still) for (let k = 0; k < 7; k++) { const u = (t * 0.22 + k / 7) % 1, n = Math.floor(t * 0.22 + k / 7) * 7 + k, x = s.x0 + (s.x1 - s.x0) * streu(n)[0], r = 7 + (n % 3) * 3; if (u < 0.8) schwebt(c, x, G + 40 - 4 * u, r * smooth(u / 0.5), 1); else { c.strokeStyle = `rgba(255,255,255,${(1 - u) * 4})`; c.lineWidth = 3; c.beginPath(); for (let a = 0; a < 6; a++) { const q = a * TAU / 6, o = r + (u - 0.8) * 60; c.moveTo(x + Math.cos(q) * o, G + 37 + Math.sin(q) * o); c.lineTo(x + Math.cos(q) * (o + 5), G + 37 + Math.sin(q) * (o + 5)); } c.stroke(); } }
  },
  lite(c, s) { fans(c, s, volleFlasche(s)); for (const i of [0, 1]) flasche(c, i, s, true); },
  hinten(c, s) { schaumspur(c, s); },
  // Volle Flasche: Der Schuh schäumt in Teamfarbe, so sieht man es ohne Blick nach hinten
  amSpieler(c, p, s) {
    if (!p.full) return;
    const g = shoeGeo(p), t = s.calm ? 0 : s.t, r = g.rs, x = g.x + g.ux * (g.hl + r * 0.5), y = g.y + g.uy * (g.hl + r * 0.5), d = g.ux < 0 ? -1 : 1;
    blit(c, layer("brauserausch-schuh" + p.i, -90, -90, 90, 90, b => glow(b, 0, 0, 90, TEAM_RGB[p.i], 0.8)), x, y);
    const ballen = [[0.1, 0.1, 0.95], [-0.95, 0.45, 0.62], [0.95, 0.5, 0.6], [0.75, -0.55, 0.66], [-0.45, -0.75, 0.6], [0.2, -1.15, 0.46]].map(([dx, dy, q], k) => [x + d * dx * r, y + dy * r, r * q * (1 + 0.09 * Math.sin(t * 6 + k * 2))]);
    c.fillStyle = INK; kreise(c, ballen, 7); c.fillStyle = TEAMFARBE[p.i]; kreise(c, ballen, 4.5); schaum(c, ballen, 0, null);
    if (!s.calm) for (let k = 0; k < (s.fein ? 5 : 2); k++) { const ph = (t * 0.9 + k / 5) % 1; schwebt(c, x + Math.sin(k * 2.4 + t * 2) * r * 1.5, y - r - ph * 62, 2.6 + (k % 3) * 1.6, 1 - ph); }
  },
  ereignis(e, fx) {
    const weiss = "rgba(255,255,255,.9)";
    if (e.k === "brauserausch-knall") { fx.burst("dust", e.x, e.y + 34, { n: 16, col: weiss }); fx.punch(0.02); }
    if (e.k === "brauserausch-voll") fx.burst("dust", e.x, e.y + 46, { n: 8, col: weiss });
    if (e.k === "brauserausch-konter") fx.burst("text", e.x, e.y - 112, { text: trn("modus.brauserausch.konter"), col: COL.gold, size: 34 });
  },
  szenen: [
    { name: "halb-fastvoll", w: { koepfe: ["kalle", "yuki"] }, stelle(st, B) { satt(st.p[0], 52); satt(st.p[1], 84); lage(st, B, 0.36, 0.66, { x: 0.5, y: 260 }); }, bild: 24, takte: 60 },
    { name: "voll", w: { koepfe: ["kalle", "yuki"] }, stelle(st, B) { satt(st.p[0], 100); satt(st.p[1], 58); lage(st, B, 0.36, 0.68, { x: 0.5, y: 300 }); }, bild: 30, takte: 120 },
    { name: "schuss", w: { koepfe: ["nala", "tank"] }, stelle(st, B) { satt(st.p[0], 100); satt(st.p[1], 70); lage(st, B, 0.3, 0.8, { x: 0.3, y: 590 }); Object.assign(st.b, { x: st.p[0].x + 74 }); Object.assign(st.p[0], { lgS: 1, lgT: 0, lgD0: 0 }); }, bild: 26, takte: 110 },
    { name: "spur", w: { koepfe: ["emo", "max"] }, stelle(st, B) { satt(st.p[0], 100); satt(st.p[1], 86); lage(st, B, 0.24, 0.88, { x: 0.24, y: 560 }); Object.assign(st.b, { x: st.p[0].x + 74 }); Object.assign(st.p[0], { lgS: 1, lgT: 0, lgD0: 0 }); }, bild: 72, takte: 110 },
    { name: "schuss-rechts", w: { koepfe: ["bolt", "yuki"] }, stelle(st, B) { satt(st.p[0], 40); satt(st.p[1], 100); lage(st, B, 0.2, 0.7, { x: 0.7, y: 590 }); Object.assign(st.b, { x: st.p[1].x - 74 }); Object.assign(st.p[1], { lgS: 1, lgT: 0, lgD0: 0 }); }, bild: 26, takte: 110 },
  ],
});
