// Schuh "lava": Vulkanstiefel, der Schaft ist der Kegel; Rauch steigt, alle 2,4 s spuckt der Krater Funken
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const STEIN = "#8f82ba", FACETTE = "#b9add9", STEINTIEF = "#62568c", GLUT = "#ff5a1f", ORANGE = "#ff9420", GELB = "#ffe25a", KERN = "#fff3a0", ROT = "#c92a1c";
const fi = (c, bau, farbe, w) => { bau(c); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(c); c.clip(); fn(); c.restore(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/** Geschlossene Form: [x, y] = Linie, [qx, qy, x, y] = Bogen */
const form = (...pts) => c => { c.beginPath(); pts.forEach(p => (p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p))); c.closePath(); };
const oval = (x, y, a, b) => c => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); };
const hexe = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => { const y = hexe(b); return `rgb(${hexe(a).map((v, i) => Math.round(v + (y[i] - v) * u)).join(",")})`; };

// Kegel mit gezacktem Kraterrand, läuft unten in die Stiefelkappe aus
const berg = form([-1.18, 0.6], [-0.98, 0.0, -0.86, -0.92], [-0.7, -0.6], [-0.54, -0.72], [-0.4, -0.46], [0.0, -0.5], [0.16, -0.92], [0.38, -0.66], [0.46, -0.24, 0.86, -0.16], [1.7, -0.16, 1.86, 0.6]);
// Lavastrom: quillt durch die Scharte, wird breiter und endet in drei Zungen, w = Atmen der Enden
const lava = w => form([-0.36, -0.64], [-0.2, -0.78, 0.0, -0.66], [0.1, -0.3, 0.62, -0.2], [1.2, -0.24, 1.5, 0.0], [1.66, 0.16 + w, 1.52, 0.22 + w], [1.38, 0.24 + w, 1.3, 0.08],
  [1.2, 0.0, 1.14, 0.12], [1.12, 0.42 - w, 0.96, 0.42 - w], [0.78, 0.42 - w, 0.76, 0.14], [0.66, 0.0, 0.5, 0.06], [0.44, 0.22 + w, 0.3, 0.2 + w], [0.14, 0.18 + w, 0.12, -0.06], [-0.1, -0.36, -0.36, -0.64]);
const BROCKEN = [[-1.18, -1.1, -0.52, -0.4], [-0.36, -0.42, 0.32, 0.24], [0.4, 0.46, 1.0, 1.1], [1.2, 1.12, 1.76, 1.9]].map(([a, b, d, e]) => form([a, 0.56], [b, 0.46], [d, 0.44], [e, 0.6], [e - 0.06, 0.86], [a + 0.05, 0.86]));
const fuge = form([-1.1, 0.5], [1.8, 0.5], [1.8, 0.82], [-1.1, 0.82]);
const FACETTEN = [form([-1.2, -1.0], [-0.7, -0.7], [-0.72, -0.3], [-1.2, 0.0]), form([1.42, -0.2], [1.7, 0.2], [1.6, 0.5], [2, 0.5], [2, -0.2])];
const RISSE = [[[-1.1, 0.0], [-0.72, -0.14], [-0.5, 0.16], [-0.06, 0.14]], [[-0.5, 0.16], [-0.6, 0.5]]];

/** Ast als Keil: unten herum versetzt zurück, Ende spitz */
const keil = (pts, b) => form(...pts.map(([x, y], i) => [x, y - b * (1 - i / (pts.length - 1))]), ...pts.slice(0, -1).map(([x, y], i) => [x, y + b * (1 - i / (pts.length - 1))]).reverse());
const AESTE = [[0.2, INK], [0.13, GLUT], [0.06, KERN]].map(([b, f]) => [RISSE.map(r => keil(r, b)), f]);
/** Weg des Stroms vom Krater zur Kappe: Punkt bei u = 0..1 */
const FLUSS = u => [-0.2 + 0.5 * u * (1 - u) + 1.65 * u * u, -0.66 * (1 - u) ** 2 - 0.3 * u * (1 - u) + 0.06 * u * u];

