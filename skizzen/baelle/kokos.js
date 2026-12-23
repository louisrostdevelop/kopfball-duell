// Kokosnuss: drei Entwürfe. A Schale halb abgeplatzt, B aufgeschnitten mit Milch, C Zottelkopf mit Deckel
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const DAUER = 0.45, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const stoss = s => (s.hit < 0.5 ? Math.min(1, 0.35 + s.hit / 0.06) * (1 - s.hit / 0.5) ** 1.5 : 0);
const hoch = s => (s.hit < 0.5 ? Math.sin(Math.min(1, s.hit / 0.5 + 0.12) * Math.PI) ** 0.7 || 0 : 0);
const glanz = (c, r, a = 0.8) => { c.save(); c.translate(-r * 0.48, -r * 0.62); c.rotate(-0.65); c.beginPath(); c.ellipse(0, 0, r * 0.2, r * 0.085, 0, 0, TAU); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); c.restore(); };
// Keimloch: dunkles Loch mit hellem Rand und Glanzpunkt (steht aufrecht, w = Drehung der Nuss)
function loch(c, x, y, a, b, r, w, rand = "#d79a55") { c.beginPath(); c.ellipse(x, y, a + r * 0.07, b + r * 0.07, 0, 0, TAU); c.fillStyle = rand; c.fill(); c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = "#24100f"; c.fill(); if (w === undefined) return; c.save(); c.translate(x, y); c.rotate(-w); circ(c, -a * 0.32, -b * 0.38, a * 0.32); c.fillStyle = "#fff"; c.fill(); c.restore(); }
function gesicht(c, r, k, w, rand) { const z = 1 + 0.3 * k; loch(c, -r * 0.3, -r * 0.1, r * 0.17 * z, r * 0.2 * z, r, w, rand); loch(c, r * 0.3, -r * 0.1, r * 0.17 * z, r * 0.2 * z, r, w, rand); loch(c, 0, r * 0.35, r * 0.13 * (1 + 0.25 * k), r * (0.13 + 0.12 * k), r, undefined, rand); }
// Kurze Fasern über der Schale (fester Satz)
const FASER = Array.from({ length: 34 }, (_, i) => { const w = i * 2.39996, d = Math.sqrt((i + 0.5) / 34) * 0.98; return [Math.cos(w) * d, Math.sin(w) * d, 0.12 + 0.1 * hash(i * 3.1), i % 3]; });
function schale(c, r, grund = "#8a4b22") {
  c.fillStyle = grund; c.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8); c.lineCap = "round";
  [["#5f2f14", 0.07], ["#bd7a3c", 0.055], ["#d79a55", 0.04]].forEach(([col, lw], j) => { c.beginPath(); for (const [x, y, l, q] of FASER) if (q === j) { const b = x * 0.35; c.moveTo((x - b * l) * r, (y - l) * r); c.quadraticCurveTo((x + 0.05) * r, y * r, (x + b * l) * r, (y + l) * r); } c.lineWidth = r * lw; c.strokeStyle = col; c.stroke(); });
}
// Papierschirmchen: Stiel unten im Ursprung, Dach nach oben, z = Höhe
function schirm(c, r, z, auf = 1) {
  const y = -z * 0.62, w = z * 0.72 * auf, h = z * 0.42; c.lineCap = c.lineJoin = "round";
  const dach = () => { c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(-w * 0.55, y - h * 0.8, 0, y - h); c.quadraticCurveTo(w * 0.55, y - h * 0.8, w, y); for (let i = 0; i < 4; i++) { const a = w - i * w / 2; c.quadraticCurveTo(a - w / 4, y - h * 0.28, a - w / 2, y); } c.closePath(); };
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y); c.lineWidth = r * 0.15; c.strokeStyle = INK; c.stroke(); dach(); c.lineWidth = r * 0.22; c.strokeStyle = "#fff"; c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y); c.lineWidth = r * 0.06; c.strokeStyle = "#ffe2a0"; c.stroke();
  dach(); c.fillStyle = "#ff4f8b"; c.fill(); c.save(); c.clip(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, y - h * 1.1); c.lineTo(d * w * 0.5, y + h); c.lineTo(d * w * 1.2, y + h); c.closePath(); c.fillStyle = d < 0 ? "#ffd23f" : "#2fd0c4"; c.fill(); } c.restore(); dach(); stroke(c, r * 0.06); circ(c, 0, y - h, r * 0.05); c.fillStyle = INK; c.fill();
}
// Milch spritzt strahlenförmig aus der Öffnung (Richtung w0), hinter der Nuss hervor
function milch(c, r, s, w0, n = 6) {
  if (s.hit >= 0.5) return; const u = s.hit / 0.5, e = 1 - (1 - u) ** 2, A0 = c.globalAlpha; c.globalAlpha = A0 * Math.min(1, (1 - u) * 2.5);
  const form = i => { const w = w0 + (i - (n - 1) / 2) * 0.36, d = r * (0.98 + (0.34 + 0.24 * (i % 2)) * e), z = r * (0.12 - 0.035 * (i % 2)); c.save(); c.translate(Math.cos(w) * d, Math.sin(w) * d + u * u * r * 0.14); c.rotate(w); c.beginPath(); c.arc(0, 0, z, -TAU / 4, TAU / 4); c.quadraticCurveTo(-z * 0.9, z * 0.7, -z * 2.4, 0); c.quadraticCurveTo(-z * 0.9, -z * 0.7, 0, -z); c.closePath(); c.restore(); };
  c.lineJoin = "round"; for (let i = 0; i < n; i++) { form(i); stroke(c, r * 0.1); c.fillStyle = "#fffdf4"; c.fill(); }
  c.globalAlpha = A0;
}
function jeder(c, pts, n, fn) { const A0 = c.globalAlpha; for (const p of pts) { const u = p.age / DAUER; if (p.id % n || u >= 1 || p.k <= 0.01) continue; c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 2); fn(p, u); } c.globalAlpha = A0; }

