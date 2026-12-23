// Fußball-Opa (Entwurf 0). Idee: Die Schiebermütze ist aus einem alten Lederball genäht, der Schnauzbart zeigt die Laune.
// Reine Canvas-2D-Zeichnung ohne Abhängigkeiten. Alle Formen in Kopfeinheiten (Kopfradius 1), Blick nach rechts, dir=-1 spiegelt.
// drawKopf(ctx,x,y,r,o)   o: { dir, mood:""|happy|sad|angry, blink, t }  dazu für Szenen: { alt, huete, dreh, pokal, lose, zwinker, prop }
export const INK = "#0a1230", TAU = Math.PI * 2;
const HAUT = "#f3bd92", LEDER = "#b8622a", LEDER_H = "#e0924a", LEDER_D = "#7c3b18", CREME = "#fff0cf", BART = "#f6f4f0", BART_D = "#aab4cc",
  GRUEN = "#1f8a5b", GOLD = "#ffc93c";

// "Alter Film": jede Farbe wird zu einem Sepiaton gleicher Helligkeit
export function sepia(hex) {
  const n = parseInt(hex.slice(1), 16), l = ((n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11) / 255;
  const m = (a, b, d) => Math.round(l < 0.5 ? a + (b - a) * l * 2 : b + (d - b) * (l * 2 - 1));
  return `rgb(${m(48, 196, 255)},${m(24, 138, 243)},${m(12, 78, 212)})`;
}
const klar = c => c;
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const poly = (c, p) => { c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); };
const weich = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---------- Schnauzbart: eine Mittellinie, deren Richtung sich einrollt; daraus Umriss und Strähnen ----------
//        Startwinkel, Biegung, Einrollen am Ende, Länge, Dicke
const LAUNE = {
  "":    { a: 0.42, b: -0.75, e: -4.3, l: 1.62, w: 0.27 },
  happy: { a: 0.3, b: -0.95, e: -6.4, l: 2.15, w: 0.29 },
  sad:   { a: 0.5, b: 0.95, e: 0.35, l: 1.32, w: 0.25 },
  angry: { a: 0.3, b: -1.2, e: -0.5, l: 1.62, w: 0.3 },
};
function haelfte(s, L, wipp, wild) {
  const N = 40, d = L.l / N, mitte = []; let x = 0, y = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = L.a + L.b * u + (L.e + wipp) * u ** 4.2;
    const w = L.w * (0.52 + 0.48 * weich(0, 0.24, u)) * (1 - weich(0.3, 1.02, u) * 0.86);
    mitte.push([x, y, a, w]); x += Math.cos(a) * d * (1 - 0.42 * weich(0.72, 1, u)); y += Math.sin(a) * d * (1 - 0.42 * weich(0.72, 1, u));
  }
  const an = k => mitte.map(([a, b, w, h], i) => { const z = wild && k > 0.9 && i > 6 && i < 35 ? 1 + 0.75 * ((i - 6) % 9) / 8 * (((i - 6) % 9) < 9) : 1; return [s * (a - Math.sin(w) * h * k * z), b + Math.cos(w) * h * k * z]; });
  return { rand: [...an(-0.62), ...an(1).reverse()], an };
}
function bart(c, K, lw, mood, t, prop, nurWeiss) {
  const L = LAUNE[mood] || LAUNE[""], wipp = Math.sin(t * 3.2) * (mood === "sad" ? 0.08 : 0.28);
  for (const s of [-1, 1]) {
    const H = haelfte(s, { ...L, l: L.l * (s < 0 ? 0.94 : 0.9) }, wipp, mood === "angry");
    poly(c, H.rand);
    if (nurWeiss) { c.lineWidth = lw * 3; c.strokeStyle = K("#ffffff"); c.stroke(); continue; }
    c.lineWidth = lw * 1.75; c.strokeStyle = INK; c.stroke(); c.fillStyle = K(BART); c.fill();
    c.save(); poly(c, H.rand); c.clip();
    // Schatten an der Unterseite, dann zwei Strähnen, die der Rolle folgen
    const u = H.an(0.95); c.beginPath(); u.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.lineWidth = L.w * 0.72; c.strokeStyle = K("#cdd5e6"); c.stroke();
    if (lw < 0.1) for (const [k, von, bis] of [[0.02, 5, 30], [0.42, 3, 24]]) { const p = H.an(k).slice(von, bis); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineWidth = lw * 0.48; c.strokeStyle = K(BART_D); c.stroke(); }
    c.restore();
  }
}

