// Ball "Hamsterkugel": durchsichtige bunte Kugel, darin rennt ein Hamster immer aufrecht; Treffer: er purzelt
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PI = Math.PI;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const klemm = x => Math.max(0, Math.min(1, x)), weich = x => { x = klemm(x); return x * x * (3 - 2 * x); };
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= klemm(a); fn(); c.restore(); };
const form = (c, fn, col, lw = 0.045) => { c.beginPath(); fn(); if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill(); };
/** mehrere Teile mit gemeinsamer Kontur */
const teile = (c, fns, col, lw = 0.045) => { c.beginPath(); fns.forEach(f => f()); stroke(c, lw * 2); c.fillStyle = col; fns.forEach(f => { c.beginPath(); f(); c.fill(); }); };
const ell = (c, x, y, a, b, w = 0) => { c.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); c.ellipse(x, y, a, b, w, 0, TAU); };
const richtung = s => (s.vx < -20 ? -1 : 1);
/** Purzeln: eine ganze Rolle in 0.5 s, danach wieder aufrecht */
const rolle = s => (s.hit >= 0 && s.hit < 0.5 ? TAU * (1 - (1 - s.hit / 0.5) ** 2) : 0);
const purzelt = s => s.hit >= 0 && s.hit < 0.46;
const blinzel = t => { const u = t % 2.9; return u > 2.72 ? Math.max(0.12, Math.abs(u - 2.81) / 0.09) : 1; };

function auge(c, x, y, z, s, gx = 0.15) {
  if (purzelt(s)) { // zugekniffen
    c.beginPath(); const d = x < 0 ? 1 : -1; c.moveTo(x - d * z * 0.7, y - z * 0.7); c.lineTo(x + d * z * 0.55, y); c.lineTo(x - d * z * 0.7, y + z * 0.7); c.lineCap = c.lineJoin = "round"; stroke(c, 0.075); return;
  }
  c.save(); c.beginPath(); c.ellipse(x, y, z, z * 1.12 * blinzel(s.t), 0, 0, TAU); stroke(c, 0.075); c.fillStyle = "#fff"; c.fill(); c.clip();
  circ(c, x + gx * z, y + z * 0.06, z * 0.76); c.fillStyle = INK; c.fill(); circ(c, x + gx * z - z * 0.26, y - z * 0.3, z * 0.3); c.fillStyle = "#fff"; c.fill(); c.restore();
}
/** Sonnenblumenkern, Spitze nach oben */
function kern(c, x, y, z, rot, lw = 0.17) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); c.lineJoin = "round";
  const p = () => { c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(0.42, -0.45, 0.66, 0.05, 0.5, 0.5); c.bezierCurveTo(0.36, 0.92, -0.36, 0.92, -0.5, 0.5); c.bezierCurveTo(-0.66, 0.05, -0.42, -0.45, 0, -1); c.closePath(); };
  p(); c.lineWidth = lw * 3.6; c.strokeStyle = "#fff"; c.stroke(); stroke(c, lw * 1.6); c.fillStyle = "#3a3550"; c.fill(); c.clip(); c.fillStyle = "#fff3d6";
  for (const x0 of [-0.33, 0.02, 0.36]) { c.beginPath(); c.moveTo(x0 * 0.2, -1); c.quadraticCurveTo(x0 * 1.9 - 0.1, 0, x0 * 0.8, 0.95); c.quadraticCurveTo(x0 * 1.9 + 0.17, 0, x0 * 0.2, -1); c.fill(); }
  c.restore();
}
function bluete(c, x, y, z, rot, col = "#ffd22e") { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, -z); c.quadraticCurveTo(z * 0.7, 0, 0, z); c.quadraticCurveTo(-z * 0.7, 0, 0, -z); stroke(c, z * 0.26); c.fillStyle = col; c.fill(); c.restore(); }
const jeder = (pts, n, fn) => pts.forEach(p => { const u = p.age / DAUER; if (p.id % n === 0 && u < 1 && p.k > 0.02) fn(p, u); });

