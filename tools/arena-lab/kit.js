// Werkzeug für die Entwürfe: Verläufe, Formen mit Kontur, Leuchten und vorgezeichnete Ebenen (einmal malen, je Bild kopieren)
import { shade } from "/js/ui/render/art.js";

export const TAU = Math.PI * 2;
export const INK = "#0a1230";
export { shade };
let LAB = null;
export const setLab = l => { LAB = l; };

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const eo = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
/** Überschwingen: für Teile, die ins Bild springen */
export const back = k => { const x = clamp(k, 0, 1) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };
export const smooth = k => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };
export function rng(seed) { let n = seed; return (a = 0, b = 1) => { n = (n * 16807) % 2147483647; return a + (b - a) * (n / 2147483647); }; }

export function lin(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
export function linX(c, x0, x1, stops) { const g = c.createLinearGradient(x0, 0, x1, 0); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
/** Lichtfleck; rgb als "255,200,120" (läuft in dieselbe Farbe aus, also ohne dunklen Rand) */
export function glow(c, x, y, r, rgb, a = 1, sy = 1) {
  c.save(); c.translate(x, y); c.scale(1, sy);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.5, `rgba(${rgb},${a * 0.32})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
}
/** Pfad füllen und mit dunkler Kontur nachziehen */
export function shape(c, path, fill, line = INK, lw = 4) { c.beginPath(); path(c); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.lineWidth = lw; c.strokeStyle = line; c.lineJoin = "round"; c.stroke(); } }
export const box = (x, y, w, h, r = 6) => c => c.roundRect(x, y, w, h, r);
export const ell = (x, y, rx, ry = rx, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, TAU);
export const poly = pts => c => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
/** Fläche auf eine Form beschneiden */
export function inside(c, path, draw) { c.save(); c.beginPath(); path(c); c.clip(); draw(); c.restore(); }

const cache = new Map();
/** Ebene in Weltkoordinaten: wird einmal je Bildgröße gezeichnet */
export function layer(key, x0, y0, x1, y1, draw) {
  const sc = LAB.scale(), hit = cache.get(key);
  if (hit && hit.sc === sc) return hit;
  const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil((x1 - x0) * sc)); cv.height = Math.max(1, Math.ceil((y1 - y0) * sc));
  const c = cv.getContext("2d"); c.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc); c.lineJoin = c.lineCap = "round"; draw(c);
  const l = { cv, sc, x0, y0, w: cv.width / sc, h: cv.height / sc, period: x1 - x0 };
  cache.set(key, l); return l;
}
export const clearLayers = () => cache.clear();
export const layerPixels = () => [...cache.values()].reduce((s, l) => s + l.cv.width * l.cv.height, 0);
export function blit(c, l, dx = 0, dy = 0) { c.drawImage(l.cv, l.x0 + dx, l.y0 + dy, l.w, l.h); }
/** Waagerecht wiederholte Ebene, um off verschoben */
export function tile(c, l, off, V) { const p = l.period; let x = V.x0 - 70 - ((((V.x0 - 70 + off) % p) + p) % p); for (; x < V.x1 + 70; x += p) c.drawImage(l.cv, x, l.y0, l.w, l.h); }
