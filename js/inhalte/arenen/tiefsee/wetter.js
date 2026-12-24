// Stimmungen in der Tiefsee. leuchtnacht: Nachts gehen die Quallen als Laternen spazieren. mittag: Die Sonne reicht bis zum Grund.
import { blit, ell, FT, glow, JUBEL, layer, lin, rng, shape, streu, TAU, TEAM_RGB, wetterAugen, wetterGlanz, wetterHell, wetterHopser, wetterJubel, wetterLauf, wetterOrt, wetterQuer, wetterSchatten, wetterSchein } from "../../zeichnen.js";

// ---------- Leuchtnacht ----------
const QUALLEN = [[-690, 40, 1.1, "120,230,255", "#4bb8f0"], [-440, 128, 0.62, "255,150,230", "#e06ad0"], [-250, -40, 0.42, "190,150,255", "#8f6cf0"], [300, -30, 0.46, "120,255,210", "#3fcf9e"], [480, 110, 0.72, "190,150,255", "#8f6cf0"], [720, 20, 1, "255,150,230", "#e06ad0"]];
function qualle(c, s, t, [x, y, q, rgb, f], i) {
  const g = wetterJubel(s), puls = s.calm ? 0.3 : Math.sin(t * 1.5 + i * 1.7), X = wetterOrt(x) + Math.sin(t * 0.16 + i) * 40, Y = Math.max(y, s.y0 + 160) + Math.sin(t * 0.36 + i * 2) * 26 - puls * 6 - g * 14, licht = g > 0.2 && (i > 2 ? 1 : 0) === s.goalI ? TEAM_RGB[s.goalI] : rgb;
  // Lichtschein im Wasser und farbige Lichtinsel auf dem Sand, die mitwandert
  wetterHell(c, () => { wetterSchein(c, X, Y, 165 * q * (1 + 0.25 * g), licht, 0.62 + 0.12 * puls); wetterSchein(c, X, FT + 40 + 120 * q, (150 + 130 * q) * (1 + 0.15 * g), licht, 0.5 + 0.07 * puls, 0.3); });
  c.save(); c.translate(X, Y); c.scale(q, q);
  for (let k = -3; k <= 3; k++) { c.strokeStyle = `rgba(${rgb},${k % 2 ? 0.55 : 0.85})`; c.lineWidth = k % 2 ? 3.5 : 6; c.beginPath(); c.moveTo(k * 11, 4); c.bezierCurveTo(k * 12 + Math.sin(t * 1.4 + k + i) * 10, 34, k * 9 - Math.sin(t * 1.2 + k) * 12, 58, k * 13 + Math.sin(t + k + i) * 14, 84 + (k % 2) * 16); c.stroke(); }
  c.scale(1 + puls * 0.06, 1 - puls * 0.06);
  blit(c, layer("wetter-qualle" + f, -54, -58, 54, 20, b => {
    shape(b, z => { z.moveTo(-46, 4); z.bezierCurveTo(-50, -68, 50, -68, 46, 4); for (let k = 3; k >= -3; k--) z.quadraticCurveTo(k * 13 + 6, 16, k * 13 - 6, 4); z.closePath(); }, lin(b, -50, 8, [[0, "#f4fdff"], [0.45, f], [1, f]]), "#132a63", 4.5);
    b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(-18, -32, 7, 12, 0.6, 0, TAU); b.fill(); b.fillStyle = "#132a63"; for (const e of [-13, 13]) { b.beginPath(); b.arc(e, -12, 4.2, 0, TAU); b.fill(); } b.strokeStyle = "#132a63"; b.lineWidth = 3; b.beginPath(); b.arc(0, -10, 7, 0.3, Math.PI - 0.3); b.stroke();
  })); c.restore();
}
/** Einsiedlerkrebs mit Leuchthaus */
function krebs(c, s, t) {
  const x = wetterOrt(-430 + Math.sin(t * 0.13) * 90), q = 1.6, boden = FT + 30, ball = s.ball && { x: (s.ball.x - x) / q, y: (s.ball.y - boden) / q }; c.save(); c.translate(x, boden); c.scale(q, q); krebsbild(c, { ...s, ball }, t); c.restore();
}
function krebsbild(c, s, t) {
  const x = 0, y = -wetterHopser(s, 0, 18), L = "#4a1f3e", g = wetterJubel(s), w = s.calm ? 0 : Math.sin(t * 6) * 3;
  wetterHell(c, () => wetterSchein(c, x - 8, y - 22, 80, g > 0.2 ? TEAM_RGB[s.goalI] : "255,205,120", 0.7)); wetterSchatten(c, x, 1, 34);
  c.strokeStyle = L; c.lineWidth = 6; c.beginPath(); for (const k of [0, 1, 2]) { c.moveTo(x + 6 + k * 8, y - 8); c.lineTo(x + 10 + k * 10 + (k % 2 ? w : -w), y + 1); } c.stroke();
  blit(c, layer("wetter-krebs", -40, -54, 44, 4, b => { shape(b, ell(20, -13, 15, 11), "#ff7a5a", L, 4); shape(b, z => { z.moveTo(-34, -2); z.bezierCurveTo(-40, -52, 14, -58, 18, -14); z.quadraticCurveTo(10, 0, -34, -2); z.closePath(); }, "#ffdf9a", L, 4.5); b.strokeStyle = "#d58a4a"; b.lineWidth = 4; b.beginPath(); b.arc(-8, -22, 13, 0.4, 5.4); b.stroke(); b.beginPath(); b.arc(-8, -21, 5, 0.4, 5); b.stroke(); }), x, y);
  wetterAugen(c, x + 24, y - 27, 6, 4.6, s.ball, L);
}
// ---------- Mittagssonne ----------
/** Meeresschildkröte zieht hoch oben durchs Licht */
function schildkroete(c, s, t) {
  const p = wetterLauf(t * 0.014 + 0.62), x = s.x0 - 130 + p * (s.x1 - s.x0 + 260), y = Math.max(20, s.y0 + 220) + Math.sin(t * 0.5) * 16, f = s.calm ? 0.2 : Math.sin(t * 1.5) * 0.45, L = "#123f52";
  c.save(); c.translate(x, y); c.rotate(-0.1); c.scale(0.92, 0.92);
  for (const [dx, dy, l, a] of [[34, 10, 66, 0.9 + f], [-42, 12, 36, 2 - f * 0.6]]) { c.save(); c.translate(dx, dy); c.rotate(a); shape(c, z => { z.moveTo(0, -11); z.quadraticCurveTo(l * 0.7, -18, l, 4); z.quadraticCurveTo(l * 0.5, 14, 0, 11); z.closePath(); }, "#6cc38a", L, 4); c.restore(); }
  blit(c, layer("wetter-schildkroete", -80, -50, 112, 40, b => {
    shape(b, ell(82, -6, 22, 16), "#8fdc9c", L, 4); b.fillStyle = L; b.beginPath(); b.arc(89, -9, 3.6, 0, TAU); b.fill(); b.strokeStyle = L; b.lineWidth = 3; b.beginPath(); b.arc(92, -3, 7, 0.5, 1.9); b.stroke();
    shape(b, z => { z.moveTo(-68, 10); z.quadraticCurveTo(-54, -42, 6, -42); z.quadraticCurveTo(58, -38, 66, 8); z.quadraticCurveTo(0, 28, -68, 10); z.closePath(); }, lin(b, -42, 20, [[0, "#e6b45c"], [1, "#a5683c"]]), L, 5); b.strokeStyle = "rgba(90,50,40,.6)"; b.lineWidth = 4; b.beginPath(); for (const u of [-34, 0, 34]) { b.moveTo(u - 8, -36 + Math.abs(u) * 0.2); b.lineTo(u, -8); b.lineTo(u + 6, 16); } b.moveTo(-58, -8); b.lineTo(60, -8); b.stroke();
  })); c.restore();
}
function fischschwarm(c, s, t) {
  const g = s.goalT < JUBEL && !s.calm ? wetterJubel(s) : 0, farbe = ["#ffcf3f", "#ff8f4a"];
  for (let i = 0; i < 16; i++) {
    const [a, d] = streu(i + 1), x = wetterQuer(s, wetterLauf(a * 0.24 - t * 0.022 + 0.95)), y = 150 + d * 84 + Math.sin(t * 1.2 + i) * 6, w = i * 2.4, X = x + Math.cos(w) * 120 * g, Y = y - 40 * g + Math.sin(w) * 70 * g, q = 0.7 + d * 0.4;
    c.save(); c.translate(X, Y); c.rotate(g * Math.sin(w) * 0.8); c.scale(-q, q); blit(c, layer("wetter-fisch" + (i % 2), -26, -14, 22, 14, b => { const L = "#17405e"; shape(b, z => { z.moveTo(-10, 0); z.lineTo(-23, -10); z.lineTo(-20, 0); z.lineTo(-23, 10); z.closePath(); }, farbe[i % 2], L, 3); shape(b, ell(2, 0, 16, 10), farbe[i % 2], L, 3); b.fillStyle = "rgba(255,255,255,.8)"; b.fillRect(-2, -8, 4, 16); b.fillStyle = L; b.beginPath(); b.arc(10, -2, 2.4, 0, TAU); b.fill(); })); c.restore();
  }
}
/** Lichtvorhang von der Oberfläche; jede Bahn schwankt für sich */
function vorhang(c, s, t) {
  const h = FT - s.y0 + 40, l = layer("wetter-bahn", -90, 0, 90, 600, b => { for (let k = 0; k < 6; k++) { const q = (k + 1) / 6; b.fillStyle = lin(b, 0, 600, [[0, "rgba(214,255,240,.09)"], [0.7, "rgba(190,250,240,.05)"], [1, "rgba(190,250,240,0)"]]); b.beginPath(); b.moveTo(-34 * q, 0); b.lineTo(34 * q, 0); b.lineTo(88 * q, 600); b.lineTo(-88 * q, 600); b.fill(); } }, 0.4);
  wetterHell(c, () => { for (let i = 0; i < 6; i++) { c.save(); c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 0.5 + i * 2.1); c.translate(wetterQuer(s, (i + 0.4) / 6) + Math.sin(t * 0.2 + i) * 30, s.y0); c.rotate(-0.16 + Math.sin(t * 0.17 + i) * 0.05); c.scale(0.8 + (i % 3) * 0.35, h / 560); blit(c, l); c.restore(); } });
}

