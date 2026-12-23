// Dachterrasse: nachts über der leuchtenden Stadt. Lüftungsschächte im Boden tragen Ball und Köpfe hoch. Reine Zeichnung,
// Aufbau wie arena-welten.js. Bei Toren gehen in der ganzen Stadt die Lichter an, der Stern leuchtet in der Farbe des
// Schützen und die Tauben fliegen auf.
import { W, G } from "../../content/config.js";
import { geyserState } from "../../content/layouts.js";
import { JUBEL } from "./arena-plus.js";
import { FT, at, mitte, wx } from "./feld.js";
import { TAU, INK, shade } from "./paint.js";
import { blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, star } from "./layers.js";

const N = "#160f3d";                                                  // Kontur der Kulisse
const FENSTER = ["#ffd96b", "#ffb84d", "#ff9fb8", "#9beaff"];
const TEAM = ["255,107,26", "34,211,238"], NEON = "255,79,163";
const WAESCHE = ["#ff6b6b", "#ffd23f", "#59d5e0", "#fff3e0", "#b184ff", "#7ee081"];

const PFLANZEN = [[796, 1, "#3f9d6d"], [888, 0.8, "#57b87a"], [1690, 1.05, "#3f9d6d"], [78, 0.9, "#57b87a"]];   // x, Größe, Farbe

export const makeDach = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0, r = rng(3);
    b.fillStyle = lin(b, R.y0, FT, [[0, "#150f42"], [0.5, "#4a2589"], [0.82, "#c2508f"], [1, "#ff8f86"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    for (let i = 0; i < 90; i++) { const q = r(1.2, 3.2); b.fillStyle = `rgba(255,255,255,${r(0.35, 0.95)})`; b.beginPath(); b.arc(r(R.x0, R.x1), r(R.y0, 130), q, 0, TAU); b.fill(); }
    mond(b, wx(1120), -6);
    // Dunststreifen vor dem Mond
    for (const [x, y, l, a] of [[wx(1010), 40, 330, 0.3], [wx(1230), -58, 240, 0.22], [wx(420), -20, 300, 0.16]]) { b.fillStyle = `rgba(214,150,214,${a})`; b.beginPath(); b.ellipse(x, y, l / 2, 9, 0, 0, TAU); b.ellipse(x + l * 0.2, y + 12, l / 3, 6, 0, 0, TAU); b.fill(); }
    skyline(b, R);
    boden(b, R, { pitch, fieldLines, front });
    tank(b, wx(262), FT - 4);
    schornstein(b, wx(1530)); antenne(b, wx(1586));
    b.fillStyle = N; for (const d of [-24, 24]) b.fillRect(wx(655) + d - 4, 226, 8, FT - 254); // Beine der Leuchtreklame
    for (const [x, k, col] of PFLANZEN) kuebel(b, wx(x), FT + 6, k, col);
  },
  mid(c, s) {
    const t = s.calm ? 2 : s.t, g = s.goalT;
    if (g < JUBEL) lichterAn(c, g, s.goalI, s.x0, s.x1);
    if (!s.calm) flieger(c, t, s.x0, s.x1);
    stern(c, wx(655), 136, t, g, s.goalI, s.calm);
    waesche(c, wx(1168), wx(1486), 116, t);
    if (!s.still || s.st) tauben(c, t, s.calm ? 9 : g);
  },
  lite(c, s) {
    const g = s.goalT;
    if (g < JUBEL) { lichterAn(c, g, s.goalI, s.x0, s.x1); stern(c, wx(655), 136, 2, g, s.goalI, true); }
    tauben(c, s.calm ? 2 : s.t, s.calm ? 9 : g);
  },
  obs(c, o, q, t, el, s) {
    if (o.t === "vent") { schacht(c, o, q.x, el, s.calm); return true; }
    if (o.t !== "plat") return false;
    if (o.block) klimakasten(c, q.x - o.w / 2, q.y, o.w, s.calm ? 2 : t); else stange(c, q.x - o.w / 2, q.y, o.w, o.h, s.calm ? 2 : t);
    return true;
  },
  air(c, s) { // Glühwürmchen der Stadt: warme Lichtpunkte steigen auf
    const t = s.calm ? 2 : s.t; c.fillStyle = "rgba(255,226,150,.75)";
    for (let i = 0; i < 18; i++) { const y = 300 - ((i * 0.377 + t * 0.02) % 1) * 420, x = ((i * 0.618) % 1) * W + Math.sin(t * 0.6 + i) * 26; c.beginPath(); c.arc(x, y, 1.6 + (i % 3) * 0.7, 0, TAU); c.fill(); }
  },
});

