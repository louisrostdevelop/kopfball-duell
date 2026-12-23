// Bitte warten: Riesenschranke, Beben, eine haushohe Dampfwolke, und dann kommt der kleinste Zug der Welt.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, mix, poly, rohr, smooth } = K;
// Mit RAND zeichnet dieselbe Figur nur ihren weißen Aufkleberrand, wie ihn die Köpfe haben
let RAND = false;
const shape = (c, p, col, line, lw) => { if (RAND) { c.beginPath(); p(c); K.strich(c, 22, "#fff"); } else K.shape(c, p, col, line, lw); };
const strich = (c, w, col) => { if (!RAND) K.strich(c, w, col); };
const mitRand = (c, fn) => { RAND = true; try { fn(c); } finally { RAND = false; } fn(c); };
const ROT = "#e8433f", ROTD = "#b02a35", WEISS = "#ffffff", WEISSD = "#cfd8ee", DAMPF = "#fff3ea", DAMPFM = "#f5bfc4", DAMPFD = "#b987b0", TANNE = "#1f8a5b", TANNED = "#11583d", TANNEH = "#55c88c", GOLD = "#ffcf4a", GOLDD = "#d9932a", STAHL = "#8f9cbc", STAHLD = "#56628a", HOLZ = "#a8683a";
const form = (c, pfad, col, innen, lw = 5) => { if (RAND) return shape(c, pfad); shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { if (RAND) return; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);

/** Schrankenbaum, 0,0 = Drehpunkt, zeigt nach d; lampe: Ende blinkt nicht, leuchtet nur */
function baum(c, l, d, dick) {
  form(c, box(d > 0 ? -150 : 40, -dick * 0.8, 110, dick * 1.6, 12), STAHL, () => { c.fillStyle = STAHLD; c.fillRect(-200, 8, 400, 80); c.fillStyle = "#c5cfe6"; c.fillRect(-200, -dick * 0.8, 400, 13); }, 6);
  form(c, box(d > 0 ? -60 : -l, -dick / 2, l + 60, dick, dick * 0.3), WEISS, () => { c.fillStyle = ROT; for (let x = 60; x < l; x += 150) { c.beginPath(); c.moveTo(d * x, dick); c.lineTo(d * (x + 30), -dick); c.lineTo(d * (x + 105), -dick); c.lineTo(d * (x + 75), dick); c.fill(); } c.fillStyle = "rgba(60,20,70,.2)"; c.fillRect(-l - 80, dick * 0.2, 2 * l + 160, dick); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-l - 80, -dick * 0.36, 2 * l + 160, 8); }, 7);
  shape(c, ell(d * (l - 34), -dick * 0.5 - 17, 19), "#ff7a5c", INK, 5); fleck(c, d * (l - 34) - 6, -dick * 0.5 - 23, 6, 5, "#ffe3c4");
}
function pfosten(c, h) { // Antriebskasten mit großem Zahnrad
  form(c, box(-50, -h, 100, h, 14), "#f3f5fb", () => { c.fillStyle = WEISSD; c.fillRect(16, -h, 60, h); c.fillStyle = ROT; c.fillRect(-60, -46, 130, 24); }, 7); form(c, box(-68, -20, 136, 24, 7), STAHLD);
}
function kreuz(c, t) { // Andreaskreuz mit Glocke, 0,0 = Fuß, 600 hoch
  rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -470); }, 25, STAHL); form(c, box(-46, -18, 92, 22, 7), STAHLD);
  for (const r of [0.62, -0.62]) at(c, 0, -470, r, 1, () => form(c, poly([[-168, -26], [168, -26], [190, 0], [168, 26], [-168, 26], [-190, 0]]), WEISS, () => { c.fillStyle = ROT; c.fillRect(-200, -40, 72, 80); c.fillRect(128, -40, 72, 80); c.fillStyle = "rgba(50,40,100,.14)"; c.fillRect(-200, 8, 400, 30); }, 7));
  form(c, box(-86, -318, 172, 78, 34), "#2b3154", null, 6); for (const d of [-1, 1]) { shape(c, ell(d * 42, -279, 27), d > 0 ? "#ff5145" : "#6e2437", INK, 5); if (d > 0) { glow(c, 42, -279, 74, "255,90,70", 0.6); fleck(c, 34, -288, 8, 6, "#ffd9c9"); } }
  at(c, 0, -352, Math.sin(t * 26) * 0.1, 1, () => form(c, q => { q.moveTo(-32, 16); q.quadraticCurveTo(-26, -34, 0, -34); q.quadraticCurveTo(26, -34, 32, 16); q.closePath(); }, GOLD, () => fleck(c, 24, 4, 16, 34, GOLDD)));
}
/** Schwellen und zwei Schienen, unterschiedlich groß */
function gleis(c, x0, x1, y, g, col = "#c9d3ea") {
  for (let x = x0; x < x1; x += 44 * g) form(c, box(x, y - 7 * g, 19 * g, 30 * g, 4), HOLZ, null, 3.5);
  for (const d of [0, 17 * g]) { c.beginPath(); c.moveTo(x0, y + d); c.lineTo(x1, y + d); strich(c, 11 * g + 4, INK); strich(c, 7 * g, col); }
}
const BALLEN = [[430, -56, 120], [318, -40, 110], [120, -40, 150], [-90, -60, 170], [430, -214, 122], [404, -366, 128], [310, -500, 130], [150, -560, 138], [-20, -590, 140], [-140, -470, 170], [-120, -260, 190], [70, -290, 220], [240, -260, 190], [200, -430, 170], [40, -450, 170]];
/** Schattenriss der Minilok, fährt nach +x. fahrer 0: Führerhaus mit Dach (alle erwarten eine Riesenlok), 1: derselbe Umriss wie die kleine Lok samt Mützenkopf */
function riss(c, fahrer) {
  const f = p => { c.beginPath(); p(c); c.fill(); };
  f(box(-124, -46, 200, 20, 6)); f(q => { q.moveTo(-2, -106); q.lineTo(54, -106); q.quadraticCurveTo(94, -102, 94, -70); q.quadraticCurveTo(94, -38, 54, -34); q.lineTo(-10, -34); q.closePath(); });
  f(poly([[74, -44], [116, -6], [70, -6]])); f(poly([[24, -100], [20, -140], [10, -158], [66, -158], [56, -140], [52, -100]])); f(box(-122, -90, 124, 50, 6));
  c.save(); c.globalAlpha *= 1 - fahrer; f(poly([[-116, -80], [-116, -168], [-132, -168], [-128, -186], [8, -186], [12, -168], [-4, -168], [-4, -80], [-22, -80], [-22, -152], [-96, -152], [-96, -80]])); c.restore();
  if (fahrer > 0.02) { c.save(); c.globalAlpha *= fahrer; f(ell(-60, -126, 55)); f(poly([[-96, -170], [-132, -178], [-116, -154], [-146, -146], [-118, -134], [-152, -112], [-140, -104], [-108, -112]])); f(poly([[-4, -134], [6, -120], [-6, -112]]));
    f(q => { q.moveTo(-112, -158); q.bezierCurveTo(-142, -216, 6, -226, -8, -166); q.quadraticCurveTo(26, -168, 30, -152); q.quadraticCurveTo(2, -154, -20, -150); q.closePath(); }); c.restore(); }
  for (const x of [-84, -26, 36]) { c.beginPath(); c.arc(x, -21, 21, 0, TAU); c.fill(); }
}
function wolke(c, k, t, licht, schatten, y0, fahrer) { // Dampf, steht wie eine Leinwand vor dem Tor
  const l = BALLEN.map(([x, y, r], i) => [x * k - (1 - k) * 160 + Math.sin(t * 5 + i * 1.9) * 7, y * k + Math.cos(t * 4 + i) * 6, Math.max(1, r * k * (1 + Math.sin(t * 7 + i * 2.3) * 0.025))]);
  const alle = (dx, dy, dr) => { for (const [x, y, r] of l) { const q = Math.max(0, r * dr); c.moveTo(x + dx + q, y + dy); c.arc(x + dx, y + dy, q, 0, TAU); } }, fl = (dx, dy, dr, col) => { c.fillStyle = col; c.beginPath(); alle(dx, dy, dr); c.fill(); };
  c.save(); c.beginPath(); c.rect(-900, -1400, 2400, 1400 + y0); c.clip();
  c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + r + 7, y); c.arc(x, y, r + 7, 0, TAU); } c.fillStyle = INK; c.fill();
  fl(0, 0, 1, DAMPFD); fl(10, -14, 0.92, DAMPFM); fl(16, -30, 0.78, DAMPF);
  c.save(); c.beginPath(); alle(0, 0, 1); c.clip();
  c.beginPath(); for (const [i, a, b] of [[0, -1.3, 0.2], [4, -1.0, 0.3], [5, -1.2, 0.2], [6, -1.5, 0], [7, -1.7, -0.7], [8, -1.8, -0.8]]) { const [x, y, r] = l[i]; c.moveTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); c.arc(x, y, r * 0.86, a, b); } strich(c, 11, "#fffdf6");
  if (schatten > 0.02) {
    glow(c, 220, -330, 430, "255,240,190", 0.95 * schatten, 1);   // Lichtfleck, in dem der Schatten steht
    // erst alles in eine Ebene, damit sich die Teile des Schattens nicht doppelt decken
    const u = 2.1, X0 = 226, Y0 = -118; for (const [d, col, al] of [[7, "#b98ab6", 0.5], [0, "#5b3a78", 1]]) { c.save(); c.globalAlpha *= al * schatten; c.fillStyle = col; at(c, X0 + d, Y0 - Math.abs(Math.sin(t * 26)) * 5, 0, u, () => riss(c, fahrer)); c.restore(); }
    c.save(); c.globalAlpha *= 0.55 * schatten; for (const [x, y, w] of [[-70, -330, 90], [90, -96, 170], [330, -90, 130], [-60, -110, 110]]) fleck(c, x + Math.sin(t * 6 + x) * 10, y, w, w * 0.3, DAMPFM); c.restore();
  }
  c.restore(); c.restore();
  if (licht > 0.02) { // Scheinwerfer: Kegel nach vorn hinunter auf die Schienen
    const X = 408, Y = -272; c.save(); c.globalAlpha *= licht; c.fillStyle = K.linX(c, X, 1160, [[0, "rgba(255,244,170,.95)"], [0.5, "rgba(255,240,170,.5)"], [1, "rgba(255,240,170,0)"]]); c.beginPath(); c.moveTo(X, Y - 22); c.lineTo(1160, y0 - 110); c.lineTo(1160, y0 + 40); c.lineTo(700, y0 + 30); c.lineTo(X, Y + 24); c.fill();
    c.restore(); glow(c, X, Y, 210 * licht, "255,246,180", 0.9); K.shape(c, ell(X, Y, 28 * licht, 42 * licht), "#fffbe0", INK, 6);
  }
}
/** Minilok, fährt nach +x; kopf() zeichnet den Schützen, der im Führerhaus steckt, schuh(x, y, d, rot) seine Schuhe. 0,0 = Schienenhöhe */
function lok(c, t, fahr, kopf, schuh) {
  const rad = (x, r) => { at(c, x, -r, fahr / r, 1, () => { shape(c, ell(0, 0, r), ROT, INK, 5); c.beginPath(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; c.moveTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75); c.lineTo(-Math.cos(a) * r * 0.75, -Math.sin(a) * r * 0.75); } strich(c, 4, "#ffd0b8"); shape(c, ell(0, 0, 5), GOLD, INK, 3); }); };
  form(c, box(-124, -46, 200, 24, 7), ROTD, null, 5);
  kopf();
  form(c, poly([[74, -40], [106, -12], [70, -12]]), GOLD, null, 5);
  form(c, q => { q.moveTo(-30, -104); q.lineTo(52, -104); q.quadraticCurveTo(92, -100, 92, -68); q.quadraticCurveTo(92, -38, 52, -36); q.lineTo(-30, -36); q.closePath(); }, TANNE, () => { fleck(c, 20, -40, 100, 16, TANNED); fleck(c, 14, -96, 60, 8, TANNEH); c.fillStyle = GOLD; c.fillRect(-14, -110, 11, 90); });
  form(c, poly([[24, -102], [20, -140], [14, -154], [58, -154], [52, -140], [48, -102]]), TANNED, () => { c.fillStyle = GOLD; c.fillRect(0, -156, 80, 14); });
  // Führerhaus sitzt ihm wie eine zu enge Hose: Wand vor dem Kinn, hinten höher
  form(c, q => { q.moveTo(-124, -112); q.quadraticCurveTo(-114, -116, -108, -104); q.quadraticCurveTo(-92, -80, -60, -78); q.quadraticCurveTo(-28, -80, -14, -100); q.quadraticCurveTo(-6, -112, 2, -106); q.lineTo(2, -36); q.lineTo(-124, -36); q.closePath(); }, TANNE, () => { c.fillStyle = TANNED; c.fillRect(-130, -52, 140, 30); c.beginPath(); c.moveTo(-120, -106); c.quadraticCurveTo(-96, -72, -60, -70); c.quadraticCurveTo(-26, -72, -4, -100); strich(c, 7, GOLD); });
  // stolzes Gesicht
  fleck(c, 62, -56, 9, 6, "#ff9d8a"); for (const x of [46, 74]) { fleck(c, x, -78, 9.5, 11, INK); fleck(c, x, -78, 7, 9, "#fff"); fleck(c, x + 2.5, -76, 4, 5.5, INK); } c.beginPath(); c.moveTo(34, -93); c.lineTo(54, -91); c.moveTo(68, -91); c.lineTo(86, -95); strich(c, 4.5, INK); c.beginPath(); c.moveTo(50, -60); c.quadraticCurveTo(66, -44, 82, -62); strich(c, 4.5, INK);
  rad(-84, 19); rad(-26, 19); rad(36, 19); const u = fahr / 19; rohr(c, q => { q.moveTo(-84 + Math.cos(u) * 9, -19 + Math.sin(u) * 9); q.lineTo(36 + Math.cos(u) * 9, -19 + Math.sin(u) * 9); }, 5, "#e9edf8");
  schuh(-122, -46, -1, 0.12); schuh(-2, -46, 1, -0.12);
}
function haenger(c, s, fahr) {
  rohr(c, q => { q.moveTo(48, -28); q.lineTo(92, -28); }, 6, STAHL); drawBall(c, s.skin, 0, -78, 38, 0.5 + Math.sin(fahr * 0.03) * 0.1);
  form(c, q => { q.moveTo(-52, -62); q.lineTo(52, -62); q.lineTo(44, -24); q.lineTo(-44, -24); q.closePath(); }, GOLD, () => { c.fillStyle = GOLDD; c.fillRect(-60, -36, 120, 20); }); for (const x of [-26, 26]) at(c, x, -15, fahr / 15, 1, () => { shape(c, ell(0, 0, 15), ROT, INK, 5); shape(c, ell(6, 0, 3.5), "#ffd0b8", null); });
}
function muetze(c, x, y, r, rot = 0) { at(c, x, y, rot, r / 60, () => { form(c, q => { q.moveTo(-50, 4); q.bezierCurveTo(-78, -52, 78, -60, 54, 0); q.closePath(); }, "#2b3f86", () => fleck(c, -14, -36, 34, 8, "#5f79cc", -0.1)); form(c, box(-50, -8, 104, 21, 5), ROT, null, 4.5); form(c, q => { q.moveTo(6, 12); q.lineTo(56, 10); q.quadraticCurveTo(88, 14, 86, 26); q.quadraticCurveTo(44, 18, 6, 12); q.closePath(); }, "#1b254f", null, 4.5); shape(c, ell(10, -16, 11), GOLD, INK, 4); }); }
/** Schnecke mit Hut, kriecht nach +x */
function schnecke(c, t, hut) {
  form(c, q => { q.moveTo(-88, 0); q.quadraticCurveTo(-50, -26, 0, -24); q.quadraticCurveTo(34, -24, 38, -66); q.quadraticCurveTo(44, -98, 72, -90); q.quadraticCurveTo(100, -80, 92, -46); q.quadraticCurveTo(86, -4, 56, 0); q.closePath(); }, "#ffd08a", () => { fleck(c, 0, 2, 100, 10, "#e39a55"); fleck(c, 60, -80, 14, 7, "#fff0cc"); });
  form(c, ell(-14, -56, 50, 48), "#f27ba0", () => { fleck(c, 6, -22, 60, 22, "#bd4a78"); fleck(c, -32, -86, 20, 10, "#ffb6cb", -0.5); }); c.beginPath(); for (let i = 0; i <= 34; i++) { const a = i / 34 * TAU * 1.9, r = 4 + i * 1.02; const x = -14 + Math.cos(a) * r, y = -54 + Math.sin(a) * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } strich(c, 5.5, "#8f2f5c");
  for (const x of [60, 84]) { rohr(c, q => { q.moveTo(x, -84); q.lineTo(x + 5, -112); }, 5, "#ffd08a"); shape(c, ell(x + 6, -118, 11), "#fff", INK, 4); fleck(c, x + 9, -118, 4.5, 5.5, INK); } c.beginPath(); c.moveTo(68, -58); c.quadraticCurveTo(80, -48, 90, -60); strich(c, 4.5, INK);
  at(c, 76, -134 - hut * 34, hut * 0.38, 1, () => { form(c, box(-20, -34, 40, 34, 5), "#3a2f5c", () => { c.fillStyle = ROT; c.fillRect(-30, -13, 60, 9); }, 4.5); form(c, box(-32, -4, 64, 9, 4), "#3a2f5c", null, 4); }); rohr(c, q => { q.moveTo(48, -44); q.quadraticCurveTo(30 - hut * 8, -90, 46 + hut * 2, -128 - hut * 26); }, 6, "#ffd08a");
}
// ---------- Wer sonst noch wartet; 0,0 = Füße, schaut nach -x ----------
const lid = (c, x, y, r, blick) => { form(c, ell(x, y, r, r * 1.08), "#fff", () => { fleck(c, x + blick * r * 0.4, y + r * 0.2, r * 0.42, r * 0.48, INK); }, 4); };
function ente(c, t) {
  form(c, q => { q.moveTo(-40, -20); q.bezierCurveTo(-58, -90, -24, -120, -34, -150); q.bezierCurveTo(-52, -214, 40, -218, 36, -152); q.bezierCurveTo(32, -116, 58, -104, 92, -112); q.bezierCurveTo(96, -40, 56, 0, 10, 0); q.quadraticCurveTo(-28, 0, -40, -20); q.closePath(); }, "#ffe26a", () => { fleck(c, 24, 0, 80, 24, "#e0ac34"); fleck(c, -10, -194, 24, 8, "#fff6c0"); }); form(c, q => { q.moveTo(-34, -166); q.quadraticCurveTo(-88, -172, -88, -152); q.quadraticCurveTo(-72, -138, -32, -142); q.closePath(); }, "#ff9440"); lid(c, -14, -176, 14, -0.5); c.beginPath(); c.moveTo(-30, -194); c.lineTo(2, -188); strich(c, 6, INK);
  // Flügel mit Taschenuhr
  form(c, q => { q.moveTo(40, -92); q.quadraticCurveTo(0, -40, -44, -78); q.quadraticCurveTo(-20, -106, 40, -92); q.closePath(); }, "#ffd23f"); shape(c, ell(-56, -84, 22), "#fff", INK, 5); at(c, -56, -84, t * 9, 1, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -14); strich(c, 4, ROT); }); c.beginPath(); c.moveTo(-56, -84); c.lineTo(-48, -80); strich(c, 4, INK);
}
function hase(c, t) { // tippt mit der Pfote, ein Ohr ist schon eingeknickt
  form(c, q => { q.moveTo(4, -150); q.bezierCurveTo(-4, -230, 22, -276, 40, -262); q.bezierCurveTo(60, -246, 50, -190, 38, -148); q.closePath(); }, "#e9e4f6", () => { fleck(c, 28, -204, 9, 44, "#ffa9b8", 0.1); fleck(c, 48, -200, 9, 60, "#b9acd8"); });
  form(c, q => { q.moveTo(-34, -146); q.bezierCurveTo(-52, -200, -52, -248, -30, -256); q.bezierCurveTo(-60, -262, -92, -236, -90, -206); q.bezierCurveTo(-80, -190, -66, -200, -60, -218); q.bezierCurveTo(-62, -190, -58, -166, -52, -140); q.closePath(); }, "#e9e4f6", () => fleck(c, -80, -210, 14, 18, "#b9acd8"));
  form(c, q => { q.moveTo(-34, -84); q.bezierCurveTo(-62, -20, -44, 0, 0, 0); q.bezierCurveTo(58, 0, 66, -30, 40, -84); q.closePath(); }, "#e9e4f6", () => { fleck(c, -8, -24, 28, 40, "#ffffff"); fleck(c, 52, -20, 18, 60, "#b9acd8"); });
  form(c, q => { q.moveTo(0, -172); q.bezierCurveTo(56, -172, 66, -84, 0, -78); q.bezierCurveTo(-84, -76, -74, -172, 0, -172); q.closePath(); }, "#f6f2ff", () => { fleck(c, 8, -80, 70, 16, "#b9acd8"); fleck(c, -14, -160, 30, 8, "#ffffff"); });
  shape(c, ell(-52, -118, 9, 7), "#ff7f9f", INK, 4); lid(c, -24, -130, 14, -0.55); c.beginPath(); c.moveTo(-44, -148); c.lineTo(-10, -142); strich(c, 6, INK); c.beginPath(); c.moveTo(-46, -100); c.lineTo(-24, -104); strich(c, 4.5, INK);
  form(c, q => { q.moveTo(-46, -66); q.quadraticCurveTo(-4, -40, 44, -70); q.quadraticCurveTo(48, -44, 0, -38); q.quadraticCurveTo(-42, -36, -46, -66); q.closePath(); }, "#e9e4f6");
}
/** So lange wartet er schon: weißer Bart, 0,0 = Kinn, hängt über die Schranke */
function bart(c, l, t) {
  const w = Math.sin(t * 8) * 5; form(c, q => { q.moveTo(-46, -20); q.quadraticCurveTo(-24, 4, -8, -4); q.quadraticCurveTo(8, 4, 34, -20); q.bezierCurveTo(48, l * 0.3, 34, l * 0.5, 30 + w * 0.4, l * 0.72); q.lineTo(16 + w * 0.6, l * 0.66); q.lineTo(-2 + w, l); q.lineTo(-16 + w * 0.6, l * 0.68); q.lineTo(-34 + w * 0.4, l * 0.76); q.bezierCurveTo(-44, l * 0.5, -58, l * 0.3, -46, -20); q.closePath(); }, "#ffffff", () => { c.beginPath(); for (const x of [-24, -4, 16]) { c.moveTo(x, l * 0.18); c.quadraticCurveTo(x - 7, l * 0.36, x + w * 0.5, l * 0.6); } strich(c, 5, "#b9c4e4"); }, 5);
}
/** Spinnennetz: Speichen vom Fuß e zu den Rändern zwischen Haarknoten und Schranke, mit Fangfäden */
function netz(c, e, P) {
  c.beginPath(); for (const [x, y] of P) { c.moveTo(...e); c.lineTo(x, y); }
  for (const k of [0.32, 0.56, 0.8, 1]) P.forEach(([x, y], i) => { const a = mix(e[0], x, k), b = mix(e[1], y, k); if (!i) c.moveTo(a, b); else { const [u, v] = P[i - 1]; c.quadraticCurveTo(mix(e[0], (x + u) / 2, k * 0.84), mix(e[1], (y + v) / 2, k * 0.84), a, b); } });
  strich(c, 9, "rgba(20,24,60,.75)"); strich(c, 4.5, "#fff"); for (const p of [e, P[0], P.at(-1)]) shape(c, ell(p[0], p[1], 5), "#fff", INK, 3);
}

