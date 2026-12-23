// Stadion und Strand: viel Tiefe, Licht und Leben hinter dem Feld, dazu eine Antwort auf Tore. Reine Zeichnung.
//   bg(b, R)    einmal je Größe in den Hintergrund
//   mid(c, s)   je Bild zwischen Hintergrund und Toren; s: { st, t, x0, x1, goalT, goalI, calm, warm (Aufwärmen, ohne Spielstand), ohne (Namen, die eine Stimmung weglässt: moewen, wolken), zwischen (was sie mitten in der Kulisse ergänzt, stimmung.js), top (Unterkante der Anzeige) }
//   lite(c, s)  sparsame Fassung (Grafik „Schnell“): mid liegt einmal ruhend im Hintergrund, bewegt wird nur beim Tor
// Alle Orte sind auf die normale Feldbreite REF gesetzt und wandern mit der Feldgröße mit (at).
import { W, W0, G, COL } from "../../content/config.js";
import { displayFont, t as trn } from "../../content/i18n.js";
import { drawHead } from "./art.js";
import { INK, TAU, shade } from "./paint.js";
import { blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, star, tile } from "./layers.js";

const FT = 330, HOR = 196;                          // hintere Feldkante; Horizont am Strand
const TEAM = [COL.p1, COL.p2], RGB = ["255,107,26", "34,211,238"];
const SKIN = ["#e9b98f", "#c98b5e", "#8d5a3b", "#f3d2b3", "#a86f4a"], HAIR = ["#2b1d1a", "#5a3a22", "#15141c", "#c98d3a", "#7a3e1d"];
const B3 = "#5b2a4a";                               // Kontur am Strand
export const JUBEL = 3.4;                           // so lange feiert die Kulisse
const at = x => x * W / W0, mid0 = () => W / 2;
const jubel = g => clamp(JUBEL - g, 0, 1);

// ---------- Stadion ----------
/** Ein Zuschauer; up = Arme oben, line = mit Kontur */
function fan(b, x, y, s, col, r, up, line) {
  const skin = SKIN[Math.floor(r() * 5)], hair = HAIR[Math.floor(r() * 5)], w = 9.5 * s;
  b.lineWidth = line ? 2.6 : 0; b.strokeStyle = "#0b1533";
  if (up) { b.beginPath(); for (const d of [-1, 1]) { b.moveTo(x + d * w * 0.8, y + 4 * s); b.lineTo(x + d * w * 1.25, y - 17 * s); } b.lineWidth = 5.4 * s + (line ? 4 : 0); b.strokeStyle = line ? "#0b1533" : shade(skin, -0.2); b.stroke(); if (line) { b.lineWidth = 5 * s; b.strokeStyle = skin; b.stroke(); } }
  b.lineWidth = 2.6; b.strokeStyle = "#0b1533";
  b.beginPath(); b.roundRect(x - w, y, w * 2, 26 * s, [w * 0.8, w * 0.8, 0, 0]); b.fillStyle = col; b.fill(); if (line) b.stroke();
  b.beginPath(); b.arc(x, y - 6 * s, 7.6 * s, 0, TAU); b.fillStyle = skin; b.fill(); if (line) b.stroke();
  b.beginPath(); b.arc(x, y - 7.5 * s, 7.6 * s, Math.PI, TAU); b.fillStyle = r() < 0.25 ? "#f4f6ff" : hair; b.fill();
  if (line && s > 1.2) { b.fillStyle = "#0b1533"; b.beginPath(); b.arc(x - 2.7 * s, y - 4.4 * s, 1.1 * s, 0, TAU); b.arc(x + 2.7 * s, y - 4.4 * s, 1.1 * s, 0, TAU); b.fill(); if (up) { b.beginPath(); b.arc(x, y - 1.4 * s, 2.4 * s, 0, Math.PI); b.fill(); } }
}

