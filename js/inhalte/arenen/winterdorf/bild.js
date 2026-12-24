// Winterdorf: Ein Schneemann, größer als die Häuser, lehnt an der Bande der Eisbahn. Er döst, winkt (Lichterkranz kündigt
// den Fangplatz an), fängt den Ball und wirft ihn dorthin zurück, wo er herkam. Alles, was mitspielt, folgt aus o.z in
// mechanik.js (ph, k, hand, seite), der Rest aus der Zeit. Konturen: INK nur für Spielteile, Schneemann und Dorf sind weicher.
// Alle Orte gelten für die normale Feldbreite; mittig() rückt die Kulisse in die Mitte des Felds im laufenden Spiel.
import { FT, G, INK, JUBEL, TAU, W, W0, back, blit, box, clamp, ell, glow, inside, layer, lin, linX, mittig, mix, poly, rng, shape, smooth, star } from "../../zeichnen.js";

const { abs, atan2, ceil, cos, exp, hypot, max, min, PI, round, sign, sin } = Math;
const M = W0 / 2, L5 = "#2a2158", DK = "#5a4a9c";   // Konturen: L5 Schneemann und Zuschauer, DK Dorf im Dunst
const jubel = (g, calm) => (g >= JUBEL ? 0 : calm ? 1 : smooth(g / 0.3) * (1 - smooth((g - JUBEL + 0.6) / 0.6)));   // „Weniger Bewegung“: gleich die Endhaltung
/** Wie wenig Platz über der Bande ist: 0 am Computer, 1 am Handy quer, 2 dort mit Tasten unter dem Feld. Der Schneemann wird dann kleiner */
const enge = y0 => clamp((y0 + 205) / 122, 0, 1) + clamp((y0 + 83) / 115, 0, 1);
const stufe = (a, b, z, e) => (e < 1 ? mix(a, b, e) : mix(b, z, e - 1));
/** Fester Pfad als Text: M Punkt, L Linie, Q und C Kurven, Z zu */
const weg = d => { const l = d.match(/[A-Z][^A-Z]*/g).map(t => [t[0], (t.match(/-?[\d.]+/g) || []).map(Number)]); return c => l.forEach(([z, a]) => c[{ M: "moveTo", L: "lineTo", Q: "quadraticCurveTo", C: "bezierCurveTo", Z: "closePath" }[z]](...a)); };
/** Pfad aus Bögen: Anfang x, y, dann je Bogen Zugpunkt und Ziel */
const bogen = (a, zu) => c => { c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 4) c.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]); if (zu) c.closePath(); };
const oval = (c, col, x, y, rx, ry = rx, w = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, w, 0, TAU); c.fill(); };
const zieh = (c, w, col, pfad) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); pfad(); c.stroke(); };
const bild = (name, ...r) => layer("winterdorf-" + name, ...r);
const fern = (b, pfad, col, lw = 3) => shape(b, pfad, col, DK, lw);
/** fn mit verschobenem, gestrecktem Ursprung */
const bei = (c, x, y, k, fn, ky = k) => { c.save(); c.translate(x, y); c.scale(k, ky); fn(); c.restore(); };
/** Zwischenbild an x, y um kx, ky vergrößert */
const stempel = (c, l, x, y, kx, ky = kx) => bei(c, x, y, kx, () => blit(c, l), ky);

