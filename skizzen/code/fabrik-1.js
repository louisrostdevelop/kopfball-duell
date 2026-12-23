// Süßigkeitenfabrik 1: „Die Blubbermaschine“. Eine Kaugummimaschine mit Gesicht pustet Blasen übers Feld.
// Dicke Backen = gleich kommt eine Blase. Fliegt der Ball hinein, klebt er, das Gummi dehnt sich, dann ploppt es.
import { W, G, BR, HR } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, tile } from "/js/ui/render/layers.js";

const FT = 330, L = "#4a1545", F = "#9a4a78", JUBEL = 3.4;
let letzterBall = null; // Ort im gezeigten Stand (view.b), auch in der Wiederholung
let M = W / 2; const frisch = () => { M = W / 2; };
const VY = G - (G - FT) / 0.18, kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const P = { tk: "#22b8b5", tkh: "#6fe6d8", tkd: "#0f7d8c", pink: "#ff6fae", pinkh: "#ffb0d2", pinkd: "#d93a86", creme: "#fff1d8", cremed: "#f2cfa8", gold: "#ffc63f", beere: "#a93a78" };
const KUGEL = ["#ff5f9e", "#2cc9c2", "#ffc63f", "#fff1d8", "#ff8a5c", "#a274e8"];
const punkt = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const strich = (c, pfad, cols) => { c.lineCap = c.lineJoin = "round"; for (const [w, col] of cols) { c.beginPath(); pfad(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };

// ================= Spielregel (nur Spielzeit und Spielzustand) =================
const HALT = 0.9, PADHALT = 0.6, WACHS = 1.4;
/** Auslenkung des klebenden Balls 0..1: zieht das Gummi lang, schnellt zurück und schwingt kurz über */
const zug = e => (e < 0.66 ? Math.sin(Math.PI * Math.min(1, e / 0.66) ** 0.8) : -0.22 * Math.sin((e - 0.66) / 0.24 * Math.PI));
/** Blase im Takt: 0 bis ph nichts, dann 1,4 s Aufblasen (harmlos), auf s scharf, 0,6 s einziehen */
export function blase(o, el) {
  const n = Math.floor(el / o.per), p = el - n * o.per, a = p - o.ph, weg = o.popN === n && !o.fang;
  if (weg || a < 0) return { n, k: 0, warn: false, scharf: false };
  if (o.fang) return { n, k: 1, warn: false, scharf: false };
  if (a < WACHS) return { n, k: a / WACHS, warn: true, scharf: false };
  if (a < WACHS + o.auf) return { n, k: 1, warn: false, scharf: true };
  return { n, k: 1 - clamp((a - WACHS - o.auf) / 0.6, 0, 1), warn: false, scharf: false, ein: true };
}
/** Förderband: v = Tempo jetzt (mit Vorzeichen), weg = zurückgelegte Strecke, warn = dreht gleich */
export function band(o, el) {
  if (!o.per) return { v: o.v, weg: o.v * el, warn: false };
  const n = Math.floor(el / o.per), p = el - n * o.per, A = 0.6, d = n % 2 ? -1 : 1, e = o.per - p;
  const k = clamp(Math.min(p, e) / A, 0, 1), ganz = o.per - A;
  const s = p < A ? p * p / 2 / A : e < A ? ganz - e * e / 2 / A : p - A / 2;
  return { v: o.v * d * k, weg: o.v * (n % 2 ? ganz - s : s), warn: e < 1.4, d };
}
export function schritt(st, dt) {
  const b = st.b, el = (st.el || 0) + dt; frisch();
  for (const o of st.obs) {
    if (o.t === "band" || o.t === "hoch") {
      const { v } = band(o, el), oben = o.t === "hoch" ? o.y : G, drauf = x => Math.abs(x - o.x) < o.w / 2;
      if (o.t === "hoch" && drauf(b.x) && b.vy > 0 && b.y + BR > oben && b.y < oben + 14) { b.y = oben - BR; b.vy = -b.vy * 0.35; if (Math.abs(b.vy) < 60) b.vy = 0; }
      if (drauf(b.x) && Math.abs(b.y + BR - oben) < 6) b.vx += clamp(v - b.vx, -900 * dt, 900 * dt);
      if (o.t === "band") for (const p of st.p) if (drauf(p.x) && p.y > 580) p.x += v * dt;
      continue;
    }
    const pad = o.t === "pad"; if (o.t !== "gum" && !pad) continue;
    const g = pad ? { n: 0, scharf: el - (o.popT ?? -9) > 3 } : blase(o, el), cy = pad ? o.y - BR + 10 : o.y;
    if (!o.fang && g.scharf) {
      const v = Math.hypot(b.vx, b.vy), dx = b.x - o.x, dy = b.y - cy, drin = pad ? Math.abs(dx) < o.w / 2 && b.vy > 0 && b.y + BR > o.y - 6 && b.y < o.y : Math.hypot(dx, dy) < o.r + 4;
      if (drin) o.fang = { t0: el, dx, dy, ux: b.vx / (v || 1), uy: b.vy / (v || 1), vx: b.vx, A: pad ? 60 : clamp(80 + v * 0.11, 100, 175) };
    }
    if (!o.fang) continue;
    const f = o.fang, e = el - f.t0, halt = pad ? PADHALT : HALT, nah = st.p.map(p => e > 0.12 && Math.hypot(p.x - b.x, p.y - b.y) < HR + BR + 4), wer = nah[0] === nah[1] ? -1 : nah[0] ? 0 : 1;   // beide zugleich: keiner bekommt den Vorteil
    if (e >= halt || nah[0] || nah[1]) { o.fang = null; o.popN = g.n; o.popT = el; o.px = b.x; o.py = b.y; b.vy = pad ? -940 : -600; b.vx = wer >= 0 ? (wer ? -1 : 1) * 520 : clamp(f.vx * 0.3, -150, 150); continue; }
    const s = zug(e) * f.A, r = Math.exp(-7 * e);
    b.x = o.x + f.dx * r + (pad ? f.ux * s * 0.3 : f.ux * s); b.y = cy + (pad ? 14 * Math.sin(Math.min(1, e * 5) * 1.57) : f.dy * r + f.uy * s); b.vx = b.vy = 0; if (!pad) b.y = clamp(b.y, 262, G - BR);
  }
}
const SX = (W - 224 - 240) / (1520 - 224 - 240);
const paar = (dx, f) => [1, -1].map(d => ({ ...f(d), x: M + d * dx * SX, cx: M + d * dx * SX, sign: d }));
export function make(i) {
  frisch(); const gum = { t: "gum", r: 76, w: 152, h: 152, per: 9, auf: 4.4 };
  return [
    // 1 Große Blase: Band beidseits, dreht alle 8 s; Blase in der Mitte
    [...paar(270, d => ({ t: "band", y: G, cy: G, w: 300, h: 0, v: -d * 120, per: 8 })), { ...gum, x: M, cx: M, y: 356, cy: 356, ph: 2.6, mund: 1 }],
    // 2 Trompeten: zwei kleine Blasen an den Seiten, ein langes Band drängt alle in die Mitte
    [...paar(140, d => ({ t: "band", y: G, cy: G, w: 344, h: 0, v: -d * 95, per: 0 })), ...paar(285, d => ({ ...gum, r: 58, w: 116, h: 116, per: 7, auf: 3, y: 330, cy: 330, ph: 2 }))],
    // 3 Hochbahn: Bänder oben tragen den Ball zur Mitte, dort wartet die Kaugummipresse
    [...paar(355, d => ({ t: "hoch", y: 290, cy: 290, w: 250, h: 32, v: -d * 150, per: 0 })), { t: "pad", x: M, cx: M, y: 572, cy: 572, w: 170, h: G - 572, block: true }],
  ][i];
}

// ================= Kulisse =================
export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch(); const w = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#6a2a74"], [0.22, "#b94a8c"], [0.5, "#f58f9f"], [0.78, "#ffc3a4"], [1, "#ffe0b8"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
    // Wandfliesen, nur zart
    b.strokeStyle = "rgba(120,30,100,.13)"; b.lineWidth = 3; for (let i = 0, y = 300; y > R.y0; y -= 46, i++) { b.beginPath(); b.moveTo(R.x0, y); b.lineTo(R.x1, y); for (let x = R.x0 - (R.x0 % 92) + (i % 2) * 46; x < R.x1; x += 92) { b.moveTo(x, y); b.lineTo(x, y - 46); } b.stroke(); }
    fenster(b);
    // Lichtbahn aus dem Fenster auf die Wand
    b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, 30, 760, "255,190,150", 0.42); b.restore();
    for (const d of [-1, 1]) { stuetze(b, M + d * 470, R.y0); silo(b, M + d * 790, d); }
    for (const x of [R.x0 + 30, R.x1 - 30]) if (R.x1 - M > 960) stuetze(b, x, R.y0);
    for (const d of [-1, 1]) lampe(b, M + d * 690, R.y0);
    b.fillStyle = lin(b, R.y0, R.y0 + 200, [[0, "rgba(70,14,80,.5)"], [1, "rgba(70,14,80,0)"]]); b.fillRect(R.x0, R.y0, w, 200);
    boden(b, R, { pitch, fieldLines, front });
  },
  mid(c, s) { kulisse(c, s, false); },
  lite(c, s) { kulisse(c, s, true); },
  obs(c, o, q, t, el, s) {
    if (o.t === "band") { bandBoden(c, o, el); return true; }
    if (o.t === "hoch") { bandHoch(c, o, q, el); return true; }
    if (o.t === "pad") { presse(c, o, el, t); return true; }
    if (o.t === "gum") { gummi(c, o, el, t, s.calm); return true; }
    return false;
  },
  air(c, s) { // Puderzucker im Licht
    const t = s.calm ? 2 : s.t; for (let i = 0; i < 24; i++) { const x = ((i * 0.618) % 1) * W + Math.sin(t * 0.5 + i * 1.9) * 30, y = -160 + ((i * 0.377 + t * 0.014) % 1) * 620; punkt(c, x, y, 1.8 + (i % 3), `rgba(255,248,226,${0.45 + 0.35 * Math.sin(t + i)})`); }
  },
});

