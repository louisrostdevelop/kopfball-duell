// Stimmungen am Frühstückstisch. regentag: Tropfen laufen die Scheibe hinab, drinnen brennt die Lampe.
// schneetag: Draußen schneit es, und der Schneemann schaut herein. mitternacht: Wer hat den Kühlschrank offen gelassen?
import { blit, box, ell, FT, glow, inside, layer, lin, shape, star, streu, TAU, TEAM_RGB, W, W0, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterLauf, wetterMitte, wetterMond, wetterOrt, wetterSchatten, wetterSchein, wetterSchneemann, wetterSterne, wetterVerlauf } from "../../zeichnen.js";

const L = "#3b2f63";                                 // Kontur auf dem Tisch
/** Fensterscheiben oben links, oben rechts, unten rechts; davor steht nichts außer Milch und Toaster */
const FX = () => W / 2 - 90, FY = -232, SCHEIBEN = [[0, 0, 271, 196], [289, 0, 271, 196], [0, 212, 98, 150], [289, 212, 271, 112]];
function aufScheiben(c, fn) { c.save(); c.beginPath(); for (const [x, y, w, h] of SCHEIBEN) c.rect(FX() + x + 2, FY + y + 2, w - 4, h - 4); c.clip(); fn(FX(), FY); c.restore(); }
const huegel = (b, R, farben, kante) => { for (const [i, [x, y, r]] of [[60, 420, 150], [300, 460, 190], [540, 440, 150]].entries()) { b.fillStyle = farben[i]; b.beginPath(); b.arc(R.x0 + x, R.y0 + y, r, 0, TAU); b.fill(); if (kante) { b.strokeStyle = kante; b.lineWidth = 4; b.stroke(); } } };

