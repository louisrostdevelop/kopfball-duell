// Schuh "lava": Vulkanstiefel, aus dem Krater am Schaft fließt Lava über den Rist bis zur Spitze
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const STEIN = "#5b5177", FACETTE = "#8b7dab", STEINTIEF = "#342c4e", GLUT = "#ff5a1f", ORANGE = "#ff9420", GELB = "#ffe25a", KERN = "#fff3a0", ROT = "#c92a1c";
const fi = (c, bau, farbe, w) => { bau(c); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(c); c.clip(); fn(); c.restore(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/** Geschlossene Form: [x, y] = Linie, [qx, qy, x, y] = Bogen */
const form = (...pts) => c => { c.beginPath(); pts.forEach(p => (p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p))); c.closePath(); };
const oval = (x, y, a, b) => c => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); };
const hexe = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => { const y = hexe(b); return `rgb(${hexe(a).map((v, i) => Math.round(v + (y[i] - v) * u)).join(",")})`; };

// Berg mit gezacktem Kraterrand und ausgestellter Ferse
const berg = form([-1.12, 0.6], [-1.02, 0.1, -0.94, -0.5], [-1.16, -1.22], [-0.92, -0.86], [-0.74, -0.96], [-0.52, -0.68], [-0.26, -0.8], [0.18, -1.16], [0.12, -0.8], [0.3, -0.36, 0.8, -0.26], [1.6, -0.2, 1.8, 0.2], [1.84, 0.6]);
const krater = oval(-0.48, -1.04, 0.62, 0.27);
// Lavastrom: Quelle im Krater, drei Zungen, w = Atmen der Enden
const lava = w => form([-0.2, -0.94], [-0.06, -1.26, 0.2, -1.12], [0.26, -0.6, 0.84, -0.4], [1.72, -0.34, 1.92, 0.08],
  [2.02, 0.26 + w, 1.88, 0.3 + w], [1.74, 0.32 + w, 1.68, 0.12], [1.56, -0.02, 1.46, 0.1], [1.42, 0.38 - w, 1.28, 0.38 - w], [1.12, 0.38 - w, 1.1, 0.1],
  [0.94, -0.08, 0.74, -0.02], [0.68, 0.18 + w, 0.54, 0.18 + w], [0.4, 0.16 + w, 0.36, -0.1], [0.24, -0.4, 0.06, -0.5], [-0.02, -0.36 - w, -0.14, -0.4 - w], [-0.28, -0.5, -0.2, -0.94]);
const STEINE = [-1.15, -0.37, 0.41, 1.19].map(x => c => { c.beginPath(); c.roundRect(x, 0.47, 0.64, 0.39, 0.15); });
const fuge = c => { c.beginPath(); c.roundRect(-1.12, 0.5, 2.94, 0.32, 0.12); };
const FACETTEN = [form([-1.2, -1.3], [-0.9, -0.86], [-0.72, -0.5], [-1.0, -0.2]), form([-0.74, -0.96], [-0.52, -0.68], [-0.56, -0.34]), form([-0.98, 0.3], [-0.74, 0.0], [-0.56, 0.42]), form([0.76, 0.08], [1.04, 0.14], [0.86, 0.36]), form([1.5, 0.22], [1.62, 0.16], [1.8, 0.42], [1.6, 0.4])];
// Risse als spitz zulaufende Äste: [Punkte], breit am Anfang
const RISSE = [[[-1.12, -0.12], [-0.72, -0.3], [-0.46, -0.02], [-0.06, -0.12], [0.24, 0.2], [0.62, 0.36]], [[-0.46, -0.02], [-0.38, 0.22], [-0.52, 0.4]], [[-0.06, -0.12], [-0.02, -0.3], [-0.14, -0.42]], [[0.24, 0.2], [0.1, 0.32], [0.16, 0.46]]];

/** Ast als Keil: unten herum versetzt zurück, Ende spitz */
const keil = (pts, b) => form(...pts.map(([x, y], i) => [x, y - b * (1 - i / (pts.length - 1))]), ...pts.slice(0, -1).map(([x, y], i) => [x, y + b * (1 - i / (pts.length - 1))]).reverse());
const AESTE = [[0.13, ROT], [0.075, null]].map(([b, f]) => [RISSE.map((r, i) => keil(r, i ? b * 0.8 : b)), f]);
const FLUSS = u => [0.28 * u * (1 - u) + 1.74 * u * u, -1.16 * (1 - u) ** 2 - 0.68 * u * (1 - u) - 0.14 * u * u];

