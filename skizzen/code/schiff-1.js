// Skizze „Krakenschaukel“: Piratenschiff im goldenen Mittag. Hinter der Reling sitzt ein Krake und drückt mit seinen
// Armen das Deck mal links, mal rechts nach unten. Der Horizont steht still; Arme, Laternen, Orangen, Gischt zeigen die Neigung.
import { W, W0, G } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star } from "/js/ui/render/layers.js";

const FT = 330, VY = G - (G - FT) / 0.18, RT = 262, HZ = 168, JUBEL = 3.4;  // RT: Oberkante der Reling, HZ: Horizont
let M = W / 2;
const X = dx => M + dx * W / W0;
const at = (x, y) => M + (x - M) * (y - VY) / (G - VY);
const L2 = "#3b1a2a";                                                      // Kontur der Kulisse (warmes Dunkel)
const TEAM = ["#ff6b1a", "#22d3ee"];

// ---------- Regel (rein aus Spielzeit) ----------
export const RUHE = 2.5, KIPP = 3.5, RAMPE = 0.8, ARM = 1.2, ZUEND = 1.5, FLUG = 1.5;
/** Neigung: a -1..1 (> 0 nach rechts), side: Seite der nächsten oder laufenden Neigung, warn 0..1: Arm hebt sich */
export function neigung(o, t) {
  if (!o) return { a: 0, side: 1, warn: 0, n: 0, p: 0 };
  const c = o.ruhe + o.kipp, n = Math.floor(t / c), p = t - n * c, side = (n % 2 ? -1 : 1) * o.dir, q = p - o.ruhe;
  const a = q <= 0 ? 0 : side * smooth(Math.min(q, o.kipp - q) / RAMPE);
  return { a, side, n, p, q, warn: q < 0 && q > -ARM ? smooth((q + ARM) / 0.45) : 0 };
}
/** Salve: z < 0 Lunte brennt (−ZUEND..0), 0..FLUG fliegt, danach Aufprall; ziel: Abstand zur Mitte */
export function salve(o, t) {
  if (!o) return null;
  const n = Math.floor((t + ZUEND - o.ph) / o.per); if (n < 0) return null;
  return { z: t - o.ph - n * o.per, ziel: o.ziele[n % o.ziele.length], n };
}
const MUEND = [545, 168];                                                  // Mündung: Abstand zur Mitte, Höhe
export function kokosAt(ziel, z) {
  const T = FLUG, g = 1300, y1 = G - 26, vy = (y1 - MUEND[1] - g * T * T / 2) / T;
  return { dx: MUEND[0] + (ziel - MUEND[0]) * z / T, y: MUEND[1] + vy * z + g * z * z / 2 };
}
/** Rollfass: rollt während der Neigung von einer Seite zur anderen, beginnt in der Mitte */
export function fassAt(o, d, t) {
  const n = neigung(d, t), ziel = n.side * o.amp, von = n.n ? -ziel : 0;
  return von + (ziel - von) * smooth(n.q / d.kipp);
}
const deck = s => s.st && s.st.obs && s.st.obs.find(o => o.t === "deck"), kanone = s => s.st && s.st.obs && s.st.obs.find(o => o.t === "salve");

