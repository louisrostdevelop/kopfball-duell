// Drei Mäuse im Mantel (Siegerfassung): Schlapphut mit Bissstelle, Pappgesicht mit falschem Bart, Käsefliege, Trenchkragen.
// Drei Fassungen nach Größe: groß mit allen Kleinteilen, mittel aufgeräumt, winzig nur Hut, zwei Ohren und Maske.
// Super: im Käseladen des Katers. Der Mantel platzt, drei Mäuse spielen auf einmal, jede schießt nur schwach.
// Die Lampe ist das Licht der Szene: Schlagschatten fallen von ihr weg, Kantenlicht zeigt zu ihr hin, und wenn sie schwingt, wandert alles mit.
import { ARENAS } from "/js/content/config.js";
import { TEILE } from "/js/ui/render/render.js";
import * as K from "../kit.js";
const { INK, TAU, at, ell, inside, lin, linX, shape, strich, mix, smooth, clamp } = K;
const L = 0.08;                                                                        // Kontur (Kopfradius = 1)
const FELL = [["#d3d9ea", "#a5afca", "#7a85a8"], ["#eee6e4", "#cdbfc3", "#9d8c98"], ["#b3b2cb", "#8482a6", "#5d5a82"]];   // drei Mäuse, drei Grautöne
const ROSA = "#ffa3b8", BEIGE = ["#f7dfac", "#e2bb7c", "#b98a52"], FILZ = ["#9aa3bb", "#6f7894", "#4a5170"], BART = "#5a2d1c", KAESE = "#ffd23f";

// Zwischenflächen werden wiederverwendet, damit nicht jedes Bild neue Leinwände anlegt
const FLAECHEN = []; let naechste = 0;
function flaeche(n) {
  const i = naechste++ % 12, q = FLAECHEN[i] || (FLAECHEN[i] = document.createElement("canvas")); if (q.width !== n) q.width = q.height = n;
  const x = q.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, n, n); x.lineJoin = x.lineCap = "round"; return [q, x];
}
/** Alles, was fn malt, wird zu einem Aufkleber: weißer Rand (w), Kantenlicht zur Lampe hin, Kernschatten auf der Rückseite.
 *  B halbe Zeichenfläche; licht = Richtung zur Lampe in der Welt; warm Farbe des Kantenlichts */
function sticker(c, w, B, fn, licht = [-0.6, -0.8], warm = "255,226,150", stark = 1, fein = false) {
  // in Bildschirmrichtung malen: so bleiben Kanten auch gedreht scharf, und das Licht kommt immer von der Lampe
  const m = c.getTransform(), g = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)), kl0 = Math.min(1, 1600 / (2 * B * g)), s = g * kl0, n = Math.max(16, Math.ceil(2 * B * s / 16) * 16), o = n / 2, fx = kl0 < 1 ? 0 : m.e - Math.floor(m.e), fy = kl0 < 1 ? 0 : m.f - Math.floor(m.f);
  const v = n > 420 && !fein ? 0.5 : 1, nk = n * v, [a, x] = flaeche(n); x.setTransform(m.a * kl0, m.b * kl0, m.c * kl0, m.d * kl0, o + fx, o + fy); fn(x);
  const q = Math.hypot(...licht) || 1, lx = licht[0] / q, ly = licht[1] / q, h = n / kl0, hx = m.e - fx - h / 2, hy = m.f - fy - h / 2;
  if (n > 60 && stark) {
    x.setTransform(1, 0, 0, 1, 0, 0);
    const [kl, kz] = flaeche(nk); kz.drawImage(a, 0, 0, nk, nk);
    const saum = (dx, dy, col, art, alpha) => { const [e, y] = flaeche(nk); y.drawImage(kl, 0, 0); y.globalCompositeOperation = "destination-out"; y.drawImage(kl, dx * s * v, dy * s * v); y.globalCompositeOperation = "source-in"; y.fillStyle = col; y.fillRect(0, 0, nk, nk); x.globalCompositeOperation = art; x.globalAlpha = alpha; x.drawImage(e, 0, 0, n, n); };
    saum(lx * 0.42, ly * 0.42, "#5c2a63", "multiply", 0.3 * stark); saum(lx * 0.2, ly * 0.2, "#5c2a63", "multiply", 0.26 * stark);
    saum(-lx * 0.2, -ly * 0.2, `rgb(${warm})`, "overlay", 0.85 * stark); saum(-lx * 0.125, -ly * 0.125, `rgb(${warm})`, "overlay", 0.9 * stark);
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (w) {
    const [b, z] = flaeche(n); for (let i = 0; i < 14; i++) z.drawImage(a, Math.cos(i / 14 * TAU) * w * s, Math.sin(i / 14 * TAU) * w * s);
    z.globalCompositeOperation = "source-in"; z.fillStyle = "#fff"; z.fillRect(0, 0, n, n);
    c.drawImage(b, hx, hy, h, h);
  }
  c.drawImage(a, hx, hy, h, h); c.restore();
}

// ---------- Maus (Radius 1, l = Kontur) ----------
/** q: f Fell 0..2, m Stimmung, blick [x,y], l Kontur, ohr Neigung, nurOhr / ohneOhr, hut Ringelhose, offen */
function maus(c, q = {}) {
  const { m = "", blick = [0.4, 0], l = 0.17, ohr = 0, t = 0 } = q, f = FELL[q.f || 0], z = Math.sin(t * 5 + (q.f || 0) * 2) * 0.04;
  if (!q.ohneOhr) for (const s of [-1, 1]) at(c, s * 0.66, -0.5, s * (0.32 + ohr + z), 1, () => { shape(c, ell(0, -0.52, 0.62, 0.66), f[1], INK, l); shape(c, ell(s * 0.03, -0.46, 0.4, 0.44), ROSA, null); shape(c, ell(s * 0.03, -0.3, 0.29, 0.28), "#ff8aa6", null); shape(c, ell(-s * 0.16, -0.72, 0.1, 0.05, -s * 0.5), "rgba(255,255,255,.55)", null); });
  if (q.nurOhr) return;
  const p = c => { c.moveTo(0, -0.92); c.bezierCurveTo(0.62, -0.92, 1.0, -0.5, 1.0, 0); c.bezierCurveTo(1.0, 0.56, 0.52, 0.92, 0, 0.92); c.bezierCurveTo(-0.52, 0.92, -1.0, 0.56, -1.0, 0); c.bezierCurveTo(-1.0, -0.5, -0.62, -0.92, 0, -0.92); c.closePath(); };
  shape(c, p, lin(c, -0.9, 0.9, [[0, f[0]], [0.55, f[1]], [1, f[2]]]), null);
  inside(c, p, () => { shape(c, ell(0, 0.62, 0.62, 0.46), "#fff6f4", null); shape(c, ell(-0.35, -0.68, 0.3, 0.13, -0.4), "rgba(255,255,255,.6)", null); for (const s of [-1, 1]) shape(c, ell(s * 0.7, 0.34, 0.2, 0.14), "rgba(255,110,140,.55)", null); });
  shape(c, p, null, INK, l);
  if (!q.hut) { c.beginPath(); for (const [x, y] of [[-0.16, -1.2], [0.04, -1.3], [0.24, -1.16]]) { c.moveTo(0.02 + x * 0.3, -0.84); c.quadraticCurveTo(x * 0.5, -1.05, x, y); } strich(c, l * 0.9, INK); }   // Haarbüschel
  for (const s of q.barthaar || [-1, 1]) for (const d of [0, 0.17]) { c.beginPath(); c.moveTo(s * 0.62, 0.42 + d); c.lineTo(s * 1.22, 0.32 + d * 2.2); strich(c, l * 0.42, INK); }
  for (const s of [-1, 1]) {
    const x = s * 0.4, y = -0.1;
    if (m === "happy" || q.zu) { c.beginPath(); c.arc(x, y + 0.1, 0.22, Math.PI * 1.05, Math.PI * 1.95); strich(c, l * 0.95, INK); continue; }
    const e = ell(x, y, 0.33, 0.38); shape(c, e, "#fff", INK, l * 0.62);
    inside(c, e, () => { const px = x + blick[0] * 0.15, py = y + blick[1] * 0.17; shape(c, ell(px, py, 0.21, 0.25), INK, null); shape(c, ell(px - 0.07, py - 0.1, 0.085), "#fff", null); shape(c, ell(px + 0.08, py + 0.1, 0.045), "#fff", null);
      if (m === "angry") { shape(c, c => { c.moveTo(x - s * 0.42, y + 0.02); c.lineTo(x + s * 0.42, y - 0.3); c.lineTo(x + s * 0.42, y - 0.6); c.lineTo(x - s * 0.42, y - 0.6); c.closePath(); }, f[1], INK, l * 0.7); }
      if (m === "sad") shape(c, ell(x, y + 0.34, 0.33, 0.13), "#a8ecff", null); });
    if (m === "sad") { c.beginPath(); c.moveTo(x - s * 0.2, y - 0.56); c.lineTo(x + s * 0.24, y - 0.44); strich(c, l * 0.65, INK); }
  }
  if (m === "happy" || q.offen) { const r = c => { c.moveTo(-0.27, 0.46); c.quadraticCurveTo(0, 0.54, 0.27, 0.46); c.bezierCurveTo(0.26, 0.92, -0.26, 0.92, -0.27, 0.46); c.closePath(); }; shape(c, r, "#8a1f3a", INK, l * 0.55); inside(c, r, () => shape(c, ell(0, 0.86, 0.18, 0.12), "#ff7a92", null)); shape(c, K.box(-0.12, 0.48, 0.24, 0.17, 0.03), "#fff", INK, l * 0.35); }
  else if (m === "sad") { c.beginPath(); c.arc(0, 0.74, 0.16, Math.PI * 1.15, Math.PI * 1.85); strich(c, l * 0.6, INK); }
  else if (m === "angry") { shape(c, K.box(-0.2, 0.5, 0.4, 0.2, 0.05), "#fff", INK, l * 0.5); c.beginPath(); c.moveTo(0, 0.5); c.lineTo(0, 0.7); strich(c, l * 0.35, INK); }
  else { shape(c, K.box(-0.1, 0.5, 0.2, 0.2, 0.04), "#fff", INK, l * 0.45); c.beginPath(); c.moveTo(0, 0.52); c.lineTo(0, 0.68); strich(c, l * 0.3, INK); c.beginPath(); c.moveTo(-0.24, 0.46); c.quadraticCurveTo(-0.12, 0.6, 0, 0.48); c.quadraticCurveTo(0.12, 0.6, 0.24, 0.46); strich(c, l * 0.55, INK); }
  shape(c, ell(0, 0.32, 0.17, 0.13), "#ff6f91", INK, l * 0.55); shape(c, ell(-0.05, 0.28, 0.05, 0.03), "#fff", null);
  if (q.hut) hose(c, l);
}
/** Ringelunterhose als Mütze: Bund auf der Stirn, zwei Beinlöcher, aus denen die Ohren kommen */
function hose(c, l) {
  const p = c => { c.moveTo(-0.92, -0.42); c.bezierCurveTo(-0.9, -1.0, -0.72, -1.3, -0.5, -1.42); c.lineTo(0.5, -1.42); c.bezierCurveTo(0.72, -1.3, 0.9, -1.0, 0.92, -0.42); c.quadraticCurveTo(0, -0.72, -0.92, -0.42); c.closePath(); };
  shape(c, p, "#fff", null); inside(c, p, () => { for (const y of [-1.4, -1.08, -0.76]) { c.beginPath(); c.moveTo(-1.1, y + 0.08); c.quadraticCurveTo(0, y - 0.16, 1.1, y + 0.08); strich(c, 0.15, "#ef3e4a"); } }); shape(c, p, null, INK, l * 0.8);
  c.beginPath(); c.moveTo(-0.92, -0.44); c.quadraticCurveTo(0, -0.74, 0.92, -0.44); strich(c, l * 1.9, INK); strich(c, l * 0.9, KAESE);
}
const pfote = (c, x, y, r = 0.11) => shape(c, ell(x, y, r, r * 0.92), "#ffc0cc", INK, L * 0.62);
const arm = (c, a, b, d, f, faust = 0.13, w = 0.13) => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); strich(c, w + L * 1.3, INK); strich(c, w, FELL[f][1]); shape(c, ell(d[0], d[1], faust), "#ffc0cc", INK, L * 0.7); };
/** Geballte Faust, Radius 1: vier Fingerknöchel oben, Daumen quer davor */
const faust = c => { shape(c, K.box(-0.8, -0.3, 1.6, 1.2, 0.5), "#ffc0cc", INK, 0.24); for (const [x, y] of [[-0.62, -0.42], [0.62, -0.42], [-0.21, -0.54], [0.21, -0.54]]) shape(c, K.box(x - 0.25, y - 0.24, 0.5, 0.8, 0.24), "#ffc0cc", INK, 0.17); shape(c, K.box(-0.9, 0.1, 1.35, 0.48, 0.24), "#ff9fb4", INK, 0.2); };
const schwanz = (c, p, w = 0.11) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 6) c.bezierCurveTo(...p.slice(i, i + 6)); strich(c, w + L * 1.5, INK); strich(c, w, ROSA); };

