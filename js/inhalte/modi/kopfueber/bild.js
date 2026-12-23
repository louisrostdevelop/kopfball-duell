// Kopfüber: Tagwiese unten, Nachtwiese an der Decke, dazwischen ein Abendhimmel. Beide Wiesen, Dörfer und das Erdreich sind
// dieselbe Zeichnung in zwei Farbsätzen; die obere steht auf dem Kopf (auf). Der Heißluftballon ist die Uhr bis zum Dreh.
// Spieler, Ball und die beiden aktiven Tore spiegelt das Spiel (spiegel); die anderen Tore liegen flach im Gras.
import { G, GOAL_H, GOAL_W, HR, INK, TAU, TEAMFARBE, W, back, blit, bodenX, box, clamp, drawBall, drawHead, ell, eo, glow, inside, layer, lin, poly, rng, shape, smooth } from "../../zeichnen.js";

const OBEN = 800;                      // y im Raum der anderen Wiese: 800 - y
const HK = 548, KANTE = 654;           // hintere Kante der Wiese, vordere Kante der Grasnarbe
const VORWARNUNG = 2, PLUMPS = 0.5;    // Sekunden wie in mechanik.js; Dauer des Purzelns
const TAG = { a: "#63cf5e", b: "#4fbb54", tief: "#2f8f49", rand: "#237a42", halm: ["#3fa84c", "#7fe070"], erde: ["#a5613c", "#5e2f22"], stein: ["#c08a66", "#7a4430"], linie: "rgba(255,255,255,.82)", blume: ["#ffffff", "#ff9bc4", "#ffe066"], huegel: ["#c5dd8e", "#93cc86"], schein: "255,240,170", brocken: ["#5fc95a", "#3fa84c", "#8a4b2e"] };
const NACHT = { a: "#4a6fdc", b: "#3c5bc4", tief: "#2b3f99", rand: "#223080", halm: ["#5a86ea", "#9fd0ff"], erde: ["#46307c", "#1c1140"], stein: ["#6a52a8", "#33215f"], linie: "rgba(214,232,255,.8)", blume: ["#c9f4ff", "#e9b8ff", "#fff3b8"], huegel: ["#8a5aa8", "#5f459c"], schein: "170,214,255", brocken: ["#5a86ea", "#3c5bc4", "#46307c"] };
const FARBSATZ = [TAG, NACHT];

