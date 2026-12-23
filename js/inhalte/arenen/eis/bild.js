// Eishalle: helles Eis, volle Ränge mit Mützen und Schals, Pinguine am Rand. Reine Zeichnung, Aufbau wie arena-welten.js.
// Bei Toren springen die Ränge auf, und die Pinguine rutschen auf dem Bauch über das Eis.
import { bauBlock, blit, bodenX, box, clamp, ell, feldX, FT, G, glow, H, hintenX, INK, JUBEL, layer, lin, linX, poly, rng, shape, star, streu, TAU, TEAM_RGB, TEAMFARBE, tile, W } from "../../zeichnen.js";

const N = "#123050", HAUT = ["#f3cda8", "#d59d6d", "#8d5a3b", "#ffe0c4", "#b57a4e"], STOFF = ["#ff6b3d", "#2fc4e6", "#ffd23f", "#f6fbff", "#7f6bff", "#ff5f86"];
const REIHEN = [[118, 0.8], [164, 0.92], [214, 1.06]], BREIT = 640;       // Höhe und Größe der Ränge, Musterbreite


/** Dach: Holzbögen, helle Fensterreihe, Lampen */
function halle(b, R) {
  const M = (W / 2); b.fillStyle = "#bfe9fb"; b.fillRect(R.x0, 14, R.x1 - R.x0, 58); for (let x = Math.floor(R.x0 / 74) * 74; x < R.x1; x += 74) shape(b, box(x + 5, 20, 64, 46, 4), lin(b, 20, 66, [[0, "#f2fcff"], [1, "#a5dcf4"]]), N, 4);
  for (let k = -5; k <= 5; k++) { const x = M + k * 236; for (const [lw, col] of [[27, N], [17, "#d98f52"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); b.moveTo(x, 78); b.quadraticCurveTo(x - k * 8, -90, x - k * 46, R.y0 - 60); b.stroke(); } }
  for (const [y, h] of [[-46, 14], [-150, 12], [8, 10]]) shape(b, box(R.x0 - 10, y, R.x1 - R.x0 + 20, h, 2), "#b97340", N, 4);
  for (let k = -3; k <= 3; k++) { const x = M + k * 300; if (!k) continue; glow(b, x, -14, 170, "255,250,220", 0.7); shape(b, poly([[x - 40, -14], [x - 24, -40], [x + 24, -40], [x + 40, -14]]), "#2d5f93", N, 5); shape(b, ell(x, -13, 34, 8), "#fffbe0", N, 4); }
}
/** Farbe hex im Dunst der Halle (f = 0 … 1) */
const dunst = (hex, f) => { const n = parseInt(hex.slice(1), 16), z = (v, q) => Math.round(v + (q - v) * f); return `rgb(${z(n >> 16, 74)},${z((n >> 8) & 255, 150)},${z(n & 255, 204)})`; };
/** Ein Rang Zuschauer, dick eingepackt; Muster wiederholt sich nach BREIT. Hinten blasser: das Spiel vorn bleibt die Hauptsache */
function rang(b, i, k) {
  const f = 0.52 - i * 0.13, rand = dunst(N, f), weiss = dunst("#ffffff", f);
  const r = rng(31 + i * 7), n = Math.round(13 / k), q = BREIT / n;
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * q, y = r(-4, 5), jacke = dunst(STOFF[Math.floor(r(0, 6))], f), haut = dunst(HAUT[Math.floor(r(0, 5))], f), m = dunst(STOFF[Math.floor(r(0, 6))], f), u = r(); if (u < 0.08) continue;
    if (u > 0.72) { for (const [lw, col] of [[13 * k, rand], [7 * k, jacke]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(x + d * 13 * k, y + 24); b.lineTo(x + d * 21 * k, y - 22 * k); } b.stroke(); } if (u > 0.86) shape(b, box(x - 26 * k, y - 40 * k, 52 * k, 14 * k, 3), m, rand, 3); }
    shape(b, box(x - 18 * k, y + 12 * k, 36 * k, 50, 13 * k), jacke, rand, 3.5); shape(b, ell(x, y, 14.5 * k), haut, rand, 3.5);
    shape(b, box(x - 15 * k, y + 11 * k, 30 * k, 8 * k, 4 * k), m, rand, 3);
    shape(b, c => { c.arc(x, y - 3 * k, 15 * k, Math.PI, 0); c.closePath(); }, m, rand, 3.5); shape(b, box(x - 17 * k, y - 7 * k, 34 * k, 7 * k, 3 * k), weiss, rand, 3); shape(b, ell(x, y - 19 * k, 5 * k), weiss, rand, 3);
    b.fillStyle = rand; b.beginPath(); b.arc(x - 5 * k, y + 3 * k, 1.9 * k, 0, TAU); b.arc(x + 5 * k, y + 3 * k, 1.9 * k, 0, TAU); b.fill();
  }
}
/** Bande mit Glasscheibe */
function bande(c, x0, x1) {
  tile(c, layer("eis-bande", 0, FT - 92, 300, FT + 6, b => {
    b.fillStyle = "rgba(225,248,255,.26)"; b.fillRect(0, FT - 90, 300, 50); b.fillStyle = "rgba(255,255,255,.4)"; for (const x of [44, 74, 196]) { b.beginPath(); b.moveTo(x, FT - 42); b.lineTo(x + 26, FT - 88); b.lineTo(x + 38, FT - 88); b.lineTo(x + 12, FT - 42); b.fill(); }
    b.fillStyle = N; b.fillRect(0, FT - 92, 300, 4); shape(b, box(146, FT - 92, 8, 54, 2), "#e6f6ff", N, 3);
    b.fillStyle = "#fbfeff"; b.fillRect(0, FT - 42, 300, 42); b.fillStyle = "#ffd23f"; b.fillRect(0, FT - 9, 300, 9); b.fillStyle = N; b.fillRect(0, FT - 44, 300, 5); b.fillRect(0, FT - 12, 300, 4); b.fillRect(0, FT, 300, 4);
    for (const [x, col] of [[60, "#ff6b3d"], [240, "#2fc4e6"]]) { b.fillStyle = col; b.fillRect(x - 44, FT - 34, 88, 17); shape(b, star(x, FT - 25, 5, 12), "#fff", N, 2.5); }
  }), 0, x0, x1);
}
function eis(b, R, front) {
  const w = R.x1 - R.x0, M = (W / 2), r = rng(8);
  b.fillStyle = lin(b, FT, R.y1, [[0, "#9ed9f3"], [0.5, "#d3f1fd"], [1, "#eefbff"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  // Lampen und Ränge spiegeln sich
  for (let k = -3; k <= 3; k++) { if (!k) continue; glow(b, M + k * 268, 440, 120, "255,255,255", 0.75, 1.15); }
  for (let i = 0; i < 40; i++) { b.fillStyle = STOFF[i % 6]; b.globalAlpha = 0.13; b.fillRect(r(R.x0, R.x1), FT + 6, r(14, 34), r(24, 60)); } b.globalAlpha = 1;
  // Kufenspuren
  b.lineCap = "round"; for (let i = 0; i < 54; i++) { const y = r(FT + 24, R.y1), x = r(R.x0, R.x1), l = r(50, 190), d = r(-16, 16); b.strokeStyle = i % 2 ? "rgba(255,255,255,.85)" : "rgba(90,170,210,.34)"; b.lineWidth = r(1.5, 3.4); b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y + d, x + l, y); b.stroke(); }
  // Linien wie beim Eishockey
  const linie = (x, col, lw) => { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); b.moveTo(hintenX(x), FT); b.lineTo(bodenX(x, R.y1), R.y1); b.stroke(); };
  linie(W * 0.31, "rgba(50,120,235,.6)", 13); linie(W * 0.69, "rgba(50,120,235,.6)", 13); linie(M, "rgba(240,60,80,.68)", 13);
  b.strokeStyle = "rgba(240,60,80,.62)"; b.lineWidth = 6; b.beginPath(); b.ellipse(M, 474, 150, 52, 0, 0, TAU); b.stroke();
  for (const d of [-1, 1]) { b.beginPath(); b.ellipse(M + d * W * 0.36, 474, 104, 36, 0, 0, TAU); b.stroke(); b.fillStyle = "rgba(240,60,80,.7)"; b.beginPath(); b.ellipse(M + d * W * 0.36, 474, 13, 5, 0, 0, TAU); b.fill(); }
  shape(b, star(M, 474, 15, 36, 5, -Math.PI / 2, 0.4), "#ffd23f", N, 3.5);
  b.fillStyle = lin(b, FT, FT + 46, [[0, "rgba(30,90,140,.42)"], [1, "rgba(30,90,140,0)"]]); b.fillRect(R.x0, FT, w, 46); b.restore();
  front(b, R, "", "#1d5c88", "", true);
}
function wimpel(b, x, M) {
  for (let k = -2; k <= 2; k++) { const xx = x + k * 56, d = x < M ? 1 : -1, col = STOFF[(k + 2 + (d > 0 ? 0 : 3)) % 6]; b.fillStyle = N; b.fillRect(xx - 1.5, -32, 3, 22); shape(b, poly([[xx - 19, -12], [xx + 19, -12], [xx + 19, 24], [xx, 40], [xx - 19, 24]]), col, N, 4); shape(b, star(xx, 9, 5, 12), "#fff", N, 2.5); }
}
/** Videowürfel über der Mitte: Stern, beim Tor in der Farbe des Schützen */
function wuerfel(c, x, y, t, g, i, calm) {
  const an = g < JUBEL, col = an ? TEAMFARBE[i ? 1 : 0] : "#2d6ea3";
  c.strokeStyle = N; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 60, y - 66); c.lineTo(x - 40, y - 260); c.moveTo(x + 60, y - 66); c.lineTo(x + 40, y - 260); c.stroke(); if (an) glow(c, x, y - 14, 190, TEAM_RGB[i ? 1 : 0], 0.6 * clamp(JUBEL - g, 0, 1));
  shape(c, box(x - 98, y - 70, 196, 112, 12), "#24466e", N, 6); shape(c, box(x - 84, y - 57, 168, 86, 7), col, N, 4); const k = an && !calm ? 1 + 0.12 * Math.sin(g * 8) : 1; shape(c, star(x, y - 12, 15 * k, 34 * k), "#ffe14d", N, 4);
  if (!calm) { c.fillStyle = "rgba(255,255,255,.22)"; const u = (t * 0.25) % 1; c.fillRect(x - 82 + u * 150, y - 55, 14, 82); }
}
/** Eismaschine zieht am hinteren Rand ihre Bahn */
function maschine(c, t, x0, x1) {
  const l = x1 - x0 + 2400, x = x0 - 200 + ((t * 38 + 520) % l);
  blit(c, layer("eis-maschine", -86, -104, 92, 6, b => {
    shape(b, box(-76, -62, 150, 50, 9), linX(b, -76, 74, [[0, "#ff8a5c"], [1, "#ff5f3d"]]), N, 5); shape(b, box(-66, -92, 78, 34, 7), "#fff3dc", N, 5); b.fillStyle = "#ffd23f"; b.fillRect(-74, -36, 146, 8);
    shape(b, ell(38, -78, 14), "#f3cda8", N, 4); shape(b, c2 => { c2.arc(38, -82, 14, Math.PI, 0); c2.closePath(); }, "#2fc4e6", N, 4); b.lineWidth = 5; b.strokeStyle = N; b.beginPath(); b.moveTo(60, -62); b.lineTo(68, -78); b.stroke(); for (const d of [-46, 44]) { shape(b, ell(d, -12, 15), "#33506e", N, 5); shape(b, ell(d, -12, 5), "#e6f6ff", null); }
  }), x, FT - 1);
}
/** Pinguine stehen am Rand; beim Tor rutschen sie auf dem Bauch einmal quer */
function pinguine(c, t, g) {
  [[322, 1, 1], [372, 1, 0.8], [1441, -1, 1.05], [1391, -1, 0.78]].forEach(([x0, d, k], i) => {
    const u = g < JUBEL ? clamp((g - i * 0.12) / 2.6, 0, 1) : 0, weg = Math.sin(u * Math.PI), rutscht = u > 0 && u < 1, x = feldX(x0) + d * weg * (330 + i * 30), y = FT + 25 + (i % 2) * 9;
    c.save(); c.translate(x, y); c.fillStyle = "rgba(40,100,150,.28)"; c.beginPath(); c.ellipse(0, 1, (rutscht ? 34 : 20) * k, 5, 0, 0, TAU); c.fill(); c.scale((u > 0.5 ? -d : d) * k, k);
    if (rutscht) { c.translate(4, -16); c.rotate(Math.PI / 2 * 0.94); c.translate(0, 22); } else c.rotate(Math.sin(t * 2.2 + i * 1.7) * 0.07);
    blit(c, layer("eis-pinguin" + i % 2, -30, -74, 34, 6, b => pinguin(b, i % 2 ? "#ffd23f" : "#ff6b3d"))); c.restore();
  });
}
function pinguin(b, schal) {
  for (const d of [-9, 9]) shape(b, ell(d, -2, 9, 5), "#ff9d3d", N, 3); shape(b, ell(0, -30, 22, 29), "#27405f", N, 4.5); shape(b, ell(4, -25, 14, 21), "#ffffff", null); shape(b, ell(0, -54, 17, 16), "#27405f", N, 4.5); shape(b, ell(6, -52, 10, 10), "#ffffff", null);
  b.fillStyle = N; b.beginPath(); b.arc(7, -56, 2.8, 0, TAU); b.fill(); shape(b, poly([[13, -54], [28, -49], [13, -45]]), "#ff9d3d", N, 3); shape(b, box(-17, -43, 34, 9, 4), schal, N, 3.5); shape(b, box(-14, -38, 9, 19, 3), schal, N, 3.5); shape(b, ell(-17, -27, 6, 15, 0.3), "#27405f", N, 3.5);
}
function schnipsel(c, g, i, x0, x1) {
  const r = rng(77), a = clamp((JUBEL - g) / 0.8, 0, 1); c.globalAlpha = a; for (let k = 0; k < 60; k++) { const x = r(x0, x1) + Math.sin(g * 3 + k) * 20, y = -230 + g * r(150, 260) + r(-160, 60), w = g * r(2, 6); if (y > FT - 50) continue; c.fillStyle = k % 3 ? TEAMFARBE[i ? 1 : 0] : "#ffe14d"; c.save(); c.translate(x, y); c.rotate(w); c.fillRect(-6, -3, 12, 6); c.restore(); } c.globalAlpha = 1;
}

