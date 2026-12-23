// Kran-Konny: Kranführerin mit gelbem Helm und dickem Flechtzopf, der in einem roten Kranhaken endet. Super: Der Ball schwingt am Seil.
import * as K from "../kit.js";
const { INK, G, M, TAU, at, box, ell, glow, inside, lin, linX, poly, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8;                                                     // Kontur, Sticker-Rand (Radius = 1)
const HAAR = "#53347a", GLANZ = "#c79bf0", ROT = ["#ff7a5c", "#ee2f36", "#a31226"], GELB = ["#fff08a", "#ffc814", "#e08a06"];
const weiss = (c, ...ps) => { for (const p of ps) { c.beginPath(); p(c); strich(c, WEISS, "#fff"); } };
const zug = (c, w, col, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); strich(c, w, col); };

// ---------- Zopf mit Haken ----------
const bez = (p, k) => { const q = 1 - k; return [0, 1].map(i => q ** 3 * p[0][i] + 3 * q * q * k * p[1][i] + 3 * q * k * k * p[2][i] + k ** 3 * p[3][i]); };
/** Kranhaken, 0,0 = Öse oben, hängt nach unten; Breite etwa 0.8 */
const hakenweg = c => { c.moveTo(-0.13, 0.12); c.lineTo(0.13, 0.12); c.bezierCurveTo(0.12, 0.3, 0.42, 0.36, 0.42, 0.68); c.bezierCurveTo(0.42, 1.02, 0.14, 1.14, -0.06, 1.12); c.bezierCurveTo(-0.34, 1.1, -0.5, 0.88, -0.46, 0.56); c.quadraticCurveTo(-0.3, 0.6, -0.21, 0.72); c.bezierCurveTo(-0.17, 0.92, 0.14, 0.92, 0.14, 0.68); c.bezierCurveTo(0.14, 0.5, -0.12, 0.42, -0.13, 0.12); c.closePath(); };
function haken(c, x, y, rot, s, teil) {
  at(c, x, y, rot, s, () => {
    const kl = box(-0.24, -0.08, 0.48, 0.26, 0.09);
    if (teil) { weiss(c, hakenweg, kl); return; }
    shape(c, hakenweg, linX(c, -0.45, 0.45, [[0, ROT[0]], [0.4, ROT[1]], [1, ROT[2]]]), INK, L);
    zug(c, 0.06, "rgba(255,255,255,.75)", 0.17, 0.42, 0.31, 0.5, 0.31, 0.68); zug(c, 0.055, "rgba(255,255,255,.6)", -0.38, 0.72, -0.35, 0.92, -0.2, 1.0);
    shape(c, kl, lin(c, -0.08, 0.18, [[0, GELB[1]], [1, GELB[2]]]), INK, 0.07); inside(c, kl, () => { for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 0.2 - 0.06, 0.24); c.lineTo(i * 0.2 + 0.06, -0.14); strich(c, 0.075, INK); } }); shape(c, kl, null, INK, 0.07);
  });
}
/** Dicker Flechtzopf entlang einer Kurve; h: { rot, s } des Hakens */
function zopf(c, p, h, n = 5) {
  // gleichmäßig auf der Kurve verteilte Glieder, jedes ein Paar Strähnen, die spitz zusammenlaufen
  const kv = Array.from({ length: 61 }, (_, i) => bez(p, i / 60)), len = [0]; for (let i = 1; i < 61; i++) len.push(len[i - 1] + Math.hypot(kv[i][0] - kv[i - 1][0], kv[i][1] - kv[i - 1][1]));
  const ort = d => { const i = Math.max(1, len.findIndex(q => q >= d)), a = kv[i - 1], b = kv[i]; return [...a, Math.atan2(b[1] - a[1], b[0] - a[0])]; }, G1 = len[60] / n;
  const orte = Array.from({ length: n }, (_, i) => { const [x, y, w] = ort((i + 0.4) * G1); return { x, y, w, l: G1 * 0.92, r: 0.4 - i * 0.022 }; });
  const lok = (q, s) => (a, b) => { const u = Math.cos(q.w), v = Math.sin(q.w); a *= q.l; b *= q.r * s; return [q.x + u * a - v * b, q.y + v * a + u * b]; };
  const strang = (q, s) => c => { const f = lok(q, s); c.moveTo(...f(0.85, -0.05)); c.bezierCurveTo(...f(0.75, 0.75), ...f(0.1, 1.15), ...f(-0.45, 0.95)); c.bezierCurveTo(...f(-0.95, 0.75), ...f(-0.75, 0.1), ...f(-0.35, -0.04)); c.quadraticCurveTo(...f(0.3, -0.1), ...f(0.85, -0.05)); c.closePath(); };
  const e = p[3], alle = orte.flatMap(q => [strang(q, 1), strang(q, -1)]);
  weiss(c, ...alle); haken(c, e[0], e[1], h.rot, h.s, true);
  haken(c, e[0], e[1], h.rot, h.s, false);
  for (let i = n - 1; i >= 0; i--) { const q = orte[i]; for (const s of [-1, 1]) { const f = strang(q, s), g = lok(q, s); shape(c, f, HAAR, INK, 0.065); inside(c, f, () => { c.beginPath(); c.moveTo(...g(-0.42, 0.62)); c.quadraticCurveTo(...g(0.15, 0.7), ...g(0.48, 0.3)); strich(c, 0.09, GLANZ); }); shape(c, f, null, INK, 0.065); } }
  const g = bez(p, 0.97); at(c, g[0], g[1], h.rot, 1, () => shape(c, box(-0.2, -0.12, 0.4, 0.17, 0.07), "#36b3e8", INK, 0.06));
}
const ZOPF = (m, t, schwung) => {
  if (schwung != null) return [[[-0.62, -0.1], [-1.25, -0.85], [-1.7 - schwung * 0.2, -0.35], [-1.5 - schwung * 0.4, 0.46 - Math.abs(schwung) * 0.2]], { rot: 0.1 + schwung * 0.8, s: 0.82 }, 5];   // schwingt im Takt des Kranseils
  const w = Math.sin(t * 2.4) * 0.05;
  if (m === "happy") return [[[-0.66, 0.1], [-2.15, -0.5], [-1.5, -2.35], [0.02 + w, -2.02]], { rot: -1.15 + w * 2, s: 0.8 }, 6];
  if (m === "sad") return [[[-0.7, 0.3], [-1.35, 0.1], [-1.42, 0.3], [-1.36 + w * 0.5, 0.62]], { rot: 0.05 + w * 0.5, s: 0.62 }, 3];
  if (m === "angry") return [[[-0.66, 0.35], [-1.75, 0.75], [-1.95, -0.3], [-1.66, -0.86 + w]], { rot: 3.6 + w * 2, s: 0.86 }, 5];
  return [[[-0.62, -0.1], [-1.25, -0.85], [-1.8, -0.35], [-1.56 + w, 0.44]], { rot: 0.1 + w * 2, s: 0.82 }, 5];
};

