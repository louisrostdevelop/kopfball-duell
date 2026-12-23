// Hicks, der Schluckauf-Drache. Reine Canvas-2D-Zeichnung, ohne Zufall und ohne Abhängigkeiten.
// drawKopf(ctx, x, y, r, o)  o = { dir, mood: ""|happy|sad|angry, blink, t }
// Zusätzlich für Meister-Animation und Tor-Reaktion (alle freiwillig):
//   puff 0..1 Backen voll, hick 0..1 Hicks-Schreck, flamme 0..1.2 Kerzenflamme, russ 0..1 Ruß, ohr Winkel,
//   augen "rund"|"stern"|"schiel", mund "o"|"zu"|"auf"|"puste", ring false = kein Ring aus der Nase, krone Kippwinkel = Ring schwebt als Heiligenschein
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { haut: "#22bfa8", hell: "#7cebcf", dunkel: "#12877f", saum: "#ff7a2e", haeutchen: "#ffc247", horn: "#fff1cf", hornS: "#e8b877", schnauze: "#ffedbf", schnauzeS: "#f3c98a" };
/** Rauchfarben: kalt, dann mit jedem Hicks heißer */
export const RAUCH = [["#f1f3ff", "#b9c0e6"], ["#ffe66b", "#f2a91f"], ["#ffad42", "#ea6a1c"], ["#ff7a5c", "#d6323f"]];
const { PI, sin, cos } = Math;

/** Rauchring aus Wölkchen. teil: "hinten" | "vorn" | "" (ganz); auf: 0..1 löst sich auf */
export function rauchring(c, x, y, rx, ry, rot, w, stufe = 0, o = {}) {
  const [hell, dunkel] = RAUCH[stufe], n = o.n || 11, t = o.t || 0, auf = o.auf || 0, lw = (o.lw || w * 0.3) * (1 - auf * 0.45);
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= Math.min(1, (1 - auf) * 4);
  const P = [];
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU + t * 0.7, q = w * (0.66 + 0.12 * sin(k * 2.4 + 1)) * (1 - auf * 0.85), nah = o.quer ? cos(a) : sin(a);
    if (o.teil === "hinten" && nah > 0.02 || o.teil === "vorn" && nah < -0.02) continue;
    P.push([cos(a) * rx * (1 + auf * 0.5), sin(a) * ry * (1 + auf * 0.5), q]);
  }
  const lage = (plus, col, dx = 0, dy = 0, f = 1) => { c.fillStyle = col; c.beginPath(); for (const [px, py, q] of P) { const R = Math.max(0.1, q * f + plus); c.moveTo(px + dx + R, py + dy); c.arc(px + dx, py + dy, R, 0, TAU); } c.fill(); };
  if (o.weiss) lage(lw * 1.95, "#fff");
  lage(lw, INK); lage(0, dunkel); lage(0, hell, -w * 0.08, -w * 0.15, 0.86);
  c.restore();
}
/** Einzelnes Wölkchen */
export function puff(c, x, y, r, stufe = 0, lw = r * 0.3, weiss = false) {
  const B = [[0, 0, 1], [-0.85, 0.2, 0.68], [0.8, 0.25, 0.62]], [hell, dunkel] = RAUCH[stufe];
  const lage = (plus, col, dx, dy, f) => { c.fillStyle = col; c.beginPath(); for (const [a, b, q] of B) { const R = r * q * f + plus; c.moveTo(x + a * r + dx + R, y + b * r + dy); c.arc(x + a * r + dx, y + b * r + dy, R, 0, TAU); } c.fill(); };
  if (weiss) lage(lw * 2, "#fff", 0, 0, 1);
  lage(lw, INK, 0, 0, 1); lage(0, dunkel, 0, 0, 1); lage(0, hell, -r * 0.08, -r * 0.16, 0.86);
}
/** Kerzenflamme, Fuß bei (x, y) */
export function flaemmchen(c, x, y, h, lw, t = 0, weiss = true) {
  const w = sin(t * 9) * 0.08;
  c.save(); c.translate(x, y); c.scale(h, h); c.rotate(w); c.lineJoin = "round";
  const f = k => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-0.5 * k, 0, -0.5 * k, -0.45 * k, -0.16 * k, -0.62 * k); c.quadraticCurveTo(-0.02 * k, -0.76 * k, 0.04 * k, -1.05 * k); c.bezierCurveTo(0.2 * k, -0.78 * k, 0.5 * k, -0.6 * k, 0.42 * k, -0.28 * k); c.bezierCurveTo(0.38 * k, -0.06 * k, 0.2 * k, 0, 0, 0); c.closePath(); };
  f(1); const L = lw / h;
  if (weiss) { c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; c.stroke(); }
  c.lineWidth = L * 1.7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#ff6a2a"; c.fill();
  c.translate(0, -0.03); f(0.68); c.fillStyle = "#ffc22e"; c.fill(); f(0.36); c.fillStyle = "#fffbe0"; c.fill();
  c.restore();
}

