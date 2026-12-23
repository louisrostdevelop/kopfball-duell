// Winterdorf: Ein Schneemann, größer als die Häuser, lehnt an der Bande der Eisbahn. Er döst, wacht auf, hält einen roten
// Fäustling hin (Winken und Lichterkranz kündigen es an), fängt den Ball und wirft ihn dorthin zurück, wo er herkam.
// Schneehaufen auf dem Eis bremsen den Ball: Er liegt in der gespannten Schaufel, die ihn im Bogen wieder herausschleudert (rot-weiße Punkte zeigen die Bahn).
// Nur der Ball reagiert auf Fäustling, Schlitten und Haufen; Köpfe versinken bloß fürs Bild im Schnee.
// Aufbau: 1 Takt und Haltungen, 2 Kulisse (einmal), 3 Dorf je Bild, 4 Schneemann, 5 Spielteile, 6 Schnee, 7 Layouts und Physik
// s.calm = „Weniger Bewegung“, s.lite = niedrige Grafik. Aller Zustand der Mechanik steht in den Hindernissen (t0, d, hitT, hx, hy, hv).
import { W, G } from "/js/content/config.js";
import { INK, TAU, back as feder, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth } from "../kit.js";

const FT = 330, M = W / 2, L5 = "#2a2158", DK = "#5a4a9c";     // Konturen: L5 Schneemann und Zuschauer, DK Dorf im Dunst (INK nur für Spielteile)
const mix = (a, b, k) => a + (b - a) * k;

// ---------- 1 Takt und Haltungen ----------
const TAKT = 10.5, WARN = 3.6, DA = 5.1, ENDE = 8.7;              // döst, winkt ab WARN, fängt von DA bis ENDE
const HALT = 0.6, WURF = 800, STEIL = -300, FALL = 970;        // hält den Ball, wirft ihn; FALL: Schwerkraft des Balls fürs Zeichnen der Bahn
const SPANN = 0.95, SCHLEUDER = 390, HOCH = -800;              // Schaufel im Schneehaufen: Spannzeit, Wurf
const FY = 276, SY = 284, JUBEL = 4.6;                         // Höhe von Fäustling und Schlitten, Länge des Jubels
const phase = t => { const p = ((t % TAKT) + TAKT) % TAKT; return { p, hand: Math.floor(t / TAKT) % 2 ? -1 : 1, warn: p >= WARN && p < DA, aktiv: p >= DA && p < ENDE }; };
const wachheit = p => smooth((p - WARN + 0.1) / 0.35) * (1 - smooth((p - ENDE - 0.1) / 0.3));
const jubel = (g, len = JUBEL) => (g < len ? smooth(g / 0.3) * (1 - smooth((g - len + 0.6) / 0.6)) : 0);
/** Enge Bilder (Handy quer): 0..1. Der ganze Schneemann ist dann kleiner (KLEIN) und bleibt unter der Anzeigetafel */
const KLEIN = 0.68;
const enge = V => clamp((V.y0 + 205) / 122, 0, 1);
const faenger = s => s.st.obs?.filter(o => o.t === "faust" || o.t === "schlitten") ?? [];
/** Ende der Fangzeit im Takt: nach einem Fang zieht er sich gleich zurück (ein Fang je Takt) */
const schluss = (o, t, p) => (t - o.t0 < p ? Math.min(ENDE, p - (t - o.t0) + HALT + 0.55) : ENDE);
const haelt = (o, t) => t >= o.t0 && t < o.t0 + HALT;
/** Wo der Ball in der Schaufel liegt: gleitet hinein, dann zieht die Spannung ihn tiefer */
const korb = (o, e) => { const k = smooth(e / 0.18), z = smooth((e - 0.18) / 0.6); return [mix(o.hx, o.x - o.d * 12 * z, k), mix(o.hy, G - o.h - 12 + 20 * z, k)]; };
/** Wo der gehaltene Ball liegt: ausholen gegen die Wurfrichtung (ohne sin, damit es so in die Physik darf) */
const griff = (o, e) => { const k = smooth(e / 0.42); return [o.x - o.d * (o.t === "faust" ? 72 : 84) * k, o.y + (o.t === "faust" ? 16 * k : -30 + 20 * k)]; };

