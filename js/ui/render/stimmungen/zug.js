// Stimmungen auf dem Güterzug. sandsturm: Abends rollt der Sandsturm an. nachtzug: Nachtfahrt unter Sternen, in den Wagen brennt Licht.
// bluete: Es hat geregnet, und die Wüste blüht. Was weht, folgt dem Wind des Spiels (fahrt), sonst zeigte es in die falsche Richtung.
import { W } from "../../../content/config.js";
import { TAU } from "../paint.js";
import { fahrt } from "../arena-welten.js";
import { blit, ell, glow, layer, lin, rng, shape, streu, tile } from "../layers.js";
import { FT, JUBEL, TEAM_RGB, glanz, hell, hopser, jubel, lauf, milchstrasse, mitte, ort, quer, regenbogen, schein, schnuppe, sterne, verlauf, wolke } from "./teile.js";

const sonneX = () => W * 0.74;                           // dort steht die Sonne dieser Kulisse

// ---------- Sandsturm ----------
/** Sandschleier: zieht mit dem Fahrtwind */
function schleier(c, s, off, y, h, deck, k) {
  c.globalAlpha = deck; tile(c, layer("stimm-schleier" + k, 0, y - h, 1500, y + h, b => {
    const r = rng(61 + k); for (let i = 0; i < 24; i++) for (const o of [-1500, 0, 1500]) { const q = rng(100 + i * 7 + k); glow(b, q(0, 1500) + o, y + q(-0.5, 0.5) * h, q(120, 240), "255,206,134", 0.34, 0.26); }
    for (let i = 0; i < 26; i++) { const x = r(60, 1300), w = r(60, 170); b.strokeStyle = `rgba(255,236,190,${r(0.16, 0.42)})`; b.lineWidth = r(1.5, 4); const Y = y + r(-0.6, 0.6) * h; b.beginPath(); b.moveTo(x, Y); b.quadraticCurveTo(x + w / 2, Y - 8, x + w, Y); b.stroke(); }
  }, 0.6), off, s.x0, s.x1); c.globalAlpha = 1;
}
function steppenlaeufer(c, s, weg) {
  for (const [i, q, v] of [[0, 1, 700], [1, 0.72, 620]]) {
    const L = s.x1 - s.x0 + 200, x = s.x0 - 100 + lauf((-weg * v + i * 900) / L) * L, h = s.calm ? 0 : Math.abs(Math.sin(weg * 5 + i * 2)) * 26, y = FT - 6 - 24 * q - h;
    c.fillStyle = "rgba(70,30,20,.3)"; c.beginPath(); c.ellipse(x, FT - 2, 24 * q, 4, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.rotate(-weg * v / (25 * q)); c.scale(q, q);
    blit(c, layer("stimm-laeufer", -30, -30, 30, 30, b => { const r = rng(5); shape(b, ell(0, 0, 24), "#b98044", "#5a3320", 3.5); b.lineWidth = 2.6; for (let k = 0; k < 13; k++) { b.strokeStyle = k % 2 ? "#5a3320" : "#e8b878"; b.beginPath(); b.ellipse(r(-6, 6), r(-6, 6), r(8, 19), r(5, 15), r(0, 3), r(0, 2), r(3, 6)); b.stroke(); } })); c.restore();
  }
}
/** Sandteufel: kleine Windhose zwischen den Windsäcken; dreht beim Tor auf und nimmt die Farbe des Schützen an */
function sandteufel(c, s, t) {
  const g = jubel(s), h = 190 + g * 60, x = ort(-330 + Math.sin(t * 0.23) * 50), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,222,160", kreis = k => { const u = k / 13; return [x + Math.sin(t * 2.2 - u * 4) * 12 * u, FT - 6 - u * h, 9 + u * u * 66 + g * u * 18]; };
  for (let k = 0; k < 14; k += 1) { const [X, y, w] = kreis(k); c.fillStyle = `rgba(${rgb},${0.34 - k * 0.012})`; c.beginPath(); c.ellipse(X, y, w, w * 0.2 + 7, 0, 0, TAU); c.fill(); }
  for (let k = 0; k < 14; k += 1) { const [X, y, w] = kreis(k), a = -(s.calm ? 1 : t * 5) + k * 1.3; c.strokeStyle = `rgba(255,246,218,${0.8 - k * 0.04})`; c.lineWidth = 4; c.beginPath(); c.ellipse(X, y, w, w * 0.2, 0, a, a + 2.1); c.stroke(); }
}
// ---------- Nachtzug ----------
function laternen(c, s, weg) {
  // Bahnlaternen am Gleis ziehen vorbei
  const p = 640, off = weg * 560; for (let x = s.x0 - ((((s.x0 + off) % p) + p) % p); x < s.x1 + p; x += p) {
    blit(c, layer("stimm-bahnlaterne", -26, 180, 26, FT, b => { b.strokeStyle = "#141a3c"; b.lineWidth = 9; b.beginPath(); b.moveTo(0, FT - 4); b.lineTo(0, 214); b.stroke(); b.strokeStyle = "#5d6aa8"; b.lineWidth = 4; b.stroke(); shape(b, z => { z.moveTo(-11, 214); z.lineTo(-8, 194); z.lineTo(8, 194); z.lineTo(11, 214); z.closePath(); }, "#ffe08a", "#141a3c", 3.5); shape(b, z => { z.moveTo(-14, 194); z.lineTo(0, 183); z.lineTo(14, 194); z.closePath(); }, "#39407a", "#141a3c", 3.5); }), x);
    hell(c, () => { schein(c, x, 204, 96, "255,214,120", 0.85); schein(c, x, FT - 6, 120, "255,200,110", 0.4, 0.2); });
  }

}
// ---------- Blüte ----------
const BLUMEN = [["#ff6fa5", "#ffe27a"], ["#ffd23f", "#e0782a"], ["#fff3f6", "#ffd23f"], ["#b77bff", "#ffe27a"]];
const blume = ([f, m]) => b => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; shape(b, ell(Math.cos(a) * 7, Math.sin(a) * 7, 6), f, "#5a2a4a", 2.4); } shape(b, ell(0, 0, 4.6), m, "#5a2a4a", 2); };
function schmetterling(c, s, t, i) {
  const x = ort(-560 + i * 310) + Math.sin(t * 0.5 + i * 2) * 70, y = 226 - (i % 2) * 40 + Math.sin(t * 1.1 + i) * 22 - jubel(s) * 50, f = s.calm ? 0.8 : 0.35 + 0.65 * Math.abs(Math.sin(t * 6 + i));
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.7 + i) * 0.3); for (const d of [-1, 1]) { c.save(); c.scale(d * f, 1); shape(c, ell(10, -7, 10, 9, -0.4), BLUMEN[(i + 3) % 4][0], "#4a2348", 3); shape(c, ell(8, 6, 7, 7), BLUMEN[i % 4][0], "#4a2348", 3); c.restore(); } shape(c, ell(0, 0, 2.6, 9), "#4a2348", null); c.restore();
}

