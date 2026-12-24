// Stimmungen auf dem Güterzug. sandsturm: Abends rollt der Sandsturm an. nachtzug: Nachtfahrt unter Sternen, in den Wagen brennt Licht.
// bluete: Es hat geregnet, und die Wüste blüht. Was weht, folgt dem Wind des Spiels (fahrt), sonst zeigte es in die falsche Richtung.
import { blit, ell, FT, glow, JUBEL, layer, lin, rng, shade, shape, streu, TAU, TEAM_RGB, TEAMFARBE, tile, W, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterLauf, wetterMilchstrasse, wetterMitte, wetterOrt, wetterQuer, wetterRegenbogen, wetterSchatten, wetterSchein, wetterSchnuppe, wetterSterne, wetterVerlauf, wetterWolke } from "../../zeichnen.js";

const sonneX = () => W * 0.74;                           // dort steht die Sonne dieser Kulisse

// ---------- Sandsturm ----------
/** Staubwolken am Boden: klare, gebauschte Formen mit hellem Rücken und langen Windstrichen; ziehen mit dem Fahrtwind */
function staub(c, s, off, y, q, deck, k) {
  c.globalAlpha = deck; tile(c, layer("wetter-staub" + k, 0, y - 120 * q, 1500, y + 24, b => {
    const r = rng(61 + k); for (const x of [190, 640, 1130]) {
      const w = r(130, 190) * q, X = x + r(-50, 50), ball = [-0.9, -0.5, -0.1, 0.34, 0.72, 1].map((u, i) => [X + u * w, y - r(4, 16) * q, w * [0.2, 0.3, 0.4, 0.34, 0.25, 0.14][i]]);
      const p = (dx, dy, m) => z => { for (const [u, v, a] of ball) { z.moveTo(u + a * m + dx, v + dy); z.ellipse(u + dx, v + dy, a * m, a * m * 0.72, 0, 0, TAU); } };
      shape(b, p(0, 0, 1), lin(b, y - 60 * q, y + 20, [[0, "#f6c98a"], [1, "#d98f4e"]]), null); shape(b, p(-8 * q, -7 * q, 0.62), "#ffe2ae", null);
      b.strokeStyle = "#c97d42"; b.lineWidth = 3.5 * q; b.beginPath(); for (const [u, v, a] of [ball[1], ball[3]]) { b.moveTo(u + a * 0.5, v + 2); b.arc(u, v, a * 0.5, 0.1, 2.2); } b.stroke();
    }
    b.lineCap = "round"; b.strokeStyle = "rgba(255,232,186,.8)"; for (let i = 0; i < 12; i++) { const x = r(60, 1240), w = r(70, 190), Y = y - r(10, 110) * q; b.lineWidth = r(2, 4.5); b.beginPath(); b.moveTo(x, Y); b.quadraticCurveTo(x + w / 2, Y - 9, x + w, Y); b.stroke(); }
  }), off, s.x0, s.x1); c.globalAlpha = 1;
}
function steppenlaeufer(c, s, weg) {
  for (const [i, q, v] of [[0, 1, 700], [1, 0.72, 620]]) {
    const L = s.x1 - s.x0 + 200, x = s.x0 - 100 + wetterLauf((-weg * v + i * 900) / L) * L, h = s.calm ? 0 : Math.abs(Math.sin(weg * 5 + i * 2)) * 26, y = FT - 6 - 24 * q - h;
    c.fillStyle = "rgba(70,30,20,.3)"; c.beginPath(); c.ellipse(x, FT - 2, 24 * q, 4, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.rotate(-weg * v / (25 * q)); c.scale(q, q);
    blit(c, layer("wetter-laeufer", -30, -30, 30, 30, b => { const r = rng(5); shape(b, ell(0, 0, 24), "#b98044", "#5a3320", 3.5); b.lineWidth = 2.6; for (let k = 0; k < 13; k++) { b.strokeStyle = k % 2 ? "#5a3320" : "#e8b878"; b.beginPath(); b.ellipse(r(-6, 6), r(-6, 6), r(8, 19), r(5, 15), r(0, 3), r(0, 2), r(3, 6)); b.stroke(); } })); c.restore();
  }
}
/** Sandteufel: Windhose aus gestapelten Wirbeln zwischen den Windsäcken; dreht beim Tor auf und nimmt die Farbe des Schützen an */
function sandteufel(c, s, t) {
  const g = wetterJubel(s), n = 8, h = 200 + g * 60, x = wetterOrt(-330 + Math.sin(t * 0.23) * 50), ton = g > 0.2 ? TEAMFARBE[s.goalI] : "#dc9c5a", tief = shade(ton, -0.25);
  const ring = k => { const u = k / (n - 1); return [x + Math.sin((s.calm ? 1 : t * 2.2) - u * 3.4) * 15 * u, FT - 8 - u * h, 13 + u ** 1.6 * 74 + g * u * 16, 8 + u * 13]; };
  wetterSchatten(c, x, FT + 2, 54, 0.3);
  // Durchgehender Trichter, die Wirbel liegen darauf
  shape(c, z => { for (let k = 0; k < n; k++) { const [X, y, w] = ring(k); z[k ? "lineTo" : "moveTo"](X - w * 0.9, y); } for (let k = n - 1; k >= 0; k--) { const [X, y, w] = ring(k); z.lineTo(X + w * 0.9, y); } z.closePath(); }, ton, tief, 3.5);
  for (let k = 0; k < n; k++) {
    const [X, y, w, d] = ring(k), a = (s.calm ? 1 : -t * 5) + k * 1.3; shape(c, ell(X, y, w, d), shade(ton, k % 2 ? 0.4 : 0.22), tief, 3.5);
    c.strokeStyle = "#fff0cc"; c.lineWidth = 4; c.beginPath(); c.ellipse(X, y, w * 0.74, d * 0.55, 0, a, a + 2); c.stroke();
  }
  // Was sie gerade herumwirbelt: Steinchen und ein Hut
  c.fillStyle = tief; c.beginPath(); for (let i = 0; i < 6; i++) { const a = (s.calm ? 0 : t * 3) + i * 1.05, u = 0.25 + (i % 3) * 0.3, X = x + Math.cos(a) * (40 + u * 78), y = FT - u * h + Math.sin(a) * 12; c.moveTo(X + 4.5, y); c.arc(X, y, 4.5, 0, TAU); } c.fill();
  const a = s.calm ? 0.6 : t * 2.1, X = x + Math.cos(a) * 92, y = FT - h * 0.86 + Math.sin(a) * 16; c.save(); c.translate(X, y); c.rotate(Math.sin(a * 1.3) * 0.5); shape(c, ell(0, 0, 25, 7), "#a8653f", "#4a2418", 3.5); shape(c, z => { z.moveTo(-13, -1); z.lineTo(-10, -18); z.quadraticCurveTo(0, -11, 10, -18); z.lineTo(13, -1); z.closePath(); }, "#a8653f", "#4a2418", 3.5); c.restore();
}
// ---------- Nachtzug ----------
const fenster = s => (wetterJubel(s) > 0.2 ? TEAM_RGB[s.goalI] : "255,206,110");
function laternen(c, s, weg) {
  // Bahnlaternen am Gleis ziehen vorbei
  const p = 640, off = weg * 560; for (let x = s.x0 - ((((s.x0 + off) % p) + p) % p); x < s.x1 + p; x += p) {
    blit(c, layer("wetter-bahnlaterne", -26, 180, 26, FT, b => { b.strokeStyle = "#141a3c"; b.lineWidth = 9; b.beginPath(); b.moveTo(0, FT - 4); b.lineTo(0, 214); b.stroke(); b.strokeStyle = "#5d6aa8"; b.lineWidth = 4; b.stroke(); shape(b, z => { z.moveTo(-11, 214); z.lineTo(-8, 194); z.lineTo(8, 194); z.lineTo(11, 214); z.closePath(); }, "#ffe08a", "#141a3c", 3.5); shape(b, z => { z.moveTo(-14, 194); z.lineTo(0, 183); z.lineTo(14, 194); z.closePath(); }, "#39407a", "#141a3c", 3.5); }), x);
    wetterHell(c, () => { wetterSchein(c, x, 204, 96, "255,214,120", 0.85); wetterSchein(c, x, FT - 6, 120, "255,200,110", 0.4, 0.2); });
  }
}
// ---------- Blüte ----------
const BLUMEN = [["#ff6fa5", "#ffe27a"], ["#ffd23f", "#e0782a"], ["#fff3f6", "#ffd23f"], ["#b77bff", "#ffe27a"]];
const blume = ([f, m]) => b => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; shape(b, ell(Math.cos(a) * 7, Math.sin(a) * 7, 6), f, "#5a2a4a", 2.4); } shape(b, ell(0, 0, 4.6), m, "#5a2a4a", 2); };
function schmetterling(c, s, t, i) {
  const x = wetterOrt(-560 + i * 310) + Math.sin(t * 0.5 + i * 2) * 70, y = 226 - (i % 2) * 40 + Math.sin(t * 1.1 + i) * 22 - wetterJubel(s) * 50, f = s.calm ? 0.8 : 0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i));
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.7 + i) * 0.3); for (const d of [-1, 1]) { c.save(); c.scale(d * f, 1); shape(c, ell(10, -7, 10, 9, -0.4), BLUMEN[(i + 3) % 4][0], "#4a2348", 3); shape(c, ell(8, 6, 7, 7), BLUMEN[i % 4][0], "#4a2348", 3); c.restore(); } shape(c, ell(0, 0, 2.6, 9), "#4a2348", null); c.restore();
}

