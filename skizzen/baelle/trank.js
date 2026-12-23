// Zaubertrank: runder Glaskolben, schwappende zweifarbige Flüssigkeit, Korken
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const T = 0.45, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const misch = (a, b, u) => { const p = rgb(a), q = rgb(b), w = 2.2 * u * (1 - u); return `rgb(${p.map((v, i) => { const m = v + (q[i] - v) * u; return Math.round(m + (255 - m) * w); }).join(",")})`; };
// Farben mischen; die Mitte wird heller statt grau
/** Farbwechsel beim Treffer: schnell hin, halten, weich zurück */
const wechsel = s => (s.hit < 0.5 ? Math.min(1, s.hit / 0.06) * Math.min(1, (0.5 - s.hit) / 0.1) : 0);
const wucht = s => (s.hit < 0.6 ? Math.exp(-s.hit * 5) : 0);
const jeder = (pts, n, fn) => { for (const p of pts) if (p.id % n === 0 && p.age < T && p.k > 0.01) fn(p, p.age / T); };
function blase(c, x, y, q, col, rand = INK, lw = 0.16) { circ(c, x, y, q); c.fillStyle = col; c.fill(); c.lineWidth = Math.max(0.8, q * lw); c.strokeStyle = rand; c.stroke(); c.beginPath(); c.arc(x, y, q * 0.62, 3.5, 4.5); c.lineWidth = q * 0.24; c.lineCap = "round"; c.strokeStyle = "#fff"; c.stroke(); }
const stern = (c, x, y, q, col) => { c.beginPath(); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU - Math.PI / 2, d = i % 2 ? q * 0.46 : q; c.lineTo(x + Math.cos(w) * d, y + Math.sin(w) * d); } c.closePath(); c.fillStyle = col; c.fill(); };
const kasten = (c, r, x0, x1, h) => { c.moveTo(x0 * r, -h * r); c.lineTo(x1 * r, -h * r); c.lineTo(x1 * r, h * r); c.lineTo(x0 * r, h * r); c.closePath(); };
// Hals zeigt in Richtung a - 90 Grad (steht bei a = 0 oben)
const dreh = s => s.a - Math.PI / 2;
/** Flüssigkeit bis zur Höhe y0 (in r), Oberfläche schwappt */
function saft(c, r, s, y0, col, kipp, amp, ph) {
  c.beginPath(); c.moveTo(-r * 1.5, r * 1.5); for (let i = 0; i <= 24; i++) { const x = (i / 12 - 1) * 1.45; c.lineTo(x * r, (y0 + x * kipp + amp * Math.sin(x * 4.2 + s.t * 5 + ph)) * r); } c.lineTo(r * 1.5, r * 1.5); c.closePath(); c.fillStyle = col; c.fill();
}
const kippen = s => Math.max(-0.4, Math.min(0.4, -s.vx * 0.0006)) + 0.1 * Math.sin(s.t * 2.3) + wucht(s) * 0.35 * Math.sin(s.hit * 26);
function perlen(c, r, s, n, hoch, col) { const w = wucht(s); for (let i = 0; i < n; i++) { const u = (s.t * (0.45 + 0.3 * hash(i)) + hash(i + 20)) % 1, y = 0.8 - u * (0.8 - hoch), x = (((i * 5) % n + hash(i + 7)) / n - 0.5) * 1.35 * Math.sqrt(Math.max(0, 1 - y * y)) + 0.04 * Math.sin(s.t * 5 + i), q = r * (0.05 + 0.05 * hash(i + 3)) * (1 + w * 0.8) * Math.min(1, (1 - u) * 6); circ(c, x * r, y * r, q); c.fillStyle = col; c.fill(); circ(c, x * r - q * 0.25, y * r - q * 0.3, q * 0.35); c.fillStyle = "#fff"; c.fill(); } }
function glas(c, r) {
  circ(c, 0, 0, r * 0.93); c.lineWidth = r * 0.09; c.strokeStyle = "rgba(255,255,255,.5)"; c.stroke();
  c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, 0, r * 0.7, 3.45, 4.25); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.7, 4.55, 4.58); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = r * 0.07; c.beginPath(); c.arc(0, 0, r * 0.76, 0.45, 1.15); c.stroke();
}
const LUFT = "#d9f3ff";
function korken(c, r, x0, x1, h) { c.beginPath(); kasten(c, r, x0, x1, h); c.fillStyle = "#d99a55"; c.fill(); c.fillStyle = "#f0bd7c"; c.fillRect(x0 * r, -h * r, (x1 - x0) * r, h * r * 0.7); c.lineWidth = r * 0.05; c.strokeStyle = INK; c.stroke(); circ(c, (x0 + x1) / 2 * r + r * 0.03, r * h * 0.35, r * 0.035); c.fillStyle = "#a5672c"; c.fill(); }
function blubber(c, r, s, n, farben) { if (!(s.hit < 0.5)) return; const u = s.hit / 0.5, G = c.globalAlpha; c.globalAlpha = G * Math.min(1, (1 - u) * 2.5); for (let i = 0; i < n; i++) { const w = (i + 0.5 * hash(i)) / n * TAU + 0.3, d = r * (0.98 + (0.22 + 0.18 * hash(i + 5)) * (1 - (1 - u) ** 2)); blase(c, Math.cos(w) * d, Math.sin(w) * d - r * 0.25 * u, r * (0.09 + 0.08 * hash(i + 2)) * (0.6 + 0.6 * u), farben[i % farben.length]); } c.globalAlpha = G; }

