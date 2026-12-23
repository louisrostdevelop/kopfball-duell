// Bibber: der Yeti, dem immer kalt ist. Zottelfell, zu kleine Bommelmütze, Eiszapfen an der Nase.
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const FELL = "#d3f7ee", FELL_HELL = "#f6fffb", FELL_DUNKEL = "#8bd3d0", HAUT = "#8f7be0", HAUT_DUNKEL = "#6a55bd";
const MUETZE = "#ff8a1f", MUETZE_DUNKEL = "#d95f0c", STREIF = "#ffd84a", BEERE = "#f0508c", SCHNEE = "#f4fcff", SCHATTEN = "#b5dcf4", EIS = "#a5e9ff";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const glatt = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TOP = -Math.PI / 2;

// ---------- Kopf ----------
/** Zottel-Umriss: Spitzen hängen, wehen, stehen bei Wut ab; fluff 0..1 plustert auf */
function zottel(c, r, mood, t, fluff) {
  const n = 15, wut = mood === "angry", basis = 0.97 + fluff * 0.2, P = i => { const a = TOP + (i / n) * TAU; return [Math.cos(a) * basis * r, Math.sin(a) * basis * r, a]; };
  c.beginPath(); c.moveTo(P(0)[0], P(0)[1]);
  for (let i = 1; i <= n; i++) {
    const [px, py, a] = P(i), a0 = a - TAU / n, m = a - TAU / n / 2, unten = (Math.sin(m) + 1) / 2, seite = Math.cos(m), h = hash(i + 8);
    const faellt = seite * (wut ? -0.12 : mood === "sad" ? 0.42 : 0.3) * (1 - fluff) + Math.sin(t * (wut ? 9 : 3.2) + i * 1.3) * 0.04;
    const lang = (wut ? 1.33 : 1.13 + unten * 0.16) + (h - 0.5) * 0.12, tip = mix(lang, 1.34, fluff);
    const tx = Math.cos(m + faellt) * tip * r, ty = Math.sin(m + faellt) * tip * r;
    // Locke: Oberseite bauchig, Unterseite hohl; aufgeplustert auf beiden Seiten rund
    const ob = mix(1.24, 1.38, fluff), un = mix(1.0, 1.38, fluff), q1 = basis * (seite > 0 ? ob : un), q2 = basis * (seite > 0 ? un : ob);
    c.quadraticCurveTo(Math.cos(a0 + 0.1) * q1 * r, Math.sin(a0 + 0.1) * q1 * r, tx, ty);
    c.quadraticCurveTo(Math.cos(a - 0.1) * q2 * r, Math.sin(a - 0.1) * q2 * r, px, py);
  }
  c.closePath();
}
/** Gesichtsfeld, oben mit Fransen */
function gesichtsfeld(c, r, t) {
  const w = i => Math.sin(t * 3 + i) * 0.012;
  c.beginPath(); c.moveTo(-0.52 * r, -0.2 * r);
  const F = [[-0.38, -0.2], [-0.26, -0.38], [-0.08, -0.31], [0.02, -0.42], [0.14, -0.34], [0.27, -0.42], [0.42, -0.31], [0.55, -0.38], [0.7, -0.2]];
  F.forEach(([x, y], i) => c.lineTo((x + (i % 2 ? 0 : w(i))) * r, (y - 0.08) * r));
  c.quadraticCurveTo(0.86 * r, 0.1 * r, 0.78 * r, 0.36 * r);
  c.quadraticCurveTo(0.62 * r, 0.8 * r, 0.14 * r, 0.82 * r);
  c.quadraticCurveTo(-0.4 * r, 0.8 * r, -0.54 * r, 0.36 * r);
  c.quadraticCurveTo(-0.62 * r, 0.05 * r, -0.52 * r, -0.2 * r); c.closePath();
}
function bommel(c, x, y, r, lw, t, weiss) {
  const p = () => { c.beginPath(); const n = 11; for (let i = 0; i <= n; i++) { const a = i / n * TAU + 0.2, m = a - TAU / n / 2; if (!i) c.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); else c.quadraticCurveTo(x + Math.cos(m) * r * 1.32, y + Math.sin(m) * r * 1.32, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); } c.closePath(); };
  p(); if (weiss) { c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); return; }
  c.fillStyle = STREIF; c.fill(); stroke(c, lw);
}
/** Zu kleine Strickmütze; Ursprung Mitte des Bundes */
function muetze(c, r, lw, t, wipp, L, weiss) {
  const bx = 0.13 * r + wipp * 0.13 * r, by = -0.5 * r + Math.abs(wipp) * 0.03 * r;
  const kappe = () => { c.beginPath(); c.moveTo(-0.4 * r, 0); c.bezierCurveTo(-0.42 * r, -0.34 * r, -0.16 * r, -0.5 * r, bx, by + 0.06 * r); c.bezierCurveTo(0.34 * r, -0.42 * r, 0.44 * r, -0.24 * r, 0.4 * r, 0); c.closePath(); };
  const bund = () => { c.beginPath(); c.roundRect(-0.48 * r, -0.12 * r, 0.96 * r, 0.25 * r, 0.11 * r); };
  if (weiss) { c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; kappe(); c.stroke(); bund(); c.stroke(); bommel(c, bx, by, 0.21 * r, lw, t, true); return; }
  kappe(); c.fillStyle = MUETZE; c.fill();
  c.save(); kappe(); c.clip();
  c.strokeStyle = BEERE; c.lineWidth = r * 0.085; c.beginPath();
  for (let i = -4; i <= 4; i++) c.lineTo(i * 0.12 * r, (-0.25 + (i % 2 ? 0.07 : 0)) * r); c.stroke();
  c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-L * 0.24 * r, -0.28 * r, 0.08 * r, 0.17 * r, L * 0.4, 0, TAU); c.fill();
  c.restore(); kappe(); stroke(c, lw);
  bund(); c.fillStyle = MUETZE_DUNKEL; c.fill();
  c.save(); bund(); c.clip(); c.strokeStyle = MUETZE; c.lineWidth = r * 0.07; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * 0.12 * r, -0.2 * r); c.lineTo(i * 0.12 * r, 0.2 * r); } c.stroke(); c.restore();
  bund(); stroke(c, lw);
  bommel(c, bx, by, 0.21 * r, lw, t);
  if (r > 20) { c.fillStyle = "rgba(255,255,255,.7)"; circ(c, bx - L * 0.07 * r, by - 0.07 * r, 0.055 * r); c.fill(); }
}
function augen(c, r, lw, o, mood, t) {
  const es = (r < 16 ? 0.27 : 0.235) * r, ey = -0.03 * r;
  [-1, 1].forEach(s => {
    const x = (0.14 + s * 0.255) * r;
    if (mood === "happy" || o.blink) {
      c.beginPath(); if (mood === "happy") c.arc(x, ey + es * 0.4, es * 0.72, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(x - es * 0.7, ey); c.lineTo(x + es * 0.7, ey); }
      stroke(c, lw); return;
    }
    const auge = () => { c.beginPath(); c.ellipse(x, ey, es * 0.86, es * (mood === "sad" ? 1.08 : 1), 0, 0, TAU); };
    auge(); c.fillStyle = "#fff"; c.fill();
    c.save(); auge(); c.clip();
    // traurig: riesige Kulleraugen; sonst kleine, leicht schielende Pupillen
    const p = mood === "sad" ? 0.64 : 0.45, px = x + Math.cos(o.lk) * es * 0.3 - s * es * 0.1, py = ey + Math.sin(o.lk) * es * 0.36 + (mood === "sad" ? es * 0.12 : 0);
    circ(c, px, py, es * p); c.fillStyle = INK; c.fill();
    c.fillStyle = "#fff"; circ(c, px - o.L * es * 0.17, py - es * 0.2, es * (mood === "sad" ? 0.22 : 0.15)); c.fill();
    if (mood === "sad") { circ(c, px + o.L * es * 0.22, py + es * 0.25, es * 0.11); c.fill(); }
    if (mood === "angry") { c.beginPath(); c.moveTo(x - s * es * 1.2, ey + es * -0.05); c.lineTo(x + s * es * 1.2, ey - es * 0.75); c.lineTo(x + s * es * 1.2, ey - es * 1.5); c.lineTo(x - s * es * 1.2, ey - es * 1.5); c.closePath(); c.fillStyle = HAUT_DUNKEL; c.fill(); stroke(c, lw * 0.8); }
    c.restore(); auge(); stroke(c, lw * 0.65);
  });
  if (r < 16 && mood !== "angry") return;   // ganz klein: Gesicht frei halten
  // Brauen: zwei Fellbüschel
  [-1, 1].forEach(s => {
    const x = (0.14 + s * 0.27) * r, y = ey - es * (mood === "angry" ? 1.0 : mood === "happy" ? 1.3 : 1.28) - (mood === "" && s > 0 ? r * 0.05 : 0);
    c.save(); c.translate(x, y); c.rotate(s * (mood === "angry" ? -0.42 : mood === "sad" ? 0.78 : mood === "happy" ? 0.35 : 0.62)); c.scale(s, 1);
    c.beginPath(); c.moveTo(-0.22 * r, 0.05 * r); c.quadraticCurveTo(-0.16 * r, -0.13 * r, 0.06 * r, -0.12 * r); c.lineTo(0.27 * r, -0.13 * r); c.lineTo(0.2 * r, -0.03 * r); c.lineTo(0.27 * r, 0.05 * r); c.quadraticCurveTo(0, 0.0, -0.22 * r, 0.05 * r); c.closePath();
    c.fillStyle = FELL_HELL; c.fill(); stroke(c, lw * 0.55); c.restore();
  });
}
function mund(c, r, lw, mood, t) {
  const x = (mood === "sad" ? -0.03 : mood ? 0.14 : 0.08) * r, y = 0.52 * r;
  const zahn = (zx, zy, h) => { c.beginPath(); c.moveTo(zx - 0.065 * r, zy); c.quadraticCurveTo(zx - 0.05 * r, zy - h * r, zx, zy - h * r); c.quadraticCurveTo(zx + 0.05 * r, zy - h * r, zx + 0.065 * r, zy); c.closePath(); c.fillStyle = "#fffbe8"; c.fill(); stroke(c, lw * 0.6); };
  if (mood === "happy") {
    const m = () => { c.beginPath(); c.moveTo(x - 0.4 * r, y - 0.1 * r); c.quadraticCurveTo(x, y + 0.02 * r, x + 0.4 * r, y - 0.1 * r); c.quadraticCurveTo(x + 0.33 * r, y + 0.27 * r, x, y + 0.28 * r); c.quadraticCurveTo(x - 0.33 * r, y + 0.27 * r, x - 0.4 * r, y - 0.1 * r); c.closePath(); };
    m(); c.fillStyle = "#4a1546"; c.fill(); c.save(); m(); c.clip(); c.fillStyle = BEERE; c.beginPath(); c.ellipse(x, y + 0.27 * r, 0.2 * r, 0.13 * r, 0, 0, TAU); c.fill(); c.restore(); m(); stroke(c, lw * 0.85);
    zahn(x - 0.22 * r, y + 0.19 * r, 0.15); zahn(x + 0.22 * r, y + 0.19 * r, 0.15); return;
  }
  if (mood === "sad") {   // zitternde Schnute
    c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; c.lineTo(x + u * 0.2 * r, y - 0.02 * r + u * u * 0.13 * r + Math.sin(i * 1.6 + t * 9) * 0.014 * r); } stroke(c, lw * 0.95); return;
  }
  if (mood === "angry") {
    const m = () => { c.beginPath(); c.moveTo(x - 0.34 * r, y + 0.17 * r); c.quadraticCurveTo(x - 0.3 * r, y - 0.09 * r, x, y - 0.07 * r); c.quadraticCurveTo(x + 0.3 * r, y - 0.09 * r, x + 0.34 * r, y + 0.17 * r); c.quadraticCurveTo(x, y + 0.24 * r, x - 0.34 * r, y + 0.17 * r); c.closePath(); };
    m(); c.fillStyle = "#4a1546"; c.fill(); stroke(c, lw * 0.85); zahn(x - 0.2 * r, y + 0.18 * r, 0.21); zahn(x + 0.2 * r, y + 0.18 * r, 0.21); return;
  }
  // neutral: Zähneklappern, eine Welle aus Zähnen
  const kl = Math.sin(t * 14) * 0.012 * r;
  c.beginPath(); c.roundRect(x - 0.3 * r, y - 0.07 * r, 0.6 * r, 0.2 * r, 0.09 * r); c.fillStyle = "#fffbe8"; c.fill(); stroke(c, lw * 0.8);
  c.beginPath(); c.moveTo(x - 0.27 * r, y + 0.03 * r + kl);
  for (let i = 1; i <= 6; i++) c.lineTo(x + (-0.27 + i * 0.09) * r, y + (0.03 + (i % 2 ? -0.045 : 0.045) * (i < 6 ? 1 : 0)) * r + kl); stroke(c, lw * 0.55);
}
/** Dampfwölkchen, Eiswürfel-Tränen, Nase */
function nase(c, r, lw, mood, t, L) {
  const x = 0.14 * r, y = 0.27 * r;
  if (mood !== "angry" && mood !== "happy") {   // Eiszapfen
    const len = (mood === "sad" ? 0.47 : 0.4) * r, zx = x + 0.13 * r, w = 0.115 * r;
    c.beginPath(); c.moveTo(zx - w, y); c.lineTo(zx + w * 1.1, y); c.quadraticCurveTo(zx + w * 0.95, y + len * 0.65, zx + 0.02 * r, y + len); c.quadraticCurveTo(zx - w * 0.75, y + len * 0.65, zx - w, y); c.closePath(); c.fillStyle = "#6fdcff"; c.fill(); stroke(c, lw * 0.6);
    if (r > 20) { c.strokeStyle = "#fff"; c.lineWidth = lw * 0.4; c.beginPath(); c.moveTo(zx - L * w * 0.3, y + len * 0.3); c.lineTo(zx - L * w * 0.1, y + len * 0.65); c.stroke(); }
  }
  c.beginPath(); c.ellipse(x, y, 0.2 * r, 0.145 * r, 0, 0, TAU); c.fillStyle = BEERE; c.fill(); stroke(c, lw * 0.75);
  c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(x - L * 0.07 * r, y - 0.055 * r, 0.06 * r, 0.03 * r, 0, 0, TAU); c.fill();
}
function wuerfel(c, x, y, s, a, lw) {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-s, -s, s * 2, s * 2, s * 0.35); c.fillStyle = EIS; c.fill(); stroke(c, lw); c.fillStyle = "#fff"; c.fillRect(-s * 0.55, -s * 0.55, s * 0.5, s * 0.35); c.restore();
}
function dampf(c, x, y, s, lw, a) { c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x - s * 0.6, y, s * 0.6, Math.PI * 0.5, Math.PI * 1.4); c.arc(x, y - s * 0.45, s * 0.7, Math.PI * 1.15, Math.PI * 1.9); c.arc(x + s * 0.65, y, s * 0.55, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, lw); c.restore(); }

