// Skizze „Geisterbücherei“: Dachboden-Bibliothek im Spukschloss. In der Mitte sitzt ein riesiger Kürbis als Kachelofen vor dem
// Mondfenster. Die Geister sind Bibliothekare: Was herumfliegt, wird aufgeräumt. Sie wohnen in schwebenden Büchern, schnappen
// sich den Ball, tragen ihn die Punktlinie entlang und lassen ihn am Ring wieder los.
import { W, W0, G } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star } from "/js/ui/render/layers.js";

const FT = 330, VY = G - (G - FT) / 0.18, JUBEL = 3.4;
let M = W / 2;
const X = dx => M + dx * W / W0;                       // Abstand zur Mitte bei normaler Feldbreite
const at = (x, y) => M + (x - M) * (y - VY) / (G - VY);
const L2 = "#2b0f35", GOLD = "#f4a93c", CREME = "#fff0cf";
const TEAM = ["#ff7a1f", "#22cfe0"];

// ---------- Regel (rein aus Spielzeit und Spielstand) ----------
export const WARN = 1.2;
/** Geisterbuch: zu, kündigt sich an (Buch rappelt), offen. n: Takt; nach einem Transport bleibt es bis zum nächsten Takt zu */
export function buchAt(o, t) {
  const n = Math.floor((t + o.ph) / o.per), p = t + o.ph - n * o.per, q = p - o.zu;
  const leer = o.leer === n;
  return { n, offen: q >= 0 && !leer, warn: q < 0 && q > -WARN ? (q + WARN) / WARN : 0, q, rest: o.per - p, auf: leer ? 0 : smooth(clamp(q / 0.25, 0, 1)) * smooth(clamp((o.per - p) / 0.25, 0, 1)) };
}
/** Nachtrunde: ein Geist pendelt langsam über das Feld; dir: Startseite (wechselt je Anstoß) */
export function rundeAt(o, t) {
  const w = TAU / o.per, a = w * t;
  return { x: o.cx + o.dir * o.amp * Math.cos(a), y: o.cy + 14 * Math.sin(a * 3), vx: -o.dir * o.amp * w * Math.sin(a) };
}
/** Bahn des Transports: k 0..1, weich an- und auslaufend, in der Mitte tiefer (der Ball ist schwer, hub < 0) */
export const bahn = (a, z, k, hub) => { const u = smooth(k); return { x: a.x + (z.x - a.x) * u, y: a.y + (z.y - a.y) * u - 4 * hub * u * (1 - u) }; };

export function make(layout) {
  const sx = (W - 464) / 1056, m = W / 2, out = [];
  const buch = (d, dx, y, o) => out.push({ t: "buch", x: m + d * dx * sx, y, cx: m + d * dx * sx, cy: y, w: 120, h: 40, r: 58, sign: d, ph: 0, tr: null, leer: -1, ...o });
  const stapel = (dx, y, w) => out.push({ t: "plat", block: true, x: m + dx * sx, y, cx: m + dx * sx, cy: y, w, h: G - y, r: 0, sign: Math.sign(dx) || 1 });
  if (layout === 0) for (const d of [-1, 1]) buch(d, 270, 335, { per: 8, zu: 3, dauer: 1.3, hub: -88, ziel: { x: m - d * 270 * sx, y: 335 } });
  if (layout === 1) { stapel(0, 572, 176); out.push({ t: "runde", x: m, y: 350, cx: m, cy: 350, w: 90, h: 90, r: 54, amp: 340 * sx, per: 9, dir: -1, dauer: 1.2, pause: 2.5, tr: null, frei: 0 }); }
  if (layout === 2) for (const d of [-1, 1]) { buch(d, 430, 310, { per: 7, zu: 2.5, dauer: 1.1, hub: -70, ziel: { x: m + d * 100 * sx, y: 300 } }); stapel(d * 205, 568, 116); }
  return out;
}
/** Ein Rechenschritt der Mechanik (nur Ball und Hindernisse) */
export function schritt(st) {
  if (!st._an) { st._an = 1; return; }                  // erstes Bild: Spielzeit steht noch nicht
  const b = st.b, t = st.el, traegt = st.obs.find(o => o.tr);
  if (traegt) {
    const o = traegt, k = (t - o.tr.t0) / o.dauer, r = o.t === "runde" ? rundeAt(o, t) : null;
    const p = r ? { x: o.tr.x + (r.x + 0 - o.tr.x) * smooth(k * 5), y: o.tr.y + (r.y + 46 - o.tr.y) * smooth(k * 5) } : bahn(o.tr, o.ziel, k, o.hub);
    b.x = p.x; b.y = p.y; b.vx = b.vy = 0;
    if (k >= 1) { b.vy = -160; b.vx = r ? r.vx : 0; o.tr = null; if (r) o.frei = t + o.pause; }
    return;
  }
  if (b.fx) return;                                     // Super-Schüsse sind den Geistern zu wild
  for (const o of st.obs) {
    if (o.t === "buch") { const z = buchAt(o, t); if (z.offen && Math.hypot(b.x - o.x, b.y - o.y) < o.r + b.r * 0.5) { o.tr = { t0: t, x: b.x, y: b.y }; for (const q of st.obs) if (q.t === "buch") q.leer = z.n; return; } }
    if (o.t === "runde") { const r = rundeAt(o, t); if (t >= o.frei && Math.hypot(b.x - r.x, b.y - r.y) < o.r + b.r * 0.5) { o.tr = { t0: t, x: b.x, y: b.y }; return; } }
  }
}
let unterwegs = null, letztes = null;                   // laufender Transport und letztes Buch: der Träger liegt über allen Büchern
const traeger = s => s.st && s.st.obs && s.st.obs.find(o => o.tr);