// ---------- Kulisse ----------
function himmel(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, -290, HZ, [[0, "#0f8fd0"], [0.4, "#34bfdc"], [0.75, "#a5e9dc"], [1, "#fff0c0"]]); b.fillRect(R.x0, R.y0, w, HZ - R.y0);
  // Sonnenfächer hinter dem Kraken
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, HZ - R.y0); b.clip(); b.globalAlpha = 0.2; b.fillStyle = "#fff6cc";
  for (let i = 0; i < 18; i++) { const a = Math.PI + (i + 0.5) / 18 * Math.PI, d = 0.045; b.beginPath(); b.moveTo(M, 150); b.lineTo(M + Math.cos(a - d) * 1400, 150 + Math.sin(a - d) * 1400); b.lineTo(M + Math.cos(a + d) * 1400, 150 + Math.sin(a + d) * 1400); b.fill(); }
  b.restore(); glow(b, M, 90, 620, "255,246,196", 0.9, 0.75);
  // Wolkenbank am Horizont, darüber Haufenwolken
  const ballen = (x, y, k, c1, c2) => { const p = c => { for (const [dx, dy, r] of [[-120, 8, 40], [-66, -24, 54], [6, -52, 70], [82, -20, 52], [134, 10, 36]]) { c.moveTo(x + dx * k + r * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } c.rect(x - 124 * k, y, 262 * k, 48 * k); }; b.fillStyle = c1; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.fillStyle = c2; b.beginPath(); b.ellipse(x + 20 * k, y + 50 * k, 190 * k, 52 * k, 0, 0, TAU); b.fill(); }); };
  for (const [dx, y, k] of [[-900, 126, 0.9], [-470, 138, 0.62], [-255, 118, 0.95], [285, 122, 0.9], [540, 136, 0.7], [890, 124, 1]]) ballen(X(dx), y, k, "#fffaf0", "#ffe3b8");
  b.fillStyle = "#bdeee2"; b.fillRect(R.x0, HZ - 6, w, 8);
}
function meer(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, HZ, FT, [[0, "#2fc6c4"], [0.35, "#17a9b5"], [1, "#0b7d97"]]); b.fillRect(R.x0, HZ, w, FT - HZ);
  b.fillStyle = "rgba(255,250,214,.9)"; b.fillRect(R.x0, HZ - 1, w, 3);
  glow(b, M, HZ + 26, 520, "255,250,205", 0.75, 0.2);
  // ruhige Wellenbänder, nach vorn größer
  const r = rng(21);
  for (let i = 0; i < 90; i++) { const u = r(), y = HZ + 6 + u * u * 96, x = r(R.x0, R.x1), l = 16 + u * 62; b.strokeStyle = i % 3 ? "rgba(214,255,244,.55)" : "rgba(4,92,120,.4)"; b.lineWidth = 1.6 + u * 3; b.lineCap = "round"; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 3 - u * 5, x + l, y); b.stroke(); }
}
function insel(b, x, k, d) { // Palmeninsel
  const y = HZ + 14, P = (a, e) => [x + a * k * d, y + e * k];
  b.fillStyle = "rgba(236,255,240,.85)"; b.beginPath(); b.ellipse(x, y + 5, 138 * k, 9, 0, 0, TAU); b.fill();
  shape(b, c => { c.moveTo(...P(-122, 4)); c.quadraticCurveTo(...P(-60, -26), ...P(0, -24)); c.quadraticCurveTo(...P(70, -24), ...P(126, 4)); c.closePath(); }, "#ffdd92", L2, 3.5);
  shape(b, c => { c.moveTo(...P(-52, -18)); c.quadraticCurveTo(...P(-34, -88), ...P(12, -82)); c.quadraticCurveTo(...P(56, -78), ...P(84, -15)); c.quadraticCurveTo(...P(20, -28), ...P(-52, -18)); }, "#3cb371", L2, 3.5);
  inside(b, c => { c.moveTo(...P(-52, -18)); c.quadraticCurveTo(...P(-34, -88), ...P(12, -82)); c.quadraticCurveTo(...P(56, -78), ...P(84, -15)); }, () => { b.fillStyle = "#1f8a63"; b.beginPath(); b.ellipse(...P(74, -30), 60 * k, 62 * k, 0, 0, TAU); b.fill(); });
  for (const [a, h, n] of [[-62, 92, -16], [-28, 124, 10]]) { b.lineCap = "round"; const p = () => { b.beginPath(); b.moveTo(...P(a, -16)); b.quadraticCurveTo(...P(a + n * 0.2, -h * 0.6), ...P(a + n, -h)); }; p(); b.lineWidth = 13 * k; b.strokeStyle = L2; b.stroke(); p(); b.lineWidth = 7 * k; b.strokeStyle = "#b8743c"; b.stroke();
    for (const [w, l] of [[-2.9, 46], [-2.3, 42], [-0.8, 44], [-0.2, 48], [0.35, 38], [2.8, 38]]) { const [px, py] = P(a + n, -h); b.save(); b.translate(px, py); b.rotate(w); shape(b, c => { c.moveTo(0, 0); c.quadraticCurveTo(l * k * 0.5, -13 * k, l * k, 5 * k); c.quadraticCurveTo(l * k * 0.5, 7 * k, 0, 0); }, "#2f9f63", L2, 2.8); b.restore(); } }
}
function torbogen(b, x, k) { // Felsentor im Meer
  const y = HZ + 18, p = c => { c.moveTo(x - 112 * k, y); c.lineTo(x - 96 * k, y - 70 * k); c.quadraticCurveTo(x - 76 * k, y - 128 * k, x - 10 * k, y - 122 * k); c.quadraticCurveTo(x + 66 * k, y - 122 * k, x + 82 * k, y - 62 * k); c.lineTo(x + 106 * k, y); c.lineTo(x + 46 * k, y); c.quadraticCurveTo(x + 44 * k, y - 66 * k, x - 4 * k, y - 68 * k); c.quadraticCurveTo(x - 46 * k, y - 64 * k, x - 48 * k, y); c.closePath(); };
  b.fillStyle = "rgba(236,255,240,.85)"; b.beginPath(); b.ellipse(x - 80 * k, y + 1, 48 * k, 7, 0, 0, TAU); b.ellipse(x + 76 * k, y + 1, 46 * k, 7, 0, 0, TAU); b.fill();
  shape(b, p, "#e0a070", L2, 3.5); inside(b, p, () => { b.fillStyle = "#b86a55"; b.fillRect(x + 26 * k, y - 140 * k, 100 * k, 150 * k); b.fillStyle = "rgba(255,240,200,.45)"; b.fillRect(x - 120 * k, y - 108 * k, 150 * k, 9 * k); b.fillStyle = "rgba(110,40,50,.28)"; for (const h of [34, 74]) b.fillRect(x - 120 * k, y - h * k, 240 * k, 6 * k); b.fillStyle = "#46b878"; b.beginPath(); b.ellipse(x - 10 * k, y - 124 * k, 88 * k, 17 * k, 0, 0, TAU); b.fill(); });
  shape(b, p, null, L2, 3.5);
}
/** Emblem: Fußball mit Augenklappe vor gekreuzten Fernrohren */
function emblem(b, x, y, k) {
  b.save(); b.translate(x, y); b.scale(k, k);
  for (const d of [-1, 1]) { b.save(); b.rotate(d * 0.72); shape(b, box(-9, -96, 18, 192, 6), "#ffc940", L2, 6); shape(b, box(-13, -98, 26, 30, 5), "#ffe08a", L2, 6); b.fillStyle = L2; b.fillRect(-9, 62, 18, 6); b.restore(); }
  shape(b, ell(0, 0, 58), "#fffaf0", L2, 7);
  inside(b, ell(0, 0, 55), () => { b.fillStyle = L2; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + Math.PI / 2; b.beginPath(); star(Math.cos(a) * 58, Math.sin(a) * 58, 20, 20, 5)(b); b.fill(); } });
  b.strokeStyle = L2; b.lineWidth = 7; b.beginPath(); b.moveTo(-54, -24); b.quadraticCurveTo(0, -36, 52, -8); b.stroke();
  b.fillStyle = L2; b.beginPath(); b.ellipse(-20, -8, 17, 19, 0, 0, TAU); b.ellipse(21, -4, 7, 10, 0, 0, TAU); b.fill();
  b.lineWidth = 6; b.beginPath(); b.arc(2, 14, 19, 0.3, 2.6); b.stroke(); b.restore();
}
function segel(b, d) {
  const mx = X(d * 640), h = 232, p = c => { c.moveTo(mx - h + 14, -330); c.quadraticCurveTo(mx - h - 34, -130, mx - h + 6, 22); c.quadraticCurveTo(mx, -48, mx + h - 6, 22); c.quadraticCurveTo(mx + h + 34, -130, mx + h - 14, -330); c.closePath(); };
  // Mast
  shape(b, box(mx - 20, -340, 40, FT + 340, 3), linX(b, mx - 20, mx + 20, [[0, "#e6a656"], [0.4, "#c57f3c"], [1, "#7c4428"]]), L2, 5);
  b.fillStyle = L2; for (const y of [96, 112, 204, 220]) b.fillRect(mx - 21, y, 42, 5); b.fillStyle = "#ffe2a6"; for (const y of [101, 209]) b.fillRect(mx - 18, y, 36, 11);
  // Segel, gebläht: Licht zur Bildmitte, Schatten außen
  shape(b, p, "#fff3d3", L2, 6);
  inside(b, p, () => {
    b.fillStyle = "#e23d3a"; for (const u of [-1, 1]) for (const [a, e] of [[0.98, 0.74], [0.5, 0.3]]) { if (a < 0.6) continue; b.beginPath(); b.moveTo(mx + u * h * a, -340); b.quadraticCurveTo(mx + u * h * (a + 0.2), -130, mx + u * h * a + u * 10, 40); b.lineTo(mx + u * h * e, 40); b.quadraticCurveTo(mx + u * h * (e + 0.13), -130, mx + u * h * e, -340); b.fill(); }
    b.fillStyle = "rgba(150,70,40,.2)"; b.beginPath(); b.moveTo(mx + d * h * 0.36, -340); b.quadraticCurveTo(mx + d * h * 0.7, -130, mx + d * h * 0.3, 40); b.lineTo(mx + d * h * 1.3, 40); b.lineTo(mx + d * h * 1.3, -340); b.fill();
    b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.moveTo(mx - d * h * 0.62, -340); b.quadraticCurveTo(mx - d * h * 0.82, -130, mx - d * h * 0.62, 10); b.lineTo(mx - d * h * 0.52, 6); b.quadraticCurveTo(mx - d * h * 0.66, -130, mx - d * h * 0.52, -340); b.fill();
    b.strokeStyle = "rgba(160,90,60,.35)"; b.lineWidth = 3; for (const u of [-0.34, 0, 0.34]) { b.beginPath(); b.moveTo(mx + u * h, -340); b.quadraticCurveTo(mx + u * h * 1.25, -130, mx + u * h, 20); b.stroke(); }
    b.fillStyle = "rgba(150,70,40,.22)"; b.beginPath(); b.moveTo(mx - h, 40); b.lineTo(mx - h, 0); b.quadraticCurveTo(mx, -78, mx + h, 0); b.lineTo(mx + h, 40); b.fill();
    // Flicken
    b.save(); b.translate(mx - d * 92, -4 - 34); b.rotate(-0.12); shape(b, box(-19, -16, 38, 32, 3), "#30b7b4", L2, 3.5); b.setLineDash([5, 5]); shape(b, box(-14, -11, 28, 22, 2), null, "#fff3d3", 2.5); b.restore();
  });
  shape(b, p, null, L2, 6); emblem(b, mx, -128, 0.92);
  // untere Rah mit Tauwerk
  shape(b, box(mx - h - 34, 30, h * 2 + 68, 20, 9), lin(b, 30, 50, [[0, "#f2b765"], [0.5, "#cc863f"], [1, "#8d5130"]]), L2, 5);
  for (const u of [-1, 1]) { shape(b, box(mx + u * (h + 28) - 10, 25, 20, 30, 5), "#ffc940", L2, 4); b.strokeStyle = L2; b.lineWidth = 3.5; b.beginPath(); b.moveTo(mx + u * (h - 6), 22); b.lineTo(mx + u * (h - 2), 34); b.stroke(); }
  shape(b, box(mx - 27, 24, 54, 32, 6), "#7c4428", L2, 4);
}
/** Wanten: Strickleiter außen, gibt Tiefe und Rahmen */
function wanten(b, d) {
  const mx = X(d * 640), fx = q => X(d * (760 + q * 132)), ty = 52;
  b.lineCap = "round";
  for (const [col, lw] of [[L2, 8], ["#e8c084", 3.6]]) { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); for (let i = 0; i < 4; i++) { b.moveTo(mx + d * 18, ty); b.lineTo(fx(i / 3), RT + 6); } for (let k = 1; k < 7; k++) { const u = 0.22 + k * 0.115, y = ty + (RT - ty) * u; b.moveTo(mx + d * 18 + (fx(0) - mx - d * 18) * u, y); b.quadraticCurveTo(mx + d * 18 + (fx(0.5) - mx - d * 18) * u, y + 6, mx + d * 18 + (fx(1) - mx - d * 18) * u, y); } b.stroke(); }
}
function reling(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = "#8c2f34"; b.fillRect(R.x0, RT, w, FT - RT + 6);
  b.fillStyle = lin(b, RT + 14, FT, [[0, "#d43c3b"], [1, "#a82c35"]]); b.fillRect(R.x0, RT + 16, w, 34);
  b.fillStyle = "#7a4227"; b.fillRect(R.x0, RT + 50, w, FT - RT - 44); b.fillStyle = "#ffc940"; b.fillRect(R.x0, RT + 47, w, 5);
  b.fillStyle = L2; b.fillRect(R.x0, RT + 52, w, 3);
  // Pfosten und Goldsterne im Feld
  for (let i = -9; i <= 9; i++) { const x = X(i * 110); shape(b, star(x + 55, RT + 32, 5, 11), "#ffc940", null); shape(b, box(x - 9, RT + 8, 18, FT - RT - 2, 3), linX(b, x - 9, x + 9, [[0, "#f0b05c"], [1, "#a8632f"]]), L2, 4); }
  // Handlauf
  shape(b, box(R.x0 - 10, RT - 8, w + 20, 21, 6), lin(b, RT - 8, RT + 13, [[0, "#ffd48a"], [0.35, "#e9a451"], [1, "#a8632f"]]), L2, 5);
  b.fillStyle = lin(b, FT, FT + 40, [[0, "rgba(70,24,20,.55)"], [1, "rgba(70,24,20,0)"]]); b.fillRect(R.x0, FT + 4, w, 40);
  b.strokeStyle = L2; b.lineWidth = 4; b.beginPath(); b.moveTo(R.x0, FT + 5); b.lineTo(R.x1, FT + 5); b.stroke();
}
function planken(b, R, { fieldLines, front }) {
  const w = R.x1 - R.x0;
  b.fillStyle = "#d1904e"; b.fillRect(R.x0, FT, w, R.y1 - FT);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  // Planken längs, nach vorn breiter; versetzte Stöße mit Holznägeln
  const r = rng(31); let y = FT, h = 13;
  for (let i = 0; y < R.y1 + 20; i++) {
    let x = -520 + (i * 233) % 420;
    while (x < W + 620) {
      const l = 420 + r(-60, 60), q = r(), x1 = x + l;
      b.beginPath(); b.moveTo(at(x, y), y); b.lineTo(at(x1, y), y); b.lineTo(at(x1, y + h), y + h); b.lineTo(at(x, y + h), y + h); b.closePath();
      b.fillStyle = q < 0.3 ? "#dba05c" : q < 0.6 ? "#c98746" : q < 0.72 ? "#bf7c3f" : "#d1904e"; b.fill();
      b.strokeStyle = "rgba(120,62,28,.28)"; b.lineWidth = 1.6; for (let k = 0; k < 2; k++) { const gx = x + r(40, l - 160), gy = y + h * r(0.3, 0.75); b.beginPath(); b.moveTo(at(gx, gy), gy); b.quadraticCurveTo(at(gx + 50, gy), gy - h * 0.12, at(gx + r(80, 130), gy), gy); b.stroke(); }
      b.strokeStyle = "rgba(84,38,24,.7)"; b.lineWidth = 2.4; b.beginPath(); b.moveTo(at(x, y), y); b.lineTo(at(x, y + h), y + h); b.stroke();
      b.fillStyle = "rgba(84,38,24,.65)"; for (const u of [9, l - 9]) for (const v of [0.28, 0.72]) { b.beginPath(); b.ellipse(at(x + u, y + h * v), y + h * v, 1.4 + h * 0.035, 1 + h * 0.028, 0, 0, TAU); b.fill(); }
      x = x1;
    }
    b.fillStyle = "rgba(84,38,24,.7)"; b.fillRect(R.x0, y - 1, w, 1.4 + h * 0.035); b.fillStyle = "rgba(255,226,160,.35)"; b.fillRect(R.x0, y + h * 0.05 + 1, w, 1.4);
    y += h; h *= 1.17;
  }
  // Schatten der Segel und Wanten, dazwischen ein breiter Sonnenteppich
  for (const d of [-1, 1]) { b.fillStyle = "rgba(96,34,44,.2)"; b.beginPath(); b.moveTo(X(d * 480), FT); b.quadraticCurveTo(X(d * 560), 440, X(d * 520), 560); b.quadraticCurveTo(X(d * 760), 520, X(d * 1080), 580); b.lineTo(X(d * 1080), FT); b.fill(); }
  b.restore();
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); b.globalCompositeOperation = "lighter"; glow(b, M, 480, 640, "255,214,120", 0.26, 0.32); b.restore();
  fieldLines(b, "rgba(255,250,228,.9)", R);
  front(b, R, "", "#4a1f22", "", true);
}
const barrel = (b, x, y, k, tilt = 0) => { b.save(); b.translate(x, y); b.rotate(tilt); b.scale(k, k); const p = c => { c.moveTo(-26, -84); c.quadraticCurveTo(-42, -42, -26, 0); c.lineTo(26, 0); c.quadraticCurveTo(42, -42, 26, -84); c.closePath(); };
  shape(b, p, linX(b, -36, 36, [[0, "#f0ae5c"], [0.5, "#c97f3f"], [1, "#83472a"]]), L2, 5); inside(b, p, () => { b.strokeStyle = "rgba(80,34,24,.5)"; b.lineWidth = 3; for (const u of [-14, 0, 14]) { b.beginPath(); b.moveTo(u, -86); b.quadraticCurveTo(u * 1.5, -42, u, 2); b.stroke(); } for (const h of [-74, -24]) { b.fillStyle = L2; b.fillRect(-44, h - 3, 88, 16); b.fillStyle = "#4fb6b8"; b.fillRect(-44, h, 88, 10); } }); shape(b, p, null, L2, 5); shape(b, ell(0, -84, 26, 7), "#8d5130", L2, 4); b.restore(); };
