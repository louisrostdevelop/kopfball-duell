// Backrooms „Stuhlherde“: endlose gelbe Bürohalle. Eine Herde Drehstühle mit Augen (links orange, rechts türkis) und ein
// mürrischer Kopierer sehen dem Ball zu; beim Tor kreiselt die Herde des Torschützen, der Kopierer spuckt Smiley-Zettel.
//   bg         alles Unbewegte (Halle, Pfeiler, Türen, Teppich) in einem Bild
//   mid, lite  Bewohner davor. Bei Grafik „Schnell“ steht die hintere Reihe still im Hintergrund (mid ohne Spielstand),
//              Kopierer und vordere Reihe sind je Haltung ein fertiges Bild, auf dem sich nur die Pupillen bewegen
//   obs        Noclip-Türen und Leuchtstoffröhren, Maße wie in der Physik
//   air        Staub im Lampenlicht, nur bei hoher Grafikstufe
// Orte u sind Abstände zur Feldmitte bei normaler Feldbreite; Tiefe k: 1 = Feldkante, 0 = Fluchtpunkt.
import { FT, G, INK, JUBEL, TAU, W, W0, back, blit, bodenX, box, clamp, ell, feldX, glow, inside, layer, lin, linX, mischeRgb, poly, rng, shade, shape, smooth, streu } from "../../zeichnen.js";

const FY = 92, DECKE = -450;   // Fluchtpunkt der Halle und Deckenhöhe an der Feldkante
const LINIE = "#4a3414", MINZE = "#eaf3cf";
const FARBE = [["#f07a35", "#bd4f1e"], ["#35d6de", "#1590a3"], ["#b58ae6", "#7d55b8"]];   // Team links, Team rechts, Ausreißer
const boden = k => FY + (FT - FY) * k, decke = k => FY + (DECKE - FY) * k;
const X = u => W / 2 + feldX(u);
const kanaele = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), misch = (a, b, u) => mischeRgb(kanaele(a), kanaele(b), u);
/** Farbe in Tiefe k: hinten läuft alles ins kühle Mintgelb */
const fern = (hex, k) => misch(hex, MINZE, clamp((0.72 - k) * 1.25, 0, 0.75));
const kurve = (c, col, lw, path) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); path(c); c.stroke(); };
/** Ebene genau auf ganze Bildpunkte kopiert: etwa 30-mal so schnell wie dazwischen, denn dann muss nichts umgerechnet werden */
function blitGenau(c, l, x = 0, y = 0) {
  const m = c.getTransform(), auf = (v, start) => (Math.round(v * m.a + start) - start) / m.a;
  blit(c, l, auf(l.x0 + x, m.e) - l.x0, auf(l.y0 + y, m.f) - l.y0);
}

// ---------- Halle (unbewegt) ----------
/** Wandstück von u0 bis u1 in Tiefe k: Tapete, Deckenleiste, Fußleiste; Kontur nur vorn dunkel. oben: Oberkante, wenn das Stück aus dem Bild ragt */
function wand(b, u0, u1, k, oben = decke(k)) {
  const x0 = X(u0), x1 = X(u1), w = x1 - x0, y0 = oben, y1 = boden(k), h = y1 - y0;
  b.fillStyle = lin(b, y0, y1, [[0, fern("#b9801a", k)], [0.45, fern("#e2ab2c", k)], [0.8, fern("#eebb3c", k)], [1, fern("#c99326", k)]]); b.fillRect(x0, y0, w, h);
  inside(b, z => z.rect(x0, y0, w, h), () => {
    const d = 46 * k, m = Math.floor(x0 / d) * d;
    b.fillStyle = `rgba(120,76,10,${0.16 * k})`; for (let x = m; x < x1; x += d) b.fillRect(x, y0, d * 0.42, h);
    b.strokeStyle = `rgba(255,240,170,${0.55 * k})`; b.lineWidth = 3.4 * k;
    for (let y = y0 + 60 * k; y < y1 - 40 * k; y += 62 * k) { b.beginPath(); for (let x = m - d, i = 0; x < x1 + d; x += d / 2, i++) b.lineTo(x, y + (i % 2) * 15 * k); b.stroke(); }
  });
  b.fillStyle = fern("#8a5d1b", k); b.fillRect(x0, y1 - 26 * k, w, 26 * k); b.fillStyle = `rgba(255,238,170,${0.5 * k})`; b.fillRect(x0, y1 - 26 * k, w, 3 * k);
  b.fillStyle = fern("#f7dc86", k); b.fillRect(x0, y0, w, 30 * k); b.fillStyle = `rgba(110,70,14,${0.5 * k})`; b.fillRect(x0, y0 + 30 * k, w, 5 * k);
  b.strokeStyle = fern(LINIE, k); b.lineWidth = 1 + 4 * k * k; b.strokeRect(x0, y0, w, h);
}
/** Seite eines Wandstücks, die nach hinten läuft */
function flanke(b, u, k, q = 0.93, oben = decke(k)) {
  const x = X(u), xh = X(u * q);
  shape(b, poly([[x, boden(k)], [x, oben], [xh, Math.min(oben, decke(k * q))], [xh, boden(k * q)]]), lin(b, decke(k), boden(k), [[0, fern("#8f5f14", k)], [1, fern("#b98622", k)]]), fern(LINIE, k), 1 + 4 * k * k);
}
/** Durchgang in der Wand, dahinter der nächste und wieder der nächste */
function durchgang(b, u, k) {
  const w = 200 * k, h = 380 * k, x = X(u), y = boden(k);
  inside(b, box(x - w / 2, y - h, w, h, 2), () => {
    b.fillStyle = "#8d6a22"; b.fillRect(x - w, y - h, w * 2, h);
    for (let i = 1; i < 5; i++) {
      const q = 0.8 ** i, xi = x - (x - W / 2) * (1 - q) * 0.3, yi = FY + (y - FY) * q, wi = w * q * 0.86, hi = h * q * 0.96, f = misch("#8d6a22", "#fff3bd", i / 4);
      b.fillStyle = misch("#4d8184", "#e2efca", i / 4); b.beginPath(); poly([[xi - wi, yi], [xi + wi, yi], [xi + w, yi + 22], [xi - w, yi + 22]])(b); b.fill();
      b.fillStyle = f; b.fillRect(xi - wi / 2, yi - hi, wi, hi); b.strokeStyle = `rgba(74,52,20,${0.5 / i})`; b.lineWidth = 2; b.strokeRect(xi - wi / 2, yi - hi, wi, hi);
    }
    b.fillStyle = lin(b, y - h, y - h + 46, [[0, "rgba(52,32,6,.6)"], [1, "rgba(52,32,6,0)"]]); b.fillRect(x - w / 2, y - h, w, 46);
  });
  for (const [f, l] of [[LINIE, 9], ["#f6d984", 5]]) kurve(b, f, l, z => { z.moveTo(x - w / 2, y); z.lineTo(x - w / 2, y - h); z.lineTo(x + w / 2, y - h); z.lineTo(x + w / 2, y); });
}
/** Offene Tür mit blassem Licht (leuchtend sind nur die Spieltüren); auf: -1 = kopfüber */
function lichttuer(b, u, y, w, h, [rgb, hell, voll, blatt], auf = 1) {
  b.save(); b.translate(X(u), y); b.scale(1, auf);
  glow(b, 0, -h * 0.5, h * 0.9, rgb, 0.22);
  b.fillStyle = lin(b, 0, 34, [[0, `rgba(${rgb},.4)`], [1, `rgba(${rgb},0)`]]); b.beginPath(); poly([[-w / 2, 0], [w / 2, 0], [w * 0.95, 34], [-w * 0.95, 34]])(b); b.fill();
  shape(b, box(-w / 2, -h, w, h, 2), lin(b, -h, 0, [[0, voll], [1, hell]]), LINIE, 9); shape(b, box(-w / 2, -h, w, h, 2), null, "#f9dd86", 5);
  // Blatt, nach vorn aufgeschlagen
  shape(b, poly([[w / 2 + 2, -h], [w / 2 + 25, -h - 7], [w / 2 + 25, 8], [w / 2 + 2, 0]]), blatt, LINIE, 4);
  shape(b, poly([[w / 2 + 8, -h * 0.88], [w / 2 + 19, -h * 0.9], [w / 2 + 19, -h * 0.55], [w / 2 + 8, -h * 0.55]]), shade(blatt, -0.18), null);
  shape(b, ell(w / 2 + 19, -h * 0.42, 3.6), "#ffe07a", LINIE, 2);
  b.restore();
}
const MINT = ["150,226,196", "#dcebcb", "#93cdb0", "#5b9a8c"], ROSA = ["240,170,180", "#f3dfcf", "#dfa3a6", "#b0727c"];
const KOPFUEBER = -58;   // Höhe des Bodens, der verkehrt herum in der Wand hängt
// Türen, durch die der Ausreißer rollt (Ort, Tiefe bzw. Höhe, Maße), und Plätze, an denen sich später etwas bewegt
const TUER = { rosa: [-246, 0.68, 58, 122], minz: [250, 0.68, 58, 122], oben: [428, KOPFUEBER, 46, 80] }, UHR = [-246, 62], SPENDER = [-816, 268];

