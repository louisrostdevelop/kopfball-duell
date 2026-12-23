// Ball "Igel": rollt als Stachelkugel, in Ruhe (oder erschrocken beim Treffer) schaut das Gesicht heraus
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PI = Math.PI;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const klemm = x => Math.max(0, Math.min(1, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); };
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= klemm(a); fn(); c.restore(); };
const tempo = s => weich((Math.hypot(s.vx || 0, s.vy || 0) - 60) / 220);
/** Schreck: schnell da, nach 0.5 s vorbei */
const schreck = s => (s.hit >= 0 && s.hit < 0.5 ? weich(s.hit / 0.04 + 0.25) * (1 - weich((s.hit - 0.28) / 0.22)) : 0);
const offen = s => Math.max(1 - tempo(s), schreck(s));
const zitter = (s, i) => (s.hit < 0.5 ? Math.sin(s.hit * 62 + i * 2.3) * (1 - s.hit / 0.5) : 0);
const form = (c, fn, col, lw = 0.05) => { c.beginPath(); fn(); c.fillStyle = col; if (lw) stroke(c, lw * 2); c.fill(); };

/** Stachel von innen nach aussen: w Winkel, a Fuß, b Spitze, br halbe Breite, sch = Schwung */
function stachelPfad(c, w, a, b, br, sch = 0) {
  const p = (d, q) => { const x = Math.cos(w) * d - Math.sin(w) * q, y = Math.sin(w) * d + Math.cos(w) * q; return [x, y]; };
  const m = (a + b) / 2;
  c.moveTo(...p(a, -br)); c.quadraticCurveTo(...p(m, -br * 0.95 + sch * 0.35), ...p(b, sch)); c.quadraticCurveTo(...p(m, br * 0.95 + sch * 0.35), ...p(a, br)); c.closePath();
}
function stachel(c, w, a, b, br, sch, col, hell, spitze) {
  c.beginPath(); stachelPfad(c, w, a, b, br, sch); stroke(c, 0.09); c.fillStyle = col; c.fill();
  c.save(); c.clip();
  // helle Lichtseite und Spitze
  c.save(); c.rotate(w); c.fillStyle = hell; c.beginPath(); c.moveTo(a, -br); c.lineTo(b, sch); c.lineTo(a, -br * 0.05); c.closePath(); c.fill();
  c.fillStyle = spitze; c.fillRect(a + (b - a) * 0.66, -br * 3, b, br * 6); c.restore(); c.restore();
}
function auge(c, x, y, z, auf, weit, gx = 0, gy = 0) {
  if (auf < 0.2) { c.beginPath(); c.arc(x, y - z * 0.1, z * 0.75, 0.25, PI - 0.25); c.lineCap = "round"; stroke(c, 0.065); return; }
  const h = z * (1 + 0.28 * weit);
  c.save(); c.beginPath(); c.ellipse(x, y, h * 0.92, h * 1.08 * auf, 0, 0, TAU); stroke(c, 0.09); c.fillStyle = "#fff"; c.fill(); c.clip();
  const q = h * (0.72 - 0.2 * weit); circ(c, x + gx * z, y + gy * z, q); c.fillStyle = INK; c.fill();
  circ(c, x + gx * z - q * 0.35, y + gy * z - q * 0.4, q * 0.36); c.fillStyle = "#fff"; c.fill(); c.restore();
}
const blinzel = t => { const u = t % 3.1; return u > 2.9 ? Math.abs(u - 3) / 0.1 : 1; };

