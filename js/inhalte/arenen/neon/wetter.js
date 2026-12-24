// Stimmungen in Neon City. gewitter: Sommerregen, die Wolken leuchten von innen. morgen: Die Stadt wacht auf.
import { blit, box, ell, feldX, FT, glow, INK, inside, layer, lin, linX, shape, TAU, TEAM_RGB, wetterAugen, wetterDunst, wetterGlanz, wetterHell, wetterHopser, wetterImBild, wetterJubel, wetterLauf, wetterOrt, wetterPfuetze, wetterQuer, wetterRegen, wetterRinge, wetterSchatten, wetterSchein, wetterSchirm, wetterSpiegelung, wetterVerlauf, wetterleuchten, wetterWolkenbank } from "../../zeichnen.js";

/** Putzroboter auf dünnen Beinen, bei Regen mit Schirm, am Morgen mit Besen; schaut dem Ball nach und leuchtet beim Tor in Teamfarbe */
function roboter(c, s, t, ab, regnet) {
  const x = wetterOrt(ab + Math.sin(t * 0.2) * 60), y = FT + 30 - wetterHopser(s, 0, 22), g = wetterJubel(s) > 0.2, rgb = g ? TEAM_RGB[s.goalI] : "120,255,220", schritt = s.calm ? 0 : Math.sin(t * 5) * 5;
  wetterHell(c, () => { wetterSchein(c, x + 8, y - 70, 150, "150,90,255", 0.7, 0.9); wetterSchein(c, x, FT + 34, 90, rgb, 0.6, 0.24); }); wetterSchatten(c, x, FT + 34, 44, 0.5);
  for (const d of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.moveTo(x + d * 14, y - 32); c.lineTo(x + d * (16 + schritt), y - 4); c.stroke(); c.strokeStyle = "#b9b4f4"; c.lineWidth = 4.5; c.stroke(); shape(c, box(x + d * (16 + schritt) - 11, y - 9, 24, 11, 5), "#ff5fd2", INK, 4); }
  if (regnet) wetterSchirm(c, x + 44, y - 122, 1.22, "#ff5fd2", 0.1, true); else besen(c, s, t, x + 46, y);
  blit(c, layer("wetter-roboter", -50, -116, 60, -20, b => { b.lineWidth = 11; b.strokeStyle = INK; b.beginPath(); b.moveTo(28, -50); b.lineTo(44, -78); b.moveTo(-28, -50); b.lineTo(-41, -38); b.stroke(); b.lineWidth = 5; b.strokeStyle = "#cfd6ff"; b.stroke(); shape(b, box(-30, -64, 60, 38, 11), linX(b, -30, 30, [[0, "#eef0ff"], [1, "#8d86d8"]]), INK, 4.5); b.strokeStyle = INK; b.lineWidth = 4; b.beginPath(); b.moveTo(-14, -104); b.lineTo(-18, -114); b.stroke(); shape(b, box(-28, -106, 56, 40, 13), "#f6f3ff", INK, 4.5); shape(b, box(-21, -98, 42, 24, 8), "#2b2350", INK, 3.5); }), x, y);
  c.fillStyle = `rgb(${rgb})`; c.beginPath(); c.arc(x, y - 45, 6.5, 0, TAU); c.arc(x - 18, y - 116, 4.5, 0, TAU); c.fill(); wetterAugen(c, x, y - 86, 10, 6.6, s.ball, "#2b2350");
}
/** Besen in der Hand bei (x, y - 78); er fegt Konfetti der letzten Nacht vor sich her */
function besen(c, s, t, x, y) {
  const w = s.calm ? 0.1 : Math.sin(t * 2.4) * 0.16; c.save(); c.translate(x, y - 78); c.rotate(w - 0.14);
  blit(c, layer("wetter-besen", -26, -46, 26, 106, b => { b.lineCap = "round"; b.strokeStyle = INK; b.lineWidth = 10; b.beginPath(); b.moveTo(0, -38); b.lineTo(0, 66); b.stroke(); b.strokeStyle = "#ffb86a"; b.lineWidth = 4.5; b.stroke(); shape(b, z => { z.moveTo(-9, 62); z.lineTo(9, 62); z.lineTo(21, 98); z.lineTo(-21, 98); z.closePath(); }, "#ffe08a", INK, 4.5); b.lineWidth = 2.5; b.strokeStyle = "rgba(43,35,80,.6)"; b.beginPath(); for (const u of [-9, 0, 9]) { b.moveTo(u * 0.6, 72); b.lineTo(u, 94); } b.stroke(); shape(b, box(-11, 58, 22, 9, 3), "#ff5fd2", INK, 4); })); c.restore();
  ["#22d3ee", "#ffd23f", "#ff5fd2", "#fff3dc", "#7fe0a0"].forEach((f, k) => { const h = s.calm ? 0 : Math.max(0, Math.sin(t * 2.4 + 0.6 - k * 0.2)) * (12 + k * 3); c.save(); c.translate(x + 26 + k * 15, y + 26 - h); c.rotate(k * 1.3 + (s.calm ? 0 : t)); shape(c, box(-5, -3.5, 10, 7, 1), f, INK, 2.5); c.restore(); });
}
/** Zeppelin mit Leuchtband, zieht langsam über die Dächer */
function zeppelin(c, s, t) {
  const x = s.x0 - 220 + wetterLauf(t * 0.012 + 0.66) * (s.x1 - s.x0 + 440), y = wetterImBild(s, -84, 52, true) + Math.sin(t * 0.6) * 6, g = wetterJubel(s);
  blit(c, layer("wetter-zeppelin", -120, -50, 120, 60, b => {
    for (const d of [-1, 1]) shape(b, z => { z.moveTo(-80, d * 6); z.lineTo(-114, d * 34); z.lineTo(-104, d * 2); z.closePath(); }, "#d9548f", "#5a2a5e", 4);
    shape(b, box(-26, 26, 56, 18, 8), "#7a3f86", "#5a2a5e", 4); shape(b, ell(0, 0, 104, 33), lin(b, -33, 33, [[0, "#fff1d6"], [0.5, "#ffc2a4"], [1, "#d9738f"]]), "#5a2a5e", 4.5); b.strokeStyle = "rgba(90,42,94,.35)"; b.lineWidth = 3; b.beginPath(); b.ellipse(0, 0, 104, 14, 0, 0, TAU); b.stroke();
    b.fillStyle = "#ffe9a0"; for (const u of [-16, 0, 16]) b.fillRect(u - 4, 31, 9, 6);
  }), x, y);
  if (g > 0) wetterHell(c, () => wetterSchein(c, x, y, 150, TEAM_RGB[s.goalI], 0.9 * g, 0.5));
}

