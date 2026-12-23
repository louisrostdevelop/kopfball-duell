import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

// ---------- Hilfen ----------
const fi = (c, build, fill, w) => { build(); c.fillStyle = fill; c.fill(); if (w) stroke(c, w); };
const clip = (c, build, fn) => { c.save(); build(); c.clip(); fn(); c.restore(); };
const vg = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const linie = (c, col, w, ...pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const bogen = (c, col, w, x0, y0, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const zufall = (id, n) => { const v = Math.sin(id * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };   // fest je Fußpunkt
const stern = (c, x, y, R, n = 5, inn = 0.48, rot = 0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / n, q = i % 2 ? R * inn : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
/** Jeden n-ten Fußpunkt zeichnen: fn(alter 0..1, groesse 0..1, punkt), Ende nach 0.5 s */
const jeder = (c, pts, n, off, fn) => { for (const p of pts) { if (p.id % n !== off || p.age > 0.5) continue; const g = Math.min(1, (p.age + 0.02) / 0.06, (0.5 - p.age) / 0.14) * Math.min(1, p.k); if (g < 0.05) continue; c.save(); c.translate(p.x, p.y); c.lineJoin = c.lineCap = "round"; fn(p.age / 0.5, g, p); c.restore(); } };
const ROT = "#ff3b3b", SILBER = ["#ffffff", "#aeb9cc"];

// Flamme: Ansatz bei x, y, Richtung rot (0 = nach -x), Länge l, halbe Breite b
function flamme(c, x, y, rot, l, b, t, ph, lw) {
  const q = 1 + 0.16 * Math.sin(t * 17 + ph) + 0.1 * Math.sin(t * 29 + ph * 2), k = Math.sin(t * 13 + ph) * b * 0.3;
  c.save(); c.translate(x, y); c.rotate(rot);
  const form = (L, B) => { c.beginPath(); c.moveTo(0.06, -B); c.quadraticCurveTo(-L * 0.55, -B * 1.25, -L, k); c.quadraticCurveTo(-L * 0.55, B * 1.25, 0.06, B); c.closePath(); };
  fi(c, () => form(l * q, b), "#ff7a1a", lw); form(l * q * 0.66, b * 0.6); c.fillStyle = "#ffe14d"; c.fill(); form(l * q * 0.34, b * 0.32); c.fillStyle = "#fff"; c.fill(); c.restore();
}
const flammeRand = (c, x, y, rot, l, b) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, -b); c.quadraticCurveTo(-l * 0.55, -b * 1.2, -l, 0); c.quadraticCurveTo(-l * 0.55, b * 1.2, 0, b); c.closePath(); c.restore(); };
function luke(c, x, y, R, lw, t) {
  fi(c, () => circ(c, x, y, R), "#ffd23f", lw * 0.65); fi(c, () => circ(c, x, y, R * 0.62), vg(c, y - R, y + R, "#9be9ff", "#2f8fe8"), lw * 0.45);
  const u = Math.sin(t * 1.6) * R * 0.12; c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x - R * 0.2 + u, y - R * 0.22, R * 0.2, R * 0.13, -0.6, 0, TAU); c.fill();
}
function woelkchen(c, y, R, col) { c.fillStyle = "rgba(10,18,48,.75)"; [[-0.62, 0.14, 0.6], [0.62, 0.16, 0.56], [0, -0.22, 0.78]].forEach(([a, b, q]) => { circ(c, a * R, y + b * R, q * R + 1.5); c.fill(); }); c.fillStyle = col; [[-0.62, 0.14, 0.6], [0.62, 0.16, 0.56], [0, -0.22, 0.78]].forEach(([a, b, q]) => { circ(c, a * R, y + b * R, q * R); c.fill(); }); }
function sternchen(c, y, R, rot, col) { stern(c, 0, y, R, 5, 0.5, rot); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = col; c.fill(); }

// ---------- A: Der Schuh ist eine liegende Rakete ----------
const LEIB = c => { c.beginPath(); c.moveTo(-0.72, 0.56); c.quadraticCurveTo(-0.86, 0.0, -0.6, -0.5); c.lineTo(-0.56, -0.86); c.lineTo(0.22, -0.86); c.quadraticCurveTo(0.24, -0.58, 0.5, -0.52); c.quadraticCurveTo(1.5, -0.4, 2.02, 0.2); c.quadraticCurveTo(1.94, 0.54, 1.3, 0.62); c.lineTo(-0.4, 0.64); c.closePath(); };
const FLOSSE1 = c => { c.beginPath(); c.moveTo(-0.3, -0.42); c.quadraticCurveTo(-0.72, -0.62, -0.92, -1.12); c.quadraticCurveTo(-1.32, -0.92, -1.2, -0.3); c.lineTo(-0.62, 0.02); c.closePath(); };
const FLOSSE2 = c => { c.beginPath(); c.moveTo(0.1, 0.36); c.quadraticCurveTo(-0.5, 0.24, -0.84, 0.52); c.quadraticCurveTo(-1.1, 0.7, -1.1, 0.92); c.lineTo(-0.1, 0.92); c.quadraticCurveTo(0.16, 0.7, 0.1, 0.36); c.closePath(); };
const KRAGEN = c => { c.beginPath(); c.roundRect(-0.72, -1.08, 1.1, 0.34, 0.16); };
const DUESE = c => { c.beginPath(); c.moveTo(-0.68, -0.08); c.lineTo(-0.88, -0.2); c.lineTo(-0.88, 0.44); c.lineTo(-0.68, 0.34); c.closePath(); };
const A = {
  idee: "Der Schuh ist eine liegende Rakete, Spitze voraus",
  outline: s => [() => flammeRand(s.c, -0.84, 0.12, 0, 0.56, 0.3), () => FLOSSE1(s.c), () => LEIB(s.c), () => KRAGEN(s.c), () => FLOSSE2(s.c)],
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.3;
    flamme(c, -0.84, 0.12, 0, 0.52, 0.32, t, 0, lw * 0.6);
    fi(c, () => FLOSSE1(c), vg(c, -1.1, 0, "#ff5f55", "#d3202f"), lw);
    fi(c, () => DUESE(c), "#55607c", lw * 0.8);
    fi(c, () => LEIB(c), vg(c, -0.8, 0.6, ...SILBER), lw);
    clip(c, () => LEIB(c), () => {
      fi(c, () => { c.beginPath(); c.moveTo(1.08, -0.6); c.quadraticCurveTo(0.86, 0.1, 1.12, 0.8); c.lineTo(2.2, 0.8); c.lineTo(2.2, -0.6); c.closePath(); }, vg(c, -0.4, 0.6, "#ff5f55", "#d3202f"), lw * 0.6);
      bogen(c, "rgba(255,255,255,.75)", 0.1, 1.24, -0.12, 1.5, -0.04, 1.68, 0.12);
      c.fillStyle = "rgba(60,80,130,.28)"; c.beginPath(); c.moveTo(-0.9, 0.38); c.quadraticCurveTo(0.2, 0.5, 1.02, 0.34); c.lineTo(1.02, 0.8); c.lineTo(-0.9, 0.8); c.fill();
    });
    LEIB(c); stroke(c, lw);
    fi(c, () => KRAGEN(c), ROT, lw * 0.9); linie(c, "rgba(255,255,255,.6)", 0.07, [-0.52, -0.96], [-0.2, -0.96]);
    fi(c, () => FLOSSE2(c), vg(c, 0.2, 0.9, "#ff5f55", "#d3202f"), lw);
    luke(c, 0.42, -0.06, 0.32, lw, t);
  },
  // Abgaswölkchen wachsen und verwehen, dazwischen Sternchen
  spur(c, pts, r) {
    jeder(c, pts, 4, 0, (a, g, p) => { const z = zufall(p.id, 1); c.translate(-p.dir * a * r * 0.8, 0); woelkchen(c, -r * (0.34 + a * 0.4 + z * 0.15), r * (0.27 + a * 0.2) * g, a < 0.22 ? "#ffd27a" : a < 0.4 ? "#fff" : "#dfe8f7"); });
    jeder(c, pts, 8, 2, (a, g, p) => { const z = zufall(p.id, 2); c.translate(-p.dir * a * r * 0.4, 0); sternchen(c, -r * (0.45 + Math.sin(a * 2.6) * (0.35 + z * 0.35)), r * 0.34 * g, a * 3 * p.dir, z > 0.5 ? "#ffe14d" : "#7fe7ff"); });
  },
};