/** fn im Raum einer Wiese zeichnen: 0 unten wie immer, 1 oben auf dem Kopf */
function auf(c, seite, fn) { c.save(); if (seite) { c.translate(0, OBEN); c.scale(1, -1); } fn(); c.restore(); }
/** Vorwarnung 0 bis 1 */
const warnung = z => (z ? clamp(1 - z.t / VORWARNUNG, 0, 1) : 0);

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
/** Hügel, Häuser und Bäume am Horizont: hell und ohne harte Kontur, damit Köpfe und Ball davor klar bleiben */
function dorf(b, R, F, nacht) {
  const kette = (h, f, p, col, y) => { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, HK + 4); for (let x = R.x0; x <= R.x1 + 12; x += 12) b.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(x * f + p))); b.lineTo(R.x1 + 12, HK + 4); b.fill(); };
  kette(38, 0.0056, nacht ? 2.2 : 0.4, F.huegel[0], HK - 26); kette(26, 0.0083, nacht ? 0.6 : 2.4, F.huegel[1], HK - 8);
  const [wand, dach, fenster, baum, stamm] = nacht ? ["#7d62b4", ["#4d3a8a", "#5a3f92"], "#ffe07a", "#3f6f9c", "#4d3a8a"] : ["#fff0d2", ["#f0936a", "#e9a65a"], "#9fc8e6", "#6fbd70", "#b98a5c"];
  const haus = (x, w, h, k, turm) => {
    b.fillStyle = wand; b.fillRect(x - w / 2, HK - h, w, h + 2); b.fillStyle = "rgba(60,30,90,.12)"; b.fillRect(x + w * 0.14, HK - h, w * 0.36, h + 2);
    const d = turm ? h * 0.62 : h * 0.52; b.fillStyle = dach[k % 2]; b.beginPath(); b.moveTo(x - w * 0.62, HK - h + 2); if (turm) b.lineTo(x, HK - h - d); else { b.lineTo(x - w * 0.36, HK - h - d); b.lineTo(x + w * 0.36, HK - h - d); } b.lineTo(x + w * 0.62, HK - h + 2); b.fill();
    if (!turm) b.fillRect(x + w * 0.16, HK - h - d - 9, 9, 14);
    if (nacht) glow(b, x, HK - h * 0.5, w * 0.8, "255,214,110", 0.35);
    b.fillStyle = fenster; for (const u of turm ? [0] : [-0.26, 0.26]) { b.beginPath(); box(x + w * u - 7, HK - h * 0.74, 14, 17, 4)(b); b.fill(); }
  };
  const baeume = (x, k) => {
    b.fillStyle = stamm; b.fillRect(x - 2.5, HK - 14 * k, 5, 16 * k);
    b.fillStyle = baum; b.beginPath(); if (nacht) for (const [y, w] of [[10, 17], [24, 13], [37, 9]]) { b.moveTo(x - w * k, HK - y * k); b.lineTo(x, HK - (y + 24) * k); b.lineTo(x + w * k, HK - y * k); } else { b.arc(x, HK - 30 * k, 17 * k, 0, TAU); b.arc(x + 9 * k, HK - 20 * k, 12 * k, 0, TAU); } b.fill();
  };
  for (const [u, k] of nacht ? [[0.1, 1], [0.145, 0.75], [0.335, 1], [0.43, 0.7], [0.585, 0.95], [0.72, 0.8], [0.89, 1.05], [0.93, 0.75]] : [[0.115, 0.9], [0.3, 1.05], [0.41, 0.75], [0.6, 0.85], [0.74, 1.05], [0.9, 0.95]]) baeume(W * u, k * 1.35);
  for (const [u, w, h, k, turm] of nacht ? [[0.18, 46, 34, 0], [0.222, 40, 44, 1], [0.262, 26, 52, 0, 1], [0.8, 48, 38, 1], [0.845, 28, 56, 0, 1], [0.388, 38, 30, 1]] : [[0.17, 50, 34, 0], [0.213, 28, 54, 1, 1], [0.252, 44, 38, 1], [0.665, 46, 32, 0], [0.85, 48, 38, 1]]) haus(W * u, w * 1.35, h * 1.4, k, turm);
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
  for (let i = 0; i < 46; i++) { const x = r(R.x0, R.x1), y = r(HK + 22, KANTE - 6), k = r(2, 3.4) * (0.7 + (y - HK) / 260); if (nacht) glow(b, x, y, k * 5, "200,236,255", 0.4); b.fillStyle = F.blume[i % 3]; b.beginPath(); for (let q = 0; q < 4; q++) { const a = q * TAU / 4 + i; b.moveTo(x + Math.cos(a) * k + k, y + Math.sin(a) * k * 0.7); b.arc(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.7, k, 0, TAU); } b.fill(); b.fillStyle = nacht ? "#fff" : "#ffb020"; b.beginPath(); b.arc(x, y, k * 0.7, 0, TAU); b.fill(); }
  // Halme an der hinteren Kante: oben hängen sie lang herunter
  for (const [m, col] of F.halm.entries()) { b.fillStyle = col; b.beginPath(); for (let x = R.x0 + m * 5; x < R.x1; x += r(7, 13)) { const h = (nacht ? r(9, 23) : r(7, 19)) * (m ? 0.7 : 1), q = r(-6, 6); b.moveTo(x - 3.2, HK + 3); b.quadraticCurveTo(x - 1 + q * 0.2, HK - h * 0.6, x + q, HK - h); b.quadraticCurveTo(x + 2.5 + q * 0.2, HK - h * 0.5, x + 3.2, HK + 3); } b.fill(); }
  if (nacht) for (let x = R.x0 + 30; x < R.x1; x += r(70, 150)) { const h = r(20, 31), q = r(-5, 5); b.strokeStyle = F.halm[1]; b.lineWidth = 2; b.beginPath(); b.moveTo(x, HK); b.quadraticCurveTo(x, HK - h * 0.7, x + q, HK - h); b.stroke(); glow(b, x + q, HK - h, 15, "233,184,255", 0.7); shape(b, c => { c.moveTo(x + q - 6, HK - h - 6); c.quadraticCurveTo(x + q - 6, HK - h + 6, x + q, HK - h + 6); c.quadraticCurveTo(x + q + 6, HK - h + 6, x + q + 6, HK - h - 6); c.lineTo(x + q, HK - h - 2); c.closePath(); }, "#f1d0ff", null); }
}
/** Schnitt durch die Erde: Grasnarbe, Wurzeln, Steine und ein paar Bewohner */
function erdreich(b, R, F, nacht) {
  const r = rng(nacht ? 9 : 5), y0 = KANTE, tief = Math.max(R.y1, y0 + 60), M = W / 2;
  b.fillStyle = lin(b, y0, y0 + 230, [[0, F.erde[0]], [1, F.erde[1]]]); b.fillRect(R.x0, y0, R.x1 - R.x0, tief - y0);
  b.fillStyle = "rgba(255,255,255,.05)"; for (let k = 0; k < 4; k++) { b.beginPath(); const y = y0 + 46 + k * 46; b.moveTo(R.x0, y); for (let x = R.x0; x <= R.x1 + 30; x += 30) b.lineTo(x, y + Math.sin(x * 0.011 + k * 2) * 9); for (let x = R.x1 + 30; x >= R.x0; x -= 30) b.lineTo(x, y + 13 + Math.sin(x * 0.013 + k) * 7); b.fill(); }
  for (let i = 0; i < 74; i++) { const x = r(R.x0, R.x1), y = y0 + r(34, 250), k = r(4, 13); b.fillStyle = F.stein[i % 2]; b.beginPath(); b.ellipse(x, y, k * 1.35, k, r(-0.4, 0.4), 0, TAU); b.fill(); if (i % 2 === 0) { b.fillStyle = "rgba(255,255,255,.22)"; b.beginPath(); b.ellipse(x - k * 0.35, y - k * 0.35, k * 0.5, k * 0.25, -0.4, 0, TAU); b.fill(); } }
  for (const [u, d] of [[-0.44, 1], [0.44, -1]]) hoehle(b, M + W * u, y0 + 88, d, nacht);
  if (nacht) for (const [u, y] of [[-0.33, 62], [-0.23, 132], [0.24, 126], [0.335, 58]]) kristall(b, M + W * u, y0 + y);
  else { schatz(b, M - W * 0.3, y0 + 92); knochen(b, M + W * 0.29, y0 + 78); schnecke(b, M + W * 0.19, y0 + 122); }
  // Grasnarbe mit gewelltem Rand
  const narbe = c => { c.moveTo(R.x0 - 40, y0 - 4); let x = R.x0 - 40; while (x < R.x1 + 40) { const w = r(18, 30), h = r(13, 24); c.quadraticCurveTo(x + w * 0.1, y0 + 12 + h, x + w * 0.55, y0 + 11 + h); c.quadraticCurveTo(x + w, y0 + 10 + h, x + w, y0 + 14); x += w; } c.lineTo(x, y0 - 4); c.closePath(); };
  b.save(); b.translate(0, 7); b.fillStyle = "rgba(20,8,30,.35)"; b.beginPath(); narbe(b); b.fill(); b.restore();
  shape(b, narbe, lin(b, y0 - 4, y0 + 34, [[0, F.tief], [1, F.rand]]), INK, 4.5);
  b.fillStyle = F.halm[1]; b.fillRect(R.x0, y0 - 6, R.x1 - R.x0, 5); b.fillStyle = INK; b.globalAlpha = 0.25; b.fillRect(R.x0, y0 - 1, R.x1 - R.x0, 3); b.globalAlpha = 1;
}
function hoehle(b, x, y, d, nacht) {   // Maulwurf in seinem Bau: oben schläft er mit Mütze, unten macht er mit Helm Pause
  const p = c => c.ellipse(x, y, 112, 54, 0, 0, TAU), fell = nacht ? "#7d6cb4" : "#8d6a78", hell = nacht ? "#b9aee0" : "#d9b3b0", mx = x + d * 26, my = y + (nacht ? 14 : 12);
  b.lineCap = b.lineJoin = "round"; shape(b, p, nacht ? "#130a33" : "#2e1420", INK, 5);
  inside(b, p, () => {
    glow(b, x - d * 62, y - 14, 96, "255,206,110", 0.8); b.fillStyle = nacht ? "#2f1d66" : "#67382a"; b.fillRect(x - 120, y + 33, 240, 30);
    b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); b.moveTo(x - d * 62, y - 52); b.lineTo(x - d * 62, y - 26); b.stroke(); shape(b, box(x - d * 62 - 9, y - 27, 18, 24, 6), "#ffd76a", INK, 3.5);
    if (nacht) { shape(b, box(mx - 62, y + 14, 116, 24, 8), "#a8622e", INK, 3.5); shape(b, box(mx - d * 28 - 26, y + 2, 52, 18, 8), "#ffffff", INK, 3.5); }
    shape(b, ell(mx, my + (nacht ? -4 : 6), 31, nacht ? 24 : 28), fell, INK, 4);
    shape(b, ell(mx - d * 20, my + 1, 17, 11), hell, INK, 3); shape(b, ell(mx - d * 35, my - 3, 7.5, 6.5), "#ff8fa8", INK, 3);
    b.strokeStyle = INK; b.lineWidth = 3.5; b.beginPath(); b.arc(mx - d * 9, my - 12, 5, nacht ? 0.2 : Math.PI + 0.2, nacht ? Math.PI - 0.2 : TAU - 0.2); b.stroke();
    if (nacht) { shape(b, box(d > 0 ? mx + 2 : mx - 62, y + 2, 60, 28, 11), "#ff8fb0", INK, 4); b.fillStyle = "#fff"; for (const [dx, dy] of [[18, 11], [38, 18], [52, 10]]) { b.beginPath(); b.arc(mx + d * dx, y + dy, 3, 0, TAU); b.fill(); } shape(b, poly([[mx - d * 16, my - 26], [mx + d * 22, my - 20], [mx + d * 50, my - 34]]), "#7fd4ff", INK, 3.5); shape(b, ell(mx + d * 50, my - 34, 7), "#fff", INK, 3); }
    else { shape(b, c => { c.arc(mx + d * 2, my - 14, 27, Math.PI, TAU); c.closePath(); }, "#ffd23f", INK, 4); shape(b, ell(mx - d * 14, my - 27, 7), "#fffbe0", INK, 3); shape(b, box(mx - d * 58 - 9, y + 15, 19, 19, 4), "#7fd4ff", INK, 3.5); for (const u of [-20, 6]) shape(b, ell(mx + d * u, y + 32, 9, 6), "#ffb9c6", INK, 3); }
  });
}
function kristall(b, x, y) { glow(b, x, y, 64, "150,220,255", 0.6); for (const [dx, h, a, col] of [[-15, 34, -0.45, "#7fb8ff"], [14, 30, 0.5, "#c79bff"], [0, 46, 0, "#a9f0ff"]]) { b.save(); b.translate(x + dx, y + 16); b.rotate(a); shape(b, poly([[-9, 0], [-9, -h * 0.66], [0, -h], [9, -h * 0.66], [9, 0]]), col, INK, 3.5); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(-5, -h * 0.62, 4, h * 0.52); b.restore(); } }
function schatz(b, x, y) { glow(b, x, y - 10, 70, "255,214,90", 0.45); shape(b, box(x - 34, y - 6, 68, 32, 4), "#a8622e", INK, 4); shape(b, c => { c.moveTo(x - 36, y - 6); c.quadraticCurveTo(x - 36, y - 32, x, y - 32); c.quadraticCurveTo(x + 36, y - 32, x + 36, y - 6); c.closePath(); }, "#c47a3a", INK, 4); shape(b, box(x - 8, y - 12, 16, 18, 4), "#ffd23f", INK, 3.5); for (const [dx, dy] of [[-48, 22], [46, 24], [58, 16]]) shape(b, ell(x + dx, y + dy, 8, 6), "#ffd23f", INK, 3); }
function knochen(b, x, y) { b.save(); b.translate(x, y); b.rotate(-0.3); const p = c => { for (const [dx, dy] of [[-26, -7], [-26, 7], [26, -7], [26, 7]]) { c.moveTo(dx + 9, dy); c.arc(dx, dy, 9, 0, TAU); } c.rect(-26, -6, 52, 12); }; b.beginPath(); p(b); b.lineWidth = 8; b.strokeStyle = INK; b.stroke(); b.fillStyle = "#fff3dc"; b.fill(); b.restore(); }
function schnecke(b, x, y) { shape(b, ell(x, y, 24, 22), "#d9a878", INK, 4); b.strokeStyle = "#9a6240"; b.lineWidth = 4; b.beginPath(); for (let a = 0; a < 14; a += 0.4) b.lineTo(x + Math.cos(a) * (2 + a * 1.35), y + Math.sin(a) * (2 + a * 1.25)); b.stroke(); }