/** Riesige Morgensonne hinter der Stadt, von Dunststreifen durchzogen; tief zwischen den Häusern liegt noch Schatten */
const sonneOrt = R => [wetterOrt(-210), wetterImBild(R, 96, 104, true)];
function morgenhimmel(b, R) {
  wetterVerlauf(b, R, FT, [[0, "#47308f"], [0.3, "#9a4aa6"], [0.55, "#f0708c"], [0.75, "#ffa86a"], [1, "#ffdc8c"]]);
  const [x, y] = sonneOrt(R), q = 104; glow(b, x, y, 480, "255,214,130", 0.85); shape(b, ell(x, y, q), lin(b, y - q, y + q, [[0, "#fff6c4"], [0.55, "#ffd47a"], [1, "#ff8f78"]]), null);
  inside(b, ell(x, y, q), () => { b.fillStyle = "rgba(240,112,140,.55)"; for (const [v, h] of [[-34, 4], [-8, 7], [20, 10], [50, 13]]) b.fillRect(x - q, y + v, q * 2, h); });
  for (const [u, v, w, h, rgb] of [[-700, -96, 190, 9, "255,196,176"], [-560, -60, 230, 7, "255,226,170"], [-300, -10, 180, 8, "255,206,160"], [420, -110, 260, 10, "255,176,190"], [560, -84, 170, 7, "255,206,180"], [700, -30, 240, 9, "255,196,160"]]) { b.fillStyle = `rgba(${rgb},.7)`; b.beginPath(); b.ellipse(wetterOrt(u), wetterImBild(R, v, 20), w, h, 0, 0, TAU); b.fill(); }
  b.fillStyle = lin(b, 30, 150, [[0, "rgba(98,40,104,0)"], [1, "#62286a"]]); b.fillRect(R.x0, 30, R.x1 - R.x0, FT - 30);
}

