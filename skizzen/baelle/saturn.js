// Ringplanet: drei Entwürfe. A Träumer mit breitem Ring, B Hula-Hoop, C rollender Wirbelplanet mit Mond auf dem Ring
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const DAUER = 0.45, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Treffer: schneller Ausschlag, bis 0.5 s weich zurück
const stoss = s => (s.hit < 0.5 ? Math.min(1, 0.35 + s.hit / 0.06) * (1 - s.hit / 0.5) ** 1.5 : 0);
const glanz = (c, r) => { c.save(); c.translate(-r * 0.46, -r * 0.62); c.rotate(-0.65); c.beginPath(); c.ellipse(0, 0, r * 0.2, r * 0.09, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.9)"; c.fill(); c.restore(); };
function blick(s) { const v = Math.hypot(s.vx, s.vy), m = Math.min(1, v / 350); return v > 60 ? [s.vx / v * m, s.vy / v * m] : [Math.sin(s.t * 1.1) * 0.6, Math.sin(s.t * 0.7) * 0.3]; }
function auge(c, x, y, z, [lx, ly], lw) {
  circ(c, x, y, z); c.fillStyle = "#fff"; c.fill(); stroke(c, lw);
  const px = x + lx * z * 0.3, py = y + ly * z * 0.3; circ(c, px, py, z * 0.62); c.fillStyle = INK; c.fill(); circ(c, px - z * 0.2, py - z * 0.24, z * 0.24); c.fillStyle = "#fff"; c.fill();
}
function stern(c, x, y, z, rot, col, lw) {
  c.beginPath(); for (let i = 0; i < 10; i++) { const w = rot - TAU / 4 + i * TAU / 10, q = i % 2 ? z * 0.52 : z; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath();
  c.lineJoin = "round"; if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill();
}
function funke(c, x, y, z, col) { c.beginPath(); c.moveTo(x, y - z); c.quadraticCurveTo(x, y, x + z, y); c.quadraticCurveTo(x, y, x, y + z); c.quadraticCurveTo(x, y, x - z, y); c.quadraticCurveTo(x, y, x, y - z); c.fillStyle = col; c.fill(); }
// Bänder einer von leicht oben gesehenen Kugel: von oben nach unten übereinander gelegt
function baender(c, r, farben, K = 0.26) {
  c.fillStyle = farben[0][1]; c.fillRect(-r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
  for (const [y, col] of farben.slice(1)) { const w = Math.sqrt(1 - y * y) * r; c.beginPath(); c.ellipse(0, y * r * 0.95, w * 1.02, w * K, 0, Math.PI, 0, true); c.lineTo(r * 1.1, y * r * 0.95); c.lineTo(r * 1.1, r * 1.1); c.lineTo(-r * 1.1, r * 1.1); c.lineTo(-r * 1.1, y * r * 0.95); c.closePath(); c.fillStyle = col; c.fill(); }
}
// Fleck auf der Kugel: wandert mit dem Drehwinkel um die Achse
function fleck(c, r, breite, laenge, z, col, fn) {
  const w = Math.cos(breite), x = Math.sin(laenge) * w, tz = Math.cos(laenge) * w; if (tz < 0.05) return;
  c.save(); c.translate(x * r, (Math.sin(breite) * 0.95 + tz * 0.26) * r); c.scale(Math.max(0.15, tz), 1); c.fillStyle = col; if (fn) fn(z * r); else { c.beginPath(); c.ellipse(0, 0, z * r * 1.35, z * r, 0, 0, TAU); c.fill(); } c.restore();
}
// Höhe der Ellipse zum Radius q: innen flacher, damit der Ring vorn breit bleibt und seitlich nicht in den Planeten schneidet
const hoehe = (q, K) => q * K * (1 - Math.max(0, 1.24 - q) * 1.35);
// Ringhälfte als offenes Band; vorn = untere Hälfte der Ellipse
function band(c, r, a, b, K, vorn, col) {
  const [p, q] = vorn ? [0, Math.PI] : [Math.PI, TAU];
  c.beginPath(); c.ellipse(0, 0, b * r, hoehe(b, K) * r, 0, p, q); c.ellipse(0, 0, a * r, hoehe(a, K) * r, 0, q, p, true); c.closePath(); c.fillStyle = col; c.fill();
}
function bogen(c, r, a, K, vorn, lw, col = INK) { c.beginPath(); c.ellipse(0, 0, a * r, hoehe(a, K) * r, 0, vorn ? 0 : Math.PI, vorn ? Math.PI : TAU); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
const saum = (c, r, a, b, K) => { for (const q of [a, b]) { c.beginPath(); c.ellipse(0, 0, q * r, hoehe(q, K) * r, 0, 0, TAU); c.lineWidth = r * 0.2; c.strokeStyle = "#fff"; c.stroke(); } };

// ---------- A ----------
const KA = 0.42;
function ringA(c, r, s, vorn) {
  const k = stoss(s), g = 1 + 0.08 * k * Math.cos(s.hit * 26), a = 1.02 * g, b = 1.24 * g, lw = r * 0.05;
  c.save(); c.rotate(-0.36 + Math.sin(s.a) * 0.07); c.translate(0, r * 0.12);
  if (!vorn) saum(c, r, a, b, KA);
  band(c, r, a, b, KA, vorn, "#8f7bf0"); band(c, r, a + (b - a) * 0.42, b, KA, vorn, "#ffd76b");
  // Eisbrocken laufen auf dem Ring mit und zeigen die Drehung
  for (let i = 0; i < 6; i++) { const w = ((s.a * 0.8 + i * TAU / 6) % TAU + TAU) % TAU; if ((Math.sin(w) >= 0) !== vorn) continue; const m = (a + (b - a) * 0.72) * r; c.beginPath(); c.ellipse(Math.cos(w) * m, Math.sin(w) * hoehe(m / r, KA) * r, r * 0.07, r * 0.045, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); }
  bogen(c, r, a, KA, vorn, lw); bogen(c, r, b, KA, vorn, lw);
  if (k > 0.02) { bogen(c, r, (a + b) / 2, KA, vorn, r * 0.16 * k, `rgba(255,255,255,${0.9 * k})`); bogen(c, r, 1.3 + s.hit * 0.45, KA, vorn, r * 0.09 * k + r * 0.02, `rgba(255,226,130,${Math.min(1, k * 1.6)})`); }
  c.restore();
}
const A = {
  idee: "Träumer: breiter Schrägring, Sturmflecken wandern", shade: 0.55,
  under(c, r, s) { ringA(c, r, s, false); },
  draw(c, r, s) {
    c.save(); c.rotate(-0.36);
    baender(c, r, [[-1, "#ff9fb8"], [-0.62, "#ffe3c2"], [-0.3, "#ffb59a"], [0.12, "#ffd9b8"], [0.48, "#ff9fb8"], [0.76, "#d98be0"]]);
    [[-0.62, 0, 0.1, "#fff3dc"], [-0.75, 2.6, 0.12, "#ffd0a8"], [0.05, 1.5, 0.15, "#ff8f8a"], [0.12, 3.9, 0.12, "#fff0d6"], [0.8, 0.6, 0.12, "#ffc4dd"], [0.75, 3.1, 0.13, "#ffc4dd"], [-0.2, 5.2, 0.1, "#ff8f8a"]].forEach(([b, l, z, col]) => fleck(c, r, b, l + s.a, z, col));
    c.restore();
    const k = stoss(s), [lx, ly] = blick(s), z = r * (0.19 + 0.05 * k), y = -r * 0.3;
    c.save(); c.translate(lx * r * 0.05, ly * r * 0.04);
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * r * 0.52, y + r * 0.22, r * 0.12, r * 0.075, 0, 0, TAU); c.fillStyle = "rgba(255,84,120,.55)"; c.fill(); auge(c, d * r * 0.29, y, z, [lx, ly], r * 0.055); }
    c.beginPath(); if (k > 0.1) { c.ellipse(0, y + r * 0.27, r * 0.08, r * 0.09, 0, 0, TAU); c.fillStyle = INK; c.fill(); } else { c.arc(0, y + r * 0.17, r * 0.11, 0.35, Math.PI - 0.35); c.lineCap = "round"; stroke(c, r * 0.06); }
    c.restore(); circ(c, 0, 0, r); stroke(c, r * 0.1); glanz(c, r);
  },
  over(c, r, s) { ringA(c, r, s, true); },
  // Sternenstaub: pastellfarbenes Sternchen, dazwischen Funken
  trail(c, pts, r, t) {
    const A0 = c.globalAlpha;
    for (const p of pts) {
      const u = p.age / DAUER; if (u >= 1 || p.k <= 0.01) continue;
      const x = p.x + (hash(p.id) - 0.5) * r * 1.5, y = p.y + (hash(p.id * 3) - 0.5) * r * 1.4 + u * u * r * 0.7; c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 1.8);
      if (p.id % 3 === 0) stern(c, x, y, r * (0.27 - 0.13 * u), hash(p.id * 7) * 6 + t * 3, ["#ffd76b", "#ff9fb8", "#b9a8ff"][p.id / 3 % 3 | 0], r * 0.045);
      else funke(c, x, y, r * 0.2 * (0.6 + 0.4 * Math.sin(t * 9 + p.id)), p.id % 2 ? "#fff" : "#ffe9a8");
    }
    c.globalAlpha = A0;
  },
};

// ---------- B ----------
function ringB(c, r, s, vorn) {
  const k = stoss(s), K = 0.36, a = 1.02, b = 1.24, hub = s.hit < 0.5 ? Math.sin(Math.min(1, s.hit / 0.5) * Math.PI) : 0, n = 12;
  c.save(); c.translate(Math.sin(s.t * 5) * r * 0.03, r * (0.32 - 1.12 * hub)); c.rotate(Math.sin(s.t * 5) * 0.13 + k * 0.1);
  if (!vorn) saum(c, r, a, b, K);
  c.save(); band(c, r, a, b, K, vorn, "#fff6e0"); c.clip();
  for (let i = 0; i < n; i += 2) { const w = s.a + i * TAU / n, v = w + TAU / n; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(w) * r * 1.5, Math.sin(w) * r * 1.5 * K); c.lineTo(Math.cos((w + v) / 2) * r * 1.7, Math.sin((w + v) / 2) * r * 1.7 * K); c.lineTo(Math.cos(v) * r * 1.5, Math.sin(v) * r * 1.5 * K); c.closePath(); c.fillStyle = "#ff5f9a"; c.fill(); }
  c.restore(); bogen(c, r, a, K, vorn, r * 0.05); bogen(c, r, b, K, vorn, r * 0.05); c.restore();
}
const B = {
  idee: "Hula-Hoop: lacht und lässt den Bonbonring kreisen", shade: 0.5,
  under(c, r, s) { ringB(c, r, s, false); },
  draw(c, r, s) {
    const w = Math.sin(s.t * 5) * 0.08; c.save(); c.rotate(-w);
    baender(c, r, [[-1, "#5fdcc0"], [-0.66, "#a8f3d6"], [0.02, "#7fe8c8"], [0.5, "#4fc9c4"], [0.78, "#a8f3d6"]]);
    [[-0.85, 0], [-0.8, 2.1], [-0.8, 4.2], [0.05, 1.2], [0.0, 3.3], [0.1, 5.3], [0.75, 0.4], [0.7, 2.5], [0.75, 4.6]].forEach(([b, l], i) => fleck(c, r, b, l + s.a, 0.13, i % 2 ? "#fff7b8" : "#3bb8b4", i % 2 ? z => stern(c, 0, 0, z * 1.25, 0.2, "#fff3a0") : null));
    c.translate(0, -r * 0.2); const [lx, ly] = blick(s), k = stoss(s); c.translate(lx * r * 0.05, ly * r * 0.04); c.lineCap = "round";
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * r * 0.52, r * 0.1, r * 0.12, r * 0.075, 0, 0, TAU); c.fillStyle = "rgba(255,95,140,.6)"; c.fill(); if (k > 0.08) auge(c, d * r * 0.3, -r * 0.1, r * 0.2, [0, -0.9], r * 0.055); else { c.beginPath(); c.arc(d * r * 0.31, -r * 0.03, r * 0.14, Math.PI * 1.08, Math.PI * 1.92); stroke(c, r * 0.085); } }
    const mund = () => { c.beginPath(); c.arc(0, r * 0.06, r * 0.2, 0, Math.PI); c.closePath(); }; mund(); c.fillStyle = "#8c1d4f"; c.fill(); c.save(); c.clip(); circ(c, 0, r * 0.28, r * 0.12); c.fillStyle = "#ff7a9c"; c.fill(); c.restore(); mund(); c.lineJoin = "round"; stroke(c, r * 0.055);
    c.restore(); circ(c, 0, 0, r); stroke(c, r * 0.1); glanz(c, r);
  },
  over(c, r, s) { ringB(c, r, s, true); },
  // Kleine Bonbonringe bleiben zurück und weiten sich, dazu Staub
  trail(c, pts, r, t) {
    const A0 = c.globalAlpha;
    for (const p of pts) {
      const u = p.age / DAUER; if (u >= 1 || p.k <= 0.01) continue; c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 1.7);
      if (p.id % 5 === 0 && u > 0.06) { const z = r * (0.75 - 0.35 * u); c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.id) * 0.5); for (const [w, col] of [[0.2, INK], [0.12, p.id % 2 ? "#ff5f9a" : "#fff6e0"]]) { c.beginPath(); c.ellipse(0, 0, z, z * 0.36, 0, 0, TAU); c.lineWidth = r * w; c.strokeStyle = col; c.stroke(); } c.restore(); }
      else funke(c, p.x + (hash(p.id) - 0.5) * r * 1.7, p.y + (hash(p.id * 3) - 0.5) * r * 1.7, r * 0.19 * (0.6 + 0.4 * Math.sin(t * 9 + p.id)), p.id % 2 ? "#fff" : "#fff3a0");
    }
    c.globalAlpha = A0;
  },
};

