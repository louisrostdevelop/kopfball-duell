// Süßigkeitenfabrik 3: „Kugelbad“. Drei Kaugummiautomaten aus Glas sind Bällebäder voller Gummibären. Jedes Tor dreht die
// Kurbel: Eine Kapsel in der Farbe des Schützen rollt heraus, der Bär darin klettert auf die Bärenpyramide (= Spielstand).
// Spielfeld: Lakritzbänder tragen Ball und Spieler; in Zitronenringen spannt Kaugummi. Ball rein, dehnt sich, schnalzt zurück.
// Farbregel: Pink gibt es nur am Kaugummi (Pink = klebt). Alles aus Spielzeit und Spielzustand, kein Zufall.
import { W, W0, G, BR, HR, GOAL_W, FIELD_REF } from "/js/content/config.js";
import { BG } from "/js/core/sim/tuning.js";
import { TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, tile } from "/js/ui/render/layers.js";

const FT = 330, VY = G - (G - FT) / 0.18, JUBEL = 3.4, L = "#2a1452", LAK = "#35205c", LAKH = "#6a4aa0", LAKD = "#1f0f40";
const ZIT = "#ffd92e", ZITH = "#fff09a", ZITD = "#eda51c", MINT = "#5fe3bd", MINTH = "#c4fbe6", MINTD = "#249f8b", LILA = "#a874f0", CREME = "#fff8e2", GUM = "#ff4fa0", GUMH = "#ffb3d8", GUMD = "#cf2378";
let M = W / 2, BALL = null, HALTER = null;
const frisch = () => { M = W / 2; };
const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const BAER = { o: ["#ffc48a", "#ff8a2a", "#d95a10"], c: ["#b4f6ff", "#2fc9ea", "#1490b8"], z: ["#fff3a0", "#ffd22e", "#dd9a10"], m: ["#c9ffd0", "#52d77c", "#239a58"], l: ["#e6ccff", "#a873f0", "#7440c4"] };
const TEAM = ["o", "c"];

// ================= Spielregel =================
export const REGEL = { halt: 0.9, dehn: 0.2, los: 0.76, leer: 2.5, vy: 560, weitMitte: 430, weitTor: 250, dMin: 70, dMax: 125, warn: 2, dreh: 0.5, v: 150, ball: 260 };
/** Band zur Zeit t: v -1..1 (> 0 zur Mitte), Weg (Einheiten von v), Warnung 0..1 */
export function band(o, t) {
  const P = o.per, d = REGEL.dreh, n = Math.floor(t / P), p = t - n * P, voll = P - d, q = p < d ? p * p / (2 * d) : p > voll ? voll - (P - p) ** 2 / (2 * d) : p - d / 2;
  const s = n % 2 ? -1 : 1; return { s, v: s * Math.min(1, Math.min(p, P - p) / d), weg: n % 2 ? voll - q : q, warn: clamp((p - (P - REGEL.warn)) / REGEL.warn, 0, 1) };
}
/** Auslenkung des klebenden Balls 0..1 (dehnt sich, zittert kurz, schnellt zurück) */
const zug = e => e < REGEL.dehn ? eo(e / REGEL.dehn) : e < REGEL.los ? 1 + 0.035 * Math.sin((e - REGEL.dehn) * 34) : 1 - ((e - REGEL.los) / (REGEL.halt - REGEL.los)) ** 2;
export const LAYOUTS = [
  { items: [{ t: "reif", dx: 300, y: 335 }, { t: "band", dx: 205, w: 210, per: 9 }] },                                 // Zwillenschicht
  { items: [{ t: "hoch", dx: 200, y: 286, w: 220, per: 7 }, { t: "reif", dx: 356, y: 350 }] },                          // Hochbahn
  { items: [{ t: "band", dx: 160, w: 300, per: 6 }, { t: "reif", dx: 330, y: 340, mv: { ay: 40, per: 5, ph: 0 } }] },   // Strudel
];
export function make(nr) {
  const sx = (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240), out = [];
  for (const it of LAYOUTS[nr].items) for (const sign of [1, -1]) {
    const o = { t: it.t, cx: W / 2 + sign * it.dx * sx, cy: it.y ?? G, w: (it.w || 40) * (it.t === "band" ? sx : 1), h: it.t === "hoch" ? 34 : 128, per: it.per || 0, sign, mv: it.mv || null, fang: null, plopp: -9 };
    o.x = o.cx; o.y = o.cy; out.push(o);
  }
  return out;
}
/** Eigene Mechanik fürs Labor (im Spiel gehört das nach js/core/sim/obstacles.js) */
export function schritt(st, dt) {
  const b = st.b, t = st.el, R = REGEL, g = BG();
  for (const o of st.obs) {
    if (o.mv) o.y = o.cy + o.mv.ay * Math.sin(TAU / o.mv.per * t + (o.mv.ph || 0));
    if (o.t === "band") { const v = band(o, t).v * -o.sign;
      for (const p of st.p) if (Math.abs(p.x - o.x) < o.w / 2 && p.y > G - 60) p.x += v * R.v * dt;
      if (Math.abs(b.x - o.x) < o.w / 2 && b.y > G - BR - 5) b.vx += (v * R.ball - b.vx) * Math.min(1, 3 * dt);
    }
    if (o.t === "hoch") { const v = band(o, t).v * -o.sign, dx = Math.abs(b.x - o.x) - o.w / 2;
      if (dx < BR * 0.6 && b.y > o.y - BR && b.y < o.y + 8) { b.y = o.y - BR; if (b.vy > 0) b.vy = b.vy > 160 ? -0.45 * b.vy : 0; b.vx += (v * R.ball - b.vx) * Math.min(1, 6 * dt); }
      else if (dx < BR * 0.6 && b.y >= o.y + 8 && b.y < o.y + o.h + BR) { b.y = o.y + o.h + BR; if (b.vy < 0) b.vy *= -0.6; }
    }
    if (o.t !== "reif") continue;
    const f = o.fang;
    if (f) {
      f.e += dt; const k = zug(f.e) * f.D; b.x = o.x + f.ux * k; b.y = o.y + f.uy * k; b.vx = b.vy = 0;
      const wer = st.p.find(p => Math.hypot(p.x - b.x, p.y - b.y) < HR + BR);
      if (wer || f.e >= R.halt) { if (wer) { b.vx = (b.x - wer.x) * 12; b.vy = -500; } else { b.x = o.x; b.y = o.y; b.vx = f.vx; b.vy = -R.vy; } o.fang = null; o.plopp = t; o.pu = -f.ux; }
    } else if (t - o.plopp > R.leer && Math.abs(b.x - o.x) < BR && Math.abs(b.y - o.y) < o.h / 2 && Math.hypot(b.vx, b.vy) > 1) {
      const sp = Math.hypot(b.vx, b.vy); let ux = b.vx / sp, uy = clamp(b.vy / sp, -0.6, 0.6); if (Math.abs(ux) < 0.5) ux = (Math.abs(b.vx) < 40 ? o.sign : Math.sign(b.vx)) * 0.8; const n = Math.hypot(ux, uy); ux /= n; uy /= n;
      const s = -Math.sign(ux), T = (R.vy + Math.sqrt(R.vy ** 2 + 2 * g * (G - BR - o.y))) / g;
      o.fang = { e: 0, ux, uy, D: clamp(sp * 0.14, R.dMin, R.dMax), vx: s * (s === o.sign ? R.weitTor : R.weitMitte) / T, g };
    }
  }
}

