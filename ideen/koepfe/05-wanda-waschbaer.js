// Wanda Waschbär: Ringelschwanz als Schnörkel, Schaumhäubchen, Diebesmaske. Super: Sie klaut dem Gegner den Schuh zum Waschen.
import * as K from "../kit.js";
const { INK, G, TAU, at, ell, inside, lin, linX, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.13;                                          // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1)
const FELL = { "": ["#b9c8e6", "#8093be", "#586a99"], happy: ["#c6d6f2", "#8ca2d0", "#6076aa"], sad: ["#a3b0c9", "#7484a6", "#526080"], angry: ["#aab4dc", "#6d78b0", "#454f86"] };
const MASKE = "#1c2340", HELL = "#f4f8ff";

// ---------- Schwanz: Mittellinie aus Stützpunkten, Breite je Ort, Ringe quer ----------
function linie(p, n = 60) {
  const q = [], m = p.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n * m, k = Math.min(m - 1, Math.floor(u)), f = u - k, a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(m, k + 2)];
    q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)));
  }
  return q;
}
const BREIT = u => 0.15 + 0.19 * K.smooth(u * 1.7) - (u > 0.8 ? 0.2 * ((u - 0.8) / 0.2) ** 2 : 0);
/** Weiche Form aus Kreisen entlang der Mittellinie; zotteln: [Ort 0..1, Seite, Länge], höchstens drei bewusste Fellzacken */
function schwanz(c, p, { dick = 1, ton = "", zotteln = [] } = {}) {
  const roh = linie(p, 160), f = FELL[ton], n = 72, len = [0], m = [];
  for (let i = 1; i < roh.length; i++) len.push(len[i - 1] + Math.hypot(roh[i][0] - roh[i - 1][0], roh[i][1] - roh[i - 1][1]));
  for (let i = 0, k = 0; i <= n; i++) { const z = len[160] * i / n; while (k < 159 && len[k + 1] < z) k++; const u = (z - len[k]) / (len[k + 1] - len[k] || 1); m.push([0, 1].map(j => roh[k][j] + (roh[k + 1][j] - roh[k][j]) * u)); }
  const richt = i => { const a = m[Math.max(0, i - 2)], b = m[Math.min(n, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const breit = i => (BREIT(i / n) - L / 2) * dick, ort = (i, q, v = 0) => { const k = Math.max(0, Math.min(n, Math.round(i))), [x, y] = richt(k), w = breit(k) * q; return [m[k][0] - y * w + x * v, m[k][1] + x * w + y * v]; };
  const form = c => {
    m.forEach(([x, y], i) => { const r = breit(i); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); });
    for (const [u, sd, l] of zotteln) { const i = u * n, q = [ort(i - 6, sd * 0.7), ort(i - 1, sd * 1.25), ort(i + 2, sd, l), ort(i + 3, sd * 0.9), ort(i + 5, sd * 0.6)]; q[2] = ort(i, sd * (1 + l * 2.6), l); if (sd > 0) q.reverse(); c.moveTo(...q[0]); c.quadraticCurveTo(...q[1], ...q[2]); c.quadraticCurveTo(...q[3], ...q[4]); c.closePath(); }
  };
  c.lineJoin = "round"; c.beginPath(); form(c); strich(c, WEISS + L, "#fff"); strich(c, L * 2, INK); c.fillStyle = f[1]; c.fill();
  c.save(); c.clip();
  const zug = (q, w, col, a = 0, b = n) => { c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(...ort(i, q)); strich(c, w, col); };
  zug(0.62, 0.17 * dick, f[0]); zug(-0.85, 0.17 * dick, f[2]);
  for (const a of [10, 24, 38, 52, 66]) { const b = a + 7; c.beginPath(); c.moveTo(...ort(a, 2)); c.quadraticCurveTo(...ort(a + 2.5, 0), ...ort(a, -2)); if (a > 60) { c.lineTo(...ort(n, -3, 0.5)); c.lineTo(...ort(n, 3, 0.5)); } else { c.lineTo(...ort(b, -2)); c.quadraticCurveTo(...ort(b + 2.5, 0), ...ort(b, 2)); } c.closePath(); c.fillStyle = MASKE; c.fill(); }
  zug(0.6, 0.045, "rgba(255,255,255,.4)", 8, 66);
  c.restore();
}
// ---------- Schaum: Kreise mit gemeinsamer Kontur ----------
function schaum(c, k, lw = L, weiss = WEISS) {
  const alle = (d = 0, dx = 0, dy = 0) => { c.beginPath(); for (const [x, y, r] of k) { c.moveTo(x + dx + r + d, y + dy); c.arc(x + dx, y + dy, Math.max(0.01, r + d), 0, TAU); } };
  if (weiss) { alle(weiss / 2); c.fillStyle = "#fff"; c.fill(); }
  alle(lw / 2); c.fillStyle = INK; c.fill(); alle(-lw / 2); c.fillStyle = "#7fe0cb"; c.fill();
  c.save(); alle(-lw / 2); c.clip();
  for (const [x, y, r] of k) { c.fillStyle = "#c9f8ea"; c.beginPath(); c.arc(x - r * 0.1, y - r * 0.16, r * 0.93, 0, TAU); c.fill(); }
  for (const [x, y, r] of k) { c.fillStyle = "#fbfffd"; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.28, r * 0.68, 0, TAU); c.fill(); }
  for (const [x, y, r] of k) if (r > lw * 2.3) { c.beginPath(); c.arc(x, y, r * 0.66, 0.5, 1.7); strich(c, lw * 0.5, "#8fe6d3"); }
  c.restore();
}
/** Zusammengesackter Schaum: ein breiter Klecks, der über die Stirn läuft und tropft */
function klecks(c, t) {
  const p = c => {
    c.moveTo(-0.78, -0.78); c.bezierCurveTo(-0.92, -1.06, -0.6, -1.2, -0.4, -1.12); c.bezierCurveTo(-0.3, -1.36, 0.06, -1.36, 0.16, -1.2); c.bezierCurveTo(0.36, -1.32, 0.62, -1.2, 0.62, -1.04); c.bezierCurveTo(0.86, -1.04, 0.98, -0.82, 0.94, -0.6);
    c.bezierCurveTo(0.98, -0.4, 0.98, -0.24, 0.88, -0.22); c.bezierCurveTo(0.76, -0.22, 0.76, -0.4, 0.74, -0.54); c.bezierCurveTo(0.68, -0.7, 0.56, -0.7, 0.48, -0.64); c.bezierCurveTo(0.36, -0.54, 0.2, -0.6, 0.12, -0.72); c.bezierCurveTo(0, -0.62, -0.12, -0.64, -0.18, -0.7);
    c.bezierCurveTo(-0.22, -0.5, -0.24, -0.4, -0.34, -0.4); c.bezierCurveTo(-0.46, -0.42, -0.42, -0.56, -0.46, -0.68); c.bezierCurveTo(-0.58, -0.6, -0.74, -0.64, -0.78, -0.78); c.closePath();
  };
  c.beginPath(); p(c); strich(c, WEISS, "#fff"); shape(c, p, "#7fe0cb", INK, L);
  inside(c, p, () => { c.save(); c.translate(-0.03, -0.07); shape(c, p, "#c9f8ea", null); c.restore(); for (const [x, y, a, b] of [[-0.56, -0.96, 0.2, 0.13], [-0.14, -1.1, 0.24, 0.16], [0.36, -1.02, 0.24, 0.16], [0.74, -0.82, 0.13, 0.15]]) shape(c, ell(x, y, a, b), "#fbfffd", null); for (const [x, y] of [[-0.3, -0.84], [0.22, -0.88], [0.6, -0.8]]) { c.beginPath(); c.arc(x, y, 0.13, 0.4, 2.2); strich(c, 0.045, "#7fe0cb"); } });
  shape(c, p, null, INK, L);
}
function blase(c, x, y, r, lw = 0.05) {
  c.fillStyle = "rgba(214,255,248,.72)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.beginPath(); c.arc(x, y, r * 0.8, 0.2, 1.9); strich(c, r * 0.26, "rgba(255,150,220,.75)"); c.beginPath(); c.arc(x, y, r * 0.8, 2, 3.4); strich(c, r * 0.22, "rgba(120,220,255,.9)"); c.restore();
  c.beginPath(); c.arc(x, y, r, 0, TAU); strich(c, lw, INK); c.beginPath(); c.arc(x, y, r * 0.6, 3.5, 4.5); strich(c, r * 0.24, "#fff");
}
// ---------- Kopf ----------
const spiegeln = (c, fn) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); fn(s); c.restore(); } };
function umriss(m) {
  const w = m === "angry" ? 1 : 0, h = m === "sad" ? 0.12 : 0;
  const re = [[1.32 + w * 0.12, 0.12 - w * 0.2 + h], [1.11, 0.3], [1.26 + w * 0.12, 0.54 + h], [0.96, 0.62], [0.9 + w * 0.14, 0.95 + h * 0.6], [0.56, 0.97]];
  return c => {
    c.moveTo(0, -1.08);
    if (w) { c.lineTo(0.62, -0.98); c.lineTo(0.98, -1.0); c.lineTo(0.94, -0.7); c.lineTo(1.36, -0.6); c.lineTo(1.08, -0.3); } else c.bezierCurveTo(0.6, -1.1, 1.06, -0.66, 1.1, -0.16);
    const seite = s => { let v = [1.1, -0.16]; re.forEach((q, i) => { v = q; const p = i ? re[i - 1] : [1.08, -0.2], tip = i % 2 === 0; c.quadraticCurveTo(s * (tip ? p[0] + 0.02 : q[0] + 0.06), tip ? q[1] - 0.12 : p[1] + 0.04, s * q[0], q[1]); }); return v; };
    seite(1); c.quadraticCurveTo(0.3, 1.13, 0, 1.13); c.quadraticCurveTo(-0.3, 1.13, -0.6, 0.95);
    for (let i = re.length - 2; i >= 0; i--) { const q = re[i], p = re[i + 1], tip = i % 2 === 0; c.quadraticCurveTo(-(tip ? p[0] + 0.06 : q[0] + 0.02), tip ? q[1] + 0.04 : p[1] - 0.12, -q[0], q[1]); }
    c.quadraticCurveTo(-1.12, -0.04, -1.1, -0.16);
    if (w) { c.lineTo(-1.08, -0.3); c.lineTo(-1.36, -0.6); c.lineTo(-0.94, -0.7); c.lineTo(-0.98, -1.0); c.lineTo(-0.62, -0.98); } else c.bezierCurveTo(-1.06, -0.66, -0.6, -1.1, 0, -1.08);
    c.closePath();
  };
}
const POSE = {
  "": [[-0.3, 0.8], [-0.98, 0.72], [-1.24, 0.2], [-1.2, -0.45], [-1.24, -1.0], [-1.0, -1.44], [-0.58, -1.46], [-0.42, -1.14]],
  happy: [[-0.3, 0.75], [-0.95, 0.6], [-1.16, 0.0], [-1.02, -0.6], [-1.18, -1.1], [-1.08, -1.58], [-0.72, -1.82], [-0.34, -1.72]],
  angry: [[-0.3, 0.7], [-0.95, 0.5], [-1.16, 0], [-1.12, -0.5], [-1.08, -0.95], [-1.0, -1.35], [-0.9, -1.8]],
  sad: [[-1.1, 0.72], [-0.7, 1.04], [-0.1, 1.17], [0.55, 1.14], [1.04, 0.92], [1.26, 0.46], [1.29, -0.06], [1.17, -0.52]],
  lauf: [[-0.6, 0.5], [-1.2, 0.66], [-1.75, 0.5], [-2.15, 0.1], [-2.3, -0.42], [-2.12, -0.9], [-1.72, -1.0]],
};
const HAUBE = {
  "": [[-0.52, -0.98, 0.22], [0.62, -0.96, 0.2], [-0.2, -1.08, 0.31], [0.26, -1.08, 0.33], [0.04, -1.36, 0.25], [0.16, -1.6, 0.13]],
  happy: [[-0.54, -1.0, 0.24], [0.64, -0.98, 0.22], [-0.2, -1.12, 0.33], [0.28, -1.12, 0.35], [0.06, -1.44, 0.27], [0.24, -1.7, 0.15]],
  angry: [[-0.62, -0.92, 0.27], [0.7, -0.86, 0.27], [-0.84, -0.6, 0.16], [0.92, -0.52, 0.2], [0.98, -0.22, 0.13], [-0.2, -1.12, 0.38], [0.36, -1.12, 0.38], [-0.4, -1.46, 0.26], [0.1, -1.6, 0.34], [0.52, -1.46, 0.24], [0.26, -1.95, 0.16]],
};
function ohren(c, m) {
  const f = FELL[m], [x, y, rot] = m === "sad" ? [1.0, -0.62, 1.0] : m === "angry" ? [0.86, -0.98, -0.1] : [0.84, -0.86, 0.35], o = (d = 0) => c => { spiegelnPfad(c, x, y, 0.36 - d, 0.42 - d, rot); };
  c.beginPath(); o()(c); strich(c, WEISS, "#fff"); shape(c, o(), f[1], INK, L); shape(c, o(0.13), MASKE, null);
  for (const s of [-1, 1]) shape(c, ell(s * (x - 0.02), y + 0.1, 0.13, 0.16, s * rot), "#ff9db0", null);
}
const spiegelnPfad = (c, x, y, a, b, rot) => { for (const s of [-1, 1]) { c.moveTo(s * x + a * Math.cos(s * rot), y + a * Math.sin(s * rot)); c.ellipse(s * x, y, a, b, s * rot, 0, TAU); } };
function kopf(c, m, o) {
  const f = FELL[m], u = umriss(m), t = o.t || 0;
  if (m !== "sad") schwanz(c, o.lauf ? POSE.lauf.map(([x, y], i) => [x, y + Math.sin(t * 9 - i) * 0.05 * i / 3]) : POSE[m].map(([x, y], i) => [x + Math.sin(t * 2.4 + i * 0.5) * 0.012 * i, y]), { ton: m, zotteln: o.lauf ? [] : m === "angry" ? [[0.45, -1, 0.2], [0.63, -1, 0.22], [0.81, -1, 0.22]] : [], dick: o.lauf ? 1.06 : m === "angry" ? 1.1 : 0.95 });
  ohren(c, m);
  c.beginPath(); u(c); strich(c, WEISS, "#fff"); ohren2(c, m);
  shape(c, u, lin(c, -1.1, 1.1, [[0, f[0]], [0.45, f[1]], [1, f[2]]]), INK, L);
  inside(c, u, () => {
    // helle Backen und Schnauze
    shape(c, ell(F, 0.98, 1.0, 0.6), "#dfe8f8", null);
    spiegeln(c, s => { const d = s * F * 0.8; shape(c, c => { c.moveTo(0.5 + d, 0.5); c.quadraticCurveTo(1.05, 0.62, 1.6, 0.42); c.lineTo(1.6, 0.8); c.quadraticCurveTo(1, 0.95, 0.5, 0.8); c.closePath(); }, "#dfe8f8", null); });
    c.save(); c.translate(F, 0);
    // Stirnstreifen
    shape(c, c => { c.moveTo(-0.13, -1.2); c.quadraticCurveTo(-0.06, -0.6, -0.1, -0.2); c.lineTo(0.1, -0.2); c.quadraticCurveTo(0.06, -0.6, 0.13, -1.2); c.closePath(); }, MASKE, null);
    // weiße Brauenbögen, darunter die Maske
    const wut = m === "angry" ? 1 : 0, leid = m === "sad" ? 1 : 0;
    spiegeln(c, s => {
      const b = !m && s > 0 ? -0.1 : 0;
      shape(c, c => { c.moveTo(0.08, -0.2 + wut * 0.1 - leid * 0.22); c.bezierCurveTo(0.14, -0.62 + b + wut * 0.24 - leid * 0.1, 0.62, -0.84 + b, 1.1, -0.24 - wut * 0.36 + leid * 0.22); c.lineTo(1.3, 0.1); c.lineTo(0.1, 0.1); c.closePath(); }, HELL, null);
      shape(c, c => { c.moveTo(0, -0.14 + wut * 0.08); c.bezierCurveTo(0.12, -0.5 + b + wut * 0.24, 0.6, -0.56 + b - wut * 0.02, 0.86, -0.14 - wut * 0.18); c.bezierCurveTo(1.02, 0.06, 1.24, 0.14, 1.6, 0.16); c.lineTo(1.5, 0.46); c.bezierCurveTo(1.1, 0.6, 0.72, 0.5, 0.5, 0.36); c.bezierCurveTo(0.34, 0.26, 0.2, 0.14, 0, 0.2); c.closePath(); }, MASKE, null);
      c.beginPath(); c.moveTo(0.5, 0.42); c.bezierCurveTo(0.72, 0.56, 1.1, 0.66, 1.5, 0.5); strich(c, 0.07, HELL);
    });
    shape(c, c => c.rect(-0.05, -0.2, 0.1, 0.42), MASKE, null); shape(c, ell(0, 0.52, 0.45, 0.4), HELL, null); shape(c, ell(0, 0.84, 0.36, 0.14), "rgba(150,170,210,.35)", null);
    c.restore();
    c.beginPath(); c.arc(0, 0.02, 1.0, -2.75, -2.2); strich(c, 0.07, "rgba(255,255,255,.5)");
  });
  c.beginPath(); u(c); strich(c, L, INK);
}
function ohren2(c, m) { const f = FELL[m], [x, y, rot] = m === "sad" ? [1.0, -0.62, 1.0] : m === "angry" ? [0.86, -0.98, -0.1] : [0.84, -0.86, 0.35]; shape(c, c => spiegelnPfad(c, x, y, 0.36, 0.42, rot), f[1], INK, L); shape(c, c => spiegelnPfad(c, x, y, 0.24, 0.3, rot), MASKE, null); for (const s of [-1, 1]) shape(c, ell(s * (x - 0.04), y + 0.08, 0.13, 0.17, s * rot), "#ff9db0", null); }
function augen(c, m, o) {
  const y = -0.04, look = o.look ?? 0;
  for (const s of [-1, 1]) {
    const x = F + s * 0.36;
    if (m === "happy" || o.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.13, 0.21, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(x - 0.18, y); c.lineTo(x + 0.18, y); } strich(c, 0.12, "#fff"); continue; }
    const a = 0.25, b = m === "sad" ? 0.3 : 0.29, e = ell(x, y, a, b);
    shape(c, e, "#fff", INK, 0.05);
    inside(c, e, () => {
      const px = x + (m === "sad" ? 0.01 : m ? 0.05 * Math.cos(look) - s * 0.03 : 0.1), py = m === "sad" ? y + 0.02 : y + (m ? 0.04 : 0.05), pr = m === "sad" ? 0.2 : m ? 0.12 : 0.17;
      shape(c, ell(px, py, pr, pr * 1.1), INK, null); shape(c, ell(px - pr * 0.35, py - pr * 0.42, pr * 0.36), "#fff", null); shape(c, ell(px + pr * 0.4, py + pr * 0.42, pr * 0.18), "#fff", null);
      if (m === "sad") { shape(c, ell(x, y + 0.27, 0.26, 0.09), "rgba(140,225,255,.9)", null); }
      if (!m) { const ly = s < 0 ? -0.09 : -0.17; c.fillStyle = "#5d6d99"; c.beginPath(); c.moveTo(x - 0.4, y - 0.4); c.lineTo(x + 0.4, y - 0.4); c.lineTo(x + 0.4, y + ly + 0.03); c.lineTo(x - 0.4, y + ly - 0.03); c.fill(); c.beginPath(); c.moveTo(x - 0.3, y + ly - 0.03); c.lineTo(x + 0.3, y + ly + 0.03); strich(c, 0.06, INK); }
      if (m === "angry") { c.fillStyle = MASKE; c.beginPath(); c.moveTo(x - s * 0.3, y + 0.0); c.lineTo(x + s * 0.3, y - 0.24); c.lineTo(x + s * 0.3, y - 0.5); c.lineTo(x - s * 0.3, y - 0.5); c.fill(); }
    });
  }
}
function schnauze(c, m, o) {
  const x = F + 0.03;
  shape(c, c => { c.moveTo(x - 0.17, 0.25); c.quadraticCurveTo(x, 0.16, x + 0.17, 0.25); c.quadraticCurveTo(x + 0.13, 0.42, x, 0.45); c.quadraticCurveTo(x - 0.13, 0.42, x - 0.17, 0.25); c.closePath(); }, INK, INK, 0.03); shape(c, ell(x - 0.05, 0.27, 0.06, 0.03), "#fff", null);
  if (m === "sad") {                                                                 // zitternde Mundlinie
    c.beginPath(); c.moveTo(x, 0.45); c.lineTo(x, 0.54); strich(c, 0.05, INK);
    c.beginPath(); c.moveTo(x - 0.34, 0.75); for (let i = 1; i <= 24; i++) { const u = i / 24; c.lineTo(x - 0.34 + u * 0.68, 0.75 - Math.sin(u * Math.PI) * 0.13 + Math.sin(u * TAU * 3 + (o.t || 0) * 12) * 0.035); } strich(c, L, INK); return;
  }
  const zahn = (a, b, g = 1) => shape(c, c => { c.moveTo(a - 0.07 * g, b); c.lineTo(a + 0.07 * g, b); c.lineTo(a + 0.01, b + 0.17 * g); c.closePath(); }, "#fff", INK, 0.045);
  if (m === "happy") {
    const p = c => { c.moveTo(x - 0.34, 0.52); c.quadraticCurveTo(x, 0.62, x + 0.36, 0.5); c.bezierCurveTo(x + 0.34, 1.04, x - 0.28, 1.06, x - 0.34, 0.52); c.closePath(); };
    shape(c, p, "#8a1f3a", null); inside(c, p, () => { shape(c, ell(x, 0.98, 0.24, 0.17), "#ff7a92", null); }); shape(c, p, null, INK, 0.075); zahn(x + 0.2, 0.55, 1.15); zahn(x - 0.2, 0.56, 0.85);
    const g = 0.2 + 0.03 * Math.sin((o.t || 0) * 5); shape(c, star(x + 0.33, 0.7, g, 0.05, 4), "#fff", INK, 0.045); c.beginPath(); star(x + 0.33, 0.7, g * 0.86, 0.05, 4)(c); c.fillStyle = "#fff"; c.fill();
  } else if (m === "angry") {
    const p = c => { c.moveTo(x - 0.34, 0.8); c.quadraticCurveTo(x - 0.3, 0.55, x, 0.56); c.quadraticCurveTo(x + 0.32, 0.55, x + 0.36, 0.78); c.quadraticCurveTo(x, 0.92, x - 0.34, 0.8); c.closePath(); };
    shape(c, p, "#fff", null); inside(c, p, () => { for (const d of [-0.22, -0.08, 0.06, 0.2]) { c.beginPath(); c.moveTo(x + d, 0.5); c.lineTo(x + d, 1); strich(c, 0.035, INK); } c.beginPath(); c.moveTo(x - 0.4, 0.71); c.lineTo(x + 0.4, 0.71); strich(c, 0.035, INK); }); shape(c, p, null, INK, 0.075);
  } else {
    c.beginPath(); c.moveTo(x, 0.45); c.lineTo(x, 0.56); strich(c, 0.05, INK);
        c.beginPath(); c.moveTo(x - 0.22, 0.6); c.quadraticCurveTo(x + 0.06, 0.74, x + 0.3, 0.55); c.quadraticCurveTo(x + 0.37, 0.5, x + 0.36, 0.42); strich(c, L * 0.95, INK);
    zahn(x + 0.17, 0.665, 1.25);
  }
}
const stil = {
  face: {
    eye: "shades", brow: "none", blush: false,                                       // Gesicht zeichnet der Stil ganz selbst
    under(c, ch, x, y, r, dir, lw, o, P) { at(c, x, y, 0, r * dir, () => kopf(c, P.mood, o), r); },
    mouth(c, ch, x, y, r, dir, lw, o, P) { const q = { ...o, look: dir > 0 ? P.look : Math.PI - P.look }; at(c, x, y, 0, r * dir, () => { augen(c, P.mood, q); schnauze(c, P.mood, q); }, r); },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || (o.effort ? "angry" : ""), t = o.t || 0;
    at(c, x, y, 0, r * dir, () => {
      if (!o.lauf) {
        if (m === "sad") klecks(c, t); else schaum(c, HAUBE[m]);
        if (m === "happy") for (const [a, b, g] of [[1.26, -0.5, 0.11], [1.18, -1.2, 0.2], [0.74, -1.62, 0.13], [1.38, -0.82, 0.08]]) { const w = Math.sin(t * 2 + a * 9) * 0.04; c.beginPath(); c.arc(a, b + w, g, 0, TAU); strich(c, 0.17, "#fff"); blase(c, a, b + w, g); }
        if (m === "angry") for (const [a, b, g] of [[0.72, -1.86, 0.09], [-0.14, -2.0, 0.07], [1.18, -0.98, 0.1]]) schaum(c, [[a, b + Math.sin(t * 6 + a * 5) * 0.04, g]], 0.06, 0.14);
      }
      if (m === "sad") {
        schwanz(c, POSE.sad.map(([x, y], i) => [x + Math.sin(t * 2) * 0.012 * i, y]), { ton: "sad", dick: 0.86 });
        const q = c => { c.moveTo(F - 0.52, 0.2); c.bezierCurveTo(F - 0.36, 0.42, F - 0.42, 0.56, F - 0.54, 0.56); c.bezierCurveTo(F - 0.68, 0.56, F - 0.7, 0.42, F - 0.52, 0.2); }; shape(c, q, "#9fe6ff", INK, 0.05); shape(c, ell(F - 0.58, 0.44, 0.03, 0.05), "#fff", null);
      }
    }, r);
  },
};

