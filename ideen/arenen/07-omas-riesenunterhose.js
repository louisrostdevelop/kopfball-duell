// Omas Riesenunterhose: Südlicher Hinterhof im Abendgold. Mitten über dem Feld hängt die Unterhose an der Leine; ein Ball,
// der hineinfliegt, dehnt sie wie eine Schleuder und fliegt in Gegenrichtung zurück. Oma kurbelt die Leine hin und her.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, at3, box, clamp, ell, glow, inside, layer, blit, lin, linX, mix, poly, rng, shape, smooth, strich } = K;

// ---------- Ablauf: Schuss, Dehnen, Halten, Schnippen ----------
const P = 4.4, REIN = 0.62, VOLL = 1.25, LOS = 2.35, ZURUECK = 3.0, D = 285;
const FASS = [196, 66];                                    // hier trifft der Ball den Stoff (Hosen-Koordinaten)
const uhr = t => ((t % P) + P) % P;
const hoseX = t => M - 62 + 44 * Math.sin((t - 2) * TAU / (P * 2));
/** Auszug des Stoffs: 0 ruhig, 1 ganz gespannt, danach schwingt er aus */
const zug = u => u < REIN ? 0 : u < VOLL ? K.eo((u - REIN) / (VOLL - REIN)) : u < LOS ? 1 + Math.sin(u * 46) * 0.006 : u < LOS + 0.09 ? 1 - (u - LOS) / 0.09 * 1.35 : -0.35 * Math.cos((u - LOS - 0.09) * 15) * Math.exp(-(u - LOS - 0.09) * 3.2);
/** Unter Zug hängt die Hose tiefer, die Leine knickt an den Klammern */
const tief = z => 20 * clamp(z, 0, 1);
const griff = (t, z) => [hoseX(t) + FASS[0] + z * D, FASS[1] + z * 14 + tief(z)];
const FUSS = [548, 560], TOR = [66, 512];
/** Hinweg: von unten ins Hosenbein */
const hin = t => { const g = griff(t, 0); return [FUSS, [g[0] - 70, 520], g]; };
/** Rückweg: beginnt genau am Ball, endet im linken Tor */
const rueck = t => { const g = griff(t, 1); return [g, [g[0] - 34, 318], TOR]; };
const qu = (a, k, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * k[0] + u * u * b[0], v * v * a[1] + 2 * v * u * k[1] + u * u * b[1]]; };

