// Rahmen "Bauklotz": bunte Holzklötze und eine Spielzeugeisenbahn. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin, ROT = "#f0443e", GELB = "#ffc928", BLAU = "#2f8bff", GRUEN = "#35bf5c", HOLZ = "#e8b877";
const V = (idee, fn) => ({ idee, draw(c, f, x, y, r, t, lw, L) { c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(c, t ?? 0, lw / r, L, r < 24); c.restore(); } });
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function sticker(c, pfade, lw) { for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) pfade.forEach(p => { p(c); strich(c, lw * w, col); }); }
/** Fläche mit Licht oben links, Schatten unten und Kontur */
function flaeche(c, p, col, y0, y1, lw) { p(c); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, shade(col, 0.3)); g.addColorStop(0.4, col); g.addColorStop(1, shade(col, -0.22)); c.fillStyle = g; c.fill(); strich(c, lw, INK); }
const box = (x, y, w, h, r = 0.03) => c => { c.beginPath(); c.roundRect(x, y, w, h, r); };
/** auf den Kreis stellen: Winkel a, Radius R, außen ist oben, Fahrt im Uhrzeigersinn nach +x */
const auf = (c, a, R, fn) => { c.save(); c.rotate(a + PI / 2); c.translate(0, -R); fn(); c.restore(); };
/** Einprägung auf Klötzen, ohne Buchstaben */
function form(c, art, s, col) {
  c.beginPath(); if (art === 0) for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? s * 0.52 : s * 1.1; c.lineTo(cos(a) * r, sin(a) * r); }
  else if (art === 1) c.arc(0, 0, s * 0.8, 0, TAU); else if (art === 2) { c.moveTo(0, -s * 0.9); c.lineTo(s, s * 0.75); c.lineTo(-s, s * 0.75); }
  else { c.moveTo(0, s); c.bezierCurveTo(-s * 1.7, -s * 0.2, -s * 0.7, -s * 1.3, 0, -s * 0.4); c.bezierCurveTo(s * 0.7, -s * 1.3, s * 1.7, -s * 0.2, 0, s); }
  c.closePath(); c.fillStyle = col; c.fill();
}
function rad(c, x, s, dreh, lw) { circ(c, x, -s, s); c.fillStyle = "#3a2b52"; c.fill(); strich(c, lw * 0.8, INK); circ(c, x, -s, s * 0.52); c.fillStyle = GELB; c.fill(); circ(c, x + cos(dreh) * s * 0.55, -s + sin(dreh) * s * 0.55, s * 0.2); c.fillStyle = "#fff"; c.fill(); }
/** Lok: Länge 0.5, Höhe 0.3, steht bei y = 0 */
const lokTeile = [box(-0.24, -0.27, 0.2, 0.22, 0.03), box(-0.08, -0.19, 0.31, 0.14, 0.055), box(0.1, -0.27, 0.075, 0.1, 0.015), box(-0.275, -0.31, 0.26, 0.055, 0.025)];
function lok(c, dreh, lw, m = 1) {
  lw = Math.min(lw, 0.05); c.save(); c.scale(m, m); lw /= m; const w = 0.055;
  const raeder = k => { k.beginPath(); for (const x of [-0.15, 0.02, 0.16]) { k.moveTo(x + w, -w); k.arc(x, -w, w, 0, TAU); } };
  sticker(c, [...lokTeile, raeder], lw);
  flaeche(c, lokTeile[2], GELB, -0.27, -0.17, lw * 0.7); flaeche(c, lokTeile[1], ROT, -0.19, -0.05, lw * 0.8);
  c.beginPath(); c.moveTo(0.0, -0.155); c.lineTo(0.15, -0.155); strich(c, 0.018, "rgba(255,255,255,.75)");
  flaeche(c, lokTeile[0], BLAU, -0.27, -0.05, lw * 0.8); box(-0.19, -0.225, 0.1, 0.085, 0.02)(c); c.fillStyle = "#d9f4ff"; c.fill(); strich(c, lw * 0.5, INK); flaeche(c, lokTeile[3], GELB, -0.31, -0.25, lw * 0.7);
  circ(c, 0.225, -0.12, 0.03); c.fillStyle = "#fff3b0"; c.fill(); strich(c, lw * 0.6, INK);
  for (const x of [-0.15, 0.02, 0.16]) rad(c, x, w, dreh, lw * 0.8);
  c.restore();
}
/** Wagen mit Ladung; art wählt die Klötze */
function wagen(c, col, art, dreh, lw, m = 1, bob = 0) {
  lw = Math.min(lw, 0.05); c.save(); c.scale(m, m); lw /= m; const w = 0.05, kasten = k => { k.beginPath(); k.moveTo(-0.19, -0.175); k.lineTo(0.19, -0.175); k.lineTo(0.165, -0.055); k.lineTo(-0.165, -0.055); k.closePath(); }, y = -0.155 - bob;
  const last = [
    [[box(-0.11, y - 0.155, 0.22, 0.175, 0.025), ROT]],
    [[k => { k.beginPath(); k.moveTo(-0.17, y); k.lineTo(0, y - 0.175); k.lineTo(0.17, y); k.closePath(); }, GRUEN]],
    [[k => { k.beginPath(); k.arc(0, y - 0.065, 0.1, 0, TAU); }, GELB]],
    [[k => { k.beginPath(); k.arc(0, y, 0.155, PI, 0); k.lineTo(0.07, y); k.arc(0, y, 0.07, 0, PI, true); k.closePath(); }, "#a45cf0"]],
  ][art % 4];
  const raeder = k => { k.beginPath(); for (const x of [-0.1, 0.1]) { k.moveTo(x + w, -w); k.arc(x, -w, w, 0, TAU); } };
  sticker(c, [...last.map(l => l[0]), kasten, raeder], lw); last.forEach(([p, f]) => flaeche(c, p, f, y - 0.18, y, lw * 0.75)); flaeche(c, kasten, col, -0.175, -0.055, lw * 0.8);
  for (const x of [-0.1, 0.1]) rad(c, x, w, dreh, lw * 0.8); c.restore();
}
/** Dampfwölkchen quellen aus dem Schornstein, treiben zurück und werden kleiner */
function dampf(c, a, R, t, lw) { for (let i = 0; i < 3; i++) { const u = ((t * 1.1 + i) % 3) / 3, w = a + 0.155 - u * 0.2, s = 0.042 * Math.min(1, u * 5) * Math.min(1, (1 - u) * 1.8); if (s < 0.008) continue; circ(c, cos(w) * R, sin(w) * R, s); strich(c, lw * 1.3, INK); c.fillStyle = "#fff"; c.fill(); } }
/** Kupplung zwischen Lok und Wagen */
function kupplung(c, a0, a1, R, lw) { c.beginPath(); c.arc(0, 0, R, a0, a1); strich(c, Math.min(lw, 0.05) * 1.6, INK); }
const abstand = (a, b) => Math.abs(((a - b) % TAU + TAU + PI) % TAU - PI);

