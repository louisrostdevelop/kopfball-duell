// Radi Radiergummi: schiefer Radierblock, der die Latte vom gegnerischen Tor wegrubbelt.
import * as K from "../kit.js";
const { INK, TAU, W, ell, shape, inside, lin, rng, mix, box, drawBall } = K;
const ROSA = "#ff7fb4", ROSA2 = "#e0568f", HELL = "#ffb3d3", BLAU = "#3f63d8", BLAU2 = "#2a439f", BLAU3 = "#7c9bff", CREME = "#fff3d6", GRAU = "#5d6379";

// ---------- Figur (Einheit = Radius, Blick nach rechts) ----------
/** Vorderfläche des Blocks: h0 Oberkante, ab = Breite, tief = Höhe der rund weggerubbelten Ecke */
const block = (h0, ab, unten, tief) => c => {
  c.moveTo(-0.78, h0 + 0.02); c.lineTo(0.93 - ab, h0);
  c.bezierCurveTo(0.93 - ab * 0.42, h0 + 0.01, 0.94, h0 + tief * 0.4, 0.94, h0 + tief);
  c.lineTo(0.96, unten - 0.16); c.quadraticCurveTo(0.96, unten, 0.8, unten); c.lineTo(-0.74, unten); c.quadraticCurveTo(-0.9, unten, -0.9, unten - 0.16);
  c.lineTo(-0.92, h0 + 0.16); c.quadraticCurveTo(-0.92, h0 + 0.02, -0.78, h0 + 0.02); c.closePath();
};
/** Seitenfläche links dahinter */
const seite = (h0, unten) => c => { c.moveTo(-0.8, h0 + 0.02); c.lineTo(-1.05, h0 + 0.2); c.quadraticCurveTo(-1.13, h0 + 0.26, -1.13, h0 + 0.36); c.lineTo(-1.1, unten - 0.26); c.quadraticCurveTo(-1.08, unten - 0.14, -0.98, unten - 0.09); c.lineTo(-0.74, unten); c.closePath(); };
/** Radierkrümel: kleine gerollte Würstchen */
const kruemel = (c, x, y, s, a, col, L) => { c.save(); c.translate(x, y); c.rotate(a); const w = () => { c.beginPath(); c.moveTo(-s * 0.75, s * 0.12); c.quadraticCurveTo(0, -s * 0.55, s * 0.75, s * 0.15); }; w(); c.lineWidth = s * 0.72 + L * 1.1; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * 0.72; c.strokeStyle = col; c.stroke(); c.restore(); };
/** Bleistiftkrakel als Zickzack */
const krakel = (c, x, y, w, h, n, col, lw, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(-w + 2 * w * i / n, (i % 2 ? h : -h)); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); c.restore(); };

