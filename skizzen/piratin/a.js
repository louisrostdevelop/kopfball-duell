// Piratin, Fassung A: roter Riesenhut, goldener Zopf mit Enterhaken am Ende. Der Zopf IST das Seil des Supers.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";
import { drawStyledHead } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const ROT = "#e8203f", GOLD = "#ffcb2e", HAAR = "#ffc21f", STAHL = "#dfe8f7", HAUT = "#d08a58";
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), auf = v => 1 - (1 - cl(v)) ** 3, weich = v => { v = cl(v); return v * v * (3 - 2 * v); };
const feder = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.exp(-5 * v) * Math.cos(v * 11);
const zug = (c, col, w) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const lokal = (c, x, y, sx, sy, fn, a = 0) => { c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(sx, sy); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };

// ---------- Bausteine (Einheit: Kopfradius) ----------
/** Enterhaken: Öse bei 0,0, Spitze nach +y; Größe 1 = 0.62 hoch. lagen: weiß, Tinte, Stahl */
function haken(c, l = 0.085, rand = true) {
  const w = 0.1, arme = () => { c.beginPath(); c.moveTo(0, 0.04); c.lineTo(0, 0.6); c.moveTo(-0.42, 0.22); c.bezierCurveTo(-0.4, 0.5, -0.18, 0.62, 0, 0.62); c.bezierCurveTo(0.18, 0.62, 0.4, 0.5, 0.42, 0.22); };
  const spitzen = () => { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 0.45, 0.05); c.lineTo(s * 0.56, 0.3); c.lineTo(s * 0.29, 0.26); c.closePath(); } };
  if (rand) { arme(); zug(c, "#fff", w + l * 3.4); spitzen(); zug(c, "#fff", l * 3.4); }
  arme(); zug(c, INK, w + l * 1.9); spitzen(); zug(c, INK, l * 1.9);
  arme(); zug(c, STAHL, w); spitzen(); c.fillStyle = STAHL; c.fill();
  c.beginPath(); c.moveTo(-0.38, 0.36); c.quadraticCurveTo(-0.26, 0.56, -0.02, 0.6); zug(c, "#fff", w * 0.35);
}
/** Geflochtener Zopf entlang P(u) (u 0..1), n Glieder, am Ende rote Schleife und Haken */
function zopf(c, P, n, b0, b1, l, hakenGr = 1, winkel = null) {
  const G = [];
  for (let i = 0; i < n; i++) { const u = (i + 0.35) / n, p = P(u), q = P(u + 0.02); G.push({ x: p[0], y: p[1], a: Math.atan2(q[1] - p[1], q[0] - p[0]), b: b0 + (b1 - b0) * u }); }
  const e = P(1), v = P(0.94), a = winkel ?? Math.atan2(e[1] - v[1], e[0] - v[0]) - Math.PI / 2;
  const glied = g => { c.beginPath(); c.ellipse(g.x, g.y, g.b * 0.98, g.b * 0.86, g.a, 0, TAU); };
  G.forEach(g => { glied(g); zug(c, "#fff", l * 4.8); });
  lokal(c, e[0], e[1], hakenGr, hakenGr, () => haken(c, l / hakenGr), a);
  for (let i = n - 1; i >= 0; i--) {
    const g = G[i]; glied(g); zug(c, INK, l * 2); c.fillStyle = HAAR; c.fill();
    lokal(c, g.x, g.y, g.b, g.b, () => { // Flechtmuster: zwei Strähnen je Glied
      c.beginPath(); c.moveTo(-0.55, -0.62); c.quadraticCurveTo(0.35, -0.35, 0.5, 0); c.quadraticCurveTo(0.35, 0.35, -0.55, 0.62); zug(c, "#d98a0c", 0.2);
      c.beginPath(); c.moveTo(-0.35, -0.5); c.quadraticCurveTo(0.1, -0.45, 0.35, -0.3); zug(c, "#fff0a0", 0.16);
    }, g.a);
  }
  lokal(c, e[0], e[1], 1, 1, () => { c.beginPath(); c.roundRect(-b1 * 1.05, -0.12, b1 * 2.1, 0.17, 0.06); zug(c, INK, l * 1.9); c.fillStyle = ROT; c.fill(); }, a);
}
/** Zeichen der Piratin: Fußball über gekreuzten Knochen; Radius s */
function zeichen(c, x, y, s) {
  lokal(c, x, y, s, s, () => {
    for (const [w, col, k] of [[0.62, INK, 0.44], [0.3, "#fff", 0.27]]) for (const d of [-1, 1]) {
      c.beginPath(); c.moveTo(-1.45 * d, -0.3); c.lineTo(1.45 * d, 0.95); zug(c, col, w);
      c.fillStyle = col; for (const [ex, ey, q] of [[-1.45 * d, -0.3, -d], [1.45 * d, 0.95, d]]) for (const [ox, oy] of [[q * 0.02, -0.2 * 1], [q * 0.02, 0.2]]) { circ(c, ex + ox + q * 0.1, ey + oy, k); c.fill(); }
    }
    circ(c, 0, 0, 1); zug(c, INK, 0.36); c.fillStyle = "#fff"; c.fill();
    c.save(); circ(c, 0, 0, 0.98); c.clip(); c.fillStyle = INK; c.beginPath();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; c.lineTo(Math.cos(a) * 0.43, Math.sin(a) * 0.43); } c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; circ(c, Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0.32); c.fill(); }
    c.restore();
  });
}
/** Hut: d senkt die Spitzen; wl: Lichtseite */
function hutOben(c, d) {
  c.moveTo(1.32, -1.14 + d); c.bezierCurveTo(1.18, -0.98 + d * 0.4, 0.93, -1.0, 0.8, -1.16); c.bezierCurveTo(0.62, -1.5, 0.34, -1.68, 0, -1.68);
  c.bezierCurveTo(-0.34, -1.68, -0.62, -1.5, -0.8, -1.16); c.bezierCurveTo(-0.93, -1.0, -1.18, -0.98 + d * 0.4, -1.32, -1.14 + d);
}
function hutForm(c, d) { c.beginPath(); hutOben(c, d); c.bezierCurveTo(-1.2, -0.6 + d * 0.5, -0.68, -0.4, 0, -0.4); c.bezierCurveTo(0.68, -0.4, 1.2, -0.6 + d * 0.5, 1.32, -1.14 + d); c.closePath(); }
function hut(c, d, l, licht) {
  hutForm(c, d); const g = c.createLinearGradient(0, -1.6, 0, -0.4); g.addColorStop(0, "#ff4058"); g.addColorStop(0.55, ROT); g.addColorStop(1, "#a90f35"); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.beginPath(); hutOben(c, d); zug(c, INK, 0.42); zug(c, GOLD, 0.31);
  c.beginPath(); c.ellipse(licht * 0.42, -1.33, 0.15, 0.06, licht * 0.75, 0, TAU); c.fillStyle = "rgba(255,255,255,.55)"; c.fill();
  c.restore();
  hutForm(c, d); zug(c, INK, l); zeichen(c, 0, -0.95, 0.225);
}

