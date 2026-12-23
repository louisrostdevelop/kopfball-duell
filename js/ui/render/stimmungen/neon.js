// Stimmungen in Neon City. gewitter: Sommerregen, die Wolken leuchten von innen. morgen: Die Stadt wacht auf.
import { INK, TAU } from "../paint.js";
import { blit, box, ell, glow, layer, lin, linX, shape } from "../layers.js";
import { FT, TEAM_RGB, at, augen, dunst, glanz, hell, hopser, jubel, lauf, ort, quer, regen, ringe, schatten, schein, schirm, sonne, wetterleuchten, wolkenbank } from "./teile.js";

/** Kleiner Putzroboter mit Schirm; schaut dem Ball nach */
function roboter(c, s, t) {
  const x = ort(-540 + Math.sin(t * 0.2) * 70), y = FT + 22 - hopser(s, 0, 18), rgb = jubel(s) > 0.2 ? TEAM_RGB[s.goalI] : "120,255,220";
  schatten(c, x, FT + 24, 34, 0.5); schirm(c, x + 30, y - 78, 0.86, "#ff5fd2", 0.1, true);
  blit(c, layer("stimm-roboter", -34, -70, 40, 6, b => { for (const d of [-14, 14]) shape(b, ell(d, -4, 8), "#2b2350", INK, 4); b.strokeStyle = INK; b.lineWidth = 8; b.beginPath(); b.moveTo(20, -24); b.lineTo(31, -44); b.stroke(); shape(b, box(-24, -32, 48, 26, 9), linX(b, -24, 24, [[0, "#cfd6ff"], [1, "#8d86d8"]]), INK, 4); shape(b, box(-21, -62, 42, 30, 10), "#efeaff", INK, 4); shape(b, box(-16, -56, 32, 18, 6), "#2b2350", INK, 3); }), x, y);
  c.fillStyle = `rgb(${rgb})`; c.fillRect(x - 12, y - 24, 24, 5); augen(c, x, y - 47, 8, 5, s.ball, "#2b2350");
}
/** Zeppelin mit Leuchtband, zieht langsam über die Dächer */
function zeppelin(c, s, t) {
  const x = s.x0 - 220 + lauf(t * 0.012 + 0.2) * (s.x1 - s.x0 + 440), y = -10 + Math.sin(t * 0.6) * 6, g = jubel(s);
  blit(c, layer("stimm-zeppelin", -120, -50, 120, 60, b => {
    for (const d of [-1, 1]) shape(b, z => { z.moveTo(-80, d * 6); z.lineTo(-114, d * 34); z.lineTo(-104, d * 2); z.closePath(); }, "#d9548f", "#5a2a5e", 4);
    shape(b, box(-26, 26, 56, 18, 8), "#7a3f86", "#5a2a5e", 4); shape(b, ell(0, 0, 104, 33), lin(b, -33, 33, [[0, "#fff1d6"], [0.5, "#ffc2a4"], [1, "#d9738f"]]), "#5a2a5e", 4.5); b.strokeStyle = "rgba(90,42,94,.35)"; b.lineWidth = 3; b.beginPath(); b.ellipse(0, 0, 104, 14, 0, 0, TAU); b.stroke();
    b.fillStyle = "#ffe9a0"; for (const u of [-16, 0, 16]) b.fillRect(u - 4, 31, 9, 6);
  }), x, y);
  if (g > 0) hell(c, () => schein(c, x, y, 150, TEAM_RGB[s.goalI], 0.9 * g, 0.5));
}

export const neon = {
  gewitter: {
    boden: (b, R) => glanz(b, R, [[-600, 60, "34,211,238", 0.34], [-330, 90, "255,79,216", 0.3], [-60, 50, "150,120,255", 0.3], [260, 90, "34,211,238", 0.26], [520, 70, "255,79,216", 0.36], [760, 50, "255,190,110", 0.24]]),
    mal(c, s, t) {
      const y = s.y0 + 150, blitz = wetterleuchten(t, s.calm), g = jubel(s);
      blit(c, layer("stimm-wolken", s.x0, s.y0, s.x1, y + 60, b => { const r = { x0: s.x0, x1: s.x1, y0: s.y0 }; wolkenbank(b, r, y, ["#3a1f6e", "#4a2a86", "#5a3699"], 17, "#b04ad0"); b.globalCompositeOperation = "source-atop"; for (const [x, rgb] of [[-640, "34,211,238"], [-150, "255,79,216"], [330, "34,211,238"], [700, "255,79,216"]]) glow(b, ort(x), y, 260, rgb, 0.42, 0.5); }, 0.6));
      hell(c, () => { for (const [x, q] of [[-520, 1], [120, 0.7], [610, 0.9]]) schein(c, ort(x), y - 70, 420, "200,170,255", 0.55 * blitz * q, 0.42); if (g > 0) for (const x of [-600, 0, 600]) schein(c, ort(x), y - 40, 460, TEAM_RGB[s.goalI], 0.6 * g, 0.4); });
      regen(c, s, t, { n: 120, rgb: "150,225,255", a: 0.5 }); regen(c, s, t + 7.3, { n: 60, rgb: "255,150,230", a: 0.5 }); ringe(c, s, t, 20, "190,220,255", 0.55); roboter(c, s, t);
    },
  },
  morgen: {
    ton: [["color", [[FT - 1, "rgba(150,90,160,0)"], [FT, "rgba(120,84,170,.35)"]]]],
    karte: { art: "screen", ton: ["#4c62c4", "#b8626c", "#382a5c"], feld: ["110,60,90", 0.4], lampen: [[-420, 170, 560, "255,150,80", 0.4, 0.6]] },
    boden: (b, R) => glanz(b, R, [[-420, 200, "255,170,120", 0.3]]),
    mal(c, s, t) {
      const x = ort(-420), g = jubel(s); sonne(c, t, x, 150, 50, "255,206,140", "#fff0c0");
      if (g > 0) hell(c, () => schein(c, x, 150, 620, TEAM_RGB[s.goalI], 0.5 * g));
      zeppelin(c, s, t); dunst(c, s, t, 250, 110, "255,206,190", 0.75, 10);
      c.strokeStyle = "#5a2a5e"; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 6; i++) { const X = quer(s, lauf(t * 0.02 + i * 0.05 + 0.55)), Y = 60 + (i % 3) * 22 - i * 5, f = s.calm ? 0 : Math.sin(t * 6 + i) * 6; c.moveTo(X - at(13), Y - 5 - f); c.quadraticCurveTo(X - 4, Y - 4, X, Y); c.quadraticCurveTo(X + 4, Y - 4, X + at(13), Y - 5 - f); } c.stroke();
    },
  },
};
