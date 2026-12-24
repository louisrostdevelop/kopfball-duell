// Graf Schlürf: Vampir mit Tomate als Hut, Kringelhalm bis in den Mundwinkel, Fliege = schlafende Fledermaus.
// Tor: der Halm wird zur Tröte, die Tomate schlägt einen Salto, die Fliege wacht auf und dreht eine Runde. Gegentor: der
// Tomate geht die Luft aus, ihr Blätterkranz segelt herunter. Super: Riesenhalm quer über das Feld (feld, aus dem zustand)
import { G, GOAL_W, INK, TAU, W, back, blit, clamp, ell, eo, glow, hash, layer, lokal, mix, pfad, poly, shade, shape, smooth, spurBand, stuecke, whiteOutside } from "../../zeichnen.js";

const TOMATE = "#f0432b", BLATT = "#3fa34d", CREME = "#fff3dc", HAAR = "#5a2f63", GLANZ = "#9a6aa8", LID = "#8b6cc6", MUND = "#5c1a4a", SAFT = "#ff7a45", KERN = "#ffe9b0", GOLD = "#ffc61a";
const ink = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
const oval = (c, x, y, a, b = a, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); };
const weiss = (c, w) => { c.lineWidth = w; c.strokeStyle = "#fff"; c.stroke(); };

// ---------- Was der Kopf im Spiel gerade tut ----------
// feld() läuft je Bild vor den Spielern und legt hier ab, was nur der Spielstand weiß; kopf.front erkennt sich an Ort und Uhr
// wieder. In Menüs gibt es keinen Eintrag: dort zeigt der Kopf seine normalen Stimmungen
const LAGE = [null, null];
const lage = (x, y, t) => LAGE.find(l => l && l.x === x && l.y === y && l.t + l.i * 3 === t) || null;
/** Sekunden seit dem Tor, wie man sie sieht (die ersten 0,9 s laufen in Zeitlupe), aus moodT; -1: keine Szene */
const seitTor = p => { const r = 3 - p.moodT; return !p.mood || r < 0 || r >= 2.95 ? -1 : r < 0.252 ? r / 0.28 : r + 0.648; };
const SZENE = 1.75;
/** Backen beim Super nach seiner Uhr: [eingezogen, aufgeblasen, pustet], je 0 bis 1 */
function backen(z) {
  if (z.an === 2) { const t = 0.5 - z.nach; return [0, 0.9 * (1 - smooth((t - 0.06) / 0.26)), t < 0.42 ? 1 : 0]; }
  if (z.an !== 1) return [0, 0, 0];
  if (z.ohne) return [smooth(z.t / 0.08) * (1 - smooth((z.t - 0.14) / 0.08)), 0.9 * smooth((z.t - 0.17) / 0.16), 0];
  return [smooth(z.t / 0.1) * (1 - smooth((z.t - 0.42) / 0.16)), 0.45 * smooth((z.t - 0.5) / 0.4) + 0.5 * smooth((z.t - 0.95) / 0.18), 0];
}

// ---------- Trinkhalm ----------
const bez = (a, b, d, e, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t * t * t * e[k]); });
const bogen = (x, y, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const laenge = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
/** Ort und Richtung nach der Strecke s */
function punkt(p, s) {
  for (let i = 1; i < p.length; i++) {
    const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], d = Math.hypot(dx, dy);
    if (s <= d || i === p.length - 1) { const k = d ? clamp(s / d, 0, 1) : 0; return [p[i - 1][0] + dx * k, p[i - 1][1] + dy * k, Math.atan2(dy, dx), i]; }
    s -= d;
  }
  return [...p[0], 0, 0];
}
const zug = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
/** Gestreifter Halm aus Teilstücken (spätere liegen oben); w Breite, lw Kontur, st Streifen, lauf verschiebt sie */
function halm(c, teile, w, lw, st, lauf = 0, fein = true) {
  let von = 0; c.lineJoin = "round"; c.lineCap = "butt";
  teile.forEach((q, i) => {
    let t = q; if (i) { const v = teile[i - 1].slice(-3, -1); t = [...v, ...q]; von -= laenge([...v, q[0]]); }   // Naht überlappen
    zug(c, t); ink(c, w + lw * 2);
    c.lineWidth = w; c.strokeStyle = CREME; c.stroke(); c.setLineDash([st, st]); c.lineDashOffset = von - lauf; c.strokeStyle = TOMATE; c.stroke(); c.setLineDash([]);
    if (fein) {   // rund statt flach: Schatten unten, Licht oben
      c.save(); c.translate(0, w * 0.27); zug(c, t); c.lineWidth = w * 0.4; c.strokeStyle = "rgba(60,10,60,.17)"; c.stroke();
      c.translate(-w * 0.12, -w * 0.48); zug(c, t); c.lineWidth = w * 0.17; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke(); c.restore();
    }
    von += laenge(t);
  });
}

// ---------- Tomate ----------
const farbmix = (a, b, k) => "#" + a.map((v, i) => Math.round(mix(v, b[i], k)).toString(16).padStart(2, "0")).join("");
/** Leer getrunken: schlapp wie eine Mütze ohne Luft, der Zipfel mit dem Blattkranz hängt seitlich über; glatt und rot, um 0,0 wie die Tomate */
function beutel(c, r, lw, { wackel = 0, kranz = true, stufe = 2, rand = true } = {}) {
  const form = () => pfad(c, r, [["M", -1.06, 0.46], ["C", -1.34, 0.72, -1.22, 1.16, -0.88, 1.06], ["C", -0.62, 0.98, -0.6, 0.76, -0.3, 0.8], ["C", 0.05, 0.9, 0.5, 0.92, 0.82, 0.82], ["C", 1.14, 0.7, 1.12, 0.34, 0.86, 0.16], ["C", 0.62, 0, 0.3, -0.12, 0.08, 0.08], ["C", -0.12, -0.1, -0.76, -0.06, -1.06, 0.46], ["Z"]]);
  const blatt = q => { c.save(); c.translate(-1.04 * r, 0.66 * r); c.rotate(-1.75 + wackel * 0.1); c.scale(0.78, 0.78); blaetter(c, r, lw * 1.2, wackel, q); c.restore(); };
  c.lineJoin = c.lineCap = "round"; if (rand) { form(); weiss(c, lw * 2.8); if (kranz) blatt(true); }
  form(); const g = c.createRadialGradient(-r * 0.3, r * 0.15, r * 0.08, 0, r * 0.4, r * 1.25); g.addColorStop(0, shade(TOMATE, 0.42)); g.addColorStop(0.4, TOMATE); g.addColorStop(1, shade(TOMATE, -0.26)); c.fillStyle = g; c.fill();
  if (stufe) {
    pfad(c, r, [["M", 0.08, 0.1], ["Q", 0.12, 0.28, 0.04, 0.42], ["M", -0.72, 0.4], ["Q", -0.8, 0.58, -0.74, 0.76]]); c.lineWidth = lw * 0.7; c.strokeStyle = "#a32a1c"; c.stroke();   // zwei Dellen
    oval(c, -0.4 * r, 0.22 * r, 0.24 * r, 0.1 * r, -0.22); c.fillStyle = "rgba(255,255,255,.88)"; c.fill(); oval(c, 0.56 * r, 0.24 * r, 0.13 * r, 0.07 * r, 0.45); c.fill();
  }
  form(); ink(c, lw); if (kranz) blatt(false);
}
/** um 0,0 mit Radius r; voll 0 (leer) bis 1 (prall), kranz: Blätter dran, gold 0 bis 1 */
function tomate(c, r, lw, { voll = 1, wackel = 0, kranz = true, stufe = 2, rand = true, gold = 0 } = {}) {
  if (voll < 0.3) { c.save(); c.translate(0, 0.84 * r); c.scale(1, 1 + voll * 0.7); c.translate(0, -0.84 * r); beutel(c, r, lw, { wackel, kranz, stufe, rand }); c.restore(); return; }
  const h = r * 0.84 * mix(0.62, 1, voll), b = r * mix(1.02, 1, voll), m = r * 0.84 - h, col = gold ? farbmix([240, 67, 43], [255, 198, 26], gold) : TOMATE;
  const form = () => { c.beginPath(); c.moveTo(0, m - h * 0.8); c.bezierCurveTo(b * 0.38, m - h * 1.16, b * 1.06, m - h * 0.86, b * 1.04, m + h * 0.05); c.bezierCurveTo(b * 1.02, m + h * 0.76, b * 0.5, m + h, 0, m + h); c.bezierCurveTo(-b * 0.5, m + h, -b * 1.02, m + h * 0.76, -b * 1.04, m + h * 0.05); c.bezierCurveTo(-b * 1.06, m - h * 0.86, -b * 0.38, m - h * 1.16, 0, m - h * 0.8); c.closePath(); };
  c.lineJoin = c.lineCap = "round";
  if (rand) { form(); weiss(c, lw * 2.8); if (kranz) { c.save(); c.translate(0, m - h * 0.95); blaetter(c, r, lw, wackel, true); c.restore(); } }
  form(); const g = c.createRadialGradient(-b * 0.35, m - h * 0.35, r * 0.08, 0, m, b * 1.2); g.addColorStop(0, shade(col, 0.4)); g.addColorStop(0.35, col); g.addColorStop(1, shade(col, -0.32)); c.fillStyle = g; c.fill();
  oval(c, -b * 0.7, m + h * 0.1, r * 0.13, r * 0.25 * (h / r), 0.3); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); if (stufe > 1) { oval(c, -b * 0.6, m + h * 0.52, r * 0.055); c.fill(); }
  form(); ink(c, lw);
  if (kranz) { c.save(); c.translate(0, m - h * 0.95); blaetter(c, r, lw, wackel); c.restore(); }
}
/** Blätterkranz mit Stiel um 0,0 */
function blaetter(c, r, lw, wackel, rand = false) {
  const sp = [[-0.98, 0.3], [-0.42, 0.62], [0.2, 0.66], [0.86, 0.3], [0.44, -0.2], [-0.5, -0.18]], tl = [[-0.5, 0.24], [-0.1, 0.27], [0.36, 0.25], [0.4, 0.02], [-0.06, -0.04], [-0.42, 0.03]];
  c.beginPath(); c.moveTo(tl[5][0] * r, tl[5][1] * r);
  sp.forEach(([u, v], i) => { const q = tl[i], l = tl[(i + 5) % 6], v2 = v + wackel * 0.05 * (i % 2 ? 1 : -1); c.quadraticCurveTo((u + l[0]) * 0.5 * r, (l[1] - 0.04 + (v2 - l[1]) * 0.35) * r, u * r, v2 * r); c.quadraticCurveTo((u + q[0]) * 0.5 * r, (q[1] + 0.02 + (v2 - q[1]) * 0.35) * r, q[0] * r, q[1] * r); });
  c.closePath(); if (rand) { weiss(c, lw * 2.8); return; }
  c.fillStyle = BLATT; c.fill(); ink(c, lw * 0.75);
  c.beginPath(); c.moveTo(-r * 0.05, r * 0.05); c.quadraticCurveTo(-r * 0.02, -r * 0.14, -r * 0.22, -r * 0.24); ink(c, lw * 2.4); c.lineWidth = lw * 1.15; c.strokeStyle = "#2b8f3c"; c.stroke();
}

