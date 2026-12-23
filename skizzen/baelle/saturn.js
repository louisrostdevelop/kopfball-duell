// Ringplanet: Träumer mit breitem Schrägring; beim Treffer lacht er, der Ring schwingt wie ein Hula-Hoop und ein Mond saust herum
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const DAUER = 0.45, PI = Math.PI, KIPP = -0.34, KUGEL = 0.95;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Treffer: schnell an, kurz halten, weich zurück
const stoss = s => (s.hit < 0.5 ? Math.min(1, 0.3 + s.hit / 0.08) * Math.min(1, (0.5 - s.hit) / 0.25) : 0);
const fuelle = (c, col) => { c.fillStyle = col; c.fill(); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };

// ---------- Ring: Kanten als [Halbachse quer, Halbachse hoch] ----------
const INNEN = [1.06, 0.31], MITTE = [1.16, 0.43], AUSSEN = [1.34, 0.61];
function imRing(c, r, s, fn) {
  const k = stoss(s), w = s.hit * 24;
  c.save(); c.rotate(KIPP + Math.sin(s.a) * 0.06 + k * 0.24 * Math.sin(w)); c.translate(0, r * (0.13 + k * 0.13 * Math.cos(w * 0.7))); fn(); c.restore();
}
function band(c, r, [ax, ay], [bx, by], vorn, col) {
  const p = vorn ? 0 : PI;
  c.beginPath(); c.ellipse(0, 0, bx * r, by * r, 0, p, p + PI); c.ellipse(0, 0, ax * r, ay * r, 0, p + PI, p, true); c.closePath(); fuelle(c, col);
}
function ringHaelfte(c, r, s, vorn) {
  band(c, r, INNEN, MITTE, vorn, vorn ? "#7a4ff0" : "#5a35c4"); band(c, r, MITTE, AUSSEN, vorn, vorn ? "#ffd02e" : "#eda41c");
  // Eisbrocken laufen mit und zeigen die Drehung
  for (let i = 0; i < 7; i++) {
    const w = (((s.a + i * TAU / 7) % TAU) + TAU) % TAU; if (w < PI !== vorn) continue;
    oval(c, Math.cos(w) * 1.24 * r, Math.sin(w) * 0.515 * r, r * (0.045 + 0.05 * Math.abs(Math.sin(w))), r * 0.05); fuelle(c, "#fff");
  }
  for (const [x, y] of [INNEN, AUSSEN]) { c.beginPath(); c.ellipse(0, 0, x * r, y * r, 0, vorn ? 0 : PI, vorn ? PI : TAU); stroke(c, r * (x > 1.2 ? 0.1 : 0.06)); }
}
// Kleiner Mond saust beim Treffer einmal um den Ring
function mond(c, r, s, vorn) {
  const k = stoss(s), w = s.hit / 0.5 * TAU + 0.4; if (k < 0.05 || Math.sin(w) >= 0 !== vorn) return;
  imRing(c, r, s, () => {
    const x = Math.cos(w) * 1.24 * r, y = Math.sin(w) * 0.54 * r, z = r * 0.16 * k;
    circ(c, x, y, z + r * 0.1); fuelle(c, "#fff"); circ(c, x, y, z + r * 0.045); fuelle(c, INK); circ(c, x, y, z); fuelle(c, "#8df0e4"); circ(c, x + z * 0.3, y + z * 0.25, z * 0.3); fuelle(c, "#3fc4c0");
  });
}

