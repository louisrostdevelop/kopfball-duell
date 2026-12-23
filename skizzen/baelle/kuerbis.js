// Ball "Kürbislaterne": freundlich geschnitzt, warmes Licht von innen, Glut und Herbstlaub
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, HAUT = "#fb7a18", HELL = "#ff9a33", TIEF = "#dc500c", RILLE = "#a83408", WAND = "#96300a", STIEL = "#7fa032", LAUB = ["#ff7a1a", "#e2401c", "#ffc02e", "#8cc63a"];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= Math.max(0, Math.min(1, a)); fn(); c.restore(); };
/** Treffer: ein einziger weicher Bogen, Höhepunkt nach 0,12 s, Ende nach 0,5 s */
const puls = s => (s.hit >= 0 && s.hit < 0.5 ? Math.sin(Math.PI * Math.sqrt(s.hit / 0.5)) : 0);
/** Kerzenlicht 0..1, ruhig atmend */
const licht = s => 0.55 + 0.09 * Math.sin(s.t * 4.1) + 0.06 * Math.sin(s.t * 9.7 + 1) + 0.4 * puls(s);

/** Vieleck mit runden Ecken */
function rund(c, p, rad) {
  const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.moveTo(...m(p[n - 1], p[0]));
  for (let i = 0; i < n; i++) c.arcTo(...p[i], ...m(p[i], p[(i + 1) % n]), rad);
  c.closePath();
}
/** Grinsen: Sichel mit hochgezogenen Mundwinkeln; zahn = [Mitte -1..1, halbe Breite, oben?] */
function grinsen(c, y, w, o, u, zaehne, r) {
  const ob = q => y + o * (1 - q * q), un = q => y + u * Math.pow(1 - q * q, 0.72), N = 40, t = r * 0.15;
  const kante = (q, oben) => { let v = oben ? ob(q) : un(q); const z = zaehne.find(z => !!z[2] === oben && Math.abs(q - z[0]) < z[1]); if (z) v += (oben ? 1 : -1) * t * Math.pow(1 - Math.pow(Math.abs(q - z[0]) / z[1], 6), 0.5); return v; };
  for (let i = 0; i <= N; i++) { const q = i / N * 2 - 1; i ? c.lineTo(q * w, kante(q, true)) : c.moveTo(-w, y); }
  for (let i = N; i >= 0; i--) { const q = i / N * 2 - 1; c.lineTo(q * w, kante(q, false)); }
  c.closePath();
}
/** geschnitzte Öffnung: Kontur, dunkle Schnittwand oben links, dahinter Licht */
function loch(c, r, k, pfad, innen) {
  c.lineJoin = "round"; c.beginPath(); pfad(); stroke(c, r * 0.12); c.fillStyle = WAND; c.fill();
  c.save(); c.beginPath(); pfad(); c.clip(); c.translate(r * 0.035, r * 0.055); c.beginPath(); pfad();
  const g = c.createRadialGradient(0, r * 0.2, 0, 0, r * 0.1, r);
  g.addColorStop(0, "#fffde0"); g.addColorStop(0.2 + 0.55 * Math.min(1, k), "#ffee66"); g.addColorStop(1, "#ffc52e");
  c.fillStyle = g; c.fill(); c.restore();
  if (innen) { c.save(); c.beginPath(); pfad(); c.clip(); innen(); c.restore(); }
}
/** warmer Schein auf der Schale rund um die Öffnungen */
function schein(c, r, k, y = 0.12) {
  const g = c.createRadialGradient(0, r * y, r * 0.1, 0, r * y, r * 0.95);
  g.addColorStop(0, `rgba(255,226,80,${0.55 * k})`); g.addColorStop(0.55, `rgba(255,196,50,${0.34 * k})`); g.addColorStop(1, "rgba(255,170,40,0)");
  c.fillStyle = g; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
}
function hof(c, r, k) {
  const g = c.createRadialGradient(0, 0, r, 0, 0, r * 1.34);
  g.addColorStop(0, `rgba(255,190,60,${0.75 * k})`); g.addColorStop(1, "rgba(255,150,30,0)"); circ(c, 0, 0, r * 1.34); c.fillStyle = g; c.fill();
}
function plastik(c, r) {
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.2, 0, 0, r * 1.05);
  g.addColorStop(0, "rgba(255,240,170,.28)"); g.addColorStop(0.5, "rgba(255,200,90,0)"); g.addColorStop(1, "rgba(110,20,40,.42)"); c.fillStyle = g; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
}
const glanz = (c, r, x = -0.52, y = -0.56) => { c.save(); c.translate(r * x, r * y); c.rotate(-0.78); c.beginPath(); c.ellipse(0, 0, r * 0.22, r * 0.085, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); c.restore(); };
/** Kürbisrippen als Meridiane; dreh = Drehung um die Hochachse */
function rippen(c, r, dreh, n = 10) {
  const x = (phi, th) => Math.sin(phi) * Math.pow(Math.cos(th), 0.8) * r * 1.06, B = TAU / n, M = 18;
  c.fillStyle = HAUT; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
  const start = ((dreh % B) + B) % B;
  const band = (a, b, col) => { a = Math.max(-Math.PI / 2, a); b = Math.min(Math.PI / 2, b); if (b <= a) return; c.beginPath(); for (let i = 0; i <= M; i++) { const th = (i / M - 0.5) * Math.PI; c.lineTo(x(a, th), Math.sin(th) * r * 1.04); } for (let i = M; i >= 0; i--) { const th = (i / M - 0.5) * Math.PI; c.lineTo(x(b, th), Math.sin(th) * r * 1.04); } c.closePath(); c.fillStyle = col; c.fill(); };
  for (let k = -4; k <= 3; k++) { const m = k * B + start; band(m - B * 0.5, m - B * 0.2, TIEF); band(m - B * 0.08, m + B * 0.26, HELL); band(m - B * 0.56, m - B * 0.44, RILLE); }
}
function blatt(c, x, y, z, rot, col, rand) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = "round";
  const p = () => { c.beginPath(); c.moveTo(0, -z * 1.25); c.quadraticCurveTo(z * 0.3, -z * 0.85, z * 0.36, -z * 0.55); c.quadraticCurveTo(z * 0.75, -z * 0.75, z * 1.0, -z * 0.5); c.quadraticCurveTo(z * 0.85, 0, z * 0.5, z * 0.2); c.quadraticCurveTo(z * 0.45, z * 0.6, 0, z * 0.7); c.quadraticCurveTo(-z * 0.45, z * 0.6, -z * 0.5, z * 0.2); c.quadraticCurveTo(-z * 0.85, 0, -z, -z * 0.5); c.quadraticCurveTo(-z * 0.75, -z * 0.75, -z * 0.36, -z * 0.55); c.quadraticCurveTo(-z * 0.3, -z * 0.85, 0, -z * 1.25); c.closePath(); };
  const st = () => { c.beginPath(); c.moveTo(0, z * 0.5); c.lineTo(z * 0.08, z * 1.2); };
  if (rand) { p(); c.lineWidth = rand; c.strokeStyle = "#fff"; c.stroke(); }
  st(); stroke(c, z * 0.34); p(); stroke(c, z * 0.36); c.fillStyle = col; c.fill();
  c.beginPath(); c.moveTo(0, z * 0.5); c.lineTo(0, -z * 0.65); c.lineWidth = z * 0.16; c.strokeStyle = "rgba(255,255,255,.55)"; c.stroke(); c.restore();
}
function glut(c, x, y, z) {
  circ(c, x, y, z * 2.1); c.fillStyle = "rgba(255,160,30,.28)"; c.fill(); circ(c, x, y, z); c.fillStyle = "#ff7a12"; c.fill(); circ(c, x, y, z * 0.62); c.fillStyle = "#fff0a0"; c.fill();
}
/** beim Treffer schweben ein paar Glutpunkte sanft weg */
function funken(c, r, s, n, von = 0, bis = TAU) {
  if (!(s.hit < 0.5)) return; const u = s.hit / 0.5, w = 1 - (1 - u) * (1 - u);
  mal(c, (1 - u) * 1.6, () => { for (let i = 0; i < n; i++) { const a = von + (bis - von) * (i + 0.5) / n + (hash(i) - 0.5) * 0.3, d = r * (1.04 + 0.32 * w * (0.7 + hash(i * 3) * 0.5)); glut(c, Math.cos(a) * d, Math.sin(a) * d - r * 0.06 * w, r * (0.05 + 0.03 * hash(i * 7)) * (1 - u * 0.4)); } });
}
const jeder = (pts, n, fn) => pts.forEach(p => { const u = p.age / DAUER; if (p.id % n === 0 && u < 1 && p.k > 0.02) fn(p, u); });
const blaetter = (c, pts, r, n, z) => jeder(pts, n, (p, u) => { const i = p.id / n; mal(c, p.k * (1 - u) * 2.2, () => blatt(c, p.x + Math.sin(u * 5 + i) * r * 0.35, p.y + (i % 2 ? 0.5 : -0.4) * r + u * r * 0.7, r * z * (1 - u * 0.35), i * 2.3 + u * 5, LAUB[((i % 4) + 4) % 4], r * 0.2)); });
/** Band entlang der Bahn */
function band(c, pts, breite, col) {
  const L = [], R = [];
  pts.forEach((p, i) => { const u = p.age / DAUER; if (u > 1) return; const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, [a, b] = breite(u, p); L.push([p.x - dy / d * a, p.y + dx / d * a]); R.push([p.x + dy / d * b, p.y - dx / d * b]); });
  if (L.length < 2) return; c.beginPath(); L.forEach(p => c.lineTo(...p)); R.reverse().forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = col; c.fill();
}
const kraft = pts => (pts[0] ? pts[0].k : 0);
/** Stiel mit Knick, Fuß bei y = -0.9 r */
function stiel(c, r, h, rand) {
  const p = () => { c.beginPath(); c.moveTo(-r * 0.2, -r * 0.86); c.quadraticCurveTo(-r * 0.09, -r * 0.98, -r * 0.1, -r * 1.09); c.quadraticCurveTo(-r * 0.08, -r * 1.21, r * 0.1, -r * 1.24); c.lineTo(r * 0.21, -r * 1.12); c.quadraticCurveTo(r * 0.11, -r * 1.07, r * 0.12, -r * 0.99); c.quadraticCurveTo(r * 0.13, -r * 0.92, r * 0.24, -r * 0.86); c.closePath(); };
  c.save(); c.rotate(h); c.lineJoin = "round"; p(); if (rand) { c.lineWidth = r * 0.27; c.strokeStyle = "#fff"; c.stroke(); } else { stroke(c, r * 0.1); c.fillStyle = STIEL; c.fill(); c.beginPath(); c.moveTo(-r * 0.03, -r * 0.92); c.quadraticCurveTo(0, -r * 1.0, -r * 0.01, -r * 1.12); c.lineWidth = r * 0.06; c.strokeStyle = "#c4d865"; c.lineCap = "round"; c.stroke(); } c.restore();
}

