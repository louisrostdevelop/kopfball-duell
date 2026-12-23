// Ophelia Opossum: Herzgesicht, Theatertuch, Schnörkelschwanz. Super: Der Ball schleicht, solange keiner hinsieht, sonst stellt er sich tot.
import * as K from "../kit.js";
const { INK, G, TAU, at, box, ell, glow, inside, lin, linX, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.12, KL = 0.88, PI = Math.PI;                            // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1), Kopfgröße mit Luft für Schwanz und Ohren
const FELL = { "": ["#dcdde9", "#a9abc4", "#74769a"], happy: ["#ebe9f2", "#b9b8d0", "#8481a6"], sad: ["#c6cee2", "#929dbd", "#606b8e"], tot: ["#e4e5ef", "#b4b5cd", "#7f81a3"], angry: ["#c3bfd6", "#8b86ab", "#57527c"] };
const WEIN = "#a51d42", WEIN_H = "#d23a5c", WEIN_D = "#6d0f30", GOLD = "#ffc93c", ROSA = "#f7a6b4", OHR = "#3b3454", LID = "#a8477a";

// ---------- Schwanz ----------
function linie(p, n = 70) {
  const q = [], m = p.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n * m, k = Math.min(m - 1, Math.floor(u)), f = u - k, a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(m, k + 2)];
    q.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)));
  }
  return q;
}
/** Herz aus dem Schwanz, Spitze unten am Kopf */
const HERZ = Array.from({ length: 71 }, (_, i) => { const a = PI + 0.1 + (i / 70) * (TAU - 0.42), s = Math.sin(a); return [-s * s * s * 0.62, -1.5 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * 0.55]; });
const SCHWANZ = {
  "": [[-0.5, 0.7], [-1.2, 0.5], [-1.42, -0.2], [-1.36, -0.95], [-0.98, -1.55], [-0.3, -1.86], [0.34, -1.72], [0.5, -1.36], [0.24, -1.12], [-0.12, -1.2], [-0.14, -1.46], [0.08, -1.52]],
  sad: [[-0.6, 0.5], [-1.12, 0.1], [-1.34, -0.34], [-1.62, -0.3], [-1.68, 0.2], [-1.6, 0.8], [-1.64, 1.2], [-1.44, 1.32]],
  tot: [[-0.41, 0.75], [-0.49, 1.34], [-0.21, 1.76], [-0.08, 2.14], [0.2, 2.3]],
  angry: [[-0.5, 0.4], [-1.2, 0.2], [-1.34, -0.4], [-1.1, -0.9], [-0.72, -1.2], [-0.94, -1.5], [-0.5, -1.62], [-0.72, -1.92], [-0.3, -2.06]],
};
function schwanz(c, m, t) {
  const q = m === "happy" ? HERZ.map(([x, y]) => [x + Math.sin(t * 3 + y) * 0.03, y]) : linie(SCHWANZ[m].map(([x, y], i) => [x + Math.sin(t * 2 + i * 0.6) * 0.006 * i, y]));
  const n = q.length - 1, br = i => 0.13 - 0.075 * (i / n) ** 1.3;
  const zug = d => { for (let i = 0; i <= n; i++) { c.moveTo(q[i][0] + br(i) + d, q[i][1]); c.arc(q[i][0], q[i][1], br(i) + d, 0, TAU); } };
  const dicht = (d, col) => { c.fillStyle = col; c.beginPath(); zug(d); c.fill(); c.strokeStyle = col; for (let i = 1; i <= n; i++) { c.beginPath(); c.moveTo(...q[i - 1]); c.lineTo(...q[i]); c.lineWidth = 2 * (br(i) + d); c.stroke(); } };
  dicht(L + 0.075, "#fff"); dicht(L * 0.62, INK); dicht(-L * 0.35, ROSA);
  for (let i = 4; i < n - 1; i += 4) { const dx = q[i + 1][0] - q[i - 1][0], dy = q[i + 1][1] - q[i - 1][1], l = Math.hypot(dx, dy) || 1, w = br(i) - 0.03; c.beginPath(); c.moveTo(q[i][0] - dy / l * w, q[i][1] + dx / l * w); c.lineTo(q[i][0] + dy / l * w, q[i][1] - dx / l * w); strich(c, 0.032, "#d8697f"); }
}
// ---------- Fell, Ohren, Tuch ----------
/** Zottelfell: rechte Hälfte aus Spitzen, links gespiegelt */
function fell(m) {
  const w = m === "angry" ? 0.1 : m === "happy" ? 0.05 : 0, q = [];
  const S = [[-66, 1.13, -52, 1.06], [-34, 1.17, -26, 1.07], [-8, 1.26, 0, 1.08], [18, 1.34, 24, 1.1], [42, 1.36, 47, 1.1], [64, 1.28, 72, 1.06]];
  for (const [a, r, b, v] of S) q.push([a, r + w * (a > -60 ? 1 : 0.5), 1], [b, v, 0]);
  const P = (a, r) => [Math.cos(a * PI / 180) * r, Math.sin(a * PI / 180) * r];
  return c => {
    const R = q.map(([a, r, s]) => [...P(a, r), s]);
    c.moveTo(0, -1.1); c.quadraticCurveTo(0.24, -1.12, 0.36, -1.0);
    let v = [0.36, -1.0]; for (const [x, y, s] of R) { c.quadraticCurveTo((v[0] + x) / 2 + (s ? 0.07 : -0.01), (v[1] + y) / 2 - (s ? 0.05 : -0.03), x, y); v = [x, y]; }
    c.lineTo(0.2, 1.06); c.lineTo(-0.2, 1.06);
    v = [-0.2, 1.06]; for (let i = R.length - 1; i >= 0; i--) { const [x, y, s] = R[i]; c.quadraticCurveTo(-((-v[0] + x) / 2 + (s ? -0.01 : 0.07)), (v[1] + y) / 2 - (s ? -0.03 : 0.05), -x, y); v = [-x, y]; }
    c.quadraticCurveTo(-0.38, -1.03, -0.36, -1.0); c.quadraticCurveTo(-0.24, -1.12, 0, -1.1); c.closePath();
  };
}
function ohren(c, m) {
  const [x, y, rot, g] = { "": [0.84, -0.74, 0.5, 1], happy: [0.84, -0.8, 0.34, 1.1], sad: [1.0, -0.46, 1.62, 0.95], tot: [0.88, -0.7, 0.75, 1], angry: [0.92, -0.68, 0.78, 0.95] }[m];
  const blatt = (k = 1) => c => { c.moveTo(-0.26 * k, 0.12); c.bezierCurveTo(-0.52 * k, -0.24 * k, -0.34 * k, -0.68 * k, 0.04 * k, -0.76 * k); c.bezierCurveTo(0.46 * k, -0.62 * k, 0.5 * k, -0.16 * k, 0.26 * k, 0.12); c.closePath(); };
  for (const s of [-1, 1]) at(c, s * x, y, s * rot, g * s, () => {
    c.beginPath(); blatt()(c); strich(c, WEISS, "#fff"); shape(c, blatt(), "#f6cdd6", INK, L); shape(c, blatt(0.84), OHR, null);
    inside(c, blatt(0.84), () => { shape(c, ell(0.06, 0.06, 0.15, 0.34, 0.1), "#6b4a72", null); c.beginPath(); c.moveTo(-0.24, -0.16); c.quadraticCurveTo(-0.2, -0.44, 0, -0.56); strich(c, 0.045, "#63587f"); });
  }, g);
}
function tuch(c, m, t) {
  const w = c => { c.moveTo(-1.04, 0.42); c.bezierCurveTo(-0.7, 0.9, 0.7, 0.9, 1.04, 0.42); c.quadraticCurveTo(1.2, 0.72, 0.96, 0.96); c.bezierCurveTo(0.5, 1.3, -0.5, 1.3, -0.96, 0.96); c.quadraticCurveTo(-1.2, 0.72, -1.04, 0.42); c.closePath(); };
  const fr = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = -0.93 + u * 1.86, y = 0.98 + Math.sin(u * PI) * 0.21; fr.push([x, y, (u - 0.5) * 0.5 + Math.sin(t * 3 + i) * 0.05]); }
  const zug = (d, col) => { c.beginPath(); for (const [x, y, k] of fr) { c.moveTo(x, y - 0.06); c.lineTo(x + k * 0.2, y + 0.13); } strich(c, d, col); };
  zug(0.34, "#fff"); c.beginPath(); w(c); strich(c, WEISS, "#fff"); zug(0.17, INK); zug(0.075, GOLD);
  shape(c, w, lin(c, 0.5, 1.2, [[0, WEIN_D], [0.4, WEIN], [1, WEIN]]), INK, L);
  inside(c, w, () => {
    if (m !== "tot") for (const [a, b, d] of [[-0.95, -0.35, 0.16], [-0.72, 0.1, 0.18], [0.98, 0.45, 0.14]]) { c.beginPath(); c.moveTo(a, 0.6 + d); c.quadraticCurveTo((a + b) / 2, 0.98 + d * 0.5, b, 0.94 + d); strich(c, 0.06, WEIN_H); }
    c.beginPath(); c.moveTo(0.95, 0.86); c.quadraticCurveTo(0.6, 1.08, 0.2, 1.12); strich(c, 0.06, WEIN_D);
    c.beginPath(); c.moveTo(-0.96, 0.92); c.bezierCurveTo(-0.5, 1.24, 0.5, 1.24, 0.96, 0.92); strich(c, 0.07, GOLD);
  });
  c.beginPath(); w(c); strich(c, L, INK);
  if (m === "tot") return;
  // goldene Brosche
  shape(c, ell(-0.74, 0.86, 0.15), GOLD, INK, 0.06); shape(c, ell(-0.74, 0.86, 0.07), WEIN_H, INK, 0.03); shape(c, ell(-0.79, 0.8, 0.03), "#fff", null);
}
// ---------- Gesicht ----------
const herz = m => { const b = m === "angry" ? 0.13 : 0; return c => {
  c.moveTo(0, -0.52); c.bezierCurveTo(0.1, -0.84, 0.4, -0.96, 0.62, -0.84); c.bezierCurveTo(0.98, -0.64, 0.96, -0.1, 0.78, 0.2); c.bezierCurveTo(0.62, 0.44, 0.42 + b, 0.5, 0.36 + b, 0.72); c.bezierCurveTo(0.28 + b, 0.98 + b * 1.4, -0.28 - b, 0.98 + b * 1.4, -0.36 - b, 0.72);
  c.bezierCurveTo(-0.42 - b, 0.5, -0.62, 0.44, -0.78, 0.2); c.bezierCurveTo(-0.96, -0.1, -0.98, -0.64, -0.62, -0.84); c.bezierCurveTo(-0.4, -0.96, -0.1, -0.84, 0, -0.52); c.closePath(); }; };
