// Stimmungen auf dem Mond. meteore: Meteorschauer, ein kleiner Außerirdischer schaut zu. sonnenaufgang: Die Sonne geht über dem Krater auf.
import { TAU } from "../paint.js";
import { blit, box, ell, glow, layer, lin, shape, streu } from "../layers.js";
import { FT, JUBEL, TEAM_RGB, augen, glanz, hell, hopser, jubel, ort, quer, schatten, schein, sonne } from "./teile.js";

const FARBEN = ["255,214,120", "130,220,255", "255,150,210"];
/** Meteor mit langem Schweif, Kopf bei (0, 0), fliegt nach links unten */
const schweif = rgb => layer("stimm-meteor" + rgb, -30, -190, 360, 30, b => {
  const l = 350, y = -176, zug = (w, a) => { const g = b.createLinearGradient(0, 0, l, y); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); b.fillStyle = g; b.beginPath(); b.moveTo(-w * 0.5, -w * 0.9); b.lineTo(l, y); b.lineTo(w * 0.5, w * 0.9); b.arc(0, 0, w, 0.5, Math.PI + 0.9); b.fill(); };
  glow(b, 0, 0, 28, rgb, 0.8); zug(11, 0.4); zug(5, 0.95); b.fillStyle = "#fffdf0"; b.beginPath(); b.arc(0, 0, 5, 0, TAU); b.fill();
});
function meteor(c, x, y, u, q, rgb) { if (u <= 0 || u >= 1) return; c.save(); c.globalAlpha = Math.min(1, u * 5, (1 - u) * 4); c.translate(x - u * 560 * q, y + u * 282 * q); c.scale(q, q); blit(c, schweif(rgb)); c.restore(); }
/** Kleiner grüner Zuschauer auf seiner Kiste, Augen am Ball */
function ausserirdischer(c, s, t) {
  const x = ort(-600), y = FT + 18, hop = hopser(s, 0, 30), L = "#17323a", w = s.calm ? 0 : Math.sin(t * 1.6) * 4;
  schatten(c, x, y + 2, 46); shape(c, box(x - 32, y - 28, 64, 28, 5), "#c9a06a", "#3a2a2a", 4); c.fillStyle = "rgba(60,36,30,.4)"; c.fillRect(x - 28, y - 15, 56, 4);
  c.save(); c.translate(x, y - 28 - hop); c.strokeStyle = L; c.lineWidth = 9; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 13, -26); c.lineTo(d * (hop ? 30 : 25), hop ? -52 : -8); } c.stroke(); c.lineWidth = 4; c.strokeStyle = "#8be36a"; c.stroke();
  for (const d of [-1, 1]) { c.strokeStyle = L; c.lineWidth = 4; c.beginPath(); c.moveTo(d * 12, -70); c.quadraticCurveTo(d * 16, -84, d * 20 + w, -88); c.stroke(); shape(c, ell(d * 20 + w, -90, 5), "#ffd84a", L, 3); }
  shape(c, box(-16, -38, 32, 38, 12), "#7a6cf0", L, 4); shape(c, ell(0, -54, 27, 22), "#8be36a", L, 4); c.beginPath(); c.arc(0, -48, 9, 0.3, Math.PI - 0.3); c.stroke(); c.restore(); augen(c, x, y - 86 - hop, 10, 7.5, s.ball, L);
}

export const mond = {
  meteore: {
    karte: { ton: ["#b8c4ff", "#a3b4f0", "#a2b0e2"], feld: ["225,232,255", 0.6], lampen: [[0, 60, 900, "255,255,255", 0.7, 0.5]] },
    boden: (b, R) => glanz(b, R, [[-420, 150, "255,214,120", 0.14], [260, 170, "130,200,255", 0.18]]),
    mal(c, s, t) {
      hell(c, () => {
        if (s.calm) [[-180, -90, 0.9], [240, -170, 0.66], [560, -60, 1], [-560, -150, 0.5], [820, -150, 0.6]].forEach(([x, y, q], i) => meteor(c, ort(x), Math.max(s.y0 + 70, y), 0.3, q, FARBEN[i % 3]));
        else for (let i = 0; i < 8; i++) { const v = 0.24 + (i % 3) * 0.05, u = t * v + i * 0.37, [a, d] = streu(Math.floor(u) * 8 + i + 1), q = 0.42 + (i % 4) * 0.2; meteor(c, quer(s, 0.16 + a * 0.95), s.y0 + 60 + d * 130, (u % 1) * 1.5, q, FARBEN[i % 3]); }
        if (s.goalT < JUBEL && !s.calm) for (let i = 0; i < 9; i++) meteor(c, quer(s, 0.2 + (i * 0.618) % 0.85), s.y0 + 50 + (i % 4) * 44, (s.goalT - i * 0.16) / 1.7, 0.95, TEAM_RGB[s.goalI]);
        if (jubel(s) > 0) schein(c, ort(-40), 300, 700, TEAM_RGB[s.goalI], 0.4 * jubel(s), 0.18);
      });
      ausserirdischer(c, s, t);
    },
  },
  sonnenaufgang: {
    karte: { art: "screen", ton: ["#0c0c30", "#3c2c3e", "#36281c"], sonne: [-470, 146, 640, "255,210,140", 0.75], lampen: [[-470, 146, 480, "255,176,96", 0.7, 0.8], [-470, 146, 1000, "255,214,150", 0.5, 0.05], [-470, FT + 40, 700, "255,160,80", 0.26, 0.4]] },
    boden(b, R) {
      // Lange Lichtbahnen vom Kraterrand quer über den Staub
      const x = ort(-470); hell(b, () => { for (const [a, w, k] of [[-0.9, 0.12, 0.16], [-0.35, 0.1, 0.13], [0.2, 0.13, 0.17], [0.75, 0.1, 0.14], [1.15, 0.08, 0.12]]) for (const q of [1, 0.6]) { const f = u => x + Math.tan(a + u * q) * (R.y1 - 190); b.fillStyle = lin(b, FT, R.y1, [[0, `rgba(255,204,130,${k})`], [1, "rgba(255,190,110,.02)"]]); b.beginPath(); b.moveTo(x + Math.tan(a) * 140 - 12, FT); b.lineTo(x + Math.tan(a) * 140 + 12, FT); b.lineTo(f(w), R.y1); b.lineTo(f(-w), R.y1); b.fill(); } });
      glanz(b, R, [[-470, 230, "255,200,120", 0.24]]);
    },
    mal(c, s, t) {
      const x = ort(-470), g = jubel(s); sonne(c, t, x, 146, 58, "255,204,128", "#fffbe4");
      if (g > 0) hell(c, () => schein(c, x, 146, 420, TEAM_RGB[s.goalI], 0.4 * g));
      // Staubkörner tanzen im Licht
      c.fillStyle = "rgba(255,232,180,.85)"; c.beginPath(); for (let i = 0; i < 30; i++) { const [a, d] = streu(i + 1), X = quer(s, a * 0.62) + Math.sin(t * 0.4 + i) * 20, Y = 160 + ((d * 170 - t * 6) % 170 + 170) % 170, q = 1.4 + (i % 3) * 0.7; c.moveTo(X + q, Y); c.arc(X, Y, q, 0, TAU); } c.fill();
      ausserirdischer(c, s, t);
    },
  },
};
