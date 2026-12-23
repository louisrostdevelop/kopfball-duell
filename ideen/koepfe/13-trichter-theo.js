// Trichter-Theo: Grammofon aus Nussholz mit goldenem Blütentrichter, darin wohnt ein Vogel. Super: Der Schuss kommt als Klang noch einmal.
import * as K from "../kit.js";
const { INK, G, M, TAU, at, box, ell, glow, inside, lin, linX, poly, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8;                                                     // Kontur, Sticker-Rand (Radius = 1)
const TON = {                                                                         // Holz hell/mittel/dunkel, Gold hell/mittel/dunkel, Samt hell/dunkel
  "": ["#e2a566", "#b06f38", "#6f3c1c", "#fff0a0", "#ffc62e", "#c57a12", "#e8304a", "#6d0d2a"],
  happy: ["#efb473", "#bd7a3e", "#7b4420", "#fff6b8", "#ffd13d", "#d98a14", "#ff4460", "#7d1030"],
  sad: ["#cf9a6c", "#a06a44", "#663a26", "#fbe59a", "#eebb3e", "#a86a18", "#a34a5c", "#4c1a2c"],
  angry: ["#e58a4c", "#b2512a", "#6b2413", "#ffe67a", "#ffb01c", "#c25e0c", "#ff2b3c", "#6b0618"],
};
const weiss = (c, ...ps) => { for (const p of ps) { c.beginPath(); p(c); strich(c, WEISS, "#fff"); } };
const linie = (c, w, col, x0, y0, ...k) => { c.beginPath(); c.moveTo(x0, y0); for (let i = 0; i < k.length; i += 4) c.quadraticCurveTo(k[i], k[i + 1], k[i + 2], k[i + 3]); strich(c, w, col); };

// ---------- Trichter ----------
// Haltung: Hals (Bezier aus dem Kopf), Öffnung bei x, y; A = Richtung, in die er ruft; tief/breit = Halbachsen der Öffnung
const ORT = {
  "": { hals: [[-0.55, -0.6], [-1.05, -0.72], [-1.62, -1.2], [-1.05, -1.36]], x: 0.46, y: -1.42, A: -0.1, tief: 0.68, breit: 0.78, vogel: 1.04 },
  happy: { hals: [[-0.5, -0.6], [-0.95, -0.7], [-1.5, -0.85], [-1.02, -1.16]], x: 0.3, y: -1.52, A: -0.3, tief: 0.98, breit: 0.9, vogel: 1.18 },
  angry: { hals: [[-0.5, -0.6], [-0.95, -0.72], [-1.45, -1.3], [-0.86, -1.34]], x: 0.84, y: -1.2, A: 0.1, tief: 0.55, breit: 0.86, vogel: 1.05 },
  schuss: { hals: [[-0.5, -0.6], [-0.95, -0.6], [-1.2, -0.95], [-0.66, -1.02]], x: 0.62, y: -1.62, A: -0.62, tief: 0.6, breit: 0.8, vogel: 1.02 },
  klein: { hals: [[-0.6, -0.3], [-1.65, -0.35], [-1.6, -1.5], [-0.6, -1.36]], x: 0.32, y: -1.2, A: 0, tief: 1.1, breit: 0.96, vogel: 1.3 },
  sad: { hals: [[-0.3, -0.8], [-0.34, -1.56], [-1.1, -1.62], [-1.12, -0.84]], x: -1.22, y: 0.36, A: 1.62, tief: 0.54, breit: 0.72, vogel: 0.98 },
};
const pkt = (b, a, k = 1) => { const u = Math.cos(a) * b.tief * k, v = Math.sin(a) * b.breit * k, q = Math.cos(b.A), s = Math.sin(b.A); return [b.x + u * q - v * s, b.y + u * s + v * q]; };
const N = 8;                                                                          // acht breite Bleche, Rand nur leicht gewellt
const rand = (b, k = 1) => c => { for (let i = 0; i <= N; i++) { const d = TAU / N, a = (i - 0.5) * d, p = pkt(b, a, k); if (!i) c.moveTo(...p); else c.quadraticCurveTo(...pkt(b, a - d / 2, k * 1.16), ...p); } c.closePath(); };
/** Linie auf der Außenseite vom Hals zum Rand; k = -1 (oben) bis 1 (unten) */
function flanke(b, k) { const [sx, sy] = b.hals[3], dx = b.x - sx, dy = b.y - sy, l = Math.hypot(dx, dy), q = [dx / l, dy / l], P = (u, v) => [sx + q[0] * u * l - q[1] * v, sy + q[1] * u * l + q[0] * v]; return [P(0, 0.15 * k), P(0.5, 0.2 * k), P(0.8, b.breit * 0.5 * k), P(1, b.breit * 0.99 * k)]; }
const kegel = b => c => { const o = flanke(b, -1), u = flanke(b, 1); c.moveTo(...o[0]); c.bezierCurveTo(...o[1], ...o[2], ...o[3]); c.lineTo(...u[3]); c.bezierCurveTo(...u[2], ...u[1], ...u[0]); c.closePath(); };
const hals = b => c => { const h = b.hals; c.moveTo(...h[0]); c.bezierCurveTo(...h[1], ...h[2], ...h[3]); };
function trichter(c, m, o) {
  const f = TON[m], t = o.t || 0, wut = m === "angry", w = wut ? Math.sin(t * 17) * 0.015 : Math.sin(t * (m === "sad" ? 1.8 : 3)) * 0.03, b = { ...ORT[o.klein && m !== "sad" ? "klein" : wut && o.still ? "schuss" : m] }; b.A += w; b.y += w * 0.6;
  const K1 = kegel(b), R = rand(b), H = hals(b);
  if (o.klein && m !== "sad") {                                                       // klein: nur Blüte und Küken, breiter Goldrand
    const I = ell(b.x, b.y - 0.04, 0.78, 0.68); c.beginPath(); H(c); strich(c, 0.64, "#fff"); weiss(c, R); c.beginPath(); H(c); strich(c, 0.44, INK); c.beginPath(); H(c); strich(c, 0.24, f[4]); shape(c, R, lin(c, b.y - 0.9, b.y + 0.9, [[0, f[3]], [0.5, f[4]], [1, f[4]]]), INK, 0.12); shape(c, I, "#7d1030", INK, 0.1);
    at(c, b.x, b.y - 0.02, 0, 1.6, () => { shape(c, ell(0, 0, 0.36, 0.36), "#ffe84a", INK, 0.05); for (const q of [-1, 1]) shape(c, ell(q * 0.15, -0.06, 0.065, 0.08), INK, null); shape(c, poly([[-0.12, 0.05], [0.12, 0.05], [0, 0.2]]), "#ff6a1c", INK, 0.04); }); return;
  }
  if (wut && !o.still) for (let i = 0; i < 3; i++) { const q = 0.5 + i * 0.24 + (t * 2.2 % 1) * 0.1, a = c => { const e = { ...b, x: b.x + Math.cos(b.A) * q, y: b.y + Math.sin(b.A) * q, tief: 0.24, breit: b.breit * (0.55 + i * 0.16) }; for (let j = 0; j <= 14; j++) { const p = pkt(e, -1.1 + j / 14 * 2.2); j ? c.lineTo(...p) : c.moveTo(...p); } }; for (const [l, col] of [[0.27, "#fff"], [0.18, INK], [0.085, "#ffe04a"]]) { c.beginPath(); a(c); strich(c, l, col); } }
  c.beginPath(); H(c); strich(c, 0.55, "#fff"); weiss(c, K1, R);
  c.beginPath(); H(c); strich(c, 0.36, INK); c.beginPath(); H(c); strich(c, 0.2, f[4]); at(c, -0.03, -0.03, 0, 1, () => { c.beginPath(); H(c); strich(c, 0.06, f[3]); });
  // Außenseite: Bleche abwechselnd hell und dunkel
  const o1 = flanke(b, -1)[3], u1 = flanke(b, 1)[3], g = c.createLinearGradient(...o1, ...u1); g.addColorStop(0, f[4]); g.addColorStop(0.3, f[3]); g.addColorStop(0.55, f[4]); g.addColorStop(1, f[5]);
  shape(c, K1, g, INK, L); inside(c, K1, () => { for (const k of [-0.5, 0.02, 0.54]) { const p = flanke(b, k); c.beginPath(); c.moveTo(...p[0]); c.bezierCurveTo(...p[1], ...p[2], ...p[3]); strich(c, 0.05, f[5]); } const p = flanke(b, -0.76); c.beginPath(); c.moveTo(...p[0]); c.bezierCurveTo(...p[1], ...p[2], ...p[3]); strich(c, 0.06, "rgba(255,255,255,.75)"); }); shape(c, K1, null, INK, L);
  { const p = b.hals[3]; at(c, p[0], p[1], Math.atan2(b.y - p[1], b.x - p[0]), 1, () => shape(c, box(-0.1, -0.23, 0.18, 0.46, 0.07), f[4], INK, 0.07)); }   // Messingring am Hals
  // Öffnung: breiter Goldrand, innen dunkel
  shape(c, R, lin(c, b.y - 0.9, b.y + 0.9, [[0, f[3]], [0.45, f[4]], [1, f[5]]]), INK, L);
  inside(c, R, () => { for (let i = 0; i < N; i++) { c.beginPath(); c.moveTo(...pkt(b, (i - 0.5) * TAU / N, 1.05)); c.lineTo(...pkt(b, (i - 0.5) * TAU / N, 0.7)); strich(c, 0.05, f[5]); } }); shape(c, R, null, INK, L);
  const I = c => { for (let i = 0; i <= 40; i++) { const p = pkt(b, i / 40 * TAU, 0.79); i ? c.lineTo(...p) : c.moveTo(...p); } c.closePath(); };
  const d = c.createRadialGradient(b.x, b.y, 0.1, b.x, b.y, 0.8); d.addColorStop(0, "#12061c"); d.addColorStop(0.6, "#2a0b22"); d.addColorStop(1, "#6b2a1c"); shape(c, I, d, INK, 0.06);
  c.beginPath(); for (let i = 0; i < 20; i++) { const a = Math.PI * 1.15 - b.A + i / 19 * 0.8, p = pkt(b, a, 0.93); i ? c.lineTo(...p) : c.moveTo(...p); } strich(c, 0.06, "rgba(255,255,255,.9)");
  // Der Untermieter
  const vx = b.x, vy = b.y + (m === "happy" ? -0.02 - Math.abs(Math.sin(t * 5)) * 0.08 : m === "sad" ? 0.04 : 0.1);
  c.save(); if (m !== "happy" && m !== "sad") { c.beginPath(); I(c); c.clip(); } at(c, vx, vy, m === "sad" ? 0.08 : 0, b.vogel, () => vogel(c, m, t)); c.restore();
}
/** Gelbes Küken, hält sich die Flügel an die Ohren. 0,0 = Bauchmitte, etwa 0.9 breit; col für das Echo */
function vogel(c, m, t, ruft) {
  const w = Math.sin(t * (m === "happy" ? 9 : 4)) * 0.05, lw = 0.06, auf = m === "happy" || m === "angry" || ruft;
  const fl = s => at(c, s * (m === "happy" ? 0.38 : m === "sad" ? 0.33 : 0.35), m === "happy" ? -0.12 : m === "sad" ? 0.14 : -0.06, s * (m === "happy" ? 0.85 + w * 2 : m === "sad" ? -0.25 : 0.12 + w), 1, () => shape(c, ell(0, 0, 0.12, m === "happy" ? 0.27 : 0.21), "#ff9f1c", INK, lw));
  if (m === "happy") { fl(-1); fl(1); }
  for (const a of [-0.45, 0.05, 0.5]) { c.beginPath(); c.moveTo(0, -0.34); c.lineTo(Math.sin(a) * 0.2, -0.36 - Math.cos(a) * (m === "sad" ? 0.09 : 0.17)); strich(c, 0.08, "#ff9f1c"); }
  shape(c, ell(0, 0, 0.35, 0.37), lin(c, -0.37, 0.37, [[0, "#fff58a"], [0.55, "#ffe03a"], [1, "#ffb81c"]]), INK, lw);
  if (m === "happy") for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 0.16, -0.07, 0.07, Math.PI, TAU); strich(c, 0.06, INK); }
  else for (const s of [-1, 1]) { shape(c, ell(s * 0.15, -0.07, 0.065, 0.08), INK, null); shape(c, ell(s * 0.15 - 0.02, -0.1, 0.025), "#fff", null); if (m) { const k = m === "angry" ? 1 : -1; c.beginPath(); c.moveTo(s * 0.24, -0.2 - k * 0.04); c.lineTo(s * 0.08, -0.2 + k * 0.04); strich(c, 0.055, INK); } }
  if (auf) { shape(c, ell(0, 0.13, 0.13, 0.13), "#ff6a1c", INK, 0.05); shape(c, ell(0, 0.14, 0.065, 0.06), "#7a0f1c", null); } else shape(c, poly([[-0.1, 0.03], [0.1, 0.03], [0, 0.17]]), "#ff6a1c", INK, 0.05);
  if (m === "sad") shape(c, c => { c.moveTo(0.2, 0.0); c.quadraticCurveTo(0.3, 0.16, 0.2, 0.18); c.quadraticCurveTo(0.1, 0.16, 0.2, 0.0); }, "#9fe2ff", INK, 0.035);
  if (m !== "happy") { fl(-1); fl(1); }
}
const note = (c, x, y, s, rot, doppelt, col = "#ffd13d") => at(c, x, y, rot, s, () => {
  const p = () => { c.beginPath(); c.moveTo(0.11, 0); c.lineTo(0.11, -0.52); if (doppelt) { c.lineTo(0.52, -0.62); c.lineTo(0.52, -0.1); } else c.quadraticCurveTo(0.2, -0.32, 0.34, -0.26); }, k = [[0, 0], ...(doppelt ? [[0.41, -0.1]] : [])];
  p(); strich(c, 0.33, "#fff"); for (const [a, b] of k) shape(c, ell(a, b, 0.14, 0.11, -0.3), "#fff", "#fff", 0.24); p(); strich(c, 0.2, INK); for (const [a, b] of k) shape(c, ell(a, b, 0.14, 0.11, -0.3), INK, INK, 0.12); p(); strich(c, 0.08, col); for (const [a, b] of k) shape(c, ell(a, b, 0.14, 0.11, -0.3), col, null); });

