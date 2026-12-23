// Schwimmflossen: A Taucherflosse, B Entenfuß, C Fisch, der den Fuß verschluckt. Spur: Tropfen und nasse Watschelabdrücke
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

// ---------- A: Taucherflosse. Das Blatt ist eine Fläche, die nach vorn immer stärker wabbelt ----------
const biege = (x, y, t) => { const u = Math.max(0, (x - 0.35) / 1.75); return [x - u * u * 0.06, y - u * u * (0.27 + 0.27 * Math.sin((t ?? 0.2) * 7 - u * 2.4 - (y + 0.5) * 0.5))]; };
const BLATT = (c, t) => {
  const p = [], q = (x, y) => p.push(biege(x, y, t));
  for (let i = 0; i <= 8; i++) q(0.2 + i * 0.225, -0.28 - (i / 8) ** 1.3 * 0.42);              // hintere Kante
  for (let i = 1; i < 18; i++) { const v = i / 18; q(2.0 + 0.16 * Math.abs(Math.sin(v * Math.PI * 3)) - v * 0.06, -0.7 + v * 1.52); }  // drei Bögen an der Spitze
  for (let i = 8; i >= 0; i--) q(0.2 + i * 0.215, 0.82);
  c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
};
const RIPPE = (c, y0, y1, t) => { for (let i = 0; i <= 8; i++) { const u = i / 8, [x, y] = biege(0.5 + u * 1.3, y0 + (y1 - y0) * u, t); i ? c.lineTo(x, y) : c.moveTo(x, y); } };
const TASCHE = c => { c.beginPath(); c.moveTo(-0.82, 0.84); c.quadraticCurveTo(-1.02, 0.8, -0.96, 0.5); c.quadraticCurveTo(-0.62, 0.36, -0.42, -0.3); c.quadraticCurveTo(-0.02, -0.52, 0.42, -0.34); c.quadraticCurveTo(0.74, 0.1, 0.52, 0.84); c.closePath(); };
const NEOPREN = c => { c.beginPath(); c.moveTo(-0.9, 0.78); c.quadraticCurveTo(-1.16, 0.74, -1.08, 0.3); c.quadraticCurveTo(-0.94, -0.1, -1.04, -0.92); c.quadraticCurveTo(-1.0, -1.14, -0.78, -1.12); c.lineTo(-0.16, -1.12); c.quadraticCurveTo(0.06, -1.1, 0.04, -0.88); c.quadraticCurveTo(0.0, -0.5, 0.3, -0.34); c.lineTo(0.3, 0.78); c.closePath(); };

// ---------- B: Entenfuß mit drei Zehen und Schwimmhaut, oben Flaum ----------
const ZEHEN = t => [[1.92, -0.6, 0], [2.2, 0.06, 0.8], [1.98, 0.68, 1.6]].map(([x, y, f]) => [x, y - 0.1 * Math.max(-0.6, Math.sin((t ?? 0.3) * 7 - f))]);
const ENTE = (c, t) => {
  const [a, b, d] = ZEHEN(t);
  c.beginPath(); c.moveTo(-0.8, -0.6); c.quadraticCurveTo(-0.66, 0.16, -1.1, 0.4); c.quadraticCurveTo(-1.42, 0.56, -1.2, 0.74); c.quadraticCurveTo(-0.9, 0.86, -0.4, 0.82); c.quadraticCurveTo(0.7, 0.86, 1.5, 0.84);
  c.lineTo(d[0] - 0.1, d[1] + 0.16); c.quadraticCurveTo(d[0] + 0.24, d[1] + 0.12, d[0] + 0.1, d[1] - 0.12); c.quadraticCurveTo(d[0] - 0.02, d[1] - 0.22, d[0] - 0.16, d[1] - 0.17); c.quadraticCurveTo(1.6, 0.44, b[0] - 0.16, b[1] + 0.17);
  c.quadraticCurveTo(b[0] + 0.2, b[1] + 0.14, b[0] + 0.12, b[1] - 0.06); c.quadraticCurveTo(b[0] + 0.02, b[1] - 0.22, b[0] - 0.18, b[1] - 0.15); c.quadraticCurveTo(1.62, -0.1, a[0] - 0.02, a[1] + 0.2);
  c.quadraticCurveTo(a[0] + 0.24, a[1] + 0.02, a[0] + 0.08, a[1] - 0.13); c.quadraticCurveTo(a[0] - 0.06, a[1] - 0.24, a[0] - 0.22, a[1] - 0.12); c.quadraticCurveTo(1.0, -0.2, 0.4, -0.22); c.quadraticCurveTo(-0.08, -0.26, -0.12, -0.7); c.closePath();
};
const FLAUM = (c, t) => {
  const w = 0.03 * Math.sin((t ?? 0) * 7 + 1); c.beginPath(); c.moveTo(-1.12, -0.52);
  [[-1.26, -0.86], [-1.08, -1.2], [-0.72, -1.34], [-0.3, -1.3], [0.06, -1.12], [0.2, -0.76], [0.02, -0.46], [-0.3, -0.34], [-0.68, -0.32], [-1.12, -0.52]].reduce(([px, py], [x, y]) => {
    const mx = (px + x) / 2, my = (py + y) / 2, dx = mx + 0.52, dy = my + 0.84, l = Math.hypot(dx, dy); c.quadraticCurveTo(mx + dx / l * 0.24 + w, my + dy / l * 0.24, x + w * (y < -0.8), y); return [x + w * (y < -0.8), y];
  }, [-1.12, -0.52]); c.closePath();
};

