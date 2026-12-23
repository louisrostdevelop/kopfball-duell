// Porzellanladen: weißes Porzellan mit Kobaltblau und Gold vor warmem Holz im Abendlicht, Ball und Akzente in Eisenrot. Grundbausteine sind Tasse, Teller, Kanne, Vase und
// die Tülle (Rüssel). Daraus entstehen Regale, Türme, Tapsi, der große Elefant, der Tellerrahmen und die Startseite.
import * as K from "../kit.js";
import { charById } from "/js/content/config.js";
const { INK, TAU, FT, G, M, W, GOAL_W, ell, shape, box, lin, linX, at, mix, clamp, smooth, eo, back, inside, streu, glow, strich, feld, aus, einmal, welt } = K;

// ---------- Farbwelt ----------
const WEI = "#fdfeff", HELL = "#dfe9fc", TON = "#b9cdf2", KOB = "#2350d0", KOBD = "#132f93", KOBH = "#7fa6f5", GOLD = "#ffc93c", GOLDD = "#d98a10", GOLDH = "#fff1ad", ORA = "#ff5a26", PINK = "#ff5c93";
const porz = (c, x0, x1) => linX(c, x0, x1, [[0, HELL], [0.2, WEI], [0.6, WEI], [1, TON]]);
const RUE = "#8db9ff", RUED = "#5d8fea";                                        // Rüssel: hellblau glasiert
let GR = null;
/** Gruppe in einem Stück aufkopieren: durchscheinend oder in eine Lichtfarbe getaucht (nur wo gemalt ist) */
function gruppe(c, alpha, ton, fn) {
  const { width: w, height: h } = c.canvas; if (!GR) GR = document.createElement("canvas"); if (GR.width !== w || GR.height !== h) { GR.width = w; GR.height = h; }
  const g = GR.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.setTransform(c.getTransform()); g.lineJoin = g.lineCap = "round"; g.save(); fn(g); g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0); if (ton) { g.globalCompositeOperation = "source-atop"; g.fillStyle = ton; g.fillRect(0, 0, w, h); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= alpha; c.drawImage(GR, 0, 0); c.restore();
}
const zug = (c, l) => l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));

