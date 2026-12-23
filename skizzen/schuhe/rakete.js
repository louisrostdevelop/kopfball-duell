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
const ROT = ["#ff5f55", "#d3202f"], GELB = "#ffe14d";

// ---------- Formen ----------
const LEIB = c => weg(c, -0.1, 0.66, [-0.26, 0, -0.14, -0.86], [0.66, -0.86], [0.74, -0.5, 1.08, -0.42], [1.72, -0.34, 2.24, -0.2], [2.16, 0.36, 1.6, 0.66]);
const NASE = c => weg(c, 1.4, -0.7, [1.2, 0.1, 1.4, 0.9], [2.5, 0.9], [2.5, -0.7]);
// Schlanke Sohle, zieht vorn zur Nase hoch
const SOHLE = c => weg(c, -0.14, 0.6, [1.2, 0.6], [1.76, 0.58, 2.08, 0.2], [2.12, 0.88, 1.5, 0.88], [-0.08, 0.88], [-0.28, 0.74, -0.14, 0.6]);
// Heckflossen: breite Wurzel an der Ferse, nach hinten geschwungen
const FLOSSE = c => weg(c, 0.1, -0.84, [-0.44, -0.9, -0.8, -1.34], [-0.98, -1.52, -1.16, -1.34], [-1.2, -0.72, -0.86, -0.54], [-0.56, -0.36, -0.06, -0.16]);
const FLOSSE2 = c => weg(c, 0.0, 0.42, [-0.36, 0.44, -0.66, 0.72], [-0.74, 0.9, -0.56, 0.9], [0.0, 0.9]);
const KRAGEN = c => weg(c, -0.28, -0.96, [-0.24, -1.24, 0.28, -1.24], [0.8, -1.24, 0.84, -0.96], [0.82, -0.62, 0.28, -0.6], [-0.26, -0.62, -0.28, -0.96]);
const LOCH = c => { c.beginPath(); c.ellipse(0.28, -0.98, 0.4, 0.13, 0, 0, TAU); };
const DUESE = c => weg(c, -0.08, -0.12, [-0.28, -0.16, -0.36, -0.26], [-0.46, 0.08, -0.36, 0.42], [-0.28, 0.32, -0.08, 0.28]);
const FEUER = (c, L, B, k) => weg(c, 0.06, -B * 0.7, [-L * 0.25, -B * 1.4, -L * 0.6, -B * 0.55 + k, -L, k], [-L * 0.6, B * 0.55 + k, -L * 0.25, B * 1.4, 0.06, B * 0.7]);
/** Schub 0..1 im Takt von 1.2 s: Luft holen, Stoß, ausklingen */
const schub = t => { const q = (t % 1.2) / 1.2; return q < 0.25 ? 0.4 * (1 - q / 0.25) : q < 0.4 ? (q - 0.25) / 0.15 : 1 - (q - 0.4) / 0.6 * 0.6; };

function flamme(c, t, p, lw) {
  const L = 0.82 + 0.3 * p + 0.06 * Math.sin(t * 23), k = Math.sin(t * 13) * 0.1, f = (l, b) => () => FEUER(c, L * l, b, k * l);
  c.save(); c.translate(-0.36, 0.08);
  for (let i = 0; i < 3; i++) { const u = (t * 1.7 + i / 3) % 1; fi(c, () => circ(c, -0.5 - u * 0.5, [-0.2, 0.62, 0.3][i] + [-0.3, 0, 0.3][i] * u, 0.15 * Math.sin(u * Math.PI)), i % 2 ? "#ff7a1a" : GELB, lw * 0.5 * Math.sin(u * Math.PI)); }   // Funken
  rand(c, f(1, 0.46), lw); fi(c, f(1, 0.46), "#ff6a1a", lw * 0.7); fi(c, f(0.84, 0.35), GELB); fi(c, f(0.58, 0.2), "#fff"); c.restore();
}
function luke(c, x, y, R, t, lw) {
  teil(c, () => circ(c, x, y, R), "#4aaef5", lw, () => { const q = (t * 0.7 % 1) * 2.8 - 1.4; bogen(c, "rgba(255,255,255,.8)", 0.12, x + q * R - 0.1, y + R, x + q * R, y, x + q * R + 0.1, y - R); });
  c.fillStyle = "#fff"; circ(c, x - R * 0.34, y - R * 0.36, R * 0.2); c.fill();
}
const wolke = (c, y, R, col) => [[INK, 1.6], [col, 0]].forEach(([f, e]) => { c.fillStyle = f; [[-0.62, 0.14, 0.6], [0.62, 0.16, 0.56], [0, -0.22, 0.78]].forEach(([a, b, q]) => { circ(c, a * R, y + b * R, q * R + e); c.fill(); }); });

