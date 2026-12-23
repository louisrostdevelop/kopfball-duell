// Ball "Wollknäuel": dicke gewickelte Fäden, loser Faden springt beim Treffer auf
import { INK, TAU } from "/js/ui/render/paint.js";

const DAUER = 0.45;
const feder = (h, v = 26, d = 6) => (h >= 0 && h < 0.6 ? Math.exp(-h * d) * Math.sin(h * v) : 0);
const auf = h => (h >= 0 && h < 0.5 ? Math.sin(Math.min(1, h / 0.5) * Math.PI) ** 0.7 : 0);

/** Faden, der aus dem Knäuel kommt: rand = weisser Rand (hinter dem Ball), sonst offene Enden, die in die Wicklung übergehen.
 *  ende = [x, y] ist das freie, runde Ende */
function faden(c, pfad, w, f, rand, ende) {
  c.lineJoin = "round"; const zug = (b, col, kappe = "round") => { c.lineCap = kappe; c.beginPath(); pfad(); c.lineWidth = b; c.strokeStyle = col; c.stroke(); };
  if (rand) { zug(w * 2.7, "#fff"); return; }
  zug(w * 1.6, INK, "butt"); if (ende) { c.beginPath(); c.arc(ende[0], ende[1], w * 0.8, 0, TAU); c.fillStyle = INK; c.fill(); }
  zug(w, f.farbe); c.save(); c.translate(-w * 0.1, -w * 0.14); zug(w * 0.24, f.hell); c.restore();
}
/** loses Ende: Weg um den Ball mit Kringel am Schluss (alles in r) */
function ende(r, von, weit, k, z, t, kringel = 0.13) {
  const P = [], n = 26;
  for (let i = 0; i <= n; i++) { const u = i / n, w = von + u * weit, d = 0.7 + 0.45 * Math.sin(Math.min(1, u * 1.5) * 1.571) + (0.05 * Math.sin(u * 7 + t * 4) + 0.1 * z) * u; P.push([Math.cos(w) * d * r, Math.sin(w) * d * r]); }
  const [x, y] = P[n], [px, py] = P[n - 1], w0 = Math.atan2(y - py, x - px), q = kringel * r * (1 + 0.25 * k), mx = x + Math.cos(w0 + 1.571) * q, my = y + Math.sin(w0 + 1.571) * q;
  for (let i = 1; i <= 14; i++) { const w = w0 - 1.571 + i * 0.3, d = q * (1 - i * 0.028); P.push([mx + Math.cos(w) * d, my + Math.sin(w) * d]); }
  return P;
}
const zieh = (c, P) => P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
/** Bündel gebogener Fäden: rot = Richtung, phi von..bis = Lage auf der Kugel */
function buendel(c, r, rot, von, bis, n, f, extra) {
  c.save(); c.rotate(rot); const d = (bis - von) / n;
  const bogen = phi => { c.beginPath(); const x = Math.sin(phi); c.moveTo(0, -r * 1.02); c.bezierCurveTo(x * r * 1.32, -r * 0.62, x * r * 1.32, r * 0.62, 0, r * 1.02); };
  // Schatten unter dem Bündel
  c.beginPath(); const x0 = Math.sin(von) * 1.32 * r, x1 = Math.sin(bis) * 1.32 * r; c.moveTo(0, -r * 1.02); c.bezierCurveTo(x0, -r * 0.62, x0, r * 0.62, 0, r * 1.02); c.bezierCurveTo(x1, r * 0.62, x1, -r * 0.62, 0, -r * 1.02); c.closePath();
  c.fillStyle = f.tief; c.fill(); c.lineWidth = r * 0.1; c.strokeStyle = f.kontur; c.stroke();
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const phi = von + (i + 0.5) * d, w = r * 1.0 * (Math.sin(phi + d / 2) - Math.sin(phi - d / 2));
    bogen(phi); c.lineWidth = Math.max(w * 0.8, r * 0.03); c.strokeStyle = f.farbe; c.stroke();
    if (extra) extra(phi, w); else { bogen(phi - d * 0.14); c.lineWidth = w * 0.2; c.strokeStyle = f.hell; c.stroke(); }
  }
  c.restore();
}
/** Spur als verschobene Bahn: fn(id mit Bruchteil, u) -> [längs, quer] in r */
function bahn(c, pts, r, w, f, fn, unter = 4) {
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1]; if (p.age >= DAUER || p.k < 0.02) break;
    const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy); if (d < 0.01) continue;
    for (let j = 0; j < unter; j++) { const m = j / unter, u = (p.age + (q.age - p.age) * m) / DAUER; if (u >= 1) break; const [l, s] = fn(p.id - m, u); P.push([p.x - dx * m + (dx * l - dy * s) / d * r, p.y - dy * m + (dy * l + dx * s) / d * r, Math.min(1, (1 - u) * 1.9) * (0.35 + 0.65 * p.k)]); }
  }
  c.lineCap = c.lineJoin = "round";
  // in kurzen Stücken von hinten nach vorn, damit Schlaufen sauber übereinander liegen
  const stk = 6;
  for (let i = Math.floor((P.length - 2) / stk) * stk; i >= 0; i -= stk) for (const [b, col] of [[1.55, INK], [1, f.farbe], [0.28, f.hell]]) {
    const von = b > 1.2 ? i : Math.max(0, i - 1), bis = Math.min(P.length - 1, i + stk + (b > 1.2 ? 0 : 1)); if (bis <= von) continue;
    c.beginPath(); for (let k = von; k <= bis; k++) c.lineTo(P[k][0] - (b < 1 ? w * r * 0.12 : 0), P[k][1] - (b < 1 ? w * r * 0.16 : 0)); c.lineWidth = r * w * b * P[i][2]; c.strokeStyle = col; c.stroke();
  }
}
const glanz = (c, r, a) => { c.save(); c.translate(-r * 0.42, -r * 0.48); c.rotate(-0.75); c.beginPath(); c.ellipse(0, 0, r * 0.26, r * 0.12, 0, 0, TAU); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); c.restore(); };

