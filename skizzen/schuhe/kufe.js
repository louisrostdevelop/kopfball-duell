import { INK, TAU, circ } from "/js/ui/render/paint.js";

// ---------- Hilfen ----------
const ink = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fi = (c, build, fill, w) => { build(); c.fillStyle = fill; c.fill(); if (w) ink(c, w); };
const clip = (c, build, fn) => { c.save(); build(); c.clip(); fn(); c.restore(); };
const vg = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f)); return g; };
const strich = (c, col, w, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); if (p.length === 4) c.lineTo(p[2], p[3]); else if (p.length === 6) c.quadraticCurveTo(...p.slice(2)); else c.bezierCurveTo(...p.slice(2)); ink(c, w, col); };
const hash = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// Auftritt mit Überschwung, Abgang ab 0.3 s, Ende bei 0.5 s
const pop = a => { if (a >= 0.5) return 0; const u = Math.min(1, a / 0.14) - 1; return Math.max(0, (1 + 2.7 * u * u * u + 1.7 * u * u) * (a > 0.3 ? (0.5 - a) / 0.2 : 1)); };
// Band entlang einer Mittellinie: th(u) = Richtung, w(u) = halbe Breite; liefert beide Seiten und das Ende
function band(x, y, len, th, w, n = 26) {
  const L = [], R = []; let a = 0;
  for (let i = 0; i <= n; i++) { const u = i / n, b = w(u); a = th(u); L.push([x + Math.sin(a) * b, y - Math.cos(a) * b]); R.push([x - Math.sin(a) * b, y + Math.cos(a) * b]); if (i < n) { x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; } }
  return { L, R, x, y, a };
}
const zug = (c, b) => { c.beginPath(); b.L.forEach(p => c.lineTo(...p)); [...b.R].reverse().forEach(p => c.lineTo(...p)); c.closePath(); };
// Kontur nur aussen: Buckel bleiben weich, keine dunklen Kerben
const fa = (c, build, fill, w) => { build(); ink(c, w * 1.55); c.fillStyle = fill; c.fill(); };
// Wolkiger Flauschrand um eine Ellipse
function flausch(c, x, y, rx, ry, n, h = 0.12, ph = 0, rot = 0) {
  const p = i => { const a = ph + i / n * TAU, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; return [x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot)]; };
  c.beginPath(); c.moveTo(...p(0));
  for (let i = 0; i < n; i++) { const [ax, ay] = p(i), [bx, by] = p(i + 1), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = dy / l * h * 1.5, ny = -dx / l * h * 1.5; c.bezierCurveTo(ax + nx, ay + ny, bx + nx, by + ny, bx, by); }
  c.closePath();
}
const stern = (c, x, y, R, rot = 0, n = 5, inn = 0.5) => { c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot - Math.PI / 2 + k * Math.PI / n, q = k % 2 ? R * inn : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
const funkel = (c, x, y, R, col = "#fff") => { if (R > 0.01) fi(c, () => stern(c, x, y, R, 0, 4, 0.3), col); };

// Bommel am Faden
function bommel(c, x, y, len, a, R, lw, col, hell) {
  const bx = x + Math.sin(a) * len, by = y + Math.cos(a) * len;
  if (len) { strich(c, INK, lw * 1.1, x, y, bx, by); strich(c, hell, lw * 0.45, x, y, bx, by); }
  fa(c, () => flausch(c, bx, by, R * 0.9, R * 0.9, 8, R * 0.24, a), col, lw * 0.8);
  c.fillStyle = hell; c.beginPath(); c.ellipse(bx - R * 0.3, by - R * 0.35, R * 0.32, R * 0.2, -0.6, 0, TAU); c.fill();
}
// Schneekristall mit blauem Saum, damit er auch auf hellem Grund steht
function kristall(c, x, y, R, rot, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.beginPath();
  for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.moveTo(0, 0); c.lineTo(0, -R); c.moveTo(-R * 0.32, -R * 0.88); c.lineTo(0, -R * 0.55); c.lineTo(R * 0.32, -R * 0.88); }
  c.lineCap = c.lineJoin = "round"; ink(c, R * 0.5, "#1f6fd0"); ink(c, R * 0.22, "#ffffff"); c.restore();
}
// Rille aus den Fußpunkten, wird nach hinten schmaler
function rille(c, pts, r, w, col, dy = 0, ende = 0.5) {
  c.lineCap = "round";
  for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], f = 1 - q.age / ende; if (f <= 0) break; if (Math.hypot(p.x - q.x, p.y - q.y) > r * 2) continue; c.beginPath(); c.moveTo(p.x, p.y + dy); c.lineTo(q.x, q.y + dy); ink(c, r * w * f * q.k + 0.01, col); }
}
const blitz = (c, form, t, y0, y1, takt = 1.9) => { const x = -1.6 + (t % takt) / takt * 5.4; clip(c, form, () => { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x, y1); c.lineTo(x + 0.3, y1); c.lineTo(x + 0.5, y0); c.lineTo(x + 0.2, y0); c.fill(); }); return Math.max(0, 1 - Math.abs(x - 1.75) / 0.8); };

