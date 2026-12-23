// Werkzeug für Spezialschüsse (js/inhalte/koepfe/<id>/bild.js, über js/inhalte/zeichnen.js): Spuren aus der Bahn des Balls,
// Warnungen am Ziel, Bälle im Kleid. Alles hängt nur von Bahn und Zeit ab, ohne eigenen Zufall und ohne Teilchen:
// Wiederholung, 60 und 144 Hz und Korrekturen online zeigen dasselbe.
import { G } from "../../content/config.js";
import { INK, TAU } from "./paint.js";
import { clamp, ell, shape } from "./layers.js";
import { drawBall } from "./figuren.js";
import { endPulse } from "./powerup-art.js";

/** Fester Zufall 0..1 zu einer Zahl */
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Bahn mit Querrichtung je Punkt; pts: neuester zuerst { x, y, r, id, age, a } */
export function bahn(pts, dauer, vx, vy) {
  const out = [], v = Math.hypot(vx, vy); let w = 0, nx = v > 1 ? -vy / v : 0, ny = v > 1 ? vx / v : 1;   // steht der Ball noch: Schussrichtung
  for (let i = 0; i < pts.length && pts[i].age <= dauer; i++) {
    const p = pts[i], q = pts[i + 1] || p, dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
    if (d > 1) { nx = -dy / d; ny = dx / d; }
    out.push({ x: p.x, y: p.y, nx, ny, u: p.age / dauer, id: p.id, a: p.a, auf: p.y <= q.y, w }); w += d;   // w: Weg bis zum Ball
  }
  return out;
}
/** Zunge hinter dem Ball: vorne rund, hinten spitz; zack: gezackter Rand, welle: Flattern */
export function zunge(c, B, r, len, zack = 0, welle = 0, t = 0) {
  const n = B.length; if (n < 2) return false;
  const h = B[0], a = Math.atan2(h.ny, h.nx), P = B.filter(p => p.u <= len); if (!P.length) return false;   // Rest einer beendeten Spur: diese Lage ist schon vergangen
  const e = P[P.length - 1], ende = Math.max(e.w, 0.01);
  // Spitze: auch die kurze Spur direkt nach dem Schuss läuft spitz aus
  const kurz = Math.max(0, r * 1.7 - Math.hypot(h.x - e.x, h.y - e.y)), sx = e.x - e.ny * kurz, sy = e.y + e.nx * kurz;
  c.beginPath(); c.arc(h.x, h.y, r, a - Math.PI, a);   // Bogen um die Vorderseite
  const rand = (p, s, j) => {
    const k = p.w / ende, q = r * (1 - k) ** 0.75 * (1 + (p.id % 2 ? zack : -zack * 0.4) * Math.min(1, k * 4)) + Math.sin(t * 18 + p.id * 2) * welle * k;
    if (j) c.lineTo(p.x + p.nx * q * s, p.y + p.ny * q * s);
  };
  if (kurz > r * 0.5) { c.lineTo(sx, sy); c.closePath(); return true; }
  P.forEach((p, j) => rand(p, 1, j)); c.lineTo(sx, sy); for (let j = P.length - 1; j >= 0; j--) rand(P[j], -1, j);
  c.closePath(); return true;
}
/** Zungen in mehreren Lagen, außen mit dunkler Kontur; lagen: [Farbe, Breite, Länge] */
export function flamme(c, B, r, lagen, t, zack = 0.34, welle = 3) {
  lagen.forEach(([col, w, len], i) => {
    if (!zunge(c, B, r * w, len, zack, welle, t)) return;
    if (!i) { c.lineJoin = "round"; c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); }
    c.fillStyle = col; c.fill();
  });
}
/** Band gleichmäßiger Breite, läuft hinten aus */
export function spurBand(c, B, w, col, von = 0, bis = 1) {
  c.lineCap = c.lineJoin = "round"; c.strokeStyle = col;
  c.lineWidth = w; c.beginPath(); let an = false;
  for (const p of B) if (p.u >= von && p.u <= bis) { if (an) c.lineTo(p.x, p.y); else { c.moveTo(p.x, p.y); an = true; } }
  c.stroke();
}
/** Jedes m-te Stück der Bahn: fn(p, k Alter 0..1, z fester Zufall 0..1) */
export function stuecke(c, B, m, fn) {
  for (let i = B.length - 1; i > 0; i--) { const p = B[i]; if (p.id % m) continue; c.globalAlpha = (p.a ?? 1) * clamp((1 - p.u) * 2.2, 0, 1); fn(p, p.u, hash(p.id)); }
  c.globalAlpha = 1;
}
/** Rauchballen mit Kontur */
export const wolke = (c, x, y, r, col) => { shape(c, ell(x, y, r), col, INK, 4); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.3, r * 0.45, 0, TAU); c.fill(); };
/** Herz als Form für shape() */
export function herz(x, y, s) { return c => { c.moveTo(x, y + s * 0.8); c.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.2, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.8); c.closePath(); }; }
/** Heller Kern: der Ball steht immer frei vor seiner Spur */
export const kern = (c, o, col = "#fffbe0", q = 1.28) => { c.globalAlpha = o.a; shape(c, ell(o.x, o.y, o.r * q), col, null); c.globalAlpha = 1; };
/** fn um (x, y) verschoben und um a gedreht zeichnen */
export const gedreht = (c, x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); };

