// Spukschloss "Ausgang für Gemälde": Die Geister wohnen in den Porträts des Rittersaals. Ein Bild rappelt, der Bewohner
// steigt heraus, schnappt sich den Ball, trägt ihn auf der gepunkteten Bahn ein Stück und lässt ihn los. Sein Rahmen
// bleibt so lange leer. Alle anderen Bilder schauen zu. Reine Skizze, Schnittstelle wie arena-welten.js.
import { W, W0, G } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star } from "/js/ui/render/layers.js";

const FT = 330, VY = G - (G - FT) / 0.18, JUBEL = 3.4;
let M = W / 2, BALL = null;                           // Ball aus dem letzten Bild (für die Blicke im Saal)
const frisch = () => { M = W / 2; };
const mx = d => M + d * W / W0;                       // Ort in der Kulisse: Abstand zur Mitte bei normaler Breite
const px = x => M + (x - M) * 0.82, kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const L = "#1e1440", GOLD = "#f5b83d", MINZ = "150,255,205";
const TEAM = ["#ff7a26", "#22d3ee"];

// ---------- Mechanik: Takt und Bahnen (nur aus Spielzeit und Spielzustand) ----------
export const TAKT = { per: 7.5, warn: 3.2, da: 4.6, heim: 7, zurueck: 0.7 };
/** Bahn des getragenen Balls: k 0..1, dir = Tragerichtung */
export function bahn(o, k, dir, x0 = o.cx, y0 = o.cy) {
  const e = smooth(k), auf = clamp(k / 0.22, 0, 1);    // auf den ersten 22 % rückt der Ball in die Hände
  const ax = o.cx + (x0 - o.cx) * (1 - auf), ay = (y0 - o.cy) * (1 - auf);
  if (o.art === "lift") return { x: ax, y: o.cy + ay - 235 * e };
  const weit = o.art === "post" ? -2 * (o.cx - W / 2) : dir * o.weit;
  return { x: ax + weit * e, y: o.cy + ay - 66 * Math.sin(Math.PI * e) };
}
/** Was der Geist gerade tut: heim, warn (lehnt sich heraus), raus (fliegt zum Platz), da, trag, weg */
export function lage(o, el) {
  if (o.griff) return { was: "trag", k: clamp((el - o.griff.t0) / o.dur, 0, 1) };
  if (o.los && el - o.los.t < TAKT.zurueck + 0.35) return { was: "weg", k: clamp((el - o.los.t - 0.35) / TAKT.zurueck, 0, 1) };
  const n = Math.floor(el / TAKT.per), p = el - n * TAKT.per;
  if (o.zuletzt === n || p < TAKT.warn) return { was: "heim", k: 0 };
  if (p < TAKT.da - 0.7) return { was: "warn", k: (p - TAKT.warn) / (TAKT.da - 0.7 - TAKT.warn) };
  if (p < TAKT.da) return { was: "raus", k: (p - TAKT.da + 0.7) / 0.7 };
  if (p < TAKT.heim) return { was: "da", k: (p - TAKT.da) / (TAKT.heim - TAKT.da) };
  return { was: "weg", k: clamp((p - TAKT.heim) / 0.5, 0, 1) };
}
export function schritt(st) {
  const el = st.el, b = st.b, gs = st.obs.filter(o => o.t === "geist");
  for (const o of gs) {
    if (o.griff) {
      const g = o.griff, k = (el - g.t0) / o.dur;
      if (g.gast) { if (k >= 1) { o.griff = null; o.los = { t: el, x: o.cx, y: o.cy }; } continue; }
      const p = bahn(o, Math.min(1, k), g.dir, g.x, g.y); b.x = p.x; b.y = p.y; b.vx = b.vy = 0;
      if (k >= 1) { o.griff = null; const [vx, vy] = o.wurf; b.vx = (o.art === "bogen" ? g.dir : o.art === "post" ? -o.sign : -o.sign) * vx; b.vy = vy; o.los = { t: el, x: o.art === "post" ? W / 2 : p.x, y: p.y }; }
      continue;
    }
    if (lage(o, el).was !== "da" || gs.some(q => q.griff) || Math.hypot(b.x - o.cx, b.y - o.cy) > o.r + 24) continue;
    const n = Math.floor(el / TAKT.per), dir = Math.abs(b.vx) > 40 ? Math.sign(b.vx) : (st.last === 1 ? -1 : 1);
    for (const q of gs) if (q === o || o.art === "post") { q.griff = { t0: el, dir, x: b.x, y: b.y, gast: q !== o }; q.zuletzt = n; }
  }
}
export function make(layout) {
  const m = W / 2, f = W / W0, g = (art, d, y, r, dur, wurf, bild) => ({ t: "geist", art, x: m + d * f, y, cx: m + d * f, cy: y, w: r * 2, h: r * 2, r, dur, wurf, bild, sign: Math.sign(d) || 1, weit: 350 * f, vx: 0, vy: 0, mv: null });
  if (layout === 1) return [g("post", -330, 330, 62, 1.6, [110, 40], 1), g("post", 330, 330, 62, 1.6, [110, 40], 2)];
  if (layout === 2) return [
    { t: "plat", block: true, x: m, y: 572, cx: m, cy: 572, w: 170, h: G - 572, r: 0, k: 1, vx: 0, vy: 0, mv: null, sign: 1 },
    g("lift", -265, 560, 58, 0.95, [90, -150], 3), g("lift", 265, 560, 58, 0.95, [90, -150], 4)];
  return [g("bogen", 0, 315, 72, 1.15, [140, 60], 0)];
}

// ---------- Besetzung ----------
const BILD = [
  { wer: "graf", d: 0, y: 92, w: 258, h: 300, k: 1.24, dy: 76, rund: 0 },
  { wer: "lotta", d: -624, y: 128, w: 158, h: 196, k: 0.92, dy: 26, rund: 0 },
  { wer: "otto", d: 624, y: 128, w: 158, h: 196, k: 0.92, dy: 26, rund: 0 },
  { wer: "mimi", d: -804, y: 176, w: 112, h: 136, k: 0.62, dy: 14, rund: 1 },
  { wer: "momo", d: 804, y: 176, w: 112, h: 136, k: 0.62, dy: 14, rund: 1 },
  { wer: "mops", d: -804, y: 0, w: 128, h: 128, k: 0.8, dy: 12, rund: 2 },
  { wer: "eule", d: 804, y: 0, w: 128, h: 128, k: 0.8, dy: 12, rund: 2 },
  { wer: "fisch", d: -624, y: -112, w: 150, h: 112, k: 0.8, dy: 6, rund: 0 },
  { wer: "schaf", d: 624, y: -112, w: 150, h: 112, k: 0.72, dy: 16, rund: 0 },
];
const loch = b => (b.rund ? ell(0, 0, b.w / 2, b.h / 2) : box(-b.w / 2, -b.h / 2, b.w, b.h, 8));

