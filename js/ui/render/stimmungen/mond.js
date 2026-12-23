// Stimmungen auf dem Mond. meteore: Meteorschauer, ein kleiner Außerirdischer schaut zu. sonnenaufgang: Die Sonne geht über dem Krater auf.
import { W } from "../../../content/config.js";
import { TAU } from "../paint.js";
import { blit, box, ell, glow, layer, shape, streu } from "../layers.js";
import { FT, JUBEL, TEAM_RGB, augen, glanz, hell, hopser, imBild, jubel, milchstrasse, ort, quer, schatten, schein, sterne, verlauf } from "./teile.js";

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

const SONNE = () => [W / 2 - 446, 214];

export const mond = {
  meteore: {
    himmel(b, R) { verlauf(b, R, FT, [[0, "#10164e"], [0.45, "#26307e"], [0.75, "#54489c"], [1, "#8f6cb4"]]); sterne(b, R, 240, 220, 7); milchstrasse(b, R, 12); },
    karte: { ton: ["#b8c4ff", "#a3b4f0", "#a2b0e2"], feld: ["225,232,255", 0.6], lampen: [[0, 60, 900, "255,255,255", 0.7, 0.5]] },
    boden: (b, R) => glanz(b, R, [[-420, 190, "255,214,120", 0.2], [260, 210, "130,200,255", 0.24], [700, 150, "255,150,210", 0.18]]),
    mal(c, s, t) {
      hell(c, () => {
        // Große Bahnen von oben bis zum Horizont; wo einer verglüht, leuchtet der Boden auf
        if (s.calm) [[-330, -30, 1.3], [40, 40, 1.05], [470, -90, 1.2], [-640, 90, 0.8], [840, 10, 1.1]].forEach(([x, y, q], i) => meteor(c, ort(x), imBild(s, y, 60), 0.3, q, FARBEN[i % 3]));
        else for (let i = 0; i < 9; i++) {
          const v = 0.17 + (i % 3) * 0.045, u = t * v + i * 0.37, [a, d] = streu(Math.floor(u) * 9 + i + 1), q = 0.7 + (i % 4) * 0.26, ph = (u % 1) * 1.35, x = quer(s, 0.2 + a * 0.98), y = s.oben + d * 150, rgb = FARBEN[i % 3];
          meteor(c, x, y, ph, q, rgb); const nah = 1 - Math.abs(ph - 0.92) / 0.22; if (nah > 0) schein(c, x - 515 * q, FT + 16, 330 * q, rgb, 0.5 * nah, 0.16);
        }
        if (s.goalT < JUBEL && !s.calm) for (let i = 0; i < 9; i++) meteor(c, quer(s, 0.2 + (i * 0.618) % 0.85), s.y0 + 50 + (i % 4) * 44, (s.goalT - i * 0.16) / 1.7, 0.95, TEAM_RGB[s.goalI]);
        if (jubel(s) > 0) schein(c, ort(-40), 300, 700, TEAM_RGB[s.goalI], 0.4 * jubel(s), 0.18);
      });
      ausserirdischer(c, s, t);
    },
  },
  sonnenaufgang: {
    himmel(b, R) {
      verlauf(b, R, FT, [[0, "#0b0c2c"], [0.4, "#1d1b4e"], [0.7, "#5c3c66"], [0.88, "#c27a68"], [1, "#ffc888"]]); hell(b, () => sterne(b, R, 120, 150, 9));
      // Die Sonne im Sattel zwischen zwei Hügeln, darum ein feiner Lichthof
      const [x, y] = SONNE(); glow(b, x, y, 520, "255,176,110", 0.7); glow(b, x, y, 900, "255,206,150", 0.55, 0.12); glow(b, x, y, 210, "255,232,180", 0.95); shape(b, ell(x, y, 62), "#fffbe4", null);
      for (const [q, a, w] of [[132, 0.3, 5], [142, 0.14, 12]]) { b.strokeStyle = `rgba(255,226,190,${a})`; b.lineWidth = w; b.beginPath(); b.arc(x, y, q, 0, TAU); b.stroke(); }
    },
    ton: [["screen", [[190, "rgba(70,44,50,0)"], [FT - 1, "rgba(80,46,40,.8)"], [FT, "#30241c"]]], ["soft-light", [[FT - 1, "rgba(255,180,110,0)"], [FT, "rgba(255,186,116,.55)"]]]],
    // Ein einziger weicher Lichtteppich läuft flach über den Staub, nach vorn klingt er aus
    boden: b => hell(b, () => { const [x] = SONNE(); glow(b, x, FT + 6, 620, "255,190,120", 0.5, 0.22); glow(b, x + 60, FT + 60, 420, "255,206,150", 0.24, 0.4); }),
    mal(c, s, t) {
      const [x, y] = SONNE(), g = jubel(s); hell(c, () => { schein(c, x, y, 170 + Math.sin(t * 0.7) * 8, "255,204,128", 0.4); if (g > 0) schein(c, x, y, 420, TEAM_RGB[s.goalI], 0.5 * g); });
      // Staubkörner tanzen im Licht
      c.fillStyle = "rgba(255,232,180,.85)"; c.beginPath(); for (let i = 0; i < 30; i++) { const [a, d] = streu(i + 1), X = quer(s, a * 0.62) + Math.sin(t * 0.4 + i) * 20, Y = 160 + ((d * 170 - t * 6) % 170 + 170) % 170, q = 1.4 + (i % 3) * 0.7; c.moveTo(X + q, Y); c.arc(X, Y, q, 0, TAU); } c.fill();
      ausserirdischer(c, s, t);
    },
  },
};
