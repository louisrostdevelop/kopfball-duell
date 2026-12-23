// Rahmen „Steuerrad“: drei Skizzen. Alle Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, shade, circ } from "/js/ui/render/paint.js";

const HOLZ = "#b8692e", HELL = "#e39a52", MESSING = "#ffc83d", TAU_F = "#f6e2b3", ROT = "#ff4d4d", STAHL = "#4f74c9";
const S = t => (t === undefined ? 0.9 : t);
/** Einheitsraum: 1 = r; ruft fn(c, l) mit Konturbreite l auf */
const raum = (ctx, x, y, r, lw, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(r, r); fn(ctx, lw / r); ctx.restore(); };
const ink = (c, l) => { c.lineWidth = l; c.strokeStyle = INK; c.stroke(); };
/** weißer Sticker-Rand und Kontur unter einer Gruppe von Formen */
const rand = (c, l, formen) => { for (const [w, col] of [[l * 4.6, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };
const band = (c, a, b) => { c.beginPath(); c.arc(0, 0, b, 0, TAU); c.moveTo(a, 0); c.arc(0, 0, a, 0, TAU, true); };
const verlauf = (c, R, col, hoch = 0.45, tief = -0.35) => { const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, shade(col, hoch)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, tief)); return g; };
/** gedrechselter Griff entlang +x von a bis b, halbe Breite w */
const griff = (a, b, w) => c => { const d = b - a; c.beginPath(); c.moveTo(a, -w * 0.62); c.quadraticCurveTo(a + d * 0.3, -w * 0.4, a + d * 0.42, -w * 0.85); c.bezierCurveTo(a + d * 0.62, -w * 1.35, b, -w * 1.2, b, 0); c.bezierCurveTo(b, w * 1.2, a + d * 0.62, w * 1.35, a + d * 0.42, w * 0.85); c.quadraticCurveTo(a + d * 0.3, w * 0.4, a, w * 0.62); c.closePath(); };
const gedreht = (a, f) => c => { c.save(); c.rotate(a); f(c); c.restore(); };
function griffe(c, l, n, rot, a, b, w, koenig = true) {
  const f = griff(a, b, w);
  for (let k = 0; k < n; k++) {
    const w0 = rot + k * TAU / n - Math.PI / 2, rotk = koenig && k === 0; c.save(); c.rotate(w0); f(c); c.fillStyle = rotk ? ROT : HOLZ; c.fill();
    // Licht kommt fest von oben links, egal wie das Rad steht
    const li = Math.sin(w0 + Math.PI / 4 + Math.PI) > 0 ? 1 : -1; c.save(); c.clip(); c.fillStyle = rotk ? shade(ROT, -0.28) : shade(HOLZ, -0.28); c.fillRect(a, li > 0 ? -w * 2 : w * 0.35, b - a, w * 1.65); c.restore();
    c.beginPath(); c.moveTo(a + (b - a) * 0.58, li * w * 0.42); c.lineTo(a + (b - a) * 0.8, li * w * 0.42); c.lineWidth = w * 0.36; c.strokeStyle = rotk ? "#ffc2b8" : "#ffd29a"; c.stroke();
    f(c); ink(c, l); c.restore();
  }
}
/** Felge: Messing innen, Holz mit Fugen und Messing-Nieten */
function felge(c, l, n, rot, a, b) {
  const m = a + (b - a) * 0.3;
  band(c, a, b); c.fillStyle = verlauf(c, b, HOLZ); c.fill();
  c.save(); band(c, m, b); c.clip(); c.lineWidth = (b - a) * 0.16;
  c.strokeStyle = "rgba(255,226,170,.75)"; c.beginPath(); c.arc(0, 0, b - (b - a) * 0.2, Math.PI * 1.04, Math.PI * 1.62); c.stroke();
  for (let k = 0; k < n; k++) { const w = rot + (k + 0.5) * TAU / n - Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(w) * m, Math.sin(w) * m); c.lineTo(Math.cos(w) * b, Math.sin(w) * b); ink(c, l * 0.8); }
  c.restore();
  band(c, a, m); c.fillStyle = verlauf(c, m, MESSING, 0.6, -0.3); c.fill();
  circ(c, 0, 0, a); ink(c, l); circ(c, 0, 0, m); ink(c, l * 0.8); circ(c, 0, 0, b); ink(c, l);
  for (let k = 0; k < n; k++) { c.save(); c.rotate(rot + k * TAU / n - Math.PI / 2); c.beginPath(); c.roundRect(m - 0.015, -0.085, b - m + 0.05, 0.17, 0.035); c.fillStyle = MESSING; c.fill(); ink(c, l * 0.8); c.restore(); }
}
/** Tau entlang einer Punktliste */
function tau(c, l, p, w, weiss = true) {
  const weg = () => { c.beginPath(); p.forEach(([a, b]) => c.lineTo(a, b)); };
  for (const [b, col] of [...(weiss ? [[w + l * 4.6, "#fff"]] : []), [w + l * 2, INK], [w, TAU_F]]) { weg(); c.lineWidth = b; c.strokeStyle = col; c.stroke(); }
  let rest = 0; c.lineWidth = w * 0.2; c.strokeStyle = "#a8742f";
  for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], d = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / d, uy = (by - ay) / d; let s = w * 0.85 - rest; for (; s < d; s += w * 0.85) { const X = ax + ux * s, Y = ay + uy * s, q = w * 0.36; c.beginPath(); c.moveTo(X - ux * q * 0.8 - uy * q, Y - uy * q * 0.8 + ux * q); c.lineTo(X + ux * q * 0.8 + uy * q, Y + uy * q * 0.8 - ux * q); c.stroke(); } rest = d - (s - w * 0.85); }
}
const kurve = (a, m, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * u * v * m[0] + u * u * b[0], v * v * a[1] + 2 * u * v * m[1] + u * u * b[1]]; });
/** kleiner Anker, Öse bei 0/0, Höhe h nach unten */
function anker(c, l, h, col = STAHL) {
  const ring = c => circ(c, 0, 0.02 * h, 0.11 * h);
  const form = c => {
    c.beginPath(); c.moveTo(-0.085 * h, 0.12 * h); c.lineTo(0.085 * h, 0.12 * h); c.lineTo(0.085 * h, 0.2 * h); c.lineTo(0.27 * h, 0.2 * h); c.lineTo(0.27 * h, 0.34 * h); c.lineTo(0.085 * h, 0.34 * h); c.lineTo(0.085 * h, 0.77 * h);
    c.quadraticCurveTo(0.27 * h, 0.75 * h, 0.33 * h, 0.62 * h); c.lineTo(0.24 * h, 0.6 * h); c.lineTo(0.46 * h, 0.4 * h); c.lineTo(0.53 * h, 0.7 * h); c.lineTo(0.45 * h, 0.67 * h); c.quadraticCurveTo(0.3 * h, 0.98 * h, 0, h);
    c.quadraticCurveTo(-0.3 * h, 0.98 * h, -0.45 * h, 0.67 * h); c.lineTo(-0.53 * h, 0.7 * h); c.lineTo(-0.46 * h, 0.4 * h); c.lineTo(-0.24 * h, 0.6 * h); c.lineTo(-0.33 * h, 0.62 * h); c.quadraticCurveTo(-0.27 * h, 0.75 * h, -0.085 * h, 0.77 * h);
    c.lineTo(-0.085 * h, 0.34 * h); c.lineTo(-0.27 * h, 0.34 * h); c.lineTo(-0.27 * h, 0.2 * h); c.lineTo(-0.085 * h, 0.2 * h); c.closePath();
  };
  rand(c, l, [ring, form]); ring(c); c.lineWidth = 0.09 * h + l * 2; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.09 * h; c.strokeStyle = MESSING; c.stroke();
  form(c); const g = c.createLinearGradient(-0.5 * h, 0, 0.5 * h, h); g.addColorStop(0, shade(col, 0.45)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.3)); c.fillStyle = g; c.fill(); ink(c, l);
}
/** Ausschlag mit kurzem Halt an den Enden, wie von Hand gesteuert */
const steuern = p => { const s = Math.sin(p); return s * (1.5 - 0.5 * s * s); };
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];