// ---------- Fledermaus: schläft als Fliege am Kinn, wacht beim Tor auf ----------
/** um 0,0, Spannweite etwa r; schlag 0 bis 1 Flügel hoch, wach: Augen auf, schlapp: Flügel hängen */
function fledermaus(c, r, lw, { schlag = 0, wach = 0, schlapp = 0, stufe = 2 } = {}) {
  if (!stufe) {
    const f = poly([[0, 0], [-0.52 * r, -0.24 * r], [-0.46 * r, 0.24 * r], [0, 0], [0.46 * r, 0.24 * r], [0.52 * r, -0.24 * r]]);
    c.beginPath(); f(c); weiss(c, lw * 2.6); c.fillStyle = HAAR; c.fill(); ink(c, lw * 0.9); return;
  }
  const fl = (q, name, ext, malen) => { c.save(); if (q) { c.scale(q, 1); c.rotate(-schlag * 0.75 + schlapp * (q > 0 ? 0.46 : 0.26)); } teil(c, name, r, lw, ext, malen); c.restore(); };
  // erst alle weißen Ränder, dann die Teile: der Rand läuft um die ganze Figur
  for (const rand of [true, false]) { const n = rand ? "-rand" : stufe; for (const q of [-1, 1]) fl(q, "fluegel" + n, [-0.15, -0.45, 0.75, 0.4], (b, R, l) => fluegel(b, R, l, rand, stufe)); fl(0, (wach ? "wach" : "schlaf") + n, [-0.35, -0.45, 0.35, 0.35], (b, R, l) => leib(b, R, l, rand, stufe, wach)); }
}
function fluegel(c, r, lw, rand, stufe) {
  const form = () => pfad(c, r, [["M", 0.02, -0.08], ["Q", 0.22, -0.15, 0.5, -0.26], ["Q", 0.47, 0, 0.54, 0.19], ["Q", 0.43, 0.09, 0.34, 0.17], ["Q", 0.24, 0.06, 0.17, 0.15], ["Q", 0.1, 0.07, 0.02, 0.09], ["Z"]]);
  form(); if (rand) { weiss(c, lw * 2.6); return; }
  c.fillStyle = HAAR; c.fill();
  if (stufe > 1) { c.beginPath(); for (const [x, y] of [[0.34, 0.12], [0.17, 0.1]]) { c.moveTo(0.42 * r, -0.17 * r); c.lineTo(x * r, y * r); } c.lineWidth = lw * 0.45; c.strokeStyle = GLANZ; c.stroke(); }
  form(); ink(c, lw * 0.85);
}
function leib(c, r, lw, rand, stufe, wach) {
  if (wach) pfad(c, r, [["M", -0.17, 0], ["L", -0.17, -0.27], ["L", -0.07, -0.17], ["L", 0.07, -0.17], ["L", 0.17, -0.27], ["L", 0.17, 0], ["Q", 0.15, 0.19, 0, 0.19], ["Q", -0.15, 0.19, -0.17, 0], ["Z"]]);
  else pfad(c, r, [["M", -0.115, 0.02], ["L", -0.11, -0.2], ["L", -0.04, -0.13], ["L", 0.04, -0.13], ["L", 0.11, -0.2], ["L", 0.115, 0.02], ["Q", 0, 0.18, -0.115, 0.02], ["Z"]]);
  if (rand) { weiss(c, lw * 2.6); return; }
  c.fillStyle = "#7a4384"; c.fill(); ink(c, lw * 0.8);
  if (wach) { for (const q of [-1, 1]) { oval(c, q * 0.075 * r, -0.03 * r, 0.062 * r, 0.075 * r); c.fillStyle = "#fff"; c.fill(); oval(c, q * 0.065 * r, -0.02 * r, 0.034 * r); c.fillStyle = INK; c.fill(); } c.beginPath(); c.arc(0, 0.06 * r, 0.06 * r, 0.2, Math.PI - 0.2); ink(c, lw * 0.4); }
  else if (stufe > 1) { c.beginPath(); for (const q of [-1, 1]) { c.moveTo(q * 0.03 * r, -0.03 * r); c.quadraticCurveTo(q * 0.055 * r, 0, q * 0.085 * r, -0.03 * r); } ink(c, lw * 0.4); }
}

// ---------- Vorgezeichnete Teile ----------
/**
 * malen(c, r, lw) um 0,0 aus einem Zwischenbild, Ausdehnung in Kopfradien [links, oben, rechts, unten]. Köpfe stehen auch in
 * Menüs mit anderem Maß als das Feld: die Auflösung folgt den echten Bildpunkten, in Stufen von 1,25. Kleine Köpfe direkt
 */
function teil(c, name, r, lw, [x0, y0, x1, y1], malen) {
  const q = groesse(c, r), feld1 = layer("vampir-mass", 0, 0, 1, 1, () => {}).sc;
  if (!feld1 || r < 24 || q < 20) { malen(c, r, lw); return; }
  const n = Math.ceil(Math.log(q) / Math.log(1.25)), E = 50; c.save(); c.scale(r / E, r / E);
  blit(c, layer(`vampir-${name}-${n}`, x0 * E, y0 * E, x1 * E, y1 * E, b => malen(b, E, E * 0.085), 1.25 ** n / E / feld1)); c.restore();
}

// ---------- Kopf ----------
/** Größe in echten Bildpunkten: 0 winzig, 1 klein, 2 volle Details */
const groesse = (c, r) => { const m = c.getTransform(); return r * Math.hypot(m.a, m.b); };
const stufeVon = (c, r) => { const q = groesse(c, r); return q < 15 ? 0 : q < 34 ? 1 : 2; };
/** Alles, was sich bewegt, aus Zeit, Stimmung und Lage: für back und front dasselbe */
function haltung(c, x, y, r, dir, o) {
  const t = o.t || 0, l = lage(x, y, o.t), mood = o.mood || (o.effort ? "angry" : ""), stufe = stufeVon(c, r);
  const vx = l ? clamp(l.vx * dir / 600, -1.2, 1.2) : 0, vy = l ? clamp(l.vy / 1000, -1, 1) : 0;
  const k = l && l.k >= 0 && l.k < SZENE && l.mood === mood ? l.k : -1, tor = k >= 0 && mood === "happy", weg = k >= 0 && mood === "sad", ruhig = !!(l && l.calm), sz = o.szene || null;
  // ab und zu ein Gähnen: nur in Ruhe
  const gt = (t + 3) % 11, gaehn = !sz && !mood && o.t !== undefined && !ruhig && Math.abs(vx) < 0.2 && stufe && gt > 9.6 ? Math.sin((gt - 9.6) / 1.4 * Math.PI) : 0;
  const kipp = (mood === "sad" ? 0.62 : mood === "angry" ? -0.2 : mood === "happy" ? -0.1 : 0) + Math.sin(t * 2.6) * 0.035 + vx * 0.28 - vy * 0.3 + gaehn * 0.25 - (sz ? sz.backe * 0.3 : 0) + (tor && !ruhig ? Math.sin(k * 14) * 0.12 * (1 - k / SZENE) : 0);
  return { t, l, mood, gross: groesse(c, r) > 90, stufe, vx, vy, k, tor, weg, ruhig, gaehn, kipp, sz };
}
function ohr(c, r, lw, s, kipp, k, stufe) {
  c.save(); c.scale(s, 1); c.translate(r * 0.86, r * 0.08); c.rotate(kipp); if (stufe) teil(c, "ohr" + k, r, lw, [-0.35, -0.95, 1, 0.5], (b, R, l) => muschel(b, R, l, k, 2)); else muschel(c, r, lw, k, 0); c.restore();
}
function muschel(c, r, lw, k, stufe) {
  const f = () => pfad(c, r * k, [["M", -0.12, -0.38], ["Q", 0.3, -0.5, 0.76, -0.72], ["Q", 0.74, -0.05, 0.38, 0.2], ["Q", 0.12, 0.36, -0.1, 0.22], ["Z"]]);
  f(); weiss(c, lw * 2.8); c.fillStyle = "#c3b0e6"; c.fill(); ink(c, lw);
  pfad(c, r * k, [["M", 0.1, -0.24], ["Q", 0.4, -0.36, 0.62, -0.53], ["Q", 0.57, -0.08, 0.3, 0.08], ["Q", 0.14, 0.1, 0.1, -0.24], ["Z"]]); c.fillStyle = "#f59ac0"; c.fill();
  if (stufe > 1) { c.beginPath(); c.moveTo(0.16 * r * k, -0.02 * r * k); c.quadraticCurveTo(0.34 * r * k, -0.12 * r * k, 0.42 * r * k, -0.3 * r * k); c.lineWidth = lw * 0.5; c.strokeStyle = "#d9709f"; c.stroke(); }
}
/** Halm am Kopf in Kopfradien: [Teilstücke]; wurzel = Loch in der Tomate */
function kopfHalm(H, [wx, wy]) {
  const { mood, stufe, vx, t } = H, w = -vx * 0.07 + Math.sin(t * 2.8) * 0.012, mund = mood === "happy" ? [0.5, 0.43] : [0.42, 0.44];
  if (mood === "sad") return [[...bez([wx, wy], [wx + 0.1, wy - 0.4], [0.74, -1.62], [0.86, -1.2], 8), ...bez([0.86, -1.2], [1, -0.7], [1.16 + w, -0.2], [1.12 + w * 2, 0.62], 8)]];
  const wut = mood === "angry", cx = (wut ? 0.94 : 0.86) + w, cy = wut ? -1.2 : -1.1, R = 0.23;   // über der prallen Tomate höher
  if (!stufe) return [[...bez([wx, wy], [wx + 0.05, wy - 0.3], [1.05, -1.6], [1.14, -0.8], 8), ...bez([1.14, -0.8], [1.24, 0.2], [1.2, 0.62], [0.72, 0.62], 8)]];   // Mundende am Rand: das Gesicht bleibt frei
  const unten = mood === "angry" ? [...bez([cx + R, cy], [1.16, -0.75], [1.2, -0.45], [1.1 + w, -0.2], 6), ...bez([1.1 + w, -0.2], [1.32, 0.1], [1.04, 0.2], [1.12, 0.3], 5), ...bez([1.12, 0.3], [1.1, 0.56], [0.8, 0.5], mund, 6)] : bez([cx + R, cy], [1.16 + w, -0.5], [1.34 + w * 0.5, 0.56], mund, 14);
  return [[...bez([wx, wy], [wx + 0.05, wy - (wut ? 0.34 : 0.24)], [cx - (wut ? 0.22 : 0.3), cy - R - (wut ? 0.1 : 0.02)], [cx, cy - R], 8), ...bogen(cx, cy, R, -Math.PI / 2, Math.PI * 0.8, 10)], [...bogen(cx, cy, R, Math.PI * 0.8, TAU, 10), ...unten]];
}
/** Der Halm wird zur Tröte: q 0 eingerollt bis 1 gestreckt */
function troete(q) { const l = mix(0.4, 1.3, q), ex = 0.4 + l, ey = 0.43 - 0.26 * q, R = mix(0.27, 0.13, q); return [[...bez([0.4, 0.43], [0.4 + l * 0.4, 0.45], [ex - 0.2, ey], [ex, ey], 8), ...bogen(ex, ey - R, R, Math.PI / 2, Math.PI / 2 - TAU * mix(1.05, 0.55, q), 12)]]; }