function reihe(b, x0, x1, y, s, seed, up, line, dim, M = mid0()) {
  const r = rng(seed);
  for (let x = x0 + r(0, 20); x < x1; x += 23 * s + r(0, 6)) {
    const side = x < M ? 0 : 1, q = r(), col = q < 0.6 ? shade(TEAM[side], -0.08 - r() * 0.22 - dim) : q < 0.78 ? shade("#e8edfa", -dim) : shade("#3a4f92", -dim);
    fan(b, x, y + r(-2, 3), s, col, r, up || q < 0.12, line);
  }
}
const REIHEN = [[118, 0.95], [146, 1.06], [177, 1.18], [211, 1.32], [249, 1.48]];   // Unterrang: Höhe, Größe
const LAMPEN = [-690, -400, 400, 690];
const lampen = () => LAMPEN.map(d => mid0() + at(d));
const lampY = x => -112 - ((x - mid0()) / at(890)) ** 2 * 28;
/** Lichtkegel der Flutlichter */
function kegel(b) {
  const M = mid0();
  lampen().forEach((x, k) => {
    const y = lampY(x) + 28, zx = M + (x - M) * 0.45 + (k % 2 ? 60 : -60);
    b.fillStyle = lin(b, y, G + 30, [[0, "rgba(200,220,255,.20)"], [0.6, "rgba(210,235,255,.07)"], [1, "rgba(210,235,255,0)"]]);
    b.beginPath(); b.moveTo(x - 70, y); b.lineTo(x + 70, y); b.lineTo(zx + 300, G + 30); b.lineTo(zx - 300, G + 30); b.fill();
  });
}
const HR = 80;   // Höhe einer Reihe in der Sammel-Ebene
/** Alle Reihen (sitzend und jubelnd) in einem Bild: jedes Stück davon ist ein einziger Kopiervorgang */
const rang = (x0, x1) => layer("st-reihen", x0, 0, x1, REIHEN.length * 2 * HR, b => REIHEN.forEach(([, q], i) => {
  for (const up of [0, 1]) {
    const oy = (i * 2 + up) * HR;
    inside(b, z => z.rect(x0, oy, x1 - x0, HR - 1), () => reihe(b, x0, x1, oy + 40, q, 200 + i, !!up, true, (up ? 0.14 : 0.2) - i * 0.04));
    // Rang abdunkeln: Spieler und Ball bleiben das Hellste im Bild
    b.save(); b.globalCompositeOperation = "source-atop"; b.fillStyle = `rgba(9,16,54,${up ? 0.2 : 0.36})`; b.fillRect(x0, oy, x1 - x0, HR - 1); b.restore();
  }
}));
function band(c, s, y, h, gross) {
  const { x0, x1, t, goalT: g, goalI: i } = s, on = g < JUBEL;
  c.save(); c.beginPath(); c.rect(x0, y, x1 - x0, h); c.clip();
  if (on) {
    // laufende Pfeile Richtung Tor in der Farbe des Schützen
    c.fillStyle = TEAM[i]; c.fillRect(x0, y, x1 - x0, h);
    const d = i ? -1 : 1, off = s.calm ? 0 : ((g * 300) % 180) * d;
    for (const [f, dx] of [[INK, 0], ["#fff6d8", 90]]) {
      c.fillStyle = f; c.beginPath();
      for (let x = Math.floor(x0 / 180) * 180 - 180 + dx + off; x < x1 + 180; x += 180) { c.moveTo(x, y); c.lineTo(x + 30 * d, y + h / 2); c.lineTo(x, y + h); c.lineTo(x + 26 * d, y + h); c.lineTo(x + 56 * d, y + h / 2); c.lineTo(x + 26 * d, y); c.closePath(); }
      c.fill();
    }
  } else {
    const w = gross ? 1080 : 720;
    tile(c, layer(gross ? "st-bande" : "st-balkon", 0, y, w, y + h, b => {
      b.fillStyle = gross ? "#142a78" : "#101d52"; b.fillRect(0, y, w, h);
      b.font = `${gross ? 24 : 15}px ${displayFont()}`; b.textBaseline = "middle"; b.textAlign = "center";
      for (let k = 0; k < 4; k++) {
        b.fillStyle = k % 2 ? "#ffe14d" : "#f7f5ef"; b.fillText("HEADSTARS", (k + 0.43) * w / 4, y + h / 2 + 1);   // i18n-ok: Marke
        b.fillStyle = k % 2 ? COL.p1 : COL.p2; b.beginPath(); star((k + 0.93) * w / 4, y + h / 2, h * 0.12, h * 0.27)(b); b.fill();
      }
    }), s.calm ? 0 : t * 50, x0, x1);
  }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.moveTo(x0, y + h); c.lineTo(x1, y + h); c.stroke();
}
function fahne(c, x, y, i, t, k) {
  c.save(); c.translate(x, y + 60); c.rotate(Math.sin(t * 2.2 * k + x) * 0.32 * k); c.lineCap = "round";
  c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -124); c.stroke(); c.lineWidth = 4; c.strokeStyle = "#d9e2ff"; c.stroke();
  const d = i ? -1 : 1, f = q => Math.sin(t * 6 - q * 4 + x) * 8 * q;
  shape(c, q => { q.moveTo(0, -122); for (let j = 1; j <= 6; j++) q.lineTo(d * j * 17, -122 + f(j / 6)); for (let j = 6; j >= 0; j--) q.lineTo(d * j * 17, -64 + f(j / 6)); q.closePath(); }, TEAM[i], INK, 4);
  c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); star(d * 51, -93 + f(0.5), 9, 20)(c); c.fill(); c.restore();
}
function rauch(c, xs, g, rgb, calm) {
  const a = clamp(g * 3, 0, 1) * jubel(g), z = calm ? 0 : g;   // weniger Bewegung: Schwaden stehen, blenden nur auf und ab
  for (const [k, x] of xs.entries()) {
    glow(c, x, 262, 50, "255,250,220", a);
    for (let j = 0; j < 6; j++) { const ph = (z * 0.62 + j / 6 + k * 0.1) % 1; c.fillStyle = `rgba(${rgb},${0.5 * a * (1 - ph)})`; c.beginPath(); c.arc(x + Math.sin(j * 2.1 + z * 1.4) * 26 * ph + ph * 26, 256 - ph * 190, 18 + ph * 46, 0, TAU); c.fill(); }
  }
}
// Videowürfel: Köpfe und Spielstand, beim Tor der Jubelnde. Beim Aufwärmen zählt nichts: „VS“ statt des Stands
const CW = 296, CH = 142, CY = 8;
const schirmform = x => box(x - CW / 2 + 3, CY + 3, CW - 6, CH - 6, 6);
const zeilen = (z, x) => { z.fillStyle = "rgba(10,18,48,.14)"; for (let y = CY; y < CY + CH; y += 6) z.fillRect(x - CW / 2, y, CW, 2); };
/** Text mit Kontur, höchstens max breit */
function wort(z, txt, x, y, size, max) {
  z.font = `${size}px ${displayFont()}`; z.textAlign = "center"; z.textBaseline = "middle"; z.lineJoin = "round";
  const k = Math.min(1, max / z.measureText(txt).width);
  z.save(); z.translate(x, y); z.scale(k, k); z.lineWidth = size * 0.24; z.strokeStyle = INK; z.strokeText(txt, 0, 0); z.fillStyle = "#fff"; z.fillText(txt, 0, 0); z.restore();
}
/** Hängt immer unter der Spielstand-Anzeige (flache Bildschirme zeigen oben weniger); wird es dort eng, kleiner oder gar nicht */
function wuerfel(c, s) {
  const oben = Math.max(CY - 12, (s.top ?? -999) + 8), k = Math.min(1, (FT - 46 - oben) / (CH + 24)), x = mid0();
  if (k < 0.55) return;
  c.save(); c.translate(x, oben); c.scale(k, k); c.translate(-x, 12 - CY); wuerfelBild(c, s); c.restore();
}
function wuerfelBild(c, s) {
  const { st, t, goalT: g, goalI: i } = s, x = mid0(), y = CY;
  blit(c, layer("st-wuerfel", x - 190, -120, x + 190, y + CH + 16, b => {
    b.strokeStyle = INK; b.lineWidth = 9; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(x + d * 110, y); b.lineTo(x + d * 90, -104); } b.stroke(); b.strokeStyle = "#7d95dd"; b.lineWidth = 4; b.stroke();
    shape(b, box(x - CW / 2 - 12, y - 12, CW + 24, CH + 24, 16), linX(b, x - 160, x + 160, [[0, "#3e5cb6"], [0.5, "#6d8ce6"], [1, "#3e5cb6"]]), INK, 5); shape(b, box(x - CW / 2, y, CW, CH, 8), "#0a1230", INK, 4);
  }));
  if (g < JUBEL) {
    inside(c, schirmform(x), () => {
      c.fillStyle = TEAM[i]; c.fillRect(x - CW / 2, y, CW, CH); c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath();
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + (s.calm ? 0 : g * 0.8); c.moveTo(x - 72, y + 78); c.arc(x - 72, y + 78, 330, a, a + 0.26); c.closePath(); } c.fill();
      drawHead(c, st.p[i].ch, x - 76, y + 82 - (s.calm ? 0 : Math.abs(Math.sin(g * 9)) * 9), 41, { dir: 1, mood: "happy", look: 0, t });
      blit(c, layer("st-tor", x - 24, y, x + 142, y + CH, b => { wort(b, trn("goal.goal"), x + 58, y + 74, 54, 146); }));
      zeilen(c, x);
    });
    return;
  }
  blit(c, layer(`st-stand${s.warm ? "warm" : st.s}|${st.p[0].ch}|${st.p[1].ch}`, x - CW / 2, y, x + CW / 2, y + CH, b => inside(b, schirmform(x), () => {
    b.fillStyle = "#14235c"; b.fillRect(x - CW / 2, y, CW, CH);
    for (const k of [0, 1]) { const d = k ? 1 : -1; b.fillStyle = TEAM[k]; b.globalAlpha = 0.9; b.beginPath(); poly([[x + d * 148, y], [x + d * 62, y], [x + d * 40, y + CH], [x + d * 148, y + CH]])(b); b.fill(); b.globalAlpha = 1; drawHead(b, st.p[k].ch, x + d * 98, y + 78, 33, { dir: -d, look: k ? Math.PI : 0, t: 0 }); }
    wort(b, s.warm ? "VS" : `${st.s[0]}:${st.s[1]}`, x, y + 74, 40, 92); zeilen(b, x);
  })));
}
/** Suchscheinwerfer in Teamfarbe schwenken zum Tor */
function scheinwerfer(c, g, i, calm) {
  const a = 0.34 * jubel(g) * clamp(g * 5, 0, 1), ziel = i ? 150 : W - 150;
  lampen().forEach((x, k) => {
    const y = lampY(x), sx = ziel + (calm ? 0 : Math.sin(g * 3 + k * 1.7) * 260 * clamp(1.2 - g * 0.3, 0.3, 1));
    c.fillStyle = lin(c, y, G, [[0, `rgba(${RGB[i]},${a})`], [1, `rgba(${RGB[i]},0)`]]);
    c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x + 26, y); c.lineTo(sx + 120, G); c.lineTo(sx - 120, G); c.fill();
  });
}
/** Einzelne Kamerablitze auf den Rängen: klein, jeder an anderer Stelle */
function kameras(c, s, n) {
  c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath();
  for (let i = 0; i < n; i++) {
    const u0 = s.t * 3 + i * 0.37, ph = (u0 % 1) * 2.4; if (ph > 1) continue;
    const h = Math.sin(Math.floor(u0) * 127.1 + i * 311.7) * 43758.5, u = h - Math.floor(h), q = 14 * (1 - ph);
    star(s.x0 + 60 + ((u * 7919) % 1) * (s.x1 - s.x0 - 120), -60 + ((u * 104729) % 1) * 320, q * 0.22, q, 4)(c);
  }
  c.fill();
}
const FAHNEN = [[-700, 190, 0], [-350, 168, 0], [350, 168, 1], [700, 190, 1]];
const rauchX = i => (i ? [250, 520, 780] : [-780, -520, -250]).map(d => mid0() + at(d));

