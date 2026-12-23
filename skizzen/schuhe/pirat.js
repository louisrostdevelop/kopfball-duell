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
const RUMPF = c => weg(c, -0.98, 0.7, [-1.08, 0.1, -0.94, -0.4], [0.3, -0.4], [0.4, -0.12, 0.8, -0.14], [1.1, -0.16, 1.3, -0.26], [2.0, -0.42, 2.04, 0.24], [2.04, 0.7]);
const STULPE = c => weg(c, -1.2, -0.62, [-0.4, -0.5, 0.46, -0.62], [0.46, -0.3, 0.3, -0.1], [-0.36, 0.0, -1.02, -0.1], [-1.18, -0.3, -1.2, -0.62]);
// Segel hängt am Mast und bläht sich nach vorn, w = Wind
const SEGEL = (c, w) => weg(c, -0.98, -1.44, [-0.4, -1.54, 0.12, -1.44], [0.62 + w, -1.02, 0.2 + w * 0.4, -0.62], [-0.3 + w, -0.76, -0.98, -0.64], [-0.66 + w, -1.04, -0.98, -1.44]);
const VOGEL = c => weg(c, -0.34, 0.5, [-0.5, -0.05, -0.38, -0.5], [-0.3, -0.92, 0.06, -0.92], [0.42, -0.9, 0.42, -0.5], [0.52, 0.1, 0.3, 0.5]);
const SCHWEIF = c => weg(c, -0.3, 0.12, [-0.62, 0.2, -0.74, 0.52], [-0.4, 0.6, -0.1, 0.46]);
const FLUEGEL = c => weg(c, 0.14, -0.1, [0.2, 0.34, -0.36, 0.42], [-0.44, 0.0, -0.22, -0.16], [-0.02, -0.26, 0.14, -0.1]);
const SCHNABEL = c => weg(c, 0.3, -0.74, [0.92, -0.74, 0.74, -0.2], [0.58, -0.36, 0.3, -0.36]);
// Wellen-Sohle: läuft hinten aus und rollt vorn als Bugwelle hoch
const WELLE = (c, t) => { c.beginPath(); c.moveTo(-1.3, 0.88); for (let i = 0; i <= 14; i++) { const x = -1.02 + i * 0.18; c.lineTo(x, 0.46 + Math.sin(x * 5.2 + t * 6) * 0.055); } c.bezierCurveTo(1.8, 0.46, 1.94, 0.3, 1.98, 0.06); c.bezierCurveTo(2.36, 0.12, 2.36, 0.66, 1.96, 0.88); c.closePath(); };