function haengelampe(b, u, y, w) {
  const x = X(u);
  kurve(b, "rgba(96,66,20,.6)", 2, z => { for (const d of [-0.36, 0.36]) { z.moveTo(x + w * d, y); z.lineTo(x + w * d, decke(0.55)); } });
  b.fillStyle = lin(b, y, y + 150, [[0, "rgba(255,252,214,.5)"], [1, "rgba(255,252,214,0)"]]); b.beginPath(); poly([[x - w / 2, y], [x + w / 2, y], [x + w * 0.85, y + 150], [x - w * 0.85, y + 150]])(b); b.fill();
  shape(b, box(x - w / 2, y - 9, w, 10, 3), "#b58d3c", "#7d5a20", 2.5); shape(b, box(x - w * 0.45, y, w * 0.9, 7, 3), "#fffef0", "#b58d3c", 2);
}
function halle(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, R.y0, FY, [[0, "#c58f2a"], [0.55, "#ecca68"], [1, "#fbf6d0"]]); b.fillRect(R.x0, R.y0, w, FY - R.y0);
  b.fillStyle = lin(b, FY, FT, [[0, "#eef6d4"], [0.3, "#a9cdb8"], [1, "#47787c"]]); b.fillRect(R.x0, FY, w, FT - FY);
  // Deckenraster mit Leuchtfeldern, Teppichfliesen am Boden
  const tief = [0.1, 0.135, 0.18, 0.245, 0.33, 0.45, 0.61, 0.83, 1.12, 1.5, 2.1], S = feldX(210);
  for (let i = 0; i < tief.length - 1; i++) for (let j = -14; j < 14; j++) {
    const a = tief[i], e = tief[i + 1], q = y => poly([[W / 2 + j * S * a, y(a)], [W / 2 + (j + 1) * S * a, y(a)], [W / 2 + (j + 1) * S * e, y(e)], [W / 2 + j * S * e, y(e)]]);
    const an = i % 2 && j % 2; shape(b, q(decke), an ? "#fffdea" : null, `rgba(118,82,24,${an ? 0.6 : 0.45 * a})`, 0.8 + 2.4 * a);
    if (e < 1.2) shape(b, q(boden), (i + j) % 2 ? "rgba(255,255,230,.09)" : "rgba(10,60,70,.07)", null);
  }
  glow(b, W / 2, FY, 320, "246,250,214", 0.72, 0.62);
  for (const [k, stuecke] of [[0.13, [[-1200, -78], [70, 1200]]], [0.2, [[-1200, -186], [168, 1200]]], [0.3, [[-1200, -128], [140, 1200]]]]) {
    if (k === 0.13) { rahmen(b, 0.06, 30, 58); rahmen(b, 0.09, 46, 44); }
    if (k === 0.2) treppe(b);
    for (const [a, e] of stuecke) { flanke(b, a > 0 ? a : e, k, 0.86); wand(b, a, e, k); }
    if (k === 0.13) rahmen(b, k, 68, 24); else if (k === 0.3) rahmen(b, k, 122, -58);
    b.fillStyle = "rgba(255,253,216,.13)"; b.fillRect(R.x0, R.y0, w, FT - R.y0);
  }
  for (const d of [-1, 1]) {
    flanke(b, d * 150, 0.45, 0.88); wand(b, d > 0 ? 150 : -1300, d > 0 ? 1300 : -150, 0.45);
    for (const u of [500, 735]) durchgang(b, d * u, 0.45);
  }
  shape(b, box(X(388), KOPFUEBER - 13, X(562) - X(388), 14, 3), "#5f9a97", LINIE, 4); b.fillStyle = "#f6d984"; b.fillRect(X(388) + 3, KOPFUEBER - 5, X(562) - X(388) - 6, 4);
  lichttuer(b, TUER.oben[0], TUER.oben[1], TUER.oben[2], TUER.oben[3], MINT, -1);
  for (const [u, y, l] of [[-620, -28, 120], [620, -28, 120], [-880, -28, 120], [880, -28, 120], [-370, -8, 92]]) haengelampe(b, u, y, l);
  // Vordere Pfeiler: laufen immer oben aus dem Bild
  const hoch = Math.min(decke(0.68), R.y0 - 60);
  for (const [a, e] of [[-2400, -835], [-302, -190], [194, 306], [835, 2400]]) { flanke(b, a > 0 ? a : e, 0.68, 0.93, hoch); wand(b, a, e, 0.68, hoch); }
  lichtbahnen(b, R);
  lichttuer(b, TUER.rosa[0], boden(0.68), TUER.rosa[2], TUER.rosa[3], ROSA); lichttuer(b, TUER.minz[0], boden(0.68), TUER.minz[2], TUER.minz[3], MINT);
  uhr(b, X(UHR[0]), UHR[1]); ahnenbild(b, X(250), 58); fluchtschild(b, X(590), 62);
  spender(b, X(SPENDER[0]), SPENDER[1]); schrank(b, X(818), 270);
}
/** Türrahmen quer über den Gang: je Tiefe einer, halbe Breite u, Oberkante y */
function rahmen(b, k, u, y) {
  const l = 5 + 20 * k, bogen = z => { z.moveTo(X(-u), boden(k)); z.lineTo(X(-u), y); z.lineTo(X(u), y); z.lineTo(X(u), boden(k)); };
  kurve(b, "#80602a", l, bogen); kurve(b, "#f3da8e", l * 0.55, bogen);
}
/** Treppe ganz hinten: führt in die Decke und sonst nirgends hin */
function treppe(b) {
  const pts = [[150, 128]]; let u = 150, y = 128; for (let i = 0; i < 15; i++) { y -= 10; pts.push([u, y]); u -= 17; pts.push([u, y]); }
  pts.push([u, y + 24], [150, 152]);
  shape(b, poly(pts.map(([a, e]) => [X(a), e])), lin(b, -20, 150, [[0, "#e8cf86"], [1, "#cfa957"]]), "#7d5c25", 3);
  kurve(b, "#8f6c30", 3.2, z => { z.moveTo(X(140), 84); z.lineTo(X(-94), -54); for (let i = 0; i < 7; i++) { const a = 130 - i * 34; z.moveTo(X(a), 78 - i * 20); z.lineTo(X(a), 116 - i * 20); } });
}
function lichtbahnen(b, R) {
  b.save(); b.globalCompositeOperation = "lighter";
  for (const [u, br] of [[-980, 130], [-640, 90], [-300, 150], [130, 80], [480, 140], [860, 90]]) for (const d of [0, 10, 20, 30]) {
    b.fillStyle = lin(b, R.y0, 250, [[0, "rgba(255,226,140,.075)"], [0.6, "rgba(255,232,150,.045)"], [1, "rgba(255,232,150,0)"]]);
    b.beginPath(); poly([[X(u) + d, R.y0], [X(u + br) - d, R.y0], [X(u + br) - d - 190, 250], [X(u) + d - 190, 250]])(b); b.fill();
  }
  b.restore();
}
function uhr(b, x, y) {
  shape(b, ell(x + 3, y + 4, 30), "rgba(80,48,6,.3)", null); shape(b, ell(x, y, 30), "#3f8f92", LINIE, 4); shape(b, ell(x, y, 23), "#fffbe6", LINIE, 2.5);
  kurve(b, LINIE, 3, z => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; z.moveTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); z.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); } });
}
/** Schiefes Ahnenbild: Urgroßstuhl mit Schleife */
function ahnenbild(b, x, y) {
  b.save(); b.translate(x, y); b.rotate(0.11);
  shape(b, box(-32, -30, 66, 72, 3), "rgba(80,48,6,.3)", null); shape(b, box(-35, -36, 70, 74, 3), "#a5652a", LINIE, 4); shape(b, box(-27, -28, 54, 58, 2), "#bfe3d2", LINIE, 2.5);
  shape(b, box(-14, -18, 28, 26, 9), "#a383d6", LINIE, 3); shape(b, box(-17, 6, 34, 9, 4), "#bda2e8", LINIE, 3); kurve(b, LINIE, 3, z => { z.moveTo(0, 15); z.lineTo(0, 23); z.moveTo(-11, 26); z.lineTo(0, 21); z.lineTo(11, 26); });
  for (const d of [-1, 1]) { shape(b, ell(d * 6, -7, 4.6), "#fff", LINIE, 2); shape(b, ell(d * 6, -6, 2), LINIE, null); shape(b, poly([[0, -20], [d * 11, -27], [d * 11, -15]]), "#ff8fbf", LINIE, 2); }
  b.restore();
}
/** Fluchtwegschild: ein rennender Stuhl und Pfeile in beide Richtungen */
function fluchtschild(b, x, y) {
  shape(b, box(x - 42, y - 17, 84, 34, 5), "#2f9c7c", LINIE, 3.5);
  b.lineCap = "round"; kurve(b, "#f4fff2", 4, z => { z.moveTo(x - 6, y - 10); z.lineTo(x - 3, y + 1); z.lineTo(x + 9, y + 1); z.moveTo(x + 3, y + 1); z.lineTo(x - 5, y + 10); z.moveTo(x + 3, y + 1); z.lineTo(x + 12, y + 9); for (const d of [-1, 1]) { z.moveTo(x + d * 22, y); z.lineTo(x + d * 33, y); z.moveTo(x + d * 28, y - 5); z.lineTo(x + d * 33, y); z.lineTo(x + d * 28, y + 5); } });
}
const schatten = (b, x, y, r) => shape(b, ell(x, y, r, r * 0.16), "rgba(20,44,52,.32)", null);
function spender(b, x, y) {
  schatten(b, x, y, 36);
  shape(b, box(x - 23, y - 84, 46, 84, 5), linX(b, x - 23, x + 23, [[0, "#e4e4d2"], [1, "#a9b8b4"]]), INK, 4.5); shape(b, box(x - 15, y - 72, 30, 20, 3), "#5e7f8c", INK, 3);
  shape(b, box(x - 9, y - 68, 6, 9, 1), "#ff8a5c", null); shape(b, box(x + 3, y - 68, 6, 9, 1), "#58d4e6", null);
  shape(b, box(x - 19, y - 136, 38, 54, [12, 12, 5, 5]), "#d8f6f6", INK, 4.5); shape(b, box(x - 16, y - 118, 32, 33, 4), "#74d3e4", null); shape(b, box(x - 13, y - 130, 5, 38, 3), "rgba(255,255,255,.75)", null);
}
function schrank(b, x, y) {
  schatten(b, x, y, 44);
  for (const [a, l, col] of [[-2.5, 46, "#3c7d57"], [-0.62, 46, "#3c7d57"], [-2.05, 62, "#4c9a68"], [-1.08, 60, "#4c9a68"], [-1.57, 70, "#5db27a"]]) { b.save(); b.translate(x, y - 122); b.rotate(a); shape(b, z => { z.moveTo(0, 0); z.quadraticCurveTo(l * 0.5, -14, l, 0); z.quadraticCurveTo(l * 0.5, 14, 0, 0); z.closePath(); }, col, INK, 3.5); b.restore(); }
  shape(b, poly([[x - 19, y - 128], [x + 19, y - 128], [x + 14, y - 102], [x - 14, y - 102]]), "#e58a6a", INK, 4);
  shape(b, box(x - 32, y - 102, 64, 102, 4), linX(b, x - 32, x + 32, [[0, "#93a7a4"], [1, "#67807f"]]), INK, 4.5);
  for (const i of [0, 1, 2]) { shape(b, box(x - 25, y - 95 + i * 31, 50, 26, 3), "#a9bab4", INK, 3); shape(b, box(x - 9, y - 86 + i * 31, 18, 5, 2), INK, null); }
}
function teppich(b, R, kit) {
  const ys = [FT, 352, 380, 415, 459, 514, 583, 668, 780], r = rng(31), n = 18;
  b.fillStyle = "#3b757c"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); kit.pitch(b, R, "#3b757c", "#3b757c", null);
  inside(b, z => z.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT), () => {
    for (let i = 0; i < ys.length - 1; i++) for (let j = -9; j < n + 9; j++) {
      const u = j * W / n, v = u + W / n, y0 = ys[i], y1 = ys[i + 1], q = r();
      shape(b, poly([[bodenX(u, y0), y0], [bodenX(v, y0), y0], [bodenX(v, y1), y1], [bodenX(u, y1), y1]]), (i + j) % 2 ? `rgba(196,240,222,${0.05 + q * 0.07})` : `rgba(8,40,56,${0.05 + q * 0.08})`, "rgba(14,48,58,.26)", 2);
    }
    // Licht der Deckenfelder auf dem Teppich
    b.globalCompositeOperation = "lighter"; for (const [u, y, g] of [[-560, 390, 230], [0, 400, 300], [560, 390, 230]]) glow(b, X(u), y, g, "190,236,180", 0.17, 0.25);
  });
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(10,36,48,.3)"], [1, "rgba(10,36,48,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60);
  kit.fieldLines(b, "rgba(255,253,236,.92)", R);
  b.fillStyle = LINIE; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 12); b.fillStyle = "#f3c548"; b.fillRect(R.x0, FT - 5, R.x1 - R.x0, 6);
  kit.front(b, R, "", "#0f3038", "", true);
}

