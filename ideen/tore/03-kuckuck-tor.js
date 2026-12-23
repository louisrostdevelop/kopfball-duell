// Kuckuck, Tor: Zur vollen Stunde schießt der Schütze an einer viel zu langen Feder aus der Uhr. Der echte Kuckuck zieht aus.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rng, rohr, schatten, shade, shape, smooth, star, strich } = K;
const L = 5, HOLZ = "#a8602c", HOLZL = "#d18a48", HOLZD = "#6f3a1a", TANNE = "#2f9e55", TANNEL = "#62cf74", TANNED = "#1c6b41", HERZ = "#f0324f", HERZD = "#b31a3a", GOLD = "#ffc93c", GOLDD = "#d98a14", SILB = "#d9e2f2", CREME = "#fff3d2", TAFEL = 8, HOCH = 66;
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x - dir * r * 0.18, y - r * 0.16, r * 0.4, dir, col, rot, 0);
const herz = (x, y, r) => q => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 1.9, y - r * 0.3, x - r * 0.8, y - r * 1.5, x, y - r * 0.45); q.bezierCurveTo(x + r * 0.8, y - r * 1.5, x + r * 1.9, y - r * 0.3, x, y + r); };
const maser = (c, x0, x1, y0, y1, n, z = rng(3)) => { c.beginPath(); for (let i = 0; i < n; i++) { const x = mix(x0, x1, (i + 0.5) / n) + z(-4, 4), a = mix(y0, y1, z(0, 0.4)), b = mix(y0, y1, z(0.6, 1)); c.moveTo(x, a); c.bezierCurveTo(x + z(-7, 7), mix(a, b, 0.3), x + z(-7, 7), mix(a, b, 0.7), x, b); } strich(c, 2.6, "rgba(80,36,10,.45)"); };
const TUER = -376;      // Mitte der Türchen

/** Ball mit weißem Rand wie an den Köpfen */
const ballR = (c, s, x, y, r, rot) => { shape(c, ell(x, y, r + 9), "#fff", null); shape(c, ell(x, y, r + 2.5), INK, null); drawBall(c, s.skin, x, y, r, rot, 1, null, { t: 0 }); inside(c, ell(x, y, r - 2), () => glow(c, x - r * 0.25, y - r * 0.25, r * 1.5, "255,255,255", 0.55)); shape(c, ell(x, y, r + 1), null, INK, 5); };
/** Saal verdunkeln: Ränge und Anzeigetafel treten hinter die Pointe zurück */
const saal = (c, k) => { if (k < 0.02) return; c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, K.FT - 60, K.FT + 60, [[0, "rgba(12,12,48,.5)"], [1, "rgba(12,12,48,0)"]]); c.fillRect(-900, -1200, W + 1800, 1200 + K.FT + 60); shape(c, box(K.M - 175, TAFEL - 26, 350, 200, 22), "rgba(14,16,52,.95)", null); c.restore(); };

function lauf(s) {
  const t = s.t, xs = ort(s, s.i), xo = ort(s, 1 - s.i), raus = back((t - 0.9) / 0.2) * (1 - smooth((t - 1.4) / 0.12)), nach = t > 1.05 ? Math.sin((t - 1.05) * 19) * Math.exp(-(t - 1.05) * 5) : 0;
  return { t, xs, xo, X: (xs + xo) / 2 - 24, auf: back((t - 0.02) / 0.26), raus, nach, beben: smooth((t - 0.5) / 0.3) * (t < 0.9 ? 1 : 0), tuer: back((t - 0.9) / 0.12), hub: back((t - 0.84) / 0.15), gr: mix(1.42, 1.33, smooth((t - 0.84) / 0.2)), vor: -96 * smooth((t - 0.94) / 0.2), weg: aus(s, 0.18), pend: -Math.sin((t - 0.42) * 6.04) * 0.31 * smooth((t - 0.9) / 0.12) };
}

