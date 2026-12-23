// Bettmonster Bodo: zotteliger Fellball mit Bett auf dem Kopf und Nachtlicht am Pfosten. Super: Der Ball rennt als Beule unter dem Teppich los.
import * as K from "../kit.js";
const { INK, TAU, W, M, at, at3, box, ell, glow, inside, lin, linX, poly, rng, shape, star, strich } = K;
const L = 0.085, WEISS = 0.24, PI = Math.PI, F = 0.1;                                 // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1)
const FELL = { "": ["#b98cff", "#8a55e6", "#5a2fb0"], happy: ["#cda4ff", "#9c66f2", "#673ac0"], sad: ["#a08ae0", "#7258bd", "#473585"], angry: ["#c26bff", "#8b32d8", "#521594"] };
const HOLZ = ["#e2a05c", "#b86f35", "#7d4420"], KARO = ["#fff4dc", "#3f7be0", "#2552ad"], PILZ = ["#ffb347", "#ff6a3d", "#c93a22"];
const pol = (a, r, x = 0, y = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
/** Form im Sticker-Durchgang (weiß) nur als Rand, sonst gefüllt */
const S = (c, weiss, p, f, lw = L * 0.8, line = INK) => { if (weiss) { c.beginPath(); p(c); c.lineJoin = "round"; strich(c, WEISS, "#fff"); c.fillStyle = "#fff"; c.fill(); } else shape(c, p, f, line, lw); };

// ---------- Fell ----------
const RX = 1.2, RY = 1.08, CY = 0.08;
function fellrand(m, t) {
  const wut = m === "angry", n = wut ? 15 : 15, l = wut ? 0.44 : m === "sad" ? 0.2 : 0.25, zug = wut ? 0.02 : m === "sad" ? 0.2 : 0.13, P = [];
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + (i + 0.5) / n * TAU, d = TAU / n / 2, s = Math.cos(a), g = (1 + 0.28 * Math.sin(i * 7.3 + 1)) * (Math.sin(a) > 0.8 ? 0.62 : 1), b = a + s * zug + Math.sin(t * 2.4 + i) * 0.012, wo = q => [Math.cos(q) * RX, CY + Math.sin(q) * RY];
    P.push([wo(a - d), [Math.cos(b) * (RX + l * g), CY + Math.sin(b) * (RY + l * g)], wo(a + d), a]);
  }
  return c => { P.forEach(([u, v, w], i) => { if (!i) c.moveTo(...u); const k = wut ? 0.42 : 0.62, q0 = wut ? 0.2 : 0.42, n1 = [u[0] + (v[0] - u[0]) * k + (v[0] - (u[0] + w[0]) / 2) * q0, u[1] + (v[1] - u[1]) * k + (v[1] - (u[1] + w[1]) / 2) * q0], n2 = [w[0] + (v[0] - w[0]) * k - (v[0] - (u[0] + w[0]) / 2) * 0.05, w[1] + (v[1] - w[1]) * k - (v[1] - (u[1] + w[1]) / 2) * 0.05]; c.quadraticCurveTo(...n1, ...v); c.quadraticCurveTo(...n2, ...w); }); c.closePath(); };
}
const horn = s => c => { c.moveTo(s * 0.86, -0.42); c.bezierCurveTo(s * 1.12, -0.42, s * 1.32, -0.62, s * 1.46, -1.16); c.bezierCurveTo(s * 1.72, -0.72, s * 1.62, -0.24, s * 1.08, 0.02); c.closePath(); };
function koerper(c, m, t, weiss) {
  const f = FELL[m];
  for (const s of [-1, 1]) { S(c, weiss, horn(s), lin(c, -1.16, 0, [[0, "#fffbe8"], [0.6, "#f3dcae"], [1, "#cfa56f"]]), L); if (!weiss) inside(c, horn(s), () => { c.beginPath(); for (const y of [-0.42, -0.62, -0.8]) { c.moveTo(s * 1.0, y + 0.14); c.quadraticCurveTo(s * 1.4, y + 0.16, s * 1.74, y - 0.08); } strich(c, 0.045, "#c79a63"); }); }
  const p = fellrand(m, t); S(c, weiss, p, lin(c, -1.1, 1.25, [[0, f[0]], [0.45, f[1]], [1, f[2]]]), L);
  if (weiss) return;
  inside(c, p, () => {
    shape(c, ell(F, 0.62, 0.86, 0.62), "rgba(226,196,255,.34)", null);
    // Fellzipfel innen
    c.beginPath(); for (const [x, y, s, g] of [[-0.98, 0.2, -1, 1], [-0.86, 0.6, -1, 1.1], [-0.52, 0.94, -1, 0.9], [1.02, 0.28, 1, 1], [0.9, 0.66, 1, 1.1], [0.56, 0.98, 1, 0.9], [-1.0, -0.2, -1, 0.9], [1.08, -0.14, 1, 0.9]]) { c.moveTo(x - s * 0.1 * g, y - 0.12 * g); c.quadraticCurveTo(x - s * 0.02, y + 0.06, x + s * 0.1 * g, y + 0.1 * g); c.quadraticCurveTo(x + s * 0.02, y - 0.04, x + s * 0.03, y - 0.16 * g); } strich(c, 0.05, f[2]);
  });
}
// ---------- Bett (Mitte Matratze unten = 0,0) und Nachtlicht ----------
const karo = (c, p, x0, y0, x1, y1, g) => inside(c, p, () => { c.fillStyle = KARO[0]; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = "rgba(63,123,224,.55)"; for (let x = x0; x < x1; x += g * 2) c.fillRect(x, y0, g, y1 - y0); for (let y = y0; y < y1; y += g * 2) c.fillRect(x0, y, x1 - x0, g); });
function pilz(c, x, y, g, weiss, hell = 1, t = 0, ko = 0.08) {
  at(c, x, y, 0, g, () => {
    const st = c => { c.moveTo(-0.13, -0.3); c.quadraticCurveTo(-0.12, -0.1, -0.2, 0.02); c.lineTo(0.2, 0.02); c.quadraticCurveTo(0.12, -0.1, 0.13, -0.3); c.closePath(); }, hut = c => { c.moveTo(-0.42, -0.26); c.bezierCurveTo(-0.44, -0.82, 0.44, -0.82, 0.42, -0.26); c.quadraticCurveTo(0, -0.16, -0.42, -0.26); c.closePath(); };
    S(c, weiss, st, "#fff3cf", ko); S(c, weiss, hut, lin(c, -0.7, -0.2, [[0, PILZ[0]], [0.55, PILZ[1]], [1, PILZ[2]]]), ko);
    if (weiss) return;
    inside(c, hut, () => { for (const [a, b, r] of [[-0.18, -0.5, 0.085], [0.12, -0.58, 0.07], [0.27, -0.38, 0.065], [-0.02, -0.36, 0.05]]) shape(c, ell(a, b, r, r * 0.85), "#fff6d8", null); });
    if (hell) glow(c, 0, -0.36, 1.05 + Math.sin(t * 2.2) * 0.05, "255,205,96", 0.55 * hell);
  });
}
const feder = (c, x, y, r, g, weiss) => at(c, x, y, r, g, () => { const p = c => { c.moveTo(0, 0.3); c.bezierCurveTo(-0.22, 0.1, -0.16, -0.24, 0.04, -0.34); c.bezierCurveTo(0.2, -0.16, 0.18, 0.12, 0, 0.3); }; S(c, weiss, p, "#fff", 0.055); if (!weiss) { c.beginPath(); c.moveTo(0, 0.34); c.quadraticCurveTo(0, 0, 0.03, -0.2); strich(c, 0.035, "#8fa3d8"); } });
function sprung(c, x, y, r, h, weiss) {
  at(c, x, y, r, 1, () => { const p = c => { c.moveTo(0, 0); for (let i = 0; i <= 40; i++) { const u = i / 40; c.lineTo(Math.sin(u * TAU * 3.5) * 0.13, -u * h); } }; c.beginPath(); p(c); if (weiss) { strich(c, 0.34, "#fff"); return; } strich(c, 0.155, INK); strich(c, 0.065, "#dfe8fa"); shape(c, ell(0, -h, 0.16, 0.06), "#aebad6", INK, 0.055); });
}
/** k: kleine Fassung (Handy, Anzeige) mit dicken Pfosten, großem Kissen und groben Karos */
function bett(c, m, t, weiss, k) {
  const pb = k ? 0.17 : 0.115, froh = m === "happy", wut = m === "angry", leer = m === "sad", hz = lin(c, -0.9, 0.5, [[0, HOLZ[0]], [0.6, HOLZ[1]], [1, HOLZ[2]]]);
  // Kopfteil hinten
  const kt = c => { c.moveTo(-0.96, 0); c.lineTo(-0.96, -0.82); c.bezierCurveTo(-0.9, -1.12, -0.5, -1.14, -0.42, -0.9); c.lineTo(-0.42, 0); c.closePath(); };
  S(c, weiss, kt, lin(c, -1.1, 0, [[0, HOLZ[1]], [1, HOLZ[2]]])); if (!weiss && !k) shape(c, K.star(-0.68, -0.8, 0.12, 0.055), "#ffd76a", INK, 0.035);
  if (wut) for (const [x, r, h] of [[-0.2, -0.3, 0.86], [0.18, 0.02, 1.02], [0.56, 0.2, 0.8]]) sprung(c, x, -0.3, r + Math.sin(t * 14 + x * 9) * 0.05, h, weiss);
  S(c, weiss, box(-0.86, -0.36, 1.74, 0.3, 0.12), lin(c, -0.36, -0.06, [[0, "#fff"], [1, "#cfd6ee"]]));
  if (!weiss && !k) { c.beginPath(); for (let x = -0.7; x < 0.85; x += 0.2) { c.moveTo(x, -0.3); c.lineTo(x, -0.1); } strich(c, 0.04, "#93a5dc"); }
  // Kissen
  const ky = froh ? -1.62 - Math.abs(Math.sin(t * 5)) * 0.12 : k ? -0.56 : -0.5, kr = froh ? 0.38 : wut ? -0.55 : -0.14;
  at(c, froh ? -0.14 : wut ? -0.72 : k ? -0.46 : -0.42, ky, kr, (froh ? 1.3 : 1) * (k ? 1.32 : 1), () => { const p = c => { c.moveTo(-0.34, -0.17); c.quadraticCurveTo(0, -0.25, 0.34, -0.17); c.quadraticCurveTo(0.27, 0, 0.35, 0.18); c.quadraticCurveTo(0, 0.24, -0.35, 0.18); c.quadraticCurveTo(-0.27, 0, -0.34, -0.17); c.closePath(); }; S(c, weiss, p, lin(c, -0.2, 0.2, [[0, "#fff"], [1, "#cdd8f6"]])); if (!weiss) { c.beginPath(); c.moveTo(-0.2, -0.02); c.quadraticCurveTo(0, 0.08, 0.2, -0.02); strich(c, 0.04, "#9fb0dd"); } });
  // Decke
  if (!leer && !wut) {
    const h = froh ? 0.12 : 0, d = c => { c.moveTo(-0.16, -0.12); c.bezierCurveTo(-0.22, -0.52 - h, -0.1, -0.7 - h, 0.12, -0.68 - h); c.bezierCurveTo(0.4, -0.8 - h, 0.8, -0.7, 0.92, -0.42); c.lineTo(0.96, 0.16); c.quadraticCurveTo(0.86, 0.3, 0.76, 0.16); c.quadraticCurveTo(0.64, 0.3, 0.52, 0.17); c.quadraticCurveTo(0.4, 0.31, 0.28, 0.17); c.quadraticCurveTo(0.14, 0.3, 0.02, 0.16); c.quadraticCurveTo(-0.08, 0.24, -0.17, 0.13); c.closePath(); };
    S(c, weiss, box(-0.98, -0.13, 1.96, 0.24, 0.07), hz); S(c, weiss, d, KARO[0]); if (!weiss) { karo(c, d, k ? -0.17 : -0.3, k ? -0.95 : -0.9, 1.1, 0.5, k ? 0.27 : 0.135); inside(c, d, () => { c.fillStyle = lin(c, -0.7, 0.3, [[0, "rgba(255,255,255,.25)"], [0.5, "rgba(30,40,140,0)"], [1, "rgba(30,40,140,.38)"]]); c.fillRect(-0.3, -0.95, 1.4, 1.4); }); shape(c, d, null, INK, L * 0.8); }
  } else { S(c, weiss, box(-0.98, -0.13, 1.96, 0.24, 0.07), hz); if (!weiss) { c.beginPath(); c.moveTo(-0.6, 0); c.lineTo(-0.1, 0.01); c.moveTo(0.14, -0.02); c.lineTo(0.6, -0.01); strich(c, 0.04, HOLZ[2]); } }
  // Pfosten vorn: Beine hängen an den Kopfseiten herunter
  for (const [x, o] of [[-1.0, -0.72], [1.0, -0.42]]) { S(c, weiss, box(x - pb, o, pb * 2, 1.02 - o * 0.1 - (x > 0 ? 0.3 : 0), 0.07), hz); S(c, weiss, ell(x, x < 0 ? 0.42 : 0.36, pb + 0.035, 0.1), HOLZ[1]); if (x < 0) S(c, weiss, ell(x, o - 0.06, pb + 0.045, k ? 0.17 : 0.13), HOLZ[0]); }
  if (!leer) pilz(c, 1.0, -0.42, k ? 1.08 : 0.92, weiss, froh ? 1.5 : wut ? 0.6 : 1, t);
  if (froh) for (const [x, y, r, g] of [[-0.92, -1.42, -0.7, 0.72], [0.58, -1.5, 0.6, 0.66]]) feder(c, x, y + Math.sin(t * 3 + x) * 0.06, r, g, weiss);
  if (wut) for (const [x, y, r, g] of [[-1.24, -0.92, -0.8, 0.62], [-0.62, -1.42, 0.5, 0.55]]) feder(c, x, y, r + Math.sin(t * 5 + x) * 0.15, g, weiss);
}
const bettLage = (c, m, t, fn) => at(c, m === "happy" ? 0.03 : 0, m === "happy" ? -1.0 : m === "angry" ? -1.1 : -0.94, { "": -0.1, happy: 0.1, sad: -0.05, angry: -0.2 }[m] + (m === "happy" ? Math.sin(t * 5) * 0.03 : 0), 1, fn);