const spuk = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0;
    // Tapete mit Muster
    b.fillStyle = lin(b, R.y0, FT, [[0, "#241a58"], [0.5, "#46338f"], [1, "#5d3f9d"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    b.fillStyle = "rgba(190,160,255,.10)";
    for (let j = 0, y = -290; y < 240; y += 62, j++) for (let x = M - 1230 + (j % 2) * 41; x < R.x1 + 40; x += 82) { b.beginPath(); b.moveTo(x, y - 23); b.quadraticCurveTo(x + 21, y, x, y + 23); b.quadraticCurveTo(x - 21, y, x, y - 23); for (const d of [-1, 1]) { b.moveTo(x + d * 11, y + 20); b.quadraticCurveTo(x + d * 30, y + 14, x + d * 24, y - 6); b.quadraticCurveTo(x + d * 19, y + 9, x + d * 11, y + 20); } b.fill(); }
    // Nische des Grafen: heller Spitzbogen, Ruheort für das Auge
    const bogen = (x, half, y0, y1, spitz) => c => { c.moveTo(x - half, y1); c.lineTo(x - half, y0); c.quadraticCurveTo(x - half, y0 - spitz * 0.62, x, y0 - spitz); c.quadraticCurveTo(x + half, y0 - spitz * 0.62, x + half, y0); c.lineTo(x + half, y1); c.closePath(); };
    shape(b, bogen(M, 212, -60, FT, 250), lin(b, -310, FT, [[0, "#2c2065"], [0.55, "#6a4bb3"], [1, "#7a55bd"]]), L, 6);
    glow(b, M, 110, 330, "255,190,96", 0.42);
    for (const d of [-1, 1]) fenster(b, mx(d * 348), d, bogen);
    // Holztäfelung
    b.fillStyle = lin(b, 262, FT, [[0, "#4b2a63"], [1, "#321a49"]]); b.fillRect(R.x0, 262, w, FT - 262);
    for (let i = -14; i < 14; i++) { const x = M + i * 88 + 9; shape(b, box(x, 281, 70, 40, 4), "#57326f", "rgba(24,12,50,.8)", 3); b.fillStyle = "rgba(255,200,240,.16)"; b.fillRect(x + 4, 284, 62, 4); }
    shape(b, box(R.x0 - 9, 254, w + 18, 15, 3), "#8a4f7e", L, 4); b.fillStyle = "rgba(255,214,170,.45)"; b.fillRect(R.x0, 257, w, 3);
    // Säulen
    for (const d of [-1, 1]) { saeule(b, mx(d * 226), d); saeule(b, mx(d * 480), d); }
    // dunkle Decke, warmes Kerzenlicht auf der Wand
    b.fillStyle = lin(b, R.y0, -60, [[0, "rgba(14,8,44,.72)"], [1, "rgba(14,8,44,0)"]]); b.fillRect(R.x0, R.y0, w, -60 - R.y0);
    for (const d of [-1, 1]) { glow(b, mx(d * 226), 30, 190, "255,180,80", 0.55); glow(b, mx(d * 700), 60, 270, "255,170,110", 0.3); leuchter(b, mx(d * 226), 78); }
    teppich(b, R, { pitch, fieldLines, front });
    for (const d of [-1, 1]) vorhang(b, d, R);
  },
  mid(c, s) {
    frisch(); const t = s.calm ? 2 : s.t;
    // Fledermäuse im Mondlicht, Staub im Strahl
    if (!s.calm) for (const i of [0, 1]) { const u = (t * 0.05 + i * 0.5) % 1, x = mx(348) - 100 + u * 200; inside(c, box(mx(348) - 78, -190, 156, 380, 60), () => fledermaus(c, x, -40 + i * 74 + Math.sin(t * 1.3 + i) * 14, 0.8, t + i)); }
    this.lebt(c, s, t);
  },
  lite(c, s) { frisch(); this.lebt(c, s, s.calm ? 2 : s.t); },
  /** Alles, was schaut und antwortet: Kerzen, Rüstungen, Bilder */
  lebt(c, s, t) {
    if (s.still && s.st) return;
    const st = s.view || s.st, ball = st && st.b, obs = (s.st && s.st.obs) || [], g = s.goalT; BALL = ball; const jubel = g < JUBEL;
    for (const d of [-1, 1]) kerzen(c, mx(d * 226), 78, t + d, jubel ? s.goalI : -1);
    BILD.forEach((b, i) => bild(c, b, i, obs.find(o => o.t === "geist" && o.bild === i), s.el, t, ball, g, s.goalI, s.calm));
    for (const d of [-1, 1]) ruestung(c, mx(d * 470), d, ball, t, g, s.calm);
    if (jubel && !s.calm) konfetti(c, g, s.goalI);
  },
  obs(c, o, q, t, el, s) {
    if (o.t === "plat" && o.block) { truhe(c, q.x, q.y, o.w, G - q.y, t); return true; }
    if (o.t !== "geist") return false;
    frisch(); const l = lage(o, el); if (s.calm) t = 2;
    if (l.was === "heim") return true;
    if (l.was !== "weg") spur(c, o, l, t);
    if (l.was === "warn") return true;
    const p = ort(o, l), art = BILD[o.bild].wer;
    // Laken-Schweif zum Bild
    if (l.was === "raus" || l.was === "weg") schweif(c, o, p, l);
    // Schatten
    if (o.art !== "lift" || l.was === "trag") { c.fillStyle = "rgba(24,8,40,.28)"; c.beginPath(); c.ellipse(p.x, G + 3, 52, 8, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(p.x, p.y + Math.sin(t * 3 + o.cx) * 4); c.rotate(p.neig); c.scale(p.k, p.k);
    glow(c, 0, -8, 132, MINZ, 0.5);
    if (l.was === "da" && BALL) { p.sx = clamp((BALL.x - p.x) / 260, -1, 1); p.sy = clamp((BALL.y - p.y) / 200, -1, 1); }
    geist(c, art, { t, sx: p.sx, sy: p.sy, mood: l.was === "trag" ? "trag" : l.was === "weg" ? "kicher" : "lauer", arme: p.haelt ? "haelt" : l.was === "weg" ? "winkt" : "greift", weh: -p.neig * 90 });
    c.restore();
    if (l.was === "da") fangkreis(c, o, t, false);
    return true;
  },
  air(c, s) {
    frisch(); const t = s.calm ? 2 : s.t;
    // Hände vor dem Ball: er wird getragen, nicht nur verfolgt
    for (const o of (s.st && s.st.obs) || []) if (o.t === "geist") { const l = lage(o, s.el); if (l.was !== "trag") continue; const p = ort(o, l); if (!p.haelt) continue; const y = p.y + Math.sin(t * 3 + o.cx) * 4; for (const d of [-1, 1]) shape(c, ell(p.x + d * 27 * 1, y + 56, 11, 14, d * 0.5), "#eafff4", INK, 3.5); }
    // Staub in den Mondstrahlen
    c.fillStyle = "rgba(200,255,232,.75)"; for (let i = 0; i < 22; i++) { const u = (i * 0.618) % 1, v = (i * 0.377 + t * 0.02) % 1, y = -60 + v * 520, x = mx(i % 2 ? -348 : 348) + (y + 60) * 0.34 + (u - 0.5) * 150 + Math.sin(t * 0.6 + i) * 14; c.globalAlpha = Math.sin(v * Math.PI) * 0.8; c.beginPath(); c.arc(x, y, 1.7 + (i % 3) * 0.8, 0, TAU); c.fill(); } c.globalAlpha = 1;
  },
});
export const arena = spuk;

// ---------- Geist im Saal ----------
const HALT = 44;                                       // Ball sitzt so weit unter der Geistermitte
/** Ort, Größe, Neigung und Blick des Geistes */
function ort(o, l) {
  const B = BILD[o.bild], hx = mx(B.d), hy = B.y + B.dy, gr = o.art === "lift" ? 0.72 : o.art === "post" ? 0.86 : 1.02, z = { x: o.cx, y: o.cy - HALT };
  if (l.was === "raus") { const e = smooth(l.k), x = hx + (z.x - hx) * e; return { x, y: hy + (z.y - hy) * e - Math.sin(e * Math.PI) * 40, k: B.k + (gr - B.k) * e, neig: clamp((z.x - hx) / 900, -0.35, 0.35) * Math.sin(e * Math.PI), sx: Math.sign(z.x - hx), sy: 0.6 }; }
  if (l.was === "da") return { ...z, k: gr, neig: 0, sx: Math.sin(l.k * 9) * 0.8, sy: -0.3 };
  if (l.was === "weg") { const a = o.los && !(o.los.weg) ? o.los : null, x0 = a ? a.x : z.x, y0 = a ? a.y - HALT : z.y, e = l.k * l.k * (3 - 2 * l.k); return { x: x0 + (hx - x0) * e, y: y0 + (hy - y0) * e, k: gr + (B.k - gr) * e, neig: clamp((hx - x0) / 900, -0.35, 0.35) * Math.sin(e * Math.PI), sx: 0, sy: 0.8 }; }
  const g = o.griff;
  if (o.art === "post") {   // Übergabe in der Mitte: der Fänger bringt, der Zwilling holt ab
    const e = smooth(l.k), geber = !g.gast, halb = geber ? Math.min(e, 0.5) : Math.max(e, 0.5), m = W / 2, von = geber ? o.cx : 2 * m - o.cx;
    let x = von + (2 * m - 2 * von) * halb, haelt = geber ? e < 0.5 : e >= 0.5;
    if (geber && e > 0.5) x -= (e - 0.5) * 2 * (m - von) * 0.75; if (!geber && e < 0.5) x = o.cx + (m - o.cx) * smooth(e * 2) + Math.sign(o.cx - m) * 74 * (1 - Math.abs(e * 2 - 0.5)) * (e < 0.42 ? 1 : (0.5 - e) / 0.08);
    return { x, y: o.cy - HALT - 66 * Math.sin(Math.PI * (haelt ? e : 0.5)) * (haelt ? 1 : 0.8), k: gr, neig: haelt ? Math.sign(m - von) * 0.16 * Math.sin(e * Math.PI) : 0, sx: Math.sign(m - von) * (geber && !haelt ? 1 : 0.8), sy: haelt ? 0.5 : 0.1, haelt };
  }
  const p = bahn(o, l.k, g.dir, g.x, g.y);
  return { x: p.x, y: p.y - HALT, k: gr, neig: o.art === "bogen" ? g.dir * 0.24 * Math.sin(l.k * Math.PI) : 0, sx: g.dir * 0.8, sy: o.art === "lift" ? -0.7 : 0.5, haelt: true };
}
/** Gepunktete Bahn mit Fangkreis und Ablageort: steht ab der Vorwarnung da */
function spur(c, o, l, t) {
  const warn = l.was === "warn" || l.was === "raus", a = l.was === "warn" ? smooth(l.k * 2) : 1, trag = l.was === "trag";
  if (trag && o.griff.gast) return;
  c.save(); c.globalAlpha = a;
  for (const d of o.art === "bogen" ? (trag ? [o.griff.dir] : [-1, 1]) : [1]) {
    const n = o.art === "lift" ? 7 : o.art === "post" ? 8 : 9, sch = (t * 0.9) % 1;
    for (let i = 0; i < n; i++) { const k = (i + sch) / n, p = bahnPunkt(o, k, d); if (trag && k < smooth(l.k) + 0.06) continue; const r = 7; c.fillStyle = "rgba(24,10,52,.55)"; c.beginPath(); c.arc(p.x, p.y, r + 2.5, 0, TAU); c.fill(); c.fillStyle = `rgb(${MINZ})`; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); }
    if (o.art === "post") continue;                    // der Partner steht am Ziel
    const e = bahnPunkt(o, 1, d); ablage(c, e.x, e.y + (o.art === "lift" ? 0 : 6), t);
  }
  if (warn) fangkreis(c, o, t, true);
  c.restore();
}
/** Hier greift der Geist zu: vorher ein drehender Kranz, dann eine Schale unter seinem Gesicht */
function fangkreis(c, o, t, warn) {
  const f = warn ? 1 + 0.08 * Math.sin(t * 9) : 0.86 + 0.05 * Math.sin(t * 5); if (warn) glow(c, o.cx, o.cy, o.r * 1.8, MINZ, 0.35);
  c.lineCap = "round"; for (const [w, col] of [[12, "rgba(24,10,52,.75)"], [6, warn ? `rgb(${MINZ})` : "#ffe07a"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    if (warn) for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + t * 0.7; c.moveTo(o.cx + Math.cos(q) * o.r * f, o.cy + Math.sin(q) * o.r * f); c.arc(o.cx, o.cy, o.r * f, q, q + 0.6); }
    else { c.ellipse(o.cx, o.cy - 2, o.r * f, o.r * f, 0, 0.12, Math.PI - 0.12); for (const d of [-1, 1]) { const X = o.cx + d * o.r * f, Y = o.cy + 6; c.moveTo(X - 9, Y + 3); c.lineTo(X, Y - 9); c.lineTo(X + 9, Y + 3); } }
    c.stroke(); }
}
/** Bahn ohne Einrücken (für die Punkte) */
const bahnPunkt = (o, k, d) => { if (o.art === "lift") return { x: o.cx, y: o.cy - 235 * k }; const weit = o.art === "post" ? -2 * (o.cx - W / 2) : d * o.weit; return { x: o.cx + weit * k, y: o.cy - 66 * Math.sin(Math.PI * k) }; };
/** Hier fällt der Ball: Pfeil nach unten */
function ablage(c, x, y, t) { const dy = Math.sin(t * 5) * 4; for (const [w, col] of [[15, "rgba(24,10,52,.7)"], [8, "#ffe07a"]]) { c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = "round"; for (const j of [0, 18]) { c.beginPath(); c.moveTo(x - 17, y + dy + j); c.lineTo(x, y + 13 + dy + j); c.lineTo(x + 17, y + dy + j); c.stroke(); } } }
function schweif(c, o, p, l) {
  const B = BILD[o.bild], hx = mx(B.d), hy = B.y + B.dy + 20, a = Math.sin(clamp(l.k, 0, 1) * Math.PI) * 0.6, dx = p.x - hx, dy = p.y - hy, n = Math.hypot(dx, dy) || 1; if (n < 20 || a <= 0) return;
  const nx = -dy / n, ny = dx / n; c.fillStyle = `rgba(${MINZ},${a})`; c.beginPath(); c.moveTo(p.x + nx * 46, p.y + 20 + ny * 46); c.quadraticCurveTo((p.x + hx) / 2 + nx * 34, (p.y + hy) / 2 + ny * 10, hx, hy); c.quadraticCurveTo((p.x + hx) / 2 - nx * 10, (p.y + hy) / 2 - ny * 34, p.x - nx * 46, p.y + 20 - ny * 46); c.fill();
}

/** Bettlaken-Geist um (0,0), etwa 160 breit und 175 hoch. o: sx, sy Blick -1..1, mood, arme, weh (Saum weht nach) */
function geist(c, wer, o) {
  const t = o.t, weh = o.weh || 0, m = o.mood, kreisch = m === "schreck";
  const arm = (d, hx, hy, w = 30) => { const x0 = d * 50, y0 = 4; for (const [lw, col] of [[w + 8, INK], [w, "#c4f7de"]]) { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(d * 78, (y0 + hy) / 2 + 8, hx, hy); c.stroke(); } };
  const A = o.arme;
  if (A === "greift") for (const d of [-1, 1]) arm(d, d * 92, 14 + Math.sin(t * 6 + d) * 8);
  if (A === "winkt") { arm(1, 94, -46 + Math.sin(t * 7) * 12); arm(-1, -86, 24); }
  if (A === "hoch") for (const d of [-1, 1]) arm(d, d * 84, -62 + Math.sin(t * 8 + d) * 9);
  const p = q => {
    q.moveTo(-78 + weh, 66); q.quadraticCurveTo(-68, 30, -66, -14); q.bezierCurveTo(-66, -68, -38, -94, 0, -94); q.bezierCurveTo(38, -94, 66, -68, 66, -14); q.quadraticCurveTo(68, 30, 78 + weh, 66);
    for (let i = 0; i < 4; i++) { const a = 78 - i * 39, e = a - 39, y = 72 + Math.sin(t * 3.4 + i * 1.6) * 4; q.quadraticCurveTo((a + e) / 2 + 10 + weh, y + 22, (a + e) / 2 + weh, y + 6); q.quadraticCurveTo((a + e) / 2 - 12 + weh, y - 12, e + weh, i === 3 ? 66 : y - 2); }
    q.closePath();
  };
  shape(c, p, lin(c, -94, 84, [[0, "#f6fffa"], [0.45, "#c9f9e2"], [1, "#74dcb4"]]), null);
  inside(c, p, () => {
    if (wer === "otto") { c.fillStyle = "rgba(70,150,235,.42)"; for (let x = -84; x < 90; x += 30) c.fillRect(x, 26, 12, 70); }
    if (wer === "lotta") { c.fillStyle = "rgba(255,110,160,.55)"; for (const [x, y] of [[-46, 34], [-14, 48], [20, 36], [50, 50], [-58, 64], [2, 72], [36, 70]]) { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); } }
    if (wer === "graf") { c.fillStyle = "#8a55d6"; c.fillRect(-100, 48, 200, 15); c.fillStyle = GOLD; for (let x = -72; x < 90; x += 24) { c.beginPath(); c.arc(x, 55.5, 4, 0, TAU); c.fill(); } }
    if (wer === "mimi" || wer === "momo") { c.fillStyle = wer === "mimi" ? "rgba(255,150,90,.55)" : "rgba(120,110,240,.45)"; for (const [x, y] of [[-40, 44], [0, 56], [40, 44]]) { c.beginPath(); star(x, y, 11, 5)(c); c.fill(); } }
    c.fillStyle = "rgba(38,150,130,.30)"; c.beginPath(); c.moveTo(90, -80); c.quadraticCurveTo(36, 0, 56, 100); c.lineTo(110, 100); c.fill();
    c.strokeStyle = "rgba(38,140,122,.45)"; c.lineWidth = 4; for (const x of [-34, 4, 36]) { c.beginPath(); c.moveTo(x, 38); c.quadraticCurveTo(x - 3, 58, x + weh * 0.5, 84); c.stroke(); }
  });
  c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = "round"; c.beginPath(); p(c); c.stroke();
  if (A === "haelt") for (const d of [-1, 1]) arm(d, d * 34, 46, 24);
  gesicht(c, 0, -30, o, 1, kreisch);
  schmuck(c, wer, o);
}
/** Große Cartoon-Augen mit Pupillen, Wangen, Mund */
function gesicht(c, x, y, o, k, kreisch) {
  const m = o.mood, blink = !o.fest && (m === "ruhe") && Math.sin(o.t * 0.9 + (o.ph || 0)) > 0.985;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = "rgba(255,110,150,.55)"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 45, 22, 11, 7, 0, 0, TAU); c.fill(); }
  for (const d of [-1, 1]) {
    if (m === "kicher" || blink || m === "jubel" && d) { c.lineWidth = 6; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); if (blink) { c.moveTo(d * 22 - 14, 0); c.lineTo(d * 22 + 14, 0); } else c.arc(d * 23, 6, 14, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); continue; }
    shape(c, ell(d * 22, 0, kreisch ? 22 : 20, kreisch ? 27 : 23), "#ffffff", INK, 5);
    const q = kreisch ? 6 : 10; shape(c, ell(d * 22 + clamp(o.sx || 0, -1, 1) * 9, clamp(o.sy || 0, -1, 1) * 10, q, q * 1.2), INK, null); if (!kreisch) shape(c, ell(d * 22 + clamp(o.sx || 0, -1, 1) * 9 - 3, clamp(o.sy || 0, -1, 1) * 10 - 5, 3.6), "#fff", null);
  }
  c.lineWidth = 5; c.strokeStyle = INK; c.lineCap = "round";
  if (o.schnuller) { /* Schnuller sitzt davor */ }
  else if (kreisch) shape(c, ell(0, 41, 11, 14), "#7a2350", INK, 5);
  else if (m === "trag" || m === "jubel" || m === "kicher") { shape(c, q => { q.moveTo(-20, 29); q.quadraticCurveTo(0, 34, 20, 29); q.quadraticCurveTo(17, 54, 0, 54); q.quadraticCurveTo(-17, 54, -20, 29); q.closePath(); }, "#7a2350", INK, 5); c.fillStyle = "#ff7f9f"; c.beginPath(); c.ellipse(0, 48, 9, 4.5, 0, 0, TAU); c.fill(); }
  else { c.beginPath(); c.moveTo(-15, 32); c.quadraticCurveTo(0, 45, 15, 32); c.stroke(); if (m === "lauer") shape(c, q => { q.moveTo(2, 39); q.quadraticCurveTo(4, 54, 12, 51); q.quadraticCurveTo(18, 47, 13, 35); q.closePath(); }, "#ff7f9f", INK, 4); }
  c.restore();
}
function schmuck(c, wer, o) {
  const hut = (o.hut || 0);
  if (wer === "graf") {
    c.save(); c.translate(0, -84 - hut * 120); c.rotate(hut * 0.5 - 0.06);
    shape(c, poly([[-40, 4], [-48, -44], [-22, -22], [0, -56], [22, -22], [48, -44], [40, 4]]), lin(c, -56, 4, [[0, "#ffe884"], [1, "#f0a52c"]]), INK, 5.5); shape(c, box(-43, -4, 86, 15, 6), "#ffcf4a", INK, 5);
    for (const [x, y, col] of [[-48, -46, "#ff5b7f"], [0, -58, "#7c5cff"], [48, -46, "#ff5b7f"]]) shape(c, ell(x, y, 8), col, INK, 4); c.restore();
    // Schnauzer
    const w = Math.sin(o.t * 5) * (o.mood === "ruhe" ? 0.02 : 0.1);
    for (const d of [-1, 1]) { c.save(); c.translate(0, -3); c.rotate(d * w); shape(c, q => { q.moveTo(0, -2); q.quadraticCurveTo(d * 18, -13, d * 34, 0); q.quadraticCurveTo(d * 46, 8, d * 52, -8); q.quadraticCurveTo(d * 58, 12, d * 38, 15); q.quadraticCurveTo(d * 16, 17, 0, 6); q.closePath(); }, "#7443b8", INK, 4.5); c.restore(); }
    c.lineWidth = 5; c.strokeStyle = GOLD; c.beginPath(); c.arc(22, -30, 27, 0, TAU); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(48, -22); c.quadraticCurveTo(66, 6, 58, 34); c.stroke();
  } else if (wer === "lotta") {
    c.save(); c.translate(0, -90 - hut * 90); c.rotate(hut * 0.8); for (const d of [-1, 1]) shape(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(d * 24, -34, d * 44, -20); q.quadraticCurveTo(d * 50, 6, d * 40, 18); q.quadraticCurveTo(d * 20, 20, 0, 0); q.closePath(); }, "#ff6f9f", INK, 5); shape(c, ell(0, 0, 11), "#ffb0c8", INK, 5); c.restore();
  } else if (wer === "otto") {
    c.save(); c.translate(0, -84 - hut * 100); c.rotate(-0.12 + hut); shape(c, box(-30, -46, 60, 48, 9), "#4a7df0", INK, 5); c.fillStyle = GOLD; c.fillRect(-27, -14, 54, 10); shape(c, box(-48, -5, 96, 13, 6), "#4a7df0", INK, 5); c.restore();
  } else {
    const col = wer === "mimi" ? "#ff8a4c" : "#8f7bff";
    c.save(); c.translate(0, -hut * 70); shape(c, q => { q.moveTo(-50, -62); q.quadraticCurveTo(-30, -118, 30, -116); q.quadraticCurveTo(76, -108, 78, -56 + Math.sin(o.t * 3) * 6); q.quadraticCurveTo(56, -84, 50, -62); q.quadraticCurveTo(0, -84, -50, -62); q.closePath(); }, col, INK, 5.5); shape(c, box(-56, -74, 112, 19, 9), "#fff6df", INK, 5); shape(c, ell(78, -50 + Math.sin(o.t * 3) * 6, 11), "#fff6df", INK, 5); c.restore();
    if (o.schnuller) { shape(c, ell(0, 8, 17, 12), col, INK, 5); shape(c, ell(0, 10, 7), "#fff6df", INK, 4); }
  }
}