/** Tauwerk, Fässer, Orangenkiste: steht fest am Schanzkleid */
function ladung(b) {
  for (const d of [-1, 1]) { barrel(b, X(d * 800), FT + 22, 0.98); barrel(b, X(d * 868), FT + 30, 1.1); shape(b, ell(X(d * 734), FT + 16, 32, 11), "#d9a860", L2, 4); shape(b, ell(X(d * 734), FT + 7, 27, 9), "#efc781", L2, 4); shape(b, ell(X(d * 734), FT + 5, 10, 4), "#7a4227", L2, 3); }
}

// ---------- Der Krake ----------
const TIEF = 46;   // so tief sitzt er im Wasser: auf dem Handy bleibt das Gesicht unter der Anzeige frei
const K1 = "#ff5f57", K2 = "#d23350", K3 = "#ffb3a0", KL = "#5a1230";
function krakenKoerper(b) {
  const p = c => { c.moveTo(-150, 330); c.quadraticCurveTo(-104, 220, -138, 150); c.bezierCurveTo(-196, 20, -112, -72, 0, -72); c.bezierCurveTo(112, -72, 196, 20, 138, 150); c.quadraticCurveTo(104, 220, 150, 330); c.closePath(); };
  shape(b, p, lin(b, -72, 300, [[0, "#ff7a66"], [0.45, K1], [1, K2]]), KL, 7);
  inside(b, p, () => {
    b.fillStyle = "rgba(150,16,66,.3)"; b.beginPath(); b.moveTo(70, -90); b.bezierCurveTo(130, 20, 118, 120, 74, 190); b.quadraticCurveTo(60, 260, 90, 340); b.lineTo(230, 340); b.lineTo(230, -90); b.fill();
    b.fillStyle = "rgba(255,226,190,.5)"; b.beginPath(); b.ellipse(-104, 28, 15, 44, 0.32, 0, TAU); b.fill(); b.beginPath(); b.ellipse(-122, 92, 8, 14, 0.1, 0, TAU); b.fill();
    b.fillStyle = "rgba(255,190,140,.5)"; for (const [x, y, r] of [[96, 10, 13], [118, 44, 8], [84, 40, 6], [-64, 8, 7], [-40, 26, 5], [58, 14, 5]]) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(255,240,180,.55)"; for (const u of [-1, 1]) { b.beginPath(); b.ellipse(u * 112, 168, 24, 13, 0, 0, TAU); b.fill(); }
  });
  shape(b, p, null, KL, 7);
}
function hut(b) { // Kapitänshut, viel zu klein
  shape(b, c => { c.moveTo(-104, -40); c.quadraticCurveTo(-78, -150, 0, -146); c.quadraticCurveTo(78, -150, 104, -40); c.closePath(); }, "#1d3d66", KL, 6);
  shape(b, c => { c.moveTo(-132, -52); c.quadraticCurveTo(-108, -84, -86, -76); c.quadraticCurveTo(0, -112, 86, -76); c.quadraticCurveTo(108, -84, 132, -52); c.quadraticCurveTo(76, -26, 0, -28); c.quadraticCurveTo(-76, -26, -132, -52); }, "#25558a", KL, 6);
  b.strokeStyle = "#ffc940"; b.lineWidth = 6; b.lineCap = "round"; b.beginPath(); b.moveTo(-118, -55); b.quadraticCurveTo(-68, -36, 0, -38); b.quadraticCurveTo(68, -36, 118, -55); b.stroke();
  shape(b, star(0, -68, 9, 21), "#ffc940", KL, 4);
  shape(b, c => { c.moveTo(74, -84); c.quadraticCurveTo(100, -150, 156, -146); c.quadraticCurveTo(150, -100, 92, -76); c.closePath(); }, "#ff8a4a", KL, 5); b.strokeStyle = "#ffe2b0"; b.lineWidth = 3; b.beginPath(); b.moveTo(88, -84); b.quadraticCurveTo(112, -122, 142, -136); b.stroke();
}
/** Arm als Band entlang einer Kurve. u: -1 hoch erhoben, 0 ruht auf der Reling, 1 drückt */
function armBahn(d, u, t, wink) {
  const mix = (a, r, p) => (u < 0 ? r + (a - r) * -u : r + (p - r) * u), sw = Math.sin(t * 1.7 + d) * (u < 0 ? 5 + 9 * wink : 3);
  const S = [mix(112, 122, 178), 300], A = [mix(214, 190, 236), mix(250, 96, 18)], B = [mix(262, 330, 352), mix(150, 74, -34)], E = [mix(296, 372, 404) + sw * (u < 0 ? 1 : 0.2), mix(24, 236, 240)];
  const pts = []; for (let i = 0; i <= 18; i++) { const k = i / 18, m = 1 - k; pts.push([m * m * m * S[0] + 3 * m * m * k * A[0] + 3 * m * k * k * B[0] + k * k * k * E[0], m * m * m * S[1] + 3 * m * m * k * A[1] + 3 * m * k * k * B[1] + k * k * k * E[1]]); }
  let [x, y] = E, a = Math.atan2(E[1] - B[1], E[0] - B[0]); const kr = mix(0.62, -0.3, -0.34), n = 15;
  for (let i = 1; i <= n; i++) { a += kr * (0.18 + i / n * 0.95) * (1 + sw * 0.012); const l = 13 - i * 0.42; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); }
  return pts;
}
function arm(c, d, u, t, wink) {
  const pts = armBahn(d, u, t, wink), n = pts.length, li = [], re = [], mi = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i], p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
    const w = 5 + 29 * (1 - i / (n - 1)) ** 0.8; li.push([X(d * (x + nx * w)), y + ny * w]); re.push([X(d * (x - nx * w)), y - ny * w]); mi.push([X(d * x), y, nx * d, ny, w]);
  }
  const band = b => { b.moveTo(...li[0]); for (let i = 1; i < n; i++) b.lineTo(...li[i]); const e = mi[n - 1]; b.arc(e[0], e[1], e[4], 0, TAU); b.moveTo(...li[n - 1]); };
  c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.moveTo(...li[0]); for (let i = 1; i < n; i++) c.lineTo(...li[i]); c.lineTo(pts[n - 1][0] * 0 + mi[n - 1][0], mi[n - 1][1]); for (let i = n - 1; i >= 0; i--) c.lineTo(...re[i]); c.closePath();
  c.lineWidth = 13; c.strokeStyle = KL; c.stroke(); c.fillStyle = K1; c.fill();
  // helle Unterseite mit Saugnäpfen (innen im Bogen), Lichtkante oben
  c.fillStyle = K3; c.beginPath(); c.moveTo(...li[0]); for (let i = 1; i < n; i++) c.lineTo(...li[i]); for (let i = n - 1; i >= 0; i--) { const [x, y, nx, ny, w] = mi[i]; c.lineTo(x + nx * w * 0.36, y + ny * w * 0.36); } c.fill();
  c.fillStyle = "#c22c4c"; for (let i = 6; i < n - 2; i += 2) { const [x, y, nx, ny, w] = mi[i]; c.beginPath(); c.arc(x + nx * w * 0.62, y + ny * w * 0.62, w * 0.24, 0, TAU); c.fill(); }
  c.strokeStyle = "rgba(255,214,180,.75)"; c.lineWidth = 5; c.beginPath(); for (let i = 5; i < n - 9; i++) { const [x, y, nx, ny, w] = mi[i]; c[i === 5 ? "moveTo" : "lineTo"](x - nx * w * 0.62, y - ny * w * 0.62); } c.stroke();
}
function krake(c, s, n) {
  const t = s.calm ? 2 : s.t, froh = s.goalT < JUBEL ? Math.min(1, (JUBEL - s.goalT) * 2) * back(s.goalT / 0.35) : 0, lehn = n.a * 0.12, hub = froh ? -Math.abs(Math.sin(s.goalT * 6)) * 16 : Math.sin(t * 1.3) * 2.5;
  if (!s.nurArme) {
    c.save(); c.beginPath(); c.rect(M - 400, -400, 800, 400 + RT - 10); c.clip(); c.translate(M + n.a * 26, 330 + hub); c.rotate(lehn); c.translate(0, -330 + TIEF);
    blit(c, layer("schiff1-krake", -210, -90, 210, 336, krakenKoerper)); gesicht(c, s, n, froh);
    c.save(); c.translate(0, froh ? -18 - 26 * Math.abs(Math.sin(s.goalT * 6)) : 0); c.rotate(-0.07 - lehn * 0.8); blit(c, layer("schiff1-hut", -150, -160, 170, -10, hut)); c.restore(); c.restore();
  }
}
function gesicht(c, s, n, froh) {
  const t = s.calm ? 2 : s.t, b = s.view && s.view.b, bx = b ? clamp((b.x - M) / 500, -1, 1) : 0, by = b ? clamp((b.y - 110) / 420, -0.7, 1) : 0.4;
  const zu = s.calm ? 0 : clamp(1 - Math.abs((t % 4.3) - 0.1) / 0.09, 0, 1), muh = Math.max(n.warn * 0.4, Math.abs(n.a));
  for (const u of [-1, 1]) {
    const x = u * 56, y = 92, ry = 40 * (froh ? 1 : 1 - zu * 0.92);
    if (froh) { c.strokeStyle = KL; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.arc(x, y + 14, 28, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); continue; }
    shape(c, ell(x, y, 37, ry), "#fffdf4", KL, 6);
    if (zu < 0.5) { c.fillStyle = "#3a1230"; c.beginPath(); c.arc(x + bx * 14, y + by * 14, 20, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + bx * 14 - 7, y + by * 14 - 8, 7, 0, TAU); c.arc(x + bx * 14 + 7, y + by * 14 + 7, 3, 0, TAU); c.fill(); }
    // Lider senken sich beim Drücken: Anstrengung, kein Zorn (waagerecht, unteres Lid schiebt hoch)
    if (muh > 0.05) {
      inside(c, ell(x, y, 34, 37), () => { c.fillStyle = K1; c.fillRect(x - 44, y - 50, 88, 10 + 5 * muh); c.beginPath(); c.ellipse(x, y + 72 - 17 * muh, 54, 34, 0, 0, TAU); c.fill(); });
c.strokeStyle = KL; c.lineWidth = 6; c.beginPath(); c.arc(x, y + 72 - 17 * muh, 34, -2.45, -0.69); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(x - 26, y - 54 + (u > 0 ? -6 : 0) * muh); c.quadraticCurveTo(x, y - 66, x + 26, y - 54 + (u > 0 ? 0 : -6) * muh); c.stroke();
    }
  }
  c.strokeStyle = KL; c.lineWidth = 7; c.lineCap = "round";
  if (froh) { shape(c, b2 => { b2.moveTo(-40, 146); b2.quadraticCurveTo(0, 156, 40, 146); b2.quadraticCurveTo(34, 198, 0, 198); b2.quadraticCurveTo(-34, 198, -40, 146); }, "#7a1238", KL, 6); c.fillStyle = "#ff8f8f"; c.beginPath(); c.ellipse(0, 186, 20, 10, 0, 0, TAU); c.fill(); }
  else if (muh > 0.5) { // Zunge im Mundwinkel auf der drückenden Seite, dicke Backen
    const z = n.side; c.fillStyle = "rgba(255,214,150,.75)"; for (const u of [-1, 1]) { c.beginPath(); c.ellipse(u * 100, 146, 27, 21, 0, 0, TAU); c.fill(); }
    shape(c, ell(z * 31, 162, 12, 17, -z * 0.5), "#ffb3c4", KL, 6); c.lineWidth = 8; c.beginPath(); c.moveTo(-z * 30, 146); c.quadraticCurveTo(0, 162, z * 40, 146); c.stroke();
  }
  else { c.beginPath(); c.arc(0, 138, 27, 0.35, 2.79); c.stroke(); }
}
/** Armstellung aus der Regel: die drückende Seite kommt aus der Höhe herunter, die andere hebt ab */
function armStand(n, d, s) {
  if (s.goalT < JUBEL) return { u: -Math.min(1, Math.min(s.goalT * 5, (JUBEL - s.goalT) * 2)), w: 1 };
  const k = d === n.side, a = Math.abs(n.a), aus = n.q > 1.5; // aus: Neigung klingt schon ab
  if (k) return { u: n.warn ? -n.warn : n.q >= 0 ? (aus ? a : -1 + 2 * smooth(n.q / 0.28)) : 0, w: 0.5 };
  return { u: -a * 0.8, w: 0.4 };
}
function arme(c, s, n) {
  const t = s.calm ? 2 : s.t, dx = W / W0;
  c.save(); c.beginPath(); c.rect(M - 800, -400, 1600, 400 + RT - 10); c.rect(M - 800, RT - 11, 800 - 270 * dx, 110); c.rect(M + 270 * dx, RT - 11, 800, 110); c.clip();
  for (const d of [-1, 1]) { const { u, w } = armStand(n, d, s); arm(c, d, u, s.goalT < JUBEL ? s.t * 5 : t, w); }
  c.restore();
  // Klatscher auf den Handlauf
  if (n.q > 0.2 && n.q < 0.75 && !s.calm) { const k = (n.q - 0.2) / 0.55; c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.lineWidth = 7 * (1 - k) + 2; c.beginPath(); for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.08 + i * 0.168), r = 62 + k * 34, x = X(n.side * 392), y = RT - 6; c.moveTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 24) * 1.2, y + Math.sin(a) * (r + 24)); } c.stroke(); }
}

