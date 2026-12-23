// Schuh "lava": Vulkanstiefel aus dunklem Gestein mit glühenden Rissen und Mini-Krater am Schaft
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const STEIN = "#4a4260", STEINHELL = "#75698f", STEINTIEF = "#2c2641", GLUT = "#ff5a1f", ORANGE = "#ff9420", GELB = "#ffe25a", ROT = "#c92a1c";
const fi = (c, bau, farbe, w) => { bau(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const strich = (c, farbe, w, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
const eck = (c, pts, rad = 0.1) => { const n = pts.length, a = pts[n - 1], b = pts[0]; c.beginPath(); c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; c.arcTo(p[0], p[1], q[0], q[1], p[2] ?? rad); }); c.closePath(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const mix = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join(",")})`; };
const lid = (t, runde = 2.8, ab = 1.9) => { const u = (t % runde) - ab; return u > 0 && u < 0.28 ? Math.sin(u / 0.28 * Math.PI) : 0; };

/** Glühender Riss in drei Lagen, die Glut wandert als Puls hindurch */
function riss(c, pts, t, ph, g = 1) {
  const p = 0.5 + 0.5 * Math.sin(t * 2.6 + ph);
  strich(c, ROT, 0.24 * g, pts); strich(c, mix(GLUT, ORANGE, p), 0.16 * g, pts); strich(c, mix(ORANGE, "#fff3a0", p), (0.05 + 0.03 * p) * g, pts);
}
/** Rauchwölkchen steigt aus dem Krater */
function rauch(c, x, y, t, n = 2) { for (let i = 0; i < n; i++) { const u = (t / 1.8 + i / n) % 1; c.globalAlpha = 0.65 * Math.sin(u * Math.PI); fi(c, () => circ(c, x + Math.sin(u * 5 + i) * 0.09, y - u * 0.34, 0.07 + u * 0.09), "#d9d2ea"); } c.globalAlpha = 1; }

// ---- A: hoher Felsstiefel, Krater oben ----
const stiefelA = c => eck(c, [[-1.14, 0.86], [-1.08, -0.1], [-0.94, -0.75], [-1.06, -1.2, 0.05], [-0.78, -0.98], [-0.48, -1.08], [-0.14, -0.94], [0.24, -1.2, 0.05], [0.2, -0.66], [0.62, -0.4], [1.2, -0.36], [1.68, -0.08], [1.94, 0.42], [1.9, 0.86]], 0.1);
const kraterA = c => { c.beginPath(); c.ellipse(-0.41, -1.16, 0.62, 0.26, 0, 0, TAU); };

// ---- B: Vulkankegel, Lava fließt über den Rist bis zur Spitze ----
const bergB = c => { c.beginPath(); c.moveTo(-1.16, 0.84); c.quadraticCurveTo(-0.98, 0.1, -0.76, -1.12); c.quadraticCurveTo(-0.4, -1.02, 0.02, -1.14); c.quadraticCurveTo(0.22, -0.4, 0.76, -0.2); c.quadraticCurveTo(1.6, -0.16, 1.82, 0.2); c.quadraticCurveTo(2.0, 0.5, 1.92, 0.84); c.closePath(); };
const lavaB = (c, w) => { c.beginPath(); c.moveTo(-0.84, -1.12); c.quadraticCurveTo(-0.82, -1.4, -0.38, -1.38); c.quadraticCurveTo(0.12, -1.38, 0.16, -1.1); c.quadraticCurveTo(0.3, -0.5, 0.82, -0.34); c.quadraticCurveTo(1.7, -0.3, 1.92, 0.12); c.quadraticCurveTo(2.0, 0.3, 1.96, 0.44 + w); c.quadraticCurveTo(1.86, 0.6 + w, 1.76, 0.42 + w); c.quadraticCurveTo(1.7, 0.14, 1.5, 0.16); c.quadraticCurveTo(1.34, 0.2, 1.34, 0.42 - w); c.quadraticCurveTo(1.22, 0.62 - w, 1.1, 0.4 - w); c.quadraticCurveTo(1.06, 0.06, 0.8, 0.08); c.quadraticCurveTo(0.6, 0.1, 0.58, 0.24 + w); c.quadraticCurveTo(0.46, 0.4 + w, 0.36, 0.2 + w); c.quadraticCurveTo(0.28, -0.3, -0.06, -0.52); c.quadraticCurveTo(-0.18, -0.6, -0.2, -0.42 - w); c.quadraticCurveTo(-0.32, -0.2 - w, -0.44, -0.44 - w); c.quadraticCurveTo(-0.46, -0.84, -0.6, -0.82); c.quadraticCurveTo(-0.8, -0.86, -0.84, -1.12); c.closePath(); };

// ---- C: Steinbrocken auf flüssiger Sohle, ein Lavatropfen guckt aus dem Krater ----
const BROCKEN = [
  [[-1.1, 0.42], [-1.12, -0.26], [-0.56, -0.36], [-0.4, 0.42]], [[-0.18, 0.42], [-0.34, -0.36], [0.28, -0.52], [0.66, -0.42], [0.56, 0.42]], [[0.78, 0.42], [0.9, -0.38], [1.4, -0.32], [1.84, 0.02], [1.94, 0.42]],
  [[-1.08, -0.38], [-1.06, -0.86], [-0.5, -0.76], [-0.5, -0.46]], [[-0.37, -0.48], [-0.36, -0.78], [0.24, -0.88], [0.26, -0.62]],
];
const kernC = c => eck(c, [[-1.08, 0.6], [-1.0, -0.76], [0.14, -0.76], [0.22, -0.5], [1.36, -0.26], [1.84, 0.2], [1.88, 0.6]], 0.1);
const sohleC = (c, t) => { const w = i => 0.05 * Math.sin(t * 2.6 + i * 1.7); c.beginPath(); c.moveTo(-1.14, 0.36); c.lineTo(1.94, 0.36); c.quadraticCurveTo(2.04, 0.6, 1.9, 0.76 + w(0)); [[1.3, 0.62, 0], [0.75, 0.8, 1], [0.2, 0.62, 2], [-0.3, 0.8, 3], [-0.8, 0.64, 4]].forEach(([x, y, i]) => c.quadraticCurveTo(x + 0.3, 0.98 - (y < 0.7 ? 0 : 0.3) + w(i), x, y + w(i) * 0.4)); c.quadraticCurveTo(-1.02, 0.96, -1.14, 0.7); c.closePath(); };
const tropfC = (c, h) => { c.beginPath(); c.moveTo(-0.92, -0.6); c.lineTo(-0.9, -1.1 + h); c.quadraticCurveTo(-0.84, -1.56 + h, -0.4, -1.56 + h); c.quadraticCurveTo(0.04, -1.56 + h, 0.08, -1.1 + h); c.lineTo(0.1, -0.6); c.closePath(); };

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Farbe beim Abkühlen: hellgelb, orange, rot, Stein */
const kuehl = u => u < 0.42 ? mix("#fff3a0", ORANGE, u / 0.42) : u < 0.7 ? mix(ORANGE, ROT, (u - 0.42) / 0.28) : mix(ROT, STEIN, Math.min(1, (u - 0.7) / 0.18));
/** Tropfen fällt kurz, wird zur flachen Pfütze und kühlt zu Stein ab */
function tropfen(c, p, r, z) {
  const u = p.age / 0.5, fall = Math.min(1, u / 0.2), g = r * (0.27 + 0.17 * z) * p.k * (u > 0.8 ? 1 - (u - 0.8) * 3 : 1), b = g * (0.8 + 0.55 * fall), h = g * (1.1 - 0.45 * fall), y = p.y - h * 0.6 - (1 - fall) * r * 0.4;
  c.globalAlpha = Math.min(1, (1 - u) * 5); fi(c, () => { c.beginPath(); c.ellipse(p.x, y, b, h, 0, 0, TAU); }, kuehl(u)); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  fi(c, () => { c.beginPath(); c.ellipse(p.x - b * 0.3, y - h * 0.35, b * 0.28, h * 0.2, 0, 0, TAU); }, u < 0.72 ? "#fff8d0" : STEINHELL); c.globalAlpha = 1;
}

export const varianten = [
  {
    idee: "Hoher Felsstiefel mit Glutrissen",
    outline: s => { const c = s.c; return [() => kraterA(c), () => stiefelA(c)]; },
    draw(s, t = 0, lw) {
      const c = s.c, bl = (t * 0.7) % 1;
      fi(c, () => kraterA(c), GLUT, lw); fi(c, () => { c.beginPath(); c.ellipse(-0.41, -1.16, 0.46, 0.13, 0, 0, TAU); }, GELB);
      fi(c, () => circ(c, -0.5 + 0.2 * Math.sin(Math.floor(t * 0.7) * 2.3), -1.16 - bl * 0.2, 0.15 * Math.sin(bl * Math.PI)), "#fff3a0");
      rauch(c, -0.4, -1.26, t);
      fi(c, () => stiefelA(c), verlauf(c, -1.2, 0.8, STEIN, STEINTIEF), lw);
      clip(c, () => stiefelA(c), () => {
        c.fillStyle = STEINHELL; [[[-1.1, -1.3], [-0.7, -1.08], [-0.66, -0.3], [-1.2, -0.1]], [[0.3, -0.7], [1.2, -0.4], [1.1, -0.1], [0.5, -0.2]], [[1.2, -0.4], [1.8, -0.05], [1.5, 0.1]]].forEach(p => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); c.fill(); });
        riss(c, [[-0.32, -1.1], [-0.42, -0.72], [-0.12, -0.36], [-0.3, 0.08], [0.02, 0.44], [-0.1, 0.9]], t, 0, 1.15); riss(c, [[-0.3, 0.08], [-0.76, 0.24], [-1.2, 0.12]], t, -1); riss(c, [[-0.12, -0.36], [0.36, -0.2], [0.72, 0.1], [1.12, 0.08], [1.4, 0.4], [2, 0.36]], t, -1.6, 1.1); riss(c, [[0.72, 0.1], [0.66, 0.5], [0.86, 0.9]], t, -2.4);
      });
      stiefelA(c); stroke(c, lw);
    },
    spur(c, pts, r) { c.save(); pts.forEach(p => { if (p.id % 5 === 0 && p.age < 0.5) tropfen(c, p, r, zufall(p.id)); }); c.restore(); },
  },
  {
    idee: "Vulkankegel, Lava fließt zur Spitze",
    outline: s => { const c = s.c; return [() => bergB(c), () => lavaB(c, 0)]; },
    draw(s, t = 0, lw) {
      const c = s.c, w = 0.05 * Math.sin(t * 2.4);
      rauch(c, -0.36, -1.3, t);
      fi(c, () => bergB(c), verlauf(c, -1.1, 0.8, STEIN, STEINTIEF), lw);
      clip(c, () => bergB(c), () => { c.fillStyle = STEINHELL; c.beginPath(); c.moveTo(-0.8, -1.1); c.lineTo(-0.62, -0.7); c.lineTo(-0.82, 0.1); c.lineTo(-1.2, 0.5); c.closePath(); c.fill(); riss(c, [[-1.2, 0.5], [-0.74, 0.3], [-0.42, 0.5], [0, 0.4], [0.24, 0.56]], t, 0); });
      bergB(c); stroke(c, lw);
      fi(c, () => lavaB(c, w), verlauf(c, -1.3, 0.5, GELB, GLUT), lw);
      clip(c, () => lavaB(c, w), () => {
        // helle Fladen wandern mit dem Strom hinab
        for (let i = 0; i < 4; i++) { const u = (t * 0.32 + i / 4) % 1, v = 1 - u, x = v * v * -0.3 + 2 * v * u * 0.1 + u * u * 1.8, y = v * v * -1.2 + 2 * v * u * -0.25 + u * u * 0.02; c.save(); c.translate(x, y); c.rotate(1.1 - u); c.globalAlpha = Math.sin(u * Math.PI); fi(c, () => { c.beginPath(); c.ellipse(0, 0, 0.2, 0.09, 0, 0, TAU); }, "#fff3a0"); c.restore(); }
      });
      c.beginPath(); c.moveTo(-0.64, -1.18); c.quadraticCurveTo(-0.58, -1.28, -0.4, -1.27); c.strokeStyle = "#fff"; c.lineWidth = 0.09; c.stroke();
    },
    // Lavaband am Boden, das hinten zu Steinchen zerfällt
    spur(c, pts, r) {
      c.save(); c.lineCap = "round"; const d = pts.filter(p => p.age < 0.5 && p.id % 2 === 0);
      [[2, INK], [0, null]].forEach(([e, f]) => d.forEach(p => { const u = p.age / 0.5; if (u > 0.68 && p.id % 6) return; const g = r * (u > 0.68 ? 0.24 : 0.2 + 0.07 * Math.sin(p.id * 1.3)) * p.k * (u > 0.75 ? (1 - u) * 4 : 1); if (g < 0.5) return; c.fillStyle = f || kuehl(u); c.beginPath(); c.ellipse(p.x, p.y - g * 0.7, g * 1.35 + e, g + e, 0, 0, TAU); c.fill(); }));
      pts.forEach(p => { if (p.id % 7 || p.age > 0.32) return; const u = p.age / 0.32; fi(c, () => circ(c, p.x - p.dir * u * 6, p.y - 6 - Math.sin(u * Math.PI) * r * 0.6, 2.6 * (1 - u * 0.6)), GELB); c.lineWidth = 1.2; c.strokeStyle = ROT; c.stroke(); }); c.restore();
    },
  },
  {
    idee: "Lavatropfen guckt aus dem Krater",
    outline: s => { const c = s.c; return [() => tropfC(c, 0.06), () => sohleC(c, 0), ...BROCKEN.map(b => () => eck(c, b, 0.14))]; },
    draw(s, t = 0, lw) {
      const c = s.c, h = 0.05 + 0.05 * Math.sin(t * 2.4), zu = lid(t), p = 0.5 + 0.5 * Math.sin(t * 2.4), bl = Math.sin(t * 1.3) * 0.04;
      fi(c, () => tropfC(c, h), verlauf(c, -1.5, -0.9, GELB, ORANGE), lw);
      [-0.52, -0.1].forEach(x => { if (zu > 0.6) strich(c, INK, 0.07, [[x - 0.13, -1.14 + h], [x + 0.13, -1.14 + h]]); else { fi(c, () => { c.beginPath(); c.ellipse(x, -1.16 + h, 0.19, 0.22 * (1 - zu * 0.6), 0, 0, TAU); }, "#fff", lw * 0.4); fi(c, () => circ(c, x + 0.05 + bl, -1.15 + h, 0.115), INK); fi(c, () => circ(c, x + 0.01 + bl, -1.2 + h, 0.045), "#fff"); } });
      fi(c, () => sohleC(c, t), verlauf(c, 0.36, 0.86, GELB, GLUT), lw);
      fi(c, () => kernC(c), mix(GLUT, GELB, p * 0.6));
      BROCKEN.forEach((b, i) => { const d = i > 2 ? 0 : 0.02 * Math.sin(t * 2.4 - i); c.save(); c.translate(0, d); const f = () => eck(c, b, 0.14); fi(c, f, verlauf(c, -1, 0.5, STEINHELL, STEINTIEF), lw * 0.55); strich(c, "rgba(255,255,255,.4)", 0.08, [[b[1][0] + 0.17, b[1][1] + 0.2], [b[1][0] + 0.34, b[1][1] + 0.17]]); c.restore(); });
    },
    // Trittsteine: dunkle Platte mit glühendem Rand, der ausgeht
    spur(c, pts, r) {
      c.save(); c.lineJoin = "round"; pts.forEach(p => { if (p.id % 6 || p.age >= 0.5) return; const u = p.age / 0.5, z = zufall(p.id), b = r * (0.42 + 0.14 * z) * p.k * Math.min(1, 0.5 + u * 4), h = r * 0.3 * p.k; c.globalAlpha = Math.min(1, (1 - u) * 4); const f = () => eck(c, [[p.x - b, p.y + 1], [p.x - b * 0.7, p.y - h], [p.x + b * 0.5, p.y - h * (0.8 + 0.4 * z)], [p.x + b, p.y + 1]], 2);
        f(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = kuehl(u); c.stroke(); fi(c, f, mix(ORANGE, STEIN, Math.min(1, u * 1.8))); c.globalAlpha *= 1 - u; fi(c, () => circ(c, p.x + z * 5, p.y - h - 4 - u * r * 0.6, 2.4 * (1 - u)), GELB); }); c.restore();
    },
  },
];