/** Volle Backe: außen Kontur mit weißem Rand, auf dem Gesicht nur ein weicher Bogen; q 0 bis 1 */
function backe(c, r, lw, s, q) {
  const x = (0.13 + s * mix(0.5, 0.82, q)) * r, y = mix(0.36, 0.42, q) * r, R = mix(0.14, 0.6, q) * r, haut = farbmix([216, 202, 240], [255, 128, 112], q * 0.85);
  c.save(); c.globalAlpha *= Math.min(1, q * 3); c.save(); c.beginPath(); c.rect(-4 * r, -4 * r, 8 * r, 8 * r); c.arc(0, 0, r, 0, TAU); c.clip("evenodd"); oval(c, x, y, R); weiss(c, lw * 5); ink(c, lw * 2); c.restore();
  const g = c.createRadialGradient(x - R * 0.3, y - R * 0.35, R * 0.1, x, y, R); g.addColorStop(0, shade(haut, 0.4)); g.addColorStop(0.6, haut); g.addColorStop(1, shade(haut, -0.16)); oval(c, x, y, R); c.fillStyle = g; c.fill();
  c.beginPath(); c.arc(x, y, R, s > 0 ? Math.PI * 0.55 : -Math.PI * 0.45, s > 0 ? Math.PI * 1.45 : Math.PI * 0.45); c.lineWidth = lw * 0.6; c.strokeStyle = shade(haut, -0.45); c.stroke();
  oval(c, x - R * 0.38, y - R * 0.45, R * 0.2, R * 0.12, -0.6); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); c.restore();
}
const zahn = (c, r, lw, x, y, s) => { pfad(c, r, [["M", x - 0.07 * s, y], ["L", x + 0.07 * s, y], ["Q", x + 0.055 * s, y + 0.1 * s, x, y + 0.19 * s], ["Q", x - 0.055 * s, y + 0.1 * s, x - 0.07 * s, y], ["Z"]]); c.fillStyle = "#fff"; c.fill(); ink(c, lw * 0.5); };
function gesicht(c, r, lw0, H, blick, blink) {
  const lw = H.stufe ? lw0 : Math.min(lw0, r * 0.13), { mood, stufe, gaehn, k } = H, fx = H.stufe ? 0.13 : -0.02, gap = H.stufe ? 0.3 : 0.38, es = stufe ? 0.265 : 0.36, sz = H.sz, weit = (sz && sz.augen === "weit") || (H.l && H.l.backen && !mood && (H.l.backen[1] > 0.6 || H.l.backen[2])) || (H.tor && k < 0.28) || (H.weg && k < 0.55), pust = H.tor && k > 0.2 && k < 1.2 && !H.ruhig, saug = (H.l && H.l.backen && !mood && H.l.backen[0] > 0.3) || (sz && sz.augen === "zu"), press = sz && sz.augen === "press", [zieh, voll, puste] = H.l && H.l.backen && !mood ? H.l.backen : [0, 0, 0];
  const zu = blink || gaehn > 0.3 || saug;
  c.fillStyle = "#ff7fae"; c.globalAlpha *= 0.5; for (const s of [-1, 1]) { oval(c, (fx + s * 0.53) * r, 0.33 * r, (pust ? 0.2 : 0.13) * r, (pust ? 0.17 : 0.1) * r); c.fill(); } c.globalAlpha *= 2;
  if (sz && sz.backe > 0.02) for (const s of [-1, 1]) backe(c, r, lw, s, sz.backe);
  if (voll > 0.02) for (const s of [-1, 1]) backe(c, r, lw, s, voll * 0.72);
  if (zieh > 0.05) for (const s of [-1, 1]) {   // Wangen eingezogen: dunkle Mulden mit Falte
    const x = (fx + s * 0.6) * r; c.save(); c.globalAlpha *= zieh; oval(c, x, 0.42 * r, 0.17 * r, 0.27 * r, s * 0.25); c.fillStyle = "#a98be0"; c.fill();
    c.lineCap = "round"; c.beginPath(); c.moveTo(x - s * 0.02 * r, 0.16 * r); c.quadraticCurveTo(x - s * 0.24 * r, 0.42 * r, x - s * 0.05 * r, 0.68 * r); ink(c, lw * 0.8); c.restore();
  }
  for (const s of [-1, 1]) {
    const ex = (fx + s * gap) * r, e = es * r;
    if (press) { c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(ex + s * e * 0.7, -e * 0.55); c.lineTo(ex - s * e * 0.6, e * 0.05); c.lineTo(ex + s * e * 0.7, e * 0.55); ink(c, lw * 1.1); continue; }   // zugekniffen: > <
    if ((mood === "happy" && !weit) || zu) {   // froh: Bögen nach oben, geschlossen: nach unten
      c.beginPath(); if (mood === "happy") c.arc(ex, e * 0.42, e * 0.74, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(ex - e * 0.78, 0); c.quadraticCurveTo(ex, e * 0.55, ex + e * 0.78, 0); } ink(c, lw * (stufe ? 1.05 : 1.3)); continue;
    }
    if (!stufe) {   // winzig: große Punkte, bei Wut und Trauer oben schräg abgeschnitten, mit Lidstrich
      const n = mood === "angry" ? s * 0.55 : mood === "sad" ? s * -0.45 : 0; c.save(); if (n && !weit) { c.beginPath(); c.moveTo(ex - 2 * e, n * 2 * e); c.lineTo(ex + 2 * e, -n * 2 * e); c.lineTo(ex + 2 * e, 3 * e); c.lineTo(ex - 2 * e, 3 * e); c.closePath(); c.clip(); }
      oval(c, ex, e * 0.14, e * 0.56, e * (n ? 0.72 : 0.82)); c.fillStyle = INK; c.fill(); c.restore(); if (n && !weit) { c.lineCap = "round"; c.beginPath(); c.moveTo(ex - e * 0.8, n * 0.8 * e); c.lineTo(ex + e * 0.8, -n * 0.8 * e); ink(c, lw * 0.9); } continue;
    }
    const auge = () => { c.beginPath(); c.ellipse(ex, 0, e * 0.86, e * (weit ? 1.16 : 1), 0, 0, TAU); };
    auge(); c.fillStyle = "#fff"; c.fill(); c.save(); auge(); c.clip();
    const px = ex + Math.cos(blick) * e * 0.32, py = Math.sin(blick) * e * 0.3 + e * 0.1, pr = e * (weit ? 0.34 : 0.52);
    oval(c, px, py, pr); c.fillStyle = INK; c.fill();
    if (stufe > 1 && !weit) { c.beginPath(); c.arc(px, py + e * 0.05, e * 0.36, 0.25, Math.PI - 0.25); c.lineWidth = e * 0.16; c.strokeStyle = "#a06ae0"; c.stroke(); }
    oval(c, px - e * 0.17, py - e * 0.2, e * 0.17); c.fillStyle = "#fff"; c.fill(); if (mood === "sad" && stufe) { oval(c, px + e * 0.18, py + e * 0.2, e * 0.12); c.fill(); }
    if (!weit) {   // Lider: Genießer halb zu, bei Wut und Trauer schräg
      const n = mood === "angry" ? s * -0.44 : mood === "sad" ? s * 0.42 : 0, ly = -e + e * 2 * (mood ? 0.32 : 0.36);
      c.beginPath(); c.moveTo(ex - e, -e * 1.3); c.lineTo(ex + e, -e * 1.3); c.lineTo(ex + e, ly + n * e); c.lineTo(ex - e, ly - n * e); c.closePath(); c.fillStyle = LID; c.fill(); if (stufe) ink(c, lw * 0.95);
    }
    c.restore(); auge(); ink(c, lw * 0.7);
    if (!weit && stufe > 1) { c.beginPath(); c.moveTo(ex + s * e * 0.78, -e * 0.42); c.lineTo(ex + s * e * 1.18, -e * 0.7); ink(c, lw * 0.8); }
  }
  // Brauen: geschwungen, außen spitz
  const by = weit ? -0.5 : mood === "happy" ? -0.36 : mood === "angry" ? -0.29 : -0.36;
  if (stufe) for (const s of [-1, 1]) { const n = mood === "angry" || press ? 0.15 : mood === "sad" ? -0.13 : mood === "happy" || weit ? -0.05 : 0; c.save(); c.translate((fx + s * gap) * r, r * by); c.scale(s, 1); pfad(c, r, [["M", -0.2, n + 0.03], ["Q", 0.06, -n * 0.6 - 0.13, 0.28, -n - 0.05], ["Q", 0.06, -n * 0.6 + 0.01, -0.19, n + 0.11], ["Z"]]); c.fillStyle = HAAR; c.fill(); c.lineWidth = lw * (mood === "angry" ? 0.8 : 0.5); c.strokeStyle = HAAR; c.stroke(); c.restore(); }
  if (H.weg && k > 0.8 && stufe) { const q = H.ruhig ? 1 : back((k - 0.8) / 0.25); klecks(c, 0.12 * r, 0.2 * r, 0.17 * r * q, 5, lw * 0.6); }   // ein Klecks landet auf der Nase
  // Mund
  if (pust || (sz && !mood) || (H.l && H.l.riese && !mood) || saug) { const q = pust ? 0.09 : puste ? 0.17 : zieh > 0.3 ? 0.085 : 0.11; oval(c, 0.38 * r, 0.44 * r, q * r, q * 1.15 * r); c.fillStyle = MUND; c.fill(); ink(c, lw * 0.85); return; }
  if (gaehn > 0.12) { oval(c, 0.16 * r, 0.52 * r, 0.2 * r, 0.27 * gaehn * r); c.fillStyle = MUND; c.fill(); ink(c, lw * 0.85); if (gaehn > 0.5) { zahn(c, r, lw, 0.07, 0.52 - 0.23 * gaehn, 0.9); zahn(c, r, lw, 0.25, 0.52 - 0.23 * gaehn, 0.9); } return; }
  if (mood === "happy") {
    const maul = [["M", -0.27, 0.3], ["Q", 0.14, 0.4, 0.54, 0.3], ["Q", 0.52, 0.82, 0.14, 0.82], ["Q", -0.25, 0.82, -0.27, 0.3], ["Z"]];
    pfad(c, r, maul); c.fillStyle = MUND; c.fill(); c.save(); c.clip(); oval(c, 0.12 * r, 0.82 * r, 0.25 * r, 0.18 * r); c.fillStyle = "#ff7fae"; c.fill(); c.restore(); pfad(c, r, maul); ink(c, lw * 0.9);
    zahn(c, r, lw, -0.09, 0.355, stufe ? 1.25 : 2); if (stufe) zahn(c, r, lw, 0.3, 0.36, 1.25);
    if ((H.tor && k >= 1.2) || sz) saftbart(c, r, stufe, H.ruhig ? 0 : k || 0);
  } else if (mood === "sad") {
    pfad(c, r, [["M", -0.1, 0.65], ["Q", 0.01, 0.45, 0.13, 0.5], ["Q", 0.27, 0.45, 0.38, 0.64]]); ink(c, lw * (stufe ? 1 : 1.3)); zahn(c, r, lw, 0.02, 0.51, stufe ? 1 : 1.4); if (stufe) zahn(c, r, lw, 0.26, 0.51, 1);
  } else if (mood === "angry") {
    pfad(c, r, [["M", -0.26, 0.42], ["Q", 0.1, 0.3, 0.42, 0.37], ["L", 0.42, 0.67], ["Q", 0.1, 0.57, -0.22, 0.75], ["Z"]]); c.fillStyle = MUND; c.fill(); ink(c, lw * 0.9); zahn(c, r, lw, -0.11, 0.39, 1.45); if (stufe) zahn(c, r, lw, 0.2, 0.365, 1.45);
  } else {
    pfad(c, r, [["M", -0.19, 0.36], ["Q", -0.02, 0.57, 0.34, 0.46]]); ink(c, lw * (stufe ? 1.05 : 1.3)); if (stufe) { pfad(c, r, [["M", -0.25, 0.385], ["Q", -0.2, 0.33, -0.13, 0.35]]); ink(c, lw * 0.75); } zahn(c, r, lw, 0.01, 0.475, stufe ? 1.2 : 2.1);
  }
}
/** Bart aus Tomatensaft mit hellen Kernen: hängt an beiden Enden herunter, vorn fällt ein Tropfen ab */
function saftbart(c, r, stufe, k) {
  c.lineCap = c.lineJoin = "round";
  for (const [f, b] of [[INK, 0.1], [TOMATE, 0]]) {
    c.strokeStyle = f; pfad(c, r, [["M", -0.42, 0.14], ["Q", -0.36, 0.3, -0.16, 0.26], ["Q", 0.02, 0.24, 0.12, 0.17], ["Q", 0.22, 0.24, 0.42, 0.26], ["Q", 0.62, 0.3, 0.68, 0.14]]); c.lineWidth = (0.14 + b) * r; c.stroke();
    if (stufe) for (const [x, y, u, w] of [[-0.37, 0.22, 0.5, 0.11], [-0.2, 0.28, 0.4, 0.08], [0.6, 0.22, 0.6, 0.12]]) { c.beginPath(); c.moveTo(x * r, y * r); c.lineTo(x * r, u * r); c.lineWidth = (w + b) * r; c.stroke(); }
  }
  if (!stufe) return;
  c.fillStyle = KERN; for (const [x, y, a] of [[-0.25, 0.27, 0.3], [0, 0.24, -0.5], [0.3, 0.25, 0.4], [0.6, 0.42, 1.5]]) { oval(c, x * r, y * r, 0.04 * r, 0.024 * r, a); c.fill(); }
  c.save(); c.translate(-0.42 * r, 0.12 * r); c.rotate(-0.7); blattstueck(c, 0.15 * r, 0.04 * r); c.restore();   // ein Blättchen klebt noch dran
  c.beginPath(); c.moveTo(0.42 * r, 0.21 * r); c.lineTo(0.54 * r, 0.21 * r); c.lineWidth = 0.04 * r; c.strokeStyle = "#fff"; c.stroke();
  const q = k * 1.3 % 1; shape(c, ell(0.6 * r, (0.76 + q * q * 0.5) * r, 0.06 * r, 0.08 * r), TOMATE, INK, 0.045 * r);
}
const HAARE = [["M", -1, 0.12], ["C", -1.12, -0.62, -0.72, -1.08, 0, -1.08], ["C", 0.72, -1.08, 1.1, -0.62, 1, 0], ["Q", 0.93, -0.3, 0.8, -0.46], ["Q", 0.48, -0.78, 0.14, -0.38], ["Q", -0.32, -0.82, -0.66, -0.44], ["Q", -0.86, -0.22, -0.86, 0.02], ["Q", -0.9, 0.16, -1, 0.12], ["Z"]];