// ---------- Was sich mit neigt ----------
function laternen(c, s, n) {
  const t = s.calm ? 2 : s.t, l = layer("schiff1-laterne", -34, -6, 34, 122, b => {
    b.lineWidth = 8; b.strokeStyle = L2; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, 44); b.stroke(); b.lineWidth = 3.4; b.strokeStyle = "#e8c084"; b.stroke();
    shape(b, ell(0, 46, 9), null, L2, 5); shape(b, poly([[-25, 66], [-12, 50], [12, 50], [25, 66]]), "#d43c3b", L2, 4.5);
    shape(b, box(-20, 66, 40, 38, 5), "#ffe98a", L2, 4.5); b.fillStyle = "#fffbe0"; b.beginPath(); b.ellipse(0, 86, 8, 13, 0, 0, TAU); b.fill(); b.fillStyle = L2; b.fillRect(-9, 66, 3, 38); b.fillRect(6, 66, 3, 38);
    shape(b, box(-25, 102, 50, 12, 4), "#d43c3b", L2, 4.5);
  });
  for (const d of [-1, 1]) for (const dx of [386, 896]) { const a = -n.a * 0.5 + Math.sin(t * 1.5 + dx) * 0.03 - n.a * Math.sin(Math.max(0, n.q) * 5) * Math.exp(-Math.max(0, n.q) * 1.4) * 0.3; c.save(); c.translate(X(d * dx), 48); c.rotate(a); glow(c, 0, 86, 58, "255,232,140", 0.5); blit(c, l); c.restore(); }
}
function wimpel(c, s, n) { // Wimpelleine zwischen den Masten
  const t = s.calm ? 2 : s.t, xa = X(-640 + 210), xb = X(640 - 210), Y = u => -178 + 4 * u * (1 - u) * 56, cols = ["#e23d3a", "#ffc940", "#1fb0b4", "#fff3d3"];
  c.strokeStyle = L2; c.lineWidth = 5; c.beginPath(); c.moveTo(xa, Y(0)); c.quadraticCurveTo(M, -178 + 112, xb, Y(0)); c.stroke();
  for (let i = 0; i < 13; i++) { const u = (i + 0.7) / 13.4, x = xa + (xb - xa) * u, a = -n.a * 0.34 + Math.sin(t * 2.2 + i * 0.8) * 0.1; c.save(); c.translate(x, Y(u)); c.rotate(a); shape(c, poly([[-19, 0], [19, 0], [0, 44]]), cols[i % 4], L2, 4); c.restore(); }
}
/** Orangen rollen an der Fußleiste zur tiefen Seite; Weg = Fläche unter der Neigung, in beiden Richtungen gleich */
function orangen(c, s, n) {
  const d = deck(s); let v = 0;
  if (d) { const z = n.side, e = smooth(n.q / d.kipp); v = n.n ? z * (-1 + 2 * e) : z * e; }
  const l = layer("schiff1-orange", -17, -17, 17, 17, b => { shape(b, ell(0, 0, 13.5), "#ff9a1f", L2, 3.5); b.fillStyle = "#3cb371"; b.beginPath(); b.ellipse(3, -7, 5, 2.6, -0.5, 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.65)"; b.beginPath(); b.arc(-4, -3, 2.6, 0, TAU); b.fill(); });
  for (const [dx, w, y] of [[-250, 150, 4], [-205, 158, 8], [-20, 176, 5], [40, 170, 9], [215, 156, 4], [268, 150, 8]]) { const x = dx + v * w; c.fillStyle = "rgba(70,24,20,.35)"; c.beginPath(); c.ellipse(X(x), FT + y + 13, 13, 4, 0, 0, TAU); c.fill(); c.save(); c.translate(X(x), FT + y + 2); c.rotate(x / 13.5); blit(c, l); c.restore(); }
}
/** Dünner Wasserfilm läuft zur tiefen Seite über das Deck, Gischt schlägt dort über die Reling */
function gischt(c, s, n) {
  const a = Math.abs(n.a); if (a < 0.04 || s.calm) return; const z = Math.sign(n.a), q = n.q;
  c.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    const y = FT + 40 + ((i * 0.618) % 1) ** 1.2 * 256, k = (y - VY) / (G - VY), u = (i * 0.377 + q * (0.17 + (i % 3) * 0.05)) % 1, x = M + z * (u - 0.5) * 1560 * k, l = (150 + (i % 4) * 46) * k, h = 6.5 * k * k, f = Math.min(1, Math.sin(u * Math.PI) * 2) * a;
    c.fillStyle = `rgba(150,240,232,${0.42 * f})`; c.beginPath(); c.moveTo(x - z * l, y); c.quadraticCurveTo(x - z * l * 0.4, y - h, x, y - h); c.arc(x, y, h, -Math.PI / 2, Math.PI / 2, z < 0); c.quadraticCurveTo(x - z * l * 0.4, y + h, x - z * l, y); c.fill();
c.fillStyle = `rgba(255,255,250,${0.92 * f})`; c.beginPath(); for (const [dx, dy, rr] of [[0, 0, 7], [10, -5, 5.5], [11, 5, 5], [23, -6, 3.6], [27, 4, 3], [40, -3, 2.4]]) { c.moveTo(x - z * dx * k + rr * k, y + dy * k); c.arc(x - z * dx * k, y + dy * k, rr * k, 0, TAU); } c.fill();
  }
}
function gischtHinten(c, s, n) { // Wasserkrone hinter dem Handlauf
  if (!(n.q > 0.15 && n.q < 1.35) || s.calm) return; const k = (n.q - 0.15) / 1.2, h = Math.sin(Math.min(1, k * 1.15) * Math.PI) ** 0.8;
  c.save(); c.beginPath(); c.rect(M - 1200, -200, 2400, 200 + RT - 10); c.clip(); c.translate(X(n.side * 500), RT); c.scale(n.side, 1);
  const zunge = (g, m) => { c.beginPath(); for (const [w, l, br] of [[-0.95, 92, 20], [-0.5, 132, 23], [-0.02, 158, 26], [0.46, 126, 23], [0.92, 88, 20]]) { const L = l * h * g, q = br * m, sx = Math.sin(w), cx = Math.cos(w), P = (a, e) => [w * 46 + sx * e + cx * a, 6 - cx * e + sx * a]; c.moveTo(...P(-q * 0.8, 0)); c.quadraticCurveTo(...P(-q * 0.5, L * 0.55), ...P(-q * 0.62, L * 0.86)); c.bezierCurveTo(...P(-q * 0.6, L * 1.08), ...P(q * 0.6, L * 1.08), ...P(q * 0.62, L * 0.86)); c.quadraticCurveTo(...P(q * 0.5, L * 0.55), ...P(q * 0.8, 0)); } };
  c.fillStyle = "#f2fffb"; c.strokeStyle = L2; c.lineWidth = 10; zunge(1, 1); c.stroke(); c.fill(); c.fillStyle = "#6fdcd6"; zunge(0.72, 0.5); c.fill();
  for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; shape(c, ell(u * 128 * (0.7 + k * 0.6), -70 - (60 + (i * 37) % 50) * Math.sin(k * 2.6) + k * 40, 8 - (i % 3) * 1.6), "#f2fffb", L2, 3.5); }
  c.restore();
}

