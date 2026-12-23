// Münze nachwerfen (ausgearbeitet): Das Stadion zerfällt zu Klötzchen und schrumpft in einen Spielautomaten. Der Schütze springt heraus, der Gegner
// rennt hinterher und prallt von innen gegen die Scheibe. Draußen ist jetzt eine dunkle Spielhalle, in der noch andere festsitzen und auf die Münze schauen.
import * as K from "../kit.js";
const { COL, G, GOAL_W, INK, TAU, W, at, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rng, rohr, schatten, shape, smooth, star, streu, strich } = K;
const L = 5, VIO = "#8a3dff", VIOL = "#c39bff", VIOD = "#4a1a9e", NACHT = "#140b34", GRUEN = "#8dff5e", PINK = "#ff4fc3", CHROM = "#dfe6f2", GOLD = "#ffcf33";
const VIER = ["#08221a", "#1b6b33", "#6ad346", "#d8ff96"], F4 = [...VIER, "#4ff3ea", "#ffd23f", "#d98a14", "#fff6c8", "#fbffee", "#a6ee62", "#020d0a"]; // vier Grün, dazu Türkis und Gold, Augenweiß und helle Haut
// ---------- Zeitplan ----------
// Vorn knapp (Klötzchen, Fahrt zurück), hinten Zeit: Münze unten 0,2 s, nach dem Wegreißen noch 0,25 s Gesichter, dann erst geht die Röhre aus
const T0 = 0.2, STEHT = 0.37, SPRUNG = 0.43, LANDET = 0.64, LOS = 0.56, BONK = 0.7, NAH = 0.68, BECHER = 0.74, MUENZE = 0.79, KOEDER = 0.94, TIPP = 1.12, HOL = 1.2, WEG = 1.25, AUS = 1.51;
const AX = 640, ZX = 300, SITZ = -112;                // Automat, Hocker, Sitzhöhe
const teil = (t, a, d) => clamp((t - a) / d, 0, 1);
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fill(); };
const licht = (c, fn, art = "screen") => { c.save(); c.globalCompositeOperation = art; fn(); c.restore(); };
const linie = (c, pts, w, col) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); strich(c, w, col); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x - dir * r * 0.18, y - r * 0.16, r * 0.4, dir, col, rot, 0);
const hand = (c, x, y, r = 14) => shape(c, ell(x, y, r, r * 0.92), "#fff", INK, 4);
const leinwand = (w, h) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d", { willReadFrequently: true }); c.lineJoin = c.lineCap = "round"; return { cv, c, w, h }; };
const zufall = (i, j) => { const q = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return q - Math.floor(q); };
/** Zeichnung auf eigener Ebene: danach fällt Licht (nachher) nur auf das Gezeichnete */
const EB = {};
function ebene(c, key, x0, y0, x1, y1, malen, nachher) {
  const m = c.getTransform(), sc = Math.min(3, Math.max(0.3, Math.hypot(m.a, m.b))), w = Math.ceil((x1 - x0) * sc), h = Math.ceil((y1 - y0) * sc);
  let l = EB[key]; if (!l || l.w < w || l.h < h) l = EB[key] = leinwand(w + 8, h + 8);
  const b = l.c; b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = "source-over"; b.clearRect(0, 0, l.w, l.h); b.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc);
  b.save(); malen(b); b.restore(); b.globalCompositeOperation = "source-atop"; b.save(); nachher?.(b); b.restore();
  c.drawImage(l.cv, 0, 0, w, h, x0, y0, w / sc, h / sc);
}

// ---------- Klötzchenbilder ----------
const ZIF = { 9: ["01110", "11011", "11011", "01111", "00011", "11011", "01110"], 8: ["01110", "11011", "11011", "01110", "11011", "11011", "01110"], 0: ["01110", "11011", "11011", "11011", "11011", "11011", "01110"], 3: ["11110", "00011", "00011", "01110", "00011", "00011", "11110"] };
const BUCH = { T: ["11111", "11111", "01110", "01110", "01110", "01110", "01110"], O: ["01110", "11111", "11011", "11011", "11011", "11111", "01110"], R: ["11110", "11111", "11011", "11110", "11110", "11011", "11011"], "!": ["11", "11", "11", "11", "00", "11", "11"] };
const setz = (f, m, x, y, g, i) => m.forEach((q, b) => [...q].forEach((v, a) => v === "1" && f(x + a * g, y + b * g, g, g, i)));
const flaeche = (c, pal = F4) => (x, y, w, h, i) => { c.fillStyle = pal[i]; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const scheibe = (f, cx, cy, rx, ry, i) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2)); f(cx - w, cy + y, 2 * w + 1, 1, i); } };
const KOPF = new Map(), HEX = F4.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
/** Kopf in r Klötzchen Radius: Haut wird mittleres Grün, Haare dunkel, Rand hell, bunte Bänder türkis */
function pixelkopf(ch, r) {
  const key = ch + r; if (KOPF.has(key)) return KOPF.get(key);
  const n = Math.ceil(r * 3.4), l = leinwand(n, n), Q = 8, g = leinwand(n * Q, n * Q);
  drawHead(g.c, ch, n * Q / 2, n * Q * 0.56, r * Q, { dir: 1, mood: "sad", look: 0, t: 0 });
  l.c.imageSmoothingQuality = "high"; l.c.drawImage(g.cv, 0, 0, n, n);
  const hell = p => p[0] * 0.35 + p[1] * 0.5 + p[2] * 0.15, bei = (x, y) => g.c.getImageData(Math.round(n * Q / 2 + x * r * Q), Math.round(n * Q * 0.56 + y * r * Q), 1, 1).data;
  const h0 = Math.max(70, Math.min(200, [hell(bei(0.6, 0.12)), hell(bei(-0.5, 0.05)), hell(bei(0.14, 0.2))].sort((a, b) => a - b)[1])), haut = bei(0.6, 0.12), d = l.c.getImageData(0, 0, n, n), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 120) { p[i + 3] = 0; continue; }
    const q = [p[i], p[i + 1], p[i + 2]], h = hell(q), sat = Math.max(...q) - Math.min(...q), fern = Math.abs(q[0] - q[1] - haut[0] + haut[1]) + Math.abs(q[1] - q[2] - haut[1] + haut[2]);
    const v = HEX[sat > 90 && fern > 120 && h > 60 ? 4 : h < h0 * 0.52 ? 0 : h < h0 * 0.8 ? 1 : sat < 42 && h > 150 && h < 226 ? 1 : h < Math.min(228, h0 * 1.5) ? (r === 14 ? 9 : 2) : 3]; p[i] = v[0]; p[i + 1] = v[1]; p[i + 2] = v[2]; p[i + 3] = 255;
  }
  if (r > 7) { const voll = i => i >= 0 && i < p.length && p[i + 3] === 255, neu = []; for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = (y * n + x) * 4; if (!voll(i) && (voll(i - 4) || voll(i + 4) || voll(i - n * 4) || voll(i + n * 4))) neu.push(i); } for (const i of neu) { p[i] = HEX[3][0]; p[i + 1] = HEX[3][1]; p[i + 2] = HEX[3][2]; p[i + 3] = 255; } }
  l.c.putImageData(d, 0, 0); KOPF.set(key, l); return l;
}
const kopfAuf = (c, ch, r, x, y) => { const k = pixelkopf(ch, r); c.drawImage(k.cv, Math.round(x - k.w / 2), Math.round(y - k.h * 0.56)); };

