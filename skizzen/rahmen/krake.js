// Rahmen „Krake“: sie guckt oben hinter dem Rettungsring hervor, ihre Arme halten ihn fest. Einheit r (Avatar = 1).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const { sin, cos, PI, min, max } = Math, TUERKIS = "#1fc4c9", HELL = "#d6fff4", ROT = "#ff4757";
const linie = (c, w, farbe = INK, p) => { c.lineWidth = w; c.strokeStyle = farbe; p ? c.stroke(p) : c.stroke(); };
const fuell = (c, farbe, p) => { c.fillStyle = farbe; p ? c.fill(p) : c.fill(); };
/** Gruppe mit gemeinsamem weißen Rand, jedes Teil mit Kontur: [[Path2D, Farbe], …] */
function sticker(c, w, teile) { for (const [p] of teile) linie(c, w * 3.6, "#fff", p); for (const [p, f] of teile) { linie(c, w * 1.9, INK, p); fuell(c, f, p); } }
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
const pol = (R, a) => [cos(a) * R, sin(a) * R];
const bogen = (c, R, a, b) => { c.beginPath(); c.arc(0, 0, R, a, b); };

// ---------- Rettungsring ----------
function ring(c, w) {
  const p = new Path2D(); p.arc(0, 0, 1.27, 0, TAU);
  c.beginPath(); for (let k = 0; k < 4; k++) { const a = 1 + k * PI / 2, [x, y] = pol(1.24, a), [u, v] = pol(1.24, a + PI / 2), [m, n] = pol(1.84, a + PI / 4); c.moveTo(x, y); c.quadraticCurveTo(m, n, u, v); } // Halteseil
  linie(c, 0.075 + w * 3.6, "#fff"); linie(c, w * 3.6, "#fff", p); linie(c, 0.075 + w * 1.9); linie(c, 0.075, "#ffd98a");
  linie(c, w * 1.9, INK, p); fuell(c, "#f4f9ff", p); c.lineCap = "butt";
  for (let k = 0; k < 4; k++) { const a = 1 + k * PI / 2; bogen(c, 1.1, a - 0.36 - w * 0.4, a + 0.36 + w * 0.4); linie(c, 0.34); bogen(c, 1.1, a - 0.36, a + 0.36); linie(c, 0.34, ROT); }
  bogen(c, 1.215, -0.35, PI * 0.85); linie(c, 0.11, "rgba(40,70,170,.27)"); bogen(c, 1.17, PI * 1.02, PI * 1.45); linie(c, 0.06, "rgba(255,255,255,.8)");
  c.lineCap = "round"; circ(c, 0, 0, 0.94); linie(c, w);
}

