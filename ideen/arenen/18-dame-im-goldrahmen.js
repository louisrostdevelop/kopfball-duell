// Dame im Goldrahmen: Museumssaal nach Mitternacht. Hohe Bälle landen im Gemälde, werden gemalt, und die Dame reicht sie aus
// der Leinwand heraus: hinten ist ihr Arm noch Pinselstrich, vorn schon echt. Sie wirft dorthin, wohin sie schaut.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, box, clamp, ell, glow, inside, lin, linX, mix, poly, rng, shape, smooth, strich } = K;

// ---------- Ablauf ----------
const P = 6, REIN = 0.95, GRIFF = 2.1, WURF = 3.7, AN = 4.45;
const phase = t => ((t % P) + P) % P;
const bez = (k, a, b, c, d) => { const q = 1 - k; return [0, 1].map(i => d ? q ** 3 * a[i] + 3 * q * q * k * b[i] + 3 * q * k * k * c[i] + k ** 3 * d[i] : q * q * a[i] + 2 * q * k * b[i] + k * k * c[i]); };
const IN = [[398, 520], [420, 120], [640, 40]];
const BR = 55, MR = 31;                                              // der echte Ball groß, sein gemaltes Nachbild klein
const strecke = u => smooth((u - 1.45) / 0.65) * (1 - smooth((u - WURF - 0.35) / 0.7));   // 0 Arm im Bild, 1 weit im Saal

const wach = u => u > AN + 0.15 && u < AN + 1.05;                       // der Wächter öffnet ein Auge, die Dame erstarrt unschuldig

// ---------- Farbe mit dem Pinsel ----------
let borst = 1;                                                       // Kraft der Borstenspuren (Haut: weich)
/** Ein breiter Strich mit Borstenspuren */
function zug(c, x, y, a, l, w, f, bg = 0.12) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = "round"; const p = d => { c.beginPath(); c.moveTo(-l / 2, d); c.quadraticCurveTo(0, d + l * bg, l / 2, d); };
  p(0); strich(c, w, f); p(-w * 0.26); strich(c, w * 0.13, `rgba(255,250,225,${0.3 * borst})`); p(w * 0.24); strich(c, w * 0.15, `rgba(40,16,50,${0.2 * borst})`); c.restore();
}
/** Form aus breiten Strichen: farbe(x, y, zufall), richtung(x, y) */
function malen(c, path, [x0, y0, x1, y1], n, l, w, farbe, richtung, seed = 7) {
  const r = rng(seed * 991 + 17);
  inside(c, path, () => { c.fillStyle = farbe((x0 + x1) / 2, (y0 + y1) / 2, 0.5); c.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40); for (let i = 0; i < n; i++) { const x = r(x0, x1), y = r(y0, y1); zug(c, x, y, richtung(x, y) + r(-0.18, 0.18), l * r(0.7, 1.3), w * r(0.7, 1.2), farbe(x, y, r())); } });
}
/** Fließender Ton aus einer Reihe: weiche Haut ohne harte Sprünge */
const ton = (l, k) => { const q = clamp(k, 0, 1) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(q)), z = h => [1, 3, 5].map(n => parseInt(h.slice(n, n + 2), 16)), A = z(l[i]), B = z(l[i + 1]); return `rgb(${A.map((v, n) => Math.round(mix(v, B[n], q - i)))})`; };
const wahl = (l, k) => l[clamp(Math.floor(k * l.length), 0, l.length - 1)];
/** Gemalte Kontur: brauner, ungleich dicker Strich */
const kontur = (c, path, w = 7, f = "#43203f") => { c.beginPath(); path(c); c.lineJoin = c.lineCap = "round"; strich(c, w, f); };

