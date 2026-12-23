// Gasse der Schirme: Blick in eine schiefe Altstadtgasse, vorn ein Seil mit fünf Riesenschirmen. Links der Regengrenze ist alles
// nass und die Schirme sind Trampoline, rechts scheint die Sonne und sie hängen schmal. Der Schirm genau auf der Grenze ist halb offen.
// Die Kulisse gibt es zweimal (nass, trocken).
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, at3, back, blit, box, clamp, ell, glow, inside, layer, lin, mix, poly, rng, shape, smooth, streu, strich } = K;

// ---------- Ablauf (11,45 s): Regen halb, Ball hüpft nach rechts; Regen überall, Ball hüpft über alle fünf zurück; Sonne überall, die Katze genießt ----------
const ZEIT = 11.45, VP = 215, DELLE = 60, R1 = 118, HOCH = 92, BR = 30, SP = -128;
const SCHIRME = [{ x: 396, y: 4, f: ["#f23a3f", "#ff6a5c", "#b51f3c"] }, { x: 645, y: 18, f: ["#12b5b0", "#4be0d0", "#0a7c8c"] }, { x: 895, y: 24, f: ["#ff5fa8", "#ff94c6", "#c92f7f"] }, { x: 1145, y: 18, f: ["#7a3ff2", "#a878ff", "#4a1fb0"] }, { x: 1428, y: 4, f: ["#ffc82e", "#ffe078", "#d98a10"] }];
const kontakt = i => [SCHIRME[i].x, SCHIRME[i].y + DELLE - BR - 2];
const HIN = [[0.35, 172, 508], [0.9, ...kontakt(0)], [1.45, ...kontakt(1)], [2, ...kontakt(2)], [3.05, 1405, 508]];
const HER = [[4.1, 1622, 508], [4.65, ...kontakt(4)], [5.1, ...kontakt(3)], [5.55, ...kontakt(2)], [6, ...kontakt(1)], [6.45, ...kontakt(0)], [7.2, 172, 508]];
const HITS = SCHIRME.map((_, i) => [HIN[i + 1] && i < 3 ? HIN[i + 1][0] : null, HER[5 - i][0]].filter(Boolean));
/** Regengrenze (senkrechte Kante über dem Boden) */
const grenze = t => { const u = t % ZEIT; return 1145 + 7 * Math.sin(t * 1.6 - 3.2) + 740 * smooth((u - 3) / 0.95) - 2060 * smooth((u - 6.9) / 1.5) + 1320 * smooth((u - 10) / 1.35); };
const bodenX = (xb, y) => at3(M + (xb - M) / 0.82, y);
const offen = (i, xb) => smooth((xb - SCHIRME[i].x + 47) / 110);
/** Punkt auf dem Bogen a→b (Wurfparabel mit Scheitel p) */
function bogen(a, b, k, p = SP) { const u = Math.sqrt(a[2] - p), v = Math.sqrt(b[2] - p), q = k * (u + v) - u; return [mix(a[1], b[1], k), p + q * q]; }
const bahn = u => (u >= HIN[0][0] && u < 3.05 ? HIN : u >= 4.1 && u < 7.2 ? HER : null);
function ballOrt(u) {
  const B = bahn(u); if (B) { const i = B.findIndex((q, k) => k && u < q[0]) - 1; return bogen(B[i], B[i + 1], (u - B[i][0]) / (B[i + 1][0] - B[i][0])); }
  if (u >= 3.05 && u < 4.1) return [nalaX(u), 508 - 46 * Math.abs(Math.sin((u - 3.05) / 1.05 * TAU))];
  return [172, 508 - 40 * Math.abs(Math.sin(((u + ZEIT - 7.2) % ZEIT) / 1.15 * TAU))];
}
const nalaX = u => (u < 3.05 ? mix(1540, 1405, smooth((u - 2.2) / 0.8)) : u < 6.9 ? mix(1405, 1622, smooth((u - 3.1) / 0.9)) : mix(1622, 1540, smooth((u - 6.9) / 0.9)));
/** Der linke Kopf stellt sich nach dem Schuss unter die tropfende Schirmspitze und kommt zum Ball zurück */
const TROPF = 278, linksX = u => mix(172, 284, smooth((u - 0.8) / 0.7) - smooth((u - 6.2) / 0.8));