export const zug = {
  sandsturm: {
    himmel(b, R) {
      verlauf(b, R, FT, [[0, "#c8703c"], [0.4, "#ec9a4e"], [0.75, "#ffc878"], [1, "#ffdc9c"]]); const x = sonneX(); glow(b, x, 70, 380, "255,236,180", 0.8); b.fillStyle = "#fff3cf"; b.beginPath(); b.arc(x, 70, 56, 0, TAU); b.fill();
      // Die Sandwand rollt hinter den Tafelbergen heran
      const r = rng(6); for (const [y, f, q0] of [[60, "#e0934c", 90], [130, "#d28342", 74], [196, "#c47336", 60]]) for (let X = R.x0; X < R.x1; X += q0 * 0.8) { const q = q0 * r(0.7, 1.35), Y = y + Math.abs(X - x) * -0.05 + r(-16, 16); b.fillStyle = f; b.beginPath(); b.arc(X, Y, q, 0, TAU); b.rect(X - q, Y, q * 2, FT - Y); b.fill(); b.fillStyle = "rgba(255,226,160,.16)"; b.beginPath(); b.arc(X + q * 0.2, Y - q * 0.14, q * 0.72, 0, TAU); b.fill(); }
    },
    ton: [["color", [[FT, "rgba(196,116,62,0)"], [FT + 8, "rgba(196,116,62,.62)"]]], ["soft-light", [[FT, "rgba(255,190,110,0)"], [FT + 8, "rgba(255,190,110,.6)"]]]],
    karte: { ton: ["#ffdcb0", "#ffd2a0", "#e6c4a4"], feld: ["255,240,214", 0.5] },
    mal(c, s, t) {
      const { weg } = fahrt(s), o = weg * 620 + t * 8;
      schleier(c, s, o * 0.35, s.y0 + 120, 110, 1, 2); schleier(c, s, o * 0.5, 110, 100, 0.8, 0); sandteufel(c, s, t); steppenlaeufer(c, s, weg); schleier(c, s, o, 262, 70, 0.95, 1);
      const L = s.x1 - s.x0; c.fillStyle = "rgba(255,240,200,.9)"; c.beginPath(); for (let i = 0; i < (s.hi ? 44 : 20); i++) { const [a, d] = streu(i + 1), x = s.x0 + lauf(a - weg * (700 + (i % 4) * 160) / L) * L, y = s.y0 + 80 + d * (FT - s.y0 - 60) + Math.sin(t * 2 + i) * 8, q = 1.4 + (i % 3) * 0.8; c.moveTo(x + q * 3, y); c.ellipse(x, y, q * 3, q, 0, 0, TAU); } c.fill();
    },
  },
  nachtzug: {
    himmel(b, R) {
      verlauf(b, R, FT, [[0, "#1b2478"], [0.45, "#3a4cb8"], [0.75, "#7a70d4"], [1, "#d898cc"]]); sterne(b, R, 150, 190, 12); milchstrasse(b, R, 33);
      const x = ort(-330), y = -50; glow(b, x, y, 260, "220,225,255", 0.7); shape(b, z => { z.arc(x, y, 52, 0.5, 4.9); z.arc(x + 25, y - 14, 44, 4.55, 0.95, true); z.closePath(); }, "#fff2c8", "#fffbe6", 3);
    },
    ton: [["color", [[FT, "rgba(50,80,170,0)"], [FT + 8, "rgba(44,74,170,.5)"]]]],
    karte: { ton: ["#8f98e0", "#7c84c8", "#7d92c0"], feld: ["200,225,255", 0.62], lampen: [[-330, -50, 190, "255,255,240", 0.6], [-60, 262, 420, "255,205,140", 0.35, 0.35]] },
    boden: (b, R) => glanz(b, R, [[430, 140, "200,215,255", 0.24], [-300, 160, "255,205,130", 0.16]]),
    mal(c, s, t) {
      const { weg } = fahrt(s), m = mitte(), g = jubel(s), rgb = g > 0.2 ? TEAM_RGB[s.goalI] : "255,206,110";
      laternen(c, s, weg);
      // Licht in den vier Wagen und im Führerstand des Zugs in der Kurve, Funken aus dem Schlot
      for (let k = 0; k < 4; k++) { const x = m - 271 + k * 98; c.fillStyle = `rgb(${rgb})`; c.fillRect(x + 14, 254, 22, 20); c.fillRect(x + 50, 254, 22, 20); } hell(c, () => { for (let k = 0; k < 5; k++) schein(c, m - 228 + k * 98, 262, 74, rgb, 0.6 + 0.3 * g, 0.7); schein(c, m + 300, 272, 120, "255,240,190", 0.8, 0.5); });
      c.fillStyle = `rgb(${rgb})`; c.beginPath(); for (let i = 0; i < 12 + g * 12; i++) { const u = lauf(t * 0.5 + i / 12), q = 3 * (1 - u); c.moveTo(m + 234 + q, 206); c.arc(m + 234 + Math.sin(i * 2.7) * 60 * u, 206 - u * (90 + g * 70), q, 0, TAU); } c.fill();
      if (!s.calm) { const u = t % 11; if (u < 1.3) schnuppe(c, ort(-240 + Math.floor(t / 11) % 3 * 260), s.y0 + 110, u / 1.3, 0.9); }
      hell(c, () => { for (let i = 0; i < 12; i++) schein(c, quer(s, lauf(i * 0.618 - weg * 0.05)), 276 + Math.sin(t * 0.8 + i * 2) * 22, 10, "214,255,130", 0.4 + 0.5 * Math.sin(t * 1.3 + i * 1.7)); });
    },
  },
  bluete: {
    himmel(b, R) { verlauf(b, R, FT, [[0, "#4f9be4"], [0.45, "#9ad4f0"], [0.8, "#e6f3e0"], [1, "#fff0c8"]]); const x = sonneX(); glow(b, x, 40, 420, "255,250,210", 0.85); b.fillStyle = "#fffbe0"; b.beginPath(); b.arc(x, 40, 52, 0, TAU); b.fill(); b.save(); b.beginPath(); b.rect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0); b.clip(); regenbogen(b, ort(-420), 330, 430, 13, 0.5); b.transform(1, 0, -0.2, 1, 0, 0); b.fillStyle = lin(b, -140, 250, [[0, "rgba(110,130,190,.5)"], [1, "rgba(150,160,200,0)"]]); b.fillRect(ort(-760), -140, 190, 390); b.restore(); wolke(b, ort(-790), -130, 2, "#a9b8dc", "#7f92c4"); },
    ton: [["soft-light", [[230, "rgba(120,190,90,0)"], [FT, "rgba(120,200,110,.4)"], [FT + 8, "rgba(255,240,200,.35)"]]]],
    boden: (b, R) => glanz(b, R, [[430, 180, "255,250,210", 0.28], [-360, 150, "190,235,255", 0.2]]),
    mal(c, s, t) {
      const { weg, w } = fahrt(s);
      // Blütenteppich am Gleis zieht mit der nahen Landschaft
      tile(c, layer("stimm-beet", 0, 270, 1300, FT, b => { const r = rng(14); for (let i = 0; i < 90; i++) { const x = (i * 1300 / 90 + r(0, 8)) % 1288 + 6, y = r(288, 318), q = 0.5 + (y - 280) / 60; b.strokeStyle = "#3f8f58"; b.lineWidth = 3; b.beginPath(); b.moveTo(x, y); b.lineTo(x + r(-3, 3), y + 13); b.stroke(); b.save(); b.translate(x, y); b.scale(q, q); blume(BLUMEN[Math.floor(r(0, 4))])(b); b.restore(); } }), weg * 560, s.x0, s.x1);
      for (let i = 0; i < 5; i++) schmetterling(c, s, t, i);
      // Blütenblätter im Fahrtwind; beim Tor ein ganzer Schwall
      const g = jubel(s), n = Math.round((s.hi ? 26 : 12) * (1 + g)), L = s.x1 - s.x0 + 80; for (let i = 0; i < n; i++) { const [a, d] = streu(i + 1), x = s.x0 - 40 + lauf(a - weg * (300 + (i % 4) * 90) / L + Math.sin(t * 0.6 + i) * 0.01) * L, y = s.y0 + 60 + lauf(d + t * 0.03) * (FT - s.y0 - 50) + Math.sin(t * 1.4 + i) * 12; c.save(); c.translate(x, y); c.rotate(i + t * (0.6 + Math.abs(w))); blit(c, layer("stimm-blatt" + (i % 4), -10, -8, 10, 8, b => shape(b, ell(0, 0, 7, 4.5), BLUMEN[i % 4][0], "#5a2a4a", 2))); c.restore(); }
      if (s.goalT < JUBEL) hell(c, () => schein(c, ort(s.goalI ? 560 : -560), 250 - hopser(s, 0, 10), 420, TEAM_RGB[s.goalI], 0.3 * g, 0.6));
    },
  },
};
