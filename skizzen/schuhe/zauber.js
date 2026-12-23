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

const GOLD = "#ffd23f", LILA = "#8b3ff0";
// Glöckchen, hängt an x/y und schwingt um den Winkel a
function glocke(c, x, y, R, a, lw) {
  c.save(); c.translate(x, y); c.rotate(a); c.translate(0, R * 1.05);
  fi(c, () => circ(c, 0, 0, R), vg(c, -R, R, "#fff0a0", GOLD, "#f09a16"), lw * 0.85);
  strich(c, INK, lw * 0.5, -R * 0.62, R * 0.22, 0, R * 0.42, R * 0.62, R * 0.22); c.fillStyle = INK; circ(c, 0, R * 0.55, R * 0.2); c.fill();
  c.fillStyle = "#fff"; circ(c, -R * 0.34, -R * 0.38, R * 0.2); c.fill(); c.restore();
}
const mond = (c, x, y, R) => { c.beginPath(); c.arc(x, y, R, 0.5, TAU - 0.9); c.quadraticCurveTo(x - R * 0.35, y - R * 0.05, x + Math.cos(0.5) * R, y + Math.sin(0.5) * R); c.closePath(); };
// Funkelstern der Spur mit dunklem Saum
const staub = (c, x, y, R, rot, col, n = 4, inn = 0.42) => { fi(c, () => stern(c, x, y, R, rot, n, inn), col); };
const STAUB = ["#ffe14d", "#ff8bf0", "#7cf0ff", "#ffffff"];