// A: klassisches Knäuel, Bündel kreuzen sich, Schlaufen springen ab
const PINK = { farbe: "#ff4d9d", hell: "#ffb3d6", tief: "#b3176a", kontur: "#7a0f4c" };
const A = {
  idee: "Klassisch gewickelt, Schlaufen springen auf", shade: 0.5,
  lose(c, r, s, rand) {
    const k = auf(s.hit), P = ende(r, 0.1, 1.35 - 0.25 * k, k, feder(s.hit), s.t);
    c.save(); c.rotate(s.a);
    if (k > 0.02) for (const [w, b, l] of [[-0.8, 0.27, 1], [2.75, 0.25, 0.8], [4.15, 0.27, 0.9]]) {
      const h = r * (0.85 + 0.62 * k * l), e = r * 0.8;
      faden(c, () => { c.moveTo(Math.cos(w - b) * e, Math.sin(w - b) * e); c.bezierCurveTo(Math.cos(w - b * 1.9) * h, Math.sin(w - b * 1.9) * h, Math.cos(w + b * 1.9) * h, Math.sin(w + b * 1.9) * h, Math.cos(w + b) * e, Math.sin(w + b) * e); }, r * 0.12, PINK, rand);
    }
    faden(c, () => zieh(c, P), r * 0.12, PINK, rand, P[P.length - 1]);
    c.restore();
  },
  under(c, r, s) { A.lose(c, r, s, true); },
  over(c, r, s) { A.lose(c, r, s, false); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a);
    c.fillStyle = PINK.tief; c.fillRect(-r, -r, 2 * r, 2 * r);
    buendel(c, r, 0.2, -1.45, 1.45, 8, PINK);
    buendel(c, r, 1.45, 0.25, 1.4, 4, PINK);
    buendel(c, r, -0.7, 0.42, 1.4, 4, PINK);
    buendel(c, r, 0.85, -0.42, 0.42, 4, PINK);
    c.restore(); glanz(c, r, 0.5);
  },
  trail(c, pts, r) { bahn(c, pts, r, 0.27, PINK, (id, u) => [0, Math.sin(id * 0.62) * 0.62 * Math.min(1, u * 5)]); },
};