/** Glanz der Kugel, liegt über dem Hamster */
function glas(c, rand = "rgba(255,255,255,.5)") {
  const g = c.createRadialGradient(0, 0, 0.72, 0, 0, 1); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, rand); circ(c, 0, 0, 1); c.fillStyle = g; c.fill();
  c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 0.8, PI * 1.08, PI * 1.36); c.lineWidth = 0.13; c.strokeStyle = "rgba(255,255,255,.92)"; c.stroke();
  circ(c, Math.cos(PI * 1.46) * 0.8, Math.sin(PI * 1.46) * 0.8, 0.065); c.fillStyle = "rgba(255,255,255,.92)"; c.fill();
  c.beginPath(); c.arc(0, 0, 0.84, 0.4, 0.95); c.lineWidth = 0.05; c.strokeStyle = "rgba(255,255,255,.6)"; c.stroke();
}
function sternchen(c, r, s, n = 5) {
  const u = s.hit / 0.5; if (!(u >= 0.03 && u < 0.9)) return; const e = 1 - (1 - u) ** 3;
  for (let i = 0; i < n; i++) { const w = i * TAU / n + 0.5 + u, d = r * (1.04 + 0.22 * e); kern(c, Math.cos(w) * d, Math.sin(w) * d, r * 0.15 * Math.min(1, u * 7 + 0.3) * Math.min(1, (0.95 - u) * 3), w + u * 9 + i); }
}

// ---------- Hamster von der Seite, im Galopp (schaut nach +x) ----------
function galopp(c, s) {
  const ph = s.a * 2.2, st = Math.sin(ph), hub = -0.05 * Math.abs(Math.cos(ph)), F = "#ff9f2e", T = "#d9701a", H = "#fff0d2", ps = "#ffb59b";
  const bein = (x, y, w, col, l = 0.27) => { c.save(); c.translate(x, y); c.rotate(w); teile(c, [() => c.roundRect(-0.095, -0.06, 0.19, l, 0.09)], col); form(c, () => ell(c, 0.05, l - 0.05, 0.13, 0.075), ps, 0.04); c.restore(); };
  c.save(); c.translate(0, hub + 0.08); c.rotate(0.07 * Math.sin(ph + 1));
  form(c, () => ell(c, -0.66, 0.16, 0.1, 0.085), ps);
  bein(-0.28, 0.34, 0.75 * -st, T); bein(0.3, 0.34, 0.75 * st, T);
  teile(c, [() => ell(c, -0.16, 0.1, 0.48, 0.38), () => ell(c, 0.27, -0.02, 0.42, 0.38), () => ell(c, 0.4, 0.13, 0.28, 0.25)], F);
  // Bauch und Rückenstreifen
  c.save(); c.beginPath(); ell(c, -0.16, 0.1, 0.48, 0.38); ell(c, 0.27, -0.02, 0.42, 0.38); ell(c, 0.4, 0.13, 0.28, 0.25); c.clip();
  c.beginPath(); ell(c, -0.1, 0.5, 0.52, 0.27); ell(c, 0.42, 0.22, 0.3, 0.25); c.fillStyle = H; c.fill();
  c.beginPath(); ell(c, -0.3, -0.27, 0.36, 0.13, -0.25); c.fillStyle = T; c.fill(); c.restore();
  bein(-0.36, 0.36, 0.75 * st, F); bein(0.18, 0.38, 0.75 * -st, F);
  // Ohr, Gesicht
  form(c, () => ell(c, 0.08, -0.38 + 0.02 * st, 0.14, 0.155, -0.35), F); form(c, () => ell(c, 0.09, -0.36 + 0.02 * st, 0.07, 0.085, -0.35), ps, 0);
  c.beginPath(); ell(c, 0.32, 0.2, 0.1, 0.07); c.fillStyle = "#ff8f7d"; c.fill();
  auge(c, 0.36, -0.06, 0.145, s, 0.2);
  c.beginPath(); c.arc(0.53, 0.12, 0.09, 0.3, 2.4); c.lineCap = "round"; stroke(c, 0.045);
  form(c, () => ell(c, 0.645, 0.0, 0.08, 0.06), "#ff6f8d", 0.035); c.restore();
}