// ---------- Hof ----------
const KON = "#4a2c55", GRUEN = "#3f7470", GRUEND = "#2f5560", GRUENH = "#5b9486", STEIN = "#cdb0ac";
/** Kulisse: dünne, farbige Kontur, damit Hose, Ball und Köpfe vorn stehen */
const fern = (b, p, f, l, w = 4) => shape(b, p, f, l, w * 0.62);
function laden(b, x, y, w, h) { // Fensterladen mit Lamellen
  fern(b, box(x, y, w, h, 3), GRUEN, KON, 5); b.fillStyle = GRUENH; b.fillRect(x + 4, y + 4, 4, h - 8);
  for (const [a, e] of [[0.06, 0.47], [0.54, 0.94]]) { const y0 = y + h * a, y1 = y + h * e; b.fillStyle = GRUEND; b.fillRect(x + 11, y0, w - 20, y1 - y0); b.fillStyle = GRUENH; for (let q = y0 + 4; q < y1 - 4; q += 10) b.fillRect(x + 11, q, w - 20, 4); }
}
const BLUETE = ["#ff5a5a", "#ff8a7a", "#ffd0b8"];
function geranien(b, x, y, w, seed, topf = true, form = fern, KO = KON) {
  const r = rng(seed); form(b, c => { c.moveTo(x - w / 2, y); for (let i = 0; i <= 6; i++) { const X = x - w / 2 + w * i / 6; c.quadraticCurveTo(X - w / 12, y - r(26, 38), X, y - 12); } c.lineTo(x + w / 2, y); c.closePath(); }, "#4f8a72", KO, 5);
  for (let i = 0; i < w / 17; i++) { const X = x - w / 2 + 8 + i * 17, Y = y - r(14, 38), q = r(7, 10); form(b, ell(X, Y, q), BLUETE[i % 2], KO, 3.5); b.fillStyle = BLUETE[2]; b.beginPath(); b.arc(X - 2, Y - 3, q * 0.34, 0, TAU); b.fill(); }
  if (topf) { form(b, box(x - w / 2 - 6, y - 6, w + 12, 27, 5), "#a55660", KO, 5); b.fillStyle = "#c97c74"; b.fillRect(x - w / 2, y - 2, w, 5); }
}
function fenster(b, x, y, w, h, l, o = {}) {
  fern(b, box(x - w / 2 - 9, y - 9, w + 18, h + 14, 4), STEIN, KON, 5);
  const p = box(x - w / 2, y, w, h, 3); fern(b, p, o.innen || lin(b, y, y + h, [[0, "#f6cf86"], [1, "#c98577"]]), KON, 5);
  if (!o.offen) { inside(b, p, () => { b.fillStyle = "rgba(255,250,215,.65)"; b.beginPath(); b.moveTo(x - w * 0.1, y); b.lineTo(x + w * 0.3, y); b.lineTo(x - w * 0.2, y + h); b.lineTo(x - w * 0.6, y + h); b.fill(); }); b.beginPath(); b.moveTo(x, y); b.lineTo(x, y + h); b.moveTo(x - w / 2, y + h * 0.42); b.lineTo(x + w / 2, y + h * 0.42); strich(b, 7, KON); strich(b, 4, STEIN); }
  if (l) { laden(b, x - w / 2 - 9 - l, y - 5, l, h + 6); laden(b, x + w / 2 + 9, y - 5, l, h + 6); }
  fern(b, box(x - w / 2 - 18, y + h, w + 36, 13, 3), "#dcc0b6", KON, 5);
}
function topf(b, x, y, s, art) {
  at(b, x, y, 0, s, () => {
    if (art === 1) { // Zitronenbäumchen
      b.beginPath(); b.moveTo(0, -40); b.lineTo(0, -96); strich(b, 17, KON); strich(b, 8, "#9a5a35");
      fern(b, c => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.lineTo(Math.cos(a) * 30, -138 + Math.sin(a) * 28); c.arc(Math.cos(a + 0.35) * 44, -138 + Math.sin(a + 0.35) * 40, 20, a - 0.6, a + 1.4); } c.closePath(); }, "#4a8574", KON, 6);
      fern(b, ell(-16, -156, 32, 20, -0.4), "#6da383", null);
      for (const [a, c] of [[-34, -128], [6, -112], [34, -146], [-4, -156], [28, -110]]) { fern(b, ell(a, c, 9, 11, 0.4), "#f3d27c", KON, 4); }
    } else if (art === 2) { for (const [q, h] of [[-0.75, 50], [-0.35, 72], [0.05, 82], [0.42, 70], [0.8, 48]]) at(b, 0, -36, q, 1, () => fern(b, c => { c.moveTo(-9, 0); c.quadraticCurveTo(-14, -h * 0.5, 0, -h); c.quadraticCurveTo(14, -h * 0.5, 9, 0); c.closePath(); }, q < 0 ? "#72a68a" : "#4d8478", KON, 4.5)); }
    else geranien(b, 0, -38, 62, x + 5, false);
    fern(b, poly([[-27, -32], [27, -32], [20, 2], [-20, 2]]), "#a55660", KON, 5); b.fillStyle = "#c97c74"; b.fillRect(-19, -28, 8, 27); fern(b, box(-32, -44, 64, 15, 4), "#b8666a", KON, 5);
  });
}
function hof(b, R) {
  // Himmel und Ferne im Spalt
  b.fillStyle = lin(b, R.y0, 60, [[0, "#f59a42"], [0.55, "#ffc764"], [1, "#fff0b8"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  glow(b, 640, -120, 330, "255,250,200", 0.95);
  fern(b, poly([[1052, -30], [1052, -166], [1086, -204], [1120, -166], [1120, -30]]), "#e59a63", "#8a3f45", 5); fern(b, c => { c.moveTo(1072, -110); c.lineTo(1072, -140); c.arc(1086, -140, 14, Math.PI, 0); c.lineTo(1100, -110); c.closePath(); }, "#8a3f45", null);
  fern(b, c => { c.moveTo(520, 0); c.lineTo(600, -84); c.lineTo(690, -52); c.lineTo(690, 0); c.closePath(); }, "#dd8a58", "#8a3f45", 5);
  // Haus hinten im Schatten, dadurch leuchtet die Hose
  fern(b, box(540, -44, 720, FT + 44, 0), lin(b, -44, FT, [[0, "#75486e"], [1, "#573662"]]), KON, 6);
  b.fillStyle = "rgba(255,170,90,.16)"; b.beginPath(); b.moveTo(1000, -40); b.lineTo(1260, -40); b.lineTo(1260, 230); b.fill();
  for (let x = 530; x < 1260; x += 30) fern(b, c => { c.moveTo(x, -68); c.lineTo(x + 30, -68); c.lineTo(x + 30, -40); c.arc(x + 15, -40, 15, 0, Math.PI); c.closePath(); }, (x / 30 | 0) % 2 ? "#925068" : "#a35c6c", KON, 4.5);
  // Torbogen: dahinter liegt die Gasse in der Abendsonne
  const bog = d => c => { c.moveTo(M - 128 - d, FT + 4); c.lineTo(M - 128 - d, 236); c.bezierCurveTo(M - 124 - d, 118 - d * 1.3, M + 124 + d, 118 - d * 1.3, M + 128 + d, 236); c.lineTo(M + 128 + d, FT + 4); c.closePath(); };
  fern(b, bog(20), "#9c6c7c", KON, 6); fern(b, bog(0), lin(b, 150, FT, [[0, "#ffd873"], [1, "#fff3c0"]]), KON, 6);
  inside(b, bog(0), () => { fern(b, poly([[M - 140, 130], [M - 48, 200], [M - 48, 296], [M - 140, 340]]), "#d98352", "#9c4a3f", 4); fern(b, poly([[M + 140, 130], [M + 52, 200], [M + 52, 296], [M + 140, 340]]), "#eda566", "#9c4a3f", 4); glow(b, M, 240, 120, "255,255,225", 0.95); });
  for (const x of [662, 1112]) { fern(b, box(x - 26, 206, 52, 66, 3), "#e0a583", KON, 5); laden(b, x - 58, 202, 28, 72); laden(b, x + 30, 202, 28, 72); }
  // Häuser links und rechts mit dunkler Laibung
  fern(b, poly([[570, R.y0 - 9], [604, R.y0 - 9], [604, 318], [570, FT + 4]]), "#5a3560", KON, 6);
  fern(b, poly([[1200, R.y0 - 9], [1166, R.y0 - 9], [1166, 318], [1200, FT + 4]]), "#74496f", KON, 6);
  fern(b, box(R.x0 - 20, R.y0 - 20, 590 - R.x0, FT + 24 - R.y0, 0), lin(b, R.y0, FT, [[0, "#b56a5c"], [1, "#8d4f64"]]), KON, 6);
  fern(b, box(1200, R.y0 - 20, R.x1 - 1180, FT + 24 - R.y0, 0), lin(b, R.y0, FT, [[0, "#cc8062"], [1, "#a35f68"]]), KON, 6);
  // schräges Abendlicht auf den Wänden
  b.fillStyle = "rgba(255,190,130,.17)"; b.beginPath(); b.moveTo(R.x0, -230); b.lineTo(120, R.y0); b.lineTo(420, R.y0); b.lineTo(R.x0, 150); b.fill();
  b.fillStyle = "rgba(80,45,110,.22)"; b.beginPath(); b.moveTo(1203, 330); b.lineTo(1203, 90); b.lineTo(R.x1, 250); b.lineTo(R.x1, 330); b.fill();
  
  b.fillStyle = "#74405c"; b.fillRect(R.x0, 296, 567 - R.x0, 34); b.fillStyle = "#8a4e60"; b.fillRect(1203, 296, R.x1 - 1200, 34); for (const [x0, x1] of [[R.x0, 567], [1203, R.x1]]) { b.fillStyle = KON; b.fillRect(x0, 294, x1 - x0, 2.5); }
  // links: Fenster, Tür, Blumen
  fenster(b, 96, -146, 78, 150, 38); geranien(b, 96, 4, 84, 9);
  fenster(b, 214, 128, 104, 104, 46);
  fern(b, c => { c.moveTo(372, FT + 2); c.lineTo(372, 176); c.arc(434, 176, 62, Math.PI, 0); c.lineTo(496, FT + 2); c.closePath(); }, STEIN, KON, 6); const tu = c => { c.moveTo(386, FT + 2); c.lineTo(386, 178); c.arc(434, 178, 48, Math.PI, 0); c.lineTo(482, FT + 2); c.closePath(); };
  fern(b, tu, GRUEN, KON, 5); inside(b, tu, () => { b.fillStyle = GRUENH; b.fillRect(390, 120, 6, 220); b.fillStyle = GRUEND; for (const x of [408, 434, 459]) b.fillRect(x, 120, 5, 220); }); fern(b, ell(468, 248, 6), "#ffd35a", KON, 4);
  // rechts: Omas Fenster (sie selbst lebt in mid), Tor unten
  fenster(b, 1572, -186, 214, 226, 66, { offen: 1, innen: lin(b, -186, 40, [[0, "#4a2140"], [1, "#7e3a48"]]) });
  for (const s of [0, 1]) fern(b, c => { const X = d => s ? 1679 - d : 1465 + d; c.moveTo(X(0), -186); c.lineTo(X(62), -186); c.quadraticCurveTo(X(50), -106, X(8), -70); c.lineTo(X(0), -70); c.closePath(); }, "#d8c3d2", KON, 5);
  fenster(b, 1420, 146, 88, 96, 40); 
  topf(b, 536, FT, 0.95, 0); topf(b, 1640, FT, 0.98, 1);
  // Sonnenbahnen quer durch den Hof
  b.save(); b.globalCompositeOperation = "lighter"; for (const [x, w] of [[600, 90], [760, 46], [890, 110]]) { b.fillStyle = lin(b, -200, FT, [[0, "rgba(255,190,90,.24)"], [1, "rgba(255,170,80,0)"]]); b.beginPath(); b.moveTo(x, -270); b.lineTo(x + w, -270); b.lineTo(x + w * 1.7 + 330, FT); b.lineTo(x + 330, FT); b.fill(); } b.restore();
}
/** Segmentbogen-Pflaster: Bögen aus kleinen Steinen, nach hinten verkleinert, darauf Kreidelinien */
function pflaster(b, R) {
  K.boden(b, R, "#dfb083", "#dfb083", null, "#5b2836"); b.fillStyle = "#e6bd90"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  const r = rng(77), F = ["#f6d8ab", "#f4d3a3", "#f8deb5", "#f1cd9c", "#f6d8ae", "#f4d4a8"];
  let y = FT + 2; while (y < R.y1 + 40) { // Reihen runder Katzenkopf-Steine, versetzt und verschieden breit
    const st = mix(16, 52, clamp((y - FT) / (G - FT), 0, 1.4)), e = st * 0.09, k = K.tiefe(y + st / 2), rd = st * 0.36;
    let x = at3(-260 + r(0, 50), y); while (x < R.x1 + 60) {
      const w = st * 0.35 + r(46, 74) * k, y0 = y + r(-1, 1) * st * 0.03, h = st - e * 2, bw = w - e * 2, f = F[Math.floor(r(0, 6))];
      b.save(); b.translate(x, y0); b.transform(1, 0, (x - M) * 0.00055, 1, 0, 0);
      b.fillStyle = "rgba(170,105,90,.2)"; b.beginPath(); box(e, e + st * 0.06, bw, h, rd)(b); b.fill(); b.fillStyle = f; b.beginPath(); box(e, e, bw, h, rd)(b); b.fill();
      if (r() > 0.5) { b.beginPath(); b.moveTo(e + rd, e + st * 0.15); b.lineTo(e + bw * r(0.45, 0.8), e + st * 0.15); b.lineCap = "round"; b.lineWidth = Math.max(2, st * 0.07); b.strokeStyle = "rgba(255,248,226,.4)"; b.stroke(); }
      b.restore(); x += w;
    }
    y += st;
  }
  // die Kulisse deckt Steine über der hinteren Kante wieder ab (hof wird danach gemalt)
  const g = (x0, x1, w, a) => { b.fillStyle = `rgba(255,232,160,${a})`; b.beginPath(); b.moveTo(x0, FT); b.lineTo(x1, FT); b.lineTo(x1 + w, R.y1); b.lineTo(x0 + w * 0.8, R.y1); b.fill(); };
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(92,50,110,.55)"], [1, "rgba(92,50,110,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  g(M - 128, M + 128, 260, 0.3);
  for (const [dx, dy, a] of [[0, 2.5, 0.5], [0, 0, 0.95], [1.5, -1.5, 0.7]]) { b.save(); b.translate(dx, dy); K.fieldLines(b, a === 0.5 ? "rgba(140,80,80,.4)" : `rgba(255,253,243,${a})`, R); b.restore(); }
}

// ---------- Oma ----------
const KURBEL = [1364, -124], KR = 50, HAUT = "#f7bd92", KITTEL = "#3f74bd";
const glied = (c, l, w, f) => { for (const [q, h] of [[w + 11, INK], [w, f]]) { c.beginPath(); l.forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); strich(c, q, h); } };
/** Unterarm: am Ellenbogen kräftig, am Handgelenk schmal */
function unterarm(c, [ex, ey], [hx, hy], b1 = 20, b2 = 12) {
  const a = Math.atan2(hy - ey, hx - ex), l = Math.hypot(hx - ex, hy - ey);
  at(c, ex, ey, a, 1, () => { const p = k => { k.moveTo(0, -b1); k.bezierCurveTo(l * 0.4, -b1 - 2, l * 0.6, -b2, l, -b2); k.lineTo(l, b2); k.bezierCurveTo(l * 0.6, b2, l * 0.4, b1 + 3, 0, b1); k.arc(0, 0, b1, Math.PI / 2, -Math.PI / 2); k.closePath(); }; shape(c, p, HAUT, INK, 6); });
}
/** Puffärmel mit hellem Bündchen */
function aermel(c, x, y, a, s = 1) {
  at(c, x, y, a, s, () => { const p = k => { k.moveTo(-26, -22); k.bezierCurveTo(-4, -40, 32, -36, 44, -22); k.lineTo(44, 22); k.bezierCurveTo(28, 36, -8, 38, -26, 22); k.closePath(); }; shape(c, p, KITTEL, INK, 6); inside(c, p, () => { c.fillStyle = "#2f5a9c"; c.fillRect(-40, 12, 100, 30); c.fillStyle = "#fff3da"; for (const [u, v] of [[-10, -14], [12, -20], [26, -4], [2, 4]]) { c.beginPath(); c.arc(u, v, 4.5, 0, TAU); c.fill(); } }); shape(c, p, null, INK, 6); shape(c, box(38, -26, 13, 52, 6), "#fff3da", INK, 5); });
}
function rad(c, t, hx) { // Seilrolle mit Kurbel: die Leine liegt in Windungen auf der Trommel
  const [kx, ky] = KURBEL, dreh = (hx - M) * 0.03;
  shape(c, box(kx - 13, ky - 20, 104, 40, 8), "#8f5a4c", INK, 6); c.fillStyle = "#c98a6a"; c.fillRect(kx + 40, ky - 13, 44, 7);
  shape(c, ell(kx, ky, KR + 7), "#b9793a", INK, 6);
  for (const [q, f] of [[KR - 1, "#d8c4a6"], [KR - 11, "#fff0cf"]]) { c.beginPath(); c.arc(kx, ky, q, 0, TAU); strich(c, 13, INK); c.beginPath(); c.arc(kx, ky, q, 0, TAU); strich(c, 7, f); }
  shape(c, ell(kx, ky, KR - 17), "#e8b04a", INK, 5);
  // gebogene Pfeile: hier wird gekurbelt
  for (const a0 of [-1.5, 1.64]) { const q = KR + 26, a1 = a0 + 1.05, e = [kx + Math.cos(a1) * q, ky + Math.sin(a1) * q]; for (const [w, f] of [[15, INK], [6.5, "#ffe08a"]]) { c.beginPath(); c.arc(kx, ky, q, a0, a1); strich(c, w, f); } at(c, ...e, a1 + Math.PI / 2, 1, () => shape(c, poly([[-3, -13], [19, 0], [-3, 13]]), "#ffe08a", INK, 5)); }
  at(c, kx, ky, dreh, 1, () => { c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 3) * 27, Math.sin(i * TAU / 3) * 27); } strich(c, 6, "#a96a30"); });
}
function oma(c, t, u, hx) {
  const [kx, ky] = KURBEL, dreh = 0.95 + (hx - M + 62) * 0.03, gx = kx + Math.cos(dreh) * 34, gy = ky + Math.sin(dreh) * 34, sp = smooth((u - REIN) / 0.4) * (1 - smooth((u - LOS - 0.7) / 0.3)), jub = smooth((u - LOS) / 0.12) * (1 - smooth((u - LOS - 0.7) / 0.3)), X = 1540 - sp * 6, Y = -78 + jub * -8;
  // Oberkörper lehnt sich über das Fensterbrett
  const ki = k => { k.moveTo(1672, 46); k.bezierCurveTo(1676, -10, 1640, -40, 1590, -40); k.lineTo(1520, -36); k.bezierCurveTo(1474, -26, 1456, 14, 1470, 58); k.bezierCurveTo(1520, 78, 1610, 70, 1672, 46); k.closePath(); };
  c.save(); c.beginPath(); c.rect(1380, -330, 420, 376); c.clip(); shape(c, ki, KITTEL, INK, 7); inside(c, ki, () => { c.fillStyle = "#fff3da"; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(1464 + (i * 47) % 210, -30 + (i * 31) % 98, 5, 0, TAU); c.fill(); } c.fillStyle = "rgba(30,20,80,.28)"; c.beginPath(); c.ellipse(1550, 0, 88, 34, 0, 0, TAU); c.fill(); }); c.restore();
  rad(c, t, hx);
  at(c, X, Y, -0.13 - 0.05 * sp, 1.27, () => {
    shape(c, ell(6, -14, 71, 64), "#e6e1f0", INK, 5.5);
    const wi = [[-66, -28, -1.2], [-52, -58, -0.75], [-18, -75, -0.25], [22, -75, 0.2], [57, -56, 0.75], [73, -24, 1.2]];
    const kopf = k => { k.moveTo(-56, -14); k.bezierCurveTo(-54, -58, 46, -62, 56, -14); k.bezierCurveTo(64, 26, 40, 58, 0, 58); k.bezierCurveTo(-40, 58, -60, 28, -56, -14); k.closePath(); };
    shape(c, kopf, HAUT, INK, 5.5); inside(c, kopf, () => { const g = c.createRadialGradient(-14, -12, 46, -14, -12, 88); g.addColorStop(0, "rgba(214,122,92,0)"); g.addColorStop(1, "rgba(214,122,92,.85)"); c.fillStyle = g; c.fillRect(-70, -70, 140, 140); c.fillStyle = "rgba(255,96,90,.5)"; for (const x of [-40, 30]) { c.beginPath(); c.arc(x, 21, 13, 0, TAU); c.fill(); } });
    wi.forEach(([x, y, q], i) => at(c, x, y + (i % 2) * Math.sin(t * 7 + i) * 1.5, q, 1, () => { shape(c, box(-22, -13, 44, 26, 9), i % 2 ? "#ffd35a" : "#ff7f9b", INK, 4.5); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-14, -8, 28, 5); c.beginPath(); for (const d of [-8, 1, 10]) { c.moveTo(d, -1); c.lineTo(d, 8); } strich(c, 3, "rgba(20,20,60,.45)"); }));
    // zielendes Auge mit halbem Lid, das andere kneift zu
    const au = ell(-31, -8, 14, 14.5); shape(c, au, "#fff", null); inside(c, au, () => { c.fillStyle = "#2f8a52"; c.beginPath(); c.arc(-35, -3, 8.5, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(-36, -2, 5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-33, -5, 2.6, 0, TAU); c.fill(); c.fillStyle = "#eaa67c"; c.fillRect(-50, -26, 40, 14); }); shape(c, au, null, INK, 4.5); c.beginPath(); c.moveTo(-46, -11); c.quadraticCurveTo(-31, -15, -16, -11); strich(c, 5, INK);
    c.beginPath(); c.moveTo(11, -10); c.quadraticCurveTo(25, 2, 40, -11); strich(c, 6.5, INK); c.beginPath(); c.moveTo(44, -15); c.lineTo(50, -19); c.moveTo(45, -7); c.lineTo(52, -7); strich(c, 3.5, "#b5694f");
    c.beginPath(); c.moveTo(-49, -30); c.quadraticCurveTo(-32, -38, -16, -27); strich(c, 8, "#8e86ab"); c.beginPath(); c.moveTo(8, -24); c.quadraticCurveTo(24, -31, 42, -23); strich(c, 8, "#8e86ab");
    shape(c, k => { k.moveTo(-9, -4); k.bezierCurveTo(-25, 7, -28, 22, -11, 23); k.bezierCurveTo(0, 24, 6, 16, 1, 5); }, "#ffcba4", INK, 4.5);
    if (jub > 0.4) { shape(c, k => { k.moveTo(-32, 31); k.quadraticCurveTo(0, 38, 28, 28); k.quadraticCurveTo(18, 54, -4, 53); k.quadraticCurveTo(-26, 52, -32, 31); }, "#7c2340", INK, 5); c.fillStyle = "#fff"; c.fillRect(-14, 35, 20, 6); }
    else { c.beginPath(); c.moveTo(-30, 33); c.quadraticCurveTo(-4, 48, 27, 28); strich(c, 5.5, INK); c.beginPath(); c.moveTo(23, 25); c.quadraticCurveTo(30, 25, 32, 31); strich(c, 4, INK); }
  });
  // Fensterbank läuft vor ihr durch, der Blumenkasten hängt an zwei Haken darunter
  for (const x of [1512, 1632]) { c.beginPath(); c.moveTo(x, 52); c.lineTo(x, 116); strich(c, 13, INK); }
  geranien(c, 1572, 108, 158, 21, true, shape, INK);
  for (const x of [1512, 1632]) { c.beginPath(); c.moveTo(x, 54); c.lineTo(x, 120); strich(c, 5, "#8d97b5"); }
  shape(c, box(1438, 38, 268, 20, 4), "#f0d6c4", INK, 6); c.fillStyle = "#c79a96"; c.fillRect(1442, 50, 260, 5);
  // rechter Arm liegt auf der Bank, die Finger greifen über die Kante
  aermel(c, 1652, -4, 1.75, 0.86); unterarm(c, [1650, 26], [1556, 30], 18, 12);
  shape(c, ell(1541, 30, 20, 15), HAUT, INK, 5.5); for (const [x, l] of [[1553, 21], [1541, 25], [1529, 24], [1518, 17]]) glied(c, [[x, 33], [x - 2, 33 + l]], 9, HAUT);
  c.fillStyle = HAUT; c.beginPath(); c.ellipse(1543, 28, 16, 10, 0, 0, TAU); c.fill();
  // linker Arm kurbelt: Faust um den Griff
  c.beginPath(); c.moveTo(kx, ky); c.lineTo(gx, gy); strich(c, 20, INK); strich(c, 10, "#ffd87a"); shape(c, ell(kx, ky, 10), "#fff0c0", INK, 5);
  const S = [1484, 2], l1 = 62, l2 = 92, dx = gx - S[0], dy = gy + 8 - S[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 2), a = Math.atan2(dy, dx) - Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), E = [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1];
  unterarm(c, E, [gx, gy + 8], 19, 13); aermel(c, S[0], S[1], a, 0.95);
  glied(c, [[gx + 4, gy - 30], [gx + 2, gy + 14]], 13, "#d4553f"); // Holzgriff
  shape(c, ell(gx + 5, gy + 3, 19, 21), HAUT, INK, 5.5); for (const d of [-13, -3, 7, 16]) glied(c, [[gx + 6, gy + d], [gx - 11, gy + d + 1]], 8, HAUT);
  c.fillStyle = HAUT; c.beginPath(); c.ellipse(gx + 9, gy + 3, 12, 17, 0, 0, TAU); c.fill(); glied(c, [[gx + 14, gy - 12], [gx + 1, gy - 20]], 9, HAUT);
}

