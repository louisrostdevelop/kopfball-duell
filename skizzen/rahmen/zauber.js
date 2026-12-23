// Rahmen "Zauberbuch": offenes Buch, Sterne und Funken als Ring, Mondsichel. Gezeichnet in Einheiten von r (Avatar = 1).
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const V = "#6a35d9", VD = "#3a1a8c", G = "#ffcb2b", SEITE = "#fff6dc", { sin, cos, PI, max, min } = Math;
const raum = (c, x, y, r, lw, fn) => { c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(min(0.085, lw / r), r < 26); c.restore(); };
const linie = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Teile als ein Sticker: weißer Rand, gemeinsame Kontur, Flächen */
function sticker(c, w, teile) {
  for (const [p] of teile) { p(); linie(c, w * 3.6, "#fff"); }
  for (const [p] of teile) { p(); linie(c, w * 1.9); }
  for (const [p, f] of teile) { p(); c.fillStyle = f; c.fill(); }
}
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
const ringP = (c, a, b) => { c.beginPath(); c.arc(0, 0, b, 0, TAU); c.arc(0, 0, a, TAU, 0, true); c.closePath(); };
function nachtring(c, a, b, w) {
  circ(c, 0, 0, b + w * 1.6); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, b + w * 0.6); c.fillStyle = INK; c.fill();
  ringP(c, a, b); c.fillStyle = verlauf(c, -b, -b, b, b, "#a06bff", V, VD); c.fill();
  c.beginPath(); c.arc(0, 0, b - (b - a) * 0.28, PI * 1.08, PI * 1.42); linie(c, (b - a) * 0.2, "rgba(255,255,255,.55)");
  circ(c, 0, 0, a); linie(c, w);
}
function sternP(c, x, y, s, rot = 0, n = 5, q = 0.5) { c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot - PI / 2 + k * PI / n, d = k % 2 ? s * q : s; c.lineTo(x + cos(a) * d, y + sin(a) * d); } c.closePath(); }
function stern(c, x, y, s, rot, w, col = G) { if (s < 0.02) return; const p = () => sternP(c, x, y, s, rot); p(); linie(c, w * 2.1); p(); c.fillStyle = col; c.fill(); if (s > 0.1) { circ(c, x - s * 0.18, y - s * 0.2, s * 0.17); c.fillStyle = "rgba(255,255,255,.9)"; c.fill(); } }
function funke(c, x, y, s, col = "#fff6b0") { if (s < 0.015) return; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fillStyle = col; c.fill(); }
/** Mondsichel: Außenkreis R, Ausschnitt q um d nach +x versetzt */
function sichelP(c, R, d, q) { const a = Math.acos((R * R + d * d - q * q) / (2 * d * R)), b = Math.atan2(R * sin(a), R * cos(a) - d); c.beginPath(); c.arc(0, 0, R, a, TAU - a); c.arc(d, 0, q, -b, b, true); c.closePath(); }
const schlaf = (c, x, y, s, w) => { c.beginPath(); c.arc(x, y, s, 0.15 * PI, 0.85 * PI); linie(c, w); };

