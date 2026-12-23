// Opa Zwirbel (Entwurf 2 von 3): Schiebermütze, genäht aus seinem ersten Lederball, und ein Schnauzer, der alles kann.
// Reine Canvas-2D-Zeichnung ohne Abhängigkeiten. Alles liegt lokal: Nullpunkt = Kopfmitte, Einheit = r, Blick nach +x.
// Zusatzfelder in o (alle freiwillig): bart (Haltung), ohneBart, muetze {x,y,a}, ohneMuetze, look (Winkel), zwinker
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { haut: "#f4c5a0", leder: "#c4672a", schirm: "#8a3f1b", silber: "#f1f4fb", silber2: "#aab6d3", garn: "#ffe9bd", gold: "#ffc53d" };
const RAD = Math.PI / 180;

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), m = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => (f < 0 ? v * (1 + f) : v + (255 - v) * f) | 0);
  return `rgb(${m})`;
}
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const kontur = (c, lw) => { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); };
const misch = (a, b, k) => a + (b - a) * k;

// ---------- Schnauzer ----------
// Eine Haltung ist nur eine Reihe von Richtungen entlang des Haars (Grad, 0 = nach außen, 90 = nach oben).
// Dadurch lässt sich jede Haltung weich in jede andere überblenden (bartMix).
export const BART = {
  ruhig:   { l: 2.25, w: 0.19, h: [-26, -10, 30, 122, 300], h2: [-26, -10, 30, 122, 300] },
  froh:    { l: 2.5,  w: 0.19, h: [6, 8, 44, 134, 318], h2: [6, 8, 44, 134, 318] },
  traurig: { l: 1.36, w: 0.18, h: [-14, -44, -78, -84, -40], h2: [-14, -44, -78, -92, -104] },
  wuetend: { l: 1.62, w: 0.21, h: [0, -4, 26, 50, 58], h2: [0, -4, 26, 50, 58] },
  spann:   { l: 1.5,  w: 0.2,  h: [-20, 0, 10, 10, 0], h2: [-20, 0, 10, 10, 0] },
  hoch:    { l: 1.95, w: 0.21, h: [10, 38, 46, 20, -20], h2: [10, 38, 46, 20, -20] },
  tief:    { l: 1.95, w: 0.21, h: [-10, -34, -34, -14, 25], h2: [-10, -34, -34, -14, 25] },
};
export const bartMix = (a, b, k) => ({ l: misch(a.l, b.l, k), w: misch(a.w, b.w, k), h: a.h.map((v, i) => misch(v, b.h[i], k)), h2: a.h2.map((v, i) => misch(v, b.h2[i], k)) });

