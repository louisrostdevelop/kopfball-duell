// Aufzug mit Macken: Grandhotel-Kabine in Bordeaux und Messing. Abwärts wird alles fast schwerelos, aufwärts klebt alles am Teppich.
// Hinten steht die Schiebetür offen, die Stockwerke sausen vorbei; angeschnallt ist nur der Liftboy, ein Faultier.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, at3, box, clamp, ell, glow, inside, layer, blit, lin, linX, mix, poly, rng, schatten, shape, smooth, strich } = K;
const BOR = "#96233f", BORD = "#5f1433", BORH = "#c54a58", ME = "#eab14a", MEH = "#ffe598", MED = "#a9642c", CR = "#f8e8c6", AMB = "255,190,80", PET = "#2f6f80", HALT = 92;   // PET: Kontur für alles draußen, HALT: Fußboden der Schafetage im Standbild

// ---------- Fahrplan: runter, Halt, hoch ----------
const P = 9.4, ZEIT = 2, uhr = t => ((t % P) + P) % P;
/** Fahrt: 1 abwärts, -1 aufwärts */
const fahrt = t => { const u = uhr(t); return u < 0.5 ? smooth(u / 0.5) : u < 4.3 ? 1 : u < 5.1 ? 1 - 2 * smooth((u - 4.3) / 0.8) : u < 8.9 ? -1 : -1 + smooth((u - 8.9) / 0.5); };
const weg = t => { const u = uhr(t); if (u > 0.5 && u < 4.3) return u - 0.25; if (u > 5.1 && u < 8.9) return 4.05 - (u - 5.1); let a = u < 0.5 ? 0 : u < 5.1 ? 4.05 : 0.25, v = u < 0.5 ? 0 : u < 5.1 ? 4.3 : 8.9; const n = 12, h = (u - v) / n; for (let i = 0; i < n; i++) a += fahrt(v + (i + 0.5) * h) * h; return a; };
const leicht = t => smooth(Math.max(0, fahrt(t))), schwer = t => smooth(Math.max(0, -fahrt(t)));

// ---------- Kabine ----------
const TL = 430, TR = W - 430, TO = -196;           // Türöffnung
const messing = (b, x0, x1) => linX(b, x0, x1, [[0, MED], [0.25, MEH], [0.5, ME], [0.8, ME], [1, MED]]);
const messingQ = (b, y0, y1) => lin(b, y0, y1, [[0, MEH], [0.4, ME], [1, MED]]);
function polster(b, x0, x1, y0, y1) {
  inside(b, box(x0, y0, x1 - x0, y1 - y0, 0), () => {
    b.fillStyle = lin(b, y0, y1, [[0, "#b8364a"], [0.45, BOR], [1, "#701a39"]]); b.fillRect(x0, y0, x1 - x0, y1 - y0);
    const dx = 62, dy = 74, i0 = Math.floor((x0 - M) / dx) - 1, i1 = Math.ceil((x1 - M) / dx) + 1;
    for (let j = -1; j < (y1 - y0) / dy * 2 + 1; j++) for (let i = i0; i <= i1; i++) {   // jedes Kissen: Licht oben, Schatten unten
      if ((i + j) & 1) continue; const x = M + i * dx, y = y0 + j * dy / 2;
      b.fillStyle = "rgba(70,8,42,.34)"; b.beginPath(); b.moveTo(x - dx, y); b.quadraticCurveTo(x, y + 14, x + dx, y); b.lineTo(x, y + dy / 2); b.fill();
      b.fillStyle = "rgba(255,138,118,.30)"; b.beginPath(); b.ellipse(x, y - 11, 24, 10, 0, 0, TAU); b.fill();
    }
    b.beginPath(); for (let i = i0 - 16; i <= i1 + 16; i++) { const x = M + (i * 2 + 1) * dx, h = y1 - y0 + 20, w = h / (dy / 2) * dx; b.moveTo(x, y0); b.lineTo(x + w, y0 + h); b.moveTo(x, y0); b.lineTo(x - w, y0 + h); } strich(b, 5, "#561030");
    for (let j = -1; j < (y1 - y0) / dy * 2 + 2; j++) for (let i = i0; i <= i1; i++) if ((i + j) & 1) { const x = M + i * dx, y = y0 + j * dy / 2; b.fillStyle = "#4a0d2b"; b.beginPath(); b.arc(x, y + 1, 7.5, 0, TAU); b.fill(); b.fillStyle = ME; b.beginPath(); b.arc(x, y, 5, 0, TAU); b.fill(); b.fillStyle = MEH; b.beginPath(); b.arc(x - 1.5, y - 1.5, 2, 0, TAU); b.fill(); }
  });
}
function spiegel(b, x) {
  shape(b, box(x - 42, -196, 84, 296, 40), messing(b, x - 42, x + 42), INK, 5);
  const p = box(x - 30, -184, 60, 272, 30); shape(b, p, lin(b, -184, 88, [[0, "#ffe9b8"], [0.45, "#e2b6a4"], [1, "#9a6378"]]), INK, 4);
  inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.5)"; for (const [y, h] of [[-60, 46], [4, 16]]) { b.beginPath(); b.moveTo(x - 32, y); b.lineTo(x + 32, y - 60); b.lineTo(x + 32, y - 60 + h); b.lineTo(x - 32, y + h); b.fill(); } });
}
function kabine(b, R) {
  b.fillStyle = BORD; b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  for (const [x0, x1] of [[R.x0, TL], [TR, R.x1]]) {
    polster(b, x0, x1, -222, 262);
    b.fillStyle = lin(b, 262, FT, [[0, "#7c2b2c"], [1, "#4d1630"]]); b.fillRect(x0, 262, x1 - x0, FT - 262);     // Holzsockel
    for (let x = x0 < 0 ? TL - 128 : TR + 20; x > R.x0 - 130 && x < R.x1; x += x0 < 0 ? -124 : 124) { b.beginPath(); b.roundRect(x, 284, 108, 32, 5); strich(b, 3, "#c06a45"); }
    shape(b, box(x0 - 10, 254, x1 - x0 + 20, 15, 5), messingQ(b, 254, 269), INK, 5);
  }
  // Beleuchtete Nische: heller Grund, damit der Liftboy als Silhouette steht
  { const n = d => k => { const x0 = 215 - 122 + d, x1 = 215 + 122 - d; k.moveTo(x0, FT); k.lineTo(x0, 84); k.bezierCurveTo(x0, -34 + d, x1, -34 + d, x1, 84); k.lineTo(x1, FT); k.closePath(); };
    shape(b, n(0), messing(b, 93, 337), INK, 6); shape(b, n(15), lin(b, -10, FT, [[0, "#fff3c9"], [0.5, "#fbd58e"], [1, "#d9935a"]]), INK, 4);
    inside(b, n(15), () => { b.fillStyle = "rgba(255,255,235,.5)"; for (let i = -2; i <= 2; i++) { b.beginPath(); b.moveTo(215 + i * 16 - 5, -20); b.lineTo(215 + i * 16 + 5, -20); b.lineTo(215 + i * 74 + 15, FT); b.lineTo(215 + i * 74 - 15, FT); b.fill(); } b.fillStyle = "#8d3a3a"; b.fillRect(90, 296, 250, 40); b.fillStyle = MED; b.fillRect(90, 292, 250, 6); }); }
  spiegel(b, 34); spiegel(b, W - 34);
  // Licht von oben: jede Seite ein warmer Kegel, zu den Rändern dunkler
  for (const x of [215, W - 215]) glow(b, x, -250, 420, AMB, 0.55, 0.9);
  b.fillStyle = linX(b, R.x0, 200, [[0, "rgba(50,6,40,.6)"], [1, "rgba(50,6,40,0)"]]); b.fillRect(R.x0, -222, 200 - R.x0, 552); b.fillStyle = linX(b, W - 200, R.x1, [[0, "rgba(50,6,40,0)"], [1, "rgba(50,6,40,.6)"]]); b.fillRect(W - 200, -222, R.x1 - W + 200, 552);
  // Decke: leuchtende Kassetten, darunter Messinggesims
  b.fillStyle = "#ffcf6e"; b.fillRect(R.x0, R.y0, R.x1 - R.x0, -232 - R.y0); for (let x = M - 1240; x < R.x1; x += 124) { shape(b, box(x + 5, -330, 114, 88, 8), "#fff2c0", MED, 4); }
  shape(b, box(R.x0 - 10, -240, R.x1 - R.x0 + 20, 20, 0), messingQ(b, -240, -220), INK, 5);
  b.fillStyle = "rgba(60,8,40,.35)"; b.fillRect(R.x0, -217, R.x1 - R.x0, 12);
}
function rahmen(b) {      // Türrahmen mit Säulen, liegt vor den Stockwerken
  for (const s of [-1, 1]) at(b, M, 0, 0, s, () => {
    const x = TR - M;
    shape(b, box(x - 40, TO, 42, FT - TO, 0), linX(b, x - 40, x, [[0, "#ffd884"], [0.2, "#d18f3c"], [1, "#9c5a2c"]]), INK, 5); b.fillStyle = "rgba(70,20,40,.5)"; b.fillRect(x - 27, TO, 5, FT - TO);   // Türblatt, eingeschoben
    shape(b, box(x - 2, TO - 34, 30, FT - TO + 34, 3), messing(b, x - 2, x + 28), INK, 6);
    for (const y of [TO - 2, 250]) shape(b, box(x - 8, y, 42, 16, 4), ME, INK, 5);
  }, 1);
  shape(b, box(TL - 34, TO - 38, TR - TL + 68, 38, 6), messingQ(b, TO - 38, TO), INK, 6); b.fillStyle = "rgba(255,250,210,.7)"; b.fillRect(TL - 22, TO - 33, TR - TL + 44, 5);
  shape(b, box(TL - 14, FT - 11, TR - TL + 28, 18, 3), messingQ(b, FT - 11, FT + 7), INK, 5); b.beginPath(); b.moveTo(TL, FT - 1); b.lineTo(TR, FT - 1); strich(b, 3, "#7d4426");
}
function teppich(b, R) {
  K.boden(b, R, "#fff0c8", "#fbe4b4", null, "#4d1630");
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Webmuster Ton in Ton: Fächer wie im alten Hotel
  for (let j = 0; j < 9; j++) { const k = j / 8, y = FT + 52 + (k ** 1.35) * 330, r = 44 * K.tiefe(y) * (0.55 + 0.6 * k); for (let i = -13; i <= 13; i++) { const x = at3(M + (i + (j % 2) / 2) * 104, y); for (const q of [1, 0.66, 0.34]) { b.beginPath(); b.ellipse(x, y, r * 1.08 * q, r * 0.62 * q, 0, Math.PI, TAU); strich(b, 3, "rgba(196,132,74,.23)"); } } }
  for (const [x, a] of [[215, 0.55], [M, 0.6], [W - 215, 0.55]]) glow(b, x, 500, 420, "255,212,110", a, 0.42);
  // Bordüren: hinten schmal
  const y0 = FT + 7; b.fillStyle = "#a02c44"; b.fillRect(R.x0, y0, R.x1 - R.x0, 20); b.fillStyle = ME; b.fillRect(R.x0, y0 + 20, R.x1 - R.x0, 4); for (let x = -40; x < 60; x++) { const X = M + x * 34; b.beginPath(); b.moveTo(X, y0 + 3); b.lineTo(X + 10, y0 + 10); b.lineTo(X, y0 + 17); b.lineTo(X - 10, y0 + 10); b.fill(); }
  b.fillStyle = "rgba(70,15,45,.3)"; b.fillRect(R.x0, FT, R.x1 - R.x0, 14);
  b.restore();
  for (const [d, f, a] of [[3, "#fffaf0", 1], [0, "#b0364c", 1]]) { b.save(); b.translate(0, d); K.fieldLines(b, f, R); b.restore(); }
  // Vorderkante: Bordüre, Fransen, Holzboden
  b.fillStyle = "#4d1630"; b.fillRect(R.x0, 692, R.x1 - R.x0, R.y1 - 692); b.fillStyle = "#a02c44"; b.fillRect(R.x0, 674, R.x1 - R.x0, 20); b.fillStyle = ME; b.fillRect(R.x0, 671, R.x1 - R.x0, 4); b.fillStyle = INK; b.fillRect(R.x0, 692, R.x1 - R.x0, 5);
  for (let x = R.x0; x < R.x1; x += 21) { const q = k => { k.moveTo(x - 4, 694); k.lineTo(x + 4, 694); k.lineTo(x + 8, 713); k.quadraticCurveTo(x, 717, x - 8, 713); k.closePath(); }; shape(b, q, "#fbe3ab", INK, 4); b.fillStyle = "#e09a4a"; b.fillRect(x - 5, 698, 10, 4); }
}