// ---------- Regentag ----------
/** Hängelampe über dem Tisch; pendelt beim Tor */
function lampe(c, s, t) {
  const x = wetterOrt(-385), y = wetterImBild(s, -66, 48), g = wetterJubel(s), a = s.calm ? 0 : Math.sin(t * 0.8) * 0.02 + Math.sin(s.goalT * 5) * 0.16 * g;
  c.save(); c.translate(x, s.y0 - 20); c.rotate(a); c.translate(0, y - s.y0 + 20);
  wetterHell(c, () => { blit(c, layer("wetter-kegel", -200, 0, 200, 230, b => { for (let k = 0; k < 8; k++) { const q = (k + 1) / 8; b.fillStyle = lin(b, 0, 230, [[0, "rgba(255,170,70,.05)"], [1, "rgba(255,170,70,0)"]]); b.beginPath(); b.moveTo(-54 * q, 0); b.lineTo(54 * q, 0); b.lineTo(190 * q, 230); b.lineTo(-190 * q, 230); b.fill(); } }, 0.4)); wetterSchein(c, 0, 10, 110, g > 0.2 ? TEAM_RGB[s.goalI] : "255,180,90", 0.55); });
  c.strokeStyle = L; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -34); c.lineTo(0, -900); c.stroke();
  blit(c, layer("wetter-lampe", -74, -46, 74, 26, b => { shape(b, ell(0, 4, 15), "#fff6cf", L, 4); shape(b, z => { z.moveTo(-66, 4); z.quadraticCurveTo(-54, -36, -16, -38); z.lineTo(16, -38); z.quadraticCurveTo(54, -36, 66, 4); z.closePath(); }, lin(b, -38, 4, [[0, "#ffb347"], [1, "#e86a3f"]]), L, 5); b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); b.ellipse(-30, -18, 9, 14, 0.7, 0, TAU); b.fill(); })); c.restore();
}
function tropfen(c, s, t) {
  aufScheiben(c, (x, y) => {
    c.strokeStyle = "rgba(225,240,255,.5)"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 26; i++) { const [a, d] = streu(i + 1), Y = y + wetterLauf(d + t * (1.5 + (i % 3) * 0.3)) * 460 - 30, X = x + a * 600 - 20; c.moveTo(X, Y); c.lineTo(X + 5, Y - 30); } c.stroke();
    // Tropfen auf der Scheibe: bleiben hängen, rutschen, ziehen eine Spur
    for (let i = 0; i < 17; i++) { const [a, d] = streu(i + 30), u = wetterLauf(t * (0.05 + (i % 4) * 0.018) + d), k = u + Math.sin(u * TAU * 3) * 0.035, X = x + 10 + a * 540 + Math.sin(k * 9 + i) * 5, Y = y - 20 + k * 400, q = 3.6 + (i % 3) * 1.5; c.strokeStyle = "rgba(235,246,255,.3)"; c.lineWidth = q; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + 1, Y - 44); c.stroke(); c.fillStyle = "rgba(240,250,255,.85)"; c.beginPath(); c.ellipse(X, Y, q, q * 1.35, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(60,80,130,.45)"; c.lineWidth = 1.6; c.stroke(); }
  });
}
/** Gelber Regenhut für die Katze, sitzt zwischen den Ohren (Ursprung: Kopfmitte) */
const regenhut = c => blit(c, layer("wetter-regenhut", -100, -196, 100, -70, b => {
  shape(b, z => { z.moveTo(-58, -100); z.bezierCurveTo(-56, -190, 56, -190, 58, -100); z.closePath(); }, lin(b, -178, -96, [[0, "#ffe45e"], [1, "#f7b81e"]]), L, 6); b.strokeStyle = "rgba(150,84,20,.5)"; b.lineWidth = 4; b.beginPath(); b.moveTo(0, -164); b.lineTo(0, -108); b.moveTo(-28, -154); b.quadraticCurveTo(-36, -130, -35, -108); b.moveTo(28, -154); b.quadraticCurveTo(36, -130, 35, -108); b.stroke();
  shape(b, z => { z.moveTo(-90, -80); z.quadraticCurveTo(-70, -114, 0, -114); z.quadraticCurveTo(70, -114, 90, -80); z.quadraticCurveTo(0, -102, -90, -80); z.closePath(); }, "#ffd23f", L, 6); shape(b, ell(0, -170, 7), "#ffe45e", L, 5);
}));
// ---------- Schneetag ----------
const SMANN = 500;                                   // Platz des Schneemanns im Fenster
/** Bommelmütze für die Katze (Ursprung: Kopfmitte) */
const muetze = c => blit(c, layer("wetter-muetze", -84, -206, 84, -66, b => {
  const p = z => { z.moveTo(-64, -92); z.bezierCurveTo(-62, -182, 62, -182, 64, -92); z.closePath(); }; shape(b, p, "#e8473f", null);
  inside(b, p, () => { b.fillStyle = "#fff3e4"; b.beginPath(); b.moveTo(-80, -136); for (let k = 0; k <= 8; k++) b.lineTo(-80 + k * 20, k % 2 ? -146 : -128); b.lineTo(80, -114); for (let k = 8; k >= 0; k--) b.lineTo(-80 + k * 20, k % 2 ? -130 : -112); b.fill(); }); shape(b, p, null, L, 6);
  shape(b, box(-74, -102, 148, 24, 11), "#fff3e4", L, 6); b.strokeStyle = "rgba(59,47,99,.35)"; b.lineWidth = 3; b.beginPath(); for (let k = -5; k <= 5; k++) { b.moveTo(k * 12, -97); b.lineTo(k * 12, -84); } b.stroke();
  shape(b, z => { for (let k = 0; k <= 10; k++) { const a = k / 10 * TAU, q = k % 2 ? 18 : 24; if (k) z.quadraticCurveTo(Math.cos(a - 0.314) * 28, -172 + Math.sin(a - 0.314) * 28, Math.cos(a) * q, -172 + Math.sin(a) * q); else z.moveTo(q, -172); } z.closePath(); }, "#fff", L, 5.5);
}));
/** Marshmallows im Kakao (Ursprung: Standfuß des Bechers) */
const marshmallows = c => { for (const [x, y, a, f] of [[-30, -150, -0.3, "#fff"], [26, -151, 0.35, "#ffd0de"], [-3, -158, 0.1, "#fff"]]) { c.save(); c.translate(x, y); c.rotate(a); shape(c, box(-16, -13, 32, 24, 8), f, L, 4.5); c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(-9, -9, 12, 4); c.restore(); } };
function draussenSchnee(c, s, t) {
  aufScheiben(c, (x, y) => {
    // Er steht rechts auf der Kuppe im Garten, ganz im unteren Fensterfeld, blass durch die Scheibe: Der Ball bleibt davor klar
    const m = s.ball ? Math.sign(s.ball.x - (x + SMANN)) : 0; c.globalAlpha = 0.72; wetterSchneemann(c, x + SMANN, y + 306, 0.68, { schal: "#ff5a4a", blick: m, hut: wetterHopser(s, 0, 40) }); c.globalAlpha = 1;
    for (const q of [0, 1]) { c.fillStyle = q ? "#fff" : "rgba(255,255,255,.75)"; c.beginPath(); for (let i = q; i < 44; i += 2) { const [a, d] = streu(i + 1), X = x + wetterLauf(a + Math.sin(t * 0.5 + i) * 0.03) * 560, Y = y + wetterLauf(d + t * (0.06 + (i % 5) * 0.012)) * 430, r = 2.2 + q * 2; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.fill(); }
  });
  // Eisblumen in den Ecken der Scheiben, Schnee auf dem Rahmen
  blit(c, layer("wetter-eisblumen", FX() - 20, FY - 12, FX() + 580, 200, b => {
    b.strokeStyle = "rgba(255,255,255,.9)"; b.lineWidth = 2.6; for (const [x, y, d, e] of [[4, 4, 1, 1], [556, 4, -1, 1], [4, 190, 1, -1], [556, 190, -1, -1]]) for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * Math.PI / 2, l = 40 + (k % 2) * 24, X = FX() + x, Y = FY + y; b.beginPath(); b.moveTo(X, Y); b.lineTo(X + Math.cos(a) * l * d, Y + Math.sin(a) * l * e); for (const u of [0.45, 0.7]) for (const v of [-0.7, 0.7]) { const px = X + Math.cos(a) * l * u * d, py = Y + Math.sin(a) * l * u * e; b.moveTo(px, py); b.lineTo(px + Math.cos(a + v) * 13 * d, py + Math.sin(a + v) * 13 * e); } b.stroke(); }
    shape(b, z => { const x = FX(), y = FY + 197; z.moveTo(x, y); z.quadraticCurveTo(x + 60, y - 22, x + 136, y - 9); z.quadraticCurveTo(x + 220, y - 18, x + 270, y); z.closePath(); z.moveTo(x + 290, y); z.quadraticCurveTo(x + 360, y - 20, x + 430, y - 8); z.quadraticCurveTo(x + 510, y - 20, x + 560, y); z.closePath(); }, "#fff", "#7f9cc8", 3);
  }));
}
// ---------- Mitternacht ----------
/** Rechts neben der Anzeige; auf flachen Bildschirmen steht der Mond schon tiefer, im unteren Fensterfeld */
const MOND = R => [R.x0 + 455, R.y0 + (R.oben > R.y0 + 40 ? 268 : 100)];
/** Der offene Kühlschrank am linken Rand: Tür, Fächer, kalt-warmes Licht über den Tisch */
function kuehlschrank(c, s) {
  const x = wetterOrt(-895) + 58, g = wetterJubel(s), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,240,196";
  blit(c, layer("wetter-kuehlschrank", x - 190, -260, x + 130, FT + 20, b => {
    shape(b, box(x - 180, -240, 236, FT + 246, 18), "#dfeaf6", L, 6); shape(b, box(x - 160, -220, 196, FT + 208, 10), lin(b, -220, FT, [[0, "#fffdf0"], [1, "#ffeec0"]]), L, 5);
    for (const y of [-110, 10, 130]) shape(b, box(x - 160, y, 196, 9, 3), "#b9d4ea", L, 3);
    shape(b, box(x - 26, -168, 34, 58, 6), "#7fd36a", L, 4); shape(b, z => { z.moveTo(x - 34, 10); z.lineTo(x - 24, -34); z.lineTo(x + 24, -14); z.lineTo(x + 28, 10); z.closePath(); }, "#ffd23f", L, 4); b.fillStyle = "#e0a020"; for (const [u, v, r] of [[-14, -10, 5], [6, -2, 4], [14, -8, 3]]) { b.beginPath(); b.arc(x + u, v, r, 0, TAU); b.fill(); }
    shape(b, ell(x - 2, 106, 30, 24), "#ff7f8f", L, 4); shape(b, ell(x - 2, 82, 9, 6), "#5fb85a", L, 3); shape(b, box(x - 30, 196, 56, 88, 12), "#fff", L, 4); b.fillStyle = "#4f9df2"; b.fillRect(x - 27, 226, 50, 26);
    shape(b, z => { z.moveTo(x + 56, -238); z.lineTo(x + 118, -210); z.lineTo(x + 118, FT + 14); z.lineTo(x + 56, FT + 4); z.closePath(); }, "#a9bede", L, 6);
  }));
  wetterHell(c, () => { wetterSchein(c, x + 20, 90, 360, rgb, 0.5 + 0.2 * g, 0.9); wetterSchein(c, x + 190, FT + 24, 420, rgb, 0.42, 0.2); });
}