// ---------- Herbstblätter ----------
const LAUB = [["#ff7a1a", "#c94708"], ["#ffc42e", "#d98200"], ["#e8323c", "#a01530"], ["#b9c23a", "#76841a"]];
const AHORN = [[0, -1], [0.17, -0.56], [0.48, -0.74], [0.44, -0.36], [0.97, -0.3], [0.68, 0.04], [0.8, 0.34], [0.32, 0.3], [0.1, 0.52]];
function blattPfad(c, art) {
  if (art === 0) { AHORN.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); for (let i = AHORN.length - 1; i > 0; i--) c.lineTo(-AHORN[i][0], AHORN[i][1]); }
  else if (art === 1) { c.moveTo(0, -1.05); c.bezierCurveTo(0.75, -0.55, 0.65, 0.3, 0, 0.62); c.bezierCurveTo(-0.65, 0.3, -0.75, -0.55, 0, -1.05); }
  else for (let k = 0; k < 40; k++) { const li = k >= 20, v = li ? (39 - k) / 19 : k / 19, b = 0.58 * Math.sin(PI * Math.pow(v, 0.75)) * (1 + 0.3 * Math.cos(v * 20)); c[k ? "lineTo" : "moveTo"](li ? -b : b, -1 + v * 1.6); }
  c.closePath();
}
function blatt(c, x, y, z, rot, f, art, sx = 1, lw = 0.13) {
  const [col, tief] = LAUB[f % 4]; c.save(); c.translate(x, y); c.rotate(rot); c.scale(z * sx, z); c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.moveTo(0, 0.4); c.quadraticCurveTo(0.04, 0.7, 0.16, 0.95); c.lineWidth = lw * 2.2; c.strokeStyle = INK; c.stroke();
  c.beginPath(); blattPfad(c, art); stroke(c, lw * 2); c.fillStyle = col; c.fill();
  c.beginPath(); c.moveTo(0, -0.62); c.lineTo(0, 0.5); c.moveTo(0, 0.02); c.lineTo(0.38, -0.24); c.moveTo(0, 0.02); c.lineTo(-0.38, -0.24); c.lineWidth = 0.12; c.strokeStyle = tief; c.stroke(); c.restore();
}
const jeder = (pts, n, fn) => pts.forEach(p => { const u = p.age / DAUER; if (p.id % n === 0 && u < 1 && p.k > 0.02) fn(p, u); });
const taumel = (p, u, t) => { const w = Math.cos(t * 7 + p.id * 1.9); return (w < 0 ? -1 : 1) * Math.max(0.55, Math.abs(w)); };

/** Gesicht von vorn, Mitte 0/0, etwa Radius 0.6; o = wie weit offen, w = Schreck */
function gesicht(c, s, w) {
  const auf = Math.max(blinzel(s.t), w), gx = 0.16 * Math.sin(s.t * 1.3) * (1 - w);
  // Ohren
  for (const d of [-1, 1]) { form(c, () => c.ellipse(d * 0.46, -0.33, 0.16, 0.17, d * 0.5, 0, TAU), "#a35f34"); form(c, () => c.ellipse(d * 0.45, -0.31, 0.08, 0.09, d * 0.5, 0, TAU), "#ffb09a", 0); }
  // Herzgesicht
  form(c, () => { c.moveTo(0, -0.3); c.bezierCurveTo(0.12, -0.52, 0.6, -0.5, 0.6, -0.02); c.bezierCurveTo(0.6, 0.36, 0.28, 0.54, 0, 0.54); c.bezierCurveTo(-0.28, 0.54, -0.6, 0.36, -0.6, -0.02); c.bezierCurveTo(-0.6, -0.5, -0.12, -0.52, 0, -0.3); c.closePath(); }, "#ffe3b8");
  for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 0.42, 0.18, 0.12, 0.08, 0, 0, TAU); c.fillStyle = "#ff9a86"; c.fill(); }
  auge(c, -0.25, -0.08, 0.17, auf, w, gx, 0.05); auge(c, 0.25, -0.08, 0.17, auf, w, gx, 0.05);
  // Mund: Lächeln oder kleines O
  if (w > 0.4) form(c, () => c.ellipse(0, 0.38, 0.075, 0.09, 0, 0, TAU), "#c8354a", 0.03);
  else { c.beginPath(); c.arc(0, 0.27, 0.13, 0.35, PI - 0.35); c.lineCap = "round"; stroke(c, 0.05); }
  form(c, () => c.ellipse(0, 0.16 - 0.02 * Math.sin(s.t * 6), 0.13, 0.1, 0, 0, TAU), "#2a1a2c", 0.02);
  circ(c, -0.04, 0.125, 0.035); c.fillStyle = "#fff"; c.fill();
}
const glanz = c => { c.save(); c.rotate(-0.75); c.beginPath(); c.ellipse(0, -0.8, 0.2, 0.07, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.55)"; c.fill(); c.restore(); };

// A: Stachelstern, das Gesicht geht in der Mitte auf wie eine Blüte
const NA = 15;
const spitzeA = (s, i) => 1.27 + 0.07 * zitter(s, i);
const A = {
  idee: "Stachelstern, Gesicht geht in der Mitte auf", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r, r); c.rotate(s.a); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU);
    for (let i = 0; i < NA; i++) stachelPfad(c, i * TAU / NA + 0.05 * zitter(s, i + 5), 0.7, spitzeA(s, i), 0.21);
    c.restore();
  },
  draw(c, r, s) {
    const o = offen(s), w = schreck(s); c.save(); c.scale(r, r); c.lineJoin = "round";
    c.save(); c.rotate(s.a); c.fillStyle = "#4a2a22"; c.fillRect(-1.5, -1.5, 3, 3);
    for (let i = 0; i < NA; i++) stachel(c, i * TAU / NA + 0.05 * zitter(s, i + 5), 0.6, spitzeA(s, i), 0.21, 0, "#7a4327", "#a8622f", "#ffdf9e");
    // Ringe rutschen beim Öffnen nach aussen
    [[12, 0.45, 1.0, 0.19], [9, 0.18, 0.72, 0.17], [6, 0, 0.42, 0.15]].forEach(([n, a, b, br], k) => { const sh = o * 0.12; for (let i = 0; i < n; i++) stachel(c, (i + 0.5 * (k + 1)) * TAU / n + 0.06 * zitter(s, i + k * 4), a + sh, b + sh, br, 0, k % 2 ? "#8a4d2a" : "#96552d", k % 2 ? "#c17a3c" : "#cf8743", "#ffe6b0"); });
    blatt(c, 0.8 * Math.cos(-0.5), 0.8 * Math.sin(-0.5), 0.27, 0.9 + 0.2 * zitter(s, 3), 2, 0);
    c.restore();
    if (o > 0.02) {
      // Iris: die Stacheln geben das Gesicht frei
      const R = 0.84 * o; c.save(); circ(c, 0, 0.02, R + 0.035); c.fillStyle = INK; c.fill(); circ(c, 0, 0.02, R); c.clip(); c.fillStyle = "#4a2a22"; c.fill();
      c.rotate(0.12 * Math.sin(s.a) + 0.05 * zitter(s, 0)); c.translate(0, 0.1 + 0.2 * (1 - o)); const q = 1.2 + 0.05 * w; c.scale(q, q);
      for (let i = 0; i < 9; i++) { const v = -PI + (i + 0.5) * PI / 9; stachel(c, v + 0.05 * zitter(s, i), 0.3, 0.8 + 0.04 * zitter(s, i + 4), 0.17, 0, "#96552d", "#cf8743", "#ffe6b0"); }
      gesicht(c, s, w); c.restore();
    }
    glanz(c); c.restore();
  },
  trail(c, pts, r, t) {
    jeder(pts, 3, (p, u) => mal(c, p.k * (1 - u) * 2.4, () => { const h = hash(p.id * 3.1); blatt(c, p.x + Math.sin(u * 5 + p.id) * r * 0.35, p.y + (h - 0.5) * r * 1.5 + u * u * r * 0.9, r * (0.4 + 0.12 * h) * (1 - 0.35 * u), p.id * 1.7 + u * 4, p.id / 3 | 0, (p.id / 3 | 0) % 3, taumel(p, u, t)); }));
  },
};