/** Das Stadion als grobes Pixelbild: Flutlicht, Ränge, Schriftzug, Köpfe, Ball im Netz; ohne = Schütze schon herausgesprungen */
const PW = 96, PH = 54;
function spielbild(s, ohne) {
  const l = leinwand(PW, PH), c = l.c, f = flaeche(c), D = s.dir, q = v => D > 0 ? v : PW - v; f(0, 0, PW, PH, 0);
  for (const x of [5, 82]) { f(x, 9, 10, 6, 1); for (let i = 0; i < 6; i++) f(x + 1 + (i % 3) * 3, 10 + (i > 2) * 2, 2, 1, 3); f(x + 4, 15, 2, 9, 1); }
  // Ränge: drei Reihen Köpfe, hinten dunkler
  f(0, 24, PW, 10, 1); for (let r = 0; r < 3; r++) for (let i = -1; i < 17; i++) { const x = i * 6 + r * 2, y = 23 + r * 3 - (zufall(i, r) > 0.6); f(x, y, 3, 3, r > 0 ? 2 : 0); f(x, y + 3, 4, 2, r > 1 ? 2 : 1); if (r === 2 && zufall(r, i) > 0.5) f(x + (i % 2 ? -1 : 4), y - 2, 1, 4, 3); }
  f(0, 34, PW, 2, 3); for (let i = 0; i < PW; i += 8) f(i, 34, 4, 1, 0);
  f(0, 36, PW, 18, 2); for (let i = 0; i < PW; i += 24) f(i, 36, 12, 18, 1); f(0, 38, PW, 1, 3); f(PW / 2, 38, 1, 16, 3);
  for (const [d, i] of [[1, 1], [0, 3]]) { let x = 22; for (const b of "TOR!") { setz(f, BUCH[b], x + d, 6 + d, 2, i); x += BUCH[b][0].length * 2 + 3; } }
  const tx = D > 0 ? 0 : PW - 9; f(tx, 37, 9, 1, 3); f(D > 0 ? 8 : PW - 9, 37, 1, 14, 3); for (let y = 39; y < 51; y += 2) for (let x = 1; x < 8; x += 2) f(tx + x, y, 1, 1, 3);
  const mann = (ch, x, haut) => { f(x - 7, 51, 15, 2, 0); scheibe(f, x, 45, 8, 7, 0); kopfAuf(c, ch, 7, x, 45); scheibe(f, x + 1, 46, 5, 4, haut); for (const e of [-2, 2]) f(x + e, 44, 2, 3, 0); f(x - 1, 49, 4, 1, 0); f(x - 3, 51, 9, 2, 3); }; mann(s.gegner, q(50), 2); if (!ohne) mann(s.ch, q(31), 3);
  const bx = q(12), by = 45; f(bx + D * 8 - 1, by - 3, 2, 2, 3); f(bx + D * 11, by - 4, 1, 1, 3); scheibe(f, bx, by, 5, 5, 0); scheibe(f, bx, by, 4, 4, 3); f(bx - 1, by - 1, 3, 3, 0); for (const [u, v] of [[-4, -1], [4, -1], [-2, 3], [2, 3]]) f(bx + u, by + v, 1, 1, 0);
  return l;
}
// ---------- Bildschirm: der Gegner sitzt fest ----------
const SW = 64, SH = 45, BILD = {};
function gesicht(f, x, y, art, bx, by, t) { // Augen, Brauen und Mund in ganzen Klötzchen, genau auf den Augen des Kopfes; art: bitten, freude, futsch, bonk
  const mx = x + 2, freude = art === "freude", n = y + 7, zit = Math.floor(t * 20) % 2; scheibe(f, mx - 1, y + 2, 12, 11, 9); f(mx - 11, y - 7, 21, 9, 9);
  for (const e of [-5, 5]) {
    const a = mx + e; if (art === "bonk") { for (let i = 0; i < 4; i++) { const u = e < 0 ? i - 2 : 2 - i; f(a + u, y - 3 + i, 2, 1, 0); f(a + u, y + 3 - i, 2, 1, 0); } continue; }
    if (freude) { f(a - 3, y - 8, 7, 12, 0); f(a - 4, y - 7, 9, 10, 0); f(a - 3, y - 7, 7, 10, 8); f(a - 2 + bx, y - 4 + by, 4, 5, 0); f(a - 2 + bx, y - 4 + by, 2, 2, 8); f(a - 3, y - 11 + (e * bx > 0), 6, 1, 0); continue; } // riesige Augen, Blick zur Münze
    f(a - 4, y - 4, 8, 8, 0); f(a - 3, y - 5, 6, 10, 0); f(a - 3, y - 4, 6, 8, 8); f(a - 2 + (bx > 0), y - 2 + by, 3, 4, 0); f(a - 2 + (bx > 0), y - 2 + by, 1, 1, 8);
    for (let i = 0; i < 6; i++) f(a + (e < 0 ? i - 3 : 1 - i), y - 6 - Math.floor(i / 2), 2, 1, 0);
  }
  if (freude) { f(mx - 6, n - 1, 13, 3, 0); f(mx - 5, n + 2, 11, 2, 0); f(mx - 3, n + 4, 7, 1, 0); f(mx - 3, n + 2, 7, 2, 2); }
  else if (art === "bonk") { f(mx - 3, n - 1, 7, 6, 0); f(mx - 1, n + 1, 3, 2, 8); }
  else { // zitternder Bogen, dicke Tränen
    f(mx - 2, n + zit, 5, 1, 0); for (const e of [-1, 1]) { const u = (v, w) => (e > 0 ? mx + v : mx - v - w + 1); f(u(2, 2), n + 1 - zit * (e > 0), 2, 1, 0); f(u(4, 1), n + 2, 1, 2, 0); f(u(5, 1), n + 3 + zit * (e < 0), 1, 2, 0); }
    const tr = (a, b, g) => { f(a + 1, b, g - 2, 1, 4); f(a, b + 1, g, g, 4); f(a + 1, b + g + 1, g - 2, 1, 4); f(a + 1, b + 1, 1, 2, 8); };
    const lauf = Math.floor(t * 24) % 5; tr(mx - 11, y + 3 + (art === "futsch" ? lauf : lauf >> 1), 5); if (art === "futsch") tr(mx + 7, y + 3 + (lauf + 2) % 5, 5);
  }
}
function handflaeche(f, x, y, sp) { // Hand an der Scheibe: vier Finger, Ballen, Daumen nach innen
  const F = [0, 3, 6]; for (const u of F) f(x + u - 1, y - 1 - (u === 3), 4, 8, 0); f(x - 1, y + 5, 10, 7, 0); f(sp > 0 ? x + 7 : x - 3, y + 6, 4, 4, 0);
  for (const u of F) f(x + u, y - (u === 3), 2, 7, 3); f(x, y + 6, 8, 5, 3); f(sp > 0 ? x + 8 : x - 2, y + 7, 2, 2, 3); f(x + 2, y + 7, 4, 2, 2);
}
function schirmbild(s, t) {
  const l = (BILD.l ||= leinwand(SW, SH)), c = l.c, f = flaeche(c), bv = -s.dir;
  f(0, 0, SW, SH, 10); for (let i = 0; i < SW; i += 4) f(i + 1, SH - 3, 2, 1, 1); // fast schwarz, damit das helle Gesicht leuchtet
  if (t < BONK) { // rennt auf die Scheibe zu, wird in Stufen größer
    const k = teil(t, LOS, BONK - LOS), n = k < 0.3 ? 0 : k < 0.65 ? 1 : 2, r = [6, 9, 13][n], y = [23, 24, 26][n] - (Math.floor(t * 22) % 2) * 2; f(32 - r, y + r + 2, 2 * r, 2, 0);
    kopfAuf(c, s.gegner, r, 32, y); f(30 + (Math.floor(t * 22) % 2 ? 3 : -5), y + r - 1, r, 3, 3); return l;
  }
  const bonk = t < BONK + 0.08, freut = t > KOEDER + 0.04 && t < WEG + 0.05, art = bonk ? "bonk" : freut ? "freude" : t > WEG ? "futsch" : "bitten";
  const hop = freut ? -(Math.floor(t * 12) % 2) : 0, x = bonk ? 32 : 21, y = 26 + hop + (art === "futsch" ? 1 : 0);
  if (bonk) { for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, r0 = 20 + (i % 2) * 2; for (let q = 0; q < 5; q++) f(x + Math.cos(w) * (r0 + q * 1.6) - 1, 22 + Math.sin(w) * (r0 + q * 1.4) * 0.9 - 1, 2, 2, q < 2 ? 3 : 2); } }
  kopfAuf(c, s.gegner, 14, x, y); gesicht(f, x, y, art, art === "bonk" ? 0 : bv, freut ? 1 : art === "bitten" ? -1 : 0, t);
  const kl = t > 0.86 && art === "bitten" ? Math.floor(t * 12) % 2 : 0; handflaeche(f, x - 20, 33 - kl + hop, 1); handflaeche(f, x + 13, 32 + kl + hop, -1);
  if (bonk) return l;
  // rechts läuft die Zeit ab, darunter hüpft der Pfeil zur Münze
  const acht = t > WEG + 0.05, neu = acht && t < WEG + 0.12; f(44, 0, 20, SH, neu ? 3 : 10); f(44, 0, 1, SH, 3); setz(f, ZIF[acht ? 8 : 9], 47, 4, 3, neu ? 0 : 3);
  const p = Math.sin(t * 14) > 0 ? 1 : 0; scheibe(f, 50, 35, 4, 5, 6); scheibe(f, 49, 35, 4, 5, 5); f(48, 32, 2, 7, 7); f(58, 29 + p, 3, 6, 5); for (let i = 0; i < 4; i++) f(56 + i, 35 + p + i, 7 - 2 * i, 1, 5);
  return l;
}
/** Die anderen, die schon länger festsitzen: Opa mit Bart bis zum Boden, Schiri mit Pfeife. Beide schauen der Münze nach. */
function nachbarbild(wer, t, bx, by, freude) { // nach dem Wegreißen: Opa verdreht die Augen und schüttelt müde den Kopf
  const muede = wer === "opa" && t > WEG + 0.04, q = (t - WEG - 0.04) * 11, dx = muede ? Math.round(2 * Math.sin(q * 2)) : 0; if (muede) { bx = Math.round(1.4 * Math.cos(q)); by = -2; }
  const l = (BILD[wer] ||= leinwand(36, 34)), pal = wer === "opa" ? ["#2a1204", "#7a3d08", "#f29a1f", "#ffe9a8", "#ff6a3a"] : ["#04182e", "#0d4f7e", "#2fb4e8", "#d6fbff", "#ffd23f"], f0 = flaeche(l.c, pal), f = (x, y, w, g, i) => f0(x + (g === 34 || x + w < 6 ? 0 : dx), y, w, g, i), h = freude ? -(Math.floor(t * 12) % 2) * 2 : 0;
  f(0, 0, 36, 34, 1); f0(0, 26, 36, 8, 0);
  const auge = (x, y) => { f(x - 3, y - 3, 6, 6, 0); f(x - 2, y - 2, 4, 4, 3); f(x - 1 + bx, y - 1 + by, 2, 2, 0); };
  if (wer === "opa") { // Glatze mit Glanz, weiße Haarbüschel, Knollennase, Schnauzer, Bart bis zum Boden
    scheibe(f, 18, 13 + h, 11, 11, 0); scheibe(f, 18, 13 + h, 10, 10, 2); f(12, 4 + h, 5, 1, 3); f(11, 5 + h, 2, 2, 3); for (const v of [-1, 1]) { scheibe(f, 18 + v * 11, 12 + h, 3, 4, 0); scheibe(f, 18 + v * 11, 12 + h, 2, 3, 3); }
    for (let i = 0; i < 17; i++) { const b = i < 7 ? 9 : 9 - Math.floor((i - 5) / 3); f(18 - b - 1, 18 + h + i, 2 * b + 3, 1, 0); f(18 - b, 18 + h + i, 2 * b + 1, 1, 3); if (i % 3 === 2) { f(18 - b + 3, 18 + h + i, 1, 2, 2); f(18 + b - 5 + i % 2, 18 + h + i, 1, 2, 2); } }
    f(15, 21 + h, 7, freude ? 3 : 1, 0); auge(13, 12 + h); auge(24, 12 + h); if (muede) for (const v of [10, 21]) f(v, 13 + h, 6, 2, 2); if (!freude) { f(10, 9 + h, 6, 2, 2); f(21, 9 + h, 6, 2, 2); } f(9, 6 + h, 7, 2, 3); f(21, 6 + h, 7, 2, 3);
    f(10, 17 + h, 8, 3, 0); f(19, 17 + h, 8, 3, 0); f(11, 17 + h, 7, 2, 3); f(19, 17 + h, 7, 2, 3); f(16, 13 + h, 5, 5, 0); f(16, 13 + h, 5, 4, 4);
    for (let i = 0; i < 9; i++) { f(i, 8 - i, 1, 1, 3); f(i, i, 1, 1, 3); } f(0, 5, 5, 1, 3); f(4, 0, 1, 5, 3); // Spinnweben in der Ecke
  } else {
    scheibe(f, 18, 17 + h, 11, 10, 0); scheibe(f, 18, 17 + h, 10, 9, 2); f(8, 4 + h, 21, 6, 0); f(9, 5 + h, 19, 3, 1); f(5, 9 + h, 26, 2, 0); f(16, 5 + h, 4, 3, 4);
    auge(14, 15 + h); auge(23, 15 + h); f(15, 21 + h, 8, 4, 0); f(16, 22 + h, 9, 2, 4); f(24, 21 + h, 3, 4, 4); f(10, 28 + h, 16, 6, 3); for (let i = 0; i < 4; i++) f(11 + i * 4, 28 + h, 2, 6, 0);
  }
  return l;
}

