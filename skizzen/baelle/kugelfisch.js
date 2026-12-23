// Kugelfisch: drei Entwürfe. A von vorn mit Stachelkranz, B Seitenansicht mit Schwanz, C hält die Luft an (Stacheln erst beim Treffer)
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const DAUER = 0.45, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const stoss = s => (s.hit < 0.5 ? Math.min(1, 0.35 + s.hit / 0.06) * (1 - s.hit / 0.5) ** 1.5 : 0);
const glanz = (c, r) => { c.save(); c.translate(-r * 0.5, -r * 0.64); c.rotate(-0.65); c.beginPath(); c.ellipse(0, 0, r * 0.2, r * 0.085, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.9)"; c.fill(); c.restore(); };
function blick(s) { const v = Math.hypot(s.vx, s.vy), m = Math.min(1, v / 350); return v > 60 ? [s.vx / v * m, s.vy / v * m] : [Math.sin(s.t * 1.1) * 0.6, Math.sin(s.t * 0.7) * 0.3]; }
// Kulleraug: q = Pupillengröße
function auge(c, x, y, z, [lx, ly], lw, q = 0.58) {
  circ(c, x, y, z); c.fillStyle = "#fff"; c.fill(); stroke(c, lw); const f = 0.9 - q, px = x + lx * z * f, py = y + ly * z * f;
  circ(c, px, py, z * q); c.fillStyle = INK; c.fill(); circ(c, px - z * q * 0.32, py - z * q * 0.38, z * q * 0.36); c.fillStyle = "#fff"; c.fill(); circ(c, px + z * q * 0.35, py + z * q * 0.35, z * q * 0.16); c.fill();
}
// Kreis (R) mit n Stacheln bis H, ein geschlossener Umriss
function stachelkreis(c, R, H, n, rot, w = 0.32) {
  const d = TAU / n; for (let i = 0; i < n; i++) { const m = rot + i * d, a = m - d * w, b = m + d * w, P = (q, z) => [Math.cos(q) * z, Math.sin(q) * z]; if (i) c.arc(0, 0, R, a - d * (1 - 2 * w), a); else c.moveTo(...P(a, R)); c.quadraticCurveTo(...P(m - d * 0.09, R + (H - R) * 0.4), ...P(m, H)); c.quadraticCurveTo(...P(m + d * 0.09, R + (H - R) * 0.4), ...P(b, R)); }
  c.closePath();
}
const kontur = (c, r, pfad) => { c.beginPath(); pfad(); c.lineJoin = "round"; stroke(c, r * 0.11); };
// Fächerflosse, Wurzel im Ursprung, zeigt nach +x
function flosse(c, r, z, col, hell) {
  const p = () => { c.beginPath(); c.moveTo(0, -z * 0.22); c.quadraticCurveTo(z * 0.5, -z * 0.75, z * 0.9, -z * 0.55); c.quadraticCurveTo(z * 0.82, -z * 0.28, z, 0); c.quadraticCurveTo(z * 0.82, z * 0.28, z * 0.9, z * 0.55); c.quadraticCurveTo(z * 0.5, z * 0.75, 0, z * 0.22); c.closePath(); };
  c.lineJoin = c.lineCap = "round"; p(); c.lineWidth = r * 0.17; c.strokeStyle = "#fff"; c.stroke(); p(); c.fillStyle = col; c.fill(); stroke(c, r * 0.06);
  c.beginPath(); for (const d of [-0.28, 0, 0.28]) { c.moveTo(z * 0.35, d * z * 0.6); c.lineTo(z * 0.72, d * z * 1.1); } c.lineWidth = r * 0.045; c.strokeStyle = hell; c.stroke();
}
function blase(c, x, y, z, lw) { circ(c, x, y, z); c.fillStyle = "rgba(190,238,255,.6)"; c.fill(); c.lineWidth = lw * 2; c.strokeStyle = "rgba(10,18,48,.75)"; c.stroke(); c.lineWidth = lw; c.strokeStyle = "#e9fbff"; c.stroke(); circ(c, x - z * 0.32, y - z * 0.35, z * 0.26); c.fillStyle = "#fff"; c.fill(); }
// Blasen steigen auf; form(p,u) gibt [dx, dy, Größe] in r
function blasen(c, pts, r, jede, form) {
  const A0 = c.globalAlpha; for (const p of pts) { const u = p.age / DAUER; if (p.id % jede || u >= 1 || p.k <= 0.01) continue; const [x, y, z] = form(p, u); c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 2.2); blase(c, p.x + x * r, p.y + y * r, z * r, r * 0.05); }
  c.globalAlpha = A0;
}
function spritzer(c, r, s, w0, n) { if (s.hit >= 0.48) return; const u = s.hit / 0.48, A0 = c.globalAlpha; c.globalAlpha = A0 * Math.min(1, (1 - u) * 2.5); for (let i = 0; i < n; i++) { const w = w0 + (i - (n - 1) / 2) * 0.42 + (hash(i * 9) - 0.5) * 0.2, d = r * (1.02 + (0.28 + 0.2 * hash(i * 7 + 2)) * (1 - (1 - u) ** 2)); blase(c, Math.cos(w) * d, Math.sin(w) * d - u * u * r * 0.1, r * (0.07 + 0.08 * hash(i * 3 + 1)), r * 0.035); } c.globalAlpha = A0; }