// ---------- A: Eiskunstlauf-Stiefel ----------
const A_BOOT = c => { c.beginPath(); c.moveTo(-0.95, 0.24); c.bezierCurveTo(-1.02, -0.3, -0.8, -0.6, -0.86, -1.2); c.lineTo(0.12, -1.2); c.bezierCurveTo(0.08, -0.75, 0.3, -0.6, 0.7, -0.52); c.bezierCurveTo(1.35, -0.42, 1.76, -0.2, 1.74, 0.24); c.closePath(); };
const A_SOHLE = c => { c.beginPath(); c.roundRect(-1.04, 0.08, 2.88, 0.22, 0.1); };
const A_KUFE = c => { c.beginPath(); c.moveTo(-1.3, 0.6); c.lineTo(1.45, 0.6); c.quadraticCurveTo(1.78, 0.58, 1.92, 0.3); c.quadraticCurveTo(2.24, 0.3, 2.16, 0.58); c.quadraticCurveTo(1.98, 0.94, 1.5, 0.94); c.lineTo(-1.2, 0.94); c.quadraticCurveTo(-1.42, 0.8, -1.3, 0.62); c.closePath(); };
const A_HALT = c => { c.beginPath(); c.moveTo(-0.86, 0.3); c.lineTo(-0.2, 0.3); c.lineTo(-0.36, 0.7); c.lineTo(-0.7, 0.7); c.closePath(); c.moveTo(0.55, 0.3); c.lineTo(1.5, 0.3); c.lineTo(1.3, 0.7); c.lineTo(0.75, 0.7); c.closePath(); };
const A_PELZ = c => flausch(c, -0.37, -1.2, 0.66, 0.23, 9, 0.13, 0.2);
const A = {
  idee: "Eiskunstlauf-Stiefel, Bommel pendelt",
  outline: s => [A_KUFE, A_HALT, A_SOHLE, A_BOOT, A_PELZ].map(f => () => f(s.c)),
  draw(s, t = 1.2, lw) {
    const c = s.c;
    fi(c, () => A_HALT(c), "#7fa6d6", lw);
    fi(c, () => A_KUFE(c), vg(c, 0.36, 0.94, "#d5ebff", "#6fa8e6"), lw * 0.8);
    const g = blitz(c, () => A_KUFE(c), t, 0.3, 0.95); A_KUFE(c); ink(c, lw * 0.8);
    fi(c, () => A_BOOT(c), vg(c, -1.2, 0.3, "#ffffff", "#f1f7ff"), lw);
    clip(c, () => A_BOOT(c), () => {
      c.fillStyle = "#c4d9f5"; c.beginPath(); c.moveTo(-1.1, -1.1); c.quadraticCurveTo(-0.5, -0.6, -0.62, -0.1); c.quadraticCurveTo(0.4, 0.12, 1.9, -0.02); c.lineTo(1.9, 0.4); c.lineTo(-1.1, 0.4); c.fill();
      // Fersenkappe als Herzbogen
      c.fillStyle = "#59b8f5"; c.beginPath(); c.moveTo(-1.2, -0.3); c.quadraticCurveTo(-0.45, -0.4, -0.38, 0.3); c.lineTo(-1.2, 0.3); c.fill();
    });
    [[-0.1, -0.86], [0.02, -0.6], [0.28, -0.42], [0.62, -0.32]].forEach(([x, y], i) => { const w = 0.62 - i * 0.18, dx = Math.cos(w) * 0.17, dy = Math.sin(w) * 0.17; strich(c, "#ff4668", lw * 0.62, x - dx * 0.8, y + dy * 0.8, x + dx * 1.1, y - dy * 0.9); });
    A_BOOT(c); ink(c, lw);
    fi(c, () => A_SOHLE(c), "#3b9bf0", lw * 0.8);
    fa(c, () => A_PELZ(c), vg(c, -1.42, -0.92, "#ffffff", "#a9d6ff"), lw);
    const w = Math.sin(t * 5.2) * 0.42;
    bommel(c, -0.5, -1.0, 0.56, w, 0.28, lw, "#ff4668", "#ffa6b6");
    funkel(c, 1.98, 0.42, 0.42 * g);
  },
  spur(c, pts, r, t) {
    rille(c, pts, r, 0.62, "#2f86dd", -r * 0.1); rille(c, pts, r, 0.4, "#e2f6ff", -r * 0.1); rille(c, pts, r, 0.12, "#59b8f5", -r * 0.06);
    for (const p of pts) if (p.id % 5 === 0) { const h = hash(p.id), s = pop(p.age); if (s) kristall(c, p.x - p.dir * r * p.age * 0.8, p.y - r * (0.3 + (0.5 + h * 0.75) * Math.sin(Math.min(1, p.age / 0.4) * 1.9)), r * (0.3 + h * 0.16) * s, h * 6 + t * 2, p.k); }
  },
};

