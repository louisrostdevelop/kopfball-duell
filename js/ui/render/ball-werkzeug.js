// Werkzeug für Bälle (js/inhalte/baelle/*/bild.js, angeboten über js/inhalte/zeichnen.js): Glanz, Muster, Flugspuren, 3D-Kugel
import { circ, INK, stroke, TAU } from "./paint.js";
import { clamp, eo } from "./layers.js";
import { mix } from "./tor-werkzeug.js";

/** Länge der Spur in Sekunden */
export const SPUR_DAUER = 0.45;
/** Dunkle Farbe der Bälle für Kontur und Muster */
export const BALL_TINTE = "#14161f";
/** Farbe zwischen zwei [r, g, b] als Text */
export const mischeRgb = (p, q, u) => `rgb(${Math.round(mix(p[0], q[0], u))},${Math.round(mix(p[1], q[1], u))},${Math.round(mix(p[2], q[2], u))})`;

const texCache = new Map();
/** Einmal gemalte quadratische Textur; key gehört zu einem Ball */
export function ballTextur(key, size, fn) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement("canvas"); c.width = c.height = size; fn(c.getContext("2d"), size);
  texCache.set(key, c); return c;
}
// Zwischenebene in Gerätepixeln (für Masken und Streifen-Versatz)
// Fläche wächst nur (in 32er-Stufen), genutzt wird der Ausschnitt n×n oben links; x.n = Kantenlänge
let scratch = null;
export function ballEbene(c, r, cap = 4096) {
  const m = c.getTransform(), sc = Math.hypot(m.a, m.b) || 1, n = Math.min(cap, Math.max(8, Math.ceil(2 * r * sc)));
  scratch ??= document.createElement("canvas");
  if (scratch.width < n) { scratch.width = scratch.height = Math.ceil(n / 32) * 32; }
  const x = scratch.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, n, n);
  x.save(); x.beginPath(); x.rect(0, 0, n, n); x.clip();
  x.scale(n / (2 * r), n / (2 * r)); x.translate(r, r); x.n = n;
  return x;
}
/** Zwischenebene L (von ballEbene) auf den Ball kopieren */
export const ballEbeneAuf = (c, L, r) => { L.restore(); c.drawImage(L.canvas, 0, 0, L.n, L.n, -r, -r, 2 * r, 2 * r); };
/** Konischer Verlauf; ältere Browser ohne createConicGradient bekommen einen linearen */
export function kegelVerlauf(c, rot, r, stops) {
  const g = c.createConicGradient ? c.createConicGradient(rot, 0, 0) : c.createLinearGradient(-r * Math.cos(rot), -r * Math.sin(rot), r * Math.cos(rot), r * Math.sin(rot));
  stops.forEach((col, i) => g.addColorStop(i / (stops.length - 1), col)); return g;
}
/** Deckkraft des Aufrufers (Ausblenden, Klone): alle Alpha-Werte darin multiplizieren */
export let ballDeckkraft = 1;
export const setBallDeckkraft = a => { ballDeckkraft = a; };
/** Glanzfleck oben links */
export function ballGlanz(c, r, a = 0.85) {
  c.save(); c.translate(-r * 0.38, -r * 0.44); c.rotate(-0.7);
  c.beginPath(); c.ellipse(0, 0, r * 0.24, r * 0.12, 0, 0, TAU); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); c.restore();
  circ(c, -r * 0.05, -r * 0.66, r * 0.05); c.fillStyle = `rgba(255,255,255,${a * 0.8})`; c.fill();
}
/** Vierzackiger Lichtstern */
export function ballFunke(c, x, y, s, col = "#fff") {
  c.beginPath(); c.moveTo(x, y - s);
  c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s);
  c.fillStyle = col; c.fill();
}
/** klassisches Fußball-Muster wie im Spiel (Mitte + 5 Fünfecke am Rand) */
export const BALL_FUENFECKE = [[0, 0, 0.34, 0]];
for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5 + Math.PI / 5; BALL_FUENFECKE.push([Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.3, a]); }
/** Ein Fünfeck aus BALL_FUENFECKE als Pfad */
export function fuenfeckPfad(c, r, [cx, cy, s, rot]) {
  c.beginPath();
  for (let k = 0; k < 5; k++) { const a = rot - Math.PI / 2 + k * TAU / 5; c.lineTo((cx + Math.cos(a) * s) * r, (cy + Math.sin(a) * s) * r); }
  c.closePath();
}
// ---------- Figuren-Bälle: Formen, Gesicht, Reaktion auf den Treffer (s wie in draw, s.hit = Sekunden seit dem Aufprall) ----------
/** Form mit Kontur dahinter: nur die äußere Hälfte bleibt sichtbar (lw = sichtbare Breite, 0: ohne); der Pfad bleibt aktiv, etwa für clip */
export function ballForm(c, pfad, farbe, lw = 0.055) { c.beginPath(); pfad(c); if (lw) stroke(c, lw * 2); c.fillStyle = farbe; c.fill(); }
/** Ellipse als eigener Teil eines größeren Pfads, ohne Verbindungslinie zum vorigen Teil */
export function ovalPfad(c, x, y, a, b = a, rot = 0) { c.moveTo(x + Math.cos(rot) * a, y + Math.sin(rot) * a); c.ellipse(x, y, a, b, rot, 0, TAU); }
/** Kugel vom Radius r schattieren: Licht oben links, dunkler Rand in der Farbe dunkel */
export function ballSchattierung(c, r, dunkel = "rgba(60,10,90,.3)", hell = "rgba(255,255,255,.3)") {
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.2, 0, 0, r);
  g.addColorStop(0, hell); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, dunkel); circ(c, 0, 0, r); c.fillStyle = g; c.fill();
}
/** Pupille vom Radius q mit großem Glanzpunkt, auf Wunsch einem kleinen gegenüber */
export function ballPupille(c, x, y, q, klein = false) {
  circ(c, x, y, q); c.fillStyle = INK; c.fill();
  c.fillStyle = "#fff"; circ(c, x - q * 0.33, y - q * 0.38, q * 0.37); c.fill(); if (klein) { circ(c, x + q * 0.36, y + q * 0.36, q * 0.16); c.fill(); }
}
/** Blickrichtung [x, y], höchstens Länge 1: im Flug nach vorn, in Ruhe schweift sie langsam umher */
export function ballBlick(s) { const v = Math.hypot(s.vx, s.vy); return v > 60 ? [s.vx / v, s.vy / v] : [Math.sin(s.t * 1.1) * 0.6, Math.sin(s.t * 0.7) * 0.3]; }
/** Lidöffnung 0 bis 1: alle paar Sekunden kurz zu, sonst 1 */
export function blinzeln(t, alle = 3, dauer = 0.2) { return Math.min(1, Math.abs(t % alle - alle + dauer / 2) / (dauer / 2)); }
/** Stärke des Treffers 0 bis 1: schnell an, kurz gehalten, nach 0,5 s weich vorbei */
export const trefferStoss = s => (s.hit >= 0 && s.hit < 0.5 ? Math.min(1, 0.3 + s.hit / 0.08) * Math.min(1, (0.5 - s.hit) / 0.25) : 0);
/** Nachfedern nach dem Treffer, -1 bis 1: tempo = Schwingung, ab = wie schnell es ausklingt */
export const trefferFeder = (s, tempo = 24, ab = 5, dauer = 0.7) => (s.hit >= 0 && s.hit < dauer ? Math.exp(-s.hit * ab) * Math.sin(s.hit * tempo) : 0);
/** Wegfliegendes nach dem Treffer: ruft fn(u, weg, gr) nur solange es fliegt; u = Zeit 0..1, weg = Strecke 0..1 (bremst ab), gr = Größe (wächst, schrumpft am Ende) */
export function trefferFlug(s, fn, dauer = 0.5) { const u = s.hit / dauer; if (u >= 0 && u < 1) fn(u, eo(u), Math.min(1, 0.4 + u * 6, (1 - u) * 2.6)); }
/** n Stücke springen beim Treffer rundum vom Rand weg und fallen: malen(i) zeichnet jedes um (0, 0) mit Größe 1. weit und gross in Ballradien,
 *  ab: Winkel des ersten, dreh: Umdrehung im Flug (0: Oberseite zeigt nach außen) */
