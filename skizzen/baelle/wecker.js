// Ball "Wecker": runder roter Wecker, Zeiger rasen beim Drehen; Treffer: die Glocken klingeln sichtbar
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PI = Math.PI;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const klemm = x => Math.max(0, Math.min(1, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); };
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= klemm(a); fn(); c.restore(); };
const form = (c, fn, col, lw = 0.05) => { c.beginPath(); fn(); if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill(); };
const ell = (c, x, y, a, b, w = 0) => { c.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); c.ellipse(x, y, a, b, w, 0, TAU); };
/** Klingeln: rüttelt 0.5 s lang und klingt aus */
const klang = s => (s.hit >= 0 && s.hit < 0.5 ? 1 - s.hit / 0.5 : 0);
const ruettel = (s, i = 0) => Math.sin(s.hit * 64 + i * PI) * klang(s);
const tempo = s => weich((Math.hypot(s.vx || 0, s.vy || 0) - 60) / 220);
const GOLD = "#ffc93c", ROT = "#f0323f", TIEF = "#b5122f", BLATT = "#fff6e0";

/** Zeiger von der Mitte nach oben: n Länge, b Breite */
function zeiger(c, w, n, b, col, lw = 0.035) {
  c.save(); c.rotate(w); c.lineJoin = "round"; c.beginPath(); c.moveTo(-b * 0.5, b); c.lineTo(-b, -n * 0.62); c.lineTo(0, -n); c.lineTo(b, -n * 0.62); c.lineTo(b * 0.5, b); c.closePath();
  if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill(); c.restore();
}
function gehaeuse(c, innen = 0.76) {
  const g = c.createLinearGradient(-0.7, -0.8, 0.6, 0.9); g.addColorStop(0, "#ff6a5e"); g.addColorStop(0.45, ROT); g.addColorStop(1, TIEF);
  circ(c, 0, 0, 1); stroke(c, 0.1); c.fillStyle = g; c.fill(); circ(c, 0, 0, innen); stroke(c, 0.1); c.fillStyle = BLATT; c.fill();
}
/** Licht bleibt oben links stehen */
function licht(c) {
  c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 0.885, PI * 1.08, PI * 1.38); c.lineWidth = 0.08; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke();
  circ(c, Math.cos(PI * 1.46) * 0.885, Math.sin(PI * 1.46) * 0.885, 0.045); c.fillStyle = "rgba(255,255,255,.85)"; c.fill();
}
const schein = c => { c.save(); circ(c, 0, 0, 0.74); c.clip(); c.beginPath(); c.moveTo(-0.8, -0.1); c.lineTo(-0.1, -0.8); c.lineTo(0.2, -0.8); c.lineTo(-0.8, 0.2); c.closePath(); c.fillStyle = "rgba(255,255,255,.5)"; c.fill(); c.restore(); };
/** Klingelbogen um (0,0) in Richtung w */
function bogen(c, x, y, w, d, z, col = "#ffe14d") { c.lineCap = "round"; c.beginPath(); c.arc(x, y, d, w - 0.62, w + 0.62); c.lineWidth = z * 2.1; c.strokeStyle = INK; c.stroke(); c.lineWidth = z * 1.15; c.strokeStyle = col; c.stroke(); }
/** zwei Bögen, die von einer Glocke weglaufen (Einheit Ballradius) */
function klingel(c, s, x, y, w, ab, ueber = 0.4) { const k = klang(s); if (k <= 0) return; for (let i = 0; i < 2; i++) { const u = (s.hit * 5 + i * 0.5) % 1; const z = 0.06 * Math.min(1, k * 3) * Math.min(1, Math.sin(PI * (0.1 + 0.88 * u)) * 1.6); if (z > 0.012) bogen(c, x, y, w, ab + u * ueber, z); } }
const jeder = (pts, n, fn) => pts.forEach(p => { const u = p.age / DAUER; if (p.id % n === 0 && u < 1 && p.k > 0.02) fn(p, u); });
function zeigerlein(c, x, y, z, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); c.lineJoin = "round"; c.beginPath(); c.moveTo(0, -1); c.lineTo(0.36, -0.3); c.lineTo(0.15, -0.3); c.lineTo(0.15, 0.4); c.arc(0, 0.62, 0.27, -0.9, PI + 0.9); c.lineTo(-0.15, -0.3); c.lineTo(-0.36, -0.3); c.closePath(); c.lineWidth = 0.62; c.strokeStyle = "#fff"; c.stroke(); stroke(c, 0.3); c.fillStyle = col; c.fill(); c.restore(); }