// ---------- Porträts ----------
/** Ein Bild: Leinwand, Bewohner (oder leerer Umriss), Rahmen. Es schaukelt, wenn der Bewohner loswill, und beim Tor */
function bild(c, b, i, o, el, t, ball, g, gi, calm) {
  const l = o ? lage(o, el) : { was: "heim", k: 0 }, daheim = l.was === "heim" || l.was === "warn", warn = l.was === "warn", jub = g < JUBEL, x = mx(b.d);
  const wackel = calm ? 0 : warn ? Math.sin(t * 15) * 0.035 * smooth(l.k * 3) : l.was !== "heim" ? Math.sin(t * 2.4) * 0.03 : jub ? Math.sin(g * 9 + i) * 0.07 * Math.exp(-g * 1.1) : 0;
  const bx = ball ? ball.x : M, by = ball ? ball.y : 400, sx = clamp((bx - x) / 420, -1, 1), sy = clamp((by - b.y - b.dy) / 300, -1, 1);
  c.save(); c.translate(x, b.y - b.h / 2); c.rotate(wackel); c.translate(0, b.h / 2);
  const R = 46;
  blit(c, layer("spuk-tuch" + i, -b.w / 2 - 4, -b.h / 2 - 4, b.w / 2 + 4, b.h / 2 + 4, q => leinwand(q, b)));
  const mood = jub ? (g < 0.7 ? "schreck" : "jubel") : warn ? "lauer" : "ruhe";
  const hut = jub && !calm ? Math.max(0, Math.sin(clamp((g - 0.1) / 1.1, 0, 1) * Math.PI)) : 0, hops = jub && g > 0.7 && !calm ? Math.abs(Math.sin(g * 7)) * 9 : 0, atm = Math.sin(t * 1.7 + i) * 1.6;
  const oo = { t: t + i, sx, sy, mood, hut: hut * 0.32, ph: i * 2, schnuller: (b.wer === "mimi" || b.wer === "momo") && !jub, arme: warn ? "" : jub && g > 0.7 ? "hoch" : "" };
  const male = () => { c.save(); c.translate(0, b.dy - hops + atm); c.scale(b.k, b.k); if (i < 5) geist(c, b.wer, oo); else TIER[b.wer](c, oo); c.restore(); };
  if (daheim) { c.save(); c.beginPath(); loch(b)(c); c.clip(); if (warn) glow(c, 0, 0, b.w * 0.8, MINZ, 0.7 * l.k); male(); c.restore(); }
  blit(c, layer("spuk-rahmen" + i, -b.w / 2 - R, -b.h / 2 - R - 34, b.w / 2 + R, b.h / 2 + R, q => rahmen(q, b)));
  if (warn) { // Hände auf dem Rahmen, Kopf kommt schon heraus
    const e = back(l.k * 1.6), y = b.h / 2 + 2, k = b.k * 0.9;
    c.save(); c.beginPath(); c.rect(-b.w, -b.h * 1.2, b.w * 2, b.h * 1.2 + b.h / 2 - 4); c.clip(); c.translate(sx * 6, b.dy * (1 - e * 0.1) - e * 6); c.scale(b.k * (1 + 0.09 * e), b.k * (1 + 0.09 * e)); geist(c, b.wer, oo); c.restore();
    for (const d of [-1, 1]) shape(c, box(d * b.w * 0.31 - 19 * k, y - 16 * k - e * 5, 38 * k, 40 * k, 17 * k), "#eafff4", INK, 4.5);
    c.lineWidth = 6; c.lineCap = "round"; for (const [w, col] of [[11, L], [5, "#ffe07a"]]) { c.lineWidth = w; c.strokeStyle = col; for (const d of [-1, 1]) for (const j of [0, 1]) { const rx = d * (b.w / 2 + 40 + j * 13), h = 18 - j * 5; c.beginPath(); c.arc(d * (b.w / 2 + 8), 0, 34 + j * 15, d > 0 ? -0.4 : Math.PI - 0.4, d > 0 ? 0.4 : Math.PI + 0.4); c.stroke(); } }
  }
  if (jub && g > 0.5 && i < 5) { const e = back((g - 0.5) * 3) * clamp((JUBEL - g) * 3, 0, 1); if (e > 0) fahne(c, b.w / 2 - 6, b.h * 0.34, 0.5 + b.k * 0.42, e, t, TEAM[gi]); }
  c.restore();
}
function fahne(c, x, y, k, e, t, col) { c.save(); c.translate(x, y); c.scale(k * e, k * e); c.rotate(0.25 + Math.sin(t * 8) * 0.14); shape(c, box(-4, -118, 8, 124, 4), "#ffe3a0", INK, 4); const f = Math.sin(t * 9) * 5; shape(c, q => { q.moveTo(4, -114); q.quadraticCurveTo(34, -124 + f, 72, -108); q.lineTo(60, -88 + f); q.lineTo(72, -64); q.quadraticCurveTo(34, -76 - f, 4, -64); q.closePath(); }, col, INK, 4.5); shape(c, star(32, -91, 14, 6), "#fff", null); c.restore(); }
function leinwand(b, B) {
  const [w, h] = [B.w, B.h], col = { graf: ["#2f9a80", "#0f4a4c"], lotta: ["#e88bb4", "#8c3a7c"], otto: ["#6fa7ee", "#2d4596"], mimi: ["#ffc37a", "#c4623f"], momo: ["#a99bff", "#5341ad"], mops: ["#7fc7a0", "#2f6f66"], eule: ["#f2a65e", "#95435a"], fisch: ["#ffcf74", "#d0764e"], schaf: ["#8bd0e8", "#3b6fa8"] }[B.wer];
  inside(b, loch(B), () => {
    const g = b.createRadialGradient(-w * 0.12, -h * 0.16, 10, 0, 0, h * 0.75); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); b.fillStyle = g; b.fillRect(-w, -h, w * 2, h * 2);
    if (B.wer === "graf") { // Thron: bleibt allein zurück
      shape(b, q => { q.moveTo(-98, 170); q.lineTo(-98, -40); q.quadraticCurveTo(-98, -96, -52, -98); q.quadraticCurveTo(0, -142, 52, -98); q.quadraticCurveTo(98, -96, 98, -40); q.lineTo(98, 170); q.closePath(); }, "#a8325e", "#3a1230", 6);
      b.fillStyle = "rgba(255,170,190,.25)"; for (const [x, y] of [[-50, -50], [0, -50], [50, -50], [-25, -8], [25, -8], [-60, 30], [0, 34], [60, 30], [-30, 76], [30, 76]]) { b.beginPath(); b.arc(x, y, 6, 0, TAU); b.fill(); }
      for (const d of [-1, 1]) { shape(b, ell(d * 98, -44, 14), GOLD, "#3a1230", 5); shape(b, box(d * 104 - 17, 70, 34, 120, 12), "#c9862c", "#3a1230", 5); }
    }
    // Umriss im Staub: hier sitzt sonst jemand
    if (BILD.indexOf(B) < 5) { b.save(); b.translate(0, B.dy); b.scale(B.k, B.k); b.setLineDash([13, 13]); b.lineCap = "round"; b.lineWidth = 6; b.strokeStyle = "rgba(255,255,255,.8)"; b.fillStyle = "rgba(255,255,255,.16)"; b.beginPath(); b.moveTo(-78, 100); b.quadraticCurveTo(-68, 30, -66, -14); b.bezierCurveTo(-66, -68, -38, -94, 0, -94); b.bezierCurveTo(38, -94, 66, -68, 66, -14); b.quadraticCurveTo(68, 30, 78, 100); b.fill(); b.stroke(); b.restore(); }
    b.fillStyle = "rgba(20,8,50,.28)"; b.fillRect(-w, -h / 2, w * 2, 12);
  });
}
function rahmen(b, B) {
  const [w, h] = [B.w, B.h], gross = B.wer === "graf", d = gross ? 30 : B.rund ? 17 : 20, gold = lin(b, -h / 2 - d, h / 2 + d, [[0, "#ffe07a"], [0.5, "#f0a930"], [1, "#b8691f"]]);
  const ring = (a, r) => (B.rund ? ell(0, 0, w / 2 + a, h / 2 + a) : box(-w / 2 - a, -h / 2 - a, w + a * 2, h + a * 2, r));
  const hohl = (a, r, col) => { b.beginPath(); ring(a, r)(b); B.rund ? (b.moveTo(w / 2, 0), b.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU)) : b.rect(-w / 2, -h / 2, w, h); b.fillStyle = col; b.fill("evenodd"); };
  // Schatten an der Wand
  b.save(); b.translate(7, 11); hohl(d, 12, "rgba(16,8,44,.42)"); b.restore();
  // Krone oben auf dem Rahmen
  const y = -h / 2 - d; if (gross) { shape(b, q => { q.moveTo(-74, y + 6); q.quadraticCurveTo(-56, y - 26, -26, y - 16); q.quadraticCurveTo(0, y - 52, 26, y - 16); q.quadraticCurveTo(56, y - 26, 74, y + 6); q.closePath(); }, gold, L, 5); shape(b, ell(0, y - 12, 13), "#7de3b9", L, 4.5); } else if (!B.rund) shape(b, q => { q.moveTo(-30, y + 5); q.quadraticCurveTo(0, y - 28, 30, y + 5); q.closePath(); }, gold, L, 4.5);
  hohl(d, 12, gold); b.lineWidth = 5.5; b.strokeStyle = L; b.beginPath(); ring(d, 12)(b); b.stroke(); b.beginPath(); loch(B)(b); b.stroke();
  b.lineWidth = 4; b.strokeStyle = "rgba(255,248,200,.75)"; b.beginPath(); ring(d - 7, 9)(b); b.stroke(); b.lineWidth = 3; b.strokeStyle = "rgba(130,62,20,.6)"; b.beginPath(); ring(gross ? 9 : 6, 8)(b); b.stroke();
  if (!B.rund) for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 + d * 0.5), yy = sy * (h / 2 + d * 0.5), r = gross ? 21 : 14; shape(b, ell(x, yy, r), gold, L, 4.5); shape(b, star(x, yy, r * 0.62, r * 0.28, 4), "#fff0ae", null); }
  else for (const a of [0, 1, 2, 3]) shape(b, ell(Math.cos(a * TAU / 4) * (w / 2 + d * 0.5), Math.sin(a * TAU / 4) * (h / 2 + d * 0.5), 10), gold, L, 4);
}
// Nur Zuschauer: Mops, Eule, Goldfisch, Schaf, alle mit Halskrause und Stolz
const krause = (c, y, rx) => { for (let i = 0; i < 9; i++) shape(c, ell(-rx + i * rx / 4, y + Math.sin(i / 8 * Math.PI) * 12, rx / 6 + 3, 15), "#fffaf0", INK, 4); };
const TIER = {
  mops(c, o) { shape(c, ell(0, 86, 74, 50), "#4b3f8f", INK, 5); krause(c, 40, 56); for (const d of [-1, 1]) shape(c, poly([[d * 30, -58], [d * 66, -46], [d * 58, -4]]), "#5b3a35", INK, 5); shape(c, ell(0, -12, 60, 52), "#e8bd86", INK, 5.5); shape(c, ell(0, 14, 32, 25), "#6b463e", null); gesicht(c, 0, -20, o, 0.95, o.mood === "schreck"); shape(c, ell(0, 0, 10, 7), INK, null); },
  eule(c, o) { shape(c, ell(0, 86, 66, 50), "#7a4a8c", INK, 5); krause(c, 42, 52); shape(c, q => { q.moveTo(-56, -66); q.quadraticCurveTo(-28, -48, 0, -54); q.quadraticCurveTo(28, -48, 56, -66); q.quadraticCurveTo(70, 34, 0, 36); q.quadraticCurveTo(-70, 34, -56, -66); q.closePath(); }, "#8b6bc9", INK, 5.5); for (const d of [-1, 1]) shape(c, ell(d * 24, -16, 29), "#cdb8f2", null); gesicht(c, 0, -18, { ...o, schnuller: true }, 1.1, o.mood === "schreck"); shape(c, poly([[-9, 0], [9, 0], [0, o.mood === "ruhe" ? 16 : 24]]), GOLD, INK, 4); },
  fisch(c, o) { shape(c, q => { q.arc(0, 4, 62, -0.95, Math.PI + 0.95); q.closePath(); }, "rgba(170,236,255,.55)", INK, 5); inside(c, ell(0, 4, 59), () => { c.fillStyle = "rgba(70,180,235,.65)"; c.fillRect(-70, -16, 140, 90); }); const x = Math.sin(o.t * 0.8) * 7; shape(c, poly([[x - 30, 14], [x - 54, -6], [x - 54, 34]]), "#ff7a2e", INK, 4.5); shape(c, ell(x + 2, 14, 38, 29), "#ff9a3d", INK, 5); gesicht(c, x + 6, 6, { ...o, schnuller: o.mood === "ruhe" }, 0.68, o.mood === "schreck"); shape(c, ell(0, -46, 38, 7), null, INK, 5); c.save(); c.translate(x + 6, -17); shape(c, poly([[-15, 5], [-18, -14], [-7, -4], [0, -18], [7, -4], [18, -14], [15, 5]]), "#ffd84f", INK, 4); c.restore(); },
  schaf(c, o) { shape(c, ell(0, 84, 80, 50), "#c04f6f", INK, 5); krause(c, 42, 56); for (const d of [-1, 1]) shape(c, ell(d * 60, -14, 22, 11, d * 0.4), "#5a4468", INK, 5); for (const [w, col] of [[5, INK], [0, "#fffaf0"]]) { c.fillStyle = col; for (const [x, y, r] of [[-38, -40, 24], [0, -56, 28], [38, -40, 24], [-46, -14, 18], [46, -14, 18]]) { c.beginPath(); c.arc(x, y, r + w, 0, TAU); c.fill(); } } shape(c, ell(0, 0, 41, 45), "#7a6190", INK, 5); c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(0, -42, 20, 0, TAU); c.fill(); gesicht(c, 0, -8, o, 0.86, o.mood === "schreck"); },
};

