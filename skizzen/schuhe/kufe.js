import { INK, TAU, circ } from "/js/ui/render/paint.js";

// ---------- Hilfen ----------
const ink = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fi = (c, form, fill, w) => { form(c); c.fillStyle = fill; c.fill(); if (w) ink(c, w); };
const clip = (c, form, fn) => { c.save(); form(c); c.clip(); fn(); c.restore(); };
const vg = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f)); return g; };
const linie = (c, col, w, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); ink(c, w, col); };
const hash = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// Auftritt mit Überschwung, Abgang ab 0.3 s, Ende bei 0.5 s
const pop = a => { if (a >= 0.5) return 0; const u = Math.min(1, a / 0.14) - 1; return Math.max(0, (1 + 2.7 * u * u * u + 1.7 * u * u) * (a > 0.3 ? (0.5 - a) / 0.2 : 1)); };
// Wolkiger Flauschrand um eine Ellipse, Buckelhöhe h
const flausch = (x, y, rx, ry, n, h, ph = 0) => c => {
  c.beginPath(); c.moveTo(x + Math.cos(ph) * rx, y + Math.sin(ph) * ry);
  for (let i = 0; i < n; i++) {
    const a = ph + i / n * TAU, b = ph + (i + 1) / n * TAU, ax = x + Math.cos(a) * rx, ay = y + Math.sin(a) * ry, bx = x + Math.cos(b) * rx, by = y + Math.sin(b) * ry;
    const l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l * h * 1.5, ny = (ax - bx) / l * h * 1.5;
    c.bezierCurveTo(ax + nx, ay + ny, bx + nx, by + ny, bx, by);
  }
  c.closePath();
};
const plusch = (c, form, fill, w) => { form(c); ink(c, w * 1.55); c.fillStyle = fill; c.fill(); }; // Kontur nur aussen
const funkel = (c, x, y, R) => { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8, q = k % 2 ? R * 0.28 : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = "#fff"; c.fill(); };
// Schneeflocke: sechs Arme mit Gabel
function flocke(c, x, y, R, rot, w, col, saum) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = c.lineJoin = "round"; c.beginPath();
  for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.moveTo(0, 0); c.lineTo(0, -R); c.moveTo(-R * 0.34, -R * 0.92); c.lineTo(0, -R * 0.56); c.lineTo(R * 0.34, -R * 0.92); }
  if (saum) ink(c, w * 2.3, saum); ink(c, w, col); c.restore();
}

// ---------- Formen ----------
// Hoher Schaft, schmale Fessel, runde Kappe
const STIEFEL = c => { c.beginPath(); c.moveTo(-0.86, 0.26); c.bezierCurveTo(-1.02, -0.12, -0.7, -0.36, -0.74, -1.2); c.lineTo(0.2, -1.2); c.bezierCurveTo(0.12, -0.7, 0.24, -0.42, 0.72, -0.34); c.bezierCurveTo(1.3, -0.26, 1.62, -0.14, 1.6, 0.26); c.closePath(); };
const SOHLE = c => { c.beginPath(); c.roundRect(-0.96, 0.18, 2.66, 0.17, 0.08); };
// Klinge aus einem Stück: kurze, kräftige Stützen, vorn runde Schnecke
const KLINGE = c => { c.beginPath(); c.moveTo(-0.8, 0.26); c.lineTo(1.2, 0.26); c.quadraticCurveTo(1.22, 0.52, 1.44, 0.54); c.bezierCurveTo(1.7, 0.54, 1.84, 0.4, 1.82, 0.2); c.arc(1.94, -0.03, 0.27, 2.2, TAU + 0.3); c.bezierCurveTo(2.2, 0.56, 1.9, 0.88, 1.4, 0.88); c.lineTo(-0.98, 0.88); c.quadraticCurveTo(-1.26, 0.86, -1.24, 0.6); c.lineTo(-0.9, 0.56); c.closePath(); };
const LUECKE = c => { c.beginPath(); c.roundRect(-0.14, 0.3, 0.7, 0.25, 0.11); };
const PELZ = flausch(-0.27, -1.27, 0.56, 0.17, 9, 0.12, 0.2);
// Bommel an der Kordel, eigener weißer Rand, weil sie schwingt
const BOMMEL = [[-0.66, -1.12, 0.62, 0.14, 1.0, 0.9, "#3f95f5", "#b5dcff"], [-0.66, -1.12, 1.12, 0.25, 0.36, 0, "#ff4668", "#ffb3c0"]];
function bommel(c, [x, y, len, R, neigung, ph, farbe, hell], t, lw, rand) {
  const a = -neigung + 0.2 * Math.sin(t * 5.2 - ph), bx = x + Math.sin(a) * len, by = y + Math.cos(a) * len, ball = flausch(bx, by, R * 0.88, R * 0.88, 8, R * 0.24, a);
  if (rand) { linie(c, "#fff", lw * 2.8, x, y, bx, by); ball(c); return ink(c, lw * 3, "#fff"); }
  linie(c, INK, lw * 1.35, x, y, bx, by); linie(c, "#ffd23f", lw * 0.62, x, y, bx, by);
  plusch(c, ball, farbe, lw * 0.85);
  c.fillStyle = hell; c.beginPath(); c.ellipse(bx - R * 0.3, by - R * 0.36, R * 0.34, R * 0.22, -0.6, 0, TAU); c.fill();
}
// Schnürung an der Vorderkante: Öse innen, Senkel zur Kante
const SENKEL = [[-0.06, -0.66, 0.2, -0.72], [0.02, -0.36, 0.32, -0.5], [0.3, -0.13, 0.54, -0.37], [0.64, -0.03, 0.8, -0.32]];
function schleife(c, x, y, w, lw) {
  c.save(); c.translate(x, y); c.rotate(w);
  for (const m of [-1, 1]) linie(c, INK, 0.2, 0, 0, m * 0.12, 0.28), linie(c, "#ff4668", 0.09, 0, 0, m * 0.12, 0.28);
  for (const m of [-1, 1]) fi(c, c => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(m * 0.16, -0.26, m * 0.4, -0.2, m * 0.36, 0); c.bezierCurveTo(m * 0.36, 0.18, m * 0.16, 0.14, 0, 0); c.closePath(); }, "#ff4668", lw * 0.65);
  circ(c, 0, 0, 0.09); c.fillStyle = "#ff8a9e"; c.fill(); ink(c, lw * 0.55); c.restore();
}

