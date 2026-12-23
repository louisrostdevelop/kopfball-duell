// Laune „Müde“: drei Skizzen (Schleife 2 s)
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
/** Auge mit Lid: zu = 0 offen .. 1 geschlossen */
const auge = (c, x, y, s, zu, lid, bx = 0, by = 0.1) => {
  if (zu > 0.74) { c.beginPath(); c.arc(x, y - s * 0.1, s * 0.75, Math.PI * 0.12, Math.PI * 0.88); ink(c, 0.07); for (const a of [0.25, 0.75]) { c.beginPath(); c.moveTo(x + Math.cos(a * Math.PI) * s * 0.75, y - s * 0.1 + Math.sin(a * Math.PI) * s * 0.75); c.lineTo(x + Math.cos(a * Math.PI) * s * 1.1, y - s * 0.1 + Math.sin(a * Math.PI) * s * 1.1); ink(c, 0.05); } return; }
  const p = () => { c.beginPath(); c.ellipse(x, y, s * 0.86, s, 0, 0, TAU); }; voll(c, p, "#fff", 0);
  drin(c, p, () => { circ(c, x + bx * s, y + by * s + zu * s * 0.25, s * 0.5); c.fillStyle = INK; c.fill(); circ(c, x + bx * s - s * 0.18, y + (by - 0.18) * s + zu * s * 0.3, s * 0.17); c.fillStyle = "#fff"; c.fill(); const h = y - s + 2 * s * zu; c.fillStyle = lid; c.fillRect(x - s, y - s * 1.1, s * 2, h - y + s * 1.1); c.beginPath(); c.moveTo(x - s, h); c.lineTo(x + s, h); ink(c, 0.055); });
  p(); ink(c, 0.055);
};
const maul = (c, x, y, w, h) => { const p = () => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); }; if (h < 0.035) { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 0.04, x + w, y); ink(c, 0.07); return; } voll(c, p, "#5b1740", 0); drin(c, p, () => { c.beginPath(); c.ellipse(x, y + h * 0.75, w * 0.8, h * 0.6, 0, 0, TAU); c.fillStyle = "#ff7f9f"; c.fill(); }); p(); ink(c, 0.06); };
const stern = (c, x, y, s, col, w = 0, l = 0.05) => { const p = () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = w - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? s * 0.5 : s; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }; voll(c, p, col, l); };
const krater = (c, col, liste) => { c.fillStyle = col; for (const [x, y, q] of liste) { c.beginPath(); c.ellipse(x, y, q, q * 0.85, 0, 0, TAU); c.fill(); } };
const gaehn = u => weich(0.0, 0.3, u) * (1 - weich(0.55, 0.75, u));
const mod1 = x => ((x % 1) + 1) % 1;

