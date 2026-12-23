// Scheibenwischer: Spielfeld ist die nasse rote Motorhaube, dahinter die riesige Windschutzscheibe. Vor dem Schlag ist
// alles beschlagen (mit gemaltem Smiley), hinter dem Blatt strahlt der Sonnenuntergang. Was im Weg fliegt, fliegt mit.
import * as K from "../kit.js";
const { star, FT, G, INK, M, TAU, W, at, at3, box, circ, clamp, ell, glow, inside, layer, blit, lin, linX, mix, poly, rng, schatten, shape, smooth, strich, tiefe } = K;

// ---------- Takt ----------
const TAKT = 2.4, START = 1.75, FEGT = 0.42, AUSSCHLAG = 1.0, R1 = 490, R0 = 6;   // Fächer: Radius außen und innen
const DREH = [M - 365, M + 365], DY = 322;
/** Winkel der Wischer (0 = senkrecht, positiv = rechts), Richtung, Fortschritt des Schlags und Zucken davor */
function takt(t) {
  const n = Math.floor((t - START + 0.7) / TAKT), r = n % 2 ? -1 : 1, u = t - START - n * TAKT, k = clamp(u / FEGT, 0, 1);
  const zuck = u < 0 && u > -0.42 ? Math.sin(u * 32) * 0.035 : 0, nach = u > FEGT ? Math.sin((u - FEGT) * 26) * Math.exp(-(u - FEGT) * 9) * 0.05 : 0;
  return { n, r, u, k, w: r * (-AUSSCHLAG + 2 * AUSSCHLAG * smooth(k) + nach) + zuck, tempo: u > 0 && u < FEGT ? Math.sin(k * Math.PI) : 0 };
}
const faecher = (px, r1 = R1, r0 = R0, a = -AUSSCHLAG - 0.05, b = AUSSCHLAG + 0.05) => c => { c.moveTo(px + Math.sin(a) * r0, DY - Math.cos(a) * r0); c.arc(px, DY, r1, a - Math.PI / 2, b - Math.PI / 2); c.arc(px, DY, r0, b - Math.PI / 2, a - Math.PI / 2, true); c.closePath(); };
const zwickel = c => { c.moveTo(DREH[0], DY); c.lineTo(DREH[0] + 230, 80); c.lineTo(DREH[1] - 230, 80); c.lineTo(DREH[1], DY); c.closePath(); };
const beide = c => { for (const x of DREH) faecher(x)(c); zwickel(c); };
/** Zeichnen überall außer in diesen Formen */
const ohne = (c, formen, draw) => { c.save(); for (const f of formen) { c.beginPath(); c.rect(-200, -400, W + 400, 900); f(c); c.clip("evenodd"); } draw(); c.restore(); };

// ---------- Ballweg ----------
const BR = 34, TREFF = [652, -52], ZIEL = [1195, 622], SCHLAG = 1.955, FALL = 0.52;   // Zeiten im Takt von lage()
const flug = u => [mix(TREFF[0], ZIEL[0], u), TREFF[1] - 200 * u + (ZIEL[1] - TREFF[1] + 200) * u * u];
/** Wie weit der Ball ist: das Blatt reißt ihn ruckartig mit, danach fliegt er gleichmäßig */
const weit = v => v < SCHLAG ? 0 : v < 2 ? 0.3 * (v - SCHLAG) / (2 - SCHLAG) : Math.min(1, 0.3 + 0.7 * (v - 2) / (FALL - 0.05));
/** Zeit im Takt von lage(), aus dem Stand der Wischer */
const imTakt = tk => tk.u + START;