// ================= Bausteine =================
const punkt = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const KUGELN = [CREME, "#ffd92e", "#5fe3bd", "#b98cff", "#7d4fe2"];
function murmel(b, x, y, r, col) {
  punkt(b, x, y, r, L); punkt(b, x, y, r - 2, shade(col, -0.18)); punkt(b, x - r * 0.12, y - r * 0.14, r * 0.74, col); b.fillStyle = "rgba(255,255,255,.85)"; b.beginPath(); b.ellipse(x - r * 0.34, y - r * 0.4, r * 0.24, r * 0.16, -0.6, 0, TAU); b.fill();
}
/** Lakritzschnecke: aufgerollte Schnur, dreht sich mit dem Band */
function schnecke(b, r, n = 2.6, zucker = ZIT) {
  shape(b, ell(0, 0, r), LAK, L, Math.max(3, r * 0.09)); const spir = () => { b.beginPath(); for (let i = 0; i <= 90; i++) { const k = i / 90, a = k * n * TAU, q = r * (0.1 + 0.8 * k); b[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } };
  spir(); b.lineWidth = r * 0.17; b.strokeStyle = "#7a58ba"; b.stroke(); b.save(); b.translate(-r * 0.02, -r * 0.03); spir(); b.lineWidth = r * 0.07; b.strokeStyle = "#d3b9ff"; b.stroke(); b.restore(); shape(b, ell(0, 0, r * 0.22), zucker, L, Math.max(2, r * 0.05)); punkt(b, -r * 0.06, -r * 0.07, r * 0.06, "#fffbe0");
}
/** Gummibär, steht auf (0,0), rund 112 hoch; Augen kommen je Bild dazu. pose 1: Arme hoch */
function baer(b, art, pose) {
  const [h, m, d] = BAER[art], up = pose === 1;
  const teile = [[-22, -99, 12, 12, 0], [22, -99, 12, 12, 0], [0, -34, 29, 33, 0], [-15, -8, 15, 11, 0], [15, -8, 15, 11, 0], ...(up ? [[-33, -66, 9, 21, -0.55], [33, -66, 9, 21, 0.55]] : [[-28, -40, 9, 18, 0.5], [28, -40, 9, 18, -0.5]]), [0, -78, 33, 28, 0]];
  b.fillStyle = b.strokeStyle = L; b.lineWidth = 9; for (const e of teile) { b.beginPath(); ell(...e)(b); b.stroke(); b.fill(); }
  const g = lin(b, -112, 0, [[0, m], [0.55, m], [1, h]]); b.fillStyle = g; for (const e of teile) { b.beginPath(); ell(...e)(b); b.fill(); }
  // Gelee: dunkler Rand unter dem Kopf, Licht scheint durch
  b.globalAlpha = 0.55; b.fillStyle = d; b.beginPath(); b.ellipse(0, -52, 22, 6, 0, 0, TAU); b.fill(); for (const x of [-22, 22]) { b.beginPath(); b.arc(x, -99, 5.5, 0, TAU); b.fill(); } b.globalAlpha = 1;
  b.fillStyle = h; b.beginPath(); b.ellipse(0, -30, 17, 19, 0, 0, TAU); b.fill(); b.beginPath(); b.ellipse(0, -69, 15, 11, 0, 0, TAU); b.fill();
  b.fillStyle = L; b.beginPath(); b.ellipse(0, -74, 5.5, 3.8, 0, 0, TAU); b.fill();
  if (up) { b.beginPath(); b.arc(0, -68, 7, 0, Math.PI); b.fill(); } else { b.lineWidth = 2.6; b.beginPath(); b.arc(0, -70, 6, 0.3, Math.PI - 0.3); b.stroke(); }
  b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(-16, -94, 9, 4.5, -0.5, 0, TAU); b.fill(); b.beginPath(); b.ellipse(-20, -44, 3.5, 10, 0.25, 0, TAU); b.fill();
}
/** Bär mit Blick zum Ball; hop: Höhe, w: Drehung */
function zeigBaer(c, x, y, k, art, up, w = 0, blick = true) {
  const l = layer(`f3-baer-${art}-${up ? 1 : 0}`, -50, -122, 50, 8, b => baer(b, art, up ? 1 : 0), 0.95);
  c.save(); c.translate(x, y); c.rotate(w); c.scale(k, k); blit(c, l);
  let ex = 0, ey = 0; if (blick && BALL) { const dx = BALL.x - x, dy = BALL.y - (y - 80 * k), n = Math.hypot(dx, dy) || 1; ex = dx / n * 3.2; ey = dy / n * 2.4; }
  for (const d of [-13, 13]) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(d, -84, 7.5, 8.5, 0, 0, TAU); c.fill(); c.fillStyle = L; c.beginPath(); c.arc(d + ex, -84 + ey, 4.6, 0, TAU); c.fill(); }
  c.restore();
}
/** Kugelhaufen im Glas (Mitte 0,0); y0: Oberkante, vorn: nur Kuppe vor den Bären */
function haufen(b, r, kr, y0, seed) {
  const z = rng(seed); let n = 0;
  for (let y = y0; y < r; y += kr * 1.55) for (let x = -r - kr; x < r + kr; x += kr * 1.9) { const px = x + (n % 2 ? kr : 0) + z(-3, 3), py = y + z(-4, 4) + (px / r) ** 2 * -10; if (Math.hypot(px, py) < r + kr * 0.4) murmel(b, px, py, kr, KUGELN[(z(0, 5)) | 0]); if (x + kr * 1.9 >= r + kr) n++; }
}
/** Hinteres Glas: gefärbter Innenraum mit Licht, hintere Kugeln */
function glasHinten(b, r, kr, y0, seed) {
  inside(b, ell(0, 0, r), () => {
    const g = b.createRadialGradient(-r * 0.2, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, "#e9fff6"); g.addColorStop(0.55, "#9beedd"); g.addColorStop(1, "#46b9c4"); b.fillStyle = g; b.fillRect(-r, -r, r * 2, r * 2);
    haufen(b, r, kr, y0 - kr * 1.2, seed); b.fillStyle = "rgba(60,24,130,.24)"; b.fillRect(-r, y0 - kr * 2.6, r * 2, r * 2);
  });
}
/** Vorderes Glas: vordere Kugeln, Spiegelungen, dicker Rand */
function glasVorn(b, r, kr, y0, seed) {
  inside(b, ell(0, 0, r), () => {
    haufen(b, r, kr, y0, seed + 3);
    const s = b.createRadialGradient(0, -r * 0.1, r * 0.62, 0, 0, r); s.addColorStop(0, "rgba(40,20,120,0)"); s.addColorStop(1, "rgba(40,20,120,.42)"); b.fillStyle = s; b.fillRect(-r, -r, r * 2, r * 2);
  });
  b.lineWidth = r * 0.075; b.strokeStyle = "rgba(255,255,255,.8)"; b.beginPath(); b.arc(0, 0, r * 0.83, Math.PI * 1.04, Math.PI * 1.34); b.stroke(); b.beginPath(); b.arc(0, 0, r * 0.83, Math.PI * 1.4, Math.PI * 1.44); b.stroke();
  b.lineWidth = r * 0.035; b.strokeStyle = "rgba(255,255,255,.45)"; b.beginPath(); b.arc(0, 0, r * 0.87, 0.1, 0.62); b.stroke();
  shape(b, ell(0, 0, r), null, "rgba(255,255,255,.55)", 12); shape(b, ell(0, 0, r + 4), null, L, 5);
}
const kragen = (b, w, y, h, col) => { shape(b, box(-w / 2, y, w, h, h / 2), linX(b, -w / 2, w / 2, [[0, shade(col, -0.25)], [0.25, shade(col, 0.35)], [0.6, col], [1, shade(col, -0.3)]]), L, 5); };
/** Lichter am Kragen: laufen gemächlich, bei Warnung und Tor pulsieren sie gemeinsam (2 je Sekunde) */
function birnen(c, x, y, w, n, t, puls) { for (let i = 0; i < n; i++) { const a = puls ? 0.5 + 0.5 * Math.sin(t * TAU * 2) : 0.5 + 0.5 * Math.sin(t * 2 - i * 0.9), px = x - w / 2 + (i + 0.5) * w / n; punkt(c, px, y, 6, L); punkt(c, px, y, 4.4, a > 0.5 ? "#fffbe0" : "#ffb92e"); } }

