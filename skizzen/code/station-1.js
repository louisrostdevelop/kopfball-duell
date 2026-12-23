// Raumstation "Hamsterrad": Ein Astronauten-Hamster erzeugt im Laufrad die Schwerkraft. Geht ihm die Puste aus
// (Lampenkranz leer, Alarm), schwebt alles, bis er wieder läuft. Reine Skizze, Schnittstelle wie arena-welten.js.
import { W, W0, G } from "/js/content/config.js";
import { INK, TAU } from "/js/ui/render/paint.js";
import { blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, streu } from "/js/ui/render/layers.js";

const FT = 330, VY = G - (G - FT) / 0.18, JUBEL = 3.4, SIMS = 258;
let M = W / 2;
const frisch = () => { M = W / 2; };
const wx = x => x * W / W0, px = x => M + (x - M) * 0.82;
const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const L = "#1b2352";                                  // Kontur der Kulisse
const RY = 154, RR = 127;                             // Laufrad: Mitte, Radius
const ORA = "#ff8a24", WEISS = "#f6f8ff", SCHATT = "#c3cdee";

// ---------- Takt ----------
/** Alles aus der Spielzeit: p im Takt, warn 0..1, aus (Schwerkraft weg), k wie hoch Loses schwebt, lampen 0..1, dreh Radwinkel */
export function takt(o, el) {
  if (!o) return { p: 0, warn: 0, aus: false, k: 0, lampen: 1, dreh: el * 2.6, lauf: 1, q: 0 };
  const { per, warn, aus } = o, n = Math.floor(el / per), p = el - n * per, T2 = per - aus, T1 = T2 - warn, q = p - T2;
  let k = 0;
  if (q >= 0) k = smooth(q / 0.8);
  else if (n > 0 && p < 0.85) k = p < 0.42 ? 1 - (p / 0.42) ** 2 : 0.12 * Math.sin((p - 0.42) / 0.43 * Math.PI);
  // Radtempo: anlaufen, voll, müde, ausrollen; als Fläche, damit das Rad nie springt
  const a = Math.min(p, 0.8), b = clamp(p - 0.8, 0, T1 - 0.8), c = clamp(p - T1, 0, warn), d = clamp(q, 0, 0.9);
  const weg = a * a / 1.6 + b + c - 0.3 * c * c / warn + 0.4 * (d - d * d / 1.8), ganz = 0.4 + (T1 - 0.8) + 0.7 * warn + 0.18;
  return { p, q, qe: q >= 0 ? q : aus, k, aus: q >= 0, warn: q < 0 && p > T1 ? (p - T1) / warn : 0, lampen: q >= 0 ? q / aus : 1 - p / T2, dreh: (n * ganz + weg) * 2.6, lauf: q >= 0 ? 0 : p > T1 ? 1 - 0.6 * (p - T1) / warn : 1, el };
}
/** Schwerkraft 0..1 zur Spielzeit (weich aus und wieder ein) */
export function schwere(o, el) {
  if (!o) return 1;
  const n = Math.floor(el / o.per), p = el - n * o.per, q = p - (o.per - o.aus);
  return q >= 0 ? 1 - Math.min(1, q / 0.3) : n > 0 ? Math.min(1, p / 0.4) : 1;
}
const grav = s => s.st && s.st.obs && s.st.obs.find(o => o.t === "grav");
const puls = (el, calm) => (calm ? 1 : 0.5 - 0.5 * Math.cos(el * TAU * 1.4));   // Alarm: 1,4-mal je Sekunde, weich

// ---------- Formen ----------
const weich = pts => c => { const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2]; c.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...pts[i], ...m(i)); c.closePath(); };
const strich = (c, pts, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); };
const glied = (c, pts, col, lw, li = L) => { strich(c, pts, li, lw + 7); strich(c, pts, col, lw); };
const pfote = (c, x, y, k, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y + 4 * k, 8 * k, 6.5 * k, 0, 0, TAU); for (const [dx, dy] of [[-9, -5], [-3.4, -10], [3.4, -10], [9, -5]]) { c.moveTo(x + dx * k + 3 * k, y + dy * k); c.ellipse(x + dx * k, y + dy * k, 3 * k, 3.8 * k, 0, 0, TAU); } c.fill(); };

const EX = () => M - 250, EY = 1900, ER = 1985;
/** Ort auf der Erde: a Bogenmaß ab Scheitel, u Tiefe 0..1 (am Rand gestaucht) */
const erd = (a, u) => { const r = ER - 14 - u * u * 330 - u * 50; return [EX() + Math.sin(a) * r, EY - Math.cos(a) * r]; };
const fenster = c => { const l = 176, r = W - 176, o = -214; c.moveTo(l + 14, SIMS); c.quadraticCurveTo(l - 26, 60, l - 14, -70); c.quadraticCurveTo(l, o, l + 160, o); c.lineTo(r - 160, o); c.quadraticCurveTo(r, o, r + 14, -70); c.quadraticCurveTo(r + 26, 60, r - 14, SIMS); c.closePath(); };

