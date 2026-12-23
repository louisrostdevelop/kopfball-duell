// Psst im Lesesaal: Runder Büchersaal unter einer Sternenkuppel, am Pult wacht die Eule. Laute Schüsse öffnen ihre Augen,
// ganz wach macht sie Psst, und der Windstoß aus dem Schnabel schiebt Ball, Köpfe, Blätter und Lampenlicht zur Seite.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, at3, box, circ, clamp, ell, glow, inside, layer, blit, lin, linX, mix, poly, rng, schatten, shape, smooth, strich } = K;

// ---------- Ablauf: leise tippen, lauter Schuss, Psst, Ruhe ----------
const P = 4.6, KNALL = 1.3, PSST = 1.66, ENDE = 3.0;
const SCHUSS = [560, 572], KNICK = [1120, 226], ZIEL = [1420, 412];
const phase = t => { const u = ((t % P) + P) % P; return { u, w: smooth((u - PSST) / 0.16) * (1 - smooth((u - ENDE) / 0.4)), knall: u - KNALL }; };
/** Auge der Eule: 0 zu, 1 ganz offen; jeder Schuss hebt das Lid ein Stück */
const wach = u => { const ruck = (a, h) => h * K.back((u - a) / 0.16) * (u > a ? 1 : 0), zu = smooth((u - 3.3) / 0.9); return [mix(0.12 + ruck(0.55, 0.3) + ruck(KNALL, 0.58), 0.12, zu), mix(0.05 + ruck(0.55, 0.13) + ruck(KNALL, 0.32), 0.05, zu)]; };

// ---------- Saal ----------
// Ränge im Rund: über Augenhöhe hängen die Bögen in der Mitte durch, weil die Wand dort am weitesten weg ist
const RANG = [[-14, -246], [95, -170], [207, -87], [324, 0]], ry = (k, x) => RANG[k][0] + RANG[k][1] * ((x - M) / M) ** 2;
const kante = (c, k, x0, x1, dy = 0, um = false) => { for (let i = 0; i <= 40; i++) { const x = um ? mix(x1, x0, i / 40) : mix(x0, x1, i / 40); c[i || um ? "lineTo" : "moveTo"](x, ry(k, x) + dy); } };
const NISCHE = [[330, 1], [470, 0], [1310, 0], [1580, 0]];          // hier lesen die Mäuse
const BUCH = ["#a83e34", "#8a2f35", "#c1693a", "#d29a4a", "#6d2a3c", "#3f6b58", "#b3503c", "#7b3b2d", "#e0bd84", "#55324f"];