// ---------- Die Herde ----------
// Oberteil je Art, Farbe und Haltung einmal gezeichnet; beim Drehen wird es nur schmaler
const NORMAL = 0, CHEF = 1, HOCKER = 2, STUETZE = 3, SCHLEIFE = 4;
const LEHNE = [[80, 78], [88, 104], [74, 46], [72, 66], [76, 72]];          // Breite, Höhe der Lehne
const AUGE = [-122, -138, -96, -114, -118];                                  // Augenhöhe
function lehne(b, art, col, dun) {
  const [w, h] = LEHNE[art], y = -76 - h;
  if (art === STUETZE) { shape(b, box(-6, y - 14, 12, 20, 2), "#8d93a8", INK, 4); shape(b, box(-29, y - 36, 58, 27, 12), lin(b, y - 36, y - 9, [[0, shade(col, 0.25)], [1, col]]), INK, 5); }
  if (art === CHEF) for (const d of [-1, 1]) shape(b, box(d * 40 - 11, y + 14, 22, 46, 10), dun, INK, 4.5);
  shape(b, box(-w / 2, y, w, h, art === HOCKER ? 18 : [30, 30, 16, 16]), lin(b, y, y + h, [[0, shade(col, 0.22)], [0.5, col], [1, dun]]), INK, 5);
  b.fillStyle = "rgba(255,255,255,.34)"; b.beginPath(); b.ellipse(-w * 0.2, y + 10, w * 0.17, 4, -0.1, 0, TAU); b.fill();
  if (art === CHEF) for (const [u, v] of [[-22, 16], [0, 13], [22, 16]]) shape(b, ell(u, y + v, 3.2), dun, null);
  if (art === SCHLEIFE) { for (const d of [-1, 1]) shape(b, poly([[0, y - 2], [d * 27, y - 17], [d * 27, y + 13]]), "#ffe27a", INK, 4.5); shape(b, ell(0, y - 2, 7), "#ffbf3a", INK, 4); }
}
/** Teil einer Figur: aus seiner Ebene kopiert oder, wenn die ganze Figur gerade zu einem Bild wird, gleich gemalt; ohne c nur angelegt */
const teil = (c, direkt, name, masse, malen) => { if (direkt) { malen(c); return; } const l = layer("backrooms-" + name, ...masse, malen); if (c) blit(c, l); };
const scheitel = art => -80 - LEHNE[art][1] - [0, 0, 0, 40, 20][art];
/** Oberteil mit Sitz und Armlehnen (Ärmchen): laune 1 hochgerissen, 0 ruhig, -1 hängend; hinten: Rückseite */
const oberteil = (c, art, i, laune, hinten, direkt = false) => teil(c, direkt, `stuhl-${art}-${i}-${laune}-${hinten}`, laune > 0 ? [-74, scheitel(art), 74, -40] : [-63, scheitel(art), 63, -40], b => {
  const [col, dun] = FARBE[i], sitz = () => shape(b, box(-45, -71, 90, 21, 10), lin(b, -71, -50, [[0, shade(col, 0.3)], [1, col]]), INK, 5);
  if (hinten) sitz();
  lehne(b, art, col, dun);
  if (hinten) shape(b, box(-20, AUGE[art] - 14, 40, 34, 8), dun, null); else sitz();
  if (art === HOCKER) return;
  const arme = z => { for (const d of [-1, 1]) { z.moveTo(d * 41, -60); z.lineTo(d * 55, [-66, -82, -94][laune + 1]); z.lineTo(d * (laune > 0 ? 66 : 48), [-48, -88, -128][laune + 1]); } };
  kurve(b, INK, 12.5, arme); kurve(b, "#9aa1b8", 5.5, arme);
});
const fuss = (c, direkt) => teil(c, direkt, "fuss", [-52, -54, 52, 12], b => {
  schatten(b, 0, 3, 50); shape(b, box(-6, -50, 12, 30, 3), "#c3c8d8", INK, 4);
  for (const d of [-1, -0.45, 0.45, 1]) { for (const [f, l] of [[INK, 13], ["#8d93a8", 6]]) kurve(b, f, l, z => { z.moveTo(0, -25); z.lineTo(d * 38, -11); }); shape(b, ell(d * 38, -5, 7), "#3a3d52", INK, 3.5); }
});
const pupillen = (c, auge, look, lookY, aw = 1) => shape(c, z => { for (const d of [-1, 1]) { const ex = d * 17 * aw + look * 10 * aw, py = auge + lookY * 7; z.moveTo(ex, py); z.ellipse(ex, py, 6.6 * aw, 7.4, 0, 0, TAU); } }, INK, null);
/** Stuhl, Rollen auf (x, y); lift: Gasfeder, spin: Drehung, laune: 1 froh, -1 geknickt, weit: gespannt, bild: als ganzes Bild und noch ohne Pupillen */
function stuhl(c, x, y, s, art, i, { spin = 0, look = 0, lookY = 0, zu = false, laune = 0, hop = 0, lift = 0, neig = 0, weit = 1, bild = false }) {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, -hop); fuss(c, bild);
  const q = Math.cos(spin), aw = Math.max(0.5, Math.abs(q)), auge = AUGE[art];   // von der Seite nie schmaler als halb, sonst wird das Gesicht ein Strich
  c.fillStyle = INK; c.fillRect(-9, -66 - lift, 18, 30 + lift); c.fillStyle = "#69708a"; c.fillRect(-5, -66 - lift, 10, 27 + lift);
  c.translate(0, -lift); c.rotate(neig);
  c.save(); c.scale(aw, 1); oberteil(c, art, i, laune, q < 0, bild); c.restore();
  if (q >= 0) {
    c.lineCap = "round"; const ew = 14 * aw * weit, eh = (laune < 0 ? 14 : 16) * weit;
    if (zu || laune > 0) kurve(c, INK, 5, z => { for (const d of [-1, 1]) { const ex = d * 17 * aw + look * 4 * aw; if (laune > 0) { z.moveTo(ex - 10 * aw, auge + 4); z.arc(ex, auge + 4, 10 * aw, Math.PI, TAU); } else { z.moveTo(ex - 9 * aw, auge + 2); z.lineTo(ex + 9 * aw, auge + 2); } } });
    else {
      for (const [f, r] of [[INK, 1.8], ["#fff", -1.8]]) shape(c, z => { for (const d of [-1, 1]) { const ex = d * 17 * aw + look * 4 * aw; z.moveTo(ex + ew + r, auge); z.ellipse(ex, auge, ew + r, eh + r, 0, 0, TAU); } }, f, null);
      if (!bild) pupillen(c, auge, look, lookY, aw);
    }
    if (laune > 0) shape(c, z => { z.arc(0, auge + 15, 12 * aw, 0, Math.PI); z.closePath(); }, "#7b2130", INK, 3.5);
    else if (laune < 0) kurve(c, INK, 4, z => { z.arc(0, auge + 27, 8 * aw, Math.PI * 1.15, Math.PI * 1.85); for (const d of [-1, 1]) { z.moveTo(d * 28 * aw, auge - 15); z.lineTo(d * 10 * aw, auge - 22); } });
    else if (weit > 1) shape(c, ell(0, auge + 25, 5 * aw, 6), "#7b2130", INK, 3);
  }
  c.restore();
}
/** Derselbe Stuhl für Grafik „Schnell“: ein Bild je Haltung, darauf die Pupillen (immer in Größe 1 und ungedreht, siehe blitGenau) */
const stuhlBild = (art, i, laune, lift) => layer(`backrooms-ganz-${art}-${i}-${laune}`, -76, scheitel(art) - Math.max(lift, 0), 76, 12, b => stuhl(b, 0, 0, 1, art, i, { laune, lift, bild: true }));
function stuhlSchnell(c, x, y, _, art, i, { look, lookY, laune, hop = 0 }) {
  const lift = ruhelift(art, laune);
  c.save(); c.translate(x, y - hop); blitGenau(c, stuhlBild(art, i, laune, lift)); if (laune <= 0) pupillen(c, AUGE[art] - lift, look, lookY); c.restore();
}
/** Gasfeder beim Jubeln, Ruhen und Trauern; der Hocker sitzt immer tief */
const ruhelift = (art, laune) => { const l = [-13, 0, 8][laune + 1]; return art === HOCKER ? l * 0.4 - 20 : l; };
// Platz jedes Stuhls: Ort, Tiefe, Art, Seite, Eigentakt. Hängen Röhren vor der Halle, rückt die vordere Reihe in die Lücken.
const HERDE = [
  [-742, 0.5, STUETZE, 0, 2], [742, 0.5, SCHLEIFE, 1, 3], [-508, 0.52, SCHLEIFE, 0, 3.3], [510, 0.52, STUETZE, 1, 2.4], [-962, 0.62, NORMAL, 0, 0.6], [962, 0.62, NORMAL, 1, 1.6],
  [-640, 0.97, CHEF, 0, 0.2], [640, 0.97, NORMAL, 1, 5], [-376, 0.97, NORMAL, 0, 1.1], [376, 0.97, CHEF, 1, 4.1], [-510, 1, HOCKER, 0, 4.7], [512, 1, HOCKER, 1, 0.9],
];
const VORN = 0.9;
const LUECKEN = { innen: { 376: [412, 0.97], 640: [622, 0.97], 510: [734, 1], 512: [734, 1] }, aussen: { 376: [560, 0.93], 640: [656, 0.97], 510: [744, 1], 512: [744, 1] } };   // [Ort, Tiefe], je nachdem ob die Röhren innen (vor den Pfeilern) oder weiter außen hängen
const blick = (s, x, y) => { const b = (s.view ?? s.st)?.b ?? { x: W / 2, y: 400 }; return { b, look: clamp((b.x - x) / 320, -1, 1), lookY: clamp((b.y - y) / 260, -1, 1) }; };
/** ab, bis: nur Stühle dieser Tiefe; male: stuhl oder stuhlSchnell */
function herde(c, s, ab = 0, bis = 2, male = stuhl) {
  const t = s.t, g = s.goalT, lampe = (s.st?.obs ?? []).find(o => o.t === "plat" && o.y < FT + 10), eng = lampe && LUECKEN[Math.abs(lampe.x - W / 2) * W0 / W < 320 ? "innen" : "aussen"];
  HERDE.forEach(([u0, reihe, art, seite, ph], i) => {
    if (reihe < ab || reihe >= bis) return;
    const vorn = reihe > VORN, [platz, k] = vorn && eng ? eng[Math.abs(u0)] : [Math.abs(u0), reihe], u = Math.sign(u0) * platz, rollt = s.calm ? 0 : Math.sin(t * 0.5 + ph) * (vorn && eng ? 5 : vorn ? 13 : 9);
    const x = X(u + rollt), y = boden(k) + (vorn ? 6 : 2), gs = g - i * 0.05, jubel = g < JUBEL ? (seite === s.goalI ? 1 : -1) : 0, { b, look, lookY } = blick(s, x, y - 120 * k);
    if (x < s.x0 - 60 || x > s.x1 + 60) return;
    const o = { look, lookY, laune: jubel, neig: 0, lift: clamp((230 - b.y) / 300, 0, 1) * 20, zu: !s.calm && Math.sin(t * 1.05 + ph * 3) > 0.985, weit: b.x < 330 || b.x > W - 330 ? 1.14 : 1 };
    if (jubel) { o.lift = jubel > 0 ? 8 : -13 * smooth(gs / 0.5) * smooth((JUBEL - g) / 0.4); o.weit = 1; o.lookY = 1; o.look = 0; o.neig = jubel < 0 ? 0.07 * Math.sign(u) : 0; }
    if (!s.calm) {
      o.spin = jubel > 0 ? (1 - (1 - clamp(gs / 2, 0, 1)) ** 2) * TAU * 3 : jubel ? 0 : Math.sin(t * 0.4 + ph * 2) * 0.35;
      if (jubel > 0) { o.hop = Math.abs(Math.sin(gs * 6.4)) * 34 * clamp(JUBEL - g, 0, 1); o.neig = Math.sin(gs * 6.4) * 0.09; }
    }
    if (art === HOCKER) o.lift = o.lift * 0.4 - 20;
    male(c, x, y, k + 0.04, art, seite, o);
  });
}
/** Ein kleiner Stuhl rollt in eine Tür und kommt aus einer anderen wieder heraus, auch einmal kopfüber an der Decke */
function ausreisser(c, s) {
  const t = s.calm ? 5 : (s.t + 1) % 26.5, rosa = X(TUER.rosa[0]), minz = X(TUER.minz[0]), oben = X(TUER.oben[0]);
  const zeig = (x, y, da, auf, neig) => { // da: 0 in der Tür, 1 draußen
    const { look, lookY } = blick(s, x, y);
    c.save(); c.globalAlpha = clamp(da * 2.5, 0, 1); c.translate(x, y); c.scale(1, auf);
    stuhl(c, 0, 0, 0.4 + 0.14 * da, NORMAL, 2, { look, lookY: lookY * auf, neig, laune: s.goalT < JUBEL ? 1 : 0, zu: Math.sin(t * 2.3) > 0.98 }); c.restore();
  };
  // Aus der Tür, vor dem Kopierer verschnaufen, hinter ihm durchflitzen, weiter zur nächsten Tür: Zeiten und Anteile des Wegs
  const ZEIT = [0.9, 1.9, 3.9, 4.25, 6, 7], ORT = [0, 0.11, 0.11, 0.885, 0.885, 1];
  const weg = (a, e, d) => { let i = 0; while (i < 4 && d > ZEIT[i + 1]) i++; const p = clamp((d - ZEIT[i]) / (ZEIT[i + 1] - ZEIT[i]), 0, 1), geht = ORT[i + 1] - ORT[i]; return [a + (e - a) * (ORT[i] + geht * smooth(p)), Math.min(clamp(d / 0.9, 0, 1), clamp((8 - d) / 0.9, 0, 1)), Math.sin(p * Math.PI) * Math.min(geht * 1.2, 0.3) * Math.sign(e - a)]; };
  if (t < 8) { const [x, da, n] = weg(rosa, minz, t); zeig(x, boden(0.68) + da * 12, da, 1, n); }
  else if (t > 10.5 && t < 16.5) { const p = clamp((t - 11.4) / 4.2, 0, 1), da = Math.min(clamp((t - 10.5) / 0.9, 0, 1), clamp((16.5 - t) / 0.9, 0, 1)); zeig(oben + Math.sin(p * Math.PI) * feldX(100), KOPFUEBER + 5, da, -1, 0); }
  else if (t > 18.5) { const [x, da, n] = weg(minz, rosa, t - 18.5); zeig(x, boden(0.68) + da * 12, da, 1, n); }
}

