// Unter der Bettdecke: eine Saison in einer alten Handkonsole. Drei Stoffe halten alles zusammen: grobe Pixel in vier Grüntönen,
// tomatenroter Kunststoff mit gelbem Steuerkreuz und cremeweißen Knöpfen, nachtblaue Sternchendecke.
import * as K from "../kit.js";
import { charById } from "/js/content/config.js";
const { INK, TAU, FT, G, M, W, GOAL_W, ell, shape, box, lin, linX, poly, star, at, at3, tiefe, mix, clamp, smooth, eo, back, inside, streu, glow, strich, rng, feld, aus, einmal } = K;

// ---------- Farbwelt ----------
const P = ["#e9f7a6", "#a9d653", "#4c9a41", "#164a3b"];              // vier Grüntöne, hell bis Tanne
const ROT = "#ee4530", ROTH = "#ff7d5e", ROTD = "#b3261f", ROTDD = "#7c1521", GELB = "#ffcf3a", GELBD = "#d9921a", CREME = "#fff3d6", CREMED = "#dcc59a";
const NACHT = "#1b2566", NACHTH = "#33429c", NACHTD = "#10163f", RAND = "#23204a";

// ---------- Pixel ----------
const F = { 0: P[0], 1: P[1], 2: P[2], 3: P[3], w: "#fbffe2", R: ROT, r: ROTH, D: ROTD, c: CREME, C: CREMED, n: INK, d: ROTDD };
const lager = new Map();
/** kleine Fläche, ein Bildpunkt = ein Klotz; einmal gemalt, dann hart vergrößert */
function pix(key, w, h, malen) {
  let l = lager.get(key); if (l) return l;
  l = document.createElement("canvas"); l.width = w; l.height = h; const g = l.getContext("2d");
  malen((x, y, b, t, f) => { g.fillStyle = F[f] || f; g.fillRect(Math.round(x), Math.round(y), b, t); }, g); lager.set(key, l); return l;
}
const sprite = (key, z) => pix(key, Math.max(...z.map(q => q.length)), z.length, p => z.forEach((q, j) => [...q].forEach((f, i) => f !== "." && f !== " " && p(i, j, 1, 1, f))));
const klotz = (c, l, x, y, k, kx = 1) => { c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); c.scale(k * kx, k); c.drawImage(l, 0, 0); c.restore(); };
const HERZ = [".RR.RR.", "RrRRRRR", "RRRRRRD", ".RRRRD.", "..RRD..", "...D..."];

// ---------- Stoff und Kunststoff ----------
const sternchen = (c, x, y, r, a = 0, f = GELB) => { c.fillStyle = f; c.beginPath(); star(x, y, r * 0.48, r, 5, a - 1.57)(c); c.fill(); };
/** Sternchendecke in einer Form; falten: Liste von [x0,y0, x1,y1, x2,y2, breite] */
function decke(c, pfad, falten, sterne, lw = 6) {
  shape(c, pfad, NACHT, INK, lw * 2); inside(c, pfad, () => {
    c.fillStyle = NACHT; c.fillRect(-900, -700, 4000, 2400);
    for (const [a, b, d, e, f, g, w] of falten) { c.lineCap = "round"; c.beginPath(); c.moveTo(a + w * 0.7, b); c.quadraticCurveTo(d + w * 0.7, e, f + w * 0.7, g); strich(c, w, NACHTD); c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); strich(c, w * 0.75, NACHTH); }
    for (const [x, y, r, a] of sterne) sternchen(c, x, y, r, a);
  });
  c.beginPath(); pfad(c); strich(c, lw, INK);
}
/** gelbes Steuerkreuz; kipp -1..1: welche Seite gedrückt ist */
function kreuz(c, x, y, r, kipp = 0, lw = 6) {
  const b = r * 0.36, p = q => { q.moveTo(-b, -r); q.lineTo(b, -r); q.lineTo(b, -b); q.lineTo(r, -b); q.lineTo(r, b); q.lineTo(b, b); q.lineTo(b, r); q.lineTo(-b, r); q.lineTo(-b, b); q.lineTo(-r, b); q.lineTo(-r, -b); q.lineTo(-b, -b); q.closePath(); };
  c.save(); c.translate(x, y); shape(c, ell(0, r * 0.08, r * 1.28), ROTD, null);
  c.save(); c.translate(0, r * 0.16); c.transform(1, -kipp * 0.05, 0, 1, 0, 0); shape(c, p, GELBD, INK, lw * 1.6); c.restore();
  c.transform(1 - Math.abs(kipp) * 0.05, kipp * 0.13, 0, 1, kipp * r * 0.03, 0); shape(c, p, GELB, INK, lw);
  inside(c, p, () => { c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-b, -r, 2 * b, r * 0.16); c.fillRect(-r, -b, r - b, r * 0.12); c.fillRect(b, -b, r - b, r * 0.12); if (kipp) { c.fillStyle = "rgba(160,80,0,.35)"; c.fillRect(kipp < 0 ? -r : b, -b, r - b, 2 * b); } });
  c.fillStyle = GELBD; for (const a of [0, 1, 2, 3]) { c.save(); c.rotate(a * TAU / 4); c.beginPath(); c.moveTo(0, -r * 0.8); c.lineTo(r * 0.15, -r * 0.56); c.lineTo(-r * 0.15, -r * 0.56); c.fill(); c.restore(); }
  shape(c, ell(0, 0, r * 0.16), GELBD, null); c.restore();
}
function knopf(c, x, y, r, tief = 0, lw = 6) {
  shape(c, ell(x, y + r * 0.08, r * 1.24), ROTD, null); shape(c, ell(x, y + r * 0.16, r), CREMED, INK, lw);
  const dy = tief * r * 0.13; shape(c, ell(x, y + dy, r), lin(c, y - r, y + r, [[0, "#fffdf2"], [1, tief ? CREMED : CREME]]), INK, lw); if (!tief) shape(c, ell(x - r * 0.3, y - r * 0.38, r * 0.34, r * 0.17, -0.5), "#fff", null);
}
/** Riesendaumen: Spitze bei 0,0, kommt aus +x. nagel oben */
function daumen(c, haut, pflaster, licht = 0) {
  const d = K.shade(haut, -0.2), p = q => { q.moveTo(900, -86); q.lineTo(520, -86); q.bezierCurveTo(330, -98, 250, -62, 160, -78); q.bezierCurveTo(60, -96, -52, -74, -54, 0); q.bezierCurveTo(-52, 74, 60, 92, 160, 74); q.bezierCurveTo(260, 62, 330, 104, 520, 104); q.lineTo(900, 104); q.closePath(); };
  shape(c, p, haut, INK, 14); inside(c, p, () => {
    c.fillStyle = d; c.beginPath(); c.moveTo(-60, 30); c.bezierCurveTo(20, 74, 90, 58, 160, 42); c.bezierCurveTo(260, 26, 330, 62, 540, 64); c.lineTo(920, 64); c.lineTo(920, 130); c.lineTo(-60, 130); c.fill();
    c.fillStyle = K.shade(haut, 0.28); c.beginPath(); c.ellipse(250, -62, 200, 15, 0.02, 0, TAU); c.fill();
  });
  // Nagel mit hellem Mond
  const n = q => { q.moveTo(-34, -6); q.bezierCurveTo(-36, -48, 10, -56, 54, -52); q.quadraticCurveTo(76, -48, 76, -8); q.quadraticCurveTo(76, 28, 54, 32); q.bezierCurveTo(10, 38, -34, 34, -34, -6); q.closePath(); };
  shape(c, n, "#ffe0d2", INK, 5); inside(c, n, () => { shape(c, ell(80, -9, 28, 40), "#fff4ec", null); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(8, -36, 34, 7, -0.05, 0, TAU); c.fill(); c.fillStyle = "#fffaf4"; c.beginPath(); c.ellipse(-38, -6, 13, 46, 0, 0, TAU); c.fill(); });
  c.beginPath(); for (const x of [150, 172, 192]) { c.moveTo(x, -40 + (x === 172 ? -10 : 0)); c.quadraticCurveTo(x + 12, -6, x, 26 + (x === 172 ? 8 : 0)); } strich(c, 5, d);
  if (pflaster) at(c, 262, -4, 0.1, 1, () => { const q = box(-46, -110, 92, 230, 20); shape(c, q, CREME, INK, 6); c.fillStyle = CREMED; for (let j = -1; j < 2; j++) for (const i of [-1, 1]) { c.beginPath(); c.arc(i * 28, j * 34, 5, 0, TAU); c.fill(); } sternchen(c, 0, 0, 30, 0, ROT); });
  if (licht) { inside(c, p, () => { c.fillStyle = linX(c, 60, 480, [[0, "rgba(20,16,70,0)"], [1, "rgba(20,16,70,.72)"]]); c.fillRect(-60, -120, 980, 260); c.beginPath(); p(c); strich(c, 34, `rgba(176,240,90,${0.3 * licht})`); strich(c, 20, `rgba(205,250,120,${0.75 * licht})`); }); c.beginPath(); p(c); strich(c, 7, INK); }
}
function taschenlampe(c, k = 1, an = true, kurz = false) { // Lichtaustritt bei 0,0, leuchtet nach +x
  c.save(); c.scale(k, k);
  shape(c, kurz ? box(-110, -25, 40, 50, 10) : box(-190, -25, 120, 50, 10), lin(c, -25, 25, [[0, ROTH], [0.5, ROT], [1, ROTD]]), INK, 6); if (!kurz) shape(c, box(-196, -28, 22, 56, 8), CREME, INK, 5); if (!kurz) shape(c, box(-140, -34, 34, 14, 6), GELB, INK, 4);
  c.beginPath(); for (const x of [-96, -86]) { c.moveTo(x, -18); c.lineTo(x, 18); } strich(c, 4, ROTD);
  shape(c, q => { q.moveTo(-74, -25); q.lineTo(-22, -46); q.lineTo(0, -46); q.lineTo(0, 46); q.lineTo(-22, 46); q.lineTo(-74, 25); q.closePath(); }, lin(c, -46, 46, [[0, "#fffdf2"], [0.5, CREME], [1, CREMED]]), INK, 6);
  shape(c, ell(0, 0, 13, 46), an ? "#fff6b8" : "#8890b8", INK, 6); c.restore();
}

/** nur der Umriss des Daumens, als Schatten */
function daumenschatten(c) { c.beginPath(); c.moveTo(900, -86); c.lineTo(520, -86); c.bezierCurveTo(330, -98, 250, -62, 160, -78); c.bezierCurveTo(60, -96, -52, -74, -54, 0); c.bezierCurveTo(-52, 74, 60, 92, 160, 74); c.bezierCurveTo(260, 62, 330, 104, 520, 104); c.lineTo(900, 104); c.closePath(); c.fillStyle = "#1a0a3a"; c.fill(); }

// ---------- Licht ----------
/** Kantenlicht: heller Saum innen an der Form, auf der Seite entgegen (dx, dy) */
const kante = (c, p, dx, dy, f) => inside(c, p, () => { c.beginPath(); c.rect(-6000, -6000, 12000, 12000); c.save(); c.translate(dx, dy); p(c); c.restore(); c.fillStyle = f; c.fill("evenodd"); });
/** Schlagschatten einer Form, versetzt um (dx, dy) */
const schlag = (c, p, dx, dy, a = 0.4) => { c.save(); c.translate(dx, dy); c.beginPath(); p(c); c.fillStyle = `rgba(8,6,40,${a})`; c.fill(); c.restore(); };
const mitMisch = (c, art, fn) => { c.save(); c.globalCompositeOperation = art; fn(); c.restore(); };
const TUCH = ["#1f2b72", "#293889", "#3547a2", "#151d56", "#0e1442"], WARM = ["#c98a5c", "#e8ab66", "#ffcf86", "#a0644f", "#7f4a4a"], TUCHD = ["#1c1f5c", "#22276a", "#2a3078", "#161747", "#101038"];
/** Sternchendecke als Fläche: Falten laufen von (sx, sy) weg, jede mit Schatten, Licht und Glanzkante */
function faltentuch(c, sx, sy, a0, a1, n, saat = 3, f = TUCH) {
  const z = rng(saat), gr = []; let s = 0; for (let i = 0; i < n; i++) { const w = z(0.6, 1.5); gr.push(w); s += w; }
  let a = a0; const keil = (u, v, f) => { c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.sin(u) * 3200, sy + Math.cos(u) * 3200); c.lineTo(sx + Math.sin(v) * 3200, sy + Math.cos(v) * 3200); c.closePath(); c.fillStyle = f; c.fill(); };
  for (const g of gr) { const b = a + g / s * (a1 - a0), q = u => mix(a, b, u); [[0, 1.02], [0.1, 0.52], [0.2, 0.4], [0.78, 1.02], [0.93, 1.02]].forEach(([u, v], i) => keil(q(u), q(v), f[i])); a = b; }
}
/** aufgenähter Stern mit Schatten und Naht */
function nahtstern(c, x, y, r, a = 0) { sternchen(c, x - r * 0.12, y + r * 0.16, r * 1.06, a, "rgba(8,8,44,.5)"); sternchen(c, x, y, r, a, "#f8c93f"); if (r > 13) { c.save(); c.beginPath(); star(x, y, r * 0.48, r, 5, a - 1.57)(c); c.clip(); sternchen(c, x - r * 0.16, y + r * 0.2, r * 0.92, a, "#e8a62c"); c.restore(); sternchen(c, x - r * 0.05, y + r * 0.04, r * 0.66, a, "#ffdb66"); } }
/** Flicken mit Karos und Naht */
function flicken(c, x, y, g, a) { at(c, x, y, a, g, () => { const p = box(-46, -40, 92, 80, 9); schlag(c, p, -5, 7, 0.45); shape(c, p, "#c8483d", INK, 5); inside(c, p, () => { c.fillStyle = "rgba(255,220,170,.35)"; for (const i of [-30, 6, 42]) { c.fillRect(i, -50, 12, 100); c.fillRect(-60, i - 8, 120, 12); } }); c.beginPath(); for (let i = -4; i < 5; i++) for (const s of [-1, 1]) { c.moveTo(i * 10 - 2, s * 47); c.lineTo(i * 10 + 2, s * 32); if (Math.abs(i) < 4) { c.moveTo(s * 53, i * 10 - 2); c.lineTo(s * 38, i * 10 + 2); } } strich(c, 3.5, "#ffe9b0"); }); }

// ---------- Takt der Welt ----------
/** 10 s: Anstoß, Daumen links, Daumen rechts, Schritte vor der Tür, alles wie am Anfang */
const TAKT = 10, takt = t => ((t % TAKT) + TAKT) % TAKT, puls = (q, a, b, r) => smooth((q - a) / r) * (1 - smooth((q - b) / r));
const kippung = t => { const q = takt(t); return puls(q, 4.15, 6.6, 0.42) - puls(q, 1.25, 3.7, 0.42); };          // -1 Welt hängt nach links, 1 nach rechts
const druck = t => { const q = takt(t); return puls(q, 3.98, 6.5, 0.14) - puls(q, 1.06, 3.6, 0.14); };              // Daumen auf dem Steuerkreuz, kurz vorher
const aDruck = t => { const q = takt(t); return puls(q, 0.66, 0.88, 0.09) + puls(q, 3.14, 3.4, 0.09); };             // rechter Daumen: Knut schießt
const dunkel = t => puls(takt(t), 7.35, 9.0, 0.22);                                                                  // Schritte: Lampe aus
const schritte = t => { const q = takt(t); return smooth((q - 6.85) / 0.7) * (1 - smooth((q - 9.0) / 0.55)); };      // Pantoffeln vor der Tür, 0..1
/** gerutschter Weg: Summe der Kippung seit dem Anstoß, am Ende wieder 0 */
const weg = t => { const q = takt(t); let w = 0; for (let k = 0; k < 60; k++) w += kippung((k + 0.5) / 60 * q) * q / 60; return w; };
const BA = G - 30, SCHWERE = 1800;
/** Ballweg: [bis, x, y, Führung] Flug mit Schwerkraft; roll: gleitet am Boden, wird schneller (1) oder langsamer (-1) */
const BALLWEG = [[0, 900, BA], [0.8, 900, BA, { roll: 0 }], [1.75, 1090, BA, { ueber: 1240 }], [2.25, 985, BA], [2.5, 925, BA], [3.28, 436, BA, { roll: 1 }], [4.6, 690, BA, { ueber: 470 }], [5.3, 935, BA], [5.8, 1288, 470], [6.72, 1010, BA], [7.24, 945, BA], [7.52, 918, BA], [8.1, 900, BA, { roll: -1 }], [10, 900, BA, { roll: 0 }]];
function ballort(t) {
  const q = takt(t); let i = 1; while (i < BALLWEG.length - 1 && q > BALLWEG[i][0]) i++;
  const [t0, x0, y0] = BALLWEG[i - 1], [t1, x1, y1, o = {}] = BALLWEG[i], T = t1 - t0, u = clamp((q - t0) / T, 0, 1);
  if (o.roll !== undefined) { const v = o.roll > 0 ? u * (0.5 + 0.5 * u) : o.roll < 0 ? 1 - (1 - u) ** 2 : u; return { x: mix(x0, x1, v), y: BA }; }
  return { x: o.ueber ? (1 - u) ** 2 * x0 + 2 * u * (1 - u) * o.ueber + u * u * x1 : mix(x0, x1, u), y: mix(y0, y1, u) - SCHWERE / 2 * T * T * u * (1 - u) };
}
/** Spur aus Stützpunkten, weich */
const spur = (q, l) => { let i = 1; while (i < l.length - 1 && q > l[i][0]) i++; const [a, x] = l[i - 1], [b, y, h] = l[i], u = clamp((q - a) / (b - a), 0, 1); return mix(x, y, h ? u * u * (1.6 - 0.6 * u) : smooth(u)); };
const sprung = (q, t0, T) => (q > t0 && q < t0 + T ? SCHWERE / 2 * (q - t0) * (t0 + T - q) : 0);
function lage(t) {
  const q = takt(t), k = kippung(t), b = ballort(t), hart = Math.abs(k) > 0.3;
  const kx = spur(q, [[0, 640], [0.72, 806], [1.3, 806], [3.3, 352, 1], [4.4, 340], [6.6, 690, 1], [9.15, 690], [10, 640]]), nx = spur(q, [[0, 1250], [0.7, 1290], [1.3, 1262], [3.7, 1050, 1], [4.4, 1050], [5.8, 1372, 1], [6.8, 1420], [9.15, 1420], [10, 1250]]);
  const huepf = (a, i) => (q > 9.1 && q < 9.95 ? Math.abs(Math.sin((q - 9.1) / 0.85 * Math.PI * 2 + i * 0)) * a : 0);
  return {
    p: [{ x: kx, h: huepf(34, 0) + sprung(q, 0.98, 0.3), dir: 1, mood: q > 9.15 || (q > 3.36 && q < 4.2) ? "happy" : hart || (q > 0.55 && q < 1.1) ? "angry" : "", kick: Math.max(puls(q, 0.72, 0.84, 0.08), puls(q, 3.2, 3.36, 0.08)) * 1.1 },
      { x: nx, h: sprung(q, 5.44, 0.72) + huepf(30, 1), dir: -1, mood: q > 9.15 || (q > 5.85 && q < 6.7) ? "happy" : hart && q < 5.3 ? "sad" : "" }],
    b: { x: b.x, y: b.y, r: 30, a: (b.x - 900) / 34 },
  };
}