const A = V("Runder Ring aus Bogenklötzen; jeder Klotz federt, wenn die Bahn darüberrollt", (c, t, lw, L, klein) => {
  if (L !== "back") return;
  const n = 10, om = 0.75, zug = -1.0 + t * om, cols = [ROT, HOLZ, BLAU, GELB, GRUEN], R1 = 1.16;
  circ(c, 0, 0, R1); strich(c, lw * 3.8, "#fff"); circ(c, 0, 0, R1 - 0.02); c.fillStyle = INK; c.fill(); circ(c, 0, 0, R1); strich(c, lw * 1.8, INK);
  for (let k = 0; k < n; k++) {
    const a = k * TAU / n - PI / 2, d = abstand(a, zug - 0.2), druck = Math.max(0, 1 - d / 0.62), r1 = R1 - 0.035 * druck, r0 = 0.99, h = TAU / n / 2 - 0.004, col = cols[k % 5];
    const p = q => { q.beginPath(); q.arc(0, 0, r1, a - h, a + h); q.arc(0, 0, r0, a + h, a - h, true); q.closePath(); };
    p(c); c.fillStyle = col; c.fill(); c.save(); p(c); c.clip();
    c.beginPath(); c.arc(0, 0, r1 - 0.025, 0, TAU); strich(c, 0.05, shade(col, 0.42)); circ(c, 0, 0, r0 + 0.02); strich(c, 0.05, shade(col, -0.25));
    if (col === HOLZ && !klein) for (const [r, o] of [[1.07, -0.06], [1.115, 0.05]]) { c.beginPath(); c.arc(0, 0, r, a - h * 0.7 + o, a + h * 0.65 + o); strich(c, 0.016, "#b98146"); }
    c.restore(); p(c); strich(c, lw * 0.9, INK);
    if (!klein) { c.save(); c.translate(cos(a) * 1.075, sin(a) * 1.075); c.rotate(a + PI / 2); if (col !== HOLZ) form(c, k % 4, 0.055, col === GELB ? "#e0761a" : "#fff"); c.restore(); }
  }
  const m = klein ? 1.15 : 1.02;
  kupplung(c, zug - 0.83, zug, R1 + 0.12, lw); auf(c, zug - 0.83, R1, () => wagen(c, BLAU, 2, t * 9, lw, m)); auf(c, zug - 0.42, R1, () => wagen(c, GELB, 0, t * 9, lw, m)); if (!klein) dampf(c, zug, 1.49, t, lw); auf(c, zug, R1, () => lok(c, t * 9, lw, m));
});

