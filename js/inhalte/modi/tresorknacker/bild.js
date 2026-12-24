// Tresorknacker: Schatzkammer einer Bank. Hinten hält eine Rundtür den Pokal unter Verschluss und zählt die Sekunden, vor den
// Toren stehen Stahltüren, die im Boden versinken; aus jedem Spalt fällt warmes Licht. Zuschauer sind Sparschweine.
// Oberkante der Türen = z.spalt aus mechanik.js, genau dort prallt der Ball ab.
import { FT, G, GOAL_H, GOAL_W, TAU, W, back, bigText, blit, bodenX, box, clamp, ell, glow, inside, jubelRest, layer, lin, linX, poly, rng, shape, smooth, star, t } from "../../zeichnen.js";

const VY = 166, RA = 178, RI = 136, RT = 146;       // Rundtür: Mitte, Rahmen außen, Öffnung, Türblatt
const ZU = 15, RIESIG = 60, SPERRE = 2, RIESE = 120;   // wie in mechanik.js; RIESE: so viel höher liegt die Latte beim Riesentor
const SPALT = [0, 64, 95, 126, 157, 188, 230], GANZ = 230;   // Lücke unter der Latte je Stufe
const LINIE = "#0e1430";
let M = W / 2;                                      // Feldmitte; folgt der Feldgröße (frisch)
const frisch = () => { M = W / 2; };
/** Ohne Spielstand (Vorschaubild): Tresor offen, Türen halb versunken */
const VORSCHAU = { t: 24, stufe: [3, 2], spalt: [126, 95], riegel: [0, 0], cd: [0, 0] };
const aufSeit = z => clamp(z.t - ZU, -ZU, 99);

// ---------- Kleine Formen ----------
const niete = (b, x, y, r = 4) => { b.fillStyle = "rgba(4,14,24,.55)"; b.beginPath(); b.arc(x + 1, y + 2, r, 0, TAU); b.fill(); b.fillStyle = "#5e8791"; b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); b.fillStyle = "rgba(255,255,255,.4)"; b.beginPath(); b.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, TAU); b.fill(); };
/** Goldbarren von vorn mit heller Oberseite; x, y = Mitte unten */
function barren(b, x, y, w = 84, h = 34, dunkel = 0) {
  const k = w * 0.13;
  shape(b, poly([[x - w / 2, y], [x - w / 2 + k, y - h * 0.68], [x + w / 2 - k, y - h * 0.68], [x + w / 2, y]]), lin(b, y - h * 0.7, y, [[0, "#ffc12e"], [1, "#d87a14"]]), LINIE, 4);
  shape(b, poly([[x - w / 2 + k, y - h * 0.68], [x - w / 2 + k * 2, y - h], [x + w / 2 - k * 2, y - h], [x + w / 2 - k, y - h * 0.68]]), "#ffe88a", LINIE, 4);
  b.strokeStyle = "rgba(150,72,10,.55)"; b.lineWidth = 2.5; b.beginPath(); box(x - w * 0.22, y - h * 0.5, w * 0.44, h * 0.3, 3)(b); b.stroke();
  if (dunkel) { b.fillStyle = `rgba(6,30,40,${dunkel})`; b.beginPath(); poly([[x - w / 2, y], [x - w / 2 + k * 2, y - h], [x + w / 2 - k * 2, y - h], [x + w / 2, y]])(b); b.fill(); }
}
function muenze(c, x, y, r, dreh = 1) { shape(c, ell(x, y, Math.max(2, r * Math.abs(dreh)), r), "#ffc933", LINIE, 3.5); if (Math.abs(dreh) > 0.4) { c.strokeStyle = "#f29a1f"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, r * 0.58 * Math.abs(dreh), r * 0.58, 0, 0, TAU); c.stroke(); } }
/** Speichenrad um (0, 0); d: Dicke des Rings */
function handrad(b, r, speichen, d = 1) {
  const ring = () => { b.beginPath(); b.arc(0, 0, r * 0.8, 0, TAU); }, arme = () => { b.beginPath(); for (let k = 0; k < speichen; k++) { const a = k / speichen * TAU - Math.PI / 2; b.moveTo(0, 0); b.lineTo(Math.cos(a) * r, Math.sin(a) * r); } };
  b.lineCap = "round"; b.strokeStyle = LINIE; arme(); b.lineWidth = r * 0.34; b.stroke(); ring(); b.lineWidth = r * (0.19 + 0.23 * d); b.stroke();
  b.strokeStyle = "#f29a1f"; arme(); b.lineWidth = r * 0.17; b.stroke(); b.strokeStyle = "#ffc933"; ring(); b.lineWidth = r * 0.23 * d; b.stroke();
  b.strokeStyle = "rgba(255,245,190,.85)"; b.lineWidth = r * 0.07 * d; b.beginPath(); b.arc(0, 0, r * 0.83, 3.5, 5.2); b.stroke();
  for (let k = 0; k < speichen; k++) { const a = k / speichen * TAU - Math.PI / 2; shape(b, ell(Math.cos(a) * r, Math.sin(a) * r, r * 0.13), "#ffe88a", LINIE, r * 0.08); }
  shape(b, ell(0, 0, r * 0.27), "#ffc933", LINIE, r * 0.1);
}