function kulisse(c, s, sparsam) {
  frisch(); letzterBall = s.view && s.view.b; const t = s.calm ? 2 : s.t, el = s.el || 0, g = s.calm ? 9 : s.goalT, obs = (s.st && s.st.obs) || [], still = s.still;
  if (still && !s.st) { for (const d of [-1, 1]) rohrkugeln(c, d, t); return; }   // ruhender Grund der sparsamen Fassung: Bewegtes kommt je Bild dazu
  const bd = obs.find(o => o.t === "band" || o.t === "hoch"), weg = bd ? band(bd, el).weg * (bd.sign || 1) : t * 60;
  if (!sparsam && !still) for (const d of [-1, 1]) wolken(c, d, t, g);
  for (const d of [-1, 1]) { // Zahnräder laufen mit den Bändern im Spiel
    rad(c, M + d * 590, 116, 108, 14, d * weg / 108, P.tk, P.tkh, P.gold); rad(c, M + d * 694, -8, 62, 8, -d * weg / 62 + 0.2, P.creme, "#fffaf0", P.pink);
  }
  if (!sparsam) for (const d of [-1, 1]) rohrkugeln(c, d, t);
  laufband(c, s, t, g);
  maschine(c, s, t, el, g, obs, sparsam);
}

function fenster(b) {
  const x = M, y = 4, r = 402;
  b.save(); b.beginPath(); b.rect(x - 500, -600, 1000, 600 + FT); b.clip();
  shape(b, ell(x, y, r + 24), lin(b, y - r, FT, [[0, "#ffe9c4"], [1, "#f0a985"]]), F, 7);
  inside(b, ell(x, y, r), () => {
    b.fillStyle = lin(b, y - r, FT, [[0, "#3fc3cf"], [0.42, "#86dfd6"], [0.75, "#ffe9b0"], [1, "#ffd18f"]]); b.fillRect(x - r, y - r, r * 2, r * 2);
    glow(b, x, 60, 330, "255,246,190", 0.7);
    // Strahlen
    b.fillStyle = "rgba(255,250,214,.26)"; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + 0.1; b.beginPath(); b.moveTo(x, 90); b.lineTo(x + Math.cos(a) * 620, 90 + Math.sin(a) * 620); b.lineTo(x + Math.cos(a + 0.2) * 620, 90 + Math.sin(a + 0.2) * 620); b.fill(); }
    // Hügel aus Eiscreme mit Lollibäumen
    for (const [hx, hy, hr, col] of [[-330, 320, 190, "#ff9fc4"], [330, 330, 210, "#ff9fc4"], [-250, 392, 190, "#69d6b8"], [270, 396, 190, "#69d6b8"]]) { b.fillStyle = col; b.beginPath(); b.ellipse(x + hx, hy, hr, hr * 0.8, 0, 0, TAU); b.fill(); }
    for (const [lx, ly, lr, col] of [[-322, 110, 32, P.pink], [-262, 190, 22, P.gold], [300, 120, 32, P.gold], [352, 190, 20, P.pink]]) { b.strokeStyle = "#fff8ea"; b.lineWidth = 8; b.beginPath(); b.moveTo(x + lx, ly); b.lineTo(x + lx, ly + 120); b.stroke(); punkt(b, x + lx, ly, lr, col); b.strokeStyle = "rgba(255,255,255,.8)"; b.lineWidth = 5; b.beginPath(); for (let a = 0; a < 11; a += 0.3) b.lineTo(x + lx + Math.cos(a) * a * lr / 13, ly + Math.sin(a) * a * lr / 13); b.stroke(); }
  });
  strich(b, c => { for (const a of [-2.55, -2.05, -1.1, -0.6]) { c.moveTo(x + Math.cos(a) * 150, y + Math.sin(a) * 150); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.moveTo(x - r, y + 70); c.lineTo(x + r, y + 70); }, [[17, F], [7, "#ffe9c4"]]);
  for (const [cx, cy, z] of [[-300, -40, 1], [290, -90, 1.15], [-190, -230, 0.8]]) { b.fillStyle = "rgba(255,250,240,.92)"; for (const [dx, dy, q] of [[-34, 6, 20], [0, -6, 28], [34, 6, 20], [14, 10, 20], [-14, 10, 20]]) { b.beginPath(); b.arc(x + cx + dx * z, y + cy + dy * z, q * z, 0, TAU); b.fill(); } }
  shape(b, ell(x, y, r), null, F, 5);
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; punkt(b, x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12), 4.5, k % 2 ? P.pinkd : "#fffaf0"); }
  b.restore();
}
function lampe(b, x, y0) {
  const y = -196; b.save(); b.globalCompositeOperation = "lighter"; b.fillStyle = lin(b, y, 260, [[0, "rgba(255,214,130,.3)"], [1, "rgba(255,214,130,0)"]]); b.beginPath(); b.moveTo(x - 44, y); b.lineTo(x + 44, y); b.lineTo(x + 210, 260); b.lineTo(x - 210, 260); b.fill(); glow(b, x, y + 6, 120, "255,224,150", 0.8); b.restore();
  strich(b, c => { c.moveTo(x, y0 - 20); c.lineTo(x, y - 48); }, [[9, L]]); shape(b, ell(x, y + 4, 22), "#fff6c8", L, 5);
  shape(b, c => { c.moveTo(x - 62, y + 2); c.quadraticCurveTo(x - 54, y - 52, x, y - 54); c.quadraticCurveTo(x + 54, y - 52, x + 62, y + 2); c.closePath(); }, lin(b, y - 54, y, [[0, P.tkh], [1, P.tkd]]), L, 6);
}
function stuetze(b, x, y0) {
  shape(b, box(x - 20, y0 - 20, 40, FT - y0 + 10, 4), linX(b, x - 20, x + 20, [[0, "#ffd9c0"], [0.4, "#fff1d8"], [1, "#d9789c"]]), F, 5);
  inside(b, box(x - 17, y0, 34, FT - y0, 2), () => { b.fillStyle = "rgba(233,72,142,.75)"; for (let y = y0 - 40; y < FT; y += 56) { b.beginPath(); b.moveTo(x - 20, y + 30); b.lineTo(x + 20, y); b.lineTo(x + 20, y + 26); b.lineTo(x - 20, y + 56); b.fill(); } b.fillStyle = "rgba(90,20,80,.16)"; b.fillRect(x + 6, y0, 14, FT - y0); });
}
function silo(b, x, d) { // Bonbonglas, randvoll
  const y0 = -30, w = 160, h = 320;
  shape(b, box(x - w / 2, y0, w, h, 34), "#c9f3ee", F, 6);
  inside(b, box(x - w / 2 + 3, y0 + 3, w - 6, h - 6, 31), () => { const r = rng(d > 0 ? 12 : 45); for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const xx = x - 76 + i * 31 + (j % 2) * 15, yy = y0 + h - 16 - j * 28 + r(-3, 3), col = KUGEL[Math.floor(r(0, 6))]; shape(b, ell(xx, yy, 18), col, F, 3.5); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(xx - 6, yy - 7, 5, 3.5, -0.6, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(x - w / 2 + 14, y0, 14, h); b.fillStyle = "rgba(120,20,90,.2)"; b.fillRect(x + w / 2 - 34, y0, 34, h); });
  shape(b, box(x - w / 2 - 10, y0 - 34, w + 20, 40, 12), lin(b, y0 - 34, y0 + 6, [[0, P.pinkh], [1, P.pinkd]]), F, 6); shape(b, ell(x, y0 - 46, 17), P.gold, F, 5);
}
const zahn = (R, n) => c => { for (let k = 0; k < n; k++) { const a = k / n * TAU, s = TAU / n; for (const [u, r] of [[-0.3, R * 0.83], [-0.19, R], [0.19, R], [0.3, R * 0.83]]) c.lineTo(Math.cos(a + u * s) * r, Math.sin(a + u * s) * r); } c.closePath(); };
function rad(c, x, y, r, n, a, col, hell, nabe) {
  const l = layer("fab1-rad" + r, -r - 6, -r - 6, r + 6, r + 6, b => { shape(b, zahn(r, n), lin(b, -r, r, [[0, hell], [1, col]]), F, 6); shape(b, ell(0, 0, r * 0.6), shade(col, -0.22), F, 4); for (let k = 0; k < 5; k++) { b.save(); b.rotate(k / 5 * TAU); shape(b, box(-r * 0.09, -r * 0.62, r * 0.18, r * 0.62, 4), col, F, 4); b.restore(); } b.beginPath(); b.arc(0, 0, r * 0.6, 0, TAU); b.lineWidth = 4; b.strokeStyle = F; b.stroke(); shape(b, ell(0, 0, r * 0.24), nabe, F, 5); shape(b, star(0, 0, r * 0.06, r * 0.14, 5), "#fffaf0", null); });
  c.save(); c.translate(x, y); c.rotate(a); blit(c, l); c.restore();
}
/** Glasrohr zur Kuppel: Weg bei u 0..1 (außen → Kuppel) */
const rohr = (d, u) => { const X = [960, 520, 330, 118], Y = [-92, -104, -190, -120], v = 1 - u, z = (a) => v * v * v * a[0] + 3 * v * v * u * a[1] + 3 * v * u * u * a[2] + u * u * u * a[3]; return [M + d * z(X), z(Y)]; };
function rohrkugeln(c, d, t) {
  const pf = q => { q.moveTo(...rohr(d, 0)); q.bezierCurveTo(M + d * 520, -104, M + d * 330, -190, M + d * 118, -120); };
  const xs = [M + d * 100, M + d * 965];
  blit(c, layer("fab1-rohr" + d, Math.min(...xs), -190, Math.max(...xs), -40, b => strich(b, pf, [[55, F], [46, "#a9e6e0"], [32, "#d8f7ee"]])));
  for (let k = 0; k < 9; k++) { const u = (t * 0.07 + k / 9) % 1, [x, y] = rohr(d, u); blit(c, kugel(k % 6), x, y + 3); }
  c.beginPath(); pf(c); c.save(); c.translate(0, -13); c.lineWidth = 6; c.strokeStyle = "rgba(255,255,255,.75)"; c.stroke(); c.restore();
  for (const u of [0.22, 0.62]) { const [x, y] = rohr(d, u), [x2, y2] = rohr(d, u + 0.01); c.save(); c.translate(x, y); c.rotate(Math.atan2(y2 - y, x2 - x)); blit(c, layer("fab1-schelle", -14, -36, 14, 36, b => shape(b, box(-9, -31, 18, 62, 5), P.gold, F, 5))); c.restore(); }
}
const kugel = i => layer("fab1-kugel" + i, -22, -22, 22, 22, b => { shape(b, ell(0, 0, 17), KUGEL[i], L, 4); b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(-6, -7, 5, 3.4, -0.6, 0, TAU); b.fill(); });

function wolken(c, d, t, g) { // Zuckerwatte aus den Schornsteinen
  const mehr = g < JUBEL ? 1.35 : 1, l = layer("fab1-watte", -60, -46, 60, 46, b => { for (const [col, dy] of [["#ff9cc6", 0], ["#ffd3e4", -6]]) { b.fillStyle = col; for (const [x, y, r] of [[-28, 8, 22], [28, 8, 22], [0, 8, 28], [-12, -10, 24], [16, -9, 20]]) { b.beginPath(); b.arc(x, y + dy, r - (dy ? 6 : 0), 0, TAU); b.fill(); } } });
  for (let k = 0; k < 4; k++) { const u = (t * 0.2 + k / 4 + (d > 0 ? 0.12 : 0)) % 1, z = (0.35 + u * 0.95) * mehr; c.save(); c.globalAlpha = 0.95 * Math.min(1, (1 - u) * 2.2, u * 9); c.translate(M + d * (222 + u * 90) + Math.sin(u * 7 + k) * 8, -92 - u * 190); c.scale(z, z); blit(c, l); c.restore(); }
}

// ---------- Laufband hinten: Süßes und Gummibären mit Helm ----------
function laufband(c, s, t, g) {
  const y = 284, off = t * 34, x0 = s.x0, x1 = s.x1;
  // Körper des Bands
  tile(c, layer("fab1-lauf", 0, y - 4, 240, FT + 6, b => { b.fillStyle = "#8c2c6b"; b.fillRect(0, y + 28, 240, 40); shape(b, box(-20, y, 280, 32, 0), lin(b, y, y + 32, [[0, P.tkh], [0.3, P.tk], [1, P.tkd]]), L, 5); for (let x = 30; x < 240; x += 60) { shape(b, ell(x, y + 18, 10), P.creme, L, 4); punkt(b, x, y + 18, 3, L); } for (const x of [60, 180]) shape(b, box(x - 8, y + 32, 16, 18, 2), P.cremed, L, 4); }), 0, x0, x1);
  c.fillStyle = L; for (const d of [-1, 1]) for (let x = 200 + (off % 30); x < x1 - M; x += 30) c.fillRect(M + d * x - 2, y - 1, 4, 8);
  for (const d of [-1, 1]) for (let k = 0; k < 8; k++) {
    const lauf = (off + k * 122 + (d > 0 ? 40 : 0)) % 976, x = 170 + lauf; if (M + d * x < x0 - 60 || M + d * x > x1 + 60) continue;
    const art = (k * (d > 0 ? 1 : 5) + (d > 0 ? 0 : 1)) % 6, baer = art === 0 || art === 3, sp = g < JUBEL ? Math.abs(Math.sin(g * 6 + k)) * (baer ? 52 : 14) * (1 - g / JUBEL) : baer ? Math.abs(Math.sin(t * 3 + k)) * 4 : 0;
    c.save(); c.translate(M + d * x, y - 1 - sp); blit(c, ware(art + (baer && k % 2 ? 6 : 0))); c.restore();
  }
}
const ware = i => layer("fab1-ware" + i, -52, -104, 52, 6, b => {
  const gl = (x, y, r = 5) => { b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(x, y, r, r * 0.6, -0.6, 0, TAU); b.fill(); };
  if (i % 3 === 0) { // Gummibär mit Schutzhelm
    const col = i === 0 ? "#ff5f6f" : i === 3 ? "#ffa02e" : i === 6 ? "#58c94f" : "#a274e8", h = shade(col, 0.35);
    for (const d of [-1, 1]) { shape(b, ell(d * 13, -9, 13, 11), col, L, 4); shape(b, ell(d * 23, -36, 9, 13, d * -0.5), col, L, 4); }
    shape(b, ell(0, -28, 22, 24), col, L, 4.5); b.fillStyle = h; b.beginPath(); b.ellipse(0, -26, 12, 14, 0, 0, TAU); b.fill();
    for (const d of [-1, 1]) shape(b, ell(d * 17, -72, 9), col, L, 4); shape(b, ell(0, -60, 23, 20), col, L, 4.5); b.fillStyle = h; b.beginPath(); b.ellipse(0, -53, 10, 7, 0, 0, TAU); b.fill();
    for (const d of [-1, 1]) punkt(b, d * 9, -61, 3.6, L); punkt(b, 0, -56, 3, L); shape(b, c => { c.moveTo(-23, -71); c.quadraticCurveTo(-20, -93, 0, -93); c.quadraticCurveTo(20, -93, 23, -71); c.closePath(); }, "#ffd54a", L, 4); shape(b, box(-28, -74, 56, 8, 4), "#ffc020", L, 4); gl(-8, -85);
  } else if (i === 1) { bonbon(b, 0, -26, 25, P.pink); } else if (i === 4) { // Donut
    shape(b, ell(0, -34, 34), "#e8a35e", L, 5); shape(b, ell(0, -35, 28), P.pinkh, null); shape(b, ell(0, -34, 11), "#8c2c6b", L, 4.5); const r = rng(8); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; b.save(); b.translate(Math.cos(a) * 20, -35 + Math.sin(a) * 20); b.rotate(r(0, 3)); b.fillStyle = KUGEL[(k * 2 + 1) % 6]; b.fillRect(-5, -2, 10, 4); b.restore(); } gl(-16, -56);
  } else if (i === 2) { // Lolli im Ständer
    shape(b, box(-4, -52, 8, 52, 3), "#fffaf0", L, 4); shape(b, box(-20, -12, 40, 12, 5), P.gold, L, 4); shape(b, ell(0, -70, 29), "#fff1d8", L, 5); inside(b, ell(0, -70, 27), () => { b.fillStyle = "#24b9b5"; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; b.beginPath(); b.moveTo(0, -70); b.quadraticCurveTo(Math.cos(a) * 20, -70 + Math.sin(a) * 20, Math.cos(a + 0.6) * 32, -70 + Math.sin(a + 0.6) * 32); b.lineTo(Math.cos(a + 1.1) * 32, -70 + Math.sin(a + 1.1) * 32); b.quadraticCurveTo(Math.cos(a + 0.5) * 20, -70 + Math.sin(a + 0.5) * 20, 0, -70); b.fill(); } }); gl(-12, -84, 6);
  } else { // Törtchen
    shape(b, poly([[-28, -32], [28, -32], [20, 0], [-20, 0]]), P.tkh, L, 4.5); b.strokeStyle = P.tkd; b.lineWidth = 3; for (const x of [-14, 0, 14]) { b.beginPath(); b.moveTo(x * 1.2, -29); b.lineTo(x, -3); b.stroke(); }
    shape(b, c => { c.moveTo(-32, -32); c.bezierCurveTo(-42, -52, -22, -56, -22, -56); c.bezierCurveTo(-22, -76, 22, -76, 22, -56); c.bezierCurveTo(42, -52, 34, -32, 32, -32); c.closePath(); }, "#fff1d8", L, 4.5); shape(b, ell(0, -78, 9), "#ff4f6d", L, 4); gl(-12, -60);
  }
});
function bonbon(b, x, y, r, col) {
  for (const d of [-1, 1]) shape(b, poly([[x + d * r * 0.8, y], [x + d * r * 1.85, y - r * 0.72], [x + d * r * 1.6, y], [x + d * r * 1.85, y + r * 0.72]]), shade(col, 0.4), L, r * 0.17);
  shape(b, ell(x, y, r), col, L, r * 0.19); inside(b, ell(x, y, r * 0.92), () => { b.strokeStyle = "rgba(255,255,255,.85)"; b.lineWidth = r * 0.28; for (const k of [-1, 0, 1]) { b.beginPath(); b.moveTo(x + k * r * 0.75 - r * 0.4, y + r); b.quadraticCurveTo(x + k * r * 0.75 - r * 0.1, y, x + k * r * 0.75 + r * 0.4, y - r); b.stroke(); } });
}