export function drawKopf(ctx, x, y, r, o = {}) {
  const dir = o.dir || 1, mood = o.mood || "", t = o.t || 0, c = ctx, L = Math.max(2, r * 0.085) / r, klein = r < 34;
  const hick = o.hick || 0, puffN = o.puff ?? (mood === "angry" ? 0.75 : mood === "" ? 0.3 : 0);
  const F = FARBE, line = (w = 1, col = INK) => { c.lineWidth = L * w; c.strokeStyle = col; c.stroke(); };
  // Ohren zeigen die Laune: hoch (froh, Hicks), waagerecht, hängend (traurig), nach hinten gelegt (wütend)
  const ohr = (o.ohr ?? (mood === "happy" ? 0.42 : mood === "sad" ? -0.62 : mood === "angry" ? 0.12 : 0.08)) + hick * 0.55 + sin(t * 3.2) * 0.045;
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";

  // ---------- Formen, die über den Kopf ragen ----------
  // Fächerohr: drei Strahlen mit Häutchen dazwischen
  const faecher = (px, py, a, s, sp) => {
    c.beginPath(); c.save(); c.translate(px, py); c.rotate(a); c.scale(s, s);
    c.moveTo(0.12, -0.3); c.quadraticCurveTo(-0.3, -0.62 * sp, -0.74, -0.74 * sp); c.quadraticCurveTo(-0.64, -0.42 * sp, -0.68, -0.27 * sp);
    c.quadraticCurveTo(-0.84, -0.12 * sp, -1.02, -0.05); c.quadraticCurveTo(-0.8, 0.1 * sp, -0.7, 0.26 * sp); c.quadraticCurveTo(-0.7, 0.42 * sp, -0.76, 0.6 * sp); c.quadraticCurveTo(-0.3, 0.56 * sp, 0.12, 0.3); c.closePath(); c.restore();
  };
  const strahlen = (px, py, a, s, sp) => {
    c.save(); c.translate(px, py); c.rotate(a); c.scale(s, s); c.beginPath();
    for (const [u, v] of [[-0.6, -0.6 * sp], [-0.82, -0.045], [-0.61, 0.48 * sp]]) { c.moveTo(0, v * 0.1); c.quadraticCurveTo(u * 0.5, v * 0.7, u, v); }
    c.lineWidth = 0.13; c.strokeStyle = F.saum; c.stroke(); c.restore();
  };
  const horn = (px, py, s, a) => { c.beginPath(); c.save(); c.translate(px, py); c.rotate(a); c.scale(s, s); c.moveTo(-0.23, 0.16); c.bezierCurveTo(-0.24, -0.1, -0.28, -0.26, -0.42, -0.38); c.bezierCurveTo(-0.5, -0.5, -0.34, -0.58, -0.2, -0.53); c.bezierCurveTo(0.1, -0.44, 0.24, -0.2, 0.23, 0.14); c.closePath(); c.restore(); };
  const hornRing = (px, py, s, a) => { c.save(); horn(px, py, s, a); c.clip(); c.translate(px, py); c.rotate(a); c.scale(s, s); c.beginPath(); c.moveTo(-0.3, -0.04); c.quadraticCurveTo(0, -0.16, 0.3, -0.04); c.moveTo(-0.4, -0.24); c.quadraticCurveTo(-0.12, -0.3, 0.16, -0.36); c.lineWidth = 0.085; c.strokeStyle = F.hornS; c.stroke(); c.restore(); };
  const zacke = (a, s) => { c.beginPath(); c.save(); c.rotate(a); c.translate(0, -0.93); c.moveTo(-0.17 * s, 0.1); c.quadraticCurveTo(-0.2 * s, -0.2 * s, -0.12 * s, -0.36 * s); c.quadraticCurveTo(0.2 * s, -0.2 * s, 0.2 * s, 0.1); c.closePath(); c.restore(); };
  const sp = 1 + hick * 0.18 - (mood === "sad" ? 0.22 : 0) - (mood === "angry" ? 0.1 : 0);
  const OL = [-0.8, -0.3, ohr + 0.42, 0.72, sp], OR = [0.74, -0.5, PI - ohr * 0.8 - 0.72, 0.46, sp];
  // Schnauze: ragt nach vorn aus dem Kreis, Nase leicht nach oben
  const sg = 1 + puffN * 0.07, sx = 0.5, sy = 0.38, srx = 0.6 * sg, sry = 0.36 * sg;
  const schnauze = () => {
    c.beginPath(); c.save(); c.translate(sx, sy); c.rotate(-0.13); c.scale(srx, sry);
    c.moveTo(-1, 0.1); c.bezierCurveTo(-0.98, -0.62, -0.42, -0.72, 0.12, -0.8); c.bezierCurveTo(0.42, -1.12, 1.08, -0.98, 1.06, -0.12); c.bezierCurveTo(1.05, 0.66, 0.5, 1.02, -0.05, 1); c.bezierCurveTo(-0.62, 0.98, -1, 0.66, -1, 0.1); c.closePath(); c.restore();
  };
  const T = [[() => faecher(...OR), F.haeutchen, () => strahlen(...OR)], [() => horn(0.47, -0.88, 0.82, 0.42), F.horn, () => hornRing(0.47, -0.88, 0.82, 0.42)], [() => zacke(0.08, 1.05), F.saum], [() => zacke(-1.78, 0.82), F.saum], [() => zacke(-2.12, 0.66), F.saum], [() => horn(-0.3, -0.92, 1, 0.02), F.horn, () => hornRing(-0.3, -0.92, 1, 0.02)], [() => faecher(...OL), F.haeutchen, () => strahlen(...OL)]];
  // Sticker-Rand für alles zusammen, dann die Teile
  for (const [f] of T) { f(); line(3.5, "#fff"); }
  schnauze(); line(3.7, "#fff");
  c.beginPath(); c.arc(0, 0, 1 + L * 1.4, 0, TAU); c.fillStyle = "#fff"; c.fill();
  for (const [f, col, extra] of T) { f(); c.fillStyle = col; c.fill(); if (extra && !klein) extra(); f(); line(klein ? 0.8 : 0.95); }

  // ---------- Kopf ----------
  c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-0.32, -0.42, 0.1, 0, 0, 1.05); g.addColorStop(0, F.hell); g.addColorStop(0.55, F.haut); g.addColorStop(1, F.dunkel);
  c.beginPath(); c.arc(0, 0, 1 - L, 0, TAU); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  // Schuppen und Glanz
  c.beginPath(); for (const [u, v] of [[-0.74, -0.14], [-0.8, 0.12], [-0.62, 0.04], [-0.16, 0.84], [-0.4, 0.8]]) { c.moveTo(u - 0.085, v); c.quadraticCurveTo(u, v + 0.13, u + 0.085, v); } line(0.62, F.dunkel);
  c.beginPath(); c.ellipse(-0.68, -0.52, 0.17, 0.07, -0.9, 0, TAU); c.fillStyle = "rgba(255,255,255,.6)"; c.fill();
  c.restore();

  // Hamsterbacke: hier steckt der Hicks
  const b = 0.2 + puffN * 0.2;
  if (puffN > 0.05) {
    c.beginPath(); c.arc(-0.34 - puffN * 0.08, 0.42, b, 0, TAU); const h = c.createRadialGradient(-0.42, 0.32, 0.02, -0.36, 0.42, b); h.addColorStop(0, F.hell); h.addColorStop(1, F.haut); c.fillStyle = h; c.fill();
    c.beginPath(); c.arc(-0.34 - puffN * 0.08, 0.42, b, 0.5, PI * 1.45); line(0.75);
  }
  c.beginPath(); c.ellipse(-0.42 - puffN * 0.02, 0.4, 0.15, 0.1, 0, 0, TAU); c.fillStyle = "#ff9c8f"; c.fill();

  // ---------- Schnauze und Mund ----------
  const mund = o.mund || (hick > 0.5 ? "o" : mood === "happy" ? "auf" : mood === "sad" ? "weh" : mood === "angry" ? "knirsch" : "zu");
  schnauze(); const s = c.createLinearGradient(0, 0, 0, 0.75); s.addColorStop(0, "#fff8e2"); s.addColorStop(0.55, F.schnauze); s.addColorStop(1, F.schnauzeS); c.fillStyle = s; c.fill(); line(1);
  if (mund === "auf" || mund === "o") {
    c.beginPath(); if (mund === "auf") { c.moveTo(-0.02, 0.45); c.quadraticCurveTo(0.44, 0.64, 0.92, 0.36); c.bezierCurveTo(0.94, 1.06, 0.06, 1.16, -0.02, 0.45); c.closePath(); } else c.ellipse(0.47, 0.6, 0.17, 0.21 + hick * 0.03, 0, 0, TAU);
    c.fillStyle = "#8a1f3a"; c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(mund === "auf" ? 0.4 : 0.47, mund === "auf" ? 0.92 : 0.8, mund === "auf" ? 0.3 : 0.14, mund === "auf" ? 0.2 : 0.12, -0.08, 0, TAU); c.fillStyle = "#ff7d92"; c.fill(); c.restore();
    c.beginPath(); if (mund === "auf") { c.moveTo(-0.02, 0.45); c.quadraticCurveTo(0.44, 0.64, 0.92, 0.36); c.bezierCurveTo(0.94, 1.06, 0.06, 1.16, -0.02, 0.45); c.closePath(); } else c.ellipse(0.47, 0.6, 0.17, 0.21 + hick * 0.03, 0, 0, TAU); line(0.95);
  }
  const zahn = (zx, zy, h = 0.15) => { c.beginPath(); c.moveTo(zx - 0.065, zy); c.lineTo(zx + 0.075, zy - 0.02); c.lineTo(zx + 0.02, zy + h); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(0.6); };
  if (mund === "auf") { zahn(0.2, 0.555); zahn(0.74, 0.47, 0.11); }
  if (mund === "zu") { c.beginPath(); c.moveTo(0.16, 0.5); c.quadraticCurveTo(0.3, 0.6, 0.45, 0.53); c.quadraticCurveTo(0.6, 0.6, 0.74, 0.44); line(0.95); zahn(0.26, 0.565, 0.12); }
  if (mund === "puste") { c.beginPath(); c.ellipse(0.82, 0.42, 0.1, 0.12, -0.2, 0, TAU); c.fillStyle = "#8a1f3a"; c.fill(); line(0.85); c.beginPath(); c.arc(0.64, 0.44, 0.1, 2.2, 4.1); line(0.55); }
  if (mund === "weh") { c.beginPath(); c.moveTo(0.16, 0.62); c.quadraticCurveTo(0.26, 0.48, 0.4, 0.54); c.quadraticCurveTo(0.54, 0.6, 0.72, 0.53); line(0.95); zahn(0.3, 0.52, 0.12); }
  if (mund === "knirsch") { c.beginPath(); c.moveTo(0.1, 0.46); c.quadraticCurveTo(0.45, 0.56, 0.84, 0.35); c.quadraticCurveTo(0.86, 0.5, 0.78, 0.55); c.quadraticCurveTo(0.45, 0.76, 0.16, 0.64); c.closePath(); c.fillStyle = "#fff"; c.fill(); line(0.85); c.beginPath(); for (const [u, v] of [[0.3, 0.5], [0.48, 0.5], [0.66, 0.45]]) { c.moveTo(u, v); c.lineTo(u + 0.01, v + 0.16); } line(0.5); }
  // Nasenlöcher, beim Hicks groß
  const nl = 1 + hick * 0.5 + (mood === "angry" ? 0.35 : 0);
  for (const [u, v, q] of [[0.66, 0.17, 1], [0.95, 0.12, 0.85]]) { c.beginPath(); c.ellipse(u, v, 0.058 * nl * q, 0.082 * nl * q, 0.35, 0, TAU); c.fillStyle = INK; c.fill(); }
  if (o.russ || mood === "sad") { // Rußfleck
    const q = o.russ || 0.5; c.globalAlpha = 0.72 * Math.min(1, q * 1.6); c.fillStyle = "#4a4f6e"; c.beginPath();
    for (const [u, v, w] of q > 0.6 ? [[0.86, 0.14, 0.2], [0.66, 0.08, 0.17], [1.0, 0.3, 0.12], [0.1, -0.52, 0.16], [0.24, -0.46, 0.13], [-0.5, 0.2, 0.13], [-0.62, 0.14, 0.1]] : [[0.88, 0.2, 0.13], [0.78, 0.13, 0.1], [1.0, 0.16, 0.08]]) { c.moveTo(u + w, v); c.arc(u, v, w, 0, TAU); }
    c.fill(); c.globalAlpha = 1; for (const [u, v] of [[0.66, 0.17], [0.95, 0.12]]) { c.beginPath(); c.ellipse(u, v, 0.055, 0.08, 0.35, 0, TAU); c.fillStyle = INK; c.fill(); }
  }

  // ---------- Augen ----------
  const ay = -0.25, art = o.augen || (hick > 0.5 ? "rund" : "");
  for (const [ex, ew, sd] of [[-0.25, 0.31, -1], [0.39, 0.275, 1]]) {
    const eh = ew * (1.14 + hick * 0.16);
    if (!art && (o.blink || mood === "happy")) {
      c.beginPath(); if (mood === "happy") c.arc(ex, ay + 0.1, ew * 0.8, PI * 1.08, PI * 1.92); else { c.moveTo(ex - ew * 0.8, ay + 0.02); c.quadraticCurveTo(ex, ay + 0.13, ex + ew * 0.8, ay + 0.02); } line(1.15); continue;
    }
    c.beginPath(); c.ellipse(ex, ay, ew, eh, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip();
    const pr = art === "rund" ? 0.36 : mood === "sad" ? 0.7 : 0.62;
    let px = ex + ew * 0.24, py = ay + (mood === "sad" ? 0.06 : 0.01);
    if (art === "schiel") { px = ex - sd * ew * 0.34 + 0.02; py = ay + 0.09; }
    if (art === "rund") px = ex + ew * 0.1;
    c.beginPath(); c.ellipse(px, py, ew * pr, ew * pr * 1.12, 0, 0, TAU); c.fillStyle = INK; c.fill();
    if (!klein && pr > 0.5) { c.beginPath(); c.ellipse(px, py + ew * 0.24, ew * pr * 0.68, ew * pr * 0.5, 0, 0, TAU); c.fillStyle = "#7a3fd0"; c.fill(); c.beginPath(); c.ellipse(px, py + ew * 0.02, ew * pr * 0.5, ew * pr * 0.6, 0, 0, TAU); c.fillStyle = INK; c.fill(); }
    if (art === "stern") { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, q = ew * (k % 2 ? 0.24 : 0.54); c.lineTo(px + cos(a) * q, py + sin(a) * q); } c.closePath(); c.fillStyle = "#ffe14d"; c.fill(); }
    else { c.fillStyle = "#fff"; c.beginPath(); c.arc(px - ew * 0.2, py - ew * 0.26, ew * (pr > 0.5 ? 0.23 : 0.12), 0, TAU); c.fill(); if (pr > 0.5) { c.beginPath(); c.arc(px + ew * 0.24, py + ew * 0.26, ew * 0.1, 0, TAU); c.fill(); } }
    if (mood === "angry" && !art || mood === "sad" && !art) { // Lid in Hautfarbe
      const m = mood === "angry" ? -1 : 0.62, lh = mood === "angry" ? 0.5 : 0.74; c.beginPath(); c.moveTo(ex - ew * 1.2, ay - eh * (lh + sd * m * 0.32)); c.lineTo(ex + ew * 1.2, ay - eh * (lh - sd * m * 0.32)); c.lineTo(ex + ew * 1.2, ay - eh * 1.4); c.lineTo(ex - ew * 1.2, ay - eh * 1.4); c.closePath(); c.fillStyle = F.haut; c.fill(); line(1.1);
    }
    c.restore(); c.beginPath(); c.ellipse(ex, ay, ew, eh, 0, 0, TAU); line(0.75);
  }
  // Brauen als kleine Saum-Tupfer
  const br = mood === "angry" ? 1 : mood === "sad" ? -0.9 : 0.05, hoch = hick * 0.12 + (mood === "happy" ? 0.03 : 0) - (mood === "angry" ? 0.12 : 0);
  for (const [ex, sd] of [[-0.27, -1], [0.41, 1]]) { c.save(); c.translate(ex + (mood === "angry" ? -sd * 0.03 : 0), -0.73 - hoch); c.rotate(-sd * br * 0.42); c.beginPath(); c.moveTo(-0.15, 0.02); c.quadraticCurveTo(0, -0.07, 0.15, 0.02); if (!klein) line(2.4); line(klein ? 1.5 : 1.25, klein && mood !== "angry" ? F.saum : klein ? INK : F.saum); c.restore(); }
  if (mood === "sad" && !art) { const k = (t * 0.5) % 1; c.beginPath(); c.save(); c.translate(-0.46, 0.05 + k * 0.1); c.moveTo(0, -0.1); c.quadraticCurveTo(0.1, 0.05, 0, 0.09); c.quadraticCurveTo(-0.1, 0.05, 0, -0.1); c.restore(); c.fillStyle = "#8fe4ff"; c.fill(); line(0.55); }

  // ---------- Rauch und Flamme ----------
  c.lineWidth = L;
  if (o.krone !== undefined) rauchring(c, 0.1, -1.66 + sin(t * 4) * 0.04, 0.56, 0.2, o.krone, 0.23, o.kroneStufe || 0, { lw: L, weiss: true, t: 0.3, n: 13 });
  const nase = [1.0, -0.06];
  if (o.ring !== false && !hick) {
    if (mood === "") { const k = (t * 0.45 + 0.55) % 1, q = 0.22 + k * 0.1; c.save(); c.globalAlpha = Math.min(1, k * 6, (1 - k) * 4); rauchring(c, nase[0] + 0.2 + k * 0.1, nase[1] - 0.22 - k * 0.52, q, q * 0.7, -0.25, 0.115, 0, { lw: L * 0.85, weiss: true, t, n: 10 }); c.restore(); }
    if (mood === "sad") { const k = (t * 0.35 + 0.3) % 1; c.save(); c.globalAlpha = Math.min(1, (1 - k) * 3); puff(c, 1.18 + k * 0.1, 0.3 + k * 0.3, 0.095, 0, L * 0.8, true); c.restore(); }
    if (mood === "angry") for (const k of [0, 1]) { const q = (t * 1.1 + k * 0.5) % 1, g = Math.min(1, q * 5 + 0.3) * (1 - q ** 3); if (g > 0.4) puff(c, 1.22 + q * 0.3, 0.06 - k * 0.2 - q * 0.16, 0.125 * g, 1 + k, L * 0.8 * g, true); }
  }
  const fl = o.flamme ?? (mood === "happy" && !hick && o.ring !== false ? 0.42 : 0);
  if (fl > 0) flaemmchen(c, 1.06 + Math.max(0, fl - 0.42) * 0.36, 0.0 + Math.max(0, fl - 0.42) * 0.2, fl, L, t);
  c.restore();
}