// ---------- Krake ----------
/** Arm als laufende Linie: Start, Richtung h, Länge, Krümmung k(u); wird zur Spitze schmaler. seite = Saugnäpfe links (-1) oder rechts (1) */
function arm(x, y, h, lang, k, seite, dick = 0.13) {
  const n = 45, l = [], r = [], p = new Path2D(), punkte = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, b = dick * (1 - 0.7 * u) * Math.sqrt(min(1, 0.1 + u * 9, 0.3 + (1 - u) * 9)), nx = -sin(h), ny = cos(h); l.push([x + nx * b, y + ny * b]); r.unshift([x - nx * b, y - ny * b]);
    if (i % 5 === 3 && u < 0.92) punkte.push([x + nx * b * 0.42 * seite, y + ny * b * 0.42 * seite, b * 0.42]);
    x += cos(h) * lang / n; y += sin(h) * lang / n; h += k(u) * lang / n;
  }
  for (const q of [...l, ...r]) p.lineTo(...q); p.closePath(); return { p, punkte };
}
function arme(c, w, liste, klein) {
  sticker(c, w, liste.map(a => [a.p, TUERKIS]));
  for (const a of liste) for (const [x, y, b] of a.punkte) { circ(c, x, y, b); fuell(c, HELL); if (!klein) linie(c, 0.03, "#0e8f9c"); }
}
/** kurzer Arm greift bei Winkel a von hinten über den Ring, Spitze rollt sich ein */
const griff = (a, s, z) => arm(...pol(1.3, a), a + PI - s * 0.5, 1.12, u => s * (u < 0.3 ? -1 : -3.6 - 3.6 * u + 0.5 * sin(z * 2 + a)), -s, 0.125);
const KOPF = "M-.37.2C-.34.06-.42.0-.42-.12C-.42-.52.42-.52.42-.12C.42 0 .34.06.37.2C.3.34-.3.34-.37.2Z"; let kopfP;
function kopf(c, w, z, klein) {
  const zu = z % 3.2 > 2.98, bx = 0.035 * sin(z * 0.9) - 0.02, by = 0.03;
  c.save(); c.translate(0.76, -0.92 + 0.02 * sin(z * 2)); c.rotate(0.3 + 0.05 * sin(z * 1.3));
  sticker(c, w, [[kopfP ??= new Path2D(KOPF), verlauf(c, -0.3, -0.45, 0.3, 0.3, "#8ff7e2", TUERKIS, "#1296ad")]]);
  c.beginPath(); c.ellipse(-0.22, -0.3, 0.1, 0.045, -0.6, 0, TAU); fuell(c, "rgba(255,255,255,.85)");
  if (!klein) for (const [a, b, d] of [[0.22, -0.3, 0.045], [0.31, -0.2, 0.03]]) { circ(c, a, b, d); fuell(c, "#1296ad"); }
  for (const s of [-1, 1]) {
    circ(c, s * 0.29, 0.12, 0.05); fuell(c, "#ff8f9f");
    if (zu) { c.beginPath(); c.arc(s * 0.16, -0.05, 0.1, 0.1 * PI, 0.9 * PI); linie(c, max(0.04, w)); continue; }
    circ(c, s * 0.16, -0.04, 0.14); linie(c, w * 1.6); fuell(c, "#fff"); circ(c, s * 0.15 + bx, -0.04 + by, 0.085); fuell(c, INK); circ(c, s * 0.15 + bx - 0.03, -0.075 + by, 0.032); fuell(c, "#fff");
  }
  c.beginPath(); c.arc(0, 0.11, 0.065, 0.08 * PI, 0.92 * PI); linie(c, max(0.038, w * 0.8)); c.restore();
}
/** zwei Luftblasen steigen links oben auf */
function blasen(c, w, z) {
  for (let k = 0; k < 2; k++) {
    const u = (z * 0.3 + k * 0.5 + 0.2) % 1, r = (k ? 0.1 : 0.14) * min(1, u * 5, (1 - u) * 6); if (r < 0.02) continue;
    const x = -1.12 + k * 0.2 + 0.04 * sin(z * 2 + k * 2), y = -0.55 - u * 0.5; circ(c, x, y, r); linie(c, w * 1.7); fuell(c, "#a5e6ff"); circ(c, x - r * 0.35, y - r * 0.35, r * 0.28); fuell(c, "#fff");
  }
}

export const varianten = [
  { idee: "Krake guckt oben hinter dem Rettungsring hervor und hält ihn mit eingerollten Armen fest",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const c = ctx, z = t ?? 0.6, w = min(0.085, lw / r), klein = r < 26, a = sin(z * 1.8), b = sin(z * 1.8 - 1);
      c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      if (layer === "back") { ring(c, w); arme(c, w, [arm(0.5, -1.1, -2.72, 2.66, u => (u < 0.74 ? -0.92 : 6 + 3 * (u - 0.72) + a), 1, 0.16)], klein); } // langer Arm liegt links auf dem Ring, hinter Haar und Hut
      else {
        arme(c, w, [arm(0.93, -0.72, 0.85, 2.3, u => (u < 0.2 ? 0.2 : u < 0.56 ? 1.75 : -4.6 - 3 * (u - 0.56) - 0.5 * b), 1, 0.17), griff(1.62, 1, z), griff(2.45, 1, z + 1)], klein);
        blasen(c, w, z); kopf(c, w, z, klein);
      }
      c.restore();
    } },
];
