// Rahmen „Steuerrad“: Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, shade, circ } from "/js/ui/render/paint.js";

const HOLZ = "#d9853a", GOLD = "#ffc93c", SEIL = "#fbe3a6", ROT = "#ff4757", N = 8, INNEN = 0.91, AUSSEN = 1.29;
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];
const malen = (c, form, farbe, l) => { form(c); c.fillStyle = farbe; c.fill(); if (l) { c.lineWidth = l; c.strokeStyle = INK; c.stroke(); } };
const linie = (c, b, farbe) => { c.lineWidth = b; c.strokeStyle = farbe; c.stroke(); };
/** weißer Sticker-Rand und Kontur unter einer Gruppe von Formen */
const rand = (c, l, formen) => { for (const [b, farbe] of [[l * 4.6, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); linie(c, b, farbe); } };
const schraeg = (c, R, col) => { const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, shade(col, 0.42)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.25)); return g; };
/** Ausschlag mit kurzem Halt an den Enden, wie von Hand gesteuert */
const steuern = p => { const s = Math.sin(p); return s * (1.5 - 0.5 * s * s); };

// ---------- Rad ----------
/** gedrechselter Griff entlang +x: Hals, dann runder Knauf */
const griff = c => { c.beginPath(); c.moveTo(1.24, -0.1); c.quadraticCurveTo(1.34, -0.035, 1.37, -0.09); c.bezierCurveTo(1.41, -0.19, 1.55, -0.17, 1.55, 0); c.bezierCurveTo(1.55, 0.17, 1.41, 0.19, 1.37, 0.09); c.quadraticCurveTo(1.34, 0.035, 1.24, 0.1); c.closePath(); };
const manschette = c => { c.beginPath(); c.roundRect(1.2, -0.135, 0.14, 0.27, 0.04); };
const speiche = c => { c.beginPath(); c.roundRect(0.98, -0.075, 0.24, 0.15, 0.03); };
function rad(c, l, rot) {
  const jeder = (fn, versatz = 0) => { for (let k = 0; k < N; k++) { const w = rot + (k + versatz) * TAU / N - Math.PI / 2; c.save(); c.rotate(w); fn(k, w); c.restore(); } };
  for (const [b, farbe] of [[l * 4.6, "#fff"], [l * 2, INK]]) { jeder(() => { griff(c); linie(c, b, farbe); manschette(c); linie(c, b, farbe); }); circ(c, 0, 0, AUSSEN); linie(c, b, farbe); }
  jeder((k, w) => {
    const col = k ? HOLZ : ROT, licht = Math.sin(w - Math.PI * 0.75) > 0 ? 1 : -1; // Licht bleibt oben links, egal wie das Rad steht
    malen(c, griff, col); c.save(); c.clip(); c.fillStyle = shade(col, -0.25); c.fillRect(1.2, licht > 0 ? -0.2 : 0.06, 0.4, 0.14); c.restore();
    griff(c); linie(c, l, INK); c.beginPath(); c.ellipse(1.45, licht * 0.065, 0.045, 0.028, 0, 0, TAU); c.fillStyle = shade(col, 0.7); c.fill();
  });
  malen(c, c => { circ(c, 0, 0, AUSSEN); c.moveTo(INNEN, 0); c.arc(0, 0, INNEN, 0, TAU, true); }, schraeg(c, AUSSEN, HOLZ), l);
  c.lineCap = "butt"; circ(c, 0, 0, 1.245); linie(c, 0.05, shade(HOLZ, -0.22));
  c.beginPath(); c.arc(0, 0, 1.235, Math.PI * 0.98, Math.PI * 1.7); linie(c, 0.055, "#ffe3ae");
  jeder(() => { c.beginPath(); c.moveTo(INNEN, 0); c.lineTo(AUSSEN, 0); linie(c, l * 0.9, INK); }, 0.5);
  circ(c, 0, 0, 0.965); linie(c, 0.085 + l * 1.6, INK); circ(c, 0, 0, 0.965); linie(c, 0.085, GOLD);
  jeder(() => { malen(c, speiche, shade(HOLZ, 0.3), l * 0.8); malen(c, manschette, GOLD, l); c.fillStyle = "#fff3bf"; c.fillRect(1.235, -0.09, 0.03, 0.18); });
  c.lineCap = "round";
}

