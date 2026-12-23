// Münze nachwerfen: Das Spiel lief im Automaten. Der Schütze ist draußen, der Gegner steckt noch im Bildschirm und zeigt auf den Münzschlitz.
import * as K from "../kit.js";
const { COL, G, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rohr, schatten, shape, smooth, star, strich } = K;
const L = 5, VIO = "#8a3dff", VIOL = "#c08aff", VIOD = "#5a1fc0", NACHT = "#1d1145", GRUEN = "#7dff5a", PINK = "#ff4fc3", CHROM = "#dfe6f2";
const VIER = [[11, 38, 24], [28, 98, 44], [92, 190, 62], [206, 255, 138]], F4 = [...VIER.map(v => `rgb(${v})`), "#4ff3ea", "#ffd23f", "#d98a14", "#fff6c8"]; // vier Grün, dazu Türkis (Stirnband) und Gold (Münze)
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x - dir * r * 0.18, y - r * 0.16, r * 0.4, dir, col, rot, 0);
const hand = (c, x, y, r = 14) => shape(c, ell(x, y, r, r * 0.92), "#fff", INK, 4);

// ---------- Klötzchen: kleine Bilder in vier Grüntönen ----------
const leinwand = (w, h) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d", { willReadFrequently: true }); return { cv, c, w, h }; };
const viergruen = (l, g = [70, 128, 190]) => { const d = l.c.getImageData(0, 0, l.w, l.h), p = d.data; for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 110) { p[i + 3] = 0; continue; } const h = p[i] * 0.35 + p[i + 1] * 0.5 + p[i + 2] * 0.15, v = VIER[h < g[0] ? 0 : h < g[1] ? 1 : h < g[2] ? 2 : 3]; p[i] = v[0]; p[i + 1] = v[1]; p[i + 2] = v[2]; p[i + 3] = 255; } l.c.putImageData(d, 0, 0); };
const NEUN = ["01110", "11011", "11011", "01111", "00011", "11011", "01110"], ACHT = ["01110", "11011", "11011", "01110", "11011", "11011", "01110"];
const SW = 60, SH = 42, Z = 4.5;                     // Bildschirm: Klötzchen quer und hoch, Größe eines Klötzchens
const KOPF = new Map();
function pixelkopf(ch, r) { // Kopf in r Klötzchen Radius, Gesicht von Hand gesetzt
  const key = ch + r; if (KOPF.has(key)) return KOPF.get(key);
  const n = Math.ceil(r * 3.2), gross = leinwand(n * 8, n * 8), l = leinwand(n, n); gross.c.lineJoin = gross.c.lineCap = "round";
  drawHead(gross.c, ch, n * 4, n * 4.4, r * 8, { dir: 1, mood: "sad", look: Math.PI / 2, t: 0 });
  l.c.imageSmoothingQuality = "high"; l.c.drawImage(gross.cv, 0, 0, n, n); viergruen(l); KOPF.set(key, l); return l;
}
const BILD = {};
const buchst = { T: ["11111", "11111", "01110", "01110", "01110", "01110", "01110"], O: ["01110", "11111", "11011", "11011", "11011", "11111", "01110"], R: ["11110", "11111", "11011", "11110", "11110", "11011", "11011"], "!": ["11", "11", "11", "11", "00", "11", "11"] };
const setz = (f, m, x, y, g, i) => m.forEach((q, b) => [...q].forEach((v, a) => v === "1" && f(x + a * g, y + b * g, g, g, i)));
const flaeche = c => (x, y, w, h, i) => { c.fillStyle = F4[i]; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const scheibe = (f, cx, cy, rx, ry, i) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2)); f(cx - w, cy + y, 2 * w + 1, 1, i); } };
const minikopf = (f, x, y, knoten) => { // kleiner Pixelkopf: Haarknoten oder Zacken, Stirnband, zwei Augen, Schuh
  if (knoten) for (const u of [-4, 4]) scheibe(f, x + u, y - 5, 2, 2, 0); else for (const u of [-4, -1, 2]) f(x + u, y - 7, 2, 3, 0);
  scheibe(f, x, y, 5, 5, 0); f(x - 4, y - 2, 9, 1, 3); f(x - 4, y - 1, 9, 4, knoten ? 2 : 3); f(x - 2, y, 1, 2, 0); f(x + 2, y, 1, 2, 0); f(x - 2, y + 5, 6, 2, 3);
};
/** Das Stadion als gewollt grobes Pixelbild: nur Tribünenband, Schriftzug und Ball, unten der Rasen mit den Köpfen */
const PW = 80, PH = 45;
function spielbild(s) {
  const l = leinwand(PW, PH), f = flaeche(l.c), D = s.dir; f(0, 0, PW, PH, 0);
  // Tribünenband: zwei Reihen Zuschauer
  f(0, 20, PW, 8, 1); for (let i = 0; i < 14; i++) { f(i * 6 + 1, 19, 4, 4, 2); f(i * 6 - 2, 23, 4, 5, 2); f(i * 6 + 2, 20, 2, 1, 3); }
  f(0, 28, PW, 2, 3); f(0, 30, PW, 15, 2); for (let i = 0; i < PW; i += 20) f(i, 30, 10, 15, 1);
  // Schriftzug
  for (const [dx, i] of [[1, 1], [0, 3]]) { let x = 17; for (const b of "TOR!") { setz(f, buchst[b], x + dx, 4 + dx, 2, i); x += buchst[b][0].length * 2 + 2; } }
  // Tor, Köpfe und Ball mit Schweif
  const tx = D > 0 ? 0 : PW - 8; f(tx, 30, 8, 1, 3); f(D > 0 ? 7 : PW - 8, 30, 1, 11, 3); for (let y = 32; y < 41; y += 2) for (let x = 1; x < 7; x += 2) f(tx + x, y, 1, 1, 3);
  const q = v => D > 0 ? v : PW - v; minikopf(f, q(29), 36, false); minikopf(f, q(46), 36, true);
  const bx = q(9), by = 12; for (let i = 1; i < 4; i++) f(bx + D * (2 + i * 3) - 1, by + i * 2, 4 - i, 4 - i, 3 - (i > 1)); scheibe(f, bx, by, 5, 5, 3); f(bx - 1, by - 1, 3, 3, 0); for (const [u, v] of [[-4, -2], [3, -2], [-3, 3], [2, 3]]) f(bx + u, by + v, 2, 1, 0);
  return l;
}
function gegnerbild(f, c, s, kx, ky, blick, t) { // Gegner groß an der Scheibe; blick -1..1 folgt der Münze
  // Haare aus dem Kopfbild, bei Nala die beiden Knoten satt gefüllt
  if (s.gegner === "nala") { // zwei runde Haarknoten, durch Haargummis klar vom Kopf getrennt
    scheibe(f, kx, ky, 14, 13, 3);
    const knoten = (u, d, i) => { const x = kx + u, y = ky - 13; f(x - 3 - d, y - 5 - d, 7 + 2 * d, 11 + 2 * d, i); f(x - 5 - d, y - 3 - d, 11 + 2 * d, 7 + 2 * d, i); f(x - 4 - d, y - 4 - d, 9 + 2 * d, 9 + 2 * d, i); };
    for (const u of [-12, 12]) knoten(u, 1, 3); scheibe(f, kx, ky, 13, 12, 0);
    for (const u of [-12, 12]) { const v = u > 0 ? 1 : -1, x = kx + u, y = ky - 13; knoten(u, 0, 0); // gewickelte Strähnen, oben glänzend, unten ein breites Haargummi
      f(x - 2, y - 4, 4, 1, 2); f(x - 4, y - 2, 2, 1, 2); f(x - 2, y - 1, 5, 1, 1); f(x + 3, y, 1, 2, 1); f(x - 3, y + 1, 1, 2, 1); f(x - 2, y + 3, 4, 1, 1);
      for (let i = 0; i < 5; i++) f(x - v * (6 - i) - (v < 0 ? 1 : 0), y + 2 + i, 2, 2, 4); }
    scheibe(f, kx, ky + 1, 11, 10, 2);
    // Haaransatz: Scheitel in der Mitte, Strähnen, darunter Stirn und Stirnband
    f(kx - 9, ky - 10, 19, 3, 0); f(kx - 11, ky - 7, 6, 1, 0); f(kx + 6, ky - 7, 6, 1, 0); f(kx, ky - 12, 1, 4, 2); f(kx - 5, ky - 11, 1, 3, 1); f(kx + 5, ky - 11, 1, 3, 1);
  }
  else { const k = pixelkopf(s.gegner, 13); c.drawImage(k.cv, Math.round(kx - k.w / 2), Math.round(ky - k.h * 0.55)); scheibe(f, kx, ky, 13, 12, 0); scheibe(f, kx, ky + 1, 11, 10, 2); }
  f(kx - 13, ky - 6, 27, 3, 4); f(kx - 12, ky - 3, 25, 1, 0);
  // Augen folgen der Münze, Brauen bittend hoch
  const u = blick > 0 ? 2 : blick < 0 ? 0 : 1; for (const e of [-8, 2]) { f(kx + e, ky - 2, 7, 7, 0); f(kx + e + 1, ky - 1, 5, 5, 3); f(kx + e + 1 + u, ky, 3, 3, 0); f(kx + e + 1 + u, ky, 1, 1, 3); }
  f(kx - 10, ky + 5, 3, 2, 3); f(kx + 8, ky + 5, 3, 2, 3);
  // trauriger Mund
  f(kx - 2, ky + 6, 5, 1, 0); f(kx - 3, ky + 7, 7, 1, 0); f(kx - 4, ky + 8, 2, 2, 0); f(kx + 3, ky + 8, 2, 2, 0);
}
function handflaeche(f, x, y, sp) { // offene Hand an der Scheibe: vier Finger, Ballen, Daumen nach innen (sp 1 rechts, -1 links)
  const F = [0, 3, 6]; for (const u of F) f(x + u - 1, y - 1 - (u === 3), 4, 8, 0); f(x - 1, y + 5, 10, 7, 0); f(sp > 0 ? x + 7 : x - 3, y + 6, 4, 4, 0);
  for (const u of F) f(x + u, y - (u === 3), 2, 7, 3); f(x, y + 6, 8, 5, 3); f(sp > 0 ? x + 8 : x - 2, y + 7, 2, 2, 3); f(x + 2, y + 7, 4, 2, 2);
}
function schirmbild(s, t, nah, blick) { // zeichnet den Bildschirm; nah 0..1: der Gegner kommt an die Scheibe
  const l = (BILD.l ||= leinwand(SW, SH)), c = l.c, f = flaeche(c);
  f(0, 0, SW, SH, 1);
  if (nah < 0.35) { f(0, 28, SW, 14, 2); f(0, 27, SW, 1, 3); minikopf(f, 32, 24, s.gegner === "nala"); return l; }
  const kl = t > 1.2 ? Math.floor(t * 14) % 2 : 0; gegnerbild(f, c, s, 20, 26, blick, t); handflaeche(f, 1, 30 - kl, 1); handflaeche(f, 31, 29 + kl, -1); // klopft an die Scheibe
  // rechts nur die große Zahl, darunter blinkt eine goldene Münze mit Pfeil nach unten zum Schlitz
  f(42, 0, 18, SH, 0); f(42, 0, 1, SH, 3); setz(f, t > 1.42 ? ACHT : NEUN, 44, 2, 3, 3);
  const hell = Math.sin(t * 12) > -0.3; scheibe(f, 47, 33, 4, 5, hell ? 5 : 6); f(46, 30, 2, 7, hell ? 7 : 5); f(48, 30, 1, 7, 6);
  const p = Math.sin(t * 12) > 0 ? 1 : 0; f(54, 27 + p, 3, 6, 5); for (let i = 0; i < 4; i++) f(52 + i, 33 + p + i, 7 - 2 * i, 1, 5);
  return l;
}