// ---------- Schirmbild in echten Bildpunkten ----------
const Z = 6, AX = 150, AY = 100, SX = 298, OBEN = -138, BODEN = 216, KIPP = 0.17;   // AX, AY: Mitte der Grasnarbe im Schirmbild
const UM = "#24594a", B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], muster = (i, j) => (B4[(j & 3) * 4 + (i & 3)] + 0.5) / 16;
/** Klotzbild mit selbst gezogener dunkler Kontur */
function pixU(key, w, h, malen, kontur = 3) {
  return pix(key, w, h, p => {
    const g = Array.from({ length: h }, () => Array(w).fill(null)); malen((x, y, b, t, f) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) if (g[y + j] && x + i >= 0 && x + i < w) g[y + j][x + i] = f; });
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (g[j][i] !== null) p(i, j, 1, 1, g[j][i]); else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[j + b]?.[i + a] != null)) p(i, j, 1, 1, kontur); }
  });
}
const scheibe = (p, X, Y, r, f) => { for (let j = Math.floor(Y - r); j <= Y + r; j++) for (let i = Math.floor(X - r); i <= X + r; i++) if (Math.hypot(i - X, j - Y) <= r) { const q = typeof f === "function" ? f(i - X, j - Y, i, j) : f; if (q) p(i, j, 1, 1, q); } };
const HIMMEL = ["#4fa9a0", "#74c3a2", "#a5d99b", "#dcebA0", "#fbe796", "#ffd07e", "#ffb974"];
const himmel = () => pix("himmel8", 300, 150, p => { for (let j = 0; j < 150; j++) for (let i = 0; i < 300; i++) { const v = clamp((j - 34) / 60, 0, 0.999) * (HIMMEL.length - 1), a = Math.floor(v); p(i, j, 1, 1, HIMMEL[v - a > muster(i, j) ? a + 1 : a]); } });
const sonne8 = () => pix("sonne8", 49, 49, p => scheibe(p, 24, 24, 24, (x, y, i, j) => { const d = Math.hypot(x, y); return d < 12 ? (x + y < -9 ? "#ffffff" : "#fffbe0") : d < 13.2 ? "#ffe9a0" : (24 - d) / 14 > muster(i, j) ? "#ffeeb0" : null; }));
const GIPFEL = [[18, 26], [52, 38], [84, 24], [118, 34], [152, 27], [188, 42], [222, 30], [262, 39], [300, 26], [330, 36]];
const berge = () => pix("berge8", 340, 46, p => { for (let i = 0; i < 340; i++) { let h = 0, s = 0; for (const [x, g] of GIPFEL) { const v = g - Math.floor(Math.abs(i - x) * 0.82); if (v > h) { h = v; s = i - x; } } for (let j = 0; j < h; j++) { const oben = h - j, li = s > 0 ? 1 : s === 0 ? 0.5 : 0, y = 45 - (h - 1 - j), schnee = 46 - y > 26 + ((i * 7) % 3); p(i, 45 - oben + 1, 1, 1, 0); p(i, 46 - h + j, 1, 1, 46 - (46 - h + j) > 27 + ((i * 5) % 4) ? (li ? "#fffbe6" : "#b9dccd") : j < 1 ? "#c5e2bd" : li > muster(i, j) * 0.9 ? "#8cc5ae" : "#62a79f"); } } });
const HUEG = (key, amp, f1, f2, hoch, hell, mitte, tief) => pix(key, 340, 50, p => { for (let i = 0; i < 340; i++) { const h = Math.round(hoch + amp * Math.sin(i * f1 + 1) + amp * 0.4 * Math.sin(i * f2)), st = Math.cos(i * f1 + 1); for (let j = 0; j < h; j++) { const v = 0.55 - st * 0.55 - j / 26; p(i, 50 - h + j, 1, 1, j < 1 ? hell : v > muster(i, j) ? hell : -v * 0.8 > muster(i, j) ? tief : mitte); } } });
const huegel1 = () => HUEG("hu1", 5, 0.052, 0.13, 22, "#8cc56a", "#62a95f", "#3f8a63"), huegel2 = () => HUEG("hu2", 4, 0.075, 0.19, 13, "#b0d95c", "#7dbd4c", "#4f9a48");
const wolke8 = n => pix("wo8" + n, 40, 16, p => { const k = [[[9, 10, 6], [18, 7, 7], [28, 10, 6]], [[8, 11, 5], [16, 9, 6]], [[7, 11, 5], [17, 7, 7], [26, 9, 6], [34, 12, 4]]][n]; for (const f of [0, 1, 2]) k.forEach(([x, y, r]) => { for (let j = y - r; j <= Math.min(14, y + r); j++) for (let i = x - r; i <= x + r; i++) if (Math.hypot(i - x, j - y) <= r + 0.3) { if (f === 0) p(i, j, 1, 1, "#e9d59b"); else if (f === 1 && Math.hypot(i - x - 0.8, j - y + 1.6) <= r - 0.6) p(i, j, 1, 1, "#fff6d2"); else if (f === 2 && Math.hypot(i - x - 1.6, j - y + 2.4) <= r - 3) p(i, j, 1, 1, "#ffffff"); } }); });
/** Tanne aus vier Stufen, Licht von rechts, jede Stufe wirft Schatten auf die nächste; neig: Wipfel lehnt */
const tanne = (neig, gr = 1, stamm = 0) => pixU(`tanne${neig}-${gr}-${stamm}`, 44, Math.round(52 * gr) + 2 + stamm, p => {
  const n = 4, H = Math.round(52 * gr) + stamm, X = 22, sh = 13 + stamm; p(X - 3, H - sh, 6, sh + 1, "#8a5238"); p(X - 3, H - sh, 2, sh + 1, "#56332d"); p(X + 1, H - sh + 1, 2, sh - 1, "#bd7d4c"); for (let j = 4; j < sh; j += 5) p(X - 2 + (j % 3), H - j, 2, 1, "#56332d"); p(X - 3, H - sh + 1, 6, 4, "#3d2a2a"); p(X - 5, H, 10, 1, "#56332d");
  for (let s = n - 1; s >= 0; s--) { const y0 = Math.round((1 + s * 9.2) * gr), h = Math.round(13 * gr), br = (6.5 + s * 3) * gr, dx = Math.round(neig * (n - 1 - s) * 0.9); for (let j = 0; j < h; j++) { const w = Math.max(1, Math.floor((0.25 + 0.75 * Math.floor(j / 3 + 1) / Math.ceil(h / 3)) * br)); for (let i = -w; i < w; i++) { const v = i / br, m = muster(i + 50, j); p(X + i + dx, y0 + j, 1, 1, s && j < 3 && Math.abs(i) < br * 0.55 ? "#1c5a48" : j > h - 2 ? "#23684a" : v > 0.28 + m * 0.3 ? (j % 3 === 0 && i > w - 4 ? "#e2f08c" : "#97cf4e") : v < -0.2 - m * 0.35 ? "#2b7448" : "#4f9f44"); } } }
}, UM);
const FARBEN = [["#f2603f", "#ff9a6c", "#c13a34"], ["#ffcf3a", "#fff09a", "#dd9a2a"], ["#fff0cf", "#ffffff", "#dcbf93"], ["#5b7fd6", "#93b2f4", "#3c54a4"]];
/** Zuschauer aus Klötzen. art: 0 steht, 1 jubelt, 2 und 3 liegt links oder rechts herum, 4 duckt sich mit Finger vor dem Mund; blick -1..1 */
const fan = (f, art, blick) => pixU(`fan${f}-${art}-${blick}`, 15, 15, p0 => {
  const [a, h, d] = FARBEN[f], p = art === 2 ? (x, y, b, t, q) => p0(y, 14 - x - b, t, b, q) : art === 3 ? (x, y, b, t, q) => p0(14 - y - t, x, t, b, q) : p0, o = art === 4 ? 4 : 0;
  p(4, 3 + o, 7, 10 - o, a); p(3, 5 + o, 9, 7 - o, a); p(3, 6 + o, 1, 5 - o, d); p(4, 4 + o, 1, 8 - o, d); p(10, 4 + o, 1, 6 - o, h); p(6, 3 + o, 4, 1, h); p(4, 12, 7, 1, d); p(4, 13, 2, 1, d); p(9, 13, 2, 1, d);
  for (const x of [5, 8]) { p(x, 6 + o, 2, art === 4 ? 2 : 3, "#ffffff"); p(x + (blick > 0 ? 1 : 0), 6 + o + (art > 1 && art < 4 ? 0 : 1), 1, art === 4 ? 1 : 2, "n"); }
  if (art === 1) { p(6, 10, 3, 2, "#7c1521"); p(1, 2, 2, 4, a); p(12, 2, 2, 4, a); p(2, 5, 1, 2, a); p(12, 5, 1, 2, a); } else if (art === 4) { p(7, 11, 2, 2, h); } else if (art) p(6, 10, 2, 2, "#7c1521"); else p(6, 10, 3, 1, d);
}, UM);
const SK = { a: "#e98a55", h: "#ffc88c", d: "#bd5a45", k: "#b8dc5c", kh: "#ecf8a2", kd: "#74aa49" };
/** Schnecke, schaut nach rechts, Fuß bei (4..50, 41). art: 0 ruhig, 1 klammert sich fest, 2 im Haus versteckt */
const schnecke = (art, blick = 1) => pixU(`schn${art}-${blick}`, 70, 44, p => {
  const o = art === 2 ? 0 : 1;
  if (o) { p(5, 38, 44, 4, SK.k); p(3, 40, 44, 2, SK.kd); p(8, 38, 34, 1, SK.kh); p(34, 24, 14, 15, SK.k); p(36, 22, 11, 4, SK.k); p(34, 25, 3, 13, SK.kd); p(45, 24, 2, 12, SK.kh); if (!art) { p(47, 38, 6, 3, SK.k); p(48, 38, 4, 1, SK.kh); } }
  scheibe(p, 19, 25, 16, (x, y, i, j) => { const r = Math.hypot(x, y), w = Math.atan2(y, x), s = (r + w * 0.95 + 30) % 6; return s < 1.5 ? SK.d : x - y > 13 + muster(i, j) * 6 ? SK.h : y - x > 12 + muster(i, j) * 6 ? "#d2704a" : SK.a; });
  p(22, 12, 6, 2, "#fff0cf"); p(28, 14, 2, 2, "#fff0cf");
  if (o) for (const x of [37, 46]) { p(x - 1, 13, 2, 11, SK.k); p(x - 1, 13, 1, 11, SK.kd); scheibe(p, x, 8, 5.4, (a, b) => (a + b < -5 ? "#e6f0d0" : "#ffffff")); if (art) { p(x + 0, 7, 3, 3, "n"); p(x + 1, 7, 1, 1, "#ffffff"); } else { const v = blick * 2; p(x - 1 + v, 6, 3, 5, "n"); p(x + v, 6, 1, 1, "#ffffff"); } }
  else { p(30, 37, 8, 4, SK.kd); for (const x of [31, 38]) { scheibe(p, x + 3, 33, 4, "#ffffff"); p(x + 3, 33, 2, 2, "n"); } p(33, 40, 10, 2, SK.k); }
  if (art === 1) { p(39, 29, 7, 6, "#5c2436"); p(40, 30, 5, 1, "#ffffff"); p(41, 33, 3, 2, "#f2603f"); for (const y of [25, 32]) { p(47, y, 15, 3, SK.k); p(47, y + 2, 15, 1, SK.kd); p(61, y - 1, 5, 5, SK.k); p(62, y - 1, 3, 1, SK.kh); } } else if (o) { p(39, 31, 6, 1, "n"); p(45, 30, 1, 1, "n"); p(38, 30, 1, 1, "n"); p(38, 34, 3, 1, "#f0a884"); }
}, UM);
const boden8 = () => pix("boden8", 300, 50, p => {
  const z = rng(11); p(0, 0, 300, 1, UM); p(0, 1, 300, 5, "#8fce4d"); p(0, 1, 300, 2, "#c9ea73"); p(0, 5, 300, 45, "#a8683f");
  for (let j = 0; j < 9; j++) for (let i = -1; i < 26; i++) { const x = i * 12 + (j % 2) * 6, y = 9 + j * 5, v = z(); p(x, y, 11, 4, v > 0.66 ? "#b87a4a" : v > 0.3 ? "#9b5c3b" : "#8a4f38"); p(x, y, 11, 1, v > 0.4 ? "#c98d58" : "#a96a44"); }
  p(0, 6, 300, 2, "#6d3d33"); for (let i = 0; i < 150; i++) { const h = 1 + Math.floor(z() * 4); p(i * 2, 5, 2, h, h > 2 ? "#5fae45" : "#8fce4d"); p(i * 2, 5 + h, 2, 1, "#3c7f42"); }
  for (const [x, y, f] of [[62, 17, "#ffe27a"], [214, 22, "#ffe27a"], [128, 26, "#e9d9c0"], [250, 14, "#e9d9c0"]]) { p(x, y, 5, 5, "#6d3d33"); p(x, y, 4, 4, f); p(x + 1, y + 1, 1, 2, "#fff"); }
});
const pilz = () => sprite("pilz8", ["..nnn..", ".nRrrn.", "nRRcRrn", "nDRRRRn", "nnnnnnn", ".ncCcn.", ".ncccn."]), blume = n => sprite("blume8" + n, n ? [".ww.", "wGGw", ".ww.", "..g.", ".gg."] : [".rr.", "rGGr", ".rr.", ".g..", ".gg."]); F.G = GELB; F.g = "#3c7f42";
const muehle = () => pixU("muehle8", 20, 26, p => { for (let j = 0; j < 18; j++) { const w = 4 + Math.floor(j / 5); p(10 - w, 8 + j, w * 2, 1, "#fbe8c4"); p(10 - w, 8 + j, 2, 1, "#d2b58c"); p(10 + w - 2, 8 + j, 2, 1, "#ffffff"); } for (let j = 0; j < 7; j++) { p(10 - j, 1 + j, j * 2, 1, "#e2543c"); p(10 + Math.floor(j / 2), 1 + j, Math.ceil(j / 2), 1, "#ff8a64"); } p(8, 20, 4, 6, "#7a4a34"); p(9, 14, 2, 3, "#5b7fd6"); }, UM);
const vogel = z => sprite("vogel8" + z, z ? ["n...n.", ".n.n..", "..nnGG"] : ["......", "nnnnn.", ".nnnnG"]);
/** wo die Zuschauer sind: rutschen, purzeln, stapeln sich am Stamm */
const HAUF = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2], [3, 0]];
function zuschauer(i, t, bx) {
  const q = takt(t), [hx, hy] = HAUF[i], ruhe = -77 + i * 7.4, L = -84 + 4 + hx * 9.5, R = 20 - hx * 9.5 - 10, a = smooth((q - 1.42 - i * 0.05) / 0.62), b = smooth((q - 4.45 - (6 - i) * 0.05) / 0.85), z = smooth((q - 9.1 - i * 0.03) / 0.7);
  const l1 = a * (1 - smooth((q - 3.78 - i * 0.02) / 0.22)), l2 = b * (1 - smooth((q - 6.8 - i * 0.02) / 0.22)), x = mix(mix(mix(ruhe, L, a), R, b), ruhe, z), y = -hy * 8.5 * Math.max(smooth(l1 * 1.4 - 0.4), smooth(l2 * 1.4 - 0.4));
  const wild = (a > 0.02 && a < 0.98) || (b > 0.02 && b < 0.98), ju = Math.max(puls(q, 0.82, 1.18, 0.12), puls(q, 9.15, 9.78, 0.2)), jub = ju > 0.05, still = q > 7.35 && q < 9.05;
  const art = wild ? [0, 2, 3][Math.floor(t * 9 + i) % 3] : l1 > 0.5 || l2 > 0.5 ? (i % 3 === 2 ? 0 : 2 + (i % 2)) : still ? 4 : jub ? 1 : 0;
  return { x: AX + x, y: AY + y - (jub ? Math.abs(Math.sin(t * 9 + i)) * 5 * ju : wild ? 2 : z > 0.02 && z < 0.98 ? Math.abs(Math.sin(t * 14 + i)) * 3 : 0), art, blick: still ? -1 : bx > M + x * Z ? 1 : -1 };
}
const flaeche = (key, w, h) => { const l = pix(key, w, h, () => {}), g = l.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.imageSmoothingEnabled = false; return [l, g]; };
/** Schirmbild malen: erst gerade (A), dann um k geneigt in das Schirmraster (B). gr 0..1: nur noch vier Grüntöne; hell 0..1: Strahlen */
function schirmbild(t, k, du, bx, o = {}) {
  const { gr = 0, hell = 0, ruhe = false, ab = 0 } = o, [A, g] = flaeche("schirmA", 300, 150), n = (l, x, y) => g.drawImage(l, Math.round(x), Math.round(y)), w = ruhe ? 0 : weg(t), q = takt(t), par = clamp((M - bx) / 881, -1, 1);
  n(himmel(), 0, 0);
  if (hell > 0) { g.save(); g.translate(AX + 34, 66); g.globalAlpha = 0.75 * hell; g.fillStyle = "#fff3b4"; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.25; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 260, Math.sin(a) * 260); g.lineTo(Math.cos(a + 0.24) * 260, Math.sin(a + 0.24) * 260); g.fill(); } g.restore(); }
  n(sonne8(), AX + 34 - 24 + par, 41); [[0, -66, 46, 0.7], [1, -14, 38, 1.1], [2, 62, 36, 0.9]].forEach(([i, x, y, v]) => n(wolke8(i), AX + x - 20 + Math.sin(t * TAU / TAKT + i * 2) * 3 + w * 6 * v + par * 2, y));
  n(berge(), -20 + par * 3 + k * 1, AY - 46 - 5); n(huegel1(), -20 + par * 5 + k * 2, AY - 50 + 4);
  // Windmühle, ihre Flügel drehen sich mit der Neigung schneller
  { const X = Math.round(AX - 56 + par * 5 + k * 2), Y = AY - 43; n(muehle(), X - 10, Y); const a0 = Math.round((t * TAU / TAKT * 3 + w * 1.6) * 16 / TAU) * TAU / 16; for (const [b, f] of [[2, UM], [0, "#fff6da"]]) for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4; for (let r = 2; r < 16; r++) { const s = r > 4 ? 1.5 : 0; g.fillStyle = b ? f : r > 4 && r % 3 === 0 ? "#e2543c" : f; g.fillRect(Math.round(X + Math.cos(a) * r - Math.sin(a) * s) - (b ? 1 : 0), Math.round(Y + 9 + Math.sin(a) * r + Math.cos(a) * s) - (b ? 1 : 0), 2 + (b ? 2 : 0), 2 + (b ? 2 : 0)); } } g.fillStyle = GELB; g.fillRect(X - 1, Y + 8, 3, 3); }
  n(huegel2(), -20 + par * 7 + k * 3, AY - 50 + 7); n(tanne(Math.round(k * 2), 0.6), AX - 118 + par * 7 + k * 3, AY - 36); n(tanne(Math.round(k * 2), 0.6), AX + 46 + par * 7 + k * 3, AY - 37);
  n(boden8(), 0, AY); const nk = Math.round(k * 4);
  n(tanne(nk), AX - 88 - 22, AY - 51); n(tanne(nk), AX + 88 - 22, AY - 51);
  n(pilz(), AX + 62, AY - 6); n(pilz(), AX - 100, AY - 6); for (const [x, i] of [[-24, 0], [8, 1], [50, 0], [72, 1], [-62, 1], [98, 0], [-112, 0]]) n(blume(i), AX + x, AY - 4);
  n(tanne(Math.round(k * 5), 1, 14), AX + 30 - 22, AY - 65);
  // Schnecke: klammert sich an den mittleren Stamm und hängt immer bergab
  if (ruhe) n(schnecke(0, 1), AX + 30 - 60, AY - 41); else {
    const fest = Math.abs(k) > 0.35, neu = q < 3.7 ? -1 : q < 4.3 ? mix(-1, 1, smooth((q - 3.7) / 0.6)) : q < 9.1 ? 1 : mix(1, -1, smooth((q - 9.1) / 0.85)), sr = q > 3.7 && q < 4.3 ? 1 : neu > 0 && (q < 9.1) ? -1 : q >= 9.1 && q < 9.95 ? -1 : 1, zug = fest ? Math.round(Math.sin(t * 7) * 0.8 + 0.8) : 0;
    const l = schnecke(du > 0.5 ? 2 : fest ? 1 : 0, (bx > M + 180) === sr > 0 ? 1 : -1), X = AX + 30 + neu * (fest ? 27 + zug : 25), kriech = q > 3.7 && q < 4.3 || q > 9.1 ? Math.round(Math.abs(Math.sin(t * 9)) * 2) : 0;
    g.save(); g.translate(Math.round(X), AY - 41 - kriech); g.scale(sr, 1); g.drawImage(l, -34, 0); g.restore();
    if (fest) for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i / 6) % 1, r = 3 - Math.floor(u * 2.4), a = X - sr * (30 + u * 16), b = AY - 1 - Math.sin(u * 2.4) * (5 + i * 2); g.fillStyle = UM; g.fillRect(Math.round(a) - 1, Math.round(b) - r - 1, r + 2, r + 2); g.fillStyle = i % 2 ? "#ffe9a8" : "#c9ea73"; g.fillRect(Math.round(a), Math.round(b) - r, r, r); }
  }
  for (let i = 0; i < 7; i++) { const z = ruhe ? { x: AX - 77 + i * 7.4, y: AY - Math.abs(Math.sin(t * 8 + i)) * 5 * hell, art: hell > 0.5 ? 1 : 0, blick: 1 } : zuschauer(i, t, bx); n(fan([0, 1, 3, 2, 0, 3, 1][i], z.art, z.blick), z.x - 7, z.y - 14); }
  // drei Vögel auf dem rechten Wipfel fliegen auf, wenn es kippt, und kommen im Dunkeln zurück
  for (let i = 0; i < 3; i++) { const f = ruhe ? 0 : smooth((q - 1.3 - i * 0.12) / 0.9) * (1 - smooth((q - 8.7 - i * 0.12) / 1.0)), a = q * 0.75 + i * 0.5, X = AX + mix(84 + i * 5, Math.cos(a) * 62 + 10, f), Y = AY + mix(-53 + Math.abs(i - 1) * 6, -48 + Math.sin(a * 2) * 5 - i * 2, f); n(vogel(f > 0.03 ? Math.floor(t * 6 + i) % 2 : 0), X, Y); }
  // ---- ins Schirmraster, geneigt
  const BW = Math.ceil((W - 2 * SX) / Z) + 4, BH = 86, x0 = SX - 6, y0 = OBEN - 4, [B, b] = flaeche("schirmB", BW, BH); b.fillStyle = "#8a4f38"; b.fillRect(0, 0, BW, BH);
  b.save(); b.translate(Math.round((M - x0) / Z), Math.round((156 - y0) / Z + ab * 4)); b.rotate(k * KIPP); b.translate(-AX, -AY + 10); b.drawImage(A, 0, 0); b.restore();
  const v = Math.max(gr, du); if (v > 0) { b.globalAlpha = v; b.globalCompositeOperation = "color"; b.fillStyle = "#86c24a"; b.fillRect(0, 0, BW, BH); b.globalCompositeOperation = "multiply"; b.fillStyle = du > gr ? "#8fae7c" : "#c4dca6"; b.fillRect(0, 0, BW, BH); b.globalCompositeOperation = "source-over"; b.globalAlpha = 1; }
  b.drawImage(pixU("bat8" + (Math.sin(t * 5) > -0.4 ? 1 : 0), 26, 15, p => { p(1, 1, 20, 12, "#fffbe0"); p(21, 4, 3, 6, "#fffbe0"); p(1, 1, 20, 1, "#ffffff"); p(3, 3, 16, 8, "#2b5a4c"); if (Math.sin(t * 5) > -0.4) { p(4, 4, 4, 6, "#f2502f"); p(4, 4, 4, 1, "#ff9a78"); } }, UM), 8, 8 + Math.round(ab * 9));
  return { B, x0, y0, BW, BH };
}

