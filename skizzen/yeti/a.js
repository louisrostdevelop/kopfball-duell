// Yeti, Fassung A: Zottelball mit zwei Hörnern, auf einem davon steckt eine viel zu kleine Bommelmütze.
// Der Kopf wird in Einheiten des Kopfradius gezeichnet (r = 1, Blick nach rechts) und für dir = -1 gespiegelt.
import { INK, TAU } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const FELL = "#f4fbff", FELL_S = "#b5dcf6", HAUT = "#4aa3f2", HAUT_H = "#86cbff", HAUT_S = "#2b74cf", HORN = "#ffd98c", HORN_S = "#e59a3f",
  WOLLE = "#ff5530", WOLLE_S = "#cf2f1c", BOMMEL = "#ffd02e", ROT = "#8a1f3a", KAROTTE = "#ff8a1f", SCHNEE_S = "#c3e2f7", HOLZ = "#7a4a26";
const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), weich = k => { k = klemm(k); return k * k * (3 - 2 * k); };
const zufall = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const linie = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };

// ---------- Kopf ----------
const TAL = [0.2, 0.72, 1.26, 1.8, 2.32, 2.82];           // Winkel der Täler zwischen den Zotteln, von oben nach unten
/** Umriss des Fells. lang: Länge der Zotteln, fall: wie weit sie nach unten hängen, weh: seitliches Wehen */
function fell(t, lang, fall, weh, zappel) {
  const p = new Path2D(), pt = (s, a, q, dx = 0) => [Math.sin(a) * q * s + dx, -Math.cos(a) * q], T = 1.0;
  const zottel = (s, i, vor) => {                              // eine Zottel zwischen Tal i und i + 1 (vor: von oben nach unten gezeichnet)
    const a = TAL[i], b = TAL[i + 1], m = a + (b - a) * (0.62 + fall), w = Math.sin(t * zappel + i * 1.3 + (s > 0 ? 0 : 2)) * 0.022 + weh * (0.4 + i * 0.1);
    const [tx, ty] = pt(s, m + 0.05, T + lang * [0.85, 1.1, 1.1, 0.95, 0.65][i], w), o = pt(s, a + (b - a) * 0.36, T + lang * 0.72, w * 0.5), u = pt(s, b - (b - a) * 0.12, T + lang * 0.34, w * 0.5);
    if (vor) { p.quadraticCurveTo(...o, tx, ty); p.quadraticCurveTo(...u, ...pt(s, b, T)); } else { p.quadraticCurveTo(...u, tx, ty); p.quadraticCurveTo(...o, ...pt(s, a, T)); }
  };
  p.moveTo(...pt(1, TAL[0], T)); for (let i = 0; i < 5; i++) zottel(1, i, true);
  p.quadraticCurveTo(0.14, 1.06, weh * 0.8, T + lang * 0.5); p.quadraticCurveTo(-0.14, 1.06, ...pt(-1, TAL[5], T));
  for (let i = 4; i >= 0; i--) zottel(-1, i, false);
  // Schopf in der Mitte
  p.quadraticCurveTo(-0.2, -1.12, 0.1 + weh * 0.6, -T - lang * 0.95); p.quadraticCurveTo(0.24, -1.1, ...pt(1, TAL[0], T)); p.closePath();
  return p;
}
function horn(s, heb) {
  const p = new Path2D(); p.moveTo(s * 0.36, -0.72); p.quadraticCurveTo(s * 0.46, -1.06, s * 0.86, -1.42 - heb); p.quadraticCurveTo(s * 1.14, -1.04, s * 0.86, -0.42); p.closePath(); return p;
}
function muetze(c, lw, kipp, rand) {                          // Bommelmütze auf dem hinteren Horn, Ursprung am Bund
  c.save(); c.translate(-0.72, -0.98); c.rotate(-0.44); c.scale(0.94, 0.9);
  const zipfel = () => { c.beginPath(); c.moveTo(-0.29, 0.02); c.quadraticCurveTo(-0.3, -0.4, kipp * 0.5, -0.56); c.quadraticCurveTo(0.3, -0.4, 0.29, 0.02); c.closePath(); };
  const bund = () => { c.beginPath(); c.roundRect(-0.36, -0.09, 0.72, 0.2, 0.09); };
  const bx = kipp * 0.9, by = -0.62, bommel = () => {
    c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, q = i % 2 ? 0.2 : 0.245; c.lineTo(bx + Math.cos(a) * q, by + Math.sin(a) * q); } c.closePath();
  };
  if (rand) { for (const f of [zipfel, bund, bommel]) { f(); linie(c, lw * 3.8, "#fff"); } c.restore(); return; }
  zipfel(); c.fillStyle = WOLLE; c.fill(); c.save(); c.clip();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-0.4, -0.2); c.quadraticCurveTo(0, -0.12, 0.4, -0.2); c.lineTo(0.4, -0.34); c.quadraticCurveTo(0, -0.26, -0.4, -0.34); c.fill();
  c.fillStyle = "rgba(120,10,30,.28)"; c.fillRect(0.1, -0.7, 0.4, 0.9); c.restore(); zipfel(); linie(c, lw);
  bund(); c.fillStyle = WOLLE_S; c.fill(); c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 0.12, -0.04); c.lineTo(i * 0.12, 0.06); } linie(c, lw * 0.45, "#ff8a6a"); bund(); linie(c, lw);
  bommel(); c.fillStyle = BOMMEL; c.fill(); linie(c, lw * 0.9); oval(c, bx - 0.06, by - 0.08, 0.075, 0.05, -0.5); c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
  c.restore();
}
const gesichtsform = c => { c.beginPath(); c.moveTo(0.14, -0.5); c.bezierCurveTo(0.44, -0.76, 0.96, -0.5, 0.88, 0); c.bezierCurveTo(0.86, 0.16, 0.86, 0.26, 0.8, 0.38); c.bezierCurveTo(0.62, 0.88, -0.34, 0.88, -0.52, 0.38); c.bezierCurveTo(-0.58, 0.26, -0.58, 0.16, -0.6, 0); c.bezierCurveTo(-0.68, -0.5, -0.16, -0.76, 0.14, -0.5); c.closePath(); };

