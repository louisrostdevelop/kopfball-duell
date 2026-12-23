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
const BUNT = ["#ff4d8d", "#ffd23f", "#3ddc84", "#35b8ff", "#a66bff"];

const wackel = t => Math.sin(t * 7) * 0.36 * (0.65 + 0.35 * Math.sin(t * 1.9));
// Kirsche, steht auf x, y und wackelt um diesen Punkt
function kirsche(c, x, y, R, t, lw) {
  c.save(); c.translate(x, y); c.rotate(wackel(t));
  c.beginPath(); c.moveTo(0, -R * 1.7); c.quadraticCurveTo(R * 0.1, -R * 2.6, R * 0.95, -R * 2.75); c.lineWidth = lw * 0.95; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 0.35; c.strokeStyle = "#5fcf4a"; c.stroke();
  fi(c, () => circ(c, 0, -R * 0.9, R), vg(c, -R * 2, 0, "#ff4a5e", "#c80f35"), lw * 0.8);
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R * 0.36, -R * 1.22, R * 0.27, R * 0.17, -0.7, 0, TAU); c.fill(); c.restore();
}
// weißer Rand der Kirsche, wackelt mit (vor allem anderen zeichnen)
const kirschRand = (c, x, y, R, t, lw) => { const a = wackel(t); circ(c, x + Math.sin(a) * R * 0.9, y - Math.cos(a) * R * 0.9, R); c.lineWidth = lw * 2.3; c.strokeStyle = "#fff"; c.stroke(); };
// gemeinsame kräftige Aussenkontur, damit innen dünnere Linien reichen
const aussen = (c, lw, ...b) => b.forEach(f => { f(); stroke(c, lw); });
// Sahnewulst: Mitte x, Unterkante y, halbe Breite w, Höhe h, leicht nach vorn gekippt
const WULST = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x - w * 0.86, y); c.bezierCurveTo(x - w * 1.16, y - h * 0.3, x - w * 1.02, y - h, x - w * 0.6, y - h * 0.96); c.quadraticCurveTo(x, y - h * 1.12, x + w * 0.62, y - h * 0.86); c.bezierCurveTo(x + w * 1.06, y - h * 0.84, x + w * 1.14, y - h * 0.1, x + w * 0.84, y); c.closePath(); };
function wulst(c, x, y, w, h, hell, dunkel, lw) {
  fi(c, () => WULST(c, x, y, w, h), hell, lw);
  clip(c, () => WULST(c, x, y, w, h), () => { c.fillStyle = dunkel; c.beginPath(); c.moveTo(x - w * 1.2, y - h * 0.26); c.quadraticCurveTo(x, y + h * 0.1, x + w * 1.2, y - h * 0.62); c.lineTo(x + w * 1.2, y + 0.1); c.lineTo(x - w * 1.2, y + 0.1); c.fill(); });
  WULST(c, x, y, w, h); stroke(c, lw);
  bogen(c, "rgba(255,255,255,.9)", 0.08, x - w * 0.66, y - h * 0.62, x - w * 0.5, y - h * 0.8, x - w * 0.24, y - h * 0.8);
}
// Muffinförmchen: oben a0..a1 bei y0 mit Zacken, unten b0..b1 bei y1
const FORM = (c, a0, a1, y0, b0, b1, y1, n) => { c.beginPath(); c.moveTo(a0, y0); for (let i = 0; i < n; i++) { const x = a0 + (a1 - a0) * i / n, d = (a1 - a0) / n; c.quadraticCurveTo(x + d / 2, y0 - 0.15, x + d, y0); } c.lineTo(b1, y1); c.lineTo(b0, y1); c.closePath(); };
function foermchen(c, a0, a1, y0, b0, b1, y1, n, f1, f2, lw) {
  const f = () => FORM(c, a0, a1, y0, b0, b1, y1, n); fi(c, f, f1, lw);
  clip(c, f, () => { for (let i = 0; i < n; i++) { const o = q => a0 + (a1 - a0) * q / n, u = q => b0 + (b1 - b0) * q / n; c.fillStyle = f2; c.beginPath(); c.moveTo(o(i + 0.5), y0 - 0.2); c.lineTo(o(i + 1), y0 - 0.2); c.lineTo(u(i + 1), y1); c.lineTo(u(i + 0.5), y1); c.fill(); } });
  f(); stroke(c, lw);
}
const streusel = (c, liste, w = 0.09, l = 0.075) => liste.forEach(([x, y, a], i) => linie(c, BUNT[i % 5], w, [x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l]));
// ein Streusel der Spur
function krume(c, y, a, l, w, col) { c.save(); c.translate(0, y); c.rotate(a); linie(c, INK, w + 3, [-l, 0], [l, 0]); linie(c, col, w, [-l, 0], [l, 0]); c.restore(); }