// ---------- A ----------
const pA = (c, r, s) => { const k = stoss(s); stachelkreis(c, r * (1 + 0.06 * k), r * (1.2 + 0.08 * k), 14, s.a); };
const A = {
  idee: "Von vorn: Stachelkranz rollt, Gesicht bleibt", shade: 0.55, path: pA,
  under(c, r, s) { spritzer(c, r, s, -TAU / 4, 6); },
  draw(c, r, s) {
    const k = stoss(s), g = 1 + 0.06 * k, l = blick(s); c.fillStyle = "#f08a1d"; c.fillRect(-r * 1.5, -r * 1.5, 3 * r, 3 * r);
    circ(c, 0, 0, r * 0.97 * g); c.fillStyle = "#ffc72e"; c.fill();
    c.save(); c.rotate(s.a); for (let i = 0; i < 7; i++) { const w = i * TAU / 7; c.beginPath(); c.ellipse(Math.cos(w) * r * 0.76, Math.sin(w) * r * 0.76, r * (i % 2 ? 0.1 : 0.15), r * (i % 2 ? 0.12 : 0.17), w, 0, TAU); c.fillStyle = "#c9670f"; c.fill(); } c.restore();
    c.save(); circ(c, 0, 0, r * 0.94 * g); c.clip(); c.beginPath(); c.ellipse(0, r * 0.68, r * 0.86, r * 0.72, 0, 0, TAU); c.fillStyle = "#fff4d2"; c.fill(); c.restore();
    kontur(c, r, () => pA(c, r, s)); glanz(c, r);
    c.save(); c.translate(l[0] * r * 0.06, l[1] * r * 0.05);
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * r * 0.6, r * 0.28, r * 0.14, r * 0.09, 0, 0, TAU); c.fillStyle = "rgba(255,110,90,.65)"; c.fill(); auge(c, d * r * (0.36 + 0.02 * k), -r * 0.14, r * (0.29 + 0.07 * k), l, r * 0.065, 0.6 - 0.22 * k); }
    // Kussmund, wird beim Treffer zum O
    c.beginPath(); c.ellipse(0, r * 0.36, r * (0.17 + 0.03 * k), r * (0.12 + 0.08 * k), 0, 0, TAU); c.fillStyle = "#ff7a6b"; c.fill(); stroke(c, r * 0.055); c.beginPath(); c.ellipse(0, r * 0.36, r * 0.075, r * (0.03 + 0.08 * k), 0, 0, TAU); c.fillStyle = INK; c.fill(); c.restore();
  },
  over(c, r, s) {
    const k = stoss(s); for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.translate(r * 0.86, r * 0.22); c.rotate(Math.sin(s.t * 9) * 0.22 + 0.1 - k * 0.7); flosse(c, r, r * 0.42, "#ff8a2a", "#ffe09a"); c.restore(); }
  },
  trail(c, pts, r) { blasen(c, pts, r, 2, (p, u) => [(hash(p.id) - 0.5) * 1.3 + Math.sin(u * 7 + p.id) * 0.12, (hash(p.id * 3) - 0.5) * 1.1 - u * 0.9, 0.12 + 0.2 * hash(p.id * 5) * (0.5 + u)]); },
};