// ---------- Raum (einmal gemalt) ----------
/** Schließfächer verschiedener Größe, zum Rand hin dunkler, einige offen */
function faecher(b, x0, x1, y0, saat) {
  const C = 62, nx = Math.ceil((x1 - x0) / C), ny = Math.ceil((FT - y0) / C), belegt = new Set(), r = rng(saat), k = (i, j) => i + ":" + j;
  b.fillStyle = "#061d27"; b.fillRect(x0, y0, x1 - x0, FT - y0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (belegt.has(k(i, j))) continue;
    const q = r(), frei = !belegt.has(k(i + 1, j)) && i + 1 < nx, w = q < 0.42 && frei ? 2 : 1, h = q > 0.24 && q < 0.62 && j + 1 < ny ? 2 : 1;
    for (let a = 0; a < w; a++) for (let e = 0; e < h; e++) belegt.add(k(i + a, j + e));
    const x = x0 + i * C + 3, y = FT - (j + h) * C + 3, bw = w * C - 6, bh = h * C - 6, nah = clamp(1 - (Math.abs(x + bw / 2 - M) - 400) / 560, 0, 1), offen = q > 0.86 || (q < 0.05 && h > 1);
    const ton = r(-7, 7), f = (a, e) => `hsl(${191 + ton * 0.6}, ${58 - nah * 8}%, ${a + (e - a) * nah + ton * 0.35}%)`;
    if (offen) {
      shape(b, box(x, y, bw, bh, 5), "#04141c", LINIE, 4);
      inside(b, box(x + 2, y + 2, bw - 4, bh - 4, 4), () => { glow(b, x + bw * 0.55, y + bh, bw * 0.95, "255,186,60", 0.55 + nah * 0.3); for (let a = 0; a < w + 1; a++) muenze(b, x + bw * 0.4 + a * 19, y + bh - 9, 10); });
      shape(b, poly([[x, y], [x - 15, y + 8], [x - 15, y + bh + 6], [x, y + bh]]), f(20, 34), LINIE, 4);
    } else {
      shape(b, box(x, y, bw, bh, 5), f(14, 25), LINIE, 4);
      b.strokeStyle = f(20, 34); b.lineWidth = 3; b.beginPath(); b.moveTo(x + 6, y + bh - 8); b.lineTo(x + 6, y + 6); b.lineTo(x + bw - 8, y + 6); b.stroke();
      b.fillStyle = f(9, 17); b.fillRect(x + 7, y + bh - 9, bw - 12, 4);
      b.fillStyle = `rgba(255,201,51,${0.3 + nah * 0.4})`; b.beginPath(); b.arc(x + bw - 15, y + bh / 2, 5, 0, TAU); b.fill(); b.fillStyle = LINIE; b.fillRect(x + bw - 16, y + bh / 2 - 1, 2, 6);
      b.fillStyle = f(26, 40); b.fillRect(x + 13, y + 13, 20, 6);
    }
  }
}
/** Pfeiler mit Goldband, die den Bogen über der Rundtür tragen */
function pfeiler(b, x, y0) {
  const g = linX(b, x - 40, x + 40, [[0, "#0d3a46"], [0.35, "#2a7581"], [0.6, "#1a5562"], [1, "#0a2b36"]]);
  b.fillStyle = "rgba(2,12,20,.4)"; b.fillRect(x - 34, y0, 88, FT - y0);
  shape(b, box(x - 38, y0, 76, FT - y0 + 4, 3), g, LINIE, 5);
  for (let y = FT - 74; y > y0; y -= 74) { b.fillStyle = "rgba(5,22,32,.5)"; b.fillRect(x - 36, y, 72, 4); for (const d of [-26, 26]) niete(b, x + d, y - 16); }
  for (const y of [86, 100]) { b.fillStyle = "#f29a1f"; b.fillRect(x - 36, y, 72, 7); b.fillStyle = "#ffd964"; b.fillRect(x - 36, y, 72, 3); }
  shape(b, box(x - 50, FT - 36, 100, 42, 6), g, LINIE, 5); b.fillStyle = "rgba(180,230,235,.25)"; b.fillRect(x - 44, FT - 31, 88, 5);
}
function leitung(b, x0, x1, y, d, col) {
  b.fillStyle = "rgba(2,12,20,.45)"; b.fillRect(x0, y + d * 0.4, x1 - x0, d);
  shape(b, c => c.rect(x0, y - d / 2, x1 - x0, d), lin(b, y - d / 2, y + d / 2, [[0, col[0]], [0.35, col[1]], [1, col[2]]]), LINIE, 5);
  b.fillStyle = "rgba(255,255,255,.22)"; b.fillRect(x0, y - d * 0.28, x1 - x0, d * 0.12);
  for (let x = Math.ceil(x0 / 170) * 170 + 60; x < x1; x += 170) shape(b, box(x - 12, y - d / 2 - 5, 24, d + 10, 4), col[1], LINIE, 4);
}
function lampe(b, x, y, y0) {
  b.strokeStyle = LINIE; b.lineWidth = 6; b.beginPath(); b.moveTo(x, y0); b.lineTo(x, y - 24); b.stroke();
  b.save(); b.globalCompositeOperation = "lighter"; b.fillStyle = lin(b, y, FT, [[0, "rgba(255,214,130,.34)"], [1, "rgba(255,190,90,0)"]]); b.beginPath(); b.moveTo(x - 34, y); b.lineTo(x + 34, y); b.lineTo(x + 170, FT); b.lineTo(x - 170, FT); b.fill(); b.restore();
  shape(b, ell(x, y + 2, 36, 9), "#ffeeb0", LINIE, 4);
  shape(b, c => { c.moveTo(x - 46, y + 2); c.quadraticCurveTo(x - 36, y - 30, x - 10, y - 32); c.lineTo(x + 10, y - 32); c.quadraticCurveTo(x + 36, y - 30, x + 46, y + 2); c.closePath(); }, lin(b, y - 32, y, [[0, "#ff9f3a"], [1, "#d4611a"]]), LINIE, 5);
}
/** Barrenstapel; breite = Barren in der untersten Reihe */
function stapel(b, x, reihen) {
  b.fillStyle = "rgba(2,14,20,.5)"; b.beginPath(); b.ellipse(x, FT + 12, reihen[0] * 48 + 26, 15, 0, 0, TAU); b.fill();
  reihen.forEach((n, j) => { for (let i = 0; i < n; i++) barren(b, x + (i - (n - 1) / 2) * 92, FT + 12 - j * 34, 90, 34, 0.24 - j * 0.05); });
}
function rahmen(b) {
  b.fillStyle = "rgba(2,12,20,.5)"; b.beginPath(); b.arc(M + 10, VY + 14, RA + 16, 0, TAU); b.fill();
  shape(b, ell(M, VY, RA + 12), "#12414d", LINIE, 6);
  shape(b, c => { c.arc(M, VY, RA, 0, TAU); c.arc(M, VY, RI, 0, TAU, true); }, lin(b, VY - RA, VY + RA, [[0, "#c9dbe2"], [0.45, "#7f9ba8"], [1, "#3f5e6b"]]), LINIE, 6);
  b.strokeStyle = "rgba(255,255,255,.55)"; b.lineWidth = 5; b.beginPath(); b.arc(M, VY, RA - 9, 3.6, 5.6); b.stroke();
}
function halle(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#04141d"], [0.55, "#0b3642"], [1, "#0e4450"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  const innen = M - 430, L = innen - 30, S = Math.ceil((L - R.x0) / 62) * 62;
  faecher(b, L - S, L, R.y0, 11); faecher(b, M + 460, M + 460 + S, R.y0, 23);
  // Mittelfeld: Stahlplatten und ein Bogen aus Nieten um die Rundtür
  for (let x = innen + 30; x < M + 430; x += 100) for (let y = FT; y > R.y0; y -= 100) { b.strokeStyle = "rgba(3,16,26,.55)"; b.lineWidth = 4; b.strokeRect(x, y - 100, 100, 100); b.strokeStyle = "rgba(130,205,210,.10)"; b.lineWidth = 2; b.beginPath(); b.moveTo(x + 4, y - 4); b.lineTo(x + 4, y - 96); b.lineTo(x + 96, y - 96); b.stroke(); }
  glow(b, M, VY, 460, "70,190,200", 0.34);
  for (const [r, w, col] of [[330, 62, LINIE], [330, 52, "#1c5a67"], [312, 6, "#ffc933"], [350, 5, "#3a8c98"]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.arc(M, VY, r, Math.PI * 0.94, Math.PI * 2.06); b.stroke(); }
  for (let k = 0; k <= 16; k++) { const a = Math.PI * (0.97 + k * 1.06 / 16); niete(b, M + Math.cos(a) * 332, VY + Math.sin(a) * 332, 6); }
  for (const d of [-1, 1]) pfeiler(b, M + d * 420, R.y0);
  leitung(b, R.x0, M - 460, -34, 34, ["#c06a2c", "#8c4218", "#45200f"]); leitung(b, M + 460, R.x1, -34, 34, ["#c06a2c", "#8c4218", "#45200f"]);
  leitung(b, R.x0, M - 460, 6, 20, ["#4b8f99", "#22606c", "#0d2f3a"]); leitung(b, M + 460, R.x1, 6, 20, ["#4b8f99", "#22606c", "#0d2f3a"]);
  for (const d of [-1, 1]) lampe(b, M + d * 292, 34, R.y0);
  // zum Rand dunkler: die Mitte gehört dem Tresor, die Seiten den Türen
  for (const d of [-1, 1]) { const x = d < 0 ? R.x0 : M + 460, e = d < 0 ? M - 460 : R.x1; b.fillStyle = linX(b, x, e, d < 0 ? [[0, "rgba(2,10,18,.62)"], [1, "rgba(2,10,18,0)"]] : [[0, "rgba(2,10,18,0)"], [1, "rgba(2,10,18,.62)"]]); b.fillRect(x, R.y0, e - x, FT - R.y0); }
  b.fillStyle = lin(b, 180, FT, [[0, "rgba(3,18,28,0)"], [1, "rgba(3,18,28,.5)"]]); b.fillRect(R.x0, 180, R.x1 - R.x0, FT - 180);
  rahmen(b);
}
function boden(b, R, L) {
  b.fillStyle = "#1f7a55"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, "#1f7a57", "#1a6b4e", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Bodenplatten schimmern durch: Fugen in der Perspektive
  b.strokeStyle = "rgba(6,40,40,.22)"; b.lineWidth = 3; for (let i = -6; i <= 22; i++) { const x = i * W / 16; b.beginPath(); b.moveTo(bodenX(x, FT), FT); b.lineTo(bodenX(x, R.y1), R.y1); b.stroke(); }
  b.fillStyle = lin(b, FT, FT + 120, [[0, "rgba(3,20,34,.62)"], [1, "rgba(3,20,34,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 120);
  for (const d of [-1, 1]) { b.fillStyle = linX(b, M + d * 520, d < 0 ? R.x0 : R.x1, [[0, "rgba(3,20,34,0)"], [1, "rgba(3,20,34,.4)"]]); b.fillRect(d < 0 ? R.x0 : M + 520, FT, (d < 0 ? M - 520 - R.x0 : R.x1 - M - 520), R.y1 - FT); }
  b.restore();
  L.fieldLines(b, "rgba(255,232,160,.72)", R);
  // Schwelle hinten: Stahlkante mit Goldstreifen
  b.fillStyle = "#0a2b36"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 13); b.fillStyle = "#f2b32a"; b.fillRect(R.x0, FT - 8, R.x1 - R.x0, 3); b.fillStyle = "rgba(0,8,20,.4)"; b.fillRect(R.x0, FT + 5, R.x1 - R.x0, 7);
  L.front(b, R, "", "#06262a", "", true);
}

// ---------- Rundtür und Schatz ----------
function pokal(b) {
  for (const d of [-1, 1]) { const h = c => { c.moveTo(d * 42, -52); c.bezierCurveTo(d * 92, -62, d * 86, 6, d * 30, 14); }; b.lineCap = "round"; for (const [w, col] of [[20, LINIE], [10, "#ffc933"]]) { b.beginPath(); h(b); b.lineWidth = w; b.strokeStyle = col; b.stroke(); } }
  const k = c => { c.moveTo(-52, -70); c.lineTo(52, -70); c.bezierCurveTo(52, 10, 34, 30, 12, 36); c.lineTo(12, 56); c.lineTo(-12, 56); c.lineTo(-12, 36); c.bezierCurveTo(-34, 30, -52, 10, -52, -70); c.closePath(); };
  shape(b, k, linX(b, -52, 52, [[0, "#ffe27a"], [0.35, "#fff3bf"], [0.55, "#ffc933"], [1, "#e58a17"]]), LINIE, 6);
  shape(b, ell(0, -70, 54, 10), "#d97b14", LINIE, 5);
  shape(b, box(-38, 54, 76, 17, 5), "#f29a1f", LINIE, 5); shape(b, box(-48, 70, 96, 22, 5), "#176b78", LINIE, 5);
  shape(b, star(0, -24, 25, 11), "#fff", LINIE, 4.5);
}
/** Kammer hinter der Rundtür: warmes Licht, Barren, Pokal (Strahlen drehen sich dahinter, siehe tresor) */
const strahlen = () => layer("tresorknacker-strahlen", -RI - 6, -RI - 6, RI + 6, RI + 6, b => {
  b.fillStyle = "#f7a928"; b.beginPath(); b.arc(0, 0, RI, 0, TAU); b.fill();
  b.fillStyle = "#ffcb55"; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; b.beginPath(); b.moveTo(0, 0); b.arc(0, 0, RI, a, a + TAU / 28); b.fill(); }
  glow(b, 0, 0, RI, "255,246,200", 0.95);
});
const schatz = b => inside(b, ell(0, 0, RI), () => {
  b.save(); b.translate(0, -22); pokal(b); b.restore();
  for (const [y, n, o] of [[96, 3, 0], [128, 4, 0], [160, 5, 0]]) for (let i = 0; i < n; i++) barren(b, (i - (n - 1) / 2) * 82 + o, y, 80, 34);
  for (const [x, y] of [[-92, 62], [-74, 68], [88, 64], [104, 56], [70, 70]]) muenze(b, x, y, 12);
  b.strokeStyle = "rgba(70,24,0,.35)"; b.lineWidth = 26; b.beginPath(); b.arc(0, 0, RI + 2, 0, TAU); b.stroke();
});
/** Türblatt von vorn, ohne Rad und Zahl */
const blattVorn = () => layer("tresorknacker-blatt", -RT - 6, -RT - 6, RT + 6, RT + 6, b => {
  shape(b, ell(0, 0, RT), lin(b, -RT, RT, [[0, "#d7e5ea"], [0.5, "#93aeba"], [1, "#54727f"]]), LINIE, 6);
  shape(b, ell(0, 0, RT - 22), lin(b, -RT, RT, [[0, "#6f8d9a"], [1, "#a9c1cb"]]), LINIE, 4);
  shape(b, ell(0, 0, RT - 32), linX(b, -RT, RT, [[0, "#c4d6dd"], [0.5, "#8aa6b2"], [1, "#64828f"]]), "rgba(14,20,48,.7)", 3);
  b.strokeStyle = "rgba(255,255,255,.6)"; b.lineWidth = 5; b.beginPath(); b.arc(0, 0, RT - 8, 3.7, 5.3); b.stroke();
});
/** Innenseite des aufgeschwungenen Blatts: Zahnräder und Bolzen */
const blattInnen = b => {
  shape(b, ell(0, 0, RT), lin(b, -RT, RT, [[0, "#5e7f8c"], [1, "#2c4854"]]), LINIE, 6); shape(b, ell(0, 0, RT - 20), "#1b3a46", LINIE, 5);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.lineCap = "round"; for (const [w, col] of [[26, LINIE], [16, "#ffc933"], [5, "#fff1b0"]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); b.lineTo(Math.cos(a) * 112, Math.sin(a) * 112); b.stroke(); } }
  shape(b, star(0, 0, 62, 50, 12), "#b9cdd6", LINIE, 5); shape(b, ell(0, 0, 30), "#f29a1f", LINIE, 5); shape(b, ell(0, 0, 11), "#fff1b0", LINIE, 4);
};
/** Blatt an der Angel rechts, um w (rad) zum Betrachter hin geöffnet */
function blatt(c, w, malen) {
  const D = 46, hx = M + RT - 2, co = Math.cos(w), si = Math.sin(w), vx = hx - RT * co, ix = vx - D * si, rx = RT * Math.max(0.02, Math.abs(co)), innen = co < 0, fern = innen ? vx : ix, nah = innen ? ix : vx;
  if (w > 0.02) {
    shape(c, ell(fern, VY, rx, RT), "#2c4854", LINIE, 7);
    shape(c, q => q.rect(Math.min(fern, nah), VY - RT, Math.abs(nah - fern), 2 * RT), lin(c, VY - RT, VY + RT, [[0, "#cfdfe5"], [0.25, "#8fabb7"], [1, "#3d5a67"]]), LINIE, 5);
    for (const u of [-0.62, -0.22, 0.2, 0.6]) { const y = VY + u * RT, e = Math.min(fern, nah) - rx * Math.sqrt(1 - u * u) * 0.2; shape(c, box(e - 20 * si, y - 11, 24, 22, 6), "#ffc933", LINIE, 4.5); }
  }
  c.save(); c.translate(nah, VY); c.scale(innen ? -Math.abs(co) : Math.max(0.02, co), 1); if (innen) blattInnen(c); else { blit(c, blattVorn()); malen(); } c.restore();
  for (const y of [-78, 47]) shape(c, box(hx - 13, VY + y - 16, 34, 32, 7), "#7f9ba8", LINIE, 5);   // Angeln
}
const WEIT = 2.02;   // so weit (rad) schwingt das Blatt auf
/** Fünfzehn Lampen im Rahmen, an: so viele leuchten schon (für jede Sekunde eine); fest: gleich in ein Zwischenbild */
function lampen(c, an, fest) {
  const ort = n => { const a = n / ZU * TAU - Math.PI / 2; return [M + Math.cos(a) * 158, VY + Math.sin(a) * 158]; };
  const aus = b => { for (let n = 0; n < ZU; n++) shape(b, ell(...ort(n), 10), "#173a46", LINIE, 4.5); };
  if (fest) aus(c); else blit(c, layer("tresorknacker-lampen", M - 172, VY - 172, M + 172, VY + 172, aus));
  c.fillStyle = "#ffd23f"; c.beginPath(); for (let n = 0; n < an; n++) { const [x, y] = ort(n); c.moveTo(x + 8, y); c.arc(x, y, 8, 0, TAU); } c.fill();
}
/** Offene Kammer mit Lampen und Blatt; w: Stellung des Blatts */
function kammer(c, w, malen) {
  c.save(); c.translate(M, VY); schatz(c); c.restore();
  c.lineWidth = 6; c.strokeStyle = LINIE; c.beginPath(); c.arc(M, VY, RI, 0, TAU); c.stroke();
  lampen(c, ZU, true); blatt(c, w, malen);
}
/** Rundtür hinten: zählt die letzten Sekunden, dann schwingt sie auf */
function tresor(c, s, z) {
  const auf = aufSeit(z), k = s.calm || s.still ? (auf >= 0 ? 1 : 0) : clamp((auf - 0.25) / 1.05, 0, 1), rest = Math.ceil(ZU - z.t), zeit = s.calm ? 0 : s.t;
  const rad = () => {
    const takt = z.t % 1, dreh = auf > 0 ? ZU + auf * 14 : Math.floor(z.t) + (s.calm ? 0 : back(clamp(takt / 0.22, 0, 1)));
    c.save(); c.rotate(dreh * TAU / 15); blit(c, layer("tresorknacker-rad", -124, -124, 124, 124, b => handrad(b, 104, 6, 0.6))); c.restore();
    blit(c, layer("tresorknacker-nabe", -68, -68, 68, 68, b => { shape(b, ell(0, 0, 62), "#0b2a36", LINIE, 6); b.strokeStyle = "#ffc933"; b.lineWidth = 5; b.beginPath(); b.arc(0, 0, 55, 0, TAU); b.stroke(); }));
    if (auf < 0 && !(s.st?.ph === "cd" && s.st.pt < 3)) bigText(c, String(rest), 0, 5, 84, "#ffe14d", 0, rest <= 3 && !s.calm ? 1 + 0.16 * (1 - smooth(takt / 0.4)) : 1);
  };
  if (!k) { lampen(c, Math.min(ZU, Math.floor(z.t))); blatt(c, 0, rad); return; }
  c.save(); c.translate(M, VY); c.rotate(zeit * 0.12); blit(c, strahlen()); c.restore();
  if (k < 1) kammer(c, back(k) * WEIT, rad);
  else blit(c, layer("tresorknacker-offen", M - 172, VY - 172, M + 290, VY + 172, b => kammer(b, WEIT)));
  if (!s.still && !s.calm && s.fein) for (let n = 0; n < 4; n++) { const ph = (zeit * 0.45 + n * 0.27) % 1, [dx, dy] = [[-34, -84], [48, 74], [-70, 100], [26, -52]][n], r = 13 * Math.sin(ph * Math.PI); if (r > 1) { c.fillStyle = "#fffbe6"; c.beginPath(); star(M + dx, VY + dy, r, r * 0.22, 4)(c); c.fill(); } }
}

// ---------- Sparschweine ----------
const SCHWEINE = [   // Lage zur Mitte, Höhe über der Schwelle, Farbe, Schal (Seite, für die es jubelt), Größe
  { x: -335, y: 90, col: ["#ff9fb8", "#e76a8d"], fan: 0, k: 1 }, { x: -422, y: -12, col: ["#8fe0c0", "#46b390"], fan: 0, k: 0.84 },
  { x: 335, y: 90, col: ["#ffc6a0", "#ee8a5c"], fan: 1, k: 1 }, { x: 422, y: -12, col: ["#c7b0ff", "#8d6fdf"], fan: 1, k: 0.84 },
];
const schweinBild = (n, froh) => layer(`tresorknacker-schwein${n}${froh ? "f" : ""}`, -78, -84, 78, 50, b => {
  const [hell, tief] = SCHWEINE[n].col, schal = SCHWEINE[n].fan ? "#22d3ee" : "#ff6b1a", L = "#3a1730";
  for (const x of [-36, 36]) shape(b, box(x - 13, 22, 26, 24, 7), tief, L, 5);
  for (const d of [-1, 1]) shape(b, poly([[d * 24, -46], [d * 54, -72], [d * 58, -30]]), tief, L, 5);
  shape(b, ell(0, -4, 66, 50), lin(b, -54, 46, [[0, hell], [1, tief]]), L, 5.5);
  b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(-34, -30, 14, 7, -0.7, 0, TAU); b.fill();
  shape(b, box(-19, -48, 38, 8, 4), "#3a1730", L, 2);   // Münzschlitz
  shape(b, c => { c.moveTo(-60, 20); c.quadraticCurveTo(0, 44, 60, 20); c.lineTo(56, 34); c.quadraticCurveTo(0, 58, -56, 34); c.closePath(); }, schal, L, 4.5);
  shape(b, box(30, 28, 18, 22, 4), schal, L, 4.5);
  shape(b, ell(0, 4, 23, 16), hell, L, 5); b.fillStyle = L; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(d * 8, 4, 3.6, 5.5, 0, 0, TAU); b.fill(); }
  for (const d of [-1, 1]) if (froh) { b.strokeStyle = L; b.lineWidth = 6; b.lineCap = "round"; b.beginPath(); b.arc(d * 30, -14, 10, Math.PI * 1.1, Math.PI * 1.9); b.stroke(); } else shape(b, ell(d * 30, -17, 12, 13), "#fff", L, 4.5);
  if (froh) shape(b, c => { c.arc(0, 21, 9, 0, Math.PI); c.closePath(); }, "#a5304f", L, 3.5);
  b.fillStyle = "rgba(255,70,110,.35)"; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(d * 45, 4, 9, 6, 0, 0, TAU); b.fill(); }
});
function schweine(c, s, z) {
  const ball = s.view && s.view.b, jubel = jubelRest(s.goalT), stoss = Math.max(...z.cd) - SPERRE, auf = aufSeit(z), zeit = s.t;
  SCHWEINE.forEach((q, n) => {
    const x = M + q.x, y0 = FT - q.y, feiert = jubel > 0 && s.goalI === q.fan, traurig = jubel > 0 && !feiert, offen = auf > 0 && auf < 1.8;
    let h = 0;
    if (!s.calm && !s.still) h = feiert ? Math.abs(Math.sin(zeit * 7 + n)) * 58 * jubel : offen ? Math.abs(Math.sin((auf + n * 0.07) * 6)) * 26 : stoss > -0.4 ? Math.sin(clamp(-stoss / 0.4, 0, 1) * Math.PI) * 20 : Math.max(0, Math.sin(zeit * 1.3 + n * 2.1)) ** 14 * 9;
    c.fillStyle = "rgba(2,14,20,.4)"; c.beginPath(); c.ellipse(x, y0 + 4, 52 * q.k * (1 - h / 160), 7, 0, 0, TAU); c.fill();
    c.save(); c.translate(x, y0 - 44 * q.k - h); c.scale(q.k, q.k * (traurig ? 0.9 : 1)); if (traurig) c.translate(0, 6);
    const froh = feiert || offen; blit(c, schweinBild(n, froh));
    if (!froh) { const dx = ball ? clamp((ball.x - x) / 420, -1, 1) * 5 : 0, dy = traurig ? 6 : ball ? clamp((ball.y - y0) / 300, -1, 1) * 5 : 0; c.fillStyle = "#3a1730"; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 30 + dx, -17 + dy, 6, 0, TAU); c.fill(); } }
    c.restore();
    // Münzen hüpfen aus dem Schlitz
    if (feiert && !s.calm && s.fein !== false) for (let k = 0; k < 3; k++) { const u = (zeit * 1.3 + k / 3 + n * 0.2) % 1; muenze(c, x + (k - 1) * 46 * u, y0 - 100 * q.k - h * 0.5 - Math.sin(u * Math.PI) * 74 + u * 40, 10, Math.cos(u * 14)); }
  });
}
/** Goldlicht der offenen Kammer auf Wand und Boden */
const goldlicht = () => layer("tresorknacker-licht", -470, -250, 470, 300, b => {
  glow(b, 0, 0, 380, "255,180,60", 0.55, 0.64);
  b.save(); b.beginPath(); b.rect(-470, FT - VY, 940, 400); b.clip(); glow(b, 0, FT - VY + 10, 465, "255,196,90", 0.55, 0.28); b.restore();
}, 0.25);

