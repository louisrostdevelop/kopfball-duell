// Ball "Roboterkugel": weiß-türkise Platten drehen, das große Bildschirmauge bleibt aufrecht
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, WEISS = "#f6fbff", GRAU = "#b9e9ee", TUERKIS = "#19cdc6", TIEF = "#0b8f9c", LEUCHT = "#8dfff0", NACHT = "#0d1f4a", STERN = "#ffd93b";
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= Math.max(0, Math.min(1, a)); fn(); c.restore(); };
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
/** Treffer: ein weicher Bogen bis 0,5 s */
const puls = s => (s.hit >= 0 && s.hit < 0.5 ? Math.sin(Math.PI * Math.sqrt(s.hit / 0.5)) : 0);
/** Anteil des Treffer-Auges (Stern, Spirale) 0..1: schnell da, kurz stehen, weich weg */
const wandel = s => (s.hit >= 0 && s.hit < 0.5 ? klemm(s.hit / 0.05, 0, 1) * klemm((0.5 - s.hit) / 0.12, 0, 1) : 0);
/** Blick: in Flugrichtung, in Ruhe schaut er sich um */
function blick(s) {
  const v = Math.hypot(s.vx, s.vy), m = klemm((v - 40) / 300, 0, 1), rx = Math.sin(s.t * 1.3) * 0.7, ry = Math.sin(s.t * 0.9 + 1) * 0.4;
  return [rx * (1 - m) + (v ? s.vx / v : 0) * m, ry * (1 - m) + (v ? s.vy / v : 0) * m];
}
const zwinkern = t => { const b = (t + 1.1) % 3.1; return b < 0.2 ? Math.sin(b / 0.2 * Math.PI) : 0; };
function plastik(c, r, k = 1) {
  const g = c.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.1, 0, 0, r * 1.05);
  g.addColorStop(0, `rgba(255,255,255,${0.5 * k})`); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(10,40,110,${0.27 * k})`); c.fillStyle = g; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r);
}
const glanz = (c, r, x, y, w = 0.2) => { c.save(); c.translate(r * x, r * y); c.rotate(Math.atan2(y, x) + Math.PI / 2); c.beginPath(); c.ellipse(0, 0, r * w, r * w * 0.36, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.92)"; c.fill(); c.restore(); };
function stern(c, R, rot, inn = 0.52) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * TAU / 10, d = i % 2 ? R * inn : R; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); }
function spirale(c, R, rot, w, col) { c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, a = rot + u * TAU * 2.1, d = R * u; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.strokeStyle = col; c.stroke(); }
/** dunkler Bildschirm mit Rahmen */
function schirm(c, r, R, col = TUERKIS) {
  circ(c, 0, 0, R + r * 0.1); stroke(c, r * 0.1); c.fillStyle = col; c.fill(); circ(c, 0, 0, R); stroke(c, r * 0.06);
  const g = c.createRadialGradient(0, R * 0.2, 0, 0, 0, R); g.addColorStop(0, "#1d4a8c"); g.addColorStop(1, NACHT); c.fillStyle = g; c.fill();
}
const leuchten = (c, R, k, col = "60,240,225") => { const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(${col},${0.6 * k})`); g.addColorStop(1, `rgba(${col},0)`); circ(c, 0, 0, R); c.fillStyle = g; c.fill(); };
/** leuchtendes Auge mit Pupille */
function auge(c, R, bx, by) {
  const g = c.createRadialGradient(-R * 0.2, -R * 0.3, R * 0.1, 0, 0, R); g.addColorStop(0, "#eafffb"); g.addColorStop(0.55, LEUCHT); g.addColorStop(1, "#25d6cf"); circ(c, 0, 0, R); c.fillStyle = g; c.fill();
  const px = bx * R * 0.3, py = by * R * 0.3; circ(c, px, py, R * 0.55); c.fillStyle = INK; c.fill();
  circ(c, px - R * 0.19, py - R * 0.21, R * 0.19); c.fillStyle = "#fff"; c.fill(); circ(c, px + R * 0.22, py + R * 0.2, R * 0.09); c.fill();
}
const jeder = (pts, n, fn) => pts.forEach(p => { const u = p.age / DAUER; if (p.id % n === 0 && u < 1 && p.k > 0.02) fn(p, u); });
/** Lichtpixel mit dunklem Rand, auf hellem wie dunklem Grund lesbar */
function pixel(c, x, y, z, col) { const q = z * 0.24; c.fillStyle = "rgba(60,240,225,.25)"; c.fillRect(x - z, y - z, 2 * z, 2 * z); c.fillStyle = NACHT; c.fillRect(x - z / 2 - q, y - z / 2 - q, z + 2 * q, z + 2 * q); c.fillStyle = col; c.fillRect(x - z / 2, y - z / 2, z, z); c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(x - z / 2, y - z / 2, z * 0.4, z * 0.4); }
const FARBEN = [LEUCHT, "#ffffff", TUERKIS, LEUCHT, STERN];
function pixelflug(c, r, s, n, versatz = 0) {
  if (!(s.hit < 0.5)) return; const u = s.hit / 0.5, w = 1 - (1 - u) * (1 - u);
  mal(c, (1 - u) * 1.8, () => { for (let i = 0; i < n; i++) { const a = versatz + (i + 0.5) / n * TAU, d = r * (1.08 + 0.26 * w); pixel(c, Math.cos(a) * d, Math.sin(a) * d, r * (0.13 - 0.05 * u), FARBEN[i % 5]); } });
}

