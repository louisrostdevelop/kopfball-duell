// Ball "Wollknäuel": dicke gezwirnte Kordeln, loses Ende mit Bommel; Treffer lässt Schlaufen aufspringen
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const DAUER = 0.45, PINK = "#ff4d9d", HELL = "#ffa9d0", TIEF = "#c41c74", KONTUR = "#5a0f45", GELB = "#ffd23f";
const NOPPEN = 11, STEP = TAU / NOPPEN;
const feder = h => (h >= 0 && h < 0.7 ? Math.exp(-h * 6) * Math.sin(h * 28) : 0);
const zug = (c, P, b, col) => { c.beginPath(); for (const [x, y] of P) c.lineTo(x, y); c.lineWidth = b; c.strokeStyle = col; c.stroke(); };
/** n + 1 Punkte auf einer Bézierkurve (alles in r) */
const kurve = (r, n, [ax, ay], [bx, by], [cx, cy], [dx, dy]) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [(a * ax + b * bx + d * cx + e * dx) * r, (a * ay + b * by + d * cy + e * dy) * r]; });

/** Zwirnung: schräge Striche quer zur Punktreihe, je einer dunkel und einer hell */
function zwirn(c, P, w, schritt = 1) {
  c.lineCap = "round";
  for (const [vor, b, l, col] of [[0, 0.12, 0.4, TIEF], [0.42, 0.17, 0.2, HELL]]) {
    c.beginPath();
    for (let i = 0; i < P.length - schritt; i += schritt) {
      const [x0, y0] = P[i], [x1, y1] = P[i + schritt], d = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / d, ty = (y1 - y0) / d, x = x0 + (x1 - x0) * vor, y = y0 + (y1 - y0) * vor, q = w * l, s = q * 0.75;
      c.moveTo(x - ty * -q - tx * s, y + tx * -q - ty * s); c.lineTo(x - ty * q + tx * s, y + tx * q + ty * s);
    }
    c.lineWidth = w * b; c.strokeStyle = col; c.stroke();
  }
}
function kordel(c, P, w, schritt) { c.lineCap = "butt"; c.lineJoin = "round"; zug(c, P, w * 1.28, KONTUR); zug(c, P, w, PINK); zwirn(c, P, w, schritt); }
/** Lage aus parallelen Kordeln, die von Rand zu Rand um die Kugel laufen; orte = Abstand von der Mitte */
function lage(c, r, rot, orte, w = 0.36) {
  c.save(); c.rotate(rot);
  const m = (orte[0] + orte[orte.length - 1]) / 2, bogen = o => kurve(r, 8, [o * 0.62, -1.15], [o * 1.13, -0.4], [o * 1.13, 0.4], [o * 0.62, 1.15]);
  c.lineCap = "butt"; zug(c, bogen(m), r * (orte.length * w + 0.22), "rgba(90,15,69,.45)");
  for (const o of orte) kordel(c, bogen(o), r * w);
  c.restore();
}
const LOSE = [[0, -0.2], [0.75, -0.62], [0.95, 0.1], [0.82, 0.62]]; // kommt unter dem obersten Band hervor
/** Schlaufen beim Treffer: [Winkel, Höhe, halbe Breite] */
const SCHLAUFEN = [[-1.75, 1.42, 0.42], [-0.45, 1.3, 0.28], [2.75, 1.36, 0.35]];
function schlaufen(c, r, s, rand) {
  const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return;
  const k = Math.min(1, u * 5 + 0.5, (1 - u) * 1.5 + 0.35), z = feder(s.hit);
  for (const [w, h, b] of SCHLAUFEN) {
    c.save(); c.rotate(w + z * 0.25); const o = 0.66 + (h - 0.66) * 1.32 * k, q = b * 1.75 * k;
    const P = kurve(r, 14, [0.66, -0.07], [o, -q], [o, q], [0.66, 0.07]);
    c.lineCap = "round"; if (rand) { zug(c, P, r * 0.4, "#fff"); c.fillStyle = "#fff"; c.fill(); } else { zug(c, P, r * 0.24, KONTUR); zug(c, P, r * 0.16, PINK); zwirn(c, P, r * 0.16); }
    c.restore();
  }
}
function bommel(c, r, s, rand) {
  c.save(); c.translate(r * 0.86, r * 0.69); c.rotate(feder(s.hit) * 0.6 + Math.sin(s.t * 3) * 0.08);
  const flausch = (d, col) => { c.beginPath(); for (let i = 0; i < 7; i++) { const w = i / 7 * TAU, x = Math.cos(w) * d * 0.62, y = Math.sin(w) * d * 0.62; c.moveTo(x + d * 0.45, y); c.arc(x, y, d * 0.45, 0, TAU); } c.fillStyle = col; c.fill(); };
  if (rand) { circ(c, 0, 0, r * 0.31); c.fillStyle = "#fff"; c.fill(); } else { flausch(r * 0.235, INK); circ(c, 0, 0, r * 0.12); c.fill(); flausch(r * 0.175, GELB); circ(c, 0, 0, r * 0.1); c.fill(); circ(c, -r * 0.05, -r * 0.06, r * 0.05); c.fillStyle = "#fff3b8"; c.fill(); }
  c.restore();
}

