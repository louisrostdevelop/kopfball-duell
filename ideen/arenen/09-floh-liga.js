// Floh-Liga: Das Feld ist der helle Rücken eines riesigen Hundes. Links genießt der Kopf, auf dem Halsband sitzt die Fankurve
// der Flöhe, rechts Hüfte und Schwanz. Wo eine rosa Juckstelle anschwillt, kratzt gleich die Hinterpfote und schleudert alles hoch.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, mix, poly, rng, shape, smooth, strich } = K;

// ---------- Farben ----------
const F = { hell: "#ffd08a", licht: "#f6b565", fell: "#e89c4c", tief: "#c97733", dunkel: "#9c5426", ohr: "#8a4722", creme: "#fff0d2", rosa: "#ff9db0", rosaT: "#e8708d", tuerkis: "#19b8b4", tuerkisT: "#0c8389", tuerkisH: "#6fe6da", rost: "#c06a33", rostH: "#dc8a4a", rostT: "#8b4420", jucken: "#f79aa6" };
const LINIE = "#6b3517";                                  // weiche Innenlinien im Fell

// ---------- Zeitplan der Mechanik ----------
const TAKT = 3.2, KICK = 1.55, XK = 985, XB = 1482;       // Kreis A (Mitte) löst bei KICK aus, dann meldet sich Kreis B
const phase = t => ((t % TAKT) + TAKT) % TAKT;
/** 0 = Bein angezogen an der Hüfte, 1 = Pfote kratzt in der Juckstelle */
const hub = t => { const u = phase(t) - KICK; return u < 0 ? 0 : u < 0.16 ? eo(u / 0.16) : u < 0.95 ? 1 : 1 - smooth((u - 0.95) / 0.45); };

// ---------- Kleinteile ----------
/** Haarbüschel wie Schilf: n Halme aus einem Punkt */
function bueschel(c, x, y, h, n, seed, f1, f2, lw = 4) {
  const r = rng(seed), l = [];
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; l.push([u, h * (1 - 0.42 * Math.abs(u)) * r(0.82, 1.12), i]); }
  l.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  for (const [u, hh, i] of l) { const bx = x + u * h * 0.26, tx = x + u * h * 0.72 + h * 0.16, b = h * 0.2;
    shape(c, k => { k.moveTo(bx - b, y); k.quadraticCurveTo(bx - b + u * h * 0.1, y - hh * 0.6, tx, y - hh); k.quadraticCurveTo(bx + b + u * h * 0.3, y - hh * 0.5, bx + b, y); }, i % 2 ? f1 : f2, INK, lw); }
}
/** kleine Fellmarke: drei gebogene Haare */
const haare = (c, x, y, k, col, lw = 3) => { c.beginPath(); for (const [dx, h] of [[-9, 9], [0, 14], [9, 10]]) { c.moveTo(x + dx * k, y); c.quadraticCurveTo(x + (dx + 1) * k, y + h * 0.7 * k, x + (dx + 7) * k, y + h * k); } strich(c, lw * k, col); };

/** Floh: runder Bauch, sechs Beinchen, große Augen. o: farbe, schal, arm (0..1 hoch), blick, mund */
function floh(c, x, y, r, o = {}) {
  at(c, x, y, o.rot || 0, r / 24, () => {
    const f = o.farbe || "#7a3f6d", a = o.arm ?? 0.5;
    c.lineCap = "round";
    c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 9, 17); c.lineTo(d * 13, 27); c.lineTo(d * 19, 27); c.moveTo(d * 19, 4); c.quadraticCurveTo(d * 31, 4 - a * 6, d * (30 - a * 2), 8 - a * 30); } strich(c, 6.5, INK);
    c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 7, -18); c.quadraticCurveTo(d * 9, -31, d * 17, -32); } strich(c, 4.5, INK);
    for (const d of [-1, 1]) shape(c, ell(d * 17, -32, 4), F.rosa, INK, 2.5);
    shape(c, ell(0, 0, 23, 22), f, INK, 4.5);
    inside(c, ell(0, 0, 21, 20), () => { c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.ellipse(-7, -12, 16, 10, -0.4, 0, TAU); c.fill(); c.fillStyle = "rgba(20,0,40,.22)"; c.beginPath(); c.ellipse(3, 19, 24, 9, 0, 0, TAU); c.fill(); });
    if (o.schal) { shape(c, k => { k.moveTo(-20, 10); k.quadraticCurveTo(0, 21, 20, 10); k.lineTo(19, 17); k.quadraticCurveTo(0, 28, -19, 17); k.closePath(); }, o.schal, INK, 3); }
    const b = o.blick ?? 0.35;
    for (const d of [-8.5, 8.5]) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(d, -5, 7.6, 8.6, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(d + b * 7, -6 + (o.hoch || 0) * -2, 3.8, 0, TAU); c.fill(); }
    if (o.mund !== 0) { c.fillStyle = "#5b1630"; c.beginPath(); c.moveTo(-7, 5); c.quadraticCurveTo(0, 7, 7, 5); c.quadraticCurveTo(5, 14, 0, 14); c.quadraticCurveTo(-5, 14, -7, 5); c.fill(); }
  });
}
const wimpel = (c, x, y, h, col, w) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); strich(c, 6, INK); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); strich(c, 2.5, F.creme); shape(c, k => { k.moveTo(x, y - h); k.quadraticCurveTo(x + 16, y - h + 2 + w * 4, x + 36, y - h + 11 + w * 6); k.quadraticCurveTo(x + 16, y - h + 18 + w * 3, x, y - h + 23); k.closePath(); }, col, INK, 3.5); };

