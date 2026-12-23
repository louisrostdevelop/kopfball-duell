// Kokosnuss: Zottelkopf mit aufgeschlagener Kappe, Milch, Strohhalm und Schirmchen; beim Treffer schwappt eine Milchkrone heraus
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const DAUER = 0.45;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Treffer: schnell an, kurz halten, weich zurück
const stoss = s => (s.hit < 0.5 ? Math.min(1, 0.3 + s.hit / 0.08) * Math.min(1, (0.5 - s.hit) / 0.25) : 0);
const fuelle = (c, col) => { c.fillStyle = col; c.fill(); };
const linie = (c, lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
// Gesicht, Öffnung und Deko schaukeln leicht, nur die Schale rollt ganz herum
const schaukel = (c, s, fn) => { c.save(); c.rotate(Math.sin(s.a) * 0.1); fn(); c.restore(); };

// ---------- Schale ----------
// Ungleiche Faserbüschel rundum: [Winkel, Breite, Höhe]
const BUESCHEL = Array.from({ length: 19 }, (_, i) => [i * TAU / 19, TAU / 19, 1.06 + 0.07 * hash(i * 4.7)]);
function zotteln(c, r, a) {
  const P = (w, z) => [Math.cos(w + a) * z * r, Math.sin(w + a) * z * r]; c.moveTo(...P(0, 0.97));
  for (const [w, d, h] of BUESCHEL) { c.quadraticCurveTo(...P(w + d * 0.35, 1.04), ...P(w + d * 0.8, h)); c.quadraticCurveTo(...P(w + d * 0.8, 1), ...P(w + d, 0.97)); }
  c.closePath();
}
const FASERN = Array.from({ length: 30 }, (_, i) => { const w = i * 2.39996, d = Math.sqrt((i + 0.6) / 30) * 0.95; return [Math.cos(w) * d, Math.sin(w) * d, 0.12 + 0.09 * hash(i * 3.1), i % 3]; });
function fasern(c, r) {
  [["#5f2d10", 0.09], ["#d18f4a", 0.06], ["#f2c386", 0.055]].forEach(([col, lw], j) => {
    c.beginPath(); for (const [x, y, l, q] of FASERN) if (q === j) { c.moveTo((x - y * l) * r, (y + x * l) * r); c.quadraticCurveTo(x * 1.08 * r, y * 1.08 * r, (x + y * l) * r, (y - x * l) * r); }
    linie(c, r * lw, col);
  });
}
// Gezackte Bruchkante vorn, dahinter runde Öffnung im Fruchtfleisch
const BRUCH = [[-0.8, -0.32], [-0.6, -0.15], [-0.42, -0.33], [-0.2, -0.13], [0.02, -0.31], [0.24, -0.14], [0.45, -0.34], [0.62, -0.17], [0.8, -0.32]];
function oeffnung(c, r) { c.beginPath(); BRUCH.forEach(([x, y]) => c.lineTo(x * r, y * r)); c.arc(0, 0, r * 0.86, -0.38, Math.PI + 0.38, true); c.closePath(); }

// ---------- Deko (Umrisse im Uhrzeigersinn, damit sie mit der Nuss verschmelzen) ----------
const HALM = [[-0.24, -0.4], [-0.42, -1.02], [-0.78, -1.14]];
function halm(c, r, b) {
  const [[ax, ay], [kx, ky], [ex, ey]] = HALM;
  c.moveTo((ax + b) * r, ay * r); c.lineTo((ax - b) * r, ay * r); c.lineTo((kx - b * 0.9) * r, (ky + b) * r); c.lineTo((ex - b * 0.3) * r, (ey + b) * r); c.lineTo((ex + b * 0.3) * r, (ey - b) * r); c.lineTo((kx + b * 0.8) * r, (ky - b) * r); c.closePath();
}
function schirmDach(c, w, h, y) {
  c.moveTo(-w, y); c.quadraticCurveTo(-w * 0.6, y - h * 0.85, 0, y - h); c.quadraticCurveTo(w * 0.6, y - h * 0.85, w, y);
  for (let i = 0; i < 4; i++) { const x = w - i * w / 2; c.quadraticCurveTo(x - w / 4, y - h * 0.3, x - w / 2, y); } c.closePath();
}
// Schirmchen steckt schräg in der Milch und hüpft beim Treffer hoch
const beimSchirm = (c, r, s, fn) => { const k = stoss(s); c.save(); c.translate(r * 0.3, -r * (0.36 + 0.08 * k)); c.rotate(0.44 + Math.sin(s.t * 3) * 0.03 + 0.1 * k); fn(r * 0.56, r * 0.4, -r * 0.5); c.restore(); };
function deko(c, r, s) {
  c.lineJoin = "round"; c.lineCap = "round";
  c.beginPath(); halm(c, r, 0.085); fuelle(c, "#fff"); c.save(); c.clip(); c.beginPath(); const [a, b, e] = HALM;
  for (const [p, q, n] of [[a, b, 4], [b, e, 3]]) for (let i = 0; i < n; i++) { const x = p[0] + (q[0] - p[0]) * (i + 0.5) / n, y = p[1] + (q[1] - p[1]) * (i + 0.5) / n; c.moveTo((x - 0.12) * r, (y + 0.07) * r); c.lineTo((x + 0.12) * r, (y - 0.07) * r); }
  linie(c, r * 0.08, "#ff3f7f"); c.restore(); c.beginPath(); halm(c, r, 0.085); stroke(c, r * 0.065);
  beimSchirm(c, r, s, (w, h, y) => {
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y - h * 0.5); stroke(c, r * 0.14); linie(c, r * 0.06, "#ffdf9a");
    c.beginPath(); schirmDach(c, w, h, y); fuelle(c, "#ff3f7f"); c.save(); c.clip();
    for (const [d, col] of [[-1, "#ffd02e"], [1, "#22cfc0"]]) { c.beginPath(); c.moveTo(0, y - h * 1.1); c.lineTo(d * w * 0.5, y + h * 0.2); c.lineTo(d * w * 1.3, y + h * 0.2); c.closePath(); fuelle(c, col); }
    c.restore(); c.beginPath(); schirmDach(c, w, h, y); stroke(c, r * 0.085);
  });
}