// ---------- Automat als echter Körper: x quer, y hoch (negativ), z in die Tiefe ----------
const PX = 0.6, PY = 0.26, B = 182, R = 14, P = (x, y, z) => [x + z * PX, y - z * PY], MS = 0.8;
const bogen = (a, b, c2, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, q = 1 - k; return [q * q * a[0] + 2 * q * k * b[0] + k * k * c2[0], q * q * a[1] + 2 * q * k * b[1] + k * k * c2[1]]; });
const VORN = [[4, 0], [-4, -96], ...bogen([-4, -100], [-6, -122], [-60, -128]), ...bogen([-64, -156], [-62, -178], [-30, -196]), ...bogen([-24, -200], [4, -218], [4, -272]), ...bogen([2, -350], [-6, -412], [-50, -418]), ...bogen([-56, -484], [-56, -506], [-34, -508])];
const SEITE = [...VORN, [104, -508], [104, 0]], wand = (x, pts) => poly(pts.map(([z, y]) => P(x, y, z)));
const kante = (xa, xb) => poly([...VORN.map(([z, y]) => P(xa, y, z)), ...[...VORN].reverse().map(([z, y]) => P(xb, y, z))]);
/** Zeichnen auf einer Fläche zwischen (y0,z0) oben und (y1,z1) unten; h = gedachte Höhe der Fläche */
const auf = (c, y0, z0, y1, z1, h, fn) => { const [ax, ay] = P(0, y0, z0), [bx, by] = P(0, y1, z1); c.save(); c.transform(1, 0, (bx - ax) / h, (by - ay) / h, ax, ay); fn(); c.restore(); };
const FARBE = { haupt: { k: [VIOL, VIO, VIOD], s: "#3c1787", d: ["#ffb3ea", PINK, "#b01684"], n: GRUEN }, opa: { k: ["#d9a06a", "#9a5a34", "#5d3020"], s: "#43211a", d: ["#ffe0a0", "#e08a2c", "#94501a"], n: "#ffb84a" }, schiri: { k: ["#86c8e8", "#2f7fb4", "#1a4b78"], s: "#123757", d: ["#c4f6ff", "#36c3e8", "#1677a6"], n: "#5ce6ff" } };
function automat(c, s, t, bild, o) { // o: { f Farbe, ruhig, nacht 0..1 Lichtstärke, sx/sy Münzlicht, klein }
  const F = o.f, an = o.ruhig ? 1 : 0.86 + 0.14 * Math.sin(t * 9), W2 = 2 * B;
  form(c, wand(-B, SEITE), F.s, () => { c.fillStyle = "rgba(8,0,40,.4)"; c.fillRect(-300, -560, 400, 600); });
  // Schirmwand mit tiefem Rahmen
  auf(c, -416, 44, -190, 14, 234, () => {
    form(c, box(-B, 0, W2, 234, 2), NACHT, null, L);
    const x = 160, y0 = 4, y1 = 230, A = [[-B, 0], [B, 0], [B, 234], [-B, 234]], I = [[-x, y0], [x, y0], [x, y1], [-x, y1]];
    ["#0d0626", "#2c1b63", "#4b35a0", "#1d1048"].forEach((col, i) => { const j = (i + 1) % 4; shape(c, poly([A[i], A[j], I[j], I[i]]), col, INK, 2.5); });
    const S = q => { q.moveTo(-x + 10, y0 + 4); q.quadraticCurveTo(0, y0 - 4, x - 10, y0 + 4); q.quadraticCurveTo(x - 1, y0 + 6, x, y0 + 16); q.quadraticCurveTo(x + 3, 117, x, y1 - 16); q.quadraticCurveTo(x - 1, y1 - 6, x - 10, y1 - 4); q.quadraticCurveTo(0, y1 + 4, -x + 10, y1 - 4); q.quadraticCurveTo(-x + 1, y1 - 6, -x, y1 - 16); q.quadraticCurveTo(-x - 3, 117, -x, y0 + 16); q.quadraticCurveTo(-x + 1, y0 + 6, -x + 10, y0 + 4); q.closePath(); };
    shape(c, S, "#000", INK, 12);
    inside(c, S, () => {
      c.save(); c.translate(0, 117); c.scale(s.dir, 1); c.imageSmoothingEnabled = false; c.drawImage(bild.cv, -x - 2, -115, 2 * x + 4, 230); c.restore();
      const zp = 230 / bild.h; c.fillStyle = "rgba(0,16,8,.2)"; if (!o.klein) for (let i = 0; i < bild.h; i++) c.fillRect(-x - 4, 2 + (i + 0.66) * zp, 2 * x + 8, zp * 0.34);
      if (o.dunst) for (const [u, v, r] of [[-104, 186, 44], [22, 186, 44], [-40, 196, 34]]) glow(c, -s.dir * -u, v, r, "225,255,225", 0.3 * o.dunst, 0.8); // beschlagen, wo er dagegenatmet
      // gewölbtes Glas: dunkle Ecken, helle Bahn, oben der Schlagschatten des Dachs
      const g = c.createRadialGradient(0, 117, 120, 0, 117, 225); g.addColorStop(0, "rgba(0,10,20,0)"); g.addColorStop(1, "rgba(0,8,24,.5)"); c.fillStyle = g; c.fillRect(-190, 0, 380, 240);
      c.fillStyle = lin(c, 0, 34, [[0, "rgba(4,0,26,.6)"], [0.5, "rgba(4,0,26,.36)"], [0.56, "rgba(4,0,26,0)"], [1, "rgba(4,0,26,0)"]]); c.fillRect(-190, 0, 380, 60);
      c.fillStyle = "rgba(235,255,240,.11)"; for (const [a, b] of [[96, 40], [38, 12]]) { c.beginPath(); c.moveTo(a, 0); c.lineTo(a + b, 0); c.lineTo(a + b - 100, 240); c.lineTo(a - 100, 240); c.fill(); }
      if (o.gold > 0) licht(c, () => { glow(c, -122, 46 + 100 * (o.tief || 0), 92, "255,196,60", 0.5 * o.gold); fleck(c, -132, 48 + 100 * (o.tief || 0), 11, 13, `rgba(255,240,170,${0.3 * o.gold})`); });
    });
    c.beginPath(); c.moveTo(-x + 16, y1 + 1); c.quadraticCurveTo(0, y1 + 7, x - 16, y1 + 1); strich(c, 3, "rgba(190,255,140,.75)");
  });
  // Pult: Oberseite im Schirmlicht, Lippe
  auf(c, -190, 14, -154, -56, 80, () => {
    form(c, box(-B, 0, W2, 80, 0), "#35236f", () => { c.fillStyle = lin(c, 0, 80, [[0, o.klein ? "#5a4a90" : "#5fae58"], [0.4, "#4a3691"], [1, "#6a4cc8"]]); c.fillRect(-B, 0, W2, 80); c.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-B + i * 46, 80); c.lineTo(-B + i * 46 + 18, 80); c.lineTo(-B + i * 46 + 60, 0); c.lineTo(-B + i * 46 + 42, 0); c.fill(); } });
    for (const [x, y, col, h] of [[-112, 44, "#ffe14d", 0], [-72, 34, GRUEN, 0], [-32, 44, "#36d6ff", 0], [-52, 62, "#ff4fc3", 0]]) if (!o.klein || x !== -52) { fleck(c, x + 7, y + 7, 20, 15, "rgba(10,0,40,.5)"); shape(c, ell(x, y + 4, 17, 13), K.shade(col, -0.4), INK, 4); form(c, ell(x, y - 3, 17, 13), col, () => fleck(c, x - 4, y - 8, 8, 4, "rgba(255,255,255,.85)"), 4); }
    fleck(c, 154, 62, 27, 15, "rgba(10,0,40,.55)"); shape(c, ell(150, 58, 21, 14), "#1b1145", INK, 4); fleck(c, 150, 57, 10, 6, "#05020f");
  });
  at(c, ...P(150, -163, -38), 0.2 + (o.stick || 0), 0.72, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -32); }, 9, CHROM); c.beginPath(); c.moveTo(-2.5, -4); c.lineTo(-2.5, -28); strich(c, 3, "#fff"); form(c, ell(0, -46, 22), "#ff3148", () => { fleck(c, 8, -34, 22, 15, "#a80f2b"); fleck(c, -8, -55, 8, 5, "#fff"); c.beginPath(); c.arc(0, -46, 17, 0.2, 1.5); strich(c, 4, "rgba(170,255,110,.7)"); }, L); });
  auf(c, -154, -56, -128, -56, 26, () => form(c, box(-B, 0, W2, 26, 0), F.k[1], () => { c.fillStyle = F.k[0]; c.fillRect(-B, 0, W2, 7); c.fillStyle = F.k[2]; c.fillRect(-B, 19, W2, 9); }));
  // Münzwand unter dem Schatten des Pults, Fuß
  auf(c, -122, 8, -20, 8, 102, () => {
    form(c, box(-B, -6, W2, 108, 0), F.k[1], () => { c.fillStyle = linX(c, -B, B, [[0, F.k[0]], [0.16, F.k[1]], [0.7, F.k[1]], [1, F.k[2]]]); c.fillRect(-B, -6, W2, 110); c.fillStyle = "rgba(16,0,64,.62)"; c.beginPath(); c.moveTo(-B, -6); c.lineTo(B, -6); c.lineTo(B, 26); c.lineTo(-B, 14); c.fill(); });
    // Klappe des Hausmeisters: Schloss, Lüftung
    form(c, box(18, 26, 128, 68, 8), K.shade(F.k[1], -0.22), () => { c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(18, 26, 128, 5); for (let i = 0; i < 4; i++) { c.fillStyle = INK; c.fillRect(66, 42 + i * 11, 66, 5); c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(66, 47 + i * 11, 66, 1.5); } }, 4); shape(c, ell(42, 60, 11), CHROM, INK, 4); c.fillStyle = INK; c.fillRect(40, 55, 4, 10);
    if (o.klein) { form(c, box(-128, 30, 92, 56, 8), "#c9a24a", null, 4); c.fillStyle = INK; c.fillRect(-100, 40, 9, 34); }
  });
  auf(c, -20, 16, 0, 16, 20, () => form(c, box(-B, 0, W2, 20, 0), "#1a0d44", null, L));
  if (!o.klein) muenzklappe(c, t, o);
  // Dach: Oberseite, Leuchtkasten
  shape(c, poly([P(-B, -500, -46), P(B, -500, -46), P(B, -500, 104), P(-B, -500, 104)]), F.s, INK, L); licht(c, () => glow(c, 20, -520, 190, o.klein ? "120,90,160" : "255,110,210", 0.4, 0.12));
  auf(c, -500, -46, -417, -46, 83, () => {
    form(c, box(-B, 0, W2, 83, 0), F.d[1], () => {
      c.fillStyle = lin(c, 0, 100, [[0, F.d[0]], [0.45, F.d[1]], [1, F.d[2]]]); c.fillRect(-B, 0, W2, 100); c.fillStyle = "rgba(255,255,255,.2)"; for (let i = 0; i < 16; i += 2) { const w = Math.PI + i / 16 * Math.PI; c.beginPath(); c.moveTo(0, 104); c.lineTo(Math.cos(w) * 400, 104 + Math.sin(w) * 400); c.lineTo(Math.cos(w + 0.2) * 400, 104 + Math.sin(w + 0.2) * 400); c.fill(); }
      glow(c, 0, 50, 130, "255,255,255", 0.55 * an, 0.8);
    }, L);
    for (const y of [8, 75]) for (let i = 0; i < 13; i++) { const x = -168 + i * 28, h = o.ruhig ? 0.8 : 0.5 + 0.5 * Math.sin(i * 1.6 - t * 14 + y); shape(c, ell(x, y, 5.5), h > 0.5 ? "#fff6c0" : "#d98a3a", INK, 2.5); }
    if (o.klein) { shape(c, star(0, 43, 12, 27), "#fff2c0", INK, 5); for (const f of [-1, 1]) shape(c, star(f * 78, 44, 8, 18), "#fff2c0", INK, 4); return; }
    for (const f of [-1, 1]) { shape(c, star(f * 80, 46, 11, 24), "rgba(90,0,70,.5)", null); shape(c, star(f * 80, 42, 11, 24), "#ffe14d", INK, 4.5); shape(c, star(f * 134, 43, 7, 16), GRUEN, INK, 4); }
    fleck(c, 5, 50, 42, 38, "rgba(90,0,70,.5)"); shape(c, ell(0, 41, 39), INK, null); drawBall(c, s.skin, 0, 41, 34, 0.2);
  });
  // Seitenwangen mit leuchtender Kante
  const neon = x => { const pts = VORN.map(([z, y]) => P(x, y, z)); c.save(); c.globalAlpha *= 0.35 * an; linie(c, pts, 15, F.n); c.restore(); linie(c, pts, 5, F.n); linie(c, pts, 1.8, "#fff"); };
  form(c, kante(-B - R, -B), F.k[0], () => { c.fillStyle = lin(c, -520, 0, [[0, "rgba(255,255,255,.35)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(40,0,110,.45)"]]); c.fillRect(-280, -560, 200, 580); }); neon(-B - R / 2);
  form(c, wand(B + R, SEITE), F.s, () => {
    c.save(); c.transform(PX, -PY, 0, 1, B + R, 0); c.fillStyle = linX(c, -60, 130, [[0, F.k[2]], [1, F.s]]); c.fillRect(-80, -520, 230, 530);
    if (!o.klein) { [["#36d6ff", 0], [GRUEN, 26], [PINK, 52]].forEach(([col, d]) => { c.beginPath(); c.moveTo(-80, -330 + d); c.lineTo(20, -330 + d); c.lineTo(150, -200 + d); strich(c, 15, col); }); shape(c, star(46, -400, 25, 54), "#a01b86", null); shape(c, star(36, -406, 25, 54), "#ffe14d", INK, 6); shape(c, star(36, -406, 12, 27), "#fff6c0", null); }
    else { c.beginPath(); c.moveTo(-80, -300); c.lineTo(150, -230); strich(c, 40, F.k[1]); }
    if (!o.klein) { c.beginPath(); c.moveTo(-60, -503); c.lineTo(99, -503); c.lineTo(99, 0); strich(c, 7, "rgba(196,160,255,.95)"); }
    c.fillStyle = "rgba(10,0,50,.34)"; c.beginPath(); c.moveTo(150, -520); c.lineTo(72, -520); c.lineTo(80, -240); c.lineTo(48, 10); c.lineTo(150, 10); c.fill(); c.restore();
  }, L + 1);
  form(c, kante(B, B + R), F.k[1], () => { c.fillStyle = lin(c, -520, 0, [[0, F.k[0]], [0.5, F.k[1]], [1, F.k[2]]]); c.fillRect(100, -560, 200, 580); }); neon(B + R / 2);
}
const KLX = -104, KLY = -64;                             // Münzklappe auf der Seite des Schützen
function muenzklappe(c, t, o) {
  const pu = o.ruhig ? 1 : 0.6 + 0.4 * Math.sin(t * 12);
  at(c, ...P(KLX, KLY, 6), 0, 1.06, () => {
    glow(c, 0, 0, 140, "255,214,70", 0.75 * pu, 0.7); shape(c, box(-60, -30, 128, 72, 11), "rgba(20,0,70,.55)", null);
    form(c, box(-64, -38, 128, 72, 11), "#ffd23f", () => { c.fillStyle = "#fff2ae"; c.fillRect(-64, -38, 128, 9); c.fillStyle = "#d18f12"; c.fillRect(-64, 22, 128, 14); }, L + 1);
    for (const [x, y] of [[-55, -29], [55, -29], [-55, 25], [55, 25]]) fleck(c, x, y, 3, 3, "#8a5a08");
    shape(c, box(-50, -29, 38, 54, 10), "#4a3a86", INK, L); shape(c, box(-40, -22, 17, 40, 6), INK, null); glow(c, -32, -2, 40, "255,225,90", pu, 1.2); shape(c, box(-35, -17, 7, 30, 3), "#fff1a0", null);
    at(c, 4 * (o.ruhig ? 0 : Math.sin(t * 12)), 0, 0, 1, () => shape(c, poly([[46, -18], [10, -18], [10, -30], [-7, -3], [10, 24], [10, 12], [46, 12]]), "#ff3148", INK, L));
  });
}
function muenze(c, x, y, r, k, rot = 0.1) {
  at(c, x, y, rot, 1, () => {
    glow(c, 0, 0, r * 2.7, "255,214,90", 0.75); c.save(); c.scale(Math.max(0.12, k), 1); shape(c, ell(r * 0.13, r * 0.06, r), "#a8620a", INK, L); // Rand der Münze
    form(c, ell(0, 0, r), GOLD, () => { c.fillStyle = lin(c, -r, r, [[0, "#fff3b0"], [0.4, GOLD], [1, "#e08e10"]]); c.fillRect(-r, -r, 2 * r, 2 * r); for (let i = 0; i < 28; i++) { const w = i / 28 * TAU; c.beginPath(); c.moveTo(Math.cos(w) * r * 0.88, Math.sin(w) * r * 0.88); c.lineTo(Math.cos(w) * r, Math.sin(w) * r); strich(c, 2.5, "#b8730a"); } fleck(c, 0, 0, r * 0.78, r * 0.78, "#d98a14"); fleck(c, 1.5, 2, r * 0.74, r * 0.74, "#ffdf66"); }, L);
    shape(c, star(1.5, 2.5, r * 0.24, r * 0.55), "#b8730a", null); shape(c, star(0, 0, r * 0.24, r * 0.55), "#fff6c8", "#b8730a", 3); inside(c, ell(0, 0, r * 0.95), () => { c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.moveTo(-r, -r * 0.1); c.lineTo(r * 0.1, -r); c.lineTo(r * 0.5, -r); c.lineTo(-r, r * 0.45); c.fill(); });
    c.restore();
  });
}
function hocker(c, x, h, tief) { // h: Sitzhöhe (negativ), tief: so weit sinkt das Polster auf der Feder ein
  at(c, x, 0, 0, 1, () => {
    fleck(c, 30, 4, 74, 13, "rgba(4,0,24,.5)"); const y = h + tief, flach = clamp(tief / 30, -0.4, 1), f0 = Math.min(-14, h + 62), f1 = Math.min(-14, y + 24);
    form(c, ell(0, -4, 46, 13), "#8f9bbd", () => { fleck(c, -8, -9, 34, 6, "#e9effb"); }, L); rohr(c, q => { q.moveTo(0, -10); q.lineTo(0, f0); }, 13, "#aeb9d6"); linie(c, [[-3, -12], [-3, f0]], 4, "#fff"); linie(c, [[4.5, -12], [4.5, f0]], 3, "#6d78a0");
    rohr(c, q => { q.moveTo(0, f0); q.lineTo(0, f1); }, 7, "#6d78a0"); rohr(c, q => { q.moveTo(-15, f0); for (let i = 1; i <= 6; i++) q.lineTo(i % 2 ? 15 : -15, mix(f0, f1, i / 6)); }, 5, "#ffd23f");
    c.beginPath(); c.ellipse(0, h * 0.3, 32, 9, 0, 0, TAU); strich(c, 13, INK); strich(c, 6, "#c9d3ea");
    const b = 46 + 9 * flach, d = 20 - 8 * flach; form(c, q => { q.moveTo(-b, y + 4); q.lineTo(-b + 2, y + d); q.quadraticCurveTo(0, y + d + 16, b - 2, y + d); q.lineTo(b, y + 4); q.closePath(); }, "#ff3f6e", () => { c.fillStyle = "#a31547"; c.fillRect(-60, y + d - 3, 120, 24); c.beginPath(); c.moveTo(-60, y + 9); c.quadraticCurveTo(0, y + 25, 60, y + 9); strich(c, 4, CHROM); }, L);
    form(c, ell(0, y + 2, b + 1, 13), "#ff5f8a", () => fleck(c, -10, y - 3, 28, 5, "#ffb3c8"), L);
  });
}
const wuerfel = (c, x, y, g, col, rot) => at(c, x, y, rot, 1, () => { shape(c, poly([[-g, -g], [-g * 0.5, -g * 1.5], [g * 1.5, -g * 1.5], [g * 1.5, g * 0.5], [g, g], [-g, g]]), K.shade(col, -0.3), INK, 4); c.fillStyle = K.shade(col, 0.3); poly([[-g, -g], [-g * 0.5, -g * 1.5], [g * 1.5, -g * 1.5], [g, -g]])(c); c.beginPath(); poly([[-g, -g], [-g * 0.5, -g * 1.5], [g * 1.5, -g * 1.5], [g, -g]])(c); c.fill(); shape(c, box(-g, -g, 2 * g, 2 * g, 0), col, INK, 2); });
/** Runder Teppich wie in alten Spielhallen */
function teppich(c, breit) {
  const rx = 440 * breit, ry = 62, cx = 540, cy = 6; if (rx < 5) return; fleck(c, cx + 6, cy + 9, rx + 8, ry + 6, "rgba(4,0,24,.55)");
  form(c, ell(cx, cy, rx, ry), "#251257", () => {
    c.save(); c.translate(cx, cy); c.scale(1, ry / 440); const z = rng(21);
    for (let i = 0; i < 40; i++) { const w = i * 2.39996, r = 390 * Math.sqrt((i + 0.5) / 40), x = Math.cos(w) * r, y = Math.sin(w) * r, f = ["#ff4fc3", "#36d6ff", "#ffd23f", "#8a5cff"][i % 4]; c.save(); c.globalAlpha *= 0.8; at(c, x, y, z(0, TAU), 1.35, () => { if (i % 3 === 0) { linie(c, [[-34, 0], [-17, -20], [0, 0], [17, -20], [34, 0]], 9, f); } else if (i % 3 === 1) { c.beginPath(); c.arc(0, 0, 17, 0, TAU); strich(c, 9, f); } else shape(c, poly([[-20, 14], [20, 14], [0, -22]]), f, null); }); c.restore(); }
    c.beginPath(); c.arc(0, 0, 420, 0, TAU); strich(c, 16, "#7a45ff"); c.restore();
    c.fillStyle = "rgba(6,0,30,.35)"; c.fillRect(cx - rx, cy + ry * 0.55, 2 * rx, 60);
  }, L + 1);
}
/** Röhre geht aus: alles schnurrt zur hellen Linie zusammen. Liefert die Resthöhe 0..1 */
const rest = t => 1 - smooth(teil(t, AUS, 0.055));
function roehre(c, t, a) { // stellt Beschnitt und Stauchung ein; danach wird normal gezeichnet
  if (t <= AUS || a.calm) return; const w = c.canvas.width, h = c.canvas.height, k = Math.max(0.004, rest(t)), m = c.getTransform();
  c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, h * 0.52 - h * 0.53 * k, w, h * 1.06 * k); c.clip(); c.translate(0, h * 0.52); c.scale(1, k); c.translate(0, -h * 0.52); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
}
const nah = t => back(teil(t, NAH, 0.2)), zoom = (c, t, st) => { const g = 1 + st * mix(0.68, 1, nah(t)); c.translate((AX - 50) * (1 - g), 0); c.scale(g, g); };
const lockt = t => smooth(teil(t, KOEDER, 0.09)) * (1 - smooth(teil(t, WEG, 0.06)));
/** Münze am Faden um die Hand herum: w Winkel (-90° über der Hand, 90° hängt), l Fadenlänge, hx/hy Hand */
function pendel(t) {
  const ab = smooth(teil(t, KOEDER, 0.1)), n = teil(t, WEG, 0.11), auf = eo(n), e = t - WEG - 0.11, nach = e > 0 ? Math.exp(-e * 17) * Math.sin(e * 46) : 0, H = Math.PI / 2;
  const tipp = t < TIPP ? -0.12 * smooth(teil(t, KOEDER + 0.06, 0.05)) + 0.33 * smooth(teil(t, TIPP - 0.07, 0.07)) : 0.21 - 0.29 * smooth(teil(t, TIPP, 0.09));
  const w = t < WEG ? mix(-H, H - tipp, ab) : mix(H + 0.08, -H, auf) - 0.75 * nach, l = t < WEG ? mix(46, 132, ab) : mix(132, 46, smooth(n)) + 26 * nach, hol = smooth(teil(t, HOL, 0.05)) * (1 - teil(t, WEG, 0.04));
  const k = t < WEG ? ab : 1 - back(teil(t, WEG, 0.1)), hx = ZX + 92 + 50 * k, hy = -282 + 66 * k + 24 * hol;
  return { w, l, hx, hy, x: hx + Math.cos(w) * l, y: hy + Math.sin(w) * l };
}

