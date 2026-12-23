// Wolkenschuh: A Nickerchen mit Nasenblase, B Schlafmütze, C Wolke in der Mondwiege
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const HELL = "#ffffff", SCH = "#c3d0ff", SCH2 = "#9fb0f2", ROSA = "#ff9cc2", BLAU = "#4a63d8", GOLD = "#ffd23f";
const fuell = (c, bau, f, w) => { bau(); c.fillStyle = f; c.fill(); stroke(c, w); };
const inForm = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const zufall = n => { const v = Math.sin(n * 73.3) * 5231.7; return v - Math.floor(v); };
const ballen = (c, l, dx = 0, dy = 0, dr = 0) => { c.beginPath(); l.forEach(([x, y, r]) => { c.moveTo(x + dx + r + dr, y + dy); c.arc(x + dx, y + dy, r + dr, 0, TAU); }); };
/** Bausch: eine Kontur um alle Ballen, Schattenbogen unten, Licht oben links */
function bausch(c, l, lw) {
  ballen(c, l); c.lineWidth = lw * 1.3; c.strokeStyle = INK; c.stroke(); ballen(c, l); c.fillStyle = SCH2; c.fill();
  inForm(c, () => ballen(c, l), () => { ballen(c, l, -0.03, -0.12); c.fillStyle = SCH; c.fill(); ballen(c, l, -0.07, -0.24, -0.02); c.fillStyle = HELL; c.fill(); });
}
/** Schlafendes Gesicht, atm = 0..1 Atemzug */
function gesicht(c, x, y, g, lw, atm) {
  c.save(); c.translate(x, y); c.fillStyle = ROSA; [[-0.46, 0.15], [0.46, 0.15]].forEach(([a, b]) => { c.beginPath(); c.ellipse(a * g, b * g, g * 0.17, g * 0.11, 0, 0, TAU); c.fill(); });
  c.strokeStyle = INK; c.lineWidth = Math.max(0.085, lw * 0.6); [-1, 1].forEach(s => { c.beginPath(); c.arc(s * g * 0.3, -g * 0.1, g * 0.17, 0.25, Math.PI - 0.25); c.stroke(); });
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, g * 0.24, g * (0.07 + atm * 0.035), g * (0.05 + atm * 0.075), 0, 0, TAU); c.fill(); c.restore();
}
const atem = t => 0.5 - 0.5 * Math.cos(t * TAU / 2.4);
const stern = (c, x, y, g, w = 0) => { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + w + k * Math.PI / 5, r = k % 2 ? g * 0.52 : g; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };

// ---------- Spur ----------
function woelkchen(c, x, y, g, a, farbe = HELL) {
  if (g < 1 || a <= 0) return; const l = [[-0.75, 0.12, 0.5], [0, -0.22, 0.68], [0.75, 0.1, 0.52]]; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(g, g);
  ballen(c, l); c.lineWidth = 3.2 / g; c.strokeStyle = "rgba(52,70,160,.95)"; c.stroke(); ballen(c, l); c.fillStyle = SCH; c.fill(); inForm(c, () => ballen(c, l), () => { ballen(c, l, -0.05, -0.22); c.fillStyle = farbe; c.fill(); }); c.restore();
}
const tupf = (c, x, y, g, a, f = HELL) => { if (g < 0.5 || a <= 0) return; c.save(); c.globalAlpha *= a; circ(c, x, y, g); c.lineWidth = 2.4; c.strokeStyle = "rgba(52,70,160,.9)"; c.stroke(); c.fillStyle = f; c.fill(); c.restore(); };
const jeder = (pts, n, fn, v = 0) => { for (let i = pts.length - 1; i >= 0; i--) if (pts[i].id % n === v && pts[i].age < 0.5) fn(pts[i], Math.round(pts[i].id / n), pts[i].age / 0.5); };