export default {
  leuchtnacht: {
    karte: { ton: ["#4a68b4", "#5570ba", "#4c62b0"], feld: ["190,215,255", 0.4], lampen: [[-650, 120, 380, "120,220,255", 0.42], [620, 110, 380, "220,170,255", 0.42], [0, FT, 560, "150,220,255", 0.12, 0.3]] },
    ton: [["color", [[FT - 5, "rgba(60,110,190,0)"], [FT, "rgba(50,84,210,.75)"]]]],
    mal(c, s, t) {
      wetterHell(c, () => { for (let i = 0; i < 24; i++) { const [a, d] = streu(i + 1), f = Math.sin(t * 0.8 + i * 2.3) ** 2; wetterSchein(c, wetterQuer(s, wetterLauf(a + t * 0.003)), s.y0 + 70 + d * (FT - s.y0 - 80) + Math.sin(t * 0.5 + i) * 12, 7 + (i % 3) * 3, i % 4 ? "110,235,255" : "200,255,150", 0.25 + 0.65 * f); } });
      QUALLEN.forEach((q, i) => qualle(c, s, t, q, i)); krebs(c, s, t);
    },
  },
  mittag: {
    karte: { art: "screen", ton: ["#23808f", "#1c6478", "#1c2a24"] },
    boden(b, R) {
      // Lichtflecken der Wellen auf dem Sand, nach vorn größer
      const r = rng(19); wetterHell(b, () => { for (let i = 0; i < 40; i++) { const y = FT + 16 + r() ** 1.4 * 330, q = 0.45 + (y - FT) / 420; glow(b, r(R.x0, R.x1), y, r(60, 150) * q, "255,252,205", r(0.1, 0.22), 0.16); } });
      wetterGlanz(b, R, [[-250, 260, "255,250,200", 0.16], [420, 220, "255,250,200", 0.14]]);
    },
    mal(c, s, t) {
      vorhang(c, s, t); schildkroete(c, s, t); fischschwarm(c, s, t);
      if (s.goalT < JUBEL && !s.calm) { c.strokeStyle = "rgba(240,255,255,.85)"; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 22; i++) { const [a, d] = streu(i + 1), y = FT - (s.goalT - d * 0.8) * 230, x = wetterOrt((s.goalI ? 1 : -1) * (300 + a * 560)) + Math.sin(s.goalT * 4 + i) * 8, q = 5 + (i % 4) * 3; if (y > FT || y < s.y0) continue; c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } c.stroke(); }
    },
  },
};