// ---------- Milch und Gesicht ----------
function milch(c, r, s) {
  const k = stoss(s), neigung = Math.max(-0.2, Math.min(0.2, -s.vx / 2500)) + Math.sin(s.t * 3) * 0.04 + k * 0.2 * Math.sin(s.hit * 26);
  c.save(); oeffnung(c, r); fuelle(c, "#f3d5a8"); c.clip(); c.rotate(neigung); c.beginPath(); c.moveTo(-r, -r * 0.45);
  for (let i = 0; i < 4; i++) c.quadraticCurveTo(r * (-0.75 + i * 0.5), -r * (0.45 + (i % 2 ? -1 : 1) * (0.06 + 0.05 * Math.sin(s.t * 4))), r * (-0.5 + i * 0.5), -r * 0.45);
  c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); fuelle(c, "#fff"); linie(c, r * 0.05, "#dcbb8c");
  c.rotate(-neigung); oeffnung(c, r); linie(c, r * 0.24, "#fff"); c.restore(); // weißes Fruchtfleisch als Bruchkante
}
function gesicht(c, r, s) {
  const k = stoss(s), v = Math.hypot(s.vx, s.vy) || 1, m = Math.min(1, v / 300) * 0.03 * r; c.save(); c.translate(s.vx / v * m, s.vy / v * m);
  for (const [x, y, a, b] of [[-0.32, 0.18, 0.17 + 0.04 * k, 0.2 + 0.05 * k], [0.32, 0.18, 0.17 + 0.04 * k, 0.2 + 0.05 * k], [0, 0.56, 0.12 + 0.03 * k, 0.12 + 0.09 * k]]) {
    oval(c, x * r, y * r, (a + 0.05) * r, (b + 0.05) * r); fuelle(c, "#eab573"); oval(c, x * r, y * r, a * r, b * r); fuelle(c, "#2a120c");
    if (x) { circ(c, (x - a * 0.3) * r, (y - b * 0.36) * r, a * 0.36 * r); fuelle(c, "#fff"); circ(c, (x + a * 0.35) * r, (y + b * 0.4) * r, a * 0.17 * r); c.fill(); }
  }
  c.restore();
}
// Schwappkrone mit drei Zungen, darüber einzelne Tropfen
function krone(c, r, s) {
  const k = stoss(s); if (k < 0.05) return; const u = s.hit / 0.5, h = r * 0.62 * k; c.lineJoin = "round";
  c.beginPath(); c.moveTo(-r * 0.62, -r * 0.4);
  for (const [x, z] of [[-0.62, 0.7], [-0.05, 1], [0.56, 0.75]]) { const X = x * r, Y = -r * 0.42 - h * z, d = r * 0.09; c.quadraticCurveTo(X - d, Y + h * 0.5, X - d, Y); c.arc(X, Y, d, Math.PI, 0); c.quadraticCurveTo(X + d, Y + h * 0.55, X + r * 0.29, -r * 0.5 - h * 0.12); }
  c.quadraticCurveTo(r * 0.7, -r * 0.4, r * 0.55, -r * 0.33); c.quadraticCurveTo(0, -r * 0.2, -r * 0.62, -r * 0.4); c.closePath(); stroke(c, r * 0.12); fuelle(c, "#fff");
  for (const [w, z] of [[-2.5, 0.11], [-1.95, 0.14], [-1.3, 0.12], [-0.62, 0.13]]) { const d = r * (1.08 + 0.34 * Math.sqrt(u)), x = Math.cos(w) * d, y = Math.sin(w) * d + u * u * r * 0.2, q = z * r * Math.min(1, k * 1.5); circ(c, x, y, q); stroke(c, q); fuelle(c, "#fff"); c.beginPath(); c.arc(x, y, q * 0.55, 0.2, 1.4); linie(c, q * 0.3, "#a9d4ee"); }
}
function bluete(c, z, lw) {
  for (const [q, col] of [[lw, INK], [0, "#fff"]]) for (let i = 0; i < 5; i++) { circ(c, Math.cos(i * TAU / 5) * z, Math.sin(i * TAU / 5) * z, z * 0.68 + q); fuelle(c, col); }
  circ(c, 0, 0, z * 0.6); fuelle(c, "#ffb52e");
}