// ---------- A ----------
const WA = [[-0.76, 0.4, 0.42], [-0.08, 0.44, 0.4], [0.6, 0.44, 0.4], [1.44, 0.38, 0.44], [-0.82, -0.18, 0.38], [-0.2, -0.1, 0.46], [1.04, 0.08, 0.62], [0.42, 0.06, 0.4], [-0.5, -0.45, 0.3], [-0.82, -0.72, 0.31], [-0.4, -0.78, 0.3], [-0.02, -0.68, 0.29]];
const LOCH = c => { c.beginPath(); c.ellipse(-0.42, -1.05, 0.5, 0.25, 0, 0, TAU); };
const blase = (t = 0.9) => { const u = (t % 2.4) / 2.4; return u < 0.86 ? 0.08 + 0.26 * Math.sin(u / 0.86 * Math.PI / 2) : 0; };
const A = {
  idee: "Wolke hält ein Nickerchen, die Nasenblase wächst und platzt",
  outline: s => [() => ballen(s.c, WA), () => LOCH(s.c)],
  draw(s, t = 1.4, lw) {
    const c = s.c, a = atem(t), l = WA.map(([x, y, r], i) => [x, y, r + (i > 3 && i < 8 ? a * 0.03 : 0)]);
    fuell(c, () => LOCH(c), "#8497f2", lw * 0.8); bausch(c, l, lw);
    c.strokeStyle = SCH; c.lineWidth = 0.09; [[-0.36, 0.08, 0.3], [-0.62, -0.42, 0.24]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 3.6, 5.4); c.stroke(); });
    gesicht(c, 0.94, 0.1, 0.76, lw, a);
    const g = blase(t), bx = 1.36 + g * 0.8, by = 0.3 - g * 0.45; if (g) { circ(c, bx, by, g); c.fillStyle = "#8fe0ff"; c.fill(); stroke(c, lw * 0.5); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(bx - g * 0.35, by - g * 0.4, g * 0.26, g * 0.16, -0.7, 0, TAU); c.fill(); }
    else { const u = ((t % 2.4) / 2.4 - 0.86) / 0.14; c.fillStyle = "#35aef0"; for (let k = 0; k < 6; k++) { const w = k * TAU / 6; circ(c, 1.62 + Math.cos(w) * (0.3 + u * 0.22), 0.16 + Math.sin(w) * (0.3 + u * 0.22), 0.1 * (1 - u * 0.7)); c.fill(); } }
  },
  spur(c, pts, r) { jeder(pts, 6, (p, n, u) => {
    const x = p.x - p.dir * 4, y = p.y - 5 - u * 7 - (n % 2) * 3, h = u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45; if (u < 0.62) woelkchen(c, x, y, r * (0.34 + 0.2 * Math.min(1, u * 3)) * (u < 0.45 ? 1 : 1 - (u - 0.45) * 2.2), p.k);
    if (u > 0.42) for (let i = 0; i < 5; i++) { const w = i * TAU / 5 + n, f = (u - 0.42) * r * 1.5; tupf(c, x + Math.cos(w) * (5 + f), y + Math.sin(w) * (3 + f * 0.55), r * 0.17 * h, p.k); }
  }); },
};

// ---------- B: Schlafmütze ----------
const WB = [[-0.74, 0.36, 0.46], [-0.02, 0.44, 0.42], [0.74, 0.46, 0.4], [1.42, 0.38, 0.46], [-0.7, -0.06, 0.44], [0.3, 0.08, 0.7], [1.14, 0.06, 0.48]];
const muetze = (c, w = 0) => { c.beginPath(); c.moveTo(0.92, -0.42); c.quadraticCurveTo(0.72, -1.2, 0.02, -1.42); c.quadraticCurveTo(-0.72, -1.62, -1.12 + w, -0.88 + w * 0.3); c.quadraticCurveTo(-0.72, -1.06, -0.46, -0.9); c.quadraticCurveTo(-0.24, -0.72, -0.36, -0.36); c.closePath(); };
const krempe = c => { c.save(); c.translate(0.28, -0.44); c.rotate(-0.05); c.beginPath(); c.roundRect(-0.82, -0.17, 1.64, 0.34, 0.17); c.restore(); };
const B = {
  idee: "Schlafmütze auf, der Bommel pendelt beim Schnarchen",
  outline: s => [() => ballen(s.c, WB), () => muetze(s.c), () => krempe(s.c)],
  draw(s, t = 0, lw) {
    const c = s.c, a = atem(t), w = Math.sin(t * TAU / 2.4) * 0.1, bx = -1.14 + w, by = -0.74 + Math.abs(w) * -0.3;
    circ(c, bx, by, 0.23); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; c.stroke();
    bausch(c, WB.map(([x, y, r], i) => [x, y, r + (i > 3 ? a * 0.03 : 0)]), lw);
    const m = () => muetze(c, w), g = c.createLinearGradient(-0.6, -1.5, 0.6, -0.4); g.addColorStop(0, "#7f97ff"); g.addColorStop(1, BLAU); fuell(c, m, g, lw);
    inForm(c, m, () => { c.fillStyle = GOLD; [[0.34, -0.8, 0.17, 0.2], [-0.16, -1.1, 0.14, -0.2], [-0.62, -1.18, 0.1, 0.4]].forEach(z => { stern(c, ...z); c.fill(); }); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 0.09; c.beginPath(); c.moveTo(-0.3, -1.36); c.quadraticCurveTo(0.12, -1.32, 0.42, -1.06); c.stroke(); });
    m(); stroke(c, lw); fuell(c, () => krempe(c), "#fff", lw); c.fillStyle = SCH; c.beginPath(); c.ellipse(0.3, -0.36, 0.7, 0.05, -0.05, 0, TAU); c.fill();
    fuell(c, () => circ(c, bx, by, 0.23), GOLD, lw * 0.9); c.fillStyle = "#fff"; circ(c, bx - 0.07, by - 0.08, 0.06); c.fill();
    gesicht(c, 0.62, 0.2, 0.86, lw, a);
  },
  spur(c, pts, r) {
    jeder(pts, 7, (p, n, u) => woelkchen(c, p.x, p.y - 4 - u * 5, r * 0.5 * Math.min(1, 0.55 + u * 2) * (1 - u ** 3), p.k * Math.min(1, (1 - u) * 2.6)));
    jeder(pts, 7, (p, n, u) => { const z = zufall(n), g = r * 0.36 * Math.sin(Math.min(1, u * 1.1 + 0.1) * Math.PI); if (g < 1) return; c.save(); c.globalAlpha *= p.k; c.lineJoin = "round"; stern(c, p.x - p.dir * u * 6, p.y - 6 - u * (9 + z * 10), g, u * 2 * -p.dir); c.lineWidth = 3; c.strokeStyle = "rgba(52,70,160,.95)"; c.stroke(); c.fillStyle = GOLD; c.fill(); c.restore(); }, 4);
  },
};

