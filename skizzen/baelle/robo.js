// Ball "Roboterkugel": sechs Panzerplatten drehen um ein Bildschirmauge mit Klapplidern und Metallohren
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, WEISS = "#f6fbff", TUERKIS = "#19cdc6", TIEF = "#0b8f9c", LEUCHT = "#8dfff0", NACHT = "#0d1f4a", STAHL = "#8ba3c2", GELB = "#ffd93b", KORALLE = "#ff6b57";
const PLATTEN = 6, TEIL = TAU / PLATTEN, SCHIRM = 0.68;
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= klemm(a, 0, 1); fn(); c.restore(); };
/** Treffer: ein weicher Bogen bis 0,5 s */
const puls = s => (s.hit >= 0 && s.hit < 0.5 ? Math.sin(Math.PI * Math.sqrt(s.hit / 0.5)) : 0);
/** Stern im Auge 0..1: schnell da, kurz stehen, weich weg */
const sternZeit = s => (s.hit >= 0 && s.hit < 0.5 ? klemm(s.hit / 0.05, 0, 1) * klemm((0.5 - s.hit) / 0.13, 0, 1) : 0);
/** Blick: in Flugrichtung, in Ruhe schaut er sich um */
function blick(s) {
  const v = Math.hypot(s.vx, s.vy), m = klemm((v - 40) / 300, 0, 1);
  return [Math.sin(s.t * 1.3) * 0.7 * (1 - m) + (v ? s.vx / v : 0) * m, Math.sin(s.t * 0.9 + 1) * 0.4 * (1 - m) + (v ? s.vy / v : 0) * m];
}
/** Blinzeln: alle 3,1 s, nur 0,13 s lang */
const zwinkern = t => { const b = (t + 1.1) % 3.1; return b < 0.13 ? Math.sin(b / 0.13 * Math.PI) : 0; };
const fuge = s => 0.07 + 0.1 * puls(s);

function platten(c, r, s) {
  const h = puls(s), w = TEIL / 2 - fuge(s);
  c.fillStyle = TIEF; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r); if (h > 0) mal(c, h, () => { c.fillStyle = GELB; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r); });
  c.save(); c.rotate(s.a); c.lineJoin = "round";
  for (let k = 0; k < PLATTEN; k++) {
    c.save(); c.rotate(k * TEIL); c.translate(r * 0.07 * h, 0); c.beginPath(); c.arc(0, 0, r * 1.1, -w, w); c.arc(0, 0, r * 0.6, w, -w, true); c.closePath(); stroke(c, r * 0.09); c.fillStyle = k % 2 ? TUERKIS : WEISS; c.fill();
    circ(c, r * 0.91, 0, r * 0.06); c.fillStyle = k % 2 ? NACHT : STAHL; c.fill(); c.restore();
  }
  c.restore(); const g = c.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.1, 0, 0, r * 1.08); g.addColorStop(0, "rgba(255,255,255,.4)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(10,40,110,.34)"); c.fillStyle = g; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r);
}
/** Leuchtende Iris mit Pixelraster; beim Treffer weicht die Pupille dem Stern, die Iris bleibt groß */
function auge(c, r, s) {
  const [bx, by] = blick(s), q = sternZeit(s), R = r * (0.52 - 0.04 * q), n = 1 - q;
  c.save(); c.translate(bx * r * 0.09 * n, by * r * 0.07 * n);
  const g = c.createRadialGradient(-R * 0.2, -R * 0.3, R * 0.1, 0, 0, R); g.addColorStop(0, "#eafffb"); g.addColorStop(0.55, LEUCHT); g.addColorStop(1, "#22cfca"); circ(c, 0, 0, R); c.fillStyle = g; c.fill();
  if (q > 0) mal(c, q * 0.7, () => { c.fillStyle = TIEF; c.fill(); });
  c.save(); c.clip(); c.beginPath(); for (let i = -3; i <= 3; i++) { const v = i * R * 0.29; c.moveTo(v, -R); c.lineTo(v, R); c.moveTo(-R, v); c.lineTo(R, v); } c.lineWidth = r * 0.03; c.strokeStyle = "rgba(8,110,135,.42)"; c.stroke(); c.restore();
  if (n > 0) { const P = R * 0.56 * n, x = bx * R * 0.3, y = by * R * 0.3; circ(c, x, y, P); c.fillStyle = INK; c.fill(); c.fillStyle = "#fff"; circ(c, x - P * 0.35, y - P * 0.38, P * 0.34); c.fill(); circ(c, x + P * 0.4, y + P * 0.36, P * 0.16); c.fill(); }
  c.restore(); if (q <= 0) return;
  c.save(); c.rotate(Math.sin(s.hit * 9) * 0.25); c.lineJoin = "round"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, d = r * q * (i % 2 ? 0.27 : 0.5); c.lineTo(Math.cos(a) * d, Math.sin(a) * d + r * 0.03); } c.closePath(); stroke(c, r * 0.18); c.lineWidth = r * 0.07; c.strokeStyle = c.fillStyle = GELB; c.stroke(); c.fill();
  c.beginPath(); c.arc(-r * 0.08 * q, -r * 0.08 * q, r * 0.07 * q, 0, TAU); c.fillStyle = "#fffbd8"; c.fill(); c.restore();
}
/** gewölbtes Stahllid mit Schatten auf dem Auge und heller Kante; d = -1 oben, 1 unten; y = Kantenmitte, b = Wölbung */
function lid(c, r, d, y, b, col) {
  const kante = v => { c.moveTo(-r, d * (y + b + v) * r); c.quadraticCurveTo(0, d * (y - b + v) * r, r, d * (y + b + v) * r); }, flaeche = v => { c.beginPath(); kante(v); c.lineTo(r, d * r * 1.5); c.lineTo(-r, d * r * 1.5); c.closePath(); };
  if (d < 0) { flaeche(-0.12); c.fillStyle = "rgba(6,20,60,.4)"; c.fill(); }
  flaeche(0); stroke(c, r * 0.15); c.fillStyle = col; c.fill(); c.beginPath(); kante(0.08); c.lineWidth = r * 0.06; c.strokeStyle = "#cfdeee"; c.stroke();
}
/** Metallklappen mit Scharnier und Lämpchen: rand hinter dem Ball, Klappe davor */
function ohren(c, r, s, rand) {
  const h = puls(s), wip = s.hit < 0.5 ? Math.sin(s.hit * 30) * 0.13 * Math.exp(-s.hit * 6) : Math.sin(s.t * 2.2) * 0.03, n = klemm(-s.vx / 3000, -0.12, 0.12);
  for (const d of [-1, 1]) {
    c.save(); c.rotate(d * (0.76 + wip) + n); c.scale(d, 1); c.lineJoin = "round"; c.beginPath(); [[-0.33, -0.9], [-0.3, -1.2], [-0.16, -1.32], [0.17, -1.32], [0.3, -1.18], [0.33, -0.9]].forEach(([x, y]) => c.lineTo(x * r, y * r)); c.closePath();
    if (rand) { c.lineWidth = r * 0.26; c.strokeStyle = "#fff"; c.stroke(); } else {
      stroke(c, r * 0.11); c.fillStyle = STAHL; c.fill(); c.beginPath(); c.roundRect(-r * 0.17, -r * 1.23, r * 0.34, r * 0.2, r * 0.06); stroke(c, r * 0.07); c.fillStyle = h > 0.05 ? GELB : KORALLE; c.fill(); circ(c, -d * r * 0.08, -r * 1.17, r * 0.035); c.fillStyle = "#fff"; c.fill();
      c.beginPath(); c.roundRect(-r * 0.27, -r * 0.94, r * 0.54, r * 0.12, r * 0.06); stroke(c, r * 0.1); c.fillStyle = "#c3d3e6"; c.fill();
    } c.restore();
  }
}
/** Lichtwürfel mit dunklem Rand, auf hellem wie dunklem Grund lesbar */
function wuerfel(c, x, y, z, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = "round"; c.beginPath(); c.rect(-z / 2, -z / 2, z, z); stroke(c, z * 0.36); c.fillStyle = col; c.fill(); c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(-z / 2, -z / 2, z * 0.42, z * 0.42); c.restore(); }
const FARBEN = [LEUCHT, TUERKIS, GELB, WEISS, KORALLE];