// ---------- Malerei ----------
/** Blüte mit fünf Blättern */
function bluete(c, x, y, r, col = KOB, mitte = GOLD, rot = 0) {
  c.fillStyle = col; c.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i / 5 * TAU - 1.57; c.moveTo(x, y); c.ellipse(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.46, r * 0.34, a, 0, TAU); } c.fill();
  c.fillStyle = mitte; c.beginPath(); c.arc(x, y, r * 0.24, 0, TAU); c.fill();
}
const blatt = (c, x, y, l, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0); c.fill(); c.restore(); };
/** Wellenranke mit Blättern und Blüten von x0 bis x1 */
function ranke(c, x0, x1, y, h, col = KOB, n = 5, bl = true) {
  const d = (x1 - x0) / n; c.beginPath(); c.moveTo(x0, y); for (let i = 0; i < n; i++) c.quadraticCurveTo(x0 + (i + 0.5) * d, y + (i % 2 ? h : -h) * 1.3, x0 + (i + 1) * d, y); strich(c, Math.max(1, h * 0.2), col);
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * d, s = i % 2 ? 1 : -1; c.fillStyle = col; blatt(c, x - d * 0.25, y + s * h * 0.35, h * 0.9, s * 2.2); blatt(c, x + d * 0.25, y + s * h * 0.35, h * 0.9, s * 0.9); if (bl) bluete(c, x, y - s * h * 0.35, h * 0.62, col); }
}
/** Goldnaht (geflickter Riss): Zickzack durch Punkte, glanz 0..1 = Lichtpunkt */
function naht(c, l, w, glanz = -1, kontur = false) {
  c.save(); c.lineJoin = c.lineCap = "round"; const p = () => { c.beginPath(); for (const z of l) zug(c, z); };
  if (kontur) { p(); strich(c, w * 2.1, KOBD); } p(); strich(c, w * 1.35, GOLDD); p(); strich(c, w, GOLD); p(); strich(c, w * 0.32, GOLDH);
  if (glanz >= 0 && glanz <= 1) { const z = l[0], f = glanz * (z.length - 1), i = Math.min(z.length - 2, Math.floor(f)), x = mix(z[i][0], z[i + 1][0], f - i), y = mix(z[i][1], z[i + 1][1], f - i); glow(c, x, y, w * 5, "255,246,200", 0.95); funkel(c, x, y, w * 4); }
  c.restore();
}
const funkel = (c, x, y, r, col = "#fff") => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * 0.18 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
/** gemalter Vogel. zu 0..1: Flügel vor den Augen; flug: Flügelschlag */
function vogel(c, x, y, s, o = {}) {
  const { col = KOB, dir = 1, zu = 0, wipp = 0, flug, lw = 0 } = o;
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.lineJoin = c.lineCap = "round";
  const teil = (p, f) => { c.beginPath(); p(c); if (lw) { strich(c, lw * 2, lw > 2.2 ? "#fff" : INK); if (lw > 2.2) { strich(c, lw, INK); } } c.fillStyle = f; c.fill(); };
  c.save(); c.translate(-16, 4); c.rotate(wipp); for (const [a, l] of [[-0.35, 40], [0, 46], [0.35, 38]]) teil(q => { q.save(); q.rotate(Math.PI + a - 0.1); q.moveTo(0, -4); q.quadraticCurveTo(l * 0.7, -11, l, 0); q.quadraticCurveTo(l * 0.7, 9, 0, 4); q.closePath(); q.restore(); }, a ? KOBH : col); c.restore();
  teil(q => { q.ellipse(0, 4, 22, 16, -0.25, 0, TAU); q.moveTo(27, -10); q.arc(16, -10, 12.5, 0, TAU); }, col);
  c.fillStyle = WEI; c.beginPath(); c.ellipse(4, 9, 13, 8, -0.3, 0, TAU); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.moveTo(27, -14); c.lineTo(39, -9); c.lineTo(27, -6); c.fill(); if (lw) strich(c, lw * 0.6, INK);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(19, -12, 5, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(20.5, -12, 2.6, 0, TAU); c.fill();
  if (flug !== undefined) for (const d of [1, 0]) at(c, -2, -4, -1.2 - Math.sin(flug) * 0.8 - d * 0.35, 1, () => { c.fillStyle = d ? KOBD : KOBH; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(12, -20, 42, -4); c.quadraticCurveTo(18, 12, -8, 8); c.fill(); });
  else { const a = mix(0.35, -0.72, zu), l = mix(26, 31, zu); c.save(); c.translate(-4, 4); c.rotate(a + (zu ? 0 : Math.PI)); if (!zu) c.scale(1, -1); teil(q => { q.moveTo(-3, -7); q.quadraticCurveTo(l * 0.7, -14, l, -5); q.lineTo(l * 0.88, -1); q.lineTo(l * 0.96, 3); q.lineTo(l * 0.78, 5); q.quadraticCurveTo(l * 0.4, 12, -3, 7); q.closePath(); }, KOBH); if (!lw) { c.lineWidth = 2.2; c.strokeStyle = zu ? "#fff" : col; c.stroke(); } c.restore(); }
  c.restore();
}

/** gemalter Vogel von vorn: hält sich mit beiden Flügeln die Augen zu; zu < 1: ein Flügel linst */
function vogelVorn(c, x, y, s, zu = 1, kl = -1) {
  at(c, x, y, 0, s, () => {
    c.fillStyle = KOBD; for (const a of [-0.3, 0, 0.3]) blatt(c, 0, 26, 24, 1.57 + a);
    shape(c, q => { q.moveTo(0, -36); q.bezierCurveTo(30, -36, 27, -8, 27, 6); q.bezierCurveTo(27, 40, -27, 40, -27, 6); q.bezierCurveTo(-27, -8, -30, -36, 0, -36); }, KOB, null); shape(c, ell(0, 16, 16, 15), WEI, null); c.beginPath(); for (const f of [-8, 0, 8]) { c.moveTo(f - 3, 12); c.lineTo(f, 16); c.lineTo(f + 3, 12); } strich(c, 2.4, KOBH);
    c.beginPath(); c.moveTo(0, -36); c.lineTo(-5, -45); c.moveTo(1, -36); c.lineTo(5, -46); strich(c, 4, KOB); shape(c, q => { q.moveTo(-7, -7); q.lineTo(7, -7); q.lineTo(0, 5); q.closePath(); }, GOLD, KOBD, 2);
    if (zu < 0.9) { shape(c, ell(10, -15, 8), "#fff", null); c.fillStyle = INK; c.beginPath(); c.arc(9, -14, 4, 0, TAU); c.fill(); }
    if (kl >= 0) {   // klatscht: frohe Augen, Flügel treffen sich vor dem Bauch
      for (const f of [-1, 1]) { shape(c, ell(f * 11, -16, 9), "#fff", null); c.beginPath(); c.arc(f * 11, -13, 5, Math.PI * 1.1, Math.PI * 1.9); strich(c, 3.4, INK); c.save(); c.scale(f, 1); c.translate(27, 2); c.rotate(-kl * 0.75); shape(c, q => { q.moveTo(5, -4); q.quadraticCurveTo(9, 12, -4, 17); q.quadraticCurveTo(-18, 24, -26, 16); q.quadraticCurveTo(-29, 8, -20, 7); q.quadraticCurveTo(-8, 6, -4, -6); q.closePath(); }, "#a9c4fb", KOBD, 3.4); c.restore(); }
      return;
    }
    // Flügel wie Hände: von der Schulter hoch vor das Auge
    for (const f of [-1, 1]) { c.save(); c.scale(f, 1); c.translate(30, 10); c.rotate(f > 0 ? mix(-0.7, 0, zu) : 0); shape(c, q => { q.moveTo(3, 6); q.quadraticCurveTo(9, -14, -8, -27); q.quadraticCurveTo(-13, -34, -17, -30); q.quadraticCurveTo(-24, -32, -24, -25); q.quadraticCurveTo(-31, -23, -26, -17); q.quadraticCurveTo(-29, -11, -21, -12); q.quadraticCurveTo(-11, -9, -8, 3); q.closePath(); }, "#a9c4fb", KOBD, 3.4); c.beginPath(); c.moveTo(-22, -24); c.lineTo(-15, -20); c.moveTo(-24, -17); c.lineTo(-16, -15); strich(c, 2.4, KOBD); c.restore(); }
  });
}

// ---------- Geschirr: Fuß bei 0,0, nach oben negativ ----------
/** m: band, blume, punkte, ranke, voll */
function tasse(c, w, h, o = {}) {
  const { m = "blume", hs = 1, lw = 4, henkel = true, innen = "#9db8ec", tee } = o, b = w / 2, ry = w * 0.1;
  const hp = q => { q.moveTo(hs * b * 0.86, -h * 0.82); q.bezierCurveTo(hs * b * 1.75, -h * 0.95, hs * b * 1.6, -h * 0.2, hs * b * 0.66, -h * 0.32); };
  if (o.rand) { c.beginPath(); hp(c); strich(c, w * 0.1 + lw * 2 + o.rand * 2, "#fff"); shape(c, box(-b * 0.9, -h, b * 1.8, h, b * 0.4), null, "#fff", lw * 2 + o.rand * 2); shape(c, ell(0, -h, b, ry), "#fff", "#fff", lw * 2 + o.rand * 2); return; }
  if (henkel) { const p = q => { q.moveTo(hs * b * 0.86, -h * 0.82); q.bezierCurveTo(hs * b * 1.75, -h * 0.95, hs * b * 1.6, -h * 0.2, hs * b * 0.66, -h * 0.32); }; c.beginPath(); p(c); strich(c, w * 0.1 + lw * 2, INK); strich(c, w * 0.1, m === "voll" ? WEI : KOB); }
  const p = q => { q.moveTo(-b, -h); q.bezierCurveTo(-b * 1.02, -h * 0.42, -b * 0.7, -h * 0.1, -b * 0.42, 0); q.lineTo(b * 0.42, 0); q.bezierCurveTo(b * 0.7, -h * 0.1, b * 1.02, -h * 0.42, b, -h); q.ellipse(0, -h, b, ry, 0, 0, Math.PI); q.closePath(); };
  shape(c, p, m === "voll" ? linX(c, -b, b, [[0, KOB], [0.35, "#3f70ea"], [1, KOBD]]) : porz(c, -b, b), INK, lw * 2);
  inside(c, p, () => {
    c.fillStyle = m === "voll" ? linX(c, -b, b, [[0, KOB], [0.35, "#3f70ea"], [1, KOBD]]) : porz(c, -b, b); c.fillRect(-b * 1.1, -h * 1.2, w * 1.1, h * 1.2);
    if (m === "band") { c.fillStyle = KOB; c.fillRect(-b, -h * 0.66, w, h * 0.34); c.fillStyle = WEI; for (let i = -2; i < 3; i++) { c.beginPath(); c.arc(i * b * 0.42, -h * 0.49, h * 0.085, 0, TAU); c.fill(); } }
    if (m === "blume") { bluete(c, 0, -h * 0.46, h * 0.3); c.fillStyle = KOBH; for (const s of [-1, 1]) { blatt(c, s * h * 0.28, -h * 0.4, h * 0.3, s > 0 ? -0.3 : Math.PI + 0.3); } }
    if (m === "punkte" || m === "voll") { c.fillStyle = m === "voll" ? WEI : KOB; for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc((i + (j % 2) * 0.5) * b * 0.4, -h * (0.24 + j * 0.24), w * 0.035, 0, TAU); c.fill(); } }
    if (m === "ranke") ranke(c, -b, b, -h * 0.46, h * 0.24, KOB, 4);
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(-b * 0.62, -h * 0.55, w * 0.035, h * 0.24, 0.12, 0, TAU); c.fill();
  });
  shape(c, ell(0, -h, b, ry), innen, INK, lw); if (tee) inside(c, ell(0, -h, b, ry), () => { c.fillStyle = tee; c.beginPath(); c.ellipse(0, -h + ry * 0.5, b, ry, 0, 0, TAU); c.fill(); });
  c.beginPath(); c.ellipse(0, -h, b - lw * 0.7, Math.max(1, ry - lw * 0.7), 0, 0, TAU); strich(c, Math.max(1.4, lw * 0.75), GOLD);
}
/** Teller von der Seite (für Türme) */
function teller(c, w, h, o = {}) {
  const { lw = 4, col = KOB } = o, b = w / 2, ry = h * 0.34, p = q => { q.moveTo(-b, -h); q.quadraticCurveTo(-b * 0.75, -h * 0.1, -b * 0.4, 0); q.lineTo(b * 0.4, 0); q.quadraticCurveTo(b * 0.75, -h * 0.1, b, -h); q.ellipse(0, -h, b, ry, 0, 0, Math.PI); q.closePath(); };
  shape(c, p, porz(c, -b, b), INK, lw * 2); inside(c, p, () => { c.fillStyle = porz(c, -b, b); c.fillRect(-b, -h * 1.5, w, h * 2); c.fillStyle = col; for (let i = -6; i < 7; i++) { c.beginPath(); c.ellipse(i * b * 0.17, -h * 0.4, b * 0.055, h * 0.24, 0, 0, TAU); c.fill(); } });
  shape(c, ell(0, -h, b, ry), HELL, INK, lw); c.beginPath(); c.ellipse(0, -h, b - lw * 0.8, Math.max(1, ry - lw * 0.7), 0, 0, TAU); strich(c, lw * 0.75, GOLD);
}
/** Teller von vorn. mitte(c, r): Malerei im Spiegel */
function tellerVorn(c, x, y, r, o = {}) {
  const { lw = 4, n = 12, band = true, mitte, rot = 0, leise } = o;
  shape(c, ell(x, y, r), leise ? HELL : GOLD, leise ? KOB : INK, lw * 2); shape(c, ell(x, y, r * 0.955), WEI, null); if (band) { shape(c, ell(x, y, r * 0.9), KOB, null); shape(c, ell(x, y, r * 0.64), WEI, null); }
  for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, X = x + Math.cos(a) * r * 0.77, Y = y + Math.sin(a) * r * 0.77; if (i % 2) { c.fillStyle = band ? WEI : KOB; blatt(c, x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68, r * 0.19, a); } else bluete(c, X, Y, r * (n > 14 ? 0.095 : 0.12), band ? WEI : KOB, GOLD, a + 1.57); }
  shape(c, ell(x, y, r * 0.64), lin(c, y - r * 0.6, y + r * 0.6, [[0, "#e9f1ff"], [1, WEI]]), KOBD, lw * 0.6); if (mitte) inside(c, ell(x, y, r * 0.63), () => { c.save(); c.translate(x, y); mitte(c, r * 0.63); c.restore(); });
  c.beginPath(); c.arc(x, y, r * 0.63, 0, TAU); strich(c, lw * 0.6, leise ? KOBH : GOLD);
}
/** Rohr mit abnehmender Breite entlang einer Bezierkurve: Tülle und Rüssel */
function tuelle(c, P, w0, w1, o = {}) {
  const { lw = 5, rand = 0, streifen = 3, lippe = true, offen = false, farbe = WEI, dunkel = TON, ring = KOB } = o, N = 22, li = [], re = [], mi = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, r = 1 - q, b = [r * r * r, 3 * r * r * q, 3 * r * q * q, q * q * q], g = [r * r, 2 * r * q, q * q], x = P.reduce((n, v, i) => n + v[0] * b[i], 0), y = P.reduce((n, v, i) => n + v[1] * b[i], 0);
    let dx = 0, dy = 0; for (let i = 0; i < 3; i++) { dx += (P[i + 1][0] - P[i][0]) * g[i]; dy += (P[i + 1][1] - P[i][1]) * g[i]; }
    const d = Math.hypot(dx, dy) || 1, w = mix(w0, w1, Math.sqrt(q)) + (q > 0.86 ? (q - 0.86) / 0.14 * w1 * 0.42 : 0); li.push([x + dy / d * w, y - dx / d * w]); re.push([x - dy / d * w, y + dx / d * w]); mi.push([x, y, dx / d, dy / d, w]);
  }
  const a0 = Math.atan2(mi[0][3], mi[0][2]), p = q => { zug(q, li); [...re].reverse().forEach(([x, y]) => q.lineTo(x, y)); if (!offen) q.arc(mi[0][0], mi[0][1], w0, a0 + Math.PI / 2, a0 + Math.PI * 1.5); q.closePath(); };
  if (rand) { c.beginPath(); p(c); strich(c, lw * 2 + rand * 2, "#fff"); if (o.nurRand) return; }
  c.beginPath(); p(c); strich(c, lw * 2, INK); c.fillStyle = farbe; c.fill();
  inside(c, p, () => {
    c.beginPath(); zug(c, re); strich(c, w0 * 0.85, dunkel); if (farbe !== WEI) { c.beginPath(); zug(c, li.map(([x, y], i) => [mix(x, mi[i][0], 0.42), mix(y, mi[i][1], 0.42)])); strich(c, w0 * 0.2, "rgba(255,255,255,.6)"); }
    for (let i = 0; i < streifen; i++) { const u = Math.round(N * (0.3 + i * 0.2)); c.beginPath(); zug(c, [li[u], re[u]]); strich(c, w1 * 0.62, ring); }
    if (lippe) { c.beginPath(); zug(c, [li[N - 1], re[N - 1]]); strich(c, w1 * 0.85, GOLD); }
  });
  const e = mi[N]; if (lippe) { c.save(); c.translate(e[0], e[1]); c.rotate(Math.atan2(e[3], e[2])); shape(c, ell(0, 0, e[4] * 0.34, e[4]), KOBD, INK, lw * 0.9); c.restore(); }
  return { x: e[0], y: e[1], dx: e[2], dy: e[3], w: e[4] };
}
const knauf = (c, x, y, r, lw) => { shape(c, ell(x, y, r), GOLD, INK, lw * 2); shape(c, ell(x, y, r), lin(c, y - r, y + r, [[0, GOLDH], [0.45, GOLD], [1, GOLDD]]), null); };
/** Kanne; vogelZu: gemalter Vogel hält sich die Augen zu (0..1), undefined = Blüte */
function kanne(c, w, o = {}) {
  const { lw = 4, vogelZu, hs = 1, deckel = 0 } = o, b = w / 2, h = w * 0.82;
  c.save(); c.scale(hs, 1); if (o.rand) { const l = lw * 2 + o.rand * 2; shape(c, ell(0, -h * 0.5, b, h * 0.5), "#fff", "#fff", l); shape(c, ell(0, -h * 1.1, b * 0.4, h * 0.2), "#fff", "#fff", l); c.beginPath(); c.moveTo(-b * 0.7, -h * 0.78); c.bezierCurveTo(-b * 1.75, -h * 1.05, -b * 1.65, -h * 0.1, -b * 0.75, -h * 0.24); strich(c, w * 0.09 + l, "#fff"); c.beginPath(); c.moveTo(b * 0.8, -h * 0.4); c.quadraticCurveTo(b * 1.15, -h * 0.5, b * 1.5, -h * 0.9); strich(c, w * 0.15 + l, "#fff"); c.restore(); return; }
  c.beginPath(); c.moveTo(-b * 0.7, -h * 0.78); c.bezierCurveTo(-b * 1.75, -h * 1.05, -b * 1.65, -h * 0.1, -b * 0.75, -h * 0.24); strich(c, w * 0.09 + lw * 2, INK); strich(c, w * 0.09, KOB);
  tuelle(c, [[b * 0.6, -h * 0.32], [b * 1.2, -h * 0.3], [b * 1.05, -h * 0.7], [b * 1.55, -h * 0.92]], w * 0.13, w * 0.06, { lw, streifen: 0 });
  const p = q => { q.moveTo(-b * 0.5, 0); q.bezierCurveTo(-b * 1.3, -h * 0.25, -b * 1.05, -h * 0.95, -b * 0.42, -h); q.lineTo(b * 0.42, -h); q.bezierCurveTo(b * 1.05, -h * 0.95, b * 1.3, -h * 0.25, b * 0.5, 0); q.closePath(); };
  shape(c, p, porz(c, -b, b), INK, lw * 2);
  inside(c, p, () => { c.fillStyle = porz(c, -b, b); c.fillRect(-w, -h * 1.1, w * 2, h * 1.2); c.fillStyle = KOB; c.fillRect(-w, -h * 0.14, w * 2, h * 0.14); c.fillStyle = GOLD; c.fillRect(-w, -h * 0.17, w * 2, h * 0.035); c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(-b * 0.62, -h * 0.62, w * 0.035, h * 0.16, 0.25, 0, TAU); c.fill(); });
  if (vogelZu === undefined) { bluete(c, 0, -h * 0.54, w * 0.2); c.fillStyle = KOBH; blatt(c, w * 0.18, -h * 0.5, w * 0.17, -0.3); blatt(c, -w * 0.18, -h * 0.5, w * 0.17, Math.PI + 0.3); }
  else vogelVorn(c, 0, -h * 0.54, w * 0.0085, vogelZu, o.klatsch);
  c.save(); c.translate(0, -h - deckel); c.rotate(deckel * 0.012); const d = q => { q.moveTo(-b * 0.5, 2); q.quadraticCurveTo(-b * 0.4, -h * 0.2, 0, -h * 0.2); q.quadraticCurveTo(b * 0.4, -h * 0.2, b * 0.5, 2); q.closePath(); }; knauf(c, 0, -h * 0.27, w * 0.07, lw); shape(c, d, KOB, INK, lw * 1.6); c.beginPath(); c.moveTo(-b * 0.47, 0); c.lineTo(b * 0.47, 0); strich(c, lw * 0.8, GOLD); c.restore();
  c.restore();
}
/** Vase, Höhe h; typ 0 bauchig, 1 schlank, 2 blau */
function vase(c, h, typ = 0, lw = 4) {
  const b = h * [0.36, 0.24, 0.31][typ], n = h * 0.12, p = q => { q.moveTo(-b * 0.55, 0); q.bezierCurveTo(-b * 1.1, -h * 0.25, -b * 1.35, -h * 0.68, -n, -h * 0.8); q.lineTo(-n * 1.6, -h); q.lineTo(n * 1.6, -h); q.lineTo(n, -h * 0.8); q.bezierCurveTo(b * 1.35, -h * 0.68, b * 1.1, -h * 0.25, b * 0.55, 0); q.closePath(); };
  const f = typ === 2 ? linX(c, -b, b, [[0, KOB], [0.35, "#3f70ea"], [1, KOBD]]) : porz(c, -b, b); shape(c, p, f, INK, lw * 2);
  inside(c, p, () => { c.fillStyle = f; c.fillRect(-h, -h, 2 * h, h); const q = typ === 2 ? WEI : KOB; if (typ === 1) { c.fillStyle = KOB; for (let i = 0; i < 4; i++) c.fillRect(-b * 1.3, -h * (0.14 + i * 0.16), b * 2.6, h * 0.06); } else bluete(c, 0, -h * 0.4, h * 0.17, q); c.fillStyle = q; if (!typ || typ === 2) { c.fillRect(-h, -h * 0.13, 2 * h, h * 0.045); blatt(c, b * 0.3, -h * 0.55, h * 0.16, -0.7); blatt(c, -b * 0.3, -h * 0.55, h * 0.16, Math.PI + 0.7); } c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.ellipse(-b * 0.55, -h * 0.48, h * 0.025, h * 0.12, 0.2, 0, TAU); c.fill(); });
  c.beginPath(); c.moveTo(-n * 1.55, -h); c.lineTo(n * 1.55, -h); strich(c, lw * 3, INK); strich(c, lw * 1.4, GOLD);
}
/** Turm aus Teilen; knick(i): Drehung nach Teil i. Gibt die Spitze zurück. Teile: [Art, Breite, Höhe, Muster, Seite] */
function turm(c, x, y, rot, teile, knick, lw = 4) {
  let a = rot; teile.forEach(([k, w, h, m, hs = 1], i) => {
    if (c) at(c, x, y, a, 1, () => { if (k === "t") teller(c, w, h, { lw, col: m || KOB }); else if (k === "k") kanne(c, w, { lw, hs, vogelZu: m }); else if (k === "v") vase(c, h, m || 0, lw); else tasse(c, w, h, { m, hs, lw }); });
    const s = k === "k" ? w * 0.98 : k === "t" ? h * 0.8 : h * 0.97; x += Math.sin(a) * s; y -= Math.cos(a) * s; a += knick(i);
  }); return { x, y, a };
}
const dampf = (c, x, y, s, t, a = 0.75, n = 3) => { for (let i = 0; i < n; i++) { const q = (t * 0.7 + i / n) % 1; c.fillStyle = `rgba(255,255,255,${a * (1 - q)})`; c.beginPath(); c.arc(x + Math.sin(q * 6 + i * 2) * s * 0.35, y - q * s * 2.4, s * (0.28 + q * 0.5), 0, TAU); c.fill(); } };