// ---------- B ----------
const pB = (c, r, s) => { const k = stoss(s); c.save(); c.rotate(s.a); stachelkreis(c, r * (1 + 0.05 * k), r * (1.11 + 0.15 * k), 18, 0.17, 0.26); c.restore(); };
const B = {
  idee: "Von der Seite: purzelt mit Schwanz und Kussmund", shade: 0.55, path: pB,
  under(c, r, s) { spritzer(c, r, s, s.a - 0.2, 4); },
  draw(c, r, s) {
    const k = stoss(s), g = 1 + 0.05 * k; c.fillStyle = "#0b7f96"; c.fillRect(-r * 1.5, -r * 1.5, 3 * r, 3 * r); circ(c, 0, 0, r * 0.98 * g); c.fillStyle = "#1fc4cf"; c.fill();
    c.save(); c.rotate(s.a);
    c.save(); circ(c, 0, 0, r * 0.95 * g); c.clip(); c.beginPath(); c.moveTo(-r * 1.2, r * 0.3); c.quadraticCurveTo(-r * 0.2, r * 0.62, r * 0.5, r * 0.32); c.quadraticCurveTo(r * 0.8, r * 0.2, r * 1.2, r * 0.34); c.lineTo(r * 1.2, r * 1.2); c.lineTo(-r * 1.2, r * 1.2); c.closePath(); c.fillStyle = "#eafcf4"; c.fill();
    [[-0.6, -0.5, 0.15], [-0.18, -0.72, 0.12], [-0.72, -0.08, 0.1], [-0.25, -0.32, 0.1], [0.28, -0.8, 0.09]].forEach(([x, y, z]) => { circ(c, x * r, y * r, z * r); c.fillStyle = "#0b7f96"; c.fill(); }); c.restore();
    c.restore(); kontur(c, r, () => pB(c, r, s)); glanz(c, r);
    c.save(); c.rotate(s.a);
    c.beginPath(); c.ellipse(r * 0.52, r * 0.3, r * 0.15, r * 0.1, 0, 0, TAU); c.fillStyle = "rgba(255,120,130,.7)"; c.fill();
    c.save(); c.translate(r * 0.4, -r * 0.2); c.rotate(-s.a); auge(c, 0, 0, r * (0.32 + 0.08 * k), blick(s), r * 0.07, 0.6 - 0.2 * k); c.restore();
    c.translate(-r * 0.08, r * 0.24); c.rotate(Math.PI - 0.5 + Math.sin(s.t * 9) * 0.3 + k * 0.7); flosse(c, r, r * 0.44, "#ff9f1c", "#fff0b8"); c.restore();
  },
  // Schwanz und Lippen liegen über dem Rand
  over(c, r, s) {
    c.save(); c.rotate(s.a); c.translate(-r * 0.78, -r * 0.02); c.rotate(Math.PI + Math.sin(s.t * 12) * 0.2); flosse(c, r, r * 0.52, "#ff9f1c", "#fff0b8"); c.restore();
    const k = stoss(s); c.save(); c.rotate(s.a); c.translate(r * 1.0, r * 0.1); for (const [f, lw] of [["#fff", 0.2], ["#ff7f8a", 0.06]]) for (const d of [-1, 1]) { c.beginPath(); c.ellipse(0, d * r * (0.085 + 0.05 * k), r * 0.15, r * 0.1, d * 0.25, 0, TAU); if (lw > 0.1) { c.lineWidth = r * lw; c.strokeStyle = f; c.stroke(); } else { c.fillStyle = f; c.fill(); stroke(c, r * lw); } } c.restore();
  },
  // Blasenkette in Schlangenlinie, wird nach hinten kleiner
  trail(c, pts, r) { blasen(c, pts, r, 2, (p, u) => [0, Math.sin(p.id * 0.55) * 0.6 - u * 0.35, 0.3 * (1 - u) + 0.07]); },
};

