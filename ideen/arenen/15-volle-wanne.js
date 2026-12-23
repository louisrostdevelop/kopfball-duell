// Volle Wanne: Das Feld ist der Boden einer riesigen Emaillewanne. Das Wasser steigt bis zur Latte und trägt Ball und
// Köpfe nach oben. Dann zieht der Waschbär den Stöpsel, ein Strudel, und alles plumpst auf den Wannenboden.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, at3, box, clamp, ell, glow, inside, layer, blit, lin, linX, mix, poly, rng, shape, smooth, strich, tiefe } = K;

// ---------- Ablauf: steigen, ziehen, ablaufen, Pause ----------
const PER = 8, OBEN = 396, LEER = 652, AB = 5.75;                 // Runde, höchster und tiefster Stand (vordere Kante), Ablauf
const uhr = t => (((t + 3.2) % PER) + PER) % PER;
const stand = t => { const u = uhr(t); if (u >= AB) return u < 7 ? mix(OBEN + 46, LEER, clamp((u - AB) / 0.7, 0, 1) ** 1.8) : mix(LEER, 604, smooth(u - 7)); return mix(604, OBEN, smooth(u / 4.2)) + 46 * smooth((u - 4.5) / 0.7); };
const zieh = t => { const u = uhr(t); return smooth((u - 4.5) / 1.3) * (1 - smooth((u - 6.6) / 0.9)); };       // Kraft an der Kette
const offen = t => { const u = uhr(t); return smooth((u - AB + 0.1) / 0.25) * (1 - smooth((u - 6.9) / 0.6)); };  // Stöpsel ist draußen
const hinter = v => FT - (LEER - v) * 0.15;                        // Wasserlinie an der Wannenwand
const welle = (x, t, v) => v + (Math.sin(x / 74 + t * 2.1) * 5 + Math.sin(x / 31 - t * 1.6) * 2) * clamp((LEER - v) / 90, 0, 1) + 9 * Math.exp(-(((x - BX) / 58) ** 2)) * clamp((LEER - v) / 90, 0, 1);   // mit Delle unter dem Ball

const BX = 676, KX = 440, NX = 1216, EX = 1642;                     // Ball, beide Köpfe, Pegel an der Wannenwand

// ---------- Farben ----------
const MESSING = ["#ffe08a", "#e3a63a", "#a5661f"], CREME = "#fff6e2", ROSA = "#ffc4da";

// ---------- Kulisse ----------
const PX = M, PY = 628;                                            // Abfluss in der Bodenmitte
const randY = x => 150 - 175 * Math.min(1.3, Math.abs(x - M) / 900) ** 3;
const kante = (R, dy, flach = 1) => d => { for (let x = R.x0 - 20; x <= R.x1 + 20; x += 16) { const y = 150 + (randY(x) - 150) * flach + dy; if (x === R.x0 - 20) d.moveTo(x, y); else d.lineTo(x, y); } };
const bisUnten = (R, dy, y) => d => { kante(R, dy)(d); d.lineTo(R.x1 + 20, y); d.lineTo(R.x0 - 20, y); d.closePath(); };