// ---------- A: Schwappkolben ----------
const aPfad = (c, r, s, k = 0) => { c.moveTo(r * (1 - k), 0); c.arc(0, 0, r * (1 - k), 0, TAU); c.closePath(); c.save(); c.rotate(dreh(s)); kasten(c, r, 0.7, 1.12, 0.3 - k); if (!k) { kasten(c, r, 1.02, 1.17, 0.4); kasten(c, r, 1.1, 1.35, 0.25); } c.restore(); };
const A = {
  idee: "Schwappkolben: Kolben dreht, zwei Farben bleiben unten", shade: 0.25,
  path(c, r, s) { aPfad(c, r, s); },
  draw(c, r, s) {
    const f = wechsel(s), k = kippen(s), w = wucht(s), unten = misch("#e0349b", "#ff8a1f", f), oben = misch("#24d3e8", "#ffe14d", f);
    c.fillStyle = "#8fd3ee"; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3);
    c.save(); c.beginPath(); aPfad(c, r, s, 0.1); c.clip(); c.fillStyle = LUFT; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3);
    saft(c, r, s, -0.36, misch("#aef6ff", "#fffbd0", f), k, 0.05 + w * 0.06, 0); saft(c, r, s, -0.27, oben, k, 0.05 + w * 0.06, 0); saft(c, r, s, 0.18, misch("#ff8fd0", "#ffc27a", f), -k * 0.5, 0.07 + w * 0.05, 2); saft(c, r, s, 0.26, unten, -k * 0.5, 0.07 + w * 0.05, 2);
    perlen(c, r, s, 8, -0.3, "rgba(255,255,255,.55)"); c.restore();
    c.save(); c.rotate(dreh(s)); korken(c, r, 1.12, 1.35, 0.23); c.beginPath(); kasten(c, r, 1.0, 1.15, 0.38); c.fillStyle = "#e8faff"; c.fill(); c.lineWidth = r * 0.05; c.strokeStyle = INK; c.stroke(); c.restore();
    glas(c, r);
  },
  over(c, r, s) { blubber(c, r, s, 8, ["#ffe14d", "#ff9d3d", "#fff"]); },
  trail(c, pts, r, t) {
    const G = c.globalAlpha;
    jeder(pts, 2, (p, u) => { const h = hash(p.id), q = r * (0.17 + 0.25 * hash(p.id + 1)) * (u < 0.85 ? 0.7 + 0.5 * u : 1.2); c.globalAlpha = G * p.k * Math.min(1, (1 - u) * 3) * 0.95; blase(c, p.x + Math.sin(t * 6 + p.id) * r * 0.08, p.y + (h - 0.5) * r * 1.3 - u * r * 0.9, q, p.id % 4 ? "#7be9f5" : "#ff8fd0"); }); c.globalAlpha = G;
  },
};