function mund(c, m, lw, t) {
  const x = 0.14, y = 0.42, zahn = (zx, zy, h) => { c.beginPath(); c.moveTo(zx - 0.075, zy); c.quadraticCurveTo(zx - 0.03, zy - h * 1.15, zx, zy - h); c.quadraticCurveTo(zx + 0.04, zy - h * 1.15, zx + 0.075, zy); c.closePath(); c.fillStyle = "#fff"; c.fill(); linie(c, lw * 0.5); };
  if (m === "happy") {
    const form = () => { c.beginPath(); c.moveTo(x - 0.36, y - 0.1); c.quadraticCurveTo(x, y - 0.02, x + 0.36, y - 0.1); c.bezierCurveTo(x + 0.34, y + 0.4, x - 0.34, y + 0.4, x - 0.36, y - 0.1); c.closePath(); };
    form(); c.fillStyle = ROT; c.fill(); c.save(); c.clip(); oval(c, x + 0.02, y + 0.27, 0.2, 0.13); c.fillStyle = "#ff7d92"; c.fill(); c.restore();
    zahn(x - 0.17, y + 0.14, 0.15); zahn(x + 0.17, y + 0.14, 0.15); form(); linie(c, lw * 0.9);
  } else if (m === "sad") {                                     // bebende Unterlippe
    const b = Math.sin(t * 9) * 0.012; c.beginPath(); c.moveTo(x - 0.2, y + 0.16 + b); c.quadraticCurveTo(x, y - 0.08 + b, x + 0.2, y + 0.16 - b); linie(c, lw);
    c.beginPath(); c.moveTo(x - 0.08, y + 0.2); c.quadraticCurveTo(x, y + 0.17, x + 0.08, y + 0.2); linie(c, lw * 0.6, HAUT_S);
  } else if (m === "angry") {                                   // zusammengebissen, große Hauer
    c.beginPath(); c.moveTo(x - 0.33, y + 0.14); c.quadraticCurveTo(x, y - 0.06, x + 0.33, y + 0.14); c.quadraticCurveTo(x, y + 0.24, x - 0.33, y + 0.14); c.closePath(); c.fillStyle = ROT; c.fill(); linie(c, lw * 0.9);
    zahn(x - 0.2, y + 0.15, 0.24); zahn(x + 0.2, y + 0.15, 0.24);
  } else {
    zahn(x - 0.13, y + 0.06, 0.13); zahn(x + 0.17, y + 0.05, 0.13);
    c.beginPath(); c.moveTo(x - 0.27, y - 0.02); c.quadraticCurveTo(x, y + 0.15, x + 0.3, y - 0.05); linie(c, lw);
  }
}
function gesicht(c, o, lw, m) {
  const x = 0.14, ey = -0.03, es = 0.275, d = o.dir || 1, L = o.look ?? (d > 0 ? 0 : Math.PI), lx = Math.cos(L) * d, ly = Math.sin(L);
  gesichtsform(c); const g = c.createRadialGradient(-0.15 * d, -0.3, 0.05, 0.14, 0.1, 0.85); g.addColorStop(0, HAUT_H); g.addColorStop(0.55, HAUT); g.addColorStop(1, HAUT_S); c.fillStyle = g; c.fill(); linie(c, lw);
  c.fillStyle = m === "angry" ? "rgba(255,70,90,.55)" : "rgba(255,110,170,.5)"; for (const s of [-1, 1]) { oval(c, x + s * 0.45, 0.28, 0.12, 0.09); c.fill(); }
  for (const s of [-1, 1]) {
    const ex = x + s * 0.29;
    if (m === "happy") { c.beginPath(); c.arc(ex, ey + 0.09, es * 0.78, Math.PI * 1.08, Math.PI * 1.92); linie(c, lw * 1.25); continue; }
    if (o.blink) { c.beginPath(); c.moveTo(ex - 0.17, ey); c.quadraticCurveTo(ex, ey + 0.08, ex + 0.17, ey); linie(c, lw * 1.1); continue; }
    const aug = () => oval(c, ex, ey, es * 0.86, es);
    aug(); c.fillStyle = "#fff"; c.fill(); c.save(); aug(); c.clip();
    const px = ex + lx * es * 0.3, py = ey + ly * es * 0.36 + (m === "sad" ? 0.03 : 0), q = es * (m === "angry" ? 0.42 : m === "sad" ? 0.62 : 0.54);
    kreis(c, px, py, q); c.fillStyle = INK; c.fill(); kreis(c, px - 0.045 * d, py - 0.06, es * 0.19); c.fillStyle = "#fff"; c.fill(); if (m === "sad") { kreis(c, px + 0.05 * d, py + 0.06, es * 0.12); c.fill(); }
    c.restore(); aug(); linie(c, lw * 0.75);
  }
  // Stupsnase
  oval(c, x + 0.02, 0.2, 0.12, 0.085); c.fillStyle = "#1c3f94"; c.fill(); linie(c, lw * 0.55); oval(c, x + 0.02 - 0.035 * d, 0.17, 0.035, 0.02); c.fillStyle = "rgba(255,255,255,.75)"; c.fill();
  mund(c, m, lw, o.t || 0);
  // Zottelbrauen: tragen die Stimmung
  const neig = m === "angry" ? -0.5 : m === "sad" ? 0.42 : m === "happy" ? 0.12 : 0.14, hoch = m === "angry" ? 0.1 : m === "happy" ? -0.05 : m === "sad" ? -0.02 : -0.03;
  for (const s of [-1, 1]) {
    c.save(); c.translate(x + s * 0.32, -0.36 + hoch); c.scale(s, 1); c.rotate(neig);
    c.beginPath(); c.moveTo(-0.24, 0.03); c.quadraticCurveTo(-0.22, -0.13, 0.02, -0.12); c.quadraticCurveTo(0.24, -0.11, 0.33, 0.06); c.quadraticCurveTo(0.22, 0.02, 0.18, 0.05); c.quadraticCurveTo(0.12, 0.1, 0.03, 0.05); c.quadraticCurveTo(-0.06, 0.13, -0.24, 0.03); c.closePath();
    c.fillStyle = "#fff"; c.fill(); linie(c, lw * 0.7); c.restore();
  }
}
function zeichneYeti(c, x, y, r, o = {}) {
  const d = o.dir || 1, t = o.t || 0, m = o.mood || (o.effort ? "angry" : ""), lw = Math.max(2, r * 0.085) / r, puff = o.puff || 0;
  const S = { "": [0.26, 0, 0, 2.2], happy: [0.3, -0.12, 0, 6], sad: [0.2, 0.3, 0, 1.4], angry: [0.38, -0.22, 0, 9] }[m];
  const weh = (o.weh || 0) + Math.sin(t * 1.7) * 0.012, F = fell(t, S[0] + puff, S[1], weh, S[3]), heb = m === "sad" ? -0.1 : m === "happy" ? 0.05 : 0;
  const kipp = (m === "sad" ? -0.32 : 0) + Math.sin(t * (m === "happy" ? 6 : m === "angry" ? 9 : 2.6)) * (m === "happy" ? 0.12 : 0.05) - (o.weh || 0) * -1.2;
  c.save(); c.translate(x, y); c.scale(r * d, r); c.lineJoin = c.lineCap = "round";
  const Hv = horn(1, heb), Hh = horn(-1, heb - 0.12);
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.8; c.stroke(Hv); c.stroke(Hh); c.stroke(F); muetze(c, lw, kipp, true);
  for (const H of [Hh, Hv]) { c.fillStyle = HORN; c.fill(H); }
  c.save(); c.clip(Hv); c.fillStyle = HORN_S; c.beginPath(); c.moveTo(0.78, -1.7); c.quadraticCurveTo(0.9, -1.1, 0.66, -0.5); c.lineTo(1.3, -0.4); c.lineTo(1.2, -1.7); c.fill();
  c.beginPath(); c.moveTo(0.4, -1.2); c.quadraticCurveTo(0.7, -1.06, 1.1, -1.18); c.moveTo(0.5, -1.36); c.quadraticCurveTo(0.76, -1.26, 1.1, -1.36); linie(c, lw * 0.6, "#a8622a"); c.restore();
  c.lineWidth = lw; c.strokeStyle = INK; c.stroke(Hh); c.stroke(Hv); muetze(c, lw, kipp, false);
  c.fillStyle = FELL; c.fill(F); c.save(); c.clip(F);          // Schatten im Fell: Sichel gegenüber dem Licht, darin Strähnen
  c.fillStyle = FELL_S; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.arc(-0.12 * d, -0.13, 1.06, 0, TAU, true); c.fill();
  c.beginPath(); for (const [a, q] of [[1.3, 0.92], [1.85, 0.9], [2.35, 0.92], [-1.2, 0.86], [-1.75, 0.86], [-2.3, 0.9]]) { const sx = Math.sin(a), sy = -Math.cos(a); c.moveTo(sx * q, sy * q - 0.07); c.quadraticCurveTo(sx * (q + 0.07), sy * (q + 0.02), sx * (q + 0.03), sy * (q + 0.05) + 0.08); } linie(c, lw * 0.6, "#7fb6de"); c.restore();
  c.lineWidth = lw; c.strokeStyle = INK; c.stroke(F);
  gesicht(c, o, lw * (r < 16 ? 0.62 : r < 26 ? 0.85 : 1), m);                  // klein: dünnere Linien, damit die Augen offen bleiben
  // Stirnzotteln fallen über das Gesicht
  const w = Math.sin(t * 2.2) * 0.015 + weh * 0.4, tief = m === "angry" ? 0.06 : m === "happy" ? -0.05 : 0;
  c.beginPath(); c.moveTo(-0.12, -0.72); c.quadraticCurveTo(-0.06, -0.52, 0.04 + w, -0.47 + tief); c.quadraticCurveTo(0.04, -0.54, 0.07, -0.57); c.quadraticCurveTo(0.1, -0.38, 0.23 + w, -0.31 + tief); c.quadraticCurveTo(0.22, -0.46, 0.25, -0.56); c.quadraticCurveTo(0.3, -0.52, 0.39 + w, -0.5 + tief); c.quadraticCurveTo(0.38, -0.6, 0.44, -0.72);
  c.fillStyle = FELL; c.fill(); linie(c, lw * 0.85);
  if (m === "sad") {                                            // die Träne ist gefroren
    c.beginPath(); c.moveTo(-0.4, 0.25); c.quadraticCurveTo(-0.27, 0.19, -0.13, 0.25); c.quadraticCurveTo(-0.16, 0.5, -0.27, 0.74); c.quadraticCurveTo(-0.38, 0.5, -0.4, 0.25); c.closePath(); c.fillStyle = "#d9f6ff"; c.fill(); linie(c, lw * 0.6);
  }
  if (m === "angry") {                                          // Eisatem aus den Nüstern
    const k = (t * 1.1 + 0.45) % 1; const g = Math.sin(k * Math.PI), P = [[0, 0, 0.15], [0.17, -0.1, 0.12], [0.18, 0.09, 0.1]]; if (g > 0.15) for (const [f, dick] of [["#fff", lw * 1.6], [INK, lw * 0.7], ["#d9f3ff", 0]]) for (const [dx, dy, q] of P) { kreis(c, 0.94 + dx * g + k * 0.12, 0.46 + dy * g, q * g + dick); c.fillStyle = f; c.fill(); }
  }
  c.restore();
}