// ---------- Garten ----------
function garten(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#7fd6c0"], [0.45, "#b5ecd2"], [1, "#eafbdc"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  glow(b, 760, 40, 560, "255,252,214", 0.95);
  // weiche Baumkronen und Hecke, ohne Kontur: weit weg
  const krone = (x, y, r, col) => { b.fillStyle = col; b.beginPath(); for (const [dx, dy, k] of [[0, 0, 1], [-0.8, 0.35, 0.7], [0.8, 0.3, 0.75], [-0.3, -0.5, 0.65], [0.45, -0.45, 0.6]]) { b.moveTo(x + dx * r + k * r, y + dy * r); b.arc(x + dx * r, y + dy * r, k * r, 0, TAU); } b.fill(); };
  b.fillStyle = "#8fcfb0"; b.fillRect(1548, 0, 26, 300); b.fillRect(60, 0, 26, 300);
  krone(1560, -110, 135, "#86d3b5"); krone(1530, -140, 90, "#9be0c3"); krone(70, -150, 140, "#86d3b5"); krone(40, -180, 90, "#9be0c3");
  b.fillStyle = "#a5e2c4"; b.beginPath(); b.moveTo(R.x0, 330); b.lineTo(R.x0, 120); for (let x = R.x0; x < R.x1; x += 90) b.quadraticCurveTo(x + 45, 60 + 22 * Math.sin(x * 0.013), x + 90, 120); b.lineTo(R.x1, 330); b.fill();
  // Zaun
  for (let x = 555; x < R.x1; x += 62) { b.fillStyle = "#e4f8e4"; b.beginPath(); b.moveTo(x, 300); b.lineTo(x, 122); b.lineTo(x + 20, 98); b.lineTo(x + 40, 122); b.lineTo(x + 40, 300); b.fill(); b.fillStyle = "#c4ead4"; b.fillRect(x + 30, 116, 10, 190); }
  b.fillStyle = "#d3f1dc"; b.fillRect(540, 158, R.x1 - 540, 18); b.fillStyle = "#b8e3cc"; b.fillRect(540, 174, R.x1 - 540, 5);
  // Hundehütte: nur ein Ton dunkler, damit sie Ferne bleibt
  at(b, 1010, 262, 0, 0.6, () => {
    b.fillStyle = "#6fbfae"; b.fillRect(-118, -196, 236, 220); b.fillStyle = "#5fb0a2"; b.fillRect(60, -196, 58, 220); b.fillStyle = "rgba(255,255,255,.16)"; for (let y = -160; y < 20; y += 36) b.fillRect(-118, y, 236, 4);
    b.fillStyle = "#ffb9c0"; b.beginPath(); b.moveTo(-152, -180); b.lineTo(0, -312); b.lineTo(152, -180); b.lineTo(128, -160); b.lineTo(0, -272); b.lineTo(-128, -160); b.fill(); b.fillStyle = "#6fbfae"; b.beginPath(); b.moveTo(-120, -168); b.lineTo(0, -272); b.lineTo(120, -168); b.fill();
    b.fillStyle = "#3f8d86"; b.beginPath(); b.moveTo(-58, 30); b.lineTo(-58, -78); b.arc(0, -78, 58, Math.PI, 0); b.lineTo(58, 30); b.fill();
    b.save(); b.translate(0, -194); b.rotate(-0.08); b.fillStyle = "#eafbdc"; b.beginPath(); for (const [x, y] of [[-24, -9], [-24, 9], [24, -9], [24, 9]]) { b.moveTo(x + 11, y); b.arc(x, y, 11, 0, TAU); } b.rect(-24, -8, 48, 16); b.fill(); b.restore();
  });
  b.fillStyle = "#8fd8ae"; b.beginPath(); b.moveTo(R.x0, 262); b.quadraticCurveTo(700, 226, 1000, 250); b.quadraticCurveTo(1300, 262, R.x1, 236); b.lineTo(R.x1, FT + 4); b.lineTo(R.x0, FT + 4); b.fill();
  const r = rng(5); for (let i = 0; i < 26; i++) { const x = r(580, 1180), y = r(258, 290); b.fillStyle = i % 3 ? "#eafbdc" : "#ffc3cc"; b.beginPath(); b.arc(x, y, r(3, 6), 0, TAU); b.fill(); }
}

// ---------- Fell als Spielfeld ----------
function fellboden(b, R) {
  b.fillStyle = "#efba6c"; b.fillRect(R.x0, FT - 20, R.x1 - R.x0, R.y1 - FT + 20);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Lagen aus Zotteln, eine über der anderen wie Dachschindeln, von vorn nach hinten kleiner; von hinten nach vorn gemalt
  const lagen = []; for (let y = FT - 6; y < R.y1 + 80; y += mix(25, 58, clamp((y - FT) / 380, 0, 1.3))) lagen.push(y);
  for (let i = lagen.length - 1; i >= 0; i--) {
    const y = lagen[i], k = clamp((y - FT) / 380, 0, 1.3), b0 = mix(40, 88, k), h = mix(9, 24, k), yy = x => y + mix(5, 13, k) * Math.sin(x * 0.0052 + i * 0.9) + mix(8, 20, k);
    const zotteln = q => { const z = rng(31 + i * 7); let x = R.x0 - 40 - (i % 2) * b0 / 2; q.moveTo(x, y - 90); q.lineTo(x, yy(x)); while (x < R.x1 + 30) { const w = b0 * z(0.72, 1.25), hh = h * z(0.75, 1.3), xe = x + w, Y = yy(x); q.bezierCurveTo(x + w * 0.1, Y + hh * 0.7, x + w * 0.42, Y + hh, x + w * 0.72, Y + hh * 1.35); q.quadraticCurveTo(x + w * 0.74, Y + hh * 0.5, xe, yy(xe)); x = xe; } q.lineTo(x, y - 90); q.closePath(); };
    b.save(); b.translate(0, mix(3, 6, k)); b.fillStyle = "#e0a65a"; b.beginPath(); zotteln(b); b.fill(); b.restore();
    b.fillStyle = i % 2 ? "#eebb70" : "#f2c37a"; b.beginPath(); zotteln(b); b.fill();
  }
  // große Flecken wie bei einem gescheckten Hund, mit Haarkante
  for (const [X, Y, A, B, n] of [[560, 432, 210, 44, 3], [1330, 520, 190, 50, 9], [250, 640, 170, 52, 5]]) { const z = rng(n * 41), N = 44; b.fillStyle = "rgba(222,146,74,.34)"; b.beginPath(); for (let i = 0; i <= N; i++) { const w = i / N * TAU, q = 1 + 0.13 * Math.sin(w * 3 + n) + 0.07 * Math.sin(w * 5), zz = i % 2 ? 1.07 : 0.97; b.lineTo(X + Math.cos(w) * A * q * zz + (i % 2 ? 9 : 0), Y + Math.sin(w) * B * q * zz + (i % 2 ? 7 : 0)); } b.fill(); }
  { const z = rng(90); for (let i = 0; i < 26; i++) { const y = FT + 26 + z() * 330, k = 0.6 + (y - FT) / 520; haare(b, z(20, 1740), y, k, "rgba(180,104,46,.5)", 2.6); } }
  // Sonne von links hinten, Rundung der Flanke rechts und vorn im Schatten
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(190,100,40,.38)"], [1, "rgba(190,100,40,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60);
  glow(b, 640, 500, 680, "255,240,190", 0.6, 0.36);
  b.fillStyle = linX(b, 1100, R.x1, [[0, "rgba(140,60,26,0)"], [1, "rgba(140,60,26,.2)"]]); b.fillRect(1100, FT, R.x1 - 1100, R.y1 - FT);
  b.restore();
  // Feldlinien: durchgehend weiß und breit, darunter ein brauner Scheitel im Fell
  const w = Math.ceil(R.x1 - R.x0), h = Math.ceil(R.y1 - FT), cv = document.createElement("canvas"); cv.width = w * 2; cv.height = h * 2;
  const q = cv.getContext("2d"), zieh = (col, d, dy) => { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w * 2, h * 2); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; q.setTransform(2, 0, 0, 2, (Math.cos(a) * d - R.x0) * 2, (Math.sin(a) * d * 0.8 - FT) * 2); K.fieldLines(q, col, R); } b.drawImage(cv, R.x0, FT + dy, w, h); };
  zieh("#b5702f", 2.6, 3.5); zieh("#fffdf4", 2.4, 0);
  // Torinnenräume dunkel hinterlegt, damit die weißen Netze stehen
  for (const d of [1, -1]) { b.save(); if (d < 0) { b.translate(W, 0); b.scale(-1, 1); } b.fillStyle = lin(b, 368, 645, [[0, "rgba(96,46,30,.82)"], [1, "rgba(120,60,32,.62)"]]); b.beginPath(); poly([[30, 368], [134, 368], [134, 596], [113, 642], [6, 642], [6, 414]])(b); b.fill(); b.fillStyle = "rgba(60,24,24,.25)"; b.beginPath(); poly([[30, 368], [134, 368], [134, 596], [30, 596]])(b); b.fill(); b.restore(); }
  K.front(b, R, "", "#5a2a18", "", true);
}

