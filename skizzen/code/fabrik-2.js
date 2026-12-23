// Süßigkeitenfabrik 2: „Die Tortenhalle“. Gespielt wird auf einer riesigen Tafel Schokolade. Dahinter fließt der
// Schokoladenfluss, Lebkuchen-Arbeiter bauen eine Torte: Jedes Tor setzt der Kran als neue Schicht in der Farbe des
// Schützen darauf. Am Kran hängen Kaugummis, die den Ball fangen, sich dehnen und ihn zurückschleudern; Förderbänder tragen
// Ball und Spieler. Alles aus Spielzeit und Spielzustand (st.kau, st.s), kein Zufall.
import { W, W0, G } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, tile } from "/js/ui/render/layers.js";

const FT = 330, VY = G - (G - FT) / 0.18, JUBEL = 3.4;
const K = "#4a1430", CREME = "#fff1d2", HIM = "#d92f68", TIEF = "#8a1b4a", ROSA = "#ff8fb4", GUM = "#ff62ab", TEAM = ["#ff7a22", "#27cbe8"];
const TRAG = -74;                                    // Kranbahn: Oberkante
let M = W / 2, KAU = [], BALL = null;                // Stand des Bilds (mid läuft immer vor obs)
const frisch = () => { M = W / 2; };
const wx = x => x * W / W0, kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y), px = x => at(x, FT);
const pulse = t => 0.5 + 0.5 * Math.sin(t * TAU * 2);   // Warnlicht: 2-mal je Sekunde

// ---------- Regel (Zahlen siehe Antwort) ----------
export const REGEL = { halt: 0.8, dehn: 0.18, los: 0.64, leer: 4.5, pause: 2, wachs: 1.4, min: 480, max: 820, zieh: 0.1, lMin: 44, lMax: 100, warn: 2, dreh: 0.3 };
/** Band zur Zeit t: Tempo v (dir zur Mitte positiv), Weg, Warnung */
export function band(o, t) {
  if (!o.per) return { v: o.v * o.to, weg: o.v * o.to * t, warn: false, next: o.to };
  const n = Math.floor(t / o.per), p = t - n * o.per, d = REGEL.dreh, a = o.to * (n % 2 ? -1 : 1), k = p < d ? p / d : p > o.per - d ? (o.per - p) / d : 1;
  const teil = p < d ? p * p / (2 * d) : p > o.per - d ? o.per - 1.5 * d + (d - (o.per - p) ** 2 / d) / 2 : p - d / 2, voll = o.per - d;
  return { v: o.v * a * k, weg: o.v * o.to * (n % 2 ? voll - teil : teil), warn: o.per - p < REGEL.warn, next: o.per - p < REGEL.warn ? -a : a };
}
/** Schleuder zur Haltezeit e: Auslenkung als Anteil der Dehnung */
const dehn = e => e < REGEL.dehn ? eo(e / REGEL.dehn) : e < REGEL.los ? 1 - 0.1 * Math.sin((e - REGEL.dehn) * 15) * Math.exp(-(e - REGEL.dehn) * 3) : 1 - smooth((e - REGEL.los) / (REGEL.halt - REGEL.los));
/** Eigene Mechanik der Skizze: Bänder und Kaugummi auf den echten Spielzustand */
export function schritt(st, dt) {
  const t = st.el, b = st.b; st.kau ||= st.obs.filter(o => o.t === "gum").map(() => ({ s: 0, t0: -9, vx: 0, vy: 0 }));
  bewegen(st.obs, t);
  for (const o of st.obs) {
    if (o.t === "belt") { const v = band(o, t).v * o.sx; for (const p of st.p) if (p.onG && p.y > G - 90 && Math.abs(p.x - o.x) < o.w / 2) p.x += v * dt; if (b.y > G - b.r - 3 && Math.abs(b.x - o.x) < o.w / 2) b.x += v * dt; }
    if (o.t === "hoch") {
      const x = clamp(b.x, o.x - o.w / 2, o.x + o.w / 2), y = clamp(b.y, o.y, o.y + o.h), dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d >= b.r || !d) continue;
      const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = x + nx * b.r; b.y = y + ny * b.r; if (vn < 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; }
      if (ny < -0.7) { const v = band(o, t).v * o.sx; b.vx += clamp(v - b.vx, -900 * dt, 900 * dt); }
    }
  }
  st.obs.filter(o => o.t === "gum").forEach((o, i) => {
    const g = st.kau[i], e = t - g.t0;
    if (g.s === 2 && e > REGEL.leer) { g.s = 0; g.t0 = t; }
    if (g.s === 0 && t > (st.kauZu ?? -9) && !b.fx && !b.stick && Math.hypot(b.x - o.x, b.y - o.y) < o.r + b.r * 0.6) {
      const v = Math.hypot(b.vx, b.vy) || 1; let ux = b.vx / v, uy = b.vy / v; if (Math.abs(ux) < 0.5) { ux = 0.5 * (Math.sign(o.x - M) || 1); uy = Math.sign(uy || 1) * 0.866; }   // nie senkrecht
      Object.assign(g, { s: 1, t0: t, ux, uy, l: clamp(v * REGEL.zieh, REGEL.lMin, REGEL.lMax), v: clamp(v, REGEL.min, REGEL.max), x0: b.x - o.x, y0: b.y - o.y });
    }
    if (g.s === 1) {
      const h = t - g.t0;
      if (h >= REGEL.halt) { g.s = 2; g.t0 = t; st.kauZu = t + REGEL.pause; b.x = o.x - g.ux * 8; b.y = o.y - g.uy * 8; b.vx = -g.ux * g.v; b.vy = -Math.abs(g.uy) * g.v * 0.5 - 160; }
      else { const q = lage(o, g, h); b.x = q[0]; b.y = q[1]; b.vx = b.vy = 0; }
    }
  });
}
const lage = (o, g, e) => { const k = dehn(e), a = 1 - clamp(e / REGEL.dehn, 0, 1); return [o.x + g.ux * g.l * k + (g.x0 || 0) * a, o.y + g.uy * g.l * k + (g.y0 || 0) * a]; };
function bewegen(obs, t) { for (const o of obs) if (o.mv) o.x = o.cx + o.mv.ax * Math.sin(TAU / o.mv.per * t); }

// ---------- Layouts ----------
// to 1 = zur Mitte, -1 = zum Tor; v in px/s; per 0 = dreht nie
export const LAYOUTS = [
  [{ t: "belt", dx: 262, w: 250, v: 150, to: 1, per: 10 }, { t: "gum", dx: 262, y: 318, r: 38 }],                                         // Kleben und Rollen
  [{ t: "hoch", dx: 365, y: 264, w: 230, h: 42, v: 230, to: -1, per: 8 }, { t: "gum", dx: 128, y: 300, r: 32 }],                       // Oberes Fließband
  [{ t: "belt", dx: 215, w: 410, v: 235, to: -1, per: 7 }, { t: "gum", dx: 285, y: 292, r: 34, mv: { ax: 105, per: 6 } }],       // Schnellgang mit fahrendem Kran
];
export function make(layout) {
  const sx = (W - 464) / 1056, out = [];
  for (const it of LAYOUTS[layout]) for (const s of [-1, 1]) {
    const o = { ...it, sign: s, sx: -s, cx: W / 2 + s * it.dx * sx, cy: it.y ?? G, h: it.h || 0, r: it.r || 0, vx: 0, vy: 0, k: 1 };
    if (it.t === "belt") o.w = it.w * sx; if (it.mv) o.mv = { ax: it.mv.ax * s * sx, per: it.mv.per };
    o.x = o.cx; o.y = o.cy; out.push(o);
  }
  return out;
}