// ---------- Kulisse, einmal gezeichnet ----------
const HAEUSER = [[112, 306, 176, 98, 92, "#c9576a", 1], [322, 300, 150, 132, 84, "#e29a4e", 2], [506, 306, 128, 82, 70, "#4f8fb0", 3], [1280, 306, 132, 92, 74, "#58a08d", 4], [1836, 306, 176, 104, 92, "#d8774f", 5]];
const LICHTX = [[112, 24], [322, 26], [506, 20], [1280, 22], [1474, 64], [1662, 46], [1836, 24]];
function kulisse(b, R, boden) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, R.y0, 250, [[0, "#2c2f86"], [0.35, "#5a4db3"], [0.66, "#c173bd"], [0.87, "#ff9f93"], [1, "#ffcf95"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  const r = rng(12); b.fillStyle = "#fff4d6"; for (let i = 0; i < 46; i++) { const y = r(R.y0, 10); b.globalAlpha = r(0.25, 0.8) * clamp((40 - y) / 160, 0, 1); b.beginPath(); b.arc(r(R.x0, R.x1), y, r(1.2, 2.8), 0, TAU); b.fill(); } b.globalAlpha = 1;
  const tief = clamp((R.y0 + 330) / 110, 0, 1), mx = 420 - 52 * tief, my = -52 + 56 * tief;   // flaches Bild: Mond tiefer und weiter links
  glow(b, mx, my, 170, "255,240,200", 0.55); b.save(); b.translate(mx, my); b.rotate(-0.35); b.fillStyle = "#ffeeb8"; b.beginPath(); b.arc(0, 0, 44, 0.75, TAU - 0.75); b.quadraticCurveTo(-24, 0, 44 * cos(0.75), 44 * sin(0.75)); b.fill(); b.restore();
  glow(b, M, 210, 760, "255,206,150", 0.8, 0.62);
  gipfel(b, [[-260, 250], [-60, 90], [60, 132], [215, -8], [330, 92], [410, 60], [600, 250]]);
  gipfel(b, [[1180, 250], [1370, 72], [1450, 110], [1600, -26], [1730, 100], [1830, 70], [2080, 250]]);
  huegel(b, R, 226, 20, 0.0062, "#8f93dc", 0); wald(b, R, 216, 0.0062, 20, 0, "#5a5cae", 19);
  huegel(b, R, 262, 14, 0.009, "#a9b7ef", 2); wald(b, R, 262, 0.009, 14, 2, "#4a5aa6", 41);
  b.fillStyle = lin(b, 262, FT, [[0, "#c3d2fb"], [1, "#9db2ee"]]); b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 12) b.lineTo(x, 288 - sin(x * 0.011 + 1) * 7); b.lineTo(R.x1, FT); b.fill();
  tanne(b, -120, 306, 1.15); tanne(b, -34, 312, 0.8);
  HAEUSER.slice(0, 3).forEach(h => haus(b, ...h));
  haus(b, ...HAEUSER[3]); bude(b, 1474, 308); haus(b, ...HAEUSER[4]); tanne(b, 1920, 314, 0.9);
  b.fillStyle = lin(b, 110, FT, [[0, "#f0b4ce00"], [0.4, "#f0bad45c"], [1, "#cebef075"]]); b.fillRect(R.x0, 110, w, FT - 110);   // Dunst: der Ball hebt sich vom Dorf ab
  for (const [x, y, q, h] of FENSTER) { b.fillStyle = "#ffe28c80"; b.fillRect(x + 2, y + 5, q - 4, h - 7); glow(b, x + q / 2, y + h / 2, q * 1.2, "255,214,130", 0.45); }
  lichterfest(b); eis(b, R, boden);
}
function gipfel(b, pts) {
  const f = pts[0][0] < M ? 1 : -1; shape(b, poly(pts), "#9a78c8", null);
  inside(b, poly(pts), () => { for (let i = 1; i < pts.length - 1; i += 2) { const [x, y] = pts[i]; bei(b, x, y, (250 - y) / 100, () => {   // Schatten, Schneekappe, Schatten auf dem Schnee
    shape(b, poly([[0, 0], [f * 10, 35], [f * -6, 60], [f * 10, 101], [f * -150, 101]]), "#7a63b8", null);
    shape(b, weg("M0-2L36 34L17 27L7 42L-6 27L-18 38L-38 32Z"), "#f7c3d3", null); shape(b, poly([[0, -2], [f * -38, 36], [f * -18, 40], [f * -3, 20]]), "#8260be6b", null);
  }); } });
}
const hy = (x, y, a, f, ph) => y - sin(x * f + ph) * a;
function huegel(b, R, y, a, f, col, ph) { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1 + 10; x += 10) b.lineTo(x, hy(x, y, a, f, ph)); b.lineTo(R.x1, FT); b.fill(); }
function wald(b, R, y, f, a, ph, col, seed) {
  const r = rng(seed); for (let x = R.x0; x < R.x1; x += r(17, 44)) { if (r() < 0.28) x += 50; const h = r(24, 48), g = hy(x, y, a, f, ph) + 5; b.fillStyle = col; for (const [k, q] of [[0, 1], [0.32, 0.76], [0.6, 0.5]]) { b.beginPath(); b.moveTo(x - 12 * q, g - h * k); b.lineTo(x, g - h * (k + 0.5)); b.lineTo(x + 12 * q, g - h * k); b.fill(); } }
}
function tanne(b, x, y, k, col = "#4b8292") {
  bei(b, x, y, k, () => { const lw = 3 / k; fern(b, box(-9, -22, 18, 26, 3), "#6a3f55", lw);
    for (const [dy, w, h] of [[-14, 74, 82], [-64, 60, 74], [-110, 44, 66]]) bei(b, 0, dy, 1, () => {
      const p = bogen([0, -h, w * 0.42, -h * 0.34, w, 0, w * 0.5, 13, 0, 7, -w * 0.5, 13, -w, 0, -w * 0.42, -h * 0.34, 0, -h]);
      shape(b, p, col, null); inside(b, p, () => { b.fillStyle = "#181e5a4c"; b.fillRect(x < M ? -90 : 6, -200, 84, 300); shape(b, bogen([0, -h - 4, 0, -h - 4, w * 0.62, -h * 0.3, w * 0.3, -h * 0.2, w * 0.2, -h * 0.42, 0, -h * 0.12, w * -0.2, -h * 0.42, w * -0.34, -h * 0.2, w * -0.62, -h * 0.3]), "#e9efff", null); }); fern(b, p, null, lw);
    });
  });
}
function fenster(b, x, y, w, h, rund) {
  glow(b, x + w / 2, y + h / 2, w * 1.5, "255,196,96", 0.55);
  fern(b, box(x, y, w, h, rund ? [w / 2, w / 2, 3, 3] : 3), lin(b, y, y + h, [[0, "#fff0a6"], [1, "#ffb648"]])); b.fillStyle = DK; b.fillRect(x + w / 2 - 1.5, y, 3, h); b.fillRect(x, y + h * 0.5, w, 3);
  fern(b, bogen([x - 5, y + h + 3, x + w / 2, y + h - 8, x + w + 5, y + h + 3], 1), "#eef3ff");
}
/** Fenster eines Hauses [x, y, Breite, Höhe]; das erste sitzt im Giebel */
function scheiben([x, y, w, h, dach, , art]) {
  const t = art % 2 ? 1 : -1, fy = y - h * 0.5 - 18, l = [[x - 14, y - h - dach * 0.42, 28, 30], [x - t * w * 0.24 - 16, fy, 32, 34]];
  return h > 120 ? [...l, [x + t * w * 0.22 - 15, fy - 18, 30, 30]] : l;
}
const FENSTER = HAEUSER.flatMap(scheiben);
function haus(b, x, y, w, h, dach, col, art) {
  const l = x - w / 2, o = y - h, hell = x < M ? 1 : -1, wand = poly([[l, y], [l, o], [x, o - dach], [l + w, o], [l + w, y]]);
  fern(b, box(x + w * 0.2, o - dach * 0.92, 24, 60, 2), "#8c5468"); shape(b, box(x + w * 0.2 - 5, o - dach * 0.92 - 11, 34, 14, 7), "#eef3ff", DK, 3.5);
  fern(b, wand, col);
  inside(b, wand, () => {
    b.fillStyle = "#28186042"; b.fillRect(hell > 0 ? l : l + w * 0.6, o - dach, w * 0.4, h + dach);
    b.fillStyle = "#401e468c"; if (art % 2) { b.fillRect(l, o - 3, w, 8); b.fillRect(x - 4, o - dach, 8, dach * 0.4); b.fillRect(l, y - h * 0.44, w, 6); } else for (let k = 1; k < 8; k++) b.fillRect(l, y - k * 17, w, 2.5);
  });
  b.beginPath(); wand(b); b.stroke();
  const ziegel = poly([[l - 20, o + 8], [x, o - dach - 14], [l + w + 20, o + 8], [l + w + 6, o + 14], [x, o - dach + 12], [l - 6, o + 14]]);
  fern(b, ziegel, "#8e3f63"); inside(b, ziegel, () => { zieh(b, 3, "#2a215899", () => { for (let q = -9; q <= 9; q++) { const u = q / 9, X = x + u * (w / 2 + 18), Y = o - dach + abs(u) * (dach + 18); b.moveTo(X - 3, Y - 20); b.lineTo(X + 3, Y + 20); } }); });
  scheiben([x, y, w, h, dach, col, art]).forEach((f, i) => { fenster(b, ...f, i === 0); });
  const tuer = art % 2 ? 1 : -1;
  fern(b, box(x + tuer * w * 0.22 - 17, y - 56, 34, 56, [17, 17, 0, 0]), "#5a3357"); shape(b, ell(x + tuer * w * 0.22, y - 36, 9), null, "#6fbf7a", 5);
}
function haube(b, [x, y, w, h, dach]) {
  const d = x < M ? 1 : -1, q = w / 2, f = 8 - dach;
  bei(b, x, y - h, 1, () => {
    fern(b, c => { for (const s of [-1, 1]) { const a = s * q, P = (dx, v, ex, u) => c.quadraticCurveTo(a + s * dx, v, a + s * ex, u), l = [[28, -6, 20, 12], [8, 20, 2, 6], [-6, 8, -12, -6]];
      if (s < 0) { c.moveTo(-6, f); c.lineTo(a + 12, -6); P(-6, 8, 2, 6); P(8, 20, 20, 12); P(28, -6, 10, -14); c.lineTo(-12, f - 25); c.quadraticCurveTo(0, f - 34, 12, f - 25); }
      else { c.lineTo(a + 10, -14); l.forEach(z => P(...z)); c.lineTo(6, f); c.quadraticCurveTo(0, f - 5, -6, f); } } }, lin(b, f - 32, 14, [[0, "#fff"], [1, "#b9c9fa"]]));
    zieh(b, 4, "#ffd6bee6", () => { b.moveTo(d * 12, f - 17); b.lineTo(d * (q + 2), -10); });
  });
}
function bude(b, x, y) {
  bei(b, x - 88, y, 1, () => {
    fern(b, box(8, -112, 160, 112, 3), "#7b4761"); fern(b, box(18, -88, 140, 50, 3), lin(b, -88, -38, [[0, "#ffe89c"], [1, "#ffb04c"]])); glow(b, 88, -62, 120, "255,196,96", 0.5, 0.7);
    for (const [dx, col] of [[42, "#e8564f"], [72, "#4f9fc9"], [104, "#f7f0dc"], [132, "#58b087"]]) { fern(b, ell(dx + 10, -51, 6), null); fern(b, box(dx - 9, -61, 18, 21, 4), col); }
    fern(b, box(0, -40, 176, 13, 4), "#b87055"); b.fillStyle = "#2a215859"; for (let k = 1; k < 6; k++) b.fillRect(8 + k * 27, -26, 3, 26);
    for (let k = 0; k < 7; k++) bei(b, k * 27 - 6, 0, 1, () => fern(b, weg("M0-118L27-118L27-92Q13.5-74 0-92Z"), k % 2 ? "#f4ecf2" : "#dc4f5f", 3.5));
    fern(b, weg("M-14-114Q-20-136 16-140Q88-160 164-140Q200-134 190-114Q150-106 130-114Q88-104 50-114Q20-104-14-114"), "#f1f5ff");
    fern(b, ell(88, -170, 25), "#5a3357"); shape(b, ell(99, -167, 6), null, "#ffe3b0", 3); shape(b, box(75, -176, 23, 20, 5), "#ffe3b0", null); shape(b, weg("M82-179Q87-184 82-189M91-179Q96-184 91-189"), null, "#ffe3b0", 2.5);   // Schild: Becher mit Dampf
  });
}
/** Eisbahn: kornblumenblau; Dorf, Baum und Schneemann spiegeln sich in welligen Streifen */
function eis(b, R, { pitch, fieldLines, front }) {
  const w = R.x1 - R.x0, T = b.getTransform(), hoch = 300, cv = document.createElement("canvas"); cv.width = ceil(w * T.a); cv.height = ceil(hoch * T.a);
  const c = cv.getContext("2d"); c.drawImage(b.canvas, -(R.x0 * T.a + T.e), -((FT - hoch) * T.a + T.f));
  c.setTransform(T.a, 0, 0, T.a, -R.x0 * T.a, -(FT - hoch) * T.a); c.lineJoin = c.lineCap = "round"; c.save(); c.translate(M, FT); if (R.y0 > -260) c.scale(0.8, 0.68); c.translate(-M, -FT); blit(c, koerper()); blit(c, schalBild(), M, 160); blit(c, kopf(), M, 78); c.restore(); blit(c, bande(false));
   // klein und wieder groß: Konturen lösen sich auf, es bleiben weiche Farbflächen
  const kl = document.createElement("canvas"), f = 9 * T.a; kl.width = ceil(cv.width / f); kl.height = ceil(cv.height / f); const kc = kl.getContext("2d"); kc.imageSmoothingQuality = "high"; kc.drawImage(cv, 0, 0, kl.width, kl.height); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(kl, 0, 0, cv.width, cv.height);
  b.fillStyle = "#4d86d0"; b.fillRect(R.x0, FT, w, R.y1 - FT); pitch(b, "#4f8ad4", "#4983ce", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  b.save(); b.setTransform(1, 0, 0, 1, 0, 0); const px = max(1, round(1.8 * T.a)), y0 = round(FT * T.a + T.f), n = ceil(234 * T.a / px);   // ganze Pixel, sonst entstehen Streifen
  for (let k = 0; k < n; k++) { const u = k / n, q = u * 130; b.globalAlpha = 0.72 * (1 - u) ** 2; b.drawImage(cv, 0, (hoch - u * 299 - 2.3) * T.a, cv.width, 2.3 * T.a, R.x0 * T.a + T.e + sin(q * 0.42 + sin(q * 0.13) * 2) * (1.5 + u * 13) * T.a, y0 + k * px, cv.width, px); }
  b.restore();
  b.globalAlpha = 1; b.globalCompositeOperation = "screen"; glow(b, M, FT + 16, 980, "255,140,120", 0.34, 0.2);
  for (const [x, q] of LICHTX) { glow(b, x + (x - M) * 0.03, FT + 6, q * 1.7, "255,150,70", 0.85, 330 / (q * 1.7)); for (let k = 0; k < 9; k++) glow(b, x + (k % 2 ? 7 : -7) * (1 + k * 0.4) + (x - M) * k * 0.008, FT + 16 + k * 27, q * (1.5 + k * 0.04), "255,170,90", 0.42 * (1 - k / 10), 0.16); }
  b.globalCompositeOperation = "source-over";
  b.fillStyle = "#e1f0ff1a"; for (const [x, q] of [[250, 120], [430, 40], [1180, 150], [1390, 46], [1700, 90]]) { b.beginPath(); b.moveTo(x + 120, FT); b.lineTo(x + 120 + q * 0.8, FT); b.lineTo(x - 210 + q * 1.3, R.y1); b.lineTo(x - 210, R.y1); b.fill(); }
  b.fillStyle = lin(b, FT + 120, R.y1, [[0, "#1a227800"], [1, "#1a22786b"]]); b.fillRect(R.x0, FT + 120, w, R.y1 - FT - 120);
  const r = rng(88); b.lineCap = "round"; for (let i = 0; i < 46; i++) { const x = r(R.x0, R.x1), y = r(FT + 26, R.y1), k = 0.45 + (y - FT) / 420, l = r(50, 190) * k, a = r(-0.5, 0.5); zieh(b, r(1.4, 2.8), `rgba(232,244,255,${r(0.16, 0.42)})`, () => { b.ellipse(x, y, l, l * r(0.12, 0.34), a * 0.3, r(0, 3), r(3.6, 5.4)); }); }
  b.restore();
  fieldLines(b, "#ffffffe6");
  const s = rng(5); b.fillStyle = "#dfe8ff"; b.beginPath(); b.moveTo(R.x0, FT - 4); b.lineTo(R.x0, FT + 7); for (let x = R.x0; x < R.x1; x += 46) b.quadraticCurveTo(x + 23, FT + s(6, 17), x + 46, FT + 5); b.lineTo(R.x1, FT - 4); b.fill();
  front(b);
}

// ---------- Dorf je Bild ----------
const LICHT = { warm: "255,206,110", glut: "255,164,84", rot: "255,120,96", gruen: "130,232,170", blau: "130,200,255", s0: "255,130,50", s1: "60,220,245" };
const FARBEN = { schal: ["warm"], kette: ["warm", "glut", "warm", "rot"], baum: ["warm", "rot", "gruen", "blau"] };
const birne = (b, x, y, art, r = 7) => { glow(b, x, y, r * 4.2, LICHT[art], 0.75); fern(b, ell(x, y, r), `rgb(${LICHT[art]})`); oval(b, "#ffffffd9", x - 2, y - 2, r * 0.34); };
const KETTEN = [[-420, 40, 96, 34, 96], [96, 34, 604, 66, 86], [1190, 66, 1654, 58, 34], [1670, 58, 2210, 40, 100]];   // x0, y0, x1, y1, Durchhang
const BIRNEN = KETTEN.flatMap(([x0, y0, x1, y1, h]) => Array.from({ length: 9 }, (_, i) => { const u = (i + 1) / 10; return [mix(x0, x1, u), mix(y0, y1, u) + 4 * h * u * (1 - u) + 8]; }));
const BAUM = Array.from({ length: 15 }, (_, i) => { const z = i < 3 ? 0 : i < 8 ? 1 : 2, u = (i - [0, 3, 8][z]) / [2, 4, 6][z] - 0.5; return [1662 + u * [66, 124, 176][z], [146, 214, 290][z] - abs(u) * 14 + (1 - 4 * u * u) * 8]; });
const SCHAL = Array.from({ length: 9 }, (_, i) => { const u = (i + 0.5) / 9; return [mix(-158, 158, u), -8 + 136 * u * (1 - u)]; });
const leuchte = art => bild("leuchte" + art, -32, -32, 32, 32, b => birne(b, 0, 0, art));
/** Lämpchen brennen schon im Hintergrund; je Bild atmet jedes siebte, beim Tor leuchten alle in Teamfarbe */
function atmen(c, s, pkt, name, k) {
  const an = s.goalT < JUBEL; if (s.calm && !an) return;
  pkt.forEach(([x, y], i) => { if (!an && i % 7) return; c.globalAlpha = an ? 0.75 + 0.25 * sin(s.calm ? 1 : s.goalT * 6.6 + i * PI) : 0.5 + 0.5 * sin(s.t * 1.8 + i * 1.7); stempel(c, leuchte(an ? "s" + s.goalI : FARBEN[name][i % FARBEN[name].length]), x, y, k); });
  c.globalAlpha = 1;
}
function lichterfest(b) {
  HAEUSER.forEach(h => haube(b, h));
  zieh(b, 2.5, DK, () => { for (const [x0, y0, x1, y1, h] of KETTEN) { b.moveTo(x0, y0); b.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 2 * h, x1, y1); } });
  for (const x of [96, 604, 1190]) { fern(b, box(x - 6, 30, 12, 292, 3), "#8a6cab"); fern(b, bogen([x - 13, 34, x, 10, x + 13, 34], 1), "#f1f5ff", 4); }
  tanne(b, 1662, 316, 1.72, "#46928f"); fern(b, box(1626, 296, 72, 28, 4), "#8c5468", 4); stern(b, 24, 0); BIRNEN.forEach(([x, y], i) => birne(b, x, y, FARBEN.kette[i % 4], 5)); BAUM.forEach(([x, y], i) => birne(b, x, y, FARBEN.baum[i % 4]));
}
const fensterlicht = (c, x, y, a) => { c.globalAlpha = a; blit(c, bild("fensterlicht", -80, -80, 80, 80, b => glow(b, 0, 0, 80, "255,214,120", 0.9)), x, y); c.globalAlpha = 1; };
function stern(c, r, a) { c.save(); c.translate(1662, 14); c.rotate(a); c.scale(r / 24, r / 24); blit(c, bild("stern", -80, -80, 80, 80, b => { glow(b, 0, 0, 80, "255,214,120", 0.8); shape(b, star(0, 0, 12, 24), "#ffdd63", L5, 4); })); c.restore(); }
/** Fläche mit warmem Licht nur auf der Seite der Laternen (d = 1: von links) */
function warm(b, path, fill, d = 1, line = L5, lw = 4, licht = 9) { shape(b, path, fill, null); inside(b, path, () => { b.save(); b.translate(d * licht * 0.42, licht * 0.3); zieh(b, licht, "#ffd696d9", () => path(b)); b.restore(); }); shape(b, path, null, line, lw); }
const SCHNEE = [[0, "#fff"], [0.5, "#eef4ff"], [1, "#b9cdfc"]];
/** Schneemütze: liegt auf Köpfen, die im Haufen stecken */
const schneehut = () => bild("schneehut", -52, -40, 52, 20, b => shape(b, weg("M-46 8Q-46-10-28-14Q-16-36 4-31Q24-34 30-14Q47-8 46 8Q38 17 28 8Q16 19 2 9Q-12 18-24 8Q-36 17-46 8"), lin(b, -32, 14, SCHNEE), INK, 5));
/** Zuschauer hinter der Bande (y = 0 ist ihre Kante): Platz, Art, Licht von, Augen [Abstand, Höhe]. Farben gedämpft, damit Ball und Köpfe davor klar bleiben */
const PUBLIKUM = [[214, "pinguin", 1, 9, -52], [414, "fuchs", 1, 11, -50], [1368, "hase", 1, 10, -47], [1572, "pingu", -1, 9, -52]];
const PFOTE = { pinguin: "#3d488c", pingu: "#3d488c", fuchs: "#cb7048", hase: "#b8aedb" };
const tier = (art, froh, d) => bild(`${art}-${+froh}`, -79, -180, 79, 26, b => { 
  b.scale(1.4, 1.4);
  const F = PFOTE[art], pingu = art[0] === "p", [stoff, muetze] = { pinguin: ["#cf9a52", "#378aa8"], pingu: ["#4a9679", "#b94b68"], fuchs: ["#438a7e"], hase: ["#b95670", "#6a9fcf"] }[art];
  if (art === "fuchs") { warm(b, ell(32, -14, 13, 27, 0.5), F, d); shape(b, ell(41, -34, 8, 10, 0.5), "#d9c6cc", null); }
  if (froh) for (const e of [-1, 1]) { warm(b, ell(e * 32, -46, 8.5, 21, e * 0.55), pingu ? F : stoff, d, L5, 4, 6); if (!pingu) shape(b, ell(e * 40, -62, 9), F, L5, 3.5); }
  if (pingu) {
    warm(b, ell(0, -28, 29, 42), F, d); b.fillStyle = "#c6c2e8"; b.beginPath(); b.ellipse(-9, -48, 12, 13, 0, 0, TAU); b.ellipse(9, -48, 12, 13, 0, 0, TAU); b.fill(); b.beginPath(); b.ellipse(0, -8, 20, 26, 0, 0, TAU); b.fill();
    if (art === "pinguin") { warm(b, weg("M-27-60Q-24-88 0-88Q24-88 27-60Q0-70-27-60"), muetze, d, L5, 4, 7); shape(b, ell(0, -90, 8), "#fff", L5, 3.5); }
    else { zieh(b, 11, L5, () => { b.arc(0, -46, 31, PI + 0.25, TAU - 0.25); }); b.lineWidth = 5; b.strokeStyle = muetze; b.stroke(); for (const e of [-1, 1]) shape(b, ell(e * 30, -47, 9, 11), muetze, L5, 3.5); }
    shape(b, box(-28, -31, 56, 12, 6), stoff, L5, 3.5); shape(b, box(art === "pinguin" ? 8 : -20, -27, 12, 25, 5), stoff, L5, 3.5); shape(b, froh ? poly([[-9, -47], [9, -47], [0, -32]]) : poly([[-8, -45], [8, -45], [0, -36]]), "#dd9446", L5, 3);
  } else {
    warm(b, ell(0, 0, 27, 36), stoff, d);
    for (const e of [-1, 1]) if (art === "fuchs") { warm(b, poly([[e * 7, -70], [e * 25, -96], [e * 31, -58]]), F, d, L5, 4, 7); shape(b, poly([[e * 14, -70], [e * 23, -83], [e * 25, -64]]), "#8a3f52", null); }
      else { b.save(); b.translate(e * 11, -64); b.rotate(e * (froh ? 0.32 : e > 0 ? 0.5 : 0.08)); warm(b, ell(0, -26, 9, 28), F, d, L5, 4, 7); shape(b, ell(0, -24, 4, 18), "#ffafc0", null); b.restore(); }
    warm(b, ell(0, -48, art === "fuchs" ? 32 : 28, 25), F, d); b.fillStyle = "#d8c8d8"; b.beginPath(); b.ellipse(-10, -37, 13, 10, 0.3, 0, TAU); b.ellipse(10, -37, 13, 10, -0.3, 0, TAU); b.fill();
    if (froh) shape(b, weg("M-8-35L8-35Q6-23 0-23Q-6-23-8-35"), "#7c2850", L5, 3); else { zieh(b, 3, L5, () => { b.arc(-4, -36, 4, 0.2, PI - 0.4); b.moveTo(8, -35); b.arc(4, -36, 4, 0.4, PI - 0.2); }); }
    shape(b, ell(0, -41, art === "fuchs" ? 5.5 : 4.5, 4), art === "fuchs" ? L5 : "#ff8fa3", null); shape(b, box(-25, -25, 50, 11, 5), art === "fuchs" ? "#cfa35e" : muetze, L5, 3.5);
  }
  b.fillStyle = "#ff788c80"; for (const e of [-1, 1]) { b.beginPath(); b.ellipse(e * 20, -40, 6, 4, 0, 0, TAU); b.fill(); }
  if (froh) { const [, , , ax, ay] = PUBLIKUM.find(q => q[1] === art); zieh(b, 4, L5, () => { for (const e of [-1, 1]) { b.moveTo(e * ax - 6, ay + 2); b.arc(e * ax, ay + 2, 6, PI, TAU); } }); }
});
function pfoten(b, art) {
  const F = PFOTE[art];
  if (art === "fuchs") { shape(b, box(-18, -21, 36, 32, 7), "#5fb4e6", L5, 4); b.fillStyle = "#fff"; for (let i = -1; i <= 1; i++) { b.beginPath(); b.arc(i * 8, -4 + (i ? 0 : 3), 2.6, 0, TAU); b.fill(); } shape(b, ell(0, -20, 15, 4), "#7a4638", L5, 3); }
  for (const e of [-1, 1]) if (F === PFOTE.pinguin) shape(b, ell(e * 27, -2, 9, 16, e * -0.5), F, L5, 4); else { const x = e * (art === "fuchs" ? 19 : 21); shape(b, ell(x, art === "fuchs" ? 0 : 3, 11, 9), F, L5, 4); b.lineWidth = 2.5; b.beginPath(); b.moveTo(x - 3, 5); b.lineTo(x - 3, 10); b.moveTo(x + 4, 5); b.lineTo(x + 4, 10); b.stroke(); }
}
function publikum(c, s) {
  const { goalT: g } = s, j = jubel(g, s.calm), b = s.ball, froh = j > 0.4;
  PUBLIKUM.forEach(([x, art, d, ax, ay], i) => {
    const h = s.calm ? 0 : abs(sin(g * 6 + i * 0.8)) * j; c.save(); c.translate(x, 298 - h * 24);
    if (h) { c.scale(1 - h * 0.035, 1 + h * 0.057); c.rotate(sin(g * 6 + i) * 0.1 * j); }
    blit(c, tier(art, froh, d)); c.scale(1.4, 1.4);
    if (!froh) blit(c, bild("augen" + ax, -20, -8, 20, 8, z => { for (const e of [-1, 1]) { shape(z, ell(e * ax, 0, 4.2, 5), L5, null); shape(z, ell(e * ax + 1.4, -2, 1.5), "#fff", null); } }), clamp((b.x - x) / 200, -1, 1) * 3, ay + clamp((b.y - 230) / 200, -1, 1) * 2.5);
    c.restore();
  });
}
const bande = pf => bild("bande" + +pf, -700, 262, 2463, FT + 6, b => {
  const a = -700, e = 2463; b.fillStyle = "#6b5bb8"; b.fillRect(a, 298, e - a, FT - 298); b.fillStyle = "#ffffff1f"; for (let x = a; x < e; x += 280) b.fillRect(x, 298, 140, 32); b.fillStyle = "#4e4196"; b.fillRect(a, 321, e - a, 9);
  b.fillStyle = L5; for (let x = a; x < e; x += 140) b.fillRect(x - 2, 298, 4, 32); b.fillRect(a, FT - 1, e - a, 4);
  shape(b, c => { const r = rng(44); c.moveTo(a, 302); c.lineTo(a, 294); for (let x = a; x < e; x += 70) c.quadraticCurveTo(x + 35, 294 - r(5, 13), x + 70, 294); c.lineTo(e, 302); for (let x = e; x > a; x -= 35) c.quadraticCurveTo(x - 17, 302 + r(3, 11), x - 35, 302); c.closePath(); }, "#f1f5ff", L5, 4);
  if (pf) for (const [x, art] of PUBLIKUM) bei(b, x, 298, 1.4, () => pfoten(b, art));
});
const rauch = () => bild("rauch", -26, -26, 26, 26, b => oval(b, "#ece2fa8c", 0, 0, 25));
/** Feuerwerk: große Schneeflocken aus Licht */
const blume = gold => bild("blume" + gold, -170, -170, 170, 170, b => {
  const [f, hell] = gold ? ["255,200,90", "#fff0b8"] : ["80,226,224", "#dcfffb"]; glow(b, 0, 0, 168, f, 0.6);
  for (const [w, col] of [[15, `rgba(${f},.55)`], [7, hell]]) { zieh(b, w, col, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, C = cos(a), S = sin(a), P = (q, z) => [C * q - S * z, S * q + C * z]; b.moveTo(...P(26, 0)); b.lineTo(...P(116, 0)); for (const [q, l] of [[56, 22], [84, 28]]) { b.moveTo(...P(q + l, -l)); b.lineTo(...P(q, 0)); b.lineTo(...P(q + l, l)); } } }); }
  b.fillStyle = hell; b.beginPath(); b.arc(0, 0, 11, 0, TAU); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = cos(a) * 136, y = sin(a) * 136; b.moveTo(x + 7, y); b.arc(x, y, 7, 0, TAU); } b.fill();
});
function feuerwerk(c, g, y0) {
  const eng = stufe(1, 0.8, 0.5, enge(y0)); c.save(); c.beginPath(); c.rect(-700, y0 - 60, 3163, FT - y0 + 60); c.clip();
  [[268, 172, 0.1, 1, 1], [1392, 236, 0.5, 0, 1.05], [1440, 150, 1.6, 1, 0.95], [300, 250, 1.9, 0, 0.9]].forEach(([x, y, t0, gold, k], i) => { const e = (g - t0) / 1.9; if (e < 0 || e > 1) return; const q = k * eng * (0.15 + 0.85 * (1 - (1 - e) ** 3)); c.save(); c.globalAlpha = smooth(e / 0.16) * (1 - smooth((e - 0.55) / 0.45)); c.translate(x, y0 + (y + e * e * 40) * eng); c.rotate(i + e * 0.25); c.scale(q, q); blit(c, blume(gold)); c.restore(); });
  c.restore();
}
function eisring(c, s) {
  const g = s.goalT; if (s.calm || g > 1.9) return;
  c.save(); c.beginPath(); c.rect(s.x0, FT + 8, s.x1 - s.x0, 600); c.clip();
  for (const [w, a] of [[26, 0.28], [9, 0.9]]) { const u = smooth(g / 1.9), r = 60 + u * 1750; zieh(c, w, `rgba(${LICHT[s.goalI ? "s1" : "s0"]},${a * (1 - u)})`, () => { c.ellipse(s.goalI ? M - W / 2 + 80 : M + W / 2 - 80, G, r, r * 0.3, 0, 0, TAU); }); }
  c.restore();
}

