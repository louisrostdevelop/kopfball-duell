// Stimmungen in den Backrooms. rohrbruch: Drinnen regnet es, und die Ente freut sich. leuchtsterne: Licht aus, Leuchtsterne an.
import { INK, TAU } from "../paint.js";
import { blit, box, ell, glow, layer, linX, rng, shape, star, streu } from "../layers.js";
import { FT, JUBEL, TEAM_RGB, at, ente, glanz, hell, hopser, jubel, lauf, ort, quer, ringe, schatten, schein } from "./teile.js";

// ---------- Rohrbruch ----------
const EIMER = [[-640, "#e8573f", 1], [-380, "#3f9fe0", 0.86], [390, "#56b85a", 0.9], [650, "#f0b429", 1.04]];
/** Eimer fängt die Tropfen; beim Tor schießt eine Fontäne heraus */
function eimer(c, s, t, [x, f, q], k) {
  const X = ort(x), y = FT + 20, oben = y - 50 * q, g = !s.calm && s.goalT < JUBEL && (k > 1 ? 1 : 0) === s.goalI ? jubel(s) : 0;
  schatten(c, X, y, 36 * q, 0.3);
  c.fillStyle = "#d8f6ff"; c.beginPath(); for (let j = 0; j < 3; j++) { const u = lauf(t * 0.62 + j / 3 + k * 0.27), v = u * u, Y = s.y0 + v * (oben - s.y0); c.moveTo(X, Y - 15); c.quadraticCurveTo(X + 6.5, Y - 2, X, Y + 5); c.quadraticCurveTo(X - 6.5, Y - 2, X, Y - 15); } c.fill(); c.strokeStyle = "rgba(40,90,120,.7)"; c.lineWidth = 2; c.stroke();
  const p = lauf(t * 1.86 + k * 0.81); if (p < 0.5) { c.strokeStyle = `rgba(225,248,255,${1 - p * 2})`; c.lineWidth = 3.5; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(X + d * 7, oben - 2); c.quadraticCurveTo(X + d * (12 + p * 22), oben - 18 - p * 14, X + d * (17 + p * 30), oben - 4); } c.stroke(); }
  if (g > 0) { const h = 95 * g; for (const [w, col] of [[22, "rgba(60,150,190,.55)"], [14, "#d8f6ff"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(X, oben); c.quadraticCurveTo(X + d * 6, oben - h * 1.5, X + d * 38, oben - h * 0.45); } c.stroke(); } }
  c.save(); c.translate(X, y); c.scale(q, q); blit(c, layer("stimm-eimer" + f, -38, -84, 38, 4, b => {
    b.strokeStyle = INK; b.lineWidth = 7; b.beginPath(); b.arc(0, -46, 31, Math.PI * 1.06, Math.PI * 1.94); b.stroke(); b.strokeStyle = "#d9e2ea"; b.lineWidth = 3; b.stroke();
    shape(b, z => { z.moveTo(-31, -50); z.lineTo(31, -50); z.lineTo(23, 0); z.lineTo(-23, 0); z.closePath(); }, linX(b, -31, 31, [[0, f], [0.3, "#fff"], [0.42, f], [1, f]]), INK, 4.5); shape(b, ell(0, -50, 31, 7), "#8fdcf4", INK, 4);
  })); c.restore();
}
// ---------- Leuchtsterne ----------
/** Aufkleber an Wand und Decke: Sterne, Mond und Ringplanet, wie im Kinderzimmer */
const kleber = rgb => b => {
  const f = "#e9ffb4", r = rng(27), an = (x, y, q, fn) => { glow(b, x, y, q * 2.8, rgb, 0.5); fn(); };
  for (let i = 0; i < 34; i++) { const [a, d] = streu(i + 1), x = ort(-880 + a * 1760), y = -190 + d * 330, q = r(8, 19); if (Math.hypot((x - ort(-560)) / 1.3, y + 20) < 90 || Math.hypot((x - ort(560)) / 1.3, y + 10) < 95) continue; an(x, y, q, () => shape(b, star(x, y, q * 0.48, q, 5, r(0, 1)), f, "rgba(60,110,60,.8)", 2.5)); }
  const mx = ort(-560); an(mx, -20, 46, () => shape(b, z => { z.arc(mx, -20, 44, 0.7, 4.7); z.arc(mx + 21, -33, 36, 4.25, 1.15, true); z.closePath(); }, f, "rgba(60,110,60,.8)", 3.5)); b.fillStyle = "rgba(60,110,60,.9)"; b.beginPath(); b.arc(mx - 24, -28, 3.4, 0, TAU); b.fill(); b.strokeStyle = "rgba(60,110,60,.9)"; b.lineWidth = 3; b.beginPath(); b.arc(mx - 20, -14, 8, 0.5, 2.2); b.stroke();
  const px = ort(560); an(px, -10, 46, () => { shape(b, ell(px, -10, 32), f, "rgba(60,110,60,.8)", 3.5); b.lineCap = "round"; for (const [w, col] of [[11, "rgba(60,110,60,.85)"], [6, f]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.ellipse(px, -10, 58, 15, -0.28, -0.35, Math.PI + 0.35); b.stroke(); } });
};
/** Nachtlicht in der Steckdose: kleiner Mond mit Schlafmütze */
function nachtlicht(c, s, t, x, k) {
  const X = ort(x), y = FT - 44, g = jubel(s), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,196,120";
  hell(c, () => { schein(c, X, y, 190 * (1 + 0.3 * g), rgb, 0.66 + (s.calm ? 0 : 0.06 * Math.sin(t * 0.9 + k))); schein(c, X, FT + 24, 210, rgb, 0.5, 0.22); });
  blit(c, layer("stimm-nachtlicht", -52, -70, 60, 52, b => { b.scale(1.5, 1.5); shape(b, box(-9, 14, 18, 16, 4), "#f4f0e0", INK, 3.5); shape(b, ell(0, 0, 21), "#ffe9a8", INK, 4); shape(b, z => { z.moveTo(-20, -8); z.quadraticCurveTo(-6, -44, 28, -26); z.quadraticCurveTo(16, -22, 20, -8); z.quadraticCurveTo(0, -18, -20, -8); z.closePath(); }, "#5f86e8", INK, 3.5); shape(b, ell(29, -24, 6), "#fff", INK, 3); b.strokeStyle = INK; b.lineWidth = 3; b.beginPath(); for (const e of [-8, 8]) { b.moveTo(e - 4, 0); b.quadraticCurveTo(e, 4, e + 4, 0); } b.moveTo(-5, 9); b.quadraticCurveTo(0, 13, 5, 9); b.stroke(); }), X, y);
}

export const backrooms = {
  rohrbruch: {
    ton: [["soft-light", "rgba(255,252,236,.5)"], ["screen", [[FT, "rgba(24,50,66,0)"], [FT + 60, "rgba(24,50,66,.8)"]]]],
    boden(b, R) {
      glanz(b, R, [[-640, 80, "235,255,255", 0.34], [-380, 70, "235,255,255", 0.26], [60, 160, "255,250,205", 0.24], [390, 70, "235,255,255", 0.26], [650, 80, "235,255,255", 0.34]]);
      // flaches Wasser an der hinteren Feldkante, dort schwimmt die Ente
      const x = ort(40); b.fillStyle = "rgba(150,220,240,.6)"; b.beginPath(); b.ellipse(x, FT + 20, at(250), 17, 0, 0, TAU); b.fill(); b.strokeStyle = "rgba(255,255,255,.55)"; b.lineWidth = 2.5; b.beginPath(); b.ellipse(x, FT + 19, at(236), 14, 0, 3.3, 6.1); b.stroke();
    },
    mal(c, s, t) {
      c.fillStyle = "rgba(225,248,255,.8)"; c.beginPath(); for (let i = 0; i < (s.hi ? 34 : 16); i++) { const [a, d] = streu(i + 1), u = lauf(t * 0.5 + d), y = s.y0 + u * u * (FT + 10 - s.y0), x = quer(s, a); c.moveTo(x + 1.8, y); c.ellipse(x, y, 1.8, 7, 0, 0, TAU); } c.fill();
      ringe(c, s, t, 14, "245,255,255", 0.55); EIMER.forEach((e, k) => eimer(c, s, t, e, k));
      const w = t * 0.16; ente(c, ort(40 + Math.sin(w) * 130), FT + 25 - hopser(s, 0, 20) + (s.calm ? 0 : Math.sin(t * 1.8) * 2), 1, Math.cos(w) > 0 ? 1 : -1, { schwimmt: true, schrei: s.goalT < 3 });
    },
  },
  leuchtsterne: {
    karte: { ton: ["#59629e", "#656da6", "#7d83b0"], feld: ["240,236,255", 0.5], lampen: [[-690, FT - 20, 330, "255,205,150", 0.5, 0.6], [690, FT - 20, 330, "255,205,150", 0.5, 0.6], [0, 0, 900, "150,220,150", 0.14, 0.4]] },
    ton: [["color", "rgba(66,78,200,.6)"]],
    boden: (b, R) => glanz(b, R, [[-690, 120, "255,190,120", 0.22], [0, 220, "170,235,160", 0.12], [690, 120, "255,190,120", 0.22]]),
    mal(c, s, t) {
      const g = jubel(s), l = layer("stimm-kleber", s.x0, -240, s.x1, 180, kleber("170,255,120")); c.globalAlpha = 0.92 - g * 0.5; blit(c, l); c.globalAlpha = 1;
      hell(c, () => { c.globalAlpha = s.calm ? 0.12 : 0.13 + 0.1 * Math.sin(t * 0.8); blit(c, l); if (g > 0) { c.globalAlpha = g; blit(c, layer("stimm-klebert" + s.goalI, s.x0, -240, s.x1, 180, kleber(TEAM_RGB[s.goalI]), 0.6)); } });
      nachtlicht(c, s, t, -690, 0); nachtlicht(c, s, t, 690, 2);
    },
  },
};