function kuppel(b, R) {
  b.fillStyle = lin(b, R.y0, 90, [[0, "#0e1546"], [0.5, "#233a86"], [1, "#6a78bd"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, 420);
  glow(b, M, 0, 720, "150,170,255", 0.5, 0.5);
  const r = rng(23);
  b.save(); b.translate(M, -40); b.rotate(-0.2); b.fillStyle = "rgba(190,200,255,.13)"; for (let i = 0; i < 9; i++) { b.beginPath(); b.ellipse(r(-800, 800), r(-60, 40), r(120, 220), r(20, 46), 0, 0, TAU); b.fill(); } b.restore();
  for (let i = 0; i < 150; i++) { b.fillStyle = `rgba(255,246,214,${r(0.35, 0.95)})`; b.beginPath(); b.arc(r(R.x0, R.x1), r(R.y0, 40), r(1, 2.7), 0, TAU); b.fill(); }
  for (const [x, y, q] of [[190, -222, 15], [420, -168, 12], [520, -92, 9], [1290, -180, 15], [1530, -232, 12], [1210, -76, 9], [60, -246, 9]]) { glow(b, x, y, q * 3, "255,244,190", 0.55); b.fillStyle = "#fff6cf"; b.beginPath(); K.star(x, y, q * 0.3, q, 4)(b); b.fill(); }
  // Rippen laufen zum Scheitel weit über dem Bild
  for (const d of [-880, -640, -410, 410, 640, 880]) { b.beginPath(); b.moveTo(M + d * 1.02, ry(0, M + d) + 10); b.quadraticCurveTo(M + d * 0.98, -190, M + d * 0.72, -330); strich(b, 17, "#1b1440"); strich(b, 9, "#a5633c"); strich(b, 3, "#e9ae6a"); }
  b.beginPath(); for (let x = R.x0; x <= R.x1; x += 30) b[x === R.x0 ? "moveTo" : "lineTo"](x, -205 - 130 * ((x - M) / M) ** 2); strich(b, 12, "#1b1440"); strich(b, 6, "#a5633c");
}
function regale(b, R) {
  const x0 = R.x0 - 10, x1 = R.x1 + 10, r = rng(91);
  shape(b, c => { kante(c, 0, x0, x1); c.lineTo(x1, FT + 4); c.lineTo(x0, FT + 4); c.closePath(); }, "#41182a", null);
  for (let k = 0; k < 3; k++) {
    let x = x0; while (x < x1) {
      const w = r(15, 31), n = NISCHE.some(q => q[1] === k && Math.abs(x + w / 2 - q[0]) < 66), h0 = ry(k + 1, x) - ry(k, x) - 24, h = h0 * r(0.6, 0.9), y = ry(k + 1, x + w / 2) - 7;
      if (!n && r() > 0.05) {
        const f = BUCH[Math.floor(r(0, BUCH.length))]; b.save(); b.translate(x, y); b.transform(1, (ry(k + 1, x + w) - ry(k + 1, x)) / w, 0, 1, 0, 0);
        shape(b, box(0, -h, w - 1, h, 3), f, "#2b1024", 3); b.fillStyle = "rgba(255,230,180,.2)"; b.fillRect(3, -h + 3, 4, h - 6); b.fillStyle = "rgba(255,225,160,.5)"; b.fillRect(3, -h * 0.82, w - 7, 4); if (w > 22) b.fillRect(3, -h * 0.72, w - 7, 3); b.restore();
      }
      x += w;
    }
  }
  // Schatten unter jedem Rang, damit die Bücher ruhig bleiben
  for (let k = 0; k < 3; k++) { b.save(); b.beginPath(); kante(b, k, x0, x1); kante(b, k, x0, x1, 46, true); b.closePath(); b.fillStyle = "rgba(38,10,34,.5)"; b.fill(); b.restore(); }
  b.fillStyle = linX(b, 0, W, [[0, "rgba(40,10,44,.5)"], [0.22, "rgba(40,10,44,.12)"], [0.5, "rgba(40,10,44,.35)"], [0.78, "rgba(40,10,44,.12)"], [1, "rgba(40,10,44,.5)"]]); b.beginPath(); kante(b, 0, x0, x1); b.lineTo(x1, FT); b.lineTo(x0, FT); b.fill();
  for (const [x, k] of NISCHE) { // Lesenische mit eigenem Licht
    const y = ry(k + 1, x) - 6, h = ry(k + 1, x) - ry(k, x) - 26; const p = c => { c.moveTo(x - 62, y); c.lineTo(x - 62, y - h * 0.5); c.bezierCurveTo(x - 58, y - h * 1.02, x + 58, y - h * 1.02, x + 62, y - h * 0.5); c.lineTo(x + 62, y); c.closePath(); };
    shape(b, p, "#ffcf7a", INK, 6); inside(b, p, () => { glow(b, x, y - h * 0.55, 92, "255,246,205", 0.95); b.fillStyle = "#c8793f"; b.fillRect(x - 70, y - 8, 140, 14); });
  }
  // Pfeiler
  for (const d of [-890, -690, -510, 510, 690, 890]) { const x = M + d, y = ry(0, x); if (NISCHE.some(q => Math.abs(q[0] - x) < 60)) continue; shape(b, box(x - 15, y, 30, FT - y, 2), "#8d3a30", INK, 5); b.fillStyle = "#c8694a"; b.fillRect(x - 10, y + 6, 7, FT - y); b.fillStyle = "rgba(50,10,35,.4)"; b.fillRect(x + 4, y + 6, 9, FT - y); }
  // Rangböden mit Messinglauf
  for (let k = 0; k < 3; k++) {
    const d = k ? 17 : 30; shape(b, c => { kante(c, k, x0, x1, -d / 2); kante(c, k, x0, x1, d / 2, true); c.closePath(); }, k ? "#a9493a" : "#b5523f", INK, 5);
    b.beginPath(); kante(b, k, x0, x1, -d / 2 + 5); strich(b, 4, "#e5916a");
    if (!k) { for (let x = 11; x < W; x += 60) { shape(b, ell(x, ry(0, x) + 4, 6), "#ffd77a", INK, 3); } }
  }
}
function leiter(b, x, y, h, n) { for (const s of [-1, 1]) { b.beginPath(); b.moveTo(x + s * 24, y); b.lineTo(x + s * 19 + n, y - h); strich(b, 15, INK); strich(b, 7, "#e3a45c"); } for (let i = 1; i < 8; i++) { const k = i / 8, X = x + n * k; b.beginPath(); b.moveTo(X - 20, y - h * k); b.lineTo(X + 20, y - h * k); strich(b, 13, INK); strich(b, 6, "#f3c27c"); } for (const s of [-1, 1]) shape(b, ell(x + s * 24, y + 2, 9), "#f2c14e", INK, 5); }

function laeufer(b, R) {
  b.fillStyle = "#dcae72"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); K.boden(b, R, "#dcae72", "#dcae72", null, "#4a1a2c"); b.fillStyle = "#dcae72"; b.globalAlpha = 0.55; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.globalAlpha = 1;
  // gewebte Querstreifen mit Rautenreihen, ruhig und Ton in Ton
  const quer = (y0, y1, f) => { b.fillStyle = f; b.fillRect(R.x0, y0, R.x1 - R.x0, y1 - y0); };
  for (const [y, h] of [[388, 26], [466, 36], [566, 48]]) {
    quer(y, y + h, "rgba(178,112,70,.32)"); quer(y - 5, y - 2, "rgba(140,62,58,.4)"); quer(y + h + 2, y + h + 5, "rgba(140,62,58,.4)");
    b.fillStyle = "rgba(255,226,164,.42)"; const st = h * 2.5; for (let x = -12; x < 48; x++) { const X = at3(x * st * 1.0, y + h / 2); b.beginPath(); b.moveTo(X, y + 4); b.lineTo(X + h * 0.8, y + h / 2); b.lineTo(X, y + h - 4); b.lineTo(X - h * 0.8, y + h / 2); b.fill(); }
  }
  const r = rng(5); b.lineWidth = 2; b.beginPath(); for (let i = 0; i < 900; i++) { const y = mix(FT + 22, R.y1, r()), x = r(R.x0, R.x1), l = 7 * K.tiefe(y); b.moveTo(x, y); b.lineTo(x + l, y); } b.strokeStyle = "rgba(150,95,50,.17)"; b.stroke();
  for (const x of [228, 440]) glow(b, x + 20, FT + 40, 210, "255,214,120", 0.42, 0.34);
  // wo der Wind hinbläst, liegt der Läufer im Schatten: Ball und Luft heben sich ab
  b.fillStyle = linX(b, 760, 1500, [[0, "rgba(104,40,62,0)"], [1, "rgba(104,40,62,.44)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  glow(b, 1440, 440, 330, "84,28,58", 0.5, 0.6);
  // eingewebte Linien, doppelt gestickt
  for (const [d, f] of [[2.5, "rgba(120,50,50,.5)"], [0, "#ffeec6"]]) { b.save(); b.translate(0, d); K.fieldLines(b, f, R); b.restore(); }
  // Bordüre hinten
  b.fillStyle = "#8c2f38"; b.fillRect(R.x0, FT, R.x1 - R.x0, 17); b.fillStyle = "#e9b95e"; for (let x = R.x0 - 6; x < R.x1; x += 30) { b.beginPath(); b.moveTo(x, FT + 15); b.lineTo(x + 11, FT + 4); b.lineTo(x + 22, FT + 15); b.fill(); }
  b.fillStyle = INK; b.fillRect(R.x0, FT - 3, R.x1 - R.x0, 5); b.fillStyle = "rgba(90,25,40,.75)"; b.fillRect(R.x0, FT + 17, R.x1 - R.x0, 3);
}

// ---------- Tische und Lampen ----------
const LAMPEN = [[228, 0], [440, 0], [1548, 1]];
function tisch(b, x0, x1) {
  for (const x of [x0 + 34, x1 - 34]) shape(b, poly([[x - 15, 280], [x + 15, 280], [x + 9, 330], [x - 9, 330]]), "#8d3a30", INK, 5);
  shape(b, box(x0 + 14, 276, x1 - x0 - 28, 24, 3), "#7a2d2c", INK, 5); shape(b, box(x0, 262, x1 - x0, 17, 6), "#c96a45", INK, 5.5); b.fillStyle = "#f3ad74"; b.fillRect(x0 + 8, 265, x1 - x0 - 16, 4);
}
function lampe(c, x, weh, t) {
  const y = 262, zug = weh * 52 + Math.sin(t * 21 + x) * 5 * weh, kipp = weh * 0.13;
  // Lichtkegel, vom Wind zur Seite gedrückt
  const p = k => { k.moveTo(x - 40, y - 68); k.lineTo(x + 40 + weh * 6, y - 68); k.bezierCurveTo(x + 52 + zug * 0.4, y - 50, x + 74 + zug * 1.5, y - 26, x + 82 + zug * 1.9, y); k.lineTo(x - 82 + zug * 0.95, y); k.bezierCurveTo(x - 66 + zug * 0.7, y - 26, x - 48 + zug * 0.2, y - 50, x - 40, y - 68); };
  c.beginPath(); p(c); c.fillStyle = lin(c, y - 70, y, [[0, "rgba(255,246,190,.98)"], [1, "rgba(255,205,96,.5)"]]); c.fill();
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 92); strich(c, 13, INK); strich(c, 6, "#e9b44c"); shape(c, box(x - 28, y - 9, 56, 11, 5), "#e9b44c", INK, 5);
  at(c, x, y - 90, kipp, 1, () => { const s = k => { k.moveTo(-56, 24); k.bezierCurveTo(-52, -20, -28, -28, 0, -28); k.bezierCurveTo(28, -28, 52, -20, 56, 24); k.closePath(); }; shape(c, s, "#1f9a63", INK, 6); inside(c, s, () => { c.fillStyle = "#157348"; c.fillRect(-60, 10, 120, 20); c.fillStyle = "#7fe0a4"; c.beginPath(); c.ellipse(-22, -10, 20, 7, -0.35, 0, TAU); c.fill(); }); shape(c, s, null, INK, 6); shape(c, ell(0, -31, 7), "#e9b44c", INK, 4.5); });
}
const buecher = (b, x, y, l) => l.forEach(([w, h, f, d], i) => { const Y = y - l.slice(0, i).reduce((a, q) => a + q[1], 0); shape(b, box(x - w / 2 + d, Y - h, w, h, 4), f, INK, 4.5); b.fillStyle = "#fff0cd"; b.fillRect(x + w / 2 + d - 13, Y - h + 4, 10, h - 8); b.fillStyle = "rgba(255,255,255,.3)"; b.fillRect(x - w / 2 + d + 5, Y - h + 3, w - 24, 3); });

// ---------- Mäuse ----------
function maus(c, x, y, t, i, weh, sc = 1) {
  const F = i % 2 ? "#cfc8dc" : "#e8cdb0", D = i % 2 ? "#9d93b5" : "#bd9672";
  const kopf = zurueck => { for (const s of [-1, 1]) at(c, s * 15 + zurueck * 10, -17, zurueck * 0.5, 1, () => { shape(c, ell(0, -4, 14, 15), F, INK, 4.5); c.fillStyle = "#ff9fae"; c.beginPath(); c.ellipse(0, -3, 7.5, 8.5, 0, 0, TAU); c.fill(); }); shape(c, ell(0, 0, 22, 19), F, INK, 4.5); };
  at(c, x, y, 0, sc, () => {
    if (weh < 0.06) { // liest
      c.beginPath(); c.moveTo(16, -5); c.bezierCurveTo(46, -2, 34, -28, 52, -28); strich(c, 9, INK); strich(c, 4, "#ff9fae");
      shape(c, ell(0, -18, 24, 21), D, INK, 4.5); at(c, 0, -46, Math.sin(t * 0.9 + i) * 0.06, 1, () => { kopf(0); c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 8, 1, 3.2, 4, 0, 0, TAU); c.fill(); } c.fillStyle = "#ff7d92"; c.beginPath(); c.arc(0, 9, 4, 0, TAU); c.fill(); });
      shape(c, poly([[0, -26], [-33, -34], [-33, -8], [0, 0], [33, -8], [33, -34]]), i % 2 ? "#1f9a63" : "#d8483f", INK, 4.5); c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 0); strich(c, 4, INK); for (const s of [-1, 1]) shape(c, ell(s * 31, -18, 6), F, INK, 3.5);
    } else { // hängt wie eine Fahne am Buch
      const z = Math.sin(t * 19 + i * 2) * 4 * weh;
      const BX = -52; at(c, BX, 0, 0.08 * weh, 1, () => { shape(c, box(-15, -78, 30, 78, 4), i % 2 ? "#1f9a63" : "#d8483f", INK, 5); c.fillStyle = "#ffe2a0"; c.fillRect(-10, -66, 20, 5); c.fillRect(-10, -16, 20, 5); });
      c.beginPath(); c.moveTo(66, -36 + z); c.bezierCurveTo(82, -56 - z, 88, -20 + z, 106, -40 - z); strich(c, 9, INK); strich(c, 4, "#ff9fae");
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(62, -38 + s * 7 + z); c.lineTo(84, -40 + s * 15 + z); strich(c, 13, INK); strich(c, 6, F); }
      shape(c, ell(48, -38 + z * 0.6, 28, 17, 0.05), D, INK, 4.5);
      // Arme liegen hinter dem Kopf: einer über, einer unter dem Gesicht vorbei zum Buch
      for (const [a, b] of [[-54, -62], [-24, -14]]) { c.beginPath(); c.moveTo(16, a); c.lineTo(BX + 14, b); strich(c, 13, INK); strich(c, 6, F); shape(c, ell(BX + 12, b, 7.5), F, INK, 4); }
      at(c, 8, -40, 0.08, 1.1, () => { kopf(0.8); for (const s of [-1, 1]) { shape(c, ell(s * 9 - 2, -4, 8.5, 9.5), "#fff", INK, 3.2); c.fillStyle = INK; c.beginPath(); c.arc(s * 9 - 3, -4, 3.2, 0, TAU); c.fill(); } shape(c, ell(-2, 11, 5, 5.5), "#8a2f45", INK, 3); });
    }
  });
}