// A: zweifarbige Kugel mit Verschluss, Hamster im Galopp
const A = {
  idee: "Zweifarbige Kugel, Hamster galoppiert", glass: true, shade: false,
  under(c, r, s) {
    // Verschlussnasen drehen mit
    c.save(); c.scale(r, r); c.rotate(s.a); for (const q of [0, PI]) { c.save(); c.rotate(q); c.beginPath(); c.roundRect(0.86, -0.2, 0.38, 0.4, 0.1); c.lineWidth = 0.22; c.strokeStyle = "#fff"; c.stroke(); stroke(c, 0.08); c.fillStyle = "#ffd22e"; c.fill(); c.restore(); } c.restore();
  },
  draw(c, r, s) {
    const d = richtung(s); c.save(); c.scale(r, r); c.lineJoin = "round";
    c.fillStyle = "rgba(235,250,255,.7)"; c.fillRect(-1, -1, 2, 2);
    c.save(); c.rotate(s.a);
    c.fillStyle = "rgba(255,70,150,.62)"; c.fillRect(-1, -1, 2, 1); c.fillStyle = "rgba(20,205,225,.62)"; c.fillRect(-1, 0, 2, 1);
    // Lüftungsschlitze
    for (let i = 0; i < 10; i++) { const w = (i + 0.5) * TAU / 10; c.beginPath(); c.arc(0, 0, 0.88, w - 0.15, w + 0.15); c.lineCap = "round"; stroke(c, 0.13); c.lineWidth = 0.06; c.strokeStyle = "#fff"; c.stroke(); }
    c.beginPath(); c.moveTo(-1, 0); c.lineTo(1, 0); stroke(c, 0.17); c.lineWidth = 0.09; c.strokeStyle = "#ffd22e"; c.stroke(); c.restore();
    c.save(); c.scale(d, 1); c.translate(0, 0.1); c.rotate(rolle(s)); c.scale(1.02, 1.02); galopp(c, s); c.restore();
    glas(c); c.restore();
  },
  over(c, r, s) { sternchen(c, r, s); },
  trail(c, pts, r) {
    jeder(pts, 3, (p, u) => mal(c, p.k * (1 - u) * 2.6, () => { const n = p.id / 3 | 0, h = hash(n * 3.3); kern(c, p.x, p.y + (h - 0.5) * r * 1.4 + u * u * r * 0.7, r * (0.32 + 0.08 * h) * (1 - 0.35 * u), n * 2.3 + u * 7); }));
  },
};

// B: von vorn, dicke Backen, tapst auf den Betrachter zu
const FARBEN = ["#ff4f8b", "#ffb21f", "#ffe640", "#4fd964", "#28b8f5", "#9a63f7"];
function vorn(c, s) {
  const ph = s.a * 2.2, st = Math.sin(ph), F = "#c98a5a", T = "#a0633a", H = "#fff4e0", ps = "#ffb0a0", q = purzelt(s) ? 1.07 : 1;
  c.save(); c.translate(0, -0.03 * Math.abs(Math.cos(ph))); c.rotate(0.05 * st); c.scale(q, 2 - q);
  for (const d of [-1, 1]) { form(c, () => ell(c, d * 0.42, -0.42, 0.19, 0.2, d * 0.5), T); form(c, () => ell(c, d * 0.42, -0.4, 0.1, 0.115, d * 0.5), ps, 0); }
  // Füße tapsen abwechselnd
  for (const d of [-1, 1]) form(c, () => ell(c, d * 0.27, 0.68 - 0.1 * Math.max(0, d * st), 0.18, 0.12), ps);
  // Kopf-Körper mit Hamsterbacken
  const K = [() => ell(c, 0, -0.04, 0.58, 0.55), () => ell(c, -0.36, 0.23, 0.35, 0.33), () => ell(c, 0.36, 0.23, 0.35, 0.33), () => ell(c, 0, 0.38, 0.5, 0.3)];
  teile(c, K, F); c.save(); c.beginPath(); K.forEach(f => f()); c.clip();
  c.fillStyle = H; c.beginPath(); ell(c, -0.36, 0.3, 0.33, 0.31); ell(c, 0.36, 0.3, 0.33, 0.31); ell(c, 0, 0.3, 0.3, 0.42); ell(c, 0, -0.42, 0.1, 0.42); c.fill();
  c.restore();
  for (const d of [-1, 1]) { c.beginPath(); ell(c, d * 0.5, 0.2, 0.11, 0.08); c.fillStyle = "#ff9c94"; c.fill(); auge(c, d * 0.27, -0.09, 0.17, s, -d * 0.1); }
  // Schnauze mit Nagezähnen
  form(c, () => c.roundRect(-0.085, 0.24, 0.17, 0.15, 0.04), "#fff", 0.03); c.beginPath(); c.moveTo(0, 0.26); c.lineTo(0, 0.37); stroke(c, 0.03);
  c.beginPath(); c.arc(-0.09, 0.17, 0.1, 0.1, PI - 0.4); c.moveTo(0.19, 0.18); c.arc(0.09, 0.17, 0.1, 0.1, PI - 0.1); c.lineCap = "round"; stroke(c, 0.045);
  form(c, () => ell(c, 0, 0.1, 0.085, 0.065), "#ff6f8d", 0.035);
  // Pfötchen strampeln
  for (const d of [-1, 1]) form(c, () => ell(c, d * 0.3, 0.5 + 0.11 * d * st, 0.12, 0.105), ps);
  c.restore();
}
const B = {
  idee: "Regenbogenkugel, Pausbacken von vorn", glass: true, shade: false,
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = "round"; c.fillStyle = "rgba(245,252,255,.75)"; c.fillRect(-1, -1, 2, 2);
    c.save(); c.rotate(s.a); FARBEN.forEach((f, i) => { const w = i * TAU / 6; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1.02, w, w + TAU / 6); c.closePath(); c.save(); c.globalAlpha *= 0.78; c.fillStyle = f; c.fill(); c.restore(); });
    c.beginPath(); for (let i = 0; i < 6; i++) { const w = i * TAU / 6; c.moveTo(0, 0); c.lineTo(Math.cos(w), Math.sin(w)); } c.lineWidth = 0.05; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke();
    for (let i = 0; i < 6; i++) { const w = (i + 0.5) * TAU / 6; circ(c, Math.cos(w) * 0.84, Math.sin(w) * 0.84, 0.075); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.04); } c.restore();
    c.save(); c.translate(0, 0.06); c.rotate(rolle(s) * richtung(s)); c.scale(0.98, 0.98); vorn(c, s); c.restore();
    glas(c, "rgba(255,255,255,.4)"); c.restore();
  },
  over(c, r, s) { sternchen(c, r, s, 6); },
  trail(c, pts, r) {
    jeder(pts, 2, (p, u) => { const n = p.id / 2 | 0, h = hash(n * 5.1), y = p.y + (h - 0.5) * r * 1.7 + u * u * r * 0.6; mal(c, p.k * (1 - u) * 2.4, () => (n % 2 ? bluete(c, p.x, y, r * 0.3 * (1 - u * 0.3), n * 1.9 + u * 6) : kern(c, p.x, y, r * 0.37 * (1 - 0.35 * u), n * 2.3 + u * 6))); });
  },
};

