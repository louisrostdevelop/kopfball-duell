// Gewitterschaf: Weide unter einer Gewitterfront, hinten am Zaun steht das Riesenschaf. Sein Fell ist die Anzeige: flauschig
// rund, dann drei Ladestufen bis zur Stachelkugel, die bleibt, solange der Funke unterwegs ist. Haare der Köpfe, Ohrenschützer
// und die kleinen Schafe machen jede Stufe mit. Ausgewichen: das Schaf kugelt staunend um, Bolt lässt den Kopf hängen.
import { FT, G, HR, INK, JUBEL, TAU, W, back, bergkette, bigText, blit, box, charById, clamp, displayFont, ell, eo, glow, hash, inside, layer, lin, linX, poly, rng, shape, smooth, trn } from "../../zeichnen.js";

const GELB = "#ffe14d", ORANGE = "#ff9f1c", LICHT = "255,214,110", GESICHT = "#4a3a5c", GESICHT2 = "#6a5680", ROSA = "#ff9db4";
// Wolle von der Lichtseite bis zum Schatten
const WOLLE = ["#fffaea", "#fff0d2", "#efdcc2", "#d3bdb8", "#a896ac"];
/** Wie in mechanik.js: Schritte je Fellstufe, Schritte je Sekunde, Tempo des Funkens */
const STUFE = 42, SCHRITT = 120, TEMPO = 620;
/** So nah (px) ist der Funke, wenn „SPRING!“ erscheint: gut eine halbe Sekunde, so lang wie ein Sprung */
const RUF = 350;
/** Halbmesser des Rings um den Ball vor der Wolle, in Ballgrößen */
const RING = 1.28;