// ---------- Hund ----------
const NX = 318;                                           // Mitte des Halses
/** Ein Umriss in einem Zug: Brust, Nacken, Rücken, Hüfte, Kruppe. Beide Enden laufen aus dem Bild. */
const RUECKEN = [[-150, 330], [30, 262], [104, 180], [140, 60], [480, 50], [524, 170], [588, 258], [700, 292], [860, 300], [1010, 294], [1140, 262], [1250, 182], [1370, 108], [1500, 82], [1620, 104], [1720, 172], [1800, 270], [1920, 350]];
function koerper(c) {
  // glatte Kurve durch die Punkte, dann Fellzacken an ausgesuchten Stellen
  const P = RUECKEN, pts = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 16; k++) { const u = k / 16, f = j => 0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3); pts.push([f(0), f(1)]); } }
  const zack = [88, 93, 98, 124, 130, 136, 142, 148, 172, 178, 184, 208, 214, 238, 243];
  const kante = k => { pts.forEach(([x, y], i) => { if (!i) k.moveTo(x, y); else if (zack.includes(i)) { const [ax, ay] = pts[i - 1], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], n = Math.hypot(bx - ax, by - ay) || 1; k.quadraticCurveTo(x, y, x + (bx - ax) / n * 13 + (by - ay) / n * 17, y + (by - ay) / n * 13 - (bx - ax) / n * 17); } else k.lineTo(x, y); }); };
  const zu = k => { kante(k); k.lineTo(1920, FT + 46); k.lineTo(-150, FT + 46); k.closePath(); };
  c.beginPath(); zu(c); c.fillStyle = lin(c, 80, FT + 46, [[0, "#f0a958"], [0.55, "#e79a4a"], [0.8, "#e9ad66"], [0.86, "rgba(236,184,116,.9)"], [1, "rgba(240,196,130,0)"]]); c.fill();
  inside(c, zu, () => {
    c.save(); c.translate(0, 13); c.beginPath(); kante(c); strich(c, 15, "rgba(255,216,150,.8)"); c.restore();
    c.fillStyle = "rgba(110,45,20,.36)"; c.beginPath(); c.ellipse(NX + 4, 158, 184, 74, 0, 0, TAU); c.fill();      // Kinnschatten
    glow(c, 1810, 190, 210, "130,55,24", 0.45, 0.62);
    glow(c, 1590, 318, 210, "150,72,30", 0.55, 0.42); glow(c, 1560, 170, 190, "255,206,136", 0.75, 0.55);
  });
  c.beginPath(); kante(c); strich(c, 7, INK);
  for (const [x, y, k] of [[690, 322, 1.2], [820, 332, 1.3], [1090, 316, 1.3], [1660, 210, 1.4], [1700, 280, 1.4], [40, 306, 1.2]]) haare(c, x, y, k, "#a85a26", 3.2);
}
// Halsband: breites Band, hängt in der Mitte durch
const BY = x => 236 + 40 * (1 - ((x - NX) / 215) ** 2);    // obere Kante
function band(c) {
  const H = 58, rand = (k, d) => { for (let i = 0; i <= 24; i++) { const x = NX - 215 + i * 430 / 24; k[i ? "lineTo" : "moveTo"](x, BY(x) + d); } };
  const p = k => { rand(k, 0); for (let i = 24; i >= 0; i--) { const x = NX - 215 + i * 430 / 24; k.lineTo(x, BY(x) + H); } k.closePath(); };
  c.fillStyle = "rgba(110,45,20,.35)"; c.save(); c.translate(6, 16); c.beginPath(); p(c); c.fill(); c.restore();
  shape(c, p, F.tuerkis, INK, 7);
  inside(c, p, () => { c.beginPath(); rand(c, 9); strich(c, 9, F.tuerkisH); c.beginPath(); rand(c, H - 6); strich(c, 14, F.tuerkisT); });
  c.setLineDash([13, 11]); c.beginPath(); rand(c, 20); c.moveTo(0, 0); strich(c, 3, "#d9fff6"); c.setLineDash([]);
  for (const x of [148, 205, 430, 487]) { shape(c, ell(x, BY(x) + 36, 10), "#ffe08a", INK, 4); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 3, BY(x) + 33, 3, 0, TAU); c.fill(); }
}
const schlappohr = (c, k2) => {                           // hängt von 0,0 nach unten
  shape(c, k => { k.moveTo(-34, -14); k.bezierCurveTo(-96, 30, -104, 170, -56, 216); k.bezierCurveTo(-20, 246, 42, 214, 50, 140); k.bezierCurveTo(56, 80, 62, 20, 44, -10); k.closePath(); }, linX(c, -100, 60, [[0, "#a65a2c"], [1, F.ohr]]), INK, 7);
  c.beginPath(); c.moveTo(-66, 90); c.bezierCurveTo(-74, 140, -62, 180, -40, 196); strich(c, 8, "rgba(255,196,130,.55)");
  haare(c, 0, 150, 1.4, "#5f2d14", 3.2); haare(c, 14, 70, 1.2, "#5f2d14", 3.2);
};
function kopf(c, t, wonne) {
  const vor = 1 - smooth((wonne - 0.25) / 0.4), zitter = vor * Math.sin(t * 40) * 2.5;   // vor dem Kratzen: schielt zum Hubbel, Lippe zittert
  const wackel = Math.sin(t * 13) * wonne;
  at(c, NX, 8 + wackel * 2, 0.1 + wackel * 0.014, 1, () => {
    // Ohr hinten links hängt, rechtes Ohr fliegt vom Kratzen hoch
    at(c, 130, -112, -1.72 - wonne * 0.3 + wackel * 0.1, 0.78, () => schlappohr(c));
    const sch = k => { k.moveTo(-150, -62); k.bezierCurveTo(-146, -196, 146, -196, 150, -62); k.bezierCurveTo(158, -10, 192, 30, 186, 84); k.bezierCurveTo(178, 158, 86, 176, 0, 176); k.bezierCurveTo(-86, 176, -178, 158, -186, 84); k.bezierCurveTo(-192, 30, -158, -10, -150, -62); };
    shape(c, sch, F.fell, INK, 7);
    inside(c, sch, () => {
      c.fillStyle = F.licht; c.beginPath(); c.ellipse(-50, -70, 150, 120, -0.3, 0, TAU); c.fill(); c.fillStyle = F.hell; c.beginPath(); c.ellipse(-78, -124, 74, 34, -0.45, 0, TAU); c.fill();
      c.fillStyle = "rgba(150,72,30,.4)"; c.beginPath(); c.moveTo(200, -60); c.bezierCurveTo(140, 20, 170, 120, 40, 190); c.lineTo(220, 200); c.fill();
      c.fillStyle = F.creme; c.beginPath(); c.moveTo(-14, -170); c.bezierCurveTo(-34, -90, -40, -40, -60, 10); c.lineTo(60, 10); c.bezierCurveTo(38, -40, 30, -90, 22, -170); c.fill();
      c.fillStyle = "rgba(255,120,140,.42)"; for (const x of [-140, 140]) { c.beginPath(); c.ellipse(x, 34, 34, 22, 0, 0, TAU); c.fill(); }
    });
    // Maul: weit offen vor Wonne
    shape(c, k => { k.moveTo(-86, 88); k.quadraticCurveTo(0, 116, 86, 88); k.bezierCurveTo(84, 150, 48, 184, 0, 184); k.bezierCurveTo(-48, 184, -84, 150, -86, 88); }, "#7a2440", INK, 6);
    // Zunge hängt seitlich heraus
    const zl = 216 + wackel * 7 * wonne;
    shape(c, k => { k.moveTo(-8, 128); k.bezierCurveTo(26, 112, 72, 116, 82, 142); k.bezierCurveTo(98, 180, 112, 220, 104, zl - 24); k.bezierCurveTo(98, zl + 10, 42, zl + 8, 36, zl - 22); k.bezierCurveTo(30, 220, 14, 180, -8, 128); }, linX(c, 0, 110, [[0, "#ffb3c1"], [1, "#f47f98"]]), INK, 6);
    c.beginPath(); c.moveTo(40, 140); c.bezierCurveTo(56, 180, 66, 210, 68, zl - 34); strich(c, 5, "#d6587a");
    // Schnauze
    for (const d of [1, -1]) shape(c, ell(d * 53, 66 + zitter * d, 68, 52, d * 0.16), d < 0 ? F.creme : "#f8dfb8", INK, 6);
    c.fillStyle = F.creme; c.beginPath(); c.ellipse(0, 40, 44, 34, 0, 0, TAU); c.fill(); c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(-66, 44, 32, 14, -0.3, 0, TAU); c.fill();
    for (const [x, y] of [[-78, 74], [-58, 86], [-90, 58], [78, 74], [58, 86], [90, 58]]) { c.fillStyle = "#b8824e"; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(0, 44); c.lineTo(0, 78); strich(c, 6, INK);
    shape(c, k => { k.moveTo(-46, 4); k.bezierCurveTo(-42, -22, 42, -22, 46, 4); k.bezierCurveTo(46, 30, 18, 46, 0, 46); k.bezierCurveTo(-18, 46, -46, 30, -46, 4); }, "#4a2636", INK, 6); c.fillStyle = "#c99aa8"; c.beginPath(); c.ellipse(-15, -4, 16, 7, -0.2, 0, TAU); c.fill();
    // Augen: eins verdreht nach oben, eins selig zugekniffen
    shape(c, ell(-84, -56, 41, 44), "#fff", INK, 6);
    const px = mix(-71 + wackel * 5, -60, vor), py = mix(-76 + Math.cos(t * 13) * 3 * wonne, -40, vor); inside(c, ell(-84, -56, 38, 41), () => { c.fillStyle = "#7c431f"; c.beginPath(); c.arc(px, py, 21, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(px, py, 13, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px + 6, py - 6, 5, 0, TAU); c.fill(); c.fillStyle = F.fell; c.beginPath(); c.ellipse(-84, -4 + vor * 14, 48, 24, 0.05, 0, TAU); c.fill(); });
    c.beginPath(); c.moveTo(-120, -32); c.quadraticCurveTo(-84, -36, -49, -34); strich(c, 5, INK);
    c.beginPath(); c.moveTo(46, -44); c.quadraticCurveTo(84, -92, 122, -40); strich(c, 9, INK); c.beginPath(); c.moveTo(122, -44); c.lineTo(138, -54); c.moveTo(118, -56); c.lineTo(131, -70); strich(c, 6, INK);
    c.beginPath(); c.moveTo(-118, -122); c.quadraticCurveTo(-92, -146, -60, -132); strich(c, 13, F.ohr); c.beginPath(); c.moveTo(54, -116); c.quadraticCurveTo(84, -134, 114, -112); strich(c, 13, F.ohr);
    at(c, -146, -104, 0.44 + wackel * 0.05, 0.9, () => schlappohr(c));
    // ein Floh jubelt auf der Hundenase
    floh(c, 0, -40 - 10 * wonne * Math.abs(Math.sin(t * 17)), 26, { farbe: "#7d4fa8", schal: "#ffe08a", arm: 0.4 + wonne * 0.7, hoch: 1, blick: 0.45 });
    // Schopf
    for (const [x, h, k] of [[-30, 34, -16], [24, 32, 24], [-4, 46, 6]]) shape(c, q => { q.moveTo(x - 17, -154); q.quadraticCurveTo(x - 12, -176, x + k, -160 - h); q.quadraticCurveTo(x + 18, -174, x + 17, -154); }, F.licht, INK, 5.5);
    c.fillStyle = F.creme; c.beginPath(); c.moveTo(-20, -152); c.lineTo(18, -152); c.lineTo(6, -186); c.lineTo(-2, -160); c.lineTo(-12, -170); c.fill(); c.fillRect(-15, -159, 34, 14);
  });
}
function schwanz(c, t) {
  const a = Math.sin(t * 7) * 0.22;
  for (const [d, al] of [[-0.24, 0.13], [-0.12, 0.24], [0, 1]]) { c.save(); c.globalAlpha = al; at(c, 1690, 170, a + d, 0.95, () => {
    const p = k => { k.moveTo(-62, 60); k.bezierCurveTo(-66, -60, -40, -150, -78, -226); k.bezierCurveTo(-96, -270, -52, -300, -14, -268); k.bezierCurveTo(56, -206, 62, -70, 44, 70); };
    shape(c, p, linX(c, -70, 60, [[0, F.rostH], [1, F.rostT]]), al === 1 ? INK : null, 7);
    inside(c, p, () => { c.fillStyle = F.creme; c.beginPath(); c.moveTo(-120, -320); c.lineTo(60, -320); c.lineTo(48, -186); c.lineTo(24, -206); c.lineTo(6, -172); c.lineTo(-18, -200); c.lineTo(-38, -170); c.lineTo(-90, -200); c.fill(); });
    if (al === 1) { c.beginPath(); p(c); strich(c, 7, INK); haare(c, -14, -90, 1.3, LINIE); haare(c, 4, -20, 1.3, LINIE); }
  }); c.restore(); }
}
// ---------- Hinterbein ----------
/** Hüfte (sitzt im Rumpf), Knie, dann ein einziger Schwung bis zum Knöchel; e = ausgestreckt, z = Kratzbewegung -1..1 */
function gelenke(e, z) {
  const m = (a, b) => [mix(a[0], b[0], e), mix(a[1], b[1], e)];
  const k = m([1316, 184], [1284 + z * 5, 172 - z * 5]), p = m([1150, 372], [996 + z * 24, 583 + z * 5]), a = [p[0] + 34, p[1] - 34];
  const c1 = [k[0] - mix(80, 112, e), k[1] + 8], c2 = [a[0] + mix(60, 128, e), a[1] - mix(60, 104, e)], bein = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u, f = j => v ** 3 * k[j] + 3 * v * v * u * c1[j] + 3 * v * u * u * c2[j] + u ** 3 * a[j]; bein.push([f(0), f(1), mix(64, 35, eo(u * 0.95)) + 5 * smooth((u - 0.75) / 0.25)]); }
  return { k, p, a, f: bein[8], rot: Math.atan2(a[1] - c2[1], a[0] - c2[0]) - Math.PI / 2, l: [[1640, 254, 104], [1510, 224, 98], [1396, 194, 84], ...bein] };
}
/** Umriss als Vereinigung vieler Kreise mit wanderndem Radius: weich, ohne Knicke; d = Zugabe, dx/dy = Versatz */
const kette = (l, d0 = 0, dx = 0, dy = 0, um = q => q) => c => { for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let j = 0; j <= n; j++) { const u = j / n, w = smooth(u) * 0.5 + u * 0.5, q = um([mix(a[0], b[0], u), mix(a[1], b[1], u)]), d = typeof d0 === "function" ? d0(q[0]) : d0, r = Math.max(1, mix(a[2], b[2], w) + d); c.moveTo(q[0] + dx + r, q[1] + dy); c.arc(q[0] + dx, q[1] + dy, r, 0, TAU); } } };
const zacke = (x, y, w, l, b) => k => { const X = Math.cos(w), Y = Math.sin(w); k.moveTo(x - Y * b, y + X * b); k.quadraticCurveTo(x + X * l * 0.5 - Y * b * 0.9, y + Y * l * 0.5 + X * b * 0.9, x + X * l, y + Y * l); k.quadraticCurveTo(x + X * l * 0.4 + Y * b * 0.4, y + Y * l * 0.4 - X * b * 0.4, x + Y * b, y - X * b); k.closePath(); };
/** Farbe, die nach rechts in das Fell der Hüfte ausläuft */
const aus = (c, rgb, x0 = 1410, x1 = 1610) => linX(c, x0, x1, [[0, `rgba(${rgb},1)`], [0.5, `rgba(${rgb},.55)`], [1, `rgba(${rgb},0)`]]);
function lauf(c, e, z, geist) {
  const { p, a, rot, l } = gelenke(e, z), kipp = 0.1 + z * 0.05, B = i => l[3 + i];
  if (geist) { c.globalAlpha = geist; at(c, p[0], p[1], kipp, 0.98, () => { c.beginPath(); pfote(c); c.fillStyle = F.creme; c.fill(); }); return; }
  const rueck = (i, w, L, b) => { const [x, y, r] = B(i), [X, Y] = B(i + 1), n = Math.atan2(Y - y, X - x) - Math.PI / 2; return zacke(x + Math.cos(n) * (r - 9), y + Math.sin(n) * (r - 9), n + w, L, b); };
  const zs = [rueck(5, 0.75, 36, 14), rueck(9, 0.7, 40, 13), rueck(10, 0.8, 44, 13), zacke(1392, 262, 1.75, 36, 16), zacke(1434, 280, 1.6, 40, 17)];
  const tusche = aus(c, "11,20,48", 1440, 1500);
  for (const q of zs) shape(c, q, F.rost, tusche, 13);
  c.beginPath(); kette(l, x => 7 * (1 - smooth((x - 1380) / 110)))(c); c.fillStyle = tusche; c.fill();
  for (const q of zs) { c.beginPath(); q(c); c.fillStyle = F.rost; c.fill(); }
  inside(c, kette(l), () => {
    c.fillStyle = aus(c, "139,68,32"); c.fillRect(850, 0, 900, 700);
    c.beginPath(); kette(l, -3, -12, -12)(c); c.fillStyle = aus(c, "192,106,51"); c.fill();
    c.beginPath(); kette(l, -19, -20, -20)(c); c.fillStyle = aus(c, "220,138,74"); c.fill();
    glow(c, 1400, 140, 130, "255,206,140", 0.6, 0.5);
    // weiße Socke mit gezacktem Rand
    at(c, a[0], a[1], rot, 1, () => { c.fillStyle = "#fff6e2"; c.beginPath(); c.moveTo(-90, 60); c.lineTo(-90, -52); [[-34, -76], [-20, -48], [-4, -84], [10, -50], [28, -76], [90, -46]].forEach(q => c.lineTo(...q)); c.lineTo(90, 60); c.fill(); });
  });
  // Naht: die Unterkante des Schenkels läuft als Hüftbogen aus, Fellbüschel liegen darüber
  c.beginPath(); c.moveTo(1446, 300); c.bezierCurveTo(1520, 336, 1610, 334, 1672, 282); c.bezierCurveTo(1620, 326, 1520, 326, 1446, 294); c.closePath(); c.fillStyle = "#8b4420"; c.fill();
  for (const [x, y, w, L, col] of [[1486, 158, 0.12, 66, "#cc7c3c"], [1552, 192, 0.2, 68, "#cf803f"], [1488, 226, 0.22, 66, "#c87838"], [1566, 254, 0.28, 62, "#c87838"]]) for (const d of [-1, 1, 0]) { const q = zacke(x + (d ? 0 : 6), y + d * 13, w + d * 0.16, L * (d ? 0.8 : 1), 13); c.beginPath(); q(c); const g = c.createLinearGradient(x, y, x + L, y + L * w); g.addColorStop(0.12, col + "00"); g.addColorStop(0.5, col); g.addColorStop(1, col); c.fillStyle = g; c.fill(); const X = Math.cos(w + d * 0.16), Y = Math.sin(w + d * 0.16), l = L * (d ? 0.8 : 1); c.beginPath(); c.moveTo(x + X * l * 0.35, y + d * 13 + Y * l * 0.35 + 7); c.quadraticCurveTo(x + X * l * 0.7, y + d * 13 + Y * l * 0.7 + 4, x + X * l, y + d * 13 + Y * l); strich(c, 3.2, "#9a4e22"); }
  for (const [x, y] of [[1384, 176], [1440, 226], [1436, 158]]) haare(c, x, y, 1.45, "#86401c", 3.2);
  haare(c, B(3)[0], B(3)[1], 1.3, "#86401c", 3.2);
  // Pfote von vorn: breiter Ballen, drei runde Zehen, stumpfe Krallen
  at(c, p[0], p[1], kipp, 1, () => {
    c.beginPath(); pfote(c); strich(c, 14, INK);
    for (const [x, y, w] of ZEHEN) at(c, x, y, w, 1, () => shape(c, box(-11, 22, 22, 28, [5, 5, 11, 11]), "#6a4440", INK, 5));
    c.beginPath(); pfote(c); c.fillStyle = "#fff6e2"; c.fill();
    inside(c, pfote, () => { c.fillStyle = "rgba(214,150,104,.5)"; c.beginPath(); c.moveTo(66, -70); c.quadraticCurveTo(78, 0, 40, 16); c.lineTo(130, 80); c.lineTo(130, -70); c.fill(); });
    at(c, a[0] - p[0], a[1] - p[1], rot - kipp, 1, () => { c.fillStyle = "#fff6e2"; c.fillRect(-33, -30, 58, 50); });
    for (const [x, y, w] of [ZEHEN[0], ZEHEN[2], ZEHEN[1]]) at(c, x, y, w, 1, () => {
      const z = ell(0, 0, 33, 36); c.beginPath(); z(c); c.fillStyle = "#fff6e2"; c.fill();
      inside(c, z, () => { c.fillStyle = "rgba(214,150,104,.55)"; c.beginPath(); c.ellipse(0, 0, 40, 44, 0, 0, TAU); c.ellipse(-4, -8, 34, 38, 0, 0, TAU, true); c.fill("evenodd"); });
      c.beginPath(); c.ellipse(0, 0, 33, 36, 0, -0.75 - (x < 0 ? 0 : 0.1), Math.PI + 0.75); strich(c, 6, INK);
    });
  });
}
const ZEHEN = [[-58, 14, 0.2], [0, 24, 0], [58, 14, -0.2]];
const pfote = k => { k.moveTo(82, -8); k.ellipse(0, -8, 82, 46, 0, 0, TAU); for (const [x, y, w] of ZEHEN) { k.moveTo(x + 33 * Math.cos(w), y + 33 * Math.sin(w)); k.ellipse(x, y, 33, 36, w, 0, TAU); } };
/** Schlagschatten: Bein flach auf das Fell geworfen, Licht von links oben */
function beinschatten(c, e, z) {
  const { k, f, p } = gelenke(e, z), um = ([x, y]) => { const q = p[1] + 44 - y; return [x + q * 0.42, p[1] + 44 - q * 0.42]; };
  c.save(); c.beginPath(); c.rect(-100, FT + 4, 2000, 420); c.clip(); c.fillStyle = linX(c, p[0] + 60, p[0] + 430, [[0, "rgba(120,58,30,.42)"], [0.55, "rgba(120,58,30,.3)"], [1, "rgba(120,58,30,0)"]]); c.beginPath(); kette([[...k, 50], [...f, 32], [p[0], p[1], 40]], 0, 0, 0, um)(c); c.fill(); c.beginPath(); c.ellipse(p[0] + 6, p[1] + 52, 100, 20, 0, 0, TAU); c.fill(); c.restore();
}

