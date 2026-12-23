// Maestra Da Capo: silberne Haarwelle mit Taktstock, rote Brille auf der Nasenspitze. Super: Drei Schläge lang springt alles im Takt.
import * as K from "../kit.js";
const { INK, M, TAU, at, box, ell, glow, inside, lin, linX, poly, schatten, shape, star, strich } = K;
const L = 0.085, WEISS = L * 2.8, F = 0.14, PI = Math.PI;                             // Kontur, Sticker-Rand, Gesichtsmitte (Radius = 1)
const SILBER = { "": ["#ffffff", "#d2d9f0", "#8f97c6"], happy: ["#ffffff", "#dbe1f5", "#8c92c4"], sad: ["#d9deee", "#a0a7c8", "#686d98"], angry: ["#ffffff", "#cccceb", "#7369a6"], takt: ["#ffffff", "#d2d9f0", "#8f97c6"] };

// ---------- Haarlocken: Band entlang einer Mittellinie, Breite je Stützpunkt; Strähnen laufen mit ----------
function band(pts, w, n = 18) {
  const m = [], P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) {
    const u = k / n, [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], q = j => 0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3);
    m.push([q(0), q(1), K.mix(w[i], w[i + 1], u)]);
  }
  m.push([...pts[pts.length - 1], w[w.length - 1]]);
  const nor = m.map((p, i) => { const a = m[Math.max(0, i - 1)], b = m[Math.min(m.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const seite = k => m.map((p, i) => [p[0] + nor[i][0] * p[2] * k, p[1] + nor[i][1] * p[2] * k]);
  const l = seite(1), r = seite(-1).reverse(), E = m[m.length - 1], en = nor[m.length - 1], ea = Math.atan2(en[1], en[0]);
  return { seite, pfad: c => { l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.arc(E[0], E[1], E[2], ea, ea - PI, true); r.forEach(([x, y]) => c.lineTo(x, y)); const [x, y, q] = m[0], a = Math.atan2(-nor[0][1], -nor[0][0]); c.arc(x, y, q, a, a + PI, nor[0][0] * (m[1][1] - y) - nor[0][1] * (m[1][0] - x) < 0); c.closePath(); } };
}
const linie = (c, p, a = 0, b = 1) => { const n = p.length; c.beginPath(); for (let i = Math.round(a * (n - 1)); i <= Math.round(b * (n - 1)); i++) c.lineTo(...p[i]); };
/** Eine Locke: zwei Tonwerte, eine Strähnenlinie, auf Wunsch ein Glanzlicht glanz = [von, bis] */
function locke(c, [pts, w, glanz], f, teil) {
  const b = band(pts, w);
  if (!teil) { c.beginPath(); b.pfad(c); strich(c, WEISS, "#fff"); return; }
  c.beginPath(); b.pfad(c); strich(c, L * 2, INK); c.fillStyle = f[1]; c.fill();
  inside(c, b.pfad, () => {
    const [a0, b0] = [b.seite(-0.18), b.seite(-1.2)], vor = (q, z) => [q[0] + (pts[0][0] - pts[1][0]) * z, q[1] + (pts[0][1] - pts[1][1]) * z];
    c.beginPath(); [vor(a0[0], 1), ...a0, ...b0.slice().reverse(), vor(b0[0], 1)].forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = f[2]; c.fill();
    if (w[1] > 0.22) { linie(c, b.seite(0.3), 0.3, 0.9); strich(c, 0.045, f[2]); }
    if (glanz) { linie(c, b.seite(0.62), ...glanz); strich(c, 0.1, f[0]); }
  });
}
const HAAR = {                                                                        // [Mittellinie, Breiten]; nacken liegt hinter dem Kopf, welle wächst aus der Stirn
  "": { nacken: [[[-0.4, -0.2], [-1.0, 0.16], [-1.3, 0.56], [-1.62, 0.66], [-1.82, 0.46], [-1.72, 0.26]], [0.42, 0.4, 0.27, 0.17, 0.11, 0.06], [0.42, 0.56]],
    welle: [[[0.98, -0.24], [0.9, -0.7], [0.46, -1.1], [-0.16, -1.32], [-0.8, -1.28], [-1.2, -1.0], [-1.5, -0.84], [-1.78, -0.94], [-1.84, -1.24]], [0.02, 0.28, 0.44, 0.5, 0.45, 0.33, 0.21, 0.13, 0.04]] },
  happy: { nacken: [[[-0.5, 0.0], [-1.05, 0.25], [-1.42, 0.16], [-1.52, -0.18], [-1.28, -0.3]], [0.34, 0.28, 0.2, 0.13, 0.06]],
    welle: [[[0.96, -0.24], [0.62, -0.78], [0.0, -1.02], [-0.62, -1.24], [-0.84, -1.74], [-0.44, -2.2], [0.2, -2.2], [0.46, -1.8], [0.16, -1.52], [-0.12, -1.7]], [0.02, 0.32, 0.42, 0.42, 0.36, 0.31, 0.25, 0.19, 0.13, 0.08]] },
  takt: { nacken: [[[-0.4, -0.2], [-1.0, 0.1], [-1.34, 0.56], [-1.72, 0.72], [-2.02, 0.5], [-1.96, 0.24]], [0.42, 0.42, 0.28, 0.17, 0.11, 0.06], [0.42, 0.56]],
    welle: [[[0.98, -0.24], [0.5, -0.76], [-0.2, -0.98], [-0.84, -1.2], [-1.06, -1.66], [-0.68, -2.06], [-0.12, -2.06], [0.2, -1.84]], [0.02, 0.33, 0.44, 0.42, 0.35, 0.29, 0.22, 0.15]] },
};
/** Traurig: die ganze Welle fällt als ein Vorhang vors halbe Gesicht */
const VORHANG = c => { c.moveTo(-1.16, 0.96); c.bezierCurveTo(-1.4, 0.2, -1.36, -1.22, 0.02, -1.3); c.bezierCurveTo(1.3, -1.34, 1.5, -0.1, 1.36, 0.62); c.quadraticCurveTo(1.3, 0.98, 1.56, 1.24); c.quadraticCurveTo(1.0, 1.42, 0.62, 1.16); c.quadraticCurveTo(0.26, 0.86, 0.3, 0.3); c.quadraticCurveTo(0.3, -0.3, -0.06, -0.58); c.quadraticCurveTo(-0.66, -0.4, -0.72, 0.2); c.quadraticCurveTo(-0.7, 0.7, -1.16, 0.96); c.closePath(); };
/** Wütend: eine einzige Flamme mit drei Zacken */
const FLAMME = c => { c.moveTo(1.02, -0.12); c.quadraticCurveTo(0.95, -0.46, 0.62, -0.56); c.quadraticCurveTo(0.14, -0.4, -0.34, -0.5); c.quadraticCurveTo(-0.66, -0.3, -0.68, 0.16); c.quadraticCurveTo(-0.7, 0.34, -0.84, 0.46); c.bezierCurveTo(-1.5, 0.0, -1.2, -0.9, -1.62, -1.62); c.quadraticCurveTo(-0.96, -1.5, -0.78, -1.16); c.quadraticCurveTo(-0.62, -1.9, 0.06, -2.5); c.quadraticCurveTo(0.12, -1.7, 0.52, -1.22); c.quadraticCurveTo(0.8, -1.62, 1.46, -1.84); c.bezierCurveTo(1.12, -1.2, 1.42, -0.6, 1.02, -0.12); c.closePath(); };
const KAPPE = c => { c.moveTo(1.0, -0.2); c.quadraticCurveTo(0.95, -0.52, 0.62, -0.62); c.quadraticCurveTo(0.1, -0.42, -0.34, -0.5); c.quadraticCurveTo(-0.66, -0.3, -0.68, 0.16); c.quadraticCurveTo(-0.7, 0.34, -0.8, 0.46); c.quadraticCurveTo(-1.2, 0.2, -1.03, -0.36); c.quadraticCurveTo(-0.7, -1.12, 0.05, -1.1); c.quadraticCurveTo(0.95, -1.05, 1.0, -0.2); c.closePath(); };
/** Taktstock: weiß lackiert, spitz zulaufend, Birnengriff aus Kork mit Goldring; knick > 0: durchgebrochen */
function stab(c, x, y, rot, len, knick = 0, teil = 2, dick = 1) {
  at(c, x, y, rot, 1, () => {
    const griff = c => { c.moveTo(-0.5, 0); c.bezierCurveTo(-0.52, -0.26, -0.22, -0.25, -0.1, -0.12); c.quadraticCurveTo(-0.02, -0.075, 0.08, -0.07); c.lineTo(0.08, 0.07); c.quadraticCurveTo(-0.02, 0.075, -0.1, 0.12); c.bezierCurveTo(-0.22, 0.25, -0.52, 0.26, -0.5, 0); c.closePath(); };
    const g = knick ? len * 0.5 : len, d = u => K.mix(0.062, 0.018, u / len) * dick, stueck = (a, b) => poly([[a, -d(a)], [b, -d(b)], [b, d(b)], [a, d(a)]]);
    const teile = f => { f(stueck(0.05, g)); if (knick) at(c, g + 0.03, 0.02, knick, 1, () => at(c, -g, 0, 0, 1, () => f(stueck(g + 0.03, len)))); };
    c.lineJoin = "round"; if (teil !== 1) { teile(p => { c.beginPath(); p(c); strich(c, 0.27, "#fff"); }); c.beginPath(); griff(c); strich(c, WEISS, "#fff"); } if (!teil) return;
    teile(p => { c.beginPath(); p(c); strich(c, 0.115, INK); }); teile(p => { c.beginPath(); p(c); c.fillStyle = "#fff"; c.fill(); });
    if (knick) { c.beginPath(); for (const [a, b] of [[0.13, -0.12], [0.18, 0.02], [0.08, 0.14]]) { c.moveTo(g - 0.02, 0); c.lineTo(g + a, b); } strich(c, 0.045, "#e2a552"); }
    shape(c, griff, "#cf8d4e", INK, 0.08);
    inside(c, griff, () => { shape(c, ell(-0.26, 0.17, 0.3, 0.13), "#a5652f", null); shape(c, ell(-0.32, -0.1, 0.09, 0.045, -0.3), "#f3c890", null); for (const [a, b] of [[-0.2, 0.0], [-0.38, 0.03], [-0.1, 0.03]]) shape(c, ell(a, b, 0.022), "#8a4f24", null); });
    c.beginPath(); griff(c); strich(c, 0.075, INK); shape(c, box(0.04, -0.11, 0.12, 0.22, 0.04), "#ffc93c", INK, 0.055);
  });
}
function note(c, x, y, r, rot, col = "#ffc93c", paar = false) {                         // Achtelnote (r = Kopfgröße)
  at(c, x, y, rot, r, () => {
    const teile = [c => c.ellipse(0, 0, 1, 0.74, -0.35, 0, TAU), c => { c.moveTo(0.72, -0.1); c.lineTo(0.72, -3); c.quadraticCurveTo(1.0, -2.2, 1.75, -1.9); c.quadraticCurveTo(1.9, -1.3, 1.6, -0.9); c.quadraticCurveTo(1.6, -1.5, 1.05, -1.65); c.lineTo(1.05, -0.1); c.closePath(); }];
    for (const [w, f] of [[2.0, "#fff"], [0.86, INK]]) for (const p of teile) { c.beginPath(); p(c); strich(c, w, f); }
    for (const p of teile) { c.beginPath(); p(c); c.fillStyle = col; c.fill(); } shape(c, ell(-0.35, -0.25, 0.3, 0.16, -0.4), "#fff6c9", null);
  });
}
// ---------- Gesicht ----------
const HAUT = "#8f5533";
function gesicht(c, m, o) {
  const t = o.t || 0, look = o.look ?? 0, wach = m === "takt", zu = o.blink && m !== "happy";
  inside(c, ell(0, 0, 0.93), () => { shape(c, ell(-0.5, 0.75, 0.9, 0.55, 0.3), "rgba(70,20,50,.22)", null); if (m === "angry") { c.fillStyle = "rgba(210,30,40,.28)"; c.fillRect(-1, -1, 2, 2); } if (m === "sad") { c.fillStyle = "rgba(50,60,140,.2)"; c.fillRect(-1, -1, 2, 2); } });
  c.save(); c.translate(F, 0);
  for (const s of [-1, 1]) shape(c, ell(s * 0.56, 0.3, 0.15, 0.1), m === "angry" ? "rgba(255,40,40,.45)" : "rgba(255,90,90,.36)", null);
  // Ohrring: goldene Viertelnote
  for (const s of [-1, 1]) {
    const x = s * 0.31, y = -0.1;
    if (m === "happy" || zu) { c.beginPath(); if (zu) { c.moveTo(x - 0.17, y); c.lineTo(x + 0.17, y); } else c.arc(x, y + 0.08, 0.2, PI * 1.05, PI * 1.95); strich(c, 0.1, INK); c.beginPath(); for (const k of [0.16, 0.22]) { c.moveTo(x + s * k, y - 0.03 - (k > 0.2 ? -0.06 : 0.02)); c.lineTo(x + s * (k + 0.1), y - 0.1 + (k > 0.2 ? 0.08 : 0)); } strich(c, 0.05, INK); continue; }
    const rx = 0.225, ry = m === "angry" ? 0.23 : 0.27, e = ell(x, y, rx, ry);
    shape(c, e, "#fff", null);
    inside(c, e, () => {
      const px = x + Math.cos(look) * 0.055, py = y + (m === "sad" ? 0.08 : 0.03) + Math.sin(look) * 0.06;
      shape(c, ell(px, py, 0.155, 0.175), "#5b2fa8", INK, 0.035); shape(c, ell(px, py + 0.07, 0.1, 0.07), "#9a6bf0", null); shape(c, ell(px, py, 0.078), INK, null); shape(c, ell(px - 0.055, py - 0.08, 0.055), "#fff", null); shape(c, ell(px + 0.06, py + 0.07, 0.026), "#fff", null);
      const lid = m === "angry" ? 0.2 : m === "sad" ? 0.3 : wach ? 0.02 : s < 0 ? 0.36 : 0.16, sch = m === "angry" ? s * 0.13 : m === "sad" ? -s * 0.07 : 0;
      shape(c, poly([[x - 0.3, y - 0.4], [x + 0.3, y - 0.4], [x + 0.3, y - ry + lid * ry * 2 - sch], [x - 0.3, y - ry + lid * ry * 2 + sch]]), "#9a4fb0", INK, 0.07);
    });
    shape(c, e, null, INK, 0.06);
    c.beginPath(); c.moveTo(x + s * 0.2, y - 0.11); c.quadraticCurveTo(x + s * 0.27, y - 0.15, x + s * 0.33, y - 0.24); c.moveTo(x + s * 0.21, y - 0.03); c.lineTo(x + s * 0.33, y - 0.09); strich(c, 0.06, INK);
  }
  // Nase, darauf ganz vorn die schmale rote Brille
  const by = m === "happy" ? 0.16 : m === "sad" ? 0.3 : wach || m === "angry" ? 0.2 : 0.23, br = m === "happy" ? -0.12 : m === "sad" ? 0.06 : 0;
  c.beginPath(); c.moveTo(0.02, 0.06); c.quadraticCurveTo(0.16, 0.24, 0.12, 0.32); c.quadraticCurveTo(0.03, 0.4, -0.07, 0.33); strich(c, 0.065, "#4b2415");
  at(c, 0.02, by, br, 1, () => {
    const glas = s => c => { c.moveTo(s * 0.09, -0.06); c.lineTo(s * 0.52, -0.09); c.quadraticCurveTo(s * 0.52, 0.12, s * 0.31, 0.125); c.quadraticCurveTo(s * 0.1, 0.12, s * 0.09, -0.06); c.closePath(); };
    const b = c => { c.moveTo(-0.1, -0.04); c.quadraticCurveTo(0, -0.11, 0.1, -0.04); }, bu = c => { c.moveTo(-0.52, -0.08); c.lineTo(-0.94, -0.2); c.moveTo(0.52, -0.08); c.lineTo(0.72, -0.13); };
    c.beginPath(); b(c); bu(c); glas(1)(c); glas(-1)(c); strich(c, 0.15, INK); for (const s of [-1, 1]) shape(c, glas(s), m === "angry" ? "#ffd2d8" : "rgba(226,240,255,.88)", null);
    c.beginPath(); b(c); bu(c); glas(1)(c); glas(-1)(c); strich(c, 0.068, "#ff2f45"); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 0.31 - 0.08, 0.05); c.lineTo(s * 0.31 + 0.02, -0.03); } strich(c, 0.04, "#fff");
  });
  // Mund mit beerenfarbenem Lippenstift, darüber bleibt ein Streifen Haut frei
  const y = m === "" ? 0.67 : 0.66;
  if (m === "happy" || wach) {
    const b = wach ? 0.23 : 0.31, o = y - (wach ? 0.06 : 0.1), u = wach ? 0.9 : 0.95, p = c => { c.moveTo(-b, o); c.quadraticCurveTo(0.02, o + 0.07, b + 0.04, o - 0.03); c.quadraticCurveTo(b, u, 0.02, u); c.quadraticCurveTo(-b + 0.02, u, -b, o); c.closePath(); };
    shape(c, p, "#5e1030", null); inside(c, p, () => { shape(c, ell(0.02, u + 0.01, b * 0.62, 0.12), "#ff7d92", null); c.beginPath(); c.moveTo(-b - 0.04, o + 0.01); c.quadraticCurveTo(0.02, o + 0.1, b + 0.06, o - 0.02); strich(c, 0.13, "#fff"); }); shape(c, p, null, INK, 0.12); shape(c, p, null, "#d63a8a", 0.045);
  } else if (m === "angry") {                                                             // Zähne, die gleich den Taktstock durchbeißen
    const p = c => { c.moveTo(-0.36, y + 0.2); c.quadraticCurveTo(-0.36, y - 0.14, 0, y - 0.12); c.quadraticCurveTo(0.38, y - 0.16, 0.38, y + 0.2); c.quadraticCurveTo(0, y + 0.28, -0.36, y + 0.2); c.closePath(); }; shape(c, p, "#fff", INK, 0.14); inside(c, p, () => { c.beginPath(); for (const k of [-0.2, 0.01, 0.22]) { c.moveTo(k, y - 0.2); c.lineTo(k, y + 0.3); } strich(c, 0.045, INK); }); shape(c, p, null, "#d63a8a", 0.05);
  } else if (m === "sad") { c.beginPath(); c.arc(-0.06, y + 0.17, 0.17, PI * 1.12, PI * 1.88); strich(c, 0.17, INK); c.beginPath(); c.arc(-0.06, y + 0.17, 0.17, PI * 1.12, PI * 1.88); strich(c, 0.07, "#d63a8a"); } else {
    const p = c => { c.moveTo(-0.19, y + 0.03); c.quadraticCurveTo(-0.06, y - 0.12, 0.03, y - 0.06); c.quadraticCurveTo(0.12, y - 0.14, 0.29, y - 0.13); c.quadraticCurveTo(0.14, y + 0.21, -0.19, y + 0.03); c.closePath(); }; c.beginPath(); p(c); strich(c, 0.12, INK); shape(c, p, "#c92a78", null); c.beginPath(); c.moveTo(-0.22, y + 0.03); c.quadraticCurveTo(0.08, y + 0.05, 0.33, y - 0.15); strich(c, 0.035, INK);
  }
  if (m === "sad") { const h = (t * 0.5) % 1 * 0.08; shape(c, c => { c.moveTo(-0.44, 0.14 + h); c.bezierCurveTo(-0.3, 0.36 + h, -0.34, 0.5 + h, -0.45, 0.5 + h); c.bezierCurveTo(-0.57, 0.5 + h, -0.58, 0.36 + h, -0.44, 0.14 + h); }, "#8fdcff", INK, 0.05); shape(c, ell(-0.48, 0.38 + h, 0.03, 0.05), "#fff", null); }
  c.restore();
}
/** Brauen: eine immer höher; liegen über dem Haar */
function brauen(c, m) {
  c.save(); c.translate(F, 0);
  for (const s of [-1, 1]) {
    const x = s * 0.31, h = m === "" ? (s > 0 ? -0.63 : -0.4) : m === "takt" ? (s > 0 ? -0.6 : -0.44) : m === "happy" ? -0.48 : m === "sad" ? -0.46 : -0.38, n = m === "angry" ? 0.15 : m === "sad" ? -0.13 : 0.0;
    const p = c => { c.moveTo(x - s * 0.21, h + n + (m === "" ? 0.05 : 0)); c.quadraticCurveTo(x + s * 0.02, h - (m === "angry" ? 0.03 : 0.13), x + s * 0.25, h - n + 0.04); };
    c.beginPath(); p(c); strich(c, 0.17, INK); c.beginPath(); p(c); strich(c, 0.09, "#dfe4f5");
  }
  c.restore();
}
/** Frackkragen mit weißer Fliege; die Grille sitzt links und spielt Triangel */
function kragen(c, m, t) {
  const seite = s => c => { c.moveTo(s * 0.06, 1.16); c.lineTo(s * 0.52, 0.8); c.lineTo(s * 0.98, 0.42); c.quadraticCurveTo(s * 1.24, 0.66, s * 1.12, 1.0); c.lineTo(s * 0.86, 1.06); c.lineTo(s * 0.78, 1.24); c.quadraticCurveTo(s * 0.4, 1.38, s * 0.06, 1.36); c.closePath(); };
  const ecke = s => c => { c.moveTo(s * 0.04, 1.02); c.lineTo(s * 0.6, 0.7); c.lineTo(s * 0.62, 1.04); c.lineTo(s * 0.14, 1.22); c.closePath(); }, x = 0.06;
  c.save(); c.translate(x, 0); if (m === "takt") { c.translate(0, 0.66); c.scale(0.86, 0.72); c.translate(0, -0.66); }   // im Sprung kurz, damit der Schuh frei steht
  for (const s of [-1, 1]) { c.beginPath(); seite(s)(c); strich(c, WEISS, "#fff"); }
  for (const s of [-1, 1]) { shape(c, seite(s), "#2a2247", INK, L); inside(c, seite(s), () => { c.beginPath(); c.moveTo(s * 0.98, 0.5); c.quadraticCurveTo(s * 1.12, 0.74, s * 1.02, 0.96); strich(c, 0.07, "#6a55a8"); }); }
  for (const s of [-1, 1]) shape(c, ecke(s), "#fff", INK, 0.065);
  at(c, 0, 1.14, m === "angry" ? 0.22 : m === "sad" ? 0 : -0.04, 1, () => {
    const f = s => c => { c.moveTo(0, -0.03); c.quadraticCurveTo(s * 0.2, -0.2, s * 0.4, -0.18 + (m === "sad" ? 0.14 : 0)); c.quadraticCurveTo(s * 0.46, 0.04, s * 0.38, 0.2 + (m === "sad" ? 0.1 : 0)); c.quadraticCurveTo(s * 0.2, 0.14, 0, 0.05); c.closePath(); };
    for (const s of [-1, 1]) { shape(c, f(s), "#fff", INK, L); inside(c, f(s), () => shape(c, ell(s * 0.28, 0.17, 0.22, 0.1), "#c3cbe6", null)); shape(c, f(s), null, INK, L); c.beginPath(); c.moveTo(s * 0.1, 0); c.lineTo(s * 0.24, -0.04); strich(c, 0.035, "#8a92b8"); } shape(c, box(-0.09, -0.1, 0.18, 0.2, 0.06), "#fff", INK, 0.07);
  });
  c.restore();
}
/** Die Grille mit der Triangel: spielt todernst, verbeugt sich beim Jubel, hält sich bei Wut die Fühler zu */
function grille(c, x, y, sc, m, t) {
  at(c, x, y, m === "happy" ? 0.42 : 0, sc, () => {
    const G1 = "#8edb4a", G2 = "#4f9a2c", wut = m === "angry", trau = m === "sad", an = m === "takt";
    const leib = c => { c.moveTo(-0.72, 0.5); c.quadraticCurveTo(-0.6, -0.16, 0.0, -0.3); c.quadraticCurveTo(0.34, -0.12, 0.16, 0.26); c.quadraticCurveTo(-0.2, 0.56, -0.72, 0.5); c.closePath(); }, kopf = ell(0.14, -0.52, 0.36, 0.33);
    const bein = c => { c.moveTo(-0.2, 0.3); c.lineTo(-0.62, -0.34); c.lineTo(-0.84, 0.56); c.moveTo(0.02, 0.34); c.lineTo(0.12, 0.62); };
    const fu = c => { if (wut) { c.moveTo(0.0, -0.8); c.quadraticCurveTo(-0.3, -1.15, -0.34, -0.62); c.moveTo(0.28, -0.8); c.quadraticCurveTo(0.66, -1.15, 0.6, -0.62); } else if (trau) { c.moveTo(0.04, -0.82); c.quadraticCurveTo(-0.3, -1.2, -0.62, -0.7); c.moveTo(0.26, -0.82); c.quadraticCurveTo(0.1, -1.25, -0.3, -1.0); } else { c.moveTo(0.04, -0.82); c.quadraticCurveTo(-0.1, -1.3, -0.5, -1.36); c.moveTo(0.24, -0.82); c.quadraticCurveTo(0.26, -1.3, 0.02, -1.6); } };
    const X = 0.72, Y = wut || trau ? 0.18 : -0.22, tri = poly([[X, Y], [X + 0.32, Y + 0.56], [X - 0.32, Y + 0.56]]);
    const arm = c => { if (wut) { c.moveTo(-0.02, -0.12); c.lineTo(-0.42, -0.3); c.lineTo(-0.34, -0.64); c.moveTo(0.16, -0.12); c.lineTo(0.62, -0.28); c.lineTo(0.6, -0.64); } else { c.moveTo(0.12, -0.1); c.lineTo(0.46, -0.34); c.lineTo(X, Y - 0.08); c.moveTo(0.1, 0.02); c.lineTo(0.4, 0.2); } };
    if (!wut) { c.beginPath(); tri(c); strich(c, 0.42, "#fff"); } for (const p of [leib, kopf]) { c.beginPath(); p(c); strich(c, 0.4, "#fff"); } c.beginPath(); bein(c); strich(c, 0.42, "#fff");
    c.beginPath(); fu(c); strich(c, 0.1, INK); c.beginPath(); bein(c); strich(c, 0.24, INK); strich(c, 0.1, "#6fbf3a");
    shape(c, leib, G1, INK, 0.12); inside(c, leib, () => { shape(c, ell(-0.3, 0.5, 0.5, 0.18), G2, null); c.beginPath(); c.moveTo(-0.5, 0.26); c.quadraticCurveTo(-0.28, -0.04, 0.02, -0.12); strich(c, 0.06, G2); });
    shape(c, kopf, "#a8ec5e", INK, 0.12);
    for (const k of [0.1, 0.34]) { if (m === "happy") { c.beginPath(); c.arc(k, -0.5, 0.08, PI, 0); strich(c, 0.06, INK); } else { shape(c, ell(k, -0.54, 0.1, 0.13), "#fff", INK, 0.045); shape(c, ell(k + 0.03, -0.52, 0.055, 0.075), INK, null); } }
    c.beginPath(); if (wut || trau) { c.arc(0.24, -0.24, 0.08, PI * 1.1, PI * 1.9); } else { c.moveTo(0.16, -0.31); c.lineTo(0.32, -0.32); } strich(c, 0.055, INK); if (an || !m) { c.beginPath(); c.moveTo(0.0, -0.74); c.lineTo(0.18, -0.7); c.moveTo(0.42, -0.74); c.lineTo(0.28, -0.7); strich(c, 0.055, INK); }
    if (!wut) { c.beginPath(); tri(c); strich(c, 0.22, INK); strich(c, 0.1, "#ffd84a"); }
    c.beginPath(); arm(c); strich(c, 0.17, INK); strich(c, 0.075, "#6fbf3a");
    if (!wut) { c.beginPath(); c.moveTo(0.36, 0.24); c.lineTo(0.62, 0.06); strich(c, 0.12, INK); strich(c, 0.05, "#fff"); }
  });
}
const stimmung = o => (o.takt ? "takt" : o.mood || (o.effort ? "angry" : ""));
/** Kappe und Welle aus einem Guss: gemeinsamer Rand, gemeinsame Kontur, innen nur Strähnen */
function haar(c, m, f) {
  const b = HAAR[m] && band(...HAAR[m].welle), pf = b ? [KAPPE, b.pfad] : [m === "sad" ? VORHANG : FLAMME], alle = fn => pf.forEach(p => { c.beginPath(); p(c); fn(); });
  return [() => { alle(() => strich(c, WEISS, "#fff")); }, () => {
    alle(() => strich(c, L * 2, INK)); alle(() => { c.fillStyle = lin(c, m === "angry" ? -2.3 : -1.3, 0.6, m === "angry" ? [[0, "#ffffff"], [0.45, f[1]], [1, f[2]]] : [[0, f[1]], [0.55, f[1]], [1, f[2]]]); c.fill(); });
    if (!b) {
      inside(c, pf[0], () => {
        if (m === "sad") { shape(c, c => { c.moveTo(1.7, -0.9); c.bezierCurveTo(0.9, -0.5, 1.2, 0.6, 0.86, 1.4); c.lineTo(1.8, 1.4); c.closePath(); }, f[2], null); c.beginPath(); c.moveTo(-0.1, -0.86); c.bezierCurveTo(0.62, -0.7, 0.66, 0.2, 0.7, 0.98); c.moveTo(-0.3, -0.84); c.bezierCurveTo(-0.9, -0.7, -1.04, 0.0, -1.0, 0.6); strich(c, 0.055, f[2]); c.beginPath(); c.moveTo(-0.1, -1.1); c.quadraticCurveTo(0.6, -1.1, 0.86, -0.6); strich(c, 0.1, f[0]); }
        else { for (const z of [[[-1.62, -1.62], [-0.86, -1.1], [-0.7, -0.4], [-1.0, -0.5]], [[0.06, -2.5], [0.5, -1.2], [0.4, -0.4], [0.02, -0.5]], [[1.46, -1.84], [1.4, -0.4], [0.9, -0.3], [0.94, -0.9]]]) shape(c, c => { c.moveTo(...z[0]); c.lineTo(...z[1]); c.lineTo(...z[2]); c.quadraticCurveTo(...z[3], ...z[0]); c.closePath(); }, f[2], null); }
      }); return;
    }
    inside(c, b.pfad, () => { const a = b.seite(-0.3), e = b.seite(-1.2); c.beginPath(); [...a.map((q, i) => { const u = K.clamp((i - 18) / 34, 0, 1); return [K.mix(e[i][0], q[0], u), K.mix(e[i][1], q[1], u)]; }), ...e.slice().reverse()].forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = f[2]; c.fill(); linie(c, b.seite(0.24), 0.2, 0.92); strich(c, 0.05, f[2]); linie(c, b.seite(0.62), m === "" ? 0.2 : 0.4, m === "" ? 0.29 : 0.56); strich(c, 0.1, f[0]); });
const u = b.seite(-1), N = u.length, von = Math.round(N * (m === "" ? 0.3 : 0.2)), bis = Math.round(N * (m === "" ? 0.52 : 0.36));
    for (let i = von; i < bis; i++) { c.beginPath(); c.moveTo(...u[i]); c.lineTo(...u[i + 1]); strich(c, 0.09 * (0.2 + 0.8 * (i - von) / (bis - von)), INK); }   // wo die Welle vom Kopf abhebt
    inside(c, KAPPE, () => { c.beginPath(); for (const k of [0, 0.2]) { c.moveTo(-0.5 - k * 1.1, -0.6); c.quadraticCurveTo(-0.8 - k * 0.5, -0.4, -0.86 - k * 0.4, 0.2); } strich(c, 0.05, f[2]); });
  }];
}
/** Die Strähne wächst ohne Naht aus der Welle, läuft vorn über den Stab, oben herum und dahinter zurück */
const STR = band([[0.7, -0.84], [0.5, -1.14], [0.26, -1.5], [0.0, -1.86], [-0.34, -2.02], [-0.62, -1.84], [-0.58, -1.5], [-0.36, -1.26], [-0.1, -1.24]], [0.24, 0.25, 0.21, 0.17, 0.15, 0.14, 0.12, 0.09, 0.04]);
function straehne(c, f, vorn) {
  const N = STR.seite(1).length, a = vorn ? 0 : Math.round(N * 0.5), e = vorn ? Math.round(N * 0.56) : N, l = STR.seite(1).slice(a, e), q = STR.seite(-1).slice(a, e), stueck = poly([...l, ...q.slice().reverse()]);
  c.beginPath(); (vorn ? stueck : STR.pfad)(c); c.fillStyle = f[1]; if (vorn) c.fill(); else inside(c, stueck, () => { c.beginPath(); STR.pfad(c); c.fill(); });
  inside(c, stueck, () => { linie(c, STR.seite(-0.8), 0.2, 1); strich(c, 0.12, f[2]); linie(c, STR.seite(0.15), 0.12, 0.5); strich(c, 0.045, f[2]); if (vorn) { linie(c, STR.seite(0.5), 0.3, 0.42); strich(c, 0.07, f[0]); } });
  for (const k of [1, -1]) { const p = STR.seite(k), z = Math.round(N * (k > 0 ? 0.1 : 0.16)); for (let i = Math.max(a, z); i < e - 1; i++) { c.beginPath(); c.moveTo(...p[i]); c.lineTo(...p[i + 1]); strich(c, L * Math.min(1, 0.15 + (i - z) / 16), INK); } }   // Kontur läuft am Ansatz spitz aus
}
const RUECK = { "": [0.2, 0.94], happy: [0.16, 0.9], sad: [-0.06, 0.98], angry: [0.0, 0.92] };       // Reihe der kleinen Gesichter: mittig über dem Wort
const stil = {
  back(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), f = SILBER[m], n = HAAR[m]?.nacken;
    if (r < 50 && RUECK[m]) { const [dx, q] = RUECK[m]; c.translate(x + dx * r * dir, y); c.scale(q, q); c.translate(-x, -y); }   // gilt für den ganzen Kopf
    if (n) at(c, x, y, 0, r * dir, () => { for (const teil of [0, 1]) locke(c, n, f, teil); }, r);
  },
  face: { eye: "shades", brow: "none", blush: false, under(c, ch, x, y, r, dir, lw, o, P) { const m = stimmung(o); at(c, x, y, 0, r * dir, () => gesicht(c, m, { ...o, look: !m && r > 120 ? 2.75 : dir > 0 ? P.look : PI - P.look }), r); }, mouth() {} },   // groß: strenger Seitenblick zur Grille
  front(c, ch, x, y, r, dir, lw, o) {
    const m = stimmung(o), t = o.t || 0, f = SILBER[m], w = Math.sin(t * 3) * 0.02, gross = r >= 80;
    at(c, x, y, 0, r * dir, () => {
      const [rand, farbe] = haar(c, m, f), dick = gross ? 1 : 1.5, S = { "": [1.2, -1.02, PI + 0.3, 2.75], happy: [-1.18, -0.72, -0.62 + w, 2.95], sad: [-0.62, -1.02, -0.62, 1.75], takt: [0.42, -1.76, -0.47, 1.95] }[m];
      if (m === "sad" || m === "happy" || (!m && !gross)) stab(c, ...S, 0, 2, dick);                       // steckt dahinter
      if (!m && gross) { c.beginPath(); STR.pfad(c); strich(c, WEISS, "#fff"); stab(c, ...S, 0, 0, dick); }
      rand(); if (m === "sad") brauen(c, m); farbe();
      if (!m && gross) { straehne(c, f, false); stab(c, ...S, 0, 1, dick); straehne(c, f, true); }
      if (m === "takt") { stab(c, ...S); locke(c, [[[0.0, -2.04], [0.2, -1.92], [0.3, -1.7], [0.24, -1.5]], [0.12, 0.1, 0.085, 0.05]], f, 1); }   // die Locke schwingt den Stab
      if (m !== "sad") brauen(c, m);
      kragen(c, m, t);
      if (m === "angry") {                                                              // durchgebissen: zwei Hälften, Splitter fliegen
        const rest = poly([[0, -0.09], [0.1, -0.02], [0.02, 0.09], [1.08, 0.04], [1.08, -0.04]]);
        c.save(); c.beginPath(); c.rect(-4, -4, 8, 8); c.arc(0, 0, 1.06, 0, TAU); c.clip("evenodd"); stab(c, -1.42, 1.04, -0.2, 1.27, 0, 0, 1.7); at(c, 0.5, 0.78, 0.3, 1, () => { c.beginPath(); rest(c); strich(c, 0.26, "#fff"); }); c.restore();
        stab(c, -1.42, 1.04, -0.2, 1.27, 0, 1, 1.7); at(c, 0.5, 0.78, 0.3, 1, () => shape(c, rest, "#fff", INK, 0.08));
        for (const [a, b, q] of [[0.06, 0.99, -0.5], [0.3, 1.03, 0.6]]) at(c, a, b, q, 1, () => shape(c, poly([[-0.09, 0], [0, -0.05], [0.1, 0], [0, 0.05]]), "#ffc93c", INK, 0.045));
      }
      if (gross) grille(c, ...(m === "takt" ? [-1.98, 0.0, 0.52] : [-1.66, 0.17 - Math.abs(w), 0.44]), m, t);   // sitzt auf der Spitze der Nackenlocke
      if (m === "happy") { note(c, 1.12, -1.2 - w * 2, 0.17, 0.12); if (gross) note(c, -1.4, -1.5 + w * 2, 0.13, -0.15, "#c58bff"); }
    }, r);
  },
};