const B = V("Klötzchenburg: zwei Türme und ein Tor sind Tunnel, die Holzbahn fährt hindurch", (c, t, lw, L, klein) => {
  const om = 0.8, zug = -1.25 + t * om, R = 1.13;
  if (L === "back") {
    circ(c, 0, 0, 1.075); strich(c, 0.15 + lw * 3.6, "#fff"); strich(c, 0.15 + lw * 1.7, INK); strich(c, 0.15, HOLZ);
    circ(c, 0, 0, 1.075); strich(c, 0.05, "#c98f4e"); c.beginPath(); c.arc(0, 0, 1.135, PI * 1.05, PI * 1.7); strich(c, 0.018, "#ffe3b3");
    if (!klein) for (let k = 0; k < 14; k++) { const a = k * TAU / 14 + 0.1; c.beginPath(); c.moveTo(cos(a), sin(a)); c.lineTo(cos(a) * 1.15, sin(a) * 1.15); strich(c, lw * 0.55, "#7a4d20"); }
    const m = klein ? 1.2 : 1.08;
    kupplung(c, zug - 0.86, zug, R + 0.12, lw); auf(c, zug - 0.86, R, () => wagen(c, GRUEN, 3, t * 9, lw, m)); auf(c, zug - 0.44, R, () => wagen(c, GELB, 0, t * 9, lw, m)); if (!klein) dampf(c, zug, 1.49, t, lw); auf(c, zug, R, () => lok(c, t * 9, lw, m)); return;
  }
  for (const d of [-1, 1]) {
    const da = Math.max(0, 1 - abstand(d < 0 ? PI : 0, zug - 0.3) / 0.7), wackel = da * sin(t * 16) * 0.012, X = d * 1.21;
    c.save(); c.translate(X + wackel, -0.08);
    const teile = [[box(-0.2, 0.3, 0.4, 0.27), d < 0 ? BLAU : ROT, 0.3, 0.57], [box(-0.17, 0.03, 0.34, 0.27), d < 0 ? GELB : GRUEN, 0.03, 0.3], [box(-0.2, -0.13, 0.4, 0.16), HOLZ, -0.13, 0.03], [k => { k.beginPath(); k.moveTo(-0.22, -0.13); k.lineTo(0, -0.47 - 0.02 * da); k.lineTo(0.22, -0.13); k.closePath(); }, d < 0 ? ROT : BLAU, -0.45, -0.13]];
    // Fähnchen
    const fx = k => { k.beginPath(); k.moveTo(0, -0.46); k.lineTo(0, -0.7); }, fw = sin(t * (3 + da * 5) + d) * 0.02, fahne = k => { k.beginPath(); k.moveTo(0, -0.7); k.quadraticCurveTo(-d * 0.08, -0.7 + fw, -d * 0.19, -0.63 + fw); k.lineTo(0, -0.57); k.closePath(); };
    sticker(c, [fx, fahne, ...teile.map(q => q[0])], lw); fx(c); strich(c, lw * 1.3, INK); fahne(c); c.fillStyle = d < 0 ? GELB : GRUEN; c.fill(); strich(c, lw * 0.7, INK);
    teile.forEach(([p, col, y0, y1]) => flaeche(c, p, col, y0, y1, lw * 0.9));
    if (!klein) { c.save(); c.translate(0, 0.44); form(c, d < 0 ? 0 : 3, 0.085, "#fff"); c.translate(0, -0.27); form(c, 1, 0.09, INK); c.restore(); c.beginPath(); c.moveTo(-0.14, -0.045); c.quadraticCurveTo(0, -0.075, 0.13, -0.04); strich(c, 0.018, "#b98146"); }
    c.restore();
  }
  // Tor unten: Bogenklotz auf zwei Pfeilern
  const da = Math.max(0, 1 - abstand(PI / 2, zug - 0.3) / 0.6), hoch = da * Math.abs(sin(t * 9)) * 0.02;
  const pf = d => box(d * 0.29 - 0.09, 1.13, 0.18, 0.3), bogen = k => { k.beginPath(); k.moveTo(-0.4, 1.16 - hoch); k.lineTo(-0.4, 1.06 - hoch); k.quadraticCurveTo(0, 0.88 - hoch, 0.4, 1.06 - hoch); k.lineTo(0.4, 1.16 - hoch); k.closePath(); };
  sticker(c, [pf(-1), pf(1), bogen], lw); flaeche(c, pf(-1), GRUEN, 1.13, 1.43, lw * 0.9); flaeche(c, pf(1), GELB, 1.13, 1.43, lw * 0.9); flaeche(c, bogen, "#a45cf0", 0.95, 1.18, lw * 0.9);
});

