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

// Ohr: weiches Band, die Welle läuft von der Wurzel zur Spitze
const ohrBand = (x, y, len, w, a, bieg, t, hub, ph = 0) => band(x, y, len, u => a + bieg * u + hub * Math.sin(t * 8 - u * 1.9 + ph) * (0.35 + u * 0.65), u => w * (0.6 + 0.4 * Math.sin(u * Math.PI * 0.9)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 5))), 20);
function ohr(c, b, col, innen, lw) {
  fi(c, () => zug(c, b), col, lw);
  const mix = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], seg = b.L.map((p, i) => [mix(p, b.R[i], 0.3), mix(p, b.R[i], 0.7)]).slice(3, -3);
  fi(c, () => { c.beginPath(); seg.forEach(q => c.lineTo(...q[0])); [...seg].reverse().forEach(q => c.lineTo(...q[1])); c.closePath(); }, innen);
}
function auge(c, x, y, R, t, lw) {
  if ((t + 1.3) % 2.4 < 0.13) return strich(c, INK, lw * 0.65, x - R, y, x, y + R * 0.8, x + R, y);
  c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, R * 0.92, R * 1.2, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; circ(c, x - R * 0.28, y - R * 0.42, R * 0.38); c.fill(); circ(c, x + R * 0.32, y + R * 0.45, R * 0.18); c.fill();
}
// Aufgenähter Knopf mit zwei schrägen Löchern
function knopf(c, x, y, R, lw) { fi(c, () => circ(c, x, y, R), "#e0245e", lw * 0.7); const d = R * 0.36; c.beginPath(); c.arc(x, y, R * 0.68, 2.6, 5.4); ink(c, R * 0.2, "#ff86ad"); c.fillStyle = INK; circ(c, x - d * 0.6, y + d * 0.7, R * 0.19); c.fill(); circ(c, x + d * 0.75, y - d * 0.25, R * 0.19); c.fill(); }
const backe = (c, x, y, R) => { c.fillStyle = "rgba(255,70,130,.42)"; c.beginPath(); c.ellipse(x, y, R, R * 0.65, 0, 0, TAU); c.fill(); };

// Möhre, Spitze unten bei 0/0, Höhe H ohne Kraut
function moehre(c, x, y, H, rot, lw) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = "round";
  [-0.55, 0.55, 0].forEach(a => { c.save(); c.translate(0, -H * 0.88); c.rotate(a); fi(c, () => { c.beginPath(); c.ellipse(0, -H * 0.32, H * 0.13, H * 0.34, 0, 0, TAU); }, a ? "#35b34a" : "#6fdc55", lw); c.restore(); });
  fi(c, () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-H * 0.2, -H * 0.2, -H * 0.42, -H * 0.62, -H * 0.3, -H * 0.86); c.quadraticCurveTo(0, -H * 1.08, H * 0.3, -H * 0.86); c.bezierCurveTo(H * 0.42, -H * 0.62, H * 0.2, -H * 0.2, 0, 0); c.closePath(); }, "#ff8a1f", lw);
  c.fillStyle = "#ffc27a"; c.beginPath(); c.ellipse(-H * 0.13, -H * 0.68, H * 0.06, H * 0.14, 0.2, 0, TAU); c.fill(); c.restore();
}
function bluemchen(c, x, y, R, rot, col, lw) {
  c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; c.moveTo(Math.cos(a) * R * 0.58 + R * 0.46, Math.sin(a) * R * 0.58); c.arc(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58, R * 0.46, 0, TAU); } ink(c, lw * 2); c.fillStyle = col; c.fill(); fi(c, () => circ(c, 0, 0, R * 0.34), "#ffd23f", lw * 0.7); c.restore();
}

