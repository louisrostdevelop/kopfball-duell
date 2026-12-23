// Ice-Out: Brillant-Schliff von oben mit wanderndem Licht und Blitzern; Spur aus Funkeln
import { ballDeckkraft, ballFunke, ballPunkte, clamp, mischeRgb, TAU, hash } from "../../zeichnen.js";

const GEM = (() => {
  const P = (ang, rad) => [Math.cos(ang) * rad, Math.sin(ang) * rad], st = TAU / 8, F = [];
  const T = k => P(k * st, 0.42), S = k => P((k + 0.5) * st, 0.68), R = k => P(k * st, 1.08), M = k => P((k + 0.5) * st, 1.08);
  for (let k = 0; k < 8; k++) {
    F.push({ pts: [T(k), T(k + 1), S(k)], ang: (k + 0.5) * st, kind: 0 });
    F.push({ pts: [T(k), S(k), R(k), S(k - 1)], ang: k * st, kind: 1 });
    F.push({ pts: [S(k), R(k), M(k)], ang: (k + 0.25) * st, kind: 2 });
    F.push({ pts: [S(k), M(k), R(k + 1)], ang: (k + 0.75) * st, kind: 3 });
  }
  const table = Array.from({ length: 8 }, (_, k) => T(k)), verts = [...table, ...Array.from({ length: 8 }, (_, k) => S(k))];
  return { F, table, verts };
})();
const ICE = [[14, 60, 140], [120, 205, 255], [255, 255, 255]];
const iceCol = b => (b < 0.5 ? mischeRgb(ICE[0], ICE[1], b / 0.5) : mischeRgb(ICE[1], ICE[2], Math.min(1, (b - 0.5) / 0.5)));

export default {
  shade: 0.55,
  draw(c, r, s) {
    c.fillStyle = "#7fd3ff"; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.save(); c.rotate(s.a);
    const L = s.t * 1.7;
    GEM.F.forEach(f => {
      let b = 0.36 + 0.3 * Math.cos(f.ang * 3 + f.kind * 1.7) + 0.75 * Math.pow(Math.max(0, Math.cos(f.ang + s.a - L)), 10);
      if (f.kind === 0) b += 0.12;
      c.beginPath(); f.pts.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.closePath();
      c.fillStyle = iceCol(clamp(b, 0, 1)); c.fill();
    });
    c.beginPath(); GEM.table.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.closePath();
    c.fillStyle = iceCol(0.72 + 0.28 * Math.sin(s.t * 2.2)); c.fill();
    c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = r * 0.025; c.lineJoin = "round";
    GEM.F.forEach(f => { c.beginPath(); f.pts.forEach(([x, y], i) => (i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r))); c.closePath(); c.stroke(); });
    c.restore();
  },
  over(c, r, s) {
    for (let i = 0; i < 3; i++) {
      const w = s.t * 1.1 + i / 3 + s.seed, u = w % 1; if (u > 0.22) continue;
      const v = GEM.verts[Math.floor(hash(Math.floor(w) * 7 + i) * GEM.verts.length)], ca = Math.cos(s.a), sa = Math.sin(s.a);
      const x = (v[0] * ca - v[1] * sa) * r, y = (v[0] * sa + v[1] * ca) * r, z = r * 0.5 * Math.sin(u / 0.22 * Math.PI);
      c.globalAlpha = ballDeckkraft * (0.6); ballFunke(c, x, y, z * 1.25, "#bfefff"); c.globalAlpha = ballDeckkraft; ballFunke(c, x, y, z);
    }
  },
  trail(c, pts, r, t) {
    ballPunkte(pts, 1, (p, u) => {
      const x = p.x + (hash(p.id * 3) - 0.5) * r * 1.5, y = p.y + (hash(p.id * 5) - 0.5) * r * 1.5, tw = Math.abs(Math.sin(t * 12 + p.id * 1.7));
      c.globalAlpha = ballDeckkraft * (p.k * (1 - u));
      ballFunke(c, x, y, r * (0.1 + 0.2 * hash(p.id * 9)) * (0.4 + 0.6 * tw), p.id % 3 ? "#ffffff" : "#9fe1ff");
    });
    c.globalAlpha = ballDeckkraft;
  },
};