// A: der Klassiker, alles rollt mit
const A = {
  idee: "Klassische Laterne, rollt als Ganzes", shade: false,
  under(c, r, s) {
    hof(c, r, licht(s) * 0.7); c.save(); c.rotate(s.a - 0.25); const w = 0.1 * puls(s); stiel(c, r, w, true); blatt(c, r * 0.42, -r * 0.99, r * 0.19, 1.2 + w * 3, "#6cc93f", r * 0.24); c.restore();
  },
  draw(c, r, s) {
    const k = licht(s), h = puls(s); c.save(); c.rotate(s.a - 0.25); rippen(c, r, 0); c.restore(); plastik(c, r);
    c.save(); c.rotate(s.a - 0.25); schein(c, r, k);
    for (const d of [-1, 1]) loch(c, r, k, () => rund(c, [[d * r * 0.14, -r * 0.1], [d * r * 0.62, -r * 0.1], [d * r * (0.36 - 0.02 * h), -r * (0.58 + 0.08 * h)]], r * 0.09));
    loch(c, r, k, () => rund(c, [[-r * 0.1, r * 0.13], [r * 0.1, r * 0.13], [0, -r * 0.05]], r * 0.03));
    loch(c, r, k, () => grinsen(c, r * (0.15 - 0.06 * h), r * (0.68 + 0.08 * h), r * (0.13 + 0.02 * h), r * (0.6 + 0.16 * h), [[-0.38, 0.13, true], [0.38, 0.13, true], [0, 0.15, false]], r));
    c.restore(); glanz(c, r);
  },
  over(c, r, s) { c.save(); c.rotate(s.a - 0.25); const w = 0.1 * puls(s); blatt(c, r * 0.42, -r * 0.99, r * 0.19, 1.2 + w * 3, "#6cc93f"); stiel(c, r, w, false); c.restore(); funken(c, r, s, 9); },
  trail(c, pts, r) {
    jeder(pts, 2, (p, u) => mal(c, p.k * (1 - u) * 1.6, () => glut(c, p.x + (hash(p.id) - 0.5) * r * 1.3, p.y + (hash(p.id * 3) - 0.5) * r * 1.3 - u * r * 0.7, r * (0.1 + 0.09 * hash(p.id * 7)) * (1 - u * 0.5))));
    blaetter(c, pts, r, 4, 0.34);
  },
};