// ---------- Farben: dieselbe Gasse trocken und nass ----------
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), misch = (a, b, k) => { const p = hex(a), q = hex(b); return "#" + p.map((v, i) => Math.round(mix(v, q[i], k)).toString(16).padStart(2, "0")).join(""); };
const NASS = h => misch(h, "#4d74a8", 0.56), TROCKEN = h => h;
const OCKER = "#f6ad38", HIMBEER = "#e0497a", PFIRSICH = "#ff9568", CREME = "#ffdf9c", ZIEGEL = "#b8433a";
// Haus: z vorn, z hinten, Höhe, Wandfarbe, Läden, schief
const HAEUSER = {
  "-1": [[0.86, 1.34, 610, OCKER, "#2f8f83", 0.03], [1.34, 1.95, 545, HIMBEER, "#ffd58a", -0.07], [1.95, 2.8, 660, CREME, "#d8506a", 0.05], [2.8, 4, 560, PFIRSICH, "#3f8f9a", -0.05], [4, 6.2, 640, HIMBEER, "#ffd58a", 0.03]],
  "1": [[0.86, 1.34, 590, OCKER, "#b8365f", 0.05], [1.34, 1.95, 560, HIMBEER, "#ffe0a0", -0.08], [1.95, 2.8, 600, PFIRSICH, "#2f8f83", 0.05], [2.8, 4, 650, OCKER, "#b8365f", -0.04], [4, 6.2, 560, HIMBEER, "#ffd58a", 0.03]],
};
/** Hinter Schirmen und Flugbahn bleibt die Wand leer */
const verdeckt = (x, y) => y > -70 && y < 215 && SCHIRME.some(S => Math.abs(x - S.x) < (S.x > 1300 ? 92 : 74));
function haus(c, F0, sd, h, nr, nass) {
  const [z0, z1, H, wand, laden, schief] = h, s0 = 1 / z0, dunst = [0.2, 0.42, 0.5, 0.58, 0.64][nr], F = q => misch(F0(q), nass ? "#93afd6" : "#ffeccd", dunst);
  const KON = F(misch(wand, "#4a1c58", 0.62));                   // Kontur in der dunklen Wandfarbe
  const P = (z, y, a = 0) => [M + sd * (882 + a + schief * (y + 140)) / z, VP - y / z], Z = k => mix(z0, z1, k), lw = clamp(4.6 * s0, 1.6, 4.2);
  const f = (pts, col, w = lw) => shape(c, poly(pts), col, w ? KON : null, w);
  // Giebelwand zu uns, dann Dach und Fassade
  f([P(z0, -140), P(z0, H), P(z0, H + 150, 120), P(z0, H, 260), P(z0, -140, 260)], F(misch(wand, "#6a2350", 0.34)));
  f([P(z0 - 0.02, H - 14, -46), P(z1, H - 14, -46), P(z1, H + 150, 120), P(z0 - 0.02, H + 150, 120)], F(ZIEGEL));
  for (let i = 1; i < 5; i++) { const a = P(z0, H - 14 + 164 * i / 5, -46 + 166 * i / 5), b = P(z1, H - 14 + 164 * i / 5, -46 + 166 * i / 5); c.beginPath(); c.moveTo(...a); c.lineTo(...b); strich(c, lw * 0.6, F("#8e2c35")); }
  const g = c.createLinearGradient(P(z0, 0)[0], 0, P(z1, 0)[0], 0), hell = sd > 0 ? 0.22 : 0.16; g.addColorStop(0, F(misch(wand, "#fff3c4", hell))); g.addColorStop(1, F(misch(wand, "#8a2f62", 0.26)));
  f([P(z0, -140), P(z0, H), P(z1, H), P(z1, -140)], g);
  f([P(z0, H - 34), P(z0, H), P(z1, H), P(z1, H - 34)], F(misch(wand, "#6a2350", 0.42)), 0);
  f([P(z0, -140), P(z0, -70), P(z1, -70), P(z1, -140)], F(misch(wand, "#6a2350", 0.36)), 0);
  f([P(z0, H - 4), P(z1, H - 4), P(z1, H - 14, -46), P(z0, H - 14, -46)], F(misch(ZIEGEL, "#4a1c58", 0.4))); // Dachuntersicht
  // Fenster in drei Reihen
  const n = nr < 3 ? 2 : 1, hoehen = [[20, 145], [225, 350], [420, 530]];
  hoehen.forEach(([u, o], r) => { if (o > H - 45) return; for (let i = 0; i < n; i++) {
    if (sd < 0 && nr === 0 && r === 1) continue;                 // Platz für das Katzenfenster
    const m = (i + 0.5) / n, [fx, fy] = P(Z(m), (u + o) / 2); if (verdeckt(fx, fy)) continue; const b = 0.15 / n * 1.25, q = (a, d, y0, y1, col, w) => f([P(Z(a), y0), P(Z(a), y1), P(Z(d), y1), P(Z(d), y0)], col, w);
    const an = (nr * 7 + r * 3 + i) % 3 === 0;
    q(m - b * 1.95, m - b, u - 4, o + 4, F(laden)); q(m + b, m + b * 1.95, u - 4, o + 4, F(laden));
    for (let k = 1; k < 5; k++) for (const e of [-1.48, 1.48]) { const y = mix(u, o, k / 5), a = P(Z(m + b * (e - 0.32)), y), d = P(Z(m + b * (e + 0.32)), y); c.beginPath(); c.moveTo(...a); c.lineTo(...d); strich(c, lw * 0.5, F(misch(laden, "#301040", 0.35))); }
    q(m - b, m + b, u, o, F(an ? "#ffe08a" : "#7a5a94"));
    if (!an) f([P(Z(m - b * 0.7), u + 10), P(Z(m - b * 0.7), u + 60), P(Z(m + b * 0.3), o - 10), P(Z(m - b * 0.25), o - 10)], F("#a988bd"), 0);
    c.beginPath(); c.moveTo(...P(Z(m), u)); c.lineTo(...P(Z(m), o)); c.moveTo(...P(Z(m - b), (u + o) / 2)); c.lineTo(...P(Z(m + b), (u + o) / 2)); strich(c, lw * 0.75, KON);
    f([P(Z(m - b * 1.3), u - 16, -26), P(Z(m - b * 1.3), u, -26), P(Z(m + b * 1.3), u, -26), P(Z(m + b * 1.3), u - 16, -26)], F("#fff0d0"));
    if (r === 1 && nr < 2) for (let k = 0; k < 5; k++) { const p = P(Z(m + b * (k - 2) * 0.5), u + 14 + (k % 2) * 10, -28), e = 13 / Z(m); shape(c, ell(p[0], p[1] + e * 0.8, e * 1.1, e), F("#3f9a55"), KON, lw * 0.5); shape(c, ell(p[0], p[1], e * 0.85), F(k % 2 ? "#ff5a6e" : "#fff"), KON, lw * 0.5); }
  } });
}
function pflaster(c, F, nass, R) {
  const T = nass ? ["#bcd3e8", "#abc6df", "#cadded"] : ["#ffe3ae", "#fbd596", "#ffecc4"], fuge = nass ? "#8fb0d2" : "#e8b878", N = 11, yv = j => FT - 6 + 420 * (Math.max(0, j) / N) ** 1.45, n = rng(77);
  inside(c, k => k.rect(R.x0, FT, R.x1 - R.x0, 420), () => { for (let j = 0; j <= N; j++) for (let i = -13; i <= 13; i++) {
    const y1 = yv(j + 1), h = (y1 - yv(j)) * 1.5, X = M + (i + (j % 2) / 2) * 104, x = at3(X, y1), r = 52 * K.tiefe(y1);
    c.beginPath(); c.ellipse(x, y1, r, h, 0, Math.PI, TAU); c.lineTo(x + r, y1 + 60); c.lineTo(x - r, y1 + 60); c.closePath(); c.fillStyle = T[Math.floor(n(0, 3)) % 3]; c.fill(); strich(c, 3.4, fuge);
    for (const [q, a] of [[0.7, 6], [0.4, 4]]) { c.beginPath(); c.ellipse(x, y1, r * q, h * q, 0, Math.PI, TAU); for (let k = 1; k < a; k++) { const w = Math.PI + k * Math.PI / a, e = q + 0.3; c.moveTo(x + Math.cos(w) * r * q, y1 + Math.sin(w) * h * q); c.lineTo(x + Math.cos(w) * r * e, y1 + Math.sin(w) * h * e); } strich(c, 1.6, fuge); }
    if (n() > 0.5) { c.beginPath(); c.ellipse(x, y1, r * 0.85, h * 0.85, 0, Math.PI * 1.2, Math.PI * 1.42); strich(c, 4, nass ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.4)"); }
  } });
}
function gasse(c, R, nass) {
  const F = nass ? NASS : TROCKEN; c.save(); c.lineJoin = c.lineCap = "round";
  c.fillStyle = lin(c, -280, 240, nass ? [[0, "#3d609b"], [0.5, "#5f8bc0"], [1, "#b4d0e6"]] : [[0, "#38b4ea"], [0.45, "#8fdcf0"], [1, "#fff3c8"]]); c.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 10);
  if (!nass) {
    const [sx, sy] = [1330, -128]; glow(c, sx, sy, 420, "255,240,150", 0.95);
    for (let i = 0; i < 12; i++) { const w = i * TAU / 12 + 0.2; c.fillStyle = "rgba(255,250,200,.34)"; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(w) * 1900, sy + Math.sin(w) * 1900); c.lineTo(sx + Math.cos(w + 0.2) * 1900, sy + Math.sin(w + 0.2) * 1900); c.fill(); }
    shape(c, ell(sx, sy, 62), "#ffd52e", INK, 6); shape(c, ell(sx - 8, sy - 8, 44), "#fff08a", null);
  }
  // Torhaus am Ende der Gasse: niedrig, damit hinter dem Ball nur Himmel steht
  const T = q => misch(F(q), nass ? "#93afd6" : "#ffeccd", 0.5), KT = T("#5a2a60");
  shape(c, poly([[708, 160], [738, 116], [1024, 112], [1056, 156]]), T(ZIEGEL), KT, 3);
  shape(c, poly([[720, 250], [722, 154], [1042, 150], [1044, 250]]), T(PFIRSICH), KT, 3); shape(c, k => { k.moveTo(850, 250); k.lineTo(850, 205); k.arc(881, 205, 31, Math.PI, 0); k.lineTo(912, 250); k.closePath(); }, nass ? "#ffe9a8" : "#fffbe0", KT, 3);
  // Gassenboden bis zum Turm
  shape(c, poly([[M - 142, 237], [M + 142, 237], [M + 900, 362], [M - 900, 362]]), nass ? "#9db9d6" : "#f6c988", KT, 3);
  for (const sd of [-1, 1]) for (let i = 4; i >= 0; i--) haus(c, F, sd, HAEUSER[sd][i], i, nass);
  K.pitch(c, R, nass ? "#b8d0e6" : "#ffe0a8", nass ? "#a9c4de" : "#f9d294", null); pflaster(c, F, nass, R); // eigener Boden: Fächerpflaster
  c.fillStyle = lin(c, FT, FT + 70, [[0, nass ? "rgba(40,70,125,.4)" : "rgba(150,60,60,.3)"], [1, "rgba(60,60,120,0)"]]); c.fillRect(R.x0, FT, R.x1 - R.x0, 70);
  if (!nass) { c.fillStyle = "rgba(255,250,205,.42)"; c.beginPath(); c.moveTo(1220, FT); c.lineTo(1420, FT); c.lineTo(1300, 740); c.lineTo(960, 740); c.fill(); }
  K.fieldLines(c, nass ? "rgba(255,255,255,.95)" : "rgba(255,255,255,.95)", R); K.front(c, R, "", nass ? "#2c4a78" : "#8c4a3c", "", true);
  c.beginPath(); c.moveTo(R.x0, FT); c.lineTo(R.x1, FT); strich(c, 6, INK); c.restore();
}

