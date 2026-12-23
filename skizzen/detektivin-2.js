// Detektivin (Entwurf 2): Ihr ganzes Gesicht steckt in der roten Lupe. Zeitungshut und Locken bleiben klein, das Gesicht ist riesig.
// Super „Kopfüber“: siehe super.js. Reine Canvas-2D-Zeichnung ohne Abhängigkeiten und ohne Zufall.
//   drawKopf(ctx, x, y, r, o)       o = { dir, mood: ""|happy|sad|angry, blink, t, meister: 0..1, tor: 0..1 }
//   drawLupe(ctx, x, y, R, o)       große Lupe auf dem Feld; o = { dir, inhalt(ctx), t }
// Ursprung Kopfmitte, +x = Blickrichtung, Einheit = r.
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { haut: "#b87748", haar: "#54264f", rot: "#ff3f5b", papier: "#fffaf0", schatten: "#d9dbe6", druck: "#6d7490", glas: "#dff6ff", iris: "#7a3fe0", gelb: "#ffc935", blau: "#35c4ff" };
const F = FARBE;

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), k = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
  return `rgb(${k(n >> 16 & 255)},${k(n >> 8 & 255)},${k(n & 255)})`;
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sm = (k, a = 0, b = 1) => { const x = clamp((k - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// Pfad aus Befehlen: M L Q C Z
const P = d => c => { c.beginPath(); for (const [k, ...v] of d) k === "M" ? c.moveTo(...v) : k === "L" ? c.lineTo(...v) : k === "Q" ? c.quadraticCurveTo(...v) : k === "C" ? c.bezierCurveTo(...v) : c.closePath(); };
const E = (x, y, a, b = a, w = 0) => c => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const fill = (c, p, col) => { p(c); c.fillStyle = col; c.fill(); };
const line = (c, p, lw, col = INK) => { p(c); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const teil = (c, p, col, lw) => { fill(c, p, col); line(c, p, lw); };
const innen = (c, p, fn) => { c.save(); p(c); c.clip(); fn(); c.restore(); };
const LW = 0.085, GLAS = 0.83;

// ---------- Haar: zwei Lockenwolken hinter der Lupe ----------
const LOCKEN = [[-0.78, -0.72, 0.3], [-1.06, -0.44, 0.32], [-1.17, -0.06, 0.27], [-1.06, 0.24, 0.2], [0.78, -0.74, 0.28], [1.06, -0.48, 0.3], [1.17, -0.12, 0.25], [1.08, 0.17, 0.18]];
function haar(c, t) {
  const L = LOCKEN.map(([x, y, q], i) => [x + Math.sin(t * 3 + i) * 0.012, y + Math.cos(t * 3 + i * 2) * 0.012, q]);
  for (const [x, y, q] of L) line(c, E(x, y, q), LW * 2.8, "#fff");
  for (const [x, y, q] of L) line(c, E(x, y, q), LW * 1.5);
  for (const [x, y, q] of L) fill(c, E(x, y, q), F.haar);
  for (const [x, y, q] of L) { c.beginPath(); c.arc(x, y, q * 0.6, Math.PI * 1.05, Math.PI * 1.75); c.lineWidth = 0.06; c.strokeStyle = shade(F.haar, 0.34); c.stroke(); }
}
/** Bleistift steckt vorn in den Locken */
function stift(c) {
  c.save(); c.translate(0.98, -0.72); c.rotate(0.62);
  const k = P([["M", -0.09, 0.3], ["L", -0.09, -0.52], ["L", 0, -0.76], ["L", 0.09, -0.52], ["L", 0.09, 0.3], ["Z"]]);
  line(c, k, LW * 2.8, "#fff"); teil(c, k, F.gelb, LW);
  fill(c, P([["M", -0.06, -0.52], ["L", 0, -0.7], ["L", 0.06, -0.52], ["Z"]]), "#ffe3b8"); fill(c, P([["M", -0.03, -0.62], ["L", 0, -0.72], ["L", 0.03, -0.62], ["Z"]]), INK);
  c.restore();
}

// ---------- Griff und Fassung ----------
const griffForm = c => { c.beginPath(); c.moveTo(0.06, -0.15); c.lineTo(0.7, -0.19); c.quadraticCurveTo(0.9, -0.18, 0.9, 0); c.quadraticCurveTo(0.9, 0.18, 0.7, 0.19); c.lineTo(0.06, 0.15); c.closePath(); };
/** Griff ab dem Rand der Fassung; w: Richtung, Einheit = Radius der Lupe */
function griff(c, w, lw, rand) {
  c.save(); c.rotate(w); c.translate(0.98, 0);
  if (rand) line(c, griffForm, lw * 2.8, "#fff");
  teil(c, griffForm, F.gelb, lw);
  innen(c, griffForm, () => { c.fillStyle = shade(F.gelb, -0.22); c.fillRect(0, 0.05, 1, 0.2); c.fillStyle = "rgba(255,255,255,.65)"; c.fillRect(0.3, -0.12, 0.42, 0.05); for (const q of [0.3, 0.66]) { c.fillStyle = INK; c.fillRect(q - 0.035, -0.3, 0.14, 0.6); c.fillStyle = F.rot; c.fillRect(q, -0.3, 0.07, 0.6); } });
  const q = P([["M", -0.02, -0.12], ["L", 0.18, -0.12], ["L", 0.18, 0.12], ["L", -0.02, 0.12], ["Z"]]); teil(c, q, F.rot, lw * 0.8);
  c.restore();
}
function fassung(c, lw, innenR = GLAS) {
  const m = (1 - lw / 2 + innenR) / 2, w = 1 - lw / 2 - innenR;
  line(c, E(0, 0, m), w + lw * 0.9); line(c, E(0, 0, m), w - lw * 0.35, F.rot);
  c.beginPath(); c.arc(0, 0, m + w * 0.1, Math.PI * 0.95, Math.PI * 1.42); c.lineWidth = w * 0.26; c.strokeStyle = "#ffc2ca"; c.stroke();
  c.beginPath(); c.arc(0, 0, m - w * 0.08, Math.PI * 0.08, Math.PI * 0.55); c.lineWidth = w * 0.3; c.strokeStyle = shade(F.rot, -0.3); c.stroke();
}
function glanz(c, q = GLAS) {
  c.beginPath(); c.arc(0, 0, q * 0.86, Math.PI * 1.06, Math.PI * 1.3); c.lineWidth = q * 0.085; c.strokeStyle = "rgba(255,255,255,.95)"; c.stroke();
  c.beginPath(); c.arc(0, 0, q * 0.86, Math.PI * 1.36, Math.PI * 1.4); c.stroke();
}

// ---------- Gesicht im Glas ----------
function auge(c, x, y, a, b, mood, zu, lid, s) {
  if (zu || mood === "happy") {
    c.beginPath(); if (mood === "happy") c.arc(x, y + 0.1, a * 0.86, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(x - a * 0.8, y + 0.04); c.quadraticCurveTo(x, y + 0.13, x + a * 0.8, y + 0.04); }
    c.lineWidth = 0.095; c.strokeStyle = INK; c.stroke(); return;
  }
  const A = E(x, y, a, b); fill(c, A, "#fff");
  innen(c, A, () => {
    const px = x + a * 0.26, py = y + (mood === "sad" ? -0.03 : 0.03), q = a * 0.66;
    fill(c, E(px, py, q), INK); fill(c, E(px, py, q * 0.8), F.iris); fill(c, E(px, py + q * 0.2, q * 0.62, q * 0.5), shade(F.iris, 0.35)); fill(c, E(px, py, q * 0.46), INK);
    fill(c, E(px - q * 0.32, py - q * 0.38, q * 0.29), "#fff"); fill(c, E(px + q * 0.34, py + q * 0.36, q * 0.14), "#fff");
    if (lid > 0) { const L = y - b + 2 * b * lid, d = mood === "angry" ? 0.1 * s : mood === "sad" ? -0.07 * s : 0; const l = P([["M", x - a * 1.2, y - b * 1.3], ["L", x + a * 1.2, y - b * 1.3], ["L", x + a * 1.2, L - d], ["L", x - a * 1.2, L + d], ["Z"]]); teil(c, l, shade(F.haut, -0.16), 0.07); }
    if (mood === "sad") { c.fillStyle = "#8fdcff"; c.fillRect(x - a, y + b * 0.6, a * 2, b); }
  });
  line(c, A, 0.06);
}
function mund(c, m, o) {
  const x = 0.1, y = 0.4;
  if (o.staunt) { teil(c, E(x, y + 0.01, 0.13, 0.17), "#7a1830", 0.07); fill(c, E(x, y + 0.1, 0.07, 0.045), "#ff7d92"); return; }
  if (m === "happy") {
    const M = P([["M", x - 0.36, y - 0.14], ["Q", x, y - 0.06, x + 0.36, y - 0.14], ["Q", x + 0.3, y + 0.28, x, y + 0.28], ["Q", x - 0.3, y + 0.28, x - 0.36, y - 0.14], ["Z"]]);
    fill(c, M, "#7a1830");
    innen(c, M, () => { fill(c, E(x + 0.03, y + 0.27, 0.2, 0.13), "#ff7d92"); for (const [a, b] of [[-0.4, -0.05], [0.03, 0.4]]) { const z = P([["M", x + a, y - 0.2], ["L", x + b, y - 0.2], ["L", x + b, y + 0.05], ["L", x + a, y + 0.05], ["Z"]]); teil(c, z, "#fff", 0.045); } });
    line(c, M, 0.075);
  } else if (m === "sad") { c.beginPath(); c.moveTo(x - 0.2, y + 0.12); c.quadraticCurveTo(x - 0.1, y - 0.06, x + 0.02, y + 0.01); c.quadraticCurveTo(x + 0.13, y + 0.05, x + 0.22, y + 0.13); c.lineWidth = 0.09; c.strokeStyle = INK; c.stroke(); }
  else if (m === "angry") {
    const M = P([["M", x - 0.28, y - 0.03], ["L", x + 0.27, y - 0.09], ["L", x + 0.29, y + 0.14], ["L", x - 0.25, y + 0.18], ["Z"]]);
    fill(c, M, "#fff"); innen(c, M, () => { c.lineWidth = 0.045; c.strokeStyle = INK; c.beginPath(); for (const q of [-0.13, 0.02, 0.16]) { c.moveTo(x + q, y - 0.2); c.lineTo(x + q + 0.01, y + 0.3); } c.moveTo(x - 0.3, y + 0.075); c.lineTo(x + 0.3, y + 0.03); c.stroke(); }); line(c, M, 0.08);
  } else {   // Schmunzeln mit Zahnlücken-Zahn
    const z = P([["M", x + 0.02, y + 0.05], ["L", x + 0.13, y + 0.03], ["L", x + 0.14, y + 0.14], ["L", x + 0.03, y + 0.16], ["Z"]]); teil(c, z, "#fff", 0.045);
    c.beginPath(); c.moveTo(x - 0.22, y + 0.02); c.quadraticCurveTo(x + 0.08, y + 0.16, x + 0.32, y - 0.12); c.lineWidth = 0.09; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(x + 0.29, y - 0.1, 0.09, -0.9, 0.7); c.lineWidth = 0.055; c.stroke();
  }
}
function gesicht(c, m, o) {
  const g = c.createRadialGradient(-0.25, -0.3, 0.08, 0, 0, GLAS * 1.02); g.addColorStop(0, shade(F.haut, 0.3)); g.addColorStop(0.62, F.haut); g.addColorStop(1, shade(F.haut, -0.3));
  fill(c, E(0, 0, GLAS), g);
  c.save(); c.scale(1.08, 1.08);
  // Haaransatz im Glas: große Locken oben
  for (const [x, y, q] of [[-0.62, -0.5, 0.2], [-0.33, -0.7, 0.2], [0.02, -0.78, 0.18], [0.37, -0.7, 0.19], [0.65, -0.48, 0.18]]) line(c, E(x, y, q), 0.07);
  for (const [x, y, q] of [[-0.62, -0.5, 0.2], [-0.33, -0.7, 0.2], [0.02, -0.78, 0.18], [0.37, -0.7, 0.19], [0.65, -0.48, 0.18]]) fill(c, E(x, y, q), F.haar);
  c.globalAlpha = m === "angry" ? 0.75 : 0.5; for (const x of [-0.44, 0.58]) fill(c, E(x, 0.25, 0.13, 0.095), "#ff5f6e"); c.globalAlpha = 1;
  const zu = o.blink && m !== "happy";
  const lid = m === "angry" ? 0.32 : m === "sad" ? 0.26 : 0;
  auge(c, -0.22, -0.1, 0.225, 0.26, m, zu, m === "" && !o.staunt ? 0.36 : lid, 1);
  auge(c, 0.37, -0.1, 0.235, 0.28, m, zu, lid, -1);
  // Brauen: links tief, rechts neugierig hochgezogen
  const B = m === "angry" ? [[-0.46, -0.44, -0.02, -0.26], [0.16, -0.26, 0.6, -0.46]] : m === "sad" ? [[-0.46, -0.3, -0.1, -0.47], [0.24, -0.48, 0.6, -0.3]] : m === "happy" || o.staunt ? [[-0.42, -0.42, -0.06, -0.47], [0.2, -0.48, 0.56, -0.43]] : [[-0.45, -0.33, -0.03, -0.32], [0.17, -0.46, 0.58, -0.49]];
  c.lineWidth = 0.115; c.strokeStyle = shade(F.haar, -0.45); for (const [a, b, d, e] of B) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, (b + e) / 2 - (m === "angry" ? 0 : 0.07), d, e); c.stroke(); }
  c.beginPath(); c.arc(0.12, 0.14, 0.075, -0.3, Math.PI * 0.95); c.lineWidth = 0.065; c.strokeStyle = shade(F.haut, -0.52); c.stroke();
  mund(c, m, o);
  if (m === "sad") { const T = P([["M", 0.55, 0.18], ["Q", 0.42, 0.38, 0.55, 0.42], ["Q", 0.68, 0.38, 0.55, 0.18], ["Z"]]); teil(c, T, "#8fdcff", 0.05); }
  c.restore();
}

// ---------- Zeitungshut ----------
const ball = (c, x, y, q) => { teil(c, E(x, y, q), "#fff", q * 0.22); const k = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; k.push([i ? "L" : "M", x + Math.cos(a) * q * 0.4, y + Math.sin(a) * q * 0.4]); } fill(c, P([...k, ["Z"]]), INK); };
const SPITZE = P([["M", -0.8, -0.86], ["L", -0.1, -1.66], ["Q", 0, -1.76, 0.1, -1.66], ["L", 0.82, -0.86], ["Z"]]);
const KREMPE = P([["M", -1.12, -1.14], ["L", -0.86, -0.56], ["Q", 0, -0.8, 0.86, -0.56], ["L", 1.12, -1.14], ["Q", 0, -0.92, -1.12, -1.14], ["Z"]]);
function hut(c) {
  line(c, SPITZE, LW * 2.8, "#fff"); line(c, KREMPE, LW * 2.8, "#fff");
  teil(c, SPITZE, F.papier, LW);
  innen(c, SPITZE, () => { fill(c, P([["M", 0.02, -1.8], ["L", 0.95, -0.8], ["L", 0.18, -0.8], ["Z"]]), F.schatten); });
  c.lineWidth = 0.045; c.strokeStyle = F.druck; c.beginPath(); for (const [x, y, l] of [[-0.17, -1.5, 0.24], [0.2, -1.32, 0.2], [0.26, -1.2, 0.26], [0.27, -1.08, 0.36], [-0.44, -1.16, 0.12], [-0.54, -1.05, 0.16]]) { c.moveTo(x, y); c.lineTo(x + l, y); } c.stroke();
  // roter Schuhabdruck: die Spur des Tages
  c.save(); c.translate(-0.02, -1.25); c.rotate(0.2); c.scale(0.82, 0.82); line(c, E(0, -0.07, 0.17, 0.27), 0.12, F.papier); fill(c, E(0, -0.07, 0.17, 0.27), F.papier); c.beginPath(); c.moveTo(-0.1, 0.02); c.bezierCurveTo(-0.2, -0.16, -0.14, -0.34, 0.01, -0.34); c.bezierCurveTo(0.16, -0.34, 0.19, -0.14, 0.09, 0.02); c.closePath(); c.moveTo(-0.09, 0.08); c.lineTo(0.09, 0.08); c.lineTo(0.08, 0.17); c.quadraticCurveTo(0, 0.25, -0.08, 0.17); c.closePath();
  c.fillStyle = F.rot; c.fill(); c.lineWidth = 0.04; c.strokeStyle = F.papier; c.beginPath(); c.moveTo(-0.2, -0.2); c.lineTo(0.2, -0.2); c.moveTo(-0.2, -0.09); c.lineTo(0.2, -0.09); c.stroke(); c.restore();
  line(c, SPITZE, LW);
  teil(c, KREMPE, F.papier, LW);
  innen(c, KREMPE, () => {
    fill(c, P([["M", -1.2, -0.72], ["Q", 0, -0.94, 1.2, -0.72], ["L", 1.2, -0.4], ["L", -1.2, -0.4], ["Z"]]), F.schatten);
    c.lineWidth = 0.1; c.strokeStyle = INK; c.beginPath(); c.moveTo(-0.74, -0.93); c.quadraticCurveTo(-0.45, -0.87, -0.2, -0.86); c.moveTo(-0.06, -0.855); c.lineTo(0.28, -0.86); c.moveTo(0.43, -0.87); c.lineTo(0.72, -0.925); c.stroke();   // fette Schlagzeile
    c.lineWidth = 0.035; c.strokeStyle = F.druck; c.beginPath(); for (const [a, b] of [[-0.72, -0.4], [-0.3, 0.02], [0.12, 0.44], [0.54, 0.76]]) for (const v of [0, 0.075]) { c.moveTo(a, -0.765 + v + Math.abs(a) * 0.03); c.lineTo(b, -0.765 + v + Math.abs(b) * 0.03); } c.stroke();
  });
  line(c, KREMPE, LW);
}
/** Extrablatt mit Beweisfoto; k: 0..1 entfaltet */
export function drawBlatt(c, k) {
  const w = 0.2 + 0.72 * k, B = P([["M", -w, -0.62], ["Q", 0, -0.7, w, -0.62], ["L", w, 0.62], ["Q", 0, 0.54, -w, 0.62], ["Z"]]);
  line(c, B, LW * 2.8, "#fff"); teil(c, B, F.papier, LW);
  c.save(); c.scale(w / 0.92, 1);
  c.fillStyle = F.rot; c.fillRect(-0.72, -0.52, 1.44, 0.2); c.fillStyle = "#fff"; for (const [x, l] of [[-0.62, 0.42], [-0.12, 0.26], [0.22, 0.4]]) c.fillRect(x, -0.455, l, 0.07);
  const R = P([["M", -0.7, -0.22], ["L", 0.18, -0.22], ["L", 0.18, 0.42], ["L", -0.7, 0.42], ["Z"]]); fill(c, R, "#8fdcff");
  innen(c, R, () => { c.fillStyle = "#37b862"; c.fillRect(-0.7, 0.22, 1, 0.3); c.strokeStyle = "#fff"; c.lineWidth = 0.03; c.beginPath(); for (let i = -0.7; i < 0.3; i += 0.14) { c.moveTo(i, -0.3); c.lineTo(i + 0.05, 0.3); c.moveTo(-0.7, i + 0.4); c.lineTo(0.2, i + 0.4); } c.stroke(); ball(c, -0.24, 0.08, 0.2); }); line(c, R, 0.05);
  c.strokeStyle = F.druck; c.lineWidth = 0.05; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(0.3, -0.16 + i * 0.13); c.lineTo(i % 2 ? 0.6 : 0.72, -0.16 + i * 0.13); } c.stroke();
  c.restore();
}
const stern = (c, x, y, q, col, a = 0) => { const d = []; for (let i = 0; i < 8; i++) { const w = a + i * TAU / 8, s = i % 2 ? q * 0.36 : q; d.push([i ? "L" : "M", x + Math.cos(w) * s, y + Math.sin(w) * s]); } const p = P([...d, ["Z"]]); line(c, p, LW * 1.9, "#fff"); teil(c, p, col, LW * 0.7); };