/** Alles vor der Haut: Gesicht, Haare, Fliege, Tomate, Halm */
function vorderseite(c, x, y, r, dir, lw, o) {
  const H = haltung(c, x, y, r, dir, o), { t, mood, stufe, k, tor, weg, ruhig, vx, vy, sz } = H, riese = H.l && H.l.riese, blick = o.look ?? (dir > 0 ? 0 : Math.PI);
  lokal(c, x, y, dir, () => {
    gesicht(c, r, lw, H, dir > 0 ? blick : Math.PI - blick, o.blink);
    // Haare: glatt zurück, tiefe Spitze in der Stirn
    teil(c, stufe ? "haar" : "haar-klein", r, lw, [-1.35, -1.35, 1.35, 0.4], (b, R, l) => {
      const haar = () => pfad(b, R, HAARE); whiteOutside(b, 0, 0, R, haar, l); haar(); const g = b.createLinearGradient(0, -R * 1.1, 0, 0); g.addColorStop(0, shade(HAAR, 0.18)); g.addColorStop(1, HAAR); b.fillStyle = g; b.fill(); ink(b, stufe ? l : l * 0.6);
      if (stufe) { pfad(b, R, [["M", -0.84, -0.5], ["Q", -0.94, -0.36, -0.93, -0.16], ["M", 0.78, -0.62], ["Q", 0.88, -0.5, 0.92, -0.36], ["M", -0.6, -0.66], ["Q", -0.42, -0.72, -0.3, -0.64]]); b.lineWidth = l * 0.65; b.strokeStyle = GLANZ; b.stroke(); }
    });
    // Fliege am Kinn: nur wo Platz ist. Auf dem Feld steht der Schuh davor, winzig wird sie Matsch; nach dem Tor kommt sie hervor
    const flug = tor && !ruhig && k > 0.2 && k < 1.5;
    if (!flug && stufe && !H.l) { c.save(); c.translate(r * 0.08, r * (mood === "sad" ? 0.99 : 1.03)); fledermaus(c, r * 1.02, lw, { stufe, wach: tor || sz, schlag: (sz ? Math.sin(t * 24) * (0.12 + sz.backe * 0.35) : mood === "happy" ? 0.16 + Math.sin(t * 9) * 0.14 : Math.sin(t * 2.6) * 0.05) + Math.abs(vx) * 0.12 - vy * 0.25, schlapp: mood === "sad" ? 1 : 0 }); c.restore(); }
    // Tomate: kecker Hut; hüpft beim Fallen, wird bei Trauer leer, bei Wut prall
    let hx = -0.12 - vx * 0.04, hy = -1.07 - Math.max(0, vy) * 0.1, ha = -0.17 - vx * 0.07 + Math.sin(t * 2.6) * 0.02, voll = mood === "sad" ? 0 : 1, prall = mood === "angry" ? 1.17 : 1, sx = 1, sy = 1, kranz = true;
    if (sz) { voll = sz.voll; prall = sz.prall; sy = sz.sy; sx = 2 - sy; ha += (sz.voll < 1 ? 0.05 : 0) * Math.sin(t * 26); }
    if (tor && !ruhig) {
      const q = clamp((k - 0.3) / 0.85, 0, 1);
      if (k < 0.3) { sy = 1 - Math.sin(k / 0.3 * Math.PI) * 0.22; sx = 2 - sy; }
      else { hy -= Math.sin(q * Math.PI) * 1.9; hx -= Math.sin(q * Math.PI) * 0.3; ha -= smooth(q) * TAU + 0.16 * smooth(q); if (q === 1) { const e = k - 1.15; sy = 1 - 0.3 * Math.exp(-e * 7) * Math.cos(e * 22); sx = 2 - sy; ha += TAU; } }
    } else if (tor) ha -= 0.16;
    if (weg && !ruhig) { voll = 1 - smooth((k - 0.35) / 0.55); prall = k < 0.35 ? 1 + 0.16 * smooth(k / 0.3) : 1; if (k > 0.3 && k < 0.95) ha += Math.sin(k * 26) * 0.09; kranz = k < 0.35 || k > 1.1; }
    const tr = r * 0.655 * prall;
    c.save(); c.translate(hx * r, (hy + 0.54 * (1 - prall)) * r); c.rotate(ha); c.translate(0, tr * 0.84 * (1 - sy)); c.scale(sx, sy); if (voll === 1 && kranz && stufe && !sz) { c.save(); c.scale(prall, prall); teil(c, "tomate", r, lw, [-0.85, -1, 0.85, 0.75], (b, R, l) => tomate(b, R * 0.655, l, { stufe: 2 })); c.restore(); }
    else if (voll === 0 && kranz && stufe && !sz) teil(c, "leer", r, lw, [-1.4, -0.9, 0.95, 1.2], (b, R, l) => tomate(b, R * 0.655, l, { voll: 0, stufe: 2 }));
    else tomate(c, tr, lw, { voll, stufe, kranz, gold: sz ? sz.gold : 0 });
    c.restore();
    if (weg && !kranz) {   // Blätterkranz fliegt ab und segelt schaukelnd zurück
      const q = clamp((k - 0.35) / 0.75, 0, 1), s = Math.sin(q * 8) * (1 - q); c.save(); c.translate((hx + s * 0.55) * r, (hy - 0.12 - 1.35 * Math.sin(Math.min(1, q * 1.12) * Math.PI) ** 0.7 * (1 - q * 0.25)) * r); c.rotate(ha + s * 0.6); blaetter(c, r * 0.655, lw, 0, true); blaetter(c, r * 0.655, lw, 0); c.restore();
    }
    // Halm: normal, als Tröte, oder unterwegs als Riesenhalm
    const w = r * (stufe ? 0.15 : 0.26), hl = lw * (stufe ? 0.75 : 0.8);
    if (tor && k > 0.14 && k < 1.25 && !ruhig) {
      const q = smooth((k - 0.3) / 0.16) * (1 - smooth((k - 1.02) / 0.16)) * (1 + Math.sin(k * 40) * 0.03), T = troete(q).map(p => p.map(([a, b]) => [a * r, b * r]));
      zug(c, T[0].slice(4)); c.lineCap = "round"; weiss(c, w * 1.35 + lw * 3); halm(c, T, w * 1.35, hl, w * 0.95, 0, H.gross);
    } else if (!riese) {
      const a = ha, u0 = mood === "angry" ? 0.4 : 0.36 * prall, v0 = mood === "sad" ? 0.08 : mood === "angry" ? -0.24 : sz ? mix(0.06, -0.33, voll) * prall : -0.33 * prall, wo = [hx + Math.cos(a) * u0 - Math.sin(a) * v0, hy + Math.sin(a) * u0 + Math.cos(a) * v0], T = kopfHalm(H, wo).map(p => p.map(([u, v]) => [u * r, v * r])), L = T.reduce((s, p) => s + laenge(p), 0);
      // weißer Rand nur außerhalb des Kopfs
      c.lineCap = stufe ? "butt" : "round"; T.forEach((p, n) => { const f = (n ? p : p.slice(mood === "angry" ? 6 : 2)).filter(([u, v]) => u * u + v * v > r * r * (stufe ? 1.06 : 1.3)); if (f.length > 1) { zug(c, f); weiss(c, w + lw * 3.3); } });
      oval(c, wo[0] * r, wo[1] * r, w * 0.95, w * 0.5, ha + 0.45); c.fillStyle = "#7b1826"; c.fill(); ink(c, hl);
      const lauf = sz ? sz.lauf * r : mood === "sad" || ruhig ? 0 : t * r * 0.45; halm(c, T, w, hl, stufe > 1 ? w * 1.05 : L / (stufe ? 13 : 7), lauf, H.gross);
      if (sz) {   // Meister: dicke Schlucke zum Mund oder zurück in die Tomate
        const f = T.flat(), ganz = laenge(f); if (sz.schluck) for (let n = 0; n < 4; n++) { const q = ((sz.lauf * 0.32 + n / 4) % 1 + 1) % 1, [px, py] = punkt(f, ganz * q); oval(c, px, py, w * 1.05); c.fillStyle = "#ff6a45"; c.fill(); ink(c, hl); oval(c, px - w * 0.25, py - w * 0.35, w * 0.3, w * 0.18, -0.5); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); }
      } else if (stufe && mood !== "sad" && o.t !== undefined && !ruhig) {   // ein Schluck Saft wandert zum Mund
        const q = (t * 0.55) % 1.6; if (q < 1) { const f = T.flat(), [px, py, an] = punkt(f, laenge(f) * q); oval(c, px, py, w * 0.95, w * 0.82, an); c.fillStyle = "#ff6a45"; c.fill(); ink(c, hl); oval(c, px - w * 0.2, py - w * 0.3, w * 0.28, w * 0.16, -0.5); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); }
      }
      const e = T.at(-1).at(-1);
      if (mood === "sad") { oval(c, e[0], e[1], w * 0.62, w * 0.32, 0.1); c.fillStyle = "#8d1f2b"; c.fill(); ink(c, hl); if (stufe) { const q = ruhig ? 0.3 : (t * 0.6) % 1; oval(c, e[0], e[1] + (0.12 + q * q * 0.45) * r, r * 0.085 * (1 - q * 0.3), r * 0.11 * (1 - q * 0.3)); c.fillStyle = SAFT; c.fill(); ink(c, lw * 0.45); } }
      else { oval(c, e[0], e[1], r * 0.075, r * 0.13, 0.05); c.fillStyle = "#c985c9"; c.fill(); ink(c, hl); }
    }
    if (H.l && H.l.rohr && stufe) {   // Super: ein dünner Halm führt vom Mund unten in das Riesenrohr
      const ex = (H.l.rohr[0] - x) * dir, ey = H.l.rohr[1] - y;
      if (Math.hypot(ex, ey) < r * 5.5) {
        const tief = Math.min(Math.max(ey, 0.44 * r) + r * 0.6, G + 6 - y), vorn = ex > 0 ? 1 : -1, T = [bez([0.44 * r, 0.46 * r], [(0.44 + vorn * 0.4) * r, tief], [ex, tief + r * 0.1], [ex, ey - r * 0.12], 14)];
        c.lineCap = "round"; zug(c, T[0]); weiss(c, w * 1.3 + lw * 3); halm(c, T, w * 1.3, hl, w * 1.3, ruhig ? 0 : t * r * 2.4, H.gross); oval(c, T[0][0][0], T[0][0][1], r * 0.09, r * 0.13); c.fillStyle = "#c985c9"; c.fill(); ink(c, hl);
      }
    }
    if (H.l && H.l.backen && H.l.backen[2] && !ruhig && !mood) {   // Schuss: er pustet kräftig hinterher
      c.lineCap = "round"; for (const a of [-0.32, 0.02, 0.36]) { const q = (t * 3 + a) % 0.5; c.beginPath(); c.moveTo(0.44 * r + Math.cos(a) * r * (0.8 + q), 0.44 * r + Math.sin(a) * r * (0.8 + q)); c.lineTo(0.44 * r + Math.cos(a) * r * (1.25 + q), 0.44 * r + Math.sin(a) * r * (1.25 + q)); ink(c, lw * 2.2); weiss(c, lw); }
    }
    if (flug) {   // die Fliege dreht eine Runde um den Kopf, hinten herum hoch und vorn wieder herunter
      const q = smooth((k - 0.2) / 1.3), a = Math.PI / 2 + q * TAU, u = Math.sin(q * Math.PI); c.save(); c.translate(Math.cos(a) * r * (1 + 0.95 * Math.min(1, u * 1.6)) + r * 0.08, Math.sin(a) * r * (1.03 + 0.95 * u)); c.rotate(Math.sin(k * 7) * 0.18); fledermaus(c, r * (1.02 + 0.25 * u) * smooth(u * 5), lw, { stufe, wach: 1, schlag: Math.sin(k * 30) * 0.7 }); c.restore();
    }
  });
}
const kopf = {
  face: { eye: "shades", brow: "none", blush: false, mouth() {} },   // Gesicht zeichnet front selbst
  back(c, d, x, y, r, dir, lw, o) { const H = haltung(c, x, y, r, dir, o); /* nur das hintere: vorn liegt der Halm */ lokal(c, x, y, dir, () => { ohr(c, r, lw, -1, H.kipp, 1.04, H.stufe); }); },
  front(c, d, x, y, r, dir, lw, o) {
    // Groß im Schrägband des Supers (keine Lage vom Feld): der ganze Kopf ist ein Bild aus dem Speicher
    if (r > 60 && o.mood === "angry" && !o.szene && !lage(x, y, o.t) && groesse(c, r) > 20) { c.save(); c.translate(x, y); teil(c, "band" + dir, r, lw, [-1.9, -2, 1.9, 1.5], (b, R, l) => vorderseite(b, 0, 0, R, dir, l, { ...o, t: 0 })); c.restore(); return; }
    vorderseite(c, x, y, r, dir, lw, o);
  },
};