// ---------- C ----------
const pC = (c, r, s) => { const k = stoss(s), h = Math.max(0, k - 0.12) / 0.88; stachelkreis(c, r * (1 + 0.05 * k), r * (1.004 + 0.05 * k + 0.23 * h), 12, s.a, 0.24); };
const C = {
  idee: "Hält die Luft an, beim Treffer springen Stacheln raus", shade: 0.5, path: pC,
  // Kamm bleibt oben, richtet sich beim Treffer auf
  under(c, r, s) { spritzer(c, r, s, -TAU / 4, 7); },
  over(c, r, s) { c.save(); c.translate(0, -r * 0.8); c.rotate(-TAU / 4 + Math.sin(s.t * 6) * 0.08); c.scale(1, 1.2); flosse(c, r, r * (0.46 + 0.05 * stoss(s)), "#ffb52e", "#fff0b8"); c.restore(); },
  draw(c, r, s) {
    const k = stoss(s), g = 1 + 0.05 * k, l = blick(s); c.fillStyle = "#fff"; c.fillRect(-r * 1.5, -r * 1.5, 3 * r, 3 * r); circ(c, 0, 0, r * g); c.fillStyle = "#ff6f91"; c.fill();
    c.save(); c.rotate(s.a); circ(c, 0, 0, r * g); c.clip(); for (let i = 0; i < 6; i++) { const w = i * TAU / 6, d = TAU / 24; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(w - d) * r * 1.2, Math.sin(w - d) * r * 1.2); c.lineTo(Math.cos(w + d) * r * 1.2, Math.sin(w + d) * r * 1.2); c.closePath(); c.fillStyle = "#7c3fd1"; c.fill(); }
    // angelegte Stacheln
    for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12); c.beginPath(); c.moveTo(r * 0.8, -r * 0.08); c.lineTo(r * 0.94, 0); c.lineTo(r * 0.8, r * 0.08); c.lineCap = c.lineJoin = "round"; c.lineWidth = r * 0.06; c.strokeStyle = i % 2 ? "#b8325c" : "#c9a2ff"; c.stroke(); c.restore(); } c.restore();
    // helles Gesicht mit zwei dicken Backen
    const p = 1 + 0.03 * Math.sin(s.t * 6) + 0.1 * k; c.beginPath(); c.ellipse(0, -r * 0.12, r * 0.68, r * 0.55, 0, 0, TAU); c.moveTo(r * 0.1, 0); c.arc(-r * 0.36, r * 0.24, r * 0.4 * p, 0, TAU); c.moveTo(r * 0.76, r * 0.24); c.arc(r * 0.36, r * 0.24, r * 0.4 * p, 0, TAU); c.fillStyle = "#ffe3dc"; c.fill();
    for (const d of [-1, 1]) { circ(c, d * r * 0.46, r * 0.26, r * 0.17); c.fillStyle = "#ff9db0"; c.fill(); }
    kontur(c, r, () => pC(c, r, s)); glanz(c, r);
    for (const d of [-1, 1]) {
      auge(c, d * r * 0.28, -r * 0.24, r * (0.24 + 0.08 * k), k > 0.05 ? [0, 0] : [l[0] * 0.6 - d * 0.35, l[1] * 0.6 + 0.2], r * 0.065, 0.62 - 0.25 * k);
      c.beginPath(); c.moveTo(d * r * 0.5, -r * (0.57 + 0.06 * k)); c.lineTo(d * r * 0.2, -r * (0.5 + 0.17 * k)); c.lineCap = "round"; stroke(c, r * 0.08);
    }
    // Flossen vor dem Mund; beim Treffer auf, Mund wird O
    if (k > 0.05) { c.beginPath(); c.ellipse(0, r * 0.32, r * 0.13 * (0.5 + k * 0.6), r * 0.17 * (0.5 + k * 0.6), 0, 0, TAU); c.fillStyle = "#8c1d4f"; c.fill(); stroke(c, r * 0.06); }
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.translate(r * (0.5 + 0.2 * k), r * 0.56); c.rotate(Math.PI + 0.45 + k * 1.3 + Math.sin(s.t * 6) * 0.06); flosse(c, r * 0.8, r * 0.46, "#7c3fd1", "#c9a2ff"); c.restore(); }
  },
  // Wenige große Blasen, die am Ende platzen
  trail(c, pts, r) {
    const A0 = c.globalAlpha; for (const p of pts) { const u = p.age / DAUER; if (p.id % 4 || u >= 1 || p.k <= 0.01) continue; const x = p.x + (hash(p.id) - 0.5) * r * 0.9, y = p.y + (hash(p.id * 3) - 0.5) * r * 0.9 - u * r * 0.7, z = r * (0.2 + 0.22 * Math.min(1, u * 1.6)); c.globalAlpha = A0 * p.k;
      if (u < 0.72) blase(c, x, y, z, r * 0.05); else { const v = (u - 0.72) / 0.28; c.globalAlpha = A0 * p.k * (1 - v); c.lineCap = "round"; for (const [w, col] of [[0.13, INK], [0.065, "#e9fbff"]]) { c.beginPath(); for (let i = 0; i < 7; i++) { const q = i * TAU / 7; c.moveTo(x + Math.cos(q) * z * (0.85 + v * 0.3), y + Math.sin(q) * z * (0.85 + v * 0.3)); c.lineTo(x + Math.cos(q) * z * (1.15 + v * 0.4), y + Math.sin(q) * z * (1.15 + v * 0.4)); } c.lineWidth = r * w; c.strokeStyle = col; c.stroke(); } } }
    c.globalAlpha = A0;
  },
};
export const varianten = [A, B, C];
