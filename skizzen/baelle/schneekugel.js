// Ball "Schneekugel": Glas mit Häuschen und Tannen; Treffer wirbelt den Schnee auf
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= Math.max(0, Math.min(1, a)); fn(); c.restore(); };
/** Wirbel: steigt schnell nach dem Treffer, klingt langsam ab */
const wirbel = h => (h >= 0 && h < 4 ? (1 - Math.exp(-h * 22)) * Math.exp(-h * 1.7) : 0);
/** Szene bleibt aufrecht und schaukelt mit der Drehung */
const pendel = s => 0.24 * Math.sin(s.a) + (s.hit < 1 ? 0.16 * Math.sin(s.hit * 17) * Math.exp(-s.hit * 5) : 0);

function tanne(c, x, y, h, col = "#1fa565", dunkel = "#0d6b4a") {
  c.save(); c.translate(x, y); c.lineJoin = "round";
  c.beginPath(); c.rect(-h * 0.07, -h * 0.16, h * 0.14, h * 0.2); c.fillStyle = "#8a4b2a"; c.fill(); stroke(c, h * 0.06);
  const form = () => { c.beginPath(); c.moveTo(0, -h); c.lineTo(h * 0.24, -h * 0.62); c.lineTo(h * 0.14, -h * 0.62); c.lineTo(h * 0.37, -h * 0.12); c.quadraticCurveTo(0, -h * 0.02, -h * 0.37, -h * 0.12); c.lineTo(-h * 0.14, -h * 0.62); c.lineTo(-h * 0.24, -h * 0.62); c.closePath(); };
  form(); stroke(c, h * 0.11); c.fillStyle = col; c.fill();
  c.save(); form(); c.clip(); c.fillStyle = dunkel; c.beginPath(); c.moveTo(h * 0.03, -h); c.lineTo(h * 0.5, -h); c.lineTo(h * 0.5, 0); c.lineTo(h * 0.14, 0); c.closePath(); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-h * 0.3, -h * 1.05); c.lineTo(h * 0.3, -h * 1.05); c.lineTo(h * 0.2, -h * 0.7); c.quadraticCurveTo(h * 0.06, -h * 0.8, 0, -h * 0.7); c.quadraticCurveTo(-h * 0.08, -h * 0.82, -h * 0.2, -h * 0.66); c.closePath(); c.fill();
  c.restore(); c.restore();
}
function haus(c, x, y, z, wand = "#ffd9a0", dach = "#e8384f", t = 0) {
  c.save(); c.translate(x, y); c.lineJoin = "round"; c.lineCap = "round"; const lw = z * 0.09;
  // Schornstein mit Rauch
  for (let i = 0; i < 2; i++) { const u = (t * 0.45 + i / 2) % 1; mal(c, (1 - u) * 0.85, () => { circ(c, z * 0.3 + Math.sin(u * 5 + i) * z * 0.07, -z * (1.12 + u * 0.4), z * (0.06 + 0.08 * u)); c.fillStyle = "#fff"; c.fill(); }); }
  c.beginPath(); c.rect(z * 0.2, -z * 1.08, z * 0.2, z * 0.5); c.fillStyle = "#b5503c"; c.fill(); stroke(c, lw);
  c.beginPath(); c.rect(-z * 0.46, -z * 0.62, z * 0.92, z * 0.64); c.fillStyle = wand; c.fill(); stroke(c, lw);
  c.beginPath(); c.moveTo(-z * 0.68, -z * 0.52); c.lineTo(0, -z * 1.16); c.lineTo(z * 0.68, -z * 0.52); c.closePath(); c.fillStyle = dach; stroke(c, lw * 2); c.fill();
  c.beginPath(); c.moveTo(-z * 0.45, -z * 0.74); c.lineTo(0, -z * 1.16); c.lineTo(z * 0.45, -z * 0.74); c.quadraticCurveTo(z * 0.3, -z * 0.64, z * 0.18, -z * 0.8); c.quadraticCurveTo(0, -z * 0.62, -z * 0.16, -z * 0.8); c.quadraticCurveTo(-z * 0.3, -z * 0.64, -z * 0.45, -z * 0.74); c.closePath(); c.fillStyle = "#fff"; c.fill();
  c.beginPath(); c.roundRect(-z * 0.34, -z * 0.42, z * 0.3, z * 0.3, z * 0.04); c.fillStyle = "#ffef7a"; c.fill(); stroke(c, lw * 0.8);
  c.beginPath(); c.roundRect(z * 0.08, -z * 0.42, z * 0.25, z * 0.44, [z * 0.12, z * 0.12, 0, 0]); c.fillStyle = "#7a3b2a"; c.fill(); stroke(c, lw * 0.8);
  c.restore();
}
/** Flocken im Glas: rieseln, liegen am Boden, kreisen nach dem Treffer (R = Innenradius) */
function schnee(c, R, s, n, boden, z = 0.045) {
  const k = wirbel(s.hit), h = Math.min(4, Math.max(0, s.hit || 0)), g = Math.min(1, k * 1.5);
  // Windbögen machen den Wirbel auch klein lesbar
  if (k > 0.03) { c.lineCap = "round"; c.strokeStyle = "#fff"; for (let i = 0; i < 3; i++) mal(c, k * 0.8, () => { const w = i * TAU / 3 + (1 - Math.exp(-h * 3)) * 7, d = R * (0.8 - i * 0.17); c.beginPath(); c.arc(0, 0, d, w, w + 1.15); c.lineWidth = R * (0.075 - i * 0.012); c.stroke(); }); }
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = hash(i * 3.1), b = hash(i * 5.7), e = hash(i * 9.3), liegt = i % 3 === 0;
    // Ruhe: langsam fallend, ein Drittel liegt
    const u = (b + s.t * (0.1 + 0.08 * e)) % 1; let x = (a * 2 - 1) * 0.8 + Math.sin(s.t * 1.3 + i) * 0.05, y = liegt ? boden + 0.05 + e * 0.12 : -0.95 + u * (boden + 1);
    const w = hash(i * 13.7) * TAU + (1 - Math.exp(-h * 3)) * (5 + 3 * e), d = 0.25 + 0.62 * Math.sqrt(b);
    const q0 = 1 / Math.hypot(g, 1 - g); // hält die Wolke beim Überblenden weit
    x = (x * (1 - g) + Math.cos(w) * d * g) * q0; y = (y * (1 - g) + Math.sin(w) * d * 0.95 * g) * q0;
    const m = Math.hypot(x, y); if (m > 0.94) { x *= 0.94 / m; y *= 0.94 / m; }
    if (liegt && g < 0.02) continue;
    const q = z * (1 + 0.35 * g) * (0.75 + 0.8 * e) * (liegt ? Math.min(1, g * 3) : 1); c.moveTo((x + q) * R, y * R); c.arc(x * R, y * R, q * R, 0, TAU);
  }
  c.fillStyle = "#fff"; c.fill();
}
function glas(c, R) {
  const g = c.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.3, 0, 0, R); g.addColorStop(0, "rgba(255,255,255,.1)"); g.addColorStop(0.7, "rgba(180,225,255,0)"); g.addColorStop(1, "rgba(190,235,255,.6)");
  circ(c, 0, 0, R); c.fillStyle = g; c.fill();
  c.lineCap = "round"; c.beginPath(); c.arc(0, 0, R * 0.82, Math.PI * 1.05, Math.PI * 1.36); c.lineWidth = R * 0.13; c.strokeStyle = "rgba(255,255,255,.9)"; c.stroke();
  circ(c, Math.cos(4.55) * R * 0.82, Math.sin(4.55) * R * 0.82, R * 0.065); c.fillStyle = "rgba(255,255,255,.9)"; c.fill();
  c.beginPath(); c.arc(0, 0, R * 0.86, 0.35, 0.95); c.lineWidth = R * 0.05; c.strokeStyle = "rgba(255,255,255,.55)"; c.stroke();
}
function kristall(c, x, y, z, rot, rand = "#3f8fe0") {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = c.lineJoin = "round";
  c.beginPath(); for (let i = 0; i < 6; i++) { const w = i * TAU / 6, a = Math.cos(w), b = Math.sin(w); c.moveTo(0, 0); c.lineTo(a * z, b * z); for (const sg of [-1, 1]) { c.moveTo(a * z * 0.52, b * z * 0.52); c.lineTo(a * z * 0.52 + Math.cos(w + sg * 0.9) * z * 0.38, b * z * 0.52 + Math.sin(w + sg * 0.9) * z * 0.38); } }
  c.lineWidth = z * 0.52; c.strokeStyle = rand; c.stroke(); c.lineWidth = z * 0.25; c.strokeStyle = "#fff"; c.stroke(); c.restore();
}
const flocke = (c, x, y, z, rand = "#6db4f2") => { circ(c, x, y, z * 1.3); c.fillStyle = rand; c.fill(); circ(c, x, y, z); c.fillStyle = "#fff"; c.fill(); };
/** kleiner Kranz aussen beim Treffer */
function kranz(c, r, s, n, stern) {
  const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return; const e = 1 - (1 - u) ** 3;
  { const m = Math.min(1, 0.3 + u * 7) * Math.min(1, (1 - u) * 2.2); for (let i = 0; i < n; i++) { const w = i * TAU / n + 0.4 + u * 0.8, d = r * (0.98 + 0.27 * e); if (stern || i % 2) kristall(c, Math.cos(w) * d, Math.sin(w) * d, r * 0.15 * m, u * 4 + i); else flocke(c, Math.cos(w) * d, Math.sin(w) * d, r * 0.075 * m); } }
}
const jeder = (pts, n, fn) => pts.forEach(p => { const u = p.age / DAUER; if (p.id % n === 0 && u < 1 && p.k > 0.02) fn(p, u); });