// ---------- Saal ----------
const WAND = -212;
function saal(b, R) {
  const x0 = R.x0, w = R.x1 - R.x0;
  // Glasdach mit Nachthimmel
  b.fillStyle = lin(b, R.y0, WAND, [[0, "#16316b"], [1, "#4f86b8"]]); b.fillRect(x0, R.y0, w, WAND - R.y0 + 4);
  const r = rng(12); b.fillStyle = "#f2f7ff"; for (let i = 0; i < 46; i++) { b.beginPath(); b.arc(r(x0, R.x1), r(R.y0, WAND - 6), r(1, 2.4), 0, TAU); b.fill(); }
  glow(b, 1440, -250, 170, "235,246,255", 0.9, 0.7); shape(b, ell(1440, -250, 40), "#fbfdff", null); b.fillStyle = "#d5e4f2"; for (const [x, y, q] of [[1424, -240, 9], [1452, -232, 7], [1456, -256, 6]]) { b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
  for (let i = -9; i <= 9; i++) { b.beginPath(); b.moveTo(M + i * 118, WAND); b.lineTo(M + i * 150, WAND - 130); strich(b, 10, INK); strich(b, 4, "#5f9c8b"); }
  // Wand mit Damastmuster
  b.fillStyle = lin(b, WAND, FT, [[0, "#0b4a42"], [0.45, "#0f6a58"], [1, "#0c5147"]]); b.fillRect(x0, WAND, w, FT - WAND);
  b.fillStyle = "rgba(120,220,180,.075)";
  for (let j = 0; j < 7; j++) for (let i = -3; i < 27; i++) { const x = i * 76 + (j % 2) * 38, y = WAND + 48 + j * 72; b.beginPath(); b.moveTo(x, y - 28); b.quadraticCurveTo(x + 24, y - 2, x, y + 24); b.quadraticCurveTo(x - 24, y - 2, x, y - 28); b.fill(); for (const s of [-1, 1]) { b.beginPath(); b.ellipse(x + s * 21, y + 14, 12, 5, s * -0.7, 0, TAU); b.fill(); } }
  glow(b, M, 60, 700, "190,240,205", 0.36, 0.62);
  b.fillStyle = linX(b, x0, R.x1, [[0, "rgba(3,22,40,.6)"], [0.2, "rgba(3,22,40,0)"], [0.8, "rgba(3,22,40,0)"], [1, "rgba(3,22,40,.6)"]]); b.fillRect(x0, WAND, w, FT - WAND);
  // Sims
  b.fillStyle = INK; b.fillRect(x0, WAND - 13, w, 34); b.fillStyle = "#1d8068"; b.fillRect(x0, WAND - 8, w, 13); b.fillStyle = "#c9952f"; b.fillRect(x0, WAND + 9, w, 7); b.fillStyle = "#62c3a0"; b.fillRect(x0, WAND - 8, w, 4);
  // Sockel mit Kassetten
  b.fillStyle = "#083c3a"; b.fillRect(x0, 236, w, FT - 236); b.fillStyle = INK; b.fillRect(x0, 229, w, 14); b.fillStyle = "#c9952f"; b.fillRect(x0, 232, w, 7); b.fillStyle = "#ffe08a"; b.fillRect(x0, 232, w, 2.5);
  for (let i = -2; i < 13; i++) { const x = i * 160 - 76; b.beginPath(); b.rect(x, 256, 132, 50); strich(b, 5, "#052a2e"); b.beginPath(); b.moveTo(x + 4, 302); b.lineTo(x + 128, 302); b.lineTo(x + 128, 260); strich(b, 3, "#1c7564"); }
  b.fillStyle = INK; b.fillRect(x0, 314, w, 18); b.fillStyle = "#125a4e"; b.fillRect(x0, 318, w, 8);
}
/** Schräge Mondbahnen über Wand und Bilder */
function mondbahnen(b) {
  for (const [x, w, a] of [[300, 130, 0.2], [560, 60, 0.13], [1430, 170, 0.22], [1700, 70, 0.14]]) { b.beginPath(); b.moveTo(x, WAND + 20); b.lineTo(x + w, WAND + 20); b.lineTo(x + w - 230, FT); b.lineTo(x - 270, FT); b.closePath(); b.fillStyle = lin(b, WAND, FT, [[0, `rgba(205,232,255,${a * 1.6})`], [1, `rgba(205,232,255,${a * 0.35})`]]); b.fill(); }
}
const VY = G - (G - FT) / 0.18, bo = (X, z) => { const k = 1 / (1 + 0.00039 * z); return [M + (X - M) * k, VY + (G - VY) * k]; };
function parkett(b, R) {
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip(); b.fillStyle = "#c39c68"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  // Fischgrät: Stäbe abwechselnd links und rechts gelegt
  const TON = ["#c49d6b", "#bf9764", "#b9915f", "#c8a271", "#bd9562"], r = rng(33), q = 46, l = 150;
  for (let sp = -5; sp < 24; sp++) for (let j = -14; j < 26; j++) for (const s of [1, -1]) {
    const X = sp * 2 * l * 0.7 + (s < 0 ? l * 0.7 : 0), z = j * q - 110, d = l * 0.7, p = s > 0 ? [[X, z], [X + d, z + d * 0.8], [X + d, z + d * 0.8 + q], [X, z + q]] : [[X, z + d * 0.8], [X + d, z], [X + d, z + q], [X, z + d * 0.8 + q]];
    if (z < -330 || z > 640) continue;
    shape(b, poly(p.map(a => bo(...a))), wahl(TON, r()), "rgba(96,54,30,.2)", 1.8);
    if (s < 0) { b.fillStyle = "rgba(90,50,50,.07)"; b.fill(); }
  }
  b.fillStyle = "rgba(192,151,102,.28)"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  // Lack: unten an der Wand grüner Widerschein, davor ein weicher warmer Schein vom Goldrahmen
  b.fillStyle = lin(b, FT, FT + 120, [[0, "rgba(10,62,60,.6)"], [1, "rgba(10,62,60,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 124);
  b.save(); b.translate(M, FT + 6); b.scale(1, 0.4); const g = b.createRadialGradient(0, 0, 30, 0, 0, 520); for (const [k, a] of [[0, 0.72], [0.35, 0.46], [0.7, 0.14], [1, 0]]) g.addColorStop(k, `rgba(255,206,104,${a})`); b.fillStyle = g; b.fillRect(-540, -20, 1080, 560); b.restore();
  // Mondlicht: je eine ruhige, breite Bahn
  for (const [X, br] of [[210, 270], [1330, 300]]) { const f = poly([bo(X + 90, 560), bo(X + br + 90, 560), bo(X + br - 120, -200), bo(X - 120, -200)]); b.fillStyle = lin(b, FT, R.y1, [[0, "rgba(214,234,255,.04)"], [0.5, "rgba(214,234,255,.17)"], [1, "rgba(214,234,255,.05)"]]); b.beginPath(); f(b); b.fill(); }
  b.restore();
  b.save(); b.translate(0, 2); K.fieldLines(b, "rgba(80,42,24,.4)", R); b.restore(); K.fieldLines(b, "rgba(255,248,226,.86)", R);
  b.fillStyle = lin(b, G + 10, R.y1, [[0, "rgba(40,24,60,0)"], [1, "rgba(28,24,60,.55)"]]); b.fillRect(R.x0, G + 10, R.x1 - R.x0, R.y1 - G);
}

// ---------- Rahmen ----------
const GOLD = ["#7d4a12", "#c98a1f", "#f1b935", "#ffe58d"];
/** Akanthusblatt, Spitze nach rechts */
const blattform = l => k => { k.moveTo(0, 0); k.bezierCurveTo(l * 0.1, -l * 0.42, l * 0.55, -l * 0.5, l, -l * 0.1); k.bezierCurveTo(l * 0.8, -l * 0.06, l * 0.78, l * 0.02, l * 0.84, l * 0.12); k.bezierCurveTo(l * 0.5, l * 0.3, l * 0.16, l * 0.26, 0, 0); k.closePath(); };
function blatt(b, x, y, a, l, sp = 1, f = 2) { b.save(); b.translate(x, y); b.rotate(a); b.scale(1, sp); shape(b, blattform(l), GOLD[f], INK, 5); inside(b, blattform(l), () => { b.beginPath(); b.moveTo(0, l * 0.14); b.quadraticCurveTo(l * 0.45, l * 0.24, l, l * 0.02); strich(b, l * 0.17, GOLD[1]); b.beginPath(); b.moveTo(l * 0.14, -l * 0.18); b.quadraticCurveTo(l * 0.45, -l * 0.42, l * 0.86, -l * 0.17); strich(b, l * 0.07, GOLD[3]); }); b.beginPath(); b.moveTo(l * 0.1, 0); b.quadraticCurveTo(l * 0.45, -l * 0.12, l * 0.76, -l * 0.06); strich(b, 3.5, GOLD[0]); b.restore(); }
function schnecke(b, x, y, r, sp = 1, rot = 0) { b.save(); b.translate(x, y); b.rotate(rot); b.scale(sp, 1); const p = () => { b.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU * 1.45, q = r * (1 - i / 50); b[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } }; b.beginPath(); b.arc(0, 0, r, 0, TAU); b.fillStyle = GOLD[1]; b.fill(); p(); strich(b, r * 0.5 + 8, INK); p(); strich(b, r * 0.5, GOLD[2]); b.save(); b.translate(-1.5, -r * 0.07); p(); strich(b, r * 0.13, GOLD[3]); b.restore(); shape(b, ell(0, 0, r * 0.2), GOLD[3], INK, 3.5); b.restore(); }
const X0 = 596, X1 = 1166, Y0 = -146, Y1 = 254;                     // Leinwand
function goldrahmen(b) {
  // Schatten auf der Wand
  const ring = (d, r) => k => { box(X0 - d, Y0 - d, X1 - X0 + 2 * d, Y1 - Y0 + 2 * d, r)(k); };
  const rand = (d1, d2, f, lw = 5) => { b.beginPath(); ring(d1, 10)(b); ring(d2, 4)(b); b.fillStyle = f; b.fill("evenodd"); if (lw) { b.beginPath(); ring(d1, 10)(b); strich(b, lw, INK); b.beginPath(); ring(d2, 4)(b); strich(b, lw, INK); } };
  const g = lin(b, Y0 - 56, Y1 + 56, [[0, GOLD[3]], [0.12, GOLD[2]], [0.7, GOLD[2]], [1, GOLD[1]]]);
  rand(54, 0, g, 6); rand(48, 42, GOLD[3], 0); rand(40, 14, GOLD[1], 3.5); rand(39, 32, GOLD[0], 0); rand(12, 0, GOLD[2], 4); rand(10, 6, GOLD[3], 0);
  // laufendes Blattband in der Kehle
  for (const y of [Y0 - 27, Y1 + 27]) for (let x = X0 + 74; x < X1 - 60; x += 38) if (Math.abs(x - M) > 74) blatt(b, x + (x > M ? 20 : -20), y + 3, x > M ? 0 : Math.PI, 34, x > M ? 1 : -1, 2);
  for (const x of [X0 - 27, X1 + 27]) for (let y = Y0 + 80; y < Y1 - 60; y += 38) blatt(b, x, y - 12, Math.PI / 2, 34, x > M ? -1 : 1, 2);
  // Ecken: Schnecke und Blattfächer
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx < 0 ? X0 - 30 : X1 + 30, y = sy < 0 ? Y0 - 26 : Y1 + 26; b.save(); b.translate(x, y); b.scale(sx, sy); blatt(b, -6, 6, Math.PI - 0.12, 96, 1); blatt(b, -4, -4, -Math.PI / 2 + 0.12, 88, -1); blatt(b, 0, 0, -0.25, 50, 1, 2); blatt(b, 0, 4, 1.05, sy > 0 ? 40 : 48, -1, 2); blatt(b, 2, 2, 0.4, 56, 1, 3); b.restore(); schnecke(b, x, y, 27, sx, 0); }
  // Muscheln oben und unten in der Mitte
  for (const [y, s] of [[Y1 + 32, 1], [Y0 - 30, -1]]) { for (const k of [-1, 1]) { blatt(b, M + k * 20, y + 6, k > 0 ? 0.05 : Math.PI - 0.05, 82, k, 2); } for (const a of [-1.15, 1.15, -0.76, 0.76, -0.38, 0.38, 0]) at(b, M, y + s * 22, a, 1, () => shape(b, ell(0, -s * 27, 10, 25), a ? GOLD[2] : GOLD[3], INK, 4.5)); shape(b, ell(M, y + s * 20, 13, 11), GOLD[3], INK, 4.5); }
}

// ---------- Gemälde ----------
const HAUT = ["#85423c", "#aa5f48", "#c67d55", "#de9c6c", "#f4c190"], SENF = ["#8f5510", "#bd7a12", "#e0a01c", "#f4bd2c", "#ffdc62"], HAAR = ["#2c1437", "#421d4c", "#5e2c62", "#87457f"], HIMMEL = ["#6d8fcb", "#83a8d8", "#9cc0e3", "#b9d6ea", "#8fa0d6"];
const D = 806;                                                       // Mittelachse der Dame
const knoten = c => { c.moveTo(D - 66, 6); c.bezierCurveTo(D - 104, -40, D - 78, -72, D - 54, -76); c.bezierCurveTo(D - 80, -112, D - 40, -143, D + 2, -140); c.bezierCurveTo(D + 46, -144, D + 72, -112, D + 52, -80); c.bezierCurveTo(D + 92, -66, D + 104, -34, D + 74, 8); c.bezierCurveTo(D + 90, 46, D + 76, 74, D + 62, 78); c.lineTo(D - 60, 82); c.bezierCurveTo(D - 88, 62, D - 84, 28, D - 66, 6); c.closePath(); };
const gesicht = c => { c.moveTo(D - 48, 14); c.bezierCurveTo(D - 40, -26, D + 58, -34, D + 72, 14); c.bezierCurveTo(D + 80, 44, D + 74, 72, D + 58, 92); c.bezierCurveTo(D + 40, 114, D + 14, 116, D - 6, 104); c.bezierCurveTo(D - 40, 84, D - 54, 50, D - 48, 14); c.closePath(); };
const hals = c => { c.moveTo(D - 28, 74); c.bezierCurveTo(D - 26, 116, D - 40, 128, D - 72, 140); c.lineTo(D + 4, 206); c.lineTo(D + 80, 138); c.bezierCurveTo(D + 48, 130, D + 36, 116, D + 36, 80); c.closePath(); };
const kleid = c => { c.moveTo(D - 78, 128); c.bezierCurveTo(D - 60, 176, D - 40, 192, D + 4, 194); c.bezierCurveTo(D + 48, 192, D + 70, 172, D + 86, 126); c.bezierCurveTo(D + 134, 130, D + 172, 176, D + 160, 262); c.lineTo(D - 164, 262); c.bezierCurveTo(D - 176, 176, D - 130, 132, D - 78, 128); c.closePath(); };
const kragen = c => { const n = 13; c.moveTo(D - 70, 140); for (let i = 0; i <= n; i++) { const a = Math.PI * (1.02 + 0.96 * i / n), q = i === 0 || i === n ? 108 : 122; const X = D + 6 + Math.cos(a) * q, Y = 132 + Math.sin(a) * q * 0.86; const a1 = a - Math.PI * 0.48 / n; if (i) c.quadraticCurveTo(D + 6 + Math.cos(a1) * q * 1.18, 132 + Math.sin(a1) * q * 1.0, X, Y); else c.lineTo(X, Y); } c.lineTo(D + 84, 140); c.closePath(); };
function gemaelde(b) {
  inside(b, box(X0 - 2, Y0 - 2, X1 - X0 + 4, Y1 - Y0 + 4, 2), () => {
    b.lineCap = "round";
    // Himmel in weiten Bögen um den Kopf, unten Hügel und Fluss
    const um = (x, y) => Math.atan2(y - 40, x - D) + Math.PI / 2;
    malen(b, box(X0, Y0, X1 - X0, Y1 - Y0, 0), [X0, Y0, X1, Y1], 620, 74, 17, (x, y, r) => wahl(HIMMEL, clamp(1.05 - Math.hypot(x - D, y - 30) / 460 + (r - 0.5) * 0.7, 0, 0.99)), um, 3);
    malen(b, k => { k.moveTo(X0, 176); k.bezierCurveTo(660, 120, 730, 160, 800, 190); k.bezierCurveTo(900, 170, 1010, 80, 1166, 128); k.lineTo(X1, Y1); k.lineTo(X0, Y1); k.closePath(); }, [X0, 90, X1, Y1], 230, 56, 15, (x, y, r) => wahl(["#3c7f86", "#4f9a8e", "#6fb595", "#3f6f92"], r), (x, y) => (x > 900 ? -0.3 : 0.25), 4);
    malen(b, k => { k.moveTo(960, Y1); k.bezierCurveTo(1010, 190, 1120, 210, 1056, 178); k.lineTo(1084, 178); k.bezierCurveTo(1130, 200, 1110, 224, 1130, Y1); k.closePath(); }, [940, 150, 1140, Y1], 50, 40, 10, (x, y, r) => wahl(["#cfe6f2", "#a9cfe8", "#fff3d8"], r), () => 0.1, 5);
    for (const [x, y, h] of [[1052, 134, 60], [1086, 122, 78], [1128, 122, 56], [628, 160, 62]]) for (let i = 0; i < 7; i++) zug(b, x + (i % 2 ? 4 : -4) * (i / 7), y - h + i * h / 6.5, Math.PI / 2 + (i % 2 ? 0.3 : -0.3), 24, 7 + i * 2, i % 3 ? "#2d5f63" : "#3f8274");
    // Kragen, Haar, Hals, Gesicht, Kleid
    malen(b, kragen, [D - 140, 0, D + 150, 150], 190, 40, 9, (x, y, r) => wahl(["#c9b9d6", "#efe3dc", "#fff8ea", "#fffdf6"], r), (x, y) => Math.atan2(y - 140, x - D), 6); kontur(b, kragen, 6, "#6d4a72");
    for (let i = 1; i < 13; i++) { const a = Math.PI * (1.02 + 0.96 * i / 13); b.beginPath(); b.moveTo(D + 6 + Math.cos(a) * 70, 132 + Math.sin(a) * 62); b.lineTo(D + 6 + Math.cos(a) * 118, 132 + Math.sin(a) * 101); strich(b, 4, "rgba(109,74,114,.55)"); }
    malen(b, knoten, [D - 104, -144, D + 104, 84], 190, 48, 13, (x, y, r) => wahl(HAAR, clamp(0.3 + (x - D) / 260 - (y + 30) / 420 + (r - 0.5) * 0.6, 0, 0.99)), (x, y) => (y < -74 ? 0.25 + (x - D) / 90 : y < 0 ? -0.2 + (x - D) / 80 : Math.PI / 2), 7); kontur(b, knoten, 6, "#22102e");
    for (const [y, w] of [[-77, 52], [2, 70]]) { b.beginPath(); b.moveTo(D - w, y); b.quadraticCurveTo(D, y + 17, D + w, y - 2); strich(b, 14, "#22102e"); strich(b, 8, y < 0 ? "#e9576b" : "#421d4c"); if (y < 0) { b.beginPath(); b.moveTo(D - w + 6, y - 1); b.quadraticCurveTo(D, y + 13, D + w - 6, y - 4); strich(b, 2.5, "#ffb0ae"); } }
    for (const [x, y, l, a] of [[D - 22, -120, 50, -0.3], [D + 24, -112, 44, 0.5], [D - 30, -46, 66, -0.25], [D + 36, -44, 56, 0.35]]) zug(b, x, y, a, l, 8, "#a864a0", -0.2);
    borst = 0.08; malen(b, hals, [D - 74, 70, D + 82, 210], 90, 34, 12, (x, y, r) => ton(HAUT, clamp(0.3 + (x - D) / 320 + (y - 90) / 320 + (r - 0.5) * 0.08, 0.22, 0.85)), (x, y) => (y < 126 ? Math.PI / 2 : 0.1), 8);
    malen(b, gesicht, [D - 54, -30, D + 80, 116], 200, 34, 16, (x, y, r) => ton(HAUT, clamp(0.66 + (x - D - 20) / 260 - (y - 40) / 480 + (r - 0.5) * 0.07, 0.25, 0.9)), (x, y) => (Math.abs(y - 40) > 40 ? 0.1 : Math.PI / 2 - (x - D - 16) / 90), 9); borst = 1; kontur(b, gesicht, 6);
    // Haaransatz, Locke, Ohrring
    malen(b, k => { k.moveTo(D - 60, 40); k.bezierCurveTo(D - 60, -30, D + 40, -52, D + 78, 16); k.bezierCurveTo(D + 50, -10, D + 10, -12, D - 14, 6); k.bezierCurveTo(D - 34, 22, D - 34, 50, D - 40, 70); k.closePath(); }, [D - 62, -44, D + 80, 72], 40, 36, 10, (x, y, r) => wahl(HAAR, 0.25 + r * 0.6), (x, y) => (x < D - 20 ? 1.9 : -0.1 + (x - D) / 130), 10);
    b.beginPath(); b.moveTo(D + 76, 22); b.bezierCurveTo(D + 100, 40, D + 76, 56, D + 88, 74); b.bezierCurveTo(D + 96, 88, D + 78, 90, D + 80, 80); strich(b, 10, "#22102e"); strich(b, 5, "#6d3570");
    shape(b, ell(D - 42, 80, 8, 11), "#5fd3bd", "#43203f", 4); shape(b, ell(D - 45, 76, 2.5, 3.5), "#eafff6", null);
    // Kleid
    malen(b, kleid, [D - 174, 124, D + 170, 264], 260, 48, 16, (x, y, r) => wahl(SENF, clamp(0.56 + (x - D) / 700 - (y - 180) / 330 + (r - 0.5) * 0.6, 0, 0.99)), (x, y) => (Math.abs(x - D) < 60 ? Math.PI / 2 : x < D ? -1.1 : 1.1), 11); kontur(b, kleid, 7, "#5b2d1c");
    b.beginPath(); b.moveTo(D - 78, 130); b.bezierCurveTo(D - 60, 176, D - 40, 192, D + 4, 194); b.bezierCurveTo(D + 48, 192, D + 70, 172, D + 86, 128); strich(b, 15, "#6d4a72"); strich(b, 9, "#fff3e0");
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.12 + 0.76 * i / 8); shape(b, ell(D + 4 + Math.cos(a) * 54, 118 + Math.sin(a) * 36, 7), "#fff6e6", "#6d4a72", 3.5); }
    // Schoßhund unter dem Arm
    hund(b);
  });
  b.fillStyle = lin(b, Y0, Y0 + 40, [[0, "rgba(30,12,50,.5)"], [1, "rgba(30,12,50,0)"]]); b.fillRect(X0, Y0, X1 - X0, 40); b.fillStyle = linX(b, X0, X0 + 26, [[0, "rgba(30,12,50,.4)"], [1, "rgba(30,12,50,0)"]]); b.fillRect(X0, Y0, 26, Y1 - Y0);
}
function hund(b) {
  const x = 652, y = 192, f = k => { for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, q = i % 2 ? 1.12 : 0.95; k[i ? "lineTo" : "moveTo"](x + Math.cos(a) * 42 * q, y + Math.sin(a) * 38 * q); } k.closePath(); };
  malen(b, k => { k.moveTo(X0, Y1 + 4); k.bezierCurveTo(X0 + 4, 206, 690, 200, 700, Y1 + 4); k.closePath(); }, [X0, 200, 704, 262], 40, 26, 11, (a, c, r) => wahl(["#d6c7dc", "#f3e6e0", "#fffaf0"], r), () => 1.2, 21);
  for (const s of [-1, 1]) { const o = k => k.ellipse(x + s * 38, y + 4, 15, 29, s * -0.35, 0, TAU); malen(b, o, [x + s * 38 - 26, y - 30, x + s * 38 + 26, y + 36], 26, 24, 8, (a, c, r) => wahl(["#8a5a55", "#b07a66", "#c9947a"], r), () => 1.4, 22 + s); kontur(b, o, 5); }
  malen(b, f, [x - 48, y - 44, x + 48, y + 44], 80, 22, 9, (a, c, r) => wahl(["#d9c8dc", "#f3e6e0", "#fffaf0", "#fffdf8"], r), (a, c) => Math.atan2(c - y, a - x), 24); kontur(b, f, 5);
  shape(b, ell(x + 6, y + 12, 9, 7), "#43203f", null); b.beginPath(); b.moveTo(x - 8, y + 20); b.quadraticCurveTo(x, y + 28, x + 6, y + 20); b.quadraticCurveTo(x + 14, y + 28, x + 20, y + 18); strich(b, 4, "#43203f");
  at(b, x - 4, y - 40, -0.1, 1, () => { for (const s of [-1, 1]) shape(b, poly([[0, 0], [s * 20, -12], [s * 20, 10]]), "#e9576b", "#43203f", 4); shape(b, ell(0, 0, 6), "#ff8f8f", "#43203f", 3.5); });
}
/** Augen, Brauen und Mund: leben je Bild. bx, by: Blick -1..1 */
function miene(c, t, u, bx, by) {
  const lid = u % 2.7 < 0.13 ? 0.12 : 1, froh = u > REIN && u < AN + 0.15;
  for (const [x, y, w, h] of [[D - 8, 38, 19, 14.5], [D + 48, 36, 17, 14.5]]) {
    const e = k => { k.moveTo(x - w, y + 2); k.quadraticCurveTo(x - 2, y - h * 1.5 * lid, x + w, y - 1); k.quadraticCurveTo(x, y + h * 1.25, x - w, y + 2); k.closePath(); };
    shape(c, e, "#fffaf0", null); inside(c, e, () => { const X = x + bx * w * 0.6, Y = y + 1 + by * 4; shape(c, ell(X, Y, 10.5), "#1f8f7d", "#2b1230", 3); c.fillStyle = "#1c0b24"; c.beginPath(); c.arc(X + bx, Y, 5.6, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(X + 2.5, Y - 4, 2.8, 0, TAU); c.fill(); });
    c.beginPath(); c.moveTo(x - w - 2, y + 3); c.quadraticCurveTo(x - 2, y - h * 1.6 * lid, x + w + 5, y - 5); strich(c, 6, "#2b1230"); c.beginPath(); c.moveTo(x - w, y + 3); c.quadraticCurveTo(x, y + h * 1.25, x + w, y); strich(c, 2.5, "#7e4334");
  }
  c.beginPath(); c.moveTo(D - 30, 14); c.quadraticCurveTo(D - 12, 4, D + 10, 13); strich(c, 7, "#421d4c"); c.beginPath(); c.moveTo(D + 34, froh ? 6 : 12); c.quadraticCurveTo(D + 52, froh ? -10 : 0, D + 68, froh ? 6 : 12); strich(c, 7, "#421d4c");
  c.beginPath(); c.moveTo(D + 26, 40); c.quadraticCurveTo(D + 42, 62, D + 34, 66); c.quadraticCurveTo(D + 26, 70, D + 20, 65); strich(c, 4.5, "#8a4a36");
  c.fillStyle = "rgba(233,87,107,.38)"; for (const x of [D - 22, D + 58]) { c.beginPath(); c.ellipse(x, 66, 12, 8, 0, 0, TAU); c.fill(); }
  shape(c, k => { k.moveTo(D + 4, 82); k.quadraticCurveTo(D + 20, 78, D + 28, 81); k.quadraticCurveTo(D + 38, 76, D + 54, froh ? 74 : 80); k.quadraticCurveTo(D + 36, froh ? 104 : 94, D + 4, 82); k.closePath(); }, "#d43d56", "#6e1f3a", 3.5); c.beginPath(); c.moveTo(D + 1, 81); c.quadraticCurveTo(D + 30, 91, D + 57, froh ? 72 : 80); strich(c, 3, "#6e1f3a");
  // Hund schaut mit
  for (const s of [-1, 1]) { shape(c, ell(654 + s * 15, 186, 9.5, 10.5), "#fffdf6", "#43203f", 3.5); c.fillStyle = "#2b1230"; c.beginPath(); c.arc(654 + s * 15 + bx * 4, 186 + by * 3, 5.6, 0, TAU); c.fill(); }
}

// ---------- Arm ----------
const SCH = [902, 170];
/** Weiche Linie durch Punkte [x, y, halbe Dicke] */
const kurve = (P, n = 16) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let q = 0; q < n; q++) { const t = q / n; o.push([0, 1, 2].map(m => 0.5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t * t + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t ** 3))); } } o.push(P.at(-1)); return o; };
/** Runde Form entlang der Linie, dick um d; dx, dy verschoben */
const leib = (L, d = 0, dx = 0, dy = 0, f = 1) => c => { for (const [x, y, r] of L) { const q = Math.max(0.5, r * f + d); c.moveTo(x + dx + q, y + dy); c.arc(x + dx, y + dy, q, 0, TAU); } };
const fuell = (c, p, f) => { c.beginPath(); p(c); c.fillStyle = f; c.fill(); };
function gelenke(u) {
  const k = strecke(u), hol = smooth((u - WURF + 0.85) / 0.25) * (1 - smooth((u - WURF + 0.52) / 0.14)), nach = smooth((u - WURF + 0.5) / 0.16) * (1 - smooth((u - WURF - 0.3) / 0.4));
  const E = [mix(985, 1040, k), mix(226, 222, k)], a = mix(-2.7, -0.3, k) - hol * 0.22 + nach * 0.06, l = mix(84, 184, k) - hol * 26 + nach * 8, H = [E[0] + Math.cos(a) * l, E[1] + Math.sin(a) * l];
  return { k, E, H, a, auf: nach, r: a - mix(0, 0.1, k) - hol * 0.25 + nach * 0.2, sc: mix(0.72, 1.18, k) };
}
/** Mittellinie: Schulter, Oberarm, Ellbogen, voller Unterarm, schmales Handgelenk */
const armlinie = j => { const [x, y] = j.E, [hx, hy] = j.H, n = [-Math.sin(j.a), Math.cos(j.a)], p = (q, s, r) => [mix(x, hx, q) + n[0] * s * j.k, mix(y, hy, q) + n[1] * s * j.k, r]; return kurve([[...SCH, 33], [mix(SCH[0], x, 0.55), mix(SCH[1], y, 0.55) - 3, 31], [x, y, 28], p(0.27, 7, 30), p(0.62, 5, 24.5), [hx, hy, 19]]); };
const ballOrt = j => { const x = mix(60, 219, j.auf) * j.sc, y = mix(-4, -12, j.auf) * j.sc; return [j.H[0] + x * Math.cos(j.r) - y * Math.sin(j.r), j.H[1] + x * Math.sin(j.r) + y * Math.cos(j.r)]; };
const hier = (c, j, fn) => { c.save(); c.translate(...j.H); c.rotate(j.r); c.scale(j.sc, j.sc); fn(); c.restore(); };
// Hand, Fläche zu uns; 0,0 = Handgelenk. Handteller, vier Finger und Daumen sind eine einzige Form mit gemeinsamer Kontur.
const flaeche = c => { c.moveTo(-12, -18); c.bezierCurveTo(6, -20, 18, -38, 44, -43); c.bezierCurveTo(72, -46, 86, -24, 87, -2); c.bezierCurveTo(87, 24, 74, 43, 50, 42); c.bezierCurveTo(24, 41, 8, 20, -12, 18); c.closePath(); };
//               Ansatz, Winkel, Länge, Dicke, Schwung
const FINGER = [[62, -28, -0.4, 66, 13.5, -0.12], [70, -9, -0.13, 77, 14, -0.05], [68, 12, 0.13, 71, 13.5, 0.05], [58, 29, 0.4, 56, 12, 0.13]];
const fingerlinie = ([x, y, a, l, r, s], auf) => { const L = l * mix(0.72, 1, auf), w = a * mix(1.25, 1, auf), p = (q, d, k) => [x + Math.cos(w + d) * L * q, y + Math.sin(w + d) * L * q, k]; return kurve([[x, y, r + 1.5], p(0.38, -s * 0.5, r + 0.3), p(0.72, -s * 0.2, r - 0.6), p(1, s * 0.7, r - 3.4)], 10); };
const daumen = auf => kurve([[14, -8, 17], [27, -36, 15], [mix(44, 34, auf), -63, 12.5], [mix(68, 47, auf), mix(-80, -92, auf), 9]], 10);
function hand(c, j, line, lw) {
  hier(c, j, () => {
    const F = FINGER.map(f => fingerlinie(f, j.auf)), T = daumen(j.auf), alle = [T, ...F];
    // Nägel blitzen hinter den Fingerkuppen hervor
    const nagel = (f, d) => { for (const L of alle) { const [x, y, r] = L.at(-1), v = L.at(-4); at(c, x, y, Math.atan2(y - v[1], x - v[0]), 1, () => fuell(c, ell(r * 1.0, 0, r * 0.95 + d, r * 0.74 + d), f)); } }; nagel(line, lw);
    c.beginPath(); flaeche(c); strich(c, lw * 2, line); for (const L of alle) fuell(c, leib(L, lw), line); nagel("#ef5b74", 0);
    for (const L of alle) { const q = L.at(-1); fuell(c, ell(q[0], q[1], q[2] + 2.4), line); }
    fuell(c, flaeche, HAUT[2]); for (const L of alle) fuell(c, leib(L), HAUT[2]);
    // Licht oben, Schatten unten, über alle Teile gleich
    for (const L of alle) inside(c, leib(L), () => { fuell(c, leib(L.slice(9), -1, -1, -4.5), HAUT[3]); fuell(c, leib(L.slice(13), 0, -1, -5.5, 0.28), HAUT[4]); });
    inside(c, flaeche, () => {
      c.beginPath(); c.moveTo(-14, 22); c.bezierCurveTo(10, 24, 26, 46, 54, 45); c.quadraticCurveTo(78, 42, 86, 22); strich(c, 17, HAUT[1]);
      fuell(c, ell(56, -4, 26, 27, 0.2), HAUT[3]); fuell(c, ell(24, -20, 20, 15, -0.9), HAUT[3]); fuell(c, ell(21, -25, 10, 6, -0.9), HAUT[4]);
    });
    c.beginPath(); c.moveTo(44, -35); c.bezierCurveTo(47, -14, 36, 6, 14, 12); c.moveTo(74, -17); c.quadraticCurveTo(60, -3, 45, -7); c.moveTo(75, 14); c.quadraticCurveTo(62, 10, 50, 15); strich(c, 3.6, "rgba(133,66,60,.75)");
    for (const L of F) for (const i of [9, 19]) { const [x, y, r] = L[i], n = L[i + 1], w = Math.atan2(n[1] - y, n[0] - x); at(c, x, y, w, 1, () => { c.beginPath(); c.moveTo(0, -r * 0.5); c.quadraticCurveTo(3, 0, 0, r * 0.5); strich(c, 2.6, "rgba(133,66,60,.7)"); }); }
  });
}
/** ausgefranste Malkante: links davon Farbe, rechts Wirklichkeit */
const malkante = c => { c.moveTo(X0 - 60, Y0); c.lineTo(X1, Y0); const z = [0, 22, 6, 36, 12, 44, 18, 32, 4, 28, 0]; for (let i = 0; i < 44; i++) { const y = mix(Y0, 330, i / 43); c.lineTo(X1 - 14 + z[i % 11] + (i % 2 ? 8 : 0), y); } c.lineTo(X0 - 60, 330); c.closePath(); };
const gemalt = j => j.H[0] < 1150, linie = j => (gemalt(j) ? "#5b2d3a" : INK);
function arm(c, u) {
  const j = gelenke(u), L = armlinie(j);
  // Schlagschatten auf Rahmen und Wand
  if (j.k > 0.05) { c.save(); c.beginPath(); c.rect(X1 - 4, -100, 500, 440); c.clip(); c.translate(-12, 36); c.globalAlpha = 0.4 * j.k; fuell(c, k => { leib(L)(k); }, "#1c1420"); hier(c, j, () => { fuell(c, flaeche, "#1c1420"); for (const L of [daumen(j.auf), ...FINGER.map(f => fingerlinie(f, j.auf))]) fuell(c, leib(L), "#1c1420"); }); c.restore(); }
  // echt: glatte Flächen, feste Kontur
  c.save(); c.beginPath(); c.rect(-200, -400, W + 400, 1200); malkante(c); c.clip("evenodd");
  fuell(c, leib(L, 6), INK); fuell(c, leib(L), HAUT[1]); inside(c, leib(L), () => { fuell(c, leib(L, -1, 0, -9), HAUT[2]); fuell(c, leib(L, 0, 0, -13, 0.62), HAUT[3]); fuell(c, leib(L, 0, 0, -13, 0.2), HAUT[4]); }); c.restore();
  // gemalt: derselbe Arm in weichen Strichen
  inside(c, malkante, () => {
    const r = rng(77); fuell(c, leib(L, 4.5), "#5b2d3a"); fuell(c, leib(L), HAUT[2]); borst = 0.22;
    inside(c, leib(L), () => { for (let i = 0; i < 150; i++) { const q = Math.floor(r(1, L.length - 2)), [x, y, d] = L[q], w = Math.atan2(L[q + 1][1] - L[q - 1][1], L[q + 1][0] - L[q - 1][0]), v = r(-1, 1); zug(c, x - Math.sin(w) * v * d, y + Math.cos(w) * v * d, w + r(-0.1, 0.1), r(30, 50), r(9, 14), ton(HAUT, clamp(0.56 - v * 0.34 + r(-0.05, 0.05), 0.2, 0.92)), 0.04); } }); borst = 1;
    // Ellbogengrübchen
    if (j.k > 0.6) { c.beginPath(); c.moveTo(j.E[0] - 16, j.E[1] + 9); c.quadraticCurveTo(j.E[0] - 2, j.E[1] + 19, j.E[0] + 13, j.E[1] + 10); strich(c, 4, "rgba(133,66,60,.7)"); }
  });
  inside(c, box(X0, Y0, X1 - X0, Y1 - Y0, 0), () => aermel(c, j));   // der Ärmel bleibt ganz im Bild
  // an der Kante fransen die letzten Pinselstriche über der festen Kontur aus
  if (j.k > 0.7) for (const [x, v, l, q] of [[1172, -0.72, 40, 0.88], [1190, -0.3, 46, 0.7], [1178, 0.3, 44, 0.45], [1192, 0.74, 34, 0.24]]) { const n = L.findIndex(o => o[0] > x), o = L[n]; borst = 0.5; if (o) zug(c, x, o[1] + v * o[2], j.a, l, 10, ton(HAUT, q), 0.03); borst = 1; }
}
function reif(c, j) {
  hier(c, j, () => { shape(c, k => { k.moveTo(-20, -23); k.quadraticCurveTo(-12, 0, -20, 24); k.lineTo(-6, 24); k.quadraticCurveTo(2, 0, -6, -23); k.closePath(); }, "#f4bd2c", linie(j), 5); c.beginPath(); c.moveTo(-14, -17); c.quadraticCurveTo(-8, -6, -8, 2); strich(c, 3.5, "#fff0b0"); });
}
/** Puffärmel: sitzt an der Schulternaht, unten vom Bündchen gerafft */
function aermel(c, j) {
  const w = Math.atan2(j.E[1] - SCH[1], j.E[0] - SCH[0]), l = Math.hypot(j.E[0] - SCH[0], j.E[1] - SCH[1]) * 0.6;
  at(c, ...SCH, w, 1, () => {
    const r = k => { k.moveTo(l - 4, -39); for (let i = 0; i < 5; i++) k.quadraticCurveTo(l + 30, -33 + i * 16, l + 13, -24 + i * 16); k.lineTo(l - 6, 40); k.closePath(); }; shape(c, r, "#fff3e0", "#6d4a72", 5.5); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(l + 1, -24 + i * 16); c.lineTo(l + 12, -25 + i * 16); strich(c, 3, "#c9b9d6"); }
    const p = k => { k.moveTo(-42, -13); k.bezierCurveTo(-32, -44, -6, -66, 26, -64); k.bezierCurveTo(56, -62, l + 6, -54, l, -35); k.quadraticCurveTo(l + 7, 0, l - 2, 36); k.bezierCurveTo(l - 4, 58, 36, 66, 6, 58); k.bezierCurveTo(-22, 50, -30, 28, -30, 8); k.bezierCurveTo(-31, 0, -36, -6, -42, -13); k.closePath(); };
    malen(c, p, [-44, -68, l + 8, 68], 110, 40, 13, (x, y, q) => wahl(SENF, clamp(0.72 - (y + 10) / 130 + (q - 0.5) * 0.4, 0, 0.99)), (x, y) => y / 90 * (x > l / 2 ? -1 : 1), 31);
    // Falten laufen von der Naht und vom Bündchen in den Bausch
    for (const [x, y, a, b, e, f] of [[-22, -20, 2, -36, 30, -42], [-28, 2, -4, -10, 22, -12], [-24, 26, 0, 22, 20, 24], [l - 3, -22, l - 22, -30, l - 38, -36], [l, -4, l - 22, -4, l - 40, -8], [l - 1, 14, l - 22, 20, l - 40, 20], [l - 3, 28, l - 20, 40, l - 36, 42]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(a, b, e, f); strich(c, 4.5, "rgba(125,70,16,.72)"); }
    c.beginPath(); c.moveTo(6, 58); c.bezierCurveTo(-22, 50, -30, 28, -30, 8); c.bezierCurveTo(-31, 0, -36, -6, -42, -13); strich(c, 3.5, "rgba(125,70,16,.8)");
    c.beginPath(); c.moveTo(-42, -13); c.bezierCurveTo(-32, -44, -6, -66, 26, -64); c.bezierCurveTo(56, -62, l + 6, -54, l, -35); c.moveTo(l - 2, 36); c.bezierCurveTo(l - 4, 58, 36, 66, 6, 58); strich(c, 6, "#5b2d1c"); c.beginPath(); c.moveTo(l - 3, -37); c.quadraticCurveTo(l + 5, 0, l - 4, 38); strich(c, 13, "#5b2d1c"); strich(c, 7, "#e9576b");
  });
}
/** Ball aus Farbe: nur ein blasses Nachbild in Strichen, ohne feste Kontur */
function malball(c, x, y, r, a, kraft = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= kraft;
  shape(c, ell(0, 0, r), "#dfe3f0", null); { const z = rng(8); for (let i = 0; i < 15; i++) { const w = i / 15 * TAU; zug(c, Math.cos(w) * r, Math.sin(w) * r, w + Math.PI / 2 + z(-0.25, 0.25), r * 0.55, z(4, 8), i % 3 ? "#6f78ab" : "#e8ecf6", -0.2); } }
  inside(c, ell(0, 0, r), () => {
    const z = rng(5); borst = 0.6; for (let i = 0; i < 26; i++) { const w = z(0, TAU), q = z(0, r); zug(c, Math.cos(w) * q, Math.sin(w) * q, w + 1.5, r * 0.7, r * 0.24, wahl(["#fffdf4", "#ece6f0", "#fbf1dc", "#fffdf4"], z())); } borst = 1;
    c.beginPath(); c.arc(-r * 0.25, -r * 0.25, r * 1.12, 0.1, 1.5); strich(c, r * 0.24, "rgba(150,140,200,.45)");
    const f = (X, Y, q, w) => { c.beginPath(); for (let i = 0; i < 5; i++) c[i ? "lineTo" : "moveTo"](X + Math.cos(w + i * TAU / 5) * q, Y + Math.sin(w + i * TAU / 5) * q); c.closePath(); c.fillStyle = "#6a6d9f"; c.fill(); c.lineJoin = "round"; strich(c, 3, "#6a6d9f"); };
    for (let i = 0; i < 5; i++) { const w = i * TAU / 5 - Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(w) * r * 0.3, Math.sin(w) * r * 0.3); c.lineTo(Math.cos(w) * r * 0.8, Math.sin(w) * r * 0.8); strich(c, 3.4, "#6a6d9f"); f(Math.cos(w) * r * 0.98, Math.sin(w) * r * 0.98, r * 0.3, w + Math.PI); }
    f(0, 0, r * 0.34, -Math.PI / 2); zug(c, -r * 0.04, -r * 0.1, -0.5, r * 0.3, r * 0.09, "#a9acd0");
  });
  c.restore();
}

