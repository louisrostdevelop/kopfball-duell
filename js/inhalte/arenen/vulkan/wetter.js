// Stimmungen am Vulkan. winter: Es schneit, aber der Schneemann schwitzt. morgen: Ballons steigen über dem Nebelmeer auf.
import { blit, box, clamp, ell, feldX, FT, glow, INK, inside, layer, lin, rng, shape, TAU, TEAM_RGB, wetterDunst, wetterFlocken, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterLauf, wetterMitte, wetterOrt, wetterSchein, wetterSchneeflecken, wetterSchneemann, wetterSchneewehe, wetterSterne, wetterVerlauf } from "../../zeichnen.js";

/** Heißluftballon, Korb unten; c1, c2: Streifen */
function ballon(b, c1, c2) {
  const p = c => { c.moveTo(-15, 42); c.bezierCurveTo(-34, 12, -56, 0, -56, -34); c.bezierCurveTo(-56, -72, -28, -92, 0, -92); c.bezierCurveTo(28, -92, 56, -72, 56, -34); c.bezierCurveTo(56, 0, 34, 12, 15, 42); c.closePath(); };
  b.strokeStyle = INK; b.lineWidth = 2.5; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 14, 42); b.lineTo(d * 10, 62); } b.stroke();
  shape(b, p, c1, null); inside(b, p, () => { b.fillStyle = c2; for (const [u, w] of [[-42, 11], [0, 17], [42, 11]]) { b.beginPath(); b.ellipse(u * 0.9, -30, w, 78, 0, 0, TAU); b.fill(); } b.fillStyle = "rgba(255,240,190,.35)"; b.beginPath(); b.ellipse(-30, -44, 20, 50, 0.2, 0, TAU); b.fill(); b.fillStyle = "rgba(60,20,60,.22)"; b.beginPath(); b.ellipse(50, -20, 24, 80, 0, 0, TAU); b.fill(); });
  shape(b, p, null, INK, 4.5); shape(b, box(-12, 60, 24, 17, 4), "#a8653f", INK, 3.5);
}
const BALLONS = [[-640, -20, 1.05, "#ffd23f", "#fff3dc"], [-380, -78, 0.6, "#ff7fa8", "#fff3dc"], [372, -96, 0.62, "#7fd36a", "#fff3dc"], [735, -30, 0.94, "#9a6bff", "#ffe08a"]];

/** Rauchsäule aus gezeichneten Ballen, unten schmal, oben breit; [Kontur, Lichtrand rechts, Fläche, Schatten links] */
function rauch(b, R, [kontur, rand, flaeche, tief]) {
  const r = rng(23), m = wetterMitte(), ballen = []; for (let y = 168, k = 0; y > R.y0 - 80; k++) { const q = 24 + k * 9; for (const d of [-1, 1]) ballen.push([m + Math.sin(k * 0.7) * k * 6 - k * 5 + d * q * r(0.3, 1.05), y + r(-0.35, 0.35) * q, q * r(0.7, 1.2)]); y -= q * 0.8; }
  const lage = (f, dx, dy, k) => { b.fillStyle = f; b.beginPath(); for (const [x, y, q] of ballen) { b.moveTo(x + (dx + k) * q, y + dy * q); b.arc(x + dx * q, y + dy * q, q * k, 0, TAU); } b.fill(); };
  lage(kontur, 0, 0, 1.08); lage(rand, 0, 0, 1); lage(flaeche, -0.12, 0.06, 0.95);
  // Wülste: Jeder zweite Ballen bekommt einen Schattenbogen und einen Lichtbogen
  b.lineCap = "round"; ballen.forEach(([x, y, q], i) => { if (i % 3 === 0) return; b.lineWidth = q * 0.11; b.strokeStyle = tief; b.beginPath(); b.arc(x, y, q * 0.62, 0.5, 2.3); b.stroke(); b.strokeStyle = rand; b.lineWidth = q * 0.07; b.beginPath(); b.arc(x, y, q * 0.66, -1.1, -0.1); b.stroke(); });
}
const MANN = -690;                                   // Platz des Schneemanns, neben der Fackel