// ---------- Saal ----------
function fenster(b, x, d, bogen) {
  const half = 82, y0 = -92, y1 = 206, p = bogen(x, half, y0, y1, 130);
  shape(b, bogen(x, half + 20, y0, y1 + 14, 158), "#8b7cc4", L, 6); shape(b, bogen(x, half + 9, y0, y1 + 4, 142), "#6a59a8", null);
  inside(b, p, () => {
    b.fillStyle = lin(b, -230, y1, [[0, "#0d3b66"], [0.55, "#1f8f93"], [1, "#8fe8b8"]]); b.fillRect(x - 120, -240, 240, 460);
    b.fillStyle = "#e9fff0"; const r = rng(d > 0 ? 11 : 5); for (let i = 0; i < 16; i++) { b.globalAlpha = r(0.4, 1); b.beginPath(); b.arc(x + r(-80, 80), r(-210, 40), r(1.2, 2.8), 0, TAU); b.fill(); } b.globalAlpha = 1;
    if (d < 0) { // Vollmond
      glow(b, x + 6, -34, 190, "240,255,190", 0.95); b.fillStyle = "#fdffd8"; b.beginPath(); b.arc(x + 6, -34, 68, 0, TAU); b.fill();
      b.fillStyle = "rgba(170,205,140,.55)"; for (const [dx, dy, q] of [[-22, -14, 14], [18, 14, 19], [26, -28, 9], [-24, 26, 8]]) { b.beginPath(); b.arc(x + 6 + dx, -34 + dy, q, 0, TAU); b.fill(); }
    }
    wolk(b, x - d * 40, d < 0 ? 58 : -118, 0.8, "rgba(214,255,232,.75)"); wolk(b, x + d * 54, d < 0 ? 82 : 26, 0.7, "rgba(190,246,220,.6)");
    // Hügel, Turm
    b.fillStyle = "#1c6c74"; b.beginPath(); b.moveTo(x - 100, y1); b.lineTo(x - 100, 140); b.quadraticCurveTo(x - 20, 96, x + 100, 150); b.lineTo(x + 100, y1); b.fill();
    if (d > 0) { b.fillStyle = "#163f5c"; b.fillRect(x - 34, 26, 44, 180); b.fillRect(x + 8, 88, 48, 120); for (const [tx, ty, tw, th] of [[-12, 26, 66, 66], [32, 88, 62, 44]]) { b.beginPath(); b.moveTo(x + tx - tw / 2, ty); b.lineTo(x + tx, ty - th); b.lineTo(x + tx + tw / 2, ty); b.fill(); } b.fillStyle = "#ffd76a"; for (const [wx, wy] of [[-18, 56], [-18, 96], [24, 112], [40, 140]]) { b.beginPath(); box(x + wx, wy, 12, 18, [6, 6, 1, 1])(b); b.fill(); } }
    else { b.fillStyle = "#163f5c"; for (const [tx, h] of [[-66, 62], [-44, 84], [42, 70], [66, 92]]) { b.beginPath(); b.moveTo(x + tx - 22, y1); b.lineTo(x + tx, y1 - h); b.lineTo(x + tx + 22, y1); b.fill(); } }
  });
  // Sprossen
  const sp = (w, col) => { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(x, -216); b.lineTo(x, y1); b.moveTo(x - half, 92); b.lineTo(x + half, 92); b.moveTo(x - half, y0); b.quadraticCurveTo(x - 10, y0 - 12, x, -150); b.quadraticCurveTo(x + 10, y0 - 12, x + half, y0); b.stroke(); };
  inside(b, p, () => { sp(12, L); sp(5, "#8b7cc4"); }); b.lineWidth = 5; b.strokeStyle = L; b.beginPath(); p(b); b.stroke();
  shape(b, box(x - 112, y1 + 2, 224, 20, 5), "#a596dc", L, 5); b.fillStyle = "rgba(200,255,225,.6)"; b.fillRect(x - 106, y1 + 6, 212, 4);
}
function wolk(b, x, y, k, col) { b.fillStyle = col; b.beginPath(); for (const [dx, dy, r] of [[-44, 2, 16], [-18, -8, 24], [16, -4, 20], [44, 4, 14]]) { b.moveTo(x + dx * k + r * k, y + dy * k); b.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } b.rect(x - 44 * k, y, 88 * k, 17 * k); b.fill(); }
function saeule(b, x, d) {
  shape(b, box(x - 21, -330, 42, FT + 322, 2), linX(b, x - 21, x + 21, [[0, "#6353a6"], [0.35, "#a293dc"], [1, "#54448f"]]), L, 5);
  b.strokeStyle = "rgba(30,18,70,.4)"; b.lineWidth = 3; for (const k of [-7, 8]) { b.beginPath(); b.moveTo(x + k, -170); b.lineTo(x + k, 290); b.stroke(); }
  shape(b, box(x - 32, -196, 64, 18, 5), "#b3a5e8", L, 5); shape(b, box(x - 27, -180, 54, 12, 4), "#7f6fc0", L, 4); shape(b, box(x - 30, 294, 60, 18, 4), "#9a8bd6", L, 5); shape(b, box(x - 38, 310, 76, 26, 4), "#7f6fc0", L, 5);
}
const DREI = [[-34, 8], [0, -10], [34, 8]];
function leuchter(b, x, y) {
  for (const [w, col] of [[12, L], [6, GOLD]]) { b.lineWidth = w; b.strokeStyle = col; b.lineCap = "round"; b.beginPath(); b.moveTo(x - 34, y); b.quadraticCurveTo(x - 32, y + 30, x, y + 30); b.quadraticCurveTo(x + 32, y + 30, x + 34, y); b.moveTo(x, y - 14); b.lineTo(x, y + 46); b.stroke(); }
  shape(b, ell(x, y + 34, 13), GOLD, L, 4.5); shape(b, ell(x, y + 54, 6), GOLD, L, 4);
  for (const [dx, dy] of DREI) { shape(b, box(x + dx - 7, y + dy - 38, 14, 34, 4), "#fff3d8", L, 4); shape(b, box(x + dx - 13, y + dy - 6, 26, 9, 4), GOLD, L, 4); }
}
function kerzen(c, x, y, t, team) {
  const [a, m] = team < 0 ? ["#ff9d2e", "#fff0a0"] : [TEAM[team], "#ffffff"];
  for (const [i, [dx, dy]] of DREI.entries()) { const X = x + dx, Y = y + dy - 38, w = Math.sin(t * 5 + i * 2) * 2.4, h = (team < 0 ? 25 : 34) + Math.sin(t * 6.4 + i) * 2.5; if (!i) glow(c, x, y - 40, 84, team < 0 ? "255,200,100" : team ? "80,225,245" : "255,150,70", 0.5); for (const [k, col] of [[1, a], [0.52, m]]) shape(c, q => { q.moveTo(X, Y - h * k); q.quadraticCurveTo(X + 9 * k + w, Y - h * 0.3 * k, X + 6 * k, Y - 2); q.quadraticCurveTo(X, Y + 4, X - 6 * k, Y - 2); q.quadraticCurveTo(X - 9 * k + w, Y - h * 0.3 * k, X, Y - h * k); q.closePath(); }, col, k === 1 ? L : null, 3); }
}
function vorhang(b, d, R) {
  const x = d < 0 ? Math.min(R.x0, 0) - 10 : Math.max(R.x1, W) + 10, i = d < 0 ? 0 : W;
  const p = c => { c.moveTo(x, R.y0 - 10); c.lineTo(i - d * 250, R.y0 - 10); c.quadraticCurveTo(i - d * 230, -150, i - d * 40, -112); c.quadraticCurveTo(i + d * 8, -96, i + d * 14, -70); c.lineTo(x, -70); c.closePath(); };
  shape(b, p, lin(b, R.y0, -60, [[0, "#4d1448"], [1, "#a3306e"]]), L, 6); inside(b, p, () => { b.strokeStyle = "rgba(50,8,50,.4)"; b.lineWidth = 12; for (const k of [0, 1, 2, 3]) { b.beginPath(); b.moveTo(i - d * (200 - k * 52), R.y0 - 10); b.quadraticCurveTo(i - d * (150 - k * 46), -170, i + d * 20, -96 - k * 14); b.stroke(); } });
  b.lineWidth = 7; b.strokeStyle = GOLD; b.beginPath(); b.moveTo(i - d * 243, R.y0 - 10); b.quadraticCurveTo(i - d * 224, -157, i - d * 40, -118); b.stroke();
}
function teppich(b, R, K) {
  b.fillStyle = "#7c2f74"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); K.pitch(b, R, "#7f3178", "#762c70", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // eingewebte Rauten in Perspektive
  const ys = [334, 352, 374, 401, 434, 474, 522, 580, 650, 734];
  for (let i = 0; i < ys.length - 1; i++) for (let k = -5; k < 25; k++) { const u = (k + (i % 2) * 0.5) * W / 20, y0 = ys[i] - 2, y1 = ys[i + 1] + 2, y = (y0 + y1) / 2, q = W / 20 * 0.38; b.beginPath(); b.moveTo(at(u, y0), y0); b.lineTo(at(u + q, y), y); b.lineTo(at(u, y1), y1); b.lineTo(at(u - q, y), y); b.closePath(); b.fillStyle = "rgba(60,10,70,.17)"; b.fill(); b.fillStyle = "rgba(255,170,220,.13)"; const r = 5 + i * 1.4; b.beginPath(); b.ellipse(at(u, y), y, r, r * 0.55, 0, 0, TAU); b.fill(); }
  // Mondlicht fällt durch die Fenster
  for (const d of [-1, 1]) { const x = mx(d * 348) + 118; b.fillStyle = lin(b, 380, 640, [[0, "rgba(38,214,170,.50)"], [1, "rgba(38,200,170,.26)"]]); for (const k of [0, 1]) for (const [a, e] of [[372, 452], [464, 604]]) { const X = y => x + k * 96 + (y - 372) * 0.62, w = y => 86 + (y - 372) * 0.1; b.beginPath(); b.moveTo(X(a), a); b.lineTo(X(a) + w(a), a); b.lineTo(X(e) + w(e), e); b.lineTo(X(e), e); b.fill(); } }
  // eingewebte Krone im Mittelkreis, Ton in Ton
  b.save(); b.translate(M, 600); b.scale(1, 0.52); b.fillStyle = "rgba(255,196,224,.17)"; b.beginPath(); b.moveTo(-62, 50); b.lineTo(-84, -56); b.lineTo(-34, -6); b.lineTo(0, -84); b.lineTo(34, -6); b.lineTo(84, -56); b.lineTo(62, 50); b.closePath(); b.rect(-62, 62, 124, 20); b.fill(); for (const [x, y] of [[-84, -72], [0, -100], [84, -72]]) { b.beginPath(); b.arc(x, y, 11, 0, TAU); b.fill(); } b.restore();
  b.globalCompositeOperation = "lighter"; glow(b, M, 360, 480, "255,150,70", 0.34, 0.3); b.restore();
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(28,6,56,.55)"], [1, "rgba(28,6,56,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  K.fieldLines(b, "rgba(255,218,130,.9)", R);
  // Goldborte hinten
  b.fillStyle = "#e6a233"; b.fillRect(R.x0, FT - 2, R.x1 - R.x0, 9); b.fillStyle = "#8a4a1e"; for (let x = R.x0; x < R.x1; x += 18) b.fillRect(x, FT, 6, 5); b.strokeStyle = L; b.lineWidth = 3; b.beginPath(); b.moveTo(R.x0, FT + 8); b.lineTo(R.x1, FT + 8); b.moveTo(R.x0, FT - 3); b.lineTo(R.x1, FT - 3); b.stroke();
  K.front(b, R, "", "#2a1048", "", true);
}
/** Ritterrüstung: Helm folgt dem Ball; beim Tor klappt das Visier auf und die Maus darin staunt */
function ruestung(c, x, d, ball, t, g, calm) {
  const y = FT + 6, team = d < 0 ? 0 : 1, auf = g < JUBEL ? back(g * 4) * clamp((JUBEL - g) * 4, 0, 1) : 0, bx = ball ? ball.x : M;
  blit(c, layer("spuk-ritter" + d, -86, -190, 86, 10, b => {
    const S = linX(b, -46, 46, [[0, "#8f9ed0"], [0.4, "#e8eeff"], [1, "#7482b8"]]);
    shape(b, box(-52, -14, 104, 20, 5), "#5a3270", L, 5);
    for (const e of [-1, 1]) { shape(b, box(e * 19 - 14, -72, 28, 52, 8), S, L, 5); shape(b, box(e * 21 - 19, -26, 38, 15, 7), S, L, 5); shape(b, ell(e * 19, -50, 11, 9), "#f6f9ff", L, 4); }
    for (const e of [-1, 1]) { b.lineCap = "round"; for (const [w, col] of [[27, L], [18, "#a9b7e2"]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.moveTo(e * 42, -136); b.lineTo(e * 58, -106); b.lineTo(e * 40, -84); b.stroke(); } shape(b, ell(e * 45, -140, 20, 17), S, L, 5); }
    shape(b, q => { q.moveTo(-42, -154); q.lineTo(42, -154); q.quadraticCurveTo(48, -106, 30, -76); q.lineTo(-30, -76); q.quadraticCurveTo(-48, -106, -42, -154); q.closePath(); }, S, L, 5); shape(b, box(-34, -84, 68, 14, 5), GOLD, L, 4.5);
    shape(b, q => { q.moveTo(-17, -138); q.lineTo(17, -138); q.lineTo(17, -118); q.quadraticCurveTo(14, -104, 0, -97); q.quadraticCurveTo(-14, -104, -17, -118); q.closePath(); }, TEAM[team], L, 4); shape(b, star(0, -120, 9, 4), "#fff", null);
  }), x, y);
  c.save(); c.translate(x, y - 160 - (g < 0.5 && !calm ? Math.sin(g / 0.5 * Math.PI) * 24 : 0)); c.rotate(clamp((bx - x) / 700, -1, 1) * 0.16 + (calm ? 0 : Math.sin(t * 1.3) * 0.015));
  // Federbusch
  shape(c, q => { q.moveTo(0, -50); q.quadraticCurveTo(-d * 6, -92, -d * -34, -86 + Math.sin(t * 2) * 3); q.quadraticCurveTo(d * 62, -76, d * 58, -38 + Math.sin(t * 2) * 4); q.quadraticCurveTo(d * 38, -56, d * 12, -42); q.closePath(); }, TEAM[team], L, 4.5);
  blit(c, layer("spuk-helm", -50, -62, 50, 14, b => { shape(b, q => { q.moveTo(-36, 6); q.lineTo(-38, -20); q.quadraticCurveTo(-36, -54, 0, -56); q.quadraticCurveTo(36, -54, 38, -20); q.lineTo(36, 6); q.closePath(); }, linX(b, -38, 38, [[0, "#8f9ed0"], [0.4, "#eef2ff"], [1, "#7482b8"]]), L, 5); shape(b, box(-27, -34, 54, 32, 10), "#2a1f52", L, 4); }));
  if (auf > 0.05) { // Maus im Helm
    const k = clamp(auf, 0, 1); inside(c, box(-60, -80, 120, 77, 4), () => { for (const e of [-1, 1]) shape(c, ell(e * 17, -30 + (1 - k) * 20, 9), "#ffb3c4", L, 3.5); shape(c, ell(0, -14 + (1 - k) * 22, 20, 17), "#c9b6e8", L, 4); for (const e of [-1, 1]) { shape(c, ell(e * 8, -18 + (1 - k) * 22, 5.5, 6.5), "#fff", L, 2.5); shape(c, ell(e * 8, -18 + (1 - k) * 22, 2.6), L, null); } shape(c, ell(0, -9 + (1 - k) * 22, 4, 3), "#ff7f9f", L, 2); });
  }
  c.save(); c.translate(0, -30); c.scale(1, 1 - auf * 0.62); c.translate(0, -auf * 26); shape(c, q => { q.moveTo(-35, -8); q.lineTo(35, -8); q.lineTo(31, 24); q.quadraticCurveTo(0, 38, -31, 24); q.closePath(); }, "#c3cff2", L, 4.5); c.fillStyle = L; c.beginPath(); box(-25, 0, 50, 7, 3)(c); c.fill(); if (auf < 0.4) for (const e of [-14, -5, 5, 14]) { c.fillRect(e - 1.5, 14, 4, 10); } c.restore();
  c.restore();
}
function truhe(c, x, y, w, h, t) {
  c.fillStyle = "rgba(24,8,40,.35)"; c.beginPath(); c.ellipse(x, G + 4, w * 0.56, 10, 0, 0, TAU); c.fill();
  blit(c, layer("spuk-truhe", -w / 2 - 6, -h - 6, w / 2 + 6, 8, b => {
    shape(b, box(-w / 2, -h, w, h + 3, 8), lin(b, -h, 0, [[0, "#c9824a"], [1, "#7c3f3a"]]), INK, 5); b.fillStyle = "rgba(60,20,40,.35)"; for (const k of [0.62, 0.82]) b.fillRect(-w / 2 + 5, -h + h * k, w - 10, 3);
    shape(b, box(-w / 2, -h, w, 24, 8), "#e09a58", INK, 5); b.fillStyle = "rgba(255,240,190,.7)"; b.fillRect(-w / 2 + 9, -h + 5, w - 18, 4);
    for (const d of [-1, 1]) shape(b, box(d * (w / 2 - 25) - 9, -h, 18, h + 3, 3), GOLD, INK, 4); shape(b, box(-16, -h + 14, 32, 30, 7), GOLD, INK, 4.5); b.fillStyle = INK; b.beginPath(); b.arc(0, -h + 26, 5, 0, TAU); b.fill(); b.fillRect(-2, -h + 27, 4, 10);
  }), x, G);
}
function fledermaus(c, x, y, k, t) { const f = Math.sin(t * 7) * 9; c.save(); c.translate(x, y); c.scale(k, k); shape(c, q => { q.moveTo(0, -4); q.quadraticCurveTo(-16, -20 - f, -36, -8 - f); q.quadraticCurveTo(-28, 0, -26, 8); q.quadraticCurveTo(-12, 0, 0, 10); q.quadraticCurveTo(12, 0, 26, 8); q.quadraticCurveTo(28, 0, 36, -8 - f); q.quadraticCurveTo(16, -20 - f, 0, -4); q.closePath(); }, "#2a1c5c", null); shape(c, ell(0, 0, 12), "#3b2a7a", null); c.fillStyle = "#fff"; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 4.5, -2, 3, 0, TAU); c.fill(); } c.restore(); }
function konfetti(c, g, i) { const r = rng(17), cols = [TEAM[i], "#fff3b0", TEAM[i], "#8dffcf"]; for (let n = 0; n < 54; n++) { const B = BILD[n % 5], vx = r(-170, 170), vy = r(-250, -60), e = g - 0.6 - r(0, 0.3), a = clamp((3.3 - g) * 2, 0, 1); if (e < 0) { r(); continue; } const x = mx(B.d) + vx * e * Math.exp(-e * 0.35), y = B.y - B.h * 0.42 + vy * e + 130 * e * e, w = 12 * Math.abs(Math.cos(e * 5 + n)) + 3; r(); if (y > FT + 40 || a <= 0) continue; c.globalAlpha = a; c.fillStyle = cols[n % 4]; c.fillRect(x - w / 2, y - 5, w, 10); } c.globalAlpha = 1; }

