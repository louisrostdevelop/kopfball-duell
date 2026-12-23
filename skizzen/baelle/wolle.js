// Ball "Wollknäuel": das Knäuel rollt, das Kätzchen darin bleibt aufrecht; der Faden am Rand läuft ins lose Ende und in die Spur
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, PINK = "#ff4d9d", HELL = "#ff9ccb", TIEF = "#d42a84", KONTUR = "#5a0f45", FELL = "#fff0d6", FLECK = "#ff9a2e";
const NOPPEN = 13, STEP = TAU / NOPPEN, FADEN = 0.13, KOPF = 0.87;
const feder = h => (h >= 0 && h < 0.7 ? Math.exp(-h * 6) * Math.sin(h * 28) : 0);
const zug = (c, b, col) => { c.lineWidth = b; c.strokeStyle = col; c.stroke(); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
/** Kätzchen kippt nur leicht mit und hüpft beim Treffer */
const lage = s => ({ w: 0.13 * Math.sin(s.a), y: -0.17 - Math.abs(feder(s.hit)) * 0.06 });

/** Fadenbündel: gewölbte Fäden von Rand zu Rand, jeder mit Kontur und Glanz; orte = Abstand von der Mitte (in r) */
function buendel(c, r, rot, orte, w, col, glanz) {
  c.save(); c.rotate(rot); c.lineCap = "butt";
  for (const o of orte) {
    const bogen = d => { c.beginPath(); c.moveTo(-1.15 * r, (o * 0.6 + d) * r); c.bezierCurveTo(-0.4 * r, (o * 1.14 + d) * r, 0.4 * r, (o * 1.14 + d) * r, 1.15 * r, (o * 0.6 + d) * r); };
    bogen(0); zug(c, r * (w + 0.07), KONTUR); zug(c, r * w, col); bogen(-w * 0.2); zug(c, r * w * 0.24, glanz);
  }
  c.restore();
}
function knaeuel(c, r, a) {
  c.save(); c.rotate(a); c.fillStyle = KONTUR; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r); circ(c, 0, 0, r * 0.96); c.clip();
  buendel(c, r, 1.45, [-0.92, -0.69, -0.46, -0.23, 0, 0.23, 0.46, 0.69, 0.92], 0.19, TIEF, "#f0559f");
  buendel(c, r, -0.55, [-0.72, -0.5, 0.5, 0.72], 0.18, HELL, "#ffd3e8");
  buendel(c, r, 0.5, [-0.8, -0.58, 0.36, 0.58, 0.8], 0.18, PINK, "#ff94c5");
  c.restore();
}
/** Rand der Mulde, in der das Kätzchen sitzt */
const mulde = (c, r) => { c.moveTo(-0.95 * r, -0.08 * r); c.bezierCurveTo(-0.62 * r, 0.4 * r, 0.5 * r, 0.52 * r, 0.95 * r, 0.14 * r); };
/** Randfaden, der rechts vom Knäuel abspringt und lose auspendelt; im Flug übernimmt die Spur sein Ende */
function faden(c, r, s, rand) {
  const m = Math.min(1, Math.max(0, 1.6 - Math.hypot(s.vx, s.vy) / 250)), q = Math.sin(s.t * 3) * 0.03 + feder(s.hit) * 0.1;
  c.lineCap = c.lineJoin = "round"; c.beginPath(); if (rand) c.moveTo(0.95 * r, 0.14 * r); else mulde(c, r);
  if (m) { const p = (x, y) => [(0.95 + (x - 0.95) * m) * r, (0.14 + (y - 0.14) * m) * r]; c.bezierCurveTo(...p(1.2, -0.06), ...p(1.42, 0.24), ...p(1.17 + q, 0.44)); c.bezierCurveTo(...p(0.98 + q, 0.6), ...p(1.0 + q, 0.76), ...p(1.16 + q * 2, 0.7)); }
  schnur(c, r, FADEN, rand);
}
function schnur(c, r, b, rand) { if (rand) return zug(c, r * (b + 0.32), "#fff"); zug(c, r * (b + 0.1), KONTUR); zug(c, r * b, PINK); zug(c, r * b * 0.3, "#ffb5d8"); }
/** Treffer: eine lockere Schlaufe springt schief auf */
function schlaufe(c, r, s, rand) {
  const u = s.hit / 0.5; if (!(u >= 0 && u < 1)) return;
  const k = Math.min(1, u * 6 + 0.4, (1 - u) * 2.2) * (1 + feder(s.hit) * 0.15); c.lineCap = "round";
  const p = (w, e) => [Math.cos(w) * e * r, Math.sin(w) * e * r];
  c.beginPath(); c.moveTo(...p(2.1, 0.9)); c.bezierCurveTo(...p(2.3, 0.9 + 0.35 * k), ...p(3.15, 0.9 + 0.72 * k), ...p(2.95, 0.9)); if (rand) fuell(c, "#fff"); schnur(c, r, 0.08, rand);
}
/** Ohr in Kopfkoordinaten; p bildet die Punkte ab, z verkleinert zum Innenohr */
function ohr(c, p, sg, z = 1) {
  const P = [[0.7, -0.3], [0.78, -0.8], [0.67, -1.08], [0.6, -1.18], [0.5, -1.09], [0.28, -0.94], [0.14, -0.7]].map(([x, y]) => p(sg * (0.45 + (x - 0.45) * z), -0.72 + (y + 0.72) * z));
  if (sg > 0) P.reverse(); // gleicher Umlaufsinn wie das Knäuel, sonst Loch in der Fläche
  c.moveTo(...P[0]); for (let i = 1; i < 6; i += 2) c.quadraticCurveTo(...P[i], ...P[i + 1]); c.closePath();
}
function katze(c, r, s) {
  const p = (x, y) => [x * r, y * r], froh = s.hit < 0.35, lw = r * 0.12; c.lineJoin = c.lineCap = "round";
  for (const sg of [-1, 1]) { c.beginPath(); ohr(c, p, sg); fuell(c, sg > 0 ? FLECK : FELL); stroke(c, lw); c.beginPath(); ohr(c, p, sg, 0.5); fuell(c, HELL); }
  c.beginPath(); c.ellipse(0, -r * 0.17, r * 0.76, r * 0.62, 0, 0, TAU); stroke(c, lw); fuell(c, FELL);
  c.save(); c.clip(); c.beginPath(); c.ellipse(r * 0.5, -r * 0.42, r * 0.44, r * 0.46, 0.3, 0, TAU); fuell(c, FLECK); c.restore();
  for (const sg of [-1, 1]) {
    const x = sg * r * 0.35, y = -r * 0.2;
    c.beginPath(); c.ellipse(sg * r * 0.55, r * 0.1, r * 0.11, r * 0.07, 0, 0, TAU); fuell(c, "#ff9fb8");
    if (froh || s.t % 3.1 > 2.95) { c.beginPath(); c.moveTo(x - r * 0.17, y + r * 0.08); c.quadraticCurveTo(x, y - r * 0.24, x + r * 0.17, y + r * 0.08); stroke(c, r * 0.1); continue; }
    c.beginPath(); c.ellipse(x, y, r * 0.2, r * 0.24, 0, 0, TAU); fuell(c, "#fff"); stroke(c, r * 0.06);
    c.beginPath(); c.ellipse(x - sg * r * 0.03, y + r * 0.02, r * 0.135, r * 0.175, 0, 0, TAU); fuell(c, INK); circ(c, x - r * 0.07, y - r * 0.07, r * 0.065); fuell(c, "#fff");
  }
  c.beginPath(); c.moveTo(-r * 0.15, r * 0.17); c.quadraticCurveTo(-r * 0.07, r * 0.27, 0, r * 0.17); c.quadraticCurveTo(r * 0.07, r * 0.27, r * 0.15, r * 0.17);
  if (froh) { c.quadraticCurveTo(0, r * 0.55, -r * 0.15, r * 0.17); fuell(c, "#e8304f"); } stroke(c, r * 0.06);
  c.beginPath(); c.moveTo(-r * 0.09, r * 0.05); c.quadraticCurveTo(0, 0, r * 0.09, r * 0.05); c.quadraticCurveTo(r * 0.04, r * 0.15, 0, r * 0.15); c.quadraticCurveTo(-r * 0.04, r * 0.15, -r * 0.09, r * 0.05); fuell(c, "#ff4d7d"); stroke(c, r * 0.045);
}