export function trefferKranz(c, r, s, n, malen, { weit = 0.6, gross = 0.2, ab = -0.5, dreh = 6 } = {}) {
  trefferFlug(s, (u, weg, gr) => {
    for (let i = 0; i < n; i++) {
      const w = ab + i / n * TAU + Math.sin(i * 7.3) * 0.25, d = r * (1 + (0.7 + 0.3 * Math.sin(i * 4.1)) * weit * weg);
      c.save(); c.translate(Math.cos(w) * d, Math.sin(w) * d + r * 0.35 * u * u); c.rotate(dreh ? i * 1.7 + (i % 2 ? 1 : -1) * u * dreh : w + Math.PI / 2);
      const k = r * gross * gr * (0.85 + 0.3 * Math.abs(Math.sin(i * 2.9))); c.scale(k, k); c.lineJoin = c.lineCap = "round"; malen(i); c.restore();
    }
  });
}
/** fn mit Deckkraft a (0 bis 1) zeichnen, malgenommen mit der vorhandenen; danach gilt wieder die alte */
export function mitDeckkraft(c, a, fn) { c.save(); c.globalAlpha *= clamp(a, 0, 1); fn(); c.restore(); }

/** Jeden step-ten sichtbaren Spurpunkt: fn(p, u, i), u = Alter 0..1 */
export function ballPunkte(pts, step, fn) {
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], u = p.age / SPUR_DAUER;
    if (p.id % step || u >= 1 || p.k <= 0.01) continue;
    fn(p, u, i);
  }
}
/** Band als lückenlose Vierecke (keine Überlappung, sonst entstehen Perlen). Deckende Farbe zweimal malen, sonst scheint an den Fugen der Grund durch */
export function ballBand(c, pts, wFn, colFn) {
  const n = pts.length; if (n < 2) return;
  const nrm = pts.map((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; });
  const side = (i, sg) => { const p = pts[i], u = Math.min(1, p.age / SPUR_DAUER), w = wFn(u, p) / 2 * sg; return [p.x + nrm[i][0] * w, p.y + nrm[i][1] * w]; };
  for (let i = 0; i < n - 1; i++) {
    const p = pts[i], u = p.age / SPUR_DAUER; if (u >= 1 || p.k <= 0.01) continue;
    const a1 = side(i, 1), a2 = side(i + 1, 1), b2 = side(i + 1, -1), b1 = side(i, -1);
    c.beginPath(); c.moveTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.lineTo(b2[0], b2[1]); c.lineTo(b1[0], b1[1]); c.closePath();
    c.fillStyle = colFn(u, p); c.fill();
  }
}

