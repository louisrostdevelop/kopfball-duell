// Wal in der Pfütze: Der Schütze hüpft hinein, es blubbert, eine Flosse hält ein Besetzt-Schild heraus, und aus der
// tellergroßen Pfütze quetscht sich ein Wal wie ein Muffin. Er war gerade beim Baden: Schild in der einen Flosse, Rückenbürste in der anderen.
// Die Schwanzflosse schaut nebenan aus einem zweiten Loch.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rohr, shape, smooth, strich } = K;
const back = k => Math.max(0, K.back(k));
const L = 5, UL = "#2f55e0", ULD = "#1a2f9e", ULL = "#5c8bff", EIS = "#f1f8ff", EISD = "#b4d0f0", WAS = "#59c6f5", WASL = "#c9f1ff", WASD = "#2590d4";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 16) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);
const PX = 318, QX = 742, NEIG = 0.03, RAUS = 0.86, GW = 0.93;                                  // Pfütze, kleine Pfütze, der Wal kommt
const tropfen = (c, x, y, r, w = 0, col = WAS) => at(c, x, y, w, r / 10, () => form(c, q => { q.moveTo(0, -16); q.bezierCurveTo(4, -6, 10, -2, 10, 4); q.bezierCurveTo(10, 13, -10, 13, -10, 4); q.bezierCurveTo(-10, -2, -4, -6, 0, -16); }, col, () => fleck(c, -3, 4, 2.6, 4, "#fff"), 4));