// ---------- Der Kopierer ----------
const KY = 288, MAUL = -118;                                     // Fußpunkt; Maulkante über dem Fuß
const kasten = (c, direkt) => teil(c, direkt, "kopierer", [-150, -124, 114, 14], b => {
  schatten(b, 0, 2, 112);
  for (const d of [-1, 1]) shape(b, ell(d * 72, -4, 9), "#2f3a4c", INK, 4);
  // Ablage links mit Zetteln
  shape(b, poly([[-140, -92], [-92, -78], [-92, -66], [-142, -80]]), "#3f5b70", INK, 4.5); shape(b, poly([[-134, -99], [-94, -87], [-94, -78], [-136, -91]]), "#f4f1df", INK, 3);
  shape(b, box(-95, MAUL, 190, 112, 12), lin(b, MAUL, -6, [[0, "#6f9ab0"], [0.6, "#527a92"], [1, "#3f6279"]]), INK, 5.5);
  b.fillStyle = "rgba(255,255,255,.2)"; b.fillRect(-82, MAUL + 7, 164, 4);
  for (const y of [-50, -28]) { shape(b, box(-80, y, 160, 19, 4), "#456a81", INK, 3.5); shape(b, box(-17, y + 6, 34, 6, 3), "#a9c6cf", INK, 2.5); }
  shape(b, box(42, -104, 40, 44, 5), "#35526a", INK, 3.5); shape(b, box(48, -98, 28, 13, 2), "#9ff3d6", INK, 2.5);
  for (const [u, v, f] of [[52, -76, "#ff8a5c"], [62, -76, "#ffd95a"], [72, -76, "#58d4e6"], [52, -67, "#e9eee4"], [62, -67, "#e9eee4"], [72, -67, "#e9eee4"]]) shape(b, ell(u, v, 3.2), f, null);
});
const deckel = (c, direkt) => teil(c, direkt, "deckel", [-106, -72, 106, 6], b => {
  shape(b, box(-52, -50, 60, 10, 2), "#e9e6d2", INK, 3); shape(b, box(-46, -58, 58, 10, 2), "#f7f4e2", INK, 3); shape(b, box(-50, -66, 56, 10, 2), "#e9e6d2", INK, 3);
  shape(b, box(-101, -40, 202, 40, [16, 16, 7, 7]), lin(b, -40, 0, [[0, "#8fb6c6"], [1, "#5b859c"]]), INK, 5.5); b.fillStyle = "rgba(255,255,255,.3)"; b.fillRect(-84, -33, 168, 4);
  for (const d of [-1, 1]) shape(b, ell(d * 40 + 8, -44, 21), "#ffe49a", INK, 5);   // Froschaugen, noch ohne Pupillen
});
/** Lider: 0 offen bis 1 zu; halb offen schräg, das macht ihn mürrisch */
const lider = zu => layer("backrooms-lider-" + zu, -60, -72, 76, -16, b => {
  for (const d of [-1, 1]) inside(b, ell(d * 40 + 8, -44, 20), () => { b.save(); b.translate(d * 40 + 8, -44); b.rotate(d * (zu < 0.9 ? 0.2 : 0)); b.fillStyle = "#6f98ad"; b.fillRect(-30, -34, 60, 21 * (0.6 + zu * 2)); b.fillStyle = INK; b.fillRect(-30, 21 * (zu * 2 - 1) - 2, 60, 4.5); b.restore(); });
});
/** Kasten, Maul und Deckel; offen: Höhe des Mauls, leiste: Ort der Lichtleiste, zunge: Ausschlag, kipp: Neigung des Deckels */
function gehaeuse(c, { offen, jubelt, leiste = 0, zunge = 0, kipp = 0 }, direkt = false) {
  kasten(c, direkt);
  // Maul: dunkel, unten die Lichtleiste, vorn hängt das Papierfach als Zunge heraus
  shape(c, box(-88, MAUL - offen - 6, 176, offen + 14, 6), "#23303f", INK, 5);
  c.fillStyle = jubelt ? "#d9fff0" : "#8fe8cf"; c.fillRect(leiste - 20, MAUL - 1, 40, 4);
  shape(c, q => { q.moveTo(-44, MAUL + 1); q.lineTo(16, MAUL + 1); q.quadraticCurveTo(19, MAUL + 26, 15 + zunge, MAUL + 47); q.quadraticCurveTo(-14 + zunge, MAUL + 62, -43 + zunge, MAUL + 47); q.quadraticCurveTo(-47, MAUL + 26, -44, MAUL + 1); q.closePath(); }, "#ff9d8c", INK, 4.5);
  kurve(c, "rgba(150,52,62,.55)", 3.5, q => { q.moveTo(-14, MAUL + 6); q.quadraticCurveTo(-13, MAUL + 24, -14 + zunge * 0.8, MAUL + 40); });
  c.save(); c.translate(0, MAUL - offen); c.rotate(kipp); deckel(c, direkt); c.restore();
}
const OFFEN = { ruhe: 9, jubel: 34 };
const kopiererBild = jubelt => { const offen = jubelt ? OFFEN.jubel : OFFEN.ruhe; return layer("backrooms-kopierer-ganz-" + jubelt, -150, MAUL - offen - 72, 114, 14, b => gehaeuse(b, { offen, jubelt }, true)); };
/** schnell: ein Bild je Haltung, das beim Tor im Ganzen federt */
function kopierer(c, s, schnell = false) {
  const t = s.t, g = s.goalT, jubelt = g < JUBEL, x = W / 2, fest = s.calm || schnell, { b, look, lookY } = blick(s, x, 120);
  // Beim Tor klappt der Deckel bei jedem Zettelschub auf; sonst atmet er und blinzelt mürrisch
  const schub = s.calm || !jubelt ? 0 : g % 0.62 / 0.62, ende = clamp((JUBEL - g) / 0.5, 0, 1), dehnung = jubelt ? Math.sin(schub * TAU) * 0.09 * ende : fest ? 0 : Math.sin(t * 1.3) * 0.008;
  let offen = jubelt ? OFFEN.jubel : OFFEN.ruhe, kipp = 0;
  c.save(); c.translate(x, KY); c.scale(1 - dehnung, 1 + dehnung);
  if (fest) blitGenau(c, kopiererBild(jubelt));
  else {
    if (jubelt) { offen = (24 + 38 * back(schub * 2.4) * (1 - smooth(schub * 1.25 - 0.25) * 0.8)) * ende + OFFEN.ruhe * (1 - ende); kipp = Math.sin(g * 10) * 0.035 * ende; } else offen += Math.sin(t * 1.3) * 2.5;
    gehaeuse(c, { offen, jubelt, kipp, leiste: Math.sin(t * (jubelt ? 5 : 0.9)) * 58, zunge: Math.sin(t * 1.3 + 1) * 3 + (jubelt ? Math.sin(g * 11) * 7 * ende : 0) });
  }
  c.translate(0, MAUL - offen); c.rotate(kipp);
  const px = 8 + look * 8, py = jubelt ? -51 : -41 + lookY * 7, r = jubelt ? 10 : 8.5;
  for (const [u, v, q, f] of [[0, 0, r, INK], [3, -3, 2.6, "#fffbe6"]]) shape(c, z => { for (const d of [-40, 40]) { z.moveTo(px + d + u + q, py + v); z.arc(px + d + u, py + v, q, 0, TAU); } }, f, null);
  if (!jubelt) blitGenau(c, lider(!s.calm && Math.sin(t * 0.9) > 0.975 ? 1 : b.y < 120 || b.x < 330 || b.x > W - 330 ? 0.12 : 0.42));
  c.restore();
}

