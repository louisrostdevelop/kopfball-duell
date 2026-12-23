// Lotte Axolotl: breites Dauerlächeln, sechs Kiemenfedern, ihr Wasser trägt sie als Kragen mit. Super: Das Feld läuft bis zur Latte voll.
import * as K from "../kit.js";
const { INK, G, M, TAU, W, at, ell, glow, inside, lin, linX, poly, schatten, shape, star, streu, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.12, KL = 0.87, KH = 0.95, PI = Math.PI;                            // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1), Kopfgröße mit Luft für die Kiemen
const HAUT = { "": ["#ffb3cc", "#fb76a4", "#d9447f"], happy: ["#ffc0d5", "#ff83ae", "#e04d88"], sad: ["#f8b8d0", "#ea84ac", "#b95590"], angry: ["#ff9bb0", "#ee5580", "#b32a60"], tauch: ["#ffc0d5", "#ff83ae", "#e04d88"] };
const KIEME = { "": ["#ff5f86", "#c41a4c", "#8a0d36"], happy: ["#ff7095", "#da2456", "#9c1040"], sad: ["#e06a92", "#ae3565", "#7a1f4a"], angry: ["#f2264e", "#a80c33", "#6a0620"], tauch: ["#ff7095", "#da2456", "#9c1040"] };

// ---------- Kiemen: Stiel (Ansatz, Griff, Spitze) mit Fransen; rechte Seite, links gespiegelt ----------
// Form und Breite sind in jeder Stimmung gleich, nur Winkel und Farbton wechseln
const BREIT = 0.26, POSE = {
  "": { q: [[[0.66, -0.64], [0.74, -1.14], [0.9, -1.54]], [[0.94, -0.42], [1.16, -0.82], [1.38, -1.12]], [[1.1, 0.02], [1.42, -0.06], [1.54, -0.42]]], w: 0.05 },
  happy: { q: [[[0.46, -0.7], [0.42, -1.2], [0.4, -1.72]], [[0.84, -0.5], [1.02, -1.0], [1.08, -1.44]], [[1.1, -0.06], [1.36, -0.4], [1.52, -0.78]]], w: 0.09 },
  sad: { q: [[[0.76, -0.62], [1.12, -1.14], [1.46, -0.78]], [[1.02, -0.36], [1.5, -0.56], [1.54, -0.08]], [[1.12, 0.06], [1.46, 0.06], [1.52, 0.6]]], w: 0.02 },
  angry: { q: [[[0.52, -0.7], [0.66, -1.26], [0.56, -1.74]], [[0.86, -0.48], [1.12, -1.02], [1.04, -1.5]], [[1.12, -0.02], [1.5, -0.5], [1.46, -1.06]]], w: 0.015 },
};
/** im Tauchgang wehen drei Äste je Seite mit Lücken und spitzen Enden nach hinten (hinten = links, nichts gespiegelt) */
const TAUCH = [[[-0.3, -0.84], [-0.86, -1.36], [-1.7, -1.5]], [[-0.8, -0.6], [-1.4, -0.9], [-2.2, -0.94]], [[-1.08, -0.2], [-1.7, -0.4], [-2.5, -0.38]], [[-1.12, 0.26], [-1.7, 0.36], [-2.5, 0.28]], [[-0.9, 0.62], [-1.4, 0.82], [-2.2, 0.82]], [[-0.44, 0.88], [-0.92, 1.24], [-1.74, 1.34]]];
const qp = ([a, b, d], u) => [0, 1].map(j => (1 - u) ** 2 * a[j] + 2 * u * (1 - u) * b[j] + u * u * d[j]);
function feder(c, q, b, f, spitz, d, teil) {
  const n = spitz ? 9 : 7, fr = [];
  for (let i = 1; i <= n; i++) {
    const u = 0.2 + 0.74 * i / n, p = qp(q, u), v = qp(q, u + 0.03), a = Math.atan2(v[1] - p[1], v[0] - p[0]), l = b * (0.62 + 0.5 * Math.sin(u * PI * 0.92)) * (spitz ? 1.15 * (1 - u) + 0.14 : 1);
    for (const s of [-1, 1]) fr.push([p[0], p[1], a + s * (spitz ? 0.6 : 0.95), l]);
  }
  const sp = qp(q, 1), sv = qp(q, 0.95); fr.push([sv[0], sv[1], Math.atan2(sp[1] - sv[1], sp[0] - sv[0]), b * (spitz ? 0.5 : 0.95)]);
  const zug = (g, k = 1) => { c.beginPath(); for (const [x, y, a, l0] of fr) { const l = l0 * k; c.moveTo(x, y); { const cx = x + Math.cos(a) * l * 0.55, cy = y + Math.sin(a) * l * 0.55; c.moveTo(cx + Math.cos(a) * l * 0.58, cy + Math.sin(a) * l * 0.58); c.ellipse(cx, cy, l * 0.58, l * 0.27, a, 0, TAU); } } };
  const stiel = c => { c.moveTo(...q[0]); c.quadraticCurveTo(...q[1], ...q[2]); };
  if (teil === 0) { zug(); strich(c, WEISS, "#fff"); c.beginPath(); stiel(c); strich(c, 0.42, "#fff"); return; }
  c.beginPath(); stiel(c); strich(c, 0.29, INK); zug(); strich(c, L * 1.5, INK);
  c.fillStyle = f[1]; c.fill(); zug(0, 0.72); strich(c, 0.05, f[0]); c.fillStyle = f[0]; c.fill();
  c.beginPath(); stiel(c); strich(c, 0.14, f[2]); strich(c, 0.05, d);
}
function kiemen(c, m, t) {
  const f = KIEME[m], d = HAUT[m][1];
  const alle = teil => {
    if (m === "tauch") { TAUCH.forEach((q, i) => feder(c, [q[0], q[1], [q[2][0], q[2][1] + Math.sin(t * 7 + i) * 0.08]], 0.3, f, true, d, teil)); return; }
    const p = POSE[m]; for (const s of [-1, 1]) { c.save(); c.scale(s, 1); [2, 1, 0].forEach(i => { const [a, b, e] = p.q[i], k = Math.sin(t * 2.6 + i * 0.9 + s) * p.w; feder(c, [a, b, [e[0] + k, e[1] + k * 0.7]], BREIT, f, false, d, teil); }); c.restore(); }
  };
  alle(0); alle(1);
}
// ---------- Kopf ----------
const form = m => {
  const a = m === "angry" ? 1 : 0, w = 1.3 + a * 0.2, k = m === "sad" ? 0.06 : 0;
  return c => { c.moveTo(0, -1.03); c.bezierCurveTo(0.6, -1.06, 1.12, -0.8, 1.22, -0.3 + k); c.bezierCurveTo(w + 0.1, -0.05, w + 0.13, 0.42 + k, w - 0.14, 0.7); c.bezierCurveTo(0.9, 1.02, 0.4, 1.08, 0, 1.08); c.bezierCurveTo(-0.4, 1.08, -0.9, 1.02, -w + 0.14, 0.7); c.bezierCurveTo(-w - 0.13, 0.42 + k, -w - 0.1, -0.05, -1.22, -0.3 + k); c.bezierCurveTo(-1.12, -0.8, -0.6, -1.06, 0, -1.03); c.closePath(); };
};
function blase(c, x, y, r, lw = 0.05, rand = 0) {
  if (rand) { c.beginPath(); c.arc(x, y, r, 0, TAU); strich(c, rand, "#fff"); }
  c.fillStyle = "rgba(190,248,255,.75)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.beginPath(); c.arc(x, y, r * 0.7, 0.3, 1.9); strich(c, r * 0.24, "rgba(60,200,225,.7)");
  c.beginPath(); c.arc(x, y, r, 0, TAU); strich(c, lw, INK); c.beginPath(); c.arc(x, y, r * 0.56, 3.4, 4.5); strich(c, r * 0.26, "#fff");
}
function kopf(c, m, o) {
  const f = HAUT[m], u = form(m);
  c.beginPath(); u(c); strich(c, WEISS, "#fff");
  shape(c, u, lin(c, -1.05, 1.05, [[0, f[0]], [0.42, f[1]], [1, f[2]]]), INK, L);
  inside(c, u, () => {
    shape(c, ell(F, 0.78, 1.12, 0.66), "rgba(255,226,236,.55)", null);
    for (const [x, y, r] of [[-0.62, -0.7, 0.07], [-0.42, -0.82, 0.045], [-0.76, -0.52, 0.045], [0.5, -0.8, 0.06], [0.7, -0.64, 0.04], [0.02, -0.72, 0.05]]) shape(c, ell(x, y, r, r * 0.8), f[2], null);
    c.beginPath(); c.moveTo(-1.02, -0.42); c.quadraticCurveTo(-0.86, -0.78, -0.52, -0.9); strich(c, 0.09, "rgba(255,255,255,.8)"); shape(c, ell(-1.09, -0.22, 0.045, 0.07), "rgba(255,255,255,.8)", null);
    c.beginPath(); c.moveTo(1.24, 0.0); c.quadraticCurveTo(1.36, 0.5, 0.96, 0.86); strich(c, 0.13, "rgba(140,20,90,.22)");
  });
  c.beginPath(); u(c); strich(c, L, INK);
}
const MX = 0.1, MY = 0.36, AX = 0.74, AY = -0.1;                                                           // Augen weit außen
function gesicht(c, m, o) {
  const t = o.t || 0, look = Math.cos(o.look ?? 0), zu = o.blink && m !== "happy";
  c.save(); c.translate(F, 0);
  for (const s of [-1, 1]) {
    const x = s * AX, y = AY;
    shape(c, ell(s * 0.86, 0.26, 0.19, 0.12), m === "angry" ? "rgba(200,0,60,.35)" : "rgba(255,60,120,.42)", null);
    if (m === "happy" || zu) { c.beginPath(); if (zu) { c.moveTo(x - 0.2, y); c.lineTo(x + 0.2, y); } else c.arc(x, y + 0.12, 0.23, PI * 1.08, PI * 1.92); strich(c, 0.115, INK); continue; }
    const r = m === "sad" ? 0.29 : m === "angry" ? 0.21 : 0.25, px = x + (m === "sad" ? 0 : look * 0.03);
    shape(c, ell(px, y, r + 0.06, (r + 0.06) * 1.06), m === "angry" ? "#ffd0da" : "#ffe3ec", null);
    shape(c, ell(px, y, r, r * 1.08), "#1c1238", INK, 0.03);
    inside(c, ell(px, y, r, r * 1.08), () => { shape(c, ell(px, y + r * 0.78, r * 0.85, r * 0.5), m === "sad" ? "#3f7fb8" : m === "angry" ? "#7a1540" : "#7b2f78", null); });
    shape(c, ell(px - r * 0.3, y - r * 0.36, r * 0.35, r * 0.4), "#fff", null); shape(c, ell(px + r * 0.4, y + r * 0.36, r * 0.16), "#fff", null);
    if (m === "angry") { inside(c, ell(px, y, r + 0.075, (r + 0.075) * 1.06), () => { shape(c, poly([[x - s * 0.36, y - 0.06], [x + s * 0.34, y - 0.3], [x + s * 0.34, y - 0.6], [x - s * 0.36, y - 0.6]]), "#f56e90", null); }); c.beginPath(); c.moveTo(x - s * 0.36, y - 0.06); c.lineTo(x + s * 0.34, y - 0.3); strich(c, 0.12, "#7a0f35"); }
    if (m === "sad") { c.beginPath(); c.moveTo(x - s * 0.24, y - 0.5); c.quadraticCurveTo(x + s * 0.06, y - 0.48, x + s * 0.3, y - 0.32); strich(c, 0.075, "#93315a"); const h = 0.02 * Math.sin(t * 4); const z = c => { c.moveTo(x + s * 0.06, y + 0.24 + h); c.bezierCurveTo(x + s * 0.24, y + 0.46, x + s * 0.2, y + 0.62, x + s * 0.06, y + 0.62); c.bezierCurveTo(x - s * 0.08, y + 0.62, x - s * 0.12, y + 0.46, x + s * 0.06, y + 0.24 + h); }; shape(c, z, "#8feaf6", INK, 0.05); shape(c, ell(x + s * 0.02, y + 0.5, 0.03, 0.05), "#fff", null); }
  }
  for (const s of [-1, 1]) shape(c, ell(s * 0.08, 0.08, 0.025, 0.035), "rgba(110,10,60,.8)", null);
  if (m === "happy" || m === "tauch") {
    const p = c => { c.moveTo(-0.52, 0.2); c.bezierCurveTo(-0.24, 0.34, 0.24, 0.34, 0.52, 0.2); c.bezierCurveTo(0.46, 0.86, -0.46, 0.86, -0.52, 0.2); c.closePath(); };
    shape(c, p, "#8a1040", null); inside(c, p, () => { shape(c, ell(0, 0.72, 0.32, 0.2), "#ff86a2", null); c.beginPath(); c.moveTo(-0.6, 0.18); c.bezierCurveTo(-0.24, 0.35, 0.24, 0.35, 0.6, 0.18); strich(c, 0.13, "#fff"); }); shape(c, p, null, INK, 0.08);
    c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 0.47, 0.13); c.quadraticCurveTo(s * 0.57, 0.15, s * 0.58, 0.24); } strich(c, 0.06, INK);
  } else if (m === "sad") {
    c.beginPath(); for (let i = 0; i <= 40; i++) { const x = -0.44 + i * 0.022; c.lineTo(x, 0.36 + Math.sin(i / 40 * PI * 5 + t * 3) * 0.055); } strich(c, L * 1.05, INK);
  } else if (m === "angry") {
    // pralle Backen in Hautfarbe, dazwischen der Spritzmund
    for (const k of [-1, 1]) { const x = k * 0.76 - 0.02, y = 0.36; shape(c, ell(x, y, 0.5, 0.44), lin(c, 0, 0.8, [[0, "#ff9db8"], [0.55, "#f4688f"], [1, "#c93a6a"]]), "#8c1440", 0.06); shape(c, ell(x - 0.12, y - 0.18, 0.14, 0.09, -0.4), "rgba(255,255,255,.85)", null); }
    shape(c, ell(MX, MY, 0.24, 0.23), "#ff8fb0", INK, 0.08); shape(c, ell(MX + 0.03, MY, 0.13, 0.13), "#6d0f35", INK, 0.03);
  } else {
    c.beginPath(); c.moveTo(-0.52, 0.2); c.bezierCurveTo(-0.3, 0.48, 0.3, 0.48, 0.52, 0.18); strich(c, L * 1.05, INK); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 0.46, 0.13); c.quadraticCurveTo(s * 0.57, 0.13, s * 0.59, 0.23); } strich(c, 0.06, INK);
    c.beginPath(); c.moveTo(-0.12, 0.52); c.quadraticCurveTo(0, 0.55, 0.12, 0.52); strich(c, 0.045, "rgba(170,30,90,.55)");
  }
  c.restore();
}
/** Wasserkragen: Welle vor dem Kinn */
function kragen(c, m, t) {
  const y0 = { "": 0.74, happy: 0.76, sad: 0.66, angry: 0.8 }[m], h = { "": 0.07, happy: 0.13, sad: 0.035, angry: 0.09 }[m], B = 1.3 + (m === "angry" ? 0.1 : 0), N = 48;
  const ob = i => { const x = -B + 2 * B * i / N; return [x, y0 - 0.24 * (x / B) ** 4 - h * Math.sin(x * 5.2 + t * 3) - (m === "happy" ? 0.08 * Math.abs(Math.sin(x * 2.6 + 1)) : 0)]; };
  const p = c => { for (let i = 0; i <= N; i++) c.lineTo(...ob(i)); c.bezierCurveTo(B + 0.06, 0.86, 0.96, 1.17, 0.5, 1.2); c.quadraticCurveTo(0, 1.25, -0.5, 1.2); c.bezierCurveTo(-0.96, 1.17, -B - 0.06, 0.86, ...ob(0)); c.closePath(); };
  c.beginPath(); p(c); strich(c, WEISS, "#fff"); c.beginPath(); p(c); c.fillStyle = lin(c, 0.5, 1.2, [[0, "rgba(120,240,248,.82)"], [0.5, "rgba(38,200,222,.86)"], [1, "#0f8fb8"]]); c.fill();
  inside(c, p, () => {
    c.beginPath(); for (let i = 0; i <= N; i++) { const q = ob(i); c.lineTo(q[0], q[1] + 0.09); } strich(c, 0.08, "rgba(255,255,255,.92)");
    c.beginPath(); for (const [a, b, l] of [[-0.8, 0.94, 0.3], [-0.2, 1.05, 0.38], [0.5, 0.98, 0.34]]) { c.moveTo(a, b); c.quadraticCurveTo(a + l / 2, b + 0.07, a + l, b); } strich(c, 0.05, "rgba(220,255,255,.75)");
  });
  c.beginPath(); p(c); strich(c, L, INK);
}
/** Wasserstrahl aus dem Spritzmund, wird nach vorn breiter und platzt am Ende auf */
function strahl(c, t) {
  const x = F + MX + 0.04, y = MY, w = Math.sin(t * 9) * 0.03;
  const p = c => { c.moveTo(x, y - 0.08); c.bezierCurveTo(x + 0.6, y - 0.16, x + 0.96, y - 0.24, x + 1.2, y - 0.36 + w); c.quadraticCurveTo(x + 1.52, y - 0.52, x + 1.52, y - 0.24); c.quadraticCurveTo(x + 1.82, y - 0.08 + w, x + 1.54, y + 0.1); c.quadraticCurveTo(x + 1.5, y + 0.4, x + 1.2, y + 0.24); c.bezierCurveTo(x + 0.96, y + 0.12, x + 0.6, y + 0.08, x, y + 0.08); c.closePath(); };
  inside(c, c => c.rect(1.34, -3, 4, 6), () => { c.beginPath(); p(c); strich(c, WEISS, "#fff"); }); shape(c, p, linX(c, x, x + 1.6, [[0, "#29b9dc"], [0.5, "#5fe0ef"], [1, "#c9fbff"]]), INK, L);
  inside(c, p, () => { c.beginPath(); c.moveTo(x + 0.1, y - 0.02); c.bezierCurveTo(x + 0.6, y - 0.06, x + 0.9, y - 0.12, x + 1.3, y - 0.2); c.moveTo(x + 0.8, y + 0.04); c.quadraticCurveTo(x + 1, y + 0.04, x + 1.3, y + 0.12); strich(c, 0.07, "#fff"); });
  c.beginPath(); c.arc(F + MX, MY, 0.2, PI * 0.4, PI * 1.6); strich(c, 0.17, INK); strich(c, 0.08, "#ff8fb0");
  for (const [a, b, r, q] of [[1.66, -0.66, 0.1, 0.8], [1.84, -0.36, 0.07, 1.3], [1.68, 0.44, 0.09, 2.2]]) tropfen(c, x + a, y + b + w, r, q);
}
const tropfen = (c, x, y, r, rot, rand = 0.16) => at(c, x, y, rot, 1, () => { const p = c => { c.moveTo(0, -r * 1.6); c.bezierCurveTo(r * 1.3, r * 0.1, r * 0.8, r, 0, r); c.bezierCurveTo(-r * 0.8, r, -r * 1.3, r * 0.1, 0, -r * 1.6); c.closePath(); }; c.beginPath(); p(c); if (rand) strich(c, rand, "#fff"); shape(c, p, "#5fe0ef", INK, r > 2 ? 4 : 0.05); shape(c, ell(-r * 0.25, r * 0.3, r * 0.2, r * 0.28), "#fff", null); });
const stimmung = o => o.tauch ? "tauch" : o.mood || (o.effort ? "angry" : "");
const stil = {
  back(c, ch, x, y, r, dir, lw, o) { const m = stimmung(o); at(c, x, y - r * 0.06, 0, r * dir * KL, () => kiemen(c, m, o.t || 0), r * KH); },
  face: {
    eye: "shades", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw, o, P) { const m = stimmung(o); at(c, x, y - r * 0.06, 0, r * dir * KL, () => { kopf(c, m, o); gesicht(c, m, { ...o, look: dir > 0 ? P.look : PI - P.look }); }, r * KH); },
    mouth() {},
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0; if (m === "tauch") return;
    at(c, x, y - r * 0.06, 0, r * dir * KL, () => {
      kragen(c, m, t);
      if (!m) for (const [a, b, g] of [[-1.02, 0.36, 0.09]]) blase(c, a, b + Math.sin(t * 2) * 0.04, g, 0.045);
      if (m === "happy") for (const [a, b, g] of [[0.06, -1.42, 0.15], [-0.2, -1.78, 0.09], [0.2, -1.92, 0.07], [1.5, 0.02, 0.1], [-1.5, 0.1, 0.085]]) blase(c, a, b + Math.sin(t * 2 + a * 7) * 0.05, g, 0.05, 0.16);
      if (m === "angry") strahl(c, t);
    }, r * KH);
  },
};