// ---------- Bausteine ----------
/** Zuckerstange als Balken: schräge Streifen */
function stange(b, x, y, w, h, r, a = CREME, c = HIM, n = 44) {
  inside(b, box(x, y, w, h, r), () => { b.fillStyle = a; b.fillRect(x, y, w, h); b.fillStyle = c; for (let k = x - h - n; k < x + w + n; k += n) { b.beginPath(); b.moveTo(k, y + h); b.lineTo(k + h, y); b.lineTo(k + h + n / 2, y); b.lineTo(k + n / 2, y + h); b.fill(); } b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(x, y + h * 0.16, w, h * 0.16); b.fillStyle = "rgba(70,10,50,.28)"; b.fillRect(x, y + h * 0.7, w, h * 0.3); });
  shape(b, box(x, y, w, h, r), null, K, 5);
}
function saeule(b, x, y0, y1, w) {
  inside(b, c => c.rect(x - w / 2, y0, w, y1 - y0), () => {
    b.fillStyle = "#f9cfa6"; b.fillRect(x - w / 2, y0, w, y1 - y0); b.fillStyle = "#cf4270";
    for (let y = y0 - 80; y < y1 + 60; y += 74) { b.beginPath(); b.moveTo(x - w / 2, y + 44); b.quadraticCurveTo(x, y + 40, x + w / 2, y); b.lineTo(x + w / 2, y + 36); b.quadraticCurveTo(x, y + 76, x - w / 2, y + 80); b.fill(); }
    b.fillStyle = linX(b, x - w / 2, x + w / 2, [[0, "rgba(90,10,60,.55)"], [0.35, "rgba(255,240,210,.22)"], [1, "rgba(90,10,60,.6)"]]); b.fillRect(x - w / 2, y0, w, y1 - y0);
  });
  b.strokeStyle = "#7a1d48"; b.lineWidth = 4; b.beginPath(); b.moveTo(x - w / 2, y0); b.lineTo(x - w / 2, y1); b.moveTo(x + w / 2, y0); b.lineTo(x + w / 2, y1); b.stroke();
}
/** Zuckerwatte: eine Wolke aus Kugeln, Licht von oben, Kringel */
function watte(b, x, y, k, [hell, mitte, tief] = ["#fff0f4", "#ffb9d0", "#ef7fa9"], rand = null) {
  const kr = [[-92, 12, 40], [-52, -22, 48], [4, -40, 58], [60, -18, 46], [100, 14, 36], [40, 22, 46], [-20, 24, 50], [-62, 24, 36]];
  const p = c => { for (const [dx, dy, r] of kr) { c.moveTo(x + (dx + r) * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } };
  if (rand) { b.beginPath(); p(b); b.lineWidth = 11; b.strokeStyle = rand; b.lineJoin = "round"; b.stroke(); }
  b.fillStyle = tief; b.beginPath(); p(b); b.fill();
  inside(b, p, () => { b.fillStyle = mitte; b.beginPath(); for (const [dx, dy, r] of kr) { b.moveTo(x + (dx + r) * k, y + (dy - 13) * k); b.arc(x + (dx - 5) * k, y + (dy - 13) * k, r * k, 0, TAU); } b.fill(); b.fillStyle = hell; b.beginPath(); for (const [dx, dy, r] of kr) { b.moveTo(x + dx * k, y + (dy - 22) * k); b.arc(x + (dx - 12) * k, y + (dy - 24) * k, r * 0.62 * k, 0, TAU); } b.fill(); });
  b.strokeStyle = tief; b.globalAlpha = 0.65; b.lineWidth = 4 * k; b.lineCap = "round"; for (const [dx, dy, r] of [[-40, 0, 17], [36, -8, 20], [76, 14, 12]]) { b.beginPath(); b.arc(x + dx * k, y + dy * k, r * k, 0.4, 4.4); b.stroke(); } b.globalAlpha = 1;
}
const LEB = "#cf8044", LEBD = "#5a2620";
/** Lebkuchen-Arbeiter; (x, y) = Füße. arm: 0 hängt, 1 jubelt; a2: zweiter Arm; dir: Blick; sitz: Beine baumeln */
function kerl(c, x, y, k, { helm = "#ffd257", weste = CREME, arm = 0, a2 = arm, look = 0, wipp = 0, sitz = false, mund = 0 } = {}) {
  const l = layer(`fab-kerl-${helm}-${weste}-${sitz ? 1 : 0}`, -30, -96, 30, 26, b => {
    b.lineCap = "round"; const bein = (x0, y0, x1, y1) => { for (const [w, col] of [[21, LEBD], [13, LEB]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke(); } };
    if (sitz) { bein(-8, -12, -10, 12); bein(8, -12, 10, 12); } else { bein(-9, -16, -11, -9); bein(9, -16, 11, -9); }
    shape(b, box(-17, -48, 34, 38, 13), LEB, LEBD, 4.5);
    inside(b, box(-17, -48, 34, 38, 13), () => { b.fillStyle = weste; b.fillRect(-18, -50, 12, 42); b.fillRect(6, -50, 12, 42); });
    shape(b, box(-17, -48, 34, 38, 13), null, LEBD, 4.5);
    b.fillStyle = CREME; for (const dy of [-37, -25]) { b.beginPath(); b.arc(0, dy, 3.4, 0, TAU); b.fill(); }
    shape(b, ell(0, -64, 20.5, 19), LEB, LEBD, 4.5);
    b.strokeStyle = CREME; b.lineWidth = 2.6; b.beginPath(); for (let i = 0; i <= 8; i++) { const a = 0.35 + i * (Math.PI - 0.7) / 8, r = i % 2 ? 14.5 : 17; b[i ? "lineTo" : "moveTo"](Math.cos(a) * r, -64 + Math.sin(a) * r * 0.95); } b.stroke();
    shape(b, c2 => { c2.arc(0, -70, 19, Math.PI, 0); c2.closePath(); }, helm, LEBD, 4.5); shape(b, box(-25, -73, 50, 7, 3.5), helm, LEBD, 4); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-7, -81, 5, 3, -0.5, 0, TAU); b.fill();
  });
  c.save(); c.translate(x, y - wipp); c.scale(k, k); c.lineCap = "round";
  for (const [d, a] of [[-1, arm], [1, a2]]) { const w = 0.95 - a * 2.1, hx = d * (15 + Math.cos(w) * 21), hy = -40 + Math.sin(w) * 21; for (const [lw, col] of [[18, LEBD], [10, LEB]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(d * 13, -40); c.lineTo(hx, hy); c.stroke(); } }
  blit(c, l); c.fillStyle = LEBD; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 7 + look * 4, -61, 2.8, 3.6, 0, 0, TAU); c.fill(); }
  if (mund) { c.beginPath(); c.ellipse(look * 3, -52, 4.6, 4.4 * mund, 0, 0, TAU); c.fill(); } else { c.lineWidth = 2.6; c.strokeStyle = LEBD; c.beginPath(); c.arc(look * 3, -56, 5, 0.3, Math.PI - 0.3); c.stroke(); }
  c.restore();
}
/** Pfefferminz-Rad, dreht sich mit dem Band */
function minze(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.drawImage; blit(c, layer(`fab-minz-${r}`, -r - 3, -r - 3, r + 3, r + 3, b => {
    shape(b, ell(0, 0, r), "#fffaf0", null); b.fillStyle = "#ea3568"; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, Math.cos(a + 0.35) * r, Math.sin(a + 0.35) * r); b.arc(0, 0, r, a + 0.35, a + 0.98); b.quadraticCurveTo(Math.cos(a + 0.63) * r * 0.6, Math.sin(a + 0.63) * r * 0.6, 0, 0); b.fill(); } shape(b, ell(0, 0, r), null, INK, 3.5);
  })); c.restore();
}