// ---------- Uhr ----------
function blatt(c, x, y, rot, k, hell) {
  at(c, x, y, rot, k, () => form(c, q => { q.moveTo(0, 4); for (const [a, b, d, e] of [[-26, -4, -20, -20], [-32, -30, -16, -36], [-20, -58, 0, -60], [20, -58, 16, -36], [32, -30, 20, -20], [26, -4, 0, 4]]) q.quadraticCurveTo(a, b, d, e); }, hell ? TANNEL : TANNE, () => { fleck(c, 18, -22, 14, 44, hell ? TANNE : TANNED); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); strich(c, 3, "rgba(10,50,30,.6)"); }, 4));
}
function schnitzball(c, x, y, r) { form(c, ell(x, y, r), HOLZL, () => { fleck(c, x, y + r * 0.9, r, r * 0.55, HOLZ); shape(c, star(x, y, r * 0.34, r * 0.46), HOLZD, null); c.beginPath(); for (let i = 0; i < 5; i++) { const w = i / 5 * TAU - Math.PI / 2; c.moveTo(x + Math.cos(w) * r * 0.4, y + Math.sin(w) * r * 0.4); c.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r); } strich(c, 3, HOLZD); fleck(c, x - r * 0.4, y - r * 0.5, r * 0.25, r * 0.15, "rgba(255,255,255,.55)", -0.5); }); }
function gestell(c) {
  for (const f of [-1, 1]) {
    form(c, q => { q.moveTo(f * 112, -205 - HOCH); q.lineTo(f * 148, -205 - HOCH); q.lineTo(f * 158, -4); q.lineTo(f * 118, -4); q.closePath(); }, HOLZ, () => { fleck(c, f * 118, -120, 12, 150, f > 0 ? HOLZL : HOLZD); maser(c, f * 116, f * 154, -240, -10, 3, rng(7)); });
    for (const y of [-190, -100]) shape(c, q => { q.moveTo(f * 114, y); q.lineTo(f * 154, y); q.lineTo(f * 155, y + 13); q.lineTo(f * 115, y + 13); q.closePath(); }, HERZ, INK, 4);
  }
}
function gehaeuse(c) {
  // Haus
  const haus = q => { q.moveTo(-134, -198); q.lineTo(-134, -338); q.lineTo(0, -446); q.lineTo(134, -338); q.lineTo(134, -198); for (let i = 0; i < 6; i++) q.quadraticCurveTo(134 - (i + 0.5) * 44.7, -166, 134 - (i + 1) * 44.7, -198); q.closePath(); };
  form(c, haus, linX(c, -134, 134, [[0, HOLZD], [0.18, HOLZ], [0.45, HOLZL], [0.8, HOLZ], [1, HOLZD]]), () => { maser(c, -128, 128, -430, -196, 13); c.fillStyle = "rgba(50,20,10,.4)"; c.beginPath(); c.moveTo(-150, -330); c.lineTo(0, -450); c.lineTo(150, -330); c.lineTo(150, -300); c.lineTo(0, -418); c.lineTo(-150, -300); c.fill(); }, L + 1);
  for (const f of [-1, 1]) { shape(c, herz(f * 101, -282, 13), HERZ, INK, 4); shape(c, ell(f * 101, -236, 9), GOLD, INK, 3.5); }
}
function zifferblatt(c, t, dir) {
  form(c, ell(0, -258, 65), GOLD, () => { fleck(c, 0, -205, 70, 24, GOLDD); fleck(c, -28, -306, 24, 8, "#fff3b0", -0.4); }, L); shape(c, ell(0, -258, 50), CREME, INK, 4);
  c.beginPath(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, r = i % 3 ? 41 : 36; c.moveTo(Math.sin(w) * r, -258 - Math.cos(w) * r); c.lineTo(Math.sin(w) * 45, -258 - Math.cos(w) * 45); } strich(c, 4.5, HOLZD);
  const k = eo((t - 0.05) / 0.58), kl = t > 0.63 ? Math.sin((t - 0.63) * 40) * 0.12 * Math.exp(-(t - 0.63) * 14) : 0;
  for (const [n, l, b] of [[1, 28, 11], [6, 43, 8]]) at(c, 0, -258, dir * ((k - 1) * n * TAU + kl), 1, () => shape(c, q => { q.moveTo(-b * 0.5, 7); q.lineTo(-b, -l * 0.6); q.lineTo(0, -l); q.lineTo(b, -l * 0.6); q.lineTo(b * 0.5, 7); q.closePath(); }, l > 30 ? HERZ : INK, INK, 3));
  shape(c, ell(0, -258, 6), GOLD, INK, 3);
}
function dach(c) {
  for (const f of [-1, 1]) form(c, q => { q.moveTo(0, -474); q.lineTo(f * 186, -326); q.lineTo(f * 170, -298); q.lineTo(0, -434); q.closePath(); }, HOLZD, () => { c.beginPath(); c.moveTo(0, -468); c.lineTo(f * 184, -320); strich(c, 9, HOLZ); }, L + 1);
  for (const f of [-1, 1]) { [[172, -296, 2.0, 0.82, 0], [150, -322, 0.35, 0.9, 1], [112, -352, 0.95, 0.88, 0], [82, -378, 0.15, 0.95, 1], [46, -412, 0.75, 0.85, 0]].forEach(([x, y, w, k, h]) => blatt(c, f * x, y, f * w, k, h)); schnitzball(c, f * 172, -306, 20); }
  blatt(c, -20, -446, -0.75, 0.95, 1); blatt(c, 20, -446, 0.75, 0.95, 0); blatt(c, 0, -450, 0, 0.9, 1); schnitzball(c, 0, -450, 25);
}
function zapfen(c, x, y, sw) {
  c.save(); c.setLineDash([7, 5]); c.beginPath(); c.moveTo(x, -290); c.lineTo(x + sw, y - 34); c.restore(); strich(c, 9, INK); c.save(); c.setLineDash([6, 6]); strich(c, 4.5, GOLD); c.restore();
  at(c, x + sw, y, -sw * 0.012, 1, () => form(c, q => { q.moveTo(0, -38); q.bezierCurveTo(28, -34, 26, 20, 0, 42); q.bezierCurveTo(-26, 20, -28, -34, 0, -38); }, HOLZ, () => { for (let r = 0; r < 6; r++) for (let i = -2; i <= 2; i++) shape(c, q => { const a = i * 15 + (r % 2) * 7.5, b = 30 - r * 14; q.moveTo(a - 8, b - 8); q.quadraticCurveTo(a, b + 12, a + 8, b - 8); }, r % 2 ? HOLZL : "#bd7538", HOLZD, 2.5); }));
}
function tuerchen(c, p) {
  const o = clamp(p.tuer, 0, 1.15), z = p.beben * Math.sin(p.t * 70) * 2.5;
  shape(c, q => { q.moveTo(-40, TUER + 38); q.lineTo(-40, TUER - 12); q.quadraticCurveTo(0, TUER - 52, 40, TUER - 12); q.lineTo(40, TUER + 38); q.closePath(); }, o > 0.05 ? "#3a1420" : "#ffe27a", INK, L);
  if (o > 0.05) inside(c, box(-37, TUER - 36, 74, 72, 12), () => glow(c, 0, TUER + 6, 62, "255,214,90", 1));
  for (const f of [-1, 1]) { const b = o > 0.05 ? -30 * o : 38 - p.beben * 3; at(c, f * 40 + z, 0, 0, 1, () => form(c, q => { q.moveTo(0, TUER + 38 + (o > 0.05 ? 8 * o : 0)); q.lineTo(0, TUER - 12); q.quadraticCurveTo(-f * b * 0.5, TUER - 26, -f * b, TUER - 34 - (o > 0.05 ? 0 : -2)); q.lineTo(-f * b, TUER + 38 + (o > 0.05 ? 20 * o : 0)); q.closePath(); }, HERZ, () => { fleck(c, -f * b * 0.5, TUER + 44, 40, 16, HERZD); }, 4)); if (o <= 0.05) shape(c, herz(f * 20 + z, TUER + 4, 9), "#ffd9de", INK, 3); }
}
/** Licht quillt aus den Ritzen, kurz bevor es knallt */
function ritzen(c, p) {
  if (p.beben > 0.1) glow(c, 0, TUER, 120, "255,232,130", 0.75 * p.beben);
  if (p.beben > 0.1) { c.save(); c.globalAlpha *= p.beben; c.beginPath(); for (let i = 0; i < 9; i++) { const w = -Math.PI / 2 + (i - 4) * 0.36, r = 74 + (i % 2) * 8; c.moveTo(Math.cos(w) * r, TUER + Math.sin(w) * r); c.lineTo(Math.cos(w) * (r + 34), TUER + Math.sin(w) * (r + 34)); } strich(c, 11, INK); strich(c, 5.5, "#fff0a0"); c.restore(); }
}
/** Durchgehende Schraubenfeder von a nach b mit Durchhang: hintere Bögen dunkel, vordere hell, zur Uhr hin kleiner */
function feder(c, a, m, b, n, r0, r1) {
  const q = u => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]];
  const punkt = w => { const u = clamp(w / (n * TAU), 0, 1), [x, y] = q(u), [xa, ya] = q(Math.max(0, u - 0.01)), [xb, yb] = q(Math.min(1, u + 0.01)), d = Math.atan2(yb - ya, xb - xa), r = mix(r0, r1, u), l = -Math.sin(w) * r * 0.12, h = Math.cos(w) * r; return [x + Math.cos(d) * l + Math.sin(d) * h, y + Math.sin(d) * l - Math.cos(d) * h, u]; };
  const bogen = (w0, w1, zu, w, col) => { c.beginPath(); for (let k = 0; k <= 14; k++) { const [x, y] = punkt(mix(w0 - zu, w1 + zu, k / 14)); if (k) c.lineTo(x, y); else c.moveTo(x, y); } strich(c, w, col); };
  c.save(); c.lineCap = "round"; const dick = i => mix(8, 14, i / n);
  for (let i = 0; i < n; i++) { const w = i * TAU + Math.PI, d = dick(i); bogen(w, w + Math.PI, 0.1, d + 9, INK); }
  for (let i = 0; i < n; i++) { const w = i * TAU + Math.PI, d = dick(i); bogen(w, w + Math.PI, 0.25, d, "#6577b0"); }
  for (let i = 0; i < n; i++) { const w = i * TAU, d = dick(i); c.lineCap = "butt"; bogen(w, w + Math.PI, 0.04, d + 9, INK); c.lineCap = "round"; bogen(w, w + Math.PI, 0.16, d, "#c3cfe8"); c.save(); c.translate(-1.5, -1.5); bogen(w + 0.5, w + Math.PI - 0.7, 0, d * 0.38, "#fff"); c.restore(); }
  c.restore();
}