// ---------- Automaten: Mitte und zwei Tribünen ----------
const MI = { y: 66, r: 165, kr: 15, p: 52 }, SE = { x: 566, y: 112, r: 112, kr: 12, p: 34 };
const seite = d => M + d * SE.x * W / W0;
function mitteUnten(b) { // (0,0) = Mitte am Boden (FT)
  const p = c => { c.moveTo(-92, -112); c.quadraticCurveTo(-96, -40, -132, 6); c.lineTo(132, 6); c.quadraticCurveTo(96, -40, 92, -112); c.closePath(); };
  shape(b, p, linX(b, -130, 130, [[0, "#1f8f84"], [0.28, "#7df0cd"], [0.55, "#4fd3b0"], [1, "#1c8580"]]), L, 6);
  inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(-70, -110, 9, 116); b.fillStyle = ZIT; b.fillRect(-140, -16, 280, 24); b.fillStyle = L; b.fillRect(-140, -19, 280, 4); });
  shape(b, box(-38, -30, 76, 34, 8), LAKD, L, 5); shape(b, box(-38, -34, 76, 10, 5), ZIT, L, 4);
}
function seiteUnten(b, team) {
  const p = c => { c.moveTo(-60, -108); c.lineTo(-74, 6); c.lineTo(74, 6); c.lineTo(60, -108); c.closePath(); };
  shape(b, p, linX(b, -74, 74, [[0, "#d98d14"], [0.3, "#fff09a"], [0.55, ZIT], [1, "#dd9318"]]), L, 6); inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-44, -110, 7, 120); });
  shape(b, ell(0, -74, 25), CREME, L, 5); b.save(); b.translate(0, -73); b.scale(0.92, 0.92); b.fillStyle = team; b.beginPath(); b.ellipse(0, 5, 12, 10, 0, 0, TAU); b.fill(); for (const [x, y] of [[-13, -5], [-5, -13], [5, -13], [13, -5]]) punkt(b, x, y, 4.8, team); b.restore(); // Bärentatze in Teamfarbe
}
/** Tunnelhaus als riesiges Lakritzkonfekt: hier verschwindet das hintere Band, oben steht die Bärenpyramide */
const DACH = 232, HAUS = [112, 292];
function konfekt(b, x, y, w, h, r = 8, farben = [ZIT, LAK, CREME, LAK, MINT], lw = 5) {
  inside(b, box(x, y, w, h, r), () => { const n = farben.length; farben.forEach((f, i) => { b.fillStyle = f; b.fillRect(x, y + h * i / n, w, h / n + 1); }); b.fillStyle = "rgba(255,255,255,.28)"; b.fillRect(x, y, w, h * 0.06); b.fillStyle = "rgba(42,20,82,.2)"; b.fillRect(x + w * 0.86, y, w * 0.14, h); });
  shape(b, box(x, y, w, h, r), null, L, lw);
}
// ---------- Hinteres Lakritzband mit Süßigkeiten ----------
const BY = 300;
function suess(b, i, x) { // steht auf y = 0
  b.save(); b.translate(x, BY - 2); 
  if (i === 0) konfekt(b, -24, -44, 48, 44, 6, [MINT, LAK, CREME, LAK, ZIT], 4);
  else if (i === 1) { shape(b, box(-3.5, -60, 7, 60, 3), CREME, L, 3.5); shape(b, ell(0, -74, 27), ZIT, L, 4.5); inside(b, ell(0, -74, 25), () => { b.lineWidth = 7; b.strokeStyle = "#fffdf0"; b.beginPath(); for (let k = 0; k < 60; k++) { const a = k / 60 * TAU * 2.3, q = k / 60 * 26; b[k ? "lineTo" : "moveTo"](Math.cos(a) * q, -74 + Math.sin(a) * q); } b.stroke(); }); }
  else if (i === 2) { shape(b, c => { c.moveTo(-28, 0); c.quadraticCurveTo(-30, -52, 0, -52); c.quadraticCurveTo(30, -52, 28, 0); c.closePath(); }, "#5fd68c", L, 4.5); const z = rng(4); for (let k = 0; k < 16; k++) punkt(b, z(-20, 20), z(-44, -5), 1.8, "rgba(255,255,255,.9)"); }
  else if (i === 3) { for (const d of [-1, 1]) shape(b, poly([[d * 18, -20], [d * 44, -36], [d * 40, -20], [d * 44, -4]]), LILA, L, 4); shape(b, ell(0, -20, 23, 19), LILA, L, 4.5); inside(b, ell(0, -20, 21, 17), () => { b.fillStyle = CREME; for (const d of [-14, 2, 18]) { b.beginPath(); b.moveTo(d - 6, 2); b.lineTo(d + 4, -42); b.lineTo(d + 11, -42); b.lineTo(d + 1, 2); b.fill(); } }); }
  else if (i === 4) { shape(b, ell(0, -21, 24, 21), LAK, L, 4); shape(b, ell(0, -21, 11, 9), ZIT, L, 3); for (let k = 0; k < 10; k++) { const a = k * TAU / 10; punkt(b, Math.cos(a) * 18, -21 + Math.sin(a) * 15, 2.4, k % 2 ? ZITH : "#9a78d2"); } }
  else { shape(b, c => { c.arc(0, -26, 27, Math.PI, 0); c.closePath(); }, MINT, L, 4.5); shape(b, box(-29, -26, 58, 12, 5), CREME, L, 4); shape(b, box(-27, -14, 54, 14, 7), MINT, L, 4.5); }
  b.restore();
}
function hinterband(c, s, bd, leer) {
  const off = -bd.weg * 105, inn = M - HAUS[0] - 40;
  for (const d of [1, -1]) { // linke Hälfte; rechte ist ihr Spiegelbild
    c.save(); if (d < 0) { c.translate(M * 2, 0); c.scale(-1, 1); }
    c.beginPath(); c.rect(-600, 150, inn + 600, 200); c.clip();
    if (!leer) tile(c, layer("f3-waren", 0, 170, 840, BY + 4, b => { [0, 1, 2, 3, 4, 5, 0].forEach((k, i) => i < 6 && suess(b, k, 70 + i * 140)); }), off, -260, inn);
    tile(c, layer("f3-riemen", 0, BY - 4, 120, FT + 2, b => { b.fillStyle = L; b.fillRect(0, BY - 4, 120, 36); b.fillStyle = LAK; b.fillRect(0, BY, 120, 27); b.fillStyle = LAKH; b.fillRect(0, BY, 120, 6); b.fillStyle = ZIT; for (const x of [16, 76]) { b.beginPath(); b.moveTo(x, BY + 10); b.lineTo(x + 10, BY + 10); b.lineTo(x + 20, BY + 17); b.lineTo(x + 10, BY + 24); b.lineTo(x, BY + 24); b.lineTo(x + 10, BY + 17); b.fill(); } }), off, -260, inn);
    c.restore();
  }
}
/** Bärenpyramide auf dem Dach: ein Bär je Tor, unten 4, dann 3, 2, 1 */
const PK = 0.52;
const PLATZ = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) PLATZ.push([i + r / 2, r]);
const dachOrt = (side, n) => { const [i, r] = PLATZ[n], d = side ? 1 : -1; return [M + d * (141 + i * 41), DACH + 2 - r * 45]; };