// ---------- Kopf ----------
const TON = { "": ["#a86a44", "#7c4529", "#532a1a"], happy: ["#b67448", "#88492b", "#5b2d1b"], sad: ["#a06a4c", "#784730", "#50301f"], angry: ["#aa5a3c", "#823b25", "#561f17"] };
function kopf(c, m, o) {
  const f = TON[m], t = o.t || 0, rund = ell(0, 0, 0.96), g = c.createRadialGradient(-0.3, -0.3, 0.1, 0, 0, 1.05); g.addColorStop(0, f[0]); g.addColorStop(0.6, f[1]); g.addColorStop(1, f[2]);
  zopf(c, ...ZOPF(m, t, o.schwung)); shape(c, ell(0, 0, 1.06), "#fff", null); shape(c, rund, g, INK, L);
  inside(c, rund, () => {
    const h = c => { c.moveTo(-1.1, -0.6); c.lineTo(1.2, -0.6); c.lineTo(1.1, -0.32); c.quadraticCurveTo(0.8, -0.26, 0.6, -0.36); c.lineTo(-0.5, -0.34); c.quadraticCurveTo(-0.6, 0.0, -0.72, 0.16); c.quadraticCurveTo(-0.76, 0.36, -0.94, 0.42); c.lineTo(-1.2, 0.3); c.closePath(); }; shape(c, h, HAAR, INK, 0.06);
    zug(c, 0.045, GLANZ, -0.72, -0.2, -0.76, 0.0, -0.86, 0.22); c.beginPath(); c.arc(0, 0, 0.82, 0.5, 1.25); strich(c, 0.07, "rgba(255,180,130,.3)");
  });
  shape(c, rund, null, INK, L);
  shape(c, ell(-0.66, 0.34, 0.15, 0.19), f[1], INK, 0.07); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.2; c.lineTo(-0.66 + Math.cos(a) * 0.13, 0.62 + Math.sin(a) * 0.13); } c.closePath(); c.fillStyle = "#cfe0ee"; c.fill(); strich(c, 0.055, INK); shape(c, ell(-0.66, 0.62, 0.045), INK, null);   // Ohr, Schraubenmutter als Ohrring
}
function auge(c, x, y, m, s, zu) {
  if (m === "happy" || zu === 1) { c.beginPath(); c.arc(x, y + 0.13, 0.2, Math.PI * 1.06, Math.PI * 1.94); strich(c, 0.115, INK); return; }
  if (zu === 2) { c.beginPath(); c.moveTo(x - 0.2, y - 0.1); c.lineTo(x + 0.08, y + 0.04); c.lineTo(x - 0.18, y + 0.17); strich(c, 0.11, INK); return; }   // zugekniffen
  const E = ell(x, y, 0.25, 0.3); shape(c, E, "#fffdf6", INK, 0.07);
  inside(c, E, () => { const r = 0.175; shape(c, ell(x + 0.07, y + 0.0, r, r * 1.12), "#7a3d10", INK, 0.05); shape(c, ell(x + 0.07, y, r * 0.6, r * 0.68), INK, null); shape(c, ell(x + 0.01, y - 0.09, 0.065), "#fff", null); shape(c, ell(x + 0.14, y + 0.08, 0.032), "#fff", null); });
  shape(c, E, null, INK, 0.07); c.beginPath(); c.arc(x, y + 0.02, 0.29, Math.PI * 1.12, Math.PI * 1.88); strich(c, 0.1, INK); for (const [a, b] of s > 0 ? [[0.26, 0.12], [0.2, 0.2]] : [[-0.26, 0.12], [-0.2, 0.2]]) { c.beginPath(); c.moveTo(x + a * 0.95, y - b); c.lineTo(x + a * 1.36, y - b - 0.1); strich(c, 0.06, INK); }
}
/** Großes, feuchtes Auge: schaut nach oben, unten steht das Wasser */
function traurigauge(c, x, y, s, zu) {
  if (zu) { c.beginPath(); c.arc(x, y - 0.05, 0.22, 0.2, Math.PI - 0.2); strich(c, 0.11, INK); return; }
  const E = ell(x, y, 0.29, 0.33); shape(c, E, "#fffdf6", INK, 0.07);
  inside(c, E, () => { shape(c, ell(x + 0.02, y - 0.02, 0.22, 0.25), "#7a3d10", INK, 0.05); shape(c, ell(x + 0.02, y - 0.02, 0.14, 0.17), INK, null); shape(c, ell(x, y + 0.3, 0.34, 0.16), "#a6e6ff", null); shape(c, ell(x - 0.07, y - 0.12, 0.085), "#fff", null); shape(c, ell(x + 0.1, y + 0.05, 0.05), "#fff", null); shape(c, poly([[x - 0.4, y - 0.5], [x + 0.4, y - 0.5], [x + 0.4, y - 0.22 + s * 0.08], [x - 0.4, y - 0.22 - s * 0.08]]), TON.sad[1], INK, 0.06); });
  shape(c, E, null, INK, 0.07);
}
function gesicht(c, m, o) {
  const X = 0.24, f = TON[m], ziel = o.ziel;
  for (const s of [-1, 1]) shape(c, ell(X + s * 0.5, 0.34, 0.19, 0.13), "rgba(255,84,70,.42)", null);
  if (m === "sad") for (const s of [-1, 1]) traurigauge(c, X + s * 0.34, 0.1, s, o.blink);
  if (m !== "sad") { for (const s of [-1, 1]) { auge(c, X + s * 0.33, 0.0, m, s, o.blink ? 1 : ziel && s > 0 ? 2 : 0); if (m !== "angry") { const h = !m && s > 0 && !ziel ? 0.07 : 0; if (m === "happy" || ziel || !m) zug(c, 0.1, HAAR, X + s * 0.33 - 0.18, -0.36 - h * 0.2 + (ziel && s > 0 ? 0.1 : 0), X + s * 0.33, -0.46 - h + (ziel && s > 0 ? 0.08 : 0), X + s * 0.33 + 0.19, -0.35 - h + (ziel && s > 0 ? 0.13 : 0)); } } }
  for (const [x, y] of [[-0.4, 0.27], [-0.28, 0.36], [-0.5, 0.39], [-0.36, 0.46], [0.4, 0.27], [0.28, 0.36], [0.5, 0.39], [0.36, 0.46], [-0.06, 0.12], [0.07, 0.09]]) shape(c, ell(X + x, y, 0.028), "#3a180d", null);
  shape(c, c => { c.moveTo(X - 0.11, 0.25); c.bezierCurveTo(X - 0.15, 0.36, X + 0.19, 0.38, X + 0.14, 0.24); }, null, INK, 0.075);
  const y = m === "sad" ? 0.6 : 0.55;
  if (m === "happy") { const u = c => { c.moveTo(X - 0.38, y - 0.07); c.quadraticCurveTo(X, y + 0.03, X + 0.38, y - 0.07); c.bezierCurveTo(X + 0.34, y + 0.42, X - 0.34, y + 0.42, X - 0.38, y - 0.07); c.closePath(); }; shape(c, u, "#6b1022", INK, 0.08); inside(c, u, () => { shape(c, ell(X, y + 0.3, 0.22, 0.14), "#ff6f7e", null); shape(c, box(X - 0.27, y - 0.14, 0.54, 0.16, 0.05), "#fff", INK, 0.035); shape(c, box(X - 0.03, y - 0.14, 0.06, 0.17, 0.01), INK, null); }); shape(c, u, null, INK, 0.08); }   // Zahnlücke
  else if (m === "sad") { zug(c, 0.1, INK, X - 0.24, y + 0.14, X - 0.14, y - 0.08, X, y + 0.02, X + 0.14, y + 0.12, X + 0.25, y + 0.1); zug(c, 0.055, INK, X - 0.06, y + 0.23, X + 0.02, y + 0.19, X + 0.1, y + 0.23); }
  else if (m === "angry") { const u = c => { c.moveTo(X - 0.33, y + 0.2); c.quadraticCurveTo(X - 0.33, y - 0.1, X, y - 0.09); c.quadraticCurveTo(X + 0.36, y - 0.13, X + 0.36, y + 0.13); c.quadraticCurveTo(X, y + 0.25, X - 0.33, y + 0.2); c.closePath(); }; shape(c, u, "#fff", INK, 0.08); inside(c, u, () => { c.beginPath(); for (const q of [-0.16, 0.01, 0.18]) { c.moveTo(X + q, y - 0.3); c.lineTo(X + q, y + 0.4); } c.moveTo(X - 0.5, y + 0.07); c.lineTo(X + 0.5, y + 0.03); strich(c, 0.045, INK); }); shape(c, u, null, INK, 0.08); }
  else if (ziel) { zug(c, 0.09, INK, X - 0.24, y + 0.0, X, y + 0.18, X + 0.3, y - 0.06); shape(c, c => { c.moveTo(X + 0.02, y + 0.08); c.bezierCurveTo(X + 0.02, y + 0.32, X + 0.27, y + 0.3, X + 0.23, y + 0.0); c.closePath(); }, "#ff6f7e", INK, 0.065); }
  else {                                                                              // breites Lächeln mit Zahnlücke und Grübchen
    const u = c => { c.moveTo(X - 0.4, y - 0.08); c.quadraticCurveTo(X, y + 0.08, X + 0.4, y - 0.1); c.bezierCurveTo(X + 0.34, y + 0.29, X - 0.32, y + 0.31, X - 0.4, y - 0.08); c.closePath(); };
    shape(c, u, "#fff", INK, 0.08); inside(c, u, () => { c.beginPath(); for (const q of [-0.22, 0.24]) { c.moveTo(X + q, y - 0.2); c.lineTo(X + q * 0.9, y + 0.4); } strich(c, 0.035, "#9aa3c0"); shape(c, box(X - 0.035, y - 0.1, 0.07, 0.4, 0.01), INK, null); }); shape(c, u, null, INK, 0.08);
    for (const q of [-1, 1]) { c.beginPath(); c.arc(X + q * 0.41, y - 0.09, 0.09, q > 0 ? -1.2 : Math.PI - 0.6, q > 0 ? 0.6 : Math.PI + 1.2); strich(c, 0.07, INK); }
  }
}
/** Blauer Bleistift, steckt schräg im Helmband; 0,0 = am Band, Spitze oben */
function bleistift(c, teil) {
  const s = box(-0.1, -0.86, 0.2, 1.0, 0.03), sp = poly([[-0.1, -0.86], [0, -1.14], [0.1, -0.86]]); if (teil) { weiss(c, s, sp); return; }
  shape(c, sp, "#f7d9a8", INK, 0.06); shape(c, poly([[-0.035, -1.04], [0, -1.14], [0.035, -1.04]]), INK, INK, 0.03); shape(c, s, linX(c, -0.1, 0.1, [[0, "#7fe0ff"], [0.45, "#28a8e6"], [1, "#1668b0"]]), INK, 0.06);
}
/** Bauhelm; 0,0 = Kopfmitte. schief/tief über Versatz von außen */
function helm(c, m, t, klein) {
  const g = m === "sad" ? ["#ffe88a", "#f2bc20", "#c47c0a"] : GELB;
  const kuppel = c => { c.moveTo(-1.06, -0.4); c.bezierCurveTo(-1.14, -1.02, -0.62, -1.42, 0, -1.42); c.bezierCurveTo(0.62, -1.42, 1.1, -1.02, 1.06, -0.4); c.closePath(); };
  const schirm = c => { c.moveTo(-1.14, -0.52); c.quadraticCurveTo(0.2, -0.68, 1.12, -0.56); c.bezierCurveTo(1.4, -0.52, 1.56, -0.4, 1.5, -0.28); c.quadraticCurveTo(1.34, -0.24, 1.08, -0.31); c.quadraticCurveTo(0.1, -0.44, -1.1, -0.27); c.quadraticCurveTo(-1.24, -0.38, -1.14, -0.52); c.closePath(); };
  const kamm = c => { c.moveTo(-0.2, -0.56); c.bezierCurveTo(-0.26, -1.1, -0.2, -1.52, 0.06, -1.54); c.bezierCurveTo(0.34, -1.52, 0.42, -1.1, 0.38, -0.56); c.closePath(); };
  c.save(); c.beginPath(); c.rect(-4, -4, 8, 8); ell(0, m === "sad" ? -0.17 : 0, 0.98)(c); c.clip("evenodd"); weiss(c, kuppel, schirm, kamm); if (!klein) at(c, -0.74, -0.56, -0.42, 1, () => bleistift(c, true)); c.restore();
  shape(c, kuppel, linX(c, -1.1, 1.1, [[0, g[2]], [0.25, g[1]], [0.45, g[0]], [0.7, g[1]], [1, g[2]]]), INK, L);
  inside(c, kuppel, () => {
    for (const [x, q] of [[-0.62, -0.5], [0.78, 0.62]]) { zug(c, 0.13, "rgba(170,95,0,.35)", x, -0.5, x * 1.02, -1.0, q * 0.9, -1.24); }
    for (const [a, b, d, e] of [[-0.5, -0.78, -0.36, -0.92], [-0.44, -0.68, -0.32, -0.8], [0.62, -1.02, 0.78, -0.94]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); strich(c, 0.04, "#8a5206"); }   // Kratzer
    c.beginPath(); c.arc(0, -0.4, 0.9, -2.55, -2.05); strich(c, 0.1, "rgba(255,255,255,.85)");
  });
  shape(c, kamm, linX(c, -0.2, 0.4, [[0, g[1]], [0.35, "#fff6b0"], [0.7, g[1]], [1, g[2]]]), INK, 0.07); zug(c, 0.06, "rgba(255,255,255,.8)", 0.0, -1.36, -0.05, -1.1, -0.04, -0.8);
  shape(c, kuppel, null, INK, L); shape(c, kamm, null, INK, 0.07);
  if (!klein) { at(c, -0.74, -0.56, -0.42, 1, () => bleistift(c)); at(c, -0.86, -0.78, -0.42, 1, () => shape(c, box(-0.17, -0.06, 0.34, 0.13, 0.05), "#ee2f36", INK, 0.055)); }
  shape(c, schirm, lin(c, -0.62, -0.26, [[0, g[0]], [0.4, g[1]], [1, g[2]]]), INK, L); zug(c, 0.055, "rgba(255,255,255,.7)", 0.3, -0.53, 1.0, -0.52, 1.32, -0.42);
  at(c, 0.7, -0.79, 0.35, 1, () => {                                                  // Marienkäfer-Sticker
    shape(c, ell(0, 0, 0.23, 0.2), "#fff", "rgba(120,60,0,.55)", 0.025); shape(c, ell(0.13, 0, 0.075, 0.09), INK, null); shape(c, ell(-0.02, 0, 0.145, 0.135), "#f0323a", INK, 0.035); c.beginPath(); c.moveTo(-0.16, 0); c.lineTo(0.12, 0); strich(c, 0.03, INK); for (const [a, b] of [[-0.07, -0.065], [0.04, -0.07], [-0.07, 0.065], [0.04, 0.07]]) shape(c, ell(a, b, 0.028), INK, null);
  });
}
function brille(c, t) {                                                               // rote Schutzbrille
  const X = 0.24, b = c => { c.moveTo(X - 0.72, -0.27); c.quadraticCurveTo(X, -0.36, X + 0.74, -0.28); c.quadraticCurveTo(X + 0.86, 0.02, X + 0.68, 0.24); c.quadraticCurveTo(X + 0.3, 0.32, X + 0.09, 0.12); c.quadraticCurveTo(X, 0.05, X - 0.09, 0.12); c.quadraticCurveTo(X - 0.3, 0.32, X - 0.66, 0.24); c.quadraticCurveTo(X - 0.84, 0.02, X - 0.72, -0.27); c.closePath(); };
  c.save(); c.beginPath(); ell(0, 0, 0.96)(c); c.clip(); zug(c, 0.32, INK, -1.1, -0.02, -0.8, -0.06, -0.4, -0.02); zug(c, 0.18, "#5b6480", -1.1, -0.02, -0.8, -0.06, -0.4, -0.02); c.restore();
  c.save(); c.beginPath(); c.rect(-4, -4, 8, 8); ell(0, 0, 0.98)(c); c.clip("evenodd"); weiss(c, b); c.restore();
  shape(c, b, "#c4152a", INK, L);
  for (const s of [-1, 1]) {
    const gl = c => { c.moveTo(X + s * 0.1, -0.2); c.quadraticCurveTo(X + s * 0.4, -0.26, X + s * 0.66, -0.2); c.quadraticCurveTo(X + s * 0.74, 0.02, X + s * 0.6, 0.15); c.quadraticCurveTo(X + s * 0.32, 0.22, X + s * 0.14, 0.03); c.closePath(); };
    shape(c, gl, lin(c, -0.24, 0.2, [[0, "#ff5a3c"], [0.6, "#ff9a3c"], [1, "#ffd05a"]]), INK, 0.06);
    inside(c, gl, () => { shape(c, ell(X + s * 0.36 + 0.06, 0.03, 0.1, 0.11), INK, null); shape(c, ell(X + s * 0.36 + 0.02, -0.01, 0.034), "#fff", null); c.beginPath(); c.moveTo(X + s * 0.05, 0.0); c.lineTo(X + s * 0.72, -0.29); strich(c, 0.17, INK); c.beginPath(); c.moveTo(X + s * 0.36 - 0.24, 0.22); c.lineTo(X + s * 0.36 - 0.06, -0.24); strich(c, 0.08, "rgba(255,255,255,.55)"); });
  }
}
const tropfen = (c, a, b, s) => { const q = c => { c.moveTo(a, b - 0.24 * s); c.bezierCurveTo(a + 0.2 * s, b + 0.06, a + 0.12 * s, b + 0.2 * s, a, b + 0.2 * s); c.bezierCurveTo(a - 0.12 * s, b + 0.2 * s, a - 0.2 * s, b + 0.06, a, b - 0.24 * s); }; shape(c, q, "#8fdcff", INK, 0.06); };
const mass = (r, m) => (r > 32 && r < 50 ? [0.84, { "": 0.12, happy: 0.14, sad: 0, angry: 0.26 }[m]] : [1, 0]);   // Reihe im Blatt: etwas kleiner, mit Luft
let deck = 1;
const setze = (c, x, y, r, dir, m, fn) => { const [k, dx] = mass(r, m); at(c, x + dx * r * dir, y + (1 - k) * r, 0, r * dir * k, fn, r * k); };
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                              // der Kopf bringt seinen Rand selbst mit
  face: {
    eye: "shades", brow: "none", blush: false,                                       // Gesicht zeichnet der Stil selbst
    under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; setze(c, x, y, r, dir, P.mood, () => kopf(c, P.mood, o)); },
    mouth(c, ch, x, y, r, dir, lw, o, P) { const m = P.mood, t = o.t || 0, klein = r < 32; setze(c, x, y, r, dir, m, () => {
      gesicht(c, m, o);
      if (m === "angry") brille(c, t);
      if (m === "sad") { at(c, 0.02, 0.17, -0.13 + Math.sin(t * 2) * 0.02, 1, () => helm(c, m, t, klein)); tropfen(c, 0.24 + 0.5, 0.5 + (t * 0.6 % 1) * 0.12, 1); tropfen(c, 0.24 - 0.5, 0.46, 1); }
      else at(c, 0, m === "happy" ? -0.14 : m === "angry" ? 0.0 : -0.07, m === "happy" ? -0.13 : m === "angry" ? 0.1 : 0, 1, () => helm(c, m, t, klein));
    }); },
  },
};