// ---------- Super ----------
const OB = 415;                                                                       // Wasserspiegel vorn = Latte
const welle = (x, t) => OB + Math.sin(x * 0.0125 + t * 1.6) * 9 + Math.sin(x * 0.031 - t * 2.1) * 4;
const HI = 268, hinterkante = (x, t) => HI + Math.sin(x * 0.02 + t * 1.3) * 4;
function ente(c, x, y, t) {
  at(c, x, y, Math.sin(t * 2) * 0.06, 0.8, () => {
    const k = c => { c.moveTo(-52, -26); c.quadraticCurveTo(-34, -20, -18, -30); c.bezierCurveTo(10, -40, 52, -34, 48, -4); c.bezierCurveTo(44, 24, -36, 26, -48, 2); c.quadraticCurveTo(-56, -12, -52, -26); c.closePath(); };
    for (const teil of [0, 1]) { if (!teil) { c.beginPath(); k(c); strich(c, 15, "#fff"); c.beginPath(); c.arc(26, -52, 27, 0, TAU); strich(c, 15, "#fff"); continue; }
      shape(c, k, lin(c, -40, 22, [[0, "#ffe45c"], [1, "#f5a51d"]]), INK, 5.5); shape(c, c => { c.moveTo(48, -56); c.quadraticCurveTo(74, -58, 76, -48); c.quadraticCurveTo(66, -38, 47, -42); c.closePath(); }, "#ff7a2e", INK, 5);
      shape(c, ell(26, -52, 27), "#ffd93b", INK, 5.5); shape(c, ell(17, -63, 9, 6, -0.6), "rgba(255,255,255,.8)", null); shape(c, ell(35, -56, 5.5, 7), INK, null); shape(c, ell(33, -59, 2), "#fff", null);
      c.beginPath(); c.moveTo(-24, -10); c.quadraticCurveTo(-4, 12, 18, -8); strich(c, 5, INK); }
  });
}
function halm(c, x, h, n, t, col) { c.beginPath(); const s = Math.sin(t * 1.8 + x * 0.02) * h * 0.2, p = c => { c.moveTo(x - n, 726); c.quadraticCurveTo(x - n * 0.6 + s * 0.3, 726 - h * 0.6, x + s + h * 0.14, 726 - h); c.quadraticCurveTo(x + n + s * 0.4, 726 - h * 0.5, x + n, 726); c.closePath(); }; shape(c, p, col, INK, 5); }
const superbild = {
  zeit: 1.05, arena: "stadion", chars: ["idee", "nala"],
  lage: t => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),              // Köpfe und Ball zeichnet der Aufbau groß
  hinten(c, s) {
    const t = s.t;
    // Wasseroberfläche von der Tribüne bis zur vorderen Kante, darunter das blaue Feld
    const p = c => { for (let x = -40; x <= W + 40; x += 20) c.lineTo(x, hinterkante(x, t)); c.lineTo(W + 40, 730); c.lineTo(-40, 730); c.closePath(); };
    c.fillStyle = lin(c, -30, HI, [[0, "rgba(8,14,58,0)"], [0.45, "rgba(8,14,58,.5)"], [1, "rgba(8,14,58,.72)"]]); c.fillRect(-40, -30, W + 80, HI + 40);
    for (const [x, col, art] of [[104, "#c98a5e", 0], [392, "#8a5a3c", 1], [648, "#f0c39c", 0], [1030, "#a8704a", 1], [1690, "#f0c39c", 0]]) fan(c, x, hinterkante(x, t) - 24 + Math.sin(t * 2 + x) * 4, col, art);
    c.beginPath(); p(c); c.fillStyle = lin(c, HI, 720, [[0, "rgba(16,104,166,.97)"], [0.3, "rgba(20,128,184,.95)"], [0.42, "rgba(26,156,200,.74)"], [1, "rgba(24,160,205,.66)"]]); c.fill();
    c.beginPath(); for (let x = -40; x <= W + 40; x += 20) c.lineTo(x, hinterkante(x, t)); strich(c, 5, "rgba(190,240,250,.6)");
    // wenige ruhige Kringel auf der Oberfläche
    for (let i = 0; i < 11; i++) { const [a, b] = streu(i + 5), y = HI + 30 + b * 84, k = 0.5 + b * 0.8, x = (i + 0.2 + a * 0.6) * W / 11 + Math.sin(t + i) * 8, l = 46 * k; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x - l / 2, y - 9 * k, x, y); c.quadraticCurveTo(x + l / 2, y + 9 * k, x + l, y); strich(c, 4 * k, "rgba(214,253,255,.42)"); }
    for (const [k, a] of [[1, 0.9], [1.45, 0.45]]) { c.beginPath(); c.ellipse(800, 366, 62 * k, 13 * k, 0, 0, TAU); strich(c, 5, `rgba(226,253,255,${a})`); }
    ente(c, 800, 352, t);
    c.beginPath(); c.ellipse(800, 366, 58, 12, 0, 0.1, PI - 0.1); c.closePath(); c.fillStyle = "#1c8fc0"; c.fill(); c.beginPath(); c.ellipse(800, 364, 58, 12, 0, 0, PI); strich(c, 6, "#e9ffff");
  },
  vorn(c, s) {
    const t = s.t, bx = 1120, wy = welle(bx, t), by = wy - 22, br = 62;
    const vorn = c => { for (let x = -40; x <= W + 40; x += 16) c.lineTo(x, welle(x, t)); c.lineTo(W + 40, 730); c.lineTo(-40, 730); c.closePath(); };
    const ringe = (a, b) => { for (const [k, d] of [[1.35, 0.95], [1.9, 0.6], [2.5, 0.3]]) { c.beginPath(); c.ellipse(bx, wy + 4, br * k, br * k * 0.2, 0, a, b); strich(c, 6, `rgba(255,255,255,${d})`); } };
    ringe(PI, TAU);
    // Wasser vorn
    c.beginPath(); vorn(c); c.fillStyle = lin(c, OB, 720, [[0, "rgba(96,236,246,.5)"], [0.4, "rgba(38,196,226,.36)"], [1, "rgba(10,90,170,.42)"]]); c.fill();
    inside(c, vorn, () => {
      for (const [x, b, a] of [[330, 130, 0.26], [860, 170, 0.28], [1480, 130, 0.22]]) { const d = Math.sin(t * 0.8 + x) * 14; c.beginPath(); c.moveTo(x + d, 390); c.lineTo(x + b + d, 390); c.lineTo(x + b * 1.7 - 150 + d, 730); c.lineTo(x - 170 + d, 730); c.closePath(); c.fillStyle = lin(c, OB, 720, [[0, `rgba(240,255,235,${a * 1.5})`], [1, "rgba(240,255,235,0)"]]); c.fill(); }
      // Lichtnetz auf dem Rasen
      const kn = (r, i) => { const [a, b] = streu(r * 31 + i + 40); return [i * 150 - 60 + (r % 2) * 75 + (a - 0.5) * 70 + Math.sin(t + r * 2 + i) * 8, 634 + r * 40 + (b - 0.5) * 24 + Math.sin(t * 1.3 + i) * 3]; };
      c.beginPath(); for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const p = kn(r, i), q = kn(r, i + 1), u = kn(r + 1, r % 2 ? i + 1 : i); for (const [e, k] of [[q, 9], [u, -5]]) { if (e === u && (i + r) % 3 === 2) continue; c.moveTo(...p); c.quadraticCurveTo((p[0] + e[0]) / 2 + k * 0.6, (p[1] + e[1]) / 2 + k, ...e); } } strich(c, 5, "rgba(230,255,245,.22)");
    });
    strampelschuh(c, 1400, welle(1420, t) + 104, t); fisch(c, 1606, 606, t);
    // Blasenspur hinter Lotte
    const lx = 620, ly = 564, ri = -0.24;
    for (let i = 0; i < 18; i++) { const u = i / 17, [a, b] = streu(i + 2), x = 400 - u * 290, y = 640 + Math.sin(u * 2.6) * 20 + (a - 0.5) * (30 + u * 60); blase(c, x, y + Math.sin(t * 4 + i) * 3, 7 + b * 15 * (1 - u * 0.4), 4); }
    // Bahn zum Ball, Pfeilspitze am Ziel
    const bahn = c => { c.moveTo(lx + 150, ly - 30); c.quadraticCurveTo(1010, 550, 1078, 506); };
    c.setLineDash([2, 31]); c.beginPath(); bahn(c); strich(c, 26, INK); strich(c, 16, "#fff"); c.setLineDash([]);
    at(c, 1092, 492, -0.86, 1, () => shape(c, poly([[-22, -30], [28, 0], [-22, 30], [-10, 0]]), "#fff", INK, 6));
    at(c, lx, ly, ri, 1, () => { K.drawHead(c, "idee", 0, 0, 90, { dir: 1, tauch: true, look: 0, t }); });
    const sr = -0.12 + Math.sin(t * 7) * 0.2; K.drawWornShoe(c, undefined, 772, 660, 42, 1, "#ff6b1a", sr, t);
    for (const [d, h] of [[0, 30], [22, 20]]) { c.beginPath(); c.moveTo(706 - d, 650 - h * 0.6); c.quadraticCurveTo(690 - d, 658, 704 - d, 654 + h); strich(c, 7, "rgba(255,255,255,.85)"); }
    // Wellenkante, davor der Ball: ein Drittel taucht ein und scheint bläulich durch
    const kante = (d = 0) => { c.beginPath(); for (let x = -40; x <= W + 40; x += 16) c.lineTo(x, welle(x, t) + d); };
    kante(); strich(c, 23, INK); strich(c, 13, "#e9ffff"); kante(11); strich(c, 5, "#58dcea");
    K.drawBall(c, "klassik", bx, by, br, t * 2, 1, null, { t });
    inside(c, ell(bx, by, br + 9), () => { c.fillStyle = "rgba(40,190,220,.58)"; c.fillRect(bx - 90, wy, 180, 90); });
    c.beginPath(); c.ellipse(bx, wy - 6, br + 4, 13, 0, 0.05, PI - 0.05); strich(c, 7, "#e9ffff"); ringe(0.05, PI - 0.05);
    // Gegnerin im Ring vor der Welle, Kringel davor
    const gy = welle(1420, t); for (const [k, a] of [[1, 0.9], [1.3, 0.5]]) { c.beginPath(); c.ellipse(1420, gy + 16, 156 * k, 26 * k, 0, 0, TAU); strich(c, 6, `rgba(233,255,255,${a})`); }
    gegner(c, 1420, gy - 104, t);
    c.beginPath(); c.ellipse(1420, gy + 14, 138, 30, 0, 0.35, PI - 0.35); strich(c, 7, "#e9ffff");
    for (const [x, h, n, k] of [[40, 92, 13, 0], [74, 128, 14, 1], [112, 76, 12, 0], [1010, 48, 9, 0], [1040, 66, 10, 1], [1692, 104, 13, 1], [1728, 82, 12, 0]]) halm(c, x, h, n, t, k ? "#3ecb62" : "#1f9a52");
  },
};
const strampelschuh = (c, x, y, t) => K.drawWornShoe(c, undefined, x, y, 40, -1, "#22d3ee", -0.5 + Math.sin(t * 7) * 0.3, t);
/** Fan in der ersten Reihe: Taucherbrille und Schnorchel, unten im Wasser */
function fan(c, x, y, haut, art) {
  c.save(); c.translate(x, y); c.scale(1.75, 1.75); c.lineCap = c.lineJoin = "round";
  c.beginPath(); c.moveTo(20, 6); c.lineTo(34, 2); c.lineTo(34, -52); strich(c, 14, INK); strich(c, 7, art ? "#ff7a2e" : "#ffd23f");
  shape(c, ell(0, 0, 26), haut, INK, 5); shape(c, c => { c.arc(0, -4, 27, PI, TAU); c.closePath(); }, art ? "#22b8d6" : "#ff7a2e", INK, 5);
  shape(c, c => c.roundRect(-20, -9, 40, 19, 9), "#c9f6ff", INK, 5); for (const k of [-1, 1]) shape(c, ell(k * 8, 0, 3), INK, null);
  c.restore();
}
/** Fisch als Torwart mit winzigen Handschuhen */
function fisch(c, x, y, t) {
  at(c, x, y + Math.sin(t * 2) * 5, 0, 1.35, () => {
    for (const s of [-1, 1]) at(c, -26, s * 32, s * 0.5 + Math.sin(t * 5) * 0.1, 1, () => { c.beginPath(); c.moveTo(20, -s * 14); c.lineTo(4, 0); strich(c, 12, INK); strich(c, 5, "#ffb84d"); shape(c, c => { c.moveTo(6, -9); c.lineTo(-6, -11); c.arc(-9, -6, 5, -1.2, PI * 0.9, true); c.arc(-12, 1, 5, -2, PI * 0.7, true); c.arc(-7, 7, 5, 2.6, 1, true); c.lineTo(6, 8); c.closePath(); }, "#ffffff", INK, 4); c.beginPath(); c.moveTo(4, -7); c.lineTo(4, 6); strich(c, 5, "#ff4f5e"); });
    shape(c, c => { c.moveTo(22, 0); c.lineTo(50, -20 + Math.sin(t * 9) * 4); c.lineTo(46, 20); c.closePath(); }, "#ff9a3c", INK, 5); shape(c, ell(0, 0, 31, 21), "#ffb84d", INK, 5);
    c.beginPath(); c.moveTo(8, -18); c.quadraticCurveTo(16, 0, 8, 18); strich(c, 7, "#fff"); shape(c, ell(-14, -5, 7), "#fff", INK, 3); shape(c, ell(-16, -4, 3), INK, null); c.beginPath(); c.arc(-24, 8, 5, -0.4, 1.6); strich(c, 3.5, INK);
  });
}
/** Gegnerin mit dicken Backen, Schwimmring und Strampelschuh */
function gegner(c, x, y, t) {
  const w = Math.sin(t * 5) * 0.05;
  at(c, x, y, -0.12 + w, 1, () => {
    const RY = 66, ring = (a, b) => { const z = c => c.ellipse(0, RY, 104, 34, 0, a, b); c.beginPath(); z(c); c.lineCap = "butt"; strich(c, 66, "#fff"); strich(c, 54, INK); strich(c, 41, "#fff"); for (let i = 0; i < 6; i++) { const q = i * PI / 3 + 0.1; if (q + 0.5 > a && q < b) { c.beginPath(); c.ellipse(0, RY, 104, 34, 0, Math.max(a, q), Math.min(b, q + 0.52)); strich(c, 41, "#ff4f5e"); } } c.lineCap = "round"; };
    ring(PI, TAU);
    K.drawHead(c, "nala", 0, 0, 82, { dir: -1, mood: "", look: PI, t });
    for (const k of [-1, 1]) { shape(c, ell(-12 + k * 50, 30, 30, 27), "#9b6440", INK, 5.5); shape(c, ell(-12 + k * 50 - 8, 20, 9, 6, -0.4), "rgba(255,255,255,.65)", null); shape(c, ell(-12 + k * 24, -8, 21, 26), "#fff", INK, 5.5); shape(c, ell(-20 + k * 24, -15, 9.5), INK, null); shape(c, ell(-23 + k * 24, -19, 3.2), "#fff", null); }
    shape(c, ell(-12, 36, 9, 8), "#7a1f2b", INK, 5);
    ring(0, PI); c.beginPath(); c.ellipse(0, RY - 11, 104, 34, 0, 0.5, PI - 0.5); strich(c, 6, "rgba(255,255,255,.7)");
  });
  for (const [k, h] of [[-1, 0], [1, 14]]) { c.beginPath(); c.moveTo(x - 20 + k * 66, y + 224 + h); c.quadraticCurveTo(x - 20 + k * 84, y + 204 + h, x - 20 + k * 70, y + 182 + h); strich(c, 7, "rgba(255,255,255,.8)"); }
  for (const [a, b, g, q] of [[-150, 14, 11, -0.7], [-128, -18, 7, -0.4], [148, 10, 11, 0.7], [128, -22, 7, 0.4]]) tropfen(c, x + a, y + b + Math.sin(t * 7 + a) * 4, g, q, 0);
}
export default { name: "Lotte Axolotl", satz: "Sie lächelt immer und hat ihr Wasser am liebsten überall dabei.", char: { skin: "#fb76a4", hair: "#93315a", acc: "#3fd8e8" }, stil, superName: "Land unter", superSatz: "Flutet das Feld bis zur Latte: Der Ball schwimmt oben, und wer ihn will, muss paddeln.", superFarbe: "#5fe6f2", superbild };