const Y1 = -98, DICK = 70, GX = 926, GLEIS = -16, MAST = 802;                       // Höhe und Dicke der Schranke, Platz des Gegners
export default {
  name: "Bitte warten", satz: "Riesige Schranke, viel Dampf, und dann kommt der kleinste Zug der Welt.",
  momente: [0.3, 0.7, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 372, ball: true, react: { opp: "bwWeg", me: "bwWeg" }, reaktionen: { bwWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { const k = smooth((s.t - 0.85) / 0.25) * aus(s, 0.24); if (k > 0.02) feld(c, s, () => glow(c, 800, -300, 780, "255,214,196", 0.6 * k, 0.75)); },
    front(c, s, a) {
      const t = s.t, gr = mix(0.66, 1, smooth((t - 0.86) / 0.18)), S = ort(s, s.i) / gr, O = ort(s, 1 - s.i) / gr, ab = clamp((t - 1.4) / 0.2, 0, 1) ** 2;
      const zu = clamp((t - 0.06) / 0.2, 0, 1) ** 2, prall = t > 0.26 ? Math.exp(-(t - 0.26) * 13) * Math.sin((t - 0.26) * 46) * 0.05 : 0, dampf = eo((t - 0.4) / 0.42), licht = smooth((t - 0.5) / 0.2) * (1 - smooth((t - 0.84) / 0.12)), beb = smooth((t - 0.42) / 0.1) * (1 - smooth((t - 0.86) / 0.08)), fahrt = eo((t - 0.86) / 0.3), warte = smooth((t - 0.9) / 0.14);
      K.einmal(s, "klapp", 0.26, () => { a.shake(16); K.staub(s, a, 780 * gr, 300, 10); }); K.einmal(s, "beb", 0.5, () => a.shake(16)); K.einmal(s, "beb2", 0.68, () => a.shake(18));
      feld(c, s, () => {
        c.scale(gr, gr); if (ab > 0) { c.beginPath(); c.rect(-500, -1500, 3000, 1600); c.clip(); c.translate(0, 900 * ab); }
        const z = beb * Math.sin(t * 90) * 5, reihe = -58;
        // Dampf steht hinten, davor Kreuz, Schlange und Schranke
        const g = eo((t - 0.42) / 0.3), y0 = GLEIS;
        wolke(c, dampf, t, licht, smooth((t - 0.5) / 0.16), -20, smooth((t - 0.86) / 0.1));
        const kr = back((t + 0.05) / 0.22), nah = smooth((t - 0.86) / 0.18); at(c, mix(1140, MAST, nah), mix(-68, -178, nah), z * 0.004, Math.max(0.05, kr) * mix(0.62, 0.5, nah), () => kreuz(c, t));
        // Zwei warten mit: Ente und Hase
        [[1120, ente, 0.86, 0.86], [1252, hase, 0.88, 0.84]].forEach(([x, f, t0, g]) => { const k = back((t - t0) / 0.16); if (k > 0.02) at(c, x, reihe - 12, 0, g, () => mitRand(c, q => f(q, t)), g * k); });
        // Gegner
        const gx = mix(O, GX, smooth(t / 0.22)), sitz = warte * 14, gy = mix(-62, reihe - 136, smooth((t - 0.1) / 0.14)) - sitz + z;
        K.schatten(c, gx, 60, 0.25, reihe + 2);
        at(c, gx, gy, beb * Math.sin(t * 60) * 0.05, 1, () => { drawHead(c, s.gegner, 0, 0, 64, { dir: -1, mood: t < 0.3 ? "" : "sad", look: Math.PI + (t > 0.95 ? -0.5 : 0), t }); if (t < 0.12) drawWornShoe(c, undefined, -10, 54, 24, -1, team(1 - s.i), 0, 0); });
        // Schranken
        pfostenPaar(c, zu, prall, z);
        if (zu > 0.99) { for (const d of [-1, 1]) hand(c, gx + d * 42, Y1 - DICK / 2 + 5 + z, 18); }
        if (warte > 0.05) { const e = Math.max(0, t - 1.32); at(c, gx - 6 + e * 900, gy + 42 - e * 1500 + e * e * 3000, e * 9, 1, () => bart(c, 128 * back(warte), t)); }
        if (warte > 0.3) { c.save(); c.globalAlpha *= warte; const yk = Y1 - DICK / 2; netz(c, [gx - 68, yk], [[gx - 52, gy - 50], [gx - 92, gy - 14], [gx - 108, yk - 44], [gx - 118, yk]]); c.restore(); }
        // Kleine Gleise legen sich quer durchs Feld
        const gg = mix(2.3, 1.05, smooth((t - 0.84) / 0.14)); if (g > 0.02) gleis(c, -200, mix(-150, 1700, g), y0 + z * 0.4 - (gg - 1) * 14, gg, "#f1f6ff");
        // Zug
        const zx = mix(-160, 522, fahrt) + Math.max(0, t - 1.16) * 30, wipp = Math.abs(Math.sin(t * 26)) * 3;
        if (t < 0.72) { // Schütze rennt mit dem Ball zum Dampf und steigt dort ein
          const sx = mix(S, 560, smooth(t / 0.3)) - smooth((t - 0.42) / 0.24) * 900, d = t < 0.44 ? 1 : -1, bx = sx + 82 * d; K.schatten(c, sx, 56, 0.28, 34); K.schatten(c, bx, 30, 0.28, 34); at(c, sx, 30 - Math.abs(Math.sin(t * 24)) * 12, 0, 1, () => { drawHead(c, s.ch, 0, -62, 58, { dir: d, mood: "happy", look: d > 0 ? 0 : Math.PI, t }); drawWornShoe(c, undefined, 10 * d, -8, 23, d, s.col, 0, 0); }); drawBall(c, s.skin, bx, 0, 30, t * 6); }
        if (t > 0.86) {
          // Die Lampe am Schrankenende leuchtet die kleine Lok an, dahinter wächst ihr Schatten in den Dampf
          const LX = 1540 - 806, LY = Y1 - DICK / 2 - 17, st = smooth((t - 0.96) / 0.1); c.save(); c.globalAlpha *= st; c.fillStyle = K.linX(c, 60, LX, [[0, "rgba(255,240,170,0)"], [0.5, "rgba(255,240,170,.16)"], [0.75, "rgba(255,240,170,.42)"], [1, "rgba(255,246,190,.8)"]]); c.beginPath(); c.moveTo(LX, LY - 6); c.lineTo(300, -560); c.lineTo(60, -560); c.lineTo(60, y0); c.lineTo(520, y0); c.lineTo(LX, LY + 6); c.fill(); c.restore(); glow(c, LX, LY, 90 * st, "255,246,190", 0.95);
          at(c, 0, y0 + 14, 0, 1, () => {
            K.schatten(c, zx - 40, 220, 0.3, 4); at(c, zx - 226, 0, 0, 1, () => haenger(c, s, zx));
            at(c, zx, 0, 0, 1.12, () => lok(c, t, zx,
              () => at(c, -60, -124 - wipp, Math.sin(t * 13) * 0.03, 1, () => { drawHead(c, s.ch, 0, 0, 62, { dir: 1, mood: "happy", look: 0, t }); muetze(c, -2, -46, 60, -0.1); }),
              (x, y, d, w) => drawWornShoe(c, undefined, x, y - wipp * 0.5, 23, d, s.col, w + Math.sin(t * 20 + x) * 0.08, 0)));
            for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; shape(c, ell(zx + 40 - u * 10, -186 - u * 70, 7 + u * 11), DAMPF, INK, 4); }
          });
        }
        // Gegenspur: Schnecke überholt
        if (t > 0.88) {
          const x = mix(250, 712, eo((t - 0.88) / 0.28)) + Math.max(0, t - 1.16) * 110, x0 = Math.max(200, x - 420), Y = 48;
          const spur = q => { q.moveTo(x - 60, Y - 7); for (let i = 1; i <= 8; i++) { const u = i / 8; q.quadraticCurveTo(mix(x - 60, x0, u - 0.06), Y - 7 + (i % 2 ? -7 : 5), mix(x - 60, x0, u), Y - 7); } };
          c.save(); c.beginPath(); spur(c); strich(c, 17, "rgba(16,70,60,.55)"); strich(c, 11, "#d6fbe9"); c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(x - 60 - i * 62, Y - 9); c.lineTo(x - 82 - i * 62, Y - 9); } strich(c, 4, "#ffffff"); c.restore();
          K.schatten(c, x, 84, 0.42, Y + 1); at(c, x, Y, 0, 0.8, () => mitRand(c, q => schnecke(q, t, smooth((t - 1.08) / 0.1))));
        }
      });
    },
  },
};
function pfostenPaar(c, zu, prall, z) {
  const w = (1 - zu) * 1.38;
  at(c, 1540, -20, 0, 1, () => pfosten(c, 160)); at(c, 1540, Y1 + z, w + prall, 1, () => baum(c, 840, -1, DICK)); shape(c, ell(1540, Y1 + z, 27), GOLD, INK, 6);

}