/** Mittellinie einer Hälfte: s = +1 vorn, -1 hinten; Punkte mit halber Breite */
function haar(P, s, x0, y0, zitter = 0) {
  const n = 44, H = s > 0 ? P.h : P.h2, out = []; let x = x0, y = y0;
  for (let i = 0; i <= n; i++) {
    const u = i / n, q = u * 4, j = Math.min(3, q | 0), f = q - j, k = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
    const a = (misch(H[j], H[j + 1], k) + zitter * u) * RAD, d = P.l / n;
    const w = P.w * (u < 0.22 ? 0.62 + 0.38 * Math.sin(u / 0.22 * Math.PI / 2) : Math.max(0.3, 1 - ((u - 0.22) / 0.78) ** 0.95));
    out.push({ x, y, a, w, s, u }); x += Math.cos(a) * d * s; y -= Math.sin(a) * d;
  }
  return out;
}
/** Spitze einer Hälfte (s = +1 vorn, -1 hinten) für einen Kopf der Größe r, relativ zur Kopfmitte */
export function bartSpitze(P, s, r, dir = 1) { const L = haar(P, s, 0.2 + s * 0.02, 0.36), e = L[L.length - 1]; return { x: e.x * r * dir, y: e.y * r }; }
const seite = (p, v) => [p.x + Math.sin(p.a) * p.s * p.w * v, p.y + Math.cos(p.a) * p.w * v];
function haarForm(c, L) {
  c.beginPath(); L.forEach((p, i) => { const q = seite(p, -1); i ? c.lineTo(...q) : c.moveTo(...q); });
  const e = L[L.length - 1]; c.arc(e.x, e.y, e.w, 0, TAU);
  for (let i = L.length - 1; i >= 0; i--) c.lineTo(...seite(L[i], 1));
  c.closePath();
}
/** Schnauzer allein (klebt beim Super auch am Ball oder am Gegner). Mitte (x, y), Größe r, dir, Haltung P */
export function drawBart(ctx, x, y, r, dir = 1, P = BART.ruhig, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * r, r); bart(ctx, P, 0, 0, Math.max(0.085, 2 / r), o); ctx.restore();
}
function bart(c, P, x, y, lw, { rand = true, zitter = 0, clip = false } = {}) {
  c.save(); c.lineJoin = c.lineCap = "round";
  const T = [haar(P, -1, x - 0.02, y, zitter), haar(P, 1, x + 0.02, y, -zitter)];
  if (rand) { c.save(); if (clip) { c.beginPath(); c.rect(-4, -4, 8, 8); c.arc(0, 0, 1, 0, TAU); c.clip("evenodd"); } for (const L of T) { haarForm(c, L); c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); } c.restore(); }
  for (const L of T) { haarForm(c, L); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); }
  for (const L of T) {
    haarForm(c, L); c.save(); c.fillStyle = FARBE.silber; c.fill("nonzero");
    // Schattenseite unten, zwei Haarsträhnen, Glanz
    const linie = (v, von, bis, w, col) => { c.beginPath(); let an = 0; for (const p of L) if (p.u >= von && p.u <= bis) { const q = seite(p, v); an++ ? c.lineTo(...q) : c.moveTo(...q); } c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    c.beginPath(); L.forEach((p, i) => { const q = seite(p, 1); i ? c.lineTo(...q) : c.moveTo(...q); }); for (let i = L.length - 1; i >= 0; i--) c.lineTo(...seite(L[i], 0.36)); c.closePath(); c.fillStyle = "#c3cde3"; c.fill();
    if (lw < 0.09) { linie(0.3, 0.08, 0.72, lw * 0.42, FARBE.silber2); linie(-0.32, 0.2, 0.62, lw * 0.36, "#c3cde3"); }
    c.restore();
  }
  c.restore();
}