// ---------- Hut, Bart, Maske, Mantel ----------
/** Schlapphut; 0,0 = Mitte der Krempe. schlapp 0..1 lässt den Rand hängen */
function hut(c, schlapp = 0) {
  const h = schlapp * 0.42;
  const kr = c => { c.moveTo(-1.52, 0.1 + h); c.bezierCurveTo(-1.3, -0.3, -0.7, -0.34, 0, -0.32); c.bezierCurveTo(0.7, -0.34, 1.34, -0.3, 1.56, 0.04 + h); c.bezierCurveTo(1.5, 0.34 + h, 0.9, 0.22 + h * 0.35, 0.1, 0.2); c.bezierCurveTo(-0.8, 0.22 + h * 0.35, -1.42, 0.42 + h, -1.52, 0.1 + h); c.closePath(); };
  at(c, 0.03, 0.08 + h * 0.5, 0, 1, () => shape(c, ell(0, 0.06, 1.2, 0.2), "#23264a", INK, L));   // Unterseite im Schatten
  shape(c, kr, lin(c, -0.3, 0.35 + h, [[0, FILZ[0]], [0.5, FILZ[1]], [1, FILZ[2]]]), INK, L);
  c.beginPath(); c.moveTo(-1.38, 0.05 + h * 0.8); c.bezierCurveTo(-1.1, -0.2, -0.8, -0.22, -0.7, -0.22); strich(c, 0.06, "rgba(255,255,255,.5)");
  inside(c, kr, () => { c.beginPath(); c.moveTo(-1.44, 0.2 + h); c.bezierCurveTo(-1.2, 0.26 + h, -0.8, 0.12 + h * 0.3, 0.1, 0.1); c.bezierCurveTo(0.9, 0.12 + h * 0.3, 1.4, 0.2 + h, 1.5, 0.08 + h); c.setLineDash([0.09, 0.07]); strich(c, 0.028, "rgba(220,228,255,.75)"); c.setLineDash([]); shape(c, ell(0, 0.02, 1.02, 0.17), "rgba(25,24,62,.5)", null); });
  const kn = c => { c.moveTo(-0.86, -0.06); c.bezierCurveTo(-0.92, -0.5, -0.86, -0.86, -0.6, -1.02 + h * 0.5); c.bezierCurveTo(-0.36, -1.14 + h * 0.5, -0.14, -0.94 + h * 0.6, 0.06, -0.92 + h * 0.6); c.bezierCurveTo(0.3, -0.94 + h * 0.5, 0.5, -1.12 + h * 0.6, 0.72, -0.94 + h * 0.6); c.bezierCurveTo(0.94, -0.72, 0.92, -0.4, 0.88, -0.06); c.quadraticCurveTo(0, 0.12, -0.86, -0.06); c.closePath(); };
  shape(c, kn, linX(c, -0.9, 0.9, [[0, FILZ[1]], [0.3, FILZ[0]], [0.65, FILZ[1]], [1, FILZ[2]]]), null);
  inside(c, kn, () => {
    shape(c, c => { c.moveTo(-0.3, -1.1 + h * 0.6); c.quadraticCurveTo(0.06, -0.52, 0.4, -1.1 + h * 0.6); c.closePath(); }, FILZ[2], null);
    for (const [x, y, d] of [[-0.62, -0.72, 0.1], [-0.5, -0.56, 0.12], [0.62, -0.7, 0.09], [0.72, -0.52, 0.08], [-0.2, -0.84, 0.07]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d, y + 0.03); strich(c, 0.028, "rgba(255,255,255,.35)"); }
    at(c, -0.36, -0.62, -0.16, 1, () => { shape(c, K.box(-0.13, -0.12, 0.26, 0.24, 0.03), "#8f5a78", "#23264a", 0.035); c.setLineDash([0.05, 0.05]); shape(c, K.box(-0.16, -0.15, 0.32, 0.3, 0.04), null, "#ffd9a0", 0.03); c.setLineDash([]); });   // Flicken
    shape(c, c => { c.moveTo(-1, -0.4); c.quadraticCurveTo(0, -0.2, 1, -0.4); c.lineTo(1, -0.02); c.quadraticCurveTo(0, 0.18, -1, -0.02); c.closePath(); }, "#2c2f52", INK, L * 0.6);
  });
  shape(c, kn, null, INK, L);
  // Käseecke statt Feder im Hutband
  at(c, 0.16, -0.34, 0.14, 1.15, () => { shape(c, c => { c.moveTo(-0.24, 0.12); c.lineTo(0.24, 0.12); c.lineTo(0.2, -0.24); c.closePath(); }, KAESE, INK, L * 0.7); shape(c, ell(0.1, -0.02, 0.055), "#e09a12", null); shape(c, ell(-0.04, 0.05, 0.04), "#e09a12", null); });
}
/** Angeklebter Schnurrbart */
function bart(c, s = 1, hell = null) {
  const p = c => { for (const [k, z] of [[1, 0], [-1, 1]]) { if (!z) { c.moveTo(0, -0.1); c.bezierCurveTo(0.2, -0.26, 0.42, -0.14, 0.52, 0.02); c.bezierCurveTo(0.62, 0.12, 0.76, 0.04, 0.72, -0.12); c.bezierCurveTo(0.96, 0.06, 0.78, 0.36, 0.5, 0.3); c.bezierCurveTo(0.28, 0.28, 0.1, 0.22, 0, 0.06); } else { c.bezierCurveTo(-0.1, 0.22, -0.28, 0.28, -0.5, 0.3); c.bezierCurveTo(-0.78, 0.36, -0.96, 0.06, -0.72, -0.12); c.bezierCurveTo(-0.76, 0.04, -0.62, 0.12, -0.52, 0.02); c.bezierCurveTo(-0.42, -0.14, -0.2, -0.26, 0, -0.1); } } c.closePath(); };
  c.save(); c.scale(s, s); if (hell) { shape(c, p, hell, null); c.setLineDash([0.12, 0.12]); shape(c, p, null, "#c08a50", 0.045); c.restore(); return; } shape(c, p, BART, INK, L * 0.95); for (const k of [-1, 1]) for (const d of [0, 0.09]) { c.beginPath(); c.moveTo(k * 0.16, -0.06 + d); c.quadraticCurveTo(k * 0.36, -0.04 + d, k * 0.5, 0.13 + d * 0.7); strich(c, 0.032, "#a7623c"); } c.restore();
}
const klebe = (c, x, y, r) => at(c, x, y, r, 1, () => { shape(c, c => { c.moveTo(-0.17, -0.07); c.lineTo(0.17, -0.07); c.lineTo(0.14, 0); c.lineTo(0.17, 0.07); c.lineTo(-0.17, 0.07); c.lineTo(-0.14, 0); c.closePath(); }, "rgba(214,240,255,.92)", INK, 0.035); });
// Pappkreis, mit der Schere nicht ganz rund geschnitten
const ECKEN = [1, 0.97, 1.02, 0.98, 1.01, 0.96, 1.02, 0.99, 0.97, 1.02, 0.98, 1.01, 0.97, 1.01, 0.98, 1.02];
/** Glatter Rand für das Superbild */
const GLATT = c => c.ellipse(0, 0, 1.12, 1, 0, 0, TAU);
const ZACKIG = c => { ECKEN.forEach((k, i) => { const a = (i + 0.5) / 16 * TAU; c.lineTo(Math.cos(a) * 1.12 * k, Math.sin(a) * k); }); c.closePath(); };
/** Pappmaske: ein großes falsches Männergesicht; 0,0 = Mitte. m Stimmung */
function maske(c, m, st = 0, glatt = false, q0 = {}) {
  const RAND = glatt ? GLATT : ZACKIG;
  const PAPPE = m === "sad" ? ["#fbeedd", "#e6d6d6"] : m === "angry" ? ["#ff9d78", "#f4604f"] : ["#ffe6c0", "#ffc98c"], ax = st ? 0.46 : 0.43, ay = -0.2, D = 1 + st * 0.3;
  // Papprand mit Wellen, unten rechts dicker
  at(c, 0.07, 0.09, 0, 1, () => { shape(c, RAND, "#c08a50", INK, L); inside(c, RAND, () => { for (let i = 0; i < 40; i++) { const w = i / 40 * TAU; c.beginPath(); c.moveTo(Math.cos(w) * 0.9, Math.sin(w) * 0.8); c.lineTo(Math.cos(w) * 1.2, Math.sin(w) * 1.1); strich(c, 0.035, "#8a5a2c"); } }); });
  shape(c, RAND, lin(c, -0.8, 1, [[0, PAPPE[0]], [1, PAPPE[1]]]), INK, L);
  inside(c, RAND, () => {
    c.save(); c.scale(0.94, 0.94); c.beginPath(); RAND(c); strich(c, 0.05, "rgba(255,255,255,.65)"); c.restore();
    if (st) for (const x of [-0.8, 0.8]) shape(c, ell(x, 0.28, 0.2, 0.15), m === "angry" ? "#d8323f" : "#ff9f96", null); else for (const x of [-0.76, 0.76]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x - 0.17 + i * 0.068, 0.24 + (i % 2 ? -0.1 : 0.1)); strich(c, 0.06, m === "angry" ? "#d8323f" : "#ff8f8a"); }   // Wangen, mit Buntstift gekritzelt
  });
  // zwei aufgemalte Augen, nicht ganz gleich groß
  for (const k of [-1, 1]) {
    const x = k * ax, r = (k < 0 ? 0.3 : 0.26) + st * 0.05;
    if (m === "happy") { c.beginPath(); c.arc(x, ay + 0.1, 0.24, Math.PI * 1.02, Math.PI * 1.98); strich(c, 0.13 * D, INK); continue; }
    const e = ell(x, ay, r, r * 1.14); shape(c, e, "#fff", INK, L * 0.85);
    const ix = x + (m === "sad" ? 0 : m === "angry" ? -k * 0.06 : 0.02), iy = ay + (m === "sad" ? 0.07 : 0.02), ir = m === "angry" ? 0.11 : 0.17;
    inside(c, e, () => { shape(c, ell(ix, iy, ir, ir * 1.1), "#3fa7e8", INK, L * 0.6); shape(c, ell(ix, iy, ir * 0.52), INK, null); shape(c, ell(ix - 0.06, iy - 0.08, 0.055), "#fff", null); if (m === "sad") shape(c, ell(x, ay + 0.32, 0.34, 0.12), "#8fe2ff", null); if (m === "") shape(c, c => c.rect(x - 0.4, ay - 0.5, 0.8, 0.36), PAPPE[0], INK, L * 0.7); });
    shape(c, e, null, INK, L * 0.85);
  }
  if (m !== "angry") for (const k of [-1, 1]) { c.beginPath(); if (m === "sad") { c.moveTo(k * 0.7, ay - 0.36); c.lineTo(k * 0.24, ay - 0.56); } else { const h = m === "happy" ? 0.12 : 0; c.moveTo(k * 0.7, ay - 0.4 - h); c.quadraticCurveTo(k * 0.44, ay - 0.6 - h, k * 0.2, ay - 0.44 - h); } strich(c, 0.13 * D, BART); }
  // Schlagschatten von Nase und Bart auf der Pappe
  if (!q0.leer) inside(c, RAND, () => { const S = m === "angry" ? "rgba(120,20,40,.3)" : "rgba(150,80,60,.32)"; shape(c, ell(-0.07, 0.2, 0.2, 0.15), S, null); if (m !== "angry") shape(c, ell(-0.05, 0.5, 0.62, 0.17), S, null); else shape(c, ell(-0.04, -0.36, 0.66, 0.16), S, null); });
  // Mund
  if (m === "happy") { const p = c => { c.moveTo(-0.44, 0.42); c.quadraticCurveTo(0, 0.58, 0.44, 0.42); c.bezierCurveTo(0.42, 0.98, -0.42, 0.98, -0.44, 0.42); c.closePath(); }; shape(c, p, "#a3213c", INK, L * 0.8); inside(c, p, () => { shape(c, K.box(-0.5, 0.36, 1, 0.2, 0.02), "#fff", null); shape(c, ell(0, 0.86, 0.24, 0.12), "#ff7a92", null); }); }
  else if (m === "angry") { const p = K.box(-0.36, 0.4, 0.72, 0.3, 0.1); shape(c, p, "#fff", INK, L * 0.8); c.beginPath(); c.moveTo(-0.36, 0.55); c.lineTo(0.36, 0.55); for (const x of [-0.18, 0, 0.18]) { c.moveTo(x, 0.4); c.lineTo(x, 0.7); } strich(c, L * 0.5, INK); }
  else if (m === "sad") { c.beginPath(); c.arc(0, 0.9, 0.24, Math.PI * 1.12, Math.PI * 1.88); strich(c, 0.11, "#d8324a"); }
  else { c.beginPath(); c.moveTo(-0.3, 0.64); c.quadraticCurveTo(0.04, 0.84, 0.36, 0.58); strich(c, 0.12, "#d8324a"); }
  // Löcher für die Halteschnur
  if (!st) for (const k of [-1, 1]) shape(c, ell(k * 0.95, -0.1, 0.06), "#6b4322", INK, 0.04);
}
/** Halteschnur: aus dem Loch über den Papprand nach hinten, mit Knoten */
const schnur = (c, k, x, y) => { c.beginPath(); c.moveTo(k * 0.95, -0.1); c.quadraticCurveTo(k * 1.16, -0.3, x, y); strich(c, 0.13, INK); strich(c, 0.06, "#ff5a5a"); shape(c, ell(k * 0.95, -0.1, 0.07), "#ff5a5a", INK, 0.045); };
const NASE = (c, m) => { shape(c, ell(0, 0.1, 0.17, 0.15), m === "angry" ? "#d93a3f" : "#ff9f7a", INK, L * 0.8); shape(c, ell(-0.05, 0.04, 0.05, 0.035), "rgba(255,255,255,.8)", null); };
/** Rote Fliege mit Käsepunkten */
const fliege = (c, x, y, g) => at(c, x, y, 0, g, () => {
  for (const s of [-1, 1]) { const p = c => { c.moveTo(s * 0.08, -0.06); c.quadraticCurveTo(s * 0.3, -0.34, s * 0.56, -0.26); c.quadraticCurveTo(s * 0.66, 0, s * 0.56, 0.26); c.quadraticCurveTo(s * 0.3, 0.32, s * 0.08, 0.06); c.closePath(); }; shape(c, p, lin(c, -0.3, 0.3, [[0, "#ff5a5f"], [1, "#b51f45"]]), null); inside(c, p, () => { for (const [a, b] of [[0.26, -0.1], [0.44, -0.16], [0.36, 0.1], [0.52, 0.12]]) shape(c, ell(s * a, b, 0.05), KAESE, null); }); shape(c, p, null, INK, L); }
  shape(c, K.box(-0.13, -0.14, 0.26, 0.28, 0.09), "#e23350", INK, L); shape(c, ell(-0.04, -0.06, 0.04, 0.05), "rgba(255,255,255,.7)", null);
});
/** Karofutter */
const futter = (c, x0, y0, x1, y1) => { c.fillStyle = "#6a3150"; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.lineWidth = 0.05; for (let i = x0; i < x1; i += 0.2) { c.beginPath(); c.moveTo(i, y0); c.lineTo(i, y1); c.strokeStyle = "rgba(255,190,120,.45)"; c.stroke(); } for (let i = y0; i < y1; i += 0.2) { c.beginPath(); c.moveTo(x0, i); c.lineTo(x1, i); c.strokeStyle = "rgba(255,120,140,.4)"; c.stroke(); } };
/** Mantel vorn: Schultern, zwei große Kragenecken mit Naht, Fliege; 0,0 = Kopfmitte */
function kragen(c, st) {
  const u = c => { c.moveTo(-1.22, 0.96); c.quadraticCurveTo(0, 1.4, 1.22, 0.96); c.quadraticCurveTo(1.5, 1.1, 1.52, 1.44); c.quadraticCurveTo(0, 1.96, -1.52, 1.44); c.quadraticCurveTo(-1.5, 1.1, -1.22, 0.96); c.closePath(); };
  shape(c, u, lin(c, 1, 1.75, [[0, BEIGE[1]], [1, BEIGE[2]]]), INK, L);
  if (!st) { inside(c, u, () => { shape(c, c => { c.moveTo(-0.5, 1.2); c.lineTo(0, 1.9); c.lineTo(0.5, 1.2); c.closePath(); }, "#6a3150", INK, L * 0.7); }); shape(c, u, null, INK, L); for (const s of [-1, 1]) { at(c, s * 1.22, 1.38, s * 0.2, 1, () => { shape(c, K.box(-0.17, -0.08, 0.34, 0.16, 0.06), BEIGE[0], INK, L * 0.6); shape(c, ell(s * -0.09, 0, 0.035), "#7b4a2a", null); }); } }
  for (const s of [-1, 1]) {
    const p = c => { c.moveTo(s * 1.1, 0.74); c.quadraticCurveTo(s * 1.36, 0.6, s * 1.56, 0.58); c.quadraticCurveTo(s * 1.58, 1.02, s * 1.4, 1.26); c.lineTo(s * 0.62, 1.68); c.lineTo(s * 0.3, 1.36); c.quadraticCurveTo(s * 0.9, 1.22, s * 1.1, 0.74); c.closePath(); };
    inside(c, u, () => at(c, s * -0.03, 0.09, 0, 1, () => shape(c, p, "rgba(70,30,60,.4)", null)));                                       // Schatten der Kragenecke
    shape(c, p, lin(c, 0.6, 1.66, [[0, "#fff0c9"], [0.4, BEIGE[0]], [1, BEIGE[1]]]), INK, L);
    if (!st) { c.setLineDash([0.09, 0.07]); c.beginPath(); c.moveTo(s * 1.46, 0.7); c.quadraticCurveTo(s * 1.46, 1.0, s * 1.32, 1.17); c.lineTo(s * 0.63, 1.55); strich(c, 0.035, BEIGE[2]); c.setLineDash([]); }
  }
  fliege(c, 0, 1.4, st ? 0.98 : 0.86);
}
const traene = (c, x, y, g) => at(c, x, y, 0, g, () => { shape(c, c => { c.moveTo(0, 0); c.bezierCurveTo(0.24, 0.32, 0.17, 0.56, 0, 0.56); c.bezierCurveTo(-0.17, 0.56, -0.24, 0.32, 0, 0); }, "#7fdcff", INK, 0.06); shape(c, ell(-0.06, 0.36, 0.035, 0.07), "#fff", null); });
/** Winzige Fassung: Hut, zwei Ohren, Maske mit Schnurrbart */
function winzig(c, m) {
  const leid = m === "sad", froh = m === "happy", hy = froh ? -1.12 : leid ? -0.62 : -0.74;
  at(c, 0.02, hy, froh ? 0.16 : -0.04, 1.02, () => hut(c, leid ? 0.8 : 0));
  for (const s of [-1, 1]) at(c, s * (leid ? 1.2 : 0.96), leid ? -0.36 : -0.84, s * (leid ? 1.7 : 0.55), 1, () => { shape(c, ell(0, -0.2, 0.56, 0.6), FELL[0][1], INK, 0.12); shape(c, ell(0, -0.16, 0.33, 0.37), "#ff8aa6", null); });
  at(c, 0, 0.42, 0, 1.16, () => { maske(c, m, 1); at(c, 0, m === "angry" ? -0.5 : 0.36, 0, 1, () => { if (m === "angry") c.scale(1, -1.1); bart(c); }); });
}
function figur(c, m, o, st) {
  const t = o.t || 0, w = Math.sin(t * 7) * 0.1, froh = m === "happy", leid = m === "sad", wut = m === "angry", dick = 0.12 + st * 0.03, sx = 1.54 - st * 0.12;
  const hub = o.hub || 0, raus = o.raus ?? 1;
  if (!st) schwanz(c, [0.7, 1.3, 1.2, 1.7, 1.66, 1.66, 1.86, 1.36, 1.98, 1.1, 1.8, 0.94, 1.7, 1.12], 0.12);
  // Kragen hinten
  shape(c, c => { c.moveTo(-1.2, 1.1); c.lineTo(-1.34, 0.4); c.quadraticCurveTo(0, -0.6, 1.34, 0.4); c.lineTo(1.2, 1.1); c.closePath(); }, "#4a2f4f", INK, L);
  // Bauch der obersten Maus: schließt die Lücke zwischen Kopf und Maske
  shape(c, c => { c.moveTo(-0.62, -1.0); c.bezierCurveTo(-0.98, -0.94, -1.16, -0.6, -1.12, -0.1); c.lineTo(1.12, -0.1); c.bezierCurveTo(1.16, -0.6, 0.98, -0.94, 0.62, -1.0); c.closePath(); }, lin(c, -1, -0.2, [[0, FELL[0][2]], [1, "#565f86"]]), INK, L);
  // Maus 1: groß unter dem Hut, schaut über den Papprand
  const my = froh ? -1.16 : leid ? -1.0 : -1.06, mg = froh ? 0.74 : 0.82;
  if (froh) { arm(c, [-0.5, -0.8], [-1.0, -1.0], [-1.0, -1.72 + w], 0, 0.17, 0.18); arm(c, [0.5, -0.8], [1.0, -1.0], [1.04, -1.66 - w], 0, 0.17, 0.18); }
  at(c, 0, my, 0, mg, () => maus(c, { f: 0, m, ohneOhr: !froh, l: dick, blick: leid ? [0.1, 0.9] : wut ? [0.2, 0.3] : [-1, 0.1], barthaar: [], ohr: froh ? 0.12 : 0, t }));
  if (!froh && !leid) at(c, 0, my, 0, mg, () => inside(c, ell(0, 0, 0.98, 0.9), () => shape(c, ell(0, -0.72, 1.1, 0.46), "rgba(40,34,84,.42)", null)));   // Schatten der Krempe auf der Stirn
  if (!froh && !o.ohneHut) at(c, 0, -hub + (leid ? -1.46 : wut ? -1.56 : -1.62), (leid ? 0.02 : wut ? 0.04 : -0.08) + hub * 0.4, 1, () => hut(c, leid ? 0.8 : 0), leid ? 0.86 : 0.84);
  if (!froh) at(c, 0, my, 0, mg, () => maus(c, { f: 0, nurOhr: true, l: dick, ohr: o.ohneHut ? 0.12 : leid ? 1.45 : wut ? 0.42 : 0.72, t }));   // Ohren stecken durch die Krempe
  if (froh && !o.ohneHut) at(c, 0.1, -2.2 + w * 0.4, 0.26, 0.72, () => hut(c));
  // Maus 3 (Ringelhose) links, Maus 2 rechts: beide schauen mit ganzem Gesicht seitlich hinter der Maske hervor.
  // Traurig ziehen sie sich in den Mantel zurück, wütend sieht man nur ihre Fäuste.
  if (st && !m) for (const k of [-1, 1]) at(c, k * 1.08, 0.12, k * 0.75, 1, () => { shape(c, ell(0, -0.16, 0.34, 0.37), FELL[k < 0 ? 2 : 1][1], INK, L); shape(c, ell(0, -0.13, 0.2, 0.23), "#ff8aa6", null); });   // mittel, normal: nur je ein Ohr verrät sie
  else if (!leid && !wut) {
    at(c, -mix(0.95, sx, raus), froh ? 0.2 : 0.3, -0.24, 0.48, () => maus(c, { f: 2, m, l: 0.17 + st * 0.03, barthaar: [], hut: true, blick: [-0.9, 0.1], ohr: 0.02, t }));
    at(c, mix(0.95, sx, raus), froh ? 0.16 : 0.26, 0.2, 0.48, () => maus(c, { f: 1, m, l: 0.17 + st * 0.03, barthaar: [], blick: [0.9, -0.1], ohr: -0.06, t }));
  }
  if (wut) for (const k of [-1, 1]) arm(c, [k * 1.1, 0.8], [k * 1.66, 0.7], [k * 1.62, 0.1], k > 0 ? 1 : 2, 0.1, 0.24);
  // die Maske
  const mr = froh ? -0.07 : leid ? 0.05 : wut ? -0.03 : 0.05, ms = froh ? 1.0 : 1.06;
  at(c, o.mx || 0, 0.4, mr + (o.mrot || 0), ms, () => {
    maske(c, m, st, false, { leer: o.ohneBart }); if (!st) { schnur(c, -1, -1.06, -0.5); schnur(c, 1, 1.06, -0.5); }
    if (o.ohneBart) { at(c, 0.03, 0.33, -0.1, 0.74, () => bart(c, 1, "#fff3dc")); NASE(c, m); }
    else if (wut) { at(c, 0, -0.52, 0.04, 0.96 + st * 0.1, () => { c.scale(1, -1.05); bart(c); }); if (!st) klebe(c, 0, -0.52, 0.2); NASE(c, m); }
    else { at(c, 0.03, froh ? 0.27 : leid ? 0.36 : 0.33, froh ? 0.1 : leid ? -0.06 : -0.1, 0.72 + st * 0.14, () => { if (leid) c.scale(0.9, 1.3); bart(c); }); NASE(c, m); if (!froh && !st) klebe(c, 0.44, leid ? 0.4 : 0.22, -0.5); }
  });
  if (!froh) { if (!leid) pfote(c, -0.56, -0.54, 0.15); if (!leid) pfote(c, 0.56, -0.54, 0.15); }
  if (leid) {
    // Gießkanne: Maus 1 gießt die Tränen der Maske
    traene(c, -0.5, 0.36 + (t * 0.7 % 1) * 0.08, 1.6); traene(c, 0.52, 0.36 + (t * 0.7 % 1) * 0.08, 1.35);
    for (const [x, y] of [[-0.84, -0.16], [-0.66, -0.02]]) { const d = (t * 1.3 + x + 2) % 0.24; shape(c, ell(x, y + d, 0.06, 0.1), "#7fdcff", INK, 0.045); }
    at(c, 0.0, -0.3, -0.4, 1.3, () => { c.beginPath(); c.arc(0.24, -0.02, 0.17, -1.6, 1.4); strich(c, 0.14, INK); strich(c, 0.05, "#ff8f3a"); shape(c, c => { c.moveTo(-0.16, 0.08); c.lineTo(-0.48, -0.14); c.lineTo(-0.56, -0.04); c.lineTo(-0.16, 0.24); c.closePath(); }, "#ff8f3a", INK, 0.055); shape(c, ell(-0.53, -0.09, 0.05, 0.13, -0.8), "#ffc48a", INK, 0.045); shape(c, K.box(-0.18, -0.2, 0.42, 0.44, 0.07), linX(c, -0.2, 0.24, [[0, "#ffb066"], [1, "#ea6f1c"]]), INK, 0.06); }); pfote(c, 0.44, -0.42, 0.16);
  }
  kragen(c, st);
  if (!leid && !wut && !(st && !m) && raus > 0.5) { pfote(c, -1.3, 0.72, 0.14); pfote(c, 1.34, 0.7, 0.14); }
  if (froh) { arm(c, [-1.6, 0.66], [-1.98, 0.5], [-1.96, -0.36 - w], 2, 0.16, 0.16); arm(c, [1.64, 0.6], [1.98, 0.5], [1.96, -0.36 + w], 1, 0.16, 0.16); }
  if (wut) for (const k of [-1, 1]) {
    at(c, k * 1.6, -0.08 + k * w * 0.5, k * 0.2, 0.4, () => { c.scale(k, 1); faust(c); });
  }
}
const stil = {
  face: { eye: "shades", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || (o.effort ? "angry" : ""), T = c.getTransform(), px = r * Math.hypot(T.a, T.b), st = px > 90 ? 0 : 1;
    at(c, x, y, 0, r * dir, () => sticker(c, px < 34 ? 0.15 : 0.11, 3, q => { if (px < 34) { q.scale(1.02, 1.02); q.translate(0, 0.1); winzig(q, m); return; } const g = !st ? 0.86 : m === "happy" ? 0.84 : 0.92; q.translate(-0.03, 0.16); q.scale(g, g); figur(q, m, o, st); }, [-0.55, -0.8], "255,226,150", 1, true), r);
  },
};