// ---------- Stockwerke ----------
const HOCH = [202, 290, 300, 290], DECKE = 28, TEMPO = 381, LX0 = TL - 4, LX1 = TR + 4;
/** Zwischendecke: Schnitt durch Beton, Balken und Rohre; 0 = Fußboden des oberen Stocks */
function zwischen(b, n) {
  b.fillStyle = "#3b1c3a"; b.fillRect(LX0, 0, LX1 - LX0, DECKE); b.fillStyle = "#6b3850"; b.fillRect(LX0, 9, LX1 - LX0, DECKE - 18);
  const r = rng(31 + n * 7); for (let x = LX0 + 10; x < LX1; x += 54) { b.fillStyle = r() > 0.5 ? "#844a58" : "#7a4254"; b.fillRect(x, 11, 48, DECKE - 18); }
  b.fillStyle = "#f3cf83"; b.fillRect(LX0, 0, LX1 - LX0, 8); b.fillStyle = INK; b.fillRect(LX0, 8, LX1 - LX0, 4); b.fillRect(LX0, -3, LX1 - LX0, 4); b.fillRect(LX0, DECKE - 5, LX1 - LX0, 5);
}
function schild(b, x, y, n) { shape(b, ell(x, y, 25), CR, PET, 4); b.fillStyle = PET; b.font = "33px 'Lilita One'"; b.textAlign = "center"; b.textBaseline = "middle"; b.fillText(n, x, y + 2); }
/** Reihenfolge der Stockwerke: beim nächsten Halt sind Schaf und Nilpferd vertauscht */
const ETAGE = k => ({ 3: 0, 4: 1, 5: 2 })[k] ?? ((k === 2 ? 2 : k === -1 ? 2 : k === -2 ? 3 : k) % 4 + 4) % 4;
/** Fußboden jedes Stockwerks: Flure sind niedrig, die Schwimmhalle ist hoch */
const FUSS = { 0: 0 }; for (let k = 1; k <= 5; k++) FUSS[k] = FUSS[k - 1] + DECKE + HOCH[ETAGE(k)]; for (let k = -1; k >= -5; k--) FUSS[k] = FUSS[k + 1] - HOCH[ETAGE(k + 1)] - DECKE;
const WASSER = 164;   // Höhe der Wasserlinie über dem Beckenboden
const RAUM = [
  b => { // Hotelflur in Mint
    b.fillStyle = lin(b, -330, 0, [[0, "#cdeed2"], [1, "#8fd0bb"]]); b.fillRect(LX0, -330, LX1 - LX0, 330);
    b.fillStyle = "rgba(255,255,255,.26)"; for (let x = LX0; x < LX1; x += 60) b.fillRect(x, -330, 28, 270);
    for (const x of [716, 1020]) { shape(b, box(x - 58, -178, 116, 178, 4), "#4f9c97", "#2b5f6d", 5); shape(b, box(x - 42, -164, 84, 66, 4), "#66b3a8", "#2b5f6d", 3); shape(b, ell(x + 42, -84, 6), ME, "#2b5f6d", 3); }
    b.fillStyle = "#3f8d8a"; b.fillRect(LX0, -52, LX1 - LX0, 52); b.fillStyle = "#dff6df"; b.fillRect(LX0, -58, LX1 - LX0, 8);
    glow(b, M, -190, 170, "255,246,190", 0.95);
    b.fillStyle = "#2f7078"; b.fillRect(LX0, -12, LX1 - LX0, 12);
  },
  b => { // Schwimmhalle: Kachelwand, Fenster, klare Wasserlinie (-WASSER)
    b.fillStyle = lin(b, -290, -WASSER, [[0, "#8fdccf"], [1, "#d9f7e4"]]); b.fillRect(LX0, -330, LX1 - LX0, 330);
    b.beginPath(); for (let y = -300; y < -WASSER; y += 26) { b.moveTo(LX0, y); b.lineTo(LX1, y); } for (let x = LX0; x < LX1; x += 26) { b.moveTo(x, -330); b.lineTo(x, -WASSER); } strich(b, 2, "rgba(60,150,160,.28)");
    b.fillStyle = "#ff8f7a"; b.fillRect(LX0, -WASSER - 34, LX1 - LX0, 10); b.fillStyle = "#4fa9ad"; b.fillRect(LX0, -WASSER - 12, LX1 - LX0, 12);
    b.fillStyle = lin(b, -WASSER, 0, [[0, "#35c0e8"], [0.3, "#1697d0"], [1, "#0d6bab"]]); b.fillRect(LX0, -WASSER, LX1 - LX0, WASSER);
  },
  b => { // Gewächshaus
    b.fillStyle = lin(b, -330, 0, [[0, "#ffe486"], [1, "#a5d85c"]]); b.fillRect(LX0, -330, LX1 - LX0, 330); b.beginPath(); for (let x = LX0; x < LX1; x += 112) { b.moveTo(x, -330); b.lineTo(x, 0); } strich(b, 8, "#fffbe0");
    // Elefant in Pantoffeln beim Gießen: im Standbild sieht man oben nur noch seine Füße
    { const g = "#93a7c4", gd = "#7388aa", K0 = PET; for (const [x, f] of [[1026, g], [932, gd], [838, gd], [744, g]]) { shape(b, box(x - 33, -110, 66, 100, 16), f, K0, 5); shape(b, k => { k.moveTo(x - 44, 0); k.quadraticCurveTo(x - 47, -26, x - 12, -28); k.lineTo(x + 36, -28); k.lineTo(x + 36, 0); k.closePath(); }, "#ff6f91", K0, 5); shape(b, ell(x - 22, -29, 11), "#fff6e2", K0, 4); }
      shape(b, ell(890, -146, 172, 78), g, K0, 6); b.beginPath(); b.moveTo(686, -190); b.quadraticCurveTo(640, -110, 600, -150); strich(b, 40, K0); strich(b, 30, g); shape(b, ell(726, -212, 60, 56), g, K0, 6); shape(b, ell(782, -206, 44, 58, 0.2), "#b5c5dc", K0, 5); shape(b, ell(702, -222, 12, 14), "#fff", K0, 4); b.fillStyle = PET; b.beginPath(); b.arc(700, -218, 6, 0, TAU); b.fill(); }
    for (const i of [0, 4.55, 5]) { const x = 520 + i * 146, h = 150 + (i * 53 % 80); b.beginPath(); b.moveTo(x, 0); b.lineTo(x, -h); strich(b, 16, INK); strich(b, 9, "#3c9c4c"); for (const s of [-1, 1]) shape(b, ell(x + s * 34, -h * 0.45, 32, 13, s * -0.5), "#4fb757", INK, 5); shape(b, K.star(x, -h, 32, 54, 12), i > 4.7 ? "#ff8a3c" : "#ff5f7e", INK, 5); shape(b, ell(x, -h, 22), "#6d3429", INK, 5); }
  },
  b => { // Wäschekammer bei Nacht
    b.fillStyle = lin(b, -330, 0, [[0, "#3a3a8a"], [1, "#7a68c0"]]); b.fillRect(LX0, -330, LX1 - LX0, 330); for (let k = 0; k < 2; k++) { b.beginPath(); b.moveTo(LX0, -286 + k * 130); b.quadraticCurveTo(M, -250 + k * 130, LX1, -286 + k * 130); strich(b, 5, INK); }
    for (let i = 0; i < 8; i++) { const x = 500 + i * 108; shape(b, k => { k.moveTo(x - 38, -270); k.lineTo(x + 38, -270); k.lineTo(x + 38, -170); k.quadraticCurveTo(x, -152, x - 38, -170); k.closePath(); }, ["#fff3d2", "#ffd166", "#ff8f8f", "#9be0dd"][i % 4], INK, 5); }
    for (let i = 0; i < 3; i++) shape(b, box(520 + i * 280, -120, 130, 120, 12), "#dfe6ff", INK, 6), shape(b, ell(585 + i * 280, -58, 38), "#4a84c4", INK, 6);
  },
];
// Schaf im Anzug: steht auf 0, schaut nach unten dem Aufzug hinterher
function schaf(c, x, sc, o, t, tief) {
  const INK = PET, shape = (c, p, f, k, w = 5) => K.shape(c, p, f, k, w * 0.8), hoch = smooth(tief * 2 - 1), flat = Math.sin(t * 13 + x) * hoch;
  const wipp = Math.sin(t * 2.2 + x) * 1.5;
  at(c, x, -3, 0, sc, () => {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 20, -36); c.lineTo(s * 20, -6); strich(c, 20, INK); strich(c, 11, "#5b4258"); shape(c, box(s * 20 - 13, -11, 26, 13, 5), "#33213f", INK, 4); }
    const koffer = () => { const kx = o.s * 74, ky = -52 + wipp; c.beginPath(); c.arc(kx, ky - 26, 13, Math.PI, 0); strich(c, 11, INK); strich(c, 4, ME); shape(c, box(kx - 38, ky - 24, 76, 54, 8), o.k, INK, 5); c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(kx - 32, ky - 19, 64, 6); c.fillStyle = "rgba(40,10,50,.3)"; c.fillRect(kx - 34, ky + 12, 68, 14); shape(c, box(kx - 8, ky - 4, 16, 13, 3), ME, INK, 3.5); };
    const wolle = k => { const n = 11; for (let i = 0; i < n; i++) { const a = i / n * TAU, X = Math.cos(a) * 47, Y = -84 + Math.sin(a) * 45; k.moveTo(X + 21, Y); k.arc(X, Y, 21, 0, TAU); }
      if (hoch > 0.05) for (const s of [-1, 1]) for (const [u, v, l] of [[60, -92, 50], [44, -118, 46]]) { k.moveTo(s * (u - 18), v + 10); k.quadraticCurveTo(s * (u - 10), v - l * 0.5 * hoch, s * (u + 7 + flat * 2), v - l * hoch); k.quadraticCurveTo(s * (u + 12), v - l * 0.3 * hoch, s * (u + 6), v + 14); k.closePath(); } };
    shape(c, wolle, "#fff8e8", INK, 9); c.fillStyle = "#fff8e8"; c.beginPath(); wolle(c); c.ellipse(0, -84, 52, 50, 0, 0, TAU); c.fill();
    c.fillStyle = "#e6cfc4"; c.beginPath(); c.ellipse(6, -52, 48, 18, 0, 0, TAU); c.fill(); for (const [a, b] of [[-36, -78], [38, -88], [-28, -52], [30, -56]]) { c.beginPath(); c.arc(a, b, 10, 0.2, 2.7); strich(c, 4, "#d8bdb6"); }
    // Kragen und Krawatte (vom Sog leicht angehoben)
    shape(c, poly([[-22, -112], [22, -112], [0, -90]]), "#fff", INK, 4);
    // Arme: einer hält den Koffer, einer ist noch zum Einsteigen gestreckt
    c.beginPath(); c.moveTo(o.s * 46, -98); c.quadraticCurveTo(o.s * 70, -98, o.s * 74, -80 + wipp); strich(c, 19, INK); strich(c, 10, "#5b4258"); koffer();
    if (o.arm) { c.beginPath(); c.moveTo(-o.s * 44, -98); c.quadraticCurveTo(-o.s * 74, -92, -o.s * 82, -124 + wipp); strich(c, 19, INK); strich(c, 10, "#5b4258"); shape(c, ell(-o.s * 83, -130 + wipp, 11), "#33213f", INK, 4); }
    // Kopf
    at(c, 0, -142 + wipp, o.n || 0, 1, () => {
      for (const s of [-1, 1]) at(c, s * 38, -4, s * (0.35 - 1.35 * hoch + 0.06 * flat), 1, () => { shape(c, ell(s * 20, 0, 28, 12), "#5b4258", INK, 4.5); c.fillStyle = "#f29aa6"; c.beginPath(); c.ellipse(s * 21, 1, 17, 5.5, 0, 0, TAU); c.fill(); });
      shape(c, k => { k.moveTo(-38, -26); k.bezierCurveTo(-42, 24, -26, 48, 0, 48); k.bezierCurveTo(26, 48, 42, 24, 38, -26); k.closePath(); }, "#7a5a72", INK, 5); c.fillStyle = "#96758a"; c.beginPath(); c.ellipse(0, 28, 21, 15, 0, 0, TAU); c.fill();
      const sch = k => { for (const [a, b, r] of [[-28, -28, 17], [0, -38, 21], [28, -28, 17]]) { k.moveTo(a + r, b); k.arc(a, b, r, 0, TAU); }
        if (hoch > 0.05) for (const [u, l] of [[-24, 34], [0, 46], [22, 36]]) { k.moveTo(u - 14, -44); k.quadraticCurveTo(u - 12, -44 - l * 0.7 * hoch, u + 5 + flat * 3, -46 - l * hoch); k.quadraticCurveTo(u + 13, -44 - l * 0.5 * hoch, u + 14, -44); k.closePath(); } }; shape(c, sch, "#fff8e8", INK, 9); c.fillStyle = "#fff8e8"; c.beginPath(); sch(c); c.rect(-30, -40, 60, 18); c.fill();
      for (const s of [-1, 1]) { shape(c, ell(s * 17, -2, 15.5, 18), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(s * 17 + o.b * 4, -2 + 8 * tief - 7 * (1 - tief), 7, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 17 + o.b * 4 + 2.5, -5 + 8 * tief - 7 * (1 - tief), 2.3, 0, TAU); c.fill(); }
      if (o.brille) for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 17, -2, 19, 0, TAU); strich(c, 4, ME); }
      shape(c, ell(0, 31, o.m || 8, (o.m || 8) * 1.2), "#4a1230", INK, 4);
    });
    // Krawatte: hängt, oder weht im Fahrtwind steil nach oben
    { const s = o.s, h = hoch, K1 = [mix(0, s * 50, h), mix(-78, -112, h)], E = [mix(0, s * 62, h) + flat * 3, mix(-50, -176, h)]; const q = k => { const nx = 9; k.moveTo(-nx * 0.7, -102); k.quadraticCurveTo(K1[0] - nx * mix(1, 0.4, h), K1[1] + nx * h * 1.2, E[0] - nx * 1.5, E[1] + 12); k.lineTo(E[0], E[1] + mix(8, -8, h)); k.lineTo(E[0] + nx * 1.5, E[1] + 12); k.quadraticCurveTo(K1[0] + nx * 1.4, K1[1] + nx * h * 2, nx * 0.7, -92); k.closePath(); }; shape(c, q, o.f, INK, 5); shape(c, ell(0, -98, 9, 8), o.f, INK, 5); }
  });
}
const SCHAFE = [[572, 0.86, { s: 1, k: "#c98a78", f: "#e8483f", b: 0.6, arm: 1, n: 0.06 }], [866, 0.88, { s: 1, k: "#7ea3bd", f: "#2f7fd0", b: 0.1, m: 11, n: 0.02 }], [1192, 0.86, { s: -1, k: "#d8b878", f: "#8a4fc0", b: -0.6, brille: 1, arm: 1, n: -0.06 }]];
const HAUT = "#8d86c9", HAUTH = "#aaa3e2";
function nilkopf(c, INK, tief, buero) {
  const shape = (c, p, f, k, w = 5) => K.shape(c, p, f, k, w * 0.85), kopf = ell(0, -6, 50, 42);
  for (const s of [-1, 1]) shape(c, ell(s * 42, -32, 11, 13), HAUT, INK, 5);
  shape(c, kopf, HAUT, INK, 6); inside(c, kopf, () => { if (!buero) { c.fillStyle = "#ffd95e"; c.fillRect(-60, -60, 120, 36); c.fillStyle = "#ff7f97"; c.fillRect(-60, -31, 120, 7); } }); shape(c, kopf, null, INK, 6);
  for (const s of [-1, 1]) { shape(c, ell(s * 18, -8, 14, 15), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(s * 18 - 2, -9 + tief * 5, 6.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 18, -12 + tief * 5, 2.2, 0, TAU); c.fill(); }
  shape(c, ell(0, 25, 55, 26), HAUTH, INK, 6); for (const s of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.ellipse(s * 21, 13, 5, 6, 0, 0, TAU); c.fill(); }
  const m = k => { k.moveTo(-24, 25); k.quadraticCurveTo(0, 20, 24, 25); k.quadraticCurveTo(20, 47, 0, 47); k.quadraticCurveTo(-20, 47, -24, 25); k.closePath(); }; shape(c, m, "#7a2450", INK, 4); for (const s of [-1, 1]) shape(c, box(s * 13 - 5, 23, 10, 10, 2), "#fffbe8", INK, 2.5);
}
/** Im Büro mit Krawatte zwischen den Schafen (bei der zweiten Runde) */
function nilbuero(c, t, tief) {
  const INK = PET; at(c, 880, -4, 0, 1.12, () => {
    for (const s of [-1, 1]) shape(c, ell(s * 32, -8, 26, 12), HAUT, INK, 5);
    shape(c, k => { k.moveTo(-58, -8); k.bezierCurveTo(-84, -50, -58, -100, 0, -100); k.bezierCurveTo(58, -100, 84, -50, 58, -8); k.closePath(); }, HAUT, INK, 6); shape(c, poly([[-9, -74], [9, -74], [15, -26], [0, -10], [-15, -26]]), "#e8483f", INK, 5);
    at(c, 0, -118, -0.04, 1, () => nilkopf(c, INK, tief, 1));
  });
}
/** Hüpfer vom Sprungbrett: Arschbombe mit Füßen nach vorn. 0 = Beckenboden */
function nilpferd(c, t, tief) {
  const INK = PET, sh = (c, p, f, k, w = 5) => K.shape(c, p, f, k, w * 0.9), W0 = -WASSER, hup = Math.sin(t * 2.6) * 5, wipp = Math.sin(t * 9) * 3;
  // Bock und Brett: an der rechten Wand verschraubt, Spitze federt noch nach
  sh(c, poly([[1212, W0 + 78], [1226, W0 - 12], [1258, W0 - 12], [1272, W0 + 78]]), "#e9f2f2", INK, 5); c.beginPath(); c.moveTo(1219, W0 + 32); c.lineTo(1265, W0 + 32); strich(c, 5, INK);
  const br = k => { k.moveTo(1340, W0 - 32); k.quadraticCurveTo(1190, W0 - 30, 1096, W0 + 10 + wipp); k.lineTo(1099, W0 + 26 + wipp); k.quadraticCurveTo(1192, W0 - 12, 1340, W0 - 14); k.closePath(); }; sh(c, br, "#fff2c8", INK, 5.5); c.beginPath(); c.moveTo(1336, W0 - 19); c.quadraticCurveTo(1192, W0 - 17, 1102, W0 + 20 + wipp); strich(c, 5, "#ff6f61"); for (const x of [1232, 1252]) sh(c, box(x - 5, W0 - 40, 10, 12, 3), ME, INK, 3.5);
  // Schatten auf dem Wasser
  c.fillStyle = "rgba(8,60,120,.4)"; c.beginPath(); c.ellipse(1004, W0 + 72, 96, 13, 0, 0, TAU); c.fill();
  at(c, 1004, W0 - 22 + hup, -0.09, 1.1, () => {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 50, -10); c.quadraticCurveTo(s * 86, -14, s * 92, -52 - wipp); strich(c, 34, INK); strich(c, 25, HAUT); for (const d of [-8, 0, 8]) { c.fillStyle = "#fff4df"; c.beginPath(); c.arc(s * 92 + d, -65 - wipp - (d ? 0 : 3), 3.6, 0, TAU); c.fill(); } }
    const leib = ell(0, 14, 66, 50); sh(c, leib, HAUT, INK, 6); inside(c, leib, () => { c.fillStyle = "#ff5d8f"; c.fillRect(-90, 12, 180, 70); c.fillStyle = "#ffd3e0"; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-60 + i * 20, 26 + (i % 2) * 14, 6, 0, TAU); c.fill(); } c.fillStyle = "rgba(60,30,110,.25)"; c.beginPath(); c.ellipse(0, 70, 80, 22, 0, 0, TAU); c.fill(); }); sh(c, leib, null, INK, 6);
    at(c, 0, -44, 0.05, 1, () => nilkopf(c, INK, tief));
    for (const s of [-1, 1]) at(c, s * 47, 50, s * 0.22, 1, () => { sh(c, ell(0, 0, 29, 25), HAUT, INK, 6); c.fillStyle = "#c9b9ee"; c.beginPath(); c.ellipse(0, 6, 16, 12, 0, 0, TAU); c.fill(); for (const d of [-16, 0, 16]) sh(c, ell(d, -17 - (d ? 0 : 4), 7.5, 7), "#fff4df", INK, 3.5); });
  });
}
/** Wellen und Spritzer, liegen vor der Wasserfläche */
function wellen(c, t) {
  const y = -WASSER, w = (y0, h, l, v) => { c.moveTo(LX0, y0); for (let x = LX0; x < LX1 + l; x += l) { c.quadraticCurveTo(x + l * 0.25 + v, y0 - h, x + l * 0.5 + v, y0); c.quadraticCurveTo(x + l * 0.75 + v, y0 + h, x + l + v, y0); } };
  c.beginPath(); w(y, 9, 76, Math.sin(t * 2) * 6); strich(c, 15, PET); strich(c, 8, "#e9ffff");
  c.beginPath(); w(y + 30, 6, 104, Math.sin(t * 1.6 + 1) * 8); strich(c, 6, "rgba(170,240,255,.75)"); c.beginPath(); w(y + 58, 6, 134, Math.sin(t * 1.4 + 2) * 8); strich(c, 6, "rgba(130,220,250,.55)");
}
function platsch(c, x, t) {   // hier ist gerade jemand kopfüber eingetaucht
  const y = -WASSER + 26, q = 1 + Math.sin(t * 5) * 0.05;
  for (const s of [-1, 1]) at(c, x + s * 13, y - 4, s * 0.22 + Math.sin(t * 8 + s) * 0.08, 1, () => { c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -34); strich(c, 15, PET); strich(c, 7, "#ff9d3c"); shape(c, poly([[-4, -30], [-17, -56], [-6, -52], [1, -61], [8, -52], [18, -55], [5, -30]]), "#ff9d3c", PET, 4.5); });
  at(c, x, y, 0, q, () => { shape(c, k => { k.moveTo(-58, 4); k.quadraticCurveTo(-56, -24, -72, -42); k.quadraticCurveTo(-42, -34, -34, -12); k.quadraticCurveTo(-30, -26, -36, -40); k.quadraticCurveTo(-14, -28, -10, -6); k.quadraticCurveTo(4, -12, 12, -6); k.quadraticCurveTo(16, -28, 38, -40); k.quadraticCurveTo(30, -26, 34, -12); k.quadraticCurveTo(44, -34, 72, -42); k.quadraticCurveTo(56, -24, 58, 4); k.quadraticCurveTo(0, 26, -58, 4); k.closePath(); }, "#dffbff", PET, 4.5); for (const [a, b, r] of [[-84, -56, 7], [-48, -62, 6], [50, -64, 7], [86, -58, 6]]) shape(c, ell(a, b, r * 0.85, r), "#dffbff", PET, 3.5); });
}
/** Blinder Passagier: taucht auf jeder Etage woanders auf, zuletzt mit der Banane */
function waschbaer(c, x, y, rot, t, beute) {
  const F = "#a99bb8", D = "#4b3a5e", H = "#efe6f2", K0 = PET; at(c, x, y, rot + Math.sin(t * 2) * 0.06, 1, () => {
    if (beute) at(c, 34, 14, -0.7, 1.15, () => banane(c, "#ffd93f", 4));
    for (const s of [-1, 1]) { shape(c, ell(s * 25, -24, 12, 13), D, K0, 4.5); c.fillStyle = "#e9a3b0"; c.beginPath(); c.arc(s * 25, -23, 5, 0, TAU); c.fill(); }
    const k = ell(0, 0, 38, 30); shape(c, k, F, K0, 5); inside(c, k, () => { c.fillStyle = H; c.beginPath(); c.ellipse(0, -14, 30, 12, 0, 0, TAU); c.ellipse(0, 16, 22, 15, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) at(c, s * 18, 0, s * 0.35, 1, () => { c.fillStyle = D; c.beginPath(); c.ellipse(0, 0, 20, 12, 0, 0, TAU); c.fill(); }); }); shape(c, k, null, K0, 5);
    for (const s of [-1, 1]) { shape(c, ell(s * 14, -1, 9, 10), "#fff", K0, 3); c.fillStyle = INK; c.beginPath(); c.arc(s * 14 + 2, 0, 4.6, 0, TAU); c.fill(); } shape(c, ell(0, 13, 7, 5), "#2c1c38", null); c.beginPath(); c.arc(0, 16, 8, 0.3, 2.8); strich(c, 3.5, K0);
    for (const s of [-1, 1]) shape(c, ell(s * 27, 27, 10, 8), D, K0, 4);
  });
}
function schacht(c, t) {
  const f = fahrt(t), roll = (weg(t) - weg(ZEIT)) * TEMPO, tief = 0.5 + 0.5 * f, eile = Math.abs(f), ort = k => HALT + FUSS[k] - roll;
  c.save(); c.beginPath(); c.rect(TL, TO, TR - TL, FT - TO); c.clip();
  for (let k = -5; k <= 5; k++) {
    const n = ETAGE(k), y = ort(k), H = HOCH[n], tausch = k > 2; if (y < TO - DECKE - 6 || y - H > FT) continue;
    c.save(); c.translate(0, y); c.beginPath(); c.rect(LX0, -H - 1, LX1 - LX0, H + DECKE + 3); c.clip(); blit(c, layer("az-raum" + n, LX0, -332, LX1, DECKE + 2, b => { RAUM[n](b); zwischen(b, n); })); inside(c, box(LX0, -H, LX1 - LX0, H + 1, 0), () => {
      c.fillStyle = lin(c, -H, -H + 34, [[0, "rgba(20,30,70,.4)"], [1, "rgba(20,30,70,0)"]]); c.fillRect(LX0, -H, LX1 - LX0, 34);
      // Fahrtwind: die Decke (abwärts) oder der Boden (aufwärts) zieht gerade Farbstreifen hinter sich her, hinter den Figuren
      if (eile > 0.05) for (let i = 0; i < 12; i++) { const x = TL + 48 + i * 71 + (i * 37 % 29), w = 7 + (i * 5 % 4) * 5, l = Math.min(H - 10, (60 + (i * 67 % 118))) * eile, q = f > 0 ? -H : 0, e = q + l * Math.sign(f); c.fillStyle = lin(c, q, e, [[0, "rgba(255,255,255,.8)"], [1, "rgba(255,255,255,0)"]]); c.beginPath(); c.moveTo(x - w / 2, q); c.lineTo(x + w / 2, q); c.lineTo(x + w * 0.2, e); c.lineTo(x - w * 0.2, e); c.fill(); }
      if (n === 0) { schild(c, 1020, -130, tausch ? "5" : "7"); SCHAFE.forEach((a, i) => tausch && i === 1 ? nilbuero(c, t, tief) : schaf(c, a[0], a[1], a[2], t, tief)); }
      if (n === 1) { wellen(c, t); platsch(c, tausch ? 640 : 836, t); if (tausch) { c.save(); c.beginPath(); c.rect(LX0, -400, LX1, 400 - WASSER + 34); c.clip(); c.translate(0, -WASSER + 74); schaf(c, 1010, 1, SCHAFE[1][2], t, tief); c.restore(); c.beginPath(); c.ellipse(1010, -WASSER + 30, 78, 20, 0, 0, TAU); strich(c, 30, PET); strich(c, 23, "#ff8fa6"); } }
      if (n === 2) waschbaer(c, 1186, -196, 0.1, t); if (n === 3) waschbaer(c, 865, -142, 0, t);
    });
    c.restore();
  }
  // Das Nilpferd hüpft so hoch, dass es über die Kante der Halle ragt
  for (const k of [-3, 1]) { const y = ort(k); if (y - 330 < FT && y > TO) { c.save(); c.translate(0, y); nilpferd(c, t, tief); c.restore(); } }
  // Der Waschbär hängt kopfüber aus der Zwischendecke
  for (const [k, x, b] of [[0, 604, 0], [3, 1200, 1]]) { const y = ort(k) + DECKE; if (y > TO - 80 && y < FT + 40) { shape(c, box(x - 46, y - 22, 92, 20, 5), "#26122e", PET, 4); at(c, x, y + 25, 0, 1.2, () => waschbaer(c, 0, 0, Math.PI + 0.12, t, b)); } }
  // Alles draußen einen Hauch blasser als das Spiel
  c.fillStyle = "rgba(226,246,238,.13)"; c.fillRect(TL, TO, TR - TL, FT - TO);
  // Tempostriche am Fensterrand: vorn rund und breit, hinten spitz, verschieden lang
  if (eile > 0.05) for (const [x, w, l, o, v] of [[489, 11, 330, 60, 1.5], [517, 7, 210, 330, 1.9], [540, 5, 120, 560, 2.3], [1274, 11, 300, 330, 1.6], [1284, 7, 180, 30, 2], [1226, 5, 110, 520, 2.4]]) {
    const span = FT - TO + 340, y = FT + 20 - (((o + 220 + (weg(t) - weg(ZEIT)) * TEMPO * v) % span) + span) % span, L = l * eile, y0 = y, d = Math.sign(f);
    // Kopf rund und deckend, Schweif parallel und nach hinten durchsichtig, dunkler Saum für den Kontrast
    for (const [e, f0, f1] of [[4, "rgba(30,92,116,.85)", "rgba(30,92,116,0)"], [0, "#ffffff", "rgba(255,255,255,0)"]]) { const b = w + e; c.beginPath(); c.moveTo(x - b, y0); c.bezierCurveTo(x - b, y0 - d * b * 1.4, x + b, y0 - d * b * 1.4, x + b, y0); c.lineTo(x + b * 0.75, y0 + d * L); c.lineTo(x - b * 0.75, y0 + d * L); c.closePath(); c.fillStyle = lin(c, y0 - d * b, y0 + d * L, [[0, f0], [0.5, f0], [1, f1]]); c.fill(); }
  }
  c.fillStyle = lin(c, TO, TO + 26, [[0, "rgba(40,6,40,.45)"], [1, "rgba(40,6,40,0)"]]); c.fillRect(TL, TO, TR - TL, 26);
  c.restore();
}
/** Schwungstrich: oben breit unter dem Schuh, unten spitz */
const schwung = (c, x, y, w, l) => { const q = k => { k.moveTo(x - w, y); k.quadraticCurveTo(x, y - w * 1.5, x + w, y); k.quadraticCurveTo(x + w * 0.7, y + l * 0.5, x, y + l); k.quadraticCurveTo(x - w * 0.7, y + l * 0.5, x - w, y); k.closePath(); }; c.beginPath(); q(c); c.fillStyle = lin(c, y, y + l, [[0, "#ffffff"], [0.6, "rgba(255,255,255,.95)"], [1, "rgba(255,255,255,.5)"]]); c.fill(); };