// ---------- Boden: Tafel Schokolade ----------
const ZEILEN = [330, 349, 372, 401, 437, 482, 539, 612, 706, 830];
function tafel(b, R, pitch, fieldLines, front) {
  b.fillStyle = "#451a1c"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  const n = 14, q = (x0, x1, y0, y1, i) => [[at(x0, y0) + i, y0 + i * 0.6], [at(x1, y0) - i, y0 + i * 0.6], [at(x1, y1) - i, y1 - i * 0.6], [at(x0, y1) + i, y1 - i * 0.6]];
  for (let r = 0; r < ZEILEN.length - 1; r++) for (let i = -6; i < n + 6; i++) {
    const xa = i * W / n, xb = (i + 1) * W / n, y0 = ZEILEN[r], y1 = ZEILEN[r + 1], s = kAt(y0), g = 3.2 * s, f = 11 * s * Math.min(1, (y1 - y0) / 50);
    const o = q(xa, xb, y0, y1, g), z = q(xa, xb, y0, y1, g + f), fl = (a, col) => { b.fillStyle = col; b.beginPath(); poly(a)(b); b.fill(); };
    fl([o[0], o[1], z[1], z[0]], "#96573f"); fl([o[0], z[0], z[3], o[3]], "#824437"); fl([o[1], o[2], z[2], z[1]], "#5c2726"); fl([o[3], z[3], z[2], o[2]], "#4f2022"); fl(z, (i + r) % 2 ? "#743a31" : "#7b3f34");
    if ((i + r) % 2 && r > 0) { const mx = (z[0][0] + z[1][0] + z[2][0] + z[3][0]) / 4, my = (y0 + y1) / 2, h = (y1 - y0) * 0.24, w = 23 * s, herz = c => { c.moveTo(mx, my + h); c.bezierCurveTo(mx - w * 1.5, my, mx - w * 0.8, my - h * 1.4, mx, my - h * 0.45); c.bezierCurveTo(mx + w * 0.8, my - h * 1.4, mx + w * 1.5, my, mx, my + h); c.closePath(); }; b.fillStyle = "rgba(48,14,20,.42)"; b.beginPath(); herz(b); b.fill(); b.save(); b.translate(0, 2.4); b.strokeStyle = "rgba(205,130,96,.38)"; b.lineWidth = 2; b.beginPath(); herz(b); b.stroke(); b.restore(); }
  }
  b.fillStyle = lin(b, FT, FT + 90, [[0, "rgba(60,8,36,.6)"], [1, "rgba(60,8,36,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 90);
  // Licht der großen Fenster liegt auf der Tafel
  b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, 440, 760, "255,168,110", 0.34, 0.32); b.restore();
  fieldLines(b, "rgba(255,240,208,.86)", R);
  const r = rng(11); for (let i = 0; i < 44; i++) { const y = r(FT + 26, R.y1), x = r(R.x0, R.x1), a = r(0, 3.1), s = kAt(y); if (Math.abs(x - M) < 200) continue; b.lineCap = "round"; for (const [dy, w, col] of [[2, 5.4, "rgba(35,8,16,.5)"], [0, 4.6, ["#ffd257", ROSA, "#fff1d2", "#ff9d5c"][i % 4]]]) { b.strokeStyle = col; b.lineWidth = w * s; b.beginPath(); b.moveTo(x - Math.cos(a) * 5 * s, y - Math.sin(a) * 3 * s + dy); b.lineTo(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 3 * s + dy); b.stroke(); } }
  front(b, R, "", "#2a0a18", "", true);
}

// ---------- Kulisse ----------
const FL0 = 254, FL1 = 318;                          // Schokoladenfluss
function bogen(b, x, y1, w, h) { return c => { c.moveTo(x - w / 2, y1); c.lineTo(x - w / 2, y1 - h + w / 2); c.arc(x, y1 - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y1); c.closePath(); }; }
function halle(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, -280, FT, [[0, "#5d1240"], [0.3, "#a62a60"], [0.62, "#de5f80"], [1, "#f79b92"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
  // Waffelmuster der Wand
  b.strokeStyle = "rgba(90,10,60,.13)"; b.lineWidth = 5; b.beginPath(); for (let x = R.x0 - 700; x < R.x1 + 700; x += 62) { b.moveTo(x, -300); b.lineTo(x + 560, 260); b.moveTo(x + 560, -300); b.lineTo(x, 260); } b.stroke();
  for (const [dx, bw, bh] of [[-610, 330, 390], [610, 330, 390], [0, 700, 520]]) {
    const x = M + wx(dx), y = 262, p = bogen(b, x, y, bw, bh), top = y - bh;
    glow(b, x, y - bh * 0.5, bw * 0.95, "255,214,150", 0.5);
    shape(b, bogen(b, x, y + 4, bw + 40, bh + 20), "#ffd9a8", "#7a1d48", 5);
    b.fillStyle = lin(b, top, y, [[0, "#ffb08a"], [0.45, "#ffd696"], [1, "#fff0bf"]]); b.beginPath(); p(b); b.fill();
    inside(b, p, () => {
      if (!dx) { b.fillStyle = "rgba(255,252,226,.75)"; b.beginPath(); b.arc(x, y - 236, 178, 0, TAU); b.fill(); }
      // ferne Schornsteine und Hügel aus Sahne
      b.fillStyle = "rgba(255,170,130,.6)"; for (const [ex, r] of [[-0.42, 0.2], [-0.12, 0.26], [0.2, 0.22], [0.46, 0.25]]) { b.beginPath(); b.arc(x + ex * bw, y + 10, r * bw, 0, TAU); b.fill(); }
      b.strokeStyle = "#e58a7c"; b.lineWidth = dx ? 8 : 10; b.beginPath(); for (const e of dx ? [-0.17, 0.17] : [-0.3, 0.3]) { b.moveTo(x + e * bw, y); b.lineTo(x + e * bw, top); } for (const e of dx ? [0.4, 0.72] : [0.36, 0.66]) { b.moveTo(x - bw / 2, y - bh * e); b.lineTo(x + bw / 2, y - bh * e); } b.stroke();
    });
    b.strokeStyle = "#a8325f"; b.lineWidth = 5; b.beginPath(); p(b); b.stroke();
  }
  for (const d of [-1, 1]) for (const e of [400, 818]) saeule(b, M + d * wx(e), -300, 262, 46);
  // Dachträger
  b.fillStyle = lin(b, -300, -90, [[0, "rgba(58,8,42,.95)"], [1, "rgba(58,8,42,0)"]]); b.fillRect(R.x0, R.y0, w, -90 - R.y0);
  // Lichtbahnen
  b.save(); b.globalCompositeOperation = "lighter"; b.fillStyle = lin(b, -140, 330, [[0, "rgba(255,214,150,.0)"], [0.3, "rgba(255,214,150,.16)"], [1, "rgba(255,200,140,0)"]]); for (const e of [-340, -90, 170]) { b.beginPath(); b.moveTo(M + e, -160); b.lineTo(M + e + 130, -160); b.lineTo(M + e * 1.9 + 330, 330); b.lineTo(M + e * 1.9 + 40, 330); b.fill(); } b.restore();
}
function kessel(b) { // Kippkessel, gießt nach rechts
  const x = wx(196), y = 52;
  b.strokeStyle = K; b.lineWidth = 13; b.beginPath(); b.moveTo(x - 96, y - 40); b.lineTo(x - 96, TRAG); b.moveTo(x + 66, y - 60); b.lineTo(x + 66, TRAG); b.stroke(); b.strokeStyle = "#ffcf7a"; b.lineWidth = 6; b.setLineDash([11, 9]); b.stroke(); b.setLineDash([]);
  b.save(); b.translate(x, y); b.rotate(0.34);
  shape(b, ell(-6, -66, 128, 30), "#7a3420", K, 6);
  const p = c => { c.moveTo(-134, -66); c.bezierCurveTo(-150, 60, -92, 128, -6, 128); c.bezierCurveTo(84, 128, 142, 56, 124, -62); c.lineTo(158, -84); c.quadraticCurveTo(120, -40, -6, -36); c.quadraticCurveTo(-120, -38, -134, -66); c.closePath(); };
  shape(b, p, linX(b, -140, 140, [[0, "#b32558"], [0.3, "#ff6d8f"], [0.55, "#e33a6d"], [1, "#8f1c4d"]]), K, 6);
  inside(b, p, () => { b.fillStyle = "#ffd98f"; b.fillRect(-170, 18, 340, 16); b.fillStyle = "rgba(90,10,50,.35)"; b.fillRect(-170, 34, 340, 5); b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); b.ellipse(-84, 0, 13, 44, 0.12, 0, TAU); b.fill(); b.fillStyle = CREME; for (let k = -3; k < 4; k++) { b.beginPath(); b.arc(k * 40, 26, 5, 0, TAU); b.fill(); } });
  b.restore();
}
/** Schokostrahl aus dem Kessel in den Fluss, mit wandernden Glanzbändern */
function strahl(c, t, g) {
  const x = wx(196) + 176, y0 = 28, y1 = FL1 - 22, wob = Math.sin(t * 2.1) * 3;
  const p = q => { q.moveTo(x - 70, y0 - 8); q.bezierCurveTo(x - 22, y0 - 26, x + 30 + wob, y0 - 6, x + 36 + wob, 122); q.lineTo(x + 44, y1); q.lineTo(x - 46, y1); q.lineTo(x - 32 + wob, 138); q.bezierCurveTo(x - 32, 78, x - 48, 62, x - 84, 54); q.closePath(); };
  shape(c, p, "#7b3b26", K, 5);
  inside(c, p, () => { c.fillStyle = "#a55a38"; c.fillRect(x - 18, 50, 12, y1); c.fillStyle = "#5a2620"; c.fillRect(x + 22, 70, 26, y1); c.fillStyle = "rgba(255,214,164,.7)"; for (let k = 0; k < 3; k++) { const y = (t * 210 + k * 130) % 340 - 10; c.beginPath(); (c.roundRect ? c.roundRect(x - 14, y, 8, 52, 4) : c.rect(x - 14, y, 8, 52)); c.fill(); } });
  const sp = g < 1.4 ? Math.sin(clamp(g / 1.4, 0, 1) * Math.PI) : 0;
  for (let k = 0; k < 6; k++) { const ph = (t * 0.9 + k / 6) % 1; shape(c, ell(x - 58 + k * 23, y1 + 4 - Math.sin(ph * Math.PI) * (11 + sp * 34), 15 - ph * 4, 12 - ph * 3), "#8c4a2e", null); }
  c.fillStyle = "rgba(255,220,176,.55)"; for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(x, y1 + 8, 50 + ph * 70, 6 + ph * 7, 0, 0, TAU); c.lineWidth = 3; c.strokeStyle = "#d9966a"; c.stroke(); } c.globalAlpha = 1;
}
function fluss(b, R) {
  b.fillStyle = lin(b, FL0, FL1, [[0, "#4a1c1e"], [0.35, "#6d3324"], [1, "#8a4629"]]); b.fillRect(R.x0, FL0, R.x1 - R.x0, FL1 - FL0 + 10);
  stange(b, R.x0 - 20, FL0 - 14, R.x1 - R.x0 + 40, 14, 0, "#ffe2b8", "#c93d69", 40);
}
function ufer(b, R) { // Waffelkante und Sahnetupfen: hinterer Rand des Felds
  const x0 = R.x0, w = R.x1 - x0; b.fillStyle = "#e7a65c"; b.fillRect(x0, FL1 - 2, w, 18); b.strokeStyle = "#b46c35"; b.lineWidth = 3; b.beginPath(); for (let x = x0; x < R.x1; x += 18) { b.moveTo(x, FL1); b.lineTo(x + 16, FL1 + 16); b.moveTo(x + 16, FL1); b.lineTo(x, FL1 + 16); } b.stroke();
  b.strokeStyle = K; b.lineWidth = 4; b.beginPath(); b.moveTo(x0, FL1 - 2); b.lineTo(R.x1, FL1 - 2); b.stroke();
}
/** Watte-Maschine rechts */
function maschine(c, x, t, g, gi, calm) {
  const an = g < JUBEL && !calm, tint = an ? smooth(g / 0.3) * (1 - smooth((g - 2.4) / 1)) : 0, puls = 1 + (an ? Math.sin(g * 9) * 0.05 * Math.exp(-g) : 0) + Math.sin(t * 1.4) * 0.012;
  c.save(); c.translate(x, 96); c.scale(puls * 1.42, puls * 1.24); c.rotate(Math.sin(t * 0.8) * 0.03);
  blit(c, layer("fab-watte", -150, -110, 150, 90, b => watte(b, 0, 0, 1, ["#fff4f4", "#ffc2d6", "#f088ae"], K)));
  if (tint > 0) { c.globalAlpha = tint; blit(c, layer("fab-watte-" + gi, -150, -110, 150, 90, b => watte(b, 0, 0, 1, gi ? ["#eafcff", "#8fe6f5", "#34b9d6"] : ["#fff2dc", "#ffc182", "#f5873a"], K))); c.globalAlpha = 1; }
  c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 5; for (let k = 0; k < 3; k++) { const a = t * 1.7 + k * TAU / 3; c.beginPath(); c.ellipse(0, 4 + k * 15, 92 - k * 16, 17 - k * 3, 0, a, a + 1.1); c.stroke(); }
  c.restore();
  blit(c, layer("fab-maschine", -190, 150, 190, FT + 12, b => {
    shape(b, poly([[-128, 212], [128, 212], [104, FT + 4], [-104, FT + 4]]), linX(b, -128, 128, [[0, "#a51f53"], [0.3, "#f2557f"], [1, "#8a1b4a"]]), K, 6);
    b.fillStyle = "#ffd98f"; b.fillRect(-114, 292, 228, 12);
    shape(b, c2 => { c2.moveTo(-172, 172); c2.bezierCurveTo(-160, 232, 160, 232, 172, 172); c2.closePath(); }, linX(b, -172, 172, [[0, "#e6b06a"], [0.3, "#fff0c4"], [1, "#d08f4e"]]), K, 6);
    shape(b, box(-180, 160, 360, 18, 9), CREME, K, 5);
    shape(b, ell(0, 256, 26), CREME, K, 5); for (const [dx, col] of [[-62, "#ffd257"], [62, "#7fe0c0"]]) shape(b, ell(dx, 256, 11), col, K, 4.5);
  }), x);
  const a = -2.3 + (an ? 1.6 + Math.sin(g * 14) * 0.3 : 0.5 + Math.sin(t * 1.1) * 0.25); c.strokeStyle = HIM; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(x, 256); c.lineTo(x + Math.cos(a) * 17, 256 + Math.sin(a) * 17); c.stroke();
}

// ---------- Torte: der Spielstand zum Anfassen ----------
const UNT = FT - 4;
function lage3(b, w, h, teig, guss, tupf) { // eine Schicht: Boden mit Guss, der herunterläuft (Mitte x 0, Unterkante y 0)
  const n = Math.max(5, Math.round(w / 42)), s = w / n, d = Math.min(h * 0.62, 40);
  shape(b, box(-w / 2, -h, w, h, [10, 10, 5, 5]), linX(b, -w / 2, w / 2, [[0, shade(teig, 0.18)], [0.35, teig], [1, shade(teig, -0.3)]]), K, 5);
  const p = c => { c.moveTo(-w / 2 - 6, -h + 4); c.quadraticCurveTo(-w / 2 - 6, -h - 7, -w / 2 + 8, -h - 7); c.lineTo(w / 2 - 8, -h - 7); c.quadraticCurveTo(w / 2 + 6, -h - 7, w / 2 + 6, -h + 4); for (let k = n - 1; k >= 0; k--) { const x1 = -w / 2 + (k + 1) * s, x0 = x1 - s, l = -h + d * (0.55 + 0.45 * ((k * 0.618 + 0.3) % 1)); const r = k === n - 1 ? x1 + 6 : x1, q = k === 0 ? x0 - 6 : x0; c.lineTo(r, l - 6); c.bezierCurveTo(r - 2, l + 10, q + s * 0.45, l + 10, q + s * 0.38, l - 8); c.quadraticCurveTo(q + s * 0.2, l - 20, q, l - 13); } c.closePath(); };
  shape(b, p, linX(b, -w / 2, w / 2, [[0, shade(guss, 0.35)], [0.3, guss], [1, shade(guss, -0.22)]]), K, 4.5);
  b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); (b.roundRect ? b.roundRect(-w / 2 + 14, -h - 1, w * 0.4, 5, 3) : b.rect(-w / 2 + 14, -h - 1, w * 0.4, 5)); b.fill();
  if (tupf) for (let k = 0; k <= n; k++) { const x = -w / 2 + 10 + k * (w - 20) / n; shape(b, ell(x, -5, 11, 9), CREME, K, 3.5); }
}
function schichten(s0, s1, neu) { // Reihenfolge fest aus dem Stand; die neueste Schicht liegt oben
  const n = [s0, s1], out = []; let l = neu >= 0 && n[neu] > 0 ? (n[neu]--, neu) : -1, k = 0;
  while (n[0] + n[1] > 0) { if (!n[k]) k = 1 - k; out.push(k); n[k]--; k = 1 - k; } if (l >= 0) out.push(l); return out;
}
function torte(c, s, t) {
  const st = s.st && s.st.s ? s.st.s : [0, 0], g = s.goalT, neu = g < JUBEL && !s.calm, li = schichten(st[0] | 0, st[1] | 0, neu ? s.goalI : -1), N = li.length, hh = N ? Math.min(36, 124 / N) : 0;
  blit(c, layer("fab-torte", -300, 60, 300, FT + 14, b => {
    b.fillStyle = "rgba(60,8,36,.4)"; b.beginPath(); b.ellipse(0, UNT + 2, 286, 11, 0, 0, TAU); b.fill();
    shape(b, box(-272, UNT - 12, 544, 13, 6), CREME, K, 5);
    b.save(); b.translate(0, UNT - 12); lage3(b, 470, 84, "#8a4730", "#f0457a", true); b.restore();
    b.save(); b.translate(0, UNT - 103); lage3(b, 350, 66, "#ffd9a0", "#5e2a22", true); b.restore();
  }), M);
  const w = i => 262 - i * Math.min(20, 110 / Math.max(1, N));
  let y = UNT - 176; const jetzt = neu && g < 0.75 ? N - 1 : N;
  const malen = (i, yy, sq = 0) => { const b0 = Math.round(w(i)), h0 = Math.round(hh); c.save(); c.translate(M, yy); c.scale(1 + sq * 0.1, 1 - sq * 0.22);
    blit(c, layer(`fab-schicht-${li[i]}-${b0}-${h0}`, -150, -50, 150, 8, b => { if (h0 > 26) lage3(b, b0, h0 - 7, "#ffe0ae", TEAM[li[i]], false); else { shape(b, box(-b0 / 2, -h0, b0, h0, 6), linX(b, -b0 / 2, b0 / 2, [[0, shade(TEAM[li[i]], 0.35)], [0.3, TEAM[li[i]]], [1, shade(TEAM[li[i]], -0.22)]]), K, 4); b.fillStyle = CREME; b.fillRect(-b0 / 2 + 2, -h0 * 0.42, b0 - 4, h0 * 0.28); } })); c.restore(); };
  for (let i = 0; i < jetzt; i++) { malen(i, y, neu && i === N - 1 ? Math.sin((g - 0.75) * 16) * Math.exp(-(g - 0.75) * 5) : 0); y -= hh; }
  // Haken und Kirsche
  const kx = M + (s.calm ? 0 : Math.sin(t * 0.9) * (neu && g < 1 ? 0 : 5)); let ky = y - 40 - (s.calm ? 0 : Math.sin(t * 1.3) * 5);
  if (jetzt < N) { const yy = -30 + (y + 30) * smooth(g / 0.75) ** 1.4; malen(N - 1, yy); ky = yy - hh - 30; }
  else if (neu) ky -= Math.sin(clamp((g - 0.75) / 0.9, 0, 1) * Math.PI) * 26;
  seil(c, kx, ky - 40, M); katze(c, M);
  shape(c, q => { q.moveTo(kx, ky - 44); q.lineTo(kx, ky - 30); }, null, K, 9); 
  c.lineWidth = 5; c.strokeStyle = "#5d8f3c"; c.beginPath(); c.moveTo(kx, ky - 34); c.quadraticCurveTo(kx + 10, ky - 22, kx + 2, ky - 10); c.stroke();
  blit(c, layer("fab-kirsche", -36, -30, 36, 40, b => { shape(b, q => { q.moveTo(0, -12); q.bezierCurveTo(-34, -28, -40, 26, 0, 32); q.bezierCurveTo(40, 26, 34, -28, 0, -12); }, "#e0193f", K, 5); b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); b.ellipse(-12, 0, 5, 9, 0.5, 0, TAU); b.fill(); }), kx, ky);
  if (neu && g > 0.75 && g < 1.5) { const k = (g - 0.75) / 0.75; c.fillStyle = `rgba(255,241,210,${1 - k})`; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(M + d * (w(N - 1) / 2 + k * (30 + i * 16)), y + hh - 6 - Math.sin(k * 2.6) * i * 13, 11 - i - k * 4, 0, TAU); c.fill(); } }
}
function seil(c, x, y, xo) { c.strokeStyle = K; c.lineWidth = 7; c.beginPath(); for (const d of [-7, 7]) { c.moveTo(xo + d, TRAG + 30); c.lineTo(x + d * 0.6, y); } c.stroke(); c.strokeStyle = "#ffe2b8"; c.lineWidth = 2.6; c.stroke(); }
/** Laufkatze auf der Kranbahn */
function katze(c, x) { blit(c, layer("fab-katze", -48, TRAG - 24, 48, TRAG + 48, b => { shape(b, box(-38, TRAG + 6, 76, 32, 8), "#ffd257", K, 5); b.fillStyle = "rgba(255,255,255,.6)"; b.fillRect(-28, TRAG + 12, 44, 5); for (const d of [-22, 22]) shape(b, ell(d, TRAG - 4, 11), CREME, K, 5); shape(b, ell(0, TRAG + 24, 6), K, null); }), x); }