// ---------- Leine und kleine Wäsche ----------
const seilL = (hx, z) => { const s = clamp(z, 0, 1), b = [hx - 150, -146 + tief(z)]; return [[-30, -262], [mix(hx - 340, (b[0] - 30) / 2 + 60, s), mix(-150, (b[1] - 262) / 2 + 14, s)], b]; };
const seilR = (hx, z) => { const [x, y] = verz(z)([150, -118]), s = clamp(z, 0, 1), a = [hx + x, y - 28 + tief(z)], b = [KURBEL[0] - 8, KURBEL[1] - KR - 2]; return [a, [mix(hx + 350, (a[0] + b[0]) / 2, s), mix(-140, (a[1] + b[1]) / 2 + 8, s)], b]; };
const seilY = (hx, x, z) => { const s = seilL(hx, z), k = clamp((x - s[0][0]) / (s[2][0] - s[0][0]), 0, 1); let u = k; for (let i = 0; i < 6; i++) u += (x - qu(...s, u)[0]) / (s[2][0] - s[0][0]); return qu(...s, u)[1]; };
const klammer = (c, x, y, r, col = "#e9a04c", s = 1) => at(c, x, y, r, s, () => { shape(c, k => { k.moveTo(-10, -22); k.lineTo(10, -22); k.lineTo(7, 4); k.lineTo(10, 28); k.lineTo(2, 28); k.lineTo(0, 10); k.lineTo(-2, 28); k.lineTo(-10, 28); k.lineTo(-7, 4); k.closePath(); }, col, INK, 5); c.beginPath(); c.moveTo(-8, 1); c.lineTo(8, 1); strich(c, 5, "#8d97b5"); });
function spatz(c, x, y, s, dir, zu, r = 0, bang = 0) {
  at(c, x, y, r, s * dir, () => {
    for (const q of [-7, 8]) for (const [w, f] of [[10, INK], [4.5, "#ff9a3c"]]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q + 1, 15); c.moveTo(q - 7, 17); c.lineTo(q + 1, 14); c.lineTo(q + 11, 17); strich(c, w, f); }
    shape(c, k => { k.moveTo(-20, -8); k.lineTo(-52, -20); k.lineTo(-46, -2); k.closePath(); }, "#7c4a34", INK, 5);
    shape(c, ell(0, -18, 27, 23), "#c98a58", INK, 5); shape(c, ell(8, -10, 16, 13), "#ffe6bd", null); shape(c, ell(-10, -17, 15, 10, 0.35), "#7c4a34", INK, 4);
    shape(c, ell(14, -42, 20, 18), "#a8623f", INK, 5); c.fillStyle = "#ffe6bd"; c.beginPath(); c.ellipse(21, -36, 11, 9, 0, 0, TAU); c.fill();
    shape(c, poly([[31, -46], [47, -39], [31, -33]]), "#ffb52e", INK, 4); if (zu) { c.beginPath(); c.arc(20, -45, 5, 0.1, Math.PI - 0.1); strich(c, 4, INK); } else { c.fillStyle = "#fff"; c.beginPath(); c.arc(20, -46, 6.5 + 3 * bang, 0, TAU); c.fill(); if (bang) strich(c, 3, INK); c.fillStyle = INK; c.beginPath(); c.arc(22, -46, 4 - bang * 0.6, 0, TAU); c.fill(); }
  }, s);
}
function socke(c, x, y, w, col, t, bang) { // Ursprung = Leine; am Bündchen geklammert, der Spatz schaut frei heraus
  at(c, x, y, w, 1.14, () => {
    const a = Math.sin(t * 1.6) * 1.5 - (bang ? 7 : 0);
    shape(c, ell(1, -10 + a, 24, 25), "#8a4a34", INK, 5); c.fillStyle = "#ffe6bd"; c.beginPath(); c.ellipse(1, -3 + a, 18, 15, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-3, -34 + a); c.lineTo(-6, -43 + a); c.moveTo(3, -34 + a); c.lineTo(5, -44 + a); strich(c, 4.5, INK);
    for (const s of [-1, 1]) { if (bang) { shape(c, ell(1 + s * 10, -13 + a, 9, 10), "#fff", INK, 3.5); c.fillStyle = INK; c.beginPath(); c.arc(4 + s * 10, -12 + a, 4.2, 0, TAU); c.fill(); } else { c.beginPath(); c.arc(1 + s * 10, -12 + a, 5, 0.1, Math.PI - 0.1); strich(c, 4, INK); } }
    shape(c, poly([[-6, -4 + a], [8, -4 + a], [1, 6 + a]]), "#ffb52e", INK, 3.5);
    const p = k => { k.moveTo(-30, 12); k.lineTo(32, 12); k.lineTo(26, 74); k.bezierCurveTo(26, 92, 50, 92, 62, 104); k.bezierCurveTo(74, 124, 56, 138, 34, 134); k.bezierCurveTo(4, 130, -26, 120, -24, 88); k.closePath(); };
    shape(c, p, "#fff0d2", INK, 5.5); inside(c, p, () => { c.fillStyle = col; for (let i = 0; i < 6; i++) c.fillRect(-40, 34 + i * 22, 130, 11); c.fillStyle = "rgba(90,30,70,.2)"; c.fillRect(-40, 4, 24, 150); }); shape(c, p, null, INK, 5.5);
    shape(c, box(-41, 2, 84, 19, 8), col, INK, 5.5); klammer(c, -34, 6, -0.04, "#f2c14e", 0.7); klammer(c, 36, 6, 0.04, "#f2c14e", 0.7);
  });
}
function laken(c, x0, x1, hx, t, z, los) { // los: die rechte Klammer ist abgesprungen, der Zipfel klappt herunter
  const y0 = seilY(hx, x0, z), y1 = seilY(hx, x1, z) + los * 44, w = Math.sin(t * 1.3) * 7 - 12 * clamp(z, 0, 1), U = 62, p = k => { k.moveTo(x0, y0); k.quadraticCurveTo(mix(x0, x1, 0.6), mix(Math.max(y0, y1) + 14, y0 + 12, los), x1, y1); k.bezierCurveTo(x1 + 5, -60, x1 - 6 + w, 0, x1 + 4 + w, U); const n = 4; for (let i = 1; i <= n; i++) { const X = mix(x1, x0, i / n) + 4 + w; k.quadraticCurveTo(X + (x1 - x0) / n / 2, U + (i % 2 ? 13 : -5), X, U); } k.bezierCurveTo(x0 - 6 + w, 0, x0 + 5, -60, x0, y0); k.closePath(); };
  glow(c, (x0 + x1) / 2, -50, 190, "255,214,150", 0.28);
  shape(c, p, lin(c, -160, 70, [[0, "#8fb9cf"], [0.5, "#b9d6da"], [1, "#86a9c8"]]), INK, 6);
  inside(c, p, () => { glow(c, x0 + 80, -76, 100, "255,236,170", 0.95); c.beginPath(); c.arc(x0 + 80, -76, 36, 0, TAU); c.fillStyle = "#fffde8"; c.fill(); for (const [k, b] of [[0.34, 13], [0.62, 18], [0.88, 12]]) { const X = mix(x0, x1, k); c.fillStyle = "rgba(70,90,150,.2)"; c.beginPath(); c.moveTo(X, -170); c.quadraticCurveTo(X + 13 + w, -50, X + w - b, 90); c.lineTo(X + w + b, 90); c.quadraticCurveTo(X + 20 + w, -50, X, -170); c.fill(); } }); shape(c, p, null, INK, 6);
  klammer(c, x0 + 12, y0 + 3, -0.06, "#e85c4a", 0.85); if (los < 0.05) klammer(c, x1 - 12, y1 + 4, 0.05, "#e85c4a", 0.85); else klammer(c, x0 + 108, seilY(hx, x0 + 108, z) + 6, 0.1, "#e85c4a", 0.85);
}

