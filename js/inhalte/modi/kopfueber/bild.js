// Kopfüber: Tagwiese unten, Nachtwiese an der Decke, dazwischen ein Abendhimmel. Beide Wiesen, Dörfer und das Reich der
// Maulwürfe sind dieselbe Zeichnung in zwei Farbsätzen; die obere steht auf dem Kopf (auf). Der Heißluftballon ist die Uhr bis
// zum Dreh. Spieler, Ball und die beiden aktiven Tore spiegelt das Spiel (spiegel); die anderen Tore schlafen flach im Gras.
import { G, GOAL_H, GOAL_W, HR, INK, TAU, TEAM_RGB, W, back, bigText, blit, bodenX, box, clamp, drawBall, drawHead, ell, eo, glow, inside, layer, lin, poly, rng, shape, smooth, trn } from "../../zeichnen.js";

const OBEN = 800;                      // y im Raum der anderen Wiese: 800 - y
const HK = 548, KANTE = 654;           // hintere Kante der Wiese, vordere Kante der Grasnarbe
const VORWARNUNG = 2, PLUMPS = 0.5;    // Sekunden wie in mechanik.js; Dauer des Purzelns
const KLAPP = 0.5;                     // so lange klappen die Tore auf und zu
const TAG = { a: "#63cf5e", b: "#4fbb54", tief: "#2f8f49", rand: "#237a42", halm: ["#3fa84c", "#7fe070"], erde: ["#a5613c", "#5e2f22"], stein: ["#c08a66", "#7a4430"], linie: "rgba(255,255,255,.82)", blume: ["#ffffff", "#ff9bc4", "#ffe066"], huegel: ["#c5dd8e", "#93cc86"], schein: "255,240,170", brocken: ["#5fc95a", "#3fa84c", "#8a4b2e"] };
const NACHT = { a: "#4a6fdc", b: "#3c5bc4", tief: "#2b3f99", rand: "#223080", halm: ["#4a73d8", "#6f9cf0"], erde: ["#46307c", "#1c1140"], stein: ["#6a52a8", "#33215f"], linie: "rgba(214,232,255,.8)", blume: ["#c9f4ff", "#e9b8ff", "#fff3b8"], huegel: ["#8a5aa8", "#5f459c"], schein: "170,214,255", brocken: ["#5a86ea", "#3c5bc4", "#46307c"] };
const FARBSATZ = [TAG, NACHT];

/** fn im Raum einer Wiese zeichnen: 0 unten wie immer, 1 oben auf dem Kopf */
function auf(c, seite, fn) { c.save(); if (seite) { c.translate(0, OBEN); c.scale(1, -1); } fn(); c.restore(); }
/** Vorwarnung 0 bis 1 */
const warnung = z => (z ? (z.w ? 1 : clamp(1 - z.t / VORWARNUNG, 0, 1)) : 0);
/** Tick der Vorwarnung (0 bis 3) und Sekunden seit ihm */
const tick = z => { const n = z.t <= 0.7 ? 3 : z.t <= 1.35 ? 2 : z.t <= VORWARNUNG ? 1 : 0; return [n, [0, VORWARNUNG, 1.35, 0.7][n] - z.t]; };
/** Kurzer Buckel 0..1..0 für u von 0 bis 1 */
const buckel = u => (u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0);
/** Abstand von der Mitte als Verzug: Vom Ballon läuft beim Dreh eine Welle nach außen */
const verzug = x => Math.abs(x - W / 2) / W * 0.8;