/** Aufgeschlagenes Buch, Mitte Falz 0/0, halbe Breite b; auf = Seitenflug 0..1, fl = Flügelschlag */
function buch(c, b, w, t, klein, fl = 0) {
  const h = b * 0.46, H = b * 0.2 + fl * b;
  const seite = (s, off, col) => [() => { c.beginPath(); c.moveTo(0, off); c.bezierCurveTo(s * b * 0.25, off - h * 0.42, s * b * 0.65, off - h * 0.3 - H * 0.5, s * b * 0.95, off - H); c.lineTo(s * b * 0.95, off - H + h); c.bezierCurveTo(s * b * 0.65, off + h * 0.7 - H * 0.5, s * b * 0.25, off + h * 0.58, 0, off + h); c.closePath(); }, col];
  const deckel = s => [() => { c.beginPath(); c.moveTo(0, h * 0.25); c.lineTo(s * b * 1.06, h * 0.08 - H); c.lineTo(s * b * 1.06, h * 1.2 - H); c.quadraticCurveTo(s * b * 0.45, h * 0.98, 0, h * 1.32); c.closePath(); }, s < 0 ? V : shade(V, -0.18)];
  sticker(c, w, [deckel(-1), deckel(1), seite(-1, 0, SEITE), seite(1, 0, "#f3e2b4")]);
  for (const s of [-1, 1]) { // goldene Ecken
    c.beginPath(); c.moveTo(s * b * 1.06, h * 1.2 - H); c.lineTo(s * b * 0.82, h * 1.14 - H * 0.8); c.lineTo(s * b * 1.06, h * 0.86 - H); c.closePath(); c.fillStyle = G; c.fill(); linie(c, w * 0.5);
    seite(s, 0)[0](); linie(c, w * 0.75);
  }
  if (!klein) {
    c.save(); c.translate(-b * 0.5, h * 0.18 - H * 0.35); c.rotate(-0.1); sternP(c, 0, h * 0.1, h * 0.3); c.fillStyle = "#b28cff"; c.fill(); c.restore();
    for (let k = 0; k < 3; k++) { const y = h * (0.12 + k * 0.24); c.beginPath(); c.moveTo(b * 0.2, y - h * 0.12); c.quadraticCurveTo(b * 0.5, y - h * 0.24 - H * 0.3, b * (k === 2 ? 0.6 : 0.8), y - H * (k === 2 ? 0.55 : 0.75) - h * 0.04); linie(c, 0.034, "#c9a4e8"); }
  }
  // eine Seite blättert von rechts nach links
  const p = ((t * 0.42) % 1) * 1.7; if (p > 0 && p < 1) {
    const a = p * p * (3 - 2 * p) * PI, ex = cos(a) * b * 0.93, ey = -sin(a) * b * 0.42 - H * Math.abs(cos(a));
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(ex * 0.35, ey * 0.75 - h * 0.3, ex, ey); c.lineTo(ex, ey + h); c.quadraticCurveTo(ex * 0.35, ey * 0.75 + h * 0.7, 0, h); c.closePath();
    c.fillStyle = a < PI / 2 ? "#fffaf0" : "#efe0ff"; c.fill(); linie(c, w * 0.75);
  }
}

const A = {
  idee: "Sterne steigen aus dem Buch und ziehen als Ring herum",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.95;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx;
      if (L === "back") {
        nachtring(c, 1, 1.24, w);
        if (!klein) for (let k = 0; k < 14; k++) { const a = k * TAU / 14 + z * 0.12, tw = 0.5 + 0.5 * sin(z * 2.4 + k * 2.3); c.globalAlpha = 0.35 + tw * 0.65; circ(c, cos(a) * (1.07 + (k % 3) * 0.05), sin(a) * (1.07 + (k % 3) * 0.05), 0.018 + 0.01 * (k % 2)); c.fillStyle = "#fff"; c.fill(); } c.globalAlpha = 1;
        return;
      }
      // Sternenstrom: links aus dem Buch, einmal herum, rechts wieder hinein
      const n = klein ? 7 : 9;
      for (let k = 0; k < n; k++) {
        const u = ((k + z * 0.55) % n) / n, a = PI / 2 + 0.72 + u * (TAU - 1.44), R = 1.2 + 0.07 * sin(u * 14), s = (k % 3 ? (k % 3 === 1 ? 0.135 : 0.1) : 0.175) * min(1, u * 9, (1 - u) * 9) * (1 + 0.1 * sin(z * 4 + k));
        for (let j = 1; j < 4 && !klein; j++) { const b = a - 0.085 * j - 0.06; circ(c, cos(b) * (R + 0.03 * sin(j * 2 + k)), sin(b) * (R + 0.03 * sin(j * 2 + k)), s * (0.3 - j * 0.06)); c.fillStyle = j % 2 ? "#fff1a8" : "#ff9df0"; c.fill(); }
        if (Math.abs(a - PI * 1.5) > 0.3) stern(c, cos(a) * R, sin(a) * R, s, z * 0.8 + k, w * 0.8, k % 3 === 1 ? "#ffe27a" : k % 3 ? "#ff8fe0" : G);
      }
      // Mond wiegt sich schlafend
      c.save(); c.translate(0, -1.22); c.rotate(-0.45 + sin(z * 1.5) * 0.12);
      const m = () => sichelP(c, 0.31, 0.17, 0.25); sticker(c, w, [[m, verlauf(c, -0.3, -0.3, 0.1, 0.3, "#fff6b0", G, "#f0a000")]]);
      if (!klein) schlaf(c, -0.185, -0.03, 0.045, 0.035); c.restore();
      // Buch mit Lichtschein
      c.save(); c.translate(0, 1.13); const g = c.createRadialGradient(0, 0.05, 0, 0, 0.05, 0.55); g.addColorStop(0, "rgba(255,226,122,.85)"); g.addColorStop(1, "rgba(255,226,122,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(0, -0.08, 0.6, 0.2 + 0.02 * sin(z * 3), 0, 0, TAU); c.fill();
      buch(c, 0.72, w, z, klein); c.restore();
      for (let k = 0; k < 4 && !klein; k++) { const u = (z * 0.5 + k / 4) % 1; funke(c, (k - 1.5) * 0.3 + sin(z * 2 + k) * 0.04, 1.12 - u * 0.24, 0.1 * sin(u * PI)); }
    });
  },
};