// ---------- Kanonen und Papageien ----------
function kanoneBild(b) { // Rohr zeigt nach rechts, Drehpunkt 0/0
  shape(b, ell(-62, 0, 12), "#ffc940", INK, 5);
  const p = c => { c.moveTo(-54, -27); c.quadraticCurveTo(-66, 0, -54, 27); c.lineTo(64, 20); c.lineTo(64, -20); c.closePath(); };
  shape(b, p, lin(b, -28, 28, [[0, "#2f7f8f"], [0.3, "#1d5a70"], [1, "#0e2f48"]]), INK, 5);
  for (const [x, h] of [[-34, 27], [14, 24]]) shape(b, box(x, -h, 13, h * 2, 4), "#ffc940", INK, 4);
  shape(b, box(60, -28, 22, 56, 8), lin(b, -28, 28, [[0, "#ffe08a"], [0.5, "#ffc940"], [1, "#d98a2b"]]), INK, 5);
  shape(b, ell(82, 0, 7, 19), "#1a1030", INK, 4); b.fillStyle = "rgba(190,250,250,.6)"; b.beginPath(); b.roundRect?.(-20, -19, 32, 6, 3); b.fill();
}
function lafette(b) {
  shape(b, poly([[-66, -6], [-30, -40], [26, -40], [40, -24], [62, -20], [62, 12], [-66, 12]]), lin(b, -40, 12, [[0, "#e8a24f"], [1, "#9a5a30"]]), INK, 5);
  for (const x of [-38, 38]) { shape(b, ell(x, 16, 19), "#d43c3b", INK, 5); shape(b, ell(x, 16, 7), "#ffc940", INK, 3.5); }
}
function kanonen(c, s) {
  const o = kanone(s), v = salve(o, s.el), z = v ? v.z : 9, t = s.t, tor = s.goalT < JUBEL ? s.goalT : 9;
  for (const d of [-1, 1]) {
    const x = X(d * 624), y = FT + 2, lunte = z < 0 ? 1 + z / ZUEND : 0, rueck = z >= 0 && z < 0.7 ? Math.exp(-z * 6) : tor < 0.7 ? Math.exp(-tor * 6) : 0;
    c.fillStyle = "rgba(70,24,20,.35)"; c.beginPath(); c.ellipse(x, FT + 38, 84, 10, 0, 0, TAU); c.fill();
    c.save(); c.translate(x + d * rueck * 26, y); c.scale(-d, 1);
    // Rohr bläht sich vor dem Schuss, federt danach
    const bl = lunte > 0.55 ? (lunte - 0.55) / 0.45 : 0; c.save(); c.translate(0, -46); c.rotate(-0.86 - rueck * 0.16); c.scale(1 - bl * 0.1 + rueck * 0.14, 1 + bl * 0.2 - rueck * 0.12); blit(c, layer("schiff1-rohr", -82, -36, 96, 36, kanoneBild)); c.restore();
    blit(c, layer("schiff1-lafette", -76, -48, 72, 42, lafette));
    if (lunte) { // Lunte glimmt und wird kürzer
      const fx = -70 - 34 * (1 - lunte), fy = -10 - 24 * Math.sin((1 - lunte) * 2.4); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-68, 10, fx, fy); c.stroke(); c.strokeStyle = "#ffe9b0"; c.lineWidth = 3; c.stroke();
      glow(c, fx, fy, 34, "255,210,90", 0.9); shape(c, star(fx, fy, 6, 14 + Math.sin(t * 9) * 2, 6, t * 3), "#fffbd0", "#ff8a1f", 3);
    }
    c.restore();
    // Rauchring
    const q = z >= 0 ? z : tor; if (q < 0.9) { const k = q / 0.9, mx = X(d * MUEND[0]), my = MUEND[1] + 14; for (let i = 0; i < 7; i++) { const a = -1.9 + i * 0.38, w = 20 + k * 78; c.fillStyle = `rgba(255,252,240,${0.95 * (1 - k)})`; c.beginPath(); c.arc(mx - d * Math.cos(a + 0.9) * w * 0.7, my + Math.sin(a + 0.9) * w * 0.4 - k * 34 - 12, 13 + 22 * k - i % 2 * 5, 0, TAU); c.fill(); } }
    papagei(c, X(d * 512), RT - 8, d, s, z);
  }
}
/** Papagei der eigenen Mannschaft; hält sich beim Zünden die Ohren zu, flattert beim Tor */
function papagei(c, x, y, d, s, z) {
  const t = s.calm ? 2 : s.t, i = d < 0 ? 0 : 1, col = i ? "#18b4dc" : "#ff5a2a", hell = i ? "#ffd23f" : "#ffc531", tor = s.goalT < JUBEL && s.goalI === i, zu = z > -ZUEND && z < 0.25 ? 1 : 0, f = tor ? Math.sin(s.goalT * 11) : 0;
  const n = neigung(deck(s), s.el), hop = tor ? 34 + Math.abs(f) * 16 : zu ? -4 : Math.max(0, Math.sin(t * 2.1 + i * 2)) * 3;
  c.save(); c.translate(x, y - hop); c.scale(-d * 0.92, 0.92); c.rotate(-n.a * -d * -0.16 + (zu ? 0.08 : 0));
  shape(c, poly([[-20, -14], [-34, 40], [-20, 34], [-12, 42], [-4, -8]]), hell, INK, 4);
  if (!tor) { c.strokeStyle = "#ffb03a"; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-6, 4); c.moveTo(8, -4); c.lineTo(8, 4); c.stroke(); }
  shape(c, ell(0, -34, 25, 32, 0.12), col, INK, 4.5); inside(c, ell(0, -34, 23, 30, 0.12), () => { c.fillStyle = "#fff0cf"; c.beginPath(); c.ellipse(16, -26, 15, 24, 0.15, 0, TAU); c.fill(); });
  // Federschopf
  for (const [a, l] of [[-2.3, 26], [-1.95, 30], [-1.6, 24]]) { c.save(); c.translate(0, -90); c.rotate(a + f * 0.1); shape(c, ell(l * 0.6, 0, l * 0.62, 6), hell, INK, 3.5); c.restore(); }
  shape(c, ell(5, -74, 25, 24), col, INK, 4.5);
  shape(c, ell(13, -76, 14, 14), "#fffdf4", INK, 3); 
  if (zu) { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(6, -80); c.lineTo(16, -75); c.lineTo(6, -70); c.stroke(); } else { c.fillStyle = INK; c.beginPath(); c.arc(17, -75, 5.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(15, -77, 2, 0, TAU); c.fill(); }
  shape(c, b => { b.moveTo(26, -86); b.quadraticCurveTo(52, -84, 42, -56); b.quadraticCurveTo(36, -66, 26, -66); b.closePath(); }, "#ffcf5a", INK, 4); if (tor) shape(c, poly([[26, -64], [38, -56], [27, -54]]), "#d98a2b", INK, 3);
  // Flügel
  if (zu) { shape(c, ell(-8, -64, 11, 28, 0.34), shade(col, -0.22), INK, 4.5); } else if (tor) for (const u of [-1, 1]) { c.save(); c.translate(-4, -46); c.rotate(u > 0 ? -0.9 - f * 0.5 : 3.7 + f * 0.5); shape(c, ell(32, 0, 36, 13), shade(col, u > 0 ? 0.1 : -0.2), INK, 4.5); c.restore(); }
  else shape(c, ell(-13, -34, 12, 27, 0.24), shade(col, -0.22), INK, 4.5);
  c.restore();
}
function moewen(c, t, x0, x1) { for (let i = 0; i < 3; i++) { const x = x0 + ((t * (26 + i * 7) + i * 610 + 500) % (x1 - x0)), y = -40 + i * 46 + Math.sin(t * 0.9 + i) * 10, f = Math.sin(t * 3 + i * 2) * 8; for (const [col, lw] of [[L2, 9], ["#ffffff", 4.5]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - 26, y - f); c.quadraticCurveTo(x - 12, y - 12, x, y); c.quadraticCurveTo(x + 12, y - 12, x + 26, y - f); c.stroke(); } } }
function konfetti(c, g, i) { // Doppelsalve in Mannschaftsfarbe
  if (g > 3) return; const cols = [TEAM[i], "#ffc940", "#fffaf0", shade(TEAM[i], 0.35)], a = Math.min(1, (3 - g) * 2), zz = Math.min(g, 3);
  c.globalAlpha = a; for (const d of [-1, 1]) for (let k = 0; k < 38; k++) { const u = Math.abs(Math.sin(k * 12.9 + d) * 437.5) % 1, v = Math.abs(Math.sin(k * 78.2 + d * 2) * 217.3) % 1, br = 1 - Math.exp(-zz * 2.2), x = X(d * MUEND[0]) - d * (120 + u * 620) * br + Math.sin(g * 3 + k) * 12, y = MUEND[1] - (150 + v * 330) * br + 62 * zz * zz + u * 30 * zz; c.save(); c.translate(x, y); c.rotate(g * (2 + u * 3) + k); c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(g * 4 + k))); c.fillStyle = cols[k % 4]; c.fillRect(-8, -5, 16, 10); c.restore(); } c.globalAlpha = 1;
}
function dynamisch(c, s, n) { arme(c, s, n); kanonen(c, s); laternen(c, s, n); orangen(c, s, n); gischt(c, s, n); if (s.goalT < 3 && !s.calm) konfetti(c, s.goalT, s.goalI); }