function auge(c, s, m, o) {
  const x = s * 0.37, y = -0.1, look = Math.cos(o.look ?? 0);
  if (m === "tot") {                                                                      // zwei große, einfache Zeichen: Kreuz und heimlicher Blick
    if (s < 0) { c.beginPath(); for (const k of [-1, 1]) { c.moveTo(x - 0.2, y - 0.2 * k); c.lineTo(x + 0.2, y + 0.2 * k); } strich(c, 0.15, INK); return; }
    shape(c, ell(x, y, 0.29, 0.31), "#fff", INK, 0.08); shape(c, ell(x + 0.09, y + 0.12, 0.15), "#1b1433", null); shape(c, ell(x + 0.04, y + 0.07, 0.05), "#fff", null); return;
  }
  if (m === "sad") {                                                                      // nasse Augen nach oben, Lider hängen außen, Schminke läuft
    c.beginPath(); c.moveTo(x - s * 0.02, y + 0.2); c.bezierCurveTo(x - s * 0.08, y + 0.42, x + s * 0.06, y + 0.5, x - s * 0.03, y + 0.7); c.moveTo(x + s * 0.17, y + 0.16); c.bezierCurveTo(x + s * 0.24, y + 0.3, x + s * 0.14, y + 0.36, x + s * 0.2, y + 0.5); strich(c, 0.12, "#54406f");
    shape(c, ell(x + s * 0.02, y + 0.05, 0.36, 0.38), "#6d5a8c", null);
    const e = ell(x, y, 0.29, 0.31); shape(c, e, "#fff", INK, 0.055);
    inside(c, e, () => {
      shape(c, ell(x + 0.02, y - 0.01, 0.21, 0.23), "#1b1433", null); shape(c, ell(x + 0.02, y + 0.15, 0.17, 0.09), "#5c7fc4", null); shape(c, ell(x - 0.06, y - 0.03, 0.085), "#fff", null); shape(c, ell(x + 0.11, y + 0.08, 0.045), "#fff", null);
      c.beginPath(); c.moveTo(x - s * 0.4, y - 0.36); c.lineTo(x + s * 0.4, y + 0.02); c.lineTo(x + s * 0.4, y - 0.6); c.lineTo(x - s * 0.4, y - 0.6); c.closePath(); c.fillStyle = LID; c.fill(); strich(c, 0.08, INK);
      c.beginPath(); c.moveTo(x - 0.24, y + 0.26); c.quadraticCurveTo(x, y + 0.16, x + 0.24, y + 0.26); strich(c, 0.09, "#a9e4ff");
    });
    shape(c, e, null, INK, 0.055); c.beginPath(); c.moveTo(x - s * 0.28, y - 0.44); c.quadraticCurveTo(x - s * 0.02, y - 0.54, x + s * 0.26, y - 0.32); strich(c, 0.08, "#4a375f"); return;
  }
  shape(c, ell(x + s * 0.02, y + 0.02, 0.33, 0.36, s * 0.35), m === "angry" ? "#6a5a85" : "#8d86aa", null);
  const wimper = (yy, k, d = 1) => { c.beginPath(); for (const [a, b] of [[0.2, 0.1], [0.27, 0]]) { c.moveTo(x + s * a, yy + b * k - 0.02); c.lineTo(x + s * (a + 0.15), yy + b * k - 0.02 - 0.12 * d); } strich(c, 0.055, INK); };
  if (m === "happy" || (o.blink)) {
    shape(c, ell(x, y + 0.02, 0.27, 0.25), LID, null); c.beginPath(); c.arc(x, y - (m ? -0.14 : 0.1), 0.23, m ? PI * 1.08 : PI * 0.1, m ? PI * 1.92 : PI * 0.9); strich(c, 0.1, INK); wimper(y + 0.06, m ? 1 : -1, m ? 0.6 : -0.6); return;
  }
  const e = ell(x, y, 0.27, 0.3); shape(c, e, "#fff", INK, 0.055);
  inside(c, e, () => {
    if (m === "angry") {                                                                // ein Auge empört aufgerissen, eines schmal
      const weit = s > 0, pr = weit ? 0.13 : 0.12, ly = weit ? -0.2 : -0.05; shape(c, ell(x + look * 0.07, y + 0.05, pr, pr * 1.1), "#1b1433", null); shape(c, ell(x + look * 0.07 - 0.04, y + 0.0, 0.045), "#fff", null);
      c.beginPath(); c.moveTo(x - 0.4, y + ly - 0.04); c.lineTo(x + 0.4, y + ly + (weit ? 0 : 0.12)); c.lineTo(x + 0.4, y - 0.6); c.lineTo(x - 0.4, y - 0.6); c.closePath(); c.fillStyle = LID; c.fill(); strich(c, 0.075, INK); return;
    }
    const px = x + look * 0.07, py = y + 0.06, pr = 0.19;
    shape(c, ell(px, py, pr, pr * 1.12), "#1b1433", null); shape(c, ell(px, py + 0.12, 0.13, 0.08), "#6b3a78", null);
    shape(c, ell(px - pr * 0.36, py - pr * 0.1, pr * 0.34), "#fff", null); shape(c, ell(px + pr * 0.42, py + pr * 0.5, pr * 0.17), "#fff", null);
    const ly = -0.07; c.beginPath(); c.moveTo(x - 0.4, y + ly - 0.02); c.quadraticCurveTo(x, y + ly - 0.05, x + 0.4, y + ly + 0.02); c.lineTo(x + 0.4, y - 0.5); c.lineTo(x - 0.4, y - 0.5); c.closePath(); c.fillStyle = LID; c.fill(); c.beginPath(); c.moveTo(x - 0.24, y + ly - 0.14); c.quadraticCurveTo(x, y + ly - 0.2, x + 0.2, y + ly - 0.14); strich(c, 0.035, "#d780a8");
    c.beginPath(); c.moveTo(x - 0.4, y + ly - 0.02); c.quadraticCurveTo(x, y + ly - 0.05, x + 0.4, y + ly + 0.02); strich(c, 0.08, INK);
  });
  shape(c, e, null, INK, 0.055); wimper(y - (m === "angry" && s > 0 ? 0.2 : 0.1), 1);
}
function rose(c, k = 1) {                                                              // Blüte bei 0,0
  shape(c, ell(0, 0, 0.23 * k, 0.21 * k), WEIN_H, INK, 0.06); for (const [a, b, r, col] of [[-0.06, 0.05, 0.13, "#ef5f7d"], [0.05, -0.02, 0.1, WEIN], [0, -0.01, 0.05, "#ff8fa4"]]) shape(c, ell(a * k, b * k, r * k), col, INK, 0.025);
}
function mund(c, m, o) {
  // Nase
  const ny = m === "angry" ? 0.3 : 0.4;
  if (m === "angry") {
    // empörtes „Ha“: schiefer Mund, genau zwei Eckzähne
    const p = c => { c.moveTo(-0.3, 0.6); c.bezierCurveTo(-0.1, 0.52, 0.2, 0.5, 0.42, 0.46); c.bezierCurveTo(0.56, 0.72, 0.36, 1.02, 0.1, 1.02); c.bezierCurveTo(-0.16, 1.02, -0.32, 0.82, -0.3, 0.6); c.closePath(); };
    shape(c, p, "#7a1236", null);
    inside(c, p, () => { shape(c, ell(0.1, 0.99, 0.25, 0.17), "#ff8198", null); for (const [x, y] of [[-0.16, 0.54], [0.29, 0.48]]) shape(c, c => { c.moveTo(x - 0.075, y - 0.05); c.lineTo(x + 0.075, y - 0.05); c.quadraticCurveTo(x + 0.05, y + 0.14, x, y + 0.2); c.quadraticCurveTo(x - 0.05, y + 0.14, x - 0.075, y - 0.05); c.closePath(); }, "#fff", INK, 0.03); });
    shape(c, p, null, INK, 0.07);
  } else if (m === "happy") {
    const p = c => { c.moveTo(-0.27, 0.6); c.quadraticCurveTo(0, 0.7, 0.27, 0.6); c.quadraticCurveTo(0.2, 0.92, 0, 0.92); c.quadraticCurveTo(-0.2, 0.92, -0.27, 0.6); c.closePath(); };
    shape(c, p, "#7a1236", INK, 0.06);
    c.beginPath(); c.moveTo(-0.62, 0.82); c.quadraticCurveTo(0, 0.6, 0.62, 0.62); strich(c, 0.15, INK); strich(c, 0.065, "#54b356");
    shape(c, c => { c.moveTo(-0.36, 0.74); c.quadraticCurveTo(-0.5, 0.98, -0.72, 0.98); c.quadraticCurveTo(-0.64, 0.74, -0.36, 0.74); }, "#54b356", INK, 0.045);
    at(c, 0.76, 0.56, 0.2, 1.25, () => rose(c));
  } else if (m === "sad") {
    c.beginPath(); c.moveTo(-0.25, 0.79); c.bezierCurveTo(-0.16, 0.58, -0.06, 0.62, 0, 0.66); c.bezierCurveTo(0.06, 0.6, 0.18, 0.58, 0.25, 0.79); strich(c, L * 1.05, INK);
  } else if (m === "tot") {
    c.beginPath(); c.moveTo(-0.26, 0.6); c.quadraticCurveTo(0, 0.74, 0.26, 0.58); strich(c, 0.1, INK);
  } else {
    c.beginPath(); c.moveTo(0, 0.5); c.lineTo(0, 0.64); strich(c, 0.05, INK); c.beginPath(); c.moveTo(-0.2, 0.62); c.quadraticCurveTo(-0.08, 0.76, 0, 0.65); c.quadraticCurveTo(0.12, 0.76, 0.26, 0.56); strich(c, L * 0.85, INK);
  }
  shape(c, c => { c.moveTo(-0.2, ny - 0.08); c.bezierCurveTo(-0.14, ny - 0.19, 0.14, ny - 0.19, 0.2, ny - 0.08); c.bezierCurveTo(0.24, ny + 0.06, 0.08, ny + 0.14, 0, ny + 0.14); c.bezierCurveTo(-0.08, ny + 0.14, -0.24, ny + 0.06, -0.2, ny - 0.08); c.closePath(); }, "#ff7f98", INK, 0.06);
  shape(c, ell(-0.06, ny - 0.07, 0.07, 0.035, -0.2), "#ffe0e6", null);
}
const DREH = { "": [0, 0, 0], happy: [0.16, 0.02, 0.02], sad: [0.1, 0, 0.03], tot: [-1.13, 0, 0.12], angry: [-0.13, 0, 0] };
const stimmung = o => o.tot ? "tot" : o.mood || (o.effort ? "angry" : "");
const lage = (c, x, y, r, dir, m, fn) => at(c, x, y, 0, r * dir * KL, () => { const [a, dx, dy] = DREH[m]; at(c, dx, dy, a, 1, fn); }, r * KL);
function kopf(c, m, o) {
  const f = FELL[m], u = fell(m), t = o.t || 0;
  ohren(c, m);
  c.beginPath(); u(c); strich(c, WEISS, "#fff"); shape(c, u, lin(c, -1.1, 1, [[0, f[0]], [0.45, f[1]], [1, f[2]]]), INK, L);
  inside(c, u, () => {
    c.beginPath(); for (const [a, r] of [[-22, 1.0], [6, 1.03], [30, 1.05], [150, 1.05], [174, 1.03], [202, 1.0]]) { const q = a * PI / 180, k = Math.cos(q) > 0 ? 1 : -1; c.moveTo(Math.cos(q) * r - k * 0.04, Math.sin(q) * r - 0.13); c.quadraticCurveTo(Math.cos(q) * r + k * 0.03, Math.sin(q) * r - 0.05, Math.cos(q) * r + k * 0.05, Math.sin(q) * r + 0.04); } strich(c, 0.05, f[2]);
    c.beginPath(); c.arc(0, 0, 1.0, -2.5, -2.02); strich(c, 0.07, "rgba(255,255,255,.75)");
  });
  c.beginPath(); u(c); strich(c, L, INK);
  tuch(c, m, t);
  c.save(); c.translate(F, m === "angry" ? -0.03 : 0);
  const h = herz(m); if (m === "tot") { c.beginPath(); h(c); strich(c, 0.2, "#fff"); c.beginPath(); h(c); strich(c, 0.13, INK); }
  shape(c, h, lin(c, -0.9, 0.95, [[0, "#ffffff"], [0.62, "#fbf7fb"], [1, "#dcd3e6"]]), INK, 0.05);
  inside(c, h, () => { for (const s of [-1, 1]) shape(c, ell(s * 0.66, 0.24, 0.17, 0.11), m === "angry" ? "rgba(255,80,110,.6)" : "rgba(255,130,155,.5)", null); });
  for (const s of [-1, 1]) auge(c, s, m, o);
  if (!m || m === "happy") { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 0.2, m ? -0.56 : -0.5); c.quadraticCurveTo(s * 0.42, m ? -0.74 : s > 0 ? -0.76 : -0.62, s * 0.62, m ? -0.56 : s > 0 ? -0.62 : -0.5); } strich(c, 0.065, "#5d4a72"); }
  if (m === "angry") { c.beginPath(); c.moveTo(-0.64, -0.48); c.quadraticCurveTo(-0.34, -0.5, -0.12, -0.28); c.moveTo(0.16, -0.62); c.quadraticCurveTo(0.42, -1.04, 0.72, -0.62); strich(c, 0.1, "#4a375f"); }
  if (m !== "tot") c.beginPath(); if (m !== "tot") for (const s of [-1, 1]) for (const k of [0, 1]) { c.moveTo(s * 0.32, 0.5 + k * 0.09); c.lineTo(s * 0.72, 0.44 + k * 0.2); } if (m !== "tot") strich(c, 0.028, "rgba(20,16,50,.65)");
  if (m !== "angry" && m !== "tot") shape(c, ell(-0.33, 0.44, 0.035), INK, null);                       // Schönheitsfleck
  if (m === "tot") { const z = c => { c.moveTo(-0.22, 0.65); c.bezierCurveTo(-0.4, 0.82, -0.5, 1.02, -0.36, 1.1); c.bezierCurveTo(-0.18, 1.16, -0.06, 0.94, 0.02, 0.7); c.closePath(); }; shape(c, z, "#ff7f98", INK, 0.06); c.beginPath(); c.moveTo(-0.16, 0.78); c.quadraticCurveTo(-0.28, 0.9, -0.31, 1.0); strich(c, 0.035, "#c74363"); }
  mund(c, m, o);
  if (m === "sad") { const y = 0.42 + Math.sin((o.t || 0) * 3) * 0.02, x = 0.6, z = c => { c.moveTo(x, y - 0.36); c.bezierCurveTo(x + 0.3, y - 0.02, x + 0.25, y + 0.26, x, y + 0.26); c.bezierCurveTo(x - 0.25, y + 0.26, x - 0.3, y - 0.02, x, y - 0.36); c.closePath(); }; shape(c, z, "#7fd4ff", INK, 0.07); shape(c, ell(x - 0.08, y + 0.06, 0.05, 0.08, 0.3), "#fff", null); }
  c.restore();
}
/** Rosa Pfote zeigt empört nach vorn */
function pfote(c, t) {
  at(c, 1.0, 0.72, -0.32 + Math.sin(t * 8) * 0.04, 1, () => {
    const p = c => { c.moveTo(-0.3, -0.12); c.quadraticCurveTo(-0.1, -0.26, 0.1, -0.2); c.lineTo(0.44, -0.16); c.quadraticCurveTo(0.58, -0.08, 0.44, 0.0); c.lineTo(0.2, 0.02); c.quadraticCurveTo(0.26, 0.22, 0.04, 0.24); c.quadraticCurveTo(-0.16, 0.28, -0.34, 0.16); c.closePath(); };
    c.beginPath(); p(c); strich(c, WEISS, "#fff"); shape(c, p, ROSA, INK, 0.075); c.beginPath(); c.moveTo(0.2, 0.02); c.lineTo(0.04, 0.02); c.moveTo(0.16, 0.12); c.lineTo(0.04, 0.12); strich(c, 0.045, "#c9596f");
    shape(c, ell(-0.32, 0.02, 0.13, 0.22, 0.1), GOLD, INK, 0.065);
  });
}
/** Gänseblümchen; 0,0 = Stielende unten */
function gaense(c, h, k, t = 0) {
  at(c, 0, 0, Math.sin(t * 2) * 0.05, 1, () => {
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * 0.16, -h * 0.5, 0, -h); strich(c, k * 0.72, INK); strich(c, k * 0.32, "#54b356");
    const b = () => { for (let i = 0; i < 9; i++) { const a = i * TAU / 9; c.moveTo(Math.cos(a) * k * 1.35, -h + Math.sin(a) * k * 1.35); c.ellipse(Math.cos(a) * k * 0.95, -h + Math.sin(a) * k * 0.95, k * 0.62, k * 0.36, a, 0, TAU); } };
    c.beginPath(); b(); strich(c, k * 0.44, INK); c.fillStyle = "#fff"; c.fill(); shape(c, ell(0, -h, k * 0.5), GOLD, INK, k * 0.16);
  });
}
const stil = {
  back(c, ch, x, y, r, dir, lw, o) { const m = stimmung(o); lage(c, x, y, r, dir, m, () => schwanz(c, m, o.t || 0)); },
  face: {
    eye: "shades", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw, o, P) { const m = stimmung({ ...o, mood: P.mood }); lage(c, x, y, r, dir, m, () => kopf(c, m, { ...o, look: dir > 0 ? P.look : PI - P.look })); },
    mouth() {},
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0;
    at(c, x, y, 0, r * dir * KL, () => {
      if (m === "tot") { c.save(); c.translate(0.2, -0.92); c.save(); c.shadowColor = "transparent"; gaense(c, 0.72, 0.2, t); c.restore(); c.restore(); }
      if (m === "happy") for (const [a, b, q] of [[1.32, -0.62, 0.4], [-1.42, -0.3, -0.7], [1.42, 0.5, 1.2], [-1.24, -1.2, 0.3]]) at(c, a, b + Math.sin(t * 2 + a) * 0.05, q, 1, () => { const p = c => { c.moveTo(0, 0.14); c.bezierCurveTo(-0.2, 0, -0.12, -0.16, 0, -0.1); c.bezierCurveTo(0.12, -0.16, 0.2, 0, 0, 0.14); c.closePath(); }; c.beginPath(); p(c); strich(c, 0.17, "#fff"); shape(c, p, WEIN_H, INK, 0.05); });
      if (m === "angry") for (const [a, b, d] of [[1.46, -0.06, -0.35], [1.38, -0.32, -0.8]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + Math.cos(d) * 0.22, b + Math.sin(d) * 0.22); strich(c, 0.17, "#fff"); strich(c, 0.075, INK); }
      if (m === "angry") pfote(c, t);
    }, r * KL);
  },
};