// ---------- Super: Konzertsaal, auf Schlag drei hängt alles gleich hoch in der Luft ----------
const HOCH = 322, BX = 885, GX = 1262, MX = 545, W1 = K.W;
/** Pfeife pustet beim Hüpfen ein Wölkchen mit Note aus */
function wolke(c, x, y) { const p = c => { c.arc(x - 20, y, 15, 0, TAU); c.moveTo(x + 20, y - 8); c.arc(x, y - 8, 20, 0, TAU); c.moveTo(x + 36, y); c.arc(x + 21, y, 15, 0, TAU); }; c.beginPath(); p(c); strich(c, 8, "#3d1d68"); c.fillStyle = "#cdaee6"; c.fill(); c.beginPath(); c.ellipse(x - 4, y + 3, 7, 5, -0.35, 0, TAU); c.fillStyle = "#5a2d8c"; c.fill(); c.beginPath(); c.moveTo(x + 2, y + 2); c.lineTo(x + 2, y - 19); c.lineTo(x + 11, y - 14); strich(c, 4, "#5a2d8c"); }
function saal(c, t) {
  c.fillStyle = lin(c, -280, 330, [[0, "#241150"], [0.55, "#48237f"], [1, "#7d3f9c"]]); c.fillRect(-60, -300, 1900, 634);
  glow(c, M, 240, 760, "220,150,255", 0.6, 0.62);
  // Orgelpfeifen hüpfen mit
  for (let i = 0; i < 17; i++) { const k = Math.abs(i - 8), h = 205 - k * 17 + (k % 2) * 12, x = M + (i - 8) * 52, hops = [1, 4, 12, 15].includes(i), y = hops ? -58 : -14 - ((i * 7) % 5) * 6; if (hops) wolke(c, x, 262 - h + y - 34); shape(c, box(x - 21, 262 - h + y, 42, h + 6, [21, 21, 6, 6]), linX(c, x - 21, x + 21, [[0, "#6c4296"], [0.35, "#b58ccb"], [1, "#6a3f92"]]), "#3d1d68", 4); shape(c, ell(x, 226 + y, 9, 13), "#3d1d68", null); }
  // Ränge: das ganze Publikum springt
  for (const s of [-1, 1]) for (const [y, w] of [[-78, 270], [92, 330], [256, 400]]) {
    const x0 = s < 0 ? -60 : W1 - w, u = w + 60; c.fillStyle = "rgba(38,14,74,.72)"; c.beginPath(); c.roundRect(x0, y - 104, u, 108, 20); c.fill();
    for (let i = 0; i * 52 < u - 30; i++) { const a = x0 + 28 + i * 52, h = 14 + (i * 5 % 3) * 5; c.fillStyle = c.strokeStyle = ["#7d4a9c", "#93578f", "#6a4aa6", "#a3659c"][(i + (y & 3)) % 4]; c.beginPath(); c.arc(a, y - 40 - h, 15, 0, TAU); c.fill(); c.beginPath(); c.arc(a, y + 2 - h, 20, PI, 0); c.lineTo(a + 20, y + 4); c.lineTo(a - 20, y + 4); c.fill(); c.beginPath(); c.moveTo(a - 15, y - 8 - h); c.lineTo(a - 23, y - 58 - h); c.moveTo(a + 15, y - 8 - h); c.lineTo(a + 23, y - 58 - h); c.lineWidth = 8; c.stroke(); }
    shape(c, box(x0 - 10, y - 10, u + 20, 50, 16), lin(c, y - 10, y + 40, [[0, "#74359f"], [1, "#4a1c78"]]), "#32105c", 5); c.fillStyle = "#b487c9"; c.fillRect(x0, y - 6, u, 5);
  }
  for (const [x, z] of [[300, MX], [M, BX], [1480, GX]]) { c.beginPath(); c.moveTo(x - 24, -290); c.lineTo(x + 24, -290); c.lineTo(z + 170, 334); c.lineTo(z - 170, 334); c.closePath(); c.fillStyle = lin(c, -290, 334, [[0, "rgba(255,240,215,.3)"], [1, "rgba(255,240,215,.05)"]]); c.fill(); }
  // Vorhang, die Quasten fliegen hoch
  for (const s of [-1, 1]) at(c, s < 0 ? 0 : W1, 0, 0, -s, () => { const p = c => { c.moveTo(-60, -300); c.lineTo(250, -300); c.quadraticCurveTo(210, -130, 60, -70); c.quadraticCurveTo(48, 120, 78, 332); c.lineTo(-60, 332); c.closePath(); }; shape(c, p, linX(c, -10, 230, [[0, "#6d1fa0"], [1, "#a13bd0"]]), INK, 7); inside(c, p, () => { c.beginPath(); for (const k of [0, 50, 100, 150]) { c.moveTo(40 + k * 1.2, -300); c.quadraticCurveTo(20 + k, -150, 14 + k * 0.32, -70); } strich(c, 9, "rgba(50,8,90,.5)"); c.beginPath(); c.moveTo(20, -50); c.quadraticCurveTo(8, 120, 26, 332); c.moveTo(48, -50); c.quadraticCurveTo(36, 120, 58, 332); strich(c, 7, "rgba(50,8,90,.5)"); });
    c.beginPath(); c.moveTo(66, -72); c.quadraticCurveTo(120, -40, 128, -96); strich(c, 13, INK); strich(c, 6, "#c79ae0"); at(c, 128, -100, 0.2, 1, () => shape(c, c => { c.moveTo(-9, 6); c.lineTo(9, 6); c.lineTo(19, -36); c.lineTo(-19, -36); c.closePath(); }, "#c79ae0", INK, 5)); shape(c, box(-60, -86, 132, 26, 12), "#c79ae0", INK, 6); }, 1);
  shape(c, box(-60, 300, 1900, 52, 0), lin(c, 300, 352, [[0, "#a873c4"], [0.3, "#74419a"], [1, "#452066"]]), INK, 5);
}
/** Fünf Notenlinien steigen von links bis zur Drei an und verklingen dahinter */
const FL = [[-70, 190], [120, 150], [270, 92], [500, -14], [700, -40], [885, -34], [1060, -50], [1240, -110]];
function notenlinien(c) {
  const b = band(FL, FL.map(() => 62), 14);
  for (const k of [-0.9, -0.45, 0, 0.45, 0.9]) { linie(c, b.seite(k)); strich(c, 5, linX(c, 0, 1220, [[0, "rgba(255,244,214,.6)"], [0.75, "rgba(255,244,214,.6)"], [1, "rgba(255,244,214,0)"]])); }
}
const zahl = (c, n, x, y, px, col = "#fff") => { c.font = `${px}px 'Lilita One'`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = px * 0.24; c.strokeStyle = INK; c.strokeText(n, x, y); c.fillStyle = col; c.fillText(n, x, y); };
/** Gezählter Schlag: immer Notenkopf mit Zahl; 1 und 2 abgehakt, 3 leuchtet */
function schlag(c, n, x, y, r) {
  const g = n === 3, h = r * 1.9, teile = [box(x + r * 0.8, y - h, r * 0.24, h, r * 0.1), ell(x, y, r * 1.12, r * 0.9, -0.28)];
  if (g) { glow(c, x, y, r * 3, "255,214,90", 0.95); for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + 0.12; if (Math.sin(a) < -0.7) continue; keil(c, x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.25, a, r * (i % 2 ? 0.32 : 0.52), 11, "#ffd84a"); } }
  for (const [w, f] of [[g ? 30 : 24, "#fff"], [g ? 16 : 12, INK]]) for (const p of teile) { c.beginPath(); p(c); strich(c, w, f); }
  teile.forEach(p => { c.beginPath(); p(c); c.fillStyle = lin(c, y - r, y + r, g ? [[0, "#fff0a0"], [0.5, "#ffc62e"], [1, "#ee9a14"]] : [[0, "#efe6ff"], [1, "#b79af5"]]); c.fill(); });
  zahl(c, n, x - r * 0.04, y + r * 0.48, r * 1.4);
  if (!g) { const a = x + r * 0.98, b = y + r * 0.72, q = r * 0.46; shape(c, ell(a, b, q), "#35c46a", INK, 6); c.beginPath(); c.moveTo(a - q * 0.45, b); c.lineTo(a - q * 0.08, b + q * 0.38); c.lineTo(a + q * 0.5, b - q * 0.36); strich(c, 7, "#fff"); }
}
/** Spitz zulaufender Strich ab x,y in Richtung a */
function keil(c, x, y, a, len, w, col) { at(c, x, y, a, 1, () => { const p = c => { c.moveTo(0, -w / 2); c.quadraticCurveTo(-w * 0.6, 0, 0, w / 2); c.lineTo(len, 0); c.closePath(); }; shape(c, p, null, INK, 8); shape(c, p, col, null); }); }
/** Flugbahn über die Gegnerin ins Netz: läuft spitz zu und geht nahtlos in die Pfeilspitze über */
const BAHN = (() => { const P = [[BX + 62, HOCH - 60], [1070, -110], [1560, -110], [1694, 520]], p = []; for (let i = 0; i <= 14; i++) { const u = i / 14; p.push([0, 1].map(j => (1 - u) ** 3 * P[0][j] + 3 * u * (1 - u) ** 2 * P[1][j] + 3 * u * u * (1 - u) * P[2][j] + u ** 3 * P[3][j])); } return { b: band(p, p.map((_, i) => K.mix(10.5, 4, i / 14)), 8), e: p[14], a: Math.atan2(P[3][1] - P[2][1], P[3][0] - P[2][0]) }; })();
function flug(c) {
  const { b, e, a } = BAHN, spitze = c => { c.save(); c.translate(...e); c.rotate(a); c.moveTo(44, 0); c.lineTo(-10, -27); c.lineTo(-2, 0); c.lineTo(-10, 27); c.closePath(); c.restore(); };
  for (const [w, f] of [[22, "#fff"], [13, INK]]) for (const p of [b.pfad, spitze]) { c.beginPath(); p(c); strich(c, w, f); }
  for (const p of [b.pfad, spitze]) { c.beginPath(); p(c); c.fillStyle = "#ffc62e"; c.fill(); }
}
const superbild = {
  zeit: 1.05, arena: "tisch", chars: ["idee", "nala"],
  lage: () => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1500, y: 500 } }),           // Köpfe und Ball zeichnet der Aufbau groß
  hinten(c, s) {
    saal(c, s.t); c.fillStyle = "rgba(48,14,100,.3)"; c.fillRect(-60, 352, 1900, 420); glow(c, BX, 640, 900, "255,225,255", 0.35, 0.3);
  },
  vorn(c, s) {
    const t = s.t, auf = Math.sin((t - 1.05) * 5) * 8, Y = HOCH + auf;
    // Schallwellen im Boden, nach außen verklingend
    [[190, 0.62, 7], [370, 0.4, 5.5], [560, 0.24, 4.5], [750, 0.12, 4]].forEach(([r, a, w]) => { c.beginPath(); c.ellipse(BX, 628, r, r * 0.13, 0, 0, TAU); strich(c, w, `rgba(255,240,255,${a})`); });
    for (const [x, w] of [[MX, 92], [BX, 52], [GX, 88]]) schatten(c, x, w, 0.45, 628);
    notenlinien(c);
    schlag(c, 1, 262, 92, 44); schlag(c, 2, 470, -22, 52);
    // gleiche Hüpfstriche unter allen dreien
    for (const [x, b, u] of [[MX, 56, 528], [BX, 36, 420], [GX, 56, 518]]) for (const k of [-1, 0, 1]) keil(c, x + k * b, u + (k ? 0 : 12), PI / 2, k ? 44 : 58, 13, "#fff");
    // Flugbahn: über die Gegnerin ins Tor
    flug(c);
    schlag(c, 3, BX, -24, 78);
    // Ball: goldener Notenkopf ohne Hals, genau unter der Drei
    glow(c, BX, Y, 190, "255,214,90", 0.8); shape(c, ell(BX, Y, 88), "#fff", null); shape(c, ell(BX, Y, 78), "#ffc62e", INK, 7); K.drawBall(c, "klassik", BX, Y, 62, 0.5, 1, null, { t });
    // Maestra: die Locke schwingt den Stab zur Drei
    const gx = MX + 44, gy = Y - 183, R = 200;
    for (const [q, a, e, w] of [[R, -1.3, -0.72, 9], [R - 34, -1.14, -0.76, 7]]) { c.beginPath(); c.arc(gx, gy, q, a, e); strich(c, w + 9, INK); strich(c, w, "#fff"); }
    at(c, MX, Y, 0, 1, () => { K.drawHead(c, "idee", 0, 0, 104, { dir: 1, takt: true, look: -0.7, t }); K.drawWornShoe(c, undefined, 16, 160, 46, 1, "#ff6b1a", 0.1, t); });
    const sx = gx + Math.cos(-0.47) * (R + 8), sy = gy + Math.sin(-0.47) * (R + 8);
    glow(c, sx, sy, 60, "255,255,255", 0.9); shape(c, star(sx, sy, 11, 34, 4, 0.3), "#fff", INK, 6); shape(c, star(sx, sy, 11, 34, 4, 0.3), "#fff", null);
    gegner(c, GX, Y, t);
  },
  ganzvorn(c) { inside(c, c => c.rect(1560, -300, 300, 1100), () => flug(c)); },           // das letzte Stück liegt vor dem Netz
};
function gegner(c, x, y, t) {
  at(c, x, y, 0.09, 1, () => {
    K.drawWornShoe(c, undefined, -4, 146, 44, -1, "#22d3ee", -0.5 + Math.sin(t * 9) * 0.2, t); K.drawHead(c, "nala", 0, 0, 104, { dir: -1, look: PI, t });
    shape(c, ell(-15, -14, 62, 34), "#8d5a3b", null); shape(c, ell(-15, 46, 40, 18), "#8d5a3b", null);
    for (const k of [-1, 1]) { shape(c, ell(-15 + k * 32, -6, 28, 35), "#fff", INK, 6.5); shape(c, ell(-15 + k * 32, 12, 10), INK, null); shape(c, ell(-18 + k * 32, 8, 3.5), "#fff", null); }
    c.beginPath(); for (const k of [-1, 1]) { c.moveTo(-15 + k * 32 - 18, -50 + (k > 0 ? -2 : 3)); c.quadraticCurveTo(-15 + k * 32, -62, -15 + k * 32 + 18, -50 + (k > 0 ? 3 : -2)); } strich(c, 9, "#120a07");
    shape(c, ell(-15, 57, 24, 26), "#7a1f2b", INK, 7); shape(c, ell(-15, 72, 14, 8), "#ff7d92", null);
  });
  for (const [a, l] of [[-0.95, 0], [-0.6, 8], [-0.25, 0]]) { c.beginPath(); c.moveTo(x + Math.cos(a) * 168, y + Math.sin(a) * 168); c.lineTo(x + Math.cos(a) * (200 + l), y + Math.sin(a) * (200 + l)); strich(c, 17, INK); strich(c, 8, "#fff"); }
}
export default { name: "Maestra Da Capo", satz: "Hebt sie den Taktstock, hüpft sogar der Gegner.", char: { skin: HAUT, hair: "#ccd3ea", acc: "#a35cff" }, stil, superName: "Dreivierteltakt", superSatz: "Drei Schläge lang springen beide Köpfe und der Ball im Takt. Wer mitzählt, köpft auf drei.", superFarbe: "#ffc62e", superbild };