// ---------- Gesicht ----------
function auge(c, x, y, m, o, s) {
  const r = m === "sad" ? 0.35 : m === "angry" ? 0.31 : 0.36, e = ell(x, y, r, r * 1.06), a = o.look ?? 0, schreck = 0;
  if (m === "happy" || o.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.13, 0.24, PI * 1.05, PI * 1.95); else { c.moveTo(x - 0.24, y + 0.05); c.quadraticCurveTo(x, y + 0.14, x + 0.24, y + 0.05); } strich(c, 0.12, INK); return; }
  shape(c, e, lin(c, y - r, y + r, [[0, "#ffe9a8"], [0.5, "#fffdf2"], [1, "#fff"]]), INK, 0.07);
  inside(c, e, () => {
    const pr = m === "angry" ? 0.13 : m === "sad" ? 0.25 : 0.255, px = x + (m === "sad" ? 0.02 : Math.cos(a) * 0.05) - s * 0.03, py = y + (m === "sad" ? 0 : Math.sin(a) * 0.06 + 0.05);
    shape(c, ell(px, py, pr), lin(c, py - pr, py + pr, [[0, "#d9681c"], [1, "#ffb52e"]]), INK, 0.035); shape(c, ell(px, py, pr * 0.66), INK, null);
    shape(c, ell(px - pr * 0.34, py - pr * 0.42, pr * 0.36), "#fff", null); shape(c, ell(px + pr * 0.4, py + pr * 0.4, pr * 0.18), "#fff", null);
    if (m === "sad") shape(c, ell(x, y + r * 0.98, r * 0.9, 0.11), "rgba(130,215,255,.95)", null);
    const lid = (y1, y2) => { shape(c, poly([[x - s * 0.5, y1], [x + s * 0.5, y2], [x + s * 0.5, y - 0.6], [x - s * 0.5, y - 0.6]]), m === "angry" ? "#7424bd" : "#a274f2", INK, 0.075); };
    if (m === "angry") lid(y + 0.07, y - 0.28); else if (m === "sad") lid(y - 0.34, y - 0.12); else { const p = c => { const h = s < 0 ? -0.09 : -0.19; c.moveTo(x - 0.5, y + h + 0.03); c.quadraticCurveTo(x, y + h - 0.1, x + 0.5, y + h + 0.03); c.lineTo(x + 0.5, y - 0.6); c.lineTo(x - 0.5, y - 0.6); c.closePath(); }; shape(c, p, "#a274f2", INK, 0.075); }   // verschlafen: ein Lid hängt tiefer
  });
  shape(c, e, null, INK, 0.07);
}
const zahn = (x, y, w, h) => c => { c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.9, y - h * 0.75, x - w * 0.1, y - h); c.quadraticCurveTo(x + w * 0.9, y - h * 0.7, x + w, y); c.closePath(); };
function gesicht(c, m, o) {
  const t = o.t || 0, f = FELL[m]; c.save(); c.translate(F, 0);
  for (const s of [-1, 1]) if (m !== "sad") shape(c, ell(s * 0.74, 0.38, 0.17, 0.11), "rgba(255,90,170,.5)", null);
  for (const s of [-1, 1]) auge(c, s * 0.385, 0.02, m, o, s);
  // Brauen als Fellbüschel
  if (m !== "happy") for (const s of [-1, 1]) at(c, s * 0.4, m === "angry" ? -0.32 : m === "sad" ? -0.47 : -0.46, s * (m === "angry" ? -0.36 : m === "sad" ? 0.4 : 0.3), 1, () => { c.scale(s, 1); shape(c, c => { c.moveTo(-0.24, 0.05); c.quadraticCurveTo(-0.05, -0.12, 0.3, -0.06); c.quadraticCurveTo(0.18, 0.02, 0.26, 0.09); c.quadraticCurveTo(0, 0.02, -0.24, 0.05); c.closePath(); }, f[2], INK, 0.04); });
  if (m !== "sad") { shape(c, ell(0, 0.36, 0.13, 0.085), "#ff7fb2", INK, 0.055); shape(c, ell(-0.04, 0.335, 0.04, 0.022), "#fff", null); }
  if (m === "happy") {
    const p = c => { c.moveTo(-0.56, 0.42); c.bezierCurveTo(-0.24, 0.56, 0.24, 0.56, 0.56, 0.42); c.bezierCurveTo(0.5, 1.1, -0.5, 1.1, -0.56, 0.42); c.closePath(); };
    shape(c, p, "#4d1247", INK, L); inside(c, p, () => { shape(c, ell(0.12, 0.98, 0.32, 0.2), "#ff7fa8", null); shape(c, zahn(-0.24, 1.0, 0.13, 0.3), "#fffbe6", INK, 0.055); }); shape(c, p, null, INK, L);
  } else if (m === "angry") {
    const p = c => { c.moveTo(-0.42, 0.72); c.quadraticCurveTo(0, 0.42, 0.42, 0.72); c.quadraticCurveTo(0, 0.86, -0.42, 0.72); c.closePath(); };
    shape(c, p, "#4d1247", INK, L); shape(c, zahn(-0.16, 0.8, 0.12, 0.36), "#fffbe6", INK, 0.06);
    for (const s of [-1, 1]) at(c, s * 0.98, 0.42, 0, 1, () => { c.beginPath(); c.moveTo(-0.06 * s, -0.05); c.quadraticCurveTo(0.1 * s, -0.02, 0.12 * s, 0.12); strich(c, 0.05, f[2]); });
  } else if (!m) {
    c.beginPath(); c.moveTo(-0.36, 0.6); c.bezierCurveTo(-0.2, 0.77, 0.2, 0.77, 0.36, 0.6); strich(c, L * 1.05, INK);
    shape(c, zahn(-0.16, 0.7, 0.115, 0.27), "#fffbe6", INK, 0.06);
  }
  c.restore();
}
/** traurig: Decke bis unter die Augen, Pfoten halten sie, das Nachtlicht im Arm */
function versteck(c, t, weiss, k) {
  const z = Math.sin(t * 9) * 0.012, d = c => { c.moveTo(-1.36, 0.56); c.quadraticCurveTo(-1.02, 0.28, -0.7, 0.34 + z); c.quadraticCurveTo(-0.3, 0.44 - z, 0.1, 0.36); c.quadraticCurveTo(0.55, 0.42 + z, 0.84, 0.32); c.quadraticCurveTo(1.16, 0.3, 1.34, 0.6); c.quadraticCurveTo(1.5, 1.0, 1.28, 1.32); c.quadraticCurveTo(1.0, 1.24, 0.8, 1.38); c.quadraticCurveTo(0.5, 1.26, 0.2, 1.4); c.quadraticCurveTo(-0.2, 1.26, -0.46, 1.4); c.quadraticCurveTo(-0.8, 1.26, -1.2, 1.36); c.quadraticCurveTo(-1.56, 1.0, -1.36, 0.56); c.closePath(); };
  S(c, weiss, d, KARO[0]);
  if (!weiss) { karo(c, d, -1.7, 0.2, 1.7, 1.6, k ? 0.3 : 0.2); inside(c, d, () => { c.fillStyle = lin(c, 0.3, 1.4, [[0, "rgba(255,255,255,.2)"], [0.4, "rgba(30,40,140,0)"], [1, "rgba(30,40,140,.45)"]]); c.fillRect(-1.7, 0.2, 3.4, 1.4); c.beginPath(); for (const [x, q] of [[-0.6, 0.12], [-0.05, -0.06], [0.5, 0.1]]) { c.moveTo(x, 0.5); c.quadraticCurveTo(x + q, 0.9, x - q, 1.3); } strich(c, 0.05, "rgba(30,50,140,.4)"); }); shape(c, d, null, INK, L); }
  // eine Pfote hält die Decke, der andere Arm drückt die Lampe an sich
  const pfote = (x, y, g = 1, a = 0) => at(c, x, y, a, g, () => { const p = c => { c.moveTo(-0.24, 0.16); c.quadraticCurveTo(-0.28, -0.12, -0.1, -0.12); c.quadraticCurveTo(0, -0.2, 0.1, -0.12); c.quadraticCurveTo(0.28, -0.12, 0.24, 0.16); c.quadraticCurveTo(0.16, 0.3, 0.08, 0.2); c.quadraticCurveTo(0, 0.32, -0.08, 0.2); c.quadraticCurveTo(-0.16, 0.3, -0.24, 0.16); c.closePath(); }; S(c, weiss, p, lin(c, -0.15, 0.28, [[0, "#b49cf2"], [1, "#7c60c8"]]), L * 0.8); });
  pfote(-0.84, 0.46, 1.1);
  pilz(c, 0.92, 1.24, 1.62, weiss, 1.1, t, 0.06);
  const arm = c => { c.moveTo(1.5, 0.72); c.bezierCurveTo(1.72, 1.0, 1.62, 1.36, 1.2, 1.38); c.quadraticCurveTo(0.96, 1.4, 0.72, 1.34); c.bezierCurveTo(0.5, 1.28, 0.52, 0.98, 0.76, 1.0); c.quadraticCurveTo(1.04, 1.06, 1.16, 0.98); c.quadraticCurveTo(1.3, 0.9, 1.26, 0.8); c.closePath(); };
  S(c, weiss, arm, lin(c, 0.7, 1.4, [[0, "#a08ae0"], [1, "#7c60c8"]]), L * 0.85);
  if (!weiss) { c.beginPath(); for (const y of [1.12, 1.23]) { c.moveTo(0.62, y); c.lineTo(0.76, y + 0.01); } strich(c, 0.055, INK); }
  // dicke Träne
  const ty = 0.36 + Math.sin(t * 4) * 0.03, tr = c => { c.moveTo(-0.32, ty - 0.12); c.bezierCurveTo(-0.24, ty + 0.12, -0.02, ty + 0.28, -0.04, ty + 0.46); c.bezierCurveTo(-0.06, ty + 0.78, -0.58, ty + 0.78, -0.6, ty + 0.46); c.bezierCurveTo(-0.62, ty + 0.28, -0.4, ty + 0.12, -0.32, ty - 0.12); c.closePath(); };
  if (!weiss) { shape(c, tr, lin(c, ty, ty + 0.7, [[0, "#d8f8ff"], [1, "#4cc4ff"]]), INK, L * 0.8); shape(c, ell(-0.43, ty + 0.46, 0.06, 0.1, 0.3), "#fff", null); }
}
const stimmung = o => o.mood || (o.effort ? "angry" : "");
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0;
    at(c, x, y, 0, r * dir, () => { if (m === "happy") glow(c, 1.0, -1.7, 1.5, "255,215,120", 0.6); koerper(c, m, t, true); bettLage(c, m, t, () => bett(c, m, t, true, r < 60)); if (m === "sad") versteck(c, t, true, r < 60); }, r);
  },
  face: { eye: "shades", brow: "none", blush: false, mouth() {}, under(c, ch, x, y, r, dir, lw, o, P) { const m = stimmung(o); at(c, x, y, 0, r * dir, () => { koerper(c, m, o.t || 0, false); gesicht(c, m, { ...o, look: dir > 0 ? P.look : PI - P.look }); }, r); } },
  front(c, ch, x, y, r, dir, lw, o) { const m = stimmung(o), t = o.t || 0; at(c, x, y, 0, r * dir, () => { bettLage(c, m, t, () => bett(c, m, t, false, r < 60)); if (m === "sad") versteck(c, t, false, r < 60); }, r); },
};

