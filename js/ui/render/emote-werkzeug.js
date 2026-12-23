// Werkzeug für Figur-Emotes (js/inhalte/emotes/*/bild.js, angeboten über js/inhalte/zeichnen.js)
import { INK } from "./paint.js";

/** Rechteck mit runden Ecken als Pfad */
export function rundKasten(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/** Sonnenbrille auf dem Kopf bei (x, y) mit Radius r, Blick nach dir */
export function sonnenbrille(c, x, y, r, dir) {
  const cx = x + dir * r * 0.14, ey = y - r * 0.02, es = r * 0.22;
  c.fillStyle = INK;
  for (const s of [-1, 1]) { const ex = cx + s * r * 0.27; rundKasten(c, ex - es * 1.05, ey - es * 0.75, es * 2.1, es * 1.4, es * 0.5); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(cx - r * 0.1, ey - es * 0.3); c.lineTo(cx + r * 0.1, ey - es * 0.3); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = r * 0.05;
  for (const s of [-1, 1]) { const ex = cx + s * r * 0.27; c.beginPath(); c.moveTo(ex - es * 0.6, ey - es * 0.35); c.lineTo(ex - es * 0.15, ey - es * 0.35); c.stroke(); }
}
