// Pfauenrad: In jeder Feder ist der Schütze in sich selbst verliebt. Der Gegner klebt sein eigenes Plakat mitten hinein, und der Kleister tropft dem Pfau aufs Krönchen.
import * as K from "../kit.js";
import { CHARS } from "/js/content/config.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, lin, linX, mix, poly, rng, rohr, shape, smooth, star, staub, strich } = K;
const L = 5, BLAU = "#2b55e6", BLAUL = "#6c97ff", BLAUD = "#1a2f9e", SMA = "#17b57e", SMAL = "#62e3a4", SMAD = "#0a7a62", PET = "#0f8296", PETL = "#3cc3cf", PETD = "#085468", GOLD = "#ffc93a", GOLDL = "#fff0a6", GOLDD = "#d98a16", KLEB = "#fff";
const X = 722, PY = -112, RA = 372, AUGE = 84, PR = 424, TAFEL = 8;         // Pfau, Drehpunkt des Rads, Abstand der Federaugen, Augengröße, Abstand des Plakats
const AUF = 0.4, KLATSCH = 0.93, GRAD = Math.PI / 180, ZU = -106 * GRAD;     // Rad klappt auf, Plakat klatscht dran, Winkel des Bündels
/** Saal verdunkeln: Ränge und Anzeigetafel treten hinter die Pointe zurück */
const saal = (c, k) => { if (k < 0.02) return; c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, K.FT - 60, K.FT + 60, [[0, "rgba(10,12,48,.6)"], [1, "rgba(10,12,48,0)"]]); c.fillRect(-900, -1200, W + 1800, 1200 + K.FT + 60); shape(c, box(K.M - 178, TAFEL - 28, 356, 206, 22), "rgba(12,14,50,.9)", null); c.restore(); };
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); if (!o.ohneSchuh) drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08, r * 0.4, o.dir || 1, col, o.srot || 0, 1); };
const hand = (c, x, y, r = 14) => form(c, ell(x, y, r, r * 0.94), "#fff", () => fleck(c, x + 2, y + r * 0.8, r, r * 0.45, "#cfd8ea"), 4);
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const kurve = (P, n = 8) => { const o = [], g = i => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const f = j / n; o.push([0, 1].map(k => { const [a, b, e, h] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - h + f * (3 * (b - e) + h - a))); })); } o.push(P[P.length - 1]); return o; };