// ---------- Pfütze ----------
function pfuetze(c, x, rx, t, voll = 0) {
  at(c, x, 0, 0, rx / 74, () => {
    form(c, q => { q.moveTo(-76, 0); q.bezierCurveTo(-74, -18, -34, -14, -14, -20); q.bezierCurveTo(20, -26, 66, -20, 76, -2); q.bezierCurveTo(84, 14, 42, 14, 24, 19); q.bezierCurveTo(-8, 26, -82, 20, -76, 0); q.closePath(); }, lin(c, -22, 22, [[0, WASD], [1, WAS]]), () => {
      for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * 0.5) % 1; c.globalAlpha *= 1 - u; c.beginPath(); c.ellipse(0, 0, 12 + u * 66, 3 + u * 17, 0, 0, TAU); strich(c, 4, "#fff"); c.globalAlpha /= Math.max(0.001, 1 - u); }
      fleck(c, -46, -3, 12, 3, WASL, -0.1);
    }, L);
  });
}
/** Wasser schwappt vorn über den Rand: unregelmäßige Zungen, keine Perlen */
function schwapp(c, x, rx, t, k) {
  if (k < 0.05) return; const H = [16, 34, 12, 26, 9, 40, 18, 30], n = H.length, w = i => Math.PI * (1.04 - i / n * 1.08), ort0 = (i, r) => [x + Math.cos(w(i)) * r, Math.sin(w(i)) * r * 0.22];
  const p = q => { q.moveTo(...ort0(0, rx * 1.12)); for (let i = 0; i < n; i++) { const [a, b] = ort0(i + 0.5, rx * 1.02), [d, e] = ort0(i + 1, rx), h = H[i] * k * rx / 66 * (1 + 0.16 * Math.sin(t * 17 + i * 2.3)), nx = Math.cos(w(i + 0.5)) * 16; q.quadraticCurveTo(a - 9 + nx, b - h * 1.25, a + nx * 1.3, b - h); q.quadraticCurveTo(a + 10 + nx * 0.4, b - h * 0.7, d, e - 5); } for (let i = n; i >= 0; i--) { const [a, b] = ort0(i, rx * 1.16); q.lineTo(a, b + 9); } q.closePath(); };
  form(c, p, "#f4fcff", () => { c.beginPath(); for (let i = 0; i <= 16; i++) { const [a, b] = ort0(i / 2, rx * 1.12); c[i ? "lineTo" : "moveTo"](a, b + 5); } strich(c, 13, "#8fdcf8"); }, 4.5);
}
/** Platsch: niedriger, runder Wasserkranz; g = Größe */
function krone(c, x, u, g) {
  if (u <= 0.02 || u >= 0.96) return; const auf = Math.sin(Math.min(1, u * 1.06) * Math.PI), h = 62 * auf * g, b = (84 + 40 * u) * g, B = [0.55, 0.95, 0.7, 1.08, 0.78, 1, 0.6], n = B.length;
  form(c, q => { q.moveTo(x - b * 0.72, 4); q.quadraticCurveTo(x - b, -h * 0.2, x - b * 1.12, -h * 0.55); for (let i = 0; i < n; i++) { const a0 = x + mix(-1.12, 1.12, i / n) * b, a1 = x + mix(-1.12, 1.12, (i + 1) / n) * b, y = -h * 1.5 * B[i]; q.bezierCurveTo(a0 - 2, y, a1 + 2, y, a1, -h * (i === n - 1 ? 0.55 : 0.42)); } q.quadraticCurveTo(x + b, -h * 0.2, x + b * 0.72, 4); q.quadraticCurveTo(x, 20, x - b * 0.72, 4); q.closePath(); }, lin(c, -h * 1.2, 8, [[0, "#f1fcff"], [0.45, WASL], [1, WAS]]), null, L);
  for (let i = 0; i < 6; i++) { const w = -Math.PI * (0.1 + i * 0.16), r = (84 + 150 * u) * g; if (Math.sin(w) * r * 0.72 + 150 * u * u < -6) tropfen(c, x + Math.cos(w) * r, Math.sin(w) * r * 0.72 + 150 * u * u, 7 + (i % 3) * 3, Math.cos(w) * 0.8); }
}
// ---------- Wal (0,0 = Mitte der Wasserlinie, schaut nach +x) ----------
// Ein satter Tropfen, der unten über den Pfützenrand quillt wie ein Muffin über sein Förmchen
const leib = q => { q.moveTo(-58, 8); q.bezierCurveTo(-58, -14, -70, -22, -104, -32); q.bezierCurveTo(-196, -58, -236, -118, -234, -186); q.bezierCurveTo(-230, -288, -128, -334, 4, -334); q.bezierCurveTo(146, -334, 246, -286, 246, -184); q.bezierCurveTo(246, -112, 200, -56, 106, -32); q.bezierCurveTo(70, -22, 58, -14, 58, 8); q.closePath(); };
const laecheln = q => { q.moveTo(-120, -172); q.bezierCurveTo(-70, -118, 150, -112, 206, -178); };
function flosse(c, x, y, w, sp, dunkel) { // sp -1 = nach -x
  at(c, x, y, w, 1, () => { c.scale(sp, 1); form(c, q => { q.moveTo(-10, -30); q.bezierCurveTo(48, -46, 104, -30, 130, 8); q.bezierCurveTo(136, 22, 120, 26, 104, 26); q.bezierCurveTo(60, 38, 24, 36, -8, 28); q.closePath(); }, dunkel ? ULD : UL, () => { fleck(c, 60, 34, 80, 17, dunkel ? "#142480" : ULD); fleck(c, 50, -24, 36, 6, dunkel ? UL : ULL, 0.15); }, 6); });
}
const schildchen = (c, s, dreh) => at(c, 0, 0, dreh, 1, () => {
  form(c, box(-88, -34, 176, 68, 13), "#ff4a57", () => { c.fillStyle = "#ff8a8f"; c.fillRect(-100, -38, 200, 13); c.fillStyle = "#d42e44"; c.fillRect(-100, 23, 200, 20); }, 6); shape(c, box(-79, -25, 158, 50, 8), null, "#fff", 3.5);
  c.save(); c.scale(s.dir, 1); c.font = "38px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText("BESETZT", 0, 2); c.restore();
});
function buerste(c) { // Stiel nach oben, Borsten nach +x
  rohr(c, q => { q.moveTo(0, 34); q.quadraticCurveTo(-5, -30, 0, -66); }, 11, "#d9995a");
  form(c, q => { for (let i = 0; i < 5; i++) { const y = -146 + i * 17; q.rect(12, y, 24, 13); } }, "#fff3cf", null, 4);
  form(c, box(-15, -156, 32, 98, 15), "#e0a05c", () => { c.fillStyle = "#b06f33"; c.fillRect(-20, -160, 14, 110); }, 5);
  for (const [x, y, r] of [[36, -146, 15], [47, -122, 18], [38, -94, 15], [56, -140, 9]]) { shape(c, ell(x, y, r), "#fff", INK, 4); fleck(c, x - r * 0.2, y + r * 0.45, r * 0.55, r * 0.25, "#c5e8fb"); }
}
function wal(c, s, t) {
  const w = Math.sin(t * 9) * 0.06;
  // hinten: Flosse mit Rückenbürste
  at(c, -262, -262, -0.2 + w * 2, 1.05, () => buerste(c));
  flosse(c, -196, -160, 0.86 + w, -1, true);
  // vorn: Flosse hält das Schild hoch
  at(c, 352, -262 + w * 30, 0, 1.12, () => schildchen(c, s, 0.1 + w));
  flosse(c, 222, -158, -0.6 + w, 1.08, false);
  form(c, leib, lin(c, -334, 0, [[0, ULL], [0.32, UL], [1, ULD]]), () => {
    // Bauch: weiß bis in die Taille, ringsum bleibt ein blauer Rand
    const bauch = q => { laecheln(q); q.bezierCurveTo(196, -98, 128, -52, 84, -32); q.bezierCurveTo(52, -18, 44, -8, 44, 14); q.lineTo(-44, 14); q.bezierCurveTo(-44, -8, -46, -20, -66, -34); q.bezierCurveTo(-104, -62, -132, -110, -120, -172); q.closePath(); };
    fleck(c, -170, -40, 130, 64, "rgba(14,24,110,.4)", 0.5);
    c.save(); shape(c, bauch, lin(c, -170, 0, [[0, "#ffffff"], [0.6, EIS], [1, EISD]]), INK, L); inside(c, bauch, () => {
      c.beginPath(); for (let i = 1; i < 8; i++) { const u = i / 8, x0 = mix(-120, 206, u), x1 = mix(-44, 44, u), xm = mix(-112, 172, u); c.moveTo(x0, -150 + Math.sin(u * Math.PI) * 28); c.bezierCurveTo(xm, -86, x1 * 1.5, -48, x1, 10); } strich(c, 5, "#8fb3de");
      fleck(c, 0, 4, 90, 24, "rgba(70,110,180,.35)");
    }); c.restore();
    fleck(c, -64, -298, 84, 19, "#8cb3ff", -0.2); fleck(c, -188, -222, 12, 34, "#8cb3ff", 0.32);
    for (const [x, y, r] of [[-150, -232, 9], [-124, -250, 6], [-158, -204, 6], [150, -292, 7], [172, -276, 5]]) fleck(c, x, y, r, r * 0.8, "rgba(214,232,255,.8)");
  }, 7);
  // Speckröllchen quillt über den Pfützenrand
  c.beginPath(); c.moveTo(-86, -20); c.quadraticCurveTo(-72, -8, -50, -10); c.moveTo(86, -20); c.quadraticCurveTo(72, -8, 50, -10); strich(c, 5, INK);
  // verlegenes Lächeln, an beiden Enden mit Grübchen
  c.beginPath(); laecheln(c); strich(c, 7.5, INK); c.beginPath(); c.moveTo(-134, -166); c.quadraticCurveTo(-122, -170, -112, -184); c.moveTo(220, -172); c.quadraticCurveTo(208, -176, 198, -190); strich(c, 6.5, INK);
  for (const [x, y] of [[-84, -194], [178, -206]]) { fleck(c, x, y, 29, 17, "rgba(255,130,170,.92)"); c.beginPath(); for (const d of [-11, 0, 11]) { c.moveTo(x + d + 3, y - 7); c.lineTo(x + d - 3, y + 7); } strich(c, 3.5, "#d2487e"); }
  // Augen schielen zum Gegner hinüber
  for (const [x, r] of [[-12, 36], [112, 34]]) { shape(c, ell(x, -214, r, r * 1.12), "#fff", INK, L); const px = x + 12, py = -203; fleck(c, px, py, r * 0.54, r * 0.58, INK); fleck(c, px + 6, py - 8, r * 0.19, r * 0.19, "#fff"); fleck(c, px - 5, py + 8, r * 0.1, r * 0.1, "#fff"); }
  c.beginPath(); c.moveTo(-52, -256); c.quadraticCurveTo(-26, -280, 6, -272); c.moveTo(94, -272); c.quadraticCurveTo(126, -276, 146, -250); strich(c, 10, INK);
}
/** Besetzt: eine Flosse hält das Schild aus der Pfütze */
function besetzt(c, s, t, k) {
  if (k < 0.03) return; const w = Math.sin(t * 15) * 0.06;
  at(c, PX - 78, 2, w - 0.08, 1.14 * Math.min(1, k), () => {
    form(c, q => { q.moveTo(-19, 16); q.bezierCurveTo(-34, -30, -26, -84, -2, -104); q.bezierCurveTo(26, -84, 32, -24, 17, 16); q.closePath(); }, UL, () => { fleck(c, 20, -30, 12, 70, ULD); fleck(c, -14, -44, 5, 26, ULL, 0.1); });
    at(c, 0, -124, 0, 1.12, () => schildchen(c, s, 0));
    form(c, q => { q.moveTo(-15, -76); q.quadraticCurveTo(-21, -104, -2, -108); q.quadraticCurveTo(17, -102, 13, -76); }, UL, null, 4.5);
  });
}
function schwanz(c, t, k) {
  const w = Math.sin(t * 10) * 0.1;
  form(c, q => { q.moveTo(-25, 0); q.bezierCurveTo(-54, -34, -34, -76, -14, -120); q.lineTo(16, -120); q.bezierCurveTo(36, -76, 54, -34, 25, 0); q.closePath(); }, linX(c, -40, 40, [[0, ULL], [0.45, UL], [1, ULD]]), null, 6);
  at(c, 0, -110, w, 1, () => form(c, q => { q.moveTo(0, 12); q.bezierCurveTo(-34, 4, -92, 6, -112, -58); q.bezierCurveTo(-72, -66, -26, -62, 0, -26); q.bezierCurveTo(26, -62, 72, -66, 112, -58); q.bezierCurveTo(92, 6, 34, 4, 0, 12); q.closePath(); }, UL, () => { fleck(c, -58, -48, 46, 13, ULL, 0.16); fleck(c, 58, -48, 46, 13, ULL, -0.16); fleck(c, 0, 14, 80, 20, ULD); }, 6));
}
function fontaene(c, h, t) { // kräftiger Strahl, der oben auseinanderbricht und links und rechts überschlägt; 0,0 = Blasloch
  const w = Math.sin(t * 20) * 3, b = 30, sp = h / 120;
  const tropf = (q, x0, y0, x1, y1, l) => { const m = (x0 + x1) / 2; q.bezierCurveTo(x0 - 1, y0 + l, m - 4, Math.max(y0, y1) + l, m, Math.max(y0, y1) + l); q.bezierCurveTo(m + 4, Math.max(y0, y1) + l, x1 + 1, y1 + l * 0.8, x1, y1); };
  for (const e of [-1, 1]) at(c, 0, 0, 0, 1, () => { c.scale(e, 1);
    // zwei Zungen fallen in Tropfen aus, davor lösen sich einzelne Kugeln
    form(c, q => { q.moveTo(4, -h + 26); q.bezierCurveTo(34, -h + 14, 48, -h + 26, 52, -h + 48 * sp); tropf(q, 52, -h + 48 * sp, 74, -h + 44 * sp, 24 * sp + w); q.quadraticCurveTo(78, -h + 34 * sp, 86, -h + 44 * sp); tropf(q, 86, -h + 44 * sp, 124, -h + 46 * sp, 44 * sp - w * 2); q.bezierCurveTo(134, -h - 14, 88, -h - 44, 34, -h - 32); q.lineTo(-6, -h - 20); q.closePath(); }, lin(c, -h - 40, -h + 90, [[0, "#f4fdff"], [0.35, WASL], [0.8, "#8fdcf8"], [1, WAS]]), () => { c.beginPath(); c.moveTo(20, -h + 2); c.bezierCurveTo(52, -h - 6, 88, -h + 6, 98, -h + 40 * sp); c.moveTo(30, -h + 18); c.quadraticCurveTo(54, -h + 14, 62, -h + 40 * sp); strich(c, 6, "#5cc4f2"); }, L);
    const u = (t * 2.6 + (e > 0 ? 0.3 : 0)) % 1; tropfen(c, 107, -h + 112 * sp + u * 60, 10 * (1 - u * 0.5)); tropfen(c, 63, -h + 92 * sp + ((u + 0.5) % 1) * 40, 7);
  });
  form(c, q => { q.moveTo(-b, 10); q.bezierCurveTo(-b + 6, -h * 0.4, -b - 2, -h * 0.7, -b - 26, -h - 18 + w); q.quadraticCurveTo(0, -h - 44, b + 26, -h - 18 - w); q.bezierCurveTo(b + 2, -h * 0.7, b - 6, -h * 0.4, b, 10); q.closePath(); }, linX(c, -46, 46, [[0, WAS], [0.35, "#effbff"], [0.62, WASL], [1, WASD]]), () => { c.beginPath(); for (const x of [-12, 4, 18]) { const y = (t * 500 + x * 9) % 60; c.moveTo(x, 6 - y); c.quadraticCurveTo(x * 1.1, -h * 0.5 - y * 0.4, x * 2.4, -h - 20); } strich(c, 6, "rgba(255,255,255,.95)"); }, L);
  // Schaumkissen, auf dem der Schuh steht
  const P = [[-44, -20, 17], [-16, -28, 20], [16, -28, 20], [44, -20, 17]]; c.beginPath(); for (const [x, y, q] of P) { c.moveTo(x + q, -h + y); c.arc(x, -h + y + Math.sin(t * 18 + x) * 2, q, 0, TAU); } strich(c, 10, INK); c.fillStyle = "#fff"; c.fill(); for (const [x, y, q] of P) fleck(c, x, -h + y + q * 0.5, q * 0.7, q * 0.3, "#c5e8fb");
  // Schaum rund ums Blasloch
  for (const [x, y, r] of [[-38, 4, 13], [38, 4, 13], [-20, 10, 12], [20, 10, 12], [0, 12, 13]]) shape(c, ell(x, y, r), "#fff", INK, 4); for (const [x, y, r] of [[-38, 4, 10], [38, 4, 10], [-20, 9, 11], [20, 9, 11], [0, 11, 12]]) fleck(c, x, y, r, r, "#fff");
}
// ---------- Gegner mit Schwimmring und Handtuch ----------
function gegner(c, s, t, o) { // o.nass, o.tuch 0..1
  const col = team(1 - s.i), n = 12, k = Math.min(1, o.tuch), w = Math.sin(t * 8) * 3, reif = (a0, a1) => { const teil = () => { c.beginPath(); c.ellipse(0, -26, 74, 21, 0, a0, a1); }; teil(); strich(c, 41, INK); teil(); strich(c, 31, "#fff"); c.save(); c.lineCap = "butt"; for (let i = 0; i < n; i += 2) { const w0 = i / n * TAU, w1 = w0 + TAU / n; if (w0 >= a0 - 0.01 && w1 <= a1 + 0.01) { c.beginPath(); c.ellipse(0, -26, 74, 21, 0, w0, w1); strich(c, 31, "#ff5b6e"); } } c.restore(); };
  // Handtuch hinter dem Kopf: hängt im Nacken wie ein kleiner Umhang
  if (k > 0) form(c, q => { q.moveTo(-40, -92 * k); q.bezierCurveTo(-78, -90 * k, -92, -66, -94 + w, -34); q.lineTo(94 - w, -34); q.bezierCurveTo(92, -66, 78, -90 * k, 40, -92 * k); q.closePath(); }, "#e8a03a", () => { c.beginPath(); for (const e of [-1, 1]) { c.moveTo(e * 78, -84); c.quadraticCurveTo(e * 88, -50, e * 86, -10); } strich(c, 6, "#b8701c"); });
  reif(Math.PI, TAU);
  drawHead(c, s.gegner, 0, -72, 56, { dir: -1, mood: o.nass ? "sad" : "", look: o.look ?? Math.PI, t });
  drawWornShoe(c, undefined, -9, -2, 22, -1, col, 0, 0);
  reif(0, Math.PI);
  c.beginPath(); c.ellipse(0, -33, 74, 21, 0, 0.5, 1.5); strich(c, 5, "rgba(255,255,255,.75)");
  if (k > 0) for (const e of [-1, 1]) at(c, e * 56, -84, 0, 1, () => { c.scale(e, 1); // das Tuch liegt auf den Schultern, vorn fallen zwei Zipfel über den Ring
    const z = q => { q.moveTo(-12, -12); q.bezierCurveTo(16, -24, 30, 0, 30, 24); q.bezierCurveTo(30, 40, 26, 52, 32 + w * e, 70 * k); q.lineTo(20 + w * e, 64 * k); q.lineTo(10 + w * e, 78 * k); q.lineTo(-4 + w * e, 68 * k); q.lineTo(-16 + w * e, 80 * k); q.lineTo(-26 + w * e, 66 * k); q.bezierCurveTo(-18, 50, -10, 44, -2, 26); q.quadraticCurveTo(2, 4, -12, -12); q.closePath(); };
    form(c, z, "#fff8ec", () => { c.beginPath(); c.moveTo(-34, 50 * k); c.quadraticCurveTo(4, 60 * k, 44, 48 * k); strich(c, 12, "#ff9f1f"); c.beginPath(); c.moveTo(-6, 6); c.quadraticCurveTo(14, 8, 34, 4); strich(c, 9, "#ff9f1f"); c.beginPath(); c.moveTo(12, 14); c.quadraticCurveTo(14, 34, 4, 62); c.moveTo(22, 20); c.quadraticCurveTo(22, 44, 18, 60); strich(c, 3.5, "#c9bfdc"); }, 5.5);
    rohr(c, q => { q.moveTo(38, 46); q.quadraticCurveTo(26, 48, 10, 36); }, 13, col); hand(c, 4, 32, 14);
  });
}

