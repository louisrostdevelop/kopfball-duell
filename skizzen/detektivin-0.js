// Detektivin (Entwurf 0): Ballonmütze, dunkler Zopf, Lupe mit Riesenauge. Super "Roter Faden".
// Reine Canvas-2D-Zeichnung ohne Abhängigkeiten, ohne Zufall: gleiche Eingabe, gleiches Bild.
//   drawKopf(ctx, x, y, r, o)      o = { dir, mood: ""|happy|sad|angry, blink, t, meister: 0..1, tor: 0..1 }
//   fadenPlan(...), fadenPos(...)  Bahn des Supers als geschlossene Formel (Start, drei Nadeln)
//   drawFaden(ctx, plan, o)        Spur des Supers
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { haut: "#f0bb8d", haar: "#3b2350", muetze: "#eda92f", karo: "#a8521f", faden: "#ff2f4e", glas: "#d9f4ff", iris: "#17b28c", messing: "#ffd55e", papier: "#fff8e4" };
const F = FARBE;

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), k = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
  return `rgb(${k(n >> 16 & 255)},${k(n >> 8 & 255)},${k(n & 255)})`;
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sm = (k, a = 0, b = 1) => { const x = clamp((k - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const back = k => { const x = clamp(k, 0, 1) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };
const ring = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const line = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
// Form mit Kontur; rand: weißer Sticker-Rand
function form(c, bau, fill, lw, rand) { c.beginPath(); bau(c); if (rand) line(c, lw * 2.8, "#fff"); c.fillStyle = fill; c.fill(); line(c, lw); }
// Sticker-Rand nur außerhalb des Kopfes
function randAussen(c, bau, lw) { c.save(); c.beginPath(); c.rect(-4, -4, 8, 8); c.arc(0, 0, 1, 0, TAU); c.clip("evenodd"); c.beginPath(); bau(c); line(c, lw * 2.8, "#fff"); c.restore(); }

/** Garn: dunkle Kontur, Rot, heller Drall */
function garn(c, bau, w, lw, rand) {
  c.save(); c.lineCap = c.lineJoin = "round"; c.beginPath(); bau(c);
  if (rand) line(c, w + lw * 3, "#fff");
  line(c, w + lw * 1.3); line(c, w, F.faden);
  c.setLineDash([w * 0.55, w * 1.5]); c.lineCap = "butt"; line(c, w * 0.42, "#ff9dab"); c.restore();
}
/** Stecknadel: Spitze in (0,0), Kopf nach oben; s: Größe */
export function nadel(c, x, y, s, a = 0, col = F.faden, rand = true) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  const kopf = q => { q.moveTo(-0.34, -0.42); q.quadraticCurveTo(0, -0.3, 0.34, -0.42); q.lineTo(0.2, -0.66); q.lineTo(0.24, -0.98); q.quadraticCurveTo(0.4, -1.06, 0.36, -1.2); q.quadraticCurveTo(0, -1.38, -0.36, -1.2); q.quadraticCurveTo(-0.4, -1.06, -0.24, -0.98); q.lineTo(-0.2, -0.66); q.closePath(); };
  if (rand) { c.beginPath(); kopf(c); line(c, 0.36, "#fff"); c.beginPath(); c.moveTo(0, -0.4); c.lineTo(0, -0.08); line(c, 0.42, "#fff"); }
  c.beginPath(); c.moveTo(0, -0.4); c.lineTo(0, 0); line(c, 0.2); line(c, 0.07, "#e8eefc");
  form(c, kopf, col, 0.12); c.beginPath(); c.moveTo(-0.13, -0.72); c.lineTo(-0.15, -1.08); line(c, 0.09, "rgba(255,255,255,.8)");
  c.restore();
}

// ---------- Teile ----------
function zopf(c, lw, o, M) {
  const t = o.t || 0, w = Math.sin(t * 4.2) * 0.05 + M.zopf;
  c.save(); c.translate(-0.78, 0.36); c.rotate(w);
  // vier Flechten, nach hinten kleiner, am Ende Schleife aus rotem Garn
  const G = [[0, 0, 0.3, 0.5], [-0.26, 0.17, 0.29, 0.42], [-0.51, 0.27, 0.26, 0.28], [-0.73, 0.29, 0.22, 0.1]];
  const spitz = q => { q.moveTo(-0.84, 0.18); q.quadraticCurveTo(-1.12, 0.12, -1.3, -0.06); q.quadraticCurveTo(-1.28, 0.28, -1.02, 0.42); q.quadraticCurveTo(-0.92, 0.42, -0.82, 0.36); q.closePath(); };
  const glied = ([x, y, s, a]) => q => q.ellipse(x, y, s, s * 0.76, a, 0, TAU);
  c.beginPath(); spitz(c); line(c, lw * 2.8, "#fff"); for (const g of G) { c.beginPath(); glied(g)(c); line(c, lw * 2.8, "#fff"); }
  form(c, spitz, F.haar, lw);
  for (let i = G.length - 1; i >= 0; i--) {
    const [x, y, s, a] = G[i]; form(c, glied(G[i]), i % 2 ? F.haar : shade(F.haar, 0.12), lw * 0.9);
    c.beginPath(); c.ellipse(x, y, s * 0.62, s * 0.42, a, Math.PI * 1.1, Math.PI * 1.75); line(c, lw * 0.6, shade(F.haar, 0.5));
  }
  garn(c, q => { q.moveTo(-0.85, 0.12); q.quadraticCurveTo(-0.92, 0.28, -0.84, 0.43); }, 0.1, lw * 0.8);
  c.restore();
}
function muetze(c, lw, M) {
  c.save(); c.translate(-0.9, -0.42); c.rotate(M.mDreh); c.translate(0.9, 0.42 - M.mHoch);
  const ballon = q => { q.moveTo(-1.02, -0.3); q.bezierCurveTo(-1.62, -0.52, -1.5, -1.3, -0.82, -1.4); q.bezierCurveTo(-0.3, -1.66, 0.52, -1.5, 0.82, -1.02); q.quadraticCurveTo(0.97, -0.78, 0.95, -0.5); q.quadraticCurveTo(0, -0.86, -1.02, -0.3); q.closePath(); };
  const schirm = q => { q.moveTo(0.02, -0.72); q.quadraticCurveTo(0.62, -0.9, 1.02, -0.68); q.quadraticCurveTo(1.44, -0.58, 1.5, -0.36); q.quadraticCurveTo(1.5, -0.26, 1.36, -0.28); q.quadraticCurveTo(0.8, -0.5, 0.1, -0.44); q.quadraticCurveTo(-0.06, -0.56, 0.02, -0.72); q.closePath(); };
  if (M.mHoch > 0.05) { c.beginPath(); ballon(c); line(c, lw * 2.8, "#fff"); c.beginPath(); schirm(c); line(c, lw * 2.8, "#fff"); } else { randAussen(c, ballon, lw); randAussen(c, schirm, lw); }
  const g = c.createLinearGradient(0, -1.5, 0, -0.4); g.addColorStop(0, shade(F.muetze, 0.32)); g.addColorStop(0.5, F.muetze); g.addColorStop(1, shade(F.muetze, -0.2));
  form(c, ballon, g, lw);
  // Karo: folgt der Wölbung
  c.save(); c.beginPath(); ballon(c); c.clip();
  for (const [w, col] of [[0.13, "rgba(168,82,31,.55)"], [0.035, "rgba(255,246,214,.9)"]]) {
    const d = w > 0.1 ? 0 : 0.13;
    for (const k of [-1, -0.42, 0.16, 0.74]) { c.beginPath(); c.moveTo(k * 0.72 - 0.16 + d * 0.8, -1.62); c.quadraticCurveTo(k * 1.18 - 0.2 + d, -1.05, k * 1.05 + d, -0.2); line(c, w, col); }
    for (const y of [-1.2, -0.76]) { c.beginPath(); c.moveTo(-1.7, y + 0.34 + d); c.quadraticCurveTo(-0.1, y - 0.34 + d, 1.2, y + 0.3 + d); line(c, w, col); }
  }
  c.beginPath(); c.ellipse(-0.62, -1.24, 0.4, 0.1, -0.35, 0, TAU); c.fillStyle = "rgba(255,255,255,.4)"; c.fill(); c.restore();
  c.beginPath(); ballon(c); line(c, lw);
  form(c, schirm, shade(F.karo, -0.05), lw);
  c.beginPath(); c.moveTo(0.2, -0.65); c.quadraticCurveTo(0.75, -0.76, 1.24, -0.5); line(c, lw * 0.6, "#f0a35c");
  // Nadel in der Mütze, das Garn läuft nach hinten zum Zopf
  if (!M.ohneNadel) { garn(c, q => { q.moveTo(-0.42, -1.2); q.bezierCurveTo(-0.62, -0.86, -1.0, -1.02, -1.2, -0.8); q.quadraticCurveTo(-1.36, -0.62, -1.24, -0.42); }, 0.07, lw * 0.7); }
  if (!M.ohneNadel) nadel(c, -0.42, -1.22, 0.56, -0.34);
  c.restore();
}
function lupe(c, lw, o, M, mood) {
  const t = o.t || 0;
  c.save(); c.translate(0.54 + M.lx, 0.05 + M.ly + Math.sin(t * 2.6) * 0.012); c.rotate(M.lDreh); const s = M.lGross; c.scale(s, s);
  const R = 0.47, a = 0.93;
  // Griff
  c.save(); c.rotate(a);
  const griff = q => { q.moveTo(R + 0.16, -0.115); q.lineTo(R + 0.72, -0.15); q.quadraticCurveTo(R + 0.88, 0, R + 0.72, 0.15); q.lineTo(R + 0.16, 0.115); q.closePath(); };
  c.beginPath(); griff(c); line(c, lw * 2.8, "#fff"); c.beginPath(); c.moveTo(R, 0); c.lineTo(R + 0.2, 0); line(c, 0.17 + lw * 2.6, "#fff");
  c.beginPath(); c.moveTo(R, 0); c.lineTo(R + 0.22, 0); c.lineCap = "butt"; line(c, 0.17 + lw * 1.6); line(c, 0.15, F.messing);
  form(c, griff, F.karo, lw * 0.9);
  c.save(); c.beginPath(); griff(c); c.clip(); for (const k of [0.3, 0.42, 0.54]) { c.beginPath(); c.moveTo(R + k, -0.2); c.lineTo(R + k + 0.05, 0.2); line(c, 0.1, INK); line(c, 0.066, F.faden); } c.restore();
  c.beginPath(); griff(c); line(c, lw * 0.9);
  c.restore();
  // Glas
  ring(c, 0, 0, R + 0.075 + lw * 1.5); c.save(); c.clip(); c.restore();
  c.save(); c.beginPath(); c.rect(-4, -4, 8, 8); c.arc(-0.54 / s, -0.05, 1 / s, 0, TAU); c.clip("evenodd"); ring(c, 0, 0, R + 0.05); line(c, 0.13 + lw * 3, "#fff"); c.restore();
  ring(c, 0, 0, R); c.fillStyle = shade(F.haut, 0.42); c.fill();
  c.save(); ring(c, 0, 0, R); c.clip();
  riesenauge(c, lw, o, M, mood);
  c.fillStyle = "rgba(150,225,255,.16)"; c.fillRect(-1, -1, 2, 2);
  c.beginPath(); c.arc(0, 0, R * 0.8, Math.PI * 1.06, Math.PI * 1.36); line(c, 0.075, "rgba(255,255,255,.95)");
  c.beginPath(); c.arc(0, 0, R * 0.8, Math.PI * 1.43, Math.PI * 1.47); line(c, 0.075, "rgba(255,255,255,.95)");
  if (M.glanz > 0 && M.glanz < 1) { const gx = -0.9 + M.glanz * 1.8; c.beginPath(); c.moveTo(gx, -0.6); c.lineTo(gx + 0.16, -0.6); c.lineTo(gx - 0.16, 0.6); c.lineTo(gx - 0.32, 0.6); c.closePath(); c.fillStyle = "rgba(255,255,255,.65)"; c.fill(); }
  c.restore();
  ring(c, 0, 0, R + 0.03); line(c, 0.115 + lw * 1.15); line(c, 0.115, F.messing);
  c.beginPath(); c.arc(0, 0, R + 0.045, Math.PI * 1.05, Math.PI * 1.7); line(c, 0.035, "#fffbe0");
  c.restore();
}
function riesenauge(c, lw, o, M, mood) {
  const y = 0.015;
  if (o.blink) { c.beginPath(); c.moveTo(-0.29, y); c.quadraticCurveTo(0, y + 0.13, 0.29, y); line(c, lw * 1.25); for (const k of [-0.18, 0, 0.18]) { c.beginPath(); c.moveTo(k, y + 0.07); c.lineTo(k * 1.25, y + 0.17); line(c, lw * 0.7); } return; }
  const auge = q => q.ellipse(0, y, 0.315, mood === "sad" ? 0.32 : 0.345, 0, 0, TAU);
  form(c, auge, "#fff", lw * 0.8);
  c.save(); c.beginPath(); auge(c); c.clip();
  const px = 0.075 + M.bx, py = y + (mood === "sad" ? 0.06 : 0.01) + M.by, ir = mood === "angry" ? 0.2 : mood === "happy" ? 0.245 : 0.215;
  ring(c, px, py, ir); c.fillStyle = F.iris; c.fill(); line(c, lw * 0.65);
  c.beginPath(); c.arc(px, py, ir * 0.76, 0.2, Math.PI - 0.2); line(c, 0.045, "#8ff2cf");
  ring(c, px, py, ir * (mood === "angry" ? 0.42 : 0.56)); c.fillStyle = INK; c.fill();
  if (mood === "happy") stern(c, px, py - 0.005, 0.155, "#ffe14d");
  else { ring(c, px - 0.075, py - 0.085, 0.066); c.fillStyle = "#fff"; c.fill(); ring(c, px + 0.07, py + 0.075, 0.03); c.fill(); }
  if (mood === "angry") { c.beginPath(); c.moveTo(-0.5, 0.01); c.lineTo(0.5, -0.29); c.lineTo(0.5, -0.6); c.lineTo(-0.5, -0.6); c.closePath(); c.fillStyle = shade(F.haut, -0.12); c.fill(); line(c, lw * 1.2); }
  if (mood === "sad") { c.beginPath(); c.moveTo(-0.5, -0.24); c.quadraticCurveTo(0, -0.24, 0.5, 0.02); c.lineTo(0.5, -0.6); c.lineTo(-0.5, -0.6); c.closePath(); c.fillStyle = shade(F.haut, -0.08); c.fill(); line(c, lw * 0.9); c.beginPath(); c.ellipse(0, y + 0.31, 0.3, 0.13, 0, 0, TAU); c.fillStyle = "#6fd0ff"; c.fill(); line(c, lw * 0.5); }
  c.restore();
  c.beginPath(); auge(c); line(c, lw * 0.8);
  if (mood === "angry") { c.beginPath(); c.moveTo(-0.4, -0.1); c.quadraticCurveTo(0, -0.27, 0.34, -0.36); line(c, lw * 1.9, shade(F.haar, -0.3)); }
  if (mood !== "angry" && mood !== "sad") for (const k of [-0.95, -0.6, -0.25]) { const a = -Math.PI / 2 + k + 0.6; c.beginPath(); c.moveTo(Math.cos(a) * 0.32, y + Math.sin(a) * 0.345); c.lineTo(Math.cos(a) * 0.405, y + Math.sin(a) * 0.435); line(c, lw * 0.75); }
}
function stern(c, x, y, r, col, lw = 0) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? r * 0.36 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); if (lw) line(c, lw * 2.2); c.fillStyle = col; c.fill(); }

