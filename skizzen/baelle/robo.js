// Ball "Roboterkugel": aufrechtes Robotergesicht (Bildschirmauge, Leuchtmund, Schraubohren, Antenne) in einem drehenden Plattenring
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const DAUER = 0.45, WEISS = "#f6fbff", TUERKIS = "#19cdc6", TIEF = "#0b8f9c", LEUCHT = "#8dfff0", NACHT = "#0d1f4a", STAHL = "#c3d3e6", GELB = "#ffd93b", KORALLE = "#ff6046";
const PLATTEN = 6, TEIL = TAU / PLATTEN, AUGE = 0.42, AY = -0.19;
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const mal = (c, a, fn) => { c.save(); c.globalAlpha *= klemm(a, 0, 1); fn(); c.restore(); };
/** Treffer: ein weicher Bogen bis 0,5 s */
const puls = s => (s.hit >= 0 && s.hit < 0.5 ? Math.sin(Math.PI * Math.sqrt(s.hit / 0.5)) : 0);
/** Sternauge 0..1: bis 0,5 schrumpft die Pupille zur Mitte, dann springt der Stern genau über ihr auf */
const sternZeit = s => (s.hit >= 0 && s.hit < 0.5 ? klemm(s.hit / 0.07, 0, 1) * klemm((0.5 - s.hit) / 0.14, 0, 1) : 0);
/** Blick: in Flugrichtung, in Ruhe springt er weit von Seite zu Seite und verweilt dort */
function blick(s) {
  const v = Math.hypot(s.vx, s.vy), m = klemm((v - 40) / 300, 0, 1), x = klemm(Math.sin(s.t * 2) * 2.2, -1, 1), y = klemm(Math.sin(s.t * 1.3 + 1) * 1.6, -1, 1) * 0.45;
  return [x * 0.9 * (1 - m) + (v ? s.vx / v : 0) * m, y * (1 - m) + (v ? s.vy / v : 0) * m];
}
/** Blinzeln: alle 3,1 s, nur 0,16 s lang */
const zwinkern = t => { const b = (t + 1.13) % 3.1; return b < 0.16 ? Math.sin(b / 0.16 * Math.PI) : 0; };

/** Ohren zucken alle 2,4 s kurz, das Antennenlicht atmet einmal in 1,2 s */
const zucken = t => { const b = (t + 1.6) % 2.4; return b < 0.4 ? Math.sin(b / 0.4 * TAU) * (1 - b / 0.4) : 0; };
const licht = t => klemm(0.5 + Math.sin(t * TAU / 1.2) * 1.2, 0, 1);

