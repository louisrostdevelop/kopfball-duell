// Kühlschrank zu, Party: Halle aus Glasböden im Kühlschrank. Tür zu = dunkel, das Gemüse tanzt und stößt den Ball mit der
// Hüfte weiter; Tür auf = hell, alle sind schlagartig ganz normales Essen (ohne Gesicht), nur die Discokugel dreht sich verräterisch weiter.
// Im letzten Lichtkeil hat es ein Ei nicht rechtzeitig geschafft. Durch den Spalt schaut die Katze, die die Tür aufdrückt.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, mix, poly, smooth } = K;

// ---------- Tonwert: Nebenfiguren treten ins Blauviolett zurück ----------
let DIM = 0;
const hex = h => [1, 3, 5].map(i => parseInt(h.length < 7 ? h[(i + 1) / 2] + h[(i + 1) / 2] : h.slice(i, i + 2), 16));
const ton = f => { if (!DIM || typeof f !== "string" || f[0] !== "#") return f; const a = hex(f), z = [44, 30, 122]; return `rgb(${a.map((v, i) => Math.round(mix(v, z[i], DIM))).join()})`; };
const shape = (c, p, f, l = INK, w = 4) => K.shape(c, p, ton(f), l, w), strich = (c, w, f) => K.strich(c, w, ton(f)), rohr = (c, p, w, f) => K.rohr(c, p, w, ton(f));
const zurueck = (k, fn) => { DIM = k; fn(); DIM = 0; };

// ---------- Takt: eine Runde dauert 8 s ----------
const RUNDE = 8, LOS = 3.2, STOPP = 7.2, TREFF = 3.85, SPALT = 0.3;
const uhr = t => ((t % RUNDE) + RUNDE) % RUNDE;
/** Tür 0 = zu, 1 = offen; bei 3,4 bis 4,5 s bleibt nur noch ein Spalt, breit wie der Katzenkopf */
const tuer = t => { const u = uhr(t); return u < 2.4 ? 1 : u < 3.3 ? mix(1, SPALT, smooth((u - 2.4) / 0.9)) : u < 4.6 ? SPALT : u < 5.1 ? mix(SPALT, 0, smooth((u - 4.6) / 0.5)) : u < 7 ? 0 : smooth((u - 7) / 0.35); };
/** Tanzzeit: läuft nur, solange die Tür (fast) zu ist */
const tanz = t => Math.floor(t / RUNDE) * (STOPP - LOS) + clamp(uhr(t) - LOS, 0, STOPP - LOS);
const starr = t => { const u = uhr(t); return u < LOS || u > STOPP; };
const welle = (d, v = 0, f = 0.9) => Math.cos(TAU * f * (d - (TREFF - LOS) - 0.1 + v));

// ---------- Orte ----------
const BODEN = 342, BRETT = 6, HIT = [676, 206];                 // Fußhöhe der Tänzer, Glasboden oben links, Ballmitte beim Hüftstoß
const TX = 1292, TO = -226, ANGEL = 1840, AUGE = 170;            // Türöffnung: linke Kante, Oberkante, Scharnier (rechts außen), Augenhöhe
const winkel = o => 1.35 * Math.max(0, o) ** 0.34;
/** Punkt auf dem Türblatt: u 0 = freie Kante, 1 = Scharnier; v 0 = oben, 1 = unten. Die Tür schwingt nach hinten in die Küche */
const tuerOrt = (o, u, v) => { const f = winkel(o), p = 1 / (1 + 0.28 * (1 - u) * Math.sin(f)); return [ANGEL - (1 - u) * (ANGEL - TX) * Math.cos(f) * p, AUGE + (mix(TO, FT, v) - AUGE) * p, p]; };
const flugRein = k => [mix(546, HIT[0], k), 566 + (HIT[1] - 566) * k - Math.sin(k * Math.PI) * 26];
const flugRaus = u => [HIT[0] - 270 * eo(u / 1.25), HIT[1] - 1330 * u + 1255 * u * u];