const wolke = (x, y, g) => c => { c.beginPath(); c.arc(x, y, g, 0, TAU); c.arc(x + g * 0.95, y + 0.03, g * 0.75, 0, TAU); };
/** Zwei Wölkchen steigen versetzt aus dem Krater */
function rauch(c, t) {
  for (let i = 0; i < 2; i++) {
    const u = (t / 2.1 + 0.1 + i / 2) % 1, g = 0.14 * Math.min(1, u * 3, (1 - u) * 3), x = -0.76 + 0.32 * i + Math.sin(u * 5 + i) * 0.06, y = -1.08 - u * 0.42;
    if (g < 0.03) continue;
    wolke(x, y, g + Math.min(0.06, g * 0.5))(c); c.fillStyle = INK; c.fill(); fi(c, wolke(x, y, g), "#f1ecfa");
  }
}
/** Tropfen wächst an der mittleren Zunge und fällt zu Boden, alle 1,8 s */
function tropf(c, t, lw) {
  const u = (t % 1.8) / 1.8, g = 0.18 * Math.min(1, u / 0.55), f = Math.max(0, u - 0.6) / 0.22, y = 0.3 + 0.1 * Math.min(1, u / 0.6) + 0.36 * f * f;
  if (u < 0.08 || f > 1) return;
  fi(c, form([1.28 - g, y], [1.28 - g * 0.5, y - g, 1.28, y - g * 2.2], [1.28 + g * 0.5, y - g, 1.28 + g, y], [1.28 + g, y + g * 1.1, 1.28, y + g * 1.1], [1.28 - g, y + g * 1.1, 1.28 - g, y]), GELB, lw * 0.6);
}

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Farbe beim Abkühlen: hellgelb, orange, rot, Stein */
const kuehl = u => (u < 0.42 ? mix(KERN, ORANGE, u / 0.42) : u < 0.7 ? mix(ORANGE, ROT, (u - 0.42) / 0.28) : mix(ROT, STEIN, Math.min(1, (u - 0.7) / 0.18)));

export const varianten = [{
  idee: "Vulkanstiefel mit Krater und Lavastrom",
  outline: s => [krater, berg, lava(0), ...STEINE].map(bau => () => bau(s.c)),
  draw(s, t = 0, lw) {
    const c = s.c, w = 0.04 * Math.sin(t * 2.4), p = 0.5 + 0.5 * Math.sin(t * 2.6), strom = lava(w);
    fi(c, krater, GLUT, lw); fi(c, oval(-0.48, -0.94, 0.46, 0.17), mix(GELB, KERN, p)); rauch(c, t);
    fi(c, berg, verlauf(c, -1.1, 0.6, STEIN, STEINTIEF), lw);
    clip(c, berg, () => {
      FACETTEN.forEach(f => fi(c, f, FACETTE));
      AESTE.forEach(([aeste, f]) => aeste.forEach(a => fi(c, a, f || mix(ORANGE, KERN, p))));
    });
    berg(c); stroke(c, lw);
    fi(c, strom, verlauf(c, -1.2, 0.35, GELB, GLUT), lw);
    clip(c, strom, () => { // Glanzstreifen gleiten mit dem Strom hinab
      c.strokeStyle = KERN;
      for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; if (u < 0.08 || u > 0.92) continue; c.beginPath(); [0, 0.06, 0.12, 0.18].forEach(d => c.lineTo(...FLUSS(u * 0.84 + d - 0.02))); c.lineWidth = 0.11 * Math.sin(u * Math.PI) + 0.01; c.stroke(); }
    });
    // Sohle: runde Felsplatten, dazwischen glühen die Fugen
    fuge(c); stroke(c, lw * 1.5); fi(c, fuge, mix(ORANGE, GELB, p));
    STEINE.forEach(f => fi(c, f, "#6a5f8a", lw * 0.5));
    c.strokeStyle = "#a99bcb"; c.lineWidth = 0.08; c.beginPath(); [-0.99, -0.21, 0.57, 1.35].forEach(x => { c.moveTo(x, 0.59); c.lineTo(x + 0.2, 0.59); }); c.stroke();
    tropf(c, t, lw);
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