// ---------- A: Schnabelschuh mit großer Schnecke ----------
const A_ROLLE = t => band(0.72, 0.06, 3.35, u => 0.08 - Math.pow(u, 1.35) * (5.3 + 0.35 * Math.sin(t * 5)), u => 0.38 * Math.pow(1 - u, 1.15) + 0.085, 40);
const A_FORM = (c, b) => { c.beginPath(); c.moveTo(-0.96, 0.42); c.bezierCurveTo(-1.12, -0.1, -1.06, -0.5, -0.92, -0.82); c.lineTo(-0.02, -0.7); c.bezierCurveTo(0.12, -0.42, 0.4, -0.42, ...b.L[0]); b.L.forEach(p => c.lineTo(...p)); c.arc(b.x, b.y, 0.09, b.a - Math.PI / 2, b.a + Math.PI / 2); [...b.R].reverse().forEach(p => c.lineTo(...p)); c.closePath(); };
const A_SOHLE = c => { c.beginPath(); c.moveTo(-1.05, 0.36); c.lineTo(1.1, 0.36); c.quadraticCurveTo(1.1, 0.62, 0.8, 0.62); c.lineTo(-0.2, 0.62); c.quadraticCurveTo(-0.32, 0.88, -0.45, 0.88); c.lineTo(-0.98, 0.88); c.quadraticCurveTo(-1.14, 0.8, -1.05, 0.36); c.closePath(); };
const A_KRAGEN = c => { c.beginPath(); c.moveTo(-1.18, -1.02); c.quadraticCurveTo(-0.45, -0.86, 0.22, -0.92); c.lineTo(0.18, -0.36); c.lineTo(-0.16, -0.58); c.lineTo(-0.38, -0.2); c.lineTo(-0.62, -0.58); c.lineTo(-0.98, -0.3); c.closePath(); };
const A = {
  idee: "Schnabelschuh mit federnder Schnecke",
  outline: s => [() => A_SOHLE(s.c), () => A_KRAGEN(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, b = A_ROLLE(t), form = () => A_FORM(c, b);
    form(); ink(c, lw * 2.4, "#fff"); // weißer Rand wandert mit
    fi(c, () => A_SOHLE(c), "#5a1fb0", lw);
    fi(c, form, vg(c, -0.9, 0.5, "#b76bff", LILA, "#6a24cc"), lw);
    clip(c, form, () => {
      c.fillStyle = "rgba(60,10,130,.35)"; c.beginPath(); c.moveTo(-1.2, 0.05); c.quadraticCurveTo(0.2, 0.35, 1.3, 0.12); c.lineTo(1.3, 0.6); c.lineTo(-1.2, 0.6); c.fill();
      // Ringel auf der Schnecke
      [13, 18, 23, 28].forEach(i => { c.beginPath(); c.moveTo(...b.L[i]); c.lineTo(...b.R[i]); ink(c, lw * 0.62, "#ff9df5"); });
      strich(c, "rgba(255,255,255,.6)", 0.09, 0.4, -0.24, 0.7, -0.14, 1.05, -0.18);
    });
    form(); ink(c, lw);
    const fk = 0.5 + 0.5 * Math.sin(t * 4);
    fi(c, () => stern(c, 0.3, 0.05, 0.25, Math.sin(t * 2) * 0.2), GOLD, lw * 0.6);
    fi(c, () => A_KRAGEN(c), vg(c, -1, -0.2, "#fff0a0", GOLD, "#ffb21f"), lw);
    funkel(c, 0.25, -0.02, 0.17 * fk); funkel(c, -0.72, 0.1, 0.2 * (1 - fk), "#ffe9a0");
    glocke(c, b.x, b.y - 0.05, 0.25, Math.sin(t * 7) * 0.5, lw);
  },
  spur(c, pts, r, t) {
    c.lineJoin = "round";
    for (const p of pts) { if (p.id % 2) continue; const h = hash(p.id), a = p.age / 0.5; if (a >= 1) continue; c.globalAlpha = p.k; c.fillStyle = h > 0.5 ? "#a035ff" : "#ff5fe0"; circ(c, p.x - p.dir * r * a * 0.4, p.y - r * (0.1 + a * 1.5 * h), r * (0.15 + 0.1 * h) * (1 - a)); c.fill(); }
    for (const p of pts) if (p.id % 3 === 0) { const h = hash(p.id), s = pop(p.age); if (!s) continue; c.globalAlpha = p.k; const five = p.id % 2 === 0; staub(c, p.x + r * (h - 0.5) * 0.5, p.y - r * (0.25 + h * 0.6 + p.age * 1.1), r * (five ? 0.4 : 0.32) * s, h * 3 + t * 2, five ? "#ffd23f" : STAUB[p.id % 4], five ? 5 : 4, five ? 0.5 : 0.36); if (five) ink(c, r * 0.09, "#4a1590"); }
    c.globalAlpha = 1;
  },
};

// ---------- B: Nachthimmel-Stiefel mit Sternspitze ----------
const B_SPITZE = t => band(0.7, 0.02, 1.62, u => 0.12 - u * u * (1.75 + 0.14 * Math.sin(t * 4)), u => 0.4 * (1 - u) + 0.07, 20);
const B_FORM = (c, b) => { c.beginPath(); c.moveTo(-0.92, 0.42); c.bezierCurveTo(-0.98, -0.2, -0.78, -0.5, -0.96, -1.2); c.lineTo(0.14, -1.2); c.bezierCurveTo(-0.02, -0.62, 0.25, -0.44, ...b.L[0]); b.L.forEach(p => c.lineTo(...p)); [...b.R].reverse().forEach(p => c.lineTo(...p)); c.closePath(); };
const B_SOHLE = c => { c.beginPath(); c.moveTo(-1.0, 0.36); c.lineTo(1.3, 0.36); c.quadraticCurveTo(1.15, 0.64, 0.8, 0.64); c.lineTo(-0.2, 0.62); c.lineTo(-0.34, 0.9); c.lineTo(-0.98, 0.9); c.closePath(); };
const B_STULPE = c => { c.beginPath(); c.moveTo(-1.22, -1.42); c.quadraticCurveTo(-0.4, -1.28, 0.4, -1.42); c.lineTo(0.38, -0.92); c.lineTo(0.14, -0.72); c.lineTo(-0.14, -1.0); c.lineTo(-0.42, -0.7); c.lineTo(-0.7, -1.0); c.lineTo(-0.98, -0.72); c.lineTo(-1.2, -0.94); c.closePath(); };
const B = {
  idee: "Nachthimmel-Stiefel, Stern an der Spitze",
  outline: s => [() => B_SOHLE(s.c), () => B_STULPE(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, b = B_SPITZE(t), form = () => B_FORM(c, b);
    form(); ink(c, lw * 2.4, "#fff"); stern(c, b.x, b.y - 0.12, 0.38, Math.sin(t * 3) * 0.25); ink(c, lw * 2.4, "#fff"); // weißer Rand wandert mit
    fi(c, () => B_SOHLE(c), GOLD, lw);
    fi(c, form, vg(c, -1.1, 0.5, "#3a1c96", "#7b35e0", "#d25cf0"), lw);
    clip(c, form, () => {
      // Sterne ziehen langsam nach hinten
      for (let i = 0; i < 9; i++) { const h = hash(i + 3), x = 1.6 - ((h * 2.7 + t * 0.22) % 2.7), y = -0.55 + hash(i * 7 + 1) * 0.85; c.globalAlpha = 0.65 + 0.35 * Math.sin(t * 3 + i * 2); if (i % 3) { c.fillStyle = "#fff"; circ(c, x, y, 0.05); c.fill(); } else funkel(c, x, y, 0.16, "#fff3b0"); } c.globalAlpha = 1;
      strich(c, "rgba(255,255,255,.4)", 0.08, 0.3, -0.42, 0.6, -0.24, 1.0, -0.2);
    });
    form(); ink(c, lw);
    fi(c, () => mond(c, -0.28, -0.12, 0.32), "#fff0a0", lw * 0.7);
    fi(c, () => B_STULPE(c), vg(c, -1.4, -0.7, "#5df0e0", "#1fb8c9"), lw);
    [[0.14, -0.72, 0], [-0.42, -0.7, 1.3], [-0.98, -0.72, 2.6]].forEach(([x, y, q]) => glocke(c, x, y - 0.1, 0.15, Math.sin(t * 6.5 + q) * 0.35, lw * 0.8));
    const p = 1 + 0.08 * Math.sin(t * 6);
    fi(c, () => stern(c, b.x, b.y - 0.12, 0.36 * p, Math.sin(t * 3) * 0.25), vg(c, b.y - 0.5, b.y + 0.3, "#fff6b8", GOLD), lw * 0.85);
    funkel(c, b.x - 0.05, b.y - 0.18, 0.15);
  },
  spur(c, pts, r, t) {
    // Sternschnuppen: kurzer Schweif und rollende Sterne
    c.lineCap = "round"; c.lineJoin = "round";
    [["#7b35e0", 0.42], ["#ff8bf0", 0.27], ["#fff0a0", 0.12]].forEach(([col, w]) => { for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], f = 1 - q.age / 0.42; if (f <= 0) break; if (Math.hypot(p.x - q.x, p.y - q.y) > r * 2) continue; const y = z => z.y - r * (0.3 + 0.17 * Math.sin(z.id * 0.55)); c.globalAlpha = q.k; c.beginPath(); c.moveTo(p.x, y(p)); c.lineTo(q.x, y(q)); ink(c, r * w * f, col); } });
    for (const p of pts) if (p.id % 7 === 0) { const h = hash(p.id), s = pop(p.age); if (!s) continue; c.globalAlpha = p.k; fi(c, () => stern(c, p.x, p.y - r * (0.35 + h * 0.75), r * 0.38 * s, h * 3 - p.dir * p.age * 6), h > 0.45 ? GOLD : "#5df0e0"); ink(c, r * 0.1, "#3a1c96"); }
    c.globalAlpha = 1; void t;
  },
};