// ---------- Leder ----------
function lederGrad(c, r) { const g = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.08, 0, 0, r * 1.15); g.addColorStop(0, "#f0a05a"); g.addColorStop(0.55, FARBE.leder); g.addColorStop(1, "#8a3f1b"); return g; }
/** Schnürung: Schlitz mit Garn-Kreuzen und zwei losen Enden */
function schnur(c, x, y, a, l, lw, t = 0, grob = false) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = "round";
  c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.lineWidth = l * 0.34; c.strokeStyle = "#54220f"; c.stroke();
  const n = grob ? 3 : 4;
  for (const [w, col] of [[l * 0.3, INK], [l * 0.17, FARBE.garn]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (let i = 0; i < n; i++) { const q = -l * 0.8 + i * l * 1.6 / (n - 1); c.moveTo(q - l * 0.05, -l * 0.36); c.lineTo(q + l * 0.05, l * 0.36); }
    c.stroke();
  }
  c.restore();
}
/** Der alte Lederball: Riemen-Felder, Naht, Schnürung */
export function drawLederball(ctx, x, y, r, a = 0, t = 0) {
  const c = ctx, lw = Math.max(0.085, 2 / r); c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
  kreis(c, 0, 0, 1 + lw * 1.5); c.fillStyle = "#fff"; c.fill(); kreis(c, 0, 0, 1); c.fillStyle = INK; c.fill();
  kreis(c, 0, 0, 1 - lw); c.fillStyle = lederGrad(c, 1); c.fill(); c.clip(); c.rotate(a);
  const naht = () => { c.beginPath(); for (const s of [-1, 1]) { c.moveTo(-1.1, s * 0.34); c.quadraticCurveTo(0, s * 0.42, 1.1, s * 0.34); c.moveTo(s * 0.4, s * 0.4); c.quadraticCurveTo(s * 0.5, s * 0.7, s * 0.36, s * 1.1); c.moveTo(-s * 0.36, s * 0.4); c.quadraticCurveTo(-s * 0.4, s * 0.7, -s * 0.26, s * 1.1); } };
  naht(); c.lineWidth = lw * 0.9; c.strokeStyle = "#5c2611"; c.stroke();
  schnur(c, 0, 0, 0, 0.52, lw, t, r < 16);
  c.restore();
}
/** Mütze aus dem Ball: bauschig, Knopf oben, Schirm nach vorn. Nullpunkt = Kopfmitte */
function muetzeForm(c, tief) {
  c.beginPath(); c.moveTo(-1.04, -0.26);
  c.bezierCurveTo(-1.5, -0.5, -1.42, -1.14, -0.8, -1.3);
  c.bezierCurveTo(-0.3, -1.46, 0.42, -1.38, 0.86, -1.12);
  c.bezierCurveTo(1.2, -0.94, 1.5, -0.74, 1.4, -0.5 + tief);
  c.quadraticCurveTo(1.3, -0.36 + tief, 1.02, -0.47 + tief);
  c.quadraticCurveTo(0.05, -0.74 + tief, -1.04, -0.26); c.closePath();
}
function schirmForm(c, tief) {
  c.beginPath(); c.moveTo(0.3, -0.62 + tief); c.quadraticCurveTo(1.0, -0.62 + tief, 1.36, -0.5 + tief);
  c.quadraticCurveTo(1.62, -0.36 + tief * 1.4, 1.52, -0.2 + tief * 1.5); c.quadraticCurveTo(1.44, -0.1 + tief * 1.5, 1.24, -0.2 + tief * 1.3);
  c.quadraticCurveTo(0.8, -0.44 + tief, 0.26, -0.5 + tief); c.closePath();
}
export function drawMuetze(ctx, x, y, r, dir = 1, a = 0, t = 0, mood = "") { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(dir * r, r); muetze(ctx, Math.max(0.085, 2 / r), t, mood, r < 34, false); ctx.restore(); }
function muetze(c, lw, t, mood, grob, aufKopf = true) {
  const tief = mood === "angry" ? 0.09 : mood === "sad" ? 0.07 : 0, w = Math.sin(t * 4.2) * 0.12;
  c.save(); c.lineJoin = c.lineCap = "round";
  // Sticker-Rand
  c.save(); if (aufKopf) { c.beginPath(); c.rect(-4, -4, 8, 8); c.arc(0, 0, 1, 0, TAU); c.clip("evenodd"); }
  for (const f of [muetzeForm, schirmForm]) { f(c, tief); c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); }
  c.restore();
  kreis(c, -0.12, -1.4, 0.12 + lw * 1.4); c.fillStyle = "#fff"; c.fill();
  schirmForm(c, tief); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = FARBE.schirm; c.fill();
  c.save(); c.clip(); c.beginPath(); c.moveTo(0.5, -0.42 + tief); c.quadraticCurveTo(1.1, -0.4 + tief, 1.5, -0.24 + tief * 1.4); c.lineWidth = 0.07; c.strokeStyle = "#b96432"; c.stroke(); c.restore();
  kreis(c, -0.12, -1.4, 0.12); c.fillStyle = FARBE.schirm; c.fill(); kontur(c, lw);
  muetzeForm(c, tief); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip();
  const g = c.createRadialGradient(-0.35, -1.22, 0.05, -0.1, -0.85, 1.35); g.addColorStop(0, "#f5ab63"); g.addColorStop(0.42, "#d57a36"); g.addColorStop(0.8, FARBE.leder); g.addColorStop(1, "#8a3f1b"); c.fillStyle = g; c.fillRect(-2, -2, 4, 3);
  // Ledernähte wie beim Ball: Felder laufen im Knopf zusammen, mit Heftstichen
  const naehte = [[-0.95, -1.15, -1.2, -0.36], [-0.66, -1.0, -0.62, -0.3], [0.7, -1.3, 1.02, -0.4]];
  for (const [a, b, e, f] of naehte) { c.beginPath(); c.moveTo(-0.12, -1.4); c.quadraticCurveTo(a, b, e, f + tief); c.lineWidth = lw * 0.75; c.strokeStyle = "#5c2611"; c.stroke(); }
  if (!grob) for (const [a, b, e, f] of naehte.slice(1)) for (let i = 2; i < 8; i++) { const u = i / 8.6, x = (1 - u) ** 2 * -0.12 + 2 * u * (1 - u) * a + u * u * e, y = (1 - u) ** 2 * -1.4 + 2 * u * (1 - u) * b + u * u * f; c.beginPath(); c.moveTo(x + 0.055, y - 0.03); c.lineTo(x + 0.11, y + 0.0); c.lineWidth = lw * 0.38; c.strokeStyle = FARBE.garn; c.stroke(); }
  c.beginPath(); c.ellipse(-0.93, -1.04, 0.2, 0.07, -0.75, 0, TAU); c.fillStyle = "rgba(255,240,215,.65)"; c.fill();
  c.restore();
  // Schnürung des alten Balls, die Enden flattern
  if (!grob) for (const [k, d] of [[0.3, -0.05], [0.12, 0.05]]) for (const [q, col] of [[0.095, INK], [0.05, FARBE.garn]]) { c.beginPath(); c.moveTo(0.42, -0.98); c.quadraticCurveTo(0.56 + d, -1.1 - k * 0.3, 0.68 + d, -0.92 + k * 0.6 + w * k); c.lineWidth = q; c.strokeStyle = col; c.stroke(); }
  schnur(c, 0.06, -0.98, 0.1, grob ? 0.4 : 0.37, lw, t, grob);
  c.restore();
}