// ---------- Die Maschine ----------
const MUND = 236, HORN = 285 * SX;
function maschine(c, s, t, el, g, obs, sparsam) {
  const tor = g < JUBEL, gums = obs.filter(o => o.t === "gum"), gm = gums[0], B = gm ? blase(gm, el) : { k: 0 };
  const mund = gm && gm.mund, puste = B.warn ? Math.sin(Math.min(1, B.k * 1.6) * 1.57) : B.k && !B.ein ? 0.25 : 0, pe = gm && gm.popT !== undefined ? el - gm.popT : 9;
  const beb = s.calm || sparsam ? 0 : B.warn ? Math.sin(t * 34) * 0.0035 : 0, hup = tor ? Math.sin(g * 11) * 0.045 * Math.exp(-g * 0.9) : 0, atem = s.calm || sparsam ? 0 : Math.sin(t * 2) * 0.006;
  const sy = 1 + atem + hup - puste * 0.02, sx = 1 - atem * 0.6 - hup * 0.7 + beb + puste * 0.02;
  c.save(); c.translate(M, FT + 12); const fg = gums.find(o => o.fang), zx = fg && letzterBall && !s.calm ? clamp((letzterBall.x - fg.x) / 170, -1, 1) : 0; c.transform(sx, 0, -zx * 0.05, sy, 0, 0); c.translate(0, -FT - 12);
  // Trompetenrohre: Welle läuft durch, wenn die Maschine hineinbläst
  blit(c, layer("fab1-hinten", -430, -140, 430, FT + 14, hinten));
  blit(c, layer("fab1-kuppel", -176, -250, 176, 104, b => kuppel(b)));
  for (let k = 0; k < 2; k++) { const h = tor ? Math.abs(Math.sin(g * 8 + k * 1.3)) * 46 * Math.exp(-g * 0.8) : puste * 5 * Math.abs(Math.sin(t * 13 + k)); blit(c, layer("fab1-kugeln" + k, -150, -150, 150, 96, b => kuppelKugeln(b, k)), 0, -h); }
  blit(c, layer("fab1-leib", -290, -260, 290, FT + 22, leib));
  // Lampen am Kragen: laufen ruhig um (unter 2 Wechsel je Sekunde)
  for (let k = 0; k < 9; k++) { const an = (k + Math.floor(t * 1.5)) % 3 === 0 || tor; punkt(c, -136 + k * 34, 70, 7, an ? "#fff6b8" : "#e8902f"); }
  gesicht(c, s, t, el, g, tor, puste, mund, pe, gm, B);
  c.restore();
  if (gm && !mund) for (const d of [-1, 1]) hornwelle(c, d, B, t);
  if (tor) spucken(c, g, s.goalI);
}
function hinten(b) {
  for (const d of [-1, 1]) {
    // Schornstein aus Zuckerstange
    const x = d * 222; shape(b, box(x - 27, -76, 54, 230, 6), P.creme, L, 6); inside(b, box(x - 24, -73, 48, 224, 4), () => { b.fillStyle = P.pink; for (let y = -130; y < 160; y += 58) { b.beginPath(); b.moveTo(x - 30, y + 34); b.lineTo(x + 30, y); b.lineTo(x + 30, y + 28); b.lineTo(x - 30, y + 62); b.fill(); } b.fillStyle = "rgba(100,20,80,.18)"; b.fillRect(x + 8, -80, 22, 240); }); shape(b, box(x - 37, -98, 74, 30, 9), P.gold, L, 6);
    // Trompete: Rohr aus der Seite, Trichter zum Feld
    strich(b, c => { c.moveTo(d * 170, 150); c.bezierCurveTo(d * 260, 150, d * 262, 84, d * 318, 96); c.quadraticCurveTo(d * HORN, 104, d * HORN, 186); }, [[50, L], [38, P.tkd], [26, P.tk]]);
    strich(b, c => { c.moveTo(d * 236, 121); c.quadraticCurveTo(d * 270, 78, d * 322, 88); }, [[6, "rgba(255,255,255,.6)"]]);
    shape(b, poly([[d * HORN - 24, 158], [d * HORN + 24, 158], [d * HORN + 54, 214], [d * HORN - 54, 214]]), linX(b, d * HORN - 54, d * HORN + 54, [[0, "#ffe08a"], [0.4, P.gold], [1, "#e58a2c"]]), L, 6);
    shape(b, ell(d * HORN, 216, 58, 27), "#ffe08a", L, 6); shape(b, ell(d * HORN, 218, 43, 18), "#8c1f5f", L, 5); shape(b, box(d * HORN - 28, 146, 56, 18, 7), P.pink, L, 5);
  }
}
function kuppel(b) {
  shape(b, ell(0, -62, 158), lin(b, -220, 96, [[0, "#c8f6f2"], [1, "#f4fff4"]]), L, 7);
}
function kuppelKugeln(b, welche) {
  const r = rng(21); let n = 0; for (let j = 7; j >= 0; j--) for (let i = -5; i <= 5; i++) { const x = i * 31 + (j % 2) * 15 + r(-3, 3), y = 74 - j * 26 + r(-3, 3) + Math.abs(x) * 0.1 - (j > 5 ? Math.abs(x) * -0.25 : 0); const col = Math.floor(r(0, 6)); if (Math.hypot(x, y + 62) > 136) continue; if ((n++ + (j < 3 ? 1 : 0)) % 2 !== welche && j > 1) continue; if (j <= 1 && welche) continue; shape(b, ell(x, y, 18), KUGEL[col], L, 4); b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(x - 6, y - 7, 5, 3.4, -0.6, 0, TAU); b.fill(); }
}
function leib(b) {
  // Glanz der Kuppel, Deckel
  b.fillStyle = "rgba(255,255,255,.72)"; b.beginPath(); b.moveTo(-126, -80); b.quadraticCurveTo(-118, -168, -44, -196); b.quadraticCurveTo(-98, -148, -104, -78); b.closePath(); b.fill(); punkt(b, -112, -48, 8, "rgba(255,255,255,.72)");
  b.strokeStyle = "rgba(255,255,255,.5)"; b.lineWidth = 9; b.beginPath(); b.arc(0, -62, 140, -0.5, 0.5); b.stroke();
  shape(b, c => { c.moveTo(-78, -194); c.quadraticCurveTo(-66, -236, 0, -236); c.quadraticCurveTo(66, -236, 78, -194); c.quadraticCurveTo(0, -214, -78, -194); c.closePath(); }, lin(b, -236, -194, [[0, P.pinkh], [1, P.pinkd]]), L, 7); shape(b, ell(0, -240, 16), P.gold, L, 6);
  // Leib
  const p = c => { c.moveTo(-164, 62); c.bezierCurveTo(-216, 104, -238, 250, -236, 326); c.lineTo(236, 326); c.bezierCurveTo(238, 250, 216, 104, 164, 62); c.closePath(); };
  shape(b, p, linX(b, -236, 236, [[0, "#1597a0"], [0.3, "#45d3cb"], [0.62, "#27b9b7"], [1, "#0e7486"]]), L, 7);
  inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.28)"; b.beginPath(); b.moveTo(-176, 80); b.quadraticCurveTo(-222, 200, -214, 326); b.lineTo(-190, 326); b.quadraticCurveTo(-196, 200, -140, 80); b.fill(); b.fillStyle = "rgba(20,60,110,.2)"; b.fillRect(-240, 292, 480, 40); });
  // Gesichtsplatte aus Creme
  shape(b, c => { c.moveTo(-104, 88); c.lineTo(104, 88); c.bezierCurveTo(176, 88, 196, 180, 178, 246); c.quadraticCurveTo(164, 296, 104, 296); c.lineTo(-104, 296); c.quadraticCurveTo(-164, 296, -178, 246); c.bezierCurveTo(-196, 180, -176, 88, -104, 88); c.closePath(); }, lin(b, 88, 296, [[0, "#fff8e6"], [1, "#ffdcb8"]]), L, 6);
  for (const d of [-1, 1]) for (const [x, y] of [[196, 126], [217, 232], [220, 278]]) { shape(b, ell(d * x, y, 6), P.gold, L, 3); }
  // Kragen, Sockel
  shape(b, box(-170, 50, 340, 40, 18), lin(b, 50, 90, [[0, P.pinkh], [0.4, P.pink], [1, P.pinkd]]), L, 7);
  shape(b, box(-262, 304, 524, 40, 12), P.creme, L, 7); inside(b, box(-259, 307, 518, 34, 9), () => { b.fillStyle = P.pink; for (let x = -300; x < 280; x += 58) { b.beginPath(); b.moveTo(x, 344); b.lineTo(x + 28, 304); b.lineTo(x + 57, 304); b.lineTo(x + 29, 344); b.fill(); } b.fillStyle = "rgba(100,20,80,.2)"; b.fillRect(-262, 328, 524, 20); });
}
function gesicht(c, s, t, el, g, tor, puste, mund, pe, gm, B) {
  const ball = s.view && s.view.b, pop = pe < 1.5, kleb = pop && mund;
  // Augen: folgen dem Ball, schielen beim Pusten auf die Blase
  let bx = ball ? ball.x - M : 0, by = ball ? ball.y : 420; if (mund && B.warn) { bx = 0; by = 360; }
  const zu = !s.calm && !tor && Math.sin(t * 0.9) > 0.99;
  for (const d of [-1, 1]) {
    const x = d * 74, y = 148; const lx = clamp((bx - x) / 420, -1, 1) * 15, ly = clamp((by - y) / 260, -1, 1) * 14;
    shape(c, ell(x, y, 45, 45 + (pop ? 5 : 0)), P.gold, L, 6);
    if (tor) { shape(c, ell(x, y, 35), "#fffdf4", L, 4); strich(c, q => { q.moveTo(x - 20, y + 8); q.quadraticCurveTo(x, y - 24, x + 20, y + 8); }, [[10, L]]); continue; }
    shape(c, ell(x, y, 35), "#fffdf4", L, 4);
    if (zu) { strich(c, q => { q.moveTo(x - 24, y); q.quadraticCurveTo(x, y + 12, x + 24, y); }, [[9, L]]); continue; }
    const px = x + (mund && B.warn ? -d * 14 : lx), py = y + ly; punkt(c, px, py, pop ? 12 : 19, "#2b1440"); punkt(c, px - 6, py - 7, pop ? 4 : 6.5, "#fff"); if (!pop) punkt(c, px + 6, py + 7, 3, "#ff9cc6");
    // Lider: angestrengt beim Pusten
    if (puste > 0.3) { c.save(); c.beginPath(); c.arc(x, y, 35, 0, TAU); c.clip(); c.fillStyle = P.tk; c.translate(x, y - 34); c.rotate(d * 0.35); c.fillRect(-50, -30, 100, 30 + puste * 18); c.restore(); shape(c, ell(x, y, 35), null, L, 4); }
  }
  // Brauen: zwei Hebel
  for (const d of [-1, 1]) { c.save(); c.translate(d * 74, 92 - (tor ? 10 : pop ? 14 : 0) + puste * 8); c.rotate(d * (puste * 0.42 - 0.1)); shape(c, box(-31, -8, 62, 15, 7), P.pinkd, L, 5); c.restore(); }
  // Backen
  for (const d of [-1, 1]) { const r = 25 + puste * 27, x = d * (124 + puste * 34), y = 214 - puste * 2; if (puste > 0.15) { shape(c, ell(x, y, r * 1.1, r), "#ffb2c0", L, 6); c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.42, r * 0.24, r * 0.15, -0.5, 0, TAU); c.fill(); } else shape(c, ell(x, y, r, r * 0.72), "#ff9fb8", null); }
  // Mund
  if (tor) { const o = 0.75 + 0.25 * Math.abs(Math.sin(g * 9)); shape(c, ell(0, MUND, 66, 50 * o), P.pink, L, 6); shape(c, ell(0, MUND, 51, 37 * o), "#6b1550", L, 4); inside(c, ell(0, MUND, 49, 35 * o), () => shape(c, ell(0, MUND + 30 * o, 34, 20), "#ff5f8a", null)); }
  else if (puste > 0.1 && mund) { shape(c, ell(0, MUND, 34, 27), P.pink, L, 6); shape(c, ell(0, MUND + 1, 17, 13), "#6b1550", L, 4); }
  else if (puste > 0.1) { shape(c, ell(0, MUND, 24, 19), P.pink, L, 6); strich(c, q => { q.moveTo(-10, MUND); q.lineTo(10, MUND); }, [[5, L]]); }
  else if (kleb) { // Kaugummi klebt im Gesicht, die Zunge holt es
    const k = clamp(pe / 0.16, 0, 1), aus = clamp((pe - 1.05) / 0.45, 0, 1), z = 1 - smooth(aus);
    shape(c, ell(0, MUND, 30, 22), "#6b1550", L, 5);
    c.save(); c.translate(0, MUND - 10); c.scale((0.5 + 0.5 * k) * (0.3 + 0.7 * z), (0.5 + 0.5 * k) * (0.3 + 0.7 * z)); blit(c, layer("fab1-klecks", -120, -90, 120, 90, b => klecks(b, 96, 5))); c.restore();
  } else { shape(c, q => { q.moveTo(-50, MUND - 10); q.quadraticCurveTo(0, MUND + 4, 50, MUND - 10); q.quadraticCurveTo(38, MUND + 40, 0, MUND + 40); q.quadraticCurveTo(-38, MUND + 40, -50, MUND - 10); q.closePath(); }, "#6b1550", L, 6); inside(c, q => { q.moveTo(-48, MUND - 9); q.quadraticCurveTo(0, MUND + 5, 48, MUND - 9); q.quadraticCurveTo(36, MUND + 37, 0, MUND + 37); q.quadraticCurveTo(-36, MUND + 37, -48, MUND - 9); }, () => { c.fillStyle = "#fffaf0"; c.fillRect(-60, MUND - 14, 120, 19); punkt(c, 0, MUND + 44, 26, "#ff6f96"); }); strich(c, q => { for (const d of [-1, 1]) { q.moveTo(d * 58, MUND - 16); q.quadraticCurveTo(d * 52, MUND - 7, d * 44, MUND - 9); } }, [[6, L]]); }
}
function klecks(b, r, seed) {
  const z = rng(seed), n = 8, pts = []; for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * TAU, q = k % 2 ? r * z(0.92, 1.22) : r * z(0.55, 0.62); pts.push([Math.cos(a) * q, Math.sin(a) * q * 0.72]); }
  shape(b, c => { for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (k) c.quadraticCurveTo(p[0], p[1], m[0], m[1]); else c.moveTo(m[0], m[1]); } { const p = pts[0], q = pts[1]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); }, "#ff7dbb", L, 6);
  b.fillStyle = "rgba(255,255,255,.7)"; b.beginPath(); b.ellipse(-r * 0.3, -r * 0.24, r * 0.2, r * 0.08, -0.3, 0, TAU); b.fill();
}
function hornwelle(c, d, B, t) { // Beule läuft durchs Rohr zum Trichter
  if (!B.warn || B.k > 0.7) return; const u = (B.k * 2.1) % 1, v = 1 - u, X = [190, 250, 262, 335], Y = [146, 146, 84, 100], z = a => v ** 3 * a[0] + 3 * v * v * u * a[1] + 3 * v * u * u * a[2] + u ** 3 * a[3];
  shape(c, ell(M + d * z(X), z(Y), 33, 29), P.tk, L, 6); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(M + d * z(X) - 9, z(Y) - 12, 11, 6, -0.4, 0, TAU); c.fill();
}
function spucken(c, g, seite) { // Bonbonregen aus dem Mund, Farben der Seite, die getroffen hat
  const cols = seite ? ["#22d3ee", "#ffc63f", "#2c8fe0"] : ["#ff7a1a", "#ffc63f", "#ff4f6d"];
  for (let i = 0; i < 26; i++) {
    const e = g - (i % 9) * 0.14; if (e <= 0 || e > 2.3) continue; const u0 = (i * 0.618) % 1, u = u0 < 0.5 ? u0 * 0.72 : 1 - (1 - u0) * 0.72, vx = (u < 0.5 ? -1 : 1) * (620 + Math.abs(u - 0.5) * 1700), vy = -640 - ((i * 0.377) % 1) * 420, x = M + vx * e, y = MUND + vy * e + 560 * e * e; if (y > 470) continue;
    const z = 0.7 + Math.min(1, e * 1.6) * 1; c.save(); c.translate(x, y); c.rotate(e * (u - 0.5) * 9); c.scale(z, z); blit(c, layer("fab1-bon" + seite + (i % 3), -44, -24, 44, 24, b => bonbon(b, 0, 0, 20, cols[i % 3]))); c.restore();
  }
}