// ---------- A: Törtchen, Förmchen als Sohle, Sahne steigt zur Ferse ----------
const A = {
  idee: "Törtchen: Förmchen als Sohle, Sahnehaube zur Ferse hoch",
  outline: s => { const c = s.c; return [() => WULST(c, -0.4, -0.62, 0.52, 0.42), () => WULST(c, -0.18, -0.24, 0.86, 0.46), () => WULST(c, 0.4, 0.2, 1.46, 0.52), () => FORM(c, -1.16, 1.98, 0.2, -0.92, 1.7, 0.86, 9)]; },
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.2, w = wackel(t) * 0.12;
    kirschRand(c, -0.4 + w, -0.94, 0.26, t, lw);
    const W = [[0.4, 0.24, 1.46, 0.56], [-0.18 + w * 0.5, -0.24, 0.88, 0.46], [-0.4 + w, -0.6, 0.55, 0.44]];
    aussen(c, lw, ...W.map(q => () => WULST(c, ...q)));
    wulst(c, ...W[0], "#ffb8d8", "#ff7db3", lw * 0.55);
    wulst(c, ...W[1], "#ffcbe2", "#ff8dbd", lw * 0.55);
    wulst(c, ...W[2], "#ffdcec", "#ff9dc7", lw * 0.55);
    kirsche(c, -0.4 + w, -0.94, 0.26, t, lw);
    streusel(c, [[0.96, -0.1, 0.5], [1.34, 0.0, -0.6], [0.66, 0.04, -0.3], [0.34, -0.46, 0.9], [-0.22, -0.4, -0.5], [-0.62, -0.02, 0.6], [0.06, -0.04, 1.2]]);
    foermchen(c, -1.16, 1.98, 0.2, -0.92, 1.7, 0.86, 9, "#4fe0d2", "#22b3ad", lw);
  },
  // Streusel springen im Bogen auf und bleiben kurz liegen
  spur(c, pts, r) {
    jeder(c, pts, 2, 0, (a, g, p) => { const z = zufall(p.id, 1), z2 = zufall(p.id, 2), u = Math.min(1, a * 1.7); c.translate(-p.dir * r * u * (0.2 + z * 0.9), 0); krume(c, -r * 0.12 - Math.sin(u * Math.PI) * r * (0.45 + z2 * 0.75), z * 6 + u * 7 * p.dir, r * 0.18 * g, r * 0.22 * g, BUNT[(p.id >> 1) % 5]); });
  },
};

