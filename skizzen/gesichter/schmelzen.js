// Laune „Schmelzen“: drei Skizzen (Schleife 2 s)
import { INK, TAU, circ } from "/js/ui/render/paint.js";

// Alle Maße in Einheiten von r; Pfade bleiben innerhalb 0.86, damit Kontur und weißer Rand in den Radius passen
const L = 0.07;
const raum = (c, r, fn) => { c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const ink = (c, w = L) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
const zug = (c, p, w, col) => { p(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Weißer Sticker-Rand und dunkle Außenkontur um alle Formen zusammen */
const rand = (c, ...f) => { for (const p of f) zug(c, p, 0.28, "#fff"); for (const p of f) zug(c, p, 0.14, INK); };
const voll = (c, p, col, w = L) => { p(); c.fillStyle = col; c.fill(); if (w) ink(c, w); };
const lauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((k, i) => g.addColorStop(i / (f.length - 1), k)); return g; };
const drin = (c, p, fn) => { c.save(); p(); c.clip(); fn(); c.restore(); };
const weich = (a, b, u) => { const k = Math.min(1, Math.max(0, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
const welle = (t, d, ph = 0) => Math.sin((t / d + ph) * TAU);
const auge = (c, x, y, s, zu = 0, lx = 0, ly = 0.1, lid = "#fff") => {
  const p = () => { c.beginPath(); c.ellipse(x, y, s * 0.88, s, 0, 0, TAU); }; if (zu > 0.9) { c.beginPath(); c.moveTo(x - s * 0.8, y); c.lineTo(x + s * 0.8, y); ink(c, 0.065); return; }
  voll(c, p, "#fff", 0); drin(c, p, () => { circ(c, x + lx * s, y + ly * s, s * 0.52); c.fillStyle = INK; c.fill(); circ(c, x + lx * s - s * 0.18, y + ly * s - s * 0.2, s * 0.19); c.fillStyle = "#fff"; c.fill(); circ(c, x + lx * s + s * 0.18, y + ly * s + s * 0.2, s * 0.09); c.fill(); if (zu > 0) { c.fillStyle = lid; c.fillRect(x - s, y - s * 1.1, 2 * s, s * (0.1 + 2 * zu)); c.beginPath(); c.moveTo(x - s, y - s + 2 * s * zu); c.lineTo(x + s, y - s + 2 * s * zu); ink(c, 0.05); } }); p(); ink(c, 0.055);
};
const braue = (c, x, y, w, k) => { c.beginPath(); c.moveTo(x - w, y + k); c.quadraticCurveTo(x, y - 0.04, x + w, y - k); ink(c, 0.06); };
/** tapferes, zitterndes Grinsen mit Zähnen */
const grins = (c, x, y, w, h, t) => { const z = 0.012 * welle(t, 0.25), p = () => { c.beginPath(); c.moveTo(x - w, y - h * 0.3 + z); c.quadraticCurveTo(x - w * 0.5, y - h * 0.05 - z, x, y - h * 0.08 + z); c.quadraticCurveTo(x + w * 0.5, y - h * 0.05 - z, x + w, y - h * 0.3 + z); c.quadraticCurveTo(x + w * 0.75, y + h * 0.9, x, y + h * 0.9); c.quadraticCurveTo(x - w * 0.75, y + h * 0.9, x - w, y - h * 0.3 + z); c.closePath(); }; voll(c, p, "#7a1f3b", 0); drin(c, p, () => { c.fillStyle = "#fff"; c.fillRect(x - w, y - h, w * 2, h * 1.28); }); p(); ink(c, 0.055); };
const tropf = (c, x, y, s, col, l = 0.045, kontur) => { if (s < 0.012) return; voll(c, () => { c.beginPath(); c.moveTo(x, y - s * 1.8); c.quadraticCurveTo(x + s, y - s * 0.6, x + s, y); c.arc(x, y, s, 0, Math.PI); c.quadraticCurveTo(x - s, y - s * 0.6, x, y - s * 1.8); }, col, kontur ? 0 : l); if (kontur) { c.lineWidth = l; c.strokeStyle = kontur; c.stroke(); } };
/** Unterkante mit Laufnasen von rechts nach links: n = [[x, Breite, Länge]], y = Grundlinie */
const nasen = (c, n, y) => { for (const [x, b, h] of n) { c.bezierCurveTo(x + b * 1.25, y, x + b, y + h * 0.2, x + b, y + h - b); c.arc(x, y + h - b, b, 0, Math.PI); c.bezierCurveTo(x - b, y + h * 0.2, x - b * 1.25, y, x - b * 1.5, y); } };
const mod1 = x => ((x % 1) + 1) % 1;
/** Nase wächst langsam, reißt ab, federt zurück */
const wachs = u => weich(0, 0.7, u) * (1 - weich(0.7, 0.82, u));

export const varianten = [
  { idee: "Eis am Stiel tropft und beißt die Zähne zusammen",
    draw(c, r, t) { raum(c, r * 0.98, () => {
      const u = mod1(t / 2 + 0.45), v = mod1(u + 0.5), n1 = 0.2 + 0.13 * wachs(u), n2 = 0.17 + 0.12 * wachs(v), sack = 0.02 * welle(t, 2), Y = 0.29;
      c.rotate(0.05 * welle(t, 2) + 0.05); c.translate(0, 0.02);
      const eis = () => { c.beginPath(); c.moveTo(-0.52, -0.3); c.bezierCurveTo(-0.52, -0.68, -0.3, -0.84, 0, -0.84); c.bezierCurveTo(0.13, -0.84, 0.23, -0.81, 0.31, -0.76); c.quadraticCurveTo(0.2, -0.58, 0.36, -0.55); c.quadraticCurveTo(0.36, -0.4, 0.52, -0.42); c.quadraticCurveTo(0.53, -0.3, 0.54 + sack, 0); c.lineTo(0.56 + sack, Y - 0.06); nasen(c, [[0.42, 0.115, n1 + 0.06], [0.03, 0.085, 0.12 + 0.03 * welle(t, 2)], [-0.4, 0.13, n2 + 0.14]], Y - 0.02); c.quadraticCurveTo(-0.57 - sack, 0.3, -0.55 - sack, 0); c.closePath(); };
      const stiel = () => { c.beginPath(); c.roundRect(-0.12, 0.2, 0.24, 0.65, 0.11); };
      const fall = [[u, 0.42], [v, -0.4]].map(([w, x]) => { const k = (w - 0.7) / 0.3; return w > 0.7 && k < 0.95 ? [x, 0.58 + k * k * 0.17, 0.068 * Math.min(1, (0.95 - k) * 5)] : null; }).filter(Boolean);
      for (const [x, y, q] of fall) tropf(c, x, y, q, "#fff", 0.2, "#fff");
      rand(c, stiel, eis); for (const [x, y, q] of fall) { tropf(c, x, y, q, INK, 0.09); tropf(c, x, y, q, "#ffae2e", 0); }
      voll(c, stiel, lauf(c, -0.12, 0, 0.12, 0, "#ffe0a3", "#d99a55"), 0.06); c.fillStyle = "rgba(120,60,20,.35)"; c.fillRect(-0.1, 0.36, 0.2, 0.13); stiel(); ink(c, 0.06);
      voll(c, eis, lauf(c, -0.5, 0, 0.55, 0, "#ff6f9d", "#ff3f7c", "#d81e62"), 0);
      drin(c, eis, () => { c.beginPath(); c.moveTo(-0.7, 0.16); for (let i = 0; i <= 14; i++) c.lineTo(-0.7 + i * 0.1, 0.2 + 0.045 * Math.sin(i * 1.2 + 0.4 + welle(t, 2) * 0.5)); c.lineTo(0.7, 1); c.lineTo(-0.7, 1); c.closePath(); c.fillStyle = lauf(c, -0.5, 0, 0.5, 0, "#ffc83d", "#ff9626"); c.fill();
        // angebissene Ecke: helles Inneres
        c.beginPath(); c.moveTo(0.27, -0.8); c.quadraticCurveTo(0.12, -0.55, 0.3, -0.49); c.quadraticCurveTo(0.33, -0.33, 0.56, -0.35); c.lineTo(0.7, -0.8); c.closePath(); c.fillStyle = "#ffd3e2"; c.fill();
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.09; c.beginPath(); c.moveTo(-0.38, -0.24); c.bezierCurveTo(-0.38, -0.52, -0.28, -0.63, -0.12, -0.68); c.stroke(); });
      eis(); ink(c, 0.06);
      const rut = 0.03 * wachs(v); auge(c, -0.21, -0.2 + rut, 0.17, 0, 0.1, 0.05); auge(c, 0.2, -0.17 - rut * 0.5, 0.17, 0, -0.1, 0.05); braue(c, -0.22, -0.43 + rut, 0.11, 0.045); braue(c, 0.17, -0.41, 0.1, -0.045); grins(c, 0, 0.07, 0.2, 0.14, t);
      { const k = weich(0, 0.6, u); tropf(c, -0.43, -0.28 + k * 0.3, 0.055 * Math.sin(Math.min(1, u * 1.1) * Math.PI), "#9fe8ff"); }
    }); } },

  { idee: "Kugel ist gelandet, die Waffel sitzt als Hut",
    draw(c, r, t) { raum(c, r * 0.9, () => { c.translate(0, -0.08);
      const at = welle(t, 2), u = mod1(t / 2 + 0.3), q = 0.02 * at, kipp = 0.13 + 0.07 * welle(t, 2, 0.15);
      const kugel = () => { c.beginPath(); c.moveTo(-0.5 - q, 0.5); c.bezierCurveTo(-0.6 - q, 0.3, -0.58, -0.26 - q, 0, -0.28 - q); c.bezierCurveTo(0.58, -0.26 - q, 0.6 + q, 0.3, 0.5 + q, 0.5); c.closePath(); };
      const lache = () => { c.beginPath(); c.moveTo(-0.5, 0.42); c.bezierCurveTo(-0.62, 0.52, -0.82 - q, 0.5, -0.78 - q, 0.63); c.bezierCurveTo(-0.72, 0.76, -0.5, 0.68, -0.36, 0.74); c.bezierCurveTo(-0.2, 0.84, 0.05, 0.78, 0.2, 0.76); c.bezierCurveTo(0.4, 0.72, 0.6, 0.8, 0.74 + q, 0.68); c.bezierCurveTo(0.84 + q, 0.54, 0.6, 0.54, 0.5, 0.42); c.closePath(); };
      const dreh = fn => () => { c.save(); c.translate(0.02, -0.16 - q); c.rotate(kipp); fn(); c.restore(); };
      const tuete = () => { c.beginPath(); c.moveTo(-0.36, -0.02); c.lineTo(-0.045, -0.64); c.quadraticCurveTo(0, -0.7, 0.045, -0.64); c.lineTo(0.36, -0.02); c.quadraticCurveTo(0, 0.12, -0.36, -0.02); c.closePath(); };
      const kragen = () => { c.beginPath(); c.moveTo(-0.38, -0.03); c.quadraticCurveTo(0, 0.12, 0.38, -0.03); };
      rand(c, lache, kugel, dreh(tuete)); dreh(() => { zug(c, kragen, 0.38, "#fff"); zug(c, kragen, 0.26, INK); })(); zug(c, kugel, 0.14, INK); 
      voll(c, lache, "#5fdcb4", 0.065); voll(c, kugel, lauf(c, -0.4, -0.2, 0.5, 0.6, "#d6fff0", "#8cf0cd", "#3fc79c"), 0);
      // Kugel und Lache verschmelzen, nur die Seiten behalten Kontur
      drin(c, lache, () => { c.fillStyle = "#5fdcb4"; c.beginPath(); c.moveTo(-0.6, 0.62); c.quadraticCurveTo(0, 0.5, 0.6, 0.62); c.lineTo(0.6, 0.7); c.lineTo(-0.6, 0.7); c.fill(); });
      c.beginPath(); c.moveTo(-0.5 - q, 0.5); c.bezierCurveTo(-0.6 - q, 0.3, -0.58, -0.26 - q, 0, -0.28 - q); c.bezierCurveTo(0.58, -0.26 - q, 0.6 + q, 0.3, 0.5 + q, 0.5); ink(c, 0.06);
      c.fillStyle = "#6b3520"; for (const [x, y, w] of [[-0.42, 0.42, 0.4], [0.43, 0.4, -0.5], [0.28, 0.5, 1], [-0.6, 0.62, 0.2], [0.56, 0.64, -0.2]]) { c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); c.roundRect(-0.055, -0.033, 0.11, 0.066, 0.02); c.fill(); c.restore(); }
      c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.44, 0.18); c.quadraticCurveTo(-0.42, 0.02, -0.34, -0.06); c.stroke(); c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.3, 0.68); c.lineTo(-0.08, 0.72); c.stroke();
      auge(c, -0.2, 0.13, 0.155, 0, 0.05, -0.12); auge(c, 0.2, 0.13, 0.155, 0, 0.05, -0.12); grins(c, 0, 0.43, 0.19, 0.13, t);
      dreh(() => { voll(c, tuete, lauf(c, -0.3, 0, 0.3, 0, "#ffc873", "#ee9a3c", "#b9661f"), 0); drin(c, tuete, () => { c.strokeStyle = "#a8571c"; c.lineWidth = 0.042; for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * 0.17 - 0.4, 0.2); c.lineTo(i * 0.17 + 0.1, -0.75); c.moveTo(i * 0.17 + 0.4, 0.2); c.lineTo(i * 0.17 - 0.1, -0.75); c.stroke(); } }); tuete(); ink(c, 0.065); zug(c, kragen, 0.19, INK); zug(c, kragen, 0.1, "#ffd68a"); })();
      tropf(c, 0.43, 0.0 + 0.3 * weich(0, 0.8, u), 0.055 * Math.sin(Math.min(1, u * 1.15) * Math.PI), "#c9f3ff");
    }); } },

  { idee: "Fast nur noch Pfütze, aber die Laune bleibt oben",
    draw(c, r, t) { raum(c, r * 0.915, () => { c.translate(0, -0.05);
      const at = welle(t, 2), u = mod1(t / 2 + 0.55), plumps = u > 0.62 ? Math.sin((u - 0.62) / 0.38 * Math.PI * 3) * (1 - (u - 0.62) / 0.38) : 0, q = 0.025 * at + 0.035 * plumps;
      const huegel = () => { c.beginPath(); c.moveTo(-0.62, 0.36); c.bezierCurveTo(-0.46, 0.28, -0.56, -0.22 - q, -0.02, -0.24 - q); c.bezierCurveTo(0.5, -0.22 - q, 0.44, 0.28, 0.62, 0.36); c.bezierCurveTo(0.86 + q, 0.42, 0.84, 0.64, 0.62, 0.65); c.bezierCurveTo(0.5, 0.67, 0.42, 0.77, 0.24, 0.73); c.bezierCurveTo(0.1, 0.69, 0, 0.77, -0.2, 0.78); c.bezierCurveTo(-0.4, 0.78, -0.42, 0.66, -0.58, 0.66); c.bezierCurveTo(-0.84, 0.66, -0.86 - q, 0.4, -0.62, 0.36); c.closePath(); };
      const dreh = fn => () => { c.save(); c.translate(0.12, 0.1); c.rotate(0.24 + 0.05 * at); fn(); c.restore(); };
      const stiel = () => { c.beginPath(); c.roundRect(-0.14, -0.92, 0.28, 0.95, 0.13); };
      rand(c, dreh(stiel), huegel);
      dreh(() => { voll(c, stiel, lauf(c, -0.14, 0, 0.14, 0, "#ffe6b0", "#f0bd74", "#c98645"), 0); drin(c, stiel, () => {
        // Eisrest läuft am Holz herunter
        c.beginPath(); c.moveTo(-0.3, 0.1); c.lineTo(-0.3, -0.52); c.quadraticCurveTo(-0.08, -0.5 + 0.02 * at, -0.02, -0.6 - 0.02 * at); c.quadraticCurveTo(0.06, -0.68, 0.3, -0.62); c.lineTo(0.3, 0.1); c.closePath(); c.fillStyle = "#9d62ff"; c.fill(); ink(c, 0.05); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.06, -0.8); c.lineTo(-0.06, -0.72); c.stroke(); }); stiel(); ink(c, 0.06); })();
      zug(c, huegel, 0.14, INK); voll(c, huegel, lauf(c, -0.3, -0.25, 0.4, 0.8, "#d3b0ff", "#9d62ff", "#6a2fd6"), 0.05);
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.065; c.beginPath(); c.moveTo(-0.39, 0.02); c.quadraticCurveTo(-0.35, -0.1, -0.24, -0.14); c.stroke(); c.beginPath(); c.moveTo(-0.67, 0.5); c.quadraticCurveTo(-0.5, 0.44, -0.44, 0.53); c.stroke(); c.lineWidth = 0.055; c.beginPath(); c.moveTo(0.1, 0.65); c.lineTo(0.28, 0.65); c.stroke();
      // ein Auge rutscht langsam ab und wird wieder hochgezogen
      const rut = 0.09 * weich(0, 0.6, u) * (1 - weich(0.66, 0.8, u)); braue(c, -0.18, -0.13 - q, 0.09, 0.03);
      auge(c, -0.19, 0.06 - q, 0.155, 0, 0.12, 0.02); auge(c, 0.2, 0.08 + rut, 0.155, 0, -0.08, -0.1); c.globalAlpha = 0.55; c.fillStyle = "#ff7fc0"; circ(c, -0.38, 0.28, 0.07); c.fill(); circ(c, 0.4, 0.31, 0.07); c.fill(); c.globalAlpha = 1; grins(c, 0, 0.4, 0.23, 0.17, t);
      // Tropfen vom Stiel fällt in die Pfütze, dann Ringe
      if (u < 0.62) { const k = u / 0.62; { const X = 0.52, Y = -0.32 + Math.max(0, k - 0.3) ** 2 * 1.65, Q = 0.065 * Math.min(1, k * 4); tropf(c, X, Y, Q, INK, 0.09); tropf(c, X, Y, Q, "#b684ff", 0); }; } else { const k = (u - 0.62) / 0.38; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(0.55, 0.5, 0.06 + 0.12 * k, 0.03 + 0.05 * k, 0, 0, TAU); c.strokeStyle = "#fff"; c.lineWidth = 0.04; c.stroke(); c.globalAlpha = 1; }
    }); } },
];