function erde(b, R) {
  b.fillStyle = lin(b, -230, 260, [[0, "#0b1450"], [1, "#1d3fa8"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, 700);
  const r = rng(91);
  for (let i = 0; i < 130; i++) { const x = r(140, W - 140), y = r(-215, 230), k = r(1, 2.6); b.fillStyle = `rgba(255,255,255,${r(0.35, 0.95)})`; b.beginPath(); b.arc(x, y, k, 0, TAU); b.fill(); }
  for (const [x, y, k] of [[1360, -150, 9], [1560, -40, 7], [1240, -178, 6], [330, -165, 7]]) { b.fillStyle = "#fff"; b.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? k * 0.22 : k * 1.5; b.lineTo(wx(x) + Math.cos(a) * q, y + Math.sin(a) * q); } b.fill(); }
  const cx = EX(), sx = wx(1478), sy = EY - Math.sqrt(ER * ER - (sx - cx) ** 2) - 4;
  // Sonnenaufgang hinter dem Erdrand
  // Lufthülle
  for (const [d, a] of [[44, 0.14], [28, 0.22], [14, 0.4]]) { b.fillStyle = `rgba(130,225,255,${a})`; b.beginPath(); b.arc(cx, EY, ER + d, 0, TAU); b.fill(); }
  glow(b, sx, sy, 430, "255,150,60", 0.9); glow(b, sx, sy, 210, "255,214,120", 1); for (let i = 0; i < 12; i++) { const a = Math.PI + 0.12 + i * 0.27; b.fillStyle = "rgba(255,226,150,.13)"; b.beginPath(); b.moveTo(sx, sy); b.lineTo(sx + Math.cos(a) * 330, sy + Math.sin(a) * 330); b.lineTo(sx + Math.cos(a + 0.11) * 330, sy + Math.sin(a + 0.11) * 330); b.fill(); } shape(b, ell(sx, sy, 58), "#fff3c4", "#ffcf6b", 7);
  inside(b, ell(cx, EY, ER), () => {
    const g = b.createRadialGradient(cx, EY, ER - 480, cx, EY, ER);
    for (const [o, col] of [[0, "#1f62cf"], [0.55, "#2a7fe4"], [0.86, "#47aef4"], [0.96, "#8bdcfb"], [1, "#d8fbff"]]) g.addColorStop(o, col);
    b.fillStyle = g; b.fillRect(R.x0, -300, R.x1 - R.x0, 900);
    // Land: Wüste, Wald, Inseln (frei erfunden)
    const land = (pts, col, dunkel) => { const q = pts.map(([a, u]) => erd(a, u)); shape(b, weich(q), "rgba(160,236,255,.5)", "rgba(160,236,255,.5)", 16); shape(b, weich(q), col, null); inside(b, weich(q), () => { b.fillStyle = dunkel; b.globalAlpha *= 0.5; const r2 = rng(Math.round(pts[0][0] * 1000) + 777); for (let i = 0; i < 9; i++) { const [a, u] = pts[i % pts.length], [x, y] = erd(a + r2(-0.03, 0.05), u + r2(-0.1, 0.14)); b.beginPath(); b.ellipse(x, y, r2(26, 66), r2(6, 17), a, 0, TAU); b.fill(); } }); };
    land([[-0.27, 0.36], [-0.2, 0.2], [-0.12, 0.27], [-0.07, 0.22], [-0.015, 0.4], [-0.04, 0.55], [-0.1, 0.52], [-0.12, 0.78], [-0.19, 0.95], [-0.22, 0.66], [-0.29, 0.6]], "#5cc987", "#3fae74");
    land([[0.2, 0.3], [0.25, 0.17], [0.33, 0.2], [0.42, 0.14], [0.5, 0.36], [0.45, 0.62], [0.37, 0.52], [0.33, 0.8], [0.27, 0.74], [0.27, 0.52]], "#f1b565", "#de9549");
    land([[0.03, 0.8], [0.07, 0.68], [0.13, 0.74], [0.15, 0.92], [0.08, 1.02]], "#5cc987", "#3fae74");
    land([[0.08, 0.2], [0.11, 0.15], [0.14, 0.2], [0.11, 0.26]], "#7ad79a", "#4fbb7f"); land([[-0.4, 0.5], [-0.36, 0.4], [-0.33, 0.5], [-0.36, 0.62]], "#f1b565", "#de9549");
    // Wolkenbänder: Pillen entlang der Bögen
    const wol = (a, u, n, k) => { // flache Unterseite, oben Bausche; vorn groß, am Rand flach
      const g = (0.34 + u * 0.95) * k, l = 34 * n * g, [x, y] = erd(a, u), r3 = rng(Math.round((a + 2) * 5000 + u * 100));
      const p = dy => c => { c.moveTo(-l, dy); for (let i = 0; i <= n; i++) { const t = i / n, bx = -l + 2 * l * t, br = (9 + 17 * Math.sin(t * Math.PI)) * g * r3(0.8, 1.2); c.moveTo(bx + br * 1.7, dy - br * 0.35); c.ellipse(bx, dy - br * 0.35, br * 1.7, br, 0, 0, TAU); } c.rect(-l, dy - 8 * g, 2 * l, 11 * g); };
      b.save(); b.translate(x, y); b.rotate(a * 0.9); b.fillStyle = "rgba(14,56,150,.26)"; b.beginPath(); p(20 * g)(b); b.fill();
      const w = p(0); b.fillStyle = "#ffffff"; b.beginPath(); w(b); b.fill(); b.fillStyle = "#cfeaff"; b.beginPath(); b.ellipse(0, 6 * g, l * 0.86, 3.6 * g, 0, 0, TAU); b.fill(); b.restore();
    };
    wol(-0.27, 0.2, 4, 1); wol(-0.1, 0.1, 3, 1.1); wol(-0.02, 0.66, 5, 0.95); wol(-0.2, 0.62, 4, 0.9); wol(0.0, 0.26, 4, 1); wol(0.24, 0.72, 5, 0.85); wol(0.31, 0.3, 4, 0.9); wol(0.43, 0.6, 4, 0.8); wol(-0.31, 0.95, 5, 0.9); wol(0.215, 0.2, 3, 0.8);
    // Abendseite rechts, warmes Licht am Rand
    b.fillStyle = linX(b, M + 120, W - 100, [[0, "rgba(28,20,96,0)"], [1, "rgba(28,20,96,.5)"]]); b.fillRect(M, -300, W, 900);
    b.lineWidth = 12; b.strokeStyle = linX(b, sx - 420, sx + 330, [[0, "rgba(255,190,110,0)"], [0.55, "rgba(255,214,140,1)"], [1, "rgba(255,170,90,.2)"]]); b.beginPath(); b.arc(cx, EY, ER - 5, -Math.PI / 2 + 0.1, -Math.PI / 2 + 0.7); b.stroke();
  });
  // Spiegelung im Glas
  b.fillStyle = "rgba(255,255,255,.075)"; for (const [x, w] of [[300, 120], [450, 36], [1130, 170]]) { b.beginPath(); b.moveTo(wx(x) + 260, -260); b.lineTo(wx(x) + 260 + w, -260); b.lineTo(wx(x) - 80 + w, SIMS); b.lineTo(wx(x) - 80, SIMS); b.fill(); }
}

function wand(b, R) {
  const w = R.x1 - R.x0, ring = c => { c.rect(R.x0, R.y0, w, SIMS - R.y0 + 2); fenster(c); };
  b.beginPath(); ring(b); b.fillStyle = linX(b, 0, W, [[0, "#eef2ff"], [0.1, "#dfe6fb"], [0.5, "#ffffff"], [0.9, "#fff0e0"], [1, "#fff7ee"]]); b.fill("evenodd");
  b.save(); b.beginPath(); ring(b); b.clip("evenodd");
  // Laibung innen im Schatten, dann Plattenfugen und Streifen in Orange
  b.beginPath(); fenster(b); b.lineWidth = 62; b.strokeStyle = SCHATT; b.stroke(); b.beginPath(); fenster(b); b.lineWidth = 40; b.strokeStyle = "#98a7dc"; b.stroke();
  b.beginPath(); fenster(b); b.lineWidth = 70; b.lineWidth = 3; b.strokeStyle = "rgba(255,255,255,.6)"; b.stroke();
  for (const d of [-1, 1]) {
    const X = x => (d < 0 ? x : W - x);
    b.strokeStyle = "rgba(60,76,150,.34)"; b.lineWidth = 3; for (const y of [-120, 40]) { b.beginPath(); b.moveTo(X(-60), y); b.lineTo(X(124), y); b.stroke(); }
    b.fillStyle = ORA; for (const y of [176]) b.fillRect(Math.min(X(-300), X(132)), y, 432, 22);
    b.fillStyle = "#ffb469"; b.fillRect(Math.min(X(-300), X(132)), 176, 432, 6);
  }
  b.restore();
  shape(b, fenster, null, L, 6);
  // Streben: zwei geschwungene Rippen, das Rad bleibt frei
  for (const d of [-1, 1]) { const rp = (lw, col, o = 0) => { b.beginPath(); b.moveTo(M + d * 412 + o, SIMS); b.quadraticCurveTo(M + d * 404 + o, 20, M + d * 330 + o, -214); b.lineWidth = lw; b.strokeStyle = col; b.stroke(); }; b.lineCap = "butt"; rp(32, L); rp(21, "#e6ecff"); rp(6, "#ffffff", -5); rp(4, SCHATT, 8); b.lineCap = "round"; }
  // Seitenteile: Spind mit Pfote, Bullauge-Klappe, Haltegriff
  for (const d of [-1, 1]) {
    const x = d < 0 ? 62 : W - 62;
    shape(b, box(x - 44, -96, 88, 112, 16), "#ffffff", L, 5); inside(b, box(x - 41, -93, 82, 106, 14), () => { b.fillStyle = "#dbe3fb"; b.fillRect(x - 44, -10, 88, 30); }); pfote(b, x, -42, 1.9, d < 0 ? ORA : "#2f6fe0");
    shape(b, box(x - 24, 206, 48, 12, 6), "#8fa0da", L, 4);
  }
}

/** Pult unter dem Fenster mit Leuchtband-Rinne */
function pult(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, SIMS, FT, [[0, "#f3f6ff"], [1, "#b9c5ea"]]); b.fillRect(R.x0, SIMS, w, FT - SIMS);
  b.fillStyle = "rgba(60,76,150,.3)"; for (let x = M % 147 - 147; x < R.x1; x += 147) b.fillRect(x - 1.5, SIMS + 16, 3, 60);
  shape(b, box(R.x0 - 20, SIMS - 8, w + 40, 18, 4), "#ffffff", L, 5); b.fillStyle = SCHATT; b.fillRect(R.x0, SIMS + 3, w, 5);
  shape(b, box(R.x0 - 20, 286, w + 40, 30, 4), "#14205a", L, 4);
  b.fillStyle = L; b.fillRect(R.x0, FT - 6, w, 8);
}