const SCHOLLE = form([-1.1, -0.2], [-0.3, -0.75], [0.8, -0.6], [1.2, 0.2], [0.3, 0.75], [-0.8, 0.6]);
/** Ballen steigen aus dem Krater, wachsen, ziehen nach hinten und lösen sich auf; unten vom Feuer angeleuchtet */
function rauch(c, t, lw) {
  const ballen = [0, 1, 2, 3].map(i => { const u = (t * 0.45 + i / 4) % 1; return [-0.38 - 0.5 * u * u + 0.1 * Math.sin(u * 5 + i * 2), -0.88 - 0.48 * u, 0.15 + 0.13 * Math.sin(Math.min(1, u * 1.25) * Math.PI), u]; });
  [[lw * 1.2, "#fff"], [lw * 0.5, INK]].forEach(([e, f]) => ballen.forEach(([x, y, g]) => fi(c, k => circ(k, x, y, g + e), f)));
  const glimm = verlauf(c, -1.32, -0.98, "#8f84b6", "#ff8a3c");
  ballen.forEach(([x, y, g]) => fi(c, k => circ(k, x, y, g), glimm));
  ballen.forEach(([x, y, g, u]) => { if (u > 0.3) fi(c, k => circ(k, x - g * 0.25, y - g * 0.3, g * 0.45), "#b9afd8"); });
}
/** Ausbruch: 0..1 über 0,8 s, sonst 0 */
const ausbruch = t => { const u = (t % 2.4 - 0.5) / 0.8; return u > 0 && u < 1 ? u : 0; };
const FUNKEN = [[-0.9, 0.6, 0.1, 0.12], [-0.4, 1.1, 0.15, 0], [0.3, 0.8, 0.1, 0.2], [0.7, 1.1, 0.13, 0.06], [1.5, 0.75, 0.11, 0]];
function funken(c, u, lw) {
  if (!u) return;
  const da = FUNKEN.map(([vx, h, g, s]) => { const k = Math.max(0, (u - s) / (1 - s)); return [-0.3 + vx * k, -0.6 - h * 3.4 * k * (1 - k), g * Math.min(1, (1 - k) * 3)]; });
  [[lw * 0.45, INK], [0, ORANGE], [-0.05, KERN]].forEach(([e, f]) => da.forEach(([x, y, g]) => { if (g + e > 0) fi(c, k => circ(k, x, y, g + e), f); }));
}
/** Tropfen an der mittleren Zunge: Hals streckt sich, reißt, der Tropfen fällt lang gezogen; alle 1,8 s */
function tropf(t) {
  const u = (t % 1.8) / 1.8, zug = Math.min(1, u / 0.6), f = Math.max(0, u - 0.6) / 0.24, X = 0.96, g = 0.06 + 0.1 * zug, y = 0.3 + 0.22 * zug * zug + 0.3 * f * f;
  if (f > 1) return null;
  const oben = f ? y - g * (2 + f) : 0.24, hals = f ? 0.01 : 0.13 - 0.07 * zug;
  return form([X - hals, oben], [X - hals, y - g, X - g, y], [X - g, y + g * 1.2, X, y + g * 1.2], [X + g, y + g * 1.2, X + g, y], [X + hals, y - g, X + hals, oben]);
}

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Farbe beim Abkühlen: hellgelb, orange, rot, Stein */
const kuehl = u => (u < 0.42 ? mix(KERN, ORANGE, u / 0.42) : u < 0.7 ? mix(ORANGE, ROT, (u - 0.42) / 0.28) : mix(ROT, STEIN, Math.min(1, (u - 0.7) / 0.18)));