// ---------- Drei Bälle ----------
/** Bahnen aller drei Bälle (Dreifach, Copy-Paste), der echte sieht genauso aus wie die beiden anderen */
export function drillinge(o) {
  const b = o.b, d = Math.hypot(b.fxDX, b.fxDY) || 1, px = -b.fxDY / d, py = b.fxDX / d;
  return [-1, 0, 1].map(k => {
    const B = [];
    for (let i = 0; i < 24; i++) {
      const age = i / 60; if (age > b.fxT) break;
      const amp = (k === b.fxK ? 75 : 95) * Math.sin(Math.min(1, (b.fxT - age) / 0.35) * Math.PI / 2) * k;
      B.push({ x: b.fxBX - b.fxDX * age + px * amp, y: b.fxBY - b.fxDY * age + py * amp, nx: px, ny: py, u: age / 0.4, w: age * d, id: Math.round((b.fxT - age) * 60) + 600, a: 1 });
    }
    return B;
  });
}
/** Die beiden Doppelgänger des Balls; o wie bei dazu(): { skin, lage } */
export function nebenbaelle(c, b, o) {
  const amp = 95 * Math.sin(Math.min(1, b.fxT / 0.35) * Math.PI / 2);
  const d = Math.hypot(b.fxDX, b.fxDY) || 1, px = -b.fxDY / d, py = b.fxDX / d;
  [-1, 0, 1].forEach(k => { if (k === b.fxK) return; drawBall(c, o.skin, b.fxBX + px * amp * k, b.fxBY + py * amp * k, b.r, b.a, 0.95, null, o.lage); });
}

// ---------- Ziel-Warnung: damit man Meteor, Steinschlag und Rakete abwehren kann ----------
/** Pinsel für Warnungen: rot gestrichelt, pulsiert */
export function warnstrich(c, t) { c.strokeStyle = `rgba(255,70,70,${0.4 + 0.6 * endPulse(t)})`; c.lineWidth = 4; c.setLineDash([10, 8]); }
/** Kreis am Boden bei x */
export function warnkreis(c, x, t) { warnstrich(c, t); c.beginPath(); c.ellipse(x, G - 6, 70, 14, 0, 0, TAU); c.stroke(); }

// ---------- Am Ball ----------
/** Glänzende Scheibe um den Ursprung statt des Balls (Stein, Münze, Gold); danach passt die Strichstärke für Details */
export function ballScheibe(c, r, hell, dunkel) {
  const g = c.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, hell); g.addColorStop(1, dunkel);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  c.lineWidth = Math.max(1.5, r * 0.1);
}
/** Regenwolke (Sad-Ball und traurige Spieler) */
export function regenwolke(c, x, y, s, t) {
  c.save();
  c.fillStyle = "#6b7590"; c.strokeStyle = INK; c.lineWidth = 2;
  c.beginPath(); c.arc(x - s * 0.5, y, s * 0.45, 0, TAU); c.arc(x, y - s * 0.25, s * 0.55, 0, TAU); c.arc(x + s * 0.55, y, s * 0.42, 0, TAU); c.fill();
  c.strokeStyle = "#7fd0ff";
  for (let k = 0; k < 5; k++) { const ox = x - s * 0.7 + k * s * 0.35, oy = y + s * 0.4 + ((t * 120 + k * 17) % (s * 1.2)); c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox - 2, oy + 7); c.stroke(); }
  c.restore();
}