function gesicht(c, lw, o, M, mood) {
  const ex = -0.25, ey = 0.01, es = 0.215;
  c.globalAlpha = 0.42; c.fillStyle = "#ff6f7d"; ring(c, -0.42, 0.37, 0.15); c.fill(); c.globalAlpha = 1;
  c.fillStyle = "#b8683c"; for (const [x, y] of [[-0.49, 0.3], [-0.36, 0.33], [-0.45, 0.42]]) { ring(c, x, y, 0.03); c.fill(); }
  // freies Auge: kneift beim Freuen
  if (o.blink || mood === "happy") { c.beginPath(); if (mood === "happy") c.arc(ex, ey + 0.07, 0.15, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(ex - 0.14, ey); c.lineTo(ex + 0.14, ey); } line(c, lw); }
  else {
    form(c, q => q.ellipse(ex, ey, es * 0.8, es, 0, 0, TAU), "#fff", lw * 0.65);
    c.save(); c.beginPath(); c.ellipse(ex, ey, es * 0.8, es, 0, 0, TAU); c.clip();
    ring(c, ex + 0.055 + M.bx * 0.6, ey + (mood === "sad" ? 0.05 : 0.01) + M.by * 0.6, 0.092); c.fillStyle = INK; c.fill(); ring(c, ex + 0.025 + M.bx * 0.6, ey - 0.03, 0.03); c.fillStyle = "#fff"; c.fill();
    const l = mood === "angry" ? 0.42 : mood === "sad" ? 0.35 : 0.22; c.fillStyle = shade(F.haut, -0.1); c.fillRect(ex - 0.3, ey - 0.3, 0.6, 0.1 + l * 0.4); c.beginPath(); c.moveTo(ex - 0.3, ey - 0.2 + l * 0.4); c.lineTo(ex + 0.3, ey - 0.2 + l * 0.4); line(c, lw); c.restore();
  }
  // Braue
  const [b0, b1] = { "": [-0.27, -0.34], happy: [-0.3, -0.33], sad: [-0.2, -0.36], angry: [-0.36, -0.13] }[mood];
  c.beginPath(); c.moveTo(ex - 0.2, b0); c.quadraticCurveTo(ex, (b0 + b1) / 2 - (mood === "angry" ? 0 : 0.05), ex + 0.17, b1); line(c, lw * 1.6, shade(F.haar, -0.3));
  // Mund, sitzt links neben dem Lupengriff
  const mx = 0.02, my = 0.55; c.beginPath();
  if (M.staunt) form(c, q => q.ellipse(mx, my + 0.03, 0.12, 0.16, 0, 0, TAU), "#7a1f2b", lw * 0.8);
  else if (mood === "happy") {
    const mund = q => { q.moveTo(mx - 0.32, my - 0.09); q.quadraticCurveTo(mx, my + 0.03, mx + 0.27, my - 0.05); q.quadraticCurveTo(mx + 0.14, my + 0.34, mx - 0.05, my + 0.31); q.quadraticCurveTo(mx - 0.27, my + 0.24, mx - 0.32, my - 0.09); q.closePath(); };
    form(c, mund, "#7a1f2b", lw * 0.8); c.save(); c.beginPath(); mund(c); c.clip(); c.beginPath(); c.ellipse(mx, my + 0.3, 0.17, 0.12, 0, 0, TAU); c.fillStyle = "#ff7086"; c.fill(); c.beginPath(); c.moveTo(mx - 0.34, my - 0.07); c.quadraticCurveTo(mx, my + 0.06, mx + 0.3, my - 0.02); line(c, 0.1, "#fff"); c.restore(); c.beginPath(); mund(c); line(c, lw * 0.8);
  } else if (mood === "sad") { c.arc(mx - 0.03, my + 0.2, 0.18, Math.PI * 1.15, Math.PI * 1.85); line(c, lw); }
  else if (mood === "angry") { form(c, q => { q.moveTo(mx - 0.24, my + 0.02); q.lineTo(mx + 0.16, my - 0.06); q.lineTo(mx + 0.18, my + 0.1); q.lineTo(mx - 0.2, my + 0.17); q.closePath(); }, "#fff", lw * 0.8); c.beginPath(); c.moveTo(mx - 0.03, my - 0.02); c.lineTo(mx, my + 0.13); line(c, lw * 0.5); }
  else { c.moveTo(mx - 0.25, my - 0.02); c.quadraticCurveTo(mx - 0.02, my + 0.16, mx + 0.2, my - 0.05); line(c, lw); c.beginPath(); c.moveTo(mx - 0.28, my - 0.06); c.lineTo(mx - 0.22, my + 0.02); line(c, lw * 0.75); }
}