// ---------- Kulisse ----------
function himmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#143a52"], [0.4, "#1f4e63"], [0.68, "#5b9880"], [0.84, "#c3c67f"], [1, "#ffe9a6"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT + 6 - R.y0);
  // Hinter der Front reißt der Himmel auf: warmer Streifen am Horizont
  glow(b, W * 0.5, 262, 900, "255,226,150", 0.8, 0.42);
  b.save(); b.globalCompositeOperation = "lighter";
  for (const [x, w, a] of [[0.2, 60, 0.1], [0.27, 34, 0.08], [0.7, 48, 0.09], [0.8, 74, 0.1]]) { b.fillStyle = lin(b, 40, 290, [[0, "rgba(255,226,150,0)"], [0.5, `rgba(255,226,150,${a})`], [1, "rgba(255,226,150,0)"]]); b.beginPath(); b.moveTo(W * x, 40); b.lineTo(W * x + w, 40); b.lineTo(W * x + w * 2 - 90, 290); b.lineTo(W * x - 90 - w, 290); b.fill(); }
  b.restore();
}
/** Eine Haufenwolke um (x, y): Kuppen oben, flacher Bauch, Lichtkante oben, der Bauch vom Horizont angestrahlt */
function wolke(b, x, y, w, h, [hell, mitte, bauch], r) {
  const n = Math.max(5, Math.round(w / h * 2.1)), kuppen = Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n * 2 - 1, hoch = Math.sqrt(1 - u * u * 0.94), k = h * (0.24 + 0.27 * hoch) * r(0.78, 1.16); return [x + u * w * 0.46 + r(-6, 6), y - h * 0.5 * hoch * r(0.7, 1.15) + (i % 2) * h * 0.12, k]; });
  const form = o => q => { q.ellipse(x, y + o, w * 0.5, h * 0.24, 0, 0, TAU); for (const [kx, ky, k] of kuppen) { q.moveTo(kx + k, ky + o); q.arc(kx, ky + o, k, 0, TAU); } };
  b.fillStyle = hell; b.beginPath(); form(0)(b); b.fill();
  inside(b, form(0), () => {
    b.fillStyle = lin(b, y - h, y + h * 0.26, [[0, mitte], [0.62, mitte], [1, bauch]]); b.beginPath(); form(h * 0.075)(b); b.fill();
    // Einzelne Kuppen treten vor: Lichtsichel oben links, Schatten darunter
    for (const [i, [kx, ky, k]] of kuppen.entries()) if (i % 3 === 0) { b.lineCap = "round"; b.globalAlpha = 0.34; b.strokeStyle = hell; b.lineWidth = h * 0.045; b.beginPath(); b.arc(kx, ky + h * 0.2, k * 0.74, Math.PI * 1.08, Math.PI * 1.62); b.stroke(); b.globalAlpha = 1; }
  });
}
/** Reihe von Wolken über die ganze Breite; Abstand und Größe wechseln, damit kein Muster entsteht */
function wolken(b, x0, x1, y, h, farben, saat) { const r = rng(saat); for (let x = x0 - 60; x < x1 + h * 2;) { const w = h * r(2.6, 4.6); wolke(b, x + w / 2, y + r(-0.22, 0.22) * h, w, h * r(0.8, 1.15), farben, r); x += w * r(0.62, 0.86); } }
const wellen = (y, a, f, p) => x => y + a * (0.5 + 0.5 * Math.sin(x * f + p)) + a * 0.3 * Math.sin(x * f * 2.7 + p * 3);
function huegel(b, R, h, oben, unten, lw) {
  const p = q => { q.moveTo(R.x0 - 10, FT + 30); for (let x = R.x0 - 10; x <= R.x1 + 14; x += 14) q.lineTo(x, FT - h(x)); q.lineTo(R.x1 + 14, FT + 30); q.closePath(); };
  shape(b, p, lin(b, FT - 130, FT, [[0, oben], [1, unten]]), INK, lw);
  return p;
}
const VORN = wellen(38, 40, 0.0046, 1.9), HINTEN = wellen(62, 48, 0.0036, 4.4);
/** Rundlicher Baum mit Lichtkante */
function baum(b, x, y, k) {
  shape(b, box(x - 5 * k, y - 26 * k, 10 * k, 30 * k, 3), "#5b3d2c", INK, 3.5);
  const p = q => { for (const [dx, dy, r] of [[-16, -34, 17], [15, -36, 18], [0, -54, 20]]) { q.moveTo(x + dx * k + r * k, y + dy * k); q.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } };
  b.lineWidth = 8; b.strokeStyle = INK; b.lineJoin = "round"; b.beginPath(); p(b); b.stroke(); b.fillStyle = "#23764f"; b.fill();
  inside(b, p, () => { b.fillStyle = "rgba(255,232,150,.34)"; b.beginPath(); b.arc(x - 10 * k, y - 60 * k, 24 * k, 0, TAU); b.fill(); });
}
/** Schafstall mit warmem Fenster, Wetterhahn und Blitzableiter */
function stall(b, x, y) {
  shape(b, box(x - 50, y - 58, 100, 62, 3), linX(b, x - 50, x + 50, [[0, "#b5563f"], [1, "#7d3440"]]), INK, 5);
  b.strokeStyle = "rgba(50,16,30,.4)"; b.lineWidth = 2.5; for (let i = -40; i < 50; i += 13) { b.beginPath(); b.moveTo(x + i, y - 56); b.lineTo(x + i, y); b.stroke(); }
  shape(b, poly([[x - 64, y - 54], [x - 34, y - 98], [x + 34, y - 98], [x + 64, y - 54]]), lin(b, y - 98, y - 54, [[0, "#f3d9a0"], [1, "#a98a62"]]), INK, 5);
  shape(b, box(x - 18, y - 42, 36, 46, 3), "#5a2531", INK, 4); b.strokeStyle = "#e9d8b8"; b.lineWidth = 3.5; b.beginPath(); b.moveTo(x - 15, y - 39); b.lineTo(x + 15, y); b.moveTo(x + 15, y - 39); b.lineTo(x - 15, y); b.stroke();
  shape(b, ell(x, y - 74, 9), "#ffdf7a", INK, 4); glow(b, x, y - 74, 46, "255,214,110", 0.5);
  b.strokeStyle = INK; b.lineWidth = 4; b.beginPath(); b.moveTo(x + 26, y - 98); b.lineTo(x + 26, y - 132); b.moveTo(x + 14, y - 116); b.lineTo(x + 38, y - 116); b.stroke(); shape(b, ell(x + 26, y - 134, 5), GELB, INK, 3);
}
/** Lattenzaun; in der Mitte, wo das Riesenschaf steht, fehlt ein Stück */
function zaun(b, R) {
  const luecke = 236, holz = (x, y, w, h, r = 0) => { b.save(); b.translate(x, y); b.rotate(r); shape(b, box(0, -h / 2, w, h, 5), lin(b, -h / 2, h / 2, [[0, "#e0a467"], [0.5, "#b9763f"], [1, "#7e4a2a"]]), INK, 4.5); b.strokeStyle = "rgba(70,34,16,.45)"; b.lineWidth = 2; b.beginPath(); b.moveTo(10, 1); b.quadraticCurveTo(w / 2, -2, w - 10, 2); b.stroke(); b.restore(); };
  for (const d of [-1, 1]) {
    const rand = W / 2 + d * luecke, ende = d > 0 ? R.x1 + 20 : R.x0 - 20, lang = Math.abs(ende - rand);
    for (const y of [292, 316]) { const x = d > 0 ? rand : ende; holz(x, y, lang, 11); }
    for (let i = 0; i * 118 < lang; i++) { const x = rand + d * (i * 118 + 12), r = rng(i * 7 + 3 + d), h = 58 + r(0, 8); shape(b, box(x - 9, FT + 6 - h, 18, h, 5), linX(b, x - 9, x + 9, [[0, "#f0bd80"], [0.45, "#b9763f"], [1, "#6f4027"]]), INK, 4.5); }
    // abgebrochene Latten an der Lücke
    holz(rand - d * 4 - (d > 0 ? 40 : 0), 300, 40, 10, d * -0.5); holz(rand - d * 6 - (d > 0 ? 26 : 0), 324, 28, 9, d * 0.4);
  }
}
/** Grasbüschel um x; k: Größe */
function bueschel(b, x, y, k, r, cols) { for (let i = 0; i < 5; i++) { const u = (i - 2) * 4.5 * k, h = r(9, 19) * k; b.fillStyle = cols[i % cols.length]; b.beginPath(); b.moveTo(x + u - 3 * k, y); b.quadraticCurveTo(x + u + u * 0.3, y - h * 0.6, x + u * 1.9 + r(-3, 3), y - h); b.quadraticCurveTo(x + u + 3 * k, y - h * 0.4, x + u + 3 * k, y); b.fill(); } }
/** Vordere Kante: Rasennarbe, darunter Erde mit Steinen, Wurzeln und einem Wurm */
function erde(b, R) {
  const y = G + 26, r = rng(91), kante = q => { q.moveTo(R.x0, R.y1 + 5); q.lineTo(R.x0, y); for (let x = R.x0; x <= R.x1 + 12; x += 12) q.lineTo(x, y + 5 * Math.sin(x * 0.021) + 4 * Math.sin(x * 0.083)); q.lineTo(R.x1 + 12, R.y1 + 5); q.closePath(); };
  shape(b, kante, lin(b, y, Math.max(y + 60, R.y1), [[0, "#7a4a32"], [0.3, "#5d3629"], [1, "#2e1a1f"]]), null);
  inside(b, kante, () => {
    for (let i = 0; i < 90; i++) { const x = r(R.x0, R.x1), yy = y + 14 + r(0, 1) ** 1.3 * (R.y1 - y), k = r(3, 11); if (i % 3) { b.fillStyle = i % 2 ? "rgba(255,214,160,.13)" : "rgba(20,8,14,.24)"; b.beginPath(); b.ellipse(x, yy, k * 1.5, k * 0.6, r(-0.4, 0.4), 0, TAU); b.fill(); } else { shape(b, ell(x, yy, k * 1.2, k * 0.85, r(-0.5, 0.5)), i % 2 ? "#a58d86" : "#8b7478", INK, 3); b.fillStyle = "rgba(255,255,255,.35)"; b.beginPath(); b.ellipse(x - k * 0.3, yy - k * 0.3, k * 0.45, k * 0.22, 0, 0, TAU); b.fill(); } }
    const wx = W * 0.62; b.lineCap = "round"; for (const [w, col] of [[15, INK], [9, "#f08a8f"]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.moveTo(wx, y + 34); b.bezierCurveTo(wx + 14, y + 18, wx + 22, y + 48, wx + 38, y + 32); b.stroke(); }
    b.fillStyle = INK; b.beginPath(); b.arc(wx + 38, y + 30, 2, 0, TAU); b.fill();
  });
  // Unterseite des Rasens hängt in Zotteln über die Erde
  b.beginPath(); b.moveTo(R.x0, G + 12);
  for (let x = R.x0; x <= R.x1 + 16; x += 16) { const u = y + 5 * Math.sin(x * 0.021), h = r(5, 17); b.lineTo(x, u - 3); b.quadraticCurveTo(x + 5, u + h * 0.6, x + 8, u + h); b.quadraticCurveTo(x + 11, u + h * 0.5, x + 16, u - 3); }
  b.lineTo(R.x1 + 16, G + 12); b.closePath(); b.fillStyle = lin(b, G + 10, y + 16, [[0, "#3aa353"], [1, "#1d6f3e"]]); b.fill();
}

// ---------- Schaf ----------
const zahl = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const WRGB = WOLLE.map(zahl);
/** Wollfarbe bei Licht l (1 hell, 0 im Schatten) */
function wolle(l) { const k = clamp(1 - l, 0, 0.999) * (WRGB.length - 1), i = Math.floor(k), f = k - i, [a, b] = [WRGB[i], WRGB[i + 1]]; return `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * f)).join()})`; }
/** Büschel am Rand der Ellipse: Fuß bei (x, y), Richtung a, Länge l, halbe Breite w, Krümmung kr (0 gerader Stachel) */
function straehne(b, x, y, a, l, w, kr, licht, rand, lw) {
  const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, tx = x + ux * l + nx * kr * l, ty = y + uy * l + ny * kr * l;
  const mx = x + ux * l * 0.5 + nx * kr * l * 0.1, my = y + uy * l * 0.5 + ny * kr * l * 0.1, e = w * (kr ? 0.95 : 0.52);
  const links = [x + nx * w, y + ny * w, mx + nx * e, my + ny * e], rechts = [mx - nx * e, my - ny * e, x - nx * w, y - ny * w];
  const form = q => { q.moveTo(links[0], links[1]); q.quadraticCurveTo(links[2], links[3], tx, ty); q.quadraticCurveTo(rechts[0], rechts[1], rechts[2], rechts[3]); q.closePath(); };
  shape(b, form, wolle(licht), rand, lw);
  // Schattenhälfte: die vom Licht (oben links) abgewandte Seite; heller Innenrand gegenüber
  const s = nx * -0.5 + ny * -0.86 > 0 ? -1 : 1, seite = s < 0 ? rechts : links;
  b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(mx, my, tx, ty); if (s < 0) b.quadraticCurveTo(seite[0], seite[1], seite[2], seite[3]); else b.quadraticCurveTo(seite[2], seite[3], seite[0], seite[1]);
  b.closePath(); b.fillStyle = wolle(licht - 0.3); b.fill();
  const hx = s < 0 ? links : [rechts[2], rechts[3], rechts[0], rechts[1]]; b.beginPath(); b.moveTo(hx[0] * 0.8 + x * 0.2, hx[1] * 0.8 + y * 0.2); b.quadraticCurveTo(hx[2] * 0.8 + mx * 0.2, hx[3] * 0.8 + my * 0.2, tx * 0.86 + x * 0.14, ty * 0.86 + y * 0.14); b.strokeStyle = wolle(licht + 0.4); b.lineWidth = Math.max(1.5, lw * 0.55); b.stroke();
  // Gerader Stachel: geladen, die Spitze glüht
  if (!kr && l > 40) inside(b, form, () => { const g = b.createLinearGradient(mx, my, tx, ty); g.addColorStop(0, "rgba(255,200,60,0)"); g.addColorStop(1, "rgba(255,186,40,.95)"); b.fillStyle = g; b.fillRect(Math.min(mx, tx) - 20, Math.min(my, ty) - 20, Math.abs(tx - mx) + 40, Math.abs(ty - my) + 40); });
}
// Fell je Stufe: Halbachsen des Körpers, Ringe [Anteil, Anzahl, Längen kurz/mittel/lang, halbe Breite, Krümmung]
const FELL = [
  { rx: 176, ry: 138 },
  { rx: 176, ry: 138, ringe: [[0.93, 25, [34, 44, 56], 25, 0.5], [0.66, 17, [30, 36, 44], 24, 0.5]] },
  { rx: 178, ry: 142, ringe: [[0.94, 33, [46, 70, 92], 20, 0.24], [0.74, 25, [42, 58, 72], 19, 0.26], [0.5, 15, [36, 46, 54], 18, 0.26]] },
  { rx: 184, ry: 148, ringe: [[0.95, 47, [58, 84, 118], 15, 0], [0.8, 37, [52, 70, 92], 15, 0], [0.6, 27, [44, 58, 70], 15, 0], [0.42, 16, [34, 44, 50], 14, 0]] },
];
/** Körper einer Stufe um (0, 0); lw: Kontur (kleine Schafe brauchen im Maßstab dickere) */
function koerper(b, stufe, lw) {
  const { rx, ry, ringe } = FELL[stufe], r = rng(17 + stufe * 5), licht = (x, y) => clamp(0.9 - (y / ry) * 0.36 - (x / rx) * 0.1, 0, 1), innen = "rgba(74,50,84,.62)";
  if (!ringe) {
    // Flauschig rund: Wolkenrand aus Kugeln, innen Kringel
    const n = 15, kugeln = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + 0.1; return [Math.cos(a) * rx * 0.86, Math.sin(a) * ry * 0.84, r(44, 56)]; }), alle = q => { q.ellipse(0, 0, rx * 0.9, ry * 0.9, 0, 0, TAU); for (const [x, y, k] of kugeln) { q.moveTo(x + k, y); q.arc(x, y, k, 0, TAU); } };
    b.lineJoin = "round"; b.lineWidth = lw * 2; b.strokeStyle = INK; b.beginPath(); alle(b); b.stroke(); b.fillStyle = wolle(0.8); b.fill();
    for (const [x, y, k] of kugeln) inside(b, ell(x, y, k), () => { const l = licht(x, y); b.fillStyle = wolle(l - 0.16); b.fillRect(x - k, y - k, k * 2, k * 2); b.fillStyle = wolle(l + 0.08); b.beginPath(); b.arc(x - k * 0.16, y - k * 0.2, k * 0.92, 0, TAU); b.fill(); });
    b.fillStyle = lin(b, -ry, ry, [[0, wolle(1)], [0.55, wolle(0.8)], [1, wolle(0.4)]]); b.beginPath(); b.ellipse(-6, -8, rx * 0.8, ry * 0.78, 0, 0, TAU); b.fill();
    b.lineCap = "round"; for (let i = 0; i < 44; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 44) * 0.98, x = Math.cos(a) * rx * q, y = Math.sin(a) * ry * q, k = r(10, 16), l = licht(x, y); b.strokeStyle = wolle(l - 0.36); b.lineWidth = lw * 0.9; b.beginPath(); b.arc(x, y, k, 0.4 + r(0, 0.8), 3.9 + r(0, 0.7)); b.stroke(); b.strokeStyle = wolle(l + 0.4); b.lineWidth = lw * 0.5; b.beginPath(); b.arc(x, y, Math.max(3, k - lw * 0.8), 3.4, 5.4); b.stroke(); }
    return;
  }
  // Büschel von außen nach innen, jedes in einer von drei Längen
  ringe.forEach(([q, n, laengen, w, kr], i) => {
    b.fillStyle = lin(b, -ry * q, ry * q, [[0, wolle(0.86)], [1, wolle(0.24)]]); b.beginPath(); b.ellipse(0, 0, rx * q * 0.98, ry * q * 0.98, 0, 0, TAU); b.fill();
    const folge = Array.from({ length: n }, (_, k) => [k, r()]).sort((x, y) => x[1] - y[1]);
    for (const [k, z] of folge) {
      const a = (k + r(-0.22, 0.22)) / n * TAU, x = Math.cos(a) * rx * q * 0.9, y = Math.sin(a) * ry * q * 0.9, l = laengen[Math.floor(z * 2.999)] * r(0.9, 1.1), a2 = Math.atan2(y / ry * 1.15, x / rx) + r(-0.09, 0.09);
      straehne(b, x, y, a2, l, w * r(0.85, 1.15), kr * (k % 3 === 0 ? -1 : 1), licht(x * 1.15, y * 1.2) + i * 0.05, i ? innen : INK, i ? lw * 0.62 : lw);
    }
  });
  const [q] = ringe.at(-1); b.fillStyle = wolle(0.72); b.beginPath(); b.ellipse(0, 0, rx * q * 0.92, ry * q * 0.92, 0, 0, TAU); b.fill();
}
function beine(b, lw) { for (const [x, y, w] of [[-104, -8, 34], [104, -8, 34], [-56, 0, 40], [56, 0, 40]]) { shape(b, box(x - w / 2, y - 92, w, 88, 8), linX(b, x - w / 2, x + w / 2, [[0, GESICHT2], [0.6, GESICHT], [1, "#2f2540"]]), INK, lw); shape(b, box(x - w / 2 - 4, y - 18, w + 8, 18, 7), "#2b2136", INK, lw); } }
function ohrBild(b, lw) { const p = q => { q.moveTo(0, -13); q.bezierCurveTo(30, -34, 74, -26, 86, 4); q.bezierCurveTo(66, 24, 26, 24, 0, 14); q.closePath(); }; shape(b, p, lin(b, -26, 22, [[0, GESICHT2], [1, GESICHT]]), INK, lw); shape(b, q => { q.moveTo(16, -4); q.bezierCurveTo(34, -18, 60, -14, 70, 3); q.bezierCurveTo(54, 13, 32, 13, 16, 7); q.closePath(); }, "#d98aa6", null); }
function gesichtBild(b, lw) {
  const p = q => { q.moveTo(0, -84); q.bezierCurveTo(58, -84, 70, -34, 60, 12); q.bezierCurveTo(54, 56, 34, 82, 0, 82); q.bezierCurveTo(-34, 82, -54, 56, -60, 12); q.bezierCurveTo(-70, -34, -58, -84, 0, -84); q.closePath(); };
  shape(b, p, lin(b, -80, 82, [[0, GESICHT2], [0.45, GESICHT], [1, "#3a2c4a"]]), INK, lw);
  inside(b, p, () => { b.fillStyle = "rgba(255,226,170,.22)"; b.beginPath(); b.ellipse(-44, -10, 18, 70, 0.1, 0, TAU); b.fill(); b.fillStyle = "rgba(160,130,190,.35)"; b.beginPath(); b.ellipse(0, 48, 38, 30, 0, 0, TAU); b.fill(); });
  b.fillStyle = "#22182e"; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(d * 13, 32, 5, 7, d * 0.4, 0, TAU); b.fill(); }
}
/** Stirnlocke je Stufe */
function lockeBild(b, stufe, lw) {
  if (stufe < 2) { const k = [[-34, 0, 22], [34, 0, 22], [-14, -16, 25], [16, -16, 25], [0, 2, 24]]; b.lineWidth = lw * 2; b.strokeStyle = INK; b.beginPath(); for (const [x, y, r] of k) { b.moveTo(x + r, y); b.arc(x, y, r, 0, TAU); } b.stroke(); b.fillStyle = wolle(0.94); b.fill(); b.strokeStyle = wolle(0.5); b.lineWidth = lw * 0.8; b.lineCap = "round"; for (const [x, y, r] of k) { b.beginPath(); b.arc(x, y + 2, r * 0.6, 0.5, 2.6); b.stroke(); } if (stufe) for (const a of [-2.2, -1.5, -0.9]) straehne(b, Math.cos(a) * 26, -14 + Math.sin(a) * 18, a, 34, 11, 0.4, 0.95, INK, lw * 0.8); return; }
  const n = stufe === 2 ? 9 : 13; for (const reihe of [1, 0]) for (let i = 0; i < n - reihe * 2; i++) { const a = -Math.PI + (i + 0.5 + reihe) / n * Math.PI, l = [40, 58, 74][(i * 7) % 3] * (reihe ? 0.62 : 1) * (stufe === 2 ? 0.8 : 1); straehne(b, Math.cos(a) * 38, 8 + Math.sin(a) * 18, a, l, stufe === 2 ? 12 : 9, stufe === 2 ? 0.25 : 0, 0.95 - reihe * 0.1, INK, lw * 0.75); }
  shape(b, ell(0, 8, 44, 17), wolle(0.92), null);
}
/** Mienen: ruhig, ladend (Augen folgen der Stufe), staunt, kichert, jubelt */
function miene(c, art, stufe, blick, t, lw = 5) {
  const zu = art === "kichert" || art === "jubelt", gross = art === "staunt" ? 1.25 : [0.92, 1.02, 1.14, 1.24][stufe], [bx, by] = blick, blinz = !stufe && art === "ruhig" && Math.sin(t * 1.1) > 0.985;
  for (const d of [-1, 1]) {
    const x = d * 27, y = -18;
    if (zu || blinz) { c.lineCap = "round"; for (const [w, col] of [[lw * 2.6, INK], [lw * 1.3, "#fff6e0"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); if (zu) c.arc(x, y + 8, 15, Math.PI * 1.12, Math.PI * 1.88); else c.arc(x, y - 6, 15, Math.PI * 0.18, Math.PI * 0.82); c.stroke(); } continue; }
    const r = 21 * gross; shape(c, ell(x, y, r, r * 1.08), "#fffdf2", INK, lw);
    const p = art === "staunt" ? 5 : stufe === 3 ? 7 : 11; c.fillStyle = INK; c.beginPath(); c.arc(x + bx * (r - p - 3), y + by * (r - p - 3), p, 0, TAU); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + bx * (r - p - 3) + p * 0.35, y + by * (r - p - 3) - p * 0.4, p * 0.32, 0, TAU); c.fill();
    if (!stufe && art === "ruhig") { inside(c, ell(x, y, r, r * 1.08), () => { c.fillStyle = GESICHT2; c.fillRect(x - r - 2, y - r * 1.2, r * 2 + 4, r * 0.95); }); c.lineWidth = lw; c.strokeStyle = INK; c.beginPath(); c.moveTo(x - r * 0.98, y - r * 0.25); c.lineTo(x + r * 0.98, y - r * 0.25); c.stroke(); }
  }
  if (zu) { c.globalAlpha *= 0.6; for (const d of [-1, 1]) { c.fillStyle = ROSA; c.beginPath(); c.ellipse(d * 42, 14, 11, 7, 0, 0, TAU); c.fill(); } c.globalAlpha /= 0.6; }
  const kaut = art === "ruhig" && !stufe ? Math.sin(t * 5) * 4 : 0;
  if (art === "ruhig" && !stufe) { c.lineCap = "round"; for (const [w, col] of [[9, INK], [4.5, "#8fe07a"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(6 + kaut, 58); c.quadraticCurveTo(34, 62, 52, 48 + kaut * 1.6); c.stroke(); } c.lineWidth = lw; c.strokeStyle = "#22182e"; c.beginPath(); c.moveTo(-15 + kaut, 56); c.quadraticCurveTo(kaut, 62 + Math.abs(kaut), 15 + kaut, 56); c.stroke(); }
  else if (zu) { shape(c, q => { q.moveTo(-20, 48); q.quadraticCurveTo(0, 44, 20, 48); q.quadraticCurveTo(18, 72, 0, 72); q.quadraticCurveTo(-18, 72, -20, 48); }, "#7c2440", INK, lw * 0.9); c.fillStyle = ROSA; c.beginPath(); c.ellipse(0, 66, 10, 5, 0, 0, TAU); c.fill(); }
  else { const k = art === "staunt" ? 1.25 : [0, 0.55, 0.8, 1.05][stufe]; shape(c, ell(0, 58, 12 * k, 15 * k), "#7c2440", INK, lw * 0.9); c.fillStyle = ROSA; c.beginPath(); c.ellipse(0, 58 + 7 * k, 7 * k, 5 * k, 0, 0, TAU); c.fill(); }
}
/** Glocke am Halsband mit drei Lämpchen, eins je Ladestufe */
function glocke(c, stufe, fein) {
  c.lineCap = "round"; for (const [w, col] of [[18, INK], [10, "#d8483f"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(-62, 66); c.quadraticCurveTo(0, 108, 62, 66); c.stroke(); }
  for (let i = 0; i < 3; i++) {
    const an = stufe > i, x = (i - 1) * 32, y = 86 + (i === 1 ? 8 : 0);
    if (an && fein) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, x, y, 34, LICHT, 0.9); c.restore(); }
    shape(c, ell(x, y, 11.5), an ? GELB : "#7a5a66", INK, 5); c.fillStyle = an ? "#fffbe0" : "rgba(255,255,255,.35)"; c.beginPath(); c.arc(x - 3, y - 4, an ? 5 : 3, 0, TAU); c.fill();
  }
}
/** Das Riesenschaf, Ursprung am Boden in der Mitte. o: { stufe, art, blick, t, dreh, dx, dy, sx, sy, fein, zittert } */
function schaf(c, o) {
  const { stufe, art, t } = o, hoch = stufe === 3 ? -196 : -190;
  c.save(); c.translate(o.dx || 0, o.dy || 0); c.translate(0, -162); c.rotate(o.dreh || 0); c.translate(0, 162); c.scale(o.sx || 1, o.sy || 1);
  blit(c, layer("gewitterschaf-beine", -140, -106, 140, 6, b => beine(b, 5.5)));
  const R = 330, H = 290;
  c.save(); c.translate(0, hoch); if (o.zittert) c.rotate(Math.sin(t * 38) * 0.008 * stufe);
  blit(c, layer("gewitterschaf-fell" + stufe, -R, -H, R, H, b => koerper(b, stufe, 5.5)));
  c.restore();
  c.save(); c.translate(0, -180);
  const heben = art === "staunt" ? -0.5 : art === "jubelt" ? -0.3 : [0.42, 0.05, -0.35, -0.62][stufe] + (o.zuckt || 0);
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.translate(48, -38); c.rotate(heben); blit(c, layer("gewitterschaf-ohr", -10, -44, 96, 34, b => ohrBild(b, 5))); c.restore(); }
  blit(c, layer("gewitterschaf-gesicht", -76, -94, 76, 92, b => gesichtBild(b, 6)));
  miene(c, art, stufe, o.blick, t);
  c.save(); c.translate(0, -72); blit(c, layer("gewitterschaf-locke" + stufe, -130, -100, 130, 36, b => lockeBild(b, stufe, 5))); c.restore();
  glocke(c, stufe, o.fein); c.restore(); c.restore();
}
/** Kleines Schaf als ein Bild (im Maßstab 0,2 gezeichnet, deshalb dicke Konturen) */
function kleinBild(b, stufe, art) {
  b.scale(0.2, 0.2); beine(b, 14); b.translate(0, -182); koerper(b, stufe, 15); b.translate(0, 6);
  for (const d of [-1, 1]) { b.save(); b.scale(d * 1.3, 1.3); b.translate(40, -30); b.rotate(stufe > 1 || art === "staunt" ? -0.5 : 0.35); ohrBild(b, 12); b.restore(); }
  b.scale(1.35, 1.35); gesichtBild(b, 12); miene(b, art === "ruhig" && !stufe ? "wach" : art, stufe, [0, 0.2], 0, 9); b.translate(0, -72); lockeBild(b, Math.min(1, stufe), 11);
}
const klein = (c, stufe, art) => blit(c, layer(`gewitterschaf-klein-${stufe}-${art}`, -66, -98, 66, 6, b => kleinBild(b, stufe, art)));
// [Ort 0..1 der Feldbreite, Hügel, Größe]
const HERDE = [[0.055, 0, 1], [0.17, 1, 0.74], [0.245, 0, 0.95], [0.335, 1, 0.7], [0.68, 1, 0.76], [0.745, 0, 1], [0.86, 1, 0.72], [0.945, 0, 0.92]];

// ---------- Ablauf: was der Zustand aus mechanik.js gerade zeigt ----------
/** Zeiten des Auftritts: Strich herein, am Schaf reiben, Puff, zurück auf den Platz */
const REIN = 0.62, PUFF = 1.95, LOS = 2.35, DA = 2.7;
/** Umkugeln: Dauer, bis es wieder steht */
const KUGEL = 2.1;
function lage(s) {
  const z = s.z, ball = (s.view || s.st)?.b || { x: W / 2, y: 420 };
  if (!z) return { stufe: 3, seit: 9, art: "ruhig", ball, funke: { x: W * 0.42, dir: -1, n: 200 }, warnt: false, kugel: 9, dir: -1 };
  if (s.k !== undefined) {
    const k = s.calm ? 9 : s.k, stufe = k < REIN + 0.1 ? 0 : k < 1.05 ? 1 : k < PUFF ? 2 : 3;
    return { stufe, seit: k < 1.05 ? k - REIN - 0.1 : k < PUFF ? k - 1.05 : k - PUFF, art: k > REIN && k < PUFF ? "kichert" : "ruhig", ball: k > DA ? { x: W * 0.717, y: G } : { x: W / 2 + 200, y: 200 }, funke: null, warnt: false, kugel: 9, dir: -1, k };
  }
  const t = z.t / SCHRITT, kugel = z.e === 2 && z.ph !== 1 ? t : 9, tor = s.goalT < JUBEL && !s.wdh;
  if (z.ph === 1) { const u = Math.min(2, Math.floor(z.n / STUFE)); return { stufe: u + 1, seit: (z.n - u * STUFE) / SCHRITT, art: "ruhig", ball, funke: null, warnt: true, n: z.n, kugel, dir: z.dir }; }
  const stufe = z.ph === 2 && kugel > 0.3 ? (kugel < KUGEL ? 0 : 3) : kugel < 0.3 ? 3 : z.e === 1 && t < 0.12 ? 2 : 0;
  return { stufe, seit: z.ph === 2 ? z.n / SCHRITT + 0.4 : z.e ? t : 9, art: kugel < KUGEL ? "staunt" : z.e === 1 && t < 1.7 ? "kichert" : tor ? "jubelt" : "ruhig", ball, funke: z.ph === 2 ? { x: z.x, dir: z.dir, n: z.n } : null, warnt: false, kugel, dir: z.dir, tor };
}
const blickVon = (x, y, ziel) => { const dx = ziel.x - x, dy = ziel.y - y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
const FUSS = FT + 12;
function riese(c, l, s) {
  const x = W / 2, ruhig = s.calm, t = s.t, blick = blickVon(x, 144, l.funke && l.kugel > KUGEL ? { x: l.funke.x, y: G } : l.ball);
  // Schein hinter dem Schaf und auf dem Rasen davor: Licht der Ladung
  const hell = [0, 0.3, 0.55, 0.9][l.stufe] * (ruhig ? 1 : 1 + 0.1 * Math.sin(t * 7));
  if (hell && s.fein) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, x, 146, 430, LICHT, 0.5 * hell); glow(c, x, FT + 40, 460, "255,190,70", 0.34 * hell, 0.24); c.restore(); }
  c.fillStyle = "rgba(10,40,40,.34)"; c.beginPath(); c.ellipse(x, FUSS + 2, 196, 17, 0, 0, TAU); c.fill();
  const o = { stufe: l.stufe, art: l.art, blick, t: ruhig ? 0 : t, fein: s.fein, zittert: !ruhig && l.stufe > 1 };
  // Aufplustern: kurz zusammenziehen, dann überschwingen
  if (!ruhig && l.seit < 0.3 && l.stufe) { const f = 0.86 + 0.14 * back(l.seit / 0.24) + 0.06 * Math.sin(clamp(l.seit / 0.3, 0, 1) * Math.PI); o.sx = f; o.sy = f; } else if (!ruhig && !l.stufe) { const f = Math.sin(t * 1.9) * 0.012; o.sx = 1 - f; o.sy = 1 + f; o.zuckt = Math.sin(t * 0.9) > 0.93 ? Math.sin(t * 22) * 0.18 : 0; }
  if (l.art === "kichert" && !ruhig) o.dy = -Math.abs(Math.sin(t * 13)) * 9;
  if (l.art === "jubelt" && !ruhig) { const h = Math.abs(Math.sin(s.goalT * 5.4)) * clamp(JUBEL - s.goalT, 0, 1); o.dy = -h * 46; o.sx = 1 - h * 0.04; o.sy = 1 + h * 0.05; }
  if (l.kugel < KUGEL) {
    // Einmal um die eigene Achse nach hinten weg vom Funken: kippen, auf dem Rücken wippen, wieder aufstehen
    const d = l.dir, auf = smooth((l.kugel - 1.55) / 0.5), fall = l.kugel < 0.5 ? eo(l.kugel / 0.5) * 1.06 : 1 + 0.06 * Math.cos((l.kugel - 0.5) * 9) * Math.exp(-(l.kugel - 0.5) * 2.6);
    const w = ruhig ? 0.24 : (fall * 2.75) * (1 - auf); o.dreh = d * w; o.dx = ruhig ? 0 : d * 120 * Math.sin(Math.min(w, Math.PI) / 2); o.dy = ruhig ? 0 : 26 * Math.sin(Math.min(w, Math.PI) / 2) - 40 * Math.sin(clamp(l.kugel / 0.4, 0, 1) * Math.PI);
  }
  c.save(); c.translate(x, FUSS); schaf(c, o); c.restore();
  if (l.stufe && s.fein) blitzchen(c, x, FUSS - 196, l.stufe, t, ruhig);
}
/** Kleine Zacken, die über das Fell springen; wechseln dreimal in zwei Sekunden den Ort und blenden weich */
function blitzchen(c, x, y, stufe, t, ruhig) {
  const n = [0, 2, 4, 6][stufe]; c.lineCap = "round"; c.lineJoin = "round";
  for (let i = 0; i < n; i++) {
    const u = ruhig ? 0.5 : (t * 1.5 + i * 0.37) % 1, lauf = ruhig ? 0 : Math.floor(t * 1.5 + i * 0.37), a = hash(lauf * 7 + i * 13) * TAU, r1 = 1.32 + 0.14 * hash(i + lauf), px = x + Math.cos(a) * 176 * r1, py = y + Math.sin(a) * 140 * r1; if (py > FT) continue;
    c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(px, py); c.rotate(a + Math.PI / 2); const zack = q => { q.moveTo(-7, -26); q.lineTo(9, -8); q.lineTo(-6, 0); q.lineTo(8, 24); };
    for (const [w, col] of [[13, INK], [7, GELB], [2.5, "#fffbe0"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); zack(c); c.stroke(); } c.restore();
  }
}
function herde(c, l, s) {
  const n = s.fein || s.still ? HERDE.length : 2, auswahl = s.fein || s.still ? HERDE : [HERDE[0], HERDE[5]];
  for (let i = 0; i < n; i++) {
    const [u, hinten, k] = auswahl[i], x = u * W, y = FT - (hinten ? HINTEN : VORN)(x) + 12, weit = Math.abs(x - W / 2) / W;
    // Jede Stufe läuft als Welle vom Riesenschaf nach außen
    const stufe = l.stufe && l.seit < weit * 0.5 && !s.calm ? l.stufe - 1 : l.stufe, f = l.kugel - weit * 0.9, liegt = f > 0 && f < 1.7, d = x < W / 2 ? -1 : 1;
    const art = liegt ? "staunt" : l.art === "jubelt" || l.art === "kichert" ? "jubelt" : "ruhig", hops = l.art === "jubelt" && !s.calm ? Math.abs(Math.sin(s.goalT * 6 + i * 1.3)) * 16 : 0;
    c.save(); c.translate(x, y - hops); c.scale(k, k); if (liegt) { c.translate(0, -30); c.rotate(d * (s.calm ? 0.4 : 1.5 * (f < 1.3 ? back(f / 0.35) : 1 - smooth((f - 1.3) / 0.4)))); c.translate(0, 30); } klein(c, liegt ? 0 : stufe, art); c.restore();
  }
}
/** Wetterleuchten in den Wolken: weich, höchstens alle 2,6 s, und immer beim vollen Aufladen */
function wetterleuchten(c, s, l) {
  if (s.calm) return;
  const u = s.t % 2.6, i = Math.floor(s.t / 2.6), k = l.stufe === 3 && l.seit < 0.9 ? Math.sin(clamp(l.seit / 0.9, 0, 1) * Math.PI) : u < 0.8 && hash(i) > 0.35 ? 0.6 * Math.sin(u / 0.8 * Math.PI) : 0;
  if (k > 0.02) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, l.stufe === 3 ? W / 2 : W * (0.1 + 0.8 * hash(i * 3 + 1)), 30, 520, "190,225,255", 0.42 * k, 0.4); c.restore(); }
}