export default {
  sandsturm: {
    ohne: ["wolken"],
    himmel(b, R) {
      wetterVerlauf(b, R, FT, [[0, "#c8703c"], [0.4, "#ec9a4e"], [0.75, "#ffc878"], [1, "#ffdc9c"]]); const x = sonneX(); glow(b, x, 70, 380, "255,236,180", 0.8); b.fillStyle = "#fff3cf"; b.beginPath(); b.arc(x, 70, 56, 0, TAU); b.fill();
      // Die Sandwand rollt hinter den Tafelbergen heran
      const r = rng(6); for (const [y, f, q0] of [[60, "#e0934c", 90], [130, "#d28342", 74], [196, "#c47336", 60]]) for (let X = R.x0; X < R.x1; X += q0 * 0.8) { const q = q0 * r(0.7, 1.35), Y = y + Math.abs(X - x) * -0.05 + r(-16, 16); b.fillStyle = f; b.beginPath(); b.arc(X, Y, q, 0, TAU); b.rect(X - q, Y, q * 2, FT - Y); b.fill(); b.fillStyle = "rgba(255,226,160,.16)"; b.beginPath(); b.arc(X + q * 0.2, Y - q * 0.14, q * 0.72, 0, TAU); b.fill(); }
    },
    ton: [["color", [[FT, "rgba(196,116,62,0)"], [FT + 8, "rgba(196,116,62,.62)"]]], ["soft-light", [[FT, "rgba(255,190,110,0)"], [FT + 8, "rgba(255,190,110,.6)"]]]],
    karte: { ton: ["#ffdcb0", "#ffd2a0", "#e6c4a4"], feld: ["255,240,214", 0.5] },
    mal(c, s, t) {
      const { weg } = s.bild.fahrt(s), o = weg * 620 + t * 8;
      staub(c, s, o * 0.4, 268, 0.72, 0.85, 0); sandteufel(c, s, t); staub(c, s, o, FT - 6, 0.6, 0.95, 1); steppenlaeufer(c, s, weg);
      const L = s.x1 - s.x0; c.fillStyle = "rgba(255,240,200,.9)"; c.beginPath(); for (let i = 0; i < (s.hi ? 44 : 20); i++) { const [a, d] = streu(i + 1), x = s.x0 + wetterLauf(a - weg * (700 + (i % 4) * 160) / L) * L, y = s.y0 + 80 + d * (FT - s.y0 - 60) + Math.sin(t * 2 + i) * 8, q = 1.4 + (i % 3) * 0.8; c.moveTo(x + q * 3, y); c.ellipse(x, y, q * 3, q, 0, 0, TAU); } c.fill();
    },
  },
  nachtzug: {
    ohne: ["wolken"],
    himmel(b, R) {
      wetterVerlauf(b, R, FT, [[0, "#1b2478"], [0.45, "#3a4cb8"], [0.75, "#7a70d4"], [1, "#d898cc"]]); wetterSterne(b, R, 150, 190, 12); wetterMilchstrasse(b, R, 33);
      const x = wetterOrt(-405), y = wetterImBild(R, -50, 52); glow(b, x, y, 260, "220,225,255", 0.7); shape(b, z => { z.arc(x, y, 52, 0.5, 4.9); z.arc(x + 25, y - 14, 44, 4.55, 0.95, true); z.closePath(); }, "#fff2c8", "#fffbe6", 3);
      // Schmale Nachtwolken, der Rand zum Mond hin leuchtet
      for (const [u, v, q] of [[-700, -96, 1.15], [-250, 6, 0.7], [470, -70, 1.25], [790, 30, 0.8]]) { const X = wetterOrt(u), Y = wetterImBild(R, v, 66 * q), d = Math.sign(x - X); wetterWolke(b, X + d * 5, Y - 5, q, "#c3cdfa", "#8f9be6"); wetterWolke(b, X, Y, q, "#5663bc", "#3b469c"); }
    },
    ton: [["color", [[FT, "rgba(50,80,170,0)"], [FT + 8, "rgba(44,74,170,.5)"]]]],
    karte: { ton: ["#8f98e0", "#7c84c8", "#7d92c0"], feld: ["200,225,255", 0.62], lampen: R => [[-405, wetterImBild(R, -50, 52), 190, "255,255,240", 0.6], [-30, 262, 420, "255,205,140", 0.35, 0.35], [-190, 264, 190, "255,235,190", 0.7, 0.2], [10, 264, 190, "255,235,190", 0.7, 0.2]] },
    boden: (b, R) => wetterGlanz(b, R, [[430, 140, "200,215,255", 0.24], [-300, 160, "255,205,130", 0.16]]),
    // In den vier Wagen brennt Licht; Kakteen und Masten ziehen davor vorbei
    zwischen: { wagen(c, s) { const m = wetterMitte(), rgb = fenster(s); c.save(); c.beginPath(); for (let k = 0; k < 4; k++) for (const d of [14, 50]) c.rect(m - 271 + k * 98 + d, 253, 23, 22); c.fillStyle = `rgb(${rgb})`; c.fill(); c.strokeStyle = "#2a1f35"; c.lineWidth = 3; c.stroke(); c.restore(); wetterHell(c, () => { for (let k = 0; k < 5; k++) wetterSchein(c, m - 228 + k * 98, 264, 74, rgb, 0.36, 0.7); }); } },
    mal(c, s, t) {
      const { weg } = s.bild.fahrt(s), m = wetterMitte(), g = wetterJubel(s), rgb = fenster(s);
      laternen(c, s, weg);
      // Scheinwerfer des Zugs in der Kurve, Funken aus dem Schlot
      wetterHell(c, () => wetterSchein(c, m + 300, 272, 120, "255,240,190", 0.8, 0.5));
      c.fillStyle = `rgb(${rgb})`; c.beginPath(); for (let i = 0; i < 12 + g * 12; i++) { const u = wetterLauf(t * 0.5 + i / 12), q = 3 * (1 - u); c.moveTo(m + 234 + q, 206); c.arc(m + 234 + Math.sin(i * 2.7) * 60 * u, 206 - u * (90 + g * 70), q, 0, TAU); } c.fill();
      if (!s.calm) { const u = t % 11; if (u < 1.3) wetterSchnuppe(c, wetterOrt(-240 + Math.floor(t / 11) % 3 * 260), s.y0 + 110, u / 1.3, 0.9); }
      wetterHell(c, () => { for (let i = 0; i < 12; i++) wetterSchein(c, wetterQuer(s, wetterLauf(i * 0.618 - weg * 0.05)), 276 + Math.sin(t * 0.8 + i * 2) * 22, 10, "214,255,130", 0.4 + 0.5 * Math.sin(t * 1.3 + i * 1.7)); });
    },
  },
  bluete: {
    ohne: ["wolken"],
    himmel(b, R) { wetterVerlauf(b, R, FT, [[0, "#4f9be4"], [0.45, "#9ad4f0"], [0.8, "#e6f3e0"], [1, "#fff0c8"]]); const x = sonneX(); glow(b, x, 40, 420, "255,250,210", 0.85); b.fillStyle = "#fffbe0"; b.beginPath(); b.arc(x, 40, 52, 0, TAU); b.fill(); b.save(); b.beginPath(); b.rect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0); b.clip(); wetterRegenbogen(b, wetterOrt(-440), wetterImBild(R, 330, 430), 430, 13, 0.5); b.restore(); for (const [u, v, q] of [[-640, -110, 1.2], [-130, -20, 0.8], [470, -92, 1.3], [800, -10, 0.8]]) wetterWolke(b, wetterOrt(u), wetterImBild(R, v, 66 * q), q, "#ffffff", "#d3ecf4"); },
    ton: [["soft-light", [[230, "rgba(120,190,90,0)"], [FT, "rgba(120,200,110,.4)"], [FT + 8, "rgba(255,240,200,.35)"]]]],
    boden: (b, R) => wetterGlanz(b, R, [[430, 180, "255,250,210", 0.28], [-360, 150, "190,235,255", 0.2]]),
    mal(c, s, t) {
      const { weg, w } = s.bild.fahrt(s);
      // Blütenteppich am Gleis zieht mit der nahen Landschaft
      tile(c, layer("wetter-beet", 0, 270, 1300, FT, b => { const r = rng(14); for (let i = 0; i < 90; i++) { const x = (i * 1300 / 90 + r(0, 8)) % 1288 + 6, y = r(288, 318), q = 0.5 + (y - 280) / 60; b.strokeStyle = "#3f8f58"; b.lineWidth = 3; b.beginPath(); b.moveTo(x, y); b.lineTo(x + r(-3, 3), y + 13); b.stroke(); b.save(); b.translate(x, y); b.scale(q, q); blume(BLUMEN[Math.floor(r(0, 4))])(b); b.restore(); } }), weg * 560, s.x0, s.x1);
      for (let i = 0; i < 5; i++) schmetterling(c, s, t, i);
      // Blütenblätter im Fahrtwind; beim Tor ein ganzer Schwall
      const g = wetterJubel(s), n = Math.round((s.hi ? 26 : 12) * (1 + g)), L = s.x1 - s.x0 + 80; for (let i = 0; i < n; i++) { const [a, d] = streu(i + 1), x = s.x0 - 40 + wetterLauf(a - weg * (300 + (i % 4) * 90) / L + Math.sin(t * 0.6 + i) * 0.01) * L, y = s.y0 + 60 + wetterLauf(d + t * 0.03) * (FT - s.y0 - 50) + Math.sin(t * 1.4 + i) * 12; c.save(); c.translate(x, y); c.rotate(i + t * (0.6 + Math.abs(w))); blit(c, layer("wetter-blatt" + (i % 4), -10, -8, 10, 8, b => shape(b, ell(0, 0, 7, 4.5), BLUMEN[i % 4][0], "#5a2a4a", 2))); c.restore(); }
      if (s.goalT < JUBEL) wetterHell(c, () => wetterSchein(c, wetterOrt(s.goalI ? 560 : -560), 250 - wetterHopser(s, 0, 10), 420, TEAM_RGB[s.goalI], 0.3 * g, 0.6));
    },
  },
};