// A: drei Panzerplatten kreisen um das Auge und spreizen sich beim Treffer
const PL = TAU / 3, FUGE = 0.13;
const A = {
  idee: "Drei Platten kreisen ums Auge", shade: false,
  path(c, r, s) {
    const h = puls(s), R = r * (1 + 0.11 * h), f = FUGE + 0.1 * h;
    for (let k = 0; k < 3; k++) { const m = s.a + k * PL; c.arc(0, 0, R, m - PL / 2 + f, m + PL / 2 - f); c.arc(0, 0, r * 0.95, m + PL / 2 - f * 0.7, m + PL / 2 + f * 0.7); } c.closePath();
  },
  draw(c, r, s) {
    const h = puls(s), f = FUGE + 0.1 * h, au = r * 1.13, inn = r * 0.6; c.fillStyle = "#12b5c0"; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r);
    circ(c, 0, 0, r * 0.95); c.lineWidth = r * 0.16; c.strokeStyle = LEUCHT; c.stroke();
    c.save(); c.rotate(s.a); c.lineJoin = "round";
    for (let k = 0; k < 3; k++) {
      c.save(); c.rotate(k * PL); c.translate(r * 0.06 * h, 0);
      const form = (a, b, w) => { c.beginPath(); c.arc(0, 0, a, -w, w); c.arc(0, 0, b, w, -w, true); c.closePath(); }, w = PL / 2 - f;
      form(au, inn, w); stroke(c, r * 0.1); c.fillStyle = k ? WEISS : TUERKIS; c.fill();
      if (k) { form(r * 0.99, r * 0.83, w * 0.5); c.fillStyle = k === 1 ? TUERKIS : LEUCHT; c.fill(); } else { form(r * 0.99, r * 0.83, w * 0.5); c.fillStyle = WEISS; c.fill(); }
      for (const d of [-1, 1]) { const a = d * w * 0.76; circ(c, Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.05); c.fillStyle = k ? "#5b7796" : NACHT; c.fill(); }
      c.restore();
    } c.restore(); plastik(c, r);
    const R = r * 0.62, q = wandel(s), z = zwinkern(s.t) * (1 - q), [bx, by] = blick(s); schirm(c, r, R, WEISS);
    c.save(); circ(c, 0, 0, R); c.clip(); leuchten(c, R, 0.9 + 0.3 * h); c.translate(bx * r * 0.06, by * r * 0.05 - r * 0.07);
    const e = Math.pow(Math.max(0, 1 - 2 * q), 0.4), S = Math.pow(Math.max(0, 2 * q - 1), 0.4); if (e > 0) { c.save(); c.scale(e, e * (1 - 0.88 * z)); auge(c, r * 0.38, bx, by); c.restore(); }
    if (S > 0) { c.save(); c.translate(0, -r * 0.03); c.scale(S, S); stern(c, r * 0.4, Math.sin(s.hit * 9) * 0.3); c.lineJoin = "round"; c.lineWidth = r * 0.12; c.strokeStyle = STERN; c.stroke(); c.fillStyle = STERN; c.fill(); stern(c, r * 0.24, Math.sin(s.hit * 9) * 0.3); c.fillStyle = "#fffbd0"; c.fill(); c.restore(); }
    c.beginPath(); c.arc(0, r * (0.2 + 0.02 * h), r * 0.31, Math.PI * (0.31 - 0.08 * h), Math.PI * (0.69 + 0.08 * h)); c.lineWidth = r * 0.075; c.lineCap = "round"; c.strokeStyle = LEUCHT; c.stroke();
    c.restore(); glanz(c, r, -0.4, -0.36, 0.13); glanz(c, r, -0.58, -0.62, 0.2);
  },
  over(c, r, s) { pixelflug(c, r, s, 9, s.a); },
  trail(c, pts, r) {
    const g = r * 0.34;
    jeder(pts, 2, (p, u) => { for (let j = 0; j < 2; j++) { const x = Math.round((p.x + (hash(p.id * 3 + j) - 0.5) * r * 1.0) / g) * g, y = Math.round((p.y + (hash(p.id * 7 + j) - 0.5) * r * 1.6) / g) * g; mal(c, p.k * (1 - u) * 1.7, () => pixel(c, x, y, g * (0.85 - 0.5 * u) * (hash(p.id + j) > 0.5 ? 1 : 0.7), FARBEN[(p.id / 2 + j) % 5 | 0])); } });
  },
};