// ---------- Super ----------
const FARBE = ["#ff5f93", "#ffd23f", "#3fd8ff"];                                       // Ringelhose, kleine Maus, Chefmaus: Spur und Schuh
const KD = "#0a2230", KP = "#3a1238";                                                   // dunkle Konturen der Kulisse: Wand und Möbel
const G = K.G, FT = K.FT, LX = 1048, LAMPE = 540;                                       // Lampe hängt bei LX, Fadenlänge
const PLATZ = 2.6;                                                                      // hier platzt der Mantel
/** Wert über die Zeit: [[t, wert], …], weich dazwischen */
const kf = (t, a) => { if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) return mix(a[i - 1][1], a[i][1], smooth((t - a[i - 1][0]) / (a[i][0] - a[i - 1][0]))); return a[a.length - 1][1]; };
/** Weg aus Stücken [t, x, y, Bogenhöhe bis zum nächsten, 1 = gleichmäßig]: Sprünge folgen der Schwerkraft */
const weg = (t, a) => { if (t <= a[0][0]) return [a[0][1], a[0][2]]; for (let i = 1; i < a.length; i++) if (t < a[i][0]) { const p = a[i - 1], q = a[i], u = (t - p[0]) / (q[0] - p[0]), v = p[4] ? u : smooth(u); return [mix(p[1], q[1], v), mix(p[2], q[2], p[3] ? u : v) - 4 * (p[3] || 0) * u * (1 - u)]; } const z = a[a.length - 1]; return [z[1], z[2]]; };
const tempo = (f, t) => { const a = f(t - 0.02), b = f(t + 0.02); return [(b[0] - a[0]) / 0.04, (b[1] - a[1]) / 0.04]; };

// ---------- Ablauf: alles hängt nur an t ----------
const schwung = t => (t < 3.68 ? 0.012 * Math.sin(t * 1.3) : 0.012 * Math.sin(t * 1.3) + 0.2 * Math.sin((t - 3.68) * 5.46) * Math.exp(-(t - 3.68) * (t < 4.98 ? 0.25 : 0.25)) * (t < 4.98 ? 1 : Math.exp(-(t - 4.98) * 0.7)));
const lampe = t => { const f = schwung(t); return [LX + Math.sin(f) * LAMPE, -520 + Math.cos(f) * LAMPE, f]; };
const licht = (t, x, y) => { const l = lampe(t), a = l[0] - x, b = l[1] - y, h = Math.hypot(a, b) || 1; return [a / h, b / h]; };
const mannX = t => kf(t, [[0, 430], [0.85, 512], [1.7, 436], [2.6, 430]]);
const RG = 88, GS = G - RG * 1.12;
const gegner = t => { const x = kf(t, [[0, 890], [0.9, 850], [1.9, 800], [4.95, 800], [5.7, 930], [7.7, 930], [8.9, 890]]); let h = 0; for (const [a, b, k] of [[2.94, 4.18, 186], [4.26, 4.5, 16]]) if (t > a && t < b) { const u = (t - a) / (b - a); h = 4 * k * u * (1 - u); } const v = Math.abs(tempo(q => [kf(q, [[0, 890], [0.9, 850], [1.9, 800], [4.95, 800], [5.7, 930], [7.7, 930], [8.9, 890]]), 0], t)[0]); h += Math.min(1, v / 200) * Math.abs(Math.sin(t * 11)) * 16; return [x, GS - h, v]; };
const R1 = 76, R2 = 60, R3 = 68, B1 = G - R1 * 1.2 + 6, B2 = G - R2 * 1.2 - 2, B3 = G - R3 * 1.2 + 2;
// Chefmaus: rennt vorn herum und schießt. Kleine Maus: unten durch, gibt ab. Ringelhose: über den Kopf an die Lampe, zum Schluss der letzte Stups.
const chef = t => weg(t, [[2.62, 430, B1 - 24, 14, 1], [3.3, 1268, B1, 0], [3.42, 1286, B1, 0], [4.9, 1290, B1, 0], [5.95, 1330, B1, 90, 1], [6.2, 1330, B1, 70, 1], [6.42, 1330, B1, 0], [6.62, 1316, B1, 24, 1], [6.86, 1040, B1, 24, 1], [7.1, 740, B1, 24, 1], [7.32, 540, B1, 80, 1], [7.56, 430, 560, 0]]);
const klein = t => weg(t, [[2.62, 430, B2 - 14, 6, 1], [3.22, 780, B2, 0], [3.7, 842, B2, 0], [4.5, 1010, B2, 0], [5.2, 1112, B2, 40, 1], [5.42, 1122, B2, 0], [5.92, 1122, B2, 80, 1], [6.16, 1122, B2, 70, 1], [6.38, 1122, B2, 0], [6.6, 1100, B2, 20, 1], [6.9, 740, B2, 60, 1], [7.14, 430, 565, 0]]);
const griff = t => { const [x, y, f] = lampe(t); return [x - Math.sin(f) * 8, y + 134]; };
const hose3 = t => { if (t > 3.68 && t < 4.98) return griff(t); const g = gegner(3.06), a = griff(3.68), e = griff(4.98); return weg(t, [[2.62, 430, 440, 120, 1], [3.06, g[0] - 6, g[1] - RG - R3 * 0.9, 95, 1], [3.68, a[0], a[1], 0, 1], [4.98, e[0], e[1], 40, 1], [5.46, 1515, B3, 0], [5.56, 1530, B3, 26, 1], [5.95, 1690, B3, 60, 1], [6.2, 1700, B3, 50, 1], [6.42, 1700, B3, 0], [6.62, 1690, B3, 20, 1], [6.85, 1420, B3, 20, 1], [7.1, 1080, B3, 20, 1], [7.34, 760, B3, 20, 1], [7.5, 610, B3, 110, 1], [7.8, 430, 560, 0]]); };
const BG = G - 32;
const ballort = t => {
  if (t < 2.66) return [mannX(t) + 132 + Math.sin(t * 7) * 7 * (t < 1.8 ? 1 : 0), BG - Math.abs(Math.sin(t * 7)) * (t < 1.8 ? 9 : 0)];
  if (t < 3.24) return [mix(562, 866, (t - 2.66) / 0.58), BG - Math.abs(Math.sin((t - 2.66) * 10.8)) * 14];
  if (t < 6.6) return weg(t, [[3.24, 866, BG, 10, 1], [3.44, 1360, BG, 0, 1], [3.47, 1366, BG, 112, 1], [3.92, 1462, BG, 56, 1], [4.24, 1524, BG, 22, 1], [4.46, 1556, BG, 0], [4.95, 1574, BG, 0], [5.47, 1580, BG, 22, 1], [5.8, 1716, BG, 0], [6.45, 1600, BG, 0]]);
  return [Math.max(562, Math.min(1600, hose3(t)[0] - 84)), BG - Math.abs(Math.sin(t * 9)) * 8 * smooth((7.5 - t) * 5)];
};
const hutweg = t => (t < 8.52 ? weg(t, [[2.64, 432, 380, 130, 1], [3.5, 512, 44, 26, 1], [4.0, 704, 48, 0]]) : weg(t, [[8.52, 657, 92, 90, 1], [9.1, 430, HUTY, 0]]));
const HUTY = 390;
const bartweg = t => (t < 8.52 ? weg(t, [[2.68, 440, 560, 190, 1], [3.3, 703, 207, 0]]) : weg(t, [[8.52, 652, 256, 50, 1], [9.0, 433, 567, 0]]));