const B = {
  idee: "Der Mond ist der Ring, das Buch flattert wie ein Vogel",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.95;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx;
      if (L === "back") {
        nachtring(c, 1, 1.17, w);
        c.save(); c.rotate(PI * 0.79 - PI + sin(z * 0.9) * 0.05); c.translate(-0.28, 0);
        const m = () => sichelP(c, 1.23, 0.28, 1.0); sticker(c, w, [[m, verlauf(c, -1.1, 0.7, 0.2, -0.9, "#fff3a0", G, "#f2a200")]]);
        c.beginPath(); c.arc(0, 0, 1.13, PI * 1.12, PI * 1.38); linie(c, 0.07, "rgba(255,255,255,.75)");
        c.restore(); return;
      }
      // Mondgesicht im dicken Teil: schläft, blinzelt kurz
      c.save(); c.rotate(sin(z * 0.9) * 0.05); c.translate(-0.99, 0.79); c.rotate(-0.42);
      const auf = z % 4 > 3.1; for (const s of [-1, 1]) { if (auf) { circ(c, s * 0.12, -0.02, 0.05); c.fillStyle = INK; c.fill(); circ(c, s * 0.12 - 0.015, -0.04, 0.018); c.fillStyle = "#fff"; c.fill(); } else schlaf(c, s * 0.12, -0.04, 0.05, max(0.036, w * 0.7)); circ(c, s * 0.2, 0.07, 0.045); c.fillStyle = "#ff9a6b"; c.fill(); }
      schlaf(c, 0, 0.05, 0.05, max(0.036, w * 0.7)); c.restore();
      // Funkenbogen vom Buch über die offene Seite zur Mondspitze
      for (let k = 0; k < 8; k++) { const u = ((k + z * 0.6) % 8) / 8, a = 0.75 - u * 2.75, R = 1.17 + 0.12 * sin(u * PI), s = 0.17 * min(1, u * 6, (1 - u) * 5) * (k % 2 ? 0.68 : 1); stern(c, cos(a) * R, sin(a) * R, s, z + k, w * 0.8, k % 2 ? "#ff8fe0" : "#ffe27a"); if (!klein) funke(c, cos(a - 0.17) * (R + 0.08), sin(a - 0.17) * (R + 0.08), s * 0.6, "#fff"); }
      c.save(); c.translate(0.5, 1.12 + sin(z * 3.2) * 0.035); c.rotate(-0.3); buch(c, 0.5, w * 0.95, z, klein, 0.1 + 0.14 * sin(z * 3.2)); c.restore();
    });
  },
};