// ---------- Konsole, Decke, Teddy ----------
const seite = (c, d, fn) => { c.save(); if (d > 0) { c.translate(W, 0); c.scale(-1, 1); } fn(); c.restore(); };
const GO = -204, GU = 316;                                            // Gehäuse oben und unten
const gehaeuse = (d = 0) => q => q.roundRect(30, GO + d, W - 60, GU - GO, [150, 150, 96, 96]);
/** Rasen als Stück Pixelwelt, das aus dem Schirm auf die Decke quillt: bröckelige Ränder, dicke Vorderkante aus Erde */
const VORNE = 700;
function rasenbild(b) {
  const zei = []; for (let y = FT - 8, h = 11; y < VORNE; y += h, h *= 1.07) zei.push([y, Math.min(h, VORNE - y)]);
  const Zu = rng(17), rand = zei.map(([y], i) => [at3(-60 + Math.round(Zu(-1.6, 1.6)) * 22, y), at3(W + 60 + Math.round(Zu(-1.6, 1.6)) * 22, y)]), n = zei.length - 1, x0 = rand[n][0], x1 = rand[n][1];
  const zacken = []; for (let x = x0; x < x1; x += 34) zacken.push([x, 34 + Math.round(Zu() * 3) * 12]);
  b.fillStyle = INK; zei.forEach(([y, h], i) => b.fillRect(rand[i][0] - 7, y - (i ? 0 : 7), rand[i][1] - rand[i][0] + 14, h + 1)); zacken.forEach(([x, h]) => b.fillRect(x - 7, VORNE, 48, h + 7));
  zei.forEach(([y, h], i) => {
    const m = y + h / 2, br = 154 * tiefe(m), [l, r] = rand[i]; b.save(); b.beginPath(); b.rect(l, y, r - l, h + 1); b.clip();
    for (let k = Math.floor((l - M) / br) - 1; k < (r - M) / br + 1; k++) { const g = (k + 400) % 2; b.fillStyle = g ? "#6fb04a" : "#86c457"; b.fillRect(Math.round(M + k * br), y, br + 1.5, h + 1); if (i % 2) { b.fillStyle = g ? "#69a946" : "#7fbe52"; b.fillRect(Math.round(M + k * br), y, br + 1.5, h + 1); } } b.restore();
  });
  for (let i = 0; i < 90; i++) { const j = Math.floor(Zu() * zei.length), [y, h] = zei[j], s = tiefe(y), x = mix(rand[j][0] + 20, rand[j][1] - 40, Zu()); b.fillStyle = i % 3 ? "#5f9f43" : "#a5da6a"; b.fillRect(x, y, 9 * s, h); b.fillRect(x + 11 * s, y + h * 0.3, 8 * s, h * 0.7); b.fillRect(x - 9 * s, y + h * 0.4, 8 * s, h * 0.6); }
  const lx = (x, y0, y1) => zei.forEach(([y, h]) => { if (y >= y0 && y < y1) b.fillRect(Math.round(at3(x, y + h / 2) / 5) * 5 - 5 * tiefe(y), y, 10 * tiefe(y), h + 1); }), ly = (y, a, e, h = 7) => b.fillRect(at3(a, y), y, at3(e, y) - at3(a, y), h);
  b.fillStyle = "#f4f7c8"; ly(FT + 8, 112, W - 112, 6); lx(M, FT + 8, VORNE - 8); for (const s of [0, 1]) { const X = x => (s ? W - x : x); lx(X(112), FT + 8, VORNE); lx(X(330), 400, VORNE); b.fillRect(Math.min(at3(X(112), 400), at3(X(330), 400)), 398, Math.abs(at3(X(330), 400) - at3(X(112), 400)) + 8, 7); }
  for (let a = 0; a < 72; a++) { const w = a / 72 * TAU, y = 560 + Math.sin(w) * 92, x = M + Math.cos(w) * 205; b.fillRect(Math.round(x / 10) * 10 - 6, Math.round(y / 8) * 8 - 4, 13, 9); } b.fillRect(M - 14, 552, 28, 14);
  zacken.forEach(([x, h], i) => { b.fillStyle = "#8a4f38"; b.fillRect(x, VORNE, 35, h); b.fillStyle = i % 2 ? "#a8683f" : "#9b5c3b"; b.fillRect(x + 2, VORNE + 12, 30, 12); b.fillStyle = "#c98d58"; b.fillRect(x + 2, VORNE + 12, 30, 3); b.fillStyle = "#3c7f42"; b.fillRect(x, VORNE, 35, 9); b.fillStyle = "#c9ea73"; b.fillRect(x, VORNE - 5, 35, 5); });
  // lose Klötze am Rand
  for (const [x, y, g, f] of [[-96, 470, 20, "#86c457"], [-120, 560, 26, "#6fb04a"], [W + 92, 440, 20, "#86c457"], [W + 118, 590, 28, "#8a4f38"], [-70, 392, 14, "#a5da6a"], [W + 74, 366, 14, "#6fb04a"]]) { const X = at3(x, y); b.fillStyle = INK; b.fillRect(X - 5, y - 5, g + 10, g + 10); b.fillStyle = f; b.fillRect(X, y, g, g); b.fillStyle = "rgba(255,255,200,.45)"; b.fillRect(X, y, g, 4); }
}
const RKIPP = 0.05, RSCHER = 0.1, neige = (c, k) => { c.translate(M, 560); c.transform(1, 0, k * RSCHER, 1, 0, 0); c.rotate(k * RKIPP); c.translate(-M, -560); };
/** Teddykopf, Mitte 0,0. blick: Augen [x, y] je -1..1; li: von welcher Seite das Lampenlicht kommt */
const TF = "#cd8549", TH = "#e8a565", TD = "#97572f", TB = "#f8dfb2";
function teddykopf(c, blick, li = -1, weit = 0) {
  for (const s of [-1, 1]) { const o = ell(s * 80, -72, 41); shape(c, o, TF, INK, 9); kante(c, o, li * -9, 7, li === s ? TH : TD); shape(c, ell(s * 80, -68, 22), TB, null); inside(c, ell(s * 80, -68, 22), () => { c.fillStyle = "rgba(150,80,50,.35)"; c.fillRect(s * 80 - 30, -92, 60, 14); }); }
  const k = ell(0, 0, 118, 102); shape(c, k, TF, INK, 9); inside(c, k, () => { c.fillStyle = "rgba(110,52,40,.42)"; c.beginPath(); c.rect(-200, -200, 400, 400); c.ellipse(li * 34, -14, 112, 104, 0, 0, TAU); c.fill("evenodd"); }); kante(c, k, li * -10, 8, TH);
  c.beginPath(); for (const [x, y, a] of [[-70, 52, 0.4], [-88, 10, 0.2], [84, 44, -0.4], [70, -58, 0.9], [-58, -66, -0.9]]) { c.moveTo(x, y); c.lineTo(x + 12 * Math.sin(a), y + 13); } strich(c, 4, TD);
  c.beginPath(); c.moveTo(-4, -98); c.quadraticCurveTo(6, -70, 0, -44); for (const y of [-84, -66]) { c.moveTo(-10, y); c.lineTo(13, y + 2); } strich(c, 4, TD);
  const m = ell(li * -14 * -1 * 0 + 0, 34, 53, 42); shape(c, m, TB, INK, 6); kante(c, m, li * 8, -9, "#dcb887"); shape(c, ell(0, 10, 20, 15), INK, null); shape(c, ell(li * 6, 5, 7, 4.5), "#fff", null); c.beginPath(); c.moveTo(0, 24); c.lineTo(0, 38); c.moveTo(-17, 44); c.quadraticCurveTo(-8, 54, 0, 40); c.quadraticCurveTo(8, 54, 17, 44); strich(c, 5, INK);
  for (const s of [-1, 1]) { const x = s * 48, y = -20, g = 1 + weit * 0.18; shape(c, ell(x, y, 19 * g, 21 * g), "#fffaf0", INK, 5); c.fillStyle = INK; c.beginPath(); c.arc(x + blick[0] * 7, y + blick[1] * 8, 12, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + blick[0] * 7 + li * 4, y + blick[1] * 8 - 5, 4.4, 0, TAU); c.fill(); }
  c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 64, -56 - weit * 8); c.quadraticCurveTo(s * 48, -64 - weit * 10, s * 32, -52 - weit * 12); } strich(c, 7, TD);
}
/** Pfote am Arm von a nach b, Knick bei m */
function arm(c, a, m, b, w = 44, li = -1) { const p = () => { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); }; p(); strich(c, w + 16, INK); p(); strich(c, w, TF); c.save(); c.translate(li * w * 0.16, -w * 0.18); p(); strich(c, w * 0.34, TH); c.restore(); const h = ell(b[0], b[1], w * 0.62, w * 0.56); shape(c, h, TF, INK, 8); kante(c, h, -li * 7, 6, TH); c.beginPath(); for (const x of [-0.18, 0.18]) { c.moveTo(b[0] + x * w, b[1] + w * 0.22); c.lineTo(b[0] + x * w * 1.1, b[1] + w * 0.5); } strich(c, 4, TD); }
/** Türspalt: Loch in der Decke, dahinter Flur mit Licht. da 0..1: Pantoffeln kommen von rechts vor die Tür; auf 0..1: Tür geht auf */
function tuerspalt(c, x, y, g, da, t, auf = 0) {
  at(c, x, y, -0.06, g, () => {
    const p = q => { q.moveTo(-86, 74); q.bezierCurveTo(-92, 4, -52, -58, 4, -84); q.bezierCurveTo(56, -54, 88, 8, 84, 74); q.quadraticCurveTo(0, 92, -86, 74); q.closePath(); };
    schlag(c, p, -8, 10, 0.5); shape(c, p, "#100d30", INK, 10); inside(c, p, () => {
      c.fillStyle = lin(c, -80, 30, [[0, "#191745"], [1, "#2c2a66"]]); c.fillRect(-100, -100, 200, 134); const T = box(-46, -110, 92, 146, 2); shape(c, T, "#453f86", INK, 5); kante(c, T, -5, 0, "#5e58a8"); for (const Y of [-62, -8]) for (const X of [-34, 5]) shape(c, box(X, Y, 28, 40, 3), "#38336f", "#262255", 3); if (auf) { c.fillStyle = "#fff0a8"; c.fillRect(-46, -110, 40 * auf, 146); } shape(c, ell(33, -14, 6), GELB, INK, 3);
      glow(c, 0, 36, 110, "255,206,104", 0.7 + 0.3 * da, 0.7); c.fillStyle = "#fff3b6"; c.fillRect(-46, 26, 92, 12); c.fillStyle = lin(c, 38, 90, [[0, "rgba(255,220,120,.85)"], [1, "rgba(255,190,90,.15)"]]); c.beginPath(); c.moveTo(-46, 38); c.lineTo(46, 38); c.lineTo(84, 92); c.lineTo(-84, 92); c.fill();
      if (da > 0.02) for (const s of [-1, 1]) { const geht = da > 0.98 ? 0 : 1, o = s * 17 + (1 - da) * 120 + geht * Math.sin(da * 16 + s * 1.57) * 9, hu = geht * Math.max(0, Math.sin(da * 16 + s * 1.57)) * 6; c.fillStyle = "#1a1440"; c.beginPath(); c.moveTo(o - 14, 38 - hu); c.quadraticCurveTo(o - 15, 20 - hu, o, 19 - hu); c.quadraticCurveTo(o + 15, 20 - hu, o + 14, 38 - hu); c.fill(); c.beginPath(); c.arc(o, 20 - hu, 6, 0, TAU); c.fill(); c.fillStyle = "rgba(26,20,64,.7)"; c.beginPath(); c.moveTo(o - 14, 40); c.lineTo(o + 14, 40); c.lineTo(o * 1.6 + 20, 94); c.lineTo(o * 1.6 - 22, 94); c.fill(); }
    });
    c.beginPath(); c.moveTo(-90, 80); c.bezierCurveTo(-96, 2, -54, -62, 4, -90); c.bezierCurveTo(60, -60, 94, 4, 88, 80); strich(c, 21, INK); strich(c, 12, "#5468cf"); c.beginPath(); c.moveTo(-88, 50); c.bezierCurveTo(-84, 0, -50, -58, 4, -88); strich(c, 4, "#8ea0f2");
    c.beginPath(); for (let i = 0; i < 6; i++) { const a = 2.75 + i * 0.44; c.moveTo(4 + Math.cos(a) * 96, 6 + Math.sin(a) * 92); c.lineTo(4 + Math.cos(a) * 116, 6 + Math.sin(a) * 112); } strich(c, 5, "#131a52");
  });
}
const KNOTEN = [[-60, -120, 18, 0.2], [-140, 40, 15, -0.3], [-60, 260, 14, 0.5], [172, -238, 13, 0.4], [252, -232, 15, -0.2], [392, -244, 12, 0.1], [520, -234, 15, 0.6], [1236, -240, 13, 0.3], [1450, -238, 16, 0], [1540, -226, 11, 0.4], [16, 372, 16, 0.2], [70, 352, 11, -0.4], [-90, 430, 17, 0.3], [W - 18, 372, 16, 0.5], [W + 80, 420, 18, -0.2], [W + 60, 180, 15, 0.2], [W + 130, 10, 17, 0.4], [-180, 180, 18, 0], [W + 170, 300, 13, 0], [-30, 620, 15, 0.4], [W + 30, 620, 15, 0.1], [14, 40, 11, 0.3], [W - 14, 100, 11, 0.3]];
/** Torjubel läuft: Zeit seit dem Tor, sonst -1 */
const jubel = s => (SZ && s.st && s.st.ph === "goal" ? SZ.t : -1);
/** Breites Handybild zeigt weniger nach oben: Tür, Teddy und Lampe rücken nach unten, die Knöpfe weichen aus */
const tiefer = c => clamp(990 - W / (c.canvas.width / c.canvas.height), 0, 190) * 0.82;
const lampe = c => [W - 246, -92 + tiefer(c)];
const arena = {
  bg(b, R) { b.fillStyle = NACHT; b.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); },
  mid(c, s) {
    const TS = tiefer(c), KS = TS * 0.52, LAMPE = lampe(c), t = s.t, J = jubel(s), tj = J >= 0, k = tj ? 0 : kippung(t), dr = tj ? 0 : druck(t), ad = tj ? 0 : aDruck(t), du = tj ? 0 : dunkel(t), da = tj ? smooth((J - 0.2) / 0.5) : schritte(t), bl = s.view?.b || { x: M, y: BA }, bx = bl.x, x0 = Math.min(s.x0 ?? 0, 0) - 40, x1 = W - x0;
    const hang = tj ? smooth((J - 0.12) / 0.05) * (1 - smooth((J - 0.92) / 0.05)) : 0, hell = tj ? smooth((J - 0.95) / 0.12) : 0, licht = 1 - Math.max(du, hang * 0.6);
    c.lineJoin = c.lineCap = "round";
    // ---- Decke hinter allem
    K.blit(c, K.layer("bd-decke", -520, -420, W + 520, 860, b => {
      faltentuch(b, M, -900, -1.25, 1.25, 30, 5); b.fillStyle = lin(b, 300, 800, [[0, "rgba(8,8,40,0)"], [1, "rgba(8,8,40,.65)"]]); b.fillRect(-520, 300, W + 1040, 600);
      KNOTEN.forEach(([x, y, r, a]) => nahtstern(b, x, y, r, a)); flicken(b, -150, 330, 1, 0.2); flicken(b, W + 190, -120, 1, -0.25); flicken(b, 356, -238, 0.55, 0.1);
      glow(b, W - 40, -160, 460, "255,190,100", 0.42);
    }, 0.8));
    // ---- Gehäuse mit Dicke, Kantenlicht und Schatten auf der Decke
    K.blit(c, K.layer("bd-gehaeuse", -80, -330, W + 80, 420, b => {
      const g = gehaeuse(), unten = gehaeuse(26); b.save(); b.beginPath(); b.rect(-300, -400, W + 600, 1200); b.clip(); for (const [d, a] of [[62, 0.2], [44, 0.25], [30, 0.3]]) schlag(b, g, -d * 0.7, d, a); b.restore();
      for (const x of [150, W - 330]) { const p = q => q.roundRect(x, GO - 22, 180, 50, [26, 26, 4, 4]); shape(b, p, "#7d8099", INK, 7); kante(b, p, -4, 9, "#b9bccf"); }
      shape(b, unten, "#6c1326", INK, 9); shape(b, g, lin(b, GO, GU, [[0, "#f0573d"], [0.35, "#dc3d2f"], [1, "#a3222b"]]), INK, 8);
      inside(b, g, () => { b.fillStyle = linX(b, 30, W - 30, [[0, "rgba(26,10,84,.74)"], [0.15, "rgba(30,10,80,.3)"], [0.5, "rgba(30,10,80,.3)"], [0.84, "rgba(60,10,70,.12)"], [0.93, "rgba(255,180,80,.12)"], [1, "rgba(40,10,80,.4)"]]); b.fillRect(0, GO, W, 560); b.fillStyle = lin(b, GU - 210, GU, [[0, "rgba(26,8,64,0)"], [1, "rgba(26,8,64,.62)"]]); b.fillRect(0, GU - 210, W, 220); for (const s of [0, 1]) { const x = s ? W - SX + 34 : SX - 34; b.globalCompositeOperation = "screen"; b.fillStyle = linX(b, x, x + (s ? 96 : -96), [[0, "rgba(190,220,90,.5)"], [0.4, "rgba(190,200,80,.17)"], [1, "rgba(190,200,80,0)"]]); b.fillRect(s ? x : x - 96, OBEN - 20, 96, 600); b.globalCompositeOperation = "source-over"; } });
      kante(b, g, -7, 9, "#ff9474"); kante(b, g, -2, 4, "#ffd0b0"); b.beginPath(); b.roundRect(50, GO + 20, W - 100, GU - GO - 40, [132, 132, 80, 80]); strich(b, 4, "rgba(110,16,36,.45)");
      for (const [x, y] of [[84, 214], [W - 84, 214], [214, -160]]) { shape(b, ell(x, y, 11), "#8d1a27", INK, 4); b.beginPath(); b.moveTo(x - 6, y - 5); b.lineTo(x + 6, y + 5); strich(b, 4, INK); }
      // Lautsprecher, Schrammen, Aufkleber
      b.beginPath(); for (let i = 0; i < 5; i++) { b.moveTo(150 + i * 25, 284); b.lineTo(172 + i * 25, 236); } strich(b, 13, "#5d1026"); b.save(); b.translate(-2, 3); b.beginPath(); for (let i = 0; i < 5; i++) { b.moveTo(150 + i * 25, 284); b.lineTo(172 + i * 25, 236); } strich(b, 6, "#2f0a22"); b.restore();
      b.beginPath(); for (const [x, y, u, v] of [[98, -88, 26, 12], [112, -98, 18, 9], [W - 172, 262, 30, -10]]) { b.moveTo(x, y); b.lineTo(x + u, y + v); } strich(b, 4, "rgba(255,200,170,.55)");
      at(b, 236, -98, -0.16, 1, () => { sternchen(b, -2, 5, 30, 0, "rgba(60,8,30,.5)"); b.beginPath(); star(0, 0, 15, 30, 5, -1.57)(b); strich(b, 11, "#fff8e6"); sternchen(b, 0, 0, 29, 0, "#4f6ad4"); sternchen(b, 4, -3, 14, 0, "#8ea6f6"); });
      // Einfassung des Schirms
      const e = q => { q.moveTo(SX - 34, GU + 40); q.lineTo(SX - 34, OBEN + 4); q.quadraticCurveTo(SX - 34, OBEN - 34, SX + 10, OBEN - 34); q.lineTo(W - SX - 10, OBEN - 34); q.quadraticCurveTo(W - SX + 34, OBEN - 34, W - SX + 34, OBEN + 4); q.lineTo(W - SX + 34, GU + 40); q.closePath(); }; shape(b, e, "#262250", INK, 8); kante(b, e, 6, -6, "#3f3b7c"); kante(b, e, 2, 0, "#6f6ab8");
      b.fillStyle = "#c93c33"; b.fillRect(SX + 60, OBEN - 23, 300, 5); b.fillStyle = "#4f6ad4"; b.fillRect(SX + 60, OBEN - 14, 300, 5); b.fillStyle = "#c93c33"; b.fillRect(W - SX - 360, OBEN - 23, 300, 5); b.fillStyle = "#4f6ad4"; b.fillRect(W - SX - 360, OBEN - 14, 300, 5);
    }, 1));
    // ---- Modul steckt oben, die Wollmaus wohnt im Schlitz
    const nies = tj ? 0 : Math.max(puls(takt(t), 0.82, 0.95, 0.06), puls(takt(t), 4.3, 4.45, 0.07)), guckt = tj ? smooth((J - 0.15) / 0.2) * 0 : 1 - du * 0.75;
    if (!tj) at(c, 1222, GO - 2 + (1 - guckt) * 40 - nies * 8, -0.1, 1, () => { c.save(); c.beginPath(); c.rect(-90, -160, 180, 166); c.clip(); wollmaus(c, 23, t, false); c.restore(); }); if (nies > 0) for (let i = 0; i < 7; i++) { const u = streu(i + 4), g = 8 + u[1] * 9; c.fillStyle = INK; c.fillRect(1212 - 40 - u[0] * 90 * nies - 3, GO - 30 - u[1] * 40 * nies - 3, g + 6, g + 6); c.fillStyle = STB[2]; c.fillRect(1212 - 40 - u[0] * 90 * nies, GO - 30 - u[1] * 40 * nies, g, g); }
    if (!tj || J < 0.05) { const p = q => q.roundRect(1256, GO - 58, 190, 66, [14, 14, 0, 0]); shape(c, p, lin(c, GO - 58, GO + 8, [[0, "#c9ccda"], [0.4, "#a4a8bc"], [1, "#6a6d88"]]), INK, 7); kante(c, p, -5, 7, "#eceef6"); const l = box(1300, GO - 44, 102, 60, 8); shape(c, l, CREME, INK, 4); inside(c, l, () => { c.fillStyle = "#7dbd4c"; c.fillRect(1290, GO - 20, 120, 40); c.fillStyle = ROT; c.fillRect(1290, GO - 46, 120, 14); }); maleBall(c, 1351, GO - 14, 15, 0); }
    { const p = box(1208, GO - 4, 262, 16, 7); shape(c, p, "#3a0d22", INK, 5); }
    // ---- Schirm
    const sch = q => { q.moveTo(SX, FT + 60); q.lineTo(SX, OBEN + 36); q.quadraticCurveTo(SX, OBEN, SX + 36, OBEN); q.lineTo(W - SX - 36, OBEN); q.quadraticCurveTo(W - SX, OBEN, W - SX, OBEN + 36); q.lineTo(W - SX, FT + 60); q.closePath(); }, bi = schirmbild(t, k, du, tj ? W : bx, { gr: hang, hell, ruhe: tj, ab: TS / 143 });
    inside(c, sch, () => {
      klotz(c, bi.B, bi.x0, bi.y0, Z); c.fillStyle = "rgba(20,60,70,.07)"; for (let y = OBEN; y < FT + 50; y += Z) c.fillRect(SX, y, W - 2 * SX, 1.6);
      // Schatten der Einfassung, Glas mit Spiegelung
      c.fillStyle = lin(c, OBEN, OBEN + 30, [[0, "rgba(12,24,50,.5)"], [1, "rgba(12,24,50,0)"]]); c.fillRect(SX, OBEN, W - 2 * SX, 30); c.fillStyle = linX(c, W - SX, W - SX - 34, [[0, "rgba(12,24,50,.45)"], [1, "rgba(12,24,50,0)"]]); c.fillRect(W - SX - 34, OBEN, 34, 520);
      mitMisch(c, "screen", () => { c.fillStyle = `rgba(255,255,240,${0.13 * licht})`; c.beginPath(); c.moveTo(1290, OBEN); c.lineTo(1400, OBEN); c.lineTo(1180, 340); c.lineTo(1070, 340); c.moveTo(1430, OBEN); c.lineTo(W - SX, OBEN); c.lineTo(W - SX, OBEN + 4); c.lineTo(1240, 340); c.lineTo(1210, 340); c.fill(); });
    });
    c.beginPath(); c.moveTo(SX, FT); c.lineTo(SX, OBEN + 36); c.quadraticCurveTo(SX, OBEN, SX + 36, OBEN); c.lineTo(W - SX - 36, OBEN); c.quadraticCurveTo(W - SX, OBEN, W - SX, OBEN + 36); c.lineTo(W - SX, FT); strich(c, 7, INK);
    // ---- Rasen quillt aus dem Schirm auf die Decke
    c.save(); neige(c, k); K.blit(c, K.layer("bd-rasen", -330, FT - 24, W + 330, 850, rasenbild, 1)); c.restore();
    c.save(); c.save(); neige(c, k); c.beginPath(); c.moveTo(at3(-70, FT - 8), FT - 8); c.lineTo(at3(W + 70, FT - 8), FT - 8); c.lineTo(at3(W + 90, VORNE), VORNE); c.lineTo(at3(W + 90, VORNE), 850); c.lineTo(at3(-90, VORNE), 850); c.lineTo(at3(-90, VORNE), VORNE); c.closePath(); c.restore(); c.clip();
    mitMisch(c, "screen", () => { c.fillStyle = lin(c, FT - 10, 560, [[0, `rgba(230,240,130,${0.4 + hell * 0.2})`], [1, "rgba(200,240,120,0)"]]); c.beginPath(); c.moveTo(SX, FT - 30); c.lineTo(W - SX, FT - 30); c.lineTo(W - 150, 560); c.lineTo(150, 560); c.fill(); });
    mitMisch(c, "multiply", () => { const g = c.createRadialGradient(M, 440, 300, M, 440, 1050); g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, "#c4d4e6"); g.addColorStop(0.75, "#6a78bd"); g.addColorStop(1, "#353a86"); c.globalAlpha = 0.9; c.fillStyle = g; c.fillRect(x0 - 60, FT - 80, x1 - x0 + 120, 620); c.globalAlpha = 1; for (const d of [-1, 1]) seite(c, d, () => { c.fillStyle = lin(c, FT - 10, FT + 84, [[0, "rgba(40,34,110,.8)"], [1, "rgba(40,34,110,0)"]]); c.beginPath(); c.moveTo(x0, FT - 80); c.lineTo(SX, FT - 80); c.lineTo(SX, FT - 20); c.lineTo(SX - 50, FT + 84); c.lineTo(x0, FT + 84); c.fill(); }); }); c.restore();
    // ---- Knöpfe
    const KX = 166, KY = 54 + KS * 1.12, R1 = 80; schlag(c, ell(KX, KY, R1 * 1.3), -4, 6, 0.25); kreuz(c, KX, KY, R1, dr, 7);
    if (Math.abs(dr) > 0.3) { const d = Math.sign(dr), b = R1 * 0.36, a = Math.min(1, Math.abs(dr)); c.save(); c.globalAlpha = a; glow(c, KX + d * R1 * 0.68, KY, 100, "255,236,120", 0.95); shape(c, q => { q.moveTo(KX + d * R1 * 0.28, KY - b); q.lineTo(KX + d * R1, KY - b * 1.1); q.lineTo(KX + d * R1, KY + b * 1.1); q.lineTo(KX + d * R1 * 0.28, KY + b); q.closePath(); }, "#fffbd0", INK, 7); c.beginPath(); c.moveTo(KX + d * R1 * 0.86, KY); c.lineTo(KX + d * R1 * 0.5, KY - 20); c.lineTo(KX + d * R1 * 0.5, KY + 20); c.fillStyle = "#e8781a"; c.fill(); c.restore(); }
    const AK = [W - 120, 66 + KS], BK = [W - 206, 142 + KS]; for (const [[x, y], q, z] of [[AK, ad, 0], [BK, 0, 1]]) { knopf(c, x, y, 38, q, 7); c.save(); c.translate(x, y + q * 5); c.beginPath(); if (z) { c.moveTo(-7, -11); c.lineTo(-7, 11); c.lineTo(3, 11); c.quadraticCurveTo(12, 5, 3, 0); c.quadraticCurveTo(11, -6, 3, -11); c.closePath(); c.moveTo(-7, 0); c.lineTo(3, 0); } else { c.moveTo(-10, 12); c.lineTo(0, -12); c.lineTo(10, 12); c.moveTo(-6, 4); c.lineTo(6, 4); } strich(c, 5, "#c8a56c"); c.restore(); }
    { const an = 0.55 + 0.45 * Math.sin(t * TAU * 0.8); glow(c, SX - 17, 40, 34, "255,80,60", an * 0.9); shape(c, ell(SX - 17, 40, 8), an > 0.4 ? "#ff6a4d" : "#8d1a27", INK, 4); }
    // ---- Tür, Teddy mit Lampe
    tuerspalt(c, 66, -178 + TS, 0.98 - TS * 0.0006 + 0.12 * da, da, t, tj ? hell * 0.8 : 0);
    const zi = tj ? [bx, G] : [bx, G], w0 = Math.atan2(zi[1] - LAMPE[1], zi[0] - LAMPE[0]), an = licht > 0.5;
    arm(c, [W - 60, -120 + TS], [W - 130, -34 + TS], [LAMPE[0] + 74, LAMPE[1] + 6], 42);
    if (licht > 0.02) { // Lichtkegel folgt dem Ball
      c.save(); c.globalAlpha = licht; mitMisch(c, "screen", () => { const n = [-Math.sin(w0), Math.cos(w0)], z = [zi[0], G + 8]; c.beginPath(); c.moveTo(LAMPE[0] + n[0] * 26, LAMPE[1] + n[1] * 26); c.lineTo(z[0] - 190, z[1]); c.ellipse(z[0], z[1], 190, 40, 0, Math.PI, 0, true); c.lineTo(LAMPE[0] - n[0] * 26, LAMPE[1] - n[1] * 26); c.closePath(); const g = c.createLinearGradient(LAMPE[0], LAMPE[1], z[0], z[1]); g.addColorStop(0, "rgba(255,226,140,.6)"); g.addColorStop(0.2, "rgba(255,214,120,.17)"); g.addColorStop(0.6, "rgba(255,214,120,.09)"); g.addColorStop(1, "rgba(255,214,120,.14)"); c.fillStyle = g; c.fill(); });
      mitMisch(c, "soft-light", () => { for (const [a, b] of [[300, 0.35], [205, 0.75]]) { c.fillStyle = `rgba(255,246,190,${b})`; c.beginPath(); c.ellipse(zi[0], G + 8, a, a * 0.23, 0, 0, TAU); c.fill(); } }); mitMisch(c, "screen", () => { c.fillStyle = "rgba(255,220,120,.2)"; c.beginPath(); c.ellipse(zi[0], G + 8, 205, 47, 0, 0, TAU); c.fill(); }); c.restore();
    }
    at(c, ...LAMPE, w0, 0.72, () => { taschenlampe(c, 1, an); }); if (an) glow(c, ...LAMPE, 74, "255,246,190", 0.85 * licht);
    { const h = ell(LAMPE[0] - Math.cos(w0) * 86, LAMPE[1] - Math.sin(w0) * 86, 27, 25); shape(c, h, TF, INK, 7); kante(c, h, 6, 5, TH); }
    at(c, W + 40, -196 + TS, 0.5, 1, () => { const p = ell(0, 0, 120, 78); shape(c, p, TF, INK, 9); kante(c, p, 10, 10, TH); });
    { const nach = [clamp((bx - W + 100) / 700, -1, 0.3), 0.75], tu = [-1, -0.15], b = [mix(nach[0], tu[0], da), mix(nach[1], tu[1], da)]; at(c, W - 82, -172 + TS, 0.1 - k * 0.12 + (ad > 0.5 ? 0.03 : 0), 0.6, () => { teddykopf(c, b, -1, da); if (da > 0.02) arm(c, [120, 150], [60, 130], [mix(110, 4, da), mix(170, 56, da)], 50); }); }
    if (da < 0.98) { c.save(); c.globalAlpha = 1; arm(c, [W + 20, -110 + TS], [W - 30, -70 + TS], [W - 40, mix(-84, -40, da) + TS], 40); c.restore(); }
    // ---- Daumen mit Schlagschatten
    const li = Math.max(0, -dr), re = Math.max(0, dr), lx = mix(mix(74, KX - R1 * 0.78, li), KX + R1 * 0.7, re), ly = mix(mix(206 + KS * 0.8, KY + 60, li), KY + 64, re), rx = mix(W - 106, W - 128, ad), ry = mix(172, 112, ad) + KS;
    const lth = f => at(c, lx, ly, Math.PI - 0.95, 0.8, () => { c.save(); c.scale(1, -1); f(); c.restore(); }), rth = f => at(c, rx, ry, 0.5, 0.74, f);
    c.save(); inside(c, gehaeuse(), () => { c.save(); c.translate(-22, 26 - li * 8); c.globalAlpha = 0.42; lth(() => daumenschatten(c)); c.restore(); c.save(); c.translate(-26, 24 - ad * 12); c.globalAlpha = 0.42; rth(() => daumenschatten(c)); c.restore(); }); c.restore();
    lth(() => daumen(c, "#e2a071", false, 1)); rth(() => daumen(c, "#e2a071", true, 0.7));
    const blitz = (X, Y, a0, a) => { if (a < 0.1) return; c.save(); c.globalAlpha = a; c.beginPath(); for (const q of [-0.45, 0, 0.45]) { const w = a0 + q; c.moveTo(X + Math.cos(w) * 70, Y + Math.sin(w) * 70); c.lineTo(X + Math.cos(w) * (70 + 34 * a), Y + Math.sin(w) * (70 + 34 * a)); } strich(c, 17, INK); strich(c, 8, GELB); c.restore(); };
    blitz(KX - 58, KY + 6, -1.9, li); blitz(KX + 58, KY + 6, -1.2, re); blitz(AK[0], AK[1], -1.7, ad);
    if (du > 0) { // Licht aus: nur der Schirm leuchtet noch
      c.save(); c.globalAlpha = du; c.save(); c.beginPath(); c.rect(x0 - 40, -340, x1 - x0 + 80, FT - 8 + 340); c.moveTo(SX, FT - 8); c.lineTo(SX, OBEN + 36); c.quadraticCurveTo(SX, OBEN, SX + 36, OBEN); c.lineTo(W - SX - 36, OBEN); c.quadraticCurveTo(W - SX, OBEN, W - SX, OBEN + 36); c.lineTo(W - SX, FT - 8); c.closePath(); c.moveTo(-14, -110 + TS); c.bezierCurveTo(-20, -190 + TS, 20, -250 + TS, 70, -268 + TS); c.bezierCurveTo(124, -246 + TS, 158, -184 + TS, 152, -104 + TS); c.closePath(); c.clip("evenodd"); c.fillStyle = "rgba(10,13,54,.7)"; c.fillRect(x0 - 40, -340, x1 - x0 + 80, 700); c.restore();
      { const g = c.createRadialGradient(M, FT - 10, 60, M, FT - 10, 900); g.addColorStop(0, "rgba(10,20,54,.12)"); g.addColorStop(0.4, "rgba(10,18,54,.5)"); g.addColorStop(1, "rgba(10,13,54,.82)"); c.fillStyle = g; c.fillRect(x0 - 40, FT - 8, x1 - x0 + 80, 600); }
      mitMisch(c, "screen", () => { c.fillStyle = lin(c, FT - 10, 660, [[0, "rgba(170,230,90,.5)"], [1, "rgba(150,220,90,.06)"]]); c.beginPath(); c.moveTo(SX, FT - 8); c.lineTo(W - SX, FT - 8); c.lineTo(W - 90, 700); c.lineTo(90, 700); c.fill(); c.lineWidth = 26; c.strokeStyle = "rgba(150,220,90,.28)"; c.beginPath(); c.moveTo(SX - 20, FT - 8); c.lineTo(SX - 20, OBEN - 18); c.lineTo(W - SX + 20, OBEN - 18); c.lineTo(W - SX + 20, FT - 8); c.stroke(); glow(c, 66, -150 + TS, 200, "255,196,90", 0.35); }); for (const x of [-29, 29]) { c.fillStyle = "#fff"; c.beginPath(); c.arc(W - 82 + x, -182 + TS + x * 0.1, 13, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(W - 88 + x, -183 + TS + x * 0.1, 7, 0, TAU); c.fill(); } c.restore();
    }
    if (hell > 0) mitMisch(c, "screen", () => { c.fillStyle = `rgba(255,236,150,${0.05 * hell})`; c.fillRect(x0, -340, x1 - x0, 1200); });
  },
};
const kruemel = (c, x, y, g, a) => at(c, x, y, a, 1, () => { const p = q => { q.moveTo(-g, -g * 0.4); q.lineTo(-g * 0.1, -g); q.lineTo(g, -g * 0.2); q.lineTo(g * 0.5, g * 0.8); q.lineTo(-g * 0.7, g * 0.6); q.closePath(); }; shape(c, p, "#dca052", INK, 4); kante(c, p, -g * 0.2, g * 0.3, "#f8cf86"); });
function hintenA(c, s) {
  const t = s.t, k = kippung(t), h = Math.abs(k), d = Math.sign(k) || 1, w = weg(t), du = dunkel(t);
  for (const p of s.p) { p.slide = h > 0.3 && p.y > G - 60 ? 0.2 : 0; p.slideDir = -d; }   // beide Köpfe kippen deutlich in Rutschrichtung
  const v = druck(t), vh = Math.abs(v); if (vh > 0.05) { // Pfeile laufen über den Rasen, sobald der Daumen drückt
    const D = Math.sign(v), pf = pix("winkel8", 12, 13, p => { for (let j = 0; j < 11; j++) { p(1 + Math.abs(5 - j), j + 1, 5, 1, "#ffe98a"); p(Math.abs(5 - j) + 1, j + 1, 1, 1, "#fffbd8"); } });
    c.save(); neige(c, k); for (const X of [-330, 330]) for (let i = 0; i < 4; i++) { const u = (t * 1.1 + (3 - i) / 4) % 1, x = M + X - D * (i - 1.5) * 84; at(c, x, 452, 0, 1, () => { c.globalAlpha = vh * (0.25 + 0.6 * smooth(1 - Math.abs(u - 0.5) * 2)) * 0.9; c.transform(-D, 0, 0, 0.5, 0, 0); klotz(c, pf, -60, -65, 10); }); } c.restore();
  }
  // lange Schatten weg von der Lampe
  const LAMPE = lampe(c); for (const o of [...s.p.map(p => [p.x, 58, G - 54 - p.y]), [s.b.x, 28, BA - s.b.y]]) { const [x, r, hoch] = o, dx = clamp((x - LAMPE[0]) * 0.11, -130, 24) * (1 + Math.max(0, hoch) / 300), a = 0.34 * (1 - du * 0.6) * clamp(1 - hoch / 420, 0.25, 1); c.fillStyle = `rgba(14,18,70,${a})`; c.beginPath(); c.moveTo(x + r * 0.8, G + 4); c.quadraticCurveTo(x, G + 17, x - r * 0.2 + dx, G + 27); c.quadraticCurveTo(x + dx * 1.25 - r, G + 30, x + dx * 1.15 - r * 0.7, G + 14); c.quadraticCurveTo(x - r * 0.6, G - 6, x + r * 0.8, G + 4); c.fill(); }
  // Krümel, Keks und eine lose Batterie rutschen mit
  [[-560, 676, 11], [-20, 688, 12], [330, 690, 12], [690, 676, 13]].forEach(([x, y, g], i) => { const X = M + x + w * (90 + i * 14); if (h > 0.3) { c.fillStyle = "rgba(245,255,190,.75)"; for (const j of [0, 1]) c.fillRect(X - d * (24 + j * 26) - 9, y - 4 + j * 2, 18 - j * 6, 7 - j * 2); } kruemel(c, X, y, g, w * 3 + i); });
  { const X = M + 340 + w * 150; if (h > 0.3) { c.fillStyle = "rgba(245,255,190,.75)"; for (const [a, y, b] of [[48, 664, 46], [52, 682, 32], [46, 698, 42]]) c.fillRect(X - d * a - (d > 0 ? b : 0), y, b, 8); } K.schatten(c, X - 14, 44, 0.34, 706); at(c, X, 676, w * 1.4, 0.5, () => keks(c)); }
}
function vornA(c, s) {
  const t = s.t, k = kippung(t), du = dunkel(t), d = Math.sign(k), L = 1 - du;
  if (Math.abs(k) > 0.3) for (const p of s.p) if (p.y > G - 60) for (let i = 0; i < 7; i++) { // Bremsstaub in Klötzen
    const u = (t * 1.6 + i / 7) % 1, g = 25 - u * 13, x = p.x + d * (80 + u * 66), y = G + 8 - Math.sin(u * 2.2) * 40 * (0.4 + (i % 3) * 0.4); c.globalAlpha = 1 - u * 0.5; c.fillStyle = UM; c.fillRect(x - g / 2 - 4, y - g / 2 - 4, g + 8, g + 8); c.fillStyle = ["#fff6c8", "#a5da6a", "#c98d58"][i % 3]; c.fillRect(x - g / 2, y - g / 2, g, g);
  }
  c.globalAlpha = 1;
  // Staub schwebt im Lichtkegel
  const LAMPE = lampe(c);
  for (let i = 0; i < 26; i++) { const [u, v] = streu(i + 5), q = (u + t / TAKT * (1 + i % 2)) % 1, x = mix(LAMPE[0], s.b.x, q) + (v - 0.5) * (30 + 300 * q) + Math.sin(t * TAU / TAKT * 2 + i) * 8, y = mix(LAMPE[1], G - 30, q); c.fillStyle = `rgba(255,248,205,${0.75 * L * Math.sin(q * Math.PI)})`; const g = 3 + (i % 3) * 1.6; c.beginPath(); c.arc(x, y, g, 0, TAU); c.fill(); }
  if (du > 0) { c.save(); c.globalAlpha = du * 0.12; c.fillStyle = "#0a0d36"; c.fillRect(-900, FT, W + 1800, 600); c.restore(); }
  // Deckensaum ganz vorn in den Ecken
  for (const D of [-1, 1]) seite(c, D, () => { const p = q => { q.moveTo(-600, 640); q.quadraticCurveTo(-160, 668, -40, 664); q.quadraticCurveTo(60, 664, 130, 694); q.quadraticCurveTo(220, 716, 330, 712); q.lineTo(420, 800); q.lineTo(-600, 800); q.closePath(); }; schlag(c, p, 6, -10, 0.3); shape(c, p, "#141b52", INK, 8); kante(c, p, 0, 9, D > 0 ? "#5a5fb0" : "#3d50b4"); inside(c, p, () => { c.beginPath(); for (const x of [-260, -120, 0, 110]) { c.moveTo(x, 640); c.quadraticCurveTo(x - 10, 700, x - 60, 780); } strich(c, 12, "#0d1240"); }); nahtstern(c, 34, 698, 13, 0.3); nahtstern(c, -90, 704, 16, -0.2); });
}