const stadion = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0, M = mid0();
    b.fillStyle = lin(b, R.y0, 100, [[0, "#070d2b"], [0.5, "#142a6b"], [1, "#2d4fa8"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    const r = rng(12345); for (let i = 0; i < 60; i++) { b.fillStyle = `rgba(255,255,255,${r(0.2, 0.8)})`; const q = r(1.2, 3); b.fillRect(r(R.x0, R.x1), r(R.y0, -150), q, q); }
    // Oberrang: ruhig und dunkler, liegt hinter dem Licht
    b.fillStyle = "#12204f"; b.beginPath(); b.moveTo(R.x0, -118); b.quadraticCurveTo(M, -72, R.x1, -118); b.lineTo(R.x1, 96); b.lineTo(R.x0, 96); b.fill();
    for (let i = 0; i < 6; i++) { const y = -78 + i * 24; b.fillStyle = "rgba(4,9,34,.4)"; b.fillRect(R.x0, y + 18, w, 5); reihe(b, R.x0, R.x1, y, 0.72 + i * 0.03, 40 + i, false, false, 0.34 - i * 0.03); }
    b.fillStyle = lin(b, -120, 70, [[0, "rgba(9,16,54,.75)"], [1, "rgba(9,16,54,.18)"]]); b.fillRect(R.x0, -120, w, 192);
    // Aufgänge
    for (const x of [-640, -330, 330, 640].map(d => M + at(d))) shape(b, box(x - 24, 8, 48, 60, 4), "#0a1230", "#2d4488", 4);
    // Dach mit Fachwerk und Lichtleiste
    b.fillStyle = "#1c2f6d"; b.beginPath(); b.moveTo(R.x0, -164); b.quadraticCurveTo(M, -118, R.x1, -164); b.lineTo(R.x1, -122); b.quadraticCurveTo(M, -74, R.x0, -122); b.closePath(); b.fill(); b.lineWidth = 5; b.strokeStyle = INK; b.stroke(); b.save(); b.clip();
    b.strokeStyle = "#3b57ab"; b.lineWidth = 5; for (let x = Math.floor(R.x0 / 64) * 64; x < R.x1; x += 64) { b.beginPath(); b.moveTo(x, -90); b.lineTo(x + 32, -170); b.lineTo(x + 64, -90); b.stroke(); } b.restore();
    // Flutlicht: Bänke mit je acht Lampen, ganz im Bild
    for (const x of lampen()) { const y = lampY(x); glow(b, x, y, 210, "190,215,255", 0.75); shape(b, box(x - 78, y - 28, 156, 56, 9), "#e4ebff", INK, 5); b.fillStyle = "#23346f"; b.fillRect(x - 70, y - 20, 140, 40); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { b.fillStyle = "#fffef0"; b.beginPath(); b.arc(x - 52 + i * 34.6, y - 10 + j * 20, 9, 0, TAU); b.fill(); } }
    // Balkon zwischen den Rängen und Boden des Unterrangs
    b.fillStyle = "#0c1740"; b.fillRect(R.x0, 70, w, FT - 70); shape(b, c => c.rect(R.x0 - 9, 72, w + 18, 30), "#0a1230", "#33509f", 4);
    // Rasen: Mähstreifen, Lichtinseln unter jeder Lampe, Schatten der Bande
    pitch(b, R, "#2fb95c", "#25a24f", null);
    b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); b.globalCompositeOperation = "lighter";
    for (const [x, y, q, a] of [[M, 470, 520, 0.3], [M - at(560), 520, 360, 0.2], [M + at(560), 520, 360, 0.2]]) glow(b, x, y, q, "214,255,170", a, 0.36); b.restore();
    b.fillStyle = "rgba(0,50,30,.12)"; for (const [y, h] of [[352, 24], [404, 34], [476, 46], [574, 62]]) b.fillRect(R.x0, y, w, h);
    b.fillStyle = lin(b, FT, FT + 70, [[0, "rgba(3,24,40,.5)"], [1, "rgba(3,24,40,0)"]]); b.fillRect(R.x0, FT, w, 70);
    fieldLines(b, "rgba(255,255,255,.85)", R);
    kegel(b);
    front(b, R, "", "#0a3028", "", true);
  },
  mid(c, s) {
    const { t, st, x0, x1, goalT: g, goalI: i, calm } = s, on = g < JUBEL, M = mid0();
    band(c, s, 74, 26, false);
    if (s.still) for (const [k, [y, q]] of REIHEN.entries()) reihe(c, x0, x1, y, q, 200 + k, false, true, 0.45 - k * 0.04);
    else {
      // Reihen in Stücken: La Ola läuft durch; beim Tor springt die Seite des Schützen mit Armen oben. Ruhige Nachbarn
      // gehen in einem Kopiervorgang
      const n = 12, l = rang(x0, x1), sh = Math.floor((HR - 1) * l.sc), px = k => Math.round(k * l.cv.width / n), wo = k => x0 + (k + 0.5) * (x1 - x0) / n;
      const stueck = (r, a, e, hop, up) => { if (e > a) c.drawImage(l.cv, px(a), Math.round((r * 2 + up) * HR * l.sc), px(e) - px(a), sh, x0 + px(a) / l.sc, REIHEN[r][0] - 40 - hop, (px(e) - px(a)) / l.sc, sh / l.sc); };
      for (let r = 0; r < REIHEN.length; r++) {
        const ruhe = on || calm ? 0 : Math.abs(Math.sin(t * 3 + r * 2)) * 1.5; let a = 0;
        for (let k = 0; k < n; k++) {
          const mine = on && (wo(k) < M ? 0 : 1) === i, ola = on || calm ? 0 : Math.max(0, Math.sin(t * 1.5 - k * 0.62)) ** 10;
          if (!mine && ola < 0.03) continue;
          stueck(r, a, k, ruhe, 0); a = k + 1;
          stueck(r, k, k + 1, calm ? 0 : mine ? Math.abs(Math.sin(t * 9 + k * 1.3 + r)) * 13 * jubel(g) : ola * 9 + ruhe, mine || ola > 0.35 ? 1 : 0);
        }
        stueck(r, a, n, ruhe, 0);
      }
    }
    blit(c, layer("st-kegel", x0, 102, x1, FT - 40, b => inside(b, z => z.rect(x0, 102, x1 - x0, FT - 142), () => kegel(b)), 0.5));
    for (const [x, y, k] of FAHNEN) fahne(c, M + at(x), y, k, calm ? 0.6 : t, on && i === k && !calm ? 1.7 : 1);
    if (on) rauch(c, rauchX(i), g, RGB[i], calm);
    if (st) wuerfel(c, s);
    band(c, s, FT - 40, 38, true);
    if (on) scheinwerfer(c, g, i, calm);
    if (!calm && !s.still) kameras(c, s, on ? 9 : 2);
  },
  lite(c, s) {
    const { goalT: g, goalI: i, x0, x1 } = s, on = g < JUBEL, M = mid0(), l = rang(x0, x1);   // schon vor dem ersten Tor anlegen, sonst stockt es dort
    if (on) {   // die Seite des Schützen springt als Ganzes
      const half = Math.round(l.cv.width * (M - x0) / (x1 - x0)), a = i ? half : 0, n = i ? l.cv.width - half : half, sh = Math.floor((HR - 1) * l.sc), hop = s.calm ? 0 : Math.abs(Math.sin(g * 8)) * 9 * jubel(g);
      REIHEN.forEach(([y], r) => c.drawImage(l.cv, a, Math.round((r * 2 + 1) * HR * l.sc), n, sh, x0 + a / l.sc, y - 40 - hop, n / l.sc, sh / l.sc));
      for (const [x, y, k] of FAHNEN) if (k === i) fahne(c, M + at(x), y, k, s.calm ? 0.6 : s.t, 1);
      band(c, s, FT - 40, 38, true);
    }
    wuerfel(c, s);
  },
});