const kulisse = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0, my = MI.y + 14;
    // Wandbild der Siebziger: Farbringe um die große Kugel
    b.fillStyle = lin(b, R.y0, FT, [[0, "#2c1568"], [1, "#43248f"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    for (const [r, col] of [[800, "#48279a"], [672, "#5931b0"], [548, "#6f40c8"], [436, "#8d58de"], [338, "#b684f2"], [254, "#ffd92e"], [216, "#fff0a0"]]) punkt(b, M, my, r, col);
    glow(b, M, my, 620, "255,236,140", 0.34);
    // Oben und an den Seiten dunkler: der Blick geht zur Kugel
    b.fillStyle = lin(b, R.y0, -60, [[0, "rgba(28,10,72,.6)"], [1, "rgba(28,10,72,0)"]]); b.fillRect(R.x0, R.y0, w, -60 - R.y0);
    b.fillStyle = lin(b, 200, FT, [[0, "rgba(38,14,96,0)"], [1, "rgba(38,14,96,.45)"]]); b.fillRect(R.x0, 200, w, FT - 200);
    // Fabrik als Schattenriss: Kessel, Rohre, Riesenlutscher
    for (const d of [-1, 1]) { b.save(); b.translate(M, 0); b.scale(d * W / W0, 1); b.fillStyle = "#4a2b9e"; b.strokeStyle = "#7a52cf"; b.lineWidth = 4;
      const f = q => { b.beginPath(); q(b); b.fill(); b.stroke(); };
      f(box(676, -96, 92, 440, 40)); f(box(664, -40, 116, 16, 8)); f(box(664, 60, 116, 16, 8));
      f(box(790, -10, 110, 360, 50)); f(box(778, 40, 134, 16, 8));
      f(c => { c.moveTo(722, -96); c.lineTo(722, -150); c.quadraticCurveTo(722, -176, 748, -176); c.lineTo(1100, -176); c.lineTo(1100, -152); c.lineTo(756, -152); c.quadraticCurveTo(746, -152, 746, -142); c.lineTo(746, -96); c.closePath(); });
      f(box(468, 40, 12, 300, 4)); f(ell(474, 8, 58)); b.lineWidth = 9; b.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * TAU * 2.2, q = 4 + k / 60 * 44; b[k ? "lineTo" : "moveTo"](474 + Math.cos(a) * q, 8 + Math.sin(a) * q); } b.stroke();
      b.restore(); }
    // Girlanden aus Lakritzschnur
    for (const d of [-1, 1]) { const X = x => M + d * x * W / W0; b.strokeStyle = L; b.lineWidth = 6; b.beginPath(); b.moveTo(X(150), R.y0 - 10); b.quadraticCurveTo(X(360), -70, X(575), -150); b.quadraticCurveTo(X(740), -60, X(1000), -190); b.stroke(); shape(b, ell(X(575), -152, 11), ZIT, L, 4); }
    // Automaten (hinterer Teil)
    b.save(); b.translate(M, FT); mitteUnten(b); b.restore();
    for (const d of [-1, 1]) { b.save(); b.translate(seite(d), FT); seiteUnten(b, d < 0 ? "#ff7a22" : "#19b5da"); b.restore(); b.save(); b.translate(seite(d), SE.y); glasHinten(b, SE.r, SE.kr, SE.p, 11 + d); b.restore(); }
    b.save(); b.translate(M, MI.y); glasHinten(b, MI.r, MI.kr, MI.p, 5); b.restore();
    // Boden: Mint-Fliesen
    b.fillStyle = "#3ab597"; b.fillRect(R.x0, FT, w, R.y1 - FT); pitch(b, R, "#45c6a5", "#3ab596", null);
    b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
    const ys = [330, 346, 365, 388, 416, 449, 488, 534, 588, 652, 728], n = 16, sp = (i, y) => at(i * W / n, y);
    for (let j = 0; j < ys.length - 1; j++) for (let i = -8; i < n + 8; i++) if ((i + j) % 2 === 0) { b.fillStyle = "rgba(214,255,226,.17)"; b.beginPath(); b.moveTo(sp(i, ys[j]), ys[j]); b.lineTo(sp(i + 1, ys[j]), ys[j]); b.lineTo(sp(i + 1, ys[j + 1]), ys[j + 1]); b.lineTo(sp(i, ys[j + 1]), ys[j + 1]); b.fill(); }
    // Spiegelung der Lichter auf den Fliesen
    glow(b, M, 380, 330, "255,240,140", 0.5, 0.36); for (const d of [-1, 1]) glow(b, seite(d), 372, 190, "255,236,130", 0.34, 0.3);
    b.fillStyle = lin(b, FT, FT + 96, [[0, "rgba(44,16,110,.55)"], [1, "rgba(44,16,110,0)"]]); b.fillRect(R.x0, FT, w, 96);
    b.restore();
    fieldLines(b, "rgba(255,252,226,.9)", R); front(b, R, "", "#123a5c", "", true);
  },
  mid(c, s) {
    frisch(); if (s.still && !s.st) return;
    const t = s.calm ? 2 : s.t, g = s.goalT, jub = g < JUBEL; BALL = s.view && s.view.b; HALTER = s.st;
    const o = s.st && s.st.obs && s.st.obs.find(x => x.per), bd = o ? band(o, s.el) : { v: 0.4, weg: s.calm ? 0 : t * 0.4, warn: 0, s: 1 }, puls = !s.calm && (bd.warn > 0 || jub);
    hinterband(c, s, bd, s.lite);
    // Antriebsräder außen: riesige Lakritzschnecken, drehen sich mit den Bändern
    for (const d of [-1, 1]) {
      const x = M + d * 806 * W / W0, y = 128, l = layer("f3-rad", -96, -96, 96, 96, b => schnecke(b, 88, 3.2));
      c.strokeStyle = L; c.lineWidth = 20; c.beginPath(); c.moveTo(x - 80, y + 8); c.lineTo(x - 26, BY + 4); c.moveTo(x + 80, y + 8); c.lineTo(x + 26, BY + 4); c.stroke(); c.strokeStyle = LAKH; c.lineWidth = 9; c.stroke();
      c.save(); c.translate(x, y); c.rotate(-d * bd.weg * 1.2); blit(c, l); c.restore(); if (bd.warn > 0) glow(c, x, y, 120, "255,240,130", s.calm ? 0.7 : 0.4 + 0.4 * Math.sin(s.el * TAU * 2));
      c.save(); c.translate(x, BY + 4); c.scale(0.32, 0.32); c.rotate(-d * bd.weg * 3.6); blit(c, l); c.restore();
    }
    // Glühbirnen an der Girlande
    for (const d of [-1, 1]) for (const [x, y] of [[300, -132], [420, -112], [515, -128], [665, -118], [770, -108]]) { const px = M + d * x * W / W0; blit(c, layer("f3-birne", -40, -34, 40, 50, b => { glow(b, 0, 14, 38, "255,226,90", 0.7); shape(b, box(-6, -8, 12, 12, 3), LAK, L, 3); shape(b, ell(0, 14, 11, 12), "#fff3a8", L, 3.5); }), px, y); }
    // Tribünen: Bären im Kugelbad, links Orange, rechts Cyan
    for (const d of [-1, 1]) { const i = d < 0 ? 0 : 1; bad(c, s, seite(d), SE, t, [[-55, 0.78, TEAM[i]], [54, 0.78, TEAM[i]], [0, 0.92, TEAM[i]]], jub && s.goalI === i ? g : jub ? -2 : 9, `s${i}`); }
    bad(c, s, M, MI, t, [[-98, 1.02, "m"], [98, 1.02, "z"], [1, 1.32, "l"]], jub ? g : 9, "m");
    kapselwerk(c, s, t, g, jub, puls);
  },
  lite(c, s) { this.mid(c, { ...s, lite: true }); },
  obs(c, o, q, t, el, x) { frisch(); if (o.t === "band") bandZeichnen(c, o, q, el, x && x.calm); else if (o.t === "hoch") hochband(c, o, q, el, x && x.calm); else if (o.t === "reif") reif(c, o, q, t, el, x && x.calm); else return false; return true; },
  air(c, s) {
    const t = s.calm ? 2 : s.t;
    for (const o of (s.st && s.st.obs) || []) if (o.fang && BALL) film(c, BALL.x, BALL.y, o.fang);
    c.fillStyle = "rgba(255,250,210,.75)"; for (let i = 0; i < 18; i++) { const u = (i * 0.618) % 1, y = -120 + ((i * 0.377 + t * 0.014) % 1) * 560, x = s.x0 + u * (s.x1 - s.x0) + Math.sin(t * 0.6 + i) * 18; c.beginPath(); c.arc(x, y, 1.5 + (i % 3) * 0.7, 0, TAU); c.fill(); }
  },
});
/** Ein Glas: Bären stecken bis zum Bauch in den Kugeln, wippen; beim Tor springen sie und die Kugeln hüpfen wie Popcorn. g: Zeit seit Tor, -2 = Gegentor (Hände vors Gesicht: ducken) */
function bad(c, s, x, K, t, wer, g, key) {
  const ja = g >= 0 && g < JUBEL, duck = g === -2, aus = ja ? clamp((JUBEL - g) / 0.6, 0, 1) : 0;
  c.save(); c.beginPath(); c.arc(x, K.y, K.r - 4, 0, TAU); c.clip();
  wer.forEach(([dx, k, art], i) => {
    const hop = ja && !s.calm ? Math.abs(Math.sin(g * 5.2 + i * 1.1)) * K.r * 0.26 * aus : Math.sin(t * 1.7 + i * 2.1) * 3;
    zeigBaer(c, x + dx, K.y + K.p + 34 * k + (duck ? 24 * k : 0) - (ja ? hop + 10 : hop), k, art, ja, Math.sin(t * 1.3 + i * 1.7) * 0.06 + (ja ? Math.sin(g * 5.2 + i) * 0.12 * aus : 0));
  });
  if (ja && !s.calm && !s.lite) for (let i = 0; i < 16; i++) { const u = (g * 1.15 + i * 0.137) % 1, h = 4 * u * (1 - u) * K.r * (0.6 + (i % 5) * 0.16) * aus, px = x + (((i * 0.618) % 1) * 2 - 1) * K.r * 0.85, col = KUGELN[i % 5]; const l = layer(`f3-k-${i % 5}`, -18, -18, 18, 18, b => murmel(b, 0, 0, 15, col)); c.save(); c.translate(px, K.y + K.p + 10 - h); c.scale(K.kr / 15, K.kr / 15); blit(c, l); c.restore(); }
  c.restore();
  blit(c, layer(`f3-glas-${key}`, -K.r - 10, -K.r - 30, K.r + 10, K.r + 24, b => {
    glasVorn(b, K.r, K.kr, K.p, K === MI ? 21 : 33);
    b.save(); b.translate(0, 0); kragen(b, K.r * 1.3, K.r * 0.86, K.r * 0.17 + 6, K === MI ? ZIT : MINT); // Deckel
    shape(b, c2 => { c2.moveTo(-K.r * 0.36, -K.r * 0.9); c2.quadraticCurveTo(0, -K.r * 1.2, K.r * 0.36, -K.r * 0.9); c2.closePath(); }, K === MI ? ZIT : MINT, L, 5); b.restore();
  }), x, K.y);
}
/** Mitte: Häuser, Kurbel, Kapsel beim Tor, Bärenpyramiden */
function kapselwerk(c, s, t, g, jub, puls) {
  const st = s.st, sc = st && (st.s || st.score) || [0, 0], i = s.goalI;
  blit(c, layer("f3-haus", -HAUS[1] - 6, DACH - 14, HAUS[1] + 6, FT + 8, b => { for (const d of [-1, 1]) {
    const x = d < 0 ? -HAUS[1] : HAUS[0], w = HAUS[1] - HAUS[0]; konfekt(b, x, DACH, w, FT + 4 - DACH, 9, [ZIT, LAK, CREME, LAK, MINT], 5.5);
    const z = rng(9 + d); b.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 40; k++) b.fillRect(x + z(8, w - 8), z(DACH + 8, FT - 6), 2.4, 2.4); // Zucker
    const tx = d < 0 ? x + 6 : x + w - 72; shape(b, box(tx, BY - 48, 66, 80, [33, 33, 0, 0]), ZIT, L, 5); shape(b, box(tx + 10, BY - 37, 46, 69, [23, 23, 0, 0]), LAKD, L, 3); // Einfahrt mit Lamellen
    for (let k = 0; k < 4; k++) { b.fillStyle = k % 2 ? "#8f6fd0" : "#6d4fb0"; b.fillRect(tx + 12 + k * 10.8, BY - 30 + (k % 3 ? -4 : 4), 8.6, 44); }
  } }), M, 0);
  // Kurbel
  const dreh = jub ? eo(g / 1.1) * TAU * 1.5 : 0;
  c.save(); c.translate(M, FT - 72); c.rotate(dreh); blit(c, layer("f3-kurbel", -46, -46, 46, 46, b => { shape(b, ell(0, 0, 33), LILA, L, 5); shape(b, ell(0, 0, 24), "#7d4fe2", null); shape(b, box(-38, -9, 76, 18, 9), ZIT, L, 5); for (const e of [-31, 31]) shape(b, ell(e, 0, 10), "#fff09a", L, 4.5); shape(b, ell(0, 0, 10), CREME, L, 4); })); c.restore();
  birnen(c, M, MI.y + MI.r * 0.96, MI.r * 1.1, 9, t, puls); for (const d of [-1, 1]) birnen(c, seite(d), SE.y + SE.r * 0.97, SE.r * 1.06, 6, t, puls);
  // Bären auf dem Dach; der neueste kommt gerade aus der Kapsel
  for (const side of [0, 1]) { const n = Math.min(10, sc[side]); for (let k = 0; k < n; k++) { if (jub && side === i && k === n - 1 && g < 1.75) continue; const [x, y] = dachOrt(side, k), hop = jub && side === i && !s.calm ? Math.abs(Math.sin(g * 5 + k)) * 9 : Math.sin(t * 1.6 + k * 1.9) * 0.8; zeigBaer(c, x, y - hop, PK, TEAM[side], jub && side === i, Math.sin(t * 1.4 + k) * 0.05); } }
  if (!jub) return;
  const d = i ? 1 : -1, ziel = dachOrt(i, Math.max(0, Math.min(10, sc[i]) - 1)), farbe = i ? "#22c7ea" : "#ff7a22";
  if (g > 0.5 && g < 2.4) { // Kapsel: fällt aus der Klappe, rollt zur Seite, geht auf, der Bär springt aufs Dach
    const a = clamp((g - 0.5) / 0.3, 0, 1), rl = smooth((g - 0.75) / 0.6), x = M + d * 118 * rl, y = FT - 14 + a * a * 22, auf = clamp((g - 1.35) / 0.18, 0, 1), aus = clamp((2.4 - g) / 0.3, 0, 1);
    c.save(); c.globalAlpha = aus; c.translate(x, y); c.rotate(d * rl * 3.4 * 0 + d * Math.sin(rl * 9) * 0.25 * (1 - auf)); const r = 41;
    if (auf < 1) zeigBaer(c, 0, 31, PK, TEAM[i], false, 0, false);
    c.save(); c.translate(0, -auf * 46); c.rotate(auf * d * 0.9); shape(c, q => { q.arc(0, 0, r, Math.PI, 0); q.closePath(); }, "rgba(220,255,246,.55)", L, 4.5); c.restore();
    shape(c, q => { q.arc(0, 0, r, 0, Math.PI); q.closePath(); }, farbe, L, 4.5); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(-r + 6, 3, 16, 5); c.restore();
  }
  if (g > 1.4 && g < 1.75) { const k = (g - 1.4) / 0.35, x0 = M + d * 118, y0 = FT + 20; zeigBaer(c, x0 + (ziel[0] - x0) * k, y0 + (ziel[1] - y0) * k - 4 * k * (1 - k) * 110, PK, TEAM[i], true, d * k * TAU, false); }
}

