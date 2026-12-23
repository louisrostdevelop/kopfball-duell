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
/** Jeden n-ten Fußpunkt zeichnen: fn(alter 0..1, groesse 0..1, punkt), Ende nach 0.5 s */
const jeder = (c, pts, n, off, fn) => { for (const p of pts) { if (p.id % n !== off || p.age > 0.5) continue; const g = Math.min(1, (p.age + 0.02) / 0.06, (0.5 - p.age) / 0.14) * Math.min(1, p.k); if (g < 0.05) continue; c.save(); c.translate(p.x, p.y); c.lineJoin = c.lineCap = "round"; fn(p.age / 0.5, g, p); c.restore(); } };
const BUNT = ["#ffd23f", "#35b8ff", "#3ddc84", "#fff", "#a66bff"];

// ---------- Formen ----------
// Förmchen als Sohle: steile Ferse, runde Spitze
const FORM = c => weg(c, -1.12, 0.16, [2.0, 0.16], [1.98, 0.86, 1.42, 0.86], [-0.86, 0.86], [-1.0, 0.84, -1.12, 0.16]);
// Guss: flacher Rist, pralle Zehenkappe, drei dicke Nasen über den Rand; n = wie weit sie hängen
const GUSS = (c, n = 0) => weg(c, -1.12, 0.16, [-1.22, -0.36, -0.72, -0.38], [0.24, -0.38], [0.5, -0.26, 0.86, -0.4], [2.08, -0.74, 2.1, 0.12], [2.08, 0.3, 1.92, 0.28], [1.8, 0.26, 1.76, 0.2], [1.7, 0.16, 1.62, 0.22], [1.6, 0.56 + n, 1.38, 0.56 + n], [1.16, 0.56 + n, 1.14, 0.22], [0.9, 0.14, 0.6, 0.2], [0.58, 0.44 - n, 0.38, 0.44 - n], [0.18, 0.44 - n, 0.16, 0.22], [-0.1, 0.14, -0.38, 0.2], [-0.4, 0.52 + n, -0.6, 0.52 + n], [-0.8, 0.52 + n, -0.82, 0.22], [-1.0, 0.3, -1.12, 0.16]);
// Sahnewulst: Mitte x, Unterkante y, halbe Breite w, Höhe h
const WULST = (c, x, y, w, h) => weg(c, x - w * 0.8, y, [x - w * 1.2, y - h * 0.1, x - w * 1.1, y - h, x - w * 0.6, y - h * 0.96], [x, y - h * 1.12, x + w * 0.62, y - h * 0.86], [x + w * 1.1, y - h * 0.84, x + w * 1.16, y, x + w * 0.8, y]);
const wackel = t => Math.sin(t * 6) * (0.7 + 0.3 * Math.sin(t * 1.9));
const sahne = u => [[-0.4 + u * 0.04, -0.2, 0.78, 0.52], [-0.42 + u * 0.12, -0.6, 0.54, 0.4]];

function kirsche(c, x, y, R, u, lw) {
  const stiel = (col, w) => bogen(c, col, w, 0, -R * 1.6, R * 0.1, -R * 2.3, R * 0.95, -R * 2.4), frucht = () => circ(c, 0, -R * 0.85, R);
  c.save(); c.translate(x, y); c.rotate(u * 0.34); rand(c, frucht, lw); stiel("#fff", lw * 2.6);
  stiel(INK, lw * 1.6); stiel("#6ddc4e", lw * 0.65); fi(c, frucht, vg(c, -R * 2, 0, "#ff4a5e", "#c80f35"), lw * 0.85);
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R * 0.36, -R * 1.16, R * 0.28, R * 0.18, -0.7, 0, TAU); c.fill(); c.restore();
}

const TORTE = {
  idee: "Törtchen-Schuh: Förmchen als Sohle, tropfender Guss, Sahneschaft mit Kirsche",
  outline: s => [...sahne(0).map(q => c => WULST(c, ...q)), GUSS, FORM].map(f => () => f(s.c)),
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.2, u = wackel(t);
    kirsche(c, -0.42 + u * 0.17, -0.95, 0.27, u, lw);
    sahne(u).forEach(q => { WULST(c, ...q); stroke(c, lw); });   // kräftig aussen, innen dünner
    sahne(u).reverse().forEach(([x, y, w, h]) => teil(c, () => WULST(c, x, y, w, h), "#fff3f8", lw * 0.6, () => {
      fi(c, () => weg(c, x - w * 1.3, y - h * 0.45, [x, y - h * 0.1, x + w * 1.3, y - h * 0.9], [x + w * 1.3, y + 0.1], [x - w * 1.3, y + 0.1]), "#ffb3d3");
    }));
    teil(c, FORM, "#4fe0d2", lw, () => { for (let i = 0; i < 6; i++) { const x = -0.86 + i * 0.52; fi(c, () => weg(c, x, 0, [x + 0.26, 0], [x + 0.2, 0.9], [x + 0.02, 0.9]), "#1fa9a4"); } });
    teil(c, () => GUSS(c, u * 0.05), vg(c, -0.45, 0.45, "#ff86bd", "#f0468f"), lw, () => {
      bogen(c, "rgba(255,255,255,.9)", 0.13, 1.18, -0.28, 1.62, -0.36, 1.8, -0.06);
      [[-0.78, 0.0, 0.6], [-0.26, -0.04, -0.5], [0.3, -0.02, 0.9], [0.84, -0.04, -0.4], [1.4, 0.06, 0.5]].forEach(([x, y, a], i) => { const k = Math.cos(a) * 0.09, m = Math.sin(a) * 0.09; bogen(c, BUNT[i], 0.13, x - k, y - m, x, y, x + k, y + m); });
    });
  },
  // Streusel springen im Bogen auf und bleiben kurz liegen
  spur(c, pts, r) {
    jeder(c, pts, 2, 0, (a, g, p) => {
      const z = zufall(p.id, 1), v = Math.min(1, a * 1.7), l = r * 0.18 * g;
      c.translate(-p.dir * r * v * (0.2 + z * 0.9), -r * 0.14 - Math.sin(v * Math.PI) * r * (0.45 + zufall(p.id, 2) * 0.75)); c.rotate(z * 6 + v * 7 * p.dir);
      [[INK, 3], [["#ff4d8d", ...BUNT][(p.id >> 1) % 6], 0]].forEach(([col, e]) => bogen(c, col, r * 0.22 * g + e, -l, 0, 0, 0, l, 0));
    });
  },
};
export const varianten = [TORTE];