export function arena(kit) {
  return {
    bg(b, R) {
      M = W / 2; b.lineJoin = "round"; b.lineCap = "round";
      himmel(b, R); meer(b, R); insel(b, X(-345), 0.95, 1); torbogen(b, X(350), 0.95);
      for (const d of [-1, 1]) { wanten(b, d); segel(b, d); }
      planken(b, R, kit); reling(b, R); ladung(b);
    },
    mid(c, s) {
      M = W / 2; c.lineJoin = c.lineCap = "round"; const n = neigung(deck(s), s.el), t = s.calm ? 2 : s.t;
      if (!s.still) { // Lichter auf dem Wasser: ruhig, der Horizont steht
        for (let i = 0; i < 14; i++) { const u = (i * 0.618) % 1, y = HZ + 10 + ((i * 0.377) % 1) * 78, a = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.9), x = X(-820 + u * 1640); if (Math.abs(x - M) < 150) continue; c.fillStyle = `rgba(255,255,232,${a * 0.85})`; c.beginPath(); c.ellipse(x, y, 13 + a * 12, 2.4, 0, 0, TAU); c.fill(); }
      }
      c.save(); c.beginPath(); c.rect(X(-392), -400, X(392) - X(-392), 700); c.clip(); moewen(c, t, s.x0, s.x1); c.restore();   // hinter den Segeln vorbei
      wimpel(c, s, n); krake(c, s, n); if (s.still && !s.st) return;
      gischtHinten(c, s, n); dynamisch(c, s, n);
    },
    lite(c, s) { M = W / 2; c.lineJoin = c.lineCap = "round"; const n = neigung(deck(s), s.el); dynamisch(c, s, n); },
    obs(c, o, q, t, el) {
      if (o.t === "deck") return true;
      if (o.t === "salve") { kokos(c, salve(o, el), el); return true; }
      if (o.t === "fass") { rollfass(c, o, el); return true; }
      if (o.t !== "plat") return false;
      planke(c, o, q); return true;
    },
    air(c, s) { // Sonnenstaub und Tropfen
      const t = s.calm ? 2 : s.t; for (let i = 0; i < 16; i++) { const x = ((i * 0.618) % 1) * W + Math.sin(t * 0.4 + i * 1.7) * 40, y = -80 + ((i * 0.377) % 1) * 400 - (t * 8 + i * 9) % 30, a = 0.3 + 0.4 * Math.abs(Math.sin(t * 0.9 + i * 2.3)); c.fillStyle = `rgba(255,246,190,${a})`; c.beginPath(); c.arc(x, y, 2.6 + i % 3, 0, TAU); c.fill(); }
    },
  };
}