// ---------- Figuren ----------
function tropfen(c, x, y, r, rot = 0, col = "#d6f3ff", lw = 4) { at(c, x, y, rot, 1, () => shape(c, k => { k.moveTo(0, -r * 1.9); k.bezierCurveTo(r * 1.2, -r * 0.2, r, r * 1.1, 0, r * 1.1); k.bezierCurveTo(-r, r * 1.1, -r * 1.2, -r * 0.2, 0, -r * 1.9); }, col, INK, lw)); }
/** Katze am Fenster, Teesieb auf dem Kopf: das Wasser läuft einfach durch. sonne 0..1: Sieb ab, Sonnenbrille auf */
function katze(c, t, ball, nass, sonne = 0) {
  const X = 98, Y = 14; c.save(); c.translate(92, 42); c.scale(1.14, 1.14); c.translate(-92, -30);
  shape(c, box(X - 78, Y - 186, 156, 186, [70, 70, 4, 4]), nass ? "#ffcf6a" : "#6b4a80", INK, 7); 
  shape(c, box(X - 104, Y - 172, 30, 172, 5), nass ? "#3c8596" : "#2f8f83", INK, 6); shape(c, box(X + 74, Y - 172, 30, 172, 5), nass ? "#3c8596" : "#2f8f83", INK, 6);
  for (let i = 1; i < 7; i++) for (const q of [-98, 80]) { c.beginPath(); c.moveTo(X + q, Y - 172 + i * 25); c.lineTo(X + q + 18, Y - 172 + i * 25); strich(c, 3.5, "#1d5568"); }
  const kx = X, ky = Y - 62, FE = "#ff9a3c", ST = "#cf5f1f";
  c.beginPath(); c.moveTo(X + 40, Y - 10); c.bezierCurveTo(X + 96, Y - 10, X + 62, Y - 66, X + 72 + Math.sin(t * 2) * 7, Y - 92); strich(c, 25, INK); strich(c, 14, FE);
  shape(c, k => { k.moveTo(X - 46, Y); k.bezierCurveTo(X - 50, Y - 60, X + 50, Y - 60, X + 48, Y); k.closePath(); }, FE, INK, 6); shape(c, ell(X, Y - 8, 22, 22), "#fff0d8", null);
  for (const s of [-1, 1]) { shape(c, poly([[kx + s * 50, ky - 8], [kx + s * 53, ky - 58], [kx + s * 18, ky - 36]]), FE, INK, 6); shape(c, poly([[kx + s * 44, ky - 22], [kx + s * 46, ky - 44], [kx + s * 30, ky - 32]]), "#ffb7b0", null); }
  shape(c, ell(kx, ky, 53, 43), FE, INK, 6); shape(c, ell(kx, ky + 19, 27, 18), "#fff0d8", null);
  for (const s of [-1, 1]) for (const q of [0, 13]) { c.beginPath(); c.moveTo(kx + s * 49, ky + 2 + q); c.lineTo(kx + s * 35, ky + 4 + q); strich(c, 5, ST); }
  const bl = clamp((ball.x - kx) / 160, -1, 1), bh = clamp((ball.y - ky) / 200, -1, 1);
  for (const s of [-1, 1]) { shape(c, ell(kx + s * 20, ky - 4, 13, 13), "#d9ff8a", INK, 4.5); shape(c, ell(kx + s * 20 + bl * 6, ky - 4 + bh * 5, 5.5, 8), INK, null); if (nass) { c.fillStyle = FE; c.fillRect(kx + s * 20 - 13, ky - 19, 26, 9); c.beginPath(); c.moveTo(kx + s * 20 - 14, ky - 10); c.lineTo(kx + s * 20 + 14, ky - 10); strich(c, 5, INK); } }
  shape(c, poly([[kx - 6, ky + 10], [kx + 6, ky + 10], [kx, ky + 17]]), "#ff6f86", INK, 3); c.beginPath(); c.moveTo(kx - 11, ky + 25); c.quadraticCurveTo(kx - 3, ky + 25, kx, ky + 18); c.quadraticCurveTo(kx + 3, ky + 25, kx + 11, ky + 25); strich(c, 4, INK);
  if (sonne > 0) at(c, kx, ky - 4 - 70 * (1 - sonne), 0, 1, () => { c.globalAlpha = clamp(sonne * 2 - 0.6, 0, 1); c.beginPath(); c.moveTo(-50, -4); c.lineTo(50, -4); strich(c, 11, INK);
    for (const q of [-1, 1]) { const g = box(q * 23 - 20, -14, 40, 28, [6, 6, 15, 15]); shape(c, g, "#3b2a6b", INK, 5); inside(c, g, () => { c.beginPath(); c.moveTo(q * 23 - 12, 16); c.lineTo(q * 23 + 4, -16); strich(c, 7, "#ff9fc4"); }); } c.globalAlpha = 1; });
  // Teesieb
  c.save(); c.translate(kx, ky - 28); c.translate(78 * sonne, 76 * sonne - 60 * Math.sin(sonne * Math.PI)); c.rotate(0.12 * sonne); c.scale(1 - 0.35 * sonne, 1 - 0.35 * sonne); c.translate(-kx, 28 - ky);
  c.beginPath(); c.moveTo(kx + 50, ky - 34); c.lineTo(kx + 104, ky - 48); strich(c, 18, INK); strich(c, 9, "#8a4a2a");
  const sieb = k => { k.moveTo(kx - 51, ky - 28); k.bezierCurveTo(kx - 46, ky - 92, kx + 46, ky - 92, kx + 51, ky - 28); k.closePath(); };
  shape(c, sieb, "#e9f1fa", INK, 6); inside(c, sieb, () => { c.fillStyle = "rgba(80,110,160,.35)"; c.beginPath(); c.ellipse(kx + 34, ky - 40, 34, 50, 0.3, 0, TAU); c.fill(); c.fillStyle = "#33456f"; c.beginPath(); for (let j = 0; j < 4; j++) for (let i = -4; i <= 4; i++) { const x = kx + (i + (j % 2) / 2) * 12.5, y = ky - 38 - j * 11; c.moveTo(x + 3.6, y); c.arc(x, y, 3.6, 0, TAU); } c.fill(); });
  c.beginPath(); sieb(c); strich(c, 6, INK); c.beginPath(); c.moveTo(kx - 55, ky - 28); c.lineTo(kx + 55, ky - 28); strich(c, 15, INK); strich(c, 6, "#c4d0e2"); c.restore();
  if (nass) { // das Wasser läuft glatt hindurch und über das Gesicht
    for (const [q, l] of [[-48, 60], [0, 24], [48, 60]]) { const e = l + 4 * Math.sin(t * 5 + q); c.beginPath(); c.moveTo(kx + q, ky - 19); c.lineTo(kx + q, ky - 19 + e); strich(c, 13, INK); strich(c, 7, "#a6e4ff"); }
    for (let i = 0; i < 3; i++) { const k = (t * 1.1 + i * 0.37) % 1; c.globalAlpha = 1 - k * k; tropfen(c, kx + [-45, 0, 46][i], ky + [46, 14, 46][i] + k * 26, 5, 0, "#d6f3ff", 3); } c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const k = (t * 1.4 + i * 0.25) % 1, w = -2.5 + i * 0.62; c.globalAlpha = 1 - k; tropfen(c, kx + Math.cos(w) * (52 + 24 * k), ky - 44 + Math.sin(w) * (36 + 20 * k), 5, w + Math.PI / 2, "#d6f3ff", 3); } c.globalAlpha = 1;
  }
  shape(c, box(X - 116, Y - 4, 232, 20, 6), nass ? "#c3d3e6" : "#fff0d0", INK, 6);
  for (const s of [-1, 1]) { shape(c, ell(X + s * 24, Y - 7, 16, 11), "#fff0d8", INK, 5); }
  c.restore();
}
/** Mops genau auf der Grenze, an der hinteren Feldkante: Vorderpfoten im Regen (Gummistiefel), Hinterpfoten in der Sonne (Badelatschen) */
function mops(c, x, y, t, lauf) {
  const F = "#f2c58c", D = "#c98a55", DD = "#ab7347", w = t * 14, dr = i => (lauf ? Math.sin(w + i * 2.2) * 10 : 0), hoch = k => Math.max(0, k) * 0.7, atmen = Math.sin(t * 3) * 1.5;
  // Licht auf dem Fell: links kühl vom Regen, rechts warm von der Sonne
  const licht = (weg, x0, x1) => inside(c, weg, () => { c.fillStyle = K.linX(c, x0, x1, [[0, "rgba(70,120,215,.55)"], [0.42, "rgba(90,140,220,.12)"], [0.55, "rgba(255,200,80,0)"], [1, "rgba(255,196,50,.62)"]]); c.fillRect(-200, -230, 400, 240); });
  at(c, x, y, 0, 0.755, () => {
    K.schatten(c, 6, 122, 0.3, 1);
    const bein = (px, k, h, o, u, col) => { const e = px + k * 0.8, b = -h - hoch(k); shape(c, q => { q.moveTo(px - o, -84); q.bezierCurveTo(px - o, -60, e - u, b - 18, e - u, b); q.lineTo(e + u, b); q.bezierCurveTo(e + u, b - 18, px + o, -60, px + o, -84); q.closePath(); }, col, INK, 6); };
    const latsche = (px, k, g) => at(c, px + k, g - hoch(k), 0, 1, () => { shape(c, box(-32, -11, 56, 11, 5), "#ff3f92", INK, 5); shape(c, ell(-7, -18, 19, 11), F, INK, 5); c.beginPath(); c.moveTo(-17, -9); c.quadraticCurveTo(-7, -40, 9, -10); strich(c, 15, INK); strich(c, 8, "#3fd6e0"); });
    const stiefel = (px, k, g, col) => at(c, px + k, g - hoch(k), 0, 1, () => { shape(c, j => { j.moveTo(-16, -42); j.lineTo(17, -42); j.lineTo(17, 0); j.lineTo(-31, 0); j.quadraticCurveTo(-33, -20, -16, -21); j.closePath(); }, col, INK, 5); shape(c, box(-20, -48, 41, 11, 5), "#fff6b0", INK, 4.5); shape(c, box(-33, -7, 52, 8, 3), "#c98a00", INK, 4); c.beginPath(); c.moveTo(-6, -33); c.lineTo(-6, -20); strich(c, 5, "rgba(255,255,255,.8)"); });
    // abgewandte Beine
    bein(-88, dr(1), 42, 17, 11, "#9c7566"); stiefel(-88, dr(1), -8, "#d99c00"); bein(42, dr(2), 24, 22, 11, DD); latsche(42, dr(2), -8);
    // Ringelschwanz
    c.beginPath(); c.moveTo(92, -126); c.bezierCurveTo(122, -132, 130, -174, 104, -174); c.bezierCurveTo(80, -172, 86, -142, 107, -150); strich(c, 25, INK); strich(c, 13.5, "#ffd592");
    // Rumpf: Halsansatz, leicht durchhängender Rücken, runde Kruppe, eingezogene Flanke, runder Bauch, gewölbte Brust
    const rumpf = k => { k.moveTo(-66, -166); k.bezierCurveTo(-34, -160, -14, -142, 14, -142); k.bezierCurveTo(40, -142, 52, -152, 76, -146); k.bezierCurveTo(108, -138, 122, -104, 113, -72); k.bezierCurveTo(108, -58, 78, -56, 60, -62); k.bezierCurveTo(44, -42 - atmen, -8, -34 - atmen, -30, -56); k.bezierCurveTo(-56, -50, -100, -54, -112, -82); k.bezierCurveTo(-120, -106, -108, -140, -96, -156); k.closePath(); };
    shape(c, rumpf, F, INK, 6.5);
    inside(c, rumpf, () => {
      c.fillStyle = "rgba(160,90,50,.38)"; c.beginPath(); c.moveTo(-130, -66); c.bezierCurveTo(-60, -66, -30, -62, 10, -64); c.bezierCurveTo(50, -66, 70, -76, 130, -66); c.lineTo(130, -20); c.lineTo(-130, -20); c.fill();
      c.beginPath(); c.moveTo(-20, -134); c.bezierCurveTo(10, -126, 44, -138, 76, -132); strich(c, 11, "rgba(255,244,205,.75)");
    });
    // zugewandte Beine wachsen aus dem Rumpf: Fläche läuft oben aus, Kontur nur unterhalb des Bauchs
    const nah = [[-42, dr(3), 40, 19, 12], [90, dr(4), 18, 23, 12]].map(([px, k, h, o, u]) => ({ e: px + k * 0.8, b: -h - hoch(k), px, o, u }));
    const innen = k => { for (const { e, b, px, o, u } of nah) { k.moveTo(px - o, -86); k.lineTo(px + o, -86); k.bezierCurveTo(px + o, -62, e + u, b - 14, e + u, b); k.lineTo(e - u, b); k.bezierCurveTo(e - u, b - 14, px - o, -62, px - o, -86); k.closePath(); } };
    c.save(); c.beginPath(); c.rect(-200, -57, 300, 60); c.rect(100, -78, 100, 81); c.clip(); c.beginPath(); innen(c); strich(c, 12, INK); c.restore();
    c.beginPath(); innen(c); c.fillStyle = lin(c, -84, -62, [[0, "rgba(242,197,140,0)"], [1, F]]); c.fill();
    licht(k => { rumpf(k); innen(k); }, -114, 118);
    c.beginPath(); c.moveTo(-18, -62); c.bezierCurveTo(-8, -76, -10, -92, -20, -102); strich(c, 5, D);
    c.beginPath(); c.moveTo(62, -62); c.bezierCurveTo(46, -92, 58, -124, 86, -124); strich(c, 5, D);
    stiefel(-42, dr(3), 0, "#ffc91f"); latsche(88, dr(4), 0);
    // Nackenfalten und rotes Halsband verbinden Kopf und Rumpf
    for (const [q, o, l] of [[0, -152, -112], [12, -143, -122]]) { c.beginPath(); c.moveTo(-32 + q, o); c.quadraticCurveTo(-20 + q, (o + l) / 2, -28 + q, l); strich(c, 5, D); }
    c.beginPath(); c.moveTo(-40, -154); c.bezierCurveTo(-24, -118, -46, -88, -104, -92); strich(c, 19, INK); strich(c, 10, "#ff4a4a"); shape(c, ell(-66, -79, 10), "#ffe14a", INK, 4.5);
    // Kopf
    at(c, -80, -138, Math.sin(t * 2.4) * 0.05, 1, () => {
      const kopf = k => { k.moveTo(0, -46); k.bezierCurveTo(34, -46, 50, -24, 50, 2); k.bezierCurveTo(52, 28, 30, 45, 0, 45); k.bezierCurveTo(-30, 45, -52, 28, -50, 2); k.bezierCurveTo(-50, -24, -34, -46, 0, -46); k.closePath(); };
      shape(c, kopf, F, INK, 6.5); inside(c, kopf, () => { c.fillStyle = K.linX(c, -52, 52, [[0, "rgba(70,120,215,.5)"], [0.6, "rgba(90,140,220,.05)"], [1, "rgba(255,205,80,.4)"]]); c.fillRect(-60, -60, 120, 120); });
      for (const s of [-1, 1]) shape(c, k => { k.moveTo(s * 20, -40); k.quadraticCurveTo(s * 52, -50, s * 60, -8); k.quadraticCurveTo(s * 40, -10, s * 20, -40); }, "#4a3340", INK, 5);
      shape(c, ell(0, 16, 33, 26), "#4a3340", null);
      for (const q of [0, 9]) { c.beginPath(); c.moveTo(-13, -24 - q); c.quadraticCurveTo(0, -18 - q, 13, -24 - q); strich(c, 4, D); }
      for (const s of [-1, 1]) { shape(c, ell(s * 23, -3, 15, 15), "#fff", INK, 4.5); shape(c, ell(s * 23 + s * 2, -1, 9), INK, null); shape(c, ell(s * 23 + s * 2 + 3, -5, 3.4), "#fff", null); }
      shape(c, ell(0, 6, 9, 6), INK, null); shape(c, k => { k.moveTo(-10, 23); k.lineTo(10, 23); k.lineTo(9, 38); k.quadraticCurveTo(0, 46, -9, 38); k.closePath(); }, "#ff7f98", INK, 4); c.beginPath(); c.moveTo(-23, 19); c.quadraticCurveTo(-10, 29, 0, 16); c.quadraticCurveTo(10, 29, 23, 19); strich(c, 4.5, "#1b0f22");
    });
  });
}
// ---------- Schirm: k = wie weit offen, d = Dellentiefe (mittig) ----------
/** Delle nur unter dem Ball: kurz halten, zurückfedern, danach wieder glatt */
const delle = (i, u) => { let d = 0; for (const h of HITS[i]) { const v = u - h; if (v > -0.05 && v < 0.5) d = v < 0 ? (v + 0.05) / 0.05 : v < 0.07 ? 1 : Math.exp(-(v - 0.07) * 11) * Math.cos((v - 0.07) * 15) * (1 - smooth((v - 0.35) / 0.15)); } return d * DELLE; };
function schirm(c, i, t, xb) {
  const S = SCHIRME[i], u = t % ZEIT, k = offen(i, xb), d = delle(i, u), [f, hell, dunkel] = S.f, Rx = mix(33, R1, k + 0.06 * Math.sin(k * Math.PI * 2) * -1), Hy = mix(160, HOCH, k), sack = d * 0.12;
  const wank = Math.sin(t * 1.5 + i * 1.7) * (0.02 + 0.02 * (1 - k));
  at(c, S.x, S.y + 176, wank, 1, () => { c.translate(0, -176 + sack);
    const pt = (q, v) => { const w = v * Math.PI / 2, x = q * Rx * mix(v < 0.68 ? 0.9 * Math.sin(v / 0.68 * 1.45) ** 0.8 * (1 - 0.32 * smooth((v - 0.4) / 0.28)) : 0.61 + 0.39 * smooth((v - 0.68) / 0.32), Math.sin(w), k); let y = Hy * mix(v, 1 - Math.cos(w), k) + (1 - Math.abs(q)) * 15 * v * v * k; const na = clamp(1 - y / (Hy * 0.95), 0, 1) ** 0.4, g = Math.exp(-((Math.abs(x) / 56) ** 2.4)); y += d * g * na - d * 0.55 * v ** 2 * Math.abs(q) ** 1.5; return [x * (1 + d * 0.0012 * v), y]; };
    const RI = [-1, -0.68, -0.25, 0.25, 0.68, 1], linie = (q, rueck) => { for (let n = 0; n <= 22; n++) { const p = pt(q, rueck ? 1 - n / 22 : n / 22); c.lineTo(...p); } };
    const saum = (a, b) => { const p = pt(a, 1), q = pt(b, 1); c.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 20 * k - (1 - k) * 5, ...q); };
    // Stiel und Griff
    const griff = () => { c.beginPath(); c.moveTo(0, 20 + d * 0.4); c.lineTo(0, 196); c.bezierCurveTo(0, 224, 32, 224, 32, 200); }; griff(); strich(c, 17, INK); c.beginPath(); c.moveTo(0, 20 + d * 0.4); c.lineTo(0, 188); strich(c, 7, "#dfe6f4"); c.beginPath(); c.moveTo(0, 190); c.lineTo(0, 196); c.bezierCurveTo(0, 224, 32, 224, 32, 200); strich(c, 9, "#b8692f");
    if (k > 0.25) { // Innenseite und Speichen
      const L = pt(-1, 1), Q = pt(1, 1); shape(c, j => { j.moveTo(...L); j.quadraticCurveTo(0, L[1] - 46 * k + d * 1.5, ...Q); for (let n = 5; n > 0; n--) { const p = pt(RI[n], 1), q = pt(RI[n - 1], 1); j.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 14, ...q); } }, dunkel, INK, 6);
      c.beginPath(); for (const q of [-0.68, -0.25, 0.25, 0.68]) { const p = pt(q, 1); c.moveTo(0, Hy + 34); c.lineTo(p[0], p[1] - 3); } strich(c, 4.5, INK); shape(c, box(-10, Hy + 26, 20, 15, 4), "#dfe6f4", INK, 4.5);
    }
    // Bahnen
    const ganz = () => { c.beginPath(); c.moveTo(...pt(-1, 1)); linie(-1, true); linie(1, false); for (let n = 5; n > 0; n--) saum(RI[n], RI[n - 1]); c.closePath(); };
    for (let n = 0; n < 5; n++) { const a = RI[n], b = RI[n + 1]; c.beginPath(); c.moveTo(...pt(a, 0)); linie(a, false); saum(a, b); linie(b, true); c.closePath(); c.fillStyle = [hell, f, hell, f, dunkel][n]; c.fill(); }
    // Schatten unten, Glanz oben
    c.save(); ganz(); c.clip(); c.fillStyle = lin(c, Hy * 0.35, Hy + 16, [[0, "rgba(40,10,80,0)"], [1, "rgba(40,10,80,.24)"]]); c.fillRect(-200, -30, 400, 260);
    if (k > 0.5) { c.beginPath(); for (let n = 6; n <= 16; n++) { const p = pt(-0.84, n / 22); c.lineTo(p[0] + 2, p[1] + 9); } strich(c, 9, "rgba(255,255,255,.75)"); if (d > 6) { c.fillStyle = `rgba(70,0,70,${0.34 * d / DELLE})`; c.beginPath(); c.ellipse(0, d + 2, 40, 11, 0, 0, TAU); c.fill(); } } else { c.beginPath(); c.moveTo(-6, 40); c.lineTo(-13, 118); strich(c, 6, "rgba(255,255,255,.7)"); }
    c.restore();
    for (const q of k < 0.4 ? [-0.3, 0.42] : [-0.68, -0.25, 0.25, 0.68]) { c.beginPath(); c.moveTo(...pt(q, 0)); linie(q, false); strich(c, 3.6, INK); }
    ganz(); strich(c, 7, INK);
    if (k < 0.3) { shape(c, box(-25, 101, 50, 17, 6), "#ff5a3c", INK, 5); shape(c, ell(9, 107.5, 4.5), "#fff", null); }
    for (const q of k < 0.4 ? [-1, -0.3, 0.42, 1] : RI) { const p = pt(q, 1); shape(c, ell(p[0], p[1] + 2, 5.5 * (0.6 + 0.4 * k)), "#fff6d0", INK, 3.5); }
    const kopf = pt(0, 0); const kh = 25 * (1 - 0.85 * clamp(d / DELLE, 0, 1)); at(c, kopf[0], kopf[1], 0, 1, () => { shape(c, box(-5, -kh, 10, kh, 4), "#dfe6f4", INK, 5); shape(c, ell(0, -1, 12, 7), dunkel, INK, 4.5); });
    // Klammer am Seil
    shape(c, box(-13, 164, 26, 22, 6), "#ffd23f", INK, 5);
  });
  return k;
}
function seil(c, t, u) {
  const p = SCHIRME.map((S, i) => [S.x, S.y + 176 + delle(i, u) * 0.2]), alle = [[-10, 70], ...p, [W + 10, 70]];
  c.beginPath(); alle.forEach(([x, y], i) => { if (!i) return c.moveTo(x, y); const [a, b] = alle[i - 1]; c.quadraticCurveTo((x + a) / 2, (y + b) / 2 + 12, x, y); }); strich(c, 14, INK); strich(c, 6, "#ffeec2");
}
/** Weiche Ballspur über den letzten Hüpfer, nach hinten schmal und durchsichtig; der Fall zwischen den Schirmen als orange Punkte */
function spur(c, u, t) {
  const B = bahn(u); if (!B) return; const i = B.findIndex((q, k) => k && u < q[0]) - 1, v = (u - B[i][0]) / (B[i + 1][0] - B[i][0]); c.save();
  const schweif = (a, b, k1, kraft) => {
    const p = [], o = [], n = []; for (let j = 0; j <= 40; j++) p.push(bogen(a, b, k1 * j / 40)); const lang = Math.min(1, Math.abs(p[40][0] - p[0][0]) / 60); if (lang < 0.1) return;
    p.forEach((q, j) => { const e = p[Math.max(0, j - 1)], f = p[Math.min(40, j + 1)], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, w = 2 + 21 * (j / 40) ** 1.2; o.push([q[0] - (f[1] - e[1]) / l * w, q[1] + (f[0] - e[0]) / l * w]); n.unshift([q[0] + (f[1] - e[1]) / l * w, q[1] - (f[0] - e[0]) / l * w]); });
    const g = c.createLinearGradient(p[0][0], 0, p[40][0], 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.35, `rgba(255,255,255,${0.22 * kraft * lang})`); g.addColorStop(1, `rgba(255,255,255,${0.85 * kraft * lang})`); const [ex, ey] = p[40], r = 23; c.beginPath(); o.forEach(q => c.lineTo(...q)); const w = Math.atan2(o[40][1] - ey, o[40][0] - ex); c.arc(ex, ey, r, w, w - Math.PI, true); n.forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = g; c.fill();
  };
  if (i) schweif(B[i - 1], B[i], 0.95, 1 - smooth((v - 0.1) / 0.35)); schweif(B[i], B[i + 1], v, 1);
  if (B === HIN && i >= 2) { // Landeplatz und Fallpunkte
    if (i === 3) { const a = HIN[3], b = HIN[4], LX = b[1] + 14, OR = "#ff6a00", puls = 1 + 0.05 * Math.sin(t * 6);
      c.fillStyle = "rgba(120,40,20,.35)"; c.beginPath(); c.ellipse(LX, G + 4, 44, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(LX, G + 4, 64 * puls, 18 * puls, 0, 0, TAU); strich(c, 15, INK); strich(c, 8, OR);
      // gleiche Abstände entlang der Bahn, direkt am Ball beginnend, zum Ende hin kleiner
      let [px, py] = bogen(a, b, v), weg = 0, ziel = BR + 20; const N = 400; for (let j = 1; j <= N; j++) { const k = mix(v, 1.075, j / N), q = bogen(a, b, k); weg += Math.hypot(q[0] - px, q[1] - py); [px, py] = q; if (weg < ziel || py > G - 30) continue; const e = mix(13, 6.5, clamp(k, 0, 1)); shape(c, ell(px, py, e), OR, INK, 4); ziel = weg + e * 2 + 19; } }
  }
  c.restore();
}
/** Der Ball noch einmal: rund, ein Viertel größer, mit weißem Rand */
function ballStern(c, b, t) { shape(c, ell(b.x, b.y, BR + 6), "#fff", null); K.drawBall(c, "klassik", b.x, b.y, BR, t * 5, 1, null, { t }); }
/** Rand des Regens: dichter Vorhang, Wolkenfront darüber, Spritzer am Boden */
function vorhang(c, t, xb) {
  if (xb > W + 60) return; c.save();
  const yu = 720, fuss = bodenX(xb, yu);
  c.beginPath(); c.moveTo(xb - 34, -300); c.lineTo(xb, -300); c.lineTo(xb, FT); c.lineTo(fuss, yu); c.lineTo(fuss - 34, yu); c.lineTo(xb - 34, FT); c.closePath(); c.fillStyle = K.linX(c, xb - 34, xb + 6, [[0, "rgba(225,245,255,0)"], [1, "rgba(235,250,255,.8)"]]); c.fill();
  c.beginPath(); c.moveTo(xb, -300); c.lineTo(xb, FT); c.lineTo(fuss, yu); strich(c, 6, "#f4fcff");
  c.beginPath(); for (let i = 0; i < 26; i++) { const [a, b] = streu(i + 3), y = -260 + ((b + t * 1.7) % 1) * 590, x = xb - 5 - a * 30; c.moveTo(x, y); c.lineTo(x, y + 34); } strich(c, 4.5, "rgba(120,185,235,.85)");
  for (let i = 0; i < 9; i++) { const k = (t * 2 + i * 0.37) % 1, y = mix(FT + 8, 690, i / 8), x = bodenX(xb, y), q = 0.6 + 0.6 * i / 8; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(x - 6, y, (8 + 26 * k) * q, (3 + 7 * k) * q, 0, 0, TAU); strich(c, 4, "#fff"); }
  c.restore();
}
const nassWeg = xb => k => { k.moveTo(-60, -320); k.lineTo(xb, -320); k.lineTo(xb, FT); k.lineTo(bodenX(xb, 760), 760); k.lineTo(-60, 760); k.closePath(); };
function wolke(c, t, xb) {
  const n = 15, x = i => xb - 34 - i * 128 + Math.sin(t * 0.8 + i) * 5, y = i => -236 + ((i * 37) % 23) + (i ? 0 : -6), rr = i => 66 + ((i * 53) % 29);
  for (const [dy, col, k] of [[0, "#3d5a8c", 1], [-16, "#5f80b2", 0.95], [-36, "#86a6cf", 0.84]]) {
    if (k === 1) { c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(x(i) + rr(i), y(i)); c.ellipse(x(i), y(i), rr(i) + 6, rr(i) * 0.86 + 6, 0, 0, TAU); } c.fillStyle = INK; c.fill(); }
    c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(x(i) + rr(i) * k, y(i) + dy); c.ellipse(x(i), y(i) + dy, rr(i) * k, rr(i) * 0.86 * k, 0, 0, TAU); } c.fillStyle = col; c.fill();
  }
}