// ---------- Riesenhalm ----------
// Bahn: dieselben Zahlen wie halm() in mechanik.js
const KNICK_AB = 0.75, OBEN = 215, MY = 452, RING = 70, ECKE = 60, KNIE = 44, AUS = 0.25, FAHRT = 0.7, LOS = 1.15, SAUGEN = 0.35, B = 46;
/** Mittellinie als Teilstücke: vor dem Kringel, erste Hälfte des Kringels, Rest */
function bahn(z, s) {
  const x0 = z.x, y0 = Math.max(z.y, OBEN), xe = z.m - s * KNIE, breit = (xe - x0) * s, e = Math.min(ECKE, breit / 2), e0 = Math.min(e, y0 - OBEN), quer = breit - e0 - e, mitte = x0 + s * (e0 + quer / 2), P = [[[x0, y0], [x0, OBEN + e0]]], q = Math.PI / 2;
  const eck = (x, y, r, a0, a1) => bogen(x, y, r, a0, a1, 22).map(([u, v]) => [x + (u - x) * s, v]);
  P[0].push(...eck(x0 + s * e0, OBEN + e0, e0, Math.PI, Math.PI * 1.5));
  const ende = [...eck(xe - s * e, OBEN + e, e, -q, 0), [xe, MY - KNIE], ...eck(xe + s * KNIE, MY - KNIE, KNIE, Math.PI, q)];
  if (quer < 146) { P[0].push(...ende); return P; }
  P[0].push([mitte, OBEN]); P.push(eck(mitte, OBEN + RING, RING, -q, q).concat(eck(mitte, OBEN + RING, RING, q, Math.PI * 1.35))); P.push([...eck(mitte, OBEN + RING, RING, Math.PI * 1.35, Math.PI * 1.5), ...ende]);
  return P;
}
/** Teilstück der Bahn von Strecke a bis b */
function stueck(P, a, b) {
  const out = []; let von = 0;
  for (const p of P) { const l = laenge(p), x = Math.max(0, a - von), y = Math.min(l, b - von); von += l; if (y - x < 1) continue; const p0 = punkt(p, x), p1 = punkt(p, y); out.push([[p0[0], p0[1]], ...p.slice(p0[3], p1[3]), [p1[0], p1[1]]]); }
  return out;
}
/** Mündung: Trichter mit dunklem Loch, a = Richtung nach außen, weit = aufgebläht */
function muendung(c, x, y, a, weit) {
  c.save(); c.translate(x, y); c.rotate(a);
  shape(c, q => { q.moveTo(-26, -B / 2 - 1); q.quadraticCurveTo(-6, -B * 0.52, 5, -B * 0.62 * weit); q.lineTo(5, B * 0.62 * weit); q.quadraticCurveTo(-6, B * 0.52, -26, B / 2 + 1); q.closePath(); }, TOMATE, INK, 5);
  shape(c, ell(5, 0, 11 * weit, B * 0.62 * weit), "#ff8f73", INK, 5); shape(c, ell(7, 0, 6.5 * weit, B * 0.44 * weit), "#7b1826", null); c.restore();
}
function riesenhalm(c, z, i, calm, hi) {
  const s = i ? -1 : 1, P = bahn(z, s), L = P.reduce((n, p) => n + laenge(p), 0), t = z.t; let a = 0, b = L, deck = 1;
  if (z.an === 1) { if (calm) deck = smooth(t / 0.2); else b = L * eo(t / AUS); }
  if (z.an === 2) { if (calm) deck = clamp(z.nach / 0.3, 0, 1); else a = L * smooth(1 - (z.nach - 0.06) / 0.42); }
  if (z.an === 3) deck = clamp(z.nach / 0.25, 0, 1);
  const knick = z.an === 3 ? 116 : 0, S = stueck(P, a, b - knick); if (!S.length || deck <= 0) return;
  const druck = z.an === 1 && t > AUS + FAHRT ? smooth((t - AUS - FAHRT) / 0.2) : 0, end = punkt(S.at(-1), 1e6);
  c.globalAlpha = 0.95 * deck; c.lineJoin = "round"; c.lineCap = "butt";
  if (hi && druck) glow(c, z.m, MY, 90 + druck * 40, "255,220,150", 0.75 * druck);
  // Der ganze Halm liegt im Zwischenbild (1200 px lange, breite Striche je Bild sind teuer); wächst oder schwindet er, zeigt
  // eine Schablone entlang der Bahn nur das Stück von a bis b
  const ganz = layer(`vampir-halm-${s}|${hi}|${Math.round(z.x)}|${Math.round(z.y)}|${Math.round(z.m)}`, Math.min(z.x, z.m) - 60, OBEN - 40, Math.max(z.x, z.m) + 60, Math.max(MY, z.y) + 40, q => {
    q.lineJoin = "round"; q.lineCap = "butt";
    if (hi) { q.beginPath(); for (const p of P) p.forEach(([x, y], n) => (n ? q.lineTo(x, y) : q.moveTo(x, y))); q.lineWidth = B + 17; q.strokeStyle = "#fff"; q.stroke(); }
    halm(q, P, B, 5, 40, 0, hi);
    const xe = z.m - s * KNIE; for (let k = 0; k < 4; k++) shape(q, ell(xe, MY - KNIE - 10 - k * 15, B / 2 + 5, 6), k % 2 ? CREME : "#ff8f73", INK, 3.5);   // Faltenbalg über dem Knie: ein echter Knickhalm
  });
  c.save();
  if (a > 0 || b < L || knick) {
    c.beginPath(); for (const p of S) for (let n = 0; n < p.length - 1; n += 3) { const [x0, y0] = p[n], [x1, y1] = p[Math.min(n + 3, p.length - 1)], d = Math.hypot(x1 - x0, y1 - y0) || 1, u = (x1 - x0) / d, v = (y1 - y0) / d, h = B / 2 + 9, xa = x0 - u * 7, ya = y0 - v * 7, xb = x1 + u * 7, yb = y1 + v * 7; c.moveTo(xa - v * h, ya + u * h); c.lineTo(xb - v * h, yb + u * h); c.lineTo(xb + v * h, yb - u * h); c.lineTo(xa + v * h, ya - u * h); c.closePath(); }
    c.clip();
  }
  blit(c, ganz); c.restore();
  if (z.an === 1 && t > KNICK_AB - 0.15 && t < AUS + FAHRT && b >= L) {   // hier lässt er sich knicken: das gerippte Gelenk leuchtet und schlackert
    const xe = z.m - s * KNIE, q = smooth((t - KNICK_AB + 0.15) / 0.15), an = calm ? 0.6 : 0.5 - 0.5 * Math.cos((t - KNICK_AB + 0.15) * TAU * 2.5), y0 = MY - KNIE - 32;
    for (let k = 0; k < 4; k++) shape(c, ell(xe + (calm ? 0 : Math.sin(t * 16 + k) * 3 * q), MY - KNIE - 10 - k * 15, B / 2 + 5 + 5 * q * an, 7), farbmix([255, 143, 115], [255, 225, 77], q * (k % 2 ? an : 1)), INK, 4);
    c.lineCap = "round"; for (const u of [-1, 1]) { c.beginPath(); for (const e of [-0.5, 0, 0.5]) { const l = 9 + 7 * an; c.moveTo(xe + u * Math.cos(e) * 42, y0 + Math.sin(e) * 42); c.lineTo(xe + u * Math.cos(e) * (42 + l), y0 + Math.sin(e) * (42 + l)); } c.globalAlpha = 0.95 * q; ink(c, 11); c.lineWidth = 5.5; c.strokeStyle = "#ffe14d"; c.stroke(); } c.globalAlpha = 0.95 * deck;
  }
  if (knick) {   // geknickt: das Endstück baumelt, Saft spritzt
    const q = 1 - z.nach / 0.6, [x, y] = end, w = s * (1.05 * back(q * 3.5) + (calm ? 0 : Math.sin(q * 16) * 0.16 * (1 - q)));
    c.save(); c.translate(x, y); c.rotate(w); halm(c, [[[0, 6], [0, 78]]], B, 5, 40, 0, hi); muendung(c, 0, 82, Math.PI / 2, 0.95); c.restore();
    // eingedrücktes Gelenk: zwei gequetschte Ringe und die Falte an der Innenseite
    shape(c, ell(x, y - 13, B / 2 + 4, 6, w * 0.15), "#ff8f73", INK, 4); shape(c, ell(x, y, B / 2 + 7, 7, w * 0.5), "#ffe14d", INK, 4);
    const sx = x + s * 58, sy = y - 16; klecks(c, sx, sy, 21 * back(q * 5), 7, 3.5); if (!calm) tropfen(c, sx, sy, q * 0.6, 6, 190, 3, 6);
  } else if (b > 60) muendung(c, end[0], end[1], end[2], z.an === 1 ? 1 + druck * 0.42 : 1.42 - 0.42 * smooth((0.5 - z.nach) / 0.15));
  if (a >= 20 && a < L - 60) { const [x, y, w] = punkt(S[0], 0); shape(c, ell(x, y, 8, B * 0.56, w), "#ff8f73", INK, 5); shape(c, ell(x, y, 4, B * 0.4, w), "#7b1826", null); }
  if (a < 20) { shape(c, ell(z.x, Math.max(z.y, OBEN) - 8, B * 0.58, 10), "#ff8f73", INK, 5); shape(c, ell(z.x, Math.max(z.y, OBEN) - 6, B * 0.42, 6), "#7b1826", null); }
  c.globalAlpha = 1;
}
/** Flacher Bildschirm: dort reicht das Schrägband mit dem Namen des Supers (moments.js, bis knapp 0,45 s) über den Halm. Er
 *  kommt dann darunter hervor, statt Schrift und Augen zu verdecken */
