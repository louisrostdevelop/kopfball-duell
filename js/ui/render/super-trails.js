// Spuren der 24 Supers: jede mit eigener Form, passend zur Wirkung. Reine Zeichnung aus der Bahn des Balls, ohne eigenen
// Zufall und ohne Teilchen: Wiederholung, 60 und 144 Hz und Korrekturen online zeigen dasselbe.
// Die Teile bleiben an ihrem Ort in der Welt liegen (Punkt-Nummer id) und vergehen mit ihrem Alter.
import { G } from "../../content/config.js";
import { INK, TAU } from "./paint.js";
import { box, clamp, ell, poly, shape, star } from "./layers.js";

const LEBEN = 0.5;                                     // so lange bleibt ein Stück der Spur
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Bahn mit Querrichtung je Punkt; pts: neuester zuerst { x, y, r, id, age, a } */
function bahn(pts, dauer, vx, vy) {
  const out = [], v = Math.hypot(vx, vy); let w = 0, nx = v > 1 ? -vy / v : 0, ny = v > 1 ? vx / v : 1;   // steht der Ball noch: Schussrichtung
  for (let i = 0; i < pts.length && pts[i].age <= dauer; i++) {
    const p = pts[i], q = pts[i + 1] || p, dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
    if (d > 1) { nx = -dy / d; ny = dx / d; }
    out.push({ x: p.x, y: p.y, nx, ny, u: p.age / dauer, id: p.id, a: p.a, auf: p.y <= q.y, w }); w += d;   // w: Weg bis zum Ball
  }
  return out;
}
/** Zunge hinter dem Ball: vorne rund, hinten spitz; zack: gezackter Rand, welle: Flattern */
function zunge(c, B, r, len, zack = 0, welle = 0, t = 0) {
  const n = B.length; if (n < 2) return false;
  const h = B[0], a = Math.atan2(h.ny, h.nx), P = B.filter(p => p.u <= len); if (!P.length) return false;   // Rest einer beendeten Spur: diese Lage ist schon vergangen
  const e = P[P.length - 1], ende = Math.max(e.w, 0.01);
  // Spitze: auch die kurze Spur direkt nach dem Schuss läuft spitz aus
  const kurz = Math.max(0, r * 1.7 - Math.hypot(h.x - e.x, h.y - e.y)), sx = e.x - e.ny * kurz, sy = e.y + e.nx * kurz;
  c.beginPath(); c.arc(h.x, h.y, r, a - Math.PI, a);   // Bogen um die Vorderseite
  const rand = (p, s, j) => {
    const k = p.w / ende, q = r * (1 - k) ** 0.75 * (1 + (p.id % 2 ? zack : -zack * 0.4) * Math.min(1, k * 4)) + Math.sin(t * 40 + p.id * 2) * welle * k;
    if (j) c.lineTo(p.x + p.nx * q * s, p.y + p.ny * q * s);
  };
  if (kurz > r * 0.5) { c.lineTo(sx, sy); c.closePath(); return true; }
  P.forEach((p, j) => rand(p, 1, j)); c.lineTo(sx, sy); for (let j = P.length - 1; j >= 0; j--) rand(P[j], -1, j);
  c.closePath(); return true;
}
/** Zungen in mehreren Lagen, außen mit dunkler Kontur; lagen: [Farbe, Breite, Länge] */
function flamme(c, B, r, lagen, t, zack = 0.34, welle = 3) {
  lagen.forEach(([col, w, len], i) => {
    if (!zunge(c, B, r * w, len, zack, welle, t)) return;
    if (!i) { c.lineJoin = "round"; c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); }
    c.fillStyle = col; c.fill();
  });
}
/** Band gleichmäßiger Breite, läuft hinten aus */
function strich(c, B, w, col, von = 0, bis = 1) {
  c.lineCap = c.lineJoin = "round"; c.strokeStyle = col;
  c.lineWidth = w; c.beginPath(); let an = false;
  for (const p of B) if (p.u >= von && p.u <= bis) { if (an) c.lineTo(p.x, p.y); else { c.moveTo(p.x, p.y); an = true; } }
  c.stroke();
}
/** Jedes m-te Stück der Bahn: fn(p, k Alter 0..1, z fester Zufall 0..1) */
function stuecke(c, B, m, fn) {
  for (let i = B.length - 1; i > 0; i--) { const p = B[i]; if (p.id % m) continue; c.globalAlpha = (p.a ?? 1) * clamp((1 - p.u) * 2.2, 0, 1); fn(p, p.u, hash(p.id)); }
  c.globalAlpha = 1;
}
const wolke = (c, x, y, r, col) => { shape(c, ell(x, y, r), col, INK, 4); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.3, r * 0.45, 0, TAU); c.fill(); };
function herz(x, y, s) { return c => { c.moveTo(x, y + s * 0.8); c.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.2, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.8); c.closePath(); }; }
/** Heller Kern: der Ball steht immer frei vor seiner Spur */
const kern = (c, o, col = "#fffbe0", q = 1.28) => { c.globalAlpha = o.a; shape(c, ell(o.x, o.y, o.r * q), col, null); c.globalAlpha = 1; };
const boden = (c, x, col, w = 170) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, G + 2, w, 13, 0, 0, TAU); c.fill(); };
const gedreht = (c, x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); };