// ---------- Kleine Bilder ----------
function rahmen(b, x, y, w, h, malt) {
  b.fillStyle = "rgba(2,20,30,.42)"; b.fillRect(x - 22, y - 8, w + 32, h + 40);
  shape(b, box(x - 19, y - 19, w + 38, h + 38, 5), GOLD[1], INK, 5.5); b.fillStyle = GOLD[2]; b.fillRect(x - 15, y - 15, w + 30, 10); b.fillRect(x - 15, y - 15, 10, h + 30); b.fillStyle = GOLD[3]; b.fillRect(x - 15, y - 15, w + 30, 3.5);
  inside(b, box(x, y, w, h, 0), () => { b.save(); b.translate(x, y); malt(); b.restore(); }); b.beginPath(); b.rect(x, y, w, h); strich(b, 5, INK);
  for (const X of [x - 9, x + w + 9]) for (const Y of [y - 9, y + h + 9]) shape(b, ell(X, Y, 14), GOLD[2], INK, 4.5), shape(b, ell(X - 2, Y - 2, 5), GOLD[3], null);
}
const guck = (b, x, y, r, bx, by) => { shape(b, ell(x, y, r, r * 1.1), "#fffdf2", INK, 3); b.fillStyle = INK; b.beginPath(); b.arc(x + bx * r * 0.45, y + by * r * 0.45, r * 0.52, 0, TAU); b.fill(); };
function general(b) { // 190 x 250: steht auf dem Pferderücken, Hand über den Augen
  malen(b, box(0, 0, 190, 250, 0), [0, 0, 190, 250], 130, 46, 15, (x, y, r) => (y > 196 ? wahl(["#7d9a4a", "#93ad55", "#6a8443"], r) : wahl(["#f0b97e", "#f7cf93", "#eaa273", "#fbe0ae"], r)), () => 0.05, 41);
  const braun = "#8c4a34", lw = 5;
  b.beginPath(); b.moveTo(18, 172); b.bezierCurveTo(-4, 180, 10, 214, 2, 230); strich(b, 16, INK); strich(b, 8, "#3d1f2c");
  for (const x of [32, 52, 98, 116]) shape(b, box(x, 186, 13, 54, 4), x === 52 || x === 98 ? "#6d3528" : braun, INK, lw);
  shape(b, k => { k.moveTo(18, 172); k.bezierCurveTo(28, 150, 100, 158, 116, 152); k.lineTo(134, 104); k.bezierCurveTo(144, 90, 158, 94, 164, 104); k.lineTo(184, 126); k.bezierCurveTo(186, 140, 172, 144, 164, 138); k.lineTo(150, 136); k.bezierCurveTo(148, 168, 142, 204, 116, 204); k.lineTo(36, 204); k.bezierCurveTo(16, 204, 12, 184, 18, 172); k.closePath(); }, braun, INK, lw);
  b.beginPath(); b.moveTo(138, 98); b.quadraticCurveTo(120, 126, 116, 152); strich(b, 15, INK); strich(b, 8, "#3d1f2c"); shape(b, poly([[140, 98], [142, 80], [152, 94]]), braun, INK, 4); guck(b, 156, 111, 8, 1, 0.1); b.fillStyle = INK; b.beginPath(); b.arc(178, 130, 2.4, 0, TAU); b.fill();
  shape(b, box(50, 152, 50, 22, 5), "#d8453f", INK, lw); b.fillStyle = "#ffd766"; b.fillRect(53, 167, 44, 4);
  for (const x of [58, 80]) { shape(b, box(x, 112, 14, 44, 3), "#fff2da", INK, lw); shape(b, box(x - 1, 134, 20, 20, 4), "#2a1b36", INK, 4); }
  shape(b, k => { k.moveTo(54, 66); k.lineTo(98, 66); k.lineTo(102, 120); k.lineTo(50, 120); k.closePath(); }, "#33589c", INK, lw); b.beginPath(); b.moveTo(58, 72); b.lineTo(96, 112); strich(b, 8, "#ffd766"); for (const x of [52, 100]) shape(b, ell(x, 70, 12, 7), "#ffd766", INK, 4);
  b.beginPath(); b.moveTo(52, 76); b.lineTo(34, 96); b.lineTo(52, 108); strich(b, 19, INK); strich(b, 10, "#33589c");
  shape(b, ell(78, 46, 21, 20), "#e9b48a", INK, lw); guck(b, 74, 44, 5.5, 1, 0.3); guck(b, 89, 44, 5.5, 1, 0.3); b.beginPath(); b.moveTo(66, 57); b.quadraticCurveTo(82, 48, 98, 57); strich(b, 8, "#f6f0f2"); 
  shape(b, k => { k.moveTo(44, 32); k.bezierCurveTo(54, 2, 100, 0, 114, 30); k.quadraticCurveTo(80, 22, 44, 32); k.closePath(); }, "#2b2f58", INK, lw); shape(b, ell(78, 16, 6), "#e9576b", INK, 3.5);
  b.beginPath(); b.moveTo(102, 76); b.lineTo(126, 60); b.lineTo(104, 36); strich(b, 19, INK); strich(b, 10, "#33589c"); at(b, 100, 34, -0.12, 1, () => shape(b, box(-14, -5, 28, 10, 5), "#fff2da", INK, 4));
}
function schiff(b, x, y, d, f) {
  at(b, x, y, 0, 1, () => {
    b.scale(d, 1); for (const [m, h] of [[-26, 92], [20, 78]]) { b.beginPath(); b.moveTo(m, -18); b.lineTo(m, -18 - h); strich(b, 9, INK); strich(b, 4, "#a8693c"); for (const [q, w] of [[0.36, 21], [0.78, 15]]) shape(b, k => { const Y = -18 - h * q; k.moveTo(m - w, Y - 14); k.lineTo(m + w, Y - 14); k.quadraticCurveTo(m + w + 5, Y, m + w, Y + 13); k.lineTo(m - w, Y + 13); k.quadraticCurveTo(m - w + 6, Y, m - w, Y - 14); k.closePath(); }, "#fff0d4", INK, 4); shape(b, poly([[m, -20 - h], [m - 18, -14 - h], [m, -7 - h]]), f, INK, 3.5); }
    shape(b, k => { k.moveTo(-60, -30); k.lineTo(-42, -20); k.lineTo(44, -20); k.lineTo(64, -28); k.quadraticCurveTo(56, 12, 38, 16); k.lineTo(-44, 16); k.quadraticCurveTo(-60, 0, -60, -30); k.closePath(); }, "#9a5030", INK, 5); b.fillStyle = f; b.fillRect(-52, -10, 106, 6); for (const q of [-34, -10, 14, 36]) shape(b, box(q - 5, 0, 10, 9, 2), "#2a1b36", null);
  });
}
function seeschlacht(b) { // 262 x 150: alle Matrosen hängen an der Reling und schauen zu
  malen(b, box(0, 0, 262, 150, 0), [0, 0, 262, 150], 130, 50, 13, (x, y, r) => (y > 108 ? wahl(["#2f6f93", "#3d86a6", "#57a3b5"], r) : wahl(["#f3cfae", "#f7dfc0", "#e6b7a6", "#d9a9b4"], r)), () => 0.04, 51);
  schiff(b, 74, 118, 1, "#e9576b"); schiff(b, 194, 122, -1, "#4b78c8");
  for (const [x, y, f, hut] of [[42, 88, "#e9b98f", 0], [62, 88, "#8d5a3b", 1], [86, 88, "#f3d2b3", 0], [106, 88, "#c98b5e", 1], [166, 92, "#8d5a3b", 1], [186, 92, "#f3d2b3", 0], [208, 92, "#c98b5e", 1]]) { shape(b, ell(x, y, 9), f, INK, 3.5); b.fillStyle = INK; for (const d of [-5, 1]) { b.beginPath(); b.arc(x + d - (x > 130 ? 1 : -1), y + 2, 1.9, 0, TAU); b.fill(); } shape(b, k => { k.arc(x, y - 3, 9, Math.PI, 0); k.closePath(); }, hut ? "#fff2da" : "#33589c", INK, 3); }
  b.lineCap = "butt"; b.beginPath(); b.moveTo(112, 92); b.lineTo(133, 104); strich(b, 11, INK); strich(b, 5, "#ffd766"); b.lineCap = "round";
  b.fillStyle = "rgba(255,255,255,.7)"; for (const [x, y, w] of [[74, 135, 58], [194, 139, 56], [134, 145, 30], [20, 144, 20]]) { b.beginPath(); b.ellipse(x, y, w, 2.6, 0, 0, TAU); b.fill(); }
  for (const x of [118, 138]) shape(b, ell(x, 52 + (x - 118) * 0.3, 6), "#2a1b36", INK, 3); // Kugeln warten in der Luft
}
function stillleben(b) { // 134 x 122
  malen(b, box(0, 0, 134, 122, 0), [0, 0, 134, 122], 70, 40, 13, (x, y, r) => (y > 82 ? wahl(["#a54a4f", "#c05c58", "#8d3b49"], r) : wahl(["#4d3c6e", "#5d4a80", "#423262"], r)), () => 0.05, 61);
  shape(b, ell(66, 100, 58, 13), "#e7eef2", INK, 5); b.beginPath(); b.ellipse(66, 98, 44, 7, 0, 0, TAU); b.fillStyle = "#b7cbd8"; b.fill();
  for (const [x, y] of [[98, 60], [112, 64], [90, 72], [104, 75], [117, 78], [97, 87], [109, 90]]) shape(b, ell(x, y, 9), "#8f58b0", INK, 3.5); guck(b, 98, 72, 5, -1, -0.5); guck(b, 110, 72, 5, -1, -0.5);
  shape(b, ell(28, 78, 21, 19), "#e2483f", INK, 5); b.beginPath(); b.moveTo(28, 60); b.quadraticCurveTo(29, 52, 34, 49); strich(b, 4.5, INK); shape(b, ell(42, 51, 9, 4.5, -0.3), "#79b84e", INK, 3); guck(b, 20, 74, 6.5, -1, -0.6); guck(b, 35, 74, 6.5, -1, -0.6); b.beginPath(); b.ellipse(27, 87, 4, 3.5, 0, 0, TAU); b.fillStyle = INK; b.fill();
  shape(b, k => { k.moveTo(66, 30); k.bezierCurveTo(80, 32, 78, 52, 86, 64); k.bezierCurveTo(98, 88, 84, 100, 67, 100); k.bezierCurveTo(48, 100, 38, 86, 48, 64); k.bezierCurveTo(56, 50, 52, 32, 66, 30); k.closePath(); }, "#cfd257", INK, 5); b.beginPath(); b.moveTo(66, 31); b.lineTo(70, 19); strich(b, 5, INK); b.beginPath(); b.ellipse(57, 78, 5, 10, 0.3, 0, TAU); b.fillStyle = "#eef08e"; b.fill();
  for (const x of [59, 76]) { b.beginPath(); b.arc(x, 66, 5.5, 0.2, Math.PI - 0.2); strich(b, 3.5, INK); } shape(b, ell(68, 80, 3.5, 4), "#7a3a3a", INK, 2.5);
}
function katzenbild(b, x, y) { // Herzogin Katze im Oval
  b.fillStyle = "rgba(2,20,30,.42)"; b.beginPath(); b.ellipse(x - 6, y + 16, 66, 80, 0, 0, TAU); b.fill(); shape(b, ell(x, y, 64, 78), GOLD[1], INK, 5.5); b.beginPath(); b.ellipse(x, y, 57, 71, 0, 0, TAU); strich(b, 6, GOLD[2]); b.beginPath(); b.ellipse(x, y, 59, 73, 0, 3.4, 5.6); strich(b, 4, GOLD[3]);
  inside(b, ell(x, y, 50, 64), () => { b.save(); b.translate(x, y); malen(b, box(-52, -66, 104, 132, 0), [-52, -66, 52, 66], 60, 34, 12, (a, c, r) => wahl(["#c9686f", "#d98480", "#b85567"], r), (a, c) => 1, 71);
    shape(b, k => { k.moveTo(-46, 70); k.quadraticCurveTo(-34, 26, 0, 26); k.quadraticCurveTo(34, 26, 46, 70); }, "#45579b", INK, 5); for (let i = -4; i <= 4; i++) shape(b, ell(i * 9.5, 27 - Math.abs(i) * 1.6, 8, 11, i * 0.12), "#fffaf0", INK, 3.5);
    for (const s of [-1, 1]) shape(b, poly([[s * 10, -28], [s * 28, -48], [s * 30, -12]]), "#8b8fa8", INK, 5); shape(b, ell(0, -8, 31, 27), "#a3a8c0", INK, 5); guck(b, -9, -12, 9, 1, 0.6); guck(b, 14, -12, 9, 1, 0.6); shape(b, poly([[1, 1], [9, 1], [5, 6]]), "#e9576b", INK, 2.5); b.beginPath(); b.moveTo(5, 6); b.lineTo(5, 10); strich(b, 3, INK); b.beginPath(); b.ellipse(5, 12, 4, 3, 0, 0, TAU); b.fillStyle = INK; b.fill(); b.restore(); });
  b.beginPath(); b.ellipse(x, y, 50, 64, 0, 0, TAU); strich(b, 5, INK);
}