/** Boot: Donut mit Arbeiter */
function boot(c, x, y, t, dir, g, i) {
  const dy = Math.sin(t * 1.7 + i * 2) * 2.5; c.save(); c.translate(x, y + dy); c.rotate(Math.sin(t * 1.3 + i) * 0.04);
  kerl(c, 0, 4, 0.78, { helm: i ? ROSA : "#7fe0c0", arm: g < JUBEL ? 1 : 0.2 + 0.15 * Math.sin(t * 2.4), a2: g < JUBEL ? 1 : 0.2 - 0.15 * Math.sin(t * 2.4), look: dir, mund: g < JUBEL ? 1 : 0 });
  blit(c, layer("fab-donut" + i, -62, -20, 62, 26, b => { shape(b, box(-54, -10, 108, 30, 15), "#e2a058", K, 5); const p = q => { q.moveTo(-54, 6); q.bezierCurveTo(-56, -16, -40, -12, 0, -12); q.bezierCurveTo(40, -12, 56, -16, 54, 6); for (let k = 5; k >= 0; k--) q.quadraticCurveTo(-54 + k * 18 + 9, k % 2 ? 18 : 10, -54 + k * 18, 6); q.closePath(); }; shape(b, p, i ? "#fff1d2" : "#ff7fa6", K, 4); b.lineCap = "round"; b.lineWidth = 4; for (let k = 0; k < 6; k++) { b.strokeStyle = [HIM, "#ffd257", "#7fe0c0"][k % 3]; b.beginPath(); b.moveTo(-40 + k * 15, -4 + (k % 2) * 5); b.lineTo(-35 + k * 15, -2 + (k % 2) * 3); b.stroke(); } }));
  c.fillStyle = "#d9966a"; c.beginPath(); c.ellipse(-dir * 10, 21, 66, 4, 0, 0, TAU); c.fill(); c.restore();
}
/** Lutscher-Signal hinter jedem Bodenband: zeigt, wohin es läuft, und kündigt den Wechsel an */
function lutscher(c, o, t, el, calm) {
  const q = band(o, el), x = at(o.x + o.sign * (o.w / 2 + 24), FT + 6), y = 226, an = q.warn, dir = q.next * o.sx;
  shape(c, box(x - 5, y, 10, FT + 4 - y, 4), CREME, K, 4);
  if (q.warn) glow(c, x, y, 82, "255,190,60", 0.35 + 0.5 * (calm ? 1 : pulse(el)));
  shape(c, ell(x, y, 34), an ? (calm || pulse(el) > 0.5 ? "#ffd75e" : "#ffa52e") : HIM, K, 5.5); shape(c, ell(x, y, 25), null, an ? "#fff3c0" : "#ff8fb0", 4);
  const wip = q.warn && !calm ? Math.sin(el * 9) * 3 : 0; shape(c, poly([[-17, -6], [1, -6], [1, -16], [19, 0], [1, 16], [1, 6], [-17, 6]].map(([a, b]) => [x + (a + wip) * dir, y + b])), an ? K : CREME, null);
}
function trupp(c, s, t) {
  const g = s.goalT, ju = g < JUBEL && !s.calm, b = s.view && s.view.b, warn = s.st && (s.st.obs || []).some(o => o.per && band(o, s.el).warn), bx = b ? b.x : M;
  const schreck = KAU.some(k => k.s === 1);
  const eins = (x, y, k, i, o) => { const h = ju ? Math.abs(Math.sin(g * 6.2 + i * 1.3)) * 20 * clamp((JUBEL - g) / 0.6, 0, 1) : 0; kerl(c, x, y, k, { look: clamp((bx - x) / 260, -1, 1), wipp: o.sitz ? h * 0.3 : h, mund: ju || schreck ? 1 : 0, ...o, ...(ju ? { arm: 1, a2: 1 } : schreck && !o.hebel ? { arm: 0.86, a2: 0.86 } : {}) }); };
  // auf der Torte
  eins(M - 204, UNT - 100, 0.86, 1, { helm: "#ffd257", weste: TEAM[0], arm: 0.15, a2: 0.5 + 0.25 * Math.sin(t * 3) });
  eins(M + 206, UNT - 92, 0.86, 2, { helm: "#ffd257", weste: TEAM[1], sitz: true, arm: 0.1 });
  // am Ufer, auf der Kranbahn, am Rand der Watteschüssel
  const hoch = s.st && (s.st.obs || []).some(o => o.t === "hoch"); if (!hoch) eins(wx(1395), FT + 6, 1, 5, { helm: ROSA, weste: TEAM[1], arm: 0.1, a2: 0.3 + 0.1 * Math.sin(t * 2) });
  if (!s.still && s.y0 < -200) eins(wx(412), TRAG + 2, 0.86, 3, { helm: "#7fe0c0", weste: CREME, sitz: true, arm: 0.12, a2: 0.12 });
  { const x = wx(1696), y = 160, w = ju ? Math.sin(g * 7) * 0.25 : Math.sin(t * 1.6) * 0.1; c.save(); c.translate(x - 22, y - 58); c.rotate(-0.35 + w); shape(c, box(-3.5, -52, 7, 62, 3), CREME, K, 3.5); c.translate(0, -70); c.scale(0.3, 0.36); blit(c, layer("fab-watte", -150, -110, 150, 90, b => watte(b, 0, 0, 1, ["#fff4f4", "#ffc2d6", "#f088ae"], K))); c.restore(); eins(x, y, 0.86, 7, { helm: "#ffd257", weste: CREME, sitz: true, arm: 0.72, a2: 0.1 }); }
  // Schichtleiter mit Kelle: hebt sie, wenn die Bänder drehen
  const kx = wx(92); eins(kx, FT + 6, 1.05, 6, { helm: "#fff1d2", weste: HIM, arm: 0.1, a2: warn ? 0.95 : 0.25, hebel: true });
}
function kabine(c, t, bx, ju) { // Kranführer
  const x = wx(1352); blit(c, layer("fab-kabine", -64, TRAG + 20, 64, TRAG + 142, b => { shape(b, box(-46, TRAG + 28, 92, 100, 14), "#ffd257", K, 6); shape(b, box(-34, TRAG + 42, 68, 48, 8), "#7a2a52", K, 4.5); b.fillStyle = HIM; b.fillRect(-43, TRAG + 102, 86, 10); }), x);
  inside(c, box(x - 32, TRAG + 44, 64, 44, 6), () => kerl(c, x, TRAG + 126 - (ju ? 6 : 0), 0.86, { helm: "#7fe0c0", weste: CREME, look: clamp((bx - x) / 300, -1, 1), arm: ju ? 1 : 0.4 + 0.1 * Math.sin(t * 2.2), a2: ju ? 1 : 0.4, mund: ju ? 1 : 0 }));
}

