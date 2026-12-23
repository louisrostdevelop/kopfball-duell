// Pelikan-Taxi: Der Pelikan baggert Gegner und Ball in den Schnabel. Der Gegner fährt offen, der Schütze zahlt mit Fisch.
import * as K from "../kit.js";
const { COL, G, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rohr, shade, shape, smooth, strich } = K;
const L = 5, WEISS = "#ffffff", WEISSD = "#c3d6f2", WARM = "#fff3dc", ORA = "#ff9a1f", ORAD = "#e2690c", ORAL = "#ffc65a", SACK = "#ffb648", SACKD = "#ee8420", GELB = "#ffd62e", BLAU = "#8fd8ff";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];

const LANG = 392, HX = 122, HY = -246;                     // Schnabellänge; Kopfmitte vor dem Körper
/** Alle Zeitverläufe an einer Stelle */
function lauf(s) {
  // Zwei Schübe: erst heranrutschen, dann den Schnabel wie eine Baggerschaufel unter den Gegner schieben
  const t = s.t, da = eo((t - 0.02) / 0.3), brems = smooth((t - 0.12) / 0.1) * (1 - smooth((t - 0.3) / 0.1));
  const runter = smooth((t - 0.27) / 0.13) * (1 - smooth((t - 0.7) / 0.14)), schub = smooth((t - 0.4) / 0.15), voll = smooth((t - 0.7) / 0.13), auf = back((t - 0.92) / 0.2);
  const fort = Math.max(0, (t - 1.36) / 0.24), X = mix(-460, 60, da) + 90 * schub + 125 * voll;
  return { t, da, brems, runter, schub, voll, auf, fort, X, sprung: clamp((t - 0.05) / 0.27, 0, 1) };
}

/** Bodenringe der versteckten Spieler: Rasen vor dem Zeichnen merken, danach wieder darüberlegen */
function merken(c, s) {
  const m = c.getTransform(); s.rasen = s.pos.map(x => { const X = Math.floor(m.a * (x - 68) + m.e), Y = Math.floor(m.d * (G - 16) + m.f), w = Math.ceil(m.a * 136), h = Math.ceil(m.d * 40), b = document.createElement("canvas"); b.width = w; b.height = h; b.getContext("2d").drawImage(c.canvas, -X, -Y); return [b, X, Y]; });
}
const ringeWeg = (c, s) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; for (const [b, x, y] of s.rasen || []) c.drawImage(b, x, y); c.restore(); };
/** Staubwölkchen mit Kontur an den Füßen; u 0..1 Lebenslauf */
function wolke(c, x, y, r, u) {
  const k = back(u / 0.35) * (1 - smooth((u - 0.45) / 0.55)); if (u <= 0 || u >= 1 || k < 0.03) return;
  at(c, x, y - u * 16, 0, r * k / 20, () => { const p = d => { c.beginPath(); for (const [a, b, q] of [[-20, -8, 13], [0, -16, 18], [21, -8, 13], [4, -4, 13]]) { c.moveTo(a + q + d, b); c.arc(a, b, q + d, 0, TAU); } }; p(5); c.fillStyle = INK; c.fill(); p(0); c.fillStyle = "#f4ecd8"; c.fill(); });
}

/** Zwei saubere Bremsspuren im Gras, zum Anfang hin spitz auslaufend */
function bremsspur(c, x0, x1, k) {
  if (k <= 0 || x1 - x0 < 20) return; c.save(); c.globalAlpha *= k;
  for (const [y, w, d] of [[13, 11, 40], [34, 15, 0]]) { shape(c, q => { q.moveTo(x0 + d, y); q.quadraticCurveTo(mix(x0, x1, 0.4), y - w * 0.8, x1 + d, y - w * 0.6); q.lineTo(x1 + d, y + w * 0.6); q.quadraticCurveTo(mix(x0, x1, 0.4), y + w * 0.8, x0 + d, y); q.closePath(); }, "#0b4a30", null); }
  c.restore();
}