// B: von der Seite zusammengerollt wie ein Schneckenhaus, die Nase kommt hervor
const NB = 12, B0 = 1.95, B1 = 5.75;
const winkB = i => B0 + (B1 - B0) * i / (NB - 1);
const kopfB = s => ({ rot: 1.05 * (1 - offen(s)) - 0.12 * schreck(s), raus: offen(s) });
const schnauze = (c, z = 0) => { c.moveTo(-0.1, -0.44 - z); c.bezierCurveTo(0.3, -0.5 - z, 0.52, -0.16, 0.92, -0.02 - z); c.bezierCurveTo(1.03 + z, 0.05, 1.0, 0.2 + z, 0.86, 0.22 + z); c.bezierCurveTo(0.6, 0.42 + z, 0.2, 0.56 + z, -0.12, 0.46 + z); c.closePath(); };
const kopfRaum = (c, s, fn) => { const k = kopfB(s); c.save(); c.translate(0.22, 0.16); c.rotate(k.rot); const q = 0.86 + 0.14 * k.raus; c.scale(q, q); fn(); c.restore(); };
const B = {
  idee: "Seitlich eingerollt, die Nase stupst heraus", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r, r); c.rotate(s.a); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU);
    for (let i = 0; i < NB; i++) stachelPfad(c, winkB(i), 0.75, 1.27 + 0.06 * zitter(s, i), 0.24, -0.24 + 0.05 * zitter(s, i + 3));
    kopfRaum(c, s, () => schnauze(c)); c.restore();
  },
  draw(c, r, s) {
    const o = offen(s), w = schreck(s); c.save(); c.scale(r, r); c.rotate(s.a); c.lineJoin = c.lineCap = "round";
    c.fillStyle = "#5b3550"; c.fillRect(-1.5, -1.5, 3, 3);
    // Bauch
    form(c, () => c.ellipse(0.42, 0.42, 0.72, 0.62, 0.7, 0, TAU), "#f2c48d");
    for (let i = 0; i < NB; i++) stachel(c, winkB(i), 0.55, 1.27 + 0.06 * zitter(s, i), 0.24, -0.24 + 0.05 * zitter(s, i + 3), "#6d3f63", "#93598a", "#ffe0b8");
    // Reihen von aussen nach innen, die Kugel liest sich als Spirale
    [[10, 0.95, 0.4, 0.21], [8, 0.66, 0.16, 0.18], [5, 0.38, 0, 0.14]].forEach(([n, b, a, br], k) => { for (let i = 0; i < n; i++) stachel(c, 2.15 + (3.35 - k * 0.1) * i / (n - 1) + 0.05 * zitter(s, i + k), a, b, br, -0.16, k % 2 ? "#80496f" : "#74436a", k % 2 ? "#b06f9f" : "#a06493", "#ffd6b0"); });
    // Füßchen am Bauch
    for (const [x, y, q] of [[0.1, 0.8, 0], [0.42, 0.74, 1]]) form(c, () => c.ellipse(x, y + 0.03 * Math.sin(s.t * 5 + q * 2), 0.17, 0.11, -0.35, 0, TAU), "#d98b6a");
    kopfRaum(c, s, () => {
      form(c, () => schnauze(c), "#ffe3b8", 0.05);
      c.beginPath(); c.ellipse(0.24, 0.24, 0.13, 0.09, 0, 0, TAU); c.fillStyle = "#ff9a86"; c.fill();
      c.beginPath(); c.arc(0.6, 0.12, 0.18, 0.5, 1.9); stroke(c, 0.055);
      auge(c, 0.3, -0.06, 0.2, Math.max(o * blinzel(s.t), w), w, 0.22, 0.05);
      form(c, () => c.ellipse(0.93, 0.05 + 0.015 * Math.sin(s.t * 9), 0.13, 0.12, 0, 0, TAU), "#2a1a2c", 0.02); circ(c, 0.89, 0.0, 0.04); c.fillStyle = "#fff"; c.fill();
      // Ohr und Stirnfransen
      for (let i = 0; i < 4; i++) { c.save(); c.translate(-0.14, -0.3 + i * 0.19); stachel(c, -0.1 + i * 0.1, -0.16, 0.24 - i * 0.02, 0.15, 0, "#80496f", "#b06f9f", "#ffd6b0"); c.restore(); }
      form(c, () => c.ellipse(0.0, -0.32, 0.16, 0.18, -0.4, 0, TAU), "#d98b6a"); form(c, () => c.ellipse(0.01, -0.3, 0.075, 0.09, -0.4, 0, TAU), "#ffc0a8", 0);
    });
    c.restore(); c.save(); c.scale(r, r); glanz(c); c.restore();
  },
  trail(c, pts, r, t) {
    // Windbogen mit Blättern
    c.lineCap = c.lineJoin = "round";
    for (const d of [-1, 1]) for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], u = q.age / DAUER; if (u >= 1) break; const y = (e, v) => e.y + d * Math.sin(v * 7) * r * 0.55; mal(c, q.k * (1 - u) * 0.75, () => { c.beginPath(); c.moveTo(p.x, y(p, p.age / DAUER)); c.lineTo(q.x, y(q, u)); c.lineWidth = r * 0.13 * (1 - u * 0.6); c.strokeStyle = "#ffe2a6"; c.stroke(); }); }
    jeder(pts, 4, (p, u) => mal(c, p.k * (1 - u) * 2.4, () => { const n = p.id / 4 | 0, d = n % 2 ? 1 : -1; blatt(c, p.x, p.y + d * Math.sin(u * 7) * r * 0.6, r * 0.46 * (1 - 0.35 * u), n * 2 + t * 5 * d, n, 1 + n % 2, taumel(p, u, t)); }));
  },
};