// ---------- Schütze als Kuckuck ----------
function kuckuckSchuetze(c, s, x, y, k, t) {
  const fl = Math.sin(t * 16) * 0.28;
  at(c, x, y, -0.06 + Math.sin(t * 14) * 0.04, k, () => {
    for (const f of [-1, 1]) at(c, f * 44, 6, f * (-0.5 + fl), 1, () => form(c, q => { q.moveTo(0, -20); q.quadraticCurveTo(f * 44, -52, f * 82, -34); q.quadraticCurveTo(f * 78, -18, f * 64, -14); q.quadraticCurveTo(f * 70, 2, f * 52, 6); q.quadraticCurveTo(f * 50, 22, f * 32, 20); q.quadraticCurveTo(f * 14, 26, 0, 16); q.closePath(); }, "#36b6e8", () => { fleck(c, f * 40, 22, 50, 14, "#1b7fb8"); c.beginPath(); c.moveTo(f * 26, -22); c.lineTo(f * 58, -26); c.moveTo(f * 26, -6); c.lineTo(f * 50, -8); strich(c, 4, "#bdeeff"); }));
    // Brettchen am Ende der Feder, Schuh steht frei darauf
    form(c, box(-52, 86, 104, 19, 7), HOLZL, () => { c.fillStyle = HOLZ; c.fillRect(-52, 97, 104, 10); }, L);
    rohr(c, q => { q.moveTo(-14, 58); q.lineTo(-14, 86); }, 9, GOLD); schuh(c, 4, 86, 66, s.col);
    drawHead(c, s.ch, 0, 0, 56, { dir: 1, mood: "happy", look: 0, t });
    // Gummiband läuft um den Kopf bis zum Schnabel
    for (const w of [[13, INK], [6.5, HERZ]]) { c.beginPath(); c.moveTo(-54, 10); c.quadraticCurveTo(-30, 33, 0, 32); c.moveTo(36, 30); c.quadraticCurveTo(48, 25, 54, 14); strich(c, ...w); }
    at(c, 14, 33, 0, 0.68, () => { c.translate(-14, -26);
    // Pappschnabel, zum Rufen weit offen
    form(c, q => { q.moveTo(-9, 22); q.lineTo(48, 14); q.quadraticCurveTo(34, 30, 34, 50); q.quadraticCurveTo(-4, 56, -9, 22); q.closePath(); }, "#8c1f3f", () => fleck(c, 14, 46, 17, 11, "#ff7a93"), 4);
    form(c, q => { q.moveTo(-10, 26); q.quadraticCurveTo(-2, 44, 20, 45); q.lineTo(52, 56); q.quadraticCurveTo(22, 70, 2, 58); q.quadraticCurveTo(-12, 46, -10, 26); q.closePath(); }, "#f09418", null, 4.5);
    form(c, q => { q.moveTo(-12, 26); q.quadraticCurveTo(-8, 3, 16, 2); q.quadraticCurveTo(44, 0, 78, 6); q.quadraticCurveTo(48, 22, 24, 23); q.quadraticCurveTo(4, 24, -12, 26); q.closePath(); }, "#ffb627", () => { c.beginPath(); c.moveTo(2, 10); c.quadraticCurveTo(24, 4, 62, 8); strich(c, 5, "#ffe08a"); }, L);
    });
    ballR(c, s, -4, -84 - Math.abs(Math.sin(t * 11)) * 5, 27, t * 5);
  });
}