// B: superdicke, gedrehte Kordel, wulstiger Umriss
const MINT = { farbe: "#1fcdb4", hell: "#b9fff0", tief: "#0a7f7c", kontur: "#064a56" };
const WULST = 9, wulst = (w, r) => r * (0.985 + 0.075 * Math.abs(Math.sin(w * WULST / 2)) ** 0.8);
const B = {
  idee: "Wenige superdicke Kordeln, knubbeliger Rand", shade: 0.5,
  path(c, r, s) { for (let i = 0; i <= 90; i++) { const w = i / 90 * TAU, d = wulst(w, r); c.lineTo(Math.cos(w + s.a) * d, Math.sin(w + s.a) * d); } c.closePath(); },
  lose(c, r, s, rand) {
    const k = auf(s.hit), z = feder(s.hit, 30), w = 1.95 + 0.12 * z, e = r * (1.17 + 0.02 * Math.sin(s.t * 4)), ex = Math.cos(w) * e, ey = Math.sin(w) * e;
    c.save(); c.rotate(s.a - 0.7);
    // zwei Schlaufen aus einem Punkt, wie eine aufspringende Schleife
    if (k > 0.02) for (const sg of [-1, 1]) { const h = 0.35 + 0.65 * k; faden(c, () => { c.moveTo(r * 0.68, sg * r * 0.06); c.bezierCurveTo(r * (0.7 + 0.75 * h), sg * r * 0.0, r * (0.7 + 0.72 * h), sg * r * 0.95 * h, r * 0.7, sg * r * 0.2); }, r * 0.16, MINT, rand); }
    faden(c, () => { c.moveTo(Math.cos(0.95) * r * 0.7, Math.sin(0.95) * r * 0.7); c.quadraticCurveTo(Math.cos(1.3) * r * 1.4, Math.sin(1.3) * r * 1.4, ex, ey); }, r * 0.17, MINT, rand);
    // Bommel am Ende
    const bommel = (d, col) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const q = i / 48 * TAU, m = d * (1 + 0.1 * Math.abs(Math.sin(q * 4))); c.lineTo(ex + Math.cos(q) * m, ey + Math.sin(q) * m); } c.closePath(); c.fillStyle = col; c.fill(); };
    if (rand) bommel(r * 0.3, "#fff"); else { bommel(r * 0.215, INK); bommel(r * 0.165, "#ff7a59"); c.beginPath(); c.arc(ex - r * 0.04, ey - r * 0.05, r * 0.055, 0, TAU); c.fillStyle = "#ffd0c0"; c.fill(); }
    c.restore();
  },
  under(c, r, s) { B.lose(c, r, s, true); },
  over(c, r, s) { B.lose(c, r, s, false); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a); const R = r * 1.08;
    c.fillStyle = MINT.tief; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
    const dreh = (phi, w) => { // schräge Kerben der gedrehten Kordel, dazwischen Licht
      const x = Math.sin(phi) * 0.99 * R, ort = y => x * (1 - 0.95 * y * y), br = y => w * 0.42 * Math.sqrt(Math.max(0, 1 - y * y));
      c.beginPath(); for (let i = -4; i <= 4; i++) { const y = i * 0.21, b = br(y), px = ort(y); c.moveTo(px - b, y * R + b * 0.5); c.quadraticCurveTo(px - b * 0.1, y * R + b * 0.35, px + b, y * R - b * 0.5); } c.lineWidth = r * 0.05; c.strokeStyle = MINT.tief; c.stroke();
      c.beginPath(); for (let i = -4; i <= 3; i++) { const y = i * 0.21 + 0.1, b = br(y), px = ort(y); c.moveTo(px - b * 0.55, y * R + b * 0.18); c.lineTo(px + b * 0.1, y * R - b * 0.08); } c.lineWidth = r * 0.065; c.strokeStyle = "#8ff5e2"; c.stroke();
    };
    buendel(c, R, 0.5, -1.4, 1.4, 4, MINT, dreh);
    buendel(c, R, 1.9, 0.3, 1.4, 2, MINT, dreh);
    buendel(c, R, -0.35, -0.42, 0.42, 2, MINT, dreh);
    c.restore(); glanz(c, r, 0.5);
  },
  trail(c, pts, r) { bahn(c, pts, r, 0.3, MINT, (id, u) => { const m = Math.min(1, u * 4), w = id * 1.2; return [Math.cos(w) * 0.62 * m, Math.sin(w) * 0.62 * m]; }, 6); },
};