export default {
  winter: {
    ohne: ["rauch"],
    // Klare Winternacht hinter dem Berg, damit Hang, Kette und Fackeln sich abheben
    himmel(b, R) { wetterVerlauf(b, R, FT, [[0, "#2a3a86"], [0.4, "#5b4a9c"], [0.62, "#a65f96"], [1, "#ffa070"]]); wetterSterne(b, R, 90, 70, 5); rauch(b, R, ["#1d1640", "#c0628a", "#4b3672", "#36265c"]); },
    karte: { ton: ["#96a6ec", "#9aaaf0", "#8f9ede"], feld: ["255,226,205", 0.55], lampen: [[0, 150, 430, "255,240,220", 0.8, 0.8], [-571, 150, 150, "255,220,180", 0.8], [571, 150, 150, "255,220,180", 0.8], [0, FT, 480, "255,200,160", 0.4, 0.3]] },
    ton: [["screen", [[90, "rgba(60,50,110,0)"], [170, "rgba(66,52,112,.75)"], [FT - 1, "rgba(74,58,120,.85)"], [FT, "rgba(52,58,96,.8)"]]]],
    boden: (b, R) => { b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(225,235,255,.5)"], [1, "rgba(225,235,255,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90); wetterGlanz(b, R, [[0, 220, "255,150,80", 0.3]]); wetterSchneeflecken(b, 6); },
    mal(c, s, t) {
      const m = wetterMitte(), warm = (x, y) => clamp(1.35 - Math.hypot(x - m, (y - 190) * 1.25) / feldX(430), 0, 1), g = wetterJubel(s);
      wetterFlocken(c, s, t, { n: 130, r: 4.4, a: 0.95, tempo: 52, wind: 14, weg: warm });
      // Über der Glut werden die Flocken zu Dampf
      for (let i = 0; i < 9; i++) { const u = wetterLauf(t * 0.16 + i / 9), r = 34 + u * 70; wetterSchein(c, m + Math.sin(i * 2.4) * feldX(230) + Math.sin(t * 0.5 + i) * 10, 300 - u * 190, r, "214,224,255", 0.42 * Math.sin(u * Math.PI)); }
      blit(c, layer("wetter-wehen", s.x0, 220, s.x1, FT + 30, b => { for (const [a, e, h, k] of [[-960, -600, 58, 3], [-640, -400, 22, 9], [590, 960, 54, 4], [400, 640, 20, 8]]) wetterSchneewehe(b, a, e, h, k, "#fbfdff", "#a8b6ee"); }));
      wetterSchneemann(c, wetterOrt(MANN), FT + 14, 1, { schal: "#ffd23f", brille: true, schmilzt: 1 + (s.calm ? 0 : Math.sin(t * 0.8) * 0.3), hut: wetterHopser(s, 0, 50) });
      c.fillStyle = "#bfe9ff"; c.beginPath(); for (const [u, k] of [[-20, 0], [24, 0.5], [6, 0.8]]) { const f = wetterLauf(t * 0.45 + k); c.moveTo(wetterOrt(MANN) + u + 3, FT - 74 + f * f * 80); c.ellipse(wetterOrt(MANN) + u, FT - 74 + f * f * 80, 3, 5, 0, 0, TAU); } c.fill();
      if (g > 0) wetterHell(c, () => wetterSchein(c, m, 170, 460, TEAM_RGB[s.goalI], 0.6 * g, 0.7));
    },
  },
  morgen: {
    ohne: ["rauch"],
    himmel(b, R) {
      wetterVerlauf(b, R, FT, [[0, "#33408f"], [0.32, "#7d50a0"], [0.56, "#e0748c"], [0.74, "#ffb27a"], [1, "#ffe6a8"]]); const x = wetterOrt(500), y = 74; glow(b, x, y, 460, "255,224,150", 0.9);
      // Lichtfächer nur am Himmel: wenige breite Bahnen, die in der Höhe vergehen
      for (const [w, q, a] of [[-2.72, 0.12, 0.16], [-2.2, 0.17, 0.13], [-1.62, 0.11, 0.15], [-1.02, 0.16, 0.12]]) { const g = b.createRadialGradient(x, y, 60, x, y, 620); g.addColorStop(0, `rgba(255,240,196,${a})`); g.addColorStop(1, "rgba(255,240,196,0)"); b.fillStyle = g; b.beginPath(); b.moveTo(x, y); b.arc(x, y, 620, w - q, w + q); b.fill(); }
      shape(b, ell(x, y, 56), "#fff3c0", null);
      b.fillStyle = "rgba(255,214,190,.6)"; for (const [u, v, w] of [[-620, 40, 200], [-380, 74, 130], [250, 20, 150], [720, 28, 170]]) { b.beginPath(); b.ellipse(wetterOrt(u), v, w, 8, 0, 0, TAU); b.fill(); }
      rauch(b, R, ["#4a2450", "#ffb08c", "#8f4d76", "#6d3a68"]);
    },
    // Berg und Kette bleiben dunkel vor dem hellen Himmel, das Morgenlicht hebt die Kette vom Berg ab
    ton: [["color-dodge", [[100, "rgba(120,88,116,0)"], [180, "rgb(112,86,112)"], [FT - 1, "rgb(118,92,114)"], [FT, "rgba(0,0,0,0)"]]], ["screen", [[-120, "rgba(110,66,110,.3)"], [60, "rgba(110,60,104,.5)"], [140, "rgba(40,18,56,.3)"], [FT - 1, "rgba(120,64,90,.5)"], [FT, "#3a2a38"]]], ["color", [[120, "rgba(130,64,120,0)"], [200, "rgba(130,64,120,.3)"], [FT - 1, "rgba(130,64,120,.3)"], [FT, "rgba(130,64,120,0)"]]]],
    boden: (b, R) => wetterGlanz(b, R, [[480, 220, "255,190,120", 0.28], [-300, 200, "255,170,140", 0.14]]),
    mal(c, s, t) {
      const g = wetterJubel(s);
      BALLONS.forEach(([x, y, q, c1, c2], i) => {
        const auf = g * (i % 2 === s.goalI ? 26 : 8), X = wetterOrt(x) + Math.sin(t * 0.13 + i * 2) * 26, Y = wetterImBild(s, y, 92 * q, Math.abs(x) < 500) + Math.sin(t * 0.4 + i) * 8 - auf, an = Math.max(g, s.calm ? 0 : Math.sin(t * 0.7 + i * 1.7) - 0.4);
        if (an > 0) wetterHell(c, () => wetterSchein(c, X, Y, 120 * q, g > 0.2 ? TEAM_RGB[s.goalI] : "255,200,110", 0.8 * an));
        c.save(); c.translate(X, Y); c.scale(q, q); blit(c, layer("wetter-ballon" + i, -66, -100, 66, 84, b => ballon(b, c1, c2))); if (an > 0) shape(c, z => { z.moveTo(-6, 56); z.quadraticCurveTo(-7, 44, 0, 36); z.quadraticCurveTo(7, 44, 6, 56); z.closePath(); }, "#ffb545", null); c.restore();
      });
      // Nebelmeer zu Füßen des Berges
      wetterDunst(c, s, t, 236, 90, "255,206,196", 0.6, 9); wetterDunst(c, s, t, 276, 90, "255,232,216", 0.95, -14);
    },
  },
};