// ---------- Schnee, Karotte, Schneemann ----------
function karotte(c, L, b, lw) { c.beginPath(); c.moveTo(0, -b); c.quadraticCurveTo(L * 0.7, -b * 0.8, L, 0); c.quadraticCurveTo(L * 0.6, b * 0.9, 0, b); c.quadraticCurveTo(-b * 0.6, 0, 0, -b); c.closePath(); c.fillStyle = KAROTTE; c.fill(); linie(c, lw); c.beginPath(); c.moveTo(L * 0.25, -b * 0.7); c.lineTo(L * 0.3, -b * 0.1); c.moveTo(L * 0.5, b * 0.55); c.lineTo(L * 0.5, 0); linie(c, lw * 0.5, "#b4500c"); }
function zweig(c, L, lw) { const z = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.moveTo(L * 0.6, 0); c.lineTo(L * 0.86, -L * 0.3); c.moveTo(L * 0.7, 0); c.lineTo(L * 0.92, L * 0.24); }; c.lineCap = "round"; z(); linie(c, lw * 2.6); z(); linie(c, lw * 1.1, HOLZ); }
function flocke(c, x, y, s, a = 0) { c.beginPath(); for (let i = 0; i < 3; i++) { const q = a + i * Math.PI / 3; c.moveTo(x - Math.cos(q) * s, y - Math.sin(q) * s); c.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s); } c.lineCap = "round"; linie(c, s * 0.75); linie(c, s * 0.36, "#fff"); }
function klumpen(c, x, y, r, lw = 4) { kreis(c, x, y, r); c.fillStyle = "#fff"; c.fill(); linie(c, lw); c.beginPath(); c.arc(x, y, r * 0.58, 0.2, 1.5); linie(c, r * 0.22, SCHNEE_S); }
function kugel(c, x, y, r, lw) {
  kreis(c, x, y, r); c.fillStyle = SCHNEE_S; c.fill(); c.save(); c.clip(); kreis(c, x - r * 0.16, y - r * 0.18, r * 0.93); c.fillStyle = "#fff"; c.fill(); c.restore(); kreis(c, x, y, r); linie(c, lw);
}
/** Rollender Schneeball: sammelt unterwegs Halme, einen Zweig und die Karotte ein (n: zurückgelegter Weg) */
function schneeball(c, x, y, r, a, n) {
  const dreh = (w, q, fn) => { c.save(); c.translate(x, y); c.rotate(a + w); c.translate(r * q, 0); fn(); c.restore(); };
  kreis(c, x, y, r + 5); linie(c, 7, "#fff");
  if (n > 300) dreh(2.5, 0.86, () => { c.rotate(0.35); zweig(c, 20 + r * 0.42, 4); });
  if (n > 520) dreh(-0.5, 0.86, () => karotte(c, 18 + r * 0.42, 5 + r * 0.11, 4));
  if (n < 90) { drawBall(c, "klassik", x, y, r, a); c.save(); kreis(c, x, y, r); c.clip(); for (let i = 0; i < 4; i++) dreh(i * 1.6, 0.8, () => { kreis(c, 0, 0, r * (0.3 + n / 300)); c.fillStyle = "#fff"; c.fill(); }); c.restore(); kreis(c, x, y, r); linie(c, 4); return; }
  kugel(c, x, y, r, 6); c.save(); kreis(c, x, y, r - 3); c.clip();
  dreh(0, 0, () => {                                           // aufgerollte Lage: die Spirale zeigt das Rollen
    c.beginPath(); for (let i = 0; i <= 40; i++) { const w = i / 40 * TAU * 1.15, q = r * (0.16 + 0.56 * i / 40); c.lineTo(Math.cos(w) * q, Math.sin(w) * q); } linie(c, r * 0.11, "#a9d3ef");
  });
  for (let i = 0; i < 3; i++) dreh(i * 2.1 + 0.9, 0.78, () => { c.beginPath(); c.moveTo(-6, -4); c.quadraticCurveTo(0, -2, 7, -7); c.moveTo(-6, 2); c.quadraticCurveTo(1, 2, 8, 3); linie(c, 4, "#2fa655"); });
  c.restore();
}
/** Preis der Abwehr: Verteidiger steckt im Schneemann, nur die Augen gucken heraus. k 0..1 über die Dauer */
function schneemann(c, x, y, r, k, dir) {
  c.save(); const w = Math.sin(k * 30) * (k > 0.7 ? 0.08 : 0.02); c.translate(x, y + r); c.rotate(w); c.translate(0, -r); c.lineJoin = c.lineCap = "round";
  for (const s of [-1, 1]) { c.save(); c.translate(s * r * 0.95, r * 0.15); c.scale(s, 1); c.rotate(-0.5 + Math.sin(k * 24 + s) * 0.35); zweig(c, r * 0.8, 4); c.restore(); }
  const eimer = () => { c.beginPath(); c.moveTo(-r * 0.62, -r * 0.86); c.lineTo(-r * 0.44, -r * 1.62); c.lineTo(r * 0.44, -r * 1.62); c.lineTo(r * 0.62, -r * 0.86); c.closePath(); }, hut = fn => { c.save(); c.rotate(-dir * 0.2); fn(); c.restore(); };
  hut(() => { eimer(); linie(c, 13, "#fff"); }); kreis(c, 0, 0, r * 1.22); c.fillStyle = "#fff"; c.fill(); kugel(c, 0, 0, r * 1.12, 6);
  hut(() => { eimer(); c.fillStyle = "#8fa0b8"; c.fill(); c.save(); c.clip(); c.fillStyle = "#c9d5e6"; c.fillRect(-r * 0.5, -r * 1.7, r * 0.3, r); c.fillStyle = WOLLE; c.fillRect(-r, -r * 1.12, r * 2, r * 0.16); c.restore(); eimer(); linie(c, 5); });
  for (const s of [-1, 1]) { oval(c, dir * r * 0.12 + s * r * 0.3, -r * 0.2, r * 0.19, r * 0.23); c.fillStyle = "#fff"; c.fill(); linie(c, 4); kreis(c, dir * r * 0.12 + s * r * 0.3 + Math.sin(k * 14) * r * 0.07, -r * 0.18, r * 0.1); c.fillStyle = INK; c.fill(); }
  for (let i = -2; i <= 2; i++) { kreis(c, dir * r * 0.12 + i * r * 0.17, r * (0.62 - i * i * 0.035), r * 0.06); c.fillStyle = INK; c.fill(); }
  c.save(); c.translate(dir * r * 0.14, r * 0.16); c.scale(dir, 1); c.rotate(0.12); karotte(c, r * 0.95, r * 0.17, 4); c.restore(); c.restore();
}