/** Scheibe wölbt sich nach vorn, platzt als Klötzchenloch auf und wächst wieder zu */
function loch(c, s, t, x, y) {
  const w = teil(t, SPRUNG - 0.07, 0.07), auf = back(teil(t, SPRUNG, 0.04)) * (1 - smooth(teil(t, SPRUNG + 0.11, 0.08)));
  if (w > 0 && w < 1) { const a = mix(26, 96, eo(w)), b = a * 0.76; form(c, ell(x, y, a, b), VIER[1], () => {
    c.save(); c.imageSmoothingEnabled = false; const k = pixelkopf(s.ch, 7), g = a * 2.3 / k.w; c.drawImage(k.cv, x - k.w * g / 2, y - k.h * g * 0.56, k.w * g, k.h * g); c.restore();
    const q = c.createRadialGradient(x - a * 0.3, y - b * 0.4, a * 0.1, x, y, a); q.addColorStop(0, "rgba(240,255,220,.55)"); q.addColorStop(0.45, "rgba(190,255,150,.05)"); q.addColorStop(1, "rgba(0,24,14,.6)"); c.fillStyle = q; c.fillRect(x - a, y - b, 2 * a, 2 * b); fleck(c, x - a * 0.42, y - b * 0.5, a * 0.24, b * 0.13, "rgba(255,255,255,.9)", -0.5);
  }, 6); }
  if (auf > 0.02) { const G0 = 13, stufen = (dx, col) => { c.fillStyle = col; c.beginPath(); for (let i = -5; i <= 5; i++) { const b = Math.round((92 * Math.sqrt(1 - (i / 5.6) ** 2) + 12 * (zufall(i, 6) - 0.5)) / G0) * G0 + dx; if (b > 0) c.rect(x - b * auf, y + (i - 0.5) * G0 * auf - dx, 2 * b * auf, G0 * auf + 2 * dx); } c.fill(); };
    stufen(9, INK); stufen(4, "#e6ffd0"); stufen(0, "#07031c"); licht(c, () => glow(c, x, y + 8, 70 * auf, "120,70,255", 0.8, 0.7)); }
}