// ---------- Die Hose ----------
// Ruheform dicht abgetastet; alles darauf (Punkte, Falten, Spitze) läuft durch dieselbe Verzerrung wie zäher Gummistoff
const R0 = 31, RW = 300;
const verz = z => ([x, y]) => { const dx = x - FASS[0], dy = y - FASS[1], d = Math.max(0, Math.hypot(dx * 0.9, dy) - R0), f = d < RW ? (1 - d / RW) ** 1.95 : 0, eng = z > 0 && d > 0 ? 1 + 0.3 * f * f * z : 1; const o = mix(0.3, 1, smooth((y + 112) / 130)); return [x + z * D * f * o, FASS[1] + dy * eng + z * 14 * f]; };
const bz = (l, a, b, c, d, n = 26) => { for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u, f = k => v ** 3 * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u ** 3 * d[k]; l.push([f(0), f(1)]); } return l; };
const SAUM = 190;
const RUHE = (() => { const l = [[-172, -112]]; bz(l, [-172, -112], [-60, -100], [60, -100], [172, -112]); bz(l, [172, -112], [226, -60], [236, 10], [232, 72], 34); bz(l, [232, 72], [236, 130], [232, 160], [206, SAUM], 30); bz(l, [206, SAUM], [170, SAUM + 10], [90, SAUM + 10], [52, SAUM]); bz(l, [52, SAUM], [34, 170], [22, 140], [0, 122]); bz(l, [0, 122], [-22, 140], [-34, 170], [-52, SAUM]); bz(l, [-52, SAUM], [-90, SAUM + 10], [-170, SAUM + 10], [-206, SAUM]); bz(l, [-206, SAUM], [-250, 150], [-248, -20], [-172, -112], 40); return l; })();
const zieh = (c, l, v) => l.forEach((p, i) => c[i ? "lineTo" : "moveTo"](...v(p)));
const kurve = (a, b, d, e) => bz([a], a, b, d, e, 18);
const TUPF = [[-188, -34], [-118, -66], [-36, -58], [48, -66], [122, -54], [-158, 34], [-80, 8], [2, 12], [82, 4], [-200, 104], [-112, 82], [-30, 78], [54, 78], [-160, 156], [-78, 148], [84, 150], [160, 146], [128, 74], [168, -4]];
function hose(c, t, z) {
  const u = uhr(t), fl = u > LOS && u < LOS + 1.3 ? (1 - (u - LOS) / 1.3) * 13 : 0, v0 = verz(z), v = p => { const q = v0(p), k = smooth((p[1] - 60) / 130) * fl; return [q[0] + Math.sin(u * 26 + p[1] * 0.03) * k, q[1] + Math.sin(u * 30 + p[0] * 0.035) * k]; }, beule = u < LOS + 0.09 ? 74 * smooth(z * 2.6) : 0, [bgx, bgy] = v(FASS);
  // gespannte Kanten: gerade vom Bund und vom Saum an die Beule, wie bei einer Schleuder
  const T = v([186, -84]), B = v([190, SAUM + 4]), tang = (p, s) => { const a = Math.atan2(p[1] - bgy, p[0] - bgx), d = Math.hypot(p[0] - bgx, p[1] - bgy), q = Math.acos(Math.min(1, beule / d)); return [bgx + Math.cos(a - s * q) * beule, bgy + Math.sin(a - s * q) * beule]; };
  const hx = hoseX(t), w = Math.sin(t * 1.7) * 0.012;
  at(c, hx, tief(z), w * (1 - Math.abs(z)), 1, () => {
    const form = k => { zieh(k, RUHE, v); k.closePath(); if (beule > 1) { k.moveTo(bgx + beule, bgy); k.arc(bgx, bgy, beule, 0, TAU); k.closePath(); k.moveTo(...T); k.lineTo(...tang(T, -1)); k.lineTo(...tang(B, 1)); k.lineTo(...B); k.closePath(); } };
    // Spitze an den Beinen liegt hinter dem Saum
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const [x, y] = v([s * mix(62, 198, i / 6), SAUM + 14]); shape(c, ell(x, y, 15, 17), "#fff", INK, 5); c.fillStyle = "#e8879a"; c.beginPath(); c.arc(x, y + 5, 4, 0, TAU); c.fill(); }
    shape(c, form, null, INK, 17); shape(c, form, "#fffefa", null);
    inside(c, form, () => {
      // Schattenseite: innen an den Beinen, unten und am Zugkegel
      c.fillStyle = "#e3d8ee"; c.beginPath(); zieh(c, kurve([-250, -40], [-216, 60], [-226, 130], [-190, 210]), v); zieh(c, [[-280, 230], [-300, -40]], p => p); c.fill();
      c.beginPath(); zieh(c, [...kurve([-52, 210], [-44, 170], [-34, 150], [0, 112]), ...kurve([0, 112], [30, 140], [70, 170], [80, 214])], v); c.fill();
      c.beginPath(); zieh(c, [...kurve([FASS[0] + 20, 90], [180, 104], [150, 150], [130, 214]), [240, 214], [250, 90]], v); c.fill();
      for (const [x, y] of TUPF) { const nah = Math.hypot(x - FASS[0], y - FASS[1]) < 100 ? 1 - smooth(z * 1.6) : 1, r = 25 * nah; if (r < 1) continue; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, q = v([x + Math.cos(a) * r, y + Math.sin(a) * r]); c[i ? "lineTo" : "moveTo"](...q); } c.closePath(); c.fillStyle = "#ee3d47"; c.fill(); }
      // Faltenkeile: breit am Ball, spitz auslaufend, alle strahlenförmig aus der Mulde
      const s = smooth(z * 1.4); c.save(); c.globalCompositeOperation = "multiply";
      if (s > 0.02 && beule > 20) for (const [ax, ay, br, k] of [[60, -64, 13, 0.97], [150, -84, 11, 0.9], [-30, -10, 14, 0.93], [-14, 62, 12, 0.96], [6, 116, 14, 0.94], [80, 188, 13, 0.95], [150, 192, 11, 0.86]]) {
        const [px, py] = v([ax, ay]), g = Math.atan2(py - bgy, px - bgx), l = (Math.hypot(px - bgx, py - bgy) * k - 52) * s, bg = ay < 40 ? 9 : -9;
        at(c, bgx, bgy, g, 1, () => { c.beginPath(); c.moveTo(50, -br * 0.62); c.bezierCurveTo(50 + l * 0.25, -br, 50 + l * 0.6, -br * 0.4 + bg, 50 + l, 0); c.bezierCurveTo(50 + l * 0.6, br * 0.35 + bg, 50 + l * 0.25, br * 0.8, 50, br * 0.62); c.closePath(); c.fillStyle = "#cdbbe6"; c.fill(); });
      }
      c.restore();
      if (beule > 1) { // Mulde: Schattenrand außen, darin tiefes Lila mit dunkler Kontur
        c.fillStyle = "#dccfec"; c.beginPath(); c.arc(bgx, bgy, beule + 6, -0.9, 1.7); c.arc(bgx - 12, bgy - 11, beule, 1.5, -0.7, true); c.fill();
        const q = beule * 0.78; shape(c, ell(bgx, bgy, q), lin(c, bgy - q, bgy + q, [[0, "#4b2c7c"], [1, "#9a74cf"]]), INK, 6 * Math.min(1, beule / 40));
      }
      c.beginPath(); zieh(c, kurve([0, -86], [6, -20], [6, 60], [0, 122]), v); strich(c, 4.5, "#a99bc4"); c.setLineDash([9, 8]); c.beginPath(); zieh(c, kurve([10, -86], [16, -20], [16, 60], [8, 122]), v); strich(c, 3, "#c4b8d8"); c.setLineDash([]);
      for (const s2 of [-1, 1]) { c.beginPath(); zieh(c, kurve([s2 * 30, SAUM - 22], [s2 * 90, SAUM - 9], [s2 * 170, SAUM - 9], [s2 * 250, SAUM - 26]), v); strich(c, 5, "#e8879a"); }
    });
    // Spitzenbund mit Gummizug
    for (let i = 0; i < 14; i++) { const x = mix(-172, 172, i / 13), [a, b] = v([x, -126 + 20 * (1 - (x / 172) ** 2)]); shape(c, ell(a, b, 16, 15), "#fff", INK, 5); c.fillStyle = "#e8879a"; c.beginPath(); c.arc(a, b - 5, 3.6, 0, TAU); c.fill(); }
    const bund = k => { zieh(k, [...kurve([-176, -122], [-60, -95], [60, -95], [176, -122]), ...kurve([176, -122], [190, -120], [198, -86], [188, -80]), ...kurve([188, -80], [60, -54], [-60, -54], [-188, -80]), ...kurve([-188, -80], [-198, -86], [-190, -120], [-176, -122])], v); k.closePath(); };
    shape(c, bund, "#ffb3bf", INK, 7); inside(c, bund, () => { c.beginPath(); for (let i = -14; i <= 14; i++) { zieh(c, [[i * 13, -94 - i * i * 0.1], [i * 13 + 1, -68 - i * i * 0.08]], v); } strich(c, 4, "#e8879a"); });
    // Schleife
    const [bx, by] = v([0, -80]); for (const s of [-1, 1]) shape(c, k => { k.moveTo(bx, by); k.bezierCurveTo(bx + s * 18, by - 26, bx + s * 46, by - 22, bx + s * 40, by + 2); k.bezierCurveTo(bx + s * 40, by + 22, bx + s * 16, by + 16, bx, by); }, "#ee3d47", INK, 5); shape(c, ell(bx, by, 9), "#ff7f86", INK, 5);
  });
  const zz = clamp(z, -0.3, 1), [kx, ky] = v0([150, -118]); return [[hx - 150, -126 + tief(z), -0.08 - zz * 0.16], [hx + kx, ky - 8 + tief(z), 0.08 + zz * 0.2]];
}
function hosenschatten(c, t, z) {
  const hx = hoseX(t), v = verz(z); c.fillStyle = "rgba(110,60,110,.15)"; c.beginPath(); RUHE.forEach((p, i) => { const [x, y] = v(p), Y = 446 + (y > 60 ? 60 + (y - 60) * 1.3 : y) * 0.56; c[i ? "lineTo" : "moveTo"](hx + x * 0.92 + 70 + y * 0.32, Y); }); c.closePath(); c.fill();
}