// ---------- A ----------
const BRUCH = [[-1.1, -0.5], [-0.74, -0.38], [-0.56, -0.6], [-0.3, -0.42], [-0.08, -0.62], [0.16, -0.42], [0.4, -0.58], [0.6, -0.32], [0.82, -0.4], [1.1, -0.2]];
const bruch = (c, r, dy = 0) => BRUCH.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x * r, (y + dy) * r));
const A = {
  idee: "Schale abgeplatzt: weisses Fleisch wie eine Mütze", shade: 0.5,
  // Schirmchen springt aus dem Weiss
  under(c, r, s) { milch(c, r, s, s.a - TAU / 4 + 0.1); const h = hoch(s); if (h < 0.05) return; c.save(); c.rotate(s.a); c.translate(r * 0.2, -r * 0.62); c.rotate(0.25); schirm(c, r, r * 0.78 * h, 0.4 + 0.6 * h); c.restore(); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a + 0.22); schale(c, r); c.save(); c.translate(0, r * 0.17); gesicht(c, r * 1.02, stoss(s), s.a + 0.22); c.restore(); c.translate(0, r * 0.12);
    c.beginPath(); bruch(c, r); c.lineTo(r * 1.2, -r * 1.2); c.lineTo(-r * 1.2, -r * 1.2); c.closePath(); c.fillStyle = "#fffaf0"; c.fill(); c.lineJoin = "round"; c.save(); c.clip();
    c.beginPath(); bruch(c, r, -0.02); c.lineWidth = r * 0.2; c.strokeStyle = "#e6d3bd"; c.stroke(); c.restore();
    c.beginPath(); bruch(c, r); stroke(c, r * 0.09);
    c.beginPath(); c.moveTo(r * 0.16, -r * 0.42); c.lineTo(r * 0.08, -r * 0.28); c.moveTo(-r * 0.56, -r * 0.6 + r * 0.2); c.lineCap = "round"; stroke(c, r * 0.05); c.restore(); circ(c, 0, 0, r); stroke(c, r * 0.1); glanz(c, r);
  },
  // Fasern wirbeln weg
  trail(c, pts, r, t) {
    jeder(c, pts, 1, (p, u) => { c.save(); c.translate(p.x + (hash(p.id) - 0.5) * r * 1.5, p.y + (hash(p.id * 3) - 0.5) * r * 1.4 + u * u * r * 0.8); c.rotate(hash(p.id * 5) * 6 + t * 5); const z = r * (0.2 + 0.14 * hash(p.id * 7)); c.lineCap = "round"; for (const [w, col] of [[0.14, INK], [0.075, ["#d79a55", "#bd7a3c", "#ffe2b0"][p.id % 3]]]) { c.beginPath(); c.moveTo(-z, 0); c.quadraticCurveTo(0, -z * 0.8, z, z * 0.2); c.lineWidth = r * w; c.strokeStyle = col; c.stroke(); } c.restore(); });
  },
};