// ---------- Strand ----------
/** Segelboot, um den Fußpunkt gezeichnet */
function boot(b, col) { const L = "#5b2a63"; shape(b, poly([[4, -14], [4, -104], [58, -20]]), "#fff6e2", L, 4); shape(b, poly([[-4, -14], [-4, -86], [-44, -20]]), col, L, 4); shape(b, q => { q.moveTo(-54, -8); q.lineTo(62, -8); q.quadraticCurveTo(50, 16, 30, 16); q.lineTo(-34, 16); q.quadraticCurveTo(-50, 12, -54, -8); q.closePath(); }, "#fff", L, 4); b.fillStyle = col; b.fillRect(-46, 0, 98, 5); }
function bar(b) {
  const x = 0, y = FT + 14; b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(x - 10, y + 2, 170, 13, 0, 0, TAU); b.fill();
  b.fillStyle = "#6d2f58"; b.fillRect(x - 122, 160, 244, 130); for (const [k, col] of ["#ffd23f", "#5fd0c0", "#ff6f91", "#fff6e2", "#ff9d4a"].entries()) shape(b, box(x - 84 + k * 38, 210, 17, 40, 5), col, B3, 3); b.fillStyle = "#a85a4a"; b.fillRect(x - 112, 250, 224, 8);
  for (const d of [-1, 1]) shape(b, box(x + d * 124 - 9, 146, 18, y - 146, 4), "#a8653f", B3, 5);
  shape(b, box(x - 144, 266, 288, 22, 6), "#e79a5c", B3, 5); shape(b, box(x - 132, 288, 264, y - 288, 4), "#c9744a", B3, 5); b.strokeStyle = "rgba(91,42,74,.55)"; b.lineWidth = 4; for (let k = -3; k < 4; k++) { b.beginPath(); b.moveTo(x + k * 38, 290); b.lineTo(x + k * 38, y - 2); b.stroke(); }
  // Strohdach
  const p = c => { c.moveTo(x - 190, 168); c.lineTo(x - 92, 76); c.lineTo(x + 92, 76); c.lineTo(x + 190, 168); for (let k = 9; k >= -9; k--) c.lineTo(x + k * 20, 168 + (k % 2 ? 17 : 3)); c.closePath(); }; shape(b, p, lin(b, 76, 184, [[0, "#ffd37a"], [1, "#d98a44"]]), B3, 5); inside(b, p, () => { b.strokeStyle = "rgba(140,74,40,.5)"; b.lineWidth = 4; for (let k = -9; k < 10; k++) { b.beginPath(); b.moveTo(x + k * 10, 74); b.lineTo(x + k * 21, 188); b.stroke(); } });
}
function schirm(b, x, y, [c1, c2], a) { b.save(); b.translate(x, y); b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(14, 2, 96, 11, 0, 0, TAU); b.fill(); b.rotate(a); shape(b, box(-5, -190, 10, 190, 4), "#fff6e2", B3, 4); const p = c => { c.moveTo(-116, -138); c.quadraticCurveTo(-88, -212, 0, -214); c.quadraticCurveTo(88, -212, 116, -138); c.quadraticCurveTo(97, -152, 77, -138); c.quadraticCurveTo(58, -152, 39, -138); c.quadraticCurveTo(19, -152, 0, -138); c.quadraticCurveTo(-19, -152, -39, -138); c.quadraticCurveTo(-58, -152, -77, -138); c.quadraticCurveTo(-97, -152, -116, -138); c.closePath(); }; shape(b, p, c1, null); inside(b, p, () => { b.fillStyle = c2; for (const [u, v] of [[-77, -39], [0, 39], [77, 120]]) { b.beginPath(); b.moveTo(0, -216); b.quadraticCurveTo(u * 0.9, -200, u, -130); b.lineTo(v, -130); b.quadraticCurveTo(v * 0.9, -200, 0, -216); b.fill(); } }); shape(b, p, null, B3, 5); shape(b, ell(0, -218, 7), c1, B3, 4); b.restore(); }
function liege(b, x, y, col) { shape(b, poly([[x - 46, y - 24], [x + 20, y - 24], [x + 52, y - 60], [x + 62, y - 54], [x + 28, y - 13], [x - 46, y - 13]]), col, B3, 4); b.strokeStyle = B3; b.lineWidth = 6; b.beginPath(); b.moveTo(x - 34, y - 12); b.lineTo(x - 34, y); b.moveTo(x + 22, y - 12); b.lineTo(x + 22, y); b.stroke(); }
function gast(c, x, y, i, o, hoch) {
  blit(c, layer(`sa-gast${i}${o}${hoch ? 1 : 0}`, -44, -96, 44, 8, b => {
    const skin = SKIN[(i * 2 + o) % 5], arm = up => { for (const [w, col] of [[14, B3], [7.5, skin]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 13, -40); b.lineTo(d * (up ? 25 : 21), up ? -74 : -20); } b.stroke(); } }; arm(hoch);
    for (const [w, col] of [[14, B3], [7.5, skin]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.moveTo(-7, -14); b.lineTo(-7, 0); b.moveTo(7, -14); b.lineTo(7, 0); b.stroke(); }
    shape(b, box(-15, -48, 30, 36, 9), TEAM[i], B3, 4); b.fillStyle = "rgba(255,255,255,.7)"; b.fillRect(-13, -36, 26, 6); shape(b, ell(0, -62, 15), skin, B3, 4);
    if (o === 0) shape(b, q => { q.arc(0, -65, 15, Math.PI, 0); q.closePath(); }, HAIR[i + 1], B3, 4); else if (o === 1) { shape(b, ell(0, -70, 27, 6), "#ffe39a", B3, 4); shape(b, q => { q.arc(0, -72, 13, Math.PI, 0); q.closePath(); }, "#ffe39a", B3, 4); } else { shape(b, q => { q.arc(0, -64, 16, Math.PI * 0.95, Math.PI * 0.05); q.closePath(); }, "#f2b33f", B3, 4); shape(b, box(-13, -64, 26, 7, 3), B3, null); }
    b.fillStyle = B3; if (o !== 2) { b.beginPath(); b.arc(-5, -59, 2, 0, TAU); b.arc(5, -59, 2, 0, TAU); b.fill(); } b.beginPath(); b.arc(0, -55, 4, 0, Math.PI); b.fill();
  }), x, y);
}
function palme(c, x, y, d, q, t, ph) {
  blit(c, layer(`sa-stamm${d}${q}`, -120 * q, -350 * q, 130 * q, 14, b => { b.scale(q, q); const p = z => { z.moveTo(-22, 0); z.quadraticCurveTo(d * 30 - 14, -150, d * 18 - 9, -304); z.lineTo(d * 18 + 10, -304); z.quadraticCurveTo(d * 46 + 12, -150, 22, 0); z.closePath(); }; b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(8, 2, 62, 11, 0, 0, TAU); b.fill(); shape(b, p, linX(b, -20, 60, d > 0 ? [[0, "#6b2f4f"], [1, "#d07a4e"]] : [[0, "#d07a4e"], [1, "#6b2f4f"]]), "#3d1840", 6); inside(b, p, () => { b.strokeStyle = "rgba(61,24,64,.55)"; b.lineWidth = 5; for (let k = 0; k < 11; k++) { b.beginPath(); b.moveTo(-40, -k * 28 - 8); b.quadraticCurveTo(d * 20, -k * 28 + 6, d * 80, -k * 28 - 8); b.stroke(); } }); }), x, y);
  // Wedel in zwei Lagen, die sich gegeneinander wiegen
  const wedel = b => { const p = z => { z.moveTo(0, 0); z.quadraticCurveTo(74, -62, 176, 42); z.lineTo(150, 36); z.lineTo(148, 54); z.lineTo(122, 26); z.lineTo(114, 46); z.lineTo(90, 14); z.lineTo(78, 34); z.lineTo(56, 6); z.lineTo(42, 20); z.closePath(); }; shape(b, p, lin(b, -40, 50, [[0, "#3aa06a"], [1, "#1c5f5a"]]), "#3d1840", 5); b.strokeStyle = "rgba(255,190,120,.6)"; b.lineWidth = 4; b.beginPath(); b.moveTo(8, -5); b.quadraticCurveTo(76, -50, 160, 28); b.stroke(); };
  const krone = [[0.3, 2.7, -0.35, 3.45], [-1.0, 4.1, 1.0, 2.1]].map((w, k) => layer(`sa-krone${k}${q}`, -190 * q, -190 * q, 190 * q, 210 * q, b => {
    b.scale(q, q); for (const a of w) { b.save(); const flip = Math.cos(a) < 0; if (flip) b.scale(-1, 1); b.rotate(flip ? Math.PI - a : a); wedel(b); b.restore(); }
  }));
  c.save(); c.translate(x + d * 18 * q, y - 304 * q);
  krone.forEach((l, k) => { c.save(); c.rotate(Math.sin(t * 1.3 + ph + k * 1.7) * 0.045); blit(c, l); c.restore(); });
  for (const [dx, dy] of [[-9, 8], [10, 11]]) shape(c, ell(dx * q, dy * q, 11 * q), "#8a4a3a", "#3d1840", 4); c.restore();
}

