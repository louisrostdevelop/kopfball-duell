// Stimmungen auf dem Eis. nordlicht: Das Dach ist weg, und das Nordlicht tanzt. schnee: Schneetag, die Kinder haben Schneemänner gebaut.
import { INK, TAU, shade } from "../paint.js";
import { blit, box, ell, glow, layer, lin, rng, shape } from "../layers.js";
import { FT, TEAM, TEAM_RGB, at, augen, flocken, glanz, hell, hopser, jubel, ort, quer, schatten, schein, schneemann, schneewehe, sterne } from "./teile.js";

/** Ein Vorhang aus senkrechten Lichtfäden, in Streifen aufkopiert: jeder wandert für sich auf und ab */
function vorhang(c, s, t, name, rgb, saum, y, h, a, ph) {
  const n = 48, l = layer("stimm-vorhang" + name, 0, 0, 1300, 300, b => {
    const r = rng(name.length * 77 + 5); b.fillStyle = lin(b, 0, 300, [[0, `rgba(${rgb},0)`], [0.55, `rgba(${rgb},.34)`], [0.88, `rgba(${saum},.8)`], [1, `rgba(${saum},0)`]]); b.fillRect(0, 0, 1300, 300);
    for (let i = 0; i < 90; i++) { const x = r(0, 1300), w = r(4, 22), u = r(0, 160); b.fillStyle = lin(b, u, 296, [[0, `rgba(${rgb},0)`], [0.8, `rgba(${saum},${r(0.12, 0.4)})`], [1, `rgba(${saum},0)`]]); b.fillRect(x, u, w, 296 - u); }
  }, 0.4), sw = l.cv.width / n, w = (s.x1 - s.x0) / n;
  for (let k = 0; k < n; k++) { const u = k / n; c.globalAlpha = a * (0.55 + 0.45 * Math.sin(t * 0.5 + u * 10 + ph)); c.drawImage(l.cv, k * sw, 0, sw, l.cv.height, s.x0 + k * w, y + Math.sin(u * 7 + t * 0.28 + ph) * 46 + Math.sin(u * 17 - t * 0.2) * 12, w + 0.7, h); }
  c.globalAlpha = 1;
}
/** Sturmlaterne, Boden bei (0, 0) */
const laterne = b => {
  const L = "#2b2148"; b.strokeStyle = L; b.lineWidth = 4; b.beginPath(); b.arc(0, -50, 11, Math.PI, TAU); b.stroke();
  shape(b, box(-13, -40, 26, 32, 5), lin(b, -40, -8, [[0, "#ffb347"], [0.6, "#ffe27a"], [1, "#ffb347"]]), L, 4); shape(b, z => { z.moveTo(0, -34); z.quadraticCurveTo(9, -20, 0, -13); z.quadraticCurveTo(-9, -20, 0, -34); z.closePath(); }, "#fffbe0", null);
  shape(b, box(-17, -47, 34, 9, 3), "#d9483b", L, 4); shape(b, box(-17, -9, 34, 9, 3), "#d9483b", L, 4);
};
/** Pinguin mit Schal und Laterne schaut dem Ball nach, beim Tor seines Teams hüpft er; dir: Seite der Laterne */
function pinguin(c, s, t, x, y, q, dir, i) {
  const mein = s.goalI === i, hop = mein ? hopser(s, i, 26) : 0, g = mein ? jubel(s) : 0, rgb = g > 0.2 ? TEAM_RGB[i] : "255,176,70", L = "#15193a", w = s.calm ? 0 : Math.sin(t * 1.5 + i) * 0.07;
  // Deckend statt aufhellend: Auf hellem Eis bliebe das warme Licht sonst weiß
  schein(c, x + dir * 46 * q, y + 4, 120 * q, rgb, 0.62, 0.34); schatten(c, x, y + 1, 36 * q);
  c.save(); c.translate(x, y - hop); c.scale(q * dir, q);
  blit(c, layer("stimm-pinguin" + i, -48, -112, 52, 6, b => {
    for (const d of [-1, 1]) shape(b, ell(d * 14, -3, 15, 6), "#ff9a3a", L, 3.5);
    shape(b, z => { z.moveTo(-26, -58); z.quadraticCurveTo(-46, -40, -38, -20); z.quadraticCurveTo(-28, -26, -24, -36); z.closePath(); }, "#343c78", L, 4);
    shape(b, z => { z.moveTo(0, -104); z.bezierCurveTo(34, -104, 34, -66, 34, -42); z.bezierCurveTo(36, -10, 20, -3, 0, -3); z.bezierCurveTo(-20, -3, -36, -10, -34, -42); z.bezierCurveTo(-34, -66, -34, -104, 0, -104); z.closePath(); }, "#3d4688", L, 4.5);
    shape(b, ell(3, -30, 23, 25), "#fff", null); shape(b, ell(-7, -78, 13, 14), "#fff", null); shape(b, ell(13, -78, 13, 14), "#fff", null);
    shape(b, box(-30, -62, 61, 12, 6), TEAM[i], L, 4); shape(b, box(-20, -56, 13, 26, 4), TEAM[i], L, 4);
    b.fillStyle = "rgba(255,120,120,.6)"; for (const e of [-18, 24]) { b.beginPath(); b.arc(e, -68, 4.5, 0, TAU); b.fill(); }
    shape(b, z => { z.moveTo(-5, -72); z.lineTo(13, -72); z.lineTo(5, -63); z.closePath(); }, "#ff9a3a", L, 3);
  }));
  c.save(); c.translate(43, -44); c.rotate(w); c.translate(0, 58); blit(c, layer("stimm-laterne", -24, -66, 24, 4, laterne)); c.restore();
  shape(c, z => { z.moveTo(24, -56); z.quadraticCurveTo(44, -58, 51, -46); z.quadraticCurveTo(42, -36, 25, -38); z.closePath(); }, "#3d4688", L, 4); c.restore();
  augen(c, x + dir * 3 * q, y - 80 * q - hop, 9 * q, 6.4 * q, s.ball, L); schein(c, x + dir * 44 * q, y - 14 * q - hop, 62 * q, rgb, 0.5 + 0.2 * g);
}

