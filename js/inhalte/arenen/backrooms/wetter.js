// Stimmungen in den Backrooms. rohrbruch: Das Rohr leckt, vier Eimer stehen bereit, und die Ente freut sich. leuchtsterne: Licht aus, Leuchtsterne an.
import { blit, box, ell, feldX, FT, glow, INK, JUBEL, layer, lin, linX, rng, shape, star, streu, TAU, TEAM_RGB, wetterEnte, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterLauf, wetterOrt, wetterPfuetze, wetterRinge, wetterSchatten, wetterSchein } from "../../zeichnen.js";

// ---------- Rohrbruch ----------
const EIMER = [[-640, "#e8573f", 1], [-380, "#3f9fe0", 0.86], [390, "#56b85a", 0.9], [650, "#f0b429", 1.04]];
/** Höhe des Rohrs an der Wand */
const rohrY = R => wetterImBild(R, -150, 26);
/** Rohrleitung quer über die Wand: über jedem Eimer eine undichte Muffe, darunter ein nasser Fleck */
function rohr(b, s) {
  const y = rohrY(s), L = "#3a3a2c";
  for (const [x, , q] of EIMER) { const X = wetterOrt(x); b.fillStyle = lin(b, y, y + 260, [[0, "rgba(96,84,40,.6)"], [1, "rgba(96,84,40,0)"]]); b.beginPath(); b.moveTo(X - 44 * q, y); b.lineTo(X + 44 * q, y); b.quadraticCurveTo(X + 34, y + 90, X + 20, y + 120); b.quadraticCurveTo(X + 15, y + 230, X + 6, y + 260); b.quadraticCurveTo(X - 4, y + 180, X - 16, y + 170); b.quadraticCurveTo(X - 22, y + 90, X - 44 * q, y); b.fill(); }
  shape(b, box(s.x0 - 20, y - 13, s.x1 - s.x0 + 40, 26, 2), lin(b, y - 13, y + 13, [[0, "#8fb0b4"], [0.25, "#e4f3f2"], [0.6, "#7f9ea6"], [1, "#4f6b78"]]), L, 4.5);
  for (const x of [-820, -510, 0, 510, 820]) shape(b, box(wetterOrt(x) - 6, y - 22, 12, 44, 3), "#8a7a44", L, 3.5);
  for (const [x] of EIMER) { shape(b, box(wetterOrt(x) - 25, y - 19, 50, 38, 6), lin(b, y - 19, y + 19, [[0, "#d98a5a"], [0.3, "#ffd0a0"], [1, "#9c5434"]]), L, 4.5); b.strokeStyle = L; b.lineWidth = 3; b.beginPath(); b.moveTo(wetterOrt(x) - 5, y + 2); b.lineTo(wetterOrt(x) + 3, y + 9); b.lineTo(wetterOrt(x) - 2, y + 18); b.stroke(); }
}
/** Eimer fängt die Tropfen; beim Tor schießt eine Fontäne heraus */
function eimer(c, s, t, [x, f, q], k) {
  const X = wetterOrt(x), y = FT + 20, oben = y - 50 * q, g = !s.calm && s.goalT < JUBEL && (k > 1 ? 1 : 0) === s.goalI ? wetterJubel(s) : 0;
  wetterSchatten(c, X, y, 36 * q, 0.3);
  const von = rohrY(s) + 20; c.fillStyle = "#bfeeff"; c.beginPath(); for (let j = 0; j < 3; j++) { const u = wetterLauf(t * 0.62 + j / 3 + k * 0.27), Y = von + u * u * (oben - von), r = Math.min(1, u * 8); c.moveTo(X, Y - 20 * r); c.quadraticCurveTo(X + 10 * r, Y - 3, X, Y + 7 * r); c.quadraticCurveTo(X - 10 * r, Y - 3, X, Y - 20 * r); } c.fill(); c.strokeStyle = "#1f6f9a"; c.lineWidth = 3; c.stroke();
  const p = wetterLauf(t * 1.86 + k * 0.81); if (p < 0.5) { c.strokeStyle = `rgba(225,248,255,${1 - p * 2})`; c.lineWidth = 3.5; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(X + d * 7, oben - 2); c.quadraticCurveTo(X + d * (12 + p * 22), oben - 18 - p * 14, X + d * (17 + p * 30), oben - 4); } c.stroke(); }
  if (g > 0) { const h = 95 * g; for (const [w, col] of [[22, "rgba(60,150,190,.55)"], [14, "#d8f6ff"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(X, oben); c.quadraticCurveTo(X + d * 6, oben - h * 1.5, X + d * 38, oben - h * 0.45); } c.stroke(); } }
  c.save(); c.translate(X, y); c.scale(q, q); blit(c, layer("wetter-eimer" + f, -38, -84, 38, 4, b => {
    b.strokeStyle = INK; b.lineWidth = 7; b.beginPath(); b.arc(0, -46, 31, Math.PI * 1.06, Math.PI * 1.94); b.stroke(); b.strokeStyle = "#d9e2ea"; b.lineWidth = 3; b.stroke();
    shape(b, z => { z.moveTo(-31, -50); z.lineTo(31, -50); z.lineTo(23, 0); z.lineTo(-23, 0); z.closePath(); }, linX(b, -31, 31, [[0, f], [0.3, "#fff"], [0.42, f], [1, f]]), INK, 4.5); shape(b, ell(0, -50, 31, 7), "#8fdcf4", INK, 4);
  })); c.restore();
}
// ---------- Leuchtsterne ----------
/** Aufkleber an Wand und Decke: Sterne, Mond und Ringplanet, wie im Kinderzimmer */
const kleber = rgb => b => {
  const f = "#e9ffb4", r = rng(27), an = (x, y, q, fn) => { glow(b, x, y, q * 2.8, rgb, 0.5); fn(); };
  for (let i = 0; i < 34; i++) { const [a, d] = streu(i + 1), x = wetterOrt(-880 + a * 1760), y = -190 + d * 330, q = r(8, 19); if (Math.hypot((x - wetterOrt(-560)) / 1.3, y + 20) < 90 || Math.hypot((x - wetterOrt(560)) / 1.3, y + 10) < 95) continue; an(x, y, q, () => shape(b, star(x, y, q * 0.48, q, 5, r(0, 1)), f, "rgba(60,110,60,.8)", 2.5)); }
  const mx = wetterOrt(-560); an(mx, -20, 46, () => shape(b, z => { z.arc(mx, -20, 44, 0.7, 4.7); z.arc(mx + 21, -33, 36, 4.25, 1.15, true); z.closePath(); }, f, "rgba(60,110,60,.8)", 3.5)); b.fillStyle = "rgba(60,110,60,.9)"; b.beginPath(); b.arc(mx - 24, -28, 3.4, 0, TAU); b.fill(); b.strokeStyle = "rgba(60,110,60,.9)"; b.lineWidth = 3; b.beginPath(); b.arc(mx - 20, -14, 8, 0.5, 2.2); b.stroke();
  const px = wetterOrt(560); an(px, -10, 46, () => { shape(b, ell(px, -10, 32), f, "rgba(60,110,60,.8)", 3.5); b.lineCap = "round"; for (const [w, col] of [[11, "rgba(60,110,60,.85)"], [6, f]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.ellipse(px, -10, 58, 15, -0.28, -0.35, Math.PI + 0.35); b.stroke(); } });
};
/** Nachtlicht: Pilzlampe an der Steckdose, das Licht fällt unter dem Schirm auf Wand und Boden */
function nachtlicht(c, s, t, x, k) {
  const X = wetterOrt(x), y = FT - 70, g = wetterJubel(s), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,190,110";
  wetterHell(c, () => { wetterSchein(c, X, y + 8, 190 * (1 + 0.3 * g), rgb, 0.7 + (s.calm ? 0 : 0.06 * Math.sin(t * 0.9 + k))); wetterSchein(c, X, FT + 24, 210, rgb, 0.5, 0.22); });
  blit(c, layer("wetter-nachtlicht", -52, -50, 52, 66, b => {
    shape(b, box(-23, 14, 46, 48, 8), "#f6f3e6", INK, 4); b.fillStyle = "#8d8a78"; b.beginPath(); b.arc(-7, 50, 3, 0, TAU); b.arc(7, 50, 3, 0, TAU); b.fill(); shape(b, box(-11, 24, 22, 15, 4), "#d9d3bd", INK, 3.5);
    shape(b, z => { z.moveTo(-13, 0); z.quadraticCurveTo(-10, 14, -13, 27); z.lineTo(13, 27); z.quadraticCurveTo(10, 14, 13, 0); z.closePath(); }, lin(b, 0, 27, [[0, "#fffdf0"], [1, "#ffdf9a"]]), INK, 4);
    shape(b, z => { z.moveTo(-42, 3); z.quadraticCurveTo(-38, -42, 0, -43); z.quadraticCurveTo(38, -42, 42, 3); z.quadraticCurveTo(0, 13, -42, 3); z.closePath(); }, lin(b, -43, 8, [[0, "#ff8a4a"], [0.6, "#ffb45e"], [1, "#fff0b4"]]), INK, 4.5);
    b.fillStyle = "#fff6d4"; for (const [u, v, q] of [[-20, -16, 6], [2, -30, 7], [21, -13, 7], [-2, -8, 4.5]]) { b.beginPath(); b.ellipse(u, v, q, q * 0.82, 0, 0, TAU); b.fill(); }
  }), X, y);
}

export default {
  rohrbruch: {
    ton: [["soft-light", "rgba(255,252,236,.5)"], ["screen", [[FT, "rgba(24,50,66,0)"], [FT + 60, "rgba(24,50,66,.8)"]]]],
    boden(b, R) {
      wetterGlanz(b, R, [[-640, 80, "235,255,255", 0.34], [-380, 70, "235,255,255", 0.26], [60, 160, "255,250,205", 0.24], [390, 70, "235,255,255", 0.26], [650, 80, "235,255,255", 0.34]]);
      // Hinten steht das Wasser, dort schwimmt die Ente; vorn kleinere Pfützen
      wetterPfuetze(b, wetterOrt(40), FT + 30, feldX(270), ["#a6e2ee", "#5fb4cc"], [[-0.62, "255,252,220"], [-0.1, "255,252,220"], [0.55, "255,252,220"]], 4);
      for (const [x, y, w, u] of [[-560, 420, 116, 0.2], [500, 408, 104, -0.2], [-250, 486, 90, 0]]) wetterPfuetze(b, wetterOrt(x), y, w, ["#a6e2ee", "#6fbccd"], [[u, "255,252,220"]], y);
    },
    mal(c, s, t) {
      blit(c, layer("wetter-rohr", s.x0, rohrY(s) - 30, s.x1, rohrY(s) + 264, b => rohr(b, s)));
      wetterRinge(c, s, t, 14, "245,255,255", 0.55); EIMER.forEach((e, k) => eimer(c, s, t, e, k));
      const w = t * 0.16, x = wetterOrt(40 + Math.sin(w) * 130), y = FT + 27 - wetterHopser(s, 0, 20) + (s.calm ? 0 : Math.sin(t * 1.8) * 2), dir = Math.cos(w) > 0 ? 1 : -1;
      c.save(); c.globalAlpha = 0.3; c.translate(0, 2 * (FT + 27)); c.scale(1, -1); c.beginPath(); c.rect(x - 60, FT - 2, 120, 30); c.clip(); wetterEnte(c, x, FT + 28, 1, dir, { schwimmt: true }); c.restore();   // Spiegelbild
      wetterEnte(c, x, y, 1, dir, { schwimmt: true, schrei: s.goalT < 3 });
    },
  },
  leuchtsterne: {
    karte: { ton: ["#59629e", "#656da6", "#7d83b0"], feld: ["240,236,255", 0.5], lampen: [[-690, FT - 20, 330, "255,205,150", 0.5, 0.6], [690, FT - 20, 330, "255,205,150", 0.5, 0.6], [0, 0, 900, "150,220,150", 0.14, 0.4]] },
    ton: [["color", "rgba(66,78,200,.6)"]],
    boden: (b, R) => wetterGlanz(b, R, [[-690, 120, "255,190,120", 0.22], [0, 220, "170,235,160", 0.12], [690, 120, "255,190,120", 0.22]]),
    mal(c, s, t) {
      const g = wetterJubel(s), l = layer("wetter-kleber", s.x0, -240, s.x1, 180, kleber("170,255,120")); c.globalAlpha = (s.calm ? 0.94 : 0.9 + 0.1 * Math.sin(t * 0.8)) - g * 0.5; blit(c, l); c.globalAlpha = 1;
      if (g > 0) wetterHell(c, () => { c.globalAlpha = g; blit(c, layer("wetter-klebert" + s.goalI, s.x0, -240, s.x1, 180, kleber(TEAM_RGB[s.goalI]), 0.6)); });
      nachtlicht(c, s, t, -690, 0); nachtlicht(c, s, t, 690, 2);
    },
  },
};