// ---------- Welle, Tau, Anker ----------
/** schmale Wassersichel ganz unten, Kamm läuft durch */
function kamm(c, z, tief = 0) { for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; c.lineTo(u * 1.2, 1.1 - 0.17 * u * u + tief + 0.04 * Math.sin(u * 8 - z * 2.2)); } }
const sichel = (z, tief) => c => { c.beginPath(); kamm(c, z, tief); c.arc(0, 0, 1.53, 0.66, Math.PI - 0.66); c.closePath(); };
function welle(c, l, z) {
  const w = sichel(z, 0); rand(c, l, [w]); malen(c, w, "#2f9bff"); c.save(); c.clip();
  malen(c, sichel(z * 0.7 + 2, 0.17), "#1668d8"); c.beginPath(); kamm(c, z, 0.03); linie(c, 0.07, "#fff"); c.restore(); w(c); linie(c, l, INK);
}
/** gedrehtes Tau entlang einer Bezier-Kurve [a, m, n, b] */
function tau(c, l, [a, m, n, b], d, windungen) {
  for (const [q, farbe] of [[d + l * 4.6, "#fff"], [d + l * 2, INK], [d, SEIL]]) { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...m, ...n, ...b); linie(c, q, farbe); }
  const ort = (u, i) => (1 - u) ** 3 * a[i] + 3 * u * (1 - u) ** 2 * m[i] + 3 * u * u * (1 - u) * n[i] + u ** 3 * b[i];
  c.beginPath(); for (let k = 1; k < windungen; k++) { const u = k / windungen, X = ort(u, 0), Y = ort(u, 1), w = Math.atan2(ort(u + 0.02, 1) - Y, ort(u + 0.02, 0) - X) + 0.95, [p, q] = auf(w, d * 0.46); c.moveTo(X - p, Y - q); c.lineTo(X + p, Y + q); } linie(c, d * 0.19, "#b9772c");
}
/** ein Schlag Tau quer über den Kranz */
const schlag = (c, l, w) => { for (const [b, farbe] of [[0.1 + l * 1.6, INK], [0.1, SEIL]]) { c.beginPath(); c.moveTo(...auf(w - 0.03, 0.94)); c.lineTo(...auf(w + 0.03, 1.29)); linie(c, b, farbe); } };
const oese = c => circ(c, 0, 0, 0.085);
const ankerForm = c => {
  c.beginPath(); c.moveTo(-0.06, 0.08); for (const [p, q] of [[0.06, 0.08], [0.06, 0.13], [0.2, 0.13], [0.2, 0.235], [0.06, 0.235], [0.06, 0.46]]) c.lineTo(p, q);
  c.quadraticCurveTo(0.19, 0.45, 0.24, 0.36); c.lineTo(0.16, 0.34); c.lineTo(0.345, 0.18); c.lineTo(0.41, 0.42); c.lineTo(0.35, 0.4); c.quadraticCurveTo(0.24, 0.62, 0, 0.64);
  c.quadraticCurveTo(-0.24, 0.62, -0.35, 0.4); c.lineTo(-0.41, 0.42); c.lineTo(-0.345, 0.18); c.lineTo(-0.16, 0.34); c.lineTo(-0.24, 0.36); c.quadraticCurveTo(-0.19, 0.45, -0.06, 0.46); c.lineTo(-0.06, 0.235); c.lineTo(-0.2, 0.235); c.lineTo(-0.2, 0.13); c.lineTo(-0.06, 0.13); c.closePath();
};
function anker(c, l) {
  rand(c, l, [oese, ankerForm]); oese(c); linie(c, 0.06 + l * 2, INK); oese(c); linie(c, 0.06, "#fff0b0");
  malen(c, ankerForm, GOLD); c.save(); c.clip(); c.translate(0.035, 0.05); c.beginPath(); c.moveTo(-0.36, 0.38); c.quadraticCurveTo(-0.2, 0.6, 0, 0.6); c.quadraticCurveTo(0.24, 0.58, 0.36, 0.36); linie(c, 0.07, "#f08a24"); c.restore();
  ankerForm(c); linie(c, l, INK); c.beginPath(); c.moveTo(-0.015, 0.17); c.lineTo(-0.015, 0.4); linie(c, 0.035, "#fffbe0");
}

export const varianten = [
  { idee: "Steuerrad über der Welle, der goldene Anker schaukelt am Tau mit",
    draw(ctx, f, x, y, r, t, lw, layer) {
      const z = t ?? 0.9, p = z * 1.05, rot = 0.4 * steuern(p), l = Math.min(lw / r, 0.062), h = [0.06 * Math.cos(p - 0.7), 0.95];
      ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineJoin = ctx.lineCap = "round";
      if (layer === "back") {
        // was unter die Wasserlinie taucht, verschwindet hinter der Welle
        ctx.beginPath(); ctx.rect(-2, -2, 4, 3.15); ctx.clip(); rad(ctx, l, rot);
        const w = rot * 0.8 + 2.72, k = auf(w, 1.13), ende = [k[0] - 0.17 + 0.05 * Math.sin(p * 2 - 1), k[1] + 0.36];
        tau(ctx, l, [k, [k[0] - 0.14, k[1] + 0.06], [ende[0], ende[1] - 0.15], ende], 0.1, 5);
        circ(ctx, ...ende, 0.075); ctx.fillStyle = ROT; ctx.fill(); linie(ctx, l, INK);
        tau(ctx, l * 0.5, [k, [k[0] + 0.05, k[1] + 0.35], [-0.6, 1.12], h], 0.12, 13);
        for (const v of [-0.1, 0, 0.1]) schlag(ctx, l, w + v); // drei Schläge um den Kranz
      } else { welle(ctx, l, z); ctx.translate(...h); ctx.rotate(0.26 * Math.cos(p - 0.9)); ctx.scale(0.93, 0.93); anker(ctx, l * 0.9); }
      ctx.restore();
    } },
];