const FEUER = [["#ff4a1c", 2, 0.62], ["#ff9a26", 1.6, 0.5], ["#ffe14d", 1.22, 0.36]];
const funken = (c, B, cols, m = 4) => stuecke(c, B, m, (p, k, z) => shape(c, star(p.x + p.nx * (z - 0.5) * 70, p.y + p.ny * (z - 0.5) * 70 - k * 46, 8, 17 + z * 7, 4, z * 3), cols[(p.id / m) % cols.length | 0], INK, 3));

/** Bahnen aller drei Bälle (Dreifach, Copy-Paste), der echte sieht genauso aus wie die beiden anderen */
function drillinge(o) {
  const b = o.b, d = Math.hypot(b.fxDX, b.fxDY) || 1, px = -b.fxDY / d, py = b.fxDX / d;
  return [-1, 0, 1].map(k => {
    const B = [];
    for (let i = 0; i < 24; i++) {
      const age = i / 60; if (age > b.fxT) break;
      const amp = (k === b.fxK ? 75 : 95) * Math.sin(Math.min(1, (b.fxT - age) / 0.35) * Math.PI / 2) * k;
      B.push({ x: b.fxBX - b.fxDX * age + px * amp, y: b.fxBY - b.fxDY * age + py * amp, nx: px, ny: py, u: age / 0.4, w: age * d, id: Math.round((b.fxT - age) * 60) + 600, a: 1 });
    }
    return B;
  });
}