const RAKETE = {
  idee: "Turnschuh als liegende Rakete, Spitze voraus, Feuerstoß an der Ferse",
  outline: s => [FLOSSE, FLOSSE2, DUESE, LEIB, KRAGEN, SOHLE].map(f => () => f(s.c)),
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.45, p = schub(t), d = (p - 0.5) * 0.1, z = Math.sin(t * 31) * 0.035 * p;
    c.save(); c.translate(0.6, 0.88); c.scale(1 + d * 0.7, 1 - d); c.translate(-0.6, -0.88);   // staucht beim Luftholen, streckt sich im Schub
    flamme(c, t, p, lw);
    [FLOSSE2, KRAGEN, LEIB, SOHLE].forEach(f => rand(c, f, lw));
    fi(c, DUESE, "#55607c", lw * 0.8);
    [[FLOSSE, -1.4, -0.2], [FLOSSE2, 0.3, 0.9]].forEach(([f, a, b], i) => {   // Flossen zittern im Schub
      c.save(); c.translate(-0.1, 0); c.rotate(i ? -z * 0.5 : z); c.translate(0.1, 0); rand(c, f, lw);
      teil(c, f, vg(c, a, b, ...ROT), lw, () => i || bogen(c, "rgba(255,255,255,.75)", 0.09, -0.98, -1.3, -0.98, -1.06, -0.84, -0.86)); c.restore();
    });
    teil(c, LEIB, vg(c, -0.6, 0.5, "#ffffff", "#b4bfd2"), lw, () => {
      fi(c, NASE, vg(c, -0.3, 0.5, ...ROT), lw * 0.8); bogen(c, "rgba(255,255,255,.8)", 0.1, 1.58, -0.18, 1.8, -0.15, 1.94, -0.08);
    });
    [[INK, 0.29], ["#ffc928", 0.15]].forEach(([f, b]) => [0.92, 1.22].forEach((x, i) => bogen(c, f, b, x, -0.38 + i * 0.05, x - 0.03, -0.24 + i * 0.04, x - 0.04, -0.06 + i * 0.03)));
    fi(c, SOHLE, "#fff6e0", lw);
    fi(c, KRAGEN, vg(c, -1.1, -0.65, ...ROT), lw); fi(c, LOCH, "#4a3486", lw * 0.4);
    bogen(c, "rgba(255,255,255,.75)", 0.08, -0.12, -0.78, -0.02, -0.72, 0.16, -0.7);
    luke(c, 0.3, 0.06, 0.37, t, lw);
    c.restore();
  },
  // Abgaswölkchen glühen am Schuh und verwehen, dazwischen Sternchen
  spur(c, pts, r) {
    jeder(c, pts, 4, 0, (a, g, p) => { const z = zufall(p.id, 1); c.translate(-p.dir * a * r * 0.8, 0); wolke(c, -r * (0.36 + a * 0.36 + z * 0.15), r * (0.3 + a * 0.2) * g, a < 0.22 ? "#ff8a2b" : a < 0.44 ? "#ffc04d" : a < 0.66 ? "#ffe3b0" : "#fff"); });
    jeder(c, pts, 8, 2, (a, g, p) => { const z = zufall(p.id, 2); c.translate(-p.dir * a * r * 0.4, 0); stern(c, 0, -r * (0.45 + Math.sin(a * 2.6) * (0.35 + z * 0.35)), r * 0.4 * g, 5, 0.5, a * 3 * p.dir); stroke(c, 3); c.fillStyle = z > 0.5 ? GELB : "#35d6e8"; c.fill(); });
  },
};
export const varianten = [RAKETE];