// Zusätzlich: o.fluff 0..1 (aufgeplustert), o.hut Höhe der Mütze über dem Kopf (in r), o.ohneHut
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, mood = o.mood || (o.effort ? "angry" : ""), t = o.t || 0, lw = Math.max(1.6, r * 0.08), L = dir, fl = o.fluff || 0;
  const look = o.look ?? (dir > 0 ? 0 : Math.PI), lk = dir > 0 ? look : Math.PI - look;
  c.save(); c.lineJoin = c.lineCap = "round"; c.translate(x, y); c.scale(dir, 1);
  if (mood === "" || mood === "sad") c.translate(Math.sin(t * 17) * r * 0.012, 0);   // bibbert
  const wipp = Math.sin(t * 4) * (mood === "happy" ? 1 : 0.5) + (mood === "sad" ? 1.6 : 0);
  const hut = weiss => { if (o.ohneHut) return; c.save(); c.translate((mood === "angry" ? 0.16 : -0.2) * r, (-0.93 - fl * 0.3 - (o.hut || 0) - (mood === "happy" ? 0.06 : mood === "angry" ? 0.1 : mood === "sad" ? -0.1 : 0)) * r); c.rotate((mood === "angry" ? 0.26 : -0.24) + (o.hutDreh || 0)); c.scale(0.84, 0.98); muetze(c, r, lw, t, wipp, L, weiss); c.restore(); };
  if (mood === "angry" && r > 9) [-1, 1].forEach((s, i) => { const u = (t * 0.9 + i * 0.5) % 1; dampf(c, s * (0.98 + u * 0.22) * r, (-0.86 - u * 0.3) * r, r * (0.17 + u * 0.08), lw * 0.7, clamp((1 - u) * 3)); });
  zottel(c, r, mood, t, fl); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); hut(true);
  const g = c.createRadialGradient(-L * 0.4 * r, -0.5 * r, r * 0.1, 0, 0, r * (1.25 + fl * 0.3));
  g.addColorStop(0, FELL_HELL); g.addColorStop(0.55, FELL); g.addColorStop(1, FELL_DUNKEL);
  zottel(c, r, mood, t, fl); c.fillStyle = g; c.fill(); stroke(c, lw);
  // Fellsträhnen
  c.strokeStyle = "#5fb3b8"; c.lineWidth = lw * 0.55; c.beginPath();
  [[-0.83, -0.12, 0.2], [-0.84, 0.28, 0.24], [-0.5, 0.82, 0.14], [0.02, 0.98, 0.04], [0.55, 0.86, -0.12], [-0.7, -0.52, 0.15], [0.74, -0.56, -0.14]].forEach(([a, b, d], i) => { const w = Math.sin(t * 3 + i) * 0.02; c.moveTo((a - 0.05) * r, (b - 0.09) * r); c.quadraticCurveTo((a - 0.06) * r, (b + 0.05) * r, (a - d * 0.3 + w) * r, (b + 0.13) * r); }); c.stroke();
  // Gesicht
  c.save(); c.translate(-0.02 * r, -0.02 * r); c.scale(1.17, 1.13);
  const h = c.createRadialGradient(-L * 0.2 * r + 0.1 * r, -0.2 * r, r * 0.05, 0.14 * r, 0.2 * r, r * 0.8);
  const kalt = mood === "sad"; h.addColorStop(0, kalt ? "#9db4f2" : "#b3a3f5"); h.addColorStop(0.6, kalt ? "#7b93e0" : HAUT); h.addColorStop(1, kalt ? "#5b70bf" : HAUT_DUNKEL);
  gesichtsfeld(c, r, t); c.fillStyle = h; c.fill(); stroke(c, lw * 0.8);
  c.globalAlpha = mood === "angry" ? 0.75 : kalt ? 0.15 : 0.5; c.fillStyle = "#ff5f9a"; [-1, 1].forEach(s => { circ(c, (0.13 + s * 0.46) * r, 0.3 * r, 0.11 * r); c.fill(); }); c.globalAlpha = 1;
  mund(c, r, lw, mood, t); augen(c, r, lw, { ...o, lk, L }, mood, t); nase(c, r, lw, mood, t, L);
  if (mood === "sad" && r > 9) { const u = (t * 0.5) % 1; wuerfel(c, -0.42 * r, mix(0.24, 0.78, u) * r, 0.1 * r, u * 2, lw * 0.6); wuerfel(c, 0.68 * r, mix(0.24, 0.78, (u + 0.5) % 1) * r, 0.085 * r, -u * 2, lw * 0.6); }
  c.restore();
  hut(false);
  c.restore();
}