// ---------- Meister-Animation: der Faden verbindet fünf Nadeln zum Stern ----------
const STERN = [0, 1, 2, 3, 4].map(k => { const a = -Math.PI / 2 + k * TAU / 5; return [Math.cos(a) * 2.5, Math.sin(a) * 2.5 + 0.1]; });
const WEG = [0, 2, 4, 1, 3, 0].map(i => STERN[i]);
function meister(c, k, lw, vorn) {
  if (!vorn) {
    const an = sm(k, 0.06, 0.62), voll = sm(k, 0.6, 0.74) * (1 - sm(k, 0.94, 1));
    if (voll > 0) { const g = c.createRadialGradient(0, 0, 0.8, 0, 0, 2.7); g.addColorStop(0, `rgba(255,225,77,${0.75 * voll})`); g.addColorStop(1, "rgba(255,225,77,0)"); c.fillStyle = g; ring(c, 0, 0, 2.7); c.fill(); }
    let rest = an * 5; const P = [WEG[0]];
    for (let i = 0; i < 5 && rest > 0; i++, rest--) { const q = Math.min(1, rest), a = WEG[i], b = WEG[i + 1]; P.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); }
    if (P.length > 1) garn(c, q => P.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)), 0.13, lw * 0.9, true);
    return;
  }
  [0, 2, 4, 1, 3].forEach((i, n) => { const e = back((k - n * 0.112) / 0.12) * (1 - sm(k, 0.94, 1)); if (k > n * 0.112 && e > 0.02) nadel(c, STERN[i][0], STERN[i][1], 0.6 * e, STERN[i][0] * 0.18, n % 2 ? "#22c7e8" : F.faden); });
}
// ---------- Tor-Reaktion: Beweisfoto vom Ball im Netz, mit Nadel angeheftet ----------
function foto(c, k, lw) {
  const e = back(sm(k, 0.36, 0.56)); if (k < 0.36) return;
  c.save(); c.translate(-0.6 - 0.95 * e, -0.55 - 1.65 * e); c.rotate(-0.16 - (1 - e) * 1.2); c.scale(e, e);
  form(c, q => q.rect(-0.62, -0.66, 1.24, 1.42), "#fff", lw * 0.9, true);
  c.fillStyle = "#1f8f56"; c.fillRect(-0.5, -0.54, 1, 0.94);
  c.save(); c.beginPath(); c.rect(-0.5, -0.54, 1, 0.94); c.clip(); c.fillStyle = "#7fd0ff"; c.fillRect(-0.5, -0.54, 1, 0.7);
  c.beginPath(); for (let i = -4; i < 8; i++) { c.moveTo(i * 0.16 - 0.5, -0.54); c.lineTo(i * 0.16, 0.4); c.moveTo(i * 0.16, -0.54); c.lineTo(i * 0.16 - 0.5, 0.4); } line(c, 0.028, "rgba(255,255,255,.95)");
  ring(c, 0.02, -0.04, 0.27); c.fillStyle = "#fff"; c.fill(); line(c, lw * 0.75);
  c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.lineTo(0.02 + Math.cos(a) * 0.11, -0.04 + Math.sin(a) * 0.11); } c.closePath(); c.fillStyle = INK; c.fill();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.beginPath(); c.moveTo(0.02 + Math.cos(a) * 0.11, -0.04 + Math.sin(a) * 0.11); c.lineTo(0.02 + Math.cos(a) * 0.26, -0.04 + Math.sin(a) * 0.26); line(c, 0.045); }
  c.restore(); c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.strokeRect(-0.5, -0.54, 1, 0.94);
  const h = sm(k, 0.66, 0.78); if (h > 0) { c.beginPath(); c.moveTo(-0.16, 0.56); c.lineTo(-0.04, 0.66); if (h > 0.5) c.lineTo(0.2, 0.46); line(c, 0.1, "#17b25a"); }
  c.restore();
  const n = sm(k, 0.54, 0.64); if (n > 0) nadel(c, -1.62, -2.67 - (1 - n) * 0.6, 0.62, 0.15);
}