function boden(b, R, { pitch, fieldLines, front }) {
  const w = R.x1 - R.x0, kb = (R.y1 - VY) / (G - VY);
  b.fillStyle = "#3a6fd2"; b.fillRect(R.x0, FT, w, R.y1 - FT); pitch(b, R, "#3d74d6", "#376bcb", null);
  // Warmes Erd- und Sonnenlicht auf dem Boden
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  b.fillStyle = "rgba(150,220,255,.13)"; for (const [a, e] of [[250, 640], [700, 1070], [1130, 1500]]) { b.beginPath(); b.moveTo(px(wx(a)), FT); b.lineTo(px(wx(e)), FT); b.lineTo(wx(e) - 210, R.y1); b.lineTo(wx(a) - 260, R.y1); b.fill(); }
  glow(b, wx(1440), FT + 6, 420, "255,170,90", 0.4, 0.34);
  // Platten
  b.strokeStyle = "rgba(14,28,98,.38)"; b.lineWidth = 3.5;
  for (let i = -4; i <= 12; i++) { const x = i * W / 8; b.beginPath(); b.moveTo(px(x), FT); b.lineTo(M + (x - M) * kb, R.y1); b.stroke(); }
  for (const y of [378, 446, 540, 672]) { b.beginPath(); b.moveTo(R.x0, y); b.lineTo(R.x1, y); b.stroke(); b.save(); b.strokeStyle = "rgba(170,215,255,.2)"; b.lineWidth = 2; b.beginPath(); b.moveTo(R.x0, y + 3); b.lineTo(R.x1, y + 3); b.stroke(); b.restore(); }
  b.fillStyle = "rgba(170,215,255,.4)"; for (let i = -4; i <= 12; i++) for (const y of [378, 446, 540, 672]) for (const [dx, dy] of [[-15, -8], [15, -8], [-15, 10], [15, 10]]) { const s = kAt(y); b.beginPath(); b.ellipse(at(i * W / 8 + dx, y), y + dy * s, 3.2 * s, 2 * s, 0, 0, TAU); b.fill(); }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(10,20,80,.5)"], [1, "rgba(10,20,80,0)"]]); b.fillRect(R.x0, FT, w, 60);
  fieldLines(b, "rgba(255,255,255,.88)", R);
  front(b, R, "", "#101a52", "", true);
}