// ---------- 3D-Helfer ----------
const PHI = (1 + Math.sqrt(5)) / 2;
/** Rechnen mit Punkten [x, y, z]: Länge 1, Skalarprodukt, Kreuzprodukt, Zwischenpunkt */
export const nrm3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const dot3 = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const cross3 = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
export const lerp3 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u), mix(p[2], q[2], u)];
/** Fußball = abgestumpfter Ikosaeder: 12 Fünfecke, 20 Sechsecke */
export const FUSSBALL = (() => {
  const V = [];
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) V.push([0, s1, s2 * PHI], [s1, s2 * PHI, 0], [s2 * PHI, 0, s1]);
  const N = V.map((v, i) => V.map((w, j) => j).filter(j => j !== i && Math.abs(Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) - 2) < 1e-6));
  const tw = (i, j) => nrm3(lerp3(V[i], V[j], 1 / 3)), faces = [];
  V.forEach((v, i) => {
    const c = nrm3(v), u = nrm3(cross3(c, Math.abs(c[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), w = cross3(c, u);
    const pts = N[i].map(j => tw(i, j)).sort((p, q) => Math.atan2(dot3(p, w), dot3(p, u)) - Math.atan2(dot3(q, w), dot3(q, u)));
    faces.push({ pts, c, pent: true });
  });
  for (let i = 0; i < 12; i++) for (const j of N[i]) for (const k of N[j]) if (i < j && j < k && N[k].includes(i)) {
    faces.push({ pts: [tw(i, j), tw(j, i), tw(j, k), tw(k, j), tw(k, i), tw(i, k)], c: nrm3([V[i][0] + V[j][0] + V[k][0], V[i][1] + V[j][1] + V[k][1], V[i][2] + V[j][2] + V[k][2]]), pent: false });
  }
  faces.forEach((f, id) => {
    f.id = id; f.arc = [];
    f.pts.forEach((p, n) => { const q = f.pts[(n + 1) % f.pts.length]; for (let k = 0; k < 4; k++) f.arc.push(nrm3(lerp3(p, q, k / 4))); });
  });
  return faces;
})();
/** Körper → Welt: erst um die Drehachse (z) rollen, dann die Achse zum Betrachter kippen */
export function kugelDrehung(a, tilt = 0.55) {
  const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
  const R = p => { const x = p[0] * ca - p[1] * sa, y = p[0] * sa + p[1] * ca; return [x, y * ct - p[2] * st, y * st + p[2] * ct]; };
  R.m = [ca, sa, ct, st];   // für flaechenPfad: dieselbe Rechnung ohne neue Arrays je Punkt
  return R;
}
/** Welt → Körper: Umkehrung von kugelDrehung */
export function kugelUmkehr(a, tilt = 0.55) {
  const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
  return (x, y, z) => { const y1 = y * ct + z * st, z1 = -y * st + z * ct; return [x * ca + y1 * sa, -x * sa + y1 * ca, z1]; };
}
/** Rückseite wird auf den Rand gedrückt, so schließen Flächen am Rand sauber ab */
export const kugelPunkt = (p, r) => { if (p[2] >= 0) return [p[0] * r, p[1] * r]; const l = Math.hypot(p[0], p[1]) || 1; return [p[0] / l * r, p[1] / l * r]; };
/** Fläche als Pfad: wie kugelPunkt(R(p), r) je Randpunkt, aber ohne Hilfs-Arrays (ein Ball sind sonst ~1600 Arrays je Bild) */
export function flaechenPfad(c, f, R, r) {
  c.beginPath();
  if (!R.m) { f.arc.forEach((p, n) => { const [x, y] = kugelPunkt(R(p), r); if (n) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); return; }
  const [ca, sa, ct, st] = R.m, A = f.arc;
  for (let n = 0; n < A.length; n++) {
    const p = A[n], x0 = p[0] * ca - p[1] * sa, y0 = p[0] * sa + p[1] * ca, X = x0, Y = y0 * ct - p[2] * st, Z = y0 * st + p[2] * ct;
    let x, y;
    if (Z >= 0) { x = X * r; y = Y * r; } else { const l = Math.hypot(X, Y) || 1; x = X / l * r; y = Y / l * r; }
    if (n) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.closePath();
}
const imgs = new Map(), imgOf = (L, n) => { if (!imgs.has(n)) imgs.set(n, L.createImageData(n, n)); return imgs.get(n); };
/** Pro-Pixel-Kugel: fn(Weltnormale) → [r,g,b] */
export function kugelBild(c, r, fn) {
  const L = ballEbene(c, r, 96), n = L.n, im = imgOf(L, n), d = im.data; d.fill(0);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, q = x * x + y * y; if (q > 1.06) continue;
    const z = Math.sqrt(Math.max(0, 1 - q)), col = fn(x, y, z), o = (j * n + i) * 4;
    d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  L.putImageData(im, 0, 0); ballEbeneAuf(c, L, r);
}
/** Richtung zum Licht */
export const KUGEL_LICHT = nrm3([-0.55, -0.6, 0.6]);
/** Farbe [r, g, b] an der Stelle u = 0..1 einer Reihe von Farben */
export const farbRampe = (stops, u) => { u = clamp(u, 0, 0.9999) * (stops.length - 1); const k = Math.floor(u), f = u - k; return stops[k].map((v, n) => mix(v, stops[k + 1][n], f)); };
/** Parallele Linien entlang der Spur, je Eintrag in offs (Abstand in Radien); Farbe und Breite aus (u, p, j) */
export function ballLinien(c, pts, r, offs, colFn, wFn) {
  c.lineCap = "round";
  offs.forEach((o, j) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], u = p.age / SPUR_DAUER; if (u >= 1 || p.k <= 0.01) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d * o * r, ny = dx / d * o * r;
      c.beginPath(); c.moveTo(p.x + nx, p.y + ny); c.lineTo(q.x + nx, q.y + ny); c.strokeStyle = colFn(u, p, j); c.lineWidth = wFn(u, p, j); c.stroke();
    }
  });
}