// ---------- A: Hase im Profil, Schlappohren wehen nach hinten ----------
const A_LEIB = c => { c.beginPath(); c.moveTo(-0.98, 0.5); c.bezierCurveTo(-1.14, 0.0, -1.08, -0.62, -0.72, -0.68); c.bezierCurveTo(-0.3, -0.7, -0.1, -0.42, 0.22, -0.56); c.bezierCurveTo(0.45, -0.98, 1.05, -1.05, 1.4, -0.7); c.bezierCurveTo(1.66, -0.46, 1.98, -0.28, 1.96, 0.1); c.quadraticCurveTo(1.94, 0.5, 1.6, 0.5); c.closePath(); };
const A_SOHLE = c => { c.beginPath(); c.roundRect(-1.1, 0.42, 2.98, 0.44, 0.22); };
const A_OHR = (t, i) => ohrBand(i ? 1.02 : 0.72, i ? -0.8 : -0.72, i ? 1.15 : 1.5, i ? 0.24 : 0.29, Math.PI + (i ? 1.45 : 0.72), i ? -1.5 : -1.15, t, 0.3, i ? 0.9 : 0);
const A_SCHWANZ = c => flausch(c, -1.12, 0.12, 0.23, 0.23, 8, 0.09);
const A = {
  idee: "Profil-Hase, Ohren wehen nach hinten",
  outline: s => [() => A_SCHWANZ(s.c), () => A_SOHLE(s.c), () => A_LEIB(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, o0 = A_OHR(t, 0), o1 = A_OHR(t, 1);
    [o0, o1].forEach(b => { zug(c, b); ink(c, lw * 2.3, "#fff"); });
    ohr(c, o1, "#f58ab4", "#ff5f98", lw);
    fa(c, () => A_SCHWANZ(c), "#fff", lw);
    fi(c, () => A_LEIB(c), vg(c, -0.9, 0.5, "#ffc9de", "#ff9cc2"), lw);
    clip(c, () => A_LEIB(c), () => {
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(1.72, 0.16, 0.5, 0.38, 0, 0, TAU); c.fill();
      c.fillStyle = "rgba(225,70,130,.25)"; c.beginPath(); c.moveTo(-1.2, 0.1); c.quadraticCurveTo(0, 0.45, 1.1, 0.3); c.lineTo(1.1, 0.6); c.lineTo(-1.2, 0.6); c.fill();
      // Pfote als Tasche am Bauch
      strich(c, "#e0598f", 0.08, 0.05, 0.42, 0.18, 0.08, 0.5, 0.2);
      strich(c, "rgba(255,255,255,.75)", 0.09, 0.72, -0.72, 0.95, -0.82, 1.15, -0.72);
    });
    A_LEIB(c); ink(c, lw);
    // kuscheliges Futter an der Öffnung
    fa(c, () => flausch(c, -0.44, -0.66, 0.42, 0.1, 8, 0.1, 0.2), "#fff", lw * 0.85);
    fi(c, () => A_SOHLE(c), vg(c, 0.42, 0.86, "#ffffff", "#ffdbe8"), lw);
    auge(c, 1.2, -0.3, 0.17, t, lw); backe(c, 1.02, 0.08, 0.17);
    fi(c, () => { c.beginPath(); c.roundRect(1.58, 0.2, 0.17, 0.2, 0.05); }, "#fff", lw * 0.45); strich(c, INK, lw * 0.5, 1.86, 0.08, 1.74, 0.28, 1.46, 0.16);
    knopf(c, 1.87, -0.1 + 0.02 * Math.sin(t * 9), 0.18, lw);
    ohr(c, o0, "#ffc0d9", "#ff6f9f", lw);
  },
  spur(c, pts, r) {
    for (const p of pts) if (p.id % 6 === 0) { const h = hash(p.id), s = pop(p.age); if (!s) continue; c.globalAlpha = p.k;
      c.fillStyle = "rgba(110,64,30,.75)"; c.beginPath(); c.ellipse(p.x, p.y, r * 0.3 * Math.min(1, s), r * 0.09, 0, 0, TAU); c.fill();
      moehre(c, p.x, p.y + r * 0.04 - r * 0.3 * Math.sin(Math.min(1, p.age / 0.3) * Math.PI), r * (0.8 + h * 0.2) * s, (h - 0.5) * 0.7, r * 0.09); }
    c.globalAlpha = 1;
  },
};

// ---------- B: Möhren-Pantoffel, Häschen guckt heraus ----------
const B_MOEHRE = c => { c.beginPath(); c.moveTo(-0.92, 0.72); c.bezierCurveTo(-1.24, 0.4, -1.2, -0.42, -0.86, -0.52); c.bezierCurveTo(-0.4, -0.62, 0.1, -0.56, 0.6, -0.38); c.bezierCurveTo(1.15, -0.2, 1.75, 0.18, 2.08, 0.56); c.quadraticCurveTo(2.2, 0.82, 1.85, 0.85); c.lineTo(-0.5, 0.85); c.quadraticCurveTo(-0.8, 0.85, -0.92, 0.72); c.closePath(); };
const B_KRAUT = t => [-2.55, -2.95, -3.4].map((a, i) => ohrBand(-0.98, -0.02 + i * 0.12, 0.56, 0.15, a, 0.2, t, 0.14, i));
const B_KOPF = c => { c.beginPath(); c.ellipse(-0.18, -0.76, 0.56, 0.48, 0, 0, TAU); };
const B_OHR = (t, i) => ohrBand(i ? 0.0 : -0.38, -1.06, 0.98, 0.2, i ? -0.85 : -2.29, i ? 1.7 : -1.7, t, i ? -0.38 : 0.38);
const B = {
  idee: "Möhren-Pantoffel, Häschen guckt heraus",
  outline: s => [() => B_MOEHRE(s.c), () => B_KOPF(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, kr = B_KRAUT(t), oo = [B_OHR(t, 0), B_OHR(t, 1)], hup = 0.05 * Math.sin(t * 8);
    [...kr, ...oo].forEach(b => { zug(c, b); ink(c, lw * 2.3, "#fff"); });
    kr.forEach((b, i) => fi(c, () => zug(c, b), i % 2 ? "#6fdc55" : "#35b34a", lw * 0.9));
    c.save(); c.translate(0, hup);
    oo.forEach(b => ohr(c, b, "#fff4e6", "#ff8fb3", lw));
    fi(c, () => B_KOPF(c), vg(c, -1.1, -0.3, "#ffffff", "#ffe6cf"), lw);
    auge(c, -0.4, -0.92, 0.13, t, lw); auge(c, 0.1, -0.92, 0.13, t, lw); backe(c, -0.54, -0.7, 0.11); backe(c, 0.24, -0.7, 0.11); knopf(c, -0.15, -0.74, 0.13, lw * 0.8);
    c.restore();
    fi(c, () => B_MOEHRE(c), vg(c, -0.55, 0.85, "#ffa63d", "#ff8a1f", "#ee6a0c"), lw);
    clip(c, () => B_MOEHRE(c), () => { [[-0.72, 0.1, 0.36], [-0.3, 0.45, 0.4], [0.55, 0.62, 0.34], [0.72, 0.04, 0.26], [1.28, 0.42, 0.24]].forEach(([x, y, w]) => strich(c, "#c94f06", 0.09, x - w / 2, y, x, y + 0.08, x + w / 2, y)); strich(c, "rgba(255,240,200,.85)", 0.1, 0.62, -0.22, 0.95, -0.12, 1.25, 0.06); });
    B_MOEHRE(c); ink(c, lw);
    // Pfoten über dem Rand
    [-0.5, 0.18].forEach(x => { fi(c, () => { c.beginPath(); c.ellipse(x, -0.36, 0.17, 0.2, 0, 0, TAU); }, "#fff4e6", lw * 0.8); strich(c, INK, 0.05, x, -0.3, x, -0.21); });
  },
  spur(c, pts, r) {
    // Blümchen wachsen am Stiel
    const F = ["#ffffff", "#ff8fc0", "#8fd3ff", "#ffe14d"]; c.lineCap = "round";
    for (const p of pts) if (p.id % 5 === 0) { const h = hash(p.id), s = pop(p.age); if (!s) continue; c.globalAlpha = p.k; const H = r * (0.45 + h * 0.6) * s, x = p.x + r * 0.15 * (h - 0.5);
      strich(c, INK, r * 0.24, p.x, p.y, p.x, p.y - H * 0.6, x, p.y - H); strich(c, "#4cc94a", r * 0.11, p.x, p.y, p.x, p.y - H * 0.6, x, p.y - H);
      bluemchen(c, x, p.y - H, r * 0.36 * s, h * 6 + p.age * 3, F[p.id / 5 % 4 | 0], r * 0.08); }
    c.globalAlpha = 1;
  },
};

// ---------- C: Widderhase von vorn, Ohren schlagen wie Flügel ----------
const C_LEIB = c => { c.beginPath(); c.moveTo(-0.95, 0.56); c.bezierCurveTo(-1.24, 0.0, -1.1, -0.56, -0.72, -0.6); c.bezierCurveTo(-0.3, -0.62, 0.2, -0.4, 0.6, -0.4); c.lineTo(0.7, 0.56); c.closePath(); };
const C_KOPF = c => { c.beginPath(); c.moveTo(0.86, -1.02); c.bezierCurveTo(1.42, -1.02, 1.6, -0.6, 1.66, -0.2); c.bezierCurveTo(1.86, 0.3, 1.5, 0.62, 0.86, 0.62); c.bezierCurveTo(0.22, 0.62, -0.14, 0.3, 0.06, -0.2); c.bezierCurveTo(0.12, -0.6, 0.3, -1.02, 0.86, -1.02); c.closePath(); };
const C_SOHLE = c => { c.beginPath(); c.roundRect(-1.1, 0.46, 2.94, 0.4, 0.2); };
const C_OHR = (t, i) => { const f = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(t * 8)); return i ? ohrBand(1.1, -0.84, 1.35, 0.23, -0.75 - f * 0.3, 2.9 - f * 0.9, t, 0.1) : ohrBand(0.62, -0.84, 1.55, 0.25, Math.PI + 0.65 + f * 0.3, -2.6 + f * 1.0, t, -0.1); };
const C = {
  idee: "Widderhase von vorn, Ohren schlagen",
  outline: s => [() => C_SOHLE(s.c), () => C_LEIB(s.c), () => C_KOPF(s.c)],
  draw(s, t = 1.2, lw) {
    const c = s.c, o = [C_OHR(t, 0), C_OHR(t, 1)];
    o.forEach(b => { zug(c, b); ink(c, lw * 2.3, "#fff"); });
    fi(c, () => C_LEIB(c), vg(c, -0.6, 0.56, "#8fa8e0", "#6f86c8"), lw);
    fa(c, () => flausch(c, -0.44, -0.58, 0.42, 0.1, 8, 0.1, 0.2), "#fff1dc", lw * 0.85);
    // Herzflicken an der Ferse
    c.save(); c.translate(-0.6, 0.06); fi(c, () => { c.beginPath(); c.moveTo(0, 0.24); c.bezierCurveTo(-0.42, -0.04, -0.2, -0.34, 0, -0.12); c.bezierCurveTo(0.2, -0.34, 0.42, -0.04, 0, 0.24); c.closePath(); }, "#ff6f9f", lw * 0.6); c.restore();
    fi(c, () => C_SOHLE(c), vg(c, 0.46, 0.86, "#ffffff", "#ccd8f8"), lw);
    fi(c, () => C_KOPF(c), vg(c, -1, 0.6, "#bccdf5", "#93abe6"), lw);
    clip(c, () => C_KOPF(c), () => { c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0.86, 0.34, 0.6, 0.42, 0, 0, TAU); c.fill(); strich(c, "rgba(255,255,255,.75)", 0.09, 0.42, -0.66, 0.52, -0.82, 0.7, -0.88); });
    C_KOPF(c); ink(c, lw);
    auge(c, 0.46, -0.28, 0.18, t, lw); auge(c, 1.26, -0.28, 0.18, t, lw); backe(c, 0.3, 0.12, 0.16); backe(c, 1.42, 0.12, 0.16);
    fi(c, () => { c.beginPath(); c.roundRect(0.7, 0.28, 0.32, 0.28, 0.07); }, "#fff", lw * 0.5); strich(c, INK, lw * 0.35, 0.86, 0.32, 0.86, 0.52);
    strich(c, INK, lw * 0.55, 0.86, 0.14, 0.82, 0.36, 0.6, 0.3); strich(c, INK, lw * 0.55, 0.86, 0.14, 0.9, 0.36, 1.12, 0.3);
    knopf(c, 0.86, 0.02 + 0.02 * Math.sin(t * 9), 0.19, lw);
    ohr(c, o[0], "#a5b9ee", "#ff8fb8", lw); ohr(c, o[1], "#a5b9ee", "#ff8fb8", lw);
  },
  spur(c, pts, r) {
    // Hoppelbögen: Möhre und Blümchen hüpfen abwechselnd davon
    for (const p of pts) if (p.id % 7 === 0) { const h = hash(p.id), s = pop(p.age); if (!s) continue; c.globalAlpha = p.k; const u = p.age / 0.5, y = p.y - r * 3.4 * u * (1 - u) * (0.8 + h * 0.4), x = p.x - p.dir * r * u * 0.9;
      if (p.id % 2) moehre(c, x, y, r * 0.72 * s, -p.dir * (0.5 + u * 1.4), r * 0.09); else bluemchen(c, x, y - r * 0.35, r * 0.4 * s, u * 5, h > 0.5 ? "#ffffff" : "#ff8fc0", r * 0.08); }
    c.globalAlpha = 1;
  },
};

export const varianten = [A, B, C];
