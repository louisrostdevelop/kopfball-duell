// Strand bei Sonnenuntergang: Meer mit Booten und Brandung, Bar mit Lichterkette, Schirme, Palmen, Möwen und Badegäste.
// Beim Tor Feuerwerk über dem Meer, und alle hüpfen.
import { blit, box, clamp, COL, ell, eo, feldX, FT, glow, HAARE, HAUT, INK, inside, JUBEL, jubelRest, layer, lin, linX, poly, rng, shape, star, TAU, TEAM_RGB, TEAMFARBE, tile, treffer, trefferRing, W } from "../../zeichnen.js";

const HOR = 196;                                    // Horizont
const B3 = "#5b2a4a";                               // Konturfarbe
const mid0 = () => W / 2;

/** Segelboot, um den Fußpunkt gezeichnet */
function boot(b, col) { const L = "#5b2a63"; shape(b, poly([[4, -14], [4, -104], [58, -20]]), "#fff6e2", L, 4); shape(b, poly([[-4, -14], [-4, -86], [-44, -20]]), col, L, 4); shape(b, q => { q.moveTo(-54, -8); q.lineTo(62, -8); q.quadraticCurveTo(50, 16, 30, 16); q.lineTo(-34, 16); q.quadraticCurveTo(-50, 12, -54, -8); q.closePath(); }, "#fff", L, 4); b.fillStyle = col; b.fillRect(-46, 0, 98, 5); }
function bar(b) {
  const x = 0, y = FT + 14; b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(x - 10, y + 2, 170, 13, 0, 0, TAU); b.fill();
  b.fillStyle = "#6d2f58"; b.fillRect(x - 122, 160, 244, 130); for (const [k, col] of ["#ffd23f", "#5fd0c0", "#ff6f91", "#fff6e2", "#ff9d4a"].entries()) shape(b, box(x - 84 + k * 38, 210, 17, 40, 5), col, B3, 3); b.fillStyle = "#a85a4a"; b.fillRect(x - 112, 250, 224, 8);
  for (const d of [-1, 1]) shape(b, box(x + d * 124 - 9, 146, 18, y - 146, 4), "#a8653f", B3, 5);
  shape(b, box(x - 144, 266, 288, 22, 6), "#e79a5c", B3, 5); shape(b, box(x - 132, 288, 264, y - 288, 4), "#c9744a", B3, 5); b.strokeStyle = "rgba(91,42,74,.55)"; b.lineWidth = 4; for (let k = -3; k < 4; k++) { b.beginPath(); b.moveTo(x + k * 38, 290); b.lineTo(x + k * 38, y - 2); b.stroke(); }
  // Strohdach
  const p = c => { c.moveTo(x - 190, 168); c.lineTo(x - 92, 76); c.lineTo(x + 92, 76); c.lineTo(x + 190, 168); for (let k = 9; k >= -9; k--) c.lineTo(x + k * 20, 168 + (k % 2 ? 17 : 3)); c.closePath(); }; shape(b, p, lin(b, 76, 184, [[0, "#ffd37a"], [1, "#d98a44"]]), B3, 5); inside(b, p, () => { b.strokeStyle = "rgba(140,74,40,.5)"; b.lineWidth = 4; for (let k = -9; k < 10; k++) { b.beginPath(); b.moveTo(x + k * 10, 74); b.lineTo(x + k * 21, 188); b.stroke(); } });
}
function schirm(b, x, y, [c1, c2], a) { b.save(); b.translate(x, y); b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(14, 2, 96, 11, 0, 0, TAU); b.fill(); b.rotate(a); shape(b, box(-5, -190, 10, 190, 4), "#fff6e2", B3, 4); const p = c => { c.moveTo(-116, -138); c.quadraticCurveTo(-88, -212, 0, -214); c.quadraticCurveTo(88, -212, 116, -138); c.quadraticCurveTo(97, -152, 77, -138); c.quadraticCurveTo(58, -152, 39, -138); c.quadraticCurveTo(19, -152, 0, -138); c.quadraticCurveTo(-19, -152, -39, -138); c.quadraticCurveTo(-58, -152, -77, -138); c.quadraticCurveTo(-97, -152, -116, -138); c.closePath(); }; shape(b, p, c1, null); inside(b, p, () => { b.fillStyle = c2; for (const [u, v] of [[-77, -39], [0, 39], [77, 120]]) { b.beginPath(); b.moveTo(0, -216); b.quadraticCurveTo(u * 0.9, -200, u, -130); b.lineTo(v, -130); b.quadraticCurveTo(v * 0.9, -200, 0, -216); b.fill(); } }); shape(b, p, null, B3, 5); shape(b, ell(0, -218, 7), c1, B3, 4); b.restore(); }
function liege(b, x, y, col) { shape(b, poly([[x - 46, y - 24], [x + 20, y - 24], [x + 52, y - 60], [x + 62, y - 54], [x + 28, y - 13], [x - 46, y - 13]]), col, B3, 4); b.strokeStyle = B3; b.lineWidth = 6; b.beginPath(); b.moveTo(x - 34, y - 12); b.lineTo(x - 34, y); b.moveTo(x + 22, y - 12); b.lineTo(x + 22, y); b.stroke(); }
function gast(c, x, y, i, o, hoch) {
  blit(c, layer(`sa-gast${i}${o}${hoch ? 1 : 0}`, -44, -96, 44, 8, b => {
    const skin = HAUT[(i * 2 + o) % 5], arm = up => { for (const [w, col] of [[14, B3], [7.5, skin]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 13, -40); b.lineTo(d * (up ? 25 : 21), up ? -74 : -20); } b.stroke(); } }; arm(hoch);
    for (const [w, col] of [[14, B3], [7.5, skin]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.moveTo(-7, -14); b.lineTo(-7, 0); b.moveTo(7, -14); b.lineTo(7, 0); b.stroke(); }
    shape(b, box(-15, -48, 30, 36, 9), TEAMFARBE[i], B3, 4); b.fillStyle = "rgba(255,255,255,.7)"; b.fillRect(-13, -36, 26, 6); shape(b, ell(0, -62, 15), skin, B3, 4);
    if (o === 0) shape(b, q => { q.arc(0, -65, 15, Math.PI, 0); q.closePath(); }, HAARE[i + 1], B3, 4); else if (o === 1) { shape(b, ell(0, -70, 27, 6), "#ffe39a", B3, 4); shape(b, q => { q.arc(0, -72, 13, Math.PI, 0); q.closePath(); }, "#ffe39a", B3, 4); } else { shape(b, q => { q.arc(0, -64, 16, Math.PI * 0.95, Math.PI * 0.05); q.closePath(); }, "#f2b33f", B3, 4); shape(b, box(-13, -64, 26, 7, 3), B3, null); }
    b.fillStyle = B3; if (o !== 2) { b.beginPath(); b.arc(-5, -59, 2, 0, TAU); b.arc(5, -59, 2, 0, TAU); b.fill(); } b.beginPath(); b.arc(0, -55, 4, 0, Math.PI); b.fill();
  }), x, y);
}
function palme(c, x, y, d, q, t, ph) {
  blit(c, layer(`sa-stamm${d}${q}`, -120 * q, -350 * q, 130 * q, 14, b => { b.scale(q, q); const p = z => { z.moveTo(-22, 0); z.quadraticCurveTo(d * 30 - 14, -150, d * 18 - 9, -304); z.lineTo(d * 18 + 10, -304); z.quadraticCurveTo(d * 46 + 12, -150, 22, 0); z.closePath(); }; b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(8, 2, 62, 11, 0, 0, TAU); b.fill(); shape(b, p, linX(b, -20, 60, d > 0 ? [[0, "#6b2f4f"], [1, "#d07a4e"]] : [[0, "#d07a4e"], [1, "#6b2f4f"]]), "#3d1840", 6); inside(b, p, () => { b.strokeStyle = "rgba(61,24,64,.55)"; b.lineWidth = 5; for (let k = 0; k < 11; k++) { b.beginPath(); b.moveTo(-40, -k * 28 - 8); b.quadraticCurveTo(d * 20, -k * 28 + 6, d * 80, -k * 28 - 8); b.stroke(); } }); }), x, y);
  // Wedel in zwei Lagen, die sich gegeneinander wiegen
  const wedel = b => { const p = z => { z.moveTo(0, 0); z.quadraticCurveTo(74, -62, 176, 42); z.lineTo(150, 36); z.lineTo(148, 54); z.lineTo(122, 26); z.lineTo(114, 46); z.lineTo(90, 14); z.lineTo(78, 34); z.lineTo(56, 6); z.lineTo(42, 20); z.closePath(); }; shape(b, p, lin(b, -40, 50, [[0, "#3aa06a"], [1, "#1c5f5a"]]), "#3d1840", 5); b.strokeStyle = "rgba(255,190,120,.6)"; b.lineWidth = 4; b.beginPath(); b.moveTo(8, -5); b.quadraticCurveTo(76, -50, 160, 28); b.stroke(); };
  const krone = [[0.3, 2.7, -0.35, 3.45], [-1.0, 4.1, 1.0, 2.1]].map((w, k) => layer(`sa-krone${k}${q}`, -190 * q, -190 * q, 190 * q, 210 * q, b => {
    b.scale(q, q); for (const a of w) { b.save(); const flip = Math.cos(a) < 0; if (flip) b.scale(-1, 1); b.rotate(flip ? Math.PI - a : a); wedel(b); b.restore(); }
  }));
  c.save(); c.translate(x + d * 18 * q, y - 304 * q);
  krone.forEach((l, k) => { c.save(); c.rotate(Math.sin(t * 1.3 + ph + k * 1.7) * 0.045); blit(c, l); c.restore(); });
  for (const [dx, dy] of [[-9, 8], [10, 11]]) shape(c, ell(dx * q, dy * q, 11 * q), "#8a4a3a", "#3d1840", 4); c.restore();
}