// ---------- Knopfauge Knut ----------
function muetze(c, X, Y, r, lw, o, teil) { // teil 0: weißer Rand, 1: Mütze
  const m = o.mood || (o.effort ? "angry" : ""), w = Math.sin((o.t || 0) * 3) * 0.04, [tx, ty] = m === "happy" ? [-1.36, -1.9 + w * 2] : m === "sad" ? [-1.3, -0.12] : m === "angry" ? [-1.0, -2.02 + w] : [-1.48, -1.0 + w];
  const cx = m === "sad" ? -1.36 : m === "angry" ? -0.62 : m === "happy" ? -0.95 : -1.3, cy = m === "sad" ? -1.25 : m === "angry" ? -1.7 : m === "happy" ? -1.45 : -1.62;
  const p = () => { c.beginPath(); c.moveTo(X(0.82), Y(-0.98)); c.bezierCurveTo(X(0.72), Y(-1.5), X(0.12), Y(-1.86), X(-0.42), Y(-1.7)); c.quadraticCurveTo(X(cx), Y(cy), X(tx), Y(ty)); c.quadraticCurveTo(X(mix(cx, -0.6, 0.45)), Y(mix(cy, -1.0, 0.45)), X(-0.82), Y(-0.98)); c.closePath(); };
  const bom = () => { c.beginPath(); c.arc(X(tx), Y(ty), r * 0.21, 0, TAU); }, bund = () => { c.beginPath(); c.roundRect(X(0) - r * 0.96, Y(-1.16), r * 1.92, r * 0.3, r * 0.14); };
  if (!teil) { for (const f of [p, bom, bund]) { f(); strich(c, lw * 2.8, "#fff"); } return; }
  p(); c.fillStyle = NACHT; c.fill(); c.save(); c.clip(); c.beginPath(); c.moveTo(X(0.4), Y(-1.62)); c.quadraticCurveTo(X(-0.2), Y(-1.86), X(-0.7), Y(-1.6)); strich(c, r * 0.17, NACHTH); c.beginPath(); c.moveTo(X(-0.55), Y(-0.98)); c.quadraticCurveTo(X(-0.5), Y(-1.3), X(-0.25), Y(-1.5)); strich(c, r * 0.07, NACHTD);
  for (const [a, b, q] of [[0.36, -1.3, 0.15], [-0.2, -1.52, 0.1], [-0.1, -1.24, 0.08], [mix(-0.42, tx, 0.42), mix(-1.7, ty, 0.42) + 0.12, 0.09]]) sternchen(c, X(a), Y(b), q * r); c.restore(); p(); K.stroke(c, lw);
  bom(); c.fillStyle = CREME; c.fill(); K.stroke(c, lw); c.beginPath(); c.arc(X(tx) - r * 0.06, Y(ty) - r * 0.07, r * 0.07, 0, TAU); c.fillStyle = "#fff"; c.fill();
  bund(); c.fillStyle = CREME; c.fill(); c.save(); c.clip(); c.beginPath(); for (let i = -4; i < 5; i++) { c.moveTo(X(i * 0.2), Y(-1.12)); c.lineTo(X(i * 0.2), Y(-0.9)); } strich(c, lw * 0.6, CREMED); c.restore(); bund(); K.stroke(c, lw);
}
const kasten = (c, x, y, r, rund = 0) => { const b = r * (0.99 + rund * 0.2), h = r * (0.98 + rund * 0.04); c.beginPath(); c.roundRect(x - b, y - h, b * 2, h * 2, [mix(r * 0.2, r * 0.9, rund), mix(r * 0.2, r * 0.9, rund), mix(r * 0.42, r, rund), mix(r * 0.42, r, rund)]); };
const knut = {
  back(c, ch, x, y, r, dir, lw, o) { kasten(c, x, y, r, o.rund); strich(c, lw * 2.8, "#fff"); muetze(c, v => x + dir * v * r, v => y + v * r, r, lw, o, 0); },
  face: { eye: "shades", brow: "none", blush: false, mouth() {} },
  front(c, ch, x, y, r, dir, lw, o) {
    const X = v => x + dir * v * r, Y = v => y + v * r, m = o.mood || (o.effort ? "angry" : ""), t = o.t || 0;
    kasten(c, x, y, r, o.rund); c.fillStyle = lin(c, y - r, y + r, [[0, ROTH], [0.25, ROT], [0.75, ROT], [1, ROTD]]); c.fill(); c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x - r * 0.9, y - r, r * 0.09, r * 1.7); c.fillStyle = "rgba(124,21,33,.4)"; c.fillRect(x + r * 0.84, y - r, r * 0.2, r * 2); c.fillStyle = "rgba(90,10,40,.5)"; c.fillRect(x - r * 1.1, y - r, r * 2.2, r * 0.22); c.fillStyle = "rgba(255,190,150,.75)"; c.fillRect(x - r * 0.7, y + r * 0.86, r * 1.4, r * 0.05); c.restore(); kasten(c, x, y, r, o.rund); K.stroke(c, lw);
    c.beginPath(); c.roundRect(x - r * 0.82, y - r * 0.8, r * 1.64, r * 1.2, r * 0.13); c.fillStyle = RAND; c.fill();
    // Schirm: 21 mal 14 Klötze
    const n = 21, q = r * 1.44 / n, x0 = x - r * 0.72, y0 = y - r * 0.68, z = 14, matt = m === "sad", hell = matt ? "#dbe6c2" : "#c3e86a", dk = matt ? "#3d6a58" : P[3];
    c.save(); c.beginPath(); c.rect(x0, y0, q * n, q * z); c.clip(); c.fillStyle = hell; c.fillRect(x0, y0, q * n, q * z); c.fillStyle = matt ? "#e8f0d6" : P[0]; c.fillRect(x0, y0, q * n, q * 2); c.fillRect(x0, y0, q * 2, q * z);
    const streif = matt ? Math.floor(t * 4) % 18 : -9, px = (i, j, b, h, f) => { c.fillStyle = f; for (let a = 0; a < h; a++) { const v = matt && j + a >= streif && j + a < streif + 3 ? 2 : 0, u = dir > 0 ? i : n - i - b; c.fillRect(x0 + (u + v) * q - 0.2, y0 + (j + a) * q - 0.2, b * q + 0.4, q + 0.4); } };
    const look = o.look ?? 0, gx = Math.round(Math.cos(look) * dir * 0.8), gy = Math.round(Math.sin(look) * 0.9);
    if (m === "happy") {
      for (const e of [5, 14]) { px(e - 1, 5, 1, 2, dk); px(e, 4, 1, 2, dk); px(e + 1, 3, 2, 2, dk); px(e + 3, 4, 1, 2, dk); px(e + 4, 5, 1, 2, dk); }
      px(7, 8, 9, 2, dk); px(8, 10, 7, 1, dk); px(9, 11, 5, 1, dk); px(9, 10, 5, 1, ROT);
    } else if (o.blink) { for (const e of [4, 13]) px(e, 5, 5, 1, dk); px(9, 10, 5, 1, dk); }
    else if (m === "angry") {
      for (const [e, s] of [[4, 1], [13, -1]]) { for (let i = 0; i < 6; i++) px(s > 0 ? e - 1 + i : e + 5 - i, 1 + Math.floor(i / 1.5), 1, 2, dk); px(e + (s > 0 ? 1 : 0), 5, 4, 3, dk); px(e + 1 + (s > 0 ? 1 : 0) + gx, 5, 1, 1, "#fbffe2"); }
      px(6, 9, 11, 4, dk); for (let i = 0; i < 5; i++) { px(7 + i * 2, 10, 1, 1, "#fbffe2"); px(7 + i * 2, 11, 1, 1, i % 2 ? dk : "#fbffe2"); }
    } else if (m === "puste") {
      for (const [e, s] of [[3, 1], [13, -1]]) for (const [i, j] of [[0, 2], [1, 3], [2, 4], [3, 5], [2, 6], [1, 7], [0, 8]]) px(s > 0 ? e + i : e + 4 - i, j - 1, 2, 1, dk);
      if (!o.schnute) { px(8, 8, 5, 5, dk); px(9, 9, 3, 3, ROTDD); px(9, 9, 1, 1, "#fbffe2"); }
    } else if (m === "sad") {
      for (const [e, s] of [[4, 1], [13, -1]]) { px(e + (s > 0 ? 3 : 0), 3, 2, 1, dk); px(e + (s > 0 ? 0 : 3), 4, 2, 1, dk); px(e + 1, 6, 3, 3, dk); px(e + 1, 6, 1, 1, "#fbffe2"); }
      px(9, 10, 5, 1, dk); px(8, 11, 1, 1, dk); px(14, 11, 1, 1, dk);
    } else {
      for (const e of [4, 13]) { px(e, 3, 4, 5, dk); px(e + 1 + gx, 4 + gy, 2, 2, "#fbffe2"); }
      px(7, 9, 1, 1, dk); px(8, 10, 1, 1, dk); px(9, 11, 5, 1, dk); px(14, 10, 1, 1, dk); px(15, 9, 1, 1, dk);
    }
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.moveTo(x0 + q * 13, y0); c.lineTo(x0 + q * 17, y0); c.lineTo(x0 + q * 10, y0 + q * z); c.lineTo(x0 + q * 6, y0 + q * z); c.fill(); c.restore();
    c.beginPath(); c.rect(x0, y0, q * n, q * z); strich(c, lw * 0.5, INK);
    if (m === "happy") for (const [i, u, k] of [[0, -0.52, 0.2], [1, 0.62, 0.26]]) { const h = Math.abs(Math.sin(t * 5 + i * 1.4)) * 0.22, l = sprite("herz", HERZ), g = k * r / 5; at(c, X(u) - 3.5 * g, Y((i ? -0.62 : -0.5) - h), 0, 1, () => { c.fillStyle = INK; for (const [a, b, w, e] of [[0, 0, 7, 3], [1, -1, 2, 6], [4, -1, 2, 6], [2, 2, 3, 4], [-1, 1, 9, 1]]) c.fillRect(a * g - g * 0.5, b * g - g * 0.1, w * g + g, e * g + g * 0.6); klotz(c, l, 0, 0, g); }); }
    if (matt) { const g = r * 0.056; at(c, X(0) - g * 5, Y(-0.68), 0, 1, () => klotz(c, sprite("batk", ["nnnnnnnnnn.", "nRcccccccnn", "nRcccccccnn", "nRcccccccnn", "nnnnnnnnnn."]), 0, 0, g)); }
    // Nase und Wangen
    const tief = m === "angry" ? 1 : 0; for (const s of [-1, 1]) { const ru = o.rund || 0, bx = x + s * r * mix(0.6, 0.88, ru), by = Y(mix(0.66, 0.44, ru)), br = r * mix(0.17, 0.42, ru); c.beginPath(); c.arc(bx, by + r * 0.05, br, 0, TAU); c.fillStyle = tief ? ROTDD : ru > 0.4 ? "#e07f6c" : CREMED; c.fill(); K.stroke(c, lw * 0.8); c.beginPath(); c.arc(bx, by + (tief ? r * 0.05 : 0), tief ? br * 0.8 : br, 0, TAU); c.fillStyle = ru > 0.4 ? "#ffb59c" : tief ? CREMED : CREME; c.fill(); K.stroke(c, lw * (tief ? 0.5 : 0.8)); if (!tief) { c.beginPath(); c.arc(bx - br * 0.3, by - br * 0.35, br * 0.25, 0, TAU); c.fillStyle = "#fff"; c.fill(); } }
    const a = r * 0.2, b = r * 0.075, nx = X(0.05), ny = Y(0.62); c.beginPath(); for (const [u, v] of [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]]) c.lineTo(nx + u, ny + v); c.closePath(); strich(c, lw * 1.7, INK); c.fillStyle = GELB; c.fill(); c.fillStyle = "#fff3b0"; c.fillRect(nx - b, ny - a, b * 2, b * 0.6);
    muetze(c, X, Y, r, lw, o, 1);
  },
};

