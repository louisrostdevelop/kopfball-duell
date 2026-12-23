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
const GOLD = "#ffd23f", GOLD2 = "#e69a00";

// Große Schnalle: goldener Rahmen mit Loch und Dorn
function schnalle(c, x, y, w, h, rot, lw, t) {
  c.save(); c.translate(x, y); c.rotate(rot);
  fi(c, () => { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 0.12); }, vg(c, -h / 2, h / 2, "#fff0a0", "#ffc21f"), lw * 0.75);
  fi(c, () => { c.beginPath(); c.roundRect(-w / 2 + 0.17, -h / 2 + 0.17, w - 0.34, h - 0.34, 0.05); }, "#5a2c18", lw * 0.5);
  linie(c, GOLD, 0.11, [-w / 2 + 0.1, 0], [w * 0.2, 0]);
  const q = ((t * 0.45) % 1) * 5; if (q < 1) { c.fillStyle = "#fff"; stern(c, w / 2 - 0.12, -h / 2 + 0.12, 0.2 * Math.sin(q * Math.PI), 4, 0.3); c.fill(); }
  c.restore();
}
// Münze, u = Drehung um die Hochachse
function muenze(c, y, R, u) {
  const w = Math.max(0.28, Math.abs(Math.cos(u))), hell = Math.cos(u) > 0;
  c.save(); c.translate(0, y); c.fillStyle = GOLD2; c.beginPath(); c.ellipse(0, 0, R * w, R, 0, 0, TAU); c.lineWidth = R * 0.5; c.strokeStyle = INK; c.stroke(); c.fill();
  c.fillStyle = hell ? "#ffe066" : GOLD; c.beginPath(); c.ellipse(-R * 0.08, -R * 0.08, R * w * 0.82, R * 0.82, 0, 0, TAU); c.fill();
  if (w > 0.5) { c.fillStyle = "#d98a00"; c.save(); c.scale(w, 1); stern(c, 0, 0, R * 0.52); c.fill(); c.restore(); }
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R * w * 0.45, -R * 0.45, R * 0.16 * w + 0.3, R * 0.2, 0.5, 0, TAU); c.fill(); c.restore();
}
const huepf = (a, h1, h2) => (a < 0.55 ? Math.sin(a / 0.55 * Math.PI) * h1 : Math.sin((a - 0.55) / 0.45 * Math.PI) * h2);

