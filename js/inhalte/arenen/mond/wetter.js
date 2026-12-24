// Stimmungen auf dem Mond. meteore: Meteorschauer, ein kleiner Außerirdischer schaut zu. sonnenaufgang: Die Sonne geht über dem Krater auf.
import { blit, box, ell, FT, glow, inside, JUBEL, layer, shape, streu, TAU, TEAM_RGB, W, wetterAugen, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterMilchstrasse, wetterOrt, wetterQuer, wetterSchatten, wetterSchein, wetterSterne, wetterVerlauf } from "../../zeichnen.js";

const VERGLUEHT = 190;                             // tiefer fliegt kein Meteor
const FARBEN = ["255,214,120", "130,220,255", "255,150,210"];
/** Meteor mit langem Schweif, Kopf bei (0, 0), fliegt nach links unten */
const schweif = rgb => layer("wetter-meteor" + rgb, -30, -190, 360, 30, b => {
  const l = 350, y = -176, zug = (w, a) => { const g = b.createLinearGradient(0, 0, l, y); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); b.fillStyle = g; b.beginPath(); b.moveTo(-w * 0.5, -w * 0.9); b.lineTo(l, y); b.lineTo(w * 0.5, w * 0.9); b.arc(0, 0, w, 0.5, Math.PI + 0.9); b.fill(); };
  glow(b, 0, 0, 28, rgb, 0.8); zug(11, 0.4); zug(5, 0.95); b.fillStyle = "#fffdf0"; b.beginPath(); b.arc(0, 0, 5, 0, TAU); b.fill();
});
/** u 0..1; verglüht über dem Horizont, also vor den Hügeln und der Bildmitte */
function meteor(c, x, y, u, q, rgb) { const Y = y + u * 282 * q, a = Math.min(1, u * 5, (1 - u) * 4, (VERGLUEHT - Y) / 90); if (u <= 0 || a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x - u * 560 * q, Y); c.scale(q, q); blit(c, schweif(rgb)); c.restore(); }
/** Kleiner grüner Zuschauer auf seiner Kiste, Augen am Ball */
function ausserirdischer(c, s, t) {
  const x = wetterOrt(-600), y = FT + 18, hop = wetterHopser(s, 0, 30), L = "#17323a", w = s.calm ? 0 : Math.sin(t * 1.6) * 4;
  wetterSchatten(c, x, y + 2, 46); shape(c, box(x - 32, y - 28, 64, 28, 5), "#c9a06a", "#3a2a2a", 4); c.fillStyle = "rgba(60,36,30,.4)"; c.fillRect(x - 28, y - 15, 56, 4);
  c.save(); c.translate(x, y - 28 - hop); c.strokeStyle = L; c.lineWidth = 9; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 13, -26); c.lineTo(d * (hop ? 30 : 25), hop ? -52 : -8); } c.stroke(); c.lineWidth = 4; c.strokeStyle = "#8be36a"; c.stroke();
  for (const d of [-1, 1]) { c.strokeStyle = L; c.lineWidth = 4; c.beginPath(); c.moveTo(d * 12, -70); c.quadraticCurveTo(d * 16, -84, d * 20 + w, -88); c.stroke(); shape(c, ell(d * 20 + w, -90, 5), "#ffd84a", L, 3); }
  shape(c, box(-16, -38, 32, 38, 12), "#7a6cf0", L, 4); shape(c, ell(0, -54, 27, 22), "#8be36a", L, 4); c.beginPath(); c.arc(0, -48, 9, 0.3, Math.PI - 0.3); c.stroke(); c.restore(); wetterAugen(c, x, y - 86 - hop, 10, 7.5, s.ball, L);
}