// ---------- C: kleiner Zauberer: der Schuh trägt selbst einen Hut ----------
const C_SPITZE = t => band(0.55, 0.08, 1.75, u => 0.1 - Math.pow(u, 1.5) * (3.1 + 0.25 * Math.sin(t * 5)), u => 0.42 * Math.pow(1 - u, 0.9) + 0.09, 26);
const C_LEIB = (c, b) => { c.beginPath(); c.moveTo(-0.92, 0.5); c.bezierCurveTo(-1.08, 0.1, -1.06, -0.4, -0.86, -0.6); c.lineTo(0.2, -0.6); c.bezierCurveTo(0.4, -0.5, 0.48, -0.4, ...b.L[0]); b.L.forEach(p => c.lineTo(...p)); c.arc(b.x, b.y, 0.09, b.a - Math.PI / 2, b.a + Math.PI / 2); [...b.R].reverse().forEach(p => c.lineTo(...p)); c.closePath(); };
const C_SOHLE = c => { c.beginPath(); c.roundRect(-1.06, 0.42, 2.2, 0.42, 0.2); };
const C_HUT = t => band(-0.3, -0.58, 1.3, u => -1.62 - u * u * (1.9 + 0.35 * Math.sin(t * 4.2)), u => 0.56 * Math.pow(1 - u, 0.9) + 0.07, 20);
const C_KREMPE = c => { c.beginPath(); c.ellipse(-0.28, -0.6, 1.0, 0.2, 0.05, 0, TAU); };
const C = {
  idee: "Kleiner Zauberer: Schuh mit eigenem Hut",
  outline: s => [() => C_SOHLE(s.c), () => C_KREMPE(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, b = C_SPITZE(t), h = C_HUT(t), form = () => C_LEIB(c, b), wipp = 0.035 * Math.sin(t * 8.4);
    form(); ink(c, lw * 2.3, "#fff"); zug(c, h); ink(c, lw * 2.3, "#fff");
    fi(c, () => C_SOHLE(c), GOLD, lw);
    fi(c, form, vg(c, -0.5, 0.5, "#d98bff", "#b04df5"), lw);
    clip(c, form, () => { c.fillStyle = "#8b3ff0"; c.beginPath(); c.moveTo(-1.2, 0.22); c.quadraticCurveTo(0, 0.42, 1.4, 0.2); c.lineTo(1.4, 0.7); c.lineTo(-1.2, 0.7); c.fill(); [15, 20].forEach(i => { c.beginPath(); c.moveTo(...b.L[i]); c.lineTo(...b.R[i]); ink(c, lw * 0.6, "#ffe14d"); }); });
    form(); ink(c, lw);
    // Augen lugen unter der Krempe hervor
    const zu = (t + 1.3) % 2.7 < 0.13, blick = 0.04 * Math.sin(t * 1.6);
    [[-0.12, 0.19], [0.36, 0.19]].forEach(([x, R]) => { if (zu) return strich(c, INK, lw * 0.6, x - R * 0.8, -0.16, x, -0.04, x + R * 0.8, -0.16); fi(c, () => { c.beginPath(); c.ellipse(x, -0.17, R, R * 1.25, 0, 0, TAU); }, "#fff", lw * 0.65); c.fillStyle = INK; circ(c, x + 0.05 + blick, -0.13, R * 0.6); c.fill(); c.fillStyle = "#fff"; circ(c, x + blick, -0.2, R * 0.24); c.fill(); });
    strich(c, INK, lw * 0.5, 0.02, 0.18, 0.18, 0.3, 0.32, 0.18);
    c.save(); c.translate(0, wipp);
    fi(c, () => zug(c, h), vg(c, -1.6, -0.5, "#8b3ff0", "#5a22c4"), lw);
    clip(c, () => zug(c, h), () => { c.save(); c.translate(-0.28, -0.75); c.rotate(0.05); c.fillStyle = "#24d3d3"; c.fillRect(-0.8, -0.14, 1.6, 0.25); c.restore(); });
    zug(c, h); ink(c, lw);
    fi(c, () => stern(c, -0.3, -1.08, 0.17, 0.2 + 0.2 * Math.sin(t * 3)), GOLD);
    fi(c, () => C_KREMPE(c), vg(c, -0.8, -0.4, "#a566ff", "#6a2ad8"), lw);
    c.restore();
    glocke(c, b.x, b.y - 0.04, 0.23, Math.sin(t * 7) * 0.5, lw);
    funkel(c, h.x, h.y, 0.24 * (0.6 + 0.4 * Math.sin(t * 5)), "#fff3b0");
  },
  spur(c, pts, r, t) {
    // kleine Zauberwölkchen puffen, darüber Glitzer
    for (const p of pts) if (p.id % 6 === 0) { const h = hash(p.id), s = pop(p.age); if (!s) continue; c.globalAlpha = p.k; flausch(c, p.x, p.y - r * 0.24, r * 0.44 * s, r * 0.2 * s, 6, r * 0.14 * s, h * 3); ink(c, r * 0.18, "#7b35e0"); c.fillStyle = h > 0.5 ? "#ecd9ff" : "#ffd0f5"; c.fill(); }
    for (const p of pts) if (p.id % 4 === 1) { const h = hash(p.id), s = pop(p.age); if (!s) continue; c.globalAlpha = p.k; staub(c, p.x + Math.sin(p.age * 14 + h * 6) * r * 0.25, p.y - r * (0.6 + h * 0.35 + p.age * 1.1), r * 0.28 * s, t * 2 + h * 6, STAUB[p.id % 3]); ink(c, r * 0.05, "#7b35e0"); }
    c.globalAlpha = 1;
  },
};

export const varianten = [A, B, C];