// ---------- Kopf ----------
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, t = o.t || 0, m = o.mood || "", l = Math.max(2, r * 0.085) / r, X = o.extra || {}, look = o.look ?? (dir > 0 ? 0 : Math.PI), lx = Math.cos(look) * dir, ly = Math.sin(look);
  const froh = m === "happy", trau = m === "sad", wut = m === "angry", licht = -dir;
  const H = { d: trau ? 0.6 : wut ? -0.1 : froh ? -0.04 + Math.sin(t * 9) * 0.04 : Math.sin(t * 2.4) * 0.03, dy: (trau ? 0.05 : wut ? 0.06 : froh ? -0.05 - Math.abs(Math.sin(t * 5)) * 0.05 : 0) , a: (trau ? -0.03 : froh ? -0.1 : wut ? 0.05 : -0.045) };
  const mitHut = fn => lokal(c, x - H.a * 0.5 * r * dir, y + (H.dy + (X.hy || 0)) * r, dir * r, r, () => { c.translate(0, -1); c.rotate(H.a + (X.ha || 0)); c.scale(X.hs ?? 1, 1); c.translate(0, 1); fn(); });
  const back = () => {
    if (!X.ohneZopf) lokal(c, x, y, dir * r, r, () => {
      const s = X.schwung ?? (froh ? 0.75 + Math.sin(t * 9) * 0.22 : trau ? -0.12 : wut ? 0.42 + Math.sin(t * 14) * 0.05 : 0.06 + Math.sin(t * 2.4) * 0.1);
      const A = [-0.8, -0.3], ex = -1.13 - s * 0.2, ey = 0.6 - s * 0.55, C = [-1.66, -0.4];
      zopf(c, u => { const v = 1 - u; return [A[0] * v * v + 2 * C[0] * u * v + ex * u * u, A[1] * v * v + 2 * C[1] * u * v + ey * u * u]; }, 5, 0.23, 0.15, l, 0.88, 0.5 + s * 0.6);
    });
    mitHut(() => { hutForm(c, H.d); zug(c, "#fff", l * 3.8); });
  };
  const front = () => {
    lokal(c, x, y, dir * r, r, () => {
      // Haare unter dem Hut
      c.save(); circ(c, 0, 0, 1 - l * 0.9); c.clip(); c.beginPath(); c.moveTo(-1.1, 0.42); c.quadraticCurveTo(-0.8, 0.2, -0.72, -0.2); c.quadraticCurveTo(-0.15, -0.16, 0.12, -0.46); c.quadraticCurveTo(0.45, -0.24, 0.8, -0.24); c.quadraticCurveTo(0.86, 0, 1.1, 0.1); c.lineTo(1.1, -1.1); c.lineTo(-1.1, -1.1); c.closePath();
      c.fillStyle = HAAR; c.fill(); zug(c, INK, l * 0.8);
      c.beginPath(); c.moveTo(-0.86, -0.02); c.quadraticCurveTo(-0.84, -0.2, -0.78, -0.34); zug(c, "#fff0a0", 0.06); c.restore();
      gesicht();
    });
    mitHut(() => hut(c, H.d, l, licht));
    if (froh) lokal(c, x, y, dir * r, r, () => klappe(X.hy ? -0.45 : -0.68, (X.hy ? -0.5 : -0.62) + H.dy, -0.5));
  };
  const klappe = (kx, ky, a = 0) => lokal(c, kx, ky, 1, 1, () => {
    c.beginPath(); c.moveTo(-0.25, -0.17); c.quadraticCurveTo(0, -0.27, 0.25, -0.17); c.quadraticCurveTo(0.27, 0.22, 0, 0.27); c.quadraticCurveTo(-0.27, 0.22, -0.25, -0.17); c.closePath();
    if (froh) zug(c, "#fff", l * 1.1); c.fillStyle = "#222c5a"; c.fill(); zug(c, INK, l * 0.8);
    c.beginPath(); c.moveTo(-0.13, -0.08); c.lineTo(0.1, -0.1); zug(c, "#7f8fd0", 0.055);
  }, a);
  const auge = ex => {
    const es = 0.27, ey = -0.0;
    if (froh) { c.beginPath(); c.arc(ex, ey + 0.09, 0.18, Math.PI * 1.1, Math.PI * 1.9); zug(c, INK, l * 1.05); return; }
    if (o.blink) { c.beginPath(); c.moveTo(ex - 0.18, ey); c.lineTo(ex + 0.18, ey); zug(c, INK, l); return; }
    const form = () => { c.beginPath(); c.ellipse(ex, ey, es * 0.86, es, 0, 0, TAU); };
    c.save(); form(); c.fillStyle = "#fff"; c.fill(); c.clip();
    const px = ex + lx * es * 0.32, py = ey + ly * es * 0.36 + (trau ? 0.05 : 0);
    circ(c, px, py, es * 0.52); c.fillStyle = "#0fa58f"; c.fill(); circ(c, px, py, es * 0.36); c.fillStyle = INK; c.fill(); circ(c, px + licht * 0.06, py - 0.07, es * 0.17); c.fillStyle = "#fff"; c.fill();
    if (wut || trau) { c.beginPath(); c.moveTo(ex - 0.4, ey - (wut ? 0.02 : 0.24)); c.lineTo(ex + 0.4, ey - (wut ? 0.24 : -0.02)); c.lineTo(ex + 0.4, ey - 0.5); c.lineTo(ex - 0.4, ey - 0.5); c.closePath(); c.fillStyle = shade(HAUT, -0.1); c.fill(); zug(c, INK, l * 0.9); }
    c.restore(); form(); zug(c, INK, l * 0.7);
  };
  const gesicht = () => {
    // Wangen und Sommersprossen
    c.globalAlpha = 0.42; c.fillStyle = "#ff5a62"; for (const s of [-0.36, 0.64]) { circ(c, s, 0.32, 0.12); c.fill(); } c.globalAlpha = 1;
    c.fillStyle = "#8d4a28"; for (const [a, b] of [[-0.42, 0.29], [-0.31, 0.36], [0.58, 0.36], [0.69, 0.29]]) { circ(c, a, b, 0.026); c.fill(); }
    auge(0.42);
    if (froh) auge(-0.12);
    else {
      const ky = trau ? 0.1 : 0.0;
      c.beginPath(); c.moveTo(-0.96, -0.12); c.lineTo(-0.3, ky - 0.13); c.moveTo(0.06, ky - 0.13); c.lineTo(0.3, -0.46); zug(c, INK, l * 0.8); klappe(-0.12, ky, trau ? 0.14 : 0);
    }
    // Braue
    if (!froh) { c.beginPath(); if (wut) { c.moveTo(0.18, -0.19); c.lineTo(0.68, -0.36); } else if (trau) { c.moveTo(0.22, -0.36); c.lineTo(0.66, -0.23); } else { c.moveTo(0.24, -0.33); c.quadraticCurveTo(0.44, -0.42, 0.64, -0.3); } zug(c, "#8a4a0c", l * 1.3); }
    // Mund mit Goldzahn
    const mx = 0.16, my = 0.44; c.beginPath();
    if (froh) {
      const mund = () => { c.beginPath(); c.moveTo(mx - 0.38, my - 0.12); c.quadraticCurveTo(mx, my - 0.04, mx + 0.38, my - 0.12); c.bezierCurveTo(mx + 0.34, my + 0.44, mx - 0.34, my + 0.44, mx - 0.38, my - 0.12); c.closePath(); };
      mund(); c.save(); c.fillStyle = "#7a1230"; c.fill(); c.clip(); c.beginPath(); c.ellipse(mx, my + 0.32, 0.2, 0.14, 0, 0, TAU); c.fillStyle = "#ff6b7d"; c.fill(); c.fillStyle = "#fff"; c.fillRect(mx - 0.4, my - 0.2, 0.8, 0.27); c.fillStyle = GOLD; c.fillRect(mx + 0.06, my - 0.2, 0.15, 0.27); c.restore(); mund(); zug(c, INK, l * 0.85);
    } else if (trau) {
      c.moveTo(mx - 0.2, my + 0.13); c.quadraticCurveTo(mx - 0.08, my - 0.08, mx + 0.03, my + 0.02); c.quadraticCurveTo(mx + 0.13, my + 0.0, mx + 0.2, my + 0.14); zug(c, INK, l);
      const k = (t * 0.7) % 1, tx = 0.6, ty = 0.28 + k * 0.34; c.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; c.beginPath(); c.moveTo(tx, ty - 0.16); c.quadraticCurveTo(tx + 0.13, ty + 0.03, tx, ty + 0.09); c.quadraticCurveTo(tx - 0.13, ty + 0.03, tx, ty - 0.16); c.closePath(); c.fillStyle = "#7fdcff"; c.fill(); zug(c, INK, l * 0.5); c.globalAlpha = 1;
    } else if (wut) {
      const kasten = () => { c.beginPath(); c.roundRect(mx - 0.27, my - 0.08, 0.54, 0.22, 0.07); }; kasten(); c.save(); c.fillStyle = "#fff"; c.fill(); c.clip(); c.fillStyle = GOLD; c.fillRect(mx + 0.08, my - 0.1, 0.13, 0.3); c.beginPath(); for (const q of [-0.13, 0, 0.08, 0.21]) { c.moveTo(mx + q, my - 0.1); c.lineTo(mx + q, my + 0.2); } zug(c, INK, l * 0.4); c.restore(); kasten(); zug(c, INK, l * 0.85);
    } else {
      c.moveTo(mx - 0.2, my + 0.03); c.quadraticCurveTo(mx + 0.08, my + 0.17, mx + 0.33, my - 0.1); zug(c, INK, l);
      c.beginPath(); c.roundRect(mx + 0.06, my + 0.065, 0.13, 0.12, 0.03); c.fillStyle = GOLD; c.fill(); zug(c, INK, l * 0.45);
    }
  };
  drawStyledHead(c, { skin: HAUT, hair: HAAR }, { back, front, face: { eye: "slim", brow: "none", blush: false, mouth() {} } }, x, y, r, { ...o, dir });
}

