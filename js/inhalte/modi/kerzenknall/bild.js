// Kerzenknall: Gespielt wird auf einer riesigen Geburtstagstorte. Acht Kerzen am hinteren Rand zählen die Berührungen, mit
// jeder wird das Zimmer wärmer. Vier große Gäste sitzen direkt dahinter, schauen dem Ball nach, ducken sich vor der letzten
// Kerze weg und pusten nach dem Knall alles aus. Alles Bewegte folgt aus s.z (mechanik.js), auch in der Wiederholung.
import { FT, G, GOAL_H, GOAL_W, INK, TAU, TEAMFARBE, W, back, bigText, blit, box, clamp, displayFont, drawHead, ell, eo, glow, inside, layer, lin, poly, rng, shape, smooth, star, trn } from "../../zeichnen.js";

const N = 8, DOCHT = FT - 124;                        // Kerzen; Höhe der Dochte
const KERZE = ["#ff5c8a", "#ffc928", "#35cfa0", "#8f7bff"], HAUT_BALL = ["#ff4a78", "#fff8ee", "#7a4cff", "#fff8ee", "#ffc928", "#fff8ee", "#16b39a", "#fff8ee"];
const ECKE = 210;                                     // so breit bleiben die oberen Ecken frei: dort liegen Emote- und Pause-Knopf
const kx = i => W / 2 + (i - (N - 1) / 2) * 112;     // Kerze i
// Plätze der Gäste (Abstand zur Mitte: stets zwischen zwei Kerzen, so bleibt der Mund frei), Hutfarbe; wer gerade mitspielt,
// sitzt nicht am Tisch. Gemalt wird mit Kopfradius RG, gezeigt MASS-mal so groß (am Handy, wo oben der Platz fehlt, MASS_ENG)
const PLATZ = [[-560, "#ff5c8a"], [-224, "#35cfa0"], [224, "#ffc928"], [560, "#8f7bff"]], RG = 86, MASS = 1.66, MASS_ENG = 1.42, JUBELT = 0.5;
const GAST = [["nala", "#8d5a3b"], ["gamer", "#f0c9a6"], ["tina", "#f5c6a0"], ["rocco", "#c98b5e"], ["max", "#b8794f"], ["yuki", "#ffe0c4"]];