// ---------- Tiere ----------
function glas(c, x, y, rx, ry = rx) { // Helmkugel über dem Gesicht
  c.fillStyle = "rgba(190,236,255,.2)"; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = L; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(x, y, rx - 4, ry - 4, 0, 0, TAU); c.stroke();
  c.strokeStyle = "#fff"; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, rx - 11, ry - 11, 0, 3.5, 4.25); c.stroke(); c.beginPath(); c.ellipse(x, y, rx - 11, ry - 11, 0, 4.45, 4.6); c.stroke();
}
function auge(c, x, y, r, dx, dy, art) {
  if (art === "zu") { c.strokeStyle = L; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 2, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
  c.fillStyle = L; c.beginPath(); c.ellipse(x + dx * 1.6, y + dy * 1.4, r * 0.86, r, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + dx * 1.6 + r * 0.25 + dx, y + dy * 1.4 - r * 0.35, r * 0.36, 0, TAU); c.fill();
}
/** Hamster, Mitte der Kugel im Ursprung; art: lauf | muede | schweb | jubel; ph: Schrittphase */
function hamster(c, art, ph, t, sx, sy) {
  const fl = art === "schweb", ju = art === "jubel", s1 = Math.sin(ph);
  const bein = (x, y, w, l, col) => { const fx = x + Math.sin(w) * l, fy = y + Math.cos(w) * l; glied(c, [[x, y], [fx, fy]], col, 14); shape(c, ell(fx + 4, fy + 3, 12, 8, -w * 0.6), col === WEISS ? ORA : "#d9620c", L, 4); };
  // Rucksack, hintere Glieder
  shape(c, box(-62, -8, 30, 42, 10), ORA, L, 5);
  if (fl) { bein(-22, 44, -0.9 + Math.sin(t * 2.2) * 0.2, 24, "#d8e0f8"); bein(18, 40, 0.5 - Math.sin(t * 2) * 0.2, 24, "#d8e0f8"); }
  else { bein(-30, 38, ju ? -0.6 : s1 * 0.85, 25, "#d8e0f8"); bein(6, 38, ju ? 0.6 : -s1 * 0.85, 25, "#d8e0f8"); }
  shape(c, ell(-12, 20, 38, 29), WEISS, L, 5); inside(c, ell(-12, 20, 36, 27), () => { c.fillStyle = "#ccd6f4"; c.fillRect(-60, 34, 100, 30); c.fillStyle = ORA; c.fillRect(-60, 20, 100, 9); });
  if (fl) { bein(-10, 44, -0.2 + Math.sin(t * 2) * 0.25, 25, WEISS); } else { bein(-26, 40, ju ? -0.2 : -s1 * 0.85, 25, WEISS); bein(8, 40, ju ? 0.25 : s1 * 0.85, 25, WEISS); }
  // Kopf
  const HX = 16, HY = -20;
  for (const d of [-1, 1]) { shape(c, ell(HX + d * 24, HY - 25, 11, 12), "#e79a4a", L, 4.5); shape(c, ell(HX + d * 24, HY - 24, 5, 6), "#ffb9b0", null); }
  shape(c, ell(HX, HY + 1, 37, 33), "#f3ab58", L, 5);
  inside(c, ell(HX, HY + 1, 35, 31), () => { c.fillStyle = "#fff3e0"; c.beginPath(); c.ellipse(HX - 17, HY + 19, 24, 19, 0, 0, TAU); c.ellipse(HX + 21, HY + 19, 24, 19, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(HX + 2, HY - 22, 6, 22, 0, 0, TAU); c.fill(); });
  c.fillStyle = "rgba(255,120,110,.65)"; c.beginPath(); c.ellipse(HX - 23, HY + 13, 7, 5, 0, 0, TAU); c.ellipse(HX + 28, HY + 13, 7, 5, 0, 0, TAU); c.fill();
  const zu = fl || ju ? "zu" : 0; auge(c, HX - 12, HY - 1, 7.5, sx, sy, zu); auge(c, HX + 17, HY - 1, 7.5, sx, sy, zu);
  if (art === "muede") { c.strokeStyle = L; c.lineWidth = 4; c.beginPath(); c.moveTo(HX - 21, HY - 9); c.lineTo(HX - 5, HY - 14); c.moveTo(HX + 26, HY - 9); c.lineTo(HX + 10, HY - 14); c.stroke(); }
  shape(c, ell(HX + 3, HY + 8, 4.5, 3.3), "#e05a5a", null);
  if (art === "lauf" || fl) { c.strokeStyle = L; c.lineWidth = 3.4; c.beginPath(); c.arc(HX - 1.5, HY + 13, 4.5, 0, Math.PI); c.moveTo(HX + 12, HY + 13); c.arc(HX + 7.5, HY + 13, 4.5, 0, Math.PI); c.stroke(); }
  else { shape(c, ell(HX + 3, HY + 19, 8, ju ? 8 : 6 + Math.sin(t * 9)), "#8a2b3e", L, 3); shape(c, ell(HX + 3, HY + 23, 5, 3.4), "#ff8d95", null); }
  glas(c, HX, HY, 52);
  // Arme vorn
  if (fl) { glied(c, [[-4, 22], [16, 38], [34, 34 + Math.sin(t * 5) * 3]], WEISS, 13); kern(c, 42, 26 + Math.sin(t * 5) * 3, 0.5, 1.35); }
  else if (ju) { glied(c, [[22, 28], [52, 18], [66, -10 + Math.sin(t * 12) * 6]], WEISS, 13); glied(c, [[-30, 20], [-56, 4], [-62, -24 - Math.sin(t * 12) * 6]], WEISS, 13); }
  else glied(c, [[10, 22], [34 + s1 * 8, 30 - s1 * 8]], WEISS, 12);
  if (art === "muede") for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${1 - u})`; tropfen(c, -30 - u * 46, -44 - Math.sin(u * 3) * 24 + u * 20 + i * 9, 6.5); }
}
const tropfen = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r * 1.8); c.quadraticCurveTo(x + r * 1.5, y + r, x, y + r); c.quadraticCurveTo(x - r * 1.5, y + r, x, y - r * 1.8); c.fill(); };
function kern(c, x, y, rot, k = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); shape(c, q => { q.moveTo(0, -13); q.quadraticCurveTo(11, 2, 0, 11); q.quadraticCurveTo(-11, 2, 0, -13); }, "#3d3550", L, 3); c.strokeStyle = "#f4ead0"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 7); c.moveTo(-4, -1); c.lineTo(-3, 5); c.moveTo(4, -1); c.lineTo(3, 5); c.stroke(); c.restore(); }

/** Pinguin sitzt vorn auf dem Pult; Ursprung = Körpermitte */
function pinguin(c, t, k, sx, sy, ju) {
  const w = k > 0.05 ? 1.3 + Math.sin(t * 3) * 0.35 : ju ? 2.2 + Math.sin(t * 13) * 0.4 : 0.35;
  for (const d of [-1, 1]) { glied(c, [[d * 30, 6], [d * (30 + Math.sin(w) * 32), 6 + Math.cos(w) * 32]], "#26346f", 15); shape(c, ell(d * 17, 50, 17, 9, d * 0.2), "#ffb02e", L, 4.5); }
  shape(c, ell(0, 16, 38, 36), WEISS, L, 5); inside(c, ell(0, 16, 36, 34), () => { c.fillStyle = "#ccd6f4"; c.fillRect(-40, 34, 80, 30); }); shape(c, box(-16, 12, 32, 20, 6), "#2f6fe0", L, 3.5); shape(c, ell(-7, 22, 4), "#ffe14d", null); shape(c, ell(7, 22, 4), "#ff6a4d", null);
  shape(c, ell(0, -28, 34, 33), "#26346f", L, 5); shape(c, weich([[0, -40], [12, -52], [28, -40], [27, -18], [12, -4], [-12, -4], [-27, -18], [-28, -40], [-12, -52]]), "#fff", null);
  auge(c, -12, -30, 6.5, sx, sy, ju === true ? "zu" : 0); auge(c, 12, -30, 6.5, sx, sy, ju === true ? "zu" : 0); shape(c, poly([[-9, -20], [9, -20], [0, -8]]), "#ffb02e", L, 3.5);
  glas(c, 0, -28, 46);
}
/** Hase: Helm mit zwei Ohrenröhren */
function hase(c, t, k, sx, sy, ju) {
  const wa = Math.sin(t * 2.1) * 0.07 * (1 + k * 2) + (ju ? Math.sin(t * 13) * 0.12 : 0);
  for (const d of [-1, 1]) { const w = k > 0.05 ? 1.7 + Math.sin(t * 2.6 + d) * 0.3 : ju ? 2.5 : 0.5; glied(c, [[d * 26, 8], [d * (26 + Math.sin(w) * 30), 8 + Math.cos(w) * 30]], "#ff9b3d", 15); glied(c, [[d * 14, 40], [d * 24, 54]], "#e87516", 16); }
  shape(c, ell(0, 16, 34, 34), ORA, L, 5); inside(c, ell(0, 16, 32, 32), () => { c.fillStyle = "#e06d10"; c.fillRect(-40, 34, 80, 30); c.fillStyle = "#fff"; c.fillRect(-5, -20, 10, 80); });
  for (const d of [-1, 1]) { c.save(); c.translate(d * 15, -56); c.rotate(d * 0.2 + wa); shape(c, ell(0, -34, 17, 38), "rgba(190,236,255,.35)", L, 5); shape(c, ell(0, -28, 10, 32), "#f4efff", null); shape(c, ell(0, -28, 5, 23), "#ffadb8", null); c.restore(); }
  shape(c, ell(0, -28, 33, 31), "#f4efff", L, 4.5); c.fillStyle = "rgba(255,130,140,.6)"; c.beginPath(); c.ellipse(-22, -16, 7, 5, 0, 0, TAU); c.ellipse(22, -16, 7, 5, 0, 0, TAU); c.fill();
  auge(c, -12, -29, 7, sx, sy, ju === true ? "zu" : 0); auge(c, 12, -29, 7, sx, sy, ju === true ? "zu" : 0); shape(c, ell(0, -19, 4.4, 3.2), "#ff7d8c", null); shape(c, box(-5, -13, 10, 9, 2), "#fff", L, 2.6);
  glas(c, 0, -30, 45);
}
/** Hund im All an der Leine */
function hund(b) {
  shape(b, box(-52, -20, 104, 66, 18), "#d3dcf7", L, 5); for (const d of [-1, 1]) { glied(b, [[d * 34, 0], [d * 60, d < 0 ? -28 : 14]], WEISS, 20); glied(b, [[d * 16, 46], [d * 30, 74]], WEISS, 22); shape(b, ell(d * 32, 78, 15, 10, d * 0.4), ORA, L, 4.5); }
  shape(b, box(-34, -18, 68, 72, 26), WEISS, L, 5); shape(b, box(-16, 8, 32, 20, 5), "#2f6fe0", L, 3.5); pfote(b, 0, 18, 0.75, "#fff");
  shape(b, ell(0, -44, 34, 32), "#fff6ea", L, 5); inside(b, ell(0, -44, 32, 30), () => { b.fillStyle = "#b8713c"; b.beginPath(); b.ellipse(19, -54, 19, 23, 0.2, 0, TAU); b.fill(); });
  for (const d of [-1, 1]) shape(b, ell(d * 33, -42, 10, 22, d * -0.25), "#9a5a2e", L, 4.5);
  auge(b, -12, -48, 6.5, -0.6, 0.6); auge(b, 13, -48, 6.5, -0.6, 0.6); shape(b, ell(0, -36, 7, 5), L, null); b.strokeStyle = L; b.lineWidth = 3; b.beginPath(); b.arc(-5, -31, 5, 0.2, Math.PI); b.moveTo(10, -31); b.arc(5, -31, 5, 0, Math.PI - 0.2); b.stroke(); shape(b, ell(1, -23, 5, 6), "#ff8d95", L, 2.5);
  glas(b, 0, -44, 52);
}

// ---------- Loses auf dem Pult ----------
const DINGE = [
  { x: 640, h: 200, r: 0.7, s: 26, d: b => { shape(b, ell(20, 0, 11, 12), null, L, 11); shape(b, ell(20, 0, 11, 12), null, ORA, 5); shape(b, box(-20, -24, 38, 46, 8), ORA, L, 4.5); b.fillStyle = "#fff"; b.fillRect(-18, -6, 34, 9); b.fillStyle = "#ffc27d"; b.fillRect(-15, -19, 6, 12); } },                              // Becher
  { x: 296, h: 190, r: -0.9, s: 34, d: b => { for (const [a, l] of [[-0.7, 34], [0, 44], [0.7, 34]]) { b.save(); b.translate(0, 2); b.rotate(a); shape(b, ell(0, -l * 0.6, 9, l * 0.5), "#57cf86", L, 4); b.restore(); } shape(b, poly([[-20, 2], [20, 2], [14, 31], [-14, 31]]), "#fff", L, 4.5); shape(b, box(-23, -4, 46, 11, 4), "#2f6fe0", L, 4); } },   // Pflanze
  { x: 392, h: 110, r: 1.2, s: 18, d: b => { shape(b, box(-32, 3, 64, 13, 3), "#2f6fe0", L, 4); shape(b, box(-27, -12, 56, 14, 3), "#ffd23f", L, 4); b.fillStyle = "#fff"; b.fillRect(22, -8, 6, 6); b.fillRect(24, 7, 6, 6); } },                                                                             // Bücher
  { x: 1112, h: 200, r: -1, s: 22, d: b => { shape(b, weich([[-34, 4], [-30, 20], [22, 21], [32, 4], [36, -12], [18, -2], [-10, -2]]), "#ffd23f", L, 4.5); shape(b, ell(-16, -13, 17, 16), "#ffd23f", L, 4.5); shape(b, poly([[-32, -12], [-46, -7], [-31, -4]]), "#ff7a2b", L, 3.5); b.fillStyle = L; b.beginPath(); b.arc(-21, -16, 3.3, 0, TAU); b.fill(); } },  // Quietscheente
  { x: 1386, h: 70, r: 0.8, s: 25, d: b => { shape(b, box(-22, -18, 44, 42, 9), "rgba(214,240,255,.85)", L, 4.5); b.fillStyle = "#3d3550"; for (const [x, y] of [[-11, 14], [0, 15], [11, 14], [-6, 5], [7, 5], [0, -4]]) { b.beginPath(); b.ellipse(x, y, 5, 7, x, 0, TAU); b.fill(); } shape(b, box(-25, -26, 50, 12, 4), ORA, L, 4); } },   // Kernglas
  { x: 1500, h: 80, r: 1.1, s: 19, d: b => { shape(b, poly([[-34, 17], [34, 17], [0, -17]]), "#ffe2a6", L, 4.5); shape(b, poly([[-31, 7], [31, 7], [24, 0], [-24, 0]]), "#57cf86", L, 3); } },                                                                      // Butterbrot
];
function loses(c, T, t) {
  DINGE.forEach((d, i) => {
    const k = T.k, y = SIMS - 8 - d.s - k * d.h + Math.sin(t * 1.7 + i * 2) * 9 * k, x = wx(d.x) + k * Math.sin(t * 0.8 + i) * 18, rot = d.r * k * (0.5 + (T.qe || 0) * 0.28);
    c.save(); c.translate(x, y); if (T.warn) c.translate(Math.sin(t * 34 + i) * 1.3 * T.warn, 0); c.rotate(rot); blit(c, layer("st1-ding" + i, -62, -52, 62, 46, d.d)); c.restore();
  });
}

// ---------- Laufrad ----------
function rad(c, s, T) {
  const t = s.calm ? 2 : s.t, ju = s.goalT < JUBEL && !s.calm;
  // Halbdurchsichtige Scheibe, Ständer und Lampenring fest
  blit(c, layer("st1-gestell", M - 230, RY - 190, M + 230, FT + 6, b => {
    for (const d of [-1, 1]) { glied(b, [[M + d * 118, RY + 100], [M + d * 172, FT - 14]], "#dfe6fb", 24); strich(b, [[M + d * 112, RY + 104], [M + d * 163, FT - 18]], "#fff", 5); shape(b, box(M + d * 172 - 44, FT - 24, 88, 24, 8), ORA, L, 5); }
    b.fillStyle = "rgba(14,40,140,.56)"; b.beginPath(); b.arc(M, RY, RR + 30, 0, TAU); b.fill();
    b.beginPath(); b.arc(M, RY, RR + 22, 0, TAU); b.lineWidth = 34; b.strokeStyle = L; b.stroke(); b.lineWidth = 24; b.strokeStyle = WEISS; b.stroke(); b.lineWidth = 5; b.strokeStyle = SCHATT; b.beginPath(); b.arc(M, RY, RR + 12, 0, TAU); b.stroke();
  }));
  // Rad dreht sich
  c.save(); c.translate(M, RY); c.rotate(s.calm ? 0.2 : T.dreh);
  blit(c, layer("st1-rad", -RR - 6, -RR - 6, RR + 6, RR + 6, b => {
    b.strokeStyle = "rgba(160,205,255,.34)"; b.lineWidth = 7; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; b.beginPath(); b.moveTo(0, 0); b.lineTo(Math.cos(a) * RR, Math.sin(a) * RR); b.stroke(); }
    b.beginPath(); b.arc(0, 0, RR - 5, 0, TAU); b.lineWidth = 22; b.strokeStyle = L; b.stroke(); b.lineWidth = 13; b.strokeStyle = ORA; b.stroke();
    b.strokeStyle = "#ffd9ae"; b.lineWidth = 6; for (let i = 0; i < 18; i++) { const a = i * TAU / 18; b.beginPath(); b.moveTo(Math.cos(a) * (RR - 10), Math.sin(a) * (RR - 10)); b.lineTo(Math.cos(a) * RR, Math.sin(a) * RR); b.stroke(); }
  }));
  c.restore();
  // Lampenkranz = Puste: läuft leer, blinkt orange, füllt sich in der Pause wieder
  const n = 20, an = T.lampen * n, pu = puls(T.el ?? 0, s.calm), team = ju && Math.floor(s.goalT * 2.5) % 2 === 0 ? ["#ff6b1a", "#22d3ee"][s.goalI] : null;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i + 0.5) * TAU / n, x = M + Math.cos(a) * (RR + 22), y = RY + Math.sin(a) * (RR + 22), hell = i < an;
    const col = team || (T.warn ? (hell ? "#ff3f2e" : `rgba(255,${120 + 60 * pu | 0},60,${0.25 + 0.75 * pu})`) : T.aus ? (hell ? "#4fe3ff" : "#33437f") : hell ? (T.lampen < 0.45 ? "#ffc22e" : "#46dd8b") : "#33437f");
    shape(c, ell(x, y, 9), "#1f2b66", null); shape(c, ell(x, y, 7.4), col, null); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(x - 2, y - 2.4, 1.9, 0, TAU); c.fill();
  }
  // Hamster
  const b = s.view && s.view.b, dx = b ? clamp((b.x - M) / 300, -1, 1) : 0.6, dy = b ? clamp((b.y - RY) / 300, -1, 1) : 0, hoch = Math.max(T.k, 0);
  const art = ju && !T.aus ? "jubel" : T.aus ? "schweb" : T.warn ? "muede" : "lauf";
  c.save(); c.translate(M - 2 + hoch * Math.sin(t * 0.9) * 10, RY + 37 - hoch * 34 - (art === "jubel" ? Math.abs(Math.sin(s.goalT * 6)) * 34 : art === "schweb" ? Math.sin(t * 1.6) * 8 : Math.abs(Math.sin(T.dreh * 4)) * 5));
  if (T.aus) c.rotate(-0.5 * T.k + Math.sin(t * 0.7) * 0.3 * T.k); else if (art !== "jubel") c.rotate(-0.06 + T.warn * 0.12);
  c.scale(1.1, 1.1); hamster(c, art, s.calm ? 0.8 : T.dreh * 4, t, dx, dy); c.restore();
  c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 9; c.beginPath(); c.arc(M, RY, RR - 26, 3.5, 4.4); c.stroke();
}

const bodenlicht = (c, rgb, key) => blit(c, layer("st1-boden-" + key, -300, FT, W + 300, 724, b => { b.beginPath(); b.rect(-300, FT, W + 600, 400); b.clip(); const kb = (724 - VY) / (G - VY); for (const [lw, a] of [[14, 0.17], [4, 0.75]]) { b.strokeStyle = `rgba(${rgb},${a})`; b.lineWidth = lw; for (let i = -2; i <= 10; i++) { const x = i * W / 8; b.beginPath(); b.moveTo(px(x), FT); b.lineTo(M + (x - M) * kb, 724); b.stroke(); } for (const y of [378, 446, 540, 672]) { b.beginPath(); b.moveTo(-300, y); b.lineTo(W + 300, y); b.stroke(); } } }, 0.5));
/** Leuchtband im Pult: Pfeile nach unten (Schwerkraft an), blinkend, Pfeile nach oben (aus) */
function band(c, s, T) {
  const pu = puls(T.el ?? 0, s.calm), up = T.aus || (s.goalT < JUBEL && !s.calm), team = !T.aus && up ? ["#ff8b3a", "#4fe3ff"][s.goalI] : null, l = layer("st1-pf-" + (T.aus ? "hoch" : team ? "t" + s.goalI : T.warn ? "alarm" : "tief"), -20, 284, 20, 318, b => { const d = up ? -1 : 1; b.lineWidth = 7; b.strokeStyle = team || (up ? "#4fe3ff" : T.warn ? "#ff8b2e" : "#5f8dff"); b.beginPath(); b.moveTo(-10, 301 - d * 5); b.lineTo(0, 301 + d * 6); b.lineTo(10, 301 - d * 5); b.stroke(); });
  c.save();
  for (let x = M % 49 - 49; x < s.x1; x += 49) { { c.globalAlpha = T.warn ? 0.2 + 0.8 * pu : up ? 0.65 + 0.35 * Math.sin(x * 0.013 - (s.calm ? 0 : s.t) * 5) : 0.75; blit(c, l, x, up && !s.calm ? 2 - ((s.t * 0.9) % 1) * 4 : 0); } }
  c.restore();
}
/** Rundumleuchten an beiden Seitenwänden */
function warnlicht(c, s, T) {
  const pu = puls(T.el ?? 0, s.calm), on = T.warn ? 1 : 0;
  for (const x of [62, W - 62]) {
    if (on) { c.globalAlpha = 0.35 + 0.65 * pu; blit(c, layer("st1-schein", -330, -270, 330, 390, b => glow(b, 0, 60, 330, "255,120,30", 0.75), 0.25), x); c.globalAlpha = 1; }
    shape(c, box(x - 34, 116, 68, 18, 7), "#8fa0da", L, 5);
    const p = q => { q.moveTo(x - 25, 116); q.lineTo(x - 25, 96); q.arc(x, 96, 25, Math.PI, 0); q.lineTo(x + 25, 116); q.closePath(); };
    shape(c, p, on ? `rgb(255,${100 + 110 * pu | 0},${40 + 60 * pu | 0})` : T.aus ? "#7fe6ff" : "#ffb27a", L, 5);
    c.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * on * pu})`; c.beginPath(); c.ellipse(x - 9, 92, 5, 10, 0.3, 0, TAU); c.fill();
  }
}
function sitzer(c, s, T, x, fn, sitz, hoch, dreh) {
  const t = s.calm ? 2 : s.t, ju = s.goalT < JUBEL && !s.calm, b = s.view && s.view.b, dx = b ? clamp((b.x - x) / 300, -1, 1) : 0.4, dy = b ? clamp((b.y - 190) / 300, -1, 1) : 0, k = T.k;
  c.save(); c.translate(x + Math.sin(t * 0.7 + x) * 22 * k, SIMS - 8 - sitz - k * hoch + Math.sin(t * 1.4 + x) * 9 * k - (ju ? Math.abs(Math.sin(s.goalT * 7 + x)) * 34 * (1 - k) : 0)); c.rotate(dreh * k * (0.35 + (T.qe || 0) * 0.3)); fn(c, t, k, dx, dy, ju || (T.warn > 0.1 && k < 0.05 && "alarm")); c.restore();
}