// ---------- Anzeigen, Tasten, Liftboy ----------
const PX = 215;
function anzeige(c, x, t) {
  const f = fahrt(t), an = clamp(Math.abs(f) * 1.6, 0, 1), y = -118, puls = 0.86 + 0.14 * Math.sin(t * 5);
  glow(c, x, y, 270, "255,190,60", an);
  shape(c, box(x - 108, y - 92, 216, 184, 26), messingQ(c, y - 92, y + 92), INK, 6); shape(c, box(x - 92, y - 77, 184, 154, 16), "#3a0f22", INK, 5);
  if (an > 0.05) { c.beginPath(); c.roundRect(x - 92, y - 77, 184, 154, 16); strich(c, 5, `rgba(255,214,90,${an})`); }
  for (const [a, b] of [[-98, -82], [98, -82], [-98, 82], [98, 82]]) { c.fillStyle = MED; c.beginPath(); c.arc(x + a, y + b, 4, 0, TAU); c.fill(); }
  inside(c, box(x - 92, y - 77, 184, 154, 16), () => glow(c, x, y, 130, "255,150,30", an * puls));
  const pf = poly([[-29, -64], [29, -64], [29, -4], [72, -4], [0, 66], [-72, -4], [-29, -4]]), lauf = Math.sin(t * 5) * 3;
  at(c, x, y + (f < 0 ? -lauf : lauf), 0, 1, () => { shape(c, pf, an > 0.3 ? "#ffa51a" : "#8a4a26", INK, 8); inside(c, pf, () => { if (an > 0.3) { c.fillStyle = lin(c, -64, 66, [[0, "#fff27a"], [0.55, "#ffd23a"], [1, "#ffa812"]]); c.fillRect(-80, -70, 160, 140); } }); c.beginPath(); poly([[-16, -51], [16, -51], [16, 9], [42, 9], [0, 47], [-42, 9], [-16, 9]])(c); c.fillStyle = `rgba(255,246,170,${0.6 * an})`; c.fill(); }, f < 0 ? -1 : 1);
}
/** Stockwerksanzeige: halbes Zifferblatt mit großem Zeiger, 9 oben im Haus, 5 unten; beim Halt klingelt sie */
function etagen(c, x, t) {
  const y = -118, wi = q => Math.PI * mix(1.14, 1.86, clamp(q, 0, 1)), q = weg(t) / 4.05, f = fahrt(t), my = y + 60, u = uhr(t), pling = u > 4.5 && u < 5.3 ? Math.sin(Math.PI * (u - 4.5) / 0.8) : 0;
  if (pling) for (const s of [-1, 1]) for (const d of [0, 1]) { c.beginPath(); c.arc(x, y, 128 + d * 20 + pling * 8, s > 0 ? -0.35 : Math.PI - 0.35, s > 0 ? 0.35 : Math.PI + 0.35); strich(c, 6, `rgba(255,236,150,${pling})`); }
  const rand = d => k => { k.moveTo(x - 112 + d, y + 92 - d); k.lineTo(x - 112 + d, y + 24); k.bezierCurveTo(x - 112 + d, y - 122 + d * 1.3, x + 112 - d, y - 122 + d * 1.3, x + 112 - d, y + 24); k.lineTo(x + 112 - d, y + 92 - d); k.closePath(); };
  shape(c, rand(0), messingQ(c, y - 92, y + 92), INK, 6); shape(c, rand(14), lin(c, y - 80, y + 74, [[0, "#fffbe6"], [1, "#f7d99c"]]), INK, 5);
  inside(c, rand(14), () => { for (let i = 0; i < 8; i++) { const v = i / 8 * 0.3, a0 = wi(q - Math.sign(f) * v), a1 = wi(q - Math.sign(f) * (v + 0.0375)); c.fillStyle = `rgba(240,120,40,${0.55 * (1 - i / 8) * Math.abs(f)})`; c.beginPath(); c.moveTo(x, my); c.arc(x, my, 96, Math.min(a0, a1), Math.max(a0, a1)); c.closePath(); c.fill(); } });
  c.font = "40px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#5f1433"; for (const [z, k] of [["9", 0], ["7", 0.5], ["5", 1]]) { const w = wi(k); c.fillText(z, x + Math.cos(w) * 74, my + Math.sin(w) * (k === 0.5 ? 92 : 78) + 2); }
  for (const k of [0.25, 0.75]) { const w = wi(k); c.beginPath(); c.moveTo(x + Math.cos(w) * 80, my + Math.sin(w) * 80); c.lineTo(x + Math.cos(w) * 94, my + Math.sin(w) * 94); strich(c, 7, "#5f1433"); }
  at(c, x, my, wi(q) + Math.sin(t * 9) * 0.02 * Math.abs(f), 1, () => shape(c, poly([[-14, -11], [38, -9], [35, -25], [84, 0], [35, 25], [38, 9], [-14, 11]]), ROT, INK, 5)); shape(c, ell(x, my, 17), ME, INK, 5); c.fillStyle = MEH; c.beginPath(); c.arc(x - 4, my - 5, 5, 0, TAU); c.fill();
}
function banane(c, col = "#ffd23c", lw = 4) { shape(c, k => { k.moveTo(-23, -13); k.quadraticCurveTo(-10, 9, 21, -4); k.lineTo(27, -11); k.lineTo(31, -7); k.quadraticCurveTo(26, 13, 3, 17); k.quadraticCurveTo(-23, 16, -28, -8); k.closePath(); }, col, INK, lw); }
function tasten(b) {   // drei Ziele: Schafe, Schwimmbad, Bananen. Nur die Banane leuchtet, ihr Blech ist blank gewetzt
  const x = W - PX;
  b.fillStyle = "rgba(50,6,40,.4)"; b.beginPath(); b.roundRect(x - 96, -4, 208, 262, 24); b.fill();
  shape(b, box(x - 104, -12, 208, 262, 24), lin(b, -12, 250, [[0, "#c98a3c"], [1, "#8f5430"]]), INK, 6);
  const X = 49, Y = 44; for (const s of [-1, 1]) { b.fillStyle = "rgba(60,20,30,.5)"; b.beginPath(); b.arc(x + s * X, Y + 6, 40, 0, TAU); b.fill(); shape(b, ell(x + s * X, Y, 38), "#8a4a48", INK, 5); b.beginPath(); b.arc(x + s * X, Y, 30, 3.6, 5.4); strich(b, 4, "rgba(255,210,170,.35)"); }
  b.fillStyle = "#d9b08e"; b.beginPath(); for (const [u, v, r] of [[-12, -10, 10], [0, -15, 11], [12, -10, 10], [0, 4, 15], [-18, 0, 7], [18, 0, 7]]) { b.moveTo(x - X + u + r, Y + v); b.arc(x - X + u, Y + v, r, 0, TAU); } b.fill(); b.fillStyle = "#8a4a48"; for (const s of [-1, 1]) { b.beginPath(); b.arc(x - X + s * 6, Y + 1, 3.5, 0, TAU); b.fill(); }
  for (const v of [-9, 8]) { b.beginPath(); b.moveTo(x + X - 21, Y + v); b.quadraticCurveTo(x + X - 10, Y + v - 13, x + X, Y + v); b.quadraticCurveTo(x + X + 10, Y + v + 13, x + X + 21, Y + v); strich(b, 7, "#d9b08e"); }
  const Z = 163; b.fillStyle = "#ffe9a6"; b.beginPath(); b.ellipse(x, Z, 95, 78, -0.06, 0, TAU); b.fill(); glow(b, x, Z, 150, "255,190,40", 0.9);
  shape(b, ell(x, Z, 68), "#fffbe6", INK, 6); shape(b, ell(x, Z, 56), lin(b, Z - 56, Z + 56, [[0, "#fff27a"], [1, "#ffb52a"]]), INK, 4); at(b, x + 1, Z - 2, -0.12, 1.45, () => banane(b, "#fffbd8", 5));
}
const FELL = "#b98d68", FELLH = "#d9b48c", ROT = "#e23a3f", ROTD = "#ac2140";
function klaue(c, x, y, rot, sc = 1) { at(c, x, y, rot, sc, () => { for (const d of [-11, 0, 11]) { c.beginPath(); c.moveTo(d, 6); c.quadraticCurveTo(d + 5, 24, d - 4, 31); strich(c, 12, INK); strich(c, 5.5, "#fff0cf"); } shape(c, ell(0, 0, 21, 17), FELL, INK, 5); }); }
function hebel(b) { shape(b, box(-32, -92, 64, 190, 20), messing(b, -32, 32), INK, 6); shape(b, box(-9, -72, 18, 150, 9), "#3a0f22", INK, 4); }
function liftboy(c, t) {
  const f = fahrt(t), auf = leicht(t), druck = schwer(t), x = PX, y0 = FT + 12, hx = 386, hy = 128 + f * 44, atem = Math.sin(t * 1.3) * 2, u = uhr(t), wach = smooth((u - 4.9) / 1.1) * smooth((8.4 - u) / 0.8);   // öffnet erst nach dem Halt ganz langsam ein Auge
  
  at(c, hx, 126, 0, 1, () => hebel(c));
  c.beginPath(); c.moveTo(hx, 126); c.lineTo(hx, hy); strich(c, 19, INK); strich(c, 10, "#cfd6e6"); shape(c, ell(hx + 6, hy, 27), "#ff4a3d", INK, 6); c.fillStyle = "#ffb0a0"; c.beginPath(); c.ellipse(hx + 10, hy - 12, 9, 5, -0.5, 0, TAU); c.fill();
  schatten(c, x, 88, 0.4, y0);
  at(c, x, y0, 0, 1, () => {
    // Bauchgurt: kurze Lasche und Beschlag an der Wand
    for (const s of [-1, 1]) { shape(c, box(s * 98 - 13, -116, 26, 44, 6), ME, INK, 5); for (const d of [-13, 13]) { c.fillStyle = INK; c.beginPath(); c.arc(s * 101, -94 + d, 3.2, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(s * 94, -94); c.lineTo(s * 60, -92); strich(c, 25, INK); strich(c, 16, "#f0a52c"); }
    // Füße, Hose
    for (const s of [-1, 1]) { for (const d of [-13, 0, 13]) { c.beginPath(); c.moveTo(s * 38 + d, -8); c.lineTo(s * 42 + d * 1.25, 5); strich(c, 13, INK); strich(c, 6, "#fff0cf"); } shape(c, ell(s * 38, -14, 28, 14), FELL, INK, 5); shape(c, box(s * 34 - 25, -62, 50, 46, 10), "#5d1a48", INK, 5); c.fillStyle = ME; c.fillRect(s * 34 + s * 14 - 3, -58, 6, 38); }
    // linker Arm mit Banane
    c.beginPath(); c.moveTo(-52, -154); c.quadraticCurveTo(-104, -128, -98, -88 - atem); strich(c, 45, INK); strich(c, 34, ROTD);
    // Jacke
    const j = k => { k.moveTo(-50, -186); k.bezierCurveTo(-82, -160, -84 - atem, -90, -72, -46); k.quadraticCurveTo(0, -32, 72, -46); k.bezierCurveTo(84 + atem, -90, 82, -160, 50, -186); k.closePath(); };
    shape(c, j, ROT, INK, 6); inside(c, j, () => { c.fillStyle = ROTD; c.beginPath(); c.moveTo(30, -190); c.quadraticCurveTo(66, -110, 24, -30); c.lineTo(100, -30); c.lineTo(100, -190); c.fill(); c.fillStyle = "#ff7a68"; c.beginPath(); c.ellipse(-52, -146, 10, 28, 0.25, 0, TAU); c.fill(); c.fillStyle = ME; c.fillRect(-90, -56, 180, 7); });
    // Gurt liegt am Bauch an
    inside(c, j, () => { c.beginPath(); c.moveTo(-96, -98); c.quadraticCurveTo(0, -76, 96, -98); strich(c, 33, INK); strich(c, 23, "#ffc53a"); c.beginPath(); c.moveTo(-96, -104); c.quadraticCurveTo(0, -82, 96, -104); strich(c, 4, "#fff0a8"); }); shape(c, j, null, INK, 6);
    for (const [a, b] of [[-17, -132], [17, -132]]) shape(c, ell(a, b, 8), MEH, INK, 4);
    shape(c, box(-27, -109, 54, 44, 8), "#dfe6f2", INK, 5); shape(c, box(-13, -97, 26, 20, 4), ROT, INK, 4);
    // rechter Arm zum Hebel
    const ax = hx - x, ay = hy - y0; c.beginPath(); c.moveTo(56, -158); c.quadraticCurveTo(112, -128 + f * 22, ax - 43, ay - 5); strich(c, 40, INK); strich(c, 29, FELL); c.beginPath(); c.moveTo(54, -158); c.quadraticCurveTo(84, -143 + f * 6, 102, (ay - 140) / 2 + 2); strich(c, 47, INK); strich(c, 36, ROT); at(c, 106, (ay - 140) / 2 + 1, 0.25 + f * 0.15, 1, () => shape(c, box(-7, -25, 15, 50, 5), ME, INK, 5));
    for (const d of [-12, 0, 12]) { c.beginPath(); c.moveTo(ax - 38, ay + d); c.quadraticCurveTo(ax - 14, ay + d - 9, ax - 5, ay + d + 5); strich(c, 13, INK); strich(c, 6, "#fff0cf"); } shape(c, ell(ax - 43, ay - 1, 18, 20), FELL, INK, 5);
    // Bananenhand
    at(c, -98, -70 - atem, 0, 1, () => { shape(c, box(-23, -23, 46, 15, 5), ME, INK, 5); const weit = auf * (84 + Math.sin(t * 1.7) * 5); at(c, mix(-10, -66, auf), 28 - weit, -0.5 - auf * 0.35, 1.55, () => banane(c, "#ffd93f", 3.5)); klaue(c, 0, 0, 0.1 + 2.5 * auf, 1); });
    // Kopf, langsam geneigt
    at(c, 0, -218 + druck * 8 + atem * 0.6, Math.sin(t * 0.7) * 0.05 - 0.05, 1.1, () => {
      const kopf = k => { k.moveTo(-74, 4); k.bezierCurveTo(-80, -44, -44, -62, 0, -62); k.bezierCurveTo(44, -62, 80, -44, 74, 4); k.bezierCurveTo(70, 40, 38, 54, 0, 54); k.bezierCurveTo(-38, 54, -70, 40, -74, 4); k.closePath(); };
      shape(c, kopf, FELL, INK, 6); inside(c, kopf, () => { c.fillStyle = FELLH; c.beginPath(); c.ellipse(-20, -52, 50, 18, -0.1, 0, TAU); c.fill(); c.fillStyle = "rgba(90,40,50,.3)"; c.beginPath(); c.ellipse(20, 60, 80, 22, -0.1, 0, TAU); c.fill(); });
      c.fillStyle = "#f8e2bd"; c.beginPath(); c.ellipse(0, 3, 58, 42, 0, 0, TAU); c.fill();
      for (const s of [-1, 1]) { at(c, s * 32, 2, s * 0.5, 1, () => { c.fillStyle = "#7a4a42"; c.beginPath(); c.ellipse(0, 0, 27, 16, 0, 0, TAU); c.fill(); });
        const e = ell(s * 25, -3, 14, 14); shape(c, e, "#fff", INK, 4); inside(c, e, () => { c.fillStyle = INK; c.beginPath(); c.arc(s * 25 + 4, 2, 7, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 25 + 6.5, 1, 2.3, 0, TAU); c.fill(); c.fillStyle = "#a3705a"; c.fillRect(s * 25 - 18, -22, 36, s < 0 ? 40 : mix(24, 9, wach)); }); const li = s < 0 ? 6 : mix(2, -11, wach); c.beginPath(); c.moveTo(s * 25 - 14, li - 2); c.quadraticCurveTo(s * 25, li + 3, s * 25 + 14, li - 2); strich(c, 4.5, INK); shape(c, e, null, INK, 4); }
      shape(c, ell(0, 12, 14, 10), "#4a2634", INK, 4); c.fillStyle = "#b98593"; c.beginPath(); c.ellipse(-4, 8, 5, 3, 0, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-31, 21); c.quadraticCurveTo(-20, 38, 0, 37); c.quadraticCurveTo(20, 38, 31, 21); strich(c, 5, INK);
      for (const s of [-1, 1]) { c.fillStyle = "rgba(255,110,110,.5)"; c.beginPath(); c.ellipse(s * 44, 24, 9, 6, 0, 0, TAU); c.fill(); }
      // Kappe schwebt am Gummiband
      const k = auf * 26 + Math.sin(t * 2) * 2 * auf; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 38, -54 - k); c.quadraticCurveTo(s * 58, -52 - k * 0.3, s * 63, -26); strich(c, 7, INK); }
      at(c, 0, -52 - k, 0.07 + 0.12 * auf, 1, () => { shape(c, k2 => { k2.moveTo(-42, 0); k2.lineTo(-37, -34); k2.quadraticCurveTo(0, -44, 37, -34); k2.lineTo(42, 0); k2.quadraticCurveTo(0, 11, -42, 0); k2.closePath(); }, ROT, INK, 5.5); c.beginPath(); c.moveTo(-41, -4); c.quadraticCurveTo(0, 7, 41, -4); strich(c, 7, ME); shape(c, ell(0, -39, 7, 5), ME, INK, 4); c.fillStyle = "#ff8a78"; c.beginPath(); c.ellipse(-22, -24, 8, 5, -0.3, 0, TAU); c.fill(); });
    });
  });
}

