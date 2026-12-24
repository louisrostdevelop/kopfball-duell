// Stadion: Rang mit einzelnen Zuschauern, Flutlicht, Fahnen, Videowürfel und Laufbande. Beim Tor springt die Seite des
// Schützen, es raucht in seiner Farbe, Scheinwerfer schwenken zum Tor. Alle Orte wandern mit der Feldgröße mit (feldX).
import { bauBlock, blit, box, clamp, COL, displayFont, drawHead, feldX, FT, G, glow, HAARE, HAUT, INK, inside, JUBEL, jubelRest, layer, lin, linX, poly, rng, shade, shape, star, TAU, TEAM_RGB, TEAMFARBE, tile, W, trn } from "../../zeichnen.js";

const mid0 = () => W / 2;

/** Ein Zuschauer; up = Arme oben, line = mit Kontur */
function fan(b, x, y, s, col, r, up, line) {
  const skin = HAUT[Math.floor(r() * 5)], hair = HAARE[Math.floor(r() * 5)], w = 9.5 * s;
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
    const side = x < M ? 0 : 1, q = r(), col = q < 0.6 ? shade(TEAMFARBE[side], -0.08 - r() * 0.22 - dim) : q < 0.78 ? shade("#e8edfa", -dim) : shade("#3a4f92", -dim);
    fan(b, x, y + r(-2, 3), s, col, r, up || q < 0.12, line);
  }
}
const REIHEN = [[118, 0.95], [146, 1.06], [177, 1.18], [211, 1.32], [249, 1.48]];   // Unterrang: Höhe, Größe
const LAMPEN = [-690, -400, 400, 690];
const lampen = () => LAMPEN.map(d => mid0() + feldX(d));
const lampY = x => -112 - ((x - mid0()) / feldX(890)) ** 2 * 28;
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
    c.fillStyle = TEAMFARBE[i]; c.fillRect(x0, y, x1 - x0, h);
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
  shape(c, q => { q.moveTo(0, -122); for (let j = 1; j <= 6; j++) q.lineTo(d * j * 17, -122 + f(j / 6)); for (let j = 6; j >= 0; j--) q.lineTo(d * j * 17, -64 + f(j / 6)); q.closePath(); }, TEAMFARBE[i], INK, 4);
  c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); star(d * 51, -93 + f(0.5), 9, 20)(c); c.fill(); c.restore();
}
function rauch(c, xs, g, rgb, calm) {
  const a = clamp(g * 3, 0, 1) * jubelRest(g), z = calm ? 0 : g;   // weniger Bewegung: Schwaden stehen, blenden nur auf und ab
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
      c.fillStyle = TEAMFARBE[i]; c.fillRect(x - CW / 2, y, CW, CH); c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath();
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + (s.calm ? 0 : g * 0.8); c.moveTo(x - 72, y + 78); c.arc(x - 72, y + 78, 330, a, a + 0.26); c.closePath(); } c.fill();
      drawHead(c, st.p[i].ch, x - 76, y + 82 - (s.calm ? 0 : Math.abs(Math.sin(g * 9)) * 9), 41, { dir: 1, mood: "happy", look: 0, t });
      blit(c, layer("st-tor", x - 24, y, x + 142, y + CH, b => { wort(b, trn("goal.goal"), x + 58, y + 74, 54, 146); }));
      zeilen(c, x);
    });
    return;
  }
  blit(c, layer(`st-stand${s.warm ? "warm" : st.s}|${st.p[0].ch}|${st.p[1].ch}`, x - CW / 2, y, x + CW / 2, y + CH, b => inside(b, schirmform(x), () => {
    b.fillStyle = "#14235c"; b.fillRect(x - CW / 2, y, CW, CH);
    for (const k of [0, 1]) { const d = k ? 1 : -1; b.fillStyle = TEAMFARBE[k]; b.globalAlpha = 0.9; b.beginPath(); poly([[x + d * 148, y], [x + d * 62, y], [x + d * 40, y + CH], [x + d * 148, y + CH]])(b); b.fill(); b.globalAlpha = 1; drawHead(b, st.p[k].ch, x + d * 98, y + 78, 33, { dir: -d, look: k ? Math.PI : 0, t: 0 }); }
    wort(b, s.warm ? "VS" : `${st.s[0]}:${st.s[1]}`, x, y + 74, 40, 92); zeilen(b, x);
  })));
}
/** Suchscheinwerfer in Teamfarbe schwenken zum Tor */
function scheinwerfer(c, g, i, calm) {
  const a = 0.34 * jubelRest(g) * clamp(g * 5, 0, 1), ziel = i ? 150 : W - 150;
  lampen().forEach((x, k) => {
    const y = lampY(x), sx = ziel + (calm ? 0 : Math.sin(g * 3 + k * 1.7) * 260 * clamp(1.2 - g * 0.3, 0.3, 1));
    c.fillStyle = lin(c, y, G, [[0, `rgba(${TEAM_RGB[i]},${a})`], [1, `rgba(${TEAM_RGB[i]},0)`]]);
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
const rauchX = i => (i ? [250, 520, 780] : [-780, -520, -250]).map(d => mid0() + feldX(d));

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0, M = mid0();
    b.fillStyle = lin(b, R.y0, 100, [[0, "#070d2b"], [0.5, "#142a6b"], [1, "#2d4fa8"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    const r = rng(12345); for (let i = 0; i < 60; i++) { b.fillStyle = `rgba(255,255,255,${r(0.2, 0.8)})`; const q = r(1.2, 3); b.fillRect(r(R.x0, R.x1), r(R.y0, -150), q, q); }
    // Oberrang: ruhig und dunkler, liegt hinter dem Licht
    b.fillStyle = "#12204f"; b.beginPath(); b.moveTo(R.x0, -118); b.quadraticCurveTo(M, -72, R.x1, -118); b.lineTo(R.x1, 96); b.lineTo(R.x0, 96); b.fill();
    for (let i = 0; i < 6; i++) { const y = -78 + i * 24; b.fillStyle = "rgba(4,9,34,.4)"; b.fillRect(R.x0, y + 18, w, 5); reihe(b, R.x0, R.x1, y, 0.72 + i * 0.03, 40 + i, false, false, 0.34 - i * 0.03); }
    b.fillStyle = lin(b, -120, 70, [[0, "rgba(9,16,54,.75)"], [1, "rgba(9,16,54,.18)"]]); b.fillRect(R.x0, -120, w, 192);
    // Aufgänge
    for (const x of [-640, -330, 330, 640].map(d => M + feldX(d))) shape(b, box(x - 24, 8, 48, 60, 4), "#0a1230", "#2d4488", 4);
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
    for (const [x, y, q, a] of [[M, 470, 520, 0.3], [M - feldX(560), 520, 360, 0.2], [M + feldX(560), 520, 360, 0.2]]) glow(b, x, y, q, "214,255,170", a, 0.36); b.restore();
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
          stueck(r, k, k + 1, calm ? 0 : mine ? Math.abs(Math.sin(t * 9 + k * 1.3 + r)) * 13 * jubelRest(g) : ola * 9 + ruhe, mine || ola > 0.35 ? 1 : 0);
        }
        stueck(r, a, n, ruhe, 0);
      }
    }
    blit(c, layer("st-kegel", x0, 102, x1, FT - 40, b => inside(b, z => z.rect(x0, 102, x1 - x0, FT - 142), () => kegel(b)), 0.5));
    for (const [x, y, k] of FAHNEN) fahne(c, M + feldX(x), y, k, calm ? 0.6 : t, on && i === k && !calm ? 1.7 : 1);
    if (on) rauch(c, rauchX(i), g, TEAM_RGB[i], calm);
    if (st) wuerfel(c, s);
    band(c, s, FT - 40, 38, true);
    if (on) scheinwerfer(c, g, i, calm);
    if (!calm && !s.still) kameras(c, s, on ? 9 : 2);
  },
  lite(c, s) {
    const { goalT: g, goalI: i, x0, x1 } = s, on = g < JUBEL, M = mid0(), l = rang(x0, x1);   // schon vor dem ersten Tor anlegen, sonst stockt es dort
    if (on) {   // die Seite des Schützen springt als Ganzes
      const half = Math.round(l.cv.width * (M - x0) / (x1 - x0)), a = i ? half : 0, n = i ? l.cv.width - half : half, sh = Math.floor((HR - 1) * l.sc), hop = s.calm ? 0 : Math.abs(Math.sin(g * 8)) * 9 * jubelRest(g);
      REIHEN.forEach(([y], r) => c.drawImage(l.cv, a, Math.round((r * 2 + 1) * HR * l.sc), n, sh, x0 + a / l.sc, y - 40 - hop, n / l.sc, sh / l.sc));
      for (const [x, y, k] of FAHNEN) if (k === i) fahne(c, M + feldX(x), y, k, s.calm ? 0.6 : s.t, 1);
      band(c, s, FT - 40, 38, true);
    }
    wuerfel(c, s);
  },
  obs(c, o, q, t, el, s) {
    if (o.t !== "plat") return false;
    const { x, y } = q, x0 = x - o.w / 2, w = o.w, h = o.h;
    if (o.block) { // Standardblock mit Aufdruck
      bauBlock(c, o, q, t, el, s);
      c.fillStyle = "rgba(255,255,255,.9)"; c.font = `15px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("KD", x, y + (G - y) * 0.55);
      return true;
    }
    // hängende Werbebande
    c.strokeStyle = "rgba(200,210,240,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 14, y); c.lineTo(x0 + 30, -300); c.moveTo(x0 + w - 14, y); c.lineTo(x0 + w - 30, -300); c.stroke();
    // hell, damit sie vor der dunklen Tribüne nicht untergeht
    const gb = c.createLinearGradient(0, y, 0, y + h); gb.addColorStop(0, "#ffe66a"); gb.addColorStop(1, "#ffb21a");
    c.fillStyle = gb; c.beginPath(); box(x0, y, w, h, 5)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    // Lauflichter statt Text (der wäre auf schmalen Banden doppelt)
    for (let k = 0, n = Math.floor((w - 12) / 14); k < n; k++) { const on = (k + (s.calm ? 0 : Math.floor(t * 6))) % 3 === 0; c.fillStyle = on ? "#fff" : "rgba(26,42,92,.55)"; c.beginPath(); c.arc(x0 + 6 + 7 + k * 14 + ((w - 12) - n * 14) / 2, y + h / 2, on ? 3.2 : 2.6, 0, TAU); c.fill(); }
    return true;
  },
});
