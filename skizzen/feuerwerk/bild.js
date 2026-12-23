// Gemeinsam für die drei Feuerwerke: ein beliebiger Kopf wird einmal gezeichnet, vermessen und in Funken, Umriss und Lichtlinien zerlegt
import { drawHead, INK, TAU, clamp, layer, blit, shape, smooth, W } from "../kit.js";

const N = 260, R = 62, speicher = new Map();
const zahl = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
/** Nachttauglich: Dunkles wird leuchtendes Violett, der Rest kräftiger; grob gerundet, damit wenige Farben bleiben */
function funke(r, g, b) {
  const h = 0.3 * r + 0.59 * g + 0.11 * b;
  if (h < 62) return [62 + r * 0.6, 44 + g * 0.6, 158 + b * 0.4];
  const q = v => clamp(Math.round((h + (v - h) * 1.35) * 1.1 / 36) * 36, 0, 255);
  return [q(r), q(g), q(b)];
}
/** Kopf im Kasten bw x bh, Mitte 0,0: { k Maßstab, ox, oy, pts [x,y,Farbe], rand [x,y] rundherum, linien Canvas, ob Oberkante } */
export function bild(ch, dir, bw, bh, step) {
  const key = [ch, dir, bw, bh, step].join(); if (speicher.has(key)) return speicher.get(key);
  const cv = document.createElement("canvas"); cv.width = cv.height = N; const c = cv.getContext("2d", { willReadFrequently: true });
  drawHead(c, ch, N / 2, N / 2, R, { dir, mood: "happy", look: 0, t: 0 });
  const id = c.getImageData(0, 0, N, N), d = id.data, voll = (x, y) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] > 120;
  let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (voll(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = Math.min(bw / (x1 - x0), bh / (y1 - y0)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, pts = [], rand = [];
  for (let z = 0, y = -bh / 2; y <= bh / 2; y += step * 0.87, z++) for (let x = -bw / 2 + (z % 2) * step / 2; x <= bw / 2; x += step) {
    const u = Math.round(mx + x / k), v = Math.round(my + y / k); if (!voll(u, v)) continue; const i = (v * N + u) * 4; pts.push([x, y, zahl(...funke(d[i], d[i + 1], d[i + 2]))]);
  }
  // Umriss: je Winkel der äußerste Punkt
  for (let n = 0; n < 150; n++) { const w = -Math.PI / 2 + n / 150 * TAU; let r = N * 0.7; while (r > 4 && !voll(Math.round(mx + Math.cos(w) * r), Math.round(my + Math.sin(w) * r))) r--; rand.push([Math.cos(w) * r * k, Math.sin(w) * r * k]); }
  // Lichtlinien: Kanten des Bildes, über matter Farbfläche
  const lv = document.createElement("canvas"); lv.width = lv.height = N; const lc = lv.getContext("2d"), o = lc.createImageData(N, N), L = new Float32Array(N * N * 3);
  for (let i = 0; i < N * N; i++) { const a = d[i * 4 + 3] / 255; for (let j = 0; j < 3; j++) L[i * 3 + j] = d[i * 4 + j] * a - (1 - a) * 90; }
  for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) {
    const i = y * N + x; let g = 0; for (let j = 0; j < 3; j++) g += Math.abs(L[(i + 1) * 3 + j] - L[(i - 1) * 3 + j]) + Math.abs(L[(i + N) * 3 + j] - L[(i - N) * 3 + j]);
    const e = clamp((g - 230) / 260, 0, 1), a = d[i * 4 + 3] / 255, f = funke(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), hell = [255, 244, 190];
    for (let j = 0; j < 3; j++) o.data[i * 4 + j] = f[j] * 0.94 * (1 - e) + hell[j] * e; o.data[i * 4 + 3] = 255 * Math.max(e, a);
  }
  lc.putImageData(o, 0, 0);
  const b = { k, ox: -mx * k, oy: -my * k, g: N * k, cv, linien: lv, pts, rand, ob: (y0 - my) * k, un: (y1 - my) * k, b: (x1 - x0) * k };
  if (speicher.size > 8) speicher.clear(); speicher.set(key, b); return b;
}
export const umriss = b => q => { b.rand.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); };
/** Fertiges Funkenbild als Ebene: dunkler Grund, mattes Bild, Funken obenauf, heller Rand */
export const funkenbild = (name, b, col, r, matt = 0.5) => layer(name, -b.g / 2, -b.g / 2, b.g / 2, b.g / 2, q => {
  q.beginPath(); umriss(b)(q); q.lineWidth = 26; q.strokeStyle = INK; q.stroke(); q.lineWidth = 13; q.strokeStyle = col; q.stroke(); q.fillStyle = "#251a5c"; q.fill();
  q.globalAlpha = matt; q.drawImage(b.cv, b.ox, b.oy, b.g, b.g); q.globalAlpha = 1;
  for (const [x, y, f] of b.pts) { q.fillStyle = f; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); }
  q.fillStyle = "rgba(255,255,255,.75)"; b.pts.forEach(([x, y], i) => { if (i % 4 === 0) { q.beginPath(); q.arc(x - r * 0.2, y - r * 0.25, r * 0.32, 0, TAU); q.fill(); } });
  for (let i = 0; i < 150; i += 2) { const [x, y] = b.rand[i]; q.fillStyle = i % 4 ? "#ffd84a" : "#fff"; q.beginPath(); q.arc(x, y, r * 1.05, 0, TAU); q.fill(); }
});
/** Es wird Nacht im Stadion: weich hinein, weich hinaus, hinter den Spielern */
export function nacht(c, s, farbe = "#0b1038", k = 0.8) {
  const a = smooth(s.t / 0.2) * smooth((s.dur - s.t) / 0.25); if (a <= 0) return;
  c.save(); c.globalAlpha *= a * k; c.fillStyle = farbe; c.fillRect(-500, -600, W + 1000, 1800); c.restore();
}
/** Funkelstern mit vier Zacken */
export const glitzer = (c, x, y, r, f = "#fff") => { if (r > 1) shape(c, q => { for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4 - Math.PI / 2, u = i % 2 ? r * 0.26 : r; q.lineTo(x + Math.cos(w) * u, y + Math.sin(w) * u); } q.closePath(); }, f, INK, r > 14 ? 3.5 : 1.5); };
/** Tropfen von innen nach außen (Leuchtspur) */
export const tropfen = (q, x0, y0, x1, y1, w) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w; q.moveTo(x0, y0); q.lineTo(x1 + nx, y1 + ny); q.arc(x1, y1, w, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); q.closePath(); };
export { blit };