// ---------- 2 Kulisse, einmal gezeichnet ----------
const HAEUSER = [[112, 306, 176, 98, 92, "#c9576a", 1], [322, 300, 150, 132, 84, "#e29a4e", 2], [506, 306, 128, 82, 70, "#4f8fb0", 3], [1280, 306, 132, 92, 74, "#58a08d", 4], [1836, 306, 176, 104, 92, "#d8774f", 5]];
const FENSTER = [], LICHTX = [[112, 24], [322, 26], [506, 20], [1280, 22], [1474, 64], [1662, 46], [1836, 24]];
function bg(b, R, L) {
  const w = R.x1 - R.x0; FENSTER.length = 0;
  b.fillStyle = lin(b, R.y0, 250, [[0, "#2c2f86"], [0.35, "#5a4db3"], [0.66, "#c173bd"], [0.87, "#ff9f93"], [1, "#ffcf95"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  const r = rng(12); b.fillStyle = "#fff4d6"; for (let i = 0; i < 46; i++) { const y = r(R.y0, 10); b.globalAlpha = r(0.25, 0.8) * clamp((40 - y) / 160, 0, 1); b.beginPath(); b.arc(r(R.x0, R.x1), y, r(1.2, 2.8), 0, TAU); b.fill(); } b.globalAlpha = 1;
  const tief = clamp((R.y0 + 330) / 110, 0, 1), mx = 420 - 52 * tief, my = -52 + 56 * tief;                 // flaches Bild: Mond tiefer und weiter links
  glow(b, mx, my, 170, "255,240,200", 0.55); b.save(); b.translate(mx, my); b.rotate(-0.35); b.fillStyle = "#ffeeb8"; b.beginPath(); b.arc(0, 0, 44, 0.75, TAU - 0.75); b.quadraticCurveTo(-24, 0, 44 * Math.cos(0.75), 44 * Math.sin(0.75)); b.fill(); b.restore();
  glow(b, M, 210, 760, "255,206,150", 0.8, 0.62);
  // Berge: Licht von der Mitte her
  gipfel(b, [[-260, 250], [-60, 90], [60, 132], [215, -8], [330, 92], [410, 60], [600, 250]], "#9a78c8", "#7a63b8", "#f7c3d3");
  gipfel(b, [[1180, 250], [1370, 72], [1450, 110], [1600, -26], [1730, 100], [1830, 70], [2080, 250]], "#9a78c8", "#7a63b8", "#f7c3d3");
  // Hügel mit Wald
  huegel(b, R, 226, 20, 0.0062, "#8f93dc", 0); wald(b, R, 216, 0.0062, 20, 0, "#5a5cae", 19);
  huegel(b, R, 262, 14, 0.009, "#a9b7ef", 2); wald(b, R, 262, 0.009, 14, 2, "#4a5aa6", 41);
  b.fillStyle = lin(b, 262, FT, [[0, "#c3d2fb"], [1, "#9db2ee"]]); b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 12) b.lineTo(x, 288 - Math.sin(x * 0.011 + 1) * 7); b.lineTo(R.x1, FT); b.fill();
  b.strokeStyle = "rgba(42,33,88,.5)"; b.lineWidth = 3; b.beginPath(); for (let u = -0.2; u <= 1.2; u += 0.05) b.lineTo(...seil(u)); b.stroke();
  // Dorf; die Schneedecken der Dächer liegen je Bild darüber (Abschnitt 3)
  tanne(b, -120, 306, 1.15); tanne(b, -34, 312, 0.8);
  HAEUSER.slice(0, 3).forEach(h => haus(b, ...h));
  haus(b, ...HAEUSER[3]); bude(b, 1474, 308); haus(b, ...HAEUSER[4]); tanne(b, 1920, 314, 0.9);
  b.fillStyle = lin(b, 110, FT, [[0, "rgba(240,180,206,0)"], [0.4, "rgba(240,186,212,.36)"], [1, "rgba(206,190,240,.46)"]]); b.fillRect(R.x0, 110, w, FT - 110);   // Dunst: der Ball hebt sich vom Dorf ab
  for (const [x, y, q, h] of FENSTER) { b.fillStyle = "rgba(255,226,140,.5)"; b.fillRect(x + 2, y + 5, q - 4, h - 7); glow(b, x + q / 2, y + h / 2, q * 1.2, "255,214,130", 0.45); }
  eis(b, R, L);
  // was erst beim Tor oder Fang gebraucht wird, jetzt schon zeichnen: kein Ruckler im Spiel
  for (const gr of [0, 1]) for (const art of ["s0", "s1"]) for (const name in LAMPEN) lichter(name, art, gr);
  HAEUSER.forEach((_, i) => hauben(i)); for (let i = 0; i < 3; i++) bewohner(i); blume(1); blume(0); zweigWeiss(); masten(true); masten(false); schneehut(); schale(true); schale(false); griffBild(); PUBLIKUM.forEach(([, art, d]) => { tier(art, true, d); }); faust(0, 0); faust(1, 0); faust(1, 1);
}
const seil = u => [mix(-80, W + 80, u), (1 - u) ** 2 * 96 + 2 * u * (1 - u) * 60 - u * u * 30];
function gipfel(b, pts, col, dunkel, schnee) {
  b.fillStyle = col; b.beginPath(); pts.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.closePath(); b.fill();
  inside(b, poly(pts), () => {
    const f = pts[0][0] < M ? 1 : -1;
    for (let i = 1; i < pts.length - 1; i += 2) { const [x, y] = pts[i], h = 250 - y;
      b.fillStyle = dunkel; b.beginPath(); b.moveTo(x, y); b.lineTo(x + f * h * 0.1, y + h * 0.35); b.lineTo(x - f * h * 0.06, y + h * 0.6); b.lineTo(x + f * h * 0.1, 252); b.lineTo(x - f * h * 1.5, 252); b.closePath(); b.fill();
      b.fillStyle = schnee; b.beginPath(); b.moveTo(x, y - 4); b.lineTo(x + h * 0.36, y + h * 0.34); b.lineTo(x + h * 0.17, y + h * 0.27); b.lineTo(x + h * 0.07, y + h * 0.42); b.lineTo(x - h * 0.06, y + h * 0.27); b.lineTo(x - h * 0.18, y + h * 0.38); b.lineTo(x - h * 0.38, y + h * 0.32); b.closePath(); b.fill();
      b.fillStyle = "rgba(130,96,190,.42)"; b.beginPath(); b.moveTo(x, y - 4); b.lineTo(x - f * h * 0.38, y + h * 0.36); b.lineTo(x - f * h * 0.18, y + h * 0.4); b.lineTo(x - f * h * 0.03, y + h * 0.2); b.closePath(); b.fill(); }
  });
}
const hy = (x, y, a, f, ph) => y - Math.sin(x * f + ph) * a;
function huegel(b, R, y, a, f, col, ph) { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1 + 10; x += 10) b.lineTo(x, hy(x, y, a, f, ph)); b.lineTo(R.x1, FT); b.fill(); }
function wald(b, R, y, f, a, ph, col, seed) {
  const r = rng(seed); for (let x = R.x0; x < R.x1; x += r(17, 44)) { if (r() < 0.28) x += 50; const h = r(24, 48), g = hy(x, y, a, f, ph) + 5; b.fillStyle = col; for (const [k, q] of [[0, 1], [0.32, 0.76], [0.6, 0.5]]) { b.beginPath(); b.moveTo(x - 12 * q, g - h * k); b.lineTo(x, g - h * (k + 0.5)); b.lineTo(x + 12 * q, g - h * k); b.fill(); } b.fillStyle = "rgba(235,240,255,.75)"; b.beginPath(); b.moveTo(x - 4, g - h * 0.86); b.lineTo(x, g - h * 1.1); b.lineTo(x + 4, g - h * 0.86); b.fill(); }
}
/** Tanne mit Schneepolstern */
function tanne(b, x, y, k, col = "#4b8292") {
  shape(b, box(x - 9 * k, y - 22 * k, 18 * k, 26 * k, 3), "#6a3f55", DK, 3);
  for (const [dy, w, h] of [[-14, 74, 82], [-64, 60, 74], [-110, 44, 66]]) {
    const p = c => { c.moveTo(x, y + (dy - h) * k); c.quadraticCurveTo(x + w * 0.42 * k, y + (dy - h * 0.34) * k, x + w * k, y + dy * k); c.quadraticCurveTo(x + w * 0.5 * k, y + (dy + 13) * k, x, y + (dy + 7) * k); c.quadraticCurveTo(x - w * 0.5 * k, y + (dy + 13) * k, x - w * k, y + dy * k); c.quadraticCurveTo(x - w * 0.42 * k, y + (dy - h * 0.34) * k, x, y + (dy - h) * k); };
    shape(b, p, col, DK, 3); inside(b, p, () => { b.fillStyle = "rgba(24,30,90,.3)"; b.fillRect(x + (x < M ? -90 : 6) * k, y - 200 * k, 84 * k, 210 * k); b.fillStyle = "#e9efff"; b.beginPath(); b.moveTo(x, y + (dy - h - 4) * k); b.lineTo(x + w * 0.62 * k, y + (dy - h * 0.3) * k); b.quadraticCurveTo(x + w * 0.3 * k, y + (dy - h * 0.2) * k, x + w * 0.2 * k, y + (dy - h * 0.42) * k); b.quadraticCurveTo(x, y + (dy - h * 0.12) * k, x - w * 0.2 * k, y + (dy - h * 0.42) * k); b.quadraticCurveTo(x - w * 0.34 * k, y + (dy - h * 0.2) * k, x - w * 0.62 * k, y + (dy - h * 0.3) * k); b.fill(); });
    b.beginPath(); p(b); b.stroke();
  }
}
function fenster(b, x, y, w, h, rund) {
  glow(b, x + w / 2, y + h / 2, w * 1.5, "255,196,96", 0.55); FENSTER.push([x, y, w, h]);
  shape(b, c => c.roundRect(x, y, w, h, rund ? [w / 2, w / 2, 3, 3] : 3), lin(b, y, y + h, [[0, "#fff0a6"], [1, "#ffb648"]]), DK, 3); b.fillStyle = DK; b.fillRect(x + w / 2 - 1.5, y, 3, h); b.fillRect(x, y + h * 0.5, w, 3);
  shape(b, c => { c.moveTo(x - 5, y + h + 3); c.quadraticCurveTo(x + w / 2, y + h - 8, x + w + 5, y + h + 3); c.closePath(); }, "#eef3ff", DK, 3);
}
/** Giebelhaus mit Schindeldach, noch ohne Schnee */
function haus(b, x, y, w, h, dach, col, art) {
  const l = x - w / 2, o = y - h, hell = x < M ? 1 : -1, wand = poly([[l, y], [l, o], [x, o - dach], [l + w, o], [l + w, y]]);
  shape(b, box(x + w * 0.2, o - dach * 0.92, 24, 60, 2), "#8c5468", DK, 3); shape(b, box(x + w * 0.2 - 5, o - dach * 0.92 - 11, 34, 14, 7), "#eef3ff", DK, 3.5);
  shape(b, wand, col, DK, 3);
  inside(b, wand, () => {
    b.fillStyle = "rgba(40,24,96,.26)"; b.fillRect(hell > 0 ? l : l + w * 0.6, o - dach, w * 0.4, h + dach);
    b.fillStyle = "rgba(64,30,70,.55)"; if (art % 2) { b.fillRect(l, o - 3, w, 8); b.fillRect(x - 4, o - dach, 8, dach * 0.4); b.fillRect(l, y - h * 0.44, w, 6); } else for (let k = 1; k < 8; k++) b.fillRect(l, y - k * 17, w, 2.5);
  });
  b.beginPath(); wand(b); b.stroke();
  const ziegel = poly([[l - 20, o + 8], [x, o - dach - 14], [l + w + 20, o + 8], [l + w + 6, o + 14], [x, o - dach + 12], [l - 6, o + 14]]);
  shape(b, ziegel, "#8e3f63", DK, 3); inside(b, ziegel, () => { b.strokeStyle = "rgba(42,33,88,.6)"; b.lineWidth = 3; b.beginPath(); for (let q = -9; q <= 9; q++) { const u = q / 9, X = x + u * (w / 2 + 18), Y = o - dach + Math.abs(u) * (dach + 18); b.moveTo(X - 3, Y - 20); b.lineTo(X + 3, Y + 20); } b.stroke(); });
  fenster(b, x - 14, o - dach * 0.42, 28, 30, true);
  const fy = y - h * 0.5 - 18, tuer = art % 2 ? 1 : -1;
  fenster(b, x - tuer * w * 0.24 - 16, fy, 32, 34); if (h > 120) fenster(b, x + tuer * w * 0.22 - 15, fy - 18, 30, 30);
  shape(b, c => c.roundRect(x + tuer * w * 0.22 - 17, y - 56, 34, 56, [17, 17, 0, 0]), "#5a3357", DK, 3); shape(b, ell(x + tuer * w * 0.22, y - 36, 9), null, "#6fbf7a", 5);
}
/** Dicke Schneehaube eines Hauses */
function haube(b, [x, y, w, h, dach]) {
  const l = x - w / 2, o = y - h, hell = x < M ? 1 : -1, u = 20, d = 24;
  shape(b, c => { c.moveTo(l - u, o + 12); c.quadraticCurveTo(l - u - 8, o - 6, l - u + 10, o - 14); c.lineTo(x - 12, o - dach - d * 0.7); c.quadraticCurveTo(x, o - dach - d - 2, x + 12, o - dach - d * 0.7); c.lineTo(l + w + u - 10, o - 14); c.quadraticCurveTo(l + w + u + 8, o - 6, l + w + u, o + 12); c.quadraticCurveTo(l + w + u - 12, o + 20, l + w + u - 18, o + 6); c.quadraticCurveTo(l + w - 6, o + 8, l + w - 12, o - 6); c.lineTo(x + 6, o - dach + 8); c.quadraticCurveTo(x, o - dach + 3, x - 6, o - dach + 8); c.lineTo(l + 12, o - 6); c.quadraticCurveTo(l + 6, o + 8, l - u + 18, o + 6); c.quadraticCurveTo(l - u + 12, o + 20, l - u, o + 12); c.closePath(); }, lin(b, o - dach - d, o + 14, [[0, "#ffffff"], [1, "#b9c9fa"]]), DK, 3);
  b.strokeStyle = "rgba(255,214,190,.9)"; b.lineWidth = 4; b.beginPath(); b.moveTo(hell > 0 ? x + 12 : x - 12, o - dach - d * 0.38); b.lineTo(hell > 0 ? l + w + 2 : l - 2, o - 10); b.stroke();
}
/** Kakaobude mit gestreiftem Vordach */
function bude(b, x, y) {
  const l = x - 88; shape(b, box(l + 8, y - 112, 160, 112, 3), "#7b4761", DK, 3); shape(b, box(l + 18, y - 88, 140, 50, 3), lin(b, y - 88, y - 38, [[0, "#ffe89c"], [1, "#ffb04c"]]), DK, 3); glow(b, x, y - 62, 120, "255,196,96", 0.5, 0.7); 
  for (const [dx, col] of [[-46, "#e8564f"], [-16, "#4f9fc9"], [16, "#f7f0dc"], [44, "#58b087"]]) { shape(b, ell(x + dx + 10, y - 51, 6), null, DK, 3); shape(b, box(x + dx - 9, y - 61, 18, 21, 4), col, DK, 3); }
  shape(b, box(l, y - 40, 176, 13, 4), "#b87055", DK, 3); b.fillStyle = "rgba(42,33,88,.35)"; for (let k = 1; k < 6; k++) b.fillRect(l + 8 + k * 27, y - 26, 3, 26);
  for (let k = 0; k < 7; k++) shape(b, c => { c.moveTo(l - 6 + k * 27, y - 118); c.lineTo(l + 21 + k * 27, y - 118); c.lineTo(l + 21 + k * 27, y - 92); c.quadraticCurveTo(l + 7.5 + k * 27, y - 74, l - 6 + k * 27, y - 92); c.closePath(); }, k % 2 ? "#f4ecf2" : "#dc4f5f", DK, 3.5);
  shape(b, c => { c.moveTo(l - 14, y - 114); c.quadraticCurveTo(l - 20, y - 136, l + 16, y - 140); c.quadraticCurveTo(x, y - 160, l + 164, y - 140); c.quadraticCurveTo(l + 200, y - 134, l + 190, y - 114); c.quadraticCurveTo(l + 150, y - 106, l + 130, y - 114); c.quadraticCurveTo(l + 88, y - 104, l + 50, y - 114); c.quadraticCurveTo(l + 20, y - 104, l - 14, y - 114); }, "#f1f5ff", DK, 3);
  // Schild: Becher mit Dampf
  shape(b, ell(x, y - 170, 25), "#5a3357", DK, 3); shape(b, ell(x + 11, y - 167, 6), null, "#ffe3b0", 3); shape(b, box(x - 13, y - 176, 23, 20, 5), "#ffe3b0", null); b.strokeStyle = "#ffe3b0"; b.lineWidth = 2.5; for (const d of [-6, 3]) { b.beginPath(); b.moveTo(x + d, y - 179); b.quadraticCurveTo(x + d + 5, y - 184, x + d, y - 189); b.stroke(); }
}
/** Eisbahn: kornblumenblau; Dorf, Baum und Schneemann spiegeln sich in welligen Streifen */
function eis(b, R, L) {
  const w = R.x1 - R.x0, T = b.getTransform(), hoch = 300, cv = document.createElement("canvas"); cv.width = Math.ceil(w * T.a); cv.height = Math.ceil(hoch * T.a);
  const c = cv.getContext("2d"), V = { x0: R.x0 + 60, x1: R.x1 - 60 }; c.drawImage(b.canvas, -(R.x0 * T.a + T.e), -((FT - hoch) * T.a + T.f));
  c.setTransform(T.a, 0, 0, T.a, -R.x0 * T.a, -(FT - hoch) * T.a); c.lineJoin = c.lineCap = "round"; HAEUSER.forEach(h => haube(c, h)); weihnachtsbaum(c); c.save(); c.translate(M, FT); if (R.y0 > -260) c.scale(0.8, KLEIN); c.translate(-M, -FT); blit(c, koerper()); blit(c, schalBild(), M, 160); blit(c, kopf(), M, 78); c.restore(); blit(c, bande(V, false));
  // klein und wieder groß: Konturen lösen sich auf, es bleiben weiche Farbflächen
  const kl = document.createElement("canvas"), f = 9 * T.a; kl.width = Math.ceil(cv.width / f); kl.height = Math.ceil(cv.height / f); const kc = kl.getContext("2d"); kc.imageSmoothingQuality = "high"; kc.drawImage(cv, 0, 0, kl.width, kl.height); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(kl, 0, 0, cv.width, cv.height);
  b.fillStyle = "#4d86d0"; b.fillRect(R.x0, FT, w, R.y1 - FT); L.pitch(b, R, "#4f8ad4", "#4983ce", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  b.save(); b.setTransform(1, 0, 0, 1, 0, 0); const px = Math.max(1, Math.round(1.8 * T.a)), y0 = Math.round(FT * T.a + T.f), n = Math.ceil(234 * T.a / px);   // ganze Pixel, sonst entstehen Streifen
  for (let k = 0; k < n; k++) { const u = k / n, q = u * 130; b.globalAlpha = 0.72 * (1 - u) ** 2; b.drawImage(cv, 0, (hoch - u * 299 - 2.3) * T.a, cv.width, 2.3 * T.a, R.x0 * T.a + T.e + Math.sin(q * 0.42 + Math.sin(q * 0.13) * 2) * (1.5 + u * 13) * T.a, y0 + k * px, cv.width, px); }
  b.restore();
  b.globalAlpha = 1; b.globalCompositeOperation = "screen"; glow(b, M, FT + 16, 980, "255,140,120", 0.34, 0.2);
  // warme Fensterlichter laufen lang übers Eis
  for (const [x, q] of LICHTX) { glow(b, x + (x - M) * 0.03, FT + 6, q * 1.7, "255,150,70", 0.85, 330 / (q * 1.7)); for (let k = 0; k < 9; k++) glow(b, x + (k % 2 ? 7 : -7) * (1 + k * 0.4) + (x - M) * k * 0.008, FT + 16 + k * 27, q * (1.5 + k * 0.04), "255,170,90", 0.42 * (1 - k / 10), 0.16); }
  b.globalCompositeOperation = "source-over";
  b.fillStyle = "rgba(225,240,255,.1)"; for (const [x, q] of [[250, 120], [430, 40], [1180, 150], [1390, 46], [1700, 90]]) { b.beginPath(); b.moveTo(x + 120, FT); b.lineTo(x + 120 + q * 0.8, FT); b.lineTo(x - 210 + q * 1.3, R.y1); b.lineTo(x - 210, R.y1); b.fill(); }
  b.fillStyle = lin(b, FT + 120, R.y1, [[0, "rgba(26,34,120,0)"], [1, "rgba(26,34,120,.42)"]]); b.fillRect(R.x0, FT + 120, w, R.y1 - FT - 120);
  // Kufenspuren: Bögen und Schleifen
  const r = rng(88); b.lineCap = "round"; for (let i = 0; i < 46; i++) { const x = r(R.x0, R.x1), y = r(FT + 26, R.y1), k = 0.45 + (y - FT) / 420, l = r(50, 190) * k, a = r(-0.5, 0.5); b.strokeStyle = `rgba(232,244,255,${r(0.16, 0.42)})`; b.lineWidth = r(1.4, 2.8); b.beginPath(); b.ellipse(x, y, l, l * r(0.12, 0.34), a * 0.3, r(0, 3), r(3.6, 5.4)); b.stroke(); if (i % 5 === 0) { b.beginPath(); b.ellipse(x + 7, y + 5, l, l * 0.2, a * 0.3, 0.4, 2.7); b.stroke(); } }
  b.restore();
  L.fieldLines(b, "rgba(255,255,255,.9)", R);
  const s = rng(5); b.fillStyle = "#dfe8ff"; b.beginPath(); b.moveTo(R.x0, FT - 4); b.lineTo(R.x0, FT + 7); for (let x = R.x0; x < R.x1; x += 46) b.quadraticCurveTo(x + 23, FT + s(6, 17), x + 46, FT + 5); b.lineTo(R.x1, FT - 4); b.fill();
  L.front(b, R, "", "#1b2a72", "", true);
}

// ---------- 3 Dorf je Bild ----------
const LICHT = { warm: "255,206,110", glut: "255,164,84", rot: "255,120,96", gruen: "130,232,170", blau: "130,200,255", s0: "255,130,50", s1: "60,220,245" };
const FARBEN = { kette: ["warm", "glut", "warm", "rot"], baum: ["warm", "rot", "gruen", "blau"] };
const birne = (b, x, y, art, r = 7) => { glow(b, x, y, r * 4.2, LICHT[art], 0.75); shape(b, ell(x, y, r), `rgb(${LICHT[art]})`, DK, 3); b.fillStyle = "rgba(255,255,255,.85)"; b.beginPath(); b.arc(x - 2, y - 2, r * 0.34, 0, TAU); b.fill(); };
const KETTEN = [[-420, 40, 96, 34, 96], [96, 34, 604, 66, 86], [1190, 66, 1654, 58, 34], [1670, 58, 2210, 40, 100]];   // x0, y0, x1, y1, Durchhang
const BIRNEN = KETTEN.flatMap(([x0, y0, x1, y1, h]) => Array.from({ length: 9 }, (_, i) => { const u = (i + 1) / 10; return [mix(x0, x1, u), mix(y0, y1, u) + 4 * h * u * (1 - u) + 8]; }));
const BAUM = Array.from({ length: 15 }, (_, i) => { const z = i < 3 ? 0 : i < 8 ? 1 : 2, u = (i - [0, 3, 8][z]) / [2, 4, 6][z] - 0.5; return [1662 + u * [66, 124, 176][z], [146, 214, 290][z] - Math.abs(u) * 14 + (1 - 4 * u * u) * 8]; });
/** Leuchtende Birnen in zwei Gruppen vorgezeichnet: je Bild nur zwei Kopien, die gegenläufig atmen */
const LAMPEN = { kette: [BIRNEN, -440, 40, W + 440, 200], baum: [BAUM, 1540, 110, 1786, 324], schal: [Array.from({ length: 9 }, (_, i) => { const u = (i + 0.5) / 9; return [mix(-158, 158, u), -8 + 136 * u * (1 - u)]; }), -200, -50, 200, 70] };
const lichter = (name, art, gr) => { const [pkt, x0, y0, x1, y1] = LAMPEN[name]; return layer(`wd-${name}-${art}-${gr}`, x0, y0, x1, y1, b => pkt.forEach(([x, y], i) => { if (i % 2 === gr) birne(b, x, y, art === "bunt" ? FARBEN[name][(i >> 1) % 4] : art, name === "kette" ? 5 : 7); })); };
const atmen = (c, s, name, art) => { for (const gr of [0, 1]) { c.globalAlpha = s.goalT < JUBEL ? 0.7 + 0.3 * Math.sin(s.goalT * 6.6 + gr * Math.PI) : 0.76 + 0.24 * Math.sin(s.t * 1.8 + gr * Math.PI); blit(c, lichter(name, art, gr)); } c.globalAlpha = 1; };
const masten = zu => layer("wd-masten" + +zu, -440, 6, W + 440, 326, b => {
  if (zu) HAEUSER.forEach(h => haube(b, h));
  b.strokeStyle = DK; b.lineWidth = 2.5; b.beginPath(); for (const [x0, y0, x1, y1, h] of KETTEN) { b.moveTo(x0, y0); b.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 2 * h, x1, y1); } b.stroke();
  for (const x of [96, 604, 1190]) { shape(b, box(x - 6, 30, 12, 292, 3), "#8a6cab", DK, 3); shape(b, c2 => { c2.moveTo(x - 13, 34); c2.quadraticCurveTo(x, 10, x + 13, 34); c2.closePath(); }, "#f1f5ff", DK, 4); }
  for (const [x, y] of BIRNEN) shape(b, ell(x, y, 4.5), "#5b4a8c", DK, 2.5); weihnachtsbaum(b);
});
function weihnachtsbaum(b) { tanne(b, 1662, 316, 1.72, "#46928f"); shape(b, box(1626, 296, 72, 28, 4), "#8c5468", DK, 4); }
const fensterlicht = (c, x, y, a) => { c.globalAlpha = a; blit(c, layer("wd-fensterlicht", -80, -80, 80, 80, b => glow(b, 0, 0, 80, "255,214,120", 0.9)), x, y); c.globalAlpha = 1; };
function stern(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(r / 24, r / 24); blit(c, layer("wd-stern", -80, -80, 80, 80, b => { glow(b, 0, 0, 80, "255,214,120", 0.8); shape(b, poly(Array.from({ length: 10 }, (_, i) => { const w = i / 10 * TAU - Math.PI / 2, q = i % 2 ? 12 : 24; return [Math.cos(w) * q, Math.sin(w) * q]; })), "#ffdd63", L5, 4); })); c.restore(); }
/** Schneehauben: beim Tor rutschen beide Hälften ab, ab 3,6 s schneit es wieder zu */
const hauben = i => layer("wd-haube" + i, HAEUSER[i][0] - 130, HAEUSER[i][1] - HAEUSER[i][3] - HAEUSER[i][4] - 34, HAEUSER[i][0] + 130, HAEUSER[i][1] - HAEUSER[i][3] + 30, b => haube(b, HAEUSER[i]));
function daecher(c, g) {
  HAEUSER.forEach(([x, y, w, h, dach], i) => {
    const l = hauben(i), u = g - 0.1 * i, o = y - h, len = Math.hypot(w / 2, dach);
    if (u <= 0) return blit(c, l);
    if (u > 3.6) { c.globalAlpha = smooth((u - 3.6) / 2.2); blit(c, l); c.globalAlpha = 1; }
    for (const d of [-1, 1]) {
      const q = u * u * 190, dx = d * w / 2 / len, dy = dach / len;
      if (u < 0.85) { c.globalAlpha = 1 - smooth((u - 0.45) / 0.4); c.drawImage(l.cv, d < 0 ? 0 : l.cv.width / 2, 0, l.cv.width / 2, l.cv.height, l.x0 + (d < 0 ? 0 : l.w / 2) + dx * q, l.y0 + dy * q, l.w / 2, l.h); c.globalAlpha = 1; }
      for (let k = 0; k < 4; k++) { const v = u - 0.3 - k * 0.1, X = x + d * (w / 2 + 14 - k * 9 + v * 40), Y = o + 10 + v * v * 430; if (v > 0 && Y < 300) shape(c, ell(X, Y, 17 - k * 2, 14 - k * 2), "#f4f7ff", L5, 3.5); }
      const X = x + d * (w / 2 + 24); if (u > 0.85) { const k = feder((u - 0.85) / 0.3) * (1 - smooth((u - 4.2) / 1.2)); if (k > 0.02) { c.save(); c.translate(X, 298); c.scale(0.9 * k, 0.8 * k); blit(c, schneehut()); c.restore(); } }
      if (u > 0.8 && u < 2.2) { const v = (u - 0.8) / 1.4; c.fillStyle = `rgba(244,247,255,${0.85 * (1 - v)})`; c.beginPath(); for (let k = -2; k <= 2; k++) { const R = (19 - Math.abs(k) * 3) * (1 + v * 1.5), Q = X + k * (16 + v * 34), Y = 286 - v * (34 - k * k * 5); c.moveTo(Q + R, Y); c.arc(Q, Y, R, 0, TAU); } c.fill(); }
    }
  });
}
const bewohner = i => layer("wd-bewohner" + i, -18, -26, 18, 16, b => { const [haut, muetze] = [["#f0c39a", "#e2647a"], ["#9a6246", "#4fb59f"], ["#d79a6b", "#5f8fe0"]][i];
  for (const d of [-1, 1]) shape(b, ell(d * 12, -6, 4.5), haut, DK, 2.5); shape(b, ell(0, 14, 13, 12), muetze, DK, 3); shape(b, ell(0, -3, 10.5, 10), haut, DK, 3); shape(b, c => { c.moveTo(-11, -6); c.quadraticCurveTo(-9, -19, 0, -19); c.quadraticCurveTo(9, -19, 11, -6); c.closePath(); }, muetze, DK, 3); shape(b, ell(0, -20, 4), "#fff", DK, 2.5);
  b.fillStyle = DK; b.beginPath(); b.arc(-4, -2, 1.7, 0, TAU); b.arc(4, -2, 1.7, 0, TAU); b.fill(); shape(b, ell(0, 3, 3, 2.6), "#7c2850", null); });
/** Fläche mit warmem Licht nur auf der Seite der Laternen (d = 1: von links) */
function warm(b, path, fill, d = 1, line = L5, lw = 4, licht = 9) { shape(b, path, fill, null); inside(b, path, () => { b.save(); b.translate(d * licht * 0.42, licht * 0.3); b.strokeStyle = "rgba(255,214,150,.85)"; b.lineWidth = licht; b.beginPath(); path(b); b.stroke(); b.restore(); }); shape(b, path, null, line, lw); }
/** Schneemütze: liegt nach dem Tor auf Bande und Pinguin und auf Köpfen, die im Haufen stecken */
const schneehut = () => layer("wd-schneehut", -52, -40, 52, 20, b => shape(b, c => { c.moveTo(-46, 8); c.quadraticCurveTo(-46, -10, -28, -14); c.quadraticCurveTo(-16, -36, 4, -31); c.quadraticCurveTo(24, -34, 30, -14); c.quadraticCurveTo(47, -8, 46, 8); c.quadraticCurveTo(38, 17, 28, 8); c.quadraticCurveTo(16, 19, 2, 9); c.quadraticCurveTo(-12, 18, -24, 8); c.quadraticCurveTo(-36, 17, -46, 8); }, lin(b, -32, 14, [[0, "#ffffff"], [0.55, "#eef4ff"], [1, "#b9cdfc"]]), INK, 5));
/** Zuschauer hinter der Bande (y = 0 ist ihre Kante): schauen dem Ball nach, beim Tor (froh) Arme hoch und Augenbögen. Platz, Art, Licht von, Augen [Abstand, Höhe] */
const PUBLIKUM = [[214, "pinguin", 1, 9, -52], [414, "fuchs", 1, 11, -50], [1368, "hase", 1, 10, -47], [1572, "pingu", -1, 9, -52]];
const PFOTE = { pinguin: "#46549e", pingu: "#46549e", fuchs: "#f28a45", hase: "#efe8fa" };
const tier = (art, froh, d) => layer(`wd-${art}-${+froh}`, -56, -128, 56, 18, b => {
  const F = PFOTE[art], pingu = art[0] === "p", [stoff, muetze] = { pinguin: ["#ffc44d", "#3fa7c4"], pingu: ["#59b98a", "#e2566c"], fuchs: ["#4fa58f"], hase: ["#e2647a", "#7fc6f5"] }[art];
  if (art === "fuchs") { warm(b, ell(32, -14, 13, 27, 0.5), F, d); shape(b, ell(41, -34, 8, 10, 0.5), "#fff2e2", null); }
  if (froh) for (const e of [-1, 1]) { warm(b, ell(e * 32, -46, 8.5, 21, e * 0.55), pingu ? F : stoff, d, L5, 4, 6); if (!pingu) shape(b, ell(e * 40, -62, 9), F, L5, 3.5); }
  if (pingu) {
    warm(b, ell(0, -28, 29, 42), F, d); b.fillStyle = "#f6f3ff"; b.beginPath(); b.ellipse(-9, -48, 12, 13, 0, 0, TAU); b.ellipse(9, -48, 12, 13, 0, 0, TAU); b.fill(); b.beginPath(); b.ellipse(0, -8, 20, 26, 0, 0, TAU); b.fill();
    if (art === "pinguin") { warm(b, c => { c.moveTo(-27, -60); c.quadraticCurveTo(-24, -88, 0, -88); c.quadraticCurveTo(24, -88, 27, -60); c.quadraticCurveTo(0, -70, -27, -60); }, muetze, d, L5, 4, 7); shape(b, ell(0, -90, 8), "#fff", L5, 3.5); }
    else { b.lineWidth = 11; b.strokeStyle = L5; b.beginPath(); b.arc(0, -46, 31, Math.PI + 0.25, TAU - 0.25); b.stroke(); b.lineWidth = 5; b.strokeStyle = muetze; b.stroke(); for (const e of [-1, 1]) shape(b, ell(e * 30, -47, 9, 11), muetze, L5, 3.5); }
    shape(b, box(-28, -31, 56, 12, 6), stoff, L5, 3.5); shape(b, box(art === "pinguin" ? 8 : -20, -27, 12, 25, 5), stoff, L5, 3.5); shape(b, froh ? poly([[-9, -47], [9, -47], [0, -32]]) : poly([[-8, -45], [8, -45], [0, -36]]), "#ffb03f", L5, 3);
  } else {
    warm(b, ell(0, 0, 27, 36), stoff, d);
    for (const e of [-1, 1]) if (art === "fuchs") { warm(b, poly([[e * 7, -70], [e * 25, -96], [e * 31, -58]]), F, d, L5, 4, 7); shape(b, poly([[e * 14, -70], [e * 23, -83], [e * 25, -64]]), "#8a3f52", null); }
      else { b.save(); b.translate(e * 11, -64); b.rotate(e * (froh ? 0.32 : e > 0 ? 0.5 : 0.08)); warm(b, ell(0, -26, 9, 28), F, d, L5, 4, 7); shape(b, ell(0, -24, 4, 18), "#ffafc0", null); b.restore(); }
    warm(b, ell(0, -48, art === "fuchs" ? 32 : 28, 25), F, d); b.fillStyle = "#fff6ec"; b.beginPath(); b.ellipse(-10, -37, 13, 10, 0.3, 0, TAU); b.ellipse(10, -37, 13, 10, -0.3, 0, TAU); b.fill();
    if (froh) shape(b, c => { c.moveTo(-8, -35); c.lineTo(8, -35); c.quadraticCurveTo(6, -23, 0, -23); c.quadraticCurveTo(-6, -23, -8, -35); }, "#7c2850", L5, 3); else { b.strokeStyle = L5; b.lineWidth = 3; b.beginPath(); b.arc(-4, -36, 4, 0.2, Math.PI - 0.4); b.moveTo(8, -35); b.arc(4, -36, 4, 0.4, Math.PI - 0.2); b.stroke(); }
    shape(b, ell(0, -41, art === "fuchs" ? 5.5 : 4.5, 4), art === "fuchs" ? L5 : "#ff8fa3", null); shape(b, box(-25, -25, 50, 11, 5), art === "fuchs" ? "#ffd267" : muetze, L5, 3.5);
  }
  b.fillStyle = "rgba(255,120,140,.5)"; for (const e of [-1, 1]) { b.beginPath(); b.ellipse(e * 20, -40, 6, 4, 0, 0, TAU); b.fill(); }
  if (froh) { const [, , , ax, ay] = PUBLIKUM.find(q => q[1] === art); b.strokeStyle = L5; b.lineWidth = 4; b.beginPath(); for (const e of [-1, 1]) { b.moveTo(e * ax - 6, ay + 2); b.arc(e * ax, ay + 2, 6, Math.PI, TAU); } b.stroke(); }
});
/** Pfoten und Flügel auf der Bande, der Fuchs wärmt sich an einer Tasse */
function pfoten(b, art) {
  const F = PFOTE[art];
  if (art === "fuchs") { shape(b, box(-18, -21, 36, 32, 7), "#5fb4e6", L5, 4); b.fillStyle = "#fff"; for (let i = -1; i <= 1; i++) { b.beginPath(); b.arc(i * 8, -4 + (i ? 0 : 3), 2.6, 0, TAU); b.fill(); } shape(b, ell(0, -20, 15, 4), "#7a4638", L5, 3); }
  for (const e of [-1, 1]) if (F === PFOTE.pinguin) shape(b, ell(e * 27, -2, 9, 16, e * -0.5), F, L5, 4); else { const x = e * (art === "fuchs" ? 19 : 21); shape(b, ell(x, art === "fuchs" ? 0 : 3, 11, 9), F, L5, 4); b.lineWidth = 2.5; b.beginPath(); b.moveTo(x - 3, 5); b.lineTo(x - 3, 10); b.moveTo(x + 4, 5); b.lineTo(x + 4, 10); b.stroke(); }
}
const dampf = (c, t) => { for (const o of [0, 0.5]) { const q = (t * 0.35 + o) % 1, r = 7 + q * 10; c.globalAlpha = 0.8 * Math.sin(q * Math.PI); c.drawImage(rauch().cv, PUBLIKUM[1][0] + Math.sin(q * 5) * 6 - r, 264 - q * 36 - r, r * 2, r * 2); } c.globalAlpha = 1; };
function publikum(c, s) {
  const { t, goalT: g } = s, j = jubel(g), b = s.st.b, froh = j > 0.4;
  PUBLIKUM.forEach(([x, art, d, ax, ay], i) => {
    const h = s.calm ? 0 : Math.abs(Math.sin(g * 6 + i * 0.8)) * j; c.save(); c.translate(x, 298 - h * 24); c.scale(1.4 - h * 0.05, 1.4 + h * 0.08);
    if (!s.calm) c.rotate(Math.sin(t * 1.6 + i * 2) * 0.035 + Math.sin(g * 6 + i) * 0.1 * j); blit(c, tier(art, froh, d));
    if (!froh) blit(c, layer("wd-augen" + ax, -20, -8, 20, 8, z => { for (const e of [-1, 1]) { shape(z, ell(e * ax, 0, 4.2, 5), L5, null); shape(z, ell(e * ax + 1.4, -2, 1.5), "#fff", null); } }), clamp((b.x - x) / 200, -1, 1) * 3, ay + clamp((b.y - 230) / 200, -1, 1) * 2.5);
    // Dachlawine: Der erste Pinguin bekommt eine Ladung auf den Kopf und schüttelt sie später ab
    if (i === 0 && g > 0.55 && g < 4.4 && !s.calm) { const k = smooth((g - 0.55) / 0.4), ab = smooth((g - 3.7) / 0.7); c.globalAlpha = 1 - ab; c.translate(ab * 46, mix(-190, -84, k * k) + ab * 60); c.rotate(ab); blit(c, schneehut()); c.globalAlpha = 1; }
    c.restore();
  });
}
const bande = (V, pf) => layer("wd-bande" + +pf, V.x0 - 60, 262, V.x1 + 60, FT + 6, b => {
  const a = V.x0 - 60, e = V.x1 + 60; b.fillStyle = "#6b5bb8"; b.fillRect(a, 298, e - a, FT - 298); b.fillStyle = "rgba(255,255,255,.12)"; for (let x = Math.floor(a / 140) * 140; x < e; x += 280) b.fillRect(x, 298, 140, 32); b.fillStyle = "#4e4196"; b.fillRect(a, 321, e - a, 9);
  b.fillStyle = L5; for (let x = Math.floor(a / 140) * 140; x < e; x += 140) b.fillRect(x - 2, 298, 4, 32); b.fillRect(a, FT - 1, e - a, 4);
  shape(b, c => { const r = rng(44); c.moveTo(a, 302); c.lineTo(a, 294); for (let x = a; x < e; x += 70) c.quadraticCurveTo(x + 35, 294 - r(5, 13), x + 70, 294); c.lineTo(e, 302); for (let x = e; x > a; x -= 35) c.quadraticCurveTo(x - 17, 302 + r(3, 11), x - 35, 302); c.closePath(); }, "#f1f5ff", L5, 4);
  if (pf) for (const [x, art] of PUBLIKUM) { b.save(); b.translate(x, 298); b.scale(1.4, 1.4); pfoten(b, art); b.restore(); }
});
const gondel = () => layer("wd-gondel", -26, -4, 26, 54, b => { shape(b, box(-2, 0, 4, 18, 1), DK, null); shape(b, box(-20, 17, 40, 32, 9), "#c97fb4", DK, 4); shape(b, box(-13, 23, 26, 12, 3), "#ffdf8a", DK, 3); });
const rauch = () => layer("wd-rauch", -26, -26, 26, 26, b => { b.fillStyle = "rgba(236,226,250,.55)"; b.beginPath(); b.arc(0, 0, 25, 0, TAU); b.fill(); });
/** Feuerwerk: wenige große Schneeflocken aus Licht, die weich aufblühen und herabsinken */
const blume = gold => layer("wd-blume" + gold, -170, -170, 170, 170, b => {
  const [f, hell] = gold ? ["255,200,90", "#fff0b8"] : ["80,226,224", "#dcfffb"]; glow(b, 0, 0, 168, f, 0.6);
  for (const [w, col] of [[15, `rgba(${f},.55)`], [7, hell]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, C = Math.cos(a), S = Math.sin(a), P = (q, z) => [C * q - S * z, S * q + C * z]; b.moveTo(...P(26, 0)); b.lineTo(...P(116, 0)); for (const [q, l] of [[56, 22], [84, 28]]) { b.moveTo(...P(q + l, -l)); b.lineTo(...P(q, 0)); b.lineTo(...P(q + l, l)); } } b.stroke(); }
  b.fillStyle = hell; b.beginPath(); b.arc(0, 0, 11, 0, TAU); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * 136, y = Math.sin(a) * 136; b.moveTo(x + 7, y); b.arc(x, y, 7, 0, TAU); } b.fill();
});
function feuerwerk(c, g, V) {
  [[268, 172, 0.1, 1, 1], [1392, 236, 0.5, 0, 1.05], [1440, 150, 2.3, 1, 0.95], [300, 250, 2.6, 0, 0.9]].forEach(([x, y, t0, gold, k], i) => { const e = (g - t0) / 2.5; if (e < 0 || e > 1) return; const q = k * (0.15 + 0.85 * (1 - (1 - e) ** 3)); c.save(); c.globalAlpha = smooth(e / 0.16) * (1 - smooth((e - 0.55) / 0.45)); c.translate(x, V.y0 + y + e * e * 40); c.rotate(i + e * 0.25); c.scale(q, q); blit(c, blume(gold)); c.restore(); });
}