// A: Winternacht im Zuckerstangen-Ring
const A = {
  idee: "Winternacht, Ring dreht wie eine Zuckerstange", shade: false,
  draw(c, r, s) {
    const R = r * 0.83;
    c.save(); c.rotate(s.a); c.fillStyle = "#fff"; c.fillRect(-r, -r, 2 * r, 2 * r);
    for (let i = 0; i < 9; i++) { const w = i * TAU / 9, b = TAU / 18; c.beginPath(); c.arc(0, 0, r * 1.02, w, w + b); c.arc(0, 0, R * 0.97, w + b + 0.2, w + 0.2, true); c.closePath(); c.fillStyle = "#ff3650"; c.fill(); }
    c.restore();
    c.save(); circ(c, 0, 0, R); stroke(c, r * 0.1); c.clip(); c.rotate(pendel(s));
    const g = c.createLinearGradient(0, -R, 0, R * 0.5); g.addColorStop(0, "#1b2f8f"); g.addColorStop(1, "#5b7df0"); c.fillStyle = g; c.fillRect(-1.2 * R, -1.2 * R, 2.4 * R, 2.4 * R);
    circ(c, R * 0.5, -R * 0.52, R * 0.17); c.fillStyle = "#fff2b0"; c.fill();
    c.beginPath(); c.ellipse(-R * 0.6, R * 0.72, R * 0.9, R * 0.5, 0, 0, TAU); c.fillStyle = "#b9d2ff"; c.fill();
    tanne(c, -R * 0.56, R * 0.4, R * 0.82); tanne(c, R * 0.66, R * 0.42, R * 0.62);
    c.beginPath(); c.ellipse(R * 0.1, R * 1.05, R * 1.4, R * 0.68, 0, 0, TAU); c.fillStyle = "#fff"; c.fill();
    haus(c, R * 0.08, R * 0.52, R * 0.76, "#ffc98a", "#ff4f5e", s.t);
    c.beginPath(); c.ellipse(-R * 0.1, R * 1.16, R * 1.3, R * 0.62, 0, 0, TAU); c.fillStyle = "#e3eeff"; c.fill();
    schnee(c, R, s, 34, 0.5, 0.05); c.restore();
    glas(c, R);
  },
  over(c, r, s) { kranz(c, r, s, 8, false); },
  trail(c, pts, r) {
    jeder(pts, 1, (p, u) => { const h = hash(p.id * 3.1); mal(c, p.k * (1 - u) * 2.6, () => { const x = p.x + Math.sin(u * 6 + p.id) * r * 0.2, y = p.y + (h - 0.5) * r * 1.7 + u * u * r * 0.8; if (p.id % 4 === 0) kristall(c, x, y, r * 0.32 * (1 - u * 0.4), p.id + u * 3); else flocke(c, x, y, r * (0.09 + 0.1 * hash(p.id * 7)) * (1 - u * 0.4)); }); });
  },
};