const WAND = [...Array(11).keys()].map(k => [-178 + k / 10 * 356, 186 + Math.sin(k / 10 * Math.PI) * 26]);
const LICHT = ["255,225,77", "255,111,145", "95,220,200"];
function lichter(c, x, t, on, g, calm) {
  blit(c, layer("sa-kette", -190, 170, 190, 220, b => { b.lineWidth = 3; b.strokeStyle = B3; b.beginPath(); WAND.forEach(([u, y], k) => (k ? b.lineTo(u, y) : b.moveTo(u, y))); b.stroke(); }), x);
  WAND.forEach(([u, y], k) => {
    const l = layer("sa-licht" + (k % 3), -24, -24, 24, 24, b => { glow(b, 0, 0, 24, LICHT[k % 3], 0.75); shape(b, ell(0, 0, 6.5), `rgb(${LICHT[k % 3]})`, B3, 2.5); });
    c.globalAlpha = calm ? 0.9 : 0.8 + 0.2 * Math.sin((on ? g * 7 : t * 2) + k * (on ? 2.1 : 1)); blit(c, l, x + u, y + 6);
  });
  c.globalAlpha = 1;
}
function moewen(c, t, x0, x1, g) {
  const L = x1 - x0 + 180;
  for (const [w, col] of [[8, "#6b2f73"], [3.6, "#fff"]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (let i = 0; i < 5; i++) { const x = x0 - 90 + ((t * (34 + i * 7) + i * 410 + (g < JUBEL ? g * 160 : 0)) % L), y = -90 + (i * 53) % 150 + Math.sin(t + i) * 10, f = Math.sin(t * 5 + i * 2) * 10; c.moveTo(x - 23, y - f); c.quadraticCurveTo(x - 9, y - 9, x, y); c.quadraticCurveTo(x + 9, y - 9, x + 23, y - f); }
    c.stroke();
  }
}
const RAKETEN = [[-330, -60, 0.1, 0], [300, -90, 0.5, 1], [-40, -40, 0.95, 2], [480, -70, 1.3, 0], [-520, -80, 1.45, 1], [130, -70, 1.7, 0], [-250, -100, 2.1, 2]];
/** Feuerwerk über dem Meer mit Spiegelung; der Himmel wird dabei dunkler, damit es vor dem Abendrot steht */
function feuerwerk(c, s, n = RAKETEN.length) {
  const { goalT: g, goalI: i, x0, x1, calm } = s, M = mid0();
  if (!s.lite) { c.fillStyle = `rgba(48,16,92,${0.5 * clamp(g * 3, 0, 1) * clamp((JUBEL - g) * 1.5, 0, 1)})`; c.fillRect(x0, s.y0, x1 - x0, HOR - s.y0); }
  c.lineCap = "round";
  RAKETEN.slice(0, n).forEach(([dx, y, t0, f], k) => {
    const e = g - t0; if (e < 0 || e > 1.4) return;
    const x = M + feldX(dx), col = [TEAM_RGB[i], LICHT[0], "255,255,255"][f], q = calm ? 140 : eo(e / 0.8) * 165, a = clamp((1.4 - e) * 1.6, 0, 1) * (calm ? clamp(e * 3, 0, 1) : 1), fall = calm ? 0 : e * e * 24;
    if (!s.lite) { c.globalAlpha = a; blit(c, layer("sa-schein" + col, -220, -220, 220, 220, b => glow(b, 0, 0, 220, col, 0.6), 0.5), x, y); c.globalAlpha = 1; }
    for (const [w, st] of [[11, `rgba(74,22,96,${a})`], [6, `rgba(${col},${a})`]]) {
      c.strokeStyle = st; c.lineWidth = w; c.beginPath();
      for (let j = 0; j < 16; j++) { const an = j / 16 * TAU + k, r = q * (j % 2 ? 1 : 0.62); c.moveTo(x + Math.cos(an) * r * 0.68, y + Math.sin(an) * r * 0.68 + fall * 0.8); c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r + fall); }
      c.stroke();
    }
    c.fillStyle = `rgba(${col},${0.5 * a})`; c.beginPath();
    for (let z = 0; z < 4; z++) { const wx = x + Math.sin(z * 2 + g * 4) * 14, rx = 70 + z * 16; c.moveTo(wx + rx, HOR + 18 + z * 22); c.ellipse(wx, HOR + 18 + z * 22, rx, 4 + z, 0, 0, TAU); }
    c.fill();
  });
}
const GAESTE = [[250, 0, 0], [318, 0, 1], [556, 0, 2], [612, 0, 0], [1150, 1, 1], [1340, 1, 2], [1535, 1, 0], [1590, 1, 1]];
function gaeste(c, s, nur) {
  const { t, goalT: g, goalI: gi, calm } = s, on = g < JUBEL;
  GAESTE.forEach(([x, i, o], k) => {
    if (nur && i !== gi) return;
    const hop = calm ? 0 : on ? Math.abs(Math.sin(g * 9 + k)) * 17 * jubelRest(g) : Math.max(0, Math.sin(t * 1.8 + k * 2)) * 2;
    gast(c, feldX(x), FT + 14 - hop, i, o, on && gi === i);
  });
}