// ---------- Super ----------
const ruhig = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
/** Ball in Balletschuhen: schleicht auf Zehenspitzen oder liegt mit Blümchen da; x = Mitte, Boden bei y */
function ballett(c, x, y, r, tot, t, blass = false) {
  const cv = c; cv.save();
  const ball = (bx, by, a) => { cv.save(); if (blass) { cv.beginPath(); cv.arc(bx, by, r, 0, TAU); cv.clip(); } K.drawBall(cv, "klassik", bx, by, r, a, 1, null, { t }); cv.restore(); if (blass) { cv.beginPath(); cv.arc(bx, by, r, 0, TAU); strich(cv, 6, INK); } };
  const schuh = (px, py, rot) => at(cv, px, py, rot, r / 62, () => { const s = c => { c.moveTo(-9, -20); c.quadraticCurveTo(12, -22, 15, -8); c.lineTo(20, 18); c.quadraticCurveTo(18, 27, 10, 24); c.quadraticCurveTo(-8, 8, -9, -20); c.closePath(); }; shape(cv, s, WEIN_H, INK, 5); cv.beginPath(); cv.moveTo(-2, -12); cv.lineTo(9, -11); strich(cv, 4, "#ff9db0"); });
  const bein = (x0, y0, kx, ky, x1, y1) => { cv.beginPath(); cv.moveTo(x0, y0); cv.quadraticCurveTo(kx, ky, x1, y1); strich(cv, r * 0.3, INK); strich(cv, r * 0.13, ROSA); };
  if (tot) {
    const by = y - r;
    for (const s of [-1, 1]) { const w = Math.sin(t * 3 + s) * 1.5; bein(x + s * r * 0.3, by - r * 0.7, x + s * r * 0.45, by - r * 1.3, x + s * r * 0.8 + w, by - r * 1.42); schuh(x + s * r * 0.84 + w, by - r * 1.5, PI + s * 0.3); }
    ball(x, by, 0.5);
    at(cv, x, by - r * 0.86, 0, 1, () => gaense(cv, r * 1.0, r * 0.27, t));
    cv.beginPath(); for (const s of [-1, 1]) for (const k of [-1, 1]) { const ex = x + s * r * 0.36, ey = by - r * 0.05, d = r * 0.13; cv.moveTo(ex - d, ey - d * k); cv.lineTo(ex + d, ey + d * k); }
    strich(cv, r * 0.34, "#fff"); strich(cv, r * 0.13, INK);
    shape(cv, c => { c.moveTo(x - r * 0.12, by + r * 0.34); c.lineTo(x + r * 0.2, by + r * 0.34); c.quadraticCurveTo(x + r * 0.24, by + r * 0.74, x + r * 0.06, by + r * 0.74); c.quadraticCurveTo(x - r * 0.1, by + r * 0.74, x - r * 0.12, by + r * 0.34); c.closePath(); }, "#ff7f98", INK, r * 0.09);
  } else {
    const h = Math.sin(t * 6), by = y - r * 2.12 + Math.abs(h) * 3;
    bein(x - r * 0.3, by + r * 0.8, x - r * 0.2, by + r * 1.45, x - r * 0.78, y - r * 0.46); schuh(x - r * 0.8, y - r * 0.36, 0.5);
    bein(x + r * 0.3, by + r * 0.8, x + r * 1.3, by + r * 0.95, x + r * 0.98, y - r * 0.72); schuh(x + r * 1.0, y - r * 0.62, -0.1);
    ball(x, by, 0.25);
    for (const s of [-1, 1]) { const ex = x + r * 0.1 + s * r * 0.33, ey = by - r * 0.14; shape(cv, ell(ex, ey, r * 0.29, r * 0.34), "#fff", INK, r * 0.1); shape(cv, ell(ex - r * 0.12, ey + r * 0.05, r * 0.14), INK, null); shape(cv, ell(ex - r * 0.16, ey - r * 0.01, r * 0.05), "#fff", null); }
    cv.beginPath(); cv.arc(x + r * 0.1, by + r * 0.3, r * 0.2, 0.25, PI - 0.25); strich(cv, r * 0.1, INK);
  }
  cv.restore();
}
/** Sprechblase über einem Ball: der Kopf der Gegnerin von hinten (Ball läuft) oder von vorn (Ball liegt) */
function blickblase(c, x, y, r, vorn, ziel, t) {
  const p = c => { c.arc(x, y, r, PI * 0.5 + 0.3, PI * 2.5 - 0.3); c.lineTo(x, ziel); c.closePath(); };
  c.beginPath(); p(c); strich(c, 20, "#fff"); shape(c, p, vorn ? "#ffd83d" : "#5b78e8", INK, 9);
  inside(c, ell(x, y, r - 4), () => { shape(c, ell(x, y - r * 0.5, r * 1.1, r * 0.8), "rgba(255,255,255,.22)", null); });
  const k = r * 0.6, hy = y + r * 0.14;
  if (vorn) {
    K.drawHead(c, "nala", x, hy, k, { dir: -1, mood: "", look: PI, t });
    for (const s of [-1, 1]) { const ex = x + s * k * 0.4, ey = hy + k * 0.08; shape(c, ell(ex, ey, k * 0.36, k * 0.42), "#fff", INK, 4.5); shape(c, ell(ex, ey + k * 0.04, k * 0.16), INK, null); }
    shape(c, ell(x, hy + k * 0.68, k * 0.17, k * 0.14), "#7a1f2b", INK, 4); return;
  }
  const HAAR = "#33241f", kn = c => { for (const s of [-1, 1]) { c.moveTo(x + s * k * 0.8 + k * 0.45, hy - k * 0.82); c.arc(x + s * k * 0.8, hy - k * 0.82, k * 0.45, 0, TAU); } c.moveTo(x + k, hy); c.arc(x, hy, k, 0, TAU); };
  c.beginPath(); kn(c); strich(c, 15, "#fff"); strich(c, 8, INK); c.fillStyle = HAAR; c.fill();
  shape(c, ell(x, hy, k), lin(c, hy - k, hy + k, [[0, "#5b4238"], [1, HAAR]]), INK, 5);
  for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * k * 0.8, hy - k * 0.82, k * 0.24, PI, PI * 1.6); strich(c, 4, "#80635a"); }
  inside(c, ell(x, hy, k - 2), () => { shape(c, ell(x, hy + k * 1.05, k * 0.72, k * 0.42), "#8d5a3b", INK, 4); c.beginPath(); for (const s of [-1, 1]) for (const q of [0.2, 0.55]) { c.moveTo(x + s * k * q, hy + k * 0.12); c.quadraticCurveTo(x + s * k * q * 1.15, hy + k * 0.34, x + s * k * q * 0.95, hy + k * 0.5); } strich(c, 4, "#80635a"); c.beginPath(); c.moveTo(x - k, hy - k * 0.42); c.quadraticCurveTo(x, hy - k * 0.12, x + k, hy - k * 0.42); strich(c, k * 0.36, INK); strich(c, k * 0.2, "#3ddc84"); });
}
/** Theatervorhang mit Goldfransen: Bögen oben, Schals an den Seiten */
function vorhang(c) {
  const W = K.W, stoff = c => lin(c, -280, 40, [[0, WEIN_D], [0.55, WEIN], [1, "#8a1638"]]);
  for (const s of [0, 1]) {
    c.save(); if (s) { c.translate(W, 0); c.scale(-1, 1); }
    const p = c => { c.moveTo(-20, -290); c.lineTo(210, -290); c.bezierCurveTo(200, -60, 120, 60, 30, 150); c.bezierCurveTo(70, 220, 62, 300, 74, 392); c.lineTo(-20, 392); c.closePath(); };
    shape(c, p, linX(c, -20, 200, [[0, WEIN], [0.5, WEIN_H], [1, WEIN_D]]), INK, 7);
    inside(c, p, () => { for (const [a, b] of [[60, 12], [110, 22], [160, 30]]) { c.beginPath(); c.moveTo(a, -300); c.bezierCurveTo(a, -60, b + 40, 40, b, 150); strich(c, 13, WEIN_D); c.beginPath(); c.moveTo(a - 17, -300); c.bezierCurveTo(a - 17, -60, b + 24, 40, b - 10, 150); strich(c, 7, "#ea6480"); } for (const a of [8, 30, 52]) { c.beginPath(); c.moveTo(20, 160); c.quadraticCurveTo(a + 6, 240, a + 4, 400); strich(c, 8, WEIN_D); } });
    shape(c, p, null, INK, 7); shape(c, box(-20, 134, 76, 26, 12), GOLD, INK, 6);
    c.beginPath(); for (let a = -8; a < 74; a += 12) { c.moveTo(a, 390); c.lineTo(a, 408); } strich(c, 12, INK); strich(c, 6, GOLD);
    c.restore();
  }
  for (let i = 0; i < 7; i++) {
    const a = i * W / 7, b = a + W / 7, m = (a + b) / 2, p = c => { c.moveTo(a - 4, -290); c.lineTo(b + 4, -290); c.lineTo(b + 4, -222); c.quadraticCurveTo(m, -96, a - 4, -222); c.closePath(); };
    c.beginPath(); for (let k = 0; k <= 16; k++) { const u = k / 16, x = a + u * (b - a), y = -222 + 4 * u * (1 - u) * 63; c.moveTo(x, y); c.lineTo(x, y + 17); } strich(c, 13, INK); strich(c, 6, GOLD);
    shape(c, p, stoff(c), INK, 7); inside(c, p, () => { for (const d of [0, 32, 64]) { c.beginPath(); c.moveTo(a, -268 + d - 30); c.quadraticCurveTo(m, -188 + d - 10, b, -268 + d - 30); strich(c, 10, d ? WEIN_D : WEIN_H); } });
  }
}
function maus(c, x, y, t) {
  at(c, x, y, 0, 0.95, () => {
    c.beginPath(); c.moveTo(34, -10); c.quadraticCurveTo(80, 8, 72, -28); strich(c, 11, INK); strich(c, 4, ROSA);
    at(c, 30, -46, 0.1 + Math.sin(t * 3) * 0.05, 1, () => { c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -52); strich(c, 13, INK); strich(c, 5, "#d79a55"); shape(c, box(-33, -120, 66, 72, 9), "#fffdf4", INK, 6); c.beginPath(); c.moveTo(-24, -92); c.lineTo(-13, -104); c.lineTo(-13, -64); c.moveTo(28, -84); c.ellipse(13, -84, 13, 20, 0, 0, TAU); strich(c, 9, WEIN); });
    for (const s of [-1, 1]) { shape(c, ell(s * 24, -66, 18), "#b9a08c", INK, 5); shape(c, ell(s * 24, -65, 9), ROSA, null); }
    shape(c, c => { c.moveTo(-34, 0); c.bezierCurveTo(-40, -76, 40, -76, 34, 0); c.closePath(); }, "#cbb39d", INK, 5.5);
    shape(c, ell(0, -10, 19, 13), "#f3e4d6", null); for (const s of [-1, 1]) { shape(c, ell(s * 12, -36, 5.5, 7), INK, null); shape(c, ell(s * 12 - 2, -39, 2), "#fff", null); } shape(c, ell(0, -24, 6, 4.5), "#ff7f98", INK, 3);
    c.beginPath(); c.moveTo(-8, -15); c.quadraticCurveTo(0, -8, 8, -15); strich(c, 3.5, INK); shape(c, ell(29, -36, 8), "#cbb39d", INK, 4.5);
  });
}
/** Station auf dem Weg: Ball mit weißem Rand, eine Spur blasser als der echte */
function vorstufe(c, name, x, r, tot, a) {
  const mal = (weiss) => K.layer("ophelia-" + name + weiss, x - 150, 340, x + 150, 720, q => { q.lineJoin = q.lineCap = "round"; ballett(q, x, 660, r, tot, 1, true); if (weiss) { q.globalCompositeOperation = "source-in"; q.fillStyle = "#fff"; q.fillRect(x - 200, 300, 400, 500); } });
  const rand = mal(1), bild = mal(0);
  for (let i = 0; i < 16; i++) K.blit(c, rand, Math.cos(i * TAU / 16) * 7, Math.sin(i * TAU / 16) * 7);
  c.save(); c.globalAlpha = a; K.blit(c, bild); c.restore();
}
const wurfrose = (c, x, y, q, k) => at(c, x, y, q, k, () => { c.beginPath(); c.moveTo(0, 0.1); c.quadraticCurveTo(0.12, 0.5, 0, 0.95); strich(c, 0.2, INK); strich(c, 0.09, "#54b356"); shape(c, ell(0.17, 0.55, 0.17, 0.09, -0.5), "#54b356", INK, 0.06); rose(c, 1.15); });
const superbild = {
  zeit: 1.05, arena: "stadion", chars: ["idee", "nala"],
  lage: t => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),              // Köpfe und Ball zeichnet der Aufbau groß
  hinten(c, s) {
    c.fillStyle = lin(c, -280, 720, [[0, "rgba(16,8,54,.6)"], [0.58, "rgba(16,8,54,.42)"], [1, "rgba(14,10,60,.2)"]]); c.fillRect(-60, -300, K.W + 120, 1100);
    // warmer Scheinwerfer auf Ophelia, kühler auf den schleichenden Ball, Schimmer am Ziel
    const kegel = (o, u, w, f, a, b) => { c.beginPath(); c.moveTo(o - 34, -300); c.lineTo(o + 34, -300); c.lineTo(u + w, 645); c.lineTo(u - w, 645); c.closePath(); c.fillStyle = lin(c, -300, 640, [[0, `rgba(${f},${a})`], [1, `rgba(${f},${b})`]]); c.fill(); };
    glow(c, 1690, 530, 330, "170,225,255", 0.75, 0.9);
    kegel(470, 380, 222, "255,214,236", 0.5, 0.16); kegel(1270, 1470, 164, "150,225,255", 0.55, 0.24);
    shape(c, ell(380, 648, 222, 42), "#f7cfe0", "#fff0f7", 6); shape(c, ell(1470, 654, 160, 32), "#8fdcf2", "#e4fbff", 6);
  },
  vorn(c, s) {
    const t = s.t, gx = 868, gy = 528, bx = 1470 + (t - 1) * 20;
    // Blick der Gegnerin: beginnt an den Augen und liegt weich auf Ophelia
    const ax = gx - 44, ay = gy - 4;
    const licht = z => { for (const [d, a0] of [[0.5, 0.3], [0.37, 0.34], [0.24, 0.42]]) { const a = a0 * z;
      const g = c.createRadialGradient(ax, ay, 10, ax, ay, 520); g.addColorStop(0, `rgba(255,232,110,${a * 1.5})`); g.addColorStop(0.45, `rgba(255,232,110,${a})`); g.addColorStop(1, "rgba(255,232,110,0)");
      c.beginPath(); c.moveTo(ax, ay); c.arc(ax, ay, 520, PI - d * 0.72, PI + d); c.closePath(); c.fillStyle = g; c.fill();
    } };
    licht(1);
    schatten(c, 380, 136, 0.35, 662); K.drawHead(c, "idee", 372, 536, 104, { dir: 1, tot: true, look: 0, t });
    licht(0.3);
    // Schleichweg zum Tor: laufen, tot stellen, laufen
    c.setLineDash([4, 20]); c.beginPath(); c.moveTo(985, 684); c.lineTo(1600, 684); strich(c, 11, "#fff"); c.setLineDash([]);
    shape(c, K.poly([[1612, 654], [1666, 684], [1612, 714], [1625, 684]]), "#fff", INK, 6);
    blickblase(c, 1064, 340, 74, 0, 462, t); blickblase(c, 1238, 340, 74, 1, 452, t);
    schatten(c, 1066, 60, 0.35, 664); schatten(c, 1236, 66, 0.35, 664);
    vorstufe(c, "schleicht", 1066, 57, 0, 0.8); vorstufe(c, "tot", 1236, 62, 1, 0.86);
    schatten(c, bx, 84, 0.45, 664); ballett(c, bx, 664, 88, 0, t);
    // Gegnerin schaut gebannt weg
    schatten(c, gx, 80, 0.35, 662); K.drawHead(c, "nala", gx, gy, 88, { dir: -1, mood: "", look: PI, t });
    for (const k of [-1, 1]) { const ex = gx - 14 + k * 26; shape(c, ell(ex, gy - 6, 24, 29), "#fff", INK, 5.5); shape(c, ell(ex - 9, gy, 10), INK, null); shape(c, ell(ex - 12, gy - 4, 3.4), "#fff", null); }
    shape(c, ell(gx - 13, gy + 44, 19, 17), "#7a1f2b", INK, 5.5); K.drawWornShoe(c, undefined, gx - 6, 638, 34, -1, "#22d3ee", 0, t);
    // Rosen fürs Schauspiel
    for (const [x, y, q, k] of [[690, 690, 1.9, 1], [236, 400, 0.7, 1.05], [585, 300, -0.6, 1.05]]) wurfrose(c, x, y + (y < 500 ? Math.sin(t * 2 + x) * 6 : 0), q, k * 62);
    vorhang(c); maus(c, 150, 700, t);
  },
};
export default { name: "Ophelia Opossum", satz: "Große Schauspielerin. Am besten spielt sie tot.", char: { skin: "#a9abc4", hair: "#5d4a72", acc: "#d23a5c" }, stil, superName: "Totstellball", superSatz: "Der Ball schleicht nur, wenn der Gegner wegschaut. Sieht er hin, stellt der Ball sich tot.", superFarbe: "#ffc93c", superbild };
