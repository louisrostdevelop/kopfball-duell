// Ball "Hamsterkugel": durchsichtige Laufkugel, darin rennt ein Hamster immer aufrecht; Treffer: er überschlägt sich und verliert seinen Kern
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PI = Math.PI, PINK = "#ff4595", TUERKIS = "#14c4d8";
const FELL = "#ff9a2b", TIEF = "#d96a16", CREME = "#fff3d9", ROSA = "#ffb0a0";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const klemm = x => Math.max(0, Math.min(1, x));
const form = (c, fn, col, lw = 0.055) => { c.beginPath(); fn(); if (lw) stroke(c, lw * 2); c.fillStyle = col; c.fill(); };
const ell = (c, x, y, a, b, w = 0) => { c.moveTo(x + Math.cos(w) * a, y + Math.sin(w) * a); c.ellipse(x, y, a, b, w, 0, TAU); };
const weich = x => { x = klemm(x); return x * x * (3 - 2 * x); };
/** Purzeln: ein ganzer Überschlag in der Kugel, danach läuft er weiter */
const wild = s => s.hit >= 0 && s.hit < 0.5;
const rolle = s => (wild(s) ? TAU * weich(s.hit / 0.5) * (s.vx < -20 ? -1 : 1) : 0);
const blinzel = t => { const u = t % 2.9; return u > 2.72 ? Math.max(0.12, Math.abs(u - 2.81) / 0.09) : 1; };

/** Sonnenblumenkern, Spitze nach oben, helle Streifen */
function kern(c, x, y, z, rot, rand = 0.62) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(z, z); c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(0.45, -0.45, 0.74, 0.05, 0.56, 0.5); c.bezierCurveTo(0.4, 0.94, -0.4, 0.94, -0.56, 0.5); c.bezierCurveTo(-0.74, 0.05, -0.45, -0.45, 0, -1); c.closePath();
  if (rand) { c.lineWidth = rand; c.strokeStyle = "#fff"; c.stroke(); } stroke(c, 0.3); c.fillStyle = "#2c2547"; c.fill();
  c.beginPath(); for (const q of [-1, 1]) { c.moveTo(q * 0.06, -0.5); c.quadraticCurveTo(q * 0.36, 0, q * 0.22, 0.5); } c.lineWidth = 0.17; c.strokeStyle = "#fff3d6"; c.stroke(); c.restore();
}
function auge(c, d, s, w) {
  const x = d * 0.25, y = -0.22, z = w ? 0.21 : 0.185, pu = z * (w ? 0.6 : 0.8);
  c.save(); form(c, () => ell(c, x, y, z, z * 1.12 * (w ? 1 : blinzel(s.t))), "#fff"); c.clip();
  const px = x - d * 0.015 + (w ? 0 : 0.03 * Math.sin(s.t * 1.4)); circ(c, px, y + 0.01, pu); c.fillStyle = INK; c.fill(); circ(c, px - pu * 0.35, y - pu * 0.38, pu * 0.4); c.fillStyle = "#fff"; c.fill(); c.restore();
}
/** Hamster von vorn, füllt die Kugel: pralle Backen, Kern vor dem Bauch, ein Bein hoch, eins am Boden */
function hamster(c, s) {
  const w = wild(s), st = w ? 0 : Math.sin(s.a * 2 + s.t * 10 + 0.9), kau = d => (w ? 0.05 : 0.035 * Math.sin(s.t * 13 + d * 1.2));
  // Fuß: gehoben schwingt er nach außen und zeigt die Sohle
  const fuss = d => { const h = w ? 0.8 : klemm(d * st), x = d * (0.27 + 0.3 * h), y = 0.8 - 0.22 * h; form(c, () => ell(c, x, y, 0.2, 0.115 + 0.055 * h, -d * 0.6 * h), ROSA); if (h > 0.45) { c.beginPath(); ell(c, x, y, 0.09, 0.07, -d * 0.6 * h); c.fillStyle = "#ff7f86"; c.fill(); } };
  fuss(st > 0 ? -1 : 1);
  c.save(); c.translate(0.05 * st, -0.02 - 0.07 * Math.abs(st)); c.rotate(0.13 * st);
  for (const d of [-1, 1]) { form(c, () => ell(c, d * 0.45, -0.56, 0.17, 0.19, d * 0.5), TIEF); form(c, () => ell(c, d * 0.45, -0.55, 0.085, 0.105, d * 0.5), ROSA, 0); }
  const l = kau(-1), r = kau(1);
  // schmaler Schädel, dann Backen weit über die Kontur hinaus, darunter schmaler Bauch
  form(c, () => { c.moveTo(0, -0.66); c.bezierCurveTo(0.34, -0.66, 0.48, -0.46, 0.49, -0.2); c.bezierCurveTo(0.86 + r, -0.24, 0.94 + r, 0.3, 0.56, 0.36); c.bezierCurveTo(0.6, 0.78, -0.6, 0.78, -0.56, 0.36); c.bezierCurveTo(-0.94 - l, 0.3, -0.86 - l, -0.24, -0.49, -0.2); c.bezierCurveTo(-0.48, -0.46, -0.34, -0.66, 0, -0.66); c.closePath(); }, FELL, 0.06);
  c.save(); c.clip(); c.beginPath(); for (const d of [-1, 1]) ell(c, d * (0.42 + kau(d)), 0.13, 0.28, 0.2); ell(c, 0, 0.5, 0.4, 0.4); ell(c, 0, -0.56, 0.08, 0.34); c.fillStyle = CREME; c.fill(); c.restore();
  c.beginPath(); for (const d of [-1, 1]) ell(c, d * (0.59 + kau(d)), 0.07, 0.115, 0.085); c.fillStyle = "#ff8f86"; c.fill();
  for (const d of [-1, 1]) auge(c, d, s, w);
  if (w) form(c, () => ell(c, 0, 0.2, 0.12, 0.13), "#c8354a");
  else { c.beginPath(); c.arc(-0.085, 0.04, 0.085, 0.2, PI - 0.4); c.moveTo(0.163, 0.07); c.arc(0.085, 0.04, 0.085, 0.4, PI - 0.2); c.lineCap = "round"; stroke(c, 0.05); }
  form(c, () => ell(c, 0, -0.02, 0.09, 0.065), "#ff5f86", 0.04);
  if (!w) kern(c, 0, 0.45, 0.32, 0, 0);
  for (const d of [-1, 1]) form(c, () => (w ? ell(c, d * 0.72, -0.2, 0.13, 0.12) : ell(c, d * 0.29, 0.45, 0.13, 0.095, d * 0.3)), ROSA, 0.05);
  c.restore(); fuss(st > 0 ? 1 : -1);
}