// ---------- C: Fisch, das Maul ist der Einstieg, die Schwanzflosse das Blatt ----------
const FISCH = c => { c.beginPath(); c.moveTo(-1.12, -0.62); c.quadraticCurveTo(-1.32, 0.2, -1.02, 0.66); c.quadraticCurveTo(-0.9, 0.84, -0.5, 0.84); c.lineTo(0.55, 0.84); c.quadraticCurveTo(1.1, 0.78, 1.42, 0.36); c.lineTo(1.36, 0.02); c.quadraticCurveTo(0.7, -0.24, 0.2, -0.66); c.closePath(); };
const MAUL = c => { c.beginPath(); c.ellipse(-0.45, -0.68, 0.78, 0.26, 0, 0, TAU); };
const schwanz = t => 0.22 * Math.sin((t ?? 0.1) * 7);
const HECK = (c, t) => { const a = schwanz(t), R = (x, y) => { const f = a * Math.min(1, (x - 1.1) * 1.1), dx = x - 1.2, dy = y - 0.2; return [1.2 + dx * Math.cos(f) + dy * Math.sin(f), 0.2 - dx * Math.sin(f) + dy * Math.cos(f)]; };
  c.beginPath(); c.moveTo(...R(1.12, 0.02)); c.quadraticCurveTo(...R(1.45, -0.1), ...R(1.62, -0.66)); c.quadraticCurveTo(...R(1.84, -0.98), ...R(2.12, -0.78)); c.quadraticCurveTo(...R(2.26, -0.3), ...R(1.86, 0.12)); c.quadraticCurveTo(...R(2.3, 0.4), ...R(2.14, 0.74)); c.quadraticCurveTo(...R(1.86, 0.92), ...R(1.62, 0.7)); c.quadraticCurveTo(...R(1.4, 0.46), ...R(1.12, 0.4)); c.closePath(); return R; };
const RUECKEN = (c, t) => { const w = 0.05 * Math.sin((t ?? 0) * 7 + 2); c.beginPath(); c.moveTo(0.22, -0.5); c.quadraticCurveTo(0.5 + w, -0.98, 0.94 + w, -0.86); c.quadraticCurveTo(0.8, -0.5, 1.08, -0.02); c.closePath(); };