// o: { b, t, x, y, r, a (Deckkraft), B (Bahn), hi (Grafik hoch), an (Super läuft noch), dir }
const SPUR = {
  fire(c, o) { boden(c, o.x - o.dir * 80, "rgba(255,170,60,.32)", 210); flamme(c, o.B, o.r, FEUER, o.t); kern(c, o); funken(c, o.B, ["#ff9a26", "#ffe14d"]); },
  // Eis: Bahn gefriert zu Kristallen
  ice(c, o) {
    if (zunge(c, o.B, o.r * 1.4, 0.75, 0.3, 0)) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#4fc3f0"; c.fill(); } if (zunge(c, o.B, o.r * 0.9, 0.6, 0.3, 0)) { c.fillStyle = "#e9fbff"; c.fill(); }
    stuecke(c, o.B, 3, (p, k, z) => gedreht(c, p.x, p.y, Math.atan2(p.ny, p.nx) + (p.id % 2 ? 0.55 : 2.6) * o.dir + (z - 0.5) * 0.5, () => { const L = (34 + z * 20) * Math.min(1, k * 6 + 0.3); shape(c, poly([[0, -L], [11, -L * 0.3], [8, L * 0.6], [-8, L * 0.6], [-11, -L * 0.3]]), "#7fe3ff", INK, 4); c.fillStyle = "#e9fbff"; c.beginPath(); poly([[0, -L * 0.8], [3, -L * 0.2], [1, L * 0.5], [-5, L * 0.4], [-5, -L * 0.25]])(c); c.fill(); }));
    kern(c, o, "#dff8ff", 1.3);
  },
  // Donner: gezackter Blitz als Bahn, kleine Entladungen am Ball
  thunder(c, o) {
    const B = o.B.filter((p, i) => !i || p.id % 3 === 0);
    for (const [w, col] of [[26, INK], [17, "#ffb800"], [8, "#fffbd0"]]) { c.lineJoin = "miter"; c.lineCap = "round"; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); B.forEach((p, i) => { const q = i ? (p.id % 2 ? 1 : -1) * 24 : 0, x = p.x + p.nx * q, y = p.y + p.ny * q; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke(); }
    const s = Math.floor(o.t * 14);
    for (let k = 0; k < (o.hi ? 4 : 2); k++) { const a = hash(s + k * 9) * TAU, r = o.r; for (const [w, col] of [[9, INK], [4.5, "#ffe14d"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r); c.lineTo(o.x + Math.cos(a + 0.35) * r * 1.6, o.y + Math.sin(a + 0.35) * r * 1.6); c.lineTo(o.x + Math.cos(a - 0.1) * r * 1.8, o.y + Math.sin(a - 0.1) * r * 1.8); c.lineTo(o.x + Math.cos(a + 0.15) * r * 2.5, o.y + Math.sin(a + 0.15) * r * 2.5); c.stroke(); } }
    kern(c, o, "#fff3a0");
  },
  // Rakete: Flossen und Spitze am Ball, Qualm in Ballen
  rocket(c, o) {
    const los = o.b.fxP === 1 || !o.an, a = los ? Math.atan2(o.b.vy || -1, o.b.vx || o.dir) : -Math.PI / 2, r = o.r;
    if (los) stuecke(c, o.B, 2, (p, k, z) => wolke(c, p.x + p.nx * (z - 0.5) * 26, p.y + p.ny * (z - 0.5) * 26, 13 + k * 22, k < 0.35 ? "#ffd9a0" : "#dfe5f2"));
    else for (let k = 0; k < 5; k++) { const ph = (o.t * 1.8 + k / 5) % 1; c.globalAlpha = 1 - ph; wolke(c, o.x + Math.sin(k * 2.6) * 34 * ph, o.y + r * 2 + ph * 46, 8 + ph * 13, "#dfe5f2"); } c.globalAlpha = 1;
    if (o.an) gedreht(c, o.x, o.y, a, () => {
      const f = 1 + 0.18 * Math.sin(o.t * 60); shape(c, poly([[-r * 0.9, -r * 0.7], [-r * (los ? 3.4 : 2.3) * f, 0], [-r * 0.9, r * 0.7]]), "#ff9a26", INK, 5); c.fillStyle = "#ffe14d"; c.beginPath(); poly([[-r * 0.9, -r * 0.4], [-r * (los ? 2.4 : 1.7) * f, 0], [-r * 0.9, r * 0.4]])(c); c.fill();
      for (const s of [-1, 1]) shape(c, poly([[-r * 0.1, s * r * 0.9], [-r * 1.5, s * r * 1.75], [-r * 1.05, s * r * 0.5]]), "#ff3d6e", INK, 5);
      shape(c, q => { q.moveTo(r * 0.5, -r); q.quadraticCurveTo(r * 1.6, -r * 0.7, r * 2.2, 0); q.quadraticCurveTo(r * 1.6, r * 0.7, r * 0.5, r); q.closePath(); }, "#ff3d6e", INK, 5);
    });
    kern(c, o, "#fff");
  },
  // Bananenflanke: gelber Bogen, Bananen wirbeln heraus
  banana(c, o) {
    flamme(c, o.B, o.r, [["#ffc21f", 1.05, 0.95], ["#fff0a0", 0.5, 0.75]], o.t, 0, 0);
    stuecke(c, o.B, 6, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 60, p.y + p.ny * (z - 0.5) * 60 + k * 26, z * 6 + k * 5, () => { shape(c, q => { q.moveTo(-26, -10); q.quadraticCurveTo(0, 20, 26, -10); q.quadraticCurveTo(21, 30, 0, 30); q.quadraticCurveTo(-21, 30, -26, -10); q.closePath(); }, "#ffe14d", INK, 4); c.fillStyle = "#6a4a1c"; c.fillRect(-30, -15, 8, 8); }));
    kern(c, o, "#fff6c0");
  },
  // Geisterball: Schleier, kleine Geister bleiben zurück; verschwindet mit dem Ball
  ghost(c, o) {
    c.globalAlpha = o.a * 0.75; if (zunge(c, o.B, o.r * 1.5, 0.6, 0.2, 5, o.t)) { c.fillStyle = "#c8b6ff"; c.fill(); } c.globalAlpha = 1;
    stuecke(c, o.B, 7, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 50, y = p.y - k * 60, s = 20; shape(c, q => { q.arc(x, y, s, Math.PI, 0); q.lineTo(x + s, y + s * 1.3); for (let j = 3; j >= -3; j--) q.lineTo(x + j * s / 3, y + s * (j % 2 ? 0.95 : 1.4)); q.closePath(); }, "#efe9ff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x - 5, y, 2.6, 0, TAU); c.arc(x + 5, y, 2.6, 0, TAU); c.fill(); });
    kern(c, o, "#efe9ff", 1.35);
  },
  // Riesenball: Druckwellen vor sich her, Staub am Boden
  giant(c, o) {
    const tief = G - o.y < o.r * 3;
    stuecke(c, o.B, 4, (p, k) => { const w = Math.atan2(p.ny, p.nx) - Math.PI / 2, r = o.r * (1.05 - k * 0.35); for (const [lw, col] of [[22, INK], [14, k < 0.4 ? "#ffd27a" : "#ff9f43"]]) { c.lineWidth = lw * (1 - k * 0.6); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.arc(p.x, p.y, r, w + Math.PI - 0.95, w + Math.PI + 0.95); c.stroke(); } });
    if (tief) stuecke(c, o.B, 5, (p, k, z) => wolke(c, p.x + (z - 0.5) * 50, G - 6 - k * 26, 10 + k * 14, "#e7d3b4"));
    kern(c, o, "#ffd9a0", 1.12);
  },
  // Tornado: Windhose unter dem Ball, danach Ringe entlang der Bahn
  tornado(c, o) {
    if (o.b.fxP === 0 && o.an) {
      const n = o.hi ? 9 : 6, H = Math.max(30, G - o.y - 6);
      for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1), y = o.y + 14 + H * k, x = o.x + Math.sin(o.t * 9 + k * 5) * 16 * k, rx = 58 - 40 * k, a = o.t * 14 + i; for (const [lw, col] of [[16, INK], [10, i % 2 ? "#5effc8" : "#d9fff1"]]) { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.ellipse(x, y, rx, rx * 0.26, 0, a, a + 4.6); c.stroke(); } }
    } else {
      strich(c, o.B, o.r * 1.5, "rgba(94,255,200,.4)", 0, 0.8);
      stuecke(c, o.B, 3, (p, k) => { const w = Math.atan2(p.ny, p.nx) - Math.PI / 2, a = o.t * 14 + p.id; for (const [lw, col] of [[15, INK], [9, p.id % 2 ? "#5effc8" : "#d9fff1"]]) { c.lineWidth = lw * (1 - k * 0.4); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.ellipse(p.x, p.y, 9 + k * 6, 30 + k * 16, w, a, a + 4.4); c.stroke(); } });
    }
    kern(c, o, "#d9fff1");
  },
  // Magnetschuss: Hufeisen zieht den Ball, Feldlinien schließen sich um ihn
  magnet(c, o) {
    stuecke(c, o.B, 4, (p, k) => { for (const s of [-1, 1]) for (const [lw, col] of [[14, INK], [8, "#ff4fd8"]]) { c.lineWidth = lw * (1 - k * 0.4); c.strokeStyle = col; c.lineCap = "round"; c.beginPath(); c.arc(p.x, p.y, 20 + k * 32, Math.atan2(p.ny * s, p.nx * s) - 0.55, Math.atan2(p.ny * s, p.nx * s) + 0.55); c.stroke(); } });
    if (o.an) gedreht(c, o.x, o.y, Math.atan2(o.b.vy, o.b.vx), () => {
      const r = o.r * 1.55; c.lineCap = "butt"; for (const [lw, col, e] of [[26, INK, 0.08], [17, "#ff3b5c", 0]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.arc(-2, 0, r, Math.PI * 0.5 - e, Math.PI * 1.5 + e); c.stroke(); }
      for (const s of [-1, 1]) shape(c, box(-3, s * r - 8, 17, 16, 2), "#f2f5ff", INK, 4);
    });
    kern(c, o, "#ffd9f6", 1.2);
  },
  // Meteor: breite, dunkle Glut mit Gesteinsbrocken
  meteor(c, o) {
    flamme(c, o.B, o.r, [["#a3200f", 2.5, 0.95], ["#ff5a1f", 2, 0.75], ["#ffb02e", 1.5, 0.5]], o.t, 0.45, 5);
    stuecke(c, o.B, 4, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 96, p.y + p.ny * (z - 0.5) * 96, z * 6 + k * 6, () => { const s = 7 + z * 8; shape(c, poly([[-s, -s * 0.5], [0, -s], [s, -s * 0.3], [s * 0.7, s * 0.8], [-s * 0.6, s * 0.9]]), "#5b3a33", INK, 4); }));
    kern(c, o, "#ffe9b0", 1.3);
  },
  // Flummi: Nachbilder in Bonbonfarben und Aufprallringe am Boden
  bouncy(c, o) {
    stuecke(c, o.B, 4, (p, k) => { shape(c, ell(p.x, p.y, o.r * (1.05 - k * 0.5)), ["#ff8bd1", "#8be8ff", "#ffe14d"][Math.floor(p.id / 4) % 3], INK, 4); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(p.x - 6, p.y - 7, o.r * 0.22, 0, TAU); c.fill(); });
    o.B.forEach((p, i) => { const v = o.B[i - 1], n = o.B[i + 1]; if (!v || !n || p.y < G - o.r * 2.2 || p.y < v.y || p.y < n.y) return; c.globalAlpha = 1 - p.u; for (const [lw, col] of [[11, INK], [6, "#ff8bd1"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.ellipse(p.x, G - 2, 24 + p.u * 90, 6 + p.u * 14, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; });
    kern(c, o, "#ffe3f4");
  },
  // Dreifach: drei goldene Bänder mit Kronen, alle gleich
  clone(c, o) {
    if (!o.an) return;
    for (const B of drillinge(o)) {
      flamme(c, B, o.r, [["#ffc81f", 1, 0.95], ["#fff6c0", 0.45, 0.75]], o.t, 0, 0);
      stuecke(c, B, 9, (p, k) => gedreht(c, p.x, p.y - 6, (p.id % 2 ? 0.3 : -0.3) + k, () => shape(c, poly([[-20, 14], [-23, -12], [-9, 0], [0, -19], [9, 0], [23, -12], [20, 14]]), "#ffe14d", INK, 4)));
      if (B[0]) kern(c, { ...o, x: B[0].x, y: B[0].y }, "#fff6c0");
    }
  },
  // Sad-Ball: Tränenspur, Tropfen fallen und platschen
  sad(c, o) {
    if (zunge(c, o.B, o.r * 1.35, 0.7, 0, 3, o.t)) { c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#5f7fe8"; c.fill(); } if (zunge(c, o.B, o.r, 0.5, 0, 2, o.t)) { c.fillStyle = "#a9c4ff"; c.fill(); }
    stuecke(c, o.B, 3, (p, k, z) => { const y = p.y + 20 + k * k * 260 + z * 20, x = p.x + (z - 0.5) * 34; if (y < G - 6) shape(c, q => { q.moveTo(x, y - 22); q.quadraticCurveTo(x + 18, y + 6, x, y + 10); q.quadraticCurveTo(x - 18, y + 6, x, y - 22); q.closePath(); }, "#7fd0ff", INK, 3.5); else shape(c, ell(x, G, 16, 4), "#7fd0ff", INK, 3); });
    kern(c, o, "#dbe6ff");
  },
  // Flex-Ball: Goldband, Glitzersterne und Diamanten
  flex(c, o) {
    flamme(c, o.B, o.r, [["#e0a200", 1.15, 0.95], ["#ffd23f", 0.8, 0.85], ["#fffbe0", 0.35, 0.7]], o.t, 0, 0);
    stuecke(c, o.B, 4, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 96, y = p.y + p.ny * (z - 0.5) * 96 + k * 18; if (p.id % 8) shape(c, star(x, y, 7, 23 * (0.75 + 0.25 * Math.sin(o.t * 12 + p.id)), 4, 0), "#fff", INK, 3); else { shape(c, poly([[x - 18, y - 6], [x - 10, y - 16], [x + 10, y - 16], [x + 18, y - 6], [x, y + 17]]), "#8ef3ff", INK, 4); c.fillStyle = "#fff"; c.beginPath(); poly([[x - 7, y - 4], [x - 4, y - 10], [x + 2, y - 10], [x - 1, y - 4]])(c); c.fill(); } });
    kern(c, o, "#fffbe0", 1.32);
  },
  // Bass-Drop: Pegelbalken schlagen entlang der Bahn aus
  bassdrop(c, o) {
    strich(c, o.B, 6, "rgba(94,255,200,.6)", 0, 0.9);
    stuecke(c, o.B, 2, (p, k) => { const h = (16 + 30 * Math.abs(Math.sin(p.id * 1.7 + o.t * 9))) * (1 - k * 0.5); shape(c, box(p.x - 5, p.y - h, 10, h * 2, 4), p.id % 4 ? "#5effc8" : "#ff4fd8", INK, 4); });
    if (o.b.fxP === 1 && o.an) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 12 + 34 * Math.abs(Math.sin(o.t * 11 + i * 1.3)); shape(c, box(o.x + s * (o.r + 16 + i * 17) - 6, o.y - h, 12, h * 2, 4), i % 2 ? "#5effc8" : "#ff4fd8", INK, 4); }
    kern(c, o, "#e3fff5");
  },
  // Aimbot: Zielrahmen am Ball, Messpunkte mit Kästchen auf der Bahn
  aimbot(c, o) {
    strich(c, o.B, 13, INK, 0, 0.9); strich(c, o.B, 7, "#ff3d6e", 0, 0.9);
    stuecke(c, o.B, 5, (p, k) => { const s = 16 + k * 8; for (const [lw, col] of [[11, INK], [6, "#ff3d6e"]]) { c.lineWidth = lw; c.strokeStyle = col; c.strokeRect(p.x - s, p.y - s, s * 2, s * 2); } });
    if (o.an) { const s = o.r * (1.65 + 0.12 * Math.sin(o.t * 16)); c.lineCap = "square"; c.lineJoin = "miter"; for (const [lw, col] of [[14, INK], [7.5, "#ff3d6e"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(o.x + u * s, o.y + v * s * 0.45); c.lineTo(o.x + u * s, o.y + v * s); c.lineTo(o.x + u * s * 0.45, o.y + v * s); } c.stroke(); } }
    kern(c, o, "#ffd9e3");
  },
  // Copy-Paste: Fenster stapeln sich hinter allen drei Bällen
  copypaste(c, o) {
    if (!o.an) return;
    for (const B of drillinge(o)) {
      stuecke(c, B, 4, (p, k) => { const w = 52 - k * 14, h = 40 - k * 10; shape(c, box(p.x - w / 2, p.y - h / 2, w, h, 4), "#eef2fb", INK, 4); c.fillStyle = "#4a7dff"; c.fillRect(p.x - w / 2 + 2, p.y - h / 2 + 2, w - 4, 8); c.fillStyle = "#aab6d3"; c.fillRect(p.x - w / 2 + 7, p.y - 1, w - 22, 4); c.fillRect(p.x - w / 2 + 7, p.y + 7, w - 14, 4); });
      if (B[0]) kern(c, { ...o, x: B[0].x, y: B[0].y }, "#fff");
    }
  },
  // Steinschlag: Staubwolken und Splitter; rollt der Stein, reißt der Boden auf
  stone(c, o) {
    if (o.b.fxP === 3) { c.lineCap = "round"; for (const [lw, col] of [[7, "rgba(10,18,48,.75)"], [2.5, "rgba(255,255,255,.35)"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); o.B.forEach((p, i) => { const y = G + 3 + (p.id % 2 ? 6 : -2); if (i) c.lineTo(p.x, y); else c.moveTo(p.x, y); }); c.stroke(); } }
    stuecke(c, o.B, 2, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 50, y = p.y + p.ny * (z - 0.5) * 50; if (p.id % 6) wolke(c, x, y, 15 + k * 17, k < 0.4 ? "#d6d4c8" : "#b4b3a8"); else gedreht(c, x, y - 10, z * 6 + k * 5, () => shape(c, poly([[-17, -7], [-3, -18], [17, -6], [11, 14], [-11, 15]]), "#7b7e75", INK, 4)); });
    kern(c, o, "#e6e4d8", 1.2);
  },
  // Kryptoball: Kerzen steigen grün, stürzen rot
  crypto(c, o) {
    stuecke(c, o.B, 3, (p, k, z) => { const h = 16 + z * 20; c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(p.x, p.y - h - 11); c.lineTo(p.x, p.y + h + 11); c.stroke(); shape(c, box(p.x - 10, p.y - h, 20, h * 2, 3), p.auf ? "#2fd17c" : "#ff3d6e", INK, 4); });
    if (o.an) { const auf = o.b.fxP !== 1; gedreht(c, o.x + (auf ? 44 : -44) * o.dir, o.y + (auf ? -38 : -44), auf ? 0 : Math.PI, () => shape(c, poly([[0, -22], [19, 2], [8, 2], [8, 20], [-8, 20], [-8, 2], [-19, 2]]), auf ? "#2fd17c" : "#ff3d6e", INK, 5)); }
    kern(c, o, "#ffe3bd");
  },
  // Ghosting: gelesen, aber keine Antwort: Sprechblasen verblassen
  ghosting(c, o) {
    stuecke(c, o.B, 8, (p, k) => { const x = p.x, y = p.y - 8 - k * 30; shape(c, q => { q.moveTo(x - 26, y - 15); q.lineTo(x + 26, y - 15); q.lineTo(x + 26, y + 13); q.lineTo(x - 8, y + 13); q.lineTo(x - 18, y + 25); q.lineTo(x - 18, y + 13); q.lineTo(x - 26, y + 13); q.closePath(); }, "#eef1fa", INK, 4); c.fillStyle = "#7f8bab"; c.beginPath(); for (const d of [-13, 0, 13]) { c.moveTo(x + d + 4, y); c.arc(x + d, y, 4, 0, TAU); } c.fill(); });
    kern(c, o, "#eef1fa", 1.3);
  },
  // Rizz-Ball: Herzen in Schlangenlinie
  rizz(c, o) {
    flamme(c, o.B, o.r, [["#ff4f9a", 1, 0.95], ["#ffd0e4", 0.4, 0.75]], o.t, 0, 0);
    stuecke(c, o.B, 4, (p, k, z) => { const x = p.x + p.nx * (z - 0.5) * 60, y = p.y + p.ny * (z - 0.5) * 60 - k * 40, s = 16 + z * 8; shape(c, herz(x, y, s), p.id % 8 ? "#ff4f9a" : "#ffb3d2", INK, 4); c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(x - s * 0.5, y - s * 0.4, s * 0.2, 0, TAU); c.fill(); });
    kern(c, o, "#ffe3ef");
  },
  // Brezel-Looping: Ofenglut mit Brezeln und Salz
  brezel(c, o) {
    flamme(c, o.B, o.r, [["#8a3f12", 1.75, 0.95], ["#e8791e", 1.4, 0.8], ["#ffcf70", 1.05, 0.55]], o.t, 0.2, 3);
    stuecke(c, o.B, 3, (p, k, z) => {
      const x = p.x + p.nx * (z - 0.5) * 80, y = p.y + p.ny * (z - 0.5) * 80 + k * 14;
      if (p.id % 9) { shape(c, box(x - 4, y - 4, 8, 8, 1), "#fff", INK, 3); return; }
      gedreht(c, x, y, z * 2 - 1 + k * 2, () => { c.lineCap = "round"; for (const [lw, col] of [[14, INK], [7.5, "#c9752c"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(-13, 13); c.bezierCurveTo(20, -4, 24, -22, 9, -19); c.quadraticCurveTo(0, -16, 0, -6); c.quadraticCurveTo(0, -16, -9, -19); c.bezierCurveTo(-24, -22, -20, -4, 13, 13); c.stroke(); } });
    });
    kern(c, o, "#fff0cf");
  },
  // Strickmuster: der Faden zeichnet die Maschen nach, der Ball ist das Wollknäuel mit zwei Nadeln
  wool(c, o) {
    strich(c, o.B, 13, INK, 0, 1); strich(c, o.B, 7, "#ff5c9a", 0, 1); strich(c, o.B, 2.5, "#ffc2da", 0, 1);
    if (!o.an) return;
    const r = o.r * 1.3;
    for (const s of [-1, 1]) gedreht(c, o.x, o.y, s * 0.6 + o.x * 0.01, () => { shape(c, box(-3.5, -r * 1.75, 7, r * 3.5, 3), "#e9d2a8", INK, 3.5); shape(c, ell(0, -r * 1.75, 7), "#22b8d6", INK, 3.5); });
  },
  // Stachelkugel: grüner Ball mit Stacheln; steckt er, bebt er und zeigt mit einem Ring, wann er losschießt
  spike(c, o) {
    stuecke(c, o.B, 4, (p, k, z) => gedreht(c, p.x + p.nx * (z - 0.5) * 60, p.y + p.ny * (z - 0.5) * 60 + k * 30, z * 6 + k * 4, () => shape(c, poly([[-4, 12], [0, -16], [4, 12]]), p.id % 8 ? "#fffbe0" : "#ff6fae", INK, 3)));
    if (!o.an) return;
    const fest = o.b.fxP === 1, r = o.r * 1.15, x = o.x + (fest ? Math.sin(o.t * 46) * 2.5 : 0), rest = fest ? clamp((o.b.fxTY - o.b.fxT) / 0.3, 0, 1) : 0;
    if (fest) { c.lineCap = "round"; for (const [lw, col] of [[12, INK], [6.5, "#ffe14d"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.arc(x, o.y, r + 26, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - rest)); c.stroke(); } }
    gedreht(c, x, o.y, fest ? 0.2 : o.x * 0.02, () => {
      for (let k = 0; k < 10; k++) { c.save(); c.rotate(k * TAU / 10); shape(c, poly([[-6, -r * 0.85], [0, -r * 1.55], [6, -r * 0.85]]), "#fffbe0", INK, 4); c.restore(); }
    });
  },
};
/** Ball als Wollknäuel oder Stachelkugel, um den Ursprung gezeichnet (render.js legt ihn über den normalen Ball) */
export const BALL_KLEID = {
  wool(c, r) {
    shape(c, ell(0, 0, r), "#ff5c9a", INK, 4.5); c.lineCap = "round"; c.lineWidth = 3.2;
    for (const [a, col] of [[0, "#ff9cc4"], [1.05, "#d93a78"], [2.1, "#ffc2da"]]) { c.save(); c.rotate(a); c.strokeStyle = col; c.beginPath(); for (const d of [-0.45, 0, 0.45]) { c.moveTo(-r * 0.7, d * r * 0.8); c.quadraticCurveTo(0, d * r * 1.3 - 5, r * 0.7, d * r * 0.8); } c.stroke(); c.restore(); }
  },
  spike(c, r) {
    shape(c, ell(0, 0, r), "#3fb562", INK, 4.5); c.lineWidth = 3; c.strokeStyle = "#2a8748";
    for (const k of [0.36, 0.74]) { c.beginPath(); c.ellipse(0, 0, r * k, r * 0.92, 0, 0, TAU); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.45, r * 0.24, r * 0.13, -0.7, 0, TAU); c.fill();
  },
};
/** Für die Prüfung: jeder Super hat seine eigene Spur */
export const TRAIL_KINDS = Object.keys(SPUR);

/** Spur hinter Spielern und Ball. pts: Bahn (neuester Punkt zuerst: x, y, r, fx, id, age, a), b: Ball, t: Zeit, hi: Grafik hoch, calm: weniger Bewegung */
export function drawSuperTrail(c, b, pts, t, hi, calm = false) {
  if (calm) t *= 0.15;   // Flattern und Funken (bis 14 je Sekunde) bleiben so unter 3 Hz
  const kind = b.fx || (pts.find(p => p.fx) || {}).fx, f = SPUR[kind]; if (!f) return;
  // Nur das Stück mit diesem Super; nach dem Ende (Tor, Parade) läuft der Rest aus
  const own = pts.filter(p => p.fx === kind); if (!own.length) return;
  const alt = own[0].age; if (!b.fx && alt > 0.3) return;
  const B = bahn(own, LEBEN, b.vx || 0, b.vy || 0); if (B.length < 2) return;
  const h = own[0], an = !!b.fx, dir = an ? (b.fxO ? -1 : 1) : Math.sign(B[0].x - B[B.length - 1].x) || 1;
  c.save(); c.lineJoin = "round";
  if (!hi && B.length > 16) B.length = 16;
  f(c, { b, t, x: h.x, y: h.y, r: b.r, a: an ? b.alpha ?? 1 : 0, B, hi, an, dir });
  c.restore();
}