// ================= Hindernisse =================
/** Pfeile auf dem Band. Vor dem Wechsel füllen sich die neuen Pfeile von vorn auf: Man sieht, wann es kippt */
function pfeile(c, x0, x1, y0, y1, dir, bd, el, tief, laufWeg, [fA, fN, fB] = [ZIT, "#7dffd9", "rgba(255,217,46,.22)"]) {
  const n = Math.max(3, Math.round((x1 - x0) / 64)), dx = (x1 - x0) / n, off = ((laufWeg % dx) + dx) % dx, ym = (y0 + y1) / 2, h = (y1 - y0) / 2, neu = -dir, a = 0.5 + 0.5 * Math.sin(el * TAU * 2);
  const X = (x, y) => tief ? at(x, y) : x;
  for (let i = -1; i <= n; i++) {
    const x = x0 + i * dx + off + dx / 2, k = (x - x0) / (x1 - x0), vorn = neu > 0 ? k : 1 - k, um = bd.warn > 0 && vorn < bd.warn * 1.15, d = um ? neu : dir, b = 13;
    c.fillStyle = um ? (a > 0.5 ? (tief ? "#ffffff" : fA) : fN) : bd.warn > 0 ? fB : fA; c.beginPath();
    c.moveTo(X(x - d * b - d * 9, y0), y0); c.lineTo(X(x - d * b + d * 9, y0), y0); c.lineTo(X(x + d * b + d * 5, ym), ym); c.lineTo(X(x - d * b + d * 9, y1), y1); c.lineTo(X(x - d * b - d * 9, y1), y1); c.lineTo(X(x + d * b - d * 13, ym), ym); c.fill();
  }
}
function bandZeichnen(c, o, q, el, calm) {
  const bd = band(o, el), dir = bd.s * -o.sign, x0 = q.x - o.w / 2, x1 = q.x + o.w / 2, y0 = G - 26, y1 = G + 20, lauf = -o.sign * bd.weg * REGEL.v, yr = y1 + 14, blink = bd.warn > 0 ? (calm ? 1 : 0.5 + 0.5 * Math.sin(el * TAU * 2)) : 0;
  c.fillStyle = "rgba(24,10,70,.32)"; c.beginPath(); c.ellipse(q.x, y1 + 32, o.w / 2 + 34, 11, 0, 0, TAU); c.fill();
  if (blink) glow(c, q.x, G, o.w * 0.72, "255,240,130", 0.75 * blink, 0.36);
  const top = b => { b.moveTo(at(x0, y0), y0); b.lineTo(at(x1, y0), y0); b.lineTo(at(x1, y1) + 5, y1); b.lineTo(at(x0, y1) - 5, y1); b.closePath(); };
  shape(c, box(at(x0, y1) - 8, y1 - 4, x1 - x0 + 16, 34, 17), lin(c, y1, y1 + 30, [[0, ZITH], [0.4, ZIT], [1, ZITD]]), L, 5);
  shape(c, top, lin(c, y0, y1, [[0, "#4a2f7c"], [1, LAK]]), L, 5);
  inside(c, top, () => { // Rillen der Schnur, Pfeile
    c.strokeStyle = "rgba(150,118,210,.4)"; c.lineWidth = 3; c.beginPath(); for (let x = x0 - 32 + ((lauf % 16) + 16) % 16; x < x1 + 16; x += 16) { c.moveTo(at(x, y0), y0); c.lineTo(at(x, y1), y1); } c.stroke();
    pfeile(c, x0, x1, y0 + 8, y1 - 8, dir, bd, el, true, lauf); });
  if (blink) { c.globalAlpha = blink; shape(c, top, null, "#fffbe0", 6); c.globalAlpha = 1; }
  const l = layer("f3-rolle", -24, -24, 24, 24, b => schnecke(b, 20, 2.1)), n = Math.max(2, Math.round((x1 - x0) / 70));
  for (let i = 0; i <= n; i++) { const e = i === 0 || i === n; c.save(); c.translate(x0 + 4 + (x1 - x0 - 8) * i / n, yr); const k = e ? 1 : 0.5; c.scale(k, k); c.rotate(lauf / 20 / k); blit(c, l); c.restore(); }
  if (bd.warn > 0) for (const x of [x0 - 8, x1 + 8]) { const a = calm ? 1 : 0.5 + 0.5 * Math.sin(el * TAU * 2); glow(c, x, y0 - 6, 60, "255,240,130", a); shape(c, ell(x, y0 - 6, 13), a > 0.5 ? "#fffbe0" : ZITD, L, 4); }
}
function hochband(c, o, q, el, calm) {
  const bd = band(o, el), dir = bd.s * -o.sign, x0 = q.x - o.w / 2, x1 = q.x + o.w / 2, y = q.y, h = o.h, lauf = -o.sign * bd.weg * REGEL.v, a = bd.warn > 0 ? (calm ? 1 : 0.5 + 0.5 * Math.sin(el * TAU * 2)) : 0;
  const halt = b => { b.moveTo(q.x, -320); b.lineTo(q.x, y - 84); for (const d of [-1, 1]) { b.moveTo(q.x, y - 84); b.lineTo(q.x + d * (o.w / 2 - 17), y + h / 2); } };
  glow(c, q.x, y + h / 2 - 8, o.w * 0.78, "38,14,96", 0.85, 0.5);   // dunkler Hof: löst das Band von der Kulisse
  c.beginPath(); halt(c); c.strokeStyle = L; c.lineWidth = 15; c.stroke(); c.strokeStyle = MINT; c.lineWidth = 7; c.stroke(); shape(c, ell(q.x, y - 84, 12), LILA, L, 4);
  if (a) glow(c, q.x, y + h / 2, 170, "255,240,130", 0.75 * a, 0.5);
  shape(c, box(x0, y, o.w, h + 4, h / 2), lin(c, y, y + h, [[0, ZITH], [0.45, ZIT], [1, ZITD]]), L, 5.5);
  inside(c, box(x0 + 34, y + 8, o.w - 68, h - 8, 4), () => pfeile(c, x0, x1, y + 11, y + h - 4, dir, bd, el, false, lauf, [LAK, "#7d4fe2", "rgba(53,32,92,.2)"]));
  const l = layer("f3-rolle", -24, -24, 24, 24, b => schnecke(b, 20, 2.1)); for (const x of [x0 + 17, x1 - 17]) { c.save(); c.translate(x, y + h / 2 + 1); c.rotate(lauf / 20); blit(c, l); c.restore(); }
  // Lakritzriemen obendrauf, Rillen laufen mit
  c.lineCap = "round"; c.strokeStyle = L; c.lineWidth = 11; c.beginPath(); c.moveTo(x0 + 14, y + 1); c.lineTo(x1 - 14, y + 1); c.stroke(); c.lineCap = "butt"; c.setLineDash([9, 9]); c.lineDashOffset = -lauf; c.strokeStyle = "#a583e6"; c.lineWidth = 5; c.stroke(); c.setLineDash([]);
}
const RX = 27, RY = 66;
/** Zitronenring mit gespanntem Kaugummi am Mintrohr */
function reif(c, o, q, t, el, calm) {
  const x = q.x, y = q.y, f = o.fang, p = el - o.plopp, nach = p < REGEL.leer;
  c.strokeStyle = L; c.lineWidth = 21; c.beginPath(); c.moveTo(x, y - RY - 10); c.lineTo(x, -320); c.stroke(); c.strokeStyle = MINTD; c.lineWidth = 12; c.stroke(); c.strokeStyle = MINTH; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 2, y - RY - 10); c.lineTo(x - 2, -320); c.stroke();
  shape(c, box(x - 21, y - RY - 32, 42, 22, 7), LILA, L, 4.5);
  const ring = (a0, a1) => { c.lineCap = "round"; c.beginPath(); c.ellipse(x, y, RX, RY, 0, a0, a1); c.lineWidth = 20; c.strokeStyle = L; c.stroke(); c.beginPath(); c.ellipse(x, y, RX, RY, 0, a0, a1); c.lineWidth = 11; c.strokeStyle = ZIT; c.stroke(); c.beginPath(); c.ellipse(x - 1, y - 1, RX, RY, 0, a0, a1); c.lineWidth = 3.5; c.strokeStyle = "#fff6b8"; c.stroke(); };
  ring(0, TAU);
  if (f && BALL) {
    const dx = BALL.x - x, dy = BALL.y - y, n = Math.hypot(dx, dy), d = Math.sign(dx) || Math.sign(f.ux);
    if (f.e > 0.3 && f.e < REGEL.los) bahn(c, x, y, f, el);
    kegel(c, x, y, dx, dy, n); ring(d > 0 ? Math.PI / 2 : -Math.PI / 2, d > 0 ? Math.PI * 1.5 : Math.PI / 2); return;
  }
  // gespannte Haut; nach dem Loslassen schwingt sie aus und wächst als Haut wieder zu
  const loch = nach ? 1 - smooth((p - 0.5) / (REGEL.leer - 0.5)) : 0, sw = nach && !calm ? (o.pu || 1) * 46 * Math.exp(-p * 5) * Math.cos(p * 22) : calm ? 0 : Math.sin(t * 2.1 + o.sign) * 3;
  c.save(); c.beginPath(); c.ellipse(x, y, RX - 1, RY - 2, 0, 0, TAU); if (loch > 0.02) c.ellipse(x, y, (RX - 6) * loch, (RY - 9) * loch, 0, 0, TAU, true);
  c.fillStyle = lin(c, y - RY, y + RY, [[0, "#ff86bf"], [0.5, GUM], [1, "#e23187"]]); c.globalAlpha = nach ? 0.75 : 1; c.fill("evenodd"); c.restore();
  if (Math.abs(sw) > 4) { shape(c, b => { b.moveTo(x, y - RY + 4); b.quadraticCurveTo(x + sw * 2, y, x, y + RY - 4); b.closePath(); }, GUM, GUMD, 4); }
  if (loch < 0.05) { c.strokeStyle = GUMH; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 8 + sw, y - 42); c.quadraticCurveTo(x - 17 + sw, y - 10, x - 12 + sw, y + 16); c.stroke(); punkt(c, x - 8 + sw, y + 32, 3.6, GUMH); c.strokeStyle = "rgba(160,16,90,.5)"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 14 + sw, y - 18); c.quadraticCurveTo(x + 17 + sw, y + 14, x + 6 + sw, y + 42); c.stroke(); }
  ring(0, TAU * 0.999);
  if (p < 0.42 && !calm) { // Plopp: Kranz und Tropfen
    const k = eo(p / 0.42), a = 1 - k; c.globalAlpha = a; c.strokeStyle = "#fff"; c.lineWidth = 9 * a + 1; c.beginPath(); c.arc(x, y, 44 + k * 60, 0, TAU); c.stroke();
    c.globalAlpha = 1; for (let i = 0; i < 9; i++) { const w = i * TAU / 9 + 0.3, r = 40 + k * (56 + (i % 3) * 20); punkt(c, x + Math.cos(w) * r, y + Math.sin(w) * r + k * k * 26, 15 * a + 3, L); punkt(c, x + Math.cos(w) * r, y + Math.sin(w) * r + k * k * 26, 12 * a + 1, GUM); }
  }
}
/** Gedehnter Kaugummi: vom Ringrand in weichem Schwung um den Ball */
function kegel(c, x, y, dx, dy, n) {
  const a = Math.atan2(dy, dx), r = BR + 9, d = dx >= 0 ? 1 : -1, px = x + dx, py = y + dy, e = 1.18, dn = 1 - 0.35 * clamp((n - 60) / 80, 0, 1);
  const o1 = [px + Math.cos(a - d * e * 1.35) * r, py + Math.sin(a - d * e * 1.35) * r], u1 = [px + Math.cos(a + d * e * 1.35) * r, py + Math.sin(a + d * e * 1.35) * r];
  const form = b => { b.moveTo(x, y - RY + 3); b.quadraticCurveTo(x + dx * 0.36, y + dy * 0.3 - r * dn, o1[0], o1[1]); b.arc(px, py, r, a - d * e * 1.35, a + d * e * 1.35, d < 0); b.quadraticCurveTo(x + dx * 0.36, y + dy * 0.3 + r * dn, x, y + RY - 3); b.ellipse(x, y, RX - 2, RY - 3, 0, Math.PI / 2, -Math.PI / 2, d > 0); b.closePath(); };
  shape(c, form, linX(c, x, px, [[0, GUMD], [0.35, GUM], [1, "#ff7dbb"]]), L, 5);
  inside(c, form, () => { c.lineCap = "round"; for (const [k, lw, col] of [[-0.55, 6, "rgba(255,220,238,.9)"], [0.15, 3, "rgba(160,20,90,.4)"], [0.5, 4, "rgba(160,20,90,.45)"]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + dx * 0.08, y + RY * k * 0.95); c.quadraticCurveTo(x + dx * 0.4, y + dy * 0.35 + r * k * 0.8, px - Math.cos(a) * r * 0.6, py + r * k * 1.05); c.stroke(); } });
}
/** Dünne Haut über dem Ball: Er klebt wirklich drin, bleibt aber klar zu sehen */
function film(c, x, y, f) {
  const a = Math.atan2(f.uy, f.ux); c.lineCap = "round"; c.strokeStyle = "rgba(255,79,160,.85)"; c.lineWidth = 7; c.beginPath(); c.arc(x, y, BR + 3, a - 1.1, a + 1.1); c.stroke();
  c.strokeStyle = "rgba(255,226,240,.95)"; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, BR + 4, a - 0.8, a - 0.15); c.stroke();
}
/** Wohin er gleich fliegt: Zuckerperlen auf der Flugbahn */
function bahn(c, x, y, f, el) {
  const T = (REGEL.vy + Math.sqrt(REGEL.vy ** 2 + 2 * f.g * (G - BR - y))) / f.g, k = clamp((f.e - 0.3) / 0.25, 0, 1);
  for (let i = 2; i < 13 * k; i++) { const u = i / 13 * T * 0.86, r = 7.5 - i * 0.33, px = x + f.vx * u, py = y - REGEL.vy * u + f.g * u * u / 2; punkt(c, px, py, r + 2.5, L); punkt(c, px, py, r, "#fff"); }
}
export const arena = kulisse;