/** Gewellter Umriss des Knäuels, dreht mit */
function umriss(c, r, a) {
  const n = (w, d) => [Math.cos(w + a) * d * r, Math.sin(w + a) * d * r];
  c.moveTo(...n(0, 0.985)); for (let i = 0; i < NOPPEN; i++) c.quadraticCurveTo(...n((i + 0.5) * STEP, 1.08), ...n((i + 1) * STEP, 0.985)); c.closePath();
}

const Wolle = {
  idee: "Kätzchen schaut aus dem Wollknäuel", shade: false,
  path(c, r, s) {
    const { w, y } = lage(s), co = Math.cos(w) * r, si = Math.sin(w) * r, p = (x, v) => [x * KOPF * co - (v * KOPF + y) * si, x * KOPF * si + (v * KOPF + y) * co];
    umriss(c, r, s.a); ohr(c, p, 1); ohr(c, p, -1);
  },
  under(c, r, s) { schlaufe(c, r, s, true); faden(c, r, s, true); },
  draw(c, r, s) {
    const { w, y } = lage(s), wolle = () => { knaeuel(c, r, s.a); c.beginPath(); umriss(c, r, s.a); stroke(c, r * 0.13); };
    c.lineJoin = "round"; wolle();
    c.save(); c.rotate(w); c.translate(0, y * r); katze(c, r * KOPF, s); c.restore();
    c.save(); c.beginPath(); mulde(c, r); c.lineTo(r * 1.2, r * 1.2); c.lineTo(-r * 1.2, r * 1.2); c.closePath(); c.clip(); wolle(); c.restore();
  },
  over(c, r, s) {
    c.save(); circ(c, 0, 0, r * 1.5); c.arc(0, 0, r * 0.98, 0, TAU, true); c.clip(); schlaufe(c, r, s, false); c.restore(); // Füsse verschwinden hinter dem Rand
    faden(c, r, s, false);
    for (const sg of [-1, 1]) { // Pfoten halten sich am Randfaden fest
      const x = r * (sg * 0.42 + 0.01), y = r * (0.3 + sg * 0.035); c.beginPath(); c.ellipse(x, y, r * 0.17, r * 0.14, 0, 0, TAU); stroke(c, r * 0.12); fuell(c, sg > 0 ? FLECK : FELL);
      c.beginPath(); for (const d of [-0.055, 0.055]) { c.moveTo(x + r * d, y + r * 0.03); c.lineTo(x + r * d, y + r * 0.11); } stroke(c, r * 0.045);
    }
  },
  trail(c, pts, r) {
    // derselbe Faden: läuft glatt aus dem Knäuel und kringelt sich erst dahinter
    const P = [], n = 7;
    for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) {
      const p = pts[i], q = pts[i + 1], m = j / n, u = (p.age + (q.age - p.age) * m) / DAUER; if (u >= 1) break;
      const w = (p.id - m) * 1.3, d = r * 0.6 * Math.min(1, Math.max(0, u * 3.4 - 0.35)) * (1 - u * 0.3); P.push([p.x + (q.x - p.x) * m + Math.cos(w) * d, p.y + (q.y - p.y) * m + Math.sin(w) * d, Math.min(1, (1 - u) * 3) * p.k]);
    }
    c.lineJoin = c.lineCap = "round"; const stk = 9;
    for (let i = Math.floor((P.length - 2) / stk) * stk; i >= 0; i -= stk) {
      const S = P.slice(i, i + stk + 1), b = r * 0.2 * S[0][2], bahn = L => { c.beginPath(); for (const [x, y] of L) c.lineTo(x, y); }; if (b < r * 0.03) continue;
      bahn(S); zug(c, b + r * 0.12, KONTUR); bahn(P.slice(Math.max(0, i - 2), i + stk + 2)); zug(c, b, PINK); zug(c, b * 0.3, "#ffb5d8");
    }
  },
};
export const varianten = [Wolle];
