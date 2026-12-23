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
const BUNT = ["#ffd23f", "#35b8ff", "#3ddc84", "#fff06a", "#a66bff"];

// ---------- Formen ----------
// Förmchen als Sohle: sechs gleiche Falten, unten Wellenrand
const FORM = c => { c.beginPath(); c.moveTo(1.98, 0); c.lineTo(-1.1, 0); c.lineTo(-0.94, 0.78); for (let i = 0; i < 6; i++) { const x = -0.94 + i * 0.45; c.quadraticCurveTo(x + 0.225, 1.0, x + 0.45, 0.78); } c.closePath(); };
// Guss als Schuh: hoher Schaft, Knick, runde Kappe; Nasen verschieden lang, n = wie weit sie hängen
const GUSS = (c, n = 0) => weg(c, -1.02, -0.5, [0.14, -0.5], [0.26, -0.2, 0.8, -0.2], [1.0, -0.2, 1.16, -0.32], [2.0, -0.68, 2.1, 0.06], [2.1, 0.3, 1.94, 0.28], [1.8, 0.26, 1.76, 0.14], [1.68, 0.08, 1.6, 0.14], [1.58, 0.5 + n, 1.4, 0.5 + n], [1.2, 0.5 + n, 1.18, 0.14], [1.0, 0.06, 0.78, 0.12], [0.76, 0.3 - n, 0.6, 0.3 - n], [0.44, 0.3 - n, 0.42, 0.12], [0.24, 0.06, 0.04, 0.12], [0.02, 0.58 - n, -0.17, 0.58 - n], [-0.36, 0.58 - n, -0.38, 0.12], [-0.54, 0.06, -0.7, 0.12], [-0.74, 0.34 + n, -0.9, 0.34 + n], [-1.22, 0.34 + n, -1.14, 0], [-1.08, -0.3, -1.02, -0.5]);
// Sahnewulst: Mitte x, Unterkante y, halbe Breite w, Höhe h; schräg wie aus der Tülle gedreht
const WULST = (c, x, y, w, h) => weg(c, x - w * 0.8, y + h * 0.12, [x - w * 1.25, y, x - w * 1.12, y - h * 0.8, x - w * 0.6, y - h * 0.82], [x, y - h * 0.9, x + w * 0.62, y - h * 1.1], [x + w * 1.16, y - h * 1.08, x + w * 1.2, y - h * 0.2, x + w * 0.8, y - h * 0.1], [x, y + h * 0.3, x - w * 0.8, y + h * 0.12]);
const wackel = t => Math.sin(t * 6) * (0.7 + 0.3 * Math.sin(t * 1.9));
const sahne = u => [[-0.44 + u * 0.03, -0.36, 0.8, 0.42], [-0.42 + u * 0.09, -0.66, 0.56, 0.36]];

function kirsche(c, x, y, R, u, lw, weiss) {
  const stiel = (col, w) => bogen(c, col, w, 0, -R * 1.6, R * 0.35, -R * 2.2, R * 1.1, -R * 2.15), frucht = () => circ(c, 0, -R * 0.85, R);
  c.save(); c.translate(x, y); c.rotate(u * 0.34); if (weiss) { rand(c, frucht, lw); stiel("#fff", 0.42); c.restore(); return; } stiel(INK, 0.28); stiel("#5fd544", 0.13);
  fi(c, frucht, vg(c, -R * 2, 0, "#ff4a5e", "#c80f35"), lw * 0.85);
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R * 0.36, -R * 1.16, R * 0.28, R * 0.18, -0.7, 0, TAU); c.fill(); c.restore();
}