function papagei(c, t, lw) {
  const q = t % 2, h = q > 1 && q < 1.6 ? Math.sin((q - 1) / 0.6 * Math.PI) : 0;   // kleiner Hüpfer mit Flügelschlag
  c.save(); c.translate(0.86, -0.5 - h * 0.14); c.rotate(Math.sin(t * 3.1) * 0.06 - h * 0.08);
  [SCHWEIF, VOGEL, SCHNABEL].forEach(f => rand(c, f, lw));
  fi(c, SCHWEIF, "#ff4d4d", lw * 0.7);
  teil(c, VOGEL, "#35cf57", lw * 0.85, () => { c.fillStyle = "#b8f26a"; circ(c, 0.36, 0.12, 0.3); c.fill(); });
  fi(c, SCHNABEL, "#ffb51f", lw * 0.7);
  fi(c, () => circ(c, 0.1, -0.56, 0.2), "#fff", lw * 0.35);
  if (t % 1.9 > 1.78) bogen(c, INK, 0.07, -0.04, -0.55, 0.1, -0.48, 0.24, -0.55); else { c.fillStyle = INK; circ(c, 0.15, -0.55, 0.125); c.fill(); c.fillStyle = "#fff"; circ(c, 0.1, -0.6, 0.05); c.fill(); }
  c.translate(-0.05, -0.12); c.rotate(h * (1 + Math.sin(t * 24) * 0.35)); fi(c, FLUEGEL, "#189a48", lw * 0.6);
  c.restore();
}
// Freundlicher Totenkopf: Schädel und Kiefer in einem, zwei Augen
function schaedel(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(0.05); c.fillStyle = "#fff";
  circ(c, 0, -0.06, 0.27); c.fill(); c.beginPath(); c.roundRect(-0.16, 0.06, 0.32, 0.24, 0.07); c.fill();
  c.fillStyle = INK; [-0.11, 0.12].forEach(a => { circ(c, a, -0.03, 0.082); c.fill(); });
  c.restore();
}
function schnalle(c, x, y, w, h, lw, t) {
  c.save(); c.translate(x, y);
  const kasten = (q, rad) => { c.beginPath(); c.roundRect(q - w / 2, q - h / 2, w - q * 2, h - q * 2, rad); };
  fi(c, () => kasten(0, 0.13), vg(c, -h / 2, h / 2, "#fff0a0", "#ffc21f"), lw * 0.8); fi(c, () => kasten(0.18, 0.04), "#5a2c18", lw * 0.5);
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
  idee: "Stiefel als Piratenschiff: Totenkopf-Segel, Papagei am Bug, Welle als Sohle",
  outline: s => [c => SEGEL(c, 0.03), STULPE, RUMPF, c => WELLE(c, 0)].map(f => () => f(s.c)),
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.4, w = Math.sin(t * 2.6) * 0.1;
    [[INK, 0.28], ["#c77b3f", 0.11]].forEach(([f, b]) => bogen(c, f, b, -0.5, -1.52, -0.5, -1, -0.5, -0.4));
    rand(c, () => SEGEL(c, w), lw);
    teil(c, () => SEGEL(c, w), vg(c, -1.5, -0.6, "#ff5a4e", "#d3242f"), lw * 0.85, () => bogen(c, "rgba(255,255,255,.55)", 0.08, -0.72, -1.34, -0.5, -1.4, -0.3, -1.38));
    schaedel(c, -0.14 + w * 0.7, -1.06);
    papagei(c, t, lw);
    teil(c, RUMPF, vg(c, -0.3, 0.5, "#d98743", "#94491f"), lw, () => {
      bogen(c, "rgba(10,18,48,.3)", 0.07, -1.1, 0.24, 0.4, 0.4, 2.1, 0.2); bogen(c, "rgba(255,240,210,.8)", 0.1, 1.5, -0.12, 1.74, -0.12, 1.84, 0.08);
    });
    teil(c, STULPE, vg(c, -0.6, -0.1, "#ffe9bd", "#e9b873"), lw, () => bogen(c, "#fff", 0.08, -1.0, -0.42, -0.97, -0.32, -0.88, -0.24));
    teil(c, () => WELLE(c, t), vg(c, 0.2, 0.9, "#4cc9ff", "#1f7fe0"), lw, () => {
      bogen(c, "#bdf0ff", 0.09, -0.7, 0.68, 0.6, 0.72, 1.4, 0.66); bogen(c, "#bdf0ff", 0.15, 2.0, 0.1, 2.24, 0.24, 2.16, 0.5 + Math.sin(t * 6) * 0.05);
    });
    schnalle(c, 0.36, 0.13, 0.66, 0.6, lw, t);
  },
  // Kleine Wellen, daraus hüpfen drehende Münzen
  spur(c, pts, r) {
    jeder(c, pts, 3, 1, (a, g, p) => { const h = r * (0.55 + zufall(p.id, 9) * 0.2) * g * (1 - a * 0.5), b = r * 0.36 * g; weg(c, -b * 1.5, 0, [-b * 0.2, 0, p.dir * b * 0.5, -h], [b * 0.5, -h * 0.2, b * 1.5, 0]); stroke(c, 3); c.fillStyle = p.id % 2 ? "#4cc9ff" : "#d9f6ff"; c.fill(); });
    jeder(c, pts, 6, 0, (a, g, p) => { const z = zufall(p.id, 4), R = r * 0.42 * g, h = a < 0.6 ? Math.sin(a / 0.6 * Math.PI) * (0.8 + z * 0.35) : Math.sin((a - 0.6) / 0.4 * Math.PI) * 0.35; c.translate(-p.dir * a * r * (0.2 + z), 0); muenze(c, -R - h * r, R, a * 9 + z * 6); });
  },
};
export const varianten = [PIRAT];