// ---------- Kopf ----------
const TELLER = ell(0, 0.92, 1.18, 0.4), KANTE = ell(0, 1.0, 1.18, 0.4);
/** Schallplatte als Kragen: helle Rillen, rotes Etikett */
function platte(c, m, t) {
  shape(c, KANTE, "#0f0d22", INK, L); shape(c, TELLER, "#2b2650", INK, L);
  inside(c, TELLER, () => { for (const a of [0.3, 2.35]) { c.beginPath(); c.moveTo(0, 0.92); c.ellipse(0, 0.92, 1.18, 0.4, 0, a, a + 0.34); c.closePath(); c.fillStyle = "rgba(190,190,255,.32)"; c.fill(); } });
  for (const k of [0.87, 0.7]) { c.beginPath(); c.ellipse(0, 0.92, 1.18 * k, 0.4 * k, 0, 0, TAU); strich(c, 0.035, "#a9a4e6"); }
  const e = ell(0, 0.97, 0.6, 0.2); shape(c, e, "#ff3d57", INK, 0.06); inside(c, e, () => { const a = t * 2.4 + 1.2; c.beginPath(); c.moveTo(0, 0.98); c.ellipse(0, 0.98, 0.8, 0.3, 0, a, a + 0.7); c.closePath(); c.fillStyle = "#ffd84a"; c.fill(); });
}
function kurbel(c, m, t) {
  const f = TON[m], a = m === "angry" ? t * 14 + 2.55 : m === "happy" ? t * 5 - 0.6 : m === "sad" ? 1.9 : 2.75 + Math.sin(t * 2) * 0.2, x = -1.02, y = 0.16, l = 0.46, px = x - 0.08 + Math.cos(a) * l * 0.8, py = y + Math.sin(a) * l;
  if (m === "angry") {                                                              // dreht durch: großer Drehpfeil um die Achse
    const d = a - 2.1, R = 0.66, X = x - 0.06, e = d + 1.35, b = c => c.arc(X, y, R, d, e), sp = c => { c.moveTo(X + Math.cos(e) * (R - 0.2), y + Math.sin(e) * (R - 0.2)); c.lineTo(X + Math.cos(e) * (R + 0.2), y + Math.sin(e) * (R + 0.2)); c.lineTo(X + Math.cos(e + 0.5) * R, y + Math.sin(e + 0.5) * R); c.closePath(); };
    c.beginPath(); b(c); strich(c, 0.34, "#fff"); weiss(c, sp); c.beginPath(); b(c); strich(c, 0.2, INK); shape(c, sp, "#ffe04a", INK, 0.07); c.beginPath(); b(c); strich(c, 0.09, "#ffe04a");
  }
  const arm = c => { c.moveTo(x, y); c.lineTo(px, py); }, griff = box(px - 0.3, py - 0.11, 0.36, 0.22, 0.1);
  c.beginPath(); arm(c); strich(c, 0.4, "#fff"); weiss(c, griff, ell(x, y, 0.2, 0.26));
  c.beginPath(); arm(c); strich(c, 0.25, INK); c.beginPath(); arm(c); strich(c, 0.11, f[4]); shape(c, griff, f[6], INK, 0.07); linie(c, 0.04, "rgba(255,255,255,.6)", px - 0.2, py - 0.04, px - 0.12, py - 0.05, px - 0.04, py - 0.04);
  shape(c, ell(x, y, 0.2, 0.26), f[4], INK, 0.07);
}
function kopf(c, m, o) {
  const f = TON[m], t = o.t || 0, rund = ell(0, 0, 0.96);
  // Schallplatte als Kragen
  if (o.klein) at(c, 0, 0.1, 0, 0.86, () => weiss(c, TELLER, KANTE)); else weiss(c, TELLER, KANTE); weiss(c, ell(0, 0, 1)); if (m !== "sad" && !o.klein) kurbel(c, m, t); if (o.klein) at(c, 0, 0.1, 0, 0.86, () => platte(c, m, t)); else platte(c, m, t);
  if (m !== "sad") trichter(c, m, o);
  const g = c.createRadialGradient(-0.35, -0.45, 0.1, 0, 0, 1.05); g.addColorStop(0, f[0]); g.addColorStop(0.62, f[1]); g.addColorStop(1, f[2]);
  shape(c, rund, g, INK, L);
  inside(c, rund, () => {                                                            // Maserung: Jahresringe um ein Astloch
    if (!o.klein) for (let i = 0; i < 8; i++) { const r = 0.16 + i * 0.17; c.beginPath(); for (let j = 0; j <= 30; j++) { const a = j / 30 * TAU, q = r * (1 + 0.1 * Math.sin(a * 3 + i * 0.5)); c.lineTo(-0.66 + Math.cos(a) * q * 0.72, 0.58 + Math.sin(a) * q * 1.25); } c.closePath(); strich(c, 0.035, i % 2 ? "rgba(70,28,8,.34)" : "rgba(70,28,8,.2)"); }
    shape(c, ell(-0.66, 0.58, 0.07, 0.11), "rgba(60,22,6,.6)", null);
    c.beginPath(); c.arc(0, 0, 0.8, -3.35, -3.0); strich(c, 0.1, "rgba(255,255,255,.5)"); 
  });
  shape(c, rund, null, INK, L);
}
function gesicht(c, m, o) {
  const f = TON[m], X = m === "sad" ? 0.26 : 0.2, e = 0.34, BRAUN = "#3d1a0a";
  if (m !== "sad") for (const s of [-1, 1]) { const x = X + s * 0.56; shape(c, ell(x, 0.32, 0.17, 0.12), "rgba(255,70,80,.5)", null); }
  for (const s of [-1, 1]) {
    const x = X + s * e, y = -0.1, E = ell(x, y, 0.285, 0.33);
    if (m === "happy" || o.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.12, 0.21, Math.PI * 1.06, Math.PI * 1.94); else { c.moveTo(x - 0.2, y); c.lineTo(x + 0.2, y); } strich(c, 0.115, INK); }
    else {
      shape(c, E, "#fffdf2", INK, 0.07);
      inside(c, E, () => {
        const [px, py, r] = m === "sad" ? [x + 0.03, y + 0.06, 0.19] : m === "angry" ? [x + 0.07, y + 0.05, 0.13] : [x + 0.05, y + 0.0, 0.205];
        shape(c, ell(px, py, r, r * 1.1), "#8b4a14", INK, 0.05); shape(c, ell(px, py, r * 0.58, r * 0.66), INK, null); shape(c, ell(px - r * 0.35, py - r * 0.42, r * 0.36), "#fff", null); shape(c, ell(px + r * 0.4, py + r * 0.4, r * 0.18), "#fff", null);
        c.fillStyle = f[1]; c.beginPath(); const h = m === "sad" ? [-0.06, -0.24] : m === "angry" ? [-0.27, 0.0] : [-0.25, -0.23], A = s > 0 ? h[1] : h[0], B = s > 0 ? h[0] : h[1], [l, r2] = m === "angry" ? (s > 0 ? [h[1], h[0]] : [h[0], h[1]]) : m === "sad" ? (s > 0 ? [h[1], h[0]] : [h[0], h[1]]) : [A, B];
        c.moveTo(x - 0.4, y - 0.5); c.lineTo(x + 0.4, y - 0.5); c.lineTo(x + 0.27, y + r2); c.lineTo(x - 0.27, y + l); c.fill(); c.beginPath(); c.moveTo(x - 0.27, y + l); c.lineTo(x + 0.27, y + r2); strich(c, 0.07, INK);
        if (m === "sad") shape(c, ell(x, y + 0.3, 0.27, 0.12), "#9fe2ff", null);
      });
      shape(c, E, null, INK, 0.07);
    }
    const by = m === "happy" ? -0.5 : m === "sad" ? -0.42 : m === "angry" ? -0.36 : -0.53, k = m === "angry" ? 0.15 : m === "sad" ? -0.12 : 0;
    c.beginPath(); c.moveTo(x - 0.2, by - s * -k * 1 * 1); c.quadraticCurveTo(x, by - (m === "angry" ? 0 : 0.12), x + 0.2, by - s * k); strich(c, m === "angry" ? 0.17 : 0.13, BRAUN);
  }
  // Mund: Er singt immer ein bisschen
  const my = 0.5;
  if (m === "happy") { const u = c => { c.moveTo(X - 0.4, my - 0.12); c.quadraticCurveTo(X, my - 0.02, X + 0.4, my - 0.12); c.bezierCurveTo(X + 0.38, my + 0.42, X - 0.38, my + 0.42, X - 0.4, my - 0.12); c.closePath(); }; shape(c, u, "#6b0d25", INK, 0.08); inside(c, u, () => { shape(c, ell(X + 0.02, my + 0.3, 0.24, 0.17), "#ff6b84", null); shape(c, box(X - 0.26, my - 0.16, 0.52, 0.14, 0.05), "#fff", INK, 0.04); }); shape(c, u, null, INK, 0.08); }
  else if (m === "sad") { linie(c, 0.1, INK, X - 0.22, my + 0.12, X - 0.12, my - 0.08, X, my + 0.02, X + 0.12, my + 0.1, X + 0.22, my - 0.02); }
  else if (m === "angry") { const u = c => { c.moveTo(X - 0.34, my + 0.2); c.quadraticCurveTo(X - 0.32, my - 0.12, X, my - 0.1); c.quadraticCurveTo(X + 0.36, my - 0.12, X + 0.36, my + 0.16); c.quadraticCurveTo(X, my + 0.26, X - 0.34, my + 0.2); c.closePath(); }; shape(c, u, "#fff", INK, 0.08); inside(c, u, () => { c.beginPath(); for (const q of [-0.17, 0, 0.17]) { c.moveTo(X + q, my - 0.3); c.lineTo(X + q, my + 0.4); } c.moveTo(X - 0.5, my + 0.06); c.lineTo(X + 0.5, my + 0.04); strich(c, 0.045, INK); }); shape(c, u, null, INK, 0.08); }
  else { const u = c => { c.moveTo(X - 0.2, my - 0.02); c.quadraticCurveTo(X + 0.04, my + 0.04, X + 0.3, my - 0.08); c.bezierCurveTo(X + 0.3, my + 0.28, X - 0.14, my + 0.34, X - 0.2, my - 0.02); c.closePath(); }; shape(c, u, "#6b0d25", INK, 0.075); inside(c, u, () => shape(c, ell(X + 0.06, my + 0.22, 0.15, 0.1), "#ff6b84", null)); shape(c, u, null, INK, 0.075); }
  // Nase: Messingknopf
  shape(c, ell(X, 0.2, 0.13), lin(c, 0.06, 0.34, [[0, f[3]], [0.6, f[4]], [1, f[5]]]), INK, 0.065); shape(c, ell(X - 0.04, 0.155, 0.035), "#fff", null);
}
/** Traurig: Der Trichter hängt schlaff neben dem Gesicht, das Küken sitzt geknickt darin */
function welk(c, o) {
  const t = o.t || 0; trichter(c, "sad", o);
  for (const [a, b, s] of [[-0.12, 0.42 + (t * 0.6 % 1) * 0.12, 1], [0.7, 0.36, 0.85]]) shape(c, c => { c.moveTo(a, b - 0.24 * s); c.bezierCurveTo(a + 0.2 * s, b + 0.06, a + 0.12 * s, b + 0.2 * s, a, b + 0.2 * s); c.bezierCurveTo(a - 0.12 * s, b + 0.2 * s, a - 0.2 * s, b + 0.06, a, b - 0.24 * s); }, "#9fe2ff", INK, 0.06);
}
// Zwei Fassungen: groß mit Kurbel; klein (Punktetafel) nur Trichter, Küken, Gesicht. "reihe": etwas kleiner, damit nichts anstößt
const MASS = r => (r < 32 ? { k: 0.88, dy: 0.28, klein: true } : r < 50 ? { k: 0.82, dy: 0.12 } : { k: 1, dy: 0 });
const RUECK = { "": 0.12, happy: -0.02, sad: 0.42, angry: -0.12 };
let deck = 1;
const setze = (c, x, y, r, dir, m, fn) => { const q = MASS(r), dx = r < 32 ? (m === "sad" ? 0.4 : 0) : r < 50 ? RUECK[m] : 0; at(c, x + dx * r * dir, y + q.dy * r, 0, r * dir * q.k, fn, r * q.k); };
const stil = {
  back(c) { deck = c.globalAlpha; c.globalAlpha = 0; },                              // der Kopf bringt seinen Rand selbst mit
  face: {
    eye: "shades", brow: "none", blush: false,                                       // Gesicht zeichnet der Stil selbst
    under(c, ch, x, y, r, dir, lw, o, P) { c.globalAlpha = deck; setze(c, x, y, r, dir, P.mood, () => kopf(c, P.mood, { ...o, klein: r < 32 })); },
    mouth(c, ch, x, y, r, dir, lw, o, P) { const m = P.mood, klein = r < 32; setze(c, x, y, r, dir, m, () => {
      if (klein) at(c, -0.06, -0.02, 0, 1.2, () => gesicht(c, m, o)); else gesicht(c, m, o);
      if (m === "sad") welk(c, { ...o, klein });
      if (m === "happy" && !klein) { const t = o.t || 0, w = Math.sin(t * 4) * 0.05; note(c, -1.2, -1.75 + w, 0.9, -0.25, false); note(c, 1.36, -1.6 - w, 0.85, 0.15, true); note(c, 1.36, -0.62 + w, 0.75, 0.3, false); }
    }); },
  },
};