// ---------- Planet ----------
const BAENDER = [[-0.56, "#fff0cc"], [-0.3, "#ff8db4"], [0.2, "#fff0cc"], [0.4, "#ff6f9f"], [0.66, "#b88cff"]];
const FLECKEN = [[-0.8, 0.4, 0.13, "#ffd0de"], [-0.78, 2.9, 0.1, "#ffd0de"], [0.62, 0, 0.12, "#ffc2d8"], [0.66, 2.1, 0.14, "#ffc2d8"], [0.6, 4.2, 0.1, "#ffc2d8"]];
function planet(c, r, a) {
  c.save(); c.rotate(KIPP); c.fillStyle = "#ff7fab"; c.fillRect(-r, -r, 2 * r, 2 * r);
  for (const [y, col] of BAENDER) { const w = Math.sqrt(1 - y * y) * r * 1.03; c.beginPath(); c.ellipse(0, y * r, w, w * 0.24, 0, PI, 0, true); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); fuelle(c, col); }
  // Klare Ovale nur an den Polen, weit weg vom Gesicht
  for (const [y, l, z, col] of FLECKEN) { const q = Math.sqrt(1 - y * y), tief = Math.cos(l + a); if (tief < 0.1) continue; oval(c, Math.sin(l + a) * q * r, (y + tief * q * 0.24) * r, z * 1.5 * tief * r, z * 0.8 * r); fuelle(c, col); }
  c.restore();
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.2, 0, 0, r);
  g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(60,10,90,.26)"); circ(c, 0, 0, r); fuelle(c, g);
  oval(c, -r * 0.5, -r * 0.68, r * 0.19, r * 0.085, -0.65); fuelle(c, "#fff");
}
function gesicht(c, r, s) {
  const lacht = stoss(s) > 0.15, v = Math.hypot(s.vx, s.vy), [lx, ly] = v > 60 ? [s.vx / v, s.vy / v] : [Math.sin(s.t * 1.1) * 0.6, Math.sin(s.t * 0.7) * 0.3];
  c.save(); c.translate(lx * r * 0.04, ly * r * 0.03 - r * 0.32); c.lineCap = c.lineJoin = "round";
  for (const d of [-1, 1]) {
    oval(c, d * r * 0.56, r * 0.2, r * 0.12, r * 0.075); fuelle(c, "#ff4f86");
    const x = d * r * 0.3, z = r * 0.21;
    if (lacht) { c.beginPath(); c.moveTo(x - z * 0.8, z * 0.35); c.quadraticCurveTo(x, -z * 1.2, x + z * 0.8, z * 0.35); stroke(c, r * 0.095); continue; }
    circ(c, x, 0, z); fuelle(c, "#fff"); stroke(c, r * 0.06);
    const px = x + lx * z * 0.28, py = ly * z * 0.28; circ(c, px, py, z * 0.64); fuelle(c, INK); circ(c, px - z * 0.2, py - z * 0.25, z * 0.25); fuelle(c, "#fff");
  }
  c.beginPath();
  if (lacht) { c.moveTo(-r * 0.17, r * 0.14); c.quadraticCurveTo(0, r * 0.2, r * 0.17, r * 0.14); c.quadraticCurveTo(r * 0.14, r * 0.4, 0, r * 0.4); c.quadraticCurveTo(-r * 0.14, r * 0.4, -r * 0.17, r * 0.14); c.closePath(); fuelle(c, "#c2255c"); stroke(c, r * 0.06); }
  else { c.arc(0, r * 0.16, r * 0.11, 0.3, PI - 0.3); stroke(c, r * 0.065); }
  c.restore();
}
function stern(c, x, y, z, rot, zacken, tiefe, col, lw) {
  c.beginPath(); for (let i = 0; i < zacken * 2; i++) { const w = rot + i * PI / zacken, q = i % 2 ? z * tiefe : z; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); }
  c.closePath(); c.lineJoin = "round"; if (lw) stroke(c, lw); fuelle(c, col);
}

export const varianten = [{
  idee: "Träumer: lacht beim Treffer, Ring schwingt, Mond saust", shade: false,
  // Kugel und Ring als ein Umriss: ein weißer Rand, dunkle Lücke dazwischen
  path(c, r, s) { c.arc(0, 0, r * KUGEL, 0, TAU); c.closePath(); imRing(c, r, s, () => { c.moveTo(AUSSEN[0] * r, 0); c.ellipse(0, 0, AUSSEN[0] * r, AUSSEN[1] * r, 0, 0, TAU); }); },
  under(c, r, s) { mond(c, r, s, false); },
  draw(c, r, s) {
    const R = r * KUGEL;
    imRing(c, r, s, () => ringHaelfte(c, r, s, false));
    c.save(); circ(c, 0, 0, R); c.clip(); planet(c, R, s.a); gesicht(c, R, s);
    imRing(c, r, s, () => { c.translate(0, r * 0.09); band(c, r, INNEN, AUSSEN, true, "rgba(60,10,90,.3)"); }); c.restore();
    circ(c, 0, 0, R); stroke(c, r * 0.09);
    imRing(c, r, s, () => ringHaelfte(c, r, s, true));
  },
  over(c, r, s) { mond(c, r, s, true); },
  // Sternenstaub: Sternchen mit Kontur, dazwischen Funken
  trail(c, pts, r, t) {
    const A0 = c.globalAlpha;
    for (const p of pts) {
      const u = p.age / DAUER; if (u >= 1 || p.k <= 0.01) continue;
      const x = p.x + (hash(p.id) - 0.5) * r * 1.4, y = p.y + (hash(p.id * 3) - 0.5) * r * 1.3 + u * u * r * 0.7; c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 2.2);
      if (p.id % 3) stern(c, x, y, r * (0.14 + 0.07 * Math.sin(t * 9 + p.id)), 0, 4, 0.3, p.id % 2 ? "#fff" : "#fff0a8");
      else stern(c, x, y, r * (0.34 - 0.16 * u), hash(p.id * 7) * 6 + t * 3, 5, 0.52, ["#ffd02e", "#ff7fab", "#a98bff"][p.id / 3 % 3 | 0], r * 0.11);
    }
    c.globalAlpha = A0;
  },
}];