// ---------- A: Stulpenstiefel mit Papagei ----------
const STIEFEL = c => { c.beginPath(); c.moveTo(-0.92, 0.5); c.lineTo(-0.86, -0.7); c.lineTo(0.1, -0.7); c.quadraticCurveTo(0.08, -0.4, 0.42, -0.32); c.quadraticCurveTo(1.05, -0.36, 1.5, -0.14); c.quadraticCurveTo(1.92, 0.08, 1.84, 0.5); c.closePath(); };
const STULPE = c => { c.beginPath(); c.moveTo(-1.2, -1.04); c.quadraticCurveTo(-0.4, -0.84, 0.44, -1.04); c.quadraticCurveTo(0.4, -0.64, 0.2, -0.36); c.quadraticCurveTo(-0.36, -0.2, -0.98, -0.36); c.quadraticCurveTo(-1.18, -0.64, -1.2, -1.04); c.closePath(); };
const ABSATZ = c => { c.beginPath(); c.moveTo(-1.02, 0.4); c.lineTo(1.78, 0.4); c.quadraticCurveTo(1.98, 0.42, 1.92, 0.62); c.lineTo(0.05, 0.62); c.lineTo(-0.08, 0.88); c.lineTo(-0.94, 0.88); c.closePath(); };
const VOGEL = (c, y) => { c.beginPath(); c.moveTo(-0.92, -0.7); c.lineTo(-0.92, -1.16 + y); c.bezierCurveTo(-0.9, -1.36 + y, -0.98, -1.5 + y, -1.12, -1.58 + y); c.quadraticCurveTo(-0.9, -1.64 + y, -0.74, -1.54 + y); c.bezierCurveTo(-0.4, -1.78 + y, 0.04, -1.56 + y, 0.02, -1.14 + y); c.lineTo(0.02, -0.7); c.closePath(); };
const vogelY = t => 0.06 + 0.34 * Math.pow(Math.max(0, Math.sin(t * 1.7 - 2)), 8) - 0.035 * Math.sin(t * 6);
const A = {
  idee: "Stulpenstiefel, ein Papagei guckt aus dem Schaft",
  outline: s => [() => STULPE(s.c), () => STIEFEL(s.c), () => ABSATZ(s.c)],
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.6, y = vogelY(t), zu = (t % 2.6) < 0.13;
    VOGEL(c, y); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; c.stroke();   // weißer Rand geht mit
    // Papagei: duckt sich ab und zu, blinzelt
    fi(c, () => VOGEL(c, y), vg(c, -1.6, -0.7, "#5be36b", "#1fa84c"), lw * 0.75);
    clip(c, () => VOGEL(c, y), () => { c.fillStyle = "#ff4d4d"; circ(c, -0.94, -1.56 + y, 0.26); c.fill(); }); VOGEL(c, y); stroke(c, lw * 0.75);
    c.save(); c.translate(-0.4, -1.2 + y);
    fi(c, () => { c.beginPath(); c.moveTo(0.24, -0.22); c.quadraticCurveTo(0.86, -0.2, 0.64, 0.32); c.quadraticCurveTo(0.5, 0.14, 0.22, 0.16); c.closePath(); }, "#ffb51f", lw * 0.6);
    fi(c, () => circ(c, 0.04, -0.08, 0.2), "#fff", lw * 0.4);
    if (zu) { fi(c, () => circ(c, 0.04, -0.08, 0.2), "#3fcf5c", lw * 0.4); linie(c, INK, 0.07, [-0.1, -0.06], [0.18, -0.06]); } else { c.fillStyle = INK; circ(c, 0.09, -0.07, 0.11); c.fill(); c.fillStyle = "#fff"; circ(c, 0.05, -0.12, 0.045); c.fill(); }
    c.restore();
    fi(c, () => STIEFEL(c), vg(c, -0.6, 0.5, "#a85a2c", "#7a3a1c"), lw);
    clip(c, () => STIEFEL(c), () => {
      c.fillStyle = "rgba(10,18,48,.22)"; c.beginPath(); c.moveTo(-1.1, -0.5); c.quadraticCurveTo(-0.62, 0, -0.7, 0.5); c.lineTo(-1.1, 0.5); c.fill();
      bogen(c, "#e0935a", 0.09, 0.66, -0.18, 0.86, -0.2, 1.02, -0.17);
      fi(c, () => { c.beginPath(); c.moveTo(-1.1, -0.14); c.quadraticCurveTo(-0.3, 0.06, 0.2, -0.2); c.lineTo(0.3, 0.14); c.quadraticCurveTo(-0.2, 0.36, -1.1, 0.18); c.closePath(); }, "#4a2417", lw * 0.4);
      fi(c, () => { c.beginPath(); c.moveTo(1.24, 0.6); c.quadraticCurveTo(1.08, 0.0, 1.4, -0.3); c.lineTo(2.1, -0.3); c.lineTo(2.1, 0.6); c.closePath(); }, "#ffc93a", lw * 0.55); bogen(c, "#fff3b0", 0.1, 1.5, -0.02, 1.64, 0.06, 1.66, 0.2);
    });
    STIEFEL(c); stroke(c, lw);
    fi(c, () => STULPE(c), vg(c, -1, -0.3, "#ff5a4e", "#c9252f"), lw);
    clip(c, () => STULPE(c), () => { bogen(c, GOLD, 0.13, -1.1, -0.42, -0.36, -0.24, 0.3, -0.42); bogen(c, "rgba(255,255,255,.5)", 0.08, -0.98, -0.78, -0.95, -0.66, -0.88, -0.56); });
    STULPE(c); stroke(c, lw);
    fi(c, () => ABSATZ(c), "#3d2430", lw);
    schnalle(c, 0.3, 0.0, 0.74, 0.68, -0.16, lw, t);
  },
  // Münzen hüpfen zweimal auf und drehen sich
  spur(c, pts, r) {
    jeder(c, pts, 5, 0, (a, g, p) => { const z = zufall(p.id, 1), R = r * (0.36 + z * 0.08) * g; c.translate(-p.dir * a * r * 0.5, 0); muenze(c, -R - huepf(a, r * (0.8 + z * 0.35), r * 0.4), R, a * 9 + z * 6); });
  },
};