// ---------- Kulisse: Käseladen am Abend ----------
const laib = (b, x, y, w, h, col, rand, o = {}) => { // liegender Käselaib, y = Unterkante
  const e = w * 0.16, p = c => { c.moveTo(x - w / 2, y - h); c.lineTo(x - w / 2, y - e * 0.5); c.ellipse(x, y - e * 0.5, w / 2, e, 0, Math.PI, 0, true); c.lineTo(x + w / 2, y - h); c.closePath(); };
  shape(b, p, linX(b, x - w / 2, x + w / 2, [[0, rand[1]], [0.72, col[1]], [0.9, col[0]], [1, col[1]]]), o.k || KD, o.lw || 5);
  shape(b, ell(x, y - h, w / 2, e), lin(b, y - h - e, y - h + e, [[0, col[0]], [1, col[1]]]), o.k || KD, o.lw || 5);
};
const ecke = (b, x, y, g, col, k = KD) => at(b, x, y, 0, g, () => { shape(b, c => { c.moveTo(-50, 0); c.lineTo(50, 0); c.lineTo(50, -52); c.lineTo(-50, -18); c.closePath(); }, lin(b, -52, 0, [[0, col[0]], [1, col[1]]]), k, 5 / g); shape(b, c => { c.moveTo(-50, -18); c.lineTo(50, -52); c.lineTo(16, -66); c.closePath(); }, col[2] || "#ffe79a", k, 5 / g); for (const [a, d, r] of [[22, -22, 8], [-10, -12, 6], [36, -8, 5]]) shape(b, ell(a, d, r, r * 0.8), "rgba(120,60,20,.45)", null); });
function mauswarnung(b) { // Emailschild: Mäuse verboten. 0,0 = Mitte
  shape(b, ell(0, 0, 78), "#7d1531", KD, 6); shape(b, ell(0, 0, 73), "#ef3e4a", null); shape(b, ell(0, 0, 55), "#fff6e2", null);
  b.fillStyle = "#2a2140"; const m = c => { c.ellipse(4, 12, 34, 20, 0, 0, TAU); c.moveTo(-14, 6); c.ellipse(-28, 8, 17, 13, 0.3, 0, TAU); c.moveTo(-6, -12); c.ellipse(-20, -10, 14, 15, 0, 0, TAU); };
  b.beginPath(); m(b); b.fill(); b.beginPath(); b.moveTo(34, 18); b.bezierCurveTo(56, 22, 46, -14, 30, -24); strich(b, 6, "#2a2140"); shape(b, ell(-32, 4, 3.4), "#fff6e2", null); shape(b, ell(-20, -10, 7, 8), "#fff6e2", null);
  b.beginPath(); b.moveTo(-44, -44); b.lineTo(44, 44); strich(b, 15, "#ef3e4a"); shape(b, ell(0, 0, 64), null, "#ef3e4a", 18);
  b.beginPath(); b.arc(0, 0, 66, -1.9, -0.5); strich(b, 6, "rgba(255,255,255,.6)");
}
function fenster(b, R) {
  const x0 = 1236, x1 = 1730, y0 = -236, y1 = 300, p = c => { c.moveTo(x0, y1); c.lineTo(x0, y0 + 70); c.quadraticCurveTo(x0, y0, x0 + 80, y0); c.lineTo(x1 - 80, y0); c.quadraticCurveTo(x1, y0, x1, y0 + 70); c.lineTo(x1, y1); c.closePath(); };
  shape(b, p, null, KP, 54); shape(b, p, null, "#7a3f4c", 42); shape(b, p, null, "#b0665a", 16);
  inside(b, p, () => {
    b.fillStyle = lin(b, y0, y1, [[0, "#2b2463"], [0.42, "#7a3b86"], [0.72, "#e0718a"], [1, "#ffb77a"]]); b.fillRect(x0, y0, x1 - x0, y1 - y0);
    K.glow(b, 1340, -110, 130, "255,240,200", 0.5); shape(b, ell(1340, -110, 34), "#fff1c4", null); shape(b, ell(1328, -118, 7), "#f0d694", null); shape(b, ell(1350, -100, 5), "#f0d694", null);
    const r = K.rng(9); b.fillStyle = "#fff4d8"; for (let i = 0; i < 16; i++) { const a = r(x0, x1), d = r(y0, -40); b.beginPath(); b.arc(a, d, r(1.2, 2.8), 0, TAU); b.fill(); }
    // Häuser gegenüber in zwei Ebenen
    for (const [a, w, h, col] of [[1250, 120, 270, "#9a5290"], [1385, 100, 330, "#9a5290"], [1552, 130, 290, "#9a5290"], [1690, 120, 330, "#9a5290"]]) { b.fillStyle = col; b.beginPath(); b.moveTo(a - w / 2, y1); b.lineTo(a - w / 2, y1 - h); b.lineTo(a, y1 - h - 60); b.lineTo(a + w / 2, y1 - h); b.lineTo(a + w / 2, y1); b.fill(); }
    for (const [a, w, h] of [[1300, 130, 215], [1465, 150, 265], [1640, 150, 230]]) { b.fillStyle = "#54306e"; b.beginPath(); b.moveTo(a - w / 2, y1); b.lineTo(a - w / 2, y1 - h); b.lineTo(a - w / 2 + 18, y1 - h - 46); b.lineTo(a + w / 2 - 18, y1 - h - 46); b.lineTo(a + w / 2, y1 - h); b.lineTo(a + w / 2, y1); b.fill(); b.fillStyle = "#ffcf6b"; for (const q of [-1, 1]) b.fillRect(a + q * 34 - 13, y1 - h + 18, 26, 32); }
  });
  shape(b, K.box(x0 + 238, y0, 16, y1 - y0, 2), "#8d4a51", KP, 5); shape(b, K.box(x0, -30, x1 - x0, 14, 2), "#8d4a51", KP, 5);
  b.fillStyle = "rgba(255,255,255,.12)"; for (const d of [40, 300]) { b.beginPath(); b.moveTo(x0 + d, y1); b.lineTo(x0 + d + 70, y1); b.lineTo(x0 + d + 190, y0); b.lineTo(x0 + d + 130, y0); b.fill(); }
}
const laden = {
  bg(b, R) {
    const w = R.x1 - R.x0;
    // Wand: tiefes Petrol, Holzleisten, warmer Schein der Lampe
    b.fillStyle = lin(b, R.y0, FT, [[0, "#0e3340"], [0.6, "#1a5a60"], [1, "#154a54"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    b.fillStyle = "rgba(6,28,40,.28)"; for (let x = Math.floor(R.x0 / 74) * 74; x < R.x1; x += 74) b.fillRect(x, R.y0, 5, FT - R.y0); b.fillStyle = "rgba(170,240,220,.08)"; for (let x = Math.floor(R.x0 / 74) * 74; x < R.x1; x += 74) b.fillRect(x + 5, R.y0, 3, FT - R.y0);
    K.glow(b, 300, 80, 430, "255,214,140", 0.62, 1.05); K.glow(b, 1040, 10, 560, "255,206,120", 0.4);
    // Regal hinter dem Kater, matt, damit er davor steht
    shape(b, K.box(452, R.y0 - 30, 700, 600, 8), "#123c49", KD, 6);
    inside(b, K.box(455, R.y0 - 27, 694, 594, 6), () => {
      b.fillStyle = linX(b, 452, 1152, [[0, "#0d2f3b"], [0.75, "#24606a"], [1, "#184a54"]]); b.fillRect(452, R.y0, 700, 700); K.glow(b, 1060, 20, 420, "255,206,120", 0.42);
      const reihe = [[-104, [[520, 100, 62, 0], [636, 84, 80, 1], [760, 120, 54, 2], [900, 96, 84, 0], [1010, 84, 60, 1], [1100, 70, 78, 2]]], [48, [[506, 92, 74, 2], [890, 90, 70, 1], [990, 110, 92, 0], [1100, 74, 60, 2]]], [206, [[510, 100, 90, 1], [900, 110, 66, 2], [1010, 90, 100, 1], [1104, 76, 74, 0]]]];
      const F = [[["#d9b05c", "#a9803f"], ["#7d5a35", "#6b4c34"]], [["#c86a5c", "#93404b"], ["#6d2f42", "#5e2a3e"]], [["#e0cfa0", "#a99a78"], ["#7c7560", "#6a665a"]]];
      for (const [y, l] of reihe) { b.fillStyle = "rgba(4,18,28,.45)"; b.fillRect(452, y + 18, 700, 26); for (const [x, q, h, f] of l) { b.fillStyle = "rgba(4,18,28,.4)"; b.beginPath(); b.ellipse(x - 16, y - 6, q * 0.56, 12, 0, 0, TAU); b.fill(); laib(b, x, y, q, h, ...F[f], { lw: 4 }); if (h > 70) { b.fillStyle = "rgba(255,240,200,.75)"; b.fillRect(x - 15, y - h * 0.62, 30, 22); b.fillStyle = "rgba(80,40,40,.6)"; b.fillRect(x - 9, y - h * 0.62 + 6, 18, 3); b.fillRect(x - 9, y - h * 0.62 + 13, 12, 3); } } shape(b, K.box(446, y, 712, 18, 3), lin(b, y, y + 18, [[0, "#a86a4c"], [1, "#6d3c3d"]]), KD, 5); }
    });
    fenster(b, R);
    // rechts außen und links außen (nur breite Bilder): Käse in Netzen
    for (const [x, y, c1] of [[-110, 10, "#e8b95a"], [-20, -90, "#d97a5a"], [1840, -40, "#e8b95a"], [1920, 40, "#d97a5a"]]) { b.beginPath(); b.moveTo(x, R.y0); b.lineTo(x, y - 60); strich(b, 5, KD); const p = c => { c.moveTo(x, y - 62); c.bezierCurveTo(x + 30, y - 40, x + 46, y - 10, x + 40, y + 30); c.bezierCurveTo(x + 34, y + 66, x - 34, y + 66, x - 40, y + 30); c.bezierCurveTo(x - 46, y - 10, x - 30, y - 40, x, y - 62); }; shape(b, p, lin(b, y - 60, y + 60, [[0, c1], [1, "#7a4642"]]), KD, 5); inside(b, p, () => { for (let i = -6; i < 7; i++) { b.beginPath(); b.moveTo(x + i * 16 - 60, y - 70); b.lineTo(x + i * 16 + 60, y + 70); b.moveTo(x + i * 16 + 60, y - 70); b.lineTo(x + i * 16 - 60, y + 70); strich(b, 2.5, "rgba(50,20,40,.45)"); } }); }
    // Sockel im Schatten der Theke
    b.fillStyle = lin(b, 190, FT, [[0, "rgba(8,20,40,0)"], [1, "rgba(8,20,40,.55)"]]); b.fillRect(R.x0, 190, w, FT - 190);
    theke(b, R);
    // Laibe links hinten auf der Theke
    b.fillStyle = "rgba(40,10,50,.4)"; b.beginPath(); b.ellipse(66, FT + 12, 130, 16, 0, 0, TAU); b.fill();
    laib(b, 70, FT + 16, 190, 74, ["#ffd35e", "#eda53a"], ["#b86a2e", "#a85a34"], { k: KP, lw: 6 }); laib(b, 62, FT - 56, 160, 64, ["#f4785f", "#d4453f"], ["#8d2744", "#80233f"], { k: KP, lw: 6 }); laib(b, 74, FT - 118, 116, 50, ["#fff0c4", "#e6c58a"], ["#a98360", "#9a7458"], { k: KP, lw: 6 });
  },
  mid(c, s) {
    const t = s.t, [lx, ly, f] = lampe(t);
    // Schild schwingt nach, wenn der Mantel platzt
    at(c, 134, -86, 0.02 * Math.sin(t * 1.7) + (t > PLATZ ? 0.16 * Math.sin((t - PLATZ) * 6) * Math.exp(-(t - PLATZ) * 0.9) : 0), 1, () => { for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, -8); c.lineTo(k * 34, 44); strich(c, 5, KD); } shape(c, ell(0, -8, 9), "#ffd98a", KD, 4); c.save(); c.translate(-10, 106); c.fillStyle = "rgba(6,20,30,.35)"; c.beginPath(); c.arc(-6, 12, 78, 0, TAU); c.fill(); c.restore(); c.save(); c.translate(0, 100); mauswarnung(c); c.restore(); });
    wandschatten(c, t);
    kater(c, t);
    kaesetribuene(c, t);
    glocke(c, t);
    // Lampe: Schirm, Birne, Lichtkegel
    c.save(); c.globalCompositeOperation = "lighter"; const kegel = lin(c, ly, G, [[0, "rgba(255,216,130,.36)"], [0.5, "rgba(255,200,110,.13)"], [1, "rgba(255,190,110,0)"]]); shape(c, q => { q.moveTo(lx - 86, ly); q.lineTo(lx + 86, ly); q.lineTo(lx + 560 + f * 300, G); q.lineTo(lx - 560 + f * 300, G); q.closePath(); }, kegel, null);
    c.fillStyle = "rgba(255,236,180,.75)"; for (let i = 0; i < 26; i++) { const [u, q] = K.streu(i + 3), h = ((q + t * 0.022) % 1), y = ly + 40 + h * 560, x = lx + (u * 2 - 1) * (80 + h * 420) + Math.sin(t * 0.8 + i) * 14; c.globalAlpha = Math.sin(h * Math.PI) * 0.8; c.beginPath(); c.arc(x, y, 1.6 + i % 3, 0, TAU); c.fill(); } c.restore();
    schirm(c, t);
  },
};
function schirm(c, t) {
  const [lx, ly, f] = lampe(t);
  at(c, lx, ly, -f, 1, () => {
    c.beginPath(); c.moveTo(0, -LAMPE); c.lineTo(0, -92); strich(c, 7, KD);
    K.glow(c, 0, 14, 190, "255,226,140", 0.85); shape(c, ell(0, 4, 30, 30), "#fff6cf", "#e59a2f", 4);
    const p = q => { q.moveTo(-104, 0); q.bezierCurveTo(-98, -46, -60, -74, -26, -84); q.lineTo(-20, -104); q.lineTo(20, -104); q.lineTo(26, -84); q.bezierCurveTo(60, -74, 98, -46, 104, 0); q.quadraticCurveTo(0, 22, -104, 0); q.closePath(); };
    shape(c, p, linX(c, -104, 104, [[0, "#1d8f86"], [0.35, "#4fd0b8"], [0.6, "#249a90"], [1, "#0f5c66"]]), INK, 6);
    c.beginPath(); c.moveTo(-72, -28); c.quadraticCurveTo(-56, -56, -30, -68); strich(c, 7, "rgba(255,255,255,.65)");
    shape(c, ell(0, 2, 102, 11), "#ffe9a6", INK, 5); 
  });
}
/** Thekenplatte: Steinfliesen in Perspektive, Messingkante, Lichtteich der Lampe */
function theke(b, R) {
  K.pitch(b, R, "#8f5a80", "#8f5a80", null);
  const ys = [330, 347, 367, 391, 420, 455, 497, 548, 610, 686, 790], n = 22; b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  for (let j = 0; j < ys.length - 1; j++) for (let i = -10; i < n + 10; i++) { if ((i + j) % 2) continue; const a = i * K.W / n, e = (i + 1) * K.W / n; b.fillStyle = "rgba(255,206,222,.17)"; b.beginPath(); b.moveTo(K.at3(a, ys[j]), ys[j]); b.lineTo(K.at3(e, ys[j]), ys[j]); b.lineTo(K.at3(e, ys[j + 1]), ys[j + 1]); b.lineTo(K.at3(a, ys[j + 1]), ys[j + 1]); b.fill(); }
  b.restore();
  b.save(); b.globalCompositeOperation = "soft-light"; K.glow(b, 1010, 540, 820, "255,222,140", 1, 0.34); b.restore(); K.glow(b, 1010, 520, 760, "255,206,130", 0.62, 0.3); K.glow(b, 1010, 520, 380, "255,236,180", 0.4, 0.26);
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(40,10,60,.55)"], [1, "rgba(40,10,60,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  b.fillStyle = linX(b, R.x0, 330, [[0, "rgba(30,8,60,.5)"], [1, "rgba(30,8,60,0)"]]); b.fillRect(R.x0, FT, 330 - R.x0, R.y1 - FT); b.fillStyle = linX(b, 1560, R.x1, [[0, "rgba(30,8,60,0)"], [1, "rgba(30,8,60,.4)"]]); b.fillRect(1560, FT, R.x1 - 1560, R.y1 - FT);
  K.fieldLines(b, "rgba(255,240,220,.72)", R);
  const r = K.rng(77); for (let i = 0; i < 40; i++) { const x = r(R.x0, R.x1), y = r(FT + 40, R.y1), k = r(1.6, 4); b.fillStyle = "rgba(40,10,50,.35)"; b.beginPath(); b.ellipse(x + 1, y + 2, k * 1.4, k * 0.7, 0, 0, TAU); b.fill(); b.fillStyle = "#ffd873"; b.beginPath(); b.ellipse(x, y, k * 1.2, k * 0.8, 0, 0, TAU); b.fill(); }   // Käsekrümel
  b.fillStyle = "#6e3a35"; b.fillRect(R.x0, FT - 12, R.x1 - R.x0, 14); b.fillStyle = "#e8b25a"; b.fillRect(R.x0, FT - 12, R.x1 - R.x0, 5); b.fillStyle = "#fff0b8"; b.fillRect(R.x0, FT - 12, R.x1 - R.x0, 2);
  K.front(b, R, "", "#2b0f38", "", true);
}
/** Der Schatten an der Wand verrät sie: drei Mäuse übereinander, der Hut obendrauf */
function wandschatten(c, t) {
  const k = smooth((2.75 - t) / 0.2) + smooth((t - 8.7) / 0.5); if (k <= 0.01) return;
  const f = lampe(t)[2], w = Math.sin(t * 2.1) * 0.02, x = 322 + (mannX(t) - 430) * 0.4, z = t > 1.75 && t < 2.8 ? Math.sin(t * 34) * 5 * smooth((t - 1.75) * 1.4) : 0;
  c.save(); c.globalAlpha = 0.9; K.glow(c, x + 8, 110, 250, "255,222,150", 0.66 * Math.min(1, k), 1.15); c.restore();
  const turm = q => { [[4, 280, 58, 1, 0], [-6, 166, 53, -1, w * 40], [2, 58, 49, 1, -w * 50]].forEach(([a, b, r, v, d], i) => {
    const X = a + d + z * (i - 1) * 0.7, e = Math.sin(t * 3 + i * 2) * 0.09, voll = p => { q.beginPath(); p(q); q.closePath(); q.fill(); };
    voll(ell(X, b, r, r * 0.84)); for (const s of [-1, 1]) voll(ell(X + s * r * 0.86, b - r * 0.86, r * 0.5, r * 0.66, s * (0.62 + e)));
    voll(q => { q.moveTo(X + v * r * 0.5, b - r * 0.5); q.quadraticCurveTo(X + v * r * 1.2, b - r * 0.12, X + v * r * 1.66, b + r * 0.22); q.quadraticCurveTo(X + v * r * 1.74, b + r * 0.46, X + v * r * 1.44, b + r * 0.46); q.quadraticCurveTo(X + v * r * 0.9, b + r * 0.66, X + v * r * 0.3, b + r * 0.7); });
    q.lineWidth = 3.5; for (const h of [-0.42, 0.9]) { q.beginPath(); q.moveTo(X + v * r * 1.3, b + r * 0.3); q.lineTo(X + v * r * 1.75, b + r * h); q.stroke(); }
  }); };
  at(c, x, 0, 0.03 + f * 0.4, 1, () => { for (const [d, a] of [[0, 0.28], [7, 0.54]]) { const [e, y] = flaeche(560); y.setTransform(0.9, 0, 0, 0.9, 280, 130); y.translate(0, d * 0.6); y.fillStyle = "#140a38"; y.strokeStyle = "#140a38"; turm(y); c.save(); c.globalAlpha = a * Math.min(1, k); c.drawImage(e, -280 / 0.9, -130 / 0.9, 560 / 0.9, 560 / 0.9); c.restore(); }
    c.fillStyle = `rgba(20,10,56,${0.67 * Math.min(1, k)})`; const h = Math.sin(t * 3) * 2 + (t > 1.75 && t < 2.8 ? -14 * smooth((t - 1.75)) : 0); c.beginPath(); c.moveTo(-104, 4 + h); c.quadraticCurveTo(-60, -20 + h, -58, -26 + h); c.bezierCurveTo(-60, -76 + h, -40, -92 + h, -4, -78 + h); c.bezierCurveTo(30, -94 + h, 56, -76 + h, 52, -26 + h); c.quadraticCurveTo(60, -18 + h, 106, 0 + h); c.quadraticCurveTo(0, 26 + h, -104, 4 + h); c.fill();
    c.beginPath(); c.moveTo(-50, 306); c.bezierCurveTo(-112, 326, -150, 290, -128, 246 + w * 200); c.lineWidth = 11; c.strokeStyle = `rgba(20,10,56,${0.67 * Math.min(1, k)})`; c.stroke(); }, 1);
}
/** Klingel auf der Theke: ein abgesprungener Knopf trifft sie */
function glocke(c, t) {
  const e = t - 3.02, k = e > 0 ? Math.sin(e * 30) * Math.exp(-e * 4) : 0;
  at(c, 1012, FT + 12, 0, 1, () => { c.fillStyle = "rgba(40,10,50,.45)"; c.beginPath(); c.ellipse(-6, 4, 62, 11, 0, 0, TAU); c.fill(); shape(c, K.box(-50, -14, 100, 18, 8), "#5b2a4a", KP, 5); c.rotate(k * 0.09); const p = q => { q.moveTo(-42, -14); q.bezierCurveTo(-42, -68, 42, -68, 42, -14); q.closePath(); }; shape(c, p, linX(c, -42, 42, [[0, "#b56f2a"], [0.55, "#ffd66b"], [0.75, "#fff3b8"], [1, "#e39a35"]]), KP, 5); shape(c, K.box(-6, -68, 12, 14, 4), "#ffe08a", KP, 4); });
  if (e > 0 && e < 0.7) { c.save(); c.globalAlpha = 1 - smooth(e / 0.7); for (const q of [-1, 1]) for (const r of [66, 86]) { c.beginPath(); c.arc(1012, FT - 30, r + e * 40, q > 0 ? -0.6 : Math.PI - 0.5, q > 0 ? 0.5 : Math.PI + 0.6); strich(c, 7, "#ffe9a6"); } c.restore(); }
}
/** Riesenkäse als Tribüne: Aus den Löchern schauen Mäuse zu, ducken sich, wenn der Kater guckt, und jubeln */
const LOECHER = [[-112, -150, 34, 0], [-30, -112, 38, 1], [66, -158, 32, 2], [122, -88, 36, 0], [-98, -56, 32, 2], [30, -40, 27, 1]];
function kaesetribuene(c, t) {
  const y = FT + 20, x = 1432;
  c.fillStyle = "rgba(40,10,50,.42)"; c.beginPath(); c.ellipse(x + 30, FT + 18, 220, 24, 0, 0, TAU); c.fill();
  K.blit(c, K.layer("maeuse-kaese", x - 215, y - 270, x + 215, y + 20, b => {
    const p = q => { q.moveTo(x - 186, y - 210); q.lineTo(x - 186, y - 22); q.bezierCurveTo(x - 186, y + 14, x + 186, y + 14, x + 186, y - 22); q.lineTo(x + 186, y - 210); q.closePath(); };
    shape(b, p, linX(b, x - 186, x + 186, [[0, "#ffe07a"], [0.35, "#ffc83f"], [0.75, "#f0a02c"], [1, "#c9702a"]]), KP, 7);
    shape(b, ell(x, y - 210, 186, 42), lin(b, y - 252, y - 168, [[0, "#ffd45c"], [1, "#fff0a8"]]), KP, 7); shape(b, ell(x - 56, y - 216, 24, 8), "#e9a93a", null); shape(b, ell(x + 60, y - 200, 18, 6), "#e9a93a", null);
    b.beginPath(); b.moveTo(x - 172, y - 190); b.lineTo(x - 172, y - 34); strich(b, 8, "rgba(255,255,255,.6)");
    for (const [a, d, r] of LOECHER) { shape(b, ell(x + a, y + d, r + 5, r * 0.94 + 5), "#ffe693", null); shape(b, ell(x + a, y + d, r, r * 0.94), "#7a3a2c", KP, 5); shape(b, ell(x + a + 3, y + d + 5, r - 7, r * 0.94 - 9), "#4a1f35", null); }
  }));
  const angst = smooth((t - 1.7) / 0.25) * smooth((2.85 - t) / 0.2), jub = smooth((t - 2.8) / 0.25) * (1 - smooth((t - 7.4) / 0.4)), voll = Math.max(jub, 0);
  LOECHER.forEach(([a, d, r, f], i) => {
    const hx = x + a, hy = y + d, k = Math.max(0, (0.42 + 0.1 * Math.sin(t * 1.4 + i * 1.7)) * (1 - angst) * (1 - voll) + voll * (0.68 + 0.13 * Math.sin(t * 9 + i * 1.3))), blick = clamp((ballort(t)[0] - hx) / 500, -1, 1);
    if (angst > 0.5 && i % 2 === 0) { for (const s of [-1, 1]) shape(c, ell(hx + s * 8, hy + 2, 5, 6.5), "#fff", null); return; }
    if (k < 0.05) return;
    c.save(); c.beginPath(); c.rect(hx - 90, hy - 130, 180, 130); c.ellipse(hx, hy, r - 1, r * 0.94 - 1, 0, 0, TAU); c.clip();
    at(c, hx, hy + r * 1.25 - k * r * 1.05, Math.sin(t * 4.5 + i) * 0.07 * voll, r * 0.8, () => {
      if (voll > 0.5 && i !== 5) { const w = Math.sin(t * 9 + i) * 0.35; arm(c, [0.7, 0.5], [1.2, 0.3], [1.15, -0.4], f, 0.2, 0.22); at(c, 1.15, -0.4, w, 1, () => { c.beginPath(); c.moveTo(0, 0.2); c.lineTo(0, -1.6); strich(c, 0.16, INK); shape(c, K.poly([[0, -1.65], [1.05, -1.25], [0, -0.8]]), FARBE[i % 3], INK, 0.13); }); }
      maus(c, { f, m: voll > 0.5 ? "happy" : "", l: 0.17, barthaar: [], blick: [blick, 0.4], t: t + i }); });
    c.restore();
    c.beginPath(); c.ellipse(hx, hy, r, r * 0.94, 0, 0.12, Math.PI - 0.12); strich(c, 5, KP);
  });
}
/** Kater hinter der Theke: schläfrig, misstrauisch, dann mit Hut und fremdem Schnurrbart, am Ende muss er niesen */
function kater(c, t) {
  const BR = "#4c1f2c", X = 690;
  const hx = kf(t, [[1.5, 0], [2.3, -34], [2.62, -34], [2.84, 14], [6.6, 10], [7.4, -20], [8.0, 0], [8.4, 14], [8.54, -40], [9.0, 0]]);
  const hy = 168 + Math.sin(t * 1.7) * 4 + kf(t, [[1.5, 0], [2.3, 34], [2.62, 34], [2.84, -26], [3.5, -8], [4.0, -8], [4.1, 18], [4.34, 0], [7.8, 0], [8.4, -34], [8.54, 52], [8.8, 30], [9.4, 0]]);
  const rot = kf(t, [[1.4, 0], [2.3, -0.13], [2.62, -0.13], [2.84, 0.03], [4.1, 0.04], [5.2, 0.09], [6.4, 0.08], [7.4, -0.07], [8.0, 0], [8.4, 0.1], [8.54, -0.16], [9.2, 0]]);
  const auf = kf(t, [[0, 0.5], [1.4, 0.5], [2.0, 0.62], [2.6, 0.62], [2.76, 1], [6.8, 0.95], [7.6, 0.7], [8.1, 0.5], [8.36, 0.02], [8.7, 0.02], [9.2, 0.45], [9.9, 0.5]]), schreck = smooth((t - 2.62) / 0.12) * smooth((7.6 - t) / 0.6), niest = smooth((t - 8.44) / 0.08) * smooth((8.85 - t) / 0.2), luft = smooth((t - 7.95) / 0.35) * smooth((8.5 - t) / 0.06);
  const schiel = smooth((t - 3.2) / 0.1) * smooth((4.15 - t) / 0.12), ziel = t > 3.7 && t < 5.2 ? hose3(t) : ballort(t), bx = clamp((ziel[0] - X) / 620, -1, 1), by = clamp((ziel[1] - 200) / 330, -1, 1);
  // Körper: Hemd und Schürze
  c.save(); c.beginPath(); c.rect(X - 320, -330, 640, FT + 330); c.clip();
  shape(c, q => { q.moveTo(X - 178, FT + 60); q.bezierCurveTo(X - 182, 230, X - 120, 176, X, 172); q.bezierCurveTo(X + 120, 176, X + 182, 230, X + 178, FT + 60); q.closePath(); }, linX(c, X - 180, X + 180, [[0, "#b9a9c9"], [0.6, "#fff6ea"], [1, "#ffe9bd"]]), BR, 7);
  shape(c, q => { q.moveTo(X - 96, 214); q.lineTo(X + 96, 214); q.lineTo(X + 128, FT + 60); q.lineTo(X - 128, FT + 60); q.closePath(); }, linX(c, X - 120, X + 120, [[0, "#7d1c46"], [0.7, "#cf3a55"], [1, "#f0705c"]]), BR, 6);
  ecke(c, X + 4, 318, 0.62, ["#ffd23f", "#f0a02c", "#ffe88f"], BR);
  // Kopf
  c.save(); c.translate(X + hx, hy); c.rotate(rot); c.scale(0.9 + 0.05 * niest, 0.9 - 0.06 * niest);
  const oa = kf(t, [[1.4, 0], [1.9, 0.12], [2.62, 0.12], [2.8, -0.16], [4, -0.1], [8.2, 0], [8.5, 0.3], [9, 0]]) + Math.max(0, Math.sin(t * 2.3)) ** 14 * 0.15;
  for (const d of [-1, 1]) at(c, d * 88, -74, d * oa, 1, () => { shape(c, q => { q.moveTo(-d * 52, 20); q.quadraticCurveTo(d * 6, -60, d * 38, -92); q.quadraticCurveTo(d * 58, -30, d * 46, 44); q.closePath(); }, d > 0 ? "#ffb050" : "#e07c32", BR, 7); shape(c, q => { q.moveTo(-d * 20, 6); q.quadraticCurveTo(d * 10, -36, d * 28, -60); q.quadraticCurveTo(d * 40, -16, d * 32, 24); q.closePath(); }, "#ffb0a2", null); });
  const kopf = q => { q.moveTo(0, -112); q.bezierCurveTo(92, -114, 150, -58, 152, 8); q.bezierCurveTo(166, 40, 150, 62, 128, 78); q.bezierCurveTo(92, 118, 40, 124, 0, 122); q.bezierCurveTo(-40, 124, -92, 118, -128, 78); q.bezierCurveTo(-150, 62, -166, 40, -152, 8); q.bezierCurveTo(-150, -58, -92, -114, 0, -112); q.closePath(); };
  shape(c, kopf, linX(c, -150, 150, [[0, "#d06a2c"], [0.35, "#f7993f"], [0.8, "#ffb356"], [1, "#ffd07a"]]), BR, 7);
  inside(c, kopf, () => { c.fillStyle = "#c95f28"; for (const [a, w, h] of [[-38, 15, 52], [0, 19, 66], [38, 15, 52]]) { c.beginPath(); c.roundRect(a - w / 2, -122, w, h, 8); c.fill(); } for (const d of [-1, 1]) for (const e of [-6, 24]) { c.beginPath(); c.roundRect(d > 0 ? 112 : -166, e, 54, 13, 6); c.fill(); } shape(c, q => { q.ellipse(-32, 66, 52, 40, 0, 0, TAU); q.ellipse(32, 66, 52, 40, 0, 0, TAU); q.ellipse(0, 100, 44, 30, 0, 0, TAU); }, "#fff1dc", null); c.fillStyle = "rgba(90,20,60,.22)"; c.beginPath(); c.moveTo(-170, -130); c.lineTo(-92, -130); c.bezierCurveTo(-140, -20, -120, 70, -50, 130); c.lineTo(-170, 130); c.fill(); });
  shape(c, kopf, null, BR, 7); c.beginPath(); c.moveTo(70, -92); c.bezierCurveTo(118, -76, 138, -44, 141, 0); strich(c, 8, "rgba(255,244,190,.85)");
  for (const d of [-1, 1]) for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(d * 78, 60 + k * 12); c.quadraticCurveTo(d * 120, 52 + k * 20, d * 178, 50 + k * 26 - schreck * 16); strich(c, 4, BR); }
  // Augen
  const gr = 36 + schreck * 6;
  for (const d of [-1, 1]) {
    const e = ell(d * 60, -16, gr, gr * 1.06);
    if (auf < 0.1) { c.beginPath(); if (niest > 0.2) { c.moveTo(d * 86, -32); c.lineTo(d * 40, -14); c.lineTo(d * 86, 2); } else c.arc(d * 60, -26, 28, 0.3, Math.PI - 0.3); strich(c, 8, BR); continue; }
    shape(c, e, "#efffa8", BR, 6); inside(c, e, () => { shape(c, ell(d * 60, -46, gr * 1.1, 22), "rgba(70,90,40,.28)", null); const px = d * 60 + mix(bx * 15, -d * 17, schiel), py = -16 + mix(by * 13, 17, schiel); shape(c, ell(px, py, mix(9, 19, schreck * 0.75), mix(25, 23, schreck)), "#1d1030", null); shape(c, ell(px + 6, py - 10, 6), "#fff", null); shape(c, ell(px - 5, py + 9, 3), "#fff", null); if (auf < 0.97) { const h = (1 - auf) * 2 * gr * 1.06; shape(c, q => { q.moveTo(d * 60 - 60, -90); q.lineTo(d * 60 + 60, -90); const u = -16 - gr * 1.06 + h, s = t > 1.6 && t < 2.7 ? 12 * smooth((t - 1.6) * 2) : 0; q.lineTo(d * 60 + 60, u - d * s); q.quadraticCurveTo(d * 60, u + 8, d * 60 - 60, u + d * s); q.closePath(); }, "#e8852f", BR, 6); } }); shape(c, e, null, BR, 6);
  }
  if (schreck > 0.3) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 34, -76 - schreck * 8); c.quadraticCurveTo(d * 58, -96 - schreck * 8, d * 84, -78 - schreck * 6); strich(c, 9, BR); }
  // Mund, Nase
  const o = Math.max(schreck * (0.75 + 0.25 * smooth((4.4 - t))), luft * 0.8, niest);
  if (o > 0.12) { const p = ell(0, 76 + o * 4, 15 + o * 12 + niest * 10, 6 + o * 20); shape(c, p, "#7d1c3a", BR, 5); inside(c, p, () => shape(c, ell(0, 98 + o * 6, 20, 14), "#ff7f92", null)); }
  else { c.beginPath(); c.moveTo(0, 48); c.quadraticCurveTo(-3, 70, -28, 66); c.moveTo(0, 48); c.quadraticCurveTo(3, 70, 28, 66); strich(c, 5, BR); }
  at(c, 0, 36, 0, 1 + luft * 0.15 * Math.sin(t * 24), () => { shape(c, q => { q.moveTo(-19, -9); q.quadraticCurveTo(0, -16, 19, -9); q.quadraticCurveTo(14, 8, 0, 13); q.quadraticCurveTo(-14, 8, -19, -9); q.closePath(); }, "#ff7f8f", BR, 5); shape(c, ell(-6, -6, 5, 2.6), "rgba(255,255,255,.8)", null); });
  if (t >= 3.3 && t < 8.52) at(c, 0, 58, 0.05 + luft * 0.08 * Math.sin(t * 24), 84, () => sticker(c, 0.07, 1.4, z => bart(z), licht(t, X, 160)), 84);
  if (t >= 4.0 && t < 8.52) { const e = t - 4.0, q = Math.sin(e * 16) * Math.exp(-e * 5) * 0.16; at(c, 2, -124, -0.1 + q * 0.4, 1, () => at(c, 0, 0, 0, 108 * (1 + q), () => sticker(c, 0.06, 2, z => hut(z), licht(t, X, 0)), 108 * (1 - q))); }
  c.restore(); c.restore();
  // Arme und Pfoten: ruhig auf der Theke, im Schreck hoch
  const ho = smooth((t - 2.62) / 0.16) * smooth((4.5 - t) / 0.45), putz = smooth((t - 8.75) / 0.2) * smooth((9.7 - t) / 0.3);
  for (const d of [-1, 1]) {
    const w = Math.sin(t * 7 + d) * 5 * ho, px = X + d * mix(132, 226, ho) - (d < 0 ? putz * -100 : 0), py = mix(FT - 4, 128 + w, ho) - (d < 0 ? putz * 128 + putz * Math.sin(t * 14) * 8 : 0) - (d > 0 ? Math.max(0, Math.sin(t * 1.1)) ** 12 * 16 * (1 - ho) : 0);
    c.save(); c.beginPath(); c.rect(X - 400, -330, 800, FT + 330 - 4); c.clip(); c.lineCap = "round"; c.beginPath(); c.moveTo(X + d * 146, 268); c.quadraticCurveTo(X + d * mix(190, 250, ho), mix(330, 280, ho), px + d * 2, py + 30 * ho + 6); strich(c, 74, BR); strich(c, 60, d > 0 ? "#fff3dc" : "#cdbdd4"); c.restore();
    at(c, px, py, d * mix(0, 0.22, ho), 1, () => { if (ho < 0.5) { c.fillStyle = "rgba(40,10,50,.4)"; c.beginPath(); c.ellipse(-8, 26 + (FT - 4 - py), 50, 9, 0, 0, TAU); c.fill(); } shape(c, K.box(-42, -26, 84, 52 + ho * 12, 26), lin(c, -26, 30, [[0, "#ffd9a0"], [0.5, "#fff1dc"], [1, "#e6c3b4"]]), BR, 6); for (const k of [-14, 14]) { c.beginPath(); c.moveTo(k, ho > 0.5 ? -24 : 26); c.lineTo(k, ho > 0.5 ? -8 : 8); strich(c, 4.5, BR); } if (ho > 0.5) { shape(c, ell(0, 12, 17, 13), "#ff9fa8", null); for (const k of [-24, 0, 24]) shape(c, ell(k, -8, 7), "#ff9fa8", null); } });
  }
  // Niesen: Luftstoß nach links
  if (niest > 0.02) { c.save(); c.globalAlpha = niest; for (let i = 0; i < 6; i++) { const u = clamp((t - 8.46) / 0.4, 0, 1), y = 232 + i * 14; c.beginPath(); c.moveTo(610 - u * 60 - i % 2 * 26, y + i * 4); c.lineTo(500 - u * 150 - (i % 3) * 30, y + 40 + i * 16); strich(c, 9 - i % 3 * 2, "#fff"); } c.restore(); }
}