// ---------- Schneemann ----------
/** Fäustlinge des gezeigten Stands: Platz, Seite d des Arms, Phase, wach = wie munter er dabei ist */
function fanghaende(s) {
  return (s.st?.obs || []).flatMap((o, i) => {
    if (o.t !== "winterdorf-hand") return [];
    const z = s.view?.obsP?.[i]?.z || o.z, x = o.x - W / 2 + M, sek = z.k * WINKEN;
    return [{ ...z, x, y: o.hoehe, r: o.r, d: abs(x - M) > 1 ? sign(x - M) : z.hand, sek, wach: { ruhe: 0, winkt: smooth(sek / 0.35), weg: 1 - smooth((z.k - 0.3) / 0.7) }[z.ph] ?? 1,
      rein: z.ph === "winkt" ? back((sek - WINKEN + 0.42) / 0.42) : z.ph === "ruhe" ? 0 : 1, raus: z.ph === "weg" ? smooth(z.seite ? (z.k - 0.35) / 0.65 : z.k) : 0 }];
  });
}
/** Stand des Bilds: Fäustlinge, Kopf, Blick und Laune. mid oder lite merkt ihn für obs und air */
let lage = null;
function neueLage(s0) {
  const s = { ...s0, t: s0.calm ? 2 : s0.t, goalT: s0.wdh ? 9 : s0.goalT, y0: s0.y0 + 60 }, b0 = s.view?.b ?? s.st?.b;   // die Wiederholung zeigt das Spiel, nicht den Jubel
  s.ball = b0 ? { ...b0, x: b0.x - W / 2 + M } : { x: M + 200, y: 300 }; s.F = fanghaende(s);
  const { t, goalT: g, F, ball: b } = s, e = enge(s.y0), hoch = jubel(g, s.calm), halt = F.find(o => o.ph === "haelt"), wippt = s.calm ? 0 : 1;
  const zk = stufe(1, 0.68, 0.45, e), y0 = stufe(68, 159, 226, e), wach = max(hoch, ...F.map(o => o.wach));
  const zur = F.length === 1 ? -F[0].d * max(clamp(F[0].rein, 0, 1), F[0].wach * min(e, 1)) * (1 - F[0].raus) * (1 - hoch) * stufe(64, 164, 172, e) : 0;   // linst am Fäustling vorbei; ist er klein, macht er dem Kranz schon beim Winken Platz
  const nah = clamp(1.35 - hypot(b.x - M - zur, (b.y - y0) * 1.1) / 330, 0, 1) * (1 - hoch), lx = halt ? halt.seite : clamp((b.x - M - zur) / 560, -1, 1), ly = halt ? 0.3 : clamp((b.y - y0 - 80) / 330, -1, 1);
  const hops = abs(sin(g * 6)) * hoch * wippt;
  s.k = { e, zk, hoch, wach, halt, nah, lx: lx * max(wach, nah * 0.7), ly: mix(0.7, ly, max(wach, nah)), hops, x: M + lx * 16 * wach + zur, y: y0 + (1 - wach) * 9 - (hoch * 12 + hops * 10) * stufe(1, 0.1, 0.1, e) + sin(t * 1.5) * (1 + 2 * (1 - wach)) * wippt, zur, dreh: lx * 0.05 * wach + zur * stufe(0.0016, 0.0005, 0.0005, e) + (1 - wach) * 0.07 + sin(g * 6) * hoch * 0.08 * wippt };
  lage = s; return s;
}
const koerper = () => bild("koerper", M - 330, 110, M + 330, FT + 4, b => bei(b, M, 0, 1, () => {
  const p = c => { c.moveTo(-300, FT + 20); c.bezierCurveTo(-306, 190, -190, 128, 0, 128); c.bezierCurveTo(190, 128, 306, 190, 300, FT + 20); c.closePath(); };
  shape(b, p, lin(b, 130, FT, [[0, "#f4f7ff"], [0.5, "#d6e1ff"], [1, "#a3b5f0"]]), L5, 8);
  inside(b, p, () => {
    oval(b, "#5c64cc5c", 0, 176, 196, 78); oval(b, "#5c70d633", 0, 338, 270, 50);   // Schatten unter Kopf und Schal, zum Boden hin kühler
    for (const [w, col] of [[26, "#ffb29699"], [12, "#ffe8ccf2"]]) zieh(b, w, col, () => { for (const d of [-1, 1]) { b.moveTo(d * 290, FT); b.bezierCurveTo(d * 294, 196, d * 186, 139, d * 90, 137); } });   // warmes Randlicht
    for (const o of [[-196, 218, 40, 11, -0.72], [-236, 262, 13, 7, -0.8], [184, 206, 26, 8, 0.7]]) oval(b, "#ffffff9e", ...o);
  });
  shape(b, ell(0, 236, 12, 11), "#5b5aa0", L5, 4.5); oval(b, "#ffffff73", -4, 232, 4, 2.6, -0.6);   // Knöpfe: Kohle und Lebkuchen
  shape(b, weg("M0 293C-34 270-17 247 0 261C17 247 34 270 0 293"), "#c07a45", L5, 5); for (const [x, y] of [[-9, 265], [9, 265], [0, 281], [0, 270]]) oval(b, "#fff3e0", x, y, 2.4);
}));
const kopf = () => bild("kopf", -170, -140, 170, 140, b => {
  const p = ell(0, 0, 152, 120); shape(b, p, lin(b, -120, 120, [[0, "#f4f7ff"], [0.5, "#cfdbfd"], [1, "#97abea"]]), L5, 7);
  inside(b, p, () => {
    b.fillStyle = "#5c64c842"; b.beginPath(); b.ellipse(0, 0, 152, 120, 0, 0, TAU); b.ellipse(-4, -26, 158, 118, 0, 0, TAU, true); b.fill("evenodd"); oval(b, "#4e52ba4c", -6, -112, 116, 34);
    for (const [w, col] of [[24, "#ffb29699"], [11, "#ffead0f2"]]) zieh(b, w, col, () => { b.ellipse(0, 0, 144, 112, 0, -0.95, 0.6); b.moveTo(-119, 63); b.ellipse(0, 0, 144, 112, 0, PI - 0.6, PI + 0.95); });
    oval(b, "#ffffffcc", -94, -50, 26, 10, -0.8);
  });
});
const hut = () => bild("hut", -140, -104, 140, 40, b => {
  const p = weg("M-82 6Q-76-34-84-62Q0-78 86-58Q76-30 84 6Z");
  shape(b, p, linX(b, -84, 84, [[0, "#6a55b2"], [0.4, "#4e4092"], [1, "#372c70"]]), L5, 6); inside(b, p, () => { b.fillStyle = "#e2475a"; b.fillRect(-90, -24, 180, 22); b.fillStyle = "#ffffff38"; b.fillRect(-90, -24, 180, 6); oval(b, "#ffffff2e", -62, -44, 7, 16); });
  shape(b, weg("M-130 6Q-132-10-110-8Q0 8 110-8Q132-10 130 6Q0 36-130 6"), "#43377f", L5, 6);
  shape(b, weg("M-93-58Q-88-80-50-80Q0-96 52-78Q94-76 92-56Q66-48 48-61Q16-53 0-63Q-34-49-54-61Q-74-46-93-58"), "#f4f7ff", L5, 5);
  shape(b, ell(34, -30, 19), "#ffcf62", L5, 5); shape(b, box(18, -9, 32, 6, 3), "#b87055", L5, 3);
});
/** Rotkehlchen: sitzt (flug < 0) oder fliegt mit ausgebreiteten Flügeln (flug 0..1: Flügelschlag); d = Blickrichtung */
function vogel(c, x, y, k, flug, d) {
  c.save(); c.translate(x, y); c.scale(k * d, k); const fl = (h, col, dx) => shape(c, bogen([dx + 5, -4, dx + 4, -14 - h * 0.7, dx - 14, -8 - h, dx - 15, -4 - h * 0.6, dx - 21, -2 - h * 0.55, dx - 16, 0 - h * 0.2, dx - 15, 5], true), col, L5, 3), h = 34 * flug - 6;
  if (flug < 0) shape(c, weg("M-3 14L-3 22M5 14L5 22"), null, L5, 3); else fl(h, "#8d6480", 9);
  shape(c, poly([[-11, 0], [-31, flug < 0 ? 9 : -5], [-29, flug < 0 ? 16 : 6], [-9, 10]]), "#8d6480", L5, 3); shape(c, ell(0, 2, 18, 15.5), "#b08a92", L5, 3.5); shape(c, ell(6.5, 4.5, 11, 10.5), "#ff4d33", null); shape(c, ell(3, 11, 8, 4), "#fff0e2", null);
  shape(c, poly([[17, -4], [28, 1], [17, 4]]), "#ffc94f", L5, 2.5); shape(c, ell(9, -5, 3.2), L5, null); shape(c, ell(10, -6, 1.1), "#fff", null);
  if (flug < 0) shape(c, ell(-6, 4, 10, 6.5, 0.35), "#8d6480", L5, 2.5); else fl(h, "#a87c90", 0); c.restore();
}
const schalBild = () => bild("schal", -200, -30, 200, 96, b => {
  const p = weg("M-168-22Q0 46 168-22Q184 0 166 16Q0 86-166 16Q-184 0-168-22");
  shape(b, p, "#d8455c", L5, 6); inside(b, p, () => { b.fillStyle = "#f2a24c"; for (let i = -4; i <= 4; i++) { b.save(); b.translate(i * 44, 28 - i * i * 2.4); b.rotate(-i * 0.09); b.fillRect(-7, -40, 14, 84); b.restore(); } shape(b, weg("M-200 8Q0 78 200 8L200 96L-200 96"), "#3c10503d", null); shape(b, weg("M-166-16Q0 52 166-16"), null, "#ffdcc866", 5); });
  for (const [x, y] of SCHAL) birne(b, x, y, "warm");
});
function schal(c, s, k, an) {
  const w = sin(s.t * 1.7) * 8 - k.hoch * 20, x = 118, e = c2 => { c2.moveTo(x - 24, 18); c2.quadraticCurveTo(x - 20 + w * 0.3, 62, x - 30 + w, 100); c2.lineTo(x + 22 + w, 104); c2.quadraticCurveTo(x + 32 + w * 0.3, 58, x + 24, 10); c2.closePath(); };
  blit(c, schalBild()); shape(c, e, "#d8455c", L5, 5); c.strokeStyle = "#f2a24c"; c.lineWidth = 11; c.lineCap = "butt"; c.beginPath(); c.moveTo(x - 23 + w * 0.6, 75); c.lineTo(x + 25 + w * 0.6, 78); c.stroke(); c.lineCap = "round";
  zieh(c, 9, L5, () => { for (const q of [-24, -9, 6, 18]) { c.moveTo(x + q + w, 104); c.lineTo(x + q + w * 1.2, 114); } }); c.strokeStyle = "#f2a24c"; c.lineWidth = 4; c.stroke();
  if (an) atmen(c, s, SCHAL, "schal", 1);
}
function gesicht(c, s, k) {
  const { t } = s, dx = k.lx * 34, dy = k.ly * 13, froh = k.hoch > 0.15, blinzelt = k.wach > 0.9 && !s.calm && t % 4.3 > 4.16;
  c.fillStyle = "#ff7a929e"; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 92 + dx * 0.8, 28 + dy, 24, 15, 0, 0, TAU); c.fill(); }
  c.lineCap = "round"; const spaeher = s.ball.x < k.x ? -1 : 1;   // dösend linst nur das Auge auf der Seite des Balls
  for (const d of [-1, 1]) {
    const x = d * 54 + dx, y = -14 + dy, off = blinzelt ? 0 : max(k.wach, d === spaeher ? smooth(k.nah * 2.4) * 0.8 : 0); c.strokeStyle = L5;
    if (froh || off < 0.2) { c.lineWidth = 11; c.beginPath(); if (froh) c.arc(x, y + 12, 21, PI + 0.25, TAU - 0.25); else c.arc(x, y - 8, 21, 0.35, PI - 0.35); c.stroke(); }
    else { const q = 1 + 0.14 * (k.halt ? 1 : k.nah); shape(c, ell(x, y, 22 * q, 27 * q * off), L5, null); shape(c, ell(x + 6 + k.lx * 6, y + (k.ly * 4 - 9) * off, 8.5 * q, 8.5 * q * off), "#fff", null); shape(c, ell(x - 6 + k.lx * 5, y + 10 * off, 4, 4 * off), "#ffffffbf", null); }
    const hb = froh ? -18 : mix(6, -6, k.wach) - k.nah * 13 * k.wach; zieh(c, 9, "#6a3f55", () => { c.moveTo(x - 20, y - 40 + hb - d * 4); c.quadraticCurveTo(x, y - 48 + hb, x + 20, y - 40 + hb + d * 4); });
  }
  const mx = dx * 0.9, my = 50 + dy * 0.8, staunt = k.wach > 0.6 && (k.halt || k.nah > 0.45);
  if (froh) { const p = q => { q.moveTo(mx - 46, my - 8); q.quadraticCurveTo(mx, my + 4, mx + 46, my - 8); q.bezierCurveTo(mx + 42, my + 52, mx - 42, my + 52, mx - 46, my - 8); q.closePath(); }; shape(c, p, "#7c2850", L5, 6); shape(c, ell(mx, my + 25, 19, 9), "#ff7f8f", null); }
  else if (staunt || k.wach < 0.4) shape(c, ell(mx, my + 14, staunt ? 14 : 8 + sin(t * 1.5) * 2, staunt ? 14 : 7), "#7c2850", L5, 5);
  else { c.fillStyle = L5; c.beginPath(); for (let i = -3; i <= 3; i++) { const X = mx + i * 14, Y = my + 18 - i * i * 2.3, r = 6 - abs(i) * 0.5; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.fill(); }
  const nx = dx * 1.12, ny = 14 + dy, vx = k.lx * 74 + 6, vy = 10 + k.ly * 26, len = hypot(vx, vy); c.save(); c.translate(nx, ny); c.rotate(atan2(vy, vx)); c.scale(max(0.45, len / 66), 1);
  blit(c, bild("moehre", -26, -26, 82, 26, b => { const n = weg("M0-19Q-23 0 0 19Q62 10 72 0Q62-8 0-19Z"); shape(b, n, "#ff8a3d", L5, 5.5); inside(b, n, () => { oval(b, "#ffd682b2", 16, -9, 30, 5, 0.1); zieh(b, 3.5, "#b04228cc", () => { b.moveTo(18, 14); b.lineTo(20, 4); b.moveTo(38, 10); b.lineTo(39, 2); }); }); })); c.restore();
}
const zett = () => bild("zett", -33, -33, 33, 33, b => { b.beginPath(); b.moveTo(-17, -18); b.quadraticCurveTo(0, -23, 17, -18); b.quadraticCurveTo(4, 2, -18, 18); b.quadraticCurveTo(2, 14, 19, 19); b.lineWidth = 17; b.strokeStyle = "#5a55b4"; b.stroke(); b.lineWidth = 9.5; b.strokeStyle = "#e2f3ff"; b.stroke(); });
function schneemann(c, s, an) {
  const { t, k, goalT: g } = s;
  c.save(); c.translate(M, FT); c.scale(stufe(1, 0.8, 0.74, k.e) + k.hops * 0.015, stufe(1, 0.68, 0.42, k.e) + (k.hoch * 0.03 + sin(t * 1.5) * 0.006 * !s.calm)); c.translate(-M, -FT); blit(c, koerper()); c.restore();
  c.save(); c.translate(M + (k.x - M) * 0.62, k.y + 98 * k.zk); c.scale(stufe(1, 0.78, 0.6, k.e), k.zk); c.rotate((k.x - M) * 0.0006); schal(c, s, k, an); c.restore();
  const lupf = (k.hoch * 8 + k.hops * 12) * stufe(1, 0.2, 0.1, k.e);
   // Beim Tor kreist das Rotkehlchen um den Hut: hinter dem Kopf, also nie über dem Gesicht
  const flug = clamp(g / JUBEL, 0, 1), fliegt = an && !s.calm && flug < 1; if (fliegt) { const a = flug * TAU * 2, w = sin(flug * PI); vogel(c, k.x + cos(a) * (112 + 100 * w), k.y - 136 * k.zk - lupf - sin(a) * 26 * w - 8 * w, 1.5, 0.5 + 0.5 * sin(g * 16), sin(a) > 0 ? -1 : 1); }
  c.save(); c.translate(k.x, k.y); c.rotate(k.dreh); c.scale(k.zk, k.zk); blit(c, kopf()); gesicht(c, s, k);
  c.translate(k.lx * 8 - 12, -92 - lupf + k.nah * 2); c.rotate(-0.08 - k.lx * 0.03 + sin(g * 6) * k.hoch * 0.07); blit(c, hut());
  if (!fliegt) { const h = max(0, sin(t * 0.9)) ** 12 * abs(sin(t * 8)) * 7 * !s.calm; const d = k.lx < -0.2 ? -1 : 1; blit(c, bild("vogel" + d, 60, -60, 148, 4, b => vogel(b, 104, -30, 1.2, -1, d)), 0, -h); }
  c.restore();
   // Dösen: aus dem Atem am Mund steigen Bläschen, daraus drei gestaffelte Z
  const schlaf = 1 - max(k.wach, k.nah); if (schlaf > 0.05) {
    for (let i = 0; i < 3; i++) { const q = (t * 0.2 + i / 3) % 1, r = 9 + q * 14, x = k.x + 176 * k.zk + q * 150 + sin(q * 7) * 8, y = k.y + 14 - q * stufe(168, 112, 70, k.e); c.globalAlpha = schlaf * smooth(q / 0.1) * (1 - smooth((q - 0.85) / 0.15)); stempel(c, zett(), x, y, r / 22); }
    const q = sin(t * 1.5); c.globalAlpha = schlaf * 0.8; c.fillStyle = "#e6f3ff"; c.beginPath(); for (const [i, x, y, r] of [[0, 34, 70, 8], [1, 74, 74, 10], [2, 122, 64, 13], [3, 160, 40, 17]]) { const R = r * k.zk * (1 + 0.16 * sin(t * 1.5 - i * 0.9)), X = k.x + x * k.zk + q * 3, Y = k.y + y * k.zk; c.moveTo(X + R, Y); c.arc(X, Y, R, 0, TAU); } c.lineWidth = 2.5; c.strokeStyle = "#8b93dc"; c.stroke(); c.fill();
  }
  c.globalAlpha = 1;
}

