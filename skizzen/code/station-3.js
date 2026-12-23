// Raumstation „Stecker raus“: Im Hangar putzt ein großer Roboter und zieht dafür immer wieder den Stecker der
// Schwerkraft-Maschine. Stecker drin = Pfeile nach unten, alles steht. Stecker raus = Pfeile nach oben, alles schwebt.
// Man sieht die Regel an einer einzigen Hand: greift sie zum Stecker (2 s Vorwarnung), geht es gleich los; steckt sie
// ihn zurück, landet gleich alles.
import { W, G } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu } from "/js/ui/render/layers.js";
import { BG, PG } from "/js/core/sim/tuning.js";

const FT = 330, JUBEL = 3.4;
let M = W / 2;
const frisch = () => { M = W / 2; };
const kAt = y => 1 - 0.18 * (G - y) / (G - FT);
const at = (x, y) => M + (x - M) * kAt(y);
const mix = (a, b, k) => a + (b - a) * k;
const TEAM = ["255,107,26", "34,211,238"];
const GOLD = "255,206,92", MAG = "255,84,190";
const HO = 700, TOP = -196;                          // Hangaröffnung: halbe Breite, Oberkante

// ---------- Mechanik ----------
/** Schwerkraft-Maschine zur Zeit el: k 0..1 schwebt (für die Kulisse geglättet), warn 0..1 (Vorwarnung läuft), on,
 *  left = Rest der Pause 0..1, u = Zeit seit Beginn der letzten Pause, land = Zeit seit der Landung */
export function nullAt(o, el) {
  const e = el - (o.t0 || 0) - o.first, n = Math.floor(e / o.per), u = e - n * o.per, on = e >= 0 && u < o.on, bis = o.per - u;
  const k = on ? smooth(u / 0.8) : e >= 0 && u < o.on + 0.55 ? 1 - ((u - o.on) / 0.55) ** 2 : 0;
  return { on, u: e >= 0 ? u : 99, k, warn: !on && bis < o.warn ? 1 - bis / o.warn : 0, left: on ? 1 - u / o.on : 0, land: e >= 0 && u >= o.on ? u - o.on : 99, voll: on ? 0 : clamp(1 - bis / (o.per - o.on), 0, 1) };
}
const RUHE = { on: false, u: 99, k: 0, warn: 0, left: 0, land: 99, voll: 0.4 };
const lage = s => { const o = s.st && s.st.obs && s.st.obs.find(x => x.t === "null"); return o ? nullAt(o, s.el) : RUHE; };
/** Blinken der Vorwarnung: 1,25-mal je Sekunde, weich */
const blink = (z, t, calm) => (z.warn > 0 ? (calm ? 1 : 0.5 + 0.5 * Math.sin(t * TAU * 1.25)) : 0);

const LAYOUTS = [
  { items: [{ t: "null", per: 14, first: 8, on: 3.4, warn: 2 }] },
  { items: [{ t: "null", per: 14, first: 8, on: 4, warn: 2 }, { t: "kiste", dx: 180, y: 575, w: 104, up: 262 }] },
  { items: [{ t: "null", per: 7, first: 5, on: 1.7, warn: 2 }, { t: "bump", dx: 300, y: 340, r: 30, k: 0.95 }] },
];
export function make(i) {
  const sx = (W - 464) / 1056, out = [];
  for (const it of LAYOUTS[i].items) for (const d of it.dx ? [1, -1] : [0]) { const x = W / 2 + d * (it.dx || 0) * sx, y = it.y ?? G; out.push({ ...it, takt: LAYOUTS[i].items[0], cx: x, cy: y, x, y, w: it.w || 0, h: it.t === "kiste" ? G - y : 18, r: it.r || 0, block: it.t === "kiste", sign: d, vx: 0, vy: 0 }); }
  return out;
}
/** Nur für die Skizze: Spielgefühl der Pause auf das laufende Spiel gelegt (Zahlen siehe mechanik) */
export const NULL = { ballG: 0.08, kick: 240, dragY: 1.8, boden: 95, bodenA: 700, decke: 260, deckeA: 2400, vmax: 1500, hover: 70, auf: 300, ab: 170, acc: 1900, kopfMin: 200 };
export function schritt(st, dt, taste = [0, 0]) {
  const o = st.obs.find(x => x.t === "null"); if (!o) return; const z = nullAt(o, st.el), b = st.b, N = NULL; if (!z.on) return;
  const neu = z.u < dt * 1.5;
  if (neu && b.y > G - 160) b.vy = Math.min(b.vy, -N.kick);
  b.vy -= BG() * (1 - N.ballG) * dt; b.vy *= 1 - N.dragY * dt;
  if (b.y > G - N.boden) b.vy -= N.bodenA * dt; if (b.y < N.decke) b.vy += N.deckeA * dt;
  const v = Math.hypot(b.vx, b.vy); if (v > N.vmax) { b.vx *= N.vmax / v; b.vy *= N.vmax / v; }
  st.p.forEach((p, i) => { const foot = G - (p.y + 54), ziel = taste[i] && p.y > N.kopfMin ? -N.auf : foot > N.hover + 6 ? N.ab : foot < N.hover ? -160 : 0; p.vy -= PG() * dt * (p.onG && !neu && foot < 1 ? 0 : 1); const d = ziel - p.vy, m = N.acc * dt; p.vy += Math.abs(d) < m ? d : Math.sign(d) * m; p.onG = false; if (foot < 2) p.y -= 3; });
}

// ---------- Arena ----------
export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) { frisch(); weltall(b, R); erde(b); waben(b); halle(b, R); boden(b, R, { pitch, fieldLines, front }); },
  mid(c, s) {
    frisch(); const z = lage(s), t = s.calm ? 2 : s.t;
    draussen(c, t, s);
    kraftfeld(c, z, t, s);
    faehre(c, z, t, s);
    eimer(c, z, t, s.goalT);
    kram(c, z, t);
    if (!s.still || s.st) regel(c, s, z, t);
  },
  lite(c, s) { frisch(); const z = lage(s); kraftfeld(c, z, s.calm ? 2 : s.t, s); regel(c, s, z, s.calm ? 2 : s.t); },
  obs(c, o, q, t, el, s) {
    if (o.t === "null") return true;
    if (o.t === "kiste") { kiste(c, o, q, t, el, s); return true; }
    if (o.t === "bump") { putzdrohne(c, o, q, t, s); return true; }
    return false;
  },
  air(c, s) {   // Staub im Sonnenlicht; ohne Schwerkraft steigen Seifenblasen über das ganze Feld
    const z = lage(s), t = s.calm ? 2 : s.t;
    for (let i = 0; i < 16; i++) { const [a, d] = streu(i + 3), x = a * W + Math.sin(t * 0.3 + i) * 50, y = -120 + d * 520 + Math.sin(t * 0.5 + i * 2) * 26; c.fillStyle = `rgba(${GOLD},${0.25 + 0.4 * Math.abs(Math.sin(t * 0.9 + i))})`; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
    if (z.k <= 0) return;
    const l = blase();
    for (let i = 0; i < 18; i++) { const [a, d] = streu(i + 1), h = 760, y = 700 - ((d * h + t * (70 + (i % 5) * 22)) % h), x = a * W + Math.sin(t * 1.1 + i * 2.1) * 22, r = (9 + (i * 7) % 15) * z.k; c.globalAlpha = 0.75 * z.k * clamp((y + 60) / 120, 0, 1); c.drawImage(l.cv, x - r, y - r, r * 2, r * 2); }
    c.globalAlpha = 1;
  },
});
const blase = () => layer("s3-blase", -32, -32, 32, 32, b => { b.strokeStyle = "rgba(255,214,246,.95)"; b.lineWidth = 3.5; b.beginPath(); b.arc(0, 0, 27, 0, TAU); b.stroke(); b.fillStyle = "rgba(190,240,255,.16)"; b.fill(); b.strokeStyle = "rgba(255,255,255,.95)"; b.lineWidth = 5; b.beginPath(); b.arc(0, 0, 18, -2.7, -1.8); b.stroke(); });