// ---------- Hintergrund ----------
function himmel(b, R) {
  b.fillStyle = lin(b, OBEN - HK, HK, [[0, "#5a3f9c"], [0.24, "#8f58ae"], [0.5, "#f58c94"], [0.76, "#ffc57c"], [1, "#fff0b8"]]); b.fillRect(R.x0, OBEN - HK - 4, R.x1 - R.x0, 2 * HK - OBEN + 8);
  const r = rng(41); b.fillStyle = "#fff6d8";
  for (let i = 0; i < 70; i++) { const y = r(256, 372), k = r(0.8, 2.3) * (1 - (y - 256) / 180); b.globalAlpha = r(0.4, 0.95); b.beginPath(); b.arc(r(R.x0, R.x1), y, k, 0, TAU); b.fill(); }
  b.globalAlpha = 1;
  // Sonne halb hinter den Hügeln, Mondsichel darüber
  const sx = W * 0.34, mx = W * 0.64;
  glow(b, sx, 506, 330, "255,246,190", 0.95); b.fillStyle = "#fffbe0"; b.beginPath(); b.arc(sx, 502, 40, 0, TAU); b.fill();
  glow(b, mx, 352, 120, "226,214,255", 0.6); b.fillStyle = "#f4ecff"; b.beginPath(); b.arc(mx, 352, 24, 0.55, TAU - 1.2); b.arc(mx + 11, 346, 20, TAU - 0.95, 0.75, true); b.closePath(); b.fill();
  // Schichtwolken im Gegenlicht
  for (const [u, y, k, col] of [[0.12, 420, 1.1, "255,214,190"], [0.47, 372, 0.8, "255,190,196"], [0.8, 432, 1.25, "255,220,186"], [0.93, 366, 0.7, "226,170,214"], [0.27, 356, 0.6, "214,160,214"]]) {
    b.fillStyle = `rgba(${col},.75)`; b.beginPath(); for (const [dx, dy, w, h] of [[-62, 6, 46, 9], [0, 0, 70, 13], [66, 7, 52, 8], [-14, -11, 34, 13], [26, -9, 28, 11]]) { b.moveTo(W * u + (dx + w) * k, y + dy * k); b.ellipse(W * u + dx * k, y + dy * k, w * k, h * k, 0, 0, TAU); } b.fill();
  }
}
/** Hügel am Horizont: hell und ohne Kontur, damit Köpfe und Ball davor klar bleiben */
function huegel(b, R, F, nacht) {
  const kette = (h, f, p, col, y) => { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, HK + 4); for (let x = R.x0; x <= R.x1 + 12; x += 12) b.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(x * f + p))); b.lineTo(R.x1 + 12, HK + 4); b.fill(); };
  kette(38, 0.0056, nacht ? 2.2 : 0.4, F.huegel[0], HK - 26); kette(26, 0.0083, nacht ? 0.6 : 2.4, F.huegel[1], HK - 8);
}
// Dorf je Wiese: Häuser [Ort, Breite, Höhe, Dachfarbe, Turm], Bäume [Ort, Größe]; die Mitte gehört dem Ballon
const HAEUSER = [[[0.15, 78, 54, 0], [0.202, 44, 84, 1, 1], [0.25, 70, 58, 1], [0.664, 72, 52, 0], [0.86, 78, 58, 1]], [[0.165, 74, 54, 0], [0.214, 66, 68, 1], [0.262, 44, 82, 0, 1], [0.375, 62, 50, 1], [0.795, 78, 58, 1], [0.848, 46, 88, 0, 1]]];
const BAEUME = [[[0.105, 1.3], [0.312, 1.5], [0.4, 1.05], [0.6, 1.2], [0.735, 1.5], [0.915, 1.35]], [[0.105, 1.45], [0.32, 1.4], [0.425, 1], [0.6, 1.35], [0.715, 1.15], [0.905, 1.5]]];
function hausBild(b, nacht, w, h, k, turm) {
  const [wand, dach, fenster, tuer] = nacht ? ["#bda9ee", ["#e98bbd", "#7fb0f0"], "#ffe27a", "#6a4aa8"] : ["#fff0d2", ["#f0805a", "#e9a04c"], "#8fc3ea", "#b9744a"], d = turm ? h * 0.6 : h * 0.62;
  if (!turm) { b.fillStyle = dach[k]; b.fillRect(w * 0.18, -h - d * 0.95, 12, d * 0.6); }
  b.fillStyle = wand; b.fillRect(-w / 2, -h, w, h + 3); b.fillStyle = "rgba(60,30,90,.16)"; b.fillRect(w * 0.16, -h, w * 0.34, h + 3); b.fillRect(-w / 2, -h, w, 6);
  shape(b, poly(turm ? [[-w * 0.68, -h + 3], [0, -h - d], [w * 0.68, -h + 3]] : [[-w * 0.64, -h + 3], [-w * 0.38, -h - d], [w * 0.38, -h - d], [w * 0.64, -h + 3]]), dach[k], null);
  b.fillStyle = "rgba(255,255,255,.28)"; b.beginPath(); poly(turm ? [[-w * 0.68, -h + 3], [0, -h - d], [-w * 0.2, -h + 3]] : [[-w * 0.64, -h + 3], [-w * 0.38, -h - d], [-w * 0.14, -h - d], [-w * 0.3, -h + 3]])(b); b.fill();
  if (nacht) glow(b, 0, -h * 0.6, w * 0.85, "255,214,110", 0.4);
  for (const u of turm ? [0] : [-0.27, 0.27]) { shape(b, box(w * u - 9, -h * 0.8, 18, 21, turm ? [9, 9, 3, 3] : 4), fenster, nacht ? "#7a58bc" : "#fffaf0", 3.5); b.fillStyle = nacht ? "#7a58bc" : "#fffaf0"; b.fillRect(w * u - 1.2, -h * 0.8, 2.4, 21); }
  b.fillStyle = tuer; b.beginPath(); box(-7, -21, 14, 24, [7, 7, 0, 0])(b); b.fill();
}
function baumBild(b, nacht) {
  b.fillStyle = nacht ? "#6a4aa8" : "#b98a5c"; b.fillRect(-3, -15, 6, 17);
  b.fillStyle = nacht ? "#4f93b4" : "#6fbd70"; b.beginPath(); if (nacht) for (const [y, w] of [[10, 17], [24, 13], [37, 9]]) { b.moveTo(-w, -y); b.lineTo(0, -y - 24); b.lineTo(w, -y); } else { b.arc(0, -30, 17, 0, TAU); b.arc(9, -20, 12, 0, TAU); } b.fill();
  b.fillStyle = "rgba(255,255,255,.2)"; b.beginPath(); if (nacht) for (const [y, w] of [[10, 17], [24, 13], [37, 9]]) { b.moveTo(-w, -y); b.lineTo(0, -y - 24); b.lineTo(-w * 0.2, -y); } else b.arc(-6, -34, 8, 0, TAU); b.fill();
}
/** Wippen am Ort x: Die alte Wiese streckt sich der Schwerkraft nach, die neue wird beim Aufprall gestaucht */
function wippen(z, x, seite) {
  const [n, seit] = tick(z), q = z.k - verzug(x) - (seite === z.side ? 0.42 : 0), hub = seite === z.side ? -0.34 : 0.4;
  return (q > 0 && q < 1.2 ? hub * Math.sin(q * 15) * Math.exp(-q * 4.2) : 0) + (seite === z.side && n && z.k > 1.6 ? 0.1 * Math.sin(seit * 20) * Math.exp(-seit * 6) : 0);
}
function doerfer(c, z, leben) {
  // In Ruhe ein Streifen je Dorf, beim Wippen die Häuser und Bäume einzeln
  const [n, seit] = z ? tick(z) : [0, 0], bewegt = leben && (z.k < 2 || (n > 0 && seit < 0.6));
  const alles = (q, seite) => {
    const setz = (l, x, k = 1) => { const a = bewegt ? wippen(z, x, seite) : 0; q.save(); q.translate(x, HK); q.scale(k * (1 - a * 0.6), k * (1 + a)); blit(q, l); q.restore(); };
    for (const [u, k] of BAEUME[seite]) setz(layer("kopfueber-baum" + seite, -24, -66, 24, 4, b => baumBild(b, seite), 1.5), W * u, k);
    HAEUSER[seite].forEach(([u, w, h, k, turm], i) => setz(layer(`kopfueber-haus${seite}${i}`, -w, -h * 1.75, w, 5, b => hausBild(b, seite, w, h, k, turm)), W * u));
  };
  for (const seite of [0, 1]) auf(c, seite, () => { if (bewegt) alles(c, seite); else blit(c, layer("kopfueber-dorf" + seite, W * 0.08, HK - 150, W * 0.94, HK + 5, q => alles(q, seite))); });
}
function wiese(b, R, F, nacht) {
  const n = 18, M = W / 2;
  // Mähstreifen laufen auf denselben Fluchtpunkt zu wie die Tore
  for (let i = -4; i < n + 4; i++) { const p = [i * W / n, (i + 1) * W / n]; b.fillStyle = i % 2 ? F.a : F.b; b.beginPath(); b.moveTo(bodenX(p[0], HK), HK); b.lineTo(bodenX(p[1], HK) + 1, HK); b.lineTo(bodenX(p[1], KANTE) + 1, KANTE); b.lineTo(bodenX(p[0], KANTE), KANTE); b.fill(); }
  b.fillStyle = lin(b, HK, KANTE, [[0, "rgba(20,20,70,.26)"], [0.35, "rgba(20,20,70,0)"], [0.8, `rgba(${F.schein},0)`], [1, `rgba(${F.schein},.3)`]]); b.fillRect(R.x0, HK, R.x1 - R.x0, KANTE - HK);
  // Linien: hintere Seitenlinie, Mittelkreis, Strafräume
  b.save(); b.beginPath(); b.rect(R.x0, HK, R.x1 - R.x0, KANTE - HK); b.clip(); b.strokeStyle = F.linie; b.lineWidth = 3.5; b.lineCap = b.lineJoin = "round";
  const yb = HK + 13; b.beginPath(); b.moveTo(bodenX(GOAL_W, yb), yb); b.lineTo(bodenX(W - GOAL_W, yb), yb); b.moveTo(M, yb); b.lineTo(M, KANTE); b.stroke();
  b.beginPath(); b.ellipse(M, G + 6, 178, 62, 0, 0, TAU); b.stroke();
  for (const d of [-1, 1]) { const x = d * (M - GOAL_W), y = HK + 34; b.beginPath(); b.moveTo(bodenX(M + x, KANTE), KANTE); b.lineTo(bodenX(M + x, yb), yb); b.moveTo(bodenX(M + x, y), y); b.lineTo(bodenX(M + x - d * 250, y), y); b.lineTo(bodenX(M + x - d * 250, KANTE), KANTE); b.stroke(); }
  b.restore();
  // Blüten im Gras
  const r = rng(nacht ? 77 : 23);
  for (let i = 0; i < (nacht ? 16 : 26); i++) { const x = r(R.x0, R.x1), y = r(HK + 22, KANTE - 6), k = r(2.2, 3.6) * (0.7 + (y - HK) / 260); b.fillStyle = F.blume[i % 3]; b.beginPath(); for (let q = 0; q < 4; q++) { const a = q * TAU / 4 + i; b.moveTo(x + Math.cos(a) * k + k, y + Math.sin(a) * k * 0.7); b.arc(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.7, k, 0, TAU); } b.fill(); b.fillStyle = nacht ? "#fff" : "#ffb020"; b.beginPath(); b.arc(x, y, k * 0.7, 0, TAU); b.fill(); }
  // Halme an der hinteren Kante: oben hängen sie lang herunter
  for (const [m, col] of F.halm.entries()) { b.fillStyle = col; b.beginPath(); for (let x = R.x0 + m * 5; x < R.x1; x += r(7, 13)) { const h = r(7, 18) * (m ? 0.7 : 1), q = r(-6, 6); b.moveTo(x - 3.2, HK + 3); b.quadraticCurveTo(x - 1 + q * 0.2, HK - h * 0.6, x + q, HK - h); b.quadraticCurveTo(x + 2.5 + q * 0.2, HK - h * 0.5, x + 3.2, HK + 3); } b.fill(); }
  if (nacht) for (let x = R.x0 + 30; x < R.x1; x += r(190, 330)) { const h = r(20, 28), q = r(-5, 5); b.strokeStyle = F.halm[1]; b.lineWidth = 2; b.beginPath(); b.moveTo(x, HK); b.quadraticCurveTo(x, HK - h * 0.7, x + q, HK - h); b.stroke(); shape(b, c => { c.moveTo(x + q - 6, HK - h - 6); c.quadraticCurveTo(x + q - 6, HK - h + 6, x + q, HK - h + 6); c.quadraticCurveTo(x + q + 6, HK - h + 6, x + q + 6, HK - h - 6); c.lineTo(x + q, HK - h - 2); c.closePath(); }, "#f1d0ff", null); }
}
// Das Reich der Maulwürfe: ein Netz aus Gängen, das alle Höhlen verbindet. Gänge: Breite, dann Punkte [Ort zur Mitte in W, Tiefe];
// Höhlen: [Ort, Tiefe, halbe Breite, halbe Höhe]. Die Stuben liegen flach unter der Wiese, damit sie auch am Handy im Bild sind
const STUBE = { u: 0.24, y: 74, boden: 118 };
const GAENGE = [[42, [-0.72, 76], [-0.44, 60], [-0.24, 80], [-0.12, 68], [0, 58], [0.12, 70], [0.24, 80], [0.45, 62], [0.72, 74]], [32, [-0.19, 74], [-0.165, 112], [-0.08, 148]], [32, [0.19, 74], [0.155, 110], [0.08, 148]], [32, [-0.375, 68], [-0.38, 110], [-0.42, 150]], [32, [0.385, 68], [0.38, 112], [0.41, 150]], [26, [-0.42, 158], [-0.31, 184], [-0.2, 172], [-0.08, 156]], [26, [0.41, 158], [0.31, 186], [0.2, 172], [0.08, 156]], [26, [-0.42, 156], [-0.6, 176]], [26, [0.41, 156], [0.6, 172]], [24, [-0.31, 182], [-0.29, 260]], [24, [0.31, 184], [0.33, 260]], [24, [0, 170], [0.02, 270]]];
const HOEHLEN = [[-STUBE.u, STUBE.y, 112, 50], [STUBE.u, STUBE.y, 112, 50], [0, 146, 176, 40], [-0.42, 150, 96, 38], [0.41, 150, 96, 38]];
/** Schnitt durch die Erde: Grasnarbe, Wurzeln, Gänge und Höhlen; zum Bildrand hin wird es dunkel */
function erdreich(b, R, F, nacht) {
  const r = rng(nacht ? 9 : 5), y0 = KANTE, tief = Math.max(R.y1, y0 + 60), M = W / 2, breit = R.x1 - R.x0;
  b.fillStyle = lin(b, y0, y0 + 230, [[0, F.erde[0]], [1, F.erde[1]]]); b.fillRect(R.x0, y0, breit, tief - y0);
  b.fillStyle = "rgba(255,255,255,.045)"; for (let k = 0; k < 3; k++) { b.beginPath(); const y = y0 + 50 + k * 62; b.moveTo(R.x0, y); for (let x = R.x0; x <= R.x1 + 30; x += 30) b.lineTo(x, y + Math.sin(x * 0.011 + k * 2) * 12); for (let x = R.x1 + 30; x >= R.x0; x -= 30) b.lineTo(x, y + 18 + Math.sin(x * 0.013 + k) * 9); b.fill(); }
  for (let i = 0; i < 34; i++) { const x = r(R.x0, R.x1), y = y0 + r(34, 250), k = r(4, 12); b.fillStyle = F.stein[1]; b.beginPath(); b.ellipse(x, y, k * 1.35, k, r(-0.4, 0.4), 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.12)"; b.beginPath(); b.ellipse(x - k * 0.35, y - k * 0.35, k * 0.6, k * 0.3, -0.4, 0, TAU); b.fill(); }
  // Netz dreimal übereinander: Kontur, heller Boden, dunkles Inneres (etwas höher)
  const weg = pts => { b.beginPath(); pts.forEach(([u, y], i) => { const x = M + W * u, v = pts[i + 1]; if (!i) b.moveTo(x, y0 + y); else if (v) b.quadraticCurveTo(x, y0 + y, (x + M + W * v[0]) / 2, y0 + (y + v[1]) / 2); else b.lineTo(x, y0 + y); }); };
  const hoehle = ([u, y, rx, ry], m, dy) => { const n = 22; b.beginPath(); for (let i = 0; i <= n; i++) { const a = i % n * TAU / n, w = 1 + 0.055 * Math.sin(a * 5 + u * 9) + 0.045 * Math.sin(a * 8 + y); b.lineTo(M + W * u + Math.cos(a) * (rx * w + m), y0 + y + dy + Math.sin(a) * (ry * w + m)); } b.closePath(); b.fill(); };
  const innen = nacht ? "#24155c" : "#4a2024", boden = nacht ? "#8468d6" : "#e0935a"; b.lineCap = b.lineJoin = "round";
  for (const [m, dy, col] of [[5, 0, INK], [0, 0, boden], [-4, -4, innen]]) { b.fillStyle = b.strokeStyle = col; for (const [w, ...pts] of GAENGE) { b.lineWidth = w + 2 * m; b.save(); b.translate(0, dy); weg(pts); b.stroke(); b.restore(); } for (const h of HOEHLEN) hoehle(h, m, dy); }
  b.fillStyle = lin(b, y0 + 60, y0 + 270, [[0, "rgba(12,5,34,0)"], [1, "rgba(12,5,34,.62)"]]); b.fillRect(R.x0, y0 + 60, breit, Math.max(0, tief - y0 - 60));
  // Warmes Licht in den Stuben, Laternen in den Gängen, unten die große Grotte
  const lampe = (u, y, k) => { const x = M + W * u, yy = y0 + y; b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.moveTo(x, yy - 17 * k); b.lineTo(x, yy - 6 * k); b.stroke(); shape(b, box(x - 7 * k, yy - 7 * k, 14 * k, 18 * k, 5), "#ffd76a", INK, 3); glow(b, x, yy + 2, 78 * k, "255,206,110", 0.55); };
  for (const d of [-1, 1]) { const x = M + W * STUBE.u * d; glow(b, x, y0 + 78, 128, "255,196,104", 0.85, 0.5); lampe(STUBE.u * d - 0.047 * d, 52, 1); lampe(0.115 * d, 62, 0.85); lampe(0.45 * d, 54, 0.85); lampe(0.375 * d, 104, 0.7); lampe(0.29 * d, 176, 0.7); glow(b, M + W * 0.415 * d, y0 + 152, 110, "255,186,96", 0.55, 0.5); }
  if (nacht) { glow(b, M, y0 + 152, 210, "120,210,255", 0.75, 0.5); for (const [u, y, k] of [[-0.055, 172, 0.95], [0, 177, 1.4], [0.052, 173, 1.05], [-0.44, 176, 1], [-0.4, 178, 0.8], [0.385, 176, 0.85], [0.43, 177, 1.05]]) kristall(b, M + W * u, y0 + y, k); }
  else { glow(b, M, y0 + 150, 200, "255,196,104", 0.75, 0.5); pilze(b, M - 82, y0 + 173); pilze(b, M + 88, y0 + 172); schnecke(b, M + 4, y0 + 157); schatz(b, M - W * 0.42, y0 + 152); knochen(b, M + W * 0.41, y0 + 162); }
  b.fillStyle = "rgba(14,6,38,.34)"; b.fillRect(R.x0, y0, breit, tief - y0);   // gedämpft: Der Blick bleibt auf dem Feld
  // Wurzeln hängen aus der Wiese bis in die Gänge
  b.strokeStyle = nacht ? "#7d62c4" : "#7a4630"; for (let i = 0; i < 15; i++) { const x = r(R.x0, R.x1), l = r(26, 62), q = r(-22, 22); for (const [dx, k] of [[0, 1], [q * 0.8, 0.6]]) { b.lineWidth = 6 * k; b.beginPath(); b.moveTo(x, y0 + 10); b.quadraticCurveTo(x + dx * 0.2 + 4, y0 + 10 + l * k * 0.6, x + q * 0.4 + dx, y0 + 12 + l * k); b.stroke(); } }
  // Grasnarbe mit gewelltem Rand
  const narbe = c => { c.moveTo(R.x0 - 40, y0 - 4); let x = R.x0 - 40; while (x < R.x1 + 40) { const w = r(26, 44), h = r(10, 20); c.quadraticCurveTo(x + w * 0.1, y0 + 12 + h, x + w * 0.55, y0 + 11 + h); c.quadraticCurveTo(x + w, y0 + 10 + h, x + w, y0 + 14); x += w; } c.lineTo(x, y0 - 4); c.closePath(); };
  shape(b, narbe, lin(b, y0 - 4, y0 + 34, [[0, F.tief], [1, F.rand]]), INK, 4.5);
  b.fillStyle = F.halm[1]; b.fillRect(R.x0, y0 - 6, breit, 5); b.fillStyle = INK; b.globalAlpha = 0.25; b.fillRect(R.x0, y0 - 1, breit, 3); b.globalAlpha = 1;
}
function kristall(b, x, y, m = 1) { glow(b, x, y - 14 * m, 58 * m, "150,220,255", 0.6); for (const [dx, h, a, col] of [[-15, 34, -0.45, "#7fb8ff"], [14, 30, 0.5, "#c79bff"], [0, 46, 0, "#a9f0ff"]]) { b.save(); b.translate(x + dx * m, y); b.scale(m, m); b.rotate(a); shape(b, poly([[-9, 0], [-9, -h * 0.66], [0, -h], [9, -h * 0.66], [9, 0]]), col, INK, 3.5); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(-5, -h * 0.62, 4, h * 0.52); b.restore(); } }
function pilze(b, x, y) { for (const [dx, k, col] of [[-17, 0.75, "#ffb35c"], [18, 0.85, "#ff8fa8"], [0, 1.2, "#ff6f61"]]) { b.save(); b.translate(x + dx, y); b.scale(k, k); shape(b, box(-5, -20, 10, 22, 4), "#fff0d8", INK, 3); shape(b, c => { c.arc(0, -18, 16, Math.PI, TAU); c.closePath(); }, col, INK, 3.5); b.fillStyle = "rgba(255,255,255,.85)"; for (const [u, v] of [[-7, -24], [4, -28], [9, -21]]) { b.beginPath(); b.arc(u, v, 2.4, 0, TAU); b.fill(); } b.restore(); } }
function schatz(b, x, y) { glow(b, x, y - 10, 70, "255,214,90", 0.45); shape(b, box(x - 34, y - 6, 68, 32, 4), "#a8622e", INK, 4); shape(b, c => { c.moveTo(x - 36, y - 6); c.quadraticCurveTo(x - 36, y - 32, x, y - 32); c.quadraticCurveTo(x + 36, y - 32, x + 36, y - 6); c.closePath(); }, "#c47a3a", INK, 4); shape(b, box(x - 8, y - 12, 16, 18, 4), "#ffd23f", INK, 3.5); for (const [dx, dy] of [[-48, 22], [46, 24], [58, 16]]) shape(b, ell(x + dx, y + dy, 8, 6), "#ffd23f", INK, 3); }
function knochen(b, x, y) { b.save(); b.translate(x, y); b.rotate(-0.3); const p = c => { for (const [dx, dy] of [[-26, -7], [-26, 7], [26, -7], [26, 7]]) { c.moveTo(dx + 9, dy); c.arc(dx, dy, 9, 0, TAU); } c.rect(-26, -6, 52, 12); }; b.beginPath(); p(b); b.lineWidth = 8; b.strokeStyle = INK; b.stroke(); b.fillStyle = "#fff3dc"; b.fill(); b.restore(); }
function schnecke(b, x, y) { shape(b, ell(x, y, 24, 22), "#d9a878", INK, 4); b.strokeStyle = "#9a6240"; b.lineWidth = 4; b.beginPath(); for (let a = 0; a < 14; a += 0.4) b.lineTo(x + Math.cos(a) * (2 + a * 1.35), y + Math.sin(a) * (2 + a * 1.25)); b.stroke(); }

// ---------- Leben je Bild ----------
/** Tor der Wiese, auf der gerade keiner spielt: h 1 steht, 0 liegt flach im Gras */
function liegendesTor(c, h) {
  for (const d of [0, 1]) {
    c.globalAlpha = 0.5 + 0.5 * h;
    const X = x => (d ? W - x : x), y1 = G - 4, y0 = y1 - GOAL_H * 0.84 * h - 46 * (1 - h);   // liegend: nach hinten umgeklappt
    const v = [X(GOAL_W), y1], hi = [X(8), y1], vo = [X(GOAL_W + 8 * (1 - h)), y0], ho = [X(8 + 34 * (1 - h)), y0], mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    c.fillStyle = "rgba(10,14,50,.22)"; c.beginPath(); for (const q of [v, hi, ho, vo]) c.lineTo(...q); c.fill();
    c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 1.3; c.beginPath();
    for (let i = 1; i < 9; i++) { c.moveTo(...mix(v, hi, i / 9)); c.lineTo(...mix(vo, ho, i / 9)); }
    for (let i = 1; i < 5; i++) { c.moveTo(...mix(v, vo, i / 5)); c.lineTo(...mix(hi, ho, i / 5)); }
    c.stroke();
    for (const [w, col] of [[9, "rgba(10,18,48,.75)"], [5, "#c9d3ea"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (const q of [hi, ho, vo, v]) c.lineTo(...q); c.closePath(); c.stroke(); }
  }
  c.globalAlpha = 1;
}
/** Die andere Wiese liegt im Schatten; kurz vor dem Dreh wird sie hell */
function licht(c, s, z) {
  const p = smooth(warnung(z)), neu = clamp(z.k / 0.4, 0, 1), x = s.x0 - 60, w = s.x1 - s.x0 + 120;
  for (const seite of [0, 1]) auf(c, seite, () => {
    const an = seite === z.side ? neu : 1 - neu, dunkel = 0.66 * (1 - an) * (1 - 0.85 * p);
    if (dunkel > 0.01) { c.fillStyle = `rgba(22,14,62,${dunkel})`; c.fillRect(x, HK - 2, w, KANTE - HK + 34); }
    const hell = Math.max(an * 0.3, (1 - an) * p);
    if (hell > 0.01) { c.globalAlpha = hell; blit(c, layer("kopfueber-schein" + seite, x, HK - 60, x + w, KANTE, b => { b.fillStyle = lin(b, HK - 60, KANTE, [[0, `rgba(${FARBSATZ[seite].schein},0)`], [0.36, `rgba(${FARBSATZ[seite].schein},.62)`], [1, `rgba(${FARBSATZ[seite].schein},.1)`]]); b.fillRect(x, HK - 60, w, KANTE - HK + 60); }, 0.25)); c.globalAlpha = 1; }
  });
}
const WOLLE = [[-19, -2, 11], [-10, -13, 12], [4, -15, 13], [17, -8, 12], [18, 5, 11], [4, 9, 13], [-12, 8, 12]];
/** Schaf um 0,0, Füße bei +22, in Abendfarben; nachts trägt es eine Schlafmütze */
function schafBild(b, nacht) {
  const L = nacht ? "#7d66b8" : "#b0708e", kopf = nacht ? "#8f78c8" : "#b97a94"; b.lineCap = "round"; b.lineWidth = 6; b.strokeStyle = L; for (const x of [-10, -3, 8, 15]) { b.beginPath(); b.moveTo(x, 12); b.lineTo(x, 21); b.stroke(); }
  b.fillStyle = nacht ? "#c3b4ee" : "#ffd9d2"; b.beginPath(); for (const [x, y, r] of WOLLE) { b.moveTo(x + r, y); b.arc(x, y, r, 0, TAU); } b.rect(-16, -12, 34, 22); b.fill();
  b.fillStyle = nacht ? "rgba(90,60,160,.22)" : "rgba(190,80,120,.2)"; b.beginPath(); b.ellipse(0, 11, 23, 9, 0, 0, TAU); b.fill();
  shape(b, ell(-26, -5, 10.5, 12.5, 0.25), kopf, null); shape(b, ell(-17, -10, 7, 4, 0.7), kopf, null); b.strokeStyle = "#fff"; b.lineWidth = 2.4; b.beginPath(); b.arc(-29, -6, 3, nacht ? 0.1 : Math.PI + 0.1, nacht ? Math.PI - 0.1 : TAU - 0.1); b.stroke();
  if (nacht) { shape(b, poly([[-36, -13], [-17, -17], [-8, -31]]), "#7fb8ee", null); shape(b, ell(-8, -31, 4.5), "#eaf4ff", null); } else for (let k = 0; k < 5; k++) shape(b, ell(-19 + Math.cos(k * TAU / 5) * 4, -18 + Math.sin(k * TAU / 5) * 4, 3), "#ff8fb0", null);
}
const schaf = nacht => layer("kopfueber-schaf" + nacht, -46, -42, 38, 28, b => schafBild(b, nacht), 1.4);
const HERDE = [[0.335, 0.72, 1, 14], [0.63, 0.86, -1, 24], [0.755, 0.78, -1, 10]];   // Ort, Falldauer, Blick, Höhe am Hang
/** Drei Schafe grasen klein am Hang hinter der Wiese; nur beim Dreh purzeln sie groß durchs Bild */
function schafe(c, s, z, flug) {
  const t = s.t, p = warnung(z);
  HERDE.forEach(([u, dauer, d, hoch], i) => {
    const q = flug ? clamp(z.k / dauer, 0, 1) : 1, nach = z.k - dauer, von = 1 - z.side, fuss = HK - hoch;
    const gr = 0.62 + 1.05 * buckel(q), mitte = 22 * gr, y = seite => (seite ? OBEN - fuss + mitte : fuss - mitte);
    const hub = (flug ? smooth(p * 1.3 - i * 0.12) * 26 + Math.sin(t * 5 + i * 2) * 3 * p : 0) + (s.goalT < 2.4 && flug ? Math.abs(Math.sin(s.goalT * 7 + i)) * 13 * (1 - s.goalT / 2.4) : 0);
    const cy = q < 1 ? y(von) + (y(z.side) - y(von)) * q * q : y(z.side) + (z.side ? 1 : -1) * hub;
    const dreh = q < 1 ? Math.PI * (von + (i % 2 ? 1 : -1) * smooth(q) * (von ? -1 : 1)) : z.side * Math.PI + (flug ? Math.sin(t * 4 + i) * 0.22 * p : 0);
    const sq = flug && nach > 0 && nach < 0.5 ? Math.cos(nach * 22) * 0.3 * (1 - nach / 0.5) : flug ? Math.sin(t * 1.7 + i * 2) * 0.02 : 0;
    const x = W * u + (flug ? Math.sin(t * 0.16 + i * 2.4) * 16 : 0);
    c.save(); c.translate(x, cy); c.rotate(dreh); c.translate(0, mitte); c.scale((dreh ? -d : d) * -gr * (1 + sq * 0.7), gr * (1 - sq)); c.translate(0, -22); blit(c, schaf((q < 0.5 ? von : z.side) ? 1 : 0)); c.restore();
  });
}
// ---------- Maulwürfe ----------
/** Maulwurf auf 0,0 stehend. tut: 0 schläft, 1 schaut zu (Pupillen je Bild), 2 jubelt */
function maulBild(b, nacht, tut) {
  const fell = nacht ? "#8577c8" : "#a87a6a", hell = nacht ? "#bdb2e4" : "#dcb8a0", rosa = "#d9748f"; b.lineCap = b.lineJoin = "round";
  const pfote = (x, y, a) => { b.save(); b.translate(x, y); b.rotate(a); for (const dx of [-7, 0, 7]) shape(b, ell(dx, -9, 3.6, 6), "#fff", INK, 3); shape(b, ell(0, 0, 13, 11), rosa, INK, 4); b.restore(); };
  if (tut === 2) for (const d of [-1, 1]) { b.strokeStyle = INK; b.lineWidth = 21; b.beginPath(); b.moveTo(d * 32, -30); b.lineTo(d * 50, -62); b.stroke(); b.strokeStyle = fell; b.lineWidth = 13; b.stroke(); pfote(d * 52, -68, d * 0.4); }
  shape(b, c => { c.moveTo(-42, 2); c.bezierCurveTo(-50, -44, -36, -82, 0, -82); c.bezierCurveTo(36, -82, 50, -44, 42, 2); c.closePath(); }, fell, INK, 5);
  b.fillStyle = hell; b.beginPath(); b.ellipse(0, -8, 26, 16, 0, Math.PI, TAU); b.fill();
  if (tut === 1) for (const d of [-1, 1]) shape(b, ell(d * 17, -52, 12, 13.5), "#fff", INK, 4);
  else { b.strokeStyle = INK; b.lineWidth = 5; for (const d of [-1, 1]) { b.beginPath(); b.arc(d * 19, tut ? -46 : -54, 9, tut ? Math.PI + 0.15 : 0.15, tut ? TAU - 0.15 : Math.PI - 0.15); b.stroke(); } }
  if (tut === 2) shape(b, c => { c.arc(0, -26, 12, 0, Math.PI); c.closePath(); }, "#8a2340", INK, 4);
  shape(b, ell(0, -34, 23, 13), hell, INK, 4); shape(b, ell(0, -42, 11, 8.5), rosa, INK, 4); b.fillStyle = "rgba(255,255,255,.8)"; b.beginPath(); b.ellipse(-4, -45, 3.4, 2.2, -0.4, 0, TAU); b.fill();
  if (tut === 1) shape(b, box(-6, -23, 12, 9, 2), "#fff", INK, 3);
  if (tut < 2) for (const d of [-1, 1]) pfote(d * 29, -7, d * 0.2);
  if (nacht) { shape(b, c => { c.moveTo(-33, -68); c.quadraticCurveTo(-14, -112, 34, -106); c.quadraticCurveTo(52, -102, 58, tut ? -98 : -76); c.quadraticCurveTo(38, -90, 33, -68); c.closePath(); }, "#4a93d6", INK, 4.5); shape(b, box(-38, -74, 76, 13, 6), "#d5d8f2", INK, 4); shape(b, ell(58, tut ? -96 : -72, 8.5), "#fff", INK, 4); }
  else { shape(b, c => { c.arc(0, -68, 34, Math.PI, TAU); c.closePath(); }, "#dcae2c", INK, 4.5); shape(b, box(-41, -73, 82, 11, 5), "#cf8c1a", INK, 4); shape(b, ell(0, -90, 10), "#fffbe0", INK, 4); }
}
/** In den Stuben: Wo gespielt wird, sind sie wach, verfolgen den Ball und jubeln; drüben schlafen sie, bis es dort tickt */
function maulwuerfe(c, s, z, leben) {
  const t = s.t, tor = s.goalT < 2.6, b = s.view?.b;
  for (const seite of [0, 1]) auf(c, seite, () => {
    const wach = z ? seite === z.side || z.t <= 1.35 || z.k < 0.9 : !seite, tut = wach ? (tor && seite === z?.side ? 2 : 1) : 0;
    for (const d of [-1, 1]) {
      const x = W / 2 + W * STUBE.u * d + d * 14, y = KANTE + STUBE.boden, atem = leben ? Math.sin(t * 1.6 + d) * 0.025 : 0;
      const hopp = !leben ? 0 : tut === 2 ? Math.abs(Math.sin(s.goalT * 8 + d)) * 13 : z.k < 1 ? buckel((z.k - 0.42) / 0.4) * 16 : 0;
      c.save(); c.translate(x, y - hopp); c.scale(1.1 * (1 - atem), 1.1 * (1 + atem)); blit(c, layer(`kopfueber-maul${seite}${tut}`, -72, -118, 72, 8, l => maulBild(l, seite, tut), 1.2));
      if (tut === 1) { const by = b ? (z && seite === z.side ? b.y : OBEN - b.y) : 400, dx = (b ? b.x : W / 2) - x, dy = by - y + 50, l = Math.hypot(dx, dy) || 1; c.fillStyle = INK; for (const e of [-1, 1]) { c.beginPath(); c.arc(e * 17 + dx / l * 5, -52 + dy / l * 5.5, 6.4, 0, TAU); c.fill(); } }
      else if (!tut) { const g = 8 + (leben ? Math.sin(t * 1.6 + d) * 4 : 2); c.fillStyle = "rgba(190,235,255,.55)"; c.strokeStyle = "#e9faff"; c.lineWidth = 2.5; c.beginPath(); c.arc(-14 - g, -42 + g * 0.3, g, 0, TAU); c.fill(); c.stroke(); }
      c.restore();
    }
  });
}
// ---------- Ballon, Vorwarnung, Umschwung ----------
function ballonBild(b) {
  const p = c => { c.moveTo(-15, 44); c.bezierCurveTo(-22, 26, -50, 8, -50, -22); c.bezierCurveTo(-50, -50, -27, -70, 0, -70); c.bezierCurveTo(27, -70, 50, -50, 50, -22); c.bezierCurveTo(50, 8, 22, 26, 15, 44); c.closePath(); };
  b.strokeStyle = INK; b.lineWidth = 2.6; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 13, 44); b.lineTo(d * 11, 60); } b.stroke();
  shape(b, box(-14, 57, 28, 19, 5), "#c9793e", INK, 3.4); b.fillStyle = "#f0b070"; b.fillRect(-12, 59, 24, 5); b.strokeStyle = "rgba(70,30,20,.45)"; b.lineWidth = 1.6; b.beginPath(); for (const x of [-6, 1, 8]) { b.moveTo(x, 65); b.lineTo(x, 74); } b.stroke();
  shape(b, p, "#fff3d6", null); inside(b, p, () => {
    for (const [d, col] of [[-1, "#ff4a5c"], [1, "#3f86ff"]]) for (const [a, k, e, f] of [[2, 32, 10, col], [22, 52, 18, "#ffc93d"]]) { b.fillStyle = f; b.beginPath(); b.moveTo(d * a, -72); b.bezierCurveTo(d * k, -56, d * (k - 2), 10, d * e, 46); b.lineTo(d * 60, 46); b.lineTo(d * 60, -72); b.fill(); }
    b.fillStyle = "rgba(60,20,90,.2)"; b.beginPath(); b.moveTo(52, -72); b.quadraticCurveTo(44, 6, -4, 46); b.lineTo(60, 46); b.fill();
    b.fillStyle = "rgba(255,255,255,.72)"; b.beginPath(); b.ellipse(-27, -40, 7, 17, 0.5, 0, TAU); b.fill(); b.beginPath(); b.arc(-36, -17, 4, 0, TAU); b.fill();
  });
  shape(b, p, null, INK, 4); shape(b, box(-17, 40, 34, 8, 4), "#ffc93d", INK, 3);
}
const RING = 86;
/** Uhr bis zum Dreh, blass hinter dem Spiel und erst in der Vorwarnung kräftig: Der Ring füllt sich; mit jedem Tick kippt der Ballon weiter und wackelt, dann schlägt er ganz um */
function ballon(c, s, z, deckt = 0.5 + 0.4 * smooth(warnung(z))) {
  const t = s.t, p = warnung(z), M = W / 2, ruhig = s.calm, [n, seit] = tick(z), feder = n ? 1 - Math.exp(-seit * 7) * Math.cos(seit * 22) : 0, kipp = 0.4;
  const neigung = ruhig || !n ? 0 : kipp * (n - 1 + feder) + Math.sin(t * 15) * 0.05 * p, a = ruhig ? z.side * Math.PI : z.k < 0.8 ? Math.PI * (z.side + 1) + kipp * 3 + (Math.PI - kipp * 3) * back(z.k / 0.8) : z.side * Math.PI + neigung;
  c.save(); c.globalAlpha = deckt; c.translate(M, OBEN / 2 + (ruhig ? 0 : Math.sin(t * 0.9) * 4 * (1 - p)));
  const voll = z.t <= 0 ? 1 : 1 - z.t / z.d; c.lineCap = "round"; c.lineWidth = 9; c.strokeStyle = "rgba(34,16,80,.42)"; c.beginPath(); c.arc(0, 0, RING, 0, TAU); c.stroke();
  if (voll > 0.004) { c.lineWidth = 5 + 3 * p; c.strokeStyle = "#ffe27a"; c.beginPath(); c.arc(0, 0, RING, -Math.PI / 2, -Math.PI / 2 + TAU * voll); c.stroke(); }
  c.rotate(a); const gr = 1.04 + (n && !ruhig ? 0.14 * Math.exp(-seit * 7) : 0); c.scale(gr, gr); blit(c, layer("kopfueber-ballon", -56, -78, 56, 84, ballonBild, 1.5)); c.restore();
}
const pfeilBild = an => layer("kopfueber-pfeil" + an, -62, -40, 62, 44, b => { const p = poly([[-50, 14], [0, -30], [50, 14], [50, 34], [0, -8], [-50, 34]]); shape(b, p, null, INK, 14); shape(b, p, an ? "#ffd23f" : "#fff3dc", an ? "#ffd23f" : "#fff3dc", 3); if (an) { b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); poly([[-50, 14], [0, -30], [50, 14], [50, 19], [0, -24], [-50, 19]])(b); b.fill(); } });
/** Vorwarnung: Große Pfeile zeigen, wohin gleich alles fällt (je Tick leuchtet eine Reihe mehr), auf der Zielwiese steht das Wort */
function warnzeichen(c, s, z) {
  const p = warnung(z); if (!p) return;
  const [n, seit] = tick(z), d = z.side ? 1 : -1, an = clamp(p * 9, 0, 1), zug = s.calm ? 0 : Math.exp(-seit * 6) * -22 * d;
  c.save(); c.globalAlpha = an;
  for (const u of [-0.36, -0.165, 0.165, 0.36]) for (let k = 0; k < 3; k++) { const hell = k < n || z.w; c.save(); c.translate(W / 2 + W * u, OBEN / 2 + d * ((k - 1) * 62 + 6) + (hell ? zug : 0)); c.globalAlpha = an * (hell ? 1 : 0.45); c.scale(1, -d); blit(c, pfeilBild(hell ? 1 : 0)); c.restore(); }
  const wort = trn("modus.kopfueber.ruf"), y = OBEN / 2 + ((HK + KANTE) / 2 - OBEN / 2) * d, gr = Math.min(84, 1150 / wort.length);
  bigText(c, wort, W / 2, y, gr, "#ffd23f", s.calm ? 0 : -0.025, s.calm ? 1 : back((VORWARNUNG - z.t) / 0.24) * (1 + 0.1 * Math.exp(-seit * 7))); c.restore();
}
/** Gras an der hinteren Kante: Es reckt sich in der Vorwarnung; beim Dreh läuft eine Welle von der Mitte durch beide Wiesen */
function graswelle(c, s, z) {
  const p = warnung(z); if (!p && z.k > 1.4) return;
  for (const seite of [0, 1]) auf(c, seite, () => {
    const hier = seite === z.side, F = FARBSATZ[seite];
    for (const m of [0, 1]) { c.fillStyle = F.halm[m]; c.beginPath(); for (let x = m * 17; x < W; x += 34) {
      const q = z.k - verzug(x) - (hier ? 0.42 : 0), h = 48 * buckel(q / 0.4) + (hier ? p * (24 + 7 * Math.sin(s.t * 11 + x)) : 0); if (h < 2) continue;
      for (const [dx, k, v] of [[-10, 0.7, -9], [0, 1, 3], [10, 0.75, 10]]) { c.moveTo(x + dx - 7, HK + 4); c.quadraticCurveTo(x + dx - 3, HK - h * k * 0.5, x + dx + v, HK - h * k); c.quadraticCurveTo(x + dx + 6, HK - h * k * 0.4, x + dx + 7, HK + 4); }
    } c.fill(); }
    const q = (z.k - (hier ? 0.42 : 0)) / 0.7; if (q <= 0 || q >= 1) return;
    c.fillStyle = `rgba(255,255,255,${0.26 * (1 - q)})`; c.beginPath(); for (const d of [-1, 1]) { const x = v => W / 2 + d * (q * W * 0.62 + v); c.moveTo(bodenX(x(-70), HK), HK); c.lineTo(bodenX(x(20), HK), HK); c.quadraticCurveTo(x(110), G - 40, bodenX(x(60), KANTE), KANTE); c.lineTo(bodenX(x(-90), KANTE), KANTE); c.quadraticCurveTo(x(-20), G - 40, bodenX(x(-70), HK), HK); } c.fill();
  });
}
/** Büschel und Blüten heben vor dem Dreh ab und rieseln danach auf die andere Wiese */
function gestoeber(c, s, z) {
  const p = warnung(z), faellt = z.k < 1.5; if (!p && !faellt) return;
  const F = FARBSATZ[faellt ? 1 - z.side : z.side], r = rng(63), n = 30;
  for (let i = 0; i < n; i++) {
    const x0 = r(0.02, 0.98) * W, spaet = r(0, 0.5), hoch = r(24, 104), g = r(0.7, 1.35), art = i % 3, y1 = r(HK + 10, G - 6), dr = r(-4, 4), k = r(1.5, 2.5);
    const q = faellt ? 1 : smooth((p - spaet) / 0.6); if (q <= 0) continue;
    let y = y1 - hoch * q, a = q; const u = faellt ? z.k / g : 0;
    if (faellt) { y += (OBEN - y1 - y) * Math.min(1, u * u); a = clamp((1.15 - u) * 4, 0, 1); if (a <= 0) continue; }
    const seite = faellt ? 1 - z.side : z.side, x = x0 + Math.sin(s.t * 2 + i) * 6 * q;
    c.save(); c.globalAlpha = a; c.translate(x, seite ? OBEN - y : y); c.rotate(dr * (q + u) + i); c.scale(k, k); c.fillStyle = art ? F.halm[art - 1] : F.blume[i % 9 / 3];
    c.beginPath(); if (art) for (const [v, l] of [[-0.5, 9], [0, 13], [0.5, 9]]) { c.moveTo(-3, 3); c.quadraticCurveTo(v * 5 - 2, -l * 0.6, v * l, -l); c.quadraticCurveTo(v * 5 + 3, -l * 0.5, 3, 3); } else for (let j = 0; j < 5; j++) { const w = j * TAU / 5; c.moveTo(Math.cos(w) * 4.5 + 4, Math.sin(w) * 4.5); c.arc(Math.cos(w) * 4.5, Math.sin(w) * 4.5, 4, 0, TAU); }
    c.fill(); if (!art) { c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(0, 0, 2.8, 0, TAU); c.fill(); } c.restore();
  }
}
// Windbänder: [Ort, Verzug, Breite]
const WIND = [[0.02, 0.1, 44], [0.2, 0.05, 60], [0.42, 0, 74], [0.62, 0.05, 60], [0.82, 0.1, 44]];
/** Der große Schwung: breite Bänder ziehen gemeinsam in einem weichen Bogen von der alten zur neuen Wiese */
function wind(c, z) {
  if (z.k > 1.1) return;
  auf(c, z.side, () => { for (const [u, spaet, dick] of WIND) {   // in diesem Raum fällt alles nach unten
    const q = (z.k - spaet) / 1; if (q <= 0 || q >= 1) continue;
    const kopf = eo(q * 1.3), ende = smooth((q - 0.3) / 0.7), a = Math.min(1, (1 - q) * 2.2), oben = OBEN - KANTE + 6, tief = KANTE - 14;
    const ort = v => [W * u + 330 * Math.sin(v * Math.PI * 0.62) ** 2 - 60 * Math.sin(v * Math.PI * 2), oben + v * (tief - oben)];
    const n = 30, l = [], r = [], l2 = [], r2 = []; for (let i = 0; i <= n; i++) { const w = i / n, v = ende + (kopf - ende) * w, [x, y] = ort(v), [x2, y2] = ort(v + 0.01), h = Math.hypot(x2 - x, y2 - y) || 1, nx = (y2 - y) / h, ny = (x - x2) / h, b = dick * (w < 0.8 ? smooth(w / 0.8) : Math.sqrt(1 - ((w - 0.8) / 0.2) ** 2)); l.push([x - nx * b, y - ny * b]); r.unshift([x + nx * b, y + ny * b]); l2.push([x - nx * b * 0.2, y - ny * b * 0.2]); r2.unshift([x + nx * b * 0.62, y + ny * b * 0.62]); }
    const y0 = ort(ende)[1], y1 = ort(kopf)[1] + 1;
    for (const [p, k] of [[[...l, ...r], 0.42], [[...l2, ...r2], 0.5]]) { c.fillStyle = lin(c, y0, y1, [[0, "rgba(255,255,255,0)"], [0.6, `rgba(255,255,255,${k * a})`], [1, `rgba(255,255,255,${k * a})`]]); c.beginPath(); poly(p)(c); c.fill(); }
  } });
}
function gluehwuermchen(c, t, wach) {
  for (let i = 0; i < 6; i++) { const x = ((i * 0.618 + 0.07) % 1) * W + Math.sin(t * 0.5 + i * 1.7) * 34, y = OBEN - HK + 6 + ((i * 0.377) % 1) * 78 + Math.sin(t * 0.8 + i) * 12, a = (0.45 + 0.55 * Math.sin(t * 1.3 + i * 2.3) ** 2) * wach; c.fillStyle = `rgba(222,255,150,${a * 0.28})`; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = `rgba(250,255,214,${a})`; c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fill(); }
}
function muehle(c, t) {
  const x = W * 0.782;
  blit(c, layer("kopfueber-muehle", -34, HK - 90, 34, HK + 4, b => { b.fillStyle = "#fff0d2"; b.beginPath(); b.moveTo(-18, HK + 2); b.lineTo(-11, HK - 56); b.lineTo(11, HK - 56); b.lineTo(18, HK + 2); b.fill(); b.fillStyle = "#f0936a"; b.beginPath(); b.arc(0, HK - 55, 13, Math.PI, TAU); b.fill(); b.fillStyle = "#b98a5c"; b.beginPath(); box(-5, HK - 18, 10, 20, [5, 5, 0, 0])(b); b.fill(); }), x);
  c.save(); c.translate(x, HK - 56); c.rotate(t * 0.5); c.fillStyle = "#fffaf0"; c.strokeStyle = "#c99a72"; c.lineWidth = 2.5; for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.beginPath(); c.rect(1, -36, 9, 28); c.fill(); c.moveTo(0, 0); c.lineTo(0, -38); c.stroke(); } c.restore();
}
/** Vorschaubild: ein Kopf plumpst, einer spielt schon kopfüber */
function schaubild(c, s) {
  const [a, b] = s.st.p, M = W / 2, r = HR * 2.3;
  auf(c, 1, () => liegendesTor(c, 1));
  c.save(); c.translate(M, OBEN / 2); c.scale(1.45, 1.45); c.translate(-M, -OBEN / 2); ballon(c, { ...s, calm: true }, { side: 0, t: 5, d: 12, k: 9, w: 0 }, 1); c.restore();
  for (const [x, y, w] of [[W * 0.17, 330, 0.5], [W * 0.8, 520, 2.6]]) { c.save(); c.translate(x, y); c.rotate(w); c.scale(1.7, 1.7); blit(c, schaf(y < 400 ? 1 : 0)); c.restore(); }
  c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); for (const [dx, l] of [[-70, 60], [-26, 100], [24, 84], [68, 52]]) { c.moveTo(M - W * 0.2 + dx, 560); c.lineTo(M - W * 0.2 + dx, 560 + l); } c.stroke();
  c.save(); c.translate(M - W * 0.2, 455); c.rotate(-0.7); drawHead(c, a.ch, 0, 0, r, { dir: 1, mood: "happy", look: -0.4 }); c.restore();
  c.save(); c.translate(M + W * 0.17, OBEN - G + r); c.scale(1, -1); drawHead(c, b.ch, 0, 0, r, { dir: -1, mood: "happy", look: 2.8 }); c.restore();
  drawBall(c, "klassik", M + W * 0.03, 262, 52, 0.4);
}