// ---------- Fäustlinge ----------
const WINKEN = 1.6, DA = 4;   // wie HAND in mechanik.js (Test)
/** Ort des geworfenen Balls u Sekunden nach dem Loslassen; vx, vy, fall aus o.z, 0.05 = halber Luftwiderstand (ballDrag) */
const wurfort = (o, u) => [o.x + o.vx * u * (1 - 0.05 * u), o.y + o.vy * u + o.fall * u * u / 2];
/** Lage beider Fäustlinge; beim Fangen liegt die Handfläche genau auf dem Fangplatz */
function haende(s) {
  const { t, k, goalT: g } = s, out = {}, still = s.calm ? 0 : 1;
  for (const d of [-1, 1]) {
    const o = s.F.find(f => f.d === d); let x = M + d * 292, y = 292 + sin(t * 1.5 + d) * 2 * still, a = PI - d * 0.16, greif = 0, an = 0, zu = 0;
    if (o && o.ph !== "ruhe") {
      const auf = o.ph === "winkt" ? smooth(o.sek / 0.45) : 1, wink = o.ph === "winkt" ? sin(o.sek * 8) * still : 0, q = o.ph === "weg" && o.seite ? smooth(o.k / 0.25) * (1 - o.raus) : 0;
      const w = o.ph === "haelt" ? -o.seite * 0.4 * smooth(o.k / 0.7) : q * o.seite * 0.75;
      x = mix(mix(x, M + d * 352 + wink * 18, auf), o.x - d * 5 * cos(w) - 14 * sin(w) + o.seite * 104 * q, o.rein);
      y = mix(mix(y, stufe(104, 104, 150, k.e), auf), o.y - d * 5 * sin(w) + 14 * cos(w) - 44 * q, o.rein);
      a = mix(mix(a, d * 0.2 + wink * 0.3, auf), w, clamp(o.rein, 0, 1)); an = 1; zu = +(o.ph === "haelt");
      x = mix(x, M + d * 292, o.raus); y = mix(y, 292, o.raus); a = mix(a, PI - d * 0.16, o.raus); greif = clamp(o.rein, 0, 1) * (1 - o.raus);
    }
   // Jubel: erst neben dem Torband der App, danach hoch darüber
    const j = k.hoch; if (j > 0) {
      const w = sin(g * 6.5 + d) * still; an = zu = 0; const hoch = smooth((g - 1.75) / 0.4); x = mix(x, M + d * (mix(438, 392, hoch) + w * 22), j); y = mix(y, mix(stufe(126, 176, 210, k.e), stufe(14, 96, 150, k.e), hoch) + cos(g * 6.5) * 14 * still, j); a = mix(a, d * 0.25 + w * 0.25, j); greif *= 1 - j;
    }
    out[d] = { x, y, a, greif, an, zu };
  }
  return out;
}
const faust = (an, zu) => bild("faust" + an + zu, -84, -92, 84, 92, b => { const RAND = an ? INK : L5; // Handfläche zum Betrachter, Daumen rechts
  const p = weg("M-36 46C-66 24-64-72-6-74C40-74 46-32 42-10C58-34 82-18 72 6C66 26 48 34 36 46Z");
  if (an) { zieh(b, 17, "#fff", () => { p(b); box(-44, 42, 88, 34, 14)(b); }); }
  shape(b, p, lin(b, -74, 50, [[0, "#ff6d63"], [1, "#d92f4c"]]), RAND, 6);
  inside(b, p, () => { b.strokeStyle = "#8210344c"; b.lineWidth = 4; for (let y = -58; y < 44; y += 15) { b.beginPath(); for (let x = -64; x <= 80; x += 12) b.lineTo(x, y + ((x + 64) / 12 % 2 ? 5 : 0)); b.stroke(); } oval(b, "#ffffff4c", -36, -36, 8, 24, 0.35); });
  if (zu) { shape(b, ell(-5, -14, 41), "#8f1238", INK, 5); shape(b, ell(-5, -14, 34), null, "#fff", 5); }   // Mulde mit hellem Rand: der Ball geht nicht unter
  else { b.strokeStyle = "#fff6e6"; b.lineWidth = 6; b.save(); b.translate(-6, -14); for (let i = 0; i < 6; i++) { b.rotate(TAU / 6); b.beginPath(); b.moveTo(0, 0); b.lineTo(0, -25); b.moveTo(-7, -21); b.lineTo(0, -14); b.lineTo(7, -21); b.stroke(); } b.restore(); }
  shape(b, box(-44, 42, 88, 34, 14), "#fff6e6", RAND, 6); b.strokeStyle = "#5a509666"; b.lineWidth = 4; for (let x = -28; x < 40; x += 14) { b.beginPath(); b.moveTo(x, 50); b.lineTo(x, 68); b.stroke(); }
});
function arm(c, k, d, h, g) {
  const raum = max(0, k.zur * d) * stufe(0.1, 0.42, 0.42, k.e), sx = M + d * (stufe(208, 170, 160, k.e) + raum), sy = FT - stufe(138, 100, 62, k.e) - k.hoch * 6 + raum * 0.4, hx = h.x - sin(h.a) * 62 * g, zy = h.y + cos(h.a) * 62 * g, vx = hx - sx, vy = zy - sy, len = hypot(vx, vy) || 1;
  const nx = -vy / len, ny = vx / len, bieg = nx * d * mix(64, 92, clamp((len - 90) / 160, 0, 1)), cx = sx + vx * 0.5 + nx * bieg, cy = sy + vy * 0.5 + ny * bieg;
  c.lineCap = "round"; for (const [w, col] of [[28, L5], [17, "#8c5a5e"]]) { zieh(c, w, col, () => { c.moveTo(sx, sy); c.quadraticCurveTo(cx, cy, hx, zy); { const mx = (sx + 2 * cx + hx) / 4, my = (sy + 2 * cy + zy) / 4; c.moveTo(mx, my); c.lineTo(mx + d * 24 + vx / len * 14, my - 18); } }); }
  zieh(c, 5, "#c79488", () => { c.moveTo(sx, sy - 4); c.quadraticCurveTo(cx, cy - 4, hx, zy - 4); });
  c.save(); c.translate(sx, sy); c.scale(d, 1); blit(c, bild("schulter", -46, -40, 46, 40, b => { shape(b, ell(-6, 2, 32, 26, 0.5), lin(b, -26, 28, [[0, "#f4f7ff"], [1, "#a9bbf4"]]), null); zieh(b, 5, L5, () => { b.ellipse(-6, 2, 32, 26, 0.5, -1.5, 1.7); }); zieh(b, 6, "#ffd6b8f2", () => { b.ellipse(-6, 2, 25, 19, 0.5, -1.4, 0.5); }); })); c.restore();
}
/** Lichterkranz um den Fangpunkt: Lämpchen gehen der Reihe nach an (Ankündigung) und am Ende aus */
function kranz(c, o, calm) {
  if (o.ph === "ruhe") return;
  const auf = (o.ph === "winkt" && !calm ? back(o.sek / 0.4) : 1) * (o.ph === "weg" ? 1 - smooth(o.k / 0.7) : 1) * o.r / 66, n = { winkt: round(o.k * 12), da: min(12, ceil((1 - o.k) * DA / 1.2 * 12)), haelt: 12 }[o.ph] ?? 0;
  c.save(); c.translate(o.x, o.y); c.scale(max(0.01, auf), max(0.01, auf));
  blit(c, bild("kranz", -124, -124, 124, 124, b => {
    zieh(b, 34, "#fff", () => { b.arc(0, 0, 98, 0, TAU); }); b.lineWidth = 25; b.strokeStyle = INK; b.stroke(); b.lineWidth = 16; b.strokeStyle = "#2f8a72"; b.stroke();
    const r = rng(7); b.lineWidth = 4; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, q = 98 + r(-7, 7), e = a + 0.1, w = 98 + r(-9, 9); b.strokeStyle = i % 3 ? "#57b98d" : "#1d6660"; b.beginPath(); b.moveTo(cos(a) * q, sin(a) * q); b.lineTo(cos(e) * w, sin(e) * w); b.stroke(); }
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU - PI / 2; shape(b, ell(cos(a) * 98, sin(a) * 98, 8.5), "#3b4a7a", INK, 3.5); }
    for (const d of [-1, 1]) shape(b, bogen([0, -98, d * 22, -124, d * 27, -104, d * 26, -84, 0, -98]), "#ff5a5f", INK, 4); shape(b, ell(0, -98, 7), "#ffd84a", INK, 3.5);
  }));
  const l = bild("kranzlicht", -34, -34, 34, 34, b => { glow(b, 0, 0, 34, "255,216,90", 0.95); shape(b, ell(0, 0, 9.5), "#ffe36a", INK, 3.5); oval(b, "#fff", -2.5, -2.5, 3.2); });
  const an = (b, m) => { for (let i = 0; i < m; i++) { const a = (i + 0.5) / 12 * TAU - PI / 2; blit(b, l, cos(a) * 98, sin(a) * 98); } };
  if (n === 12) blit(c, bild("kranz-voll", -134, -134, 134, 134, b => an(b, 12))); else an(c, n); c.restore();
}
/** Flugbahn des Wurfs mit Pfeil zur Seite, auf die er wirft */
function bahn(c, o) {
  const n = (o.k - 0.2) * 12, pkt = u => wurfort(o, u);
  for (let i = 0; i < min(6, ceil(n)); i++) { const [x, y] = pkt(0.15 + i * 0.075), r = 15 - i * 0.9; zieh(c, 9, "#fff", () => { c.arc(x, y, r, 0, TAU); }); shape(c, ell(x, y, r), i % 2 ? "#fff" : "#ff4a55", INK, 4.5); }
  if (n >= 6) { const [x, y] = pkt(0.65), [q, w] = pkt(0.67); c.save(); c.translate(x, y); c.rotate(atan2(w - y, q - x)); const p = poly([[-16, -13], [4, -13], [4, -32], [42, 0], [4, 32], [4, 13], [-16, 13]]); zieh(c, 17, "#fff", () => p(c)); shape(c, p, "#ff4a55", INK, 6); c.restore(); }
}
/** Arme mit Fäustlingen: im Spiel vor der Bande als Spielteile, beim Tor in der Kulisse (das Torbild dunkelt sie mit ab) */
function arme(c, s) {
  const { k } = s, h = haende(s), hand = (b, d, q) => { const g = 0.9 + 0.1 * q.greif; arm(b, k, d, q, g); b.save(); b.translate(q.x, q.y); b.rotate(q.a); b.scale(-d * g, g); blit(b, faust(q.an, q.zu)); b.restore(); };
  for (const d of h[1].an ? [-1, 1] : [1, -1]) {
    const q = h[d];
    if (k.zur || k.hoch || q.an) hand(c, d, q); else blit(c, bild(`ruhearm${d}-${k.e}`, M + d * 292 - 190, 150, M + d * 292 + 190, 390, b => hand(b, d, { ...q, y: 292 })), 0, q.y - 292);   // ruhende Arme als ein Bild
  }
}