// ---------- Super ----------
const T0 = 0.06, DAUER = 2.03, FLUG = 0.5, RUCK = 0.1, V0 = 500, A = 1700, VMAX = 1900;
/** Weg des Balls auf dem Seil nach s Sekunden Zug */
const weg = s => { s = Math.max(0, s); const e = (VMAX - V0) / A; return s < e ? V0 * s + A * s * s / 2 : V0 * e + A * e * e / 2 + VMAX * (s - e); };
/** Zopfseil durch Punkte: Kontur, Gold, Flechtpfeile zum Tor */
function seil(c, pts, w = 13) {
  if (pts.length < 2) return; const linie = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  c.lineCap = "round"; c.lineJoin = "round"; linie(); zug(c, INK, w + 10); linie(); zug(c, HAAR, w);
  c.beginPath(); let rest = 8;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / d, uy = (y1 - y0) / d, h = w * 0.5; for (; rest < d; rest += 22) { const x = x0 + ux * rest, y = y0 + uy * rest; c.moveTo(x - ux * h - uy * h, y - uy * h + ux * h); c.lineTo(x + ux * h, y + uy * h); c.lineTo(x - ux * h + uy * h, y - uy * h - ux * h); } rest -= d; }
  c.lineCap = "butt"; zug(c, "#b8690a", 4.5); c.lineCap = "round";
}
const gerade = (a, b, amp = 0, t = 0, n = 28) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, q = amp * Math.sin(u * Math.PI) * Math.sin(u * L / 42 - t); return [a[0] + (b[0] - a[0]) * u + nx * q, a[1] + (b[1] - a[1]) * u + ny * q]; }); };
function muenze(c, x, y, r, a) { lokal(c, x, y, r * Math.max(0.3, Math.abs(Math.cos(a))), r, () => { circ(c, 0, 0, 1); zug(c, INK, 0.5); c.fillStyle = GOLD; c.fill(); circ(c, 0, 0, 0.55); zug(c, "#c9820a", 0.2); }); }
function stoss(c, x, y, r, k, col = "#fff") { if (k <= 0 || k >= 1) return; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, q = r * (0.35 + auf(k) * 0.65); c.moveTo(x + Math.cos(a) * q * 0.62, y + Math.sin(a) * q * 0.62); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.lineCap = "round"; const w = 1 - k ** 3; zug(c, INK, 14 * w); zug(c, col, 7 * w); }
function flagge(c, x, y, h, t, k) { // Mast mit wehender Flagge; k 0..1 hochgezogen
  const H = h * feder(k), w = h * 0.86, b = h * 0.58; if (H < 4) return;
  const tuch = () => { c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; c.lineTo(x - u * w, y - H + 6 + Math.sin(u * 5 - t * 7) * 7 * u); } for (let i = 12; i >= 0; i--) { const u = i / 12; c.lineTo(x - u * w, y - H + 6 + b + Math.sin(u * 5 - t * 7) * 7 * u); } c.closePath(); };
  c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H - 6); zug(c, "#fff", 24); tuch(); zug(c, "#fff", 18);
  c.save(); c.beginPath(); c.rect(x - w - 20, y - H - 30, w + 40, H + 30); c.clip(); tuch(); zug(c, INK, 9); c.fillStyle = ROT; c.fill(); zeichen(c, x - w * 0.5, y - H + 6 + b * 0.43 + Math.sin(2.5 - t * 7) * 3.5, b * 0.24); c.restore();
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H - 6); zug(c, INK, 15); zug(c, GOLD, 6); circ(c, x, y - H - 10, 9); zug(c, INK, 8); c.fillStyle = GOLD; c.fill();
}
function superBild(c, k, F) {
  const t = k * DAUER, sx = 420, sy = F.G - 54, S = [sx + 84, 560], Z = [F.W - 46, F.latte + 50], L = Math.hypot(Z[0] - S[0], Z[1] - S[1]), ux = (Z[0] - S[0]) / L, uy = (Z[1] - S[1]) / L, an = s => [S[0] + ux * s, S[1] + uy * s];
  const th = t - T0 * DAUER, tz = th - FLUG - RUCK, s = Math.min(L - 26, weg(tz)), imTor = s >= L - 27, tTor = imTor ? tz - 0.93 : 0;   // Ball liegt am Netz an
  c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); } c.lineCap = c.lineJoin = "round";
  const schatten = (x, y, r) => { c.fillStyle = `rgba(6,30,20,${0.32 - Math.min(0.18, (F.G - y) / 1500)})`; c.beginPath(); c.ellipse(x, F.G + 2, r, r * 0.2, 0, 0, TAU); c.fill(); };
  schatten(sx, sy, 52); schatten(1350, sy, 52);
  const B = an(s), zurueck = weich((k - 0.85) / 0.09), tempo = cl(tz / 0.8);
  if (imTor) B[1] = Math.min(F.G - 24, Z[1] + 1500 * Math.max(0, tTor) ** 2);
  schatten(B[0], B[1], 24);
  // Verteidiger: schaut dem Haken nach, ihm fliegt der Ball knapp über den Kopf
  const vorbei = B[0] > 1350, gh = th < FLUG ? an(L * cl(th / FLUG)) : B, vy = sy - Math.sin(cl((k - 0.71) / 0.14) * Math.PI) * 26;
  const def = () => drawStyledHead(c, { skin: "#aab3c5", hair: "#5b6680" }, { face: { blush: false } }, 1350, vy, 54, { dir: vorbei ? 1 : -1, look: Math.atan2(gh[1] - vy, gh[0] - 1350), mood: k > 0.86 ? "sad" : "", t });
  const kopfMitte = [sx + 20, sy - 6], me = (mood, ohneZopf, extra) => kopf(c, sx, sy, 54, { dir: 1, look: Math.atan2(gh[1] - sy, gh[0] - sx), mood, t, extra: { ohneZopf, ...extra } });
  if (th < 0) { // Ausholen: der Haken kreist als Lasso über dem Hut
    def(); const a = -2.5 + k / T0 * 2.4, r = 124, hx = sx + Math.cos(a) * r, hy = sy - 60 + Math.sin(a) * r;
    c.beginPath(); c.arc(sx, sy - 60, r, a - 1.7, a - 0.25); c.globalAlpha = 0.75; zug(c, "#fff", 9); c.globalAlpha = 1;
    const pts = Array.from({ length: 15 }, (_, i) => { const u = i / 14, q = 4 * u * (1 - u) * 26; return [sx - 30 + (hx - sx + 30) * u + Math.sin(a) * q, sy - 10 + (hy - sy + 10) * u - Math.cos(a) * q]; });
    seil(c, pts, 15); lokal(c, hx, hy, 84, 84, () => haken(c, 0.075), a - Math.PI / 2);
    drawBall(c, "klassik", S[0], S[1], 24, 0); me("angry", true);
  } else {
    if (k > 0.84) flagge(c, F.W - 58, F.latte - 4, 172, t, (k - 0.84) / 0.1);
    const kopfS = an(L * cl(th / FLUG)), w = Math.atan2(uy, ux) - Math.PI / 2, biss = th > FLUG, zitter = biss ? Math.exp(-(th - FLUG) * 9) * 13 : 0;
    if (zurueck < 1) {
      const ende = zurueck > 0 ? [kopfS[0] + (sx - 90 - kopfS[0]) * zurueck, kopfS[1] + (sy - 40 - kopfS[1]) * zurueck] : kopfS;
      if (zurueck > 0) seil(c, gerade(kopfMitte, ende, 22, t * 20));
      else { seil(c, gerade(kopfMitte, S, 0, 0, 2).concat(tz > 0 ? gerade(S, imTor ? ende : B, 9 * tempo, t * 30) : [])); // hinter dem Ball schwingt es, davor ist es gespannt
        if (!imTor) seil(c, tz > 0 ? gerade(B, ende, 0, 0, 2) : gerade(S, ende, biss ? zitter : 5 * (1 - th / FLUG), t * 60)); }
      if (!biss) for (const q of [-34, 0, 34]) { const h = 90 + (q ? 0 : 50); c.beginPath(); c.moveTo(ende[0] - ux * 60 - uy * q, ende[1] - uy * 60 + ux * q); c.lineTo(ende[0] - ux * (60 + h) - uy * q, ende[1] - uy * (60 + h) + ux * q); if (q) { c.globalAlpha = 0.8; zug(c, "#fff", 6); c.globalAlpha = 1; } }
      lokal(c, ende[0] - ux * 40, ende[1] - uy * 40, 92, 92, () => haken(c, 0.075), w);
    }
    stoss(c, Z[0], Z[1], 86, (th - FLUG) / 0.32, GOLD);
    def();
    // Ball: Sog wird mit dem Tempo länger, Goldfunken springen vom Seil
    if (tz > 0 && !imTor) {
      const len = 40 + 210 * tempo, a = Math.atan2(uy, ux);
      lokal(c, B[0], B[1], 1, 1, () => { for (const [q, l, col] of [[33, 1, ROT], [25, 0.72, GOLD]]) { c.beginPath(); c.arc(0, 0, q, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(-len * l * 0.4, q * 0.8, -len * l, 0); c.quadraticCurveTo(-len * l * 0.4, -q * 0.8, 0, -q); c.closePath(); if (col === ROT) zug(c, INK, 9); c.fillStyle = col; c.fill(); } }, a);
      for (let i = 0; i < 5; i++) { const alt = ((tz * 3 + i / 5) % 1), q = Math.max(0, s - (30 + alt * 260 * tempo)), p = an(q); if (s > 60) { c.globalAlpha = 1 - alt * alt; muenze(c, p[0], p[1] - 26 - Math.sin(alt * Math.PI) * (30 + (i * 37) % 40), 10, t * 9 + i); c.globalAlpha = 1; } }
    }
    drawBall(c, "klassik", B[0], B[1], 24, s / 24);
    // Tor: Goldmünzen springen, Flagge weht auf der Latte
    if (imTor) { const q = (k - 0.8) / 0.2; stoss(c, Z[0] - 10, Z[1], 110, q / 0.6, "#fff"); for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.42 + i * 0.07), v = 420 + (i * 71) % 190, z = Math.max(0, tTor); const y = Z[1] + 20 + Math.sin(a) * v * z + 900 * z * z; if (y < F.G - 6) muenze(c, Z[0] - 20 + Math.cos(a) * v * z, y, 12, i + z * 12); } }
    me(k > 0.8 ? "happy" : "angry", zurueck < 1, zurueck < 1 ? {} : null);
  }
  c.restore();
}