// ---------- Funke ----------
/** Spur hinter dem Funken: höchstens 250 px, dünnt nach hinten aus */
function funkenSpur(c, f, s) {
  const { x, dir } = f, lang = Math.min(250, 40 + f.n * 5), y = G - 22;
  if (s.fein) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, x, G - 34, 120, LICHT, 0.95, 0.75); c.restore(); } else { c.fillStyle = "rgba(255,225,77,.4)"; c.beginPath(); c.ellipse(x, G + 2, 74, 14, 0, 0, TAU); c.fill(); }
  c.lineCap = "round"; c.lineJoin = "round"; const n = 9, takt = s.calm ? 0 : Math.floor(s.t * 11);
  for (let i = 1; i < n; i++) {
    const u0 = (i - 1) / (n - 1), u1 = i / (n - 1), px = u => x - dir * (18 + u * lang), py = (j, u) => y + (j % 2 ? -1 : 1) * 13 * (1 - u * 0.75) + (hash(j * 3 + takt) - 0.5) * 8 + u * 12; c.globalAlpha = 1 - u0 * 0.9;
    for (const [w, col] of [[15, "#a8480f"], [10.5, GELB], [4.5, "#fffbd8"]]) { c.lineWidth = w * (1 - u0 * 0.8); c.strokeStyle = col; c.beginPath(); c.moveTo(px(u0), py(i - 1, u0)); c.lineTo(px(u1), py(i, u1)); c.stroke(); }
  }
  c.globalAlpha = 1;
}
/** Funke mit frechem Gesicht, Nase in Laufrichtung. Die Entladung am Boden ist so breit wie die Trefferfläche (WEITE in mechanik.js) */
const WEITE = 50;
function funke(c, f, s) {
  const t = s.calm ? 0 : s.t, hops = s.calm ? 0 : Math.abs(Math.sin(t * 16)) * 5, takt = Math.floor(t * 9);
  c.lineJoin = c.lineCap = "round"; c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo(f.x + (i / 5 - 1) * (WEITE - 6), G - 5 + (i % 2 ? -1 : 1) * (5 + 4 * hash(i + takt)) * (i % 10 ? 1 : 0));
  for (const [w, col] of [[14, INK], [8, GELB], [3, "#fffbd8"]]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  c.save(); c.translate(f.x, G - 38 - hops); c.scale(f.dir * 1.32, 1.32);
  c.save(); c.rotate(0.12);
  const zacken = q => { const n = 9, dr = s.calm ? 0 : Math.floor(t * 9) * 0.29; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + dr % (TAU / n), hinten = Math.max(0, -Math.cos(a)), r = i % 2 ? 21.5 : 28 + hinten * 13; const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.98; if (i) q.lineTo(px, py); else q.moveTo(px, py); } q.closePath(); };
  shape(c, zacken, null, "#fff", 11); shape(c, zacken, "#ffb52e", INK, 4.5); shape(c, ell(1, 0, 20), lin(c, -18, 18, [[0, "#fffbd0"], [0.5, GELB], [1, "#ffc22e"]]), null); c.restore();
  for (const [ex, r] of [[1, 6], [13, 5.6]]) { shape(c, ell(ex, -4, r, r * 1.25), "#fff", INK, 3); c.fillStyle = INK; c.beginPath(); c.arc(ex + 2, -3, 2.9, 0, TAU); c.fill(); }
  c.lineCap = "round"; c.lineWidth = 3.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(-7, -14); c.lineTo(3, -11); c.moveTo(9, -10.5); c.lineTo(18, -13); c.stroke();
  shape(c, q => { q.moveTo(-3, 6); q.quadraticCurveTo(7, 10, 15, 4); q.quadraticCurveTo(13, 16, 5, 15); q.quadraticCurveTo(-2, 14, -3, 6); }, "#8c2b1c", INK, 2.6);
  c.restore();
}
/** Gras vor dem Funken biegt sich weg und leuchtet */
function gras(c, f) {
  for (let i = -7; i <= 7; i++) { const x = Math.round((f.x + i * 15) / 15) * 15, d = x - f.x, a = Math.exp(-((d / 62) ** 2)), h = 12 + 9 * hash(x), nx = Math.sign(d || 1) * a * 17; c.globalAlpha = Math.min(1, a * 1.8); shape(c, q => { q.moveTo(x - 4, G + 8); q.quadraticCurveTo(x - 1 + nx * 0.3, G + 4 - h * 0.5, x + nx, G + 4 - h); q.quadraticCurveTo(x + 4 + nx * 0.3, G + 4 - h * 0.4, x + 5, G + 8); q.closePath(); }, i % 2 ? "#f4f59a" : "#b9ec6a", null); }
  c.globalAlpha = 1;
}
/** Vorwarnung am Boden: Pfeile laufen von Bolt bis zum Spieler, ab der zweiten Stufe */
function pfeile(c, l, s) {
  const [p, b] = (s.view || s.st).p; if (!l.warnt || l.stufe < 2) return;
  const d = p.x > b.x ? 1 : -1, k = (l.n - STUFE) / (2 * STUFE), n = l.stufe === 3 ? 5 : 3;
  for (let i = 0; i < n; i++) { const u = s.calm ? i : (i + s.t * 3.2) % n, x = b.x + d * (78 + u * 40), a = clamp(Math.min(u + 0.2, n - u), 0, 1) * clamp(k * 3, 0, 1); if (Math.abs(p.x - x) < 62 || (p.x - x) * d < 0) continue; c.globalAlpha = a; c.lineCap = "round"; c.lineJoin = "round"; for (const [w, col] of [[15, INK], [8, GELB]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - d * 9, G - 26); c.lineTo(x + d * 7, G - 14); c.lineTo(x - d * 9, G - 2); c.stroke(); } }
  c.globalAlpha = 1;
}