export const varianten = [{
  idee: "Vulkanstiefel spuckt Funken und Lava",
  outline: s => [berg, ...BROCKEN].map(bau => () => bau(s.c)),
  draw(s, t = 0, lw) {
    const c = s.c, w = 0.04 * Math.sin(t * 2.4), p = 0.5 + 0.5 * Math.sin(t * 3.2), a = ausbruch(t), strom = lava(w), tropfen = tropf(t);
    rauch(c, t, lw);
    fi(c, oval(-0.34, -0.68, 0.46, 0.27 + 0.2 * Math.sin(a * Math.PI)), mix(ORANGE, KERN, Math.max(p * 0.6, Math.sin(a * Math.PI))), lw * 0.7);
    funken(c, a, lw);
    fi(c, berg, verlauf(c, -0.9, 0.6, STEIN, STEINTIEF), lw);
    clip(c, berg, () => { FACETTEN.forEach(f => fi(c, f, FACETTE)); AESTE.forEach(([aeste, f]) => aeste.forEach(k => fi(c, k, f))); });
    berg(c); stroke(c, lw);
    // Strom und Tropfen erst umranden, dann füllen: der Hals wächst ohne Naht aus der Zunge
    const heiss = verlauf(c, -0.8, 0.4, ORANGE, GLUT), teile = tropfen ? [strom, tropfen] : [strom];
    teile.forEach(f => { f(c); stroke(c, lw); }); teile.forEach(f => fi(c, f, heiss));
    const kern = () => clip(c, strom, () => { // heißer Kern, darauf treiben dunkle Krustenschollen hinab
      c.beginPath(); for (let u = 0; u <= 1; u += 0.1) c.lineTo(...FLUSS(u * 0.88)); c.strokeStyle = GELB; c.lineWidth = 0.15 + 0.05 * p; c.stroke();
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.22 + 0.2 + i / 3) % 1, [x, y] = FLUSS(u), [x2, y2] = FLUSS(u + 0.02), g = 0.17 * Math.min(1, u * 5, (1 - u) * 5) + 0.001;
        c.save(); c.translate(x, y + (i % 2 ? 0.07 : -0.03)); c.rotate(Math.atan2(y2 - y, x2 - x)); c.scale(g, g); fi(c, SCHOLLE, "#5b2a3c"); c.restore();
      }
    });
    kern();
    // Sohle: kantige Basaltbrocken, dazwischen glühen die Fugen
    fuge(c); stroke(c, lw * 1.5); fi(c, fuge, mix(ORANGE, KERN, p));
    BROCKEN.forEach(f => fi(c, f, "#7468a0", lw * 0.45));
    [[-1.04, 0.3], [-0.24, 0.3], [0.56, 0.26], [1.26, 0.26]].forEach(([x, b]) => fi(c, form([x, 0.55], [x + b, 0.53], [x + b - 0.08, 0.63], [x + 0.04, 0.65]), FACETTE));
    if (tropfen) { c.save(); c.beginPath(); c.rect(0.6, 0.3, 0.7, 0.7); c.clip(); teile.forEach(f => { f(c); stroke(c, lw * 0.8); }); c.restore(); teile.forEach(f => fi(c, f, heiss)); kern(); }
  },
  // Lavatropfen am Boden kühlen ab und zerfallen zu Steinchen, vorn hüpfen Funken
  spur(c, pts, r) {
    c.save(); const da = pts.filter(p => p.age < 0.5 && p.id % 3 === 0).map(p => {
      const u = p.age / 0.5, g = r * (0.2 + 0.16 * zufall(p.id)) * p.k * (u > 0.75 ? (1 - u) * 4 : 1);
      return { x: p.x, y: p.y - g * 0.7, g, u };
    }).filter(p => p.g > 0.6);
    da.forEach(p => fi(c, oval(p.x, p.y, p.g * 1.4 + 2, p.g + 2), INK)); da.forEach(p => fi(c, oval(p.x, p.y, p.g * 1.4, p.g), kuehl(p.u)));
    da.forEach(p => { if (p.u < 0.65) fi(c, oval(p.x - p.g * 0.4, p.y - p.g * 0.35, p.g * 0.45, p.g * 0.2), "#fffbe0"); });
    pts.forEach(p => { if (p.id % 7 || p.age > 0.32) return; const u = p.age / 0.32; fi(c, k => circ(k, p.x - p.dir * u * 6, p.y - 6 - Math.sin(u * Math.PI) * r * 0.6, 3 * (1 - u * 0.6) * p.k), GELB); c.lineWidth = 1.4; c.strokeStyle = ROT; c.stroke(); });
    c.restore();
  },
}];