export const varianten = [
  { idee: "Steuerrad, der Anker schaukelt am Tau mit",
    draw(ctx, f, x, y, r, t, lw, L) {
      const p = S(t) * 1.05, rot = 0.42 * steuern(p), n = 8;
      raum(ctx, x, y, r, lw, (c, l) => {
        if (L === "back") {
          const g = griff(1.16, 1.53, 0.135), al = Array.from({ length: n }, (_, k) => gedreht(rot + k * TAU / n - Math.PI / 2, g));
          rand(c, l, [...al, c => circ(c, 0, 0, 1.25)]); griffe(c, l, n, rot, 1.16, 1.53, 0.135); felge(c, l, n, rot, 0.97, 1.25); return;
        }
        // Tau hängt an zwei Griffen, die mitdrehen; der Anker schwingt nach
        const a = auf(rot + Math.PI / 2 + TAU / 8 * 1.12, 1.16), b = auf(rot + Math.PI / 2 - TAU / 8 * 1.12, 1.16), kn = [0.1 * Math.cos(p - 0.7), 0.99], sch = 0.32 * Math.cos(p - 0.9);
        tau(c, l, [...kurve(a, [a[0] * 0.6, 1.2], kn), ...kurve(kn, [b[0] * 0.6, 1.2], b).slice(1)], 0.085);
        for (const q of [a, b]) { circ(c, q[0], q[1], 0.085); c.fillStyle = MESSING; c.fill(); ink(c, l); circ(c, q[0] - 0.025, q[1] - 0.025, 0.026); c.fillStyle = "#fff"; c.fill(); }
        c.translate(kn[0], kn[1]); c.rotate(sch); anker(c, l * 0.85, 0.56, "#6f9dff");
      });
    } },

  { idee: "Steuerrad im Wellengang, Griffe tauchen ein",
    draw(ctx, f, x, y, r, t, lw, L) {
      const z = S(t), p = z * 0.95, rot = 0.55 * steuern(p), n = 6;
      const kamm = (ph, h, y0) => { const q = []; for (let i = 0; i <= 28; i++) { const u = -1 + i / 14; q.push([u, y0 - 0.2 * u * u + h * Math.sin(u * 7.5 + ph)]); } return q; };
      // Wasserschale: Wellenkamm oben, runder Bauch unten
      const schale = (ph, h, y0, R) => c => { const q = kamm(ph, h, y0).map(([u, v]) => [u * 1.3, v]); c.beginPath(); q.forEach(([a, b]) => c.lineTo(a, b)); const w1 = Math.atan2(q[28][1], q[28][0]), w0 = Math.atan2(q[0][1], q[0][0]); c.arc(0, 0, R, w1, w0); c.closePath(); };
      raum(ctx, x, y, r, lw, (c, l) => {
        const hin = schale(-z * 1.7 + 2, 0.05, 0.86, 1.46), vor = schale(z * 2.1, 0.055, 1.0, 1.46);
        if (L === "back") {
          const g = griff(1.14, 1.5, 0.15), al = Array.from({ length: n }, (_, k) => gedreht(rot + k * TAU / n - Math.PI / 2, g));
          rand(c, l, [...al, c => circ(c, 0, 0, 1.24)]); griffe(c, l, n, rot, 1.14, 1.5, 0.15); felge(c, l, n, rot, 0.96, 1.24); return;
        }
        rand(c, l, [hin]); hin(c); c.fillStyle = "#1c78d6"; c.fill(); ink(c, l);
        // Tau läuft vom Rad zum Anker unter Wasser
        const a = auf(rot * 0.5 + Math.PI * 0.86, 1.1); tau(c, l, kurve(a, [-0.95, 1.15], [-0.38, 0.93]), 0.08, false);
        c.save(); hin(c); c.clip(); c.translate(-0.36, 0.9); c.rotate(-0.3 + 0.14 * Math.sin(p * 2)); anker(c, l * 0.8, 0.52, "#ffd766"); c.restore();
        c.save(); hin(c); c.clip(); vor(c); c.fillStyle = "rgba(56,190,255,.4)"; c.fill();
        c.beginPath(); kamm(z * 2.1, 0.055, 1.0).forEach(([u, v]) => c.lineTo(u * 1.3, v)); c.lineWidth = 0.06; c.strokeStyle = "#d9f6ff"; c.stroke();
        for (let k = 0; k < 4; k++) { const u = (z * 0.45 + k * 0.27) % 1; circ(c, 0.15 + k * 0.17 + 0.04 * Math.sin(z * 3 + k), 1.4 - u * 0.4, 0.035 + 0.012 * (k % 3)); c.fillStyle = `rgba(255,255,255,${0.85 * Math.sin(u * Math.PI)})`; c.fill(); }
        c.restore(); hin(c); ink(c, l);
        c.beginPath(); kamm(-z * 1.7 + 2, 0.05, 0.9).slice(2, 27).forEach(([u, v]) => c.lineTo(u * 1.3, v)); c.lineWidth = 0.055; c.strokeStyle = "#fff"; c.stroke();
        // Spritzer auf der Seite, zu der das Rad gerade dreht
        const v = Math.cos(p), sd = v > 0 ? 1 : -1, kr = Math.min(1, Math.abs(v) * 1.3);
        for (let k = 0; k < 3; k++) { const u = (z * 1.1 + k / 3) % 1, g = kr * Math.sin(u * Math.PI); if (g < 0.15) continue; const X = sd * (1.12 + 0.2 * u - k * 0.05), Y = 0.62 - 1.3 * u * (1 - u) - k * 0.03; circ(c, X, Y, 0.062 * g); c.fillStyle = "#6fd6ff"; c.fill(); ink(c, l * 0.8); }
      });
    } },

  { idee: "Großer Anker trägt das Rad, es klickt weiter",
    draw(ctx, f, x, y, r, t, lw, L) {
      const z = S(t), n = 8, sch = TAU / n;
      // Rad rastet: drei Klicks hin, drei zurück, mit kleinem Überschwinger
      const zahl = u => { const k = Math.floor(u), q = u - k, e = Math.min(1, q / 0.45); return k + e * e * (3 - 2 * e) + 0.16 * Math.sin(Math.min(1, Math.max(0, (q - 0.3) / 0.5)) * Math.PI) * (q > 0.3 ? 1 : 0); };
      const u = (z * 1.25) % 6, rot = (u < 3 ? zahl(u) : 6 - zahl(u)) * sch - sch * 1.5;
      const arm = c => { // Bogen, an den Enden je eine große Schaufel mit Spitze nach oben
        const o = 0.42; c.beginPath(); c.arc(0, 0, 1.5, o, Math.PI - o);
        for (const v of [-1, 1]) { const P = (w, R) => (v < 0 ? auf(Math.PI - w, R) : auf(w, R)), q = [P(o - 0.02, 1.56), P(-0.13, 1.45), P(o + 0.06, 1.0)]; if (v < 0) { c.lineTo(...q[0]); c.lineTo(...q[1]); c.lineTo(...q[2]); c.lineTo(...P(o + 0.05, 1.24)); c.quadraticCurveTo(-0.62, 1.12, 0, 1.24); c.quadraticCurveTo(0.62, 1.12, ...auf(o + 0.05, 1.24)); } else { c.lineTo(...q[2]); c.lineTo(...q[1]); c.lineTo(...q[0]); } } c.closePath(); };
      const stock = c => { c.beginPath(); c.roundRect(-0.6, -1.26, 1.2, 0.18, 0.08); }, schaft = c => { c.beginPath(); c.roundRect(-0.12, -1.33, 0.24, 0.42, 0.05); }, oese = c => circ(c, 0, -1.37, 0.12);
      raum(ctx, x, y, r, lw, (c, l) => {
        if (L === "back") {
          const g = griff(1.06, 1.34, 0.1), al = Array.from({ length: n }, (_, k) => gedreht(rot + k * sch - Math.PI / 2, g));
          rand(c, l, [arm, ...al, c => circ(c, 0, 0, 1.16)]);
          arm(c); c.fillStyle = verlauf(c, 1.4, "#5b8cff", 0.5, -0.35); c.fill(); ink(c, l);
          c.beginPath(); c.arc(0, 0, 1.4, Math.PI * 0.6, Math.PI * 0.82); c.lineWidth = 0.055; c.strokeStyle = "rgba(255,255,255,.75)"; c.stroke();
          griffe(c, l, n, rot, 1.06, 1.34, 0.1); felge(c, l, n, rot, 0.93, 1.16); return;
        }
        // Ankerkopf sitzt vor den Haaren, das Tau hängt von der Öse über den Stock und weht
        const w = 0.07 * Math.sin(z * 1.8), v = 0.07 * Math.sin(z * 1.8 - 0.8);
        rand(c, l, [stock, schaft]); for (const [b, col] of [[0.09 + l * 5, "#fff"], [0.09 + l * 2, INK], [0.09, MESSING]]) { oese(c); c.lineWidth = b; c.strokeStyle = col; c.stroke(); }
        for (const q of [schaft, stock]) { q(c); c.fillStyle = verlauf(c, 1.4, "#5b8cff", 0.3, -0.5); c.fill(); ink(c, l); }
        for (const X of [-0.6, 0.6]) { circ(c, X, -1.17, 0.12); c.fillStyle = MESSING; c.fill(); ink(c, l); circ(c, X - 0.035, -1.21, 0.034); c.fillStyle = "#fff"; c.fill(); }
        tau(c, l, kurve([0.12, -1.38], [0.56, -1.5], [0.86, -1.18 + w * 0.4], 10).concat(kurve([0.86, -1.18 + w * 0.4], [1.02, -1.0], [1.14 + w, -0.7 + v], 8).slice(1)), 0.09);
        circ(c, 1.14 + w, -0.7 + v, 0.08); c.fillStyle = ROT; c.fill(); ink(c, l);
      });
    } },
];
