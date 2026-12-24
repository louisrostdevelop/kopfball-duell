// Stimmungen am Dschungeltempel. leuchtnacht: Nachts leuchtet der Dschungel, und auf den Stufen brennen Feuerschalen.
// sonnenaufgang: An einem Morgen im Jahr geht die Sonne genau hinter dem Tempel auf. monsun: Froschwetter.
import { blit, ell, FT, glow, INK, layer, lin, poly, shape, TAU, TEAM_RGB, wetterAugen, wetterDunst, wetterGlanz, wetterHell, wetterHopser, wetterJubel, wetterLauf, wetterMitte, wetterOrt, wetterPfuetze, wetterRegen, wetterRinge, wetterSchatten, wetterSchein, wetterSpiegelung, wetterVerlauf, wetterWolkenbank } from "../../zeichnen.js";

// ---------- Leuchtnacht ----------
const PILZ = [["70,225,255", "#2fb9ee"], ["215,120,255", "#a45bf0"], ["120,255,190", "#35cf92"]];
function pilz(b, x, y, q, [rgb, hut], neig = 0) {
  b.save(); b.translate(x, y); b.rotate(neig); b.scale(q, q);
  wetterHell(b, () => { glow(b, 0, -50, 120, rgb, 0.6); glow(b, 0, 4, 100, rgb, 0.55, 0.2); });
  shape(b, z => { z.moveTo(-9, 0); z.quadraticCurveTo(-5, -24, -8, -46); z.lineTo(8, -46); z.quadraticCurveTo(5, -24, 11, 0); z.closePath(); }, lin(b, -46, 0, [[0, "#f4fffb"], [1, "#8fc9c9"]]), "#0b2438", 4);
  shape(b, z => { z.moveTo(-42, -40); z.quadraticCurveTo(-36, -88, 0, -90); z.quadraticCurveTo(36, -88, 42, -40); z.quadraticCurveTo(0, -54, -42, -40); z.closePath(); }, lin(b, -90, -40, [[0, hut], [1, "#eaffff"]]), "#0b2438", 4.5);
  b.fillStyle = "rgba(255,255,255,.8)"; for (const [u, w, r] of [[-16, -70, 6], [8, -76, 7], [24, -58, 5]]) { b.beginPath(); b.ellipse(u, w, r, r * 0.75, 0, 0, TAU); b.fill(); } b.restore();
}
/** Gruppen je Seite verschieden: [x ab Mitte, y, Größe, Farbe, Neigung] */
const PILZE = [[[-352, 344, 1.02, 1, -0.05], [-418, 350, 0.56, 0, -0.12], [-300, 346, 0.42, 1, 0.12], [-716, 352, 0.78, 2, 0.05], [-672, 354, 0.44, 2, 0.16]], [[392, 348, 0.62, 2, 0.1], [440, 350, 0.38, 0, 0.18], [688, 350, 1.12, 0, 0.04], [748, 356, 0.6, 1, 0.12], [628, 354, 0.46, 0, -0.14]]];
/** Schalen auf den Absätzen, vor der nächsten Stufe: [x ab Mitte, y, Größe] */
const SCHALEN = [[74, 92, 0.52], [160, 187, 0.72], [248, 282, 0.9]];
function feuerschale(c, s, t, x, y, q, k) {
  const an = wetterJubel(s), rgb = an > 0.2 ? TEAM_RGB[s.goalI] : "255,170,80", f = s.calm ? 0 : Math.sin(t * 2.6 + k) * 3, h = 1 + an * 0.5;
  wetterSchatten(c, x, y + 1, 26 * q, 0.5); wetterHell(c, () => { wetterSchein(c, x, y - 34 * q, 118 * q * h, rgb, 0.72); wetterSchein(c, x, y + 4, 92 * q, rgb, 0.7, 0.24); });
  c.save(); c.translate(x, y); c.scale(q, q);
  shape(c, z => { z.moveTo(-15, -24); z.quadraticCurveTo(-24, -44 * h, f, -72 * h); z.quadraticCurveTo(24, -44 * h, 15, -24); z.closePath(); }, an > 0.2 ? `rgb(${rgb})` : "#ff9a3a", INK, 4); shape(c, ell(f * 0.3, -32, 7, 14 * h), "#fff0a8", null);
  blit(c, layer("wetter-schale", -32, -32, 32, 6, b => { shape(b, poly([[-11, 0], [11, 0], [7, -13], [-7, -13]]), "#5f7a66", INK, 3.5); shape(b, poly([[-17, 1], [17, 1], [17, -5], [-17, -5]]), "#7d9a78", INK, 3.5); shape(b, z => { z.moveTo(-26, -28); z.lineTo(26, -28); z.quadraticCurveTo(20, -11, 0, -11); z.quadraticCurveTo(-20, -11, -26, -28); z.closePath(); }, "#b98a4a", INK, 4); }));
  c.restore();
}
// ---------- Sonnenaufgang ----------
function sonnenbahn(b, R) {
  const m = wetterMitte(); wetterHell(b, () => {
    for (let k = 0; k < 7; k++) { const q = (k + 1) / 7; b.fillStyle = lin(b, FT, R.y1, [[0, "rgba(255,210,120,.075)"], [0.6, "rgba(255,200,110,.036)"], [1, "rgba(255,190,100,.02)"]]); b.beginPath(); b.moveTo(m - 84 * q, FT); b.lineTo(m + 84 * q, FT); b.lineTo(m + 330 * q, R.y1); b.lineTo(m - 330 * q, R.y1); b.fill(); }
  });
  // Schatten der Pyramide: weich und hell, nur ein Hauch
  for (const d of [-1, 1]) glow(b, m + d * 330, FT + 10, 330, "120,70,120", 0.2, 0.42);
}
function voegel(c, s, t) {
  const u = wetterLauf(t * 0.03 + 0.3), x0 = s.x0 - 150 + u * (s.x1 - s.x0 + 300), y0 = 6 - u * 60, auf = s.calm ? 0 : wetterJubel(s); c.strokeStyle = "#6a2f5c"; c.lineWidth = 5; c.beginPath();
  for (let i = 0; i < 7; i++) { const k = i ? Math.ceil(i / 2) : 0, d = i % 2 ? 1 : -1, x = x0 - k * (36 + auf * 24), y = y0 + d * k * (17 + auf * 22), f = s.calm ? 0 : Math.sin(t * 6 + i) * 8; c.moveTo(x - 17, y - 8 - f); c.quadraticCurveTo(x - 6, y - 6, x, y); c.quadraticCurveTo(x + 6, y - 6, x + 17, y - 8 - f); }
  c.stroke();
}
// ---------- Monsun ----------
/** Frosch unter seinem Blatt; schaut dem Ball nach, quakt und hüpft beim Tor */
function frosch(c, s, t, x, y, q, col, ph) {
  const quak = s.goalT < 3 ? 1 : s.calm ? 0 : Math.max(0, Math.sin(t * 0.9 + ph * 2) - 0.75) * 4, hop = wetterHopser(s, ph, 34);
  wetterSchatten(c, x, y + 2, 46 * q); c.save(); c.translate(x, y - hop); c.scale(q, q); const L = "#0c3b32";
  blit(c, layer("wetter-blattschirm", -74, -150, 100, 0, b => { b.lineWidth = 11; b.strokeStyle = L; b.beginPath(); b.moveTo(30, -6); b.quadraticCurveTo(46, -60, 22, -110); b.stroke(); b.lineWidth = 5; b.strokeStyle = "#5fbf5f"; b.stroke(); shape(b, z => { z.moveTo(-68, -88); z.quadraticCurveTo(-42, -144, 14, -140); z.quadraticCurveTo(72, -136, 94, -92); z.quadraticCurveTo(54, -106, 14, -102); z.quadraticCurveTo(-30, -108, -68, -88); z.closePath(); }, lin(b, -144, -90, [[0, "#6fd66a"], [1, "#2f9a58"]]), L, 5); b.strokeStyle = "rgba(235,255,190,.75)"; b.lineWidth = 3.5; b.beginPath(); b.moveTo(-52, -99); b.quadraticCurveTo(10, -134, 82, -101); b.stroke(); }));
  shape(c, ell(-27, -3, 15, 7), col, L, 4); shape(c, ell(27, -3, 15, 7), col, L, 4); shape(c, ell(0, -20, 34, 22), col, L, 4);
  if (quak > 0) shape(c, ell(0, -10, 15 + quak * 4, 9 + quak * 3), "#f6ffc4", L, 3); for (const e of [-14, 14]) shape(c, ell(e, -41, 12), col, L, 4);
  c.restore(); wetterAugen(c, x, y - 42 * q - hop, 14 * q, 7.6 * q, s.ball, L); c.strokeStyle = L; c.lineWidth = 3.5 * q; c.beginPath(); c.arc(x, y - 32 * q - hop, 13 * q, 0.35, Math.PI - 0.35); c.stroke();
  c.fillStyle = "#e6fdff"; c.beginPath(); for (const [u, k] of [[-66, 0], [92, 0.5]]) { const f = wetterLauf(t * 0.7 + k + ph); c.moveTo(x + u * q + 3, y - 86 * q + f * f * 84 * q); c.ellipse(x + u * q, y - 86 * q + f * f * 84 * q, 3, 5, 0, 0, TAU); } c.fill();
}