// ---------- Hindernisse ----------
function bodenband(c, o, el, calm) {
  const { weg, warn } = band(o, el), x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, yb = G - 30, yf = G + 18, A = [[at(x0, yb), yb], [at(x1, yb), yb], [at(x1, yf), yf], [at(x0, yf), yf]], an = warn, gelb = calm || pulse(el) > 0.5 ? "#ffd84a" : "#ff9f2e";
  // Vorderkante mit Pfefferminz-Rollen
  shape(c, box(A[3][0] - 6, yf - 4, A[2][0] - A[3][0] + 12, 30, 13), "#5a1238", INK, 4.5);
  shape(c, poly(A), linX(c, x0, x1, [[0, "#c02a62"], [0.5, "#dd3b72"], [1, "#c02a62"]]), INK, 5);
  inside(c, poly(A), () => {
    const st = 62, off = (((weg * o.sx) % st) + st) % st, d = Math.sign(band(o, el).next * o.sx) * (warn ? -1 : 1), ym = (yb + yf) / 2;
    c.fillStyle = an ? gelb : "#ffdcae";
    for (let x = x0 - st * 2 + off; x < x1 + st; x += st) { const P = (e, y) => { const X = x + e * d + (d < 0 ? st : 0); c.lineTo(at(X, y), y); }; c.beginPath(); P(0, yb + 5); P(20, yb + 5); P(42, ym); P(20, yf - 5); P(0, yf - 5); P(22, ym); c.closePath(); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(A[3][0], yb, A[2][0] - A[3][0], 5);
  });
  shape(c, poly(A), null, INK, 5);
  const n = Math.round(o.w / 52); for (let k = 0; k <= n; k++) minze(c, A[3][0] + 8 + k * (A[2][0] - A[3][0] - 16) / n, yf + 11, 11, weg * o.sx / 14);
}
function hochband(c, o, q, el, calm) {
  const { weg, warn, next } = band(o, el), x = q.x - o.w / 2, y = q.y, w = o.w, h = o.h, gelb = calm || pulse(el) > 0.5 ? "#ffd84a" : "#ffab36", d = Math.sign(next * o.sx) * (warn ? -1 : 1);
  for (const e of [34, w - 34]) { seil(c, x + e, y, x + e); shape(c, box(x + e - 14, y - 15, 28, 17, 5), "#ffd257", INK, 4); }
  katze(c, q.x);
  shape(c, box(x, y, w, h, h / 2), "#c4235c", INK, 5.5);
  c.fillStyle = CREME; const st = 26, off = (((weg * o.sx) % st) + st) % st, L = w - h; for (let k = 0; k < L - 8; k += st) { const u = h / 2 + ((k + off) % (L - 8)); c.fillRect(x + u, y + 2.5, 11, 5); c.fillRect(x + w - u - 11, y + h - 7.5, 11, 5); }
  shape(c, box(x + 9, y + 9, w - 18, h - 18, (h - 18) / 2), warn ? gelb : "#ffe9c2", INK, 3);
  const s2 = 36, o2 = (((weg * o.sx) % s2) + s2) % s2, m = y + h / 2; c.fillStyle = warn ? K : HIM;
  inside(c, box(x + h, y + 10, w - 2 * h, h - 20, 4), () => { for (let k = x - s2; k < x + w + s2; k += s2) { const X = k + o2; c.beginPath(); c.moveTo(X, m - 9); c.lineTo(X + 11, m - 9); c.lineTo(X + 11 + 11 * d, m); c.lineTo(X + 11, m + 9); c.lineTo(X, m + 9); c.lineTo(X + 11 * d, m); c.fill(); } });
  for (const e of [h / 2, w - h / 2]) minze(c, x + e, m, h / 2 - 3, weg * o.sx / (h / 2));
}
/** Kaugummi an der Kranbahn. Bereit: praller Tropfen. Fängt: Hals vom Haken zum Ball. Plopp: Fetzen, dann wächst er nach */
function kaugummi(c, o, q, el, g, calm) {
  const x = q.x, y = q.y, r = o.r, s = g ? g.s : 0, e = g ? el - g.t0 : 9, B = 38, oben = y - r - 40, zug = s === 1 && BALL ? clamp((BALL.x - x) / 100, -1, 1) : 0, hx = x + zug * 12;
  katze(c, x); seil(c, hx, oben, x);
  // Greifer: gelbe Klammer, kippt zum gefangenen Ball
  const haken = () => { c.save(); c.translate(hx, oben); c.rotate(-zug * 0.22); shape(c, box(-B - 12, -9, 2 * B + 24, 19, 9), "#ffd257", INK, 5); c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(-B - 2, -4.5, 30, 4); for (const d of [-1, 1]) shape(c, ell(d * B, 1, 3.4), INK, null); c.restore(); };
  if (s === 1 && BALL) {
    const bx = BALL.x, by = BALL.y, R = (BALL.r || 24) + 12, a0 = [hx, oben + 4], dx = bx - a0[0], dy = by - a0[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = uy, ny = -ux, rest = clamp((e - REGEL.halt / 2) / (REGEL.halt / 2), 0, 1), zit = calm ? 0 : Math.sin(el * 40) * 1.8 * rest;
    const dick = clamp(15 - (d - 60) * 0.085, 4.5, 15) * (1 - rest * 0.3), P = (l, q2) => [a0[0] + ux * d * l + nx * q2, a0[1] + uy * d * l + ny * q2 + zit];
    const strang = (q0, q1, w0, w1, w2) => z => { const m = P(0.5, (q0 + q1) * 0.46), e1 = P(1 - 0.35 * R / d, q1); z.moveTo(a0[0] + q0 + w0, a0[1]); z.quadraticCurveTo(m[0] + nx * w1, m[1] + ny * w1, e1[0] + nx * w2, e1[1] + ny * w2); z.lineTo(e1[0] - nx * w2, e1[1] - ny * w2); z.quadraticCurveTo(m[0] - nx * w1, m[1] - ny * w1, a0[0] + q0 - w0, a0[1]); z.closePath(); };
    const alle = [strang(-B, -R * 0.72, 9, dick * 0.42, 8), strang(B, R * 0.72, 9, dick * 0.42, 8), strang(5, 0, 11, dick * 0.45, 17)], huell = ell(bx + ux * 4, by + uy * 4, R + 5, R - 1 + zit * 0.6, Math.atan2(uy, ux));
    c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 10; for (const h of [...alle, huell]) { c.beginPath(); h(c); c.stroke(); }
    c.fillStyle = GUM; for (const h of [...alle, huell]) { c.beginPath(); h(c); c.fill(); }
    inside(c, huell, () => { c.fillStyle = "#e23a8b"; c.beginPath(); c.ellipse(bx + 9, by + R * 0.9, R * 1.1, R * 0.6, 0, 0, TAU); c.fill(); });
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 4.5; c.beginPath(); const h0 = P(0.16, -5), h1 = P(0.5, -dick * 0.2), h2 = P(0.72, -7); c.moveTo(...h0); c.quadraticCurveTo(...h1, ...h2); c.stroke(); c.beginPath(); c.arc(bx, by, R - 3, Math.PI * 0.72, Math.PI * 1.12); c.stroke();
    haken();
    // Ansage: Bläschen in Flugrichtung laufen voll, bis es ploppt
    for (let k = 1; k <= 4; k++) { const L = 42 + k * 32, voll = clamp(e / REGEL.halt, 0, 1) * 4 >= k - 0.5; shape(c, ell(x - g.ux * L, y - Math.abs(g.uy) * L * 0.5 - k * 3, voll ? 11.5 - k : 8 - k * 0.7), voll ? "#fff" : "rgba(255,190,220,.75)", INK, voll ? 4 : 2.5); }
    return;
  }
  let k = 1; const wob = calm ? 0 : Math.sin(el * 2.6 + x) * 0.04, leer = s === 2;
  if (leer) k = e < REGEL.leer - REGEL.wachs ? 0.3 + 0.1 * Math.sin(e * 20) * Math.exp(-e * 3) : 0.3 + 0.7 * back((e - REGEL.leer + REGEL.wachs) / REGEL.wachs);
  const rx = r * 1.12 * k * (1 + wob), ry = r * 0.98 * k * (1 - wob), cy = oben + 26 + (y - oben - 26) * clamp(k, 0, 1.05), sch = calm ? 0 : Math.sin(el * 1.7 + x) * 2.5, bb = B * (0.5 + 0.5 * clamp(k, 0, 1));
  // zwei Stränge laufen zum Klumpen zusammen, dazwischen sieht man durch
  const p = z => {
    z.moveTo(x - bb - 9, oben + 4); z.bezierCurveTo(x - bb + 1, oben + 22, x - rx * 0.52, cy - ry * 1.25, x - rx * 0.8, cy - ry * 0.55); z.bezierCurveTo(x - rx * 1.3 + sch, cy + ry * 0.1, x - rx * 0.95, cy + ry * 0.92, x - rx * 0.36 + sch, cy + ry * 0.95);
    z.bezierCurveTo(x - rx * 0.1, cy + ry * 1.18, x + rx * 0.3, cy + ry * 1.12, x + rx * 0.5 + sch, cy + ry * 0.86); z.bezierCurveTo(x + rx * 1.1, cy + ry * 0.7, x + rx * 1.22 + sch, cy - ry * 0.1, x + rx * 0.8, cy - ry * 0.55); z.bezierCurveTo(x + rx * 0.52, cy - ry * 1.25, x + bb - 1, oben + 22, x + bb + 9, oben + 4); z.closePath();
  }, loch = z => { const u = cy - ry * 0.78; z.moveTo(x - bb + 11, oben + 4); z.quadraticCurveTo(x - 12, oben + 16, x - 13 + sch, u - 1); z.quadraticCurveTo(x - 3 + sch, u + 13, x + 7 + sch, u); z.quadraticCurveTo(x + 7, oben + 16, x + bb - 11, oben + 4); z.closePath(); };
  if (k > 0.9) for (const [f, l0, w0, ph] of [[0.3, 22, 11, 2]]) { const l = l0 + (calm ? 4 : 11 * Math.sin(el * 1.3 + x + ph)), tx = x + rx * f, ty = cy + ry * 0.78; shape(c, z => { z.moveTo(tx - w0 - 3, ty); z.quadraticCurveTo(tx - w0 * 0.55, ty + l * 0.6, tx - w0 * 0.62, ty + l + 6); z.arc(tx, ty + l + 6, w0 * 0.62, Math.PI, 0, true); z.quadraticCurveTo(tx + w0 * 0.55, ty + l * 0.6, tx + w0 + 3, ty); }, GUM, INK, 5); }
  c.beginPath(); p(c); if (k > 0.55) loch(c); c.fillStyle = GUM; c.fill("evenodd"); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
  inside(c, ell(x, cy + ry * 0.12, rx * 0.96, ry * 0.84), () => { c.fillStyle = "#e23a8b"; c.beginPath(); c.ellipse(x + rx * 0.2, cy + ry * 0.95, rx * 1.05, ry * 0.55, 0, 0, TAU); c.fill(); c.fillStyle = "#ff9ccb"; c.beginPath(); c.ellipse(x - rx * 0.34, cy - ry * 0.12, rx * 0.5, ry * 0.4, -0.5, 0, TAU); c.fill(); });
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x - rx * 0.46, cy - ry * 0.18, rx * 0.16, ry * 0.26, 0.7, 0, TAU); c.fill(); c.beginPath(); c.arc(x - rx * 0.2, cy - ry * 0.42, rx * 0.08, 0, TAU); c.fill();
  haken();
  if (leer && e < 0.55) { // Plopp
    const z = e / 0.55, a = 1 - z; c.globalAlpha = a; c.lineWidth = 12 * a + 2; c.strokeStyle = "#ffd0e6"; c.beginPath(); c.arc(x, y, r + 14 + eo(z) * 58, 0, TAU); c.stroke(); c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const w = i * TAU / 9 + 0.3, L = 24 + eo(z) * (58 + (i % 3) * 24), f = 1 - z * 0.7; shape(c, ell(x + Math.cos(w) * L, y + Math.sin(w) * L + z * z * 50, (16 - (i % 3) * 3) * f, (10 - (i % 3) * 1.5) * f, w), GUM, INK, 3.5); }
  }
}