// ---------- Der echte Kuckuck zieht aus ----------
function kuckuck(c, x, t, k) {
  const g = t * 15, hub = Math.abs(Math.sin(g)) * 6;
  schatten(c, x, 62 * k, 0.32, 3);
  at(c, x, 0, 0, k, () => {
    for (const f of [0, 1]) { const w = Math.sin(g + f * Math.PI) * 15, h = Math.max(0, Math.cos(g + f * Math.PI)) * 9; rohr(c, q => { q.moveTo(-8 + f * 16, -36); q.lineTo(-8 + f * 16 + w, -5 - h); q.lineTo(14 + f * 16 + w, -5 - h); }, 6, "#ffa52e"); }
    c.translate(0, -hub);
    // Schwanz, Körper aus bemaltem Holz
    form(c, poly([[-34, -66], [-86, -88], [-92, -68], [-78, -62], [-84, -46], [-30, -40]]), "#1f7fb5", () => { c.beginPath(); c.moveTo(-34, -56); c.lineTo(-82, -72); strich(c, 4, "#6fd0f5"); });
    const leib = q => { q.moveTo(-44, -60); q.bezierCurveTo(-46, -112, -22, -128, 10, -122); q.bezierCurveTo(50, -112, 56, -40, 14, -28); q.bezierCurveTo(-14, -22, -42, -30, -44, -60); };
    form(c, leib, "#3aa6dc", () => { fleck(c, 38, -62, 32, 44, CREME); c.beginPath(); for (const y of [-82, -66, -50]) { c.moveTo(20, y); c.quadraticCurveTo(32, y + 8, 46, y); } strich(c, 3.5, HOLZL); fleck(c, -20, -26, 44, 14, "#1f7fb5"); }, L + 1);
    // Koffer am Flügel
    at(c, 62, -28, Math.sin(g) * 0.12, 1, () => { rohr(c, q => { q.moveTo(-12, -20); q.quadraticCurveTo(0, -38, 12, -20); }, 5, HOLZL); form(c, box(-36, -20, 72, 48, 8), "#c2473a", () => { c.fillStyle = "#8e2a2a"; c.fillRect(-34, 10, 68, 18); c.fillStyle = "#e8b46a"; c.fillRect(-28, -22, 8, 52); c.fillRect(20, -22, 8, 52); }, L); shape(c, ell(0, 3, 16, 15), "#7fe0ff", INK, 3); inside(c, ell(0, 3, 14, 13), () => { fleck(c, 7, -3, 5, 5, GOLD); fleck(c, 0, 18, 16, 8, "#ffe9a8"); c.beginPath(); c.moveTo(-2, 13); c.quadraticCurveTo(-5, 4, -2, -2); strich(c, 3.4, HOLZD); c.beginPath(); for (const [x, y] of [[-13, -1], [-10, -8], [7, -8], [8, 1]]) { c.moveTo(-2, -2); c.quadraticCurveTo(-2 + x * 0.5, -9, -2 + x, y + 1); } strich(c, 3.6, TANNED); }); });
    form(c, q => { q.moveTo(-22, -92); q.bezierCurveTo(-14, -52, 26, -40, 64, -52); q.quadraticCurveTo(58, -72, 40, -78); q.quadraticCurveTo(22, -104, -22, -92); }, "#1f7fb5", () => { c.beginPath(); c.moveTo(-6, -82); c.quadraticCurveTo(16, -62, 44, -62); strich(c, 5, "#6fd0f5"); });
    // Kopf schaut beleidigt zurück zur Uhr
    at(c, -2, -142, 0.05 + Math.sin(g) * 0.03, 1, () => {
      form(c, poly([[-28, -4], [-72, 8], [-30, 22]]), "#ffa52e", () => fleck(c, -46, 18, 30, 8, "#d97712"), L); c.beginPath(); c.moveTo(-64, 9); c.quadraticCurveTo(-48, 5, -32, 12); strich(c, 3.5, INK);
      form(c, ell(0, 0, 39, 37), "#3aa6dc", () => { fleck(c, 4, 34, 44, 16, "#1f7fb5"); fleck(c, -20, 18, 11, 8, "rgba(255,110,130,.6)"); }, L + 1);
      for (const [ex, r] of [[-20, 13], [8, 14]]) { shape(c, ell(ex, -4, r, r * 1.1), "#fff", INK, 4); shape(c, ell(ex - 5, 0, r * 0.45), INK, null); shape(c, ell(ex - 7, -3, 2.2), "#fff", null); }
      c.beginPath(); c.moveTo(-38, -20); c.lineTo(-12, -13); c.moveTo(-3, -13); c.lineTo(24, -22); strich(c, 8, INK);
      // Filzhut mit Feder
      at(c, 4, -30, 0.12, 1, () => { form(c, q => { q.moveTo(20, -14); q.quadraticCurveTo(30, -52, 58, -54); q.quadraticCurveTo(54, -24, 26, -6); q.closePath(); }, HERZ, null, 4); form(c, q => { q.moveTo(-28, 0); q.quadraticCurveTo(-24, -42, 0, -34); q.quadraticCurveTo(26, -42, 28, 0); q.closePath(); }, TANNE, () => { c.fillStyle = GOLD; c.fillRect(-32, -12, 64, 9); fleck(c, 22, -20, 9, 24, TANNED); }, L); form(c, ell(0, 1, 45, 9), TANNE, () => fleck(c, 0, 7, 44, 5, TANNED), L); });
    });
    // Schnauber vor dem Schnabel
    const w = (t * 2.4 + 0.35) % 1, sa = Math.min(1, Math.sin(w * Math.PI) * 1.8); c.save(); c.globalAlpha *= sa; for (const [y, k, h] of [[-150, 1, -9], [-120, 0.8, 9]]) at(c, -84 - w * 14, y + h * w * 0.6, 0, k * (0.75 + w * 0.4), () => { const puff = q => { for (const [x, yy, r] of [[-30, 0, 13], [-16, -8, 12], [-14, 6, 11], [0, 0, 8]]) { q.moveTo(x + r, yy); q.arc(x, yy, r, 0, TAU); } }; c.beginPath(); puff(c); strich(c, 9, INK); c.beginPath(); puff(c); c.fillStyle = "#fff"; c.fill(); fleck(c, -22, 8, 14, 4, "#cfd8ee"); }); c.restore();
  });
}
function beet(c, X, k) {
  const z = rng(21); for (let i = 0; i < 17; i++) { const x = -196 + i * 24.5 + z(-5, 5), h = z(16, 30) * k; if (h > 2) shape(c, q => { q.moveTo(x - 17, 5); q.quadraticCurveTo(x - 17, -h * 0.5, x - 22, -h * 0.8); q.quadraticCurveTo(x - 6, -h * 0.5, x - 3, -h * 1.1); q.quadraticCurveTo(x + 3, -h * 0.5, x + 18, -h * 0.9); q.quadraticCurveTo(x + 12, -h * 0.3, x + 17, 5); q.closePath(); }, i % 2 ? TANNE : TANNEL, INK, 3.5); }
  for (const [x, y, col] of [[-178, -20, "#fff"], [-128, -15, HERZ], [-62, -13, "#fff"], [58, -14, HERZ], [118, -18, "#fff"], [182, -17, HERZ]]) at(c, x, y * k, 0, k, () => { for (let i = 0; i < 5; i++) { const w = i / 5 * TAU; shape(c, ell(Math.cos(w) * 8, Math.sin(w) * 8, 6.5), col, INK, 3); } shape(c, ell(0, 0, 5), GOLD, INK, 2.5); });
}

