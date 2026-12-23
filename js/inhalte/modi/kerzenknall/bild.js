// Kerzenknall: Gespielt wird auf einer riesigen Geburtstagstorte im abendlichen Zimmer. Acht Kerzen am hinteren Rand zählen
// die Berührungen, mit jeder wird das Zimmer wärmer. Vier Gäste schauen dem Ball nach, ducken sich vor der letzten Kerze weg
// und pusten nach dem Knall alles aus. Alles Bewegte folgt aus s.z (mechanik.js) und läuft deshalb auch in der Wiederholung.
import { FT, G, GOAL_H, GOAL_W, INK, TAU, TEAMFARBE, W, back, blit, box, clamp, displayFont, drawHead, ell, eo, glow, inside, layer, lin, poly, rng, shape, smooth, star, trn } from "../../zeichnen.js";

const N = 8, DOCHT = FT - 124;                        // Kerzen; Höhe der Dochte
const KERZE = ["#ff5c8a", "#ffc928", "#35cfa0", "#8f7bff"], HAUT_BALL = ["#ff4a78", "#fff8ee", "#7a4cff", "#fff8ee", "#ffc928", "#fff8ee", "#16b39a", "#fff8ee"];
const kx = i => W / 2 + (i - (N - 1) / 2) * 112;     // Kerze i
// Plätze der Gäste (Abstand zur Mitte), Hutfarbe; wer gerade mitspielt, sitzt nicht am Tisch
const PLATZ = [[-756, "#ff5c8a"], [-566, "#35cfa0"], [566, "#ffc928"], [756, "#8f7bff"]], RG = 86;
const GAST = [["nala", "#8d5a3b"], ["gamer", "#f0c9a6"], ["tina", "#f5c6a0"], ["rocco", "#c98b5e"], ["max", "#b8794f"], ["yuki", "#ffe0c4"]];