const C = V("Der Zug ist der Ring: eine lange Bahn mit Klötzen beladen jagt ihren eigenen letzten Wagen", (c, t, lw, L, klein) => {
  if (L !== "back") return;
  const n = klein ? 7 : 9, om = 0.3, zug = -1.35 + t * om, m = klein ? 1.4 : 1.2, R = 1.06, cols = [BLAU, ROT, GELB, GRUEN];
  circ(c, 0, 0, 1.035); strich(c, 0.08 + lw * 3.6, "#fff"); strich(c, 0.08 + lw * 1.7, INK); strich(c, 0.08, HOLZ);
  if (!klein) for (let k = 0; k < 28; k++) { const a = k * TAU / 28; c.beginPath(); c.moveTo(cos(a) * 1.0, sin(a) * 1.0); c.lineTo(cos(a) * 1.07, sin(a) * 1.07); strich(c, 0.022, "#9a6430"); }
  kupplung(c, zug - TAU + TAU / n, zug, R + 0.13, lw);
  for (let k = n - 1; k > 0; k--) auf(c, zug - k * TAU / n, R, () => wagen(c, cols[(k + 1) % 4], k * 3, t * 5, lw, m, Math.max(0, sin(t * 5 - k * 0.9)) * 0.018));
  if (!klein) dampf(c, zug, 1.49, t, lw); auf(c, zug, R, () => lok(c, t * 5, lw, m * 0.98));
});
export const varianten = [A, B, C];