export const varianten = [{
  idee: "Bildschirmauge mit Klapplidern und Metallohren", shade: false,
  under(c, r, s) { ohren(c, r, s, true); },
  path(c, r, s) { const f = fuge(s), R = r * (1 + 0.08 * puls(s)); for (let k = 0; k < PLATTEN; k++) { const m = s.a + k * TEIL; c.arc(0, 0, R, m - TEIL / 2 + f, m + TEIL / 2 - f); c.arc(0, 0, r * 0.94, m + TEIL / 2 - f * 0.6, m + TEIL / 2 + f * 0.6); } c.closePath(); },
  draw(c, r, s) {
    const h = puls(s), R = r * SCHIRM, zu = zwinkern(s.t) * (1 - sternZeit(s)); platten(c, r, s);
    circ(c, 0, 0, R); stroke(c, r * 0.16); c.save(); c.clip(); c.fillStyle = NACHT; c.fillRect(-R, -R, 2 * R, 2 * R); auge(c, r, s);
    lid(c, r, 1, 0.54 + 0.12 * h - 0.5 * zu, 0.13, "#6d87ab"); lid(c, r, -1, 0.5 + 0.2 * h - 0.54 * zu, -0.13, STAHL);
    if (zu > 0.5) { c.beginPath(); c.moveTo(-r * 0.5, r * 0.13); c.quadraticCurveTo(0, -r * 0.09, r * 0.5, r * 0.13); c.lineCap = "round"; stroke(c, r * 0.19); }
    c.restore(); c.save(); c.translate(-r * 0.4, -r * 0.4); c.rotate(-0.78); c.beginPath(); c.ellipse(0, 0, r * 0.13, r * 0.05, 0, 0, TAU); c.fillStyle = "rgba(255,255,255,.9)"; c.fill(); c.restore();
  },
  over(c, r, s) {
    ohren(c, r, s, false); if (!(s.hit < 0.5)) return;
    const u = s.hit / 0.5, d = r * (1.08 + 0.24 * (1 - (1 - u) * (1 - u))); mal(c, (1 - u) * 1.8, () => { for (let i = 0; i < 5; i++) { const a = 0.1 + i * 0.735; wuerfel(c, Math.cos(a) * d, Math.sin(a) * d, r * (0.17 - 0.07 * u), a + u * 2, FARBEN[i]); } });
  },
  trail(c, pts, r) {
    pts.forEach(p => { const u = p.age / DAUER, i = p.id / 3; if (p.id % 3 === 0 && u < 1) mal(c, p.k * (1 - u) * 2.2, () => wuerfel(c, p.x, p.y + Math.sin(i * 2.4) * r * 0.62, r * (0.52 + 0.1 * Math.sin(i * 5)) * (1 - u * 0.7), Math.sin(i * 1.7) * 0.35 + u, FARBEN[i % 5])); });
  },
}];