function unterBand(c, i, t) {
  const w = c.canvas.width, h = c.canvas.height; if (w < h * 1.95 || t > 0.44) return;
  const m = c.getTransform(), y = h * 0.485 * (1 - smooth((t - 0.26) / 0.18)), s = (i ? -1 : 1) * 0.035 * w;
  c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.moveTo(0, y + s); c.lineTo(w, y - s); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.clip(); c.setTransform(m);
}
/** Saftklecks: rundlich mit kleinen Nasen, hellem Glanz und Kernen (Tomatensaft, nichts anderes) */
function klecks(c, x, y, r, saat, lw = 4) {
  if (r < 1) return;
  const n = 7, P = Array.from({ length: n * 2 }, (_, k) => { const a = (k + 0.4 * hash(saat + k)) / (n * 2) * TAU, u = r * (k % 2 ? 0.8 : 1.02 + 0.3 * hash(saat * 3 + k)); return [x + Math.cos(a) * u, y + Math.sin(a) * u * 0.92]; });
  shape(c, q => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.moveTo(...m(P.at(-1), P[0])); P.forEach((p, k) => q.quadraticCurveTo(...p, ...m(p, P[(k + 1) % P.length]))); q.closePath(); }, SAFT, INK, lw);
  oval(c, x - r * 0.3, y - r * 0.35, r * 0.27, r * 0.14, -0.5); c.fillStyle = "rgba(255,255,255,.9)"; c.fill();
  c.fillStyle = KERN; for (const [u, v, a] of [[0.36, -0.12, 0.6], [-0.22, 0.26, -0.5], [0.24, 0.42, 1.5]]) { oval(c, x + u * r, y + v * r, r * 0.13, r * 0.075, a); c.fill(); }
}
/** n Tropfen fliegen seit t Sekunden auseinander */
function tropfen(c, x, y, t, n, tempo, saat, r = 7) { for (let k = 0; k < n; k++) { const a = -Math.PI * (0.05 + 0.9 * hash(saat + k)), v = tempo * (0.6 + hash(saat * 7 + k)); shape(c, ell(x + Math.cos(a) * v * t, Math.min(G - 4, y + Math.sin(a) * v * t + 700 * t * t), r * (0.6 + hash(k) * 0.6)), k % 3 ? SAFT : KERN, INK, 3); } }