// ---------- An den Köpfen ----------
/** Haare stehen zu Berge: Strähnen in der Haarfarbe des Kopfs, je Stufe länger */
function haare(c, p, r, stufe, s, wild) {
  const n = 9, col = charById(p.ch).hair || "#5a3a22", t = s.calm ? 0 : s.t, lang = [0, 0.3, 0.52, 0.8][stufe] * r;
  for (const vorn of [0, 1]) for (let i = 0; i < n; i++) {
    if (i % 2 !== vorn) continue;
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.2, x = Math.cos(a) * r * 0.97, y = Math.sin(a) * r * 0.97, l = lang * (0.72 + 0.28 * hash(i * 5 + 2)) * (vorn ? 1 : 0.86), w = Math.sin(t * 9 + i * 1.7) * r * 0.05 * (wild ? 2 : 1), ux = Math.cos(a), uy = Math.sin(a), b = r * 0.075;
    shape(c, q => { q.moveTo(x + uy * b, y - ux * b); q.quadraticCurveTo(x + ux * l * 0.5 + w + uy * b * 0.8, y + uy * l * 0.5 - ux * b * 0.8, x + ux * l + w * 2, y + uy * l); q.quadraticCurveTo(x + ux * l * 0.5 + w - uy * b * 0.8, y + uy * l * 0.5 + ux * b * 0.8, x - uy * b, y + ux * b); q.closePath(); }, col, INK, r * 0.05);
    if (stufe === 3) { c.fillStyle = GELB; c.beginPath(); c.arc(x + ux * l + w * 2, y + uy * l, r * 0.05, 0, TAU); c.fill(); }
  }
}
/** Ohrenschützer aus Schafwolle, Bügel hinter dem Irokesen; sie plustern sich mit auf */
function ohrenschuetzer(c, r, stufe) {
  c.lineCap = "round"; for (const [w, col] of [[0.17, INK], [0.09, "#d8483f"]]) { c.lineWidth = r * w; c.strokeStyle = col; for (const [a0, a1] of [[Math.PI + 0.02, Math.PI + 0.72], [-0.6, -0.02]]) { c.beginPath(); c.arc(0, 0, r * 1.05, a0, a1); c.stroke(); } }
  for (const d of [-1, 1]) { c.save(); c.translate(d * r * 1.03, r * 0.06); c.scale(d * r / 54, r / 54); blit(c, layer("gewitterschaf-schuetzer" + stufe, -34, -38, 40, 38, b => {
    const n = [7, 8, 11, 15][stufe], q = [0, 12, 14, 17][stufe]; if (stufe) for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2; straehne(b, Math.cos(a) * 8, Math.sin(a) * 11, a, q + (i % 3) * 3, 6, stufe < 3 ? 0.3 : 0, 0.85 - Math.sin(a) * 0.3, INK, 3.4); }
    else { b.lineWidth = 7; b.strokeStyle = INK; b.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU; b.moveTo(Math.cos(a) * 8 + 7, Math.sin(a) * 11); b.arc(Math.cos(a) * 8, Math.sin(a) * 11, 7, 0, TAU); } b.stroke(); b.fillStyle = wolle(0.95); b.fill(); }
    shape(b, ell(0, 0, 10, 13), wolle(0.92), null); b.strokeStyle = wolle(0.45); b.lineWidth = 2.6; b.beginPath(); b.arc(0, 0, 6, 0.4, 4); b.stroke();
  })); c.restore(); }
}
/** Ort von Bolt im Auftritt, k Sekunden nach Beginn; p: sein Platz */
function bahn(k, p) {
  const sx = W / 2 + 158, sy = 196;
  if (k >= DA) return [p.x, p.y];
  if (k < REIN) { const u = k / REIN; return [W + 260 + (sx - W - 260) * u, p.y + (sy - p.y) * smooth((u - 0.45) / 0.55)]; }
  if (k < PUFF) { const u = k - REIN; return [sx + Math.sin(u * 22) * 26, sy + Math.sin(u * 11) * 20]; }
  if (k < LOS) return [sx + 26 * back((k - PUFF) / 0.25), sy - 14];
  const u = (k - LOS) / (DA - LOS); return [sx + 26 + (p.x - sx - 26) * u, sy - 14 + (p.y - sy + 14) * u * u - 60 * Math.sin(u * Math.PI)];
}
/** Neigung des Kopfs wie in render.js (drawPlayer) */
const neigung = p => (p.slide > 0 ? -p.slideDir * 0.34 : !p.onG ? clamp(p.vx / 700, -1, 1) * 0.06 : clamp(p.vx / 600, -1, 1) * 0.09);