function kacheln(b, R) {
  const w = R.x1 - R.x0, S = 92, r = rng(23);
  b.fillStyle = "#0f5f75"; b.fillRect(R.x0, R.y0, w, FT - R.y0);
  for (let j = 0, y = 196; y > R.y0 - S; y -= S, j++) for (let x = M - S / 2 - 14 * S; x < R.x1; x += S) {
    const v = r();
    b.fillStyle = v > 0.8 ? "#2ba3a8" : v > 0.45 ? "#1f8e9a" : "#1b8391"; b.beginPath(); box(x + 3, y + 3, S - 6, S - 6, 9)(b); b.fill();
    b.fillStyle = "rgba(190,255,245,.2)"; b.beginPath(); box(x + 9, y + 8, S - 18, 7, 4)(b); b.fill();
    b.fillStyle = "rgba(0,40,70,.16)"; b.beginPath(); box(x + 6, y + S - 17, S - 12, 11, 5)(b); b.fill();
  }
  // Bordüre: kleine Wellen-Kacheln auf Höhe der Lampe
  b.fillStyle = "#0b4a60"; b.fillRect(R.x0, 7, w, 34); b.fillStyle = "#ffd9a0"; b.fillRect(R.x0, 10, w, 28);
  b.beginPath(); for (let x = M - 1200; x < R.x1; x += 46) { b.moveTo(x, 32); b.quadraticCurveTo(x + 12, 8, x + 26, 18); b.quadraticCurveTo(x + 30, 27, x + 21, 26); } strich(b, 5, "#e2765e");
}
const FX = 1046, FY = -44;
function fenster(b) {
  shape(b, ell(FX, FY, 142), "#fff1d2", INK, 6); b.fillStyle = "rgba(190,120,80,.35)"; b.beginPath(); b.arc(FX, FY, 142, 0.25, 2.9); b.arc(FX, FY, 124, 2.9, 0.25, true); b.fill();
  shape(b, ell(FX, FY, 112), "#334b9c", INK, 6);
  inside(b, ell(FX, FY, 109), () => {
    b.fillStyle = lin(b, FY - 110, FY + 110, [[0, "#263680"], [0.6, "#5a62bb"], [1, "#a77fc4"]]); b.fillRect(FX - 120, FY - 120, 240, 240);
    glow(b, FX + 46, FY - 44, 90, "255,240,200", 0.6); b.fillStyle = "#fff3cf"; b.beginPath(); b.arc(FX + 46, FY - 44, 25, 0, TAU); b.fill();
    b.fillStyle = "#28306f"; b.beginPath(); b.moveTo(FX - 120, FY + 74); for (const [x, y] of [[-90, 48], [-60, 70], [-30, 40], [6, 66], [40, 46], [80, 72], [120, 54], [120, 120], [-120, 120]]) b.lineTo(FX + x, FY + y); b.fill();
    // beschlagen, mit Finger hineingemalter Ball mit Gesicht
    b.fillStyle = "rgba(224,244,255,.38)"; b.fillRect(FX - 120, FY - 120, 240, 240);
    b.fillStyle = "rgba(255,255,255,.22)"; b.beginPath(); poly([[FX + 10, FY - 120], [FX + 46, FY - 120], [FX - 60, FY + 120], [FX - 96, FY + 120]])(b); b.fill();
  });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.39; shape(b, ell(FX + Math.cos(a) * 128, FY + Math.sin(a) * 128, 6), MESSING[1], INK, 3); }
}
/** Mit dem Finger auf die Scheibe gemalt: der Ball schaut zu, was in der Wanne passiert */
function scheibe(c, k) {
  const x = FX - 26, y = FY + 6; c.beginPath(); c.arc(x, y, 46, 0, TAU);
  for (const d of [-16, 16]) { c.moveTo(x + d, y - 20 - k * 5); c.lineTo(x + d, y - 6); }
  if (k > 0.4) { c.moveTo(x + 11, y + 20); c.ellipse(x, y + 20, 11, 13, 0, 0, TAU); } else { c.moveTo(x - 22, y + 10); c.quadraticCurveTo(x, y + 36, x + 22, y + 10); }
  strich(c, 8, "rgba(42,50,120,.8)");
  c.beginPath(); for (const [q, w, l] of [[-28, 42, 26], [18, 46, 38]]) { c.moveTo(x + q, y + w); c.lineTo(x + q, y + w + l); } strich(c, 5, "rgba(42,50,120,.55)");
}
function lampe(b) {
  const x = 690, y = -62;
  glow(b, x, y - 20, 640, "255,186,96", 0.6); glow(b, x, y - 20, 380, "255,200,120", 0.5); glow(b, x, y - 20, 170, "255,232,170", 0.7);
  shape(b, box(x - 24, y + 56, 48, 26, 10), MESSING[1], INK, 5); K.rohr(b, c => { c.moveTo(x, y + 60); c.lineTo(x, y + 36); }, 12, MESSING[1]);
  shape(b, ell(x, y - 18, 52), lin(b, y - 70, y + 36, [[0, "#fffbe2"], [1, "#ffd27a"]]), INK, 6); shape(b, box(x - 32, y + 26, 64, 16, 7), MESSING[0], INK, 5);
  b.fillStyle = "#fff"; b.beginPath(); b.ellipse(x - 20, y - 38, 10, 16, 0.6, 0, TAU); b.fill();
}
/** Regal rechts: Flaschen, Seife, Zahnputzbecher */
function regal(b, R) {
  const y = -58;
  b.fillStyle = "rgba(0,40,60,.28)"; b.fillRect(1596, y + 18, R.x1, 20);
  shape(b, box(1586, y, R.x1 - 1540, 20, 6), CREME, INK, 5);
  shape(b, box(1606, y - 96, 58, 96, 14), "#ff7d6b", INK, 5); shape(b, box(1620, y - 124, 30, 28, 5), CREME, INK, 5); b.fillStyle = "rgba(255,255,255,.45)"; b.beginPath(); box(1614, y - 86, 9, 70, 4)(b); b.fill(); shape(b, ell(1637, y - 44, 15), CREME, null);
  shape(b, box(1682, y - 66, 60, 66, 10), "#ffd45e", INK, 5); b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); box(1690, y - 58, 8, 48, 4)(b); b.fill();
  // Handtuch an der Stange
  K.rohr(b, c => { c.moveTo(1612, 58); c.lineTo(R.x1 + 10, 58); }, 9, MESSING[1]);
  const p = c => { c.moveTo(1634, 56); c.lineTo(1744, 56); c.quadraticCurveTo(1750, 130, 1742, 210); c.lineTo(1636, 210); c.quadraticCurveTo(1628, 130, 1634, 56); c.closePath(); };
  shape(b, p, "#fff0dc", INK, 5); inside(b, p, () => { b.fillStyle = "#ff8b78"; for (const yy of [76, 116, 156]) b.fillRect(1620, yy, 140, 20); b.fillStyle = "rgba(120,40,70,.16)"; b.fillRect(1716, 50, 40, 170); });
}
/** Hintere Wannenwand; ein einziger Schaumrand zeigt, wie hoch das Wasser schon stand */
function wanne(b, R) {
  b.fillStyle = "rgba(0,40,66,.4)"; b.beginPath(); bisUnten(R, -36, FT)(b); b.fill();
  const p = bisUnten(R, 0, FT + 4);
  b.fillStyle = lin(b, -20, FT, [[0, "#fffaf0"], [0.5, "#fff0d6"], [1, "#efcfae"]]); b.beginPath(); p(b); b.fill();
  inside(b, p, () => {
    b.fillStyle = linX(b, R.x0, R.x1, [[0, "rgba(120,70,110,.34)"], [0.2, "rgba(120,70,110,0)"], [0.5, "rgba(255,255,255,.22)"], [0.8, "rgba(120,70,110,0)"], [1, "rgba(120,70,110,.38)"]]); b.fillRect(R.x0, -100, R.x1 - R.x0, 460);
    b.fillStyle = "rgba(140,90,110,.24)"; b.beginPath(); kante(R, 22)(b); b.lineTo(R.x1 + 20, 0); kante(R, 0)(b); b.save(); b.lineWidth = 34; b.strokeStyle = "rgba(140,90,110,.22)"; b.beginPath(); kante(R, 22)(b); b.stroke(); b.restore();
    // Schaumrand: eine durchgehende Kruste aus kleinen Blasen, mal dicker, mal dünner
    const r = rng(9), Y = x => 244 + (randY(x) - 150) * 0.1, fl = [];
    for (let x = R.x0 - 20; x < R.x1 + 20;) { const q = 4.5 + 6.5 * (0.5 + 0.5 * Math.sin(x / 83) * Math.sin(x / 191 + 1)) + r(-1, 2.5); fl.push([x, Y(x) - q * 0.55, q]); x += q * 1.25; }
    const kr = (dy, f) => { b.beginPath(); for (const [x, y, q] of fl) { b.moveTo(x + q * f, y + dy); b.arc(x, y + dy, q * f, 0, TAU); } };
    b.fillStyle = "rgba(180,112,120,.32)"; kr(6, 1.05); b.fill(); b.fillStyle = "#f3d3d6"; kr(0, 1); b.fill(); b.fillStyle = "#fffaf4"; kr(-2.5, 0.82); b.fill();
  });
  // Dicker runder Rand
  b.beginPath(); kante(R, -12)(b); strich(b, 60, INK); b.beginPath(); kante(R, -12)(b); strich(b, 48, "#e9cfae"); b.beginPath(); kante(R, -17)(b); strich(b, 36, "#fff6e4"); b.beginPath(); kante(R, -26)(b); strich(b, 8, "#ffffff");
}
/** Rutschfeste Blümchen, wie in Omas Wanne */
function blume(b, x, y, s, col) {
  const k = tiefe(y) * s, X = at3(x, y), n = 6;
  const p = (f, dy = 0) => c => { for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3; c.moveTo(X + Math.cos(a) * 25 * k + 17 * k * f, y + dy + Math.sin(a) * 11 * k); c.ellipse(X + Math.cos(a) * 25 * k, y + dy + Math.sin(a) * 11 * k, 17 * k * f, 8 * k * f, 0, 0, TAU); } c.moveTo(X + 24 * k, y + dy); c.ellipse(X, y + dy, 24 * k, 10 * k, 0, 0, TAU); };
  b.fillStyle = "rgba(70,70,120,.3)"; b.beginPath(); p(1.12, 4)(b); b.fill(); b.fillStyle = col; b.beginPath(); p(1)(b); b.fill();
  b.fillStyle = "#fff3c4"; b.beginPath(); b.ellipse(X, y, 13 * k, 6 * k, 0, 0, TAU); b.fill();
}
const blumen = b => { for (const [x, y, s, c] of [[250, 502, 1, "#ff8f86"], [610, 476, 0.95, "#ffc95c"], [690, 572, 1.05, "#ff8f86"], [1140, 692, 1.2, "#ffc95c"], [1190, 480, 0.9, "#ff8f86"], [1480, 520, 1, "#ffc95c"], [1540, 694, 1.2, "#ff8f86"], [400, 694, 1.2, "#ffc95c"], [930, 384, 0.8, "#ff8f86"], [330, 384, 0.8, "#ffc95c"], [1420, 384, 0.8, "#ffc95c"]]) blume(b, x, y, s, c); };
function grund(b, R) {
  K.boden(b, R, "#fff3dc", "#f9e8cb", null, "#1b5a78");
  // Wanne läuft hinten rund in den Boden
  b.fillStyle = lin(b, FT, FT + 66, [[0, "rgba(150,100,110,.42)"], [1, "rgba(150,100,110,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 66);
  b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(M, 505, 620, 60, 0, 0, TAU); b.fill();
  K.fieldLines(b, "rgba(28,126,150,.62)", R);
  blumen(b);
  // Abfluss
  b.fillStyle = "rgba(100,70,110,.28)"; b.beginPath(); b.ellipse(PX, PY + 5, 98, 27, 0, 0, TAU); b.fill();
  shape(b, ell(PX, PY, 80, 21), MESSING[1], INK, 6); b.beginPath(); b.ellipse(PX, PY - 1, 70, 16, 0, Math.PI * 1.05, Math.PI * 1.9); strich(b, 5, MESSING[0]); shape(b, ell(PX, PY + 1, 57, 13), "#16294a", INK, 4);
}

// ---------- Hahn ----------
const HX = 1424;
function hahn(b) {
  const guss = () => lin(b, -40, 80, [[0, MESSING[0]], [0.5, MESSING[1]], [1, MESSING[2]]]);
  for (const [d, col] of [[-1, "#ff7565"], [1, "#58a8f0"]]) {
    const x = HX + d * 104;
    K.rohr(b, c => { c.moveTo(x, 20); c.lineTo(x, -34); }, 16, MESSING[1]);
    for (const a of [0, Math.PI / 2]) at(b, x, -42, a + 0.3 * d, 1, () => { shape(b, box(-40, -9, 80, 18, 9), MESSING[1], INK, 5); b.fillStyle = MESSING[0]; b.beginPath(); box(-32, -5, 64, 5, 3)(b); b.fill(); });
    shape(b, ell(x, -42, 16), col, INK, 5); b.fillStyle = "rgba(255,255,255,.8)"; b.beginPath(); b.arc(x - 5, -47, 4, 0, TAU); b.fill();
  }
  shape(b, box(HX - 138, 6, 276, 44, 22), guss(), INK, 6); b.fillStyle = "#fff2b8"; b.beginPath(); box(HX - 118, 13, 236, 8, 4)(b); b.fill();
  const p = c => { c.moveTo(HX - 36, -18); c.quadraticCurveTo(HX, -54, HX + 36, -18); c.quadraticCurveTo(HX + 40, 60, HX + 66, 122); c.lineTo(HX - 66, 122); c.quadraticCurveTo(HX - 40, 60, HX - 36, -18); c.closePath(); };
  shape(b, p, linX(b, HX - 60, HX + 60, [[0, MESSING[2]], [0.3, MESSING[0]], [0.62, MESSING[1]], [1, MESSING[2]]]), INK, 6);
  b.beginPath(); b.moveTo(HX - 14, -20); b.quadraticCurveTo(HX - 14, 56, HX - 28, 104); strich(b, 8, "#fff6cf");
  shape(b, box(HX - 74, 112, 148, 24, 11), MESSING[1], INK, 6); b.fillStyle = "#fff2b8"; b.beginPath(); box(HX - 62, 116, 124, 6, 3)(b); b.fill();
}
function wasserfall(c, t, v) {
  const y1 = mix(hinter(v), v, 0.3), y0 = 134, p = d => { d.moveTo(HX - 58, y0); d.quadraticCurveTo(HX - 60, 200, HX - 66 + Math.sin(t * 5) * 2, y1); d.lineTo(HX + 66 + Math.sin(t * 4.4) * 2, y1); d.quadraticCurveTo(HX + 60, 200, HX + 58, y0); d.closePath(); };
  shape(c, p, linX(c, HX - 66, HX + 66, [[0, "#4cc3de"], [0.35, "#c9f7fb"], [0.6, "#8fe4f0"], [1, "#38a9cf"]]), "#0d5b7c", 5);
  inside(c, p, () => { for (let i = 0; i < 9; i++) { const x = HX - 50 + ((i * 37) % 100), l = 34 + (i % 3) * 26, H = y1 - y0 + l, y = y0 - l + ((i * 71 + t * 420) % H); c.fillStyle = i % 2 ? "rgba(255,255,255,.85)" : "rgba(40,150,196,.5)"; c.beginPath(); box(x, y, 7, l, 4)(c); c.fill(); } });
  const wo = i => Math.sin(t * 3 + i * 2.1) * 4;
  schaum(c, [[-84, 6, 20], [-54, -4, 25], [-18, 2, 28], [22, -3, 27], [56, 0, 25], [86, 7, 19], [4, 18, 24], [-42, 17, 21], [46, 18, 21]].map(([x, y, r], i) => [HX + x, y1 + y + wo(i), r]), 0, ["#b4e2ee", "#e9fbff"]);
}

// ---------- Schaum ----------
function schaum(b, l, y0 = 0, [dunkel, hell] = [ROSA, "#ffe9f1"]) {
  const kr = f => d => { for (const [x, y, r] of l) { d.moveTo(x + r * f, y + y0); d.arc(x, y + y0, r * f, 0, TAU); } };
  b.lineWidth = 10; b.strokeStyle = INK; b.beginPath(); kr(1)(b); b.stroke(); b.fillStyle = dunkel; b.beginPath(); kr(1)(b); b.fill();
  inside(b, kr(1), () => { b.fillStyle = hell; b.beginPath(); for (const [x, y, r] of l) { b.moveTo(x + r * 0.72, y + y0 - r * 0.2); b.arc(x - r * 0.14, y + y0 - r * 0.24, r * 0.78, 0, TAU); } b.fill(); b.fillStyle = "#fff"; for (const [x, y, r] of l) { b.beginPath(); b.ellipse(x - r * 0.36, y + y0 - r * 0.46, r * 0.22, r * 0.14, -0.6, 0, TAU); b.fill(); } });
}
const BERG_L = [[-30, 6, 40], [26, 0, 46], [84, 10, 34], [-4, -40, 34], [48, -36, 28], [124, 18, 22]], BERG_R = [[-112, 18, 20], [-74, 8, 32], [-18, 0, 46], [44, 6, 42], [96, 12, 34], [12, -44, 32], [58, -30, 26]];

// ---------- Waschbär ----------
const WX = 312, WY = 108;
/** Pfoten in der Welt: dort beginnt die Kette */
const griff = (k, los = 0) => ({ x: WX + 196 - k * 14 - los * 96, y: WY - 96 - k * 8 - los * 104 });
const KIPP = 0.42;                                                 // so weit kippt er, wenn die Kette nachgibt
/** Umlenkrolle auf dem Wannenrand: von hier hängt die Kette steil zum Stöpsel */
const RX = 822, RY = 84;
function bein(c, x0, y0, x1, y1, w, col) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 34, x1, y1); strich(c, w + 11, INK); strich(c, w, col); }
function waschbaer(c, t, k, los) {
  const zit = k > 0.25 && !los ? Math.sin(t * 17) * 1.6 : 0, a = -0.06 - k * 0.12 - los * 0.08, F = "#8b98ad", FD = "#667287", FL = "#b9c3d2", S = "#2b2f4a", W2 = "#fdf6ea";
  // Schatten und Schwanz hinter dem Rand
  const sch = [[-60, -20], [-150, -14], [-206, -70], [-190, -150], [-150, -176]], pfad = d => { d.moveTo(WX - 50, WY - 18); d.bezierCurveTo(WX - 190, WY + 24, WX - 268, WY - 60, WX - 214, WY - 168 + Math.sin(t * 2) * 5); };
  c.beginPath(); pfad(c); c.lineCap = "round"; strich(c, 74, INK); strich(c, 62, FL); c.save(); c.lineCap = "butt"; c.setLineDash([30, 32]); c.lineDashOffset = -26; c.beginPath(); pfad(c); strich(c, 62, S); c.restore();
  at(c, WX + zit, WY, -los * KIPP, 1.12, () => {
    // hinteres Bein gegen den Messingbügel
    bein(c, 20, -36, 156, -22, 38, FD);
    at(c, 0, 0, a, 1, () => {
      const rumpf = ell(-6, -84, 82, 98, 0.1); shape(c, rumpf, F, INK, 7);
      inside(c, rumpf, () => { c.fillStyle = FD; c.beginPath(); c.ellipse(-70, -66, 52, 110, 0.2, 0, TAU); c.fill(); shape(c, ell(48, -66, 52, 78, 0.12), W2, null); });
      // Kopf
      at(c, 8, -214, 0.1 + los * -0.1, 1, () => {
        for (const d of [-1, 1]) { shape(c, ell(d * 66 - 4, -48, 27, 30, d * 0.4), S, INK, 6); shape(c, ell(d * 65 - 2, -44, 14, 17, d * 0.4), "#ff9fb0", null); }
        const kopf = d => { d.moveTo(-74, -30); d.quadraticCurveTo(-70, -80, 4, -80); d.quadraticCurveTo(78, -80, 80, -28); d.quadraticCurveTo(98, -4, 108, 24); d.lineTo(88, 24); d.lineTo(92, 46); d.lineTo(66, 42); d.quadraticCurveTo(38, 70, 6, 70); d.quadraticCurveTo(-34, 70, -58, 44); d.lineTo(-84, 50); d.lineTo(-80, 28); d.lineTo(-102, 26); d.quadraticCurveTo(-88, 0, -74, -30); d.closePath(); };
        shape(c, kopf, F, INK, 7);
        inside(c, kopf, () => {
          c.fillStyle = FL; c.beginPath(); c.ellipse(12, -44, 70, 30, 0, 0, TAU); c.fill();
          c.fillStyle = W2; c.beginPath(); c.ellipse(-20, -26, 40, 18, -0.35, 0, TAU); c.ellipse(56, -26, 36, 18, 0.35, 0, TAU); c.fill();
          c.fillStyle = S; c.beginPath(); c.ellipse(-28, 6, 48, 25, -0.28, 0, TAU); c.fill(); c.beginPath(); c.ellipse(64, 6, 42, 25, 0.28, 0, TAU); c.fill();
          c.fillStyle = W2; c.beginPath(); c.ellipse(-70, 44, 34, 18, -0.3, 0, TAU); c.ellipse(96, 42, 26, 16, 0.3, 0, TAU); c.fill();
        });
        // Schnauze mit zusammengebissenen Zähnen
        shape(c, ell(26, 32, 42, 31), W2, INK, 5); shape(c, ell(32, 13, 16, 11), S, INK, 3); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(27, 9, 5, 3, -0.4, 0, TAU); c.fill();
        if (los > 0.4) { shape(c, ell(28, 42, 17, 13), "#8d2f4b", INK, 5); shape(c, ell(28, 49, 9, 5), "#ff8c9c", null); }
        else { shape(c, box(2, 32, 50, 21, 9), "#fff", INK, 5); c.beginPath(); for (const x of [14, 27, 40]) { c.moveTo(x, 33); c.lineTo(x, 52); } c.moveTo(4, 42.5); c.lineTo(50, 42.5); strich(c, 3, INK); }
        // ein Auge zugekniffen, eins auf den Stöpsel gerichtet
        c.beginPath(); c.moveTo(-42, -6); c.lineTo(-18, 6); c.lineTo(-42, 16); strich(c, 7, "#fff");
        shape(c, ell(66, 3, 17, 19), "#fff", INK, 3); c.fillStyle = INK; c.beginPath(); c.arc(71, 9, 8.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(68, 5, 3, 0, TAU); c.fill();
        c.fillStyle = "rgba(255,110,130,.6)"; c.beginPath(); c.ellipse(-46, 32, 15, 9, 0, 0, TAU); c.ellipse(84, 30, 11, 8, 0, 0, TAU); c.fill();
        // Duschhaube
        const hb = d => { d.moveTo(-78, -38); d.bezierCurveTo(-112, -92, -60, -138, -8, -128); d.bezierCurveTo(34, -146, 108, -104, 84, -36); d.quadraticCurveTo(4, -72, -78, -38); d.closePath(); };
        shape(c, hb, "#ffd23f", INK, 7);
        inside(c, hb, () => { c.fillStyle = "rgba(222,120,20,.45)"; c.beginPath(); c.moveTo(-120, -20); c.quadraticCurveTo(0, -96, 100, -84); c.lineTo(110, -20); c.fill(); c.fillStyle = "#fff"; for (const [x, y, r] of [[-54, -84, 12], [-16, -106, 11], [24, -92, 13], [62, -102, 10], [-26, -70, 9], [66, -66, 10]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(-66, -102); c.quadraticCurveTo(-46, -122, -20, -120); strich(c, 6, "rgba(255,255,255,.85)"); });
        const saum = n => { c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = mix(-80, 86, u), y = -36 - Math.sin(u * Math.PI) * 19; c.moveTo(x + 11, y); c.arc(x, y, 11, 0, TAU); } }; saum(10); strich(c, 9, INK); c.fillStyle = "#fff0b4"; saum(10); c.fill();
      });
    });
    // vorderes Bein, Sohle am Bügel
    bein(c, 30, -8, 150, 8, 44, F);
    for (const [x, y] of [[166, -30], [162, 2]]) { shape(c, ell(x, y, 18, 31, 0.12), S, INK, 6); c.fillStyle = "#ff9fb0"; c.beginPath(); c.ellipse(x + 5, y + 7, 6, 11, 0.1, 0, TAU); c.fill(); }
  });
  // Arme zur Kette (in der Welt, damit die Pfoten immer an der Kette sind)
  const g = griff(k, los), sx = WX + 6 - k * 14 - los * 74, sy = WY - 158 + los * 10, dx = RX - g.x, dy = RY - 24 - g.y, l = Math.hypot(dx, dy), n = [dx / l, dy / l];
  const h = [[g.x, g.y], [g.x + n[0] * 34, g.y + n[1] * 34]];
  c.beginPath(); c.moveTo(sx + 54, sy + 14); c.lineTo(h[0][0], h[0][1]); strich(c, 45, INK); strich(c, 33, FD);
  return () => { // vor der Kette
    c.beginPath(); c.moveTo(sx, sy + 28); c.quadraticCurveTo(sx + 70, sy + 96, h[1][0], h[1][1]); strich(c, 49, INK); strich(c, 37, F); c.beginPath(); c.moveTo(sx + 10, sy + 24); c.quadraticCurveTo(sx + 74, sy + 84, h[1][0] - 12, h[1][1] - 9); strich(c, 7, FL);
    for (const [x, y] of h) { shape(c, ell(x, y, 25, 21, 0.9), S, INK, 5); c.beginPath(); for (const q of [-7, 3, 13]) { c.moveTo(x + q, y - 14); c.lineTo(x + q + 4, y - 3); } strich(c, 3.5, "#707a9a"); }
    if (k > 0.2 && los < 0.5) for (const [x, y, r] of [[WX + 146, WY - 316, 0.5], [WX + 172, WY - 268, 0.9], [WX - 128, WY - 250, -0.9]]) tropfen(c, x, y - (t * 26) % 9, r, 1.15);
  };
}
function tropfen(c, x, y, rot, s) { at(c, x, y, rot, s, () => shape(c, d => { d.moveTo(0, -17); d.quadraticCurveTo(13, 2, 9, 9); d.arc(0, 8, 9, 0, Math.PI); d.quadraticCurveTo(-13, 2, 0, -17); d.closePath(); }, "#a8ecff", INK, 4)); }
function glieder(c, x0, y0, x1, y1, haengt, nass) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = Math.max(1, Math.round(l / 21));
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; at(c, x0 + dx * u, y0 + dy * u + Math.sin(u * Math.PI) * haengt, a, 1, () => { c.beginPath(); (i % 2 ? ell(0, 0, 13, 2.5) : ell(0, 0, 13, 7))(c); if (nass) strich(c, 5, i % 2 ? "#4f9fcb" : "#69b9dc"); else { strich(c, 10, INK); strich(c, 4.5, i % 2 ? MESSING[1] : MESSING[0]); } }); }
}
/** Teil der Kette unter Wasser: blass und bläulich, liegt hinter Strudel und Spiel */
function ketteNass(c, t, v) { const q = stoepsel(t), y1 = q.y - 30, y0 = RY, k = clamp((v + 4 - y0) / (y1 - y0), 0, 1); if (k < 1) glieder(c, mix(RX + 25, q.x, k), v + 4, q.x, y1, 0, true); }
function kette(c, t, k, los, v) {
  const g = griff(k, los), q = stoepsel(t), y1 = q.y - 30, m = clamp((v + 4 - RY) / (y1 - RY), 0, 1);
  for (let i = 0; i < 4; i++) for (const [w, col] of [[9, INK], [4, MESSING[1]]]) shape(c, ell(g.x - 10 - i * 7, g.y + 22 + i * 14, 5.5, 9, 0.4), null, col, w);
  // Halter und Rolle
  shape(c, poly([[RX - 15, RY + 48], [RX - 7, RY - 4], [RX + 7, RY - 4], [RX + 15, RY + 48]]), MESSING[2], INK, 5); shape(c, box(RX - 32, RY + 42, 64, 17, 7), MESSING[1], INK, 5);
  glieder(c, RX + 25, RY, mix(RX + 25, q.x, m), RY + (y1 - RY) * m, 0, false);
  glieder(c, g.x, g.y, RX, RY - 25, (1 - k) * 16, false);
  shape(c, ell(RX, RY, 25), MESSING[1], INK, 5); shape(c, ell(RX, RY, 14), MESSING[0], INK, 4);
  c.beginPath(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + k * 1.4 + los * 3; c.moveTo(RX - Math.cos(a) * 12, RY - Math.sin(a) * 12); c.lineTo(RX + Math.cos(a) * 12, RY + Math.sin(a) * 12); } strich(c, 3.5, INK);
}
/** Stöpsel: hebt sich beim Ziehen, fliegt beim Ablaufen an der Kette hoch */
function stoepsel(t) { const k = zieh(t), o = offen(t); return { x: PX - k * 8 - o * 22, y: PY - 4 - k * 24 - o * 150, a: -0.12 - k * 0.2 - o * 0.5 }; }
function stoepselBild(c, t) {
  const q = stoepsel(t);
  at(c, q.x, q.y, q.a, 1, () => {
    shape(c, d => { d.moveTo(-52, -6); d.lineTo(-40, 16); d.quadraticCurveTo(0, 28, 40, 16); d.lineTo(52, -6); d.closePath(); }, "#c93a56", INK, 6); shape(c, ell(0, -8, 58, 16), "#ff5d75", INK, 6);
    c.beginPath(); c.ellipse(0, -9, 44, 10, 0, Math.PI * 1.05, Math.PI * 1.7); strich(c, 5, "#ffb3bd"); c.beginPath(); c.ellipse(0, -20, 13, 12, 0, 0, TAU); strich(c, 13, INK); strich(c, 6, MESSING[0]);
  });
}

// ---------- Schnecke auf dem Schwamm ----------
const SX = 1158;
function schwamm(b) {
  const p = d => { d.moveTo(-128, -14); d.quadraticCurveTo(-112, -34, -84, -34); d.lineTo(88, -34); d.quadraticCurveTo(116, -34, 130, -12); d.lineTo(126, 24); d.quadraticCurveTo(110, 38, 90, 36); d.lineTo(-92, 36); d.quadraticCurveTo(-122, 36, -126, 22); d.closePath(); };
  shape(b, p, "#f09a2e", INK, 6); inside(b, p, () => { shape(b, d => { d.moveTo(-134, -10); d.quadraticCurveTo(-110, -40, -80, -40); d.lineTo(90, -40); d.quadraticCurveTo(120, -34, 134, -10); d.quadraticCurveTo(0, 10, -134, -10); d.closePath(); }, "#ffcf4d", null); b.fillStyle = "rgba(150,72,10,.6)"; for (const [x, y, r] of [[-98, 14, 8], [-66, 22, 6], [-34, 12, 9], [16, 20, 7], [100, 12, 8], [108, 26, 5], [-108, -14, 6]]) { b.beginPath(); b.ellipse(x, y, r, r * 0.75, 0, 0, TAU); b.fill(); } });
}
/** o: 1 = Fallschirm offen (den hat sie im Häuschen) */
function schnecke(c, x, y, rot, t, o) {
  at(c, x, y, rot, 1.08, () => {
    if (o > 0.02) at(c, 14, -30, 0, 1, () => {
      const s = K.back(o); c.beginPath(); for (const q of [-92, -46, 0, 46, 92]) { c.moveTo(0, -48); c.lineTo(q * s, -190 * s); } strich(c, 3.5, INK);
      at(c, 0, -186 * s, 0, s, () => { const p = d => { d.moveTo(-98, 0); d.bezierCurveTo(-96, -112, 96, -112, 98, 0); for (let i = 0; i < 4; i++) d.quadraticCurveTo(74 - i * 49, -20, 49 - i * 49, 0); d.closePath(); }; shape(c, p, "#fff6e4", INK, 6); inside(c, p, () => { c.fillStyle = "#ff5d75"; for (const q of [-74, 25]) { c.beginPath(); c.moveTo(q, 6); c.quadraticCurveTo(q * 0.8, -80, 0, -96); c.quadraticCurveTo((q + 49) * 0.8, -80, q + 49, 6); c.fill(); } }); });
    });
    schwamm(c);
    // Handtuch über der Kante
    const hd = d => { d.moveTo(66, -30); d.lineTo(104, -30); d.lineTo(107, 12); d.lineTo(69, 12); d.closePath(); }; shape(c, hd, "#fff", INK, 4); inside(c, hd, () => { c.fillStyle = "#38b6c9"; for (const q of [-22, -5, 12]) c.fillRect(60, q, 60, 8); });
    // Liegestuhl von der Seite: gekreuztes Holzgestell, durchhängender Streifenstoff
    c.lineCap = "round"; const holz = d => { d.moveTo(-98, -158); d.lineTo(44, -32); d.moveTo(-58, -32); d.lineTo(92, -100); d.moveTo(-94, -34); d.lineTo(-60, -124); }; c.beginPath(); holz(c); strich(c, 17, INK); strich(c, 8, "#d08a4a");
    const st = d => { d.moveTo(-96, -156); d.quadraticCurveTo(-44, -66, 6, -72); d.quadraticCurveTo(48, -78, 90, -100); }; c.beginPath(); st(c); strich(c, 25, INK); strich(c, 15, "#fff"); c.save(); c.lineCap = "butt"; c.setLineDash([15, 15]); c.beginPath(); st(c); strich(c, 15, "#ff5f57"); c.restore();
    // Schnecke liegt darin: Fuß, Haus auf dem Bauch, Kopf mit Sonnenbrille
    const ko = d => { d.moveTo(70, -112); d.quadraticCurveTo(26, -88, -6, -92); d.quadraticCurveTo(-36, -100, -56, -140); }; c.beginPath(); ko(c); strich(c, 30, INK); strich(c, 20, "#ffe0a8");
    shape(c, ell(14, -126, 36, 34), "#ff86b0", INK, 5.5); c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * 13 + 0.6, r = 28 * (1 - i / 42); c[i ? "lineTo" : "moveTo"](14 + Math.cos(a) * r, -125 + Math.sin(a) * r * 0.94); } strich(c, 5, "#a8306e");
    const kx = -58, ky = -156;
    for (const [d, w] of [[-13, 0], [15, 0.4]]) { const y = ky - 45 + Math.sin(t * 1.7 + w) * 2; c.beginPath(); c.moveTo(kx + d * 0.6, ky - 10); c.lineTo(kx + d * 1.3, y); strich(c, 14, INK); strich(c, 6, "#ffe0a8"); shape(c, ell(kx + d * 1.4, y - 2, 9), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(kx + d * 1.4 + 2, y - 1, 3.6, 0, TAU); c.fill(); }
    shape(c, ell(kx, ky, 25, 23), "#ffe0a8", INK, 5.5); shape(c, box(kx - 25, ky - 12, 22, 15, 6), "#28315f", INK, 3); shape(c, box(kx + 2, ky - 12, 22, 15, 6), "#28315f", INK, 3); c.beginPath(); c.moveTo(kx - 6, ky - 7); c.lineTo(kx + 4, ky - 7); strich(c, 4, INK);
    c.beginPath(); c.moveTo(kx - 20, ky - 8); c.lineTo(kx - 14, ky - 8); c.moveTo(kx + 7, ky - 8); c.lineTo(kx + 13, ky - 8); strich(c, 3, "#9fd8ff"); c.beginPath(); c.arc(kx, ky + 5, 9, 0.3, 2.8); strich(c, 4, INK);
  });
}

// ---------- Pegel: schmales Rohr an der Wannenwand, darin fährt die Badeente mit dem Wasserstand ----------
const E0 = 88, E1 = 266, enteY = v => mix(E0 + 50, E1 - 44, clamp((v - OBEN) / (LEER - OBEN), 0, 1));
function pegel(b) {
  const p = box(EX - 9, E0, 18, E1 - E0, 9);
  b.fillStyle = "rgba(120,70,90,.22)"; b.beginPath(); box(EX - 3, E0 + 6, 22, E1 - E0, 10)(b); b.fill();
  shape(b, p, "#dff3ee", "#6d6486", 4);
  // Marke oben: Welle (voll), Marke unten: Abfluss (leer)
  for (const [y, col] of [[E0 - 4, "#2fa9c4"], [E1 + 2, "#e9b04a"]]) shape(b, ell(EX, y, 24), col, INK, 5);
  b.beginPath(); for (const d of [-7, 5]) { b.moveTo(EX - 15, E0 - 4 + d); b.quadraticCurveTo(EX - 7.5, E0 - 14 + d, EX, E0 - 4 + d); b.quadraticCurveTo(EX + 7.5, E0 + 6 + d, EX + 15, E0 - 4 + d); } strich(b, 4.5, "#fff");
  b.fillStyle = INK; for (const [x, y] of [[0, 0], [-10, 0], [10, 0], [-5, -9], [5, -9], [-5, 9], [5, 9]]) { b.beginPath(); b.arc(EX + x, E1 + 2 + y, 3.4, 0, TAU); b.fill(); }
}
/** Ente von vorn, sie schaut dahin, wohin das Wasser geht; ab: +1 sinkt, -1 steigt */
function ente(c, t, v, ab) {
  const y = enteY(v), pf = Math.sin(t * 5) * 3 * ab;
  c.fillStyle = "#54bfe0"; c.beginPath(); box(EX - 6, y, 12, E1 - 24 - y, 5)(c); c.fill();
  at(c, EX + 58, y + pf, ab > 0 ? 0 : Math.PI, 1, () => shape(c, poly([[-9, -26], [9, -26], [9, 2], [23, 2], [0, 28], [-23, 2], [-9, 2]]), ab > 0 ? "#ff5d75" : "#38c6dc", INK, 5));
  at(c, EX, y, Math.sin(t * 1.6) * 0.08, 0.92, () => {
    shape(c, ell(0, 12, 37, 24), "#ffc928", INK, 5.5);
    inside(c, ell(0, 12, 35, 22), () => { c.fillStyle = "rgba(226,120,20,.45)"; c.beginPath(); c.ellipse(0, 34, 40, 13, 0, 0, TAU); c.fill(); });
    for (const d of [-1, 1]) shape(c, d2 => { d2.moveTo(d * 24, 4); d2.quadraticCurveTo(d * 50, 2, d * 45, -10); d2.quadraticCurveTo(d * 52, 22, d * 26, 22); d2.closePath(); }, "#ffd83d", INK, 4.5);
    shape(c, ell(0, -19, 26, 24), "#ffdf4f", INK, 5.5); c.fillStyle = "#fff3a8"; c.beginPath(); c.ellipse(-8, -33, 9, 5, -0.4, 0, TAU); c.fill();
    for (const d of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.arc(d * 11, -22 + ab * 2, 4.6, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(d * 11 + 1.5, -24 + ab * 2, 1.7, 0, TAU); c.fill(); }
    shape(c, ell(0, -9, 12, 6.5), "#ff8a2b", INK, 4);
  });
}

// ---------- Wasser ----------
function oberflaeche(c, s, t, v) {
  const yb = hinter(v), voll = clamp((LEER - v) / 60, 0, 1), h = v - yb; if (voll <= 0) return;
  const dicht = mix(0.3, 0.94, smooth((LEER - v - 40) / 150));
  const p = d => { d.moveTo(s.x0, yb); d.quadraticCurveTo(M, yb + 8, s.x1, yb); d.lineTo(s.x1, v + 4); for (let x = s.x1; x >= s.x0; x -= 22) d.lineTo(x, welle(x, t, v)); d.lineTo(s.x0, v); d.closePath(); };
  c.save(); c.globalAlpha = voll * dicht; c.fillStyle = lin(c, yb, v, [[0, "#a9ebe4"], [0.45, "#bff3ec"], [1, "#d9fbf2"]]); c.beginPath(); p(c); c.fill(); c.globalAlpha = voll;
  inside(c, p, () => {
    glow(c, 690, yb + h * 0.42, 250, "255,214,140", 0.7, 0.3);
    c.beginPath(); for (let i = 0; i < 11; i++) { const u = (i * 0.618) % 1, w = (i * 0.755 + 0.1) % 1, y = yb + 26 + u * (h - 60), l = 22 + 34 * u, x = s.x0 + w * (s.x1 - s.x0) + Math.sin(t * 0.8 + i) * 18; c.moveTo(x - l, y); c.quadraticCurveTo(x - l / 2, y - 6, x, y); c.quadraticCurveTo(x + l / 2, y + 6, x + l, y); } strich(c, 4, "rgba(255,255,255,.6)");
    c.beginPath(); for (let i = 0; i < 2; i++) { const g = (t * 0.5 + i / 2) % 1, y = mix(yb, v, 0.32); c.moveTo(HX + 90 + g * 100, y); c.ellipse(HX, y, 90 + g * 100, 14 + g * 20, 0, 0, TAU); } strich(c, 4, "rgba(255,255,255,.55)");
    // dunkle Zone hinter dem Ball
    for (const [w, h2, col] of [[158, 50, "#7fd6d6"], [130, 41, "#36a9b9"], [98, 31, "#1c8aa2"]]) { c.fillStyle = col; c.beginPath(); c.ellipse(BX, v - 6, w + Math.sin(t * 2) * 4, h2, 0, 0, TAU); c.fill(); }
  });
  c.beginPath(); c.moveTo(s.x0, yb); c.quadraticCurveTo(M, yb + 8, s.x1, yb); strich(c, 4, "rgba(60,150,160,.35)");
  c.restore();
}
/** Helles Netz unter Wasser: Rückseite und Seite des Tors, damit es im Blau nicht verschwindet */
function netzHell(c, v) {
  if (v > 600) return;
  for (const d of [1, -1]) {
    c.save(); if (d < 0) { c.translate(W, 0); c.scale(-1, 1); }
    const f = poly([[10, v + 6], [112, v + 6], [134, v + 6], [134, 594], [112, G], [10, G]]); c.fillStyle = "rgba(196,240,255,.3)"; c.beginPath(); f(c); c.fill();
    inside(c, f, () => { c.beginPath(); for (let i = -20; i < 24; i++) { c.moveTo(i * 17, v); c.lineTo(i * 17 + 150, v + 260); c.moveTo(i * 17 + 150, v); c.lineTo(i * 17, v + 260); } strich(c, 2.2, "rgba(236,252,255,.6)"); });
    c.restore();
  }
}
/** Lichtnetz auf dem Boden */
const netz = () => layer("wanne-netz", 0, 420, 900, 740, b => {
  const w = 150, ys = [436, 470, 512, 564, 628, 706], q = (i, j) => [(i + (j % 2) / 2) * w + Math.sin((i % 6) * 2.3 + j * 1.9) * 26, ys[j] + Math.sin((i % 6) * 1.7 + j * 2.6) * (4 + j * 2)];
  for (let j = 0; j < 6; j++) { b.beginPath(); for (let i = -1; i < 7; i++) { const [x, y] = q(i + 6, j), [x2, y2] = q(i + 7, j), o = -900; b.moveTo(x + o, y); b.quadraticCurveTo((x + x2) / 2 + o, (y + y2) / 2 + 7 + j * 2, x2 + o, y2); if (j < 5) { const [x3, y3] = q(i + 6 + (j % 2), j + 1); b.moveTo(x + o, y); b.quadraticCurveTo((x + x3) / 2 + o + 12, (y + y3) / 2, x3 + o, y3); } } strich(b, 3 + j * 0.9, "rgba(150,225,255,.2)"); }
}, 0.7);
/** Strudel von der Oberfläche hinunter zum Abfluss */
function strudel(c, t, v, k) {
  if (k < 0.03 || v > 600) return;
  const H = PY - 30 - v, b0 = 34 + 96 * k, f = u => mix(b0, 15, smooth(u) ** 0.55), mx = u => PX - 6 + Math.sin(u * 5 + t * 5) * 7 * u;
  const l = [], r = []; for (let i = 0; i <= 20; i++) { const u = i / 20, y = v + 6 + u * H; l.push([mx(u) - f(u), y]); r.unshift([mx(u) + f(u), y]); }
  c.fillStyle = `rgba(4,40,104,${0.4 + 0.3 * k})`; c.beginPath(); poly([...l, ...r])(c); c.fill();
  for (let i = 0; i < 6; i++) { const u = ((i / 6 + t * 0.55) % 1), y = v + 6 + u * H, w = f(u), q = t * 9 + i * 1.7; c.beginPath(); c.ellipse(mx(u), y, w, w * 0.24, -0.06, q, q + 3.9); strich(c, 9 - 3 * u, `rgba(255,255,255,${0.9 * Math.sin(Math.PI * clamp(u * 0.9 + 0.08, 0, 1))})`); }
  c.beginPath(); c.ellipse(PX, v + 4, b0 * 1.08, b0 * 0.2, 0, 0, TAU); c.fillStyle = "rgba(12,74,140,.85)"; c.fill(); strich(c, 6, "#fff");
}
function blase(c, x, y, r) { c.fillStyle = "rgba(225,255,255,.42)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); strich(c, Math.max(2.5, r * 0.22), "#fff"); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, r * 0.22, 0, TAU); c.fill(); }
// ---------- Orte ----------
const BR = 31;
const ballY = t => Math.min(G - BR, welle(BX, t, stand(t)) - 20);
const nassL = t => clamp((LEER - 20 - stand(t)) / 60, 0, 1);

export default {
  name: "Volle Wanne", satz: "Das Wasser steigt und der Ball schwimmt oben. Zieht der Waschbär den Stöpsel, fällt alles.",
  zeit: 2, chars: ["nala", "kalle"],
  arena: {
    bg(b, R) {
      b.lineJoin = b.lineCap = "round";
      kacheln(b, R); lampe(b); fenster(b); regal(b, R); wanne(b, R); pegel(b); hahn(b); grund(b, R);
      b.fillStyle = linX(b, R.x0, R.x1, [[0, "rgba(20,20,80,.3)"], [0.25, "rgba(20,20,80,0)"], [0.75, "rgba(20,20,80,0)"], [1, "rgba(20,20,80,.32)"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
    },
    mid(c, s) {
      if (s.still) return;
      c.lineJoin = c.lineCap = "round";
      const t = s.t, v = stand(t), yb = hinter(v), u = uhr(t), voll = nassL(t);
      scheibe(c, zieh(t));
      if (voll > 0) {
        c.fillStyle = lin(c, v, 720, [[0, `rgba(24,138,200,${0.74 * voll})`], [0.45, `rgba(20,112,186,${0.7 * voll})`], [1, `rgba(14,72,148,${0.78 * voll})`]]); c.fillRect(s.x0, v, s.x1 - s.x0, 500);
        c.save(); c.beginPath(); c.rect(s.x0, Math.min(v + 14, 700), s.x1 - s.x0, 400); c.clip(); c.globalAlpha = voll; const o = (t * 14) % 900; for (let x = -900; x < s.x1 + 900; x += 900) blit(c, netz(), x + o, 0); c.restore();
      }
      oberflaeche(c, s, t, v); wasserfall(c, t, v);
      // kleine Schaumhäufchen ganz hinten an der Wand, über und hinter den Toren
      for (const [k, x, l] of [["l", 44, BERG_L], ["r", W - 30, BERG_R]]) {
        const e = layer("wanne-schaum-" + k, -80, -52, 80, 34, b => inside(b, box(-80, -52, 160, 58, 0), () => at(b, 0, 0, 0, 0.46, () => schaum(b, l, 0, ["#ffd9e6", "#fff4f8"])))), y = yb + 14 + Math.sin(t * 1.4 + x) * 2;
        blit(c, e, x, y); c.beginPath(); c.moveTo(x - 66, y + 6); c.quadraticCurveTo(x, y + 11, x + 70, y + 6); strich(c, 6, "#fff");
      }
      netzHell(c, v); ente(c, t, v, u > 4.4 && u < 7 ? 1 : -1);
      // Die Schnecke segelt gemütlich hinterher
      const ziel = q => mix(hinter(q), q, 0.36), o = smooth((u - AB) / 0.25) * (1 - smooth((u - 7.5) / 0.4)), oben = ziel(OBEN), sy = u > AB ? Math.min(ziel(stand(t)), mix(oben, ziel(610), smooth((u - AB) / 1.9))) : ziel(v);
      schnecke(c, SX, sy + Math.sin(t * 1.9) * 4, Math.sin(t * 1.3) * 0.035, t, o);
      if (sy > ziel(v) - 14) { c.beginPath(); c.moveTo(SX - 158, sy + 34); c.quadraticCurveTo(SX, sy + 54, SX + 158, sy + 34); strich(c, 7, "rgba(255,255,255,.95)"); }
    },
  },
  lage(t) {
    const v = stand(t), u = uhr(t), plumps = u > AB + 0.45 && u < 7.3, fall = u > AB && u <= AB + 0.45, wo = Math.max(0, 586 - (v - 38)), un = clamp(586 - (v + 112), 0, 80);
    return { p: [{ x: KX + Math.sin(t * 0.9) * 8, h: wo + Math.sin(t * 2) * 4 * (wo > 0), dir: 1, mood: plumps || fall ? "sad" : "happy", schwindlig: 0 }, { x: NX, h: un, dir: -1, mood: plumps ? "sad" : "", kick: un > 5 ? 0.12 : 0 }], b: { x: BX, y: ballY(t), r: BR, a: 0.4 + Math.sin(t * 1.5) * 0.35 } };
  },
  hinten(c, { t }) {
    const v = stand(t), k = zieh(t), los = offen(t);
    // Waschbär sitzt vor dem Wannenrand, Füße am Messingbügel
    const bx = WX + 214, by = randY(WX + 214) - 14;
    K.rohr(c, d => { d.moveTo(bx - 10, by + 12); d.lineTo(bx - 8, by - 58); d.quadraticCurveTo(bx - 4, by - 76, bx + 16, by - 70); }, 15, MESSING[1]); shape(c, ell(bx - 10, by + 14, 24, 11), MESSING[0], INK, 5);
    const arme = waschbaer(c, t, k, los);
    strudel(c, t, v, Math.max(k * 0.85, los)); ketteNass(c, t, v); kette(c, t, k, los, v); arme(); stoepselBild(c, t);
    // Alles, was schwimmt, fällt gleich: Pfeile zum Wannenboden, der unterste zuerst
    if (k > 0.15 && v < 520) for (const x of [BX, KX]) for (let i = 0; i < 3; i++) { const y = v + (x === KX ? 78 : 56) + i * 30, a = 0.35 + 0.4 * Math.max(0, Math.sin(t * 5 - i * 1.1)); if (y > G - 26) continue; c.beginPath(); c.moveTo(x - 20, y); c.lineTo(x, y + 15); c.lineTo(x + 20, y); strich(c, 10, `rgba(214,250,255,${a * Math.min(1, k * 2)})`); }
    // Ball mit dunkler Kontur und weißem Rand wie die Köpfe
    const by2 = ballY(t); c.fillStyle = "#fff"; c.beginPath(); c.arc(BX, by2, BR + 10, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(BX, by2, BR + 5, 0, TAU); c.fill();
  },
  vorn(c, { t, p }) {
    const v = stand(t), voll = nassL(t), u = uhr(t), x0 = -260, x1 = W + 260;
    // Kalle taucht: dicke Backen, spitzer Mund, Luftblasen
    if (p[1].y > v + 40 && !(u > AB + 0.4)) {
      const x = p[1].x - 8, y = p[1].y + 24;
      for (const d of [-1, 1]) {
        const bk = ell(x + d * 32, y, 27, 22, d * 0.12); shape(c, bk, "#f2c79b", INK, 6);
        inside(c, bk, () => { c.fillStyle = "#ffdcb8"; c.beginPath(); c.ellipse(x + d * 31, y - 7, 20, 13, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,120,110,.55)"; c.beginPath(); c.ellipse(x + d * 36, y + 6, 14, 9, 0, 0, TAU); c.fill(); });
      }
      shape(c, box(x - 12, y - 17, 24, 34, 9), "#f2c79b", null); shape(c, ell(x, y + 3, 8, 9), "#ff8c86", INK, 4.5); c.fillStyle = INK; c.beginPath(); c.arc(x, y + 3, 2.6, 0, TAU); c.fill();
    }
    if (voll > 0) {
      const p2 = d => { d.moveTo(x0, 1100); for (let x = x0; x <= x1; x += 22) d.lineTo(x, welle(x, t, v)); d.lineTo(x1, 1100); d.closePath(); };
      c.save(); c.globalAlpha = voll; c.fillStyle = lin(c, v, 720, [[0, "rgba(120,240,240,.08)"], [1, "rgba(30,170,216,.12)"]]); c.beginPath(); p2(c); c.fill();
      inside(c, p2, () => { c.fillStyle = "rgba(255,255,240,.12)"; for (const [x, w] of [[250, 90], [620, 130], [1110, 70], [1420, 120]]) { const q = Math.sin(t * 0.5 + x) * 16; c.beginPath(); poly([[x + q, v], [x + w + q, v], [x + w - 130 + q, 800], [x - 190 + q, 800]])(c); c.fill(); } });
      const fern = x => Math.abs(x - BX) > 64, kam = dy => { let an = false; c.beginPath(); for (let x = x0; x <= x1; x += 6) { if (!fern(x)) { an = false; continue; } c[an ? "lineTo" : "moveTo"](x, welle(x, t, v) + dy); an = true; } };
      kam(10); strich(c, 7, "rgba(10,70,140,.8)"); kam(0); strich(c, 9, "#ffffff");
      const by = ballY(t); c.beginPath(); c.arc(BX, by, BR + 9, 0, TAU); strich(c, 7, "#fff"); c.beginPath(); c.arc(BX, by, BR + 3, 0, TAU); strich(c, 6, INK);
      inside(c, ell(BX, by, BR), () => { c.fillStyle = "rgba(20,130,210,.42)"; c.fillRect(BX - 40, by + 14, 80, 40); c.beginPath(); c.moveTo(BX - 40, by + 14); c.quadraticCurveTo(BX, by + 21, BX + 40, by + 14); strich(c, 4, "#fff"); });
      c.restore();
    }
    // zwei Spritzer am Ball
    const nass = v < 560, kx = p[0].x, ky = p[0].y;
    if (nass) for (const d of [-1, 1]) tropfen(c, BX + d * (d > 0 ? 66 : 60), v - (d > 0 ? 18 : 40) - Math.abs(Math.sin(t * 3 + d)) * 7, -d * 0.7, d > 0 ? 0.7 : 0.9);
    // Schaumbart: klein und weiß, der Schuh bleibt frei
    if (nass) schaum(c, [[kx - 32, ky + 31, 7], [kx - 19, ky + 38, 9], [kx + 19, ky + 38, 9], [kx + 32, ky + 31, 7], [kx, ky + 40, 10]], 0, ["#cfe6f2", "#ffffff"]), schaum(c, [[kx - 13, ky - 62, 10], [kx + 4, ky - 67, 13], [kx + 19, ky - 60, 9]], 0, ["#cfe6f2", "#ffffff"]);
    if (nass) { // Luftblasen steigen von Kalle auf
      for (let i = 0; i < 6; i++) { const g = (i / 6 + t * 0.32) % 1, y = mix(p[1].y - 40, v + 18, g); if (y < p[1].y) blase(c, p[1].x - 66 + Math.sin(i * 2.4 + t * 2) * 13 + (i % 2) * 10, y + 26 * (1 - g), 7 + (i % 3) * 5); }
    }
    // Plumps: Spritzer und Aufprallstriche
    const f = (u - AB - 0.5) / 0.55; if (f > 0 && f < 1) for (const x of [p[0].x, p[1].x, BX]) for (const d of [-1, 1]) for (const [q, h] of [[60, 44], [86, 20]]) tropfen(c, x + d * (q + f * 40), G - 14 - h - Math.sin(f * Math.PI) * 40, d * 0.7, 1.1 * (1 - f * 0.5));
  },
  /** Die Tore stehen im Wasser: Rahmen unter der Kante hell silbern, an der Kante ein heller Kragen */
  ganzvorn(c, { t }) {
    const v = stand(t); if (v > 610) return;
    for (const d of [1, -1]) {
      c.save(); if (d < 0) { c.translate(W, 0); c.scale(-1, 1); }
      c.lineCap = "butt"; const w = x => welle(d > 0 ? x : W - x, t, v);
      for (const [x, b, y1] of [[10, 9, G], [112, 12, G], [34, 7, 594], [134, 8, 594]]) {
        c.beginPath(); c.moveTo(x, w(x)); c.lineTo(x, y1); strich(c, b * 0.6, "rgba(226,244,255,.75)");
        if (b > 8) for (const [q, col] of [[13, "rgba(10,70,140,.8)"], [9, "#fff"]]) { c.beginPath(); c.ellipse(x, w(x) + (q > 9 ? 4 : 0), 19, 5, 0, 0, TAU); strich(c, q / 2, col); }
      }
      c.restore();
    }
  },
};