export default {
  name: "Münze nachwerfen", satz: "Das Spiel lief im Automaten. Der Gegner steckt noch drin und braucht eine Münze.",
  momente: [0.1, 0.52, 1.1],
  szene: {
    dur: K.ENDE, still: 1.1, hoch: 520, ball: true, react: { opp: "gaWeg", me: "gaWeg" }, reaktionen: { gaWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(6); },
    // ---------- Hinten: das Stadion wird zur dunklen Spielhalle ----------
    back(c, s, a) {
      const t = s.t; if (t < T0 - 0.02) return; c.save(); roehre(c, t, a);
      c.fillStyle = lin(c, -500, G + 100, [[0, "rgba(5,2,30,.95)"], [0.45, "rgba(16,6,58,.92)"], [0.68, "rgba(26,10,74,.8)"], [1, "rgba(12,4,48,.84)"]]); c.fillRect(-900, -900, W + 1800, 2000);
      for (const [x0, x1] of [[-700, 330], [W + 700, W - 330]]) { const d = mix(0.9, 0.6, smooth(teil(t, 0.6, 0.15))); c.fillStyle = linX(c, x0 < 0 ? 0 : W, x1, [[0, `rgba(16,6,56,${d})`], [0.6, `rgba(16,6,56,${d * 0.9})`], [1, "rgba(16,6,56,0)"]]); c.fillRect(Math.min(x0, x1), 60, Math.abs(x1 - x0), 900); }
      // Handylichter auf den Rängen: werden golden und hüpfen, wenn die Münze lockt
      const gold = smooth(teil(t, MUENZE, 0.2)), kd = lockt(t);
      for (let i = 0; i < 90; i++) { const [u, v] = streu(i + 3), x = -300 + u * (W + 600), y = -110 + v * 360, h = 0.35 + 0.45 * Math.sin(t * 7 + i * 1.7) ** 2; fleck(c, x, y - 12 * kd * (0.5 + 0.5 * Math.sin(i + t * 20)), 3.6, 3.6, i % 3 ? `rgba(255,214,110,${h * gold})` : `rgba(150,190,255,${h})`); }
      feld(c, s, () => {
        zoom(c, t, 0.24); const an = smooth(teil(t, T0 + 0.04, 0.15));
        licht(c, () => { // Lichtkegel von oben, Schein hinter dem Automaten
          for (const [x0, x1, b, rgb] of [[1150, AX + 30, 250, "150,90,255"], [120, ZX + 40, 170, "255,190,90"]]) { for (const q of [1.18, 1.08, 1, 0.9, 0.78]) { const g = c.createLinearGradient(x0, -820, x1, 0); g.addColorStop(0, `rgba(${rgb},${0.17 * an})`); g.addColorStop(1, `rgba(${rgb},${0.03 * an})`); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 30 * q, -900); c.lineTo(x0 + 30 * q, -900); c.lineTo(x1 + b * q, 20); c.lineTo(x1 - b * q, 20); c.fill(); } }
          glow(c, AX + 20, -260, 560, "150,60,255", 0.6 * an, 0.85); glow(c, AX, -20, 700, "110,60,255", 0.4 * an, 0.2);
          for (let i = 0; i < 26; i++) { const [u, v] = streu(i + 40); fleck(c, 60 + u * 1100, -640 + ((v * 640 + t * 60) % 640), 2.4, 2.4, `rgba(220,200,255,${0.5 * an})`); }
        });
      });
      // Nachbarn: gehen nacheinander an, sobald die Münze blinkt
      feld(c, s, () => {
        zoom(c, t, 0.3); const bv = -s.dir;
        [["schiri", 1222, -138, 0.4, 0.9], ["opa", 1016, -86, 0.52, 0.82]].forEach(([wer, x, y, g, t1]) => {
          const an = a.calm ? 1 : smooth(teil(t, t1, 0.05)), F = FARBE[wer], huepf = kd > 0.4 ? -Math.abs(Math.sin(t * 24)) * 7 : 0;
          c.save(); c.translate(x, y); c.scale(g, g); fleck(c, 60, -8, 300, 40, "rgba(3,0,20,.6)"); c.translate(0, huepf);
          ebene(c, wer, -270, -580, 310, 30, b => automat(b, s, t, nachbarbild(wer, t, bv, kd > 0.4 ? 1 : 0, kd > 0.4), { f: F, ruhig: true, klein: true }), b => {
            b.fillStyle = `rgba(14,5,52,${mix(0.86, 0.36, an)})`; b.fillRect(-300, -600, 640, 640);
            if (an > 0) { b.globalCompositeOperation = "source-atop"; glow(b, 30, -290, 260, wer === "opa" ? "255,170,60" : "80,210,255", 0.3 * an); b.fillStyle = "rgba(14,5,52,.3)"; b.fillRect(-300, -190, 640, 220); }
            if (wer === "opa") { b.fillStyle = "rgba(230,220,255,.4)"; for (let i = 0; i < 16; i++) fleck(b, -190 + i * 24, -524 + 5 * Math.sin(i * 2), 20, 7, "rgba(214,204,240,.5)"); b.beginPath(); for (let i = 0; i < 5; i++) { b.moveTo(212, -500); b.lineTo(212 - 70 + i * 10, -500 + 20 + i * 26); } for (let r = 1; r < 4; r++) { b.moveTo(212 - r * 20, -500 + r * 6); b.quadraticCurveTo(212 - r * 13, -500 + r * 16, 212 - r * 9, -500 + r * 34); } strich(b, 3, "rgba(235,230,255,.65)"); } // Staub und Spinnweben
          });
          if (an > 0) licht(c, () => { glow(c, 10, -290, 330, wer === "opa" ? "255,150,40" : "50,190,255", 0.34 * an); glow(c, 0, 20, 260, wer === "opa" ? "255,150,40" : "50,190,255", 0.3 * an, 0.2); });
          c.restore();
        });
      });
      c.restore(); const w = c.canvas.width, h = c.canvas.height; if (!s.halle || s.halle.w !== w || s.halle.h !== h) s.halle = leinwand(w, h);
      s.halle.c.setTransform(1, 0, 0, 1, 0, 0); s.halle.c.drawImage(c.canvas, 0, 0);
    },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), X = ort(s, 1 - s.i), col2 = [COL.p1, COL.p2][1 - s.i];
      K.einmal(s, "steht", STEHT, () => a.shake(12)); K.einmal(s, "sitzt", LANDET, () => a.shake(7));
      K.einmal(s, "bonk", BONK, () => a.shake(8));
      if (t < T0 || !s.schnapp) {
        feld(c, s, () => { schatten(c, S, 46, 0.3, 3); schatten(c, X, 46, 0.3, 3); drawHead(c, s.gegner, X, -54, 54, { dir: -1, mood: "sad", t }); schuh(c, X, 0, 54, col2, -1); const h = -Math.abs(Math.sin(t * 11)) * 44; drawHead(c, s.ch, S, -54 + h, 54, { dir: 1, mood: "happy", t }); schuh(c, S, h, 54, s.col); drawBall(c, s.skin, mix(-50, 120, eo(t / 0.3)), -24 - Math.abs(Math.cos(t * 12)) * 70 * (1 - t), 25, t * 8); });
        aufloesen(c, s, t); if (t < T0) return;
      }
      c.save(); roehre(c, t, a);
      // Die Halle deckt alles ab, auch das Band der Maschine: TOR steht schon groß im Pixelbild, jetzt gehört die Bühne dem Automaten
      if (s.halle) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(s.halle.cv, 0, 0); c.restore(); }
      feld(c, s, () => {
        zoom(c, t, 0.5);
        const k = smooth((t - T0) / 0.17), m = c.getTransform(), inv = m.inverse(), p = inv.transformPoint({ x: 0, y: 0 }), q = inv.transformPoint({ x: c.canvas.width, y: c.canvas.height }), vw = Math.abs(q.x - p.x), vh = Math.abs(q.y - p.y), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        // Schirm in Automatenmaßen: 320 breit, 198 hoch, Mitte bei MX/MY
        const [MX, MY] = P(0, -303, 29), z0 = [vw / 320 / 1, vh / 226], sx = Math.exp(mix(Math.log(z0[0]), Math.log(MS), k)), sy = Math.exp(mix(Math.log(z0[1]), Math.log(MS), k)), u = (sx - MS) / (z0[0] - MS || 1), px = mix(AX + MX * MS, mx, u), py = mix(MY * MS, my, u);
        const lande = Math.sin(teil(t, STEHT, 0.09) * Math.PI) * 0.07, stoss = t > BONK ? Math.exp(-(t - BONK) * 16) * Math.sin((t - BONK) * 60) : 0, gold = smooth(teil(t, MUENZE, 0.16)), kd = lockt(t), an = smooth(teil(t, STEHT - 0.03, 0.1));
        teppich(c, smooth(teil(t, T0 + 0.03, 0.14)));
        // Schlagschatten auf dem Teppich, weg von der Münze
        c.save(); c.globalAlpha *= an; c.fillStyle = linX(c, AX + 60, AX + 400, [[0, "rgba(4,0,24,.7)"], [0.5, "rgba(4,0,24,.5)"], [1, "rgba(4,0,24,0)"]]); c.beginPath(); poly([[AX - 176, 4], [AX + 160, 8], [AX + 420, 36], [AX + 400, -24], [AX + 200, -30]])(c); c.fill(); c.restore();
        // ---------- Automat ----------
        const malen = b => automat(b, s, t, t < SPRUNG - 0.06 ? s.schnapp : t < LOS ? s.leer : schirmbild(s, t), { f: FARBE.haupt, ruhig: a.calm, gold: gold * (1 - teil(t, AUS, 0.1)), tief: kd, dunst: smooth(teil(t, 0.86, 0.1)), stick: stoss * 0.3 });
        c.save(); c.translate(px, py); c.scale(sx * (1 + lande), sy * (1 - lande)); c.translate(-MX, -MY); if (stoss) { c.translate(stoss * -9, 0); c.rotate(stoss * 0.022); }
        if (k < 0.97) malen(c); else ebene(c, "haupt", -280, -580, 330, 40, malen, b => {
          licht(b, () => { glow(b, -250, mix(-420, -110, kd), 270, "255,190,60", 0.62 * gold); }, "source-atop");
          b.globalCompositeOperation = "source-atop"; b.globalAlpha = an; b.fillStyle = lin(b, -140, 30, [[0, "rgba(14,2,60,0)"], [1, "rgba(14,2,60,.42)"]]); b.fillRect(-300, -140, 640, 180);
        });
        c.restore();
        licht(c, () => { glow(c, AX, -375, 330, "255,80,200", 0.34 * an, 0.45); glow(c, AX - 20, -236, 300, "120,255,90", 0.1 * an, 0.8); glow(c, AX - 30, 34, 330, "120,255,90", 0.42 * an, 0.13); });
        // Ring auf der Scheibe: hier ist der Schütze herausgekommen, später rumst der Gegner dagegen
        const LX = AX - 20, LY = -232;
        for (const [t1, col, r1] of [[SPRUNG, "#e6ffd0", 130], [BONK, "#fff", 90]]) { const r = teil(t, t1, t1 === BONK ? 0.11 : 0.15); if (r > 0 && r < 1) { c.save(); c.globalAlpha *= 1 - r; c.beginPath(); c.ellipse(LX, LY, (t1 === BONK ? 80 : 20) + r1 * eo(r), ((t1 === BONK ? 80 : 20) + r1 * eo(r)) * 0.72, 0, 0, TAU); strich(c, 13 * (1 - r) + 5, INK); strich(c, 11 * (1 - r) + 1, col); c.restore(); } }
        const rum = teil(t, BONK, 0.13); if (rum > 0 && rum < 1) for (let i = 0; i < 10; i++) { const w = i / 10 * TAU + 0.3, r0 = 120 + 60 * eo(rum), r = 34 * (1 - rum); at(c, LX + Math.cos(w) * r0 * 1.15, LY + Math.sin(w) * r0 * 0.78, w, 1, () => shape(c, poly([[-4, -7], [r + 6, 0], [-4, 7]]), "#ffe14d", INK, 4)); }
        // ---------- Klötzchen: fliegen mit heraus und bleiben liegen ----------
        // Staub, wenn der Automat aufsetzt
        const sb = teil(t, STEHT, 0.2); if (sb > 0 && sb < 1) { c.save(); c.globalAlpha *= (1 - sb) * 0.7; for (let q = 0; q < 12; q++) { const v = zufall(q, 7), u = (q % 2 ? 1 : -1) * (0.75 + 0.35 * v), g = (10 + 17 * zufall(q, 4)) * (0.6 + 0.6 * sb); fleck(c, AX + u * (165 + 80 * eo(sb)), 10 - g * 0.5 - 44 * sb * zufall(q, 1), g, g * 0.8, q % 3 ? "#8f74cf" : "#b79be8"); } c.restore(); }
        loch(c, s, t, LX, LY);
        const farben = [GRUEN, "#ffd23f", "#5cbe3e", s.col, "#ceff8a", "#c9b2ff"];
        [[196, 30, 11], [402, 38, 14], [440, 14, 9], [364, 52, 9], [478, 56, 11], [560, 58, 8], [886, 24, 12], [930, 44, 9], [812, 52, 12], [856, 58, 8], [128, 8, 9], [236, 56, 8]].forEach(([zx, zy, g], i) => {
          const d = t - SPRUNG - 0.006 * (i % 5), T = 0.24 + 0.09 * zufall(i, 5); if (d <= 0.01) return; const n = d / T, e = clamp((n - 1) * 3, 0, 1), k = Math.min(1, n);
          const x = mix(LX, zx, k) + e * (zx > AX ? 8 : -8), y = n < 1 ? mix(LY, zy, k * k) - Math.sin(k * Math.PI) * (70 + 60 * zufall(i, 2)) : zy - Math.sin(e * Math.PI) * 22; if (n >= 1) fleck(c, x + 9, y + g, g * 1.9, g * 0.5, "rgba(4,0,24,.55)");
          wuerfel(c, x, y, g * mix(0.6, 1, k), farben[i % 6], (1 - k) * 9 + (zufall(i, 8) - 0.5) * 0.5);
        });
        // ---------- Schütze ----------
        const j = teil(t, SPRUNG, LANDET - SPRUNG); if (j <= 0) return;
        const sitzt = j >= 1, e = t - LANDET, hx = back(teil(t, SPRUNG + 0.02, 0.12)), wucht = sitzt ? Math.exp(-e * 13) * Math.cos(e * 40) : 0, sinkt = sitzt ? 5 + 25 * wucht : 0, sh = SITZ * hx;
        // Ball liegt neben dem Hocker
        const bj = teil(t, SPRUNG + 0.05, 0.3), bx = mix(LX, ZX - 92, bj), by = bj < 1 ? mix(LY, -18, bj * bj) - Math.sin(bj * Math.PI) * 60 : -18 - Math.abs(Math.sin((t - 0.78) * 13)) * 26 * Math.max(0, 1 - (t - 0.78) * 5);
        if (bj > 0) { fleck(c, bx + 16, 9, 30, 7, "rgba(4,0,24,.5)"); drawBall(c, s.skin, bx, by + 2, 26 * mix(0.4, 1, bj), -t * 5); }
        if (hx > 0) hocker(c, ZX, sh, sinkt);
        // Flug: mitten aus der Scheibe, in Flugrichtung gestreckt; auf dem Polster gestaucht, dann dreht sich der Hocker zum Automaten
        const GR = 1.12, gv = v => mix(0.5, GR, smooth(v * 1.8)), bahn = v => { const g = gv(v); return [mix(LX, ZX, v), mix(LY + 62 * g, SITZ, v * v) - Math.sin(v * Math.PI) * 118]; }, [x, y0] = bahn(j), y = sitzt ? sh + sinkt : y0, g = gv(j);
        const [xa, ya] = bahn(Math.max(0, j - 0.04)), [xb, yb] = bahn(Math.min(1, j + 0.04)), fw = Math.atan2(yb - ya, xb - xa), zug = sitzt ? 0 : 0.34 * smooth(j / 0.15) * (1 - 0.3 * smooth((j - 0.35) / 0.2) * smooth((0.75 - j) / 0.2));
        const dr = teil(t, LANDET + 0.03, 0.1), blick = sitzt && dr > 0.5 ? 1 : -1, schmal = sitzt && dr < 1 ? Math.max(0.66, Math.abs(Math.cos(dr * Math.PI))) : 1, lacht = kd > 0.4 || t > WEG, bebt = t > WEG + 0.05 ? Math.abs(Math.sin((t - WEG) * 32)) : 0;
        if (j < 1 && j > 0.12) { // Schweif aus Klötzchen, wird zum Schützen hin fein
          c.save(); c.globalAlpha *= smooth((1 - j) / 0.3); for (let i = 0; i < 9; i++) { const v = j - 0.1 - i * 0.065; if (v < 0) break; const [a1, b1] = bahn(v), gr = 18 - i; for (const q1 of [-1, 0, 1]) { const o = 24 * (zufall(i, q1 + 3) - 0.5); shape(c, box(a1 - gr / 2 + o, b1 - 60 * gv(v) + q1 * 25 - gr / 2, gr, gr, 0), [GRUEN, "#ceff8a", "#5cbe3e"][q1 + 1], INK, 3.5); } } c.restore();
        }
        const hebt = back(teil(t, MUENZE, 0.12)), lk = sitzt && dr > 0.5 ? mix(-0.55, 0.45, kd) : undefined;
        const kopf = b => { drawHead(b, s.ch, 0, -62, 54, { dir: blick, mood: sitzt && !lacht && dr > 0.5 ? "" : "happy", look: lk, t }); schuh(b, 0, 0, 50, s.col, blick); };
        c.save(); if (j < 0.34) { c.beginPath(); c.rect(-2000, -3000, 5000, 3000 + LY + 8); c.ellipse(LX, LY, 92, 64, 0, 0, TAU); c.clip(); } // steckt unten noch im Loch
        c.translate(x, y - bebt * 5); c.rotate(sitzt ? Math.sin(t * 7) * 0.02 + 0.05 * kd - 0.05 * bebt : 0);
        if (!sitzt) { c.translate(0, -62 * g); c.rotate(fw); c.scale(1 + zug, 1 - zug * 0.55); c.rotate(-fw - 0.5 * Math.sin(j * Math.PI)); c.translate(0, 62 * g); } else c.scale((1 + 0.3 * wucht) * schmal, 1 - 0.34 * wucht);
        c.scale(g, g);
        if (j < 0.5) { // noch halb Klötzchen: wird im Flug rund
          const n = j < 0.2 ? 30 : j < 0.36 ? 38 : 52, l = (EB["px" + n] ||= leinwand(n, n)), gro = (EB.gro ||= leinwand(400, 400)); gro.c.setTransform(1, 0, 0, 1, 0, 0); gro.c.clearRect(0, 0, 400, 400); gro.c.setTransform(2, 0, 0, 2, 200, 300); kopf(gro.c); l.c.clearRect(0, 0, n, n); l.c.imageSmoothingQuality = "high"; l.c.drawImage(gro.cv, 0, 0, n, n);
          const d = l.c.getImageData(0, 0, n, n); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; l.c.putImageData(d, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(l.cv, -100, -150, 200, 200); c.imageSmoothingEnabled = true;
        } else ebene(c, "kopf", -120, -170, 120, 20, kopf, b => { // Hautton bleibt voll; Schein der Münze golden, vom Automaten ein Hauch Grün
          b.fillStyle = linX(b, -80, 10, [[0, "rgba(40,10,110,.2)"], [1, "rgba(40,10,110,0)"]]); b.fillRect(-130, -180, 260, 210); glow(b, 84, -24, 60, "150,255,110", 0.5 * an); glow(b, mix(62, 78, kd), mix(-128, -34, kd), 70, "255,205,60", 0.95 * gold);
        });
        const bk = teil(t, BECHER, 0.09), bs = back(bk); // Becher macht Plopp, erst dann ist er in der Hand
        if (bk > 0) { rohr(c, z => { z.moveTo(-50, -56); z.quadraticCurveTo(-92, -52, -84, -84); }, 10, s.col); at(c, -84, -84, 0.5 * (1 - bs), Math.max(0.05, bs), () => becher(c, 0, -12)); hand(c, -84, -88, 12); }
        const pl = teil(t, BECHER, 0.13); if (pl > 0 && pl < 1) for (let i = 0; i < 7; i++) { const w = i / 7 * TAU + 0.2, r0 = 34 + 26 * eo(pl), r1 = r0 + 16 * (1 - pl) + 3; linie(c, [[-84 + Math.cos(w) * r0, -98 + Math.sin(w) * r0], [-84 + Math.cos(w) * r1, -98 + Math.sin(w) * r1]], 9, INK); linie(c, [[-84 + Math.cos(w) * r0, -98 + Math.sin(w) * r0], [-84 + Math.cos(w) * r1, -98 + Math.sin(w) * r1]], 4.5, "#fff"); }
        c.restore();
        // Aufprall: kurze Striche neben dem Polster
        const ap = teil(t, LANDET, 0.12); if (ap > 0 && ap < 1) for (const d of [-1, 1]) for (const [u, v] of [[62, -4], [58, -22], [60, 14]]) { const q = 22 * eo(ap); linie(c, [[ZX + d * (u + q), SITZ + 14 + v * (1 + ap)], [ZX + d * (u + q + 20 * (1 - ap) + 4), SITZ + 14 + v * (1 + ap) * 1.4]], 10, INK); linie(c, [[ZX + d * (u + q), SITZ + 14 + v * (1 + ap)], [ZX + d * (u + q + 20 * (1 - ap) + 4), SITZ + 14 + v * (1 + ap) * 1.4]], 5, "#fff"); }
        if (hebt <= 0) return;
        // ---------- Münze am Faden: hochgehalten, neben den Schlitz gesenkt, einmal angetippt, im Bogen weggerissen ----------
        const pe = pendel(t), hx1 = mix(ZX + 56, pe.hx, hebt), hy1 = mix(-170, pe.hy, hebt), cx = mix(ZX + 56, pe.x, hebt), cy = mix(-170, pe.y, hebt), unten = smooth((Math.sin(pe.w) + 0.2) / 0.8), r = mix(46, 35, unten) * Math.max(0.1, hebt), dreh = Math.abs(Math.cos(teil(t, MUENZE, 0.15) * Math.PI));
        const st = Math.PI / 6, strahl = Math.max(0, hebt) * (1 - smooth(teil(t, KOEDER - 0.02, 0.05)) + smooth(teil(t, WEG + 0.14, 0.08)));
        if (strahl > 0.01) licht(c, () => at(c, cx, cy, t * 0.8, strahl, () => { for (let i = 0; i < 12; i++) { const l = i % 2 ? 120 : 92; c.fillStyle = "rgba(255,196,70,.42)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * st) * l, Math.sin(i * st) * l); c.lineTo(Math.cos(i * st + 0.22) * l, Math.sin(i * st + 0.22) * l); c.fill(); } }));
        // Wischspur: Sichel auf der Bahn der Münze
        const wisch = t > WEG ? 1 - teil(t, WEG + 0.1, 0.09) : 0; if (wisch > 0) { const A = [], I = [], n = 14, t1 = Math.min(t, WEG + 0.11), t0 = Math.max(WEG, t - 0.1); if (t1 > t0) { for (let i = 0; i <= n; i++) { const q = i / n, a1 = pendel(mix(t0, t1, q)), b = r * 0.92 * q * wisch, u = Math.cos(a1.w), v = Math.sin(a1.w); A.push([a1.x + u * b, a1.y + v * b]); I.unshift([a1.x - u * b, a1.y - v * b]); } shape(c, poly([...A, ...I]), "rgba(255,214,80,.85)", INK, 4); } }
        rohr(c, z => { z.moveTo(ZX + 44, y - 52); z.quadraticCurveTo(ZX + 104, y - 56, hx1, hy1); }, 13, s.col);
        // Faden: dick, mit Kontur; das lose Ende schlenkert unter der Hand, nach dem Wegreißen lange weiter
        const ex = Math.cos(pe.w), ey = Math.sin(pe.w), schl = t > WEG ? Math.exp(-(t - WEG) * 4) * Math.sin((t - WEG) * 38) * 46 : Math.sin(t * 13) * 8, lang = 58 * hebt * (1 - 0.45 * unten);
        rohr(c, z => { z.moveTo(hx1, hy1); z.bezierCurveTo(hx1 + 14 + schl * 0.2, hy1 + lang * 0.4, hx1 - 4 - schl * 0.4, hy1 + lang * 0.7, hx1 + 30 - schl, hy1 + lang); }, 6, "#fff");
        const kx = cx - ex * r * 0.98, ky = cy - ey * r * 0.98; if (pe.l > 60) rohr(c, z => { z.moveTo(hx1, hy1); z.lineTo(kx, ky); }, 7.5, "#fff");
        muenze(c, cx, cy, r, dreh, 0.1 + (pe.w - Math.PI / 2) * unten);
        if (unten > 0.1) { c.save(); c.translate(kx, ky); c.rotate(pe.w - Math.PI / 2); c.scale(unten, unten); rohr(c, z => { z.moveTo(0, 0); z.lineTo(-13, -13); z.moveTo(0, 0); z.lineTo(13, -14); }, 5, "#fff"); shape(c, ell(0, 1, 10, 8.5), "#fff", INK, 4); c.restore(); } // Knoten
        hand(c, hx1 - 2, hy1 + 2, 16);
        const tk = teil(t, TIPP, 0.1); if (tk > 0 && tk < 1) for (const w of [-1.9, -1.2, 1.2, 1.9]) { const r0 = 16 + 18 * eo(tk), r1 = r0 + 18 * (1 - tk) + 3, q = [[AX - 134 + Math.cos(w) * r0 * 0.7, -84 + Math.sin(w) * r0 * 1.5], [AX - 134 + Math.cos(w) * r1 * 0.7, -84 + Math.sin(w) * r1 * 1.5]]; linie(c, q, 10, INK); linie(c, q, 5, "#fff"); } // klack
        const f = teil(t, 0.86, 0.14); if (f > 0 && f < 1) at(c, cx + 31, cy - 33, f * 1.2, Math.sin(f * Math.PI), () => shape(c, star(0, 0, 6, 30, 4), "#fff", INK, 3.5));
      });
      c.restore();
      if (t > AUS && !a.calm) { // helle Kanten, am Ende ein Strich, der zum Punkt wird
        const w = c.canvas.width, h = c.canvas.height, k = rest(t), y = h * 0.52, z = teil(t, AUS + 0.05, 0.035), b = w * (1 - eo(z)) + 14 * (1 - z), d = Math.max(3, h * 0.012) * (1 - 0.3 * z); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
        if (k > 0.02) { c.fillStyle = `rgba(205,255,170,${0.55 * (1 - k)})`; c.fillRect(0, y - h * 0.53 * k, w, h * 1.06 * k); c.fillStyle = "#e6ffd0"; c.fillRect(0, y - h * 0.53 * k - d / 2, w, d); c.fillRect(0, y + h * 0.53 * k - d / 2, w, d); }
        else if (z < 1) { glow(c, w / 2, y, b * 0.6 + 60, "190,255,140", 0.8, 0.12); c.fillStyle = "#f4ffe6"; c.fillRect(w / 2 - b / 2, y - d, b, 2 * d); } c.restore();
      }
    },
  },
};
/** Becher mit Strohhalm: der Schütze hat Zeit */
function becher(c, x, y) {
  at(c, x, y, -0.08, 1, () => { rohr(c, q => { q.moveTo(4, -20); q.lineTo(10, -46); q.lineTo(26, -50); }, 5, "#fff"); form(c, poly([[-17, -22], [17, -22], [13, 22], [-13, 22]]), "#ff4fc3", () => { c.fillStyle = "#fff"; c.fillRect(-20, -6, 40, 13); c.fillStyle = "rgba(60,0,80,.35)"; c.fillRect(-20, -24, 12, 50); }, 4.5); shape(c, box(-20, -28, 40, 8, 4), "#fff", INK, 4); });
}
/** Von oben nach unten: erst grobe Farbklötzchen, dann reines Pixelbild; an der Kante eine helle Zeile */
function aufloesen(c, s, t) {
  const l = (s.pix ||= spielbild(s)), z = clamp((t - 0.01) / 0.165, 0, 1), w = c.canvas.width, h = c.canvas.height; if (t >= T0 - 0.03) { s.schnapp = l; s.leer ||= spielbild(s, true); }
  const v = (s.grob ||= leinwand(PW, PH)), bw = w / PW, bh = h / PH, los = z * (PH + 16) - 8; v.c.setTransform(1, 0, 0, 1, 0, 0); v.c.imageSmoothingQuality = "high"; v.c.drawImage(c.canvas, 0, 0, w, h, 0, 0, PW, PH);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false;
  for (let i = 0; i < PW; i++) { const stufe = Math.round(los + 3.2 * (zufall(i >> 1, 3) - 0.5) * 2 + 1.5 * Math.sin(i * 0.35));
    for (let j = 0; j < PH; j++) { const d = j - stufe, x = Math.floor(i * bw), y = Math.floor(j * bh), b = Math.ceil(bw), e = Math.ceil(bh);
      if (d < 0) c.drawImage(l.cv, i, j, 1, 1, x, y, b, e); else if (d < 2 && z < 1) { c.fillStyle = d ? F4[2] : "#f4ffd8"; c.fillRect(x, y, b, e); }
      else if (d < 7 || zufall(i, j) > (d - 7) / 8) { c.drawImage(v.cv, i, j, 1, 1, x, y, b, e); if (zufall(j, i) > 0.35 + d * 0.06) { c.fillStyle = zufall(i + 5, j) > 0.5 ? "rgba(92,190,62,.4)" : "rgba(11,38,24,.4)"; c.fillRect(x, y, b, e); } }
    } }
  c.fillStyle = "rgba(0,20,10,.22)"; for (let j = 0; j < Math.min(PH, los - 3); j++) c.fillRect(0, (j + 0.68) * bh, w, bh * 0.32); c.restore();
}