// ---------- Spur ----------
const rest = p => Math.max(0, Math.min(1, (0.5 - p.age) * 4)) * p.k;
const TROPFEN = (c, x, y, g, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -g * 1.7); c.quadraticCurveTo(g * 1.05, -g * 0.5, g, g * 0.1); c.arc(0, g * 0.1, g, 0, Math.PI); c.quadraticCurveTo(-g * 1.05, -g * 0.5, 0, -g * 1.7); c.closePath(); c.restore(); };
function tropfen(c, pts, r, jede) {
  pts.forEach(p => {
    if (p.id % jede || p.age > 0.44) return; const n = Math.floor(p.id / jede), s = n * 7 % 5, u = p.age / 0.44, vx = -p.dir * (0.5 + s * 0.22), h = 0.62 + (n * 3 % 4) * 0.16;
    const x = p.x + vx * u * r, y = p.y - r * (0.12 + 4 * h * u * (1 - u)), g = r * (0.13 + s * 0.022) * (u > 0.8 ? (1 - u) * 5 : 1) * p.k; if (g < 0.4) return;
    c.save(); c.lineJoin = "round"; fi(c, () => TROPFEN(c, x, y, g, vx * (u - 0.5) * 0.9), "#5fd4ff", 0); stroke(c, r * 0.085); fi(c, () => circ(c, x - g * 0.3, y, g * 0.32), "#fff"); c.restore();
  });
}
// Nasser Abdruck, flach auf dem Boden: form zeichnet in Einheiten von r, Spitze nach +x
function abdruck(c, pts, r, jede, form) {
  pts.forEach(p => { if (p.id % jede) return; const a = rest(p); if (a <= 0) return; const links = Math.floor(p.id / jede) % 2;
    c.save(); c.translate(p.x, p.y + (links ? -0.1 : 0.12) * r); c.scale(p.dir * r * 1.15, r * 0.46); c.rotate(links ? -0.25 : 0.25); c.globalAlpha = a * 0.95; c.translate(0, 0.08); fi(c, () => form(c), "#1c5fa8"); c.translate(0, -0.2); fi(c, () => form(c), "#a5eaff"); c.restore(); });
}
const DRUCK_A = c => { c.beginPath(); c.ellipse(-0.75, 0, 0.32, 0.3, 0, 0, TAU); c.moveTo(-0.3, -0.24); c.lineTo(0.7, -0.62); c.quadraticCurveTo(1.05, -0.42, 0.82, -0.2); c.quadraticCurveTo(1.12, 0, 0.82, 0.2); c.quadraticCurveTo(1.05, 0.42, 0.7, 0.62); c.lineTo(-0.3, 0.24); c.closePath(); };
const DRUCK_B = c => { c.beginPath(); c.moveTo(-0.7, 0); c.lineTo(0.55, -0.85); c.quadraticCurveTo(0.8, -0.8, 0.7, -0.6); c.quadraticCurveTo(0.4, -0.3, 0.9, -0.14); c.quadraticCurveTo(1.1, 0, 0.9, 0.14); c.quadraticCurveTo(0.4, 0.3, 0.7, 0.6); c.quadraticCurveTo(0.8, 0.8, 0.55, 0.85); c.closePath(); };
const auge = (c, x, y, g, lw, zu) => { if (zu) return strich(c, INK, lw * 0.75, () => c.arc(x, y - g * 0.2, g * 0.8, 0.3, Math.PI - 0.3)); fi(c, () => circ(c, x, y, g), "#fff", lw * 0.7); fi(c, () => circ(c, x - g * 0.22, y + g * 0.06, g * 0.56), INK); fi(c, () => circ(c, x - g * 0.42, y - g * 0.2, g * 0.22), "#fff"); };