// ---------- Boden ----------
function boden(b, R, K) {
  b.fillStyle = "#9c3a80"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); K.pitch(b, R, "#9c3a80", "#9c3a80", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  const ys = [330, 346, 366, 391, 422, 460, 507, 565, 637, 726, 836];
  for (let i = 0; i < ys.length - 1; i++) for (let k = -10; k < 28; k++) if ((i + k) % 2) { const u = k * W / 16, v = u + W / 16, a = ys[i], e = ys[i + 1]; b.beginPath(); b.moveTo(at(u, a), a); b.lineTo(at(v, a), a); b.lineTo(at(v, e), e); b.lineTo(at(u, e), e); b.fillStyle = "rgba(98,18,92,.2)"; b.fill(); }
  // Spiegelung der Maschine im blanken Boden und warmes Licht
  b.globalCompositeOperation = "lighter"; glow(b, M, 500, 640, "255,170,120", 0.34, 0.34); b.globalCompositeOperation = "source-over";
  b.fillStyle = lin(b, FT, 470, [[0, "rgba(80,230,220,.34)"], [1, "rgba(80,230,220,0)"]]); b.beginPath(); b.moveTo(M - 240, FT); b.lineTo(M + 240, FT); b.lineTo(M + 190, 470); b.lineTo(M - 190, 470); b.fill();
  b.fillStyle = lin(b, FT, 640, [[0, "rgba(255,214,150,.42)"], [1, "rgba(255,190,150,0)"]]); for (const d of [-1, 1]) for (const [a, e] of [[262, 316], [328, 400]]) { b.beginPath(); b.moveTo(M + d * a, FT); b.lineTo(M + d * e, FT); b.lineTo(M + d * (e * 1.9 - 60), 640); b.lineTo(M + d * (a * 1.9 - 60), 640); b.fill(); }
  b.restore();
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(74,10,74,.6)"], [1, "rgba(74,10,74,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  K.fieldLines(b, "rgba(255,241,216,.9)", R);
  const r = rng(5); for (let i = 0; i < 40; i++) { const x = r(R.x0, R.x1), y = r(FT + 40, R.y1), a = r(0, 3); b.save(); b.translate(x, y); b.scale(1, 0.6); b.rotate(a); b.fillStyle = KUGEL[i % 6]; b.beginPath(); b.roundRect(-6, -2, 12, 4, 2); b.fill(); b.restore(); }
  K.front(b, R, "", "#3d0f3f", "", true);
}

// ---------- Hindernisse ----------
function bandBoden(c, o, el) {
  const { weg, warn, v } = band(o, el), y0 = G - 26, y1 = G + 22, y2 = G + 42, a = o.x - o.w / 2, e = o.x + o.w / 2, d = Math.sign(v || o.v);
  const form = q => { q.moveTo(at(a, y0), y0); q.lineTo(at(e, y0), y0); q.lineTo(at(e, y1), y1); q.lineTo(at(a, y1), y1); q.closePath(); };
  c.fillStyle = "rgba(50,6,50,.35)"; c.beginPath(); c.roundRect(at(a, y1) - 12, y1, o.w + 26, 32, 14); c.fill();
  // Vorderkante mit Rollen
  shape(c, box(at(a, y1) - 6, y1 - 4, at(e, y1) - at(a, y1) + 12, y2 - y1 + 4, 11), P.creme, INK, 5);
  for (let x = a + 22; x < e - 10; x += 38) { c.save(); c.translate(at(x, y1), y1 + 9); c.rotate(weg / 9); shape(c, ell(0, 0, 7.5), P.gold, INK, 3); c.fillStyle = INK; c.fillRect(-1.5, -6, 3, 6); c.restore(); }
  shape(c, form, lin(c, y0, y1, [[0, "#0c5f70"], [1, "#138596"]]), null);
  const an = warn ? Math.sin(el * TAU * 1.25) > 0 : true;
  inside(c, form, () => {
    const P0 = 50, off = ((weg % P0) + P0) % P0; c.fillStyle = warn ? (an ? "#ffd54a" : "#b98a3a") : "#7ff0e0";
    for (let x = a - P0 + off; x < e + P0; x += P0) { const m = (y0 + y1) / 2 - 2, h = 15, pt = (dx, y) => c.lineTo(at(x + d * dx, y), y); c.beginPath(); pt(-12, m - h); pt(2, m - h); pt(16, m); pt(2, m + h + 2); pt(-12, m + h + 2); pt(2, m); c.closePath(); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(a - 30, y0, o.w + 60, 4);
  });
  c.beginPath(); form(c); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
}
function bandHoch(c, o, q, el) {
  const { weg } = band(o, el), a = q.x - o.w / 2, y = q.y, h = o.h, d = Math.sign(o.v);
  c.strokeStyle = INK; c.lineWidth = 17; c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x, -400); c.stroke(); c.strokeStyle = P.gold; c.lineWidth = 8; c.stroke(); c.fillStyle = "rgba(60,8,60,.35)"; c.beginPath(); c.roundRect(a - 8, y + 12, o.w + 16, h + 14, 20); c.fill(); shape(c, box(a - 4, y - 1, o.w + 8, h + 8, 18), null, "#fffaf0", 16); shape(c, poly([[q.x - 34, y + 4], [q.x - 12, y - 26], [q.x + 12, y - 26], [q.x + 34, y + 4]]), P.gold, INK, 5);
  shape(c, box(a - 4, y - 1, o.w + 8, h + 8, 18), P.gold, INK, 6); shape(c, box(a + 2, y + 3, o.w - 4, h - 1, 13), "#0c5f70", null);
  inside(c, box(a + 4, y + 3, o.w - 8, h - 1, 13), () => { const off = ((weg % 34) + 34) % 34; c.fillStyle = "#7ff0e0"; for (let x = a - 34 + off; x < a + o.w + 34; x += 34) { c.beginPath(); c.moveTo(x - d * 9, y + 8); c.lineTo(x + d * 2, y + 8); c.lineTo(x + d * 12, y + 18); c.lineTo(x + d * 2, y + 28); c.lineTo(x - d * 9, y + 28); c.lineTo(x + d * 2, y + 18); c.fill(); } });
  for (const k of [15, o.w - 15]) { c.save(); c.translate(a + k, y + 18); c.rotate(weg / 15); shape(c, ell(0, 0, 13), P.creme, INK, 4); shape(c, box(-10, -2, 20, 4, 2), P.pinkd, null); shape(c, box(-2, -10, 4, 20, 2), P.pinkd, null); c.restore(); }
}
function presse(c, o, el, t) { // Kaugummi auf dem Stempel: Ball sinkt ein, klebt, fliegt hoch
  const f = o.fang, e = f ? el - f.t0 : 9, seit = el - (o.popT ?? -9), leer = seit < 3, x = o.x, y = o.y, hw = o.w / 2, sink = f ? Math.min(1, e * 6) : 0, wab = !f && seit < 0.9 ? Math.sin(seit * 26) * Math.exp(-seit * 4) : 0;
  shape(c, box(x - hw + 10, y + 18, o.w - 20, G - y - 12, 8), linX(c, x - hw, x + hw, [[0, "#1597a0"], [0.35, "#45d3cb"], [1, "#0e7486"]]), INK, 5);
  c.fillStyle = P.creme; for (const d of [-1, 0, 1]) { c.beginPath(); c.arc(x + d * 42, y + 44, 8, 0, TAU); c.fill(); } shape(c, box(x - hw - 2, G - 12, o.w + 4, 18, 6), P.gold, INK, 5);
  const auf = leer ? 0.25 + 0.75 * smooth((seit - 2.2) / 0.8) : 1, top = y - 4 - 8 * auf - wab * 16;
  shape(c, q => { q.moveTo(x - hw, y + 26); q.quadraticCurveTo(x - hw - 12, top + 2, x - hw + 24, top); if (sink) { q.bezierCurveTo(x - 50, top - 14 * sink, x - 34, top - 10 * sink, x - 26, top + 10 * sink); q.quadraticCurveTo(x, top + 34 * sink, x + 26, top + 10 * sink); q.bezierCurveTo(x + 34, top - 10 * sink, x + 50, top - 14 * sink, x + hw - 24, top); } else q.quadraticCurveTo(x, top - wab * 26 - 5 * auf, x + hw - 24, top); q.quadraticCurveTo(x + hw + 12, top + 2, x + hw, y + 26); q.quadraticCurveTo(x + hw * 0.76, y + 44, x + hw * 0.52, y + 27); q.quadraticCurveTo(x + hw * 0.22, y + 18, x, y + 34); q.quadraticCurveTo(x - hw * 0.3, y + 50, x - hw * 0.48, y + 28); q.quadraticCurveTo(x - hw * 0.76, y + 20, x - hw, y + 26); q.closePath(); }, lin(c, top, y + 40, [[0, "#ffa9d3"], [1, "#ff5fa8"]]), INK, 5);
  c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(x - hw + 26, top + 9, 13, 4.5, -0.15, 0, TAU); c.fill();
  if (seit < 0.4) plopp(c, x, y - 20, seit, 0.7);
}
function plopp(c, x, y, e, z = 1) {
  const u = e / 0.45, r = (50 + 90 * (1 - (1 - u) ** 2)) * z; c.save(); c.globalAlpha = 1 - u * u;
  for (let k = 0; k < 13; k++) { const a = k / 13 * TAU + 0.2 + Math.sin(k * 5.1) * 0.16, q = 0.6 + ((k * 0.618) % 1) * 0.75, rr = r * (0.72 + ((k * 0.377) % 1) * 0.55), z2 = 17 * q * (1.2 - u * 0.8); c.save(); c.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr + u * u * 50); c.rotate(a); shape(c, w => { w.arc(0, 0, z2, -Math.PI / 2, Math.PI / 2); w.quadraticCurveTo(-z2 * 0.9, z2 * 0.5, -z2 * 2.3, 0); w.quadraticCurveTo(-z2 * 0.9, -z2 * 0.5, 0, -z2); w.closePath(); }, k % 3 ? "#ff7dbb" : "#ffc2de", INK, 4); c.restore(); }
  c.globalAlpha = 1 - u; c.strokeStyle = "#fffaf0"; c.lineWidth = 9 * (1 - u) + 1; c.beginPath(); c.arc(x, y, r * 0.78, 0, TAU); c.stroke(); c.restore();
}
/** Zwei Kreise, mit Gummihals verbunden */
function hals(c, x1, y1, r1, x2, y2, r2, eng) {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1, a = Math.atan2(y2 - y1, x2 - x1), w = 1.25, p = (x, y, r, s) => [x + Math.cos(s) * r, y + Math.sin(s) * r];
  const A = p(x1, y1, r1, a + w), B = p(x2, y2, r2, a + Math.PI - w), C = p(x2, y2, r2, a - Math.PI + w), D = p(x1, y1, r1, a - w), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = -Math.sin(a) * eng, ny = Math.cos(a) * eng;
  c.moveTo(...A); c.quadraticCurveTo(mx + nx, my + ny, ...B); c.arc(x2, y2, r2, a + Math.PI - w, a - Math.PI + w, true); c.quadraticCurveTo(mx - nx, my - ny, ...D); c.arc(x1, y1, r1, a - w, a + w, true); c.closePath(); return d;
}
function gummi(c, o, el, t, calm) {
  const B = blase(o, el), qx = o.x, qy = o.mund ? MUND : 218, seit = el - (o.popT ?? -9);
  if (seit < 0.45) plopp(c, o.px ?? o.x, o.py ?? o.y, seit, o.r / 58);
  if (B.k <= 0) return;
  const k = B.warn ? 0.12 + 0.88 * back(B.k) : B.k, x = qx, y = qy + (o.y - qy) * smooth(k), f = o.fang, r = o.r * k, wab = calm || f ? 0 : Math.sin(t * 5) * 0.03;
  c.fillStyle = `rgba(50,6,50,${0.3 * k})`; c.beginPath(); c.ellipse(x, G + 1, r * 0.8, 8, 0, 0, TAU); c.fill();
  const haut = (a, c1, c2) => { const g = c.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, c1); g.addColorStop(0.6, `rgba(255,120,186,${a})`); g.addColorStop(1, c2); return g; };
  // Faden zum Mund
  const hw0 = o.mund ? 13 : 20, hy = y - r * 0.9, hw1 = r * 0.42, trichter = q => { q.moveTo(qx - hw0, qy); q.quadraticCurveTo(x - hw0 * 0.8, (qy + hy) / 2, x - hw1, hy + r * 0.2); q.lineTo(x + hw1, hy + r * 0.2); q.quadraticCurveTo(x + hw0 * 0.8, (qy + hy) / 2, qx + hw0, qy); q.quadraticCurveTo(qx, qy - 9, qx - hw0, qy); };
  if (!f && hy > qy) shape(c, trichter, lin(c, qy, hy, [[0, "#ff5fa8"], [1, "#ff97c8"]]), INK, 5);
  if (f) {
    // Ein Strang vom Mund zum Ball: je weiter gezogen, desto dünner; am Ende sitzt der Ball in einer Tasche
    const e = el - f.t0, b = letzterBall || { x, y }, ax = qx, ay = qy + (o.mund ? 16 : 6), d = Math.hypot(b.x - ax, b.y - ay), weit = clamp((Math.hypot(b.x - x, b.y - y) - 20) / 120, 0, 1), rest = HALT - e, zit = rest < 0.3 && !calm ? Math.sin(el * 70) * 2.5 : 0, r1 = o.mund ? 20 : 27, r2 = (o.r * 0.84) * (1 - weit) + (BR + 19) * weit;
    c.save(); c.translate(zit, 0);
    const p = q => hals(q, ax, ay, r1, b.x, b.y, r2, 30 - weit * 20);
    shape(c, p, lin(c, ay - 20, b.y + r2, [[0, "#ff5fa8"], [0.5, "#ff9ccb"], [1, "#ff6fb0"]]), INK, 5);
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(ax + (b.x - ax) * 0.22 - 4, ay + (b.y - ay) * 0.22); c.lineTo(ax + (b.x - ax) * 0.5 - 4, ay + (b.y - ay) * 0.5); c.stroke();
    // heller Hof, damit der Ball sich abhebt
    punkt(c, b.x, b.y, BR + 8, "#ffe3f0"); c.restore();
    // Uhr: der Ring um den Ball schrumpft bis zum Plopp
    c.strokeStyle = "#fffaf0"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.arc(b.x, b.y, BR + 25, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(rest / HALT, 0, 1)); c.stroke();
    return;
  }
  c.save(); c.translate(x, y); c.scale(1 + wab, 1 - wab);
  shape(c, ell(0, 0, r), haut(0.8, "rgba(255,222,238,.88)", "rgba(255,66,150,.97)"), INK, 5);
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = r * 0.09; c.beginPath(); c.arc(0, 0, r * 0.8, 0.5, 1.5); c.stroke();
  c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.45, r * 0.24, r * 0.13, -0.75, 0, TAU); c.fill(); punkt(c, -r * 0.62, -r * 0.13, r * 0.07, "rgba(255,255,255,.9)");
  c.restore();
}