// ---------- B: Der Schaft ist eine startbereite Rakete ----------
const TURM = c => { c.beginPath(); c.moveTo(-0.92, 0.42); c.quadraticCurveTo(-1.12, -0.5, -0.76, -1.0); c.quadraticCurveTo(-0.6, -1.36, -0.38, -1.54); c.quadraticCurveTo(-0.16, -1.36, 0.0, -1.0); c.quadraticCurveTo(0.3, -0.5, 0.14, 0.42); c.closePath(); };
const FUSS = c => { c.beginPath(); c.moveTo(-0.5, 0.56); c.lineTo(0.0, -0.36); c.quadraticCurveTo(0.7, -0.38, 1.36, -0.2); c.quadraticCurveTo(1.92, 0.0, 1.86, 0.56); c.closePath(); };
const FERSE = c => { c.beginPath(); c.moveTo(-0.84, -0.32); c.quadraticCurveTo(-1.36, -0.1, -1.36, 0.62); c.quadraticCurveTo(-1.1, 0.42, -0.78, 0.44); c.closePath(); };
const BSOHLE = c => { c.beginPath(); c.roundRect(0.02, 0.46, 1.96, 0.38, 0.17); };
const B = {
  idee: "Der Schaft ist eine startbereite Rakete, Flamme unter der Ferse",
  outline: s => [() => TURM(s.c), () => FERSE(s.c), () => FUSS(s.c), () => BSOHLE(s.c), () => flammeRand(s.c, -0.4, 0.54, -Math.PI / 2, 0.35, 0.28)],
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.3;
    flamme(c, -0.4, 0.56, -Math.PI / 2, 0.35, 0.3, t, 1, lw * 0.6);
    fi(c, () => { c.beginPath(); c.moveTo(-0.66, 0.36); c.lineTo(-0.14, 0.36); c.lineTo(-0.08, 0.6); c.lineTo(-0.72, 0.6); c.closePath(); }, "#55607c", lw * 0.8);
    fi(c, () => FUSS(c), vg(c, -0.4, 0.5, "#ff5f55", "#d3202f"), lw);
    clip(c, () => FUSS(c), () => { fi(c, () => { c.beginPath(); c.moveTo(1.12, 0.6); c.quadraticCurveTo(1.1, -0.1, 1.5, -0.22); c.lineTo(2.1, -0.2); c.lineTo(2.1, 0.6); c.closePath(); }, "#f4f7fc", lw * 0.6); linie(c, "#fff", 0.12, [0.5, -0.1], [0.94, -0.06]); linie(c, "#fff", 0.12, [0.5, 0.16], [0.9, 0.18]); });
    FUSS(c); stroke(c, lw);
    fi(c, () => BSOHLE(c), "#e9eef8", lw);
    fi(c, () => FERSE(c), vg(c, -0.3, 0.6, "#ff5f55", "#d3202f"), lw);
    fi(c, () => TURM(c), vg(c, -1.5, 0.4, ...SILBER), lw);
    clip(c, () => TURM(c), () => {
      c.fillStyle = "rgba(60,80,130,.26)"; c.beginPath(); c.moveTo(0.1, -1.5); c.quadraticCurveTo(-0.16, -0.4, -0.2, 0.5); c.lineTo(0.5, 0.5); c.lineTo(0.5, -1.5); c.fill();
      fi(c, () => { c.beginPath(); c.moveTo(-1.2, -0.96); c.quadraticCurveTo(-0.38, -0.78, 0.4, -0.96); c.lineTo(0.4, -1.8); c.lineTo(-1.2, -1.8); c.closePath(); }, ROT, lw * 0.6);
      linie(c, "rgba(255,255,255,.75)", 0.08, [-0.5, -1.2], [-0.58, -1.06]);
      fi(c, () => { c.beginPath(); c.rect(-1.3, 0.12, 2, 0.6); }, ROT, lw * 0.6);
    });
    TURM(c); stroke(c, lw);
    luke(c, -0.4, -0.36, 0.33, lw, t);
  },
  // Runde Rauchbälle quellen auf und steigen, Sternchen schießen heraus
  spur(c, pts, r) {
    jeder(c, pts, 4, 0, (a, g, p) => { const R = r * (0.24 + zufall(p.id, 4) * 0.1 + a * 0.2) * g; c.translate(0, -R - a * r * 0.55); c.fillStyle = INK; circ(c, 0, 0, R + 1.6); c.fill(); c.fillStyle = a < 0.2 ? "#ff9a3d" : a < 0.38 ? "#ffe1a0" : "#c9d5ea"; circ(c, 0, 0, R); c.fill(); if (a >= 0.38) { c.fillStyle = "#fff"; circ(c, -R * 0.18, -R * 0.2, R * 0.7); c.fill(); } });
    jeder(c, pts, 5, 2, (a, g, p) => { const z = zufall(p.id, 3); c.translate(-p.dir * a * r * (0.6 + z), 0); sternchen(c, -r * (0.2 + a * (0.5 + z * 0.6)), r * 0.33 * g, a * 5, z > 0.4 ? "#ffe14d" : "#ff7a7a"); });
  },
};