// ---------- Mütze: Lederball-Flicken, Ballschnürung, Schirm ----------
const kappe = c => { c.beginPath(); c.moveTo(-1.0, -0.2); c.bezierCurveTo(-1.42, -0.42, -1.36, -1.1, -0.72, -1.27); c.bezierCurveTo(-0.1, -1.47, 0.78, -1.32, 1.1, -0.78); c.bezierCurveTo(1.16, -0.62, 1.1, -0.5, 0.96, -0.46); c.quadraticCurveTo(0, -0.62, -1.0, -0.2); c.closePath(); };
const schirm = c => { c.beginPath(); c.moveTo(0.02, -0.6); c.bezierCurveTo(0.5, -0.86, 1.22, -0.8, 1.5, -0.36); c.bezierCurveTo(1.56, -0.2, 1.36, -0.16, 1.18, -0.25); c.bezierCurveTo(0.84, -0.42, 0.42, -0.46, 0.06, -0.4); c.bezierCurveTo(-0.04, -0.4, -0.06, -0.54, 0.02, -0.6); c.closePath(); };
function muetze(c, K, lw) {
  kappe(c); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke();
  const g = c.createRadialGradient(0.1, -1.15, 0.05, -0.1, -0.8, 1.25); g.addColorStop(0, K(LEDER_H)); g.addColorStop(0.5, K(LEDER)); g.addColorStop(1, K(LEDER_D)); c.fillStyle = g; c.fill();
  c.save(); kappe(c); c.clip();
  // Ballnähte: dunkle Rille, helle Kante
  const naht = f => { for (const [w, col, o] of [[lw * 0.95, "#5a2810", 0], [lw * 0.34, "#f0ae69", 0.045]]) { c.save(); c.translate(0, o); c.beginPath(); f(); c.lineWidth = w; c.strokeStyle = K(col); c.stroke(); c.restore(); } };
  naht(() => { c.moveTo(-0.52, -1.4); c.bezierCurveTo(-0.72, -1.0, -0.72, -0.66, -0.56, -0.3); });
  naht(() => { c.moveTo(0.5, -1.5); c.bezierCurveTo(0.62, -1.1, 0.6, -0.8, 0.42, -0.4); });
  naht(() => { c.moveTo(-1.5, -0.78); c.quadraticCurveTo(-1.0, -0.88, -0.67, -0.8); });
  naht(() => { c.moveTo(0.58, -0.98); c.quadraticCurveTo(0.9, -1.0, 1.3, -0.84); });
  // Schürfstellen vom Bolzplatz
  c.fillStyle = K("#d98a4c"); c.globalAlpha = 0.75; oval(c, -1.02, -0.56, 0.1, 0.045, -0.7); c.fill(); oval(c, 0.86, -1.08, 0.1, 0.04, 0.5); c.fill(); c.globalAlpha = 1;
  c.restore();
  // Schnürung auf dem mittleren Flicken
  c.save(); c.translate(-0.06, -0.98); c.rotate(-0.1);
  c.beginPath(); c.roundRect(-0.36, -0.075, 0.72, 0.15, 0.075); c.fillStyle = "#3a1809"; c.fillStyle = K("#3a1809"); c.fill();
  for (let i = 0; i < 4; i++) { const x = -0.255 + i * 0.17; for (const [w, col] of [[lw * 1.75, INK], [lw * 0.95, K(CREME)]]) { c.beginPath(); c.moveTo(x - 0.025, 0.15); c.lineTo(x + 0.025, -0.15); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }
  c.restore();
}
function schirmVorn(c, K, lw) {
  schirm(c); c.lineWidth = lw * 1.9; c.strokeStyle = INK; c.stroke(); c.fillStyle = K("#8f4519"); c.fill();
  c.save(); schirm(c); c.clip(); c.beginPath(); c.moveTo(0.1, -0.66); c.bezierCurveTo(0.6, -0.8, 1.1, -0.72, 1.4, -0.38); c.lineWidth = 0.1; c.strokeStyle = K("#c9763a"); c.stroke();
  c.setLineDash([0.075, 0.06]); c.beginPath(); c.moveTo(0.1, -0.46); c.bezierCurveTo(0.5, -0.53, 0.9, -0.47, 1.4, -0.25); c.lineWidth = lw * 0.42; c.strokeStyle = K(CREME); c.stroke(); c.setLineDash([]); c.restore();
}

// ---------- Schal: flattert hinter dem Kopf, liegt unten an ----------
function schalEnde(c, K, lw, t, mood, weiss) {
  const h = mood === "sad" ? 0.34 : mood === "happy" ? -0.2 : 0, w = k => Math.sin(t * 4 - k * 3.4) * 0.12 * k + h * k * k * 0.5;
  const o = [], u = []; for (let i = 0; i <= 8; i++) { const k = i / 8, x = -0.5 - k * 0.95; o.push([x, 0.6 + w(k)]); u.push([x - 0.02, 0.92 + w(k) + k * 0.05]); }
  poly(c, [...o, ...u.slice().reverse()]);
  if (weiss) { c.lineWidth = lw * 5; c.strokeStyle = K("#ffffff"); c.stroke(); return; }
  c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = K(GRUEN); c.fill();
  for (const i of [2, 5]) { poly(c, [o[i], o[i + 1], u[i + 1], u[i]]); c.fillStyle = K(CREME); c.fill(); }
  poly(c, [...o, ...u.slice().reverse()]); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
}
function fransen(c, K, lw, t, mood) {
  const h = mood === "sad" ? 0.34 : mood === "happy" ? -0.2 : 0, y = 0.6 + Math.sin(t * 4 - 3.4) * 0.12 + h * 0.5;
  for (const [w, col] of [[lw * 5, K("#ffffff")], [lw * 2.6, INK], [lw * 1.05, K(CREME)]]) { c.beginPath(); for (let i = 0; i < 4; i++) { const v = y + 0.045 + i * 0.095; c.moveTo(-1.45, v); c.lineTo(-1.62, v + 0.03 + Math.sin(t * 6 + i) * 0.03); } c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
}

export function drawPokal(c, x, y, r, K = klar) {
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
  const form = () => { c.beginPath(); c.moveTo(-0.62, -1); c.lineTo(0.62, -1); c.bezierCurveTo(0.62, -0.1, 0.3, 0.1, 0.14, 0.2); c.lineTo(0.16, 0.55); c.lineTo(0.5, 0.6); c.lineTo(0.5, 0.95); c.lineTo(-0.5, 0.95); c.lineTo(-0.5, 0.6); c.lineTo(-0.16, 0.55); c.lineTo(-0.14, 0.2); c.bezierCurveTo(-0.3, 0.1, -0.62, -0.1, -0.62, -1); c.closePath(); };
  const henkel = () => { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 0.6, -0.8); c.bezierCurveTo(s * 1.15, -0.95, s * 1.05, -0.1, s * 0.4, -0.15); } };
  henkel(); c.lineWidth = 0.62; c.strokeStyle = "#fff"; c.stroke(); form(); c.lineWidth = 0.5; c.stroke();
  henkel(); c.lineWidth = 0.38; c.strokeStyle = INK; c.stroke(); henkel(); c.lineWidth = 0.15; c.strokeStyle = K(GOLD); c.stroke();
  form(); c.fillStyle = K(GOLD); c.fill(); c.lineWidth = 0.17; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(-0.36, -0.8); c.quadraticCurveTo(-0.34, -0.35, -0.16, -0.14); c.lineWidth = 0.15; c.strokeStyle = K("#fff6c9"); c.stroke();
  c.restore();
}