// ---------- B: Zipfelmützen-Schlittschuh mit Schneckenkufe ----------
const B_KUFE = () => band(-1.08, 0.76, 4.75, u => u < 0.49 ? 0 : -((u - 0.49) / 0.51) * 5.0, u => 0.16 - u * 0.05, 48);
const B_HOLZ = c => { c.beginPath(); c.moveTo(-0.98, 0.2); c.lineTo(1.12, 0.2); c.quadraticCurveTo(1.16, 0.48, 0.85, 0.5); c.lineTo(-0.85, 0.52); c.quadraticCurveTo(-1.05, 0.48, -0.98, 0.2); c.closePath(); };
const B_SCHUH = c => { c.beginPath(); c.moveTo(-0.95, 0.24); c.bezierCurveTo(-1.08, -0.2, -0.98, -0.6, -0.8, -0.72); c.lineTo(0.06, -0.72); c.bezierCurveTo(0.2, -0.45, 0.45, -0.5, 0.7, -0.46); c.bezierCurveTo(1.05, -0.4, 1.18, -0.1, 1.1, 0.24); c.closePath(); };
const B_PELZ = c => flausch(c, -0.36, -0.68, 0.64, 0.2, 9, 0.13, 0.3);
const B_MUETZE = t => { const w = Math.sin(t * 4.6) * 0.16; return band(-0.36, -0.74, 1.2, u => -1.35 - u * 2.5 - w * u, u => 0.46 * (1 - u) + 0.1, 20); };
const B = {
  idee: "Zipfelmütze als Schaft, Schneckenkufe",
  outline: s => [() => zug(s.c, B_KUFE()), () => B_HOLZ(s.c), () => B_SCHUH(s.c), () => B_PELZ(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, k = B_KUFE(), m = B_MUETZE(t);
    zug(c, m); ink(c, lw * 2.4, "#fff"); circ(c, m.x, m.y, 0.36); ink(c, lw * 2.2, "#fff");
    fi(c, () => zug(c, k), "#8fc3f5", lw * 0.8);
    const g = blitz(c, () => zug(c, k), t, -0.3, 0.95); zug(c, k); ink(c, lw * 0.8);
    fi(c, () => zug(c, m), "#ff4668", lw);
    clip(c, () => zug(c, m), () => { for (const i of [3, 8, 13, 18]) { c.beginPath(); c.moveTo(...m.L[i]); c.lineTo(...m.L[i + 2]); c.lineTo(...m.R[i + 2]); c.lineTo(...m.R[i]); c.closePath(); c.fillStyle = "#fff"; c.fill(); } });
    zug(c, m); ink(c, lw);
    fi(c, () => B_SCHUH(c), "#ffffff", lw);
    clip(c, () => B_SCHUH(c), () => { c.fillStyle = "#c9dcf5"; c.beginPath(); c.moveTo(-1.1, -0.3); c.quadraticCurveTo(-0.7, 0.02, 0.2, -0.02); c.quadraticCurveTo(1, -0.02, 1.6, -0.2); c.lineTo(1.6, 0.3); c.lineTo(-1.1, 0.3); c.fill(); });
    // Riemen mit Schnalle
    clip(c, () => B_SCHUH(c), () => { strich(c, INK, lw * 1.9, 0.3, -0.6, 0.52, -0.1, 0.38, 0.3); strich(c, "#ff4668", lw * 1.05, 0.3, -0.6, 0.52, -0.1, 0.38, 0.3); });
    B_SCHUH(c); ink(c, lw);
    fi(c, () => circ(c, 0.42, -0.13, 0.14), "#ffd23f", lw * 0.7);
    fi(c, () => B_HOLZ(c), vg(c, 0.2, 0.52, "#e8a35c", "#b86f30"), lw);
    fa(c, () => B_PELZ(c), vg(c, -0.95, -0.45, "#ffffff", "#a9d6ff"), lw);
    bommel(c, m.x, m.y, 0, 0, 0.29, lw, "#ffffff", "#ffffff");
    funkel(c, 1.95, 0.1, 0.4 * g);
  },
  spur(c, pts, r) {
    // geschwungene Doppelrille, dazu Eisstaub in kleinen Fontänen
    rille(c, pts, r, 0.16, "#2f86dd", -r * 0.12); rille(c, pts, r, 0.16, "#2f86dd", r * 0.12); rille(c, pts, r, 0.12, "#ffffff", -r * 0.12); rille(c, pts, r, 0.12, "#ffffff", r * 0.12);
    for (const p of pts) if (p.id % 3 === 0) { const h = hash(p.id), a = p.age / 0.5; if (a >= 1) continue; const x = p.x - p.dir * r * a * (0.7 + h), y = p.y - r * (0.15 + 4.2 * a * (1 - a) * (0.45 + h * 0.55)), R = r * (0.17 - a * 0.12) * (0.8 + h * 0.6); fi(c, () => stern(c, x, y, R * 1.5, h * 3 + a * 3, 3, 0.55), "#ffffff"); ink(c, r * 0.05, "#1f6fd0"); }
    for (const p of pts) if (p.id % 11 === 0) { const s = pop(p.age); if (s) kristall(c, p.x, p.y - r * 0.55, r * 0.34 * s, p.id, p.k); }
  },
};

// ---------- C: Schneewuschel auf Eiszapfenkufe ----------
const C_WUSCHEL = (c, t) => {
  const P = [[-1.0, 0.2], [-1.1, 0.02], [-1.08, -0.3], [-0.92, -0.6], [-0.62, -0.84], [-0.24, -0.9], [0.12, -0.8], [0.44, -0.66], [0.78, -0.62], [1.14, -0.54], [1.46, -0.36], [1.68, -0.08], [1.66, 0.16], [1.36, 0.26], [1.02, 0.22], [0.68, 0.28], [0.34, 0.22], [0, 0.28], [-0.34, 0.22], [-0.7, 0.28]];
  c.beginPath(); c.moveTo(...P[0]); P.forEach((a, i) => { const b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), h = 0.17 + 0.03 * Math.sin(t * 5 + i * 1.7), nx = dy / l * h, ny = -dx / l * h; c.quadraticCurveTo(a[0] + dx * 0.35 + nx * 1.5, a[1] + dy * 0.35 + ny * 1.5, ...b); }); c.closePath();
};
const C_EIS = c => { c.beginPath(); [[-1.15, 0.3], [1.55, 0.3], [2.18, 0.5], [1.62, 0.9], [-0.95, 0.92], [-1.35, 0.6]].forEach(p => c.lineTo(...p)); c.closePath(); };
const C = {
  idee: "Schneewuschel mit Augen auf Kufe aus Eis",
  outline: s => [() => C_EIS(s.c), () => C_WUSCHEL(s.c, 1.2)],
  draw(s, t = 1.2, lw) {
    const c = s.c, w = Math.sin(t * 6) * 0.07;
    circ(c, -0.42 + w, -1.22, 0.36); ink(c, lw * 2.2, "#fff");
    fi(c, () => C_EIS(c), vg(c, 0.3, 0.9, "#4fc3ff", "#a8ecff"), lw);
    clip(c, () => C_EIS(c), () => { c.fillStyle = "rgba(255,255,255,.75)"; for (const x of [-0.75, 0.15, 1.0]) { c.beginPath(); c.moveTo(x, 0.3); c.lineTo(x + 0.4, 0.3); c.lineTo(x + 0.1, 0.9); c.lineTo(x - 0.08, 0.9); c.fill(); } c.fillStyle = "#e9fbff"; c.fillRect(-1.4, 0.76, 3.7, 0.2); });
    const g = blitz(c, () => C_EIS(c), t, 0.3, 0.95); C_EIS(c); ink(c, lw);
    const bx = -0.42 + w, by = -1.22;
    fa(c, () => C_WUSCHEL(c, t), vg(c, -1, 0.45, "#ffffff", "#f3f9ff", "#a9d2fb"), lw);
    // Fellsträhnen
    [[-0.75, -0.1], [-0.35, 0.12], [0.1, -0.02], [-0.3, -0.45]].forEach(([x, y]) => strich(c, "#9cc6f2", 0.075, x - 0.13, y - 0.03, x, y + 0.16, x + 0.13, y - 0.05));
    // Öffnung und Bommel
    fa(c, () => flausch(c, -0.42, -0.86, 0.42, 0.1, 7, 0.08, 0.2), "#59b8f5", lw * 0.8);
    bommel(c, bx, by, 0, 0, 0.3, lw, "#ff4668", "#ffa6b6");
    // Augen mit Blinzeln, blickt nach vorn
    const zu = (t + 0.7) % 2.6 < 0.13;
    [[0.78, 0.2], [1.24, 0.19]].forEach(([x, R]) => { if (zu) return strich(c, INK, lw * 0.6, x - R * 0.8, -0.12, x, -0.02, x + R * 0.8, -0.12); fi(c, () => { c.beginPath(); c.ellipse(x, -0.14, R, R * 1.18, 0, 0, TAU); }, "#fff", lw * 0.65); c.fillStyle = INK; circ(c, x + 0.05, -0.11, R * 0.62); c.fill(); c.fillStyle = "#fff"; circ(c, x, -0.18, R * 0.25); c.fill(); });
    strich(c, INK, lw * 0.5, 0.92, 0.13, 1.03, 0.23, 1.14, 0.13);
    c.fillStyle = "rgba(255,110,150,.55)"; [[0.55, 0.12], [1.46, 0.1]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 0.11, 0.07, 0, 0, TAU); c.fill(); });
    funkel(c, 1.95, 0.48, 0.4 * g);
  },
  spur(c, pts, r) {
    // Boden friert: Eisband, daraus wachsen kurz Kristallzacken
    rille(c, pts, r, 0.46, "#2f86dd"); rille(c, pts, r, 0.3, "#c9f3ff");
    for (const p of pts) if (p.id % 6 === 0) { const s = pop(p.age); if (!s) continue; const h = hash(p.id), H = r * (0.75 + h * 0.5) * s; c.save(); c.translate(p.x, p.y + r * 0.08); c.lineJoin = "round";
      for (const [dx, a, q] of [[-0.18, -0.5, 0.6], [0.2, 0.45, 0.7], [0, 0.05, 1]]) { c.save(); c.translate(dx * r, 0); c.rotate(a); c.beginPath(); c.moveTo(-r * 0.15, 0); c.lineTo(-r * 0.13, -H * q * 0.65); c.lineTo(0, -H * q); c.lineTo(r * 0.13, -H * q * 0.65); c.lineTo(r * 0.15, 0); c.closePath(); c.fillStyle = "#7fdcff"; c.fill(); ink(c, r * 0.1, "#1c4fa8"); c.fillStyle = "#fff"; c.fillRect(-r * 0.07, -H * q * 0.65, r * 0.07, H * q * 0.5); c.restore(); } c.restore(); }
    for (const p of pts) if (p.id % 9 === 4) { const h = hash(p.id), s = pop(p.age); if (s) kristall(c, p.x, p.y - r * (0.7 + p.age * 1.4), r * 0.24 * s, h * 6, p.k); }
  },
};

export const varianten = [A, B, C];