// C: Laufrad mit Noppen, Hamster joggt auf zwei Beinen mit Stirnband
function jogger(c, s) {
  const ph = s.a * 2, st = Math.sin(ph), F = "#b9c6dc", T = "#8696b8", H = "#fff", ps = "#ffb3b8", B2 = "#ff3b5c";
  const bein = (x, w, col) => { c.save(); c.translate(x, 0.32); c.rotate(w); teile(c, [() => c.roundRect(-0.085, -0.05, 0.17, 0.27, 0.08)], col); form(c, () => ell(c, 0.07, 0.22, 0.155, 0.085), B2, 0.04); c.restore(); };
  const arm = (x, w, col) => { c.save(); c.translate(x, 0.08); c.rotate(w); teile(c, [() => c.roundRect(-0.07, -0.05, 0.14, 0.24, 0.07)], col); c.translate(0, 0.18); c.rotate(-1.4); teile(c, [() => c.roundRect(-0.065, -0.04, 0.13, 0.2, 0.065)], col); form(c, () => ell(c, 0, 0.18, 0.08, 0.08), ps, 0.035); c.restore(); };
  c.save(); c.translate(0, 0.02 - 0.06 * Math.abs(Math.cos(ph))); c.rotate(0.1);
  // Stirnbandzipfel flattern
  for (const q of [0, 1]) { const f = 0.06 * Math.sin(s.t * 11 + q * 1.4); form(c, () => { c.moveTo(-0.34, -0.44); c.quadraticCurveTo(-0.52, -0.54 + q * 0.16 + f, -0.7, -0.42 + q * 0.2 - f); c.lineTo(-0.64, -0.28 + q * 0.2 - f); c.quadraticCurveTo(-0.5, -0.38 + q * 0.14 + f, -0.34, -0.32); c.closePath(); }, B2, 0.04); }
  form(c, () => ell(c, -0.36, 0.28, 0.08, 0.07), ps); arm(0.16, 0.95 * st, T); bein(0.08, -0.85 * st, T);
  form(c, () => ell(c, 0, 0.16, 0.34, 0.33), F); form(c, () => ell(c, 0.13, 0.2, 0.19, 0.23), H, 0);
  bein(-0.05, 0.85 * st, F);
  form(c, () => ell(c, -0.2, -0.58, 0.14, 0.15, -0.3), F); form(c, () => ell(c, -0.19, -0.56, 0.07, 0.08, -0.3), ps, 0);
  const K = [() => ell(c, 0.02, -0.26, 0.42, 0.36), () => ell(c, 0.24, -0.12, 0.25, 0.21)];
  teile(c, K, F); c.save(); c.beginPath(); K.forEach(f => f()); c.clip(); c.beginPath(); ell(c, 0.32, -0.02, 0.34, 0.2); c.fillStyle = H; c.fill();
  c.beginPath(); c.moveTo(-0.5, -0.36); c.quadraticCurveTo(0.05, -0.5, 0.5, -0.42); c.lineWidth = 0.19; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.12; c.strokeStyle = B2; c.stroke(); c.restore();
  auge(c, 0.19, -0.22, 0.13, s, 0.2); c.beginPath(); ell(c, 0.13, -0.03, 0.08, 0.055); c.fillStyle = "#ff9c94"; c.fill();
  c.beginPath(); c.arc(0.35, -0.07, 0.08, 0.3, 2.5); c.lineCap = "round"; stroke(c, 0.045); form(c, () => ell(c, 0.47, -0.17, 0.065, 0.055), "#ff6f8d", 0.035);
  arm(-0.12, -0.95 * st, F); c.restore();
}
const NC = 9, NOPPE = ["#ffd22e", "#ff5fa2", "#35d0ff"];
const C = {
  idee: "Noppenrad, Hamster joggt mit Stirnband", shade: false,
  path(c, r, s) { c.save(); c.scale(r, r); c.rotate(s.a); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU); for (let i = 0; i < NC; i++) { const w = i * TAU / NC; ell(c, Math.cos(w) * 1.02, Math.sin(w) * 1.02, 0.17, 0.17); } c.restore(); },
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = "round"; c.save(); c.rotate(s.a);
    c.fillStyle = "#22b36b"; c.fillRect(-1.4, -1.4, 2.8, 2.8);
    for (let i = 0; i < NC; i++) { const w = i * TAU / NC; form(c, () => ell(c, Math.cos(w) * 1.02, Math.sin(w) * 1.02, 0.17, 0.17), NOPPE[i % 3], 0.04); circ(c, Math.cos(w) * 1.05 - 0.04, Math.sin(w) * 1.05 - 0.04, 0.045); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); }
    circ(c, 0, 0, 0.98); stroke(c, 0.08); c.fillStyle = "#3fdc84"; c.fill(); circ(c, 0, 0, 0.8); stroke(c, 0.08); c.restore();
    const g = c.createLinearGradient(0, -0.8, 0, 0.8); g.addColorStop(0, "#d9fbff"); g.addColorStop(1, "#8fe3f5"); circ(c, 0, 0, 0.8); c.fillStyle = g; c.fill();
    // Sprossen und Speichen des Rades drehen
    c.save(); c.rotate(s.a); c.lineCap = "round"; c.beginPath(); for (let i = 0; i < 6; i++) { const w = i * TAU / 6; c.moveTo(Math.cos(w) * 0.12, Math.sin(w) * 0.12); c.lineTo(Math.cos(w) * 0.76, Math.sin(w) * 0.76); } c.lineWidth = 0.09; c.strokeStyle = "#54bfe0"; c.stroke();
    for (let i = 0; i < 18; i++) { const w = i * TAU / 18; c.beginPath(); c.moveTo(Math.cos(w) * 0.84, Math.sin(w) * 0.84); c.lineTo(Math.cos(w) * 0.94, Math.sin(w) * 0.94); c.lineWidth = 0.07; c.strokeStyle = "#0f7f4d"; c.stroke(); } c.restore();
    c.save(); c.scale(richtung(s), 1); c.translate(0, 0.14); c.rotate(rolle(s)); c.scale(1.03, 1.03); jogger(c, s); c.restore();
    c.save(); c.scale(0.86, 0.86); glas(c, "rgba(255,255,255,.35)"); c.restore(); c.restore();
  },
  over(c, r, s) { sternchen(c, r, s, 4); },
  trail(c, pts, r) {
    // bunter Kernregen: hüpfende Reihe, abwechselnd oben und unten
    jeder(pts, 4, (p, u) => { const n = p.id / 4 | 0; mal(c, p.k * (1 - u) * 2.6, () => kern(c, p.x, p.y + r * 0.55 - Math.abs(Math.sin(u * 7 + n)) * r * 0.9, r * 0.38 * (1 - 0.35 * u), Math.sin(u * 7 + n) * 0.9)); });
    jeder(pts, 3, (p, u) => { const n = p.id / 3 | 0; mal(c, p.k * (1 - u) * 1.8, () => { circ(c, p.x, p.y + (hash(n * 7) - 0.5) * r * 1.8, r * 0.1 * (1 - u * 0.5)); stroke(c, r * 0.07); c.fillStyle = NOPPE[n % 3]; c.fill(); }); });
  },
};

export const varianten = [A, B, C];