// ---------- Kordeln und Nachtwächter ----------
function kordel(b, xs) {
  const F = 354; for (let i = 1; i < xs.length; i++) { const p = () => { b.beginPath(); b.moveTo(xs[i - 1], F - 82); b.quadraticCurveTo((xs[i] + xs[i - 1]) / 2, F - 14, xs[i], F - 82); }; p(); strich(b, 20, INK); p(); strich(b, 11, "#c92d3c"); b.save(); b.translate(0, -3); p(); strich(b, 3.5, "#ff7f78"); b.restore(); }
  for (const x of xs) { b.fillStyle = "rgba(40,20,40,.3)"; b.beginPath(); b.ellipse(x, F + 5, 34, 6, 0, 0, TAU); b.fill(); shape(b, ell(x, F, 24, 7.5), "#c98a1f", INK, 5); shape(b, box(x - 6, F - 88, 12, 88, 3), "#f1b935", INK, 5); b.fillStyle = "#fff0b0"; b.fillRect(x - 3, F - 80, 3, 74); shape(b, ell(x, F - 94, 11), "#ffd45c", INK, 5); }
}
function walross(c, x, y, t) {
  const a = Math.sin(t * 1.9), e = Math.max(0, a);
  at(c, x, y, 0, 1, () => {
    K.schatten(c, 0, 74, 0.32, 4);
    for (const s of [-1, 1]) shape(c, poly([[s * 30, -46], [s * 40, -46], [s * 50, 0], [s * 38, 0]]), "#a8693c", INK, 5); shape(c, box(-48, -54, 96, 14, 6), "#d48a4a", INK, 5);
    // Schuhe und Leib in Uniform
    const leib = k => { k.moveTo(-54, -50); k.bezierCurveTo(-80 - e * 5, -108, -56, -160, -30, -164); k.lineTo(34, -164); k.bezierCurveTo(60, -158, 82 + e * 5, -108, 56, -50); k.quadraticCurveTo(0, -36, -54, -50); k.closePath(); };
    shape(c, leib, "#3b4f9a", INK, 6); inside(c, leib, () => { c.fillStyle = "#2a3773"; c.beginPath(); c.ellipse(-62, -90, 38, 90, 0.1, 0, TAU); c.fill(); c.fillStyle = "#6f86d2"; c.beginPath(); c.ellipse(56, -126, 12, 34, 0.35, 0, TAU); c.fill(); }); c.beginPath(); c.moveTo(4, -120); c.lineTo(4, -46); strich(c, 4, INK); for (const d of [-100, -72]) shape(c, ell(16, d, 5), "#ffd45c", INK, 3.5);
    for (const s of [-1, 1]) shape(c, ell(s * 32, -30, 27, 13, s * 0.35), "#96685f", INK, 5);
    // Kopf, auf die Brust gesunken
    at(c, 0, -168 + a * 3, 0.1 + a * 0.02, 1, () => {
      shape(c, ell(0, 0, 48, 42), "#a8736a", INK, 6); inside(c, ell(0, 0, 45, 39), () => { c.fillStyle = "#cfa08c"; c.beginPath(); c.ellipse(16, -16, 28, 20, 0.2, 0, TAU); c.fill(); });
      for (const s of [-1, 1]) { if (s > 0 && wach(phase(t))) guck(c, 22, -7, 10, 1, -0.3); else { c.beginPath(); c.arc(s * 20 + 2, -6, 9, 0.25, Math.PI - 0.25); strich(c, 5, INK); } shape(c, k => { k.moveTo(s * 9, 26); k.lineTo(s * 21, 25); k.quadraticCurveTo(s * 20, 54, s * 12, 62); k.quadraticCurveTo(s * 7, 44, s * 9, 26); k.closePath(); }, "#fffbe8", INK, 4.5); }
      for (const s of [-1, 1]) shape(c, ell(s * 19, 18, 24, 16, s * 0.12), "#f6dcc4", INK, 5); c.fillStyle = INK; for (const s of [-1, 1]) for (const [dx, dy] of [[14, 13], [24, 13], [19, 21]]) { c.beginPath(); c.arc(s * dx, dy, 2, 0, TAU); c.fill(); } shape(c, ell(0, 5, 13, 9), "#5b2f3a", INK, 4);
      shape(c, k => { k.moveTo(-40, -26); k.bezierCurveTo(-46, -62, 38, -72, 44, -30); k.closePath(); }, "#3b4f9a", INK, 5.5); shape(c, k => { k.moveTo(-36, -26); k.quadraticCurveTo(10, -44, 58, -24); k.quadraticCurveTo(20, -14, -36, -26); k.closePath(); }, "#232c5c", INK, 5); shape(c, K.star(4, -47, 4.5, 10), "#ffd45c", INK, 3.5);
      // Schnarchblase
      const q = 8 + 11 * (a + 1) / 2; shape(c, ell(13 + q * 0.8, 8 + q * 0.5, q), "rgba(215,242,255,.75)", INK, 4); c.fillStyle = "#fff"; c.beginPath(); c.arc(13 + q * 0.55, 8 + q * 0.2, q * 0.22, 0, TAU); c.fill();
    });
    // Flosse mit Taschenlampe, die auf den Boden leuchtet
    c.beginPath(); c.moveTo(119, -81); c.lineTo(262, 30); c.quadraticCurveTo(190, 58, 122, 30); c.lineTo(104, -47); c.closePath(); c.fillStyle = lin(c, -80, 40, [[0, "rgba(255,240,170,.85)"], [1, "rgba(255,232,140,.12)"]]); c.fill(); c.fillStyle = "rgba(255,240,165,.6)"; c.beginPath(); c.ellipse(192, 32, 72, 17, 0, 0, TAU); c.fill();
    at(c, 62, -86, 0.42, 1, () => { shape(c, box(-6, -11, 40, 22, 5), "#d8453f", INK, 5); shape(c, poly([[34, -13], [54, -19], [54, 19], [34, 13]]), "#ffd45c", INK, 5); }); c.beginPath(); c.moveTo(54, -132); c.quadraticCurveTo(82, -108, 70, -84); strich(c, 33, INK); strich(c, 22, "#3b4f9a"); shape(c, ell(70, -80, 17, 13, 0.6), "#b07f70", INK, 5);
  });
  // Zzz
  if (!wach(phase(t))) for (let i = 0; i < 3; i++) { const k = ((t * 0.28 + i / 3) % 1), s = 9 + k * 13, X = x + 66 + k * 46, Y = y - 208 - k * 66; c.save(); c.globalAlpha *= Math.sin(k * Math.PI); c.beginPath(); c.moveTo(X - s, Y - s); c.lineTo(X + s, Y - s); c.lineTo(X - s, Y + s); c.lineTo(X + s, Y + s); strich(c, 13, INK); strich(c, 6, "#e9f6ff"); c.restore(); }
}