// ---------- Ruhendes Bild: Zimmer und Torte ----------
function zimmer(b, R) {
  const w = R.x1 - R.x0, M = W / 2, oben = R.y0 + Math.max(0, (w - W) / 2);   // oben: Bildkante ohne den Rand für das Wackeln
  b.fillStyle = lin(b, oben, FT, [[0, "#1b3f74"], [0.45, "#2a7f9c"], [1, "#58b8a4"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  b.fillStyle = "rgba(255,255,255,.05)"; for (let x = M - 48 - 96 * 12; x < R.x1; x += 192) b.fillRect(x, R.y0, 96, FT - R.y0);
  // Dauerlicht: Lampions und Lichterkette, dazwischen Wimpel; hinter der Anzeige bleibt es ruhig
  for (const d of [-1, 1]) {
    const q = (x0, y0, x1, y1, h) => t => [M + d * (x0 + (x1 - x0) * t), y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * h];
    const schnur = (f, col, lw) => { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); for (let t = 0; t <= 1.001; t += 0.05) b.lineTo(...f(t)); b.stroke(); };
    const wimpel = q(330, oben + 14, 900, oben + 8, 62), lichter = q(300, oben + 74, 900, oben + 96, 74);
    schnur(wimpel, INK, 4); for (let k = 1; k < 9; k++) { const [x, y] = wimpel(k / 9); if (Math.abs(x - M) + 24 > W / 2 - ECKE) continue; shape(b, poly([[x - 24, y - 1], [x + 24, y - 1], [x, y + 50]]), ["#ff5c8a", "#ffc928", "#35cfa0", "#a08cff"][k % 4], INK, 4); }
    schnur(lichter, "#14305c", 4);
    for (let k = 0; k < 9; k++) { const [x, y] = lichter((k + 0.5) / 9); glow(b, x, y + 13, 46, "255,196,92", 0.75); shape(b, box(x - 5, y - 1, 10, 8, 2), "#14305c", null); shape(b, ell(x, y + 15, 8.5, 11), "#fff0b8", "#c9782a", 2.5); }
    for (const [u, y, r, col, reif] of [[392, oben + 176, 50, "#ff8f5c", "#ffd08a"], [742, oben + 196, 44, "#ffb340", "#ffe09a"]]) {
      const x = M + d * u; glow(b, x, y, r * 4.2, "255,170,84", 0.55); b.strokeStyle = "#14305c"; b.lineWidth = 4; b.beginPath(); b.moveTo(x, y - r - 70); b.lineTo(x, y - r); b.stroke();
      const p = ell(x, y, r, r * 0.94); shape(b, p, col, INK, 5); inside(b, p, () => { glow(b, x, y, r * 1.1, "255,244,196", 0.95); b.strokeStyle = reif; b.lineWidth = 3; for (let k = -2; k < 3; k++) { b.beginPath(); b.ellipse(x, y, r * Math.abs(Math.sin(k * 0.55)) + 0.1, r, 0, 0, TAU); b.stroke(); } });
      for (const e of [-1, 1]) shape(b, box(x - 14, y + e * r * 0.94 - 5, 28, 10, 4), "#7a3a2a", INK, 3.5);
    }
  }
  geschenke(b, M);
}
/** Geschenketurm in der Mitte zwischen den Gästen */
function geschenke(b, M) {
  glow(b, M, 190, 190, "255,200,120", 0.45);
  const paket = (x, y, l, h, col, dunkel, band) => { const p = box(x - l / 2, y - h, l, h, 7); shape(b, p, col, INK, 6); inside(b, p, () => { b.fillStyle = dunkel; b.fillRect(x + l * 0.24, y - h, l, h); b.fillRect(x - l, y - h + 22, l * 2, 7); b.fillStyle = band; b.fillRect(x - 13, y - h, 26, h); b.fillStyle = "rgba(255,255,255,.28)"; b.fillRect(x - 13, y - h, 7, h); }); shape(b, box(x - l / 2 - 7, y - h - 2, l + 14, 24, 6), col, INK, 6); b.fillStyle = band; b.fillRect(x - 13, y - h + 1, 26, 18); };
  paket(M, FT + 10, 172, 132, "#e8487c", "rgba(120,10,70,.28)", "#ffd84a"); paket(M + 5, FT - 124, 116, 84, "#7a63e6", "rgba(40,16,120,.3)", "#fff0d6");
  for (const e of [-1, 1]) shape(b, c => { c.moveTo(M + 5, FT - 212); c.bezierCurveTo(M + 5 + e * 24, FT - 262, M + 5 + e * 74, FT - 252, M + 5 + e * 60, FT - 222); c.bezierCurveTo(M + 5 + e * 52, FT - 204, M + 5 + e * 20, FT - 206, M + 5, FT - 212); c.closePath(); }, "#ffd84a", INK, 5);
  shape(b, ell(M + 5, FT - 214, 12, 13), "#ffb52e", INK, 5);
}
function guss(b, R, kit) {
  const M = W / 2, w = R.x1 - R.x0;
  b.fillStyle = "#ff9cc8"; b.fillRect(R.x0, FT, w, R.y1 - FT); kit.pitch(b, R, "#ff97c4", "#ffa3cc", null);
  b.fillStyle = lin(b, FT, G, [[0, "rgba(150,24,96,.5)"], [0.3, "rgba(190,40,120,.2)"], [1, "rgba(255,190,220,.12)"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  // Glanz im Zuckerguss: wenige weiche Flecken
  const r = rng(23), fleck = (x, y, l, h) => { b.fillStyle = "rgba(188,44,120,.12)"; b.beginPath(); b.ellipse(x + 6, y + h * 0.7, l, h, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(255,206,228,.45)"; b.beginPath(); b.ellipse(x, y, l, h, 0, 0, TAU); b.fill(); };
  for (let i = 0; i < 9; i++) { const u = ((i * 0.618) % 1), y = FT + 62 + u * 218, k = 0.45 + u * 0.55, x = R.x0 + (i + r(0.2, 0.8)) / 9 * w; if (Math.abs(x - M) > 90) fleck(x, y, r(46, 92) * k, 7 * k); }
  kit.fieldLines(b, "#ffd3e4", R);
  // Streusel nur ganz hinten am Rand
  for (let i = 0; i < 62; i++) { b.save(); b.translate(r(R.x0, R.x1), FT + 20 + r() ** 2 * 26); b.rotate(r(-0.5, 0.5)); b.strokeStyle = "rgba(120,16,76,.45)"; b.lineCap = "round"; b.lineWidth = 4.2; b.beginPath(); b.moveTo(-4, 2); b.lineTo(4, 2); b.stroke(); b.strokeStyle = ["#fff6e8", "#ffc928", "#35cfa0", "#8f7bff"][i % 4]; b.beginPath(); b.moveTo(-4, 0); b.lineTo(4, 0); b.stroke(); b.restore(); }
  // flache Zuckertupfen als Mittellinie: blass, damit sie niemand für Hindernisse hält
  for (let i = 0; i < 6; i++) { const u = i / 5, y = FT + 48 + u ** 1.3 * (G - FT - 66), q = 9 + u * 9; b.fillStyle = "rgba(168,30,104,.22)"; b.beginPath(); b.ellipse(M, y + 2, q * 1.2, q * 0.46, 0, 0, TAU); b.fill(); b.fillStyle = "#ffc6dc"; b.beginPath(); b.ellipse(M, y, q * 1.1, q * 0.4, 0, 0, TAU); b.fill(); }
  // Innenraum der Tore: etwas kräftiger als der Guss, hell genug für Netz und Ball
  for (const d of [-1, 1]) { const f = (x, y, h = 0) => [M + d * (M - x) * (h ? 0.9733 : 1), y - h], y = G - GOAL_H; b.fillStyle = "rgba(196,40,112,.5)"; b.beginPath(); poly([f(GOAL_W, y, 46), f(8, y, 46), f(8, y), f(8, G), f(GOAL_W, G), f(GOAL_W, G, 46)])(b); b.fill(); }
  kante(b, R);
}
/** Vorderkante der Torte: Guss läuft über bunten Teig mit Sahnefüllung */
function kante(b, R) {
  const y = G + 18, w = R.x1 - R.x0, r = rng(41);
  b.fillStyle = lin(b, y, y + 60, [[0, "#9a5632"], [1, "#6b3620"]]); b.fillRect(R.x0, y, w, R.y1 - y);
  for (let q = y + 27; q < R.y1; q += 58) { b.fillStyle = "#c99a6c"; b.fillRect(R.x0, q, w, 12); b.fillStyle = "rgba(70,26,12,.35)"; b.fillRect(R.x0, q + 11, w, 4); }
  for (let i = 0; i < 230; i++) { const q = r(y + 6, Math.max(y + 60, R.y1)), k = (q - y - 24) % 58; if (k > 0 && k < 21) continue; b.fillStyle = ["#ffc928", "#ff7aa8", "#5fe0b8", "#c98a5a", "#54291a"][i % 5]; b.beginPath(); b.ellipse(r(R.x0, R.x1), q, r(4, 7), 2.6, r(-0.6, 0.6), 0, TAU); b.fill(); }
  const tropfen = (dy, c) => { c.moveTo(R.x0 - 30, y - 9 + dy); let x = R.x0 - 30; const q = rng(9); while (x < R.x1 + 30) { const l = q(46, 84), h = q(4, 30); c.lineTo(x, y + dy); c.bezierCurveTo(x + 3, y + dy + h * 1.3, x + l - 7, y + dy + h * 1.3, x + l - 5, y + dy); x += l; } c.lineTo(R.x1 + 60, y + dy); c.lineTo(R.x1 + 60, y - 9 + dy); c.closePath(); };
  b.fillStyle = "rgba(40,12,20,.4)"; b.beginPath(); tropfen(7, b); b.fill();
  b.beginPath(); tropfen(0, b); b.lineWidth = 8; b.strokeStyle = INK; b.lineJoin = "round"; b.stroke(); b.fillStyle = lin(b, y - 9, y + 34, [[0, "#ff8fc0"], [1, "#f0559c"]]); b.fill();
  b.fillStyle = "#ff8fc0"; b.fillRect(R.x0, y - 13, w, 9); b.fillStyle = "rgba(255,226,238,.75)"; b.fillRect(R.x0, y - 7, w, 4);
}

// ---------- Kerzen ----------
const flamme = k => q => { q.moveTo(0, -74 * k); q.bezierCurveTo(9 * k, -50 * k, 23 * k, -36 * k, 20 * k, -17 * k); q.bezierCurveTo(17 * k, 2, -17 * k, 2, -20 * k, -17 * k); q.bezierCurveTo(-22 * k, -34 * k, -8 * k, -46 * k, 0, -74 * k); q.closePath(); };
function kerzeBild(b, i, an) {
  const y = DOCHT + 13, h = FT + 8 - y, p = box(-19, y, 38, h, 5);
  shape(b, p, KERZE[i % 4], INK, 6);
  inside(b, p, () => { b.fillStyle = "rgba(255,250,240,.9)"; for (let k = -1; k < 5; k++) { b.beginPath(); poly([[-22, y + k * 32 + 24], [22, y + k * 32 - 2], [22, y + k * 32 + 13], [-22, y + k * 32 + 39]])(b); b.fill(); } b.fillStyle = "rgba(20,10,60,.24)"; b.fillRect(7, y, 14, h); if (an) { b.fillStyle = "rgba(255,255,255,.65)"; b.fillRect(-13, y + 10, 5, h); } else { b.fillStyle = "rgba(40,30,110,.2)"; b.fillRect(-20, y, 40, h); } });
  if (an) shape(b, c => { c.moveTo(-21, y + 5); c.quadraticCurveTo(-20, y - 6, 0, y - 6); c.quadraticCurveTo(20, y - 6, 21, y + 5); c.quadraticCurveTo(22, y + 26, 15, y + 26); c.quadraticCurveTo(9, y + 26, 9, y + 12); c.quadraticCurveTo(0, y + 8, -6, y + 12); c.quadraticCurveTo(-7, y + 36, -13, y + 36); c.quadraticCurveTo(-21, y + 36, -21, y + 5); c.closePath(); }, "#fff6e8", INK, 4);
  else shape(b, ell(0, y + 1, 19, 6.5), "#e6dcea", INK, 5);
  b.strokeStyle = INK; b.lineWidth = 6; b.lineCap = "round"; b.beginPath(); b.moveTo(0, y); b.lineTo(an ? 0 : 3, y - 14); b.stroke();
}
const kerze = (i, an) => layer(`kerzenknall-k${an ? "" : "aus"}${i % 4}`, -28, DOCHT - 8, 28, FT + 14, b => kerzeBild(b, i, an));
const feuer = () => layer("kerzenknall-feuer", -30, -84, 30, 8, b => { shape(b, flamme(1), lin(b, -74, 0, [[0, "#ff7a1a"], [0.6, "#ffab2e"], [1, "#ffc43d"]]), INK, 5); b.save(); b.translate(0, -3); shape(b, flamme(0.6), "#fff3b0", null); b.restore(); });
/** Brennende Kerzen: wie hell ist Kerze i (0 bis 1,5: Aufflammen), wie stark biegt der Wind sie? */
function glut(s, i) {
  const z = s.z, jetzt = i < z.n ? (i === z.n - 1 && !s.calm ? back(z.seit / 0.35) : 1) : 0;
  if (jetzt || !z.m || i >= z.m) return [jetzt, 0];
  const weg = Math.min(i, N - 1 - i) * 0.05 + 0.1, k = (z.k - weg) / 0.22;   // von außen nach innen ausgepustet
  return s.calm ? [clamp(1 - z.k / 0.4, 0, 1), 0] : [clamp(1 - k, 0, 1), clamp(z.k / weg, 0, 1) * (i < N / 2 ? 1 : -1)];
}
/** Lichtwelle nach einem Tor: läuft vom getroffenen Tor über die Torte; 0 bis 1 an der Stelle x */
function welle(s, x) {
  if (s.goalT > 1.7 || s.calm) return 0;
  const weit = s.goalI ? x : W - x, d = (s.goalT * 1500 - weit) / 210; return Math.exp(-d * d);
}
function flammen(c, s) {
  for (let i = 0; i < N; i++) {
    const [h, wind] = glut(s, i); if (h <= 0.02) continue;
    const w = welle(s, kx(i)), q = s.calm ? 0 : 1, hoch = h * (1 + w * 0.75) * (1 + q * 0.07 * Math.sin(s.t * 9 + i * 2.1)), schief = q * 0.09 * Math.sin(s.t * 5.3 + i * 1.7) + wind * 0.85;
    c.save(); c.translate(kx(i), DOCHT + 1); c.transform(1, 0, -schief, 1, 0, 0); c.scale(h * (1 + w * 0.2), hoch); blit(c, feuer()); c.restore();
  }
}
/** Die nächste Kerze: blasse volle Flamme (nie als Strichlinie: die sieht klein wie eine Schlinge aus), bei der letzten größer, mit Schrift */
const blasse = letzte => layer("kerzenknall-naechste" + letzte, -40, -94, 40, 16, b => {
  b.beginPath(); flamme(1)(b); b.fillStyle = lin(b, -74, 0, [[0, letzte ? "#ffb52e" : "#ffe9b0"], [1, letzte ? "#ffe27a" : "#fff8e0"]]); b.fill(); b.lineWidth = 5; b.lineJoin = "round"; b.strokeStyle = letzte ? INK : "rgba(255,255,255,.95)"; b.stroke();
});
const wort = () => { const t = trn("modus.kerzenknall.letzte"), b2 = 330; return layer("kerzenknall-wort" + t, -b2, -44, b2, 44, b => {
  b.font = `60px ${displayFont()}`; b.textAlign = "center"; b.textBaseline = "middle"; b.lineWidth = 16; b.strokeStyle = INK; b.strokeText(t, 0, 0, 2 * b2 - 20); b.fillStyle = "#ffd84a"; b.fillText(t, 0, 0, 2 * b2 - 20); }); };
function naechste(c, s) {
  const z = s.z; if (s.st && s.st.ph !== "play" || z.k < 0.5) return;
  const letzte = z.n === N - 1, puls = s.calm ? 0.5 : 0.5 + 0.5 * Math.sin(s.t * 5), g = (letzte ? 1.24 : 1) * (0.95 + 0.1 * puls);
  c.save(); c.translate(kx(z.n), DOCHT + 1); c.scale(g, g); c.globalAlpha = 0.5 + 0.3 * puls; blit(c, blasse(letzte)); c.restore();
  const k = z.seit; if (!letzte || k > 1.6) return;
  c.save(); c.translate(W / 2 + 190, Math.max(DOCHT - 130, s.oben + 50)); c.globalAlpha = clamp((1.6 - k) / 0.3, 0, 1); const sc = s.calm ? 1 : back(k / 0.25); c.scale(sc, sc); c.rotate(-0.05); blit(c, wort()); c.restore();
}
/** Rauchkringel aus den ausgepusteten Dochten */
function rauch(c, s) {
  const z = s.z; if (!z.m || z.k > 2.2) return;
  c.lineCap = c.lineJoin = "round"; c.strokeStyle = "#dfe9f5";
  for (let i = 0; i < z.m; i++) {
    const k = z.k - 0.25 - Math.min(i, N - 1 - i) * 0.05; if (k <= 0) continue;
    const a = clamp(k / 0.15, 0, 1) * clamp((1.9 - k) / 1.2, 0, 1), hoch = s.calm ? 70 : 30 + eo(k / 1.6) * 110, x = kx(i), y = DOCHT - 8 - (s.calm ? 0 : k * 34), d = i % 2 ? 1 : -1;
    for (const [br, al] of [[17 + k * 7, 0.22], [8 - k * 1.8, 0.75]]) { c.globalAlpha = a * al; c.lineWidth = br; c.beginPath(); for (let n = 0; n <= 14; n++) { const u = n / 14; c.lineTo(x + d * Math.sin(u * 7 - k * 3.2) * (3 + u * 17), y - u * hoch); } c.stroke(); }
  }
  c.globalAlpha = 1;
}
/** Sahnetupfen am hinteren Tortenrand, vor Gästen und Kerzen */
function sahne(b) {
  const x0 = -700, x1 = W + 700;
  b.fillStyle = "#e9c6d6"; b.fillRect(x0, FT + 2, x1 - x0, 18);
  for (let x = x0, i = 0; x < x1; x += 56, i++) {
    const p = q => { q.moveTo(x - 33, FT + 14); q.bezierCurveTo(x - 40, FT - 8, x - 22, FT - 14, x - 15, FT - 13); q.bezierCurveTo(x - 16, FT - 30, x - 2, FT - 28, x + 6, FT - 44); q.bezierCurveTo(x + 14, FT - 30, x + 12, FT - 22, x + 16, FT - 13); q.bezierCurveTo(x + 32, FT - 12, x + 38, FT - 4, x + 33, FT + 14); q.bezierCurveTo(x + 14, FT + 24, x - 14, FT + 24, x - 33, FT + 14); q.closePath(); };
    shape(b, p, lin(b, FT - 44, FT + 20, [[0, "#ffffff"], [0.5, "#fff6e8"], [1, "#f2c9d8"]]), INK, 5);
    b.strokeStyle = "rgba(214,140,172,.75)"; b.lineWidth = 4; b.lineCap = "round"; b.beginPath(); b.moveTo(x - 20, FT - 3); b.quadraticCurveTo(x, FT + 8, x + 23, FT - 5); b.moveTo(x - 6, FT - 18); b.quadraticCurveTo(x + 2, FT - 12, x + 11, FT - 19); b.stroke();
    if (i % 5 === 2) { shape(b, ell(x + 28, FT - 8, 12), "#e0244e", INK, 4); b.fillStyle = "rgba(255,255,255,.85)"; b.beginPath(); b.arc(x + 24, FT - 12, 3.2, 0, TAU); b.fill(); }
  }
}

// ---------- Gäste ----------
/** Auf eigener Fläche malen, danach mit dem Verlauf dunst überziehen: Die Spieler davor bleiben klarer */
function imDunst(c, malen, dunst) {
  const [x0, y0, x1, y1] = KASTEN, k = Math.max(0.3, c.getTransform().a), cv = document.createElement("canvas"); cv.width = Math.ceil((x1 - x0) * k); cv.height = Math.ceil((y1 - y0) * k);
  const q = cv.getContext("2d"); q.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); q.lineJoin = q.lineCap = "round"; malen(q);
  q.globalCompositeOperation = "source-atop"; q.fillStyle = dunst; q.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.drawImage(cv, x0, y0, cv.width / k, cv.height / k);
}
function hut(q, col) {
  q.save(); q.translate(0, -RG * 0.84); const p = poly([[-36, 6], [36, 6], [2, -78]]);
  shape(q, p, col, INK, 5); inside(q, p, () => { q.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 4; k++) { q.beginPath(); poly([[-50, -k * 30 + 2], [50, -k * 30 - 24], [50, -k * 30 - 13], [-50, -k * 30 + 13]])(q); q.fill(); } });
  shape(q, star(2, -82, 16, 8, 8), "#fff3c0", INK, 3.5); q.restore();
}
/** art: b1 bis b3 Blickrichtung (rechts, unten, links; mehr Stufen hieße öfter neue Gesichter malen), zu (Lidschlag), froh, puste */
function gastBild(q, [id, haut], art, d, col) {
  const puste = art === "puste", froh = art === "froh";
  drawHead(q, id, 0, 0, RG, { dir: d, look: art[0] === "b" ? art[1] * Math.PI / 4 : Math.PI / 2, mood: froh ? "happy" : "", blink: puste || art === "zu", t: 1 });
  if (puste) {   // Pustebacken
    const x = d * RG * 0.14, y = RG * 0.4; for (const e of [-1, 1]) { shape(q, ell(x + e * 30, y, 27, 25), haut, INK, 4); q.fillStyle = "rgba(255,90,110,.45)"; q.beginPath(); q.ellipse(x + e * 33, y + 3, 14, 11, 0, 0, TAU); q.fill(); }
    q.fillStyle = haut; q.fillRect(x - 24, y - 17, 48, 34); shape(q, ell(x, y + 2, 12, 14), "#e8506c", INK, 4); shape(q, ell(x, y + 2, 5, 7), "#3a0d24", null);
  }
  hut(q, col);
}
const KASTEN = [-150, -182, 150, 116];
// in 0,8-facher Schärfe: Sie sitzen im Dunst, und ein neues Gesicht ist so in gut der halben Zeit gemalt
const gast = (g, art, d, col) => layer(`kerzenknall-g-${g[0]}-${art}-${d}`, ...KASTEN, b => imDunst(b, q => gastBild(q, g, art, d, col), lin(b, -190, RG, [[0, "rgba(96,138,176,.46)"], [1, "rgba(150,190,196,.34)"]])), 0.8);
/** Hand: Handrücken und vier Finger als eine Fläche, über den Rand gelegt oder hochgereckt */
const hand = (g, hoch) => layer(`kerzenknall-h-${g[0]}${hoch ? "o" : ""}`, -40, -44, 40, 40, b => {
  if (!hoch) b.scale(1, -1);
  const teile = c => { for (let k = 0; k < 4; k++) { c.moveTo(k * 13 - 13, -20); c.ellipse(k * 13 - 19.5, -20 - [0, 6, 7, 2][k], 7.5, 14, (k - 1.5) * 0.12, 0, TAU); } c.moveTo(28, 6); c.ellipse(0, 2, 28, 22, 0, 0, TAU); };
  b.beginPath(); teile(b); b.lineWidth = 9; b.strokeStyle = INK; b.stroke(); b.fillStyle = g[1]; b.fill(); b.fillStyle = "rgba(150,190,196,.34)"; b.fill();
  b.strokeStyle = "rgba(70,24,30,.35)"; b.lineWidth = 3; for (const x of [-13, 0, 13]) { b.beginPath(); b.moveTo(x, -22); b.lineTo(x * 0.95, -12); b.stroke(); }
});
const tischrunde = st => { const da = (st?.p || []).map(p => p.ch); return GAST.filter(g => !da.includes(g[0])).slice(0, PLATZ.length); };
/** Wie sitzen die Gäste gerade da? Je Gast Ort, Neigung und Gesicht */
function haltung(s) {
  const z = s.z, ball = s.view?.b, froh = s.goalT < 2.9, puste = z.m === N && z.k < 0.95, duck = z.n === N - 1 && !froh ? (s.calm ? 1 : back(z.seit / 0.3)) : puste ? 1 - eo(z.k / 0.2) : 0, ruhe = s.calm || s.karg ? 0 : 1;
  const oben = s.top ?? -400, mass = oben > -120 ? MASS_ENG : MASS, ruht = Math.max(128, oben + RG * mass + 6);   // Gesichter unter der Anzeige
  return tischrunde(s.st).map((g, i) => {
    const [px, col] = PLATZ[i], d = px < 0 ? 1 : -1, x = W / 2 + px, jubelt = !froh && !duck && !puste && z.n > 0 && z.seit < JUBELT;
    const huepf = froh ? Math.abs(Math.sin(s.goalT * 7 + i)) * 34 * ruhe + 16 : puste ? Math.sin(z.k / 0.95 * Math.PI) * 14 : jubelt ? Math.sin(z.seit / JUBELT * Math.PI) * 22 * ruhe : 0;
    const y = ruht + duck * 104 - huepf, vor = puste ? Math.sin(clamp(z.k / 0.8, 0, 1) * Math.PI) * 30 * d * ruhe : 0;
    const blick = ball ? clamp(Math.round(Math.atan2(Math.max(0, ball.y - y), ball.x - x) / Math.PI * 4), 1, 3) : 2;
    const art = froh || jubelt ? "froh" : puste ? "puste" : ruhe && (s.t * 0.27 + i * 0.29) % 1 < 0.035 ? "zu" : "b" + blick;
    return { g, col, d, x, y, vor, art, mass, froh, dreh: (2 - blick) * 0.035 + vor * 0.004, wink: froh ? Math.sin(s.goalT * 13 + i) * 16 * ruhe : 0, atmet: puste && ruhe && z.k < 0.6 ? z.k / 0.6 : -1 };
  });
}
function gaeste(c, liste) {
  c.save(); c.beginPath(); c.rect(-900, -900, W + 1800, 900 + FT); c.clip();   // unten schaut nichts über den Tortenrand
  for (const q of liste) {
    c.save(); c.translate(q.x + q.vor, q.y); c.rotate(q.dreh); c.scale(q.mass, q.mass); blit(c, gast(q.g, q.art, q.d, q.col)); c.restore();
    if (q.atmet >= 0) atem(c, q.x + q.d * 92 + q.vor, q.y + 58, q.d, q.atmet);
  }
  c.restore();
}
/** Hände auf dem Rand, beim Jubel in der Luft */
function haende(c, liste) {
  for (const q of liste) for (const e of [-1, 1]) {
    if (!q.froh) { blit(c, hand(q.g, false), q.x + e * 68 * q.mass, FT - 18); continue; }
    c.save(); c.translate(q.x + e * 95 * q.mass, q.y + 30 - q.wink * e); c.rotate(e * 0.35); blit(c, hand(q.g, true)); c.restore();
  }
}
/** Pusten: drei Striche Luft in Richtung Kerzen */
function atem(c, x, y, d, k) {
  c.save(); c.lineCap = "round"; c.strokeStyle = "#eaf6ff"; c.globalAlpha = 0.8 * (1 - k); c.lineWidth = 8;
  for (const e of [-1, 0, 1]) { const a = x + d * (10 + eo(k) * 90), l = 60 - Math.abs(e) * 16; c.beginPath(); c.moveTo(a, y - 6 + e * 20); c.quadraticCurveTo(a + d * l * 0.5, y - 16 + e * 24, a + d * l, y - 10 + e * 30); c.stroke(); }
  c.restore();
}
/** Ballons an den Seiten, schaukeln mit und hüpfen beim Knall */
function ballons(c, s) {
  const z = s.z, ruck = !s.calm && z.m === N && z.k < 1.2 ? Math.sin(z.k * 11) * Math.exp(-z.k * 3) * 0.12 : 0;
  for (const d of [-1, 1]) {
    c.save(); c.translate(W / 2 + d * 858, FT); c.rotate(d * 0.05 + ruck + (s.calm ? 0 : Math.sin(s.t * 0.8 + d) * 0.025));
    blit(c, layer("kerzenknall-ballons" + d, -140, -330, 140, 0, b => {
      const l = [[-34, -190, 44, "#ff6f98"], [42, -168, 40, "#ffc23e"], [6, -262, 47, d < 0 ? "#8f7bff" : "#3fd3a6"]];
      b.strokeStyle = "rgba(230,240,255,.6)"; b.lineWidth = 3; for (const [x, y, r] of l) { b.beginPath(); b.moveTo(x, y + r * 1.3); b.quadraticCurveTo(x * 0.3 + 14, y * 0.5, 0, 0); b.stroke(); }
      for (const [x, y, r, col] of l) { shape(b, poly([[x - 8, y + r * 1.4], [x + 8, y + r * 1.4], [x, y + r * 1.1]]), col, INK, 4); shape(b, ell(x, y, r, r * 1.18), col, INK, 5); b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); b.ellipse(x - r * 0.4, y - r * 0.5, r * 0.13, r * 0.28, 0.5, 0, TAU); b.fill(); }
    })); c.restore();
  }
}

// ---------- Ball: ein praller Ballon ----------
const BALL_R = 100;
const huelle = () => layer("kerzenknall-huelle", -112, -112, 112, 128, b => {
  shape(b, c => { c.moveTo(-9, 96); c.lineTo(-17, 121); c.quadraticCurveTo(0, 113, 17, 121); c.lineTo(9, 96); c.closePath(); }, "#ff4a78", INK, 7);
  inside(b, ell(0, 0, BALL_R), () => HAUT_BALL.forEach((col, i) => { const n = HAUT_BALL.length, bogen = (a, um) => { for (let k = um ? 14 : 0; um ? k >= 0 : k <= 14; k += um ? -1 : 1) { const t = k / 14, w = a / n * TAU + t * 1.15; b.lineTo(Math.cos(w) * t * 106, Math.sin(w) * t * 106); } }; b.fillStyle = col; b.beginPath(); bogen(i); bogen(i + 1, true); b.closePath(); b.fill(); }));
  shape(b, ell(0, 0, 13), "#fff8ee", "rgba(10,18,48,.35)", 4);
});
const glanz = () => layer("kerzenknall-glanz", -112, -112, 112, 112, b => {
  inside(b, ell(0, 0, BALL_R), () => { const g = b.createRadialGradient(-28, -34, 20, -8, -10, 122); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(0.78, "rgba(60,10,90,.12)"); g.addColorStop(1, "rgba(40,6,70,.5)"); b.fillStyle = g; b.fillRect(-BALL_R, -BALL_R, 2 * BALL_R, 2 * BALL_R); });
  b.strokeStyle = "rgba(255,255,255,.55)"; b.lineWidth = 7; b.lineCap = "round"; b.beginPath(); b.arc(0, 0, 84, 0.35, 1.25); b.stroke();
  b.fillStyle = "rgba(255,255,255,.95)"; b.beginPath(); b.ellipse(-44, -48, 15, 28, 0.75, 0, TAU); b.fill(); b.beginPath(); b.arc(-66, -17, 7, 0, TAU); b.fill();
});
const duenn = () => layer("kerzenknall-duenn", -100, -100, 100, 100, b => { const g = b.createRadialGradient(0, 0, 0, 0, 0, BALL_R); g.addColorStop(0, "rgba(255,250,214,.95)"); g.addColorStop(0.62, "rgba(255,226,150,.5)"); g.addColorStop(1, "rgba(255,200,120,.1)"); b.fillStyle = g; b.beginPath(); b.arc(0, 0, BALL_R, 0, TAU); b.fill(); }, 0.5);
/** Zum Platzen prall: dicke Glanzlichter ringsum */
const prallGlanz = () => layer("kerzenknall-prall", -100, -100, 100, 100, b => { b.strokeStyle = "rgba(255,255,255,.95)"; b.lineCap = "round"; b.lineWidth = 13; b.beginPath(); b.arc(0, 0, 80, 3.5, 4.6); b.stroke(); b.lineWidth = 9; b.beginPath(); b.arc(0, 0, 82, 0.5, 1.2); b.stroke(); b.fillStyle = "#fff"; b.beginPath(); b.arc(34, -72, 7, 0, TAU); b.fill(); });
/** Ab der fünften Kerze reißt die Hülle (Licht scheint durch), ab der sechsten hält ein großes Pflaster sie zusammen */
const schaden = pflaster => layer("kerzenknall-riss" + pflaster, -104, -104, 104, 104, b => {
  b.save(); b.rotate(0.6); shape(b, poly([[101, -17], [80, 1], [62, -18], [44, 3], [16, -6], [42, 17], [60, 1], [78, 20], [101, 13]]), "#fff3b0", INK, 6); b.restore();
  if (pflaster) for (const a of [0.5, 0.5 + Math.PI / 2]) { b.save(); b.translate(-36, 34); b.rotate(a); shape(b, box(-44, -16, 88, 32, 16), "#f5c08c", INK, 6); shape(b, box(-14, -13, 28, 26, 5), "#ffe6c6", null); b.restore(); }
});
/** Wie weit steckt der Ball im Tor (0 bis 1)? Ein dicker quetscht sich in den Rahmen und füllt ihn */
function imTor(b) {
  const x = Math.min(b.x, W - b.x); return b.r > GOAL_W / 2 && b.y > G - GOAL_H + b.r * 0.6 ? smooth((GOAL_W + 28 - x) / 38) : 0;
}
function ballon(c, b, s) {
  const z = s.z, r = b.r, ruhig = s.calm, feder = ruhig ? 0 : 0.34 * Math.sin(z.seit * 19) * Math.exp(-z.seit * 6), prall = 1 + feder * (z.n ? 1 : 0), zittert = z.n === N - 1 && !ruhig, tor = imTor(b), alpha = b.alpha ?? 1;
  c.save(); c.globalAlpha = alpha; c.translate(b.x + (zittert ? Math.sin(s.t * 71) * 3.4 : 0), b.y + (zittert ? Math.cos(s.t * 83) * 2.8 : 0));
  // Ring in der Farbe dessen, der gerade berührt hat
  if (z.seit < 0.4 && z.wer >= 0 && z.n) { const k = z.seit / 0.4; c.globalAlpha = 1 - k; c.lineWidth = 9 * (1 - k) + 2; c.strokeStyle = TEAMFARBE[z.wer]; c.beginPath(); c.arc(0, 0, r + 10 + eo(k) * 60, 0, TAU); c.stroke(); c.globalAlpha = alpha; }
  const q = s.stauch, weich = 1 + z.n * 0.12;
  if (tor) {
    const links = b.x < W / 2, wippt = ruhig ? 0 : 0.06 * Math.sin(s.goalT * 22) * Math.exp(-s.goalT * 4), platt = (GOAL_W / 2 - 1) / r;
    c.translate(((links ? GOAL_W / 2 + 3 : W - GOAL_W / 2 - 3) - b.x) * tor, 0); c.scale(1 + (platt - 1) * tor + wippt, 1 + (Math.min(1.12, (GOAL_H - 14) / 2 / r) - 1) * tor - wippt);
  } else if (q) { const k = clamp(1 + (q.k - 1) * weich, 0.55, 1.3); if (k < 1 && b.y + r > G - 12) c.translate(0, r * (1 - k) * Math.abs(Math.sin(q.ang))); c.rotate(q.ang); c.scale(k, 1 / Math.sqrt(k)); c.rotate(-q.ang); }
  // Frisch aus dem Knall: Ein heller Hof zeigt, wo der kleine Ball ist
  if (z.m === N && z.k < 1) { c.globalAlpha = alpha * clamp((1 - z.k) / 0.4, 0, 1); glow(c, 0, 0, r + 44, "255,255,255", 1); c.lineWidth = 6; c.strokeStyle = "#fff"; c.beginPath(); c.arc(0, 0, r + 14, 0, TAU); c.stroke(); c.globalAlpha = alpha; }
  const m = r * prall / BALL_R; c.scale(m, m);
  c.save(); c.rotate(b.a); blit(c, huelle()); c.restore();
  if (z.n > 1) { c.globalAlpha = alpha * (z.n / 7) ** 1.4 * (zittert ? 0.5 + 0.1 * Math.sin(s.t * 8) : 0.5); blit(c, duenn()); c.globalAlpha = alpha; }
  if (z.n >= 5) { c.save(); c.rotate(b.a); blit(c, schaden(z.n > 5)); c.restore(); }
  blit(c, glanz()); if (z.n >= 6) blit(c, prallGlanz());
  // klein: dicke Kontur und breiter weißer Rand, damit man ihn vor Sahne und Gästen sofort findet
  const kontur = Math.max(5, 4.4 / m), weiss = Math.max(4, 3.6 / m); c.lineWidth = weiss; c.strokeStyle = "#fff"; c.beginPath(); c.arc(0, 0, BALL_R + (kontur + weiss) / 2 - 0.5, 0, TAU); c.stroke();
  c.lineWidth = kontur; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, BALL_R, 0, TAU); c.stroke();
  c.restore();
}

// ---------- Der Knall ----------
const zz = rng(71), KONFETTI = ["#ff4a78", "#ffc928", "#35cfa0", "#8f7bff", "#fff6e8"];
// Was davonfliegt: Ballonfetzen, Sahnekleckse, Bonbons
const STUECKE = Array.from({ length: 18 }, (_, i) => ({ art: ["fetzen", "sahne", "fetzen", "bonbon", "fetzen", "sahne"][i % 6], a: i / 18 * TAU + zz(-0.14, 0.14), v: zz(1100, 2100), g: zz(0.8, 1.25), dreh: zz(-9, 9), col: i % 4 }));
const SCHNIPSEL = KONFETTI.map(() => Array.from({ length: 14 }, () => ({ a: zz(0, TAU), v: zz(700, 2000), g: zz(9, 16), dreh: zz(4, 11), ph: zz(0, 6) })));
const stueck = (art, k) => layer(`kerzenknall-flug-${art}${art === "sahne" ? "" : k}`, -56, -44, 56, 44, b => {
  const col = ["#ff4a78", "#7a4cff", "#ffc928", "#16b39a"][k];
  if (art === "fetzen") shape(b, q => { q.moveTo(-44, -13); q.quadraticCurveTo(0, -40, 44, -9); q.quadraticCurveTo(22, 5, 15, 27); q.quadraticCurveTo(0, 5, -22, 22); q.closePath(); }, col, INK, 5);
  else if (art === "sahne") { shape(b, q => { q.moveTo(-30, 6); q.bezierCurveTo(-40, -22, -8, -34, 6, -24); q.bezierCurveTo(30, -32, 40, -6, 30, 8); q.bezierCurveTo(34, 30, 2, 30, -6, 22); q.bezierCurveTo(-22, 30, -36, 20, -30, 6); q.closePath(); }, "#fff6e8", INK, 5); b.strokeStyle = "#f2c9d8"; b.lineWidth = 5; b.beginPath(); b.arc(0, 0, 14, 0.4, 2.2); b.stroke(); }
  else { for (const e of [-1, 1]) shape(b, poly([[e * 16, 0], [e * 42, -18], [e * 36, 0], [e * 42, 18]]), "#fff6e8", INK, 5); const p = ell(0, 0, 22, 19); shape(b, p, col, INK, 5); inside(b, p, () => { b.strokeStyle = "rgba(255,255,255,.75)"; b.lineWidth = 6; for (const x of [-12, 2, 16]) { b.beginPath(); b.moveTo(x - 6, -20); b.lineTo(x + 4, 20); b.stroke(); } }); }
});
const zacken = t => layer("kerzenknall-zacken" + t, -270, -210, 270, 210, b => { const p = k => q => { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, l = (i % 2 ? 126 : 172 + 32 * ((i * 0.31) % 1)) * k; q.lineTo(Math.cos(a) * l * 1.28, Math.sin(a) * l); } q.closePath(); }; shape(b, p(1), "#ff7a3c", INK, 10); shape(b, p(0.82), "#ffc928", null); shape(b, p(0.56), "#ffe27a", null); bigText(b, t, 0, -8, 116, "#ff3d6e", -0.08); });
/** Stern und Wort verschwinden schnell, damit der neue Ball sofort frei liegt. Stern, Wort, Druckwelle und alles Fliegende liegen hinter Spielern und Ball; nur das Konfetti fliegt davor, nie über den Ball */
function knall(c, s, vorn) {
  const z = s.z, k = z.k; if (z.m !== N || k > 2.6 || (vorn && s.calm)) return;
  const weg = v => 120 + v * (1 - Math.exp(-3.4 * k)) / 3.4, tief = G - 6 - z.ky;
  c.save(); c.translate(z.kx, z.ky);
  if (vorn) {
    const b = s.view.b, X = b.x - z.kx, Y = b.y - z.ky; c.globalAlpha = clamp((2.6 - k) / 0.7, 0, 1);
    SCHNIPSEL.forEach((l, i) => {
      c.fillStyle = KONFETTI[i]; c.beginPath();
      for (let j = s.karg ? 7 : 0; j < l.length; j++) {
        const f = l[j], x = Math.cos(f.a) * weg(f.v) + Math.sin(k * 3 + f.ph) * 12, y = Math.min(tief, Math.sin(f.a) * weg(f.v) + 170 * k * k); if (Math.abs(x - X) < b.r + 26 && Math.abs(y - Y) < b.r + 26) continue;
        const w = f.ph + f.dreh * k, co = Math.cos(w) * f.g / 2, si = Math.sin(w) * f.g / 2, h = 0.66 * (y >= tief ? 0.5 : 0.35 + 0.65 * Math.abs(Math.cos(f.ph + k * f.dreh * 1.3)));
        c.moveTo(x - co + si * h, y - si - co * h); c.lineTo(x + co + si * h, y + si - co * h); c.lineTo(x + co - si * h, y + si + co * h); c.lineTo(x - co - si * h, y - si + co * h); c.closePath();
      }
      c.fill();
    });
  } else {
    const da = clamp((0.5 - k) / 0.18, 0, 1), X = clamp(z.kx, 300, W - 300) - z.kx, Y = Math.max(z.ky, (s.top ?? -400) + 190) - z.ky;
    if (!s.calm) {
      if (k < 0.5) { const q = k / 0.5; c.globalAlpha = 0.6 * (1 - q); c.lineWidth = 9 * (1 - q) + 1; c.strokeStyle = "#fff6e8"; c.beginPath(); c.arc(0, 0, 170 + eo(q) * 330, 0, TAU); c.stroke(); }
      if (k < 1.1) for (const f of STUECKE) { c.save(); c.globalAlpha = clamp((1.1 - k) / 0.35, 0, 1); c.translate(Math.cos(f.a) * weg(f.v), Math.min(tief, Math.sin(f.a) * weg(f.v) + 620 * k * k)); c.rotate(f.a + f.dreh * k); c.scale(f.g, f.g); blit(c, stueck(f.art, f.col)); c.restore(); }
    }
    if (da > 0) { const q = s.calm ? 1 : 0.55 + 0.45 * back(k / 0.2); c.globalAlpha = da; c.translate(X, Y); c.scale(q, q); blit(c, zacken(trn("modus.kerzenknall.peng"))); }
  }
  c.restore();
}

// ---------- Zusammensetzen ----------
/** Im Vorschaubild gibt es keinen Zustand: Dort brennen fünf Kerzen */
const RUHE = { n: 5, seit: 3, k: 3, m: 0, wer: -1, kx: 0, ky: 0 };
const mitStand = s => (s.z ? s : { ...s, z: s.view?.ix?.arena || s.st?.ix?.arena || RUHE });
/** Alles Licht von n Kerzen in einem Bild: warmer Schein über Gästen, Wand und Torte, dazu ein Hof um jede Flamme */
const licht = n => layer("kerzenknall-licht" + n, -700, -140, 700, 520, b => {
  b.globalCompositeOperation = "lighter"; const w = n / 7;
  for (const x of [-250, 250]) glow(b, x, 190, 450, "255,140,46", 0.34 * w, 0.72);
  for (let i = 0; i < n; i++) glow(b, kx(i) - W / 2, DOCHT - 30, 105, "255,160,54", 0.36);
}, 0.14);
function beleuchte(c, s) {
  const z = s.z, neu = s.karg ? 1 : smooth(z.seit / 0.4), [n, a] = z.n ? [z.n, 1 - (1 - neu) / z.n] : [z.m, 1 - smooth(z.k / 0.5)]; if (!n || a <= 0.01) return;
  c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = a; blit(c, licht(n), W / 2); c.restore();
}
/** Gäste, Licht, Kerzen und Sahne: alles hinter dem Feld, was sich nur ab und zu ändert */
function tafel(c, s, liste) {
  gaeste(c, liste); beleuchte(c, s);
  for (let i = 0; i < N; i++) blit(c, kerze(i, glut(s, i)[0] > 0.02), kx(i));
  blit(c, layer("kerzenknall-sahne", -720, FT - 52, W + 720, FT + 26, sahne)); haende(c, liste);
}
/** Die Tafel aus einem Zwischenbild, neu gemalt nur bei anderem Blick, Lidschlag oder anderer Kerzenzahl */
function ruhigeTafel(c, s, liste) {
  const t = c.getTransform(), auf = (v, a, e) => (Math.floor(v * a + e) - e) / a;   // auf ganze Bildpunkte: kopiert sich schneller und scharf
  const l = layer("kerzenknall-tafel", auf(s.x0, t.a, t.e), auf(-190, t.d, t.f), s.x1, FT + 48, () => { /* malt der nächste Schritt */ });
  if (!l.cv) { tafel(c, s, liste); return; }
  const stand = liste.map(q => q.g[0] + q.art + Math.round(q.y)).join() + s.z.n;
  if (l.stand !== stand) { l.stand = stand; const q = l.cv.getContext("2d"); q.clearRect(l.x0, l.y0, l.w, l.h); tafel(q, s, liste); }
  blit(c, l);
}
function leben(c, s) {
  const z = s.z, liste = haltung(s);
  if (!s.karg) ballons(c, s);
  if (s.goalT < 2.9 || z.seit < JUBELT || (z.m && z.k < 1)) tafel(c, s, liste); else ruhigeTafel(c, s, liste);
  flammen(c, s); naechste(c, s); rauch(c, s); knall(c, s, false);
}

export default kit => ({
  bg(b, R) { zimmer(b, R); guss(b, R, kit); },
  // ruhend ohne Spielstand (Grund für niedrige Grafik): nur die Ballons, alles andere ändert sich
  mid(c, s) { if (s.still && !s.st) ballons(c, mitStand(s)); else leben(c, mitStand(s)); },
  // niedrige Grafik: Gäste wippen und blinzeln nicht, ein Lichtbild statt zweier, halbes Konfetti
  lite(c, s) { leben(c, { ...mitStand(s), karg: true }); },
  ball(c, b, s) { ballon(c, b, mitStand(s)); return true; },
  ballHinten: (c, b) => b.r > 44,
  vorn(c, s) { knall(c, { ...mitStand(s), karg: !s.fein }, true); },
  ereignis(e, fx, s) {
    if (e.k === "kerzenknall-knall") { fx.shake(9); if (!s.calm) fx.punch(0.02); } else fx.ballHit(-Math.PI / 2, 0.35);
  },
  szenen: [
    { name: "anfang", stelle: (st, B) => setze(st, B, 0, 0.42, 420), bild: 6, takte: 90 },
    { name: "kerze", stelle: (st, B) => { setze(st, B, 3, 0.5, 610); Object.assign(st.p[0], { x: B * 0.5 - 100 }); Object.assign(st.b, { vx: -260 }); }, bild: 22, takte: 120 },
    { name: "letzte", stelle: (st, B) => { setze(st, B, 6, 0.55, 300); Object.assign(st.p[0], { x: B * 0.55 }); st.b.vy = 200; }, bild: 40, takte: 60 },
    { name: "knall", stelle: (st, B) => { setze(st, B, 7, 0.5, 330); Object.assign(st.p[0], { x: B * 0.5 - 30 }); Object.assign(st.p[1], { x: B * 0.5 + 190 }); st.b.vy = 260; }, bild: 24, takte: 200 },
    { name: "auspusten", stelle: (st, B) => { setze(st, B, 7, 0.5, 330); Object.assign(st.p[0], { x: B * 0.5 - 30 }); st.b.vy = 260; }, bild: 52, takte: 120 },
    { name: "dickes-tor", stelle: (st, B) => { setze(st, B, 6, 0.8, 520); Object.assign(st.p[1], { x: B * 0.55 }); Object.assign(st.b, { vx: 900, lt: 0, ltk: "kick", ltx: B * 0.5 }); }, bild: 60, takte: 330 },
  ],
});
/** Szene im Labor: n Kerzen brennen, der Ball liegt bei u (Anteil der Feldbreite) und y */
function setze(st, B, n, u, y) { Object.assign(st.ix.arena, { n, seit: 3 }); const r = 30 + 9 * n; Object.assign(st.b, { r, x: B * u, y: Math.min(y, G - r), vx: 0, vy: 0 }); }