const WAND = [...Array(11).keys()].map(k => [-178 + k / 10 * 356, 186 + Math.sin(k / 10 * Math.PI) * 26]);
const LICHT = ["255,225,77", "255,111,145", "95,220,200"];
function lichter(c, x, t, on, g, calm) {
  blit(c, layer("sa-kette", -190, 170, 190, 220, b => { b.lineWidth = 3; b.strokeStyle = B3; b.beginPath(); WAND.forEach(([u, y], k) => (k ? b.lineTo(u, y) : b.moveTo(u, y))); b.stroke(); }), x);
  WAND.forEach(([u, y], k) => {
    const l = layer("sa-licht" + (k % 3), -24, -24, 24, 24, b => { glow(b, 0, 0, 24, LICHT[k % 3], 0.75); shape(b, ell(0, 0, 6.5), `rgb(${LICHT[k % 3]})`, B3, 2.5); });
    c.globalAlpha = calm ? 0.9 : 0.8 + 0.2 * Math.sin((on ? g * 7 : t * 2) + k * (on ? 2.1 : 1)); blit(c, l, x + u, y + 6);
  });
  c.globalAlpha = 1;
}
function moewen(c, t, x0, x1, g) {
  const L = x1 - x0 + 180;
  for (const [w, col] of [[8, "#6b2f73"], [3.6, "#fff"]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (let i = 0; i < 5; i++) { const x = x0 - 90 + ((t * (34 + i * 7) + i * 410 + (g < JUBEL ? g * 160 : 0)) % L), y = -90 + (i * 53) % 150 + Math.sin(t + i) * 10, f = Math.sin(t * 5 + i * 2) * 10; c.moveTo(x - 23, y - f); c.quadraticCurveTo(x - 9, y - 9, x, y); c.quadraticCurveTo(x + 9, y - 9, x + 23, y - f); }
    c.stroke();
  }
}
const RAKETEN = [[-330, -60, 0.1, 0], [300, -90, 0.5, 1], [-40, -40, 0.95, 2], [480, -70, 1.3, 0], [-520, -80, 1.45, 1], [130, -70, 1.7, 0], [-250, -100, 2.1, 2]];
/** Feuerwerk über dem Meer mit Spiegelung; der Himmel wird dabei dunkler, damit es vor dem Abendrot steht */
function feuerwerk(c, s, n = RAKETEN.length) {
  const { goalT: g, goalI: i, x0, x1, calm } = s, M = mid0();
  if (!s.lite) { c.fillStyle = `rgba(48,16,92,${0.5 * clamp(g * 3, 0, 1) * clamp((JUBEL - g) * 1.5, 0, 1)})`; c.fillRect(x0, s.y0, x1 - x0, HOR - s.y0); }
  c.lineCap = "round";
  RAKETEN.slice(0, n).forEach(([dx, y, t0, f], k) => {
    const e = g - t0; if (e < 0 || e > 1.4) return;
    const x = M + at(dx), col = [RGB[i], LICHT[0], "255,255,255"][f], q = calm ? 140 : eo(e / 0.8) * 165, a = clamp((1.4 - e) * 1.6, 0, 1) * (calm ? clamp(e * 3, 0, 1) : 1), fall = calm ? 0 : e * e * 24;
    if (!s.lite) { c.globalAlpha = a; blit(c, layer("sa-schein" + col, -220, -220, 220, 220, b => glow(b, 0, 0, 220, col, 0.6), 0.5), x, y); c.globalAlpha = 1; }
    for (const [w, st] of [[11, `rgba(74,22,96,${a})`], [6, `rgba(${col},${a})`]]) {
      c.strokeStyle = st; c.lineWidth = w; c.beginPath();
      for (let j = 0; j < 16; j++) { const an = j / 16 * TAU + k, r = q * (j % 2 ? 1 : 0.62); c.moveTo(x + Math.cos(an) * r * 0.68, y + Math.sin(an) * r * 0.68 + fall * 0.8); c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r + fall); }
      c.stroke();
    }
    c.fillStyle = `rgba(${col},${0.5 * a})`; c.beginPath();
    for (let z = 0; z < 4; z++) { const wx = x + Math.sin(z * 2 + g * 4) * 14, rx = 70 + z * 16; c.moveTo(wx + rx, HOR + 18 + z * 22); c.ellipse(wx, HOR + 18 + z * 22, rx, 4 + z, 0, 0, TAU); }
    c.fill();
  });
}
const GAESTE = [[250, 0, 0], [318, 0, 1], [556, 0, 2], [612, 0, 0], [1150, 1, 1], [1340, 1, 2], [1535, 1, 0], [1590, 1, 1]];
function gaeste(c, s, nur) {
  const { t, goalT: g, goalI: gi, calm } = s, on = g < JUBEL;
  GAESTE.forEach(([x, i, o], k) => {
    if (nur && i !== gi) return;
    const hop = calm ? 0 : on ? Math.abs(Math.sin(g * 9 + k)) * 17 * jubel(g) : Math.max(0, Math.sin(t * 1.8 + k * 2)) * 2;
    gast(c, at(x), FT + 14 - hop, i, o, on && gi === i);
  });
}