/** Kopf zeichnen. o: { dir, mood, blink, t, meister, tor } */
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, dir = o.dir || 1, lw = Math.max(2, r * 0.085) / r, k = o.tor, m = o.meister;
  let mood = o.mood || "";
  const M = { zopf: { "": 0, happy: 0.18, sad: -0.32, angry: 0.3 }[mood] ?? 0, mDreh: { sad: 0.05, angry: 0.04 }[mood] || 0, mHoch: mood === "happy" ? 0.03 : 0, lx: 0, ly: mood === "sad" ? 0.06 : 0, lDreh: { sad: 0.12, angry: -0.12, happy: -0.06 }[mood] || 0, lGross: 1, glanz: 0, bx: 0, by: 0 };
  if (m != null) { mood = m > 0.6 ? "happy" : ""; const a = m * 5 / 0.62 * 1.2; if (m < 0.6) { M.bx = Math.cos(a) * 0.06 - 0.04; M.by = Math.sin(a) * 0.08; } M.lGross = 1 + 0.1 * Math.sin(sm(m, 0.6, 0.85) * Math.PI); M.glanz = clamp((m - 0.66) / 0.2, 0, 1); M.zopf = 0.2 * Math.sin(m * TAU * 2); }
  if (k != null) {
    M.staunt = k < 0.3; mood = k < 0.3 ? "" : "happy"; const h = Math.sin(clamp((k - 0.14) / 0.42, 0, 1) * Math.PI);
    M.mHoch = h * 0.62; M.mDreh = -0.3 * h; M.zopf = 0.6 * h; M.lGross = 1 + 0.26 * Math.sin(sm(k, 0, 0.5) * Math.PI); M.glanz = clamp((k - 0.28) / 0.2, 0, 1); M.ohneNadel = k > 0.5;
  }
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  if (m != null) meister(c, m, lw, false);
  if (k != null) foto(c, k, lw);
  zopf(c, lw, o, M);
  ring(c, 0, 0, 1 + lw * 1.4); c.fillStyle = "#fff"; c.fill();
  ring(c, 0, 0, 1); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-0.35 * dir, -0.4, 0.1, 0, 0, 1.05); g.addColorStop(0, shade(F.haut, 0.28)); g.addColorStop(0.7, F.haut); g.addColorStop(1, shade(F.haut, -0.22));
  ring(c, 0, 0, 1 - lw); c.fillStyle = g; c.fill();
  // Haar: fällt hinten am Gesicht herab, Strähne an der Stirn
  c.save(); ring(c, 0, 0, 1 - lw * 0.4); c.clip();
  form(c, q => { q.moveTo(-1.2, -1.2); q.lineTo(1.2, -1.2); q.lineTo(1.2, -0.42); q.quadraticCurveTo(0.6, -0.5, 0.3, -0.62); q.quadraticCurveTo(-0.1, -0.5, -0.5, -0.46); q.quadraticCurveTo(-0.7, -0.1, -0.67, 0.16); q.quadraticCurveTo(-0.68, 0.42, -0.86, 0.6); q.lineTo(-1.2, 0.7); q.closePath(); }, F.haar, lw * 0.8);
  c.beginPath(); c.moveTo(-0.74, -0.3); c.quadraticCurveTo(-0.82, 0.05, -0.8, 0.34); line(c, lw * 0.6, shade(F.haar, 0.45)); c.restore();
  ring(c, 0, 0, 1 - lw * 0.5); line(c, lw);
  gesicht(c, lw, o, M, mood);
  muetze(c, lw, M);
  lupe(c, lw, o, M, mood);
  if (m != null) meister(c, m, lw, true);
  c.restore();
}