// ---------- Schneehaufen ----------
/** Umriss des Schneehaufens über u = -1..1; delle [Ort, Tiefe] drückt ihn ein */
const profil = (u, h, delle) => { const r = max(0, 1 - u * u); return h * (r ** 0.6 * (0.9 + 0.1 * cos(u * 7 + 1.6) + 0.03 * cos(u * 19)) - (delle ? delle[1] * r * exp(-(((u - delle[0]) / 0.3) ** 2)) : 0)); };
const FUSS = 30;   // so weit läuft der Schnee unter der Bodenlinie aufs Eis aus
const haufenPfad = (w, h, delle) => c => {
  let vx = -w, vy = 8; c.moveTo(-w - 22, 20); c.quadraticCurveTo(-w - 18, 8, vx, vy);
  for (let i = 1; i <= 20; i++) { const u = i / 10 - 1, x = u * w, y = 8 - profil(u, h + 12, delle); c.quadraticCurveTo(vx, vy, (vx + x) / 2, (vy + y) / 2); vx = x; vy = y; }
  c.quadraticCurveTo(w + 24, 6, w + 28, 18); let x0 = w + 28;
  for (const [u, t] of [[0.5, 14], [-0.06, 20], [-0.6, 13], [-1 - 22 / w, 12]]) { const x1 = u * w, y1 = u < -1 ? 20 : FUSS - 6; c.bezierCurveTo(x0 + 2, 24 + t, x1 + 6, 26 + t, x1, y1); x0 = x1; }
  c.closePath();
};
function haufenBild(b, w, h, delle) {
  const p = haufenPfad(w, h, delle);
  zieh(b, 12, "#fff", () => p(b)); shape(b, p, lin(b, -h, FUSS + 8, SCHNEE), INK, 6);
  inside(b, p, () => {
    b.fillStyle = "#708fe86b"; b.beginPath(); b.moveTo(w * 0.2, -h * 1.3); b.quadraticCurveTo(w * 0.1, -h * 0.72, w * 0.4, -h * 0.5); b.quadraticCurveTo(w * 0.34, -h * 0.2, w * 0.66, -h * 0.06); b.quadraticCurveTo(w * 0.68, 22, w * 0.9, 50); b.lineTo(w + 40, 50); b.lineTo(w + 40, -h * 1.3); b.fill();
    zieh(b, 5, "#5e7edccc", () => { for (const [x, y, q] of [[-0.62, 0.34, 0.24], [-0.34, 0.7, 0.2], [-0.2, 0.3, 0.26], [-0.8, 0.02, 0.2], [0.2, 0.06, 0.24]]) { b.moveTo(x * w, -y * h); b.quadraticCurveTo((x + q * 0.4) * w, -y * h - 12, (x + q) * w, -y * h + 3); } });
    b.fillStyle = "#fff"; for (const [x, y, q] of [[-0.44, 0.52, 7], [0.06, 0.62, 6], [-0.66, 0.14, 5], [0.02, 0.16, 6]]) { const X = x * w, Y = -y * h; b.beginPath(); b.moveTo(X, Y - q * 1.6); b.quadraticCurveTo(X, Y, X + q, Y); b.quadraticCurveTo(X, Y, X, Y + q * 1.6); b.quadraticCurveTo(X, Y, X - q, Y); b.quadraticCurveTo(X, Y, X, Y - q * 1.6); b.fill(); }
  });
  inside(b, p, () => { b.translate(4, 7); zieh(b, 15, "#ffbe9699", () => p(b)); b.translate(-1, -2); zieh(b, 6, "#fff0d6f2", () => p(b)); });   // Abendlicht
  b.beginPath(); p(b); b.lineWidth = 6; b.strokeStyle = INK; b.stroke();
}
/** Haufen mit Schatten und losen Schneebällen; z: Wackeln, delle: Eindruck des Balls */
function haufenGanz(b, seite, w, h, z = 0, delle = null) {
  glow(b, seite * 14, 32, w + 84, "20,30,120", 0.95, 0.24);
  b.save(); b.scale((seite > 0 ? -1 : 1) * (1 + z * 0.06), 1 - z * 0.12); haufenBild(b, w, h, delle); b.restore();
  for (const [X, y, r] of seite > 0 ? [[w + 40, 30, 13], [-w * 0.7, 54, 8]] : [[-w - 44, 10, 9], [-w - 26, 37, 13], [w * 0.3, 57, 7]]) { oval(b, "#18288259", X + 3, y + r * 0.8, r * 1.2, r * 0.45); shape(b, ell(X, y, r), lin(b, y - r, y + r, [[0, "#fff"], [0.4, "#e6eeff"], [1, "#9fb8f6"]]), INK, 4); }
}
function haufen(c, o, t, ball, calm) {
  const w = o.w / 2, seite = o.x > M + 1 ? 1 : -1, u = ball ? (ball.x - o.x) / w : 9, tief = ball && !ball.fx && abs(u) < 1 ? clamp((ball.y + ball.r - G + o.hoch * (1 - u * u)) / 40, 0, 1) : 0, e = t - (o.hitT ?? -9), wackelt = !calm && e >= 0 && e < 1;
  if (tief || wackelt) bei(c, o.x, G, 1, () => haufenGanz(c, seite, w, o.hoch, wackelt ? sin(e * 13) * exp(-e * 4) : 0, tief ? [clamp(-seite * u, -0.75, 0.75), 0.4 * tief] : null));
  else blit(c, bild(`haufen${w}-${seite}`, -w - 78, -o.hoch - 24, w + 78, 68, b => haufenGanz(b, seite, w, o.hoch)), o.x, G);
}
/** Schneekragen: nur oben eine Kontur, unten läuft er in den Haufen aus */
const kragen = () => bild("kragen", -56, -26, 56, 26, b => {
  const p = weg("M-47 9Q-45-3-32-4Q-22-18-4-12Q12-20 26-8Q44-6 47 9");
  b.fillStyle = lin(b, -18, 22, [[0, "#fff"], [1, "#dfe9ff"]]); b.beginPath(); p(b); b.quadraticCurveTo(40, 24, 0, 23); b.quadraticCurveTo(-40, 24, -48, 14); b.fill();
  zieh(b, 5, INK, () => p(b)); zieh(b, 4, "#5e7edccc", () => { b.moveTo(-22, 4); b.quadraticCurveTo(-12, -4, 0, 5); b.moveTo(14, 5); b.quadraticCurveTo(22, -1, 32, 6); });
});
/** 0..1: wie tief ein Spieler im Haufen steht */
const steckt = (o, p) => clamp((o.w / 2 + 32 - abs(p.x - o.x)) / 12, 0, 1) * clamp((p.y - G + 110) / 40, 0, 1);
/** Vor den Spielern: vordere Schneewelle; wer im Haufen steckt, bekommt Schneemütze und einen Ring in seiner Farbe, denn sein Schuh ist verdeckt */
function schneeVorn(c, s) {
  const { t, calm } = s, P = (s.view ?? s.st).p.map((p, i) => ({ x: p.x - W / 2 + M, y: p.y, vx: p.vx, dir: p.dir, i })), ball = s.ball;
  for (const o0 of s.st.obs || []) {
    if (o0.t !== "winterdorf-haufen") continue;
    const o = { ...o0, x: o0.x - W / 2 + M }, w = o.w / 2, seite = o.x > M + 1 ? 1 : -1;
    const drin = max(...P.map(p => clamp((w + 30 - abs(p.x - o.x)) / 9, 0, 1)));
    if (drin > 0) { c.globalAlpha = drin; blit(c, bild(`welle${w}-${seite}`, -w - 40, -44, w + 40, 60, b => { b.scale(seite > 0 ? -1 : 1, 1); const p = haufenPfad(w, 13); shape(b, p, lin(b, -18, FUSS + 8, SCHNEE), INK, 6); zieh(b, 5, "#5e7edccc", () => { for (const x of [-0.7, -0.25, 0.3, 0.66]) { b.moveTo(x * w - 14, 14); b.quadraticCurveTo(x * w, 2, x * w + 16, 15); } }); }), o.x, G); c.globalAlpha = 1; }
    for (const p of P) { const d = steckt(o, p); if (d > 0) {
      stempel(c, kragen(), p.x, G - 3 + 14 * (1 - d), 1.12, d);
      c.globalAlpha = d; for (const [lw, col] of [[19, "#fff"], [14, INK], [8, `rgb(${LICHT["s" + p.i]})`]]) zieh(c, lw, col, () => c.ellipse(p.x, G + 5, 58, 21, 0, 0.1, PI - 0.1)); c.globalAlpha = 1;
      c.save(); c.translate(p.x - p.dir * 4, p.y - 47); c.rotate(-p.dir * 0.1); c.scale(0.8 * d, 0.78 * d); blit(c, schneehut()); c.restore();
      if (!calm) flocken(c, t, p.x, G - 16, d * clamp(0.35 + abs(p.vx) / 300, 0, 1)); } }
    if (ball.wdS > 0 && !calm) flocken(c, t * 1.6, ball.x, ball.y + 8, clamp(ball.wdS / 500, 0, 1));   // der Ball pflügt durch den Schnee
  }
  if (!calm) for (const p of P) if (p.y > G - 70 && abs(p.vx) > 90) { const k = clamp((abs(p.vx) - 90) / 160, 0, 1), d = sign(p.vx); c.fillStyle = "#f4f8ff"; for (let i = 0; i < 4; i++) { const q = (t * 2.6 + i / 4) % 1; c.globalAlpha = 0.75 * k * (1 - q); c.beginPath(); c.arc(p.x - d * (18 + q * 58), G + 22 - q * (12 + i * 5), 4 + q * 9, 0, TAU); c.fill(); } c.globalAlpha = 1; }
}
function flocken(c, t, x, y, k) { c.fillStyle = "#fff"; c.strokeStyle = "#4664beb2"; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const q = (t * 1.7 + i * 0.37) % 1, d = i % 2 ? 1 : -1; c.globalAlpha = k * (1 - q); c.beginPath(); c.arc(x + d * (40 + q * (26 + i * 7)), y - 90 * q * (1 - q) * (1 + i * 0.12) - 6, 7 - i * 0.5, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1; }

// ---------- Schneefall ----------
const wirbel = s => (!s.calm && s.goalT < JUBEL ? smooth(s.goalT / 0.7) * (1 - smooth((s.goalT - 1.2) / 2.2)) : 0);
/** Orte von n Flocken zwischen dem oberen Bildrand und y1; a = Aufwirbeln beim Tor */
function flockenOrte(s, n, saat, y1, tempo, hub) {
  const { t, goalT: g, x0, y0, calm } = s, w = s.x1 - x0, h = y1 - y0, a = wirbel(s), mod = (v, m) => ((v % m) + m) % m;
  return Array.from({ length: n }, (_, i) => { const u = i + saat; return [x0 + mod((u * 0.618034 % 1) * w + (calm ? 0 : sin(t * 0.7 + u * 1.7) * 26 + t * 14 + a * sin(g * 1.6 + u) * 90), w), y0 + mod(u * 0.377 * h + (calm ? 0 : t * (tempo + (i % 5) * 8)) - a * (hub + (i % 4) * 70), h)]; });
}
function punkte(c, orte, r, deck) { c.globalAlpha = deck * 0.85; c.fillStyle = "#fff"; c.beginPath(); for (const [x, y] of orte) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); c.globalAlpha = 1; }   // ein Pfad für alle: viel schneller als einzeln
function schneeNah(c, s) {
  punkte(c, flockenOrte(s, 28, 0.2, 760, 40, 190), 2.7, 0.7); punkte(c, flockenOrte(s, 12, 0.6, FT, 84, 380), 4.5, 0.9);
  const viele = wirbel(s) > 0 ? 24 : 3, l = bild("flocke", -24, -24, 24, 24, b => glow(b, 0, 0, 24, "255,255,255", 1));
  flockenOrte(s, viele, 0.4, 210, 96, 260).forEach(([x, y], i) => { c.globalAlpha = 0.6 * (1 - smooth((y - 90) / 120)); if (c.globalAlpha > 0.02) stempel(c, l, x, y, 0.6 + (i % 4) * 0.18); }); c.globalAlpha = 1;
}
/** Ein Ast je Ecke, der aus dem Bildrand hängt */
const AST = u => [mix(mix(-90, 110, u), mix(110, 280, u), u), mix(mix(-6, 4, u), mix(4, 86, u), u)];
const TRIEBE = [[0.24, 1.05, 100], [0.44, 0.95, 104], [0.52, -0.2, 84], [0.66, 0.9, 78], [0.78, -0.12, 66]];
const HAKEN = AST(0.6);
const zweig = () => bild("zweig", -100, -60, 330, 190, b => {
  const r = rng(17), N = [], teil = (p, len, weit) => { for (let i = 0; i <= len / 5; i++) { const u = i / (len / 5), [x, y] = p(u), [x1, y1] = p(u + 0.02), a = atan2(y1 - y, x1 - x), q = weit * (1 - u * 0.45); for (const d of [-1, 1]) { const w = a + d * r(0.5, 0.85), l = q * r(0.75, 1); N.push([x, y, x + cos(w) * l, y + sin(w) * l]); } } };
  const holz = TRIEBE.map(([u, a, l]) => { const [x, y] = AST(u); const p = v => [x + cos(a) * l * v, y + sin(a) * l * v + v * v * 10]; teil(p, l, 24); return p; }); teil(AST, 380, 30);
  const strich = (w, col, k = 1) => { zieh(b, w, col, () => { N.forEach(([x, y, X, Y], i) => { if (i % k === 0) { b.moveTo(x, y); b.lineTo(X, Y); } }); }); };
  strich(12, INK); strich(6.5, "#1f6a62"); strich(3.5, "#3f9d80", 3);
  zieh(b, 6, "#8a5560", () => { for (let i = 0; i <= 14; i++) b.lineTo(...AST(i / 15)); }); b.lineWidth = 3.5; b.beginPath(); for (const p of holz) { b.moveTo(...p(0)); b.lineTo(...p(0.8)); } b.stroke();
  for (const [x, y, a] of [[62, 62, 0.12], [90, 66, -0.2]]) { b.save(); b.translate(x, y); b.rotate(a); const z = ell(0, 18, 14, 23); shape(b, z, "#a5653f", INK, 5); inside(b, z, () => { zieh(b, 3, "#6a3a3a", () => { for (let i = -3; i < 7; i++) { b.moveTo(-16, i * 8); b.lineTo(16, i * 8 + 14); b.moveTo(16, i * 8); b.lineTo(-16, i * 8 + 14); } }); oval(b, "#ffdcb459", -5, 10, 4, 10, 0.2); }); b.restore(); }
});
const zweigSchnee = () => bild("zweigschnee", -100, -60, 330, 130, b => shape(b, c => {
  const o = (u, d) => { const [x, y] = AST(u); return [x + d * 0.25, y - d]; }; c.moveTo(-96, -34); let v = o(0, 26);
  for (let i = 1; i <= 24; i++) { const u = i / 24 * 0.95, p = o(u, (24 - 12 * u + 5 * sin(i * 1.1)) * min(1, (24 - i) / 3 + 0.15)); c.quadraticCurveTo(...v, (v[0] + p[0]) / 2, (v[1] + p[1]) / 2); v = p; } c.lineTo(...v);
  for (const [u, t] of [[0.84, 14], [0.7, 24], [0.6, 12], [0.44, 26], [0.3, 14], [0.12, 22]]) { const [x0, y0] = o(u + 0.06, -t), [x1, y1] = o(u, 0); c.quadraticCurveTo(x0, y0, x1, y1); } c.closePath();
}, lin(b, -40, 90, [[0, "#fff"], [1, "#c6d4fd"]]), INK, 5));
const zweigWeiss = () => bild("zweigweiss", -100, -60, 330, 190, b => { blit(b, zweig()); blit(b, zweigSchnee()); });
const kugel = () => bild("kugel", -36, -4, 36, 100, b => { zieh(b, 3.5, INK, () => { b.moveTo(0, 0); b.lineTo(0, 36); }); shape(b, ell(0, 65, 27), "#e2384f", INK, 5.5); inside(b, ell(0, 65, 24), () => { b.fillStyle = "#6e0a3c59"; b.beginPath(); b.arc(0, 65, 26, 0, TAU); b.arc(-6, 58, 25, 0, TAU, true); b.fill(); zieh(b, 5, "#ffd76a", () => { for (let i = -4; i <= 4; i++) b.lineTo(i * 8, 66 + (i % 2 ? 6 : -4)); }); }); shape(b, ell(-9, 54, 6, 4, -0.7), "#ffffffd9", null); shape(b, box(-8, 30, 16, 11, 3), "#ffd76a", INK, 4); });
/** Zweige in beiden oberen Ecken; beim Tor rutscht ihr Schnee ab */
function zweige(c, s) {
  const { t, goalT: g } = s, k = stufe(0.95, 0.6, 0.5, enge(s.y0)), an = s.calm ? 0 : jubel(g), v = s.calm ? -1 : g - 0.15;
  for (const d of [-1, 1]) {
    c.save(); c.translate(d < 0 ? s.x0 + 60 : s.x1 - 60, s.y0 + 6); c.scale(-d * k, k); if (an) c.rotate(an * sin(g * 6) * 0.03);
    const ruhe = v < 0 || v > JUBEL; blit(c, ruhe ? zweigWeiss() : zweig()); c.save(); c.translate(...HAKEN); c.rotate(s.calm ? 0 : sin(t * 1.3 + d) * 0.05 + an * sin(g * 5) * 0.5); blit(c, kugel()); c.restore();
    c.globalAlpha = ruhe ? 0 : v < 0.7 ? 1 - smooth(v / 0.7) : smooth((v - 2.2) / 1); if (c.globalAlpha > 0.01) blit(c, zweigSchnee(), 0, v > 0 && v < 0.7 ? v * v * 300 : 0); c.globalAlpha = 1;
    c.restore();
  }
}