// ---------- Szenen fürs Labor ----------
const DUELL = { koepfe: ["yuki", "bolt"] };
const stelle = (st, B, z, a = 0.36, b = 0.7, ball = {}) => { Object.assign(st.ix.arena, { k: 0, e: 0, t: 1200 }, z); Object.assign(st.p[0], { x: B * a }); Object.assign(st.p[1], { x: B * b }); Object.assign(st.b, { x: B * 0.5, y: 380, vx: 0, vy: -200, ...ball }); };
const unterwegs = (B, x, mehr) => ({ ph: 2, n: 60, x: B * x, dir: -1, k: 1, fertig: false, ball: false, ...mehr });

export default kit => ({
  bg(b, R) {
    himmel(b, R);
    b.fillStyle = lin(b, R.y0, 150, [[0, "#0d2840"], [1, "rgba(26,70,92,0)"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, 150 - R.y0);
    bergkette(b, R, 268, x => 26 + 46 * Math.abs(Math.sin(x * 0.0061 + 0.8)) + 20 * Math.abs(Math.sin(x * 0.0173)), "#5f9c93", "rgba(255,236,170,.5)");
    b.fillStyle = lin(b, 190, 300, [[0, "rgba(255,232,170,0)"], [1, "rgba(255,232,170,.5)"]]); b.fillRect(R.x0, 190, R.x1 - R.x0, 110);
    for (let y = -150; y > R.y0 - 60; y -= 130) wolken(b, R.x0, R.x1, y, 190, ["#2d6074", "#173f57", "#245a70"], 37 - y);
    wolken(b, R.x0, R.x1, -30, 170, ["#3f7c8c", "#1d4e65", "#30707f"], 61); wolken(b, R.x0, R.x1, 82, 132, ["#76ac9f", "#2f6d7c", "#54958f"], 23); wolken(b, R.x0, R.x1, 168, 84, ["#e4e2a8", "#7cab98", "#c9cd98"], 8);
    huegel(b, R, HINTEN, "#7cc07a", "#2f8f63", 3.5);
    for (const [x, k] of [[0.12, 0.8], [0.395, 0.7], [0.62, 0.75], [0.81, 0.85]]) baum(b, x * W, FT - HINTEN(x * W) + 6, k);
    stall(b, W * 0.905, FT - HINTEN(W * 0.905) + 8);
    b.fillStyle = lin(b, 230, 320, [[0, "rgba(255,232,170,0)"], [1, "rgba(220,240,190,.34)"]]); b.fillRect(R.x0, 230, R.x1 - R.x0, 90);
    const p = huegel(b, R, VORN, "#4fb867", "#23794f", 4.5), r = rng(7);
    inside(b, p, () => { for (let i = 0; i < 70; i++) { const x = r(R.x0, R.x1), y = FT - VORN(x) + r(10, 60); bueschel(b, x, y, 0.5, r, ["#7cd07c", "#2f8f56"]); if (i % 5 === 0) { b.fillStyle = i % 2 ? "#fff" : "#ffe14d"; b.beginPath(); b.arc(x + 9, y - 6, 2.8, 0, TAU); b.fill(); } } });
    zaun(b, R);
    kit.pitch(b, R, "#4dbb62", "#44ad59", null); kit.fieldLines(b, "rgba(255,255,255,.78)", R);
    const q = rng(41); for (let i = 0; i < 74; i++) { const x = q(R.x0, R.x1), y = FT + 14 + q(0, 1) * (G - FT - 30); bueschel(b, x, y, 0.45 + 0.4 * (y - FT) / 300, q, ["#6fd07a", "#36984d"]); }
    for (let x = R.x0; x < R.x1; x += 13) if (Math.abs(x - W / 2) > 210) bueschel(b, x, FT + 7, 0.62, q, ["#5cc46c", "#2f8f4c", "#8fdc80"]);
    erde(b, R);
  },
  mid(c, s) {
    if (s.still && !s.st) return;   // Hintergrund für niedrige Grafik: das Schaf malt lite je Bild
    const l = lage(s); s = { ...s, fein: true };
    wetterleuchten(c, s, l); herde(c, l, s); riese(c, l, s);
    if (l.funke) { funkenSpur(c, l.funke, s); if (!s.z) funke(c, l.funke, s); }
  },
  lite(c, s) { const l = lage(s); s = { ...s, fein: false }; herde(c, l, s); riese(c, l, s); if (l.funke) funkenSpur(c, l.funke, s); },
  // Wollflocken und Halme im Wind
  air(c, s) {
    if (s.calm) return; const sturm = s.z?.ph ? 1 : 0.6;
    for (let i = 0; i < 14; i++) { const x = ((i * 0.618 * W + s.t * (26 + i % 5 * 9)) % (W + 80)) - 40, y = 120 + ((i * 97) % 470) + Math.sin(s.t * 1.3 + i) * 22; c.globalAlpha = 0.5 * sturm; if (i % 3) { c.fillStyle = "#fff6e0"; c.beginPath(); c.arc(x, y, 3 + i % 3, 0, TAU); c.arc(x + 4, y + 2, 2.5 + i % 2, 0, TAU); c.fill(); } else { c.strokeStyle = "#a8e05f"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9 * Math.cos(s.t * 2 + i), y + 9 * Math.sin(s.t * 2 + i)); c.stroke(); } }
    c.globalAlpha = 1;
  },
  amSpieler(c, p, s) {
    const l = lage(s), r = HR * p.sc, ich = p.i === 0, getroffen = ich && s.z.e === 1 && s.z.t < 100;
    c.save(); c.translate(p.x, p.y + r); c.rotate(neigung(p)); c.translate(0, -r);
    if (l.stufe && s.fein) { c.save(); c.globalCompositeOperation = "lighter"; c.strokeStyle = `rgba(255,214,110,${[0, 0.25, 0.45, 0.7][l.stufe]})`; c.lineWidth = r * 0.12; const a = Math.atan2(170 - p.y, W / 2 - p.x); c.beginPath(); c.arc(0, 0, r * 0.93, a - 0.8, a + 0.8); c.stroke(); c.restore(); }
    if (ich) { const st = getroffen ? 3 : l.warnt || l.funke ? (l.kugel < KUGEL ? 0 : l.stufe) : 0; if (st) haare(c, p, r, st, s, getroffen); }
    else { c.scale(p.dir, 1); ohrenschuetzer(c, r, s.k === undefined && l.kugel < KUGEL ? 0 : l.stufe); }
    c.restore();
    if (getroffen && s.fein) { c.save(); c.translate(p.x, p.y); c.lineJoin = "round"; const u = s.z.t / 100, tk = s.calm ? 0 : Math.floor(s.t * 8); c.globalAlpha = 1 - u; for (const [w, col] of [[12, INK], [6, GELB]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, q = r * (1.22 + (i % 2 ? 0.16 : 0) + 0.05 * hash(i % 28 + tk)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.stroke(); } c.restore(); }
    // Bolt lädt: Funken kreisen um seinen Schuh
    if (!ich && l.warnt) { c.lineCap = "round"; for (let i = 0; i < 3 + l.stufe; i++) { const a = (s.calm ? 0 : s.t * 5) + i / (3 + l.stufe) * TAU, x = p.x + Math.cos(a) * r * 1.25, y = G - 8 + Math.sin(a) * 9; for (const [w, col] of [[10, INK], [5, GELB]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - 4, y - 9); c.lineTo(x + 3, y - 2); c.lineTo(x - 3, y + 2); c.lineTo(x + 4, y + 9); c.stroke(); } } }
  },
  // Heller Ball vor heller Wolle: dunkler Ring, damit man ihn nie sucht
  amBall(c, b) {
    const k = clamp((1.2 - Math.hypot((b.x - W / 2) / 240, (b.y - 140) / 195)) * 5, 0, 1) * (b.alpha ?? 1); if (!k || b.fx) return;
    c.save(); c.globalAlpha = k; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(b.x, b.y, b.r * RING, 0, TAU); c.stroke(); c.restore();
  },
  // Der Funke liegt vor Spielern und Ball, damit man ihn nie sucht
  vorn(c, s) {
    const l = lage(s);
    blit(c, layer("gewitterschaf-halme" + W, -40, G - 14, W + 40, G + 16, b => { const r = rng(5); for (let x = -40; x < W + 40; x += 21) bueschel(b, x, G + 14, 0.62, r, ["#2f9a4c", "#57c768", "#237d42"]); }));
    if (s.k !== undefined) return;
    pfeile(c, l, s);
    if (l.funke) { funke(c, l.funke, s); gras(c, l.funke); }
    // Bei den ersten zwei Funken steht da, was zu tun ist, und zwar dann, wenn ein Sprung auch hilft. Dicht vor Bolt ist das
    // noch in der Vorwarnung: der Weg zählt dann so, als liefe der Funke schon
    if (!(l.funke || l.warnt) || s.wdh || s.z.k + (l.warnt ? 1 : 0) > 2 || (l.funke && s.z.fertig)) return;
    const [p, bolt] = s.view.p, weg = l.funke ? (p.x - l.funke.x) * l.funke.dir : Math.abs(p.x - bolt.x) + (3 * STUFE - l.n) / SCHRITT * TEMPO, k = back((RUF - weg) / 60);
    if (k > 0) bigText(c, trn("modus.gewitterschaf.spring"), clamp(p.x, 170, W - 170), Math.max(p.y - 142, 250) - (s.calm ? 0 : Math.abs(Math.sin(s.t * 7)) * 14), 74, GELB, 0, k);
  },
  /** Bolt saust herein, reibt sich am Schaf und schießt aufgeladen auf seinen Platz; den Ball holt erst der Anstoß */
  auftrittLage(st, k) {
    const p = st.p[1], [x, y] = bahn(k, p);
    return { ...st, b: { ...st.b, x: -500 }, p: [st.p[0], { ...p, x, y, vx: k < REIN ? -700 : 0, vy: 0, onG: k >= DA, land: k >= DA ? Math.max(0, 0.18 - (k - DA)) : 0, mood: k > PUFF && k < LOS ? "" : "happy" }] };
  },
  auftritt(c, s) {
    const k = s.calm ? 9 : s.k, p = s.st.p[1], flug = k < REIN + 0.16 || (k > LOS && k < DA + 0.16);
    // Gelber Strich: läuft an der Bahn entlang spitz aus
    if (flug) {
      const seit = k < REIN + 0.16 ? 0 : LOS, spur = Array.from({ length: 13 }, (_, i) => bahn(Math.max(seit, k - 0.03 - i * 0.019), p));
      for (const [w, col, v] of [[40, "#d9660f", 0], [30, ORANGE, 0], [18, GELB, -3], [7, "#fffbd8", -5]]) { c.fillStyle = col; c.beginPath(); for (const d of [1, -1]) for (let j = 0; j < 13; j++) { const i = d > 0 ? j : 12 - j, [x, y] = spur[i], [ax, ay] = spur[Math.max(0, i - 1)], [bx, by] = spur[Math.min(12, i + 1)], q = Math.hypot(bx - ax, by - ay) || 1, h = d * w * (1 - i / 12) * (i % 2 ? 1 : 0.62) * Math.min(1, q / 30); c.lineTo(x - (by - ay) / q * h, y + v + (bx - ax) / q * h); } c.closePath(); c.fill(); }
    }
    if (k < PUFF + 0.12) return;
    schild(c, trn("modus.gewitterschaf.schild"), s.calm ? 1 : back((k - PUFF - 0.12) / 0.3), s);
  },
  ereignis(e, fx) {
    if (e.k === "gewitterschaf-puff") { fx.burst("dust", W / 2 - 170, 210, { n: 7, col: "rgba(255,246,224,.8)", vx: -160 }); fx.burst("dust", W / 2 + 170, 210, { n: 7, col: "rgba(255,246,224,.8)", vx: 160 }); if (e.v === 3) fx.shake(5); }
    if (e.k === "gewitterschaf-los") { fx.burst("pu", e.x, e.y, { col: GELB }); fx.shake(4); }
    if (e.k === "gewitterschaf-treffer") { fx.burst("post", e.x, e.y); fx.burst("dust", e.x, G - 90, { n: 12, col: "rgba(70,60,90,.5)" }); fx.shake(7); }
    if (e.k === "gewitterschaf-aus") fx.burst("dust", e.x, e.y, { col: "rgba(255,236,150,.7)" });
    if (e.k === "gewitterschaf-hops") fx.burst("ring", e.x, G - 6, { col: GELB, ang: -Math.PI / 2 });
    if (e.k === "gewitterschaf-daneben") fx.burst("text", e.x, e.y - 90, { text: "✓", col: GELB, size: 40 });
  },
  szenen: [
    { name: "auftritt", w: { ...DUELL, auftritt: true }, bild: 134, takte: 270 },
    { name: "weide", w: DUELL, stelle: (st, B) => stelle(st, B, { n: 1000 }), bild: 20, takte: 90 },
    { name: "ball-vor-wolle", w: DUELL, stelle: (st, B) => stelle(st, B, { n: 1000 }, 0.36, 0.7, { x: B * 0.455, y: 150, vy: -60 }), bild: 6, takte: 90 },
    { name: "stufe-1", w: DUELL, stelle: (st, B) => stelle(st, B, { ph: 1, n: 0 }), bild: 18, takte: 200 },
    { name: "stufe-2", w: DUELL, stelle: (st, B) => stelle(st, B, { ph: 1, n: STUFE }), bild: 18, takte: 120 },
    { name: "stachelkugel", w: DUELL, stelle: (st, B) => stelle(st, B, { ph: 1, n: 2 * STUFE }), bild: 20, takte: 200 },
    { name: "dicht-dran", w: DUELL, stelle: (st, B) => stelle(st, B, { ph: 1, n: 3 * STUFE - 30 }, 0.6, 0.7), bild: 8, takte: 90 },
    { name: "sprung", w: DUELL, stelle(st, B) { stelle(st, B, unterwegs(B, 0.42), 0.36, 0.72, { y: 300 }); Object.assign(st.p[0], { y: 520, vy: -640, onG: false }); }, bild: 7, takte: 260 },
    { name: "treffer", w: DUELL, stelle: (st, B) => stelle(st, B, unterwegs(B, 0.42)), bild: 16, takte: 150 },
    { name: "ball-hops", w: DUELL, stelle: (st, B) => stelle(st, B, unterwegs(B, 0.6), 0.3, 0.72, { x: B * 0.52, y: G - 24, vy: 0 }), bild: 28, takte: 110 },
  ],
});
/** Holzschild an zwei Seilen */
function schild(c, text, k, s) {
  if (k <= 0) return; const y = Math.max(s.y0 + 70, -120) + (1 - k) * -160, w = Math.min(W * 0.5, 860), h = 104;
  c.save(); c.translate(W / 2, y); if (!s.calm) c.rotate(Math.sin(s.k * 5) * 0.02);
  c.lineCap = "round"; for (const d of [-1, 1]) for (const [lw, col] of [[13, INK], [6, "#e9d2a0"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(d * w * 0.4, -46); c.lineTo(d * w * 0.4, -600); c.stroke(); }
  shape(c, box(-w / 2, -h / 2, w, h, 18), lin(c, -h / 2, h / 2, [[0, "#e9b06e"], [0.5, "#c98546"], [1, "#94582f"]]), INK, 7); shape(c, box(-w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 10), null, "rgba(80,40,16,.45)", 3);
  for (const d of [-1, 1]) shape(c, poly([[d * (w / 2 - 36) + 8, -30], [d * (w / 2 - 36) - 14, 4], [d * (w / 2 - 36), 4], [d * (w / 2 - 36) - 6, 32], [d * (w / 2 - 36) + 17, -7], [d * (w / 2 - 36) + 3, -7]]), GELB, INK, 5);
  c.restore(); c.font = `100px ${displayFont()}`; bigText(c, text, W / 2, y, Math.min(62, 100 * (w - 170) / c.measureText(text).width), "#fff8d8");
}