// ---------- Türen vor den Toren ----------
const latte = goal => G - GOAL_H * goal;
/** Vorderseite der Tür in voller Höhe; Oberkante bei y = 0, Feldseite rechts (rechtes Tor: gespiegelt) */
const HT = GOAL_H, BT = GOAL_W - 9;
const tuerBild = () => layer("tresorknacker-tuer", -2, -6, GOAL_W + 6, HT + 8, b => {
  const x = 4, w = BT;
  shape(b, box(x, 0, w, HT + 6, 4), linX(b, x, x + w, [[0, "#6d8b98"], [0.3, "#b9cdd6"], [0.62, "#e4eef2"], [1, "#8aa5b1"]]), LINIE, 6);
  b.fillStyle = "rgba(30,60,80,.32)"; b.fillRect(x + 4, 104, w - 8, 4); b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(x + 4, 108, w - 8, 3);
  inside(b, box(x + 1, 1, w - 2, 27, 3), () => { b.fillStyle = "#ffd12e"; b.fillRect(x, 0, w, 28); b.fillStyle = "#1a1c33"; for (let k = -1; k < 7; k++) { b.beginPath(); b.moveTo(x + k * 32, 28); b.lineTo(x + k * 32 + 17, 0); b.lineTo(x + k * 32 + 33, 0); b.lineTo(x + k * 32 + 16, 28); b.fill(); } b.fillStyle = "rgba(255,255,255,.45)"; b.fillRect(x, 0, w, 5); });
  b.fillStyle = LINIE; b.fillRect(x, 27, w, 5);
  for (const X of [x + 13, x + w - 13]) for (const Y of [46, 92, 214]) { shape(b, ell(X, Y, 4.5), "#dbe7ec", LINIE, 3); }
});
const radBild = () => layer("tresorknacker-tuerrad", -42, -42, 42, 42, b => handrad(b, 33, 4));
/** Riegel quer über Tür und Pfosten: springt bei einem harten Schuss ab */
const riegelBild = () => layer("tresorknacker-riegel", -66, -20, 66, 20, b => {
  shape(b, box(-60, -13, 120, 26, 8), lin(b, -13, 13, [[0, "#ffe27a"], [0.45, "#ffc933"], [1, "#e07f14"]]), LINIE, 5.5);
  b.fillStyle = "rgba(255,255,255,.65)"; b.beginPath(); box(-50, -8, 74, 5, 2.5)(b); b.fill();
  for (const x of [-38, 38]) shape(b, box(x - 9, -18, 18, 36, 5), "#5e7f8c", LINIE, 5);
});
/** f(c) mit der Torlinie der Seite links außen: x = 0 Bildrand, x = GOAL_W Torlinie, nach rechts ins Feld */
function amTor(c, seite, f) { c.save(); if (seite) { c.translate(W, 0); c.scale(-1, 1); } f(); c.restore(); }
const tiefX = x => bodenX(x, G - 46);   // hinterer Rahmen des Tors (46 px höher)