// ---------- Rad: vorn sieben helle Federn mit Köpfen, dahinter auf Lücke sechs dunkle ----------
const VORN = [-3, 3, -2, 2, -1, 1, 0].map(n => ({ n, w: n * 29.4 * GRAD, z: n % 2 !== 0 })), HINTEN = [-2.5, 2.5, -1.5, 1.5, -0.5, 0.5].map(n => ({ n, w: n * 29.4 * GRAD }));
const herz = (c, x, y, g, col = "#ff4d6d", lw = 4) => form(c, q => { q.moveTo(x, y + g); q.bezierCurveTo(x - g * 1.7, y - g * 0.1, x - g * 0.9, y - g * 1.2, x, y - g * 0.4); q.bezierCurveTo(x + g * 0.9, y - g * 1.2, x + g * 1.7, y - g * 0.1, x, y + g); }, col, () => fleck(c, x - g * 0.45, y - g * 0.4, g * 0.24, g * 0.17, "#ffd0da", -0.6), lw);
/** Selbstverliebte Porträts: 0 lacht, 1 zwinkert, 2 Kussmund, 3 Siegerlächeln, 4 Sternbrille, 5 Herzaugen */
function portraet(c, ch, r, art) {
  const haut = K.shade((CHARS.find(q => q.id === ch) || {}).skin || "#f2c79c", 0.03), mx = r * 0.14, my = r * 0.42, ruhig = o => drawHead(c, ch, 0, 0, r, { dir: 1, mood: "", look: 0, t: 1, ...o });
  drawHead(c, ch, 0, 0, r, { dir: 1, mood: "happy", look: 0, t: 1 });
  if (art === 1) inside(c, ell(mx - r * 0.27, -r * 0.1, r * 0.26, r * 0.33), () => ruhig({ look: 0.2 }));
  if (art === 3) inside(c, q => { for (const f of [-1, 1]) { const x = mx + f * r * 0.27; q.moveTo(x + r * 0.26, -r * 0.1); q.ellipse(x, -r * 0.1, r * 0.26, r * 0.33, 0, 0, TAU); } }, () => ruhig({ look: -0.5 }));
  if (art === 2) {
    fleck(c, mx, my + r * 0.08, r * 0.36, r * 0.25, haut);
    form(c, q => { q.moveTo(mx - r * 0.15, my + r * 0.04); q.bezierCurveTo(mx - r * 0.14, my - r * 0.16, mx - r * 0.02, my - r * 0.15, mx, my - r * 0.07); q.bezierCurveTo(mx + r * 0.02, my - r * 0.15, mx + r * 0.14, my - r * 0.16, mx + r * 0.15, my + r * 0.04); q.bezierCurveTo(mx + r * 0.1, my + r * 0.24, mx - r * 0.1, my + r * 0.24, mx - r * 0.15, my + r * 0.04); }, "#ff5a7c", () => fleck(c, mx - r * 0.05, my + r * 0.13, r * 0.06, r * 0.03, "#ffd0da"), 4);
    fleck(c, mx, my + r * 0.02, r * 0.045, r * 0.035, INK); herz(c, r * 0.86, r * 0.34, r * 0.19, "#ff4d6d", 4);
  }
  if (art === 3) {
    fleck(c, mx, my + r * 0.08, r * 0.38, r * 0.25, haut);
    form(c, q => { q.moveTo(mx - r * 0.4, my - r * 0.12); q.quadraticCurveTo(mx, my + r * 0.02, mx + r * 0.42, my - r * 0.16); q.quadraticCurveTo(mx + r * 0.3, my + r * 0.34, mx, my + r * 0.34); q.quadraticCurveTo(mx - r * 0.3, my + r * 0.34, mx - r * 0.4, my - r * 0.12); }, "#fff", () => { c.beginPath(); for (const u of [-0.2, -0.02, 0.16]) { c.moveTo(mx + r * u, my - r * 0.1); c.lineTo(mx + r * u * 0.9, my + r * 0.4); } strich(c, 2.5, "#b9c4da"); }, 4);
    shape(c, star(mx + r * 0.42, my - r * 0.02, r * 0.26, r * 0.07, 4), "#fff", INK, 3);
  }
  if (art === 4) { c.beginPath(); c.moveTo(-r * 0.75, -r * 0.1); c.lineTo(r * 0.92, -r * 0.1); strich(c, 7, INK); for (const f of [-1, 1]) { form(c, star(mx + f * r * 0.32, -r * 0.08, r * 0.35, r * 0.19), "#ff4fa0", () => { c.fillStyle = "#ff9fd0"; c.beginPath(); c.moveTo(mx + f * r * 0.33 - r * 0.3, r * 0.2); c.lineTo(mx + f * r * 0.33, -r * 0.5); c.lineTo(mx + f * r * 0.33 + r * 0.12, -r * 0.5); c.lineTo(mx + f * r * 0.33 - r * 0.12, r * 0.4); c.fill(); }, 4.5); } }
  if (art === 5) for (const f of [-1, 1]) { fleck(c, mx + f * r * 0.28, -r * 0.04, r * 0.24, r * 0.2, haut); herz(c, mx + f * r * 0.29, -r * 0.02, r * 0.22, "#ff3b5f", 3.5); }
}
const KUNST = { "-3": 4, "-2": 2, "-1": 1, 0: 0, 1: 3, 2: 5, 3: 0 };
const blattform = (R, b, z) => q => { q.moveTo(-8, 6); q.bezierCurveTo(-18, -R * 0.42, -b, -R * 0.6, -b, -R); for (let i = 1; i <= z; i++) { const a = Math.PI + i / z * Math.PI, a1 = a - Math.PI / z / 2, u = b * 1.17; q.quadraticCurveTo(Math.cos(a1) * u, -R + Math.sin(a1) * u, Math.cos(a) * b, -R + Math.sin(a) * b); } q.bezierCurveTo(b, -R * 0.6, 18, -R * 0.42, 8, 6); q.closePath(); };
function hinterfeder(c, w) {
  c.save(); c.rotate(w); const R = 456, b = 78;
  form(c, blattform(R, b, 6), "#0b5a78", () => { fleck(c, 60, -R + 10, 40, 130, "#073e58"); c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * 6, -R + 34); c.lineTo(i * 21, -R - b * 0.72 + Math.abs(i) * 9); } strich(c, 5, "#1f86a0"); });
  shape(c, ell(0, -R - 22, 25, 23), GOLD, INK, 4.5); shape(c, ell(0, -R - 17, 12, 11), "#0c3a86", null); c.restore();
}
/** um: 0 gewöhnliches Pfauenauge, 1 Porträt; dazwischen dreht sich die Scheibe wie eine Münze und blitzt */
function feder(c, f, w, um, ch, t) {
  const R = RA, g = AUGE, b = g + 15, m = f.z ? "#17b9b4" : "#1ecb8c", h = f.z ? "#7ff0e4" : "#8df5b4", d = f.z ? "#0b7f8c" : "#0e8d68";
  c.save(); c.rotate(w);
  form(c, blattform(R, b, 8), m, () => {
    c.fillStyle = d; c.beginPath(); c.moveTo(0, 10); c.lineTo(b + 40, 10); c.lineTo(b + 40, -R - b - 40); c.lineTo(b * 0.75, -R - b); c.quadraticCurveTo(b * 0.7, -R * 0.5, 0, 0); c.fill();
    c.beginPath(); for (let i = 0; i < 6; i++) for (const v of [-1, 1]) { const y = -R * 0.74 + i * 24, l = mix(62, 24, i / 5); c.moveTo(0, y + 12); c.quadraticCurveTo(v * l * 0.5, y + 6, v * l, y - 14); } c.moveTo(0, 0); c.lineTo(0, -R + g); strich(c, 4, h);
    c.beginPath(); for (let i = 0; i < 15; i++) { const a = i / 14 * Math.PI + Math.PI; c.moveTo(Math.cos(a) * (g + 3), -R + Math.sin(a) * (g + 3)); c.lineTo(Math.cos(a) * (g + 13), -R + Math.sin(a) * (g + 13)); } strich(c, 4.5, h);
  });
  c.translate(0, -R); c.rotate(-w * 0.8); const bild = um > 0.5, sx = Math.max(0.12, Math.abs(Math.cos(um * Math.PI))), blitz = Math.sin(clamp(um, 0, 1) * Math.PI);
  c.save(); c.scale(sx, 1);
  form(c, ell(0, 0, g), GOLD, () => { fleck(c, 0, g * 0.62, g, g * 0.5, GOLDD); fleck(c, -g * 0.3, -g * 0.86, g * 0.5, g * 0.16, GOLDL, -0.3); }, L);
  if (!bild) { shape(c, ell(0, 4, g * 0.68, g * 0.7), "#19c3c9", INK, 4.5); form(c, q => { q.moveTo(0, -g * 0.16); q.bezierCurveTo(g * 0.2, -g * 0.5, g * 0.56, -g * 0.24, g * 0.44, g * 0.14); q.bezierCurveTo(g * 0.3, g * 0.56, -g * 0.3, g * 0.56, -g * 0.44, g * 0.14); q.bezierCurveTo(-g * 0.56, -g * 0.24, -g * 0.2, -g * 0.5, 0, -g * 0.16); }, "#16287f", () => fleck(c, -g * 0.2, -g * 0.12, g * 0.14, g * 0.09, "#7f9cff", -0.5), 4); }
  else {
    shape(c, ell(0, 0, g - 11), f.z ? "#d9fff6" : "#fff3c4", INK, 4);
    inside(c, q => { q.rect(-g * 1.4, -g * 1.6, g * 2.8, g * 1.6); q.ellipse(0, 0, g - 13, g - 13, 0, 0, TAU); }, () => { c.translate(-g * 0.05, g * 0.1 + Math.sin(t * 9 + f.n * 2) * 1.2); portraet(c, ch, g * 0.66, KUNST[f.n]); });
  }
  if (blitz > 0.1) { c.save(); c.globalAlpha *= blitz * 0.75; shape(c, ell(0, 0, g + 2), "#fffbe0", null); c.restore(); }
  c.restore();
  if (blitz > 0.1) for (const [x, y, q] of [[g * 0.8, -g * 0.8, 34], [-g * 0.9, g * 0.3, 22]]) shape(c, star(x, y, q * blitz, q * blitz * 0.28, 4), "#fff", INK, 4);
  c.restore();
}
/** Deckfedern hinter dem Pfau: drei Lagen Schuppen in Blaugrün, von Winkel a bis b */
function decke(c, a, b) {
  for (const [n, r, col, hell, dunkel] of [[9, 244, "#0f8297", "#4fd0d2", "#0a6076"], [8, 184, "#1566b0", "#6fb4f2", "#104a8c"], [6, 124, "#0f8297", "#4fd0d2", "#0a6076"]]) {
    const st = (b - a) / n, ir = r - 74;
    for (let i = 0; i < n; i++) { const w = a + (i + 0.5) * st; c.save(); c.rotate(w); const hb = Math.sin(st / 2) * r * 1.12;
      form(c, q => { q.moveTo(-hb * 0.5, -ir * 0.6); q.lineTo(-hb, -r + 18); q.bezierCurveTo(-hb, -r - 22, hb, -r - 22, hb, -r + 18); q.lineTo(hb * 0.5, -ir * 0.6); q.closePath(); }, col, () => { fleck(c, 0, -r + 74, hb * 1.3, 54, dunkel); c.beginPath(); c.moveTo(0, -r - 4); c.lineTo(0, -ir * 0.6); for (const v of [-1, 1]) for (const y of [14, 32]) { c.moveTo(0, -r + y + 12); c.lineTo(v * hb * 0.55, -r + y - 6); } strich(c, 4, hell); }, 4.5); c.restore(); }
  }
}
/** Geschlossene lange Schleppe, liegt nach -x am Boden; 0,0 = Bürzel */
function schleppe(c, t) {
  const w = i => Math.sin(t * 16 - i * 0.9) * 5, saum = [[-470, 96], [-500, 70], [-486, 44], [-506, 16], [-478, -8], [-484, -36], [-446, -48]];
  const p = q => { q.moveTo(16, -34); q.bezierCurveTo(-110, -60 + w(1), -290, -78 + w(3), -446, -48); [...saum].reverse().slice(1).forEach(([x, y], i) => q.quadraticCurveTo(x - 24, y - 16 + w(5), x, y + w(5) * 0.4)); q.bezierCurveTo(-320, 118, -120, 112, 14, 40); q.closePath(); };
  form(c, p, "#18bd8a", () => {
    fleck(c, -230, 122, 330, 44, "#0b7f6c"); c.beginPath(); for (const [y0, y1] of [[-20, -40], [-8, -4], [6, 40], [18, 78]]) { c.moveTo(0, y0); c.bezierCurveTo(-150, y0 * 1.6, -300, y1, -500, y1); } strich(c, 5, "#7df0b4");
    c.beginPath(); for (let x = -60; x > -480; x -= 34) for (const y of [-34, 6, 46]) { c.moveTo(x, y + 12); c.lineTo(x - 18, y); } strich(c, 4, "#0e8d68");
  }, L + 1);
  for (const [x, y, g] of [[-120, -14, 19], [-176, 34, 22], [-226, -26, 25], [-292, 42, 28], [-340, -16, 30], [-422, 52, 33], [-436, -10, 27]]) { const yy = y + w(-x / 90) * 0.5; form(c, ell(x, yy, g * 1.2, g), GOLD, () => fleck(c, x, yy + g * 0.8, g * 1.2, g * 0.4, GOLDD), 4.5); shape(c, ell(x - 3, yy, g * 0.8, g * 0.68), "#19c3c9", null); shape(c, ell(x - 5, yy, g * 0.46, g * 0.42), "#16287f", null); fleck(c, x - 9, yy - g * 0.14, g * 0.14, g * 0.1, "#b9c8ff"); }
}
// ---------- Selbstporträt: frech, mit Zunge und Papierkrone ----------
function plakat(c, ch, wehen) {
  const b = 94, h = 108;
  for (const [x, y, r] of [[-66, h - 2, 11], [-30, h + 2, 9], [44, h - 2, 12]]) form(c, q => { q.moveTo(x - r, y - 8); q.lineTo(x - r * 0.8, y + r * 1.1); q.arc(x, y + r * 1.2, r * 0.8, Math.PI, 0, true); q.lineTo(x + r, y - 8); q.closePath(); }, KLEB, () => fleck(c, x + 5, y + r, 4, r, "#cddcf0"), 4);
  const papier = q => { q.moveTo(-b, -h); q.lineTo(b, -h - 3); q.lineTo(b + 2, h - 26); q.lineTo(b - 24, h); q.lineTo(-b + 2, h + 1); q.closePath(); };
  c.beginPath(); papier(c); strich(c, 20, "#fff"); form(c, papier, "#13bfd6", () => { fleck(c, 60, h, 130, 40, "#0c8fb0"); }, L + 1);
  const innen = box(-b + 14, -h + 13, 2 * b - 27, 2 * h - 27, 5);
  form(c, innen, "#fff6cf", () => { c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + 0.12; c.moveTo(0, 16); c.lineTo(Math.cos(w) * 190, 16 + Math.sin(w) * 190); c.lineTo(Math.cos(w + 0.26) * 190, 16 + Math.sin(w + 0.26) * 190); c.closePath(); } c.fillStyle = "#ffdf6b"; c.fill(); }, 4);
  const r = 60; c.save(); c.translate(-4, 28); drawHead(c, ch, 0, 0, r, { dir: 1, mood: "happy", t: 1 });
  inside(c, ell(0, 8, r * 0.9, r * 0.82), () => glow(c, -10, 6, r * 1.15, "255,205,150", 0.42));
  form(c, q => { q.moveTo(r * 0.02, r * 0.5); q.lineTo(r * 0.38, r * 0.5); q.bezierCurveTo(r * 0.44, r * 0.9, r * 0.3, r * 1.02, r * 0.2, r * 1.02); q.bezierCurveTo(r * 0.06, r * 1.02, -r * 0.04, r * 0.86, r * 0.02, r * 0.5); }, "#ff6f91", () => { c.beginPath(); c.moveTo(r * 0.2, r * 0.5); c.lineTo(r * 0.2, r * 0.8); strich(c, 4, "#c93561"); }, 4.5);
  c.restore();
  form(c, poly([[-36, -30], [-44, -78], [-20, -56], [-3, -90], [15, -56], [39, -78], [30, -30]]), "#ffd23c", () => { c.fillStyle = "#ff9b2e"; c.fillRect(-50, -42, 100, 14); }, 5);
  for (const [x, y] of [[-20, -44], [-3, -47], [14, -44]]) shape(c, ell(x, y, 4.5), "#e2452f", null);
  form(c, poly([[b + 2, h - 26], [b - 24, h], [b - 26 - wehen * 6, h - 24 - wehen * 6]]), "#d8f7fa", null, 4);
}
// ---------- Pfau (schaut nach +x), 0,0 = Boden unter dem Bauch ----------
function bein(c, x, w, hinten) { at(c, x, -46, w, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(-3, 22); q.lineTo(2, 42); q.moveTo(-9, 45); q.lineTo(2, 41); q.lineTo(18, 45); }, 6, hinten ? GOLDD : GOLD); }); }
/** Hals als Schlauch mit Licht links und Schatten rechts */
function schlauch(c, P, w0, w1) {
  const pts = kurve(P), n = pts.length - 1, li = [], re = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(w0, w1, (i / n) ** 0.8), nx = (b[1] - a[1]) / d * w, ny = -(b[0] - a[0]) / d * w; li.push([x + nx, y + ny]); re.push([x - nx, y - ny]); });
  const hals = q => { li.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); [...re].reverse().forEach(([x, y]) => q.lineTo(x, y)); }, zug = Q => { c.beginPath(); Q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  c.beginPath(); hals(c); strich(c, 12, INK); c.fillStyle = BLAU; c.fill(); inside(c, q => { hals(q); q.closePath(); }, () => { zug(li); strich(c, 15, BLAUL); zug(re); strich(c, 13, BLAUD); });
  return pts[n];
}
const schuppen = (c, P, b = 9) => { c.beginPath(); for (const [x, y] of P) { c.moveTo(x - b, y); c.quadraticCurveTo(x, y + b * 1.1, x + b, y); } };
/** vor: 0 Seitenansicht beim Stolzieren, 1 Brust nach vorn */
function pfau(c, o) {
  const { gang, zur, t, raus: rp, vor, kleister = 0 } = o, sch = Math.sin(gang); let kopf;
  c.save(); c.scale(1 - 0.45 * Math.sin(vor * Math.PI), 1);
  if (vor < 0.5) {
    bein(c, -14, sch * 0.5, true); bein(c, 20, -sch * 0.5);
    form(c, q => { q.moveTo(-80, -88); q.bezierCurveTo(-66, -142, -8, -142, 28, -150); q.bezierCurveTo(70, -160, 92, -122, 82, -90); q.bezierCurveTo(70, -48, 22, -32, -14, -36); q.bezierCurveTo(-48, -40, -70, -58, -80, -88); }, lin(c, -150, -36, [[0, BLAUL], [0.3, BLAU], [0.72, BLAU], [1, BLAUD]]), null, L + 1);
    form(c, q => { q.moveTo(24, -112); q.bezierCurveTo(-4, -132, -58, -124, -92, -100); q.lineTo(-74, -94); q.lineTo(-86, -82); q.lineTo(-62, -80); q.lineTo(-68, -68); q.bezierCurveTo(-30, -58, 24, -66, 24, -112); }, "#f0b54a", () => { fleck(c, -20, -62, 60, 14, GOLDD); schuppen(c, [[-52, -98], [-28, -88], [-20, -108], [0, -96], [-44, -80]], 8); strich(c, 4, "#8f4f14"); });
    kopf = schlauch(c, [[48, -100], [82, -142], [78, -190], [90, -226]], 36, 17); fleck(c, 50, -98, 32, 26, BLAU); schuppen(c, [[38, -84], [58, -76], [62, -100], [40, -108]]); strich(c, 4.5, BLAUL);
  } else {
    for (const f of [-1, 1]) { const g = q => { q.moveTo(f * 24, -46); q.lineTo(f * 26, -10); q.moveTo(f * 26 - 17, 2); q.lineTo(f * 26, -10); q.lineTo(f * 26 + 17, 2); q.moveTo(f * 26, -10); q.lineTo(f * 26 + 2, 5); }; rohr(c, g, 7, f > 0 ? GOLD : GOLDD); }
    // Flügel stolz abgespreizt, davor die runde Brust
    for (const f of [-1, 1]) at(c, f * 50, -132, f * (-0.16 + zur * -0.28), 1, () => { c.scale(f, 1); form(c, q => { q.moveTo(-16, -14); q.bezierCurveTo(34, -28, 66, 8, 58, 54); q.lineTo(43, 48); q.lineTo(42, 76); q.lineTo(26, 62); q.lineTo(18, 86); q.bezierCurveTo(-10, 66, -22, 20, -16, -14); q.closePath(); }, "#f0b54a", () => { fleck(c, 8, 74, 50, 22, GOLDD); schuppen(c, [[8, 6], [32, 14], [16, 28], [40, 34], [22, 48]], 9); strich(c, 4, "#8f4f14"); }); });
    form(c, q => { q.moveTo(-30, -176); q.bezierCurveTo(-66, -156, -88, -112, -72, -72); q.bezierCurveTo(-56, -36, 56, -36, 72, -72); q.bezierCurveTo(88, -112, 66, -156, 30, -176); q.closePath(); }, BLAU, () => { fleck(c, 14, -44, 90, 30, BLAUD); fleck(c, 62, -96, 20, 60, BLAUD, 0.1); fleck(c, -14, -102, 48, 46, "#3f70f5"); fleck(c, -36, -140, 20, 30, BLAUL, 0.5); schuppen(c, [[-26, -126], [0, -122], [26, -126], [-40, -104], [-13, -100], [14, -100], [40, -104], [-26, -80], [0, -77], [26, -80]], 10); strich(c, 4.5, "#8fb4ff"); }, L + 1);
    kopf = schlauch(c, [[2, -142], [6, -176], [mix(16, 12, zur), mix(-206, -196, zur)], [mix(12, 4, zur), mix(-240, -222, zur)]], 39, 19); fleck(c, 2, -138, 45, 26, "#3f70f5"); schuppen(c, [[-26, -126], [0, -122], [26, -126]], 10); strich(c, 4.5, "#8fb4ff");
  }
  c.restore();
  // Kopf
  const [kx, ky] = kopf, dreh = zur > 0.5 ? -1 : 1;
  at(c, kx, ky, mix(rp ? Math.sin(t * 40) * 0.1 : 0, 0.42, zur), mix(1.12, 1.34, zur), () => {
    c.scale(dreh * Math.max(0.2, Math.abs(zur * 2 - 1)), 1);
    for (const [x, y] of [[-24, -52], [-6, -60], [12, -56]]) { rohr(c, q => { q.moveTo(-3, -22); q.quadraticCurveTo(x * 0.5 - 4, y * 0.7, x, y); }, 3, GOLD); form(c, ell(x, y, 8, 8), PETL, () => fleck(c, x + 2, y + 5, 7, 4, PET), 4); }
    const kp = ell(0, -8, 33, 30); form(c, kp, BLAU, () => { fleck(c, -6, -32, 26, 9, BLAUL); fleck(c, -6, 20, 34, 12, BLAUD); }, L);
    const m = zur * 13 + (rp ? 6 : 0);
    if (m > 2) shape(c, poly([[24, -8], [46, -2], [44, 4 + m], [22, 8 + m * 0.3]]), "#8f1f3c", INK, 4);
    form(c, q => { q.moveTo(22, -20); q.quadraticCurveTo(48, -20 - m * 0.3, 60, -2 - m * 0.4); q.quadraticCurveTo(38, 0, 24, 0); q.closePath(); }, GOLD, () => fleck(c, 38, 0, 24, 5, GOLDD), 4.5);
    form(c, q => { q.moveTo(23, 2 + m * 0.5); q.lineTo(46, 3 + m); q.quadraticCurveTo(34, 15 + m, 21, 9 + m * 0.6); q.closePath(); }, GOLD, null, 4.5);
    // Goldkrönchen, darauf der Kleisterklecks
    form(c, poly([[-24, -30], [-30, -54], [-15, -43], [-4, -60], [8, -44], [23, -54], [18, -30]]), GOLD, () => { fleck(c, -4, -32, 26, 5, GOLDD); }, 4); shape(c, ell(-4, -40, 4), "#ff5a6e", null);
    if (kleister > 0.05) at(c, -14, -56, 0.05, kleister, () => form(c, q => { q.moveTo(-19, 2); q.bezierCurveTo(-22, -15, -4, -20, 4, -13); q.bezierCurveTo(20, -14, 24, 2, 16, 5); q.lineTo(12, 5); q.lineTo(11, 15); q.arc(5.5, 15, 5.5, 0, Math.PI); q.lineTo(-1, 5); q.lineTo(-5, 30 * kleister); q.arc(-11, 30 * kleister, 6, 0, Math.PI); q.lineTo(-17, 6); q.closePath(); }, KLEB, () => fleck(c, 8, 6, 12, 9, "#cddcf0"), 4));
    const ra = mix(12, 17, zur); form(c, ell(6, -11, ra + 3, ra + 4), "#fff", null, 4); shape(c, ell(6 + ra * 0.3, -11 - ra * 0.1 - zur * 5, mix(7, 6, zur)), INK, null); shape(c, ell(8 + ra * 0.3, -14 - zur * 5, 2.2), "#fff", null);
    if (zur < 0.4) { inside(c, ell(6, -11, ra + 1, ra + 2), () => { c.fillStyle = BLAUL; c.fillRect(-20, -40, 50, 25); }); c.beginPath(); c.moveTo(-9, -15); c.lineTo(21, -15); strich(c, 4.5, INK); }
    else { inside(c, ell(6, -11, ra + 1, ra + 2), () => { shape(c, poly([[-20, -50], [34, -50], [34, -16], [-20, -33]]), BLAUL, INK, 5); }); c.beginPath(); c.moveTo(-17, -34); c.lineTo(30, -19); strich(c, 8, INK); fleck(c, -13, 8, 9, 6, "rgba(255,110,150,.8)"); }
  });
}
function pinsel(c) { // Griff nach unten, 0,0 = Griffstelle
  form(c, box(-6, -52, 12, 78, 6), "#e2452f", () => fleck(c, 5, -20, 4, 60, "#a92a22"), 4.5); form(c, box(-19, -70, 38, 22, 4), "#c5cede", () => fleck(c, 12, -58, 8, 14, "#8b97b0"), 4.5);
  form(c, q => { q.moveTo(-18, -68); q.quadraticCurveTo(-26, -96, -10, -108); q.quadraticCurveTo(4, -116, 14, -106); q.quadraticCurveTo(26, -92, 18, -68); q.closePath(); }, KLEB, () => { fleck(c, 12, -80, 8, 26, "#cddcf0"); }, 4.5);
}
function topf(c) { form(c, q => { q.moveTo(-32, -52); q.lineTo(-27, 0); q.quadraticCurveTo(0, 9, 27, 0); q.lineTo(32, -52); q.closePath(); }, "#ff8a3c", () => { c.fillStyle = "#d1601c"; c.fillRect(12, -60, 30, 80); }, L); form(c, ell(0, -52, 33, 10), KLEB, null, L); form(c, q => { q.moveTo(-32, -50); q.lineTo(-30, -30); q.arc(-24, -28, 6, Math.PI, 0, true); q.lineTo(-17, -40); q.lineTo(-12, -20); q.arc(-5, -18, 7, Math.PI, 0, true); q.lineTo(3, -42); q.quadraticCurveTo(-20, -40, -32, -50); }, KLEB, null, 4); }
function note(c, x, y, g, w) { at(c, x, y, w, g, () => { for (const [b, f] of [[13, INK], [5, "#fff"]]) { c.beginPath(); c.moveTo(7, 0); c.lineTo(7, -34); c.quadraticCurveTo(20, -30, 21, -16); strich(c, b, f); } shape(c, ell(0, 1, 9, 7, -0.3), "#fff", INK, 4); }); }