// ---------- B: Kapitänsschuh mit Ringelspitze und Fernrohr ----------
const KAPITAEN = c => { c.beginPath(); c.moveTo(-0.98, 0.5); c.lineTo(-0.9, -0.42); c.lineTo(0.2, -0.42); c.quadraticCurveTo(0.6, -0.12, 1.1, -0.1); c.quadraticCurveTo(1.62, -0.08, 1.56, -0.42); c.quadraticCurveTo(1.5, -0.72, 1.78, -0.76); c.quadraticCurveTo(2.16, -0.72, 2.08, -0.1); c.quadraticCurveTo(2.0, 0.42, 1.6, 0.5); c.closePath(); };
const WULST = c => { c.beginPath(); c.moveTo(-1.02, -0.86); c.quadraticCurveTo(-0.36, -0.7, 0.32, -0.86); c.quadraticCurveTo(0.66, -0.7, 0.4, -0.36); c.quadraticCurveTo(-0.36, -0.14, -1.06, -0.36); c.quadraticCurveTo(-1.34, -0.66, -1.02, -0.86); c.closePath(); };
const KSOHLE = c => { c.beginPath(); c.moveTo(-1.04, 0.42); c.lineTo(1.62, 0.42); c.quadraticCurveTo(1.76, 0.5, 1.6, 0.64); c.lineTo(0, 0.64); c.lineTo(-0.1, 0.88); c.lineTo(-1.0, 0.88); c.closePath(); };
const auszug = t => { const q = (t * 0.4) % 1; return q < 0.15 ? q / 0.15 : q < 0.7 ? 1 : q < 0.85 ? 1 - (q - 0.7) / 0.15 : 0; };
const ROHR = (c, e) => { c.beginPath(); c.save(); c.translate(-0.62, -0.62); c.rotate(-0.72); c.rect(0.2, -0.2, 0.86 + e * 0.22, 0.4); c.rect(0.76 + e * 0.22, -0.31, 0.3, 0.62); c.restore(); };
const B = {
  idee: "Kapitänsschuh mit Ringelspitze, das Fernrohr fährt aus",
  outline: s => [() => WULST(s.c), () => KAPITAEN(s.c), () => KSOHLE(s.c)],
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.6, e = auszug(t);
    ROHR(c, e); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; c.stroke();
    c.save(); c.translate(-0.62, -0.62); c.rotate(-0.72);
    const teil = (x, w, h, f) => fi(c, () => { c.beginPath(); c.roundRect(x, -h, w, h * 2, 0.05); }, f, lw * 0.6);
    c.beginPath(); c.rect(0.2, -0.2, 0.86 + e * 0.22, 0.4); c.rect(0.76 + e * 0.22, -0.31, 0.3, 0.62); stroke(c, lw);
    teil(0, 0.8, 0.18, "#ffe48a"); teil(0.3 + e * 0.22, 0.6, 0.24, "#c46a34"); teil(0.76 + e * 0.22, 0.3, 0.31, GOLD); teil(1.0 + e * 0.22, 0.07, 0.27, "#8fe3ff");
    linie(c, "rgba(255,255,255,.65)", 0.07, [0.44 + e * 0.22, -0.1], [0.6 + e * 0.22, -0.1]);
    if (e === 1) { const q = Math.sin(((t * 0.4) % 1 - 0.15) / 0.55 * Math.PI); if (q > 0.1) { stern(c, 1.2, -0.3, 0.23 * q, 4, 0.36, 0.7); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#fffbe0"; c.fill(); } }
    c.restore();
    fi(c, () => KAPITAEN(c), vg(c, -0.7, 0.5, "#3f7df0", "#1e3fa8"), lw);
    clip(c, () => KAPITAEN(c), () => { c.fillStyle = "rgba(10,18,48,.25)"; c.beginPath(); c.moveTo(-1.1, -0.4); c.quadraticCurveTo(-0.6, 0, -0.68, 0.5); c.lineTo(-1.1, 0.5); c.fill(); bogen(c, GOLD, 0.12, 0.7, 0.44, 0.95, 0.12, 1.5, 0.14); bogen(c, "#8fb8ff", 0.09, 1.76, -0.5, 1.9, -0.44, 1.86, -0.12); });
    KAPITAEN(c); stroke(c, lw);
    fi(c, () => WULST(c), vg(c, -0.86, -0.2, "#fffaf0", "#e2d3b8"), lw);
    clip(c, () => WULST(c), () => { [-0.8, -0.36, 0.08].forEach((x, i) => bogen(c, "rgba(10,18,48,.28)", 0.07, x, -0.7, x + 0.06, -0.52, x + (i - 1) * 0.05, -0.36)); });
    WULST(c); stroke(c, lw);
    fi(c, () => KSOHLE(c), "#2b2140", lw);
    fi(c, () => circ(c, 1.72, -0.74 + Math.sin(t * 5) * 0.03, 0.17), GOLD, lw * 0.7);
    schnalle(c, 0.18, 0.02, 0.72, 0.58, 0.1, lw, t + 1);
  },
  // Münzen rollen aufrecht aus und funkeln
  spur(c, pts, r) {
    jeder(c, pts, 6, 0, (a, g, p) => { const z = zufall(p.id, 2), R = r * 0.42 * g; c.translate(-p.dir * a * r * 0.9, 0); muenze(c, -R - huepf(a, r * 0.45, r * 0.14), R, a * 5 + z * 6); });
    jeder(c, pts, 6, 3, (a, g, p) => { c.fillStyle = "#fff3a8"; stern(c, 0, -r * (0.35 + zufall(p.id, 3) * 0.7 + a * 0.3), r * 0.3 * g, 4, 0.34); c.fill(); });
  },
};

// ---------- C: Der Stiefel ist ein Schiff ----------
const RUMPF = c => { c.beginPath(); c.moveTo(-1.14, -0.72); c.lineTo(-0.34, -0.66); c.lineTo(-0.26, -0.3); c.quadraticCurveTo(0.6, -0.16, 1.24, -0.34); c.lineTo(2.02, -0.6); c.quadraticCurveTo(1.92, 0.3, 1.36, 0.72); c.lineTo(-0.86, 0.72); c.quadraticCurveTo(-1.1, 0.1, -1.14, -0.72); c.closePath(); };
const SEGEL = (c, w) => { c.beginPath(); c.moveTo(0.06, -1.36); c.quadraticCurveTo(0.62 + w, -1.4, 0.98 + w * 0.5, -1.26); c.quadraticCurveTo(1.36 + w, -0.86, 1.04 + w * 0.5, -0.46); c.quadraticCurveTo(0.6 + w, -0.6, 0.0, -0.48); c.quadraticCurveTo(0.32 + w, -0.92, 0.06, -1.36); c.closePath(); };
const WELLE = (c, t) => { c.beginPath(); c.moveTo(-1.16, 0.92); for (let i = 0; i <= 24; i++) { const x = -1.16 + i * 0.128; c.lineTo(x, 0.56 + Math.sin(x * 6.2 + t * 6) * 0.075); } c.lineTo(1.92, 0.92); c.closePath(); };
const C = {
  idee: "Stiefel als Piratenschiff, Segel bläht sich, Wellen als Sohle",
  outline: s => [() => SEGEL(s.c, 0.04), () => { s.c.beginPath(); s.c.rect(0.0, -1.5, 0.08, 1.2); }, () => RUMPF(s.c), () => WELLE(s.c, 0)],
  draw(s, t0, lw) {
    const c = s.c, t = t0 ?? 0.6, w = Math.sin(t * 2.6) * 0.07, f = Math.sin(t * 7) * 0.05;
    fi(c, () => { c.beginPath(); c.moveTo(0.02, -1.52); c.quadraticCurveTo(-0.3, -1.6 + f, -0.62, -1.44 - f); c.lineTo(-0.44, -1.3); c.lineTo(-0.62, -1.12 - f); c.quadraticCurveTo(-0.3, -1.18 + f, 0.02, -1.1); c.closePath(); }, "#ff4d4d", lw * 0.6);
    linie(c, INK, 0.24, [0.04, -1.48], [0.04, -0.3]); linie(c, "#c77b3f", 0.1, [0.04, -1.48], [0.04, -0.3]);
    fi(c, () => SEGEL(c, w), "#fff6e0", lw * 0.8);
    clip(c, () => SEGEL(c, w), () => { bogen(c, "#ff4d4d", 0.17, 0.0, -1.1, 0.7 + w, -1.16, 1.4, -1.0); bogen(c, "#ff4d4d", 0.17, 0.0, -0.74, 0.7 + w, -0.84, 1.4, -0.7); });
    SEGEL(c, w); stroke(c, lw * 0.8);
    fi(c, () => RUMPF(c), vg(c, -0.7, 0.7, "#c9763a", "#8a4520"), lw);
    clip(c, () => RUMPF(c), () => {
      c.beginPath(); c.moveTo(-1.2, -0.12); c.quadraticCurveTo(0.6, 0.12, 2.1, -0.3); c.lineTo(2.1, -0.8); c.lineTo(-1.2, -0.8); c.closePath(); c.fillStyle = "#e39a55"; c.fill();
      bogen(c, GOLD, 0.13, -1.2, -0.1, 0.6, 0.14, 2.1, -0.3); bogen(c, "rgba(10,18,48,.3)", 0.06, -1.2, 0.26, 0.6, 0.46, 1.9, 0.14);
    });
    RUMPF(c); stroke(c, lw);
    [-0.72].forEach(x => { fi(c, () => circ(c, x, -0.36, 0.17), "#8fe3ff", lw * 0.6); c.fillStyle = "#fff"; circ(c, x - 0.05, -0.41, 0.045); c.fill(); });
    fi(c, () => { c.beginPath(); c.roundRect(1.72, -0.78, 0.36, 0.24, 0.12); }, GOLD, lw * 0.7);
    fi(c, () => WELLE(c, t), vg(c, 0.5, 0.95, "#4cc9ff", "#1f7fe0"), lw);
    clip(c, () => WELLE(c, t), () => { for (let i = 0; i < 24; i++) { const x = -1.16 + i * 0.128; linie(c, "#fff", 0.07, [x, 0.67 + Math.sin(x * 6.2 + t * 6) * 0.075], [x + 0.128, 0.67 + Math.sin((x + 0.128) * 6.2 + t * 6) * 0.075]); } });
    WELLE(c, t); stroke(c, lw);
    schnalle(c, 0.46, 0.04, 0.72, 0.62, 0.02, lw, t);
  },
  // Münzen springen aus dem Kielwasser
  spur(c, pts, r) {
    jeder(c, pts, 3, 1, (a, g, p) => { const h = r * (0.6 + zufall(p.id, 9) * 0.25) * g * (1 - a * 0.5), b = r * 0.36 * g, w = () => { c.beginPath(); c.moveTo(-b * 1.5, 0); c.quadraticCurveTo(-b * 0.2, 0, p.dir * b * 0.5, -h); c.quadraticCurveTo(b * 0.5, -h * 0.2, b * 1.5, 0); c.closePath(); }; w(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); w(); c.fillStyle = p.id % 2 ? "#4cc9ff" : "#d9f6ff"; c.fill(); });
    jeder(c, pts, 6, 0, (a, g, p) => { const z = zufall(p.id, 4), R = r * 0.38 * g; c.translate(-p.dir * a * r * (0.2 + z), 0); muenze(c, -R * 0.6 - Math.sin(a * Math.PI) * r * (0.8 + z * 0.35), R, a * 10 + z * 6); });
  },
};
export const varianten = [A, B, C];