// ---------- Juckstelle ----------
/** Flacher, matter Mückenstich-Hubbel im zerzausten Fell; k = Schwellung 0..1, a = Deckkraft, wach = es kribbelt, ziel = Countdown 0..1 bis zum Kratzen */
function juckstelle(c, x, k, a, t, wach, ziel = 0) {
  const p = wach ? Math.sin(t * 7) * 0.03 : 0, y = G + 14, rx = mix(98, 112, k) * (1 + p), ry = 24, ho = mix(12, 40, k) * (1 + p * 3);
  c.save(); c.globalAlpha = a;
  // Ring schrumpft auf den Hubbel zu: ist er da, kommt die Pfote
  if (wach) { const q = mix(1.42, 1.1, ziel); for (const [w, col] of [[13, INK], [6.5, "#ffd23c"]]) { c.beginPath(); c.ellipse(x, y - 6, rx * q, 38 * q, 0, 0, TAU); strich(c, w, col); } }
  const r = rng(Math.round(x));
  const n = 13; for (let i = 0; i < n; i++) { const w = i / n * TAU + 0.12, X = x + Math.cos(w) * rx * 0.94, Y = y + 3 + Math.sin(w) * ry * 0.8, l = r(26, 40) * (Math.sin(w) > 0.3 ? 0.72 : 1), q = Math.atan2(Math.sin(w) * 0.62 - 0.3, Math.cos(w) * 1.3) + r(-0.25, 0.25); shape(c, zacke(X, Y, q, l, 14), i % 2 ? "#ffe0a4" : "#f0bb74", "#a8622c", 3.5); }
  const b = q => { q.moveTo(x - rx, y); q.bezierCurveTo(x - rx * 0.98, y - ho * 0.85, x - rx * 0.55, y - ho - 8, x, y - ho - 8); q.bezierCurveTo(x + rx * 0.55, y - ho - 8, x + rx * 0.98, y - ho * 0.85, x + rx, y); q.bezierCurveTo(x + rx, y + ry * 1.25, x - rx, y + ry * 1.25, x - rx, y); q.closePath(); };
  shape(c, b, "#f59dab", INK, 5.5);
  inside(c, b, () => { c.fillStyle = "#fbbac2"; c.beginPath(); c.ellipse(x - 8, y - ho * 0.62, rx * 0.84, ho * 0.62 + 6, 0, 0, TAU); c.fill(); });
  if (wach) {
    // blasser Pfotenschatten: hier landet sie
    c.fillStyle = "rgba(150,52,84,.5)"; c.beginPath(); c.ellipse(x, y - 4, 32, 12, 0, 0, TAU); for (const [dx, dy] of [[-40, -21], [0, -30], [40, -21]]) { c.moveTo(x + dx + 15, y + dy); c.ellipse(x + dx, y + dy, 16, 9, 0, 0, TAU); } c.fill();
    // drei gleichmäßige gelbe Zitterbögen
    for (let i = 0; i < 3; i++) { const R = 50 + i * 29, d = 2.5 * Math.sin(t * 18 + i * 2), q = c => { for (let j = 0; j <= 40; j++) { const w = mix(-0.62, 0.62, j / 40), rr = R + 3.5 * Math.sin(j / 40 * TAU * (2 + i) + t * 12); c[j ? "lineTo" : "moveTo"](x + d + Math.sin(w) * rr * 1.15, y - ho + 14 - Math.cos(w) * rr); } }; c.beginPath(); q(c); strich(c, 14, INK); c.beginPath(); q(c); strich(c, 7, "#ffd23c"); }
  }
  c.restore();
}
/** Schwungbogen: sich verjüngende Sichel um x,y */
const sichel = (c, x, y, r, a0, a1, w, col) => { c.beginPath(); c.arc(x, y, r, a0, a1); const n = 14; for (let i = n; i >= 0; i--) { const u = i / n, a = mix(a0, a1, u), q = r - w * Math.sin(u * Math.PI); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); };