/** Licht aus dem Spalt samt Deckel und Feldseite der Tür, hinter Spielern und Ball. Ruht die Tür, kommt es aus dem Zwischenbild */
function spaltlicht(c, s, z, i, o) {
  const sp = z.spalt[i], n = z.stufe[i], riese = o === latte(1) - RIESE, ruht = (riese || o === latte(1)) && sp === SPALT[n];
  if (!ruht) { amTor(c, i, () => lichtBild(c, sp, o)); return; }
  blit(c, layer(`tresorknacker-spalt${i}${n}${riese}`, i ? W - 640 : -6, o - 150, i ? W + 6 : 640, G + 60, b => amTor(b, i, () => lichtBild(b, sp, o))));
}
/** Tor innen, Strahl ins Feld, Fleck auf dem Rasen, Deckel und Feldseite der Tür */
function lichtBild(c, sp, o) {
  const offen = sp >= GANZ, kante = offen ? G : o + 6 + sp, k = smooth(sp / 64);
  if (k > 0) {
    // Leuchtendes Innere über der Türkante
    c.fillStyle = lin(c, o - 44, kante, offen ? [[0, "rgba(24,16,46,.94)"], [0.55, "rgba(66,36,40,.94)"], [1, "rgba(214,126,34,.94)"]] : [[0, "#ff9f1c"], [0.3, "#ffd04a"], [0.65, "#fff0a8"], [1, "#fffdf0"]]);
    c.beginPath(); c.moveTo(6, o); c.lineTo(tiefX(8), o - 44); c.lineTo(tiefX(GOAL_W), o - 44); c.lineTo(tiefX(GOAL_W), kante - 46); c.lineTo(GOAL_W, kante); c.lineTo(6, kante); c.fill();
    if (offen) {   // dunkle Öffnung mit hellem Netz: So sieht man, wie groß das Tor jetzt ist
      const xa = tiefX(8), xb = tiefX(GOAL_W), oben = o - 44, tief = G - 46;
      c.strokeStyle = "rgba(255,240,206,.72)"; c.lineWidth = 2.4; c.beginPath();
      for (let x = xa; x <= xb + 1; x += (xb - xa) / 5) { c.moveTo(x, oben); c.lineTo(x, tief); }
      for (let n = 0, m = Math.round((tief - oben) / 17); n <= m; n++) { const y = oben + (tief - oben) * n / m; c.moveTo(xa, y); c.lineTo(xb, y); c.lineTo(GOAL_W, y + 44 + 2 * n / m); }
      c.stroke();
    }
    // Strahl: drei Lagen, damit der Rand weich ausläuft; deckend gemischt, additiv würde Gold auf dem Rasen grün
    const x0 = GOAL_W - 2, x1 = GOAL_W + (offen ? 230 : 290 + sp * 1.4), stark = offen ? 0.4 : 1, strahl = (q, stufen) => {
      c.fillStyle = linX(c, x0, x1, stufen); c.beginPath(); c.moveTo(x0, o); c.lineTo(tiefX(GOAL_W), o - 44); c.lineTo(x1, o - 44 - (40 + sp * 0.4) * q * stark); c.lineTo(x1, Math.min(G + 30, kante + (60 + sp * 0.9) * q)); c.lineTo(x0, Math.min(G, kante)); c.fill();
    };
    for (const [q, a] of [[1, 0.4], [0.5, 0.48]]) strahl(q, [[0, `rgba(255,224,136,${a * k * stark})`], [0.3, `rgba(255,190,84,${a * k * stark * 0.55})`], [1, "rgba(255,160,60,0)"]]);
    strahl(0.12, [[0, `rgba(255,240,180,${0.62 * k * stark})`], [0.45, `rgba(255,200,90,${0.1 * k * stark})`], [1, "rgba(255,170,60,0)"]]);
    glow(c, GOAL_W + 110 + sp * 0.5, G + 2, 170 + sp, "255,190,84", 0.5 * k, 0.17);
  }
  if (offen) return;
  // Deckel und Feldseite geben der Tür Dicke
  const fx = tiefX(GOAL_W) - 1, y2 = G - 46, zu = k === 0, y = zu ? o + 4 : kante;
  if (!zu) shape(c, poly([[4, y], [tiefX(8), y - 46], [fx, y - 46], [GOAL_W, y]]), "#fff6d2", LINIE, 4);
  else { c.fillStyle = "#ffd45e"; c.beginPath(); poly([[6, y], [tiefX(8), y - 46], [fx, y - 46], [GOAL_W, y]])(c); c.globalAlpha = 0.35; c.fill(); c.globalAlpha = 1; }   // Schimmer durchs Dach verrät den Schatz
  inside(c, q => q.rect(0, 0, 400, G), () => {
    shape(c, poly([[GOAL_W, y], [fx, y - 46], [fx, y2], [GOAL_W, G + 4]]), linX(c, GOAL_W - 2, fx, [[0, zu ? "#8ba6b2" : "#f3e7c4"], [1, "#5f7f8c"]]), LINIE, 4);
    if (y - 18 < y2) shape(c, poly([[GOAL_W, y], [fx, y - 46], [fx, Math.min(y2, y - 18)], [GOAL_W, Math.min(G, y + 28)]]), "#ffd12e", LINIE, 4);
  });
}
/** Tür von vorn: steht vor Pfosten und Netz */
function tuer(c, s, z, i, o) {
  const sp = z.spalt[i]; if (sp >= GANZ - 2) return;
  const y = o + (sp > 0 ? 6 + sp : 5), seit = SPERRE - z.cd[i], stoss = seit < 0.35 && !s.calm ? Math.sin(seit * 60) * (1 - seit / 0.35) * 4 : 0, auf = aufSeit(z);
  c.save(); c.beginPath(); c.rect(-60, o - 200, 400, G - o + 200); c.clip(); c.translate(-Math.abs(stoss), 0);
  blit(c, tuerBild(), 0, y);
  c.save(); c.translate(4 + BT / 2, y + 68); c.rotate((s.calm ? 0 : (seit < 1 ? (1 - seit) ** 3 * -7 : 0) + sp * 0.03) + 0.4); blit(c, radBild()); c.restore();
  c.restore();
  // Riegel: heile sitzen fest; der letzte getroffene und beim Öffnen alle übrigen fliegen davon
  for (let n = 0; n < 2; n++) {
    const heil = n >= z.riegel[i], e = heil ? auf : n === z.riegel[i] - 1 ? seit : 9; if (e > 0.9 || (e > 0 && s.calm)) continue;
    const u = Math.max(0, e); c.save(); c.translate(58 + u * 300, o + 146 + n * 46 - 380 * u + 900 * u * u); c.rotate(u * (n ? 9 : -8)); c.globalAlpha = clamp((0.9 - u) * 4, 0, 1); blit(c, riegelBild()); c.restore();
  }
  // Staub am Boden, solange sie sinkt
  if (!s.calm && s.fein && sp > 0 && sp < SPALT[z.stufe[i]]) for (let n = 0; n < 7; n++) { const u = (s.t * 2.4 + n / 7) % 1; c.fillStyle = `rgba(226,232,214,${0.5 * (1 - u)})`; c.beginPath(); c.arc(10 + n * 19 + u * 16, G + 2 - u * 24, 7 + u * 12, 0, TAU); c.fill(); }
}
/** Lichtgitter: leuchtet in der Öffnung auf, wenn der eigene Ball daran abprallt. Je Tor: Spielzeit und Höhe des letzten Treffers */
let gitter = [null, null];
const LEUCHTET = 0.5;
function lichtgitter(c, s, z, i, o) {
  const g = gitter[i], e = g ? s.el - g.el : -1; if (e < 0 || e >= LEUCHTET) return;
  const a = 1 - smooth(e / LEUCHTET), oben = o + 6, unten = z.spalt[i] >= GANZ ? G : o + 6 + z.spalt[i], x0 = GOAL_W + 2, x1 = tiefX(GOAL_W) + 6, ab = x => 46 * (x - x0) / (x1 - x0);
  c.globalAlpha = a; c.lineCap = "round"; c.beginPath();
  for (const x of [x0, (x0 + x1) / 2, x1]) { c.moveTo(x, oben - ab(x)); c.lineTo(x, unten - ab(x)); }
  for (let y = oben + 10; y < unten; y += 24) { c.moveTo(x0, y); c.lineTo(x1, y - 46); }
  for (const [w, col] of [[9, "rgba(20,120,190,.55)"], [3.5, "#a8f4ff"]]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  glow(c, (x0 + x1) / 2, clamp(g.y, oben, unten) - 20, 95, "120,235,255", 0.75, 1.15); c.globalAlpha = 1;
}
/** Siegtor: Barren und Münzen rutschen aus dem geknackten Tor */
const BEUTE = [[0, 300, 0], [1, 208, 0], [2, 392, 0], [3, 120, 0], [4, 254, 1], [5, 346, 1], [6, 164, 1], [7, 300, 2], [8, 210, 2]];
const MUENZEN = [[462, 6], [488, -2], [500, 12], [566, 3], [592, 14], [684, 7], [430, 16], [118, 15], [236, 17]];
function beute(c, s) {
  const e = s.goalT - 0.12; if (e <= 0) return;
  for (const [n, x, j] of BEUTE) { const k = s.calm ? 1 : smooth((e - n * 0.045) / 0.55); if (k <= 0) continue; blit(c, layer("tresorknacker-barren", -48, -38, 48, 6, b => barren(b, 0, 0, 90, 34)), 40 + (x - 40) * k, G + 6 - j * 33 - Math.sin(k * Math.PI) * (40 + n * 9)); }
  MUENZEN.forEach(([x, y], n) => { const k = s.calm ? 1 : clamp((e - n * 0.05) / 0.9, 0, 1); if (k > 0) muenze(c, 60 + (x - 60) * k, G + y * k - Math.abs(Math.sin(k * 7)) * 90 * (1 - k), 12, k < 1 ? Math.cos(k * 16 + n) : 0.6 + (n % 3) * 0.2); });
}

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); halle(b, R); boden(b, R, { pitch, fieldLines, front });
    for (const d of [-1, 1]) stapel(b, M + d * 335, [3, 2, 1]);
  },
  mid(c, s) {
    frisch();
    const ruht = s.still && !s.st, z = s.z || (ruht ? { ...VORSCHAU, t: 0 } : VORSCHAU), auf = aufSeit(z), hell = s.calm || s.still ? (auf >= 0 ? 1 : 0) : smooth((auf - 0.3) / 0.9);
    if (hell > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = hell * (s.calm || s.still ? 0.9 : 0.86 + 0.06 * Math.sin(s.t * 1.7)); blit(c, goldlicht(), M, VY); c.restore(); }
    tresor(c, s, z); if (!ruht) schweine(c, s, z);   // im ruhenden Hintergrund fehlen sie: lite zeichnet sie je Bild
    if (s.still && s.st) for (const i of [0, 1]) { spaltlicht(c, s, z, i, latte(1)); amTor(c, i, () => tuer(c, s, z, i, latte(1))); }   // Vorschaubild
  },
  lite(c, s) { frisch(); tresor(c, s, s.z); schweine(c, s, s.z); },
  hinten(c, s) {
    const { z, view } = s; if (!z) return;
    for (const i of [0, 1]) {
      spaltlicht(c, s, z, i, latte(1) - RIESE * smooth((6 - (view.bigGoal[i] || 6)) / 0.35));
      if (!s.wdh && s.goalT < 9 && s.goalI === 1 - i) amTor(c, i, () => beute(c, s));
    }
    // Goldschein um den Ball, sobald es zählt
    if (z.t > ZU && !view.b.fx) { c.globalCompositeOperation = "lighter"; glow(c, view.b.x, view.b.y, view.b.r * 2.5, "255,150,50", 0.8 * smooth((z.t - ZU) / 0.6)); c.globalCompositeOperation = "source-over"; }
  },
  amBall(c, b, s) {
    if (!s.z || s.z.t < ZU || b.fx) return;
    c.lineWidth = 7; c.strokeStyle = LINIE; c.beginPath(); c.arc(b.x, b.y, b.r + 1, 0, TAU); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = "#ffd23f"; c.stroke();
  },
  vorn(c, s) {
    const { z, view } = s; if (!z) return;
    for (const i of [0, 1]) amTor(c, i, () => { tuer(c, s, z, i, latte(1)); lichtgitter(c, s, z, i, latte(1) - RIESE * (view.bigGoal[i] > 0)); });
    if (s.wdh) return;
    if (z.t < ZU) gitter = [null, null];   // neues Spiel
    for (const [ab, wort] of [[ZU, "auf"], [RIESIG, "riesig"]]) { const dauer = ab === ZU ? 2.4 : 1.3, u = (z.t - ab) / dauer; if (u > 0 && u < 1) { c.globalAlpha = clamp((1 - u) * 5, 0, 1); bigText(c, t("modus.tresorknacker." + wort).toUpperCase(), M, 412, 84, "#ffe14d", s.calm ? 0 : -0.03, s.calm ? 1 : back(u * dauer / 0.26)); if (ab === ZU) bigText(c, t("modus.tresorknacker.zeile"), M, 492, 58, "#fff", 0, s.calm ? 1 : back((u * dauer - 0.25) / 0.26)); c.globalAlpha = 1; } }
  },
  air(c, s) {   // Goldstaub im Licht der offenen Kammer
    if (!s.z || s.z.t < ZU) return;
    const zeit = s.calm ? 2 : s.t, a = smooth((s.z.t - ZU) / 1.5); c.fillStyle = `rgba(255,232,150,${0.75 * a})`; c.beginPath();
    for (let i = 0; i < 26; i++) { const u = (i * 0.618) % 1, v = (i * 0.377 + zeit * (0.018 + (i % 3) * 0.006)) % 1, x = M + (u - 0.5) * 1100 + Math.sin(zeit * 0.6 + i) * 18, y = 470 - v * 420, r = (1.6 + (i % 3) * 0.9) * Math.sin(v * Math.PI); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
    c.fill();
  },
  uhr: s => (s.z ? (s.z.t < ZU ? "0:" + String(Math.ceil(ZU - s.z.t)).padStart(2, "0") : t("modus.tresorknacker.zeile").toUpperCase()) : ""),
  ereignis(e, fx, { st }) {
    const was = e.k.slice(14);
    if (was === "riegel" || was === "treffer") { fx.burst("post", e.x, e.y); fx.shake(was === "riegel" ? 9 : 6); }
    else if (was === "gitter") gitter[e.s] = { el: st.el, y: e.y };
    else if (was === "dumpf") fx.burst("head", e.x, e.y);
    else if (was === "auf") fx.shake(8);
    else if (was === "krach") { fx.shake(12); fx.burst("dust", e.x, G, { n: 16 }); }
  },
  szenen: [
    { name: "zu", stelle: (st, w) => szene(st, w, { t: 6 }, { x: w * 0.44, y: 330, vx: 300, vy: -200 }), bild: 30, takte: 120 },
    { name: "riegel", stelle: (st, w) => szene(st, w, { t: 8 }, { x: w - 420, y: 500, vx: 1700, vy: -120, lt: 0, tch: 0.5 }), bild: 22, takte: 110 },
    { name: "auf", stelle: (st, w) => szene(st, w, { t: 13.2, riegel: [0, 1] }, { x: w * 0.4, y: 200, vx: 260, vy: -500 }), bild: 146, takte: 270 },
    { name: "spalt", stelle: (st, w) => szene(st, w, { t: 22, stufe: [2, 3], spalt: [95, 126] }, { x: w * 0.6, y: 380, vx: 900, vy: -620, lt: 0 }), bild: 18, takte: 140 },
    { name: "tuertreffer", stelle: (st, w) => szene(st, w, { t: 27, stufe: [3, 3], spalt: [126, 126] }, { x: 420, y: 590, vx: -1700, vy: -40, lt: 1, tch: 0.5 }), bild: 22, takte: 110 },
    { name: "lichtgitter", stelle: (st, w) => szene(st, w, { t: 31, stufe: [3, 3], spalt: [126, 126] }, { x: w - 420, y: 480, vx: 1250, vy: -110, lt: 1, tch: 0.5 }), bild: 18, takte: 110 },
    { name: "siegtor", stelle: (st, w) => szene(st, w, { t: 31, stufe: [3, 3], spalt: [126, 126] }, { x: w - 420, y: 480, vx: 1250, vy: -110, lt: 0, ltk: "kick", ltx: w - 480 }), bild: 50, takte: 200 },
    { name: "riesentore", stelle: (st, w) => szene(st, w, { t: 58.6, stufe: [6, 6], spalt: [GANZ, GANZ] }, { x: w * 0.5, y: 240, vx: -200, vy: -300 }), bild: 130, takte: 200 },
  ],
});
/** Stellung fürs Labor */
function szene(st, w, z, ball) { Object.assign(st.ix.arena, z); Object.assign(st.b, ball); st.p[0].x = w * 0.36; st.p[1].x = w * 0.7; }