// ---------- Super ----------
/** Zinkwanne voll Schaum, daraus ragt der türkise Schuh; 0,0 = Boden der Wanne */
function wanne(c, t) {
  schaum(c, [[-70, -78, 30], [-28, -98, 36], [70, -84, 32], [34, -92, 30]], 6, 0);
  K.drawWornShoe(c, undefined, 4, -138, 74, -1, "#22d3ee", 0.6 + Math.sin(t * 9) * 0.05, t);
  schaum(c, [[-92, -66, 20], [-58, -72, 25], [-20, -74, 27], [22, -72, 28], [62, -72, 25], [94, -66, 19]], 6, 0);
  const w = c => { c.moveTo(-104, -60); c.lineTo(104, -60); c.lineTo(82, 0); c.quadraticCurveTo(0, 12, -82, 0); c.closePath(); };
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 102, -36, 15, 13, 0, 0, TAU); strich(c, 15, INK); strich(c, 7, "#c4cfdf"); }
  shape(c, w, linX(c, -104, 104, [[0, "#8b9ab5"], [0.25, "#eef4fb"], [0.5, "#b4c1d4"], [0.8, "#8494b0"], [1, "#6c7b99"]]), INK, 6);
  inside(c, w, () => { for (const y of [-40, -18]) { c.beginPath(); c.moveTo(-110, y); c.quadraticCurveTo(0, y + 10, 110, y); strich(c, 4, "rgba(60,75,110,.55)"); c.beginPath(); c.moveTo(-110, y + 5); c.quadraticCurveTo(0, y + 15, 110, y + 5); strich(c, 3, "rgba(255,255,255,.7)"); } });
  shape(c, K.box(-110, -70, 220, 16, 8), "#dbe5f1", INK, 5);
  for (const [x, y, g] of [[-150, -196, 24], [-128, -128, 14]]) shape(c, star(x, y, g * (1 + 0.12 * Math.sin(t * 5 + x)), g * 0.34, 4), "#fff", INK, 9), shape(c, star(x, y, g * (1 + 0.12 * Math.sin(t * 5 + x)), g * 0.34, 4), "#fff", "#fff", 2);
  for (const [x, l] of [[-64, 26], [48, 34]]) { shape(c, c => { c.moveTo(x - 13, -74); c.lineTo(x - 13, -60 + l * 0.6); c.quadraticCurveTo(x, -44 + l, x + 13, -60 + l * 0.6); c.lineTo(x + 13, -74); }, "#f6fffc", INK, 5); }
}
/** Ringelsocke als klare Fußform: Bündchen, Ferse, Spitze nach links; aus dem Loch schaut ein Zeh. 0,0 = über der Sohle */
function socke(c, t) {
  const s = c => { c.moveTo(12, -56); c.lineTo(64, -56); c.bezierCurveTo(63, -30, 78, -14, 72, 4); c.bezierCurveTo(66, 21, 46, 20, 28, 19); c.lineTo(-48, 20); c.bezierCurveTo(-86, 20, -88, -28, -52, -31); c.bezierCurveTo(-22, -33, 12, -30, 12, -56); c.closePath(); };
  const bund = K.box(4, -72, 68, 27, 9), rot = "#ef3e4a";
  for (const p of [s, bund]) { c.beginPath(); p(c); strich(c, 19, "#fff"); }
  shape(c, s, lin(c, -50, 16, [[0, "#ffe05a"], [1, "#ffbf2a"]]), INK, 6);
  inside(c, s, () => {
    c.beginPath(); c.moveTo(4, -30); c.quadraticCurveTo(38, -20, 72, -30); strich(c, 11, rot);
    for (const x of [-26, -2]) { c.beginPath(); c.moveTo(x + 4, -44); c.quadraticCurveTo(x - 6, -8, x + 3, 28); strich(c, 11, rot); }
    shape(c, ell(66, 14, 26, 25), rot, INK, 4.5);
    shape(c, c => { c.moveTo(-46, -50); c.quadraticCurveTo(-58, -6, -46, 34); c.lineTo(-100, 34); c.lineTo(-100, -50); c.closePath(); }, rot, INK, 4.5);
    c.beginPath(); c.moveTo(-72, 17); c.lineTo(62, 17); strich(c, 8, "rgba(130,20,60,.28)");
  });
  shape(c, s, null, INK, 6);
  shape(c, bund, rot, INK, 6); for (const x of [18, 31, 44, 57]) { c.beginPath(); c.moveTo(x, -65); c.lineTo(x, -53); strich(c, 4, "rgba(110,10,50,.55)"); }
  // rundes Loch in der Spitze, darin wackelt ein kleiner Zeh mit Nagel
  shape(c, ell(-65, -9, 11.5, 11.5), "#4a1830", INK, 4.5);
  at(c, -66, -8, Math.sin(t * 7) * 0.16, 1, () => { const z = ell(-10, 0, 13, 8.5); shape(c, z, "#8a5232", INK, 4.5); shape(c, ell(-15, -2.5, 4.5, 4), "#ffd9bf", null); });
}
/** Stoppuhr über dem Kopf: kein Schuh, die Scheibe läuft in vier Sekunden leer */
function uhr(c, t) {
  const rest = 0.7, a0 = -Math.PI / 2, a1 = a0 + (1 - rest) * TAU, teile = (d, col) => { for (const [x, y, w, h, rot] of [[0, -90, 34, 22, 0], [62, -66, 24, 18, 0.78], [-62, -66, 24, 18, -0.78]]) at(c, x, y, rot, 1, () => shape(c, K.box(-w / 2 - d, -h / 2 - d, w + d * 2, h + d * 2, 6 + d), col, null)); };
  teile(12, "#fff"); c.beginPath(); c.arc(0, 0, 90, 0, TAU); c.fillStyle = "#fff"; c.fill(); teile(5, INK); teile(-1, "#c4cfdf");
  shape(c, ell(0, 0, 81), INK, null); shape(c, ell(0, 0, 75), "#3b4570", null);
  shape(c, c => { c.moveTo(0, 0); c.arc(0, 0, 75, a1, a0 + TAU); c.closePath(); }, "#ffd02e", null);
  for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4; c.beginPath(); c.moveTo(Math.cos(a) * 66, Math.sin(a) * 66); c.lineTo(Math.cos(a) * 75, Math.sin(a) * 75); strich(c, 7, INK); }
  c.beginPath(); c.moveTo(Math.cos(a1) * 48, Math.sin(a1) * 48); c.lineTo(Math.cos(a1) * 76, Math.sin(a1) * 76); strich(c, 17, INK); strich(c, 8, "#fff");
  shape(c, ell(0, 0, 53), "#f4f8ff", INK, 5.5); K.drawWornShoe(c, undefined, 0, 6, 34, -1, "#22d3ee", 0, t);
  c.beginPath(); c.moveTo(-36, 36); c.lineTo(36, -36); strich(c, 20, INK); strich(c, 11, "#ef3e4a");
}
const GX = 1318, WX = 640, BALLX = 1066, BALLY = 296;
/** Gleichmäßige Orte auf dem Bogen von der Socke zur Wanne */
const WEG = (() => { const f = u => [0, 1].map(j => (1 - u) ** 2 * [1176, 580][j] + 2 * u * (1 - u) * [1030, 560][j] + u * u * [812, 318][j]), p = Array.from({ length: 201 }, (_, i) => f(i / 200)), l = [0]; for (let i = 1; i < 201; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return q => p[Math.max(0, l.findIndex(v => v >= q * l[200] - 0.01))]; })();
const superbild = {
  zeit: 1.05, arena: "strand", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: BALLX, y: BALLY, a: 0.4, r: 36 } }),   // Köpfe zeichnet der Aufbau groß
  hinten(c) { schatten(c, WX, 120, 0.3, 668); schatten(c, GX, 84, 0.28, 670); },
  vorn(c, s) {
    const t = s.t;
    // Fluchtweg: Blasen von der Socke zur Wanne, stetig größer, mit gleichen Lücken
    const n = 7, rad = i => 10 + i * 3.6; let summe = 0; const ort = []; for (let i = 0; i < n; i++) { summe += rad(i); ort.push(summe); summe += rad(i) + 21; } summe -= 21 + rad(n - 1);
    for (let i = 0; i < n; i++) { const [x, y0] = WEG((ort[i] - ort[0]) / (summe - ort[0])), y = y0 + Math.sin(t * 2 + i) * 3; shape(c, ell(x, y, rad(i) + 8), "#fff", null); shape(c, ell(x, y, rad(i)), "#bff2ec", null); blase(c, x, y, rad(i), 5); }
    // Gegnerin hüpft auf der Socke und köpft
    const h = Math.abs(Math.sin(t * 3)) * 6, gy = 460 - h;
    at(c, GX - 42, 488 + 149 - h, 0.04 + Math.sin(t * 3) * 0.03, 1.12, () => socke(c, t));
    at(c, GX, gy, -0.07, 1, () => {
      K.drawHead(c, "nala", 0, 0, 88, { dir: -1, mood: "", look: Math.PI * 0.62, t });
      for (const k of [-1, 1]) { const ex = -12 + k * 26; shape(c, ell(ex, -6, 24, 29), "#fff", INK, 5.5); shape(c, ell(ex - 5, 9, 9.5), INK, null); shape(c, ell(ex - 8, 5, 3.2), "#fff", null); }
      shape(c, ell(-12, 44, 13, 16), "#7a1f2b", INK, 5.5); shape(c, ell(-12, 52, 8, 5), "#ff7a86", null);
    });
    // Kopfstoß: drei kurze Striche zwischen Haarknoten und Ball
    for (const d of [-0.55, 0, 0.55]) { const a = -2.36 + d, x = GX - 104, y = gy - 72; c.beginPath(); c.moveTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); c.lineTo(x + Math.cos(a) * (d ? 40 : 34), y + Math.sin(a) * (d ? 40 : 34)); strich(c, 17, INK); strich(c, 8, "#fff"); }
    at(c, GX + 6, 214, 0.06, 0.8, () => uhr(c, t));
    // Wanda flitzt davon
    at(c, WX, 540 + Math.sin(t * 14) * 4, -0.08, 1, () => {
      K.drawHead(c, "idee", 0, 0, 90, { dir: -1, mood: "", lauf: true, t });
      at(c, 6, -76, 0.1 + Math.sin(t * 9) * 0.03, 1, () => wanne(c, t));
    });
    K.drawWornShoe(c, undefined, WX - 6, 648, 34, -1, "#ff6b1a", 0.34, t);
    for (const [x, y, l] of [[830, 622, 70], [862, 646, 100]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); strich(c, 15, INK); strich(c, 7, "#fff"); }
  },
};
export default { name: "Wanda Waschbär", satz: "Sie wäscht alles, auch Sachen, die ihr gar nicht gehören.", char: { skin: "#8093be", hair: "#1c2340", acc: "#6fe3c8" }, stil, superName: "Schuhdieb", superSatz: "Klaut dem Gegner den Schuh zum Waschen: Vier Sekunden lang kann er nur köpfen.", superFarbe: "#8ff0d8", superbild };