// ---------- Super: Welt unter dem Bett, der Rasen ist ein Teppich ----------
const HI = 372, VO = 655;                                                             // Teppich: Hinter- und Vorderkante
const BX = 930;                                                                       // Beule
const augenpaar = (c, x, y, g, art, t) => at(c, x, y, 0, g, () => {
  for (const s of [-1, 1]) { const e = ell(s * 17, 0, 13, art === 1 ? 9 : 15), zu = Math.sin(t * 1.3 + x) > 0.985; if (zu || art === 2) { c.beginPath(); c.arc(s * 17, 5, 11, PI * 1.1, PI * 1.9); strich(c, 5, ["#ffe9a0", "#bff2ff", "#ffc9ec"][art]); continue; } shape(c, e, ["#ffe9a0", "#bff2ff", "#ffc9ec"][art], null); shape(c, ell(s * 17 + Math.max(-5, Math.min(5, (BX - x) * 0.02)), 5, 6, 7), "#1a1440", null); shape(c, ell(s * 17 + Math.sign(BX - x) * 3, 0, 2.4), "#fff", null); }
  c.beginPath(); c.arc(0, 14, 9, 0.3, PI - 0.3); strich(c, 4, ["#ffe9a0", "#bff2ff", "#ffc9ec"][art]);
});
function unterbett(c, t) {
  c.fillStyle = lin(c, -280, FT0, [[0, "#1a1550"], [0.6, "#2c2478"], [1, "#4a3398"]]); c.fillRect(-200, -290, 2200, 700);
  // Rückwand: Tapete mit Monden und Sternen, ganz blass
  for (let i = 0; i < 34; i++) { const x = (i * 137) % 1800, y = -120 + ((i * 89) % 430); if (i % 3) shape(c, star(x, y, 9, 4), "rgba(170,160,255,.22)", null); else shape(c, c => { c.arc(x, y, 14, 0.6, PI * 1.7); c.quadraticCurveTo(x + 1, y - 2, x + 14 * Math.cos(0.6), y + 14 * Math.sin(0.6)); }, "rgba(170,160,255,.22)", null); }
  // Zuschauer: freundliche Augenpaare in Höhlen aus Dunkelheit
  for (const [x, y, w, h] of [[640, 300, 190, 105], [905, 270, 170, 130], [1160, 305, 180, 100]]) shape(c, ell(x, y + 40, w, h), "rgba(18,12,58,.6)", null);
  // Lattenrost und Matratze oben
  c.fillStyle = "#6b3a1e"; c.fillRect(-200, -290, 2200, 74); for (let x = -160; x < 1900; x += 150) shape(c, box(x, -300, 112, 92, 8), lin(c, -290, -210, [[0, "#8a4f29"], [1, "#b97540"]]), INK, 6);
  shape(c, box(-60, -222, 1900, 40, 8), lin(c, -222, -182, [[0, "#d08c4c"], [1, "#8d5128"]]), INK, 7);
  // Decke hängt links und rechts herunter
  for (const s of [-1, 1]) { c.save(); c.translate(M, 0); c.scale(s, 1);
    const d = c => { c.moveTo(330, -300); c.quadraticCurveTo(350, -170, 338, -92); c.quadraticCurveTo(385, -50, 430, -90); c.quadraticCurveTo(480, -28, 540, -66); c.quadraticCurveTo(590, -2, 660, -34); c.quadraticCurveTo(715, 46, 780, 12); c.quadraticCurveTo(830, 60, 960, 30); c.lineTo(960, -300); c.closePath(); };
    shape(c, d, KARO[0], INK, 9); inside(c, d, () => { c.fillStyle = "rgba(63,123,224,.55)"; for (let x = 320; x < 980; x += 92) c.fillRect(x, -300, 46, 400); for (let y = -300; y < 100; y += 92) c.fillRect(320, y, 660, 46); for (const [a, b] of [[430, -90], [540, -66], [660, -34], [780, 12]]) { c.fillStyle = linX(c, a - 50, a + 24, [[0, "rgba(25,25,110,0)"], [0.7, "rgba(25,25,110,.42)"], [1, "rgba(25,25,110,0)"]]); c.fillRect(a - 50, -300, 74, 420); } c.fillStyle = lin(c, -290, 60, [[0, "rgba(20,20,90,.6)"], [1, "rgba(20,20,90,.12)"]]); c.fillRect(320, -300, 660, 420); }); shape(c, d, null, INK, 9);
    c.restore(); }
}
const FT0 = 340;
function flutlicht(c, x, g) { at(c, x, 368, 0, g, () => pilz(c, 0, 0, 1, false, 0, 0, 0.026)); }   // großes Pilzlicht, gerade ausgeknipst
function dielen(c) {
  c.fillStyle = lin(c, FT0, 730, [[0, "#6a3d3a"], [0.5, "#a8683f"], [1, "#c98650"]]); c.fillRect(-200, FT0, 2200, 420);
  c.beginPath(); for (let i = -9; i <= 9; i++) { const x = M + i * 118; c.moveTo(M + (x - M) * 0.82, FT0); c.lineTo(M + (x - M) * 1.06, 740); } strich(c, 6, "rgba(50,20,40,.6)");
  c.beginPath(); c.moveTo(-200, FT0); c.lineTo(2000, FT0); strich(c, 9, INK);
}
// Teppich: liegt flach, nur über dem Ball wölbt sich die Vorderkante zu einem engen Bogen
const EL = 92, ER = 1656, HL = 210, HR = 1552, BR = 62, BY = 598;                    // Ballradius und Ballmitte unter dem Teppich
const FA = [[BX + 262, 92, 80], [BX + 446, 72, 52]];                                  // so läuft er weiter: zwei kleinere Beulen (Mitte, halbe Breite, Höhe)
const links = y => HL + (EL - HL) * (y - HI) / (VO - HI), KY = 548, EX = 268;           // Hier hat Bodo die Ecke eingerollt: linke Kante, Vorderkante
const welle = x => { let h = 0; for (const [a, b, q] of FA) { const d = Math.abs(x - a) / b; if (d < 1) h += q * 0.42 * (0.5 + 0.5 * Math.cos(d * PI)); } return VO - h; };
/** Vorderkante von rechts nach links */
const vorderkante = (c, von = ER, bis = EX) => {
  c.lineTo(von, VO); for (let x = von - 6; x > BX + 126; x -= 6) c.lineTo(x, welle(x)); c.lineTo(BX + 122, VO); c.bezierCurveTo(BX + 88, VO, BX + 80, VO - 18, BX + 76, BY + 14); c.bezierCurveTo(BX + 70, BY - 52, BX - 70, BY - 52, BX - 76, BY + 14); c.bezierCurveTo(BX - 80, VO - 18, BX - 88, VO, BX - 122, VO);
  for (let x = BX - 126; x > bis; x -= 6) c.lineTo(x, welle(x)); c.lineTo(bis, VO);
};
const teppich = c => { c.moveTo(HL, HI); c.lineTo(HR, HI); vorderkante(c); c.lineTo(links(KY), KY); c.closePath(); };
const an = (u, y) => { const k = (y - HI) / (VO - HI); const l = HL + (EL - HL) * k, r = HR + (ER - HR) * k; return l + (r - l) * u; };
const beule = c => { c.moveTo(BX - 168, VO - 6); c.bezierCurveTo(BX - 122, VO - 10, BX - 114, 612, BX - 108, 560); c.bezierCurveTo(BX - 100, 484, BX - 56, 448, BX, 448); c.bezierCurveTo(BX + 56, 448, BX + 100, 484, BX + 108, 560); c.bezierCurveTo(BX + 114, 612, BX + 122, VO - 10, BX + 168, VO - 6); };
const borte = c => { for (const [w, col] of [[60, "#6a35b8"], [37, "#ffd76a"], [25, "#7d45cf"]]) { c.beginPath(); vorderkante(c, 1720, 40); strich(c, w, col); } };
const fransen = (c, liste, l = 27) => { c.beginPath(); for (const [x, y, a] of liste) { c.moveTo(x, y); c.lineTo(x + Math.sin(a) * l, y + Math.cos(a) * l); } strich(c, 13, INK); strich(c, 6.5, "#fff0cf"); };
function teppichMalen(c, t) {
  c.save(); c.translate(0, 22); shape(c, teppich, "rgba(30,10,40,.45)", null); c.restore();
  const fr = []; for (let x = EX + 10; x < ER - 6; x += 17) if (Math.abs(x - BX) > 124) fr.push([x, welle(x), 0.06 * Math.sin(x)]); fransen(c, fr);
  shape(c, teppich, "#2f9d54", INK, 9);
  inside(c, teppich, () => {
    for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12; c.fillStyle = i % 2 ? "#3fb765" : "#2f9d54"; c.beginPath(); c.moveTo(an(a, HI), HI); c.lineTo(an(b, HI), HI); c.lineTo(an(b, 670), 670); c.lineTo(an(a, 670), 670); c.fill(); }
    c.beginPath(); for (let y = HI + 10; y < 665; y += 13) for (let x = 120 + (y % 2) * 16; x < 1660; x += 32) { c.moveTo(x, y); c.lineTo(x + 6, y + 5); } strich(c, 2.5, "rgba(10,70,50,.28)");   // Webmuster
    c.beginPath(); c.ellipse(M, 505, 150, 60, 0, 0, TAU); c.moveTo(M, HI + 20); c.lineTo(M, 625); strich(c, 6, "rgba(255,255,255,.45)");
    for (const [w, col] of [[34, "#6a35b8"], [6, "#ffd76a"]]) { c.beginPath(); c.moveTo(an(0.012, VO + 30), VO + 30); c.lineTo(an(0.012, HI + 9), HI + 9); c.lineTo(an(0.988, HI + 9), HI + 9); c.lineTo(an(0.988, VO + 30), VO + 30); strich(c, w, col); }
    borte(c);
  });
  shape(c, teppich, null, INK, 9);
}
/** Fransen hängen auch am Bogen über dem Ball: gleichmäßig auf der Kante, zur Öffnung hin */
function bogenfransen() {
  const P = [], z = [[[122, VO], [88, VO], [80, VO - 18], [76, BY + 14]], [[76, BY + 14], [70, BY - 52], [-70, BY - 52], [-76, BY + 14]], [[-76, BY + 14], [-80, VO - 18], [-88, VO], [-122, VO]]];
  for (const [a, b, d, e] of z) for (let i = 0; i < 60; i++) { const u = i / 60, v = 1 - u; P.push([0, 1].map(j => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * d[j] + u * u * u * e[j])); }
  const out = []; let weg = 9; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy); weg += l; if (weg >= 17) { weg = 0; out.push([BX + P[i][0], P[i][1], Math.atan2(dy / l, -dx / l + 0.75)]); } }
  return out;
}
function falten(c) {   // Vorschau der Bahn: kleinere Beulen wachsen aus der Borte
  for (const [x, b, h] of FA) {
    const oben = c => { for (let d = -1; d <= 1.001; d += 0.05) { const q = x + d * b; c.lineTo(q, welle(q) - 27 - h * 0.8 * (0.5 + 0.5 * Math.cos(d * PI)) ** 0.8); } }, p = c => { oben(c); for (let d = 1; d >= -1.001; d -= 0.05) { const q = x + d * b; c.lineTo(q, welle(q) - 27); } c.closePath(); };
    shape(c, p, K.linX(c, x - b, x + b, [[0, "#3fb765"], [0.42, "#9af5a2"], [0.62, "#4cc26c"], [1, "#1f7f4b"]]), null); c.beginPath(); oben(c); strich(c, 7, linX(c, x - b, x + b, [[0, "rgba(11,18,48,0)"], [0.2, INK], [0.8, INK], [1, "rgba(11,18,48,0)"]]));
  }
}
const wolke = (c, x, y, r, a) => { const p = c => { for (const [u, v, q] of [[-0.8, 0.15, 0.55], [0, -0.25, 0.8], [0.85, 0.1, 0.6], [0.05, 0.3, 0.6]]) { c.moveTo(x + (u + q) * r, y + v * r); c.arc(x + u * r, y + v * r, q * r, 0, TAU); } }; c.save(); c.globalAlpha = a; c.beginPath(); p(c); strich(c, 9, INK); c.fillStyle = "#efe6ff"; c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * 0.1, y - r * 0.4, r * 0.45, 0, TAU); c.fill(); c.restore(); };
function beuleMalen(c, t) {
  glow(c, BX, 560, 330, "255,214,110", 0.5);
  // Schatten auf den Dielen läuft weich aus
  at(c, BX, VO + 2, 0, 1, () => glow(c, 0, 0, 150, "20,6,40", 0.85), 0.26);
  const hohl = c => { c.moveTo(BX + 122, VO); vorderkante(c, BX + 122, BX - 122); c.closePath(); };
  inside(c, hohl, () => { c.fillStyle = lin(c, 520, VO, [[0, "#1c0f3c"], [0.6, "rgba(28,15,60,.92)"], [1, "rgba(28,15,60,.3)"]]); c.fillRect(BX - 130, 500, 260, 160); });
  K.drawBall(c, "klassik", BX, BY, BR - 4, 0.3 + t * 5, 1, null, { t });
  inside(c, hohl, () => { c.fillStyle = lin(c, 556, 592, [[0, "rgba(20,8,60,.6)"], [1, "rgba(20,8,60,0)"]]); c.fillRect(BX - 130, 540, 260, 60); });
  // Rasenhaut über dem Ball
  inside(c, teppich, () => {
    shape(c, beule, lin(c, 448, 650, [[0, "#a4f8a8"], [0.35, "#58cf74"], [0.72, "#37a95d"], [1, "rgba(55,169,93,0)"]]), null);
    inside(c, beule, () => {
      glow(c, BX - 38, 482, 70, "255,250,190", 0.7);
      c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(BX + 2 + Math.cos(-PI / 2 + k * TAU / 5) * 27, 494 + Math.sin(-PI / 2 + k * TAU / 5) * 20); c.closePath(); c.fillStyle = "rgba(12,92,60,.24)"; c.fill(); c.beginPath(); for (const [a, b, d, e] of [[-27, 488, -62, 474], [27, 488, 66, 474], [0, 472, 0, 452], [-16, 511, -36, 536], [18, 511, 38, 536]]) { c.moveTo(BX + a, b); c.lineTo(BX + d, e); } strich(c, 5, "rgba(12,92,60,.24)");   // Ballmuster, nur zart
      borte(c);
    });
    c.beginPath(); beule(c); strich(c, 9, lin(c, 560, 636, [[0, INK], [0.35, INK], [1, "rgba(11,18,48,0)"]]));   // läuft weich in den Rasen aus
  });
  fransen(c, bogenfransen(), 18); c.beginPath(); c.moveTo(BX + 124, VO); vorderkante(c, BX + 124, BX - 124); c.lineCap = "butt"; strich(c, 9, INK); c.lineCap = "round";
}
function fluse(c, x, y, r, t, s, rennt, dreh = 0, jubel) {
  at(c, x, y + Math.sin(t * 3 + x) * 2, rennt ? 0.2 : dreh, r, () => { if (jubel) { c.beginPath(); for (const q of [-1, 1]) { c.moveTo(q * 0.75, -0.25); c.lineTo(q * 1.12, -0.85); c.moveTo(q * 0.4, 0.8); c.lineTo(q * 0.46, 1.16); } strich(c, 0.62, INK); strich(c, 0.32, "#b9b0dc"); } if (rennt) { c.beginPath(); c.moveTo(-0.3, 0.7); c.lineTo(-0.8, 1.35); c.lineTo(-1.08, 1.15); c.moveTo(0.3, 0.7); c.lineTo(0.72, 1.3); c.lineTo(1.08, 1.2); strich(c, 0.2, INK); } const p = c => { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; c.lineTo(...pol(a, i % 2 ? 0.82 : 1.08 + 0.1 * Math.sin(i * 3))); } c.closePath(); }; shape(c, p, lin(c, -1, 1, [[0, "#cfc9e6"], [1, "#8d84b8"]]), INK, 0.17); for (const q of [-1, 1]) { shape(c, ell(q * 0.36, -0.1, 0.32, 0.38), "#fff", INK, 0.1); shape(c, ell(q * 0.36 + s * 0.1, -0.06, 0.15, 0.18), INK, null); } c.beginPath(); c.arc(0, 0.42, 0.16, 0.2, PI - 0.2); strich(c, 0.12, INK); });
}
function rolle(c, t) {   // eingerollte Ecke: helle Unterseite, vorn die Schnecke, darunter wohnt jemand
  const A = [EX + 6, VO - 16], B = [links(KY) + 6, KY - 4], w = Math.atan2(B[1] - A[1], B[0] - A[0]), l = Math.hypot(B[0] - A[0], B[1] - A[1]);
  shape(c, poly([[EX, VO + 6], [links(KY), KY + 8], [EL + 14, VO + 6]]), "rgba(40,14,50,.38)", null);
  fluse(c, 146, 640, 24, t, 1);
  at(c, A[0], A[1], w, 1, () => {
    const h = 31, p = c => { c.moveTo(0, -h); c.lineTo(l, -h * 0.8); c.bezierCurveTo(l + 24, -h * 0.8, l + 24, h * 0.8, l, h * 0.8); c.lineTo(0, h); c.closePath(); };
    at(c, 10, 20, 0, 1, () => shape(c, p, "rgba(8,40,50,.4)", null));   // Schatten auf dem Rasen
    shape(c, p, lin(c, -h, h, [[0, "#b9793f"], [0.35, "#f3cf95"], [0.7, "#fff1cd"], [1, "#e2b376"]]), INK, 8);
    inside(c, p, () => { c.beginPath(); for (let x = 34; x < l + 20; x += 18) { c.moveTo(x, -h); c.quadraticCurveTo(x + 9, 0, x, h); } strich(c, 3, "rgba(150,90,40,.28)"); });
    const e = ell(0, 0, 25, 33); shape(c, e, "#6a35b8", INK, 8); c.beginPath(); for (let i = 0; i <= 50; i++) { const u = i / 50, a = u * TAU * 2.1 + 0.6; c.lineTo(Math.cos(a) * 21 * (1 - u * 0.92), Math.sin(a) * 28 * (1 - u * 0.92)); } strich(c, 6, "#ffe6b8");
  });
}
/** erschrockenes Gesicht über drawHead gelegt */
function schreck(c, r, dir) { const fx = dir * r * 0.14; for (const s of [-1, 1]) shape(c, ell(fx + s * r * 0.27, -r * 0.31, r * 0.21, r * 0.09), "#9b6541", null); for (const s of [-1, 1]) { shape(c, ell(fx + s * r * 0.3, -r * 0.05, r * 0.27, r * 0.33), "#fff", INK, r * 0.06); shape(c, ell(fx + s * r * 0.3 - r * 0.02, r * 0.09, r * 0.11), INK, null); shape(c, ell(fx + s * r * 0.3 - r * 0.06, r * 0.04, r * 0.035), "#fff", null); } shape(c, ell(fx, r * 0.5, r * 0.24, r * 0.25), "#7a1f2b", INK, r * 0.075); shape(c, ell(fx, r * 0.62, r * 0.11, r * 0.08), "#ff8a9a", null); }
const superbild = {
  zeit: 1, arena: "stadion", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -900, y: 600, vx: 0, vy: 0 } }),   // Figuren und Beule zeichnet der Aufbau groß
  hinten(c, s) {
    const t = s.t; unterbett(c, t); dielen(c); flutlicht(c, 672, 240); flutlicht(c, 1440, 320); teppichMalen(c, t);
    // Licht aus: nur die Beule und Bodos Nachtlicht bleiben hell
    const g = c.createRadialGradient(BX, 540, 150, BX, 540, 1000); g.addColorStop(0, "rgba(16,8,66,0)"); g.addColorStop(0.45, "rgba(16,8,66,.36)"); g.addColorStop(1, "rgba(16,8,66,.72)"); c.fillStyle = g; c.fillRect(-200, -290, 2200, 1100);
    glow(c, 480, 330, 430, "255,196,96", 0.55); glow(c, 420, 640, 330, "255,206,110", 0.4, 0.3);
    for (const [x, y, q, a] of [[752, 150, 1, 0], [1196, 236, 1.25, 1], [1258, 298, 0.85, 2], [1690, 258, 1.15, 0], [96, 176, 1.25, 1], [70, 262, 0.95, 0], [214, 268, 0.8, 2]]) augenpaar(c, x, y + Math.sin(t * 2 + x) * 4, q, a, t);
  },
  vorn(c, s) {
    const t = s.t;
    falten(c); rolle(c, t);
    beuleMalen(c, t);
    // Leuchtspur: klebt an der Vorderkante, läuft über beide Beulen und endet im Tor
    const sp = c => { for (let x = BX + 138; x <= 1590; x += 6) c.lineTo(x, welle(x) - 15); }; c.beginPath(); sp(c); strich(c, 23, INK); strich(c, 12, "#ffe14d"); at(c, 1588, VO - 15, 0, 1.12, () => shape(c, poly([[-22, -34], [54, 0], [-22, 34], [-6, 0]]), "#ffe14d", INK, 8));
    for (const [x, y, r, a] of [[BX - 168, 664, 27, 1], [BX - 244, 674, 20, 0.95], [BX - 306, 680, 13, 0.85]]) wolke(c, x, y + Math.sin(t * 6 + x) * 2, r, a);
    // Wollmäuse reiten auf der Beule mit, eine purzelt schon herunter
    fluse(c, BX - 84, 440, 32, t, 1, false, -0.5, true); at(c, 1112, 452 + Math.sin(t * 3) * 4, 1.0, 1, () => fluse(c, 0, 0, 29, t, 1, false, 0, true)); c.beginPath(); c.arc(1010, 500, 84, -1.35, -0.75); strich(c, 7, "rgba(255,255,255,.75)");
    // Bodo hat ihn gerade daruntergeschoben
    at(c, 408, 470, 0.06, 1, () => { K.drawHead(c, "idee", 0, 0, 106, { dir: 1, mood: "happy", t }); K.drawWornShoe(c, undefined, 34, 160, 46, 1, "#ff6b1a", -0.3, t); });
    // Gegnerin springt hoch und will auf der Beule landen
    const h = Math.sin(t * 3) * 8;
    for (const [x, y, l] of [[BX - 52, 354, 32], [BX, 368, 40], [BX + 52, 354, 32]]) { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + l + h); strich(c, 18, INK); strich(c, 9, "#fff"); }
    at(c, BX + 26, 160 + h, 0.12, 1, () => { K.drawWornShoe(c, undefined, -26, 134, 46, -1, "#22d3ee", 0.35, t); K.drawHead(c, "nala", 0, 0, 108, { dir: -1, mood: "", t }); schreck(c, 108, -1); });
  },
};
export default { name: "Bettmonster Bodo", satz: "Er wohnt unter dem Bett und hat selbst Angst im Dunkeln.", char: { skin: "#8a55e6", hair: "#5a2fb0", acc: "#ffb347" }, stil, superName: "Unterm Teppich", superSatz: "Der Ball rennt als Beule unter dem Rasen los. Wer draufspringt, holt ihn heraus.", superFarbe: "#ffb347", superbild };
