// Werkzeug für Figur-Emotes (js/inhalte/emotes/*/bild.js, angeboten über js/inhalte/zeichnen.js)
import { HR } from "../../content/config.js";
import { drawHead } from "./figuren.js";
import { AUGEN } from "./gesicht.js";
import { clamp, smooth } from "./layers.js";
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

// ---------- Zeichnen in Kopf-Radien: 1 = Radius des Kopfs, y nach unten, Konturbreite um 0.075 ----------
/** Aufkleber: weißer Rand um alles zusammen, darauf jede Fläche mit Kontur; teile = [[pfad, farbe], …], rand = Breite des Weiß als Vielfaches von lw (0: ohne) */
export function aufkleber(c, teile, lw = 0.075, rand = 3.2) {
  c.lineJoin = c.lineCap = "round";
  if (rand) { c.strokeStyle = "#fff"; c.lineWidth = lw * rand; for (const [pfad] of teile) { c.beginPath(); pfad(c); c.stroke(); } }
  c.strokeStyle = INK; c.lineWidth = lw;
  for (const [pfad, farbe] of teile) { c.beginPath(); pfad(c); c.fillStyle = farbe; c.fill(); c.stroke(); }
}
/** Aktuellen Pfad füllen und mit Kontur nachziehen (lw 0: ohne Kontur) */
export function fuellen(c, farbe, lw = 0.075) { c.fillStyle = farbe; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } }
/** Pfad anlegen und füllen, auf Wunsch mit Kontur lw */
export const emoteForm = (c, pfad, farbe, lw = 0) => { c.beginPath(); pfad(c); fuellen(c, farbe, lw); };
/** Einen Pfad mehrfach übereinander nachziehen, breiteste Lage zuerst; lagen: [breite, farbe], … */
export function linienLagen(c, pfad, ...lagen) { c.beginPath(); pfad(c); for (const [breite, farbe] of lagen) { c.lineWidth = breite; c.strokeStyle = farbe; c.stroke(); } }
/** Zeichenraum mit Ursprung am Boden unter dem Kopf p und Kopfradius r als Einheit (oben ist y negativ) */
export function amBoden(c, p, r, fn) { c.save(); c.translate(p.x, p.y + r); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(c); c.restore(); }
/** Kopf der Figur p selbst zeichnen (bei weg: true): Mitte x, y, Radius s, Drehung rot, gestaucht mit sx, sy; o wie bei drawHead, Blick ohne Angabe nach vorn */
export function figurKopf(c, p, x, y, s = 1, rot = 0, sx = 1, sy = 1, o = {}) {
  const dir = o.dir ?? p.dir;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * sx / HR, s * sy / HR);
  drawHead(c, p.ch || "kalle", 0, 0, HR, { look: dir > 0 ? 0 : Math.PI, ...o, dir }); c.restore();
}

// ---------- Ablauf ----------
/** Wert zur Zeit k aus Stützpunkten [[zeit, wert], …], dazwischen weich, davor und danach gehalten */
export function zeitkurve(k, punkte) {
  const i = punkte.findIndex(q => k < q[0]);
  if (i < 1) return punkte[i ? punkte.length - 1 : 0][1];
  const [a, x] = punkte[i - 1], [b, y] = punkte[i];
  return x + (y - x) * smooth((k - a) / (b - a));
}
/** Buckel: 0 bei a, 1 in der Mitte, 0 bei b, außerhalb 0 */
export const huegel = (k, a = 0, b = 1) => Math.sin(clamp((k - a) / (b - a), 0, 1) * Math.PI);