/** Der alte Lederball: dunkelbraun, Streifenflicken, Schnürung */
export function drawLederball(c, x, y, r, a = 0, K = klar) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(r, r); c.lineCap = "round";
  kreis(c, 0, 0, 1.2); c.fillStyle = K("#ffffff"); c.fill(); kreis(c, 0, 0, 1.03); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-0.3, -0.4, 0.05, 0, 0, 1); g.addColorStop(0, K("#f0a75f")); g.addColorStop(0.6, K(LEDER)); g.addColorStop(1, K(LEDER_D)); kreis(c, 0, 0, 0.87); c.fillStyle = g; c.fill();
  c.save(); kreis(c, 0, 0, 0.87); c.clip(); c.lineWidth = 0.1; c.strokeStyle = K("#4d210c");
  c.beginPath(); c.moveTo(-1, -0.36); c.quadraticCurveTo(0, -0.24, 1, -0.36); c.moveTo(-1, 0.36); c.quadraticCurveTo(0, 0.24, 1, 0.36); c.moveTo(-0.3, -1); c.lineTo(-0.26, -0.3); c.moveTo(0.3, -1); c.lineTo(0.26, -0.3); c.moveTo(-0.3, 1); c.lineTo(-0.26, 0.3); c.moveTo(0.3, 1); c.lineTo(0.26, 0.3); c.stroke(); c.restore();
  c.beginPath(); c.moveTo(-0.42, 0); c.lineTo(0.42, 0); c.lineWidth = 0.13; c.strokeStyle = K("#3a1809"); c.stroke();
  for (let i = 0; i < 4; i++) { const u = -0.34 + i * 0.226; c.beginPath(); c.moveTo(u - 0.03, 0.15); c.lineTo(u + 0.03, -0.15); c.lineWidth = 0.13; c.strokeStyle = K(CREME); c.stroke(); }
  c.restore();
}