// B: Flämmchen wohnt im riesigen Mund, der Deckel hüpft
const KX = 0.62, KY = -0.68; // Rand des Deckels
function deckelForm(c, r) {
  const w = Math.asin(KX), n = 6; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2 - w, -Math.PI / 2 + w);
  for (let i = 0; i <= n; i++) c.lineTo(r * KX * 0.98 * (1 - 2 * i / n), r * (KY + (i % 2 ? 0.1 : -0.05) + 0.05 * Math.sin(i / n * Math.PI))); c.closePath();
}
function deckel(c, r, s, rand) {
  const h = puls(s); c.save(); c.translate(r * 0.05 * h, -r * 0.17 * h); c.rotate(0.16 * h); c.lineJoin = "round"; stiel(c, r, 0, rand);
  if (rand) { deckelForm(c, r); c.lineWidth = r * 0.27; c.strokeStyle = "#fff"; c.stroke(); } else {
    deckelForm(c, r); stroke(c, r * 0.1); c.save(); c.clip(); rippen(c, r, s.a); plastik(c, r); c.restore();
    stiel(c, r, 0, false); glanz(c, r, -0.36, -0.79);
  } c.restore();
}
function flamme(c, r, s, k) {
  const h = puls(s), n = Math.max(-0.3, Math.min(0.3, -s.vx / 1600)) * r, z = r * (0.29 + 0.07 * h), y = r * (0.55 - 0.02 * h), wip = Math.sin(s.t * 5) * z * 0.16;
  const p = (q, d) => { c.beginPath(); c.moveTo(n + wip, y - z * 1.95 * q); c.bezierCurveTo(n * 0.7 + z * 0.35 * q, y - z * 1.2 * q, z * q * 1.05, y - z * 0.6 * q, z * q, y + d); c.bezierCurveTo(z * 0.95 * q, y + z * 0.9 * q + d, -z * 0.95 * q, y + z * 0.9 * q + d, -z * q, y + d); c.bezierCurveTo(-z * q * 1.05, y - z * 0.7 * q, n * 0.6 - z * 0.45 * q, y - z * 0.8 * q, n + wip, y - z * 1.95 * q); c.closePath(); };
  c.lineJoin = "round"; p(1, 0); c.lineWidth = z * 0.5; c.strokeStyle = "rgba(255,170,40,.45)"; c.stroke(); c.fillStyle = "#ffae1f"; c.fill(); p(0.78, z * 0.12); c.fillStyle = "#fff07a"; c.fill(); void k;
  for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * z * 0.3 + n * 0.2, y - z * 0.12, z * 0.13, z * (0.23 - 0.1 * h), 0, 0, TAU); c.fillStyle = INK; c.fill(); circ(c, d * z * 0.3 + n * 0.2 - z * 0.04, y - z * 0.2, z * 0.06); c.fillStyle = "#fff"; c.fill(); }
  c.beginPath(); c.arc(n * 0.2, y + z * 0.12, z * (0.2 + 0.08 * h), 0.1, Math.PI - 0.1); c.closePath(); c.fillStyle = INK; c.fill();
}
const B = {
  idee: "Flämmchen wohnt im Mund, Deckel hüpft", shade: false,
  under(c, r, s) { hof(c, r, licht(s) * 0.8); deckel(c, r, s, true); },
  draw(c, r, s) {
    const k = licht(s), h = puls(s); rippen(c, r, s.a); plastik(c, r); schein(c, r, k, 0.2);
    c.save(); deckelForm(c, r); c.fillStyle = "#fff3a6"; c.fill(); stroke(c, r * 0.09); c.restore();
    for (const d of [-1, 1]) loch(c, r, k, () => rund(c, [[d * r * 0.15, -r * 0.16], [d * r * 0.6, -r * (0.16 + 0.03 * h)], [d * r * 0.38, -r * (0.5 + 0.02 * h)]], r * 0.08));
    loch(c, r, k, () => grinsen(c, r * (0.0 - 0.05 * h), r * (0.8 + 0.06 * h), r * 0.1, r * (0.84 + 0.08 * h), [[-0.5, 0.11, true], [0.5, 0.11, true]], r), () => {
      const g = c.createRadialGradient(0, r * 0.4, r * 0.1, 0, r * 0.4, r * 0.8); g.addColorStop(0, "#f07a16"); g.addColorStop(0.5 + 0.25 * h, "#b83c0c"); g.addColorStop(1, "#6e1a14"); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); flamme(c, r, s, k);
    });
  },
  over(c, r, s) { funken(c, r, s, 6, -2.5, -0.64); deckel(c, r, s, false); },
  trail(c, pts, r, t) {
    const f = kraft(pts), z = (u, i, q) => Math.max(0, r * q * (1 - u) * (1 + 0.3 * Math.sin(u * 13 - t * 9 + i)));
    mal(c, 0.5 * f, () => band(c, pts, u => [z(u, 0, 0.95), z(u, 2, 0.95)], "#ff9a2a")); mal(c, 0.85 * f, () => band(c, pts, u => [z(u * 1.15, 1, 0.62), z(u * 1.15, 3, 0.62)], "#ffb52e")); mal(c, 0.95 * f, () => band(c, pts, u => [z(u * 1.5, 1, 0.34), z(u * 1.5, 2, 0.34)], "#fff2a8"));
    blaetter(c, pts, r, 6, 0.32);
  },
};