// ---------- Super "Roter Faden": Regel ----------
// Nadel 1 über dem Gegner, Nadel 2 hinter ihm am Boden, dann hoch ins Tor. Ist hinter ihm kein Platz, sitzt Nadel 2 vor ihm
// und das letzte Stück führt über seinen Kopf. Die Lage steht beim Schuss fest, danach ändert sie nichts mehr.
export const FADEN = { spann: 0.18, warte: 0.12, tempo: 1750, oben: 130, hinter: 140, vor: 520, rand: 40 };
/** b: Ballort, g: x des Gegners, side: Schussrichtung ±1, feld: { W, G, gl: Torlinie, latte: y der Latte } */
export function fadenPlan(b, g, side, feld, br = 24) {
  const u = v => (v - b.x) * side, L = u(feld.gl), gu = clamp(u(g), 0, L);
  let n2 = gu + FADEN.hinter; if (n2 > L - FADEN.rand) n2 = Math.min(L - FADEN.rand, gu - FADEN.vor);
  n2 = clamp(n2, Math.min(120, L * 0.5), Math.max(L * 0.5, L - FADEN.rand));
  const n1 = n2 > gu ? clamp(gu, n2 * 0.4, n2 - 60) : n2 * 0.5, boden = feld.G - br - 5;
  const oben = Math.max(FADEN.oben, b.y - 40 - n1 * 1.4);   // nahe am Tor flacher
  const P = [[b.x, b.y], [b.x + side * n1, oben], [b.x + side * n2, boden], [feld.gl + side * 12, feld.latte + br + 13]];
  const S = [0]; for (let i = 1; i < 4; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const start = FADEN.spann * 3 + FADEN.warte;
  return { P, S, side, start, ende: start + S[3] / FADEN.tempo };
}
/** Ballort zur Zeit s nach dem Schuss */
export function fadenPos(p, s) { return fadenOrt(p, clamp((s - p.start) * FADEN.tempo, 0, p.S[3])); }
export function fadenOrt(p, w) { let i = 1; while (i < 3 && w > p.S[i]) i++; const q = clamp((w - p.S[i - 1]) / (p.S[i] - p.S[i - 1] || 1), 0, 1), a = p.P[i - 1], b = p.P[i]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; }

/** Spur: Faden, Nadeln und nummerierte Beweiskarten. o: { s: Zeit, t, hinten: true nur Faden und Karten, riss: Weg der Abwehr } */
export function drawFaden(c, p, o) {
  const { s } = o, lw = 5, weg = clamp((s - p.start) * FADEN.tempo, 0, p.S[3]);
  c.save(); c.lineJoin = c.lineCap = "round";
  const span = clamp(s / FADEN.spann, 0, 3), teil = Math.min(2, Math.floor(span)), bis = p.S[teil] + (p.S[teil + 1] - p.S[teil]) * sm(span - teil);
  const zieh = (von, zu) => { const A = fadenOrt(p, von), Z = fadenOrt(p, zu), Q = [A]; for (let i = 1; i < 3; i++) if (p.S[i] > von && p.S[i] < zu) Q.push(p.P[i]); Q.push(Z); return q => Q.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); };
  // Rest des Fadens vor dem Ball (gespannt), hinter ihm fällt er aus und bleibt als Leuchtspur
  if (weg > 0) {
    const von = Math.max(0, weg - 470), n = 30, Q = [];
    c.lineCap = "butt"; for (let i = 0; i < 10; i++) { c.beginPath(); zieh(von + (weg - von) * i / 10, von + (weg - von) * (i + 1) / 10)(c); c.lineWidth = 8 + 38 * (i + 1) / 10; c.strokeStyle = `rgba(255,255,255,${0.8 * (i + 1) / 10})`; c.stroke(); } c.lineCap = "round";
    for (let i = 0; i <= n; i++) { const w = von + (weg - von) * i / n, A = fadenOrt(p, Math.max(0, w - 4)), Z = fadenOrt(p, w + 4), d = Math.hypot(Z[0] - A[0], Z[1] - A[1]) || 1, h = (1 - i / n) ** 0.8 * 40 * Math.min(1, (weg - von) / 300) * Math.sin(i * 0.95 + s * 30); Q.push([(A[0] + Z[0]) / 2 - (Z[1] - A[1]) / d * h, (A[1] + Z[1]) / 2 + (Z[0] - A[0]) / d * h]); }
    garn(c, q => { q.moveTo(...Q[0]); for (let i = 1; i < n; i++) q.quadraticCurveTo(...Q[i], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); q.lineTo(...Q[n]); }, 9, lw);
  }
  if (o.riss) { const [x, y] = fadenOrt(p, weg); for (const [a, l] of [[-2.5, 70], [-1.7, 86], [-0.9, 74], [0.2, 60], [2.7, 58]]) { c.beginPath(); c.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); line(c, 15); line(c, 7, "#ffe14d"); } }
  if (bis > weg) garn(c, zieh(weg, bis), 10, lw);
  const f = p.side;
  [1, 2, 3].forEach(i => {
    const da = back((s - FADEN.spann * i + 0.05) / 0.12); if (s < FADEN.spann * i - 0.05) return;
    const [x, y] = p.P[i], vorbei = weg >= p.S[i] - 2 && s > p.start; c.save(); c.translate(x, y); c.scale(da * 1.3, da * 1.3);
    if (i === 1) { c.save(); c.translate(0, -6); c.rotate(0.05 * f); karte(c, 0, 0, i, lw); c.restore(); nadel(c, 0, 0, 34, 0.12 * f); }
    else if (i === 2) { aufsteller(c, f * 62, 28, i, lw); nadel(c, 0, 6, 34, -0.5 * f); }
    else { ring(c, 0, 0, 24); line(c, 13); line(c, 6, "#ffe14d"); nadel(c, 0, 0, 28, 0.5 * f); }
    if (vorbei) { const e = weg - p.S[i]; if (e < 260) { const z = 66 - e * 0.15; stern(c, 0, 0, z, "#ffe14d", 5); stern(c, 0, 0, z * 0.55, "#fff"); } }
    c.restore();
  });
  c.restore();
}
/** Preis der Abwehr: der Faden wickelt sich um den Kopf und zieht ihn zur letzten Nadel (nx, ny); k: 0..1 */
export function drawRuck(c, x, y, r, nx, ny, k) {
  const a = Math.atan2(ny - y, nx - x);
  garn(c, q => { q.moveTo(nx, ny); q.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); }, 10, 5);
  for (let i = 0; i < Math.ceil(3 * k); i++) garn(c, q => q.ellipse(x, y + r * (0.3 + i * 0.24), r * (1.03 - i * 0.12), r * 0.16, -0.12, 0, Math.PI), 9, 5);
}
const ZIFFER = { 1: q => { q.moveTo(-7, -9); q.lineTo(2, -16); q.lineTo(2, 15); }, 2: q => { q.moveTo(-9, -8); q.bezierCurveTo(-8, -20, 11, -19, 9, -6); q.quadraticCurveTo(7, 2, -10, 15); q.lineTo(11, 15); } };
function karte(c, x, y, n, lw) { c.save(); c.translate(x, y); form(c, q => q.rect(-38, -12, 76, 82), F.papier, lw, true); c.translate(0, 38); c.scale(1.35, 1.35); c.beginPath(); ZIFFER[n](c); line(c, 6.5); c.restore(); }
function aufsteller(c, x, y, n, lw) { c.save(); c.translate(x, y); form(c, q => { q.moveTo(-32, 0); q.lineTo(-20, -58); q.lineTo(20, -58); q.lineTo(32, 0); q.closePath(); }, "#ffd43b", lw, true); c.translate(0, -28); c.beginPath(); ZIFFER[n](c); line(c, 6.5); c.restore(); }