/** Warme Papierlampions an einer Leine unter dem Dach; beim Tor leuchten sie in Teamfarbe */
function lampions(c, s, t) {
  const p = at(300), g = jubel(s), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,170,84", y = 8; let n = 0;
  c.strokeStyle = "#22406a"; c.lineWidth = 3.5; c.beginPath(); for (let x = ort(-900); x < ort(900); x += p) { c.moveTo(x, y); c.quadraticCurveTo(x + p / 2, y + 60, x + p, y); } c.stroke();
  for (let x = ort(-900); x < ort(900); x += p) for (const u of [0.2, 0.5, 0.8]) {
    const X = x + u * p, Y = y + 120 * u * (1 - u), w = s.calm ? 0 : Math.sin(t * 1.2 + n) * 0.08, f = g > 0.2 ? shade(TEAM[s.goalI], 0.3) : ["#ff8a5c", "#ffc25a", "#ff6f7f"][n++ % 3];
    schein(c, X, Y + 22, 84, rgb, 0.5); c.save(); c.translate(X, Y); c.rotate(w); blit(c, layer("stimm-lampion" + f, -20, -4, 20, 44, b => { shape(b, ell(0, 20, 16, 15), lin(b, 5, 35, [[0, f], [1, "#fff0c0"]]), "#6b2f3c", 3.5); b.strokeStyle = "rgba(107,47,60,.4)"; b.lineWidth = 2; b.beginPath(); b.ellipse(0, 20, 7, 14, 0, 0, TAU); b.stroke(); shape(b, box(-6, 1, 12, 5, 2), "#6b2f3c", null); shape(b, box(-5, 34, 10, 5, 2), "#6b2f3c", null); })); c.restore();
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
      // Nachtwache: Drei Pinguine sind mit Laternen gekommen, um den Himmel anzuschauen
      pinguin(c, s, t, ort(-560), FT + 40, 0.98, 1, 0); pinguin(c, s, t, ort(-462), FT + 34, 0.7, -1, 0); pinguin(c, s, t, ort(560), FT + 40, 0.98, -1, 1);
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