export default ({ front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0, M = (W / 2);
    b.fillStyle = lin(b, R.y0, 120, [[0, "#1c4f86"], [1, "#5fb7e0"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    halle(b, R);
    // Ränge: Stufen
    for (const [y, k] of [[70, 0], ...REIHEN.map(([y0], i) => [y0 + 34, i + 1])]) { b.fillStyle = ["#2d6ea3", "#3a82b8", "#4693c8", "#57a5d8"][k]; b.fillRect(R.x0, y, w, FT - y); b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(R.x0, y, w, 4); }
    eis(b, R, front);
    for (const x of [430, 1333]) wimpel(b, feldX(x), M);
  },
  mid(c, s) {
    const t = s.calm ? 2 : s.t, g = s.goalT, an = g < JUBEL ? clamp(JUBEL - g, 0, 1) : 0;
    REIHEN.forEach(([y, k], i) => tile(c, layer("eis-rang" + i, 0, -62, BREIT, 56, b => rang(b, i, k)), i * 211, s.x0, s.x1, y + (s.calm ? 0 : Math.sin(t * 1.7 + i * 2) * 1.5 - an * Math.abs(Math.sin(g * 7 + i * 1.1)) * 20)));
    wuerfel(c, (W / 2), 40, t, g, s.goalI, s.calm);
    bande(c, s.x0, s.x1);
    maschine(c, t, s.x0, s.x1);
    if (!s.still || s.st) pinguine(c, t, s.calm ? 9 : g);
    if (g < JUBEL && !s.calm) schnipsel(c, g, s.goalI, s.x0, s.x1);
  },
  air(c, s) { // Eiskristalle
    const t = s.calm ? 2 : s.t; c.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < 70; i++) { const [u, v] = streu(i + 1), x = -200 + u * (W + 400) + Math.sin(t * 0.8 + i) * 24, y = ((v * (H + 80) + t * (30 + (i % 7) * 9)) % (H + 80)) - 40; c.beginPath(); c.arc(x, y, 1.5 + (i % 3), 0, TAU); c.fill(); }
  },
  lite(c, s) { pinguine(c, s.calm ? 2 : s.t, s.calm ? 9 : s.goalT); if (s.goalT < JUBEL) { wuerfel(c, (W / 2), 40, 2, s.goalT, s.goalI, true); if (!s.calm) schnipsel(c, s.goalT, s.goalI, s.x0, s.x1); } },
  obs(c, o, q, t, el, s) {
    if (o.t !== "plat") return false;
    const x0 = q.x - o.w / 2, y = q.y, w = o.w, h = o.block ? G - y : o.h;
    if (o.block) { // Eisblock mit Rissen
      bauBlock(c, o, q, t, el, { ...s, oben: "#e6f8ff" });
      c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + w * 0.2, y + 16); c.lineTo(x0 + w * 0.32, y + h * 0.6); c.moveTo(x0 + w * 0.7, y + 20); c.lineTo(x0 + w * 0.62, y + h * 0.5); c.stroke();
    } else { // Eisplatte mit Zapfen
      c.fillStyle = s.farben.plat; c.beginPath(); box(x0, y, w, h, 6)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      if (o.icicle) { c.fillStyle = "#e9f7ff"; for (let k = 0; k < Math.floor(w / 22); k++) { const ix = x0 + 10 + k * 22, il = 12 + ((k * 7) % 11); c.beginPath(); c.moveTo(ix - 6, y + h); c.lineTo(ix, y + h + il); c.lineTo(ix + 6, y + h); c.closePath(); c.fill(); c.stroke(); } }
      c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); box(x0 + 6, y + 3, w * 0.4, 4, 2)(c); c.fill();
    }
    return true;
  },
});