/** Super „Um die Ecke“: Flugspur in Klötzen und ein Fenster am Bildrand; re = rechte Seite mit großem Pfeil */
function ecke(c, t, re) {
  const y = 250, kl = (x, z, g, f) => { c.fillStyle = P[3]; c.fillRect(x - g / 2 - 5, z - g / 2 - 5, g + 10, g + 10); c.fillStyle = f; c.fillRect(x - g / 2, z - g / 2, g, g); };
  c.save(); if (re) { c.translate(W, 0); c.scale(-1, 1); } glow(c, 0, y, 260, "190,255,90", 0.75);
  for (let i = -5; i < 6; i++) { const b = 14 * (5 - Math.abs(i)) * 0.6 + 14; c.fillStyle = P[3]; c.fillRect(-20, y + i * 18 - 9, b + 32, 18.5); c.fillStyle = i % 2 ? P[1] : P[0]; c.fillRect(-20, y + i * 18 - 9, b + 22, 18.5); } c.restore();
  if (re) { const pf = pix("pfeilS", 14, 13, p => [[6, 2], [5, 3], [4, 4], [3, 5], [2, 12], [1, 13], [0, 14], [1, 13], [2, 12], [3, 5], [4, 4], [5, 3], [6, 2]].forEach(([x, b], j) => { p(x, j, b, 1, 3); if (b > 2) p(x + 1, j, b - 2, 1, j > 0 && j < 12 ? (j < 6 ? "#ffe27a" : GELB) : 3); })); klotz(c, pf, W - 330 + Math.sin(t * 6) * 10, y - 78, 12); return; }
  for (let i = 0; i < 10; i++) { const u = i / 10, x = mix(110, M - 500, u), z = mix(y, G - 40, u * u); kl(x, z, 30 - i * 1.6, [P[0], P[1], P[2]][i % 3]); }
}