const HAMSTER = {
  idee: "Laufkugel, Hamster rennt mit Kern", glass: true, shade: false,
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = "round"; const bogen = (d, w, h) => { c.beginPath(); c.arc(0, 0, d, w - h, w + h); };
    const g = c.createRadialGradient(-0.2, -0.3, 0.1, 0, 0, 1); g.addColorStop(0, "rgba(240,253,255,.95)"); g.addColorStop(1, "rgba(150,232,244,.88)"); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    // Luftschlitze im Glas drehen hinter ihm mit
    c.save(); c.rotate(s.a); c.lineCap = "round"; c.lineWidth = 0.11; c.strokeStyle = "rgba(12,110,150,.5)"; for (let i = 0; i < 6; i++) { bogen(0.72, i * TAU / 6, 0.2); c.stroke(); } c.restore();
    c.save(); c.rotate(rolle(s)); c.scale(0.89, 0.89); hamster(c, s); c.restore();
    // schmaler Reif: türkis mit zwei pinken Verschlüssen
    c.lineCap = "butt"; circ(c, 0, 0, 0.93); stroke(c, 0.2); c.lineWidth = 0.13; c.strokeStyle = TUERKIS; c.stroke();
    c.save(); c.rotate(s.a - 0.8); for (const w of [0, PI]) { bogen(0.93, w, 0.42); stroke(c, 0.2); bogen(0.93, w, 0.37); c.lineWidth = 0.13; c.strokeStyle = PINK; c.stroke(); } c.restore();
    circ(c, 0, 0, 1); stroke(c, 0.07);
    // großer Glanzbogen auf dem Glas
    c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 0.1; bogen(0.87, PI * 1.17, 0.42); c.stroke(); bogen(0.87, PI * 1.37, 0.02); c.stroke(); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 0.07; bogen(0.78, PI * 0.2, 0.2); c.stroke(); c.restore();
  },
  over(c, r, s) { // der Kern fliegt ihm aus den Pfoten, zwei kleine hinterher
    const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return; const e = 1 - (1 - u) ** 2;
    for (const [w, z] of [[-1.5, 0.3], [-2.3, 0.2], [-0.75, 0.2]]) { const d = r * (0.8 + 0.42 * e); kern(c, Math.cos(w) * d, Math.sin(w) * d + r * 0.15 * u * u, r * z * Math.min(1, u * 7, (1 - u) * 3), w + 1.6 + u * 5); }
  },
  trail(c, pts, r) {
    for (const p of pts) {
      const u = p.age / DAUER; if (p.id % 4 || u >= 1 || p.k < 0.02) continue;
      const n = p.id / 4, h = hash(n * 3.3); c.save(); c.globalAlpha *= klemm(p.k * (1 - u) * 4); kern(c, p.x, p.y + (h - 0.5) * r * 1.4 + u * u * r * 0.7, r * (0.42 + 0.14 * h) * (1 - 0.3 * u), n * 2.3 + u * 7); c.restore();
    }
  },
};

export const varianten = [HAMSTER];