/** Himmel am Abend; bg nimmt auch einen anderen (stimmung.js) */
function abendhimmel(b, R) {
  const w = R.x1 - R.x0, M = mid0();
  b.fillStyle = lin(b, R.y0, HOR, [[0, "#3a1d78"], [0.3, "#a0368f"], [0.58, "#ff5f8f"], [0.82, "#ff9d63"], [1, "#ffd97a"]]); b.fillRect(R.x0, R.y0, w, HOR - R.y0);
  const r = rng(5); for (let i = 0; i < 40; i++) { b.fillStyle = `rgba(255,240,255,${r(0.2, 0.7)})`; const q = r(1.5, 3); b.fillRect(r(R.x0, R.x1), r(R.y0, -130), q, q); }
  glow(b, M, HOR, 620, "255,226,140", 0.85);
  // Sonnenstrahlen
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, HOR - R.y0); b.clip(); for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI; b.fillStyle = "rgba(255,236,160,.13)"; b.beginPath(); b.moveTo(M, HOR); b.lineTo(M + Math.cos(a - 0.07) * 1300, HOR + Math.sin(a - 0.07) * 1300); b.lineTo(M + Math.cos(a + 0.07) * 1300, HOR + Math.sin(a + 0.07) * 1300); b.fill(); } b.restore();
  b.save(); b.beginPath(); b.arc(M, HOR, 138, Math.PI, TAU); b.closePath(); b.clip(); b.fillStyle = lin(b, HOR - 138, HOR, [[0, "#fff3a6"], [1, "#ffb14f"]]); b.fillRect(M - 140, HOR - 140, 280, 140); b.fillStyle = "rgba(255,110,130,.72)"; for (let i = 0; i < 5; i++) b.fillRect(M - 140, HOR - 72 + i * 15, 280, 4 + i); b.restore();
}
const strand = ({ fieldLines, front }) => ({
  bg(b, R, himmel = abendhimmel) {
    const w = R.x1 - R.x0, M = mid0();
    himmel(b, R);
    // Inseln im Dunst
    for (const [x, q, h, col] of [[230, 330, 104, "#b64a86"], [1530, 400, 148, "#a83f84"], [1290, 190, 54, "#c4568a"]].map(([x0, ...o]) => [at(x0), ...o])) { b.fillStyle = col; b.beginPath(); b.moveTo(x - q, HOR); b.bezierCurveTo(x - q * 0.5, HOR - h * 0.2, x - q * 0.3, HOR - h, x - q * 0.08, HOR - h); b.lineTo(x + q * 0.07, HOR - h * 0.94); b.bezierCurveTo(x + q * 0.3, HOR - h * 0.8, x + q * 0.5, HOR - h * 0.12, x + q, HOR); b.fill(); b.fillStyle = "rgba(255,196,130,.45)"; b.beginPath(); const d = x < M ? 1 : -1; b.moveTo(x, HOR); b.lineTo(x + d * q * 0.02, HOR - h * 0.95); b.bezierCurveTo(x + d * q * 0.3, HOR - h * 0.7, x + d * q * 0.5, HOR - h * 0.12, x + d * q * 0.92, HOR); b.fill(); }
    // Meer
    b.fillStyle = lin(b, HOR, FT, [[0, "#ff9c7a"], [0.18, "#c9599b"], [0.55, "#6b48ac"], [1, "#2f86c4"]]); b.fillRect(R.x0, HOR, w, FT - HOR);
    // Sand
    b.fillStyle = lin(b, FT, R.y1, [[0, "#d08a58"], [0.35, "#eebb78"], [1, "#ffdf9f"]]); b.fillRect(R.x0, FT - 14, w, R.y1 - FT + 14);
    b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); b.globalCompositeOperation = "lighter"; glow(b, M, FT + 30, 700, "255,190,110", 0.32, 0.4); b.restore();
    b.lineCap = "round"; for (let i = 0; i < 11; i++) { const y = FT + 34 + i * i * 3.1 + i * 6; b.strokeStyle = `rgba(160,92,52,${0.12 + i * 0.012})`; b.lineWidth = 2 + i * 0.35; b.beginPath(); for (let x = R.x0; x <= R.x1; x += 16) b.lineTo(x, y + Math.sin(x * (0.022 - i * 0.0009) + i * 2.1) * (2 + i * 0.7)); b.stroke(); b.strokeStyle = "rgba(255,246,210,.4)"; b.beginPath(); for (let x = R.x0; x <= R.x1; x += 16) b.lineTo(x, y + 4 + Math.sin(x * (0.022 - i * 0.0009) + i * 2.1) * (2 + i * 0.7)); b.stroke(); }
    fieldLines(b, "rgba(255,255,255,.85)", R);
    for (const [x, y, q] of [[300, 690, 1], [1330, 694, 1.1], [980, 700, 0.8]]) shape(b, star(at(x), y, 7 * q, 17 * q, 5, -Math.PI / 2, 0.6), "#ff7f6b", "#7a2f4c", 3);
    front(b, R, "", "#5a2a5c", "", true);
  },
  mid(c, s) {
    const { x0, x1, goalT: g, calm } = s, t = calm ? 2 : s.t, on = g < JUBEL, M = mid0();
    // Sonnenspur auf dem Wasser und laufende Wellen
    c.lineCap = "round";
    for (let i = 0; i < 9; i++) { const u = i / 8, y = HOR + 7 + u * u * 104, w = 34 + u * 150, x = M + Math.sin(t * 1.3 + i * 1.9) * (12 + u * 40); c.strokeStyle = `rgba(255,236,150,${0.95 - u * 0.4})`; c.lineWidth = 3.5 + u * 4; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w * 0.4, y); c.moveTo(x + w * 0.62, y); c.lineTo(x + w * 0.9, y); c.stroke(); }
    for (let i = 0; i < 4; i++) {
      const u = (i + 1) / 4, y = 226 + i * 26;
      tile(c, layer("sa-welle" + i, 0, y - 16, 900, y + 14, b => {
        b.strokeStyle = `rgba(255,214,226,${0.3 + u * 0.4})`; b.lineWidth = 2 + u * 3; b.beginPath();
        for (let k = 0; k < 6; k++) { const x = k * 150 + (k * 53) % 60; b.moveTo(x, y); b.quadraticCurveTo(x + 24, y - 9 * u, x + 48, y); b.quadraticCurveTo(x + 66, y + 5 * u, x + 84 * u, y); } b.stroke();
      }), Math.sin(t * 0.5 + i) * 30 + t * (8 + i * 9) * (i % 2 ? 1 : -1), x0, x1, Math.sin(t * 1.4 + i) * 2);
    }
    for (const [k, x, y, q, col] of [[0, at(480) + Math.sin(t * 0.09) * 60, 236, 0.8, COL.p1], [1, at(1215) - Math.sin(t * 0.07 + 1) * 70, 226, 0.55, COL.p2]]) {
      c.save(); c.translate(x, y + Math.sin(t * 1.5 + k) * 3); c.rotate(Math.sin(t * 1.2 + k) * 0.04); c.scale(q, q); blit(c, layer("sa-boot" + k, -62, -112, 70, 24, b => boot(b, col))); c.restore();
    }
    if (on) feuerwerk(c, s);
    if (!s.ohne.includes("moewen")) moewen(c, t, x0, x1, on && !calm ? g : 9);
    // Brandung an der Wasserkante
    const br = Math.sin(t * 1.1) * 7, kante = q => { c.beginPath(); c.moveTo(x0, FT - 40); for (let x = x0; x < x1 + 40; x += 40) c.lineTo(x, FT - 9 + br + Math.sin(x * 0.013 + t * 0.7) * 6 + q); c.lineTo(x1, FT - 40); c.closePath(); };
    for (const [q, col] of [[13, "rgba(150,84,64,.4)"], [4, "#fff"], [-5, "#58b4d6"]]) { kante(q); c.fillStyle = col; c.fill(); }
    c.fillStyle = "rgba(47,134,196,.7)"; c.fillRect(x0, FT - 41, x1 - x0, 17);
    // Strandleben: Bar links, Schirme rechts, Badegäste; beim Tor hüpfen alle
    blit(c, layer("sa-bar", -200, 60, 200, FT + 32, bar), at(430)); lichter(c, at(430), t, on, g, calm);
    blit(c, layer("sa-schirme", -200, 100, 200, FT + 40, b => schirm(b, 0, FT + 12, ["#ff5f7f", "#fff6e2"], -0.12)), at(1210));
    blit(c, layer("sa-schirm2", -200, 100, 200, FT + 40, b => schirm(b, 0, FT + 14, ["#22b8d6", "#fff6e2"], 0.1)), at(1475));
    blit(c, layer("sa-liegen", -110, 260, 120, FT + 24, b => { liege(b, -50, FT + 12, "#ffd23f"); liege(b, 50, FT + 14, "#ff8f5a"); }), at(1340));
    gaeste(c, s);
    // Palmen mit Kontur; Wedel wiegen sich
    for (const [x, d, q, ph] of [[-44, 1, 1.12, 0], [at(104), 1, 0.8, 1.4], [W - at(104), -1, 0.8, 2.2], [W + 44, -1, 1.12, 0.7]]) palme(c, x, FT + 22, d, q, t, ph);
  },
  lite(c, s) { if (s.goalT < JUBEL) { feuerwerk(c, { ...s, lite: true }, 4); gaeste(c, s, true); } },
});

/** Zeichenhilfen aus render.js hinein, Arenen mit eigenem Leben heraus */
export const makeArenaPlus = kit => ({ stadion: stadion(kit), strand: strand(kit) });