export default {
  name: "Wal in der Pfütze", satz: "Der Schütze hüpft in eine kleine Pfütze. Leider war sie schon besetzt.",
  momente: [0.3, 0.7, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 372, ball: true, react: { opp: "walWeg", me: "walWeg" }, reaktionen: { walWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { // Ränge und Anzeigetafel treten zurück, hinter dem Wal wird es hell
      const k = smooth((s.t - RAUS) / 0.15) * aus(s, 0.24); if (k < 0.01) return;
      c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, -300, 350, [[0, "rgba(8,16,72,.8)"], [0.88, "rgba(8,22,84,.72)"], [1, "rgba(8,22,84,0)"]]); c.fillRect(-900, -900, W + 1800, 1250); c.restore();
      feld(c, s, () => { c.globalAlpha *= k; glow(c, PX - 30, -300, 520, "120,200,255", 0.75, 0.95); });
    },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), O = ort(s, 1 - s.i), PLATSCH = 0.36, sp = clamp(t / PLATSCH, 0, 1), k = back((t - RAUS) / 0.24), kx = back((t - RAUS - 0.03) / 0.26), sch = back((t - 0.98) / 0.16), fo = back((t - 1.0) / 0.17);
      K.einmal(s, "platsch", PLATSCH - 0.04, () => { a.shake(6); });
      K.einmal(s, "wal", RAUS, () => { a.shake(22); K.staub(s, a, PX, 200, 18, "rgba(200,240,255,.8)"); });
      const trocken = (c2, fn) => inside(c2, q => q.rect(-600, -1200, 2600, 1204), fn);
      feld(c, s, () => {
        c.globalAlpha *= aus(s, 0.2); const z = 1 + 0.03 * smooth((t - 0.9) / 0.2); c.translate(560, 0); c.scale(z, z); c.translate(-560, 0);
        const da = back((t + 0.08) / 0.15), beben = t > 0.52 && t < RAUS ? Math.sin(t * 60) * 5 * smooth((t - 0.52) / 0.3) : 0;
        if (kx > 0.02) K.schatten(c, PX, 190 * Math.min(1, kx), 0.24, 4);
        pfuetze(c, PX, mix(100, 88, smooth((t - RAUS) / 0.1)) * da + Math.abs(beben), t);
        // 1. Der Sprung: Füße voran, Arme hoch, mitten in die Pfütze
        const spr = (t - PLATSCH + 0.07) / 0.3;
        if (t < PLATSCH + 0.12) {
          const x = mix(S, PX, smooth(sp * 1.2)), y = -Math.sin(sp * Math.PI) * 185 + 165 * clamp((t - PLATSCH) / 0.1, 0, 1), str = 1 + 0.1 * smooth((sp - 0.5) / 0.4);
          K.schatten(c, x, 50 * (1 - 0.4 * Math.sin(sp * Math.PI)), 0.25, 3);
          trocken(c, () => at(c, x, y, (sp - 0.5) * -0.12, 1 / Math.sqrt(str), () => {
            for (const e of [-1, 1]) { const w = Math.sin(t * 30 + e) * 5; rohr(c, q => { q.moveTo(e * 46, -84); q.quadraticCurveTo(e * 80, -96, e * 84, -136 + w); }, 14, s.col); hand(c, e * 84, -138 + w); }
            drawHead(c, s.ch, 0, -74, 56, { dir: 1, mood: "happy", look: 0, t }); rohr(c, q => { q.moveTo(4, -22); q.lineTo(6, -14); }, 15, "#fff"); drawWornShoe(c, undefined, 9, -6, 25, 1, s.col, 0, 0);
          }, str));
        }
        krone(c, PX, spr, 1.05);
        // Ball fällt hinterher
        if (t < 0.6) { const u = clamp(t / 0.54, 0, 1); trocken(c, () => drawBall(c, s.skin, mix(20, PX, smooth(u * 1.1)), -30 - Math.sin(u * Math.PI) * 250 + 80 * smooth((t - 0.51) / 0.07), 27, t * 9)); }
        krone(c, PX, (t - 0.49) / 0.18, 0.55);

        // 2. Zwei Augen und das Besetzt-Schild
        if (t > 0.54 && t < RAUS + 0.02) {
          const g = back((t - 0.56) / 0.1), raus = 1 - smooth((t - RAUS + 0.05) / 0.06);
          c.beginPath(); for (const e of [-1, 1]) for (const d of [0, 20]) { const r0 = 118 + d + beben * e; c.moveTo(PX + e * r0, -18 - d * 0.4); c.quadraticCurveTo(PX + e * (r0 + 14), 0, PX + e * r0, 18 + d * 0.4); } strich(c, 5, "rgba(255,255,255,.85)");
          // vom Schützen ragt nur noch der Schuh heraus und strampelt
          const st = back((t - 0.5) / 0.12) * raus; if (st > 0.03) inside(c, q => q.rect(PX - 300, -400, 700, 398), () => at(c, PX + 88, 80 * (1 - Math.min(1, st)), 0.1 + Math.sin(t * 26) * 0.12, 1.16, () => { rohr(c, q => { q.moveTo(0, 30); q.quadraticCurveTo(-4, -20, 0, -46); }, 17, "#fff"); c.beginPath(); c.moveTo(-9, -26); c.lineTo(8, -26); strich(c, 7, s.col); at(c, -4, -60, Math.PI - 0.1, 1, () => drawWornShoe(c, undefined, 0, 0, 27, -1, s.col, 0, 0)); }));
          besetzt(c, s, t, back((t - 0.57) / 0.12) * raus);
          for (const x of [-42, 28]) { shape(c, ell(PX + x, -14, 36 * g, 36 * g), "#fff", INK, 5); fleck(c, PX + x + 10, -22, 17 * g, 19 * g, INK); fleck(c, PX + x + 16, -29, 6 * g, 6 * g, "#fff"); }
          c.beginPath(); c.ellipse(PX, 0, 97, 21, 0, 0.12, Math.PI - 0.12); c.lineTo(PX - 96, 4); c.ellipse(PX, 4, 88, 5, 0, Math.PI, TAU); c.closePath(); c.fillStyle = WAS; c.fill(); c.beginPath(); c.ellipse(PX, 0, 97, 21, 0, 0.05, Math.PI - 0.05); strich(c, L, INK); c.beginPath(); c.moveTo(PX - 74, 6); c.quadraticCurveTo(PX - 36, 13, PX - 8, 5); c.moveTo(PX + 8, 5); c.quadraticCurveTo(PX + 40, 13, PX + 74, 6); strich(c, 4, "#fff");
          for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i * 0.34) % 1, r = (9 + i * 5) * (0.5 + u * 0.6), al = 1 - u * u; c.globalAlpha *= al; const x = PX + 6 + Math.sin(i * 2.4) * 16, y = -60 - u * 90; shape(c, ell(x, y, r), "rgba(201,241,255,.85)", INK, 4); fleck(c, x - r * 0.3, y - r * 0.3, r * 0.25, r * 0.25, "#fff"); c.globalAlpha /= Math.max(0.001, al); }
        }

        // 3. Der Wal
        const lx = PX - Math.sin(NEIG) * 328 * GW, ly = -Math.cos(NEIG) * 328 * GW;
        if (sch > 0) { K.schatten(c, QX, 76, 0.25, 4); pfuetze(c, QX, 62 * Math.min(1, sch), t); at(c, QX, 0, -NEIG, Math.max(0.2, Math.min(1, sch)), () => schwanz(c, t), sch); schwapp(c, QX, 34, t, Math.min(1, sch)); }
        if (fo > 0.5) for (let i = 0; i < 8; i++) { const u = (t * 1.7 + i * 0.137) % 1, e = i % 2 ? 1 : -1, v = 90 + (i * 53) % 130; if (e < 0 || u < 0.55) tropfen(c, lx + e * (150 + v * u), -450 - 110 * u + 420 * u * u, 7 + (i % 3) * 3, e * -0.5 * (1 - u)); }
        krone(c, PX, (t - RAUS) / 0.26, 2);
        if (k > 0) {
          const atm = Math.sin(t * 11) * 0.012, oy = Math.max(0.05, k + atm), ox = Math.max(0.2, mix(0.28, 1, kx) - atm), FH = 112;
          const lochX = mix(PX, lx, Math.min(1, oy)), lochY = ly * oy;
          if (fo > 0) at(c, lochX, lochY, -NEIG * 0.5, 1, () => fontaene(c, Math.max(4, FH * fo), t));
          // Schütze thront auf der Fontäne, den Ball weit in die Höhe gereckt
          if (t > 0.97) at(c, lochX - 4, lochY - FH * fo - 40 + 130 * (1 - Math.min(1, fo)) + Math.sin(t * 16) * 5, Math.sin(t * 10) * 0.04, 1.06, () => {
            rohr(c, q => { q.moveTo(-46, -76); q.quadraticCurveTo(-92, -72, -112, -106); }, 14, s.col); drawBall(c, s.skin, -124, -140, 34, 0.5); hand(c, -114, -110);
            rohr(c, q => { q.moveTo(46, -80); q.quadraticCurveTo(84, -84, 92, -120); }, 14, s.col); hand(c, 92, -124);
            drawHead(c, s.ch, 0, -80, 58, { dir: 1, mood: "happy", look: 0, t }); drawWornShoe(c, undefined, 9, -4, 24, 1, s.col, 0, 0);
          });
          at(c, PX, 0, -NEIG, ox * GW, () => wal(c, s, t), oy * GW);
          schwapp(c, PX, 66, t, Math.min(1, k));
        }

        // Gegner: beugt sich darüber, wird nass, hüpft zurück und trocknet sich den Kopf
        const hin = smooth((t - 0.42) / 0.14), weg = smooth((t - RAUS) / 0.17), gx = mix(mix(Math.max(O, PX + 236), PX + 292, hin), 1010, weg), nass = t > RAUS + 0.05, tu = back((t - 1.03) / 0.12);
        K.schatten(c, gx, 78, 0.3, 4);
        at(c, gx, -Math.sin(weg * Math.PI) * 90 - Math.abs(Math.sin(hin * Math.PI * 2)) * 24, -0.24 * hin * (1 - weg) + 0.03 * weg, mix(1.06, 1.18, weg), () => gegner(c, s, t, { nass, tuch: tu, look: weg > 0 ? Math.PI + 0.5 : Math.PI - 0.75 }));
        if (nass) for (let i = 0; i < 5; i++) { const u = (t * 2.4 + i * 0.37) % 1; const e = i % 2 ? 1 : -1; tropfen(c, gx + e * (112 + i * 5 + u * 14), -150 + u * 80, 9 * (1 - u * 0.4)); }
      });
    },
  },
};
