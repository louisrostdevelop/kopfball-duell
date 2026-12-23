// Jahrmarkt in der Abenddämmerung: Riesenrad, Zelt, Buden, Lichterketten. Trampolin und Tassenkarussell auf dem Feld. Reine
// Zeichnung, Aufbau wie arena-welten.js. Bei Toren steigen Luftballons und Feuerwerk auf, das Riesenrad leuchtet.
import { W, G } from "../../content/config.js";
import { WHEEL, rideOut, wheelAng } from "../../content/layouts.js";
import { FT, JUBEL, RGB, TEAM, mitte, wx } from "./feld.js";
import { TAU, INK, shade } from "./paint.js";
import { blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, star, sterne, streu } from "./layers.js";

const N = "#33194f";                                                    // Kontur der Kulisse
const BUNT = ["#ff5470", "#ffc531", "#2fb5c9", "#8f6bff", "#ff8f3d"];
const CREME = "#fff3dc";
const RAD = { x: 1170, y: 62, r: 222, n: 10 };                          // Riesenrad

export const makeJahrmarkt = ({ pitch, fieldLines, front }) => ({
  style: { plat: "#ff5470", edge: "#ffc531", block: "#8f6bff", bump: "#ffe14d" },
  bg(b, R) {
    const w = R.x1 - R.x0, r = rng(17);
    b.fillStyle = lin(b, R.y0, FT, [[0, "#34307f"], [0.42, "#9a4aa6"], [0.72, "#ff7f73"], [1, "#ffd98c"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    sterne(b, R, r, 34, -40);
    glow(b, wx(620), FT - 20, 620, "255,226,150", 0.75, 0.6);
    for (const [x, y, k, a] of [[wx(240), -70, 1.2, 0.5], [wx(760), -120, 0.9, 0.4], [wx(1600), -30, 1.1, 0.5], [wx(560), 34, 0.8, 0.45]]) wolke(b, x, y, k, a);
    // Hügel und Bäume in der Ferne
    b.fillStyle = "#b8517f"; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 12) b.lineTo(x, 268 - Math.sin(x * 0.0046) * 24 - Math.sin(x * 0.013 + 1) * 9); b.lineTo(R.x1, FT); b.fill();
    b.fillStyle = "#7c3a72"; for (let x = R.x0; x < R.x1; x += r(26, 46)) { const h = r(18, 40); b.beginPath(); b.arc(x, FT - h * 0.6, h, 0, TAU); b.fill(); }
    rutsche(b, wx(820)); zelt(b, wx(400), FT + 2, 186);
    boden(b, R, { pitch, fieldLines, front });
    bude(b, wx(92), 172, BUNT[1], "ente"); bude(b, wx(668), 158, BUNT[2], "herz"); bude(b, wx(1500), 186, BUNT[0], "ball"); bude(b, wx(1708), 156, BUNT[3], "ente");
    // Heuballen und Fässer am Rand der Wiese
    for (const [x, k] of [[wx(560), 1], [wx(1368), 0.9]]) heu(b, x, FT + 8, k);
    kette(b, R);
  },
  mid(c, s) {
    const t = s.calm ? 2 : s.t, g = s.goalT;
    riesenrad(c, wx(RAD.x), t, g, s.goalI);
    if (!s.still) lampen(c, t, s.x0, s.x1);
    if (g < JUBEL) jubel(c, g, s);
    else if (!s.calm) ballon(c, wx(955), 250 - ((t * 15) % 560), BUNT[Math.floor(t * 15 / 560) % 5], t, 0.8);
  },
  lite(c, s) { if (s.goalT < JUBEL) jubel(c, s.goalT, s); },
  obs(c, o, q, t, el, s) {
    if (o.t === "wheel") { karussell(c, o, q, el, t, s); return true; }
    if (o.t === "tramp") { trampolin(c, q.x, o.w, o.h, t - (o.hitT ?? -9), s.calm); return true; }
    if (o.t !== "plat" || o.block) return false;
    markise(c, q.x - o.w / 2, q.y, o.w, o.h); return true;
  },
  air(c, s) { // Seifenblasen vom Stand
    const t = s.calm ? 2 : s.t; c.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const [u, v] = streu(i + 1), p = (v + t * 0.035) % 1, x = u * W + Math.sin(t * 0.8 + i) * 30, y = 300 - p * 440, r = 5 + (i % 4) * 2.5; c.strokeStyle = `rgba(255,255,255,${0.75 * Math.sin(p * Math.PI)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x - r * 0.2, y - r * 0.6); c.arc(x, y, r * 0.62, -Math.PI * 0.6, -Math.PI * 0.35); c.stroke(); }
  },
});

// ---------- Kulisse ----------
function wolke(b, x, y, k, a) {
  b.fillStyle = `rgba(255,190,190,${a})`; b.beginPath(); for (const [dx, dy, r] of [[-66, 4, 24], [-28, -12, 34], [22, -16, 38], [70, 2, 26]]) { b.moveTo(x + (dx + r) * k, y + dy * k); b.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } b.rect(x - 70 * k, y, 142 * k, 26 * k); b.fill();
}
function boden(b, R, L) {
  const w = R.x1 - R.x0, r = rng(5);
  b.fillStyle = "#6fae52"; b.fillRect(R.x0, FT, w, R.y1 - FT); L.pitch(b, R, "#74b556", "#66a44c", null);
  b.save(); b.globalCompositeOperation = "lighter"; glow(b, wx(1170), 440, 520, "255,190,90", 0.26, 0.3); glow(b, wx(420), 420, 460, "255,190,90", 0.22, 0.26); b.restore();
  // Konfetti und Grasbüschel, nach vorn größer
  for (let i = 0; i < 120; i++) { const y = FT + 14 + (R.y1 - FT) * r() ** 1.3, k = 0.5 + (y - FT) / 400, x = r(R.x0, R.x1); b.save(); b.translate(x, y); b.rotate(r(0, 3)); b.fillStyle = i % 3 ? BUNT[i % 5] : "rgba(40,90,40,.4)"; b.globalAlpha = 0.75; b.fillRect(-4 * k, -2 * k, 8 * k, 4 * k); b.restore(); }
  b.fillStyle = lin(b, FT, FT + 80, [[0, "rgba(60,30,70,.42)"], [1, "rgba(60,30,70,0)"]]); b.fillRect(R.x0, FT, w, 80);
  L.fieldLines(b, "rgba(255,255,255,.92)", R);
  // Weißer Lattenzaun trennt Wiese und Rummel
  for (const [y, h] of [[FT - 20, 5], [FT - 8, 5]]) { b.fillStyle = N; b.fillRect(R.x0, y - 2, w, h + 4); b.fillStyle = CREME; b.fillRect(R.x0, y, w, h); }
  for (let x = Math.floor(R.x0 / 27) * 27; x < R.x1; x += 27) shape(b, poly([[x, FT + 5], [x, FT - 25], [x + 6, FT - 32], [x + 12, FT - 25], [x + 12, FT + 5]]), CREME, N, 3);
  L.front(b, R, "", "#2f2352", "", true);
}
function zelt(b, x, y, w) {
  const h = w * 0.95, wand = poly([[x - w * 0.88, y], [x - w, y - h * 0.46], [x + w, y - h * 0.46], [x + w * 0.88, y]]), dach = c => { c.moveTo(x - w * 1.08, y - h * 0.44); c.quadraticCurveTo(x - w * 0.36, y - h * 0.72, x, y - h * 1.2); c.quadraticCurveTo(x + w * 0.36, y - h * 0.72, x + w * 1.08, y - h * 0.44); c.closePath(); };
  shape(b, wand, CREME, N, 6);
  inside(b, wand, () => { b.fillStyle = "#ff5470"; for (let i = -3; i <= 3; i += 2) { b.beginPath(); b.moveTo(x + (i - 0.5) * w * 0.29, y - h * 0.5); b.lineTo(x + (i + 0.5) * w * 0.29, y - h * 0.5); b.lineTo(x + (i + 0.5) * w * 0.25, y); b.lineTo(x + (i - 0.5) * w * 0.25, y); b.fill(); } b.fillStyle = "rgba(80,20,70,.25)"; b.fillRect(x - w * 1.1, y - h * 0.46, w * 2.2, 22); });
  shape(b, dach, "#ff5470", N, 6);
  inside(b, dach, () => { b.fillStyle = CREME; for (let i = -4; i <= 4; i += 2) { b.beginPath(); b.moveTo(x, y - h * 1.22); b.quadraticCurveTo(x + (i - 0.5) * w * 0.1, y - h * 0.7, x + (i - 0.5) * w * 0.25, y - h * 0.4); b.lineTo(x + (i + 0.5) * w * 0.25, y - h * 0.4); b.quadraticCurveTo(x + (i + 0.5) * w * 0.1, y - h * 0.7, x, y - h * 1.22); b.fill(); } b.fillStyle = "rgba(80,20,70,.16)"; b.fillRect(x - w * 1.1, y - h * 1.3, w * 0.86, h); });
  const n = 12; for (let i = 0; i < n; i++) { const q = w * 2.16 / n, a = x - w * 1.08 + i * q; shape(b, c => { c.moveTo(a, y - h * 0.45); c.lineTo(a + q, y - h * 0.45); c.arc(a + q / 2, y - h * 0.44, q / 2, 0, Math.PI); c.closePath(); }, i % 2 ? CREME : "#ffc531", N, 3.5); }
  // Eingang, warm erleuchtet
  const tor = c => { c.moveTo(x - w * 0.2, y); c.quadraticCurveTo(x - w * 0.14, y - h * 0.3, x, y - h * 0.4); c.quadraticCurveTo(x + w * 0.14, y - h * 0.3, x + w * 0.2, y); c.closePath(); };
  shape(b, tor, lin(b, y - h * 0.4, y, [[0, "#7a2a5c"], [1, "#ffcf6b"]]), N, 5);
  fahne(b, x, y - h * 1.18, 1, "#ffc531"); for (const d of [-1, 1]) fahne(b, x + d * w, y - h * 0.5, 0.7, d < 0 ? "#2fb5c9" : "#8f6bff");
}
const fahne = (b, x, y, k, col) => { b.fillStyle = N; b.fillRect(x - 2.5, y - 46 * k, 5, 48 * k); shape(b, poly([[x + 2, y - 46 * k], [x + 44 * k, y - 33 * k], [x + 2, y - 20 * k]]), col, N, 4); };
/** Turmrutsche hinter den Buden */
function rutsche(b, x) {
  shape(b, poly([[x - 34, FT], [x - 26, 60], [x + 26, 60], [x + 34, FT]]), linX(b, x - 34, x + 34, [[0, "#ffc531"], [1, "#ff8f3d"]]), N, 5);
  for (let i = 0; i < 4; i++) { const y = 96 + i * 58; shape(b, c => { c.moveTo(x - 38, y + 16); c.quadraticCurveTo(x - 4, y + 46, x + 48, y + 8); c.lineTo(x + 48, y - 8); c.quadraticCurveTo(x - 4, y + 28, x - 38, y); c.closePath(); }, CREME, N, 4); }
  shape(b, poly([[x - 40, 62], [x, 4], [x + 40, 62]]), "#ff5470", N, 5); fahne(b, x, 8, 0.8, "#2fb5c9");
}
function bude(b, x, w, col, preis) {
  const y = FT + 12, x0 = x - w / 2, h = 132;
  shape(b, box(x0, y - h, w, h, 4), shade(col, -0.32), N, 5);
  shape(b, box(x0 + 11, y - h + 24, w - 22, 58, 4), "#ffedb0", N, 4); glow(b, x, y - h + 40, w * 0.55, "255,240,180", 0.8, 0.5);
  for (let i = 0, n = 4; i < n; i++) gewinn(b, preis, x0 + w * (i + 0.8) / (n + 0.6), y - h + 62, BUNT[(i + 1) % 5]);
  shape(b, box(x0 - 7, y - 52, w + 14, 15, 4), "#ffe3a3", N, 4); b.fillStyle = "rgba(255,255,255,.22)"; for (let k = 0; k < 4; k++) b.fillRect(x0 + 14 + k * (w - 20) / 4, y - 33, (w - 60) / 4, 26);
  const n = 7, q = (w + 30) / n; for (let i = 0; i < n; i++) { const a = x0 - 15 + i * q; shape(b, c => { c.moveTo(a + (n / 2 - i) * 2.4, y - h - 34); c.lineTo(a + q + (n / 2 - i - 1) * 2.4, y - h - 34); c.lineTo(a + q, y - h + 6); c.arc(a + q / 2, y - h + 6, q / 2, 0, Math.PI); c.closePath(); }, i % 2 ? CREME : col, N, 4); }
  shape(b, star(x, y - h - 46, 9, 20), "#ffe14d", N, 4);
}
function gewinn(b, art, x, y, col) {
  if (art === "ente") { shape(b, ell(x, y, 13, 9), "#ffd23f", N, 3); shape(b, ell(x + 8, y - 11, 7), "#ffd23f", N, 3); shape(b, poly([[x + 14, y - 12], [x + 21, y - 9], [x + 14, y - 7]]), "#ff8f3d", N, 2); } else if (art === "herz") shape(b, c => { c.moveTo(x, y + 8); c.bezierCurveTo(x - 24, y - 8, x - 10, y - 24, x, y - 12); c.bezierCurveTo(x + 10, y - 24, x + 24, y - 8, x, y + 8); c.closePath(); }, col, N, 3); else { shape(b, ell(x, y - 4, 12), col, N, 3); b.fillStyle = "rgba(255,255,255,.7)"; b.beginPath(); b.arc(x - 4, y - 8, 3, 0, TAU); b.fill(); }
}
function heu(b, x, y, k) { shape(b, box(x - 38 * k, y - 42 * k, 76 * k, 42 * k, 7), "#e8b64c", N, 4.5); b.strokeStyle = "rgba(120,70,20,.6)"; b.lineWidth = 3; b.beginPath(); for (const d of [-16, 16]) { b.moveTo(x + d * k, y - 40 * k); b.lineTo(x + d * k, y - 2); } b.stroke(); b.fillStyle = "rgba(255,240,170,.5)"; for (let i = 0; i < 6; i++) b.fillRect(x + (i * 13 - 34) * k, y - (12 + (i * 17) % 24) * k, 9 * k, 2.5); }

// ---------- Lichterketten ----------
const BOGEN = 330, LICHT = 9;
/** Orte der Lampen: je[(x, y, Nummer)] über zwei versetzte Ketten */
function jeLampe(x0, x1, each) { for (let a = Math.floor(x0 / BOGEN) * BOGEN; a < x1; a += BOGEN) for (let i = 0; i < LICHT; i++) { const u = (i + 0.5) / LICHT; each(a + u * BOGEN, -22 + 4 * 46 * u * (1 - u) + 9, Math.round(a / BOGEN) * LICHT + i); } }
function kette(b, R) {
  b.strokeStyle = N; b.lineWidth = 4; for (let a = Math.floor(R.x0 / BOGEN) * BOGEN; a < R.x1; a += BOGEN) { b.beginPath(); b.moveTo(a, -22); b.quadraticCurveTo(a + BOGEN / 2, 70, a + BOGEN, -22); b.stroke(); }
  jeLampe(R.x0, R.x1, (x, y, i) => { const col = BUNT[((i % 5) + 5) % 5]; glow(b, x, y, 30, "255,214,130", 0.55); shape(b, ell(x, y, 8, 10), col, N, 3); b.fillStyle = "rgba(255,255,255,.85)"; b.beginPath(); b.arc(x - 2, y - 3, 2.6, 0, TAU); b.fill(); });
}
/** Jede dritte Lampe leuchtet heller, das Licht wandert langsam weiter */
function lampen(c, t, x0, x1) {
  const l = layer("markt-licht", -26, -26, 26, 26, b => { glow(b, 0, 0, 26, "255,246,200", 1); }), z = t * 0.9, n = Math.floor(z), a = Math.sin((z - n) * Math.PI);
  c.globalAlpha = a; jeLampe(x0, x1, (x, y, i) => { if ((((i - n) % 3) + 3) % 3 === 0) blit(c, l, x, y); }); c.globalAlpha = 1;
}

// ---------- Riesenrad ----------
function riesenrad(c, x, t, g, i) {
  const { y, r, n } = RAD, dreh = t * 0.16, an = g < JUBEL ? clamp((JUBEL - g) / 0.8, 0, 1) : 0;
  blit(c, layer("markt-stand", -170, -20, 170, FT - RAD.y + 6, b => { const h = FT - y; for (const [lw, col] of [[26, N], [15, "#f2dfc0"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); b.moveTo(-128, h); b.lineTo(0, 0); b.lineTo(128, h); b.moveTo(-70, h * 0.55); b.lineTo(70, h * 0.55); b.stroke(); } }), x, y);
  if (an) glow(c, x, y, r * 1.45, RGB[i ? 1 : 0], 0.6 * an);
  c.save(); c.translate(x, y); c.rotate(dreh);
  blit(c, layer("markt-rad", -r - 14, -r - 14, r + 14, r + 14, b => {
    for (const [lw, col] of [[9, N], [4, "#ffe9b8"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * TAU; b.moveTo(0, 0); b.lineTo(Math.cos(a) * r, Math.sin(a) * r); } b.stroke(); }
    for (const [q, lw, col] of [[r, 17, "#ff6f91"], [r * 0.64, 13, "#ffc531"]]) { shape(b, ell(0, 0, q), null, N, lw); shape(b, ell(0, 0, q), null, col, lw - 9); }
    for (let k = 0; k < n * 3; k++) { const a = (k + 0.5) / (n * 3) * TAU; shape(b, ell(Math.cos(a) * r, Math.sin(a) * r, 5.5), "#fff6cf", N, 2.5); }
  }));
  c.restore();
  if (an) { c.fillStyle = `rgba(255,255,255,${0.9 * an})`; c.beginPath(); for (let k = 0; k < n * 3; k++) { const a = dreh + (k + 0.5) / (n * 3) * TAU, xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r; c.moveTo(xx + 9, yy); c.arc(xx, yy, 9, 0, TAU); } c.fill(); }
  // Gondeln hängen immer gerade
  for (let k = 0; k < n; k++) { const a = dreh + k / n * TAU; blit(c, layer("markt-gondel" + k % 5, -32, -10, 32, 58, b => gondel(b, BUNT[k % 5])), x + Math.cos(a) * r, y + Math.sin(a) * r); }
  blit(c, layer("markt-nabe", -52, -52, 52, 52, b => { shape(b, ell(0, 0, 40), "#ff5470", N, 5); shape(b, star(0, 2, 14, 31), "#ffe14d", N, 4); }), x, y);
}
function gondel(b, col) {
  b.strokeStyle = N; b.lineWidth = 4; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, 12); b.moveTo(-19, 18); b.lineTo(-19, 34); b.moveTo(19, 18); b.lineTo(19, 34); b.stroke();
  shape(b, ell(-7, 28, 6), "#ffd9b0", N, 2.5); shape(b, ell(8, 28, 6), "#c98b5e", N, 2.5);
  shape(b, c => { c.moveTo(-26, 32); c.lineTo(26, 32); c.quadraticCurveTo(24, 54, 0, 54); c.quadraticCurveTo(-24, 54, -26, 32); c.closePath(); }, col, N, 4); b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-20, 36, 40, 4);
  shape(b, c => { c.moveTo(-27, 19); c.quadraticCurveTo(0, -4, 27, 19); c.closePath(); }, shade(col, 0.35), N, 4);
}

// ---------- Tor ----------
function ballon(c, x, y, col, t, k = 1) {
  c.strokeStyle = N; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y + 28 * k); c.quadraticCurveTo(x + Math.sin(t * 2 + x) * 10, y + 54 * k, x, y + 80 * k); c.stroke();
  shape(c, ell(x, y, 23 * k, 28 * k), col, N, 4); shape(c, poly([[x - 5 * k, y + 34 * k], [x, y + 26 * k], [x + 5 * k, y + 34 * k]]), col, N, 3); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(x - 8 * k, y - 10 * k, 5 * k, 9 * k, 0.4, 0, TAU); c.fill();
}
function jubel(c, g, s) {
  const M = mitte(), farbe = TEAM[s.goalI ? 1 : 0], a = clamp((JUBEL - g) / 0.7, 0, 1);
  c.globalAlpha = a;
  for (let i = 0; i < 9; i++) { const u = streu(i + 3)[0], y = s.calm ? 90 + (i % 3) * 50 : 340 - g * (150 + (i % 4) * 34) + (i % 3) * 30; if (y < FT) ballon(c, M + (u - 0.5) * W * 0.92 + (s.calm ? 0 : Math.sin(g * 2 + i) * 16), y, i % 2 ? farbe : BUNT[i % 5], s.t); }
  if (!s.calm) for (let k = 0; k < 4; k++) {   // vier Raketen nacheinander
    const q = (g - 0.15 - k * 0.55) / 1.15; if (q <= 0 || q >= 1) continue;
    const x = wx([500, 1290, 860, 1560][k]), y = -70 + (k % 2) * 46, e = eo(q), r0 = 26 + e * 62, r1 = 40 + e * 112;
    c.globalAlpha = a * (1 - q) ** 0.7; c.lineCap = "round"; c.lineWidth = 7 - q * 4; c.strokeStyle = k % 2 ? "#ffe14d" : farbe; c.beginPath(); for (let i = 0; i < 14; i++) { const w = i / 14 * TAU, z = i % 2 ? 0.7 : 1; c.moveTo(x + Math.cos(w) * r0 * z, y + Math.sin(w) * r0 * z + q * 14); c.lineTo(x + Math.cos(w) * r1 * z, y + Math.sin(w) * r1 * z + q * 26); } c.stroke();
  }
  c.globalAlpha = 1;
}

// ---------- Hindernisse ----------
/** Tassenkarussell an gestreifter Stange, dahinter läuft man vorbei. Sitzt der Ball in einer Tasse, leuchtet sie */
function karussell(c, o, q, el, t, s) {
  const { x, y } = q, r = o.r, R = r + WHEEL.ball, w = wheelAng(o, el);
  const lang = G - 14 - y;
  blit(c, layer("markt-stange" + Math.round(lang), -34, 0, 34, lang + 6, b => {
    const p = box(-8, 0, 16, lang, 3); shape(b, p, CREME, INK, 4); inside(b, p, () => { b.fillStyle = "#ff5470"; for (let k = -10; k < lang; k += 34) { b.beginPath(); b.moveTo(-10, k + 14); b.lineTo(10, k); b.lineTo(10, k + 16); b.lineTo(-10, k + 30); b.fill(); } });
  }), x, y);
  c.fillStyle = "rgba(20,14,50,.28)"; c.beginPath(); c.ellipse(x, G - 6, 44, 8, 0, 0, TAU); c.fill(); shape(c, box(x - 26, G - 20, 52, 14, 6), "#ffc531", INK, 4);
  const b = s.ball, sitzt = b && Math.abs(Math.hypot(b.x - x, b.y - y) - r - b.r) < 3 ? Math.atan2(b.y - y, b.x - x) : null;
  // Tassen hinter der Scheibe
  let voll = null;
  for (let k = 0; k < WHEEL.cups; k++) {
    const a = w + k * TAU / WHEEL.cups, dx = o.sign * Math.cos(a), dy = Math.sin(a), hier = sitzt !== null && dx * Math.cos(sitzt) + dy * Math.sin(sitzt) > 0.9; if (hier) voll = [x + dx * R, y + dy * R];
    c.save(); c.translate(x + dx * R, y + dy * R); c.rotate(Math.atan2(dy, dx) + Math.PI / 2); if (hier) c.scale(1.18, 1.18); blit(c, layer("markt-tasse" + k, -46, -36, 40, 46, z => tasse(z, BUNT[k]))); c.restore();
  }
  if (s.live && b.ride && s.live.obs[b.ride.n] === o) auswurf(c, o, q, rideOut(o, b.ride, b.r));
  if (voll) {   // Ball sitzt darin: Lichtkranz um das ganze Karussell
    glow(c, x, y, R + 74, "255,226,110", 0.85); glow(c, voll[0], voll[1], 62, "255,246,190", 0.9);
    c.strokeStyle = "#ffe14d"; c.lineWidth = 7; c.setLineDash([16, 13]); c.lineDashOffset = -o.sign * w * (R + 34); c.beginPath(); c.arc(x, y, R + 34, 0, TAU); c.stroke(); c.setLineDash([]);
  }
  // Scheibe: Segmente drehen mit, Lämpchen am Rand
  c.save(); c.translate(x, y); c.scale(o.sign, 1); c.rotate(w);
  blit(c, layer("markt-scheibe" + r, -r - 4, -r - 4, r + 4, r + 4, z => {
    const f = ell(0, 0, r); shape(z, f, CREME, INK, 5); inside(z, f, () => { for (let k = 0; k < 5; k++) { const a = (k + 0.25) / 5 * TAU; z.fillStyle = "#ff5470"; z.beginPath(); z.moveTo(0, 0); z.arc(0, 0, r, a, a + TAU / 10); z.fill(); } });
    shape(z, f, null, INK, 5); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; shape(z, ell(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8), 4), "#fff2a8", INK, 2); }
    shape(z, ell(0, 0, r * 0.42), "#2fb5c9", INK, 4);
  }));
  // Drehrichtung: zwei Pfeile auf der Nabe
  c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); for (const a of [0, Math.PI]) { const e = a + 1.9, u = r * 0.25; c.moveTo(Math.cos(a) * u, Math.sin(a) * u); c.arc(0, 0, u, a, e); c.lineTo(Math.cos(e - 0.6) * u * 1.55, Math.sin(e - 0.6) * u * 1.55); } c.stroke();
  c.restore();
  const plopp = t - (o.hitT ?? -9); if (plopp >= 0 && plopp < 0.35 && !s.calm) { c.globalAlpha = 1 - plopp / 0.35; c.strokeStyle = "#fff2a8"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, R + 20 + plopp * 90, 0, TAU); c.stroke(); c.globalAlpha = 1; }
}
/** Pfeil: dort verlässt der Ball das Karussell, dorthin fliegt er */
function auswurf(c, o, q, z) {
  const a = Math.atan2(z.vy, z.vx), x = q.x + z.x, y = q.y + z.y;
  c.save(); c.translate(x, y); c.rotate(a); const p = poly([[32, -13], [68, -13], [68, -31], [112, 0], [68, 31], [68, 13], [32, 13]]); shape(c, p, "#ffe14d", INK, 5); c.restore();
}
/** Tasse, Öffnung nach oben (0, 0 = Mitte des Balls darin) */
function tasse(b, col) {
  shape(b, ell(-30, 12, 9, 11), null, INK, 11); shape(b, ell(-30, 12, 9, 11), null, col, 5);
  const p = c => { c.moveTo(-34, -8); c.lineTo(34, -8); c.quadraticCurveTo(33, 34, 0, 36); c.quadraticCurveTo(-33, 34, -34, -8); c.closePath(); };
  shape(b, p, col, INK, 4); inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.85)"; for (const x of [-18, 2, 22]) { b.beginPath(); b.arc(x, 14, 4.5, 0, TAU); b.fill(); } b.fillStyle = "rgba(40,10,60,.22)"; b.fillRect(14, -4, 20, 42); });
  shape(b, ell(0, -8, 34, 8), shade(col, -0.45), INK, 3.5);
}
/** Trampolin: Matte gibt nach und schwingt aus */
function trampolin(c, x, w, h, e, calm) {
  const top = G - h, hw = w / 2, dip = e >= 0 && e < 0.9 ? Math.cos(e * 24) * Math.exp(-e * 5) * 17 : 0, m = calm ? Math.max(0, dip) : dip;
  c.fillStyle = "rgba(20,14,50,.3)"; c.beginPath(); c.ellipse(x, G + 4, hw * 1.04, 9, 0, 0, TAU); c.fill();
  blit(c, layer("markt-beine" + w, -hw - 8, -h, hw + 8, 10, b => {
    const schurz = poly([[-hw + 6, -h + 8], [hw - 6, -h + 8], [hw - 14, -8], [-hw + 14, -8]]); shape(b, schurz, "#3a2a78", INK, 4);
    for (const d of [-1, 1]) for (const u of [0.92, 0.36]) { b.lineWidth = 12; b.strokeStyle = INK; b.beginPath(); b.moveTo(d * hw * u, -h + 8); b.lineTo(d * hw * u * 1.02, 4); b.stroke(); b.lineWidth = 5; b.strokeStyle = "#dfe6f5"; b.stroke(); }
  }), x, G);
  c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.moveTo(x - hw + 10, top + 5); c.quadraticCurveTo(x, top + 5 + m * 2, x + hw - 10, top + 5); c.stroke(); c.strokeStyle = "#59d5f0"; c.lineWidth = 6; c.stroke();
  // Polster in Rot und Creme an den Rändern, Pfeil nach oben auf dem Schurz
  for (const d of [-1, 1]) for (let k = 0; k < 2; k++) shape(c, box(x + d * (hw - 10 - k * 18) - 9, top - 3, 18, 14, 5), k ? CREME : "#ff5470", INK, 3.5);
  c.lineWidth = 6; c.strokeStyle = "#ffe14d"; c.beginPath(); for (const dx of [-26, 0, 26]) { c.moveTo(x + dx - 9, top + 28); c.lineTo(x + dx, top + 20); c.lineTo(x + dx + 9, top + 28); } c.stroke();
}
/** Markise an zwei Seilen */
function markise(c, x, y, w, h) {
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (const d of [12, w - 12]) { c.moveTo(x + d, y); c.lineTo(x + d, -300); } c.stroke();
  const n = 6, q = w / n; for (let i = 0; i < n; i++) shape(c, b => { b.moveTo(x + i * q, y + 6); b.lineTo(x + (i + 1) * q, y + 6); b.lineTo(x + (i + 1) * q, y + h); b.arc(x + (i + 0.5) * q, y + h, q / 2, 0, Math.PI); b.closePath(); }, i % 2 ? CREME : "#ff5470", INK, 3.5);
  shape(c, box(x, y, w, 9, 4), "#ffc531", INK, 3.5);
}