/** Drehender Ring: sechs gleiche Platten mit je einer Schraube; beim Treffer leuchten alle zusammen gelb auf */
function ring(c, r, s) {
  const h = puls(s); c.save(); c.rotate(s.a);
  for (let k = 0; k < PLATTEN; k++) {
    const feld = col => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -TEIL / 2, TEIL / 2); c.closePath(); c.fillStyle = col; c.fill(); };
    c.save(); c.rotate(k * TEIL); feld(k % 2 ? WEISS : TUERKIS); if (h > 0) mal(c, h * 1.6, () => feld(GELB));
    circ(c, r * 0.855, 0, r * 0.055); c.fillStyle = INK; c.fill(); c.restore();
  }
  c.beginPath(); for (let k = 0; k < PLATTEN; k++) { const a = (k + 0.5) * TEIL; c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } stroke(c, r * 0.075); c.restore();
  const g = c.createLinearGradient(-r * 0.7, -r * 0.7, r * 0.7, r * 0.7); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(10,40,110,.25)"); circ(c, 0, 0, r); c.fillStyle = g; c.fill(); stroke(c, r * 0.12);
}
/** Weiße Gesichtsplatte, darin ein breiter Leuchtmund aus vier Feldern; beim Treffer lacht er größer */
function gesicht(c, r, s) {
  const h = puls(s), R = r * 0.72; circ(c, 0, 0, R); stroke(c, r * 0.12);
  const g = c.createLinearGradient(-R * 0.6, -R * 0.8, R * 0.5, R); g.addColorStop(0, "#fff"); g.addColorStop(0.5, WEISS); g.addColorStop(1, "#c6d8ec"); c.fillStyle = g; c.fill();
  const w = 0.6 + 0.08 * h, q = r * 0.665, m = TAU / 4, bogen = (a, b) => { c.beginPath(); c.arc(0, AY * r, q, a, b); };
  c.lineCap = "round"; bogen(m - w, m + w); stroke(c, r * 0.27); c.lineWidth = r * 0.17; c.strokeStyle = h > 0.05 ? GELB : LEUCHT; c.stroke();
  c.lineCap = "butt"; for (const i of [-1, 0, 1]) { const a = m + i * w * 0.56; bogen(a - 0.04, a + 0.04); stroke(c, r * 0.18); }
}
function stern(c, r, s, q) {
  c.save(); c.rotate(Math.sin(s.hit * 9) * 0.25); c.scale(q, q); c.lineJoin = "round"; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, d = r * (i % 2 ? 0.18 : 0.34); c.lineTo(Math.cos(a) * d, Math.sin(a) * d + r * 0.02); }
  c.closePath(); stroke(c, r * 0.17); c.lineWidth = r * 0.06; c.strokeStyle = c.fillStyle = GELB; c.stroke(); c.fill(); circ(c, -r * 0.07, -r * 0.07, r * 0.055); c.fillStyle = "#fffbd8"; c.fill(); c.restore();
}
/** Bildschirmauge: Leuchtiris mit Pixelraster, Pupille oder Stern, glattes Lid mit einer Rille */
function auge(c, r, s) {
  const [bx, by] = blick(s), q = sternZeit(s), n = klemm(1 - 2 * q, 0, 1), R = r * AUGE, zu = zwinkern(s.t) * (q > 0 ? 0 : 1);
  c.save(); c.translate(0, AY * r); circ(c, 0, 0, R); stroke(c, r * 0.17); c.clip();
  const g = c.createRadialGradient(-R * 0.2, -R * 0.3, R * 0.1, 0, 0, R); g.addColorStop(0, "#eafffb"); g.addColorStop(0.55, LEUCHT); g.addColorStop(1, "#22cfca"); c.fillStyle = g; c.fill();
  if (q > 0) mal(c, q, () => { c.fillStyle = TIEF; c.fill(); });
  c.beginPath(); for (let i = -2; i <= 2; i++) { const v = i * R * 0.36; c.moveTo(v, -R); c.lineTo(v, R); c.moveTo(-R, v); c.lineTo(R, v); } c.lineWidth = r * 0.03; c.strokeStyle = "rgba(8,110,135,.36)"; c.stroke();
  if (n > 0) { const P = R * 0.55 * (0.4 + 0.6 * n), x = bx * R * 0.42 * n, y = by * R * 0.42 * n; circ(c, x, y, P); c.fillStyle = INK; c.fill(); c.fillStyle = "#fff"; circ(c, x - P * 0.35, y - P * 0.38, P * 0.34); c.fill(); circ(c, x + P * 0.4, y + P * 0.36, P * 0.16); c.fill(); }
  if (q > 0.5) stern(c, r, s, 0.2 + 0.8 * q);
  if (zu > 0) {
    const y = R * (1.75 * zu - 1.35), kante = v => { c.moveTo(-R * 1.1, v - R * 0.35); c.quadraticCurveTo(0, v + R * 0.6, R * 1.1, v - R * 0.35); };
    mal(c, zu * 1.6 - 0.6, () => { c.fillStyle = LEUCHT; c.fillRect(-R, -R, 2 * R, 2 * R); });
    c.beginPath(); kante(y); c.lineTo(R * 1.1, -R * 2); c.lineTo(-R * 1.1, -R * 2); c.closePath(); stroke(c, r * 0.2); c.fillStyle = TUERKIS; c.fill();
    c.beginPath(); kante(y - R * 0.75); c.lineWidth = r * 0.06; c.strokeStyle = TIEF; c.stroke();
  }
  c.restore();
  c.beginPath(); c.arc(0, AY * r, R * 0.8, TAU * 0.56, TAU * 0.67); c.lineCap = "round"; c.lineWidth = r * 0.075; c.strokeStyle = "rgba(255,255,255,.92)"; c.stroke();
}
/** Schraubohren und Antenne sitzen auf Stegen über dem Ring; rand = weißer Rand hinter dem Ball */
function anbau(c, r, s, rand) {
  const h = puls(s), z = h > 0 ? 0 : zucken(s.t), an = h > 0.05 ? 1 : licht(s.t), wip = (s.hit < 0.5 ? Math.sin(s.hit * 30) * 0.3 * Math.exp(-s.hit * 6) : Math.sin(s.t * 2.2) * 0.06) + klemm(-s.vx / 2500, -0.25, 0.25);
  const teil = (x, y, w, hoch, e, col, lw = 0.11) => { c.beginPath(); c.roundRect(x * r, y * r, w * r, hoch * r, e * r); if (rand) { c.lineWidth = r * 0.27; c.strokeStyle = "#fff"; c.stroke(); } else { stroke(c, r * lw); c.fillStyle = col; c.fill(); } };
  c.lineJoin = "round";
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1); c.translate(r * (0.04 * h + 0.03 * Math.abs(z)), 0); c.rotate(z * 0.16);
    teil(1.0, -0.2, 0.24, 0.4, 0.08, STAHL); teil(0.83, -0.33, 0.22, 0.66, 0.08, KORALLE);
    if (!rand) { c.beginPath(); c.moveTo(r * 1.08, 0); c.lineTo(r * 1.24, 0); stroke(c, r * 0.07); c.beginPath(); c.moveTo(r * 0.9, -r * 0.22); c.lineTo(r * 0.9, r * 0.02); c.lineCap = "round"; c.lineWidth = r * 0.05; c.strokeStyle = "rgba(255,255,255,.75)"; c.stroke(); }
    c.restore();
  }
  c.save(); c.translate(0, -r * 0.85); c.rotate(wip); teil(-0.05, -0.27, 0.1, 0.3, 0.03, STAHL, 0.1);
  circ(c, 0, -r * 0.34, r * 0.12); if (rand) { c.lineWidth = r * 0.27; c.strokeStyle = "#fff"; c.stroke(); } else { stroke(c, r * 0.11); c.fillStyle = "#c23a45"; c.fill(); mal(c, an, () => { c.fillStyle = h > 0.05 ? GELB : KORALLE; c.fill(); }); circ(c, -r * 0.04, -r * 0.38, r * 0.04); c.fillStyle = "#fff"; c.fill(); }
  c.restore(); teil(-0.2, -0.98, 0.4, 0.17, 0.07, TUERKIS);
}
/** Lichtwürfel mit dunklem Rand, auf hellem wie dunklem Grund lesbar */
function wuerfel(c, x, y, z, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = "round"; c.beginPath(); c.rect(-z / 2, -z / 2, z, z); stroke(c, z * 0.36); c.fillStyle = col; c.fill(); c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(-z / 2, -z / 2, z * 0.42, z * 0.42); c.restore(); }
/** Sechskantmutter oder Kreuzschraube, z = Radius */
function kleinteil(c, x, y, z, rot, mutter) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = "round"; c.beginPath();
  if (mutter) for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6) * z, Math.sin(i * TAU / 6) * z); else c.arc(0, 0, z * 0.92, 0, TAU);
  c.closePath(); stroke(c, z * 0.6); c.fillStyle = mutter ? GELB : STAHL; c.fill();
  if (mutter) { circ(c, 0, 0, z * 0.4); c.fillStyle = INK; c.fill(); } else { c.beginPath(); c.moveTo(-z * 0.5, 0); c.lineTo(z * 0.5, 0); c.moveTo(0, -z * 0.5); c.lineTo(0, z * 0.5); c.lineCap = "round"; stroke(c, z * 0.34); }
  c.restore();
}
const FARBEN = [LEUCHT, TUERKIS, GELB, WEISS, KORALLE];