// B: echte Schneekugel mit Sockel, der wie ein Stehauf-Männchen pendelt
const SX = 0.74, SY = 0.6;
const B = {
  idee: "Andenken mit Sockel, steht immer wieder auf", shade: false,
  path(c, r, s) {
    c.moveTo(r, 0); c.arc(0, 0, r, 0, TAU);
    const w = pendel(s), co = Math.cos(w), si = Math.sin(w), p = (x, y) => [(x * co - y * si) * r, (x * si + y * co) * r];
    c.moveTo(...p(-SX, SY)); c.lineTo(...p(SX, SY)); c.quadraticCurveTo(...p(0.98, 0.72), ...p(0.86, 0.94)); c.quadraticCurveTo(...p(0, 1.12), ...p(-0.86, 0.94)); c.quadraticCurveTo(...p(-0.98, 0.72), ...p(-SX, SY)); c.closePath();
  },
  draw(c, r, s) {
    c.fillStyle = "#8fe3f5"; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r);
    c.save(); c.rotate(pendel(s));
    const g = c.createLinearGradient(0, -r, 0, r * 0.5); g.addColorStop(0, "#39b9ec"); g.addColorStop(1, "#d4f7ff"); circ(c, 0, 0, r * 0.98); c.fillStyle = g; c.fill();
    c.save(); circ(c, 0, 0, r * 0.98); c.clip();
    c.beginPath(); c.ellipse(r * 0.6, r * 0.6, r * 0.8, r * 0.5, 0, 0, TAU); c.fillStyle = "#c3e9fb"; c.fill();
    tanne(c, r * 0.6, r * 0.36, r * 0.84, "#19b28a", "#0b7868"); tanne(c, -r * 0.7, r * 0.42, r * 0.6, "#19b28a", "#0b7868");
    c.beginPath(); c.ellipse(0, r * 0.85, r * 1.3, r * 0.5, 0, 0, TAU); c.fillStyle = "#fff"; c.fill();
    haus(c, -r * 0.12, r * 0.47, r * 0.8, "#fff0c9", "#ff7a1f", s.t);
    schnee(c, r * 0.95, s, 30, 0.42, 0.045); c.restore(); c.restore();
    // Schneewölkchen am Glasrand zeigen das Rollen
    c.save(); circ(c, 0, 0, r); c.clip(); c.rotate(s.a); const n = 8, wolke = d => { c.beginPath(); c.arc(0, 0, r * 1.1, 0, TAU); for (let i = 0; i <= n * 8; i++) { const w = i / (n * 8) * TAU, m = r * (d - (i % 16 < 8 ? 0.17 : 0.1) * Math.sin(i % 8 / 8 * Math.PI)); if (i) c.lineTo(Math.cos(w) * m, Math.sin(w) * m); else c.moveTo(Math.cos(w) * m, Math.sin(w) * m); } c.closePath(); };
    wolke(0.905); c.fillStyle = "#1f86cf"; c.fill("evenodd"); wolke(0.955); c.fillStyle = "#fff"; c.fill("evenodd");
    c.restore();
    c.save(); circ(c, 0, 0, r); c.clip(); glas(c, r * 0.94); c.restore();
    // Sockel
    c.save(); c.rotate(pendel(s)); c.lineJoin = "round";
    c.beginPath(); c.moveTo(-SX * r, SY * r); c.quadraticCurveTo(0, r * 0.74, SX * r, SY * r); c.quadraticCurveTo(r * 0.98, r * 0.72, r * 0.86, r * 0.94); c.quadraticCurveTo(0, r * 1.12, -r * 0.86, r * 0.94); c.quadraticCurveTo(-r * 0.98, r * 0.72, -SX * r, SY * r); c.closePath(); c.fillStyle = "#e0314f"; c.fill(); stroke(c, r * 0.08);
    c.beginPath(); c.moveTo(-r * 0.76, r * 0.65); c.quadraticCurveTo(0, r * 0.79, r * 0.76, r * 0.65); c.lineWidth = r * 0.08; c.strokeStyle = "#ffcf3f"; c.lineCap = "round"; c.stroke();
    [-0.5, 0, 0.5].forEach(x => { circ(c, x * r, r * (0.9 - x * x * 0.2), r * 0.065); c.fillStyle = "#ffcf3f"; c.fill(); });
    c.restore();
  },
  over(c, r, s) { kranz(c, r, s, 6, true); },
  trail(c, pts, r) {
    // drei wehende Schneebänder, dazwischen Flocken
    c.lineCap = "round";
    for (const j of [-1, 0, 1]) for (const [b, col] of [[1.6, "#7cc4f5"], [1, "#fff"]]) for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], u = p.age / DAUER; if (u >= 1 || p.k < 0.02) continue; const o = id => (j * 0.5 + Math.sin(id * 0.45 + j * 2) * 0.17) * r;
      c.beginPath(); c.moveTo(p.x, p.y + o(p.id)); c.lineTo(q.x, q.y + o(q.id)); c.lineWidth = r * (j ? 0.12 : 0.2) * b * (1 - u) * p.k; c.strokeStyle = col; c.stroke();
    }
    jeder(pts, 3, (p, u) => mal(c, p.k * (1 - u) * 2, () => flocke(c, p.x, p.y + (hash(p.id) - 0.5) * r * 2 + u * u * r * 0.6, r * 0.13 * (1 - u * 0.4))));
  },
};