// ---------- Hintergrund ----------
const SX = () => M + 352, SY = 40;                     // Sonne genau auf der Erdkante
const ER = 1180, EX = () => M + 90, EY = () => SY + Math.sqrt(ER * ER - (SX() - EX()) ** 2);
const oeffnung = (d = 0) => poly([[M - HO + d, FT], [M - HO + d, TOP + 128], [M - HO + 118 + d * 0.6, TOP + d], [M + HO - 118 - d * 0.6, TOP + d], [M + HO - d, TOP + 128], [M + HO - d, FT]]);
function weltall(b, R) {
  b.fillStyle = lin(b, TOP, FT, [[0, "#06182f"], [0.32, "#0a3a55"], [0.62, "#2c4a72"], [1, "#a83c86"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  // Nebel: Magenta über Petrol
  for (const [dx, dy, r, col, a, sy] of [[-420, -60, 330, "210,54,150", 0.5, 0.55], [-620, 90, 260, "36,170,180", 0.4, 0.7], [90, -170, 340, "36,150,170", 0.35, 0.4], [520, -90, 300, "214,60,140", 0.42, 0.6]]) glow(b, M + dx, dy, r, col, a, sy);
  const r = rng(41);
  for (let i = 0; i < 190; i++) { const x = M + r(-HO, HO), y = r(TOP, 210), q = r(0.8, 2.6); b.fillStyle = `rgba(255,${r(225, 255) | 0},${r(215, 255) | 0},${r(0.35, 1)})`; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
  for (const [dx, dy, q] of [[-560, -120, 13], [-250, -150, 10], [-120, -20, 8], [430, -130, 12], [590, -30, 9], [-600, 60, 8]]) { b.fillStyle = "#fff6dc"; b.beginPath(); star(M + dx, dy, q, q * 0.18, 4)(b); b.fill(); }
}
function erde(b) {
  const x = EX(), y = EY(), sx = SX(), p = ell(x, y, ER);
  // Lichthof der Atmosphäre, zur Sonne hin golden
  for (const [w, col] of [[64, "rgba(70,190,220,.13)"], [40, "rgba(90,214,232,.2)"], [20, "rgba(150,240,246,.4)"]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.arc(x, y, ER, 0, TAU); b.stroke(); }
  glow(b, sx, SY, 560, "255,140,120", 0.65, 0.62); glow(b, sx, SY, 330, "255,206,110", 0.95, 0.8);
  // Strahlen
  b.save(); b.globalCompositeOperation = "lighter"; for (let i = 0; i < 13; i++) { const a = Math.PI + (i + 0.5) / 13 * Math.PI, w = i % 2 ? 0.035 : 0.06, l = i % 2 ? 430 : 620; const g = b.createRadialGradient(sx, SY, 40, sx, SY, l); g.addColorStop(0, "rgba(255,196,110,.3)"); g.addColorStop(1, "rgba(255,150,120,0)"); b.fillStyle = g; b.beginPath(); b.moveTo(sx, SY); b.arc(sx, SY, l, a - w, a + w); b.fill(); } b.restore();
  b.fillStyle = "#fff3c4"; b.beginPath(); b.arc(sx, SY, 62, 0, TAU); b.fill(); b.fillStyle = "#ffffff"; b.beginPath(); b.arc(sx, SY, 48, 0, TAU); b.fill();
  const g = b.createRadialGradient(x, y, ER - 330, x, y, ER); for (const [o, col] of [[0, "#0a2c56"], [0.55, "#11497a"], [0.86, "#1d79a4"], [0.965, "#5fc6d2"], [1, "#d8fbf2"]]) g.addColorStop(o, col);
  b.fillStyle = g; b.beginPath(); p(b); b.fill();
  inside(b, p, () => {
    // Kontinente mit Küstenlicht, dann Lichter der Städte
    const land = (pts, col) => { b.fillStyle = col; b.beginPath(); pts.forEach(([dx, dy], i) => { const n = pts[(i + 1) % pts.length], mx = M + (dx + n[0]) / 2, my = (dy + n[1]) / 2; if (i) b.quadraticCurveTo(M + dx, dy, mx, my); else { const l = pts[pts.length - 1]; b.moveTo(M + (l[0] + dx) / 2, (l[1] + dy) / 2); b.quadraticCurveTo(M + dx, dy, mx, my); } }); b.fill(); };
    const A = [[-210, 84], [-120, 72], [-60, 88], [-20, 80], [40, 100], [30, 140], [70, 176], [20, 220], [-50, 210], [-90, 262], [-150, 240], [-140, 180], [-230, 160], [-290, 122]], B = [[330, 86], [420, 84], [520, 120], [640, 170], [560, 200], [470, 178], [430, 230], [360, 190], [380, 140], [300, 116]], C = [[-560, 230], [-470, 190], [-400, 214], [-380, 270], [-460, 320], [-580, 310]];
    for (const q of [A, B, C]) { land(q.map(([u, v]) => [u, v - 5]), "rgba(160,240,214,.5)"); land(q, "#1f7f7a"); }
    const r = rng(12); for (const [cx, cy, n, sp] of [[-150, 110, 22, 52], [-20, 150, 26, 48], [-110, 210, 18, 40], [430, 130, 16, 56], [560, 172, 14, 46], [-470, 250, 18, 46]]) for (let i = 0; i < n; i++) { const a = r(0, TAU), d = r(0, 1) * sp, q = r(1.4, 3.2); b.fillStyle = i % 3 ? "#ffd977" : "#fff2c0"; b.beginPath(); b.arc(M + cx + Math.cos(a) * d * 1.6, cy + Math.sin(a) * d * 0.55, q, 0, TAU); b.fill(); }
    // Wolkenbänder folgen der Krümmung
    const tupf = (a, dr, l, h, al) => { b.save(); b.translate(x + Math.cos(a) * (ER - dr), y + Math.sin(a) * (ER - dr)); b.rotate(a + Math.PI / 2); b.fillStyle = `rgba(255,232,222,${al})`; b.beginPath(); box(-l, -h, l * 2, h * 2, h)(b); b.fill(); b.restore(); };
    for (const [a, dr, k, al] of [[-1.95, 34, 0.9, 0.85], [-1.7, 30, 1.1, 0.9], [-1.5, 62, 1, 0.8], [-1.84, 92, 1, 0.6], [-1.4, 128, 1.2, 0.5], [-1.29, 40, 1, 0.9], [-1.08, 70, 1.1, 0.7]]) for (const [da, d2, l, h] of [[0, 0, 44, 6.5], [0.026, 11, 50, 6.5], [-0.034, 11, 13, 5], [0.004, 22, 28, 5.5]]) tupf(a + da * k, dr + d2, l * k, h * k, al);
    b.globalCompositeOperation = "lighter"; glow(b, sx, SY + 6, 430, "255,150,80", 0.75, 0.4); glow(b, sx, SY + 2, 200, "255,220,140", 0.9, 0.4);
  });
}
/** Kraftfeld als Waben, nur am Rand des Tors sichtbar */
function waben(b) {
  b.save(); b.beginPath(); oeffnung()(b); b.clip(); b.lineWidth = 2.5; const q = 27, h = q * Math.sqrt(3);
  for (let i = -28; i <= 28; i++) for (let j = -8; j < 13; j++) { const x = M + i * q * 1.5, y = TOP + 210 + j * h + (i & 1 ? h / 2 : 0), rand = Math.min(HO - Math.abs(x - M), y - TOP, (HO - Math.abs(x - M) + y - TOP - 118) * 0.72), a = 0.5 * clamp(1 - rand / 150, 0, 1) ** 1.6; if (a < 0.02) continue; b.strokeStyle = `rgba(255,140,214,${a})`; b.beginPath(); for (let k = 0; k < 6; k++) b[k ? "lineTo" : "moveTo"](x + Math.cos(k / 6 * TAU) * q * 0.94, y + Math.sin(k / 6 * TAU) * q * 0.94); b.closePath(); b.stroke(); }
  b.restore();
}
const WLINIE = "#07293a";
function halle(b, R) {
  const wx0 = R.x0, ww = R.x1 - R.x0;
  // Wand mit ausgeschnittenem Hangartor
  b.save(); b.beginPath(); b.rect(wx0, R.y0, ww, FT - R.y0); oeffnung()(b); b.clip("evenodd");
  b.fillStyle = lin(b, R.y0, FT, [[0, "#0c3a4b"], [0.5, "#17596a"], [1, "#1f7280"]]); b.fillRect(wx0, R.y0, ww, FT - R.y0);
  // Paneele und Spanten
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const x = M + d * (HO + 92 + i * 150); b.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,20,36,.14)"; b.fillRect(x - 74, R.y0, 148, FT - R.y0); b.strokeStyle = "rgba(7,41,58,.8)"; b.lineWidth = 4; b.beginPath(); b.moveTo(x + d * 74, R.y0); b.lineTo(x + d * 74, FT); b.moveTo(x - 74, 40); b.lineTo(x + 74, 40); b.moveTo(x - 74, -140); b.lineTo(x + 74, -140); b.stroke(); }
  // Rohre an der Wand, Lüfter und Werkzeugtafel
  for (const d of [-1, 1]) { const x = M + d * (HO + 58); for (const [dx, col] of [[0, "#e6568f"], [24, "#f0b13f"]]) { b.lineWidth = 17; b.strokeStyle = WLINIE; b.beginPath(); b.moveTo(x + d * dx, R.y0); b.lineTo(x + d * dx, FT); b.stroke(); b.lineWidth = 9; b.strokeStyle = col; b.stroke(); for (const y of [-90, 96, 250]) shape(b, box(x + d * dx - 11, y, 22, 13, 3), "#a9d3cf", WLINIE, 3.5); } }
  b.restore();
  // Decke: Träger mit Laufkatze
  b.fillStyle = "#0a3042"; b.fillRect(wx0, R.y0, ww, Math.max(0, TOP - 44 - R.y0));
  b.strokeStyle = "#1d6576"; b.lineWidth = 9; b.beginPath(); for (let x = M - 1400; x < M + 1400; x += 84) { b.moveTo(x, TOP - 118); b.lineTo(x + 42, TOP - 48); b.lineTo(x + 84, TOP - 118); } b.stroke();
  // Torrahmen: dicke Kante mit Goldlicht auf der Sonnenseite
  const rahmen = (d, w, col) => { b.lineWidth = w; b.strokeStyle = col; b.lineJoin = "round"; b.beginPath(); const p = [[M - HO + d, FT + 10], [M - HO + d, TOP + 128], [M - HO + 118 + d * 0.6, TOP + d], [M + HO - 118 - d * 0.6, TOP + d], [M + HO - d, TOP + 128], [M + HO - d, FT + 10]]; p.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke(); };
  rahmen(-18, 58, WLINIE); rahmen(-18, 48, linX(b, M - HO, M + HO, [[0, "#2f8f97"], [0.5, "#57b9b4"], [0.7, "#ffd58a"], [1, "#3a9a9c"]])); rahmen(-30, 7, "rgba(255,255,255,.32)"); rahmen(-6, 14, "#0b3547");
  // Nieten
  b.fillStyle = "rgba(7,41,58,.65)"; for (let x = M - HO + 150; x < M + HO - 130; x += 70) { b.beginPath(); b.arc(x, TOP - 20, 4.5, 0, TAU); b.fill(); } for (const d of [-1, 1]) for (let y = TOP + 160; y < FT; y += 62) { b.beginPath(); b.arc(M + d * (HO + 20), y, 4.5, 0, TAU); b.fill(); }
  // Regal links mit Putzmitteln, Bullauge rechts
  const lx = M - HO - 190;
  shape(b, box(lx - 82, 118, 176, 14, 4), "#f0b13f", WLINIE, 4);
  for (const [dx, h, col] of [[-58, 54, "#e6568f"], [-14, 68, "#f7ead0"], [32, 48, "#49c3c0"], [70, 60, "#e6568f"]]) { shape(b, box(lx + dx - 15, 118 - h, 30, h, 7), col, WLINIE, 4); shape(b, box(lx + dx - 7, 118 - h - 14, 14, 15, 3), "#f7ead0", WLINIE, 3.5); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(lx + dx - 9, 118 - h + 9, 5, h * 0.45); }
  const rx = M + HO + 196; shape(b, ell(rx, 70, 66), "#57b9b4", WLINIE, 5); shape(b, ell(rx, 70, 48), "#0a3a55", WLINIE, 4); inside(b, ell(rx, 70, 46), () => { glow(b, rx + 20, 96, 60, "210,54,150", 0.9); b.fillStyle = "#fff6dc"; for (const [dx, dy, q] of [[-20, -18, 2.6], [12, -26, 2], [24, 4, 2.4], [-28, 14, 2], [2, 8, 1.6]]) { b.beginPath(); b.arc(rx + dx, 70 + dy, q, 0, TAU); b.fill(); } }); b.strokeStyle = "rgba(255,255,255,.6)"; b.lineWidth = 6; b.beginPath(); b.arc(rx, 70, 36, -2.8, -2); b.stroke();
}
function boden(b, R, L) {
  b.fillStyle = "#124a5c"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, "#1a5470", "#154862", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Polierte Platten: Fugen und einzelne hellere Felder
  const ys = [330, 356, 392, 442, 510, 600, 716, 860], r = rng(19);
  for (let i = 0; i < ys.length - 1; i++) for (let k = -5; k < 21; k++) { const u = k * W / 16, v = u + W / 16, a = ys[i], e = ys[i + 1], q = r(); if (q > 0.24) continue; b.fillStyle = q < 0.12 ? "rgba(150,240,236,.09)" : "rgba(0,14,34,.13)"; b.beginPath(); b.moveTo(at(u, a), a); b.lineTo(at(v, a), a); b.lineTo(at(v, e), e); b.lineTo(at(u, e), e); b.fill(); }
  b.strokeStyle = "rgba(5,30,46,.6)"; b.lineWidth = 3; b.beginPath(); for (let k = -5; k < 21; k++) { const u = k * W / 16; b.moveTo(at(u, FT), FT); b.lineTo(at(u, R.y1), R.y1); } for (const y of ys) { b.moveTo(R.x0, y); b.lineTo(R.x1, y); } b.stroke();
  // Spiegelung des Sonnenaufgangs: Goldbahn zum Betrachter, daneben Magenta
  b.globalCompositeOperation = "lighter";
  const bahn = (x0, w0, x1, w1, col, a) => { const g = b.createLinearGradient(0, FT, 0, R.y1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`); b.fillStyle = g; b.beginPath(); b.moveTo(x0 - w0, FT); b.lineTo(x0 + w0, FT); b.lineTo(x1 + w1, R.y1); b.lineTo(x1 - w1, R.y1); b.fill(); };
  const s = SX(); for (let i = 0; i < 12; i++) { const q = 1 - i / 12; bahn(s, 30 + 190 * q, s + 70 * q + 50, 60 + 380 * q, i < 6 ? "255,110,110" : "255,206,110", 0.052 + i * 0.004); }
  for (let i = 0; i < 8; i++) { const q = 1 - i / 8; bahn(M - 470, 30 + 230 * q, M - 600, 50 + 380 * q, "236,60,170", 0.05); bahn(M + 690, 10 + 50 * q, M + 850, 20 + 90 * q, "236,60,170", 0.045); }
  b.globalCompositeOperation = "source-over"; b.restore();
  b.fillStyle = lin(b, FT, FT + 46, [[0, "rgba(3,22,40,.55)"], [1, "rgba(3,22,40,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 46);
  L.fieldLines(b, "rgba(214,255,248,.82)", R);
  // Schwelle hinter dem Feld: dunkle Leiste, in der die Pfeile leuchten
  b.fillStyle = "#082b3c"; b.fillRect(R.x0, FT - 34, R.x1 - R.x0, 40); b.fillStyle = "#4fb3b2"; b.fillRect(R.x0, FT - 38, R.x1 - R.x0, 6); b.fillStyle = "rgba(255,226,160,.8)"; b.fillRect(s - 260, FT - 38, 520, 3); b.strokeStyle = WLINIE; b.lineWidth = 3; b.beginPath(); b.moveTo(R.x0, FT - 40); b.lineTo(R.x1, FT - 40); b.moveTo(R.x0, FT + 6); b.lineTo(R.x1, FT + 6); b.stroke();
  L.front(b, R, "", "#04202e", "", true);
}

// ---------- Leben draußen ----------
function draussen(c, t, s) {
  c.save(); c.beginPath(); oeffnung(6)(c); c.clip();
  // Kleiner Satellit zieht vorbei, ab und zu eine Sternschnuppe
  const x = M - HO + ((t * 16 + 660) % (HO * 2 + 160)) - 80, y = -138 + Math.sin(t * 0.2) * 14;
  c.save(); c.translate(x, y); c.rotate(-0.35 + Math.sin(t * 0.3) * 0.08); blit(c, layer("s3-sat", -62, -26, 62, 26, b => { for (const d of [-1, 1]) { shape(b, box(d * 38 - 20, -11, 40, 22, 3), "#3f8fd0", INK, 3); b.strokeStyle = "rgba(255,255,255,.5)"; b.lineWidth = 2; b.beginPath(); for (const u of [-7, 7]) { b.moveTo(d * 38 + u, -10); b.lineTo(d * 38 + u, 10); } b.stroke(); } shape(b, box(-13, -17, 26, 34, 6), "#ffd36b", INK, 3.5); shape(b, ell(0, -4, 5), "#fff6dc", INK, 2.5); })); c.restore();
  const p = (t % 9) / 0.9; if (p < 1 && !s.calm) { const u = M - 180 - p * 330, v = -168 + p * 130; const g = c.createLinearGradient(u, v, u + 110, v - 43); g.addColorStop(0, `rgba(255,250,220,${1 - p})`); g.addColorStop(1, "rgba(255,250,220,0)"); c.strokeStyle = g; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(u, v); c.lineTo(u + 110, v - 43); c.stroke(); }
  c.restore();
}
/** Kraftfeld: leuchtende Kante, wandernder Schimmer; Warnlampen in den Ecken */
function kraftfeld(c, z, t, s) {
  const g = s.goalT < JUBEL ? 1 - s.goalT / JUBEL : 0, w = blink(z, t, s.calm), col = g > 0 ? TEAM[s.goalI] : z.warn > 0 ? GOLD : MAG;
  const a = z.warn > 0 ? 0.35 + 0.65 * w : g > 0 ? 1 : 0.8 + 0.2 * Math.sin(t * 1.3);
  c.lineJoin = "round"; const p = [[M - HO + 5, FT - 40], [M - HO + 5, TOP + 128], [M - HO + 121, TOP + 5], [M + HO - 121, TOP + 5], [M + HO - 5, TOP + 128], [M + HO - 5, FT - 40]];
  const zug = () => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  c.strokeStyle = `rgba(${col},${0.2 * a})`; c.lineWidth = 34; zug(); c.strokeStyle = `rgba(${col},${0.42 * a})`; c.lineWidth = 16; zug(); c.strokeStyle = `rgba(255,236,250,${0.35 + 0.6 * a})`; c.lineWidth = 5; zug();
  if (!s.still && !s.calm) { c.save(); c.beginPath(); oeffnung(12)(c); c.clip(); c.globalCompositeOperation = "lighter"; c.strokeStyle = `rgba(${MAG},.1)`; for (const [u, w2] of [[0, 60], [70, 18]]) { const x = M - HO - 500 + ((t * 85) % 2600) + u; c.lineWidth = w2; c.beginPath(); c.moveTo(x, FT); c.lineTo(x + 330, TOP); c.stroke(); } c.restore(); }
  for (const d of [-1, 1]) { // Warnlampen
    const x = M + d * (HO + 4), y = -22, on = z.warn > 0 ? w : 0; c.save(); c.translate(x, y); c.rotate(d * Math.PI / 2); c.scale(1.15, 1.15);
    if (on > 0.05) { c.save(); c.globalCompositeOperation = "lighter"; glow(c, 0, 12, 130, GOLD, 0.95 * on); c.restore(); }
    shape(c, box(-30, -12, 60, 13, 4), "#2f8f97", INK, 4); shape(c, q => { q.moveTo(-22, 1); q.lineTo(-22, 14); q.arc(0, 14, 22, Math.PI, 0, true); q.lineTo(22, 1); q.closePath(); }, on > 0.5 ? "#fff0a8" : on > 0.12 ? "#ffc53d" : "#b9772a", INK, 4); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(-9, 14, 4, 9, 0, 0, TAU); c.fill(); c.restore();
  }
}

// ---------- Die Regel im Bild: Maschine, Stecker, Pfeile, Roboter ----------
function regel(c, s, z, t) {
  leiste(c, s, z, t); licht(c, s, z, t); maschine(c, s, z, t); sauger(c, z, t); if (s.goalT < JUBEL && !s.calm) fontaene(c, s, z); roboter(c, s, z, t);
}
/** Tor: Aus Saugrohr und Putzeimer sprudeln Sterne und Seifenblasen in der Farbe des Schützen */
function fontaene(c, s, z) {
  const g = s.goalT, col = `rgb(${TEAM[s.goalI]})`, l = blase();
  for (let i = 0; i < 34; i++) {
    const rechts = i % 2, a = g - (i >> 1) * 0.055; if (a <= 0 || a > 1.7) continue; const [u] = streu(i + 5), x0 = rechts ? M + 226 : RX() - 184, y0 = rechts ? 226 : -40, x = x0 + (u - 0.5) * 460 * a, y = y0 + (z.on ? -190 * a : -(rechts ? 420 : 300) * a + 330 * a * a), k = clamp((1.7 - a) / 0.5, 0, 1);
    if (y > FT - 20) continue; c.save(); c.globalAlpha = k; c.translate(x, y); c.rotate(a * 4 + i); if (i % 5 === 3) c.drawImage(l.cv, -17, -17, 34, 34); else shape(c, star(0, 0, 15, 7), i % 3 ? col : i % 2 ? "#ffd93b" : "#ff83bd", INK, 3); c.restore();
  }
}
/** Pfeil nach unten (d = 1) oder oben (-1), Mitte bei 0,0, Größe r */
const pfeil = (r, d) => poly([[-r * 0.34, -r * d], [r * 0.34, -r * d], [r * 0.34, -r * 0.02 * d], [r * 0.86, -r * 0.02 * d], [0, r * d], [-r * 0.86, -r * 0.02 * d], [-r * 0.34, -r * 0.02 * d]]);
/** Leuchtpfeile in der Schwelle: unten = alles normal, blinken = gleich, oben = schwerelos */
function leiste(c, s, z, t) {
  const auf = z.on, w = blink(z, t, s.calm), y0 = FT - 14, col = auf ? "#ff8fd8" : z.warn > 0 ? (w > 0.5 ? "#fff0a8" : "#a8742a") : "#ffc95c", lauf = s.calm ? 0 : auf ? -((t * 26) % 26) : z.warn > 0 ? 0 : (t * 7) % 26;
  c.save(); c.beginPath(); c.rect(s.x0, FT - 31, s.x1 - s.x0, 34); c.clip();
  c.fillStyle = auf ? "rgba(255,84,190,.32)" : z.warn > 0 ? `rgba(255,190,70,${0.3 * w})` : "rgba(255,190,70,.08)"; c.fillRect(s.x0, FT - 31, s.x1 - s.x0, 34);
  c.strokeStyle = col; c.lineWidth = 6; c.lineCap = c.lineJoin = "round"; c.beginPath(); const n = 56, d = auf ? -1 : 1;
  for (let i = Math.ceil((s.x0 - M) / n); i * n + M < s.x1; i++) for (const o of [-26, 0, 26]) { const x = M + i * n, y = y0 + lauf + o; if (y < FT - 44 || y > FT + 14) continue; c.moveTo(x - 12, y - 5 * d); c.lineTo(x, y + 5 * d); c.lineTo(x + 12, y - 5 * d); }
  c.stroke(); c.restore();
}
/** Bodenplatten mit Pfeil und das Licht, das ohne Schwerkraft aus dem Boden steigt */
function licht(c, s, z, t) {
  const w = blink(z, t, s.calm);
  if (z.k > 0) { c.fillStyle = lin(c, FT, G + 60, [[0, `rgba(255,70,190,${0.12 * z.k})`], [1, `rgba(214,60,220,${0.4 * z.k})`]]); c.fillRect(s.x0, FT, s.x1 - s.x0, 500); }
  if (z.warn > 0) { c.fillStyle = lin(c, FT, G, [[0, `rgba(255,186,60,${0.34 * w})`], [1, "rgba(255,186,60,0)"]]); c.fillRect(s.x0, FT, s.x1 - s.x0, G - FT); }
  const y0 = 366, y1 = 414;
  for (const u of [-560, -215, 215, 560]) {
    const a = 46, p = poly([[at(M + u - a, y0), y0], [at(M + u + a, y0), y0], [at(M + u + a, y1), y1], [at(M + u - a, y1), y1]]), x = at(M + u, 390);
    c.fillStyle = z.on ? "rgba(255,110,206,.5)" : z.warn > 0 ? `rgba(255,190,70,${0.15 + 0.55 * w})` : "rgba(255,196,90,.13)"; c.beginPath(); p(c); c.fill(); c.lineWidth = 3.5; c.strokeStyle = z.on ? "#ffc2ea" : z.warn > 0 ? "#ffd977" : "rgba(255,206,110,.55)"; c.stroke();
    c.save(); c.translate(x, 390); c.scale(1, 0.62); c.fillStyle = z.on ? "#fff" : z.warn > 0 ? (w > 0.5 ? "#fffbe0" : "#e0a03c") : "rgba(255,214,130,.75)"; c.beginPath(); pfeil(24, z.on ? -1 : 1)(c); c.fill(); c.restore();
    if (z.on) { const h = 190 * z.k, g = c.createLinearGradient(0, 390 - h, 0, 390); g.addColorStop(0, "rgba(255,120,214,0)"); g.addColorStop(1, "rgba(255,120,214,.34)"); c.fillStyle = g; c.beginPath(); c.moveTo(x - 42, 390); c.lineTo(x - 54, 390 - h); c.lineTo(x + 54, 390 - h); c.lineTo(x + 42, 390); c.fill(); }
  }
}
const MX = () => M, DY = 142;                       // Maschine: Mitte, Höhe der Anzeige
const DOSE = () => [MX() - 92, 218];                     // Steckdose an der linken Seite
function maschine(c, s, z, t) {
  const x = MX(), w = blink(z, t, s.calm), rum = z.warn > 0 && !s.calm ? Math.sin(t * 31) * 1.6 * z.warn : 0;
  if (z.warn > 0) glow(c, x, DY, 190, GOLD, 0.8 * w); else if (z.on) glow(c, x, DY, 190, MAG, 0.5);
  c.save(); c.translate(rum, 0);
  blit(c, layer("s3-maschine", x - 130, 20, x + 130, FT, b => {
    c = b; shape(b, box(x - 112, 286, 224, 26, 7), "#0d4256", INK, 5);
    const g = linX(b, x - 92, x + 92, [[0, "#1f8a90"], [0.45, "#49c0ba"], [0.78, "#2c989a"], [0.94, "#ffcf7c"], [1, "#e0914e"]]);
    shape(b, q => { q.moveTo(x - 84, 288); q.lineTo(x - 92, 150); q.quadraticCurveTo(x - 92, 46, x, 46); q.quadraticCurveTo(x + 92, 46, x + 92, 150); q.lineTo(x + 84, 288); q.closePath(); }, g, INK, 5.5);
    b.fillStyle = "rgba(255,255,255,.35)"; b.beginPath(); b.ellipse(x - 58, 92, 8, 26, 0.62, 0, TAU); b.fill();
    // Lüftungsschlitze, Nieten, Fußring
    b.fillStyle = "#0b3547"; for (let i = 0; i < 4; i++) { b.beginPath(); box(x - 34, 236 + i * 12, 88, 6, 3)(b); b.fill(); }
    shape(b, ell(x, DY, 74), "#ffc95c", INK, 5); b.strokeStyle = "rgba(255,255,255,.65)"; b.lineWidth = 5; b.beginPath(); b.arc(x, DY, 68, -2.7, -1.5); b.stroke(); shape(b, ell(x, DY, 60), "#0c2340", INK, 4.5);
    // Steckdose
    const [dx, dy] = DOSE(); shape(b, box(dx - 9, dy - 36, 34, 72, 10), "#f7ead0", INK, 5); b.fillStyle = INK; b.fillRect(dx - 9, dy - 18, 9, 9); b.fillRect(dx - 9, dy + 9, 9, 9);
  }));
  // Ring: füllt sich bis zur nächsten Pause; ohne Schwerkraft läuft er als Restzeit leer
  const f = z.on ? z.left : z.warn > 0 ? 1 : z.voll, col = z.on ? "#ff6fc8" : z.warn > 0 ? (w > 0.5 ? "#fff0a8" : "#c98a2e") : "#5fe0d2";
  c.lineCap = "butt"; c.lineWidth = 11; c.strokeStyle = "rgba(255,255,255,.12)"; c.beginPath(); c.arc(x, DY, 48, 0, TAU); c.stroke(); c.strokeStyle = col; c.beginPath(); c.arc(x, DY, 48, -Math.PI / 2, -Math.PI / 2 + TAU * f); c.stroke();
  // Pfeil: unten fest, wackelt bei der Vorwarnung, dreht sich ohne Schwerkraft nach oben
  const dreh = z.on ? Math.PI * back(z.u / 0.4) : z.land < 0.4 ? Math.PI * (1 - eo(z.land / 0.3)) : z.warn > 0 && !s.calm ? Math.sin(t * 13) * 0.16 * z.warn : 0;
  c.save(); c.translate(x, DY + (z.on ? Math.sin(t * 3) * 4 : 0)); c.rotate(dreh); const pf = pfeil(31, 1); shape(c, pf, z.on ? "#ff9adb" : z.warn > 0 ? (w > 0.5 ? "#fff6cf" : "#ffb52e") : "#ffd977", INK, 4); c.restore();
  // Dose funkt nach, wenn der Stecker draußen ist
  const [dx, dy] = DOSE(); if (z.on && z.u < 0.5) { c.save(); c.translate(dx - 16, dy); c.fillStyle = "#fff6cf"; c.globalAlpha = 1 - z.u * 2; c.beginPath(); star(0, 0, 46 * eo(z.u * 5), 15, 8, z.u)(c); c.fill(); c.restore(); }
  c.restore();
}
/** Kabel als dicke Linie mit Kontur */
function schlauch(c, p, col, w, hell) { c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = w + 8; c.strokeStyle = INK; c.beginPath(); p(c); c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); if (hell) { c.lineWidth = w * 0.28; c.strokeStyle = hell; c.stroke(); } }
const steckerL = () => layer("s3-stecker", -72, -44, 48, 44, b => { // Stifte zeigen nach rechts
  shape(b, box(14, -20, 30, 11, 3), "#eaf6f2", INK, 4); shape(b, box(14, 9, 30, 11, 3), "#eaf6f2", INK, 4);
  shape(b, box(-66, -11, 26, 22, 7), "#c8317f", INK, 4.5); shape(b, q => { q.moveTo(-44, -18); q.quadraticCurveTo(-20, -36, 12, -34); q.quadraticCurveTo(20, -34, 20, -26); q.lineTo(20, 26); q.quadraticCurveTo(20, 34, 12, 34); q.quadraticCurveTo(-20, 36, -44, 18); q.closePath(); }, "#ff5fb4", INK, 5);
  b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(-14, -22, 20, 5, -0.12, 0, TAU); b.fill(); b.fillStyle = "#ffe08a"; b.beginPath(); pfeil(15, 1)(b); b.save(); b.translate(-8, 2); b.beginPath(); pfeil(14, 1)(b); b.fill(); b.restore();
});

// ---------- Roboter „Wischmopp“ ----------
const RX = () => M - 392, RY = 306, RK = 0.86;   // RK: Größe; auf dem Handy bleibt der Kopf links neben der Anzeige
function roboter(c, s, z, t) {
  const calm = s.calm, bx = RX(), g = s.goalT, jubel = g < JUBEL, w = blink(z, t, calm), k = z.k, frei = !z.warn && !z.on && z.land > 0.35;
  const land = z.land < 0.9 ? Math.sin(z.land * 16) * Math.exp(-z.land * 5) : 0, hop = jubel && !z.on ? Math.abs(Math.sin(g * 7)) * 26 * (1 - g / JUBEL) : 0;
  const dy = -(34 + Math.sin(t * 1.7) * 7) * k - hop, rot = (-0.1 + Math.sin(t * 1.1) * 0.05) * k, sq = 1 + land * 0.06 + (k ? 0 : Math.sin(t * 2.2) * 0.006);
  // Weg der rechten Hand: ruht, greift (Vorwarnung), zieht den Stecker hoch, steckt ihn am Ende der Pause wieder ein
  const [sx, sy] = DOSE(), P0 = [sx - 38, sy], hoch = [M - 178, 92 + Math.sin(t * 2.1) * 7];
  let pk = 0; if (z.on) pk = Math.min(back(z.u / 0.35), smooth(z.left * (z.u / (1 - z.left || 1)) / 0.5));
  const o = s.st && s.st.obs && s.st.obs.find(q => q.t === "null"); if (z.on && o) pk = Math.min(back(z.u / 0.35), smooth((o.on - z.u) / 0.5));
  const zieh = z.warn > 0.45 && !calm ? -Math.abs(Math.sin(t * 5)) * 7 : 0;
  const S = [mix(P0[0], hoch[0], pk) + zieh, mix(P0[1], hoch[1], pk)], sr = -0.95 * pk + Math.sin(t * 1.6) * 0.08 * pk;
  const greif = z.on ? 1 : z.warn > 0 ? smooth(z.warn / 0.4) : z.land < 0.35 ? 1 - smooth(z.land / 0.35) : 0;
  const ruh = jubel && frei ? [bx + 190, 44 + Math.sin(g * 14) * 14] : [bx + 128, 252 + Math.sin(t * 1.4) * 4];
  const H = [mix(ruh[0], S[0] - 22 * Math.cos(sr), greif), mix(ruh[1], S[1] - 22 * Math.sin(sr), greif)];
  c.fillStyle = `rgba(2,16,32,${0.5 - 0.28 * k})`; c.beginPath(); c.ellipse(bx, RY + 5, 98 - 20 * k, 11, 0, 0, TAU); c.fill();
  // Kabel vom Stecker zur Schwelle: führt Strom, solange er steckt
  const cx = S[0] - 62 * Math.cos(sr), cy = S[1] - 62 * Math.sin(sr), ex = M - 176, ey = FT - 24, kab = q => { q.moveTo(cx, cy); q.bezierCurveTo(cx - 52 * Math.cos(sr) - 20 * pk, cy + 20 + 90 * pk, ex - 34 + 110 * pk, ey - 96 + 20 * pk, ex, ey); };
  schlauch(c, kab, pk > 0.05 ? "#8d3a78" : "#ffc95c", 9, pk > 0.05 ? null : "rgba(255,255,255,.7)");
  shape(c, box(ex - 17, ey - 6, 34, 14, 5), "#49c0ba", INK, 4);
  const arm = (x0, y0, x1, y1, bogen) => { const mx = (x0 + x1) / 2 + bogen[0], my = (y0 + y1) / 2 + bogen[1]; schlauch(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo(mx, my, x1, y1); }, "#2c989a", 20); c.strokeStyle = "rgba(6,38,54,.55)"; c.lineWidth = 3.5; c.beginPath(); for (let i = 1; i < 8; i++) { const u = i / 8, a = 1 - u, x = a * a * x0 + 2 * a * u * mx + u * u * x1, y = a * a * y0 + 2 * a * u * my + u * u * y1, vx = a * (mx - x0) + u * (x1 - mx), vy = a * (my - y0) + u * (y1 - my), l = Math.hypot(vx, vy) || 1; c.moveTo(x - vy / l * 9, y + vx / l * 9); c.lineTo(x + vy / l * 9, y - vx / l * 9); } c.stroke(); };
  const pt = (x, y) => { const ca = Math.cos(rot), sa = Math.sin(rot); x *= RK; y *= RK; return [bx + x * ca - y * sa, RY + dy + (x * sa + y * ca) * sq]; }, sk = RK;
  // Linker Arm hält das Saugrohr; beim Jubel und beim Schweben fliegt er hoch
  const [lx, ly] = pt(-84, -150), lh = jubel && !z.on ? [bx - 176, 50 + Math.sin(g * 14 + 1) * 14] : [mix(bx - 134, bx - 172, k), mix(216, 112, k) + Math.sin(t * 1.9) * 8 * k];
  arm(lx, ly, lh[0], lh[1], [-26, 34]);
  c.save(); c.translate(bx, RY + dy); c.rotate(rot); c.scale((2 - sq) * sk, sq * sk);
  blit(c, layer("s3-robo", -186, -374, 160, 14, roboKoerper));
  gesicht(c, s, z, t);
  // Antenne: Lämpchen zeigt die Vorwarnung
  const aw = calm ? 0 : Math.sin(t * 2.3) * 5 + land * 20; schlauch(c, q => { q.moveTo(48, -342); q.quadraticCurveTo(50, -364, 58 + aw, -380); }, "#a9d3cf", 5); if (z.warn > 0 && w > 0.1) glow(c, 58 + aw, -388, 54, GOLD, w); shape(c, ell(58 + aw, -388, 12), z.on ? "#ff6fc8" : z.warn > 0 ? (w > 0.5 ? "#fff0a8" : "#c98a2e") : "#5fe0d2", INK, 4);
  c.restore();
  const [rx, ry] = pt(84, -150); arm(rx, ry, H[0], H[1], [10 + 30 * pk, 40 - 10 * pk]);
  c.save(); c.translate(S[0], S[1]); c.rotate(sr); blit(c, steckerL()); c.restore();
  hand(c, lh[0], lh[1], -1, 0.4 * k); hand(c, H[0], H[1], 1, sr);
  c.save(); rohr(c, lh, z, t, jubel && !z.on ? 1 : 0); c.restore(); hand(c, lh[0], lh[1], -1, 0, true);
}
function hand(c, x, y, d, a, finger) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(d, 1);
  if (!finger) { shape(c, box(-26, -17, 15, 34, 5), "#ffc95c", INK, 4.5); shape(c, box(-14, -23, 42, 46, 17), "#fff1d6", INK, 5); }
  for (const v of [-13, 1, 15]) shape(c, box(4, v - 8, 30, 14, 7), "#fff1d6", INK, 4); c.restore();
}
function roboKoerper(b) {
  // Räder
  for (const d of [-1, 1]) { shape(b, ell(d * 58, -24, 32, 30), "#17384e", INK, 5.5); shape(b, ell(d * 58, -24, 14), "#ffc95c", INK, 4); } shape(b, box(-62, -58, 124, 34, 14), "#0d4256", INK, 5);
  // Rumpf mit Goldkante von der Sonne
  const p = q => { q.moveTo(-70, -48); q.quadraticCurveTo(-104, -110, -84, -172); q.quadraticCurveTo(-66, -196, 0, -196); q.quadraticCurveTo(66, -196, 84, -172); q.quadraticCurveTo(104, -110, 70, -48); q.closePath(); };
  shape(b, p, linX(b, -96, 96, [[0, "#b52a78"], [0.4, "#ee4f9f"], [0.8, "#ff74b4"], [0.93, "#ffd08a"], [1, "#ffbe66"]]), INK, 6);
  inside(b, p, () => { b.fillStyle = "rgba(90,10,70,.25)"; b.fillRect(-110, -66, 220, 30); });
  // Schürze mit Tasche und Schwamm
  shape(b, box(-26, -92, 32, 24, 5), "#ffe066", INK, 4); shape(b, q => { q.moveTo(-46, -160); q.lineTo(46, -160); q.lineTo(56, -66); q.quadraticCurveTo(0, -46, -56, -66); q.closePath(); }, "#fff1d6", INK, 4.5); shape(b, box(-22, -112, 26, 18, 4), "#ffe066", INK, 4); shape(b, q => { q.moveTo(-34, -104); q.lineTo(34, -104); q.lineTo(32, -76); q.quadraticCurveTo(0, -66, -32, -76); q.closePath(); }, "#7bd8d0", INK, 4);
  b.fillStyle = "#ffc95c"; b.beginPath(); star(22, -134, 13, 6)(b); b.fill(); b.lineWidth = 3; b.strokeStyle = INK; b.stroke();
  for (const d of [-1, 1]) shape(b, ell(d * 86, -152, 20), "#ffc95c", INK, 5);
  // Hals, Kopf als Bildschirm
  shape(b, box(-30, -212, 60, 22, 5), "#17384e", INK, 5);
  for (const d of [-1, 1]) { shape(b, box(d * 128 - 15, -300, 30, 58, 10), "#ee4f9f", INK, 5); }
  const kopf = box(-124, -342, 248, 136, 40); shape(b, kopf, linX(b, -124, 124, [[0, "#cfe3da"], [0.35, "#fff6e2"], [0.86, "#fff1d0"], [1, "#ffc976"]]), INK, 6);
  shape(b, box(-102, -316, 204, 94, 26), "#0f2445", INK, 5); inside(b, box(-100, -314, 200, 90, 24), () => { b.fillStyle = "rgba(120,220,230,.13)"; b.beginPath(); b.moveTo(-100, -314); b.lineTo(-10, -314); b.lineTo(-70, -222); b.lineTo(-100, -222); b.fill(); });
  // Kopftuch mit Knoten
  const tuch = q => { q.moveTo(-122, -308); q.quadraticCurveTo(-112, -366, -40, -362); q.quadraticCurveTo(40, -360, 74, -342); q.quadraticCurveTo(0, -326, -122, -308); q.closePath(); };
  for (const [x, y, r] of [[-150, -318, 0.5], [-146, -290, -0.45]]) shape(b, ell(x, y, 26, 12, r), "#c8317f", INK, 4.5); shape(b, tuch, "#ee4f9f", INK, 5); inside(b, tuch, () => { b.fillStyle = "#ffe9b8"; for (const [x, y] of [[-96, -326], [-66, -346], [-30, -334], [-4, -352], [28, -342], [-108, -346]]) { b.beginPath(); b.arc(x, y, 6, 0, TAU); b.fill(); } }); shape(b, ell(-126, -306, 13), "#ee4f9f", INK, 4.5);
}
/** Bildschirmgesicht: schaut dem Ball nach, zum Stecker, staunt, jubelt, ist nach der Landung schwindlig */
function gesicht(c, s, z, t) {
  const g = s.goalT, y = -270, col = g < JUBEL ? `rgb(${TEAM[s.goalI]})` : z.on ? "#ff9adb" : z.warn > 0 ? "#ffd04d" : "#7ff0e2", b = s.view && s.view.ball || s.st && s.st.b;
  c.save(); c.fillStyle = c.strokeStyle = col; c.lineWidth = 9; c.lineCap = c.lineJoin = "round";
  if (g < JUBEL) { const h = 1 + Math.sin(g * 9) * 0.1; for (const d of [-1, 1]) { c.beginPath(); star(d * 46, y - 6, 27 * h, 12 * h)(c); c.fill(); } c.beginPath(); c.moveTo(-26, y + 20); c.quadraticCurveTo(0, y + 62, 26, y + 20); c.closePath(); c.fill(); }
  else if (z.land < 1) { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 60, y - 22); c.lineTo(d * 36, y - 8); c.lineTo(d * 60, y + 6); c.stroke(); } c.beginPath(); for (let x = -22; x <= 22; x += 4) c.lineTo(x, y + 26 + Math.sin(x * 0.42) * 5); c.stroke(); }
  else if (z.on) { for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 46, y - 8, 21, 0, TAU); c.stroke(); c.beginPath(); c.arc(d * 46 + Math.cos(t * 2) * 7, y - 8 + Math.sin(t * 2) * 7, 8, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(-24, y + 18); c.lineTo(24, y + 18); c.quadraticCurveTo(20, y + 44, 0, y + 44); c.quadraticCurveTo(-20, y + 44, -24, y + 18); c.fill(); }
  else if (z.warn > 0) { // schielt frech zum Stecker
    for (const d of [-1, 1]) { shape(c, box(d * 44 - 17 + 8, y - 24, 34, 36, 13), col, null); c.fillStyle = "#0f2445"; c.beginPath(); c.arc(d * 44 + 16, y - 1, 9, 0, TAU); c.fill(); c.fillStyle = col; } c.beginPath(); c.moveTo(-62, y - 30); c.lineTo(-24, y - 34); c.moveTo(34, y - 40); c.lineTo(74, y - 32); c.lineWidth = 7; c.stroke(); c.beginPath(); c.moveTo(-16, y + 26); c.quadraticCurveTo(22, y + 40, 44, y + 18); c.lineWidth = 8; c.stroke(); }
  else { const zu = !s.calm && t % 4.3 < 0.14, dx = b ? clamp((b.x - RX()) / 700, -1, 1) * 15 : 0, dyy = b ? clamp((b.y - 60) / 500, -1, 1) * 9 : 0; for (const d of [-1, 1]) { shape(c, box(d * 42 - 14 + dx, zu ? y - 6 : y - 28 + dyy, 28, zu ? 8 : 40, zu ? 4 : 13), col, null); if (!zu) { c.fillStyle = "#e9fffb"; c.beginPath(); c.arc(d * 42 + 5 + dx, y - 18 + dyy, 5, 0, TAU); c.fill(); c.fillStyle = col; } } c.beginPath(); c.moveTo(-15 + dx, y + 24); c.quadraticCurveTo(dx, y + 36, 15 + dx, y + 24); c.lineWidth = 7; c.stroke(); }
  c.restore();
}
// ---------- Staubsauger wie ein Haustier ----------
const VX = () => M - 632;
function saugerLage(z, t) { return [VX() + 6 * Math.sin(t) * z.k, 262 - z.k * (112 + Math.sin(t * 1.5) * 12), (0.32 + Math.sin(t * 1.2) * 0.12) * z.k]; }
function sauger(c, z, t) {
  const [x, y, r] = saugerLage(z, t); c.fillStyle = `rgba(2,16,32,${0.45 - 0.25 * z.k})`; c.beginPath(); c.ellipse(VX(), RY + 6, 60 - 14 * z.k, 8, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.rotate(r);
  blit(c, layer("s3-sauger", -80, -66, 80, 56, b => {
    // Schwänzchen (Stecker des Saugers, sucht noch eine Dose), Räder, Körper
    schlauch(b, q => { q.moveTo(-46, 6); q.bezierCurveTo(-78, 4, -72, -34, -56, -38); }, "#c8317f", 6); shape(b, box(-62, -58, 20, 18, 5), "#ff5fb4", INK, 4);
    for (const d of [-30, 28]) shape(b, ell(d, 34, 14), "#17384e", INK, 5); shape(b, q => { q.moveTo(-54, 30); q.quadraticCurveTo(-62, -42, 0, -44); q.quadraticCurveTo(62, -42, 54, 30); q.quadraticCurveTo(0, 42, -54, 30); q.closePath(); }, linX(b, -56, 56, [[0, "#e49a2f"], [0.5, "#ffcf5e"], [1, "#fff0b0"]]), INK, 5.5);
    shape(b, box(-52, 12, 104, 12, 5), "#ee4f9f", INK, 4); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-26, -22, 14, 6, -0.6, 0, TAU); b.fill();
    for (const d of [2, 32]) { shape(b, ell(d, -12, 12), "#fff", INK, 4); }
  }));
  const zu = t % 3.7 < 0.13 && !z.on; c.fillStyle = INK; for (const d of [2, 32]) { c.beginPath(); if (zu) c.ellipse(d, -12, 9, 2, 0, 0, TAU); else c.arc(d + (z.on ? Math.cos(t * 3) * 3 : 3), -12 + (z.on ? Math.sin(t * 3) * 3 : 0), z.on ? 4 : 6, 0, TAU); c.fill(); }
  c.restore();
}
function rohr(c, h, z, t, hoch) {
  const [x, y] = saugerLage(z, t), k = Math.max(z.k, hoch), a = mix(0.42, hoch ? 3.2 + Math.sin(t * 9) * 0.25 : 2.75 + Math.sin(t * 1.3) * 0.2, k), L = 100, fx = h[0] - Math.sin(a) * L * 0.6, fy = Math.min(h[1] + Math.cos(a) * L, RY - 8);
  schlauch(c, q => { q.moveTo(x + 48, y - 2); q.bezierCurveTo(x + 86, y - 30, h[0] + 26, h[1] + 74 - 40 * (1 - k), h[0] + 3, h[1] + 12); }, "#7bd8d0", 9);
  schlauch(c, q => { q.moveTo(h[0], h[1]); q.lineTo(fx, fy); }, "#eaf6f2", 8);
  c.save(); c.translate(fx, fy); c.rotate(k * (Math.PI - 0.1)); shape(c, box(-32, -6, 56, 16, 7), "#ee4f9f", INK, 4.5); c.restore();
}

// ---------- Raumfähre, Putzeimer, Krimskrams ----------
function faehre(c, z, t, s) {
  const x = M + 510, k = z.k, y = 300 - k * (44 + Math.sin(t * 1.2) * 8), r = (0.055 + Math.sin(t * 0.9) * 0.025) * k;
  c.fillStyle = `rgba(2,16,32,${0.45 - 0.22 * k})`; c.beginPath(); c.ellipse(x, 308, 170, 9, 0, 0, TAU); c.fill();
  if (k > 0) schlauch(c, q => { q.moveTo(x + 60, FT - 30); q.quadraticCurveTo(x + 90, 290, x + 66, y - 44); }, "#ffc95c", 5);
  c.save(); c.translate(x, y); c.rotate(r);
  blit(c, layer("s3-faehre", -210, -262, 220, 12, b => {
    for (const d of [-84, 96]) { shape(b, box(d - 7, -40, 14, 32, 3), "#17384e", INK, 4.5); shape(b, box(d - 24, -12, 48, 14, 6), "#ffc95c", INK, 4.5); }
    // Düsen, Leitwerk
    for (const y0 of [-128, -78]) shape(b, poly([[166, y0], [200, y0 - 9], [200, y0 + 43], [166, y0 + 34]]), "#0d4256", INK, 5);
    shape(b, poly([[62, -150], [128, -250], [172, -250], [164, -140]]), "#ee4f9f", INK, 5.5); shape(b, poly([[104, -190], [128, -226], [150, -226], [148, -190]]), "#ffc95c", INK, 4);
    const p = q => { q.moveTo(-196, -78); q.quadraticCurveTo(-176, -124, -112, -160); q.quadraticCurveTo(-70, -180, 0, -176); q.lineTo(130, -160); q.quadraticCurveTo(174, -154, 174, -112); q.lineTo(172, -62); q.quadraticCurveTo(168, -32, 128, -32); q.lineTo(-120, -32); q.quadraticCurveTo(-190, -34, -196, -78); q.closePath(); };
    shape(b, p, lin(b, -176, -32, [[0, "#fffaf0"], [0.5, "#f3e6d8"], [1, "#b9a9c4"]]), INK, 6);
    inside(b, p, () => { b.fillStyle = "#ee4f9f"; b.beginPath(); b.moveTo(-200, -74); b.quadraticCurveTo(-60, -84, 180, -82); b.lineTo(180, -62); b.quadraticCurveTo(-60, -62, -200, -50); b.fill(); b.fillStyle = "#ffc95c"; b.fillRect(-60, -60, 240, 7); const g = linX(b, -200, -60, [[0, "rgba(255,196,90,.75)"], [1, "rgba(255,196,90,0)"]]); b.fillStyle = g; b.fillRect(-200, -180, 140, 150); b.strokeStyle = "rgba(60,50,90,.3)"; b.lineWidth = 3; b.beginPath(); b.moveTo(34, -180); b.lineTo(34, -84); b.moveTo(118, -170); b.lineTo(118, -84); b.stroke(); });
    b.lineWidth = 6; b.strokeStyle = INK; b.beginPath(); p(b); b.stroke();
    shape(b, q => { q.moveTo(-160, -108); q.quadraticCurveTo(-128, -150, -66, -156); q.lineTo(-54, -104); q.closePath(); }, lin(b, -156, -104, [[0, "#1d6f8c"], [1, "#7fe0dc"]]), INK, 5); b.strokeStyle = "rgba(255,255,255,.75)"; b.lineWidth = 5; b.beginPath(); b.moveTo(-126, -118); b.lineTo(-98, -142); b.moveTo(-106, -114); b.lineTo(-84, -134); b.stroke();
    for (const d of [-8, 76]) { shape(b, ell(d, -122, 21), "#ffc95c", INK, 4.5); shape(b, ell(d, -122, 13), "#125a74", INK, 3.5); b.fillStyle = "rgba(255,255,255,.7)"; b.beginPath(); b.arc(d - 4, -127, 4, 0, TAU); b.fill(); }
  }));
  // Beim Tor blinken die Bullaugen in der Farbe des Schützen (langsam)
  if (s.goalT < JUBEL) { c.fillStyle = `rgba(${TEAM[s.goalI]},${(0.6 + 0.4 * Math.sin(s.goalT * 8)) * (1 - s.goalT / JUBEL)})`; for (const d of [-8, 76]) { c.beginPath(); c.arc(d, -122, 12, 0, TAU); c.fill(); } }
  c.restore();
}
const ente = () => layer("s3-ente", -30, -34, 34, 24, b => { shape(b, q => { q.moveTo(-26, -4); q.quadraticCurveTo(-18, -2, -10, -6); q.lineTo(16, -4); q.quadraticCurveTo(26, 18, 0, 19); q.quadraticCurveTo(-26, 18, -26, -4); q.closePath(); }, "#ffd93b", INK, 4); shape(b, ell(8, -15, 14), "#ffe45c", INK, 4); shape(b, poly([[20, -17], [32, -11], [19, -8]]), "#ff8a2e", INK, 3); b.fillStyle = INK; b.beginPath(); b.arc(11, -18, 3, 0, TAU); b.fill(); });
/** Putzeimer: das Wasser schwebt als wabernde Kugel heraus, die Ente reist darin mit */
function eimer(c, z, t, g = 9) {
  const hops = g < 2.4 ? Math.abs(Math.sin(g * 5.2)) * 74 * (1 - g / 2.4) : 0;
  const x = M + 226, k = z.k, y = 306 - 26 * k + Math.sin(t * 1.6) * 5 * k, r = 0.42 * k + Math.sin(t * 1.3) * 0.08 * k;
  c.fillStyle = `rgba(2,16,32,${0.45 - 0.25 * k})`; c.beginPath(); c.ellipse(x, 309, 46, 7, 0, 0, TAU); c.fill();
  if (k < 0.15) { c.save(); c.translate(x + 2, 236 + Math.sin(t * 2) * 2 - hops); c.rotate(Math.sin(t * 1.7) * 0.08 - hops * 0.006); blit(c, ente()); c.restore(); }
  c.save(); c.translate(x, y); c.rotate(r); blit(c, layer("s3-eimer", -56, -92, 56, 10, b => {
    b.strokeStyle = INK; b.lineWidth = 9; b.beginPath(); b.arc(0, -56, 43, Math.PI * 1.06, -Math.PI * 0.06, true); b.stroke(); b.strokeStyle = "#a9d3cf"; b.lineWidth = 3.5; b.stroke();
    shape(b, poly([[-44, -58], [44, -58], [33, 0], [-33, 0]]), linX(b, -44, 44, [[0, "#ffd58a"], [0.3, "#49c0ba"], [1, "#1f8a90"]]), INK, 5); shape(b, box(-50, -66, 100, 13, 6), "#7bd8d0", INK, 4.5); b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-26, -48, 8, 38);
  })); if (k < 0.15) { c.fillStyle = "#fff"; c.strokeStyle = INK; for (const [dx, q] of [[-34, 11], [-18, 14], [22, 12], [38, 9]]) { shape(c, ell(dx, -68, q), "#f2fffd", INK, 3.5); } } c.restore();
  if (k >= 0.15) { // Wasserkugel
    const bx = x + 10, by = 236 - 128 * k + Math.sin(t * 1.4) * 9, R = 46 * smooth(k * 1.1), p = q => { for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, d = R * (1 + 0.07 * Math.sin(a * 2 + t * 3) + 0.05 * Math.sin(a * 3 - t * 4)); if (i) q.lineTo(bx + Math.cos(a) * d, by + Math.sin(a) * d); else q.moveTo(bx + d, by); } q.closePath(); };
    shape(c, p, "rgba(92,214,232,.62)", INK, 4.5); c.save(); c.translate(bx + 2, by + 6); c.rotate(t * 0.7); blit(c, ente()); c.restore(); c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.arc(bx, by, R * 0.74, -2.7, -1.9); c.stroke();
    for (const [i, q] of [[0, 9], [1, 6], [2, 12]]) { const a = t * 0.8 + i * 2.1; shape(c, ell(bx + Math.cos(a) * (R + 26), by + Math.sin(a) * (R + 16), q), "rgba(150,236,244,.8)", INK, 3.5); }
  }
}
/** Loses Zeug, das ohne Schwerkraft aus dem Werkzeugkasten steigt */
function kram(c, z, t) {
  const x = M - 806, k = z.k;
  c.save(); c.translate(x, 306); blit(c, layer("s3-kasten", -62, -76, 62, 10, b => { shape(b, box(-18, -74, 36, 26, 8), null, INK, 11); shape(b, box(-18, -74, 36, 26, 8), null, "#a9d3cf", 5); shape(b, box(-54, -52, 108, 52, 7), "#ee4f9f", INK, 5); shape(b, box(-58, -56, 116, 18, 6), "#ff83bd", INK, 4.5); shape(b, box(-11, -44, 22, 16, 4), "#ffc95c", INK, 4); })); c.restore();
  if (k <= 0) return;
  const D = [
    ["schluessel", -790, 150, 1.0, b => { shape(b, q => { q.moveTo(-8, -8); q.lineTo(-8, 34); q.arc(0, 34, 8, Math.PI, 0, true); q.lineTo(8, -8); q.lineTo(19, -22); q.lineTo(17, -40); q.lineTo(7, -30); q.lineTo(-7, -30); q.lineTo(-17, -40); q.lineTo(-19, -22); q.closePath(); }, "#d8ebe8", INK, 4.5); }],
    ["mutter", -724, 226, -1.4, b => { shape(b, q => { for (let i = 0; i < 6; i++) q[i ? "lineTo" : "moveTo"](Math.cos(i / 6 * TAU) * 21, Math.sin(i / 6 * TAU) * 21); q.closePath(); }, "#ffc95c", INK, 4.5); shape(b, ell(0, 0, 8), "#0f2445", INK, 3); }],
    ["socke", 770, 176, 0.7, b => { shape(b, q => { q.moveTo(-14, -40); q.lineTo(12, -40); q.lineTo(12, 4); q.quadraticCurveTo(34, 10, 34, 24); q.quadraticCurveTo(32, 36, 16, 35); q.lineTo(-4, 32); q.quadraticCurveTo(-18, 26, -15, 8); q.closePath(); }, "#fff1d6", INK, 4.5); b.fillStyle = "#ee4f9f"; b.fillRect(-12, -32, 22, 8); b.fillRect(-12, -16, 22, 8); shape(b, ell(26, 24, 8, 10), "#49c0ba", INK, 3.5); }],
    ["tasse", 152, 62, -0.8, b => { shape(b, ell(22, 2, 12), null, INK, 12); shape(b, ell(22, 2, 12), null, "#ffc95c", 5); shape(b, box(-20, -22, 40, 46, 9), "#ffc95c", INK, 4.5); b.fillStyle = "#ee4f9f"; b.beginPath(); star(0, 2, 11, 5)(b); b.fill(); }],
  ];
  D.forEach(([n, dx, y, v, draw], i) => { const y0 = n === "tasse" ? 230 : 280, yy = mix(y0, y, k) + Math.sin(t * 1.4 + i * 1.9) * 12 * k; c.save(); c.globalAlpha = clamp(k * 4, 0, 1); c.translate(M + dx + Math.sin(t * 0.8 + i) * 12, yy); c.rotate(Math.sin(t * 0.7 * v + i) * 0.9); blit(c, layer("s3-" + n, -44, -50, 48, 50, draw)); c.restore(); });
}

// ---------- Hindernisse ----------
/** Frachtkiste: steht als Block; ohne Schwerkraft schwebt sie hoch und ist dort Prellkissen nur für den Ball */
export function kisteAt(o, z, t) { const k = z.k; return { y: o.cy - (o.cy - 30 - o.up) * k + Math.sin(t * 1.5 + o.sign) * 7 * k, rot: o.sign * (0.12 + Math.sin(t * 1.1) * 0.08) * k }; }
function kiste(c, o, q, t, el, s) {
  const z = nullAt(o.takt, el), a = kisteAt(o, z, s.calm ? 2 : t), h = o.h, w = o.w, b1 = blink(z, t, s.calm);
  c.fillStyle = `rgba(2,16,32,${0.45 - 0.2 * z.k})`; c.beginPath(); c.ellipse(q.x, G + 2, w * (0.62 - 0.12 * z.k), 8, 0, 0, TAU); c.fill();
  if (z.k > 0.05) { c.setLineDash([7, 12]); c.strokeStyle = `rgba(255,170,226,${0.75 * z.k})`; c.lineWidth = 4; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(q.x + d * w * 0.36, G - 8); c.lineTo(q.x + d * w * 0.36, a.y + h + 12); } c.stroke(); c.setLineDash([]); }
  c.save(); c.translate(q.x, a.y + h / 2); c.rotate(a.rot); blit(c, layer("s3-kiste" + w, -w / 2 - 8, -h / 2 - 8, w / 2 + 8, h / 2 + 8, b => {
    shape(b, box(-w / 2, -h / 2, w, h, 9), lin(b, -h / 2, h / 2, [[0, "#ffd77e"], [1, "#e08f38"]]), INK, 5); shape(b, box(-w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 6), "#b7622a", INK, 3.5);
    for (const d of [-1, 1]) for (const e of [-1, 1]) shape(b, box(d * (w / 2 - 9) - 10, e * (h / 2 - 9) - 10, 20, 20, 5), "#fff1d6", INK, 3.5); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(-w / 2 + 16, -h / 2 + 4, w - 32, 4);
  })); c.fillStyle = z.on ? "#ff9adb" : z.warn > 0 && b1 > 0.5 ? "#fff6cf" : "#ffd977"; c.beginPath(); pfeil(16, z.on ? -1 : 1)(c); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore();
}
/** Putzdrohne: runder Bumper mit Bürstenkranz und einem Auge */
function putzdrohne(c, o, q, t, s) {
  const hit = clamp(1 - (t - (o.hitT ?? -9)) / 0.35, 0, 1), k = o.r / 30 * (1 + hit * 0.16); c.save(); c.translate(q.x, q.y); c.scale(k, k);
  c.save(); c.rotate(s.calm ? 0 : t * 1.6); blit(c, layer("s3-buerste", -46, -46, 46, 46, b => { for (let i = 0; i < 14; i++) { b.save(); b.rotate(i / 14 * TAU); shape(b, box(24, -6, 15, 12, 4), i % 2 ? "#ffc95c" : "#fff1d6", INK, 3.5); b.restore(); } })); c.restore();
  blit(c, layer("s3-drohne", -34, -34, 34, 34, b => { shape(b, ell(0, 0, 28), lin(b, -28, 28, [[0, "#ff8cc6"], [1, "#d0357f"]]), INK, 5); shape(b, ell(0, 1, 17), "#0f2445", INK, 4); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-13, -18, 8, 4, -0.7, 0, TAU); b.fill(); }));
  c.fillStyle = "#7ff0e2"; c.beginPath(); if (hit > 0) { c.lineWidth = 5; c.strokeStyle = "#7ff0e2"; c.moveTo(-8, 4); c.lineTo(0, -5); c.lineTo(8, 4); c.stroke(); } else { c.arc(clamp((M - q.x) / 60, -1, 1) * 5, 3, 8, 0, TAU); c.fill(); } c.restore();
}

// ---------- Szenen ----------
const schwebe = { a: { x: 520, y: 430, onG: false }, b: { x: 1290, y: 360, onG: false }, ball: { x: 905, y: 330, vx: 260, vy: -40 } };
export const szenen = {
  ruhe: { t: 3 },
  ansage: { t: 7.0 },
  griff: { t: 6.3 },
  aktion: { t: 9.6, ...schwebe },
  ende: { t: 11.0, ...schwebe },
  landung: { t: 11.35 },
  tor: { t: 4, tor: 0, vor: 40, ball: { x: 1690, y: 560, vx: 0, vy: 0 } },
  layout2: { t: 3, layout: 1 },
  "layout2-aktion": { t: 9.8, layout: 1, ...schwebe },
  layout3: { t: 3, layout: 2 },
  "layout3-aktion": { t: 5.6, layout: 2, ...schwebe },
  schnell: { t: 9.6, grafik: "low", ...schwebe },
  "klein-ruhe": { t: 3 },
  "klein-ansage": { t: 7.0 },
  "klein-aktion": { t: 9.6, ...schwebe },
  "lauf": { t: 7.6, lauf: true, vor: 40, folge: [6, 36], a: { x: 600 }, b: { x: 1180 }, ball: { x: 860, y: 520, vx: 160, vy: 0 } },
};