export default {
  name: "Pfauenrad", satz: "In jeder Feder steckt der Schütze. In einer klebt der Gegner.",
  momente: [0.3, 0.68, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 545, ball: true, react: { opp: "pfWeg", me: "pfWeg" }, reaktionen: { pfWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s) {
      const k = smooth((s.t - 0.82) / 0.16) * aus(s, 0.2); if (k < 0.02) return; saal(c, k);
      feld(c, s, () => { c.globalAlpha *= k * (1 - smooth((s.t - 1.36) / 0.12)); glow(c, X, PY - 150, 660 * k, "255,176,60", 0.8); glow(c, X, PY - 120, 600 * k, "255,226,130", 0.75); });
    },
    front(c, s, a) {
      const t = s.t, k = t - KLATSCH, weg = aus(s, 0.13), colG = [COL.p1, COL.p2][1 - s.i], ein = eo(t / 0.34), px = mix(mix(120, X + 150, ein), X, smooth((t - 0.38) / 0.16)), vor = smooth((t - 0.42) / 0.14), gang = t < 0.34 ? t * 34 : 0, zur = smooth((t - 1.0) / 0.09), klapp = smooth((t - 1.36) / 0.1);
      const fach = back((t - AUF) / 0.26) * (1 - klapp), gross = mix(0.68, 0.92, back((t - 0.78) / 0.14)), pg = mix(0.94, 1.18, clamp((gross - 0.68) / 0.24, 0, 1.1)), klecks = back((t - 1.1) / 0.05);
      einmal(s, "auf", AUF + 0.18, () => { a.shake(8); }); einmal(s, "gross", 0.84, () => a.shake(10)); einmal(s, "klatsch", KLATSCH, () => { a.shake(14); });
      feld(c, s, () => {
        c.translate(X, 0); c.scale(mix(0.3, 1, weg), weg); c.translate(-X, 0);
        const wipp = Math.abs(Math.sin(gang)) * -9; fleck(c, px, 5, mix(130, 440, fach * gross), 17, "rgba(0,25,30,.38)");
        // Rad: ein Fächer mit immer gleichen Abständen, am Anfang als Bündel nachgeschleift
        const wv = w => ZU + (w - ZU) * mix(0.075, 1, fach) + Math.sin(t * 6 + w * 2) * 0.006 + (t < AUF ? Math.sin(t * 22 + w) * 0.02 : 0), stoss = k > 0 ? Math.sin(clamp(k / 0.16, 0, 1) * Math.PI) * 10 : 0;
        if (fach < 0.12) at(c, px - 62, PY + 14 + wipp * 0.5, 0, 1, () => { schleppe(c, t); if (klapp > 0) at(c, -230, -6, -0.1 + Math.sin(t * 16 - 2) * 0.03, 1, () => plakat(c, s.gegner, Math.sin(t * 14))); });
        c.save(); c.translate(px - 24 * (1 - clamp(fach, 0, 1)), PY + wipp + 34 * (1 - clamp(fach, 0, 1))); c.scale(gross, gross);
        if (fach > 0.3) for (const f of HINTEN) hinterfeder(c, wv(f.w));
        if (fach >= 0.12) for (const f of VORN) { const um = clamp((t - 0.52 - (f.n + 3) * 0.032) / 0.08, 0, 1); feder(c, f, wv(f.w), um, s.ch, t + f.n); if (f.n === 0 && k > 0) at(c, Math.sin(wv(0)) * PR, -Math.cos(wv(0)) * PR + stoss, wv(0) * 0.6 - 0.07, mix(1.5, 1.2, eo(k / 0.09)), () => plakat(c, s.gegner, Math.sin(t * 14))); }
        if (fach > 0.3) decke(c, wv(-100 * GRAD), wv(100 * GRAD));
        c.restore();
        if (k > 0 && k < 0.15) { c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + 0.2, r = 172 + 180 * k; c.moveTo(X + Math.cos(w) * r, PY - PR * 0.92 + Math.sin(w) * r); c.lineTo(X + Math.cos(w) * (r + 30), PY - PR * 0.92 + Math.sin(w) * (r + 30)); } strich(c, 14, INK); strich(c, 7, "#fff"); }
        // Goldstaub, nur über dem Rad und nur beim Aufklappen
        if (t > 0.8) for (let i = 0; i < 9; i++) { const [u, v] = K.streu(i + 3), w = mix(-84, 84, u) * GRAD, l = (t - 0.82 - v * 0.08) / 0.6; if (l < 0 || l > 1 || Math.abs(w) < 0.35) continue; const r = 478 + 100 * eo(l), g = (20 + v * 8) * (1 - l * l); shape(c, star(X + Math.sin(w) * r, PY - Math.cos(w) * r + l * l * 40, g, g * 0.36, 4), GOLDL, INK, 4); }
        at(c, px, wipp, 0, pg, () => pfau(c, { gang, zur, vor, t, raus: t > 0.25 && t < 0.4, kleister: clamp(klecks, 0, 1.1) }));
        // Kleister tropft vom Plakat aufs Krönchen
        if (t > 0.98 && klapp < 0.1) { const u = PY - PR * 0.92 + 134, z = PY - 238, f = clamp((t - 1.0) / 0.1, 0, 1) ** 2; if (f < 1) form(c, q => { const y = mix(u, z, f); q.moveTo(X + 4, y - 24); q.quadraticCurveTo(X + 20, y, X + 4, y + 13); q.quadraticCurveTo(X - 12, y, X + 4, y - 24); }, KLEB, null, 4.5); }

        // Schütze verneigt sich ahnungslos, der Ball liegt daneben
        const sx = mix(startX(s, s.i), X - 612, smooth((t - 0.05) / 0.3)), sh = Math.abs(Math.sin(clamp((t - 0.05) / 0.3, 0, 1) * TAU)) * -26, neig = Math.sin(clamp((t - 0.98) / 0.5, 0, 1) * Math.PI) ** 0.6 * 0.32;
        fleck(c, sx, 5, 66, 10, "rgba(0,25,30,.3)");
        { const f = eo(t / 0.4), bx = mix(20, sx - 104, f), by = mix(-120, -36, clamp(t / 0.2, 0, 1) ** 2); fleck(c, bx, 5, 36, 6, "rgba(0,25,30,.3)"); drawBall(c, s.skin, bx, by, 37, t < 0.4 ? t * 8 : 3.2); }
        at(c, sx, sh, neig, 1.3, () => { figur(c, s.ch, s.col, 55, { dir: 1, mood: "happy", t }); if (neig > 0.05) hand(c, 34, -26, 13); });

        // Gegner: gähnt, springt hoch, klebt, pfeift unschuldig
        const gx0 = startX(s, 1 - s.i), GX = X + 572, OY = PY - PR * 0.92 + 40, h1 = clamp((t - 0.72) / 0.2, 0, 1), h2 = clamp(k / 0.17, 0, 1); let gx = mix(gx0, GX, smooth((t - 0.02) / 0.26)), gy = Math.abs(Math.sin(clamp((t - 0.02) / 0.26, 0, 1) * TAU)) * -22;
        if (h1 > 0) { gx = mix(GX, X + 196, smooth(h1)); gy = mix(0, OY, h1) - Math.sin(h1 * Math.PI) * 90; } if (h2 > 0) { gx = mix(X + 196, GX, h2); gy = mix(OY, 0, h2 * h2) - Math.sin(h2 * Math.PI) * 60; }
        const luft = h1 > 0 && h2 < 1, ruhig = h2 >= 1, gaehn = t < 0.5 ? smooth(Math.sin(clamp((t - 0.16) / 0.32, 0, 1) * Math.PI) * 1.6) : 0;
        if (t > 0.2) at(c, GX + 112, 0, 0, 1.2 * back((t - 0.2) / 0.16), () => topf(c));
        fleck(c, gx, 5, luft ? 36 : 66, luft ? 6 : 10, "rgba(0,25,30,.3)");
        at(c, gx, gy, luft ? -0.25 : ruhig ? 0.05 : 0, 1.3, () => {
          figur(c, s.gegner, colG, 55, { dir: luft ? -1 : 1, mood: luft ? "happy" : "", blink: gaehn > 0.5, look: ruhig ? -0.9 : 0, srot: luft ? 0.5 : 0, t });
          if (gaehn > 0.1) shape(c, ell(8, -28, 13, 15 * gaehn), "#7a1f2b", INK, 4);
          if (ruhig) shape(c, ell(10, -31, 8, 9), "#7a1f2b", INK, 5);
        });
        if (t > 0.5) { const [hx, hy, w] = luft ? [gx - 66, gy - 108, -0.7 - (k > 0 ? 0 : 0.5)] : [gx - 82, gy - 60, 0.12]; at(c, hx, hy, w, 1.1 * back((t - 0.5) / 0.12), () => { pinsel(c); hand(c, 0, 0, 15); }); }
        if (ruhig) for (const [d, x, y] of [[1.11, 50, -190], [1.14, 108, -226]]) { const g = back((t - d) / 0.08); if (g > 0.05) note(c, GX + x + Math.sin(t * 8 + x) * 4, y - (t - d) * 60, g * 1.35, 0.1); }
      });
    },
  },
};