// ---------- Zettel, Haftnotizen, Büroklammern ----------
const zettel = (art, i) => layer(`backrooms-zettel-${art}-${i}`, -24, -28, 24, 28, b => {
  const f = FARBE[i][0];
  if (art === 2) { b.lineCap = "round"; const bogen = z => { z.moveTo(-6, 12); z.lineTo(-6, -10); z.arc(0, -10, 6, Math.PI, TAU); z.lineTo(6, 10); z.arc(1, 10, 5, 0, Math.PI); z.lineTo(-4, -5); }; kurve(b, INK, 8, bogen); kurve(b, shade(f, 0.35), 3.6, bogen); return; }
  if (art) shape(b, box(-17, -17, 34, 34, 2), shade(f, 0.25), INK, 3.5); else shape(b, box(-17, -22, 34, 44, 2), "#fffdf2", INK, 3.5);
  b.lineCap = "round"; kurve(b, art ? INK : FARBE[i][1], 3.6, z => { z.arc(0, 0, 9, 0.2, Math.PI - 0.2); z.moveTo(-5, -9); z.lineTo(-5, -6); z.moveTo(5, -9); z.lineTo(5, -6); });
});
/** Schub für Schub aus dem Maul; über dem Spielfeld lösen sie sich auf, damit sie den Ball nie verdecken */
function papierregen(c, s, n) {
  const g = s.goalT, r = rng(9), x0 = W / 2, y0 = KY + MAUL - 22;
  for (let i = 0; i < n; i++) {
    const seit = r(-1, 1), v = r(330, 760), rot = r(-0.5, 0.5), takt = r(1.6, 3), gr = r(0.95, 1.35), art = i % 5 === 3 ? 1 : i % 7 === 5 ? 2 : 0, wem = i % 9 === 8 ? 1 - s.goalI : s.goalI;
    const d = g - Math.floor(i / n * 4) * 0.62 - r(0, 0.22); if (d < 0) continue;
    const weg = (1 - Math.exp(-d * 2.7)) / 1.7, y = y0 - (v * 1.05 - Math.abs(seit) * 90) * weg + d * d * 38;
    // seitlich aus dem Maul und nie vor Gesicht oder Uhr
    const frei = (64 + 62 * clamp(d * 12, 0, 1)) * smooth((y - 10) / 45), x = x0 + Math.sign(seit) * Math.max(Math.abs(seit * (70 + v * 1.6 * weg) + Math.sin(d * 2.6 + i) * 18 * Math.min(d, 1)), frei);
    const a = clamp((FT - 24 - y) / 60, 0, 1) * clamp((JUBEL - g) / 0.4, 0, 1) * clamp((Math.hypot(x - X(UHR[0]), y - UHR[1]) - 44) / 14, 0, 1); if (!a) continue;
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot * Math.cos(d * takt) + seit * 0.25); const q = gr * Math.min(1, 0.4 + d * 3); c.scale(q, q * (0.4 + 0.6 * Math.abs(Math.cos(d * takt + rot)))); blit(c, zettel(art, wem)); c.restore();
  }
}
/** Bilder für Jubel und Trauer nach und nach vorher anlegen (je Bild höchstens eins), damit der erste Torjubel nicht ruckelt */
const VORRAT = [0, 1, 2].flatMap(art => [0, 1].map(i => () => zettel(art, i)));
const VORRAT_MID = [...VORRAT, ...HERDE.flatMap(([, , art, i]) => [[1, false], [1, true], [-1, false]].map(([laune, hinten]) => () => oberteil(null, art, i, laune, hinten)))];
const VORRAT_LITE = [...VORRAT, () => kopiererBild(true), ...HERDE.filter(h => h[1] > VORN).flatMap(([, , art, i]) => [1, -1].map(laune => () => stuhlBild(art, i, laune, ruhelift(art, laune))))];
const anlegen = (liste, t) => liste[Math.floor(Math.max(0, t) * 60) % liste.length]();   // t ist beim ersten Bild kurz negativ
/** Die Uhr läuft rückwärts */
function zeiger(c, t) {
  const x = X(UHR[0]), y = UHR[1], strich = (w, l) => z => { z.moveTo(x, y); z.lineTo(x + Math.cos(w) * l, y + Math.sin(w) * l); };
  c.lineCap = "round"; kurve(c, INK, 4, strich(-t * 0.04 - 2, 11)); kurve(c, "#e0562f", 3, strich(-Math.floor(t) * TAU / 60 - 1, 18));
}
/** Kleinigkeiten, die ohne Tor leben: blubbernder Spender, sanft atmende Lampe */
function kleinkram(c, s) {
  if (s.calm) return;
  const t = s.t, an = s.goalT < JUBEL, sx = X(SPENDER[0]);
  if (an || t % 7 < 1.6) { c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < (an ? 7 : 3); i++) { const p = (t * (an ? 1.5 : 0.8) + i * 0.37) % 1; c.beginPath(); c.arc(sx + Math.sin(i * 4 + t * 2) * 9, SPENDER[1] - 88 - p * 28, 2.4 + (i % 3), 0, TAU); c.fill(); } }
  c.save(); c.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.4) * Math.sin(t * 0.5); c.globalCompositeOperation = "lighter"; blit(c, layer("backrooms-schein", -130, -90, 130, 90, b => glow(b, 0, 0, 125, "255,246,190", 0.75, 0.68), 0.3), X(620), -20); c.restore();
}