// C: winziger Schneeplanet, Haus und Tannen stehen rundherum und rollen mit
const C = {
  idee: "Mini-Planet: Haus und Tannen rundherum", shade: false,
  draw(c, r, s) {
    const g = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r); g.addColorStop(0, "#ffb7d9"); g.addColorStop(0.55, "#a86bf0"); g.addColorStop(1, "#4a2bb0"); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
    const k = s.hit < 0.6 ? Math.sin(s.hit * 24) * Math.exp(-s.hit * 6) : 0;
    c.save(); c.rotate(s.a);
    const rund = (w, fn) => { c.save(); c.rotate(w); c.translate(0, -r * 0.33); c.scale(1 - k * 0.12, 1 + k * 0.16); fn(); c.restore(); };
    [[1.15, 0.5], [2.1, 0.58], [3.15, 0.46], [4.1, 0.58], [5.1, 0.5]].forEach(([w, h]) => rund(w, () => tanne(c, 0, 0, r * h, "#24b57c", "#0f7d62")));
    rund(0, () => haus(c, 0, r * 0.02, r * 0.47, "#ffe2ab", "#ff4060", s.t));
    c.beginPath(); for (let i = 0; i <= 60; i++) { const w = i / 60 * TAU, d = r * (0.37 + 0.018 * Math.sin(w * 7)); c.lineTo(Math.cos(w) * d, Math.sin(w) * d); } c.closePath(); stroke(c, r * 0.09); c.fillStyle = "#fff"; c.fill();
    c.save(); c.clip(); circ(c, r * 0.1, r * 0.12, r * 0.33); c.fillStyle = "#dff0ff"; c.fill(); c.restore();
    [[-0.13, 0.03], [0.12, 0.17], [0.1, -0.14]].forEach(([x, y], i) => { circ(c, x * r, y * r, r * (0.06 - i * 0.01)); c.fillStyle = "#b4d3f7"; c.fill(); });
    c.restore();
    schnee(c, r * 0.97, s, 30, 0.8, 0.042); glas(c, r * 0.97);
  },
  over(c, r, s) { kranz(c, r, s, 7, true); },
  trail(c, pts, r) {
    // grosse Kristalle, die sich drehen und aufsteigen
    jeder(pts, 3, (p, u) => mal(c, p.k * (1 - u) * 2, () => kristall(c, p.x, p.y + (p.id % 2 ? 1 : -1) * r * (0.35 + 0.3 * u) - u * r * 0.3, r * (0.42 - 0.2 * u), p.id + u * 4, "#7a4be0")));
    jeder(pts, 2, (p, u) => mal(c, p.k * (1 - u) * 1.6, () => flocke(c, p.x, p.y + (hash(p.id * 3) - 0.5) * r * 1.6, r * 0.08, "#a884f0")));
  },
};
export const varianten = [A, B, C];
