// Werkzeug für Figur-Emotes (js/inhalte/emotes/*/bild.js, angeboten über js/inhalte/zeichnen.js)
import { HR } from "../../content/config.js";
import { drawHead } from "./figuren.js";
import { clamp, smooth } from "./layers.js";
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