// ---------- Hindernisse ----------
const PORTAL = [
  { rgb: "255,120,190", tief: ["#5c1244", "#c03584", "#f56fb0", "#ffaed2", "#ffe6f2", "#ffffff"], blatt: "#ff7db8" },
  { rgb: "90,255,205", tief: ["#0b4a48", "#17997f", "#35d9ac", "#8ff5d2", "#dcfff2", "#ffffff"], blatt: "#3fe0b4" },
];
/** Türen, die endlos nach innen laufen; lauf 0 bis 1: Weg bis zur nächsten */
function tunnel(c, w, h, tief, lauf) {
  c.fillStyle = tief[0]; c.fillRect(-w / 2, -h / 2, w, h);
  for (let j = 0; j < 5; j++) {
    const f = j + 1 - lauf, u = 0.62 ** f, n = Math.floor(f), bw = w * u, bh = h * u;
    c.fillStyle = misch(tief[n], tief[n + 1] ?? tief[n], f - n); c.fillRect(-bw / 2, -bh / 2, bw, bh); c.strokeStyle = "#ffe9a0"; c.lineWidth = 0.8 + 2 * u; c.strokeRect(-bw / 2, -bh / 2, bw, bh);
  }
}
/** Noclip-Tür, links rosa, rechts minzgrün: das Blatt zur Feldmitte aufgeschlagen (dort verdeckt es beim Anstoß kein Kopf). Rahmenöffnung = Trefferfläche der Physik. Alles bis auf die Tiefe ist ein Bild. */
function noclip(c, o, q, t, steht) {
  const { w, h } = o, hit = clamp(1 - (t - (o.hitT ?? -9)) / 0.6, 0, 1), hell = hit > 0.3, unten = q.y + h > G - 20, i = o.cx < W / 2 ? 0 : 1, { rgb, tief, blatt } = PORTAL[i], W2 = w / 2, H2 = h / 2;
  c.translate(q.x, q.y + H2);
  if (hit) glow(c, 0, 0, 150, rgb, hit * 0.8);
  blitGenau(c, layer(`backrooms-tuer-${i}-${w}-${h}-${unten}-${hell}`, -W2 - 95, -H2 - 78, W2 + 95, H2 + 78, b => {
    const rx = W2 + 95, sy = (H2 + 78) / rx; glow(b, 0, 0, rx, rgb, 0.85, sy); glow(b, 0, 0, 80, rgb, 0.6, 1.4);
    if (unten) shape(b, ell(0, H2 + 5, w * 1.5, 11), `rgba(${rgb},.4)`, null);
    tunnel(b, w, h, tief, 0.3);
    for (const [f, l] of [[INK, 14], [hell ? "#fffbe0" : "#ffcf3a", 7]]) shape(b, z => z.rect(-W2 - 2, -H2 - 2, w + 4, h + 4), null, f, l);
    // Blatt: Kassetten und eine dicke Klinke
    if (i) b.scale(-1, 1);
    const a = W2 - 1, m = v => a + 25 * v;
    shape(b, poly([[a, -H2 - 1], [m(1), -H2 - 9], [m(1), H2 + 7], [a, H2 + 1]]), hell ? "#ffffff" : blatt, INK, 5);
    for (const v of [0.1, 0.58]) shape(b, poly([[m(0.24), h * v - H2], [m(0.76), h * v - H2 - 3], [m(0.76), h * (v + 0.32) - H2 + 1], [m(0.24), h * (v + 0.32) - H2]]), shade(blatt, -0.25), null);
    shape(b, ell(m(0.72), 0, 6.5), "#ffe07a", INK, 3.5);
  }));
  if (!steht) tunnel(c, w - 6, h - 6, tief, (t * 0.5 + hit * hit * 1.5) % 1);
}
// Letzter Ballkontakt je Röhre (nur fürs Bild; die Spielregel kennt dafür kein Ereignis)
const kontakt = new Map();
function beruehrt(s) {
  const b = (s.view ?? s.st).b; if (!b) return;
  for (const o of s.st.obs ?? []) if (o.t === "plat" && Math.abs(b.x - o.x) < o.w / 2 + b.r + 5 && b.y > o.y - b.r - 5 && b.y < o.y + o.h + b.r + 5) kontakt.set(o.cx, s.t);
}
/** Schwebende Leuchtröhre an zwei dünnen Kabeln, die sich nach oben verlieren: So kreuzen sie weder Uhr noch Türen */
function roehre(c, o, q, t, calm) {
  const { w, h } = o, d = t - (kontakt.get(o.cx) ?? -9), hit = d >= 0 ? clamp(1 - d / 0.7, 0, 1) : 0, x0 = -w / 2;
  c.translate(q.x, q.y); if (hit && !calm) c.rotate(Math.sin(d * 26) * 0.022 * hit);
  blitGenau(c, layer(`backrooms-roehre-${w}-${h}`, x0 - 40, -80, 40 - x0, h + 165, b => {
    for (const u of [x0 + 26, -x0 - 26]) kurve(b, lin(b, -74, -20, [[0, "rgba(27,20,64,0)"], [1, INK]]), 3.5, z => { z.moveTo(u, 2); z.lineTo(u, -74); });
    glow(b, 0, h / 2, w / 2 + 38, "255,250,205", 0.8, 0.42);
    b.fillStyle = lin(b, h, h + 165, [[0, "rgba(255,253,214,.5)"], [1, "rgba(255,253,214,0)"]]); b.beginPath(); poly([[x0 + 8, h], [-x0 - 8, h], [-x0 + 34, h + 165], [x0 - 34, h + 165]])(b); b.fill();
    shape(b, box(x0, 0, w, h, 7), "#fffde6", INK, 7); b.fillStyle = "#ffe98a"; b.fillRect(x0 + 16, h * 0.68, w - 32, h * 0.2);
    for (const u of [x0, -x0 - 17]) shape(b, box(u, 0, 17, h, 5), "#ff7a2e", INK, 5);
  }));
  if (hit) { glow(c, 0, h / 2, w * 0.7, "255,252,220", hit * 0.7, 0.5); shape(c, box(x0 + 17, 2, w - 34, h - 4, 2), "#fff", null); }
}