// ---------- Super ----------
const PX = 850, PY = -118, SEIL = 440;                                                // Aufhängung am Kranarm, Seillänge
const kreis = a => [PX + Math.sin(a) * SEIL, PY + Math.cos(a) * SEIL];
const JETZT = 0.66, RUND = 2.6, LOS = 0.9;                                             // Winkel beim Loslassen, Dauer einer Runde, Zeitpunkt
const WURF = [[...kreis(JETZT)], [1500, 0], [1724, 584]];                             // Flug: tangential vom Bogen, über die Gegnerin, unter der Latte ins Netz
const flug = k => [0, 1].map(i => (1 - k) ** 2 * WURF[0][i] + 2 * k * (1 - k) * WURF[1][i] + k * k * WURF[2][i]);
/** Seilwinkel: schwingt nach rechts hoch, bei LOS genau durch JETZT, dann aus und zurück */
const pendel = u => 0.1 - 0.85 * Math.cos((u + 0.0476) / RUND * TAU);
function baustelle(c, t) {                                                            // Morgenhimmel über der Baustelle
  c.fillStyle = lin(c, -280, 330, [[0, "#4f8fd6"], [0.42, "#9cc4e8"], [0.72, "#ffd6a8"], [1, "#ffb184"]]); c.fillRect(-60, -300, 1900, 634);
  glow(c, 560, 250, 520, "255,244,200", 0.95, 0.7); shape(c, ell(560, 240, 66), "#ffe27a", null);
  c.fillStyle = "rgba(255,255,255,.65)"; for (const [x, y, s] of [[250, -120, 1], [1480, -170, 1.1], [1660, 10, 0.7]]) { c.beginPath(); for (const [a, b, r] of [[-70, 8, 30], [-26, -10, 44], [30, -2, 38], [76, 10, 26]]) { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); } c.fill(); }
  c.fillStyle = "#8fa3cf"; for (const [x, w, h] of [[60, 120, 150], [200, 90, 220], [680, 100, 130], [800, 130, 200], [980, 90, 110], [1520, 130, 180], [1680, 140, 250]]) { c.fillRect(x, 330 - h, w, h + 4); }
  c.fillStyle = "rgba(255,240,190,.75)"; for (const [x, y] of [[90, 210], [130, 250], [230, 140], [230, 190], [260, 240], [840, 160], [880, 210], [1560, 180], [1600, 230], [1720, 110], [1770, 160], [1720, 210]]) c.fillRect(x, y, 16, 22);
  // Rohbau hinten rechts
  const r = "#c3bfd6", k = "#aeaccb"; for (let e = 0; e < 3; e++) { const y = 330 - e * 92; for (let i = 0; i < 4 - (e === 2 ? 1 : 0); i++) { shape(c, box(1130 + i * 100, y - 92, 16, 92, 0), r, k, 4); } shape(c, box(1112, y - 100, 344 - (e === 2 ? 100 : 0), 16, 3), "#cfc8da", k, 4); }
  gitter(c, -300, 330, 60, 74, true);
  for (let i = 0; i < 9; i++) shape(c, box(-40 + i * 214, 288, 206, 46, 4), i % 2 ? "#e9eef8" : "#f4a02c", "#5a4a66", 5);   // Bauzaun
  c.fillStyle = "#4a4468"; c.fillRect(-60, 330, 1900, 14);
}
function gitter(c, x0, x1, y, h, hoch) {                                               // Gitterträger, waagerecht (hoch: senkrecht)
  const p = (a, b) => (hoch ? [b, a] : [a, b]), n = Math.round((x1 - x0) / (h * 1.05)), d = (x1 - x0) / n, w = c => { for (let i = 0; i < n; i++) { const a = x0 + i * d; c.moveTo(...p(a, y)); c.lineTo(...p(a + d / 2, y + h)); c.lineTo(...p(a + d, y)); } };
  c.beginPath(); w(c); strich(c, 19, INK); c.beginPath(); w(c); strich(c, 9, "#e89a0a");
  for (const q of [y, y + h]) { c.beginPath(); c.moveTo(...p(x0, q)); c.lineTo(...p(x1, q)); strich(c, 27, INK); c.beginPath(); c.moveTo(...p(x0, q)); c.lineTo(...p(x1, q)); strich(c, 15, "#ffc814"); const e = q - 3; c.beginPath(); c.moveTo(...p(x0, e)); c.lineTo(...p(x1, e)); strich(c, 4, "#fff08a"); }
}
/** Seil im Muster ihres Zopfs, unten der große Haken; offen = Sicherung klappt weg. geist = nur Haken und Ball */
const HAK = 150, RB = 78;                                                             // Hakengröße, Ballradius
function amSeil(c, a, t, offen, geist) {
  at(c, PX, PY, -a, 1, () => {
    const l = SEIL - 250;
    if (!geist) { const n = 7, h = l / n; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, l); strich(c, 44, INK); for (let i = 0; i < n; i++) for (const q of i % 2 ? [1, -1] : [-1, 1]) { const y = 4 + i * h; shape(c, c => { c.moveTo(q * 3, y + h * 1.15); c.bezierCurveTo(-q * 8, y + h * 0.7, q * 4, y, q * 14, y - 2); c.bezierCurveTo(q * 24, y + h * 0.3, q * 20, y + h * 0.9, q * 3, y + h * 1.15); c.closePath(); }, HAAR, INK, 4); c.beginPath(); c.moveTo(q * 14, y + 7); c.quadraticCurveTo(q * 15, y + h * 0.6, q * 7, y + h * 0.85); strich(c, 4.5, GLANZ); } }
    at(c, 0, l, 0, 1, () => {
      c.save(); c.scale(-1, 1); if (!geist) at(c, 0, 0, 0, HAK, () => haken(c, 0, 0, 0, 1, true)); at(c, 0, 0, 0, HAK, () => haken(c, 0, 0, 0, 1, false)); c.restore();   // Maul zeigt in Flugrichtung
      if (!geist) { const w = -offen * 1.25; at(c, 10, 48, w, 1.25, () => { const s = c => { c.moveTo(-9, -4); c.lineTo(12, -6); c.lineTo(62, 34); c.lineTo(52, 48); c.closePath(); }; shape(c, s, "#eaf4ff", INK, 7); shape(c, ell(0, 0, 9), "#fff", INK, 5); }); shape(c, box(-28, -26, 56, 20, 8), "#36b3e8", INK, 6); }
    });
  });
}
/** Ball mit dünnem Netz; der Ring oben (Richtung w) hängt im Haken */
function netzball(c, x, y, w, t, dreh) {
  shape(c, ell(x, y, RB + 9), "#fff", null); K.drawBall(c, "klassik", x, y, RB, dreh, 1, null, { t });
  at(c, x, y, w, 1, () => {
    const g = c => { for (const q of [-1, 1]) { c.moveTo(0, -RB - 30); c.quadraticCurveTo(q * 26, -RB - 4, q * RB * 0.72, -RB * 0.7); c.moveTo(0, -RB - 30); c.quadraticCurveTo(q * 10, -RB, q * RB * 0.3, -RB * 0.95); } };
    c.beginPath(); g(c); strich(c, 11, INK); c.beginPath(); g(c); strich(c, 5, "#ffe27a");
    c.beginPath(); c.arc(0, -RB - 42, 15, 0, TAU); strich(c, 17, INK); strich(c, 8, "#ffe27a");
  });
}
const superbild = {
  zeit: 1, arena: "zug", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: 1100, y: 300, alpha: 0 } }),     // Köpfe und Ball zeichnet der Aufbau groß
  hinten(c, s) {
    baustelle(c, s.t);
    schatten(c, 350, 150, 0.35, 700); schatten(c, 1300, 74, 0.3, 672);
  },
  vorn(c, s) {
    const t = s.t, u = t % RUND, a = pendel(u), frei = u > LOS, k = Math.min(1, (u - LOS) / 0.75), offen = K.smooth(K.clamp((u - LOS + 0.04) / 0.1, 0, 1)) * (u < RUND - 0.5 ? 1 : 0);
    // Kran
    gitter(c, -80, 1010, -196, 62, false);
    shape(c, box(28, -214, 138, 116, 14), lin(c, -214, -98, [[0, "#ffd84a"], [1, "#e89a0a"]]), INK, 8); shape(c, box(84, -194, 66, 58, 8), "#a8e4ff", INK, 6); c.beginPath(); c.moveTo(98, -146); c.lineTo(120, -186); strich(c, 7, "rgba(255,255,255,.8)");
    const wb = Math.sin(t * 2) * 5; c.beginPath(); c.moveTo(330, -134); c.lineTo(330 + wb, -84); c.lineTo(270 + wb, -30); c.moveTo(330 + wb, -84); c.lineTo(390 + wb, -30); strich(c, 7, INK); at(c, 330 + wb, -30, Math.sin(t * 2) * 0.05, 1, () => {   // Badewanne mit Ente
      shape(c, c => { c.moveTo(2, -4); c.bezierCurveTo(-14, -14, -10, -52, 16, -50); c.bezierCurveTo(38, -48, 38, -28, 30, -20); c.lineTo(30, 6); c.lineTo(-40, 6); c.quadraticCurveTo(-50, -12, -46, -26); c.quadraticCurveTo(-28, -8, 2, -4); c.closePath(); }, "#ffe03a", INK, 6); shape(c, poly([[34, -38], [56, -32], [34, -24]]), "#ff7a1c", INK, 5); shape(c, ell(20, -36, 4.5), INK, null);
      for (const [x, r] of [[-52, 15], [52, 14], [-30, 11], [36, 10]]) shape(c, ell(x, 0, r), "#fff", INK, 5);
      for (const x of [-38, 38]) shape(c, ell(x, 66, 9), "#ffc814", INK, 5);
      shape(c, c => { c.moveTo(-76, 2); c.lineTo(76, 2); c.bezierCurveTo(74, 50, 50, 62, 30, 62); c.lineTo(-30, 62); c.bezierCurveTo(-50, 62, -74, 50, -76, 2); c.closePath(); }, lin(c, 2, 62, [[0, "#ffffff"], [1, "#a9c3e8"]]), INK, 7); shape(c, box(-84, -6, 168, 16, 8), "#fff", INK, 6); });
    // Der Schwungbogen zeigt den richtigen Moment: rot, grün, rot
    const bg = (von, bis, w, col) => { c.beginPath(); c.arc(PX, PY, SEIL, Math.PI / 2 - von, Math.PI / 2 - bis, true); strich(c, w, col); };
    bg(-0.72, 1.28, 40, INK); bg(-0.72, 1.28, 25, "#ff4d4a"); c.lineCap = "butt"; bg(0.36, 1.05, 40, INK); bg(0.385, 1.025, 25, "#7df04a"); c.lineCap = "round";
    at(c, 0, -5, 0, 1, () => { bg(-0.7, 1.26, 5, "rgba(255,255,255,.45)"); });
    // Genau richtig: schlanke Bahn über die Gegnerin bis ins Netz
    { const p = c => { for (let i = 0; i <= 30; i++) { const q = flug(0.2 + i / 30 * 0.76); i ? c.lineTo(...q) : c.moveTo(...q); } }, [zx, zy] = WURF[2], w = Math.atan2(zy - WURF[1][1], zx - WURF[1][0]);
      c.save(); c.setLineDash([24, 24]); c.beginPath(); p(c); strich(c, 21, INK); c.beginPath(); p(c); strich(c, 10, "#9bff5a"); c.restore(); at(c, zx, zy, w, 1, () => shape(c, poly([[-34, -31], [30, 0], [-34, 31]]), "#9bff5a", INK, 8)); }
    // Ein Nachbild: Hier kam der Ball her
    if (u > 0.3 && u < 1.3) { const g = -0.3, [x, y] = kreis(g); c.save(); c.globalAlpha = 0.5; shape(c, ell(x, y, RB - 6), "#fff", null); K.drawBall(c, "klassik", x, y, RB - 12, 0.2, 0.55, null, { t }); c.globalAlpha = 0.5; amSeil(c, g, t, 0, true); c.restore(); }
    // Laufkatze, Zopfseil, Haken, Ball
    if (!frei) netzball(c, ...kreis(a), -a, t, 0.4);
    amSeil(c, a, t, offen);
    if (frei && k < 1) { const [x, y] = flug(k), d = Math.exp(-k * 5); netzball(c, x, y, -0.75 - (1 - d) * 1.2, t, 0.4 + k * 3); }
    if (frei && k < 0.3) at(c, PX, PY, -a, 1, () => { for (const [x, y, q] of [[100, 246, -0.5], [122, 276, -0.1]]) at(c, x, y, q, 1, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(30, 0); strich(c, 18, INK); strich(c, 8, "#ffe95a"); }); });
    shape(c, box(PX - 62, PY - 32, 124, 42, 10), "#ee2f36", INK, 7); for (const q of [-36, 36]) shape(c, ell(PX + q, PY - 32, 15), "#cfd8ea", INK, 6);
    // Gegnerin springt nach dem Seil und kommt zu kurz
    const h = Math.abs(Math.sin(t * 2.4)) * 24; for (const q of [-1, 1]) { for (const [x, r] of [[34, 15], [60, 21], [92, 13]]) shape(c, ell(1300 + q * x, 662 - r * 0.7, r, r * 0.85), "#fff", INK, 5); }
    K.drawHead(c, "nala", 1300, 506 - h, 84, { dir: -1, mood: "sad", look: -1.3, t }); K.drawWornShoe(c, undefined, 1292, 602 - h, 33, -1, "#22d3ee", 0.4, t);
    // Konny steht auf dem Knopf und drückt ihn ein
    const KX = 350, sk = box(KX - 118, 664, 236, 46, 12); shape(c, c => { c.moveTo(KX - 84, 668); c.lineTo(KX - 84, 656); c.bezierCurveTo(KX - 80, 640, KX + 80, 640, KX + 84, 656); c.lineTo(KX + 84, 668); c.closePath(); }, lin(c, 640, 668, [[0, "#ff7a5c"], [1, "#d3202e"]]), INK, 8);
    shape(c, sk, "#ffc814", INK, 8); inside(c, sk, () => { for (let i = 0; i < 7; i++) shape(c, poly([[KX - 130 + i * 44, 716], [KX - 108 + i * 44, 716], [KX - 84 + i * 44, 658], [KX - 106 + i * 44, 658]]), INK, null); }); shape(c, sk, null, INK, 8);
    K.drawHead(c, "idee", KX - 14, 500, 100, { dir: 1, mood: "", ziel: true, schwung: a, t }); K.drawWornShoe(c, undefined, KX + 8, 622, 38, 1, "#ff6b1a", 0.06, t);
    for (const [x, y, u, v] of [[106, 634, 34, -20], [122, 654, 42, -4], [-100, 634, -30, -20], [-122, 654, -40, -4]]) { c.beginPath(); c.moveTo(KX + x, y); c.lineTo(KX + x + u, y + v); strich(c, 19, INK); strich(c, 9, "#ffe95a"); }
  },
};
export default { name: "Kran-Konny", satz: "Sie hebt alles hoch: Stahlträger, Einkaufstaschen und die Stimmung.", char: { skin: "#7c4529", hair: "#2a1c2e", acc: "#ffc814" }, stil, superName: "Am Haken", superSatz: "Ein Kranseil schwingt den Ball übers Feld. Beim zweiten Druck lässt der Haken los.", superFarbe: "#ffc814", superbild };
