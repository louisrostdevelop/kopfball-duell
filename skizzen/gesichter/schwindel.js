// Laune „Schwindlig“: drei Skizzen (Schleife 2 s)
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
/** Spiralauge, w = Drehung; d = Drehsinn */
const spirale = (c, x, y, s, w, d = 1, col = INK) => { const p = () => circ(c, x, y, s); voll(c, p, "#fff", 0.06); c.beginPath(); const n = 44, U = 2.1; for (let i = 0; i <= n; i++) { const a = i / n * U * TAU, q = s * 0.8 * i / n; c.lineTo(x + Math.cos(d * a + w) * q, y + Math.sin(d * a + w) * q); } c.lineWidth = s * 0.2; c.strokeStyle = col; c.stroke(); };
const wellmund = (c, x, y, w, h, ph) => { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(x - w + i * w / 10, y + h * Math.sin(i * 0.68 + ph)); ink(c, 0.07); };
const sternP = (c, x, y, s, w) => () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = w - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? s * 0.5 : s; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

export const varianten = [
  { idee: "Brummkreisel: der Kopf dreht sich und eiert",
    draw(c, r, t) { raum(c, r * 0.96, () => {
      const w = t * Math.PI, ph = t * TAU, nei = 0.16 * Math.sin(w), sq = Math.cos(w);
      c.translate(0, 0.78); c.rotate(nei); c.translate(0, -0.78 + 0.012 * Math.sin(w * 4));
      const koerper = () => { c.beginPath(); c.moveTo(-0.12, -0.5); c.bezierCurveTo(-0.44, -0.48, -0.68, -0.32, -0.69, -0.12); c.bezierCurveTo(-0.72, 0.28, -0.3, 0.56, -0.05, 0.8); c.quadraticCurveTo(0, 0.86, 0.05, 0.8); c.bezierCurveTo(0.3, 0.56, 0.72, 0.28, 0.69, -0.12); c.bezierCurveTo(0.68, -0.32, 0.44, -0.48, 0.12, -0.5); c.closePath(); };
      const griff = () => { c.beginPath(); c.moveTo(-0.08, -0.44); c.lineTo(-0.07, -0.64); c.bezierCurveTo(-0.24, -0.66, -0.22, -0.86, 0, -0.86); c.bezierCurveTo(0.22, -0.86, 0.24, -0.66, 0.07, -0.64); c.lineTo(0.08, -0.44); c.closePath(); };
      rand(c, griff, koerper); voll(c, griff, lauf(c, -0.2, 0, 0.2, 0, "#ffe680", "#ffb61f"), 0.065); voll(c, koerper, "#ffd23b", 0);
      // Farbfelder wandern um den Körper: Längengrade auf der Drehform
      drin(c, koerper, () => {
        const F = ["#ff4f7b", "#ffd23b", "#8b4dff", "#ffd23b"], N = 8, X = (a, k) => Math.sin(a) * k;
        for (let i = 0; i < N; i++) { let a = (i / N * TAU + ph) % TAU, b = a + TAU / N; for (const s of [0, -TAU]) { const p = Math.max(-Math.PI / 2, a + s), q = Math.min(Math.PI / 2, b + s); if (q <= p) continue; c.fillStyle = F[i % 4];
          c.beginPath(); c.moveTo(X(p, 0.12), -0.52); c.quadraticCurveTo(X(p, 0.68), -0.46, X(p, 0.75), -0.22); c.lineTo(X(q, 0.75), -0.22); c.quadraticCurveTo(X(q, 0.68), -0.46, X(q, 0.12), -0.52); c.fill();
          c.beginPath(); c.moveTo(X(p, 0.66), 0.28); c.quadraticCurveTo(X(p, 0.34), 0.56, X(p, 0.06), 0.88); c.lineTo(X(q, 0.06), 0.88); c.quadraticCurveTo(X(q, 0.34), 0.56, X(q, 0.66), 0.28); c.fill(); } }
        const band = () => { c.beginPath(); c.moveTo(-0.8, -0.26); c.quadraticCurveTo(0, -0.14, 0.8, -0.26); c.lineTo(0.8, 0.28); c.quadraticCurveTo(0, 0.56, -0.8, 0.28); c.closePath(); }; voll(c, band, lauf(c, -0.6, 0, 0.7, 0, "#fff3d6", "#ffd9a8", "#f0a874"), 0.055);
        c.fillStyle = "rgba(10,18,48,.16)"; c.beginPath(); c.moveTo(0.9, -0.6); c.lineTo(0.46, -0.5); c.quadraticCurveTo(0.66, 0.1, 0.0, 0.9); c.lineTo(0.9, 0.9); c.fill();
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.54, -0.3); c.quadraticCurveTo(-0.44, -0.4, -0.3, -0.42); c.stroke(); });
      koerper(); ink(c, 0.06);
      const fx = 0.04 * sq; c.globalAlpha = 0.55; c.fillStyle = "#ff6f86"; circ(c, fx - 0.5, 0.17, 0.075); c.fill(); circ(c, fx + 0.5, 0.17, 0.075); c.fill(); c.globalAlpha = 1;
      spirale(c, fx - 0.25, 0.0, 0.195, ph, 1); spirale(c, fx + 0.25, 0.0, 0.195, -ph, -1); wellmund(c, fx, 0.285, 0.16, 0.036, ph);
      // Wind an der Spitze
      for (const s of [-1, 1]) for (const [y, a, b] of [[0.56, 0.42, 0.62], [0.72, 0.28, 0.44]]) { const k = 0.05 * Math.sin(ph + y * 9) * s, p = () => { c.beginPath(); c.moveTo(s * (a + k), y); c.quadraticCurveTo(s * ((a + b) / 2 + k), y + 0.01, s * (b + k), y - 0.09); }; zug(c, p, 0.14, INK); zug(c, p, 0.06, "#fff"); }
    }); } },

  { idee: "Beule am Kopf, drei Vögelchen kreisen",
    draw(c, r, t) { raum(c, r * 0.95, () => {
      const w = t * Math.PI, ph = t * TAU, k = 0.12 * Math.sin(w);
      const voegel = [0, 1, 2].map(i => { const a = w * 1 + i * TAU / 3 + 0.5; return { a, x: Math.cos(a) * 0.6, y: -0.41 + Math.sin(a) * 0.14, v: Math.sin(a), f: ["#ffd93b", "#ff5c7c", "#35b6ff"][i], i }; });
      const vogel = ({ a, x, y, v, f, i }) => { const s = 0.96 + 0.14 * v, d = Math.sin(a) > 0 ? -1 : 1, fl = Math.sin(ph * 2 + i * 2);
        c.save(); c.translate(x, y + 0.02 * fl); c.scale(s * d, s);
        const leib = () => { c.beginPath(); c.moveTo(-0.22, -0.07); c.quadraticCurveTo(-0.1, -0.03, -0.06, -0.08); c.arc(0.02, -0.02, 0.135, -2.5, 2.2); c.quadraticCurveTo(-0.16, 0.06, -0.22, -0.07); c.closePath(); }, schnabel = () => { c.beginPath(); c.moveTo(0.13, -0.07); c.lineTo(0.24, -0.02); c.lineTo(0.13, 0.04); c.closePath(); }, fluegel = () => { c.beginPath(); c.moveTo(0.05, -0.02); c.quadraticCurveTo(0.0, -0.05 - 0.17 * fl, -0.15, -0.03 - 0.17 * fl); c.quadraticCurveTo(-0.1, 0.05, 0.05, -0.02); c.closePath(); };
        for (const p of [leib, schnabel]) zug(c, p, 0.2, "#fff"); for (const p of [leib, schnabel]) zug(c, p, 0.11, INK); voll(c, schnabel, "#ff9a1f", 0); voll(c, leib, f, 0); voll(c, fluegel, "#fff", 0.04); circ(c, 0.085, -0.065, 0.032); c.fillStyle = INK; c.fill(); c.restore(); };
      const dreh = fn => () => { c.save(); c.translate(0, 0.8); c.rotate(k); c.translate(0, -0.8); fn(); c.restore(); };
      const kopf = () => { c.beginPath(); c.moveTo(-0.57, 0.22); c.bezierCurveTo(-0.6, -0.16, -0.32, -0.34, 0, -0.34); c.bezierCurveTo(0.32, -0.34, 0.6, -0.16, 0.57, 0.22); c.bezierCurveTo(0.6, 0.62, 0.34, 0.82, 0, 0.82); c.bezierCurveTo(-0.34, 0.82, -0.6, 0.62, -0.57, 0.22); c.closePath(); }, beule = () => { c.beginPath(); c.moveTo(-0.2, -0.24); c.bezierCurveTo(-0.22, -0.7, 0.26, -0.7, 0.24, -0.24); c.closePath(); };
      rand(c, dreh(beule), dreh(kopf)); voegel.filter(q => q.v <= 0).forEach(vogel);
      dreh(() => { zug(c, beule, 0.14, INK); zug(c, kopf, 0.14, INK); voll(c, beule, lauf(c, -0.1, -0.6, 0.1, -0.2, "#ffb3b3", "#ff6b7d"), 0.05); voll(c, kopf, lauf(c, -0.4, -0.3, 0.4, 0.8, "#dcff9a", "#a2e64a", "#57b02c"), 0.05);
        c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.075; c.beginPath(); c.moveTo(-0.44, 0.06); c.quadraticCurveTo(-0.4, -0.12, -0.24, -0.2); c.stroke();
        for (const [a, col, b] of [[0.6, INK, 0.2], [0.6, "#ffd9a8", 0.12], [-0.6, INK, 0.2], [-0.6, "#ffd9a8", 0.12]]) { c.save(); c.translate(0.02, -0.4); c.rotate(a); c.beginPath(); c.moveTo(-0.1, 0); c.lineTo(0.1, 0); c.lineWidth = b * 0.75; c.strokeStyle = col; c.stroke(); c.restore(); }
        c.globalAlpha = 0.5; c.fillStyle = "#2f9a4a"; circ(c, -0.42, 0.46, 0.08); c.fill(); circ(c, 0.42, 0.46, 0.08); c.fill(); c.globalAlpha = 1;
        spirale(c, -0.23, 0.2, 0.21, ph, 1); spirale(c, 0.24, 0.2, 0.18, -ph, -1); 
        const zunge = () => { c.beginPath(); c.moveTo(0.02, 0.53); c.quadraticCurveTo(0.02 + 0.03 * Math.sin(ph), 0.72, 0.11, 0.71); c.quadraticCurveTo(0.2, 0.7, 0.18, 0.53); c.closePath(); }; voll(c, zunge, "#ff7f9f", 0.05); wellmund(c, 0, 0.53, 0.2, 0.03, 0.4); })();
      voegel.filter(q => q.v > 0).forEach(vogel);
    }); } },

  { idee: "Wirbelwind: der Kopf dreht sich zur Windhose, Sterne fliegen mit",
    draw(c, r, t) { raum(c, r * 0.99, () => {
      const w = t * Math.PI, ph = t * TAU, R = [[-0.5, 0.6, 0.0], [-0.22, 0.6, 0.3], [0.06, 0.54, 0.7], [0.32, 0.38, 1.2], [0.54, 0.24, 1.8], [0.72, 0.12, 2.5]].map(([y, b, q]) => ({ y, b, x: 0.075 * Math.sin(w - q) + 0.0 }));
      const ring = ({ x, y, b }) => () => { c.beginPath(); c.ellipse(x, y, b, 0.12 + b * 0.16, 0, 0, TAU); };
      const S = [0, 1, 2, 3].map(i => { const a = -w + i * TAU / 4 + 0.4; return { x: Math.cos(a) * 0.62, y: 0.38 + Math.sin(a) * 0.14 + 0.04 * Math.sin(w * 2 + i * 2), v: Math.sin(a), col: ["#ffd93b", "#ff6fa5", "#ffd93b", "#7fffd0"][i], w: a, s: 0.13 }; });
      const st = s => { const p = sternP(c, s.x, s.y, s.s * (0.9 + 0.2 * s.v), s.w); zug(c, p, 0.17, "#fff"); zug(c, p, 0.1, INK); voll(c, p, s.col, 0); };
      rand(c, ...R.map(ring)); S.filter(s => s.v <= 0).forEach(st); for (const q of R) zug(c, ring(q), 0.14, INK);
      const F = ["#9ad8ff", "#7ab8ff", "#7ab8ff", "#5f8df5", "#4f6be6", "#4350cf"];
      for (let i = R.length - 1; i >= 0; i--) { const q = R[i]; if (i !== 1) voll(c, ring(q), lauf(c, q.x - q.b, 0, q.x + q.b, 0, "#d3f0ff", F[i], F[Math.min(5, i + 2)]), 0.05); }
      { const q = R[1], p = () => { c.beginPath(); c.moveTo(R[0].x - 0.6, R[0].y); c.bezierCurveTo(q.x - 0.68, -0.2, q.x - 0.64, 0.12, R[2].x - 0.5, 0.12); c.quadraticCurveTo(R[2].x, 0.32, R[2].x + 0.5, 0.12); c.bezierCurveTo(q.x + 0.64, 0.12, q.x + 0.68, -0.2, R[0].x + 0.6, R[0].y); c.closePath(); }; voll(c, p, lauf(c, -0.6, 0, 0.6, 0, "#d3f0ff", "#8fcaff", "#5c93f2"), 0.05); }
      // offener Trichter oben mit Strudel
      voll(c, ring(R[0]), "#3b4fc4", 0.06); for (const [k, col] of [[0.72, "#6f9cf5"], [0.4, "#b9e3ff"]]) { c.beginPath(); c.ellipse(R[0].x, R[0].y + 0.02, 0.6 * k, 0.2 * k, 0, -ph, -ph + 4.2); c.strokeStyle = col; c.lineWidth = 0.055; c.stroke(); }
      const m = R[1].x; spirale(c, m - 0.23, -0.12, 0.19, ph, 1); spirale(c, m + 0.23, -0.12, 0.19, -ph, -1); c.beginPath(); c.ellipse(m, 0.135, 0.11, 0.075 + 0.015 * Math.sin(ph), 0, 0, TAU); c.fillStyle = "#ff6f9a"; c.fill(); ink(c, 0.055);
      for (const i of [3, 4]) { const q = R[i], a = ph * 1 + i; c.beginPath(); c.ellipse(q.x, q.y, q.b * 0.72, 0.1, 0, 0.5 + 0.35 * Math.sin(a), 2.0 + 0.35 * Math.sin(a)); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.05; c.stroke(); }
      S.filter(s => s.v > 0).forEach(st);
    }); } },
];