export default kit => ({
  bg(b, R) { halle(b, R); teppich(b, R, kit); },
  mid(c, s) {
    if (!s.st) { herde(c, s, 0, VORN); return; }
    anlegen(VORRAT_MID, s.t); beruehrt(s); zeiger(c, s.t); kleinkram(c, s); ausreisser(c, s); kopierer(c, s); if (s.goalT < JUBEL && !s.calm) papierregen(c, s, 40); herde(c, s);
  },
  lite(c, s) {
    anlegen(VORRAT_LITE, s.t); beruehrt(s); zeiger(c, s.t); kopierer(c, s, true); if (s.goalT < JUBEL && !s.calm) papierregen(c, s, 10); herde(c, s, VORN, 2, stuhlSchnell);
  },
  obs(c, o, q, t, el, s) {
    if (o.t === "portal") noclip(c, o, q, t, s.calm || !s.hi); else if (o.t === "plat" && !o.block) roehre(c, o, q, t, s.calm); else return false;
    return true;
  },
  air(c, s) {
    if (s.calm) return;
    const t = s.t;
    for (let i = 0; i < 12; i++) { const [u, v] = streu(i + 1), x = u * W + Math.sin(t * 0.3 + i) * 40, y = -180 + (v * 560 + t * 7) % 560; c.fillStyle = `rgba(255,252,214,${0.2 + 0.14 * Math.sin(t * 0.8 + i)})`; c.beginPath(); c.arc(x, y, 3.5 + (i % 3) * 1.6, 0, TAU); c.fill(); }
  },
});