// ---------- Flugspuren ----------
const punkt = (L, d) => { let i = 1; while (i < L.length - 1 && L[i][2] < d) i++; const a = L[i - 1], b = L[i], k = clamp((d - a[2]) / (b[2] - a[2] || 1), 0, 1); return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; };
/** Strichbahn, die nach hinten schmaler und blasser ausläuft */
function bahn(c, pts, k0, k1, farbe, w, strichl, luecke) {
  if (k1 <= k0) return; const L = []; let l = 0; for (let i = 0; i <= 90; i++) { const q = bez(mix(k0, k1, i / 90), ...pts); if (i) l += Math.hypot(q[0] - L[i - 1][0], q[1] - L[i - 1][1]); L.push([...q, l]); }
  c.save(); c.lineCap = "round";
  for (let e = l; e > 0; e -= strichl + luecke) { const a = Math.max(0, e - strichl), k = e / l, b = w * mix(0.42, 1, k); c.globalAlpha = mix(0.75, 1, smooth(k * 1.6)); const p = () => { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(...punkt(L, mix(a, e, i / 6))); }; p(); strich(c, b + 6.5, INK); p(); strich(c, b, farbe); }
  c.restore();
}
/** Zeichnet nur dort, wo auf der Leinwand Himmel ist: hinter Haar, Hals, Kragen, Kleid und Hund */
function hinterDame(c, fn) {
  c.save(); c.beginPath(); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip();
  for (const f of [knoten, gesicht, hals, kleid, kragen, k => k.ellipse(652, 194, 58, 54, 0, 0, TAU)]) { c.beginPath(); c.rect(X0 - 50, Y0 - 50, 800, 600); f(c); c.clip("evenodd"); }
  fn(); c.restore();
}
/** Farbspur: der Ball zieht hinter dem Kopf der Dame vorbei, die Striche fransen aus und enden am Ärmel */
const WEG = kurve([[640, 40, 20], [712, 92, 29], [800, 84, 32], [894, 28, 32], [956, 32, 27], [984, 78, 20], [972, 128, 11]], 30);
function farbspur(c, k) {
  if (k <= 0) return; const n = WEG.length, r = rng(19);
  hinterDame(c, () => {
    for (let i = 0; i < 54; i++) { // einzelne Borstenzüge, jeder setzt an, wird breit und läuft aus
      const a = r(0, 0.74), l = r(0.16, 0.34), v = r(-1, 1), w = r(4, 10), f = ["#2aa9ae", "#3cc4bd", "#7fe3d6", "#2f8fa6", "#b7f2e6"][i % 5], e = Math.min(k, a + l, 1); if (e <= a) continue;
      c.fillStyle = f; c.globalAlpha = 0.85; for (let q = Math.floor(a * n); q < e * n - 1; q++) { const [x, y, d] = WEG[q], [X, Y] = WEG[q + 1], h = Math.hypot(X - x, Y - y) || 1, s = clamp((q / n - a) / l, 0, 1); c.beginPath(); c.arc(x - (Y - y) / h * d * v, y + (X - x) / h * d * v, Math.max(0.5, w * 0.5 * Math.sin(Math.PI * Math.min(1, 0.2 + s * 0.8))), 0, TAU); c.fill(); }
    }
    c.globalAlpha = 1; // Tropfen, die sich lösen und hinunterlaufen
    for (const [x, y, l, q, d] of [[928, 60, 20, 5, 0.6], [968, 66, 32, 5.5, 0.72], [1010, 60, 0, 6, 0.8], [1026, 88, 0, 4, 0.84], [722, 118, 14, 5, 0.2], [624, 84, 24, 5, 0.05], [690, 44, 0, 4.5, 0.12]]) if (k > d) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + l); strich(c, q * 1.1, "#3cc4bd"); fuell(c, ell(x, y + l, q, q * 1.2), "#3cc4bd"); fuell(c, ell(x - 1.5, y + l - 2, q * 0.35), "#d9fff6"); }
  });
}
/** Alle Bilder folgen dem Ball mit den Augen: [x, y, r] im Saal */
const AUGEN = [[284, -49, 8], [202, -116, 5.5], [217, -116, 5.5], [423, -90, 9], [446, -90, 9], [1704, 52, 5], [1716, 52, 5], [1626, 54, 6.5], [1641, 54, 6.5]];
function blicke(c, b) { for (const [x, y, r] of AUGEN) { const d = Math.hypot(b.x - x, b.y - y) || 1; guck(c, x, y, r, (b.x - x) / d, (b.y - y) / d); } }
/** Wurfbahn: ab dem Ball, rechts an den Kordeln vorbei und unter der Latte hinein */
const LOS = ballOrt(gelenke(WURF + 0.02)), RAUS = [LOS, [1576, 50], [1556, 462], [1722, 546]];

