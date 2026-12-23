// Stimmungen am Vulkan. winter: Es schneit, aber der Schneemann schwitzt. morgen: Ballons steigen über dem Nebelmeer auf.
import { INK, TAU } from "../paint.js";
import { blit, box, clamp, inside, layer, lin, shape } from "../layers.js";
import { FT, TEAM_RGB, at, dunst, flocken, glanz, hell, hopser, jubel, lauf, mitte, ort, schein, schneemann, schneewehe, sonne } from "./teile.js";

/** Heißluftballon, Korb unten; c1, c2: Streifen */
function ballon(b, c1, c2) {
  const p = c => { c.moveTo(-15, 42); c.bezierCurveTo(-34, 12, -56, 0, -56, -34); c.bezierCurveTo(-56, -72, -28, -92, 0, -92); c.bezierCurveTo(28, -92, 56, -72, 56, -34); c.bezierCurveTo(56, 0, 34, 12, 15, 42); c.closePath(); };
  b.strokeStyle = INK; b.lineWidth = 2.5; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 14, 42); b.lineTo(d * 10, 62); } b.stroke();
  shape(b, p, c1, null); inside(b, p, () => { b.fillStyle = c2; for (const [u, w] of [[-42, 11], [0, 17], [42, 11]]) { b.beginPath(); b.ellipse(u * 0.9, -30, w, 78, 0, 0, TAU); b.fill(); } b.fillStyle = "rgba(255,240,190,.35)"; b.beginPath(); b.ellipse(-30, -44, 20, 50, 0.2, 0, TAU); b.fill(); b.fillStyle = "rgba(60,20,60,.22)"; b.beginPath(); b.ellipse(50, -20, 24, 80, 0, 0, TAU); b.fill(); });
  shape(b, p, null, INK, 4.5); shape(b, box(-12, 60, 24, 17, 4), "#a8653f", INK, 3.5);
}
const BALLONS = [[-640, -20, 1.05, "#ffd23f", "#fff3dc"], [-420, -78, 0.6, "#ff7fa8", "#fff3dc"], [470, -70, 0.7, "#7fd36a", "#fff3dc"], [680, 10, 1, "#9a6bff", "#ffe08a"]];

export const vulkan = {
  winter: {
    karte: { ton: ["#96a6ec", "#9aaaf0", "#8f9ede"], feld: ["255,226,205", 0.55], lampen: [[0, 150, 430, "255,240,220", 0.8, 0.8], [0, FT, 480, "255,200,160", 0.4, 0.3]] },
    ton: [["screen", [[FT - 1, "rgba(60,70,120,0)"], [FT, "rgba(52,58,96,.8)"]]]],
    boden: (b, R) => { b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(225,235,255,.5)"], [1, "rgba(225,235,255,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90); glanz(b, R, [[0, 220, "255,150,80", 0.3]]); },
    mal(c, s, t) {
      const m = mitte(), warm = (x, y) => clamp(1.35 - Math.hypot(x - m, (y - 190) * 1.25) / at(430), 0, 1), g = jubel(s);
      flocken(c, s, t, { n: 130, r: 4.4, a: 0.95, tempo: 52, wind: 14, weg: warm });
      // Über der Glut werden die Flocken zu Dampf
      for (let i = 0; i < 9; i++) { const u = lauf(t * 0.16 + i / 9), r = 34 + u * 70; schein(c, m + Math.sin(i * 2.4) * at(230) + Math.sin(t * 0.5 + i) * 10, 300 - u * 190, r, "214,224,255", 0.42 * Math.sin(u * Math.PI)); }
      blit(c, layer("stimm-wehen", s.x0, 220, s.x1, FT + 30, b => { for (const [a, e, h, k] of [[-960, -600, 58, 3], [-640, -400, 22, 9], [590, 960, 54, 4], [400, 640, 20, 8]]) schneewehe(b, a, e, h, k, "#fbfdff", "#a8b6ee"); }));
      schneemann(c, ort(-560), FT + 14, 1, { schal: "#ffd23f", brille: true, schmilzt: 1 + (s.calm ? 0 : Math.sin(t * 0.8) * 0.3), hut: hopser(s, 0, 50) });
      c.fillStyle = "#bfe9ff"; c.beginPath(); for (const [u, k] of [[-20, 0], [24, 0.5], [6, 0.8]]) { const f = lauf(t * 0.45 + k); c.moveTo(ort(-560) + u + 3, FT - 74 + f * f * 80); c.ellipse(ort(-560) + u, FT - 74 + f * f * 80, 3, 5, 0, 0, TAU); } c.fill();
      if (g > 0) hell(c, () => schein(c, m, 170, 460, TEAM_RGB[s.goalI], 0.6 * g, 0.7));
    },
  },
  morgen: {
    karte: { art: "screen", ton: ["#4a58b0", "#96505a", "#3a2a38"], feld: ["70,44,30", 0.4], lampen: [[430, 140, 460, "255,176,100", 0.55, 0.8]], sonne: [430, 140, 600, "255,210,150", 0.6] },
    boden: (b, R) => glanz(b, R, [[430, 220, "255,190,120", 0.26], [-300, 200, "255,170,140", 0.14]]),
    mal(c, s, t) {
      const g = jubel(s); sonne(c, t, ort(430), 140, 44, "255,206,130", "#fff0be");
      BALLONS.forEach(([x, y, q, c1, c2], i) => {
        const auf = g * (i % 2 === s.goalI ? 26 : 8), X = ort(x) + Math.sin(t * 0.13 + i * 2) * 26, Y = Math.max(y, s.y0 + 170) + Math.sin(t * 0.4 + i) * 8 - auf, an = Math.max(g, s.calm ? 0 : Math.sin(t * 0.7 + i * 1.7) - 0.4);
        if (an > 0) hell(c, () => schein(c, X, Y, 120 * q, g > 0.2 ? TEAM_RGB[s.goalI] : "255,200,110", 0.8 * an));
        c.save(); c.translate(X, Y); c.scale(q, q); blit(c, layer("stimm-ballon" + i, -66, -100, 66, 84, b => ballon(b, c1, c2))); if (an > 0) shape(c, z => { z.moveTo(-6, 56); z.quadraticCurveTo(-7, 44, 0, 36); z.quadraticCurveTo(7, 44, 6, 56); z.closePath(); }, "#ffb545", null); c.restore();
      });
      // Nebelmeer zu Füßen des Berges
      dunst(c, s, t, 206, 130, "255,214,196", 0.75, 9); dunst(c, s, t, 250, 120, "255,232,216", 0.95, -14);
    },
  },
};