// ---------- Zeichen der Regel ----------
/** Flugspur zurück ins Tor: schlankes Band ab dem Ball, Tempostriche und verblassende Bälle */
function flugspur(c, [a, k, b], u1, t) {
  const N = 48, o = [], q = [], uu = i => mix(0.105, u1 * 0.955, i / N), wi = u => { const p = qu(a, k, b, u), n = qu(a, k, b, u + 0.01); return [...p, Math.atan2(n[1] - p[1], n[0] - p[0])]; };
  for (let i = 0; i <= N; i++) { const [x, y, g] = wi(uu(i)), d = mix(2.5, 8.5, i / N); o.push([x + Math.sin(g) * d, y - Math.cos(g) * d]); q.push([x - Math.sin(g) * d, y + Math.cos(g) * d]); }
  const [ex, ey, g] = wi(uu(N)), C = Math.cos(g), S = Math.sin(g), w = (x, y) => [ex + x * C - y * S, ey + x * S + y * C], form = poly([...o, w(-8, -27), w(44, 0), w(-8, 27), ...q.reverse()]);
  // Tempostriche neben der Bahn
  for (const [u0, l, d] of [[0.3, 0.09, -30], [0.36, 0.1, 30], [0.53, 0.09, -36], [0.6, 0.1, 34], [0.76, 0.07, -36], [0.8, 0.07, 32]]) if (u0 + l < u1) for (const [br, f] of [[13, INK], [5.5, "#fffbe6"]]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const [x, y, h] = wi(u0 + l * i / 8); c[i ? "lineTo" : "moveTo"](x - Math.sin(h) * d, y + Math.cos(h) * d); } strich(c, br, f); }
  shape(c, form, "#ffc933", INK, 11); shape(c, form, linX(c, TOR[0], a[0], [[0, "#ffb81f"], [1, "#ffe98a"]]), null);
  for (const [u, al, r] of [[0.4, 0.12, 28], [0.62, 0.45, 26], [0.82, 0.74, 24]]) if (u < u1 && uhr(t) > VOLL && uhr(t) < LOS) { const [x, y] = wi(u); c.save(); shape(c, ell(x, y, r + 3), "#fff", INK, 5); K.drawBall(c, "klassik", x, y, r, -u * 9, 1, null, { t }); shape(c, ell(x, y, r + 1), `rgba(255,240,205,${al})`, null); c.restore(); }
}