// ---------- 4 Schneemann ----------
/** Kopf, Blick und Laune dieses Bildes */
function lage(s) {
  const { t, V, goalT: g } = s, e = enge(V), ph = phase(t), hoch = jubel(g), F = faenger(s), halt = F.find(o => haelt(o, t)), b = s.st.b, wippt = s.calm ? 0 : 1;
  const zk = mix(1, KLEIN, e), y0 = mix(68, 159, e), wach = Math.max(hoch, wachheit(ph.p)), rein = smooth((ph.p - WARN - 0.1) / 0.6) * (1 - smooth((ph.p - (F[0] ? schluss(F[0], t, ph.p) : ENDE)) / 0.35)) * (1 - hoch);
  const zur = F.length === 1 && F[0].t === "faust" ? -ph.hand * rein * mix(64, 164, e) : 0;                 // linst am Fäustling vorbei
  const nah = clamp(1.35 - Math.hypot(b.x - M - zur, (b.y - y0) * 1.1) / 330, 0, 1) * (1 - hoch), lx = halt ? halt.d : clamp((b.x - M - zur) / 560, -1, 1), ly = halt ? 0.3 : clamp((b.y - y0 - 80) / 330, -1, 1);
  const hops = Math.abs(Math.sin(g * 6)) * hoch * wippt;
  return { e, zk, ph, hoch, wach, halt, nah, lx: lx * Math.max(wach, nah * 0.7), ly: mix(0.7, ly, Math.max(wach, nah)), hops, x: M + lx * 16 * wach + zur, y: y0 + (1 - wach) * 9 - (hoch * 12 + hops * 10) * mix(1, 0.1, e) + Math.sin(t * 1.5) * (1 + 2 * (1 - wach)) * wippt, zur, dreh: lx * 0.05 * wach + zur * mix(0.0016, 0.0005, e) + (1 - wach) * 0.07 + Math.sin(g * 6) * hoch * 0.08 * wippt };
}
const koerper = () => layer("wd-koerper", M - 330, 110, M + 330, FT + 4, b => {
  const p = c => { c.moveTo(M - 300, FT + 20); c.bezierCurveTo(M - 306, 190, M - 190, 128, M, 128); c.bezierCurveTo(M + 190, 128, M + 306, 190, M + 300, FT + 20); c.closePath(); };
  shape(b, p, lin(b, 130, FT, [[0, "#f4f7ff"], [0.5, "#d6e1ff"], [1, "#a3b5f0"]]), L5, 8);
  inside(b, p, () => {
    // Schatten unter Kopf und Schal, zum Boden hin kühler
    b.fillStyle = "rgba(92,100,204,.36)"; b.beginPath(); b.ellipse(M, 176, 196, 78, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(92,112,214,.2)"; b.beginPath(); b.ellipse(M, 338, 270, 50, 0, 0, TAU); b.fill();
    // warmes Randlicht vom Himmel
    b.lineWidth = 26; b.strokeStyle = "rgba(255,178,150,.6)"; const rand = () => { b.beginPath(); b.moveTo(M - 290, FT); b.bezierCurveTo(M - 294, 196, M - 186, 139, M - 90, 137); b.moveTo(M + 90, 137); b.bezierCurveTo(M + 186, 139, M + 294, 196, M + 290, FT); b.stroke(); }; rand(); b.lineWidth = 12; b.strokeStyle = "rgba(255,232,204,.95)"; rand();
    b.fillStyle = "rgba(255,255,255,.62)"; for (const [x, y, rx, ry, a] of [[M - 196, 218, 40, 11, -0.72], [M - 236, 262, 13, 7, -0.8], [M + 184, 206, 26, 8, 0.7]]) { b.beginPath(); b.ellipse(x, y, rx, ry, a, 0, TAU); b.fill(); }
  });
  // Knöpfe: Kohle und Lebkuchen
  shape(b, ell(M, 236, 12, 11), "#5b5aa0", L5, 4.5); b.fillStyle = "rgba(255,255,255,.45)"; b.beginPath(); b.ellipse(M - 4, 232, 4, 2.6, -0.6, 0, TAU); b.fill();
  shape(b, c => { c.moveTo(M, 293); c.bezierCurveTo(M - 34, 270, M - 17, 247, M, 261); c.bezierCurveTo(M + 17, 247, M + 34, 270, M, 293); }, "#c07a45", L5, 5); b.fillStyle = "#fff3e0"; for (const [x, y] of [[-9, 265], [9, 265], [0, 281], [0, 270]]) { b.beginPath(); b.arc(M + x, y, 2.4, 0, TAU); b.fill(); }
});
const kopf = () => layer("wd-kopf", -170, -140, 170, 140, b => {
  const p = ell(0, 0, 152, 120); shape(b, p, lin(b, -120, 120, [[0, "#f4f7ff"], [0.5, "#cfdbfd"], [1, "#97abea"]]), L5, 7);
  inside(b, p, () => {
    b.fillStyle = "rgba(92,100,200,.26)"; b.beginPath(); b.ellipse(0, 0, 152, 120, 0, 0, TAU); b.ellipse(-4, -26, 158, 118, 0, 0, TAU, true); b.fill("evenodd"); b.fillStyle = "rgba(78,82,186,.3)"; b.beginPath(); b.ellipse(-6, -112, 116, 34, 0, 0, TAU); b.fill();
    for (const [w, col] of [[24, "rgba(255,178,150,.6)"], [11, "rgba(255,234,208,.95)"]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.ellipse(0, 0, 144, 112, 0, -0.95, 0.6); b.stroke(); b.beginPath(); b.ellipse(0, 0, 144, 112, 0, Math.PI - 0.6, Math.PI + 0.95); b.stroke(); }
    b.fillStyle = "rgba(255,255,255,.8)"; b.beginPath(); b.ellipse(-94, -50, 26, 10, -0.8, 0, TAU); b.fill();
  });
});
/** Flacher, verbeulter Hut mit Schnalle; auf der Krempe wohnt ein Rotkehlchen */
const hut = () => layer("wd-hut", -140, -104, 140, 40, b => {
  const p = c => { c.moveTo(-82, 6); c.quadraticCurveTo(-76, -34, -84, -62); c.quadraticCurveTo(0, -78, 86, -58); c.quadraticCurveTo(76, -30, 84, 6); c.closePath(); };
  shape(b, p, linX(b, -84, 84, [[0, "#6a55b2"], [0.4, "#4e4092"], [1, "#372c70"]]), L5, 6); inside(b, p, () => { b.fillStyle = "#e2475a"; b.fillRect(-90, -24, 180, 22); b.fillStyle = "rgba(255,255,255,.22)"; b.fillRect(-90, -24, 180, 6); b.fillStyle = "rgba(255,255,255,.18)"; b.beginPath(); b.ellipse(-62, -44, 7, 16, 0, 0, TAU); b.fill(); });
  shape(b, c => { c.moveTo(-130, 6); c.quadraticCurveTo(-132, -10, -110, -8); c.quadraticCurveTo(0, 8, 110, -8); c.quadraticCurveTo(132, -10, 130, 6); c.quadraticCurveTo(0, 36, -130, 6); }, "#43377f", L5, 6);
  shape(b, c => { c.moveTo(-93, -58); c.quadraticCurveTo(-88, -80, -50, -80); c.quadraticCurveTo(0, -96, 52, -78); c.quadraticCurveTo(94, -76, 92, -56); c.quadraticCurveTo(66, -48, 48, -61); c.quadraticCurveTo(16, -53, 0, -63); c.quadraticCurveTo(-34, -49, -54, -61); c.quadraticCurveTo(-74, -46, -93, -58); }, "#f4f7ff", L5, 5);
  shape(b, ell(34, -30, 19), "#ffcf62", L5, 5); shape(b, box(18, -9, 32, 6, 3), "#b87055", L5, 3);
});
/** Rotkehlchen: sitzt (flug < 0) oder fliegt mit ausgebreiteten Flügeln (flug 0..1: Flügelschlag); d = Blickrichtung */
function vogel(c, x, y, k, flug, d) {
  c.save(); c.translate(x, y); c.scale(k * d, k); const fl = (h, col, dx) => shape(c, p => { p.moveTo(dx + 5, -4); p.quadraticCurveTo(dx + 4, -14 - h * 0.7, dx - 14, -8 - h); p.quadraticCurveTo(dx - 15, -4 - h * 0.6, dx - 21, -2 - h * 0.55); p.quadraticCurveTo(dx - 16, 0 - h * 0.2, dx - 15, 5); p.closePath(); }, col, L5, 3), h = 34 * flug - 6;
  if (flug < 0) { c.strokeStyle = L5; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, 14); c.lineTo(-3, 22); c.moveTo(5, 14); c.lineTo(5, 22); c.stroke(); } else fl(h, "#8d6480", 9);
  shape(c, poly([[-11, 0], [-31, flug < 0 ? 9 : -5], [-29, flug < 0 ? 16 : 6], [-9, 10]]), "#8d6480", L5, 3); shape(c, ell(0, 2, 18, 15.5), "#b08a92", L5, 3.5); shape(c, ell(6.5, 4.5, 11, 10.5), "#ff4d33", null); shape(c, ell(3, 11, 8, 4), "#fff0e2", null);
  shape(c, poly([[17, -4], [28, 1], [17, 4]]), "#ffc94f", L5, 2.5); shape(c, ell(9, -5, 3.2), L5, null); shape(c, ell(10, -6, 1.1), "#fff", null);
  if (flug < 0) shape(c, ell(-6, 4, 10, 6.5, 0.35), "#8d6480", L5, 2.5); else fl(h, "#a87c90", 0); c.restore();
}
const schalBild = () => layer("wd-schal", -200, -30, 200, 96, b => {
  const p = c => { c.moveTo(-168, -22); c.quadraticCurveTo(0, 46, 168, -22); c.quadraticCurveTo(184, 0, 166, 16); c.quadraticCurveTo(0, 86, -166, 16); c.quadraticCurveTo(-184, 0, -168, -22); };
  shape(b, p, "#d8455c", L5, 6); inside(b, p, () => { b.fillStyle = "#f2a24c"; for (let i = -4; i <= 4; i++) { b.save(); b.translate(i * 44, 28 - i * i * 2.4); b.rotate(-i * 0.09); b.fillRect(-7, -40, 14, 84); b.restore(); } b.fillStyle = "rgba(60,16,80,.24)"; b.beginPath(); b.moveTo(-200, 8); b.quadraticCurveTo(0, 78, 200, 8); b.lineTo(200, 96); b.lineTo(-200, 96); b.fill(); b.strokeStyle = "rgba(255,220,200,.4)"; b.lineWidth = 5; b.beginPath(); b.moveTo(-166, -16); b.quadraticCurveTo(0, 52, 166, -16); b.stroke(); });
});
function schal(c, s, k, an, sf) { // Strickschal mit Lämpchen, das lose Ende weht
  const w = Math.sin(s.t * 1.7) * 8 - k.hoch * 20, x = 118, e = c2 => { c2.moveTo(x - 24, 18); c2.quadraticCurveTo(x - 20 + w * 0.3, 62, x - 30 + w, 100); c2.lineTo(x + 22 + w, 104); c2.quadraticCurveTo(x + 32 + w * 0.3, 58, x + 24, 10); c2.closePath(); };
  blit(c, schalBild()); shape(c, e, "#d8455c", L5, 5); c.strokeStyle = "#f2a24c"; c.lineWidth = 11; c.lineCap = "butt"; c.beginPath(); c.moveTo(x - 23 + w * 0.6, 75); c.lineTo(x + 25 + w * 0.6, 78); c.stroke(); c.lineCap = "round";
  c.strokeStyle = L5; c.lineWidth = 9; c.beginPath(); for (const q of [-24, -9, 6, 18]) { c.moveTo(x + q + w, 104); c.lineTo(x + q + w * 1.2, 114); } c.stroke(); c.strokeStyle = "#f2a24c"; c.lineWidth = 4; c.stroke();
  atmen(c, s, "schal", an ? sf : "warm");
}
function gesicht(c, s, k) {
  const { t } = s, dx = k.lx * 34, dy = k.ly * 13, froh = k.hoch > 0.15, blinzelt = k.wach > 0.9 && t % 4.3 > 4.16;
  c.fillStyle = "rgba(255,122,146,.62)"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 92 + dx * 0.8, 28 + dy, 24, 15, 0, 0, TAU); c.fill(); }
  c.lineCap = "round"; const spaeher = s.st.b.x < k.x ? -1 : 1;                                                 // dösend linst nur das Auge auf der Seite des Balls
  for (const d of [-1, 1]) {
    const x = d * 54 + dx, y = -14 + dy, off = blinzelt ? 0 : Math.max(k.wach, d === spaeher ? smooth(k.nah * 2.4) * 0.8 : 0); c.strokeStyle = L5;
    if (froh || off < 0.2) { c.lineWidth = 11; c.beginPath(); if (froh) c.arc(x, y + 12, 21, Math.PI + 0.25, TAU - 0.25); else c.arc(x, y - 8, 21, 0.35, Math.PI - 0.35); c.stroke(); }
    else { const q = 1 + 0.14 * (k.halt ? 1 : k.nah); shape(c, ell(x, y, 22 * q, 27 * q * off), L5, null); shape(c, ell(x + 6 + k.lx * 6, y + (k.ly * 4 - 9) * off, 8.5 * q, 8.5 * q * off), "#fff", null); shape(c, ell(x - 6 + k.lx * 5, y + 10 * off, 4, 4 * off), "rgba(255,255,255,.75)", null); }
    const hb = froh ? -18 : mix(6, -6, k.wach) - k.nah * 13 * k.wach; c.lineWidth = 9; c.strokeStyle = "#6a3f55"; c.beginPath(); c.moveTo(x - 20, y - 40 + hb - d * 4); c.quadraticCurveTo(x, y - 48 + hb, x + 20, y - 40 + hb + d * 4); c.stroke();   // Brauen aus Zweigen
  }
  const mx = dx * 0.9, my = 50 + dy * 0.8, staunt = k.wach > 0.6 && (k.halt || k.nah > 0.45);
  if (froh) { const p = q => { q.moveTo(mx - 46, my - 8); q.quadraticCurveTo(mx, my + 4, mx + 46, my - 8); q.bezierCurveTo(mx + 42, my + 52, mx - 42, my + 52, mx - 46, my - 8); q.closePath(); }; shape(c, p, "#7c2850", L5, 6); shape(c, ell(mx, my + 25, 19, 9), "#ff7f8f", null); }
  else if (staunt || k.wach < 0.4) shape(c, ell(mx, my + 14, staunt ? 14 : 8 + Math.sin(t * 1.5) * 2, staunt ? 14 : 7), "#7c2850", L5, 5);
  else { c.fillStyle = L5; c.beginPath(); for (let i = -3; i <= 3; i++) { const X = mx + i * 14, Y = my + 18 - i * i * 2.3, r = 6 - Math.abs(i) * 0.5; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.fill(); }
  // Möhre zeigt zum Ball
  const nx = dx * 1.12, ny = 14 + dy, vx = k.lx * 74 + 6, vy = 10 + k.ly * 26, len = Math.hypot(vx, vy); c.save(); c.translate(nx, ny); c.rotate(Math.atan2(vy, vx)); c.scale(Math.max(0.45, len / 66), 1);
  blit(c, layer("wd-moehre", -26, -26, 82, 26, b => { const n = q => { q.moveTo(0, -19); q.quadraticCurveTo(-23, 0, 0, 19); q.quadraticCurveTo(62, 10, 72, 0); q.quadraticCurveTo(62, -8, 0, -19); q.closePath(); }; shape(b, n, "#ff8a3d", L5, 5.5); inside(b, n, () => { b.fillStyle = "rgba(255,214,130,.7)"; b.beginPath(); b.ellipse(16, -9, 30, 5, 0.1, 0, TAU); b.fill(); b.strokeStyle = "rgba(176,66,40,.8)"; b.lineWidth = 3.5; b.beginPath(); b.moveTo(18, 14); b.lineTo(20, 4); b.moveTo(38, 10); b.lineTo(39, 2); b.stroke(); }); })); c.restore();
}
const zett = () => layer("wd-zett", -33, -33, 33, 33, b => { b.beginPath(); b.moveTo(-17, -18); b.quadraticCurveTo(0, -23, 17, -18); b.quadraticCurveTo(4, 2, -18, 18); b.quadraticCurveTo(2, 14, 19, 19); b.lineWidth = 17; b.strokeStyle = "#5a55b4"; b.stroke(); b.lineWidth = 9.5; b.strokeStyle = "#e2f3ff"; b.stroke(); });
function schneemann(c, s, k, an, sf) {
  const { t, goalT: g } = s;
  c.save(); c.translate(M, FT); c.scale(mix(1, 0.8, k.e) + k.hops * 0.015, mix(1, KLEIN, k.e) + (k.hoch * 0.03 + Math.sin(t * 1.5) * 0.006 * !s.calm)); c.translate(-M, -FT); blit(c, koerper()); c.restore();
  c.save(); c.translate(M + (k.x - M) * 0.62, k.y + 98 * k.zk); c.scale(mix(1, 0.78, k.e), k.zk); c.rotate((k.x - M) * 0.0006); schal(c, s, k, an, sf); c.restore();
  const lupf = (k.hoch * 8 + k.hops * 12) * mix(1, 0.2, k.e);
  // Beim Tor kreist das Rotkehlchen um den Hut: hinter dem Kopf, also nie über dem Gesicht
  const flug = clamp(g / 4, 0, 1), fliegt = an && !s.calm && flug < 1; if (fliegt) { const a = flug * TAU * 2, w = Math.sin(flug * Math.PI); vogel(c, k.x + Math.cos(a) * (112 + 100 * w), k.y - 136 * k.zk - lupf - Math.sin(a) * 26 * w - 8 * w, 1.5, 0.5 + 0.5 * Math.sin(g * 16), Math.sin(a) > 0 ? -1 : 1); }
  c.save(); c.translate(k.x, k.y); c.rotate(k.dreh); c.scale(k.zk, k.zk); blit(c, kopf()); gesicht(c, s, k);
  // Hut hüpft beim Tor hoch
  c.translate(k.lx * 8 - 12, -92 - lupf + k.nah * 2); c.rotate(-0.08 - k.lx * 0.03 + Math.sin(g * 6) * k.hoch * 0.07); blit(c, hut());
  if (!fliegt) { const h = Math.max(0, Math.sin(t * 0.9)) ** 12 * Math.abs(Math.sin(t * 8)) * 7 * !s.calm; const d = k.lx < -0.2 ? -1 : 1; blit(c, layer("wd-vogel" + d, 60, -60, 148, 4, b => vogel(b, 104, -30, 1.2, -1, d)), 0, -h); }
  c.restore();
  // Dösen: aus dem Atem am Mund steigen Bläschen, daraus drei gestaffelte Z; knapp vorbei: aufgeregter Atem
  const schlaf = 1 - Math.max(k.wach, k.nah); if (schlaf > 0.05) {
    for (let i = 0; i < 3; i++) { const q = (t * 0.2 + i / 3) % 1, r = 9 + q * 14, x = k.x + 176 * k.zk + q * 150 + Math.sin(q * 7) * 8, y = k.y + 14 - q * mix(168, 112, k.e); c.globalAlpha = schlaf * smooth(q / 0.1) * (1 - smooth((q - 0.85) / 0.15)); c.drawImage(zett().cv, x - r * 1.5, y - r * 1.5, r * 3, r * 3); }
    const q = Math.sin(t * 1.5); c.globalAlpha = schlaf * 0.8; c.fillStyle = "#e6f3ff"; c.beginPath(); for (const [i, x, y, r] of [[0, 34, 70, 8], [1, 74, 74, 10], [2, 122, 64, 13], [3, 160, 40, 17]]) { const R = r * k.zk * (1 + 0.16 * Math.sin(t * 1.5 - i * 0.9)), X = k.x + x * k.zk + q * 3, Y = k.y + y * k.zk; c.moveTo(X + R, Y); c.arc(X, Y, R, 0, TAU); } c.lineWidth = 2.5; c.strokeStyle = "#8b93dc"; c.stroke(); c.fill();
  }
  if (k.nah > 0.3 && k.wach > 0.5) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; c.globalAlpha = 0.7 * (1 - q) * clamp(k.nah * 2 - 0.6, 0, 1); c.fillStyle = "#f4f7ff"; c.beginPath(); c.arc(k.x + k.lx * 40 + (k.lx < 0 ? -1 : 1) * (20 + q * 60), k.y + 66 * k.zk - q * 44, 8 + q * 16, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}

// ---------- 5 Spielteile: INK-Kontur und weißer Rand ----------
/** Zielpunkte beider Fäustlinge: hängen über der Bande, winken, fangen, werfen, jubeln */
function haende(s, k) {
  const { t, goalT: g } = s, { p, hand } = k.ph, F = faenger(s), out = {}, still = s.calm ? 0 : 1;
  for (const d of [-1, 1]) {
    const o = F.find(f => (f.hand || hand) === d || f.t === "schlitten"); let x = M + d * 292, y = 292 + Math.sin(t * 1.5 + d) * 2 * still, a = Math.PI - d * 0.16, greif = 0, an = 0;
    if (o?.t === "faust") {
      const auf = smooth((p - WARN) / 0.45), rein = p > DA - 0.35 ? feder((p - DA + 0.35) / 0.5) : 0, aus = schluss(o, t, p), raus = smooth((p - aus) / 0.38), wink = Math.sin((p - WARN) * 8) * (p > WARN && p < DA) * still;
      an = p > WARN && p < aus + 0.1 ? 1 : 0; x = mix(x, M + d * 352 + wink * 18, auf); y = mix(y, 104, auf); a = mix(a, d * 0.2 + wink * 0.3, auf);
      x = mix(x, o.x, rein); y = mix(y, o.y + Math.sin(t * 2.4) * 3 * still, rein); a = mix(a, 0, clamp(rein, 0, 1)); greif = clamp(rein, 0, 1);
      const e = t - o.t0; // ausholen und werfen
      if (e >= 0 && e < HALT) { const [gx, gy] = griff(o, e); a = -o.d * 0.5 * smooth(e / 0.42); x = gx - d * 5 * Math.cos(a) - 15 * Math.sin(a); y = gy - d * 5 * Math.sin(a) + 15 * Math.cos(a); } else if (e >= HALT && e < HALT + 0.6) { const q = 1 - smooth((e - HALT) / 0.6); x += o.d * 104 * q; y -= 44 * q; a += o.d * 0.75 * q; }
      x = mix(x, M + d * 292, raus); y = mix(y, 292, raus); a = mix(a, Math.PI - d * 0.16, raus); greif *= 1 - raus;
    } else if (o) { const l = schlittenLage(s, o); x = l.x + d * 142 * Math.cos(l.a); y = l.y + d * 142 * Math.sin(l.a) - 12; a = d * 0.3 + l.a; an = l.an; greif = -1; }
    // Jubel: erst neben dem Torband der App, danach hoch darüber
    const j = k.hoch; if (j > 0) { const w = Math.sin(g * 6.5 + d) * still; an = 0; const hoch = smooth((g - 1.75) / 0.4); x = mix(x, M + d * (mix(438, 392, hoch) + w * 22), j); y = mix(y, mix(mix(126, 176, k.e), mix(14, 96, k.e), hoch) + Math.cos(g * 6.5) * 14 * still, j); a = mix(a, d * 0.25 + w * 0.25, j); greif *= 1 - j; }
    out[d] = { x, y, a, greif, an, zu: o && haelt(o, t) ? 1 : 0 };
  }
  return out;
}
const faust = (an, zu) => layer("wd-faust" + an + zu, -84, -92, 84, 92, b => { const RAND = an ? INK : L5; // Handfläche zum Betrachter, Daumen rechts
  const p = c => { c.moveTo(-36, 46); c.bezierCurveTo(-66, 24, -64, -72, -6, -74); c.bezierCurveTo(40, -74, 46, -32, 42, -10); c.bezierCurveTo(58, -34, 82, -18, 72, 6); c.bezierCurveTo(66, 26, 48, 34, 36, 46); c.closePath(); };
  if (an) { b.lineWidth = 17; b.strokeStyle = "#fff"; b.beginPath(); p(b); b.roundRect(-44, 42, 88, 34, 14); b.stroke(); }
  shape(b, p, lin(b, -74, 50, [[0, "#ff6d63"], [1, "#d92f4c"]]), RAND, 6);
  inside(b, p, () => { b.strokeStyle = "rgba(130,16,52,.3)"; b.lineWidth = 4; for (let y = -58; y < 44; y += 15) { b.beginPath(); for (let x = -64; x <= 80; x += 12) b.lineTo(x, y + ((x + 64) / 12 % 2 ? 5 : 0)); b.stroke(); } b.fillStyle = "rgba(255,255,255,.3)"; b.beginPath(); b.ellipse(-36, -36, 8, 24, 0.35, 0, TAU); b.fill(); });
  if (zu) { shape(b, ell(-5, -14, 41), "#8f1238", INK, 5); shape(b, ell(-5, -14, 34), null, "#fff", 5); }              // Mulde mit hellem Rand: der Ball geht nicht unter
  else { b.strokeStyle = "#fff6e6"; b.lineWidth = 6; b.save(); b.translate(-6, -14); for (let i = 0; i < 6; i++) { b.rotate(TAU / 6); b.beginPath(); b.moveTo(0, 0); b.lineTo(0, -25); b.moveTo(-7, -21); b.lineTo(0, -14); b.lineTo(7, -21); b.stroke(); } b.restore(); }
  shape(b, box(-44, 42, 88, 34, 14), "#fff6e6", RAND, 6); b.strokeStyle = "rgba(90,80,150,.4)"; b.lineWidth = 4; for (let x = -28; x < 40; x += 14) { b.beginPath(); b.moveTo(x, 50); b.lineTo(x, 68); b.stroke(); }
});
/** Ast von der Schulter zum Fäustling: ein Schwung nach außen, an der Schulter steckt er im Schnee */
function arm(c, k, d, h, g) {
  const weg = Math.max(0, k.zur * d) * mix(0.1, 0.42, k.e), sx = M + d * (mix(208, 170, k.e) + weg), sy = FT - mix(138, 100, k.e) - k.hoch * 6 + weg * 0.4, hx = h.x - Math.sin(h.a) * 62 * g, zy = h.y + Math.cos(h.a) * 62 * g, vx = hx - sx, vy = zy - sy, len = Math.hypot(vx, vy) || 1;
  const nx = -vy / len, ny = vx / len, bieg = nx * d * mix(64, 92, clamp((len - 90) / 160, 0, 1)), cx = sx + vx * 0.5 + nx * bieg, cy = sy + vy * 0.5 + ny * bieg;
  c.lineCap = "round"; for (const [w, col] of [[28, L5], [17, "#8c5a5e"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(cx, cy, hx, zy); { const mx = (sx + 2 * cx + hx) / 4, my = (sy + 2 * cy + zy) / 4; c.moveTo(mx, my); c.lineTo(mx + d * 24 + vx / len * 14, my - 18); } c.stroke(); }
  c.lineWidth = 5; c.strokeStyle = "#c79488"; c.beginPath(); c.moveTo(sx, sy - 4); c.quadraticCurveTo(cx, cy - 4, hx, zy - 4); c.stroke();
  c.save(); c.translate(sx, sy); c.scale(d, 1); blit(c, layer("wd-schulter", -46, -40, 46, 40, b => { shape(b, ell(-6, 2, 32, 26, 0.5), lin(b, -26, 28, [[0, "#f4f7ff"], [1, "#a9bbf4"]]), null); b.strokeStyle = L5; b.lineWidth = 5; b.beginPath(); b.ellipse(-6, 2, 32, 26, 0.5, -1.5, 1.7); b.stroke(); b.strokeStyle = "rgba(255,214,184,.95)"; b.lineWidth = 6; b.beginPath(); b.ellipse(-6, 2, 25, 19, 0.5, -1.4, 0.5); b.stroke(); })); c.restore();
}
/** Lichterkranz um den Fangpunkt: Lämpchen für Lämpchen geht an (Ankündigung), am Ende gehen sie der Reihe nach aus */
function kranz(c, s, o, p) {
  const aus = schluss(o, s.t, p); if (p < WARN || p > aus + 0.4) return;
  const auf = s.calm ? 1 : feder((p - WARN) / 0.4) * (1 - smooth((p - aus) / 0.35)), n = Math.min(Math.floor((p - WARN) / (DA - WARN) * 12 + 0.5), Math.ceil((aus - p) / 1.2 * 12));
  c.save(); c.translate(o.x, o.y - 2); c.scale(Math.max(0.01, auf), Math.max(0.01, auf));
  blit(c, layer("wd-kranz", -124, -124, 124, 124, b => {
    b.lineWidth = 34; b.strokeStyle = "#fff"; b.beginPath(); b.arc(0, 0, 98, 0, TAU); b.stroke(); b.lineWidth = 25; b.strokeStyle = INK; b.stroke(); b.lineWidth = 16; b.strokeStyle = "#2f8a72"; b.stroke();
    const r = rng(7); b.lineWidth = 4; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, q = 98 + r(-7, 7), e = a + 0.1, w = 98 + r(-9, 9); b.strokeStyle = i % 3 ? "#57b98d" : "#1d6660"; b.beginPath(); b.moveTo(Math.cos(a) * q, Math.sin(a) * q); b.lineTo(Math.cos(e) * w, Math.sin(e) * w); b.stroke(); }
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU - Math.PI / 2; shape(b, ell(Math.cos(a) * 98, Math.sin(a) * 98, 8.5), "#3b4a7a", INK, 3.5); }
    for (const d of [-1, 1]) shape(b, c2 => { c2.moveTo(0, -98); c2.quadraticCurveTo(d * 22, -124, d * 27, -104); c2.quadraticCurveTo(d * 26, -84, 0, -98); }, "#ff5a5f", INK, 4); shape(b, ell(0, -98, 7), "#ffd84a", INK, 3.5);
  }));
  const l = layer("wd-kranzlicht", -34, -34, 34, 34, b => { glow(b, 0, 0, 34, "255,216,90", 0.95); shape(b, ell(0, 0, 9.5), "#ffe36a", INK, 3.5); b.fillStyle = "#fff"; b.beginPath(); b.arc(-2.5, -2.5, 3.2, 0, TAU); b.fill(); });
  const an = (b, m) => { for (let i = 0; i < m; i++) { const a = (i + 0.5) / 12 * TAU - Math.PI / 2; blit(b, l, Math.cos(a) * 98, Math.sin(a) * 98); } };
  if (n === 12) blit(c, layer("wd-kranz-voll", -134, -134, 134, 134, b => an(b, 12))); else an(c, n); c.restore();
}
/** Schlitten: hängt vor der Bande, wird hochgehalten, kippt beim Wurf */
function schlittenLage(s, o) {
  const { p } = phase(s.t), aus = schluss(o, s.t, p), e = s.t - o.t0, auf = p > DA - 0.9 ? feder((p - DA + 0.9) / 0.7) * (1 - smooth((p - aus) / 0.4)) : 0, ruck = p > WARN && p < DA - 0.9 && !s.calm ? Math.sin((p - WARN) * 14) * 3 : 0;
  let y = mix(334, o.y, auf) + ruck, a = 0; if (e >= 0 && e < HALT) { const k = smooth(e / 0.42); y += 20 * k; a = -o.d * 0.3 * k; } else if (e >= HALT && e < HALT + 0.7) { const k = 1 - smooth((e - HALT) / 0.7); y -= 26 * k; a = o.d * 0.34 * k; }
  return { x: o.x, y, a, an: p > WARN && p < aus + 0.1 ? 1 : 0, n: clamp(Math.min(Math.floor((p - WARN) / (DA - WARN) * 9 + 0.5), Math.ceil((aus - p) / 1.2 * 9)), 0, 9) };
}
function schlitten(c, l) {
  c.save(); c.translate(l.x, l.y); c.rotate(l.a);
  blit(c, layer("wd-schlitten" + l.an, -170, -50, 170, 58, b => { const RAND = l.an ? INK : L5;
    const kufe = q => { q.moveTo(-150, -22); q.bezierCurveTo(-168, 6, -150, 34, -118, 34); q.lineTo(118, 34); q.bezierCurveTo(150, 34, 168, 6, 150, -22); }, brett = box(-132, -8, 264, 20, 9);
    if (l.an) { b.strokeStyle = "#fff"; b.lineWidth = 27; b.beginPath(); kufe(b); b.stroke(); b.lineWidth = 15; b.beginPath(); brett(b); b.stroke(); }
    for (const [w, col] of [[16, RAND], [8, "#57c58f"]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); kufe(b); b.stroke(); }
    for (const x of [-74, 0, 74]) shape(b, box(x - 7, 8, 14, 24, 3), "#a5643f", RAND, 4.5); shape(b, brett, lin(b, -8, 12, [[0, "#f0b26a"], [1, "#c97b45"]]), RAND, 5.5); b.strokeStyle = "rgba(120,60,40,.5)"; b.lineWidth = 3; for (const x of [-90, -20, 50]) { b.beginPath(); b.moveTo(x, 2); b.lineTo(x + 46, 3); b.stroke(); }
    if (l.an) for (let i = 0; i < 9; i++) shape(b, ell(-112 + i * 28, 21, 7.5), "#3b4a7a", INK, 3.5);
  }));
  const q = layer("wd-schlittenlicht", -28, -28, 28, 28, b => { glow(b, 0, 0, 28, "255,216,90", 0.95); shape(b, ell(0, 0, 8), "#ffe36a", INK, 3.5); }); if (l.an) for (let i = 0; i < l.n; i++) blit(c, q, -112 + i * 28, 21);
  c.restore();
}
/** Flugbahn: n rot-weiße Bällchen wachsen aus (x0, y0) heraus, zuletzt ein Pfeil. Dieselbe Sprache für Fäustling, Schlitten und Schaufel */
function bahn(c, x0, y0, vx, vy, n) {
  const pkt = u => [x0 + vx * u, y0 + vy * u + FALL * u * u / 2];
  for (let i = 0; i < Math.min(6, Math.ceil(n)); i++) { const [x, y] = pkt(0.1 + i * 0.075), r = 15 - i * 0.9; c.lineWidth = 9; c.strokeStyle = "#fff"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); shape(c, ell(x, y, r), i % 2 ? "#fff" : "#ff4a55", INK, 4.5); }
  if (n >= 6) { const [x, y] = pkt(0.6), [q, w] = pkt(0.62); c.save(); c.translate(x, y); c.rotate(Math.atan2(w - y, q - x)); const p = poly([[-16, -13], [4, -13], [4, -32], [42, 0], [4, 32], [4, 13], [-16, 13]]); c.lineWidth = 17; c.strokeStyle = "#fff"; c.beginPath(); p(c); c.stroke(); shape(c, p, "#ff4a55", INK, 6); c.restore(); }
}
/** Arme mit Fäustlingen: im Spiel vor der Bande als Spielteile, beim Tor in der Kulisse (das Torbild dunkelt sie mit ab) */
function arme(c, s, k) {
  const h = haende(s, k), hand = (b, d, q) => { const g = q.greif < 0 ? 0.72 : 0.9 + 0.16 * q.greif; arm(b, k, d, q, g); b.save(); b.translate(q.x, q.y); b.rotate(q.a); b.scale(-d * g, g); blit(b, faust(q.an, q.zu && q.greif > 0 ? 1 : 0)); b.restore(); };
  for (const d of h[1].an ? [-1, 1] : [1, -1]) {
    const q = h[d], x = M + d * 292;
    if (k.zur || k.hoch || q.greif || q.an || Math.abs(q.x - x) > 0.5) hand(c, d, q); else blit(c, layer(`wd-ruhearm${d}-${k.e}`, x - 190, 150, x + 190, 390, b => hand(b, d, { ...q, y: 292 })), 0, q.y - 292);   // ruhende Arme als ein Bild
  }
}
function spielteile(c, s) {
  haufenTeile(c, s);
  if (s.goalT < JUBEL) return; const { t } = s, k = lage(s), F = faenger(s);
  for (const o of F) if (o.t === "faust") kranz(c, s, o, k.ph.p);
  arme(c, s, k);
  for (const o of F) { if (o.t === "schlitten") schlitten(c, schlittenLage(s, o)); if (t - o.t0 > 0.12 && t - o.t0 < HALT) bahn(c, ...griff(o, HALT), o.d * WURF, STEIL, (t - o.t0 - 0.12) / 0.05); }
}
/** Umriss des Schneehaufens über u = -1..1; delle [Ort, Tiefe] drückt ihn ein */
const profil = (u, h, delle) => { const r = Math.max(0, 1 - u * u); return h * (r ** 0.6 * (0.9 + 0.1 * Math.cos(u * 7 + 1.6) + 0.03 * Math.cos(u * 19)) - (delle ? delle[1] * r * Math.exp(-(((u - delle[0]) / 0.3) ** 2)) : 0)); };
const FUSS = 30;                                               // so weit läuft der Schnee unter der Bodenlinie aufs Eis aus
/** Pfad: oben der Berg, unten vier flache runde Lappen */
const haufenPfad = (w, h, delle) => c => {
  let vx = -w, vy = 8; c.moveTo(-w - 22, 20); c.quadraticCurveTo(-w - 18, 8, vx, vy);
  for (let i = 1; i <= 20; i++) { const u = i / 10 - 1, x = u * w, y = 8 - profil(u, h + 12, delle); c.quadraticCurveTo(vx, vy, (vx + x) / 2, (vy + y) / 2); vx = x; vy = y; }
  c.quadraticCurveTo(w + 24, 6, w + 28, 18); let x0 = w + 28;
  for (const [u, t] of [[0.5, 14], [-0.06, 20], [-0.6, 13], [-1 - 22 / w, 12]]) { const x1 = u * w, y1 = u < -1 ? 20 : FUSS - 6; c.bezierCurveTo(x0 + 2, 24 + t, x1 + 6, 26 + t, x1, y1); x0 = x1; }
  c.closePath();
};
function haufenBild(b, w, h, delle) {
  const p = haufenPfad(w, h, delle);
  b.lineWidth = 12; b.strokeStyle = "#fff"; b.beginPath(); p(b); b.stroke(); shape(b, p, lin(b, -h, FUSS + 8, [[0, "#ffffff"], [0.5, "#eef4ff"], [1, "#b9cdfc"]]), INK, 6);
  inside(b, p, () => {
    b.fillStyle = "rgba(112,143,232,.42)"; b.beginPath(); b.moveTo(w * 0.2, -h * 1.3); b.quadraticCurveTo(w * 0.1, -h * 0.72, w * 0.4, -h * 0.5); b.quadraticCurveTo(w * 0.34, -h * 0.2, w * 0.66, -h * 0.06); b.quadraticCurveTo(w * 0.68, 22, w * 0.9, 50); b.lineTo(w + 40, 50); b.lineTo(w + 40, -h * 1.3); b.fill();
    // Schaufelstiche und Klumpen
    b.strokeStyle = "rgba(94,126,220,.8)"; b.lineWidth = 5; b.beginPath(); for (const [x, y, q] of [[-0.62, 0.34, 0.24], [-0.34, 0.7, 0.2], [-0.2, 0.3, 0.26], [-0.8, 0.02, 0.2], [0.2, 0.06, 0.24]]) { b.moveTo(x * w, -y * h); b.quadraticCurveTo((x + q * 0.4) * w, -y * h - 12, (x + q) * w, -y * h + 3); } b.stroke();
    b.fillStyle = "#fff"; for (const [x, y, q] of [[-0.44, 0.52, 7], [0.06, 0.62, 6], [-0.66, 0.14, 5], [0.02, 0.16, 6]]) { const X = x * w, Y = -y * h; b.beginPath(); b.moveTo(X, Y - q * 1.6); b.quadraticCurveTo(X, Y, X + q, Y); b.quadraticCurveTo(X, Y, X, Y + q * 1.6); b.quadraticCurveTo(X, Y, X - q, Y); b.quadraticCurveTo(X, Y, X, Y - q * 1.6); b.fill(); }
  });
  inside(b, p, () => { b.translate(4, 7); b.lineWidth = 15; b.strokeStyle = "rgba(255,190,150,.6)"; b.beginPath(); p(b); b.stroke(); b.translate(-1, -2); b.lineWidth = 6; b.strokeStyle = "rgba(255,240,214,.95)"; b.beginPath(); p(b); b.stroke(); });   // Abendlicht
  b.beginPath(); p(b); b.lineWidth = 6; b.strokeStyle = INK; b.stroke();
}
/** Haufen samt weichem Schatten und losen Schneebällen; z: Wackeln, delle: Eindruck des Balls */
function haufenGanz(b, seite, w, h, z = 0, delle = null) {
  glow(b, seite * 14, 32, w + 84, "20,30,120", 0.95, 0.24);
  b.save(); b.scale((seite > 0 ? -1 : 1) * (1 + z * 0.06), 1 - z * 0.12); haufenBild(b, w, h, delle); b.restore();
  for (const [X, y, r] of seite > 0 ? [[w + 40, 30, 13], [-w * 0.7, 54, 8]] : [[-w - 44, 10, 9], [-w - 26, 37, 13], [w * 0.3, 57, 7]]) { b.fillStyle = "rgba(24,40,130,.35)"; b.beginPath(); b.ellipse(X + 3, y + r * 0.8, r * 1.2, r * 0.45, 0, 0, TAU); b.fill(); shape(b, ell(X, y, r), lin(b, y - r, y + r, [[0, "#ffffff"], [0.4, "#e6eeff"], [1, "#9fb8f6"]]), INK, 4); }
}
const delleVon = (o, e, seite) => [clamp((o.hx - o.x) / (o.w / 2) * (seite > 0 ? -1 : 1), -0.75, 0.75), 0.5 * smooth(e / 0.1) * (1 - smooth((e - 0.4) / 1.9))];
function obs(c, o, q, t) {
  if (o.t !== "haufen") return o.t === "faust" || o.t === "schlitten";                                          // die zeichnet spielteile mit dem Schneemann
  const w = o.w / 2, seite = Math.sign(o.x - M), e = t - o.hitT;
  if (e >= 0 && e < 2.3) { c.save(); c.translate(o.x, G); haufenGanz(c, seite, w, o.h, Math.sin(e * 13) * Math.exp(-e * 4), delleVon(o, e, seite)); c.restore(); }
  else blit(c, layer(`wd-haufen${w}-${o.h}-${seite}`, -w - 78, -o.h - 24, w + 78, 68, b => haufenGanz(b, seite, w, o.h)), o.x, G);
  return true;
}
/** Schaufel, Ursprung an der Blattspitze; der Schneehügel davor hält sie im Haufen fest */
const schippe = () => layer("wd-schippe", -46, -176, 46, 16, b => {
  const blatt = c => { c.moveTo(-29, -62); c.lineTo(29, -62); c.lineTo(27, -14); c.quadraticCurveTo(24, 6, 0, 6); c.quadraticCurveTo(-24, 6, -27, -14); c.closePath(); }, henkel = c => { c.moveTo(0, -132); c.lineTo(-19, -150); c.lineTo(-19, -160); c.lineTo(19, -160); c.lineTo(19, -150); c.closePath(); };
  b.strokeStyle = "#fff"; b.lineWidth = 14; b.beginPath(); blatt(b); b.stroke(); b.lineWidth = 26; b.beginPath(); henkel(b); b.stroke(); b.beginPath(); b.moveTo(0, -132); b.lineTo(0, -60); b.stroke();
  for (const [q, col] of [[18, INK], [8, "#ffc44d"]]) { b.strokeStyle = col; b.lineWidth = q; b.beginPath(); b.moveTo(0, -132); b.lineTo(0, -56); b.stroke(); }
  for (const [q, col] of [[19, INK], [9, "#ff6b3a"]]) { b.strokeStyle = col; b.lineWidth = q; b.beginPath(); henkel(b); b.stroke(); }
  shape(b, blatt, linX(b, -28, 28, [[0, "#ff8a4a"], [0.5, "#ff6334"], [1, "#d63d33"]]), INK, 5.5); b.strokeStyle = "rgba(120,20,40,.5)"; b.lineWidth = 4; b.beginPath(); b.moveTo(-11, -50); b.lineTo(-10, -12); b.moveTo(11, -50); b.lineTo(10, -12); b.stroke(); b.strokeStyle = "rgba(255,255,255,.7)"; b.beginPath(); b.moveTo(-21, -52); b.lineTo(-20, -26); b.stroke();
});
/** Schneekragen aus demselben Schnee wie der Haufen: nur oben eine Kontur, unten läuft er in den Haufen aus */
const kragen = () => layer("wd-kragen", -56, -26, 56, 26, b => {
  const p = c => { c.moveTo(-47, 9); c.quadraticCurveTo(-45, -3, -32, -4); c.quadraticCurveTo(-22, -18, -4, -12); c.quadraticCurveTo(12, -20, 26, -8); c.quadraticCurveTo(44, -6, 47, 9); };
  b.fillStyle = lin(b, -18, 22, [[0, "#ffffff"], [1, "#dfe9ff"]]); b.beginPath(); p(b); b.quadraticCurveTo(40, 24, 0, 23); b.quadraticCurveTo(-40, 24, -48, 14); b.fill();
  b.strokeStyle = INK; b.lineWidth = 5; b.beginPath(); p(b); b.stroke(); b.strokeStyle = "rgba(94,126,220,.8)"; b.lineWidth = 4; b.beginPath(); b.moveTo(-22, 4); b.quadraticCurveTo(-12, -4, 0, 5); b.moveTo(14, 5); b.quadraticCurveTo(22, -1, 32, 6); b.stroke();
});
/** Gespannte Schaufel von der Seite, Ursprung in der Ballmitte: hinten die Höhlung, vorn die Schale, die den Ball unten fasst */
const schale = vorn => layer("wd-schale" + +vorn, -60, -30, 60, 60, b => {
  const p = vorn ? c => { c.moveTo(-46, 6); c.quadraticCurveTo(0, 32, 46, 6); c.lineTo(39, 38); c.quadraticCurveTo(37, 45, 28, 45); c.lineTo(-28, 45); c.quadraticCurveTo(-37, 45, -39, 38); c.closePath(); } : c => { c.moveTo(-46, 6); c.quadraticCurveTo(0, -20, 46, 6); c.quadraticCurveTo(0, 34, -46, 6); };
  b.lineWidth = 16; b.strokeStyle = "#fff"; b.beginPath(); p(b); b.stroke(); shape(b, p, vorn ? linX(b, -46, 46, [[0, "#ff9a55"], [0.45, "#ff6a36"], [1, "#d63d33"]]) : "#a32a3a", INK, 5.5);
  if (vorn) { b.lineWidth = 4; b.strokeStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.moveTo(-35, 20); b.lineTo(-31, 36); b.stroke(); b.strokeStyle = "rgba(120,20,40,.5)"; b.beginPath(); for (const x of [-14, 4, 22]) { b.moveTo(x, 29); b.lineTo(x * 0.9, 38); } b.stroke(); }
});
const griffBild = () => layer("wd-griff", -40, -42, 40, 14, b => { const henkel = c => { c.moveTo(0, 4); c.lineTo(-20, -15); c.lineTo(-20, -26); c.lineTo(20, -26); c.lineTo(20, -15); c.closePath(); }; for (const [w, col] of [[27, "#fff"], [19, INK], [9, "#ff6b3a"]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); henkel(b); b.stroke(); } });
/** Haltung der gespannten Schaufel: Schale, Griff und Bauch des Stiels, x zeigt zum Griff. Der Stiel biegt sich, zittert und schnellt los */
function schwung(o, s, e) {
  const w = o.w / 2, h = o.h, [bx, by] = korb(o, Math.min(e, SPANN)), z = smooth((e - 0.18) / 0.6), zitt = s.calm || e > SPANN ? 0 : Math.sin(s.t * 44) * 3.2 * z, f = e - SPANN, q = f < 0 ? 0 : feder(f / 0.14), nach = f < 0 ? 0 : Math.sin(f * 34) * Math.exp(-f * 9) * 12;
  const S = [mix(-o.d * (bx - o.x), -34, q), mix(by - G + 8 + zitt * 0.4, -h - 84 + nach, q)], P = [mix(mix(w * 0.8, w + 26, z), w + 12, q), mix(mix(-h - 74, -h - 22, z) + zitt, -34 - nach, q)];
  return { S, P, C: [mix(w * 0.62, w * 0.3, q), mix(mix(-h * 0.7, -h * 0.12, z), -h * 1.25, q)], a: -0.95 * q };
}
/** 0..1: wie tief ein Spieler im Haufen steht */
const steckt = (o, p) => clamp((o.w / 2 + 32 - Math.abs(p.x - o.x)) / 12, 0, 1) * clamp((p.y - G + 110) / 40, 0, 1);
/** Hinter Spielern und Ball: ruhende Schaufel (lehnt sich vor Spielern zur Seite), gespannte Schaufel und Flugbahn */
function haufenTeile(c, s) {
  for (const o of s.st.obs || []) {
    if (o.t !== "haufen") continue;
    const w = o.w / 2, seite = Math.sign(o.x - M) || 1, e = s.t - o.t0, X = o.x + seite * w * 0.36, Y = G - o.h * 0.46;
    const stecken = (b, x, y, a, tief = 1) => { b.save(); b.translate(x, y); b.rotate(a); b.scale(0.84, 0.84); blit(b, schippe()); b.restore(); if (tief) blit(b, kragen(), x, y + 10); };
    if (e >= 0 && e < SPANN + 0.42) { // gespannt und losgeschnellt
      const { S, P, C, a } = schwung(o, s, e); c.save(); c.translate(o.x, G); c.scale(-o.d, 1);
      for (const [q, col] of [[24, "#fff"], [17, INK], [8, "#ffc44d"]]) { c.lineWidth = q; c.strokeStyle = col; c.beginPath(); c.moveTo(S[0] + 30 * Math.cos(a), S[1] + 24 + 30 * Math.sin(a)); c.quadraticCurveTo(...C, ...P); c.stroke(); }
      c.save(); c.translate(...P); c.rotate(Math.atan2(P[1] - C[1], P[0] - C[0]) + Math.PI / 2); blit(c, griffBild()); c.restore(); c.translate(...S); c.rotate(a); blit(c, schale(false)); if (e > SPANN) blit(c, schale(true)); c.restore();
      if (e > 0.25 && e < SPANN) bahn(c, ...korb(o, SPANN), o.d * SCHLEUDER, HOCH, (e - 0.25) / 0.09);
    } else if (e < SPANN + 0.8 && e > 0) { // dreht sich in der Luft und steckt wieder
      const k = (e - SPANN - 0.42) / 0.38, x = mix(o.x + o.d * 34, X, k), y = mix(G - o.h - 84, Y, k) - 70 * k * (1 - k) * 4 * 0.6; c.save(); stecken(c, x, y, mix(o.d * 1.2, seite * 0.26, smooth(k)), 0); c.restore();
    } else {
      const um = smooth(Math.max(...s.st.p.map(p => clamp((w + 74 - Math.abs(p.x - o.x)) / 60, 0, 1)))), z = e < SPANN + 1.8 ? Math.sin((e - SPANN - 0.8) * 22) * Math.exp(-(e - SPANN - 0.8) * 5) * 0.2 : 0;
      if (um === 0 && z === 0) blit(c, layer("wd-steckt" + seite, -100, -170, 100, 40, b => { b.save(); b.rotate(seite * 0.26); b.scale(0.84, 0.84); blit(b, schippe()); b.restore(); blit(b, kragen(), 0, 10); }), X, Y); else stecken(c, X, Y, seite * mix(0.26, 0.8, um) + z);
    }
  }
}
/** Vor Spielern und Ball: vordere Schneewelle, Schneemütze, Schale der Schaufel, Fontäne und Bogenspur, Schneestaub am Schuh */
function near(c, s) {
  const { st, t } = s;
  for (const o of st.obs || []) {
    if (o.t !== "haufen") { staub(c, t - o.t0 - HALT, o.x, o.y, o.d * 400); continue; }
    const w = o.w / 2, seite = Math.sign(o.x - M) || 1, e = t - o.t0;
    const drin = Math.max(...st.p.map(p => clamp((w + 30 - Math.abs(p.x - o.x)) / 9, 0, 1)));
    if (drin > 0) { c.globalAlpha = drin; blit(c, layer(`wd-welle${w}-${seite}`, -w - 40, -44, w + 40, 60, b => { b.scale(seite > 0 ? -1 : 1, 1); const p = haufenPfad(w, 13); shape(b, p, lin(b, -18, FUSS + 8, [[0, "#ffffff"], [0.5, "#eaf1ff"], [1, "#b9cdfc"]]), INK, 6); b.strokeStyle = "rgba(94,126,220,.8)"; b.lineWidth = 5; b.beginPath(); for (const x of [-0.7, -0.25, 0.3, 0.66]) { b.moveTo(x * w - 14, 14); b.quadraticCurveTo(x * w, 2, x * w + 16, 15); } b.stroke(); }), o.x, G); c.globalAlpha = 1; }
    for (const p of st.p) { const d = steckt(o, p); if (d > 0) {
      c.save(); c.translate(p.x, G - 3 + 14 * (1 - d)); c.scale(1.12, d); blit(c, kragen()); c.restore();
      c.save(); c.translate(p.x - p.dir * 4, p.y - 47); c.rotate(-p.dir * 0.1); c.scale(0.8 * d, 0.78 * d); blit(c, schneehut()); c.restore();
      if (!s.calm) flocken(c, t, p.x, G - 16, d * clamp(0.35 + Math.abs(p.vx) / 300, 0, 1)); } }
    if (e >= 0 && e < SPANN) { const { S, a } = schwung(o, s, e), b = st.b; c.lineWidth = 5; c.strokeStyle = "#fff"; c.beginPath(); c.arc(b.x, b.y, b.r + 3, 0, TAU); c.stroke(); c.save(); c.translate(o.x, G); c.scale(-o.d, 1); c.translate(...S); c.rotate(a); blit(c, schale(true)); c.restore(); }
    staub(c, t - o.hitT, o.hx, o.hy, o.hv); const f = e - SPANN;
    if (f > 0 && f < 0.95) { const [x, y] = korb(o, SPANN); staub(c, f, x, y + 20, o.d * 700, 1.5); for (let i = 0; i < 11; i++) { const u = i * 0.05, v = (f - u) / 0.45; if (v < 0 || v > 1) continue; c.globalAlpha = 0.9 * (1 - v); shape(c, ell(x + o.d * SCHLEUDER * u, y + HOCH * u + FALL * u * u / 2, 15 - i * 0.7 + v * 5), "#fff", "rgba(70,100,190,.6)", 2.5); } c.globalAlpha = 1; }
  }
  if (!s.calm) for (const p of st.p) if (p.y > G - 70 && Math.abs(p.vx) > 90) { const k = clamp((Math.abs(p.vx) - 90) / 160, 0, 1), d = Math.sign(p.vx); c.fillStyle = "#f4f8ff"; for (let i = 0; i < 4; i++) { const q = (t * 2.6 + i / 4) % 1; c.globalAlpha = 0.75 * k * (1 - q); c.beginPath(); c.arc(p.x - d * (18 + q * 58), G + 22 - q * (12 + i * 5), 4 + q * 9, 0, TAU); c.fill(); } c.globalAlpha = 1; }
}
/** Ein paar Flocken spritzen zu beiden Seiten weg */
function flocken(c, t, x, y, k) { c.fillStyle = "#fff"; c.strokeStyle = "rgba(70,100,190,.7)"; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const q = (t * 1.7 + i * 0.37) % 1, d = i % 2 ? 1 : -1; c.globalAlpha = k * (1 - q); c.beginPath(); c.arc(x + d * (40 + q * (26 + i * 7)), y - 90 * q * (1 - q) * (1 + i * 0.12) - 6, 7 - i * 0.5, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1; }
function staub(c, e, x, y, v, gr = 1) {
  if (!(e >= 0 && e < 0.75)) return; const q = e / 0.75; c.fillStyle = `rgba(255,255,255,${0.95 * (1 - q)})`; c.strokeStyle = `rgba(70,100,190,${0.6 * (1 - q)})`; c.lineWidth = 2.5;
  for (let i = 0; i < 11; i++) { const a = -0.25 - i / 10 * 2.65, k = 200 + (i % 3) * 80; c.beginPath(); c.arc(x + (Math.cos(a) * k + v * 0.2) * e, y + Math.sin(a) * k * 1.15 * gr * e + 430 * e * e, gr * (6 + (i * 7 % 5) * 1.9) * (1 + q * 0.6), 0, TAU); c.fill(); c.stroke(); }
}

// ---------- 6 Schnee ----------
/** Wie stark der Schnee beim Tor aufwirbelt: 0..1, sinkt langsam zurück */
const wirbel = s => (!s.calm && s.goalT < 5 ? smooth(s.goalT / 0.7) * (1 - smooth((s.goalT - 1.2) / 3.6)) : 0);
/** Gekachelte Schneeebene z (0 fern bis 2 nah) zwischen y0 und y1; je Ebene nur eine Handvoll Kopien */
const EBENEN = [[34, 2.2, 76, 0.62], [58, 3.2, 58, 0.78], [84, 4, 29, 0.9]];   // Tempo, Größe, Anzahl je Kachel, Deckkraft
function schneeEbene(c, s, z, y0, y1) {
  const { V, t, goalT: g } = s, B = 2000, H = 520, a = wirbel(s), [v, r, n, deck] = EBENEN[z];
  const l = layer("wd-schnee" + z, 0, 0, B, H, b => { const q = rng(31 + z); b.fillStyle = `rgba(255,255,255,${deck})`; for (let i = 0; i < n; i++) { b.beginPath(); b.arc(q(8, B - 8), q(8, H - 8), r * q(0.8, 1.35), 0, TAU); b.fill(); } });
  const dx = (s.calm ? 0 : t * (12 + z * 6) + Math.sin(t * 0.6 + z) * 22 + a * Math.sin(g * 1.6 + z * 2) * 70) % B, dy = (((t * v - a * (190 + z * 120)) % H) + H) % H;
  for (let y = V.y0 - 10 - H + dy; y < y1; y += H) { const h = Math.min(H, y1 - y), k = Math.max(0, y0 - y); if (h <= k) continue; for (let x = V.x0 - 60 - B + ((dx + B) % B); x < V.x1 + 60; x += B) if (y + h > V.y0 - 10 && x + B > V.x0 - 60) c.drawImage(l.cv, 0, k * l.sc, l.cv.width, (h - k) * l.sc, x, y + k, l.w, h - k); }
}
/** Naher Schnee, rein aus der Zeit: große und weiche Flocken nur über dem Dorf, vor dem Spielfeld bloß kleine */
function schneeNah(c, s) {
  const { V, t, goalT: g } = s, w = V.x1 - V.x0 + 120, h = V.y1 - V.y0 + 60, a = wirbel(s), viele = s.lite ? 0 : a > 0 ? 28 : 5, l = layer("wd-flocke", -24, -24, 24, 24, b => glow(b, 0, 0, 24, "255,255,255", 1));
  const mod = (v, m) => ((v % m) + m) % m, ox = i => V.x0 - 60 + mod((i * 0.618034 % 1) * w + (s.calm ? 0 : Math.sin(t * 0.7 + i * 1.7) * 26 + t * 14) + a * Math.sin(g * 1.6 + i) * 90, w), oy = (i, v, z) => V.y0 - 30 + mod(i * 0.377 * h + t * v - a * z, h);
  schneeEbene(c, s, 2, V.y0, FT); schneeEbene(c, s, 0, V.y0, V.y1); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath();
  for (let i = 0; i < 12; i++) { const x = ox(i), y = oy(i, 66 + (i % 5) * 10, 150 + (i % 4) * 70), r = (3 + (i % 4) * 0.8) * (1 - 0.45 * smooth((y - 190) / 130)); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
  for (let i = 0; i < viele; i++) { const x = ox(i + 0.4), y = oy(i + 0.4, 96 + (i % 3) * 24, 260 + (i % 4) * 80), k = 0.6 + (i % 4) * 0.18; c.globalAlpha = (i < 5 ? 0.55 : a * 0.75) * (1 - smooth((y - 90) / 120)); if (c.globalAlpha > 0.02) c.drawImage(l.cv, x - 24 * k, y - 24 * k, 48 * k, 48 * k); } c.globalAlpha = 1;
}
/** Ein Ast je Ecke, der aus dem Bildrand hängt: Holz und Nadeln, Zapfen; Schnee und Kugel liegen in eigenen Bildern */
const AST = u => [mix(mix(-90, 110, u), mix(110, 280, u), u), mix(mix(-6, 4, u), mix(4, 86, u), u)];
const TRIEBE = [[0.24, 1.05, 100], [0.44, 0.95, 104], [0.52, -0.2, 84], [0.66, 0.9, 78], [0.78, -0.12, 66]];
const HAKEN = AST(0.6);
const zweig = () => layer("wd-zweig", -100, -60, 330, 190, b => {
  const r = rng(17), N = [], teil = (p, len, weit) => { for (let i = 0; i <= len / 5; i++) { const u = i / (len / 5), [x, y] = p(u), [x1, y1] = p(u + 0.02), a = Math.atan2(y1 - y, x1 - x), q = weit * (1 - u * 0.45); for (const d of [-1, 1]) { const w = a + d * r(0.5, 0.85), l = q * r(0.75, 1); N.push([x, y, x + Math.cos(w) * l, y + Math.sin(w) * l]); } } };
  const holz = TRIEBE.map(([u, a, l]) => { const [x, y] = AST(u); const p = v => [x + Math.cos(a) * l * v, y + Math.sin(a) * l * v + v * v * 10]; teil(p, l, 24); return p; }); teil(AST, 380, 30);
  const strich = (w, col, k = 1) => { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); N.forEach(([x, y, X, Y], i) => { if (i % k === 0) { b.moveTo(x, y); b.lineTo(X, Y); } }); b.stroke(); };
  strich(12, INK); strich(6.5, "#1f6a62"); strich(3.5, "#3f9d80", 3);
  b.strokeStyle = "#8a5560"; b.lineWidth = 6; b.beginPath(); for (let i = 0; i <= 14; i++) b.lineTo(...AST(i / 15)); b.stroke(); b.lineWidth = 3.5; b.beginPath(); for (const p of holz) { b.moveTo(...p(0)); b.lineTo(...p(0.8)); } b.stroke();
  for (const [x, y, a] of [[62, 62, 0.12], [90, 66, -0.2]]) { b.save(); b.translate(x, y); b.rotate(a); const z = ell(0, 18, 14, 23); shape(b, z, "#a5653f", INK, 5); inside(b, z, () => { b.strokeStyle = "#6a3a3a"; b.lineWidth = 3; b.beginPath(); for (let i = -3; i < 7; i++) { b.moveTo(-16, i * 8); b.lineTo(16, i * 8 + 14); b.moveTo(16, i * 8); b.lineTo(-16, i * 8 + 14); } b.stroke(); b.fillStyle = "rgba(255,220,180,.35)"; b.beginPath(); b.ellipse(-5, 10, 4, 10, 0.2, 0, TAU); b.fill(); }); b.restore(); }
});
const zweigSchnee = () => layer("wd-zweigschnee", -100, -60, 330, 130, b => shape(b, c => {
  const o = (u, d) => { const [x, y] = AST(u); return [x + d * 0.25, y - d]; }; c.moveTo(-96, -34); let v = o(0, 26);
  for (let i = 1; i <= 24; i++) { const u = i / 24 * 0.95, p = o(u, (24 - 12 * u + 5 * Math.sin(i * 1.1)) * Math.min(1, (24 - i) / 3 + 0.15)); c.quadraticCurveTo(...v, (v[0] + p[0]) / 2, (v[1] + p[1]) / 2); v = p; } c.lineTo(...v);
  for (const [u, t] of [[0.84, 14], [0.7, 24], [0.6, 12], [0.44, 26], [0.3, 14], [0.12, 22]]) { const [x0, y0] = o(u + 0.06, -t), [x1, y1] = o(u, 0); c.quadraticCurveTo(x0, y0, x1, y1); } c.closePath();
}, lin(b, -40, 90, [[0, "#ffffff"], [1, "#c6d4fd"]]), INK, 5));
const zweigWeiss = () => layer("wd-zweigweiss", -100, -60, 330, 190, b => { blit(b, zweig()); blit(b, zweigSchnee()); });
const kugel = () => layer("wd-kugel", -36, -4, 36, 100, b => { b.strokeStyle = INK; b.lineWidth = 3.5; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, 36); b.stroke(); shape(b, ell(0, 65, 27), "#e2384f", INK, 5.5); inside(b, ell(0, 65, 24), () => { b.fillStyle = "rgba(110,10,60,.35)"; b.beginPath(); b.arc(0, 65, 26, 0, TAU); b.arc(-6, 58, 25, 0, TAU, true); b.fill(); b.strokeStyle = "#ffd76a"; b.lineWidth = 5; b.beginPath(); for (let i = -4; i <= 4; i++) b.lineTo(i * 8, 66 + (i % 2 ? 6 : -4)); b.stroke(); }); shape(b, ell(-9, 54, 6, 4, -0.7), "rgba(255,255,255,.85)", null); shape(b, box(-8, 30, 16, 11, 3), "#ffd76a", INK, 4); });
function air(c, s) {
  schneeNah(c, s); const { V, t, goalT: g } = s, k = mix(0.95, 0.6, enge(V)), an = s.calm ? 0 : jubel(g), v = s.calm ? -1 : g - 0.15;
  for (const d of [-1, 1]) {
    c.save(); c.translate(d < 0 ? V.x0 : V.x1, V.y0 + 6); c.scale(-d * k, k); c.rotate(s.calm ? 0 : Math.sin(t * 0.8 + d) * 0.012 + an * Math.sin(g * 6) * 0.03);
    const ruhe = v < 0 || v > 5.8; blit(c, ruhe ? zweigWeiss() : zweig()); c.save(); c.translate(...HAKEN); c.rotate(s.calm ? 0 : Math.sin(t * 1.3 + d) * 0.05 + an * Math.sin(g * 5) * 0.5); blit(c, kugel()); c.restore();
    // beim Tor rutscht der Schnee ab und legt sich später wieder
    c.globalAlpha = ruhe ? 0 : v < 0.7 ? 1 - smooth(v / 0.7) : smooth((v - 4) / 1.8); if (c.globalAlpha > 0.01) blit(c, zweigSchnee(), 0, v > 0 && v < 0.7 ? v * v * 300 : 0); c.globalAlpha = 1;
    if (v > 0 && v < 1.1) for (let i = 0; i < 6; i++) shape(c, ell(20 + i * 42 + Math.sin(i * 9) * 12, 20 + i * 8 + v * v * (330 + i % 3 * 90), 11 - i % 3 * 2), `rgba(255,255,255,${1 - v / 1.1})`, null);
    c.restore();
  }
}
let auf = { t: -9, x: 0 };                                     // letzter Aufschlag des Balls, nur fürs Bild
function eisringe(c, s) { // vom Tor läuft einmal ein Lichtring übers Eis, wo der Ball aufschlägt ein kleiner
  const { V, t, goalT: g } = s, e = t - auf.t; if (s.calm || (g > 1.9 && !(e >= 0 && e < 0.6))) return;
  c.save(); c.beginPath(); c.rect(V.x0 - 60, FT + 8, V.x1 - V.x0 + 120, V.y1 - FT); c.clip();
  if (g < 1.9) for (const [w, a] of [[26, 0.28], [9, 0.9]]) { const u = smooth(g / 1.9), r = 60 + u * 1750; c.lineWidth = w; c.strokeStyle = `rgba(${LICHT[s.goalI ? "s1" : "s0"]},${a * (1 - u)})`; c.beginPath(); c.ellipse(s.goalI ? 80 : W - 80, G, r, r * 0.3, 0, 0, TAU); c.stroke(); }
  if (e >= 0 && e < 0.6) { const u = e / 0.6; c.lineWidth = 5 * (1 - u) + 1; c.strokeStyle = `rgba(240,250,255,${0.85 * (1 - u)})`; c.beginPath(); c.ellipse(auf.x, G + 2, 22 + u * 88, 6 + u * 24, 0, 0, TAU); c.stroke(); }
  c.restore();
}