// ---------- Ruhendes Bild: Zimmer und Torte ----------
function zimmer(b, R) {
  const w = R.x1 - R.x0, M = W / 2;
  b.fillStyle = lin(b, R.y0, FT, [[0, "#0c2338"], [0.45, "#143f55"], [1, "#1f6f78"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  b.fillStyle = "rgba(255,255,255,.035)";
  for (let j = 0; j < 12; j++) for (let i = -12; i < 13; i++) { b.beginPath(); star(M + i * 96 + (j % 2) * 48, FT - 30 - j * 62, 11, 5, 4)(b); b.fill(); }
  // Rundes Fenster in den Abend: ruhige dunkle Fläche hinter Kerzen und Anzeige
  const fx = M - 428, fw = 856, fy = Math.min(-190, R.y0 + 20), p = box(fx, fy, fw, 430 - fy, 40);
  shape(b, box(fx - 20, fy - 20, fw + 40, 470 - fy, 54), "#2b7f86", "#0a2032", 6);
  inside(b, p, () => {
    b.fillStyle = lin(b, fy, FT, [[0, "#0a1430"], [0.55, "#14265a"], [1, "#3a3a7c"]]); b.fillRect(fx, fy, fw, FT - fy);
    const r = rng(17); for (let i = 0; i < 34; i++) { b.fillStyle = `rgba(210,226,255,${r(0.12, 0.42)})`; b.beginPath(); b.arc(r(fx, fx + fw), r(fy, 150), r(1.4, 3.2), 0, TAU); b.fill(); }
    // Dächer der Nachbarn mit ein paar hellen Fenstern
    b.fillStyle = "#101c44"; for (let x = fx - 10, i = 0; x < fx + fw; i++) { const l = r(70, 120), h = r(50, 118); b.beginPath(); b.moveTo(x, FT); b.lineTo(x, FT - h); if (i % 2) b.lineTo(x + l / 2, FT - h - 34); b.lineTo(x + l, FT - h); b.lineTo(x + l, FT); b.fill(); x += l; }
  });
  // Vorhänge
  for (const d of [-1, 1]) {
    const x = M + d * (fw / 2 + 4), v = c => { c.moveTo(x - d * 74, fy - 40); c.lineTo(x + d * 70, fy - 40); c.quadraticCurveTo(x + d * 62, 60, x + d * 46, 170); c.quadraticCurveTo(x + d * 72, 260, x + d * 66, FT); c.lineTo(x - d * 16, FT); c.quadraticCurveTo(x + d * 2, 250, x + d * 6, 170); c.quadraticCurveTo(x - d * 64, 40, x - d * 74, fy - 40); c.closePath(); };
    shape(b, v, "#7b2c62", "#1d0f30", 5); inside(b, v, () => { b.fillStyle = "rgba(255,150,190,.14)"; for (let k = -2; k < 5; k += 2) b.fillRect(x - 90 + k * 34, fy - 60, 15, 800); b.fillStyle = "rgba(20,8,40,.35)"; b.fillRect(x - 100, 160, 200, 12); });
    shape(b, box(x + d * 26 - 30, 158, 60, 17, 8), "#ffc928", "#1d0f30", 4);
  }
  // Wimpel nur links und rechts, die Mitte bleibt frei
  for (const d of [-1, 1]) {
    const x0 = d < 0 ? R.x0 - 20 : R.x1 + 20, x1 = M + d * (fw / 2 + 60), y = Math.max(R.y0 + 30, -170), q = t => [x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * 78 + (1 - t) * 26];
    b.strokeStyle = "#0a2032"; b.lineWidth = 4; b.beginPath(); for (let t = 0; t <= 1.001; t += 0.05) b.lineTo(...q(t)); b.stroke();
    for (let k = 1; k < 9; k++) { const [x, yy] = q(k / 9); shape(b, poly([[x - 23, yy - 1], [x + 23, yy - 1], [x, yy + 48]]), ["#c9466f", "#c79a35", "#2c9c81", "#6a5cc2"][k % 4], "#0a2032", 4); }
  }
}
function guss(b, R, kit) {
  const M = W / 2, w = R.x1 - R.x0;
  b.fillStyle = "#ff9cc8"; b.fillRect(R.x0, FT, w, R.y1 - FT); kit.pitch(b, R, "#ff97c4", "#ffa3cc", null);
  b.fillStyle = lin(b, FT, G, [[0, "rgba(150,24,96,.55)"], [0.3, "rgba(190,40,120,.2)"], [1, "rgba(255,210,230,.16)"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  // Glanz im Zuckerguss: breite helle Flecken mit scharfer Lichtkante
  const r = rng(23), fleck = (x, y, l, h) => { b.fillStyle = "rgba(188,44,120,.16)"; b.beginPath(); b.ellipse(x + 6, y + h * 0.7, l, h, 0, 0, TAU); b.fill(); b.fillStyle = "rgba(255,226,240,.42)"; b.beginPath(); b.ellipse(x, y, l, h, 0, 0, TAU); b.fill(); b.strokeStyle = "rgba(255,255,255,.8)"; b.lineCap = "round"; b.lineWidth = h * 0.42; b.beginPath(); b.ellipse(x, y, l * 0.78, h * 0.5, 0, Math.PI * 1.08, Math.PI * 1.5); b.stroke(); };
  for (let i = 0; i < 13; i++) { const u = ((i * 0.618) % 1), y = FT + 62 + u * 218, k = 0.45 + u * 0.55, x = R.x0 + (i + r(0.2, 0.8)) / 13 * w; if (Math.abs(x - M) > 70) fleck(x, y, r(46, 92) * k, 8.5 * k); }
  b.save(); b.translate(0, 4); kit.fieldLines(b, "rgba(168,30,104,.4)", R); b.restore(); kit.fieldLines(b, "#fff6e8", R);
  // Streusel nur ganz hinten und vorn am Rand
  for (let i = 0; i < 90; i++) { const hinten = i < 62, y = hinten ? FT + 20 + r() ** 2 * 26 : r(G + 9, G + 24), k = hinten ? 0.7 : 1; b.save(); b.translate(r(R.x0, R.x1), y); b.rotate(r(-0.5, 0.5)); b.strokeStyle = "rgba(120,16,76,.45)"; b.lineCap = "round"; b.lineWidth = 6 * k; b.beginPath(); b.moveTo(-6 * k, 2); b.lineTo(6 * k, 2); b.stroke(); b.strokeStyle = ["#fff6e8", "#ffc928", "#35cfa0", "#8f7bff"][i % 4]; b.beginPath(); b.moveTo(-6 * k, 0); b.lineTo(6 * k, 0); b.stroke(); b.restore(); }
  // Rosetten aus der Spritztüte: Mittellinie
  for (let i = 0; i < 6; i++) { const u = i / 5; rosette(b, M, FT + 48 + u ** 1.3 * (G - FT - 66), 16 + u * 15); }
  // Tore: dunkler Innenraum, damit das Ziel auf dem Rosa sofort auffällt
  for (const d of [-1, 1]) { const f = (x, y, h = 0) => [M + d * (M - x) * (h ? 0.9733 : 1), y - h], y = G - GOAL_H; b.fillStyle = "rgba(74,8,52,.62)"; b.beginPath(); poly([f(GOAL_W, y, 46), f(8, y, 46), f(8, y), f(8, G), f(GOAL_W, G), f(GOAL_W, G, 46)])(b); b.fill(); }
  kante(b, R);
}
function rosette(b, x, y, r) {
  b.fillStyle = "rgba(168,30,104,.35)"; b.beginPath(); b.ellipse(x, y + r * 0.42, r * 1.25, r * 0.55, 0, 0, TAU); b.fill();
  shape(b, c => { for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU, q = r * (1.08 + 0.08 * Math.cos(a * 9)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.55); } c.closePath(); }, "#fff6e8", "#c9548f", 3);
  b.strokeStyle = "#f3bfd2"; b.lineWidth = r * 0.12; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; b.beginPath(); b.moveTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.5); b.quadraticCurveTo(x + Math.cos(a + 0.6) * r * 0.6, y + Math.sin(a + 0.6) * r * 0.3 - r * 0.1, x, y - r * 0.34); b.stroke(); }
  shape(b, ell(x, y - r * 0.3, r * 0.3, r * 0.2), "#fff", "#c9548f", 2);
}
/** Vorderkante der Torte: Guss läuft über Schokoboden und Sahne */
function kante(b, R) {
  const y = G + 38, w = R.x1 - R.x0, r = rng(41);
  b.fillStyle = lin(b, y, y + 150, [[0, "#7d4329"], [1, "#54291a"]]); b.fillRect(R.x0, y, w, R.y1 - y);
  for (const q of [y + 62, y + 176]) { b.fillStyle = "#fff0d6"; b.fillRect(R.x0, q, w, 17); b.fillStyle = "rgba(90,40,20,.3)"; b.fillRect(R.x0, q + 14, w, 5); }
  for (let i = 0; i < 90; i++) { b.fillStyle = i % 3 ? "rgba(50,20,12,.5)" : "rgba(190,120,80,.45)"; b.beginPath(); b.ellipse(r(R.x0, R.x1), r(y + 24, Math.max(y + 60, R.y1)), r(3, 7), r(2, 4), 0, 0, TAU); b.fill(); }
  const tropfen = (dy, c) => { c.moveTo(R.x0 - 30, G + 28 + dy); let x = R.x0 - 30; const q = rng(9); while (x < R.x1 + 30) { const l = q(46, 74), h = q(12, 62); c.lineTo(x, y + dy); c.bezierCurveTo(x + 3, y + dy + h * 1.3, x + l - 7, y + dy + h * 1.3, x + l - 5, y + dy); x += l; } c.lineTo(R.x1 + 60, y + dy); c.lineTo(R.x1 + 60, G + 28 + dy); c.closePath(); };
  b.fillStyle = "rgba(40,12,20,.4)"; b.beginPath(); tropfen(9, b); b.fill();
  b.beginPath(); tropfen(0, b); b.lineWidth = 9; b.strokeStyle = INK; b.lineJoin = "round"; b.stroke(); b.fillStyle = lin(b, G + 26, y + 60, [[0, "#ff8fc0"], [1, "#f0559c"]]); b.fill();
  b.fillStyle = "#ff8fc0"; b.fillRect(R.x0, G + 24, w, 9); b.fillStyle = "rgba(255,246,250,.8)"; b.beginPath(); b.rect(R.x0, G + 30, w, 5); b.fill();
}

// ---------- Kerzen ----------
const flamme = k => q => { q.moveTo(0, -74 * k); q.bezierCurveTo(9 * k, -50 * k, 23 * k, -36 * k, 20 * k, -17 * k); q.bezierCurveTo(17 * k, 2, -17 * k, 2, -20 * k, -17 * k); q.bezierCurveTo(-22 * k, -34 * k, -8 * k, -46 * k, 0, -74 * k); q.closePath(); };
function kerzeBild(b, i, an) {
  const y = DOCHT + 13, h = FT + 8 - y, p = box(-19, y, 38, h, 5);
  shape(b, p, an ? KERZE[i % 4] : "#56697d", INK, 6);
  inside(b, p, () => { b.fillStyle = an ? "rgba(255,250,240,.9)" : "rgba(150,172,190,.55)"; for (let k = -1; k < 5; k++) { b.beginPath(); poly([[-22, y + k * 32 + 24], [22, y + k * 32 - 2], [22, y + k * 32 + 13], [-22, y + k * 32 + 39]])(b); b.fill(); } b.fillStyle = "rgba(20,10,60,.24)"; b.fillRect(7, y, 14, h); if (an) { b.fillStyle = "rgba(255,255,255,.65)"; b.fillRect(-13, y + 10, 5, h); } });
  if (an) shape(b, c => { c.moveTo(-21, y + 5); c.quadraticCurveTo(-20, y - 6, 0, y - 6); c.quadraticCurveTo(20, y - 6, 21, y + 5); c.quadraticCurveTo(22, y + 26, 15, y + 26); c.quadraticCurveTo(9, y + 26, 9, y + 12); c.quadraticCurveTo(0, y + 8, -6, y + 12); c.quadraticCurveTo(-7, y + 36, -13, y + 36); c.quadraticCurveTo(-21, y + 36, -21, y + 5); c.closePath(); }, "#fff6e8", INK, 4);
  else shape(b, ell(0, y + 1, 19, 6.5), "#8ba0b3", INK, 5);
  b.strokeStyle = INK; b.lineWidth = 6; b.lineCap = "round"; b.beginPath(); b.moveTo(0, y); b.lineTo(an ? 0 : 3, y - 14); b.stroke();
}
const kerze = (i, an) => layer(`kerzenknall-k${an ? i % 4 : "aus"}`, -28, DOCHT - 8, 28, FT + 14, b => kerzeBild(b, i, an));
const feuer = () => layer("kerzenknall-feuer", -30, -84, 30, 8, b => { shape(b, flamme(1), lin(b, -74, 0, [[0, "#ff7a1a"], [0.6, "#ffab2e"], [1, "#ffc43d"]]), INK, 5); b.save(); b.translate(0, -3); shape(b, flamme(0.6), "#fff3b0", null); b.restore(); });
const schein = () => layer("kerzenknall-schein", -130, -130, 130, 130, b => glow(b, 0, 0, 130, "255,166,58", 0.8), 0.35);
/** Brennende Kerzen: wie hell ist Kerze i (0 bis 1,5: Aufflammen), wie stark biegt der Wind sie? */
function glut(s, i) {
  const z = s.z, jetzt = i < z.n ? (i === z.n - 1 && !s.calm ? back(z.seit / 0.35) : 1) : 0;
  if (jetzt || !z.m || i >= z.m) return [jetzt, 0];
  const weg = Math.min(i, N - 1 - i) * 0.05 + 0.1, k = (z.k - weg) / 0.22;   // von außen nach innen ausgepustet
  return s.calm ? [clamp(1 - z.k / 0.4, 0, 1), 0] : [clamp(1 - k, 0, 1), clamp(z.k / weg, 0, 1) * (i < N / 2 ? 1 : -1)];
}
/** Wie warm ist das Zimmer (0 bis 1)? */
function waerme(s) {
  const z = s.z, an = z.n ? (z.n - 1 + smooth(z.seit / 0.5)) / 7 : 0;
  return clamp(Math.max(an, z.m / 7 * (1 - smooth(z.k / 0.55))), 0, 1);
}
/** Lichtwelle nach einem Tor: läuft vom getroffenen Tor über die Torte; 0 bis 1 an der Stelle x */
function welle(s, x) {
  if (s.goalT > 1.7 || s.calm) return 0;
  const weit = s.goalI ? x : W - x, d = (s.goalT * 1500 - weit) / 210; return Math.exp(-d * d);
}
function rand(c, s) {
  for (let i = 0; i < N; i++) if (glut(s, i)[0] <= 0.02) blit(c, kerze(i, false), kx(i));
  c.save(); c.globalCompositeOperation = "lighter";
  for (let i = 0; i < N; i++) { const [h] = glut(s, i); if (h > 0.02) { c.globalAlpha = clamp(h, 0, 1) * 0.75; blit(c, schein(), kx(i), DOCHT - 30); } }
  c.restore();
  for (let i = 0; i < N; i++) {
    const [h, wind] = glut(s, i); if (h <= 0.02) continue;
    const x = kx(i), q = s.calm ? 0 : 1, hoch = h * (1 + welle(s, x) * 0.75) * (1 + q * 0.07 * Math.sin(s.t * 9 + i * 2.1)), schief = q * 0.09 * Math.sin(s.t * 5.3 + i * 1.7) + wind * 0.85;
    blit(c, kerze(i, true), x);
    c.save(); c.translate(x, DOCHT + 1); c.transform(1, 0, -schief, 1, 0, 0); c.scale(h * (1 + welle(s, x) * 0.2), hoch); blit(c, feuer()); c.restore();
  }
  naechste(c, s); rauch(c, s);
}
/** Kerzenlicht spiegelt sich im Zuckerguss */
function spiegelung(c, s) {
  c.save(); c.globalCompositeOperation = "lighter";
  for (let i = 0; i < N; i++) { const [h] = glut(s, i); if (h > 0.02) { c.globalAlpha = clamp(h, 0, 1) * (0.62 + (s.calm ? 0 : 0.08 * Math.sin(s.t * 6 + i * 2))) + welle(s, kx(i)) * 0.3; blit(c, layer("kerzenknall-spiegel", -46, FT + 10, 46, FT + 190, b => { b.translate(0, FT + 92); b.scale(1, 2.2); glow(b, 0, 0, 38, "255,190,100", 0.75); }, 0.4), W / 2 + (kx(i) - W / 2) * 1.03); } }
  c.restore();
}
/** Die nächste Kerze: gestrichelte Flamme, bei der letzten größer, mit Schrift */
function naechste(c, s) {
  const z = s.z; if (s.st && s.st.ph !== "play" || z.k < 0.5) return;
  const i = z.n, x = kx(i), letzte = i === N - 1, puls = s.calm ? 0.9 : 0.82 + 0.18 * Math.sin(s.t * 5), g = (letzte ? 1.22 : 1) * (s.calm ? 1 : 0.97 + 0.03 * Math.sin(s.t * 5));
  c.save(); c.translate(x, DOCHT + 1); c.scale(g, g); c.beginPath(); flamme(1)(c); c.lineCap = "round"; c.globalAlpha = puls;
  c.fillStyle = "rgba(255,240,200,.16)"; c.fill(); c.setLineDash([9, 11]); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6.5; c.strokeStyle = letzte ? "#ffd84a" : "#fff"; c.stroke(); c.setLineDash([]); c.restore();
  const k = z.seit; if (!letzte || k > 1.4) return;
  c.save(); c.translate(x, DOCHT - 122); c.globalAlpha = clamp((1.4 - k) / 0.3, 0, 1); const sc = s.calm ? 1 : back(k / 0.25); c.scale(sc, sc); c.rotate(-0.05);
  c.font = `46px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; const t = trn("modus.kerzenknall.letzte");
  c.lineWidth = 13; c.strokeStyle = INK; c.strokeText(t, 0, 0); c.fillStyle = "#ffd84a"; c.fillText(t, 0, 0); c.restore();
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
/** Auf eigener Fläche malen und danach einfärben: farben = [[Füllung, Mischmodus], …] trifft nur das Gemalte */
function gefaerbt(c, malen, farben) {
  const [x0, y0, x1, y1] = KASTEN, k = Math.max(0.3, c.getTransform().a), w = Math.ceil((x1 - x0) * k), h = Math.ceil((y1 - y0) * k);
  const [form, farbig] = [0, 1].map(() => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const q = cv.getContext("2d"); q.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); q.lineJoin = q.lineCap = "round"; return q; });
  malen(form); farbig.drawImage(form.canvas, x0, y0, w / k, h / k);
  for (const [col, op] of farben) { farbig.globalCompositeOperation = op; farbig.fillStyle = col; farbig.fillRect(x0, y0, x1 - x0, y1 - y0); }
  farbig.globalCompositeOperation = "destination-in"; farbig.drawImage(form.canvas, x0, y0, w / k, h / k);
  c.drawImage(farbig.canvas, x0, y0, w / k, h / k);
}
function hut(q, col) {
  q.save(); q.translate(0, -RG * 0.84); const p = poly([[-36, 6], [36, 6], [2, -84]]);
  shape(q, p, col, INK, 6); inside(q, p, () => { q.fillStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 4; k++) { q.beginPath(); poly([[-50, -k * 30 + 2], [50, -k * 30 - 24], [50, -k * 30 - 13], [-50, -k * 30 + 13]])(q); q.fill(); } });
  shape(q, star(2, -88, 17, 8, 8), "#fff3c0", INK, 4); q.restore();
}
/** art: b0 bis b6 Blickrichtung (rechts über unten nach links), froh, puste */
function gastBild(q, [id, haut], art, d, col) {
  const puste = art === "puste", froh = art === "froh";
  drawHead(q, id, 0, 0, RG, { dir: d, look: art[0] === "b" ? art[1] * Math.PI / 6 : Math.PI / 2, mood: froh ? "happy" : "", blink: puste, t: 1 });
  if (puste) {   // Pustebacken
    const x = d * RG * 0.14, y = RG * 0.4; for (const e of [-1, 1]) { shape(q, ell(x + e * 30, y, 27, 25), haut, INK, 4); q.fillStyle = "rgba(255,90,110,.45)"; q.beginPath(); q.ellipse(x + e * 33, y + 3, 14, 11, 0, 0, TAU); q.fill(); }
    q.fillStyle = haut; q.fillRect(x - 24, y - 17, 48, 34); shape(q, ell(x, y + 2, 12, 14), "#e8506c", INK, 4); shape(q, ell(x, y + 2, 5, 7), "#3a0d24", null);
  }
  hut(q, col);
}
const KASTEN = [-150, -188, 150, 130];
const gast = (g, art, d, col) => layer(`kerzenknall-g-${g[0]}-${art}-${d}`, ...KASTEN, b => gefaerbt(b, q => gastBild(q, g, art, d, col), [[lin(b, -190, RG, [[0, "#27566f"], [1, "#5f8ea6"]]), "multiply"]]), 0.9);
/** Kerzenlicht von unten: dasselbe Bild, warm und nach oben auslaufend */
const gastLicht = (g, art, d, col) => layer(`kerzenknall-l-${g[0]}-${art}-${d}`, ...KASTEN, b => gefaerbt(b, q => gastBild(q, g, art, d, col), [[lin(b, -170, RG * 0.7, [[0, "#1a0a06"], [0.5, "#7a3a14"], [1, "#ffa850"]]), "multiply"]]), 0.5);
const hand = (g, hoch) => layer(`kerzenknall-h-${g[0]}${hoch ? "o" : ""}`, -30, -36, 30, 34, b => { for (let k = -1; k < 2; k++) shape(b, box(k * 13 - 8, hoch ? -30 + Math.abs(k) * 5 : -12, 16, 32, 8), g[1], INK, 4.5); shape(b, box(-21, hoch ? -8 : -20, 42, 28, 13), g[1], INK, 4.5); b.fillStyle = "rgba(16,58,86,.28)"; b.beginPath(); box(-21, hoch ? -8 : -20, 42, 28, 13)(b); b.fill(); });
const tischrunde = st => { const da = (st?.p || []).map(p => p.ch); return GAST.filter(g => !da.includes(g[0])).slice(0, PLATZ.length); };
function gaeste(c, s, vorn) {
  const z = s.z, warm = waerme(s), ball = s.view?.b, froh = s.goalT < 2.9, puste = z.m === N && z.k < 0.95, duck = z.n === N - 1 && !froh ? (s.calm ? 1 : back(z.seit / 0.3)) : 0;
  c.save(); c.beginPath(); c.rect(-900, -900, W + 1800, 900 + (vorn ? FT + 40 : FT)); c.clip();   // geduckt schaut unten nichts über den Rand hinaus
  tischrunde(s.st).forEach((g, i) => {
    const [px, col] = PLATZ[i], d = px < 0 ? 1 : -1, x = W / 2 + px, ruhe = s.calm ? 0 : 1;
    const huepf = froh ? Math.abs(Math.sin(s.goalT * 7 + i)) * 26 * ruhe + 16 : puste ? 10 : 0, freut = z.seit < 0.45 && !duck ? Math.sin(z.seit / 0.45 * Math.PI) * 14 * ruhe : 0;
    const y = FT - 96 + duck * 52 - huepf - freut + Math.sin(s.t * 1.7 + i * 1.9) * 3 * ruhe, vor = puste ? Math.sin(clamp(z.k / 0.8, 0, 1) * Math.PI) * 26 * d * ruhe : 0;
    if (vorn) {   // Hände auf dem Rand, beim Jubel in der Luft
      for (const e of [-1, 1]) { if (froh) { c.save(); c.translate(x + e * 104, y - 18 - (s.calm ? 0 : Math.sin(s.goalT * 13 + i + e) * 13)); c.rotate(e * 0.35); blit(c, hand(g, true)); c.restore(); } else blit(c, hand(g, false), x + e * 66, FT - 18 - duck * 4); }
      return;
    }
    let art = froh ? "froh" : puste ? "puste" : "b3";
    if (art === "b3" && ball) art = "b" + clamp(Math.round(Math.atan2(Math.max(0, ball.y - y), ball.x - x) / Math.PI * 6), 0, 6);
    c.save(); c.translate(x + vor, y); c.rotate((ball ? clamp((ball.x - x) / W, -1, 1) * 0.1 : 0) + vor * 0.004);
    blit(c, gast(g, art, d, col));
    if (warm > 0.02) { c.globalCompositeOperation = "lighter"; c.globalAlpha = warm * 0.85; blit(c, gastLicht(g, art, d, col)); }
    c.restore();
    if (puste && !s.calm && z.k < 0.6) atem(c, x + d * 70 + vor, y + 38, d, z.k / 0.6);
  });
  c.restore();
}
/** Pusten: drei Striche Luft in Richtung Kerzen */
function atem(c, x, y, d, k) {
  c.save(); c.lineCap = "round"; c.strokeStyle = "#eaf6ff"; c.globalAlpha = 0.75 * (1 - k); c.lineWidth = 7;
  for (const e of [-1, 0, 1]) { const a = x + d * (10 + eo(k) * 90), l = 60 - Math.abs(e) * 16; c.beginPath(); c.moveTo(a, y - 22 + e * 20); c.quadraticCurveTo(a + d * l * 0.5, y - 32 + e * 24, a + d * l, y - 26 + e * 30); c.stroke(); }
  c.restore();
}
/** Ballons an den Seiten, schaukeln mit und hüpfen beim Knall */
function ballons(c, s) {
  const z = s.z, ruck = !s.calm && z.m === N && z.k < 1.2 ? Math.sin(z.k * 11) * Math.exp(-z.k * 3) * 0.12 : 0;
  for (const d of [-1, 1]) {
    c.save(); c.translate(W / 2 + d * 858, FT); c.rotate(d * 0.05 + ruck + (s.calm ? 0 : Math.sin(s.t * 0.8 + d) * 0.025));
    blit(c, layer("kerzenknall-ballons" + d, -140, -330, 140, 0, b => {
      const l = [[-34, -190, 44, "#b8436c"], [42, -168, 40, "#8f6d1f"], [6, -262, 47, d < 0 ? "#5a4fae" : "#278a72"]];
      b.strokeStyle = "rgba(200,225,240,.4)"; b.lineWidth = 3; for (const [x, y, r] of l) { b.beginPath(); b.moveTo(x, y + r * 1.3); b.quadraticCurveTo(x * 0.3 + 14, y * 0.5, 0, 0); b.stroke(); }
      for (const [x, y, r, col] of l) { shape(b, poly([[x - 8, y + r * 1.4], [x + 8, y + r * 1.4], [x, y + r * 1.1]]), col, "#0a2032", 4); shape(b, ell(x, y, r, r * 1.18), col, "#0a2032", 5); b.fillStyle = "rgba(255,255,255,.28)"; b.beginPath(); b.ellipse(x - r * 0.4, y - r * 0.5, r * 0.13, r * 0.28, 0.5, 0, TAU); b.fill(); }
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
/** Ab der fünften Kerze reißt die Hülle (Licht scheint durch), ab der sechsten kleben Pflaster darauf */
const schaden = n => layer("kerzenknall-riss" + n, -104, -104, 104, 104, b => {
  const riss = a => { b.save(); b.rotate(a); b.beginPath(); b.moveTo(100, -11); b.lineTo(82, 1); b.lineTo(68, -13); b.lineTo(54, 2); b.lineTo(34, -5); b.lineTo(53, 11); b.lineTo(66, 0); b.lineTo(80, 14); b.lineTo(100, 9); b.closePath(); b.fillStyle = "#fff3b0"; b.fill(); b.lineWidth = 4.5; b.strokeStyle = INK; b.lineJoin = "round"; b.stroke(); b.restore(); };
  const pflaster = (x, y, a) => { for (const e of [0, Math.PI / 2]) { b.save(); b.translate(x, y); b.rotate(a + e); shape(b, box(-31, -12, 62, 24, 12), "#f5c08c", INK, 5); shape(b, box(-10, -10, 20, 20, 4), "#ffe6c6", null); b.restore(); } };
  riss(0.5); if (n > 5) { riss(3.6); pflaster(-34, 38, 0.5); } if (n > 6) { riss(2.3); riss(5.4); pflaster(40, -30, -0.4); }
});
function ballon(c, b, s) {
  const z = s.z, r = b.r, ruhig = s.calm, feder = ruhig ? 0 : 0.2 * Math.sin(z.seit * 19) * Math.exp(-z.seit * 6), prall = 1 + feder * (z.n ? 1 : 0), zittert = z.n === N - 1 && !ruhig;
  c.save(); c.globalAlpha = b.alpha ?? 1; c.translate(b.x + (zittert ? Math.sin(s.t * 71) * 2.6 : 0), b.y + (zittert ? Math.cos(s.t * 83) * 2.2 : 0));
  // Ring in der Farbe dessen, der gerade berührt hat
  if (z.seit < 0.4 && z.wer >= 0 && z.n) { const k = z.seit / 0.4; c.globalAlpha = 1 - k; c.lineWidth = 12 * (1 - k) + 3; c.strokeStyle = TEAMFARBE[z.wer]; c.beginPath(); c.arc(0, 0, r + 10 + eo(k) * 60, 0, TAU); c.stroke(); c.globalAlpha = b.alpha ?? 1; }
  const q = s.stauch, weich = 1 + z.n * 0.12;
  if (q) { const k = clamp(1 + (q.k - 1) * weich, 0.55, 1.3); if (k < 1 && b.y + r > G - 12) c.translate(0, r * (1 - k) * Math.abs(Math.sin(q.ang))); c.rotate(q.ang); c.scale(k, 1 / Math.sqrt(k)); c.rotate(-q.ang); }
  const m = r * prall / BALL_R; c.scale(m, m);
  c.save(); c.rotate(b.a); blit(c, huelle()); c.restore();
  if (z.n > 1) { c.globalAlpha = (b.alpha ?? 1) * (z.n / 7) ** 1.4 * (zittert && !ruhig ? 0.62 + 0.1 * Math.sin(s.t * 8) : 0.6); blit(c, duenn()); c.globalAlpha = b.alpha ?? 1; }
  if (z.n >= 5) { c.save(); c.rotate(b.a); blit(c, schaden(z.n)); c.restore(); }
  blit(c, glanz());
  c.lineWidth = Math.max(4.5, 3.6 / m); c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, BALL_R, 0, TAU); c.stroke(); c.lineWidth = Math.max(3, 2.2 / m); c.strokeStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(0, 0, BALL_R + Math.max(3.6, 2.8 / m), 0, TAU); c.stroke();
  c.restore();
}

// ---------- Der Knall ----------
const zz = rng(71), FETZEN = Array.from({ length: 11 }, (_, i) => ({ a: i / 11 * TAU + zz(-0.2, 0.2), v: zz(520, 900), l: zz(30, 52), dreh: zz(-9, 9), col: HAUT_BALL[(i * 3) % 8] }));
const SCHNIPSEL = Array.from({ length: 84 }, (_, i) => ({ a: zz(0, TAU), v: zz(320, 1150), g: zz(9, 16), dreh: zz(4, 11), ph: zz(0, 6), col: ["#ff4a78", "#ffc928", "#35cfa0", "#8f7bff", "#fff6e8"][i % 5] }));
const zacken = () => layer("kerzenknall-zacken", -210, -210, 210, 210, b => { const p = k => q => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, l = (i % 2 ? 112 : 160 + 44 * ((i * 0.31) % 1)) * k; q.lineTo(Math.cos(a) * l, Math.sin(a) * l); } q.closePath(); }; shape(b, p(1), "#ffc928", INK, 9); shape(b, p(0.72), "#fff6e8", null); });
function knall(c, s) {
  const z = s.z, k = z.k; if (z.m !== N || k > 2.6) return;
  c.save(); c.translate(z.kx, z.ky);
  if (s.calm) { if (k < 0.9) { c.globalAlpha = 1 - k / 0.9; c.lineWidth = 14; c.strokeStyle = "#fff6e8"; c.beginPath(); c.arc(0, 0, 90 + eo(k / 0.9) * 70, 0, TAU); c.stroke(); } c.restore(); return; }
  if (k < 0.34) { const q = 0.55 + 0.55 * eo(k / 0.14); c.save(); c.globalAlpha = clamp((0.34 - k) / 0.16, 0, 1); c.rotate(k * 0.5); c.scale(q, q); blit(c, zacken()); c.restore(); }
  if (k < 0.6) { const q = k / 0.6; c.globalAlpha = 1 - q; c.lineWidth = 20 * (1 - q) + 3; c.strokeStyle = TEAMFARBE[z.wer] || "#fff6e8"; c.beginPath(); c.arc(0, 0, 100 + eo(q) * 250, 0, TAU); c.stroke(); }
  const weg = (v, br) => v * (1 - Math.exp(-br * k)) / br, tief = G - 6 - z.ky;
  if (k < 1.3) for (const f of FETZEN) {   // Fetzen der Hülle
    c.save(); c.globalAlpha = clamp((1.3 - k) / 0.35, 0, 1); c.translate(Math.cos(f.a) * (50 + weg(f.v, 2.6)), Math.min(tief, Math.sin(f.a) * (50 + weg(f.v, 2.6)) + 620 * k * k)); c.rotate(f.a + f.dreh * k);
    shape(c, q => { q.moveTo(-f.l, -f.l * 0.3); q.quadraticCurveTo(0, -f.l * 0.9, f.l, -f.l * 0.2); q.quadraticCurveTo(f.l * 0.5, f.l * 0.1, f.l * 0.35, f.l * 0.62); q.quadraticCurveTo(0, f.l * 0.1, -f.l * 0.5, f.l * 0.5); q.closePath(); }, f.col, INK, 4.5); c.restore();
  }
  for (let i = s.fein ? 0 : 42; i < SCHNIPSEL.length; i++) {
    const f = SCHNIPSEL[i], x = Math.cos(f.a) * (40 + weg(f.v, 2.2)) + Math.sin(k * 3 + f.ph) * 12, y = Math.min(tief, Math.sin(f.a) * (40 + weg(f.v, 2.2)) + 150 * k * k);
    c.save(); c.globalAlpha = clamp((2.6 - k) / 0.7, 0, 1); c.translate(x, y); c.rotate(f.ph + f.dreh * k); c.scale(1, y >= tief ? 0.5 : 0.35 + 0.65 * Math.abs(Math.cos(f.ph + k * f.dreh * 1.3))); c.fillStyle = f.col; c.fillRect(-f.g / 2, -f.g / 3, f.g, f.g * 0.66); c.restore();
  }
  c.restore();
}

// ---------- Zusammensetzen ----------
/** Im Vorschaubild gibt es keinen Zustand: Dort brennen fünf Kerzen */
const RUHE = { n: 5, seit: 3, k: 3, m: 0, wer: -1, kx: 0, ky: 0 };
const mitStand = s => (s.z ? s : { ...s, z: s.view?.ix?.arena || s.st?.ix?.arena || RUHE });
const licht = () => layer("kerzenknall-licht", -200, -300, W + 200, G + 80, b => {
  glow(b, W / 2, DOCHT - 20, 980, "255,150,56", 0.62, 0.55); b.save(); b.beginPath(); b.rect(-200, FT, W + 400, 400); b.clip(); glow(b, W / 2, FT + 10, 900, "255,170,70", 0.3, 0.26); b.restore();
}, 0.12);
function leben(c, s) {
  const warm = waerme(s);
  ballons(c, s);
  if (warm > 0.01) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = warm; blit(c, licht()); c.restore(); }
  spiegelung(c, s); gaeste(c, s, false); rand(c, s);
  blit(c, layer("kerzenknall-sahne", -720, FT - 52, W + 720, FT + 26, sahne)); gaeste(c, s, true);
  if (s.goalT < 1.6 && !s.calm) { const x = s.goalI ? s.goalT * 1500 : W - s.goalT * 1500; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.8 * clamp((1.6 - s.goalT) / 0.4, 0, 1); blit(c, layer("kerzenknall-welle", -260, FT - 90, 260, G + 40, b => glow(b, 0, 500, 260, "255,190,90", 0.7, 0.6), 0.2), x); c.restore(); }
}

export default kit => ({
  bg(b, R) { zimmer(b, R); guss(b, R, kit); },
  // ruhend ohne Spielstand (Grund für niedrige Grafik) bleibt alles weg, was sich ändert
  mid(c, s) { if (!s.still || s.st) leben(c, mitStand(s)); },
  lite(c, s) { leben(c, mitStand(s)); },
  ball(c, b, s) { ballon(c, b, mitStand(s)); return true; },
  vorn(c, s) { knall(c, mitStand(s)); },
  ereignis(e, fx, s) {
    if (e.k === "kerzenknall-knall") { fx.shake(9); if (!s.calm) fx.punch(0.02); fx.hype(0.6); } else fx.ballHit(-Math.PI / 2, 0.35);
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
function setze(st, B, n, u, y) { Object.assign(st.ix.arena, { n, seit: 3 }); const r = 30 + 8 * n; Object.assign(st.b, { r, x: B * u, y: Math.min(y, G - r), vx: 0, vy: 0 }); }
