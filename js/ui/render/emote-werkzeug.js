// Werkzeug für Figur-Emotes (js/inhalte/emotes/*/bild.js, angeboten über js/inhalte/zeichnen.js)
import { AUGEN } from "./gesicht.js";
import { INK } from "./paint.js";

/** Rechteck mit runden Ecken als Pfad */
export function rundKasten(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/** Sonnenbrille auf dem Kopf bei (x, y) mit Radius r, Blick nach dir */
export function sonnenbrille(c, x, y, r, dir) {
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.translate(AUGEN.m, AUGEN.y);
  c.fillStyle = INK; rundKasten(c, -0.98, -0.3, 1.7, 0.13, 0.05); c.fill();
  for (const s of [-1, 1]) {
    rundKasten(c, s * AUGEN.x - 0.29, -0.31, 0.58, 0.62, 0.2); c.fillStyle = "#1b2550"; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.08; c.stroke();
    c.beginPath(); c.moveTo(s * AUGEN.x - 0.16, 0.08); c.lineTo(s * AUGEN.x + 0.06, -0.18); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.09; c.lineCap = "round"; c.stroke();
  }
  c.restore();
}