// ---------- Automat: 0,0 = Mitte unten; Bildschirm SW*Z breit, SH*Z hoch, Mitte bei SY ----------
const KLX = -84, SY = -226, BW = SW * Z / 2, BH = SH * Z / 2;
function automat(c, s, t, bild, a) {
  // Seitenwand in der Tiefe
  form(c, poly([[158, -366], [196, -350], [196, -160], [186, -130], [196, -112], [196, -14], [158, 0]]), VIOD, () => { c.fillStyle = "rgba(10,0,50,.35)"; c.fillRect(150, -80, 60, 90); for (const [y, f] of [[-300, PINK], [-276, GRUEN], [-252, "#36d6ff"]]) { c.beginPath(); c.moveTo(150, y); c.lineTo(200, y + 46); strich(c, 9, f); } }, L + 1);
  // Korpus
  form(c, box(-166, -372, 332, 372, 14), VIO, () => { c.fillStyle = linX(c, -166, 166, [[0, VIOL], [0.12, VIO], [0.85, VIO], [1, VIOD]]); c.fillRect(-170, -380, 340, 390); c.fillStyle = "rgba(30,0,90,.3)"; c.fillRect(-170, -22, 340, 30); }, L + 2);
  for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 156, -320); c.lineTo(f * 156, -12); strich(c, 5, GRUEN); }
  // Bildschirmrahmen
  form(c, box(-BW - 13, SY - BH - 11, 2 * BW + 26, 2 * BH + 22, 14), NACHT, () => { c.fillStyle = "#3b2a7c"; c.fillRect(-200, SY - BH - 12, 400, 7); }, L);
  const S = box(-BW, SY - BH, 2 * BW, 2 * BH, 7);
  inside(c, S, () => {
    c.save(); c.translate(0, SY); c.scale(s.dir, 1); c.imageSmoothingEnabled = false; c.drawImage(bild.cv, -BW, -BH, 2 * BW, 2 * BH); c.restore();
    c.fillStyle = "rgba(0,20,10,.2)"; for (let y = 0; y < SH; y++) c.fillRect(-BW, SY - BH + y * Z + 3.4, 2 * BW, 1.6);
    c.fillStyle = "rgba(235,255,220,.13)"; for (const [x, b] of [[60, 46], [-6, 16]]) { c.beginPath(); c.moveTo(x, SY - BH); c.lineTo(x + b, SY - BH); c.lineTo(x + b - 110, SY + BH); c.lineTo(x - 110, SY + BH); c.fill(); }
  }); shape(c, S, null, INK, L);
}
function vorbau(c, s, t, a) { // Dach, Pult, Münzklappe: liegt vor dem Schirm
  const an = a.calm ? 1 : 0.8 + 0.2 * Math.sin(t * 9);
  // Leuchtdach
  glow(c, 0, -384, 230, "255,110,220", 0.4 * an, 0.4);
  form(c, q => { q.moveTo(-182, -330); q.lineTo(-182, -398); q.quadraticCurveTo(0, -434, 182, -398); q.lineTo(182, -330); q.closePath(); }, PINK, () => {
    c.fillStyle = lin(c, -420, -326, [[0, "#ffb3ea"], [0.45, PINK], [1, "#c81f93"]]); c.fillRect(-190, -440, 380, 120); c.save(); c.globalAlpha *= 0.25; c.fillStyle = "#fff"; for (let i = 0; i < 14; i += 2) { const w = Math.PI + i / 14 * Math.PI; c.beginPath(); c.moveTo(0, -330); c.lineTo(Math.cos(w) * 300, -330 + Math.sin(w) * 300); c.lineTo(Math.cos(w + 0.22) * 300, -330 + Math.sin(w + 0.22) * 300); c.fill(); } c.restore();
  }, L + 2);
  for (const f of [-1, 1]) { shape(c, star(f * 66, -368, 9, 21), "#ffe14d", INK, 4); shape(c, star(f * 120, -364, 6, 14), GRUEN, INK, 4); }
  shape(c, ell(0, -372, 35), INK, null); drawBall(c, s.skin, 0, -372, 29, 0.2);
  // Pult mit rotem Kugelhebel und Knöpfen
  form(c, poly([[-168, -122], [168, -122], [186, -88], [-186, -88]]), "#36246f", () => { c.fillStyle = "#6a4fc4"; c.fillRect(-190, -122, 380, 8); }, L); form(c, box(-186, -90, 372, 17, 5), VIOL, () => { c.fillStyle = VIO; c.fillRect(-186, -80, 372, 10); }, L);
  for (const [x, f] of [[-22, "#ffe14d"], [16, GRUEN], [54, "#36d6ff"]]) { shape(c, ell(x, -100, 15, 9), INK, null); form(c, ell(x, -106, 13, 8), f, () => fleck(c, x - 3, -109, 6, 2.5, "#fff"), 4); }
  fleck(c, 136, -101, 21, 8, INK); at(c, 136, -102, 0.16, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -34); }, 8, CHROM); form(c, ell(0, -48, 19), "#ff3148", () => { fleck(c, 6, -38, 18, 11, "#b3122f"); fleck(c, -6, -55, 6, 4, "#fff"); }, L); });
  // Münzklappe mit leuchtendem Schlitz
  const pu = a.calm ? 1 : 0.55 + 0.45 * Math.sin(t * 12);
  at(c, KLX, -37, 0, 1, () => {
    glow(c, 0, 0, 130, "255,214,70", 0.95 * pu, 0.75);
    form(c, box(-62, -36, 124, 68, 11), "#ffd23f", () => { c.fillStyle = "#fff0a0"; c.fillRect(-62, -36, 124, 9); c.fillStyle = "#d99a16"; c.fillRect(-62, 21, 124, 12); }, L + 1);
    glow(c, -32, -3, 60, "255,250,190", 0.5 + 0.5 * pu); shape(c, box(-50, -29, 36, 54, 10), "#4a3a86", INK, L); shape(c, box(-39, -21, 14, 38, 5), INK, null); glow(c, -32, -2, 26, "255,215,70", 0.9, 1.5); c.save(); c.globalAlpha *= 0.8 + 0.2 * pu; shape(c, box(-35.5, -17, 7, 30, 3), "#ffd01f", null); c.restore();
    shape(c, poly([[42, -19], [6, -19], [6, -30], [-9, -3], [6, 24], [6, 13], [42, 13]]), "#ff3148", INK, L);
  });
}
function muenze(c, x, y, r, k) { at(c, x, y, 0.12, 1, () => { glow(c, 0, 0, r * 2.6, "255,225,110", 0.8); c.save(); c.scale(k, 1); shape(c, ell(5, 3, r), "#c47d0c", INK, L); form(c, ell(0, 0, r), "#ffcf33", () => { fleck(c, 0, 0, r * 0.76, r * 0.76, "#f0a91c"); fleck(c, -1, -2, r * 0.7, r * 0.7, "#ffdf66"); }, L); shape(c, star(0, 0, r * 0.22, r * 0.52), "#fff6c8", "#b8730a", 3.5); c.restore(); }); }