// A: der Klassiker, purzelt ganz herum: zwei Glocken, Hammer, Füße
const GA = 0.63;
const glockeA = (s, d) => ({ w: d * GA + 0.09 * ruettel(s, d > 0 ? 1 : 0), d: 1.0 + 0.03 * Math.abs(ruettel(s)) });
const kuppel = (c, z = 0) => { c.moveTo(-0.36 - z, 0.06 + z); c.bezierCurveTo(-0.37 - z, -0.34 - z, 0.37 + z, -0.34 - z, 0.36 + z, 0.06 + z); c.closePath(); };
const fussA = c => c.roundRect(-0.11, 0.8, 0.22, 0.49, 0.1);
const A = {
  idee: "Klassiker mit zwei Glocken, purzelt ganz herum", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r, r); c.rotate(s.a); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU);
    for (const d of [-1, 1]) { const g = glockeA(s, d); c.save(); c.rotate(g.w); c.translate(0, -g.d); kuppel(c); ell(c, 0, -0.27, 0.075, 0.075); c.restore(); c.save(); c.rotate(-d * 0.62); fussA(c); c.restore(); }
    c.save(); c.rotate(0.2 * ruettel(s)); ell(c, 0, -1.17, 0.13, 0.1); c.rect(-0.05, -1.2, 0.1, 0.3); c.restore(); c.restore();
  },
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.save(); c.rotate(s.a);
    for (const d of [-1, 1]) { c.save(); c.rotate(-d * 0.62); form(c, () => fussA(c), GOLD); c.restore(); }
    c.save(); c.rotate(0.2 * ruettel(s)); form(c, () => c.rect(-0.045, -1.2, 0.09, 0.4), "#8fa3c8", 0.04); form(c, () => ell(c, 0, -1.17, 0.13, 0.1), "#dfe8f7", 0.04); c.restore();
    for (const d of [-1, 1]) { const g = glockeA(s, d); c.save(); c.rotate(g.w); c.translate(0, -g.d); form(c, () => ell(c, 0, -0.27, 0.075, 0.075), "#e09a10", 0.04); form(c, () => kuppel(c), GOLD); c.beginPath(); c.ellipse(-0.12, -0.1, 0.06, 0.1, 0.5, 0, TAU); c.fillStyle = "#fff3b8"; c.fill(); c.restore(); }
    gehaeuse(c);
    for (let i = 0; i < 12; i++) { const w = i * TAU / 12, q = i % 3 === 0; c.save(); c.rotate(w); c.beginPath(); c.moveTo(0, -0.66); c.lineTo(0, q ? -0.5 : -0.61); c.lineWidth = q ? 0.1 : 0.06; c.strokeStyle = i ? (q ? "#3f5290" : "#8a98ba") : ROT; c.stroke(); c.restore(); }
    zeiger(c, -1.05 + s.a * 1.2, 0.42, 0.085, INK, 0); zeiger(c, 0.95 + s.a * 3, 0.6, 0.065, INK, 0); zeiger(c, 2.6 + s.a * 6, 0.56, 0.035, ROT, 0);
    circ(c, 0, 0, 0.1); c.fillStyle = GOLD; stroke(c, 0.07); c.fill(); c.restore();
    schein(c); licht(c); c.restore();
  },
  over(c, r, s) { c.save(); c.scale(r, r); c.rotate(s.a); for (const d of [-1, 1]) klingel(c, s, Math.sin(d * GA), -Math.cos(GA), -PI / 2 + d * (GA + 0.45), 0.36, 0.24); c.restore(); },
  trail(c, pts, r, t) {
    jeder(pts, 3, (p, u) => mal(c, p.k * (1 - u) * 2.5, () => { const n = p.id / 3 | 0, h = hash(n * 3.3); zeigerlein(c, p.x, p.y + (h - 0.5) * r * 1.5, r * (n % 2 ? 0.5 : 0.38) * (1 - 0.35 * u), n * 2.1 + u * 9 * (n % 2 ? 1 : -1), n % 2 ? "#ff4757" : GOLD); }));
  },
};