function lage(t) {
  const u = phase(t), j = gelenke(u), H = ballOrt(j); let b, alpha = 1, r = 24;
  if (u < REIN) b = bez(u / REIN, ...IN); else if (u < GRIFF - 0.1) { b = H; alpha = 0; } else if (u < WURF + 0.02) { b = H; r = BR; }
  else if (u < AN) { const k = clamp((u - WURF - 0.02) / (AN - WURF - 0.02), 0, 1); b = bez(k, ...RAUS); r = mix(BR, 24, k); } else { const k = smooth((u - AN - 0.25) / (P - AN - 0.25)); b = [mix(1704, 398, k), mix(548, 520, k) - Math.abs(Math.sin(k * 7)) * 130 * (1 - k)]; }
  const lauf = smooth((u - 2.5) / 1.6), heim = smooth((u - 4.9) / 1);
  return { p: [{ x: 336, dir: 1, kick: u < 0.35 || u > P - 0.05 ? 0.8 : 0, mood: u > 1 && u < 4.6 ? "happy" : "" }, { x: mix(mix(1240, 1450, lauf), 1240, heim), h: 0, dir: u > 2.45 && u < 4.4 ? 1 : -1, mood: u > 2.45 && u < 4.4 ? "angry" : "" }], b: { x: b[0], y: b[1], r, alpha, a: u > GRIFF - 0.1 && u < WURF ? 0.3 : u * 4 } };
}

