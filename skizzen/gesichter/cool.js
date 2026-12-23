// Laune „Cool“: drei Skizzen (Schleife 2 s)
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
const eck = (c, pts, q) => () => { c.beginPath(); const n = pts.length, m = [(pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2]; c.moveTo(...m); pts.forEach((p, i) => c.arcTo(...p, ...pts[(i + 1) % n], q)); c.closePath(); };
const auge = (c, x, y, s, zu) => {
  if (zu) { c.beginPath(); c.arc(x, y + s * 0.35, s * 0.7, Math.PI * 1.1, Math.PI * 1.9); ink(c, 0.06); return; }
  const p = () => { c.beginPath(); c.ellipse(x, y, s * 0.85, s, 0, 0, TAU); }; voll(c, p, "#fff", 0.05); circ(c, x + s * 0.12, y - s * 0.05, s * 0.52); c.fillStyle = INK; c.fill(); circ(c, x - s * 0.08, y - s * 0.28, s * 0.18); c.fillStyle = "#fff"; c.fill();
};
/** schräges Glanzband, u = 0..1 von links nach rechts */
const glanz = (c, u, a = 0.75) => { if (u <= 0 || u >= 1) return; const x = -1.3 + u * 2.6; c.fillStyle = `rgba(255,255,255,${a})`; for (const [d, b] of [[0, 0.2], [0.29, 0.07]]) { c.beginPath(); c.moveTo(x + d + 0.4, -1); c.lineTo(x + d + b + 0.4, -1); c.lineTo(x + d + b - 0.4, 1); c.lineTo(x + d - 0.4, 1); c.closePath(); c.fill(); } };
const funkel = (c, x, y, s, w = 0) => { if (s < 0.02) return; const p = () => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = w + i * TAU / 8, q = i % 2 ? s * 0.3 : s; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }; zug(c, p, 0.1, INK); voll(c, p, "#fff", 0); };
/** Sonnenbrille um 0/0: glas(s) liefert den Pfad je Seite, farbe = Verlauf, u = Glanz */
const brille = (c, glas, farbe, u, fassung) => {
  const steg = () => { c.beginPath(); c.moveTo(-0.14, -0.05); c.quadraticCurveTo(0, -0.13, 0.14, -0.05); };
  zug(c, steg, 0.15, INK); for (const s of [-1, 1]) zug(c, () => glas(s), 0.17, INK); zug(c, steg, 0.06, fassung); for (const s of [-1, 1]) zug(c, () => glas(s), 0.075, fassung);
  for (const s of [-1, 1]) { voll(c, () => glas(s), farbe, 0); drin(c, () => glas(s), () => { c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.moveTo(s * 0.3 - 0.06, -0.3); c.lineTo(s * 0.3 + 0.08, -0.3); c.lineTo(s * 0.3 - 0.1, 0.3); c.lineTo(s * 0.3 - 0.24, 0.3); c.fill(); glanz(c, u, 0.95); }); }
};
const schmunzeln = (c, x, y, w = 0.2, falte = true) => { c.beginPath(); c.moveTo(x - w, y - 0.01); c.quadraticCurveTo(x + w * 0.3, y + 0.15, x + w, y - 0.09); ink(c, 0.075); if (!falte) return; c.beginPath(); c.moveTo(x + w - 0.03, y - 0.14); c.quadraticCurveTo(x + w + 0.06, y - 0.1, x + w + 0.05, y - 0.03); ink(c, 0.05); };

