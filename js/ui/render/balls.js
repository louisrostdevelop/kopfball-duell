// Bälle zeichnen: Ballkörper mit Rand und Schatten, dazu Oberfläche und Flugspur aus js/inhalte/baelle/<id>/bild.js.
// Alles in lokalen Koordinaten um den Ballmittelpunkt; s = { t, a, vx, vy, hit, seed, floor? }
//   t = Zeit (s), a = Drehwinkel, hit = Sekunden seit dem letzten Aufprall, floor = Abstand Ballmitte → Boden (Slime-Tropfen).
// Spur: pts = neueste zuerst, je { x, y, id, age, k } (k = Stärke 0..1 aus Tempo; beim Super-Schuss gedämpft).
import { bild } from "./inhalt-bilder.js";
import { circ } from "./paint.js";
import { BALL_TINTE, SPUR_DAUER, setBallDeckkraft } from "./ball-werkzeug.js";

/** Länge der Spur in Sekunden */
export const TRAIL = SPUR_DAUER;
const skin = id => bild("baelle", id) || bild("baelle", "klassik");
function shade(c, r, k = 1) {
  const g = c.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.05, 0, 0, r);
  g.addColorStop(0, `rgba(255,255,255,${0.6 * k})`); g.addColorStop(0.42, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(0,0,30,${0.38 * k})`);
  circ(c, 0, 0, r); c.fillStyle = g; c.fill();
}

/** Ball zeichnen. stretch = { ang, k } (Flug-Dehnung/Aufprall-Stauchung aus dem Spiel) wirkt nur auf den Ballkörper;
 *  Skins mit eigenem Wabbeln (wobble) ignorieren sie. Unbekannte ID → Klassik. */
export function drawBallSkin(c, id, x, y, r, s, stretch = null) {
  const b = skin(id);
  if (s.seed === undefined) s = { ...s, seed: 0 };
  setBallDeckkraft(c.globalAlpha);
  c.save();
  try {
    c.translate(x, y);
    if (b.under) b.under(c, r, s);
    c.save();
    if (b.wobble) { if (s.hit < 0.6) { const k = 1 + 0.16 * Math.exp(-s.hit * 7) * Math.sin(s.hit * 38); c.scale(k, 1 / k); } }
    else if (stretch && Math.abs(stretch.k - 1) > 0.01) { c.rotate(stretch.ang); c.scale(stretch.k, 1 / Math.sqrt(stretch.k)); c.rotate(-stretch.ang); }
    body(c, b, r, s);
    c.restore();
    if (b.over) b.over(c, r, s);
  } finally { c.restore(); }
}
function body(c, b, r, s) {
  const lw = Math.max(2, r * 0.14);
  if (b.path) {
    const sil = () => { c.beginPath(); b.path(c, r, s); };
    c.lineJoin = "round";
    sil(); c.lineWidth = lw * 1.8; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#fff"; c.fill();
    sil(); c.lineWidth = lw * 0.3; c.strokeStyle = BALL_TINTE; c.stroke(); c.fillStyle = BALL_TINTE; c.fill();
    c.save(); sil(); c.clip(); b.draw(c, r, s);
    if (b.shade !== false) { c.save(); circ(c, 0, 0, r); c.clip(); shade(c, r, b.shade ?? 1); c.restore(); }
    c.restore();
    return;
  }
  if (b.glass) {
    circ(c, 0, 0, r + lw * 0.5); c.lineWidth = lw * 0.8; c.strokeStyle = "#fff"; c.stroke();
    circ(c, 0, 0, r + lw * 0.07); c.lineWidth = lw * 0.15; c.strokeStyle = BALL_TINTE; c.stroke();
  } else {
    circ(c, 0, 0, r + lw * 0.9); c.fillStyle = "#fff"; c.fill();
    circ(c, 0, 0, r + lw * 0.15); c.fillStyle = BALL_TINTE; c.fill();
  }
  c.save(); circ(c, 0, 0, r); c.clip(); b.draw(c, r, s); if (b.shade !== false) shade(c, r, b.shade ?? 1); c.restore();
}
/** Flugspur des Skins zeichnen (vor dem Ball) */
export function drawBallTrail(c, id, pts, r, t) {
  const b = skin(id);
  setBallDeckkraft(c.globalAlpha); c.save();
  try { b.trail(c, pts, r, t); } finally { c.restore(); }
}