/** Dorf hinter dem Schneemann. voll: mit Rauch, fernem Schnee und allem, was beim Tor geschieht */
function dorf(c, s, voll) {
  const { t, goalT: g, k } = s, an = voll && g < JUBEL;
  if (an && !s.calm) feuerwerk(c, g, s.y0);
  if (voll) {
    punkte(c, flockenOrte(s, 18, 0.9, FT, 58, 310), 3.5, 0.75);
    [[159, 132], [364, 104], [1318, 154]].forEach(([x, y], i) => { const q = (t * 0.16 + i * 0.4) % 1; c.globalAlpha = sin(q * PI); stempel(c, rauch(), x + sin(q * 4 + x) * 10 + q * 26, y - q * 84, 0.32 + q * 0.68); }); c.globalAlpha = 1;
  }
  if (an) FENSTER.forEach(([x, y, w, h], i) => fensterlicht(c, x + w / 2, y + h / 2, smooth((g - 0.2 - (i % 4) * 0.12) / 0.3) * (1 - smooth((g - JUBEL + 0.6) / 0.5)) * (0.8 + 0.2 * sin(g * 5 + x))));   // Fenster hell
  if (voll) { atmen(c, s, BIRNEN, "kette", 0.72); atmen(c, s, BAUM, "baum", 1); }
  if (an && !s.calm) stern(c, 24 + k.hoch * 9, k.hoch * sin(g * 6) * 0.25);
}
function vorDemDorf(c, s) {
  const { k, goalT: g } = s, an = g < JUBEL;
  schneemann(c, s, an); publikum(c, s); blit(c, bande(k.hoch < 0.4));
  eisring(c, s); if (an || !s.F.length) arme(c, s);
}

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    b.save(); b.lineJoin = b.lineCap = "round"; const dx = mittig(b), feld = f => bei(b, -dx, 0, 1, f);
    kulisse(b, { ...R, x0: R.x0 - dx, x1: R.x1 - dx }, { pitch: (_, ...f) => feld(() => pitch(b, R, ...f)), fieldLines: (_, col) => feld(() => fieldLines(b, col, R)), front: () => feld(() => front(b, R, "", "#1b2a72", "", true)) });
    b.restore();
  },
  mid(c, s0) {
    c.lineJoin = c.lineCap = "round"; const dx = mittig(c), s = neueLage({ ...s0, x0: s0.x0 - dx, x1: s0.x1 - dx });
    dorf(c, s, !s.still);
    if (!s.still || s.st) vorDemDorf(c, s);   // Grafik „Schnell“: Das Dorf steht im Hintergrund, der Schneemann lebt in lite
  },
  lite(c, s0) { c.lineJoin = c.lineCap = "round"; const dx = mittig(c); vorDemDorf(c, neueLage({ ...s0, x0: s0.x0 - dx, x1: s0.x1 - dx })); },
  obs(c, o, q, t, el, s) {
    if (o.t !== "winterdorf-hand" && o.t !== "winterdorf-haufen") return false;
    const x = q.x - mittig(c), karte = !el && !t;   // karte: Vorschau des Layouts im Menü, dort zeigt jeder Fäustling seinen Fangplatz
    if (o.t === "winterdorf-haufen") haufen(c, { ...o, x }, t, karte ? null : lage.ball, s.calm);
    else if (karte) { const d = x > M ? 1 : -1; kranz(c, { x, y: o.hoehe, r: o.r, ph: "da", k: 0 }, true); c.translate(x - d * 5, o.hoehe + 14); c.scale(-d, 1); blit(c, faust(1, 0)); }
    else if (lage.goalT >= JUBEL && abs(lage.F[0].x - x) < 1) {   // beide Arme gehören zusammen: mit dem ersten Fäustling
      for (const f of lage.F) kranz(c, f, s.calm);
      arme(c, lage); for (const f of lage.F) if (f.ph === "haelt") bahn(c, f);
    }
    return true;
  },
  air(c) { mittig(c); schneeVorn(c, lage); schneeNah(c, lage); zweige(c, lage); },
});