// B: Noppenreifen rollt um ein Gehäuse mit Pixelschirm, Antenne oben
const NOPPEN = 9, PX = 11;
const STERNBILD = ["00000100000", "00000100000", "00001110000", "00001110000", "11111111111", "01111111110", "00111111100", "00111111100", "01111111110", "01110001110", "11000000011"];
function antenne(c, r, s, rand) {
  const h = puls(s), n = klemm(-s.vx / 1500, -0.35, 0.35) + Math.sin(s.t * 3) * 0.05 + (s.hit < 0.5 ? Math.sin(s.hit * 26) * 0.3 * Math.exp(-s.hit * 6) : 0), x = n * r * 0.45, y = -r * 1.2;
  c.lineCap = "round"; const st = () => { c.beginPath(); c.moveTo(0, -r * 0.9); c.quadraticCurveTo(0, -r * 1.1, x, y); };
  if (rand) { st(); c.lineWidth = r * 0.34; c.strokeStyle = "#fff"; c.stroke(); circ(c, x, y, r * 0.22); c.fillStyle = "#fff"; c.fill(); st(); stroke(c, r * 0.17); c.lineWidth = r * 0.08; c.strokeStyle = GRAU; c.stroke(); }
  circ(c, x, y, r * 0.125); stroke(c, r * 0.08); c.fillStyle = h > 0.05 ? STERN : "#ff7a59"; c.fill(); circ(c, x - r * 0.04, y - r * 0.045, r * 0.04); c.fillStyle = "#fff"; c.fill();
}
const B = {
  idee: "Noppenreifen rollt um Pixelauge", shade: false,
  under(c, r, s) { antenne(c, r, s, true); },
  path(c, r, s) { for (let i = 0; i <= 144; i++) { const w = i / 144 * TAU, q = klemm(Math.cos(w * NOPPEN) * 2.4 + 0.5, 0, 1), d = r * (0.99 + 0.11 * q); c.lineTo(Math.cos(w + s.a) * d, Math.sin(w + s.a) * d); } c.closePath(); },
  draw(c, r, s) {
    c.fillStyle = TIEF; c.fillRect(-1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r); c.save(); c.rotate(s.a);
    for (let i = 0; i < NOPPEN; i++) { c.save(); c.rotate(i * TAU / NOPPEN); c.beginPath(); c.roundRect(r * 0.72, -r * 0.18, r * 0.45, r * 0.36, r * 0.07); stroke(c, r * 0.07); c.fillStyle = i % 3 ? TUERKIS : WEISS; c.fill(); c.restore(); } c.restore();
    circ(c, 0, 0, r * 0.8); stroke(c, r * 0.1); c.fillStyle = WEISS; c.fill(); plastik(c, r, 0.9);
    const R = r * 0.62, h = puls(s), q = wandel(s) > 0.45, z = zwinkern(s.t) > 0.5, [bx, by] = blick(s); circ(c, 0, 0, R); stroke(c, r * 0.1); c.fillStyle = NACHT; c.fill();
    c.save(); circ(c, 0, 0, R); c.clip(); leuchten(c, R, 0.45 + 0.3 * h, q ? "255,200,60" : undefined);
    const f = 2 * R / 13, X = Math.round(bx * 1.4), Y = Math.round(by * 1.2), ofs = (PX - 1) / 2;
    for (let j = -1; j < PX + 1; j++) for (let i = -1; i < PX + 1; i++) {
      const dx = i - ofs, dy = j - ofs; let col = "rgba(90,150,220,.22)";
      if (q) { if (STERNBILD[j]?.[i] === "1") col = Math.hypot(dx, dy - 0.5) < 2.2 ? "#fff6b0" : STERN; }
      else if (Math.hypot(dx, dy) < 5.1) { const e = Math.hypot(dx - X, dy - Y); if (z) { if (dy === 0 || dy === 1 && Math.abs(dx) === 4) col = LEUCHT; else col = "rgba(90,150,220,.22)"; } else col = ((dx - X === -1 || dx - X === 0) && dy - Y === -1) ? "#fff" : e < 2.6 ? INK : Math.hypot(dx, dy) > 4.2 ? TUERKIS : LEUCHT; }
      c.fillStyle = col; c.fillRect(dx * f - f * 0.43, dy * f - f * 0.43, f * 0.86, f * 0.86);
    } c.restore(); glanz(c, r, -0.4, -0.4, 0.15);
  },
  over(c, r, s) { antenne(c, r, s, false); pixelflug(c, r, s, 8); },
  trail(c, pts, r) {
    // Reifenspur aus Licht: zwei Pixelreihen, abwechselnd versetzt
    jeder(pts, 2, (p, u) => { const i = pts.indexOf(p), q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], w = Math.atan2(q.y - o.y, q.x - o.x), n = p.id / 2; c.save(); c.translate(p.x, p.y); c.rotate(w); c.globalAlpha *= klemm(p.k * (1 - u) * 1.8, 0, 1); for (const d of n % 2 ? [-0.62, 0.02] : [-0.02, 0.62]) pixel(c, 0, d * r, r * 0.27 * (1 - u * 0.5), FARBEN[((n + (d > 0.3 ? 2 : 0)) % 5 + 5) % 5]); c.restore(); });
  },
};