function mid(c, s) {
  const { t, V, goalT: g } = s, k = lage(s), an = g < JUBEL, sf = s.goalI ? "s1" : "s0";
  if (an && !s.calm) feuerwerk(c, g, V);
  if (!s.lite) {
    for (let i = 0; i < 4; i++) { const [x, y] = seil((t * 0.012 + i / 4) % 1), l = gondel(); c.drawImage(l.cv, x - 18, y - 3, l.w * 0.7, l.h * 0.7); } schneeEbene(c, s, 1, V.y0, FT);
    for (const [x, y] of [[159, 132], [364, 104], [1318, 154]]) for (let i = 0; i < 2; i++) { const q = (t * 0.16 + i / 2) % 1, r = (8 + q * 17) * 1.04; c.globalAlpha = Math.sin(q * Math.PI); c.drawImage(rauch().cv, x + Math.sin(q * 4 + x) * 10 + q * 26 - r, y - q * 84 - r, r * 2, r * 2); } c.globalAlpha = 1;
  }
  const lawine = g < 6.2 && !s.calm; if (lawine) daecher(c, g);
  if (an) FENSTER.forEach(([x, y, w, h], i) => { // Fenster hell, Bewohner tauchen auf und jubeln
    const q = smooth((g - 0.2 - (i % 4) * 0.12) / 0.3) * (1 - smooth((g - JUBEL + 0.6) / 0.5)); fensterlicht(c, x + w / 2, y + h / 2, q * (0.8 + 0.2 * Math.sin(g * 5 + x))); if (q < 0.05) return;
    const l = bewohner(i % 3), z = h * 1.12 / l.h, hop = q * (1 - (s.calm ? 0 : 0.14 * Math.abs(Math.sin(g * 6 + i)))); c.drawImage(l.cv, 0, 0, l.cv.width, l.cv.height * hop, x + w / 2 - l.w * z / 2, y + h - l.h * z * hop, l.w * z, l.h * z * hop);
  });
  blit(c, masten(!lawine)); atmen(c, s, "kette", an ? sf : "bunt"); atmen(c, s, "baum", an ? sf : "bunt");
  stern(c, 1662, 14, 24 + k.hoch * 9, s.calm ? 0 : Math.sin(t * 1.3) * 0.08 + k.hoch * Math.sin(g * 6) * 0.25);
  schneemann(c, s, k, an, sf); publikum(c, s); blit(c, bande(V, k.hoch < 0.4)); if (!s.lite && !an) dampf(c, t); eisringe(c, s); if (an) arme(c, s, k);
}