const wurf = { x: 690, y: 440, vx: 620, vy: -420 };
export const szenen = {
  ruhe: { t: 9.6, ball: { x: 760, y: 420 } },
  ansage: { t: 3.3, ball: { x: 560, y: 380 } },
  aktion: { t: 5, a: { x: 610 }, b: { x: 1190 }, ball: wurf, lauf: true, vor: 8, folge: [8, 9] },
  bandwechsel: { t: 6.9, ball: { x: 1160, y: 616, vx: 0, vy: 0 }, lauf: true, vor: 10 },
  tor: { t: 10, tor: 0, vor: 50, ball: { x: 1720, y: 560 } },
  layout2: { layout: 1, t: 4.4, ball: { x: 900, y: 420 } },
  "layout2-ansage": { layout: 1, t: 2.3 },
  layout3: { layout: 2, t: 4, ball: { x: 1290, y: 266, vx: 0, vy: 0 } },
  "layout3-aktion": { layout: 2, t: 4, ball: { x: 881, y: 440, vx: 0, vy: 200 }, lauf: true, vor: 25, folge: [2, 26] },
  "schnell-grafik": { t: 3.6, grafik: "low" },
  "layout2-aktion": { layout: 1, t: 4.4, ball: { x: 1060, y: 420, vx: 620, vy: -420 }, lauf: true, vor: 27 },
  "klein-ruhe": { t: 9.6, ball: { x: 760, y: 420 } },
  "klein-aktion": { t: 5, a: { x: 610 }, b: { x: 1190 }, ball: wurf, lauf: true, vor: 22, folge: [2, 53] },
  "klein-ansage": { t: 3.3, ball: { x: 560, y: 380 } },
  "klein-tor": { t: 10, tor: 1, vor: 50, ball: { x: 40, y: 560 } },
};