// ---------- Klötzchenpantoffel ----------
const PANT = [
  ".......rrrr....",
  ".....ccRRRRRr..",
  "....cCcRrRRrRRr",
  "cddddcCRRRRRRRR",
  "ccddddcRRrRRrRR",
  "cCcCcCcDRRRRRRD",
  "RRRRRRRDDDDDDDD",
  "cCcCcCcCcCcCcCc",
];
const Q = 0.2, laeufe = c => { c.beginPath(); PANT.forEach((z, j) => { const a = z.search(/[^.]/), b = z.replace(/\.+$/, "").length; c.rect(-1.1 + a * Q, -0.75 + j * Q, (b - a) * Q, Q); }); };
const bommel = c => { c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.moveTo(0.92 + Math.cos(a) * 0.27 + 0.14, -0.74 + Math.sin(a) * 0.27); c.arc(0.92 + Math.cos(a) * 0.27, -0.74 + Math.sin(a) * 0.27, 0.14, 0, TAU); } c.moveTo(1.2, -0.74); c.arc(0.92, -0.74, 0.28, 0, TAU); };
const schuh = {
  outline: s => [() => laeufe(s.c), () => bommel(s.c)],
  draw(s, t, lw) {
    const c = s.c; c.lineJoin = "miter";
    // grüner Pixelabdruck, bleibt hinter der Ferse kurz stehen
    const u = (t * 1.5) % 1; c.save(); c.globalAlpha *= 1 - u * 0.7; for (const [i, j, b] of [[0, 0, 2], [2.5, 0, 1], [0.5, -1, 1.5]]) { c.fillStyle = P[3]; c.fillRect(-2.0 + i * Q - 0.05, 0.62 + j * Q - 0.05, b * Q + 0.1, Q + 0.1); c.fillStyle = P[1]; c.fillRect(-2.0 + i * Q, 0.62 + j * Q, b * Q, Q); } c.restore();
    laeufe(c); strich(c, lw * 2, INK); PANT.forEach((z, j) => [...z].forEach((f, i) => { if (f === ".") return; c.fillStyle = F[f]; c.fillRect(-1.1 + i * Q - 0.012, -0.75 + j * Q - 0.012, Q + 0.024, Q + 0.024); }));
    c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(1.2, -0.12, Q * 2, Q * 0.5); c.fillStyle = INK; c.fillRect(-1.1, 0.61, 3, lw * 0.5);
    c.lineJoin = "round"; const p = () => bommel(c); p(); strich(c, lw * 2, INK); c.fillStyle = "#2a3a9e"; c.fill(); c.fillStyle = "#4a5cd0"; c.beginPath(); c.arc(0.82, -0.84, 0.2, 0, TAU); c.fill(); c.beginPath(); for (const [x, y, a] of [[0.72, -0.68, 0.4], [0.94, -0.62, 0], [1.1, -0.78, -0.6], [0.9, -0.84, 0.2]]) { c.moveTo(x - 0.06, y); c.quadraticCurveTo(x, y + 0.08, x + 0.07, y - a * 0.05); } strich(c, 0.05, NACHTD);
  },
};

// ---------- Pixelball ----------
const BN = 19;
/** Ball in n Klötzen Breite, Drehstufe 0..7; das Licht bleibt oben links */
function pixball(stufe, n = BN, geist = false) {
  return pix(`ball${stufe}-${n}-${geist}`, n, n, p => {
    const a = -stufe * TAU / 8 * 0.9, R = 1.22;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n * 2 - 1) * R, y = ((j + 0.5) / n * 2 - 1) * R, d = Math.hypot(x, y); if (d > R) continue;
      if (geist) { p(i, j, 1, 1, "#f4ffd0"); continue; }
      if (d > 1.09) { p(i, j, 1, 1, "#ffffff"); continue; } if (d > 0.93) { p(i, j, 1, 1, "n"); continue; }
      const u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a), sch = x + y > 0.62;
      const dunkel = (Math.abs(u) < 0.3 && Math.abs(v) < 0.3) || [[0, 0.84], [0.84, 0], [0, -0.84], [-0.84, 0]].some(([e, f]) => Math.abs(u - e) < 0.23 && Math.abs(v - f) < 0.23), naht = Math.min(Math.abs(u), Math.abs(v)) < 0.06;
      p(i, j, 1, 1, dunkel ? (x + y < -0.5 ? "#3f52bd" : "#26348c") : naht ? "#aebce6" : sch && d > 0.6 ? "#c6d2f0" : sch ? "#e3eafb" : "#ffffff");
    }
    if (!geist) { const g = Math.max(1, Math.round(n / 9)), o = Math.round(n * 0.27); p(o, o, g, g, "#ffffff"); p(o + g, o - g, g, g, "#ffffff"); p(o - 1, o + g, 1, 1, "#ffffff"); }
  });
}
const maleBall = (c, x, y, r, a = 0) => klotz(c, pixball((Math.round(a / (TAU / 8)) % 8 + 8) % 8), x - r * 1.22, y - r * 1.22, r * 2.44 / BN);
const ball = {
  under(c, r, s) { // blasse Quadrate, die kleiner werden
    const v = Math.hypot(s.vx, s.vy); if (v < 60) return; const k = Math.min(1, v / 380), ux = -s.vx / v, uy = -s.vy / v;
    c.save(); for (const [d, g, a] of [[1.9, 1.0, 0.75], [3.0, 0.74, 0.6], [3.9, 0.5, 0.48], [4.6, 0.3, 0.36]]) { const q = r * g, w = Math.round(r / 6); c.globalAlpha = a * k; c.fillStyle = "#f4ffd0"; const X = ux * d * r * k, Y = uy * d * r * k; c.fillRect(X - q / 2, Y - q / 2, q, q); if (g > 0.6) { c.fillRect(X - q / 2 - w, Y - q / 2 + w, w, q - 2 * w); c.fillRect(X + q / 2, Y - q / 2 + w, w, q - 2 * w); } } c.restore();
  },
  draw(c, r) { c.fillStyle = "#fff"; c.fillRect(-r, -r, 2 * r, 2 * r); },
  over(c, r, s) { maleBall(c, 0, 0, r, s.a); },
};

// ---------- Rahmen ----------
function rahmen(c, f, x, y, r, t, lw, layer) {
  const b = r * 1.75, h = r * 1.46, p = q => q.roundRect(x - b, y - r * 1.4, b * 2, r * 1.4 + h, [r * 0.42, r * 0.42, r * 0.42, r * 0.8]);
  if (layer === "back") {
    shape(c, q => q.roundRect(x - b, y - r * 1.3, b * 2, r * 1.4 + h, [r * 0.42, r * 0.42, r * 0.42, r * 0.8]), ROTDD, INK, lw * 1.6);
    shape(c, p, lin(c, y - r * 1.2, y + h, [[0, ROTH], [0.2, ROT], [0.75, ROT], [1, ROTD]]), INK, lw * 1.4); kante(c, p, -lw, lw * 1.3, "#ffb08c"); kante(c, p, lw, -lw * 1.3, ROTDD); c.beginPath(); c.moveTo(x - b * 0.7, y - r * 1.28); c.lineTo(x + b * 0.2, y - r * 1.28); strich(c, lw, "rgba(255,255,255,.6)");
    c.beginPath(); c.arc(x, y, r * 1.3, 0, TAU); c.fillStyle = RAND; c.fill(); strich(c, lw, INK); c.beginPath(); c.arc(x, y, r * 1.08, 0, TAU); c.fillStyle = P[0]; c.fill(); inside(c, ell(x, y, r * 1.08), () => { const g = r / 7; for (let i = -8; i < 8; i++) { const e = 2 + Math.round(1.6 * Math.sin(i * 0.8)); c.fillStyle = P[1]; c.fillRect(x + i * g, y + r * 0.62 - e * g, g + 0.5, r); } });
    const n = 34; for (let i = 0; i < n; i++) { const a = i / n * TAU, g = r * 0.15, X = x + Math.cos(a) * r * 1.19, Y = y + Math.sin(a) * r * 1.19; c.fillStyle = P[3]; c.fillRect(X - g * 0.66, Y - g * 0.66, g * 1.32, g * 1.32); } for (let i = 0; i < n; i++) { const a = i / n * TAU, g = r * 0.15; c.fillStyle = i % 2 ? P[1] : P[2]; c.fillRect(x + Math.cos(a) * r * 1.19 - g / 2, y + Math.sin(a) * r * 1.19 - g / 2, g, g); }
    return;
  }
  kreuz(c, x - r * 1.51, y - r * 0.1, r * 0.17, 0, lw * 0.8); knopf(c, x + r * 1.55, y - r * 0.02, r * 0.14, 0, lw * 0.8); knopf(c, x + r * 1.46, y + r * 0.4, r * 0.14, 0, lw * 0.8);
  c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x + r * (1.0 + i * 0.15), y + r * 1.3); c.lineTo(x + r * (1.1 + i * 0.15), y + r * 1.1); } strich(c, lw * 1.3, ROTDD);
  c.save(); c.translate(r * 0.06, -r * 0.2);
  // Deckenzipfel über der rechten oberen Ecke
  decke(c, q => { q.moveTo(x + r * 0.62, y - r * 1.36); q.quadraticCurveTo(x + r * 0.86, y - r * 0.86, x + r * 1.18, y - r * 0.9); q.quadraticCurveTo(x + r * 1.34, y - r * 0.44, x + r * 1.55, y - r * 0.24); q.quadraticCurveTo(x + r * 1.9, y - r * 0.8, x + r * 1.8, y - r * 1.36); q.quadraticCurveTo(x + r * 1.2, y - r * 1.52, x + r * 0.62, y - r * 1.36); q.closePath(); }, [[x + r * 1.0, y - r * 1.5, x + r, y - r * 1.2, x + r * 1.16, y - r * 0.92, r * 0.09], [x + r * 1.62, y - r * 1.5, x + r * 1.56, y - r, x + r * 1.62, y - r * 0.3, r * 0.1]], [[x + r * 0.92, y - r * 1.2, r * 0.13, 0.2], [x + r * 1.46, y - r * 1.12, r * 0.18, -0.2], [x + r * 1.55, y - r * 0.72, r * 0.11, 0.3]], lw);
  c.restore();
  const a = t * 1.1 + 0.95, hu = Math.abs(Math.sin(t * 6)) * r * 0.16; maleBall(c, x + Math.cos(a) * (r * 1.34 + hu), y + Math.sin(a) * (r * 1.34 + hu), r * 0.17, a * 3);
}