const A = {
  idee: "Eiskunstlauf-Stiefel mit runder Kufenschnecke, zwei Bommeln schwingen",
  outline: s => [KLINGE, SOHLE, STIEFEL, PELZ].map(f => () => f(s.c)),
  draw(s, t = 1.2, lw) {
    const c = s.c, x = -1.9 + (t % 1.8) / 1.8 * 5.6, wipp = 0.1 * Math.sin(t * 5.2); // Lichtstreif wandert über die Klinge
    BOMMEL.forEach(b => bommel(c, b, t, lw, true));
    fi(c, KLINGE, vg(c, 0.2, 0.88, "#7fb6ea", "#c9ecff", "#8fd6ff"), lw * 0.8);
    clip(c, KLINGE, () => { linie(c, "#fff", 0.09, -1.1, 0.68, 1.4, 0.68); linie(c, "#fff", 0.42, x, 1.1, x + 0.45, -0.3); });
    KLINGE(c); ink(c, lw * 0.8); LUECKE(c); c.fillStyle = INK; c.fill();
    c.beginPath(); c.arc(1.93, -0.02, 0.1, 0.2, 4.6); ink(c, lw * 0.5); // Windung der Schnecke
    fi(c, STIEFEL, vg(c, -1.1, 0.2, "#ffffff", "#eaf6ff", "#a9d9ff"), lw);
    clip(c, STIEFEL, () => {
      c.fillStyle = "#2f7fe8"; circ(c, -0.98, 0.3, 0.46); c.fill(); // Fersenkappe
      c.beginPath(); c.ellipse(1.62, 0.3, 0.52, 0.5, 0, 0, TAU); c.fill(); // Spitze
    });
    STIEFEL(c); ink(c, lw);
    for (const p of SENKEL) linie(c, "#ff4668", 0.1, ...p);
    for (const [ox, oy] of SENKEL) { circ(c, ox, oy, 0.055); c.fillStyle = INK; c.fill(); }
    flocke(c, -0.4, -0.22, 0.25, 0.12 * Math.sin(t * 1.5), 0.075, "#2f7fe8");
    fi(c, SOHLE, "#2f7fe8", lw * 0.7);
    BOMMEL.forEach(b => bommel(c, b, t, lw));
    plusch(c, PELZ, vg(c, -1.48, -1.05, "#ffffff", "#a9d6ff"), lw);
    schleife(c, 0.2, -0.86, 0.12 + wipp, lw);
    const g = Math.max(0, 1 - Math.abs(x - 1.5) / 1.1); if (g) funkel(c, 2.1, -0.14, 0.3 * g);
  },
  spur(c, pts, r, t) {
    // Eisrille, nach hinten schmaler
    c.lineCap = "round";
    for (const [w, col, dy] of [[0.62, "#2f86dd", 0.1], [0.4, "#e2f6ff", 0.1], [0.12, "#59b8f5", 0.06]]) for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], f = 1 - q.age / 0.5; if (f <= 0) break;
      if (Math.abs(p.x - q.x) < r * 2) linie(c, col, r * w * f * q.k + 0.01, p.x, p.y - r * dy, q.x, q.y - r * dy);
    }
    for (const p of pts) if (p.id % 5 === 0) {
      const h = hash(p.id), s = pop(p.age); if (!s) continue;
      c.globalAlpha = p.k; flocke(c, p.x - p.dir * r * p.age * 0.8, p.y - r * (0.3 + (0.5 + h * 0.75) * Math.sin(Math.min(1, p.age / 0.4) * 1.9)), r * (0.32 + h * 0.16) * s, h * 6 + t * 2, r * 0.09, "#fff", "#1f6fd0");
    }
    c.globalAlpha = 1;
  },
};

export const varianten = [A];