// ---------- C: Mondstiefel mit Schwebedüsen ----------
const MONDFUSS = c => { c.beginPath(); c.moveTo(-0.96, 0.3); c.quadraticCurveTo(-1.06, -0.36, -0.6, -0.4); c.lineTo(0.3, -0.4); c.quadraticCurveTo(0.66, -0.66, 1.16, -0.6); c.quadraticCurveTo(2.0, -0.46, 1.9, 0.3); c.closePath(); };
const RING = (c, y, w) => { c.beginPath(); c.roundRect(-0.34 - w, y, w * 2, 0.46, 0.22); };
const MSOHLE = c => { c.beginPath(); c.roundRect(-1.1, 0.16, 3.06, 0.28, 0.14); };
const TOPF = (c, x) => { c.beginPath(); c.moveTo(x - 0.24, 0.36); c.lineTo(x + 0.24, 0.36); c.lineTo(x + 0.36, 0.62); c.lineTo(x - 0.36, 0.62); c.closePath(); };
const FLUEGEL = c => { c.beginPath(); c.moveTo(-0.6, -0.42); c.quadraticCurveTo(-1.02, -0.5, -1.38, -0.86); c.quadraticCurveTo(-1.5, -0.3, -1.2, 0.0); c.quadraticCurveTo(-1.0, 0.16, -0.6, 0.1); c.closePath(); };
const DX = [-0.44, 1.24];
const C = {
  idee: "Aufgeblasener Mondstiefel, schwebt auf zwei Düsen",
  outline: s => [() => FLUEGEL(s.c), () => RING(s.c, -1.3, 0.72), () => RING(s.c, -0.86, 0.62), () => MONDFUSS(s.c), () => MSOHLE(s.c), ...DX.map(x => () => TOPF(s.c, x)), ...DX.map(x => () => flammeRand(s.c, x, 0.6, -Math.PI / 2, 0.33, 0.26))],
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.3, p = 0.5 + 0.5 * Math.sin(t * 5);
    DX.forEach((x, i) => { flamme(c, x, 0.6, -Math.PI / 2, 0.33, 0.28, t, i * 2, lw * 0.6); fi(c, () => TOPF(c, x), "#8090b0", lw * 0.7); });
    fi(c, () => FLUEGEL(c), vg(c, -0.9, 0.2, "#ff5f55", "#d3202f"), lw);
    fi(c, () => RING(c, -0.86, 0.62), vg(c, -0.86, -0.4, ...SILBER), lw);
    fi(c, () => MONDFUSS(c), vg(c, -0.5, 0.3, ...SILBER), lw);
    clip(c, () => MONDFUSS(c), () => {
      fi(c, () => { c.beginPath(); c.moveTo(0.82, 0.5); c.quadraticCurveTo(0.7, -0.32, 1.14, -0.7); c.lineTo(2.2, -0.7); c.lineTo(2.2, 0.5); c.closePath(); }, vg(c, -0.5, 0.3, "#ff5f55", "#d3202f"), lw * 0.6);
      bogen(c, "rgba(255,255,255,.8)", 0.12, 1.24, -0.36, 1.54, -0.32, 1.64, -0.1);
    });
    MONDFUSS(c); stroke(c, lw);
    fi(c, () => RING(c, -1.3, 0.72), vg(c, -1.3, -0.84, "#ff5f55", "#d3202f"), lw);
    linie(c, "rgba(255,255,255,.75)", 0.09, [-0.82, -1.14], [-0.48, -1.14]);
    fi(c, () => MSOHLE(c), "#39435e", lw);
    fi(c, () => stern(c, -0.1, -0.16, 0.33 + p * 0.03, 5, 0.54), p > 0.4 ? "#ffe14d" : "#ffc21f", lw * 0.5);
  },
  // Zwei kleine Wölkchen pusten zur Seite, Sternchen hüpfen
  spur(c, pts, r) {
    jeder(c, pts, 6, 0, (a, g, p) => { [-1, 1].forEach(d => { c.save(); c.translate(d * r * (0.15 + a * 0.6), 0); woelkchen(c, -r * (0.22 + a * 0.12), r * (0.22 + a * 0.1) * g, "#fff"); c.restore(); }); });
    jeder(c, pts, 6, 3, (a, g, p) => { const z = zufall(p.id, 5); sternchen(c, -r * (0.28 + Math.abs(Math.sin(a * 5)) * (0.75 - a * 0.4)), r * 0.34 * g, z + a * 2, ["#ffe14d", "#7fe7ff", "#ff8bd1"][Math.floor(z * 3)]); });
  },
};
export const varianten = [A, B, C];