export const varianten = [
  { idee: "Mondsichel gähnt, der Bommel pendelt in der Bucht",
    draw(c, r, t) { raum(c, r * 0.97, () => {
      const u = mod1(t / 2 + 0.36), g = gaehn(u), zu = Math.max(0.42 + 0.58 * weich(0.1, 0.35, u) * (1 - weich(0.86, 1, u)), 0.42), p = 0.05 * welle(t, 2), k = g * 0.07;
      c.rotate(-0.06 - g * 0.09 + 0.02 * welle(t, 2));
      const mond = () => { c.beginPath(); c.moveTo(0.3, -0.62); c.bezierCurveTo(-0.3, -0.86, -0.84, -0.5, -0.84, 0.02); c.bezierCurveTo(-0.84, 0.52, -0.46, 0.84, -0.02, 0.84); c.bezierCurveTo(0.3, 0.84, 0.56, 0.7, 0.67, 0.46); c.bezierCurveTo(0.5, 0.58, 0.34, 0.6 + k, 0.24, 0.53 + k); c.quadraticCurveTo(0.12, 0.46 + k, 0.13, 0.34 + k); c.lineTo(0.13, 0.16); c.quadraticCurveTo(0.3, 0.17, 0.32, 0.05); c.quadraticCurveTo(0.31, -0.05, 0.16, -0.12); c.quadraticCurveTo(0.08, -0.3, 0.3, -0.62); c.closePath(); };
      const bx = 0.6 + p, by = -0.02 + Math.abs(p) * 0.2;
      const muetze = () => { c.beginPath(); c.moveTo(-0.72, -0.4); c.bezierCurveTo(-0.55, -0.84, -0.05, -0.98, 0.33, -0.76); c.bezierCurveTo(0.58, -0.6, 0.66 + p * 0.5, -0.38, bx + 0.05, by - 0.08); c.lineTo(bx - 0.06, by - 0.06); c.bezierCurveTo(0.48 + p * 0.5, -0.3, 0.38, -0.36, 0.24, -0.34); c.closePath(); };
      const bund = () => { c.beginPath(); c.moveTo(-0.72, -0.4); c.quadraticCurveTo(-0.22, -0.5, 0.2, -0.28); };
      const bom = () => circ(c, bx, by, 0.13);
      rand(c, mond, muetze, bom); circ(c, 0.33, -0.2, 0.12); c.fillStyle = INK; c.fill(); zug(c, bund, 0.4, "#fff"); zug(c, bund, 0.28, INK);
      zug(c, mond, 0.14, INK); voll(c, mond, lauf(c, -0.7, -0.5, 0.4, 0.8, "#fff9dc", "#ffe9a0", "#f2b85c"), 0);
      drin(c, mond, () => { krater(c, "rgba(214,140,60,.38)", [[-0.6, 0.22, 0.1], [-0.42, 0.52, 0.13], [-0.68, -0.02, 0.05], [0.12, 0.72, 0.07]]); c.globalAlpha = 0.5; circ(c, -0.24, 0.24, 0.1); c.fillStyle = "#ff8a80"; c.fill(); c.globalAlpha = 1; });
      // Mund sitzt an der Kante und reißt weit auf
      drin(c, mond, () => maul(c, 0.06, 0.36 + k * 0.5, 0.1 + 0.07 * g, 0.03 + 0.15 * g)); mond(); ink(c, 0.05);
      auge(c, -0.1, -0.05, 0.19, zu, "#ffd477", 0.25);
      voll(c, muetze, lauf(c, -0.5, -0.8, 0.5, -0.2, "#6f7bff", "#3b3fd0", "#2a2a96"), 0.07); drin(c, muetze, () => { stern(c, -0.26, -0.68, 0.085, "#ffe14d", 0.3, 0); stern(c, 0.12, -0.58, 0.07, "#ffe14d", -0.2, 0); stern(c, 0.47, -0.42, 0.05, "#ffe14d", 0.2, 0); });
      zug(c, bund, 0.21, INK); zug(c, bund, 0.13, "#fff"); voll(c, bom, "#fff", 0.065);
      { const q = weich(0.35, 0.5, u) * (1 - weich(0.8, 0.95, u)); if (q > 0.45) { c.beginPath(); c.ellipse(-0.3, 0.08 + 0.12 * weich(0.5, 0.9, u), 0.045 * q, 0.065 * q, 0, 0, TAU); c.fillStyle = "#7fdcff"; c.fill(); ink(c, 0.035); } }
    }); } },

  { idee: "Silbermond gähnt so breit, dass die Mütze hüpft",
    draw(c, r, t) { raum(c, r * 0.99, () => {
      const u = mod1(t / 2 + 0.34), g = gaehn(u), zu = 0.45 + 0.55 * weich(0.05, 0.28, u) * (1 - weich(0.82, 1, u)), p = 0.06 * welle(t, 2);
      const hoch = 0.05 * g; c.translate(-0.04, 0); c.rotate(0.03 * welle(t, 2));
      const kugel = () => { c.beginPath(); c.ellipse(0, 0.2, 0.66 - 0.03 * g, 0.62 + 0.035 * g, 0, 0, TAU); };
      const bx = 0.7 + p * 0.5, by = 0.1 + p - hoch;
      const muetze = () => { c.beginPath(); c.moveTo(-0.56, -0.2 - hoch); c.bezierCurveTo(-0.5, -0.66, -0.2, -0.86 - hoch * 0.4, 0.14, -0.8 - hoch * 0.4); c.bezierCurveTo(0.56, -0.74, 0.78, -0.4, bx + 0.05, by - 0.06); c.lineTo(bx - 0.07, by - 0.08); c.bezierCurveTo(0.62, -0.28, 0.56, -0.34, 0.5, -0.2 - hoch); c.closePath(); };
      const bund = () => { c.beginPath(); c.moveTo(-0.54, -0.18 - hoch); c.quadraticCurveTo(0, -0.38 - hoch, 0.53, -0.18 - hoch); };
      const bom = () => circ(c, bx, by, 0.14);
      rand(c, kugel, muetze, bom); zug(c, bund, 0.44, "#fff"); zug(c, bund, 0.31, INK); zug(c, kugel, 0.14, INK);
      voll(c, kugel, lauf(c, -0.4, -0.3, 0.5, 0.8, "#f4f6ff", "#c3cdf2", "#8793d0"), 0);
      drin(c, kugel, () => { krater(c, "rgba(96,108,180,.42)", [[-0.5, 0.42, 0.1], [0.52, 0.34, 0.08], [0.36, 0.7, 0.1], [-0.3, 0.74, 0.07]]); c.globalAlpha = 0.55; c.fillStyle = "#ff8fb0"; circ(c, -0.4, 0.27, 0.1); c.fill(); circ(c, 0.4, 0.27, 0.1); c.fill(); c.globalAlpha = 1; });
      kugel(); ink(c, 0.05);
      auge(c, -0.24, 0.06 - 0.03 * g, 0.18, zu, "#a4afe2"); auge(c, 0.24, 0.06 - 0.03 * g, 0.18, Math.min(1, zu), "#a4afe2"); maul(c, 0, 0.46 + 0.03 * g, 0.13 + 0.09 * g, 0.02 + 0.22 * g);
      voll(c, muetze, "#ff5c7c", 0); drin(c, muetze, () => { c.strokeStyle = "#fff"; c.lineWidth = 0.13; for (const [a, b, d, e] of [[-0.42, -0.9, -0.24, -0.1], [-0.02, -1, 0.06, -0.1], [0.34, -0.95, 0.3, -0.2], [0.8, -0.6, 0.42, -0.3], [0.9, -0.24, 0.5, -0.2]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } }); muetze(); ink(c, 0.07);
      zug(c, bund, 0.24, INK); zug(c, bund, 0.155, "#fff"); voll(c, bom, "#fff", 0.065);
      { const q = weich(0.3, 0.45, u) * (1 - weich(0.75, 0.9, u)); if (q > 0.45) for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.45, 0.12 + 0.1 * weich(0.45, 0.85, u), 0.045 * q, 0.065 * q, 0, 0, TAU); c.fillStyle = "#6fd8ff"; c.fill(); ink(c, 0.035); } }
    }); } },

  { idee: "Mond nickt im Wolkenbett ein, Schlafblase platzt",
    draw(c, r, t) { raum(c, r * 0.86, () => { c.translate(0, -0.12);
      const u = mod1(t / 2 + 0.55), sink = weich(0.05, 0.75, u) * (1 - weich(0.82, 0.9, u)), wach = weich(0.8, 0.86, u) * (1 - weich(0.94, 1, u)), zu = Math.min(1, 0.4 + 0.75 * weich(0.0, 0.3, u)) * (1 - 0.75 * wach), blase = weich(0.25, 0.78, u) * (u < 0.8 ? 1 : 0);
      const dreh = fn => () => { c.save(); c.translate(-0.02, 0.0 + sink * 0.07 - wach * 0.04); c.rotate(-0.06 + sink * 0.13); fn(); c.restore(); };
      const kugel = () => circ(c, 0, 0, 0.53), p = 0.05 * welle(t, 2);
      const kappe = () => { c.beginPath(); c.moveTo(-0.47, -0.2); c.bezierCurveTo(-0.46, -0.62, -0.12, -0.82, 0.12, -0.8); c.bezierCurveTo(0.42, -0.8, 0.68, -0.56, 0.7 + p, -0.22); c.lineTo(0.6 + p, -0.2); c.bezierCurveTo(0.56, -0.36, 0.5, -0.36, 0.45, -0.2); c.closePath(); };
      const bund = () => { c.beginPath(); c.moveTo(-0.45, -0.2); c.quadraticCurveTo(0, -0.38, 0.44, -0.2); };
      const bomP = () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = p * 3 - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.085 : 0.165; c.lineTo(0.65 + p + Math.cos(a) * q, -0.12 + Math.sin(a) * q); } c.closePath(); };
      const at = 0.015 * welle(t, 2), wolke = () => { c.beginPath(); c.save(); c.translate(0, 0.33); c.scale(1, 0.62); c.moveTo(-0.6, 0.76); c.bezierCurveTo(-0.92, 0.72, -0.9, 0.36 - at, -0.62, 0.38 - at); c.bezierCurveTo(-0.56, 0.16 - at, -0.24, 0.2 - at, -0.2, 0.36 - at); c.bezierCurveTo(-0.08, 0.2 + at, 0.26, 0.18 + at, 0.3, 0.38 + at); c.bezierCurveTo(0.42, 0.24 + at, 0.7, 0.28 + at, 0.68, 0.46 + at); c.bezierCurveTo(0.9, 0.5, 0.82, 0.76, 0.58, 0.76); c.closePath(); c.restore(); };
      rand(c, dreh(kugel), dreh(kappe), dreh(bomP), wolke); dreh(() => { zug(c, bund, 0.42, "#fff"); zug(c, bund, 0.29, INK); })();
      dreh(() => {
        zug(c, kugel, 0.14, INK); voll(c, kugel, lauf(c, -0.4, -0.4, 0.4, 0.5, "#fff6cf", "#ffdf8c", "#f0a95a"), 0); drin(c, kugel, () => krater(c, "rgba(214,130,60,.35)", [[-0.42, 0.06, 0.07], [0.42, 0.12, 0.08], [0.34, 0.32, 0.05]]));
        c.globalAlpha = 0.55; c.fillStyle = "#ff8a80"; circ(c, -0.33, 0.17, 0.08); c.fill(); circ(c, 0.35, 0.17, 0.08); c.fill(); c.globalAlpha = 1;
        auge(c, -0.18, 0.0, 0.15, zu, "#ffcb6b"); auge(c, 0.2, 0.0, 0.15, zu, "#ffcb6b");
        voll(c, kappe, lauf(c, -0.3, -0.8, 0.5, -0.2, "#37d6c0", "#1295a8"), 0.07); drin(c, kappe, () => { c.fillStyle = "#d8fff4"; for (const [x, y] of [[-0.2, -0.5], [0.06, -0.66], [0.16, -0.42], [0.36, -0.58], [0.56, -0.4]]) { circ(c, x, y, 0.05); c.fill(); } });
        zug(c, bund, 0.22, INK); zug(c, bund, 0.14, "#fff"); voll(c, bomP, "#ffd93b", 0.055);
        maul(c, 0.02, 0.24, 0.05 + 0.02 * wach, 0.075 * wach);
      })();
      voll(c, wolke, lauf(c, 0, 0.45, 0, 0.82, "#ffffff", "#dfe9ff", "#9fb6ee"), 0.07); c.strokeStyle = "#a9bdf0"; c.lineWidth = 0.05; c.beginPath(); c.arc(-0.42, 0.68, 0.11, Math.PI * 1.1, Math.PI * 1.75); c.stroke(); c.beginPath(); c.arc(0.42, 0.7, 0.11, Math.PI * 1.2, Math.PI * 1.85); c.stroke();
      const nx = 0.02, ny = 0.13 + sink * 0.07, q = 0.05 + 0.2 * blase;
      if (blase > 0.05) { const X = nx + q * 0.75, Y = ny + q * 0.45; circ(c, X, Y, q); c.fillStyle = "rgba(150,226,255,.82)"; c.fill(); ink(c, 0.05); c.beginPath(); c.arc(X, Y, q * 0.62, Math.PI * 1.05, Math.PI * 1.5); c.strokeStyle = "#fff"; c.lineWidth = 0.045; c.stroke(); }
      if (u >= 0.8 && u < 0.94) { const k = (u - 0.8) / 0.14; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, d = 0.2 + 0.13 * k; circ(c, 0.22 + Math.cos(a) * d, 0.3 + Math.sin(a) * d, 0.05 * (1 - k * 0.7)); c.fillStyle = "#c4f1ff"; c.fill(); ink(c, 0.035); } }
    }); } },
];