// ---------- Super ----------
// Bahn: 0,12 s auf den Boden, dann rollen mit v = 380 + 620 t; Radius 24 + 66 * min(1, Weg / 1200)
const FALL = 0.12, V0 = 380, AC = 620, ROLL = (-V0 + Math.sqrt(V0 * V0 + 2 * AC * 1200)) / AC, DAUER = FALL + ROLL, X0 = 480, KS = 0.06, KZ = 0.8;
const weg = t => { t = Math.max(0, t - FALL); return V0 * t + AC * t * t / 2; }, radius = n => 24 + 66 * Math.min(1, n / 1200);
function verteidiger(c, x, y, r, bx, by, schreck, schnee) {
  const a = Math.atan2(by - y, bx - x); c.lineJoin = c.lineCap = "round";
  kreis(c, x, y, r + 6); c.fillStyle = "#fff"; c.fill(); kreis(c, x, y, r); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 4, x, y, r); g.addColorStop(0, "#d6dbe6"); g.addColorStop(1, "#8d95a8"); c.fillStyle = g; c.fill(); linie(c, 5);
  for (const s of [-1, 1]) { const ex = x - 8 + s * 15; oval(c, ex, y - 3, 11, schreck ? 15 : 12); c.fillStyle = "#fff"; c.fill(); linie(c, 3); kreis(c, ex + Math.cos(a) * 4, y - 3 + Math.sin(a) * 5, 5.5); c.fillStyle = INK; c.fill(); }
  if (schreck) { oval(c, x - 8, y + 26, 8, 10); c.fillStyle = ROT; c.fill(); linie(c, 4); } else { c.beginPath(); c.moveTo(x - 18, y + 24); c.lineTo(x + 2, y + 24); linie(c, 4.5); }
  if (schnee) { c.beginPath(); c.moveTo(x - 44, y - 26); c.quadraticCurveTo(x - 30, y - 74, x + 4, y - 66); c.quadraticCurveTo(x + 40, y - 62, x + 45, y - 24); c.quadraticCurveTo(x + 32, y - 16, x + 24, y - 30); c.quadraticCurveTo(x + 8, y - 14, x - 6, y - 32); c.quadraticCurveTo(x - 22, y - 14, x - 44, y - 26); c.fillStyle = "#fff"; c.fill(); linie(c, 5); }
}
/** Schneeteppich bis ins Tor; die Kugel rollt ihn auf und lässt eine immer breitere grüne Gasse zurück */
function teppich(c, bx, vor, bis, alpha) {
  const y0 = 646, form = () => {
    c.beginPath(); c.moveTo(X0 - 26, y0); const n = Math.max(1, Math.round((vor - X0) / 74)), q = (vor - X0) / n;
    for (let i = 0; i < n; i++) c.quadraticCurveTo(X0 + (i + 0.5) * q, y0 - 36 - zufall(i) * 9, X0 + (i + 1) * q, y0 - 21);
    c.quadraticCurveTo(vor + 26, y0, vor, y0 + 34); for (let i = n - 1; i >= 0; i--) c.quadraticCurveTo(X0 + (i + 0.5) * q, y0 + 50 + zufall(i + 40) * 9, X0 + i * q, y0 + 34); c.quadraticCurveTo(X0 - 26, y0 + 18, X0 - 26, y0); c.closePath();
  };
  const gasse = neu => { if (neu) c.beginPath(); c.moveTo(X0 + 20, y0); for (let x = X0 + 20; x <= bx; x += 20) c.lineTo(x, y0 - Math.min(17, 4 + (x - X0) * 0.022)); c.lineTo(bx, y0 - 10); c.lineTo(bx, y0 + 14); for (let x = bx; x >= X0 + 20; x -= 20) c.lineTo(x, y0 + Math.min(29, 5 + (x - X0) * 0.036)); c.closePath(); };
  c.save(); c.globalAlpha = alpha; c.lineJoin = "round"; const auf = bx > X0 + 60;
  if (auf) { c.beginPath(); c.rect(0, 560, 1763, 160); gasse(false); c.clip("evenodd"); }
  form(); linie(c, 9); c.fillStyle = "#fff"; c.fill(); c.save(); form(); c.clip(); c.fillStyle = SCHNEE_S; c.fillRect(X0 - 40, y0 + 33, 1400, 40); c.restore();
  if (auf) { gasse(true); linie(c, 5, "#5d9fd0"); }
  c.restore();
}
function superBild(c, k, F) {
  c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); } c.lineJoin = c.lineCap = "round";
  const G = F.G, u = (k - KS) / (KZ - KS), t = klemm(u) * DAUER, n = weg(t), r = radius(n), da = klemm((k - KZ) / 0.16), bx = u < 0 ? 482 : X0 + n, sink = klemm(t / FALL), by = (1 - sink * sink) * (G - 78) + sink * sink * (G - r) , a = n / 34;
  teppich(c, u < 0 ? X0 : bx, X0 + 40 + 1230 * weich(k / 0.1), 0, 1 - klemm((k - 0.9) / 0.4));
  // Schatten des Schützen und Verteidigers
  const vk = klemm((k - 0.46) / 0.4), sprung = Math.sin(vk * Math.PI), vy = G - 54 - 175 * sprung ** 0.62;
  c.fillStyle = "rgba(10,18,48,.28)"; oval(c, 420, G + 4, 50, 9); c.fill(); oval(c, 1350, G + 4, 50 - sprung * 16, 9); c.fill();
  // Schütze: holt Luft, pustet, jubelt
  const pust = k < 0.13; zeichneYeti(c, 420, G - 54 - (k > 0.84 ? Math.abs(Math.sin((k - 0.84) * 24)) * 60 : 0), 54, { dir: 1, look: 0, mood: k > 0.8 ? "happy" : k < 0.5 ? "angry" : "", t: k * 2.15, weh: pust ? -0.06 : 0 });
  if (k < 0.13) for (let i = 0; i < 7; i++) flocke(c, 540 + i * 64 + k * 900, 520 + zufall(i) * 86, 13 + zufall(i + 9) * 8, i + k * 6);
  verteidiger(c, 1350, vy, 54, bx, by, k > 0.4 && k < 0.9, k > 0.7);
  if (k < KZ) {
    // Wirbel hinter der Kugel, wächst mit
    if (n > 40) for (let i = 0; i < 6; i++) { const q = (zufall(i) + k * 5) % 1; c.globalAlpha = 1 - q * 0.75; klumpen(c, bx - r * (0.8 + q * 2.1), G - 8 - Math.sin(q * Math.PI) * r * (0.5 + zufall(i + 5) * 1.1), Math.max(4, r * 0.24 * (1 - q * 0.55)), 4); } c.globalAlpha = 1;
    if (n > 260) for (const [h, L] of [[1.45, 1.1], [0.95, 1.7], [0.45, 1.2]]) { c.beginPath(); c.moveTo(bx - r * 1.25, G - r * h); c.lineTo(bx - r * (1.25 + L * n / 700), G - r * h); linie(c, 12); linie(c, 6, "#fff"); }
    c.fillStyle = "rgba(20,60,120,.35)"; oval(c, bx, G + 3, r * 0.95, 9); c.fill();
    if (n > 0) schneeball(c, bx, by, r, a, n); else drawBall(c, "klassik", bx, by, 24, 0);
  } else {
    // Im Tor zerplatzt die Kugel zu einem Schneehaufen, obenauf liegt der Ball
    const p = weich(da * 1.3), hx = 1688, h = 40 + 70 * p, b = 66 + 22 * p;
    if (da < 0.25) schneeball(c, 1672, G - 90, 90, a, n);
    else {
      const haufen = () => { c.beginPath(); c.moveTo(hx - b, G + 6); c.quadraticCurveTo(hx - b - 6, G - h * 0.45, hx - b * 0.55, G - h * 0.5); c.quadraticCurveTo(hx - b * 0.5, G - h, hx, G - h); c.quadraticCurveTo(hx + b * 0.5, G - h, hx + b * 0.5, G - h * 0.5); c.quadraticCurveTo(hx + b * 0.86, G - h * 0.4, hx + b * 0.76, G + 6); c.closePath(); };
      drawBall(c, "klassik", hx, G - h - 21 - Math.sin(da * Math.PI) * 26, 24, 0.4);
      haufen(); linie(c, 14, "#fff"); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); c.fillStyle = SCHNEE_S; oval(c, hx + 30, G + 12, 70, 34); c.fill(); c.restore(); haufen(); linie(c, 6);
      c.save(); c.translate(hx - 34, G - h * 0.42); c.rotate(-2.6); karotte(c, 42, 11, 4); c.restore(); c.save(); c.translate(hx + 16, G - h * 0.7); c.rotate(-0.7); zweig(c, 44, 4); c.restore();
    }
    if (da > 0.25) for (let i = 0; i < 13; i++) { const w = -Math.PI * (0.08 + 0.98 * i / 12), q = 80 + 170 * da * (0.7 + zufall(i) * 0.6), X = 1690 + Math.cos(w) * q, Y = G - 60 + Math.sin(w) * q + 90 * da * da; if (Y > G || X > 1745) continue; if (i % 3) klumpen(c, X, Y, 8 + zufall(i + 3) * 9, 4); else flocke(c, X, Y, 18, i); }
  }
  c.restore();
}