// ---------- B ----------
const B = {
  idee: "Aufgeschnitten: Schale rollt, Milch bleibt waagerecht", shade: 0.4,
  under(c, r, s) {
    milch(c, r, s, -TAU / 4 - 0.1, 7); const h = hoch(s); c.save(); c.translate(r * 0.42, -r * (0.62 + 0.08 * h)); c.rotate(0.42 + Math.sin(s.t * 3) * 0.05 + h * 0.25); schirm(c, r, r * 0.66, 1 - 0.25 * stoss(s)); c.restore();
    // Strohhalm
    c.lineCap = "butt"; for (const [w, col, e] of [[0.32, "#fff", 0.05], [0.2, INK, 0.02], [0.11, "#fff", 0]]) { c.beginPath(); c.moveTo(-r * 0.4, -r * 0.7); c.lineTo(-r * (0.62 + e * 0.5), -r * (1.16 + e)); c.lineWidth = r * w; c.strokeStyle = col; c.stroke(); } c.setLineDash([r * 0.1, r * 0.1]); c.strokeStyle = "#ff4f8b"; c.stroke(); c.setLineDash([]);
  },
  draw(c, r, s) {
    const k = stoss(s); c.save(); c.rotate(s.a); schale(c, r, "#7a3f1c");
    for (let i = 0; i < 5; i++) { const w = i * TAU / 5; c.beginPath(); c.arc(0, 0, r * 0.91, w, w + 0.34); c.lineWidth = r * 0.09; c.strokeStyle = i ? "#c4803f" : "#ffd08a"; c.stroke(); }
    // Kerben im Schalenrand und unregelmäßiges Fleisch zeigen die Drehung
    c.beginPath(); for (let i = 0; i <= 48; i++) { const w = i / 48 * TAU, q = r * (0.8 + 0.025 * Math.sin(w * 3) + 0.018 * Math.sin(w * 7)); c.lineTo(Math.cos(w) * q, Math.sin(w) * q); } c.closePath(); c.fillStyle = "#fffaf0"; c.fill(); stroke(c, r * 0.06);
    for (let i = 0; i < 3; i++) { const w = i * TAU / 3 + 0.3; c.beginPath(); c.arc(0, 0, r * 0.7, w, w + 0.5); c.lineCap = "round"; c.lineWidth = r * 0.055; c.strokeStyle = "#e6d3bd"; c.stroke(); }
    c.restore();
    c.save(); circ(c, 0, 0, r * 0.6); c.fillStyle = "#e9cfae"; c.fill(); c.clip(); circ(c, r * 0.06, r * 0.08, r * 0.58); c.fillStyle = "#f8e6cc"; c.fill();
    const nei = Math.max(-0.35, Math.min(0.35, -s.vx / 1600)) + Math.sin(s.t * 3) * 0.05 + k * Math.sin(s.hit * 28) * 0.3, h = r * 0.12, W = r * 0.75;
    c.save(); c.rotate(nei); c.beginPath(); c.moveTo(-W, h); for (let i = 0; i <= 16; i++) { const x = i / 16 * 2 - 1; c.lineTo(x * W, h + Math.sin(x * 6 + s.t * 5) * r * (0.025 + 0.06 * k)); } c.lineTo(W, r); c.lineTo(-W, r); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.lineJoin = "round"; stroke(c, r * 0.05); c.restore(); c.restore();
    circ(c, 0, 0, r * 0.6); stroke(c, r * 0.05);
    const z = 1 + 0.3 * k; loch(c, -r * 0.23, -r * 0.14, r * 0.125 * z, r * 0.16 * z, r * 0.6, 0, "#c98d56"); loch(c, r * 0.23, -r * 0.14, r * 0.125 * z, r * 0.16 * z, r * 0.6, 0, "#c98d56"); loch(c, 0, r * 0.25, r * 0.1 * z, r * (0.1 + 0.09 * k), r * 0.6, undefined, "#e6b68a");
    circ(c, 0, 0, r); stroke(c, r * 0.1); glanz(c, r, 0.65);
  },
  // Hibiskusblätter trudeln
  trail(c, pts, r, t) {
    jeder(c, pts, 2, (p, u) => { const h = hash(p.id); c.save(); c.translate(p.x + (h - 0.5) * r * 1.2 + Math.sin(t * 5 + p.id) * r * 0.12, p.y + (hash(p.id * 3) - 0.5) * r * 1.3 + u * r * 0.5); c.rotate(h * 6 + t * 3); c.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(t * 5 + p.id))); const z = r * (0.34 - 0.1 * u); c.beginPath(); c.moveTo(-z, 0); c.bezierCurveTo(-z * 0.4, -z * 1.1, z * 0.9, -z * 0.9, z * 0.75, 0); c.bezierCurveTo(z * 0.9, z * 0.9, -z * 0.4, z * 1.1, -z, 0); c.closePath(); c.lineJoin = "round"; stroke(c, r * 0.1); c.fillStyle = p.id % 4 ? "#ff4f8b" : "#ffb52e"; c.fill(); c.beginPath(); c.moveTo(-z * 0.7, 0); c.lineTo(z * 0.25, 0); c.lineCap = "round"; c.lineWidth = r * 0.055; c.strokeStyle = "#fff0c8"; c.stroke(); c.restore(); });
  },
};