export const varianten = [
  { idee: "Taucherflosse, das breite Blatt wabbelt",
    outline: s => [() => TASCHE(s.c), () => NEOPREN(s.c)],
    draw(s, t, lw) {
      const c = s.c, blatt = () => BLATT(c, t), tasche = () => TASCHE(c), neo = () => NEOPREN(c); rand(c, lw, blatt);
      fi(c, blatt, grad(c, -1.0, 0.8, "#fff06a", "#ffb01c"), lw);
      clip(c, blatt, () => { [[-0.08, -0.16], [0.4, 0.36]].forEach(([a, b]) => strich(c, "#f07f12", 0.13, () => RIPPE(c, a, b, t))); strich(c, "#fff", 0.09, () => RIPPE(c, -0.2, -0.42, t)); }); blatt(); stroke(c, lw);
      fi(c, neo, grad(c, -1.1, 0.8, "#27c7d8", "#0c86b8"), lw);
      clip(c, neo, () => { c.fillStyle = "#fff"; c.fillRect(-1.2, -0.84, 1.4, 0.15); strich(c, "rgba(255,255,255,.7)", 0.09, () => { c.moveTo(-0.8, -0.5); c.quadraticCurveTo(-0.76, -0.28, -0.82, -0.08); }); }); neo(); stroke(c, lw);
      // Fersenriemen mit Schnalle, dann die Fußtasche
      clip(c, neo, () => { strich(c, INK, 0.38, () => { c.moveTo(-1.04, 0.22); c.quadraticCurveTo(-0.7, 0.22, -0.36, 0.06); }); strich(c, "#ff5a4f", 0.2, () => { c.moveTo(-1.04, 0.22); c.quadraticCurveTo(-0.7, 0.22, -0.36, 0.06); }); }); neo(); stroke(c, lw);
      fi(c, tasche, grad(c, -0.45, 0.85, "#ffdf45", "#ffab1a"), lw); clip(c, tasche, () => { c.fillStyle = "rgba(200,90,0,.35)"; c.fillRect(-1.1, 0.58, 1.9, 0.3); strich(c, "#fff", 0.1, () => { c.moveTo(-0.16, -0.24); c.quadraticCurveTo(0.1, -0.32, 0.3, -0.2); }); });
      fi(c, () => { c.beginPath(); c.roundRect(-0.42, 0.0, 0.3, 0.26, 0.08); }, "#ff5a4f", lw * 0.6);
      // Ein Tropfen löst sich von der Spitze
      const u = ((t ?? 0.3) * 0.9) % 1, [x, y] = biege(1.96, 0.78, t); if (u < 0.75) fi(c, () => TROPFEN(c, x, Math.min(0.85, y + 0.12 + u * u * 1.2), 0.13 * Math.min(1, u * 5), 0), "#d5f7ff", lw * 0.5);
    },
    spur(c, pts, r) { abdruck(c, pts, r, 11, DRUCK_A); tropfen(c, pts, r, 4); } },

  { idee: "Entenfuß mit Schwimmhaut und Flaum",
    outline: () => [],
    draw(s, t, lw) {
      const c = s.c, fuss = () => ENTE(c, t), flaum = () => FLAUM(c, t), z = ZEHEN(t);
      rand(c, lw, fuss, flaum); fi(c, fuss, grad(c, -0.5, 0.85, "#ff9a34", "#f4691c"), lw);
      clip(c, fuss, () => { z.forEach(([x, y], i) => strich(c, "#ffd873", 0.15, () => { c.moveTo(0.0, 0.06 + i * 0.16); c.quadraticCurveTo(0.9, -0.06 + i * 0.28, x - 0.06, y); })); c.fillStyle = "rgba(170,50,0,.3)"; c.fillRect(-1.4, 0.62, 3.0, 0.3); });
      fuss(); stroke(c, lw); fi(c, flaum, grad(c, -1.4, -0.3, "#fff6a8", "#ffd22e"), lw);
      strich(c, "#e8a800", 0.07, () => { [[-0.85, -0.72], [-0.42, -0.62], [-0.18, -0.9]].forEach(([x, y]) => { c.moveTo(x, y); c.quadraticCurveTo(x + 0.1, y + 0.14, x + 0.22, y); }); });
      strich(c, "#fff", 0.1, () => { c.moveTo(-1.0, -0.98); c.quadraticCurveTo(-0.9, -1.18, -0.7, -1.2); });
    },
    spur(c, pts, r) { abdruck(c, pts, r, 9, DRUCK_B); tropfen(c, pts, r, 5); } },

  { idee: "Fisch verschluckt den Fuß, Schwanz paddelt",
    outline: s => [() => FISCH(s.c), () => MAUL(s.c)],
    draw(s, t, lw) {
      const c = s.c, T = t ?? 0.4, heck = () => HECK(c, t), rue = () => RUECKEN(c, t), koerper = () => FISCH(c); rand(c, lw, heck, rue);
      fi(c, rue, "#ffc93c", lw); fi(c, heck, grad(c, -0.8, 0.8, "#ffd95a", "#ff9d1c"), lw);
      const R = HECK(c, t); strich(c, "#e07a00", 0.08, () => { [[1.55, 0.0, 1.88, -0.55], [1.55, 0.36, 1.86, 0.56]].forEach(([a, b, d, e]) => { c.moveTo(...R(a, b)); c.lineTo(...R(d, e)); }); });
      fi(c, koerper, grad(c, -0.6, 0.85, "#ff7d8e", "#ee3f6b"), lw);
      clip(c, koerper, () => { fi(c, () => { c.beginPath(); c.ellipse(-0.2, 0.98, 1.35, 0.42, 0, 0, TAU); }, "#ffd9cf"); strich(c, "#c9285a", 0.075, () => { [[0.42, 0.0], [0.82, 0.12], [0.62, 0.34]].forEach(([x, y]) => { c.moveTo(x, y - 0.13); c.quadraticCurveTo(x + 0.17, y, x, y + 0.13); }); }); });
      koerper(); stroke(c, lw); fi(c, () => MAUL(c), "#ff9aa6", lw); fi(c, () => { c.beginPath(); c.ellipse(-0.45, -0.66, 0.52, 0.1, 0, 0, TAU); }, "#7a1238");
      auge(c, -0.72, 0.0, 0.25, lw, T % 2.6 > 2.42); fi(c, () => circ(c, -0.98, 0.36, 0.09), "rgba(255,255,255,.45)");
      const f = 0.35 * Math.sin(T * 7 + 1); c.save(); c.translate(-0.12, 0.2); c.rotate(f); fi(c, () => { c.beginPath(); c.moveTo(0, -0.12); c.quadraticCurveTo(0.42, -0.2, 0.52, 0.12); c.quadraticCurveTo(0.3, 0.34, -0.02, 0.16); c.closePath(); }, "#ffc93c", lw * 0.7); c.restore();
    },
    // Pfützenringe, in denen ein Flossenabdruck steht, dazu Tropfen
    spur(c, pts, r) { pts.forEach(p => { if (p.id % 11) return; const a = rest(p), u = Math.min(1, p.age * 3); if (a <= 0) return; c.save(); c.globalAlpha = a; c.lineWidth = r * 0.12; c.strokeStyle = "#dff8ff"; c.beginPath(); c.ellipse(p.x, p.y, r * (0.5 + u * 0.8), r * (0.14 + u * 0.14), 0, 0, TAU); c.stroke(); c.restore(); }); abdruck(c, pts, r, 11, DRUCK_A); tropfen(c, pts, r, 6); } },
];