function figur(c, mood, t, L, klein) {
  const froh = mood === "happy", trau = mood === "sad", rub = mood === "rubbelt", zorn = mood === "angry" || rub;
  const h0 = froh ? -1.52 : trau ? -0.36 : -1.42, ab = trau ? 1.0 : rub ? 1.3 : 1.12, tief = trau ? 0.42 : 0.58, u = trau ? 1.02 : 1.0;
  const wackel = zorn ? Math.sin(t * 30) * 0.02 : Math.sin(t * 2.4) * 0.015;
  const neig = (froh ? -0.1 : trau ? 0.0 : rub ? 0.26 : zorn ? 0.2 : 0.07) + wackel;
  const pf = block(h0, ab, u, tief), se = seite(h0, u), beide = k => { pf(k); se(k); };
  const by = froh ? -0.92 : trau ? -0.12 : -0.84, bh = 0.35;       // Banderole
  // fliegende Krümel hinter dem Kopf
  if (froh) for (let i = 0; i < 9; i++) { const a = -2.95 + i * 0.35, q = 1.46 + (i % 3) * 0.17 + Math.sin(t * 3 + i) * 0.05; kruemel(c, Math.cos(a) * q, Math.sin(a) * q * 0.98 - 0.12, klein ? 0.15 : 0.12, i * 1.3 + t, [ROSA, HELL, BLAU3][i % 3], L); }
  if (zorn) for (let i = 0; i < 6; i++) { const q = 0.18 + i * 0.2, w = (t * 2 + i * 0.37) % 1; kruemel(c, 0.62 - q * 1.75 - w * 0.1, -1.3 - Math.sin(q * 2.4) * 0.34 + (i % 2) * 0.16, 0.12 - i * 0.008, i * 1.7, i % 3 ? ROSA : HELL, L); }
  if (trau) for (const [x, y, s, a] of [[-1.3, 0.93, 0.13, 0.4], [1.2, 0.95, 0.14, 2], [1.42, 0.98, 0.09, 1], [1.1, 0.78, 0.1, 3.4]]) kruemel(c, x, y, s, a, ROSA, L);
  c.save(); c.translate(0, 1); c.rotate(neig); if (froh) c.scale(0.96, 1); c.translate(0, -1);
  const band0 = k => { k.translate(0, by + bh / 2); k.rotate(trau ? 0.24 : -0.02); k.translate(0, -bh / 2); };
  // weißer Rand
  c.beginPath(); beide(c); c.save(); band0(c); c.rect(-1.17, 0, 2.18, bh); c.restore(); c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; c.lineJoin = "round"; c.stroke();
  // Seitenfläche
  // blauer Fuß des Blocks, schräg geteilt wie bei echten Schulradierern
  const fuss = k => { k.moveTo(-0.95, u - (trau ? 0.2 : 0.32)); k.lineTo(1.1, u - (trau ? 0.05 : 0.1)); k.lineTo(1.1, u + 0.2); k.lineTo(-0.95, u + 0.2); k.closePath(); };
  shape(c, se, "#c24a80", null); inside(c, se, () => { c.fillStyle = BLAU2; c.beginPath(); c.moveTo(-1.3, u - 0.52); c.lineTo(-0.9, u - (trau ? 0.2 : 0.32)); c.lineTo(-0.7, u + 0.2); c.lineTo(-1.3, u + 0.2); c.fill(); }); shape(c, se, null, INK, L);
  // Vorderfläche
  shape(c, pf, lin(c, h0, 1, [[0, "#ffa3ca"], [0.5, ROSA], [1, ROSA2]]), null);
  inside(c, pf, () => {
    c.beginPath(); fuss(c); c.fillStyle = lin(c, u - 0.4, u, [[0, BLAU3], [0.4, BLAU], [1, BLAU2]]); c.fill(); c.beginPath(); c.moveTo(-0.95, u - (trau ? 0.2 : 0.32)); c.lineTo(1.1, u - (trau ? 0.05 : 0.1)); c.lineWidth = L * 0.6; c.strokeStyle = INK; c.stroke();
    // abgerubbelte Ecke: heller, rauer Anschnitt (heiß: glühend)
    const anschnitt = k => { const x0 = 0.93 - ab - 0.1, y1 = h0 + tief + 0.1, n = 30; k.moveTo(x0, h0 - 0.1); for (let i = 0; i <= n; i++) { const q = i / n, w = 0.022 * Math.sin(q * 19); k.lineTo(x0 + (0.9 - x0) * q - w, h0 + (y1 - h0) * q ** 1.7 + 0.13 + w); } k.lineTo(1.4, y1); k.lineTo(1.4, h0 - 0.4); k.closePath(); };
    c.beginPath(); anschnitt(c); c.fillStyle = "#ffeaf3"; c.fill(); c.lineWidth = L * 0.45; c.strokeStyle = "rgba(200,60,120,.55)"; c.stroke();
    if (zorn) { const g = c.createRadialGradient(0.55, h0 + 0.12, 0.02, 0.55, h0 + 0.12, 0.8); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.3, "#ff8a4a"); g.addColorStop(0.65, "rgba(255,40,100,.75)"); g.addColorStop(1, "rgba(255,40,100,0)"); c.fillStyle = g; c.fillRect(-1, h0 - 0.5, 3, 2); }
    // Glanz links
    c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.roundRect(-0.8, h0 + 0.12, 0.1, Math.max(0.2, 0.42 - h0) * 0.8, 0.05); c.fill();
  });
  shape(c, pf, null, INK, L);
  // ---- Gesicht ----
  const fx = 0.14, ey = froh ? 0.0 : trau ? 0.42 : 0.1, my = trau ? 0.76 : 0.57;
  c.fillStyle = "rgba(255,60,120,.32)"; if (!trau) for (const x of [-0.58, 0.76]) { c.beginPath(); c.ellipse(x, 0.42, 0.14, 0.09, 0, 0, TAU); c.fill(); }
  if (froh) for (const s of [-1, 1]) { c.beginPath(); c.arc(fx + s * 0.31, ey + 0.13, 0.19, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = L * 1.15; c.strokeStyle = INK; c.stroke(); }
  else for (const s of [-1, 1]) {
    const x = fx + s * 0.29, rx = trau ? 0.26 : 0.265, ry = trau ? 0.29 : zorn ? 0.26 : 0.31;
    shape(c, ell(x, ey, rx, ry), "#fff", INK, L * 0.75);
    inside(c, ell(x, ey, rx, ry), () => {
      const px = x + (trau ? 0.02 : 0.085), py = ey + (trau ? 0.1 : rub ? -0.02 : zorn ? 0.03 : 0.01) - (rub ? 0.05 : 0);
      c.fillStyle = INK; c.beginPath(); c.ellipse(px, py, 0.135, 0.155, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(px - 0.045, py - 0.055, 0.05, 0, TAU); c.fill(); c.beginPath(); c.arc(px + 0.05, py + 0.06, 0.022, 0, TAU); c.fill();
      if (zorn) { c.beginPath(); c.moveTo(x - 0.4, ey - 0.4); c.lineTo(x + 0.4, ey - 0.4); c.lineTo(x + 0.4, ey - (s > 0 ? 0.25 : 0.06)); c.lineTo(x - 0.4, ey - (s > 0 ? 0.06 : 0.25)); c.closePath(); c.fillStyle = "#e8588f"; c.fill(); c.lineWidth = L * 0.8; c.strokeStyle = INK; c.stroke(); }
      else if (!trau && s < 0) { c.fillStyle = "#f77dae"; c.fillRect(x - 0.4, ey - 0.4, 0.8, 0.27); c.beginPath(); c.moveTo(x - 0.4, ey - 0.13); c.lineTo(x + 0.4, ey - 0.13); c.lineWidth = L * 0.8; c.strokeStyle = INK; c.stroke(); }
    });
  }
  // Mund
  c.lineWidth = L; c.strokeStyle = INK;
  if (froh || rub) {
    const w = froh ? 0.36 : 0.3, m = k => { k.moveTo(fx - w, my - 0.12); k.quadraticCurveTo(fx, my - 0.03, fx + w, my - 0.14); k.quadraticCurveTo(fx + w * 0.8, my + 0.32, fx, my + 0.31); k.quadraticCurveTo(fx - w * 0.8, my + 0.3, fx - w, my - 0.12); };
    shape(c, m, "#7a1436", null); inside(c, m, () => { c.fillStyle = "#fff"; c.fillRect(fx - 0.17, my - 0.16, 0.36, 0.19); c.fillStyle = INK; c.fillRect(fx - 0.005, my - 0.16, L * 0.45, 0.19); c.fillStyle = "#ff6f8f"; c.beginPath(); c.ellipse(fx + 0.02, my + 0.3, 0.2, 0.13, 0, 0, TAU); c.fill(); }); shape(c, m, null, INK, L * 0.85);
  } else if (trau) { c.beginPath(); c.moveTo(fx - 0.17, my + 0.05); c.quadraticCurveTo(fx - 0.06, my - 0.06, fx + 0.02, my + 0.02); c.quadraticCurveTo(fx + 0.1, my + 0.07, fx + 0.2, my + 0.01); c.stroke(); }
  else if (zorn) { shape(c, box(fx - 0.29, my - 0.09, 0.58, 0.25, 0.09), "#fff", INK, L * 0.85); c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(fx - 0.29 + i * 0.145, my - 0.08); c.lineTo(fx - 0.29 + i * 0.145, my + 0.15); } c.moveTo(fx - 0.28, my + 0.035); c.lineTo(fx + 0.28, my + 0.035); c.lineWidth = L * 0.45; c.stroke(); }
  else {
    const m = k => { k.moveTo(fx - 0.2, my + 0.03); k.quadraticCurveTo(fx + 0.12, my + 0.14, fx + 0.38, my - 0.13); };
    shape(c, box(fx + 0.02, my + 0.05, 0.13, 0.13, 0.03), "#fff", INK, L * 0.6); c.beginPath(); m(c); c.lineWidth = L * 1.05; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(fx + 0.33, my - 0.18); c.lineTo(fx + 0.45, my - 0.09); c.stroke();
  }
  // ---- Banderole aus Heftpapier: sitzt als Stirnband, rutscht im Kummer über ein Auge ----
  c.save(); band0(c);
  const bl = -1.17, br = 1.0, ba = k => { k.moveTo(bl, 0.13 - (trau ? 0.08 : 0)); k.lineTo(-0.92, 0); k.lineTo(br, 0); k.lineTo(br + 0.02, bh); k.lineTo(-0.92, bh); k.lineTo(bl + 0.02, bh - (trau ? 0.05 : 0.1)); k.closePath(); };
  shape(c, ba, lin(c, 0, bh, [[0, "#fffdf0"], [0.6, CREME], [1, "#ecd6a4"]]), null);
  inside(c, ba, () => { c.fillStyle = "#d9c08d"; c.fillRect(bl - 0.1, -0.1, -0.92 - bl + 0.1, 1); c.lineWidth = L * 0.42; c.strokeStyle = "#8fb4ee"; c.beginPath(); for (const k of [0.3, 0.55, 0.8]) { c.moveTo(-0.92, bh * k); c.lineTo(1.2, bh * k); } c.stroke(); c.strokeStyle = "#ff6a6a"; c.lineWidth = L * 0.6; c.beginPath(); c.moveTo(0.72, 0); c.lineTo(0.72, bh); c.stroke(); });
  shape(c, ba, null, INK, L * 0.95); c.beginPath(); c.moveTo(-0.92, 0); c.lineTo(-0.92, bh); c.lineWidth = L * 0.6; c.strokeStyle = INK; c.stroke();
  c.restore();
  // Brauen: dicke dunkle Balken, frei auf Rosa
  const bb = (x, y, r, w = 0.2) => { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.moveTo(-w, 0.03); c.quadraticCurveTo(0, -0.05, w, 0.03); c.lineWidth = Math.max(0.115, L * 1.3); c.strokeStyle = INK; c.stroke(); c.restore(); };
  if (froh) { bb(fx - 0.33, -0.36, -0.2, 0.17); bb(fx + 0.33, -0.36, 0.2, 0.17); }
  else if (zorn) { bb(fx - 0.32, -0.25, 0.42, 0.25); bb(fx + 0.33, -0.25, -0.42, 0.25); }
  else if (!trau) { bb(fx - 0.33, -0.21, 0.12); bb(fx + 0.33, -0.33, -0.2); }
  // Träne
  if (trau) shape(c, k => { k.moveTo(-0.32, 0.58); k.quadraticCurveTo(-0.13, 0.86, -0.32, 0.88); k.quadraticCurveTo(-0.51, 0.86, -0.32, 0.58); }, "#8fe0ff", INK, L * 0.6);
  // Hitze an der Ecke
  if (zorn) { c.strokeStyle = "#ff3f7f"; c.lineWidth = L * 0.9; for (const [x, y, a] of [[0.2, h0 - 0.16, 0], [0.62, h0 - 0.04, 0.4], [0.98, h0 + 0.22, 0.8]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0.05); c.quadraticCurveTo(0.09, -0.04, 0, -0.12); c.quadraticCurveTo(-0.08, -0.2, 0.01, -0.28); c.lineWidth = L * 2; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = L; c.strokeStyle = "#ff3f7f"; c.stroke(); c.restore(); } }
  c.restore();
}
let alpha0 = 1;
const malen = (c, x, y, r, dir, mood, t) => { const L = Math.max(2, r * 0.085) / r; c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round"; figur(c, mood, t, L, r < 30); c.restore(); };

// ---------- Superbild ----------
// Eigene Nahaufnahme am Tor des Gegners, in Bildpunkten 1920 × 1080 über das fertige Spielbild gelegt (Anzeige bleibt darüber)
const BP = W / 1920, nah = (c, fn) => { c.save(); c.translate(0, 720 - 1080 * BP); c.scale(BP, BP); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const TX = 1140, HX = 1690, ALT = 612, NEU = 254, BO = 972, DX = -44, DY = -62, HZ = 560;         // Pfosten links und rechts, alte und neue Latte, Boden, Flucht nach hinten, Rasenkante
const ORANGE = "#ff7a1f", hin = (x, y) => [x + (x < 1400 ? -DX : DX) * 0.9, y + DY];
const rohr = (c, x1, y1, x2, y2, w, dunkel = 0) => { const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l * w * 0.22, ny = (x2 - x1) / l * w * 0.22, s = (dx, dy, q, col) => { c.beginPath(); c.moveTo(x1 + dx, y1 + dy); c.lineTo(x2 + dx, y2 + dy); c.lineWidth = q; c.strokeStyle = col; c.stroke(); }; s(0, 0, w + 12, INK); s(0, 0, w, K.shade("#eef3fb", -dunkel)); s(-nx, -ny, w * 0.3, "rgba(20,30,70,.22)"); s(nx, ny, w * 0.28, "#fff"); };
const netz = (c, a, b, d, e, n, m, col, w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); const p = (u, v) => [mix(mix(a[0], b[0], u), mix(e[0], d[0], u), v), mix(mix(a[1], b[1], u), mix(e[1], d[1], u), v)]; for (let i = -m; i <= n; i++) for (const s of [0, 1]) { const u0 = i / n, u1 = (i + m) / n, f = u => (s ? 1 - u : u); let v0 = 0, v1 = 1, q0 = u0, q1 = u1; if (q0 < 0) { v0 = -q0 / (q1 - q0); q0 = 0; } if (q1 > 1) { v1 = (1 - u0) / (u1 - u0); q1 = 1; } if (v1 <= v0) continue; c.moveTo(...p(f(q0), v0)); c.lineTo(...p(f(q1), v1)); } c.stroke(); };
/** Buntstiftbalken: dunkle Kontur, Orange, sichtbare Striche, leicht krumm */
const bunt = (c, x1, y1, x2, y2, w, seed = 1) => {
  const r = rng(seed * 97 + 3), l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l, N = Math.max(3, Math.round(l / 44)), P = [];
  for (let i = 0; i <= N; i++) { const q = i && i < N ? r(-3, 3) : 0; P.push([mix(x1, x2, i / N) + nx * q, mix(y1, y2, i / N) + ny * q]); }
  const zug = (o, q, col) => { c.beginPath(); P.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x + nx * o, y + ny * o)); c.lineWidth = q; c.strokeStyle = col; c.stroke(); };
  c.save(); zug(0, w + 12, INK); zug(0, w, ORANGE); zug(w * 0.26, w * 0.26, "#d9480f"); zug(-w * 0.24, w * 0.24, "#ffc07a");
  c.lineCap = "butt"; c.strokeStyle = "rgba(255,236,200,.8)"; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < l / 15; i++) { const q = r(0.02, 0.96), o = r(-0.4, 0.4) * w, d = r(14, 32) / l; c.moveTo(mix(x1, x2, q) + nx * o, mix(y1, y2, q) + ny * o); c.lineTo(mix(x1, x2, Math.min(1, q + d)) + nx * o, mix(y1, y2, Math.min(1, q + d)) + ny * o); } c.stroke(); c.restore();
};
/** gezeichnetes Netz, das sich um den Ball herum in Wellen zu ihm hin zieht */
const beulnetz = (c, x0, y0, x1, y1, bx, by, tief) => {
  const p = (x, y) => { const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy) || 1, k = Math.exp(-((d - 40) ** 2) / 9000) * tief; return [x + dx / d * k + k * 0.35, y + dy / d * k]; }, ST = 58, W0 = x1 - x0, H0 = y1 - y0;
  c.beginPath(); for (let k = -H0; k < W0; k += ST) for (const s of [0, 1]) { let an = false; for (let q = 0; q <= H0; q += 6) { const u = k + q; if (u < 0 || u > W0) { an = false; continue; } const [x, y] = p(s ? x1 - u : x0 + u, y0 + q); c[an ? "lineTo" : "moveTo"](x, y); an = true; } }
  c.lineWidth = 4.5; c.strokeStyle = "rgba(255,140,50,.85)"; c.stroke();
};
/** ruhige, dunkle Tribüne: drei Reihen Köpfe und Schultern, davor die Bande */
const raenge = (c, t) => {
  c.fillStyle = lin(c, 0, HZ, [[0, "#0b1338"], [1, "#1b2a66"]]); c.fillRect(0, 0, 1920, HZ);
  const r = rng(77);
  for (let q = 0; q < 5; q++) { const y = 80 + q * 98, s = 27 + q * 2; for (let x = (q % 2) * 40 - 20; x < 1960; x += 80) { const dx = r(-6, 6), h = Math.max(0, Math.sin(t * 5 + x)) * 7, an = c.globalAlpha, f = ["#26387f", "#2d4a94", "#5a3f63", "#23648a", "#31407a"][Math.floor(r(0, 5))], haut = ["#a87f72", "#7d5a58", "#5c4350", "#c09a86"][Math.floor(r(0, 4))]; c.globalAlpha = an;
    shape(c, K.box(x + dx - s * 1.05, y + s * 0.8 - h, s * 2.1, 110, s * 0.8), f, "#0d1538", 5); shape(c, ell(x + dx, y - h, s * 0.8), haut, "#0d1538", 5); inside(c, ell(x + dx, y - h, s * 0.8), () => { c.fillStyle = "#1c1f45"; c.fillRect(x + dx - s, y - h - s, s * 2, s * 0.75); }); } }
  c.fillStyle = lin(c, 0, HZ, [[0, "rgba(9,14,48,.88)"], [0.6, "rgba(9,14,48,.5)"], [1, "rgba(9,14,48,.28)"]]); c.fillRect(0, 0, 1920, HZ);
  c.fillStyle = INK; c.fillRect(0, HZ - 70, 1920, 78); c.fillStyle = lin(c, HZ - 62, HZ, [[0, "#2546b0"], [1, "#182f80"]]); c.fillRect(0, HZ - 62, 1920, 58);
  for (let i = 0; i < 9; i++) shape(c, K.star(90 + i * 218, HZ - 32, 19, 8), i % 2 ? "#ffd23f" : "#ff7fb4", null);
};
const P0 = [-60, 860], P1 = [800, -330], P2 = [1478, 420];
const bahn = u => { const v = 1 - u; return [v * v * P0[0] + 2 * u * v * P1[0] + u * u * P2[0], v * v * P0[1] + 2 * u * v * P1[1] + u * u * P2[1]]; };
/** Rest der alten Latte: läuft zur Lücke hin weich verwischt aus (x0 fest, x1 verschwunden) */
const rest = (c, x0, x1) => {
  const v = (rgb, a = 1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.5, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); return g; }, a = Math.min(x0, x1), w = Math.abs(x1 - x0);
  c.save(); c.fillStyle = v("238,243,251"); c.fillRect(a, ALT - 17, w, 34); c.fillStyle = v("150,162,190"); c.fillRect(a, ALT + 5, w, 12); c.fillStyle = v("255,255,255"); c.fillRect(a, ALT - 13, w, 8);
  c.lineCap = "butt"; c.lineWidth = 7; c.strokeStyle = v("16,22,58"); c.beginPath(); for (const y of [-19, 19]) { c.moveTo(x0, ALT + y); c.lineTo(x1, ALT + y); } c.moveTo(x0, ALT - 22); c.lineTo(x0, ALT + 22); c.stroke(); c.restore();
};
/** Ball, der im Papier selbst zur Zeichnung wird: rechte Hälfte Buntstift */
const zeichenball = (c, x, y, r, k) => {
  drawBall(c, "klassik", x, y, r, 0.5, 1, null, { t: 1 }); if (k <= 0) return;
  inside(c, q => { q.moveTo(x + r * 1.5, y - r * 1.5); const n = 8; for (let i = 0; i <= n; i++) q.lineTo(x + r * (0.32 - (i / n) * 0.42) + (i % 2 ? 7 : -7) + r * 2 * (1 - k), y + r * (-1.4 + 2.8 * i / n)); q.lineTo(x + r * 1.5, y + r * 1.5); q.closePath(); }, () => {
    shape(c, ell(x, y, r * 1.03), "#fff8e2", null); c.strokeStyle = "#3f63d8"; c.lineWidth = 6; for (const o of [0, 5]) { c.beginPath(); c.ellipse(x + o * 0.4, y - o * 0.4, r * 0.98 + o * 0.5, r * 0.98 - o * 0.3, o, 0, TAU); c.stroke(); }
    c.lineWidth = 5; const f = K.star(x + r * 0.42, y - 2, r * 0.38, r * 0.31, 5); c.beginPath(); f(c); c.stroke(); inside(c, f, () => krakel(c, x + r * 0.42, y, r * 0.5, r * 0.6, 11, "#3f63d8", 4)); c.beginPath(); for (const a of [-1.1, 0.1, 1.2]) { c.moveTo(x + r * 0.42 + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36); c.lineTo(x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98); } c.stroke(); });
};
const schuh = (c, x, y, r, dir, col, rot, t) => K.drawWornShoe(c, undefined, x, y, r, dir, col, rot, t);
const RR = 134;
function szene(c, t) {
  const r = rng(11), an = K.clamp(t, 0, 1), rx = 1084 + Math.sin(t * 22) * 9, ry = 776 + Math.sin(t * 11) * 4;
  raenge(c, t);
  // Rasen: helle Bühne unter Gegnerin und Tor, nur die Strafraumlinien
  c.fillStyle = lin(c, HZ, 1080, [[0, "#1f8f4c"], [0.35, "#33b862"], [1, "#2aa355"]]); c.fillRect(0, HZ, 1920, 540);
  for (let i = -3; i < 12; i += 2) { K.shape(c, K.poly([[960 + (i * 200 - 960) * 0.8, HZ], [960 + (i * 200 - 760) * 0.8, HZ], [960 + (i * 200 - 760) * 1.12, 1080], [960 + (i * 200 - 960) * 1.12, 1080]]), "rgba(0,70,45,.15)", null); }
  K.glow(c, 700, 860, 760, "214,255,150", 0.42, 0.42); c.fillStyle = lin(c, HZ, HZ + 60, [[0, "rgba(3,24,40,.5)"], [1, "rgba(3,24,40,0)"]]); c.fillRect(0, HZ, 1920, 60);
  c.strokeStyle = "rgba(255,255,255,.72)"; c.lineWidth = 8; c.beginPath(); c.moveTo(0, HZ + 74); c.lineTo(1920, HZ + 74); c.moveTo(430, HZ + 74); c.lineTo(270, 1090); c.stroke();
  // Heftpapier hinter dem Tor
  K.glow(c, 1440, 380, 640, "255,236,190", 0.5);
  const L0 = 1058, R0 = 1868, O = 108, U = 694, pa = k => { const q = rng(5); k.moveTo(L0, O); for (let x = L0; x <= R0; x += 40) k.lineTo(x, O + q(-6, 6)); for (let y = O; y < U; y += 36) k.lineTo(R0 + q(-7, 7), y); for (let x = R0; x >= L0; x -= 30) k.lineTo(x, U + q(-15, 15)); for (let y = U; y > O; y -= 36) k.lineTo(L0 + q(-7, 7), y); k.closePath(); };
  c.save(); c.translate(12, 16); shape(c, pa, "rgba(6,10,40,.45)", null); c.restore(); shape(c, pa, lin(c, O, U, [[0, "#fffdf2"], [1, "#fff0cf"]]), INK, 9);
  inside(c, pa, () => { c.strokeStyle = "rgba(120,165,235,.34)"; c.lineWidth = 3; c.beginPath(); for (let y = 156; y < U; y += 46) { c.moveTo(L0, y); c.lineTo(R0, y); } c.stroke(); c.strokeStyle = "rgba(255,90,90,.55)"; c.beginPath(); c.moveTo(1760, O); c.lineTo(1760, U); c.stroke(); });
  // Tor hinten: oben Buntstift, unten Rohr
  const f = hin(TX, NEU), g = hin(HX, NEU), fa = hin(TX, ALT), ga = hin(HX, ALT), fb = hin(TX, BO), gb = hin(HX, BO);
  inside(c, k => k.rect(TX, U - 4, HX - TX, BO - U), () => { c.fillStyle = "rgba(0,45,40,.5)"; c.fillRect(TX, U - 4, HX - TX, 400); });
  shape(c, K.poly([[TX, BO], [HX, BO], gb, fb]), "rgba(0,20,30,.3)", null);
  netz(c, [TX, NEU], [HX, NEU], g, f, 10, 2, "rgba(255,140,50,.8)", 4);
  rohr(c, ...fb, fa[0], ALT + 60, 10, 0.14); rohr(c, ...gb, ga[0], ALT + 60, 10, 0.14); rohr(c, ...gb, ...fb, 8, 0.14); rohr(c, HX, BO, ...gb, 8, 0.12); rohr(c, TX, BO, ...fb, 8, 0.12);
  bunt(c, fa[0], ALT + 60, ...f, 10, 2); bunt(c, ga[0], ALT + 60, ...g, 10, 3); bunt(c, ...f, ...g, 11, 4); bunt(c, HX, NEU, ...g, 11, 5); bunt(c, TX, NEU, ...f, 11, 9);
  // Netze: unten weiß, oben gemalt und vom Treffer ausgebeult
  netz(c, [TX, ALT + 62], [HX, ALT + 62], [HX, BO], [TX, BO], 9, 5, "rgba(255,255,255,.8)", 3.5);
  const [bx, by] = bahn(an), tr = K.smooth((t - 0.86) / 0.14); beulnetz(c, TX, NEU, HX, ALT - 34, P2[0], P2[1], 34 * tr);
  // Lücke: blasse Geisterlatte, darüber drei kräftige Radierzüge
  c.save(); c.setLineDash([20, 14]); c.lineCap = "butt"; c.lineWidth = 5; c.strokeStyle = "rgba(70,82,125,.62)"; c.beginPath(); for (const y of [-19, 19]) { c.moveTo(1250, ALT + y); c.lineTo(1560, ALT + y); } c.stroke(); c.restore();
  // drei breite Radierzüge quer über die Latte: Papier blank gerieben, Rand rosa verschmiert
  for (const [x, h] of [[1336, 50], [1424, 58], [1512, 48]]) { const zug = (o, w, col, l = 1) => { c.beginPath(); c.moveTo(x - 34 * l + o, ALT + h * l); c.quadraticCurveTo(x - 6 + o, ALT + 6, x + 34 * l + o, ALT - h * l); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }; zug(0, 58, "rgba(255,120,175,.38)"); zug(0, 46, "#ffd3e4"); zug(-3, 32, "#fff6f2"); zug(-14, 3, "rgba(110,118,155,.55)", 0.8); zug(3, 3, "rgba(110,118,155,.45)", 0.95); zug(15, 4, "rgba(235,95,150,.6)", 0.7); }
  // Pfosten in einer Flucht
  rohr(c, TX, BO, HX, BO, 9, 0.06); rohr(c, HX, BO, HX, ALT, 24); rohr(c, TX, BO, TX, ALT, 24);
  bunt(c, HX, ALT - 22, HX, NEU, 25, 7); bunt(c, TX, ALT - 22, TX, NEU, 25, 6); bunt(c, TX, NEU, HX, NEU, 28, 8);
  rest(c, HX + 15, 1500); rest(c, TX - 15, 1290);
  // Maß am Blattrand: zwei gleiche Pfeile übereinander, das Tor ist doppelt so hoch
  for (const [y0, y1, col] of [[NEU, ALT - 18, ORANGE], [ALT + 18, BO - 8, "#ffffff"]]) for (const [w, q] of [[19, INK], [9, col]]) { const x = 1798; c.lineWidth = w; c.strokeStyle = q; c.beginPath(); c.moveTo(x, y0 + 6); c.lineTo(x, y1 - 6); c.moveTo(x - 24, y0 + 30); c.lineTo(x, y0 + 6); c.lineTo(x + 24, y0 + 30); c.moveTo(x - 24, y1 - 30); c.lineTo(x, y1 - 6); c.lineTo(x + 24, y1 - 30); c.stroke(); }
  // Krümelhaufen unter der Lücke
  for (let i = 0; i < 26; i++) { const u = r(-1, 1); kruemel(c, 1430 + u * 105, BO + 26 - (1 - u * u) * r(0, 60), r(15, 23), r(0, 6), i % 4 ? ROSA : i % 3 ? HELL : ROSA2, 8); }
  for (let i = 0; i < 9; i++) { const k = (t * 0.8 + i * 0.137) % 1; kruemel(c, 1320 + i * 27 + Math.sin(i * 5) * 14, ALT + 60 + k * k * 260, 13 + (i % 3) * 3, i * 1.4 + k * 5, i % 3 ? ROSA : HELL, 7); }
  // Gegnerin: springt mit aller Kraft und kommt nicht hoch genug
  const nx = 660, ny = 560 + Math.sin(t * 5) * 6, nr = 142;
  c.fillStyle = "rgba(0,30,30,.34)"; c.beginPath(); c.ellipse(nx, 985, 104, 17, 0, 0, TAU); c.fill();
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 12; c.beginPath(); for (const [dx, a, b] of [[-62, 850, 912], [4, 836, 920], [70, 850, 912]]) { c.moveTo(nx + dx, a); c.lineTo(nx + dx, b); } c.stroke();
  // Flugspur: außen Rosa, im Papier Buntstift
  const N = 60, spur = w => { const li = [], re = []; for (let i = 0; i <= N; i++) { const u = an * i / N, [x, y] = bahn(u), [a, b] = bahn(u + 0.01), l = Math.hypot(a - x, b - y), q = w * (0.2 + 0.3 * i / N); li.push([x - (b - y) / l * q, y + (a - x) / l * q]); re.unshift([x + (b - y) / l * q, y - (a - x) / l * q]); } return K.poly(li.concat(re)); };
  for (const [w, col] of [[40, "255,255,255"], [23, "255,111,172"]]) shape(c, spur(w), K.linX(c, 0, 1000, [[0, `rgba(${col},.25)`], [1, `rgba(${col},1)`]]), null);
  if (bx > L0) { c.save(); c.beginPath(); pa(c); c.clip(); for (const [o, col] of [[-11, "#3f63d8"], [0, ORANGE], [11, "#e0568f"]]) { c.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = bahn(an * (0.6 + 0.4 * i / 40)); c[i ? "lineTo" : "moveTo"](x, y + o + (i % 2 ? 2 : -2)); } c.lineWidth = 6; c.strokeStyle = col; c.stroke(); } c.restore(); }
  c.save(); c.translate(nx, ny); c.rotate(0.13); c.translate(-nx, -ny); K.drawHead(c, "nala", nx, ny, nr, { dir: 1, look: -0.75, mood: "sad", t }); schuh(c, nx + 4, ny + nr * 1.2, nr * 0.36, 1, "#22d3ee", 0.32, t); c.restore();
  zeichenball(c, bx, by, 58, K.smooth((bx - 1180) / 220));
  // Radi hängt am linken Pfosten und rubbelt genau an der Latte
  c.fillStyle = "rgba(0,30,30,.34)"; c.beginPath(); c.ellipse(1070, 992, 92, 15, 0, 0, TAU); c.fill();
  malen(c, rx, ry, RR, 1, "rubbelt", t); schuh(c, rx - 14, ry + RR * 1.14, RR * 0.36, 1, "#ff6b1a", -0.18, t);
  // Funkeln an der Reibestelle
  K.glow(c, rx + 158, ALT + 14, 90, "255,240,150", 0.75);
}

export default {
  name: "Radi Radiergummi", satz: "Macht jeden Fehler ungeschehen, am liebsten die Latte vom anderen Tor.",
  char: { skin: ROSA, hair: GRAU, acc: "#ff7fb4" },
  stil: {
    back(c) { alpha0 = c.globalAlpha; c.globalAlpha = 0; },                         // der runde Kopf darunter bleibt unsichtbar
    face: { eye: "shades", brow: "none", blush: false, mouth() {} },
    front(c, ch, x, y, r, dir, lw, o) { c.globalAlpha = alpha0; malen(c, x, y, r, dir, o.mood || (o.effort ? "angry" : ""), o.t || 0); },
  },
  superName: "Latte weg", superSatz: "Radiert die Latte des Gegners aus: Fünf Sekunden lang ist sein Tor doppelt so hoch.", superFarbe: "#ff7fb4",
  superbild: {
    zeit: 1, arena: "stadion", chars: ["idee", "nala"],
    lage: () => ({ p: [{ x: 400, dir: 1 }, { x: 900, dir: -1 }], b: { x: 700, y: 500 } }),   // verdeckt, die Szene zeichnet alles selbst
    ganzvorn(c, s) { nah(c, () => szene(c, s.t)); },
  },
};