const RL = { x0: -30, x1: W + 30, y0: -300, y1: 750 };
export default {
  name: "Gasse der Schirme", satz: "Regnet es, gehen die Schirme auf und werden Trampoline. Scheint die Sonne, klappen sie zu.",
  zeit: 2.045,
  arena: {
    bg(b, R) { gasse(b, R, false); },
    mid(c, s) {
      const t = s.t, xb = grenze(t), u = t % ZEIT, ball = s.st?.b || { x: M, y: 0 }; c.save(); c.lineJoin = c.lineCap = "round";
      katze(c, t, ball, false, smooth((70 - xb) / 200));
      inside(c, nassWeg(xb), () => {
        blit(c, layer("schirmgasse-nass", RL.x0, RL.y0, RL.x1, RL.y1, b => gasse(b, RL, true)));
        // Spiegelung der Schirme im nassen Pflaster
        SCHIRME.forEach((S, i) => { const k = offen(i, xb); if (k < 0.05) return; const col = hex(S.f[0]).join(","), x = at3(S.x, 480); glow(c, x, 440, 180, col, 0.3 * k, 0.6);
          // gespiegelte Kuppel: Saum oben, Bogen unten; oben ganz, nach unten in Wellenstreifen zerlegt
          const y0 = 378, H = 116, halb = q => 112 * k * Math.max(0, 1 - q ** 2) ** 0.62, wx = (q, n) => Math.sin(t * 2.4 + n * 1.9 + i) * (1 + q * 7);
          c.fillStyle = lin(c, y0, y0 + H, [[0, `rgba(${col},.42)`], [0.6, `rgba(${col},.36)`], [1, `rgba(${col},.2)`]]);
          for (const [n, [q0, q1]] of [[0, 0.42], [0.46, 0.66], [0.7, 0.84], [0.88, 1]].entries()) { const o = wx(q0, n), yq = q => y0 + q * H; c.beginPath(); c.moveTo(x + o - halb(q0), yq(q0));
            c.bezierCurveTo(x + o - 40, yq(q0) - (n ? 4 : 12), x + o + 40, yq(q0) + (n ? 4 : -12), x + o + halb(q0), yq(q0));
            for (let j = 1; j <= 8; j++) { const q = mix(q0, q1, j / 8); c.lineTo(x + o + halb(q), yq(q)); } c.bezierCurveTo(x + o + 40, yq(q1) + 5, x + o - 40, yq(q1) - 5, x + o - halb(q1), yq(q1)); for (let j = 7; j >= 0; j--) { const q = mix(q0, q1, j / 8); c.lineTo(x + o - halb(q), yq(q)); } c.fill(); }
          c.beginPath(); for (const s of [-0.68, -0.25, 0.25, 0.68]) { for (let j = 0; j <= 8; j++) { const q = 0.42 * j / 8; c[j ? "lineTo" : "moveTo"](x + halb(q) * s + wx(0, 0), y0 - 6 + q * H + 4); } } strich(c, 3, `rgba(${hex(S.f[2]).join(",")},.28)`); });
        K.fieldLines(c, "rgba(255,255,255,.55)", RL);
        katze(c, t, ball, true);
        // Regen; unter offenen Schirmen bleibt es trocken
        c.beginPath(); for (let i = 0; i < 150; i++) { const [a, b] = streu(i + 1), y = -270 + ((b + t * 1.45) % 1) * 610, x = a * W; if (Math.hypot(x - ball.x, y + 20 - ball.y) < 105 || SCHIRME.some((S, n) => Math.abs(x - S.x) < R1 * offen(n, xb) && y > S.y + 10)) continue; c.moveTo(x, y); c.lineTo(x, y + 40); } strich(c, 4, "rgba(236,249,255,.72)");
        for (let i = 0; i < 26; i++) { const q = t * 1.8 + i / 26 * 7, n = Math.floor(q), k = q - n, [a, b] = streu(i * 5 + n * 11 + 2), y = mix(FT + 18, 700, b), x = at3(a * W, y); c.globalAlpha = (1 - k) * 0.9; c.beginPath(); c.ellipse(x, y, 7 + k * 24, 2.5 + k * 8, 0, 0, TAU); strich(c, 3.4, "#fff"); }
        c.globalAlpha = 1;
      });
      vorhang(c, t, xb); wolke(c, t, xb);
      // Mops trottet mit der Grenze mit
      const my = 368, mx = bodenX(xb, my) - 14; if (mx > -140 && mx < W + 140) mops(c, mx, my, t, Math.abs(grenze(t + 0.05) - grenze(t - 0.05)) > 6);
      c.restore();
    },
  },
  lage(t) {
    const u = t % ZEIT, [x, y] = ballOrt(u), hop = h => Math.max(0, Math.sin(clamp((u - h + 0.12) / 0.5, 0, 1) * Math.PI)) * 60;
    return { p: [{ x: linksX(u), h: u < 3 ? hop(0.35) : 0, dir: 1, mood: "happy", kick: u > 0.2 && u < 0.6 ? 0.7 : 0 }, { x: nalaX(u), h: hop(4.1), dir: -1, mood: u > 4 && u < 7 ? "happy" : "", kick: u > 4 && u < 4.4 ? 0.7 : 0 }], b: { x, y, a: t * 5 } };
  },
  hinten(c, s) {
    const t = s.t, u = t % ZEIT, xb = grenze(t); c.save(); c.lineJoin = c.lineCap = "round"; seil(c, t, u);
    SCHIRME.forEach((S, i) => schirm(c, i, t, xb));
    // Schwall aus der linken Schirmspitze, darunter reißt er in Tropfen ab und platscht auf den Kopf (oder aufs Pflaster)
    const ty = SCHIRME[0].y + HOCH + 6, p = s.p?.[0] || { x: 284, y: 586 }, drauf = Math.abs(p.x - TROPF) < 46, ende = drauf ? p.y - 62 : G, l = 96 + 10 * Math.sin(t * 6);
    const schwall = k => { k.moveTo(TROPF + 34, ty - 40); k.bezierCurveTo(TROPF + 12, ty - 40, TROPF - 15, ty - 24, TROPF - 15, ty + 4); k.bezierCurveTo(TROPF - 15, ty + l * 0.4, TROPF - 19, ty + l * 0.72, TROPF - 13, ty + l * 0.88); k.bezierCurveTo(TROPF - 7, ty + l * 1.05, TROPF + 7, ty + l * 1.05, TROPF + 13, ty + l * 0.88); k.bezierCurveTo(TROPF + 19, ty + l * 0.72, TROPF + 15, ty + l * 0.4, TROPF + 13, ty + 2); k.bezierCurveTo(TROPF + 14, ty - 14, TROPF + 24, ty - 24, TROPF + 34, ty - 40); k.closePath(); };
    if (offen(0, xb) > 0.6) {
    shape(c, schwall, "#7fd0ff", INK, 5.5); c.beginPath(); c.moveTo(TROPF - 4, ty - 4); c.quadraticCurveTo(TROPF - 8, ty + l * 0.5, TROPF - 5, ty + l * 0.8); strich(c, 6, "#fff");
    for (let i = 0; i < 4; i++) { const k = ((t * 1.5 + i / 4) % 1) ** 1.3; tropfen(c, TROPF + [-5, 6, -2, 4][i], mix(ty + l + 14, ende, k), 14 - i % 2 * 4, 0, "#8fd6ff", 4.5); }
    if (!drauf) { const k = (t * 3) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(TROPF, G + 4, 12 + 34 * k, 4 + 9 * k, 0, 0, TAU); strich(c, 5, "#fff"); c.globalAlpha = 1; }
    }
    spur(c, u, t);
    // Aufprall: wenige Tropfen spritzen seitlich vom Rand weg
    HITS.forEach((h, i) => h.forEach(z => { const v = (u - z + 0.05) / 0.4; if (v <= 0 || v >= 1) return; const S = SCHIRME[i]; c.globalAlpha = clamp((1 - v) * 3, 0, 1);
      for (const [q, r] of [[-1, 8], [-0.72, 6.5], [0.72, 6.5], [1, 8]]) tropfen(c, S.x + q * (92 + v * 60), S.y + 22 - Math.abs(q) * 14 * (1 - v) - 34 * Math.sin(v * 3), r, q * 0.8); c.globalAlpha = 1; }));
    // Der halb offene Schirm auf der Grenze: kleine Bögen zeigen, dass er gerade auf- oder zuklappt
    SCHIRME.forEach((S, i) => { const k = offen(i, xb), a = smooth((0.5 - Math.abs(k - 0.5)) / 0.25); if (a < 0.02) return; const R = mix(33, R1, k); c.globalAlpha = a; for (const r of [-1, 1]) for (const n of [0]) { const d = R + 20 + n * 15 + 3 * Math.sin(t * 5 + n); c.beginPath(); c.ellipse(S.x, S.y + 96, d, d * 0.95, 0, r > 0 ? -0.42 + n * 0.08 : Math.PI - 0.08 * n + 0.0, r > 0 ? 0 : Math.PI + 0.42 - n * 0.08); strich(c, 11, INK); strich(c, 5, "#fff"); } c.globalAlpha = 1; });
    c.restore();
  },
  vorn(c, s) {
    const t = s.t, xb = grenze(t), [a, b] = s.p; c.save(); c.lineJoin = c.lineCap = "round";
    // linker Kopf: Platscher und Tropfen
    for (let i = 0; i < 7 && xb > 400 && Math.abs(a.x - TROPF) < 46; i++) { const w = -Math.PI / 2 + (i - 3) * 0.42, k = (t * 1.6 + i * 0.31) % 1, d = 62 + k * 34; c.globalAlpha = clamp((1 - k) * 3, 0, 1); tropfen(c, a.x + 8 + Math.cos(w) * d, a.y - 4 + Math.sin(w) * d + k * k * 26, 8.5, w + Math.PI / 2); } c.globalAlpha = 1;
    ballStern(c, s.b, t);
    // rechter Kopf: viel zu große Sonnenbrille, solange er in der Sonne steht
    const k = smooth((b.x - xb) / 80); if (k > 0) at(c, b.x - 9, b.y + 1 - (1 - k) * 90, 0.05, 1, () => { c.globalAlpha = k;
      c.beginPath(); c.moveTo(38, -8); c.lineTo(60, -14); strich(c, 12, INK); c.beginPath(); c.moveTo(-12, -8); c.lineTo(12, -8); strich(c, 13, INK); strich(c, 5, "#ffd93b");
      for (const q of [-1, 1]) { shape(c, ell(q * 25, -2, 24, 21), "#ffd93b", INK, 5); const g = ell(q * 25, -2, 17, 14.5); shape(c, g, "#3b2a6b", INK, 3); inside(c, g, () => { c.beginPath(); c.moveTo(q * 25 - 14, 12); c.lineTo(q * 25 + 4, -20); strich(c, 8, "#ff9fc4"); }); }
      const f = 0.8 + 0.2 * Math.sin(t * 5); shape(c, K.star(42, -22, 5 * f, 20 * f, 4), "#fff", INK, 4); });
    c.restore();
  },
};