// ---------- Körper ----------
function fuss(c, x, rot, vorn) {
  at(c, x, 0, rot, 1, () => {
    rohr(c, q => { q.moveTo(-6, -62); q.lineTo(0, -10); }, 15, vorn ? ORA : ORAD);
    form(c, q => { q.moveTo(-16, -14); q.quadraticCurveTo(14, -28, 62, -6); q.quadraticCurveTo(66, 4, 52, 3); q.quadraticCurveTo(44, -4, 36, 5); q.quadraticCurveTo(26, -2, 16, 6); q.quadraticCurveTo(0, 0, -18, 5); q.closePath(); }, vorn ? ORA : ORAD, () => { fleck(c, 20, 8, 60, 7, ORAD); });
  });
}
function koffer(c, t) { // Dachgepäck auf dem Rücken, mit Gurt und Anhänger
  at(c, -52, -188, -0.12, 0.74, () => {
    rohr(c, q => { q.moveTo(-18, -62); q.quadraticCurveTo(0, -84, 18, -62); }, 8, "#8a4a2a");
    form(c, box(-56, -62, 112, 72, 12), "#e8485a", () => { c.fillStyle = "#b92c44"; c.fillRect(-60, -10, 120, 30); c.fillStyle = "#ff7f86"; c.fillRect(-60, -62, 120, 11); });
    for (const x of [-34, 34]) shape(c, box(x - 7, -62, 14, 72, 2), "#8a4a2a", INK, 4);
    shape(c, ell(0, -28, 17), "#fff", INK, 4); shape(c, K.star(0, -28, 5, 12), COL.gold, null);
    at(c, -56, -40, 0.5 + Math.sin(t * 8) * 0.12, 1, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 14); strich(c, 4, INK); form(c, q => { q.moveTo(0, 12); q.lineTo(14, 26); q.lineTo(14, 54); q.lineTo(-14, 54); q.lineTo(-14, 26); q.closePath(); }, BLAU, null, 4); shape(c, ell(0, 27, 4), "#fff", INK, 3); });
  });
}
function fluegel(c, k, vorn) { // k 0 angelegt .. 1 hochgereckt; schwarze Schwungfedern
  at(c, -8, -150, 0, 1, () => {
    const n = 6, w = i => mix(2.95 - i * 0.045, 4.35 - i * 0.24, k);
    for (let i = 0; i < n; i++) at(c, 0, 0, w(i), 1, () => form(c, q => { q.moveTo(20, -15); q.quadraticCurveTo(120, -30, 178 - i * 9, -6); q.quadraticCurveTo(186 - i * 9, 8, 168 - i * 9, 15); q.quadraticCurveTo(90, 26, 20, 16); q.closePath(); }, i < 5 ? "#3a3f66" : WEISSD, () => { fleck(c, 60, 0, 78, 40, vorn ? WEISS : WEISSD); }, L));
    at(c, 0, 0, mix(2.8, 3.7, k), 1, () => form(c, q => { q.moveTo(-28, -28); q.quadraticCurveTo(60, -52, 116, -14); q.quadraticCurveTo(128, 10, 100, 26); q.quadraticCurveTo(80, 18, 72, 36); q.quadraticCurveTo(52, 26, 40, 42); q.quadraticCurveTo(0, 46, -28, 24); q.closePath(); }, vorn ? WEISS : WEISSD, () => fleck(c, 30, k > 0.5 ? -40 : 44, 90, 20, WEISSD)));
  });
}
/** Vorderer Flügel, angelegt: ein Tropfen mit Federkanten; k hebt ihn beim Fliegen */
function fluegelZu(c, k) {
  at(c, 52, -138, k * 1.5 - 0.08, 1, () => {
    for (let i = 0; i < 4; i++) form(c, q => { q.moveTo(-60, -8 + i * 9); q.quadraticCurveTo(-130, -22 + i * 13, -176 + i * 11, 2 + i * 14); q.quadraticCurveTo(-150 + i * 8, 20 + i * 12, -50, 24 + i * 8); q.closePath(); }, "#3a3f66", () => fleck(c, -140 + i * 10, -12 + i * 13, 30, 4, "#6a72a8", 0.1));
    form(c, q => { q.moveTo(18, -8); q.bezierCurveTo(6, -44, -60, -42, -134, -14); q.quadraticCurveTo(-150, 2, -128, 10); q.quadraticCurveTo(-130, 26, -104, 26); q.quadraticCurveTo(-102, 42, -74, 38); q.quadraticCurveTo(-68, 54, -40, 46); q.bezierCurveTo(4, 44, 26, 20, 18, -8); q.closePath(); }, WEISS, () => { c.beginPath(); c.moveTo(-140, 4); c.quadraticCurveTo(-60, 40, 24, 8); c.lineTo(24, 70); c.lineTo(-150, 70); c.closePath(); c.fillStyle = WEISSD; c.fill(); });
    c.beginPath(); c.moveTo(-88, 6); c.quadraticCurveTo(-66, 16, -50, 6); c.moveTo(-46, 16); c.quadraticCurveTo(-26, 24, -10, 12); strich(c, 4, "#93add6");
  });
}
function koerper(c) {
  for (const [y, w, l] of [[-122, 0.42, 104], [-114, 0.12, 122], [-104, -0.2, 108]]) at(c, -84, y, w, 1, () => form(c, q => { q.moveTo(10, -20); q.quadraticCurveTo(-l * 0.7, -32, -l, -4); q.quadraticCurveTo(-l * 0.8, 24, 10, 22); q.closePath(); }, WEISSD, () => { c.fillStyle = "#3a3f66"; c.beginPath(); c.arc(-l - 6, 0, 46, 0, TAU); c.fill(); fleck(c, -30, -16, 60, 9, WEISS); }));
  form(c, q => { q.moveTo(-120, -128); q.bezierCurveTo(-110, -196, 10, -206, 76, -168); q.bezierCurveTo(120, -140, 106, -50, 22, -44); q.bezierCurveTo(-60, -38, -124, -70, -120, -128); q.closePath(); }, WEISS, () => { c.save(); c.beginPath(); c.rect(-300, -300, 600, 300); c.ellipse(4, -148, 122, 72, 0.1, 0, TAU); c.clip("evenodd"); c.fillStyle = WEISSD; c.fillRect(-200, -120, 400, 120); c.restore(); }, L + 1);
}
function hals(c, x, y, b) { // b: 0 aufrecht .. 1 hoher Bogen, der Kopf taucht nach vorn hinunter
  const p = q => { q.moveTo(48, -118); q.bezierCurveTo(mix(126, 44, b), mix(-128, -330, b), mix(96, 176, b), mix(-206, -330, b), x - mix(26, 40, b), y + mix(6, -14, b)); };
  c.beginPath(); p(c); strich(c, 78 - b * 14, INK); strich(c, 67 - b * 14, WEISSD); c.save(); c.translate(-7, -4); c.beginPath(); p(c); strich(c, 50 - b * 12, WEISS); c.restore();
  // Halskrause aus Federn, deckt den Ansatz
  form(c, q => { q.moveTo(6, -140); q.quadraticCurveTo(40, -190, 96, -158); q.quadraticCurveTo(108, -138, 92, -118); q.quadraticCurveTo(82, -128, 74, -108); q.quadraticCurveTo(58, -124, 46, -104); q.quadraticCurveTo(34, -122, 18, -110); q.quadraticCurveTo(12, -124, 6, -140); }, WARM, null, L);
}