// ---------- Kulisse, ruhend ----------
const BUCH = ["#7a3570", "#8d3f63", "#4d2f7c", "#356a86", "#a24b4e", "#5f2f74", "#2f7f8a", "#c26a3a"];
/** Buchreihe von x0 bis x1 auf Brett y; h: Höhe des Fachs */
function reihe(b, r, x0, x1, y, h) {
  let x = x0 + 4;
  while (x < x1 - 14) {
    const w = r(13, 27), bh = h * r(0.62, 0.9), col = BUCH[Math.floor(r(0, 7.99))];
    if (x + w > x1 - 3) break;
    if (r() < 0.08) { // liegender Stapel
      const lw = 58; if (x + lw < x1 - 4) { for (let k = 0; k < 3; k++) { const d = r(0, 8); shape(b, box(x + d, y - 13 * (k + 1), lw - 10, 13, 2), BUCH[Math.floor(r(0, 7.99))], L2, 2.5); } x += lw; continue; }
    }
    shape(b, box(x, y - bh, w, bh, 2), col, L2, 2.5);
    b.fillStyle = "rgba(255,220,180,.16)"; b.fillRect(x + 3, y - bh + 3, 3.5, bh - 6);
    b.fillStyle = r() < 0.5 ? "rgba(255,196,96,.6)" : "rgba(120,235,220,.45)"; b.fillRect(x + 2, y - bh + 9, w - 4, 3); if (r() < 0.6) b.fillRect(x + 2, y - 14, w - 4, 3);
    x += w + (r() < 0.12 ? 9 : 0.5);
  }
}
function regal(b, x0, x1, y0, fach, seed) {
  const r = rng(seed), n = Math.round((FT - y0) / fach), h = (FT - y0) / n;
  shape(b, box(x0, y0, x1 - x0, FT - y0 + 6, 4), "#24102f", L2, 5);
  for (let i = 1; i <= n; i++) { reihe(b, r, x0 + 12, x1 - 12, y0 + i * h - 8, h - 10); b.fillStyle = lin(b, y0 + (i - 1) * h, y0 + (i - 1) * h + 34, [[0, "rgba(20,6,30,.6)"], [1, "rgba(20,6,30,0)"]]); b.fillRect(x0, y0 + (i - 1) * h, x1 - x0, 34); shape(b, box(x0, y0 + i * h - 9, x1 - x0, 11, 2), "#8a4a5c", L2, 3); }
  for (const x of [x0, x1 - 13]) shape(b, box(x, y0, 13, FT - y0 + 6, 2), "#7b4058", L2, 3.5);
  shape(b, box(x0 - 10, y0 - 13, x1 - x0 + 20, 17, 4), "#a45a5e", L2, 4); b.fillStyle = "rgba(255,206,140,.5)"; b.fillRect(x0 - 6, y0 - 10, x1 - x0 + 12, 3);
}
const kuerbisP = (x, y, k) => c => { for (const [d, r] of [[-26, 24], [26, 24], [-11, 27], [11, 27], [0, 27]]) { c.moveTo(x + (d + r * 0.8) * k, y - 24 * k); c.ellipse(x + d * k, y - 24 * k, r * 0.8 * k, 25 * k, 0, 0, TAU); } };
/** Kleines Kürbislicht mit Lächeln */
function licht(b, x, y, k, gesicht = 0) {
  glow(b, x, y - 22 * k, 120 * k, "255,160,60", 0.6);
  b.beginPath(); kuerbisP(x, y, k)(b); b.lineWidth = 8; b.strokeStyle = L2; b.stroke(); b.fillStyle = "#f98425"; b.fill();
  b.strokeStyle = "rgba(170,54,24,.6)"; b.lineWidth = 2.5 * k; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(x, y - 24 * k, 13 * k, 24 * k, 0, d > 0 ? -1.3 : 1.84, d > 0 ? 1.3 : 4.44); b.stroke(); }
  shape(b, poly([[x - 5 * k, y - 48 * k], [x + 2 * k, y - 62 * k], [x + 9 * k, y - 60 * k], [x + 5 * k, y - 47 * k]]), "#3f9a80", L2, 3);
  b.fillStyle = "#fff0a0"; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(x + d * 14 * k + 6 * k, y - 28 * k); b.arc(x + d * 14 * k, y - 28 * k, 6 * k, 0, TAU); } b.fill();
  b.beginPath(); b.moveTo(x - 18 * k, y - 17 * k); b.quadraticCurveTo(x, y - (gesicht ? 14 : 10) * k, x + 18 * k, y - 17 * k); b.quadraticCurveTo(x, y + 6 * k, x - 18 * k, y - 17 * k); b.fill();
}
function fenster(b) {
  const y = 30, r = 262;
  glow(b, M, y - 40, 620, "70,214,214", 0.5);
  shape(b, ell(M, y, r + 28), "#8a4a6a", L2, 7); shape(b, ell(M, y, r + 16), "#b8687a", "#5a2850", 4);
  // Steine des Rahmens
  b.strokeStyle = "#5a2850"; b.lineWidth = 4; for (let i = 0; i < 28; i++) { const a = (i + 0.5) / 28 * TAU; b.beginPath(); b.moveTo(M + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2)); b.lineTo(M + Math.cos(a) * (r + 26), y + Math.sin(a) * (r + 26)); b.stroke(); }
  inside(b, ell(M, y, r), () => {
    b.fillStyle = lin(b, y - r, y + r * 0.7, [[0, "#0d6480"], [0.4, "#1fa3ab"], [0.75, "#7fe3cf"], [1, "#e4ffd9"]]); b.fillRect(M - r, y - r, r * 2, r * 2);
    const q = rng(5); b.fillStyle = "#eafff2"; for (let i = 0; i < 26; i++) { b.beginPath(); star(M + q(-r, r), y - q(20, r), q(1, 2), q(3, 6), 4)(b); b.fill(); }
    // Mond
    const mx = M + 118, my = y - 118; glow(b, mx, my, 260, "255,250,205", 0.8); b.fillStyle = "#fff8d4"; b.beginPath(); b.arc(mx, my, 82, 0, TAU); b.fill();
    b.fillStyle = "rgba(240,205,130,.55)"; for (const [dx, dy, k] of [[-30, -22, 15], [24, 14, 20], [30, -38, 9], [-18, 36, 11]]) { b.beginPath(); b.ellipse(mx + dx, my + dy, k, k * 0.85, 0, 0, TAU); b.fill(); }
    // Schlosstürme gegenüber, Hügel
    b.fillStyle = "#2f9ea4"; b.beginPath(); b.ellipse(M + 60, y + 190, 330, 130, 0, 0, TAU); b.fill();
    const turm = (x, w, top, spitz, col) => { b.fillStyle = col; b.fillRect(x - w / 2, top, w, 300); b.beginPath(); b.moveTo(x - w * 0.72, top + 3); b.lineTo(x, top - spitz); b.lineTo(x + w * 0.72, top + 3); b.fill(); b.strokeStyle = col; b.lineWidth = 3; b.beginPath(); b.moveTo(x, top - spitz); b.lineTo(x, top - spitz - 26); b.stroke(); b.fillStyle = "#ff9a4a"; b.beginPath(); b.moveTo(x, top - spitz - 26); b.lineTo(x + 20, top - spitz - 19); b.lineTo(x, top - spitz - 12); b.fill(); };
    turm(M - 198, 44, y - 40, 60, "#1c7488"); turm(M - 84, 38, y - 52, 52, "#1c7488"); turm(M - 142, 62, y - 96, 78, "#155f78"); b.fillStyle = "#155f78"; b.fillRect(M - 220, y - 6, 160, 260);
    b.fillStyle = "#ffd36b"; for (const [dx, dy] of [[-142, -66], [-142, -24], [-198, -12], [-84, -22]]) { b.beginPath(); b.roundRect ? b.roundRect(M + dx - 7, y + dy, 14, 22, [7, 7, 0, 0]) : b.rect(M + dx - 7, y + dy, 14, 22); b.fill(); }
    // Schleierwolken
    b.fillStyle = "rgba(240,255,244,.75)"; for (const [dx, dy, w] of [[150, -52, 96], [66, -36, 60], [-190, -140, 66]]) { b.beginPath(); b.ellipse(M + dx, y + dy, w, 11, 0, 0, TAU); b.ellipse(M + dx - 22, y + dy - 9, w * 0.5, 12, 0, 0, TAU); b.fill(); }
  });
  // Sprossen
  b.strokeStyle = L2; b.lineWidth = 15; const spr = () => { b.beginPath(); for (const a of [-2.62, -1.571, -0.52]) { b.moveTo(M, y + 40); b.lineTo(M + Math.cos(a) * r, y + Math.sin(a) * r); } b.stroke(); }; spr(); b.lineWidth = 8; b.strokeStyle = "#8a4a6a"; spr();
  shape(b, ell(M, y, r), null, L2, 5);
}
const dach = x => -404 + Math.abs(x - M) * 0.36;       // Unterkante der Dachschräge
function dachstuhl(b, R) {
  const p = c => { c.moveTo(R.x0, R.y0 - 10); c.lineTo(R.x0, dach(R.x0)); c.lineTo(M, dach(M)); c.lineTo(R.x1, dach(R.x1)); c.lineTo(R.x1, R.y0 - 10); c.closePath(); };
  b.fillStyle = "#1f0c2c"; b.beginPath(); p(b); b.fill();
  inside(b, p, () => { b.strokeStyle = "rgba(150,80,130,.3)"; b.lineWidth = 3; for (const d of [-1, 1]) for (let k = 1; k < 9; k++) { b.beginPath(); b.moveTo(M, -404 - k * 34); b.lineTo(M + d * 1700, -404 - k * 34 + 612); b.stroke(); } });
  // Sparren und Pfetten: helle Kante unten vom Kürbislicht
  for (const d of [-1, 1]) {
    const ex = M + d * 1700, n = 46; shape(b, poly([[M, -404 - n], [ex, 208 - n], [ex, 208], [M, -404]]), "#6d3555", L2, 5); b.strokeStyle = "rgba(255,170,96,.75)"; b.lineWidth = 4; b.beginPath(); b.moveTo(M, -409); b.lineTo(ex, 203); b.stroke();
  }
}
/** Stütze mit Kopfband; trägt das Dach */
function stuetze(b, x) {
  const y = dach(x) - 6, d = x < M ? 1 : -1;
  shape(b, poly([[x - d * 6, y + 104], [x + d * 92, y - 26], [x + d * 118, y - 32], [x + d * 4, y + 132]]), "#5d2c4e", L2, 4);
  shape(b, box(x - 15, y, 30, FT - y + 4, 3), linX(b, x - 15, x + 15, d > 0 ? [[0, "#54274a"], [0.6, "#7a3f58"], [1, "#b8645a"]] : [[0, "#b8645a"], [0.4, "#7a3f58"], [1, "#54274a"]]), L2, 4.5);
  shape(b, box(x - 23, FT - 26, 46, 32, 4), "#7a3f58", L2, 4.5);
}
function nische(b, x) {
  const w = 82, y0 = 24, p = c => { c.moveTo(x - w, FT); c.lineTo(x - w, y0 + 70); c.quadraticCurveTo(x - w, y0, x, y0 - 34); c.quadraticCurveTo(x + w, y0, x + w, y0 + 70); c.lineTo(x + w, FT); c.closePath(); };
  b.beginPath(); p(b); b.lineWidth = 30; b.strokeStyle = L2; b.stroke(); b.lineWidth = 20; b.strokeStyle = "#8a4a6a"; b.stroke();
  shape(b, p, lin(b, y0, FT, [[0, "#12485f"], [0.6, "#1d6d7c"], [1, "#2b8f92"]]), L2, 4);
  inside(b, p, () => { b.strokeStyle = "rgba(10,40,60,.35)"; b.lineWidth = 3; for (let y = y0; y < FT; y += 34) { b.beginPath(); b.moveTo(x - w, y); b.lineTo(x + w, y); for (let k = -1; k < 3; k++) { const xx = x - w + 58 * k + ((y - y0) / 34 % 2 ? 29 : 0); b.moveTo(xx, y); b.lineTo(xx, y + 34); } b.stroke(); } glow(b, x, 180, 130, "130,255,230", 0.35, 1.3); });
  shape(b, box(x - 74, FT - 22, 148, 28, 5), "#a45a5e", L2, 4.5);
}
function boden(b, R, L) {
  const w = R.x1 - R.x0;
  b.fillStyle = "#7c3a63"; b.fillRect(R.x0, FT, w, R.y1 - FT); L.pitch(b, R, "#82406a", "#743560", null);
  // Dielen: Fugen in Perspektive, versetzte Stöße, Astlöcher
  const kb = (R.y1 - VY) / (G - VY), r = rng(12);
  b.strokeStyle = "rgba(46,12,48,.5)"; b.lineWidth = 3;
  for (let i = -16; i <= 48; i++) { const x = i * W / 32; b.beginPath(); b.moveTo(at(x, FT), FT); b.lineTo(M + (x - M) * kb, R.y1); b.stroke();
    for (let k = 0; k < 2; k++) { const y = FT + 30 + ((i * 97 + k * 190 + 1600) % 380); b.beginPath(); b.moveTo(at(x, y), y); b.lineTo(at(x + W / 32, y), y); b.stroke(); }
    if (r() < 0.4) { const y = r(FT + 40, G + 40), xx = at(x + W / 64, y); b.strokeStyle = "rgba(46,12,48,.3)"; b.beginPath(); b.ellipse(xx, y, 9, 4, 0, 0, TAU); b.stroke(); b.strokeStyle = "rgba(46,12,48,.5)"; } }
  b.fillStyle = lin(b, FT, FT + 110, [[0, "rgba(34,8,50,.55)"], [1, "rgba(34,8,50,0)"]]); b.fillRect(R.x0, FT, w, 110);
  // Licht: Der Kürbis wirft sein Lächeln auf die Dielen
  glow(b, M, FT + 40, 640, "255,140,50", 0.62, 0.42);
  b.fillStyle = "rgba(255,214,110,.30)"; b.beginPath(); b.moveTo(M - 150, 356); b.quadraticCurveTo(M, 372, M + 150, 356); b.quadraticCurveTo(M + 118, 432, M, 436); b.quadraticCurveTo(M - 118, 432, M - 150, 356); b.fill();
  for (const d of [-1, 1]) { b.beginPath(); b.ellipse(M + d * 142, 500, 62, 32, d * 0.12, 0, TAU); b.fill(); }
  for (const d of [-1, 1]) glow(b, X(d * 560), FT + 24, 230, "80,240,220", 0.3, 0.3);
  L.fieldLines(b, "rgba(255,238,205,.85)", R);
  shape(b, box(R.x0 - 10, FT - 9, w + 20, 14, 2), "#5d2c4e", L2, 4); b.fillStyle = "rgba(255,190,120,.5)"; b.fillRect(R.x0, FT - 7, w, 2.5);
  L.front(b, R, "", "#1f0a2e", "", true);
}