// ---------- B: Tortenstück, die Spitze ist die Schuhspitze ----------
const STUECK = c => { c.beginPath(); c.moveTo(-0.98, 0.56); c.lineTo(-1.02, -0.5); c.quadraticCurveTo(-1.0, -0.62, -0.86, -0.6); c.lineTo(1.72, -0.1); c.quadraticCurveTo(1.98, -0.04, 1.96, 0.12); c.lineTo(1.9, 0.56); c.closePath(); };
const GUSS = c => { c.beginPath(); c.moveTo(-1.02, -0.02); c.lineTo(-1.04, -0.5); c.quadraticCurveTo(-1.02, -0.66, -0.86, -0.64); c.lineTo(1.72, -0.16); c.quadraticCurveTo(2.02, -0.08, 1.98, 0.12); c.quadraticCurveTo(1.9, 0.34, 1.76, 0.16); [[1.5, 0.02, 0.05], [1.14, 0.2, 0.3], [0.78, -0.08, 0.02], [0.4, 0.06, 0.26], [0.04, -0.2, 0.0], [-0.34, -0.1, 0.24], [-0.7, -0.3, 0.0]].forEach(([x, y, d]) => c.quadraticCurveTo(x + 0.2, y + d, x, y)); c.quadraticCurveTo(-0.86, 0.16, -1.02, -0.02); c.closePath(); };
const B = {
  idee: "Tortenstück mit Schokoguss, die Spitze ist die Schuhspitze",
  outline: s => { const c = s.c; return [() => WULST(c, -0.56, -0.44, 0.56, 0.4), () => WULST(c, -0.58, -0.76, 0.36, 0.32), () => STUECK(c), () => FORM(c, -1.18, 2.0, 0.5, -1.0, 1.8, 0.86, 9)]; },
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.2, w = wackel(t) * 0.12;
    kirschRand(c, -0.58 + w, -1.0, 0.26, t, lw);
    fi(c, () => STUECK(c), "#ffdf8e", lw);
    clip(c, () => STUECK(c), () => { linie(c, "#fff7ea", 0.2, [-1.2, 0.02], [2.1, 0.24]); linie(c, "#ff4d6d", 0.12, [-1.2, 0.15], [2.1, 0.35]); c.fillStyle = "#e9a94e"; [[-0.6, 0.36], [0.0, 0.4], [0.62, 0.42], [-0.82, -0.1]].forEach(([x, y]) => { circ(c, x, y, 0.045); c.fill(); }); });
    STUECK(c); stroke(c, lw);
    fi(c, () => GUSS(c), vg(c, -0.6, 0.3, "#8f4a2c", "#5c2716"), lw * 0.8);
    bogen(c, "rgba(255,255,255,.7)", 0.09, 0.5, -0.24, 0.9, -0.18, 1.3, -0.08);
    streusel(c, [[0.12, -0.24, 0.7], [0.62, -0.06, -0.6], [1.5, -0.04, 0.4]]);
    const W = [[-0.56 + w * 0.4, -0.44, 0.56, 0.4], [-0.58 + w, -0.76, 0.36, 0.32]]; aussen(c, lw, ...W.map(q => () => WULST(c, ...q))); W.forEach(q => wulst(c, ...q, "#fffaf0", "#f3cfa8", lw * 0.55));
    kirsche(c, -0.58 + w, -1.0, 0.26, t, lw);
    foermchen(c, -1.18, 2.0, 0.5, -1.02, 1.82, 0.88, 9, "#ffffff", "#ff8fb6", lw);
  },
  // Sahnetupfer platschen auf, Streusel fallen darauf
  spur(c, pts, r) {
    jeder(c, pts, 6, 0, (a, g) => { const b = r * (0.26 + Math.min(1, a * 4) * 0.14) * g; [["rgba(10,18,48,.8)", 1.6], ["#fffaf0", 0]].forEach(([col, e]) => { c.fillStyle = col; c.beginPath(); c.ellipse(0, -b * 0.3, b + e, b * 0.5 + e, 0, 0, TAU); c.fill(); circ(c, 0, -b * 0.68, b * 0.5 + e); c.fill(); }); });
    jeder(c, pts, 3, 1, (a, g, p) => { const z = zufall(p.id, 3), u = Math.min(1, a * 1.6); c.translate(-p.dir * r * u * z * 0.7, 0); krume(c, -r * 0.14 - Math.sin(u * Math.PI) * r * (0.6 + z * 0.5), z * 6 + u * 6 * p.dir, r * 0.18 * g, r * 0.22 * g, BUNT[p.id % 5]); });
  },
};