// ---------- Leben je Bild ----------
/** Tor der Wiese, auf der gerade keiner spielt: h 1 steht, 0 liegt flach im Gras */
function liegendesTor(c, h) {
  for (const d of [0, 1]) {
    const X = x => (d ? W - x : x), y1 = G - 4, y0 = y1 - GOAL_H * 0.84 * h - 46 * (1 - h);   // liegend: nach hinten umgeklappt
    const v = [X(GOAL_W), y1], hi = [X(8), y1], vo = [X(GOAL_W + 8 * (1 - h)), y0], ho = [X(8 + 34 * (1 - h)), y0], mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    c.fillStyle = "rgba(10,14,50,.22)"; c.beginPath(); for (const q of [v, hi, ho, vo]) c.lineTo(...q); c.fill();
    c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 1.3; c.beginPath();
    for (let i = 1; i < 9; i++) { c.moveTo(...mix(v, hi, i / 9)); c.lineTo(...mix(vo, ho, i / 9)); }
    for (let i = 1; i < 5; i++) { c.moveTo(...mix(v, vo, i / 5)); c.lineTo(...mix(hi, ho, i / 5)); }
    c.stroke();
    for (const [w, col] of [[9, "rgba(10,18,48,.75)"], [5, "#c9d3ea"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (const q of [hi, ho, vo, v]) c.lineTo(...q); c.closePath(); c.stroke(); }
  }
}
/** Die andere Wiese liegt im Schatten; kurz vor dem Dreh wird sie hell */
function licht(c, s, z) {
  const p = smooth(warnung(z)), neu = clamp(z.k / 0.4, 0, 1), x = s.x0 - 60, w = s.x1 - s.x0 + 120;
  for (const seite of [0, 1]) auf(c, seite, () => {
    const an = seite === z.side ? neu : 1 - neu, dunkel = 0.42 * (1 - an) * (1 - 0.85 * p);
    if (dunkel > 0.01) { c.fillStyle = `rgba(22,14,62,${dunkel})`; c.fillRect(x, HK - 2, w, KANTE - HK + 34); }
    const hell = Math.max(an * 0.5, (1 - an) * p);
    if (hell > 0.01) blit(c, layer("kopfueber-schein" + seite, x, HK - 60, x + w, KANTE, b => { b.fillStyle = lin(b, HK - 60, KANTE, [[0, `rgba(${FARBSATZ[seite].schein},0)`], [0.36, `rgba(${FARBSATZ[seite].schein},.32)`], [1, `rgba(${FARBSATZ[seite].schein},.04)`]]); b.fillRect(x, HK - 60, w, KANTE - HK + 60); }, 0.25));
  });
}
const WOLLE = [[-19, -2, 11], [-10, -13, 12], [4, -15, 13], [17, -8, 12], [18, 5, 11], [4, 9, 13], [-12, 8, 12]];
/** Schaf um 0,0, Füße bei +22; nachts trägt es eine Schlafmütze */
function schafBild(b, nacht) {
  const L = "#4a3a68"; b.lineCap = "round"; for (const [x, w] of [[-10, 6], [-3, 6], [8, 6], [15, 6]]) { b.lineWidth = w; b.strokeStyle = L; b.beginPath(); b.moveTo(x, 12); b.lineTo(x, 21); b.stroke(); }
  const p = c => { for (const [x, y, r] of WOLLE) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } }; b.beginPath(); p(b); b.lineWidth = 6; b.strokeStyle = L; b.stroke(); b.fillStyle = nacht ? "#dfe2ff" : "#fffaf0"; b.fill(); b.fillRect(-16, -12, 34, 22);
  b.fillStyle = "rgba(90,70,150,.16)"; b.beginPath(); b.ellipse(0, 11, 21, 7, 0, 0, TAU); b.fill();
  shape(b, ell(-26, -5, 10.5, 12.5, 0.25), "#5b4a80", L, 3); shape(b, ell(-17, -10, 7, 4, 0.7), "#5b4a80", L, 2.5);
  if (nacht) { b.strokeStyle = "#fff"; b.lineWidth = 2.2; b.beginPath(); b.arc(-29, -6, 3, 0.1, Math.PI - 0.1); b.stroke(); shape(b, poly([[-36, -13], [-17, -17], [-8, -31]]), "#7fd4ff", L, 3); shape(b, ell(-8, -31, 4.5), "#fff", L, 2.5); }
  else { shape(b, ell(-29, -7, 4), "#fff", null); b.fillStyle = INK; b.beginPath(); b.arc(-30, -6.6, 2, 0, TAU); b.fill(); for (let k = 0; k < 5; k++) shape(b, ell(-19 + Math.cos(k * TAU / 5) * 4, -18 + Math.sin(k * TAU / 5) * 4, 3), "#ff9bc4", null); shape(b, ell(-19, -18, 2.6), "#ffe066", null); }
}
const schaf = nacht => layer("kopfueber-schaf" + nacht, -46, -42, 38, 28, b => schafBild(b, nacht));
const HERDE = [[0.3, 0.68, 1], [0.545, 0.8, -1], [0.735, 0.74, -1]];   // Ort, Falldauer, Blick
function schafe(c, s, z, flug) {
  const t = s.t, p = warnung(z), fuss = HK + 16;
  HERDE.forEach(([u, dauer, d], i) => {
    const q = flug ? clamp(z.k / dauer, 0, 1) : 1, nach = z.k - dauer, von = 1 - z.side;
    const y = seite => (seite ? OBEN - fuss + 22 : fuss - 22);
    const hub = (flug ? smooth(p * 1.3 - i * 0.12) * 20 + Math.sin(t * 5 + i * 2) * 3 * p : 0) + (s.goalT < 2.4 && flug ? Math.abs(Math.sin(s.goalT * 7 + i)) * 15 * (1 - s.goalT / 2.4) : 0);
    const cy = q < 1 ? y(von) + (y(z.side) - y(von)) * q * q : y(z.side) + (z.side ? 1 : -1) * hub;
    const dreh = q < 1 ? Math.PI * (von + (i % 2 ? 1 : -1) * smooth(q) * (von ? -1 : 1)) : z.side * Math.PI + (flug ? Math.sin(t * 4 + i) * 0.16 * p : 0);
    const sq = flug && nach > 0 && nach < 0.5 ? Math.cos(nach * 22) * 0.3 * (1 - nach / 0.5) : flug ? Math.sin(t * 1.7 + i * 2) * 0.02 : 0;
    const x = W * u + (flug ? Math.sin(t * 0.16 + i * 2.4) * 26 : 0);
    c.save(); c.translate(x, cy); c.rotate(dreh); c.translate(0, 22); c.scale((dreh ? -d : d) * -1.05 * (1 + sq * 0.7), 1.05 * (1 - sq)); c.translate(0, -22); blit(c, schaf((q < 0.5 ? von : z.side) ? 1 : 0)); c.restore();
  });
}
function ballonBild(b) {
  const K = "#8a5a86", p = c => { c.moveTo(-15, 44); c.bezierCurveTo(-22, 26, -48, 8, -48, -22); c.bezierCurveTo(-48, -50, -26, -68, 0, -68); c.bezierCurveTo(26, -68, 48, -50, 48, -22); c.bezierCurveTo(48, 8, 22, 26, 15, 44); c.closePath(); };
  b.strokeStyle = K; b.lineWidth = 2; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 13, 44); b.lineTo(d * 11, 60); } b.stroke();
  shape(b, box(-14, 58, 28, 19, 5), "#d99a6a", K, 3); b.fillStyle = "#f2c08a"; b.fillRect(-15, 57, 30, 5);
  shape(b, p, "#fff1dc", null); inside(b, p, () => { for (const [d, col] of [[-1, "#ff9f9f"], [1, "#9cc4ff"]]) { b.fillStyle = col; b.beginPath(); b.moveTo(d * 2, -70); b.bezierCurveTo(d * 30, -56, d * 28, 10, d * 9, 46); b.lineTo(d * 60, 46); b.lineTo(d * 60, -70); b.fill(); b.fillStyle = "#ffd98a"; b.beginPath(); b.moveTo(d * 20, -70); b.bezierCurveTo(d * 50, -50, d * 44, 10, d * 16, 46); b.lineTo(d * 60, 46); b.lineTo(d * 60, -70); b.fill(); } b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); b.ellipse(-24, -40, 8, 18, 0.5, 0, TAU); b.fill(); });
  shape(b, p, null, K, 3);
}
/** Uhr bis zum Dreh: Der Ring füllt sich, bei jedem Tick kippt der Ballon ein Stück, dann ganz */
function ballon(c, s, z) {
  const t = s.t, p = warnung(z), M = W / 2, ruhig = s.calm;
  const n = z.t <= 0.7 ? 3 : z.t <= 1.35 ? 2 : z.t <= 2 ? 1 : 0, seit = [0, 2, 1.35, 0.7][n] - z.t, feder = n ? 1 - Math.exp(-seit * 9) * Math.cos(seit * 24) : 0;
  const kipp = 0.26, neigung = ruhig ? 0 : n ? kipp * (n - 1 + feder) : 0, a = ruhig ? z.side * Math.PI : z.k < 0.8 ? Math.PI * (z.side + 1) + kipp * 3 + (Math.PI - kipp * 3) * back(z.k / 0.8) : z.side * Math.PI + neigung;
  const y = OBEN / 2 + (ruhig ? 0 : Math.sin(t * 0.9) * 4 * (1 - p));
  c.save(); c.translate(M, y);
  c.lineCap = "round"; c.lineWidth = 9; c.strokeStyle = "rgba(90,50,110,.22)"; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.stroke();
  const voll = z.t <= 0 ? 1 : 1 - z.t / z.d; c.lineWidth = 6; c.strokeStyle = p ? "#ffd23f" : "rgba(255,252,230,.85)"; if (voll > 0.004) { c.beginPath(); c.arc(0, 0, 92, -Math.PI / 2, -Math.PI / 2 + TAU * voll); c.stroke(); }
  c.save(); c.rotate(a); const gr = 0.92 + (n && !ruhig ? 0.09 * Math.exp(-seit * 7) : 0); c.scale(gr, gr); c.globalAlpha = 0.94; blit(c, layer("kopfueber-ballon", -56, -76, 56, 84, ballonBild)); c.restore();
  // Drei Pfeile zeigen, wohin gleich alles fällt: je Tick leuchtet einer mehr
  if (p) for (let k = 0; k < 3; k++) { const d = z.side ? 1 : -1, yy = d * (118 + k * 24), an = k < n || ruhig; c.globalAlpha = an ? 1 : 0.35; const pf = q => { q.moveTo(-20, yy - d * 7); q.lineTo(0, yy + d * 9); q.lineTo(20, yy - d * 7); }; shape(c, pf, null, "rgba(70,30,90,.75)", 13); shape(c, pf, null, an ? "#ffd23f" : "#fff6e0", 7); }
  c.restore();
}
/** Halme und Blüten heben vor dem Dreh ab und rieseln danach auf die andere Wiese */
function gestoeber(c, s, z) {
  const p = warnung(z), faellt = z.k < 1.5; if (!p && !faellt) return;
  const F = FARBSATZ[faellt ? 1 - z.side : z.side], r = rng(63), n = 34;
  for (let i = 0; i < n; i++) {
    const x0 = r(0.02, 0.98) * W, spaet = r(0, 0.5), hoch = r(24, 104), g = r(0.7, 1.35), art = i % 3, y1 = r(HK + 10, G - 6), dr = r(-4, 4);
    const q = faellt ? 1 : smooth((p - spaet) / 0.6); if (q <= 0) continue;
    let y = y1 - hoch * q, a = q; const u = faellt ? z.k / g : 0;
    if (faellt) { y += (OBEN - y1 - y) * Math.min(1, u * u); a = clamp((1.15 - u) * 4, 0, 1); if (a <= 0) continue; }
    const seite = faellt ? 1 - z.side : z.side, x = x0 + Math.sin(s.t * 2 + i) * 6 * q;
    c.save(); c.globalAlpha = a; c.translate(x, seite ? OBEN - y : y); c.rotate(dr * (q + u) + i); c.fillStyle = art ? F.halm[art - 1] : F.blume[i % 3];
    c.beginPath(); if (art) { c.moveTo(-10, 0); c.quadraticCurveTo(0, -5, 11, -1); c.quadraticCurveTo(0, 2, -10, 0); } else for (let k = 0; k < 5; k++) { const w = k * TAU / 5; c.moveTo(Math.cos(w) * 4.5 + 4, Math.sin(w) * 4.5); c.arc(Math.cos(w) * 4.5, Math.sin(w) * 4.5, 4, 0, TAU); }
    c.fill(); c.restore();
  }
}
/** Fahrtwind beim Fallen */
function windstriche(c, z) {
  const a = z.k < 0.62 ? Math.sin(z.k / 0.62 * Math.PI) : 0; if (a <= 0) return;
  const r = rng(19), d = z.side ? -1 : 1; c.strokeStyle = `rgba(255,255,255,${0.5 * a})`; c.lineCap = "round"; c.lineWidth = 4; c.beginPath();
  for (let i = 0; i < 26; i++) { const x = r(0.02, 0.98) * W, l = r(50, 130), y = OBEN / 2 - d * r(-60, 220) + d * z.k * 520; c.moveTo(x, y); c.lineTo(x, y - d * l * a); }
  c.stroke();
}
function gluehwuermchen(c, t, wach) {
  for (let i = 0; i < 13; i++) { const x = ((i * 0.618 + 0.07) % 1) * W + Math.sin(t * 0.5 + i * 1.7) * 34, y = OBEN - HK + 6 + ((i * 0.377) % 1) * 78 + Math.sin(t * 0.8 + i) * 12, a = (0.45 + 0.55 * Math.sin(t * 1.3 + i * 2.3) ** 2) * wach; c.fillStyle = `rgba(222,255,150,${a * 0.28})`; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = `rgba(250,255,214,${a})`; c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fill(); }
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
  ballon(c, { ...s, calm: true }, { side: 0, t: 5, d: 12, k: 9 });
  for (const [x, y, w] of [[W * 0.17, 330, 0.5], [W * 0.8, 520, 2.6]]) { c.save(); c.translate(x, y); c.rotate(w); c.scale(1.5, 1.5); blit(c, schaf(y < 400 ? 1 : 0)); c.restore(); }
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
      dorf(b, Q, F, !!seite); wiese(b, Q, F, !!seite); erdreich(b, Q, F, !!seite);
    });
  },
  mid(c, s, sparsam = false) {
    const { z, still } = s, leben = !sparsam && !s.calm, t = leben ? s.t : 2;
    if (!sparsam) muehle(c, t);
    if (still) { if (s.st) schaubild(c, s); return; }
    if (!z) return;
    const q = { ...s, t };
    licht(c, q, z);
    auf(c, 1 - z.side, () => liegendesTor(c, leben ? 1 - eo(z.k / 0.34) : 0));
    if (!sparsam) gluehwuermchen(c, t, z.side ? 1 : 0.6);
    ballon(c, { ...q, calm: s.calm }, z);
    schafe(c, q, z, leben);
    if (leben) { gestoeber(c, q, z); windstriche(c, z); }
  },
  lite(c, s) { this.mid(c, s, true); },
  // Purzeln: Beim Kippen steht der Kopf noch wie vorher, dann dreht er sich mit einer halben Drehung zur neuen Wiese
  figur(c, p, s) {
    const { z } = s; if (!z) return;
    if (z.fall[p.i]) {
      if (s.calm) { c.translate(0, 2 * p.y); c.scale(1, -1); return; }
      const u = clamp(z.k / PLUMPS, 0, 1), v = -Math.cos(Math.PI * clamp(u / 0.55, 0, 1)), sx = v < 0 ? Math.min(v, -0.62) : Math.max(v, 0.62);
      c.translate(p.x, p.y); c.rotate((1 - smooth(u)) * Math.PI * (p.i ? 1 : -1)); c.scale(sx, 1); c.translate(-p.x, -p.y); return;
    }
    const l = z.land[p.i]; if (s.calm || l >= 0.42) return;
    const sq = 0.17 * Math.cos(l * 20) * (1 - l / 0.42), fuss = p.y + HR * p.sc;
    c.translate(p.x, fuss); c.scale(1 + sq * 0.7, 1 - sq); c.translate(-p.x, -fuss);
  },
  // Die Tore der neuen Wiese klappen aus dem Gras auf
  tor(c, seite, s) {
    const k = s.z ? s.z.k / 0.34 : 1; if (k >= 1 || s.calm) return false;
    c.translate(0, G); c.scale(1, Math.max(0.06, back(k))); c.translate(0, -G); return true;
  },
  amSpieler(c, p, s) {
    const { z } = s; if (!z || !z.fall[p.i]) return;
    const r = HR * p.sc, a = clamp(z.k / 0.08, 0, 1);
    c.lineCap = "round"; c.globalAlpha = a; for (const [w, col] of [[9, INK], [5, TEAMFARBE[p.i]]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.arc(p.x, p.y, r * 1.2, 0, TAU); c.stroke(); }
    if (s.calm) return;
    const l = clamp(p.vy / 900, 0, 1) * 78; if (l < 8) return;
    c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 5; c.beginPath(); for (const [dx, k] of [[-0.8, 0.6], [-0.3, 1], [0.3, 0.85], [0.8, 0.55]]) { const y = p.y - r * (1.32 - Math.abs(dx) * 0.35); c.moveTo(p.x + dx * r, y); c.lineTo(p.x + dx * r, y - l * k); } c.stroke();
  },
  amBall(c, b, s) {
    if (!s.z || b.fx) return;
    c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.arc(b.x, b.y, b.r + 2.5, 0, TAU); c.stroke();
    if (s.calm || s.z.k > 1 || b.vy < 120) return;
    const l = clamp(b.vy / 900, 0, 1) * 60; c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); for (const dx of [-0.6, 0, 0.6]) { const y = b.y - b.r * (1.5 - Math.abs(dx) * 0.4); c.moveTo(b.x + dx * b.r, y); c.lineTo(b.x + dx * b.r, y - l * (1 - Math.abs(dx) * 0.4)); } c.stroke();
  },
  // Nach der Landung federt das Gras an den Füßen nach
  vorn(c, s) {
    const { z } = s; if (!z || s.calm) return;
    for (const p of s.view.p) {
      const l = z.land[p.i]; if (l > 0.55) continue;
      const k = Math.sin(clamp(l / 0.55, 0, 1) * Math.PI), F = FARBSATZ[z.side];
      for (let i = -4; i <= 4; i++) { const x = p.x + i * 17, h = (20 + Math.abs(i) * 5) * k, q = i * (2 + 5 * k); shape(c, g => { g.moveTo(x - 9, G + 8); g.quadraticCurveTo(x - 4 + q * 0.2, G - h * 0.4, x + q, G - h); g.quadraticCurveTo(x + 8 + q * 0.4, G - h * 0.3, x + 9, G + 8); g.closePath(); }, F.halm[i & 1], F.rand, 3); }
    }
  },
  ereignis(e, fx, s) {
    if (e.k === "kopfueber-kipp" && !s.calm) fx.shake(6);
    if (e.k === "kopfueber-plumps") { const F = FARBSATZ[s.z.side]; fx.burst("dust", e.x, G, { n: 8 }); if (!s.calm) { fx.burst("brocken", e.x, G, { n: 12, cols: F.brocken }); fx.shake(5); } }
    if (e.k === "kopfueber-decke" && !s.calm) fx.burst("brocken", e.x, e.y, { n: 5, cols: FARBSATZ[1 - s.z.side].brocken, vy: 0.1 });
  },
});
