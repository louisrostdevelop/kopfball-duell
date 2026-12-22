// Stadion und Strand aufgewertet: gleicher Ort, gleiche Physik, mehr Tiefe, Licht, Leben und eine Antwort auf Tore
import { W, G, COL } from "/js/content/config.js";
import { drawHead } from "/js/ui/render/art.js";
import { displayFont } from "/js/content/i18n.js";
import { INK, TAU, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shade, shape } from "./kit.js";

const FT = 330, M = W / 2, TEAM = [COL.p1, COL.p2], RGB = ["255,107,26", "34,211,238"];
const SKIN = ["#e9b98f", "#c98b5e", "#8d5a3b", "#f3d2b3", "#a86f4a"], HAIR = ["#2b1d1a", "#5a3a22", "#15141c", "#c98d3a", "#7a3e1d"];

// ---------- Stadion ----------
/** Ein Zuschauer; up = Arme oben */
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
function reihe(b, x0, x1, y, s, seed, up, line, dim) {
  const r = rng(seed); for (let x = x0 + r(0, 20); x < x1; x += 23 * s + r(0, 6)) { const side = x < M ? 0 : 1, q = r(), col = q < 0.6 ? shade(TEAM[side], -0.08 - r() * 0.22 - dim) : q < 0.78 ? shade("#e8edfa", -dim) : shade("#3a4f92", -dim); fan(b, x, y + r(-2, 3), s, col, r, up || q < 0.12, line); }
}
const REIHEN = [[118, 0.95], [146, 1.06], [177, 1.18], [211, 1.32], [249, 1.48]];
const stadion = {
  bg(b, R, L) {
    const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, 100, [[0, "#070d2b"], [0.5, "#142a6b"], [1, "#2d4fa8"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    const r = rng(12345); for (let i = 0; i < 60; i++) { b.fillStyle = `rgba(255,255,255,${r(0.2, 0.8)})`; const q = r(1.2, 3); b.fillRect(r(R.x0, R.x1), r(R.y0, -150), q, q); }
    // Oberrang: ruhig und dunkler, liegt hinter dem Licht
    b.fillStyle = "#12204f"; b.beginPath(); b.moveTo(R.x0, -118); b.quadraticCurveTo(M, -72, R.x1, -118); b.lineTo(R.x1, 96); b.lineTo(R.x0, 96); b.fill();
    for (let i = 0; i < 6; i++) { const y = -78 + i * 24; b.fillStyle = "rgba(4,9,34,.4)"; b.fillRect(R.x0, y + 18, w, 5); reihe(b, R.x0, R.x1, y, 0.72 + i * 0.03, 40 + i, false, false, 0.34 - i * 0.03); }
    b.fillStyle = lin(b, -120, 70, [[0, "rgba(9,16,54,.75)"], [1, "rgba(9,16,54,.18)"]]); b.fillRect(R.x0, -120, w, 192);
    // Aufgänge
    for (const x of [M - 640, M - 330, M + 330, M + 640]) shape(b, box(x - 24, 8, 48, 60, 4), "#0a1230", "#2d4488", 4);
    // Dach mit Fachwerk und Lichtleiste

    b.fillStyle = "#1c2f6d"; b.beginPath(); b.moveTo(R.x0, -164); b.quadraticCurveTo(M, -118, R.x1, -164); b.lineTo(R.x1, -122); b.quadraticCurveTo(M, -74, R.x0, -122); b.closePath(); b.fill(); b.lineWidth = 5; b.strokeStyle = INK; b.stroke(); b.save(); b.clip();
    b.strokeStyle = "#3b57ab"; b.lineWidth = 5; for (let x = Math.floor(R.x0 / 64) * 64; x < R.x1; x += 64) { b.beginPath(); b.moveTo(x, -90); b.lineTo(x + 32, -170); b.lineTo(x + 64, -90); b.stroke(); } b.restore();

    // Flutlicht: Bänke mit je acht Lampen, ganz im Bild
    for (const x of LAMPEN) { const y = lampY(x); glow(b, x, y, 210, "190,215,255", 0.75); shape(b, box(x - 78, y - 28, 156, 56, 9), "#e4ebff", INK, 5); b.fillStyle = "#23346f"; b.fillRect(x - 70, y - 20, 140, 40); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { b.fillStyle = "#fffef0"; b.beginPath(); b.arc(x - 52 + i * 34.6, y - 10 + j * 20, 9, 0, TAU); b.fill(); } }
    // Balkon zwischen den Rängen und Boden des Unterrangs
    b.fillStyle = "#0d183f"; b.fillRect(R.x0, 70, w, FT - 70); shape(b, c => c.rect(R.x0 - 9, 72, w + 18, 30), "#0a1230", "#33509f", 4);
    // Rasen: Mähstreifen, Lichtinseln unter jeder Lampe, Schatten der Bande
    L.pitch(b, R, "#2fb95c", "#25a24f", null);
    b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); b.globalCompositeOperation = "lighter";
    for (const [x, y, q, a] of [[M, 470, 520, 0.3], [M - 560, 520, 360, 0.2], [M + 560, 520, 360, 0.2]]) glow(b, x, y, q, "214,255,170", a, 0.36); b.restore();
    b.fillStyle = "rgba(0,50,30,.12)"; for (const [y, h] of [[352, 24], [404, 34], [476, 46], [574, 62]]) b.fillRect(R.x0, y, w, h);
    b.fillStyle = lin(b, FT, FT + 70, [[0, "rgba(3,24,40,.5)"], [1, "rgba(3,24,40,0)"]]); b.fillRect(R.x0, FT, w, 70);
    L.fieldLines(b, "rgba(255,255,255,.85)", R);
    L.front(b, R, "", "#0a3028", "", true);
  },
  mid(c, s) {
    const { t, V, st } = s, g = s.goalT, on = g < 3.4, x0 = V.x0 - 60, x1 = V.x1 + 60;
    // Laufband am Balkon
    band(c, V, 74, 26, t, on, s.goalI, g);
    // Unterrang: Reihen in Stücken, La Ola läuft durch; beim Tor springt die Seite des Schützen mit Armen oben
    // Alle Reihen (ruhig und jubelnd) liegen in einem Bild: ein Kopiervorgang kann sie gebündelt zeichnen
    const n = 12, sw = (x1 - x0) / n, HR2 = 80;
    const l = layer("st-reihen", x0, 0, x1, REIHEN.length * 2 * HR2, b => REIHEN.forEach(([, q], i) => { for (const up of [0, 1]) { const oy = (i * 2 + up) * HR2; inside(b, z => z.rect(x0, oy, x1 - x0, HR2 - 1), () => reihe(b, x0, x1, oy + 40, q, 200 + i, !!up, true, (up ? 0.14 : 0.2) - i * 0.04)); } }));
    for (let i = 0; i < REIHEN.length; i++) for (let k = 0; k < n; k++) {
      const y0 = REIHEN[i][0] - 40, mx = x0 + (k + 0.5) * sw, mine = on && (mx < M ? 0 : 1) === s.goalI, ola = Math.max(0, Math.sin(t * 1.5 - k * 0.62)) ** 10;
      const hop = mine ? Math.abs(Math.sin(t * 9 + k * 1.3 + i)) * 13 * clamp(3.4 - g, 0, 1) : on ? 0 : ola * 9 + Math.abs(Math.sin(t * 3 + k + i * 2)) * 1.5, up = mine || (ola > 0.35 && !on) ? 1 : 0;
      const a = Math.round(k * l.cv.width / n), e = Math.round((k + 1) * l.cv.width / n), sy = Math.round((i * 2 + up) * HR2 * l.sc), sh = Math.floor((HR2 - 1) * l.sc);
      c.drawImage(l.cv, a, sy, e - a, sh, x0 + a / l.sc, y0 - hop, (e - a) / l.sc, sh / l.sc);
    }
    // Rang abdunkeln: Spieler und Ball bleiben das Hellste im Bild
    c.fillStyle = on ? "rgba(9,16,54,.16)" : "rgba(9,16,54,.36)"; c.fillRect(x0, 102, x1 - x0, FT - 142);
    // Schwenkfahnen
    for (const [x, y, i] of [[M - 700, 190, 0], [M - 350, 168, 0], [M + 350, 168, 1], [M + 700, 190, 1]]) fahne(c, x, y, i, t, on && s.goalI === i ? 1.7 : 1);
    if (on) rauch(c, s.goalI ? [M + 250, M + 520, M + 780] : [M - 780, M - 520, M - 250], g, RGB[s.goalI]);
    // Videowürfel
    wuerfel(c, st, t, g, s.goalI);
    // Bande und Lichtkegel
    band(c, V, FT - 40, 38, t, on, s.goalI, g, true);
    c.save();
    kegel(c);
    if (on) { // Suchscheinwerfer in Teamfarbe schwenken zum Tor
      const a = 0.34 * clamp(3.4 - g, 0, 1), ziel = s.goalI ? 150 : W - 150; for (const [k, x] of LAMPEN.entries()) { const y = lampY(x), sx = ziel + Math.sin(g * 3 + k * 1.7) * 260 * clamp(1.2 - g * 0.3, 0.3, 1); c.fillStyle = lin(c, y, G, [[0, `rgba(${RGB[s.goalI]},${a})`], [1, `rgba(${RGB[s.goalI]},0)`]]); c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x + 26, y); c.lineTo(sx + 120, G); c.lineTo(sx - 120, G); c.fill(); }
    }
    // Kamerablitze auf den Rängen
    const nb = on ? 14 : 3; for (let i = 0; i < nb; i++) { const z = Math.floor(t * 7 + i * 0.37), h = Math.sin(z * 127.1 + i * 311.7) * 43758.5, u = h - Math.floor(h), ph = (t * 7 + i * 0.37) % 1; if (ph > 0.45) continue; const x = V.x0 + ((u * 7919) % 1) * (V.x1 - V.x0), y = -60 + ((u * 104729) % 1) * 320, q = 15 * (1 - ph * 2); c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, rr = k % 2 ? q * 0.22 : q; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.fill(); }
    c.restore();
  },
};
const kegel = b => { LAMPEN.forEach((x, k) => { const y = lampY(x) + 28, zx = M + (x - M) * 0.45 + (k % 2 ? 60 : -60); b.fillStyle = lin(b, y, G + 30, [[0, "rgba(200,220,255,.20)"], [0.6, "rgba(210,235,255,.07)"], [1, "rgba(210,235,255,0)"]]); b.beginPath(); b.moveTo(x - 70, y); b.lineTo(x + 70, y); b.lineTo(zx + 300, G + 30); b.lineTo(zx - 300, G + 30); b.fill(); }); };
const LAMPEN = [M - 690, M - 400, M + 400, M + 690], lampY = x => -112 - ((x - M) / 890) ** 2 * 28;
function band(c, V, y, h, t, on, i, g, gross) {
  c.save(); c.beginPath(); c.rect(V.x0 - 60, y, V.x1 - V.x0 + 120, h); c.clip();
  if (on) { c.fillStyle = Math.floor(g * 7) % 2 ? "#fff6d8" : TEAM[i]; c.fillRect(V.x0 - 60, y, V.x1 - V.x0 + 120, h); c.fillStyle = INK; c.globalAlpha = 0.9; for (let x = Math.floor(V.x0 / 90) * 90 - 90 + ((g * 420) % 90) * (i ? -1 : 1); x < V.x1 + 90; x += 90) { const d = i ? -1 : 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 * d, y + h / 2); c.lineTo(x, y + h); c.lineTo(x + 26 * d, y + h); c.lineTo(x + 56 * d, y + h / 2); c.lineTo(x + 26 * d, y); c.fill(); } }
  else {
    const l = layer(gross ? "st-bande" : "st-balkon", 0, y, gross ? 1080 : 720, y + h, b => { b.fillStyle = gross ? "#142a78" : "#101d52"; b.fillRect(0, y, 1080, h); b.font = `${gross ? 24 : 15}px ${displayFont()}`; b.textBaseline = "middle"; b.textAlign = "center"; const w = gross ? 1080 : 720; for (let k = 0; k < 4; k++) { const x = (k + 0.43) * w / 4; b.fillStyle = k % 2 ? "#ffe14d" : "#f7f5ef"; b.fillText("HEADSTARS", x, y + h / 2 + 1); b.fillStyle = k % 2 ? COL.p1 : COL.p2; b.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = (q % 2 ? 0.45 : 1) * h * 0.27; b.lineTo((k + 0.93) * w / 4 + Math.cos(a) * rr, y + h / 2 + Math.sin(a) * rr); } b.fill(); } });
    for (let x = V.x0 - 60 - (((V.x0 - 60 + t * 50) % l.period) + l.period) % l.period; x < V.x1 + 60; x += l.period) blit(c, l, x);
  }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(V.x0 - 60, y); c.lineTo(V.x1 + 60, y); c.moveTo(V.x0 - 60, y + h); c.lineTo(V.x1 + 60, y + h); c.stroke();
}
function fahne(c, x, y, i, t, k) {
  const a = Math.sin(t * 2.2 * k + x) * 0.32 * k; c.save(); c.translate(x, y + 60); c.rotate(a); c.lineCap = "round"; c.lineWidth = 9; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -124); c.stroke(); c.lineWidth = 4; c.strokeStyle = "#d9e2ff"; c.stroke();
  const d = i ? -1 : 1, f = q => Math.sin(t * 6 - q * 4 + x) * 8 * q; const p = q => { q.moveTo(0, -122); for (let j = 1; j <= 6; j++) q.lineTo(d * j * 17, -122 + f(j / 6)); for (let j = 6; j >= 0; j--) q.lineTo(d * j * 17, -64 + f(j / 6)); q.closePath(); };
  shape(c, p, TEAM[i], INK, 4); inside(c, p, () => { c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 9 : 20; c.lineTo(d * 51 + Math.cos(an) * rr, -93 + f(0.5) + Math.sin(an) * rr); } c.fill(); }); c.restore();
}
function rauch(c, xs, g, rgb) { const a = clamp(g * 3, 0, 1) * clamp(3.4 - g, 0, 1); for (const [k, x] of xs.entries()) { glow(c, x, 262, 50, "255,250,220", a); for (let j = 0; j < 6; j++) { const ph = (g * 0.62 + j / 6 + k * 0.1) % 1; c.fillStyle = `rgba(${rgb},${0.5 * a * (1 - ph)})`; c.beginPath(); c.arc(x + Math.sin(j * 2.1 + g * 1.4) * 26 * ph + ph * 26, 256 - ph * 190, 18 + ph * 46, 0, TAU); c.fill(); } } }
function wuerfel(c, st, t, g, i) {
  const on = g < 3.4, x = M, y = 8, w = 296, h = 142;
  blit(c, layer("st-wuerfel", x - 190, -120, x + 190, y + h + 16, b => { b.strokeStyle = INK; b.lineWidth = 9; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(x + d * 110, y); b.lineTo(x + d * 90, -104); } b.stroke(); b.strokeStyle = "#7d95dd"; b.lineWidth = 4; b.stroke(); shape(b, box(x - w / 2 - 12, y - 12, w + 24, h + 24, 16), linX(b, x - 160, x + 160, [[0, "#3e5cb6"], [0.5, "#6d8ce6"], [1, "#3e5cb6"]]), INK, 5); shape(b, box(x - w / 2, y, w, h, 8), "#0a1230", INK, 4); }));
  const bild = (z, ruhe) => inside(z, box(x - w / 2 + 3, y + 3, w - 6, h - 6, 6), () => {
    if (!ruhe) {
      z.fillStyle = TEAM[i]; z.fillRect(x - w / 2, y, w, h); z.fillStyle = "rgba(255,255,255,.28)"; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + g * 0.8; z.beginPath(); z.moveTo(x - 72, y + 78); z.arc(x - 72, y + 78, 330, a, a + 0.26); z.fill(); }
      const q = Math.abs(Math.sin(g * 9)) * 9; drawHead(z, st.p[i].ch, x - 76, y + 82 - q, 41, { dir: 1, mood: "happy", look: 0, t });
      z.font = `54px ${displayFont()}`; z.textAlign = "center"; z.textBaseline = "middle"; z.lineJoin = "round"; z.lineWidth = 13; z.strokeStyle = INK; z.strokeText("TOR!", x + 56, y + 74); z.fillStyle = "#fff"; z.fillText("TOR!", x + 56, y + 74);
    } else {
      z.fillStyle = "#14235c"; z.fillRect(x - w / 2, y, w, h); for (const k of [0, 1]) { const d = k ? 1 : -1; z.fillStyle = TEAM[k]; z.globalAlpha = 0.9; z.beginPath(); z.moveTo(x + d * 148, y); z.lineTo(x + d * 62, y); z.lineTo(x + d * 40, y + h); z.lineTo(x + d * 148, y + h); z.fill(); z.globalAlpha = 1; drawHead(z, st.p[k].ch, x + d * 98, y + 78, 33, { dir: -d, look: k ? Math.PI : 0, t: 0 }); }
      z.font = `40px ${displayFont()}`; z.textAlign = "center"; z.textBaseline = "middle"; z.lineJoin = "round"; z.lineWidth = 10; z.strokeStyle = INK; const tx = `${st.s[0]}:${st.s[1]}`; z.strokeText(tx, x, y + 74); z.fillStyle = "#fff"; z.fillText(tx, x, y + 74);
    }
    z.fillStyle = "rgba(10,18,48,.14)"; for (let yy = y; yy < y + h; yy += 6) z.fillRect(x - w / 2, yy, w, 2);
  });
  if (on) bild(c, false); else blit(c, layer(`st-stand${st.s}|${st.p[0].ch}|${st.p[1].ch}`, x - w / 2, y, x + w / 2, y + h, b => bild(b, true)));
}