export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) { frisch(); b.lineJoin = b.lineCap = "round"; erde(b, R); wand(b, R); pult(b, R); boden(b, R, { pitch, fieldLines, front }); },
  mid(c, s) {
    frisch(); c.lineJoin = c.lineCap = "round";
    const T = takt(grav(s), s.el ?? 0), t = s.calm ? 2 : s.t, ju = s.goalT < JUBEL && !s.calm;
    if (s.still && !s.st) { T.el = 0; }
    if (ju && !s.lite && s.goalT < 2.4) for (let i = 0; i < 2; i++) { // Sternschnuppen in Teamfarbe
      const g = (s.goalT - i * 0.5) / 1.3; if (g <= 0 || g >= 1) continue; const x = wx(260 + i * 180) + g * 900, y = -150 + i * 60 + g * 110, a = Math.sin(g * Math.PI);
      c.strokeStyle = ["rgba(255,150,70,", "rgba(90,230,255,"][s.goalI] + 0.7 * a + ")"; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 170 * a, y - 21 * a); c.stroke(); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
    // Hund im All: schwebt immer, beim Tor schlägt er einen Purzelbaum
    if (!s.lite) {
      const hx = wx(1398) + Math.sin(t * 0.35) * 16, hy = 2 + Math.sin(t * 0.6) * 12, w = 0.24 + Math.sin(t * 0.4) * 0.12 + (ju ? smooth(s.goalT / 2.2) * TAU : 0);
      c.strokeStyle = L; c.lineWidth = 9; const leine = () => { c.beginPath(); c.moveTo(hx + 20, hy + 20); c.bezierCurveTo(hx + 90, hy + 90, hx + 60, hy - 90 + Math.sin(t * 0.8) * 14, W - 172, -96); c.stroke(); }; leine(); c.strokeStyle = ORA; c.lineWidth = 4.5; leine();
      c.save(); c.translate(hx, hy); c.rotate(w); c.scale(0.9, 0.9); blit(c, layer("st1-hund", -90, -104, 90, 98, hund)); c.restore();
    }
    // Licht: im Ausfall dimmt die Station auf Notlicht, im Alarm atmet sie orange; die Bodenfugen zeigen beides
    const pu = puls(T.el ?? 0, s.calm);
    if (T.k > 0.02) { c.globalAlpha = Math.min(1, T.k); blit(c, layer("st1-nacht", -400, -500, W + 400, FT, b => { b.beginPath(); b.rect(-400, -500, W + 800, 786); fenster(b); b.fillStyle = "rgba(34,44,140,.5)"; b.fill("evenodd"); b.beginPath(); fenster(b); b.fillStyle = "rgba(14,22,96,.16)"; b.fill(); }, 0.25)); bodenlicht(c, "110,235,255", "hell"); }
    if (T.warn) { c.globalAlpha = 0.25 + 0.75 * pu; bodenlicht(c, "255,150,50", "alarm"); }
    c.globalAlpha = 1;
    band(c, s, T);
    loses(c, T, t);
    sitzer(c, s, T, wx(545), pinguin, 52, 96, -1.5); sitzer(c, s, T, wx(1206), hase, 58, 70, 1.4);
    rad(c, s, T); warnlicht(c, s, T);
    if (ju && !s.lite) for (let i = 0; i < 22; i++) { // Kerne und Konfetti springen aus dem Rad
      const [u, v] = streu(i + 3), g = s.goalT - (i % 5) * 0.09, v0 = 330 + v * 330; if (g < 0 || g > 1.9) continue; const x = M + (u - 0.5) * 900 * g, y = RY - 40 - v0 * g + 420 * g * g; if (y > SIMS + 40) continue;
      if (i % 2) kern(c, x, y, g * 6 + i, 1.35); else { c.save(); c.translate(x, y); c.rotate(g * 5 + i); shape(c, box(-9, -6, 18, 12, 3), i % 4 ? "#fff" : ["#ff6b1a", "#22d3ee"][s.goalI], L, 3); c.restore(); } }
  },
  lite(c, s) { this.mid(c, { ...s, lite: true }); },
  obs(c, o, q, t, el) {
    if (o.t === "grav") return true;
    if (o.t === "bump") { // Gymnastikball-Planet mit Ring, an der Leine; steigt im Ausfall
      const T = takt(o.takt, el), y = q.y - o.steig * T.k, r = o.r, x = q.x, f = o.sign > 0 ? [ORA, "#ffb765", "#d9620c"] : ["#ffd23f", "#ffe98a", "#e09c10"];
      const ring = (a0, a1) => { for (const [lw, col] of [[14, INK], [7.5, "#eaf3ff"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.ellipse(x, y, r * 1.62, r * 0.46, -0.32, a0, a1); c.stroke(); } };
      ring(Math.PI, TAU); shape(c, ell(x, y, r), f[0], INK, 5);
      inside(c, ell(x, y, r - 2), () => { c.fillStyle = f[2]; c.beginPath(); c.ellipse(x + 4, y + r * 0.95, r * 1.2, r * 0.6, -0.3, 0, TAU); c.fill(); c.strokeStyle = f[1]; c.lineWidth = 7; c.beginPath(); c.ellipse(x, y - r * 0.55, r * 1.2, r * 0.32, -0.3, 0.2, 2.9); c.stroke(); });
      c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.5, 7, 4.5, -0.6, 0, TAU); c.fill(); ring(0, Math.PI); return true;
    }
    if (o.t !== "plat") return false;
    const x = q.x - o.w / 2, y = q.y, w = o.w, h = G - y; if (!o.block) return false;
    // Frachtkiste mit Magnetfüßen: bleibt auch im Ausfall stehen
    for (const d of [0.2, 0.8]) shape(c, box(x + w * d - 13, G - 12, 26, 16, 4), "#ff4a3d", INK, 4);
    shape(c, box(x, y, w, h - 7, 10), WEISS, INK, 5); inside(c, box(x + 2, y + 2, w - 4, h - 11, 8), () => { c.fillStyle = "#c9d4f3"; c.fillRect(x, y + h - 22, w, 20); c.fillStyle = ORA; c.fillRect(x, y, w, 13); c.fillStyle = "#ffc182"; c.fillRect(x, y + 2, w, 4); });
    c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x + 2, y + 14); c.lineTo(x + w - 2, y + 14); c.stroke(); pfote(c, q.x, y + 34, 1, "#2f6fe0"); c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(q.x + d * 32, y + 25); c.lineTo(q.x + d * 32, y + 42); c.stroke(); } return true;
  },
  air(c, s) { // Kakao- und Wasserkugeln steigen auf, solange die Schwerkraft fehlt
    const T = takt(grav(s), s.el ?? 0); if (T.k < 0.03) return; const t = s.calm ? 2 : s.t, q = T.qe;
    for (let i = 0; i < 16; i++) { const [u, v] = streu(i + 1), x = 130 + u * (W - 260) + Math.sin(t * 1.1 + i) * 10, y = G - 14 - T.k * (30 + v * 250) - q * (14 + v * 26), r = 5 + (i % 4) * 2.6, w = Math.sin(t * 4 + i) * 0.13;
      c.globalAlpha = 0.85 * Math.min(1, T.k); c.fillStyle = "rgba(150,232,255,.5)"; c.beginPath(); c.ellipse(x, y, r * (1 + w), r * (1 - w), 0, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = "#dffaff"; c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.26, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
});

// ---------- Layouts und Regel ----------
export const LAYOUTS = [
  { grav: { per: 14, warn: 2.5, aus: 3.5 }, teile: [] },
  { grav: { per: 12, warn: 2.5, aus: 3 }, teile: [{ t: "bump", dx: 270, y: 370, r: 32, k: 0.95, steig: 80 }] },
  { grav: { per: 8, warn: 2, aus: 2 }, teile: [{ t: "plat", dx: 180, y: 575, w: 100 }] },
];
export function make(i) {
  const l = LAYOUTS[i], g = { t: "grav", x: W / 2, y: 0, cx: W / 2, cy: 0, w: 0, h: 0, ...l.grav }, out = [g], sx = (W - 464) / (1520 - 464);
  for (const p of l.teile) for (const sign of [1, -1]) { const x = W / 2 + sign * p.dx * sx; out.push({ ...p, x, y: p.y, cx: x, cy: p.y, w: p.w || 0, h: p.y >= 480 ? G - p.y : 18, r: p.r || 0, block: p.t === "plat" && p.y >= 480, sign, takt: g, vx: 0, vy: 0 }); }
  return out;
}

export const szenen = {
  ruhe: { t: 3 },
  aktion: { t: 12.2, a: { x: 640, y: 420, vy: -40, on: false }, b: { x: 1110, y: 350, on: false }, ball: { x: 850, y: 400, vx: 90, vy: -20 } },
  ansage: { t: 9.45, ball: { x: 760, y: 470 } },
  tor: { t: 5, tor: 0, vor: 42, ball: { x: 1640, y: 560, vx: 0, vy: 0 } },
  layout2: { t: 10.6, layout: 1, a: { x: 700, y: 470 }, b: { x: 1290, y: 440 }, ball: { x: 960, y: 330 } },
  layout3: { t: 2, layout: 2, a: { x: 660, y: 521 }, ball: { x: 860, y: 330 } },
  start: { t: 10.35, folge: [4, 13] }, landung: { t: 13.7, folge: [4, 14] },   // Übergänge: Abheben, Zurückfallen
  "klein-ruhe": { t: 3 },
  "klein-aktion": { t: 12.2, a: { x: 640, y: 420 }, b: { x: 1110, y: 350 }, ball: { x: 850, y: 400, vx: 90, vy: -20 } },
};