// B: verschlafener Wecker mit Zipfelmütze, am Zipfel hängt die Glocke
const neig = s => 0.2 * Math.sin(s.a) + 0.07 * ruettel(s);
const wach = s => Math.min(1, klang(s) * 4);
const zipfel = s => ({ x: 1.08 + 0.07 * ruettel(s), y: -0.5 + 0.03 * Math.sin(s.t * 2.2) - 0.04 * Math.abs(ruettel(s)) });
const muetze = (c, s) => { const z = zipfel(s); c.moveTo(-0.86, -0.56); c.bezierCurveTo(-0.72, -1.16, -0.25, -1.36, 0.2, -1.3); c.bezierCurveTo(0.72, -1.24, 1.08, -1.0, z.x + 0.07, z.y - 0.1); c.lineTo(z.x - 0.1, z.y - 0.08); c.quadraticCurveTo(0.96, -0.72, 0.86, -0.56); c.quadraticCurveTo(0, -1.02, -0.86, -0.56); c.closePath(); };
const bund = c => { c.moveTo(-0.94, -0.52); c.quadraticCurveTo(0, -1.12, 0.94, -0.52); };
const fussB = (c, s, d) => ell(c, d * 0.42, 1.04 - 0.05 * Math.max(0, d * ruettel(s)), 0.25, 0.16);
const B = {
  idee: "Schläft mit Zipfelmütze, Treffer weckt ihn", shade: false,
  path(c, r, s) {
    c.save(); c.scale(r, r); c.rotate(neig(s)); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU); muetze(c, s); const z = zipfel(s); ell(c, z.x, z.y + 0.06, 0.19, 0.19); ell(c, -0.9, -0.52, 0.13, 0.13); ell(c, 0.9, -0.52, 0.13, 0.13);
    for (const d of [-1, 1]) fussB(c, s, d); c.restore();
  },
  draw(c, r, s) {
    const w = wach(s), k = tempo(s), z = zipfel(s); c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.save(); c.rotate(neig(s));
    for (const d of [-1, 1]) form(c, () => fussB(c, s, d), GOLD);
    gehaeuse(c, 0.8);
    // Nieten am Rand und Stundenpunkte drehen mit
    c.save(); c.rotate(s.a - neig(s)); for (let i = 0; i < 8; i++) { const q = i * TAU / 8; circ(c, Math.cos(q) * 0.9, Math.sin(q) * 0.9, 0.05); c.fillStyle = "#ffd98a"; c.fill(); } c.restore();
    for (let i = 0; i < 12; i++) { const q = i * TAU / 12, g = i % 3 === 0; circ(c, Math.sin(q) * 0.67, -Math.cos(q) * 0.67, g ? 0.055 : 0.035); c.fillStyle = g ? ROT : "#c5b48f"; c.fill(); }
    for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 0.44, 0.23, 0.12, 0.08, 0, 0, TAU); c.fillStyle = "#ffab9c"; c.fill(); }
    for (const d of [-1, 1]) {
      const x = d * 0.29, y = -0.13, auf = Math.max(w, k * 0.55);
      if (auf < 0.15) { c.beginPath(); c.arc(x, y, 0.15, 0.2, PI - 0.2); stroke(c, 0.075); continue; }
      const q = 0.18 * (1 + 0.25 * w); c.save(); circ(c, x, y, q); stroke(c, 0.08); c.fillStyle = "#fff"; c.fill(); c.clip(); const pu = q * (0.75 - 0.27 * w); circ(c, x, y + 0.02, pu); c.fillStyle = INK; c.fill(); circ(c, x - pu * 0.35, y - pu * 0.35, pu * 0.36); c.fillStyle = "#fff"; c.fill();
      if (w < 0.5) { c.beginPath(); c.rect(x - 0.3, y - 0.3, 0.6, 0.3 - 0.0); c.fillStyle = "#ffcf9a"; c.fill(); stroke(c, 0.055); } c.restore();
    }
    if (w > 0.4) { form(c, () => c.ellipse(0, 0.47, 0.17, 0.15, 0, 0, TAU), "#8c1230", 0.035); c.beginPath(); c.ellipse(0, 0.55, 0.1, 0.055, 0, 0, TAU); c.fillStyle = "#ff7a8c"; c.fill(); }
    else { c.beginPath(); c.arc(0, 0.38, 0.09, 0.2, PI - 0.2); stroke(c, 0.055); }
    // Zeiger gehen von der Nase aus und laufen über das Gesicht
    c.save(); c.translate(0, 0.12); zeiger(c, 2.0 + s.a * 1.3, 0.4, 0.095, "#5b78ff", 0.04); zeiger(c, -2.0 + s.a * 4, 0.58, 0.08, "#5b78ff", 0.04); c.restore();
    form(c, () => ell(c, 0, 0.12, 0.1, 0.09), ROT, 0.035); circ(c, -0.03, 0.09, 0.03); c.fillStyle = "#fff"; c.fill();
    // Mütze
    c.beginPath(); muetze(c, s); stroke(c, 0.1); c.save(); c.clip(); c.fillStyle = "#4b62e0"; c.fillRect(-2, -2, 4, 4); c.strokeStyle = "#8fd0ff"; c.lineWidth = 0.15;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-0.72 + i * 0.36, -0.45); c.quadraticCurveTo(-0.5 + i * 0.38, -0.95, -0.02 + i * 0.32, -1.45); c.stroke(); } c.restore();
    c.beginPath(); bund(c); c.lineWidth = 0.29; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.2; c.strokeStyle = "#fff"; c.stroke();
    // Glöckchen
    c.save(); c.translate(z.x, z.y); c.rotate(0.7 * ruettel(s) + 0.1 * Math.sin(s.t * 2.2)); form(c, () => ell(c, 0, 0.06, 0.18, 0.18), GOLD, 0.045); c.beginPath(); c.moveTo(-0.14, 0.09); c.lineTo(0.14, 0.09); stroke(c, 0.04); circ(c, 0, 0.13, 0.04); c.fillStyle = INK; c.fill(); circ(c, -0.06, -0.01, 0.045); c.fillStyle = "#fff6c8"; c.fill(); c.restore();
    // Schlafblase an der Nase
    if (w <= 0 && k < 0.5) { const q = 0.1 + 0.1 * (0.5 - 0.5 * Math.cos(s.t * 2.2)); circ(c, 0.1 + q * 0.75, 0.16 + q * 0.6, q); c.fillStyle = "rgba(150,220,255,.75)"; c.fill(); stroke(c, 0.035); circ(c, 0.1 + q * 0.5, 0.16 + q * 0.3, q * 0.25); c.fillStyle = "#fff"; c.fill(); }
    c.restore(); c.save(); c.rotate(-0.55); licht(c); c.restore(); c.restore();
  },
  over(c, r, s) { c.save(); c.scale(r, r); c.rotate(neig(s)); klingel(c, s, 1.02, -0.45, 0.15, 0.28, 0.16); klingel(c, s, 0.9, -0.5, -0.95, 0.42, 0.2); c.restore(); },
  trail(c, pts, r) {
    // Klingelbögen, die hinter dem Ball größer werden
    jeder(pts, 4, (p, u) => { const v = pts[Math.min(pts.length - 1, pts.indexOf(p) + 1)], w = v === p ? PI : Math.atan2(v.y - p.y, v.x - p.x); mal(c, p.k * (1 - u) * 2, () => bogen(c, p.x - Math.cos(w) * r * 0.6, p.y - Math.sin(w) * r * 0.6, w, r * (0.95 - 0.45 * u), r * 0.13 * (1 - 0.4 * u), (p.id / 4 | 0) % 2 ? "#ffe14d" : "#ff6b6b")); });
  },
};