// ---------- Super ----------
// Flugbahn: aus dem Trichter in hohem Bogen ins rechte Tor
const B0 = [380, 300], B1 = [1100, -120], B2 = [1716, 560];
const bahn = k => [0, 1].map(i => (1 - k) ** 2 * B0[i] + 2 * k * (1 - k) * B1[i] + k * k * B2[i]);
const richt = k => Math.atan2(2 * (1 - k) * (B1[1] - B0[1]) + 2 * k * (B2[1] - B1[1]), 2 * (1 - k) * (B1[0] - B0[0]) + 2 * k * (B2[0] - B1[0]));
const zug = (a, b) => c => { for (let i = 0; i <= 40; i++) { const p = bahn(a + (b - a) * i / 40); i ? c.lineTo(...p) : c.moveTo(...p); } };
/** Ball aus Klang: goldene Ringe, das Ballmuster nur als Licht */
function klangball(c, x, y, r, t) {
  glow(c, x, y, r * 2.5, "255,205,70", 0.75);
  for (let i = 3; i > 0; i--) { const q = r * (1.08 + i * 0.27 + Math.sin(t * 8 - i) * 0.03); c.beginPath(); c.arc(x, y, q, 0, TAU); strich(c, 13 - i * 2, `rgba(60,20,40,${0.55 - i * 0.1})`); c.beginPath(); c.arc(x, y, q, 0, TAU); strich(c, 7 - i, `rgba(255,226,110,${1.05 - i * 0.2})`); }
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r); g.addColorStop(0, "rgba(255,255,225,.95)"); g.addColorStop(0.55, "rgba(255,214,80,.62)"); g.addColorStop(1, "rgba(255,170,20,.72)");
  shape(c, ell(x, y, r), g, "#7a3a08", 9); c.beginPath(); c.arc(x, y, r - 7, 0, TAU); strich(c, 5, "#fff3a8");
  inside(c, ell(x, y, r - 8), () => at(c, x, y, 0.3 + t * 0.5, 1, () => { const a = i => -Math.PI / 2 + i * TAU / 5, p = (i, q) => [Math.cos(a(i)) * r * q, Math.sin(a(i)) * r * q]; c.beginPath(); poly([0, 1, 2, 3, 4].map(i => p(i, 0.36)))(c); for (let i = 0; i < 5; i++) { c.moveTo(...p(i, 0.36)); c.lineTo(...p(i, 0.7)); c.lineTo(...p(i + 0.32, 0.95)); c.moveTo(...p(i, 0.7)); c.lineTo(...p(i - 0.32, 0.95)); } strich(c, 7, "rgba(255,255,235,.95)"); }));
}
function saal(c, t) {                                                                    // altes Konzerthaus bei Nacht
  c.fillStyle = lin(c, -280, 330, [[0, "#1c1450"], [0.55, "#3b2a86"], [1, "#6a4bb8"]]); c.fillRect(-60, -300, 1900, 630);
  glow(c, M, 60, 700, "150,120,255", 0.4, 0.6);
  for (let k = 0; k < 2; k++) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {     // Logen links und rechts
    const x = M + s * (470 + i * 230), y = -60 + k * 190 - i * 6, w = 98, an = [0.75, 1, 0.45, 0][(s < 0 ? 1 - i : 2 + i)]; shape(c, c => { c.moveTo(x - w, y + 60); c.lineTo(x - w, y - 20); c.arc(x, y - 20, w, Math.PI, 0); c.lineTo(x + w, y + 60); c.closePath(); }, "#241659", "#160d3c", 6); if (an) glow(c, x, y + 10, 130, "255,200,80", an * 0.75);   // Welle: hinter dem Klangball singt eine Loge nach der anderen
    for (let j = 0; j < 3; j++) { const px = x - 54 + j * 54, py = y + 28 - (j % 2) * 8; c.fillStyle = ["#4a3a96", "#5b46ab", "#43338a"][(i + j + k) % 3]; c.beginPath(); c.arc(px, py - 22, 19, 0, TAU); c.fill(); c.beginPath(); c.ellipse(px, py + 26, 29, 32, 0, Math.PI, 0); c.fill(); if (an > 0.6) { c.fillStyle = `rgba(255,205,96,${an * 0.85})`; c.beginPath(); c.arc(px, py - 22, 19, 0, TAU); c.fill(); shape(c, ell(px, py - 15, 6, 6 + Math.sin(t * 6 + j) * 1.5), "#5a1030", null); for (const q of [-7, 7]) shape(c, ell(px + q, py - 27, 2.6), "#3a1040", null); } }
    shape(c, box(x - w - 14, y + 52, w * 2 + 28, 46, 14), lin(c, y + 52, y + 98, an > 0.6 ? [[0, "#ffdc6a"], [1, "#c98324"]] : [[0, "#8f7650"], [1, "#5d4048"]]), "#160d3c", 6); for (let j = 0; j < 5; j++) shape(c, ell(x - 80 + j * 40, y + 75, 11), an > 0.6 ? "#fff6c0" : "#a88c5c", "#4a2d40", 4);
  }
  for (const s of [-1, 1]) { const X = s < 0 ? -70 : W2, f = c => { const q = v => (s < 0 ? -70 + v : 1833 - v); c.moveTo(q(0), -300); c.lineTo(q(330), -300); c.bezierCurveTo(q(330), -60, q(230), 60, q(120), 130); c.quadraticCurveTo(q(190), 230, q(170), 330); c.lineTo(q(0), 330); c.closePath(); };
    shape(c, f, linX(c, s < 0 ? -70 : 1833, s < 0 ? 260 : 1503, [[0, "#7a1030"], [0.35, "#c22446"], [0.5, "#8b1536"], [0.72, "#d23452"], [1, "#8b1536"]]), INK, 7); inside(c, f, () => { for (let i = 0; i < 5; i++) { const q = v => (s < 0 ? -70 + v : 1833 - v); c.beginPath(); c.moveTo(q(60 + i * 62), -300); c.quadraticCurveTo(q(60 + i * 46), -20, q(30 + i * 20), 128); strich(c, 9, "rgba(70,4,30,.5)"); } });
    const kx = s < 0 ? 40 : 1723; shape(c, box(kx - 64, 112, 128, 30, 14), "#ffcf4a", INK, 6); }
  c.fillStyle = "#2a1a5e"; c.fillRect(-60, 300, 1900, 54); c.fillStyle = "#4a3590"; for (let i = 0; i < 24; i++) c.fillRect(-20 + i * 78, 312, 56, 30); c.fillStyle = "#ffcf4a"; c.fillRect(-60, 296, 1900, 7);
}
const W2 = 1833;
const superbild = {
  zeit: 1, arena: "tisch", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: 900, y: 560, alpha: 0 } }),       // Köpfe und Bälle zeichnet der Aufbau groß
  hinten(c, s) {
    saal(c, s.t);
    schatten(c, 312, 100, 0.35, 678); schatten(c, 1404, 96, 0.35, 672);
  },
  vorn(c, s) {
    const t = s.t, [ex, ey] = bahn(0.5);
    // Der echte Ball: abgewehrt, hüpft aus. Die Spur wird zum Ball hin dünn und blass
    const [ax, ay] = bahn(0.69), hops = [[ax - 6, ay + 14, 1170, 300, 1090, 650], [1090, 650, 1020, 500, 950, 650], [950, 650, 905, 570, 862, 606]];
    hops.forEach((h, j) => {
      const P = k => [0, 1].map(i => (1 - k) ** 2 * h[i] + 2 * k * (1 - k) * h[2 + i] + k * k * h[4 + i]), br = k => 3 + 17 * (1 - (j + k) / 3), l = [], z = [];
      for (let i = 0; i <= 24; i++) { const k = i / 24, [x, y] = P(k), [u, v] = P(k + 0.01), d = Math.hypot(u - x, v - y), b = br(k); l.push([x - (v - y) / d * b, y + (u - x) / d * b]); z.unshift([x + (v - y) / d * b, y - (u - x) / d * b]); }
      const g = c.createLinearGradient(h[0], 0, h[4], 0), A = [0.95, 0.5, 0.28, 0.12]; g.addColorStop(0, `rgba(240,244,255,${A[j]})`); g.addColorStop(1, `rgba(240,244,255,${A[j + 1]})`); shape(c, poly([...l, ...z]), g, null);
    });
    for (const [x, g] of [[1090, 1], [950, 0.75]]) for (const q of [-1, 1]) for (const r of [30, 52]) { c.beginPath(); c.ellipse(x, 658, r * g, r * 0.5 * g, 0, q > 0 ? -0.95 : Math.PI + 0.1, q > 0 ? -0.1 : Math.PI + 0.95); strich(c, 13, INK); strich(c, 6, "#fff"); }
    schatten(c, 846, 40, 0.3, 668); K.drawBall(c, "klassik", 846, 612, 40, 0.7, 1, null, { t });
    // Theo: der Schuh steht unter dem Teller
    K.drawWornShoe(c, undefined, 324, 646, 38, 1, "#ff6b1a", 0, t); K.drawHead(c, "idee", 306, 478, 100, { dir: 1, mood: "angry", still: true, t });
    // Nala hat ihn erwischt, landet und freut sich zu früh, den Rücken zur Gefahr
    const h = Math.abs(Math.sin(t * 5)) * 8; K.drawHead(c, "nala", 1396, 510 - h, 88, { dir: 1, mood: "happy", t }); K.drawWornShoe(c, undefined, 1412, 608 - h, 34, 1, "#22d3ee", -0.35, t);
    // Bahn des Echos: läuft frei über ihren Kopf bis ins Netz, dort leuchtet es golden auf
    const [zx, zy] = B2; glow(c, zx - 14, zy - 20, 190, "255,215,90", 0.95);
    c.save(); c.setLineDash([34, 24]); for (const [w, col] of [[25, INK], [13, "#ffd84a"], [4, "#fff8c8"]]) { c.beginPath(); zug(0.045, 0.985)(c); strich(c, w, col); } c.restore();
    at(c, zx, zy, richt(0.99), 1, () => { shape(c, poly([[-40, -38], [32, 0], [-40, 38]]), "#ffd84a", INK, 10); c.beginPath(); c.moveTo(-28, -20); c.lineTo(8, -2); strich(c, 6, "#fff8c8"); });
    // Abprallpunkt neben ihrem Kopf
    shape(c, star(ax, ay, 42, 19, 8, 0.2), "#ffe04a", INK, 7); shape(c, star(ax, ay, 24, 11, 8, 0.2), "#fff", null);
    // Ein Schwung: Schallbögen aus dem Trichter, gleichmäßig größer bis zum Klangball
    for (let i = 0; i < 6; i++) { const q = 0.06 + i * 0.052 + (t * 0.052 % 0.052), [x, y] = bahn(q), a = richt(q), R = 34 + (q - 0.06) * 190; at(c, x, y, a, 1, () => { for (const [w, col] of [[21, "rgba(50,15,40,.85)"], [11, "#ffd23f"], [4, "#fff6b8"]]) { c.beginPath(); c.ellipse(-R * 0.4, 0, R * 0.5, R, 0, -1.15, 1.15); strich(c, w, col); } }); }
    klangball(c, ex, ey, 92, t);
    at(c, ex, ey - 92, 0.12, 128, () => { weiss(c, ell(0, 0, 0.35, 0.37)); vogel(c, "happy", t); });   // das Küken ruft noch einmal
  },
};
export default { name: "Trichter-Theo", satz: "Ein Grammofon mit goldenem Trichter. Er sagt alles gern zweimal, zweimal.", char: { skin: "#b06f38", hair: "#3d1a0a", acc: "#ffc62e" }, stil, superName: "Echo", superSatz: "Eine Sekunde nach dem Schuss kommt derselbe Schuss noch einmal, aus reinem Klang.", superFarbe: "#ffd23f", superbild };