const SONNE = () => [W / 2 - 446, 214];
/** Erde im Morgenlicht: links hell, rechts Nacht mit ein paar Lichtern */
function halbeErde(b, x, y) {
  const r = 84; glow(b, x - 26, y, 150, "120,190,255", 0.5); shape(b, ell(x, y, r), "#3f9bf0", null);
  inside(b, ell(x, y, r), () => {
    b.fillStyle = "#4fd08a"; for (const [u, v, w, h, a] of [[-46, -30, 30, 20, 0.5], [-20, 26, 24, 34, -0.3], [34, -14, 30, 22, 0.2], [30, 50, 22, 12, 0]]) { b.beginPath(); b.ellipse(x + u, y + v, w, h, a, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(255,255,255,.85)"; for (const [u, v, w] of [[-30, -56, 34], [-56, 4, 24], [-6, 62, 32]]) { b.beginPath(); b.ellipse(x + u, y + v, w, 6, 0.1, 0, TAU); b.fill(); }
    // Nachtseite: Kreis, aus dem die beleuchtete Sichel ausgespart ist; weiche Dämmerung in drei Stufen
    for (const [d, a] of [[-30, 0.35], [-18, 0.45], [-6, 0.75]]) { b.fillStyle = `rgba(16,16,58,${a})`; b.beginPath(); b.rect(x - r, y - r, r * 2, r * 2); b.ellipse(x - r * 0.62 + d * 0.5 + 22, y, r * 0.78, r * 1.16, 0, 0, TAU, true); b.fill("evenodd"); }
    b.fillStyle = "#ffd98a"; for (const [u, v] of [[38, -18], [48, -8], [42, 8], [30, 44], [56, 22], [60, -30]]) { b.beginPath(); b.arc(x + u, y + v, 2, 0, TAU); b.fill(); }
  });
  b.strokeStyle = "rgba(190,225,255,.9)"; b.lineWidth = 4; b.beginPath(); b.arc(x, y, r, Math.PI * 0.62, Math.PI * 1.38); b.stroke();
}
/** [x ab Mitte, y, halbe Breite] */
const KRATER = [[-640, 392, 40], [-300, 372, 34], [-90, 404, 44], [190, 372, 34], [430, 412, 52], [620, 368, 30], [-520, 480, 58], [90, 500, 50], [600, 510, 62]];
/** Krater im Streiflicht: Der Schatten seines Walls läuft von der Sonne weg, der ihr zugewandte Rand glüht */
function krater(b, x, y, w) {
  const [sx] = SONNE(), h = w * 0.27, dx = x - sx, dy = (y - FT) * 0.9 + 60, l = Math.hypot(dx, dy), k = Math.min(230, 90 + l * 0.2), ux = dx / l * k, uy = dy / l * k * 0.55;
  const g = b.createLinearGradient(x, y, x + ux, y + uy); g.addColorStop(0, "rgba(74,38,72,.36)"); g.addColorStop(1, "rgba(74,38,72,0)");
  const nx = Math.min(1, Math.abs(uy) / 60 + 0.25); b.fillStyle = g; b.beginPath(); b.moveTo(x - w * nx, y + (ux > 0 ? h : -h) * 0.8); b.lineTo(x - w * nx + ux, y + uy + (ux > 0 ? h : -h) * 0.8); b.lineTo(x + w * nx + ux, y + uy + (ux > 0 ? -h : h) * 0.8); b.lineTo(x + w * nx, y + (ux > 0 ? -h : h) * 0.8); b.closePath(); b.fill();
  const seite = Math.max(-1, Math.min(1, dx / 260));
  shape(b, ell(x, y, w * 1.14, h * 1.2), "rgba(236,196,160,.4)", null); shape(b, ell(x, y, w, h), "rgba(150,104,110,.55)", null);
  inside(b, ell(x, y, w, h), () => { b.fillStyle = "rgba(66,34,68,.42)"; b.beginPath(); b.rect(x - w, y - h, w * 2, h * 2); b.ellipse(x + seite * w * 0.42, y + h * 0.45, w, h, 0, 0, TAU, true); b.fill("evenodd"); });
  b.strokeStyle = "rgba(255,226,180,.85)"; b.lineWidth = 3; b.beginPath(); const m = Math.PI / 2 - seite * 0.9; b.ellipse(x, y, w, h, 0, m - 0.9, m + 0.9); b.stroke();
}

export default {
  meteore: {
    himmel(b, R) { wetterVerlauf(b, R, FT, [[0, "#10164e"], [0.45, "#26307e"], [0.75, "#54489c"], [1, "#8f6cb4"]]); wetterSterne(b, R, 240, 220, 7); wetterMilchstrasse(b, R, 12); },
    karte: { ton: ["#b8c4ff", "#a3b4f0", "#a2b0e2"], feld: ["225,232,255", 0.6], lampen: [[0, 60, 900, "255,255,255", 0.7, 0.5]] },
    boden: (b, R) => wetterGlanz(b, R, [[-420, 190, "255,214,120", 0.2], [260, 210, "130,200,255", 0.24], [700, 150, "255,150,210", 0.18]]),
    mal(c, s, t) {
      wetterHell(c, () => {
        // Große Bahnen von oben bis zum Horizont; wo einer verglüht, leuchtet der Boden auf
        if (s.calm) [[-250, -170, 1.3], [150, -60, 1], [640, -190, 1.2], [-540, -70, 0.8], [900, -90, 1.1]].forEach(([x, y, q], i) => meteor(c, wetterOrt(x), Math.max(y, s.oben - 40 + i * 14), 0.3, q, FARBEN[i % 3]));
        else for (let i = 0; i < 9; i++) {
          const v = 0.17 + (i % 3) * 0.045, u = t * v + i * 0.37, [a, d] = streu(Math.floor(u) * 9 + i + 1), q = 0.7 + (i % 4) * 0.26, ph = (u % 1) * 1.35, x = wetterQuer(s, 0.2 + a * 0.98), y = s.oben + d * 150, rgb = FARBEN[i % 3];
          meteor(c, x, y, ph, q, rgb); const ende = (VERGLUEHT - 40 - y) / (282 * q), nah = 1 - Math.abs(ph - ende) / 0.22; if (nah > 0 && ende < 1) wetterSchein(c, x - ende * 560 * q, FT + 16, 330 * q, rgb, 0.5 * nah, 0.16);
        }
        if (s.goalT < JUBEL && !s.calm) for (let i = 0; i < 9; i++) meteor(c, wetterQuer(s, 0.2 + (i * 0.618) % 0.85), s.y0 + 50 + (i % 4) * 44, (s.goalT - i * 0.16) / 1.7, 0.95, TEAM_RGB[s.goalI]);
        if (wetterJubel(s) > 0) wetterSchein(c, wetterOrt(-40), 300, 700, TEAM_RGB[s.goalI], 0.4 * wetterJubel(s), 0.18);
      });
      ausserirdischer(c, s, t);
    },
  },
  sonnenaufgang: {
    ohne: ["erde"],
    himmel(b, R) {
      wetterVerlauf(b, R, FT, [[0, "#0b0c2c"], [0.4, "#1d1b4e"], [0.7, "#5c3c66"], [0.88, "#c27a68"], [1, "#ffc888"]]); wetterHell(b, () => wetterSterne(b, R, 120, 150, 9));
      // Die Sonne im Sattel zwischen zwei Hügeln, darum ein feiner Lichthof
      const [x, y] = SONNE(); glow(b, x, y, 520, "255,176,110", 0.7); glow(b, x, y, 900, "255,206,150", 0.55, 0.12); glow(b, x, y, 210, "255,232,180", 0.95); shape(b, ell(x, y, 62), "#fffbe4", null);
      for (const [q, a, w] of [[132, 0.3, 5], [142, 0.14, 12]]) { b.strokeStyle = `rgba(255,226,190,${a})`; b.lineWidth = w; b.beginPath(); b.arc(x, y, q, 0, TAU); b.stroke(); }
      halbeErde(b, W * 0.76, wetterImBild(R, 100, 88));
    },
    ton: [["screen", [[190, "rgba(70,44,50,0)"], [FT - 1, "rgba(80,46,40,.8)"], [FT, "#30241c"]]], ["soft-light", [[FT - 1, "rgba(255,180,110,0)"], [FT, "rgba(255,186,116,.55)"]]]],
    // Ein weicher Lichtteppich läuft flach über den Staub, und jeder Krater wirft einen langen Schatten
    boden(b) { const [x] = SONNE(); wetterHell(b, () => { glow(b, x, FT + 6, 620, "255,190,120", 0.5, 0.22); glow(b, x + 60, FT + 60, 420, "255,206,150", 0.24, 0.4); }); KRATER.forEach(([u, y, w]) => krater(b, wetterOrt(u), y, w)); },
    mal(c, s, t) {
      const [x, y] = SONNE(), g = wetterJubel(s); wetterHell(c, () => { wetterSchein(c, x, y, 170 + Math.sin(t * 0.7) * 8, "255,204,128", 0.4); if (g > 0) wetterSchein(c, x, y, 420, TEAM_RGB[s.goalI], 0.5 * g); });
      // Staubkörner tanzen im Licht
      c.fillStyle = "rgba(255,232,180,.85)"; c.beginPath(); for (let i = 0; i < 30; i++) { const [a, d] = streu(i + 1), X = wetterQuer(s, a * 0.62) + Math.sin(t * 0.4 + i) * 20, Y = 160 + ((d * 170 - t * 6) % 170 + 170) % 170, q = 1.4 + (i % 3) * 0.7; c.moveTo(X + q, Y); c.arc(X, Y, q, 0, TAU); } c.fill();
      ausserirdischer(c, s, t);
    },
  },
};