// ---------- C ----------
// Zottelumriss: ungleiche Büschel, oben ein Schopf
const ZOTTEL = [];
for (let w = 0, i = 0; w < TAU - 0.05; i++) { const o = Math.max(0, Math.cos(w + TAU / 4)) ** 4, d = Math.min(TAU - w, 0.3 + 0.12 * hash(i * 2.3)); ZOTTEL.push([w, d, 1.05 + 0.03 * hash(i * 4.7) + o * (0.13 + 0.05 * (i % 2)), 0.5 + (hash(i * 8.1) - 0.5) * 0.9]); w += d; }
const pC = (c, r, s) => { c.save(); c.rotate(s.a); const P = (q, z) => [Math.cos(q) * z * r, Math.sin(q) * z * r]; ZOTTEL.forEach(([w, d, h, l], i) => { if (!i) c.moveTo(...P(w, 1)); const m = w + d * l; c.quadraticCurveTo(...P(w + d * 0.1, 1 + (h - 1) * 0.6), ...P(m, h)); c.quadraticCurveTo(...P(w + d * 0.9, 1 + (h - 1) * 0.6), ...P(w + d, 1)); }); c.closePath(); c.restore(); };
const ZACK = [[-1.3, -0.4], [-0.85, -0.46], [-0.62, -0.32], [-0.38, -0.5], [-0.12, -0.36], [0.12, -0.5], [0.38, -0.34], [0.62, -0.48], [0.85, -0.36], [1.3, -0.42]];
const deckel = (c, r) => { ZACK.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x * r, (y - 0.1) * r)); c.lineTo(r * 1.4, -r * 1.5); c.lineTo(-r * 1.4, -r * 1.5); c.closePath(); };
const C = {
  idee: "Zottelkopf: der Deckel springt auf", shade: 0.75, path: pC,
  draw(c, r, s) {
    const k = hoch(s); c.save(); c.rotate(s.a); schale(c, r, "#a35d28"); gesicht(c, r * 1.05, stoss(s), s.a);
    c.beginPath(); ZACK.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x * r, y * r)); c.lineTo(r * 1.4, -r * 1.5); c.lineTo(-r * 1.4, -r * 1.5); c.closePath(); c.fillStyle = "#fffaf0"; c.fill(); c.lineJoin = "round"; stroke(c, r * 0.06);
    if (k < 0.05) { c.save(); c.beginPath(); deckel(c, r); c.clip(); schale(c, r, "#a35d28"); c.restore(); c.beginPath(); deckel(c, r); stroke(c, r * 0.06); }
    c.restore(); c.beginPath(); pC(c, r, s); c.lineJoin = "round"; stroke(c, r * 0.1); glanz(c, r, 0.7);
  },
  under(c, r, s) { milch(c, r, s, s.a - TAU / 4, 8); const h = hoch(s); if (h < 0.05) return; c.save(); c.rotate(s.a); c.translate(r * 0.52, -r * 0.5); c.rotate(0.8); schirm(c, r, r * 0.86 * h, 0.4 + 0.6 * h); c.restore(); },
  over(c, r, s) {
    const k = hoch(s); if (k < 0.05) return;
    c.save(); c.rotate(s.a);
    // Deckel hüpft hoch wie ein Hut
    const o = { a: 0 }; c.translate(-r * 0.08 * k, -r * 0.16 * k); c.rotate(-0.14 * k); c.beginPath(); deckel(c, r); c.clip(); c.lineJoin = "round";
    c.beginPath(); pC(c, r, o); c.lineWidth = r * 0.24; c.strokeStyle = "#fff"; c.stroke(); c.clip(); schale(c, r, "#a35d28"); c.beginPath(); pC(c, r, o); stroke(c, r * 0.1); c.beginPath(); deckel(c, r); stroke(c, r * 0.12); c.restore();
  },
  // Ganze Blüten und kleine Fasern
  trail(c, pts, r, t) {
    jeder(c, pts, 1, (p, u) => {
      const x = p.x + (hash(p.id) - 0.5) * r * 1.3, y = p.y + (hash(p.id * 3) - 0.5) * r * 1.2 + u * u * r * 0.7; c.save(); c.translate(x, y); c.rotate(p.id + t * 3); c.lineCap = "round";
      if (p.id % 4 === 0) { const z = r * (0.2 - 0.06 * u); for (const [q, col] of [[r * 0.05, INK], [0, "#fff6e6"]]) for (let i = 0; i < 5; i++) { circ(c, Math.cos(i * TAU / 5) * z * 0.85, Math.sin(i * TAU / 5) * z * 0.85, z * 0.62 + q); c.fillStyle = col; c.fill(); } circ(c, 0, 0, z * 0.55); c.fillStyle = "#ffb52e"; c.fill(); }
      else if (p.id % 2) for (const [w, col] of [[0.12, INK], [0.06, "#e0a35c"]]) { c.beginPath(); c.moveTo(-r * 0.18, 0); c.quadraticCurveTo(0, -r * 0.14, r * 0.18, 0); c.lineWidth = r * w; c.strokeStyle = col; c.stroke(); } c.restore();
    });
  },
};
export const varianten = [A, B, C];