// ---------- Strand ----------
const HOR = 196;                                    // Horizont, höher als heute: das Meer bekommt Fläche
const strand = {
  bg(b, R, L) {
    const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, HOR, [[0, "#3a1d78"], [0.3, "#a0368f"], [0.58, "#ff5f8f"], [0.82, "#ff9d63"], [1, "#ffd97a"]]); b.fillRect(R.x0, R.y0, w, HOR - R.y0);
    const r = rng(5); for (let i = 0; i < 40; i++) { b.fillStyle = `rgba(255,240,255,${r(0.2, 0.7)})`; const q = r(1.5, 3); b.fillRect(r(R.x0, R.x1), r(R.y0, -130), q, q); }
    glow(b, M, HOR, 620, "255,226,140", 0.85);
    // Sonnenstrahlen
    b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, HOR - R.y0); b.clip(); for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI; b.fillStyle = "rgba(255,236,160,.13)"; b.beginPath(); b.moveTo(M, HOR); b.lineTo(M + Math.cos(a - 0.07) * 1300, HOR + Math.sin(a - 0.07) * 1300); b.lineTo(M + Math.cos(a + 0.07) * 1300, HOR + Math.sin(a + 0.07) * 1300); b.fill(); } b.restore();
    b.save(); b.beginPath(); b.arc(M, HOR, 138, Math.PI, TAU); b.closePath(); b.clip(); b.fillStyle = lin(b, HOR - 138, HOR, [[0, "#fff3a6"], [1, "#ffb14f"]]); b.fillRect(M - 140, HOR - 140, 280, 140); b.fillStyle = "rgba(255,110,130,.72)"; for (let i = 0; i < 5; i++) b.fillRect(M - 140, HOR - 72 + i * 15, 280, 4 + i); b.restore();
    // Inseln im Dunst
    for (const [x, q, h, col] of [[230, 330, 104, "#b64a86"], [1530, 400, 148, "#a83f84"], [1290, 190, 54, "#c4568a"]]) { b.fillStyle = col; b.beginPath(); b.moveTo(x - q, HOR); b.bezierCurveTo(x - q * 0.5, HOR - h * 0.2, x - q * 0.3, HOR - h, x - q * 0.08, HOR - h); b.lineTo(x + q * 0.07, HOR - h * 0.94); b.bezierCurveTo(x + q * 0.3, HOR - h * 0.8, x + q * 0.5, HOR - h * 0.12, x + q, HOR); b.fill(); b.fillStyle = "rgba(255,196,130,.45)"; b.beginPath(); const d = x < M ? 1 : -1; b.moveTo(x, HOR); b.lineTo(x + d * q * 0.02, HOR - h * 0.95); b.bezierCurveTo(x + d * q * 0.3, HOR - h * 0.7, x + d * q * 0.5, HOR - h * 0.12, x + d * q * 0.92, HOR); b.fill(); }
    // Meer
    b.fillStyle = lin(b, HOR, FT, [[0, "#ff9c7a"], [0.18, "#c9599b"], [0.55, "#6b48ac"], [1, "#2f86c4"]]); b.fillRect(R.x0, HOR, w, FT - HOR);
    // Sand
    b.fillStyle = lin(b, FT, R.y1, [[0, "#d08a58"], [0.35, "#eebb78"], [1, "#ffdf9f"]]); b.fillRect(R.x0, FT - 14, w, R.y1 - FT + 14);
    b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip(); b.globalCompositeOperation = "lighter"; glow(b, M, FT + 30, 700, "255,190,110", 0.32, 0.4); b.restore();
    b.lineCap = "round"; for (let i = 0; i < 11; i++) { const y = FT + 34 + i * i * 3.1 + i * 6; b.strokeStyle = `rgba(160,92,52,${0.12 + i * 0.012})`; b.lineWidth = 2 + i * 0.35; b.beginPath(); for (let x = R.x0; x <= R.x1; x += 16) b.lineTo(x, y + Math.sin(x * (0.022 - i * 0.0009) + i * 2.1) * (2 + i * 0.7)); b.stroke(); b.strokeStyle = "rgba(255,246,210,.4)"; b.beginPath(); for (let x = R.x0; x <= R.x1; x += 16) b.lineTo(x, y + 4 + Math.sin(x * (0.022 - i * 0.0009) + i * 2.1) * (2 + i * 0.7)); b.stroke(); }
    L.fieldLines(b, "rgba(255,255,255,.85)", R);
    for (const [x, y, q] of [[300, 690, 1], [1330, 694, 1.1], [980, 700, 0.8]]) { shape(b, c => { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = (k % 2 ? 7 : 17) * q; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6); } c.closePath(); }, "#ff7f6b", "#7a2f4c", 3); }
    L.front(b, R, "", "#5a2a5c", "", true);
  },
  mid(c, s) {
    const { t, V } = s, g = s.goalT, on = g < 3.4;
    // Sonnenspur auf dem Wasser und laufende Wellen
    c.lineCap = "round";
    for (let i = 0; i < 9; i++) { const u = i / 8, y = HOR + 7 + u * u * 104, w = 34 + u * 150, x = M + Math.sin(t * 1.3 + i * 1.9) * (12 + u * 40); c.strokeStyle = `rgba(255,236,150,${0.95 - u * 0.4})`; c.lineWidth = 3.5 + u * 4; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w * 0.4, y); c.moveTo(x + w * 0.62, y); c.lineTo(x + w * 0.9, y); c.stroke(); }
    for (let i = 0; i < 4; i++) { const u = (i + 1) / 4, l = layer("sa-welle" + i, 0, 210 + i * 26, 900, 250 + i * 26, b => { const y = 226 + i * 26; b.strokeStyle = `rgba(255,214,226,${0.3 + u * 0.4})`; b.lineWidth = 2 + u * 3; for (let k = 0; k < 6; k++) { const x = k * 150 + (k * 53) % 60; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + 24, y - 9 * u, x + 48, y); b.quadraticCurveTo(x + 66, y + 5 * u, x + 84 * u, y); b.stroke(); } }), off = Math.sin(t * 0.5 + i) * 30 + t * (8 + i * 9) * (i % 2 ? 1 : -1), p = l.period; for (let x = V.x0 - 60 - (((V.x0 - 60 + off) % p) + p) % p; x < V.x1 + 60; x += p) blit(c, l, x, Math.sin(t * 1.4 + i) * 2); }
    // Segelboote
    boot(c, 480 + Math.sin(t * 0.09) * 60, 236, 0.8, t, "#ff6b1a"); boot(c, 1215 - Math.sin(t * 0.07 + 1) * 70, 226, 0.55, t + 2, "#22d3ee");
    moewen(c, t, V, on ? g : 9);
    if (on) feuerwerk(c, g, s.goalI);
    // Brandung an der Wasserkante
    const br = Math.sin(t * 1.1) * 7, kante = q => { c.beginPath(); c.moveTo(V.x0 - 60, FT - 40); for (let x = V.x0 - 60; x <= V.x1 + 60; x += 30) c.lineTo(x, FT - 9 + br + Math.sin(x * 0.013 + t * 0.7) * 6 + q); c.lineTo(V.x1 + 60, FT - 40); c.closePath(); };
    kante(13); c.fillStyle = "rgba(150,84,64,.4)"; c.fill(); kante(4); c.fillStyle = "#fff"; c.fill(); kante(-5); c.fillStyle = "#58b4d6"; c.fill(); c.fillStyle = "rgba(47,134,196,.7)"; c.fillRect(V.x0 - 60, FT - 41, V.x1 - V.x0 + 120, 17);
    // Strandleben: Bar links, Schirme und Badegäste rechts und links, beim Tor hüpfen alle
    const hop = k => (on ? Math.abs(Math.sin(g * 9 + k)) * 17 * clamp(3.4 - g, 0, 1) : Math.max(0, Math.sin(t * 1.8 + k * 2)) * 2);
    blit(c, layer("sa-bar", 150, 60, 640, FT + 30, bar)); lichter(c, t, on, g);
    blit(c, layer("sa-schirme", 1080, 120, W + 60, FT + 40, b => { schirm(b, 1210, FT + 12, ["#ff5f7f", "#fff6e2"], -0.12); schirm(b, 1475, FT + 14, ["#22b8d6", "#fff6e2"], 0.1); liege(b, 1290, FT + 12, "#ffd23f"); liege(b, 1390, FT + 14, "#ff8f5a"); }));
    for (const [x, k, i, o] of [[250, 0, 0, 0], [318, 1, 0, 1], [556, 2, 0, 2], [612, 3, 0, 0], [1150, 4, 1, 1], [1340, 5, 1, 2], [1535, 6, 1, 0], [1590, 7, 1, 1]]) gast(c, x, FT + 14 - hop(k), i, o, on && s.goalI === i);
    // Palmen mit Kontur; Wedel wiegen sich
    for (const [x, d, q, ph] of [[-44, 1, 1.12, 0], [104, 1, 0.8, 1.4], [W - 104, -1, 0.8, 2.2], [W + 44, -1, 1.12, 0.7]]) palme(c, x, FT + 22, d, q, t, ph);
  },
};
function boot(c, x, y, k, t, col) { c.save(); c.translate(x, y + Math.sin(t * 1.5) * 3); c.rotate(Math.sin(t * 1.2) * 0.04); c.scale(k, k); shape(c, poly([[4, -14], [4, -104], [58, -20]]), "#fff6e2", "#5b2a63", 4); shape(c, poly([[-4, -14], [-4, -86], [-44, -20]]), col, "#5b2a63", 4); shape(c, q => { q.moveTo(-54, -8); q.lineTo(62, -8); q.quadraticCurveTo(50, 16, 30, 16); q.lineTo(-34, 16); q.quadraticCurveTo(-50, 12, -54, -8); q.closePath(); }, "#fff", "#5b2a63", 4); c.fillStyle = col; c.fillRect(-46, 0, 98, 5); c.restore(); }
function moewen(c, t, V, g) { c.lineCap = "round"; const L = V.x1 - V.x0 + 300; for (let i = 0; i < 5; i++) { const x = V.x0 - 150 + ((t * (34 + i * 7) + i * 410 + (g < 4 ? g * 160 : 0)) % L), y = -90 + (i * 53) % 150 + Math.sin(t + i) * 10, f = Math.sin(t * 5 + i * 2) * 10; for (const [w, col] of [[8, "#6b2f73"], [3.6, "#fff"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x - 23, y - f); c.quadraticCurveTo(x - 9, y - 9, x, y); c.quadraticCurveTo(x + 9, y - 9, x + 23, y - f); c.stroke(); } } }
function feuerwerk(c, g, i) { // Himmel wird kurz dunkler, damit die Raketen vor dem hellen Abendrot stehen
  c.fillStyle = `rgba(48,16,92,${0.5 * clamp(g * 3, 0, 1) * clamp((3.4 - g) * 1.5, 0, 1)})`; c.fillRect(-400, -700, W + 800, HOR + 700);
  c.lineCap = "round";
  for (const [k, [x, y, t0, col]] of [[M - 330, -60, 0.1, RGB[i]], [M + 300, -90, 0.5, "255,225,77"], [M - 40, -40, 0.95, "255,255,255"], [M + 480, -70, 1.3, RGB[i]], [M - 520, -80, 1.45, "255,225,77"], [M + 130, -70, 1.7, RGB[i]], [M - 250, -100, 2.1, "255,255,255"]].entries()) {
    const e = g - t0; if (e < 0 || e > 1.4) continue;
    const q = eo(e / 0.8) * 165, a = clamp((1.4 - e) * 1.6, 0, 1), fall = e * e * 24;
    glow(c, x, y, 220, col, 0.6 * a);
    for (const [w, f] of [[11, `rgba(74,22,96,${a})`], [6, `rgba(${col},${a})`]]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); for (let j2 = 0; j2 < 16; j2++) { const an = j2 / 16 * TAU + k, r1 = q * (j2 % 2 ? 1 : 0.62); c.moveTo(x + Math.cos(an) * r1 * 0.68, y + Math.sin(an) * r1 * 0.68 + fall * 0.8); c.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1 + fall); } c.stroke(); }
    c.fillStyle = `rgba(${col},${0.5 * a})`; for (let z = 0; z < 4; z++) { c.beginPath(); c.ellipse(x + Math.sin(z * 2 + g * 4) * 14, HOR + 18 + z * 22, 70 + z * 16, 4 + z, 0, 0, TAU); c.fill(); }
  }
}
const B3 = "#5b2a4a";
function bar(b) {
  const x = 430, y = FT + 14; b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(x - 10, y + 2, 170, 13, 0, 0, TAU); b.fill();
  b.fillStyle = "#6d2f58"; b.fillRect(x - 122, 160, 244, 130); for (const [k, col] of ["#ffd23f", "#5fd0c0", "#ff6f91", "#fff6e2", "#ff9d4a"].entries()) shape(b, box(x - 84 + k * 38, 210, 17, 40, 5), col, B3, 3); b.fillStyle = "#a85a4a"; b.fillRect(x - 112, 250, 224, 8);
  for (const d of [-1, 1]) shape(b, box(x + d * 124 - 9, 146, 18, y - 146, 4), "#a8653f", B3, 5);
  shape(b, box(x - 144, 266, 288, 22, 6), "#e79a5c", B3, 5); shape(b, box(x - 132, 288, 264, y - 288, 4), "#c9744a", B3, 5); b.strokeStyle = "rgba(91,42,74,.55)"; b.lineWidth = 4; for (let k = -3; k < 4; k++) { b.beginPath(); b.moveTo(x + k * 38, 290); b.lineTo(x + k * 38, y - 2); b.stroke(); }
  // Strohdach
  const p = c => { c.moveTo(x - 190, 168); c.lineTo(x - 92, 76); c.lineTo(x + 92, 76); c.lineTo(x + 190, 168); for (let k = 9; k >= -9; k--) c.lineTo(x + k * 20, 168 + (k % 2 ? 17 : 3)); c.closePath(); }; shape(b, p, lin(b, 76, 184, [[0, "#ffd37a"], [1, "#d98a44"]]), B3, 5); inside(b, p, () => { b.strokeStyle = "rgba(140,74,40,.5)"; b.lineWidth = 4; for (let k = -9; k < 10; k++) { b.beginPath(); b.moveTo(x + k * 10, 74); b.lineTo(x + k * 21, 188); b.stroke(); } });
}
function lichter(c, t, on, g) { c.lineWidth = 3; c.strokeStyle = B3; const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push([252 + u * 356, 186 + Math.sin(u * Math.PI) * 26]); } c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); pts.forEach(([x, y], k) => { const an = on ? Math.floor(g * 8 + k) % 2 : 0.75 + 0.25 * Math.sin(t * 2 + k), col = ["255,225,77", "255,111,145", "95,220,200"][k % 3]; glow(c, x, y + 6, 24, col, 0.75 * an); shape(c, ell(x, y + 6, 6.5), `rgb(${col})`, B3, 2.5); }); }
function schirm(b, x, y, [c1, c2], a) { b.save(); b.translate(x, y); b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(14, 2, 96, 11, 0, 0, TAU); b.fill(); b.rotate(a); shape(b, box(-5, -190, 10, 190, 4), "#fff6e2", B3, 4); const p = c => { c.moveTo(-116, -138); c.quadraticCurveTo(-88, -212, 0, -214); c.quadraticCurveTo(88, -212, 116, -138); c.quadraticCurveTo(97, -152, 77, -138); c.quadraticCurveTo(58, -152, 39, -138); c.quadraticCurveTo(19, -152, 0, -138); c.quadraticCurveTo(-19, -152, -39, -138); c.quadraticCurveTo(-58, -152, -77, -138); c.quadraticCurveTo(-97, -152, -116, -138); c.closePath(); }; shape(b, p, c1, null); inside(b, p, () => { b.fillStyle = c2; for (const [u, v] of [[-77, -39], [0, 39], [77, 120]]) { b.beginPath(); b.moveTo(0, -216); b.quadraticCurveTo(u * 0.9, -200, u, -130); b.lineTo(v, -130); b.quadraticCurveTo(v * 0.9, -200, 0, -216); b.fill(); } }); shape(b, p, null, B3, 5); shape(b, ell(0, -218, 7), c1, B3, 4); b.restore(); }
function liege(b, x, y, col) { shape(b, poly([[x - 46, y - 24], [x + 20, y - 24], [x + 52, y - 60], [x + 62, y - 54], [x + 28, y - 13], [x - 46, y - 13]]), col, B3, 4); b.strokeStyle = B3; b.lineWidth = 6; b.beginPath(); b.moveTo(x - 34, y - 12); b.lineTo(x - 34, y); b.moveTo(x + 22, y - 12); b.lineTo(x + 22, y); b.stroke(); }
function gast(c, x, y, i, o, jubel) {
  blit(c, layer(`sa-gast${i}${o}${jubel ? 1 : 0}`, -44, -96, 44, 8, b => {
    const skin = SKIN[(i * 2 + o) % 5], arm = up => { for (const [w, col] of [[14, B3], [7.5, skin]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); for (const d of [-1, 1]) { b.moveTo(d * 13, -40); b.lineTo(d * (up ? 25 : 21), up ? -74 : -20); } b.stroke(); } }; arm(jubel);
    for (const [w, col] of [[14, B3], [7.5, skin]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.moveTo(-7, -14); b.lineTo(-7, 0); b.moveTo(7, -14); b.lineTo(7, 0); b.stroke(); }
    shape(b, box(-15, -48, 30, 36, 9), TEAM[i], B3, 4); b.fillStyle = "rgba(255,255,255,.7)"; b.fillRect(-13, -36, 26, 6); shape(b, ell(0, -62, 15), skin, B3, 4);
    if (o === 0) shape(b, q => { q.arc(0, -65, 15, Math.PI, 0); q.closePath(); }, HAIR[i + 1], B3, 4); else if (o === 1) { shape(b, ell(0, -70, 27, 6), "#ffe39a", B3, 4); shape(b, q => { q.arc(0, -72, 13, Math.PI, 0); q.closePath(); }, "#ffe39a", B3, 4); } else { shape(b, q => { q.arc(0, -64, 16, Math.PI * 0.95, Math.PI * 0.05); q.closePath(); }, "#f2b33f", B3, 4); shape(b, box(-13, -64, 26, 7, 3), B3, null); }
    b.fillStyle = B3; if (o !== 2) { b.beginPath(); b.arc(-5, -59, 2, 0, TAU); b.arc(5, -59, 2, 0, TAU); b.fill(); } b.beginPath(); b.arc(0, -55, 4, 0, Math.PI); b.fill();
  }), x, y);
}
function palme(c, x, y, d, q, t, ph) {
  blit(c, layer(`sa-stamm${d}${q}`, -120 * q, -350 * q, 130 * q, 14, b => { b.scale(q, q); const p = z => { z.moveTo(-22, 0); z.quadraticCurveTo(d * 30 - 14, -150, d * 18 - 9, -304); z.lineTo(d * 18 + 10, -304); z.quadraticCurveTo(d * 46 + 12, -150, 22, 0); z.closePath(); }; b.fillStyle = "rgba(110,50,60,.35)"; b.beginPath(); b.ellipse(8, 2, 62, 11, 0, 0, TAU); b.fill(); shape(b, p, linX(b, -20, 60, d > 0 ? [[0, "#6b2f4f"], [1, "#d07a4e"]] : [[0, "#d07a4e"], [1, "#6b2f4f"]]), "#3d1840", 6); inside(b, p, () => { b.strokeStyle = "rgba(61,24,64,.55)"; b.lineWidth = 5; for (let k = 0; k < 11; k++) { b.beginPath(); b.moveTo(-40, -k * 28 - 8); b.quadraticCurveTo(d * 20, -k * 28 + 6, d * 80, -k * 28 - 8); b.stroke(); } }); }), x, y);
  const w = layer("sa-wedel" + q, -14, -60 * q, 190 * q, 90 * q, b => { b.scale(q, q); const p = z => { z.moveTo(0, 0); z.quadraticCurveTo(74, -62, 176, 42); z.lineTo(150, 36); z.lineTo(148, 54); z.lineTo(122, 26); z.lineTo(114, 46); z.lineTo(90, 14); z.lineTo(78, 34); z.lineTo(56, 6); z.lineTo(42, 20); z.closePath(); }; shape(b, p, lin(b, -40, 50, [[0, "#3aa06a"], [1, "#1c5f5a"]]), "#3d1840", 5); b.strokeStyle = "rgba(255,190,120,.6)"; b.lineWidth = 4; b.beginPath(); b.moveTo(8, -5); b.quadraticCurveTo(76, -50, 160, 28); b.stroke(); });
  c.save(); c.translate(x + d * 18 * q, y - 304 * q); [0.3, 2.7, -0.35, 3.45, -1.0, 4.1, 1.0, 2.1].forEach((a, k) => { c.save(); const flip = Math.cos(a) < 0; if (flip) c.scale(-1, 1); c.rotate((flip ? Math.PI - a : a) + Math.sin(t * 1.3 + ph + k) * 0.05); blit(c, w); c.restore(); }); for (const [dx, dy] of [[-9, 8], [10, 11]]) shape(c, ell(dx * q, dy * q, 11 * q), "#8a4a3a", "#3d1840", 4); c.restore();
}
export const PLUS = {
  stadion: { ...stadion, name: "Stadion", hinweis: "zwei Ränge, Videowürfel, La Ola, Lichtkegel; beim Tor springt die Seite des Schützen" },
  strand: { ...strand, name: "Strand", hinweis: "Meer mit Fläche, Bar, Badegäste, Palmen im Wind; beim Tor Feuerwerk mit Spiegelung" },
};