export default {
  regentag: {
    zwischen: { katze: regenhut },
    himmel(b, R) { wetterVerlauf(b, R, R.y1, [[0, "#6f86ae"], [0.6, "#a9bdd4"], [1, "#cfdbe2"]]); huegel(b, R, ["#6f9f86", "#5f8f7c", "#548574"]); b.fillStyle = "rgba(90,106,146,.75)"; for (const [x, y, q] of [[70, 20, 70], [180, 8, 90], [320, 22, 80], [440, 6, 96], [550, 24, 70]]) { b.beginPath(); b.ellipse(R.x0 + x, R.y0 + y, q, q * 0.5, 0, 0, TAU); b.fill(); } },
    karte: { ton: ["#94a2cc", "#a0acd2", "#b0b2dc"], feld: ["255,248,230", 0.35], lampen: [[-385, 60, 330, "255,206,140", 0.55, 0.9], [-385, FT + 60, 480, "255,226,170", 0.5, 0.35]] },
    boden: (b, R) => wetterGlanz(b, R, [[-385, 230, "255,214,140", 0.24], [180, 130, "190,215,255", 0.18]]),
    mal(c, s, t) { tropfen(c, s, t); lampe(c, s, t); },
  },
  schneetag: {
    zwischen: { katze: muetze, becher: marshmallows },
    himmel(b, R) {
      wetterVerlauf(b, R, R.y1, [[0, "#7fb2ec"], [0.55, "#bfe0fb"], [1, "#fff0dc"]]); huegel(b, R, ["#dbe9fb", "#f6faff", "#e6f0fd"], "#9dbbe2");
      for (const [x, y, q] of [[40, 300, 1.05], [92, 322, 0.72]]) {
        const X = R.x0 + x, Y = R.y0 + y; wetterSchatten(b, X + 8, Y + 9, 40 * q, 0.22); shape(b, box(X - 5 * q, Y - 4, 10 * q, 14 * q, 2), "#8a5a44", "#3f4f74", 3);
        for (const [w, k] of [[40, 0], [32, 26], [22, 50]]) shape(b, z => { z.moveTo(X - w * q, Y - k * q); z.lineTo(X, Y - (k + 44) * q); z.lineTo(X + w * q, Y - k * q); z.closePath(); }, "#4f9a86", "#2f5f68", 3.4);
        shape(b, z => { z.moveTo(X - 11 * q, Y - 76 * q); z.lineTo(X, Y - 95 * q); z.lineTo(X + 11 * q, Y - 76 * q); z.quadraticCurveTo(X, Y - 68 * q, X - 11 * q, Y - 76 * q); z.closePath(); }, "#fff", null);
      }
      b.fillStyle = "#fff"; b.beginPath(); b.ellipse(R.x0 + SMANN, R.y0 + 314, 58, 13, 0, 0, TAU); b.fill(); b.strokeStyle = "#9dbbe2"; b.lineWidth = 3; b.beginPath(); b.ellipse(R.x0 + SMANN, R.y0 + 314, 58, 13, 0, Math.PI, TAU); b.stroke();
    },
    ton: [["soft-light", "rgba(210,232,255,.55)"]],
    boden: (b, R) => wetterGlanz(b, R, [[190, 300, "235,245,255", 0.2]]),
    mal(c, s, t) { draussenSchnee(c, s, t); if (wetterJubel(s) > 0) wetterHell(c, () => wetterSchein(c, FX() + 280, -20, 420, TEAM_RGB[s.goalI], 0.14 * wetterJubel(s))); },
  },
  mitternacht: {
    himmel(b, R) { wetterVerlauf(b, R, R.y1, [[0, "#1c2a78"], [0.7, "#4a62b8"], [1, "#8a9ae0"]]); wetterSterne(b, R, R.y0 + 260, 60, 4); const [x, y] = MOND(R); glow(b, x, y, 200, "210,225,255", 0.7); wetterMond(b, x, y, 48); huegel(b, R, ["#33508f", "#2c4680", "#273f76"]); },
    karte: { ton: ["#5a62ac", "#656bb4", "#7d79c4"], feld: ["225,230,255", 0.5], lampen: [[340, -40, 330, "235,240,255", 0.75, 0.9], [-880, 90, 480, "255,240,200", 0.95, 0.9], [-620, FT + 30, 620, "255,232,180", 0.6, 0.35], [-425, 226, 130, "255,255,255", 0.75, 0.8], [555, 250, 170, "255,190,170", 0.35, 0.8]] },
    boden(b, R) { wetterHell(b, () => { for (let k = 0; k < 6; k++) { const q = (k + 1) / 6, x = wetterOrt(-850); b.fillStyle = `rgba(255,232,170,${0.05})`; b.beginPath(); b.moveTo(x, FT); b.lineTo(x + 120, FT); b.lineTo(x + 560 * W / W0 + 170 * q, R.y1); b.lineTo(x + 560 * W / W0 - 330 * q, R.y1); b.fill(); } }); wetterGlanz(b, R, [[190, 190, "190,210,255", 0.26]]); },
    mal(c, s, t) {
      kuehlschrank(c, s); const g = wetterJubel(s);
      // Die Katzenaugen leuchten, Staub und Sterne glitzern im Mondlicht
      wetterHell(c, () => { for (const d of [-1, 1]) wetterSchein(c, wetterOrt(-425) + d * 58, 226 - (s.calm || s.goalT > 3 ? 0 : 60 * g), 58, "200,255,120", 0.42); for (let i = 0; i < 16; i++) { const [a, d] = streu(i + 1); wetterSchein(c, wetterMitte() + 190 + (a - 0.5) * 420 - d * 160, -120 + wetterLauf(d + t * 0.012) * 440, 8, "215,228,255", 0.35 + 0.4 * Math.sin(t * 0.9 + i * 2)); } });
      if (g > 0) { c.fillStyle = `rgba(255,255,255,${g})`; for (let i = 0; i < 7; i++) { const q = 9 + 5 * Math.sin(s.goalT * 5 + i * 2); c.beginPath(); star(FX() + 40 + i * 80, FY + 40 + (i % 3) * 50, q * 0.25, q, 4)(c); c.fill(); } }
    },
  },
};