/** Kopf mit Mittelpunkt x, y und Radius r */
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, t = o.t || 0, M = o.meister, T = o.tor;
  let m = o.mood || "", staunt = false, drehen = 0, hoch = 0, huepf = 0, blatt = 0, gr = 1;
  if (M != null) { drehen = Math.PI * (sm(M, 0.12, 0.42) + sm(M, 0.68, 0.94)); m = M > 0.3 ? "happy" : ""; gr = 1 + 0.12 * Math.sin(Math.PI * clamp(M, 0, 1)); hoch = 0.42 * sm(M, 0.15, 0.4) * (1 - sm(M, 0.72, 0.95)); }
  if (T != null) { staunt = T < 0.2; m = staunt ? "" : "happy"; hoch = 1.35 * sm(T, 0.14, 0.42) * (1 - sm(T, 0.8, 1)); blatt = sm(T, 0.36, 0.55) * (1 - sm(T, 0.8, 0.92)); huepf = 0.16 * Math.abs(Math.sin(T * Math.PI * 3)) * sm(T, 0.2, 0.3); }
  const O = { ...o, staunt };
  c.save(); c.translate(x, y - huepf * r); c.scale((o.dir || 1) < 0 ? -r : r, r); c.lineJoin = c.lineCap = "round";
  if (M != null) { const k = sm(M, 0.3, 0.45) * (1 - sm(M, 0.9, 1)); if (k > 0) { c.save(); c.globalAlpha = k * 0.9; c.rotate(M * 1.2); for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); fill(c, P([["M", 1.1, -0.1], ["L", 2.1, -0.24], ["L", 2.1, 0.24], ["L", 1.1, 0.1], ["Z"]]), i % 2 ? "#ffe27a" : "#ff8a9b"); } c.restore(); } }
  haar(c, t); stift(c);
  c.save(); c.scale(gr, gr);
  const w = Math.PI - 0.36 + Math.sin(t * 2.4) * 0.03;
  griff(c, w, LW, true);
  fill(c, E(0, 0, 1 + LW * 1.4), "#fff"); fill(c, E(0, 0, 1), INK);
  innen(c, E(0, 0, GLAS + 0.02), () => { c.save(); c.rotate(drehen); gesicht(c, m, O); c.restore(); });
  c.save(); c.globalAlpha = 0.4; line(c, E(0, 0, GLAS - 0.035), 0.07, F.glas); c.restore();
  fassung(c, LW); glanz(c);
  c.restore();
  // Hut: sitzt schief auf der Fassung, wippt; fliegt beim Tor hoch und wird zum Extrablatt
  c.save();
  if (blatt > 0) { c.translate(0, -1.0 - hoch * 0.92); c.rotate((o.dir || 1) * 0.08 * Math.sin(T * 14)); if ((o.dir || 1) < 0) c.scale(-1, 1); drawBlatt(c, blatt); }
  else { c.translate(0, -hoch - 0.07); c.translate(0, -0.7); c.rotate((m === "angry" ? 0.08 : m === "sad" ? -0.1 : -0.07) + Math.sin(t * 2.4) * 0.015 + (T != null ? hoch * 0.3 : 0)); c.translate(0, 0.7); if (m === "sad") c.translate(0, 0.05); hut(c); }
  c.restore();
  if (M != null && M > 0.3) { const k = sm(M, 0.3, 0.5); stern(c, 1.35, -0.75 - 0.2 * k, 0.26 * k, F.gelb, M); stern(c, -1.45, -0.75, 0.2 * k, F.blau, -M); stern(c, 1.4, 0.65, 0.18 * k, F.blau, M); }
  c.restore();
}

/** Die Lupe auf dem Feld: gleiche Lupe wie am Kopf. inhalt(ctx) zeichnet das Bild im Glas (Feldkoordinaten, schon beschnitten). */
export function drawLupe(ctx, x, y, R, o = {}) {
  const c = ctx, lw = 0.05, q = 0.88;
  c.save(); c.lineJoin = c.lineCap = "round";
  c.save(); c.translate(x, y); c.scale(R * (o.dir || 1), R); griff(c, -Math.PI * 0.75, lw, true); fill(c, E(0, 0, 1 + lw * 1.4), "#fff"); fill(c, E(0, 0, 1), INK); c.restore();
  c.save(); E(x, y, R * (q + 0.01))(c); c.clip(); c.fillStyle = "#bfeaff"; c.fill(); if (o.inhalt) o.inhalt(c); c.restore();
  c.translate(x, y); c.scale(R, R);
  c.globalAlpha = 0.45; line(c, E(0, 0, q - 0.035), 0.07, "#eafaff"); c.globalAlpha = 1;
  fassung(c, lw, q); glanz(c, q); c.restore();
}