function mond(b, x, y) {
  glow(b, x, y, 380, "255,236,190", 0.62);
  b.fillStyle = "#fff2cc"; b.beginPath(); b.arc(x, y, 96, 0, TAU); b.fill();
  inside(b, ell(x, y, 96), () => { b.fillStyle = "rgba(232,190,140,.55)"; for (const [dx, dy, r] of [[-34, -22, 19], [30, 6, 25], [-14, 36, 12], [46, -44, 10], [-60, 24, 9]]) { b.beginPath(); b.arc(x + dx, y + dy, r, 0, TAU); b.fill(); } b.lineWidth = 26; b.strokeStyle = "rgba(226,160,150,.3)"; b.beginPath(); b.arc(x + 14, y + 10, 104, 0, TAU); b.stroke(); });
}

// ---------- Stadt ----------
/** Häuser der vorderen Reihe: [x, Breite, Höhe, Dachform]; gleiche Liste für Bild und für die Lichter beim Tor */
function haeuser(x0, x1) {
  const r = rng(29), out = []; let x = -420;
  while (x < W + 420) { const w = Math.round(r(92, 168)), h = Math.round(r(74, 176)), q = r(); if (x + w > x0 && x < x1) out.push([x, w, h, q]); x += w + r(2, 20); }
  return out;
}
function fenster(x, w, h, each) { for (let yy = FT - h + 16, j = 0; yy < FT - 44; yy += 25, j++) for (let xx = x + 13, i = 0; xx < x + w - 18; xx += 24, i++) each(xx, yy, (Math.abs(Math.round(x)) * 31 + i * 17 + j * 53) % 97 / 97); }
function skyline(b, R) {
  const r = rng(11);
  for (let x = R.x0 - 30; x < R.x1;) {   // ferne Türme im Dunst
    const w = r(64, 124), h = r(130, 282), spitz = r() < 0.35;
    b.fillStyle = lin(b, FT - h, FT, [[0, "#6a3a9b"], [1, "#b9508f"]]); b.fillRect(x, FT - h, w, h); if (spitz) { b.fillRect(x + w * 0.2, FT - h - 26, w * 0.6, 28); b.fillRect(x + w / 2 - 2, FT - h - 66, 4, 42); }
    b.fillStyle = "rgba(255,196,160,.55)"; for (let yy = FT - h + 14; yy < FT - 40; yy += 21) for (let xx = x + 9; xx < x + w - 10; xx += 16) if (r() < 0.4) b.fillRect(xx, yy, 7, 9);
    x += w + r(-8, 5);
  }
  for (const [x, w, h, q] of haeuser(R.x0, R.x1)) {
    shape(b, box(x, FT - h, w, h + 10, 3), linX(b, x, x + w, [[0, "#3d2c80"], [1, "#2a1d62"]]), N, 4);
    if (q > 0.7) shape(b, box(x + w * 0.2, FT - h - 22, w * 0.42, 22, 2), "#33246e", N, 4); else if (q < 0.25) { b.fillStyle = N; b.fillRect(x + w * 0.7, FT - h - 44, 4, 44); b.fillRect(x + w * 0.7 - 10, FT - h - 34, 24, 4); }
    b.fillStyle = "rgba(160,120,230,.4)"; b.fillRect(x + 4, FT - h + 3, w - 8, 4);
    fenster(x, w, h, (xx, yy, u) => { b.fillStyle = u < 0.42 ? FENSTER[Math.floor(u * 90) % 4] : "rgba(12,8,42,.55)"; b.fillRect(xx, yy, 13, 14); });
  }
}
/** Steht vor dem Fenster (x, y) etwas auf dem Dach (Tank, Pflanze, Schornstein, Schüssel)? */
const verdeckt = (x, y) => Math.abs(x + 6 - wx(262)) < 98 || Math.abs(x + 6 - wx(1540)) < 80 || (y > FT - 116 && PFLANZEN.some(([p, k]) => Math.abs(x + 6 - wx(p)) < 54 * k));
/** Tor: Von der Mitte nach außen gehen alle Fenster an, danach langsam wieder aus */
function lichterAn(c, g, i, x0, x1) {
  const M = mitte(), a = clamp((JUBEL - g) / 1.1, 0, 1), weit = g * 1500;
  c.fillStyle = `rgba(${i ? "150,240,255" : "255,200,120"},${0.95 * a})`;
  c.beginPath(); for (const [x, w, h] of haeuser(x0, x1)) if (Math.abs(x + w / 2 - M) < weit) fenster(x, w, h, (xx, yy, u) => { if (u >= 0.42 && !verdeckt(xx, yy)) c.rect(xx, yy, 13, 14); }); c.fill();
}
function flieger(c, t, x0, x1) {   // Flugzeug: ein Licht blinkt gemächlich
  const l = x1 - x0 + 900, x = x0 - 200 + ((t * 46) % l), y = -96 - Math.sin((x - x0) / l * 3) * 40;
  c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(x - 120, y - 1.5, 116, 3);
  shape(c, poly([[x - 16, y - 3], [x + 14, y - 3], [x + 21, y + 1], [x + 12, y + 4], [x - 16, y + 4], [x - 23, y - 10]]), "#d9cdf2", N, 2.5);
  if (t % 1.2 < 0.5) { c.fillStyle = "#ff5a5a"; c.beginPath(); c.arc(x - 21, y - 11, 4.5, 0, TAU); c.fill(); }
}