// ---------- Tapsi (Kopf) ----------
/** Deckel mit goldenem Knauf; rand: nur der weiße Stickerrand (hinter dem Kopf) */
function deckel(c, x, y, r, dir, lw, o, rand) {
  const m = o.mood || "", t = o.t || 0, hub = m === "happy" ? 0.3 + Math.abs(Math.sin(t * 7)) * 0.07 : m === "angry" ? 0.05 + Math.abs(Math.sin(t * 16)) * 0.06 : 0;
  at(c, x - dir * r * 0.03, y - r * (0.7 + hub), m === "sad" ? -dir * 0.2 : m === "happy" ? dir * 0.16 : 0, 1, () => {
    const kn = q => q.arc(0, -r * 0.6, r * 0.17, 0, TAU), d = q => { q.moveTo(-r * 0.74, 0); q.bezierCurveTo(-r * 0.66, -r * 0.36, -r * 0.34, -r * 0.48, 0, -r * 0.48); q.bezierCurveTo(r * 0.34, -r * 0.48, r * 0.66, -r * 0.36, r * 0.74, 0); q.quadraticCurveTo(0, r * 0.2, -r * 0.74, 0); q.closePath(); };
    if (rand) { shape(c, q => { kn(q); q.closePath(); d(q); }, "#fff", "#fff", lw * 4.4); return; }
    knauf(c, 0, -r * 0.6, r * 0.17, lw); shape(c, d, lin(c, -r * 0.5, r * 0.1, [[0, "#4a78ee"], [0.6, KOB], [1, KOBD]]), INK, lw * 1.8);
    inside(c, d, () => { c.fillStyle = WEI; for (let i = -3; i < 4; i++) { c.save(); c.translate(i * r * 0.2, -r * 0.16 + Math.abs(i) * r * 0.012); c.beginPath(); c.ellipse(0, 0, r * 0.05, r * 0.1, i * 0.18, 0, TAU); c.fill(); c.restore(); } c.beginPath(); c.moveTo(-r * 0.72, -r * 0.03); c.quadraticCurveTo(0, r * 0.15, r * 0.72, -r * 0.03); strich(c, lw * 1.1, GOLD); });
    c.beginPath(); d(c); strich(c, lw * 0.9, INK);
  });
}
/** Rüssel als hellblaue Tülle: setzt neben dem Mund an und ragt seitlich frei über den Kopf hinaus */
function ruessel(c, x, y, r, dir, lw, o, nurRand) {
  const m = o.mood || "", b = Math.sin((o.t || 0) * 3) * 0.04, z = (u, v) => [x + dir * u * r, y + v * r];
  const [p1, p2, p3] = m === "happy" ? [[0.46, 1.06], [1.62, 1.1], [1.7, -0.02 + b]] : m === "sad" ? [[0.5, 0.75], [1.3, 0.55], [1.42, 1.12 + b]] : m === "angry" ? [[0.5, 0.95], [1.3, 0.75], [2.0, 0.3 + b]] : [[0.46, 1.04], [1.36, 1.14], [1.48, 0.38 + b]];
  return tuelle(c, [z(0.34, 0.4), z(...p1), z(...p2), z(...p3)], r * 0.18, r * 0.15, { lw, rand: nurRand ? lw * 1.2 : 0, nurRand, streifen: 3, farbe: RUE, dunkel: RUED });
}
const tapsi = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0, wip = Math.sin(t * (m === "happy" ? 9 : 2.4)) * (m === "happy" ? 0.12 : 0.035);
    for (const s of [-1, 1]) {
      const [ex, ey, rx, ry, ro] = m === "happy" ? [1.1, -0.34, 0.66, 0.78, 0.05 + wip] : m === "sad" ? [1.08, 0.4, 0.5, 0.82, 0.32 + wip] : m === "angry" ? [1.16, -0.54, 0.6, 0.84, 0.62 + wip] : [1.02, -0.36, 0.59, 0.75, 0.12 + wip];
      at(c, x + s * ex * r, y + ey * r, (m === "sad" ? -s : s) * ro, 1, () => {
        shape(c, ell(0, 0, rx * r, ry * r), null, "#fff", lw * 4.4); for (const [d, f] of [[0, INK], [0.9, GOLD], [2.1, KOBD], [2.5, KOB]]) shape(c, ell(0, 0, rx * r - d * lw, ry * r - d * lw), f, null);
        inside(c, ell(0, 0, rx * r - 2.5 * lw, ry * r - 2.5 * lw), () => { shape(c, ell(0, -ry * r * 0.42, rx * r * 0.92, ry * r * 0.72), "#3f70ea", null); }); c.save(); c.scale(rx / ry, 1); bluete(c, s * r * 0.2, 0, r * 0.36, WEI); c.restore();
      });
    }
    if (m === "happy") dampf(c, x + r * 0.42, y - r * 1.0, r * 0.24, t, 0.95);
    deckel(c, x, y, r, dir, lw, o, true); ruessel(c, x, y, r, dir, lw, o, true);
  },
  face: {
    eye: "std", eyeGap: 1.28, eyeY: -0.02, eyeS: 1.12, brow: "std", browCol: () => KOBD, blushCol: "#6f9bf5",
    under(c, ch, x, y, r, dir, lw, o) {
      K.headClip(c, x, y, r, lw); c.fillStyle = KOB; c.fillRect(x - r, y + r * 0.74, 2 * r, r * 0.4); c.fillStyle = GOLD; c.fillRect(x - r, y + r * 0.69, 2 * r, r * 0.07);
      c.beginPath(); c.ellipse(x - r * 0.62, y - r * 0.28, r * 0.07, r * 0.24, 0.45, 0, TAU); c.fillStyle = "#fff"; c.fill();
      c.restore();
    },
    mouth(c, ch, x, y, r, dir, lw, o, P) { K.mouthStd(c, x - dir * r * 0.2, y + r * 0.42, r, dir, lw, P.mood, P.mood === "happy" ? 0.95 : 0.76); },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0;
    // geflickter Riss: klein immer, nach einem Treffer groß
    K.headClip(c, x, y, r, lw); const S = -dir, R = m === "sad" ? [[[S * 0.2, -1], [S * 0.34, -0.72], [S * 0.18, -0.6], [S * 0.42, -0.4], [S * 0.66, -0.34], [S * 0.6, -0.1], [S * 1, 0.06]], [[S * 0.42, -0.4], [S * 0.38, -0.2]], [[S * 0.34, -0.72], [S * 0.62, -0.72]]] : [[[S * 0.76, -0.62], [S * 0.6, -0.44], [S * 0.78, -0.3], [S * 0.68, -0.1], [S * 0.8, 0.02]]];
    naht(c, R.map(z => z.map(([a, q]) => [x + a * r, y + q * r])), lw * 0.75, m === "sad" ? (t * 0.7) % 1.4 : -1); c.restore(); deckel(c, x, y, r, dir, lw, o);
    // Rüssel als Tülle
    const e = ruessel(c, x, y, r, dir, lw, o);
    if (m === "angry") for (let i = 0; i < 4; i++) { const q = (t * 2.2 + i / 4) % 1; shape(c, ell(e.x + e.dx * r * (0.2 + q * 0.75), e.y + e.dy * r * (0.2 + q * 0.75) + Math.sin(i * 3) * r * 0.05, r * (0.1 + q * 0.17)), `rgba(255,255,255,${1 - q * 0.6})`, q < 0.7 ? INK : null, lw * 0.6); }
    if (m === "sad") for (let i = 0; i < 2; i++) { const q = (t * 0.9 + i * 0.5) % 1, X = e.x, Y = e.y + r * (0.16 + q * 0.42), k = r * 0.17 * (1 - q * 0.3); shape(c, z => { z.moveTo(X, Y - k * 1.7); z.quadraticCurveTo(X + k * 1.4, Y + k * 0.6, X, Y + k); z.quadraticCurveTo(X - k * 1.4, Y + k * 0.6, X, Y - k * 1.7); }, GOLD, INK, lw * 0.6); }
  },
};

// ---------- Der große Elefant (Füße bei 0,0, schaut nach +x, etwa 250 hoch) ----------
/** o: t, gang (Phase), auge auf|zu|froh, kopf (Drehung), rohr [p2,p3] Rüsselform, ohr 0..1 Klatschen, decke, stemm */
function elefant(c, o = {}) {
  const { t = 0, gang = 0, augen = "auf", kopf = 0, rohr = [[95, 40], [150, 10]], ohr = 0, lw = 6, spitz = 1, dampfN = 0, backen = 0 } = o;
  const bein = (x, ph, hinten) => { const h = Math.max(0, Math.sin(gang + ph)) * 20 * spitz, d = Math.cos(gang + ph) * 13 * spitz; const p = q => { q.moveTo(x - 27, -92); q.quadraticCurveTo(x - 25 + d * 0.5, -40, x - 15 + d, -16 - h); q.lineTo(x - 13 + d, -h); q.quadraticCurveTo(x + 6 + d, 5 - h, x + 24 + d, -h); q.lineTo(x + 19 + d, -18 - h); q.quadraticCurveTo(x + 26 + d * 0.5, -46, x + 28, -92); }; shape(c, p, hinten ? TON : lin(c, -96, -50, [[0, "#e4ecfd"], [1, WEI]]), INK, lw); inside(c, p, () => { c.fillStyle = hinten ? "#5f86dc" : KOB; c.fillRect(x - 40, -40 - h, 90, 13); c.fillStyle = GOLD; c.fillRect(x - 40, -13 - h, 90, 20); }); };
  bein(-52, 2.6, true); bein(66, 0.4, true);
  // Schwanz als Henkel
  c.beginPath(); c.moveTo(-108, -168); c.bezierCurveTo(-178, -196, -172, -92, -104, -104); strich(c, 14 + lw * 2, INK); strich(c, 14, KOB);
  const p = q => { q.moveTo(-122, -128); q.bezierCurveTo(-126, -214, -50, -232, 4, -226); q.bezierCurveTo(70, -226, 122, -200, 118, -128); q.bezierCurveTo(112, -62, 60, -52, 0, -52); q.bezierCurveTo(-60, -52, -116, -62, -122, -128); q.closePath(); };
  shape(c, p, lin(c, -230, -50, [[0, WEI], [0.55, "#f3f7ff"], [1, "#a9c1ef"]]), INK, lw * 1.2);
  inside(c, p, () => {
    c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(-92, -164, 9, 28, 0.6, 0, TAU); c.fill(); ranke(c, -120, 120, -76, 15, KOB, 7);
    const d = q => { q.moveTo(-72, -236); q.lineTo(-62, -146); q.quadraticCurveTo(-12, -114, 40, -146); q.lineTo(46, -236); q.closePath(); }; shape(c, d, lin(c, -230, -120, [[0, "#ff7a3a"], [1, "#ee4a1c"]]), INK, lw * 0.8); inside(c, d, () => { c.beginPath(); c.moveTo(-62, -153); c.quadraticCurveTo(-12, -121, 40, -153); strich(c, 11, GOLD); bluete(c, -12, -178, 28, WEI); });
    naht(c, [[[-122, -120], [-98, -126], [-90, -108], [-74, -114], [-68, -96]]], 5);
  });
  bein(-76, 0, false); bein(38, 3.1, false);
  // Kopf
  at(c, 98, -184, kopf, 1, () => {
    const kl = 1 - 0.62 * ohr;
    const oh = (x, y, s, k) => at(c, x, y, s, 1, () => { c.scale(k, 1); shape(c, ell(-34, 0, 62, 66), GOLD, INK, lw * 1.6); shape(c, ell(-34, 0, 57, 61), GOLD, null); shape(c, ell(-34, 0, 51, 55), KOBD, null); inside(c, ell(-34, 0, 51, 55), () => shape(c, ell(-36, -14, 50, 54), "#3465e2", null)); bluete(c, -34, 0, 34, WEI); });
    at(c, 34, -14, 0.1, 1, () => { c.scale(-1, 1); oh(14, -30, -0.3, 0.55 * kl + 0.1); });
    knauf(c, 6, -84, 12, lw * 0.6); shape(c, q => { q.moveTo(-34, -58); q.quadraticCurveTo(-26, -80, 6, -80); q.quadraticCurveTo(38, -80, 46, -56); q.closePath(); }, KOB, INK, lw * 0.9);
    shape(c, ell(8, -8, 66, 60), lin(c, -70, 54, [[0, WEI], [0.6, "#f3f7ff"], [1, TON]]), INK, lw * 1.2); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(14, -52, 22, 6, 0, 0, TAU); c.fill();
    c.globalAlpha = 0.5; c.fillStyle = "#6f9bf5"; c.beginPath(); c.arc(20, 12, 10, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.beginPath(); c.arc(34, 22, 18, 0.9, 2.5); strich(c, lw, INK);
    if (backen) { shape(c, ell(20, 20, 20 + backen * 22, 16 + backen * 20), "#ffc2d0", INK, lw); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(8, 6, 11 * backen, 5 * backen, -0.4, 0, TAU); c.fill(); }
    const e = tuelle(c, [[60, 18], [84, 44], rohr[0], rohr[1]], o.dick || 23, 15, { lw: lw * 0.6, streifen: o.ringe || 3, farbe: RUE, dunkel: RUED });
    for (const [ex, k] of [[22, 1], [52, 0.85]]) {
      if (augen === "auf") K.auge(c, ex, -20, 14 * k, 0.35); else { c.beginPath(); if (augen === "froh") c.arc(ex, -13, 12 * k, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(ex - 11 * k, -29); c.lineTo(ex + 8 * k, -19); c.lineTo(ex - 11 * k, -10); } strich(c, lw, INK); }
      c.beginPath(); if (augen === "zu") { c.moveTo(ex - 13 * k, -44); c.lineTo(ex + 11 * k, -36); } else { c.moveTo(ex - 11 * k, -41 - (augen === "auf" ? 4 : 0)); c.lineTo(ex + 10 * k, -44); } strich(c, lw * 0.9, KOBD);
    }
    oh(-24, 2, -0.12 + ohr * 0.2, kl);
    if (dampfN) for (const rand of [1, 0]) for (let i = 0; i < dampfN; i++) { const q = (t * 0.9 + i / dampfN) % 1; shape(c, ell(e.x + 4 - q * 34 + Math.sin(q * 6 + i) * 9, e.y - 18 - q * 104, (12 + q * 17) * (1 - smooth((q - 0.8) / 0.2))), "#fff", rand ? INK : null, 10); } if (o.anRohr) o.anRohr(e);
  });
}
/** pinke Feder, Kiel bei 0,0: die einzige pinke Sache im Laden */
function feder(c, s, rot) { at(c, 0, 0, rot, s, () => {
  const p = q => { q.moveTo(0, 0); q.bezierCurveTo(-26, -8, -46, -34, -40, -58); q.lineTo(-28, -56); q.bezierCurveTo(-44, -84, -34, -128, 14, -158); q.bezierCurveTo(42, -122, 48, -82, 36, -62); q.lineTo(42, -58); q.bezierCurveTo(40, -30, 24, -8, 0, 0); q.closePath(); };
  c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -10); strich(c, 24, "#fff"); shape(c, p, null, "#fff", 24); c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -10); strich(c, 13, INK); strich(c, 5, WEI); shape(c, p, INK, INK, 12); shape(c, p, linX(c, -40, 42, [[0, "#ff9cc0"], [0.5, PINK], [1, "#d92b6c"]]), null);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -70, 12, -138); strich(c, 6, WEI); c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(0, -24 - i * 22); c.lineTo(24, -44 - i * 22); c.moveTo(0, -24 - i * 22); c.lineTo(-24, -42 - i * 22); } strich(c, 3.5, "rgba(255,255,255,.6)"); }); }