export default {
  name: "Kuckuck, Tor", satz: "Zur vollen Stunde springt der Schütze aus der Uhr. Der echte Kuckuck packt den Koffer.",
  momente: [0.45, 0.72, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 600, ball: true, react: { opp: "kuWeg", me: "kuWeg" }, reaktionen: { kuWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(12); K.staub(s, a, 440, 200, 18, "rgba(210,170,120,.75)"); },
    back(c, s, a) { saal(c, smooth((s.t - 0.9) / 0.16) * aus(s, 0.18)); },
    front(c, s, a) {
      const p = lauf(s), t = p.t, X = p.X, colG = [COL.p1, COL.p2][1 - s.i];
      K.einmal(s, "hoch", 0.85, () => { a.shake(14); K.staub(s, a, X, 210, 16, "rgba(210,170,120,.8)"); });
      K.einmal(s, "kuckuck", 0.92, () => { a.shake(20); for (let i = 0; i < a.n(40); i++) { const q = K.welt(s, X + 40, TUER - HOCH), w = K.rand(-1.5, 0.7); a.P({ type: i % 4 ? "conf" : "star", ...q, vx: s.dir * Math.cos(w) * K.rand(200, 900), vy: Math.sin(w) * K.rand(250, 700), life: K.rand(0.5, 0.95), size: K.rand(6, 12), col: ["#36b6e8", GOLD, HERZ, "#fff"][i % 4], g: 800, vr: K.rand(-9, 9), drag: 1.6 }); } });
      feld(c, s, () => {
        c.translate(X + p.vor, 0); c.scale(p.gr * p.weg, p.gr * p.weg);
        const wack = p.beben * Math.sin(t * 46) * 0.012;
        schatten(c, 0, 225 * clamp(p.auf, 0, 1), 0.35, 4);
        // Anlauf: Schütze springt hinters Haus, der Gegner aufs Pendel
        const h = clamp((t - 0.05) / 0.24, 0, 1);
const anlauf = () => { if (h < 1) { const x = mix(p.xs - X, 0, h), y = mix(-54, -200, h) - Math.sin(h * Math.PI) * 70; at(c, x, y, h * 0.6, 1 - 0.45 * h, () => { drawHead(c, s.ch, 0, 0, 54, { dir: 1, mood: "happy", look: -0.8, t }); schuh(c, 0, 54, 54, s.col); }); if (t < 0.3) drawBall(c, s.skin, mix(-X - 50, 0, h), mix(-120, -200, h) - Math.sin(h * Math.PI) * 80, 25, t * 9); } };
        const auf = Math.max(0.02, p.auf), hopp = smooth((t - 0.08) / 0.3), pw = p.pend, PY = -276, PL = 196, SI = PL - 82, sitz = [-Math.sin(pw) * SI, PY + Math.cos(pw) * SI];
        const pendel = () => at(c, 0, PY, pw, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, PL - 16); }, 11, GOLD); c.beginPath(); c.moveTo(-2, 0); c.lineTo(-2, PL - 30); strich(c, 3.5, "#fff3b0"); form(c, ell(0, PL, 41, 38), GOLD, () => { fleck(c, 0, PL + 34, 44, 20, GOLDD); fleck(c, -18, PL - 20, 14, 7, "#fff3b0", -0.4); }, L + 1); shape(c, herz(0, PL + 6, 13), HERZ, INK, 4); });
        // Gegner: staunt erst neben der Uhr, dann hebt ihn das Pendel hoch; der Schuh baumelt unter der Scheibe
        const sprung = smooth((t - 0.8) / 0.17), neben = 238, stand = mix(p.xo - X, neben, smooth((t - 0.1) / 0.2)), gx = mix(stand, sitz[0], sprung), gk = 0.8, gy = mix(-54 * gk, sitz[1], sprung) - Math.sin(sprung * Math.PI) * 60;
        const beinchen = () => { if (sprung > 0.9) at(c, 0, PY, pw, 1, () => schuh(c, 4, PL + 58, 48, colG, -1, pw * 0.8)); };
        const gegner = () => at(c, gx, gy - Math.sin(clamp((t - 0.1) / 0.2, 0, 1) * Math.PI) * 30, sprung * pw, gk, () => { drawHead(c, s.gegner, 0, 0, 54, { dir: -1, mood: sprung > 0.9 ? "happy" : "", look: sprung > 0.9 ? -1.2 : Math.PI + 0.6, t }); if (sprung <= 0.9) schuh(c, 0, 54, 54, colG, -1); });
        const senk = (1 - p.hub) * 236, boden = fn => { c.save(); c.beginPath(); c.rect(-900, -1400, 1800, 1406); c.clip(); c.translate(0, senk); fn(); c.restore(); };
        at(c, 0, 0, wack, 1, () => {
          // weiche Schwungbögen hinter dem Gegner
          const schwung = () => { const k = smooth((t - 0.98) / 0.1); if (k < 0.02) return; c.save(); c.lineCap = "round"; const f = pw > 0 ? 1 : -1; for (const [R, w, l] of [[84, 7, 0.75], [128, 11, 0.8], [182, 15, 0.72]]) { const w0 = Math.PI / 2 + pw - f * 0.12, w1 = w0 - f * l, d = f > 0; c.beginPath(); c.arc(0, PY, R + w, w0, w1, d); c.arc(0, PY - 6, R - w, w1 + f * 0.1, w0, !d); c.closePath(); const x0 = Math.cos(w0) * R, x1 = Math.cos(w1) * R; c.fillStyle = linX(c, x0, x1, [[0, "rgba(255,255,255,.95)"], [0.5, "rgba(255,246,200,.8)"], [1, "rgba(255,246,200,0)"]]); c.globalAlpha = p.weg * k; c.fill(); } c.restore(); };
          at(c, 0, 0, 0, mix(0.8, 1, Math.min(1, auf)), () => boden(() => {
            const zf = back((t - 0.88) / 0.2); for (const f of [-1, 1]) at(c, 0, -HOCH, 0, 1, () => zapfen(c, f * 188, mix(-236, -84 + (f > 0 ? -50 : 0), zf), Math.sin(t * 9 + f) * 5));
            gestell(c); if (t > 0.8) { schwung(); beinchen(); pendel(); }
          }), auf);
          if (sprung > 0.05) boden(() => { c.translate(0, -senk * (1 - sprung)); gegner(); });
          at(c, 0, 0, 0, mix(0.8, 1, Math.min(1, auf)), () => boden(() => at(c, 0, -HOCH, 0, 1, () => { gehaeuse(c); zifferblatt(c, t, s.dir); if (t < 0.9) {
            const zu = smooth((t - 0.52) / 0.07); tuerchen(c, { ...p, tuer: 1 - zu });
            if (h >= 1 && zu < 0.9) inside(c, q => { q.moveTo(-37, TUER + 35); q.lineTo(-37, TUER - 60); q.lineTo(37, TUER - 60); q.lineTo(37, TUER + 35); q.closePath(); }, () => drawHead(c, s.ch, 0, TUER + 10 + 60 * (1 - back((t - 0.29) / 0.1)) + 50 * zu, 31, { dir: 1, mood: "", look: Math.sin(t * 9) * 0.6, t }));
          } dach(c); })), auf);
          anlauf();
          at(c, 0, -HOCH + senk, 0, 1, () => {
            ritzen(c, p); if (t < 0.9) return;
            glow(c, 30, TUER, 130, "255,226,120", 0.8); tuerchen(c, p);
            const r = p.raus, zx = mix(0, 432, r) + p.nach * 34, zy = mix(TUER, -372, r) + p.nach * 16, k = mix(0.5, 1.14, Math.min(1.05, r));
            // Ansatz am Türchen und am Brettchen
            if (r > 0.12) { feder(c, [-4, TUER + 4], [zx * 0.46, TUER + 104 + p.nach * 34], [zx - 74 * k, zy + 97 * k], 7, 11, 37); inside(c, q => { q.moveTo(-37, TUER + 35); q.lineTo(-37, TUER - 12); q.quadraticCurveTo(0, TUER - 48, 37, TUER - 12); q.lineTo(37, TUER + 35); q.closePath(); }, () => { const g = linX(c, -37, 37, [[0, "rgba(42,12,24,1)"], [0.45, "rgba(42,12,24,.95)"], [1, "rgba(42,12,24,0)"]]); c.fillStyle = g; c.fillRect(-40, TUER - 50, 80, 90); }); }
            if (r > 0.12) { const tx = zx - 62 * k, ty = zy + 97 * k; form(c, box(tx - 4, ty - 9, 26, 18, 4), GOLDD, null, L); form(c, ell(tx - 6, ty, 11, 42), GOLD, () => fleck(c, tx + 2, ty + 22, 8, 26, GOLDD), L); }
            kuckuckSchuetze(c, s, zx, zy, k, t);
            // Kuckucksruf
            const ruf = back((t - 1.02) / 0.12) * (1 - smooth((t - 1.36) / 0.06)); if (ruf > 0.03) at(c, zx + 122, zy - 26, 0, ruf, () => {
              const bl = q => { q.moveTo(4, 2); q.lineTo(36, -52); q.bezierCurveTo(14, -128, 70, -132, 122, -130); q.bezierCurveTo(226, -134, 248, -108, 243, -80); q.bezierCurveTo(238, -30, 156, -26, 74, -32); q.closePath(); };
              c.beginPath(); bl(c); strich(c, 14, INK); shape(c, bl, "#fff", null); at(c, 135, -80, 0, 1, () => { c.scale(s.dir, 1); c.rotate(-0.05); c.font = "39px 'Lilita One'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = HERZ; c.fillText("Kuck-TOR", 0, 2); });
            });
          });
        });
        beet(c, X, clamp(p.auf, 0, 1.1)); if (sprung <= 0.05) { schatten(c, gx, 44, 0.3, 4); gegner(); }
        if (t > 0.86) kuckuck(c, mix(210, 364, eo((t - 0.86) / 0.26)) + Math.max(0, t - 1) * 60, t, 1.06 * back((t - 0.86) / 0.14));
      });
    },
  },
};