// ---------- B: Strudeltrank ----------
const STERN = Array.from({ length: 10 }, (_, i) => { const w = i / 10 * TAU, d = i % 2 ? 0.135 : 0.25; return [1.17 + Math.cos(w) * d * 0.75, Math.sin(w) * d]; });
const bPfad = (c, r, s) => { c.moveTo(r, 0); c.arc(0, 0, r, 0, TAU); c.closePath(); c.save(); c.rotate(dreh(s)); kasten(c, r, 0.8, 1.06, 0.34); STERN.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.closePath(); c.restore(); };
const B = {
  idee: "Strudel: zwei Farben wirbeln, Goldrand, Korken mit Stern", shade: 0.3,
  path: bPfad,
  draw(c, r, s) {
    const f = wechsel(s), w = wucht(s), g1 = misch("#5b3df5", "#0fb98a", f), g2 = misch("#ff5fa8", "#c8f560", f), rot = s.a * 0.6 + s.t * 1.6;
    c.save(); c.rotate(dreh(s)); c.fillStyle = "#ffc93d"; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); c.restore();
    c.save(); circ(c, 0, 0, r * 0.95); c.clip(); c.fillStyle = g1; c.fillRect(-r, -r, 2 * r, 2 * r); c.rotate(rot);
    // Wirbelarme: innen eng, außen breit
    const arm = (o, br, col) => { c.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, a = o + u * (3.6 + w); c.lineTo(Math.cos(a) * u * r, Math.sin(a) * u * r); } for (let i = 24; i >= 0; i--) { const u = i / 24, a = o + br + u * (3.6 + w); c.lineTo(Math.cos(a) * u * r, Math.sin(a) * u * r); } c.closePath(); c.fillStyle = col; c.fill(); };
    for (const o of [0, Math.PI]) { arm(o, 1.6, g2); arm(o + 1.15, 0.45, misch("#ffb3d6", "#f4ffc4", f)); arm(o + 1.6, 0.35, misch("#8a74ff", "#5fe3bb", f)); }
    circ(c, 0, 0, r * 0.13 * (1 + w * 0.6)); c.fillStyle = "#fff6d0"; c.fill();
    for (let i = 0; i < 7; i++) { const a = i * 2.4, d = 0.35 + 0.42 * hash(i + 2), fl = 0.7 + 0.3 * Math.sin(s.t * 4 + i * 2); stern(c, Math.cos(a) * d * r, Math.sin(a) * d * r, r * 0.105 * fl * (1 + w * 0.6), "#fff"); } c.restore();
    // Goldfassung dreht mit
    c.save(); c.rotate(dreh(s)); for (const [b, col] of [[0.2, INK], [0.13, "#ffc93d"], [0.04, "#fff0a8"]]) { c.lineWidth = b * r; c.strokeStyle = col; circ(c, 0, 0, r * 0.94); c.stroke(); }
    c.beginPath(); kasten(c, r, 0.84, 1.06, 0.34); c.fillStyle = "#d99a55"; c.fill(); c.lineWidth = r * 0.05; c.strokeStyle = INK; c.stroke();
    c.beginPath(); STERN.forEach(([x, y]) => c.lineTo(x * r, y * r)); c.closePath(); c.fillStyle = "#fff0a8"; c.fill(); c.lineJoin = "round"; c.stroke(); c.restore();
    c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = r * 0.11; c.beginPath(); c.arc(0, 0, r * 0.7, 3.5, 4.2); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.7, 4.5, 4.53); c.stroke();
  },
  over(c, r, s) { blubber(c, r, s, 8, ["#5fe3bb", "#c8f560", "#fff"]); },
  trail(c, pts, r, t) {
    const G = c.globalAlpha;
    jeder(pts, 2, (p, u) => { const d = p.id % 4 ? 1 : -1, y = p.y + d * Math.cos(p.id * 0.3 + t * 3) * r * 0.6, q = r * 0.32 * (1 - u * 0.55); c.globalAlpha = G * p.k * Math.min(1, (1 - u) * 2.5); blase(c, p.x, y, q, d > 0 ? "#8a74ff" : "#ff7fbb"); if (p.id % 6 === 0) stern(c, p.x, p.y - u * r * 0.5, r * 0.2 * (1 - u * 0.4), "#fff3a8"); }); c.globalAlpha = G;
  },
};

