// Schrottkran: Schrottplatz im Gegenlicht. Der Ausleger läuft quer über das Bild, daran fährt der Riesenmagnet mit Augen.
// Drei klar verschiedene Bilder: gestrichelter Kreis (Warnung), voller Strahl mit Ball unter den Polen (Griff und Fahrt),
// Schrott am Magneten (Fehlgriff). Die Katze im Führerhaus und Magnus' Helm reagieren mit.
import { bigText, drawBall, FT, G, HR, INK, JUBEL, TAU, W, back, blit, box, clamp, ell, eo, feldX, glow, hintenX, inside, layer, lin, linX, poly, rng, shade, shape, smooth, star, trn } from "../../zeichnen.js";

const GELB = "#ffc22e", ROT = "#e5304a", ROSA = "#ff4fd8", HELL = "#ffc4f2", STAHL = "#e9eefa", DUNKEL = "#33314f";
// Maße wie in mechanik.js: Radius des Kreises, Dauer von Warnung und Griff, Höhe des hängenden Balls; TIEF: Kreis in der Bodenebene
const KREIS = 220, TIEF = 0.21, WARNUNG = 1.5, GRIFF = 0.5, HAENGT = 380;
// Unterkante der Pole: oben lauernd, unten im Einsatz; Unterkante des Auslegers (am Handy mit Knöpfen beginnt das Bild erst
// bei y 50, die Anzeige reicht bis 142); Dauer des Absenkens
const OBEN = 290, UNTEN = 354, SCHIENE = 101, SENKT = 0.55;
/** Fuß des Krans hinter dem Feld, rechts */
const mast = () => W - feldX(330);
const linie = (c, pts, col, lw, rand = 5) => { for (const [w, f] of [[lw + rand * 2, INK], [lw, col]]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } };

// ---------- Kulisse ----------
function himmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#24124f"], [0.3, "#3b1e6d"], [0.58, "#7c2d7c"], [0.76, "#b9426f"], [0.92, "#ff8a4c"], [1, "#ffc071"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT + 6 - R.y0);
  const x = feldX(330), y = 214;
  glow(b, x, y, 620, "255,190,110", 0.75);
  // Strahlen der tiefen Sonne
  b.save(); b.globalCompositeOperation = "lighter";
  for (const [a, w, d] of [[-0.1, 0.05, 0.1], [-0.34, 0.07, 0.12], [-0.62, 0.05, 0.09], [-1.05, 0.07, 0.08], [-1.9, 0.07, 0.08], [-2.5, 0.06, 0.09]]) { const g = b.createRadialGradient(x, y, 90, x, y, 1150); g.addColorStop(0, `rgba(255,200,130,${d * 1.6})`); g.addColorStop(1, "rgba(255,160,130,0)"); b.fillStyle = g; b.beginPath(); b.moveTo(x, y); b.arc(x, y, 1150, a - w, a + w); b.fill(); }
  b.restore();
  b.fillStyle = lin(b, y - 92, y + 92, [[0, "#fff6cf"], [1, "#ffd67c"]]); b.beginPath(); b.arc(x, y, 92, 0, TAU); b.fill();
  // Wolkenbänke, unten vom Licht getroffen
  for (const [wx, wy, k] of [[60, 96, 1.1], [560, -22, 0.9], [820, 128, 0.8], [1120, -96, 1.3], [1330, 92, 0.9], [1690, 14, 1.2], [300, -140, 1.2]]) for (const [dx, dy, rw, col] of [[8, 5, 168, "rgba(255,150,110,.55)"], [0, 0, 165, "rgba(120,48,122,.85)"], [54, -13, 96, "rgba(120,48,122,.85)"], [-50, -10, 84, "rgba(104,42,116,.85)"]]) { b.fillStyle = col; b.beginPath(); b.ellipse(feldX(wx) + dx * k, wy + dy * k, rw * k, 12 * k, 0, 0, TAU); b.fill(); }
}
/** Schrottberg als Silhouette: Hügel aus Kisten, Reifen, Rohren; Lichtkante zur Sonne */
function berg(b, x0, x1, h, col, rand, saat) {
  const r = rng(saat), p = q => {
    q.moveTo(x0, FT);
    for (let x = x0; x < x1;) {
      const k = (x - x0) / (x1 - x0), y = FT - h * Math.sin(k * Math.PI) ** 0.7, w = r(22, 46), u = r(4, 26);
      q.lineTo(x, y - u); q.lineTo(x + w * 0.75, y - u - r(-9, 9)); q.lineTo(x + w * 0.8, y + r(0, 12)); x += w;
    }
    q.lineTo(x1, FT); q.closePath();
  };
  b.beginPath(); p(b); b.fillStyle = col; b.fill(); b.lineWidth = 3; b.strokeStyle = rand; b.lineJoin = "round"; b.stroke();
}
function ferne(b, R) {
  berg(b, R.x0 - 40, feldX(420), 108, "#a8416f", "#ff9a66", 11); berg(b, feldX(980), R.x1 + 40, 122, "#7c2f70", "#c55a72", 23);
  // Schornsteine und Strommast
  for (const [x, h, w] of [[760, 128, 26], [812, 98, 22]]) { b.fillStyle = "#8c3672"; b.beginPath(); b.moveTo(feldX(x) - w * 0.7, FT); b.lineTo(feldX(x) - w / 2, FT - h); b.lineTo(feldX(x) + w / 2, FT - h); b.lineTo(feldX(x) + w * 0.7, FT); b.fill(); b.fillStyle = "#ff9a66"; b.fillRect(feldX(x) - w / 2 - 3, FT - h, 4, h); b.fillStyle = "#c04a74"; b.fillRect(feldX(x) - w / 2, FT - h + 14, w, 9); }
  berg(b, feldX(330), feldX(1130), 74, "#6a2869", "#d85f6d", 37);
}
const LACK = ["#2f9a94", "#d9483f", "#e9a62b", "#5b6fd0", "#c65a9c", "#7a8596"];
/** Gepresster Autowürfel; art: was man vom Auto noch sieht. blass 0..1: hintere Reihe */
function wuerfel(b, x, y, w, h, col, art, saat, blass = 0) {
  const r = rng(saat), form = box(x, y, w, h, 8), rand = blass ? "#3a1c55" : INK;
  shape(b, form, col, rand, 5);
  inside(b, form, () => {
    b.fillStyle = "rgba(255,226,160,.4)"; b.fillRect(x, y, w, 8); b.fillStyle = "rgba(255,214,150,.28)"; b.fillRect(x, y, 12, h);
    b.fillStyle = "rgba(24,8,62,.3)"; b.fillRect(x, y + h * 0.66, w, h); b.fillRect(x + w - 16, y, 16, h);
    // Falten: jede anders
    b.strokeStyle = "rgba(20,8,52,.45)"; b.lineWidth = 3; for (let i = 0; i < 4; i++) { const u = x + r(0.08, 0.92) * w, v = y + r(0.1, 0.6) * h, a = r(-1.2, 1.2), l = r(14, 34); b.beginPath(); b.moveTo(u, v); b.lineTo(u + Math.cos(a) * l * 0.5, v + Math.sin(a) * l * 0.3 + 5); b.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); b.stroke(); }
    b.strokeStyle = "rgba(255,240,210,.35)"; b.lineWidth = 2; b.beginPath(); b.moveTo(x + r(0.2, 0.4) * w, y + 12); b.lineTo(x + r(0.5, 0.8) * w, y + r(16, 26)); b.stroke();
    const m = y + h * 0.5;
    if (art === 0) { for (const d of [0.2, 0.8]) { shape(b, ell(x + w * d, m, 12), "#fff3b8", rand, 4); b.fillStyle = "#fff"; b.beginPath(); b.arc(x + w * d - 4, m - 4, 3.5, 0, TAU); b.fill(); } shape(b, box(x + w * 0.36, m - 7, w * 0.28, 15, 3), DUNKEL, rand, 3); b.fillStyle = "#9aa3c0"; for (let i = 0; i < 4; i++) b.fillRect(x + w * 0.39 + i * w * 0.06, m - 4, 3, 9); shape(b, box(x + 6, y + h - 17, w - 12, 10, 5), "#cfd6e8", rand, 3); }
    if (art === 1) { shape(b, ell(x + w * 0.3, m + 2, 19), DUNKEL, rand, 4); shape(b, ell(x + w * 0.3, m + 2, 8), "#b9c1d6", rand, 3); shape(b, box(x + w * 0.58, y + 10, w * 0.34, h * 0.34, 5), "#7fd8e6", rand, 4); b.fillStyle = "rgba(255,255,255,.7)"; b.fillRect(x + w * 0.63, y + 14, 5, h * 0.22); }
    if (art === 2) { shape(b, box(x + w * 0.3, y + h - 28, w * 0.4, 16, 3), "#f4f1e4", rand, 3); b.fillStyle = "#8d86a8"; for (let i = 0; i < 3; i++) b.fillRect(x + w * 0.35 + i * w * 0.1, y + h - 22, w * 0.07, 4); for (const d of [0.1, 0.9]) shape(b, box(x + w * d - 8, y + 16, 16, 22, 4), "#ff5f5f", rand, 3); }
    if (art === 3) { b.strokeStyle = rand; b.lineWidth = 9; b.beginPath(); b.moveTo(x, y + h * 0.36); b.bezierCurveTo(x + w * 0.3, y + h * 0.2, x + w * 0.5, y + h * 0.7, x + w, y + h * 0.4); b.stroke(); b.strokeStyle = "#cfd6e8"; b.lineWidth = 4; b.stroke(); shape(b, ell(x + w * 0.74, y + h * 0.72, 8), "#ffb03a", rand, 3); }
    if (blass) { b.fillStyle = `rgba(122,44,110,${blass})`; b.fillRect(x, y, w, h); }
  });
}
function stapel(b, x, n, w, saat, blass) { const h = w * 0.58, r = rng(saat); for (let i = 0; i < n; i++) wuerfel(b, x + r(-7, 7), FT - 4 - (i + 1) * (h + 1), w, h, LACK[(saat + i * 2) % 6], (saat + i) % 4, saat * 7 + i, blass); }
function reifen(b, x, y, n) { for (let i = 0; i < n; i++) { shape(b, box(x - 27, y - 15 - i * 15, 54, 16, 8), i % 2 ? "#3d3a5c" : DUNKEL, INK, 4); b.fillStyle = "rgba(255,190,130,.4)"; b.fillRect(x - 20, y - 12 - i * 15, 14, 3); } }
/** Zaun aus Wellblech am hinteren Feldrand */
function zaun(b, R) {
  b.fillStyle = "#5d4a7e"; b.fillRect(R.x0, FT - 30, R.x1 - R.x0, 34);
  const r = rng(8);
  for (let x = R.x0 - 20, i = 0; x < R.x1; x += 118, i++) { const col = ["#6f5d92", "#7d5a80", "#5f6a96", "#8a5a68"][(i * 3 + 1) % 4]; shape(b, box(x, FT - 31 - (i % 3) * 3, 119, 36, 3), lin(b, FT - 34, FT + 4, [[0, shade(col, 0.22)], [1, shade(col, -0.3)]]), INK, 4); b.strokeStyle = "rgba(16,8,48,.3)"; b.lineWidth = 3; b.beginPath(); for (let u = 13; u < 112; u += 13) { b.moveTo(x + u, FT - 27); b.lineTo(x + u, FT + 2); } b.stroke(); if (r() < 0.5) { b.fillStyle = "rgba(214,110,60,.55)"; b.beginPath(); b.ellipse(x + r(24, 96), FT - 8, r(8, 18), r(4, 8), 0, 0, TAU); b.fill(); } }
}
function boden(b, R, L) {
  L.pitch(b, R, "#8db04a", "#7c9e41", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Gegenlicht: links warm, rechts im Schatten; lange Streifen über den Rasen
  b.fillStyle = linX(b, 0, W, [[0, "rgba(255,176,84,.42)"], [0.45, "rgba(255,150,90,.08)"], [1, "rgba(58,24,104,.42)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  b.fillStyle = "rgba(255,224,130,.2)"; for (const [x, w, s] of [[120, 120, 420], [360, 70, 520], [620, 150, 640]]) { b.beginPath(); b.moveTo(feldX(x), FT); b.lineTo(feldX(x + w), FT); b.lineTo(feldX(x + w * 1.5 + s), R.y1); b.lineTo(feldX(x + s), R.y1); b.fill(); }
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(44,14,76,.62)"], [1, "rgba(44,14,76,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  // Kahle Stellen vor den Toren und in der Mitte
  for (const [x, y, rx, ry] of [[190, 590, 190, 34], [1573, 590, 190, 34], [881, 566, 150, 26]]) { const g = b.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(140,92,58,.75)"); g.addColorStop(0.6, "rgba(140,92,58,.42)"); g.addColorStop(1, "rgba(140,92,58,0)"); b.save(); b.translate(feldX(x), y); b.scale(rx, ry); b.fillStyle = g; b.fillRect(-1, -1, 2, 2); b.restore(); }
  // Reifenspur: zwei Bänder mit Stollen, in der Ferne enger
  for (const v of [0, 1]) { b.strokeStyle = "rgba(48,34,38,.34)"; b.lineWidth = 15 - v * 2; b.setLineDash([7, 6]); b.lineCap = "butt"; b.beginPath(); b.moveTo(feldX(1330) + v * 34, FT + 6); b.bezierCurveTo(feldX(1240) + v * 40, 420, feldX(1180) + v * 52, 520, feldX(1010) + v * 84, R.y1 + 10); b.stroke(); b.setLineDash([]); }
  L.fieldLines(b, "rgba(255,247,222,.8)", R);
  // Schlammpfützen mit einem Streifen Abendlicht
  for (const [x, y, k] of [[486, 468, 1], [1268, 500, 1.15], [724, 392, 0.62]]) {
    b.save(); b.translate(feldX(x), y); b.scale(k, k);
    const p = m => c => { for (const [u, v, rx, ry] of [[0, 0, 58, 12], [44, 7, 36, 8], [-46, -3, 32, 7], [22, -8, 34, 6], [90, 3, 9, 3]]) { c.moveTo(u + rx + m, v); c.ellipse(u, v, rx + m, ry + m * 0.55, 0, 0, TAU); } };
    b.fillStyle = "rgba(66,56,34,.42)"; b.beginPath(); p(7)(b); b.fill();
    inside(b, p(0), () => { b.fillStyle = lin(b, -22, 22, [[0, "#a07c4e"], [0.5, "#74563a"], [1, "#4c3829"]]); b.fillRect(-90, -30, 200, 60); b.strokeStyle = "rgba(214,184,128,.4)"; b.lineWidth = 3; b.beginPath(); b.ellipse(26, 6, 40, 8, 0, 0.2, 2.9); b.stroke(); b.fillStyle = "rgba(255,206,140,.7)"; b.beginPath(); b.ellipse(-20, -5, 26, 2, 0, 0, TAU); b.fill(); });
    b.restore();
  }
  // Muttern und Schrauben im Gras
  const r = rng(19); for (let i = 0; i < 26; i++) { const x = r(R.x0, R.x1), y = r(FT + 26, G - 24), k = 0.7 + (y - FT) / 500; b.fillStyle = "rgba(30,14,50,.35)"; b.beginPath(); b.ellipse(x + 3, y + 3 * k, 6 * k, 2.6 * k, 0, 0, TAU); b.fill(); b.fillStyle = i % 3 ? "#c9cfe2" : "#ffcf6b"; b.beginPath(); b.ellipse(x, y, 5 * k, 3 * k, r(-1, 1), 0, TAU); b.fill(); }
  b.restore();
  L.front(b, R, "", "#26103f", "", true);
}

// ---------- Kran ----------
const STREBE = "#c98a34", KANTE = "#ffdf8f";
/** Gitterträger von (x0, y0) nach (x1, y1), Breite w quer dazu */
function gitter(b, x0, y0, x1, y1, w, n) {
  const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * w / 2, ny = (x1 - x0) / l * w / 2, P = (k, s) => [x0 + (x1 - x0) * k + nx * s, y0 + (y1 - y0) * k + ny * s];
  b.lineCap = b.lineJoin = "round";
  for (const [lw, col] of [[14, INK], [6, STREBE]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); for (let i = 0; i < n; i++) { b.moveTo(...P(i / n, i % 2 ? 1 : -1)); b.lineTo(...P((i + 1) / n, i % 2 ? -1 : 1)); } b.stroke(); }
  for (const s of [-1, 1]) { b.lineWidth = 17; b.strokeStyle = INK; b.beginPath(); b.moveTo(...P(0, s)); b.lineTo(...P(1, s)); b.stroke(); b.lineWidth = 8; b.strokeStyle = STREBE; b.stroke(); }
}
function kran(b) {
  const x = mast();
  // Mast steht hinter dem Zaun, Ausleger quer über das Feld, hinten das Gegengewicht
  gitter(b, x, FT, x, 60, 58, 7);
  shape(b, poly([[x - 26, 64], [x - 9, 6], [x + 9, 6], [x + 26, 64]]), "#a9702f", INK, 6);
  b.lineWidth = 9; b.strokeStyle = INK; b.beginPath(); b.moveTo(feldX(560), 63); b.lineTo(x, 8); b.lineTo(x + feldX(150), 63); b.stroke(); b.lineWidth = 3.5; b.strokeStyle = "#8f7fae"; b.stroke();
  gitter(b, x + feldX(190), 79, feldX(70), 79, 34, 31);
  b.lineWidth = 3; b.strokeStyle = KANTE; b.beginPath(); b.moveTo(feldX(70), 60); b.lineTo(x + feldX(190), 60); b.stroke();
  shape(b, box(feldX(70) - 16, 57, 20, 44, 5), GELB, INK, 5); shape(b, ell(x, 4, 8), "#6d6390", INK, 4);
  shape(b, box(x + feldX(130), 89, feldX(76), 62, 7), "#6d6390", INK, 6); b.fillStyle = "rgba(255,255,255,.16)"; b.fillRect(x + feldX(134), 95, feldX(68), 8);
  shape(b, box(x - 44, FT - 40, 88, 40, 6), "#6a5a8c", INK, 5);
}
const kabine = () => ({ x: mast() - 116, y: 181 });
/** Führerhaus unter dem Ausleger: hinten (Innenraum) und vorn (Rahmen, Streifen), dazwischen sitzt die Katze */
function haus(b, vorn) {
  if (!vorn) { shape(b, box(-82, -74, 164, 166, 20), lin(b, -74, 92, [[0, "#e2a03a"], [1, "#a5583a"]]), INK, 7); shape(b, box(-68, -58, 136, 100, 14), lin(b, -58, 42, [[0, "#2a2a66"], [1, "#52408a"]]), INK, 6); b.fillStyle = "rgba(255,190,120,.25)"; b.beginPath(); b.moveTo(-62, 36); b.lineTo(-62, -50); b.lineTo(-10, -50); b.closePath(); b.fill(); shape(b, box(-58, -86, 22, 16, 4), DUNKEL, INK, 4); shape(b, box(40, -86, 22, 16, 4), DUNKEL, INK, 4); return; }
  const band = box(-79, 42, 158, 47, [0, 0, 17, 17]);
  inside(b, band, () => { b.fillStyle = lin(b, 42, 90, [[0, "#e2a03a"], [1, "#a5583a"]]); b.fillRect(-82, 42, 164, 50); b.fillStyle = "#2a2147"; for (let u = -110; u < 90; u += 40) { b.beginPath(); b.moveTo(u, 90); b.lineTo(u + 19, 90); b.lineTo(u + 45, 58); b.lineTo(u + 26, 58); b.fill(); } b.fillStyle = "rgba(255,240,200,.45)"; b.fillRect(-82, 42, 164, 5); });
  b.lineWidth = 6; b.strokeStyle = INK; b.beginPath(); b.moveTo(-79, 42); b.lineTo(79, 42); b.stroke();
  b.strokeStyle = "rgba(255,255,255,.5)"; b.lineCap = "round"; b.lineWidth = 7; b.beginPath(); b.moveTo(48, -46); b.lineTo(58, -30); b.moveTo(30, -46); b.lineTo(58, -4); b.stroke();
}
const FELL = "#ff9f43", FELL2 = "#de7426", NASE = "#4a1f2c";
/** laune: ruhig, gier (Einsatz läuft), schreck (Ball weg), schade (nur Schrott), jubel */
function katze(c, laune, blick, hebel, t, calm) {
  const { x, y } = kabine(), weit = laune === "schreck", hoch = weit || laune === "jubel", dy = hoch ? -9 : laune === "schade" ? 9 : calm ? 0 : Math.sin(t * 2) * 1.5;
  c.save(); c.translate(x, y); blit(c, layer("schrottkran-haus", -92, -92, 92, 98, b => haus(b, false)));
  inside(c, box(-65, -90, 130, 132, 10), () => {
    c.save(); c.translate(-6, dy);
    // Ohren: angelegt vor Schreck, hängend vor Enttäuschung
    const o = weit ? 0.55 : laune === "schade" ? 0.85 : 0;
    for (const d of [-1, 1]) { c.save(); c.translate(d * 27, -16); c.rotate(d * o); shape(c, poly([[d * -15, 6], [d * 8, -33], [d * 17, 10]]), FELL, NASE, 5); shape(c, poly([[d * -6, 1], [d * 7, -20], [d * 11, 4]]), "#ffc0a8", null); c.restore(); }
    blit(c, layer("schrottkran-katze", -60, -44, 60, 90, b => {
      shape(b, ell(0, 62, 44, 34), FELL, NASE, 5); const kopf = ell(0, 8, 45, 35); shape(b, kopf, FELL, NASE, 5);
      inside(b, kopf, () => { b.fillStyle = FELL2; for (const [u, w, h] of [[0, 8, 20], [-14, 6, 14], [14, 6, 14]]) { b.beginPath(); box(u - w / 2, -30, w, h, 3)(b); b.fill(); } for (const d of [-1, 1]) for (const v of [6, 17]) { b.beginPath(); box(d > 0 ? 33 : -52, v, 19, 5, 2)(b); b.fill(); } b.fillStyle = "#ffeed6"; b.beginPath(); b.ellipse(-9, 26, 14, 11, 0, 0, TAU); b.ellipse(9, 26, 14, 11, 0, 0, TAU); b.fill(); });
    }));
    const ex = blick[0] * 5, ey = blick[1] * 4;
    for (const d of [-1, 1]) {
      const r = weit ? 15 : 12; shape(c, ell(d * 18, 5, r * 0.95, r), "#fffbe6", NASE, 4);
      shape(c, ell(d * 18 + ex, 5 + ey, weit ? 3.4 : laune === "gier" ? 7.5 : 5.5, weit ? 3.4 : 8), NASE, null); if (!weit) { c.fillStyle = "#fff"; c.beginPath(); c.arc(d * 18 + ex - 2, 2 + ey, 2.2, 0, TAU); c.fill(); }
      if (laune === "schade") { c.fillStyle = FELL; c.beginPath(); c.moveTo(d * 18 - 15, -10); c.lineTo(d * 18 + 15, -10); c.lineTo(d * 18 + (d > 0 ? 15 : 13), d > 0 ? 6 : 0); c.lineTo(d * 18 - (d > 0 ? 13 : 15), d > 0 ? 0 : 6); c.fill(); c.lineWidth = 4; c.strokeStyle = NASE; c.beginPath(); c.moveTo(d * 18 + d * 14, 6); c.lineTo(d * 18 - d * 13, 0); c.stroke(); }
    }
    shape(c, poly([[-5, 17], [5, 17], [0, 23]]), "#ff7f8f", NASE, 2.5);
    c.lineWidth = 3.5; c.strokeStyle = NASE; c.lineCap = "round";
    if (weit) shape(c, ell(0, 33, 6, 8), "#8f2a3c", NASE, 3.5);
    else if (laune === "gier" || laune === "jubel") shape(c, q => { q.moveTo(-13, 25); q.quadraticCurveTo(0, 28, 13, 25); q.quadraticCurveTo(10, 40, 0, 40); q.quadraticCurveTo(-10, 40, -13, 25); q.closePath(); }, "#8f2a3c", NASE, 3.5);
    else { c.beginPath(); if (laune === "schade") c.arc(0, 38, 9, Math.PI * 1.15, Math.PI * 1.85); else { c.arc(-6, 25, 6, 0.2, Math.PI - 0.3); c.moveTo(12, 26); c.arc(6, 25, 6, 0.2, Math.PI - 0.3); } c.stroke(); }
    c.restore();
    // Hebel und Pfoten
    const hx = 40 + hebel * 14; linie(c, [[40, 44], [hx, 12]], "#cfd6e8", 5, 3); shape(c, ell(hx, 10, 8), ROT, INK, 4);
    if (hoch) for (const d of [-1, 1]) shape(c, ell(-6 + d * 47, 2 + (calm ? 0 : Math.sin(t * 12 + d) * 3), 11, 13), FELL, NASE, 4.5);
    else { shape(c, ell(laune === "schade" ? 26 : (40 + hx) / 2, laune === "schade" ? 36 : 29, 13, 10), FELL, NASE, 4.5); shape(c, ell(-34, 38, 14, 9), FELL, NASE, 4.5); }
  });
  blit(c, layer("schrottkran-hausvorn", -92, -92, 92, 98, b => haus(b, true))); c.restore();
}
/** Warnlampe am Mast: im Einsatz an, pulsiert ruhig */
function lampe(c, an, t, calm) {
  const x = mast(), y = 158, a = an ? (calm ? 0.9 : 0.65 + 0.35 * Math.sin(t * 7)) : 0;
  shape(c, box(x - 31, y - 31, 62, 62, 14), DUNKEL, INK, 5); shape(c, ell(x, y, 22), an ? "#ff6fe0" : "#7c3a78", INK, 4.5); shape(c, ell(x - 7, y - 8, 5.5), an ? "#fff" : "rgba(255,255,255,.35)", null);
  if (a) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, x, y, 170, "255,79,216", a * 0.8); c.restore(); }
}

// ---------- Magnet ----------
const hufeisen = q => { q.moveTo(-70, 0); q.lineTo(-70, -66); q.arc(0, -66, 70, Math.PI, 0); q.lineTo(70, 0); q.lineTo(27, 0); q.lineTo(27, -64); q.arc(0, -64, 27, 0, Math.PI, true); q.lineTo(-27, 0); q.closePath(); };
/** Magnet mit (0, 0) zwischen den Unterkanten der Pole */
function magnetBild(b) {
  shape(b, box(-27, -160, 54, 34, 9), GELB, INK, 6); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(-19, -154, 38, 5); shape(b, ell(0, -160, 9), "#aeb6cc", INK, 5);
  shape(b, hufeisen, linX(b, -70, 70, [[0, "#ff6a5e"], [0.35, ROT], [1, "#8f1b4c"]]), INK, 8);
  inside(b, hufeisen, () => {
    b.fillStyle = STAHL; b.fillRect(-74, -34, 148, 40); b.fillStyle = "rgba(50,40,110,.32)"; b.fillRect(-42, -34, 16, 40); b.fillRect(54, -34, 20, 40); b.fillStyle = INK; b.fillRect(-74, -38, 148, 6);
    b.fillStyle = "rgba(255,160,235,.8)"; b.fillRect(-74, -8, 148, 10);
    b.lineCap = "round"; b.strokeStyle = "rgba(255,236,220,.85)"; b.lineWidth = 8; b.beginPath(); b.arc(0, -66, 59, Math.PI * 1.02, Math.PI * 1.27); b.stroke(); b.beginPath(); b.arc(0, -66, 59, Math.PI * 1.34, Math.PI * 1.37); b.stroke();
  });
  shape(b, hufeisen, null, INK, 8);
  for (const d of [-1, 1]) shape(b, ell(d * 48, -47, 5), "#ffd2c8", INK, 3);
}
/** Kleinteile, die an den Polen kleben, wenn der Ball ausgewichen ist */
function schrottBild(b) {
  b.save(); b.translate(-56, 22); b.rotate(0.4); shape(b, star(0, 0, 25, 17, 8), "#9aa6c4", INK, 5); shape(b, ell(0, 0, 8), "#4a4870", INK, 4); b.restore();
  b.save(); b.translate(54, 24); b.rotate(-0.3); shape(b, box(-18, -24, 36, 50, 6), "#46c26b", INK, 5); b.fillStyle = "#f6fff2"; b.fillRect(-15, -5, 30, 13); shape(b, ell(0, -24, 18, 6), "#d6dcea", INK, 4); b.restore();
  b.save(); b.translate(-16, 6); b.rotate(0.15); shape(b, box(-4.5, 0, 9, 40, 4), "#d6dcea", INK, 4); shape(b, ell(0, 50, 12, 17), "#d6dcea", INK, 4); b.restore();
  b.save(); b.translate(20, 8); b.rotate(-0.5); shape(b, poly([[-9, 0], [9, 0], [6, 9], [4, 9], [3, 36], [-3, 36], [-4, 9], [-6, 9]]), "#ffcf6b", INK, 4); b.restore();
}
/** Blick des Magneten; laune wie bei der Katze */
function augen(c, laune, blick, t, calm) {
  const zu = !calm && laune === "ruhig" && Math.sin(t * 0.9) > 0.985;
  for (const d of [-1, 1]) {
    const x = d * 27, y = -106, r = laune === "schreck" ? 17 : 15;
    if (zu) { c.lineWidth = 5; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.arc(x, y - 3, 11, 0.3, Math.PI - 0.3); c.stroke(); continue; }
    shape(c, ell(x, y, r * 0.92, r), "#fff", INK, 4.5);
    const pr = laune === "schreck" ? 4 : 7; c.fillStyle = INK; c.beginPath(); c.arc(x + blick[0] * 6, y + blick[1] * 6, pr, 0, TAU); c.fill(); if (pr > 5) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x + blick[0] * 6 - 2.4, y + blick[1] * 6 - 2.6, 2.3, 0, TAU); c.fill(); }
    // Lid: listig im Einsatz (innen tief), traurig nach dem Fehlgriff (außen tief)
    const l = laune === "gier" ? [-3, -14] : laune === "schade" ? [-13, -1] : laune === "ruhig" ? [-9, -9] : null;
    if (l) { inside(c, ell(x, y, r * 0.92, r), () => { c.fillStyle = "#c22446"; c.beginPath(); c.moveTo(x - d * 20, y + l[0]); c.lineTo(x + d * 20, y + l[1]); c.lineTo(x + d * 20, y - 24); c.lineTo(x - d * 20, y - 24); c.fill(); }); c.lineWidth = 5; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); c.moveTo(x - d * 15, y + l[0] + 0.8 * (l[1] - l[0]) * 0.12); c.lineTo(x + d * 15, y + l[1] - (l[1] - l[0]) * 0.1); c.stroke(); }
  }
}

// ---------- Ablauf: was der Zustand aus mechanik.js gerade zeigt ----------
/** Zeiten des Auftritts: Magnet setzt ihn ab, Helm rutscht, wird hochgeschoben, Lampe an */
const AB = 412, LOS = 1.45, UNTEN_AN = 1.72, HELM_HOCH = 2.45, AN = 2.85;
/** { x, y Unterkante der Pole, phase 0..3, z, laune, seit Sekunden seit dem letzten Einsatz } */
function lage(s) {
  const z = s.z, st = s.view || s.st;
  if (!z) return { x: feldX(840), y: UNTEN, phase: 3, k: 1, laune: "gier", seit: 9, w: 0, ball: { x: feldX(840), y: HAENGT } };
  const el = s.el, t = el - z.a, ball = st.b;
  if (s.k !== undefined) {
    const k = s.calm ? 9 : s.k, x1 = s.st.p[1].x, traegt = k < LOS;
    return { x: traegt ? x1 + (W * 0.58 - x1) * (1 - smooth(k / 0.95)) : x1 + (W / 2 - x1) * smooth((k - 2.1) / 1.1), y: traegt ? OBEN + (AB - OBEN) * smooth((k - 0.35) / 0.9) : AB - (AB - OBEN) * smooth((k - LOS - 0.15) / 0.8), phase: 0, k: 0, t, laune: k > AN ? "gier" : "ruhig", seit: 9, w: 0, ball: st.p[1], an: k > AN };
  }
  const seit = el - z.q, zurueck = smooth((seit - 0.75) / 0.6), tief = z.p ? 1 : seit < 1.4 ? 1 - zurueck : 0;
  const y = OBEN + (UNTEN - OBEN) * (z.p === 1 ? back((t + WARNUNG) / SENKT) : tief);
  // Während der Fahrt hängt der Ball am Magneten: sein Ort ist der des Balls
  const x = z.p === 3 ? ball.x : z.x, laune = z.p ? "gier" : seit < 1.5 ? ["ruhig", "schade", "schreck", "jubel"][z.w] : s.goalT < JUBEL ? (s.goalI ? "jubel" : "schreck") : "ruhig";
  return { x, y, phase: z.p, k: z.p === 2 ? clamp(t / GRIFF, 0, 1) : 1, t, laune, seit, w: z.w, ball, an: z.p > 0 };
}
/** Über dem Spieler, solange der Ball am Magneten hängt: das Wort, wenn ein Sprung ihn erreicht, sonst ein Pfeil dorthin */
function ruf(c, s) {
  const { z } = s, p = s.view.p[0], b = s.view.b; if (z.p < 2 || s.wdh || s.k !== undefined || s.st.ph !== "play") return;
  const weg = b.x - p.x, hops = s.calm ? 0 : Math.abs(Math.sin(s.t * 7)) * 12, y = Math.max(p.y - 118, 250);
  if (Math.abs(weg) < 150) { bigText(c, trn("modus.schrottkran.spring"), clamp(p.x, 170, W - 170), y - 24 - hops, 74, "#ffe14d"); return; }
  c.save(); c.translate(p.x, y); c.scale(Math.sign(weg), 1); c.rotate(-0.5); c.translate(hops, 0);
  const pfeil = poly([[-40, -13], [4, -13], [4, -34], [46, 0], [4, 34], [4, 13], [-40, 13]]); shape(c, pfeil, null, "#fff", 17); shape(c, pfeil, "#ffe14d", INK, 7); c.restore();
}
const blickVon = (x, y, ziel) => { const dx = ziel.x - x, dy = ziel.y - y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
const ring = (c, x, rx, ry, col, lw, dash, off = 0) => { for (const [w, f] of [[lw + 7, INK], [lw, col]]) { c.lineWidth = w; c.strokeStyle = f; if (dash) { c.setLineDash(dash); c.lineDashOffset = off; } c.beginPath(); c.ellipse(x, G - 8, rx, ry, 0, 0, TAU); c.stroke(); } c.setLineDash([]); };
/** Lichtkegel von den Polen bis zum Kreis am Boden */
const kegel = (x, y, rx) => q => { q.moveTo(x - 66, y); q.quadraticCurveTo(x - rx * 0.86, y + (G - y) * 0.42, x - rx, G - 8); q.ellipse(x, G - 8, rx, rx * TIEF, 0, Math.PI, 0, true); q.quadraticCurveTo(x + rx * 0.86, y + (G - y) * 0.42, x + 66, y); q.closePath(); };
function strahl(c, l, s) {
  const { x, y, phase, t } = l, uhr = s.calm ? 0 : s.t;
  if (phase === 1 && t < 0) {   // Warnung: gestrichelter Kreis, ein zweiter zieht sich bis zum Griff auf ihn zusammen
    const k = clamp(1 + t / WARNUNG, 0, 1);
    for (const f of [`rgba(74,20,140,${0.25 + 0.2 * k})`, `rgba(255,79,216,${0.16 + 0.2 * k})`]) shape(c, ell(x, G - 8, KREIS, KREIS * TIEF), f, null);
    ring(c, x, KREIS, KREIS * TIEF, "#ff8be8", 8, [40, 24], -uhr * 50);
    c.globalAlpha = clamp(k * 5, 0, 1); const g = 1 + 0.75 * (1 - k); ring(c, x, KREIS * g, KREIS * TIEF * g, "#fff", 2.5); c.globalAlpha = 1;
    return;
  }
  if (!phase) return;
  // Griff und Fahrt: der Kegel wird schmal und zeigt, wo der Ball herunterfällt
  const rx = phase === 1 ? KREIS : KREIS - (KREIS - 118) * smooth(phase === 3 ? 1 : l.k), form = kegel(x, y - 6, rx);
  // erst abdunkeln, sonst wird aus Rosa auf Grün ein Braun
  shape(c, form, "rgba(74,20,140,.5)", null); shape(c, form, s.fein ? lin(c, y, G, [[0, "rgba(255,110,226,.8)"], [0.5, "rgba(255,79,216,.36)"], [1, "rgba(255,79,216,.42)"]]) : "rgba(255,79,216,.42)", null);
  for (const [w, col] of [[8, "rgba(10,18,48,.75)"], [3.5, HELL]]) { c.lineWidth = w; c.strokeStyle = col; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 66, y); c.quadraticCurveTo(x + d * rx * 0.86, y + (G - y) * 0.42, x + d * rx, G - 8); c.stroke(); } }
  ring(c, x, rx, rx * TIEF, HELL, 7);
  if (!s.fein) return;
  // Ringe steigen im Strahl auf, Kleinteile fliegen mit
  for (let i = 0; i < 3; i++) { const h = ((uhr * 0.8 + i / 3) % 1), yy = G - 8 - h * (G - y - 20), b = 66 + (rx - 66) * (1 - h) ** 0.7; c.strokeStyle = `rgba(255,225,250,${0.6 * Math.sin(h * Math.PI)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(x, yy, b * 0.94, b * 0.15, 0, 0, TAU); c.stroke(); }
  if (phase === 1) for (let i = 0; i < 7; i++) { const h = ((uhr * 0.55 + i * 0.143) % 1), u = Math.sin(i * 2.4 + h * 3) * (rx * 0.8 * (1 - h) + 30); c.save(); c.translate(x + u, G - 12 - h * (G - y - 40)); c.rotate(uhr * 4 + i); shape(c, i % 2 ? star(0, 0, 11, 7, 6) : box(-4, -10, 8, 20, 3), i % 3 ? "#d6dcea" : "#ffcf6b", INK, 3.5); c.restore(); }
}
function magnet(c, l, s) {
  const { x, y, phase, laune } = l, uhr = s.calm ? 0 : s.t;
  const wippt = s.calm ? 0 : s.k < LOS ? 0.09 * Math.sin(s.k * 5) * (1.3 - s.k) : phase === 3 ? 0.05 + 0.02 * Math.sin(uhr * 5) : laune === "schreck" ? 0.16 * Math.exp(-l.seit * 2.4) * Math.sin(l.seit * 17) : 0.025 * Math.sin(uhr * 1.7), ruck = laune === "schreck" && !s.calm ? -20 * Math.exp(-l.seit * 5) : 0;
  // Schatten auf dem Rasen, vom Gegenlicht nach rechts gezogen
  c.fillStyle = "rgba(30,10,60,.26)"; c.beginPath(); c.ellipse(x + 26, G - 6, 88, 11, 0, 0, TAU); c.fill();
  strahl(c, l, s);
  // Laufkatze und Seile
  const oy = y + ruck - 164; linie(c, [[x - 11, SCHIENE + 8], [x - 7 - wippt * 40, oy + 12]], "#aeb6cc", 3, 2.5); linie(c, [[x + 11, SCHIENE + 8], [x + 7 - wippt * 40, oy + 12]], "#aeb6cc", 3, 2.5);
  blit(c, layer("schrottkran-laufkatze", -44, -20, 44, 34, b => { shape(b, box(-36, -8, 72, 24, 7), "#e2a03a", INK, 5); for (const d of [-1, 1]) shape(b, ell(d * 22, -7, 9), "#6d6390", INK, 4); shape(b, box(-14, 10, 28, 14, 4), DUNKEL, INK, 4); }), x, SCHIENE);
  c.save(); c.translate(x, y + ruck); c.translate(0, -150); c.rotate(wippt); c.translate(0, 150);
  if (phase > 1 || (phase === 1 && l.t >= 0)) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, 0, 4, 120, "255,110,230", 0.55, 0.6); c.restore(); }
  blit(c, layer("schrottkran-magnet", -84, -176, 84, 12, magnetBild));
  if (laune === "schade") { const f = clamp((l.seit - 1.1) / 0.4, 0, 1); c.save(); c.globalAlpha = 1 - f; c.translate(0, f * 120 - (1 - eo(l.seit / 0.18)) * -70); c.rotate(s.calm ? 0 : Math.sin(l.seit * 14) * 0.05 * (1 - clamp(l.seit, 0, 1))); blit(c, layer("schrottkran-schrott", -100, -16, 100, 90, schrottBild)); c.restore(); }
  augen(c, laune, blickVon(x, y - 106, l.ball), uhr, s.calm);
  c.restore();
}

// ---------- Fans ----------
const FANS = [[215, 0, LACK[3]], [352, 1, LACK[2]], [476, 2, LACK[1]], [668, 0, LACK[0]], [905, 1, LACK[4]], [1046, 2, "#5fc0d8"], [1172, 0, LACK[2]], [1300, 1, LACK[1]]];
const FAN_Y = FT - 52;
function fanBild(b, art, col) {
  linie(b, [[0, -26], [0, -44]], "#9aa3c0", 4, 3); shape(b, ell(0, -48, 7), art === 1 ? "#ffe14d" : ROSA, INK, 4);
  if (art === 2) { shape(b, box(-33, -28, 66, 50, 6), shade(col, -0.1), INK, 5); shape(b, box(-26, -22, 52, 32, 8), "#e9f6ff", INK, 3.5); }
  else { shape(b, art ? ell(0, -2, 30, 27) : box(-31, -28, 62, 52, 12), linX(b, -31, 31, [[0, shade(col, 0.3)], [0.4, col], [1, shade(col, -0.35)]]), INK, 5); b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); box(-21, -21, 22, 5, 2)(b); b.fill(); }
  shape(b, box(-20, 24, 40, 30, 5), shade(col, -0.25), INK, 5); for (const d of [-1, 1]) shape(b, box(d * 33 - 5, -10, 10, 18, 4), "#9aa3c0", INK, 4);
}
function fans(c, s, l) {
  const jubel = s.goalT < JUBEL || (s.k !== undefined && s.k > AN), auf = jubel || (l && l.laune === "schreck"), uhr = s.calm ? 0 : s.t, n = s.still || s.fein !== false ? FANS.length : 4;
  c.save(); c.beginPath(); c.rect(-400, -200, W + 800, FT - 32 + 200); c.clip();
  for (let i = 0; i < n; i++) {
    const [fx, art, col] = FANS[i], x = hintenX(feldX(fx)), y = FAN_Y + 6 - (jubel && !s.calm ? Math.abs(Math.sin(uhr * 5 + i * 1.3)) * 24 : 0), bl = blickVon(x, y, l ? l.ball : { x: W / 2, y: 400 });
    for (const d of [-1, 1]) linie(c, auf ? [[x + d * 34, y + 2], [x + d * 50, y - 22 - (uhr ? Math.sin(uhr * 9 + i + d) * 6 : 0)], [x + d * 45, y - 42]] : [[x + d * 34, y + 2], [x + d * 45, y + 22]], "#9aa3c0", 5, 3);
    blit(c, layer("schrottkran-fan" + i, -42, -60, 42, 60, b => fanBild(b, art, col)), x, y);
    for (const d of [-1, 1]) { shape(c, ell(x + d * 12, y - 6, auf ? 10 : 9), "#fffbe0", INK, 3.5); c.fillStyle = INK; c.beginPath(); c.arc(x + d * 12 + bl[0] * 4, y - 6 + bl[1] * 3.5, 4, 0, TAU); c.fill(); }
    c.lineWidth = 3.5; c.strokeStyle = INK; c.beginPath(); if (auf) c.arc(x, y + 7, 7, 0, Math.PI); else { c.moveTo(x - 6, y + 12); c.lineTo(x + 6, y + 12); } c.stroke();
  }
  c.restore();
}

// ---------- Magnus ----------
/** Bauhelm um die Kopfmitte, Kopfradius 100, Blick nach rechts */
function helmBild(b) {
  const kuppel = q => { q.moveTo(-112, -38); q.quadraticCurveTo(-120, -152, 0, -156); q.quadraticCurveTo(116, -152, 112, -44); q.closePath(); };
  shape(b, kuppel, linX(b, -112, 112, [[0, "#c97a12"], [0.55, GELB], [1, "#ffe88a"]]), INK, 12);
  shape(b, box(-20, -170, 40, 122, 16), "#ffd95c", INK, 10);
  shape(b, box(-122, -58, 276, 24, 12), "#ffd95c", INK, 11);
  // Zeichen: Hufeisen mit offenen Polen nach unten
  const u = q => { q.moveTo(38, -64); q.lineTo(38, -96); q.arc(66, -96, 28, Math.PI, 0); q.lineTo(94, -64); q.lineTo(78, -64); q.lineTo(78, -96); q.arc(66, -96, 12, 0, Math.PI, true); q.lineTo(54, -64); q.closePath(); };
  shape(b, u, ROT, INK, 8); inside(b, u, () => { b.fillStyle = "#fff"; b.fillRect(30, -76, 80, 20); }); shape(b, u, null, INK, 6);
}
const helm = (c, k) => { c.scale(k, k); blit(c, layer("schrottkran-helm", -140, -185, 170, -15, helmBild)); };
/** Neigung des Kopfs wie in render.js (drawPlayer) */
const neigung = p => (p.slide > 0 ? -p.slideDir * 0.34 : !p.onG ? clamp(p.vx / 700, -1, 1) * 0.06 : clamp(p.vx / 600, -1, 1) * 0.09);
function fernsteuerung(c, p, r, an, s) {
  const d = -p.dir, hoch = an ? -r * 0.22 : 0;
  c.save(); c.translate(p.x + d * r * 1.02, p.y + r * 0.42 + hoch); c.scale(d * r / 54, r / 54); c.rotate(-0.16);
  linie(c, [[8, -14], [15, -52]], "#cfd6e8", 4, 3);
  if (an) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, 15, -56, 38, "255,79,216", 0.9); c.restore(); c.lineCap = "round"; for (const k of [0, 1]) { c.strokeStyle = k ? "rgba(255,196,242,.55)" : "rgba(255,196,242,.95)"; c.lineWidth = 4; c.beginPath(); c.arc(15, -56, 19 + k * 11, -Math.PI * 0.8, -Math.PI * 0.2); c.stroke(); } }
  shape(c, ell(15, -56, 8), an ? "#ff8be8" : "#7a4a86", INK, 4);
  shape(c, box(-19, -18, 38, 42, 8), lin(c, -18, 24, [[0, "#5a5684"], [1, DUNKEL]]), INK, 5); shape(c, ell(0, -5, 8), an ? "#ff8be8" : ROT, INK, 3.5); shape(c, box(-11, 9, 22, 8, 3), GELB, INK, 3);
  if (an && !s.calm) { c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(0, -5, 13, 0, TAU); c.stroke(); }
  c.restore();
}

/** Ein ganzer Einsatz für das Labor: der Ball liegt bei x, Warnung läuft seit t Sekunden */
const einsatz = (st, W0, t, x = 0.56, ball = {}) => { const z = st.ix.arena, X = W0 * x; z.p = 1; z.a = st.el + WARNUNG - t; z.x = X; Object.assign(st.b, { x: X + 40, y: 616, vx: 0, vy: 0, ...ball }); Object.assign(st.p[0], { x: W0 * 0.3 }); Object.assign(st.p[1], { x: W0 * 0.78 }); };
const DUELL = { koepfe: ["kalle", "magnus"] };

export default kit => ({
  bg(b, R) {
    himmel(b, R); ferne(b, R);
    stapel(b, R.x0 - 20, 3, 118, 3, 0.45); stapel(b, feldX(228), 2, 104, 8, 0.5); stapel(b, feldX(1210), 2, 106, 5, 0.5); stapel(b, feldX(1590), 3, 112, 9, 0.5);
    kran(b);
    stapel(b, feldX(-10), 2, 116, 4, 0); stapel(b, feldX(112), 1, 106, 6, 0); reifen(b, feldX(566), FT - 2, 4); reifen(b, feldX(790), FT - 2, 3); stapel(b, feldX(1548), 1, 108, 7, 0); stapel(b, feldX(1666), 2, 118, 2, 0);
    zaun(b, R); boden(b, R, kit);
  },
  mid(c, s) {
    if (s.still && !s.st) { fans(c, s, null); return; }   // Hintergrund für niedrige Grafik: das Übrige malt lite je Bild
    const l = lage(s); s = { ...s, fein: true };
    fans(c, s, l); lampe(c, l.an || !s.z, s.t, s.calm);
    const { x, y } = kabine(); katze(c, l.laune, blickVon(x, y, l.ball), l.phase === 3 ? -0.2 : l.phase ? 0.9 : 0.4, s.t, s.calm);
    magnet(c, l, s);
    if (!s.z) { feldlinien(c, l, { x: l.x, y: HAENGT, r: 26 }, 0); drawBall(c, "klassik", l.x, HAENGT, 26, 0.5, 1, null, { t: 0 }); }
  },
  lite(c, s) {
    const l = lage(s), { x, y } = kabine(); s = { ...s, fein: false };
    lampe(c, l.an, s.t, s.calm); katze(c, l.laune, blickVon(x, y, l.ball), l.phase === 3 ? -0.2 : 0.4, s.t, true); magnet(c, l, s);
  },
  vorn: ruf,
  amBall(c, b, s) { if (s.z.p > 1) feldlinien(c, lage(s), b, s.calm ? 0 : s.t); },
  // Staub im Gegenlicht
  air(c, s) {
    if (s.calm) return;
    for (let i = 0; i < 16; i++) { const x = ((i * 0.618 * W + s.t * (9 + i % 5 * 4)) % (W + 80)) - 40, y = 180 + ((i * 97) % 400) + Math.sin(s.t * 0.7 + i) * 16; c.globalAlpha = 0.28 + 0.2 * Math.sin(s.t * 1.1 + i * 2); c.fillStyle = "#ffe2a4"; c.beginPath(); c.arc(x, y, 2 + i % 3, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
  amSpieler(c, p, s) {
    if (p.i !== 1) return;
    const r = HR * p.sc, k = s.k === undefined || s.calm ? 9 : s.k, l = lage(s);
    // Tor gegen ihn: der Helm fliegt hoch und klebt am Magneten, zum Anstoß kommt er zurück
    const weg = s.goalI === 0 && !s.wdh && s.k === undefined && s.goalT < JUBEL ? Math.min(eo(s.goalT / 0.45), 1 - smooth((s.goalT - JUBEL + 0.45) / 0.45)) : 0;
    if (k > UNTEN_AN && k < UNTEN_AN + 0.5) { const f = (k - UNTEN_AN) / 0.5; c.globalAlpha = 0.8 * (1 - f); for (const d of [-1, 1]) for (const [u, v, q] of [[60, 0, 15], [88, -8, 11], [42, -14, 10]]) shape(c, ell(p.x + d * (u + 60 * eo(f)), G - 8 + v - 14 * f, q * (1 + f), q * (0.8 + f)), "#e9cfa4", null); c.globalAlpha = 1; }
    c.save();
    if (weg > 0) { const f = s.calm ? Math.round(weg) : weg; c.translate(p.x + (l.x - p.x) * f, p.y + (l.y + r * 1.5 - p.y) * f - Math.sin(f * Math.PI) * 60); c.rotate((1 - f) * f * 9 + (s.calm ? 0 : Math.sin(s.t * 6) * 0.05 * f)); }
    else {
      const rutsch = k < UNTEN_AN ? 0 : k < HELM_HOCH ? back((k - UNTEN_AN) / 0.22) : 1 - back((k - HELM_HOCH) / 0.25);
      c.translate(p.x, p.y + r); c.rotate(neigung(p)); c.translate(0, -r + rutsch * r * 0.46); c.rotate(p.dir * rutsch * 0.12);
    }
    c.scale(p.dir, 1); helm(c, r / 100); c.restore();
    if (k > AN - 0.25) fernsteuerung(c, p, r, s.k === undefined ? l.phase > 0 : k > AN, s);
  },
  auftrittLage(st, k) {
    if (k >= UNTEN_AN + 0.2) return { ...st, p: [st.p[0], { ...st.p[1], mood: k < HELM_HOCH ? "sad" : "happy" }] };
    const l = lage({ z: st.ix.arena, st, el: 0, k }), p = st.p[1], f = Math.max(0, k - LOS), haengt = l.y + HR * 1.5;
    const y = Math.min(p.y, k < LOS ? haengt : AB + HR * 1.5 + 1900 * f * f);
    return { ...st, p: [{ ...st.p[0] }, { ...p, x: k < LOS ? l.x : p.x, y, vx: 0, vy: 0, onG: y >= p.y, land: k > UNTEN_AN ? 0.2 - (k - UNTEN_AN) : 0, mood: "sad" }] };
  },
  ereignis(e, fx) {
    if (e.k === "schrottkran-los") { fx.burst("post", e.x, e.y); fx.burst("ring", e.x, e.y, { col: ROSA }); fx.shake(7); }
    if (e.k === "schrottkran-griff") fx.burst("pu", e.x, e.y, { col: ROSA });
    if (e.k === "schrottkran-schrott") { fx.burst("dust", e.x, G); fx.shake(3); }
  },
  szenen: [
    { name: "auftritt", w: { ...DUELL, auftritt: true }, bild: 116, takte: 260 },
    { name: "warnung", w: DUELL, stelle: (st, B) => einsatz(st, B, 0), bild: 52, takte: 200 },
    { name: "griff", w: DUELL, stelle: (st, B) => einsatz(st, B, 1.3), bild: 42, takte: 180 },
    { name: "fahrt", w: DUELL, stelle: (st, B) => einsatz(st, B, 1.45, 0.62), bild: 92, takte: 240 },
    { name: "befreit", w: DUELL, stelle(st, B) { einsatz(st, B, 1.45, 0.5); st.ix.arena.p = 2; st.ix.arena.a = st.el - 0.3; Object.assign(st.b, { x: B * 0.5, y: HAENGT }); Object.assign(st.p[0], { x: B * 0.5 - 34, y: 520, vy: -820, onG: false }); }, bild: 12, takte: 200 },
    { name: "fehlgriff", w: DUELL, stelle: (st, B) => einsatz(st, B, 1.3, 0.5, { x: B * 0.3, y: 300, vx: -200, vy: -500 }), bild: 128, takte: 240 },
  ],
});
/** Zwei kräftige Feldlinien von den Polen zum Ball: Klauen in einer Sekunde lesbar */
function feldlinien(c, l, b, t) {
  c.lineCap = "round";
  for (const d of [-1, 1]) for (const [w, col] of [[12, INK], [6.5, "#fff"], [2.5, ROSA]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(l.x + d * 50, l.y); c.bezierCurveTo(l.x + d * (62 + Math.sin(t * 11) * 4), l.y + 26, b.x + d * (b.r + 34), b.y + 8, b.x + d * b.r * 0.86, b.y + b.r * 0.42); c.stroke(); }
  c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 3.5; c.beginPath(); c.arc(b.x, b.y, b.r + 7, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
}