// ---------- Jubel und Meister ----------
function torreaktion(c, r, k, dir) {
  // Schüttelt sich wie ein nasser Hund den Schnee aus dem Fell und ist danach doppelt so flauschig
  c.save(); c.scale(dir, 1); const sch = klemm(k / 0.55), wild = sch < 1 ? Math.sin(sch * Math.PI) : 0, w = Math.sin(k * 42) * 0.32 * wild, puff = weich((k - 0.52) / 0.16) * 0.2 * (1 + 0.15 * Math.sin(k * 30) * (1 - k));
  const hoch = k > 0.55 ? Math.sin(klemm((k - 0.55) / 0.4) * Math.PI) * r * 0.62 : 0, y = 6 - hoch;
  c.fillStyle = "rgba(10,18,48,.3)"; oval(c, 0, r * 1.28 + 6, r * (0.95 - hoch / r * 0.35), r * 0.13); c.fill();
  if (k < 0.62) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2, q = (zufall(i) * 0.5 + k * 2.2) % 1, R = r * (1.15 + q * 0.75), X = Math.cos(a) * R, Y = y - r * 0.2 + Math.sin(a) * R + q * q * r * 0.4; if (Y > r * 1.25 || Math.abs(X) > r * 1.55) continue; klumpen(c, X, Y, r * (0.2 - q * 0.08), 2.8); }
  c.translate(0, y + r); c.rotate(w); c.scale(1 + wild * 0.05, 1 - wild * 0.05); c.translate(0, -r);
  zeichneYeti(c, 0, 0, r * 0.94, { dir: 1, look: 0, mood: k > 0.5 ? "happy" : "", blink: k <= 0.5, t: k * 2, weh: -Math.sin(k * 42 - 0.8) * 0.14 * wild, puff }); c.restore();
}
function meister(c, r, k, dir) {
  // Baut sich selbst zum Schneemann: Kugel, Kugel, Kopf obendrauf, Zweigarme stemmen den Pokal
  c.save(); c.scale(dir, 1); c.lineJoin = c.lineCap = "round"; const s = r / 34, a1 = weich(k / 0.2), a2 = weich((k - 0.18) / 0.2), ko = klemm((k - 0.38) / 0.24), arm = weich((k - 0.62) / 0.14), po = weich((k - 0.74) / 0.16), wp = Math.sin(k * 26) * 0.03 * klemm((k - 0.62) * 6);
  c.scale(s, s); for (let i = 0; i < 12; i++) flocke(c, -72 + zufall(i) * 144, -112 + ((zufall(i + 20) + k * 0.7) % 1) * 180, 4 + zufall(i + 7) * 3, i + k * 2);
  c.fillStyle = "rgba(10,12,50,.35)"; oval(c, 0, 73, 46, 6); c.fill(); c.translate(0, 72); c.rotate(wp); c.translate(0, -72);
  const ball = (x, y, q, w) => { kreis(c, x, y, q + 3.5); c.fillStyle = "#fff"; c.fill(); kugel(c, x, y, q, 3.2); if (w) { c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); for (let i = 0; i <= 24; i++) { const b = i / 24 * 8, e = q * (0.1 + 0.65 * i / 24); c.lineTo(Math.cos(b) * e, Math.sin(b) * e); } linie(c, 2.6, "#8fc4e8"); c.restore(); } };
  const kopfY = ko < 1 ? 32 + (-47 - 32) * ko - Math.sin(ko * Math.PI) * 20 : -47, druck = k > 0.62 && k < 0.7 ? 2 : 0;
  if (k < 0.38) { // Kopf schiebt
    ball(-60 + 60 * a1 + (1 - a1) * 6, 44, 12 + 16 * a1, a1 < 1 ? a1 * 5 : 0); if (a2 > 0) ball(0, 44 - 38 * a2 - Math.sin(a2 * Math.PI) * 20, 20, a2 < 1 ? a2 * 4 + 0.1 : 0);
    c.restore(); return zeichneNeben(c, r, k, dir, a1, s);
  }
  ball(0, 44, 28, 0); 
  for (const q of [-1, 1]) if (arm > 0) { c.save(); c.translate(q * 16, 2 + druck); c.scale(q, 1); c.rotate(0.6 - 1.25 * arm); zweig(c, 50 * arm, 2.8); c.restore(); }
  if (k > 0.38) ball(0, 6 + druck, 20, 0);
  for (const y of [38, 52]) { kreis(c, 4, y, 2.8); c.fillStyle = INK; c.fill(); }
  if (po > 0) { // Goldmedaille vor dem Bauch
    c.beginPath(); c.moveTo(-14, -14); c.lineTo(3, 12); c.lineTo(18, -14); linie(c, 8.5); linie(c, 4.5, WOLLE); const g = 3 + 9 * po; kreis(c, 3, 16, g); c.fillStyle = BOMMEL; c.fill(); linie(c, 3); kreis(c, 3, 16, g * 0.55); linie(c, 1.8, "#c98a08"); kreis(c, 3 - g * 0.35, 16 - g * 0.4, 1.8); c.fillStyle = "#fff"; c.fill();
  }
  zeichneYeti(c, 0, kopfY + druck, 28, { dir: 1, look: 0, mood: "happy", t: k * 2, puff: ko < 1 ? 0.05 : 0.02 });
  c.restore();
}
function zeichneNeben(c, r, k, dir, a1, s) {
  c.save(); c.scale(dir * s, s); const huepf = Math.abs(Math.sin(k * 16)) * 5; zeichneYeti(c, -42 + (k > 0.2 ? -6 : 0), 38 - huepf, 25, { dir: 1, look: k > 0.2 ? -0.8 : 0, mood: "", t: k * 2 }); c.restore();
}

export default {
  id: "yeti", name: "Zottel", superName: "Schneelawine",
  idee: "Der Yeti friert am Horn: Auf einem Horn steckt eine viel zu kleine Bommelmütze. Sein Ball rollt den Schnee auf und wird mit jedem Meter dicker.",
  regel: "Der Ball fällt in 0,12 s auf den Boden und rollt flach zum Tor: Tempo 380, +620 je Sekunde (bis etwa 1280), Radius 24 bis 90 nach 1200 Weg; Flug über das Feld etwa 1,6 s. Aus der Nähe geschossen bleibt er klein.",
  abwehr: "Jede Berührung stoppt ihn. Früh hinlaufen (Radius unter 46, die ersten 400 Weg): kein Preis. Später: 0,5 bis 1,2 s Schneemann mit Karottennase, je nach Größe; halbes Lauftempo, kein Sprung.",
  kopf: zeichneYeti, super: superBild, torreaktion, meister,
  preis: schneemann,                                           // (c, x, y, r, k, dir): Bild für den Preis der Abwehr
};
