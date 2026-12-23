import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

// ---------- Hilfen ----------
/** Pfad: Startpunkt, dann je [x,y] Linie, [cx,cy,x,y] Bogen, [a,b,c,d,x,y] Bezier; geschlossen */
const weg = (c, x, y, ...seg) => { c.beginPath(); c.moveTo(x, y); for (const s of seg) s.length === 2 ? c.lineTo(...s) : s.length === 4 ? c.quadraticCurveTo(...s) : c.bezierCurveTo(...s); c.closePath(); };
const fi = (c, build, fill, w) => { build(c); c.fillStyle = fill; c.fill(); if (w) stroke(c, w); };
/** Fläche mit Innenzeichnung, Kontur zuletzt */
const teil = (c, build, fill, lw, innen) => { fi(c, build, fill); c.save(); c.clip(); innen(); c.restore(); build(c); stroke(c, lw); };
const vg = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const bogen = (c, col, w, x0, y0, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const rand = (c, build, lw) => { build(c); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; c.stroke(); };   // weißer Rand für Bewegtes
const zufall = (id, n) => { const v = Math.sin(id * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };   // fest je Fußpunkt
const stern = (c, x, y, R, n = 5, inn = 0.48, rot = 0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / n, q = i % 2 ? R * inn : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
/** Jeden n-ten Fußpunkt zeichnen: fn(alter 0..1, groesse 0..1, punkt), Ende nach 0.5 s */
const jeder = (c, pts, n, off, fn) => { for (const p of pts) { if (p.id % n !== off || p.age > 0.5) continue; const g = Math.min(1, (p.age + 0.02) / 0.06, (0.5 - p.age) / 0.14) * Math.min(1, p.k); if (g < 0.05) continue; c.save(); c.translate(p.x, p.y); c.lineJoin = c.lineCap = "round"; fn(p.age / 0.5, g, p); c.restore(); } };

// ---------- Formen ----------
const STIEFEL = c => weg(c, -0.8, -0.9, [0.34, -0.9], [0.24, -0.3, 0.5, -0.18], [0.8, -0.1, 1.04, -0.2], [1.94, -0.44, 2.0, 0.28], [2.0, 0.6], [-0.26, 0.6], [-0.3, 0.78], [-0.98, 0.78], [-1.0, 0.3, -0.84, 0.02], [-0.72, -0.4, -0.8, -0.9]);
const STULPE = c => weg(c, -1.14, -1.38, [-0.3, -1.26, 0.66, -1.42], [0.72, -0.9, 0.44, -0.6], [-0.26, -0.46, -0.9, -0.58], [-1.14, -0.9, -1.14, -1.38]);
// Papagei sitzt auf der Kappe, Füße bei 0/0
const VOGEL = c => weg(c, -0.3, 0.06, [-0.42, -0.4, -0.3, -0.7], [-0.18, -1.02, 0.1, -1], [0.42, -0.96, 0.38, -0.6], [0.42, -0.2, 0.24, 0.06]);
const SCHNABEL = c => weg(c, 0.26, -0.86, [0.82, -0.86, 0.68, -0.36], [0.52, -0.52, 0.26, -0.5]);
const FLUEGEL = c => weg(c, 0.14, -0.1, [-0.04, -0.24, -0.24, -0.04], [-0.5, 0.16, -0.4, 0.38], [0.1, 0.4, 0.14, -0.1]);
/** Welle: läuft unter dem Stiefel nach hinten durch und bricht vorn mit Schaumkrone */
const WELLE = (c, t) => { c.beginPath(); c.moveTo(-1.0, 0.92); c.quadraticCurveTo(-1.32, 0.92, -1.24, 0.66); for (let i = 0; i <= 18; i++) { const x = -1.16 + i * 0.15; c.lineTo(x, 0.55 - i * 0.004 + Math.sin(x * 4.6 + t * 8) * 0.07); } c.bezierCurveTo(1.84, 0.46, 2.0, 0.3, 1.94, 0.1); c.bezierCurveTo(2.36, 0.08, 2.36, 0.92, 1.94, 0.92); c.closePath(); };
const SCHAUM = (c, t) => [[1.9, 0.12, 0.12], [2.07, 0.05, 0.15], [2.2, 0.22, 0.12]].map(([x, y, R], i) => [x, y + Math.sin(t * 8 + i) * 0.03, R]);

function papagei(c, t, h, lw) {
  c.save(); c.translate(1.3, -0.2 - h * 0.24); c.rotate(Math.sin(t * 3.1) * 0.07 - h * 0.12);
  [VOGEL, SCHNABEL].forEach(f => rand(c, f, lw));
  teil(c, VOGEL, "#35cf57", lw * 0.85, () => { c.fillStyle = "#b8f26a"; circ(c, 0.36, 0, 0.32); c.fill(); });
  fi(c, SCHNABEL, "#ffb51f", lw * 0.7);
  fi(c, () => circ(c, 0.07, -0.67, 0.19), "#fff", lw * 0.35);
  if (t % 1.9 > 1.78) bogen(c, INK, 0.07, -0.07, -0.66, 0.07, -0.59, 0.21, -0.66); else { c.fillStyle = INK; circ(c, 0.12, -0.66, 0.12); c.fill(); c.fillStyle = "#fff"; circ(c, 0.07, -0.71, 0.05); c.fill(); }
  c.translate(-0.1, -0.34); c.rotate(h * (1.9 + Math.sin(t * 22) * 0.7)); fi(c, FLUEGEL, "#149a48", lw * 0.6);
  c.restore();
}
// Freundlicher Totenkopf: Schädel und Kiefer in einem, zwei Augen
function schaedel(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = "#fff";
  circ(c, 0, -0.06, 0.26); c.fill(); c.beginPath(); c.roundRect(-0.15, 0.06, 0.3, 0.22, 0.07); c.fill();
  c.fillStyle = INK; [-0.1, 0.11].forEach(q => { circ(c, q, -0.03, 0.08); c.fill(); });
  c.restore();
}
function schnalle(c, x, y, w, h, lw, t) {
  c.save(); c.translate(x, y); c.rotate(-0.06);
  const kasten = (q, rad) => { c.beginPath(); c.roundRect(q - w / 2, q - h / 2, w - q * 2, h - q * 2, rad); };
  fi(c, () => kasten(0, 0.13), vg(c, -h / 2, h / 2, "#fff0a0", "#ffc21f"), lw * 0.8); fi(c, () => kasten(0.17, 0.04), "#5a2c18", lw * 0.5);
  const q = ((t * 0.45) % 1) * 5; if (q < 1) { c.fillStyle = "#fff"; stern(c, w / 2 - 0.1, 0.1 - h / 2, 0.26 * Math.sin(q * Math.PI), 4, 0.3); c.fill(); }
  c.restore();
}
// Münze, u = Drehung um die Hochachse
function muenze(c, y, R, u) {
  const w = Math.max(0.28, Math.abs(Math.cos(u))), oval = (x, yy, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, yy, a, b, 0, 0, TAU); c.fill(); };
  c.save(); c.translate(0, y); oval(0, 0, R * w + 1.6, R + 1.6, INK); oval(0, 0, R * w, R, "#e69a00"); oval(-R * 0.08, -R * 0.08, R * w * 0.82, R * 0.82, "#ffe066");
  if (w > 0.5) { c.save(); c.scale(w, 1); c.fillStyle = "#d98a00"; stern(c, 0, 0, R * 0.52); c.fill(); c.restore(); }
  oval(-R * w * 0.45, -R * 0.45, R * 0.18 * w + 0.3, R * 0.2, "#fff"); c.restore();
}

const PIRAT = {
  idee: "Piratenstiefel mit Totenkopf-Stulpe reitet die Welle, ein Papagei schlägt auf der Kappe mit den Flügeln",
  outline: s => [STULPE, STIEFEL, c => WELLE(c, 0)].map(f => () => f(s.c)),
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.4, q = t % 1.5, h = q > 0.6 && q < 1.4 ? Math.sin((q - 0.6) / 0.8 * Math.PI) : 0;   // Flügelschlag
    papagei(c, t, h, lw);
    teil(c, STIEFEL, vg(c, -0.8, 0.5, "#dd8a42", "#9c4b20"), lw, () => {
      fi(c, () => weg(c, -1.2, 0.4, [2.2, 0.4], [2.2, 0.96], [-1.2, 0.96]), "#4a2314", lw * 0.5);   // Sohle mit Absatz
      bogen(c, "#5a2c18", 0.24, -1.0, -0.12, -0.2, 0.06, 0.6, -0.16);   // Riemen
      bogen(c, "rgba(255,240,210,.85)", 0.11, 1.5, -0.14, 1.72, -0.06, 1.8, 0.12);
    });
    teil(c, STULPE, vg(c, -1.4, -0.6, "#ff5a4e", "#d3242f"), lw, () => { bogen(c, "#ffd76a", 0.13, -1.0, -0.62, -0.2, -0.5, 0.5, -0.66); bogen(c, "rgba(255,255,255,.7)", 0.08, -0.96, -1.2, -0.96, -1.04, -0.92, -0.94); });
    schaedel(c, -0.22, -0.98, Math.sin(t * 3) * 0.1);
    schnalle(c, 0.02, -0.03, 0.6, 0.54, lw, t);
    rand(c, () => WELLE(c, t), lw);
    teil(c, () => WELLE(c, t), vg(c, 0.2, 0.9, "#4cc9ff", "#2a94ee"), lw, () => { for (let i = 0; i < 3; i++) { const x = 2.1 - (i * 1.3 + t * 1.3) % 3.9; bogen(c, "#d4f6ff", 0.08, x - 0.26, 0.76, x, 0.67, x + 0.26, 0.76); } });
    [[INK, lw * 0.6], ["#fff", 0]].forEach(([f, e]) => { c.fillStyle = f; SCHAUM(c, t).forEach(([x, y, R]) => { circ(c, x, y, R + e); c.fill(); }); });
  },
  // Runde Wellenkämme mit Schaum, daraus hüpfen drehende Münzen
  spur(c, pts, r) {
    jeder(c, pts, 6, 3, (a, g, p) => {
      const h = r * 0.72 * g * (1 - a * 0.35), b = r * 0.8 * g; c.scale(p.dir, 1);
      weg(c, -b, 0, [-b * 0.3, 0, -b * 0.3, -h, b * 0.35, -h], [b * 0.85, -h * 0.95, b * 0.75, -h * 0.45], [b * 0.3, -h * 0.6, b * 0.35, -h * 0.1, b, 0]);
      stroke(c, 3); c.fillStyle = "#4cc9ff"; c.fill(); bogen(c, "#fff", r * 0.17 * g, -b * 0.15, -h * 0.72, b * 0.2, -h * 1.05, b * 0.62, -h * 0.72);
    });
    jeder(c, pts, 6, 0, (a, g, p) => { const z = zufall(p.id, 4), R = r * 0.42 * g, h = a < 0.6 ? Math.sin(a / 0.6 * Math.PI) * (0.8 + z * 0.35) : Math.sin((a - 0.6) / 0.4 * Math.PI) * 0.35; c.translate(-p.dir * a * r * (0.2 + z), 0); muenze(c, -R - h * r, R, a * 9 + z * 6); });
  },
};
export const varianten = [PIRAT];