const wurf = { a: { x: 700 }, b: { x: 1290 }, ball: { x: 1010, y: 330, vx: 900, vy: -190 }, t: 3.2, lauf: true };
export const szenen = {
  ruhe: { t: 3 },
  aktion: { ...wurf, vor: 48 },
  lauf: { ...wurf, vor: 10, folge: [8, 11] },
  ansage: { t: 8.06, vor: 34, a: { x: 640 }, b: { x: 1130 }, ball: { x: 880, y: 300 } },
  tor: { t: 5, vor: 95, tor: 0, st: { s: [4, 2] }, ball: { x: 1660, y: 560 } },
  torkapsel: { t: 5, vor: 72, tor: 1, st: { s: [2, 3] }, ball: { x: 100, y: 560 } },
  layout2: { layout: 1, t: 2, vor: 14, a: { x: 420 }, b: { x: 1180 }, ball: { x: 1190, y: 293, vx: 0, vy: 0 } },
  layout3: { layout: 2, t: 2.2, a: { x: 760 }, b: { x: 1120 }, ball: { x: 880, y: 470 } },
  layout3b: { layout: 2, t: 4.8, vor: 30, a: { x: 620 }, b: { x: 1120 }, ball: { x: 930, y: 420 } },
  "klein-ruhe": { t: 3 },
  "klein-aktion": { ...wurf, vor: 48 },
  "klein-tor": { t: 5, vor: 95, tor: 0, st: { s: [4, 2] }, ball: { x: 1660, y: 560 } },
  "klein-ansage": { t: 8.06, vor: 34, a: { x: 640 }, b: { x: 1130 }, ball: { x: 880, y: 300 } },
  layout2lauf: { layout: 1, t: 8.4, lauf: true, vor: 40, folge: [6, 22], a: { x: 500 }, b: { x: 1290 }, ball: { x: 1130, y: 200, vx: 0, vy: 0 } },
  schnell: { ...wurf, vor: 48, grafik: "low" },
};