// ---------- Jubel ----------
function torreaktion(c, r, k, dir) { // wirft den Hut hoch, er kreiselt und landet wieder
  const f = cl((k - 0.12) / 0.7), hoch = f > 0 && f < 1 ? 4 * f * (1 - f) : 0, land = cl((k - 0.82) / 0.18), hock = Math.sin(cl(k / 0.24) * Math.PI) * 0.12 + Math.sin(land * Math.PI) * 0.1;
  const cs = Math.cos(weich(f) * TAU * 2), dreh = Math.sqrt(0.2 + 0.8 * cs * cs);
  c.save(); c.translate(0, r); c.scale(1 + hock * 0.7, 1 - hock); c.translate(0, -r - Math.sin(f * Math.PI) * r * 0.22);
  kopf(c, 0, 0, r, { dir, look: hoch > 0.1 ? -Math.PI / 2 : dir > 0 ? 0 : Math.PI, mood: "happy", t: k * 1.2, extra: { hy: -hoch * 1.02, ha: Math.sin(f * TAU) * 0.3, hs: dreh, schwung: 0.5 + Math.sin(k * 14) * 0.35 } });
  c.restore();
}
function meister(c, r, k, dir) { // ihr Schiff taucht aus den Wellen auf, das Segel fällt, Gold regnet
  const hoch = auf(k / 0.5), seg = feder((k - 0.36) / 0.45), wieg = Math.sin(k * 9) * 0.06 * hoch, t = k * 2.4;
  c.save(); c.scale(dir, 1); c.scale(r, r); c.lineJoin = c.lineCap = "round"; const l = 0.085;
  const welle = (y, amp, ph, col) => { c.beginPath(); for (let x = -2.1; x <= 2.11; x += 0.1) c.lineTo(x, y + Math.sin(x * 3.4 + ph) * amp * (1 - (x / 2.15) ** 4)); c.quadraticCurveTo(1.7, 2.28, 0, 2.28); c.quadraticCurveTo(-1.7, 2.28, -2.1, y); c.closePath(); zug(c, "#fff", l * 3.8); zug(c, INK, l * 1.8); c.fillStyle = col; c.fill(); };
  welle(1.42, 0.12, -t * 3, "#1793d1");
  c.save(); c.beginPath(); c.rect(-4, -6, 8, 7.75); c.clip(); c.translate(0, 2.5 * (1 - hoch)); c.translate(0, 1.6); c.rotate(wieg); c.translate(0, -1.6);
  const mast = () => { c.beginPath(); c.moveTo(0, 1); c.lineTo(0, -3.25); }; mast(); zug(c, "#fff", 0.46);
  const s = seg, segel = () => { const u = -3.0 + 2.75 * s; c.beginPath(); c.moveTo(-1.55, -3.0); c.lineTo(1.55, -3.0); c.quadraticCurveTo(2.05, (u - 3) / 2, 1.8, u); c.quadraticCurveTo(0, u + 0.35 * s, -1.8, u); c.quadraticCurveTo(-2.05, (u - 3) / 2, -1.55, -3.0); c.closePath(); };
  if (s > 0.02) { segel(); zug(c, "#fff", l * 4); }
  mast(); zug(c, INK, 0.3); zug(c, "#b06a34", 0.14);
  if (s > 0.02) { segel(); c.save(); c.fillStyle = "#fff6df"; c.fill(); c.clip(); c.fillStyle = "#35c4e8"; for (const x of [-1.75, -0.86, 0.36, 1.25]) c.fillRect(x, -3.2, 0.5, 3.6); c.restore(); segel(); zug(c, INK, l * 1.2); if (s > 0.6) zeichen(c, 0, -2.35, 0.36); }
  c.beginPath(); c.moveTo(-1.65, -3.0); c.lineTo(1.65, -3.0); zug(c, "#fff", 0.42); zug(c, INK, 0.3); zug(c, "#b06a34", 0.14);
  const rumpf = () => { c.beginPath(); c.moveTo(-1.95, 0.42); c.quadraticCurveTo(-1.5, 0.78, 0, 0.78); c.quadraticCurveTo(1.35, 0.78, 2.1, 0.22); c.quadraticCurveTo(1.85, 1.9, 0.9, 2.1); c.lineTo(-1.1, 2.1); c.quadraticCurveTo(-1.8, 1.7, -1.95, 0.42); c.closePath(); };
  c.save(); c.scale(1 / r, 1 / r); kopf(c, 0, 0, r, { dir: 1, look: -0.5, mood: k < 0.3 ? "" : "happy", t: 1 + k * 1.6, extra: { ohneZopf: true } }); c.restore();
  rumpf(); zug(c, "#fff", l * 3.8); zug(c, INK, l * 2); c.save(); c.fillStyle = "#a85a2a"; c.fill(); c.clip(); c.beginPath(); c.moveTo(-1.95, 0.42); c.quadraticCurveTo(-1.5, 0.78, 0, 0.78); c.quadraticCurveTo(1.35, 0.78, 2.1, 0.22); zug(c, INK, 0.5); zug(c, GOLD, 0.36); c.beginPath(); c.moveTo(-2, 1.35); c.quadraticCurveTo(0, 1.5, 2, 1.3); zug(c, "#74371a", 0.07); c.restore();
  // Zopf mit Haken hängt als Anker über die Bordwand
  zopf(c, u => [-0.92 - 0.42 * Math.sin(u * 2.2), 0.05 + u * 0.95], 4, 0.25, 0.17, l, 0.85);
  c.restore();
  welle(1.68, 0.12, t * 3 + 1, "#2fbdf0");
  c.beginPath(); for (let x = -1.7; x <= 1.71; x += 0.1) c.lineTo(x, 1.85 + Math.sin(x * 3.4 + t * 3 + 1) * 0.12); zug(c, "#d6f6ff", 0.08);
  if (k > 0.5) for (let i = 0; i < 12; i++) { const z = (k - 0.5) * 2, p = (z * 1.1 + (i * 0.37) % 1) % 1, x = ((i * 0.618) % 1 - 0.5) * 4.5; if (Math.abs(x) > 1.35 && p < z * 1.2) muenze(c, x, -3.3 + p * 4.9, 0.17, i + z * 7); }
  c.restore();
}

export default {
  id: "piratin", name: "Käpt'n Zopf", superName: "Enterhaken",
  idee: "Ihr Zopf ist der Enterhaken: Er schießt quer übers Feld ins Tor, und der Ball saust an ihm entlang.",
  regel: "0,5 s fliegt der Haken in gerader Linie ins Tor (50 px unter die Latte), der Ball schwebt so lange. Nach 0,1 s Ruck gleitet er genau am Zopf entlang, erst 500 px/s, dann immer schneller (+1700 je s, höchstens 1900). Aus der eigenen Hälfte insgesamt rund 1,5 s.",
  abwehr: "Die Bahn ist früh zu sehen, liegt aber knapp über dem stehenden Kopf: im richtigen Moment springen. Der Zopf selbst tut nichts. Preis: angeheuert, 1,2 s rutscht ein viel zu großer Piratenhut über die Augen (35 % langsamer).",
  kopf, super: superBild, torreaktion, meister,
};