/** weißer Handschuh mit gestrecktem Finger nach oben; zange: spitze Finger */
function hand(c, x, y, rot, s, zange) { at(c, x, y, rot, s, () => { const p = q => { q.roundRect(-13, -14, 26, 28, 11); }; if (zange) { for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 8, -8); c.quadraticCurveTo(f * 14, -22, f * 4, -31); strich(c, 17, INK); strich(c, 9, WEI); } } else { c.beginPath(); c.moveTo(3, -8); c.lineTo(3, -34); strich(c, 20, INK); strich(c, 11, WEI); } shape(c, p, WEI, INK, 5); c.beginPath(); c.moveTo(-11, 13); c.lineTo(11, 13); strich(c, 13, INK); strich(c, 6, GOLD); }); }
const zuckerdose = (c, s, lw = 5) => at(c, 0, 0, 0, s, () => { tasse(c, 56, 34, { m: "voll", lw: lw * 0.7, henkel: false }); for (const f of [-1, 1]) { c.beginPath(); c.arc(f * 30, -20, 8, 0, TAU); strich(c, 11, INK); strich(c, 5, GOLD); } knauf(c, 0, -56, 7, lw * 0.6); shape(c, q => { q.moveTo(-28, -34); q.quadraticCurveTo(-20, -52, 0, -52); q.quadraticCurveTo(20, -52, 28, -34); q.closePath(); }, WEI, INK, lw); });

// ---------- Arena ----------
const TX = 450, TY = 158;                                                       // Drehteller: Abstand von der Mitte, Höhe
/** Drehteller auf biegsamem Stab. neig: Neigung, dreh: Drehwinkel */
function drehteller(c, x0, x, y, neig, dreh, o = {}) {
  const fy = 452, rx = 172, ry = 50;
  K.schatten(c, x0, 70, 0.22, fy + 4); shape(c, q => { q.moveTo(x0 - 58, fy + 6); q.quadraticCurveTo(x0 - 20, fy - 6, x0 - 13, fy - 40); q.lineTo(x0 + 13, fy - 40); q.quadraticCurveTo(x0 + 20, fy - 6, x0 + 58, fy + 6); q.quadraticCurveTo(x0, fy + 22, x0 - 58, fy + 6); q.closePath(); }, lin(c, fy - 40, fy + 14, [[0, GOLDH], [0.5, GOLD], [1, GOLDD]]), INK, 6);
  const st = q => { q.moveTo(x0, fy - 30); q.bezierCurveTo(x0 - (x - x0) * 0.9, fy - 130, x + Math.sin(neig) * -60, y + 130, x, y + 34); };
  c.beginPath(); st(c); strich(c, 23, INK); strich(c, 13, GOLD); c.save(); c.translate(-3, 0); c.beginPath(); st(c); strich(c, 4, GOLDH); c.restore();
  at(c, x, y, neig, 1, () => {
    const u = q => { q.moveTo(-rx, 0); q.quadraticCurveTo(-rx * 0.72, 62, -44, 72); q.lineTo(44, 72); q.quadraticCurveTo(rx * 0.72, 62, rx, 0); q.closePath(); };
    shape(c, u, "#8fabe6", INK, 12); inside(c, u, () => { c.fillStyle = linX(c, -rx, rx, [[0, "#c3d4f6"], [0.4, "#dbe6fc"], [1, "#7d9bdd"]]); c.fillRect(-rx, 0, 2 * rx, 80); ranke(c, -rx, rx, 58, 9, KOB, 9, false); });
    shape(c, ell(0, 0, rx, ry), GOLD, INK, 12); shape(c, ell(0, 0, rx, ry), GOLD, null); shape(c, ell(0, 0, rx - 11, ry - 5), WEI, null); shape(c, ell(0, 0, rx - 20, ry - 9), KOB, null); shape(c, ell(0, 0, rx - 66, ry - 23), WEI, null);
    for (let i = 0; i < 12; i++) { const a = dreh + i / 12 * TAU, X = Math.cos(a) * (rx - 43), Y = Math.sin(a) * (ry - 16); c.save(); c.translate(X, Y); c.scale(1, 0.36); if (i % 2) { c.fillStyle = WEI; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); } else bluete(c, 0, 0, 24, WEI, GOLD, a); c.restore(); }
    c.save(); c.scale(1, 0.27); bluete(c, 0, 0, 74, KOB, GOLD, dreh); c.restore();
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(-rx * 0.42, -ry * 0.5, 44, 6, -0.2, 0, TAU); c.fill();
    if (o.auf) o.auf(rx, ry);
  });
}
const wrap = q => ((q + 2.2) % 3 + 3) % 3 - 2.2;                                 // Ablauf je 3 s: -2.2..0 kreisen, 0..0.55 Flug, 0.55..0.8 Rückpraller
const LANDE = M + 40, LY = G - 2;                                                // Landestelle
const lageTeller = t => { const q = wrap(t - 2), kipp = q < 0 ? smooth((q + 1.5) / 1.5) : 1 - smooth(q / 0.4); return { l: { x: M - TX + 6 + kipp * 26, y: TY - 26 + kipp * 6, neig: 0.03 + kipp * 0.4, dreh: t * 2.6 }, r: { x: M + TX + 6, y: TY + 4, neig: Math.sin(t * 1.2) * 0.012, dreh: -t * 0.5 } }; };
const aufTeller = (p, a) => { const X = Math.cos(a) * 172, Y = Math.sin(a) * 42 - 24; return { x: p.x + X * Math.cos(p.neig) - Y * Math.sin(p.neig), y: p.y + X * Math.sin(p.neig) + Y * Math.cos(p.neig) }; };
/** Flugbahn von der Tellerkante bis genau in die Landestelle */
const BAHN0 = aufTeller(lageTeller(2).l, 0), bahn = k => [[BAHN0.x, BAHN0.x + 170, LANDE], [BAHN0.y, BAHN0.y + 78, LY]].map(([a, b, d]) => (1 - k) ** 2 * a + 2 * k * (1 - k) * b + k * k * d);
/** Ballort: kreist am Goldrand, rollt bei t = 2 über die Kante, fliegt, springt zurück */
const ballOrt = t => {
  const q = wrap(t - 2), p = lageTeller(t).l; if (q <= 0) return aufTeller(p, q * 5);
  if (q < 0.55) { const [x, y] = bahn(q / 0.55); return { x, y }; }
  const k = (q - 0.55) / 0.25, z = aufTeller(lageTeller(2 - 2.2).l, -11); return { x: mix(LANDE, z.x, k), y: mix(LY - 27, z.y, k) - Math.sin(k * Math.PI) * 120 };
};