// ---------- Super: Schanzenschlitten ----------
const flocke = (c, x, y, s, a, col = "#fff", lw = 0) => {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = "round";
  const p = () => { c.beginPath(); for (let i = 0; i < 6; i++) { const w = i * TAU / 6, co = Math.cos(w), si = Math.sin(w); c.moveTo(0, 0); c.lineTo(co * s, si * s); for (const e of [-1, 1]) { c.moveTo(co * s * 0.55, si * s * 0.55); c.lineTo(co * s * 0.55 + Math.cos(w + e * 0.9) * s * 0.36, si * s * 0.55 + Math.sin(w + e * 0.9) * s * 0.36); } } };
  if (lw) { p(); c.lineWidth = s * 0.2 + lw * 2; c.strokeStyle = INK; c.stroke(); }
  p(); c.lineWidth = s * 0.2; c.strokeStyle = col; c.stroke(); c.restore();
};
const schneeball = (c, x, y, r) => { if (r < 2) return; circ(c, x, y, r); c.fillStyle = SCHNEE; c.fill(); stroke(c, Math.min(4, r * 0.4)); c.fillStyle = SCHATTEN; c.beginPath(); c.arc(x, y, Math.max(0, r - 2), 0.3, 2.2); c.closePath(); c.fill(); };