// ---------- Loses Zeug schwebt mit ----------
function lose(c, t) {   // kleiner, matter und dünner umrandet als die Köpfe: Deko, kein Hindernis
  const INK = "#70485a", a = leicht(t), wo = i => Math.sin(t * 1.5 + i * 2) * 6 * a, unter = (x, y, w) => { c.fillStyle = `rgba(110,40,40,${mix(0.36, 0.2, a)})`; c.beginPath(); c.ellipse(x, y, w * mix(1, 0.72, a), w * 0.15, 0, 0, TAU); c.fill(); };
  const shape = (c, p, f, k, w = 5) => K.shape(c, p, f, k, w * 0.9), mal = (x, y, fn) => at(c, x, y, 0, 0.74, fn);
  // Topfpflanze: Topf, Erdballen, Blätter jeder für sich
  { const x = 1366, y = 520; unter(x, y + 2, 42); mal(x, y, () => { const p = [-34 - 42 * a + wo(1), -66 - 104 * a + wo(1.3)];
    at(c, 4 * a, p[1], -0.13 * a, 1, () => {
      for (const [r, l] of [[-1.05, 76], [-0.5, 104], [0.05, 122], [0.6, 100], [1.1, 72]]) at(c, 0, -14, r, 1, () => { const b = k => { k.moveTo(0, 0); k.quadraticCurveTo(-25, -l * 0.6, 0, -l); k.quadraticCurveTo(25, -l * 0.6, 0, 0); }; shape(c, b, "#6fa577", INK, 5); inside(c, b, () => { c.fillStyle = "#94c08a"; c.fillRect(-30, -l, 30, l); }); });
      if (a > 0.1) { shape(c, k => { k.moveTo(-34, -16); k.quadraticCurveTo(0, -28, 34, -16); k.lineTo(24, 24); k.quadraticCurveTo(0, 36, -24, 24); k.closePath(); }, "#93695c", INK, 5); c.fillStyle = "#b78d79"; for (const [u, v] of [[-14, -4], [6, 4], [16, -8], [-4, 16]]) { c.beginPath(); c.arc(u, v, 4, 0, TAU); c.fill(); } }
    });
    if (a > 0.1) for (const [u, v, r] of [[-48, 24, 6], [46, 34, 5]]) shape(c, ell(u, p[1] + v, r * a), "#93695c", INK, 3);
    at(c, 8 * a, p[0], 0.24 * a, 1, () => { shape(c, poly([[-38, -26], [38, -26], [28, 34], [-28, 34]]), "#d8926c", INK, 5.5); c.fillStyle = "#bd7757"; c.beginPath(); c.moveTo(8, -24); c.lineTo(36, -24); c.lineTo(27, 32); c.lineTo(2, 32); c.fill(); shape(c, box(-45, -38, 90, 20, 5), "#e5aa80", INK, 5.5); }); }); }
  // Tasse mit Kaffeekugeln, die beim Halt genau wieder hineinfallen
  { const x = 322, y = 590; unter(x, y, 34); mal(x, y, () => { if (a > 0.05) for (const [u, v, r, q] of [[-20, -66, 15, 0], [10, -88, 11, 1], [-10, -120, 12, 2], [18, -132, 7, 4]]) { const X = u * a, Y = -50 + (v - 30) * a + wo(q) * 1.3; shape(c, ell(X, Y, r * a * (1 + 0.06 * Math.sin(t * 4 + q)), r * a), "#a8755a", INK, 4.5); c.fillStyle = "#dcb393"; c.beginPath(); c.ellipse(X - r * 0.3, Y - r * 0.35, r * 0.32 * a, r * 0.22 * a, -0.5, 0, TAU); c.fill(); }
    at(c, 0, -28 - 44 * a + wo(2), -0.3 * a, 1.1, () => { c.beginPath(); c.arc(36, -2, 14, -1.4, 1.5); strich(c, 15, INK); strich(c, 7, "#f6ead6"); shape(c, k => { k.moveTo(-34, -24); k.lineTo(34, -24); k.bezierCurveTo(34, 16, 20, 26, 0, 26); k.bezierCurveTo(-20, 26, -34, 16, -34, -24); k.closePath(); }, "#f6ead6", INK, 5); c.beginPath(); c.moveTo(-31, -4); c.quadraticCurveTo(0, 4, 31, -4); strich(c, 7, "#c9797c"); shape(c, ell(0, -24, 34, 9), "#8d5d4c", INK, 5); }); }); }
  // Aktentasche mit Papieren, am höchsten
  { const x = 900, y = 470; unter(x, y, 46); mal(x, y, () => { for (const [u, v, r, q] of [[-88, -96, -0.4, 5], [86, -112, 0.5, 6]]) if (a > 0.05) at(c, u * a, -30 + (v + 14) * a + wo(q) * 1.4, r + 0.12 * Math.sin(t + q), 0.6 + 0.4 * a, () => { shape(c, k => { k.moveTo(-18, -23); k.quadraticCurveTo(0, -30, 18, -23); k.lineTo(18, 23); k.quadraticCurveTo(0, 16, -18, 23); k.closePath(); }, "#fbf3e2", INK, 4.5); for (const l of [-11, -1, 9]) { c.beginPath(); c.moveTo(-10, l); c.lineTo(l > 5 ? 3 : 10, l); strich(c, 3.5, "#c3a9b4"); } });
    at(c, 0, -32 - 66 * a + wo(4), 0.14 * a, 1, () => { c.beginPath(); c.arc(0, -30, 17, Math.PI, 0); strich(c, 15, INK); strich(c, 7, "#dcb26e"); shape(c, box(-54, -30, 108, 64, 10), "#a37fae", INK, 6); inside(c, box(-54, -30, 108, 64, 10), () => { c.fillStyle = "#8a6897"; c.fillRect(-60, 8, 120, 40); c.fillStyle = "#c2a3ca"; c.fillRect(-46, -24, 92, 6); }); for (const s of [-1, 1]) shape(c, box(s * 30 - 8, -4, 16, 17, 3), "#dcb26e", INK, 4); }); }); }
}
function kabineLebt(c, s) {
  const t = s.t; c.save(); c.lineJoin = c.lineCap = "round";
  schacht(c, t); blit(c, layer("az-rahmen", TL - 60, TO - 60, TR + 60, FT + 20, rahmen));
  // Licht aus den Stockwerken streift über den Teppich
  { const LI = ["150,240,205", "90,215,255", "255,232,110", "170,150,255"], roll = (weg(t) - weg(ZEIT)) * TEMPO; let k0 = -5; while (k0 < 5 && HALT + FUSS[k0] - roll < FT) k0++; const n = ETAGE(k0), st = (HALT + FUSS[k0] - roll - FT) / HOCH[n], a = 0.34 * smooth(st / 0.15) * smooth((1 - st) / 0.15);
    c.fillStyle = lin(c, FT + 30, 540, [[0, `rgba(${LI[n]},${a})`], [1, `rgba(${LI[n]},0)`]]); c.beginPath(); c.moveTo(TL + 6, FT + 31); c.lineTo(TR - 6, FT + 31); c.lineTo(TR + 90, 540); c.lineTo(TL - 90, 540); c.fill(); }
  anzeige(c, PX, t); etagen(c, W - PX, t); blit(c, layer("az-tasten", W - PX - 120, -30, W - PX + 120, 270, tasten));
  liftboy(c, t); lose(c, t); c.restore();
}

