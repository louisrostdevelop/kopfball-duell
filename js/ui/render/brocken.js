// Brocken: kleine Formen mit Kontur, die vom Boden oder vom Tor wegfliegen, und der Rechner für ihren Flug.
import { TAU } from "./paint.js";
import { rng } from "./layers.js";

/** Fester Zufall der Zeichnung, nie der des Spiels */
export const zufall = rng(20817);

const FORMEN = {
  halm(c, s) { c.moveTo(-s * 0.28, s); c.quadraticCurveTo(-s * 0.5, -s * 0.2, s * 0.5, -s * 1.2); c.quadraticCurveTo(s * 0.35, 0, s * 0.28, s); c.closePath(); },
  korn(c, s) { c.arc(0, 0, s * 0.5, 0, TAU); },
  niete(c, s) { c.arc(0, 0, s * 0.6, 0, TAU); },
  wabe(c, s) { for (let k = 0; k < 6; k++) c[k ? "lineTo" : "moveTo"](Math.cos(k * TAU / 6) * s * 0.7, Math.sin(k * TAU / 6) * s * 0.7); c.closePath(); },
  splitter(c, s) { c.moveTo(0, -s); c.lineTo(s * 0.5, s * 0.1); c.lineTo(s * 0.1, s * 0.9); c.lineTo(-s * 0.45, s * 0.2); c.closePath(); },
  zapfen(c, s) { c.moveTo(-s * 0.55, -s * 0.9); c.lineTo(s * 0.55, -s * 0.8); c.lineTo(s * 0.05, s * 1.3); c.closePath(); },
  kiesel(c, s) { c.moveTo(-s * 0.7, 0); c.lineTo(-s * 0.3, -s * 0.6); c.lineTo(s * 0.5, -s * 0.5); c.lineTo(s * 0.75, s * 0.2); c.lineTo(s * 0.1, s * 0.6); c.closePath(); },
  folie(c, s) { c.moveTo(-s * 0.8, -s * 0.5); c.lineTo(s * 0.1, -s * 0.8); c.lineTo(s * 0.9, -s * 0.1); c.lineTo(s * 0.2, s * 0.2); c.lineTo(s * 0.3, s * 0.8); c.lineTo(-s * 0.6, s * 0.5); c.closePath(); },
  blase(c, s) { c.arc(0, 0, s * 0.7, 0, TAU); },
  fluse(c, s) { c.moveTo(-s, 0); c.bezierCurveTo(-s * 0.4, -s, s * 0.3, s, s, -s * 0.3); },
  kruemel(c, s) { c.ellipse(0, 0, s * 0.75, s * 0.55, 0, 0, TAU); },
  blatt(c, s) { c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.9, s, 0); c.quadraticCurveTo(0, s * 0.9, -s, 0); },
};
const LINIE = { fluse: true };   // Faden: nur Strich
const HOHL = { blase: true };    // durchsichtig mit Glanzpunkt

/** Ein Brocken bei (0,0), Größe s, Kontur lw */
export function brocken(c, form, s, col, tusche, lw = 2) {
  c.beginPath(); FORMEN[form](c, s); c.lineJoin = c.lineCap = "round";
  const zug = (f, w) => { c.lineWidth = w; c.strokeStyle = f; c.stroke(); };
  if (LINIE[form]) { zug(tusche, 3 + lw * 2); zug(col, 3); return; }
  if (HOHL[form]) {
    c.fillStyle = "rgba(220,255,255,.3)"; c.fill(); zug(tusche, 2 + lw); zug(col, 2);
    c.beginPath(); c.arc(-s * 0.22, -s * 0.24, s * 0.17, 0, TAU); c.fillStyle = "#fff"; c.fill(); return;
  }
  zug(tusche, lw * 2); c.fillStyle = col; c.fill();
}

/** Fliegende Brocken. neu() wirft einen, der hoch Einheiten steigt und weit Einheiten fliegt, bis er auf y1 liegt
 *  (g negativ: er steigt gleichmäßig und zerplatzt oben) */
export function wurf(max) {
  const l = [];
  return {
    l, leer() { l.length = 0; },
    neu({ x, y, weit, hoch, g, y1 = y, ...o }) {
      const steigt = g < 0, vy = steigt ? -zufall(15, 110) : -Math.sqrt(2 * g * hoch), flug = steigt ? hoch / 60 : -2 * vy / g;
      if (l.length >= max) l.shift();
      l.push({ x, y, vx: weit / flug, vy, g, y1, rot: zufall(0, TAU), vr: zufall(-6, 6) / Math.max(0.5, flug), t: 0, dur: flug * 1.15 + (steigt ? 0 : 0.12), ...o });
    },
    tick(dt) {
      for (let i = l.length - 1; i >= 0; i--) {
        const p = l[i]; p.t += dt; if (p.t >= p.dur) { l.splice(i, 1); continue; }
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.g < 0) p.vx *= Math.max(0, 1 - 2 * dt);
        if (p.y > p.y1 && p.vy > 0) { p.y = p.y1; p.vy *= -0.2; p.vx *= 0.4; p.vr = 0; }
      }
    },
    mal(c) {
      for (const p of l) {
        const rest = 1 - p.t / p.dur;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); brocken(c, p.form, p.s * Math.min(1, rest * 4), p.col, p.tusche); c.restore();
      }
    },
  };
}