const C = {
  idee: "Buchseiten fächern sich wie Flügel um das Bild",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.95;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx;
      if (L === "back") {
        // je Seite Buchdeckel und vier Blätter, vom Buchrücken unten aufgefächert; eine Welle läuft hindurch
        const n = klein ? 3 : 4, teil = (s, a, R, b, col) => [() => {
          const P = (u, v) => { const q = PI / 2 - s * (a + v); return [cos(q) * u, sin(q) * u]; };
          c.beginPath(); c.moveTo(...P(0.7, -b * 0.8)); c.lineTo(...P(R * 0.93, -b)); c.quadraticCurveTo(...P(R * 1.02, -b * 0.2), ...P(R, b)); c.quadraticCurveTo(...P(R * 0.82, b * 1.05), ...P(0.7, b * 1.1)); c.closePath(); }, col];
        const bl = []; for (const s of [-1, 1]) for (let k = n; k >= 0; k--) {
          const wel = sin(z * 2.2 - k * 0.9), a = k ? 0.62 + (k - 1) * (klein ? 0.68 : 0.5) + 0.05 * wel : 0.36;
          bl.push([teil(s, a, k ? 1.47 + 0.02 * wel - k * 0.012 : 1.5, k ? 0.31 : 0.36, k ? (k % 2 ? SEITE : "#e2ccff") : s < 0 ? V : shade(V, -0.18)), s, a, k]); }
        for (const [q] of bl) { q[0](); linie(c, w * 3.6, "#fff"); }
        for (const [q, s, a, k] of bl) { q[0](); linie(c, w * 1.9); q[0](); c.fillStyle = q[1]; c.fill();
          const m = PI / 2 - s * (a + 0.16); if (k && !klein) { const X = cos(m) * 1.3, Y = sin(m) * 1.3; if (k % 2) sternP(c, X, Y, 0.075, m); else { c.save(); c.translate(X, Y); c.rotate(m); sichelP(c, 0.075, 0.045, 0.06); } c.fillStyle = k % 2 ? "#b28cff" : "#7a45e0"; c.fill(); if (k % 2 === 0) c.restore(); } }
        // Buchrücken und Goldring
        circ(c, 0, 0, 1.12); linie(c, w * 1.9); circ(c, 0, 0, 1.12); c.fillStyle = verlauf(c, -1, -1, 1, 1, "#fff6b0", G, "#c98400"); c.fill(); c.beginPath(); c.arc(0, 0, 1.075, PI * 1.05, PI * 1.6); linie(c, 0.035, "rgba(255,255,255,.8)"); circ(c, 0, 0, 1); linie(c, w);
        return;
      }
      // Funken laufen auf dem Goldring, Sterne tauchen über den Blattspitzen auf
      for (let k = 0; k < 6; k++) { const s = k % 2 ? 1 : -1, u = (z * 0.24 + k / 6) % 1, a = PI / 2 - s * (0.5 + u * 2.2); stern(c, cos(a) * 1.17, sin(a) * 1.17, (k % 3 ? 0.11 : 0.15) * min(1, u * 6, (1 - u) * 6), z * s + k, w * 0.8, k % 3 === 1 ? "#ff8fe0" : G); if (!klein) funke(c, cos(a + s * 0.17) * 1.12, sin(a + s * 0.17) * 1.12, 0.08 * min(1, u * 6, (1 - u) * 6), "#fff"); }
      // liegende Mondsichel wiegt einen Stern
      c.save(); c.translate(0, -1.2); c.rotate(0.13 * sin(z * 1.7)); c.save(); c.rotate(-PI / 2); sticker(c, w, [[() => sichelP(c, 0.3, 0.16, 0.24), verlauf(c, 0.1, -0.3, -0.3, 0.3, "#fff6b0", G, "#f0a000")]]); c.restore();
      stern(c, 0, -0.13 + 0.02 * sin(z * 3.4), 0.15, 0.2 * sin(z * 1.7), w * 0.9, "#ff8fe0"); c.restore();
      // Buchrücken mit Edelstein
      const rk = () => { c.beginPath(); c.moveTo(-0.14, 1.0); c.lineTo(0.14, 1.0); c.lineTo(0.11, 1.42); c.quadraticCurveTo(0, 1.52, -0.11, 1.42); c.closePath(); }; sticker(c, w, [[rk, verlauf(c, -0.14, 0, 0.14, 0, "#a06bff", V, VD)]]);
      for (const h of [1.09, 1.36]) { c.beginPath(); c.moveTo(-0.115, h); c.lineTo(0.115, h); linie(c, 0.045, G); } circ(c, 0, 1.225, 0.06); c.fillStyle = "#ff5fc0"; c.fill(); linie(c, w * 0.6);
    });
  },
};
export const varianten = [A, B, C];