// ---------- Kulisse ----------
/** Haus in der Ferne: nur Flächen, ohne Kontur, damit es hinter Ball und Wischern zurücktritt */
function haus(b, x, y, w, h, col, dach, fenster, seite) {
  b.fillStyle = col; b.fillRect(x, y, w, h);
  if (dach === "spitz") { b.beginPath(); b.moveTo(x - 8, y + 1); b.lineTo(x + w / 2, y - w * 0.4); b.lineTo(x + w + 8, y + 1); b.fill(); } else b.fillRect(x - 7, y - 10, w + 14, 14);
  if (dach === "tank") { b.fillRect(x + w * 0.3, y - 26, 5, 18); b.fillRect(x + w * 0.62, y - 26, 5, 18); b.beginPath(); box(x + w * 0.22, y - 58, w * 0.5, 34, 6)(b); b.fill(); }
  b.fillStyle = "rgba(255,226,170,.28)"; b.fillRect(seite > 0 ? x + w - 16 : x, y + 4, 16, h);
  b.fillStyle = "rgba(255,226,150,.62)"; for (const [i, j] of fenster) { b.beginPath(); box(x + 20 + i * 44, y + 24 + j * 52, 22, 28, 4)(b); b.fill(); }
}
/** Der klare Blick: goldener Sonnenuntergang nach dem Regen über einer blassen Stadt */
function klar(b) {
  b.fillStyle = lin(b, -200, 250, [[0, "#ff8fa6"], [0.42, "#ffb98a"], [0.8, "#ffe39a"], [1, "#fff0b8"]]); b.fillRect(0, -270, W, 610);
  // Sonne mit Strahlen, tief über der Straße
  b.save(); b.translate(M, 150); for (let i = 0; i < 16; i++) { b.rotate(TAU / 16); b.fillStyle = "rgba(255,248,200,.2)"; b.beginPath(); b.moveTo(0, 0); b.lineTo(-70, -760); b.lineTo(70, -760); b.fill(); } b.restore();
  glow(b, M, 150, 430, "255,250,210", 1); b.fillStyle = "#fff8d2"; b.beginPath(); b.arc(M, 150, 168, 0, TAU); b.fill();
  b.fillStyle = "#fbb98f"; b.beginPath(); b.moveTo(0, 230); for (const [x, h] of [[0, 130], [560, 96], [650, 60], [722, 34], [800, 14], [962, 14], [1040, 40], [1110, 70], [1190, 110], [W, 130]]) { b.lineTo(x, 230 - h); b.lineTo(x + 66, 230 - h); } b.lineTo(W, 260); b.lineTo(0, 260); b.fill();
  haus(b, 392, 44, 124, 230, "#f3a08f", "spitz", [[1, 1]], 1); haus(b, 262, -40, 146, 320, "#e88d92", "tank", [[0, 1], [2, 2]], 1); haus(b, 110, 30, 164, 250, "#d98099", "flach", [[1, 0], [2, 2]], 1);
  haus(b, 1262, 60, 116, 220, "#f3a08f", "flach", [[1, 1]], -1); haus(b, 1362, 4, 140, 280, "#e88d92", "spitz", [[0, 1], [1, 3]], -1); haus(b, 1490, 40, 180, 250, "#d98099", "flach", [[1, 0], [2, 2]], -1);
  // nasse Straße, in der sich die Sonne spiegelt
  b.fillStyle = lin(b, 205, 300, [[0, "#f7a58f"], [1, "#a8658f"]]); b.beginPath(); b.moveTo(M - 80, 205); b.lineTo(M + 80, 205); b.lineTo(1540, 310); b.lineTo(222, 310); b.fill();
  b.fillStyle = "rgba(255,244,190,.8)"; for (const [x, y, w] of [[M - 6, 216, 120], [M + 10, 232, 190], [M - 14, 249, 250]]) { b.beginPath(); b.ellipse(x, y, w / 2, 4, 0, 0, TAU); b.fill(); }
}
/** Armaturenbrett im warmen Innenlicht: steht vor dem Dackel */
function armatur(b) {
  const p = k => { k.moveTo(-20, 262); k.quadraticCurveTo(M, 222, W + 20, 262); k.lineTo(W + 20, 340); k.lineTo(-20, 340); k.closePath(); }; shape(b, p, lin(b, 236, 292, [[0, "#c46a5c"], [1, "#5c2a5c"]]), INK, 6);
  b.beginPath(); b.moveTo(-20, 270); b.quadraticCurveTo(M, 230, W + 20, 270); strich(b, 5, "#ffcf8f");
}
/** Beschlagene Scheibe: Regenlila mit wenigen großen, weichen Lichtern */
function beschlag(b) {
  b.fillStyle = lin(b, -270, 320, [[0, "#3b2a80"], [0.5, "#6550b0"], [1, "#8d6cc4"]]); b.fillRect(-20, -290, W + 40, 640);
  for (const [x, y, q, f] of [[190, -120, 92, "255,196,110"], [70, 150, 84, "255,150,190"], [400, -230, 70, "190,150,255"], [1010, -236, 70, "190,150,255"], [1380, -225, 70, "190,150,255"], [1590, -130, 96, "255,196,110"], [1690, 140, 84, "255,150,190"], [420, 60, 90, "255,190,150"], [1300, 40, 80, "190,170,255"], [1450, 210, 80, "255,190,150"]]) { b.fillStyle = `rgba(${f},.2)`; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); glow(b, x, y, q * 1.25, f, 0.42); }
  const r = rng(77); for (let i = 0; i < 46; i++) tropfen(b, r(40, W - 40), r(-250, 290), r(4, 9), 0.55);
}
/** Mit dem Finger in den Beschlag gemalt: jeder Wisch löscht ihn, danach ist er mit neuer Miene wieder da */
function smiley(b, x, y, n, frisur) {
  if (frisur && x) return at(b, x, y + 26, 0, 0.74, () => smiley(b, 0, 0, n, frisur));   // mit Frisur etwas kleiner, sonst stößt sie an den Fächerrand
  const m = ((n % 4) + 4) % 4, l = c => {
    c.moveTo(x + 74, y); c.arc(x, y, 74, 0, TAU * 0.985);
    if (m === 1) for (const z of [-26, 26]) { c.moveTo(x + z - 12, y - 14); c.quadraticCurveTo(x + z, y - 32, x + z + 12, y - 14); }                        // vergnügt
    else if (m === 3) { c.moveTo(x - 38, y - 18); c.lineTo(x - 14, y - 18); c.moveTo(x + 26, y - 28); c.lineTo(x + 26, y - 8); }                           // zwinkert
    else for (const z of [-26, 26]) { c.moveTo(x + z, y - 28); c.lineTo(x + z, y - 8); }
    if (m === 2) { c.moveTo(x + 13, y + 32); c.arc(x, y + 32, 13, 0, TAU * 0.98); } else { c.moveTo(x - 38, y + 18); c.quadraticCurveTo(x, y + 60, x + 38, y + 18); }   // staunt oder lacht
    if (m === 3) { c.moveTo(x + 6, y + 40); c.quadraticCurveTo(x + 14, y + 66, x + 26, y + 34); }
    if (frisur === "stachel") { c.moveTo(x - 66, y - 34); for (const [i, h] of [[-58, 92], [-36, 72], [-22, 116], [0, 78], [22, 116], [36, 72], [58, 92], [66, 34]]) c.lineTo(x + i, y - h); }
    if (frisur === "knoten") for (const z of [-1, 1]) { c.moveTo(x + z * 58 + 30, y - 76); c.arc(x + z * 58, y - 76, 30, 0, TAU * 0.98); }
    c.moveTo(x - 45, y + 62); c.lineTo(x - 45, y + 98); c.moveTo(x + 22, y + 74); c.lineTo(x + 22, y + 118);
  };
  b.beginPath(); l(b); strich(b, 19, "rgba(60,36,120,.4)"); strich(b, 12, "#e3b8b4"); tropfen(b, x - 45, y + 102, 9, 1); tropfen(b, x + 22, y + 122, 10, 1);
}
function tropfen(b, x, y, q, a = 1) { b.fillStyle = `rgba(50,24,110,${0.5 * a})`; b.beginPath(); b.ellipse(x, y + 1.5, q, q * 1.2, 0, 0, TAU); b.fill(); b.fillStyle = `rgba(214,212,255,${0.7 * a})`; b.beginPath(); b.ellipse(x, y, q * 0.86, q * 1.05, 0, 0, TAU); b.fill(); b.fillStyle = `rgba(255,255,255,${a})`; b.beginPath(); b.arc(x - q * 0.28, y - q * 0.4, q * 0.3, 0, TAU); b.fill(); }
/** Wulst aus Wasser: nur um das, was schon gewischt ist. Wo das Blatt noch hinwill, steht bloß eine zarte Tropfenspur */
function wulst(c, tk) {
  const a = tk.u <= 0 ? 0 : 1 - trocken(tk); if (a < 0.02) return; const weg = gewischt(tk); c.save(); c.beginPath(); c.rect(-60, -290, W + 120, 610); c.clip(); c.globalAlpha = a;
  DREH.forEach((x, i) => ohne(c, [faecher(x, R1 - 3, R0, ...weg[i]), faecher(DREH[1 - i], R1, R0, ...weg[1 - i])], () => {
    const [v, b] = weg[i], fuss = tk.r > 0 ? v : b; c.beginPath(); c.arc(x, DY, R1, v - Math.PI / 2, b - Math.PI / 2); if (Math.abs(fuss) < 1.2) { c.moveTo(x + Math.sin(fuss) * 60, DY - Math.cos(fuss) * 60); c.lineTo(x + Math.sin(fuss) * R1, DY - Math.cos(fuss) * R1); }
    strich(c, 20, "rgba(44,22,100,.5)"); strich(c, 13, "#c9c6ff"); strich(c, 5, "#fff");
  }));
  c.restore(); if (tk.k >= 1) return;
  const i = tk.r > 0 ? 1 : 0; for (const [d, q] of [[0.2, 9], [0.33, 7], [0.45, 5.5], [0.56, 4]]) { const w = tk.w + tk.r * d; if (Math.abs(w) < AUSSCHLAG) tropfen(c, DREH[i] + Math.sin(w) * R1, DY - Math.cos(w) * R1, q, 0.8); }
}
/** Rote Karosserie um die Scheibe: Dachkante, Säulen, Außenspiegel */
function rahmen(b) {
  for (const s of [1, -1]) {
    b.save(); if (s < 0) { b.translate(W, 0); b.scale(-1, 1); }
    // draußen neben dem Auto
    const aussen = c => { c.moveTo(-10, -280); c.lineTo(140, -280); c.quadraticCurveTo(48, -20, -14, 200); c.closePath(); };
    shape(b, aussen, lin(b, -270, 200, [[0, "#2a1660"], [1, "#6a3796"]]), null); inside(b, aussen, () => { for (const [x, y, q, f] of [[30, -190, 36, "255,190,84"], [10, -40, 28, "255,132,176"]]) { glow(b, x, y, q * 2, f, 0.4); b.fillStyle = `rgba(${f},.3)`; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); } });
    const saeule = c => { c.moveTo(128, -280); c.quadraticCurveTo(38, -10, -34, 340); c.lineTo(28, 340); c.quadraticCurveTo(94, 0, 196, -228); c.lineTo(M + 3, -262); c.lineTo(M + 3, -290); c.lineTo(128, -290); c.closePath(); };
    shape(b, saeule, "#d61f38", null);
    b.beginPath(); b.moveTo(128, -280); b.quadraticCurveTo(38, -10, -34, 340); strich(b, 7, INK);
    b.beginPath(); b.moveTo(140, -262); b.quadraticCurveTo(52, 0, -12, 320); strich(b, 8, "#ff7f7d");
    // Gummidichtung
    b.beginPath(); b.moveTo(30, 340); b.quadraticCurveTo(94, 0, 188, -216); b.quadraticCurveTo(192, -228, 214, -231); b.quadraticCurveTo(500, -258, M + 2, -262); strich(b, 20, INK); strich(b, 5, "#6a5a9a");
    b.restore();
  }
  b.fillStyle = "#d61f38"; b.fillRect(M - 12, -290, 24, 15);
}
function wasserkasten(b) {
  // schwarze Blende unter der Scheibe, aus ihr kommen die Wischer
  const p = c => { c.moveTo(-20, 296); c.quadraticCurveTo(M, 268, W + 20, 296); c.lineTo(W + 20, FT + 8); c.lineTo(-20, FT + 8); c.closePath(); };
  shape(b, p, "#322a56", INK, 6); inside(b, p, () => { b.strokeStyle = "#15102f"; b.lineWidth = 6; b.lineCap = "round"; b.beginPath(); for (let x = 40; x < W; x += 26) { if (DREH.some(d => Math.abs(x - d) < 62)) continue; b.moveTo(x, 300); b.lineTo(x - 7, 318); } b.stroke(); });
  b.beginPath(); b.moveTo(-20, 300); b.quadraticCurveTo(M, 272, W + 20, 300); strich(b, 3, "rgba(190,170,255,.55)");
}
/** Motorhaube: gewölbte Fläche zwischen den Kotflügeln, vorn eine runde Kante mit Chromleiste */
function haube(b, R) {
  const kante = d => c => { c.moveTo(-60, 652 + d); c.quadraticCurveTo(M, 772 + d, W + 60, 652 + d); }, seite = c => { c.moveTo(150, FT); c.bezierCurveTo(70, 400, 6, 520, -26, 700); };
  const flaeche = c => { c.moveTo(150, FT); c.bezierCurveTo(70, 400, 6, 520, -26, 659); c.quadraticCurveTo(M, 772, W + 26, 659); c.bezierCurveTo(W - 6, 520, W - 70, 400, W - 150, FT); c.closePath(); };
  // Kotflügel und Bug darunter
  b.fillStyle = lin(b, FT, R.y1, [[0, "#8f1138"], [1, "#6a0a34"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  for (const x of [40, W - 40]) glow(b, x, 356, 120, "255,120,110", 0.55, 0.4);
  b.beginPath(); kante(8)(b); b.lineTo(W + 60, R.y1 + 80); b.lineTo(-60, R.y1 + 80); b.closePath(); b.fillStyle = "#2a1436"; b.fill();
  shape(b, flaeche, lin(b, FT, 720, [[0, "#c4183b"], [0.3, "#e32a3f"], [0.72, "#dc2140"], [1, "#a81139"]]), INK, 6);
  inside(b, flaeche, () => {
    // Wölbung: zu den Seiten fällt der Lack ab
    b.fillStyle = linX(b, 0, W, [[0, "rgba(84,4,60,.62)"], [0.24, "rgba(110,6,56,.12)"], [0.5, "rgba(110,6,56,0)"], [0.76, "rgba(110,6,56,.12)"], [1, "rgba(84,4,60,.62)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
    // ein großer, weicher Reflex: der Abendhimmel im Lack
    glow(b, M, 440, 860, "255,170,120", 0.95, 0.24); glow(b, M, 420, 560, "255,226,170", 0.6, 0.16);
    // zwei Sicken, leicht nach außen gebogen
    for (const z of [-1, 1]) {
      const g = (o, c) => { c.moveTo(M + z * (205 + o * 0.7), FT); c.quadraticCurveTo(M + z * (262 + o * 0.85), 500, M + z * (300 + o), 740); };
      b.beginPath(); b.moveTo(M + z * 205, FT); b.quadraticCurveTo(M + z * 262, 500, M + z * 300, 740); b.lineTo(M + z * 330, 740); b.quadraticCurveTo(M + z * 287, 500, M + z * 225, FT); b.closePath(); b.fillStyle = "rgba(108,4,52,.5)"; b.fill();
      b.beginPath(); g(0, b); strich(b, 6, "#ff9c8c");
    }
    // Lichtsaum entlang Seiten und Vorderkante
    b.beginPath(); seite(b); strich(b, 22, "rgba(255,140,125,.6)"); b.save(); b.translate(W, 0); b.scale(-1, 1); b.beginPath(); seite(b); strich(b, 22, "rgba(255,140,125,.6)"); b.restore();
    b.beginPath(); kante(-16)(b); strich(b, 12, "rgba(255,150,130,.75)");
    K.fieldLines(b, "#fff6dc", R);
    // wenige, große Regentropfen
    for (const [x, y, q] of [[330, 386, 11], [205, 470, 14], [92, 560, 15], [640, 420, 10], [380, 520, 15], [664, 560, 17], [250, 640, 20], [735, 660, 21], [M + 62, 398, 10], [M - 96, 470, 13], [1010, 600, 18], [1120, 420, 11], [1190, 545, 15], [1452, 392, 11], [1540, 476, 14], [1420, 560, 15], [1130, 676, 21], [1510, 640, 19], [1668, 566, 14], [470, 678, 18]]) { perle(b, x, y, q); if (x % 4 < 2) perle(b, x + q * 2, y + q * 0.7, q * 0.45); }
    b.fillStyle = lin(b, FT, FT + 24, [[0, "rgba(40,0,40,.7)"], [1, "rgba(40,0,40,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 24);
  });
  b.beginPath(); flaeche(b); strich(b, 6, INK);
  b.beginPath(); kante(12)(b); strich(b, 17, INK); strich(b, 8, "#d5dcf0"); b.beginPath(); kante(10)(b); strich(b, 2.5, "#fff");
}
function perle(b, x, y, q) {
  b.fillStyle = "rgba(90,0,48,.5)"; b.beginPath(); b.ellipse(x + q * 0.14, y + q * 0.24, q * 1.1, q * 0.74, 0, 0, TAU); b.fill();
  b.fillStyle = lin(b, y - q * 0.7, y + q * 0.7, [[0, "#c92a55"], [0.55, "#e07aa6"], [1, "#a9e4ff"]]); b.beginPath(); b.ellipse(x, y, q, q * 0.68, 0, 0, TAU); b.fill(); strich(b, 2, "rgba(190,236,255,.9)");
  b.fillStyle = "#fff"; b.beginPath(); b.ellipse(x - q * 0.36, y - q * 0.24, q * 0.3, q * 0.18, -0.3, 0, TAU); b.fill();
}

// ---------- Hinter der Scheibe ----------
function dackel(c, s, ball, tk) {
  const t = s.t; at(c, 860, 310, 0, 0.84, () => {
  // Kopf auf Feder: nach jedem Schlag wackelt er lange nach, beim Tor nickt er wild mit fliegenden Ohren
  const tor = s.st?.ph === "goal", nach = tk.u > 0 ? Math.exp(-tk.u * 1.8) : 0, x = 0, y = 0, dx = clamp((ball.x - 866) / 260, -1, 1), dy = clamp((ball.y - 130) / 230, -1, 1), wack = Math.sin(t * 13) * (tor ? 0.2 : 0.03 + nach * 0.13), nick = Math.sin(t * 15) * (tor ? 16 : nach * 5), ohr = tor ? 0.9 + Math.sin(t * 15) * 0.4 : nach * 0.3;
  const F = "#a9592b", D = "#7c3a22", H = "#e79a4f";
  shape(c, box(x - 84, y - 14, 168, 40, 14), "#ffcf5c", INK, 5);                    // Deckchen
  shape(c, k => { k.moveTo(x - 62, y); k.bezierCurveTo(x - 74, y - 70, x - 40, y - 104, x, y - 104); k.bezierCurveTo(x + 40, y - 104, x + 74, y - 70, x + 62, y); k.closePath(); }, F, INK, 6);
  shape(c, ell(x, y - 38, 30, 42), H, null); for (const s of [-1, 1]) shape(c, ell(x + s * 34, y - 4, 25, 14), H, INK, 5);
  shape(c, box(x - 36, y - 104, 72, 17, 8), "#2fb8c9", INK, 5); shape(c, ell(x, y - 82, 9), "#ffd84d", INK, 4);
  const kx = dx * 12 + wack * 60, ky = -135 + nick;                                 // Feder
  c.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40, w = k * TAU * 2.5; c[i ? "lineTo" : "moveTo"](kx * k + Math.cos(w) * 17, mix(-98, ky, k) + Math.sin(w) * 5); } strich(c, 11, INK); strich(c, 5, "#dfe6f6");
  at(c, kx, ky, dx * 0.2 + wack, 1, () => {
    const lx = dx * 16, ly = dy * 9;
    for (const s of [-1, 1]) at(c, s * 48, -78, -s * ohr + s * 0.12 - dx * 0.2, 1, () => { shape(c, k => { k.moveTo(-s * 14, -12); k.bezierCurveTo(s * 26, -22, s * 40, 40, s * 26, 74); k.bezierCurveTo(s * 14, 94, -s * 14, 84, -s * 14, 54); k.closePath(); }, D, INK, 6); });
    shape(c, k => { k.moveTo(-54, -60); k.bezierCurveTo(-54, -124, 54, -124, 54, -60); k.bezierCurveTo(54, -16, 30, 4, 0, 4); k.bezierCurveTo(-30, 4, -54, -16, -54, -60); k.closePath(); }, F, INK, 6);
    c.fillStyle = "rgba(255,205,140,.4)"; c.beginPath(); c.ellipse(-12, -94, 28, 10, -0.2, 0, TAU); c.fill();
    for (const s of [-1, 1]) { shape(c, ell(s * 21 + lx * 0.5, -66 + ly, 16, 18), "#fff", INK, 4.5); circ(c, s * 21 + lx * 0.95, -66 + ly * 1.9, 8.5); c.fillStyle = INK; c.fill(); circ(c, s * 21 + lx * 0.95 + 3, -69 + ly * 1.9, 3); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 6; c.strokeStyle = H; c.beginPath(); c.arc(s * 23 + lx * 0.4, -86 + ly, 9, -2.6, -0.5); c.stroke(); }
    shape(c, ell(lx * 1.2, -24 + ly, 31, 25), H, INK, 5); c.beginPath(); c.moveTo(lx * 1.3 - 14, -16 + ly); c.quadraticCurveTo(lx * 1.3, -4 + ly, lx * 1.3 + 14, -16 + ly); strich(c, 4.5, INK);
    shape(c, ell(lx * 1.5, -39 + ly, 14, 10), INK, null); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(lx * 1.5 - 4, -42 + ly, 4, 2.4, 0, 0, TAU); c.fill();
  });
  });
}
function duftbaum(c, t, tk, tor) {
  const x = 1146, y = -262, w = tk.w * -0.1 + Math.sin(t * 3.1) * 0.07 - 0.03 + (tor ? Math.sin(t * 15) * 0.16 : 0);   // beim Tor schaukelt ihn der Dackel mit
  at(c, x, y, w, 0.76, () => {
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 210); strich(c, 9, INK); strich(c, 3.5, "#fff0c8");
    c.translate(0, 206); shape(c, ell(0, 0, 9), "#ffe28a", INK, 4);
    const p = k => { k.moveTo(0, 2); k.lineTo(36, 52); k.lineTo(24, 54); k.lineTo(58, 104); k.lineTo(44, 107); k.lineTo(80, 164); k.lineTo(17, 164); k.lineTo(17, 190); k.lineTo(-17, 190); k.lineTo(-17, 164); k.lineTo(-80, 164); k.lineTo(-44, 107); k.lineTo(-58, 104); k.lineTo(-24, 54); k.lineTo(-36, 52); k.closePath(); };
    c.lineJoin = "round"; shape(c, p, "#7db64c", INK, 6);
    inside(c, p, () => { c.fillStyle = "#4f9145"; c.fillRect(-90, 150, 180, 50); c.beginPath(); c.moveTo(6, 0); c.lineTo(100, 0); c.lineTo(100, 170); c.lineTo(52, 170); c.fill(); c.fillStyle = "rgba(255,255,190,.35)"; c.beginPath(); c.ellipse(-14, 40, 7, 20, 0.6, 0, TAU); c.fill(); });
    // flau: hängende Lider, dicke Backen, Wellenmund, Schweißtropfen
    for (const s of [-1, 1]) { shape(c, ell(s * 19, 92, 14, 15), "#fff", INK, 4); circ(c, s * 19 - 1, 98, 5); c.fillStyle = INK; c.fill(); inside(c, ell(s * 19, 92, 13, 14), () => { c.fillStyle = "#4c9440"; c.fillRect(s * 19 - 16, 74, 32, 16); }); c.beginPath(); c.moveTo(s * 19 - 13, 90); c.lineTo(s * 19 + 13, 90); strich(c, 4, INK); c.beginPath(); c.moveTo(s * 9, 74); c.lineTo(s * 30, 80); strich(c, 4.5, INK); shape(c, ell(s * 42, 124, 15, 12), "#bfd97c", null); }
    c.beginPath(); c.moveTo(-23, 130); c.bezierCurveTo(-14, 118, -9, 142, 0, 130); c.bezierCurveTo(9, 118, 14, 142, 23, 130); strich(c, 6, INK);
    shape(c, k => { k.moveTo(47, 60); k.bezierCurveTo(62, 78, 56, 88, 47, 88); k.bezierCurveTo(38, 88, 33, 78, 47, 60); }, "#8fe0ff", INK, 3.5);
  });
}
// ---------- Mechanik ----------
/** 0 = frisch gewischt, 1 = wieder dicht */
const trocken = tk => tk.u <= 0 ? 1 : smooth((tk.u - FEGT - 0.6) / 0.8);
/** Winkelbereich je Wischer, der schon sauber ist */
const gewischt = tk => DREH.map((x, i) => { const w = tk.k >= 1 ? tk.r * (AUSSCHLAG + 0.05) : tk.w; return tk.r > 0 ? [i ? -1.7 : -AUSSCHLAG - 0.05, w] : [w, i ? AUSSCHLAG + 0.05 : 1.7]; });
/** Beschlag in den Fächern: hinter dem Blatt weg, davor noch dicht; nach dem Schlag läuft die Scheibe langsam wieder zu */
function nebel(c, tk, frisur) {
  const a = tk.k < 1 ? 1 : trocken(tk); if (a < 0.02) return;
  const L = layer("wischer-beschlag", 0, -270, W, FT, beschlag, 0.6), weg = tk.u > 0 && tk.k < 1 ? DREH.map((x, i) => faecher(x, R1, R0, ...gewischt(tk)[i])) : [], n = tk.n;
  inside(c, beide, () => ohne(c, weg, () => { c.globalAlpha = a; blit(c, L); if (tk.k < 1) smiley(c, tk.r > 0 ? 1512 : W - 1512, 34, n, frisur); else smiley(c, tk.r < 0 ? 1512 : W - 1512, 34, n + 1, frisur); }));
}
/** Zwei kräftige Bewegungsbögen hinter dem Blatt, davor eine runde, schäumende Bugwelle */
function schwall(c, px, tk, innen) {
  if (tk.tempo < 0.05) return;
  const k = tk.tempo;
  at(c, px, DY, tk.w, 1, () => {
    c.scale(tk.r, 1);
    for (const [q, n, br] of [[446, 0.72, 44], [innen, 0.62, 34]]) {   // Sicheln, die nach hinten spitz auslaufen
      const sichel = c => { for (let i = 0; i <= 20; i++) { const w = -n * k * (1 - i / 20), d = q + br / 2 * (i / 20); c[i ? "lineTo" : "moveTo"](Math.sin(w) * d, -Math.cos(w) * d); } for (let i = 20; i >= 0; i--) { const w = -n * k * (1 - i / 20), d = q - br / 2 * (i / 20); c.lineTo(Math.sin(w) * d, -Math.cos(w) * d); } c.closePath(); };
      c.beginPath(); sichel(c); strich(c, 9, "rgba(176,72,110,.55)"); c.fillStyle = "#fffaf0"; c.fill();
    }
    const B = [[14, -146, 17], [23, -178, 22], [32, -216, 26], [41, -260, 31], [49, -310, 34], [56, -364, 38], [62, -422, 42], [56, -478, 40], [28, -512, 28]], S = 0.3 + 0.46 * k;
    const alle = d => { c.beginPath(); c.moveTo(0, -120); c.lineTo(0, -520); for (const [x, y, r] of B) { c.moveTo(x * S + r * S + d, y); c.arc(x * S, y, r * S + d, 0, TAU); } };
    const kern = () => { c.beginPath(); c.moveTo(0, -128); for (const [x, y] of B) c.lineTo(x * S, y); c.lineTo(0, -520); c.closePath(); c.fill(); };
    c.save(); c.beginPath(); c.rect(-2, -620, 300, 560); c.clip();   // nichts läuft hinter das Blatt
    c.fillStyle = INK; alle(5.5); c.fill(); c.fillStyle = "#f4fcff"; alle(0); c.fill(); kern();
    c.save(); c.translate(-13 * S, 4); c.fillStyle = "#8fd6ff"; alle(-3); c.fill(); kern(); c.translate(-13 * S, 4); c.fillStyle = "#3f9df0"; alle(-6); c.fill(); kern(); c.restore(); c.restore();
    // drei dicke Spritzer, die der Kamm nach vorn wirft
    for (const [x, y, r] of [[126, -512, 11], [98, -262, 9]]) shape(c, ell(x * S, y, r), "#f4fcff", INK, 5);
  });
}
function wischer(c, px, w, schneckeAn, t, tk) {
  if (schneckeAn) schnecke(c, px, w, t, tk, false);
  at(c, px, DY, w, 1, () => {
    c.lineJoin = c.lineCap = "round";
    // Blatt: Gummilippe, Bügel, Schiene
    shape(c, box(3, -498, 9, 384, 4), "#1a1536", INK, 4);
    shape(c, box(-11, -504, 18, 396, 8), "#3a3560", INK, 6); c.fillStyle = "#9a90d0"; c.fillRect(-6, -496, 4, 380);
    c.beginPath(); c.moveTo(-26, -300); c.quadraticCurveTo(-34, -400, -5, -440); c.moveTo(-26, -300); c.quadraticCurveTo(-34, -210, -5, -176); strich(c, 19, INK); strich(c, 9, "#57508a");
    // Arm
    shape(c, k => { k.moveTo(-25, 0); k.lineTo(-37, -300); k.quadraticCurveTo(-26, -322, -15, -300); k.lineTo(25, 0); k.closePath(); }, "#27224a", INK, 7);
    c.beginPath(); c.moveTo(-14, -26); c.lineTo(-28, -290); strich(c, 5, "#a79ee0");
    shape(c, ell(-26, -302, 17), "#c9d2e6", INK, 5); shape(c, ell(-26, -302, 6), "#5b6488", null);
  });
  if (schneckeAn) schnecke(c, px, w, t, tk, true);
  // silbernes Gelenk, dreht nicht mit
  shape(c, k => { k.moveTo(px - 56, DY + 16); k.quadraticCurveTo(px - 50, DY - 44, px, DY - 44); k.quadraticCurveTo(px + 50, DY - 44, px + 56, DY + 16); k.closePath(); }, lin(c, DY - 44, DY + 16, [[0, "#f3f7ff"], [0.5, "#b3bdd8"], [1, "#717a9f"]]), INK, 7);
  at(c, px, DY - 12, w, 1, () => { shape(c, K.poly([0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * TAU / 6) * 19, Math.sin(i * TAU / 6) * 19])), "#dfe6f6", INK, 5); shape(c, ell(0, 0, 7), "#6a7398", null); });
}
/** Rückgrat der Schnecke am Arm entlang (x quer zum Arm, y nach oben negativ) mit halber Dicke: Hals, Bauch, dann einmal um den Arm und spitz aus */
const RUECK = [[-86, -378, 20], [-78, -346, 21], [-60, -310, 25], [-48, -268, 33], [-55, -222, 39], [-60, -184, 36], [-46, -154, 29], [-8, -130, 22], [26, -112, 17], [30, -88, 13], [4, -74, 11], [-40, -68, 9], [-82, -70, 6.5], [-116, -88, 2]];
function leibpfad(c, wind) {
  const P = [], n = RUECK.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < 8; j++) { const q = j / 8, [a, b, d, e] = [-1, 0, 1, 2].map(z => RUECK[clamp(i + z, 0, n - 1)]); P.push([0, 1, 2].map(m => 0.5 * (2 * b[m] + (d[m] - a[m]) * q + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * q * q + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * q ** 3))); }
  P.push(RUECK[n - 1]); for (const p of P) p[0] += wind * clamp((-p[1] - 280) / 98, 0, 1) ** 2;
  const L = [], R = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / h, ny = (b[0] - a[0]) / h; L.push([p[0] + nx * p[2], p[1] + ny * p[2]]); R.push([p[0] - nx * p[2], p[1] - ny * p[2]]); });
  [...L, ...R.reverse()].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath();
}
/** Schnecke mit Regenhut: schmiegt sich an den linken Arm, der Schwanz ist herumgewickelt, das Haus kippt im Fahrtwind. vorn = alles, was vor dem Arm liegt */
function schnecke(c, px, w, t, tk, vorn) {
  const wind = -tk.r * tk.tempo, KO = "#6fe0a6", DU = "#2f9c80", HE = "#c4ffd9";
  at(c, px, DY, w, 1, () => {
    c.lineJoin = c.lineCap = "round"; const nx = wind * 10, leib = k => leibpfad(k, nx);
    if (vorn) { c.beginPath(); c.rect(-300, -700, 600, 603); c.clip(); }   // das Stück darunter läuft hinter dem Arm herum
    if (!vorn) {
      c.beginPath(); leib(c); strich(c, 13, INK); c.fillStyle = KO; c.fill(); inside(c, leib, () => { c.fillStyle = DU; c.fillRect(-120, -94, 200, 60); }); return;
    }
    c.beginPath(); leib(c); strich(c, 13, INK); c.fillStyle = KO; c.fill();
    inside(c, leib, () => { c.lineWidth = 17; c.strokeStyle = DU; c.beginPath(); c.moveTo(-62, -372); c.bezierCurveTo(-34, -326, -8, -300, -12, -240); c.bezierCurveTo(-16, -190, 0, -140, 44, -94); c.stroke(); c.lineWidth = 6; c.strokeStyle = HE; c.beginPath(); c.moveTo(-97, -350); c.quadraticCurveTo(-88, -324, -76, -304); c.stroke(); });
    // Haus sitzt auf dem Rücken und kippt nach hinten
    at(c, -76, -214, wind > 0 ? 0.1 : -0.12 + wind * 0.2 + Math.sin(t * 9) * 0.03, 1, () => {
      const HX = -52, HY = -14, haus = k => { k.moveTo(HX + 60, HY + 52); k.bezierCurveTo(HX + 74, HY + 10, HX + 66, HY - 66, HX - 2, HY - 68); k.bezierCurveTo(HX - 92, HY - 66, HX - 88, HY + 66, HX - 4, HY + 66); k.quadraticCurveTo(HX + 36, HY + 68, HX + 60, HY + 52); k.closePath(); };
      shape(c, haus, "#ff8a3d", INK, 7); inside(c, haus, () => { c.fillStyle = "rgba(170,40,60,.36)"; c.beginPath(); c.ellipse(HX, HY + 72, 96, 48, 0.1, 0, TAU); c.fill(); });
      c.beginPath(); for (let a = 0; a < 12.4; a += 0.25) { const q = 52 - a * 4.1; c[a ? "lineTo" : "moveTo"](HX - 4 + Math.cos(a + 0.7) * q, HY + Math.sin(a + 0.7) * q); } strich(c, 9, "#a12c4c"); c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(HX - 32, HY - 44, 14, 7, -0.6, 0, TAU); c.fill();
    });
    const wipp = Math.sin(t * 6) * 0.05;
    at(c, -84 + nx, -388, -w * 0.72 + wipp - 0.04, 1.14, () => {   // Kopf bleibt fast aufrecht, Fühler und Hut legt der Wind nach hinten
      const kopf = ell(0, 0, 35, 33), hut = k => { k.moveTo(-50, -10); k.quadraticCurveTo(0, -30, 46, -18); k.quadraticCurveTo(31, -26, 27, -38); k.bezierCurveTo(20, -64, -24, -62, -29, -35); k.quadraticCurveTo(-32, -22, -50, -10); k.closePath(); };
      const g = wind * 13, st = [[-18 + g, -82], [21 + g, -86]], stiel = () => { c.beginPath(); for (const [i, [x, y]] of st.entries()) { c.moveTo(i ? 13 : -13, -40); c.quadraticCurveTo(i ? 15 : -13, -66, x, y); } };
      stiel(); strich(c, 17, INK); strich(c, 7.5, KO);
      for (const [x, y] of st) { shape(c, ell(x, y, 14), "#fff", INK, 5); circ(c, x + 5, y, 6.4); c.fillStyle = INK; c.fill(); circ(c, x + 7, y - 2.5, 2.3); c.fillStyle = "#fff"; c.fill(); }
      c.beginPath(); kopf(c); strich(c, 12, INK); c.fillStyle = KO; c.fill(); c.beginPath(); c.ellipse(-6, 32, 14, 9, 0, 0, TAU); c.fill();   // Hals geht ohne Kante in den Kopf über
      c.fillStyle = "#ff9ea0"; for (const z of [-1, 1]) { c.beginPath(); c.ellipse(z * 24 + 2, 3, 7, 5, 0, 0, TAU); c.fill(); }
      shape(c, k => { k.moveTo(-15, -1); k.quadraticCurveTo(2, 5, 20, -2); k.quadraticCurveTo(17, 24, 3, 24); k.quadraticCurveTo(-11, 23, -15, -1); k.closePath(); }, "#8f2348", INK, 4.5); c.fillStyle = "#ff8f9a"; c.beginPath(); c.ellipse(4, 18, 8, 4, 0, 0, TAU); c.fill();
      shape(c, hut, "#ffd31f", INK, 6); c.beginPath(); c.moveTo(-28, -29); c.quadraticCurveTo(0, -41, 27, -33); strich(c, 6, "#e08a12");
    });
  });
}
/** Treffer: gelb-oranger Stern, liegt hinter dem Blatt */
function platsch(c, x, y, k) {
  if (k <= 0 || k >= 1) return; const a = clamp((1 - k) * 4, 0, 1), g = 1 + 0.2 * Math.sin(k * 3) - k * k * 0.7;
  at(c, x, y, 0.08, g, () => { c.globalAlpha *= a; const p = star(0, 0, 50, 88, 11); shape(c, p, "#ff9b1f", INK, 6); at(c, 0, 0, 0, 0.74, () => shape(c, p, "#ffd83a", null)); });
}
/** Heller Rand um den Ball, damit er überall lesbar bleibt */
const ballrand = (c, b) => { circ(c, b.x, b.y, BR + 11); c.fillStyle = INK; c.fill(); circ(c, b.x, b.y, BR + 7); c.fillStyle = "#fff"; c.fill(); circ(c, b.x, b.y, BR + 2.5); c.fillStyle = INK; c.fill(); };
/** Kurzer Schweif vom Treffer zum Ball, davor Wassertropfen, die zum Ziel hin kleiner werden */
function flugspur(c, r, v) {
  const u = weit(v); if (u <= 0.02 || u >= 1) return; c.save(); if (r < 0) { c.translate(W, 0); c.scale(-1, 1); } c.lineCap = c.lineJoin = "round";
  const v0 = Math.max(0.02, u - 0.21), L = [], R = []; for (let i = 0; i <= 12; i++) { const q = i / 12, [x, y] = flug(mix(v0, u, q)), [x2, y2] = flug(mix(v0, u, q) + 0.01), h = Math.hypot(x2 - x, y2 - y), b = 2 + 25 * q ** 0.8; L.push([x - (y2 - y) / h * b, y + (x2 - x) / h * b]); R.unshift([x + (y2 - y) / h * b, y - (x2 - x) / h * b]); }
  c.beginPath(); poly([...L, ...R])(c); strich(c, 9, INK); c.fillStyle = "#8fd6ff"; c.fill();
  at(c, 0, 0, 0, 1, () => { c.beginPath(); for (let i = 0; i <= 8; i++) c[i ? "lineTo" : "moveTo"](...flug(mix(v0 + 0.05, u, i / 8))); strich(c, 11, "#fff"); });
  for (let i = 0; i < 9; i++) { const p = 0.405 + i * 0.064; if (p < u + 0.09) continue; const [x, y] = flug(p), [x2, y2] = flug(p + 0.01), q = 14 - i * 0.75; at(c, x, y, Math.atan2(y2 - y, x2 - x), 1, () => { shape(c, k => { k.moveTo(-q * 2, 0); k.bezierCurveTo(-q * 0.4, -q * 0.7, 0, -q, q * 0.3, -q); k.bezierCurveTo(q * 1.5, -q, q * 1.5, q, q * 0.3, q); k.bezierCurveTo(0, q, -q * 0.4, q * 0.7, -q * 2, 0); k.closePath(); }, "#d6f3ff", INK, 4.5); }); }
  c.restore();
}
/** Hier kommt er runter: pulsierender Ring auf dem Lack */
function landering(c, r, v) {
  const a = clamp((v - SCHLAG) / 0.04, 0, 1) * clamp((SCHLAG + FALL + 0.12 - v) / 0.12, 0, 1); if (a <= 0) return;
  c.save(); c.globalAlpha = a; const x = r > 0 ? ZIEL[0] : W - ZIEL[0], p = 1 + 0.1 * Math.sin(v * 15);
  c.beginPath(); c.ellipse(x, 640, 74 * p, 24 * p, 0, 0, TAU); c.fillStyle = "rgba(255,226,90,.3)"; c.fill(); strich(c, 17, INK); strich(c, 8.5, "#ffe04a");
  c.beginPath(); c.ellipse(x, 640, 34 / p, 11 / p, 0, 0, TAU); strich(c, 13, INK); strich(c, 6, "#fff8d8"); c.restore();
}

export default {
  name: "Scheibenwischer", satz: "Zwei Riesenwischer fegen über die Scheibe und schleudern hohe Bälle zurück ins Feld.",
  zeit: 2,
  arena: {
    bg(b, R) {
      b.lineJoin = b.lineCap = "round"; b.fillStyle = "#2c1a63"; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
      klar(b); ohne(b, [...DREH.map(x => faecher(x, R1 - 5, R0, -AUSSCHLAG - 0.04, AUSSCHLAG + 0.04)), zwickel], () => beschlag(b)); rahmen(b); wasserkasten(b); haube(b, R);
    },
    mid(c, s) {
      const t = s.t, tk = takt(t), ball = s.st?.b || { x: M, y: 0 }, tor = s.st?.ph === "goal"; c.save(); c.lineJoin = c.lineCap = "round";
      inside(c, beide, () => { duftbaum(c, t, tk, tor); dackel(c, s, ball, tk); blit(c, layer("wischer-armatur", -20, 215, W + 20, FT, armatur)); });
      nebel(c, tk, tor ? (ball.x > M ? "stachel" : "knoten") : ""); wulst(c, tk);
      // Blende noch einmal vor Armaturenbrett und Wasserrand
      blit(c, layer("wischer-rahmen", -60, -290, W + 60, FT, b => { rahmen(b); wasserkasten(b); }));
      // Regen, nur wo noch nicht gewischt ist
      ohne(c, trocken(tk) < 0.5 ? gewischt(tk).map((g, i) => faecher(DREH[i], R1, R0, ...g)) : [], () => { c.lineWidth = 3.5; c.strokeStyle = "rgba(235,228,255,.42)"; c.beginPath(); for (let i = 0; i < 18; i++) { const [u, v] = K.streu(i + 1), y = -290 + ((v + t * 1.5) % 1) * 600; const x = u * W + 30 - y * 0.12; c.moveTo(x, y); c.lineTo(x - 6, y + 44); } c.stroke(); });
      // Aufspritzer auf dem Lack
      for (let i = 0; i < 6; i++) { const n = Math.floor(t * 1.7 + i / 12), [u, v] = K.streu(i * 7 + n * 13 + 3), k = (t * 1.7 + i / 12) % 1, y = mix(FT + 24, G + 40, v), x = at3(u * W, y), q = 10 + k * 20; c.strokeStyle = `rgba(255,225,220,${0.75 * (1 - k)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, q, q * 0.32, 0, 0, TAU); c.stroke(); }
      c.restore();
    },
  },
  // beide Seiten im Wechsel: links hochköpfen, Wischer schlägt nach rechts, dort annehmen, dasselbe zurück
  lage(t) {
    const n = Math.floor((t - 0.2) / TAKT), r = n % 2 ? -1 : 1, u = t - n * TAKT, sp = x => (r > 0 ? x : W - x);
    let b; if (u < 1.35) b = [sp(536), 470 - Math.abs(Math.sin((u - 0.2) / 1.15 * Math.PI * 2)) * 60];
    else if (u < SCHLAG) { const k = (u - 1.35) / (SCHLAG - 1.35); b = [sp(mix(536, TREFF[0], k)), mix(470, TREFF[1], 1 - (1 - k) ** 2)]; }
    else if (weit(u) < 1) { const f = flug(weit(u)); b = [sp(f[0]), f[1]]; } else { const k = clamp((u - 1.95 - FALL) / 0.13, 0, 1); b = [sp(mix(ZIEL[0], W - 536, k)), mix(ZIEL[1], 470, 1 - (1 - k) ** 2)]; }   // tupft im Ring auf
    const lauf = clamp((u - 1.8) / 0.8, 0, 1), kopf = { x: 500, h: 0, dir: r, mood: u > 1.9 ? "sad" : "" }, spr = { x: u < 1.8 ? mix(W - 500, 1385, smooth((u - 0.3) / 1.2)) : mix(1385, W - 500, lauf), h: u > 1.8 ? Math.sin(lauf ** 0.6 * Math.PI) * 120 : 0, dir: -r, kick: u > 1.9 && u < 2.4 ? 0.6 : 0, mood: u > 1.8 ? "happy" : "" };
    const a = { ...kopf, x: sp(kopf.x) }, z = { ...spr, x: sp(spr.x) };
    return { p: r > 0 ? [a, z] : [z, a], b: { x: b[0], y: b[1], r: BR, a: u * 4, ...(u > SCHLAG - 0.02 && u < 2.12 ? { vx: r * 240, vy: 0 } : {}) } };
  },
  hinten(c, s) {
    const t = s.t, tk = takt(t), v = imTakt(tk); c.save(); c.lineJoin = c.lineCap = "round"; landering(c, tk.r, v);
    DREH.forEach((x, i) => schwall(c, x, tk, i ? 208 : 330));
    platsch(c, tk.r > 0 ? TREFF[0] + 6 : W - TREFF[0] - 6, TREFF[1], (v - SCHLAG + 0.02) / 0.22);
    DREH.forEach((x, i) => wischer(c, x, tk.w, !i, t, tk));
    flugspur(c, tk.r, v);
    if (s.b) ballrand(c, s.b);
    c.restore();
  },
  vorn(c, s) {
    // Guss, der vom Treffer auf den Kopf darunter fällt
    const tk = takt(s.t), v = imTakt(tk) - 2; if (v < -0.05 || v > 0.5) return;
    c.save(); if (tk.r < 0) { c.translate(W, 0); c.scale(-1, 1); } 
    for (const [dx, dy, q] of [[-58, 40, 11], [-22, -34, 15], [26, 14, 12], [62, 60, 9], [44, -78, 9]]) { const x = 500 + dx * (1 + v), y = 452 + dy + v * 190; at(c, x, y, 0.22, 1, () => shape(c, k => { k.moveTo(0, -q * 2); k.bezierCurveTo(q * 1.2, 0, q, q * 1.2, 0, q * 1.2); k.bezierCurveTo(-q, q * 1.2, -q * 1.2, 0, 0, -q * 2); }, "#d9f2ff", INK, 4)); }
    c.restore();
  },
};