// ---------- Figurenhilfen ----------
/** Form mit farbigem Randlicht: Schein außen, Schattenseite rechts, Lichtkante links */
function koerper(c, pfad, col, rand, lw = 6, schein = 13, dunkel = K.shade(col, -0.2)) {
  if (schein && !DIM) { c.save(); c.globalAlpha *= 0.85; c.beginPath(); pfad(c); c.lineJoin = "round"; strich(c, lw + schein, rand); c.restore(); }
  shape(c, pfad, col, null);
  inside(c, pfad, () => {
    c.save(); c.translate(-11, -7); c.beginPath(); pfad(c); strich(c, 40, dunkel); c.restore();
    c.save(); c.translate(5, 4); c.beginPath(); pfad(c); strich(c, 13, rand); c.restore();
  });
  shape(c, pfad, null, INK, lw);
}
/** Biegsamer Leib von y=u (unten) bis y=o (oben); b(v) = halbe Breite, a = Hüftschwung zur Seite */
const mitte = (a, v, lehn = 0) => a * Math.sin(Math.PI * clamp(v, 0, 1) ** 0.8) + lehn * v;
const leib = (u, o, b, a, lehn = 0) => c => {
  const N = 90; for (let i = 0; i <= N; i++) { const v = i / N; c[i ? "lineTo" : "moveTo"](mitte(a, v, lehn) - b(v), mix(u, o, v)); }
  for (let i = N; i >= 0; i--) { const v = i / N; c.lineTo(mitte(a, v, lehn) + b(v), mix(u, o, v)); } c.closePath();
};
const glied = (c, x0, y0, x1, y1, x2, y2, col, w = 11) => rohr(c, k => { k.moveTo(x0, y0); k.quadraticCurveTo(x1, y1, x2, y2); }, w, col);
const hand = (c, x, y, col, r = 12) => shape(c, ell(x, y, r), col, INK, 4.5);
const fuss = (c, x, y, d, col) => shape(c, k => { k.moveTo(x - 13 * d, y); k.quadraticCurveTo(x - 15 * d, y - 20, x + 2 * d, y - 19); k.quadraticCurveTo(x + 27 * d, y - 15, x + 27 * d, y); k.closePath(); }, col, INK, 4.5);
const wange = (c, x, y, r, col = "rgba(255,80,120,.45)") => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, 0, TAU); c.fill(); };
const lachauge = (c, x, y, r) => { c.beginPath(); c.arc(x, y + r * 0.4, r, Math.PI * 1.08, Math.PI * 1.92); strich(c, 5.5, INK); };
/** Lachender Mund; erstarrt: kleines o */
function mund(c, x, y, r, st) {
  if (st) return shape(c, ell(x, y + r * 0.3, r * 0.34, r * 0.42), "#5a1236", INK, 4);
  const p = k => { k.moveTo(x - r, y); k.quadraticCurveTo(x, y + r * 0.28, x + r, y); k.quadraticCurveTo(x + r * 0.8, y + r * 1.15, x, y + r * 1.15); k.quadraticCurveTo(x - r * 0.8, y + r * 1.15, x - r, y); };
  shape(c, p, "#5a1236", null); inside(c, p, () => { c.fillStyle = "#ff7d9a"; c.beginPath(); c.ellipse(x, y + r * 1.15, r * 0.6, r * 0.5, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(x - r, y - 2, r * 2, r * 0.32); }); shape(c, p, null, INK, 4.5);
}

// ---------- Tänzer (Fußpunkt 0,0) ----------
/** Möhre: klarer Kegel, Spitze zwischen den Beinen, runde Schulter, Kraut. a = leichter Hüftschwung nach links (negativ), delle = Eindruck des Balls an der linken Hüfte */
function moehre(c, a, st, d, band, delle = 0) {
  if (st) a = delle = 0;
  const u = -10, o = -226, X = v => a * Math.sin(Math.PI * clamp(v * 1.05, 0, 1)), Y = v => mix(u, o, v), col = "#ff8a24", arm = "#f07a14", sw = Math.sin(d * 5.6) * 8;
  const b = v => (v < 0.74 ? 7 + 51 * (v / 0.74) ** 0.86 : 58 * Math.sqrt(Math.max(0, 1 - ((v - 0.74) / 0.26) ** 2.2)));
  const ein = v => delle * (Math.exp(-(((v - 0.5) / 0.1) ** 2)) - 0.28 * Math.exp(-(((v - 0.7) / 0.07) ** 2)) - 0.28 * Math.exp(-(((v - 0.3) / 0.07) ** 2)));
  const R = [], L = []; for (let i = 0; i <= 90; i++) { const v = i / 90, k = b(v); L.push([X(v) - k + ein(v), Y(v)]); R.unshift([X(v) + k, Y(v)]); } const p = poly([...L, ...R]);
  c.save(); if (st) c.rotate(0.12);
  if (!st) for (const s of [-1, 1]) { const v = 0.3; glied(c, X(v) + s * (b(v) - 8), Y(v), s * 54 + a * 0.5, -52, s * 46, -12, arm, 13); shape(c, box(s * 46 - 14, -36, 28, 22, 7), band, INK, 4.5); fuss(c, s * 46, 0, s, "#fff"); }
  // Kraut
  for (const [w, l, f] of [[-0.8, 62, "#2f9a4c"], [0.8, 62, "#2f9a4c"], [-0.36, 86, "#55cf5c"], [0.36, 84, "#55cf5c"], [0, 76, "#8bea6c"]]) at(c, X(1), o + 10, w - a * 0.012 + sw * 0.006, 1, () => shape(c, k => { k.moveTo(-6, 0); k.bezierCurveTo(-24, -l * 0.5, -13, -l, 0, -l); k.bezierCurveTo(13, -l, 24, -l * 0.5, 6, 0); k.closePath(); }, f, INK, 5));
  if (!st) for (const s of [-1, 1]) { const hx = X(0.8) + s * 88, hy = -222 - s * sw; glied(c, X(0.64) + s * 46, Y(0.64), X(0.6) + s * 98, -136, hx, hy, arm, 12); hand(c, hx, hy - 3, col, 13); }
  koerper(c, p, col, "#ffd27a", 6.5, 11);
  inside(c, p, () => { for (const [v, q, l] of [[0.14, -12, 16], [0.27, 4, 22], [0.4, -2, 26], [0.95, 0, 20]]) { const x = X(v) + q, y = Y(v); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + 5, x + l, y); strich(c, 5, "#c9520f"); } if (!st) at(c, X(0.85), Y(0.85), 0, 1, () => shape(c, box(-76, -10, 152, 20, 4), band, INK, 4.5)); });
  shape(c, p, null, INK, 6.5);
  if (!st) at(c, X(0.68) + delle * 0.12, Y(0.69), 0, 1, () => { lachauge(c, -20, 0, 11); lachauge(c, 20, 0, 11); wange(c, -35, 15, 8); wange(c, 35, 15, 8); mund(c, 0, 12, 16, 0); });
  c.restore();
}
/** Gurke mit Sonnenbrille */
function gurke(c, d, st) {
  const w = welle(d, 0.5), a = 26 * w, u = -48, o = -292, b = v => 50 * Math.sqrt(Math.max(0, 1 - Math.abs(2 * v - 1) ** 3.4)) + 2, X = v => mitte(a, v), Y = v => mix(u, o, v), col = "#3fae4d", arm = "#2f9a4c"; c.save(); if (st) c.translate(0, 44);
  if (!st) for (const s of [-1, 1]) { glied(c, s * 18, u - 8, s * 30 + a * 0.3, -30, s * 30, -9, arm, 13); fuss(c, s * 30, 0, s, "#ffd23c"); }
  if (!st) glied(c, X(0.55) + 46, Y(0.55), X(0.55) + 88, Y(0.5) + 22, X(0.5) + 52, Y(0.3), arm, 13); if (!st) hand(c, X(0.5) + 50, Y(0.3), "#6fd460", 13);
  koerper(c, leib(u, o, b, a), col, "#b9ff62");
  inside(c, leib(u, o, b, a), () => { for (const q of [-26, 2, 28]) { c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(X(i / 14) + q * Math.sin(Math.PI * clamp(i / 14, 0.1, 0.9)), Y(i / 14)); c.setLineDash([26, 17]); strich(c, 6, "rgba(16,92,58,.6)"); c.setLineDash([]); } });
  shape(c, leib(u, o, b, a), null, INK, 6);
  if (st) return c.restore();
  const fx = X(0.72) + 2, fy = Y(0.74);
  at(c, fx, fy, a * -0.004, 1, () => {
    for (const s of [-1, 1]) { const g = k => { k.moveTo(s * 4, -13); k.lineTo(s * 47, -17); k.quadraticCurveTo(s * 48, 20, s * 24, 20); k.quadraticCurveTo(s * 7, 18, s * 4, -13); k.closePath(); }; shape(c, g, "#2a1b66", INK, 5); inside(c, g, () => { c.fillStyle = "#ff5fc4"; c.fillRect(-60, 6, 120, 20); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(s * 26 - 12, -20); c.lineTo(s * 26 - 1, -20); c.lineTo(s * 26 - 14, 8); c.lineTo(s * 26 - 24, 8); c.fill(); }); shape(c, g, null, INK, 5); }
    c.beginPath(); c.moveTo(-49, -17); c.lineTo(49, -17); strich(c, 8, INK);
  });
  if (st) mund(c, fx, fy + 34, 15, 1); else { c.beginPath(); c.moveTo(fx - 17, fy + 38); c.quadraticCurveTo(fx + 6, fy + 52, fx + 20, fy + 32); strich(c, 6, INK); }
  // Zeigefinger schräg nach oben
  const hx = X(0.55) - 88, hy = Y(0.8) + w * 12; glied(c, X(0.55) - 48, Y(0.52), X(0.55) - 98, Y(0.55), hx, hy, arm, 13); at(c, hx, hy, -0.5, 1, () => { shape(c, box(-6, -34, 12, 30, 6), "#6fd460", INK, 4.5); hand(c, 0, 0, "#6fd460", 14); }); c.restore();
}
/** Brokkoli mit Riesenfrisur und Kopfhörern */
function brokkoli(c, d, st) {
  const w = welle(d, 0.25), a = 20 * w, wipp = Math.abs(w) * 7, u = -46, o = -160, arm = "#8fce8b", col = "#a8dd97", X = v => a * v; c.save(); if (st) c.translate(0, 42);
  if (!st) for (const s of [-1, 1]) { glied(c, s * 22, u - 6, s * 40 + a * 0.4, -30, s * 34, -9, arm, 13); fuss(c, s * 34, 0, s, "#ff5f9e"); }
  if (!st) { glied(c, 40, -96, 100, -84, 104, -150 + w * 16, arm, 13); hand(c, 104, -154 + w * 16, col, 13);
  glied(c, -40, -96, -98, -70, -66, -34 - w * 10, arm, 13); hand(c, -66, -34 - w * 10, col, 13); }
  const st0 = k => { k.moveTo(-40, u); k.quadraticCurveTo(-34 + a * 0.5, -100, -58 + X(1), o - 8); k.lineTo(58 + X(1), o - 8); k.quadraticCurveTo(34 + a * 0.5, -100, 42, u); k.quadraticCurveTo(0, u + 12, -40, u); k.closePath(); };
  koerper(c, st0, col, "#7dffe6");
  at(c, X(1), o - 8 - wipp, a * 0.006, 1, () => {
    const B = [[-88, -26, 46], [88, -26, 46], [-98, -78, 48], [98, -78, 48], [-62, -128, 50], [62, -128, 50], [0, -148, 54], [-46, -34, 44], [46, -34, 44], [0, -78, 72]], all = r0 => k => B.forEach(([x, y, r]) => { k.moveTo(x + r + r0, y); k.arc(x, y, r + r0, 0, TAU); });
    if (!DIM) shape(c, all(12), "rgba(90,255,226,.9)", null); shape(c, all(5), INK, null); shape(c, all(-1), "#14907f", null);
    inside(c, all(-1), () => { for (const [x, y, r] of B) { c.fillStyle = ton("#20b79a"); c.beginPath(); c.arc(x - 7, y - 9, r * 0.8, 0, TAU); c.fill(); } for (const [x, y, r] of B) { c.beginPath(); c.arc(x - 5, y - 6, r * 0.74, Math.PI * 0.95, Math.PI * 1.6); strich(c, 8, "#7dffe0"); } c.fillStyle = "rgba(40,20,120,.32)"; c.beginPath(); c.ellipse(50, 10, 130, 44, -0.25, 0, TAU); c.fill(); c.fillStyle = ton("#0e6f6c"); const n = K.rng(9); for (let i = 0; i < 34; i++) { c.beginPath(); c.arc(n(-130, 130), n(-190, 10), n(3, 6), 0, TAU); c.fill(); } });
    if (st) return;
    c.beginPath(); c.arc(0, -8, 62, Math.PI * 1.04, Math.PI * 1.96); strich(c, 18, INK); strich(c, 9, "#ff5f9e");
    for (const s of [-1, 1]) shape(c, box(s * 62 - 15, -26, 30, 50, 13), "#ff5f9e", INK, 5);
  });
  if (st) return c.restore();
  const fx = X(0.8), fy = o + 34 - wipp * 0.5; if (st) { K.auge(c, fx - 18, fy, 11, 0); K.auge(c, fx + 18, fy, 11, 0); } else { lachauge(c, fx - 19, fy, 11); lachauge(c, fx + 19, fy, 11); }
  wange(c, fx - 32, fy + 15, 8); wange(c, fx + 32, fy + 15, 8); mund(c, fx, fy + 13, 16, st); c.restore();
}
const eiform = (b, h, u = 0) => k => { k.moveTo(0, u); k.bezierCurveTo(-b * 0.9, u, -b * 1.12, -h * 0.55, -b * 0.62, -h * 0.84); k.bezierCurveTo(-b * 0.3, -h * 1.04, b * 0.3, -h * 1.04, b * 0.62, -h * 0.84); k.bezierCurveTo(b * 1.12, -h * 0.55, b * 0.9, u, 0, u); k.closePath(); };
/** Eischale: im Licht mit hellem Saum rechts (Türseite), sonst mit Randlicht */
function schale(c, p, licht) {
  if (!licht) return koerper(c, p, "#e9dcf0", "#fff", 6, 0, "#b59bcb");
  shape(c, p, "#fff3d9", null); inside(c, p, () => { c.save(); c.translate(16, -8); c.beginPath(); p(c); strich(c, 46, "#e6b58c"); c.restore(); c.save(); c.translate(-5, 3); c.beginPath(); p(c); strich(c, 17, "#fffef4"); c.restore(); }); shape(c, p, null, INK, 6);
}
const partyhut = c => { const q = poly([[-27, 5], [27, 5], [0, -56]]); shape(c, q, "#8d6bff", null); inside(c, q, () => { c.save(); c.rotate(-0.35); c.fillStyle = "#ffe884"; for (const v of [-46, -24, -2]) c.fillRect(-60, v, 120, 10); c.restore(); }); shape(c, q, null, INK, 5); shape(c, ell(0, -58, 10), "#ff5f9e", INK, 4.5); };
/** Ei 0: rechtzeitig wieder ein ganz normales Ei, nur der Partyhut sitzt noch drauf */
function eiNormal(c, d, still, licht) {
  const w = still ? 0 : welle(d, 0); c.save(); c.rotate(still ? 0 : w * 0.13);
  if (!still) { for (const s of [-1, 1]) { glied(c, s * 17, -34, s * 17, -20, s * 17, -8, "#e9d6bd", 11); fuss(c, s * 17, 0, s, "#ff5f9e"); } }
  const u = still ? 2 : -24, h = still ? 134 : 158; schale(c, eiform(56, h, u), licht); at(c, -13, -h + 8, -0.26, 1, () => partyhut(c));
  if (!still) { lachauge(c, -19, -h * 0.6, 11); lachauge(c, 19, -h * 0.6, 11); mund(c, 0, -h * 0.6 + 14, 15, 0); }
  c.restore();
}
/** Ei 1: ertappt. Rassel noch in der Luft, Zähne zusammengebissen, Blick zur Katze */
function eiErtappt(c, d, still, licht) {
  const w = still ? 0 : welle(d, 0.5), arm = "#e9d6bd", h = 166, y = -h * 0.62; c.save(); c.rotate(w * 0.13);
  for (const s of [-1, 1]) { glied(c, s * 17, -34, s * 17, -20, s * 17, -8, arm, 11); fuss(c, s * 17, 0, s, "#38c6f4"); }
  glied(c, 50, -78, 92, -84, 84, -132, arm, 12); at(c, 84, -140, 0.22 + w * 0.3, 1, () => { shape(c, box(-6, -20, 12, 38, 5), "#9a5b34", INK, 4.5); const k = ell(0, -44, 25, 29); shape(c, k, "#ff5f9e", null); inside(c, k, () => { c.beginPath(); c.moveTo(-30, -46); for (let i = 0; i < 5; i++) c.lineTo(-20 + i * 12, i % 2 ? -48 : -36); strich(c, 7, "#ffe884"); c.beginPath(); c.arc(-9, -56, 6, 0, TAU); c.fillStyle = "#ffd0e4"; c.fill(); }); shape(c, k, null, INK, 5); hand(c, 0, 2, "#fff6e2", 12); });
  schale(c, eiform(60, h, -24), licht);
  glied(c, -53, -76, -70, -58, -56, -40, arm, 11); hand(c, -55, -38, "#fff6e2", 11);
  if (still) {
    for (const s of [-1, 1]) { shape(c, ell(s * 21, y, 18, 21), "#fff", INK, 4.5); c.fillStyle = INK; c.beginPath(); c.arc(s * 21 - 2, y - 11, 7.5, 0, TAU); c.fill(); c.beginPath(); c.moveTo(s * 31, y - 29); c.quadraticCurveTo(s * 20, y - 39, s * 9, y - 36); strich(c, 5.5, INK); }
    const z = box(-23, y + 28, 46, 19, 9); shape(c, z, "#fff", null); inside(c, z, () => { for (const x of [-12, 0, 12]) { c.beginPath(); c.moveTo(x, y + 26); c.lineTo(x, y + 50); strich(c, 3, INK); } c.beginPath(); c.moveTo(-24, y + 37.5); c.lineTo(24, y + 37.5); strich(c, 3, INK); }); shape(c, z, null, INK, 4.5);
    shape(c, k => { const x = -50; k.moveTo(x, y - 46); k.quadraticCurveTo(x + 13, y - 22, x, y - 19); k.quadraticCurveTo(x - 13, y - 22, x, y - 46); }, "#7fd4ff", INK, 4);
  } else { lachauge(c, -20, y, 12); lachauge(c, 20, y, 12); mund(c, 0, y + 14, 16, 0); }
  wange(c, -40, y + 27, 9); wange(c, 40, y + 27, 9); c.restore();
}
/** Eiszapfen-Opa: hängt an der Decke und verschläft alles. Durchscheinend, Spitze unten, Bart aus Reif */
function zapfen(c, t) {
  const a = Math.sin(t * 1.5), p = k => { k.moveTo(-124, -30); k.lineTo(124, -30); k.bezierCurveTo(92, -14, 76, 6, 72, 40); k.bezierCurveTo(70, 66, 60, 74, 58, 98); k.bezierCurveTo(56, 124, 40, 132, 37, 160); k.bezierCurveTo(32, 194, 16, 214, 4, 270); k.quadraticCurveTo(0, 278, -4, 270); k.bezierCurveTo(-12, 226, -28, 204, -33, 172); k.bezierCurveTo(-36, 146, -52, 134, -56, 104); k.bezierCurveTo(-60, 76, -70, 66, -72, 38); k.bezierCurveTo(-76, 6, -92, -14, -124, -30); k.closePath(); };
  for (const [x, l] of [[-92, 62], [92, 50]]) { shape(c, k => { k.moveTo(x - 17, -30); k.quadraticCurveTo(x - 6, 0, x, l); k.quadraticCurveTo(x + 6, 0, x + 17, -30); k.closePath(); }, "#9fdcff", INK, 5); }
  shape(c, p, lin(c, -20, 260, [[0, "rgba(150,216,255,.95)"], [0.6, "rgba(120,200,255,.72)"], [1, "rgba(190,240,255,.9)"]]), null);
  inside(c, p, () => { c.fillStyle = "rgba(56,110,214,.42)"; c.beginPath(); c.moveTo(100, -40); c.lineTo(40, -40); c.quadraticCurveTo(34, 120, 0, 268); c.lineTo(100, 268); c.fill(); c.beginPath(); c.moveTo(-68, -40); c.quadraticCurveTo(-58, 60, -34, 128); strich(c, 11, "rgba(255,255,255,.85)"); c.beginPath(); c.moveTo(-26, 156); c.lineTo(-12, 206); strich(c, 7, "rgba(255,255,255,.85)"); });
  shape(c, p, null, INK, 6);
  const s = a * 3, bart = k => { k.moveTo(-46, 72); k.quadraticCurveTo(-24, 58, 0, 70); k.quadraticCurveTo(24, 58, 46, 72); k.quadraticCurveTo(44, 108, 30 + s, 126); k.lineTo(24 + s, 116); k.quadraticCurveTo(18 + s, 156, 2 + s, 186); k.quadraticCurveTo(-8 + s, 160, -16 + s, 122); k.lineTo(-28 + s, 134); k.quadraticCurveTo(-42, 108, -46, 72); k.closePath(); };
  shape(c, bart, "#f3fbff", INK, 5); for (const [x, y1] of [[-22, 108], [0, 150], [20, 106]]) { c.beginPath(); c.moveTo(x, 88); c.quadraticCurveTo(x + 3, 100, x * 0.8 + s, y1); strich(c, 4.5, "#a5cdee"); }
  for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 27, 28, 13, Math.PI * 0.1, Math.PI * 0.9); strich(c, 5.5, INK); at(c, q * 28, 13, q * 0.16, 1, () => shape(c, k => { k.moveTo(-24, 6); k.quadraticCurveTo(-14, -15, 0, -10); k.quadraticCurveTo(16, -15, 25, 7); k.quadraticCurveTo(0, 3, -24, 6); }, "#fff", INK, 4.5)); }
  shape(c, ell(0, 52, 15, 12), "#8fd6ff", INK, 5); shape(c, ell(3, 82, 9, 6 + a * 2.5), "#2a3f96", INK, 4);
  c.fillStyle = "#bfe4fb"; c.fillRect(-300, -50, 432, 33); c.fillStyle = "#f2fcff"; c.fillRect(-300, -30, 432, 5.5); c.beginPath(); c.moveTo(-300, -17); c.lineTo(132, -17); strich(c, 5.5, INK);
  const r = 17 + a * 6; shape(c, ell(17 + r, 56 + r * 0.2, r), "rgba(214,244,255,.6)", "#f2fcff", 4);
}
/** Tomate mit Schlafmütze: hält sich ein Ohr zu und klopft mit dem Löffel auf den Glasboden */
function tomate(c, d, st) {
  const k0 = st ? 0.25 : Math.max(0, Math.sin(d * 9)), arm = "#d33a2c";
  if (!st) for (const s of [-1, 1]) fuss(c, s * 26, 0, s, "#8fd0ff");
  const p = k => { k.moveTo(0, -12); k.bezierCurveTo(-62, -8, -80, -48, -70, -84); k.bezierCurveTo(-60, -124, -24, -124, 0, -116); k.bezierCurveTo(24, -124, 60, -124, 70, -84); k.bezierCurveTo(80, -48, 62, -8, 0, -12); k.closePath(); };
  koerper(c, p, "#f2533a", "#ffb08a", 6, 9);
  // Schlafmütze
  const m = k => { k.moveTo(-62, -98); k.bezierCurveTo(-48, -158, 6, -190, 62, -160); k.bezierCurveTo(100, -140, 104, -104, 100, -84); k.bezierCurveTo(86, -112, 66, -118, 54, -98); k.quadraticCurveTo(0, -122, -62, -98); k.closePath(); };
  if (st) { shape(c, K.star(0, -112, 36, 12, 5, 0.3, 0.42), "#4cbf52", INK, 5); return; }
  shape(c, m, "#5f7dff", null); inside(c, m, () => { c.fillStyle = ton("#cfe0ff"); for (const x of [-30, 14, 58]) { c.beginPath(); c.moveTo(x, -200); c.lineTo(x + 17, -200); c.lineTo(x + 34, -70); c.lineTo(x + 10, -70); c.fill(); } }); shape(c, m, null, INK, 5.5);
  shape(c, box(-70, -112, 132, 22, 11), "#fff", INK, 5); shape(c, ell(100, -78, 14), "#fff", INK, 5);
  if (st) return;
  // empörtes Gesicht
  for (const s of [-1, 1]) { shape(c, ell(s * 21, -68, 14, 13), "#fff", INK, 4.5); c.fillStyle = INK; c.beginPath(); c.arc(s * 21 + 3, -64, 6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(s * 40, -90); c.lineTo(s * 9, -77); strich(c, 7.5, INK); }
  shape(c, k => { k.moveTo(-20, -30); k.quadraticCurveTo(-18, -50, 0, -48); k.quadraticCurveTo(18, -50, 20, -30); k.quadraticCurveTo(10, -37, 0, -34); k.quadraticCurveTo(-10, -37, -20, -30); }, "#5a1236", INK, 4.5);
  glied(c, -64, -54, -104, -46, -76, -80, arm, 12); hand(c, -72, -82, "#ff7a5a", 15);
  // Löffelarm
  const w = -0.95 + k0 * 0.75; at(c, 66, -52, 0, 1, () => { glied(c, -4, 0, 30, 4, 44, -14 + k0 * 12, arm, 12); at(c, 46, -16 + k0 * 12, w, 1, () => { rohr(c, k => { k.moveTo(-14, 0); k.lineTo(48, 0); }, 7, "#dfe8ff"); shape(c, ell(64, 0, 21, 14), "#dfe8ff", INK, 5); c.beginPath(); c.ellipse(61, -2, 11, 6, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); hand(c, 0, 0, "#ff7a5a", 13); }); });
  if (k0 > 0.6 || st === 2) for (const [x, y, r] of [[128, -20, -0.7], [152, -28, 0], [172, -16, 0.7]]) at(c, x + 6, y, r, 1, () => { c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -22); strich(c, 12, INK); strich(c, 6, "#ffe884"); });
}
/** Discokugel: sauberes Kugelraster aus Längen- und Breitengraden */
function kugel(c, x, y, r, t, hell) {
  c.beginPath(); c.moveTo(x, -280); c.lineTo(x, y - r - 10); strich(c, 9, INK); strich(c, 3.5, "#c8d4ff");
  glow(c, x, y, r * 2.7, "190,170,255", 0.6 * hell); shape(c, box(x - 14, y - r - 14, 28, 18, 5), "#8d9be0", INK, 5); shape(c, ell(x, y, r), "#4b45a8", null);
  inside(c, ell(x, y, r), () => {
    const F = ["#ffffff", "#b9c8ff", "#8ff3ff", "#8d9bf0", "#ff9ee0", "#dfe6ff", "#7a84de", "#ffe58a"], N = 18, R = 8, dreh = t * 0.35, f0 = Math.floor(dreh / (TAU / N));
    for (let j = 0; j < R; j++) { const b0 = -Math.PI / 2 + (j + 0.06) * Math.PI / R, b1 = -Math.PI / 2 + (j + 0.94) * Math.PI / R;
      for (let i = 0; i <= N / 2; i++) { const l0 = -Math.PI / 2 + i * TAU / N + dreh % (TAU / N) - TAU / N, P = (b, l) => [x + Math.cos(b) * Math.sin(clamp(l, -Math.PI / 2, Math.PI / 2)) * r, y + Math.sin(b) * r], q = TAU / N; c.fillStyle = F[(((i - f0) % N + N) * 5 + j * 3 + ((i - f0 + N * 9) % N * j) % 3) % 8]; c.beginPath(); poly([P(b0, l0 + q * 0.06), P(b0, l0 + q * 0.94), P((b0 + b1) / 2, l0 + q * 0.94), P(b1, l0 + q * 0.94), P(b1, l0 + q * 0.06), P((b0 + b1) / 2, l0 + q * 0.06)])(c); c.fill(); } }
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.2, x - r * 0.1, y - r * 0.1, r * 1.15); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(0.45, "rgba(90,60,190,0)"); g.addColorStop(1, "rgba(40,16,120,.72)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  });
  shape(c, ell(x, y, r), null, INK, 6); shape(c, K.star(x - r * 0.38, y - r * 0.42, 22, 5, 4), "#fff", null);
}

// ---------- Kulisse ----------
const glasboden = (b, x0, x1, y, h = 20, a = 1) => {
  b.fillStyle = `rgba(150,215,255,${0.2 * a})`; b.beginPath(); b.moveTo(x0, y - 26); b.lineTo(x1 - 24, y - 26); b.lineTo(x1, y); b.lineTo(x0, y); b.fill();
  shape(b, box(x0 - 20, y, x1 - x0 + 20, h, 6), "#7fd0f2", INK, 5.5); b.fillStyle = "#e6fbff"; b.fillRect(x0, y + 3, x1 - x0 - 8, 5); b.fillStyle = "#4a8fd0"; b.fillRect(x0, y + h - 7, x1 - x0 - 4, 4);
};
function wand(b, R) {
  b.fillStyle = lin(b, -270, FT, [[0, "#1d1460"], [0.5, "#3a2a9c"], [1, "#5b57cf"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  glow(b, 880, 150, 520, "126,150,255", 0.62, 0.8);
  // Rückwand: senkrechte Kühlrippen und Lüftungsgitter
  for (let x = 30; x < 1240; x += 86) { b.fillStyle = "rgba(20,8,80,.2)"; b.fillRect(x, R.y0, 9, FT - R.y0); b.fillStyle = "rgba(170,190,255,.1)"; b.fillRect(x + 9, R.y0, 5, FT - R.y0); }
  // Eisrand an der Decke: glatte Kante mit einzelnen, sauberen Zapfen
  const eis = lin(b, -262, -170, [[0, "#e6f8ff"], [1, "#86c6f6"]]); for (const [x, l, w] of [[214, 40, 15], [256, 74, 19], [300, 34, 14], [420, 52, 17], [462, 28, 12], [540, 60, 17], [1130, 30, 13], [-60, 60, 18]]) { shape(b, k => { k.moveTo(x - w, -244); k.quadraticCurveTo(x - w * 0.5, -232, x, -236 + l); k.quadraticCurveTo(x + w * 0.5, -232, x + w, -244); k.closePath(); }, eis, INK, 5); b.beginPath(); b.moveTo(x - w * 0.35, -236); b.lineTo(x - 2, -236 + l * 0.5); strich(b, 3.5, "#fff"); }
  shape(b, box(-400, -330, 1700, 88, 10), "#bfe4fb", INK, 5); b.fillStyle = "#f2fcff"; b.fillRect(-400, -254, 1690, 5);
  // ferne Ränge: Glasböden mit Erbsen- und Radieschenpublikum, ganz ruhig (Köpfe wippen in mid)
  for (const [y, x0, x1] of [[-62, 596, 1250], [98, 560, 1250]]) { b.fillStyle = "rgba(160,215,255,.13)"; b.fillRect(x0, y - 16, x1 - x0, 16); b.fillStyle = "#6d86dd"; b.fillRect(x0, y, x1 - x0, 9); b.fillStyle = "#a9d6ff"; b.fillRect(x0, y, x1 - x0, 3); }
}
/** Milchglas: ruhige, kühle Fläche, Schimmer in der Mitte, sonst nur die Feldlinien */
function bodenGlas(b, R) {
  K.boden(b, R, "#6c8fe4", "#6485dc", null, "#150f4e"); const w = R.x1 - R.x0;
  inside(b, k => k.rect(R.x0, FT, w, 400), () => {
    b.fillStyle = lin(b, FT, 720, [[0, "rgba(58,44,176,.62)"], [0.3, "rgba(90,120,230,.16)"], [0.7, "rgba(120,170,250,.05)"], [1, "rgba(50,34,150,.6)"]]); b.fillRect(R.x0, FT, w, 400);
    glow(b, 560, 580, 620, "190,226,255", 0.42, 0.34);
    b.fillStyle = "rgba(255,255,255,.1)"; for (const [x, d] of [[170, 84], [288, 24]]) { b.beginPath(); b.moveTo(x + 210, FT); b.lineTo(x + 210 + d * 0.8, FT); b.lineTo(x + d - 60, 720); b.lineTo(x - 60, 720); b.fill(); }
  });
  K.fieldLines(b, "rgba(246,253,255,.95)", R); K.front(b, R, "", "#150f4e", "", true);
}
/** Küche hinter der Öffnung: hell und warm, Oberschrank, Uhr, Arbeitsplatte */
function kueche(b) {
  b.fillStyle = lin(b, TO, FT, [[0, "#fff8df"], [0.6, "#ffe9b0"], [1, "#ffcf7c"]]); b.fillRect(TX - 10, TO - 10, 800, 600);
  shape(b, box(1560, -240, 300, 170, 6), "#f0b978", "#a8683c", 5); shape(b, box(1584, -220, 110, 128, 6), "#f8cc90", "#a8683c", 4); 
  b.fillStyle = "#e8a765"; b.fillRect(TX, 262, 800, 80); b.fillStyle = "#fff0c4"; b.fillRect(TX, 256, 800, 9);
}
/** Katze, die vorsichtig hereinschaut: Blick zu den Eiern */
function katze(c, x, y, t) {
  const f = "#7c86b8", d = "#5a6197", blinz = uhr(t) % 2.6 < 0.12 && uhr(t) > 5 ? 0.15 : 1; at(c, x, y, -0.05, 1, () => {
    shape(c, k => { k.moveTo(-122, 420); k.bezierCurveTo(-122, 150, -90, 80, 0, 80); k.bezierCurveTo(90, 80, 122, 150, 122, 420); }, d, INK, 6);
    for (const s of [-1, 1]) { shape(c, poly([[s * 112, -30], [s * 98, -156], [s * 20, -92]]), f, INK, 6); shape(c, poly([[s * 98, -60], [s * 90, -126], [s * 44, -88]]), "#ff9fb8", null); }
    const k0 = k => { k.moveTo(0, -108); k.bezierCurveTo(88, -112, 130, -50, 126, 14); k.bezierCurveTo(122, 84, 64, 112, 0, 112); k.bezierCurveTo(-64, 112, -122, 84, -126, 14); k.bezierCurveTo(-130, -50, -88, -112, 0, -108); k.closePath(); };
    shape(c, k0, f, null); inside(c, k0, () => { c.fillStyle = "#9aa5d2"; c.beginPath(); c.ellipse(-10, -76, 130, 46, 0, 0, TAU); c.fill(); c.fillStyle = f; c.beginPath(); c.ellipse(0, -30, 140, 62, 0, 0, TAU); c.fill(); shape(c, ell(0, 86, 74, 54), "#fff", null); for (const q of [-26, 0, 26]) { c.beginPath(); c.moveTo(q, -120); c.lineTo(q * 0.7, -74); strich(c, 11, d); } }); shape(c, k0, null, INK, 6);
    for (const s of [-1, 1]) { const a = ell(s * 60, 0, 36, 38 * blinz); shape(c, a, "#ffe45c", null); inside(c, a, () => { c.fillStyle = "#ffc22e"; c.fillRect(-120, 12, 240, 40); c.fillStyle = INK; c.beginPath(); c.ellipse(s * 57, 13, 18, 23, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(s * 57 + 6, 4, 7, 0, TAU); c.fill(); }); shape(c, a, null, INK, 6); }
    shape(c, k => { k.moveTo(-14, 44); k.lineTo(14, 44); k.quadraticCurveTo(8, 58, 0, 60); k.quadraticCurveTo(-8, 58, -14, 44); k.closePath(); }, "#ff8fae", INK, 4.5);
    c.beginPath(); c.moveTo(-30, 70); c.quadraticCurveTo(-14, 84, 0, 62); c.quadraticCurveTo(14, 84, 30, 70); strich(c, 5, INK);
    for (const s of [-1, 1]) for (const q of [0, 1]) { c.beginPath(); c.moveTo(s * 58, 62 + q * 14); c.lineTo(s * 122, 50 + q * 28); strich(c, 3.5, "#fff"); }
  });
}
/** Katzenarm: kommt von der Schulter (sx, sy), die Pfote greift um die Türkante bei x, y */
function katzenarm(c, sx, sy, x, y) {
  const f = "#7c86b8", weg = k => { k.moveTo(sx, sy); k.quadraticCurveTo(sx + 6, y + 6, x + 6, y); };
  c.save(); c.lineCap = "round"; c.beginPath(); weg(c); K.strich(c, 62, INK); c.beginPath(); weg(c); K.strich(c, 50, f); c.beginPath(); c.moveTo(sx - 15, sy - 10); c.quadraticCurveTo(sx - 8, y - 8, x - 6, y - 14); K.strich(c, 9, "#9aa5d2");
  at(c, x + 26, y, 0.06, 1, () => {
    const p = k => { k.moveTo(-24, -31); k.bezierCurveTo(-6, -40, 14, -40, 26, -35); k.bezierCurveTo(46, -32, 50, -16, 42, -11); k.bezierCurveTo(56, -8, 56, 10, 42, 12); k.bezierCurveTo(50, 18, 44, 36, 24, 36); k.bezierCurveTo(8, 40, -10, 38, -24, 31); };
    c.beginPath(); p(c); c.fillStyle = f; c.fill(); inside(c, k => { p(k); k.closePath(); }, () => { shape(c, ell(40, 0, 36, 52), "#fff", null); }); c.beginPath(); p(c); K.strich(c, 6, INK);
    for (const q of [-12, 12]) { c.beginPath(); c.moveTo(42, q); c.lineTo(20, q * 0.9); K.strich(c, 4.5, INK); }
  }); c.restore();
}
/** Türblatt in Perspektive: freie Außenkante, dicke Gummidichtung, helle Innenschale mit zwei Fächern */
function tuerblatt(c, o) {
  const T = (u, v) => tuerOrt(o, u, v), V = (u0, v0, u1, v1) => poly([T(u0, v0), T(u1, v0), T(u1, v1), T(u0, v1)]), [ox, oy, p] = T(0, 0), [, uy] = T(0, 1), dick = 30 * p * clamp(o / SPALT, 0, 1);
  if (dick > 1) { const q = poly([[ox, oy], [ox - dick, oy + 14], [ox - dick, uy - 12], [ox, uy]]); shape(c, q, linX(c, ox - dick, ox, [[0, "#fffdf0"], [1, "#d9e6ee"]]), INK, 6); }
  shape(c, V(0, 0, 1.05, 1), "#5d7fa8", INK, 6.5);                                                    // Gummidichtung
  for (const e of [0.022, 0.044]) { c.beginPath(); V(e, e * 0.9, 1.05, 1 - e * 0.9)(c); strich(c, 4, e < 0.03 ? "#9dbbd8" : "#3f5f8c"); }
  shape(c, V(0.07, 0.06, 1.05, 0.94), linX(c, ox, 1800, [[0, "#d8f3fa"], [0.55, "#a9d3e8"], [1, "#7fabd0"]]), INK, 5.5);   // Innenschale
  shape(c, V(0.135, 0.12, 1.05, 0.88), linX(c, ox, 1800, [[0, "#93c3de"], [1, "#6a97c4"]]), "#416c9c", 4);
  // Inhalt blass und mit dünner blauer Linie: Er soll hinter Katze und Ei zurückstehen
  const L = "#6f98bd", fach = (v, teile) => { teile(); shape(c, V(0.1, v, 1.05, v + 0.11), "#cfeaf4", L, 3.5); const a = T(0.12, v + 0.03), b = T(1.05, v + 0.03); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); strich(c, 4, "#f2fcff"); };
  const ding = (u, v, fn) => { const [x, y, q] = T(u, v); at(c, x, y, 0, q, fn); };
  fach(0.3, () => { for (const u of [0.3, 0.55]) ding(u, 0.36, () => shape(c, eiform(30, 78), "#dfe6e6", L, 3.5)); });
  fach(0.8, () => ding(0.42, 0.86, () => { const k0 = box(-37, -140, 74, 140, 4); shape(c, k0, "#dcebf4", null); inside(c, k0, () => { c.fillStyle = "#9fc3e4"; c.fillRect(-40, -58, 80, 60); }); shape(c, k0, null, L, 3.5); shape(c, poly([[-37, -140], [-22, -174], [22, -174], [37, -140]]), "#9fc3e4", L, 3.5); }));
}
/** Rahmen der Öffnung (Gehäuse des Kühlschranks) mit Dichtlippe und Lampe */
function rahmen(b) {
  shape(b, poly([[TX - 46, -330], [2100, -330], [2100, TO], [TX, TO], [TX, FT + 8], [TX - 46, FT + 8]]), linX(b, TX - 46, TX, [[0, "#8fb4e2"], [0.45, "#d5ecfb"], [1, "#f1fbff"]]), INK, 6.5);
  b.fillStyle = "#5d7fa8"; b.fillRect(TX - 13, TO - 13, 9, FT - TO + 17); b.fillRect(TX - 13, TO - 13, 800, 9);
}
function lampe(b) {
  shape(b, box(1186, -196, 48, 116, 14), "#c9def4", INK, 5.5); const g = box(1194, -188, 32, 100, 10); shape(b, g, lin(b, -188, -88, [[0, "#fffef0"], [1, "#ffe9a8"]]), INK, 4); for (const y of [-160, -138, -116]) { b.beginPath(); b.moveTo(1196, y); b.lineTo(1224, y); strich(b, 3.5, "#e0b765"); }
}
const KX = 1092, KY = -98;                                     // Discokugel
const farb = (c, i, t, y0, y1, x0, x1, a) => { const p = K.streu(i + 1), x = mix(x0, x1, (p[0] + t * 0.016 * (i % 2 ? 1 : -1) + 2) % 1), y = mix(y0, y1, p[1]), F = ["255,110,200", "110,240,255", "255,220,110", "150,255,150"][i % 4]; c.fillStyle = `rgba(${F},${a})`; c.beginPath(); c.ellipse(x, y, 22, 13, -0.3, 0, TAU); c.fill(); };

const leuchte = (c, x, f, w, a) => { c.save(); c.beginPath(); c.rect(x - w * 2, FT, w * 4, 200); c.clip(); glow(c, x, FT + 6, w * 1.5, f, a, 0.75); c.restore(); };
function lebendig(c, s) {
  const t = s.t, o = tuer(t), d = tanz(t), st = starr(t), hell = 1 - clamp((o - SPALT) / 0.5, 0, 1), licht = clamp(o / SPALT, 0, 1), imLicht = o > 0.05;
  c.save(); c.lineJoin = c.lineCap = "round";
  // fernes Publikum: Erbsen und Radieschen, sehr ruhig
  for (const [y, n, x0] of [[-62, 13, 626], [98, 14, 590]]) for (let i = 0; i < n; i++) { const x = x0 + i * 47, h = st ? 0 : Math.max(0, welle(d, i * 0.17)) * 11, r = 15 + (i * 7 % 3) * 2, rad = i % 4 === 2; c.fillStyle = rad ? "#5f44b0" : "#4552b4"; if (i % 3 === 0 && !st) { c.beginPath(); c.moveTo(x - 12, y - r - h); c.lineTo(x - 20, y - 44 - h); c.moveTo(x + 12, y - r - h); c.lineTo(x + 20, y - 44 - h); strich(c, 6, c.fillStyle); } c.beginPath(); c.arc(x, y - r - h, r, 0, TAU); c.fill(); c.beginPath(); c.arc(x, y - r - h, r - 3, Math.PI * 1.1, Math.PI * 1.6); strich(c, 3.5, rad ? "#8464cc" : "#6a80d8"); }
  // Tanzlicht wandert langsam über die Wand, zwei Kegel treffen die Möhren
  if (hell > 0 && !st) {
    for (let i = 0; i < 10; i++) farb(c, i, t, -215, 300, 0, 1230, 0.2 * hell);
    c.globalAlpha = hell; for (const [x1, b, f] of [[840, 200, "255,150,225"], [430, 100, "120,240,255"]]) { const w = Math.sin(t * 0.8 + x1) * 20, g = c.createLinearGradient(KX, KY, x1, FT); g.addColorStop(0, `rgba(${f},.42)`); g.addColorStop(1, `rgba(${f},.06)`); c.fillStyle = g; c.beginPath(); c.moveTo(KX - 14, KY); c.lineTo(KX + 14, KY); c.lineTo(x1 + b + w, FT); c.lineTo(x1 - b + w, FT); c.fill(); } c.globalAlpha = 1;
    glow(c, 950, 170, 330, "255,190,235", 0.34 * hell);
  }
  // Türöffnung: Küche, Katze, Türblatt
  inside(c, k => k.rect(TX, TO, 900, FT - TO + 4), () => {
    if (o > 0) { blit(c, layer("ks-kueche", TX - 10, TO - 10, 1900, FT + 10, kueche)); at(c, 1416 + Math.max(0, o - SPALT) * 90, 4, 0, 0.9, () => katze(c, 0, 0, t)); }
    tuerblatt(c, o);
    if (o > 0.22 && o < 0.5) katzenarm(c, 1496, 232, tuerOrt(o, 0, 0)[0] - 22, 148);
  });
  blit(c, layer("ks-rahmen", TX - 60, -300, 1950, FT + 14, rahmen)); blit(c, layer("ks-lampe", 1180, -202, 1240, -74, lampe)); glow(c, 1210, -138, 130, "255,240,190", 0.6 * licht);
  if (o > 0) { glow(c, TX + 8, 60, 210, "255,240,196", 0.42 * licht, 1.7); }
  // Glasboden oben links mit Klopferin, daneben der Zapfen-Opa
  blit(c, layer("ks-brett", -60, -40, 520, 60, b => { glasboden(b, -40, 476, BRETT); }));
  zurueck(0.14, () => at(c, 330, BRETT, 0, 0.96, () => tomate(c, d, st))); at(c, 96, -226, 0, 0.94, () => zapfen(c, t));
  // weicher Widerschein auf dem Glas
  leuchte(c, 850, "255,170,80", 230, 0.35);
  keil(c, o); if (o > 0) K.fieldLines(c, `rgba(255,255,255,${0.8 * licht})`, { x0: s.x0, x1: s.x1, y1: 720 });
  // Nebenfiguren: kleiner, dunkler, einen Schritt weiter hinten
  const S = (x, w, y = BODEN + 2) => K.schatten(c, x, w, 0.4, y);
  zurueck(0.3, () => { S(196, 46, 335); at(c, 196, 334, 0, 0.8, () => gurke(c, d, st)); S(372, 58, 335); at(c, 372, 334, 0, 0.74, () => brokkoli(c, d, st)); });
  // Die Stars: das Möhren-Trio, vorn links groß, die hinteren zwei kleiner und dunkler
  const v0 = uhr(t) - TREFF, delle = v0 < -0.05 ? 0 : 31 * Math.exp(-Math.max(0, v0) * 1.3) * clamp(1 - (v0 - 0.3) / 0.35, 0, 1) * clamp((v0 + 0.05) / 0.05, 0, 1);
  [[1128, 0.78, 0.16, "#38c6f4", 0.2], [970, 0.9, 0.08, "#ffd23c", 0.13], [772, 1.3, 0, "#ff4f9a", 0]].forEach(([x, g, v, f, dk], i) => {
    const h = 0.5 + 0.5 * welle(d, -v), a = -mix(-10, 15, h); S(x, 62 * g, BODEN + 4 + i * 3); zurueck(dk, () => at(c, x, BODEN + 2 + i * 3, 0, g, () => moehre(c, a, st, d + v, f, i === 2 ? delle : 0)));
  });
  // Eier im Lichtkeil, lange Schatten nach vorn links: Partyhut und Rassel verraten sie auch dort
  if (imLicht) for (const [x, y, art] of [[1274, 384, 0], [1444, 390, 1]]) { c.save(); c.transform(1, 0, 0.95, -0.72, x, y); c.globalAlpha = 0.5 * licht; c.fillStyle = "#46309a"; c.beginPath(); eiform(56, 150)(c); if (art) { c.moveTo(-60, -196); c.ellipse(-86, -196, 26, 30, 0, 0, TAU); c.moveTo(-50, -84); c.lineTo(-92, -84); c.lineTo(-92, -170); c.lineTo(-80, -170); c.lineTo(-78, -98); c.lineTo(-46, -98); } else { c.moveTo(-50, -100); c.lineTo(-32, -200); c.lineTo(12, -130); c.closePath(); c.moveTo(-20, -202); c.arc(-32, -202, 12, 0, TAU); } c.fill(); c.restore(); }
  S(1274, 44, 386); S(1444, 44, 392);
  at(c, 1274, 384, 0, 0.88, () => eiNormal(c, d, imLicht || st, imLicht)); at(c, 1444, 390, 0, -1, () => eiErtappt(c, d, imLicht || st, imLicht), 1);
  kugel(c, KX, KY, 58, t, 0.25 + 0.75 * hell);
  // kalter Dunst an der hinteren Kante
  for (let i = 0; i < 13; i++) { const x = ((i * 137 + t * 14) % 1980) - 100, r = 60 + (i * 31 % 40); glow(c, x, 352 + (i % 3) * 8, r * 1.8, "216,236,255", 0.3, 0.16); }
  // Tür offen: Kühlschranklicht über allem
  if (o > SPALT) { const k = (o - SPALT) / (1 - SPALT); c.fillStyle = `rgba(255,244,208,${0.24 * k})`; c.fillRect(-300, -400, W + 600, 1200); }
  c.restore();
}
/** Lichtkeil vom Türspalt schräg nach links vorn: eine klare, warme Form mit schmalem weichem Rand */
function keil(c, o) {
  if (o < 0.01) return; const k = clamp(o / SPALT, 0, 1), auf = clamp((o - SPALT) / (1 - SPALT), 0, 1), x1 = Math.min(1900, tuerOrt(o, 0, 1)[0]), l = mix(800, 60, auf), r = mix(1290, 1780, auf);
  c.save(); c.beginPath(); c.rect(-400, FT, 2700, 500); c.clip(); c.globalAlpha = k;
  for (const [e, a] of [[16, 0.25], [0, 0.85]]) { const g = c.createLinearGradient(0, FT, 0, 725); g.addColorStop(0, `rgba(255,226,140,${a})`); g.addColorStop(0.5, `rgba(250,196,96,${a * 0.8})`); g.addColorStop(1, `rgba(246,170,90,${a * 0.3})`); c.fillStyle = g; c.beginPath(); poly([[TX - e * 0.5, FT - 2], [x1 + e * 0.5, FT - 2], [r + e, 725], [l - e, 725]])(c); c.fill(); }
  c.restore();
}

// ---------- Ballspur: weicher Schweif ohne Kontur, dazu Ballschatten ----------
function schweif(c, f, von, bis, w, rgb, a) {
  const N = 26, P = []; for (let i = 0; i <= N; i++) P.push(f(mix(von, bis, i / N)));
  for (const [br, al] of [[1, 0.3], [0.68, 0.35], [0.34, 0.5]]) for (let i = 0; i < N; i++) { const q = (i + 1) / N, [x0, y0] = P[i], [x1, y1] = P[i + 1], n = Math.hypot(x1 - x0, y1 - y0) || 1, b = w * br * q ** 0.7 / 2, b0 = w * br * (i / N) ** 0.7 / 2, nx = -(y1 - y0) / n, ny = (x1 - x0) / n; c.fillStyle = `rgba(${rgb},${a * al * q ** 1.3})`; c.beginPath(); c.moveTo(x0 + nx * b0, y0 + ny * b0); c.lineTo(x1 + nx * b, y1 + ny * b); c.lineTo(x1 - nx * b, y1 - ny * b); c.lineTo(x0 - nx * b0, y0 - ny * b0); c.fill(); }
}
/** Punkte der Flugbahn, zum Aufprall hin größer */
const punkte = (c, f, bis, n, fill, r0, r1) => { for (let i = 0; i < n; i++) { const k = 0.13 + i / n * 0.86; if (k > bis) break; shape(c, ell(...f(k), mix(r0, r1, i / (n - 1))), fill, INK, 4); } };
const ballschatten = (c, f, orte, rgb, a) => orte.forEach((k, i) => { const [x, y] = f(k), q = (i + 1) / orte.length; c.fillStyle = `rgba(${rgb},${a * q * 0.55})`; c.beginPath(); c.arc(x, y, 14 + 8 * q, 0, TAU); c.fill(); c.beginPath(); c.arc(x, y, 14 + 8 * q, 0, TAU); K.strich(c, 3, `rgba(255,255,255,${a * q * 0.8})`); });
export default {
  name: "Kühlschrank zu, Party", satz: "Tür zu: Das Gemüse tanzt und stößt den Ball. Tür auf: Alle tun, als wäre nichts gewesen.",
  zeit: 4.06,
  arena: { bg(b, R) { wand(b, R); bodenGlas(b, R); }, mid: lebendig },
  lage(t) {
    const u = uhr(t), start = 3.35, land = TREFF + 1.08; let b;
    if (u < 3) b = [mix(560, 1240, 0.5 - 0.5 * Math.cos(u / 3 * TAU)), G - 24]; else if (u < start) b = [mix(560, 546, (u - 3) / 0.35), mix(G - 24, 566, (u - 3) / 0.35)];
    else if (u < TREFF) b = flugRein((u - start) / (TREFF - start)); else if (u < land) b = flugRaus(u - TREFF);
    else { const a = flugRaus(land - TREFF); if (u < 6.1) { const k = (u - land) / (6.1 - land); b = [mix(a[0], 1330, k), mix(a[1], 560, k) - Math.sin(k * Math.PI) * 330]; } else { const k = clamp((u - 6.1) / 1.2, 0, 1); b = [mix(1330, 560, k), mix(560, G - 24, k * k) - Math.sin(k * Math.PI) * 250]; } }
    const weg = u > TREFF - 0.1 && u < land;
    return { p: [{ x: 470, dir: 1, kick: u > 3.25 && u < 4.4 ? 1 : 0, mood: weg ? "sad" : "" }, { x: 1440, dir: -1, h: u > TREFF && u < 4.5 ? Math.sin((u - TREFF) / 0.65 * Math.PI) * 46 : 0, mood: u > TREFF && u < land ? "happy" : "" }], b: { x: b[0], y: b[1] } };
  },
  hinten(c, s) {
    const u = uhr(s.t), v = u - TREFF; if (u < 3.35 || v > 1) return; c.save(); c.lineJoin = c.lineCap = "round"; c.globalAlpha = clamp((1 - v) / 0.3, 0, 1);
    const e = clamp((u - 3.35) / 0.5, 0.08, 1), sicht = c.globalAlpha; schweif(c, flugRein, 0.05, e, 40, "235,246,255", 0.6 * sicht); punkte(c, flugRein, e, 7, "#fff", 6, 17);
    if (v > 0) {
      schweif(c, flugRaus, 0, v, 50, "255,222,104", 1.5 * sicht); ballschatten(c, flugRaus, [0.3, 0.52, 0.74].map(k => k * v), "255,232,150", 0.8);
      const k = clamp(v / 0.06, 0.4, 1), [x, y] = HIT; glow(c, x + 14, y, 70, "255,240,180", 0.7);
      for (const r of [58, 78]) { const b = 0.3 + r * 0.001; c.beginPath(); c.arc(x + 14, y, r * k, Math.PI - b, Math.PI + b); K.strich(c, 14, INK); K.strich(c, 7, "#fff"); }
      at(c, x + 12, y, 0.12, k, () => { shape(c, K.star(0, 0, 42, 24, 8), "#ffd23c", INK, 4.5); shape(c, K.star(0, 0, 21, 11, 8), "#fff", null); });
    }
    c.restore();
  },
};