// C: versteckt im Laubball, der Igel lugt aus den Blättern
const RAND = Array.from({ length: 10 }, (_, i) => ({ w: i * TAU / 10 + (hash(i) - 0.5) * 0.2, f: [0, 1, 2, 0, 3, 1, 0, 2, 1, 3][i], art: i % 3, z: 0.44 + 0.05 * hash(i * 3) }));
const INNEN = Array.from({ length: 15 }, (_, i) => ({ w: i * 2.4, d: 0.24 + 0.5 * Math.sqrt(i / 15), f: [1, 0, 2, 3, 0, 1, 2, 0][i % 8], art: (i + 1) % 3, z: 0.42 }));
const blattC = (s, b, i) => { const h = 0.05 * zitter(s, i) + 0.03 * schreck(s), d = 0.83 + h; return [Math.cos(b.w) * d, Math.sin(b.w) * d, b.z, b.w + PI / 2 + 0.25 * zitter(s, i + 2) + 0.2 * (i % 2 ? 1 : -1)]; };
const C = {
  idee: "Rollt als Laubhaufen, Igel lugt aus dem Blätternest", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r, r); c.rotate(s.a); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU);
    RAND.forEach((b, i) => { const [x, y, z, w] = blattC(s, b, i); c.save(); c.translate(x, y); c.rotate(w); c.scale(z, z); blattPfad(c, b.art); c.restore(); }); c.restore();
  },
  draw(c, r, s) {
    const o = offen(s), w = schreck(s); c.save(); c.scale(r, r); c.lineJoin = "round";
    c.save(); c.rotate(s.a); c.fillStyle = "#8a2f1a"; c.fillRect(-1.5, -1.5, 3, 3);
    RAND.forEach((b, i) => { const [x, y, z, q] = blattC(s, b, i); blatt(c, x, y, z, q, b.f, b.art, 1, 0.09); });
    c.restore();
    if (o > 0.01) {
      circ(c, 0, 0, 0.8); c.fillStyle = "#3b1a2a"; c.fill();
      c.save(); circ(c, 0, 0, 0.98); c.clip(); c.rotate(0.12 * Math.sin(s.a)); c.translate(0, 0.35 * (1 - o) + 0.1 - 0.05 * w); c.scale(1.08, 1.08);
      for (let i = 0; i < 9; i++) { const q = -PI + (i + 0.5) * PI / 9; stachel(c, q + 0.05 * zitter(s, i), 0.3, 0.84 + 0.04 * zitter(s, i + 4), 0.17, 0, "#7a4327", "#b06a35", "#ffe6b0"); }
      gesicht(c, s, w); c.restore();
    }
    c.save(); c.rotate(s.a);
    for (let i = INNEN.length - 1; i >= 0; i--) { const b = INNEN[i], d = b.d + (0.92 - b.d) * o; blatt(c, Math.cos(b.w) * d, Math.sin(b.w) * d, b.z - 0.12 * o, b.w + PI / 2 + 0.2 * zitter(s, i), b.f, b.art, 1, 0.09); }
    c.restore();
    if (o > 0.01) {
      // Blattrand vorn, Pfötchen halten sich fest
      const v = 0.38 * weich(o * 1.6), y = 0.25 * (1 - o); c.save(); c.rotate(0.12 * Math.sin(s.a));
      if (v > 0.03) { blatt(c, -0.52, 0.6 + y, v, -1.9, 1, 1, 1, 0.09); blatt(c, 0.54, 0.6 + y, v, 1.95, 2, 1, 1, 0.09); blatt(c, 0, 0.74 + y, v * 1.1, 1.5, 0, 2, 1, 0.09); }
      if (o > 0.6) for (const d of [-1, 1]) form(c, () => c.ellipse(d * 0.32, 0.57 - 0.05 * w, 0.115, 0.1, 0, 0, TAU), "#e39a72", 0.045);
      c.restore();
    }
    glanz(c); c.restore();
  },
  over(c, r, s) {
    // beim Treffer fliegen kleine Blätter ab
    const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return; const e = 1 - (1 - u) ** 3;
    for (let i = 0; i < 6; i++) { const w = i * TAU / 6 + 0.3 + u * 0.7, d = r * (1.02 + 0.24 * e); blatt(c, Math.cos(w) * d, Math.sin(w) * d, r * 0.17 * Math.min(1, u * 6 + 0.3) * Math.min(1, (1 - u) * 2.5), i + u * 6, i, i % 3); }
  },
  trail(c, pts, r, t) {
    jeder(pts, 2, (p, u) => { const n = p.id / 2 | 0, h = hash(n * 3.7), gr = n % 3 === 0; mal(c, p.k * (1 - u) * 2.2, () => blatt(c, p.x, p.y + (h - 0.5) * r * 1.9 * (0.6 + u * 0.7), r * (gr ? 0.52 : 0.3) * (1 - 0.4 * u), n * 2.1 + u * 5, n, n % 3, taumel(p, u, t))); });
  },
};

export const varianten = [A, B, C];