export function arena({ pitch, fieldLines, front }) {
  return {
    bg(b, R) { frisch(); halle(b, R); fluss(b, R); ufer(b, R); tafel(b, R, pitch, fieldLines, front); kessel(b); },
    mid(c, s) {
      frisch(); const t = s.calm ? 2 : s.t, { x0, x1, calm } = s; KAU = (s.st && s.st.kau) || []; BALL = (s.view || s.st || {}).b || null; const ju = s.goalT < JUBEL && !calm, bx = BALL ? BALL.x : M;
      // Wattewolken ziehen durch die Halle
      if (!s.lite) { tile(c, layer("fab-wolken", 0, -340, 1900, 130, b => { b.globalAlpha = 0.95; for (const [x, y, k] of [[250, -164, 0.85], [760, -176, 0.6], [1240, 34, 0.62], [1500, -180, 1.0], [560, 66, 0.5]]) watte(b, x, y, k); }), t * 11, x0, x1); }
      // Fluss: Glanzstreifen
      tile(c, layer("fab-glanz", 0, FL0, 900, FL1, b => { b.lineCap = "round"; const r = rng(5); for (let i = 0; i < 22; i++) { const y = FL0 + 9 + (i % 6) * 9.4, x = r(40, 800), l = r(24, 90) * (0.6 + (i % 6) * 0.12); b.strokeStyle = i % 3 ? "rgba(214,140,92,.55)" : "rgba(255,218,170,.75)"; b.lineWidth = 2.6 + (i % 6) * 0.5; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 5, x + l, y); b.stroke(); } }), -t * 46, x0, x1);
      if (!s.still) for (const i of [0, 1]) { const L = x1 - x0 + 260; boot(c, x0 - 130 + ((t * 26 + i * L * 0.47 + 520) % L), FL0 + 28 + i * 12, t, 1, ju ? s.goalT : 9, i); }
      strahl(c, t, ju ? s.goalT : 9);
      maschine(c, wx(1568), t, s.goalT, s.goalI, calm);
      // Kranbahn
      blit(c, layer("fab-bahn", x0, TRAG - 6, x1, TRAG + 34, b => stange(b, x0 - 20, TRAG, x1 - x0 + 40, 26, 0), 1));
      for (const e of [-96, 66]) katze(c, wx(196) + e); if (!(s.st && (s.st.obs || []).some(o => o.t === "hoch"))) kabine(c, t, bx, ju); torte(c, s, t);
      blit(c, layer("fab-ufer", x0, FL1 - 6, x1, FT + 16, b => { ufer(b, { x0, x1 }); for (let x = Math.floor(x0 / 34) * 34; x < x1; x += 34) { shape(b, ell(x + 17, FT + 4, 17, 9), CREME, K, 4); b.fillStyle = "#fff"; b.beginPath(); b.ellipse(x + 13, FT + 1, 8, 3.4, 0, 0, TAU); b.fill(); } }));
      if (s.st && s.st.obs) for (const o of s.st.obs) if (o.t === "belt") lutscher(c, o, t, s.el, calm);
      trupp(c, s, t);
      if (ju) streusel(c, s);
    },
    lite(c, s) { this.mid(c, { ...s, lite: true }); },
    obs(c, o, q, t, el, x) {
      const calm = x && x.calm;
      if (o.t === "belt") { bodenband(c, o, el, calm); return true; }
      if (o.t === "hoch") { hochband(c, o, q, el, calm); return true; }
      if (o.t === "gum") { kaugummi(c, o, q, el, KAU[o.sign < 0 ? 0 : 1], calm); return true; }
      return false;
    },
    air(c, s) { // Puderzucker im Licht
      const t = s.calm ? 2 : s.t; c.fillStyle = "rgba(255,244,214,.75)"; c.beginPath(); for (let i = 0; i < 26; i++) { const x = s.x0 + ((i * 0.618) % 1) * (s.x1 - s.x0) + Math.sin(t * 0.6 + i) * 22, y = -60 + ((i * 0.377 + t * 0.022) % 1) * 460, r = 1.6 + (i % 3); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
    },
  };
}
/** Tor: Zuckerstreusel in Teamfarbe regnen vom Kran */
function streusel(c, s) {
  const g = s.goalT, a = clamp((JUBEL - g) / 0.8, 0, 1); c.lineCap = "round"; c.lineWidth = 7;
  [TEAM[s.goalI ? 1 : 0], CREME, "#ffd257"].forEach((col, j) => { c.strokeStyle = col; c.globalAlpha = a; c.beginPath(); for (let i = j; i < 66; i += 3) { const x = s.x0 + ((i * 0.618) % 1) * (s.x1 - s.x0), y = -120 + (g * (190 + (i % 5) * 34)) - (i % 7) * 44; if (y < TRAG + 20 || y > FT - 10) continue; const w = i + g * 5; c.moveTo(x - Math.cos(w) * 7, y - Math.sin(w) * 7); c.lineTo(x + Math.cos(w) * 7, y + Math.sin(w) * 7); } c.stroke(); }); c.globalAlpha = 1;
}