export const varianten = [
  { idee: "Eiswürfel lupft die Brille und zwinkert",
    draw(c, r, t) { raum(c, r * 0.98, () => {
      const u = ((t / 2) % 1 + 1) % 1, g = weich(0.42, 0.52, u) * (1 - weich(0.8, 0.88, u)), gl = ((u + 0.17) % 1) / 0.5, hoch = weich(0.8, 0.86, u) * (1 - weich(0.86, 0.96, u));
      c.rotate(-0.05 + 0.035 * welle(t, 2)); c.translate(0, -0.02 - 0.03 * hoch);
      const A = [-0.68, -0.38], B = [0.4, -0.38], C = [0.4, 0.66], D = [-0.68, 0.66], v = [0.24, -0.26], plus = p => [p[0] + v[0], p[1] + v[1]];
      const um = eck(c, [A, plus(A), plus(B), plus(C), C, D], 0.15), vorn = eck(c, [A, B, C, D], 0.17);
      rand(c, um); voll(c, um, "#e6fbff", 0);
      drin(c, um, () => { c.fillStyle = "#38a4ea"; c.beginPath(); c.moveTo(0.4, -0.38); c.lineTo(0.9, -0.92); c.lineTo(0.9, 0.7); c.lineTo(0.2, 0.9); c.lineTo(0.2, 0); c.fill(); c.beginPath(); c.moveTo(0.36, -0.34); c.lineTo(0.7, -0.7); ink(c, 0.05); });
      voll(c, vorn, lauf(c, -0.6, -0.4, 0.4, 0.7, "#c9f4ff", "#7ed6fb", "#4db6f2"), 0.055);
      drin(c, vorn, () => {
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.075; c.beginPath(); c.moveTo(-0.56, 0.3); c.lineTo(-0.56, -0.16); c.quadraticCurveTo(-0.56, -0.27, -0.45, -0.27); c.lineTo(-0.2, -0.27); c.stroke();
        c.fillStyle = "rgba(255,255,255,.6)"; for (const [x, y, q] of [[0.22, 0.5, 0.05], [0.08, 0.57, 0.032], [-0.52, 0.5, 0.04]]) { circ(c, x, y, q); c.fill(); }
      });
      auge(c, -0.36, -0.07, 0.165, false); { const zw = g > 0.9 && u > 0.58 && u < 0.78; auge(c, 0.1, zw ? -0.13 : -0.07, 0.165, zw); };
      schmunzeln(c, -0.12, 0.42 + g * 0.07); drin(c, um, () => glanz(c, gl, 0.6));
      c.save(); c.translate(-0.13, -0.06 + g * 0.2 - hoch * 0.05); c.rotate(-0.04 + g * 0.05); c.scale(1.12, 1.05);
      brille(c, s => { c.beginPath(); c.moveTo(s * 0.13, -0.13); c.lineTo(s * 0.5, -0.17); c.quadraticCurveTo(s * 0.53, 0.18, s * 0.3, 0.18); c.quadraticCurveTo(s * 0.14, 0.18, s * 0.13, -0.13); c.closePath(); }, lauf(c, 0, -0.2, 0, 0.2, "#101c4a", "#2b4fc4"), gl, "#1b2a63"); c.restore();
      const fu = u > 0.84 ? Math.sin((u - 0.84) / 0.16 * Math.PI) : 0; funkel(c, 0.47, -0.16, 0.25 * fu, u * 3);
    }); } },

  { idee: "Eisberg mit Spiegelbrille schaukelt auf den Wellen",
    draw(c, r, t) { raum(c, r * 0.95, () => { c.translate(0, -0.04);
      const u = ((t / 2) % 1 + 1) % 1, gl = ((u + 0.2) % 1) / 0.6, k = 0.07 * welle(t, 2), y0 = 0.025 * welle(t, 1);
      const berg = eck(c, [[-0.6, 0.66], [-0.72, 0.2], [-0.56, -0.34], [-0.3, -0.4], [-0.06, -0.86], [0.16, -0.78], [0.3, -0.48], [0.54, -0.44], [0.74, 0.2], [0.6, 0.66]], 0.07);
      const see = () => { c.beginPath(); c.moveTo(-0.76, 0.44); for (let i = 0; i <= 24; i++) { const x = -0.77 + i * 1.54 / 24; c.lineTo(x, 0.48 + 0.04 * Math.sin(x * 8.2 - t * TAU)); } c.quadraticCurveTo(0.68, 0.72, 0.38, 0.79); c.quadraticCurveTo(0, 0.88, -0.38, 0.79); c.quadraticCurveTo(-0.7, 0.7, -0.76, 0.48); c.closePath(); };
      const dreh = fn => () => { c.save(); c.translate(0, 0.5 + y0); c.rotate(k); c.scale(0.92, 0.94); c.translate(0, -0.5); fn(); c.restore(); };
      const b = dreh(berg); rand(c, b, see); voll(c, b, lauf(c, -0.5, -0.8, 0.6, 0.6, "#d8f7ff", "#93dcfa", "#4aa9ec"), 0);
      dreh(() => {
        drin(c, berg, () => { c.fillStyle = "#3d97e2"; c.beginPath(); c.moveTo(0.12, -0.9); c.lineTo(0.2, -0.44); c.lineTo(0.42, -0.3); c.lineTo(0.5, 0.1); c.lineTo(0.42, 0.8); c.lineTo(1, 0.8); c.lineTo(1, -0.9); c.fill();
          c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-0.4, -0.9); c.lineTo(-0.36, -0.36); c.lineTo(-0.2, -0.46); c.lineTo(-0.1, -0.34); c.lineTo(0.04, -0.5); c.lineTo(0.15, -0.38); c.lineTo(0.3, -0.52); c.lineTo(0.4, -0.95); c.fill(); });
        drin(c, berg, () => glanz(c, gl, 0.6)); schmunzeln(c, -0.02, 0.27, 0.21, false);
        c.save(); c.translate(-0.02, -0.12); c.scale(1.12, 1.08);
        brille(c, s => { c.beginPath(); c.moveTo(s * 0.12, -0.1); c.quadraticCurveTo(s * 0.35, -0.2, s * 0.53, -0.13); c.quadraticCurveTo(s * 0.54, 0.16, s * 0.33, 0.19); c.quadraticCurveTo(s * 0.13, 0.18, s * 0.12, -0.1); c.closePath(); }, lauf(c, 0, -0.18, 0, 0.18, "#7a2ff0", "#ff4d8d", "#ffb52e"), gl, "#ffffff"); c.restore();
        funkel(c, 0.56, -0.24, 0.23 * Math.max(0, Math.sin((u - 0.4) / 0.3 * Math.PI)) * (u > 0.4 && u < 0.7 ? 1 : 0), u * 2);
      })();
      voll(c, see, lauf(c, 0, 0.35, 0, 0.85, "#1fb6d8", "#1561c4"), 0); drin(c, see, () => { c.strokeStyle = "#c9f7ff"; c.lineWidth = 0.055; c.beginPath(); for (let i = 0; i <= 24; i++) { const x = -0.8 + i / 15; c.lineTo(x, 0.535 + 0.04 * Math.sin(x * 8.2 - t * TAU)); } c.stroke();
        c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 0.045; for (const [x, y, s] of [[-0.3, 0.62, 1], [0.28, 0.66, -1]]) { const q = x + s * 0.06 * welle(t, 2); c.beginPath(); c.moveTo(q - 0.12, y); c.quadraticCurveTo(q, y + 0.05, q + 0.12, y); c.stroke(); } });
      see(); ink(c, 0.06);
    }); } },

  { idee: "Eiswürfel badet in der Limo, mit Halm und Zitrone",
    draw(c, r, t) { raum(c, r * 0.905, () => { c.translate(-0.05, 0);
      const u = ((t / 2) % 1 + 1) % 1, gl = ((u + 0.2) % 1) / 0.55, ho = 0.035 * welle(t, 2), ne = -0.08 + 0.05 * welle(t, 2, 0.2);
      const glas = () => { c.beginPath(); c.moveTo(-0.62, 0.1); c.lineTo(-0.5, 0.7); c.quadraticCurveTo(-0.47, 0.82, -0.34, 0.82); c.lineTo(0.34, 0.82); c.quadraticCurveTo(0.47, 0.82, 0.5, 0.7); c.lineTo(0.62, 0.1); c.closePath(); };
      const W = eck(c, [[-0.47, -0.5], [0.47, -0.5], [0.47, 0.44], [-0.47, 0.44]], 0.15), dreh = fn => () => { c.save(); c.translate(-0.06, -0.13 + ho); c.rotate(ne); fn(); c.restore(); };
      const halm = () => { c.beginPath(); c.moveTo(0.36, 0.3); c.lineTo(0.5, -0.5); c.lineTo(0.72, -0.6); }, zi = [0.6, 0.06], scheibe = () => circ(c, ...zi, 0.22);
      zug(c, halm, 0.4, "#fff"); rand(c, glas, dreh(W), scheibe); zug(c, halm, 0.25, INK);
      zug(c, halm, 0.12, "#fff"); c.setLineDash([0.1, 0.13]); c.lineCap = "butt"; zug(c, halm, 0.12, "#ff3d6e"); c.setLineDash([]); c.lineCap = "round";
      voll(c, glas, "#ffd9a0", 0);
      dreh(() => { voll(c, W, lauf(c, -0.5, -0.5, 0.5, 0.5, "#eafcff", "#9be4ff", "#58baf5"), 0.07); drin(c, W, () => { c.strokeStyle = "#fff"; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.36, -0.1); c.lineTo(-0.36, -0.3); c.quadraticCurveTo(-0.36, -0.39, -0.27, -0.39); c.lineTo(0.06, -0.39); c.stroke(); glanz(c, gl, 0.6); });
        c.save(); c.translate(0.02, -0.19); brille(c, s => circ(c, s * 0.27, 0, 0.18), lauf(c, 0, -0.18, 0, 0.18, "#0c1a45", "#1d7f8f"), gl, "#ff3d6e"); c.restore(); schmunzeln(c, 0.02, 0.18, 0.18, false); })();
      const sp = () => { c.beginPath(); c.moveTo(-0.7, 0.3); for (let i = 0; i <= 20; i++) { const x = -0.7 + i * 0.07; c.lineTo(x, 0.31 + 0.022 * Math.sin(x * 9 - t * TAU)); } c.lineTo(0.7, 1); c.lineTo(-0.7, 1); c.closePath(); };
      drin(c, glas, () => { sp(); c.fillStyle = lauf(c, 0, 0.25, 0, 0.85, "rgba(255,176,46,.82)", "rgba(255,95,60,.95)"); c.fill(); zug(c, sp, 0.05, "#fff3c4");
        for (let i = 0; i < 6; i++) { const k = (t / 2 + i * 0.37) % 1; circ(c, -0.36 + i * 0.145, 0.8 - k * 0.48, 0.035 * Math.sin(k * Math.PI) + 0.008); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); }
        c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 0.075; c.beginPath(); c.moveTo(-0.47, 0.4); c.lineTo(-0.41, 0.66); c.stroke(); });
      // Glasrand nur seitlich und unten, damit das Gesicht frei bleibt
      c.beginPath(); c.moveTo(-0.62, 0.1); c.lineTo(-0.5, 0.7); c.quadraticCurveTo(-0.47, 0.82, -0.34, 0.82); c.lineTo(0.34, 0.82); c.quadraticCurveTo(0.47, 0.82, 0.5, 0.7); c.lineTo(0.62, 0.1); ink(c, 0.075);
      voll(c, scheibe, "#ffd21f", 0.065); circ(c, ...zi, 0.145); c.fillStyle = "#fff6a8"; c.fill(); c.strokeStyle = "#ffd21f"; c.lineWidth = 0.035; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + 0.3; c.beginPath(); c.moveTo(zi[0] - Math.cos(a) * 0.15, zi[1] - Math.sin(a) * 0.15); c.lineTo(zi[0] + Math.cos(a) * 0.15, zi[1] + Math.sin(a) * 0.15); c.stroke(); }
    }); } },
];