// ---------- Kopf mit Schnabel (0,0 = Gelenk) ----------
function schild(c, s, an) {
  at(c, -36, -48, -0.05, 1, () => {
    if (an) glow(c, 0, -26, 92, "255,226,90", 0.7);
    shape(c, box(-46, -10, 92, 14, 5), "#3a3f66", INK, L);
    form(c, q => { q.moveTo(-58, -8); q.lineTo(-48, -52); q.quadraticCurveTo(-46, -58, -38, -58); q.lineTo(38, -58); q.quadraticCurveTo(46, -58, 48, -52); q.lineTo(58, -8); q.closePath(); }, GELB, () => { c.fillStyle = "#fff2a0"; c.fillRect(-60, -60, 120, 10); c.fillStyle = "#f2ac12"; c.fillRect(-60, -16, 120, 12); }, L + 1);
    c.save(); c.scale(s.dir, 1); c.font = "39px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = INK; c.fillText("TAXI", 0, -19); c.restore();
  });
}
const poly5 = (c, x, y, r, w) => { for (let i = 0; i < 5; i++) c.lineTo(x + Math.cos(w + i * TAU / 5) * r, y + Math.sin(w + i * TAU / 5) * r); c.closePath(); };
/** Unterschnabel: Kehlsack mit einer einzigen, satt gebeulten Unterkante; voll 0..1 */
const sackPfad = (voll, tief) => q => {
  const y = 72 + tief * 78; q.moveTo(-14, 4); q.bezierCurveTo(-26, y * 0.62, 20, y * 0.98, 104, y + voll * 14);
  q.bezierCurveTo(200, y + voll * 34, 292, y * 0.86 + voll * 22, 330, y * 0.44 + voll * 6); q.quadraticCurveTo(352, 22, LANG, 8); q.closePath();
};
function sack(c, tief, voll) {
  form(c, sackPfad(voll, tief), lin(c, 0, 186, [[0, "#ffdc8e"], [0.45, SACK], [1, SACKD]]), () => {
    if (voll > 0.3) { const D = "#a8480f"; c.save(); c.globalAlpha *= voll; glow(c, 196, 62, 210, "255,246,170", 0.95); // Laternensack: Ball, Kopf und Schuh als Schattenriss
      fleck(c, 118, 26, 52, 52, D); c.save(); c.beginPath(); c.arc(118, 26, 52, 0, TAU); c.clip(); for (const [x, y, w] of [[118, 34, 0.3], [78, 66, 0], [158, 66, 0.6], [70, 18, 0.2], [166, 18, 0]]) { c.beginPath(); poly5(c, x, y, 15, w); c.fillStyle = "#6e2708"; c.fill(); c.beginPath(); c.moveTo(118, 34); c.lineTo(x, y); strich(c, 4, "#6e2708"); } c.restore();
      fleck(c, 262, 4, 60, 58, D); c.beginPath(); c.moveTo(236, 74); c.quadraticCurveTo(254, 82, 262, 70); c.quadraticCurveTo(280, 90, 304, 91); c.quadraticCurveTo(322, 94, 318, 110); c.lineTo(230, 110); c.quadraticCurveTo(224, 88, 236, 74); c.fillStyle = D; c.fill(); c.beginPath(); c.moveTo(231, 105); c.lineTo(317, 105); strich(c, 8, "#6e2708"); c.beginPath(); c.moveTo(262, 80); c.lineTo(270, 74); c.moveTo(274, 86); c.lineTo(281, 80); strich(c, 4, SACK); c.restore(); }
    c.beginPath(); for (const k of [0.4, 0.75]) { c.moveTo(-10, 10 + k * 20); c.bezierCurveTo(20, (92 + tief * 70) * k + 20, 240, (112 + tief * 70) * k + 22, LANG - 24, 14); } strich(c, 4, "rgba(200,90,10,.3)");
    c.beginPath(); sackPfad(voll, tief)(c); c.save(); c.translate(0, -9); strich(c, 7, "rgba(255,236,180,.55)"); c.restore();
  }, L + 1);
}
/** Taxameter: zählt in Fischen, nach dem Bezahlen steht das Häkchen */
function zaehler(c, s, k, bezahlt) {
  if (k < 0.03) return;
  at(c, 24, 50, 0.04, k, () => {
    form(c, box(-44, -30, 88, 62, 12), "#3a3f66", () => { c.fillStyle = "#525a8c"; c.fillRect(-50, -34, 100, 12); });
    form(c, box(-35, -20, 70, 42, 7), "#12331f", null, 4);
    c.save(); c.scale(s.dir, 1); const f = "#7dff9a";
    c.beginPath(); c.ellipse(bezahlt ? -13 : -6, 1, 15, 8.5, 0, 0, TAU); c.moveTo(bezahlt ? -25 : -18, 1); c.lineTo(bezahlt ? -33 : -28, -7); c.lineTo(bezahlt ? -33 : -28, 9); c.closePath(); c.fillStyle = f; c.fill();
    if (bezahlt) { c.beginPath(); c.moveTo(9, 1); c.lineTo(16, 9); c.lineTo(28, -8); strich(c, 7, f); } else { c.font = "26px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = f; c.fillText("1", 22, 10); }
    c.restore();
  });
}
function kante(c) { // Schnabelrand als Autotür mit Karostreifen
  form(c, q => { q.moveTo(-18, -13); q.lineTo(LANG - 14, -11); q.quadraticCurveTo(LANG + 14, -8, LANG + 10, 8); q.quadraticCurveTo(LANG - 2, 20, LANG - 22, 18); q.lineTo(-18, 19); q.closePath(); }, "#fff", () => {
    c.fillStyle = INK; for (let i = 0; i < 26; i++) c.fillRect(-14 + i * 15.5, i % 2 ? -13 : 3, 15.5, 16);
    c.fillStyle = ORA; c.fillRect(LANG - 26, -20, 60, 50); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(LANG - 26, -14, 60, 9);
  }, L + 1);
}
function oberschnabel(c, w) {
  at(c, 0, -10, w, 1, () => {
    form(c, q => { q.moveTo(-24, -34); q.bezierCurveTo(60, -44, 260, -30, LANG + 4, -16); q.bezierCurveTo(LANG + 34, -10, LANG + 30, 22, LANG + 14, 30); q.quadraticCurveTo(LANG + 2, 24, LANG - 6, 8); q.lineTo(-20, 8); q.closePath(); }, ORA, () => {
      c.fillStyle = ORAL; c.beginPath(); c.moveTo(-30, -40); c.quadraticCurveTo(200, -40, LANG + 30, -14); c.quadraticCurveTo(200, -20, -30, -20); c.fill(); c.fillStyle = ORAD; c.fillRect(-30, 0, LANG + 20, 12);
    }, L + 1);
    fleck(c, 40, -19, 13, 4.5, ORAD, 0.03);
  });
}
function kopf(c, s, p, blick) {
  // Schopf
  form(c, q => { q.moveTo(-58, -26); q.quadraticCurveTo(-104, -46, -128, -26); q.quadraticCurveTo(-106, -22, -100, -12); q.quadraticCurveTo(-124, -8, -132, 14); q.quadraticCurveTo(-104, 4, -62, 18); }, WARM);
  form(c, ell(-38, -8, 50, 46), WEISS, () => { fleck(c, -52, 38, 60, 26, WEISSD); }, L + 1);
  // nackte Haut ums Auge, Auge gierig auf den Fisch
  fleck(c, -14, -12, 28, 25, "#ffd7a0");
  const gier = p.auf; shape(c, ell(-16, -17, 20 + gier * 3, 22 + gier * 3), "#fff", INK, L);
  const bx = blick * 9; shape(c, ell(-16 + bx, -15 + gier * 7, 10 + gier * 2, 11 + gier * 2), INK, null); fleck(c, -12 + bx, -20 + gier * 6, 4.5, 4.5, "#fff");
  c.beginPath(); c.moveTo(-42, -40 - gier * 9); c.quadraticCurveTo(-20, -56 - gier * 6, 4, -42 - gier * 2); strich(c, 7, INK);
}

// ---------- Fisch, Schütze ----------
function fisch(c, w) {
  at(c, 0, 0, w, 1, () => {
    form(c, q => { q.moveTo(-44, 0); q.lineTo(-84, -30); q.quadraticCurveTo(-72, 0, -84, 30); q.closePath(); }, "#7f9dc6");
    form(c, q => { q.moveTo(-10, -26); q.quadraticCurveTo(10, -50, 34, -28); }, "#7f9dc6");
    form(c, q => { q.moveTo(-54, 0); q.quadraticCurveTo(-10, -44, 40, -28); q.quadraticCurveTo(76, -14, 78, 4); q.quadraticCurveTo(40, 44, -54, 0); q.closePath(); }, "#dfeaf8", () => { c.fillStyle = "#8fb0dc"; c.beginPath(); c.ellipse(10, -30, 80, 22, 0.05, 0, TAU); c.fill(); fleck(c, 20, 6, 46, 5, "#fff"); }, L);
    c.beginPath(); for (const x of [-14, 6]) { c.moveTo(x, -10); c.quadraticCurveTo(x + 10, 2, x, 14); } c.moveTo(36, -18); c.quadraticCurveTo(26, 0, 36, 16); strich(c, 4, "#6f8fbd");
    shape(c, ell(56, -7, 8), "#fff", INK, 4); fleck(c, 57, -7, 3.5, 3.5, INK); c.beginPath(); c.moveTo(77, 6); c.quadraticCurveTo(68, 8, 62, 14); strich(c, 3.5, INK);
  });
}
const hand = (c, x, y, r = 17) => { shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5); };