// ---------- C: Mondwiege ----------
const mond = c => { c.beginPath(); c.moveTo(-1.36, -0.62); c.bezierCurveTo(-1.5, 0.36, -0.7, 0.88, 0.36, 0.88); c.bezierCurveTo(1.5, 0.88, 2.26, 0.3, 2.14, -0.68); c.quadraticCurveTo(2.02, -0.9, 1.84, -0.7); c.bezierCurveTo(1.6, -0.04, 1.2, 0.18, 0.4, 0.18); c.bezierCurveTo(-0.4, 0.18, -0.86, -0.02, -1.06, -0.62); c.quadraticCurveTo(-1.22, -0.84, -1.36, -0.62); c.closePath(); };
const WC = [[-0.62, 0.0, 0.42], [0.02, 0.1, 0.44], [0.72, 0.1, 0.44], [1.22, -0.02, 0.34], [-0.5, -0.48, 0.38], [0.08, -0.62, 0.42], [0.66, -0.34, 0.44], [0.0, -0.26, 0.4]];
const C = {
  idee: "Goldene Mondwiege schaukelt eine Wolke in den Schlaf",
  outline: s => [() => mond(s.c), () => ballen(s.c, WC)],
  draw(s, t = 0, lw) {
    const c = s.c, a = atem(t), w = Math.sin(t * TAU / 2.4) * 0.05, sx = 2.06, sy = -0.62, p = Math.sin(t * TAU / 2.4 + 0.7) * 0.4;
    c.save(); c.translate(0.36, 0.3); c.rotate(w); c.translate(-0.36, -0.3); bausch(c, WC.map(([x, y, r], i) => [x, y - (i > 3 ? a * 0.03 : 0), r + (i > 3 ? a * 0.02 : 0)]), lw); gesicht(c, 0.3, -0.24, 0.84, lw, a); c.restore();
    const g = c.createLinearGradient(-0.6, -0.4, 1.0, 0.9); g.addColorStop(0, "#fff1a0"); g.addColorStop(0.5, GOLD); g.addColorStop(1, "#f0a21c"); fuell(c, () => mond(c), g, lw);
    inForm(c, () => mond(c), () => { c.fillStyle = "rgba(214,132,10,.45)"; [[-0.5, 0.42, 0.13], [0.5, 0.58, 0.17], [1.3, 0.36, 0.12], [0.02, 0.66, 0.08]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x, y, r * 1.2, r * 0.8, 0, 0, TAU); c.fill(); }); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.1; c.beginPath(); c.moveTo(-1.14, -0.22); c.quadraticCurveTo(-1.02, 0.2, -0.76, 0.4); c.stroke(); });
    mond(c); stroke(c, lw);
    c.save(); c.translate(sx - 0.05, sy + 0.1); c.rotate(p); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 0.34); stroke(c, lw * 0.5); stern(c, 0, 0.58, 0.3); c.lineWidth = lw * 1.7; c.strokeStyle = "#fff"; c.stroke(); fuell(c, () => stern(c, 0, 0.58, 0.3), "#fff3b0", lw * 0.62); c.restore();
  },
  spur(c, pts, r) {
    const l = []; jeder(pts, 1, (p, n, u) => { const g = r * (0.2 + 0.2 * Math.abs(Math.sin(n * 0.62)) + 0.1 * zufall(n)) * Math.min(1, 0.4 + u * 4) * (1 - u ** 2.2); if (g > 1.6 && (n % 5 > 1 || u < 0.45)) l.push([p.x, p.y - 2 - g * 0.5 - u * 4, g]); });
    c.save(); c.globalAlpha *= pts[0]?.k ?? 1; ballen(c, l); c.lineWidth = 3.4; c.strokeStyle = "rgba(52,70,160,.95)"; c.stroke(); ballen(c, l); c.fillStyle = SCH; c.fill(); inForm(c, () => ballen(c, l), () => { ballen(c, l, 0, -2.5); c.fillStyle = HELL; c.fill(); }); c.restore();
    jeder(pts, 5, (p, n, u) => tupf(c, p.x - p.dir * u * 8, p.y - 8 - u * (6 + zufall(n) * 12), r * 0.15 * Math.sin(Math.min(1, u + 0.15) * Math.PI), p.k, GOLD), 1);
  },
};
export const varianten = [A, B, C];