// ---------- Toranimation: einmal pusten ----------
let SZ = null;
const STB = ["#6f6883", "#a7a0b8", "#cfcadb", "#efecf5"];
/** Flausch: Kugel aus Haarspitzen */
function flausch(c, x, y, r, t, o = {}) {
  const { n = 22, f = STB[1], h = STB[2], lw = 5, sy = 1, weiss = 0 } = o, p = k => q => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, w = 0.12 * Math.sin(i * 2.4 + t * 5), l = r * k * (1.13 + 0.1 * Math.sin(i * 3.7)); if (!i) q.moveTo(x + Math.cos(a) * r * k * 0.92, y + Math.sin(a) * r * k * 0.92 * sy); else q.quadraticCurveTo(x + Math.cos(a - TAU / n * 0.35 + w) * l * 1.08, y + Math.sin(a - TAU / n * 0.35 + w) * l * 1.08 * sy, x + Math.cos(a) * r * k * 0.92, y + Math.sin(a) * r * k * 0.92 * sy); } q.closePath(); };
  if (weiss) { c.beginPath(); p(1)(c); strich(c, weiss, "#fff"); } shape(c, p(1), f, INK, lw * 2); inside(c, p(1), () => { c.fillStyle = f; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); at(c, -r * 0.12, -r * 0.16, 0, 1, () => { c.beginPath(); p(0.78)(c); c.fillStyle = h; c.fill(); }); c.beginPath(); for (let i = 0; i < 12; i++) { const [u, v] = streu(i + 2), X = x + (u - 0.5) * r * 1.5, Y = y + (v - 0.5) * r * 1.5 * sy; c.moveTo(X, Y); c.quadraticCurveTo(X + r * 0.1, Y - r * 0.12, X + r * 0.2, Y + r * 0.02); } strich(c, r * 0.045, STB[0]); });
}
/** kleine Wollmaus: Fuß bei 0,0 */
function wollmaus(c, r, t, schlaeft = true) {
  c.beginPath(); c.moveTo(r * 0.8, -r * 0.3); c.bezierCurveTo(r * 1.6, -r * 0.1, r * 1.4, -r * 1.1, r * 1.9 + Math.sin(t * 5) * r * 0.1, -r * 0.9); strich(c, r * 0.3, INK); strich(c, r * 0.13, "#ffb0b8");
  for (const s of [-1, 1]) { shape(c, ell(s * r * 0.55, -r * 1.55, r * 0.42), STB[1], INK, r * 0.14); shape(c, ell(s * r * 0.55, -r * 1.52, r * 0.22), "#ffb0b8", null); }
  flausch(c, 0, -r * 0.8, r * 0.95, t, { n: 16, f: STB[2], h: STB[3], lw: r * 0.09, sy: 0.88 });
  c.beginPath(); for (const s of [-1, 1]) { if (schlaeft) c.arc(s * r * 0.38, -r * 0.92, r * 0.17, 0.2, Math.PI - 0.2); else { c.moveTo(s * r * 0.38 + r * 0.1, -r * 0.92); c.arc(s * r * 0.38, -r * 0.92, r * 0.1, 0, TAU); } if (schlaeft && s < 0) c.moveTo(r * 0.38 + r * 0.17, -r * 0.89); } strich(c, r * 0.12, INK);
  shape(c, ell(0, -r * 0.7, r * 0.13, r * 0.1), "#ff8c98", INK, r * 0.06);
}
function staubwolke(c, l) { const alle = (k, dx, dy, f) => { c.fillStyle = f; for (const [x, y, r] of l) { c.beginPath(); c.arc(x + dx * r, y + dy * r, Math.max(0, r * k), 0, TAU); c.fill(); } }; c.fillStyle = INK; for (const [x, y, r] of l) { c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fill(); } alle(1, 0, 0, "#857ca4"); alle(0.93, 0.03, -0.07, STB[1]); alle(0.78, 0.09, -0.17, STB[2]); alle(0.5, 0.2, -0.34, STB[3]); alle(0.24, 0.32, -0.5, "#fffdf4"); }
function socke(c) { const p = q => { q.moveTo(-26, -70); q.lineTo(26, -70); q.lineTo(26, 0); q.quadraticCurveTo(30, 16, 60, 22); q.quadraticCurveTo(84, 32, 70, 54); q.quadraticCurveTo(40, 66, -4, 54); q.quadraticCurveTo(-28, 44, -26, 10); q.closePath(); }; shape(c, p, CREME, INK, 10); inside(c, p, () => { c.fillStyle = CREME; c.fillRect(-40, -80, 140, 150); c.fillStyle = ROT; for (const y of [-46, -20, 6]) c.fillRect(-40, y, 72, 13); c.fillStyle = NACHTH; c.beginPath(); c.arc(74, 40, 26, 0, TAU); c.fill(); c.beginPath(); c.arc(-20, 46, 22, 0, TAU); c.fill(); }); shape(c, box(-32, -82, 64, 20, 8), CREME, INK, 5); }
function gummibaer(c) { // weicher Bär aus Fruchtgelee
  const f = "#ff5a48", p = q => { for (const [x, y, a, b, w] of [[-20, -50, 11, 11, 0], [20, -50, 11, 11, 0], [0, -34, 27, 24, 0], [0, 8, 30, 32, 0], [-28, -2, 11, 16, 0.6], [28, -2, 11, 16, -0.6], [-19, 38, 15, 14, 0], [19, 38, 15, 14, 0]]) { q.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); q.ellipse(x, y, a, b, w, 0, TAU); } };
  c.beginPath(); p(c); strich(c, 11, INK); c.fillStyle = f; c.fill(); inside(c, p, () => { c.fillStyle = "rgba(150,10,30,.35)"; c.beginPath(); c.ellipse(16, 24, 34, 40, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(-12, -44, 10, 6, -0.5, 0, TAU); c.ellipse(-14, 2, 7, 15, 0.2, 0, TAU); c.fill(); });
  c.fillStyle = "#8c1226"; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 9, -36, 3.6, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, -29, 7, 0.3, 2.8); strich(c, 3.4, "#8c1226");
}
/** Spielmodul, liegt auf der Seite: Öffnung nach rechts. 0,0 = Fuß der rechten Vorderkante; dick 0..1 = aufgeblasen; dicht 0..1 = Wollmäuse sitzen auf den Kontakten */
function kassette(c, t, dick, augen, klappe, dicht = 0, blank = 0) {
  const B = 280, H = 316, T = 78, bu = dick * 26, G1 = "#b0b4c8", G2 = "#8286a4", G3 = "#53567a", G0 = "#dfe2ee";
  const vorn = q => { q.moveTo(-B + 16, 0); q.quadraticCurveTo(-B / 2, bu * 0.4, 0, 0); q.quadraticCurveTo(bu * 0.4, -H / 2, 0, -H); q.quadraticCurveTo(-B / 2, -H - bu, -B + 16, -H); q.quadraticCurveTo(-B, -H, -B, -H + 16); q.quadraticCurveTo(-B - bu, -H / 2, -B, -16); q.quadraticCurveTo(-B, 0, -B + 16, 0); q.closePath(); };
  const seit = q => { q.moveTo(0, 0); q.lineTo(T, -26); q.lineTo(T, -H + 14); q.lineTo(0, -H); q.closePath(); };
  if (augen > 0) at(c, -B + 6 - 36 * augen, -158, 0.05, 1, () => { flausch(c, 0, 0, 46, t, { n: 16, lw: 5, f: STB[2], h: STB[3] }); for (const s of [-1, 1]) { shape(c, ell(-14 + s * 14, -6, 13, 15), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(-18 + s * 14, -5, 6, 0, TAU); c.fill(); } });
  at(c, -B + 4, -H + 26, klappe, 1, () => { const p = box(-20, -8, 24, 262, 9); shape(c, p, lin(c, 0, 250, [[0, G0], [0.4, G1], [1, G2]]), INK, 7); kante(c, p, 6, 5, "#ffffff"); shape(c, ell(-6, 4, 9), G3, INK, 5); });
  shape(c, seit, linX(c, 0, T, [[0, "#6b6f94"], [1, "#444769"]]), INK, 7); kante(c, seit, -5, 5, "#9a9ec0"); const loch = q => { q.moveTo(14, -34); q.lineTo(T - 12, -52); q.lineTo(T - 12, -H + 44); q.lineTo(14, -H + 36); q.closePath(); }; shape(c, loch, "#130f2c", INK, 6);
  inside(c, loch, () => {
    c.fillStyle = "#2f6b46"; c.fillRect(6, -H, 26, H); c.fillStyle = "#1d4a35"; c.fillRect(28, -H, 5, H); for (let i = 0; i < 9; i++) { c.fillStyle = mixFarbe(blank); c.fillRect(8, -62 - i * 26, 24, 14); c.fillStyle = blank > 0.5 ? "#fffbd0" : "#8d7a55"; c.fillRect(8, -62 - i * 26, 24, 4); }
    if (dicht > 0) [[44, -84, 25], [40, -146, 29], [45, -208, 26], [36, -258, 19]].forEach(([x, y, r], i) => { const z = Math.sin(t * 9 + i * 2) * 1.5; flausch(c, x + z, y, r * dicht, t + i, { n: 14, lw: 3.5, f: STB[1], h: STB[2] }); for (const s of [-1, 1]) { shape(c, ell(x + z + 3 + s * r * 0.32, y - 3, r * 0.27 * dicht, r * 0.32 * dicht), "#fff", INK, 2.5); c.fillStyle = INK; c.beginPath(); c.arc(x + z + 6 + s * r * 0.32, y - 2, r * 0.13 * dicht, 0, TAU); c.fill(); } });
  });
  shape(c, vorn, lin(c, -H, 0, [[0, "#c4c8d8"], [0.5, G1], [1, "#8e92ae"]]), INK, 8); kante(c, vorn, -7, 8, "#f4f5fb"); kante(c, vorn, 9, -9, G2);
  inside(c, vorn, () => { for (let i = 0; i < 5; i++) { const x = -B + 16 + i * 13 - bu * 0.6; c.fillStyle = "#6f7396"; c.beginPath(); c.roundRect(x, -H + 46, 7, H - 92, 3); c.fill(); c.fillStyle = "#e6e8f2"; c.fillRect(x + 7, -H + 48, 2.5, H - 96); } });
  const kl = box(-B + 92, -H + 38, 168, H - 76, 14); schlag(c, kl, -5, 5, 0.35); shape(c, kl, CREME, INK, 6);
  inside(c, kl, () => { // Aufkleber: Pixelball in der Abendsonne
    const X = -B + 92; for (const [y, h, f] of [[70, 40, "#74c3a2"], [110, 34, "#a5d99b"], [144, 34, "#fbe796"], [178, 60, "#ffc574"]]) { c.fillStyle = f; c.fillRect(X, -H + y, 168, h); } for (let i = 0; i < 15; i++) for (const [y, f] of [[104, "#a5d99b"], [138, "#fbe796"], [172, "#ffc574"]]) { c.fillStyle = f; c.fillRect(X + i * 12, -H + y, 6, 6); }
    c.fillStyle = ROT; c.fillRect(X, -H + 30, 168, 42); for (let i = 0; i < 9; i++) { const h = 30 + Math.round(2 * Math.sin(i * 1.1)) * 13; c.fillStyle = "#4f9f44"; c.fillRect(X + i * 20, -38 - h, 21, h + 9); c.fillStyle = "#97cf4e"; c.fillRect(X + i * 20, -38 - h, 21, 7); } c.fillStyle = CREME; for (let i = 0; i < 5; i++) c.fillRect(X + 14 + i * 30, -H + 50, 18, 10); });
  shape(c, kl, null, INK, 6); maleBall(c, -B + 176, -H / 2 + 4, 60, t * 2); inside(c, kl, () => { c.fillStyle = "rgba(255,255,255,.26)"; c.beginPath(); c.moveTo(-B + 180, -H); c.lineTo(-B + 224, -H); c.lineTo(-B + 130, 0); c.lineTo(-B + 86, 0); c.fill(); });
  if (blank > 0) { const p = 0.7 + 0.3 * Math.sin(t * 12); c.save(); c.globalAlpha *= blank; for (const [x, y, r] of [[26, -H + 60, 30], [40, -64, 22]]) { c.beginPath(); star(x, y, r * 0.2 * p, r * p, 4, 0)(c); strich(c, 7, INK); c.fillStyle = "#fffbd0"; c.fill(); } c.restore(); }
}
const mixFarbe = k => (k > 0.5 ? GELB : "#b39a5a");
/** Luftstoß vom Mund (0,0) nach +x, l lang: Kegel mit welligem Rand und Fahrtstrichen; das Ende verschwindet im Modul */
function luftstoss(c, l, t, k) {
  const w = (u, i) => Math.sin(t * 16 + i * 2.6 - u * 9) * 5 * u, L = l * k, H = u => 12 + 42 * Math.pow(u, 0.8), p = q => { q.moveTo(0, -12); for (let i = 1; i <= 10; i++) { const u = i / 10; q.lineTo(L * u, -H(u) + w(u, 0)); } q.quadraticCurveTo(L * 1.14, 0, L, H(1) + w(1, 1)); for (let i = 9; i >= 0; i--) { const u = i / 10; q.lineTo(L * u, H(u) + w(u, 1)); } q.closePath(); };
  shape(c, p, "#ffffff", INK, 13); inside(c, p, () => { c.fillStyle = "#cfe6ff"; c.beginPath(); c.moveTo(0, 4); c.lineTo(L * 1.2, 22); c.lineTo(L * 1.2, 90); c.lineTo(0, 40); c.fill(); });
  c.beginPath(); for (const [y, i] of [[-26, 0], [2, 1], [28, 2]]) { const u = 0.26 + ((t * 2.6 + i * 0.37) % 1) * 0.24; c.moveTo(L * u, y * u * 1.2); c.lineTo(L * (u + 0.26), y * (u + 0.26) * 1.2); } strich(c, 6, "#7fb2ea");
}
/** Sanduhr aus Klötzen: Zeichen dafür, dass das Spiel hängt */
const UHR = ["www1111www", "3333333333", ".3wwwwww3.", ".31111113.", "..311113..", "...3113...", "....33....", "...3ww3...", "..3w1ww3..", ".3ww11ww3.", ".31111113.", "3333333333"].map((z, i) => (i ? z : "3333333333"));
/** gespitzte Lippen am vorderen Kopfrand, Mitte 0,0, r = Kopfradius */
function schnute(c, r) { shape(c, ell(0, 0, r * 0.17, r * 0.2), "#ff9d8c", INK, 6); shape(c, ell(r * 0.05, 0, r * 0.065, r * 0.1), ROTDD, INK, 3); }
/** „TOR!“ in Klötzen, 7 hoch */
const torwort = () => pixU("torwort", 50, 18, p => { [["11111", "..1..", "..1..", "..1..", "..1..", "..1..", "..1.."], [".111.", "1...1", "1...1", "1...1", "1...1", "1...1", ".111."], ["1111.", "1...1", "1...1", "1111.", "1.1..", "1..1.", "1...1"], ["2", "2", "2", "2", "2", ".", "2"]].forEach((z, i) => z.forEach((q, j) => [...q].forEach((f, k) => f !== "." && p(2 + i * 13 + k * 2 + (i === 3 ? 1 : 0), 2 + j * 2, 2, 2, f === "2" ? (j > 4 ? "#f0a92a" : GELB) : j > 4 ? "#d8352b" : j < 1 ? "#ff9a78" : "#f5553a")))); }, "n");
const torrand = () => pix("torrand", 52, 20, (p, g) => { const l = torwort(); for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [2, 2], [0, 2], [2, 0]]) g.drawImage(l, x, y); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, 52, 20); });
/** zwei leicht verrutschte Streifen quer durch alles, was schon gemalt ist, vom Spielfeldrand bis zum Tor (feld-Maß bis); das Modul kommt erst danach und bleibt heil */
function haenger(c, s, bis, v) {
  const cv = c.canvas, w = cv.width, h = cv.height, l = pix("riss", 1, 1, () => {}), m = c.getTransform(); if (l.width !== w || l.height !== h) { l.width = w; l.height = h; } const g = l.getContext("2d"); g.clearRect(0, 0, w, h); g.drawImage(cv, 0, 0);
  const ort = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], xb = clamp(ort(bis, 0)[0], 0, w), re = m.a < 0;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.beginPath(); if (re) c.rect(0, 0, xb, h); else c.rect(xb, 0, w - xb, h); c.clip();
  for (const [a, b, d] of [[-300, -236, 30], [-128, -78, -30]]) { const y0 = Math.round(ort(0, a)[1]), H = Math.round(ort(0, b)[1] - y0), dx = Math.round(d * v * Math.abs(m.a)), z = Math.max(2, Math.round(Math.abs(m.a) * 5)); if (y0 + H < 0) continue; c.drawImage(l, 0, y0, w, H, dx, y0, w, H); c.fillStyle = P[0]; c.fillRect(0, y0 - z / 2, w, z); c.fillStyle = P[3]; c.fillRect(0, y0 + H - z / 2, w, z); }
  c.restore();
}
const XF = (s, x) => (x - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
/** XG Gegner, XK Vorderkante des Moduls an der Öffnung (zum Schützen hin), XP Platz des Schützen beim Pusten, XS wo er herkommt */
const lageTor = s => { const XG = Math.max(790, XF(s, s.pos[1 - s.i])), XK = XG - 378; return { XG, XK, XP: XK - 268, XS: XF(s, s.pos[s.i]) }; };
const tor = {
  name: "Einmal pusten", satz: "Das Spiel hängt: Modul raus, Staub rauspusten, und die Farben sind wieder da.", momente: [0.48, 0.74, 1.24], probe: { pos: [330, 1010] },
  szene: {
    dur: K.ENDE, still: 1.24, hoch: 345, react: { opp: ["wollig", 0], me: ["pustet", 0] },
    reaktionen: {
      // der Kopf kommt aus der Szene (größer, mit Backen); Schatten und Ring malt sie auch
      pustet: p => { p.x = -4000; return { sc: 0.001, dy: 6000, feet: true }; },
      wollig: (p, r) => {
        const t = SZ ? SZ.t : 0, guck = smooth((t - 0.45) / 0.15) * (1 - smooth((t - 0.93) / 0.04)), voll = t > 0.95, zum = SZ ? SZ.dir : 1, d = -zum;
        return { mood: "neugierig", dir: d, dx: d * guck * 14, rot: d * guck * 0.2 + (voll ? -d * 0.1 * (1 - smooth((t - 1) / 0.12)) : 0),
          front: voll ? c => {
            // Staubfell bis zur Stirn: Augen, Haare und Ohren schauen heraus
            const x = p.x, y = p.y, k = back((t - 0.95) / 0.12), f = x + d * r * 0.1; c.save(); c.lineJoin = c.lineCap = "round";
            const loch = q => { q.moveTo(f + r * 0.84, y - r * 0.24); q.ellipse(f, y - r * 0.24, r * 0.84, r * 0.52, 0, 0, TAU); }, fell = () => flausch(c, x, y + r * 0.3, r * 1.16 * Math.max(0.6, k), t, { n: 26, lw: 5, weiss: 26 });
            c.save(); c.beginPath(); c.rect(x - 400, y - 400, 800, 800); loch(c); c.clip("evenodd"); fell(); c.restore(); c.beginPath(); loch(c); strich(c, 5, INK);
            const auf = (t * 1.0) % 1 > 0.94 ? 0.15 : 1; for (const s of [-1, 1]) { shape(c, ell(f + s * r * 0.33, y - r * 0.2, r * 0.27, r * 0.33 * auf), "#fff", INK, 5); c.fillStyle = INK; c.beginPath(); c.arc(f + s * r * 0.33 + d * r * 0.04, y - r * 0.3 * auf, r * 0.13 * auf, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(f + s * r * 0.33 + r * 0.05, y - r * 0.36 * auf, r * 0.045, 0, TAU); c.fill(); }
            c.beginPath(); c.arc(f, y + r * 0.42, r * 0.13, 0, TAU); c.fillStyle = "#3c1c30"; c.fill(); strich(c, 4, INK);
            const w = smooth((t - 1.02) / 0.12); if (w > 0) at(c, x - d * r * 0.05, y - r * 0.93 - (1 - w) * 130, Math.sin(t * 6) * 0.05, 1, () => wollmaus(c, r * 0.4, t));
            c.restore();
          } : null };
      },
    },
    start(s) { SZ = s; },
    back(c, s, a) {
      SZ = s; const t = s.t, e = aus(s, 0.16), { XG, XK, XP, XS } = lageTor(s), r = 50 / s.gr, B = 280;
      einmal(s, "plopp", 0.1, () => a.shake(12)); einmal(s, "puh", 0.92, () => a.shake(18));
      const atem = smooth((t - 0.48) / 0.18) * (1 - smooth((t - 1.36) / 0.1)), pust = smooth((t - 0.86) / 0.06) * (1 - smooth((t - 1.34) / 0.1)), k = Math.max(0.001, back((t - 0.04) / 0.2)) * e, knall = smooth((t - 0.88) / 0.05) * (1 - smooth((t - 0.94) / 0.1));
      feld(c, s, () => {
        // Das Spiel hängt: Hintergrund verrutscht in zwei Streifen und wird ruhig dunkel, davor steht heil das Modul
        const ha = smooth((t - 0.12) / 0.04) * (1 - smooth((t - 0.86) / 0.04)); if (ha > 0) haenger(c, s, 40, ha);
        const dk = smooth((t - 0.06) / 0.1) * (1 - smooth((t - 0.88) / 0.06)); if (dk > 0) { c.fillStyle = `rgba(9,32,44,${0.4 * dk})`; c.fillRect(-900, -1400, 3600, 2000); }
        if (dk > 0.05) { const q = 9 * back((t - 0.14) / 0.16); if (q > 0) at(c, XK - 142, -236, 0, 1, () => { klotz(c, sprite("uhrrand", UHR.map(z => z.replace(/[^.]/g, "w"))), -5 * q * 1.16, -6 * q * 1.14, q * 1.15); klotz(c, sprite("uhr", UHR), -5 * q, -6 * q, q); }, dk); }
        // Staub schießt hinten heraus und rollt übers Feld
        const n = clamp((t - 0.9) / 0.34, 0, 1); if (n > 0) {
          const L = mix(40, 560, eo(n)), X0 = XK + B - 30, l = []; for (let i = 0; i < 17; i++) { const [u, v] = streu(i + 3), g = (0.45 + u * 0.55); l.push([X0 + 40 + u * L, -34 - v * 200 * g * eo(n * 1.4) + Math.sin(t * 6 + i) * 5, (34 + v * 26 + 44 * u) * smooth(n * 2.2) * (0.7 + 0.3 * e)]); }
          for (let i = 0; i < 9; i++) l.push([X0 + 30 + i / 8 * L, -26, (30 + (i % 3) * 12) * smooth(n * 2.5)]);
          c.save(); c.globalAlpha *= e; staubwolke(c, l);
          for (let i = 0; i < 11; i++) { const [u, v] = streu(i + 21), g = 10 + v * 12; at(c, X0 + 90 + u * L * 1.04, -60 - v * 270 * smooth(n * 1.4), i + (1 - n) * 6, 1, () => shape(c, q => { q.moveTo(-g, -g * 0.4); q.lineTo(-g * 0.1, -g); q.lineTo(g, -g * 0.2); q.lineTo(g * 0.5, g * 0.8); q.lineTo(-g * 0.7, g * 0.6); q.closePath(); }, i % 3 ? "#d99a4e" : "#a9652c", INK, 4)); }
          at(c, X0 + 40 + L * 0.8, -262 * smooth(n * 1.3) - 12, 0.5 + (1 - n) * 5, 1.12 * smooth(n * 2), () => socke(c)); at(c, X0 + 40 + L * 0.42, -262 * smooth(n * 1.3), -0.35 - (1 - n) * 6, 1.18 * smooth(n * 2), () => gummibaer(c));
          c.restore();
        }
        // Modul: Öffnung mit Kontakten zum Schützen, hinten die Klappe zum Gegner
        const augen = smooth((t - 0.5) / 0.1) * (t < 0.88 ? 1 : 0), klappe = 0.5 * augen + 2.0 * back((t - 0.88) / 0.14) * (t > 0.88 ? 1 : 0) + (t > 1 ? Math.sin(t * 34) * 0.05 * pust : 0);
        K.schatten(c, XK + 110, 200, 0.34 * k, 4); at(c, XK + 140, 0, (t < 0.4 ? Math.sin(t * 22) * 0.04 * (1 - t / 0.4) : 0) + knall * 0.05, 1, () => { c.translate(-140, 0); c.scale(-1, 1); kassette(c, t, knall + pust * 0.3, augen, klappe, 1 - smooth((t - 0.88) / 0.04), smooth((t - 1.0) / 0.1)); }, k);
        // Schütze: hüpft vor die Öffnung, wird kugelrund und pustet mit dicken Backen hinein
        const h1 = smooth((t - 0.1) / 0.28), rr = r * (1 + atem * (0.72 - 0.14 * pust)), x = mix(XS, XP, h1) - atem * (1 - pust) * 16 + Math.sin(t * 40) * 1.5 * pust, y = -rr * 1.04 - Math.sin(h1 * Math.PI) * 150 * (h1 < 1 ? 1 : 0), lx = rr * 1.22, ly = -rr * 0.02;
        K.schatten(c, x, rr, 0.3 * e, 3); c.save(); c.globalAlpha *= 0.8 * e; c.beginPath(); c.ellipse(x, 3, rr * 1.12, 12, 0, 0, TAU); strich(c, 4, s.col); c.restore();
        if (pust > 0.05 && e > 0.03) { // Luftstoß verschwindet in der Öffnung
          const mx = x + lx + rr * 0.1, my = y + ly + rr * 0.07, zx = XK + 6, zy = -150, l = Math.hypot(zx - mx, zy - my);
          c.save(); c.beginPath(); c.rect(-400, -900, XK - 62 + 400, 1000); c.moveTo(XK - 62, -52); c.lineTo(XK - 14, -34); c.lineTo(XK - 14, -280); c.lineTo(XK - 62, -272); c.closePath(); c.clip(); at(c, mx, my, Math.atan2(zy - my, zx - mx), 1, () => luftstoss(c, l, t, pust)); c.restore();
        }
        if (e > 0.03) at(c, x, y, -0.12 * atem * (1 - pust) + 0.07 * pust, e, () => {
          const hk = charById(s.ch).skin, eigen = hk === ROT;
          K.drawHead(c, s.ch, 0, 0, rr, { dir: 1, mood: atem > 0.3 ? "puste" : "", look: 0, t, rund: atem, schnute: atem > 0.3 });
          if (atem > 0.25 && !eigen) for (const q of [-1, 1]) { shape(c, ell(q * rr * 0.72, rr * 0.5, rr * 0.38, rr * 0.35), K.shade(hk, 0.12), INK, 6); shape(c, ell(q * rr * 0.72 - rr * 0.1, rr * 0.45, rr * 0.13, rr * 0.07, -0.4), "#fff", null); }
          if (atem > 0.3) at(c, eigen ? lx : rr, ly, 0, 1, () => schnute(c, rr));
          K.drawWornShoe(c, "weltschuh", rr * 0.05, rr * 1.0, r * 0.58, 1, s.col, 0, t);
          // Einatmen: Luft strömt in Bögen zum Mund
          const ein = atem * (1 - pust); if (ein > 0.1) { c.save(); c.globalAlpha *= ein; for (const [f, lw] of [["#0a1230", 15], ["#ffffff", 7]]) { c.beginPath(); for (const [i, h] of [[0, -1], [1, 0], [2, 1]]) { const q = 1 - (t * 2.2 + i * 0.33) % 1, a = lx + rr * 0.3; c.moveTo(a + 26 + q * 26, ly + h * (18 + q * 20)); c.quadraticCurveTo(a + 60 + q * 24, ly + h * 34, a + 82 + q * 26, ly + h * (62 + q * 16)); } strich(c, lw, f); } c.restore(); }
        });
      });
    },
    front(c, s) {
      const t = s.t, e = aus(s, 0.16);
      // Schriftzug aus Klötzen springt beim Pusten auf den dunklen Schirm
      const k1 = smooth((t - 0.98) / 0.05); if (k1 > 0 && e > 0.03) { const q = 12.5 * (0.7 + 0.3 * back((t - 0.98) / 0.16)), l = torwort(); c.save(); c.globalAlpha *= k1 * e; c.translate(M, -42); c.rotate(-0.04); glow(c, 0, 0, 360, "169,214,83", 0.3); c.scale(q, q); c.imageSmoothingEnabled = false; c.drawImage(torrand(), -26, -10); c.drawImage(l, -l.width / 2, -l.height / 2); c.restore(); }
    },
  },
};

// ---------- Startseite: unter dem Deckenzelt ----------
const batterie = c => { const p = box(-56, -25, 104, 50, 10); schlag(c, p, 9, 12, 0.35); shape(c, box(44, -10, 14, 20, 4), CREMED, INK, 5); shape(c, p, lin(c, -25, 25, [[0, "#6f8bea"], [0.5, "#3d55b8"], [1, "#25357f"]]), INK, 7); inside(c, p, () => { c.fillStyle = GELB; c.fillRect(12, -30, 60, 60); c.fillStyle = GELBD; c.fillRect(12, 10, 60, 20); }); c.fillStyle = "rgba(255,255,255,.65)"; c.fillRect(-46, -17, 84, 6); c.fillStyle = INK; c.fillRect(22, -3, 14, 6); c.fillRect(26, -7, 6, 14); shape(c, p, null, INK, 7); };
function keks(c) { const p = q => { q.arc(0, 0, 66, 0.15, TAU - 0.95); q.quadraticCurveTo(22, -48, 22, -30); q.quadraticCurveTo(6, -14, 28, -4); q.quadraticCurveTo(38, 14, 65, 10); q.closePath(); }; c.save(); c.translate(0, 10); shape(c, p, "#8a4c20", INK, 8); c.restore(); shape(c, p, "#e2a452", INK, 7); inside(c, p, () => { c.fillStyle = "#f3c57c"; c.beginPath(); c.ellipse(-18, -22, 42, 30, -0.4, 0, TAU); c.fill(); }); kante(c, p, 7, 8, "#ffe0a0"); for (const [x, y, r] of [[-34, -18, 9], [-6, -42, 8], [-20, 14, 10], [12, 34, 9], [-46, 20, 6], [0, -10, 7]]) { shape(c, ell(x, y + 2, r + 1, r * 0.9), "#b5772f", null); shape(c, ell(x, y, r, r * 0.85), "#5b2a1c", null); shape(c, ell(x - 2, y - 3, r * 0.35, r * 0.25), "#a0623e", null); } }
/** kleines Modul zum Hinlegen; bild 0 Ball, 1 Schnecke, 2 Stern */
function modul(c, bild) { const p = q => { q.moveTo(-46, -58); q.lineTo(46, -58); q.quadraticCurveTo(54, -58, 54, -50); q.lineTo(54, 46); q.lineTo(42, 46); q.lineTo(42, 58); q.lineTo(-42, 58); q.lineTo(-42, 46); q.lineTo(-54, 46); q.lineTo(-54, -50); q.quadraticCurveTo(-54, -58, -46, -58); q.closePath(); }; schlag(c, p, 12, 12, 0.4); shape(c, p, lin(c, -58, 58, [[0, "#b9bdd0"], [1, "#777b98"]]), INK, 7); kante(c, p, 6, 6, "#eceef6"); c.beginPath(); for (const x of [-24, -8, 8, 24]) { c.moveTo(x, 49); c.lineTo(x, 56); } strich(c, 7, GELB); const l = box(-40, -40, 80, 74, 8); shape(c, l, [P[1], "#ffd98a", "#5b7fd6"][bild], INK, 5); inside(c, l, () => { c.fillStyle = [ROT, "#4f9a48", CREME][bild]; c.fillRect(-40, -40, 80, 14); }); if (bild === 0) maleBall(c, 0, 5, 20, 0); else if (bild === 1) klotz(c, schnecke(0, 1), -33, -17, 1); else sternchen(c, 0, 6, 23, 0, GELB); shape(c, l, null, INK, 5); }
/** Umriss von Knut als Riesenschatten an der Zeltwand, der Zipfel schwingt nach rechts */
const knutschatten = (x, y, r, t) => q => { const w = Math.sin(t * 3) * 0.05, X = v => x - v * r, Y = v => y + v * r; q.roundRect(x - r, y - r, r * 2, r * 2, [r * 0.2, r * 0.2, r * 0.42, r * 0.42]); q.roundRect(x - r * 0.98, y - r * 1.2, r * 1.96, r * 0.32, r * 0.14); q.moveTo(X(0.84), Y(-0.98)); q.bezierCurveTo(X(0.76), Y(-1.52), X(0.12), Y(-1.9), X(-0.42), Y(-1.74)); q.quadraticCurveTo(X(-0.95), Y(-1.5), X(-1.42), Y(-1.62 + w)); q.quadraticCurveTo(X(-0.8), Y(-1.24), X(-0.84), Y(-0.98)); q.closePath(); q.moveTo(X(-1.46) + r * 0.23, Y(-1.62 + w)); q.arc(X(-1.46), Y(-1.62 + w), r * 0.23, 0, TAU); };
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round"; const atem = Math.sin(t * 1.7), da = smooth((t - 0.2) / 1.2), hu = Math.abs(Math.sin(t * 3.4));
  // Zelt: tiefe Falten von der Spitze aus, im Lampenlicht warm
  faltentuch(c, 640, -150, -1.5, 1.5, 22, 8); const Z0 = rng(4);
  for (let i = 0; i < 44; i++) { const x = Z0(0, 1280), y = Z0(10, 520), r = Z0(8, 20); if (Math.abs(x - 640) < 190 && y < 420 || x > 610 && x < 1190 && y < 540) continue; nahtstern(c, x, y, r, Z0(0, 6)); }
  flicken(c, 86, 150, 0.9, -0.2);
  // Lichtkreis der Lampe auf der Zeltwand und darin Knuts Riesenschatten
  mitMisch(c, "multiply", () => { const g = c.createRadialGradient(720, 380, 260, 640, 380, 820); g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, "#a5aede"); g.addColorStop(1, "#4d559c"); c.fillStyle = g; c.fillRect(0, 0, 1280, 720); });
  const L = [398, 494], kreis = k => q => q.ellipse(900, 268, 272 * k, 250 * k, 0.06, 0, TAU);
  glow(c, 900, 268, 430, "255,160,70", 0.55); inside(c, kreis(1.07), () => { c.globalAlpha = 0.5; faltentuch(c, 640, -150, -1.5, 1.5, 22, 8, WARM); }); inside(c, kreis(1), () => { faltentuch(c, 640, -150, -1.5, 1.5, 22, 8, WARM); glow(c, 860, 270, 260, "255,240,170", 0.55); for (const [x, y, r, a] of [[1108, 330, 15, 0.3], [770, 92, 13, 0.2], [936, 46, 11, 0.5]]) sternchen(c, x, y, r, a, "#fff3c0"); });
  inside(c, kreis(1.07), () => inside(c, knutschatten(908, 318 - hu * 6, 132, t), () => faltentuch(c, 640, -150, -1.5, 1.5, 22, 8, TUCHD)));
  // Öffnung hinten rechts: Flur, Tür, Pantoffeln
  const oe = q => { q.moveTo(990, 580); q.bezierCurveTo(990, 440, 1040, 330, 1128, 280); q.bezierCurveTo(1216, 330, 1276, 440, 1284, 580); q.closePath(); };
  schlag(c, oe, 14, 12, 0.45); shape(c, oe, "#100d30", INK, 9); inside(c, oe, () => {
    c.fillStyle = lin(c, 280, 500, [[0, "#1a1849"], [1, "#2d2b68"]]); c.fillRect(960, 260, 340, 240); c.fillStyle = "#1b1740"; c.fillRect(960, 494, 340, 120);
    const T = box(1062, 250, 148, 244, 4); shape(c, T, "#453f86", INK, 6); kante(c, T, 6, 0, "#625cae"); for (const y of [306, 398]) for (const x of [1078, 1142]) { shape(c, box(x, y, 52, 74, 5), "#38336f", "#262255", 4); c.fillStyle = "#544d9a"; c.fillRect(x + 4, y + 68, 44, 4); } shape(c, ell(1196, 404, 8), GELB, INK, 4);
    glow(c, 1136, 496, 190, "255,206,104", 0.95, 0.55); c.fillStyle = "#fff3b6"; c.fillRect(1062, 480, 148, 16); c.fillRect(1055, 262, 6, 234); c.fillStyle = lin(c, 494, 590, [[0, "rgba(255,222,120,.9)"], [1, "rgba(255,200,90,.15)"]]); c.beginPath(); c.moveTo(1062, 496); c.lineTo(1210, 496); c.lineTo(1262, 600); c.lineTo(1000, 600); c.fill();
    for (const s of [-1, 1]) { const geht = da < 1 ? 1 : 0, wi = Math.sin(da * 15 + s * 1.57), x = 1136 + s * 27 + (1 - da) * 170 + geht * wi * 12, y = 496 - geht * Math.max(0, wi) * 9; c.fillStyle = "#1a1440"; c.beginPath(); c.moveTo(x - 21, y); c.quadraticCurveTo(x - 23, y - 26, x, y - 27); c.quadraticCurveTo(x + 23, y - 26, x + 21, y); c.fill(); c.beginPath(); c.arc(x, y - 27, 9, 0, TAU); c.fill(); c.fillStyle = "rgba(26,20,64,.72)"; const e = x + (x - 1136) * 0.5; c.beginPath(); c.moveTo(x - 21, 498); c.lineTo(x + 21, 498); c.lineTo(e + 30, 600); c.lineTo(e - 32, 600); c.fill(); }
  });
  { const p = () => { c.beginPath(); c.moveTo(984, 588); c.bezierCurveTo(984, 436, 1036, 324, 1128, 272); c.bezierCurveTo(1222, 324, 1282, 436, 1290, 588); }; p(); strich(c, 30, INK); strich(c, 19, "#3f51b8"); c.save(); c.translate(-4, -4); p(); strich(c, 5, "#8ea0f2"); c.restore(); }
  // Matratze mit Laken
  { const p = q => { q.moveTo(-20, 566); q.quadraticCurveTo(300, 528, 640, 534); q.quadraticCurveTo(1000, 528, 1300, 566); q.lineTo(1300, 760); q.lineTo(-20, 760); q.closePath(); }; shape(c, p, lin(c, 530, 720, [[0, "#ffdfa6"], [0.5, "#d99c78"], [1, "#8c5470"]]), INK, 8); inside(c, p, () => { for (const [x, y, u, v, b] of [[-40, 640, 260, 590, 22], [40, 730, 330, 690, 26], [960, 600, 1320, 640, 24], [1000, 700, 1300, 700, 26], [980, 560, 1080, 600, 16]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + u) / 2, y - 26, u, v); strich(c, b, "rgba(120,60,90,.32)"); c.save(); c.translate(0, -b * 0.6); strich(c, b * 0.4, "rgba(255,240,200,.55)"); c.restore(); } c.fillStyle = "rgba(60,20,80,.4)"; c.beginPath(); c.ellipse(760, 706, 420, 60, 0.02, 0, TAU); c.fill(); }); }
  // Modul steckt hinten in der Konsole, die Wollmaus schaut heraus
  { const p = q => { q.moveTo(792, 414); q.lineTo(906, 414); q.quadraticCurveTo(918, 414, 919, 426); q.lineTo(926, 524); q.lineTo(782, 524); q.lineTo(780, 426); q.quadraticCurveTo(780, 414, 792, 414); q.closePath(); }; at(c, 938, 516, 0.12, 1, () => wollmaus(c, 25, t, false)); shape(c, p, lin(c, 414, 524, [[0, "#c9ccda"], [1, "#7f83a0"]]), INK, 7); kante(c, p, -7, 7, "#f6f6ff"); const l = box(800, 436, 98, 90, 8); shape(c, l, "#8fce4d", INK, 5); inside(c, l, () => { c.fillStyle = ROT; c.fillRect(798, 434, 104, 18); }); maleBall(c, 849, 488, 24, 0); }
  // Konsole
  const ko = d => q => { q.moveTo(376, 510 + d); q.lineTo(904, 510 + d); q.quadraticCurveTo(932, 510 + d, 942, 536 + d); q.lineTo(1008, 652 + d); q.quadraticCurveTo(1022, 688 + d, 974, 688 + d); q.lineTo(306, 688 + d); q.quadraticCurveTo(258, 688 + d, 272, 652 + d); q.lineTo(338, 536 + d); q.quadraticCurveTo(348, 510 + d, 376, 510 + d); q.closePath(); };
  shape(c, ko(36), lin(c, 690, 730, [[0, "#a01f2c"], [1, "#5f1026"]]), INK, 9); shape(c, ko(0), lin(c, 510, 690, [[0, "#c9302c"], [0.35, "#ee4a32"], [1, "#ff7f5c"]]), INK, 8); kante(c, ko(0), 0, -7, "#ffb08c"); kante(c, ko(0), 8, 0, "#ffc49a");
  const sr = k => q => { q.moveTo(456 - k, 520 - k * 0.6); q.lineTo(824 + k, 520 - k * 0.6); q.lineTo(852 + k, 612 + k * 0.5); q.lineTo(428 - k, 612 + k * 0.5); q.closePath(); }; shape(c, sr(16), "#262250", INK, 6); kante(c, sr(16), 0, -4, "#6f6ab8"); shape(c, sr(0), "#8fce4d", INK, 5);
  inside(c, sr(0), () => { // kleines Spielfeld auf dem Schirm
    const X = (u, y) => 640 + u * (184 + (y - 520) * 0.31), z = 10; for (let j = 0; j < z; j++) { const y = 520 + j * 9.3; for (let i = -5; i < 5; i++) { c.fillStyle = (i + 10) % 2 ? "#a9e05f" : "#c4f07a"; c.fillRect(X(i / 5, y), y, 40 + j, 9.8); } } c.fillStyle = "#fffde0"; c.fillRect(637, 520, 7, 100); for (const s of [-1, 1]) for (let j = 1; j < 9; j++) c.fillRect(X(s * 0.72, 520 + j * 9.3) - 3, 520 + j * 9.3, 6, 9.8); c.fillRect(X(-0.72, 529), 527, X(0.72, 529) - X(-0.72, 529), 5); for (let a = 0; a < 40; a++) { const w = a / 40 * TAU; c.fillRect(Math.round((640 + Math.cos(w) * 78) / 5) * 5, Math.round((566 + Math.sin(w) * 30) / 4) * 4, 8, 6); }
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.moveTo(760, 510); c.lineTo(800, 510); c.lineTo(770, 620); c.lineTo(724, 620); c.fill(); c.fillStyle = "rgba(30,60,60,.35)"; c.beginPath(); c.ellipse(676, 556, 104, 20, 0, 0, TAU); c.fill();
  });
  c.save(); c.transform(1, 0, -0.18, 0.72, 0, 0); kreuz(c, 372 + 0.18 * 878, 878, 58, 0, 6); c.restore(); for (const [x, y] of [[870, 660], [932, 614]]) at(c, x, y, 0, 1, () => { schlag(c, ell(0, 0, 36), 10, 10, 0.3); knopf(c, 0, 0, 31, 0, 6); }, 0.72);
  { const an = 0.55 + 0.45 * Math.sin(t * 5); glow(c, 896, 556, 30, "255,80,60", an); shape(c, ell(896, 556, 8, 6), an > 0.4 ? "#ffd0b8" : "#8d1a27", INK, 4); }
  // Lichtkegel und grünes Schirmlicht
  mitMisch(c, "screen", () => { c.beginPath(); c.moveTo(L[0] - 12, L[1] - 40); c.lineTo(700, 92); c.quadraticCurveTo(930, 10, 1100, 130); c.lineTo(1000, 480); c.lineTo(L[0] + 12, L[1] + 38); c.closePath(); c.fillStyle = linX(c, L[0], 1080, [[0, "rgba(255,236,160,.75)"], [0.35, "rgba(255,206,110,.26)"], [0.75, "rgba(255,200,110,0)"], [1, "rgba(255,200,110,0)"]]); c.fill(); c.beginPath(); c.moveTo(440, 600); c.lineTo(400, 250); c.lineTo(880, 250); c.lineTo(840, 600); c.closePath(); c.fillStyle = lin(c, 250, 600, [[0, "rgba(170,230,90,0)"], [0.62, "rgba(180,235,95,.03)"], [1, "rgba(190,240,100,.6)"]]); c.fill(); });
  h.kopf(640, 396 - hu * 5, 128, { mood: "happy", look: 0 });
  mitMisch(c, "soft-light", () => glow(c, 640, 570, 200, "200,255,90", 0.9, 0.6));
  h.ball(816, 372 - hu * 62, 27);
  // Klötze steigen aus dem Schirm, Staub im Licht
  for (let i = 0; i < 16; i++) { const [u, v] = streu(i + 9), q = (v + t * 0.16) % 1, x = 450 + u * 380, y = 590 - q * 260, g = 11 * (1 - q * 0.7); if (Math.abs(x - 640) < 134) continue; c.globalAlpha = (1 - q) * 0.95; c.fillStyle = "#2f6b46"; c.fillRect(x - g / 2 - 3, y - g / 2 - 3, g + 6, g + 6); c.fillStyle = ["#d9f58a", "#fff6c8", "#8fce4d"][i % 3]; c.fillRect(x - g / 2, y - g / 2, g, g); } c.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { const [u, v] = streu(i + 4), q = (u + t * 0.02) % 1, w = mix(34, 210, q), x = mix(400, 1040, q), y = mix(486, 250, q) + (v - 0.5) * 2 * w + Math.sin(t + i) * 6; if (Math.abs(x - 640) < 134 && y > 200) continue; c.fillStyle = `rgba(255,248,205,${0.45 + 0.45 * v})`; c.beginPath(); c.arc(x, y, 2 + (i % 4) * 1.2, 0, TAU); c.fill(); }
  // Teddy: Schatten auf der Decke, Licht von rechts, schaut zur Tür
  c.save(); c.fillStyle = "rgba(10,8,50,.4)"; c.beginPath(); c.ellipse(120, 400, 170, 150, 0, 0, TAU); c.ellipse(60, 270, 60, 60, 0, 0, TAU); c.fill(); c.restore();
  at(c, 176, 376 + atem * 2, 0, 1, () => {
    const b = ell(-6, 218, 130, 152 - atem * 2); shape(c, b, TF, INK, 9); inside(c, b, () => { c.fillStyle = "rgba(110,52,60,.5)"; c.beginPath(); c.rect(-300, 0, 600, 500); c.ellipse(34, 200, 124, 160, 0, 0, TAU); c.fill("evenodd"); shape(c, ell(14, 236, 82, 100), TB, null); c.fillStyle = "rgba(190,120,90,.5)"; c.beginPath(); c.ellipse(-46, 250, 46, 110, 0.1, 0, TAU); c.fill(); }); kante(c, b, -12, 6, "#ffc882");
    for (const [x, a] of [[-90, 0.25], [92, -0.25]]) { const f = ell(x, 332, 62, 50, a); shape(c, f, TF, INK, 8); kante(c, f, -8, 8, TH); shape(c, ell(x, 340, 34, 26, a), TB, null); }
    at(c, 0, 0, -0.03 + atem * 0.008, 1, () => teddykopf(c, [mix(0.7, 1, da), 0.1], 1, da));
    arm(c, [-96, 150], [-90, 100], [mix(-60, 6, da), mix(150, 60, da)], 50, 1);
  });
  schlag(c, ell(L[0] - 60, L[1] + 40, 90, 20), 20, 40, 0.3); at(c, L[0], L[1], -0.3, 0.9, () => taschenlampe(c, 1, true, true)); glow(c, L[0] + 4, L[1], 84, "255,250,200", 0.9); arm(c, [236, 504], [262, 556], [304, 526], 46, 1);
  // Proviant
  at(c, 1070, 640, -0.12, 0.92, () => modul(c, 1)); at(c, 1166, 602, 0.2, 0.8, () => modul(c, 2)); at(c, 1146, 696, -0.1, 0.86, () => batterie(c)); at(c, 1238, 650, 0.2, 0.86, () => { K.schatten(c, 14, 70, 0.4, 24); keks(c); }); for (const [x, y, r] of [[1262, 582, 8], [1206, 706, 7], [1118, 568, 6]]) kruemel(c, x, y, r, x);
  // dunkler Saum ganz vorn
  for (const D of [0, 1]) { c.save(); if (D) { c.translate(1280, 0); c.scale(-1, 1); } const p = q => { q.moveTo(-40, 650); q.quadraticCurveTo(26, 660, 54, 698); q.quadraticCurveTo(130, 706, 230, 740); q.lineTo(-40, 760); q.closePath(); }; shape(c, p, "#131a50", INK, 8); kante(c, p, -6, 8, D ? "#3d50b4" : "#7a6fb4"); nahtstern(c, 20, 700, 12, 0.4); c.restore(); }
}