export default {
  name: "Münze nachwerfen", satz: "Das Spiel lief im Automaten. Der Gegner steckt noch drin und braucht eine Münze.",
  momente: [0.17, 0.64, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 520, ball: true, react: { opp: "gaWeg", me: "gaWeg" }, reaktionen: { gaWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(6); },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), X = ort(s, 1 - s.i), AX = 640, weg = 1, T0 = 0.3, col2 = [COL.p1, COL.p2][1 - s.i];
      K.einmal(s, "steht", 0.57, () => { a.shake(12); K.staub(s, a, AX, 210, 14, "rgba(215,180,255,.7)"); });
      if (t < T0 || !s.schnapp) {
        feld(c, s, () => { schatten(c, S, 46, 0.3, 3); schatten(c, X, 46, 0.3, 3); drawHead(c, s.gegner, X, -54, 54, { dir: -1, mood: "sad", t }); schuh(c, X, 0, 54, col2, -1); const h = -Math.abs(Math.sin(t * 11)) * 44; drawHead(c, s.ch, S, -54 + h, 54, { dir: 1, mood: "happy", t }); schuh(c, S, h, 54, s.col); drawBall(c, s.skin, mix(-50, 120, eo(t / 0.3)), -24 - Math.abs(Math.cos(t * 12)) * 70 * (1 - t), 25, t * 8); });
        // Eine helle Bildzeile läuft herunter, darüber ist schon alles grobes Pixelbild
        const l = (s.pix ||= spielbild(s)), z = clamp((t - 0.02) / 0.24, 0, 1), w = c.canvas.width, h = c.canvas.height; if (t >= T0 - 0.03) s.schnapp = l;
        // Kante in Stufen: oben schon Pixelbild, darunter lösen sich Rasen und Köpfe Klötzchen für Klötzchen auf
        const v = (s.grob ||= leinwand(PW, PH)), bw = w / PW, bh = h / PH, los = z * (PH + 14) - 7; v.c.setTransform(1, 0, 0, 1, 0, 0); v.c.imageSmoothingQuality = "high"; v.c.drawImage(c.canvas, 0, 0, w, h, 0, 0, PW, PH);
        const kl = (i, j) => { const q = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return q - Math.floor(q); };
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = false;
        for (let i = 0; i < PW; i++) { const stufe = Math.round(los + 3.2 * (kl(i >> 1, 3) - 0.5) * 2 + 1.5 * Math.sin(i * 0.35)); // Spalten rutschen verschieden weit
          for (let j = 0; j < PH; j++) { const d = j - stufe, x = Math.floor(i * bw), y = Math.floor(j * bh), b = Math.ceil(bw), e = Math.ceil(bh);
            if (d < 0) c.drawImage(l.cv, i, j, 1, 1, x, y, b, e); else if (d === 0 && z < 1) { c.fillStyle = F4[3]; c.fillRect(x, y, b, e); }
            else if (d < 7 || kl(i, j) > (d - 7) / 9) { c.drawImage(v.cv, i, j, 1, 1, x, y, b, e); if (kl(j, i) > 0.4 + d * 0.06) { c.fillStyle = kl(i + 5, j) > 0.5 ? "rgba(92,190,62,.45)" : "rgba(11,38,24,.4)"; c.fillRect(x, y, b, e); } }
          } }
        c.fillStyle = "rgba(0,20,10,.22)"; for (let j = 0; j < Math.min(PH, los - 3); j++) c.fillRect(0, (j + 0.68) * bh, w, bh * 0.32); c.restore();
        if (t < T0) return;
      }
      feld(c, s, () => {
        const gr = (1 + 0.5 * back((t - 0.94) / 0.2)) * Math.max(0.001, aus(s, 0.18)); c.translate((AX - 90) * (1 - gr), 0); c.scale(gr, gr);
        // Das Klötzchenbild schrumpft und wird zum Schirm des Automaten
        const k = smooth((t - T0) / 0.27), m = c.getTransform(), inv = m.inverse(), p = inv.transformPoint({ x: 0, y: 0 }), q = inv.transformPoint({ x: c.canvas.width, y: c.canvas.height }), vw = Math.abs(q.x - p.x), vh = Math.abs(q.y - p.y), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        const sx = Math.exp(mix(Math.log(vw / (2 * BW)), 0, k)), sy = Math.exp(mix(Math.log(vh / (2 * BH)), 0, k)), e = 1 - k, u = (sx - 1) / (vw / (2 * BW) - 1 || 1), px = mix(AX, mx, u), py = mix(SY, my, (sy - 1) / (vh / (2 * BH) - 1 || 1));
        const land = t > 0.57 ? 1 - 0.06 * Math.sin(clamp((t - 0.57) / 0.14, 0, 1) * Math.PI) : 1, nah = smooth((t - 0.8) / 0.18);
        if (k > 0.6) { fleck(c, AX + 18, 3, 215, 22, `rgba(0,0,20,${0.4 * weg})`); glow(c, AX, -10, 330, "150,80,255", 0.35 * smooth((k - 0.6) / 0.4) * weg, 0.22); }
        c.save(); c.translate(px, py); c.scale(sx * weg * (2 - land), sy * land * weg); c.translate(0, -SY);
        automat(c, s, t, t < 0.78 ? s.schnapp : schirmbild(s, t, nah, t < 0.92 ? 0 : -s.dir), a); vorbau(c, s, t, a); c.restore();
        // Lichtschein des Schirms
        if (nah > 0) glow(c, AX - 190, -190, 170, "140,255,110", 0.22 * nah * weg);
        // Schütze springt rund und bunt durch die Scheibe: Glassternchen am Loch, Schwunglinie hinterher
        const j = clamp((t - 0.5) / 0.3, 0, 1), zx = AX - 322; if (j <= 0) return;
        const bahn = v => [mix(AX - 20, zx, v), mix(-190, -46, v * v) - Math.sin(v * Math.PI) * 96], [x, y] = bahn(j), g = mix(0.45, 1.12, smooth(j * 1.4)) * weg, steht = j >= 1, wi = steht ? Math.sin(t * 7) * 0.03 - 0.04 : -(1 - j) * 1.2;
        if (j < 1) {
          const v0 = Math.max(0, j - 0.62), n = 16, o = [], u = []; for (let i = 0; i <= n; i++) { const k0 = i / n, [a1, b1] = bahn(mix(v0, j, k0)); o.push([a1, b1 - 54 - 34 * k0]); u.unshift([a1, b1 - 54 + 34 * k0]); }
          c.save(); c.globalAlpha *= smooth((1 - j) / 0.25); shape(c, poly([...o, ...u]), GRUEN, INK, 5); inside(c, poly([...o, ...u]), () => { c.fillStyle = "rgba(255,255,255,.65)"; for (let i = 0; i < n; i++) c.fillRect(o[i][0] - 8, o[i][1] + 14, 18, 9); }); c.restore();
          const p0 = smooth(j / 0.25), weit = eo(j * 1.3); c.save(); c.globalAlpha *= smooth((1 - j) / 0.3); shape(c, star(AX - 58, -236, 26 * p0, 62 * p0, 9, 0.2), "#fff", INK, 5); shape(c, star(AX - 58, -236, 15 * p0, 36 * p0, 9, 0.2), "#b8f6ff", null);
          for (const [w, d, q] of [[-2.7, 150, 17], [-2.1, 130, 13], [-1.4, 105, 16], [2.7, 120, 13], [2.2, 100, 15], [1.2, 85, 12]]) at(c, AX - 58 + Math.cos(w) * d * weit, -236 + Math.sin(w) * d * weit, w + t * 6, 1, () => shape(c, poly([[-q, q * 0.6], [0, -q], [q, q * 0.5]]), "#d9fbff", INK, 4)); c.restore();
        }
        if (steht) { schatten(c, zx, 58, 0.35 * weg, 3); at(c, zx + 4, 0, 0, weg, () => drawBall(c, s.skin, 0, -25, 27, 0.5 + Math.sin(t * 7) * 0.1)); } else { const b = mix(-60, -25, j); drawBall(c, s.skin, mix(AX - 80, zx + 4, j), b - Math.sin(j * Math.PI) * 30, 27 * mix(0.4, 1, j), t * 9); }
        const hat = back((t - 0.9) / 0.14), neck = Math.sin(clamp((t - 1.26) / 0.26, 0, 1) * Math.PI); // neckt: hält die Münze kurz fast an den Schlitz
        at(c, x, y, wi, g, () => {
          drawHead(c, s.ch, 0, -64, 54, { dir: 1, mood: steht ? "" : "happy", look: steht ? mix(-0.8, 0.3, neck) : undefined, t });
          // warmes Goldlicht der Münze von oben, vom Schirm nur eine schmale grüne Kante
          if (nah > 0) { inside(c, ell(0, -64, 50), () => { glow(c, 40, -118, 105, "255,205,70", 0.6 * nah); c.beginPath(); c.arc(-7, -64, 56, -0.35, 0.95); strich(c, 8, `rgba(150,255,100,${0.85 * nah})`); }); }
          schuh(c, 0, 0, 50, s.col, 1);
          if (steht && nah > 0.5) { rohr(c, z => { z.moveTo(-50, -56); z.quadraticCurveTo(-88, -40, -52, -18); }, 9, s.col); hand(c, -47, -19, 12); } // Hand in der Seite
        });
        if (hat > 0) {
          const mx = mix(zx + 50, zx + 84, hat) + 26 * neck, my = mix(-100, -238, hat) + 96 * neck, r = 46 * Math.max(0.1, hat);
          // Bogen aus kleiner werdenden Münzen, endet vor dem freien Schlitz
          const pk = smooth((t - 1.0) / 0.14) * (1 - neck);
          if (pk > 0) [[438, -158, 18], [430, -110, 15.5], [442, -69, 13], [470, -44, 11]].forEach(([x1, y1, r0], i) => { const g0 = r0 * pk * (Math.floor(t * 9) % 4 === i ? 1.15 : 1); at(c, x1, y1, -i * 0.35, 1, () => { form(c, ell(0, 0, g0 * 0.86, g0), "#ffcf33", () => fleck(c, -g0 * 0.2, -g0 * 0.2, g0 * 0.4, g0 * 0.55, "#fff0a0"), 4.5); }); });
          const st = Math.PI / 6; at(c, mx, my, t * 0.8, hat, () => { c.fillStyle = "rgba(255,226,110,.5)"; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * st) * 88, Math.sin(i * st) * 88); c.lineTo(Math.cos(i * st + 0.24) * 88, Math.sin(i * st + 0.24) * 88); c.fill(); } });
          rohr(c, z => { z.moveTo(zx + 44, -92); z.quadraticCurveTo(zx + 92, -110, mx, my + 44); }, 13, s.col);
          muenze(c, mx, my, r, Math.max(0.25, Math.abs(Math.cos(clamp((t - 0.9) / 0.22, 0, 1) * Math.PI)))); hand(c, mx - 2, my + 47 * hat, 16);
          const f = clamp((t - 1.08) / 0.16, 0, 1); if (f > 0) at(c, mx + 32, my - 34, f, smooth(f * 3), () => shape(c, star(0, 0, 5, 24, 4), "#fff", INK, 3.5)); }
      });
    },
  },
};
