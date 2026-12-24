// Stimmungen am Strand. laternen: Laternenfest, sie steigen über das Meer davon. sterne: Sternennacht, die Brandung leuchtet.
// regenbogen: Der Schauer ist vorbei, und über der Sonne steht ein Regenbogen.
import { blit, box, ell, feldX, FT, glow, inside, JUBEL, layer, lin, linX, poly, shape, streu, TAU, TEAM_RGB, WETTER_HORIZONT, wetterGlanz, wetterHell, wetterHopser, wetterJubel, wetterLauf, wetterMilchstrasse, wetterMitte, wetterMond, wetterOrt, wetterQuer, wetterRegen, wetterRegenbogen, wetterSchatten, wetterSchein, wetterSchirm, wetterSchnuppe, wetterSterne, wetterVerlauf, wetterWolke } from "../../zeichnen.js";

const L = "#5b2a4a";                                 // Kontur am Strand

// ---------- Laternenfest ----------
/** Himmelslaterne um (0, 0), 48 breit; rgb: Glut */
function laterne(b, rgb, papier) {
  glow(b, 0, 0, 56, rgb, 0.95);
  const p = c => { c.moveTo(-15, 27); c.bezierCurveTo(-27, 6, -26, -14, -21, -24); c.quadraticCurveTo(0, -35, 21, -24); c.bezierCurveTo(26, -14, 27, 6, 15, 27); c.closePath(); };
  shape(b, p, lin(b, -30, 28, [[0, papier], [0.6, "#ffd98a"], [1, "#fff6cf"]]), "#6b2648", 4);
  inside(b, p, () => { b.strokeStyle = "rgba(150,50,60,.35)"; b.lineWidth = 2.5; for (const x of [-11, 0, 11]) { b.beginPath(); b.moveTo(x * 1.2, -30); b.quadraticCurveTo(x * 1.7, 0, x, 28); b.stroke(); } });
  shape(b, ell(0, 27, 15, 4), "#ff8a3c", "#6b2648", 3);
}
const PAPIER = [["255,160,70", "#ff9a4a"], ["255,130,110", "#ff7a86"], ["255,196,90", "#ffc25a"]];
/** Flugbahn: von oberhalb der Sonnenschirme rechts (nie dahinter, sonst schienen sie hindurch) in einem Bogen nach links oben, nah und groß, fern und klein */
function bahn(s, u, d) { const h = 96 - s.oben; return [wetterOrt(640 - u * 1330 + Math.sin(u * 5) * 50 + (d - 0.5) * (210 + 120 * u)), 44 - (u ** 0.72) * (h - 40) + (d - 0.5) * Math.min(170, h) * Math.sin(0.2 + u * 2.5), 0.94 * (1 - u) ** 1.35 + 0.17]; }
function laternen(c, s, t) {
  const zeige = (u, d, i, a) => { const [x, y, q] = bahn(s, u, d); if (Math.abs(x - wetterMitte()) < 330 && y < (s.top ?? -999) + 40) return; c.save(); c.globalAlpha = a * Math.min(1, u * 30, (1 - u) * 8); c.translate(x, y); c.rotate(Math.sin(t * 0.7 + i) * 0.07); c.scale(q, q); blit(c, layer("wetter-lat" + (i % 3), -57, -57, 57, 57, b => laterne(b, ...PAPIER[i % 3]))); c.restore(); };
  for (let i = 17; i >= 0; i--) zeige(wetterLauf(i / 18 + t * 0.011), streu(i + 1)[1], i, 1);
  // Beim Tor steigt von der Seite des Schützen ein Schwung in Teamfarbe auf
  if (s.goalT < JUBEL) for (let i = 0; i < 7; i++) {
    const g = s.calm ? 2 : s.goalT, y = 240 - Math.max(0, g - i * 0.12) * 105 - (i % 3) * 26, x = wetterOrt((s.goalI ? 1 : -1) * (250 + i * 82));
    c.save(); c.globalAlpha = wetterJubel(s); c.translate(x, y); c.scale(0.55, 0.55); blit(c, layer("wetter-latt" + s.goalI, -57, -57, 57, 57, b => laterne(b, TEAM_RGB[s.goalI], s.goalI ? "#3fd0ea" : "#ff7a30"))); c.restore();
  }
}
/** Lichterboote auf dem Wasser: Papierhaus auf einer Schale, darunter der Lichtstreif */
function boote(c, s, t) {
  [[-300, 0.1], [-130, 0.52], [-40, 0.04], [70, 0.34], [170, 0.76], [230, 0.12], [330, 0.42]].forEach(([dx, d], i) => {
    const q = 0.5 + d * 0.75, y = WETTER_HORIZONT + 16 + d * 82 + Math.sin(t * 1.3 + i) * 2, x = wetterOrt(dx + Math.sin(t * 0.13 + i * 2) * 26);
    wetterHell(c, () => { wetterSchein(c, x, y - 10 * q, 52 * q, "255,170,90", 0.75, 0.8); for (let k = 0; k < 3; k++) { c.fillStyle = `rgba(255,205,120,${0.5 - k * 0.14})`; c.beginPath(); c.ellipse(x + Math.sin(t * 2 + k + i) * 3, y + (11 + k * 8) * q, (15 - k * 3) * q, 2.4 * q, 0, 0, TAU); c.fill(); } });
    c.save(); c.translate(x, y); c.scale(q, q); blit(c, layer("wetter-boot", -30, -40, 30, 12, b => {
      shape(b, box(-13, -24, 26, 24, 3), lin(b, -24, 0, [[0, "#ffd37a"], [1, "#fff8d8"]]), L, 3.5); b.strokeStyle = "rgba(160,70,60,.5)"; b.lineWidth = 2; b.beginPath(); b.moveTo(0, -23); b.lineTo(0, -1); b.stroke();
      shape(b, poly([[-19, -23], [0, -36], [19, -23]]), "#e0486a", L, 3.5); shape(b, z => { z.moveTo(-25, -2); z.lineTo(25, -2); z.quadraticCurveTo(18, 9, 0, 9); z.quadraticCurveTo(-18, 9, -25, -2); z.closePath(); }, "#7a4bb0", L, 3.5);
    })); c.restore();
  });
}
function lagerfeuer(c, s, t) {
  const x = wetterOrt(-196), y = FT + 12, f = k => (s.calm ? 0 : Math.sin(t * 3 + k * 2) * 3), gross = 1 + 0.35 * wetterJubel(s);
  wetterHell(c, () => { wetterSchein(c, x, y - 18, 105 * gross, "255,160,80", 0.75); });
  wetterSchatten(c, x, y, 40, 0.4); c.save(); c.translate(x, y); c.scale(0.56, 0.56);
  for (const [a, col] of [[-0.24, "#8a4a3a"], [0.24, "#a8603f"]]) { c.save(); c.translate(0, -6); c.rotate(a); shape(c, box(-50, -8, 100, 16, 8), col, L, 5); c.restore(); }
  const fl = (q, col, line) => shape(c, z => { z.moveTo(-34 * q, -10); z.quadraticCurveTo(-46 * q, -44 * q, -20 * q + f(1), -74 * q); z.quadraticCurveTo(-15 * q, -54 * q, -7 * q, -60 * q); z.quadraticCurveTo(-5 * q, -92 * q, 10 * q + f(2), -112 * q); z.quadraticCurveTo(13 * q, -78 * q, 24 * q, -68 * q); z.quadraticCurveTo(48 * q, -38 * q, 34 * q, -10); z.closePath(); }, col, line, 5);
  c.save(); c.scale(1, gross); fl(1, "#f2643a", L); fl(0.66, "#ffb545", null); fl(0.36, "#fff0b0", null); c.restore(); c.restore();
  c.fillStyle = "#ffcf7a"; c.beginPath(); for (let i = 0; i < 7; i++) { const u = wetterLauf(t * 0.3 + i / 7), q = 2.4 * (1 - u); c.moveTo(x + Math.sin(i * 2.3 + u * 5) * (8 + u * 24) + q, y - 50 - u * 110); c.arc(x + Math.sin(i * 2.3 + u * 5) * (8 + u * 24), y - 50 - u * 110, q, 0, TAU); } c.fill();
}
// ---------- Sternennacht ----------
/** Meeresleuchten: Funkeln auf dem Wasser, dazu der leuchtende Saum in der freien Mitte (davor steht niemand) */
function leuchtbrandung(c, s, t) {
  const br = Math.sin(t * 1.1) * 7, tor = wetterJubel(s), rgb = tor > 0.2 ? TEAM_RGB[s.goalI] : "70,240,255", x0 = wetterOrt(-258), x1 = wetterOrt(232);
  wetterHell(c, () => {
    for (let i = 0; i < 26; i++) { const [a, d] = streu(i + 1), f = Math.sin(t * 0.9 + i * 1.9) ** 2; if (Math.abs(wetterQuer(s, a) - wetterOrt(-465)) > 170) wetterSchein(c, wetterQuer(s, a), WETTER_HORIZONT + 26 + d * 84, 9 + d * 30, "90,235,255", f * 0.7, 0.3); }
    for (let i = 0; i < 6; i++) wetterSchein(c, x0 + (x1 - x0) * (i + 0.5) / 6, FT - 8 + br, 76, rgb, (0.45 + tor * 0.4) * (0.65 + 0.35 * Math.sin(t * 0.9 + i * 1.7)), 0.3);
    for (const [a, w] of [[0.35, 9], [0.95, 3.2]]) { c.strokeStyle = linX(c, x0, x1, [[0, `rgba(${rgb},0)`], [0.2, `rgba(${rgb},${a})`], [0.8, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]); c.lineWidth = w; c.beginPath(); for (let k = 0; k <= 16; k++) { const x = x0 + (x1 - x0) * k / 16, y = FT - 8 + br + Math.sin(x * 0.013 + t * 0.7) * 6; if (k) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  });
}
// ---------- Schauer vorbei ----------
/** Krabbe mit Schirm; beim Tor springt sie und klappt ihn auf */
function krabbe(c, s, t) {
  const auf = s.goalT < 3, w = s.calm ? 0 : Math.sin(t * 9) * 4, x = wetterOrt(-196 + Math.sin(t * 0.35) * 70), y = FT + 26 - wetterHopser(s, 0, 24);
  wetterSchatten(c, x, FT + 27, 34);
  for (const [lw, col] of [[9, L], [4.5, "#ff7f5c"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); for (const d of [-1, 1]) for (const k of [0, 1, 2]) { c.moveTo(x + d * 14, y - 12); c.lineTo(x + d * (26 + k * 5), y - 3 + k * 3 + (k % 2 ? w : -w) * 0.5); } c.moveTo(x + 20, y - 18); c.lineTo(x + 32, y - 34); c.moveTo(x - 20, y - 18); c.lineTo(x - 32, y - (auf ? 40 : 28)); c.stroke(); }
  shape(c, ell(x - 34, y - (auf ? 44 : 32), 8, 7), "#ff7f5c", L, 3.5); shape(c, ell(x, y - 14, 24, 15), "#ff7f5c", L, 4);
  for (const d of [-8, 8]) { shape(c, ell(x + d, y - 30, 6), "#fff", L, 3); c.fillStyle = "#2b1230"; c.beginPath(); c.arc(x + d + (s.ball && s.ball.x > x ? 1.8 : -1.8), y - 30, 2.6, 0, TAU); c.fill(); }
  wetterSchirm(c, x + 34, y - 64, auf ? 1.05 : 0.8, "#ffd23f", 0.08 + (s.calm ? 0 : Math.sin(t * 2) * 0.05), true);
}

export default {
  laternen: {
    himmel(b, R) {
      wetterVerlauf(b, R, WETTER_HORIZONT, [[0, "#2c2068"], [0.3, "#5a2f8e"], [0.58, "#a8428f"], [0.82, "#f0706c"], [1, "#ffbe6e"]]); wetterSterne(b, R, -30, 70, 5);
      const m = wetterMitte(); glow(b, m, WETTER_HORIZONT, 520, "255,170,90", 0.75); b.fillStyle = "#ffe9a4"; b.beginPath(); b.arc(m, WETTER_HORIZONT + 62, 104, Math.PI, TAU); b.fill();   // der letzte Rest Sonne
      b.fillStyle = "rgba(120,50,130,.55)"; for (const [x, y, w, h] of [[-420, 84, 210, 9], [-330, 98, 150, 7], [330, 60, 240, 9], [420, 74, 160, 7]]) { b.beginPath(); b.ellipse(wetterOrt(x), y, w, h, 0, 0, TAU); b.fill(); }
    },
    ton: [["soft-light", [[FT - 20, "rgba(255,120,90,0)"], [FT, "rgba(214,84,110,.55)"]]]],
    karte: { ton: ["#8f80c8", "#8d74b4", "#9c7596"], feld: ["255,196,140", 0.75], lampen: [[0, WETTER_HORIZONT - 14, 170, "255,240,215", 0.95, 0.7], [0, 60, 700, "255,215,190", 0.5, 0.45], [-465, 235, 260, "255,200,120", 0.6, 0.8], [-196, FT + 10, 330, "255,180,100", 0.5, 0.5], [500, 250, 300, "255,190,150", 0.3, 0.7]] },
    boden: (b, R) => wetterGlanz(b, R, [[-196, 130, "255,170,90", 0.3]]),
    mal(c, s, t) { boote(c, s, t); laternen(c, s, t); lagerfeuer(c, s, t); },
  },
  sterne: {
    ohne: ["moewen"],
    himmel(b, R) { wetterVerlauf(b, R, WETTER_HORIZONT, [[0, "#0a1048"], [0.45, "#1b2c86"], [0.8, "#3a5cc0"], [1, "#77a8ee"]]); wetterSterne(b, R, WETTER_HORIZONT - 26, 230, 21); wetterMilchstrasse(b, R, 21); glow(b, wetterMitte(), 96, 430, "170,205,255", 0.7); },
    ton: [["color", [[30, "rgba(40,80,200,0)"], [110, "rgba(40,90,210,.72)"], [FT, "rgba(40,84,200,.7)"], [FT + 200, "rgba(48,92,205,.62)"]]], ["soft-light", [[FT - 2, "rgba(20,50,160,0)"], [FT, "rgba(24,60,190,.6)"]]]],
    karte: { ton: ["#c6ccf4", "#7f90d6", "#7690d8"], feld: ["170,200,255", 0.5], lampen: [[0, -40, 760, "255,255,255", 0.8, 0.5], [0, 96, 170, "255,250,235", 0.8], [-465, 236, 250, "255,196,110", 0.95, 0.85], [-465, 390, 380, "255,180,90", 0.55, 0.3]] },
    boden: (b, R) => { wetterGlanz(b, R, [[0, 120, "180,210,255", 0.26]]); wetterHell(b, () => glow(b, wetterOrt(-465), FT + 30, 330, "255,176,90", 0.42, 0.3)); },
    mal(c, s, t) {
      const m = wetterMitte(); blit(c, layer("wetter-mond", m - 74, 22, m + 74, 170, b => wetterMond(b, m, 96, 64)));
      wetterHell(c, () => wetterSchein(c, wetterOrt(-465), 236, 190, "255,190,100", 0.4));
      leuchtbrandung(c, s, t);
      // eine Sternschnuppe alle 9 s, beim Tor ein ganzer Schwung
      if (!s.calm) { const u = t % 9; if (u < 1.3) wetterSchnuppe(c, wetterOrt([420, -180, 700][Math.floor(t / 9) % 3]), s.y0 + 110, u / 1.3, 1); if (s.goalT < JUBEL) for (let i = 0; i < 6; i++) wetterSchnuppe(c, wetterOrt(-620 + i * 270), s.y0 + 90 + (i % 3) * 44, (s.goalT - i * 0.28) / 1.2, 0.95, i % 2 ? "255,255,255" : TEAM_RGB[s.goalI]); }
    },
  },
  regenbogen: {
    himmel(b, R) {
      const m = wetterMitte(); wetterVerlauf(b, R, WETTER_HORIZONT, [[0, "#3f6fc4"], [0.35, "#7f9ce0"], [0.62, "#f0a6b8"], [0.85, "#ffc98a"], [1, "#fff0b4"]]); glow(b, m, WETTER_HORIZONT, 700, "255,240,170", 0.9);
      b.save(); b.beginPath(); b.rect(R.x0, R.y0, R.x1 - R.x0, WETTER_HORIZONT - R.y0); b.clip(); const r = feldX(400), ry = Math.max(WETTER_HORIZONT + 30, R.tafel + 16 + r); wetterRegenbogen(b, m, ry, r, 15, 0.62); wetterRegenbogen(b, m, ry, feldX(520), 7, 0.2); b.restore();   // immer unter der Anzeige
      b.fillStyle = lin(b, WETTER_HORIZONT - 120, WETTER_HORIZONT, [[0, "#fffbe0"], [1, "#ffd45e"]]); b.beginPath(); b.arc(m, WETTER_HORIZONT, 118, Math.PI, TAU); b.fill();
      // Der Schauer zieht nach rechts ab, links ist es schon klar
      b.save(); b.transform(1, 0, -0.22, 1, 0, 0); for (const [x, w] of [[560, 130], [720, 200]]) { b.fillStyle = lin(b, -170, WETTER_HORIZONT, [[0, "rgba(96,104,170,.55)"], [1, "rgba(150,130,180,0)"]]); b.fillRect(wetterOrt(x), -170, w, WETTER_HORIZONT + 170); } b.restore();
      for (const [x, y, q, o, u] of [[640, -176, 2, "#8f93c8", "#6d72ae"], [820, -120, 1.7, "#a7a9d6", "#7d80ba"], [470, -120, 1.1, "#fff4ec", "#e8b4c8"], [-640, -110, 1.3, "#ffffff", "#ffd3c4"], [-830, -30, 0.9, "#ffffff", "#ffdcc0"]]) wetterWolke(b, wetterOrt(x), y, q, o, u);
    },
    ton: [["soft-light", [[FT - 2, "rgba(255,240,200,0)"], [FT, "rgba(255,240,205,.55)"]]]],
    boden: (b, R) => wetterGlanz(b, R, [[0, 170, "255,240,190", 0.24], [-430, 80, "255,190,130", 0.22], [330, 70, "255,150,170", 0.2], [600, 80, "130,200,255", 0.24]]),
    mal(c, s, t) {
      wetterRegen(c, s, t, { n: 34, rgb: "255,248,214", a: 0.55, wind: -0.1, bis: FT, q: 0.8 });
      // Tropfen glitzern an den Palmen und am Bardach nach
      c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); for (const [i, x] of [-820, -760, -640, -560, -470, -380, -300, 310, 420, 575, 690, 790].entries()) { const u = wetterLauf(t * 0.5 + i * 0.37), y = (Math.abs(x) > 720 ? 90 : 184) + u * u * 130, X = wetterOrt(x); c.moveTo(X + 2.6, y); c.ellipse(X, y, 2.6, 4.4, 0, 0, TAU); } c.fill();
      krabbe(c, s, t);
      const g = wetterJubel(s); if (g > 0) wetterHell(c, () => wetterSchein(c, wetterMitte(), WETTER_HORIZONT, 420, "255,236,150", 0.4 * g));
    },
  },
};