export default {
  name: "Unter der Bettdecke", satz: "Licht aus, Decke drüber, weiterspielen: eine Saison in einer alten Handkonsole.", zeit: 2.85, szenen: [0.55, 1.32, 2.85], filmdauer: 10,
  arena, hinten: hintenA, vorn: vornA, lage,
  kopf: {
    name: "Knopfauge Knut", char: { skin: ROT, hair: NACHT, acc: "#ff6a4d" }, stil: knut,
    superName: "Um die Ecke", superSatz: "Der Ball fliegt links aus dem Bild und kommt rechts wieder herein. Ein Pfeil zeigt wo.", superFarbe: "#a9d653",
    superbild: {
      zeit: 1, arena: "stadion", chars: ["idee", "nala"], schuhe: undefined,
      lage: t => ({ p: [{ x: M - 420, h: 0, dir: -1, mood: "angry", kick: 1.2 }, { x: M + 330, h: 0, dir: 1, mood: "sad" }], b: { x: 6 - (t - 1) * 500, y: 250, r: 34, vx: 0, vy: 0, a: t * 5 } }),
      hinten(c, s) { ecke(c, s.t, 0); ecke(c, s.t, 1); },
      vorn(c, s) { maleBall(c, s.b.x, s.b.y, 40, s.t * 5); maleBall(c, W + s.b.x, s.b.y, 40, s.t * 5); },
    },
  },
  schuh, ball, rahmen, tor, knopf: GELB, start,
};