export default {
  leuchtnacht: {
    ton: [["color", [[FT - 1, "rgba(30,90,130,0)"], [FT, "rgba(34,96,140,.45)"]]]],
    karte: { ton: ["#3a5c96", "#4f7da2", "#5f93a4"], feld: ["190,255,240", 0.6], lampen: [[0, 90, 420, "255,214,150", 0.75, 0.75], [0, 260, 460, "255,196,130", 0.4, 0.4], [-560, 170, 210, "120,200,255", 0.7, 1], [560, 170, 210, "120,200,255", 0.7, 1], [-380, FT + 20, 330, "190,150,255", 0.5, 0.4], [680, FT + 20, 330, "110,230,255", 0.5, 0.4], [-720, FT + 20, 240, "120,255,190", 0.4, 0.5]] },
    boden: (b, R) => wetterGlanz(b, R, [[-352, 90, "200,130,255", 0.28], [-700, 70, "110,255,190", 0.22], [688, 110, "90,220,255", 0.3], [0, 110, "255,190,110", 0.2]]),
    mal(c, s, t) {
      const atem = s.calm ? 0.8 : 0.72 + 0.28 * Math.sin(t * 1.1);
      wetterHell(c, () => {
        for (const d of [-1, 1]) { wetterSchein(c, wetterOrt(d * 560), 180, 120, "60,150,255", 0.6, 1.3); wetterSchein(c, wetterOrt(d * 560), 318, 130, "90,210,255", 0.55, 0.4); }
      });
      for (const i of [0, 1]) { const [x0, x1] = i ? [330, 860] : [-860, -240], l = layer("wetter-pilze" + i, wetterOrt(x0), 200, wetterOrt(x1), FT + 60, b => PILZE[i].forEach(([x, y, q, k, n]) => pilz(b, wetterOrt(x), y, q, PILZ[k], n))); blit(c, l); wetterHell(c, () => { c.globalAlpha = (atem - 0.44) * 0.7 + (i === s.goalI ? wetterJubel(s) * 0.4 : 0); blit(c, l); }); }
      SCHALEN.forEach(([x, y, q], k) => { for (const d of [-1, 1]) feuerschale(c, s, t, wetterMitte() + d * x, y, q, k + d); });
      // Glühwürmchen ziehen als eine Spur die Treppe hinauf, beim Tor schneller
      wetterHell(c, () => { for (let i = 0; i < 30; i++) { const u = wetterLauf(i / 30 + t * 0.022), x = wetterMitte() + Math.sin(u * 15 - t * 0.12) * (58 - u * 30) * (u < 0.12 ? 1 + (0.12 - u) * 16 : 1), y = FT + 6 - u * 300; wetterSchein(c, x, y, 8 + 5 * (1 - u), "226,255,120", 0.55 + 0.45 * Math.sin(t * 1.6 + i * 1.9)); } });
    },
  },
  sonnenaufgang: {
    himmel(b, R) {
      const m = wetterMitte(), y = Math.max(-4, R.tafel + 52); wetterVerlauf(b, R, FT, [[0, "#6f58b8"], [0.26, "#d878a8"], [0.48, "#ff9f78"], [0.7, "#ffd078"], [1, "#fff4c4"]]);
      b.save(); b.beginPath(); b.rect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0); b.clip(); b.fillStyle = "rgba(255,244,180,.2)"; for (let k = 0; k < 20; k++) { const a = 0.08 + k / 20 * TAU; b.beginPath(); b.moveTo(m, y); b.lineTo(m + Math.cos(a - 0.07) * 1500, y + Math.sin(a - 0.07) * 1500); b.lineTo(m + Math.cos(a + 0.07) * 1500, y + Math.sin(a + 0.07) * 1500); b.fill(); } b.restore();
      glow(b, m, y, 560, "255,238,160", 0.95); shape(b, ell(m, y, 176), "#ffe27e", "#fff7cc", 8); shape(b, ell(m, y, 142), "#fff5bc", null);
      b.fillStyle = "rgba(255,226,206,.75)"; for (const [x, w, q] of [[-640, -50, 1.3], [-400, -140, 0.8], [430, -110, 1], [660, -20, 1.4]]) { b.beginPath(); b.ellipse(wetterOrt(x), w, 170 * q, 11 * q, 0, 0, TAU); b.ellipse(wetterOrt(x) + 60, w - 16, 96 * q, 9 * q, 0, 0, TAU); b.fill(); }
    },
    ton: [["soft-light", [[40, "rgba(255,200,120,0)"], [150, "rgba(255,196,120,.5)"], [FT, "rgba(255,204,130,.6)"]]], ["soft-light", [[FT - 1, "rgba(255,150,70,0)"], [FT, "rgba(255,160,84,.6)"]]], ["screen", [[FT - 1, "rgba(60,34,20,0)"], [FT, "rgba(70,40,22,.9)"]]]],
    boden: sonnenbahn,
    mal(c, s, t) {
      const m = wetterMitte(), g = wetterJubel(s); wetterHell(c, () => {
        blit(c, layer("wetter-treppe", m - 260, -60, m + 260, FT, b => { b.fillStyle = lin(b, 42, FT, [[0, "rgba(255,220,130,.66)"], [1, "rgba(255,196,100,.3)"]]); b.beginPath(); b.moveTo(m - 32, 44); b.lineTo(m + 32, 44); b.lineTo(m + 60, FT); b.lineTo(m - 60, FT); b.fill(); glow(b, m, 16, 230, "255,220,130", 0.45, 0.32); }, 0.5));
        if (g > 0) wetterSchein(c, m, 0, 480, TEAM_RGB[s.goalI], 0.5 * g);
      });
      wetterDunst(c, s, t, 246, 120, "255,226,180", 0.7, 12); voegel(c, s, t);
    },
  },
  monsun: {
    karte: { ton: ["#7fa9b4", "#a6cbc6", "#a5c9c0"], feld: ["235,255,245", 0.4], lampen: [[0, 120, 420, "240,255,230", 0.45, 0.8]] },
    grund: (b, R) => wetterWolkenbank(b, R, Math.max(-96, R.oben + 84), ["#3b7480", "#4d8a92", "#659fa2"], 11, "190,240,226"),
    boden(b, R) {
      wetterGlanz(b, R, [[-560, 90, "190,240,245", 0.3], [560, 90, "190,240,245", 0.3], [0, 130, "235,255,205", 0.24]]); [[-560, 80, "215,250,250"], [0, 70, "235,255,215"], [560, 80, "215,250,250"]].forEach(([x, w, rgb], i) => wetterSpiegelung(b, wetterOrt(x), FT + 8, FT + 250, w, rgb, i === 1 ? 0.24 : 0.4, 60 + i));
      for (const [x, y, w] of [[-330, 430, 130], [350, 404, 100], [560, 500, 120]]) wetterPfuetze(b, wetterOrt(x), y, w, ["#79b9b4", "#3f7f86"], [[0.1, "235,255,240"]], y);
    },
    mal(c, s, t) {
      wetterDunst(c, s, t, 96, 120, "220,245,236", 0.55, 16); wetterDunst(c, s, t, 236, 120, "220,245,236", 0.7, -22);
      wetterRegen(c, s, t, { n: 120, rgb: "228,255,248", a: 0.6, wind: -0.07 }); wetterRinge(c, s, t, 22, "235,255,248", 0.6);
      frosch(c, s, t, wetterOrt(-396), FT + 22, 0.92, "#86dc5c", 0); frosch(c, s, t, wetterOrt(404), FT + 24, 0.74, "#ffc04a", 1.7);
    },
  },
};