/** Tomatenscheibe um 0,0: rote Schale, helles Fleisch, vier Kammern mit Kernen */
function scheibe(c, r, lw) {
  shape(c, ell(0, 0, r), TOMATE, INK, lw); c.fillStyle = "#ff9b7d"; oval(c, 0, 0, r * 0.72); c.fill();
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4, x = Math.cos(a) * r * 0.38, y = Math.sin(a) * r * 0.38; c.fillStyle = TOMATE; oval(c, x, y, r * 0.27, r * 0.22, a); c.fill(); c.fillStyle = KERN; oval(c, x, y, r * 0.13, r * 0.08, a); c.fill(); }
}
/** Tomatenspalte um 0,0: halbe Scheibe mit roter Schale unten und Kernen */
function spalte(c, r, lw) {
  const halb = q => u => { u.arc(0, -r * 0.25, r * q, 0, Math.PI); u.closePath(); };
  shape(c, halb(1), TOMATE, INK, lw); shape(c, halb(0.68), "#ff9b7d", null);
  c.fillStyle = KERN; for (const [x, y] of [[-0.3, 0], [0.02, 0.18], [0.33, 0]]) { oval(c, x * r, y * r, r * 0.12, r * 0.08, x * 3); c.fill(); }
}
/** Grünes Blättchen um 0,0 */
function blattstueck(c, r, lw) {
  shape(c, q => { q.moveTo(-r, 0); q.quadraticCurveTo(-r * 0.1, -r * 0.95, r, 0); q.quadraticCurveTo(-r * 0.1, r * 0.95, -r, 0); q.closePath(); }, BLATT, INK, lw);
  c.beginPath(); c.moveTo(-r * 0.6, 0); c.lineTo(r * 0.45, 0); c.lineWidth = lw * 0.7; c.strokeStyle = "#1f7a33"; c.stroke();
}
/** Pfütze am Boden: unregelmäßige Zipfel, Glanz, Kerne und zwei Spritzer daneben; a, b halbe Breite und Höhe */
function pfuetze(c, x, y, a, b) {
  if (a < 4) return;
  shape(c, q => { q.moveTo(x - a, y + b * 0.1); q.bezierCurveTo(x - a * 1.02, y - b * 0.7, x - a * 0.72, y - b * 0.55, x - a * 0.58, y - b * 0.7); q.bezierCurveTo(x - a * 0.3, y - b * 1.15, x + a * 0.05, y - b * 0.75, x + a * 0.3, y - b * 0.95); q.bezierCurveTo(x + a * 0.6, y - b * 1.1, x + a * 0.58, y - b * 0.5, x + a * 0.82, y - b * 0.45); q.bezierCurveTo(x + a * 1.12, y - b * 0.35, x + a * 1.08, y + b * 0.35, x + a * 0.76, y + b * 0.35); q.bezierCurveTo(x + a * 0.5, y + b * 0.4, x + a * 0.55, y + b * 1.05, x + a * 0.2, y + b * 0.95); q.bezierCurveTo(x - a * 0.05, y + b * 0.85, x - a * 0.1, y + b * 0.6, x - a * 0.32, y + b * 0.8); q.bezierCurveTo(x - a * 0.7, y + b * 1.1, x - a * 0.66, y + b * 0.45, x - a, y + b * 0.1); q.closePath(); }, SAFT, INK, 4);
  for (const [u, v, w] of [[-1.22, 0.3, 0.09], [1.26, -0.1, 0.1], [1.05, 0.95, 0.06]]) shape(c, ell(x + u * a, y + v * b, a * w, a * w * 0.6), SAFT, INK, 3);
  oval(c, x - a * 0.45, y - b * 0.25, a * 0.2, b * 0.17, -0.08); c.fillStyle = "rgba(255,255,255,.9)"; c.fill(); c.fillStyle = KERN; for (const [u, v] of [[-0.12, 0.2], [0.32, -0.35], [0.62, 0]]) { oval(c, x + u * a, y + v * b, a * 0.055, a * 0.032, u * 3); c.fill(); }
}

// ---------- Auf dem Feld, hinter den Spielern ----------
const KONF = [TOMATE, CREME, BLATT, GOLD, "#f59ac0"];
function feld(c, { z, p, i, t, calm, hi }) {
  const k = seitTor(p), riese = (z.an === 1 || z.an === 2) && !z.ohne;
  LAGE[i] = { x: p.x, y: p.y, t, i, vx: p.vx, vy: p.onG ? 0 : p.vy, mood: p.mood, k: calm && k >= 0 && k < SZENE ? 1.6 : k, calm, riese: riese || (!!z.ohne && z.an === 1), backen: z.an === 1 || z.an === 2 ? backen(z) : null, rohr: z.an === 1 && !z.ohne ? [z.x, Math.max(z.y, OBEN)] : null };
  if (z.an && !z.ohne) { c.save(); if (z.an === 1) unterBand(c, i, z.t); riesenhalm(c, z, i, calm, hi); c.restore(); }
  if (k < 0 || k >= SZENE) return;
  const r = 52 * (p.sc || 1), e = clamp((SZENE - k) / 0.25, 0, 1);
  if (p.mood === "happy") {   // Konfetti aus der Tröte, Töne aus dem Trichter
    const f = k - 0.42; if (f < 0 && !calm) return; const u = calm ? 0.35 : f, mx = p.x + p.dir * r * 1.9, my = p.y - r * 0.1; c.globalAlpha = e;
    for (let n = 0; n < (hi ? 34 : 16); n++) {
      const start = calm ? 0 : (n % 3) * 0.14, q = u - start; if (q < 0) continue;
      const a = -0.15 - hash(n + 3) * 1.15, v = 420 + hash(n + 40) * 520, br = (1 - Math.exp(-3 * q)) / 3, x = mx + p.dir * Math.cos(a) * v * br, y = my + Math.sin(a) * v * br + 330 * q * q; if (y > G) continue;
      c.save(); c.translate(x, y); c.rotate(n + q * 9 * (n % 2 ? 1 : -1)); shape(c, q2 => q2.rect(-9, -6 * Math.abs(Math.cos(q * 8 + n)) - 1, 18, 12 * Math.abs(Math.cos(q * 8 + n)) + 2), KONF[n % 5], INK, 2); c.restore();
    }
    // dazu fünf pralle Tomätchen im hohen Bogen nach vorn, weg vom Gesicht; sie hüpfen einmal auf
    for (let n = 0; n < 5; n++) {
      const q = calm ? 0.52 - n * 0.07 : f - n * 0.13; if (q <= 0) continue;
      const v = 560 - n * 85, hoch = 520 + n * 40, g = 1500, y0 = my - 8, boden = G - 14, tb = (hoch + Math.sqrt(hoch * hoch + 2 * g * (boden - y0))) / g, u2 = q - tb, x = mx + p.dir * v * q, y = u2 < 0 ? y0 - hoch * q + g / 2 * q * q : boden - Math.max(0, 260 * u2 - g / 2 * u2 * u2), gr = r * 0.36 * smooth(q / 0.1);
      c.save(); c.translate(x, y); c.rotate(p.dir * (u2 < 0 ? q * 7 + n : tb * 7 + n)); teil(c, "tomate", gr / 0.655, 3.4, [-0.85, -1, 0.85, 0.75], (b, R, l) => tomate(b, R * 0.655, l, { stufe: 2 })); c.restore();
    }
    c.globalAlpha = 1;
  } else {   // Gegentor: die Luft zischt aus der Tomate, eine kleine Pfütze bleibt
    const q = calm ? 1 : smooth((k - 0.8) / 0.6); if (q > 0) { c.globalAlpha = e; pfuetze(c, p.x - p.dir * r * 1.25, G + 2, 44 * q, 9 * q); c.globalAlpha = 1; }
    if (!calm && k > 0.32 && k < 1.15) { const d = -p.dir; for (let n = 0; n < 6; n++) { const u = (k - 0.32) * 1.7 - n * 0.11; if (u <= 0 || u > 1) continue; c.globalAlpha = 1 - u; shape(c, ell(p.x + d * (r * 0.8 + u * 95), p.y - r * (1.2 + u * 0.7) + Math.sin(n * 2 + u * 6) * 7, 6 + u * 13), n % 2 ? "#fff" : "#ffd0c2", INK, 3); } c.globalAlpha = 1; tropfen(c, p.x - p.dir * r * 0.5, p.y - r * 1.4, k - 0.32, 7, 210, 11, 6); }
  }
}

