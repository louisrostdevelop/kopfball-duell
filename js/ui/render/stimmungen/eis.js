// Stimmungen auf dem Eis. nordlicht: Das Dach ist weg, und das Nordlicht tanzt. schnee: Schneetag, die Kinder haben Schneemänner gebaut.
import { INK, TAU, shade } from "../paint.js";
import { blit, box, ell, glow, layer, lin, rng, shape } from "../layers.js";
import { FT, TEAM, TEAM_RGB, at, flocken, glanz, hell, hopser, jubel, ort, quer, schatten, schein, schneemann, schneewehe, sterne } from "./teile.js";

/** Ein Vorhang aus senkrechten Lichtfäden, in Streifen aufkopiert: jeder wandert für sich auf und ab */
function vorhang(c, s, t, name, rgb, saum, y, h, a, ph) {
  const n = 48, l = layer("stimm-vorhang" + name, 0, 0, 1300, 300, b => {
    const r = rng(name.length * 77 + 5); b.fillStyle = lin(b, 0, 300, [[0, `rgba(${rgb},0)`], [0.55, `rgba(${rgb},.34)`], [0.88, `rgba(${saum},.8)`], [1, `rgba(${saum},0)`]]); b.fillRect(0, 0, 1300, 300);
    for (let i = 0; i < 90; i++) { const x = r(0, 1300), w = r(4, 22), u = r(0, 160); b.fillStyle = lin(b, u, 296, [[0, `rgba(${rgb},0)`], [0.8, `rgba(${saum},${r(0.12, 0.4)})`], [1, `rgba(${saum},0)`]]); b.fillRect(x, u, w, 296 - u); }
  }, 0.4), sw = l.cv.width / n, w = (s.x1 - s.x0) / n;
  for (let k = 0; k < n; k++) { const u = k / n; c.globalAlpha = a * (0.55 + 0.45 * Math.sin(t * 0.5 + u * 10 + ph)); c.drawImage(l.cv, k * sw, 0, sw, l.cv.height, s.x0 + k * w, y + Math.sin(u * 7 + t * 0.28 + ph) * 46 + Math.sin(u * 17 - t * 0.2) * 12, w + 0.7, h); }
  c.globalAlpha = 1;
}
/** Laterne aus Eisblöcken mit Kerze; steht auf dem Eis, die Bande darüber bleibt frei */
function eislaterne(c, s, t, x, q, k) {
  const y = FT + 62, g = jubel(s), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,196,110";
  hell(c, () => schein(c, x, y - 24 * q, 110 * q * (1 + 0.25 * g), rgb, 0.6 + (s.calm ? 0 : Math.sin(t * 1.7 + k) * 0.08)));
  schatten(c, x, y, 30 * q); c.save(); c.translate(x, y); c.scale(q, q); blit(c, layer("stimm-eislaterne", -28, -62, 28, 4, b => { const f = [[0, "#eafcff"], [1, "#8fd4f2"]]; for (const [u, v, w, h] of [[-22, -20, 20, 20], [2, -20, 20, 20], [-22, -40, 20, 20], [2, -40, 20, 20]]) shape(b, box(u, v, w, h, 5), lin(b, v, v + h, f), "#2c6e96", 3.5); glow(b, 0, -22, 26, "255,190,90", 1); shape(b, box(-26, -52, 52, 13, 5), lin(b, -52, -39, f), "#2c6e96", 3.5); })); c.restore();
}

/** Warme Papierlampions an einer Leine unter dem Dach; beim Tor leuchten sie in Teamfarbe */
function lampions(c, s, t) {
  const p = at(300), g = jubel(s), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,186,96", y = 30; let n = 0;
  c.strokeStyle = "#22406a"; c.lineWidth = 3.5; c.beginPath(); for (let x = ort(-900); x < ort(900); x += p) { c.moveTo(x, y); c.quadraticCurveTo(x + p / 2, y + 60, x + p, y); } c.stroke();
  for (let x = ort(-900); x < ort(900); x += p) for (const u of [0.2, 0.5, 0.8]) {
    const X = x + u * p, Y = y + 120 * u * (1 - u), w = s.calm ? 0 : Math.sin(t * 1.2 + n) * 0.08, f = g > 0.2 ? shade(TEAM[s.goalI], 0.3) : ["#ff8a5c", "#ffc25a", "#ff6f7f"][n++ % 3];
    hell(c, () => schein(c, X, Y + 22, 78, rgb, 0.6 - 0.15 * g)); c.save(); c.translate(X, Y); c.rotate(w); blit(c, layer("stimm-lampion" + f, -20, -4, 20, 44, b => { shape(b, ell(0, 20, 16, 15), lin(b, 5, 35, [[0, f], [1, "#fff0c0"]]), "#6b2f3c", 3.5); b.strokeStyle = "rgba(107,47,60,.4)"; b.lineWidth = 2; b.beginPath(); b.ellipse(0, 20, 7, 14, 0, 0, TAU); b.stroke(); shape(b, box(-6, 1, 12, 5, 2), "#6b2f3c", null); shape(b, box(-5, 34, 10, 5, 2), "#6b2f3c", null); })); c.restore();
  }
}