// ---------- Eule ----------
const GEF = "#c47f45", GEFD = "#8c4d35", GEFH = "#e7a864", SCHEIBE = "#f4c98c";
function federn(c, x0, x1, y0, y1, col, r = 17) { c.fillStyle = col; let q = 0; for (let y = y0; y < y1; y += r * 1.5, q++) for (let x = x0 + (q % 2) * r * 1.2; x < x1; x += r * 2.4) { c.beginPath(); c.arc(x, y, r * 0.72, 0.15, Math.PI - 0.15); c.fill(); } }
function eule(c, t, a, p) {
  const w = p.w, holen = clamp((p.u - KNALL - 0.05) / 0.2, 0, 1) * (1 - smooth((p.u - PSST) / 0.1)), zitter = w * Math.sin(t * 34) * 1.2, wachsam = smooth((a[0] - 0.3) / 0.5), pust = Math.max(w, holen * 0.8);
  at(c, M, 0, 0, 1, () => {
    // Leib
    const atem = Math.sin(t * 1.4) * 2 + holen * 9;
    const leib = k => { k.moveTo(-190, 340); k.bezierCurveTo(-262 - atem, 230, -224, 110, -150, 90); k.lineTo(150, 90); k.bezierCurveTo(224, 110, 262 + atem, 230, 190, 340); k.closePath(); };
    shape(c, leib, GEF, INK, 7); inside(c, leib, () => { shape(c, ell(10, 260, 128, 130), "#e3ad6c", null); federn(c, -90, 120, 190, 260, "#c4854b", 19); c.fillStyle = "rgba(74,24,50,.3)"; c.beginPath(); c.ellipse(210, 260, 80, 190, 0.1, 0, TAU); c.fill(); });
    // rechter Flügel liegt auf dem Pult
    const fl = k => { k.moveTo(176, 118); k.bezierCurveTo(268, 150, 272, 220, 226, 250); k.bezierCurveTo(200, 262, 160, 258, 140, 246); k.bezierCurveTo(182, 226, 186, 170, 176, 118); k.closePath(); }; shape(c, fl, GEFD, INK, 7); c.beginPath(); for (const d of [0, 1, 2]) { c.moveTo(196 + d * 10, 160 + d * 22); c.quadraticCurveTo(226 + d * 6, 176 + d * 20, 244 - d * 4, 168 + d * 22); } strich(c, 5, GEF);
    // Kopf, streng geneigt
    at(c, 0, 90 + zitter, 0.045 * wachsam + 0.03 * w, 0.89 + holen * 0.03, () => { c.translate(0, -90);
      const ohr = s => { const z = s < 0 ? wachsam * 14 * (1 + 0.3 * Math.sin(t * 9) * (p.knall > 0 && p.knall < 0.5 ? 1 : 0)) : 0; return k => { k.moveTo(s * 222, -10); k.bezierCurveTo(s * 250, -70, s * 280, -130 - z, s * 318, -166 - z); k.bezierCurveTo(s * 250, -176, s * 170, -160, s * 90, -132); k.closePath(); }; };
      for (const s of [-1, 1]) { shape(c, ohr(s), GEFD, INK, 7); c.beginPath(); c.moveTo(s * 226, -62); c.quadraticCurveTo(s * 252, -112, s * 288, -146 - (s < 0 ? wachsam * 14 : 0)); strich(c, 15, "#e7a864"); }
      const kopf = k => { k.moveTo(0, -152); k.bezierCurveTo(130, -166, 228, -110, 236, 4); k.bezierCurveTo(240, 104, 146, 158, 0, 160); k.bezierCurveTo(-146, 158, -240, 104, -236, 4); k.bezierCurveTo(-228, -110, -130, -166, 0, -152); k.closePath(); };
      shape(c, kopf, GEF, INK, 8);
      inside(c, kopf, () => { c.fillStyle = GEFH; c.beginPath(); c.ellipse(-60, -150, 190, 52, -0.1, 0, TAU); c.fill(); c.fillStyle = "rgba(80,24,52,.32)"; c.beginPath(); c.moveTo(260, -90); c.bezierCurveTo(200, 60, 120, 130, -140, 148); c.lineTo(0, 190); c.lineTo(260, 170); c.fill(); c.lineCap = "round"; for (const [x, y] of [[-40, -126], [0, -120], [40, -128], [-20, -104], [22, -104], [0, -86]]) { c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x, y + 12, x + 9, y); strich(c, 6, GEFD); } });
      // Gesichtsscheiben
      const gs = k => { k.moveTo(14, -38); k.bezierCurveTo(-14, -112, -202, -124, -204, 4); k.bezierCurveTo(-204, 96, -80, 132, 14, 118); k.bezierCurveTo(110, 132, 222, 96, 222, 4); k.bezierCurveTo(220, -120, 44, -112, 14, -38); k.closePath(); };
      shape(c, gs, SCHEIBE, INK, 6); inside(c, gs, () => { c.fillStyle = "#dfa060"; c.beginPath(); c.moveTo(-230, 70); c.quadraticCurveTo(14, 128, 240, 60); c.lineTo(240, 150); c.lineTo(-230, 150); c.fill(); c.strokeStyle = "#d2914f"; c.lineWidth = 5; for (const [ex, s] of [[-92, -1], [122, 1]]) for (let i = 0; i < 9; i++) { const q = (s < 0 ? Math.PI : 0) + (i - 4) * 0.27; c.beginPath(); c.moveTo(ex + Math.cos(q) * 92, -2 + Math.sin(q) * 92); c.lineTo(ex + Math.cos(q) * 106, -2 + Math.sin(q) * 106); c.stroke(); } });
      // Augen
      auge(c, -92, -4, 82, a[0], [Math.max(-1, (SCHUSS[0] - M) / 330), 0.8], 1); auge(c, 122, -4, 76, a[1], [-0.7, 0.52], 0);
      // Brauen: streng
      const br = wachsam * 13; for (const s of [-1, 1]) shape(c, k => { const X = d => 14 + s * d; k.moveTo(X(12), -56 + br); k.bezierCurveTo(X(60), -108 + br * 0.3, X(150), -122 - (s < 0 ? br : -8), X(222), -104 - (s < 0 ? br * 1.6 : -14)); k.bezierCurveTo(X(176), -92 - (s < 0 ? br : -8), X(84), -68, X(12), -56 + br); k.closePath(); }, GEFD, INK, 7);
      backe(c, 176, 66, 50, pust); backe(c, -88, 92, 42, pust);
      schnabel(c, w, holen);
    });
    finger(c, t, wachsam, zitter);
  });
}
function auge(c, x, y, r, offen, blick, hell) {
  const o = clamp(offen, 0, 1.04), k = ell(x, y, r);
  if (hell) glow(c, x, y, r * 1.75, "255,206,60", 0.6 * smooth((o - 0.4) / 0.5));
  shape(c, k, "#ffcb2b", null);
  inside(c, k, () => {
    c.fillStyle = "#ff9f1a"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = "#ffd83a"; c.beginPath(); c.arc(x + 3, y + 4, r * 0.86, 0, TAU); c.fill(); c.fillStyle = "#fff08a"; c.beginPath(); c.arc(x + 8, y + 12, r * 0.62, 0, TAU); c.fill();
    const px = x + blick[0] * r * 0.32, py = y + blick[1] * r * 0.4, q = r * (hell ? 0.4 : 0.42); c.fillStyle = INK; c.beginPath(); c.arc(px, py, q, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px + q * 0.34, py - q * 0.4, q * 0.32, 0, TAU); c.fill(); c.beginPath(); c.arc(px - q * 0.36, py + q * 0.36, q * 0.15, 0, TAU); c.fill();
    if (o < 0.99) { const ly = y - r + 2 * r * (1 - o) * 0.97; shape(c, z => { z.moveTo(x - r - 9, y - r - 9); z.lineTo(x + r + 9, y - r - 9); z.lineTo(x + r + 9, ly - 6); z.quadraticCurveTo(x, ly + 14, x - r - 9, ly - 6); z.closePath(); }, "#d28e52", INK, 7); c.beginPath(); c.moveTo(x - r * 0.72, ly - 24); c.quadraticCurveTo(x, ly - 8, x + r * 0.72, ly - 24); strich(c, 5, GEFD); }
  });
  shape(c, k, null, INK, 13); shape(c, ell(x, y, r + 1), null, "#d8433c", 5.5); // runde Lesebrille
}
/** Aufgeblasene Backe, drückt von unten gegen die Brille */
function backe(c, x, y, r, k) {
  if (k < 0.05) return; at(c, x, y, 0, 0.55 + 0.45 * k, () => { const p = ell(0, 0, r, r * 0.88);
    shape(c, p, "#ffd9a0", INK, 6); inside(c, p, () => { c.fillStyle = "#e9a566"; c.beginPath(); c.ellipse(0, r * 0.86, r * 1.2, r * 0.6, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(240,96,84,.5)"; c.beginPath(); c.ellipse(0, r * 0.12, r * 0.55, r * 0.4, 0, 0, TAU); c.fill(); }); shape(c, p, null, INK, 6);
    c.beginPath(); c.arc(0, 0, r * 0.68, -2.5, -1.75); strich(c, 7, "#fff3d6"); });
}
/** Schnabel, ganz zu sehen und zur runden Pustöffnung gespitzt: er zeigt nach rechts unten, dorthin weht es */
function schnabel(c, w, holen) {
  const s = k => { k.moveTo(16, 2); k.bezierCurveTo(58, 2, 74, 50, 98, 90); k.bezierCurveTo(100, 106, 90, 118, 72, 122); k.bezierCurveTo(20, 122, -24, 88, -22, 48); k.bezierCurveTo(-20, 18, -4, 4, 16, 2); k.closePath(); };
  shape(c, s, "#f5922f", INK, 7); inside(c, s, () => { c.fillStyle = "#cf641f"; c.beginPath(); c.moveTo(-40, 24); c.quadraticCurveTo(20, 88, 90, 98); c.lineTo(60, 150); c.lineTo(-40, 130); c.fill(); }); shape(c, s, null, INK, 7);
  c.beginPath(); c.moveTo(26, 18); c.quadraticCurveTo(50, 28, 64, 58); strich(c, 9, "#ffcf7c");
  c.beginPath(); c.moveTo(74, 96); c.quadraticCurveTo(40, 90, 8, 62); strich(c, 5.5, INK); c.fillStyle = "#8a3a1c"; c.beginPath(); c.ellipse(14, 38, 4.5, 8, -0.5, 0, TAU); c.fill();
  const o = 0.25 + 0.75 * Math.max(w, holen * 0.5);
  at(c, 86, 107, 0.76, 1, () => { shape(c, ell(0, 0, 8 + 14 * o, 27), "#f9a63f", INK, 6); if (o > 0.3) shape(c, ell(3, 0, 13 * o, 17), "#5a1530", INK, 4); else { c.beginPath(); c.moveTo(2, -16); c.lineTo(2, 16); strich(c, 5, INK); } });
}
/** Linker Flügel, an der Schulter angesetzt: weiche Flügelhand, eine Feder steht als Zeigefinger neben dem Schnabel */
function finger(c, t, k, z) {
  const hoch = mix(225, 0, k), y = hoch + z, HF = "#b56b40", HL = "#d98f57", SP = "#ffdca6";
  // Zeigefinger zuerst, seine Wurzel steckt in der Hand
  at(c, -36, 200 + y, 0.07, 1, () => {
    const f = q => { q.moveTo(-34, 24); q.bezierCurveTo(-38, -30, -42, -70, -36, -108); q.bezierCurveTo(-32, -140, -10, -164, 8, -172); q.bezierCurveTo(17, -175, 22, -170, 26, -160); q.bezierCurveTo(36, -134, 36, -112, 33, -92); q.quadraticCurveTo(25, -88, 25, -80); q.quadraticCurveTo(31, -76, 32, -68); q.bezierCurveTo(33, -40, 32, -10, 34, 24); q.closePath(); };
    shape(c, f, HF, INK, 7); inside(c, f, () => {
      c.fillStyle = HL; c.beginPath(); c.moveTo(-60, -40); c.lineTo(-60, -200); c.lineTo(0, -200); c.bezierCurveTo(-18, -140, -22, -80, -38, -40); c.fill();
      c.fillStyle = SP; c.beginPath(); c.moveTo(-50, -200); c.lineTo(50, -200); c.lineTo(50, -138); c.quadraticCurveTo(30, -122, 14, -136); c.quadraticCurveTo(2, -118, -12, -130); c.quadraticCurveTo(-26, -112, -50, -122); c.fill();
      c.beginPath(); for (const [a, d] of [[-8, -92], [10, -72], [-8, -52]]) { c.moveTo(a - 9, d); c.quadraticCurveTo(a, d + 11, a + 9, d); } strich(c, 5, GEFD);
    }); shape(c, f, null, INK, 7);
  });
  // Arm und Hand in einem Zug: Schulter bleibt, nur die Hand hebt sich
  const arm = q => { q.moveTo(-138, 112); q.bezierCurveTo(-210, 92, -262, 150, -254, 222); q.bezierCurveTo(-250, 262, -210, 284, -160, 274); q.lineTo(-70, 262 + y); q.bezierCurveTo(-30, 264 + y, 0, 256 + y, 2, 214 + y); q.bezierCurveTo(4, 176 + y, -16, 160 + y, -44, 164 + y); q.bezierCurveTo(-66, 168 + y, -92, 176 + y * 0.4, -112, 164 + y * 0.2); q.bezierCurveTo(-120, 150, -122, 126, -138, 112); q.closePath(); };
  shape(c, arm, GEFD, INK, 7); inside(c, arm, () => {
    c.fillStyle = HF; c.beginPath(); c.moveTo(-290, 80); c.lineTo(-100, 80); c.bezierCurveTo(-110, 150, -80, 150 + y, 30, 140 + y); c.lineTo(30, 246 + y); c.bezierCurveTo(-60, 256 + y, -160, 236, -290, 200); c.fill();
    c.beginPath(); for (const [a, b] of [[-222, 150], [-182, 146], [-204, 178], [-164, 176]]) { c.moveTo(a - 13, b); c.quadraticCurveTo(a, b + 15, a + 13, b); } strich(c, 5, GEFH);
  }); shape(c, arm, null, INK, 7);
  // Übergang ohne Kante: der Finger wächst aus der Hand
  c.fillStyle = HF; c.beginPath(); c.moveTo(-58, 152 + y); c.lineTo(-4, 152 + y); c.lineTo(-8, 190 + y); c.lineTo(-60, 190 + y); c.fill();
  // drei rund eingerollte Federfinger, nach links offen: sie wachsen aus der Hand
  for (const [d, l] of [[238, 14], [210, 23], [181, 20]]) {
    const g = q => { q.moveTo(-40, d - 15 + y); q.lineTo(l - 14, d - 16 + y); q.bezierCurveTo(l + 9, d - 16 + y, l + 9, d + 16 + y, l - 14, d + 16 + y); q.lineTo(-40, d + 15 + y); };
    c.beginPath(); g(c); c.fillStyle = HF; c.fill(); inside(c, g, () => { c.fillStyle = HL; c.fillRect(-40, d - 16 + y, 90, 11); c.fillStyle = SP; c.beginPath(); c.ellipse(l + 5, d + y, 19, 22, 0, 0, TAU); c.fill(); }); c.beginPath(); g(c); strich(c, 6, INK);
  }
}
function pult(b) {
  b.save(); b.translate(M, 0);
  const p = k => { k.moveTo(-206, 262); k.lineTo(206, 262); k.lineTo(188, 334); k.lineTo(-188, 334); k.closePath(); };
  shape(b, p, "#9c3f33", INK, 7); inside(b, p, () => { b.fillStyle = "#7a2b2e"; b.fillRect(-210, 316, 420, 20); for (const x of [-136, 136]) { shape(b, box(x - 42, 274, 84, 38, 8), "#7f2f2f", INK, 4); b.fillStyle = "#c8694a"; b.fillRect(x - 36, 305, 72, 4); } });
  shape(b, box(-224, 244, 448, 22, 9), "#d0744b", INK, 7); b.fillStyle = "#f7b67c"; b.fillRect(-212, 248, 424, 5);
  at(b, 0, 290, -0.035, 1, () => { shape(b, box(-66, -27, 132, 54, 9), "#fff3d2", INK, 6); b.font = "40px 'Lilita One'"; b.textAlign = "center"; b.textBaseline = "middle"; b.fillStyle = "#8c2f38"; b.fillText("Psst", 0, 2); });
  buecher(b, -168, 245, [[82, 19, "#1f9a63", 0], [70, 16, "#d8483f", 6]]);
  b.restore();
}

// ---------- Wind ----------
// Ein einziger, weicher Stoß: rund an der Pustöffnung, breit über Ball und Gegnerin, ohne Kontur und ohne Spitze
const BAHN = [[M + 80, 115], [1085, 205], [1290, 285], [1440, 500]];
const bez = u => { const v = 1 - u, f = i => v ** 3 * BAHN[0][i] + 3 * v * v * u * BAHN[1][i] + 3 * v * u * u * BAHN[2][i] + u ** 3 * BAHN[3][i], g = i => v * v * (BAHN[1][i] - BAHN[0][i]) + 2 * v * u * (BAHN[2][i] - BAHN[1][i]) + u * u * (BAHN[3][i] - BAHN[2][i]), q = Math.atan2(g(1), g(0)); return [f(0), f(1), q]; };
const weite = u => 24 + 127 * u ** 0.95;
/** Punkt im Stoß: u längs, v quer (-1 oben bis 1 unten) */
const luft = (u, v) => { const [x, y, q] = bez(Math.min(u, 1)), w = weite(u) * v, l = Math.max(0, u - 1) * 520; return [x - Math.sin(q) * w + Math.cos(q) * l, y + Math.cos(q) * w + Math.sin(q) * l]; };
const zug = (c, a, b, v, n = 26) => { for (let i = 0; i <= n; i++) { const [x, y] = luft(mix(a, b, i / n), v); c[i ? "lineTo" : "moveTo"](x, y); } };
function windstoss(c, t, w, an, weg, b) {
  if (w < 0.02 || an <= 0) return; c.save(); c.globalAlpha *= w; c.lineCap = c.lineJoin = "round";
  const ver = (a, x) => { const g = c.createRadialGradient(...BAHN[0], 0, ...BAHN[0], 715 * an + 1); g.addColorStop(0, `rgba(${x},${a})`); g.addColorStop(0.5, `rgba(${x},${a * 0.8})`); g.addColorStop(0.8, `rgba(${x},${a * 0.55})`); g.addColorStop(1, `rgba(${x},0)`); return g; };
  // weicher Körper aus ineinanderliegenden Hüllen
  for (const [k, a] of [[1.16, 0.2], [0.98, 0.26], [0.8, 0.26], [0.58, 0.26], [0.34, 0.3]]) { c.beginPath(); zug(c, weg * 0.5, 1.15, -k); for (let i = 26; i >= 0; i--) c.lineTo(...luft(mix(weg * 0.5, 1.15, i / 26), k + 0.03 * Math.sin(i - t * 9))); c.closePath(); c.fillStyle = ver(a, "214,240,255"); c.fill(); }
  // rund um den Ball ist der Strahl blau abgedunkelt und frei von Luftbahnen
  const hof = c.createRadialGradient(b.x, b.y, 20, b.x, b.y, 104); hof.addColorStop(0, "rgba(58,96,150,.6)"); hof.addColorStop(0.5, "rgba(70,112,165,.42)"); hof.addColorStop(1, "rgba(60,100,170,0)"); c.fillStyle = hof; c.beginPath(); c.arc(b.x, b.y, 104, 0, TAU); c.fill();
  c.beginPath(); c.rect(600, -300, 1300, 1100); c.arc(b.x, b.y, 74, 0, TAU, true); c.clip("evenodd");
  // Luftbahnen: dünn anfangen, anschwellen, auslaufen; drei enden in einem Kringel
  const bahn = (a, b, v, br, kr, i) => { b = Math.min(b, an * 1.2); if (b <= a) return; const pkt = []; for (let j = 0; j <= 30; j++) { const u = mix(a, b, j / 30), s = Math.sin(u * 7 - t * 11 + i) * 0.035; pkt.push(luft(u, v + s)); }
    if (kr) { const [x, y] = pkt[30], [x0, y0] = pkt[28], q = Math.atan2(y - y0, x - x0), s = Math.sign(kr), R = Math.abs(kr); const cx = x - Math.sin(q) * R * s, cy = y + Math.cos(q) * R * s; for (let j = 1; j <= 34; j++) { const z = j / 34, rr = R * (1 - z * 0.72), a2 = q - s * Math.PI / 2 + s * z * 7.4; pkt.push([cx + Math.cos(a2) * rr, cy + Math.sin(a2) * rr]); } }
    const n = pkt.length - 1, l = [], r = []; pkt.forEach(([x, y], j) => { const p = pkt[Math.max(0, j - 1)], q = pkt[Math.min(n, j + 1)], m = Math.atan2(q[1] - p[1], q[0] - p[0]), h = br * Math.sin(Math.PI * clamp(j / n * 0.93 + 0.05, 0, 1)) ** 0.8 / 2; l.push([x + Math.sin(m) * h, y - Math.cos(m) * h]); r.unshift([x - Math.sin(m) * h, y + Math.cos(m) * h]); });
    c.beginPath(); poly([...l, ...r])(c); c.fillStyle = "rgba(255,255,255,.88)"; c.fill(); };
[[0.02, 0.86, -0.98, 16, -26], [0.05, 0.6, -0.45, 13, 0], [0.02, 0.56, 0.05, 13, 0], [0.12, 1.02, 0.5, 14, 0], [0.02, 0.8, 0.92, 16, 25]].forEach((q, i) => bahn(...q, i));
  c.restore();
}
function blatt(c, x, y, r, s, k) { at(c, x, y, r, s, () => { shape(c, q => { q.moveTo(-24, -30); q.quadraticCurveTo(0, -30 - k, 24, -28); q.quadraticCurveTo(24 + k, 0, 22, 30); q.quadraticCurveTo(0, 30 + k, -24, 28); q.quadraticCurveTo(-24 + k, 0, -24, -30); q.closePath(); }, "#fff8e2", INK, 5); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-14, -16 + i * 11); c.lineTo(i === 3 ? 2 : 13, -16 + i * 11); } strich(c, 4, "#c79a76"); }); }
function blaetter(c, t, p) {
  const l = [[1352, 118, 1.25], [1690, 96, 1.4]];
  const v = p.u - 2, a = clamp((p.u - PSST) / 0.1, 0, 1) * clamp((ENDE + 0.2 - p.u) / 0.3, 0, 1); if (a <= 0) return;
  c.save(); c.globalAlpha *= a; l.forEach(([x, y, s], i) => { const X = x + v * (430 + i * 22), Y = y + v * 60 + Math.sin(v * 7 + i) * 14, q = 0.5 + i * 0.83 + v * 4; c.beginPath(); c.moveTo(X - 92, Y - 14); c.quadraticCurveTo(X - 60, Y - 22, X - 36, Y - 8); c.moveTo(X - 78, Y + 10); c.lineTo(X - 40, Y + 10); strich(c, 5, "rgba(255,253,240,.85)"); blatt(c, X, Y, q, s, 9 * Math.sin(v * 9 + i * 2)); }); c.restore();
}

// ---------- Lärm und Flug ----------
function knallstern(c, k) {
  if (k < 0 || k > 1.05) return; const g = K.back(k / 0.12) * (1 - smooth((k - 0.8) / 0.25)); if (g <= 0) return;
  at(c, SCHUSS[0] + 6, SCHUSS[1] + 34, 0.12, g, () => { const s = f => q => { for (let i = 0; i < 22; i++) { const w = i * Math.PI / 11, d = (i % 2 ? 36 : 66 + (i * 29 % 24)) * f; q[i ? "lineTo" : "moveTo"](Math.cos(w) * d, Math.sin(w) * d * 0.94); } q.closePath(); }; shape(c, s(1), "#ff5a36", INK, 7); shape(c, s(0.68), "#ffd43d", null); shape(c, s(0.36), "#fffbe6", null); });
}
/** Schallwellen sitzen konzentrisch am Knallstern, werden nach außen dünner und blasser und zielen aufs Eulenohr */
function laerm(c, k, t) {
  if (k < 0 || k > 1.15) return; const a = clamp((1.15 - k) / 0.3, 0, 1), X = SCHUSS[0] + 6, Y = SCHUSS[1] + 34, w0 = Math.atan2(-160 - Y, 622 - X); c.save(); c.globalAlpha *= a; c.lineCap = "round"; const g = c.globalAlpha;
  for (let i = 0; i < 4; i++) {
    const d = 106 + i * 37 + Math.sin(t * 14 - i) * 3; if (d > k * 1500) continue;
    c.globalAlpha = g * [1, 1, 0.9, 0.7][i]; c.beginPath(); c.arc(X, Y, d, w0 - 0.46, w0 + 0.46); strich(c, [23, 18, 12, 8][i], [INK, INK, "#7a3230", "#a8583a"][i]); strich(c, [13, 9.5, 6, 3.5][i], ["#ff5a36", "#ff9a3a", "#ffd25a", "#fff0b8"][i]);
  }
  // das Ohr zuckt
  c.globalAlpha = g; for (const q of [2.35, 2.85, 3.35]) { c.beginPath(); c.moveTo(622 + Math.cos(q) * 24, -160 + Math.sin(q) * 24); c.lineTo(622 + Math.cos(q) * 46, -160 + Math.sin(q) * 46); strich(c, 14, INK); strich(c, 6, "#ffd25a"); }
  c.restore();
}
const steig = u => [mix(SCHUSS[0], KNICK[0], u), mix(SCHUSS[1], KNICK[1], u) - Math.sin(u * Math.PI) * 26];
/** Beim Schuss ein Schweif, im Stoß zwei kurze Windbögen hinter dem Ball */
function spur(c, u, b) {
  if (u < KNALL || u > 2.6 || !b) return; const s = u < PSST, k = s ? clamp((u - KNALL) / (PSST - KNALL), 0, 1) : 0, A = s ? steig(Math.max(0, k - 0.2)) : KNICK, q = Math.atan2(b.y - A[1], b.x - A[0]), l = Math.min(136, Math.hypot(b.x - A[0], b.y - A[1]));
  c.save(); c.globalAlpha *= clamp((2.6 - u) / 0.2, 0, 1);
  if (l > 30) at(c, b.x, b.y, q, 1, () => {
    if (s) { const z = d => k2 => { k2.moveTo(0, -23 - d); k2.quadraticCurveTo(-l * 0.5, -15 - d, -l - d * 2, 0); k2.quadraticCurveTo(-l * 0.5, 15 + d, 0, 23 + d); k2.closePath(); }; shape(c, z(0), "#ffc931", INK, 7); c.beginPath(); z(-11)(c); c.fillStyle = "#fff3b0"; c.fill(); }
    else for (const [d, h, w] of [[50, 0.72, 9], [70, 0.5, 7]]) { c.beginPath(); c.arc(0, 0, d, Math.PI - h, Math.PI + h); strich(c, w + 9, INK); strich(c, w, "#e6f7ff"); }
  });
  c.restore();
}
/** Ball ein Fünftel größer als sonst, damit er im Wind die Hauptsache bleibt */
const ball = (c, b) => { c.fillStyle = INK; c.beginPath(); c.arc(b.x, b.y, 35, 0, TAU); c.fill(); K.drawBall(c, "classic", b.x, b.y, 30, b.a || 0, 1, null, { t: 0 }); };

// ---------- Schnecke ----------
/** Lautstärke-Anzeige: jeder laute Moment öffnet ein Auge mehr und hebt das Schild */
function schnecke(c, x, t, weh, u) {
  const zu = 1 - smooth((u - 3.4) / 0.7), e = [Math.max(0.45 * smooth((u - 0.6) / 0.1), smooth((u - KNALL - 0.06) / 0.1)) * zu, smooth((u - PSST) / 0.12) * zu], hub = 9 * (e[0] + e[1]) + 9 * e[1];
  at(c, x, G + 42, 0, 1.06, () => {
    c.fillStyle = "rgba(70,20,40,.25)"; c.beginPath(); c.ellipse(0, 6, 86, 10, 0, 0, TAU); c.fill();
    shape(c, k => { k.moveTo(-84, 4); k.quadraticCurveTo(-50, -26, 0, -20); k.lineTo(34, -22); k.bezierCurveTo(48, -40, 40, -62, 58, -76); k.bezierCurveTo(82, -92, 106, -66, 96, -42); k.bezierCurveTo(88, -18, 86, 4, 60, 4); k.closePath(); }, "#f3b9a0", INK, 6);
    // Schild: hier wird geschlichen
    at(c, -40, -70 - hub, -0.1 + Math.sin(t * 1.6) * 0.03, 1, () => { c.beginPath(); c.moveTo(0, 20 + hub); c.lineTo(0, -60); strich(c, 15, INK); strich(c, 7, "#e3a45c"); shape(c, ell(0, -92, 47), "#e2433b", INK, 6); shape(c, ell(0, -92, 34), "#fffaf0", null); shape(c, poly([[-22, -101], [-11, -101], [3, -114], [3, -70], [-11, -83], [-22, -83]]), INK, null); c.beginPath(); c.arc(4, -92, 11, -0.9, 0.9); c.moveTo(4 + 20 * Math.cos(0.9), -92 - 20 * Math.sin(0.9)); c.arc(4, -92, 20, -0.9, 0.9); strich(c, 5, INK); c.beginPath(); c.moveTo(-27, -119); c.lineTo(27, -65); strich(c, 10, "#e2433b"); });
    shape(c, ell(-14, -48, 42, 38, -0.1), "#8a5fc0", INK, 6); c.fillStyle = "#b48be0"; c.beginPath(); c.ellipse(-26, -66, 20, 10, -0.5, 0, TAU); c.fill();
    c.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = 32 - a * 2.5, X = -14 + Math.cos(a + 0.4) * r, Y = -47 + Math.sin(a + 0.4) * r * 0.92; if (a) c.lineTo(X, Y); else c.moveTo(X, Y); } strich(c, 5.5, "#4d2f7d");
    // karierter Filzpantoffel mit Bommel
    const pa = k => { k.moveTo(20, 12); k.bezierCurveTo(10, 0, 12, -14, 18, -24); k.quadraticCurveTo(50, -10, 86, -32); k.bezierCurveTo(116, -36, 146, -24, 146, -2); k.quadraticCurveTo(146, 12, 134, 12); k.closePath(); };
    shape(c, pa, "#d8483f", INK, 6); inside(c, pa, () => { c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(16 + i * 20, -34); c.lineTo(24 + i * 20, 14); } c.moveTo(136, -34); c.lineTo(144, 14); c.moveTo(0, -10); c.lineTo(150, -10); strich(c, 4, "#ffb072"); c.fillStyle = "#fff3d2"; c.fillRect(0, 5, 150, 8); }); shape(c, pa, null, INK, 6); shape(c, ell(118, -34, 10), "#fff3d2", INK, 5);
    // Fühler vom Wind nach vorn geweht, zufriedener Blick
    const f = weh * 20; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(74 + s * 11, -78); c.quadraticCurveTo(74 + s * 14, -100, 74 + s * 17 + f, -110 + f * 0.4); strich(c, 13, INK); strich(c, 5, "#f3b9a0"); shape(c, ell(74 + s * 17 + f, -112 + f * 0.4, 7), "#f3b9a0", INK, 4.5); }
    [-1, 1].forEach((s, i) => { const X = 74 + s * 12, o = e[i]; if (o < 0.1) { c.beginPath(); c.arc(X, -62, 7, 0.15, Math.PI - 0.15); strich(c, 5, INK); return; }
      const a = ell(X, -62, 11, 12 * o); shape(c, a, "#fff", INK, 4); inside(c, a, () => { c.fillStyle = INK; c.beginPath(); c.arc(X - 4, -62, 5, 0, TAU); c.fill(); }); c.beginPath(); c.moveTo(X - s * 9, -62 - 9 * o); c.lineTo(X + s * 10, -66 - 13 * o); strich(c, 5, INK); });
    const m = e[1] * 11; c.beginPath(); c.moveTo(68, -42 + m * 0.3); c.quadraticCurveTo(77, -34 - m, 87, -43 + m * 0.3); strich(c, 4.5, INK); // erst zufrieden, dann beleidigt
  });
}