// ---------- Flugbahnen ----------
const uKick = t => clamp(phase(t) - KICK, 0, TAKT);
const ballWeg = u => { const v = clamp(u / 0.45, 0, 2.6); return [v < 1 ? mix(925, 985, v) : 985 + (v - 1) * 40, v < 1 ? mix(540, -40, 1 - (1 - v) ** 2) : Math.min(G - 31, -40 + 320 * (v - 1) ** 2)]; };
const kopfWeg = u => { const v = clamp(u / 0.45, 0, 2.3); return [mix(846, 752, v), v < 1 ? mix(560, 56, 1 - (1 - v) ** 2) : Math.min(586, 56 + 340 * (v - 1) ** 2)]; };
/** Spur aus der Bahn: spitz unten, breit am Ball */
function spur(c, weg, u, u0, w, farben) {
  const pts = []; for (let i = 0; i <= 22; i++) pts.push(weg(mix(u0, u, i / 22)));
  for (const [k, col] of farben) { c.beginPath(); for (const d of [1, -1]) { const l = d > 0 ? pts.map((p, i) => [p, i]) : pts.map((p, i) => [p, i]).reverse(); for (const [p, i] of l) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(22, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w * k * (i / 22) ** 0.8 * d; c.lineTo(p[0] - (b[1] - a[1]) / n * q, p[1] + (b[0] - a[0]) / n * q); } } c.closePath(); c.fillStyle = col; c.fill(); }
}