export default {
  name: "Dame im Goldrahmen", satz: "Die Dame im Gemälde fängt hohe Bälle und wirft sie dorthin, wohin sie schaut.",
  zeit: 3.7,
  arena: {
    bg(b, R) {
      b.lineJoin = b.lineCap = "round"; saal(b, R);
      rahmen(b, 128, -160, 190, 250, () => general(b)); katzenbild(b, 432, -78);
      rahmen(b, 1300, -170, 262, 150, () => seeschlacht(b)); rahmen(b, 1608, -20, 130, 122, () => { b.translate(-2, 0); stillleben(b); });
      b.fillStyle = "rgba(2,20,30,.5)"; b.beginPath(); box(X0 - 78, Y0 - 20, X1 - X0 + 132, Y1 - Y0 + 100, 14)(b); b.fill();
      gemaelde(b); goldrahmen(b); mondbahnen(b); parkett(b, R); kordel(b, [366, 512]); kordel(b, [1296, 1446]);
    },
    mid(c, s) {
      const t = s.t, u = phase(t); c.save(); c.lineJoin = c.lineCap = "round";
      const hin = wach(u) ? [0, -0.5] : u < REIN ? [-1, 0.2] : u < WURF + 1.1 ? [mix(-0.9, 1, smooth((u - REIN) / 0.7)), 0.55] : [mix(1, -1, smooth((u - WURF - 1.1) / 0.4)), 0.4];
      miene(c, t, u, ...hin); blicke(c, lage(t).b); walross(c, 222, 362, t);
      // Staub im Mondlicht
      for (let i = 0; i < 26; i++) { const [a, b] = K.streu(i + 3), y = -190 + ((b * 520 + t * 7) % 520), x = (i % 2 ? 330 : 1470) + a * 190 - (y + 190) * 0.48 + Math.sin(t * 0.7 + i) * 8; c.fillStyle = `rgba(232,244,255,${0.3 + 0.3 * Math.sin(t + i * 2)})`; c.beginPath(); c.arc(x, y, 2 + a * 1.6, 0, TAU); c.fill(); }
      c.restore();
    },
  },
  lage,
  hinten(c, s) {
    const u = phase(s.t), weg = 1 - smooth((u - WURF - 0.1) / 0.4);
    // herein: helle Spur vom Schuss bis in die Leinwand
    if (u > 0.1 && weg > 0) { c.save(); c.globalAlpha *= weg; if (u > REIN) { farbspur(c, smooth((u - REIN) / 0.95)); malball(c, IN[2][0], IN[2][1], MR, 0.2, 0.86); } c.restore(); if (weg > 0.5) bahn(c, IN, 0.04, Math.min(0.88, u / REIN - 0.04), "#f4fbff", 7.5, 21, 19); }
    const j = gelenke(u), fest = u > GRIFF - 0.1;
    // hinaus: goldene Bahn, beginnt am Ballrand und führt ins Tor
    if (u > GRIFF && u < AN) { const k = smooth((u - GRIFF) / 0.4); glow(c, 1712, 530, 130, "255,214,80", 0.6 * k, 0.9); bahn(c, u < WURF ? [[s.b.x, s.b.y], ...RAUS.slice(1)] : RAUS, 0.2, 0.2 + 0.69 * k, "#ffd23f", 10.5, 27, 19); }
    if (fest && u < AN) { glow(c, s.b.x, s.b.y, s.b.r * 3.1, "255,246,205", 0.85, 0.9); }
    arm(c, u); hand(c, j, linie(j), 5.5); reif(c, j);
    if (!fest && j.k > 0) { const [x, y] = ballOrt(j); malball(c, x, y, mix(MR, BR - 4, j.k), 0.3); }
    if (j.auf > 0.3 && u < WURF + 0.3) hier(c, j, () => { for (const [y, a, b] of [[-58, 139, 159], [-14, 0, 0], [36, 143, 161]]) if (b) for (const [w, f] of [[11, INK], [5, "#fffdf0"]]) { c.beginPath(); c.moveTo(a, y); c.lineTo(b, y + (y < 0 ? -4 : 3)); strich(c, w, f); } });
  },
  vorn(c, s) {
    const u = phase(s.t), B = s.b, N = s.p?.[1]; if (!B || !N) return;
    if (u > GRIFF - 0.1 && u < AN) { // der echte Ball: klare Kontur, weißer Rand
      const r = B.r || BR; c.beginPath(); c.arc(B.x, B.y, r + 7, 0, TAU); strich(c, 5, INK); c.beginPath(); c.arc(B.x, B.y, r + 2.5, 0, TAU); strich(c, 6, "#fffdf4");
    }
    if (u > 2.6 && u < 4.1) { // sie rennt los
      for (const q of [5, 0]) for (let i = 0; i < 5; i++) { const k = (s.t * 2 + i / 5) % 1; c.fillStyle = q ? INK : "#fff4d6"; c.beginPath(); c.arc(N.x - 52 - k * 66, G + 6 - k * 18 - (i % 2) * 9, 6 + 14 * Math.sin(k * Math.PI) + q, 0, TAU); c.fill(); }
      for (const [dy, l] of [[-92, 62], [-58, 84], [-24, 58]]) { c.beginPath(); c.moveTo(N.x - 74, G + dy); c.lineTo(N.x - 74 - l, G + dy); strich(c, 13, INK); strich(c, 6, "#fffdf0"); }
    }
  },
  ganzvorn(c, s) { // Pfeilspitze im Tor, vor dem Netz
    const u = phase(s.t); if (u < GRIFF + 0.36 || u > AN) return; const e = bez(0.945, ...RAUS), v = bez(0.88, ...RAUS);
    at(c, ...e, Math.atan2(e[1] - v[1], e[0] - v[0]), 1, () => shape(c, poly([[40, 0], [-15, -20], [-15, 20]]), "#ffd23f", INK, 6));
  },
};