// ---------- Köpfe ----------
const HR = 54, augen = (x, d) => [-1, 1].map(s => x + d * HR * 0.14 + s * HR * 0.27);
/** Kalle ertappt: große Augen zur Eule, offener Mund */
function ertappt(c, x, y, k) {
  if (k <= 0) return; const A = augen(x, 1), fx = x + HR * 0.14;
  A.forEach((ex, i) => { const q = 17.5 * (0.7 + 0.3 * k); shape(c, ell(ex + (i ? 3 : -3), y - 3, q, q * 1.14), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(ex + (i ? 6 : 0), y - 11, 5.6, 0, TAU); c.fill(); });
  c.lineCap = "round"; c.beginPath(); A.forEach((ex, i) => { const s = i ? 1 : -1; c.moveTo(ex + s * 3 - 12, y - 31 - (i ? 5 : -1)); c.quadraticCurveTo(ex + s * 3, y - 40, ex + s * 3 + 12, y - 31 + (i ? 1 : -5)); }); strich(c, 6.5, INK);
  shape(c, ell(fx, y + 30, 11, 13), "#7a1f2b", INK, 4.5); c.fillStyle = "#ff8b8b"; c.beginPath(); c.ellipse(fx, y + 38, 6.5, 4, 0, 0, TAU); c.fill();
}
const GX = u => mix(1262 + 250 * K.eo((u - PSST - 0.06) / 0.75), 1262, smooth((u - 3.2) / 1));
/** Nala wird hier gezeichnet, damit sie wirklich nach hinten kippt */
function nala(c, t, p, b) {
  const x = GX(p.u), k = p.w, kipp = 0.5 * k + Math.sin(t * 22) * 0.02 * k, y = -HR - 8, haut = "#8d5a3b";
  c.fillStyle = "rgba(20,6,40,.34)"; c.beginPath(); c.ellipse(x + 10 * k, G + 3, 56, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 10 * k, G + 3, 60, 10, 0, 0, TAU); strich(c, 3.5, "#25c9e8");
  at(c, x, G + 6, kipp, 1, () => {
    // Haarband-Enden wehen waagerecht nach hinten
    if (k > 0.05) for (const [dy, l, f] of [[8, 66, "#25a862"], [-6, 84, "#3ddc84"]]) at(c, 44, y - 24 + dy, -kipp + 0.1, 1, () => { const z = q => Math.sin(q * 5 - t * 17 + dy) * 9 * q * k, L = l * k, q = c2 => { for (let i = 0; i <= 12; i++) c2[i ? "lineTo" : "moveTo"](L * i / 12, z(i / 12) - 8 - i * 0.3); c2.lineTo(L * 0.86, z(0.95)); for (let i = 12; i >= 0; i--) c2.lineTo(L * i / 12, z(i / 12) + 8 + i * 0.3); c2.closePath(); }; shape(c, q, f, "#fff", 13); shape(c, q, f, INK, 5); });
    K.drawHead(c, "nala", 0, y, HR, { dir: -1, look: Math.atan2(b.y - G + HR, b.x - x), t, blink: k > 0.3 });
    if (k > 0.3) { // zugekniffen, Mund flattert
      const g = c.createRadialGradient(-HR * 0.35, y - HR * 0.4, HR * 0.1, 0, y, HR * 1.05); g.addColorStop(0, K.shade(haut, 0.25)); g.addColorStop(0.7, haut); g.addColorStop(1, K.shade(haut, -0.22));
      c.fillStyle = g; c.beginPath(); c.rect(-37, y - 17, 56, 60); c.save(); c.clip(); c.beginPath(); c.arc(0, y, HR - 7, 0, TAU); c.fill(); c.restore();
      const A = augen(0, -1); c.beginPath(); A.forEach((ex, i) => { const s = i ? -1 : 1; c.moveTo(ex - s * 9, y - 11); c.lineTo(ex + s * 7, y - 2); c.lineTo(ex - s * 9, y + 7); }); strich(c, 6, INK);
      shape(c, q => { q.moveTo(-24, y + 20); q.quadraticCurveTo(-6, y + 13, 14, y + 19); q.quadraticCurveTo(22, y + 28 + Math.sin(t * 26) * 2, 12, y + 36); q.quadraticCurveTo(-6, y + 42, -20, y + 35); q.closePath(); }, "#7a1f2b", INK, 4.5); c.fillStyle = "#fff"; c.fillRect(-17, y + 20, 26, 5);
    }
    K.drawWornShoe(c, undefined, -8 - 14 * k, -4 + 2 * k, 21, -1, "#25c9e8", 0.1 * k, t);
  });
}

export default {
  name: "Psst im Lesesaal", satz: "Wer zu laut schießt, weckt die Eule. Ihr Psst pustet Ball und Köpfe quer durchs Feld.",
  zeit: 2,
  arena: {
    bg(b, R) { b.lineJoin = b.lineCap = "round"; kuppel(b, R); regale(b, R); leiter(b, 118, 318, 330, 26); laeufer(b, R); },
    mid(c, s) {
      const t = s.t, p = phase(t), a = wach(p.u); c.save(); c.lineJoin = c.lineCap = "round";
      NISCHE.forEach(([x, k], i) => maus(c, x + (x > M ? -6 : 0), ry(k + 1, x) - 8, t, i, x > M ? p.w : 0, x > M ? 1.38 : 1.12));
      for (const [x, z] of LAMPEN) glow(c, x + z * p.w * 60, 215, 170, "255,214,120", 0.42);
      inside(c, box(M - 420, -300, 840, 618, 0), () => eule(c, t, a, p));   // unten verdeckt vom Pult
      blit(c, layer("psst-moebel", -20, 190, W + 20, FT + 8, b => { tisch(b, 122, 566); tisch(b, 1158, 1650); buecher(b, 334, 262, [[88, 17, "#d8483f", 0], [74, 15, "#e9b44c", -5], [80, 15, "#4b6fb5", 4]]); buecher(b, 1236, 262, [[86, 17, "#4b6fb5", 0], [76, 16, "#d8483f", 6]]); }));
      for (const [x, z] of LAMPEN) lampe(c, x, z * p.w, t);
      blit(c, layer("psst-pult", M - 240, 190, M + 240, FT + 10, pult));
      c.restore();
    },
  },
  lage(t) {
    const { u } = phase(t); let b, a = u * 4;
    if (u < KNALL) { const h = Math.abs(Math.sin(u / 0.65 * Math.PI)); b = [SCHUSS[0] - 14 * (1 - u / KNALL), 612 - h * 70]; }
    else if (u < PSST) b = steig((u - KNALL) / (PSST - KNALL)); else if (u < 2.5) { const k = clamp((u - PSST) / 0.34, 0, 1), g = clamp((u - 2) / 0.5, 0, 1); b = [mix(KNICK[0], ZIEL[0], k) + g * 330, mix(KNICK[1], ZIEL[1], k * (0.6 + 0.4 * k)) + g * g * 150]; } else { const k = smooth((u - 2.5) / 1.9); b = [mix(1682, SCHUSS[0] - 14, k), 612 - Math.abs(Math.sin(k * 9)) * 90 * (1 - k)]; }
    return { p: [{ x: 452, dir: 1, kick: u > KNALL - 0.05 && u < 2.3 ? 0.75 : 0, mood: "" }, { x: -900, dir: -1, vx: 0 }], b: { x: b[0], y: b[1], a } };
  },
  hinten(c, s) {
    const t = s.t, p = phase(t), an = clamp((p.u - PSST) / 0.24, 0, 1), weg = smooth((p.u - ENDE + 0.15) / 0.4); c.save(); c.lineJoin = c.lineCap = "round";
    laerm(c, p.knall, t); schnecke(c, 850, t, p.w * 0.4, p.u);
    windstoss(c, t, p.w, an, weg, s.b); blaetter(c, t, p);
    nala(c, t, p, s.b); spur(c, p.u, s.b); knallstern(c, p.knall);
    if (p.w > 0.05) { c.globalAlpha *= p.w; for (const q of [5, 0]) for (let i = 0; i < 4; i++) { const k = (t * 2.2 + i / 4) % 1; c.fillStyle = q ? INK : "#fbe3bb"; c.beginPath(); c.arc(GX(p.u) - 62 - k * 34, G + 6 - k * 10 - (i % 2) * 5, 4 + 10 * Math.sin(k * Math.PI) + q * 0.9, 0, TAU); c.fill(); } }
    c.restore();
  },
  vorn(c, s) {
    const p = phase(s.t), A = s.p?.[0]; if (!A) return; c.save(); c.lineJoin = c.lineCap = "round"; if (s.b && p.u > PSST && p.u < 2.6) ball(c, s.b);
    if (p.knall > 0.08 && p.u < 3.2) ertappt(c, A.x, A.y, K.back((p.knall - 0.08) / 0.2)); c.restore();
  },
};