const Wolle = {
  idee: "Dicke gezwirnte Kordeln, Schlaufen springen auf", shade: 0.4,
  path(c, r, s) {
    const p = (w, d) => [Math.cos(w + s.a) * d * r, Math.sin(w + s.a) * d * r];
    c.moveTo(...p(0, 0.985)); for (let i = 0; i < NOPPEN; i++) c.quadraticCurveTo(...p((i + 0.5) * STEP, 1.17), ...p((i + 1) * STEP, 0.985)); c.closePath();
  },
  under(c, r, s) { c.save(); c.rotate(s.a); schlaufen(c, r, s, true); bommel(c, r, s, true); c.restore(); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a); c.fillStyle = TIEF; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
    lage(c, r, 0.35, [-0.95, 0.95, -0.6, 0.6, -0.22, 0.18]);
    c.fillStyle = "rgba(90,15,69,.22)"; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
    lage(c, r, 1.75, [0.02, 0.38, 0.74]);
    kordel(c, kurve(r, 8, ...LOSE), r * 0.2);
    lage(c, r, -0.55, [0.0, -0.36]);
    c.restore();
    c.beginPath(); Wolle.path(c, r, s); c.lineJoin = "round"; c.lineWidth = r * 0.09; c.strokeStyle = INK; c.stroke();
    // weiches Licht statt Glanzfleck
    c.beginPath(); c.ellipse(-r * 0.36, -r * 0.4, r * 0.42, r * 0.28, -0.75, 0, TAU); c.fillStyle = "rgba(255,225,240,.2)"; c.fill();
  },
  over(c, r, s) {
    c.save(); c.rotate(s.a); c.lineCap = "round";
    // Faserhärchen am Rand
    c.beginPath(); for (let i = 0; i < 8; i++) { const w = i * 0.79 + 0.25 * (i % 2), d = 1.09 + 0.025 * (i % 3), b = i % 2 ? 0.1 : -0.1; c.moveTo(Math.cos(w) * r, Math.sin(w) * r); c.quadraticCurveTo(Math.cos(w) * r * 1.08, Math.sin(w) * r * 1.08, Math.cos(w + b) * r * d, Math.sin(w + b) * r * d); } c.lineWidth = r * 0.035; c.strokeStyle = PINK; c.stroke();
    schlaufen(c, r, s, false); bommel(c, r, s, false); c.restore();
  },
  trail(c, pts, r) {
    // gekringelter Faden: Kreisbewegung um die Flugbahn, stückweise von hinten nach vorn
    const P = [], n = 7;
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) {
      const p = pts[i], q = pts[i + 1], m = j / n, u = (p.age + (q.age - p.age) * m) / DAUER; if (u >= 1) break;
      const w = (p.id - m) * 1.5, d = r * 0.66 * Math.min(1, u * 4) * (1 - u * 0.35); P.push([p.x + (q.x - p.x) * m + Math.cos(w) * d, p.y + (q.y - p.y) * m + Math.sin(w) * d, r * 0.32 * Math.min(1, (1 - u) * 1.8) * p.k]);
    }
    c.lineJoin = "round"; const stk = 9;
    for (let i = Math.floor((P.length - 2) / stk) * stk; i >= 0; i -= stk) {
      const S = P.slice(i, i + stk + 1), w = S[0][2]; if (S.length < 2 || w < r * 0.05) continue;
      c.lineCap = "round"; zug(c, S, w * 1.5, KONTUR); zug(c, P.slice(Math.max(0, i - 1), i + stk + 2), w, PINK); zwirn(c, S, w, 3);
    }
  },
};
export const varianten = [Wolle];