// C: Strickball mit Maschen und Musterreihen, der Faden ribbelt gekräuselt auf
const BLAU = { farbe: "#2f8dff", hell: "#a8d4ff", tief: "#1450b4", kontur: "#0d3478" };
const REIHE = ["#2f8dff", "#2f8dff", "#fff3d6", "#ff4b4b", "#fff3d6", "#2f8dff", "#2f8dff"];
const kraus = (x) => Math.asin(Math.sin(x)) / 1.571;
const C = {
  idee: "Gestrickt: Maschen, Musterreihe, Faden ribbelt auf", shade: 0.6,
  lose(c, r, s, rand) {
    const k = auf(s.hit), z = feder(s.hit), P = [], n = 60;
    for (let i = 0; i <= n; i++) { const u = i / n, w = -0.35 + u * (1.2 + 1.3 * k), d = r * (0.74 + 0.41 * Math.min(1, u * 2.6) + (0.075 + 0.04 * k) * kraus(u * (13 + 12 * k) + s.t * 3) + 0.06 * z); P.push([Math.cos(w) * d, Math.sin(w) * d]); }
    c.save(); c.rotate(s.a); faden(c, () => zieh(c, P), r * 0.115, BLAU, rand, P[n]); c.restore();
  },
  under(c, r, s) { C.lose(c, r, s, true); },
  over(c, r, s) { C.lose(c, r, s, false); },
  draw(c, r, s) {
    c.save(); c.rotate(s.a);
    c.fillStyle = "#0f3f94"; c.fillRect(-r, -r, 2 * r, 2 * r);
    const dv = 0.4, du = 0.36, k = s.hit < 0.5 ? Math.exp(-s.hit * 6) * Math.sin(s.hit * 22) : 0;
    for (let j = -3; j <= 3; j++) {
      const v = j * dv, y = Math.sin(v) * 1.02, cv = Math.cos(v), hoch = dv * Math.cos(v * 0.85);
      for (let i = -5; i <= 5; i++) {
        const u = i * du; if (Math.abs(u) > 1.5) continue;
        const x = Math.sin(u) * cv, b = du * Math.cos(u) * cv, muster = j === 0 && i % 2 === 0, col = muster ? "#fff3d6" : REIHE[j + 3];
        for (const sg of [-1, 1]) {
          c.save(); c.translate((x + sg * b * 0.24) * r, (y + (j === 0 ? 0.05 * k * (i % 2 ? 1 : -1) : 0)) * r); c.scale(Math.max(0.2, b / du), 1); c.rotate(sg * 0.42);
          c.beginPath(); c.ellipse(0, 0, r * 0.105, r * hoch * 0.64, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = r * 0.035; c.strokeStyle = col === "#fff3d6" ? "#c79a6a" : col === "#ff4b4b" ? "#a3142f" : BLAU.tief; c.stroke(); c.restore();
        }
      }
    }
    c.restore(); glanz(c, r, 0.55);
  },
  trail(c, pts, r) { bahn(c, pts, r, 0.26, BLAU, (id, u) => [0, (kraus(id * 1.0) * 0.5 + Math.sin(id * 0.23) * 0.4) * Math.min(1, u * 5)], 5); },
};
export const varianten = [A, B, C];
