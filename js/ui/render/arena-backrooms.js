// Backrooms „Stuhlherde“: endlose gelbe Bürohalle. Eine Herde Drehstühle mit Augen (links orange, rechts türkis) und ein
// mürrischer Kopierer sehen dem Ball zu; beim Tor kreiselt die Herde des Torschützen, der Kopierer spuckt Smiley-Zettel.
//   bg         alles Unbewegte (Halle, Pfeiler, Türen, Teppich) in einem Bild
//   mid, lite  Bewohner davor. Bei Grafik „Schnell“ steht die hintere Reihe still im Hintergrund (mid ohne Spielstand)
//   obs        Noclip-Türen und Leuchtstoffröhren, Maße wie in der Physik
//   air        Staub im Lampenlicht, nur bei hoher Grafikstufe
// Orte u sind Abstände zur Feldmitte bei normaler Feldbreite; Tiefe k: 1 = Feldkante, 0 = Fluchtpunkt.
import { W, W0, G } from "../../content/config.js";
import { INK, TAU, shade } from "./paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, streu } from "./layers.js";

const FT = 330, FY = 92, DECKE = -450, JUBEL = 3.4;   // hintere Feldkante, Fluchtpunkt, Deckenhöhe vorn, Jubeldauer (wie arena-plus.js)
const LINIE = "#4a3414", MINZE = "#eaf3cf";
const FARBE = [["#f07a35", "#bd4f1e"], ["#35d6de", "#1590a3"], ["#b58ae6", "#7d55b8"]];   // Team links, Team rechts, Ausreißer
const boden = k => FY + (FT - FY) * k, decke = k => FY + (DECKE - FY) * k;
const X = u => W / 2 + u * W / W0;
const misch = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), q = p(b); return "#" + p(a).map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
/** Farbe in Tiefe k: hinten läuft alles ins kühle Mintgelb */
const fern = (hex, k) => misch(hex, MINZE, clamp((0.72 - k) * 1.25, 0, 0.75));
const kurve = (c, col, lw, path) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); path(c); c.stroke(); };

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
  kurve(b, LINIE, 9, z => { z.moveTo(x - w / 2, y); z.lineTo(x - w / 2, y - h); z.lineTo(x + w / 2, y - h); z.lineTo(x + w / 2, y); });
  kurve(b, "#f6d984", 5, z => { z.moveTo(x - w / 2, y); z.lineTo(x - w / 2, y - h); z.lineTo(x + w / 2, y - h); z.lineTo(x + w / 2, y); });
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
  const tief = [0.1, 0.135, 0.18, 0.245, 0.33, 0.45, 0.61, 0.83, 1.12, 1.5, 2.1], S = W / W0 * 210;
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
  uhr(b, X(UHR[0]), UHR[1]); bild(b, X(250), 58); fluchtschild(b, X(590), 62);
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
function bild(b, x, y) {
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
  const at = (x, y) => W / 2 + (x - W / 2) * (1 - 0.18 * (G - y) / (G - FT)), ys = [FT, 352, 380, 415, 459, 514, 583, 668, 780], r = rng(31), n = 18;
  b.fillStyle = "#3b757c"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); kit.pitch(b, R, "#3b757c", "#3b757c", null);
  inside(b, z => z.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT), () => {
    for (let i = 0; i < ys.length - 1; i++) for (let j = -9; j < n + 9; j++) {
      const u = j * W / n, v = u + W / n, y0 = ys[i], y1 = ys[i + 1], q = r();
      shape(b, poly([[at(u, y0), y0], [at(v, y0), y0], [at(v, y1), y1], [at(u, y1), y1]]), (i + j) % 2 ? `rgba(196,240,222,${0.05 + q * 0.07})` : `rgba(8,40,56,${0.05 + q * 0.08})`, "rgba(14,48,58,.26)", 2);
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
/** Oberteil mit Sitz und Armlehnen (Ärmchen): laune 1 hochgerissen, 0 ruhig, -1 hängend; hinten: Rückseite */
const oberteil = (art, i, laune, hinten) => layer(`br-stuhl-${art}-${i}-${laune}-${hinten}`, laune > 0 ? -74 : -63, -80 - LEHNE[art][1] - [0, 0, 0, 40, 20][art], laune > 0 ? 74 : 63, -40, b => {
  const [col, dun] = FARBE[i], sitz = () => shape(b, box(-45, -71, 90, 21, 10), lin(b, -71, -50, [[0, shade(col, 0.3)], [1, col]]), INK, 5);
  if (hinten) sitz();
  lehne(b, art, col, dun);
  if (hinten) shape(b, box(-20, AUGE[art] - 14, 40, 34, 8), dun, null); else sitz();
  if (art === HOCKER) return;
  const arme = z => { for (const d of [-1, 1]) { z.moveTo(d * 41, -60); z.lineTo(d * 55, [-66, -82, -94][laune + 1]); z.lineTo(d * (laune > 0 ? 66 : 48), [-48, -88, -128][laune + 1]); } };
  kurve(b, INK, 12.5, arme); kurve(b, "#9aa1b8", 5.5, arme);
});
const fuss = () => layer("br-fuss", -52, -54, 52, 12, b => {
  schatten(b, 0, 3, 50); shape(b, box(-6, -50, 12, 30, 3), "#c3c8d8", INK, 4);
  for (const d of [-1, -0.45, 0.45, 1]) { kurve(b, INK, 13, z => { z.moveTo(0, -25); z.lineTo(d * 38, -11); }); kurve(b, "#8d93a8", 6, z => { z.moveTo(0, -25); z.lineTo(d * 38, -11); }); shape(b, ell(d * 38, -5, 7), "#3a3d52", INK, 3.5); }
});
/** Stuhl, Rollen auf (x, y); lift: Gasfeder, spin: Drehung, laune: 1 froh, -1 geknickt, weit: gespannt */
function stuhl(c, x, y, s, art, i, { spin = 0, look = 0, lookY = 0, zu = false, laune = 0, hop = 0, lift = 0, neig = 0, weit = 1 }) {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, -hop); blit(c, fuss());
  const q = Math.cos(spin), aw = Math.max(0.32, Math.abs(q)), auge = AUGE[art];
  c.fillStyle = INK; c.fillRect(-9, -66 - lift, 18, 30 + lift); c.fillStyle = "#69708a"; c.fillRect(-5, -66 - lift, 10, 27 + lift);
  c.translate(0, -lift); c.rotate(neig);
  c.save(); c.scale(aw, 1); blit(c, oberteil(art, i, laune, q < 0)); c.restore();
  if (q >= 0) {
    c.lineCap = "round"; const ew = 14 * aw * weit, eh = (laune < 0 ? 14 : 16) * weit;
    if (zu || laune > 0) kurve(c, INK, 5, z => { for (const d of [-1, 1]) { const ex = d * 17 * aw + look * 4 * aw; if (laune > 0) { z.moveTo(ex - 10 * aw, auge + 4); z.arc(ex, auge + 4, 10 * aw, Math.PI, TAU); } else { z.moveTo(ex - 9 * aw, auge + 2); z.lineTo(ex + 9 * aw, auge + 2); } } });
    else {
      for (const [f, r] of [[INK, 1.8], ["#fff", -1.8]]) shape(c, z => { for (const d of [-1, 1]) { const ex = d * 17 * aw + look * 4 * aw; z.moveTo(ex + ew + r, auge); z.ellipse(ex, auge, ew + r, eh + r, 0, 0, TAU); } }, f, null);
      shape(c, z => { for (const d of [-1, 1]) { const ex = d * 17 * aw + look * 10 * aw, py = auge + lookY * 7; z.moveTo(ex, py); z.ellipse(ex, py, 6.6 * aw, 7.4, 0, 0, TAU); } }, INK, null);
    }
    if (laune > 0) shape(c, z => { z.arc(0, auge + 15, 12 * aw, 0, Math.PI); z.closePath(); }, "#7b2130", INK, 3.5);
    else if (laune < 0) kurve(c, INK, 4, z => { z.arc(0, auge + 27, 8 * aw, Math.PI * 1.15, Math.PI * 1.85); for (const d of [-1, 1]) { z.moveTo(d * 28 * aw, auge - 15); z.lineTo(d * 10 * aw, auge - 22); } });
    else if (weit > 1) shape(c, ell(0, auge + 25, 5 * aw, 6), "#7b2130", INK, 3);
  }
  c.restore();
}
// Platz jedes Stuhls: Ort, Tiefe, Art, Seite, Eigentakt. Hängen Röhren vor der Halle, rückt die vordere Reihe in die Lücken.
const HERDE = [
  [-742, 0.5, STUETZE, 0, 2], [742, 0.5, SCHLEIFE, 1, 3], [-508, 0.52, SCHLEIFE, 0, 3.3], [510, 0.52, STUETZE, 1, 2.4], [-962, 0.62, NORMAL, 0, 0.6], [962, 0.62, NORMAL, 1, 1.6],
  [-640, 0.97, CHEF, 0, 0.2], [640, 0.97, NORMAL, 1, 5], [-376, 0.97, NORMAL, 0, 1.1], [376, 0.97, CHEF, 1, 4.1], [-510, 1, HOCKER, 0, 4.7], [512, 1, HOCKER, 1, 0.9],
];
const VORN = 0.9;
const LUECKEN = { innen: { 376: [412, 0.97], 640: [622, 0.97], 510: [734, 1], 512: [734, 1] }, aussen: { 376: [375, 0.76], 640: [650, 0.97], 510: [518, 1], 512: [518, 1] } };   // [Ort, Tiefe], je nachdem ob die Röhren innen (vor den Pfeilern) oder weiter außen hängen
const blick = (s, x, y) => { const b = (s.view ?? s.st)?.b ?? { x: W / 2, y: 400 }; return { b, look: clamp((b.x - x) / 320, -1, 1), lookY: clamp((b.y - y) / 260, -1, 1) }; };
/** ab, bis: nur Stühle dieser Tiefe */
function herde(c, s, ab = 0, bis = 2) {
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
    stuhl(c, x, y, k + 0.04, art, seite, o);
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
  else if (t > 10.5 && t < 16.5) { const p = clamp((t - 11.4) / 4.2, 0, 1), da = Math.min(clamp((t - 10.5) / 0.9, 0, 1), clamp((16.5 - t) / 0.9, 0, 1)); zeig(oben + Math.sin(p * Math.PI) * 100 * W / W0, KOPFUEBER + 5, da, -1, 0); }
  else if (t > 18.5) { const [x, da, n] = weg(minz, rosa, t - 18.5); zeig(x, boden(0.68) + da * 12, da, 1, n); }
}

// ---------- Der Kopierer ----------
const KY = 288, MAUL = -118;                                     // Fußpunkt; Maulkante über dem Fuß
const kasten = () => layer("br-kopierer", -150, -160, 140, 14, b => {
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
const deckel = () => layer("br-deckel", -110, -80, 110, 8, b => {
  shape(b, box(-52, -50, 60, 10, 2), "#e9e6d2", INK, 3); shape(b, box(-46, -58, 58, 10, 2), "#f7f4e2", INK, 3); shape(b, box(-50, -66, 56, 10, 2), "#e9e6d2", INK, 3);
  shape(b, box(-101, -40, 202, 40, [16, 16, 7, 7]), lin(b, -40, 0, [[0, "#8fb6c6"], [1, "#5b859c"]]), INK, 5.5); b.fillStyle = "rgba(255,255,255,.3)"; b.fillRect(-84, -33, 168, 4);
});
function kopierer(c, s) {
  const t = s.t, g = s.goalT, an = g < JUBEL, x = W / 2, ruhig = s.calm;
  // Beim Tor klappt der Deckel bei jedem Zettelschub auf; sonst atmet er und blinzelt mürrisch
  const schub = ruhig || !an ? 0 : g % 0.62 / 0.62, ende = clamp((JUBEL - g) / 0.5, 0, 1);
  const auf = an ? (ruhig ? 34 : (24 + 38 * back(schub * 2.4) * (1 - smooth(schub * 1.25 - 0.25) * 0.8)) * ende + 9 * (1 - ende)) : 9 + (ruhig ? 0 : Math.sin(t * 1.3) * 2.5);
  const st = an && !ruhig ? Math.sin(schub * TAU) * 0.09 * ende : ruhig ? 0 : Math.sin(t * 1.3) * 0.008, { b, look, lookY } = blick(s, x, 120);
  c.save(); c.translate(x, KY); c.scale(1 - st, 1 + st); blit(c, kasten());
  // Maul: dunkel, unten die Lichtleiste, vorn hängt das Papierfach als Zunge heraus
  shape(c, box(-88, MAUL - auf - 6, 176, auf + 14, 6), "#23303f", INK, 5);
  const leiste = ruhig ? 0 : Math.sin(t * (an ? 5 : 0.9)) * 58; c.fillStyle = an ? "#d9fff0" : "#8fe8cf"; c.fillRect(leiste - 20, MAUL - 1, 40, 4);
  const z = ruhig ? 0 : Math.sin(t * 1.3 + 1) * 3 + (an ? Math.sin(g * 11) * 7 * ende : 0);
  shape(c, q => { q.moveTo(-44, MAUL + 1); q.lineTo(16, MAUL + 1); q.quadraticCurveTo(19, MAUL + 26, 15 + z, MAUL + 47); q.quadraticCurveTo(-14 + z, MAUL + 62, -43 + z, MAUL + 47); q.quadraticCurveTo(-47, MAUL + 26, -44, MAUL + 1); q.closePath(); }, "#ff9d8c", INK, 4.5);
  kurve(c, "rgba(150,52,62,.55)", 3.5, q => { q.moveTo(-14, MAUL + 6); q.quadraticCurveTo(-13, MAUL + 24, -14 + z * 0.8, MAUL + 40); });
  c.translate(0, MAUL - auf); if (!ruhig && an) c.rotate(Math.sin(g * 10) * 0.035 * ende); blit(c, deckel());
  // Froschaugen auf dem Deckel, im Ruhezustand halb zu
  const lid = an ? 0 : !ruhig && Math.sin(t * 0.9) > 0.975 ? 1 : b.y < 120 || b.x < 330 || b.x > W - 330 ? 0.12 : 0.42;
  for (const d of [-1, 1]) {
    const ex = d * 40 + 8, r = 21, ey = -44; shape(c, ell(ex, ey, r, r), "#ffe49a", INK, 5); shape(c, ell(ex + look * 8, ey + (an ? -7 : 3 + lookY * 7), an ? 10 : 8.5), INK, null); shape(c, ell(ex + look * 8 + 3, ey + (an ? -10 : lookY * 7), 2.6), "#fffbe6", null);
    if (lid) { inside(c, ell(ex, ey, r - 1), () => { c.translate(ex, ey); c.rotate(d * (lid < 0.9 ? 0.2 : 0)); c.fillStyle = "#6f98ad"; c.fillRect(-r * 1.4, -r * 1.6, r * 2.8, r * (0.6 + lid * 2)); c.fillStyle = INK; c.fillRect(-r * 1.4, r * (lid * 2 - 1) - 2, r * 2.8, 4.5); }); }
  }
  c.restore();
}

// ---------- Zettel, Haftnotizen, Büroklammern ----------
const zettel = (art, i) => layer(`br-zettel-${art}-${i}`, -24, -28, 24, 28, b => {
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
/** Die Uhr läuft rückwärts */
function zeiger(c, t) {
  const x = X(UHR[0]), y = UHR[1], strich = (w, l) => z => { z.moveTo(x, y); z.lineTo(x + Math.cos(w) * l, y + Math.sin(w) * l); };
  c.lineCap = "round"; kurve(c, INK, 4, strich(-t * 0.04 - 2, 11)); kurve(c, "#e0562f", 3, strich(-Math.floor(t) * TAU / 60 - 1, 18));
}
/** Kleinigkeiten, die ohne Tor leben: blubbernder Spender, sanft atmende Lampe, ein loser Zettel */
function kleinkram(c, s) {
  if (s.calm) return;
  const t = s.t, an = s.goalT < JUBEL, sx = X(SPENDER[0]);
  if (an || t % 7 < 1.6) { c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < (an ? 7 : 3); i++) { const p = (t * (an ? 1.5 : 0.8) + i * 0.37) % 1; c.beginPath(); c.arc(sx + Math.sin(i * 4 + t * 2) * 9, SPENDER[1] - 88 - p * 28, 2.4 + (i % 3), 0, TAU); c.fill(); } }
  c.save(); c.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.4) * Math.sin(t * 0.5); c.globalCompositeOperation = "lighter"; blit(c, layer("br-schein", -130, -90, 130, 90, b => glow(b, 0, 0, 125, "255,246,190", 0.75, 0.68), 0.3), X(620), -20); c.restore();
  const p = (t % 11) / 5; if (!an && p < 1) { c.save(); c.globalAlpha = clamp((1 - p) * 4, 0, 1) * clamp(p * 12, 0, 1); c.translate(W / 2 - 118 - p * 60 + Math.sin(p * 9) * 26, KY - 100 - Math.sin(p * Math.PI) * 74 + p * 40); c.rotate(p * 5); c.scale(0.7, 0.7 * (0.5 + 0.5 * Math.abs(Math.cos(p * 9)))); blit(c, zettel(0, Math.floor(t / 11) % 2)); c.restore(); }
}

// ---------- Hindernisse ----------
const PORTAL = [
  { rgb: "255,120,190", tief: ["#5c1244", "#c03584", "#f56fb0", "#ffaed2", "#ffe6f2", "#ffffff"], blatt: "#ff7db8" },
  { rgb: "90,255,205", tief: ["#0b4a48", "#17997f", "#35d9ac", "#8ff5d2", "#dcfff2", "#ffffff"], blatt: "#3fe0b4" },
];
/** Noclip-Tür, links rosa, rechts minzgrün: Türen, die endlos nach innen laufen, das Blatt zur Feldmitte aufgeschlagen (dort verdeckt es beim Anstoß kein Kopf). Rahmenöffnung = Trefferfläche der Physik. */
function noclip(c, o, q, t, calm) {
  const { w, h } = o, x = q.x, y = q.y, hit = clamp(1 - (t - (o.hitT ?? -9)) / 0.6, 0, 1), cy = y + h * 0.5, i = o.cx < W / 2 ? 0 : 1, d = i ? -1 : 1, { rgb, tief, blatt } = PORTAL[i];
  blit(c, layer("br-tuerlicht-" + i, -130, -140, 130, 140, b => { glow(b, 0, 0, 128, rgb, 0.85, 1.08); glow(b, 0, 0, 80, rgb, 0.6, 1.4); }, 0.3), x, cy); if (hit) glow(c, x, cy, 150, rgb, hit * 0.8);
  if (y + h > G - 20) { c.fillStyle = `rgba(${rgb},.4)`; c.beginPath(); c.ellipse(x, y + h + 5, w * 1.5, 11, 0, 0, TAU); c.fill(); }
  const lauf = calm ? 0.3 : (t * 0.5 + hit * hit * 1.5) % 1;
  c.fillStyle = tief[0]; c.fillRect(x - w / 2, y, w, h);
  for (let j = 0; j < 5; j++) {
    const f = j + 1 - lauf, u = 0.62 ** f, n = Math.floor(f), bw = w * u, bh = h * u;
    c.fillStyle = misch(tief[n], tief[n + 1] ?? tief[n], f - n); c.fillRect(x - bw / 2, cy - bh / 2, bw, bh); c.strokeStyle = "#ffe9a0"; c.lineWidth = 0.8 + 2 * u; c.strokeRect(x - bw / 2, cy - bh / 2, bw, bh);
  }
  c.lineJoin = "round"; for (const [f, l] of [[INK, 14], [hit > 0.3 ? "#fffbe0" : "#ffcf3a", 7]]) { c.strokeStyle = f; c.lineWidth = l; c.strokeRect(x - w / 2 - 2, y - 2, w + 4, h + 4); }
  // Blatt: Kassetten und eine dicke Klinke
  const a = x + d * (w / 2 - 1), e = a + d * 25, m = v => a + (e - a) * v;
  shape(c, poly([[a, y - 1], [e, y - 9], [e, y + h + 7], [a, y + h + 1]]), hit > 0.3 ? "#ffffff" : blatt, INK, 5);
  for (const v of [0.1, 0.58]) shape(c, poly([[m(0.24), y + h * v], [m(0.76), y + h * v - 3], [m(0.76), y + h * (v + 0.32) + 1], [m(0.24), y + h * (v + 0.32)]]), shade(blatt, -0.25), null);
  shape(c, ell(m(0.72), y + h * 0.5, 6.5), "#ffe07a", INK, 3.5);
}
// Letzter Ballkontakt je Röhre (nur fürs Bild; die Spielregel kennt dafür kein Ereignis)
const kontakt = new Map();
function beruehrt(s) {
  const b = (s.view ?? s.st).b; if (!b) return;
  for (const o of s.st.obs ?? []) if (o.t === "plat" && Math.abs(b.x - o.x) < o.w / 2 + b.r + 5 && b.y > o.y - b.r - 5 && b.y < o.y + o.h + b.r + 5) kontakt.set(o.cx, s.t);
}
/** Dickes Kabel, das nach kurzer Strecke in einem Loch in der Luft verschwindet: So kreuzt es weder Uhr noch Türen */
const aufhaengung = () => layer("br-kabel", -20, -76, 20, 6, b => {
  shape(b, ell(0, -62, 15, 6), "#0b4a48", INK, 7); shape(b, ell(0, -62, 15, 6), "#0b4a48", "#8ff5d2", 3);
  b.lineCap = "round"; for (const [f, l] of [[INK, 9], ["#ff9d3c", 4]]) kurve(b, f, l, z => { z.moveTo(0, 2); z.lineTo(0, -61); });
});
function roehre(c, o, q, t, calm) {
  const { w, h } = o, d = t - (kontakt.get(o.cx) ?? -9), hit = d >= 0 ? clamp(1 - d / 0.7, 0, 1) : 0;
  c.translate(q.x, q.y); if (hit && !calm) c.rotate(Math.sin(d * 26) * 0.022 * hit);
  const x0 = -w / 2;
  for (const u of [x0 + 7, -x0 - 7]) blit(c, aufhaengung(), u, 0);
  c.globalCompositeOperation = "lighter"; blit(c, layer("br-roehrenlicht", -150, -60, 150, 60, b => glow(b, 0, 0, 148, "255,240,170", 0.6, 0.38), 0.3), 0, h); c.globalCompositeOperation = "source-over";
  c.fillStyle = lin(c, h, h + 165, [[0, `rgba(255,253,214,${0.42 + hit * 0.35})`], [1, "rgba(255,253,214,0)"]]); c.beginPath(); poly([[x0 + 8, h], [-x0 - 8, h], [-x0 + 34, h + 165], [x0 - 34, h + 165]])(c); c.fill();
  shape(c, box(x0, 0, w, h, 5), "#2b8f98", INK, 5.5); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(x0 + 18, 2.5, w - 36, 2.5);
  shape(c, box(x0 + 14, h * 0.42, w - 28, h * 0.58, 4), hit > 0 ? "#ffffff" : "#fff9c2", INK, 3);
  for (const u of [x0, -x0 - 15]) shape(c, box(u, 0, 15, h, 4), "#ff9d3c", INK, 4);
}

export const BACKROOMS_STYLE = { backrooms: { plat: "#2c6f78", edge: "#fffbd6", block: "#cdb85c", bump: "#e8d982" } };
/** Zeichenhilfen aus render.js hinein, Arena heraus (Vertrag wie arena-plus.js) */
export const makeArenaBackrooms = kit => ({ backrooms: {
  bg(b, R) { halle(b, R); teppich(b, R, kit); },
  mid(c, s) { if (!s.st) { herde(c, s, 0, VORN); return; } beruehrt(s); zeiger(c, s.t); kleinkram(c, s); ausreisser(c, s); kopierer(c, s); if (s.goalT < JUBEL && !s.calm) papierregen(c, s, 40); herde(c, s); },
  lite(c, s) { beruehrt(s); zeiger(c, s.t); kopierer(c, s); if (s.goalT < JUBEL && !s.calm) papierregen(c, s, 18); herde(c, s, VORN); },
  obs(c, o, q, t, el, s) {
    if (o.t === "portal") noclip(c, o, q, t, s.calm); else if (o.t === "plat" && !o.block) roehre(c, o, q, t, s.calm); else return false;
    return true;
  },
  air(c, s) {
    const t = s.calm ? 2 : s.t;
    for (let i = 0; i < 12; i++) { const [u, v] = streu(i + 1), x = u * W + Math.sin(t * 0.3 + i) * 40, y = -180 + (v * 560 + t * 7) % 560; c.fillStyle = `rgba(255,252,214,${0.2 + 0.14 * Math.sin(t * 0.8 + i)})`; c.beginPath(); c.arc(x, y, 3.5 + (i % 3) * 1.6, 0, TAU); c.fill(); }
  },
} });