// ---------- Kopf ----------
const STIMMUNG = { "": "ruhig", happy: "froh", sad: "traurig", angry: "wuetend" };
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, t = o.t || 0, dir = o.dir || 1, mood = o.mood || "", lw = Math.max(0.085, 2 / r), grob = r < 34;
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  // Haarbüschel hinten, silbern gekämmt
  const haarH = () => { c.beginPath(); c.moveTo(-0.7, -0.62); c.quadraticCurveTo(-1.26, -0.42, -1.2, -0.06); c.quadraticCurveTo(-1.32, 0.02, -1.17, 0.13); c.quadraticCurveTo(-1.22, 0.27, -1.02, 0.3); c.quadraticCurveTo(-0.8, 0.3, -0.7, 0); c.closePath(); };
  haarH(); c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); haarH(); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#cbd5ea"; c.fill();
  kreis(c, 0, 0, 1 + lw * 1.4); c.fillStyle = "#fff"; c.fill();
  haarH(); c.fillStyle = "#cbd5ea"; c.fill();
  kreis(c, 0, 0, 1); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-0.3, -0.3, 0.1, 0, 0, 1.05); g.addColorStop(0, shade(FARBE.haut, 0.35)); g.addColorStop(0.68, FARBE.haut); g.addColorStop(1, shade(FARBE.haut, -0.24));
  kreis(c, 0, 0, 1 - lw); c.fillStyle = g; c.fill();
  c.save(); kreis(c, 0, 0, 1 - lw); c.clip();
  // Schläfenhaar, Schatten der Mütze
  c.beginPath(); c.moveTo(-1.1, -0.6); c.lineTo(-0.5, -0.6); c.quadraticCurveTo(-0.5, -0.1, -0.66, 0.16); c.quadraticCurveTo(-0.76, 0.32, -0.86, 0.16); c.quadraticCurveTo(-0.92, 0.36, -1.1, 0.26); c.closePath(); c.fillStyle = "#e6ecf8"; c.fill(); kontur(c, lw * 0.7);
  if (!o.ohneMuetze) { c.beginPath(); c.moveTo(-1.1, -0.04); c.quadraticCurveTo(0.1, -0.56, 1.2, -0.3); c.lineTo(1.2, -1.2); c.lineTo(-1.1, -1.2); c.fillStyle = "rgba(90,30,40,.24)"; c.fill(); }
  c.restore();
  const fx = 0.2, ey = -0.13, gap = 0.31, es = 0.215, look = o.look ?? 0;
  c.globalAlpha = 0.45; c.fillStyle = "#ff6f6a"; for (const s of [-0.46, 0.5]) { c.beginPath(); c.ellipse(fx + s, 0.2, 0.17, 0.11, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  // Augen: hinten kritisch halb zu, vorn hellwach (der pfiffige Blick)
  for (const s of [-1, 1]) {
    const ex = fx + s * gap, zu = o.blink || (o.zwinker && s > 0);
    if (mood === "happy" || zu) {
      c.beginPath(); if (mood === "happy" || o.zwinker) c.arc(ex, ey + 0.07, 0.17, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(ex - 0.16, ey + 0.03); c.quadraticCurveTo(ex, ey + 0.1, ex + 0.16, ey + 0.03); } kontur(c, lw * 1.05);
      if (!grob) for (const k of [-0.05, 0.07]) { c.beginPath(); c.moveTo(ex + s * 0.25, ey + 0.05 + k); c.lineTo(ex + s * 0.33, ey + 0.03 + k * 2.2); kontur(c, lw * 0.45); }
      continue;
    }
    const auge = () => { c.beginPath(); c.ellipse(ex, ey, es * 0.86, es * (s > 0 ? 1.04 : 0.96), 0, 0, TAU); };
    auge(); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip();
    const px = ex + Math.cos(look) * 0.07, py = ey + Math.sin(look) * 0.08 + (mood === "sad" ? 0.05 : 0.01);
    kreis(c, px, py, 0.125); c.fillStyle = "#4f9a4a"; c.fill(); kontur(c, lw * 0.35); kreis(c, px + 0.01, py, 0.072); c.fillStyle = INK; c.fill(); kreis(c, px - 0.045, py - 0.05, 0.042); c.fillStyle = "#fff"; c.fill();
    if (mood === "sad") { c.beginPath(); c.ellipse(ex, ey + 0.2, 0.2, 0.08, 0, 0, TAU); c.fillStyle = "#8fd8ff"; c.fill(); }
    const lid = mood === "angry" ? 0.36 : mood === "sad" ? 0.3 : s < 0 ? 0.36 : 0.08, sch = mood === "angry" ? s * -0.12 : mood === "sad" ? s * 0.12 : 0;
    const ly = ey - es + es * 2 * lid; c.beginPath(); c.moveTo(ex - 0.3, ly - sch); c.lineTo(ex + 0.3, ly + sch); c.lineTo(ex + 0.3, -1); c.lineTo(ex - 0.3, -1); c.closePath(); c.fillStyle = "#e0a37f"; c.fill(); kontur(c, lw * 0.8);
    c.restore(); auge(); kontur(c, lw * 0.75);
  }
  // Mund unter dem Schnauzer
  const my = 0.66;
  c.beginPath();
  if (mood === "happy") {
    const maul = () => { c.beginPath(); c.moveTo(fx - 0.37, my - 0.22); c.quadraticCurveTo(fx + 0.02, my + 0.62, fx + 0.4, my - 0.22); c.closePath(); };
    maul(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff7d86"; c.beginPath(); c.ellipse(fx, my + 0.22, 0.2, 0.12, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(fx - 0.4, my - 0.24, 0.8, 0.2); c.restore(); maul(); kontur(c, lw * 0.8);
  }
  else if (mood === "sad") { c.arc(fx, my + 0.16, 0.14, Math.PI * 1.15, Math.PI * 1.85); kontur(c, lw); }
  else if (mood === "angry") { c.roundRect(fx - 0.21, my - 0.06, 0.42, 0.19, 0.06); c.fillStyle = "#fff"; c.fill(); kontur(c, lw * 0.8); c.beginPath(); c.moveTo(fx - 0.2, my + 0.035); c.lineTo(fx + 0.2, my + 0.035); c.moveTo(fx - 0.06, my - 0.05); c.lineTo(fx - 0.06, my + 0.12); c.moveTo(fx + 0.08, my - 0.05); c.lineTo(fx + 0.08, my + 0.12); kontur(c, lw * 0.4); }
  else { c.moveTo(fx - 0.13, my + 0.05); c.quadraticCurveTo(fx + 0.08, my + 0.15, fx + 0.25, my - 0.0); kontur(c, lw); }
  if (!o.ohneMuetze) { const m = o.muetze || { x: 0, y: mood === "happy" ? -0.05 - Math.abs(Math.sin(t * 6)) * 0.05 : 0, a: 0 }; c.save(); c.translate(m.x, m.y); c.rotate(m.a); muetze(c, lw, t, mood, grob); c.restore(); }
  else scheitel(c, lw);
  // Buschige Brauen: liegen über dem Mützenrand
  for (const s of [-1, 1]) {
    const ex = fx + s * (gap + 0.02), hebt = mood === "" && s > 0 ? -0.12 : mood === "happy" ? -0.07 : 0, a = mood === "angry" ? s * -0.42 : mood === "sad" ? s * 0.42 : s > 0 ? 0.05 : 0.16;
    c.save(); c.translate(ex, ey - 0.29 + hebt + (mood === "angry" ? 0.09 : 0)); c.rotate(a);
    const braue = () => { c.beginPath(); c.moveTo(-s * 0.2, 0.06); c.quadraticCurveTo(-s * 0.18, -0.11, s * 0.06, -0.11); c.quadraticCurveTo(s * 0.24, -0.1, s * 0.33, -0.02 - (mood === "angry" ? 0.07 : 0)); c.quadraticCurveTo(s * 0.24, 0.03, s * 0.23, 0.08); c.quadraticCurveTo(0, 0.03, -s * 0.2, 0.06); c.closePath(); };
    braue(); c.lineWidth = lw * 1.5; c.strokeStyle = INK; c.stroke(); c.fillStyle = FARBE.silber; c.fill(); c.restore();
  }
  // Schnauzer und Knollennase zuletzt
  const atem = Math.sin(t * 2.6) * 7, P = o.bart || BART[STIMMUNG[mood]], z = mood === "angry" ? Math.sin(t * 38) * 4 : mood === "sad" ? atem * 0.5 : atem;
  if (!o.ohneBart) bart(c, P, fx, 0.36, lw, { zitter: z, clip: true });
  else { c.beginPath(); c.moveTo(fx - 0.12, 0.42); c.quadraticCurveTo(fx, 0.36, fx + 0.12, 0.42); kontur(c, lw * 0.5); }
  c.beginPath(); c.ellipse(fx + 0.06, 0.2, 0.17, 0.15, 0, 0, TAU); c.fillStyle = "#f3a27f"; c.fill(); kontur(c, lw * 0.85);
  c.beginPath(); c.ellipse(fx + 0.01, 0.145, 0.065, 0.04, -0.4, 0, TAU); c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
  c.restore();
}
/** Ohne Mütze: ordentlich gescheiteltes Silberhaar */
function scheitel(c, lw) {
  const f = () => { c.beginPath(); c.moveTo(-1.02, -0.1); c.bezierCurveTo(-1.28, -0.9, -0.5, -1.34, 0.1, -1.2); c.bezierCurveTo(0.62, -1.3, 1.1, -0.86, 0.98, -0.36); c.quadraticCurveTo(0.8, -0.66, 0.36, -0.72); c.quadraticCurveTo(-0.3, -0.66, -0.66, -0.36); c.quadraticCurveTo(-0.84, -0.3, -1.02, -0.1); c.closePath(); };
  c.save(); c.beginPath(); c.rect(-3, -3, 6, 6); c.arc(0, 0, 1, 0, TAU); c.clip("evenodd"); f(); c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); c.restore();
  f(); c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#e6ecf8"; c.fill();
  for (const [a, b, d] of [[-0.72, -0.62, -0.1], [-0.2, -0.86, 0], [0.4, -0.88, 0.1]]) { c.beginPath(); c.moveTo(0.36, -0.74); c.quadraticCurveTo(a * 0.6 + 0.1, b - 0.34, a, b); c.lineWidth = lw * 0.45; c.strokeStyle = "#9fadcc"; c.stroke(); }
}