const TORTE = {
  idee: "Törtchen-Schuh: Förmchen als Sohle, Schuh aus Guss, Sahne quillt aus dem Schaft, Kirsche wackelt",
  outline: s => [...sahne(0).map(q => c => WULST(c, ...q)), GUSS, FORM].map(f => () => f(s.c)),
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.2, u = wackel(t);
    kirsche(c, -0.42 + u * 0.13, -0.97, 0.29, u, lw, true);
    [q => rand(c, q, lw), q => { q(); stroke(c, lw); }].forEach(f => sahne(u).forEach(q => f(() => WULST(c, ...q))));   // aussen kräftig, innen dünn
    sahne(u).reverse().forEach(([x, y, w, h]) => teil(c, () => WULST(c, x, y, w, h), "#fff8fb", lw * 0.4, () => {
      fi(c, () => weg(c, x - w * 1.3, y - h * 0.2, [x + w * 0.3, y, x + w * 1.3, y - h * 0.75], [x + w * 1.3, y + h], [x - w * 1.3, y + h]), "#c9a2f2");
    }));
    kirsche(c, -0.42 + u * 0.13, -0.97, 0.29, u, lw);
    teil(c, FORM, "#4fe6d8", lw, () => { for (let i = 0; i < 6; i++) { const x = -0.94 + i * 0.45; fi(c, () => weg(c, x + 0.25, 0, [x + 0.45, 0], [x + 0.45, 1], [x + 0.25, 1]), "#1fb0ab"); } });
    const guss = () => GUSS(c, u * 0.06);
    c.save(); c.beginPath(); c.rect(-2, 0.1, 5, 1); c.clip(); guss(); stroke(c, lw * 0.6); c.restore();   // Nasen dünn, aussen kräftig
    c.save(); c.beginPath(); c.rect(-2, -2, 5, 2.1); c.clip(); guss(); stroke(c, lw); c.restore();
    fi(c, guss, vg(c, -0.6, 0.5, "#ff8cc2", "#f0468f"));
    bogen(c, "rgba(255,255,255,.9)", 0.13, 1.36, -0.26, 1.72, -0.32, 1.86, -0.02);
    [[INK, 0.3], ["#fff", 0.17]].forEach(([f, b]) => [[0.14, -0.36], [0.42, -0.24], [0.78, -0.16]].forEach(([x, y], i) => bogen(c, f, b, x, y, x - 0.1 + i * 0.03, y + 0.06, x - 0.2 + i * 0.07, y + 0.22)));   // Schnürung aus Zuckerguss
    [[-0.74, -0.24, 0.6], [-0.36, -0.1, -0.5], [-0.86, 0.08, -0.7], [1.16, 0.0, -0.6], [1.56, 0.0, 0.7]].forEach(([x, y, a], i) => { const k = Math.cos(a) * 0.08, m = Math.sin(a) * 0.08; bogen(c, BUNT[i], 0.13, x - k, y - m, x, y, x + k, y + m); });
  },
  // Dichte Streusel springen im Bogen auf, dazwischen ein Sahneklecks
  spur(c, pts, r) {
    jeder(c, pts, 12, 5, (a, g) => { const b = r * 0.5 * g, h = b * (1.25 - a * 0.7); weg(c, -b, 0, [-b * 1.1, -h * 0.7, -b * 0.4, -h * 0.65], [-b * 0.1, -h * 0.8, b * 0.15, -h * 1.4], [b * 0.3, -h * 0.8, b * 0.5, -h * 0.65], [b * 1.1, -h * 0.6, b, 0]); stroke(c, 3); c.fillStyle = "#fff"; c.fill(); bogen(c, "#c9a2f2", b * 0.22, -b * 0.6, -b * 0.16, 0, -b * 0.1, b * 0.7, -h * 0.35); });
    jeder(c, pts, 2, 0, (a, g, p) => {
      const z = zufall(p.id, 1), v = Math.min(1, a * 1.7), l = r * 0.22 * g;
      c.translate(-p.dir * r * v * (0.1 + z * 0.6), -r * 0.18 - Math.sin(v * Math.PI) * r * (0.35 + zufall(p.id, 2) * 0.7)); c.rotate(z * 6 + v * 7 * p.dir);
      [[INK, 3], [["#ff4d8d", ...BUNT][(p.id >> 1) % 6], 0]].forEach(([col, e]) => bogen(c, col, r * 0.29 * g + e, -l, 0, 0, 0, l, 0));
    });
  },
};
export const varianten = [TORTE];