// C: von oben gesehen, Rippen wie Blütenblätter, der Stiel ist die Nase
const LAPPEN = 9, rho = (r, w) => r * (0.94 + 0.12 * Math.pow(Math.abs(Math.cos(w * LAPPEN / 2)), 0.6));
const C = {
  idee: "Von oben: Rippenblüte, Stiel als Nase", shade: false,
  under(c, r, s) { hof(c, r * 1.02, licht(s) * 0.7); },
  path(c, r, s) { for (let i = 0; i <= 108; i++) { const w = i / 108 * TAU; c.lineTo(Math.cos(w + s.a) * rho(r, w), Math.sin(w + s.a) * rho(r, w)); } c.closePath(); },
  draw(c, r, s) {
    const k = licht(s), h = puls(s), B = TAU / LAPPEN; c.fillStyle = HAUT; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
    c.save(); c.rotate(s.a); c.lineCap = "round";
    for (let i = 0; i < LAPPEN; i++) {
      c.save(); c.rotate(i * B);
      if (i % 3 === 0) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 1.2, -B / 2, B / 2); c.fillStyle = "#ffa22e"; c.fill(); }
      c.beginPath(); c.ellipse(r * 0.72, -r * 0.03, r * 0.3, r * 0.11, 0, 0, TAU); c.fillStyle = i % 3 === 0 ? "#ffcb5c" : HELL; c.fill();
      c.rotate(B / 2); c.beginPath(); c.moveTo(r * 0.1, 0); c.quadraticCurveTo(r * 0.6, r * 0.07, r * 1.02, 0); c.lineWidth = r * 0.17; c.strokeStyle = TIEF; c.stroke(); c.lineWidth = r * 0.06; c.strokeStyle = RILLE; c.stroke(); c.restore();
    } c.restore(); plastik(c, r); schein(c, r, k, 0.05);
    for (const d of [-1, 1]) loch(c, r, k, () => { const x = d * r * 0.4, y = -r * 0.2, w = r * (0.24 + 0.03 * h), o = r * (0.36 + 0.03 * h); c.moveTo(x - w, y); c.bezierCurveTo(x - w, y - o * 1.15, x + w, y - o * 1.15, x + w, y); c.quadraticCurveTo(x + w * 0.9, y + r * 0.06, x + w * 0.55, y - r * 0.02); c.quadraticCurveTo(x, y - r * (0.16 + 0.06 * h), x - w * 0.55, y - r * 0.02); c.quadraticCurveTo(x - w * 0.9, y + r * 0.06, x - w, y); c.closePath(); });
    loch(c, r, k, () => grinsen(c, r * (0.2 - 0.06 * h), r * (0.66 + 0.1 * h), r * (0.22 + 0.02 * h), r * (0.52 + 0.17 * h), [[-0.02, 0.17, true]], r));
    // Stiel von oben: Stern dreht mit, Schnittfläche als Knubbelnase
    c.save(); c.translate(0, r * 0.02); c.scale(1 + 0.14 * h, 1 + 0.14 * h); c.save(); c.rotate(s.a); c.beginPath();
    for (let i = 0; i <= 60; i++) { const w = i / 60 * TAU, d = r * (0.17 + 0.07 * Math.cos(w * 5)); c.lineTo(Math.cos(w) * d, Math.sin(w) * d); } c.closePath(); c.lineJoin = "round"; stroke(c, r * 0.1); c.fillStyle = STIEL; c.fill(); c.restore();
    circ(c, 0, 0, r * 0.115); c.fillStyle = "#c9dd6c"; c.fill(); circ(c, -r * 0.035, -r * 0.04, r * 0.035); c.fillStyle = "#fff"; c.fill(); c.restore(); glanz(c, r, -0.56, -0.62);
  },
  over(c, r, s) {
    if (!(s.hit < 0.5)) return; const u = s.hit / 0.5, w = 1 - (1 - u) * (1 - u);
    mal(c, (1 - u) * 1.8, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3 + u * 0.5, d = r * (1.02 + 0.26 * w); i % 2 ? glut(c, Math.cos(a) * d, Math.sin(a) * d, r * 0.07) : blatt(c, Math.cos(a) * d, Math.sin(a) * d, r * 0.15, a + u * 4, LAUB[i / 2], r * 0.12); } });
  },
  trail(c, pts, r) {
    const f = kraft(pts); mal(c, 0.45 * f, () => band(c, pts, u => [r * 0.85 * (1 - u), r * 0.85 * (1 - u)], "#ffb22e")); mal(c, 0.7 * f, () => band(c, pts, u => [r * 0.42 * (1 - u * 1.2), r * 0.42 * (1 - u * 1.2)].map(v => Math.max(0, v)), "#ffe27a"));
    for (const j of [-1, 1]) jeder(pts, 4, (p, u) => { const i = p.id / 4, y = Math.sin(i * 0.9) * j * r * 0.75; mal(c, p.k * (1 - u) * 2, () => (((i + (j > 0 ? 1 : 0)) % 2) ? glut(c, p.x, p.y + y, r * 0.13 * (1 - u * 0.6)) : blatt(c, p.x, p.y + y, r * 0.31 * (1 - u * 0.4), i + u * 4, LAUB[(((i >> 1) + (j > 0 ? 1 : 0)) % 4 + 4) % 4], r * 0.18))); });
  },
};
export const varianten = [A, B, C];