// C: Riesenauge mit Klappen als Lidern und zwei Ohrflossen, wird schwindelig
function ohren(c, r, s) {
  const h = puls(s), wip = s.hit < 0.5 ? Math.sin(s.hit * 30) * 0.16 * Math.exp(-s.hit * 6) : Math.sin(s.t * 2.2) * 0.04, n = klemm(-s.vx / 2500, -0.2, 0.2);
  for (const lage of [0, 1]) for (const d of [-1, 1]) {
    c.save(); c.rotate(d * (0.74 + 0.08 * h) + d * wip + n); c.lineJoin = "round"; c.beginPath(); c.moveTo(-r * 0.25, -r * 0.8); c.quadraticCurveTo(-r * 0.2, -r * 1.33, d * r * 0.06, -r * 1.33); c.quadraticCurveTo(r * 0.2, -r * 1.33, r * 0.25, -r * 0.8); c.closePath();
    if (!lage) { c.lineWidth = r * 0.27; c.strokeStyle = "#fff"; c.stroke(); } else { stroke(c, r * 0.1); c.fillStyle = TUERKIS; c.fill(); c.beginPath(); c.roundRect(-r * 0.07, -r * 1.2, r * 0.14, r * 0.3, r * 0.07); c.fillStyle = h > 0.05 ? STERN : LEUCHT; c.fill(); } c.restore();
  }
}
const C = {
  idee: "Riesenauge mit Klapplidern und Ohren", shade: false,
  under(c, r, s) { ohren(c, r, s); },
  draw(c, r, s) {
    c.fillStyle = WEISS; c.fillRect(-r, -r, 2 * r, 2 * r); c.save(); c.rotate(s.a);
    for (let i = 0; i < 5; i++) {
      c.save(); c.rotate(i * TAU / 5); c.beginPath(); c.moveTo(r * 0.5, 0); c.lineTo(r * 1.1, 0); stroke(c, r * 0.05); c.rotate(TAU / 10);
      if (i) { c.beginPath(); c.arc(0, 0, r * 1.1, -0.3, 0.3); c.arc(0, 0, r * 0.7, 0.2, -0.2, true); c.closePath(); c.lineJoin = "round"; stroke(c, r * 0.08); c.fillStyle = TUERKIS; c.fill(); } c.restore();
    } c.restore(); plastik(c, r);
    const R = r * 0.68, h = puls(s), q = wandel(s), [bx, by] = blick(s); circ(c, 0, 0, R + r * 0.03); stroke(c, r * 0.12); c.save(); circ(c, 0, 0, R); c.clip(); c.fillStyle = NACHT; c.fillRect(-R, -R, 2 * R, 2 * R); leuchten(c, R, 1);
    c.save(); c.translate(bx * r * 0.1, by * r * 0.08);
    const e = Math.pow(Math.max(0, 1 - 2 * q), 0.4), S = Math.pow(Math.max(0, 2 * q - 1), 0.4); if (e > 0) { c.save(); c.scale(e, e); auge(c, r * 0.53, bx, by); c.restore(); }
    if (S > 0) { c.save(); c.scale(S, S); circ(c, 0, 0, r * 0.55); c.fillStyle = LEUCHT; c.fill(); spirale(c, r * 0.46, -s.hit * 9, r * 0.11, "#0b4a78"); c.restore(); }
    c.restore();
    // Klappen: oben und unten, geben den Ausdruck
    const zu = zwinkern(s.t) * (1 - q), ob = -R + R * (0.24 + 0.82 * zu + 0.14 * q), un = R - R * (0.12 + 0.78 * zu + 0.26 * h);
    c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, -r); c.lineTo(r, ob + r * 0.1); c.quadraticCurveTo(0, ob - r * 0.12 * (1 - zu), -r, ob + r * 0.1); c.closePath(); stroke(c, r * 0.1); c.fillStyle = WEISS; c.fill();
    c.beginPath(); c.moveTo(-r, r); c.lineTo(r, r); c.lineTo(r, un + r * 0.14); c.quadraticCurveTo(0, un - r * 0.14, -r, un + r * 0.14); c.closePath(); stroke(c, r * 0.1); c.fillStyle = "#d8e6f3"; c.fill();
    c.restore(); glanz(c, r, -0.55, -0.62, 0.2);
  },
  over(c, r, s) { pixelflug(c, r, s, 7, 0.2); },
  trail(c, pts, r, t) {
    // Lichtbalken wie ein Klangbild aus Pixeln
    jeder(pts, 2, (p, u) => { const n = p.id / 2, H = 1 + Math.round((1 - u) * 2.4 * (0.6 + 0.4 * Math.sin(n * 1.7 + t * 5))), z = r * 0.27 * (1 - u * 0.4); mal(c, p.k * (1 - u) * 1.8, () => { for (let j = -(H - 1) / 2; j <= (H - 1) / 2; j++) pixel(c, p.x, p.y + j * z * 1.5, z, Math.abs(j) >= (H - 1) / 2 && H > 1 ? TUERKIS : Math.abs(j) < 0.6 ? "#fff" : LEUCHT); }); });
  },
};
export const varianten = [A, B, C];