const gx = (l, s) => 881.5 + s * LAYOUTS[l].find(o => o.t === "gum").dx * 1.23;
const fang = (l, s, seit, ux, uy, L, el) => ({ kau: [0, 1].map(i => i === s ? { s: 1, t0: el - seit, ux, uy, l: L, v: 800 } : { s: 0, t0: -9 }) });
const X0 = gx(0, -1), Y0 = LAYOUTS[0][1].y;
const AKT = { t: 4, vor: 1, st: fang(0, 0, 0.5, -0.86, 0.51, 100, 4.0167), ball: { x: X0 - 86, y: Y0 + 51, vx: 0, vy: 0 }, a: { x: 760, dir: -1 }, b: { x: 1010, y: 586 } };
export const szenen = {
  ruhe: { t: 3 },
  aktion: AKT,
  plopp: { t: 4, vor: 1, st: { kau: [{ s: 2, t0: 3.88, ux: -0.86, uy: 0.5 }, { s: 0, t0: -9 }], s: [1, 0] }, ball: { x: X0 + 120, y: Y0 - 60, vx: 700, vy: -260 } },
  ansage: { t: 9.1, vor: 1, st: { s: [1, 1] }, ball: { x: 700, y: 500 } },
  tor: { t: 5, vor: 28, tor: 0, st: { s: [2, 1] }, ball: { x: 1690, y: 560, vx: 0, vy: 0 } },
  torspaet: { t: 5, vor: 70, tor: 1, st: { s: [2, 2] }, ball: { x: 60, y: 560, vx: 0, vy: 0 } },
  stand: { t: 5, st: { s: [5, 4] } },
  layout2: { layout: 1, t: 3, st: { s: [1, 0] }, ball: { x: 1330, y: 239, vx: 200, vy: 0 } },
  layout3: { layout: 2, t: 1.6, st: { s: [1, 2] }, ball: { x: 640, y: 616, vx: 300, vy: 0 } },
  lauf: { t: 3, lauf: true, vor: 8, folge: [6, 14], ball: { x: 760, y: 330, vx: -620, vy: -120 } },
  "klein-ruhe": { t: 3 },
  "klein-aktion": AKT,
  ansage2: { layout: 1, t: 7.1, vor: 1, ball: { x: 700, y: 500 } },
  "klein-layout2": { layout: 1, t: 3, ball: { x: 1330, y: 239, vx: 200, vy: 0 } },
  schnell: { t: 3, grafik: "low" },
  "klein-tor": { t: 5, vor: 28, tor: 0, st: { s: [2, 1] }, ball: { x: 1690, y: 560, vx: 0, vy: 0 } },
};