// ---------- Auf dem Dach ----------
function boden(b, R, L) {
  const w = R.x1 - R.x0;
  b.fillStyle = "#6f63b3"; b.fillRect(R.x0, FT, w, R.y1 - FT); L.pitch(b, R, "#7467b8", "#6a5daa", null);
  // Terrassenplatten in Perspektive
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  const ys = [330, 350, 375, 407, 448, 500, 566, 650, 756], r = rng(41);
  for (let i = 0; i < ys.length - 1; i++) for (let k = -5; k < 17; k++) {
    const u = k * W / 12, v = u + W / 12, a = ys[i], e = ys[i + 1], q = r(); b.beginPath(); b.moveTo(at(u, a), a); b.lineTo(at(v, a), a); b.lineTo(at(v, e), e); b.lineTo(at(u, e), e); b.closePath();
    b.fillStyle = q < 0.22 ? "rgba(255,255,255,.08)" : q < 0.42 ? "rgba(30,16,90,.12)" : "rgba(0,0,0,0)"; b.fill(); b.strokeStyle = "rgba(38,24,96,.5)"; b.lineWidth = 1.6 + i * 0.35; b.stroke();
  }
  // Mondlicht und der rosa Schein der Leuchtreklame auf den Platten
  b.globalCompositeOperation = "lighter"; glow(b, wx(1090), 480, 460, "190,180,255", 0.3, 0.34); glow(b, at(wx(655), 400), 392, 280, NEON, 0.34, 0.26);
  b.restore();
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(22,12,64,.5)"], [1, "rgba(22,12,64,0)"]]); b.fillRect(R.x0, FT, w, 90);
  L.fieldLines(b, "rgba(255,255,255,.9)", R);
  // Brüstung aus Ziegeln mit heller Abdeckung
  b.fillStyle = "#8b5170"; b.fillRect(R.x0, FT - 30, w, 34); b.fillStyle = "rgba(50,20,60,.4)";
  for (let k = 0; k < 3; k++) { b.fillRect(R.x0, FT - 22 + k * 10, w, 2); for (let x = Math.floor(R.x0 / 34) * 34 + (k % 2) * 17; x < R.x1; x += 34) b.fillRect(x, FT - 22 + k * 10 - 9, 2, 10); }
  shape(b, box(R.x0 - 10, FT - 40, w + 20, 13, 3), "#d9a7c0", N, 4); b.strokeStyle = N; b.lineWidth = 4; b.beginPath(); b.moveTo(R.x0, FT + 4); b.lineTo(R.x1, FT + 4); b.stroke();
  // Lichterkette über die Brüstung
  for (let x = Math.floor(R.x0 / 220) * 220; x < R.x1; x += 220) for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, y = FT - 26 + 14 * 4 * u * (1 - u) * 0.7; glow(b, x + u * 220, y, 20, "255,214,120", 0.55); shape(b, ell(x + u * 220, y, 5), "#fff0b8", N, 2); }
  L.front(b, R, "", "#231653", "", true);
}
/** Wassertank auf Stelzen */
function tank(b, x, y) {
  b.save(); b.translate(x, y);
  for (const [lw, col] of [[17, N], [9, "#7b5672"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); for (const d of [-68, -24, 24, 68]) { b.moveTo(d, -92); b.lineTo(d * 1.14, 0); } b.moveTo(-68, -82); b.lineTo(72, -10); b.moveTo(68, -82); b.lineTo(-72, -10); b.stroke(); }
  shape(b, box(-90, -104, 180, 15, 3), "#58405f", N, 5);
  const bauch = box(-82, -262, 164, 160, 7);
  shape(b, bauch, linX(b, -82, 82, [[0, "#8a5140"], [0.62, "#dc9561"], [1, "#a8694c"]]), N, 6);
  inside(b, bauch, () => { b.fillStyle = "rgba(60,22,50,.34)"; for (let i = -60; i < 80; i += 23) b.fillRect(i, -262, 4, 160); b.fillStyle = "rgba(255,236,190,.35)"; b.fillRect(44, -262, 12, 160); });
  for (const d of [-236, -184, -130]) { b.fillStyle = N; b.fillRect(-84, d - 2, 168, 13); b.fillStyle = "#6c5080"; b.fillRect(-82, d + 1, 164, 7); }
  shape(b, poly([[-100, -260], [-6, -336], [6, -336], [100, -260]]), linX(b, -100, 100, [[0, "#4f3f82"], [1, "#8b74c4"]]), N, 6); shape(b, ell(0, -340, 8), "#ffd23f", N, 4);
  b.strokeStyle = "rgba(255,255,255,.28)"; b.lineWidth = 5; b.beginPath(); b.moveTo(14, -322); b.lineTo(80, -268); b.stroke();
  // Leiter
  for (const [lw, col] of [[10, N], [5, "#c9b6e8"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); for (const d of [-52, -30]) { b.moveTo(d, -262); b.lineTo(d, 4); } for (let k = -250; k < 0; k += 26) { b.moveTo(-52, k); b.lineTo(-30, k); } b.stroke(); }
  b.restore();
}
function schornstein(b, x) {
  for (const [dx, w, h] of [[0, 62, 108], [-42, 34, 66]]) { shape(b, box(x + dx - w / 2, FT - 24 - h, w, h, 3), linX(b, x + dx - w / 2, x + dx + w / 2, [[0, "#7a4462"], [1, "#a8637c"]]), N, 5); shape(b, box(x + dx - w / 2 - 6, FT - 32 - h, w + 12, 14, 3), "#c98aa0", N, 4); b.fillStyle = "rgba(60,20,60,.3)"; for (let k = 16; k < h - 6; k += 15) b.fillRect(x + dx - w / 2 + 4, FT - 24 - h + k, w - 8, 3); }
}
function antenne(b, x) {
  for (const [lw, col] of [[9, N], [4, "#cbbde8"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); b.moveTo(x, FT - 36); b.lineTo(x, 118); for (const [y, l] of [[134, 34], [154, 26], [174, 18]]) { b.moveTo(x - l, y); b.lineTo(x + l, y); } b.stroke(); }
  shape(b, ell(x + 62, 232, 34, 34), "#e6dcf7", N, 5); shape(b, ell(x + 56, 238, 20, 20), "#bfaedd", null); b.lineWidth = 6; b.strokeStyle = N; b.beginPath(); b.moveTo(x + 62, 264); b.lineTo(x + 62, FT - 38); b.stroke();
}
function kuebel(b, x, y, k, col) {
  for (const [dx, dy, r] of [[-26, -66, 22], [24, -68, 24], [0, -90, 26], [-6, -62, 20]]) shape(b, ell(x + dx * k, y + dy * k, r * k), dy < -80 ? shade(col, 0.15) : col, N, 4);
  shape(b, poly([[x - 32 * k, y - 48 * k], [x + 32 * k, y - 48 * k], [x + 24 * k, y], [x - 24 * k, y]]), "#e0784f", N, 4.5); shape(b, box(x - 37 * k, y - 54 * k, 74 * k, 13 * k, 3), "#f39a6c", N, 4);
}
/** Leuchtreklame ohne Schrift: Stern im Ring mit Ball; beim Tor in der Farbe des Schützen */
function stern(c, x, y, t, g, i, calm) {
  const jubel = g < JUBEL, rgb = jubel ? TEAM[i ? 1 : 0] : NEON, p = calm ? 1 : 0.86 + 0.14 * Math.sin(t * 2.1), gross = jubel && !calm ? 1 + 0.1 * Math.max(0, 1 - g / 0.6) : 1;
  c.save(); c.translate(x, y); c.scale(gross, gross);
  glow(c, 0, 0, 190, rgb, (jubel ? 0.85 : 0.5) * p);
  const roehre = (key, path, col) => blit(c, layer("dach-" + key, -110, -110, 110, 110, b => { for (const [lw, f] of [[19, N], [10, col], [3.5, "#fff"]]) shape(b, path, null, f, lw); }));
  shape(c, ell(0, 0, 94), "rgba(22,15,61,.78)", null);
  roehre("ring", ell(0, 0, 94), "#5fe3ff"); roehre("stern" + rgb, star(0, 4, 32, 70), `rgb(${rgb})`);
  // Lauflicht: ein heller Punkt wandert über den Ring
  if (!calm) for (let k = 0; k < 3; k++) { const a = t * 1.5 + k * TAU / 3; c.fillStyle = "#fff"; c.beginPath(); c.arc(Math.cos(a) * 94, Math.sin(a) * 94, 7, 0, TAU); c.fill(); }
  c.restore();
}
/** Wäscheleine zwischen zwei Pfosten; die Wäsche weht sacht */
function waesche(c, x0, x1, y, t) {
  for (const x of [x0, x1]) shape(c, box(x - 6, y - 12, 12, FT - y - 20, 4), "#a98fc9", N, 4);
  const n = 6, sag = 30, on = u => [x0 + (x1 - x0) * u, y + 4 * sag * u * (1 - u)];
  c.strokeStyle = N; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); c.stroke();
  for (let i = 0; i < n; i++) { const [x, yy] = on((i + 0.72) / (n + 0.45)); c.save(); c.translate(x, yy); c.transform(1, 0, Math.sin(t * 1.3 + i * 0.8) * 0.11, 1, 0, 0); blit(c, layer("dach-w" + i, -36, -12, 36, 100, b => stueck(b, i % 3, WAESCHE[i]))); c.restore(); }
}
function stueck(b, art, col) {
  const p = art === 0 ? poly([[-20, 0], [20, 0], [33, 22], [21, 30], [20, 78], [-20, 78], [-21, 30], [-33, 22]]) : art === 1 ? poly([[-22, 0], [22, 0], [25, 82], [5, 82], [0, 32], [-5, 82], [-25, 82]]) : box(-28, 0, 56, 62, 3);
  shape(b, p, col, N, 4); inside(b, p, () => { b.fillStyle = "rgba(40,16,90,.2)"; b.fillRect(-34, 0, 18, 90); if (art !== 1) { b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(-34, art ? 42 : 38, 70, 8); } });
  for (const d of [-15, 15]) shape(b, box(d - 3, -8, 6, 14, 2), "#f3d6a2", N, 2.5);
}
/** Tauben auf der Brüstung; beim Tor fliegen sie auf und kommen zurück */
function tauben(c, t, g) {
  [[430, 1], [474, -1], [952, 1], [1040, 1], [1078, -1]].forEach(([x0, d], i) => {
    const k = g < JUBEL ? Math.sin(clamp(g / JUBEL, 0, 1) * Math.PI) ** 0.7 : 0, x = wx(x0) + d * k * (90 + i * 26), y = FT - 41 - k * (170 + (i % 3) * 46), pick = k ? 0 : Math.max(0, Math.sin(t * 1.1 + i * 2.2)) ** 6;
    c.save(); c.translate(x, y); c.scale(d, 1);
    if (!k) { c.strokeStyle = "#ff8f7a"; c.lineWidth = 3; c.beginPath(); c.moveTo(-2, -4); c.lineTo(-2, 1); c.moveTo(5, -4); c.lineTo(5, 1); c.stroke(); }
    shape(c, poly([[-13, -12], [-32, -4], [-14, -5]]), "#8f86b8", N, 3); shape(c, ell(0, -13, 17, 11, -0.2), "#b9b2dc", N, 3);
    shape(c, ell(15 + pick * 3, -26 + pick * 14, 8), "#a49bd0", N, 3); shape(c, poly([[21 + pick * 3, -28 + pick * 15], [31 + pick * 3, -24 + pick * 17], [21 + pick * 3, -22 + pick * 14]]), "#ffcf6b", N, 2); c.fillStyle = "#1a1440"; c.beginPath(); c.arc(17 + pick * 3, -28 + pick * 14, 2, 0, TAU); c.fill();
    const f = k ? Math.sin(t * 15 + i) * 24 : 0; shape(c, k ? poly([[-9, -15], [4, -18 - f], [9, -13]]) : ell(-3, -14, 11, 6, -0.25), "#8f86b8", N, 3); c.restore();
  });
}

// ---------- Hindernisse ----------
/** Winkel des Ventilators zur Zeit el: schnell beim Blasen, dann gemächlich, vor dem nächsten Mal läuft er an */
function fluegel(o, el) {
  const T = (el + o.ph) / o.per, n = Math.floor(T), p = (T - n) * o.per, w = o.per - 1.2, bis = x => 13 * Math.min(x, o.on) + 0.8 * clamp(x - o.on, 0, w - o.on) + (x > w ? 3 * (x - w) + 3.3 * (x - w) ** 2 : 0);
  return n * bis(o.per) + bis(p);
}
/** Lüftungsschacht: Gitter mit Ventilator im Boden. Vorher: Lampen blinken, Pfeile steigen auf. Dann: Luftsäule bis zur Schwebehöhe */
function schacht(c, o, x, el, calm) {
  const { active, warn, ph } = geyserState(o, el), hw = o.w / 2, y = G + 6, bis = o.per - ph, an = active ? Math.min(1, ph / 0.12, (o.on - ph) / 0.25) : 0, vor = warn ? 1 - bis / 1.2 : 0, top = o.top - 26;
  if (active) {
    // Säule: oben breiter, läuft weich aus
    const saeule = b => { b.moveTo(x - hw * 0.86, y); b.quadraticCurveTo(x - hw * 0.8, (y + top) / 2, x - hw * 1.12, top); b.lineTo(x + hw * 1.12, top); b.quadraticCurveTo(x + hw * 0.8, (y + top) / 2, x + hw * 0.86, y); b.closePath(); };
    c.globalAlpha = an; c.fillStyle = lin(c, top, y, [[0, "rgba(170,240,255,0)"], [0.3, "rgba(170,240,255,.26)"], [1, "rgba(200,250,255,.66)"]]); c.beginPath(); saeule(c); c.fill();
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineCap = "round";
    for (let i = 0; i < 9; i++) { const u = (i * 0.618 + (calm ? 0.3 : el * 1.9)) % 1, yy = y - u * (y - top), xx = x + ((i * 0.37) % 1 - 0.5) * o.w * 0.84 * (1 + u * 0.2); c.lineWidth = 5 - u * 2.5; c.globalAlpha = an * (1 - u) * 0.95; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 8, yy - 24, xx, yy - 48 * (1 - u * 0.4)); c.stroke(); }
    c.globalAlpha = 1;
  } else if (warn) {
    // drei Pfeile wandern hoch: gleich geht es hier nach oben
    for (let k = 0; k < 3; k++) { const u = calm ? 0.2 + k * 0.25 : (vor * 1.6 + k / 3) % 1, yy = y - 26 - u * 150; c.globalAlpha = Math.sin(u * Math.PI) * clamp(vor * 3, 0, 1); for (const [lw, col] of [[15, INK], [8, "#ffe14d"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(x - 22, yy); c.lineTo(x, yy - 20); c.lineTo(x + 22, yy); c.stroke(); } }
    c.globalAlpha = 1;
  }
  // Rahmen mit Warnstreifen, darin Ventilator hinter dem Gitter
  blit(c, layer("dach-rahmen" + o.w, -hw - 16, -24, hw + 16, 26, b => {
    const r = ell(0, 0, hw + 10, 21); shape(b, r, "#f2b21c", INK, 4);
    inside(b, r, () => { b.fillStyle = "#1c2a35"; for (let k = -hw - 20; k < hw + 20; k += 30) { b.beginPath(); b.moveTo(k, 24); b.lineTo(k + 14, -24); b.lineTo(k + 28, -24); b.lineTo(k + 14, 24); b.fill(); } });
    shape(b, ell(0, 0, hw - 4, 14), "#150f35", INK, 3.5);
  }), x, y);
  const dreh = calm ? 0 : fluegel(o, el);
  c.fillStyle = active ? "#bdf3ff" : "#8d86c9"; for (let k = 0; k < 4; k++) { const a = dreh + k * TAU / 4; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, hw - 12, 11, 0, a, a + 0.75); c.fill(); }
  c.strokeStyle = "rgba(225,230,250,.85)"; c.lineWidth = 3; c.beginPath(); for (let k = -3; k <= 3; k++) { const u = k / 3.6, h = 13 * Math.sqrt(1 - u * u); c.moveTo(x + u * (hw - 6), y - h); c.lineTo(x + u * (hw - 6), y + h); } c.stroke();
  // Lampen links und rechts: aus, gelb blinkend (höchstens 2,5-mal je Sekunde), an
  const hell = active || (warn && (calm || bis % 0.4 < 0.24));
  for (const d of [-1, 1]) { const lx = x + d * (hw + 18); if (hell) glow(c, lx, y - 20, 46, active ? "140,240,255" : "255,214,70", 0.85); shape(c, box(lx - 8, y - 12, 16, 16, 3), "#5a5386", INK, 3.5); shape(c, b => { b.moveTo(lx - 9, y - 12); b.arc(lx, y - 14, 9, Math.PI, 0); b.lineTo(lx + 9, y - 12); b.closePath(); }, hell ? (active ? "#b5f5ff" : "#ffe14d") : "#8b6a3c", INK, 3.5); }
}
function klimakasten(c, x, y, w, t) {
  const h = G - y;
  shape(c, box(x, y, w, h + 4, 6), lin(c, y, G, [[0, "#eef2fb"], [1, "#a9b1d6"]]), INK, 4);
  c.fillStyle = "rgba(60,60,120,.55)"; for (let k = 0; k < 4; k++) c.fillRect(x + w * 0.6, y + 16 + k * 9, w * 0.3, 4);
  shape(c, ell(x + w * 0.31, y + h * 0.54, 18), "#39336b", INK, 3.5); c.fillStyle = "#c9d2f0"; for (let k = 0; k < 3; k++) { const a = t * 2 + k * TAU / 3; c.beginPath(); c.moveTo(x + w * 0.31, y + h * 0.54); c.arc(x + w * 0.31, y + h * 0.54, 14, a, a + 0.8); c.fill(); }
  shape(c, box(x - 3, y, w + 6, 10, 4), "#ffffff", INK, 3.5);
}
/** Wäschestange an zwei Seilen: fest ist nur die Stange, die Socken wehen darunter */
function stange(c, x, y, w, h, t) {
  c.strokeStyle = "#e9defa"; c.lineWidth = 3; c.beginPath(); for (const d of [12, w - 12]) { c.moveTo(x + d, y); c.lineTo(x + d, -300); } c.stroke();
  for (let i = 0, n = Math.max(2, Math.floor(w / 34)); i < n; i++) { const sx = x + (i + 0.5) * w / n; c.save(); c.translate(sx, y + h - 2); c.transform(1, 0, Math.sin(t * 1.7 + i) * 0.16, 1, 0, 0); shape(c, poly([[-7, 0], [6, 0], [6, 17], [15, 23], [13, 30], [-2, 28], [-7, 20]]), WAESCHE[(i * 2 + 1) % 6], INK, 3); c.restore(); }
  shape(c, box(x, y, w, h, 8), lin(c, y, y + h, [[0, "#ffe9a8"], [1, "#e0a94f"]]), INK, 4); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(x + 10, y + 4, w - 20, 3);
}

export const DACH_STYLE = { plat: "#e0a94f", edge: "#ffe9a8", block: "#c3cbe8", bump: "#5fe3ff" };