// ---------- 7 Layouts und Physik ----------
const haufen = (x, w, h) => ({ t: "haufen", x, y: G - h / 2, w, h, t0: -9, d: x > M ? -1 : 1, hitT: -9, hx: x, hy: G, hv: 0 });
const fang = (x, hand = 0) => ({ t: "faust", x, y: FY, r: 66, hand, t0: -9, d: 1 });   // hand 0: links und rechts im Wechsel
const LAYOUTS = [
  () => [fang(M), haufen(M - 205, 200, 84), haufen(M + 205, 200, 84)],                                          // Ein Fäustling
  () => [fang(M - 300, -1), fang(M + 300, 1), haufen(M, 260, 100)],                                             // Zwei Fäustlinge, ein großer Haufen
  () => [{ t: "schlitten", x: M, y: SY, w: 270, h: 24, t0: -9, d: 1 }, haufen(M - 560, 180, 66), haufen(M + 560, 180, 66)],   // Schlitten, Haufen vor den Toren
];
/** Grobe Vorschau: Haufen bremsen und schleudern (zur Mitte, der mittlere dorthin zurück, wo der Ball herkam), Fäustling und Schlitten halten den Ball kurz und werfen ihn zurück */
let vyAlt = 0;
function physik(s) {
  const { t, dt, st } = s, b = st.b, ph = phase(t);
  if (vyAlt > 240 && b.vy <= 0 && b.y > G - 70) auf = { t, x: b.x }; vyAlt = b.vy;
  for (const o of s.obs) {
    if (o.t === "haufen") {
      const u = (b.x - o.x) / (o.w / 2 + 8), drin = u > -1 && u < 1 && b.y + 24 > G - 4 - o.h * (1 - u * u);
      const e = t - o.t0;
      if (e >= 0 && e < SPANN) { [b.x, b.y] = korb(o, e); b.vx = b.vy = 0; if (e + dt >= SPANN) { b.vx = o.d * SCHLEUDER; b.vy = HOCH; } }
      else if (drin && e > SPANN + 0.9) Object.assign(o, { t0: t, hitT: t, hx: b.x, hy: b.y, hv: b.vx, d: o.x !== M ? Math.sign(M - o.x) : (b.vx || b.x - o.x) > 0 ? -1 : 1 });
      continue;
    }
    const e = t - o.t0;
    if (e >= 0 && e < HALT) { [b.x, b.y] = griff(o, e); b.vx = b.vy = 0; if (e + dt >= HALT) { b.vx = o.d * WURF; b.vy = STEIL; } }
    else if (ph.aktiv && ph.p < ENDE - HALT && e > ph.p) {
      const dx = b.x - o.x, dy = b.y - o.y, trifft = o.t === "faust" ? dx * dx + dy * dy < (o.r + b.r) ** 2 : b.vy > 0 && Math.abs(dx) < o.w / 2 && dy > -44 && dy < 6;
      if (trifft) { o.t0 = t; o.d = Math.abs(b.vx) > 30 ? -Math.sign(b.vx) : dx < 0 ? -1 : 1; }
    }
  }
}
export default { bg, mid, back: spielteile, obs, near, air, physik, make: (i = 0) => LAYOUTS[i]() };