// ---------- Kopf ----------
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, K = o.alt ? sepia : klar, m = o.mood || "", t = o.t || 0, klein = r < 17, lw = Math.max((klein ? 1.3 : 1.7) / r, 0.08);
  c.save(); c.translate(x, y); c.scale((o.dir || 1) * r, r); c.lineJoin = c.lineCap = "round";
  const hy = 0.1 + (o.huete || 0) + (m === "sad" ? -0.1 : m === "happy" ? 0.05 : 0), hw = (o.dreh || 0) + (m === "sad" ? 0.09 : m === "angry" ? 0.07 : m === "happy" ? -0.1 : 0);
  const aufMuetze = fn => { c.save(); c.translate(0, -hy); c.translate(-0.6, -0.4); c.rotate(hw); c.translate(0.6, 0.4); fn(); c.restore(); };
  const bx = 0.27, by = 0.42, B = fn => { c.save(); c.translate(bx, by); if (o.prop !== undefined) c.scale(Math.cos(o.prop), 1); fn(); c.restore(); };
  const fl = (x, y, s) => { c.beginPath(); for (const [a, b, q] of [[0, -0.12, 0.17], [s * 0.1, 0.04, 0.16], [s * 0.02, 0.2, 0.14]]) { c.moveTo(x + a + q, y + b); c.arc(x + a, y + b, q, 0, TAU); } };

  // 1. weißer Sticker-Rand um die ganze Silhouette
  fransen(c, K, lw, t, m); schalEnde(c, K, lw, t, m, true);
  fransen(c, K, lw, t, m);
  c.strokeStyle = c.fillStyle = K("#ffffff"); kreis(c, 0, 0, 1 + lw * 1.5); c.fill();
  fl(-0.98, -0.02, -1); c.lineWidth = lw * 5; c.stroke();
  aufMuetze(() => { c.lineWidth = lw * 4.6; c.strokeStyle = K("#ffffff"); kappe(c); c.stroke(); schirm(c); c.stroke(); });
  B(() => { c.save(); c.scale(1, 1); const l2 = lw * 1.55; bart(c, K, l2, m, t, o.prop, true); c.restore(); });

  // 2. Rückseite: Schal, weißes Haar am Hinterkopf
  schalEnde(c, K, lw, t, m);
  fl(-0.98, -0.02, -1); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = K(BART); c.fill();

  // 3. Kopf
  kreis(c, 0, 0, 1); c.fillStyle = INK; c.fill();
  const rot = m === "angry" ? "#f29a78" : HAUT, g = c.createRadialGradient(-0.2, -0.3, 0.1, 0, 0, 1.05); g.addColorStop(0, K("#ffdcb8")); g.addColorStop(0.62, K(rot)); g.addColorStop(1, K("#cf8158")); kreis(c, 0, 0, 1 - lw); c.fillStyle = g; c.fill();
  c.save(); kreis(c, 0, 0, 1 - lw); c.clip();
  if (o.huete > 0.25) { // unter der Mütze: ordentlich gescheiteltes weißes Haar
    c.beginPath(); c.moveTo(-1.1, 0.0); c.quadraticCurveTo(-0.75, -0.55, -0.2, -0.55); c.quadraticCurveTo(0.3, -0.74, 0.55, -0.5); c.quadraticCurveTo(0.8, -0.5, 1.1, -0.1); c.lineTo(1.1, -1.2); c.lineTo(-1.1, -1.2); c.closePath(); c.fillStyle = K(BART); c.fill(); c.lineWidth = lw * 0.9; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-0.7, -0.62); c.quadraticCurveTo(-0.3, -0.86, 0.1, -0.84); c.moveTo(0.5, -0.66); c.quadraticCurveTo(0.35, -0.84, 0.1, -0.84); c.lineWidth = lw * 0.5; c.strokeStyle = K(BART_D); c.stroke();
  } else { c.save(); c.translate(0.04, 0.17); aufMuetze(() => { kappe(c); c.fillStyle = "rgba(120,50,30,.3)"; c.fill(); schirm(c); c.fill(); }); c.restore(); } // Schatten der Mütze
  // weißer Backenbart vor dem Ohr
  c.beginPath(); c.moveTo(-1.1, -0.45); c.lineTo(-0.66, -0.42); c.quadraticCurveTo(-0.56, -0.12, -0.7, 0.08); c.quadraticCurveTo(-0.68, 0.24, -0.86, 0.28); c.lineTo(-1.1, 0.3); c.closePath(); c.fillStyle = K(BART); c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke();
  // Schal um das Kinn
  const band = (a, b) => { c.beginPath(); c.moveTo(-1.1, 0.42 + a); c.quadraticCurveTo(0, 0.98 + a, 1.1, 0.42 + a); c.lineTo(1.1, 0.42 + b); c.quadraticCurveTo(0, 0.98 + b, -1.1, 0.42 + b); c.closePath(); };
  band(0.08, 0.9); c.fillStyle = K(GRUEN); c.fill();
  for (const u of [-0.72, -0.3, 0.12, 0.54]) { c.save(); band(0.08, 0.9); c.clip(); poly(c, [[u, 0.4], [u + 0.19, 0.4], [u * 0.8 + 0.2, 1.1], [u * 0.8, 1.1]]); c.fillStyle = K(CREME); c.fill(); c.restore(); }
  band(0.08, 0.9); c.lineWidth = lw * 0.9; c.strokeStyle = INK; c.stroke();
  // Wangen
  c.fillStyle = K("#ff6f5e"); c.globalAlpha = 0.5; oval(c, -0.34, 0.2, 0.17, 0.11); c.fill(); oval(c, 0.84, 0.18, 0.12, 0.11); c.fill(); c.globalAlpha = 1;
  c.restore();

  // 4. Augen: links frei, rechts hinter dem Monokel (größer)
  const ey = -0.09, E = klein ? [[-0.17, 0.25, 0.27], [0.56, 0.27, 0.27]] : [[-0.15, 0.2, 0.225], [0.56, 0.25, 0.25]], lose = o.lose || m === "sad";
  E.forEach(([ex, a, b], i) => {
    if (i && lose) { a = 0.2; b = 0.225; }
    const zu = o.blink || m === "happy" || (o.zwinker && !i);
    if (zu) {
      if (i && !lose) { kreis(c, ex, ey, 0.3); c.fillStyle = K("#d9f3ff"); c.fill(); }
      c.beginPath(); if (o.blink && m !== "happy") { c.moveTo(ex - 0.15, ey + 0.01); c.quadraticCurveTo(ex, ey + 0.1, ex + 0.15, ey + 0.01); } else c.arc(ex, ey + 0.09, 0.15, Math.PI * 1.08, Math.PI * 1.92);
      c.lineWidth = lw * 1.15; c.strokeStyle = INK; c.stroke();
    } else {
      oval(c, ex, ey, a, b); c.fillStyle = K("#ffffff"); c.fill(); c.lineWidth = lw * 0.8; c.strokeStyle = INK; c.stroke();
      c.save(); oval(c, ex, ey, a, b); c.clip();
      const px = ex + (m === "sad" ? 0.02 : 0.06), py = ey + (m === "sad" ? 0.05 : 0.01), q = klein ? 0.17 : i && !lose ? 0.15 : 0.125;
      kreis(c, px, py, q); c.fillStyle = K("#2f6fb5"); c.fill(); kreis(c, px, py, q * 0.74); c.fillStyle = INK; c.fill(); kreis(c, px + 0.04, py - 0.055, 0.045); c.fillStyle = "#fff"; c.fill();
      // Lid: normal links halb zu (pfiffig), wütend schräg, traurig hängend
      const lid = m === "angry" ? [i ? -0.02 : -0.17, i ? -0.2 : 0.0] : m === "sad" ? [i ? -0.19 : -0.05, i ? -0.03 : -0.17] : i ? null : [-0.045, -0.06];
      if (lid && !(klein && m === "")) { poly(c, [[ex - 0.3, ey - 0.4], [ex + 0.3, ey - 0.4], [ex + 0.3, ey + lid[1]], [ex - 0.3, ey + lid[0]]]); c.fillStyle = K("#e8a87c"); c.fill(); c.lineWidth = lw * 0.8; c.strokeStyle = INK; c.stroke(); }
      c.restore();
    }
  });
  if (!klein && m !== "angry" && m !== "sad") { c.beginPath(); c.moveTo(-0.4, -0.05); c.lineTo(-0.49, -0.1); c.moveTo(-0.4, 0.02); c.lineTo(-0.5, 0.03); c.lineWidth = lw * 0.45; c.strokeStyle = K("#b86b48"); c.stroke(); } // Lachfältchen

  // 5. Monokel mit Kette
  const mo = lose ? [0.86, 0.72 + Math.sin(t * 3) * 0.02] : [0.56, ey];
  const mxy = o.lose && o.lose.length ? o.lose : mo;
  if (!klein || lose) for (const [w, col] of [[lw * 1.5, INK], [lw * 0.62, K(GOLD)]]) { c.beginPath(); c.moveTo(0.97, 0.3); c.quadraticCurveTo(lose ? 1.12 : 1.04, 0.5, mxy[0] + (lose ? 0.12 : 0.24), mxy[1] + (lose ? -0.2 : 0.14)); if (!lose) { c.moveTo(0.97, 0.3); c.quadraticCurveTo(0.98, 0.55, 0.82, 0.66); } c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  const linse = () => {
    const R = lose ? 0.23 : klein ? 0.34 : 0.31; if (lose) { kreis(c, ...mxy, R); c.fillStyle = K("#cdeeff"); c.fill(); }
    kreis(c, ...mxy, R); c.lineWidth = lw * 2.1; c.strokeStyle = INK; c.stroke(); kreis(c, ...mxy, R); c.lineWidth = lw * 1.05; c.strokeStyle = K(GOLD); c.stroke();
    if (!klein) { c.beginPath(); c.arc(...mxy, R * 0.72, Math.PI * 1.08, Math.PI * 1.38); c.lineWidth = lw * 0.7; c.strokeStyle = "#fff"; c.stroke(); }
  };
  if (!lose) linse();

  // 6. Mund unter dem Bart
  c.save(); c.translate(0.27, 0.64);
  if (m === "happy") { c.beginPath(); c.moveTo(-0.27, 0); c.lineTo(0.27, 0); c.bezierCurveTo(0.26, 0.42, -0.26, 0.42, -0.27, 0); c.closePath(); c.fillStyle = K("#7c1730"); c.fill(); c.save(); c.clip(); oval(c, 0, 0.3, 0.17, 0.12); c.fillStyle = K("#ff7b86"); c.fill(); c.restore(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
  else if (m === "angry") { c.beginPath(); c.roundRect(-0.22, -0.02, 0.44, 0.2, 0.07); c.fillStyle = "#fff"; c.fill(); c.lineWidth = lw * 0.9; c.strokeStyle = INK; c.stroke(); c.beginPath(); for (const u of [-0.08, 0.07]) { c.moveTo(u, 0); c.lineTo(u, 0.17); } c.lineWidth = lw * 0.5; c.stroke(); }
  else { c.beginPath(); if (m === "sad") { c.moveTo(-0.13, 0.17); c.quadraticCurveTo(0, 0.04, 0.13, 0.17); } else { c.moveTo(-0.14, 0.03); c.quadraticCurveTo(0.06, 0.2, 0.2, 0.0); } c.lineWidth = lw * 1.1; c.strokeStyle = INK; c.stroke(); }
  c.restore();

  // 7. Bart und Nase
  B(() => bart(c, K, lw, m, t, o.prop));
  oval(c, 0.29, 0.26, 0.185, 0.155); c.fillStyle = K("#f5a27c"); c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); oval(c, 0.23, 0.21, 0.055, 0.035, -0.5); c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
  if (lose) linse();

  // 8. Pokal unter der Mütze, dann Mütze
  if (o.pokal) drawPokal(c, 0.02, -0.62 - 0.98 * 0.5 * o.pokal, 0.52 * o.pokal, K);
  aufMuetze(() => { muetze(c, K, lw); schirmVorn(c, K, lw); });

  // 9. Buschige Brauen, vor dem Schirm
  const braue = (x, y, w, s) => {
    c.save(); c.translate(x, y); c.rotate(w); c.scale(s, 1);
    c.beginPath(); c.moveTo(-0.23, 0.05); c.quadraticCurveTo(-0.2, -0.14, 0.0, -0.13); c.quadraticCurveTo(0.17, -0.13, 0.28, 0.03); c.lineTo(0.13, 0.02); c.lineTo(0.1, 0.08); c.lineTo(-0.02, 0.03); c.lineTo(-0.08, 0.09); c.closePath();
    c.lineWidth = lw * 1.35; c.strokeStyle = INK; c.stroke(); c.fillStyle = K(BART); c.fill(); c.restore();
  };
  const [b1, b2] = { "": [[-0.17, -0.38, 0.1], [0.62, -0.57, -0.14]], happy: [[-0.17, -0.46, -0.05], [0.6, -0.54, 0.05]], sad: [[-0.18, -0.4, -0.38], [0.58, -0.4, 0.38]], angry: [[-0.13, -0.35, 0.42], [0.57, -0.42, -0.42]] }[m];
  braue(...b1, -1); braue(...b2, 1);

  // 10. Kleinigkeiten der Laune
  if (m === "sad" && !klein) { c.beginPath(); c.moveTo(-0.3, 0.1); c.quadraticCurveTo(-0.44, 0.32, -0.3, 0.34); c.quadraticCurveTo(-0.17, 0.32, -0.3, 0.1); c.closePath(); c.fillStyle = K("#6fd0ff"); c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke(); }
  c.restore();
}

// ---------- Tor-Reaktion und Meister (k = 0..1), für Bildfolge und Bewegung ----------
const ease = x => 1 - (1 - x) ** 3;
function strahlen(c, x, y, R, dreh, col) { c.save(); c.translate(x, y); c.rotate(dreh); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.13) * R, Math.sin(a - 0.13) * R); c.lineTo(Math.cos(a + 0.13) * R, Math.sin(a + 0.13) * R); c.closePath(); } c.fill(); c.restore(); }
/** Ein Filmbild (Rahmen mit Lochung), Mitte x,y, Breite w, Höhe h */
export function filmbild(c, x, y, w, h, fill, luft = 0) {
  c.save(); c.translate(x, y); c.rotate(luft); c.lineJoin = "round"; const p = h * 0.14;
  c.beginPath(); c.roundRect(-w / 2 - 6, -h / 2 - p - 6, w + 12, h + 2 * p + 12, 10); c.fillStyle = "#fff"; c.fill();
  c.beginPath(); c.roundRect(-w / 2, -h / 2 - p, w, h + 2 * p, 6); c.fillStyle = "#1d1420"; c.fill();
  c.beginPath(); c.rect(-w / 2 + 7, -h / 2 + 3, w - 14, h - 6); c.fillStyle = fill; c.fill();
  c.fillStyle = "#fff3d6"; const n = 7; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { c.beginPath(); c.roundRect(-w / 2 + (i + 0.5) * w / n - p * 0.32, s * (h / 2 + p * 0.5) - p * 0.27, p * 0.64, p * 0.54, 2); c.fill(); }
  c.restore();
}
/** Meister: Das alte Filmbild wird farbig, Opa steigt heraus, lüftet die Mütze, darunter steht der Pokal */
export function drawMeister(c, x, y, r, k, dir = 1) {
  const auf = ease(Math.max(0, Math.min(1, (k - 0.25) / 0.2))), hut = ease(Math.max(0, Math.min(1, (k - 0.5) / 0.2))), gross = ease(Math.max(0, Math.min(1, (k - 0.72) / 0.2)));
  if (hut) strahlen(c, x, y - r * 0.9, r * (1.2 + 1.75 * gross), k, "rgba(255,226,120,.75)");
  filmbild(c, x, y, r * 3.7, r * 3.3, auf ? "#5cc3ee" : "#e9c78d", 0);
  if (!auf) { c.strokeStyle = "rgba(255,250,225,.8)"; c.lineWidth = 1.5; c.beginPath(); for (const u of [-1.35, -0.8, 1.2]) { c.moveTo(x + u * r, y - r * 1.55); c.lineTo(x + u * r + 2, y + r * 1.55); } c.stroke(); }
  else { c.fillStyle = "#3dbb63"; c.fillRect(x - r * 1.85 + 7, y + r * 0.85, r * 3.7 - 14, r * 0.8 - 3); }
  const s = 1 + 0.28 * auf + 0.05 * gross;
  drawKopf(c, x, y + r * (0.22 + 0.3 * hut), r * s, { dir, t: k * 3, mood: !auf ? "" : hut && k > 0.85 ? "" : "happy", zwinker: k > 0.85, alt: !auf, huete: hut * (0.95 + 0.35 * gross), dreh: -0.12 * hut, pokal: hut ? 0.75 + 0.33 * gross : 0 });
  if (auf) for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.4, R = r * (1.5 + 0.9 * auf + (i % 3) * 0.22), px = x + Math.cos(a) * R, py = y + Math.sin(a) * R * 0.82 + k * r * 0.3; c.save(); c.translate(px, py); c.rotate(i + k * 5); c.fillStyle = ["#ffc93c", "#1f8a5b", "#fff0cf"][i % 3]; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.rect(-r * 0.13, -r * 0.09, r * 0.26, r * 0.18); c.fill(); c.stroke(); c.restore(); }
}
/** Tor: Das Monokel springt aus dem Auge, der Schnauzbart wird zum Propeller und hebt Opa ab; zurück am Boden sitzt das Glas wieder */
export function drawTor(c, x, y, r, k, dir = 1) {
  const h = Math.sin(Math.PI * Math.max(0, Math.min(1, (k - 0.22) / 0.62))), flug = h > 0.02;
  c.fillStyle = "rgba(10,18,48,.28)"; c.beginPath(); c.ellipse(x, y + r * 1.3, r * (0.95 - 0.4 * h), r * 0.13, 0, 0, TAU); c.fill();
  const yy = y - h * r * 1.15;
  if (flug) { c.save(); c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = r * 0.09; for (const u of [-0.75, -0.25, 0.25, 0.75]) { c.beginPath(); c.moveTo(x + u * r, yy + r * 1.35); c.lineTo(x + u * r, yy + r * (1.35 + 0.65 * h * (1 - Math.abs(u) * 0.4))); c.stroke(); } c.restore(); }
  const los = k < 0.9 && k > 0.05;
  drawKopf(c, x, yy, r, { dir, t: k * 6, mood: los && !flug ? "" : "happy", lose: los ? [1.3 + 0.3 * h, -0.1 - 0.75 * h] : 0, prop: flug ? Math.sin(k * 27) * 0.75 : undefined, huete: flug ? 0.12 * h : 0.05, dreh: flug ? -0.08 : 0 });
  if (flug) { // Wirbel des Propellers
    c.save(); c.translate(x + dir * r * 0.27, yy + r * 0.44); c.lineCap = "round";
    c.beginPath(); c.ellipse(0, 0, r * 1.75, r * 0.4, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.38)"; c.fill();
    for (const [w, col] of [[0.24, INK], [0.12, "#fff"]]) for (const [a, b] of [[0.15, 1.0], [1.35, 2.0], [2.35, 3.0], [3.3, 3.75], [5.65, 6.05]]) { c.lineWidth = r * w; c.strokeStyle = col; c.beginPath(); c.ellipse(0, 0, r * 1.75, r * 0.4, 0, a, b); c.stroke(); }
    c.restore();
  }
}
