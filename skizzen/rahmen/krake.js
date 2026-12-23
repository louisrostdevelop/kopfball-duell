// Rahmen „Krake“: sie taucht unten am Rettungsring auf, hält ihn mit zwei langen Armen fest und winkt. Einheit r (Avatar = 1).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const { sin, cos, PI, min, max, hypot } = Math, LILA = "#a566ff", DUNKEL = "#7a3cf0", HELL = "#ffd0f3", LICHT = "#e0c4ff", ROT = "#ff3f4f";
const linie = (c, w, farbe = INK, p) => { c.lineWidth = w; c.strokeStyle = farbe; p ? c.stroke(p) : c.stroke(); };
const fuell = (c, farbe, p) => { c.fillStyle = farbe; p ? c.fill(p) : c.fill(); };
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };

// ---------- Rettungsring (vier rote, vier weiße Felder, alle gleich groß) ----------
const RM = 1.1, RB = 0.42;
function ring(c, w) {
  const band = (R, a, b, d, f) => { c.beginPath(); c.arc(0, 0, R, a, b); linie(c, d, f); }, h = PI / 8;
  band(RM, 0, TAU, RB + w * 3.6, "#fff"); band(RM, 0, TAU, RB + w * 1.9); band(RM, 0, TAU, RB, "#dfeaff"); c.lineCap = "butt";
  for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; band(RM, a - h - w * 0.45, a + h + w * 0.45, RB); band(RM, a - h, a + h, RB, ROT); }
  band(1.25, -0.5, PI * 0.8, 0.09, "rgba(40,50,150,.2)"); c.lineCap = "round"; band(1.2, PI * 1.02, PI * 1.45, 0.055, "rgba(255,255,255,.8)");
}

// ---------- Arme ----------
/** Mittellinie: Start, Richtung und Krümmung kruemm(u); dick am Körper, schmal und rund an der Spitze */
function arm(x, y, dir, lang, dick, kruemm) {
  const n = 70, l = [], r = [], punkte = [], licht = new Path2D(), p = new Path2D();
  for (let i = 0; i <= n; i++) {
    const u = i / n, b = dick * (1 - 0.48 * u) * Math.sqrt(min(1, 0.05 + (1 - u) * 14)), nx = -sin(dir), ny = cos(dir);
    l.push([x + nx * b, y + ny * b]); r.unshift([x - nx * b, y - ny * b]);
    if (i > 8 && i < 66 && i % 5 === 0) punkte.push([x + nx * b * 0.42, y + ny * b * 0.42, b * 0.36]);
    if (i > 14 && i < 58) licht.lineTo(x - nx * b * 0.55, y - ny * b * 0.55);
    x += cos(dir) * lang / n; y += sin(dir) * lang / n; dir += kruemm(u) / n;
  }
  for (const q of [...l, ...r]) p.lineTo(...q); p.closePath(); return { p, punkte, licht };
}
/** s spiegelt den Arm nach links oder rechts */
function malen(c, w, klein, s, a) {
  c.save(); c.scale(s, 1); linie(c, w * 3.6, "#fff", a.p); linie(c, w * 1.9, INK, a.p); fuell(c, LILA, a.p); linie(c, 0.04, LICHT, a.licht);
  if (!klein) for (const [x, y, b] of a.punkte) { circ(c, x, y, b); fuell(c, HELL); }
  c.restore();
}
/** Langer Arm: läuft außen am Ring hoch (Bogen um die Mitte) und rollt sich ab u = roll zum Kringel ein */
const griff = (weit, wink) => arm(0.2, 1.28, 0.05, weit, 0.125, u => { const roll = 1 - 0.86 / weit; return u < roll ? -weit / 1.17 + (u > roll - 0.3 ? wink / 0.3 : 0) : -weit * (3.4 + 9 * (u - roll) / (1 - roll)); });
const locke = d => arm(0.2, 1.39, 0.02, 0.78, 0.078, u => (u < 0.45 ? -0.4 : -9.5 - d));

// ---------- Krake ----------
const KOPF = "M0-.42C.3-.42.47-.24.45-.02C.43.14.3.18.29.32Q.29.42 0 .42T-.29.32C-.3.18-.43.14-.45-.02C-.47-.24-.3-.42 0-.42Z"; let kopfP;
function kopf(c, w, tief, blick, zu, klein) {
  c.save(); c.translate(0, 1.48); c.scale(0.92 + tief * 0.6, 0.92 - tief); c.translate(0, -0.42);
  const p = kopfP ??= new Path2D(KOPF); linie(c, w * 3.6, "#fff", p); linie(c, w * 1.9, INK, p); fuell(c, verlauf(c, -0.25, -0.4, 0.25, 0.4, "#d9b5ff", LILA, DUNKEL), p);
  c.beginPath(); c.ellipse(-0.25, -0.26, 0.1, 0.045, -0.65, 0, TAU); fuell(c, "rgba(255,255,255,.9)");
  if (!klein) for (const [a, b, d] of [[0.2, -0.31, 0.04], [0.31, -0.22, 0.028]]) { circ(c, a, b, d); fuell(c, DUNKEL); }
  for (const s of [-1, 1]) {
    circ(c, s * 0.31, 0.1, 0.055); fuell(c, "#ff8fc8");
    if (zu) { c.beginPath(); c.arc(s * 0.17, -0.05, 0.1, 1.1 * PI, 1.9 * PI); linie(c, max(0.045, w)); continue; }
    circ(c, s * 0.17, -0.07, 0.14); linie(c, w * 1.6); fuell(c, "#fff"); circ(c, s * 0.16 + blick, -0.08, 0.088); fuell(c, INK); circ(c, s * 0.16 + blick - 0.03, -0.115, 0.034); fuell(c, "#fff");
  }
  c.beginPath(); c.moveTo(-0.14, 0.13); c.quadraticCurveTo(0, 0.17, 0.14, 0.13); c.quadraticCurveTo(0.12, 0.31, 0, 0.31); c.quadraticCurveTo(-0.12, 0.31, -0.14, 0.13); c.closePath(); linie(c, w * 1.1); fuell(c, "#8c1546"); // lachender Mund
  c.beginPath(); c.ellipse(0, 0.265, 0.06, 0.032, 0, 0, TAU); fuell(c, "#ff7f9f"); c.restore();
}

export const varianten = [
  { idee: "Krake taucht unten am Rettungsring auf, hält ihn mit langen Armen fest und winkt",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const c = ctx, z = t ?? 0.4, w = min(0.085, lw / r), klein = r < 26, q = z % 3.2; // erst abtauchen, dann winken
      const tief = q > 2.3 ? sin((q - 2.3) / 0.9 * PI) * 0.3 : 0.025 * sin(q / 2.3 * TAU * 2), an = q < 2.3 ? sin(q / 2.3 * PI) : 0, wink = an * sin(q / 2.3 * TAU * 3) * 0.55;
      c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      if (layer === "back") ring(c, w);
      else {
        malen(c, w, klein, -1, griff(2.05, 0)); malen(c, w, klein, 1, griff(2.72, wink - 0.1));
        for (const s of [-1, 1]) malen(c, w, klein, s, locke(1.4 * sin(z * TAU / 1.6 + s)));
        kopf(c, w, tief, 0.04 * sin(z * TAU / 3.2), q > 2.45 && q < 2.95, klein);
      }
      c.restore();
    } },
];