export default {
  kopf, feld,
  // Saftstrahl ab dem Schuss: breites Band mit hellem Kern und runden Tropfen
  spur(c, o) {
    const b = o.b, los = b.fxDX ? SAUGEN : LOS, seit = b.fxT - los + (o.an || !o.B.length ? 0 : o.B[0].u * 0.5), S = o.B.filter(p => p.u * 0.5 < seit); if (seit <= 0 || S.length < 2) return;
    spurBand(c, S, 34, INK); spurBand(c, S, 25, TOMATE); spurBand(c, S, 12, "#ff8f73"); spurBand(c, S, 4, "#fff3dc");
    stuecke(c, S, 3, (p, k, z) => { const s = z > 0.5 ? 1 : -1; shape(c, ell(p.x + p.nx * s * (16 + k * 34), p.y + p.ny * s * (16 + k * 34) + k * k * 50, 5 + z * 5), TOMATE, INK, 3); });
  },
  // Zielring an der Mündung ab dem ersten Bild, Pfeil zeigt den Schuss
  dazu(c, b, t) {
    if (b.fxP > 1) return;
    const s = b.fxO ? -1 : 1, x = b.fxTX, y = b.fxTY, gl = b.fxO ? GOAL_W : W - GOAL_W, ohne = !!b.fxDX, k = ohne ? clamp(b.fxT / SAUGEN, 0, 1) : clamp(b.fxT / LOS, 0, 1);
    c.lineCap = "round"; c.globalAlpha = 0.95;
    const r = ohne ? 40 : 50 - 6 * k; for (const [w, f] of [[11, INK], [6, "#fff"]]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
    c.lineWidth = 6; c.strokeStyle = TOMATE; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + s * TAU * k, s < 0); c.stroke();   // füllt sich bis zum Schuss
    const n = Math.min(4, Math.floor(((gl - x) * s - r - 20) / 48)), lauf = Math.sin(t * 5) * 4;
    for (let q = 0; q < n; q++) { const px = x + s * (r + 30 + q * 48 + lauf); shape(c, poly([[px - s * 13, y - 19], [px + s * 16, y], [px - s * 13, y + 19], [px - s * 4, y]]), k * n > q ? TOMATE : "#fff", INK, 4); }
    c.globalAlpha = 1;
  },
  // Im Halm: helle Beule; danach triefender Saftball
  kleid(c, r, b, t) {
    const a = Math.atan2(b.vy, b.vx), v = Math.hypot(b.vx, b.vy);
    if (b.fxP < 2 && b.fxT > (b.fxDX ? 0 : 0.2)) {
      const q = r * (b.fxP === 1 ? 1.42 + 0.22 * clamp((b.fxT - 0.95) / 0.2, 0, 1) : 1.36);
      if (v > 60) c.rotate(a);
      c.beginPath(); c.arc(0, 0, q, 0, TAU); c.arc(0, 0, r * 0.98, 0, TAU, true); c.fillStyle = "#ffb39c"; c.fill();
      c.lineWidth = q - r; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, 0, (q + r) / 2, k * TAU / 4 - 0.35, k * TAU / 4 + 0.35); c.strokeStyle = TOMATE; c.stroke(); }
      c.beginPath(); c.arc(0, 0, q, 0, TAU); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
      if (v > 60) c.rotate(-a); c.beginPath(); c.arc(0, 0, r * 1.02, Math.PI * 1.1, Math.PI * 1.5); c.lineWidth = 5; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineCap = "round"; c.stroke();
    } else if (b.fxP === 2) {   // Tropfen, Spitze nach hinten
      c.rotate(a); c.beginPath(); c.arc(0, 0, r * 1.25, -Math.PI * 0.62, Math.PI * 0.62); c.quadraticCurveTo(-r * 1.4, r * 0.6, -r * (2.3 + Math.sin(t * 11) * 0.1), 0); c.quadraticCurveTo(-r * 1.4, -r * 0.6, Math.cos(-Math.PI * 0.62) * r * 1.25, Math.sin(-Math.PI * 0.62) * r * 1.25); c.closePath();
      c.moveTo(r * 0.98, 0); c.arc(0, 0, r * 0.98, 0, TAU, true); c.fillStyle = TOMATE; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.arc(0, 0, r * 1.12, -2.2, -1.1); c.lineWidth = 3.5; c.strokeStyle = "rgba(255,255,255,.9)"; c.stroke();
    }
  },
  // Saftschuhe: verdutztes Gesicht mit Schleckzunge, plattgedrückte Tomate auf dem Kopf, Pfütze mit Tomatenstücken und Rutschspur. Kopf und Gesicht des Gegners
  // kennt nur sein eigener Inhalt, darum liegen große Augen und Mund darüber, schräg wie im Ausrutschen
  wirkung(c, p, r, t) {
    const rest = p.wk ? p.wk.t : 0.4, k = clamp(rest / 0.06, 0, 1), v = clamp(p.vx / 260, -1, 1), s = v < 0 ? -1 : 1, x = p.x;
    c.globalAlpha = k; c.lineCap = c.lineJoin = "round";
    if (p.onG) {
      const y = G + 27, l = 70 + 130 * Math.abs(v);
      if (Math.abs(v) > 0.12) {   // Rutschspur: läuft hinter ihm spitz aus, mit Schlieren
        shape(c, q => { q.moveTo(x, y - 9); q.quadraticCurveTo(x - s * l * 0.45, y - 14, x - s * l * 0.75, y - 7); q.quadraticCurveTo(x - s * l * 0.95, y - 2, x - s * l * 1.3, y - 8); q.quadraticCurveTo(x - s * l * 1.2, y + 4, x - s * l * 0.9, y + 2); q.quadraticCurveTo(x - s * l * 0.95, y + 10, x - s * l * 1.08, y + 13); q.quadraticCurveTo(x - s * l * 0.6, y + 15, x, y + 12); q.closePath(); }, SAFT, INK, 4);
        c.beginPath(); c.moveTo(x - s * 70, y - 5); c.quadraticCurveTo(x - s * l * 0.7, y - 6, x - s * l * 0.9, y - 1); c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke();
        for (const [d, h, a] of [[1.15, -20, 26], [1.3, -44, 34]]) { c.beginPath(); c.moveTo(x - s * r * d, y + h); c.lineTo(x - s * (r * d + a), y + h); ink(c, 9); weiss(c, 4.5); }
      }
      pfuetze(c, x + s * 8, y + 2, 84, 14);
      const lege = (u, h, w, ky, fn) => { c.save(); c.translate(x + u, h); c.scale(1, ky); c.rotate(w); fn(); c.restore(); };
      lege(-58, y - 3, 0.3, 0.6, () => scheibe(c, 17, 3.5)); lege(66, y - 5, -0.35, 1, () => spalte(c, 16, 3.5)); lege(38, y + 9, 0.5, 0.8, () => blattstueck(c, 13, 3));
      // Stücke hüpfen aus der Pfütze: Spalte, Blatt, Scheibe
      for (let n = 0; n < 4; n++) { const q = (t * 1.5 + n * 0.25) % 1, u = n % 2 ? 1 : -1, g = 1 - q * 0.25; lege(u * (46 + q * 46), G - 4 - Math.sin(q * Math.PI) * (44 + n * 9), u * q * 4 + n, 1, () => { c.scale(g, g); [spalte, blattstueck, scheibe, blattstueck][n](c, n % 2 ? 11 : 13, 3); }); }
    }
    const lw = r * 0.075, w = p.onG ? Math.sin(t * 17) * 0.05 : 0;
    c.translate(p.x, p.y); c.rotate(v * 0.09 - s * 0.27 * Math.abs(v) + w); c.scale(p.dir, 1);
    c.save(); c.translate(-0.12 * r, -0.86 * r); c.rotate(-0.2 + w * 2); c.scale(1.3, 0.92); teil(c, "tomate", 0.46 * r / 0.655, lw, [-0.85, -1, 0.85, 0.75], (b, R, l) => tomate(b, R * 0.655, l, { stufe: 2 })); c.restore();
    for (const q of [-1, 1]) { const ex = (0.14 + q * 0.29) * r, ey = -0.04 * r; shape(c, ell(ex, ey, 0.27 * r, 0.3 * r), "#fff", INK, lw); oval(c, ex - q * 0.07 * r, ey - 0.13 * r, 0.11 * r); c.fillStyle = INK; c.fill(); oval(c, ex - q * 0.07 * r - 0.035 * r, ey - 0.17 * r, 0.035 * r); c.fillStyle = "#fff"; c.fill(); }   // schielt zur Tomate hinauf
    // schiefes Grinsen, die Zunge schleckt nach dem Saft
    const maul = () => pfad(c, r, [["M", -0.24, 0.4], ["Q", 0.14, 0.54, 0.54, 0.36], ["Q", 0.5, 0.78, 0.16, 0.78], ["Q", -0.16, 0.78, -0.24, 0.4], ["Z"]]);
    maul(); c.fillStyle = MUND; c.fill(); ink(c, lw * 0.9);
    const zunge = 0.05 * Math.sin(t * 9); shape(c, ell(0.4 * r, (0.68 + zunge) * r, 0.15 * r, 0.2 * r, -0.5), "#ff7fae", INK, lw * 0.75); c.beginPath(); c.moveTo(0.36 * r, (0.58 + zunge) * r); c.lineTo(0.44 * r, (0.74 + zunge) * r); c.lineWidth = lw * 0.6; c.strokeStyle = "#d9568b"; c.stroke();
    c.globalAlpha = 1;
  },
};