export default {
  name: "Pelikan-Taxi", satz: "Ein Pelikan holt den Gegner samt Ball im Schnabel ab. Der Fahrpreis ist ein Fisch.",
  momente: [0.27, 0.59, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 372, ball: true, react: { opp: "ptWeg", me: "ptWeg" }, reaktionen: { ptWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) {
      const t = s.t, k = smooth((t - 0.84) / 0.2) * aus(s, 0.24);
      if (k > 0.02) feld(c, s, () => { // Licht aus auf den Rängen: Kopf und Schnabel stehen vor ruhigem Grund
        const h = -(G - K.FT) / s.gr; c.save(); c.globalAlpha *= k; c.beginPath(); c.rect(-2500, h - 1600, 6000, 1600); c.clip();
        c.fillStyle = lin(c, h - 640, h, [[0, "rgba(10,18,58,.7)"], [0.5, "rgba(16,34,96,.9)"], [1, "rgba(28,58,140,.84)"]]); c.fillRect(-2500, h - 1600, 6000, 1601);
        c.beginPath(); c.moveTo(-2500, h - 3); c.lineTo(3500, h - 3); strich(c, 7, INK); c.restore();
        glow(c, 520, -250, 560, "96,190,255", 0.62 * k, 0.8);
      });
      merken(c, s);
    },
    front(c, s, a) {
      const p = lauf(s), t = p.t, S = ort(s, s.i), O = ort(s, 1 - s.i), gr = 1 + 0.1 * smooth((t - 0.92) / 0.24);
      K.einmal(s, "happ", 0.68, () => a.shake(10));
      ringeWeg(c, s);
      const flug = p.fort ** 1.7, fy = -760 * flug, fx = 330 * flug;
      feld(c, s, () => {
        c.translate(430, 0); c.scale(gr, gr); c.translate(-430, 0);
        // Schatten eilt voraus, dann Bremsspuren
        if (p.fort < 1) K.schatten(c, p.X + 150 + (1 - p.da) * 260 + 90 * (1 - p.schub), 250 * (1 - flug * 0.6), 0.26 * (1 - flug), 4);
        bremsspur(c, -110, p.X + 34, 0.9 * smooth((t - 0.32) / 0.1) * (1 - smooth((t - 0.72) / 0.14)));

        for (const [x, r, t0, d] of [[-60, 24, 0.12, 0.3], [-20, 30, 0.2, 0.32], [40, 20, 0.27, 0.3], [-86, 34, 0.42, 0.4], [-38, 24, 0.46, 0.38]]) wolke(c, (t0 < 0.4 ? mix(-460, 60, eo((t0 - 0.02) / 0.3)) : 60 + 90 * smooth((t0 - 0.4) / 0.15)) + x, 2, r, (t - t0) / d);
        if (p.fort > 0) for (const x of [-60, 60, 150]) wolke(c, 220 + x, 2, 34, p.fort * 0.8 + 0.02);
        const ruck = Math.sin(t * 40) * 1.6 * (t > 0.7 && t < 0.92 ? 1 : 0), duck = p.runter;
        const hx = HX + duck * 118 + p.brems * 16, hy = HY + duck * 156 + p.brems * 44, kipp = -p.brems * 0.1 - flug * 0.3, tritt = -Math.sin(p.voll * Math.PI) * 34;
        // Schnabelöffnung: beim Baggern offen, dann zu, zur Pointe als Verdeck hoch
        const offen = Math.max(smooth((t - 0.3) / 0.1) * (1 - smooth((t - 0.69) / 0.09)) * 0.77, p.auf * 0.8 * (1 - smooth((t - 1.34) / 0.1) * 0.35));
        // Schütze hüpft über den Schnabel nach vorn
        const SX = mix(S, 962, smooth(p.sprung)), SY = -Math.sin(p.sprung * Math.PI) * 215;
        const schuetze = () => {
          K.schatten(c, SX, 52 * (1 + SY / 500), 0.32, 3);
          const f = back((t - 0.86) / 0.2), weg = smooth((t - 1.34) / 0.1), hoch = Math.sin(t * 7) * 5 * f;
          at(c, SX, SY, p.sprung > 0 && p.sprung < 1 ? (p.sprung - 0.5) * 0.5 : -0.07 * f, 1 + 0.12 * f, () => {
            const fxx = mix(-38, -86, f), fyy = mix(-60, -176, f) + hoch;
            if (f > 0.02) { rohr(c, q => { q.moveTo(-38, -72); q.quadraticCurveTo(-96, -96, fxx, fyy); }, 15, s.col); if (!weg) at(c, fxx - 6, fyy - 30, 0, f * 0.98, () => fisch(c, Math.PI * 0.94 + Math.sin(t * 16) * 0.1)); hand(c, fxx, fyy, 19); }
            drawHead(c, s.ch, 0, -58, 56, { dir: -1, mood: "happy", look: Math.PI + 0.6, t }); drawWornShoe(c, undefined, 10, -8, 22, -1, s.col, 0, 0);
          });
        };
        // Gegner und Ball: hüpfen hoch, der Schnabel schiebt sich darunter, dann kippen sie über den Rand hinein
        const flug1 = clamp((t - 0.33) / 0.37, 0, 1), rollt = eo((t - 0.05) / 0.34), M0 = c.getTransform();
        const bahnB = v => [mix(mix(-40, O - 118, rollt), p.X + 240 + 176, smooth(v)), -32 - Math.abs(Math.sin(rollt * Math.PI * 2)) * 80 * (1 - rollt) - Math.sin(v * Math.PI) * 104 - smooth((v - 0.6) / 0.4) * 24];
        const bahnG = v => [mix(O, p.X + 240 + 338, smooth(v)), -56 - Math.sin(v * Math.PI) * 122 + smooth((v - 0.55) / 0.45) * 14];
        const spur = (bahn, dy) => { const u = flug1; if (u < 0.15 || u > 0.8) return; for (const d of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 10; i++) { const v = mix(Math.max(0, u - 0.42), u - 0.16, i / 10), [x, y] = bahn(v); c.lineTo(x + d * dy, y + dy * 0.4); } strich(c, 13, INK); strich(c, 6, "#fff"); } };
        const fahrgast = () => { // im Feld gezeichnet, aber hinter dem vorderen Schnabelrand
          c.save(); c.setTransform(M0); const w = Math.sin(flug1 * Math.PI), e = smooth((flug1 - 0.55) / 0.45), [bx, by] = bahnB(flug1), [gx, gy] = bahnG(flug1);
          spur(bahnB, 15); spur(bahnG, 26);
          drawBall(c, s.skin, bx, by, 32, t * 8);
          at(c, gx, gy, -flug1 * 0.7, 1 - 0.1 * w - 0.3 * e, () => { if (flug1 > 0.05) for (const [x0, x, y] of [[-40, -84, -34], [40, 82, -46]]) { rohr(c, q => { q.moveTo(x0, 4); q.quadraticCurveTo(x * 0.9, 12, x, y + Math.sin(t * 30 + x) * 6); }, 13, team(1 - s.i)); hand(c, x, y + Math.sin(t * 30 + x) * 6, 15); } drawHead(c, s.gegner, 0, 0, 54, { dir: -1, mood: "", look: Math.PI + 0.4, t }); drawWornShoe(c, undefined, 9, 48, 21, -1, team(1 - s.i), 0, 0); });
          c.restore();
        };
        if (flug1 < 0.1) { K.schatten(c, O, 54, 0.3, 3); }
        if (p.sprung < 0.05) schuetze();

        at(c, p.X + fx, fy + tritt, kipp, 1, () => {
          const flatter = p.fort > 0 ? 0.5 + 0.5 * Math.cos(p.fort * 16) : 0, k = Math.max(p.brems, p.fort > 0 ? flatter : 0);
          if (p.brems > 0.05 || p.fort > 0) at(c, 14, 46, 0, 1.2, () => fluegel(c, k, false));
          const fr = -p.brems * 0.5 + flug * 1.2; at(c, -28, 0, 0, 1, () => fuss(c, 0, fr, false)); at(c, 30, 0, 0, 1, () => fuss(c, 0, fr, true));
          koerper(c); if (!p.fort) koffer(c, t); hals(c, hx, hy, duck);
          at(c, hx, hy + ruck, duck * 0.2 + p.brems * 0.13 - p.auf * 0.02, 1, () => {
            // hinterer Schnabelrand und Innenraum
            if (offen > 0.2 || t < 0.68) oberschnabel(c, -offen);
            shape(c, q => { q.moveTo(-16, 4); q.lineTo(4, -26); q.lineTo(LANG - 40, -20); q.lineTo(LANG, 6); }, "#8e2f33", INK, L);
            if (t >= 0.4 && t < 0.71) fahrgast();
            if (p.auf > 0.02) { // Fahrgast und angeschnallter Ball
              const u = p.auf, w = Math.sin(t * 10) * 2;
              at(c, 126, mix(50, -42, u), 0, 1, () => { shape(c, ell(0, 0, 58), "#fff", null); drawBall(c, s.skin, 0, 0, 53, 0.4); c.beginPath(); c.moveTo(-52, 8); c.quadraticCurveTo(-4, 42, 50, 12); strich(c, 18, INK); strich(c, 10, "#3a6cff"); shape(c, box(-13, 15, 26, 20, 5), GELB, INK, 4); });
              at(c, 256, mix(70, -48, u) + w, 0.05, 1, () => { rohr(c, q => { q.moveTo(-40, 20); q.quadraticCurveTo(-74, 0, -70, -50 - w * 3); }, 13, team(1 - s.i)); hand(c, -70, -56 - w * 3, 16); drawHead(c, s.gegner, 0, 0, 59, { dir: 1, mood: "happy", look: 0, t }); });
            }
            at(c, 0, 0, 0, 1, () => sack(c, mix(0.1, 1, p.voll), p.voll), 1 - duck * 0.42);
            kante(c); zaehler(c, s, back((t - 0.94) / 0.16), t > 1.36);
            if (p.auf > 0.5) { const w = team(1 - s.i); rohr(c, q => { q.moveTo(300, -26); q.quadraticCurveTo(342, -34, 348, -16); q.lineTo(326, 6); }, 14, w); hand(c, 322, 8, 16); }
            if (offen <= 0.2 && t >= 0.68 || offen < 0.04) { /* geschlossen: Oberschnabel liegt auf */ at(c, 0, 0, 0, 1, () => oberschnabel(c, -offen)); }
            kopf(c, s, p, mix(0.3, 1, p.auf)); schild(c, s, p.auf > 0.5);
            if (p.auf > 0.6 && t < 1.36) { const u = (t * 1.6) % 1; shape(c, q => { const x = LANG - 34, y = 26 + u * 30; q.moveTo(x, y - 12); q.quadraticCurveTo(x + 11, y + 8, x, y + 10); q.quadraticCurveTo(x - 11, y + 8, x, y - 12); }, "#a9e6ff", INK, 3.5); }
          });
          if (p.fort > 0) { const sw = Math.sin(p.fort * 9) * 0.35; at(c, 20, -10, sw + 0.25, 1, () => { const l = 74 * smooth(p.fort / 0.4); c.beginPath(); c.moveTo(0, -20); c.lineTo(0, l); strich(c, 11, INK); strich(c, 4, "#ffe6b0"); at(c, 59, l + 246, 0, 1, () => koffer(c, t)); }); }
          fluegelZu(c, p.fort > 0 ? k : p.brems * 0.5);
        });
        if (t < 0.4) fahrgast();
        if (!(p.sprung < 0.05)) schuetze();
        if (t > 1.34 && t < 1.45) { const u = (t - 1.34) / 0.11, x0 = 960 - 90, y0 = -206; at(c, mix(x0, 452 + fx, u), mix(y0, -300 + fy, u) - Math.sin(u * Math.PI) * 190, 0, 1 - 0.65 * u, () => fisch(c, Math.PI - u * 4)); }
      });
    },
  },
};