const HOLZ = "#a85a2c", HOLZD = "#6d3220", HOLZH = "#e09a55", ROT = "#d9303a", ROTD = "#8f1730";
const FL = M - 304, KANNEN = [[M + 408, 22, 1], [M + 762, 322, 1], [M - 772, 262, -1]];   // Kannen mit Vogel: zwei im Regal, eine auf der Fensterbank
/** Holzregal rechts: wenig Ware, ohne Kontur, im Dunst */
function regal(b, x0, x1) {
  b.fillStyle = lin(b, -270, FT, [[0, "#5a2a26"], [0.6, "#7d3f2a"], [1, "#94502f"]]); b.fillRect(x0, -290, x1 - x0, FT + 290);
  b.strokeStyle = "rgba(60,20,24,.35)"; b.lineWidth = 4; b.beginPath(); for (let x = x0 + 62; x < x1; x += 74) { b.moveTo(x, -290); b.lineTo(x, FT); } b.stroke();
  const f = 0.35, still = [
    [M + 420, -128, () => vase(b, 104, 0, f)], [M + 640, -128, () => vase(b, 92, 2, f)], [M + 730, -128, () => vase(b, 74, 1, f)],
    [M + 660, 22, () => tellerVorn(b, 0, -52, 52, { lw: f, n: 8, mitte: (c, r) => bluete(c, 0, 0, r * 0.8) })],
    [M + 400, 322, () => turm(b, 0, 0, 0, [["t", 90, 16], ["t", 90, 16], ["t", 84, 16], ["c", 60, 42, "blume", 1]], () => 0, f)], [M + 560, 322, () => vase(b, 112, 2, f)],
  ];
  for (const [x, y, fn] of still) at(b, x, y, 0, 1, () => { b.fillStyle = "rgba(50,14,20,.4)"; b.beginPath(); b.ellipse(6, -2, 48, 7, 0, 0, TAU); b.fill(); fn(); });
  b.fillStyle = "rgba(74,64,150,.42)"; b.fillRect(x0, -290, x1 - x0, FT + 290);   // Dunst in Blauton
  // warmes Licht aus dem Fenster fällt schräg über das Regal
  b.save(); b.beginPath(); b.rect(x0, -290, x1 - x0, FT + 290); b.clip(); b.fillStyle = linX(b, x0, x1, [[0, "rgba(255,190,96,.42)"], [0.7, "rgba(255,170,80,.08)"], [1, "rgba(255,170,80,0)"]]); b.beginPath(); b.moveTo(x0, -200); b.lineTo(x1, -40); b.lineTo(x1, 330); b.lineTo(x0, 330); b.fill(); b.restore();
  for (const y of [-128, 22, 176]) { b.fillStyle = "rgba(40,10,24,.38)"; b.fillRect(x0, y + 14, x1 - x0, 20); shape(b, box(x0 - 4, y, x1 - x0 + 8, 17, 3), lin(b, y, y + 17, [[0, "#f0b36c"], [0.4, HOLZH], [1, HOLZ]]), "#3b1622", 4); }
}
/** Schaufenster links: Abendsonne über der Gasse, das Licht für den ganzen Laden */
function fenster(b, x0, x1) {
  const y0 = -290, y1 = 262; b.save(); b.beginPath(); b.rect(x0, y0, x1 - x0, y1 - y0); b.clip();
  b.fillStyle = lin(b, y0, y1, [[0, "#ff9a5a"], [0.45, "#ffc56b"], [0.8, "#ffe6a0"], [1, "#fff0c0"]]); b.fillRect(x0, y0, x1 - x0, y1 - y0);
  const sx = M - 640, sy = 6; b.fillStyle = "rgba(255,255,230,.2)"; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.1; b.beginPath(); b.moveTo(sx, sy); b.lineTo(sx + Math.cos(a) * 900, sy + Math.sin(a) * 900); b.lineTo(sx + Math.cos(a + 0.24) * 900, sy + Math.sin(a + 0.24) * 900); b.fill(); }
  glow(b, sx, sy, 330, "255,250,215", 1); b.fillStyle = "#fffbe2"; b.beginPath(); b.arc(sx, sy, 74, 0, TAU); b.fill();
  // Dächer der Gasse in zwei Ebenen
  const dach = (col, l) => { b.fillStyle = col; for (const [x, w, h, d, kam] of l) { b.beginPath(); b.moveTo(M + x - w / 2, y1); b.lineTo(M + x - w / 2, y1 - h); b.lineTo(M + x, y1 - h - d); b.lineTo(M + x + w / 2, y1 - h); b.lineTo(M + x + w / 2, y1); b.fill(); if (kam) b.fillRect(M + x + w * 0.2, y1 - h - d, 22, d); } };
  dach("#f5a765", [[-900, 200, 130, 70, 1], [-730, 150, 170, 80], [-560, 170, 120, 90, 1], [-390, 190, 160, 70]]); dach("#d9785a", [[-960, 190, 90, 60], [-790, 170, 70, 80, 1], [-620, 190, 54, 60], [-450, 180, 84, 80, 1], [-300, 150, 60, 60]]);
  b.fillStyle = "#ffe9a8"; for (const [x, y] of [[-800, 212], [-770, 212], [-470, 200], [-440, 200], [-630, 226]]) b.fillRect(M + x, y, 14, 20);
  b.restore();
  // Sprossen, Fensterbank, Täfelung
  for (const x of [M - 648]) shape(b, box(x - 9, y0, 18, y1 - y0, 2), linX(b, x - 9, x + 9, [[0, HOLZH], [1, HOLZ]]), "#3b1622", 4); shape(b, box(x0 - 4, -122, x1 - x0 + 8, 16, 2), lin(b, -122, -106, [[0, HOLZH], [1, HOLZ]]), "#3b1622", 4);
  b.fillStyle = lin(b, y1, FT, [[0, HOLZ], [1, HOLZD]]); b.fillRect(x0, y1, x1 - x0, FT - y1); shape(b, box(x0 - 4, y1 - 2, x1 - x0 + 8, 20, 3), lin(b, y1, y1 + 18, [[0, "#ffd08a"], [0.4, HOLZH], [1, HOLZ]]), "#3b1622", 4);
}
/** roter Vorhang, gerafft; f: -1 fällt nach links, 1 nach rechts */
function vorhang(b, x, br, f) {
  const p = q => { q.moveTo(x, -300); q.lineTo(x + f * br, -300); q.bezierCurveTo(x + f * br, -120, x + f * br * 0.9, 20, x + f * br * 0.36, 96); q.bezierCurveTo(x + f * br * 0.62, 150, x + f * br * 0.6, 220, x + f * br * 0.56, FT - 4); q.lineTo(x, FT - 4); q.closePath(); };
  shape(b, p, linX(b, x, x + f * br, [[0, ROTD], [0.6, ROT], [1, "#ff6a55"]]), "#3b1622", 6);
  inside(b, p, () => { for (const k of [0.2, 0.44, 0.7]) { b.beginPath(); b.moveTo(x + f * br * k, -300); b.bezierCurveTo(x + f * br * k, -100, x + f * br * k * 0.8, 30, x + f * br * k * 0.4, 96); b.quadraticCurveTo(x + f * br * k * 0.6, 200, x + f * br * k * 0.6, FT); strich(b, 9, "rgba(90,8,36,.38)"); } });
  b.beginPath(); b.moveTo(x - f * 4, 90); b.quadraticCurveTo(x + f * br * 0.2, 112, x + f * br * 0.42, 92); strich(b, 20, "#3b1622"); strich(b, 11, GOLD);
}
function landschaft(c, r) {                                                      // blaue Malerei im Riesenteller
  c.fillStyle = lin(c, -r, r, [[0, "#c9dbfc"], [0.55, "#f4f8ff"], [1, "#dce8ff"]]); c.fillRect(-r, -r, 2 * r, 2 * r); shape(c, ell(r * 0.36, -r * 0.42, r * 0.17), GOLDH, GOLD, 4);
  c.fillStyle = "#fff"; for (const [x, y, s] of [[-0.5, -0.5, 1], [0.05, -0.68, 0.7]]) { c.beginPath(); c.ellipse(x * r, y * r, r * 0.24 * s, r * 0.06 * s, 0, 0, TAU); c.ellipse(x * r + 8, (y - 0.06) * r, r * 0.12 * s, r * 0.07 * s, 0, 0, TAU); c.fill(); }
  const hu = (col, l) => { c.beginPath(); c.moveTo(-r * 1.1, r); l.forEach(([x, y, x2, y2], i) => (i ? c.quadraticCurveTo(x * r, y * r, x2 * r, y2 * r) : c.lineTo(x * r, y * r))); c.lineTo(r * 1.1, r); c.closePath(); c.fillStyle = col; c.fill(); };
  hu("#a9c4f7", [[-1.1, 0.0], [-0.72, -0.5, -0.36, -0.02], [-0.1, -0.36, 0.2, -0.02], [0.62, -0.42, 1.1, 0.06]]); hu(KOBH, [[-1.1, 0.24], [-0.6, -0.2, -0.04, 0.2], [0.5, -0.16, 1.1, 0.2]]);
  hu("#e6efff", [[-1.1, 0.34], [0, 0.2, 1.1, 0.34]]); c.beginPath(); for (const [x, y, l] of [[-0.3, 0.4, 0.3], [0.2, 0.46, 0.34], [-0.1, 0.54, 0.2], [0.5, 0.38, 0.16]]) { c.moveTo(x * r, y * r); c.lineTo((x + l) * r, y * r); } strich(c, 4, KOBH);
  hu("#3f6fe6", [[-1.1, 0.3], [-0.72, 0.16, -0.4, 0.5], [-0.1, 0.82, 0.3, 0.76], [0.66, 0.4, 1.1, 0.34]]); hu(KOB, [[-1.1, 0.56], [-0.5, 0.52, 0, 0.86], [0.5, 0.86, 1.1, 0.56]]);
  // Mühle ohne Eile und Bäume
  at(c, r * 0.58, r * 0.42, 0, r / 150, () => { shape(c, q => { q.moveTo(-15, 0); q.lineTo(-10, -44); q.lineTo(10, -44); q.lineTo(15, 0); q.closePath(); }, WEI, KOBD, 4); shape(c, q => { q.moveTo(-14, -42); q.lineTo(0, -60); q.lineTo(14, -42); q.closePath(); }, KOB, KOBD, 4); c.fillStyle = KOBD; c.fillRect(-4, -16, 8, 16); });
  for (const [x, y, s] of [[-0.72, 0.28, 1], [-0.58, 0.32, 0.8], [-0.84, 0.34, 0.7]]) { c.fillStyle = KOBD; c.fillRect(x * r - 2, y * r, 5, r * 0.1); c.beginPath(); c.ellipse(x * r, y * r - r * 0.12 * s, r * 0.075 * s, r * 0.19 * s, 0, 0, TAU); c.fill(); }
}
const PR = 172, PY = 70;                                                         // Riesenteller
const arena = {
  farben: undefined,
  bg(b, R) {
    b.lineJoin = b.lineCap = "round"; const w = R.x1 - R.x0, XL = Math.min(R.x0, -20), XR = Math.max(R.x1, W + 20);
    // Nische in tiefem Kobalt: ruhiger Grund für Ball und Riesenteller
    b.fillStyle = lin(b, R.y0, FT, [[0, "#101f66"], [0.55, "#1d3f9f"], [1, "#2c58bd"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    for (let i = -3; i < 4; i++) for (let j = 0; j < 7; j++) { b.globalAlpha = 0.07; bluete(b, M + (i + (j % 2) * 0.5) * 92, -240 + j * 84, 20, WEI, WEI); } b.globalAlpha = 1; glow(b, M - 150, PY - 60, 420, "255,205,130", 0.38);
    fenster(b, XL, FL); regal(b, M + 304, XR);
    for (const s of [-1, 1]) { const x = M + s * 304; shape(b, box(x - 19, -300, 38, FT + 296, 4), linX(b, x - 19, x + 19, [[0, "#ffc981"], [0.4, HOLZH], [1, HOLZ]]), "#3b1622", 5); shape(b, box(x - 28, FT - 40, 56, 40, 6), HOLZ, "#3b1622", 5); }
    vorhang(b, FL - 19, 128, -1); if (XL > -400) vorhang(b, -30, 150, 1);
    // Ständer und Riesenteller
    for (const s of [-1, 1]) { b.beginPath(); b.moveTo(M + s * 60, FT - 4); b.quadraticCurveTo(M + s * 132, FT - 10, M + s * 136, FT - 108); strich(b, 19, "#3b1622"); strich(b, 11, "#b9703c"); } shape(b, box(M - 120, FT - 20, 240, 22, 8), HOLZH, "#3b1622", 5);
    b.fillStyle = "rgba(8,14,60,.35)"; b.beginPath(); b.arc(M + 18, PY + 12, PR + 4, 0, TAU); b.fill();
    gruppe(b, 1, "rgba(38,74,176,.46)", g => tellerVorn(g, M, PY, PR, { lw: 2, n: 20, mitte: landschaft, leise: true }));
    inside(b, ell(M, PY, PR), () => { b.globalAlpha = 0.75; naht(b, [[[212, -74], [176, -84], [168, -58], [138, -66], [124, -40]], [[176, -84], [166, -112], [178, -132]]].map(l => l.map(([u, v]) => [M + u * PR / 208, PY + v * PR / 208])), 3.4); b.globalAlpha = 1; b.fillStyle = linX(b, M - PR, M + PR, [[0, "rgba(255,206,120,.3)"], [0.5, "rgba(255,206,120,0)"], [0.6, "rgba(16,30,110,0)"], [1, "rgba(16,30,110,.34)"]]); b.fillRect(M - PR, PY - PR, 2 * PR, 2 * PR); });
    // Hocker mit dem Ehrenplatz
    const hx = M + 216; shape(b, q => { q.moveTo(hx - 40, FT + 14); q.lineTo(hx - 29, FT - 62); q.lineTo(hx + 29, FT - 62); q.lineTo(hx + 40, FT + 14); q.closePath(); }, ROTD, "#3b1622", 5); shape(b, box(hx - 50, FT - 76, 100, 18, 7), HOLZH, "#3b1622", 5);
    // Boden: ruhige kobaltblaue Fliesen in Perspektive
    K.boden(b, R, "#3a66c6", "#3a66c6", null, "#152f7a"); b.lineJoin = "miter"; b.fillStyle = lin(b, FT, G, [[0, "#2f58b6"], [0.5, "#3c69c9"], [1, "#4674d2"]]); b.fillRect(R.x0, FT, w, R.y1 - FT); const VY = G - (G - FT) / 0.18, k0 = 1 / 0.82, zy = z => 1 / (k0 - z * 0.0235), fl = 118;
    b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); const P = (x, k) => [M + (x - M) * k, VY + (G - VY) * k], X = q => M + q * fl;
    for (let z = 0; z < 15; z++) for (let i = -11; i < 11; i++) { if ((i + z) & 1) continue; const a = zy(z), e = zy(z + 1); b.beginPath(); zug(b, [P(X(i), a), P(X(i + 1), a), P(X(i + 1), e), P(X(i), e)]); b.closePath(); b.fillStyle = "rgba(16,38,120,.13)"; b.fill(); }
    // Sonnenlicht vom Schaufenster liegt in zwei Bahnen auf den Fliesen
    b.save(); b.globalCompositeOperation = "screen"; for (const [u, v] of [[-660, -440], [-390, -170]]) { b.beginPath(); zug(b, [[M + u, FT], [M + v, FT], [M + v + 400, R.y1], [M + u + 360, R.y1]]); b.closePath(); b.fillStyle = lin(b, FT, R.y1, [[0, "rgba(255,176,96,.5)"], [0.7, "rgba(255,170,96,.26)"], [1, "rgba(255,170,96,.06)"]]); b.fill(); } b.restore();
    b.fillStyle = linX(b, R.x0, R.x1, [[0, "rgba(255,190,110,.12)"], [0.5, "rgba(255,190,110,0)"], [1, "rgba(14,22,90,.24)"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
    b.save(); b.translate(M, FT + 16); b.scale(1, 0.4); glow(b, 0, 0, 230, "225,235,255", 0.3); b.restore();
    b.fillStyle = lin(b, FT, FT + 46, [[0, "rgba(12,20,84,.42)"], [1, "rgba(12,20,84,0)"]]); b.fillRect(R.x0, FT, w, 46); b.fillStyle = lin(b, G + 8, R.y1, [[0, "rgba(15,34,110,0)"], [1, "rgba(15,34,110,.55)"]]); b.fillRect(R.x0, G + 8, w, R.y1 - G - 8); b.restore();
    // zwei Fliesen erinnern sich an harte Treffer: Risse, mit Gold gefüllt
    b.lineJoin = "round"; for (const [x, y, s] of [[M + 610, 520, 1], [M - 330, 668, -0.9]]) at(b, x, y, 0, 1, () => { b.scale(s, 0.5); naht(b, [[[-62, 10], [-30, -8], [0, 6], [34, -12], [66, 4]], [[0, 6], [10, 40], [34, 54]], [[-30, -8], [-38, -40]], [[34, -12], [40, -46]]], 5); });
    K.fieldLines(b, "rgba(255,255,255,.78)", R);
    shape(b, box(R.x0 - 10, FT - 9, w + 20, 13, 2), lin(b, FT - 9, FT + 4, [[0, "#ffd08a"], [1, HOLZ]]), "#3b1622", 4);
    // geflickte Tasse unter der Glasglocke
    at(b, hx, FT - 77, 0, 1, () => {
      glow(b, 0, -46, 120, "255,226,140", 0.85); at(b, -5, -6, 0, 1, () => { tasse(b, 62, 54, { m: "band", lw: 3.4 }); inside(b, box(-31, -52, 62, 52, 4), () => naht(b, [[[-24, -54], [-12, -38], [-18, -24], [2, -16], [8, 0]], [[-12, -38], [8, -42], [16, -56]], [[2, -16], [26, -24]]], 5)); });
      const gl = q => { q.moveTo(-46, 0); q.lineTo(-46, -62); q.bezierCurveTo(-46, -122, 46, -122, 46, -62); q.lineTo(46, 0); q.closePath(); }; shape(b, gl, "rgba(210,232,255,.2)", INK, 6); shape(b, gl, null, "#eaf4ff", 3); b.beginPath(); b.moveTo(-35, -20); b.lineTo(-35, -60); b.quadraticCurveTo(-34, -82, -20, -92); strich(b, 6, "rgba(255,255,255,.95)"); knauf(b, 0, -114, 8, 3);
    });
    // Schild am Regal
    at(b, M + 716, -14, 0.03, 1, () => { b.beginPath(); b.moveTo(-60, 38); b.lineTo(-60, 74); b.moveTo(60, 38); b.lineTo(60, 74); strich(b, 10, INK); strich(b, 4, GOLD); shape(b, box(-96, 66, 192, 92, 14), "#fff6df", INK, 7); b.lineWidth = 4; b.strokeStyle = ROT; b.beginPath(); box(-87, 75, 174, 74, 9)(b); b.stroke(); b.fillStyle = ROTD; b.font = "34px 'Lilita One'"; b.textAlign = "center"; b.fillText("BITTE NICHT", 0, 108, 156); b.fillText("NIESEN", 0, 141); });
  },
  mid(c, s) {
    const t = s.t;
    // die gemalten Vögel leben im Riesenteller, gedämpft wie die ganze Wand
    gruppe(c, 1, "rgba(38,74,176,.46)", g => {
      inside(g, ell(M, PY, PR * 0.62), () => { for (let i = 0; i < 2; i++) { const q = (t * 0.07 + i * 0.42 + 0.2) % 1, x = M - 140 + q * 280, y = PY - 42 - i * 22 + Math.sin(q * 9 + i) * 10; vogel(g, x, y, [0.52, 0.42][i], { flug: t * 8 + i * 2, col: KOB }); } });
      at(g, M + PR * 0.63 * 0.58, PY + PR * 0.63 * 0.42 - 32, t * 0.5, 0.7, () => { for (let i = 0; i < 4; i++) at(g, 0, 0, i * TAU / 4, 1, () => { shape(g, box(-5, -40, 10, 36, 2), "#fff", KOBD, 3); }); });
    });
    // drei Kannen: die Vögel darauf halten sich die Augen zu, linsen bei knappen Bällen und klatschen, wenn nach dem Nieser alles heil ist
    const heil = SZ && SZ.t > LANDET && SZ.t < SZ.dur - 0.04, knapp = 1 - smooth((Math.abs(wrap(t - 2) - 0.1) - 0.5) / 0.15);
    gruppe(c, 1, "rgba(96,84,168,.3)", g => KANNEN.forEach(([x, y, hs], i) => { const li = Math.max(i !== 1 ? knapp : 0, smooth((Math.sin(t * 0.8 + i * 1.9 + 2) - 0.8) / 0.1)); at(g, x, y, Math.sin(t * 9 + i) * 0.012, 1, () => kanne(g, 112, { lw: 2.2, hs, vogelZu: 1 - li, klatsch: heil ? 0.5 + 0.5 * Math.sin(t * 17 + i) : undefined, deckel: 3 + Math.abs(Math.sin(t * 7 + i)) * 4 })); }));
    // Staub tanzt im Sonnenlicht
    for (let i = 0; i < 12; i++) { const [a, b] = streu(i + 2), y = 300 - ((b * 480 + t * 9) % 480); c.fillStyle = `rgba(255,246,205,${0.25 + 0.35 * Math.abs(Math.sin(t * 0.9 + i))})`; c.beginPath(); c.arc(M - 700 + a * 760 + Math.sin(t * 0.5 + i) * 12, y, 2 + i % 3, 0, TAU); c.fill(); }
  },
};
function hintenA(c, s) {
  const t = s.t, p = lageTeller(t), q = wrap(t - 2); c.fillStyle = "rgba(40,14,50,.2)"; for (const z of [p.l, p.r]) { c.beginPath(); c.ellipse(z.x + 16, z.y + 40, 178, 62, z.neig, 0, TAU); c.fill(); }
  // Landestelle: weicher Schatten des Balls mit heller Kante, wird beim Anflug dunkler
  const da = clamp(1 - Math.abs(q) / 1.4, 0, 1); if (da > 0) { c.save(); c.translate(LANDE, LY); c.scale(1, 0.24); glow(c, 0, 0, 96, "8,14,64", 0.95 * da); glow(c, 0, 0, 60, "8,14,64", 0.8 * da); c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.restore(); strich(c, 5, `rgba(255,255,255,${0.92 * da})`); }
  drehteller(c, M + TX, p.r.x, p.r.y, p.r.neig, p.r.dreh);
  drehteller(c, M - TX, p.l.x, p.l.y, p.l.neig, p.l.dreh, { auf() {
    if (q > 0.25) return; const a = Math.min(q, 0) * 5, za = 1 - clamp(q / 0.25, 0, 1), N = 24, li = [], re = [];   // satte Rollspur auf dem Tellerrand
    for (let k = 0; k <= N; k++) { const u = k / N, z = a - (1 - u) * 2.3, W2 = 2 + 19 * u, X = Math.cos(z), Y = Math.sin(z); li.push([X * (160 + W2), Y * (40 + W2 * 0.55) - 16]); re.push([X * (160 - W2), Y * (40 - W2 * 0.55) - 16]); }
    const f = z => { zug(z, li); [...re].reverse().forEach(([x, y]) => z.lineTo(x, y)); z.closePath(); }; c.save(); c.globalAlpha *= za; shape(c, f, null, "#fff", 17); shape(c, f, null, INK, 9); shape(c, f, ORA, null); c.restore();
  } });
  // dünne gepunktete Flugbahn, vom Ball bis genau in die Landestelle
  const qf = clamp(q / 0.55, 0, 1); if (da > 0 && q < 0.55) for (let i = 1; i < 14; i++) { const k = i / 13; if (k < qf + 0.05 || k < 0.1) continue; const [x, y] = bahn(k), r = mix(6.5, 8.5, k); c.globalAlpha = da; shape(c, ell(x, y, r), "#fff", INK, 6); shape(c, ell(x, y, r), "#fff", null); c.globalAlpha = 1; }
}
function vornA(c, s) {
  // kurze Kippstriche unter der hängenden Kante
  const t = s.t, p = lageTeller(t).l, q = wrap(t - 2); if (q < -0.5 || q > 0.2) return;
  at(c, p.x, p.y, p.neig, 1, () => { for (const [r, l] of [[1.13, 0.3], [1.24, 0.2]]) for (const [w, col] of [[13, INK], [6, WEI]]) { c.beginPath(); c.ellipse(0, 26, 172 * r, 92 * r, 0, 0.42 - l, 0.42 + l); strich(c, w, col); } });
}

// ---------- Super: Wackelturm ----------
const WT = [["c", 108, 76, "blume", -1], ["t", 139, 27], ["t", 132, 27], ["k", 103, 0, undefined, -1], ["t", 125, 24], ["c", 103, 68, "voll", 1], ["t", 121, 24], ["c", 96, 63, "band", -1], ["c", 90, 61, "ranke", 1], ["t", 116, 24], ["k", 92, 0, 1, 1], ["t", 112, 22], ["c", 85, 59, "voll", -1], ["c", 81, 56, "blume", 1], ["t", 105, 22], ["c", 76, 54, "punkte", -1], ["t", 101, 22], ["c", 72, 51, "band", 1], ["t", 112, 22]], WX = M + 60;
const wackelturm = (c, t) => turm(c, WX, G - 2, 0.02, WT, i => 0.028 + i * 0.0062 + Math.sin(t * 4) * 0.002, 5);
const superbild = {
  zeit: 1, arena: "weltarena", chars: ["idee", "nala"],
  lage: t => { const e = wackelturm(null, t); return { p: [{ x: M - 170, dir: 1, mood: "happy" }, { x: M + 370, dir: -1, mood: "sad" }], b: { x: e.x + Math.sin(e.a) * 26 + 14, y: e.y - Math.cos(e.a) * 26, a: 0.4, vx: 0, vy: 0 } }; },
  hinten(c, s) {
    const t = s.t; K.schatten(c, WX, 90, 0.3); wackelturm(c, t);
    c.beginPath(); for (const f of [-1, 1]) for (const d of [0, 1]) { const x = WX + f * (84 + d * 20); c.moveTo(x, G - 62 + d * 8); c.quadraticCurveTo(x + f * 12, G - 34, x, G - 6 - d * 8); } strich(c, 14, INK); strich(c, 7, GOLD);
    const [bx, by] = [s.b.x, s.b.y], z = [W - 80, 520]; for (let i = 1; i < 8; i++) { const q = i / 8; shape(c, ell(mix(bx, z[0], q) + 20 * Math.sin(q * 3), mix(by, z[1], q * q), 9), i % 2 ? GOLD : WEI, INK, 5); }
  },
  vorn() {},
};

// ---------- Schuh ----------
const TASS = c => { c.beginPath(); c.moveTo(-0.92, -0.98); c.bezierCurveTo(-1.0, -0.3, -0.9, 0.2, -0.5, 0.42); c.lineTo(1.05, 0.42); c.bezierCurveTo(1.72, 0.3, 1.78, -0.3, 1.22, -0.42); c.bezierCurveTo(0.85, -0.5, 0.66, -0.62, 0.62, -0.98); c.ellipse(-0.15, -0.98, 0.77, 0.16, 0, 0, Math.PI); c.closePath(); };
const HENK = c => { c.beginPath(); c.moveTo(-0.86, -0.72); c.bezierCurveTo(-1.55, -0.92, -1.52, 0.12, -0.78, -0.04); };
const UNTER = c => { c.beginPath(); c.moveTo(-1.34, 0.2); c.quadraticCurveTo(-1.0, 0.82, -0.5, 0.88); c.lineTo(1.2, 0.88); c.quadraticCurveTo(1.8, 0.82, 2.1, 0.2); c.quadraticCurveTo(0.4, 0.44, -1.34, 0.2); c.closePath(); };
/** sitzt tief und flach unter dem Kinn, damit Mund und Rüssel frei bleiben */
const tief = (c, p) => { c.save(); c.translate(0.05, 0.46); c.scale(0.94, 0.84); p(c); c.restore(); };
const schuh = {
  outline: s => [() => tief(s.c, HENK), () => tief(s.c, TASS), () => tief(s.c, UNTER)],
  draw(s, t, lw) { s.c.save(); s.c.translate(0.05, 0.46); s.c.scale(0.94, 0.84); schuh.malen(s, t, lw); s.c.restore(); },
  malen(s, t, lw) {
    const c = s.c, T = t || 0, sw = Math.sin(T * 6) * 0.07, strichL = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    HENK(c); strichL(0.2 + lw * 2, INK); strichL(0.2, KOB);
    // Teewelle über dem Rand
    c.beginPath(); c.moveTo(-0.84, -0.9); c.lineTo(-0.84, -1.08); c.quadraticCurveTo(-0.55, -1.34 - sw, -0.24, -1.2); c.quadraticCurveTo(0.06, -1.14 + sw, 0.2, -1.4 + sw); c.quadraticCurveTo(0.45, -1.66 + sw, 0.86, -1.42); c.quadraticCurveTo(0.5, -1.42, 0.55, -0.9); c.closePath(); strichL(lw * 1.7, INK); c.fillStyle = GOLD; c.fill();
    c.beginPath(); c.arc(1.05, -1.18 + sw, 0.12, 0, TAU); strichL(lw, INK); c.fillStyle = GOLD; c.fill();
    TASS(c); c.fillStyle = linX(c, -0.9, 1.7, [[0, "#ff8a45"], [0.35, "#ff6a2a"], [0.75, ORA], [1, "#cf3512"]]); c.fill();
    c.save(); TASS(c); c.clip(); c.fillStyle = "rgba(140,20,20,.35)"; c.beginPath(); c.ellipse(0.5, 0.5, 1.4, 0.24, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-0.72, 0.1); c.bezierCurveTo(-0.6, -0.3, -0.05, -0.1, 0.08, -0.02); c.bezierCurveTo(0, 0.16, 0.5, 0.2, 0.75, -0.08); c.bezierCurveTo(0.95, -0.28, 1.3, -0.24, 1.42, 0.02); strichL(0.085, WEI);
    bluete(c, -0.26, -0.34, 0.36, WEI); bluete(c, 0.92, 0.06, 0.26, WEI); c.fillStyle = "#ffd9b8"; blatt(c, 0.12, -0.02, 0.34, 0.9); blatt(c, 0.5, 0.1, 0.32, -1.2); blatt(c, -0.6, -0.16, 0.3, -1.9); blatt(c, 1.24, -0.18, 0.26, 0.2); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(1.3, -0.22, 0.17, 0.055, 0.5, 0, TAU); c.fill(); c.restore();
    c.beginPath(); c.ellipse(-0.15, -0.87, 0.76, 0.15, 0, 0.08, Math.PI - 0.08); strichL(0.12, GOLD); TASS(c); strichL(lw, INK);
    UNTER(c); c.fillStyle = WEI; c.fill(); c.save(); UNTER(c); c.clip(); c.fillStyle = KOB; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-0.95 + i * 0.34, 0.68, 0.085, 0.09, 0, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(-1.34, 0.34); c.quadraticCurveTo(0.4, 0.58, 2.1, 0.34); strichL(0.13, GOLD); c.restore(); UNTER(c); strichL(lw, INK);
  },
};

// ---------- Ball: Eisenrot glasiert wie altes Kaufmannsporzellan, wenige blaue Felder, Goldnähte ----------
const ball = {
  shade: 0.45,
  trail(c, pts, r) { const l = pts.filter(p => p.age < 0.4 && p.k > 0.01); c.lineCap = "round"; for (const [z, col] of [[1.75, "#fff"], [1.45, INK], [1.2, ORA]]) for (let i = 0; i < l.length - 1; i++) { c.beginPath(); c.moveTo(l[i].x, l[i].y); c.lineTo(l[i + 1].x, l[i + 1].y); c.lineWidth = Math.max(0.5, r * z * (1 - l[i].age / 0.4)); c.strokeStyle = col; c.stroke(); } },
  draw(c, r, s) {
    c.fillStyle = ORA; c.fillRect(-r, -r, 2 * r, 2 * r); c.save(); c.rotate(s.a || 0); c.lineJoin = c.lineCap = "round"; const f = r > 34;
    const pol = (k, a) => [Math.cos(a) * r * k, Math.sin(a) * r * k], F = -1.57;
    // Goldnaht: die Felder sind geflickte Risse
    const N = []; for (let i = 0; i < 5; i++) { const a = F + i / 5 * TAU; N.push([pol(0.4, a), pol(0.52, a + 0.09), pol(0.6, a - 0.07), pol(0.72, a)], [pol(0.72, a), pol(0.78, a + 0.22), pol(0.76, a + 0.34), pol(0.86, a + 0.44)], [pol(0.72, a), pol(0.76, a - 0.2), pol(0.8, a - 0.3), pol(0.86, a - 0.44)]); }
    for (const l of N) { c.beginPath(); zug(c, l); strich(c, r * (f ? 0.13 : 0.1), "#a32812"); } if (f) naht(c, N, r * 0.06);
    const feld5 = l => { c.beginPath(); zug(c, l); c.closePath(); strich(c, r * (f ? 0.17 : 0.13), GOLD); c.fillStyle = KOBD; c.fill(); };
    feld5([0, 1, 2, 3, 4].map(i => pol(0.4, F + i / 5 * TAU))); bluete(c, 0, 0, r * 0.31, WEI, GOLD);
    for (let i = 0; i < 5; i++) { const a = F + 0.628 + i / 5 * TAU; feld5([[0.82, 0], [0.92, 0.24], [1.2, 0.2], [1.2, -0.2], [0.92, -0.24]].map(([k, d]) => pol(k, a + d))); }
    if (f) { c.fillStyle = "#ffd9a8"; for (let i = 0; i < 5; i++) { const a = F + 0.628 + i / 5 * TAU, [x, y] = pol(0.6, a); for (const d of [-0.9, 0, 0.9]) blatt(c, x - Math.cos(a) * r * 0.06, y - Math.sin(a) * r * 0.06, r * 0.15, a + d); } }
    c.restore();
    // dicke dunkle Außenlinie innen am weißen Rand
    c.beginPath(); c.arc(0, 0, r * 0.98, 0, TAU); strich(c, r * 0.13, INK);
  },
};

// ---------- Rahmen: Tellerrand ----------
function rahmen(c, f, x, y, r, t, lw, layer) {
  if (layer === "back") {
    const R = r * 1.74; c.save(); c.translate(x, y); const wel = q => { for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, k = R * (0.955 + 0.03 * Math.cos(a * 16)); q.lineTo(Math.cos(a) * k, Math.sin(a) * k); } q.closePath(); }; shape(c, wel, null, "#fff", lw * 4); shape(c, wel, GOLD, INK, lw * 1.8);
    shape(c, ell(0, 0, R * 0.9), KOB, GOLDD, lw * 0.5); shape(c, ell(0, 0, r * 1.06), lin(c, -r, r, [[0, "#ff8a4a"], [1, ROT]]), GOLD, lw * 1.3);
    // Ranke im Kreis
    const m = R * 0.785; c.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, k = m + Math.sin(a * 8) * r * 0.075; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } strich(c, lw * 0.7, KOBH);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.196, s = i % 2 ? 1 : -1; if (i % 2) bluete(c, Math.cos(a) * m, Math.sin(a) * m, r * 0.19, WEI, GOLD, a); else { c.fillStyle = "#cfe0ff"; blatt(c, Math.cos(a) * (m + s * r * 0.02), Math.sin(a) * (m + s * r * 0.02), r * 0.2, a + 0.9); blatt(c, Math.cos(a) * m, Math.sin(a) * m, r * 0.2, a - 2.2); } }
    c.restore(); return;
  }
  // Goldriss links unten, glänzt langsam auf
  const p = (a, k) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]; naht(c, [[p(1.98, 1.56), p(2.1, 1.44), p(2.0, 1.34), p(2.16, 1.24), p(2.1, 1.08)], [p(2.1, 1.44), p(2.26, 1.48), p(2.34, 1.38), p(2.48, 1.5)], [p(2.0, 1.34), p(1.86, 1.28), p(1.8, 1.16)]], lw * 1.3, (t * 0.45) % 1.5, true);
  vogel(c, x + r * 0.98, y - r * 1.2, r / 60, { dir: -1, wipp: Math.sin(t * 5) * 0.25, lw: 2.4 });
}

// ---------- Toranimation ----------
let SZ = null;
const NIES = 0.88, LANDET = 1.17;                                                // Zeitpunkte: Nieser, alles gelandet
const STAPEL = [["c", 88, 36, "blume", 1], ["c", 80, 34, "voll", -1], ["c", 84, 36, "band", 1], ["c", 74, 34, "ranke", -1], ["c", 78, 35, "punkte", 1], ["c", 70, 33, "voll", -1]], KA = 78, ST = 0.72;
const stapelH = [0, 1, 2, 3, 4, 5, 6].map(i => STAPEL.slice(0, i).reduce((n, q) => n + q[2] * ST, 0));
/** Nieswolke, 0,0 = Rüsselöffnung, +x = Blasrichtung: schmaler Strahl, der in runde Ballen zerfällt. w: Öffnung, L: Länge */
function nieswolke(c, w, L, n, al) {
  const B = [[0.34, 0, 32], [0.52, -26, 48], [0.55, 26, 46], [0.76, -58, 66], [0.79, 34, 64], [1.04, -14, 80]].map(([u, v, r]) => [L * u, v * (0.6 + 0.4 * n), r * (0.55 + 0.5 * n)]);
  const p = q => { q.moveTo(5, -w); q.quadraticCurveTo(L * 0.2, -w - 2, L * 0.55, -44); q.lineTo(L * 0.9, -40); q.lineTo(L * 0.9, 40); q.lineTo(L * 0.55, 44); q.quadraticCurveTo(L * 0.2, w + 2, 5, w); q.closePath(); for (const [x, y, r] of B) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } };
  gruppe(c, 0.9 * al, null, g => {
    shape(g, p, "#fff", "rgba(255,255,255,.5)", 17); shape(g, p, "#7fb0f6", "#7fb0f6", 11); shape(g, p, linX(g, 0, L * 1.1, [[0, "#ffffff"], [0.55, "#ffffff"], [1, "#dcecff"]]), null);
    inside(g, p, () => {
      for (const [x, y, r] of B) { g.beginPath(); g.arc(x, y, r * 0.96, 0.15, 1.7); strich(g, 10, "rgba(110,165,245,.62)"); g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.4, r * 0.34, r * 0.18, -0.4, 0, TAU); g.fillStyle = "#fff"; g.fill(); }
      g.beginPath(); for (const v of [-0.55, 0, 0.55]) { g.moveTo(18, v * w); g.lineTo(L * (0.34 - Math.abs(v) * 0.1), v * w * 2.4); } strich(g, 5, "rgba(125,175,245,.8)");
    });
  });
  // Tröpfchen fliegen dem Strahl voraus
  c.save(); c.globalAlpha *= al; for (let i = 0; i < 11; i++) { const [a, b] = streu(i + 3), x = L * (0.3 + a * 0.98), y = (b < 0.5 ? -1 : 1) * (46 + 90 * a + 40 * b), r = 6 + (i % 3) * 3; at(c, x, y, Math.atan2(y, x), 1, () => shape(c, q => { q.moveTo(-r * 2.1, 0); q.quadraticCurveTo(-r * 0.4, -r, r * 0.5, -r * 0.9); q.arc(r * 0.4, 0, r * 0.9, -1.57, 1.57); q.quadraticCurveTo(-r * 0.4, r, -r * 2.1, 0); q.closePath(); }, "#eaf5ff", "#4d86e0", 4)); } c.restore();
}
/** Schütze: Kopf und Schuh selbst gezeichnet, weil er reitet */
function schuetze(c, s, x, y, r, rot, mood) { at(c, x, y, rot, 1, () => { K.drawHead(c, s.ch, 0, 0, r, { dir: 1, mood, look: 0.5, t: s.t }); K.drawWornShoe(c, "weltschuh", r * 0.12, r * 1.02, r * 0.4, 1, s.col, 0, s.t); }); }
const linie0 = s => (s.dir > 0 ? GOAL_W : W - GOAL_W), feldX = (s, i) => (s.pos[i] - linie0(s)) * s.dir / s.gr;
const tor = {
  name: "Bloß nicht niesen", satz: "Eine Feder kitzelt den Elefanten. Hatschi, und alle Tassen landen beim Gegner.", momente: [0.6, 1.035, 1.3], probe: { pos: [400, 960] },
  szene: {
    dur: K.ENDE, still: 1.3, hoch: 375, react: { opp: ["stocksteif", 0], me: ["reitet", 0] },
    reaktionen: {
      reitet: () => ({ sc: 0.001, dy: 6000, feet: true }),
      stocksteif: (p, r) => { const t = SZ ? SZ.t : 0, da = t > LANDET - 0.04, wind = t > NIES + 0.03 && !da; return { mood: da ? "" : "sad", dir: da ? -1 : p.dir, rot: wind ? -(SZ.dir > 0 ? -1 : 1) * 0.2 : 0, face: da || wind ? c => {
        const f = p.x - r * 0.14, hk = charById(p.ch).skin; c.lineJoin = c.lineCap = "round"; c.fillStyle = hk; c.beginPath(); c.ellipse(f, p.y + r * 0.44, r * 0.36, r * 0.22, 0, 0, TAU); c.fill();
        for (const s of [-1, 1]) { shape(c, ell(f + s * r * 0.29, p.y - r * 0.06, r * 0.25, r * 0.29), "#fff", INK, r * 0.07); c.fillStyle = INK; c.beginPath(); c.arc(f + s * r * 0.27, p.y - r * (da ? 0.21 : 0.06), r * 0.105, 0, TAU); c.fill(); }
        if (wind) { shape(c, ell(f, p.y + r * 0.46, r * 0.2, r * 0.24), "#5a1826", INK, r * 0.06); return; }
        // hält die Luft an: große Augen nach oben, dicke Backen
        for (const s of [-1, 1]) { shape(c, ell(f + s * r * 0.43, p.y + r * 0.42, r * 0.23, r * 0.2), K.shade(hk, 0.12), INK, r * 0.05); c.fillStyle = "rgba(255,120,140,.45)"; c.beginPath(); c.arc(f + s * r * 0.45, p.y + r * 0.42, r * 0.12, 0, TAU); c.fill(); }
        shape(c, ell(f, p.y + r * 0.46, r * 0.09, r * 0.07), "#5a1826", INK, r * 0.06);
      } : null }; },
    },
    start(s) { SZ = s; },
    back(c, s, a) {
      SZ = s; const t = s.t, e = aus(s, 0.16), XG = Math.max(700, feldX(s, 1 - s.i)), XS = feldX(s, s.i), XT = XG - 215;
      const rein = smooth(t / 0.38), kitzel = smooth((t - 0.5) / 0.08), ha = smooth((t - 0.56) / 0.26) * (1 - smooth((t - NIES) / 0.03)), nies = smooth((t - NIES) / 0.03) * (1 - smooth((t - 1.08) / 0.08)), froh = smooth((t - 1.1) / 0.09);
      const x = mix(-190, XG - 560, rein) + froh * 46;
      // die Wand tritt zurück, damit Tassen und Stapel frei stehen
      const dun = smooth((t - 0.8) / 0.1) * e; if (dun > 0) { c.fillStyle = `rgba(12,24,92,${0.62 * dun})`; c.beginPath(); c.rect(M - 285, -290, 570, FT + 281); c.fill(); }
      einmal(s, "hatschi", NIES + 0.01, () => a.shake(24));
      feld(c, s, () => {
        // Tellertürme: vor dem Nieser mit Tassen, danach nur noch Teller
        const da = back(t / 0.2) * e, TL = [["t", 124, 18], ["t", 116, 18], ["t", 116, 18], ["t", 108, 18], ["t", 100, 18]], voll = t < NIES + 0.02 ? [["c", 84, 46, "voll", 1], ["c", 76, 43, "blume", -1], ["c", 68, 41, "band", 1]] : [];
        for (const [X, f] of [[Math.max(26, XG - 765), 1], [XT, -1]]) { K.schatten(c, X, 76, 0.28, 3); at(c, X, 0, 0, da, () => turm(c, 0, 0, 0, [...TL, ...voll], i => (i > 3 ? f * (1 - froh) * (0.05 * Math.sin(t * 9) + kitzel * 0.05) : 0), 4)); }
        const n = clamp((t - NIES) / 0.26, 0, 1), zx = x + 98 + 196, zy = -150;
        // Elefant auf Zehenspitzen
        const gang = rein * 11, zitter = (kitzel * 0.6 + ha) * Math.sin(t * 90) * 2;
        K.schatten(c, x, 130, 0.32, 3);
        // zum Schluss reicht der dicke Rüssel bis zum Stapel und stellt das Zuckerdöschen obenauf
        const oben = -100 / s.gr - stapelH[6] - KA * 1.02, dy = mix(-60, -2, smooth((t - 1.16) / 0.08)), zuX = XG - 6, zuY = oben + dy, gx = zuX - 34 - x - 98, gy = zuY - 14 + 184;
        const ruhe = [[mix(120, 112, ha), mix(56, 40, ha)], [mix(172, 150, ha), mix(8, -46, ha)]], stoss = [[128, 32], [194, 28]], lang = [[gx * 0.98, 96], [gx, gy]], zw = (A, B, k) => A.map((p, i) => p.map((v, j) => mix(v, B[i][j], k)));
        const rohr = zw(zw(ruhe, stoss, nies), lang, froh);
        at(c, x + zitter, 0, -ha * 0.08 + nies * 0.1, e < 1 ? e : 1, () => {
          elefant(c, { t, gang, spitz: 1 - smooth((t - 0.34) / 0.08), augen: froh > 0.5 ? "froh" : t > 0.54 ? "zu" : "auf", kopf: (-ha * 0.24 + nies * 0.1) * (1 - froh), rohr, ohr: froh * (0.5 + 0.5 * Math.sin(t * 24)) - ha * 0.12 - nies * 0.2, backen: Math.max(ha, nies), dick: 23 + froh * 12, ringe: 3 + Math.round(froh), anRohr: q => { if (n > 0 && n < 1) at(c, q.x, q.y, Math.atan2(q.dy, q.dx), 1, () => nieswolke(c, q.w * 0.8, 420 * eo(n * 1.5), Math.min(1, n * 2), 1 - smooth((n - 0.62) / 0.38))); if (froh > 0.05) at(c, gx + 30, gy + 14, 0, 1, () => zuckerdose(c, 0.92)); if (kitzel > 0.02 && t < NIES) at(c, q.x + 2, q.y - 2 - (1 - kitzel) * 20, 0.18 + Math.sin(t * 34) * 0.16 + ha * 0.24, 1, () => feder(c, 0.92, 0)); } });
        });
        // Schütze reitet auf dem Rücken: Finger vor dem Mund, dann duckt er sich, dann jubelt er
        const r = 50 / s.gr, auf = smooth(t / 0.14), sx = mix(XS, x - 12, auf), sy = mix(-r, -224 - r * 1.42, auf) - Math.sin(auf * Math.PI) * 40 - froh * Math.abs(Math.sin(t * 9)) * 16;
        if (e > 0.05) schuetze(c, s, sx, sy, r * (e < 1 ? e : 1), -ha * 0.12 - nies * 0.18, t < NIES ? "" : nies > 0.4 ? "sad" : "happy");
        if (t > 0.18 && t < NIES) hand(c, sx + r * 0.5, sy + r * 0.74, -0.25, r / 40);
        // Feder schwebt herab, bis sie die Rüsselspitze trifft; beim Nieser wirbelt sie davon
        if (t > 0.2 && t < 0.5) { const q = smooth((t - 0.2) / 0.3); at(c, x + 98 + 176 + (1 - q) * Math.sin(q * 9) * 60, mix(-430, -196, q), 0, 1, () => feder(c, 0.92, 0.18 + (1 - q) * Math.sin(q * 9) * 0.8)); }
        if (t >= NIES && t < NIES + 0.34) { const q = (t - NIES) / 0.34; const u = eo(q * 1.25); at(c, zx + u * (XG + 415 - zx), zy - 60 - u * 260 - Math.sin(u * 3.1) * 60, 0, 1, () => feder(c, 0.95 * (1 - q ** 5), 0.5 + q * 2.2)); }
        if (kitzel > 0.5 && t < NIES) { c.beginPath(); for (const [u, v, u2, v2] of [[216, -128, 212, -106], [250, -124, 258, -102], [282, -140, 300, -124]]) { c.moveTo(x + u, v); c.lineTo(x + u2, v2); } strich(c, 14, INK); strich(c, 6, GOLD); }
      });
    },
    front(c, s) {
      const t = s.t, e = aus(s, 0.16); if (t < NIES + 0.01) return;
      feld(c, s, () => {
        const XG = Math.max(700, feldX(s, 1 - s.i)), y0 = -102 / s.gr, XT = XG - 215;
        c.save(); c.globalAlpha *= e; const zit = t > LANDET ? Math.sin(t * 26) * 0.006 : 0;
        // Tassen und Kanne fliegen wie an einer Perlenschnur auf EINEM hohen Bogen und landen nacheinander auf dem Stapel
        const punkt = (q, zx, zy) => { const p = 1 - q; return [[XT, XT - 40, XG + 110, zx], [-90, -560, -600, zy]].map(z => z[0] * p * p * p + z[1] * 3 * p * p * q + z[2] * 3 * p * q * q + z[3] * q * q * q); };
        const bogen = (q, zx, zy) => { const l = [0]; let v = punkt(0, zx, zy); for (let k = 1; k <= 30; k++) { const u = punkt(k / 30, zx, zy); l.push(l[k - 1] + Math.hypot(u[0] - v[0], u[1] - v[1])); v = u; } const L = l[30] * q; let k = 1; while (k < 30 && l[k] < L) k++; return punkt((k - 1 + (L - l[k - 1]) / (l[k] - l[k - 1])) / 30, zx, zy); };   // gleiche Abstände auf dem Bogen
        const spur = smooth((t - NIES) / 0.06) * (1 - smooth((t - LANDET + 0.05) / 0.07)); if (spur > 0) { const kopfQ = clamp((t - NIES) / 0.15, 0, 1), fussQ = clamp((t - NIES - 0.132) / 0.15, 0, 1); c.beginPath(); for (let k = 0; k <= 24; k++) c.lineTo(...bogen(mix(fussQ, kopfQ, k / 24), XG, y0)); for (const [w, a] of [[46, 0.22], [18, 0.4]]) strich(c, w, `rgba(190,220,255,${a * spur})`); }
        const flug = (i, zx, zy, fn) => { const q = clamp((t - NIES - i * 0.022) / 0.15, 0, 1); at(c, ...bogen(q, zx, zy), Math.sin(q * Math.PI) * (i % 2 ? 0.55 : -0.45), 1, fn); };
        at(c, XG, y0, zit, 1, () => { c.translate(-XG, -y0);
          for (const rand of [6, 0]) {   // erst der weiße Rand um alle Teile, dann das Geschirr
            STAPEL.forEach(([, w, h, m, hs], i) => flug(i, XG + [-3, 5, -5, 3, 6, -4][i], y0 - stapelH[i], () => tasse(c, w, h, { m, hs, lw: 3.6, rand })));
            flug(6, XG, y0 - stapelH[6], () => kanne(c, KA, { lw: 3.6, vogelZu: 1, klatsch: t > LANDET ? 0.5 + 0.5 * Math.sin(t * 17) : undefined, hs: 1, rand })); } });
        // das Hatschi platzt mit der Druckwelle auf
        const k = back((t - NIES) / 0.07) * (1 - smooth((t - 1.09) / 0.06)); if (k > 0.02) at(c, XG - 530, -500, 0, k, () => { c.scale(s.dir, 1); c.rotate(-0.05); c.font = "100px 'Lilita One'"; c.textAlign = "center"; c.lineWidth = 38; c.strokeStyle = "#fff"; c.strokeText("HATSCHI", 0, 0); c.lineWidth = 24; c.strokeStyle = INK; c.strokeText("HATSCHI", 0, 0); c.fillStyle = lin(c, -80, 4, [[0, "#ffe27a"], [1, ORA]]); c.fillText("HATSCHI", 0, 0); });
        if (t > LANDET) { c.beginPath(); for (const f of [-1, 1]) for (const [a, b] of [[80, -46], [84, -20]]) { const X = XG + f * a / s.gr, Y = b / s.gr - 30; c.moveTo(X, Y); c.quadraticCurveTo(X + f * 10, Y + 10, X, Y + 20); } strich(c, 12, INK); strich(c, 6, WEI); }
        c.restore();
      });
    },
  },
};