// C: Aufziehwecker: offenes Räderwerk, Glocken wie Kopfhörer, Schlüssel obenauf
function zahnrad(c, x, y, z, n, w, col, hell, loch = 0.32) {
  c.save(); c.translate(x, y); c.rotate(w); c.lineJoin = "round"; c.beginPath();
  for (let i = 0; i < n; i++) { const q = i * TAU / n, b = TAU / n; for (const [f, d] of [[0, 0.8], [0.18, 1.06], [0.45, 1.06], [0.63, 0.8]]) { const h = q + f * b; c.lineTo(Math.cos(h) * z * d, Math.sin(h) * z * d); } }
  c.closePath(); stroke(c, 0.09); c.fillStyle = col; c.fill(); circ(c, 0, 0, z * 0.6); c.fillStyle = hell; c.fill();
  c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 3) * z * 0.62, Math.sin(i * TAU / 3) * z * 0.62); } c.lineWidth = z * 0.2; c.strokeStyle = col; c.stroke();
  circ(c, 0, 0, z * loch); c.fillStyle = col; c.fill(); circ(c, 0, 0, z * loch * 0.45); c.fillStyle = INK; c.fill(); c.restore();
}
const schluessel = s => ({ b: 0.42 + 0.58 * Math.abs(Math.cos(s.a * 1.5 + s.t * 0.6)), y: -0.07 * klang(s) * Math.abs(Math.cos(s.hit * 30)) });
const fluegel = (c, s) => { const q = schluessel(s); for (const d of [-1, 1]) ell(c, d * 0.19 * q.b, -1.17 + q.y, 0.17 * q.b + 0.02, 0.13); };
const schaft = (c, s) => c.rect(-0.07, -1.2 + schluessel(s).y, 0.14, 0.3);
const glockeC = (c, s, d) => { c.save(); c.scale(d, 1); c.translate(0.97 + 0.05 * ruettel(s, d > 0 ? 1 : 0), 0); c.rotate(0.1 * ruettel(s, d > 0 ? 0 : 1)); c.moveTo(0, -0.42); c.bezierCurveTo(0.36, -0.4, 0.36, 0.4, 0, 0.42); c.closePath(); c.restore(); };
const C = {
  idee: "Aufziehwecker, Räderwerk rattert im Bauch", shade: false,
  path(c, r, s) { c.save(); c.scale(r, r); c.rotate(s.a); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU); glockeC(c, s, 1); glockeC(c, s, -1); fluegel(c, s); schaft(c, s); c.restore(); },
  draw(c, r, s) {
    const j = s.a * 1.6 + s.t * 0.5 + 0.25 * ruettel(s); c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.save(); c.rotate(s.a);
    for (const d of [-1, 1]) { form(c, () => glockeC(c, s, d), GOLD); c.save(); c.beginPath(); glockeC(c, s, d); c.clip(); c.beginPath(); c.ellipse(d * 1.12, -0.16, 0.06, 0.12, 0, 0, TAU); c.fillStyle = "#fff3b8"; c.fill(); c.restore(); }
    form(c, () => schaft(c, s), "#7fe0d2", 0.04); form(c, () => fluegel(c, s), "#36cdbb", 0.045); { const q = schluessel(s); for (const d of [-1, 1]) { circ(c, d * 0.19 * q.b, -1.17 + q.y, 0.055 * q.b); c.fillStyle = INK; c.fill(); } }
    gehaeuse(c, 0.8); circ(c, 0, 0, 0.75); c.fillStyle = "#26356f"; c.fill();
    c.save(); circ(c, 0, 0, 0.76); c.clip();
    zahnrad(c, 0.47, 0.36, 0.33, 8, -j * 1.45 + 0.2, "#36cdbb", "#17788a"); zahnrad(c, 0.4, -0.45, 0.28, 7, -j * 1.7, "#ff8a3c", "#a8401e"); zahnrad(c, -0.2, 0.02, 0.5, 12, j, GOLD, "#c77f10", 0.24); c.restore();
    // Stundenpunkte und Zeiger liegen auf dem Glas
    for (let i = 0; i < 4; i++) { const q = i * TAU / 4; circ(c, Math.sin(q) * 0.65, -Math.cos(q) * 0.65, 0.07); stroke(c, 0.05); c.fillStyle = "#fff"; c.fill(); }
    zeiger(c, -0.9 + s.a * 1.5, 0.42, 0.085, "#fff", 0.04); zeiger(c, 1.0 + s.a * 4, 0.6, 0.07, "#fff", 0.04); circ(c, 0, 0, 0.11); stroke(c, 0.08); c.fillStyle = ROT; c.fill(); c.restore();
    c.save(); c.globalAlpha *= 0.45; schein(c); c.restore(); licht(c); c.restore();
  },
  over(c, r, s) { c.save(); c.scale(r, r); c.rotate(s.a); klingel(c, s, 0.72, 0, 0, 0.62, 0.12); klingel(c, s, -0.72, 0, PI, 0.62, 0.12); c.restore(); },
  trail(c, pts, r) {
    jeder(pts, 4, (p, u) => { const n = p.id / 4 | 0, h = hash(n * 3.3), y = p.y + (h - 0.5) * r * 1.4 + u * u * r * 0.5; mal(c, p.k * (1 - u) * 2.5, () => { if (n % 2) zeigerlein(c, p.x, y, r * 0.42 * (1 - 0.3 * u), n * 2.1 + u * 8, "#ff4757"); else { c.save(); c.translate(p.x, y); const z = r * (1 - 0.35 * u); c.scale(z, z); circ(c, 0, 0, 0.42); c.fillStyle = "#fff"; c.fill(); zahnrad(c, 0, 0, 0.32, 7, u * 8, n % 4 ? "#36cdbb" : GOLD, n % 4 ? "#17788a" : "#c77f10"); c.restore(); } }); });
  },
};

export const varianten = [A, B, C];
