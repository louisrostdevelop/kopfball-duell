// Drei Mäuse im Mantel: Schlapphut, schiefe Pappmaske mit falschem Männergesicht, darüber lugt eine Maus, zwei schauen seitlich hinter ihr hervor.
// Drei Fassungen nach Größe: groß mit allen Kleinteilen, mittel aufgeräumt, winzig nur Hut, zwei Ohren und Maske.
// Super: Der Mantel fällt, drei Mäuse spielen auf einmal (unten durch, oben drüber, Schuss).
import * as K from "../kit.js";
const { INK, TAU, at, ell, inside, lin, linX, schatten, shape, strich } = K;
const L = 0.08;                                                                        // Kontur (Kopfradius = 1)
const FELL = [["#d3d9ea", "#a5afca", "#7a85a8"], ["#eee6e4", "#cdbfc3", "#9d8c98"], ["#b3b2cb", "#8482a6", "#5d5a82"]];   // drei Mäuse, drei Grautöne
const ROSA = "#ffa3b8", BEIGE = ["#f7dfac", "#e2bb7c", "#b98a52"], FILZ = ["#9aa3bb", "#6f7894", "#4a5170"], BART = "#5a2d1c", KAESE = "#ffd23f";

/** Alles, was fn malt, bekommt einen gemeinsamen weißen Sticker-Rand (w), Zeichenfläche -B..B */
function sticker(c, w, B, fn) {
  const m = c.getTransform(), s = Math.min(1600 / (2 * B), Math.hypot(m.a, m.b)), n = Math.max(2, Math.ceil(2 * B * s)), neu = () => { const q = document.createElement("canvas"); q.width = q.height = n; const x = q.getContext("2d"); x.lineJoin = x.lineCap = "round"; return [q, x]; };
  const [a, x] = neu(), [b, z] = neu(); x.setTransform(s, 0, 0, s, B * s, B * s); fn(x);
  for (let i = 0; i < 24; i++) z.drawImage(a, Math.cos(i / 24 * TAU) * w * s, Math.sin(i / 24 * TAU) * w * s);
  z.globalCompositeOperation = "source-in"; z.fillStyle = "#fff"; z.fillRect(0, 0, n, n);
  c.drawImage(b, -B, -B, 2 * B, 2 * B); c.drawImage(a, -B, -B, 2 * B, 2 * B);
}