// ---------- Fankurve ----------
function fans(c, t, jubel) {
  // links drei in Orange, rechts zwei in Blau, dazwischen hängt frei die Zunge; alle hüpfen im Takt der Pfote
  const hopp = i => jubel * 16 * Math.abs(Math.sin(t * 17 + i * 0.5)) + 5 * (1 - jubel) * Math.abs(Math.sin(t * 5 + i));
  for (const [i, x, farbe] of [[0, 134, "#d9572a"], [1, 206, "#f0762c"], [2, 274, "#ff9445"], [3, 436, "#1fa9cf"], [4, 508, "#3cc4e0"]]) {
    const li = i < 3, y = BY(x) - 30 - (i ? hopp(i) : 0);
    if (i === 1 || i === 4) wimpel(c, x + 36, y - 6, 74, li ? "#ff7a2f" : "#25c7e8", Math.sin(t * 6 + i));
    floh(c, x, y, 31, { farbe, schal: li ? "#fff0d2" : "#0d4f7a", arm: i ? 0.35 + jubel * 0.7 : 0.6, hoch: 1, blick: 0.4 });
    if (!i) at(c, x, y, 0, 1.25, () => { const s = Math.sin(t * 17); shape(c, box(-24, 14, 48, 30, 5), F.rosa, INK, 4.5); c.beginPath(); c.moveTo(-24, 20); for (let j = 1; j <= 6; j++) c.lineTo(-24 + j * 8, j % 2 ? 39 : 20); strich(c, 3, "#fff"); shape(c, ell(0, 15, 25, 7), "#fff6e0", INK, 4); for (const d of [-1, 1]) for (const [w, col] of [[7, INK], [3, F.creme]]) { c.beginPath(); c.moveTo(d * 32, -10); c.lineTo(d * 10, 10 - Math.max(0, s * d) * 14); strich(c, w, col); } });
  }
  // Limonade aus dem Fingerhut, rechts am Band
  { const x = 584, y = 302; floh(c, x + 66, y - 6, 31, { farbe: "#1787b5", schal: "#0d4f7a", arm: 0.9, blick: 0.4, hoch: 1 });
    shape(c, k => { k.moveTo(x - 27, y - 28); k.lineTo(x + 27, y - 28); k.lineTo(x + 33, y + 24); k.quadraticCurveTo(x, y + 34, x - 33, y + 24); k.closePath(); }, linX(c, x - 33, x + 33, [[0, "#f4f8fa"], [0.55, "#b9c9d4"], [1, "#8598aa"]]), INK, 5);
    c.fillStyle = "#6d8193"; for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(x + i * (10 + j) + (j % 2) * 5 - 2, y - 14 + j * 12, 2.6, 0, TAU); c.fill(); }
    shape(c, ell(x, y - 28, 27, 9), "#ffe45c", INK, 4.5); shape(c, ell(x - 24, y - 36, 14, 14), "#ffe45c", INK, 4); c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(x - 24, y - 36); c.lineTo(x - 24 + Math.cos(i * 1.05) * 9, y - 36 + Math.sin(i * 1.05) * 9); } strich(c, 2, "#c98f12");
    c.beginPath(); c.moveTo(x + 8, y - 30); c.lineTo(x + 16, y - 64); c.lineTo(x + 30, y - 68); strich(c, 10, INK); c.beginPath(); c.moveTo(x + 8, y - 30); c.lineTo(x + 16, y - 64); c.lineTo(x + 30, y - 68); strich(c, 4.5, F.rosa); }
  // Hundemarke: kleiner goldener Knochen direkt am Halsband
  at(c, NX, BY(NX) + 50, Math.sin(t * 2.4) * 0.06 + jubel * 0.05 * Math.sin(t * 17), 0.62, () => {
    c.beginPath(); c.arc(0, 6, 15, 0, TAU); strich(c, 15, INK); c.beginPath(); c.arc(0, 6, 15, 0, TAU); strich(c, 6, "#dfe8ee");
    const p = k => { for (const [x, y] of [[-46, 42], [-46, 78], [46, 78], [46, 42]]) { k.moveTo(x + 25, y); k.arc(x, y, 25, 0, TAU); } k.rect(-46, 32, 92, 56); };
    c.beginPath(); p(c); strich(c, 16, INK); c.beginPath(); p(c); c.fillStyle = "#ffc93c"; c.fill();
    inside(c, p, () => { c.fillStyle = "#e39a1d"; c.beginPath(); c.ellipse(14, 106, 96, 22, 0, 0, TAU); c.fill(); c.fillStyle = "#ffe89a"; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-22, 0); c.lineTo(-60, 120); c.lineTo(-84, 120); c.fill(); });
  });
}