// ---------- Gemälde: Augen folgen dem Ball, beim Tor kommt Leben in die Rahmen ----------
const BILD = {
  graf: { w: 158, h: 186, auge: [[-19, -4, 12], [19, -4, 12]], mund: [0, 44], grund: ["#2f8f93", "#1c5f74"] },
  dame: { w: 158, h: 186, auge: [[-17, 12, 12], [17, 12, 12]], mund: [0, 43], grund: ["#e0733a", "#a83f42"] },
  hund: { w: 128, h: 138, auge: [[-19, -12, 11], [19, -12, 11]], mund: [0, 28], grund: ["#e0913a", "#a8503f"] },
  eule: { w: 128, h: 138, auge: [[-20, -8, 17], [20, -8, 17]], mund: null, grund: ["#2f8f93", "#1c5f74"] },
};
const HAUT = "#f6c79c", L3 = "#3a1638";
function malen(b, art) {
  const D = BILD[art], w = D.w, h = D.h;
  b.fillStyle = "rgba(16,4,26,.45)"; b.beginPath(); box(-w / 2 - 8, -h / 2 + 4, w + 26, h + 22, 14)(b); b.fill();
  shape(b, box(-w / 2 - 15, -h / 2 - 15, w + 30, h + 30, 14), lin(b, -h / 2, h / 2, [[0, "#ffd268"], [1, "#d9762c"]]), L2, 5);
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) shape(b, ell(dx * (w / 2 + 8), dy * (h / 2 + 8), 13), "#ffdf8a", L2, 4);
  shape(b, ell(0, -h / 2 - 14, 22, 13), "#ffdf8a", L2, 4);
  shape(b, box(-w / 2, -h / 2, w, h, 6), lin(b, -h / 2, h / 2, [[0, D.grund[0]], [1, D.grund[1]]]), L2, 4.5);
  inside(b, box(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 5), () => {
    glow(b, 0, -10, 100, "255,240,190", 0.4);
    if (art === "graf") {
      shape(b, ell(0, 112, 76, 50), "#6b2f8a", L3, 4); krause(b, 0, 66, 60);
      shape(b, ell(0, 8, 47, 52), HAUT, L3, 4.5); for (const d of [-1, 1]) { shape(b, ell(d * 48, 8, 9, 13), HAUT, L3, 4); b.fillStyle = "rgba(240,110,90,.45)"; b.beginPath(); b.arc(d * 31, 22, 10, 0, TAU); b.fill(); }
      shape(b, ell(0, 14, 11, 14), "#eda27c", L3, 4);
    }
    if (art === "dame") {
      shape(b, ell(0, 116, 70, 48), "#2b7f9a", L3, 4);
      shape(b, c => { c.moveTo(-46, 34); c.bezierCurveTo(-78, -10, -56, -98, 0, -98); c.bezierCurveTo(56, -98, 78, -10, 46, 34); c.closePath(); }, "#c9a5ec", L3, 4.5);
      b.strokeStyle = "#8f68bd"; b.lineWidth = 4; for (const d of [-1, 1]) for (const k of [0, 1]) { b.beginPath(); b.arc(d * (24 + k * 6), -62 + k * 26, 11, 0, 5); b.stroke(); }
      shape(b, box(-14, 48, 28, 30, 5), "#c98b63", L3, 4); shape(b, ell(0, 22, 39, 42), "#d99a6c", L3, 4.5);
      for (const d of [-1, 1]) { shape(b, ell(d * 42, 48, 7), "#ffd45e", L3, 3); b.fillStyle = "rgba(235,80,90,.45)"; b.beginPath(); b.arc(d * 26, 34, 8, 0, TAU); b.fill(); }
      b.fillStyle = "#ffe7a0"; for (let k = -3; k <= 3; k++) { b.beginPath(); b.arc(k * 9, 80 - Math.abs(k) * 3.5, 5, 0, TAU); b.fill(); }
      shape(b, ell(0, 26, 6, 5), "#c27c52", null);
    }
    if (art === "hund") {
      shape(b, ell(0, 84, 52, 36), "#8a2f4e", L3, 4); krause(b, 0, 52, 44);
      shape(b, ell(0, 0, 42, 44), "#f0b36a", L3, 4.5);
      for (const d of [-1, 1]) shape(b, c => { c.moveTo(d * 26, -38); c.bezierCurveTo(d * 62, -40, d * 64, 20, d * 46, 26); c.bezierCurveTo(d * 32, 22, d * 42, -10, d * 26, -38); }, "#8f4a2c", L3, 4);
      shape(b, ell(0, 18, 25, 19), "#fff0d4", L3, 3.5); shape(b, ell(0, 8, 10, 7), "#3a1638", null);
    }
    if (art === "eule") {
      shape(b, c => { c.moveTo(-44, -46); c.quadraticCurveTo(0, -26, 44, -46); c.bezierCurveTo(60, 0, 58, 70, 0, 76); c.bezierCurveTo(-58, 70, -60, 0, -44, -46); }, "#9c5a86", L3, 4.5);
      shape(b, ell(0, 44, 30, 28), "#e8b9a8", L3, 3); b.strokeStyle = "#b9748a"; b.lineWidth = 3; for (const [dx, dy] of [[-12, 36], [10, 36], [-1, 50], [-16, 58], [14, 58]]) { b.beginPath(); b.arc(dx, dy, 6, 0.3, 2.8); b.stroke(); }
      for (const d of [-1, 1]) shape(b, ell(d * 20, -8, 23), "#f3d3b4", L3, 3.5);
      shape(b, poly([[-8, 6], [8, 6], [0, 21]]), "#ffb02e", L3, 3.5);
    }
  });
}
function krause(b, x, y, w) { for (let k = -4; k <= 4; k++) shape(b, ell(x + k * w / 4.4, y - Math.abs(k) * 2.2, w / 6.2, w / 4.2), "#fff6e6", L3, 3); }
/** Gemälde je Bild: Blick, Blinzeln; freut = 0..1 (eigenes Tor), schreck = 0..1 (Gegentor) */
function gemaelde(c, art, x, y, s, k, seed) {
  const D = BILD[art], t = s.calm ? 2 : s.t, g = s.goalT, an = g < JUBEL ? Math.min(1, g / 0.15) * clamp((JUBEL - g) / 0.4, 0, 1) : 0, fr = (x < M ? 0 : 1) === s.goalI ? an : 0, sch = an - fr;
  const b = s.view && s.view.b, bx = b ? b.x : M, by = b ? b.y : 420, d = Math.hypot(bx - x, by - y) || 1, lx = clamp((bx - x) / 260, -1, 1), ly = clamp((by - y) / 260, -1, 1);
  c.save(); c.translate(x, y); c.scale(k, k);
  // Der Rahmen schaukelt am Nagel
  const pend = (fr * 0.075 * Math.sin(t * 9) + sch * 0.05 * Math.sin(t * 5)) * (s.calm ? 0 : 1); c.translate(0, -D.h / 2 - 60); c.rotate(pend); c.translate(0, D.h / 2 + 60);
  c.strokeStyle = L2; c.lineWidth = 4; c.beginPath(); c.moveTo(-D.w * 0.3, -D.h / 2 - 12); c.lineTo(0, -D.h / 2 - 58); c.lineTo(D.w * 0.3, -D.h / 2 - 12); c.stroke(); shape(c, ell(0, -D.h / 2 - 58, 6), "#ffdf8a", L2, 3);
  if (art === "dame" && fr > 0) { const u = back(fr); vogel(c, 0, -D.h / 2 - 8 - 34 * u, t); }                     // Vogel aus der Hochfrisur, über den Rahmen hinaus
  blit(c, layer("bild-" + art, -D.w / 2 - 28, -D.h / 2 - 34, D.w / 2 + 28, D.h / 2 + 34, q => malen(q, art), k));
  if (art === "graf") { const hy = -44 - fr * 78 - sch * 6; c.save(); c.translate(fr * 10, hy); c.rotate(fr * 0.35 * Math.sin(t * 6)); shape(c, box(-29, -44, 58, 46, 6), "#ff8a2a", L3, 4.5); c.fillStyle = "#6b2f8a"; c.fillRect(-27, -16, 54, 12); shape(c, box(-46, -4, 92, 12, 6), "#ff8a2a", L3, 4.5); c.restore(); }
  // Augen
  const zu = !s.calm && an === 0 && Math.sin(t * 0.9 + seed * 2.1) > 0.985;
  for (const [ex, ey, r0] of D.auge) {
    const r = r0 * (1 + 0.28 * an);
    if (zu) { c.beginPath(); c.arc(ex, ey - 2, r * 0.8, 0.3, 2.84); c.lineWidth = 4.5; c.strokeStyle = L3; c.stroke(); continue; }
    shape(c, ell(ex, ey, r, r * 1.12), "#fffdf2", L3, 3.5); const pr = r * (sch > 0.5 ? 0.34 : 0.54); c.fillStyle = "#2a1034"; c.beginPath(); c.arc(ex + lx * r * 0.42, ey + ly * r * 0.46, pr, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + lx * r * 0.42 - pr * 0.35, ey + ly * r * 0.46 - pr * 0.4, pr * 0.34, 0, TAU); c.fill();
  }
  const by2 = D.auge[0][1] - D.auge[0][2] - 9 - an * 7; c.strokeStyle = art === "dame" ? "#8f68bd" : L3; c.lineWidth = 5; c.beginPath();
  if (art !== "eule") for (const e of [-1, 1]) { const ex = D.auge[1][0] * e; c.moveTo(ex - 9, by2 + (e > 0 ? 0 : 3) + (sch && e < 0 ? 4 : 0)); c.quadraticCurveTo(ex, by2 - 5, ex + 9, by2 + (e > 0 ? 3 : 0) + (sch && e > 0 ? 4 : 0)); } c.stroke();
  // Mund
  c.lineWidth = 4.5; c.strokeStyle = L3;
  if (D.mund) { const [ux, uy] = D.mund; if (sch > 0.3) shape(c, ell(ux, uy, 7, 9 * sch), "#8c2f4f", L3, 4); else if (fr > 0.3) { shape(c, q => { q.moveTo(ux - 17, uy - 6); q.quadraticCurveTo(ux, uy - 1, ux + 17, uy - 6); q.quadraticCurveTo(ux + 12, uy + 16, ux, uy + 16); q.quadraticCurveTo(ux - 12, uy + 16, ux - 17, uy - 6); }, "#8c2f4f", L3, 4); if (art === "hund") shape(c, box(ux - 8, uy + 6, 16, 22, 8), "#ff8a9a", L3, 3.5); } else { c.beginPath(); c.moveTo(ux - 11, uy - 1); c.quadraticCurveTo(ux, uy + 8, ux + 11, uy - 1); c.stroke(); } }
  if (art === "graf") { // Schnurrbart: rollt sich vor Freude hoch
    for (const e of [-1, 1]) { const hoch = fr * 26 - sch * 14 + Math.sin(t * 1.4) * 1.5; shape(c, q => { q.moveTo(0, 26); q.bezierCurveTo(e * 22, 14, e * 40, 38, e * 60, 14 - hoch); q.bezierCurveTo(e * 62, 44 - hoch * 0.5, e * 26, 52, 0, 34); q.closePath(); }, "#9a4a2a", L3, 4); }
  }
  if (art === "eule") { shape(c, ell(20, -8, 22), null, "#ffd45e", 4); c.strokeStyle = "#ffd45e"; c.lineWidth = 3; c.beginPath(); c.moveTo(40, 0); c.quadraticCurveTo(52, 30, 44, 60); c.stroke(); if (fr > 0) for (const e of [-1, 1]) { c.save(); c.translate(e * 46, 20); c.rotate(-e * (0.6 + 1.3 * back(fr) + 0.25 * Math.sin(t * 9))); shape(c, ell(0, 28, 15, 34), "#7a3f6e", L3, 4); c.restore(); } }
  c.restore();
}
function vogel(c, x, y, t) { c.save(); c.translate(x, y + Math.sin(t * 9) * 3); for (const e of [-1, 1]) { c.save(); c.translate(e * 16, 0); c.rotate(e * (0.5 + 0.4 * Math.sin(t * 12))); shape(c, ell(e * 13, -5, 17, 8), "#ffb02e", L3, 3.5); c.restore(); } shape(c, ell(0, 0, 21, 20), "#ffd04a", L3, 4); shape(c, poly([[-5, 2], [5, 2], [0, 10]]), "#ff6b2a", L3, 3); c.fillStyle = L3; c.beginPath(); c.arc(-8, -5, 3.5, 0, TAU); c.arc(8, -5, 3.5, 0, TAU); c.fill(); c.restore(); }