// ---------- Maus (Radius 1, l = Kontur) ----------
/** q: f Fell 0..2, m Stimmung, blick [x,y], l Kontur, ohr Neigung, nurOhr / ohneOhr, hut Ringelhose, offen */
function maus(c, q = {}) {
  const { m = "", blick = [0.4, 0], l = 0.17, ohr = 0, t = 0 } = q, f = FELL[q.f || 0], z = Math.sin(t * 5 + (q.f || 0) * 2) * 0.04;
  if (!q.ohneOhr) for (const s of [-1, 1]) at(c, s * 0.66, -0.5, s * (0.32 + ohr + z), 1, () => { shape(c, ell(0, -0.52, 0.62, 0.66), f[1], INK, l); shape(c, ell(s * 0.03, -0.46, 0.4, 0.44), ROSA, null); shape(c, ell(s * 0.03, -0.32, 0.3, 0.28), "#ff8aa6", null); });
  if (q.nurOhr) return;
  const p = c => { c.moveTo(0, -0.92); c.bezierCurveTo(0.62, -0.92, 1.0, -0.5, 1.0, 0); c.bezierCurveTo(1.0, 0.56, 0.52, 0.92, 0, 0.92); c.bezierCurveTo(-0.52, 0.92, -1.0, 0.56, -1.0, 0); c.bezierCurveTo(-1.0, -0.5, -0.62, -0.92, 0, -0.92); c.closePath(); };
  shape(c, p, lin(c, -0.9, 0.9, [[0, f[0]], [0.55, f[1]], [1, f[2]]]), null);
  inside(c, p, () => { shape(c, ell(0, 0.62, 0.62, 0.46), "#fff6f4", null); shape(c, ell(-0.35, -0.68, 0.3, 0.13, -0.4), "rgba(255,255,255,.6)", null); for (const s of [-1, 1]) shape(c, ell(s * 0.7, 0.34, 0.2, 0.14), "rgba(255,110,140,.55)", null); });
  shape(c, p, null, INK, l);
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
  shape(c, kr, lin(c, -0.3, 0.35 + h, [[0, FILZ[0]], [0.5, FILZ[1]], [1, FILZ[2]]]), INK, L);
  c.beginPath(); c.moveTo(-1.38, 0.05 + h * 0.8); c.bezierCurveTo(-1.1, -0.2, -0.8, -0.22, -0.7, -0.22); strich(c, 0.06, "rgba(255,255,255,.4)");
  const kn = c => { c.moveTo(-0.86, -0.06); c.bezierCurveTo(-0.92, -0.5, -0.86, -0.86, -0.6, -1.02 + h * 0.5); c.bezierCurveTo(-0.36, -1.14 + h * 0.5, -0.14, -0.94 + h * 0.6, 0.06, -0.92 + h * 0.6); c.bezierCurveTo(0.3, -0.94 + h * 0.5, 0.5, -1.12 + h * 0.6, 0.72, -0.94 + h * 0.6); c.bezierCurveTo(0.94, -0.72, 0.92, -0.4, 0.88, -0.06); c.quadraticCurveTo(0, 0.12, -0.86, -0.06); c.closePath(); };
  shape(c, kn, linX(c, -0.9, 0.9, [[0, FILZ[1]], [0.3, FILZ[0]], [0.65, FILZ[1]], [1, FILZ[2]]]), null);
  inside(c, kn, () => {
    shape(c, c => { c.moveTo(-0.3, -1.1 + h * 0.6); c.quadraticCurveTo(0.06, -0.52, 0.4, -1.1 + h * 0.6); c.closePath(); }, FILZ[2], null);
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
function maske(c, m, st = 0, glatt = false) {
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
/** Mantel vorn: zwei große Kragenecken und ein Knopf; 0,0 = Kopfmitte */
function kragen(c, st) {
  const u = c => { c.moveTo(-1.16, 0.96); c.quadraticCurveTo(0, 1.4, 1.16, 0.96); c.lineTo(1.2, 1.26); c.quadraticCurveTo(0, 1.72, -1.2, 1.26); c.closePath(); };
  shape(c, u, BEIGE[2], INK, L);
  for (const s of [-1, 1]) { const p = c => { c.moveTo(s * 1.1, 0.74); c.quadraticCurveTo(s * 1.36, 0.62, s * 1.5, 0.66); c.quadraticCurveTo(s * 1.5, 1.04, s * 1.36, 1.24); c.lineTo(s * 0.5, 1.6); c.lineTo(s * 0.05, 1.36); c.quadraticCurveTo(s * 0.84, 1.24, s * 1.1, 0.74); c.closePath(); }; shape(c, p, lin(c, 0.7, 1.6, [[0, BEIGE[0]], [1, BEIGE[1]]]), INK, L); if (!st) { c.beginPath(); c.moveTo(s * 1.39, 0.8); c.quadraticCurveTo(s * 1.38, 1.02, s * 1.27, 1.15); c.lineTo(s * 0.52, 1.47); strich(c, 0.035, BEIGE[2]); } }
  if (!st) shape(c, ell(0, 1.49, 0.075), "#7b4a2a", INK, L * 0.6);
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
  if (!st) { shape(c, ell(1.5, 1.2, 0.3, 0.34), "#fff", null); } if (!st) schwanz(c, [0.7, 1.3, 1.2, 1.7, 1.66, 1.66, 1.86, 1.36, 1.98, 1.1, 1.8, 0.94, 1.7, 1.12], 0.12);
  if (!leid) for (const k of [-1, 1]) shape(c, K.poly([[k * 0.3, -1.2], [k * 0.9, -1.2], [k * 1.0, -0.3], [k * 0.4, -0.3]]), "#fff", null);   // schließt Lücken im Sticker-Rand
  // Kragen hinten
  shape(c, c => { c.moveTo(-1.2, 1.1); c.lineTo(-1.34, 0.4); c.quadraticCurveTo(0, -0.6, 1.34, 0.4); c.lineTo(1.2, 1.1); c.closePath(); }, "#4a2f4f", INK, L);
  // Maus 1: groß unter dem Hut, schaut über den Papprand
  const my = froh ? -1.16 : leid ? -1.0 : -1.06, mg = froh ? 0.74 : 0.82;
  if (froh) { arm(c, [-0.5, -0.8], [-1.0, -1.0], [-1.0, -1.72 + w], 0, 0.17, 0.18); arm(c, [0.5, -0.8], [1.0, -1.0], [1.04, -1.66 - w], 0, 0.17, 0.18); }
  at(c, 0, my, 0, mg, () => maus(c, { f: 0, m, ohneOhr: !froh, l: dick, blick: leid ? [0.1, 0.9] : wut ? [0.2, 0.3] : [-1, 0.1], barthaar: [], ohr: froh ? 0.12 : 0, t }));
  if (!froh) at(c, 0, leid ? -1.46 : wut ? -1.56 : -1.62, leid ? 0.02 : wut ? 0.04 : -0.08, 0.92, () => hut(c, leid ? 0.8 : 0), leid ? 0.86 : 0.84);
  if (!froh) at(c, 0, my, 0, mg, () => maus(c, { f: 0, nurOhr: true, l: dick, ohr: leid ? 1.45 : wut ? 0.42 : 0.72, t }));   // Ohren stecken durch die Krempe
  if (froh) at(c, 0.1, -2.2 + w * 0.4, 0.26, 0.72, () => hut(c));
  // Maus 3 (Ringelhose) links, Maus 2 rechts: beide schauen mit ganzem Gesicht seitlich hinter der Maske hervor.
  // Traurig ziehen sie sich in den Mantel zurück, wütend sieht man nur ihre Fäuste.
  if (st && !m) for (const k of [-1, 1]) at(c, k * 1.08, 0.12, k * 0.75, 1, () => { shape(c, ell(0, -0.16, 0.34, 0.37), FELL[k < 0 ? 2 : 1][1], INK, L); shape(c, ell(0, -0.13, 0.2, 0.23), "#ff8aa6", null); });   // mittel, normal: nur je ein Ohr verrät sie
  else if (!leid && !wut) {
    at(c, -sx, froh ? 0.2 : 0.3, -0.24, 0.48, () => maus(c, { f: 2, m, l: 0.17 + st * 0.03, barthaar: [], hut: true, blick: [-0.9, 0.1], ohr: 0.02, t }));
    at(c, sx, froh ? 0.16 : 0.26, 0.2, 0.48, () => maus(c, { f: 1, m, l: 0.17 + st * 0.03, barthaar: [], blick: [0.9, -0.1], ohr: -0.06, t }));
  }
  if (wut) for (const k of [-1, 1]) arm(c, [k * 1.1, 0.8], [k * 1.66, 0.7], [k * 1.62, 0.1], k > 0 ? 1 : 2, 0.1, 0.24);
  // die Maske
  const mr = froh ? -0.07 : leid ? 0.05 : wut ? -0.03 : 0.05, ms = froh ? 1.0 : 1.06;
  at(c, 0, 0.4, mr, ms, () => {
    maske(c, m, st); if (!st) { schnur(c, -1, -1.06, -0.5); schnur(c, 1, 1.06, -0.5); }
    if (wut) { at(c, 0, -0.52, 0.04, 0.96 + st * 0.1, () => { c.scale(1, -1.05); bart(c); }); if (!st) klebe(c, 0, -0.52, 0.2); NASE(c, m); }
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
  if (!leid && !wut && !(st && !m)) { pfote(c, -1.3, 0.72, 0.14); pfote(c, 1.34, 0.7, 0.14); }
  if (froh) { arm(c, [-1.6, 0.66], [-1.98, 0.5], [-1.96, -0.36 - w], 2, 0.16, 0.16); arm(c, [1.64, 0.6], [1.98, 0.5], [1.96, -0.36 + w], 1, 0.16, 0.16); }
  if (wut) for (const k of [-1, 1]) {
    at(c, k * 1.6, -0.08 + k * w * 0.5, k * 0.2, 0.4, () => { c.scale(k, 1); faust(c); });
  }
}
const stil = {
  face: { eye: "shades", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const m = o.mood || (o.effort ? "angry" : ""), T = c.getTransform(), px = r * Math.hypot(T.a, T.b), st = px > 90 ? 0 : 1;
    at(c, x, y, 0, r * dir, () => sticker(c, px < 34 ? 0.15 : 0.11, 3, q => { if (px < 34) { q.scale(1.02, 1.02); q.translate(0, 0.1); winzig(q, m); return; } const g = !st ? 0.86 : m === "happy" ? 0.84 : 0.92; q.translate(-0.03, 0.16); q.scale(g, g); figur(q, m, o, st); }), r);
  },
};

// ---------- Super ----------
/** Laufende Maus im Spiel; r Radius, 0,0 = Kopfmitte */
const laeufer = (c, x, y, r, rot, q, schuh) => { at(c, x, y, rot, r, () => sticker(c, 0.13, 3, z => { schwanz(z, q.schwanz || [-0.7, 0.5, -1.4, 0.9, -1.6, 0.1, -2.1, 0.3, -2.4, 0.4, -2.5, 0.0, -2.3, -0.1], 0.14); q.vorher?.(z); maus(z, { l: 0.13, ...q }); q.nachher?.(z); })); if (schuh) K.drawWornShoe(c, undefined, x + schuh[0], y + schuh[1], r * 0.52, 1, "#ff6b1a", schuh[2] || 0, 0); };
const FARBE = ["#ff5f93", "#ffd23f", "#3fd8ff"];                                       // jede Maus hat ihre Farbe: Spur und Schuh
/** Weiche Flugspur ohne Umriss vom Kragen bis an den Schwanz; b = [x0,y0, x1,y1, x2,y2, x3,y3, …] Bézierstücke, k Fortschritt */
function spur(c, col, b, w, k) {
  const P = []; for (let i = 0; i + 7 < b.length; i += 6) for (let j = i ? 1 : 0; j <= 24; j++) { const u = j / 24, v = 1 - u, f = d => v * v * v * b[i + d] + 3 * v * v * u * b[i + 2 + d] + 3 * v * u * u * b[i + 4 + d] + u * u * u * b[i + 6 + d]; P.push([f(0), f(1)]); }
  const n = Math.max(2, Math.round((P.length - 1) * k)), Q = P.slice(0, n + 1);
  const band = (br, dy) => c => { const l = [], r = []; Q.forEach(([x, y], i) => { const a = Q[Math.max(0, i - 1)], z = Q[Math.min(n, i + 1)], g = Math.atan2(z[1] - a[1], z[0] - a[0]), h = br * (0.25 + 0.75 * K.smooth(i / n * 1.3)); l.push([x - Math.sin(g) * (h + dy), y + Math.cos(g) * (h + dy)]); r.unshift([x + Math.sin(g) * (h - dy), y - Math.cos(g) * (h - dy)]); }); [...l, ...r].forEach(p => c.lineTo(...p)); c.closePath(); };
  c.save(); c.globalAlpha = 0.45; shape(c, band(w * 1.45, 0), "#fff", null); c.globalAlpha = 1; shape(c, band(w, 0), col, null); c.globalAlpha = 0.6; shape(c, band(w * 0.24, -w * 0.42), "#fff", null); c.restore();
}
/** Staubwolke: drei Kugeln mit Schatten unten */
const staub = (c, x, y, g) => at(c, x, y, 0, g, () => { const p = c => { for (const [a, b, r] of [[-26, 0, 17], [0, -9, 24], [27, 1, 15]]) { c.moveTo(a + r, b); c.arc(a, b, r, 0, TAU); } }; shape(c, p, "#d9cdf0", null); inside(c, p, () => { for (const [a, b, r] of [[-28, -5, 16], [-1, -15, 23], [25, -4, 13]]) shape(c, ell(a, b, r), "#fff", null); }); });
/** Mantel als Haufen auf dem Boden, 0,0 = Mitte unten */
function haufen(c) {
  const p = c => { c.moveTo(-1.16, 0.02); c.bezierCurveTo(-1.3, -0.3, -0.96, -0.36, -0.84, -0.56); c.bezierCurveTo(-0.7, -0.86, -0.46, -0.72, -0.34, -0.92); c.lineTo(0.3, -0.96); c.bezierCurveTo(0.5, -0.74, 0.72, -0.8, 0.82, -0.52); c.bezierCurveTo(0.9, -0.3, 1.24, -0.32, 1.16, 0.0); c.quadraticCurveTo(0.8, 0.14, 0.5, 0.04); c.quadraticCurveTo(0, 0.18, -0.5, 0.06); c.quadraticCurveTo(-0.9, 0.16, -1.16, 0.02); c.closePath(); };
  shape(c, c => { c.moveTo(0.6, -0.36); c.bezierCurveTo(1.1, -0.44, 1.4, -0.3, 1.74, -0.1); c.lineTo(1.6, 0.16); c.quadraticCurveTo(1.1, 0.02, 0.7, 0.06); c.closePath(); }, BEIGE[1], INK, 0.07); shape(c, ell(1.68, 0.03, 0.1, 0.16, 0.5), "#6d3f63", INK, 0.055);
  shape(c, p, lin(c, -0.9, 0.1, [[0, BEIGE[0]], [0.55, BEIGE[1]], [1, BEIGE[2]]]), INK, 0.07);
  for (const q of [[-0.8, -0.3, -0.5, -0.24, -0.4, 0.0], [0.7, -0.4, 0.46, -0.2, 0.52, -0.02], [-0.5, -0.56, -0.2, -0.44, -0.12, -0.12]]) { c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(...q.slice(2)); strich(c, 0.055, BEIGE[2]); }
  shape(c, ell(0, -0.9, 0.36, 0.13), "#4a2f4f", INK, 0.06);
  for (const k of [-1, 1]) shape(c, c => { c.moveTo(k * 0.34, -0.94); c.lineTo(k * 0.64, -1.14); c.lineTo(k * 0.72, -0.62); c.lineTo(k * 0.1, -0.42); c.closePath(); }, BEIGE[0], INK, 0.065);
  for (const y of [-0.3, -0.08]) shape(c, ell(0.12, y, 0.065), "#7b4a2a", INK, 0.04);
}
const superbild = {
  zeit: 1.1, arena: "tisch", chars: ["idee", "tank"],
  lage: t => ({ p: [{ x: -900 }, { x: -1300 }], b: { x: 1500 + Math.sin(t * 2) * 8, y: 556, a: 0.5, vx: 0, vy: 0, r: 34, alpha: K.smooth((t - 0.5) / 0.3) } }),
  hinten(c, s) { schatten(c, 396, 190, 0.3, 664); schatten(c, 230, 110, 0.28, 694); schatten(c, 800, 150, 0.28, 668); schatten(c, 1336, 90, 0.3, 668); },
  vorn(c, s) {
    const t = s.t, k = K.smooth((t - 0.4) / 0.35), fall = K.smooth(t / 0.4), weg = (x0, y0, x, y) => [K.mix(x0, x, k), K.mix(y0, y, k) - Math.sin(k * Math.PI) * 60];
    // Die Katze hat sich Hut und Schnurrbart genommen, lüpft den Hut und zwinkert: Darunter sitzt noch eine Maus
    if (k > 0.2) {
      const BR = "#5b2c22", hebt = Math.sin(t * 3) * 4;
      shape(c, ell(530, 230, 41, 40), "#f7a24a", null); c.beginPath(); c.moveTo(503, 238); c.quadraticCurveTo(530, 206, 558, 236); strich(c, 9, BR);
      at(c, 470, 92, 0, 50, () => sticker(c, 0.13, 2.4, z => maus(z, { f: 0, m: "happy", l: 0.15, barthaar: [], ohr: 0.24, t })));
      for (const [w, f] of [[52, BR], [38, "#f0913c"]]) { c.beginPath(); c.moveTo(598, 300); c.bezierCurveTo(680, 220, 660, 90, 594, 14 + hebt); strich(c, w, f); }
      at(c, 484, -14 + hebt, 0.2, 92, () => sticker(c, 0.08, 2.2, c => hut(c)));
      at(c, 586, 14 + hebt, -0.5, 1, () => { shape(c, ell(0, 0, 30, 26), "#fff1dc", BR, 6); for (const d of [-10, 8]) { c.beginPath(); c.moveTo(d - 8, -14); c.lineTo(d - 4, 0); strich(c, 4, BR); } });
      at(c, 472, 292, 0.06, 74, () => sticker(c, 0.09, 1.4, c => bart(c)));
    }
    // drei Spuren, alle aus dem Kragen, jede bis an ihren Schwanz
    if (k > 0.02) {
      spur(c, FARBE[0], [408, 552, 570, 520, 660, 420, 726, 270, 800, 90, 930, 10, 1086, 92], 15, k);
      spur(c, FARBE[1], [412, 564, 520, 560, 620, 660, 764, 610], 14, k);
      spur(c, FARBE[2], [408, 572, 460, 690, 640, 700, 860, 694, 1010, 690, 1100, 680, 1168, 590], 15, k);
    }
    at(c, 396, K.mix(420, 648, fall), 0, 1, () => at(c, 0, 0, 0, 112, () => sticker(c, 0.075, 2.1, haufen), 112 * K.mix(1.7, 1, fall)));
    c.save(); c.globalAlpha = k; staub(c, 566, 652, 0.9); staub(c, 700, 672, 0.8); staub(c, 1210, 676, 1); c.restore();
    // Die Maske lehnt am Mantel, wo der Schnurrbart klebte, ist die Pappe hell
    at(c, 230, 600, -0.24, 92, () => { sticker(c, 0.075, 2.6, z => {
      z.beginPath(); z.moveTo(-0.9, 0); z.bezierCurveTo(-1.5, 0.2, -1.3, 0.8, -1.05, 0.95); z.moveTo(0.95, -0.1); z.bezierCurveTo(1.5, -0.3, 1.4, 0.5, 1.7, 0.72); strich(z, 0.17, INK); strich(z, 0.08, "#ff5a5a");
      maske(z, "", 1, true);
      z.save(); z.translate(0.02, 0.36); z.scale(0.86, 0.86); bart(z, 1, "#fff3dc"); z.restore(); NASE(z, "");
      for (const k of [-1, 1]) shape(z, ell(k * 0.97, -0.06, 0.07), "#6b4322", INK, 0.045);
    }); });
    // Gegner springt verwirrt hoch, ein Auge oben, eins unten
    const gx = 790, gy = 398 + Math.sin(t * 6) * 4;
    K.drawWornShoe(c, undefined, gx + 2, gy + 106, 36, -1, "#22d3ee", -0.5, t);
    at(c, gx, gy, 0.06, 0.9, () => {
      K.drawHead(c, "tank", 0, 0, 100, { dir: -1, mood: "", look: 0, t });
      for (const q of [-1, 1]) { const ex = -8 + q * 32; shape(c, ell(ex, -6, 31, 37), "#fff", INK, 6); shape(c, ell(ex + q * 8, q < 0 ? 15 : -24, 13), INK, null); shape(c, ell(ex + q * 8 - 4, q < 0 ? 10 : -29, 4.5), "#fff", null); }
      shape(c, ell(-6, 58, 13, 16), "#5a1630", INK, 6);
    });
    at(c, gx + 118, gy - 96, 0.2, 1.35, () => { c.beginPath(); c.moveTo(-10, -16); c.bezierCurveTo(-8, -44, 32, -40, 24, -12); c.quadraticCurveTo(18, 0, 8, 6); c.lineTo(7, 16); strich(c, 21, INK); strich(c, 10, "#fff"); shape(c, ell(6, 38, 9), "#fff", INK, 5); });
    // Maus 2 flitzt flach unten durch
    let [x, y] = weg(372, 480, 906, 594); laeufer(c, x, y, 62, 0.1 * k, { f: 1, blick: [1, k < 0.5 ? 0 : -0.6], offen: true, ohr: -0.75 * k, t }, null); K.drawWornShoe(c, undefined, x + 12, y + 64, 34, 1, FARBE[1], 0.1, 0);
    // Maus 3 mit Ringelhose springt oben drüber
    [x, y] = weg(372, 350, 1236, 76 + Math.sin(t * 5) * 5); laeufer(c, x, y, 74, -0.02 * k, { f: 2, m: k < 0.5 ? "" : "happy", hut: true, t, vorher(z) { arm(z, [0.6, 0.5], [1.4, 0.3], [1.6, -0.4], 2, 0.24, 0.22); arm(z, [-0.6, 0.5], [-1.3, 0.4], [-1.6, -0.2], 2, 0.24, 0.22); } }, null); K.drawWornShoe(c, undefined, x + 16, y + 82, 38, 1, FARBE[0], 0.2, 0);
    // Maus 1 schießt, der Ball hüpft nur müde davon
    [x, y] = weg(372, 230, 1330, 552); laeufer(c, x, y, 76, -0.1 * k, { f: 0, m: k < 0.5 ? "" : "angry", blick: [1, 0.2], t }, null); K.drawWornShoe(c, undefined, x + 48, y + 82, 40, 1, FARBE[2], -0.5 * k, 0);
    c.save(); c.globalAlpha = k; c.setLineDash([1, 17]); c.beginPath(); c.moveTo(1440, 622); c.quadraticCurveTo(1456, 552, 1500, 556); c.quadraticCurveTo(1552, 564, 1566, 640); c.quadraticCurveTo(1586, 606, 1606, 642); strich(c, 13, INK); strich(c, 7, "#fff"); c.setLineDash([]); c.restore();
    K.drawBall(c, "klassik", s.b.x, s.b.y, 34 * k + 0.1, 0.5, 1, null, { t });
  },
};
export default { name: "Drei Mäuse im Mantel", satz: "Ein ganz normaler Fußballer. Bitte nicht unter den Hut schauen.", char: { skin: "#2b1d3a", hair: "#6f7894", acc: "#ffd23f" }, stil, superName: "Aufgeflogen", superSatz: "Der Mantel fällt: Fünf Sekunden spielen drei Mäuse statt einer, jede schießt nur schwach.", superFarbe: "#ffd23f", superbild };