export const varianten = [{
  idee: "Zottelkopf als Kokosdrink: Milchkrone schwappt heraus", shade: false,
  path(c, r, s) { zotteln(c, r, s.a); schaukel(c, s, () => { halm(c, r, 0.1); beimSchirm(c, r, s, (w, h, y) => schirmDach(c, w, h, y)); }); },
  draw(c, r, s) {
    c.lineCap = c.lineJoin = "round"; c.beginPath(); zotteln(c, r, s.a); fuelle(c, "#a9632b");
    c.save(); c.rotate(s.a); fasern(c, r); c.restore();
    const g = c.createRadialGradient(-r * 0.35, -r * 0.3, r * 0.2, 0, 0, r * 1.1); g.addColorStop(0, "rgba(255,220,150,.28)"); g.addColorStop(0.5, "rgba(255,220,150,0)"); g.addColorStop(1, "rgba(40,10,10,.42)"); circ(c, 0, 0, r * 1.1); fuelle(c, g);
    c.beginPath(); zotteln(c, r, s.a); stroke(c, r * 0.09);
    schaukel(c, s, () => {
      milch(c, r, s); oeffnung(c, r); linie(c, r * 0.06, "#5a2a10");
      oval(c, -r * 0.75, r * 0.02, r * 0.06, r * 0.13, 0.25); fuelle(c, "#ffe9c8"); gesicht(c, r, s); deko(c, r, s);
    });
  },
  over(c, r, s) { schaukel(c, s, () => krone(c, r, s)); },
  // Weiße Blüten, dazwischen kurze Fasern
  trail(c, pts, r, t) {
    const A0 = c.globalAlpha; c.lineCap = "round";
    for (const p of pts) {
      const u = p.age / DAUER; if (u >= 1 || p.k <= 0.01 || (p.id % 4 && p.id % 2 === 0)) continue;
      c.globalAlpha = A0 * p.k * Math.min(1, (1 - u) * 2.5); c.save(); c.translate(p.x + (hash(p.id) - 0.5) * r * 1.3, p.y + ((hash(p.id * 3) - 0.5) * 1.2 + u * u * 0.7) * r); c.rotate(p.id + t * 3);
      if (p.id % 4 === 0) bluete(c, r * (0.2 - 0.06 * u), r * 0.06);
      else { c.beginPath(); c.moveTo(-r * 0.2, 0); c.quadraticCurveTo(0, -r * 0.16, r * 0.2, 0); stroke(c, r * 0.14); linie(c, r * 0.075, "#e0a35c"); }
      c.restore();
    }
    c.globalAlpha = A0;
  },
}];