export const szenen = {
  ruhe: { t: 2, ball: { x: 700, y: 300, vx: 0, vy: 0 } },
  ansage: { t: 3.55, ball: { x: 1120, y: 420, vx: 0, vy: 0 } },
  lauert: { t: 5.1, ball: { x: 640, y: 420, vx: 0, vy: 0 }, a: { x: 560 }, b: { x: 1230 } },
  aktion: { t: 4.75, vor: 48, lauf: true, ball: { x: 835, y: 330, vx: 240, vy: -40 }, a: { x: 640 }, b: { x: 1290 } },
  tor: { t: 2, tor: 0, vor: 70, ball: { x: 1640, y: 560, vx: 0, vy: 0 } },
  schreck: { t: 2, tor: 1, vor: 22, ball: { x: 120, y: 560, vx: 0, vy: 0 } },
  layout2: { layout: 1, t: 4.75, vor: 44, lauf: true, ball: { x: 520, y: 330, vx: 120, vy: -40 }, folge: [3, 22] },
  layout3: { layout: 2, t: 4.75, vor: 34, lauf: true, ball: { x: 610, y: 570, vx: 60, vy: 0 }, a: { x: 430 }, b: { x: 1330 } },
  "klein-ruhe": { t: 2, ball: { x: 860, y: 430, vx: 0, vy: 0 } },
  "klein-ansage": { t: 3.55, ball: { x: 1120, y: 420, vx: 0, vy: 0 } },
  "klein-aktion": { t: 4.75, vor: 48, lauf: true, ball: { x: 835, y: 330, vx: 240, vy: -40 }, a: { x: 640 }, b: { x: 1290 } },
  "klein-layout2": { layout: 1, t: 5.1, ball: { x: 860, y: 480, vx: 0, vy: 0 } },
  "klein-tor": { t: 2, tor: 1, vor: 70, ball: { x: 120, y: 560, vx: 0, vy: 0 } },
};
