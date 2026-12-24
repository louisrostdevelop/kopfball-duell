// Zeichenkasten für Arenen und Momente: Verläufe, Formen mit Kontur und vorgezeichnete Ebenen (einmal malen, je Bild
// aufkopieren). Die Ebenen sind begrenzt und werden bei neuer Arena oder Bildgröße freigegeben (render.js, buildBg).
import { weich } from "../../content/layouts.js";
import { INK, TAU } from "./paint.js";

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const eo = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
/** Überschwingen: für Teile, die ins Bild springen */
export const back = k => { const x = clamp(k, 0, 1) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };
/** Weiche Stufe, dieselbe wie in der Mechanik */
export const smooth = weich;
/** Gleichmäßig gestreute Orte 0..1 ohne Muster: für Schnee, Glut, Blasen (i-tes Teilchen, quer und längs) */
export const streu = i => [(i * 0.6180339887) % 1, (i * 0.7320508076) % 1];
/** Fester Zufall: gleiche Zahl, gleiche Folge */
export function rng(seed) { let n = seed; return (a = 0, b = 1) => { n = (n * 16807) % 2147483647; return a + (b - a) * (n / 2147483647); }; }

const grad = (g, stops) => { for (const [o, col] of stops) g.addColorStop(o, col); return g; };
export const lin = (c, y0, y1, stops) => grad(c.createLinearGradient(0, y0, 0, y1), stops);
export const linX = (c, x0, x1, stops) => grad(c.createLinearGradient(x0, 0, x1, 0), stops);
/** Lichtfleck; rgb als "255,200,120" (läuft in dieselbe Farbe aus, also ohne dunklen Rand) */
export function glow(c, x, y, r, rgb, a = 1, sy = 1) {
  c.save(); c.translate(x, y); c.scale(1, sy);
  c.fillStyle = grad(c.createRadialGradient(0, 0, 0, 0, 0, r), [[0, `rgba(${rgb},${a})`], [0.5, `rgba(${rgb},${a * 0.32})`], [1, `rgba(${rgb},0)`]]);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
}
/** Pfad füllen und mit dunkler Kontur nachziehen */
export function shape(c, path, fill, line = INK, lw = 4) {
  c.beginPath(); path(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.lineWidth = lw; c.strokeStyle = line; c.lineJoin = "round"; c.stroke(); }
}
/** Aktuellen Pfad füllen (nachziehen: strich in tor-werkzeug.js) */
export const fuelle = (c, col) => { c.fillStyle = col; c.fill(); };
/** Rechteck mit runden Ecken; r: eine Zahl oder vier (ältere Browser ohne roundRect: eckig) */
export const box = (x, y, w, h, r = 6) => c => (c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h));
export const ell = (x, y, rx, ry = rx, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, TAU);
export const poly = pts => c => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
export const star = (x, y, r1, r2, n = 5, rot = -Math.PI / 2, sy = 1) => c => {
  for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, r = k % 2 ? r1 : r2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * sy; if (k) c.lineTo(px, py); else c.moveTo(px, py); }
  c.closePath();
};
/** Zeichnen, auf eine Form beschnitten */
export function inside(c, path, draw) { c.save(); c.beginPath(); path(c); c.clip(); draw(); c.restore(); }

/** Sterne: n Punkte im Himmel von R bis zur Höhe y1; r: fester Zufall (rng), rgb der Farbe */
export function sterne(b, R, r, n, y1, rgb = "255,255,255") { for (let i = 0; i < n; i++) { b.fillStyle = `rgba(${rgb},${r(0.3, 0.9)})`; b.beginPath(); b.arc(r(R.x0, R.x1), r(R.y0, y1), r(1.2, 3), 0, TAU); b.fill(); } }
/** Leuchtröhre: dunkle Kontur, Farbe, heller Kern */
export function roehre(b, path, col, line, lw = 8) { for (const [f, w] of [[line, lw + 8], [col, lw], ["#fff", lw * 0.35]]) shape(b, path, null, f, w); }

// ---------- Ebenen ----------
const MAX_PX = 9e6;   // zusammen höchstens so viele Bildpunkte (36 MB); darüber fällt die am längsten ungenutzte weg
const cache = new Map();
let scale = 1, pixels = 0;
/** Bildpunkte je Welteinheit; gesetzt mit der Bildgröße */
export function setLayerScale(s) { if (s !== scale) { scale = s; freeLayers(); } }
const drop = (key, l) => { cache.delete(key); pixels -= l.cv.width * l.cv.height; l.cv.width = l.cv.height = 0; };
/** Speicher sofort zurückgeben, nicht erst beim Aufräumen des Browsers */
export function freeLayers() { for (const [k, l] of [...cache]) drop(k, l); }
export const layerPixels = () => pixels;

let direct = false;
/** Innerhalb von fn zeichnen Ebenen gleich in den Ziel-Canvas, ohne Speicher (Vorzeichnen in den Hintergrund, Vorschaubilder) */
export function paintDirect(fn) { direct = true; try { fn(); } finally { direct = false; } }

/** Ebene in Weltkoordinaten: beim ersten Mal gezeichnet, danach aus dem Speicher; k: Auflösung (0.5 = halb) */
export function layer(key, x0, y0, x1, y1, draw, k = 1) {
  if (direct) return { draw, x0, y0, period: x1 - x0 };
  let l = cache.get(key);
  if (l) { cache.delete(key); cache.set(key, l); return l; }
  const sc = scale * k, cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.ceil((x1 - x0) * sc)); cv.height = Math.max(1, Math.ceil((y1 - y0) * sc));
  const c = cv.getContext("2d");
  c.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc); c.lineJoin = c.lineCap = "round"; draw(c);
  l = { cv, sc, x0, y0, w: cv.width / sc, h: cv.height / sc, period: x1 - x0 };
  cache.set(key, l); pixels += cv.width * cv.height;
  for (const [k0, l0] of cache) { if (pixels <= MAX_PX || l0 === l) break; drop(k0, l0); }
  return l;
}
export function blit(c, l, dx = 0, dy = 0) {
  if (l.draw) { c.save(); c.translate(dx, dy); c.lineJoin = c.lineCap = "round"; l.draw(c); c.restore(); return; }
  c.drawImage(l.cv, l.x0 + dx, l.y0 + dy, l.w, l.h);
}
/** Waagerecht wiederholte Ebene von x0 bis x1, um off nach links geschoben */
export function tile(c, l, off, x0, x1, dy = 0) {
  const p = l.period;
  for (let x = x0 - ((((x0 + off) % p) + p) % p); x < x1; x += p) blit(c, l, x - l.x0, dy);
}

// ---------- Zeichen, die viele brauchen ----------
const emojiFont = px => `${Math.round(px)}px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji'`;
/** Farb-Emoji um 0,0 aus einem Zwischenbild (als Schrift gezeichnet stockt das Bild, sobald viele fliegen) */
export function drawEmoji(ctx, ch, size) {
  const g = size > 70 ? 140 : 60, k = size / g; if (k < 0.02) return;
  ctx.scale(k, k); blit(ctx, layer(`emo-${g}${ch}`, -g * 0.75, -g * 0.75, g * 0.75, g * 0.75, c => { c.font = emojiFont(g); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(ch, 0, 0); }));
}
export function starPath(ctx, x, y, r, rot, pts = 4, inner = 0.4) {
  ctx.beginPath();
  for (let k = 0; k < pts * 2; k++) { const a = rot + k * Math.PI / pts, rr = k % 2 ? r * inner : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath();
}
