// Skizze "Der Sternenwal": Piratenschiff bei Nacht. Ein riesiger, gutmütiger Wal legt das Kinn auf die Reling, und das Deck
// neigt sich zu ihm hin. Horizont, Mond und Reling stehen still; Laternen, Glaskugeln, Seile und Fässer zeigen die Neigung.
import { W, G } from "/js/content/config.js";
import { TAU } from "/js/ui/render/paint.js";
import { blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu, tile } from "/js/ui/render/layers.js";

const FT = 330, HZ = 158, RT = 246, JUBEL = 3.4;      // Feldkante hinten, Horizont, Oberkante der Reling
const VY = G - (G - FT) / 0.18, L = "#1b1140";        // Fluchtpunkt, Konturfarbe der Kulisse
let M = W / 2; const frisch = () => { M = W / 2; };
const px = x => M + (x - M) * 0.82, kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);

// ---------- Regel: Neigung im Takt ----------
const AN = 0.3, VOLL = 1.2, AB = 2.4, EBEN = 1.6, SCHUSS = 2.8, LANDET = 1.4, LUNTE = 1.3;   // AB, EBEN, SCHUSS: vor Taktende
const POTT = { per: 8, dir: -1 };
/** Neigung zur Spielzeit: n -1..1 (> 0 nach rechts unten), d Seite des Wals, p Zeit im Takt, weg Summe von n */
function lage(o, el) {
  const k = Math.max(0, Math.floor(el / o.per)), p = el - k * o.per, d = (k % 2 ? -1 : 1) * o.dir, A = o.per - AB, E = o.per - EBEN;
  const n = clamp(Math.min((p - AN) / (VOLL - AN), (E - p) / (E - A)), 0, 1);
  const I = q => { const a = clamp(q - AN, 0, VOLL - AN), b = clamp(q - VOLL, 0, A - VOLL), c = clamp(q - A, 0, E - A); return a * a / (2 * (VOLL - AN)) + b + c - c * c / (2 * (E - A)); };
  const ganz = I(o.per), r = clamp((p - AN) / 1.7, 0, 1), roll = r < 1 ? r * r : 1 - Math.sin(clamp((p - AN - 1.7) / 0.5, 0, 1) * Math.PI) * 0.05;
  return { k, p, d, n: n * d, weg: (k % 2 ? ganz - I(p) : I(p)) * o.dir, roll: k ? d * (2 * roll - 1) : d * roll, per: o.per, rest: o.per - p };
}
const pott = s => { const o = s.st && s.st.obs && s.st.obs.find(x => x.t === "neigung"); return o ? lage(o, s.el) : { ...lage(POTT, 3), n: 0, weg: 0, roll: -0.25, rest: 5, ohne: true }; };
/** Laternen und Seile schwingen dem Deck nach */
const schwung = (q, t, i, calm) => calm ? q.n * 0.44 : q.n * 0.44 + q.d * Math.sin((q.p - VOLL) * 5.2 - i * 0.35) * Math.exp(-Math.max(0, q.p - VOLL) * 1.1) * 0.13 * clamp((q.p - AN) / 0.9, 0, 1) + Math.sin(t * 1.5 + i * 0.9) * 0.025;

// ---------- Kulisse ----------
export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0, r = rng(41);
    b.fillStyle = lin(b, R.y0, HZ, [[0, "#0c0f45"], [0.4, "#1d2478"], [0.75, "#3a46a8"], [1, "#6fb7c8"]]); b.fillRect(R.x0, R.y0, w, HZ - R.y0);
    // Milchstraße: schräges Band aus Schleiern und Sternen
    b.save(); b.globalCompositeOperation = "lighter"; for (let i = 0; i < 16; i++) { const u = i / 15; glow(b, R.x0 + u * w, 60 - u * 330 + Math.sin(i * 2) * 26, 170, i % 3 ? "96,86,220" : "60,170,190", 0.2, 0.6); } b.restore();
    for (let i = 0; i < 190; i++) { const x = r(R.x0, R.x1), y = R.y0 + r() ** 1.3 * (HZ - 30 - R.y0), k = r(); b.fillStyle = ["#ffffff", "#bff7e6", "#ffe2a8"][i % 3]; b.globalAlpha = 0.35 + k * 0.6; b.beginPath(); b.arc(x, y, 1 + k * 1.7, 0, TAU); b.fill(); }
    b.globalAlpha = 1; for (let i = 0; i < 12; i++) shape(b, star(r(R.x0, R.x1), r(R.y0 + 20, 20), 7 + r() * 5, 1.8, 4), "#fffbe6", null);
    // Riesenmond: Krater wie die Fünfecke eines Balls
    const my = -8, mr = 232; glow(b, M, my, 640, "255,214,140", 0.55); glow(b, M, my, 360, "255,240,200", 0.7);
    shape(b, ell(M, my, mr), lin(b, my - mr, my + mr, [[0, "#fff8dc"], [0.6, "#ffe6a6"], [1, "#ffc873"]]), null);
    inside(b, ell(M, my, mr), () => {
      const eck = (x, y, k, q, rot) => { b.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5, X = x + Math.cos(a) * k, Y = y + Math.sin(a) * k * q; i ? b.lineTo(X, Y) : b.moveTo(X, Y); } b.closePath(); b.lineJoin = "round"; b.lineWidth = 16; b.strokeStyle = b.fillStyle = "#f4cf88"; b.stroke(); b.fill(); };
      eck(M, my - 6, 46, 1, -Math.PI / 2); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; eck(M + Math.cos(a) * 184, my - 6 + Math.sin(a) * 184, 38, 1, a); b.strokeStyle = "rgba(232,184,110,.55)"; b.lineWidth = 7; b.beginPath(); b.moveTo(M + Math.cos(a) * 66, my - 6 + Math.sin(a) * 66); b.lineTo(M + Math.cos(a) * 130, my - 6 + Math.sin(a) * 130); b.stroke(); }
      b.fillStyle = "rgba(214,140,90,.25)"; b.beginPath(); b.rect(M - 260, my - 260, 520, 520); b.arc(M - 34, my - 26, mr + 4, 0, TAU, true); b.fill();
    });
    // Wolkenbänke am Horizont, Mondlicht auf den Kanten; kleine Inseln
    for (const [x, y, k, col] of [[M - 720, 128, 1.5, "#4753b4"], [M + 690, 118, 1.7, "#4753b4"], [M - 380, 146, 0.9, "#5b71c2"], [M + 350, 146, 0.8, "#5b71c2"], [M - 1080, 100, 1.6, "#3f49a6"], [M + 1100, 100, 1.5, "#3f49a6"]]) bank(b, x, y, k, col);
    for (const [x, k] of [[M - 545, 1], [M + 590, -1.15]]) insel(b, x, HZ + 2, k);
    // Meer: leuchtet zum Schiff hin
    b.fillStyle = lin(b, HZ, FT, [[0, "#a4f5dd"], [0.06, "#34a0b0"], [0.5, "#1f73a2"], [1, "#22b3a8"]]); b.fillRect(R.x0, HZ, w, FT - HZ);
    b.save(); b.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) glow(b, R.x0 + (i + 0.5) * w / 9, FT - 20, 190, "40,190,160", 0.35, 0.36);
    for (let i = 0; i < 26; i++) { const y = HZ + 5 + i * 6.2, q = 206 - i * 3 + Math.sin(i * 2.4) * 40; b.fillStyle = `rgba(255,214,130,${0.62 - i * 0.016})`; b.beginPath(); box(M - q + Math.sin(i * 1.7) * 22, y, q * 2, 2.6, 2)(b); b.fill(); } b.restore();
    deck(b, R, { pitch, fieldLines, front });
  },
  mid(c, s) {
    frisch(); const { x0, x1, calm } = s, t = calm ? 2 : s.t, q = pott(s), leben = !s.still || !!s.st, g = s.goalT;
    if (!s.lite) {
      wellen(c, t, x0, x1);
      if (!calm) for (let i = 0; i < 7; i++) { const a = 0.5 + 0.5 * Math.sin(t * (0.8 + i * 0.13) + i * 2); c.globalAlpha = a; shape(c, star(M + [-700, -470, -330, 320, 455, 610, 800][i], [-150, -215, -60, -120, -30, -205, -80][i], 15, 2.6, 4), "#fffbe6", null); } c.globalAlpha = 1;
    }
    if (leben) { c.save(); c.beginPath(); c.rect(x0 - 50, -900, x1 - x0 + 100, 900 + FT - 8); c.clip(); fluke(c, q, t, calm); if (g < JUBEL && !calm) fische(c, g); wal(c, s, q, t, g); c.restore(); }
    blit(c, layer("schiff-reling", x0 - 20, RT - 60, x1 + 20, FT + 34, b => reling(b, x0 - 20, x1 + 20)));
    if (leben) flosse(c, s, q, g);
    for (const d of [-1, 1]) mast(c, d);
    if (!leben) return;
    const hell = g < JUBEL ? 1.25 : 1;
    for (const d of [-1, 1]) { fahne(c, d, t); tau(c, d, q, t, calm); }
    if (g < JUBEL && !calm) fontaene(c, q, g);
    kette(c, q, t, calm, hell);
    for (const d of [-1, 1]) laterne(c, M + d * 772, 62, 34, schwung(q, t, d, calm) * 1.15, 1.5, hell * (q.rest < 1.3 && !q.ohne && d === -q.d ? 1.5 : 1));
    kugeln(c, q); kanone(c, s, q, t, g);
  },
  lite(c, s) { this.mid(c, { ...s, lite: true }); },
  obs(c, o, q, t, el, z = {}) {
    if (o.t === "neigung") { tropfen(c, lage(o, el), z.calm); return true; }
    if (o.t === "kanone") { nuesse(c, o, el); return true; }
    if (o.t === "fass") { const p = fassX(o, el); fass(c, p, G - o.r, o.r, (p - o.cx) / o.r); return true; }
    if (o.t === "ring") { rettungsring(c, o, el); return true; }
    return false;
  },
  air(c, s) { // Leuchtplankton steigt auf
    const t = s.calm ? 2 : s.t, w = s.x1 - s.x0; c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(130,255,215,.75)";
    for (let i = 0; i < 20; i++) { const [a, b] = streu(i + 3), y = 420 - ((b + t * 0.02) % 1) * 470; c.beginPath(); c.arc(s.x0 + a * w + Math.sin(t * 0.6 + i) * 18, y, 1.5 + (i % 3) * 0.9, 0, TAU); c.fill(); }
    c.restore();
  },
});