// ---------- Ritterrüstung ----------
const STAHL = [[0, "#6b74b4"], [0.45, "#c3cdf2"], [1, "#7078b8"]];
function ruestung(c, x, s, i) {
  const t = s.calm ? 2 : s.t, g = s.goalT, an = g < JUBEL ? Math.min(1, g / 0.2) * clamp((JUBEL - g) / 0.4, 0, 1) : 0, froh = i === s.goalI ? an : 0, trau = an - froh, d = i ? -1 : 1, col = TEAM[i];
  const hopp = s.calm ? 0 : froh * Math.abs(Math.sin(t * 6)) * 26, y = FT - 22 - hopp, b = s.view && s.view.b, lx = clamp(((b ? b.x : M) - x) / 500, -1, 1), ly = clamp(((b ? b.y : 420) - 110) / 400, -1, 1);
  c.save(); c.translate(x, y);
  const arm = (e, wo) => { // e: Seite; wo 0 hängt, 1 jubelt
    const sx = e * 40, sy = -146, a = wo ? [sx + e * 34, sy - 30, sx + e * 24, sy - 84 + Math.sin(t * 9 + e) * 5 * froh] : [sx + e * 22, sy + 40, sx + e * 14, sy + 74];
    c.lineCap = "round"; c.lineJoin = "round"; for (const [w, k] of [[29, L2], [20, "#98a2dc"]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(sx, sy); c.lineTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.stroke(); }
    shape(c, ell(a[0], a[1], 13), "#c3cdf2", L2, 4); shape(c, ell(a[2], a[3], 15), "#e2e8ff", L2, 4); return [a[2], a[3]];
  };
  blit(c, layer("ritter-leib" + i, -70, -190, 70, 26, q => {
    for (const e of [-1, 1]) { shape(q, box(e * 21 - 14, -78, 28, 72, 9), linX(q, e * 21 - 14, e * 21 + 14, STAHL), L2, 4.5); shape(q, ell(e * 21, -44, 17, 14), "#dfe6ff", L2, 4); shape(q, c2 => { c2.moveTo(e * 21 - 17, 2); c2.lineTo(e * 21 - 15, -14); c2.lineTo(e * 21 + 15, -14); c2.quadraticCurveTo(e * 21 + 24, -6, e * 21 + 24, 2); c2.closePath(); }, "#8d97d4", L2, 4.5); }
    shape(q, c2 => { c2.moveTo(-46, -162); c2.quadraticCurveTo(0, -182, 46, -162); c2.quadraticCurveTo(52, -110, 34, -84); c2.lineTo(-34, -84); c2.quadraticCurveTo(-52, -110, -46, -162); }, linX(q, -50, 50, STAHL), L2, 5);
    shape(q, c2 => { c2.moveTo(-38, -88); c2.lineTo(38, -88); c2.lineTo(47, -56); c2.lineTo(16, -62); c2.lineTo(0, -50); c2.lineTo(-16, -62); c2.lineTo(-47, -56); c2.closePath(); }, "#8d97d4", L2, 4.5);
    // Herz auf der Brust statt eines Wappens
    shape(q, c2 => { c2.moveTo(0, -104); c2.bezierCurveTo(-36, -128, -20, -156, 0, -138); c2.bezierCurveTo(20, -156, 36, -128, 0, -104); }, col, L2, 4); shape(q, box(-40, -92, 80, 10, 4), GOLD, L2, 4);
  }));
  // Wimpelstange hinter der Hand
  if (froh < 0.3) fahne(c, d * 60, -72 - 150, 226, d, col, t); else fahne(c, d * 64, -330, 150, d, col, t * 2);
  if (froh > 0.3) { arm(-1, 1); arm(1, 1); } else { arm(-1, 0); arm(1, 0); }
  for (const e of [-1, 1]) shape(c, ell(e * 43, -150, 20, 17), "#dfe6ff", L2, 4.5);
  // Helm: Visier klappt beim Jubel hoch, drin wohnt ein kleiner Geist
  c.translate(0, -170 + trau * 12); c.rotate(trau * -d * 0.22 + froh * Math.sin(t * 6) * 0.12 + lx * 0.05);
  const w1 = Math.sin(t * 2.4) * 5; shape(c, q => { q.moveTo(-2, -72); q.bezierCurveTo(-d * 14, -122 + trau * 16, -d * 62, -112 + w1 + trau * 34, -d * 66, -52 + w1); q.bezierCurveTo(-d * 48, -78 + w1, -d * 26, -72, 2, -62); q.closePath(); }, col, L2, 4.5);
  shape(c, q => { q.moveTo(-37, 2); q.lineTo(-38, -34); q.bezierCurveTo(-36, -86, 36, -86, 38, -34); q.lineTo(37, 2); q.quadraticCurveTo(0, 16, -37, 2); }, linX(c, -38, 38, STAHL), L2, 5);
  shape(c, box(-30, -44, 60, 34, 12), "#1c1238", L2, 4);
  if (froh > 0.2) { shape(c, ell(0, -26, 25, 17), "#a9fbe6", "#17606a", 3); c.fillStyle = "#123a48"; c.beginPath(); c.ellipse(-9, -30, 4, 6, 0, 0, TAU); c.ellipse(9, -30, 4, 6, 0, 0, TAU); c.fill(); shape(c, q => { q.moveTo(-8, -20); q.lineTo(8, -20); q.quadraticCurveTo(0, -8, -8, -20); }, "#d9476a", "#123a48", 2.5); }
  else { c.fillStyle = "#9dfbe6"; for (const e of [-1, 1]) { c.beginPath(); c.ellipse(e * 12 + lx * 7, -27 + ly * 4, 7, trau > 0.3 ? 3 : 8, 0, 0, TAU); c.fill(); } }
  const v = back(froh); c.save(); c.translate(0, -34 - v * 38);
  shape(c, q => { q.moveTo(-40, -14); q.quadraticCurveTo(0, -24, 40, -14); q.lineTo(38, -2); q.quadraticCurveTo(0, -9, -38, -2); q.closePath(); }, "#e2e8ff", L2, 4); c.restore();
  c.save(); c.translate(0, -v * 6); shape(c, q => { q.moveTo(-36, -10); q.quadraticCurveTo(0, -4, 36, -10); q.lineTo(34, 5); q.quadraticCurveTo(0, 18, -34, 5); q.closePath(); }, "#aab4e8", L2, 4); c.strokeStyle = L2; c.lineWidth = 3; c.beginPath(); for (const k of [-14, 0, 14]) { c.moveTo(k, -3); c.lineTo(k, 6); } c.stroke(); c.restore();
  c.restore();
}
function fahne(c, x, top, h, d, col, t) {
  shape(c, box(x - 5, top, 10, h, 4), "#d9a05a", L2, 4); shape(c, ell(x, top - 4, 8), GOLD, L2, 4);
  const a = Math.sin(t * 3) * 5, e = Math.sin(t * 3 - 1.2) * 7, f = q => { q.moveTo(x + d * 4, top + 8); q.quadraticCurveTo(x + d * 24, top + 2 + a, x + d * 50, top + 13 + e); q.lineTo(x + d * 38, top + 32 + e); q.lineTo(x + d * 50, top + 53 + e); q.quadraticCurveTo(x + d * 24, top + 50 + a, x + d * 4, top + 58); q.closePath(); };
  shape(c, f, col, L2, 4.5); shape(c, star(x + d * 21, top + 31 + a * 0.6, 4.5, 11), CREME, null);
}

// ---------- Der große Kürbis ----------
const KY = 196;
function kuerbis(c, s) {
  const t = s.calm ? 2 : s.t, g = s.goalT, los = g < JUBEL, an = los ? Math.min(1, g / 0.25) * clamp((JUBEL - g) / 0.5, 0, 1) : 0, tr = traeger(s), staunt = tr ? 1 : 0;
  const b = s.view && s.view.b, bx = b ? b.x : M, by = b ? b.y : 420, lx = clamp((bx - M) / 420, -1, 1), ly = clamp((by - 170) / 300, -1, 1);
  const fl = s.calm ? 0 : Math.sin(t * 2.1) * 0.05 + Math.sin(t * 3.7) * 0.03, atm = s.calm ? 0 : Math.sin(t * 1.5) * 0.006 + an * Math.abs(Math.sin(t * 5)) * 0.03;
  c.save(); c.translate(M, FT + 16); c.scale(1 - atm, 1 + atm); c.translate(-M, -FT - 16);
  if (an > 0) { // Deckel auf: Licht, Geist und Seiten
    glow(c, M, FT + 90, 620, "255,190,80", 0.5 * an, 0.4); glow(c, M, 40, 300 * an, "255,190,80", 0.7 * an);
    shape(c, ell(M, 78, 92, 20), "#ffe27a", L2, 6);
    c.save(); c.beginPath(); c.rect(M - 300, -500, 600, 582); c.clip(); geist(c, M, 74 - 62 * back(an) + 40, 1.02, t, { mund: 2, blick: [lx, ly], arme: 1 }); c.restore();
  }
  blit(c, layer("kuerbis", M - 250, 40, M + 250, FT + 30, q => {
    q.fillStyle = "rgba(20,4,30,.5)"; q.beginPath(); q.ellipse(M, FT + 14, 230, 13, 0, 0, TAU); q.fill();
    const R = [[-138, 86, 122, "#c94a1e"], [138, 86, 122, "#c94a1e"], [-86, 88, 134, "#e8661c"], [86, 88, 134, "#e8661c"], [0, 84, 139, "#fb8424"]];
    q.beginPath(); for (const [d, w, h] of R) { q.moveTo(M + d + w, KY + 8); q.ellipse(M + d, KY + 8, w, h, 0, 0, TAU); } q.lineWidth = 15; q.strokeStyle = L2; q.stroke();
    for (const [d, w, h, col] of R) { shape(q, ell(M + d, KY + 8, w, h), col, "#a5371c", 4); inside(q, ell(M + d, KY + 8, w, h), () => { const e = d <= 0 ? 1 : -1; q.fillStyle = "rgba(255,206,120,.38)"; q.beginPath(); q.ellipse(M + d - w * 0.32, KY - h * 0.42, w * 0.26, h * 0.4, 0.25, 0, TAU); q.fill(); q.fillStyle = lin(q, KY + 40, KY + 146, [[0, "rgba(112,20,60,0)"], [1, "rgba(112,20,60,.5)"]]); q.fillRect(M - 260, KY + 40, 520, 110); }); }
    // türkiser Mondrand
    q.lineWidth = 6; q.strokeStyle = "rgba(130,250,226,.8)"; q.beginPath(); q.ellipse(M + 138, KY + 8, 79, 115, 0, -1.15, 0.2); q.stroke(); q.beginPath(); q.ellipse(M - 138, KY + 8, 79, 115, 0, Math.PI - 0.2, Math.PI + 1.0); q.stroke();
    glow(q, M, KY + 34, 200, "255,214,90", 0.55, 0.7);
  }));
  // Gesicht: Augen folgen dem Ball
  const gross = 1 + 0.1 * an + 0.08 * staunt, hell = lin(c, 120, 300, [[0, "#fff6b0"], [1, "#ffc23e"]]);
  for (const d of [-1, 1]) {
    const ex = M + d * 74, ey = 168, blink = !s.calm && !an && Math.sin(t * 0.7) > 0.99;
    if (blink) { c.beginPath(); c.arc(ex, ey - 10, 34, 0.35, 2.79); c.lineWidth = 11; c.strokeStyle = "#5c1c22"; c.stroke(); continue; }
    const p = q => { q.moveTo(ex - 40 * gross, ey + 26 * gross); q.bezierCurveTo(ex - 50 * gross, ey - 22 * gross, ex - 18 * gross, ey - 48 * gross, ex, ey - 48 * gross); q.bezierCurveTo(ex + 18 * gross, ey - 48 * gross, ex + 50 * gross, ey - 22 * gross, ex + 40 * gross, ey + 26 * gross); q.quadraticCurveTo(ex, ey + 42 * gross, ex - 40 * gross, ey + 26 * gross); };
    shape(c, p, hell, "#5c1c22", 8);
    const qx = ex + lx * 19, qy = ey - 4 + ly * 15; c.fillStyle = "#3a1030"; c.beginPath(); c.ellipse(qx, qy, 17, 21, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(qx - 6, qy - 9, 6, 0, TAU); c.arc(qx + 6, qy + 7, 3, 0, TAU); c.fill();
  }
  const auf = 1 + an * 0.45 + staunt * 0.12, mp = q => { q.moveTo(M - 118, 226); q.quadraticCurveTo(M, 258, M + 118, 226); q.bezierCurveTo(M + 104, 226 + 74 * auf, M + 40, 226 + 88 * auf, M, 226 + 88 * auf); q.bezierCurveTo(M - 40, 226 + 88 * auf, M - 104, 226 + 74 * auf, M - 118, 226); };
  c.save(); c.translate(0, -an * 14); shape(c, mp, lin(c, 230, 320, [[0, "#ffd24a"], [0.6, "#ff9a2e"], [1, "#e8541e"]]), "#5c1c22", 8);
  inside(c, mp, () => { // Kerzenflamme und Zahnlücke
    glow(c, M, 292, 90 * (1 + fl), "255,252,190", 0.95, 0.6);
    for (const [dx, w] of [[-44, 32], [22, 30]]) shape(c, box(M + dx, 226, w, 36, 5), "#f07a22", "#5c1c22", 6);
  }); c.restore();
  // Deckel mit Stiel und Ranke; lüpft sich beim Tor
  const hub = back(an) * 98; c.save(); c.translate(M + an * 34, 72 - hub + staunt * -5); c.rotate(an * (0.32 + 0.07 * Math.sin(t * 7)) + staunt * 0.04 * Math.sin(t * 9));
  blit(c, layer("kuerbis-deckel", -120, -96, 120, 34, q => {
    shape(q, c2 => { c2.moveTo(-98, 12); c2.bezierCurveTo(-76, -30, 76, -30, 98, 12); c2.lineTo(70, 8); c2.lineTo(48, 20); c2.lineTo(22, 10); c2.lineTo(0, 22); c2.lineTo(-24, 10); c2.lineTo(-48, 20); c2.lineTo(-70, 8); c2.closePath(); }, "#ff9430", L2, 7);
    q.strokeStyle = "#c94a1e"; q.lineWidth = 4; for (const d of [-46, -16, 18, 48]) { q.beginPath(); q.moveTo(d * 0.4, -18); q.quadraticCurveTo(d, -10, d * 1.15, 6); q.stroke(); }
    shape(q, c2 => { c2.moveTo(-22, -14); c2.quadraticCurveTo(-10, -44, -30, -70); c2.lineTo(2, -80); c2.quadraticCurveTo(12, -44, 26, -14); c2.quadraticCurveTo(0, -6, -22, -14); }, "#3fa888", L2, 6); q.strokeStyle = "#8ae8c4"; q.lineWidth = 5; q.beginPath(); q.moveTo(-10, -20); q.quadraticCurveTo(2, -44, -12, -68); q.stroke();
    q.strokeStyle = L2; q.lineWidth = 11; const rk = () => { q.beginPath(); q.moveTo(20, -22); q.bezierCurveTo(54, -58, 78, -30, 62, -20); q.bezierCurveTo(48, -14, 52, -42, 88, -38); q.stroke(); }; rk(); q.lineWidth = 5; q.strokeStyle = "#5fd0a4"; rk();
  })); c.restore();
  c.restore();
  if (los && !s.calm) for (let i = 0; i < 26; i++) { // Buchseiten und Schnipsel fliegen aus dem Kürbis
    const u = g - (i % 5) * 0.12; if (u < 0) continue; const vx = ((i * 0.618) % 1 - 0.5) * 760, vy = 520 + (i * 0.37 % 1) * 260, x = M + vx * u * (1 - u * 0.12), y = 60 - vy * u + 300 * u * u; if (y > FT - 6) continue;
    c.save(); c.translate(x, y); c.rotate(i + u * (2 + i % 3)); c.scale(1, 0.55 + 0.45 * Math.sin(u * 5 + i)); shape(c, box(-11, -8, 22, 16, 2), i % 3 ? CREME : TEAM[s.goalI] || GOLD, L2, 3); c.restore();
  }
}

// ---------- Geist und Bücher ----------
/** Freundlicher Bibliotheksgeist; o: blick, mund 0 lächelt 1 staunt 2 lacht, brille, arme 0..1 (hoch), traegt, a: Deckkraft, schlaf, schweif */
function geist(c, x, y, k, t, o = {}) {
  const w = o.calm ? 0 : t * 5, [lx, ly] = o.blick || [0, 0], L = "#164a5a", dir = o.dir || 0;
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(dir * 0.16); c.globalAlpha *= o.a ?? 1; c.lineJoin = c.lineCap = "round";
  const p = q => { q.moveTo(-40, 30); q.bezierCurveTo(-48, -20, -42, -62, 0, -62); q.bezierCurveTo(42, -62, 48, -20, 40, 30); const n = 4; for (let i = 0; i < n; i++) { const x0 = 40 - i * 20, x1 = x0 - 20, dy = Math.sin(w + i * 1.7) * 4; q.quadraticCurveTo(x0 - 3 - dir * 6, 52 + dy, x0 - 10 - dir * 4, 40 + dy); q.quadraticCurveTo(x1 + 5, 28 + dy, x1, 30); } q.closePath(); };
  // Arme
  const A = o.traegt ? [[-46, 12, -33, 46], [46, 12, 33, 46]] : o.arme ? [[-62, -12, -66, -46 + Math.sin(w * 1.6) * 6], [62, -12, 66, -46 - Math.sin(w * 1.6) * 6]] : null;
  if (A) for (const [lw, col] of [...(o.rand ? [[30, "#f2fffa"]] : []), [21, L], [12, "#8df3e0"]]) { c.lineWidth = lw; c.strokeStyle = col; for (const [i, a] of A.entries()) { c.beginPath(); c.moveTo(i ? 30 : -30, -8); c.quadraticCurveTo(a[0], a[1], a[2], a[3]); c.stroke(); } }
  c.beginPath(); p(c); if (o.rand) { c.lineWidth = 20; c.strokeStyle = "#f2fffa"; c.stroke(); } c.lineWidth = 11; c.strokeStyle = L; c.stroke(); c.fillStyle = lin(c, -62, 48, [[0, "#d8fff2"], [0.45, "#8cf3df"], [1, "#3fc9cd"]]); c.fill();
  c.fillStyle = "rgba(255,255,255,.65)"; c.beginPath(); c.ellipse(-22, -40, 9, 14, 0.5, 0, TAU); c.fill();
  c.fillStyle = "rgba(255,132,120,.6)"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 27, -6, 7, 5, 0, 0, TAU); c.fill(); }
  // Brille und Augen
  for (const d of [-1, 1]) {
    if (o.schlaf) { c.beginPath(); c.arc(d * 15 + lx * 3, -24, 8, 0.2, 2.94); c.lineWidth = 4; c.strokeStyle = L; c.stroke(); continue; }
    shape(c, ell(d * 16 + lx * 3, -23, 14), "#fffef4", "#e8632a", 4.5); c.fillStyle = "#12303f"; c.beginPath(); c.ellipse(d * 16 + lx * 8, -23 + ly * 5, 6.5, 7.5, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(d * 16 + lx * 8 - 2, -26 + ly * 5, 2.4, 0, TAU); c.fill();
  }
  const m = o.mund || 0; c.lineWidth = 4; c.strokeStyle = L;
  if (m === 0) { c.beginPath(); c.moveTo(-9 + lx * 4, -2); c.quadraticCurveTo(lx * 4, 7, 9 + lx * 4, -2); c.stroke(); } else if (m === 1) shape(c, ell(lx * 4, 2, 5, 6), "#a8344e", L, 3.5); else shape(c, q => { q.moveTo(-13, -5); q.quadraticCurveTo(0, -1, 13, -5); q.quadraticCurveTo(10, 13, 0, 13); q.quadraticCurveTo(-10, 13, -13, -5); }, "#a8344e", L, 3.5);
  // Fliege
  shape(c, q => { q.moveTo(0, 20); q.lineTo(-14, 13); q.lineTo(-14, 28); q.closePath(); q.moveTo(0, 20); q.lineTo(14, 13); q.lineTo(14, 28); q.closePath(); }, "#ff8a2a", L, 3.5);
  c.restore();
}
/** Schwebendes Buch, auf: 0 zu … 1 offen; Mitte unten (Buchrücken) bei x,y */
function geisterbuch(c, x, y, auf, rot, hell) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = "round"; c.strokeStyle = "rgba(242,255,250,.85)"; c.lineWidth = 12;
  if (auf < 0.12) { c.beginPath(); box(-52, -19, 106, 38, 7)(c); c.stroke(); } else { const h = 34 * auf; c.beginPath(); poly([[0, 20], [66, 20 - h], [60, -8 - h], [0, -6], [-60, -8 - h], [-66, 20 - h]])(c); c.stroke(); }
  if (auf < 0.12) { // zu: liegt flach, Lesezeichen hängt heraus
    shape(c, box(-52, -19, 104, 38, 7), "#1f9aa6", INK, 5); shape(c, box(-44, -11, 98, 22, 3), CREME, INK, 3.5); c.strokeStyle = "#c9a77a"; c.lineWidth = 2; c.beginPath(); for (const k of [-4, 1, 6]) { c.moveTo(-40, k); c.lineTo(52, k); } c.stroke();
    if (hell > 0) { c.fillStyle = `rgba(150,255,226,${hell})`; c.fillRect(-42, -9, 95, 18); }
    c.fillStyle = "#1f9aa6"; c.fillRect(-52, -16, 12, 32); shape(c, poly([[30, 9], [44, 9], [44, 40], [37, 32], [30, 40]]), "#ff8a2a", INK, 3.5); shape(c, box(-52, -19, 104, 38, 7), null, INK, 5);
  } else {
    const h = 34 * auf; // Flügel klappen auf
    for (const d of [-1, 1]) { shape(c, poly([[0, 20], [d * 66, 20 - h], [d * 66, 2 - h], [0, 4]]), "#1f9aa6", INK, 5); }
    for (const d of [-1, 1]) { shape(c, q => { q.moveTo(0, 10); q.quadraticCurveTo(d * 28, -2 - h * 0.5, d * 60, 8 - h); q.lineTo(d * 58, -8 - h); q.quadraticCurveTo(d * 26, -20 - h * 0.45, 0, -6); q.closePath(); }, CREME, INK, 4); c.strokeStyle = "#d1ae80"; c.lineWidth = 2; c.beginPath(); c.moveTo(d * 4, 1); c.quadraticCurveTo(d * 28, -10 - h * 0.5, d * 56, -h); c.stroke(); }
    shape(c, poly([[-7, 14], [7, 14], [7, 44], [0, 36], [-7, 44]]), "#ff8a2a", INK, 3.5);
  }
  c.restore();
}
function ring(c, x, y, t, col = "255,240,190") { c.save(); c.translate(x, y); c.rotate(t * 0.9); c.setLineDash([15, 11]); c.lineWidth = 5; c.strokeStyle = `rgba(${col},.95)`; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.stroke(); c.restore(); const y2 = y - 6 + Math.sin(t * 6) * 5; c.lineJoin = c.lineCap = "round"; for (const [w, f] of [[16, INK], [8, "#fff0be"]]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(x - 14, y2); c.lineTo(x, y2 + 14); c.lineTo(x + 14, y2); c.stroke(); } }
function punkte(c, a, z, hub, k0, t, al) { c.fillStyle = `rgba(190,255,236,${al})`; for (let i = 1; i < 15; i++) { const u = i / 15; if (u < k0 + 0.03) continue; const p = { x: a.x + (z.x - a.x) * u, y: a.y + (z.y - a.y) * u - 4 * hub * u * (1 - u) }; c.beginPath(); c.arc(p.x, p.y, 4.6, 0, TAU); c.fill(); } }
/** Geist mit Ball unterwegs: Restweg als Punkte, Ring mit Pfeil, wo der Ball fällt */
function transport(c, o, el, T) {
  const tr = o.tr, k = clamp((el - tr.t0) / o.dauer, 0, 1), m = bahn(tr, o.ziel, k, o.hub), dz = Math.sign(o.ziel.x - o.x), tempo = Math.sin(k * Math.PI);
  punkte(c, tr, o.ziel, o.hub, smooth(k), T, 0.95); ring(c, o.ziel.x, o.ziel.y, T);
  c.lineCap = "round"; c.lineWidth = 7; for (const [a, l] of [[-34, 60], [-8, 84], [16, 52]]) { c.strokeStyle = `rgba(150,250,228,${0.75 * tempo})`; c.beginPath(); c.moveTo(m.x - dz * 62, m.y - 50 + a); c.lineTo(m.x - dz * (62 + l * tempo), m.y - 46 + a); c.stroke(); }
  geist(c, m.x, m.y - 50, 1.12, T, { rand: 1, traegt: 1, dir: dz * tempo, blick: [dz, 0.5], mund: 2 });
}
/** Fliegendes Kulissenbuch */
function flatter(c, x, y, k, t, col, rot) {
  const f = Math.sin(t) * 0.75; c.save(); c.translate(x, y - Math.cos(t) * 6 * k); c.rotate(rot); c.scale(k, k);
  for (const d of [-1, 1]) { const ty = -26 * f - 8; shape(c, poly([[0, 8], [d * 40, ty + 10], [d * 40, ty - 4], [0, -4]]), col, L2, 4); shape(c, q => { q.moveTo(0, 2); q.quadraticCurveTo(d * 18, ty * 0.4 - 8, d * 36, ty + 1); q.lineTo(d * 35, ty - 9); q.quadraticCurveTo(d * 17, ty * 0.4 - 18, 0, -7); q.closePath(); }, CREME, L2, 3); }
  c.restore();
}
function stapelBuch(c, x, y, w, h) {
  const n = 3, bh = h / n, C = [["#f08a2c", "#ffc070"], ["#1f9aa6", "#74e4dc"], ["#a63f78", "#e58ab8"]];
  c.fillStyle = "rgba(20,4,30,.35)"; c.beginPath(); c.ellipse(x, G + 4, w / 2 + 14, 9, 0, 0, TAU); c.fill();
  for (let i = n - 1; i >= 0; i--) {
    const yy = y + i * bh, inn = i === 0 ? 0 : i % 2 ? 7 : 0, l = x - w / 2 + (i % 2 ? inn : 0), ww = w - inn, [a, b2] = C[i % 3];
    shape(c, box(l, yy, ww, bh + 1, 6), a, INK, 4.5);
    c.fillStyle = b2; c.fillRect(l + 5, yy + 2.5, ww - 10, 3.5);
    if (i % 2) { const sx = l + 4, sw = ww - 24; c.fillStyle = CREME; c.fillRect(sx, yy + 6, sw, bh - 11); c.fillStyle = "rgba(190,140,90,.6)"; for (const q of [0.42, 0.64]) c.fillRect(sx, yy + bh * q, sw, 2); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(sx, yy + 6, sw, bh - 11); }
    else { c.fillStyle = GOLD; for (const u of [14, ww - 20]) c.fillRect(l + u, yy + 4, 6, bh - 7); c.fillStyle = CREME; c.beginPath(); star(x, yy + bh / 2 + 2, 3.4, 8)(c); c.fill(); }
  }
}