// ---------- Startseite ----------
const STERNE = {
  elefant: [[[0, 34], [6, 6], [34, -8], [70, -6], [84, -26], [112, -28], [126, -8], [140, 18], [156, 14]], [[126, -8], [118, 20], [96, 22], [92, 60], [74, 60], [70, 34], [36, 34], [32, 60], [14, 60], [0, 34]], [[84, -26], [78, 2], [96, 22]]],
  ball: [[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [Math.cos(i / 8 * TAU) * 58, Math.sin(i / 8 * TAU) * 58]), [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i / 5 * TAU - 1.57) * 24, Math.sin(i / 5 * TAU - 1.57) * 24]), ...[0, 1, 2, 3, 4].map(i => [[Math.cos(i / 5 * TAU - 1.57) * 24, Math.sin(i / 5 * TAU - 1.57) * 24], [Math.cos(i / 5 * TAU - 1.57) * 57, Math.sin(i / 5 * TAU - 1.57) * 57]])],
};
function sternbild(c, l, x, y, s, t) { at(c, x, y, 0, s, () => { naht(c, l, 4.2); const P = l.flat(); P.forEach(([a, b], i) => { if (i % 2 && P.length > 12) return; const r = 7 + 3 * Math.sin(t * 2 + i * 1.3); glow(c, a, b, r * 2.4, "255,235,160", 0.7); funkel(c, a, b, r * 1.5, "#fff"); }); }); }
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; c.fillStyle = lin(c, 0, 720, [[0, "#0a1450"], [0.42, "#1b3399"], [0.68, "#6a4cae"], [0.86, "#f0885e"], [1, "#ffc56b"]]); c.fillRect(0, 0, 1280, 720); glow(c, 640, 400, 640, "255,190,110", 0.75);
  // Abendsonne wie ein goldener Teller hinter Tapsi
  shape(c, ell(640, 366, 262), lin(c, 100, 630, [[0, "#ffe79a"], [0.6, "#ffbe4a"], [1, "#ff8a3c"]]), null); c.beginPath(); c.arc(640, 366, 240, 0, TAU); strich(c, 5, "rgba(255,255,255,.5)"); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * 0.05; at(c, 640 + Math.cos(a) * 218, 366 + Math.sin(a) * 218, a, 1, () => { c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, TAU); c.fill(); }); }
  for (let i = 0; i < 46; i++) { const [a, b] = streu(i + 1); c.fillStyle = `rgba(255,255,255,${0.25 + 0.4 * Math.abs(Math.sin(t + i))})`; c.beginPath(); c.arc(a * 1280, b * 430, 1.2 + (i % 3), 0, TAU); c.fill(); }
  // Goldrisse im Himmel verbinden die Sternbilder
  naht(c, [[[0, 196], [18, 178], [38, 162]], [[216, 138], [250, 120], [300, 84], [322, 96], [368, 40], [392, 0]], [[1280, 250], [1246, 238], [1228, 206], [1196, 190]], [[1092, 118], [1050, 96], [1030, 58], [990, 40], [974, 0]], [[322, 96], [352, 116]], [[1030, 58], [1002, 74]]], 4.2);
  sternbild(c, STERNE.elefant, 40, 122, 1.12, t); sternbild(c, STERNE.ball, 1146, 146, 1.0, t);
  // ferne Türme im Dunst
  const fern = K.layer("pz-fern", 300, 120, 980, 660, q => { for (const [x, k] of [[420, 0.02], [862, -0.02]]) at(q, x, 650, 0, 0.7, () => turm(q, 0, 0, 0, [["t", 190, 26], ["c", 150, 96, "blume"], ["t", 170, 24], ["k", 120, 0], ["t", 130, 22], ["c", 104, 70, "voll", -1], ["c", 90, 60, "band"], ["t", 104, 20], ["v", 0, 110, 1]], () => k, 4)); }); c.save(); c.globalAlpha = 0.5; K.blit(c, fern); c.restore();
  // Tischkante
  shape(c, box(-20, 666, 1320, 80, 4), lin(c, 666, 720, [[0, HOLZH], [1, HOLZ]]), INK, 7); c.fillStyle = "#ffd08a"; c.fillRect(0, 670, 1280, 6);
  // der gewaltige Turm schwingt links und rechts hinter der Figur hoch
  const w = Math.sin(t * 1.4) * 0.006;
  gruppe(c, 1, "rgba(52,36,128,.4)", g => turm(g, 408, 690, -0.36 + w, [["t", 230, 34], ["c", 196, 104, "ranke", 1], ["t", 200, 28], ["c", 160, 88, "voll", 1], ["k", 150, 0, undefined, 1], ["t", 164, 24], ["c", 128, 78, "band", 1], ["t", 136, 22], ["c", 104, 62, "blume", 1], ["c", 92, 56, "voll", -1]], i => 0.064 + w, 5.5));
  gruppe(c, 1, "rgba(52,36,128,.28)", g => turm(g, 956, 690, 0.32 - w, [["t", 230, 34], ["k", 186, 0, 1, 1], ["t", 196, 28], ["c", 160, 92, "blume", 1], ["t", 164, 24], ["c", 140, 80, "voll", -1], ["c", 122, 72, "band", 1], ["t", 136, 22], ["k", 104, 0, undefined, 1], ["t", 104, 18], ["c", 80, 52, "punkte", 1]], i => -0.06 - w, 5.5));
  // Podest: Riesentasse mit goldgeränderter Untertasse
  K.schatten(c, 640, 260, 0.3, 692); at(c, 640, 716, 0, 1, () => tasse(c, 450, 150, { m: "voll", lw: 6, henkel: false }));
  shape(c, q => { q.moveTo(372, 552); q.quadraticCurveTo(450, 606, 540, 610); q.lineTo(740, 610); q.quadraticCurveTo(830, 606, 908, 552); q.closePath(); }, linX(c, 372, 908, [[0, "#c3d4f6"], [0.4, WEI], [1, "#8fabe6"]]), INK, 13);
  shape(c, ell(640, 552, 268, 44), GOLD, INK, 13); shape(c, ell(640, 552, 268, 44), GOLD, null); shape(c, ell(640, 552, 256, 39), WEI, null); shape(c, ell(640, 552, 238, 34), KOB, null); shape(c, ell(640, 552, 158, 21), WEI, null);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 0.12; at(c, 640 + Math.cos(a) * 198, 552 + Math.sin(a) * 27.5, 0, 1, () => { if (i % 2) shape(c, ell(0, 0, 8, 3), WEI, null); else bluete(c, 0, 0, 25, WEI, GOLD, a); }, 0.36); }
  K.schatten(c, 650, 92, 0.35, 546);
  // der kleine Elefant stemmt sich mit aller Kraft gegen den Turm
  at(c, 134 + Math.sin(t * 22) * 1.2, 700, 0.1, 0.78, () => elefant(c, { t, gang: 0.9, spitz: 0.8, augen: "zu", kopf: 0.02, rohr: [[128, 44], [146, -40]], ohr: 0.12 + 0.06 * Math.sin(t * 5), dampfN: 5 }));
  h.ball(866, 508, 42); h.kopf(640, 362, 120, { look: 0 });
}
export default {
  name: "Porzellanladen", satz: "Alles ist zerbrechlich, und der Beste auf dem Platz ist ein Elefant.", zeit: 2,
  arena, hinten: hintenA, vorn: vornA,
  lage: t => { const b = ballOrt(t); return { p: [{ x: M - 560, dir: 1, mood: "" }, { x: M + 262 - (t - 2) * 150, dir: -1, mood: "angry", kick: 0.4 }], b: { x: b.x, y: b.y, r: 30, a: t * 3, vx: 0, vy: 0 } }; },
  kopf: { name: "Tapsi", char: { skin: "#e6eefd", hair: "#132f93", acc: "#3f70ea" }, stil: tapsi, superName: "Wackelturm", superSatz: "Der Ball reitet auf einem kippenden Tellerturm ins Tor. Ein Schubs kippt ihn zurück.", superFarbe: GOLD, superbild },
  schuh, ball, rahmen, tor, knopf: GOLD, start,
};