// ---------- Figuren im Spiel ----------
/** Schlagschatten auf der Theke: Umriss (Einheiten der Figur, Füße bei 0) fällt von der Lampe weg nach hinten */
function schlag(c, t, x, y, form, a = 0.56) {
  const l = lampe(t), k = clamp((x - l[0]) / 480, -1.4, 1.4), h = Math.max(0, G - y), g = G + 6;
  c.save(); c.beginPath(); c.rect(-400, FT, 2600, 500); c.clip(); c.translate(x + k * h * 0.42, g - h * 0.16); c.transform(1, 0, -k * 0.95, 0.42, 0, 0); c.fillStyle = `rgba(38,8,62,${a * (1 - Math.min(0.55, h / 900))})`; c.beginPath(); form(c); c.fill(); c.restore();
  c.fillStyle = `rgba(30,6,50,${0.34 * (1 - Math.min(0.85, h / 260))})`; c.beginPath(); c.ellipse(x, g, 58, 9, 0, 0, TAU); c.fill();                     // Berührungsschatten
}
const kreise = l => q => l.forEach(([x, y, r, s = r]) => { q.moveTo(x + r, y); q.ellipse(x, y, r, s, 0, 0, TAU); });
const mausform = r => q => { kreise([[0, -r * 1.2, r, r * 0.92], [r * 0.1, -r * 0.18, r * 0.5, r * 0.2]])(q); for (const s of [-1, 1]) { q.moveTo(s * r * 0.7 + r * 0.42, -r * 2.0); q.ellipse(s * r * 0.7, -r * 2.0, r * 0.42, r * 0.68, 0, 0, TAU); } q.moveTo(-r * 0.6, -r * 0.9); q.quadraticCurveTo(-r * 1.6, -r * 0.3, -r * 2.2, -r * 1.1); q.quadraticCurveTo(-r * 1.6, -r * 0.05, -r * 0.5, -r * 0.6); q.closePath(); };
/** Schweif: folgt genau dem Weg, den die Maus gelaufen ist */
function schweif(c, t, wo, col, w, dauer, ab, bis) {
  const e = Math.min(t, bis), s = Math.max(ab, t - dauer); if (e - s < 0.03) return; const N = 34, P = []; for (let i = 0; i <= N; i++) P.push(wo(mix(s, e, i / N)));
  const aus = smooth((bis + 0.35 - t) / 0.35); if (aus <= 0) return;
  const band = (br, dy) => q => { const l = [], r = []; P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], z = P[Math.min(N, i + 1)], g = Math.atan2(z[1] - a[1], z[0] - a[0]), h = br * smooth(i / N * 1.4) ** 0.8; l.push([x - Math.sin(g) * (h + dy), y + Math.cos(g) * (h + dy)]); r.unshift([x + Math.sin(g) * (h - dy), y - Math.cos(g) * (h - dy)]); }); [...l, ...r].forEach(p => q.lineTo(...p)); q.closePath(); };
  c.save(); c.globalAlpha = 0.5 * aus; shape(c, band(w * 1.45, 0), "#fff", null); c.globalAlpha = aus; shape(c, band(w, 0), col, null); c.globalAlpha = 0.65 * aus; shape(c, band(w * 0.22, -w * 0.42), "#fff", null); c.restore();
}
const schuh = (z, x, y, g, col, rot = 0) => { z.save(); z.translate(x, y); z.scale(0.01, 0.01); K.drawWornShoe(z, undefined, 0, 0, g * 100, 1, col, rot, 0); z.restore(); };
/** Eine Maus im Spiel: x,y Kopfmitte, r Radius, dir Laufrichtung; q wie maus() dazu arme "lauf" | "hoch" | "halt", fuss Drehung, dehn Streckung */
function spielmaus(c, t, x, y, r, dir, rot, q) {
  const d = q.dehn || 0;
  at(c, x, y, rot, 1, () => at(c, 0, 0, 0, dir * r * (1 + d), () => sticker(c, 0.085, 2.6, z => {
    const w = Math.sin(t * 9 + (q.f || 0)) * 0.12, l = Math.sin(t * 22 + (q.f || 0) * 2);
    schwanz(z, [-0.7, 0.5, -1.3, 0.9 + w, -1.5, 0.15 - w, -1.95, 0.35 + w, -2.2, 0.45 + w, -2.35, 0.05, -2.15, -0.1], 0.15);
    if (q.arme === "hoch") for (const s of [-1, 1]) arm(z, [s * 0.7, 0.45], [s * 1.35, 0.35], [s * 1.5, -0.45 + w * s], q.f, 0.22, 0.24);
    if (q.arme === "lauf") { arm(z, [0.75, 0.5], [1.25, 0.75], [1.4, 0.35 + l * 0.3], q.f, 0.2, 0.22); arm(z, [-0.75, 0.5], [-1.2, 0.75], [-1.35, 0.4 - l * 0.3], q.f, 0.2, 0.22); }
    maus(z, { l: 0.125, t, ...q });
    if (q.arme === "halt") for (const s of [-1, 1]) arm(z, [s * 0.86, 0.3], [s * 1.75, -0.7], [s * 1.12, -1.86], q.f, 0.23, 0.24);
    schuh(z, q.schuh?.[0] ?? 0.12, q.schuh?.[1] ?? 1.02, 0.42, q.col, q.fuss ?? 0);
  }, licht(t, x, y), "255,232,150"), r * (1 - d)));
}
/** Leerer Mantel in der Luft: Ärmel flattern, Futter blitzt, Gürtel fliegt. Einheit = halbe Breite */
function mantel(c, t) {
  const w = i => Math.sin(t * 5.5 + i * 1.3) * 0.07, a1 = Math.sin(t * 4.2) * 0.14;
  for (const s of [-1, 1]) at(c, s * 0.58, -0.6, 0, 1, () => { // Ärmel: Hände hoch, aber keine Hände drin
    c.scale(s, 1); c.rotate(-0.62 + a1 * s + w(s)); const p = q => { q.moveTo(-0.14, -0.2); q.bezierCurveTo(0.3, -0.5 + w(2), 0.6, -0.36, 0.98, -0.33); q.lineTo(1.02, 0.32); q.bezierCurveTo(0.7, 0.2, 0.42, 0.24 + w(3), 0.16, 0.46); q.closePath(); };
    shape(c, p, lin(c, -0.35, 0.35, [[0, s > 0 ? "#ffe9b4" : BEIGE[0]], [1, s > 0 ? BEIGE[1] : BEIGE[2]]]), INK, 0.08);
    for (const [x, y] of [[0.36, 0.2]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 0.06, y - 0.16, x + 0.02, y - 0.26); strich(c, 0.045, "rgba(120,70,40,.55)"); }
    shape(c, ell(1.06, 0, 0.13, 0.34), "#4a2038", INK, 0.07); c.beginPath(); c.ellipse(1.07, 0.03, 0.06, 0.22, 0, 0, TAU); c.fillStyle = "#8a4660"; c.fill();
    shape(c, q => { q.moveTo(0.76, -0.37); q.lineTo(1.0, -0.37); q.quadraticCurveTo(0.9, 0, 1.02, 0.37); q.lineTo(0.78, 0.36); q.quadraticCurveTo(0.68, 0, 0.76, -0.37); q.closePath(); }, s > 0 ? "#fff0c9" : BEIGE[1], INK, 0.06); shape(c, ell(0.86, -0.2, 0.045), "#7b4a2a", INK, 0.03);
  });
  const saum = [[-1.16, 1.0 + w(0)], [-0.8, 1.16 + w(1)], [-0.42, 1.0 + w(2)]], p = q => { q.moveTo(-0.34, -0.94); q.quadraticCurveTo(-0.7, -0.9, -0.8, -0.62); q.bezierCurveTo(-0.82, 0, -1.0, 0.5, ...saum[0]); q.quadraticCurveTo(-0.98, 1.2 + w(3), ...saum[1]); q.quadraticCurveTo(-0.6, 0.98 + w(4), ...saum[2]); q.lineTo(0.44, 1.06 + w(5)); q.quadraticCurveTo(0.62, 1.22 + w(6), 0.84, 1.08 + w(7)); q.quadraticCurveTo(1.0, 1.0, 1.18, 1.1 + w(8)); q.bezierCurveTo(1.02, 0.5, 0.82, 0, 0.8, -0.62); q.quadraticCurveTo(0.7, -0.9, 0.34, -0.94); q.closePath(); };
  shape(c, p, linX(c, -1, 1, [[0, BEIGE[2]], [0.3, BEIGE[1]], [1, "#ffe9b4"]]), INK, 0.08);
  inside(c, p, () => {
    shape(c, q => { q.moveTo(-0.26, -1); q.lineTo(0.26, -1); q.quadraticCurveTo(0.2, 0, 0.5, 1.4); q.lineTo(-0.5, 1.4); q.quadraticCurveTo(-0.2, 0, -0.26, -1); q.closePath(); }, "#6a3150", INK, 0.07);
    c.save(); c.beginPath(); c.moveTo(-0.22, -1); c.lineTo(0.22, -1); c.quadraticCurveTo(0.17, 0, 0.46, 1.4); c.lineTo(-0.46, 1.4); c.quadraticCurveTo(-0.17, 0, -0.22, -1); c.clip(); futter(c, -0.6, -1, 0.6, 1.4); c.fillStyle = "rgba(30,8,40,.4)"; c.fillRect(-0.6, -1, 1.2, 0.5); c.restore();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.82, -0.3); c.quadraticCurveTo(s * 0.7, 0.3, s * 0.92, 1.1); strich(c, 0.05, "rgba(120,70,40,.5)"); at(c, s * 0.66, 0.42, s * -0.1, 1, () => { shape(c, K.box(-0.19, -0.08, 0.38, 0.16, 0.04), BEIGE[0], INK, 0.05); }); }
    c.setLineDash([0.08, 0.06]); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.33, -0.4); c.quadraticCurveTo(s * 0.34, 0.2, s * 0.6, 1.2); strich(c, 0.03, BEIGE[2]); } c.setLineDash([]);
  });
  shape(c, p, null, INK, 0.08);
  // Gürtel
  for (const s of [-1, 1]) { const g = () => { c.beginPath(); c.moveTo(s * 0.78, 0.08); c.bezierCurveTo(s * 1.1, 0.16 + w(s), s * 1.2, 0.5 + w(s + 2) * 2, s * 1.56, 0.36 + w(s + 4) * 3); }; g(); strich(c, 0.23, INK); g(); strich(c, 0.13, BEIGE[2]); } shape(c, K.box(-1.68, 0.24 + w(3) * 3, 0.24, 0.24, 0.05), "#ffd23f", INK, 0.06);
  // Kragen mit Naht, Schulterklappen
  for (const s of [-1, 1]) { shape(c, q => { q.moveTo(s * 0.2, -1.02); q.lineTo(s * 0.5, -1.22); q.quadraticCurveTo(s * 0.74, -0.9, s * 0.66, -0.42); q.lineTo(s * 0.4, -0.52); q.lineTo(s * 0.36, -0.12); q.closePath(); }, s > 0 ? "#fff0c9" : BEIGE[0], INK, 0.075); }
  for (const [y, k] of [[0.02, 1], [0.34, 1]]) shape(c, ell(-0.36 - y * 0.12, y, 0.07), "#7b4a2a", INK, 0.045);
}
/** Mantel als Haufen auf dem Boden, 0,0 = Mitte unten; luft bläht ihn auf */
function haufen(c, luft = 0) {
  const p = c => { c.moveTo(-1.16, 0.02); c.bezierCurveTo(-1.3, -0.3, -0.96, -0.36 - luft * 0.4, -0.84, -0.56 - luft * 0.5); c.bezierCurveTo(-0.7, -0.86 - luft * 0.5, -0.46, -0.72 - luft * 0.6, -0.34, -0.92 - luft * 0.5); c.lineTo(0.3, -0.96 - luft * 0.5); c.bezierCurveTo(0.5, -0.74 - luft * 0.6, 0.72, -0.8 - luft * 0.4, 0.82, -0.52 - luft * 0.4); c.bezierCurveTo(0.9, -0.3 - luft * 0.4, 1.24, -0.32, 1.16, 0.0); c.quadraticCurveTo(0.8, 0.14, 0.5, 0.04); c.quadraticCurveTo(0, 0.18, -0.5, 0.06); c.quadraticCurveTo(-0.9, 0.16, -1.16, 0.02); c.closePath(); };
  shape(c, c => { c.moveTo(0.6, -0.36); c.bezierCurveTo(1.1, -0.44, 1.4, -0.3, 1.74, -0.1); c.lineTo(1.6, 0.16); c.quadraticCurveTo(1.1, 0.02, 0.7, 0.06); c.closePath(); }, BEIGE[1], INK, 0.07); shape(c, ell(1.68, 0.03, 0.1, 0.16, 0.5), "#6d3f63", INK, 0.055);
  shape(c, p, lin(c, -0.9, 0.1, [[0, "#fff0c9"], [0.35, BEIGE[0]], [0.65, BEIGE[1]], [1, BEIGE[2]]]), INK, 0.07);
  for (const q of [[-0.8, -0.3, -0.5, -0.24, -0.4, 0.0], [0.7, -0.4, 0.46, -0.2, 0.52, -0.02], [-0.5, -0.56, -0.2, -0.44, -0.12, -0.12]]) { c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(...q.slice(2)); strich(c, 0.055, BEIGE[2]); }
  c.save(); c.translate(0, -luft * 0.5); shape(c, ell(0, -0.9, 0.36, 0.13), "#4a2f4f", INK, 0.06);
  for (const k of [-1, 1]) shape(c, c => { c.moveTo(k * 0.34, -0.94); c.lineTo(k * 0.64, -1.14); c.lineTo(k * 0.72, -0.62); c.lineTo(k * 0.1, -0.42); c.closePath(); }, "#fff0c9", INK, 0.065); c.restore();
  for (const y of [-0.3, -0.08]) shape(c, ell(0.12, y, 0.065), "#7b4a2a", INK, 0.04);
}
/** Staubwolke, die auseinanderläuft: e = Alter in Sekunden */
function staub(c, x, y, e, g = 1, n = 5) { if (e <= 0 || e > 0.6) return; const u = e / 0.6; c.save(); c.globalAlpha = 1 - u * u; for (let i = 0; i < n; i++) { const s = n > 1 ? i / (n - 1) * 2 - 1 : 0, r = (17 + (i * 7) % 11) * g * (0.5 + 0.7 * K.eo(u)); const a = x + s * (30 + 86 * K.eo(u)) * g, b = y - r * 0.6 - (1 - Math.abs(s)) * 22 * g * u; shape(c, ell(a, b, r, r * 0.86), "#cbb6e2", null); shape(c, ell(a + r * 0.12, b - r * 0.16, r * 0.8, r * 0.68), "#fff4ec", null); } c.restore(); }
const RM = 86, MY = 498;   // Radius und Mitte des falschen Mannes
/** Der ganz normale Fußballer */
function mann(c, t) {
  const spaet = t > 8, x = mannX(t), v = spaet ? 0 : tempo(q => [mannX(q), 0], t)[0], geh = Math.min(1, Math.abs(v) / 60), zapp = spaet ? 0 : smooth((t - 1.75) / 0.8), z = zapp * Math.sin(t * 38) * 0.03, pop = spaet ? kf(t, [[8.0, 0], [8.14, 1.12], [8.24, 0.95], [8.34, 1], [9.02, 1], [9.1, 0.93], [9.24, 1.02], [9.36, 1]]) : 1;
  if (pop <= 0.02) return;
  const y = MY - Math.abs(Math.sin(t * 8)) * 12 * geh + zapp * Math.abs(Math.sin(t * 12)) * -5, bauch = 1 + zapp * (0.05 + 0.05 * Math.sin(t * 17)), guck = spaet ? 0.0 : Math.max(kf(t, [[0.5, 0], [0.75, 1], [1.35, 1], [1.55, 0]]), zapp);
  at(c, x, G, z + geh * 0.05 * Math.sin(t * 8), 1, () => at(c, 0, y - G, 0, RM * bauch, () => sticker(c, 0.08, 2.9, q => { q.translate(0, 0.16); q.scale(0.86, 0.86); schuh(q, 0.1, 1.98, 0.52, "#ff6b1a", geh * 0.25 * Math.sin(t * 8)); figur(q, "", { t, hub: spaet ? (t < 9.1 ? 0 : Math.exp(-(t - 9.1) * 7) * 0.1) : zapp * (0.16 + 0.1 * Math.sin(t * 15)), raus: guck, mrot: zapp * 0.1 * Math.sin(t * 21), ohneHut: spaet && t < 9.1, ohneBart: spaet && t < 9.0 }, 0); }, licht(t, x, y)), RM * pop * (2 - bauch) ** 0.6));
}
const superbild = {
  zeit: 3.62, arena: "kaeseladen", chars: ["idee", "tank"],
  lage: t => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: -1600, y: 500, vx: 0, vy: 0, alpha: 0 }, stand: t > 5.75 ? [3, 1] : [2, 1], obs: [] }),
  hinten(c, s) {
    const t = s.t, da = t < PLATZ || t > 8.05, g = gegner(t), b = ballort(t);
    if (da) schlag(c, t, mannX(t), G, kreise([[0, -110, 100, 84], [0, -210, 72, 66], [-80, -285, 46], [80, -285, 46], [0, -290, 74, 56], [0, -20, 110, 26]]));
    schlag(c, t, g[0], g[1] + RG * 1.12, kreise([[0, -RG, RG], [0, -10, 46, 16]]));
    if (t > PLATZ + 0.02 && t < 7.8) for (const [f, r, e] of [[chef, R1, 7.5], [klein, R2, 7.1], [hose3, R3, 7.75]]) { if (t < e) { const p = f(t); schlag(c, t, p[0], p[1] + r * 1.2, mausform(r)); } }
    schlag(c, t, b[0], b[1] + 32, kreise([[0, -32, 32]]), 0.36);
    if (t > 2.7 && t < 4.6) { const m = mantelort(t); schlag(c, t, m[0], m[1] + 110, kreise([[0, -110, 100, 110], [-110, -190, 60, 30], [110, -190, 60, 30]]), 0.34); }
    if (t >= 4.5 && t < 8.1) { schlag(c, t, 430, G, kreise([[0, -40, 128, 60]]), 0.4); }
  },
  ganzvorn(c, s) { volant(c, s.t); },
  vorn(c, s) {
    const t = s.t, k = t - PLATZ, L0 = (x, y) => licht(t, x, y);
    if (t < PLATZ || t > 8.0) mann(c, t);
    if (k > 0 && k < 0.42) { // Platz: Stern aus Licht und Fetzen
      const u = K.eo(k / 0.42); c.save(); c.globalAlpha = 1 - (k / 0.42) ** 2; shape(c, K.star(430, 470, 90 + 190 * u, 60 + 90 * u, 12, k), "#fff3c0", null); shape(c, K.star(430, 470, 60 + 130 * u, 40 + 60 * u, 12, -k), "#ffd23f", null); c.restore();
    }
    // Spuren in den Farben der Schuhe
    schweif(c, t, hose3, FARBE[0], 15, 1.0, 2.66, 3.68); schweif(c, t, q => [klein(q)[0], klein(q)[1] + 18], FARBE[1], 13, 1.0, 2.64, 3.5); schweif(c, t, q => [chef(q)[0], chef(q)[1] + 52], FARBE[2], 15, 1.0, 2.64, 3.5);
    schweif(c, t, hose3, FARBE[0], 13, 0.4, 4.98, 5.46);
    // Mantel
    if (k > 0 && t < 4.56) { const [x, y, r, g] = mantelort(t); const u = kf(t, [[4.36, 0], [4.56, 1]]), q = mix(1, 0.42, u * u); at(c, x, mix(y, G + 8 - 140 * g * q, u), r * (1 - u), 128 * g * mix(1, 1.08, u), () => sticker(c, 0.055, 2, z => mantel(z, t), L0(x, y)), 128 * g * q); }
    else if (t >= 4.56 && t < 8.12) { const e = t - 4.56, d = Math.sin(e * 14) * Math.exp(-e * 6) * 0.16, l = smooth((t - 7.12) / 0.12) * (0.35 + 0.3 * Math.abs(Math.sin(t * 13))), h = smooth((t - 7.9) / 0.2) * 0.3; at(c, 430, G + 10, l * 0.07 * Math.sin(t * 19), 112 * (1 + d), () => sticker(c, 0.06, 2.1, z => haufen(z, l + h), L0(430, 600)), 112 * (1 - d)); }
    // Maske: fliegt, landet, lehnt am Mantel, springt zurück ins Gesicht
    if (k > 0 && t < 8.1) { const [x, y] = maskenort(t), r = kf(t, [[2.6, 0.05], [3.1, -1.4], [3.62, -0.42], [3.78, -0.1], [3.98, -0.28], [7.72, -0.24], [8.08, 0.05]]); at(c, x, y, r, kf(t, [[2.6, 78], [2.8, 88], [7.72, 88], [8.08, 78]]), () => sticker(c, 0.065, 2.4, z => {
      const f = Math.sin(t * 6) * 0.2; z.beginPath(); z.moveTo(-0.9, 0); z.bezierCurveTo(-1.5, 0.2 - f, -1.3, 0.8 - f, -1.05 - f, 0.95); z.moveTo(0.95, -0.1); z.bezierCurveTo(1.5, -0.3 + f, 1.4, 0.5 - f, 1.7, 0.72 - f); strich(z, 0.17, INK); strich(z, 0.08, "#ff5a5a");
      maske(z, "", 1, true, { leer: true }); at(z, 0.02, 0.36, 0, 0.86, () => bart(z, 1, "#fff3dc")); NASE(z, ""); for (const q of [-1, 1]) shape(z, ell(q * 0.97, -0.06, 0.07), "#6b4322", INK, 0.045);
    }, L0(x, y))); }
    // zwei Knöpfe, einer trifft die Klingel
    for (const [e, bahn, r] of [[3.5, [[2.62, 440, 560, 170, 1], [3.02, 1000, 282, 60, 1], [3.5, 1130, 420, 0]], 15], [3.3, [[2.62, 420, 560, 200, 1], [3.3, 150, 660, 0]], 13]]) if (k > 0.02 && t < e) { const [x, y] = weg(t, bahn); at(c, x, y, t * 14, r / 15, () => { shape(c, ell(0, 0, 17), "#fff", null); shape(c, ell(0, 0, 13), "#9a5c34", INK, 4); for (const q of [-4, 4]) shape(c, ell(q, 0, 2.2), INK, null); }); }
    // Gegner weiß nicht, wohin er schauen soll
    gegnerbild(c, t);
    if (k > 0.02 && t < 7.8) {
      const lauf = (f, q) => { const v = tempo(f, q); return [v[0] < -40 ? -1 : 1, clamp(v[0] / 1100, -1, 1), v]; };
      // kleine Maus: flitzt flach unten durch
      if (t < 7.12) { const [x, y] = klein(t), [d, v] = lauf(klein, t), jub = t > 5.85 && t < 6.5, r = Math.abs(v) > 0.15; spielmaus(c, t, x, y, R2, d, 0.12 * v * d, { f: 1, col: FARBE[1], m: jub ? "happy" : "", blick: [1, t < 3.3 ? -0.5 : t < 5.5 ? -0.2 : 0], offen: r, ohr: r ? -0.7 * Math.abs(v) : 0, arme: jub ? "hoch" : "lauf", fuss: r ? Math.sin(t * 24) * 0.5 : t < 3.5 ? -0.3 : 0, dehn: 0.08 * Math.abs(v) }); }
      // Chefmaus schießt, so fest sie kann
      if (t < 7.54) { const [x, y] = chef(t), [d, v] = lauf(chef, t), r = Math.abs(v) > 0.15, jub = t > 5.85 && t < 6.5, kick = smooth((t - 3.36) / 0.1) * smooth((3.95 - t) / 0.25); spielmaus(c, t, x, y, R1, d, -0.13 * kick + 0.12 * v * d, { f: 0, col: FARBE[2], m: jub ? "happy" : t < 4.1 && t > 2.7 ? "angry" : "", blick: [1, 0.3], ohr: r ? -0.5 * Math.abs(v) : 0, arme: jub ? "hoch" : "lauf", schuh: [0.12 + kick * 0.55, 1.02 - kick * 0.12], fuss: r ? Math.sin(t * 24) * 0.45 : -0.55 * kick }); }
      // Ringelhose: über den Kopf an die Lampe
      if (t < 7.76) { const [x, y] = hose3(t), [d, v] = lauf(hose3, t), haengt = t > 3.6 && t < 5.0, luft = y < 480, jub = luft || (t > 5.6 && t < 6.5); spielmaus(c, t, x, y, R3, haengt ? 1 : d, haengt ? -lampe(t)[2] * 1.6 : 0.1 * v * d, { f: 2, hut: true, col: FARBE[0], m: jub ? "happy" : "", arme: haengt ? "halt" : jub ? "hoch" : "lauf", fuss: haengt ? 0.3 + Math.sin(t * 5.4) * 0.3 : luft ? 0.25 : Math.sin(t * 24) * 0.4 * Math.abs(v), blick: [1, 0.3] }); }
    }
    if (t > 3.0 && t < 3.24 ) { const g = gegner(3.06), u = (t - 3.0) / 0.24; c.save(); c.globalAlpha = 1 - u; for (const q of [-1, 0, 1]) at(c, g[0] + q * 44, g[1] - RG - 16 - u * 22, q * 0.7, 1, () => shape(c, K.box(-5, -26, 10, 28, 5), "#fff", INK, 4)); c.restore(); }
    // Weg des müden Schusses
    if (t > 3.45 && t < 4.7) { c.save(); c.globalAlpha = smooth((t - 3.45) / 0.08) * smooth((4.7 - t) / 0.3); let v = ballort(t), z = 14; for (let q = t; q < 4.6; q += 0.006) { const p = ballort(q); z += Math.hypot(p[0] - v[0], p[1] - v[1]); v = p; if (z > 27 && q > t + 0.06) { z = 0; shape(c, ell(p[0], p[1], 6.5), "#fff", INK, 4); } } c.restore(); }
    const b = ballort(t), bv = tempo(ballort, t); at(c, b[0], b[1], 0, 1, () => sticker(c, 5, 60, z => K.drawBall(z, "klassik", 0, 0, 32, b[0] / 32, 1, null, { t, vx: 0, vy: 0 }), L0(b[0], b[1])));
    // Hut und Bart auf dem Weg
    if ((k > 0.03 && t < 4.0) || (t >= 8.52 && t < 9.1)) { const [x, y] = hutweg(t), hin = t < 5, r = hin ? kf(t, [[2.63, 0], [3.5, TAU - 0.34], [4.0, TAU - 0.07]]) : kf(t, [[8.52, -0.2], [9.1, -0.08]]); if (hin && t > 3) for (const d of [0.1, 0.18]) { c.save(); c.globalAlpha = 0.6 - d * 1.6; c.beginPath(); for (let i = 0; i < 9; i++) { const p = hutweg(t - 0.12 - d - i * 0.016); c.lineTo(p[0] + (d - 0.14) * 700, p[1] - 10); } strich(c, 9, "#fff"); c.restore(); } at(c, x, y, r, kf(t, [[2.64, 76], [2.95, 104], [4, 97], [8.52, 97], [9.1, 74]]), () => sticker(c, 0.08, 2, z => hut(z), L0(x, y))); }
    if ((k > 0.06 && t < 3.3) || (t >= 8.52 && t < 9.0)) { const [x, y] = bartweg(t); at(c, x, y, t < 5 ? kf(t, [[2.66, 0], [3.3, TAU * 2]]) : kf(t, [[8.52, 0], [9.0, -TAU - 0.05]]), kf(t, [[2.66, 56], [2.9, 72], [8.52, 74], [9.0, 57]]), () => sticker(c, 0.1, 1.5, z => bart(z), L0(x, y))); }
    // Staub: beim Platzen, beim Landen, unter den Füßen, beim Wiedereinziehen
    staub(c, 430, G + 10, t - PLATZ, 1.4, 7); staub(c, 430, G + 14, t - 4.54, 1.1); staub(c, 232, G + 18, t - 3.76, 0.6, 3); staub(c, 430, G + 14, t - 7.98, 1.5, 7); staub(c, 1286, G + 12, t - 3.32, 0.7, 4); staub(c, 1500, G + 12, t - 5.44, 0.7, 4); staub(c, 800, G + 12, t - 4.18, 0.8, 4);
    for (const [f, r] of [[chef, 0], [klein, 0.05], [hose3, 0.02]]) for (const [a, e] of [[2.9, 3.4], [6.65, 7.35]]) for (let q = a + r; q < e; q += 0.13) { const p = f(q); if (p[1] > 520) staub(c, p[0] - 20 * Math.sign(tempo(f, q)[0]), G + 10, t - q, 0.42, 2); }
  },
};
const mantelort = t => { const u = clamp((t - 2.6) / 0.3, 0, 1), f = Math.max(0, t - 2.9), sw = Math.sin(f * 3.4); return [mix(430, 312, K.eo(u)) + sw * 34 + kf(t, [[3.0, 0], [4.56, 118]]), t < 2.9 ? mix(560, 300, K.eo(u)) : kf(t, [[2.9, 300], [3.3, 300], [4.56, 560]]), -0.14 * Math.cos(f * 3.4) * smooth(f * 4) , mix(0.7, 1.12, K.back(u)) * kf(t, [[4.3, 1], [4.56, 0.9]])]; };
const maskenort = t => weg(t, [[2.6, 430, 530, 150, 1], [3.72, 196, 604, 22, 1], [3.94, 212, 604, 0], [7.72, 212, 604, 130, 1], [8.08, 432, 545, 0]]);
/** Gestreifter Volant der Markise: dunkel und nah, rahmt die Bühne oben */
function volant(c, t) { const r = K.layer("maeuse-volant", -500, -330, 2300, -200, b => { for (let i = 0; i < 36; i++) { const x = -500 + i * 78; shape(b, q => { q.moveTo(x, -330); q.lineTo(x, -244); q.arc(x + 39, -244, 39, Math.PI, 0, true); q.lineTo(x + 78, -330); q.closePath(); }, lin(b, -290, -205, i % 2 ? [[0, "#4a1034"], [1, "#a52a48"]] : [[0, "#6a4a5c"], [1, "#e6c79c"]]), INK, 6); } }); const m = c.getTransform(), oben = -m.f / m.d; K.blit(c, r, 0, clamp(oben + 262, 0, 160) + Math.sin(t * 1.1) * 1.5); }
function gegnerbild(c, t) {
  const [x, y, v] = gegner(t), wirr = smooth((t - 2.64) / 0.1) * smooth((5.1 - t) / 0.12), dir = t > 4.9 && t < 6.62 ? 1 : -1, dreh = 0.07 * wirr * Math.sin(t * 5) + (v > 40 ? 0.05 * Math.sin(t * 11) : 0), luft = y < GS - 40;
  at(c, x, y, dreh, 1, () => sticker(c, 0, 210, z => {
    K.drawHead(z, "tank", 0, 0, RG, { dir, mood: "", look: 0, t }); K.drawWornShoe(z, undefined, (luft ? 6 : -4) * 1, RG * 0.94, 38, dir, "#22d3ee", luft ? -0.45 * dir : v > 40 ? Math.sin(t * 11) * 0.3 : 0, t);
    if (wirr > 0.4) {
      const auf = hose3(t), ab = t < 3.42 ? klein(t) : ballort(t), g = 1 + 0.12 * Math.sin(clamp((t - 2.7) / 0.2, 0, 1) * Math.PI);
      [[-1, ab], [1, auf]].forEach(([q, p]) => { const ex = -8 + q * 30, a = Math.atan2(p[1] - y, p[0] - x); shape(z, ell(ex, -8, 29 * g, 35 * g), "#fff", INK, 6); shape(z, ell(ex + Math.cos(a) * 12, -8 + Math.sin(a) * 17, 12.5), INK, null); shape(z, ell(ex + Math.cos(a) * 12 + 4, -12 + Math.sin(a) * 17, 4.5), "#fff", null); });
      shape(z, ell(-6, 52, 12, 15), "#5a1630", INK, 6);
    }
  }, licht(t, x, y)));
  const fz = smooth((t - 3.1) / 0.12) * smooth((4.7 - t) / 0.2) + smooth((t - 6.5) / 0.15) * smooth((7.9 - t) / 0.2);
  if (fz > 0.02) at(c, x - 122, y - 40 + Math.sin(t * 5) * 4, -0.2, 1.3 * fz, () => { const p = () => { c.beginPath(); c.moveTo(-10, -16); c.bezierCurveTo(-8, -44, 32, -40, 24, -12); c.quadraticCurveTo(18, 0, 8, 6); c.lineTo(7, 16); }; p(); strich(c, 30, "#fff"); shape(c, ell(6, 38, 16), "#fff", null); p(); strich(c, 20, INK); p(); strich(c, 10, KAESE); shape(c, ell(6, 38, 9), KAESE, INK, 5); });
}
// Eigene Kulisse anmelden (nur zur Laufzeit, der Spielcode bleibt unberührt)
if (!ARENAS.some(a => a.id === "kaeseladen")) ARENAS.push({ id: "kaeseladen", price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 });
TEILE.PLUS.kaeseladen = { bg: laden.bg, mid: laden.mid, lite: laden.mid }; TEILE.ARENA_BG.kaeseladen = laden.bg; TEILE.OBS_STYLE.kaeseladen = TEILE.OBS_STYLE.stadion;

export default { name: "Drei Mäuse im Mantel", satz: "Ein ganz normaler Fußballer. Bitte nicht unter den Hut schauen.", char: { skin: "#2b1d3a", hair: "#6f7894", acc: "#ffd23f" }, stil, superName: "Aufgeflogen", superSatz: "Der Mantel fällt: Fünf Sekunden spielen drei Mäuse statt einer, jede schießt nur schwach.", superFarbe: "#ffd23f", superbild, szenen: [1.0, 2.45, 4.3], filmdauer: 10 };