// ---------- Szenen fürs Labor ----------
const zustand = (st, mehr) => Object.assign(st.ix.arena, mehr);
/** Beide Spieler und der Ball unten, der Dreh kommt in t Sekunden */
const gleich = t => (st, w) => { zustand(st, { t, d: 12 }); st.p[0].x = w * 0.33; st.p[1].x = w * 0.66; Object.assign(st.b, { x: w * 0.47, y: 470, vx: 60, vy: -260 }); };
/** Es wird gerade oben gespielt */
const oben = (st, w) => { zustand(st, { side: 1, t: 9, d: 12 }); st.p[0].x = w * 0.42; st.p[1].x = w * 0.62; Object.assign(st.b, { x: w * 0.51, y: 470, vx: 220, vy: -330 }); };
const SZENEN = [
  { name: "vorwarnung", stelle: gleich(2.05), w: { koepfe: ["kalle", "nala"] }, bild: 92, takte: 118 },
  { name: "dreh", stelle: gleich(0.05), w: { koepfe: ["kalle", "nala"] }, bild: 20, takte: 100 },
  { name: "landung", stelle: gleich(0.05), w: { koepfe: ["tank", "yuki"] }, bild: 40, takte: 130 },
  { name: "decke", stelle: oben, w: { koepfe: ["oma", "rocco"], bots: [2, 2] }, bild: 70, takte: 240 },
  { name: "zurueck", stelle: (st, w) => { oben(st, w); zustand(st, { t: 0.05 }); }, w: { koepfe: ["max", "bolt"] }, bild: 22, takte: 110 },
  ...[0, 1].map(i => ({ name: "decke-tor-" + (i ? "rechts" : "links"), stelle: (st, w) => { oben(st, w); Object.assign(st.b, { x: i ? 330 : w - 330, y: 560, vx: i ? -900 : 900, vy: -160, lt: i, ltk: "kick" }); st.p[0].x = i ? w * 0.4 : w * 0.66; st.p[1].x = i ? w * 0.34 : w * 0.55; }, w: { koepfe: ["kalle", "nala"] }, bild: 66, takte: 210 })),
  { name: "decke-super", stelle: (st, w) => { oben(st, w); const p = st.p[0]; p.full = true; p.meter = 100; p.armed = 3; Object.assign(st.b, { x: p.x + 96, y: 560, vx: -200, vy: 0 }); }, w: { koepfe: ["bolt", "nala"] }, bild: 22, takte: 110 },
];