export const varianten = [{
  idee: "Robotergesicht mit Bildschirmauge, Schraubohren und Antenne", shade: false,
  under(c, r, s) { anbau(c, r, s, true); },
  draw(c, r, s) { ring(c, r, s); gesicht(c, r, s); auge(c, r, s); },
  over(c, r, s) {
    anbau(c, r, s, false); if (!(s.hit < 0.5)) return;
    // zwei Muttern und eine Schraube springen heraus und fallen
    const u = s.hit / 0.5, d = r * (1.02 + 0.22 * (1 - (1 - u) ** 3));
    mal(c, (1 - u) * 2.5, () => { for (const [i, a] of [-0.72, 2, -2.4].entries()) kleinteil(c, Math.cos(a) * d, Math.sin(a) * d + r * 0.12 * u * u, r * [0.18, 0.17, 0.15][i], a + u * (i % 2 ? -4 : 4), i !== 1); });
  },
  // Lichtstreifen aus dem Bildschirm, der in Pixel zerfällt
  trail(c, pts, r) {
    const p = pts.filter(q => q.age < DAUER), rest = q => q.k * (1 - q.age / DAUER); c.lineCap = "butt";
    for (const [b, col, a] of [[1.0, TUERKIS, 0.5], [0.5, LEUCHT, 0.9]]) for (let i = 1; i < p.length; i++) mal(c, a * rest(p[i]) * 1.5, () => { c.beginPath(); c.moveTo(p[i - 1].x, p[i - 1].y); c.lineTo(p[i].x, p[i].y); c.lineWidth = r * b * (0.3 + 0.7 * rest(p[i])); c.strokeStyle = col; c.stroke(); });
    for (const q of p) { const e = rest(q), i = q.id, y = [-0.5, 0.42, 0, 0.55, -0.4][i % 5] * r * (0.8 + 0.5 * (1 - e)); mal(c, e * 2.2, () => wuerfel(c, q.x, q.y + y, r * (0.18 + 0.2 * e), 0, FARBEN[(i * 2) % 5])); }
  },
}];