export default {
  gewitter: {
    // Die Wolken stehen hinter den Türmen und statt der Abendsonne
    himmel(b, R) {
      wetterVerlauf(b, R, FT, [[0, "#1a0d44"], [0.5, "#3a1a78"], [0.8, "#8a2f9a"], [1, "#d8588f"]]); const y = Math.max(-40, R.y0 + 220); wetterWolkenbank(b, R, y, ["#3b2070", "#4b2c88", "#5d3c9e"], 17, "214,110,255");
      wetterHell(b, () => { for (const [x, rgb] of [[-640, "34,211,238"], [-150, "255,79,216"], [330, "34,211,238"], [700, "255,79,216"]]) glow(b, wetterOrt(x), y - 60, 260, rgb, 0.22, 0.4); });
    },
    boden(b, R) {
      [[-690, 60, "34,211,238"], [-420, 74, "255,79,216"], [-150, 46, "150,120,255"], [240, 70, "34,211,238"], [500, 70, "255,79,216"], [740, 50, "255,190,110"]].forEach(([x, w, rgb], i) => wetterSpiegelung(b, wetterOrt(x), FT + 6, R.y1 - 40, w, rgb, 0.42, 21 + i));
      for (const [x, y, w] of [[-330, 404, 120], [430, 440, 150]]) wetterPfuetze(b, wetterOrt(x), y, w, ["#4a2a86", "#23124e"], [[-0.3, "255,79,216"], [0.35, "34,211,238"]], 5);
    },
    mal(c, s, t) {
      const y = Math.max(-40, s.y0 + 220), blitz = wetterleuchten(t, s.calm), g = wetterJubel(s);
      wetterHell(c, () => { for (const [x, q] of [[-520, 1], [120, 0.7], [610, 0.9]]) wetterSchein(c, wetterOrt(x), y - 60, 340, "200,170,255", 0.55 * blitz * q, 0.42); if (g > 0) for (const x of [-600, 0, 600]) wetterSchein(c, wetterOrt(x), y - 40, 380, TEAM_RGB[s.goalI], 0.6 * g, 0.4); });
      wetterRegen(c, s, t, { n: 110, rgb: "160,228,255", a: 0.55 }); wetterRegen(c, s, t + 7.3, { n: 40, rgb: "255,170,235", a: 0.7, q: 1.35 }); wetterRinge(c, s, t, 20, "190,220,255", 0.6); roboter(c, s, t, -500, true);
    },
  },
  morgen: {
    himmel: morgenhimmel,
    // Die Häuser stehen als pflaumenblaue Silhouette davor, unten im Dunst etwas wärmer
    ton: [["screen", [[-60, "rgba(60,30,110,0)"], [110, "rgba(66,34,112,.7)"], [FT - 1, "rgba(150,70,110,.8)"], [FT, "#33265c"]]], ["color", [[FT - 1, "rgba(150,90,160,0)"], [FT, "rgba(132,84,168,.35)"]]]],
    boden: (b, R) => { wetterSpiegelung(b, wetterOrt(-210), FT + 8, R.y1 - 60, 130, "255,196,130", 0.34, 9); wetterGlanz(b, R, [[-210, 210, "255,170,120", 0.24]]); },
    mal(c, s, t) {
      const [x, y] = sonneOrt(s), g = wetterJubel(s);
      if (g > 0) wetterHell(c, () => wetterSchein(c, x, y, 420, TEAM_RGB[s.goalI], 0.4 * g));
      zeppelin(c, s, t); wetterDunst(c, s, t, 292, 96, "255,190,170", 0.75, 10); roboter(c, s, t, 470, false);
      c.strokeStyle = "#3f1f5c"; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 6; i++) { const X = wetterQuer(s, wetterLauf(t * 0.02 + i * 0.05 + 0.3)), Y = wetterImBild(s, -96, 10, true) + (i % 3) * 22 - i * 5, f = s.calm ? 0 : Math.sin(t * 6 + i) * 6; c.moveTo(X - feldX(13), Y - 5 - f); c.quadraticCurveTo(X - 4, Y - 4, X, Y); c.quadraticCurveTo(X + 4, Y - 4, X + feldX(13), Y - 5 - f); } c.stroke();
    },
  },
};