function bank(b, x, y, k, col) {
  const p = c => { for (const [dx, dy, r] of [[-120, 10, 26], [-70, -8, 38], [-10, -20, 46], [56, -6, 38], [112, 10, 26]]) { c.moveTo(x + (dx + r) * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } c.rect(x - 122 * k, y + 6 * k, 236 * k, 30 * k); };
  b.fillStyle = "#93b6e6"; b.save(); b.translate(0, -4); b.beginPath(); p(b); b.fill(); b.restore(); b.fillStyle = col; b.beginPath(); p(b); b.fill();
}
function insel(b, x, y, k) {
  b.save(); b.translate(x, y); b.scale(k, Math.abs(k)); const col = "#27317f"; b.fillStyle = col; b.beginPath(); b.moveTo(-100, 0); b.quadraticCurveTo(-50, -34, -6, -26); b.quadraticCurveTo(40, -40, 100, 0); b.fill();
  b.strokeStyle = col; b.lineWidth = 6; b.lineCap = "round"; for (const [a, h, l] of [[-24, 74, -12], [8, 58, 12]]) { b.beginPath(); b.moveTo(a, -20); b.quadraticCurveTo(a, -h * 0.6, a + l, -h); b.stroke(); for (let i = 0; i < 5; i++) { const q = -2.9 + i * 0.68; b.beginPath(); b.moveTo(a + l, -h); b.quadraticCurveTo(a + l + Math.cos(q) * 20, -h + Math.sin(q) * 22 - 4, a + l + Math.cos(q) * 34, -h + Math.sin(q) * 14 + 12); b.stroke(); } }
  shape(b, box(48, -32, 12, 16, 2), "#ffc766", null); b.restore();
}
function deck(b, R, L0) {
  const w = R.x1 - R.x0; b.fillStyle = "#7f4b4c"; b.fillRect(R.x0, FT, w, R.y1 - FT); L0.pitch(b, R, "#87504c", "#7a4649", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  const kb = (R.y1 - VY) / (G - VY), n = 32, r = rng(9);
  for (let i = -20; i < n + 20; i++) {
    const x = i * W / n, X = y => at(x, y); b.strokeStyle = "rgba(38,18,58,.6)"; b.lineWidth = 3.5; b.beginPath(); b.moveTo(px(x), FT); b.lineTo(M + (x - M) * kb, R.y1); b.stroke();
    b.strokeStyle = "rgba(255,206,150,.2)"; b.lineWidth = 2; b.beginPath(); b.moveTo(px(x) + 3, FT); b.lineTo(M + (x + 3 - M) * kb, R.y1); b.stroke();
    // Stöße der Planken mit zwei Holzdübeln
    for (let y = FT + r(10, 90); y < R.y1; y += r(110, 190)) { const xa = X(y), xb = at(x + W / n, y); b.strokeStyle = "rgba(38,18,58,.55)"; b.lineWidth = 3; b.beginPath(); b.moveTo(xa, y); b.lineTo(xb, y); b.stroke(); b.fillStyle = "rgba(255,206,150,.32)"; for (const dy of [-8, 8]) for (const u of [0.25, 0.75]) { b.beginPath(); b.ellipse(xa + (xb - xa) * u, y + dy, 2.6, 1.7, 0, 0, TAU); b.fill(); } }
    if (r() < 0.45) { const y = r(FT + 40, G + 40), xm = at(x + W / n / 2, y); b.strokeStyle = "rgba(38,18,58,.22)"; b.lineWidth = 2.4; for (const k of [5, 10]) { b.beginPath(); b.ellipse(xm, y, k, k * 2.4, 0, 0, TAU); b.stroke(); } }
  }
  b.fillStyle = lin(b, FT, FT + 110, [[0, "rgba(22,12,70,.6)"], [1, "rgba(22,12,70,0)"]]); b.fillRect(R.x0, FT, w, 110);
  // Licht: Mond in der Mitte kühl, unter den Laternen warme Teiche
  b.globalCompositeOperation = "lighter"; glow(b, M, 500, 520, "120,130,200", 0.2, 0.42); for (const d of [-1, 1]) { glow(b, M + d * 640, 500, 520, "255,140,40", 0.32, 0.46); glow(b, M + d * 250, 410, 280, "255,150,40", 0.2, 0.3); }
  b.restore(); L0.fieldLines(b, "rgba(255,238,205,.8)", R); L0.front(b, R, "", "#1a0f45", "", true);
}
function wellen(c, t, x0, x1) {
  const reihe = (key, y, amp, per, hell, tief, off) => tile(c, layer(key, 0, y - amp - 6, per, y + 40, b => {
    const n = 4, p = zu => { b.beginPath(); for (let x = 0; x <= per; x += per / 150) { const u = (((x / per * n) % 1) + 1) % 1; b.lineTo(x, y - amp * (1 - Math.abs(u * 2 - 1) ** 1.6) + amp * 0.4); } if (zu) { b.lineTo(per, y + 40); b.lineTo(0, y + 40); b.closePath(); } };
    p(true); b.fillStyle = tief; b.fill(); p(); b.strokeStyle = hell; b.lineWidth = 3; b.stroke();
  }), off, x0, x1);
  reihe("schiff-w1", 196, 7, 620, "rgba(120,235,215,.55)", "rgba(36,130,172,.5)", t * 9); reihe("schiff-w2", 226, 11, 760, "rgba(130,255,220,.8)", "rgba(26,112,164,.6)", -t * 14); reihe("schiff-w3", 268, 14, 900, "#9dffe2", "rgba(34,170,170,.7)", t * 20);
}
// ---------- Wal ----------
const NASE = 236;   // Abstand der Nasenspitze zur Mitte
/** Höhe des Wals über seiner Ruhelage (0 = Kinn liegt auf, > 0 abgetaucht) und Seite */
function walY(q) {
  if (q.ohne) return [0, q.d];
  if (q.rest < 1.5) return [330 - 214 * eo((1.5 - q.rest) / 0.7), -q.d];         // lugt schon auf der neuen Seite
  if (q.rest < 2.4) return [350 * smooth((2.4 - q.rest) / 0.8), q.d];
  const p = q.p; if (!q.k && p < 0.1) return [116, q.d];
  return [p < 0.35 ? 116 - 166 * eo(p / 0.35) : p < 0.7 ? -50 + 50 * ((p - 0.35) / 0.35) ** 2 + (p > 0.6 ? 6 : 0) : 7 * Math.exp(-(p - 0.7) * 4) * Math.cos((p - 0.7) * 11), q.d];
}
const WP = c => { c.moveTo(-1000, 150); c.bezierCurveTo(-860, 20, -760, -120, -560, -192); c.bezierCurveTo(-400, -250, -190, -262, -84, -226); c.bezierCurveTo(10, -190, 34, -128, 22, -84); c.bezierCurveTo(36, -44, 14, -4, -46, 4); c.lineTo(-60, 150); c.closePath(); };
function wal(c, s, q, t, g) {
  const jub = g < JUBEL, [y0, d] = walY(q), atem = s.calm ? 0 : Math.sin(t * 1.3) * 4, y = jub ? Math.min(y0, 20) - (s.calm ? 0 : Math.abs(Math.sin(g * 5)) * 26 * clamp((JUBEL - g) / 1, 0, 1)) : y0 + (y0 < 100 ? Math.min(0, atem) : 0);
  if (y > 325) return;
  c.save(); c.translate(M + d * NASE, RT); c.scale(-d, 1);
  glow(c, -300, 60, 460, "90,255,210", 0.55, 0.3);
  const ruhig = y0 > 60 && !jub;
  c.translate(0, y);
  blit(c, layer("schiff-wal", -1010, -275, 50, 110, b => {
    shape(b, WP, lin(b, -250, 60, [[0, "#7fa0ff"], [0.35, "#5573e6"], [1, "#3647b4"]]), L, 7);
    inside(b, WP, () => {
      // heller Bauch mit Furchen
      b.beginPath(); b.moveTo(40, -72); b.bezierCurveTo(-40, -34, -150, -26, -236, -66); b.bezierCurveTo(-330, -10, -460, 10, -640, 170); b.lineTo(40, 170); b.closePath(); b.fillStyle = "#d9fff0"; b.fill();
      b.strokeStyle = "#8fcfd0"; b.lineWidth = 5; for (let i = 0; i < 5; i++) { b.beginPath(); b.moveTo(22 - i * 12, -46 + i * 17); b.bezierCurveTo(-90, -4 + i * 19, -220, 2 + i * 21, -330 - i * 18, 4 + i * 26); b.stroke(); }
      // Mondkante oben, Schatten hinten
      b.strokeStyle = "rgba(206,240,255,.75)"; b.lineWidth = 11; b.beginPath(); b.moveTo(-600, -164); b.bezierCurveTo(-400, -238, -190, -248, -88, -213); b.bezierCurveTo(-30, -192, 0, -160, 10, -126); b.stroke();
      b.fillStyle = linX(b, -1000, -420, [[0, "rgba(24,20,90,.75)"], [1, "rgba(24,20,90,0)"]]); b.fillRect(-1000, -280, 580, 420);
    });
    // Lächeln
    b.strokeStyle = L; b.lineWidth = 8; b.lineCap = "round"; b.beginPath(); b.moveTo(20, -82); b.bezierCurveTo(-50, -40, -160, -30, -238, -72); b.quadraticCurveTo(-262, -88, -268, -112); b.stroke();
    b.fillStyle = "rgba(255,128,150,.62)"; b.beginPath(); b.ellipse(-296, -66, 36, 20, 0, 0, TAU); b.fill();
    // Sternbild auf der Haut
    const S = [[-520, -128], [-456, -172], [-388, -150], [-330, -196], [-252, -206], [-404, -88]]; b.strokeStyle = "rgba(170,255,226,.6)"; b.lineWidth = 3; b.beginPath(); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]]) { b.moveTo(...S[i]); b.lineTo(...S[j]); } b.stroke();
    S.forEach(([x, y], i) => { glow(b, x, y, 26, "150,255,220", 0.8); shape(b, star(x, y, i % 2 ? 9 : 13, i % 2 ? 4 : 5.5), "#e9fff6", null); });
    b.fillStyle = "rgba(190,255,232,.7)"; for (const [x, y, r] of [[-150, -190, 5], [-120, -170, 3.5], [-96, -192, 4], [-600, -96, 5], [-640, -60, 4], [-478, -96, 4], [-350, -122, 3.5]]) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); }
    b.strokeStyle = L; b.lineWidth = 7; b.beginPath(); b.moveTo(-226, -243); b.quadraticCurveTo(-204, -234, -184, -244); b.stroke();
  }));
  // Auge folgt dem Ball
  const ball = s.view && s.view.b, ex = -206, ey = -124, by = ball ? ball.y - RT : 100, zx = clamp(((ball ? -d * (ball.x - (M + d * NASE)) : 300) - ex) / 420, -1, 1), zy = clamp((by - y - ey) / 420, -1, 1);
  if (jub) { c.strokeStyle = L; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); c.arc(ex, ey + 14, 30, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); } else {
    const zu = !s.calm && !ruhig && Math.sin(t * 0.9) > 0.99;
    if (zu) { c.strokeStyle = L; c.lineWidth = 8; c.beginPath(); c.arc(ex, ey - 8, 30, 0.2, Math.PI - 0.2); c.stroke(); } else {
      shape(c, ell(ex, ey, 34, 38), "#ffffff", L, 7); shape(c, ell(ex + zx * 11, ey + zy * 11, 21, 25), "#1b1140", null); shape(c, ell(ex + zx * 11 + 7, ey + zy * 11 - 9, 8), "#fff", null); shape(c, ell(ex + zx * 11 - 8, ey + zy * 11 + 9, 4), "#8fffe0", null);
      c.strokeStyle = L; c.lineWidth = 7; c.beginPath(); c.moveTo(ex - 34, ey - 54); c.quadraticCurveTo(ex, ey - 72, ex + 34, ey - 58); c.stroke();
    }
  }
  c.restore();
  // Ankündigung: Blasen am neuen Platz
  if (ruhig && !s.calm) { c.fillStyle = "rgba(200,255,238,.9)"; c.strokeStyle = "rgba(30,110,130,.8)"; c.lineWidth = 2.5; for (let i = 0; i < 12; i++) { const u = (t * 0.9 + i * 0.618) % 1, x = M + d * (NASE + 20 + (i * 71) % 420); c.beginPath(); c.arc(x, RT + 10 - u * 74, (3 + (i % 4) * 2.4) * (1 - u * 0.4), 0, TAU); c.fill(); c.stroke(); } }
}
function flosse(c, s, q, g) {
  const jub = g < JUBEL, [y, d] = walY(q); if (!jub && y > 60) return;
  c.save(); c.translate(M + d * (NASE + 330), RT - 8 + Math.min(0, y)); c.scale(-d, 1); if (jub && !s.calm) c.rotate(-0.5 - Math.sin(g * 11) * 0.22);
  blit(c, layer("schiff-flosse", -100, -50, 110, 96, b => { const p = c => { c.moveTo(-70, -14); c.bezierCurveTo(-30, -44, 50, -36, 76, 4); c.bezierCurveTo(98, 40, 84, 80, 62, 78); c.bezierCurveTo(40, 40, -10, 24, -60, 26); c.closePath(); }; shape(b, p, lin(b, -30, 80, [[0, "#7694fa"], [1, "#4459cc"]]), L, 7); inside(b, p, () => { b.strokeStyle = "rgba(206,240,255,.7)"; b.lineWidth = 8; b.beginPath(); b.moveTo(-40, -22); b.bezierCurveTo(10, -36, 50, -20, 70, 14); b.stroke(); }); }));
  c.restore();
}
/** Schwanzflosse vor dem Mond, wenn der Wal unter dem Schiff die Seite wechselt */
function fluke(c, q, t, calm) {
  if (q.ohne || q.rest > 1.95 || q.rest < 0.55) return;
  const u = (1.95 - q.rest) / 1.4, h = Math.sin(clamp(u, 0, 1) * Math.PI) ** 0.7, x = M + q.d * (236 - 60 * u);
  c.save(); c.translate(x, RT + 170 - h * 262); c.rotate(-q.d * (u - 0.5) * 0.35);
  glow(c, 0, 30, 170, "90,255,210", 0.5 * h, 0.4);
  blit(c, layer("schiff-fluke", -150, -130, 150, 220, b => {
    const p = c => { c.moveTo(-26, 220); c.bezierCurveTo(-24, 80, -14, 20, -22, -10); c.bezierCurveTo(-60, -14, -122, -36, -140, -108); c.bezierCurveTo(-90, -96, -30, -96, 0, -52); c.bezierCurveTo(30, -96, 90, -96, 140, -108); c.bezierCurveTo(122, -36, 60, -14, 22, -10); c.bezierCurveTo(14, 20, 24, 80, 26, 220); c.closePath(); };
    shape(b, p, lin(b, -110, 200, [[0, "#6f8ff8"], [0.5, "#4a62d6"], [1, "#3647b4"]]), L, 7); inside(b, p, () => { b.strokeStyle = "rgba(206,240,255,.7)"; b.lineWidth = 9; b.beginPath(); b.moveTo(-134, -98); b.bezierCurveTo(-90, -88, -30, -84, 0, -42); b.bezierCurveTo(30, -84, 90, -88, 134, -98); b.stroke(); });
  }));
  if (!calm) { c.fillStyle = "#b5ffe8"; for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2, v = (u * 1.5 + i * 0.21) % 1; c.beginPath(); c.arc(a * 130, -96 + v * v * 190, 5 * (1 - v * 0.5), 0, TAU); c.fill(); } }
  c.restore();
}
/** Torjubel: Fontäne aus Leuchtwasser und Sternen */
function fontaene(c, q, g) {
  const k = clamp(g / 0.3, 0, 1) * clamp((JUBEL - g) / 0.8, 0, 1); if (k <= 0) return;
  const d = walY(q)[1], h = 132 * k * (1 + Math.sin(g * 9) * 0.05); c.save(); c.translate(M + d * (NASE + 205), RT - 262); c.scale(-d, 1); c.lineCap = "round";
  for (const [w, col] of [[40, L], [29, "#5fe3c6"], [12, "#eafff8"]]) for (const [e, f] of [[-1, 1], [1, 1], [-0.45, 1.25], [0.45, 1.25]]) {
    c.strokeStyle = col; c.lineWidth = w * (0.5 + 0.5 * k); c.beginPath(); c.moveTo(0, 24); c.bezierCurveTo(e * 10, -h * 0.9 * f, e * 70, -h * 1.25 * f, e * 150, -h * 0.35 * f); c.stroke(); }
  for (let i = 0; i < 24; i++) { const u = (g * 0.75 + i * 0.618) % 1, e = (i * 0.382 % 1) * 2 - 1, X = e * (40 + 250 * u), Y = -h * (0.7 + (i % 3) * 0.2) - Math.sin(u * Math.PI) * 70 + u * u * 190; c.globalAlpha = Math.min(1, (1 - u) * 5) * k; shape(c, i % 3 ? ell(X, Y, 6 + i % 4) : star(X, Y, 18, 7.6, 5, u * 5 + i), i % 3 ? "#b5ffe8" : "#ffd35e", L, 3); }
  c.restore();
}
/** Fliegende Fische springen über den Mond */
function fische(c, g) {
  for (let i = 0; i < 4; i++) { const u = (g - i * 0.42) / 1.7; if (u <= 0 || u >= 1) continue; const X = M + (u - 0.5) * 860, Y = 250 - Math.sin(u * Math.PI) * (250 + i * 26), a = Math.atan2(-Math.cos(u * Math.PI) * 3, 3); c.save(); c.translate(X, Y); c.rotate(a); c.scale(1.35, 1.35); shape(c, poly([[-24, 0], [-48, -17], [-40, 0], [-48, 17]]), "#ff8f86", L, 3); shape(c, ell(0, 0, 30, 14), "#ff8f86", L, 4); shape(c, poly([[8, -6], [-24, -38], [-12, -4]]), "#d9fff0", L, 4); shape(c, ell(16, -3, 4), L, null); c.restore(); }
}
// ---------- Schiff ----------
function reling(b, x0, x1) {
  const holz = lin(b, RT, RT + 24, [[0, "#ffc27a"], [0.3, "#c97b52"], [1, "#8c4d4a"]]);
  for (let i = -16; i <= 16; i++) { if (!i) continue; const x = M + i * 62 - Math.sign(i) * 6; if (x < x0 || x > x1) continue; const p = c => { c.moveTo(x - 9, RT + 20); c.quadraticCurveTo(x - 4, RT + 34, x - 13, RT + 50); c.quadraticCurveTo(x - 14, RT + 62, x - 8, RT + 72); c.lineTo(x + 8, RT + 72); c.quadraticCurveTo(x + 14, RT + 62, x + 13, RT + 50); c.quadraticCurveTo(x + 4, RT + 34, x + 9, RT + 20); c.closePath(); }; shape(b, p, linX(b, x - 14, x + 14, [[0, "#d98a55"], [0.45, "#a25c4c"], [1, "#6a3850"]]), L, 4); }
  shape(b, box(x0 - 10, RT + 68, x1 - x0 + 20, 20, 3), "#84495a", L, 4.5); b.fillStyle = "rgba(255,190,120,.5)"; b.fillRect(x0, RT + 71, x1 - x0, 4);
  shape(b, box(x0 - 10, RT, x1 - x0 + 20, 24, 8), holz, L, 5);
  for (const d of [-1, 1]) for (const k of [0.94, 2.42]) { const x = M + d * 240 * k; shape(b, box(x - 17, RT - 18, 34, 106, 5), linX(b, x - 17, x + 17, [[0, "#e59a5e"], [0.5, "#a9604e"], [1, "#733c50"]]), L, 5); shape(b, ell(x, RT - 24, 17, 15), "#ffc766", L, 5); }
}
/** Mast mit gerefftem Segel, Wanten und Mastkorb-Taue; Ebene je Seite */
function mast(c, d) {
  blit(c, layer("schiff-mast" + d, d < 0 ? M - 1240 : M + 420, -420, d < 0 ? M - 420 : M + 1240, FT + 30, b => {
    const x = M + d * 690;
    // Wanten nach außen
    const o = [x + d * 4, -430], u = [x + d * 100, x + d * 330]; b.strokeStyle = L; b.lineCap = "round";
    for (const [w, col] of [[8, L], [4, "#c99a78"]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); for (let i = 0; i < 4; i++) { b.moveTo(...o); b.lineTo(u[0] + (u[1] - u[0]) * i / 3, RT + 6); } for (let k = 3; k < 15; k++) { const f = k / 15, y = o[1] + (RT + 6 - o[1]) * f; b.moveTo(o[0] + (u[0] - o[0]) * f, y); b.quadraticCurveTo(o[0] + ((u[0] + u[1]) / 2 - o[0]) * f, y + 7, o[0] + (u[1] - o[0]) * f, y); } b.stroke(); }
    shape(b, c => { c.moveTo(x - 27, FT + 14); c.lineTo(x - 21, -430); c.lineTo(x + 21, -430); c.lineTo(x + 27, FT + 14); c.closePath(); }, linX(b, x - 27, x + 27, d < 0 ? [[0, "#5d3450"], [0.65, "#a8634f"], [1, "#eda766"]] : [[0, "#eda766"], [0.35, "#a8634f"], [1, "#5d3450"]]), L, 6);
    for (const y of [20, 176]) { shape(b, box(x - 30, y, 60, 30, 6), "#d8b48c", L, 4.5); b.strokeStyle = "rgba(90,50,60,.6)"; b.lineWidth = 3; b.beginPath(); for (const k of [10, 20]) { b.moveTo(x - 28, y + k); b.lineTo(x + 28, y + k); } b.stroke(); }
    shape(b, box(x - 40, FT - 6, 80, 24, 6), "#84495a", L, 5);
    // Rah und gerefftes Segel
    const ya = -196, xa = x - 250, xb = x + 250; shape(b, box(xa - 24, ya - 10, 548, 20, 10), "#9a5a50", L, 5);
    for (let i = 0; i < 5; i++) { const s0 = xa + i * 100; shape(b, c => { c.moveTo(s0 + 2, ya + 4); c.bezierCurveTo(s0 + 6, ya + 62, s0 + 94, ya + 62, s0 + 98, ya + 4); c.closePath(); }, lin(b, ya, ya + 52, [[0, "#fff0cf"], [1, "#c9a4b4"]]), L, 5); b.strokeStyle = "rgba(110,70,110,.45)"; b.lineWidth = 3; for (const e of [26, 50, 74]) { b.beginPath(); b.moveTo(s0 + e, ya + 10); b.lineTo(s0 + e, ya + 36); b.stroke(); } }
    for (let i = 0; i <= 5; i++) shape(b, box(xa + i * 100 - 6, ya - 14, 12, 34, 5), "#ffc766", L, 4);
    shape(b, box(x - 27, ya - 16, 54, 32, 6), "#d8b48c", L, 5);
    const lx = M + d * 772; shape(b, box(Math.min(x, lx) - 2, 50, Math.abs(lx - x) + 10, 12, 5), "#ffc766", L, 4.5);   // Arm der großen Laterne
  }));
}
/** Schiffsflagge in Teamfarbe: Ball über gekreuzten Knochen */
function fahne(c, d, t) {
  const x = M + d * 662, y = -118, w = 176, h = 106, l = layer("schiff-fahne" + d, 0, 0, w, h, b => {
    b.fillStyle = d < 0 ? "#ff6b1a" : "#18b4d2"; b.fillRect(0, 0, w, h); b.fillStyle = "rgba(20,10,60,.18)"; b.fillRect(0, h - 16, w, 16); b.strokeStyle = "#fff4dc"; b.lineCap = "round"; b.lineWidth = 13; for (const e of [-1, 1]) { b.beginPath(); b.moveTo(88 - 40, 54 + e * 26); b.lineTo(88 + 40, 54 - e * 26); b.stroke(); for (const f of [-1, 1]) for (const g of [-5, 5]) { b.fillStyle = "#fff4dc"; b.beginPath(); b.arc(88 + f * 44 + g * 0.7, 54 - f * e * 28 + g * f * e, 8, 0, TAU); b.fill(); } }
    shape(b, ell(88, 54, 28), "#fff4dc", L, 5); shape(b, star(88, 54, 12, 9.7, 5), L, null); b.strokeStyle = L; b.lineWidth = 4; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; b.beginPath(); b.moveTo(88 + Math.cos(a) * 11, 54 + Math.sin(a) * 11); b.lineTo(88 + Math.cos(a) * 26, 54 + Math.sin(a) * 26); b.stroke(); }
  });
  const f = u => Math.sin(t * 2.6 - u * 5) * 9 * u, n = 16; c.save(); c.translate(x, y); c.scale(-d, 1);
  if (l.cv) for (let i = 0; i < n; i++) c.drawImage(l.cv, i * l.cv.width / n, 0, l.cv.width / n, l.cv.height, i * w / n, f(i / n), w / n + 0.8, h); else blit(c, l);
  c.lineJoin = "round"; c.strokeStyle = L; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(i * w / n, f(i / n)); for (let i = n; i >= 0; i--) c.lineTo(i * w / n, h + f(i / n)); c.closePath(); c.stroke();
  c.restore();
}
function laterne(c, x, y, len, a, k, hell = 1) {
  c.save(); c.translate(x, y); c.rotate(-a); c.strokeStyle = L; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke(); c.translate(0, len); c.scale(k, k);
  c.globalAlpha = Math.min(1, 0.8 * hell); blit(c, layer("schiff-schein", -110, -80, 110, 140, b => glow(b, 0, 28, 108, "255,176,80", 0.85), 0.5)); c.globalAlpha = 1;
  if (hell > 1.3) blit(c, layer("schiff-schein", -110, -80, 110, 140, b => glow(b, 0, 28, 108, "255,176,80", 0.85), 0.5));
  blit(c, layer("schiff-laterne" + (k > 1.2 ? "g" : ""), -26, -12, 26, 66, b => { shape(b, box(-5, -8, 10, 10, 3), "#ffc766", L, 3); shape(b, poly([[-20, 12], [-10, 0], [10, 0], [20, 12]]), "#c97b3a", L, 3.6); shape(b, box(-16, 12, 32, 34, 7), lin(b, 12, 46, [[0, "#fff6c4"], [1, "#ffb13d"]]), L, 3.6); shape(b, ell(0, 31, 6, 10), "#fff", null); shape(b, box(-19, 45, 38, 9, 3), "#c97b3a", L, 3.6); }));
  c.restore();
}
/** Laternenkette von Mast zu Mast */
function kette(c, q, t, calm, hell) {
  const y = u => -92 + (1 - (2 * u - 1) ** 2) * 78, X = u => M - 664 + u * 1328, v = q.n * 16;
  c.strokeStyle = L; c.lineWidth = 6; const zug = () => { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(X(i / 20) + v * Math.sin(i / 20 * Math.PI), y(i / 20)); c.stroke(); }; zug(); c.strokeStyle = "#d8b48c"; c.lineWidth = 2.6; zug();
  for (let i = 0; i < 6; i++) { const u = [0.2, 0.32, 0.44, 0.56, 0.68, 0.8][i]; laterne(c, X(u) + v * Math.sin(u * Math.PI), y(u), 14, schwung(q, t, i, calm) * 1.25, 0.95, hell); }
}
/** Lose Tauenden am Mast */
function tau(c, d, q, t, calm) {
  const x = M + d * 642, a = schwung(q, t, d * 2, calm), y = 44; for (const [w, col] of [[11, L], [6, "#e8c79a"]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + a * 24, y + 60, x + a * 150, y + 122); c.stroke(); }
  shape(c, ell(x + a * 150, y + 124, 10, 11), "#e8c79a", L, 4);
}
/** Leuchtende Fischerkugeln aus Glas rollen hinten übers Deck zur tiefen Seite */
function kugeln(c, q) {
  [[0, 21], [46, 17], [88, 23], [134, 18]].forEach(([dx, r], i) => {
    const seite = q.roll, X = M + seite * 510 + (dx - 67) * (1 + (1 - Math.abs(seite)) * 1.2), y = 352 - r + 14, sp = X / r;
    c.fillStyle = "rgba(20,8,50,.45)"; c.beginPath(); c.ellipse(X, y + r, r * 1.05, 5, 0, 0, TAU); c.fill();
    const l = layer("schiff-kugel" + i, -r * 2.2, -r * 2.2, r * 2.2, r * 2.2, b => { glow(b, 0, 0, r * 2.1, "110,255,214", 0.6); shape(b, ell(0, 0, r), lin(b, -r, r, [[0, "#d6fff2"], [0.5, "#5fe8c4"], [1, "#1f9f9c"]]), L, 4); });
    blit(c, l, X, y); inside(c, ell(X, y, r - 2), () => { c.save(); c.translate(X, y); c.rotate(sp); c.strokeStyle = "rgba(27,17,64,.55)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, r * 0.7, r, 0); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.7, 0, 0, r); c.stroke(); c.restore(); });
    c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(X - r * 0.35, y - r * 0.42, r * 0.24, r * 0.15, -0.6, 0, TAU); c.fill();
  });
}
// ---------- Kanone ----------
/** Was die Kanone gerade tut: seit dem Schuss u (negativ: Lunte brennt), Art */
function schuss(s, q) {
  const o = s.st && s.st.obs && s.st.obs.find(x => x.t === "kanone"); if (!o) return null;
  const art = k => o.art === "beides" ? (k % 2 ? "nuss" : "konfetti") : o.art, u = SCHUSS - q.rest;
  if (u >= -LUNTE) return { u, art: art(q.k) };
  return q.k ? { u: q.p + SCHUSS, art: art(q.k - 1) } : null;
}
function kanone(c, s, q, t, g) {
  const f = schuss(s, q), u = f ? f.u : 9, glimmt = u < 0, stoss = u >= 0 && u < 0.5 ? Math.exp(-u * 7) : 0, bauch = glimmt ? 1 + 0.06 * (1 + u / LUNTE) + (s.calm ? 0 : Math.sin(t * 15) * 0.012) : 1 - stoss * 0.12, x = M, y = FT + 22;
  if (f && u >= 0 && f.art === "konfetti" && u < 3.4) konfetti(c, u, s.calm);
  c.fillStyle = "rgba(20,8,50,.5)"; c.beginPath(); c.ellipse(x, y + 1, 84, 10, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.save(); c.scale(2 - bauch, bauch); c.translate(0, stoss * 12);
  blit(c, layer("schiff-kanone", -80, -152, 80, 6, b => {
    const rohr = c => { c.moveTo(-36, -30); c.bezierCurveTo(-46, -70, -34, -96, -34, -122); c.lineTo(34, -122); c.bezierCurveTo(34, -96, 46, -70, 36, -30); c.closePath(); };
    shape(b, rohr, linX(b, -42, 42, [[0, "#3a3f86"], [0.35, "#7580d0"], [0.55, "#4a50a0"], [1, "#262a66"]]), L, 6); shape(b, box(-43, -136, 86, 22, 9), "#ffc766", L, 6); shape(b, ell(0, -134, 32, 7), "#1b1140", L, 4); shape(b, box(-42, -72, 84, 13, 6), "#ffc766", L, 5); shape(b, star(0, -92, 13, 5.6), "#ffe9a8", null);
    shape(b, box(-62, -40, 124, 30, 9), "#a9604e", L, 6); b.fillStyle = "rgba(255,196,130,.6)"; b.fillRect(-54, -36, 108, 5); for (const e of [-1, 1]) { shape(b, ell(e * 44, -17, 18), "#d98a55", L, 6); shape(b, ell(e * 44, -17, 6), "#ffc766", L, 4); }
  })); c.restore();
  if (glimmt) { const k = -u / LUNTE, a = 0.4 + k * 0.9, X = 47 + Math.sin(k * 3) * 6 * k, Y = -66 - k * 34; c.strokeStyle = L; c.lineWidth = 5; c.beginPath(); c.moveTo(38, -62); c.quadraticCurveTo(52, -66, X, Y); c.stroke(); glow(c, X, Y, 40, "255,190,80", 0.9); shape(c, star(X, Y, 17, 7, 6, s.calm ? 0 : t * 5), "#fff0b0", "#ff8a2b", 4); }
  if (stoss > 0.03) { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.27, v = (26 + (i * 5 % 9) * 5) * (0.8 + u * 4); shape(c, ell(Math.cos(a) * v, -138 + Math.sin(a) * v * 0.75, (30 - (i * 5 % 9) * 2) * (1 - u * 1.5) + 4), i % 2 ? "#fff3d6" : "#ffd08a", null); } }
  c.restore();
  krake(c, x + 122, y - 2, t, g < JUBEL ? "hurra" : glimmt ? "zu" : u < 0.7 ? "hurra" : "ruhe", q.n, s);
}
/** Kleine Krake als Kanonierin; hält sich vor dem Schuss die Augen zu */
function krake(c, x, y, t, wie, n, s) {
  const hop = wie === "hurra" && !s.calm ? Math.abs(Math.sin(t * 7)) * 16 : 0, col = "#ff8f86", dk = "#d85a72"; c.save(); c.translate(x, y - hop); c.rotate(n * 0.1); c.lineCap = "round";
  for (const [w, k] of [[17, L], [10, dk]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (const e of [-26, -9, 9, 26]) { c.moveTo(e * 0.6, -20); c.quadraticCurveTo(e, -4, e * 1.35 + n * 5, -5); } c.stroke(); }
  shape(c, c2 => { c2.moveTo(-30, -22); c2.bezierCurveTo(-46, -92, 46, -92, 30, -22); c2.quadraticCurveTo(0, -8, -30, -22); }, lin(c, -76, -14, [[0, "#ffb3a0"], [1, col]]), L, 5);
  shape(c, c2 => { c2.moveTo(-31, -62); c2.quadraticCurveTo(0, -94, 31, -62); c2.quadraticCurveTo(0, -72, -31, -62); }, "#3d49a8", L, 4.5); shape(c, star(0, -76, 7, 3), "#ffd35e", null);   // Kopftuch
  const b = s.view && s.view.b, bx = b ? clamp((b.x - x) / 400, -1, 1) * 3 : 0;
  if (wie !== "zu") for (const e of [-1, 1]) { shape(c, ell(e * 12, -42, 8, 9), "#fff", L, 3.5); shape(c, ell(e * 12 + bx, -41, 4, 5), L, null); }
  c.lineWidth = 3.5; c.strokeStyle = L; if (wie === "hurra") shape(c, ell(0, -26, 6, 6), "#8c2f55", L, 3); else { c.beginPath(); c.arc(0, -31, 6, 0.3, Math.PI - 0.3); c.stroke(); }
  for (const [w, k] of [[16, L], [9, col]]) { c.strokeStyle = k; c.lineWidth = w; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * 29, -28); if (wie === "zu") c.quadraticCurveTo(e * 46, -48, e * 13, -42); else if (wie === "hurra") c.quadraticCurveTo(e * 50, -40, e * 47, -76); else c.quadraticCurveTo(e * 46, -24, e * 42, -8); c.stroke(); } }
  c.restore();
}
const BUNT = ["#ffd35e", "#8fffe0", "#ff8f86", "#fff4dc", "#8ea6ff"];
function konfetti(c, u, calm) {
  const z = calm ? 1 : u, aus = clamp((3.4 - u) / 0.8, 0, 1); c.globalAlpha = aus;
  for (let i = 0; i < 64; i++) { const [a, b] = streu(i + 2), v = 1 - Math.exp(-z * (2.2 + b)), X = M + (a * 2 - 1) * 520 * v + Math.sin(z * 3 + i) * 10, Y = 205 - (0.35 + b * 0.75) * 420 * v + z * z * 34; if (Y > FT) continue; c.save(); c.translate(X, Y); c.rotate(i + z * (2 + b * 2)); c.scale(1, 0.45 + 0.5 * Math.abs(Math.cos(z * 3 + i))); shape(c, i % 4 ? box(-8, -5, 16, 10, 2) : star(0, 0, 13, 5.5), BUNT[i % 5], L, 2.5); c.restore(); }
  c.globalAlpha = 1;
}
/** Kokosnuss: Schuss nach oben, Aufschlag auf der Mittellinie (Zielring zeigt den Ort), rollt mit der Neigung davon */
const NR = 28;
function nuesse(c, o, el) {
  const q = lage(o.takt, el), f = schuss({ st: { obs: [o] } }, q); if (!f || f.art !== "nuss" || f.u < 0) return;
  const u = f.u, per = o.takt.per;
  for (const dx of o.dx) {
    const X0 = M + dx; let X = X0, Y, k = 1; const land = LANDET, a = u - land;
    if (u < 0.35) { k = 0.82; Y = 205 - u / 0.35 * 560; X = M + dx * u; } else if (u < 0.65) Y = -999; else if (a < 0) { const v = (u - 0.65) / (land - 0.65); Y = -360 + (G - NR + 360) * v * v; } else Y = G - NR - (a < 0.62 ? 110 * (1 - ((a - 0.31) / 0.31) ** 2) : a < 0.96 ? 30 * (1 - ((a - 0.79) / 0.17) ** 2) : 0);
    const r = u - SCHUSS - AN; let weg = r > 0 ? Math.min(r * r * 115, 460) : 0; X += q.d * weg; const seit = X * q.d, ende = M * q.d + 430;
    if (seit > ende) { const w = Math.sqrt((ende - X0 * q.d) / 115), e = r - w; if (e < 0.7) scherben(c, M + q.d * 430, e); continue; }
    if (a < 0) { const e = clamp(u / land, 0, 1); c.strokeStyle = "#ffd35e"; c.lineWidth = 5; c.setLineDash([16, 12]); c.beginPath(); c.ellipse(X0, G - 2, 66 - 28 * e, 15 - 6 * e, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = `rgba(20,8,50,${0.2 + 0.4 * e})`; c.beginPath(); c.ellipse(X0, G - 2, 12 + 18 * e, 3 + 4 * e, 0, 0, TAU); c.fill(); }
    else { c.fillStyle = "rgba(20,8,50,.45)"; c.beginPath(); c.ellipse(X, G - 1, 30, 7, 0, 0, TAU); c.fill(); if (a < 0.35) { c.fillStyle = `rgba(255,236,200,${1 - a / 0.35})`; for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X0 + e * (26 + a * 190 + i * 14), G - 6 - i * 8 * a * 3, 12 - i * 2, 0, TAU); c.fill(); } } }
    if (Y < -500) continue; c.save(); c.translate(X, Y); c.scale(k, k);
    if (u < land && u > 0.6) { c.fillStyle = "rgba(255,226,160,.55)"; c.beginPath(); c.moveTo(-20, -8); c.lineTo(0, -150); c.lineTo(20, -8); c.fill(); }
    c.rotate((X - X0) / NR + (a < 0 ? u * 5 : 0) + 0.3); blit(c, layer("schiff-nuss", -40, -52, 40, 40, nuss)); c.restore();
  }
}
function nuss(b) {
  const schopf = c => { c.moveTo(-13, -22); c.quadraticCurveTo(-16, -34, -22, -39); c.quadraticCurveTo(-8, -40, -4, -33); c.quadraticCurveTo(0, -44, 10, -43); c.quadraticCurveTo(6, -36, 9, -32); c.quadraticCurveTo(16, -38, 23, -34); c.quadraticCurveTo(14, -28, 14, -20); c.closePath(); };
  shape(b, schopf, "#e8b070", "#fff0cf", 9); shape(b, ell(0, 0, NR), "#a8643c", "#fff0cf", 9); shape(b, schopf, "#e8b070", L, 4.5); shape(b, ell(0, 0, NR - 1), lin(b, -NR, NR, [[0, "#e09a5a"], [1, "#96503a"]]), L, 5); b.strokeStyle = "rgba(255,214,160,.55)"; b.lineWidth = 3; b.lineCap = "round"; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 8 + (i % 3) * 6; b.beginPath(); b.moveTo(Math.cos(a) * r, Math.sin(a) * r); b.lineTo(Math.cos(a) * r + 6, Math.sin(a) * r + 4); b.stroke(); }
  for (const [x, y] of [[-8, -10], [8, -10], [0, 2]]) shape(b, ell(x, y, 4.2), L, null);
}
function scherben(c, x, e) {
  const k = 1 - e / 0.7; c.globalAlpha = clamp(k * 2, 0, 1); for (const d of [-1, 1]) { c.save(); c.translate(x + d * (18 + e * 130), G - 24 - Math.sin(clamp(e / 0.7, 0, 1) * Math.PI) * 70); c.rotate(d * e * 5); shape(c, b => { b.arc(0, 0, 26, 0, Math.PI); b.closePath(); }, "#a8643c", L, 5); shape(c, ell(0, 0, 26, 8), "#fffaf0", L, 4); c.restore(); }
  for (let i = 0; i < 6; i++) shape(c, star(x + (i - 2.5) * (14 + e * 60), G - 60 - e * 90 + (i % 2) * 30, 11 * k + 2, 5 * k + 1), "#ffd35e", L, 2.5); c.globalAlpha = 1;
}
/** Kleine Leuchtsterne (Wasserspritzer des Wals) rollen über die Planken zur tiefen Seite: Neigung dort, wo gespielt wird */
function tropfen(c, q, calm) {
  const st = Math.abs(q.n); if (st < 0.04) return; const X1 = W + 300, d = Math.sign(q.n), L1 = X1 + 300; c.lineCap = "round";
  const sp = [0, 1].map(k => layer("schiff-stern" + k, -26, -26, 26, 26, b => { glow(b, 0, 0, 25, "110,255,214", 0.6); shape(b, star(0, 0, 14, 7.4), k ? "#8dffe0" : "#d9fff4", L, 3.5); }));
  for (let i = 0; i < 14; i++) {
    const [a, b] = streu(i + 1), v = 190 + b * 160, x = (((a * L1 + (calm ? 0 : q.weg * v)) % L1) + L1) % L1 - 300, y = [672, 392, 692, 446, 680][i % 5] + b * 10, k = kAt(y) * (0.75 + b * 0.45);
    c.globalAlpha = st * 0.8; c.strokeStyle = "#8dffe0"; c.lineWidth = 3.5 * k; c.beginPath(); for (const [dy, l0, l] of [[-7, 20, 34], [5, 24, 56]]) { c.moveTo(x - d * l0 * k, y + dy * k); c.lineTo(x - d * (l0 + l * st) * k, y + dy * k); } c.stroke();
    c.globalAlpha = st; c.save(); c.translate(x, y); c.scale(k, k * 0.85); c.rotate(x / 16); blit(c, sp[i % 2]); c.restore();
  }
  c.globalAlpha = 1;
}
// ---------- Hindernisse ----------
const fassX = (o, el) => o.cx + lage(o.takt, el).roll * o.hub;
function fass(c, x, y, r, a) {
  c.fillStyle = "rgba(20,8,50,.45)"; c.beginPath(); c.ellipse(x, G, r * 1.1, 8, 0, 0, TAU); c.fill(); c.save(); c.translate(x, y); c.rotate(a);
  blit(c, layer("schiff-fass" + r, -r - 8, -r - 8, r + 8, r + 8, b => {
    shape(b, ell(0, 0, r + 2), "#fff0cf", null); shape(b, ell(0, 0, r - 2), "#ffc766", L, 5); shape(b, ell(0, 0, r - 10), "#2f9f9f", L, 4);
    inside(b, ell(0, 0, r - 12), () => { b.fillStyle = "#4fc9b8"; for (const k of [-2, 0, 2]) b.fillRect(k * r * 0.29 - r * 0.145, -r, r * 0.29, r * 2); b.strokeStyle = L; b.lineWidth = 3; for (let k = -2.5; k < 3; k++) { b.beginPath(); b.moveTo(k * r * 0.29, -r); b.lineTo(k * r * 0.29, r); b.stroke(); } });
    shape(b, star(0, 0, r * 0.46, r * 0.21), "#fff4dc", L, 4); for (let i = 0; i < 8; i++) shape(b, ell(Math.cos(i * TAU / 8 + 0.2) * (r - 6), Math.sin(i * TAU / 8 + 0.2) * (r - 6), 2.2), L, null);
  })); c.restore(); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.arc(x, y, r - 7, -2.5, -1.7); c.stroke();
}
function rettungsring(c, o, el) {
  const q = lage(o.takt, el), a = q.n * o.aus / o.len, X = o.cx + Math.sin(a) * o.len, Y = o.cy - o.len + Math.cos(a) * o.len, r = o.r;
  for (const [w, col] of [[9, L], [4.5, "#e8c79a"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(o.cx, o.cy - o.len); c.lineTo(X, Y - r + 6); c.stroke(); }
  c.save(); c.translate(X, Y); c.rotate(-a * 2); blit(c, layer("schiff-ring", -60, -60, 60, 60, b => {
    b.beginPath(); b.arc(0, 0, r, 0, TAU); b.arc(0, 0, r * 0.42, 0, TAU, true); b.fillStyle = "#fff4dc"; b.fill("evenodd"); for (let i = 0; i < 4; i++) { const m = i * TAU / 4 + Math.PI / 4; b.beginPath(); b.arc(0, 0, r, m - 0.4, m + 0.4); b.arc(0, 0, r * 0.42, m + 0.4, m - 0.4, true); b.closePath(); b.fillStyle = "#ff6f6b"; b.fill(); b.strokeStyle = L; b.lineWidth = 3; b.stroke(); }
    b.strokeStyle = L; b.lineWidth = 5.5; for (const k of [r, r * 0.42]) { b.beginPath(); b.arc(0, 0, k, 0, TAU); b.stroke(); } b.strokeStyle = "rgba(255,255,255,.75)"; b.lineWidth = 5; b.beginPath(); b.arc(0, 0, r - 9, -2.6, -1.5); b.stroke();
  })); c.restore();
}

/** Drei Layouts, dx wie in js/content/layouts.js (auf FIELD_REF) */
export function make(i) {
  const f = (W - 464) / 1056, takt = { t: "neigung", ...[{ per: 8, acc: 260 }, { per: 9, acc: 220 }, { per: 6.4, acc: 330 }][i], dir: -1 }, leer = { x: M, y: 0, cx: W / 2, cy: 0, w: 0, h: 0, vx: 0, vy: 0 };
  const out = [{ ...leer, ...takt }]; M = W / 2;
  if (i === 1) for (const s of [-1, 1]) out.push({ ...leer, t: "fass", cx: M + s * 190 * f, x: M + s * 190 * f, y: G - 42, cy: G - 42, r: 42, w: 84, h: 84, hub: 62 * f, takt });
  if (i === 2) for (const s of [-1, 1]) out.push({ ...leer, t: "ring", cx: M + s * 235 * f, x: M + s * 235 * f, y: 335, cy: 335, r: 48, k: 0.9, len: 620, aus: 66 * f, takt });
  out.push({ ...leer, t: "kanone", art: ["beides", "konfetti", "nuss"][i], dx: i === 2 ? [-150 * f, 150 * f] : [0], takt });
  return out;
}
/** Nur fürs Labor: Ball rollt am Boden mit der Neigung */
export function schritt(st, dt) { const o = st.obs.find(x => x.t === "neigung"), b = st.b; if (o && b.y > G - b.r - 3) b.vx = clamp(b.vx + lage(o, st.el || 0).n * o.acc * dt, -900, 900); }

const V = 14 / 60, um = t => t - V;
export const szenen = {
  ruhe: { t: um(3.2) },
  aktion: { t: um(16 + 1.65), ball: { x: 560, y: 618, vx: -260, vy: 0 }, a: { x: 400 }, b: { x: 1180 } },
  ansage: { t: um(8 - 0.75), a: { x: 480 }, b: { x: 1290 }, ball: { x: 700, y: 430 } },
  lunte: { t: um(16 - 3.1), ball: { x: 640, y: 420 } },
  einschlag: { t: um(16 - 1.45), ball: { x: 620, y: 380 }, a: { x: 460 }, b: { x: 1300 } },
  schuss: { t: um(16 - 2.62) },
  konfettischuss: { t: um(8 - 2.45), ball: { x: 1050, y: 420 } },
  schnell: { t: um(3.2), grafik: "low" },
  konfetti: { t: um(8 - 2.1), ball: { x: 1050, y: 420 } },
  tor: { t: 3.2, tor: 0, vor: 50, ball: { x: 1700, y: 600, vx: 0, vy: 0 } },
  layout2: { layout: 1, t: um(3.4), a: { x: 330 }, b: { x: 1430 }, ball: { x: 800, y: 470 } },
  layout3: { layout: 2, t: um(6.4 + 2.2), a: { x: 480 }, b: { x: 1290 }, ball: { x: 860, y: 420 } },
  "klein-ruhe": { t: um(3.2) },
  "klein-aktion": { t: um(16 + 1.65), ball: { x: 560, y: 618, vx: -260, vy: 0 }, a: { x: 400 }, b: { x: 1180 } },
};