// ---------- C ----------
const KC = 0.5, STREIFEN = ["#ffe27a", "#ff9ec4", "#fff6e0"];
function ringC(c, r, s, vorn) {
  const k = stoss(s), g = 1 + 0.07 * k * Math.cos(s.hit * 26), a = 1.02, b = 1.24 * g, mw = s.t * 1.6 + k * 0.5, R = r * 1.1, neig = s.a - 0.5;
  c.save(); c.rotate(neig); if (!vorn) saum(c, r, a, b, KC);
  STREIFEN.forEach((col, i) => band(c, r, a + (b - a) * i / 3, b, KC, vorn, col)); bogen(c, r, a, KC, vorn, r * 0.05); bogen(c, r, b, KC, vorn, r * 0.05);
  if ((Math.sin(mw) >= 0) === vorn) {
    c.translate(Math.cos(mw) * R, Math.sin(mw) * R * KC * 0.9); c.rotate(-neig); const z = r * 0.2, [lx, ly] = blick(s);
    circ(c, 0, 0, z + r * 0.05); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, z); c.fillStyle = "#ffcf4a"; c.fill(); stroke(c, r * 0.05); circ(c, -z * 0.45, -z * 0.5, z * 0.16); c.fillStyle = "#fff0b0"; c.fill();
    for (const d of [-1, 1]) { circ(c, d * z * 0.38 + lx * z * 0.2, -z * 0.05 + ly * z * 0.2, z * 0.2); c.fillStyle = INK; c.fill(); circ(c, d * z * 0.38 + lx * z * 0.2 - z * 0.06, -z * 0.12 + ly * z * 0.2, z * 0.08); c.fillStyle = "#fff"; c.fill(); circ(c, d * z * 0.62, z * 0.32, z * 0.14); c.fillStyle = "#ff8a7a"; c.fill(); }
    c.beginPath(); c.arc(0, z * 0.24, z * 0.3, 0.2, Math.PI - 0.2); if (k > 0.1) { c.closePath(); c.fillStyle = "#c4325c"; c.fill(); } c.lineCap = "round"; stroke(c, z * 0.15);
  }
  c.restore();
}
const C = {
  idee: "Mondkind saust auf dem Ring, alles rollt mit", shade: 0.6,
  under(c, r, s) { ringC(c, r, s, false); },
  draw(c, r, s) {
    c.fillStyle = "#6f86f7"; c.fillRect(-r, -r, 2 * r, 2 * r); c.save(); c.rotate(s.a);
    // drei weiche Wirbelarme
    for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * 0.5, -r * 0.35, r * 0.95, r * 0.1, r * 0.75, r * 0.95); c.lineTo(r * 1.25, r * 0.5); c.bezierCurveTo(r * 1.15, -r * 0.45, r * 0.45, -r * 0.8, 0, 0); c.closePath(); c.fillStyle = ["#ffd9f2", "#b06bf5", "#a8f0ff"][i]; c.fill(); c.restore(); }
    circ(c, 0, 0, r * 0.17); c.fillStyle = "#fff6e0"; c.fill();
    c.restore(); circ(c, 0, 0, r); stroke(c, r * 0.1); glanz(c, r);
  },
  over(c, r, s) { ringC(c, r, s, true); },
  // Bunte Eisperlen lösen sich aus dem Ring
  trail(c, pts, r, t) {
    const A0 = c.globalAlpha;
    for (const p of pts) {
      const u = p.age / DAUER; if (u >= 1 || p.k <= 0.01) continue; c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 1.8);
      const w = p.id * 0.5, x = p.x + Math.sin(w) * r * 0.25, y = p.y + Math.cos(w) * r * 0.75;
      if (p.id % 2 === 0) { const z = r * (0.05 + 0.13 * (1 - u)); circ(c, x, y, z + r * 0.05); c.fillStyle = INK; c.fill(); circ(c, x, y, z); c.fillStyle = STREIFEN[p.id / 2 % 3]; c.fill(); }
      else funke(c, x, y, r * 0.18 * (0.6 + 0.4 * Math.sin(t * 9 + p.id)), "#fff");
    }
    c.globalAlpha = A0;
  },
};
export const varianten = [A, B, C];