// ---------- Ballbahn und Spieler ----------
const AB = 1.0, VON = [644, 430];
const ballRunter = u => { const k = clamp((u - AB) / 3.1, 0, 1); return [mix(VON[0], 1330, k ** 1.45), VON[1] - 244 * Math.sin(Math.PI * 0.86 * k ** 0.6)]; };
export default {
  name: "Aufzug mit Macken", satz: "Fährt der Aufzug runter, schwebt ihr fast. Fährt er hoch, kommt keiner vom Boden weg.",
  zeit: ZEIT,
  arena: { bg(b, R) { kabine(b, R); teppich(b, R); }, mid: kabineLebt },
  lage(t) {
    const u = uhr(t), bogen = (v, a, b, h) => (v <= a || v >= b ? 0 : h * Math.sin(Math.PI * (v - a) / (b - a)) ** 0.8), ab = u < 4.6;
    let b; if (u < AB) b = [mix(480, VON[0], smooth(u / AB)), mix(G - 24, VON[1], smooth((u - 0.45) / 0.55))]; else if (u < 4.1) b = ballRunter(u); else { const e = ballRunter(4.1), k = clamp((u - 4.1) / 0.6, 0, 1); b = u < 4.7 ? [mix(e[0], 1300, k), mix(e[1], G - 24, k * k)] : [mix(1300, 480, smooth((u - 5) / 3.6)), G - 24]; }
    const tipp = u > 5.3 && u < 8.6 ? 5 * Math.abs(Math.sin(u * 5)) : 0;
    return { p: [{ x: ab ? 556 + 6 * Math.sin(u) : mix(552, 500, smooth((u - 5) / 2)), h: bogen(u, 0.2, 4.4, 160) + tipp, dir: 1, kick: u > 0.9 && u < 2.3 ? 0.9 : 0, mood: ab ? "happy" : "sad" }, { x: 1196, h: bogen(u, 0.35, 4.3, 172) + tipp * 0.7, dir: -1, mood: ab ? "happy" : "angry" }], b: { x: b[0], y: b[1] } };
  },
  hinten(c, s) {
    const u = uhr(s.t), a = leicht(s.t); if (a < 0.05) return; c.save(); c.lineJoin = c.lineCap = "round";
    // Auftrieb: klarer Schatten am Teppich, helle Schwungstriche direkt unter den Schuhen
    for (const p of s.p || []) { const h = G - 54 - p.y; if (h < 40) continue; const k = smooth(clamp((h - 40) / 70, 0, 1)); c.fillStyle = "rgba(90,30,45,.5)"; c.beginPath(); c.ellipse(p.x, G + 3, 50, 10, 0, 0, TAU); c.fill(); { const o = p.y + 10, e = p.y + 60 + 112 * k; c.fillStyle = lin(c, p.y + 40, e, [[0, `rgba(206,132,62,${0.62 * k})`], [1, "rgba(206,132,62,0)"]]); c.beginPath(); c.moveTo(p.x - 50, o); c.lineTo(p.x + 50, o); c.quadraticCurveTo(p.x + 38, o + 80, p.x + 4, e); c.lineTo(p.x - 4, e); c.quadraticCurveTo(p.x - 38, o + 80, p.x - 50, o); c.fill(); }
      for (const [d, y, l] of [[-24, 56, 62], [0, 62, 96], [24, 56, 62]]) schwung(c, p.x + d, p.y + y, 5 * k, l * k); }
    // Flugspur und wohin es noch geht
    if (u > AB && u < 4.1) {
      const N = 26, bis = u, P = []; for (let i = 0; i <= N; i++) P.push(ballRunter(mix(AB, bis, (i / N) ** 1.8))); const band = (e, f) => { const L = [], R = []; P.forEach(([x, y], i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(N, i + 1)], n = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, w = mix(3, 17, i / N) + e; L.push([x - (B[1] - A[1]) / n * w, y + (B[0] - A[0]) / n * w]); R.unshift([x + (B[1] - A[1]) / n * w, y - (B[0] - A[0]) / n * w]); }); c.beginPath(); poly([...L, ...R])(c); c.fillStyle = f; c.fill(); };
      band(5, INK); band(0, "#ffc53a"); band(-7, "#fff3b8");
    }
    c.restore();
  },
};