export default {
  name: "Floh-Liga", satz: "Ihr spielt auf einem Hund. Juckt es ihn, kickt seine Hinterpfote alles in die Luft.",
  zeit: 2,
  arena: {
    bg(b, R) { b.lineJoin = b.lineCap = "round"; garten(b, R); fellboden(b, R); },
    mid(c, s) {
      const t = s.t, w = 0.25 + 0.75 * hub(t); c.lineJoin = c.lineCap = "round";
      schwanz(c, t); blit(c, layer("floh-koerper", -60, 20, 1830, 380, koerper)); band(c); kopf(c, t, w); fans(c, t, hub(t));
    },
  },
  lage(t) {
    const u = uKick(t), vor = phase(t) < KICK, [bx, by] = vor ? [920, 500] : ballWeg(u), [kx, ky] = vor ? [800, 586] : kopfWeg(u);
    return { p: [{ x: kx, h: Math.max(0, 586 - ky), dir: 1, mood: vor ? "" : "happy", kick: vor || u > 0.95 ? 0 : 0.8 }, { x: 1262, dir: -1, mood: "" }], b: { x: bx, y: by, r: 31 } };
  },
  hinten(c, s) {
    const t = s.t, f = phase(t), e = hub(t), u = uKick(t), z = e > 0.6 ? Math.sin(t * 34) : 0; c.save(); c.lineJoin = c.lineCap = "round";
    // Juckstellen: die nächste meldet sich, sobald an der ersten gekratzt wird
    const ab = clamp((f - KICK) / 0.5, 0, 1);
    if (f < KICK + 1) juckstelle(c, XK, f < KICK ? f / KICK : 1 - 0.55 * ab, f < KICK ? smooth(f / 0.2) : 1 - smooth((f - KICK - 0.6) / 0.4), t, f < KICK, clamp(f / KICK, 0, 1));
    const fb = f - KICK - 0.1; if (fb > 0) juckstelle(c, XB, clamp(0.35 + fb / 0.7, 0, 1), smooth(fb / 0.2), t, true, clamp(fb / (TAKT - KICK - 0.1), 0, 1));
    beinschatten(c, e, z);
    if (u > 0 && u < 1) { const a = 1 - smooth((u - 0.6) / 0.4), v = Math.min(u, 0.45); c.save(); c.globalAlpha = a; spur(c, kopfWeg, v, 0.03, 44, [[1, "rgba(255,255,255,.9)"], [0.55, "#ff9a4a"]]); spur(c, ballWeg, v, 0.02, 34, [[1, INK], [0.78, "#fff"], [0.42, "#ffc21f"]]);
      const [kx, ky] = kopfWeg(u), w = t * 7; for (const o of [0, Math.PI]) { sichel(c, kx, ky, 90, w + o, w + o + 1.9, 18, INK); sichel(c, kx, ky, 87, w + o + 0.09, w + o + 1.81, 11, "#fff"); } c.restore(); }
    if (e > 0.6) { c.save(); lauf(c, e, z - 1.9, 0.4); c.restore(); c.save(); lauf(c, e, z + 1.5, 0.28); c.restore(); }
    lauf(c, e, z, 0);
    // Kratzbögen links und rechts der Pfote
    if (e > 0.6) { const { p } = gelenke(1, 0); for (const [q, w0, w1] of [[136, 2.6, 3.5], [164, 2.72, 3.38], [136, -0.3, 0.45], [164, -0.2, 0.35]]) { sichel(c, p[0], p[1] + 6, q + 3, w0 - 0.03, w1 + 0.03, 15, INK); sichel(c, p[0], p[1] + 6, q, w0, w1, 9, "#fff"); } }
    // kräftiger weißer Rand um den Ball
    { const q = s.b; c.beginPath(); c.arc(q.x, q.y, 43, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(q.x, q.y, 39, 0, TAU); c.fillStyle = "#fff"; c.fill(); }
    // Haarbüschel und Staub fliegen aus dem Kreis
    if (u > 0 && u < 1.1) { const a = 1 - smooth((u - 0.6) / 0.5), v = eo(u * 1.7); c.save(); c.globalAlpha = a; [[-214, 74, 0.9, -0.4], [-228, 150, 1.15, 0.3], [-122, 190, 0.75, 0.6], [190, 175, 0.8, 0.5], [-60, 262, 0.8, -0.3]].forEach(([dx, dy, k, w], i) => { const d = Math.sign(dx), x = XK + dx * mix(0.3, 1, v), y = G - 8 - dy * v + 90 * u * u; at(c, x, y, w + u * 2 * d, k * 1.1, () => shape(c, k => { k.moveTo(-20, 8); k.quadraticCurveTo(-18, -4, -26, -14); k.quadraticCurveTo(-10, -12, -6, -4); k.quadraticCurveTo(-6, -16, 2, -26); k.quadraticCurveTo(8, -14, 8, -4); k.quadraticCurveTo(14, -12, 26, -14); k.quadraticCurveTo(18, -2, 18, 8); k.quadraticCurveTo(0, 18, -20, 8); k.closePath(); }, i % 3 ? "#fff6e2" : "#ffe0a8", INK, 4.5)); }); c.restore(); }
    c.restore();
  },
  vorn(c, s) {
    c.save(); c.lineJoin = c.lineCap = "round";
    blit(c, layer("floh-schilf2", -140, 560, 1900, 860, b => { for (const [x, h, n, q] of [[18, 118, 4, 3], [1738, 118, 4, 4]]) bueschel(b, x, 742, h, n, q, "#ffdc9e", "#e0a45c", 5); }));
    c.restore();
  },
};