/** Bahn aus dem Startpunkt: Berg wächst, Abfahrt, Absprung, Segeln. Zeit in s ab Schuss. */
const T = { berg: 0.3, fahrt: 0.85, flug: 0.7 };
function plan(F, x0, y0) {
  const ziel = F.W - F.GOAL_W * 0.45, D = ziel - x0, lauf = D * 0.49;
  return { x0, y0, ziel, lauf, xl: x0 + lauf, oben: F.G - 236, tal: F.G - 34, lippe: F.G - 98, yz: F.G - 92 };
}
const AUF = 40;   // Ballmitte über dem Schnee
function schnee(P, u) { return u < 0.72 ? mix(P.oben, P.tal, glatt(u / 0.72)) : P.tal + (P.lippe - P.tal) * ((u - 0.72) / 0.28) ** 2; }
function ort(P, t) {
  if (t < T.berg) { const k = glatt(t / T.berg); return { x: P.x0, y: mix(P.y0, P.oben - AUF, k), a: 0, ph: 0, k }; }
  if (t < T.berg + T.fahrt) {
    const k = (t - T.berg) / T.fahrt, u = k ** 1.35, e = 0.012, a = Math.atan2(schnee(P, Math.min(1, u + e)) - schnee(P, Math.max(0, u - e)), P.lauf * (Math.min(1, u + e) - Math.max(0, u - e)));
    return { x: P.x0 + P.lauf * u, y: schnee(P, u) - AUF, a, ph: 1, k, u };
  }
  const k = Math.min(1, (t - T.berg - T.fahrt) / T.flug), d = P.ziel - P.xl, s = 0.75 * d, y1 = P.lippe - AUF, A = P.yz - y1 + s;
  return { x: P.xl + d * k, y: y1 - s * k + A * k * k, a: Math.atan2(-s + 2 * A * k, d) * 0.8, ph: 2, k };
}
function schlitten(c, p, t) {   // Holzschlitten, Ball sitzt drauf; Ursprung Ballmitte
  c.lineJoin = c.lineCap = "round";
  const kufe = () => { c.beginPath(); c.moveTo(-44, 36); c.lineTo(34, 36); c.quadraticCurveTo(58, 35, 53, 12); };
  kufe(); c.lineWidth = 13; c.strokeStyle = INK; c.stroke();
  c.beginPath(); for (const x of [-26, 22]) { c.moveTo(x, 34); c.lineTo(x, 24); } c.lineWidth = 13; c.stroke();
  kufe(); c.lineWidth = 6; c.strokeStyle = BEERE; c.stroke(); c.beginPath(); for (const x of [-26, 22]) { c.moveTo(x, 33); c.lineTo(x, 24); } c.stroke();
  c.beginPath(); c.roundRect(-46, 18, 94, 11, 5); c.fillStyle = "#ffb35c"; c.fill(); stroke(c, 4);
}
function ballMuetze(c) { c.save(); c.translate(-3, -20); c.rotate(-0.2); muetze(c, 36, 3.4, 0, -0.9, 1); c.restore(); }
function schal(c, t) {   // flattert hinter dem Ball
  c.lineCap = "round"; const p = v => { c.beginPath(); c.moveTo(-12, 4 + v * 5); for (let i = 1; i <= 8; i++) c.lineTo(-12 - i * 10, 4 + v * (5 + i * 1.6) + Math.sin(t * 16 - i * 0.8 + v) * i * 1.3); };
  for (const [w, col] of [[17, INK], [10, STREIF]]) for (const v of [-1, 1]) { p(v); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
}
function rampe(c, F, P, u1, hoch, t) {
  // Fertig bis u1, die Vorderkante türmt sich gerade auf; hoch 1 → 0 sackt sie zusammen
  if (hoch <= 0.12) return;
  const y = u => { const auf = u1 >= 1 ? 1 : clamp((u1 - u) / 0.2); return F.G - (F.G - schnee(P, u)) * hoch * glatt(auf); };
  const N = 48, X = u => P.x0 + P.lauf * u, ende = Math.min(1, u1);
  const form = () => {
    c.beginPath(); c.moveTo(P.x0 - 104, F.G + 12);
    c.bezierCurveTo(P.x0 - 84, F.G - 70 * hoch, P.x0 - 80, y(0) + 4, P.x0 - 30, y(0) - 1);
    for (let i = 0; i <= N; i++) c.lineTo(X(ende * i / N), y(ende * i / N));
    if (ende >= 1) { c.quadraticCurveTo(X(1) + 12, y(1) + 6, X(1) + 4, y(1) + 18); c.quadraticCurveTo(X(1) - 22, F.G - 30 * hoch, X(1) + 6, F.G + 12); }
    else c.lineTo(X(ende), F.G + 12);
    c.closePath();
  };
  c.lineJoin = "round"; form(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  const g = c.createLinearGradient(0, F.G - 240, 0, F.G + 10); g.addColorStop(0, "#fff"); g.addColorStop(0.5, SCHNEE); g.addColorStop(1, "#a7d4f2"); c.fillStyle = g; c.fill();
  c.save(); form(); c.clip();
  // Eisspur unter den Kufen und blaue Pfeile zur Schanze
  c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(X(ende * i / N), y(ende * i / N) + 9); c.lineWidth = 9; c.strokeStyle = "#7ccdf0"; c.stroke();
  for (let i = 0; i < 5; i++) { const u = 0.13 + i * 0.185; if (u > u1 - 0.17) break; const e = 0.02, a = Math.atan2(y(u + e) - y(u - e), P.lauf * 2 * e), x = X(u), tief = Math.min(46, (F.G - y(u)) * 0.52 + 12); c.save(); c.translate(x, y(u) + tief); c.rotate(a); const s = Math.min(17, (F.G - y(u)) * 0.24 + 4); c.beginPath(); c.moveTo(-s, -s); c.lineTo(s * 0.35, 0); c.lineTo(-s, s); c.lineWidth = 9; c.lineCap = "round"; c.strokeStyle = MUETZE; c.stroke(); c.restore(); }
  c.fillStyle = "rgba(120,185,230,.45)"; [[-28, 100, 34], [20, 172, 26], [120, 205, 30]].forEach(([dx, dy, w]) => { c.beginPath(); c.ellipse(P.x0 + dx, F.G - 236 * hoch + dy, w, 7, 0, 0, TAU); c.fill(); });
  c.restore();
  // rollende Schneebälle an der wachsenden Kante
  if (u1 < 1) for (let i = 0; i < 5; i++) schneeball(c, X(Math.max(0, u1 - 0.02 - i * 0.035)) + 6, F.G - 8 - i * 9 - Math.abs(Math.sin(t * 11 + i * 2)) * 16, 13 + hash(i) * 8);
  if (u1 >= 1 && hoch > 0.6) fahne(c, X(1) - 6, y(1) + 4, t);
}
function fahne(c, x, y, t) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 62); c.lineWidth = 9; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#fff"; c.stroke();
  const w = Math.sin(t * 9) * 4; c.beginPath(); c.moveTo(x + 2, y - 64); c.quadraticCurveTo(x + 20, y - 62 + w, x + 38, y - 50 + w); c.lineTo(x + 2, y - 36); c.closePath(); c.fillStyle = MUETZE; c.fill(); stroke(c, 4);
}
function spur(c, P, t) {   // Schneeschweif mit Flocken entlang der Bahn
  const B = []; for (let i = 0; i <= 26; i++) { const s = t - i * 0.016; if (s < T.berg) break; const p = ort(P, s); B.push({ ...p, i }); }
  if (B.length < 3) return;
  const n = B.length, flug = ort(P, t).ph === 2;
  const zunge = (w, len) => { const Q = B.slice(0, Math.max(3, Math.ceil(n * len))); c.beginPath(); for (const s of [1, -1]) (s > 0 ? Q : [...Q].reverse()).forEach(p => { const b = w * (1 - p.i / Q.length) ** 0.7; c.lineTo(p.x + Math.sin(p.a) * b * s, p.y + 8 - Math.cos(p.a) * b * s); }); c.closePath(); };
  if (flug) { c.lineJoin = "round"; zunge(33, 1); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#6fcdf2"; c.fill(); zunge(23, 0.85); c.fillStyle = SCHNEE; c.fill(); }
  const erst = Math.floor(t / 0.05);
  for (let j = 0; j < 9; j++) { const id = erst - j, s = id * 0.05, alt = (t - s) / 0.45; if (s < T.berg || alt > 1) continue; const p = ort(P, s), z = hash(id); c.globalAlpha = clamp((1 - alt) * 2);
    const px = p.x - 20, py = p.y + (p.ph === 1 ? 26 - (30 + z * 50) * Math.sin(alt * 2.6) : (z - 0.5) * 90 + alt * 30);
    if (id % 2) flocke(c, px, py, 15 + z * 7, z * 6 + alt, "#fff", 2.5); else schneeball(c, px, py, (9 + z * 7) * (1 - alt * 0.4)); }
  c.globalAlpha = 1;
}
function verteidiger(c, x, y, r, look, mund) {
  const lw = r * 0.085; circ(c, x, y, r + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, x, y, r - lw / 2); c.fillStyle = "#aab4c4"; c.fill(); stroke(c, lw);
  for (const s of [-1, 1]) { const ex = x - 8 + s * 15; c.beginPath(); c.ellipse(ex, y - 4, 10, 13, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, ex + Math.cos(look) * 4, y - 4 + Math.sin(look) * 6, 5); c.fillStyle = INK; c.fill(); }
  c.beginPath(); if (mund) c.ellipse(x - 8, y + 26, 7, 9, 0, 0, TAU); else { c.moveTo(x - 17, y + 24); c.lineTo(x + 2, y + 24); } if (mund) { c.fillStyle = INK; c.fill(); } stroke(c, 4);
}

function superBild(c, k, F) {
  c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
  const ges = T.berg + T.fahrt + T.flug, t = k / 0.8 * ges, P = plan(F, 512, F.G - 74), p = ort(P, t), nach = clamp((k - 0.8) / 0.2);
  const kopfY = F.G - 58, vx = 1350;
  const u1 = p.ph === 0 ? 0.2 + p.k * 0.12 : p.ph === 1 ? Math.max(0.32, p.u + 0.34) : 1.01;
  const hoch = p.ph === 0 ? (F.G - p.y - AUF) / 236 : p.ph === 1 ? 1 : 1 - glatt((t - T.berg - T.fahrt - 0.15) / 0.45);
  rampe(c, F, P, u1, hoch, t);
  if (p.ph === 2) [0.04, 0.09, 0.13, 0.5, 0.54, 0.93, 0.98].forEach((u, i) => schneeball(c, P.x0 - 30 + u * P.lauf, F.G - 4, (i % 3 === 1 ? 24 : 15) * (1 - hoch) * clamp(1 - nach * 1.3) - 3));   // Reste schmelzen
  const hub = Math.sin(clamp((k - 0.62) / 0.3) * Math.PI) * 60;
  verteidiger(c, vx, kopfY - hub, 54, Math.atan2(p.y - kopfY + hub, p.x - vx), p.ph === 2);
  kopf(c, 400, kopfY - (nach ? Math.abs(Math.sin(nach * 6)) * 40 : 0), 54, { dir: 1, look: Math.atan2(p.y - kopfY, p.x - 400), mood: k > 0.75 ? "happy" : k < 0.12 ? "angry" : "", t });
  if (nach < 0.02) spur(c, P, t);
  c.save(); c.translate(p.x, p.y + nach * 26); c.rotate(p.a * (1 - nach)); if (p.ph) schal(c, t); schlitten(c); drawBall(c, "klassik", 0, 0, 24, p.x / 40 * (p.ph ? 0.12 : 0)); ballMuetze(c); c.restore();
  if (nach > 0) {   // plumpst in einen Schneehaufen, Pulverschnee stiebt aus dem Tor
    [[-66, 14], [-44, 22], [-14, 28], [18, 24], [40, 16], [-28, 16], [4, 18]].forEach(([dx, q]) => schneeball(c, P.ziel + dx, F.G - q * 0.55, glatt(nach * 4) * q));
    c.globalAlpha = clamp((1 - nach) * 5);
    for (let i = 0; i < 13; i++) { const z = hash(i), a = -Math.PI * (0.42 + 0.55 * i / 12), d = 40 + glatt(nach * 1.5) * (70 + z * 110), x = P.ziel - 20 + Math.cos(a) * d, y = P.yz + 30 + Math.sin(a) * d; if (i % 2) flocke(c, x, y, 18 + z * 6, i + nach, "#fff", 3); else schneeball(c, x, y, 9 + z * 9); }
    c.globalAlpha = 1;
  }
  c.restore();
}

// ---------- Tor: schüttelt sich wie ein nasser Hund und wird zur Plusterkugel ----------
function torreaktion(c, r, k, dir) {
  const t = k * 2.4, sch = clamp(k / 0.45), puff = k < 0.42 ? 0 : k < 0.55 ? (k - 0.42) / 0.13 * 1.15 : 1, dreh = k < 0.42 ? Math.sin(k * 60) * 0.32 * Math.sin(sch * Math.PI) : 0;
  const huepf = Math.abs(Math.sin(clamp((k - 0.42) / 0.58) * Math.PI * 2)) * r * 0.35, hut = Math.sin(clamp((k - 0.42) / 0.5) * Math.PI) * 0.75;
  c.save(); c.lineJoin = "round";
  c.fillStyle = "rgba(10,18,48,.25)"; c.beginPath(); c.ellipse(0, r * 1.45, r * (1 + puff * 0.2), r * 0.13, 0, 0, TAU); c.fill();
  for (let i = 0; i < 12; i++) { const z = hash(i), d = clamp(k * 1.7 - z * 0.35), a = i * TAU / 12 + z; if (d <= 0 || d >= 1) continue; c.globalAlpha = clamp((1 - d) * 2.5); const x = Math.cos(a) * r * (1 + d * 0.75), y = Math.sin(a) * r * (1.1 + d * 0.9) + d * d * r * 0.3; if (i % 3) schneeball(c, x, y, r * 0.09 * (1 + z)); else flocke(c, x, y, r * 0.2, a + d * 2, "#fff", 2); }
  c.globalAlpha = 1; c.translate(0, r * 0.1 - huepf); c.rotate(dreh);
  c.scale(1 + Math.sin(k * 60) * 0.03 * (k < 0.42 ? 1 : 0), 1);
  kopf(c, 0, 0, r, { dir, mood: "happy", t, fluff: puff, hut, hutDreh: hut * 0.5 });
  c.restore();
}

// ---------- Meister: der Pokal wird zur heißen Badewanne ----------
function pokal(c, s, hinten) {
  const G1 = "#ffd23f", G2 = "#f2a01c", schale = () => { c.beginPath(); c.moveTo(-1.45 * s, 0); c.bezierCurveTo(-1.4 * s, 1.15 * s, -0.7 * s, 1.4 * s, -0.25 * s, 1.45 * s); c.lineTo(0.25 * s, 1.45 * s); c.bezierCurveTo(0.7 * s, 1.4 * s, 1.4 * s, 1.15 * s, 1.45 * s, 0); c.closePath(); };
  if (hinten) {
    for (const [w, col] of [[0.42 * s, INK], [0.24 * s, G2]]) for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * 1.35 * s, 0.22 * s); c.bezierCurveTo(e * 2.15 * s, 0.05 * s, e * 2.05 * s, 0.95 * s, e * 1.15 * s, 0.85 * s); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, 1.45 * s, 0.26 * s, 0, 0, TAU); c.fillStyle = "#7a3f1c"; c.fill(); stroke(c, s * 0.09); return;
  }
  c.beginPath(); c.roundRect(-0.2 * s, 1.4 * s, 0.4 * s, 0.35 * s, 0.05 * s); c.fillStyle = G2; c.fill(); stroke(c, s * 0.09); c.beginPath(); c.roundRect(-0.7 * s, 1.68 * s, 1.4 * s, 0.3 * s, 0.1 * s); c.fillStyle = HAUT; c.fill(); stroke(c, s * 0.09);
  const g = c.createLinearGradient(-1.45 * s, 0, 1.45 * s, 0); g.addColorStop(0, "#ffe98a"); g.addColorStop(0.45, G1); g.addColorStop(1, G2);
  schale(); c.fillStyle = g; c.fill(); stroke(c, s * 0.09); flocke(c, 0, 0.72 * s, 0.38 * s, 0.52, "#fff", s * 0.05);
  c.strokeStyle = "#fffbe0"; c.lineWidth = 0.1 * s; c.beginPath(); c.moveTo(-1.12 * s, 0.35 * s); c.quadraticCurveTo(-1.02 * s, 0.8 * s, -0.78 * s, 1.05 * s); c.stroke();
}
function meister(c, r, k, dir) {
  const t = k * 4, kommt = glatt((k - 0.24) / 0.14), rein = clamp((k - 0.26) / 0.3), warm = clamp((k - 0.6) / 0.2), bod = r * 2.2;
  c.save(); c.lineJoin = c.lineCap = "round";
  // Schneetreiben wird zu goldenem Konfetti
  for (let i = 0; i < 14; i++) { const z = hash(i), x = (((i * 0.381) % 1) * 4.3 - 2.15) * r + Math.sin(t * 2 + i) * 4, y = ((z + k * 1.3) % 1) * r * 5.2 - r * 3.3; if (warm > 0.5) { c.save(); c.translate(x, y); c.rotate(t + i); c.beginPath(); c.rect(-3.5, -2.5, 7, 5); c.fillStyle = [STREIF, BEERE, EIS, MUETZE][i % 4]; c.fill(); c.restore(); } else flocke(c, x, y, r * 0.13, i + t, "rgba(255,255,255,.85)"); }
  const s = r * 1.0, py = r * 0.22 + (1 - kommt) * r * 1.95, sk = kommt;
  c.fillStyle = "rgba(10,18,48,.3)"; c.beginPath(); c.ellipse(0, bod, r * 1.2, r * 0.12, 0, 0, TAU); c.fill();
  if (sk > 0.02) { c.save(); c.translate(0, py); c.scale(sk, sk); pokal(c, s, true); c.restore(); }
  // Bibber zittert im Schnee, springt, taucht ein
  const sprung = Math.sin(rein * Math.PI) * r * 1.15, sitz = r * -0.42 + (warm ? Math.sin(t * 2.5) * r * 0.04 : 0), hx = mix(-0.0, 0, rein), hy = mix(bod - r * 1.1, sitz, glatt(rein)) - sprung;
  const kh = r * (0.92);
  c.save(); if (rein >= 0.6) { c.beginPath(); c.rect(-4 * r, -5 * r, 8 * r, 5 * r + py + r * 0.1); c.clip(); }
  kopf(c, hx, hy, kh, { dir, mood: k < 0.26 ? "" : "happy", t, hut: Math.sin(rein * Math.PI) * 0.35 });
  c.restore();
  // Kakao mit Marshmallows vor dem Kinn
  if (rein >= 0.6) { c.beginPath(); c.moveTo(-1.42 * s, py); c.quadraticCurveTo(0, py - 0.12 * s + Math.sin(t * 4) * 2, 1.42 * s, py); c.quadraticCurveTo(0, py + 0.6 * s, -1.42 * s, py); c.closePath(); c.fillStyle = "#8a4a22"; c.fill(); stroke(c, s * 0.08); }
  if (sk > 0.02) { c.save(); c.translate(0, py); c.scale(sk, sk); pokal(c, s, false); c.restore(); }
  if (rein >= 0.6) [-1.05, -0.62, 0.68, 1.08].forEach((x, i) => { c.save(); c.translate(x * s, py - 0.02 * s + Math.sin(t * 3 + i) * 2); c.rotate(Math.sin(t * 2 + i) * 0.25); c.beginPath(); c.roundRect(-0.17 * s, -0.15 * s, 0.34 * s, 0.28 * s, 0.09 * s); c.fillStyle = i % 2 ? "#ffd3e4" : "#fff"; c.fill(); stroke(c, s * 0.07); c.restore(); });
  if (rein > 0.75 && !(warm > 0.3)) for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 6); circ(c, Math.cos(a) * r * 1.75, py + Math.sin(a) * r * 1.25, r * 0.1); c.fillStyle = "#8a4a22"; c.fill(); stroke(c, 2); }
  if (warm > 0) [-1.5, 1.45].forEach((x, i) => { const u = (t * 0.5 + i * 0.4) % 1; dampf(c, x * r, -r * (0.5 + u * 1.1), r * (0.22 + u * 0.1), 2, clamp((1 - u) * 1.6) * warm); });
  c.restore();
}

export default {
  id: "yeti", name: "Bibber", superName: "Schanzenschlitten",
  idee: "Der Yeti, dem immer kalt ist: Zähneklappern, Eiszapfen an der Nase und eine viel zu kleine Bommelmütze.",
  regel: "Ein Schneeberg hebt den Ball in 0,3 s auf y 364, dann rodelt er 0,85 s auf der Rampe, die vor ihm wächst (bis y 566), springt nach 49 % des Wegs von der Schanze und segelt 0,7 s im Bogen (Scheitel etwa y 400) ins Tor. Zusammen 1,85 s. Der Schnee ist nur Bild: Spieler laufen durch.",
  abwehr: "Im Tal der Rampe den Ball flach abfangen oder beim Segeln hochspringen. Preis: 1,1 s als Schneemann mit Möhrennase; laufen geht, springen nicht.",
  kopf, super: superBild, torreaktion, meister,
};