// ---------- C: Trankgeist ----------
const SCHAUM = [[1.0, -0.33, 0.17], [1.0, 0.33, 0.17], [1.12, -0.16, 0.2], [1.1, 0.17, 0.19], [1.0, 0, 0.2]];
const cPfad = (c, r, s, k = 0) => { const w = wucht(s); c.moveTo(r * (1 - k), 0); c.arc(0, 0, r * (1 - k), 0, TAU); c.closePath(); c.save(); c.rotate(dreh(s)); kasten(c, r, 0.7, 1.08, 0.34 - k); if (!k) SCHAUM.forEach(([x, y, q], i) => { const R = q * (1 + 0.08 * Math.sin(s.t * 4 + i * 2) + w * 0.15) * r; c.moveTo(x * r + R, y * r); c.arc(x * r, y * r, R, 0, TAU); c.closePath(); }); c.restore(); };
const C = {
  idee: "Trankgeist: Der Saft hat Augen und trägt den Korken als Hut", shade: 0.25,
  path(c, r, s) { cPfad(c, r, s); },
  draw(c, r, s) {
    const f = wechsel(s), w = wucht(s), k = kippen(s) * 0.7, haupt = misch("#6fdc3a", "#ff6fb5", f), tief = misch("#17a870", "#a03df0", f), hell = misch("#d3ff8a", "#ffd0ea", f);
    c.fillStyle = "#8fd3ee"; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3);
    c.save(); c.beginPath(); cPfad(c, r, s, 0.1); c.clip(); c.fillStyle = LUFT; c.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3);
    const huepf = (0.03 * Math.sin(s.t * 3) - w * 0.12 * Math.sin(Math.min(1, s.hit / 0.3) * Math.PI)) * r;
    // Korken schwimmt als Hut
    c.save(); c.translate(r * 0.03, -r * 0.31 + huepf * 1.8); c.rotate(k * 0.8 + 0.1 - Math.PI / 2); korken(c, r, 0, 0.4, 0.23); korken(c, r, 0.02, 0.14, 0.33); c.restore();
    saft(c, r, s, -0.36, hell, k, 0.04 + w * 0.05, 0); saft(c, r, s, -0.28, haupt, k, 0.04 + w * 0.05, 0); saft(c, r, s, 0.42, tief, -k, 0.07 + w * 0.05, 2); perlen(c, r, s, 7, -0.2, "rgba(255,255,255,.5)");
    c.save(); c.translate(0, huepf); c.rotate(k * 0.5); const v = Math.hypot(s.vx, s.vy), lx = v > 80 ? s.vx / v : Math.sin(s.t * 1.4), ly = v > 80 ? s.vy / v * 0.7 : 0.1, zu = s.hit > 0.6 && s.t % 2.6 > 2.46;
    for (const d of [-1, 1]) { const x = d * r * 0.27, R = r * 0.2 * (1 + w * 0.2); if (zu) { c.beginPath(); c.arc(x, -r * 0.05, R * 0.7, 0.3, Math.PI - 0.3); c.lineWidth = r * 0.065; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); } else { c.beginPath(); c.ellipse(x, 0, R * 0.95, R * 1.1, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.lineWidth = r * 0.055; c.strokeStyle = INK; c.stroke(); circ(c, x + lx * R * 0.3, ly * R * 0.3, R * 0.6); c.fillStyle = INK; c.fill(); circ(c, x + lx * R * 0.3 - R * 0.2, ly * R * 0.3 - R * 0.22, R * 0.22); c.fillStyle = "#fff"; c.fill(); } }
    c.beginPath(); if (w > 0.25) { c.ellipse(0, r * 0.34, r * 0.1, r * 0.13 * Math.min(1, w * 1.6), 0, 0, TAU); c.fillStyle = "#4a1236"; c.fill(); } else { c.arc(0, r * 0.2, r * 0.17, 0.25, Math.PI - 0.25); c.closePath(); c.fillStyle = "#4a1236"; c.fill(); } c.lineWidth = r * 0.05; c.lineJoin = "round"; c.strokeStyle = INK; c.stroke(); c.restore(); c.restore();
    c.save(); c.rotate(dreh(s)); SCHAUM.forEach(([x, y, q], i) => { const R = q * r * (1 + 0.08 * Math.sin(s.t * 4 + i * 2) + w * 0.15); circ(c, x * r, y * r, R); c.fillStyle = tief; c.fill(); }); SCHAUM.forEach(([x, y, q], i) => { const R = q * r * (1 + 0.08 * Math.sin(s.t * 4 + i * 2) + w * 0.15); circ(c, x * r, y * r, R - r * 0.045); c.fillStyle = misch("#dcffb0", "#ffd6ee", f); c.fill(); }); SCHAUM.forEach(([x, y, q]) => { circ(c, x * r, y * r, q * r * 0.45); c.fillStyle = "#fff"; c.fill(); }); c.restore();
    glas(c, r);
  },
  over(c, r, s) { blubber(c, r, s, 8, ["#ff9ccd", "#c58af7", "#fff"]); },
  trail(c, pts, r, t) {
    const G = c.globalAlpha;
    jeder(pts, 3, (p, u) => { // Schaumwölkchen, die am Ende platzen
      c.globalAlpha = G * p.k * Math.min(1, (1 - u) * 3); const x = p.x, y = p.y + (hash(p.id) - 0.5) * r * 0.9 - u * r * 0.5, q = r * (0.46 - 0.18 * u) * (0.7 + 0.5 * hash(p.id + 2)), col = p.id % 2 ? "#a6ef5f" : "#e6ffc4";
      if (u < 0.72) { blase(c, x, y, q, col, "#0f7a50"); blase(c, x + q * 0.9, y + q * 0.5, q * 0.5, "#fff", "#0f7a50"); } else { c.strokeStyle = "#a6ef5f"; c.lineWidth = r * 0.07; c.lineCap = "round"; for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + p.id, a = q * (0.8 + (u - 0.72) * 2), b = a + q * 0.4; c.beginPath(); c.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); c.lineTo(x + Math.cos(w) * b, y + Math.sin(w) * b); c.stroke(); } } }); void t; c.globalAlpha = G;
  },
};
export const varianten = [A, B, C];