export default () => ({
  szenen: SZENEN,
  spiegel: s => !!(s.z && s.z.side),
  bg(b, R) {
    himmel(b, R);
    for (const seite of [0, 1]) auf(b, seite, () => {
      const Q = seite ? { ...R, y0: OBEN - R.y1, y1: OBEN - R.y0 } : R, F = FARBSATZ[seite];
      huegel(b, Q, F, !!seite); wiese(b, Q, F, !!seite); erdreich(b, Q, F, !!seite);
    });
  },
  mid(c, s, sparsam = false) {
    const { z, still } = s, leben = !sparsam && !s.calm, t = leben ? s.t : 2;
    if (still || !sparsam) { doerfer(c, z, leben); muehle(c, t); }   // niedrige Grafik: schon im Hintergrund
    if (still) { if (s.st) { maulwuerfe(c, s, null, false); schaubild(c, s); } return; }
    if (!z) return;
    const q = { ...s, t };
    licht(c, q, z);
    auf(c, 1 - z.side, () => liegendesTor(c, leben ? 1 - eo(z.k / KLAPP) : 0));
    if (!sparsam) gluehwuermchen(c, t, z.side ? 1 : 0.6);
    maulwuerfe(c, q, z, leben);
    if (leben) { graswelle(c, q, z); wind(c, z); }
    ballon(c, { ...q, calm: s.calm }, z);
    schafe(c, q, z, leben);
    if (leben) gestoeber(c, q, z);
    warnzeichen(c, s, z);
  },
  lite(c, s) { this.mid(c, s, true); },
  // Purzeln: Beim Kippen steht der Kopf noch wie vorher, dann dreht er sich mit einer halben Drehung zur neuen Wiese. Hinter
  // ihm zieht ein weicher Schweif in der Farbe des Spielers
  figur(c, p, s) {
    const { z } = s; if (!z) return;
    const r = HR * p.sc, l = z.land[p.i];
    if (z.fall[p.i]) {
      const lang = s.calm ? 0 : clamp(p.vy / 900, 0, 1) * 150, rgb = TEAM_RGB[p.i], y1 = p.y - r - lang;
      glow(c, p.x, p.y, r * 1.75, rgb, 0.95);
      if (lang > 8) { c.fillStyle = lin(c, y1, p.y, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},.75)`]]); c.beginPath(); c.moveTo(p.x - r * 1.08, p.y); c.quadraticCurveTo(p.x - r * 0.9, p.y - r - lang * 0.5, p.x - r * 0.25, y1); c.lineTo(p.x + r * 0.25, y1); c.quadraticCurveTo(p.x + r * 0.9, p.y - r - lang * 0.5, p.x + r * 1.08, p.y); c.fill(); }
      if (s.calm) { c.translate(0, 2 * p.y); c.scale(1, -1); return; }
      const u = clamp(z.k / PLUMPS, 0, 1), v = -Math.cos(Math.PI * clamp(u / 0.55, 0, 1)), sx = v < 0 ? Math.min(v, -0.62) : Math.max(v, 0.62);
      c.translate(p.x, p.y); c.rotate((1 - smooth(u)) * Math.PI * (p.i ? 1 : -1)); c.scale(sx, 1); c.translate(-p.x, -p.y); return;
    }
    if (s.calm || l >= 0.6) return;
    const aus = 1 - l / 0.6, sq = 0.15 * Math.cos(l * 20) * aus, fuss = p.y + r;
    c.translate(p.x, fuss); c.rotate((p.i ? -1 : 1) * 0.13 * Math.sin(l * 17) * aus); c.scale(1 + sq * 0.7, 1 - sq); c.translate(-p.x, -fuss);
  },
  // Die Tore der neuen Wiese klappen aus dem Gras auf
  tor(c, seite, s) {
    const k = s.z ? s.z.k / KLAPP : 1; if (k >= 1 || s.calm) return false;
    c.translate(0, G); c.scale(1, Math.max(0.06, back(k))); c.translate(0, -G); return true;
  },
  amBall(c, b, s) {
    if (!s.z || b.fx) return;
    c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(b.x, b.y, b.r + 2.5, 0, TAU); c.stroke();
    if (s.calm || s.z.k > 1 || b.vy < 120) return;
    const l = clamp(b.vy / 900, 0, 1) * 60; c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); for (const dx of [-0.6, 0, 0.6]) { const y = b.y - b.r * (1.5 - Math.abs(dx) * 0.4); c.moveTo(b.x + dx * b.r, y); c.lineTo(b.x + dx * b.r, y - l * (1 - Math.abs(dx) * 0.4)); } c.stroke();
  },
  // Landung: Das Gras an den Füßen federt nach, ein Ring aus Staub läuft über die Wiese
  vorn(c, s) {
    const { z } = s; if (!z || s.calm) return;
    for (const p of s.view.p) {
      const l = z.land[p.i]; if (l > 0.6) continue;
      const u = l / 0.6, k = buckel(u), F = FARBSATZ[z.side], weit = 46 + 150 * eo(u);
      for (const [m, col] of [[4, INK], [0, "#fff"]]) { c.globalAlpha = (1 - u) * (m ? 0.35 : 0.9); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i + 0.5) * TAU / 12, x = p.x + Math.cos(a) * weit, y = G + 2 + Math.sin(a) * weit * 0.13 - 10 * k, g = (9 + i % 3 * 4) * (1 - u * 0.55) + m; c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } c.fill(); } c.globalAlpha = 1;
      for (let i = -5; i <= 5; i++) { const x = p.x + i * 19, h = (18 + Math.abs(i) * 6) * k, q = i * (2 + 6 * k); shape(c, g => { g.moveTo(x - 10, G + 8); g.quadraticCurveTo(x - 4 + q * 0.2, G - h * 0.4, x + q, G - h); g.quadraticCurveTo(x + 9 + q * 0.4, G - h * 0.3, x + 10, G + 8); g.closePath(); }, F.halm[i & 1], F.rand, 3); }
    }
  },
  ereignis(e, fx, s) {
    if (e.k === "kopfueber-kipp" && !s.calm) fx.shake(6);
    if (e.k === "kopfueber-plumps") { const F = FARBSATZ[s.z.side]; fx.burst("dust", e.x, G, { n: 8 }); if (!s.calm) { fx.burst("brocken", e.x, G, { n: 16, cols: F.brocken }); fx.shake(5); } }
    if (e.k === "kopfueber-decke" && !s.calm) fx.burst("brocken", e.x, e.y, { n: 5, cols: FARBSATZ[1 - s.z.side].brocken, vy: 0.1 });
  },
});