export default ({ fieldLines, front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0, M = mid0();
    if (R.himmel) R.himmel(b, R); else {
      b.fillStyle = lin(b, R.y0, HOR, [[0, "#3a1d78"], [0.3, "#a0368f"], [0.58, "#ff5f8f"], [0.82, "#ff9d63"], [1, "#ffd97a"]]); b.fillRect(R.x0, R.y0, w, HOR - R.y0);
      const r = rng(5); for (let i = 0; i < 40; i++) { b.fillStyle = `rgba(255,240,255,${r(0.2, 0.7)})`; const q = r(1.5, 3); b.fillRect(r(R.x0, R.x1), r(R.y0, -130), q, q); }
      glow(b, M, HOR, 620, "255,226,140", 0.85);
      // Sonnenstrahlen
      b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, HOR - R.y0); b.clip(); for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI; b.fillStyle = "rgba(255,236,160,.13)"; b.beginPath(); b.moveTo(M, HOR); b.lineTo(M + Math.cos(a - 0.07) * 1300, HOR + Math.sin(a - 0.07) * 1300); b.lineTo(M + Math.cos(a + 0.07) * 1300, HOR + Math.sin(a + 0.07) * 1300); b.fill(); } b.restore();
      b.save(); b.beginPath(); b.arc(M, HOR, 138, Math.PI, TAU); b.closePath(); b.clip(); b.fillStyle = lin(b, HOR - 138, HOR, [[0, "#fff3a6"], [1, "#ffb14f"]]); b.fillRect(M - 140, HOR - 140, 280, 140); b.fillStyle = "rgba(255,110,130,.72)"; for (let i = 0; i < 5; i++) b.fillRect(M - 140, HOR - 72 + i * 15, 280, 4 + i); b.restore();
    }
    // Inseln im Dunst
    for (const [x, q, h, col] of [[230, 330, 104, "#b64a86"], [1530, 400, 148, "#a83f84"], [1290, 190, 54, "#c4568a"]].map(([x0, ...o]) => [feldX(x0), ...o])) { b.fillStyle = col; b.beginPath(); b.moveTo(x - q, HOR); b.bezierCurveTo(x - q * 0.5, HOR - h * 0.2, x - q * 0.3, HOR - h, x - q * 0.08, HOR - h); b.lineTo(x + q * 0.07, HOR - h * 0.94); b.bezierCurveTo(x + q * 0.3, HOR - h * 0.8, x + q * 0.5, HOR - h * 0.12, x + q, HOR); b.fill(); b.fillStyle = "rgba(255,196,130,.45)"; b.beginPath(); const d = x < M ? 1 : -1; b.moveTo(x, HOR); b.lineTo(x + d * q * 0.02, HOR - h * 0.95); b.bezierCurveTo(x + d * q * 0.3, HOR - h * 0.7, x + d * q * 0.5, HOR - h * 0.12, x + d * q * 0.92, HOR); b.fill(); }
    // Meer
    b.fillStyle = lin(b, HOR, FT, [[0, "#ff9c7a"], [0.18, "#c9599b"], [0.55, "#6b48ac"], [1, "#2f86c4"]]); b.fillRect(R.x0, HOR, w, FT - HOR);
    // Sand
    b.fillStyle = lin(b, FT, R.y1, [[0, "#d08a58"], [0.35, "#eebb78"], [1, "#ffdf9f"]]); b.fillRect(R.x0, FT - 14, w, R.y1 - FT + 14);
    b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); b.globalCompositeOperation = "lighter"; glow(b, M, FT + 30, 700, "255,190,110", 0.32, 0.4); b.restore();
    b.lineCap = "round"; for (let i = 0; i < 11; i++) { const y = FT + 34 + i * i * 3.1 + i * 6; b.strokeStyle = `rgba(160,92,52,${0.12 + i * 0.012})`; b.lineWidth = 2 + i * 0.35; b.beginPath(); for (let x = R.x0; x <= R.x1; x += 16) b.lineTo(x, y + Math.sin(x * (0.022 - i * 0.0009) + i * 2.1) * (2 + i * 0.7)); b.stroke(); b.strokeStyle = "rgba(255,246,210,.4)"; b.beginPath(); for (let x = R.x0; x <= R.x1; x += 16) b.lineTo(x, y + 4 + Math.sin(x * (0.022 - i * 0.0009) + i * 2.1) * (2 + i * 0.7)); b.stroke(); }
    fieldLines(b, "rgba(255,255,255,.85)", R);
    for (const [x, y, q] of [[300, 690, 1], [1330, 694, 1.1], [980, 700, 0.8]]) shape(b, star(feldX(x), y, 7 * q, 17 * q, 5, -Math.PI / 2, 0.6), "#ff7f6b", "#7a2f4c", 3);
    front(b, R, "", "#5a2a5c", "", true);
  },
  mid(c, s) {
    const { x0, x1, goalT: g, calm } = s, t = calm ? 2 : s.t, on = g < JUBEL, M = mid0();
    // Sonnenspur auf dem Wasser und laufende Wellen
    c.lineCap = "round";
    for (let i = 0; i < 9; i++) { const u = i / 8, y = HOR + 7 + u * u * 104, w = 34 + u * 150, x = M + Math.sin(t * 1.3 + i * 1.9) * (12 + u * 40); c.strokeStyle = `rgba(255,236,150,${0.95 - u * 0.4})`; c.lineWidth = 3.5 + u * 4; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w * 0.4, y); c.moveTo(x + w * 0.62, y); c.lineTo(x + w * 0.9, y); c.stroke(); }
    for (let i = 0; i < 4; i++) {
      const u = (i + 1) / 4, y = 226 + i * 26;
      tile(c, layer("sa-welle" + i, 0, y - 16, 900, y + 14, b => {
        b.strokeStyle = `rgba(255,214,226,${0.3 + u * 0.4})`; b.lineWidth = 2 + u * 3; b.beginPath();
        for (let k = 0; k < 6; k++) { const x = k * 150 + (k * 53) % 60; b.moveTo(x, y); b.quadraticCurveTo(x + 24, y - 9 * u, x + 48, y); b.quadraticCurveTo(x + 66, y + 5 * u, x + 84 * u, y); } b.stroke();
      }), Math.sin(t * 0.5 + i) * 30 + t * (8 + i * 9) * (i % 2 ? 1 : -1), x0, x1, Math.sin(t * 1.4 + i) * 2);
    }
    for (const [k, x, y, q, col] of [[0, feldX(480) + Math.sin(t * 0.09) * 60, 236, 0.8, COL.p1], [1, feldX(1215) - Math.sin(t * 0.07 + 1) * 70, 226, 0.55, COL.p2]]) {
      c.save(); c.translate(x, y + Math.sin(t * 1.5 + k) * 3); c.rotate(Math.sin(t * 1.2 + k) * 0.04); c.scale(q, q); blit(c, layer("sa-boot" + k, -62, -112, 70, 24, b => boot(b, col))); c.restore();
    }
    if (on) feuerwerk(c, s);
    if (!s.ohne?.includes("moewen")) moewen(c, t, x0, x1, on && !calm ? g : 9);
    // Brandung an der Wasserkante
    const br = Math.sin(t * 1.1) * 7, kante = q => { c.beginPath(); c.moveTo(x0, FT - 40); for (let x = x0; x < x1 + 40; x += 40) c.lineTo(x, FT - 9 + br + Math.sin(x * 0.013 + t * 0.7) * 6 + q); c.lineTo(x1, FT - 40); c.closePath(); };
    for (const [q, col] of [[13, "rgba(150,84,64,.4)"], [4, "#fff"], [-5, "#58b4d6"]]) { kante(q); c.fillStyle = col; c.fill(); }
    c.fillStyle = "rgba(47,134,196,.7)"; c.fillRect(x0, FT - 41, x1 - x0, 17);
    // Strandleben: Bar links, Schirme rechts, Badegäste; beim Tor hüpfen alle
    blit(c, layer("sa-bar", -200, 60, 200, FT + 32, bar), feldX(430)); lichter(c, feldX(430), t, on, g, calm);
    blit(c, layer("sa-schirme", -200, 100, 200, FT + 40, b => schirm(b, 0, FT + 12, ["#ff5f7f", "#fff6e2"], -0.12)), feldX(1210));
    blit(c, layer("sa-schirm2", -200, 100, 200, FT + 40, b => schirm(b, 0, FT + 14, ["#22b8d6", "#fff6e2"], 0.1)), feldX(1475));
    blit(c, layer("sa-liegen", -110, 260, 120, FT + 24, b => { liege(b, -50, FT + 12, "#ffd23f"); liege(b, 50, FT + 14, "#ff8f5a"); }), feldX(1340));
    gaeste(c, s);
    // Palmen mit Kontur; Wedel wiegen sich
    for (const [x, d, q, ph] of [[-44, 1, 1.12, 0], [feldX(104), 1, 0.8, 1.4], [W - feldX(104), -1, 0.8, 2.2], [W + 44, -1, 1.12, 0.7]]) palme(c, x, FT + 22, d, q, t, ph);
  },
  lite(c, s) { if (s.goalT < JUBEL) { feuerwerk(c, { ...s, lite: true }, 4); gaeste(c, s, true); } },
  obs(c, o, q, t, el, { farben }) {
    if (o.block || (o.t !== "plat" && o.t !== "bump")) return false;
    const { x, y } = q;
    if (o.t === "plat") { // Surfbrett
      const w = o.w, h = o.h;
      c.fillStyle = farben.plat; c.beginPath(); c.ellipse(x, y + h / 2, w / 2, h / 2 + 2, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.fillStyle = farben.edge; c.fillRect(x - w * 0.36, y + h / 2 - 2, w * 0.72, 4); c.fillStyle = "#2a7fc0"; c.fillRect(x - 4, y + 2, 8, h - 4);
      return true;
    }
    // Wasserball
    const flash = treffer(o, t), rr = o.r * (1 + 0.12 * flash);
    const cols = ["#ff5ca8", "#ffd02b", "#2ad3f5", "#3ed46f", "#ffffff", "#ff8a3d"];
    for (let k = 0; k < 6; k++) { c.fillStyle = cols[k]; c.beginPath(); c.moveTo(x, y); c.arc(x, y, rr, t * 0.6 + k * TAU / 6, t * 0.6 + (k + 1) * TAU / 6); c.closePath(); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, rr * 0.18, 0, TAU); c.fill();
    trefferRing(c, o, q, flash); return true;
  },
});