// ---------- Schnittstelle ----------
export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    M = W / 2;
    const w = R.x1 - R.x0;
    b.fillStyle = lin(b, -300, FT, [[0, "#35164d"], [0.55, "#5a2568"], [1, "#78325f"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    // Tapete: kleine Geister und Rauten
    for (let j = 0; j < 9; j++) for (let i = -14; i <= 14; i++) { const x = M + (i + (j % 2) / 2) * 78, y = -230 + j * 64; b.fillStyle = "rgba(255,170,190,.10)"; b.beginPath(); if ((i + j) % 2) star(x, y, 5, 13, 4)(b); else { b.arc(x, y - 4, 10, Math.PI, 0); b.lineTo(x + 10, y + 10); b.lineTo(x + 5, y + 5); b.lineTo(x, y + 10); b.lineTo(x - 5, y + 5); b.lineTo(x - 10, y + 10); b.closePath(); } b.fill(); }
    glow(b, M, 180, 760, "255,130,60", 0.5, 0.75);
    fenster(b);
    dachstuhl(b, R);
    for (const d of [-1, 1]) {
      const a = X(d * 300), z = X(d * 468); regal(b, Math.min(a, z), Math.max(a, z), 236, 94, d > 0 ? 41 : 17);
      nische(b, X(d * 566));
      const r0 = X(d * 676), r1 = d < 0 ? R.x0 - 30 : R.x1 + 30; regal(b, Math.min(r0, r1), Math.max(r0, r1), -44, 93, d > 0 ? 9 : 23);
      stuetze(b, X(d * 664));
      licht(b, X(d * 346), 224, 0.62); licht(b, X(d * 740), -58, 0.95, 1);
      // Bücherstapel auf dem Regal
      for (const [k, col] of [[0, "#2f7f8a"], [1, "#c26a3a"], [2, "#6b2f8a"]]) shape(b, box(X(d * 424) - 32 + k * 4, 210 - k * 13, 64 - k * 6, 14, 3), col, L2, 3.5);
    }
    // Schatten der Wand unten und oben
    b.fillStyle = lin(b, 210, FT, [[0, "rgba(30,8,44,0)"], [1, "rgba(30,8,44,.45)"]]); b.fillRect(R.x0, 210, w, FT - 210);
    glow(b, M, 220, 520, "255,150,60", 0.4, 0.6);
    b.fillStyle = linX(b, M - 1000, M + 1000, [[0, "rgba(24,6,40,.5)"], [0.3, "rgba(24,6,40,0)"], [0.7, "rgba(24,6,40,0)"], [1, "rgba(24,6,40,.5)"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    boden(b, R, { pitch, fieldLines, front });
  },
  mid(c, s) {
    M = W / 2;
    if (s.still && !s.st) return;
    const t = s.calm ? 2 : s.t, B = s.st && s.st.obs ? s.st.obs.filter(o => o.t === "buch") : [];
    unterwegs = B.find(o => o.tr) || null; letztes = B[B.length - 1];
    kuerbis(c, s);
    gemaelde(c, "graf", X(-384), 84, s, 0.92, 1); gemaelde(c, "dame", X(384), 84, s, 0.92, 2);
    gemaelde(c, "hund", X(-770), 118, s, 1.02, 3); gemaelde(c, "eule", X(770), 118, s, 1.02, 4);
    for (const i of [0, 1]) ruestung(c, X((i ? 1 : -1) * 566), s, i);
    if (!s.lite) { const g = s.goalT, auf = g < JUBEL && !s.calm ? Math.sin(clamp(g / JUBEL, 0, 1) * Math.PI) : 0;
      for (const [dx, y, k, sp, col, ph] of [[-560, -96, 1.2, 0.31, "#e8702a", 0], [470, -112, 1.05, 0.27, "#1f9aa6", 2], [610, -70, 0.8, 0.36, "#c4508c", 4], [-385, -140, 0.82, 0.33, "#1f9aa6", 5]]) flatter(c, X(dx) + Math.sin(t * sp + ph) * 60, y + Math.sin(t * sp * 2.3 + ph) * 12 - auf * 50, k * (1 + auf * 0.15), t * 5 + ph, col, Math.cos(t * sp + ph) * 0.2); }
  },
  lite(c, s) { this.mid(c, { ...s, lite: true }); },
  obs(c, o, q, t, el, z = {}) {
    if (o.t === "plat") { if (o.block) stapelBuch(c, q.x, q.y, o.w, G - q.y); return true; }
    const T = z.calm ? 2 : t;
    if (o.t === "buch") {
      const p = buchAt(o, el), sw = Math.sin(T * 1.8 + o.sign) * 5, tr = o.tr, x = o.x, y = o.y + 34 + sw, dz = Math.sign(o.ziel.x - o.x);
      if (tr) geisterbuch(c, x, y, 1, 0, 0);
      else if (p.auf > 0.1) { // offen: der Geist schaut heraus und streckt die Arme
        glow(c, x, o.y, 110, "140,255,230", 0.55 * p.auf); punkte(c, o, o.ziel, o.hub, 0.1, T, 0.38);
        c.save(); c.beginPath(); c.rect(x - 120, y - 260, 240, 262); c.clip(); geist(c, x, y - 34 + (1 - back(p.auf)) * 80, 0.98, T, { arme: 1, blick: [dz * 0.6, 0.2], mund: 0 }); c.restore();
        geisterbuch(c, x, y, p.auf, sw * 0.004, 0);
      } else { // zu: schläft; kurz vor dem Öffnen rappelt es und leuchtet aus den Seiten
        const w = p.warn, r = w ? Math.sin(T * 15) * 0.13 * w : 0; if (w) { glow(c, x, y, 130, "140,255,230", 0.8 * w); }
        if (w) { c.strokeStyle = `rgba(190,255,236,${0.9})`; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); for (const a of [-2.5, -1.57, -0.64]) { c.moveTo(x + Math.cos(a) * 66, y - 4 + Math.sin(a) * 44); c.lineTo(x + Math.cos(a) * (76 + w * 22), y - 4 + Math.sin(a) * (54 + w * 22)); } c.stroke(); geist(c, x, y - 24 - 18 * w, 0.62, T, { blick: [0, 0.5], mund: 1 }); }
        geisterbuch(c, x, y - (w ? Math.abs(Math.sin(T * 7.5)) * 9 * w : 0), 0, r, w * 0.9);
        if (!w && o.leer !== p.n) { c.fillStyle = "rgba(200,255,240,.9)"; c.strokeStyle = INK; for (let k = 0; k < 2; k++) { const u = (T * 0.35 + k / 2) % 1, zx = x + 36 + u * 22, zy = y - 28 - u * 44, e = 7 + u * 6; c.globalAlpha = 1 - u; c.lineWidth = 9; c.lineCap = c.lineJoin = "round"; for (const [lw, col] of [[9, INK], [4.5, "#c8fff0"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(zx - e, zy - e); c.lineTo(zx + e, zy - e); c.lineTo(zx - e, zy + e); c.lineTo(zx + e, zy + e); c.stroke(); } } c.globalAlpha = 1; }
      }
      if (o === letztes && unterwegs) transport(c, unterwegs, el, T);
      return true;
    }
    if (o.t === "runde") {
      const r = rundeAt(o, el), dir = clamp(r.vx / 160, -1, 1), muede = el < o.frei && !o.tr, bald = muede && o.frei - el < 1;
      // Rundweg als Punktlinie, Wendepunkte als Ringe
      c.fillStyle = "rgba(190,255,236,.42)"; for (let i = 0; i <= 22; i++) { const u = i / 22 * 2 - 1; c.beginPath(); c.arc(o.cx + u * o.amp, o.cy + 40, 4.4, 0, TAU); c.fill(); }
      if (o.tr) { const e = rundeAt(o, o.tr.t0 + o.dauer); ring(c, e.x, e.y + 46, T); }
      if (!muede) glow(c, r.x, r.y, 120, "140,255,230", 0.6);
      geist(c, r.x, r.y - (o.tr ? 6 : 0), 1.12, T, { rand: !muede || bald, traegt: o.tr ? 1 : 0, arme: o.tr || muede ? 0 : 1, dir, blick: [dir, 0.4], mund: o.tr ? 2 : 0, schlaf: muede && !bald, a: muede && !bald ? 0.55 : 1 });
      // Schlafmütze mit Kürbislicht als Nachtwächter
      c.save(); c.translate(r.x + dir * 8, r.y - (o.tr ? 6 : 0) - 62); c.rotate(dir * 0.16); shape(c, q2 => { q2.moveTo(-30, 0); q2.quadraticCurveTo(-14, -44, 26 * -Math.sign(dir || 1), -42); q2.quadraticCurveTo(-Math.sign(dir || 1) * 58, -32, -Math.sign(dir || 1) * 58, -8); q2.quadraticCurveTo(-Math.sign(dir || 1) * 40, -22, 30, 0); q2.closePath(); }, "#8a4fc0", INK, 4.5); shape(c, box(-35, -7, 70, 14, 7), CREME, INK, 4); shape(c, ell(-Math.sign(dir || 1) * 58, -4, 9), CREME, INK, 4); c.restore();
      return true;
    }
    return false;
  },
  air(c, s) { // Goldstaub im Kürbislicht, einzelne Seiten segeln
    const t = s.calm ? 2 : s.t; c.save(); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 18; i++) { const u = (i * 0.618) % 1, y = -60 + (((i * 0.377 - t * 0.02) % 1) + 1) % 1 * 370, x = M + (u - 0.5) * 1300 + Math.sin(t * 0.6 + i) * 20; c.fillStyle = i % 3 ? "rgba(255,206,120,.75)" : "rgba(130,250,230,.75)"; c.beginPath(); c.arc(x, y, 1.8 + (i % 3) * 0.9, 0, TAU); c.fill(); }
    c.restore();
  },
});

const L = W / 2 - 340, RR = W / 2 + 340;
export const szenen = {
  ruhe: { t: 4.2, ball: { x: 880, y: 430 } },
  zu: { t: 0.6 },
  ansage: { t: 2.45, ball: { x: 760, y: 470 } },
  aktion: { t: 4, lauf: true, vor: 40, ball: { x: L, y: 330, vx: 0, vy: 0 }, a: { x: 640 }, b: { x: 1180 } },
  folge: { t: 4, lauf: true, vor: 16, folge: [4, 22], ball: { x: L, y: 330, vx: 0, vy: 0 } },
  tor: { t: 1, tor: 0, vor: 50, ball: { x: 1690, y: 560 } },
  tor2: { t: 1, tor: 1, vor: 80, ball: { x: 110, y: 560 } },
  layout2: { t: 1.4, layout: 1, lauf: true, vor: 32, ball: { x: W / 2 - 100, y: 330, vx: 0, vy: 0 }, a: { x: 420 }, b: { x: 1330 } },
  layout3: { t: 3.2, layout: 2, lauf: true, vor: 32, ball: { x: W / 2 + 540, y: 320, vx: 0, vy: 0 }, a: { x: 420 }, b: { x: 1290 } },
  schnell: { t: 4.2, grafik: "low" },
  "klein-ruhe": { t: 4.2, ball: { x: 880, y: 430 } },
  "klein-aktion": { t: 4, lauf: true, vor: 40, ball: { x: L, y: 330, vx: 0, vy: 0 }, a: { x: 640 }, b: { x: 1180 } },
  "klein-ansage": { t: 2.45 },
};