// ---------- Hindernisse ----------
function kokos(c, v, el) {
  if (!v) return; const { z, ziel } = v; if (z > FLUG + 1.3) return;
  for (const d of [-1, 1]) {
    const zx = X(d * ziel);
    // Zielkreuz wie auf der Schatzkarte: erscheint mit der Lunte, füllt sich bis zum Aufprall
    if (z < FLUG) {
      const k = clamp((z + ZUEND) / (ZUEND + FLUG), 0, 1), auf = back((z + ZUEND) / 0.3), y = G + 6;
      c.save(); c.translate(zx, y); c.scale(auf, auf * 0.36); c.lineCap = "round";
      c.fillStyle = "rgba(90,20,30,.28)"; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill();
      c.strokeStyle = "rgba(255,248,224,.95)"; c.lineWidth = 9; c.setLineDash([22, 17]); c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.stroke(); c.setLineDash([]);
      c.strokeStyle = "#e8262e"; c.lineWidth = 13; c.beginPath(); c.arc(0, 0, 74, -Math.PI / 2, -Math.PI / 2 + k * TAU); c.stroke();
      for (const [col, lw] of [["#fff8e0", 32], ["#e8262e", 19]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-32, -32); c.lineTo(32, 32); c.moveTo(32, -32); c.lineTo(-32, 32); c.stroke(); }
      c.restore();
    }
    if (z >= 0 && z < FLUG) {
      const p = kokosAt(ziel, z);
      for (let i = 1; i < 6; i++) { const q = kokosAt(ziel, z - i * 0.045); if (z - i * 0.045 < 0) break; c.fillStyle = `rgba(255,255,255,${0.55 - i * 0.09})`; c.beginPath(); c.arc(X(d * q.dx), q.y, 22 - i * 2.6, 0, TAU); c.fill(); }
      nuss(c, X(d * p.dx), p.y, -d * el * 7);
    } else if (z >= FLUG) { // Aufprall: springt in zwei Hälften, Kokosmilch spritzt
      const q = z - FLUG, a = clamp((1.3 - q) / 0.4, 0, 1); c.globalAlpha = a;
      if (q < 0.5) { const k = q / 0.5; c.fillStyle = `rgba(255,255,255,${1 - k})`; for (let i = 0; i < 9; i++) { const w = -Math.PI * (i + 0.5) / 9; c.beginPath(); c.arc(zx + Math.cos(w) * 110 * k, G - 10 + Math.sin(w) * 70 * k + 50 * k * k, 9 * (1 - k * 0.6), 0, TAU); c.fill(); } }
      for (const u of [-1, 1]) { const k = Math.min(1, q / 0.6), x = zx + u * (16 + 44 * k), y = G - 13 - 4 * 52 * k * (1 - k); c.save(); c.translate(x, y); c.rotate(u * (0.3 + (1 - k) * 2.4)); blit(c, layer("schiff1-haelfte", -30, -20, 30, 28, b => { shape(b, h => { h.arc(0, -4, 23, 0, Math.PI); h.closePath(); }, "#8a4f2b", INK, 4.5); shape(b, ell(0, -4, 23, 9), "#fffdf4", INK, 4); b.fillStyle = "#d4f3ee"; b.beginPath(); b.ellipse(0, -3, 13, 4.5, 0, 0, TAU); b.fill(); })); c.restore(); }
      c.globalAlpha = 1;
    }
  }
}
function nuss(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a); blit(c, layer("schiff1-nuss", -34, -34, 34, 34, b => {
    shape(b, ell(0, 0, 26), null, "#fffaf0", 13); shape(b, ell(0, 0, 26), lin(b, -26, 26, [[0, "#b9713c"], [1, "#7a4226"]]), INK, 5);
    b.strokeStyle = "rgba(255,220,160,.55)"; b.lineWidth = 2.6; for (const [u, v] of [[-15, -9], [-11, 9], [13, 12], [-2, 17], [15, -12]]) { b.beginPath(); b.moveTo(u, v); b.lineTo(u + 6, v - 5); b.stroke(); }
    b.fillStyle = INK; for (const [u, v] of [[-7, -6], [7, -7], [1, 4]]) { b.beginPath(); b.arc(u, v, 4, 0, TAU); b.fill(); }
  })); c.restore();
}
function rollfass(c, o, el) {
  const v = o.amp ? fassAt(o, o.deck, el) : 0, x = X(v), r = o.r, y = G - r, n = neigung(o.deck, el);
  c.fillStyle = "rgba(70,24,20,.36)"; c.beginPath(); c.ellipse(x, G + 3, r * 1.15, 9, 0, 0, TAU); c.fill();
  // Laufspur: so weit rollt das Fass
  c.strokeStyle = "rgba(255,248,224,.75)"; c.lineWidth = 5; c.setLineDash([3, 17]); c.beginPath(); c.moveTo(X(-o.amp), G + 14); c.lineTo(X(o.amp), G + 14); c.stroke(); c.setLineDash([]);
  if (n.warn) { const z = n.side, u = Math.sin(el * 7) * 5; c.globalAlpha = n.warn; for (const k of [0, 1]) { const ax = x + z * (r + 22 + k * 24 + u); c.beginPath(); c.moveTo(ax, y - 14); c.lineTo(ax + z * 15, y); c.lineTo(ax, y + 14); c.lineWidth = 14; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = "#ffe14d"; c.stroke(); } c.globalAlpha = 1; }
  c.save(); c.translate(x, y); c.rotate(v * W / W0 / r); blit(c, layer("schiff1-fass" + r, -r - 8, -r - 8, r + 8, r + 8, b => {
    shape(b, ell(0, 0, r), "#4fb6b8", INK, 6); shape(b, ell(0, 0, r - 9), "#d6934e", INK, 4);
    inside(b, ell(0, 0, r - 11), () => { b.fillStyle = "#e9ac63"; b.fillRect(-r, -r, r * 0.72, r * 2); b.fillRect(r * 0.24, -r, r * 0.4, r * 2); b.fillStyle = "rgba(80,34,24,.7)"; for (const u of [-0.3, 0.22, 0.62]) b.fillRect(u * r, -r, 3, r * 2); });
    shape(b, star(0, 0, r * 0.2, r * 0.46), "#d43c3b", INK, 4); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.fillStyle = "#fff3d3"; b.beginPath(); b.arc(Math.cos(a) * (r - 4.5), Math.sin(a) * (r - 4.5), 2.4, 0, TAU); b.fill(); }
  })); c.restore();
}
function planke(c, o, q) { // hängende Rah für den Ball
  const x = q.x - o.w / 2, y = q.y, w = o.w;
  for (const [col, lw] of [[INK, 8], ["#e8c084", 3.6]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (const u of [16, w - 16]) { c.moveTo(x + u, y + 4); c.lineTo(x + u, -420); } c.stroke(); }
  shape(c, box(x, y, w, o.h, 8), lin(c, y, y + o.h, [[0, "#fff6da"], [0.42, "#ffe3a0"], [0.5, "#26b9b6"], [1, "#0f8494"]]), INK, 5);
  for (const u of [10, w - 24]) shape(c, box(x + u, y - 4, 14, o.h + 8, 4), "#d43c3b", INK, 4);
}

// ---------- Aufbau ----------
export function make(i) {
  const D = (acc, ruhe = RUHE, kipp = KIPP) => ({ t: "deck", x: M, y: G, cx: M, cy: G, w: 0, h: 0, r: 0, dir: 1, acc, ruhe, kipp });
  const S = (per, ziele, ph) => ({ t: "salve", x: M, y: G, cx: M, cy: G, w: 0, h: 0, r: 26, per, ph, ziele });
  M = W / 2;
  if (i === 1) return [D(110), S(6, [140, 270], 5.5), ...[-1, 1].map(d => ({ t: "plat", x: X(d * 440), y: 305, cx: X(d * 440), cy: 305, w: 130, h: 20, r: 0 }))];
  if (i === 2) { const d = D(200, 2, 3); return [d, { t: "fass", x: M, y: G - 42, cx: M, cy: G - 42, w: 84, h: 84, r: 42, amp: 185, deck: d }]; }
  return [D(180), S(12, [140], 5.5)];
}

const A = { x: 480 }, B = { x: 1290 };
export const szenen = {
  ruhe: { t: 0.6 },
  ansage: { t: 1.85, ball: { x: 700, y: 440 } },
  aktion: { t: 4.4, ball: { x: 1010, y: 616, vx: 260, vy: 0 }, a: { x: 720 }, b: { x: 1330 } },
  gegen: { t: 9.0, ball: { x: 700, y: 616, vx: -260, vy: 0 } },
  klatsch: { t: 2.85 },
  kokos: { t: 6.0, ball: { x: 900, y: 300 }, a: A, b: B },
  aufprall: { t: 7.0, a: A, b: B },
  tor: { t: 1, tor: 0, vor: 45, ball: { x: 1690, y: 560 } },
  layout2: { t: 11.9, layout: 1, a: A, b: B, ball: { x: 900, y: 300 } },
  layout3: { t: 3.9, layout: 2, ball: { x: 1160, y: 616 } },
  fassansage: { t: 6.4, layout: 2, ball: { x: 700, y: 300 } },
  schnell: { t: 4.4, grafik: "low" },
  "klein-ruhe": { t: 0.6 },
  "klein-aktion": { t: 4.4, ball: { x: 1010, y: 616, vx: 260, vy: 0 }, a: { x: 720 }, b: { x: 1330 } },
  "klein-kokos": { t: 6.0, layout: 1, a: A, b: B },
};