// ---------- C: Glasierter Keksschuh, der Schaft ist ein Muffin ----------
const KEKS = c => { c.beginPath(); c.moveTo(-1.0, 0.6); c.quadraticCurveTo(-1.14, -0.06, -0.72, -0.12); c.lineTo(0.2, -0.24); c.quadraticCurveTo(1.1, -0.5, 1.6, -0.24); c.quadraticCurveTo(2.02, 0.02, 1.9, 0.6); c.closePath(); };
const GLASUR = c => { c.beginPath(); c.moveTo(-1.06, 0.24); c.quadraticCurveTo(-1.08, -0.1, -0.72, -0.14); c.lineTo(0.2, -0.26); c.quadraticCurveTo(1.1, -0.52, 1.6, -0.26); c.quadraticCurveTo(1.98, -0.04, 1.94, 0.26); [[1.6, 0.18, 0.28], [1.18, 0.24, 0.36], [0.76, 0.14, 0.12], [0.36, 0.26, 0.34], [-0.06, 0.14, 0.1], [-0.5, 0.22, 0.32], [-0.84, 0.18, 0.1]].forEach(([x, y, d]) => c.quadraticCurveTo(x + 0.2, y + d, x, y)); c.closePath(); };
const KBODEN = c => { c.beginPath(); c.roundRect(-1.12, 0.52, 3.1, 0.34, 0.16); };
const C = {
  idee: "Glasierter Schuh, der Schaft ist ein ganzer Muffin",
  outline: s => { const c = s.c; return [() => WULST(c, -0.36, -0.46, 0.8, 0.42), () => WULST(c, -0.36, -0.8, 0.5, 0.36), () => FORM(c, -1.04, 0.32, -0.5, -0.82, 0.12, 0.06, 5), () => KEKS(c), () => KBODEN(c)]; },
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.2, w = wackel(t) * 0.12;
    kirschRand(c, -0.36 + w, -1.06, 0.24, t, lw);
    fi(c, () => KEKS(c), vg(c, -0.2, 0.6, "#ffcf87", "#e59b45"), lw);
    fi(c, () => GLASUR(c), vg(c, -0.5, 0.4, "#ff8cc0", "#f0468f"), lw * 0.75);
    bogen(c, "rgba(255,255,255,.85)", 0.1, 0.98, -0.26, 1.34, -0.3, 1.56, -0.1);
    streusel(c, [[0.52, -0.1, 0.6], [0.86, 0.02, -0.7], [1.2, -0.04, 0.3], [1.5, 0.12, -0.4], [0.3, 0.12, 0.1], [-0.7, 0.1, 0.8]]);
    foermchen(c, -1.04, 0.32, -0.46, -0.82, 0.12, 0.08, 5, "#fff3c4", "#ffc83d", lw * 0.85);
    const W = [[-0.36 + w * 0.4, -0.46, 0.8, 0.42], [-0.36 + w, -0.8, 0.5, 0.36]]; aussen(c, lw, ...W.map(q => () => WULST(c, ...q))); W.forEach(q => wulst(c, ...q, "#ffffff", "#cfc0f0", lw * 0.55));
    kirsche(c, -0.36 + w, -1.06, 0.24, t, lw);
    fi(c, () => KBODEN(c), "#7a3f22", lw);
  },
  // Zuckerperlen kullern, Streusel tanzen darüber
  spur(c, pts, r) {
    jeder(c, pts, 3, 0, (a, g, p) => { const z = zufall(p.id, 6), R = r * (0.18 + z * 0.06) * g; c.translate(-p.dir * a * r * (0.4 + z), 0); const y = -R - Math.abs(Math.sin(a * 7 + z)) * r * 0.7 * (1 - a); c.fillStyle = INK; circ(c, 0, y, R + 1.5); c.fill(); c.fillStyle = BUNT[p.id % 5]; circ(c, 0, y, R); c.fill(); c.fillStyle = "#fff"; circ(c, -R * 0.35, y - R * 0.35, R * 0.3); c.fill(); });
    jeder(c, pts, 4, 1, (a, g, p) => { const z = zufall(p.id, 7); krume(c, -r * (0.2 + Math.sin(a * Math.PI) * (0.5 + z * 0.5)), z * 6 + a * 8 * p.dir, r * 0.18 * g, r * 0.22 * g, BUNT[(p.id >> 2) % 5]); });
  },
};
export const varianten = [A, B, C];