export default {
  name: "Omas Riesenunterhose", satz: "Der Ball fliegt in die Unterhose, der Gummi dehnt sich und schnippt ihn zurück.",
  zeit: 2,
  arena: {
    bg(b, R) { b.lineJoin = b.lineCap = "round"; pflaster(b, R); hof(b, R); b.fillStyle = INK; b.fillRect(R.x0, FT - 2, R.x1 - R.x0, 5); },
    mid(c, s) {
      const t = s.t, u = uhr(t), hx = hoseX(t); c.save(); c.lineJoin = c.lineCap = "round";
      const z = zug(u), zz = clamp(z, -0.3, 1), los = smooth((u - VOLL + 0.25) / 0.2) * (1 - smooth((u - 3.7) / 0.4)); hosenschatten(c, t, z);
      for (const [q, w] of [[12, INK], [5, "#fff0cf"]]) { c.beginPath(); const a = seilL(hx, zz); c.moveTo(...a[0]); c.quadraticCurveTo(...a[1], ...a[2]); strich(c, q, w); }
      const L = hx - M + 62; laken(c, 200 + L, 382 + L, hx, t, zz, los);
      const sx = 492 + L; socke(c, sx, seilY(hx, sx, zz), 0.04 + Math.sin(t * 1.5) * 0.04 + clamp(z, -0.3, 1) * 0.13, "#ee6a3c", t, u > REIN + 0.2 && u < LOS + 0.6);
      // zwei Klammern springen beim Ruck ab
      const f = (u - VOLL + 0.2) / 1.7; if (f > 0 && f < 1) for (const [x, vx, h, r, col] of [[398, 10, 74, 5.4, "#e85c4a"], [1086, 34, 60, 2.7, "#3a9a6a"]]) { const X = x + L + vx * f, y0 = x > M ? -144 : seilY(hx, x + L, 1), Y = y0 - h * 4 * f * (1 - f) + 260 * f * f * f * f; klammer(c, X, Y, r * f, col, 1); if (x < M && f < 0.62) for (const d of [-1, 1]) for (const [w, fa] of [[11, INK], [4.5, "#fff0cf"]]) { c.beginPath(); c.moveTo(x + L + d * 13, y0 - 13); c.lineTo(x + L + d * 19, y0 - 25); strich(c, w, fa); } }
      c.restore();
    },
  },
  lage(t) {
    const u = uhr(t), z = zug(u), g = griff(t, z); let b;
    if (u < 0.12) b = FUSS; else if (u < REIN) b = qu(...hin(t), (u - 0.12) / (REIN - 0.12)); else if (u < LOS) b = g;
    else if (u < ZURUECK) b = qu(...rueck(t), (u - LOS) / (ZURUECK - LOS)); else { const k = smooth((u - ZURUECK) / 1.3); b = [mix(TOR[0], FUSS[0], k), mix(TOR[1], FUSS[1], k) - Math.abs(Math.sin(k * 6.3)) * 70 * (1 - k) + 40 * k * (1 - k)]; }
    return { p: [{ x: 462, dir: 1, kick: u > 0.02 && u < 1.0 ? 0.75 : 0, mood: u > VOLL && u < 3.6 ? "sad" : "" }, { x: 1262, h: u > LOS && u < LOS + 0.5 ? Math.sin((u - LOS) * TAU) * 60 : 0, dir: -1, mood: u > 0.9 && u < 3.8 ? "happy" : "" }], b: { x: b[0], y: b[1], a: u > REIN && u < LOS ? 0.4 : u * 5 } };
  },
  hinten(c, s) {
    const t = s.t, u = uhr(t), z = zug(u), hx = hoseX(t), zz = clamp(z, -0.3, 1); c.save(); c.lineJoin = c.lineCap = "round";
    if (u > REIN && u < ZURUECK) { c.save(); c.globalAlpha *= 1 - smooth((u - LOS) / 0.4); const h = hin(t); for (let i = 0; i < 15; i++) { const [x, y] = qu(...h, 0.06 + i * 0.058); shape(c, ell(x, y, 6 + i * 0.2), "#fffdf3", "#4a2c55", 3.5); } c.restore(); }
    const a = seilR(hx, zz); for (const [q, w] of [[12, INK], [5, "#fff0cf"]]) { c.beginPath(); c.moveTo(hx - 150, -146 + tief(z)); c.quadraticCurveTo(hx, -128 + tief(z) * 1.6, ...a[0]); c.quadraticCurveTo(...a[1], ...a[2]); strich(c, q, w); }
    oma(c, t, u, hx);
    const kl = hose(c, t, z); kl.forEach(([x, y, r], i) => klammer(c, x, y, r, "#f2a63c", 1.5));
    const [sx, sy] = qu(...a, 0.72), sr = 0.05 * Math.sin(t * 1.1); klammer(c, sx - 62, sy + 16, 0.06, "#3a9a6a", 0.95); spatz(c, sx, sy - 21, 1.05, -1, false, sr, z > 0.5 ? 1 : 0);
    c.restore();
  },
  vorn(c, s) {
    const t = s.t, u = uhr(t), z = zug(u), A = s.p?.[0]; c.save(); c.lineJoin = c.lineCap = "round";
    if (z > 0.02 && u < LOS) { // der Ball sitzt in der Mulde, unten legt sich der Stoff wie eine Tasche über ihn
      const [x, y] = griff(t, z), k = smooth(z * 1.5), q = 24 + 17 * k, m = 58 * k; K.drawBall(c, "klassik", x, y - 3 * k, q, 0.4, 1, null, { t });
      if (k > 0.3) { const f = p => { p.arc(x, y, m, 0.32, Math.PI - 0.32); p.quadraticCurveTo(x, y + m * 0.9, x + m * Math.cos(0.32), y + m * Math.sin(0.32)); p.closePath(); }; shape(c, f, "#efe6f8", INK, 5.5); }
    }
    if (u > VOLL - 0.2 && u < ZURUECK) { const k = smooth((u - VOLL + 0.2) / 0.3); c.save(); c.globalAlpha *= k * (1 - smooth((u - LOS) / 0.28)); flugspur(c, rueck(t), mix(0.4, 1, k), t); c.restore(); }
    c.restore();
    if (A && u > VOLL && u < ZURUECK + 0.3) { const k = K.back((u - VOLL) / 0.2); for (const [dx, dy, r, q] of [[-76, -52, -0.9, 13], [-90, -8, -1.3, 11], [72, -70, 0.75, 13]]) at(c, A.x + dx, A.y + dy, r, k, () => shape(c, f => { f.moveTo(0, -q * 1.9); f.bezierCurveTo(q * 1.2, 0, q, q * 1.2, 0, q * 1.2); f.bezierCurveTo(-q, q * 1.2, -q * 1.2, 0, 0, -q * 1.9); }, "#8fdcff", INK, 5)); }
  },
};