export const eis = {
  nordlicht: {
    karte: { ton: ["#8d9fd4", "#a2b6dc", "#7d9ccc"], feld: ["150,215,215", 0.32], lampen: [[-420, 170, 520, "60,255,170", 0.4, 0.3], [420, 170, 520, "190,130,255", 0.45, 0.3]] },
    grund: (b, R) => sterne(b, R, 60, 110, 3),
    boden: (b, R) => glanz(b, R, [[-520, 170, "50,220,150", 0.2], [-100, 130, "60,200,180", 0.12], [440, 170, "160,90,255", 0.22]]),
    mal(c, s, t) {
      const g = jubel(s), rgb = TEAM_RGB[s.goalI];
      hell(c, () => {
        vorhang(c, s, t, "lila", "150,90,255", "230,130,255", s.y0 + 10, 210, 0.7 * (1 - g * 0.6), 2); vorhang(c, s, t, "gruen", "40,190,255", "90,255,170", s.y0 + 100, 200, 1 - g * 0.8, 0);
        // Widerschein auf der Tribüne
        const l = layer("stimm-widerschein", s.x0, 96, s.x1, 290, b => { for (const [x, f] of [[-620, "40,230,150"], [-120, "60,190,220"], [420, "150,90,255"], [800, "40,230,150"]]) glow(b, ort(x), 190, 400, f, 1, 0.24); }, 0.2);
        c.globalAlpha = (0.36 + (s.calm ? 0 : 0.08 * Math.sin(t * 0.5))) * (1 - g * 0.7); blit(c, l); c.globalAlpha = 1;
        if (g > 0) vorhang(c, s, t * 1.6, "tor" + s.goalI, rgb, rgb, s.y0 + 70, 230, g, 1);
      });
      [[-700, 0.95], [-590, 0.82], [-490, 0.7], [490, 0.7], [590, 0.82], [700, 0.95]].forEach(([x, q], k) => eislaterne(c, s, t, ort(x), q, k));
    },
  },
  schnee: {
    // Heller Wintertag nur über dem Dachrand; Tribüne und Bande behalten ihre Farben
    ton: [["screen", [[40, "#5f88c4"], [100, "rgba(84,122,176,.75)"], [130, "rgba(60,92,140,.4)"], [FT - 1, "rgba(50,80,130,.3)"], [FT, "rgba(14,26,48,.9)"]]]],
    boden(b, R) { b.fillStyle = lin(b, FT, FT + 70, [[0, "rgba(255,255,255,.75)"], [1, "rgba(255,255,255,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 70); glanz(b, R, [[-560, 150, "255,190,120", 0.2], [560, 150, "255,190,120", 0.2]]); },
    mal(c, s, t) {
      lampions(c, s, t); flocken(c, s, t, { n: 130, r: 3, a: 0.85, tempo: 50, wind: 26 });
      blit(c, layer("stimm-wehen", s.x0, 230, s.x1, FT + 30, b => { for (const [a, e, h, k] of [[-960, -560, 46, 3], [-600, -330, 20, 9], [560, 960, 50, 4], [340, 620, 18, 8]]) schneewehe(b, a, e, h, k); }));
      const m = Math.sign((s.ball ? s.ball.x : ort(0)) - ort(-660));
      schneemann(c, ort(-668), FT + 8, 1, { schal: TEAM[0], hut: s.goalI === 0 ? hopser(s, 0, 46) : 0, blick: m }); schneemann(c, ort(640), FT + 8, 0.84, { schal: TEAM[1], hut: s.goalI === 1 ? hopser(s, 0, 46) : 0, blick: -1 });
      flocken(c, s, t + 31, { n: 40, r: 4.6, a: 0.95, tempo: 70, wind: 34, bis: FT });
      // Zwei Schlitten lehnen an der Bande
      for (const [x, d, col] of [[-520, 1, "#e0503f"], [505, -1, "#2f8fd8"]]) blit(c, layer("stimm-schlitten" + d, ort(x) - 60, 250, ort(x) + 60, FT + 20, b => { b.save(); b.translate(ort(x), FT + 10); b.scale(d, 1); b.rotate(-0.32); b.strokeStyle = INK; for (const [w, f] of [[8, INK], [4, "#d9e2ff"]]) { b.lineWidth = w; b.strokeStyle = f; b.beginPath(); b.moveTo(-44, 0); b.lineTo(30, 0); b.quadraticCurveTo(48, -2, 44, -20); b.moveTo(-26, 0); b.lineTo(-26, -14); b.moveTo(14, 0); b.lineTo(14, -14); b.stroke(); } shape(b, box(-42, -22, 78, 10, 4), col, INK, 4); b.restore(); }));
      if (jubel(s) > 0) hell(c, () => schein(c, quer(s, s.goalI ? 0.8 : 0.2), 200, at(420), TEAM_RGB[s.goalI], 0.4 * jubel(s), 0.6));
    },
  },
};
