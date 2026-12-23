// Bibber: der Yeti, dem immer kalt ist. Zottelfell, Eiszapfen an der Nase, und die zu kleine Bommelmütze passt nur auf EIN Horn.
// Exporte neben dem Vertrag: bahn, dauer (reine Funktionen für die Simulation), preis (Schneemann über dem Kopf des Abwehrenden).
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const FELL = "#d3f7ee", FELL_HELL = "#f6fffb", FELL_DUNKEL = "#8bd3d0", HAUT = "#a18cf0", HAUT_DUNKEL = "#7560cc";
const MUETZE = "#ff8a1f", MUETZE_DUNKEL = "#d95f0c", STREIF = "#ffd84a", BEERE = "#f0508c", SCHNEE = "#f4fcff", SCHATTEN = "#b5dcf4", EIS = "#a5e9ff";
const HORN = "#ffc48f", HORN_DUNKEL = "#f79a68", RING = "#f0508c", ZAHN = "#fffbe8";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const glatt = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, k) => a + (b - a) * k;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TOP = -Math.PI / 2;

// ---------- Kopf ----------
/** Zottel-Umriss: Spitzen hängen, wehen, stehen bei Wut ab; fluff 0..1 plustert auf */
function zottel(c, r, mood, t, fluff) {
  const klein = r < 16, n = klein ? 10 : 15, wut = mood === "angry", basis = 0.97 + fluff * 0.2, P = i => { const a = TOP + (i / n) * TAU; return [Math.cos(a) * basis * r, Math.sin(a) * basis * r, a]; };
  c.beginPath(); c.moveTo(P(0)[0], P(0)[1]);
  for (let i = 1; i <= n; i++) {
    const [px, py, a] = P(i), a0 = a - TAU / n, m = a - TAU / n / 2, unten = (Math.sin(m) + 1) / 2, seite = Math.cos(m), h = hash(i + 8);
    const faellt = seite * (wut ? -0.12 : mood === "sad" ? 0.42 : 0.3) * (1 - fluff * 0.45) + Math.sin(t * (wut ? 9 : 3.2) + i * 1.3) * 0.04;
    const lang = (wut ? 1.25 : 1.12 + unten * 0.15) + (h - 0.5) * 0.1, tip = mix(lang + (klein ? 0.05 : 0), 1.33 + (hash(i + 31) - 0.5) * (Math.sin(m) > 0.8 ? 0.08 : 0.3) - (Math.sin(m) > 0.8 ? 0.05 : 0), fluff);
    const tx = Math.cos(m + faellt) * tip * r, ty = Math.sin(m + faellt) * tip * r;
    // Locke: Oberseite bauchig, Unterseite hohl; aufgeplustert auf beiden Seiten rund
    const ob = mix(1.24, 1.3, fluff), un = mix(1.0, 1.12, fluff), q1 = basis * (seite > 0 ? ob : un), q2 = basis * (seite > 0 ? un : ob);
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
/** Koordinaten des Horns: s -1 hinten (Mütze), 1 vorn (frei), aufgeplustert rückt es nach außen; dreh hängt oder hebt es */
function amHorn(c, r, s, fl, dreh, fn) { c.save(); c.scale(s, 1); c.translate((0.67 + fl * 0.07) * r, (-0.7 - fl * 0.13) * r); c.rotate(dreh); fn(); c.restore(); }
function hornform(c, r) { c.beginPath(); c.moveTo(0.2 * r, 0.24 * r); c.quadraticCurveTo(0.7 * r, -0.1 * r, 0.44 * r, -0.68 * r); c.quadraticCurveTo(0.36 * r, -0.3 * r, -0.18 * r, -0.16 * r); c.closePath(); }
function horn(c, r, lw, reif) {
  hornform(c, r); c.fillStyle = HORN; c.fill();
  c.beginPath(); c.moveTo(0.2 * r, 0.24 * r); c.quadraticCurveTo(0.7 * r, -0.1 * r, 0.44 * r, -0.68 * r); c.quadraticCurveTo(0.52 * r, -0.16 * r, 0.1 * r, 0.12 * r); c.closePath(); c.fillStyle = HORN_DUNKEL; c.fill();
  c.beginPath(); c.moveTo(0.1 * r, -0.23 * r); c.quadraticCurveTo(0.3 * r, -0.16 * r, 0.4 * r, 0.05 * r); c.moveTo(0.29 * r, -0.36 * r); c.quadraticCurveTo(0.43 * r, -0.32 * r, 0.52 * r, -0.2 * r); c.lineWidth = 0.075 * r; c.strokeStyle = RING; c.stroke();
  if (reif && r > 14) { c.beginPath(); c.moveTo(0.44 * r, -0.68 * r); c.quadraticCurveTo(0.53 * r, -0.5 * r, 0.535 * r, -0.36 * r); c.lineTo(0.55 * r, -0.24 * r); c.lineTo(0.48 * r, -0.35 * r); c.lineTo(0.42 * r, -0.22 * r); c.lineTo(0.38 * r, -0.36 * r); c.lineTo(0.31 * r, -0.33 * r); c.lineTo(0.38 * r, -0.44 * r); c.closePath(); c.fillStyle = "#f2fdff"; c.fill(); c.lineWidth = lw * 0.4; c.strokeStyle = "#6fcdf2"; c.stroke(); }
  hornform(c, r); stroke(c, lw);
}
/** Zu kleine Strickmütze; Ursprung Mitte des Bundes. kipp: wohin der Zipfel mit der Bommel fällt */
function muetze(c, r, lw, kipp, weiss) {
  const q = (r < 16 ? 0.2 : 0.16) * r, bx = (kipp * 0.72) * r, by = (-0.45 + Math.min(0.42, kipp * kipp * 0.55)) * r;
  const kappe = () => { c.beginPath(); c.moveTo(-0.26 * r, 0); c.bezierCurveTo(-0.28 * r, -0.24 * r, bx - 0.12 * r, by * 0.72, bx - 0.03 * r, by); c.lineTo(bx + 0.05 * r, by + 0.03 * r); c.bezierCurveTo(bx + 0.02 * r, by * 0.55, 0.28 * r, -0.2 * r, 0.26 * r, 0); c.closePath(); };
  const bund = () => { c.beginPath(); c.roundRect(-0.31 * r, -0.08 * r, 0.62 * r, 0.18 * r, 0.08 * r); };
  const bommel = () => { c.beginPath(); for (let i = 0; i <= 9; i++) { const a = i / 9 * TAU + 0.2, m = a - TAU / 18; if (!i) c.moveTo(bx + Math.cos(a) * q * 0.9, by + Math.sin(a) * q * 0.9); else c.quadraticCurveTo(bx + Math.cos(m) * q * 1.38, by + Math.sin(m) * q * 1.38, bx + Math.cos(a) * q * 0.9, by + Math.sin(a) * q * 0.9); } c.closePath(); };
  if (weiss) { c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; kappe(); c.stroke(); bund(); c.stroke(); bommel(); c.stroke(); return; }
  kappe(); c.fillStyle = MUETZE; c.fill();
  if (r > 14) { c.save(); kappe(); c.clip(); c.beginPath(); for (let i = -2; i <= 2; i++) c.lineTo((i * 0.13 + kipp * 0.12) * r, (-0.19 + (i % 2 ? 0.06 : 0)) * r); c.strokeStyle = STREIF; c.lineWidth = r * 0.075; c.stroke(); c.restore(); }
  if (r < 16) lw *= 0.6; kappe(); stroke(c, lw); bund(); c.fillStyle = MUETZE_DUNKEL; c.fill();
  if (r > 20) { c.strokeStyle = MUETZE; c.lineWidth = r * 0.055; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 0.12 * r, -0.05 * r); c.lineTo(i * 0.12 * r, 0.07 * r); } c.stroke(); }
  bund(); stroke(c, lw); bommel(); c.fillStyle = STREIF; c.fill(); stroke(c, lw * 0.9);
  if (r > 20) { c.fillStyle = "rgba(255,255,255,.8)"; circ(c, bx + (weiss ? 0 : 0.05) * r, by - 0.05 * r, 0.045 * r); c.fill(); }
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
    const x = (0.14 + s * 0.27) * r, y = ey - es * (mood === "angry" ? 1.0 : mood ? 1.3 : 1.5);
    c.save(); c.translate(x, y); c.rotate(s * (mood === "angry" ? -0.42 : mood === "sad" ? 0.78 : mood === "happy" ? 0.35 : 0.3)); c.scale(s, 1);
    c.beginPath(); c.moveTo(-0.22 * r, 0.05 * r); c.quadraticCurveTo(-0.16 * r, -0.13 * r, 0.06 * r, -0.12 * r); c.lineTo(0.27 * r, -0.13 * r); c.lineTo(0.2 * r, -0.03 * r); c.lineTo(0.27 * r, 0.05 * r); c.quadraticCurveTo(0, 0.0, -0.22 * r, 0.05 * r); c.closePath();
    c.fillStyle = FELL_HELL; c.fill(); stroke(c, lw * 0.55); c.restore();
  });
}
function mund(c, r, lw, mood, t) {
  const x = (mood === "sad" ? -0.03 : mood ? 0.14 : 0.08) * r; let y = 0.52 * r;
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
  // neutral: freundliches Zähneklappern, zwei Zahnreihen schlagen aufeinander, Mundwinkel oben
  y += 0.045 * r; const X = x - 0.1 * r, spalt = r > 16 ? (0.028 + 0.022 * Math.sin(t * 14)) * r : 0;
  const m = () => { c.beginPath(); c.moveTo(X - 0.29 * r, y - 0.13 * r); c.quadraticCurveTo(X, y - 0.01 * r, X + 0.29 * r, y - 0.13 * r); c.quadraticCurveTo(X + 0.32 * r, y + 0.16 * r, X, y + 0.21 * r); c.quadraticCurveTo(X - 0.32 * r, y + 0.16 * r, X - 0.29 * r, y - 0.13 * r); c.closePath(); };
  m(); c.fillStyle = ZAHN; c.fill();
  if (r > 16) { c.save(); m(); c.clip(); c.beginPath(); for (const a of [-0.165, -0.055, 0.055, 0.165]) { c.moveTo(X + a * r, y - 0.12 * r); c.lineTo(X + a * r, y + 0.22 * r); } c.lineWidth = lw * 0.36; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(X - 0.36 * r, y + 0.0 * r); c.quadraticCurveTo(X, y + 0.1 * r, X + 0.36 * r, y + 0.0 * r); c.lineWidth = lw * 0.36 + spalt; c.stroke(); c.restore(); }
  m(); stroke(c, lw * 0.85);
}
function nase(c, r, lw, mood, L) {
  const x = 0.14 * r, y = 0.27 * r;
  if (mood !== "angry" && mood !== "happy") {   // Eiszapfen
    const kl = r < 16 ? 1.45 : 1, len = (mood === "sad" ? 0.44 : 0.4) * kl * r, zx = x + (mood === "sad" ? 0.13 : r < 16 ? 0.1 : 0.155) * r, w = 0.105 * kl * r;
    c.beginPath(); c.moveTo(zx - w, y); c.lineTo(zx + w * 1.1, y); c.quadraticCurveTo(zx + w * 0.95, y + len * 0.6, zx + 0.02 * r, y + len); c.quadraticCurveTo(zx - w * 0.75, y + len * 0.6, zx - w, y); c.closePath(); c.fillStyle = r < 16 ? "#b4f1ff" : "#7fe2ff"; c.fill(); stroke(c, lw * 0.65);
    if (r > 14) { c.strokeStyle = "#fff"; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(zx - L * w * 0.25, y + len * 0.32); c.lineTo(zx - L * w * 0.05, y + len * 0.62); c.stroke(); }
  }
  c.beginPath(); c.ellipse(x, y, 0.2 * r, 0.145 * r, 0, 0, TAU); c.fillStyle = BEERE; c.fill(); stroke(c, lw * 0.75);
  c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(x - L * 0.07 * r, y - 0.055 * r, 0.06 * r, 0.03 * r, 0, 0, TAU); c.fill();
}
/** Eisträne: Tropfen mit weißem Glanz, Spitze oben */
function traene(c, x, y, s, a, lw) {
  c.save(); c.translate(x, y); c.rotate(a); const p = () => { c.beginPath(); c.moveTo(0, -s * 1.55); c.bezierCurveTo(s * 0.35, -s * 0.8, s, -s * 0.35, s, s * 0.25); c.arc(0, s * 0.25, s, 0, Math.PI); c.bezierCurveTo(-s, -s * 0.35, -s * 0.35, -s * 0.8, 0, -s * 1.55); c.closePath(); };
  p(); c.lineWidth = lw * 2.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#9cecff"; c.fill(); c.beginPath(); c.ellipse(-s * 0.32, s * 0.05, s * 0.26, s * 0.5, 0.25, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.restore();
}
function dampf(c, x, y, s, lw, a) { c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x - s * 0.6, y, s * 0.6, Math.PI * 0.5, Math.PI * 1.4); c.arc(x, y - s * 0.45, s * 0.7, Math.PI * 1.15, Math.PI * 1.9); c.arc(x + s * 0.65, y, s * 0.55, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, lw); c.restore(); }

// Zusätzlich: o.fluff 0..1 (aufgeplustert), o.hut Flughöhe der Mütze über dem Horn (in r), o.hutDreh, o.calm (reduzierte Bewegung: kein Zittern), o.spiess 0..1 (Marshmallow auf dem freien Horn)
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, mood = o.mood || (o.effort ? "angry" : ""), t = o.calm ? 0.4 : o.t || 0, lw = Math.max(1.6, r * 0.08), L = dir, fl = o.fluff || 0, kalt = mood === "sad";
  const look = o.look ?? (dir > 0 ? 0 : Math.PI), lk = dir > 0 ? look : Math.PI - look;
  c.save(); c.lineJoin = c.lineCap = "round"; c.translate(x, y); c.scale(dir, 1);
  if (!o.calm && (mood === "" || kalt)) c.translate(Math.sin(t * 17) * r * 0.012, 0);   // bibbert
  // Mütze: lässig nach außen, froh wippt sie, traurig hängt sie, wütend steht sie steil
  const kipp = mood === "angry" ? Math.sin(t * 9) * 0.04 : kalt ? 0.5 + Math.sin(t * 2) * 0.04 : 0.22 + Math.sin(t * (mood === "happy" ? 6 : 3)) * (mood === "happy" ? 0.09 : 0.05);
  const hdreh = kalt ? 0.16 : mood === "happy" ? -0.06 : 0;                               // Hörner hängen oder stehen
  const hut = weiss => { if (o.ohneHut) return; c.save(); c.translate(0, -(o.hut || 0) * r); amHorn(c, r, -1, fl, hdreh, () => { c.translate((kalt ? 0.22 : 0.37) * r, (kalt ? -0.27 : -0.2) * r); const hs = r < 16 ? 0.98 : 0.87; c.scale(hs, hs); c.rotate((kalt ? 0.14 : mood === "angry" ? -0.02 : 0.16) + (o.hutDreh || 0)); muetze(c, r, lw, kipp, weiss); }); c.restore(); };
  if (mood === "angry" && r > 9) [-1, 1].forEach((s, i) => { const u = (t * 0.9 + i * 0.5) % 1; dampf(c, s * (0.4 + u * 0.06) * r, (-1.24 - u * 0.08) * r, r * (0.14 + u * 0.04), lw * 0.7, clamp((1 - u) * 3)); });
  c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; zottel(c, r, mood, t, fl); c.stroke(); amHorn(c, r, 1, fl, hdreh, () => { hornform(c, r); c.stroke(); }); amHorn(c, r, -1, fl, hdreh, () => { const q = o.ohneHut || o.hut ? 1 : kalt ? 0.64 : 0.76; c.scale(q, q); hornform(c, r); c.stroke(); }); hut(true);
  amHorn(c, r, -1, fl, hdreh, () => { if (!o.ohneHut) { const q0 = kalt ? 0.64 : 0.76, q = q0 + (1 - q0) * clamp((o.hut || 0) * 4); c.scale(q, q); } horn(c, r, lw, false); }); amHorn(c, r, 1, fl, hdreh, () => horn(c, r, lw, true)); hut(false);
  if (o.spiess) amHorn(c, r, 1, fl, hdreh, () => { c.translate(0.42 * r, -0.33 * r); c.rotate(0.16); c.scale(o.spiess, o.spiess); c.beginPath(); c.roundRect(-0.3 * r, -0.21 * r, 0.6 * r, 0.42 * r, 0.14 * r); c.fillStyle = "#ffc2da"; c.fill(); stroke(c, lw * 0.9); c.beginPath(); c.ellipse(0, -0.13 * r, 0.2 * r, 0.06 * r, 0, 0, TAU); c.fillStyle = "#fff0f6"; c.fill(); });
  const g = c.createRadialGradient(-L * 0.4 * r, -0.5 * r, r * 0.1, 0, 0, r * (1.25 + fl * 0.3));
  g.addColorStop(0, FELL_HELL); g.addColorStop(0.55, FELL); g.addColorStop(1, FELL_DUNKEL);
  zottel(c, r, mood, t, fl); c.fillStyle = g; c.fill(); stroke(c, lw);
  if (r >= 20) {   // Fellsträhnen
    c.strokeStyle = "#5fb3b8"; c.lineWidth = lw * 0.55; c.beginPath();
    [[-0.83, -0.12, 0.2], [-0.84, 0.28, 0.24], [-0.5, 0.86, 0.14], [0.02, 1.0, 0.04], [0.55, 0.9, -0.12], [-0.7, -0.5, 0.15], [0.02, -0.82, 0.1]].forEach(([a, b, d], i) => { const w = Math.sin(t * 3 + i) * 0.02; c.moveTo((a - 0.05) * r, (b - 0.09) * r); c.quadraticCurveTo((a - 0.06) * r, (b + 0.05) * r, (a - d * 0.3 + w) * r, (b + 0.13) * r); }); c.stroke();
  }
  // Gesicht: heller Fellrand, dann Violett mit Licht oben links
  c.save(); c.translate(-0.02 * r, -0.02 * r); c.scale(1.17, 1.13);
  const hx = L > 0 ? -0.22 * r : 0.5 * r, h = c.createRadialGradient(hx, -0.22 * r, r * 0.05, 0.14 * r, 0.15 * r, r * 0.88);
  h.addColorStop(0, kalt ? "#c3d5ff" : "#dccfff"); h.addColorStop(0.5, kalt ? "#8fa6ee" : HAUT); h.addColorStop(1, kalt ? "#6479cb" : HAUT_DUNKEL);
  gesichtsfeld(c, r, t); c.lineWidth = lw * 3; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = h; c.fill(); stroke(c, lw * 0.8);
  c.globalAlpha *= mood === "angry" ? 0.75 : kalt ? 0.15 : 0.5; c.fillStyle = "#ff5f9a"; [-1, 1].forEach(s => { circ(c, (0.13 + s * 0.46) * r, 0.3 * r, 0.11 * r); c.fill(); }); c.globalAlpha /= mood === "angry" ? 0.75 : kalt ? 0.15 : 0.5;
  mund(c, r, lw, mood, t); augen(c, r, lw, { ...o, lk, L }, mood, t); nase(c, r, lw, mood, L);
  if (kalt && r > 9) { const u = (t * 0.5) % 1; for (const [e, v] of [[-1, u], [1, (u + 0.5) % 1]]) { const w = Math.min(1, v * 5, (1 - v) * 6); if (w > 0.1) traene(c, (0.14 + e * mix(e > 0 ? 0.37 : 0.33, 0.47, v)) * r, mix(0.3, 0.62, v * v) * r, 0.125 * r * w, e * -0.12, lw * 0.32); } }
  c.restore(); c.restore();
}

// ---------- Super: Schanzenschlitten ----------
const flocke = (c, x, y, s, a, col = "#fff", lw = 0) => {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = "round";
  const p = () => { c.beginPath(); for (let i = 0; i < 6; i++) { const w = i * TAU / 6, co = Math.cos(w), si = Math.sin(w); c.moveTo(0, 0); c.lineTo(co * s, si * s); for (const e of [-1, 1]) { c.moveTo(co * s * 0.55, si * s * 0.55); c.lineTo(co * s * 0.55 + Math.cos(w + e * 0.9) * s * 0.36, si * s * 0.55 + Math.sin(w + e * 0.9) * s * 0.36); } } };
  p(); if (lw) { c.lineWidth = s * 0.2 + lw * 2; c.strokeStyle = INK; c.stroke(); }
  c.lineWidth = s * 0.2; c.strokeStyle = col; c.stroke(); c.restore();
};
const schneeball = (c, x, y, r) => { if (r < 2) return; circ(c, x, y, r); c.fillStyle = SCHNEE; c.fill(); stroke(c, Math.min(4, r * 0.4)); c.fillStyle = SCHATTEN; c.beginPath(); c.arc(x, y, Math.max(0, r - 2), 0.3, 2.2); c.closePath(); c.fill(); };

// Bahn. Nur Grundrechenarten, also auf jedem Gerät gleich. Alles aus x0, y0, F; gerechnet wird von links.
const AUF = 40, BAR = 12, BALL = 24;      // Ballmitte über dem Schnee, Lattendicke, Ballradius
export function plan(x0, y0, F) {
  const ziel = F.W - F.GOAL_W * 0.45, D = ziel - x0, m = clamp(D / 1200, 0.35, 1), yz = F.latte + (F.G - F.latte) * 0.55;
  if (D < 200) return { x0, y0, ziel, D, m, yz, nah: true, ab: clamp(y0, Math.min(F.latte + BAR / 2 + BALL + 6, yz), F.G - AUF), berg: 0.3, fahrt: 0, flug: Math.max(0.05, D / 1300) };
  const lauf = D * 0.49, d = D - lauf, y1 = F.G - 98 - AUF, kt = (d - F.GOAL_W * 0.55) / d, frei = F.latte + BAR / 2 + BALL + 8;
  // Segelhöhe; so weit gesenkt, dass der Ball an der Torlinie unter der Latte durchpasst
  const s = kt > 0.05 ? Math.min(0.75 * d, (y1 + (yz - y1) * kt * kt - frei) / (kt * (1 - kt))) : 0.75 * d;
  return { x0, y0, ziel, D, m, yz, nah: false, lauf, d, s, y1, xl: x0 + lauf, oben: F.G - Math.max(98, 236 * m), tal: F.G - 34, lippe: F.G - 98, berg: 0.3, fahrt: Math.max(0.4, 0.85 * m), flug: Math.max(0.35, 0.7 * m) };
}
function schnee(P, u) { return u < 0.72 ? mix(P.oben, P.tal, glatt(u / 0.72)) : P.tal + (P.lippe - P.tal) * ((u - 0.72) / 0.28) * ((u - 0.72) / 0.28); }
function ort(P, T) {
  if (T < P.berg) { const k = glatt(T / P.berg); return { x: P.x0, y: mix(P.y0, P.nah ? P.ab : P.oben - AUF, k), phase: 0, k }; }
  if (P.nah) { const k = clamp((T - P.berg) / P.flug); return { x: P.x0 + P.D * k, y: mix(P.ab, P.yz, k), phase: 2, k }; }
  if (T < P.berg + P.fahrt) { const k = (T - P.berg) / P.fahrt, u = 0.65 * k + 0.35 * k * k; return { x: P.x0 + P.lauf * u, y: schnee(P, u) - AUF, phase: 1, k, u }; }
  const k = clamp((T - P.berg - P.fahrt) / P.flug);
  return { x: P.xl + P.d * k, y: P.y1 - P.s * k + (P.yz - P.y1 + P.s) * k * k, phase: 2, k };
}
/** Ballort T Sekunden nach dem Schuss. phase 0 Berg (Vorwarnung), 1 Abfahrt, 2 Segeln. F.dir -1: Weltkoordinaten für den Schuss nach links. */
export function bahn(T, x0, y0, F) {
  const li = F.dir < 0, p = ort(plan(li ? F.W - x0 : x0, y0, F), T);
  return { x: li ? F.W - p.x : p.x, y: p.y, phase: p.phase };
}
/** Sekunden bis zum Zielpunkt im Tor */
export function dauer(x0, y0, F) { const P = plan(F.dir < 0 ? F.W - x0 : x0, y0, F); return P.berg + P.fahrt + P.flug; }
function neigung(P, T) { const e = 0.012, lo = Math.max(0, T - e), a = ort(P, lo), b = ort(P, T + e), n = Math.atan2(b.y - a.y, b.x - a.x); return T < P.berg || b.x - a.x < 0.01 ? 0 : clamp(n, -0.9, 0.9) * (a.phase === 2 ? 0.8 : 1); }

function schlitten(c, p, t) {   // Holzschlitten, Ball sitzt drauf; Ursprung Ballmitte
  c.lineJoin = c.lineCap = "round";
  const kufe = () => { c.beginPath(); c.moveTo(-44, 36); c.lineTo(34, 36); c.quadraticCurveTo(58, 35, 53, 12); };
  kufe(); c.lineWidth = 13; c.strokeStyle = INK; c.stroke();
  c.beginPath(); for (const x of [-26, 22]) { c.moveTo(x, 34); c.lineTo(x, 24); } c.lineWidth = 13; c.stroke();
  kufe(); c.lineWidth = 6; c.strokeStyle = BEERE; c.stroke(); c.beginPath(); for (const x of [-26, 22]) { c.moveTo(x, 33); c.lineTo(x, 24); } c.stroke();
  c.beginPath(); c.roundRect(-46, 18, 94, 11, 5); c.fillStyle = "#ffb35c"; c.fill(); stroke(c, 4);
}
function schal(c, t) {   // ein breiter Schal flattert hinter dem Schlitten
  c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(-20, 8); for (let i = 1; i <= 6; i++) c.lineTo(-20 - i * 11, 6 + Math.sin(t * 13 - i * 0.9) * i * 1.8);
  c.lineWidth = 21; c.strokeStyle = INK; c.stroke(); c.lineWidth = 13; c.strokeStyle = STREIF; c.stroke();
}
/** Schneewall: niedrige Vorschau bis zum Absprung, bis u1 schon aufgetürmt; hoch 1 bis 0 schmilzt er */
function rampe(c, F, P, u1, vor, hoch, t) {
  if (hoch <= 0.03) return;
  const N = 28, br = Math.max(0.55, P.m), X = u => P.x0 + P.lauf * u, y = u => F.G - (F.G - schnee(P, u)) * hoch * Math.max(0.2, u1 >= 1 ? 1 : glatt((u1 - u) / 0.24));
  c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(P.x0 - 112 * br, F.G + 10); c.bezierCurveTo(P.x0 - 86 * br, F.G - 70 * hoch, P.x0 - 84 * br, y(0) + 4, P.x0 - 32, y(0) - 1);
  for (let i = 0; i <= N; i++) c.lineTo(X(vor * i / N), y(vor * i / N));
  if (vor >= 1) { c.quadraticCurveTo(X(1) + 12, y(1) + 6, X(1) + 4, y(1) + 18 * hoch); c.quadraticCurveTo(X(1) - 18, F.G - 26 * hoch, X(1) + 8, F.G + 10); } else c.quadraticCurveTo(X(vor) + 24, y(vor) + 6, X(vor) + 26, F.G + 10);
  c.closePath(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  const g = c.createLinearGradient(0, F.G - 236, 0, F.G + 10); g.addColorStop(0, "#f2fbff"); g.addColorStop(0.55, "#cfeafb"); g.addColorStop(1, "#8cc6ec"); c.fillStyle = g; c.fill();
  // Schneekante, Eisspur, Pfeile
  c.beginPath(); for (let i = 0; i <= N; i++) { const u = vor * i / N; if (F.G - y(u) > 18) c.lineTo(X(u), y(u) + 8); } c.lineWidth = 8; c.strokeStyle = "#5fb9e6"; c.stroke();
  if (hoch > 0.5) {
    c.beginPath(); for (let i = 0; i < 5; i++) { const u = 0.13 + i * 0.185; if (u > u1 - 0.17) break; const h = F.G - y(u), s = Math.min(15, h * 0.2 + 4), a = Math.atan2(y(u + 0.02) - y(u - 0.02), P.lauf * 0.04), co = Math.cos(a), si = Math.sin(a), px = X(u), py = y(u) + Math.min(46, h * 0.5 + 12); for (const [q, w] of [[-s * 0.6, -s], [s * 0.6, 0], [-s * 0.6, s]]) c[w === -s ? "moveTo" : "lineTo"](px + q * co - w * si, py + q * si + w * co); }
    c.lineWidth = 9; c.strokeStyle = MUETZE; c.stroke();
    if (P.m > 0.6) { c.fillStyle = "rgba(90,165,220,.4)"; for (const [dx, dy, w] of [[-34, 110, 32], [24, 176, 28], [118, 206, 30]]) { c.beginPath(); c.ellipse(P.x0 + dx, F.G - (236 - dy) * hoch, w, 7 * hoch, 0, 0, TAU); c.fill(); } }
  }
  if (u1 < 1) for (let i = 0; i < 7; i++) { const z = hash(i + 3), v = (t * 2.6 + z) % 1, u = clamp(u1 - 0.17 + i * 0.022, 0, vor); c.globalAlpha = clamp((1 - v) * 2); schneeball(c, X(u) + 10 + v * (20 + hash(i + 12) * 50), y(u) + 2 - Math.sin(v * 2.8) * (10 + hash(i + 50) * 48), 2.5 + z * z * 8); c.globalAlpha = 1; }
}
function fahne(c, x, y, t) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 62); c.lineWidth = 9; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#fff"; c.stroke();
  const w = Math.sin(t * 9) * 4; c.beginPath(); c.moveTo(x + 2, y - 64); c.quadraticCurveTo(x + 20, y - 62 + w, x + 38, y - 50 + w); c.lineTo(x + 2, y - 36); c.closePath(); c.fillStyle = MUETZE; c.fill(); stroke(c, 4);
}
/** Ansage: Tupfen auf der Flugbahn, Schneefleck am Landepunkt im Tor */
function ansage(c, F, P, T, a) {
  if (a <= 0) return; const p = ort(P, T); c.save(); c.globalAlpha = a;
  c.beginPath(); c.ellipse(P.ziel, F.G - 3, 46, 9, 0, 0, TAU); c.fillStyle = "rgba(244,252,255,.85)"; c.fill(); stroke(c, 3);
  c.beginPath(); for (let i = 1; i <= 10; i++) { const k = i / 10.5; if (p.phase === 2 && k < p.k + 0.06) continue; const q = ort(P, P.berg + P.fahrt + P.flug * k); c.moveTo(q.x + 7, q.y); c.arc(q.x, q.y, 7, 0, TAU); }
  stroke(c, 5); c.fillStyle = "#fff"; c.fill(); c.restore();
}
function spur(c, P, t) {   // Schneeschweif im Flug, Flocken und Klumpen entlang der Bahn
  const p0 = ort(P, t);
  if (p0.phase === 2) {
    const B = []; for (let i = 0; i <= 13; i++) { const s = t - i * 0.028; if (s < P.berg + P.fahrt * 0.8) break; B.push({ ...ort(P, s), a: neigung(P, s) }); }
    // läuft hinten spitz aus: Kontur und Farbe blenden dort weg
    const n = B.length, e = B[n - 1], zunge = w => { c.beginPath(); for (const s of [1, -1]) for (let j = 0; j < n; j++) { const i = s > 0 ? j : n - 1 - j, p = B[i], b = w * Math.pow(1 - i / (n - 1), 0.8) * s; c.lineTo(p.x + Math.sin(p.a) * b, p.y + 6 - Math.cos(p.a) * b); } c.closePath(); };
    const blende = (rgb, ab) => { const g = c.createLinearGradient(e.x, e.y, p0.x, p0.y); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(ab, `rgba(${rgb},0)`); g.addColorStop(Math.min(1, ab + 0.4), `rgba(${rgb},1)`); return g; };
    if (n > 3) { c.lineJoin = "round"; zunge(30); c.lineWidth = 7; c.strokeStyle = blende("10,18,48", 0.35); c.stroke(); c.fillStyle = blende("111,205,242", 0.12); c.fill(); zunge(20); c.fillStyle = blende("244,252,255", 0); c.fill();
      for (let i = 3; i < n; i++) { const z = hash(i + 40), q = B[i], v = i / n; circ(c, q.x + (z - 0.5) * 26, q.y + 6 + (hash(i + 70) - 0.5) * 58 * v, 3 + z * 6 * v); c.fillStyle = `rgba(255,255,255,${0.95 - v * 0.45})`; c.fill(); } }
  }
  const erst = Math.floor(t / 0.06); c.save();
  for (let j = 0; j < 7; j++) { const id = erst - j, s = id * 0.06, alt = (t - s) / 0.42; if (s < P.berg || alt > 1) continue; const p = ort(P, s), z = hash(id); c.globalAlpha = clamp((1 - alt) * 2);
    const px = p.x - 24, py = p.y + (p.phase === 1 ? 26 - (30 + z * 50) * Math.sin(alt * 2.6) : (z - 0.5) * 90 + alt * 30);
    if (id % 2) flocke(c, px, py, 16 + z * 7, z * 6 + alt, "#fff", 2.5); else schneeball(c, px, py, (10 + z * 7) * (1 - alt * 0.4)); }
  c.restore();
}
function verteidiger(c, x, y, r, look, mund) {
  const lw = r * 0.085; circ(c, x, y, r + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, x, y, r - lw / 2); c.fillStyle = "#aab4c4"; c.fill(); stroke(c, lw);
  for (const s of [-1, 1]) { const ex = x - 8 + s * 15; c.beginPath(); c.ellipse(ex, y - 4, 10, 13, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, ex + Math.cos(look) * 4, y - 4 + Math.sin(look) * 6, 5); c.fillStyle = INK; c.fill(); }
  c.beginPath(); if (mund) c.ellipse(x - 8, y + 26, 7, 9, 0, 0, TAU); else { c.moveTo(x - 17, y + 24); c.lineTo(x + 2, y + 24); } if (mund) { c.fillStyle = INK; c.fill(); } stroke(c, 4);
}
/** Schneehaufen im Tor: hinten rundliche Wolke aus Schneekugeln, vorn nur ein flacher Rand, damit der Ball frei bleibt */
function haufen(c, x, G, w, vorn) {
  if (w <= 0.02) return; c.save(); c.translate(x, G); c.scale(w, w); c.lineJoin = "round";
  const K = vorn ? [[-70, -6, 13], [-49, -11, 17], [48, -11, 17], [68, -6, 13]] : [[-64, -16, 20], [-46, -40, 24], [-16, -58, 26], [20, -60, 25], [46, -38, 24], [62, -16, 20], [0, -26, 40]];
  const p = () => { c.beginPath(); for (const [a, b, q] of K) { c.moveTo(a + q, b); c.arc(a, b, q, 0, TAU); } if (vorn) { c.moveTo(-60, 4); c.lineTo(-44, -14); c.quadraticCurveTo(0, -24, 44, -14); c.lineTo(60, 4); c.closePath(); } };
  c.beginPath(); c.rect(-120, -120, 240, 126); c.clip(); p(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = vorn ? SCHNEE : "#d3ecfa"; c.fill();
  c.beginPath(); for (const [a, b, q] of K) { c.moveTo(a - q * 0.2 + q * 0.5, b - q * 0.3); c.arc(a - q * 0.2, b - q * 0.3, q * 0.5, 0, TAU); } c.fillStyle = "#fff"; c.fill(); c.restore();
}
/** Fächer aus dem Einschlag: verschieden groß, weit und schnell, hinter dem Ball */
function pulver(c, P, F, n) {
  c.save(); c.globalAlpha = clamp((1 - n) * 5);
  for (let i = 0; i < 15; i++) { const z = hash(i + 5), y0 = hash(i + 23), a = -Math.PI * (0.38 + 0.58 * (((i * 7) % 15) + 0.2 + 0.7 * hash(i + 61)) / 15), d = 50 + (1 - (1 - n) * (1 - n)) * (30 + ((i * 4) % 15) / 15 * 170 + z * 40), x = P.ziel - 10 + Math.cos(a) * d, y = F.G - 44 + Math.sin(a) * d * 0.95 + n * n * 60 * y0; if (i % 3 === 0) flocke(c, x, y, 11 + y0 * 15, i + n * 2, "#fff", 2.5); else schneeball(c, x, y, 3.5 + y0 * y0 * 13); }
  c.restore();
}
/** F.stopp (s, nur zum Zeigen): zu dieser Zeit berührt der Verteidiger bei F.vx, F.vy den Ball und wird zum Schneemann. F.x0, F.y0: Startpunkt */
function superBild(c, k, F) {
  c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
  const P = plan(F.x0 ?? 544, F.y0 ?? F.G - 104, F), absprung = P.berg + P.fahrt, ende = absprung + P.flug, ges = ende / 0.8, t = k * ges, stopp = F.stopp ?? Infinity, tb = Math.min(t, stopp), p = ort(P, tb), nach = F.stopp ? 0 : clamp((t - ende) / (ges - ende)), fest = t >= stopp;
  const kopfY = F.G - 58, vx = F.vx ?? 1350, sx = P.x0 - 132, weg = Math.min(stopp, absprung);
  if (!P.nah) {   // Schnee liegt hinter allen Spielern
    const hoch = t < P.berg ? Math.max(p.k, Math.min(1, (F.G - p.y - AUF) / (F.G - P.oben))) : 1 - glatt((t - weg) / 0.45), u1 = p.phase === 0 ? 0.24 + p.k * 0.2 : p.phase === 1 ? 0.44 + p.u * 0.9 : 1.01;
    rampe(c, F, P, u1, clamp(t / 0.16), hoch, t);
    if (hoch > 0.3) { const w = glatt(t / 0.2) * clamp(hoch * 1.4 - 0.4); c.save(); c.translate(P.xl - 6, F.G - (F.G - P.lippe) * hoch * (u1 >= 1 ? 1 : Math.max(0.2, glatt((u1 - 1) / 0.24))) + 4); c.scale(w, w); fahne(c, 0, 0, t); c.restore(); }
    if (!fest) ansage(c, F, P, t, clamp((t - 0.08) / 0.2) * (1 - nach * 5));
    if (t > weg) for (let i = 0; i < 6; i++) schneeball(c, P.x0 - 30 + [0.04, 0.1, 0.5, 0.55, 0.92, 0.98][i] * P.lauf, F.G - 4, (i % 3 === 1 ? 24 : 15) * (1 - hoch) * clamp(1 - (t - weg - 0.45) * 1.4) - 3);   // Reste schmelzen
  }
  const hub = F.stopp ? F.G - 58 - (F.vy ?? kopfY) : Math.sin(clamp((k - 0.62) / 0.3) * Math.PI) * 60, nachS = t - stopp, vy = kopfY - (fest ? Math.max(0, hub - 900 * nachS * nachS) : F.stopp ? hub * glatt((t - stopp + 0.3) / 0.3) : hub);
  const pd = p.phase === 2 ? 1 : 0.5; verteidiger(c, vx, vy, 54, Math.atan2(p.y - vy, p.x - vx), p.phase === 2);
  kopf(c, sx, kopfY - (nach ? Math.abs(Math.sin(nach * 6)) * 40 : 0), 54, { dir: 1, look: Math.atan2(p.y - kopfY, p.x - sx), mood: fest ? "sad" : t > ende - 0.1 ? "happy" : t < P.berg ? "angry" : "", t });
  if (nach < 0.02 && !fest) spur(c, P, t);
  if (nach > 0 && !fest) { pulver(c, P, F, nach); haufen(c, P.ziel, F.G, glatt(nach * 3.2), false); }
  if (fest) {   // abgewehrt: Ball fällt vor dem Verteidiger herunter
    drawBall(c, "klassik", p.x - 190 * nachS, Math.min(F.G - BALL, p.y - 260 * nachS + 1100 * nachS * nachS), BALL, -nachS * 6); if (nachS < pd) preis(c, vx, vy, 54, t, nachS / pd);
  } else {
    const fall = Math.min(F.G - 40 - p.y, nach * nach * 1400);
    c.save(); c.translate(p.x, p.y + fall); c.rotate(neigung(P, tb) * (1 - glatt(nach * 5))); if (p.phase) schal(c, t); schlitten(c); drawBall(c, "klassik", 0, 0, BALL, 0); c.restore();
  }
  if (nach > 0) haufen(c, P.ziel, F.G, glatt(nach * 3.2), true);   // eingesunken, aber der Ball bleibt zu sehen
  c.restore();
}

// ---------- Preis: Schneemann ----------
/** Über einem beliebigen Kopf an x, y: Schneekugel mit Sehschlitz (die eigenen Augen gucken heraus), Karotte, Eimer, Zweigarme.
 *  t s (Bewegung), k 0..1 über die Dauer des Zustands, dir Blickrichtung (nur die Karotte). Bleibt in 1,6 r nach oben, 1,45 r seitlich. */
export function preis(c, x, y, r, t, k, dir = 1) {
  const auf = clamp(k / 0.1), plopp = auf < 1 ? 0.6 + 0.4 * Math.sin(auf * 2.1) / Math.sin(2.1) : 1, weg = clamp((k - 0.84) / 0.16), lw = Math.max(1.6, r * 0.08);
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round";
  if (weg > 0) {   // platzt auf: Brocken fallen herunter
    c.globalAlpha *= clamp((1 - weg) * 2.5);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, d = r * (0.95 + weg * 0.3), px = Math.cos(a) * d, py = Math.sin(a) * d * 0.95 + weg * weg * r * 0.7; circ(c, px, py, r * 0.27 * (1 - weg * 0.45)); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * 0.8); }
    eimer(c, r, lw, 0.18 + weg * 0.5, weg * 0.12); c.restore(); return;
  }
  c.rotate(Math.sin(t * 20) * (k > 0.7 ? 0.05 : 0.018)); c.scale(plopp, plopp);
  for (const s of [-1, 1]) {   // Zweigarme rudern
    c.save(); c.translate(s * r * 1.05, r * 0.2); c.scale(s, 1); c.rotate(-0.55 + Math.sin(t * 11 + s) * 0.3);
    const L = r * 0.27; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.moveTo(L * 0.55, 0); c.lineTo(L * 0.9, -L * 0.42); c.moveTo(L * 0.55, 0); c.lineTo(L * 0.92, L * 0.4); c.lineWidth = lw * 2.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 1; c.strokeStyle = "#a8652f"; c.stroke(); c.restore();
  }
  const kugel = () => { c.beginPath(); c.arc(0, 0, r * 1.14, 0, TAU); c.closePath(); c.moveTo(-0.7 * r, -0.08 * r); c.bezierCurveTo(-0.72 * r, 0.34 * r, -0.28 * r, 0.3 * r, 0, 0.27 * r); c.bezierCurveTo(0.28 * r, 0.3 * r, 0.72 * r, 0.34 * r, 0.7 * r, -0.08 * r); c.bezierCurveTo(0.68 * r, -0.42 * r, 0.28 * r, -0.4 * r, 0, -0.38 * r); c.bezierCurveTo(-0.28 * r, -0.4 * r, -0.68 * r, -0.42 * r, -0.7 * r, -0.08 * r); c.closePath(); };
  circ(c, 0, 0, r * 1.14); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke();
  kugel(); c.fillStyle = "#fbfeff"; c.fill("evenodd");
  c.beginPath(); c.arc(0, 0, r * 1.12, -0.35, 2.3); c.arc(-0.14 * r, -0.12 * r, r * 1.02, 2.2, -0.3, true); c.closePath(); c.fillStyle = SCHATTEN; c.fill();
  kugel(); stroke(c, lw);
  c.beginPath(); for (const [a, b] of [[-0.42, 0.68], [-0.22, 0.81], [0, 0.86], [0.22, 0.81], [0.42, 0.68]]) { c.moveTo((a + 0.075) * r, b * r); c.arc(a * r, b * r, 0.075 * r, 0, TAU); } c.fillStyle = INK; c.fill();
  // Karotte: der Kopf dahinter hat keine freie Nase mehr
  c.save(); c.translate(dir * 0.02 * r, 0.4 * r); c.scale(dir * 0.9, 0.86); c.rotate(0.06 + Math.sin(t * 20) * 0.03); const kar = () => { c.beginPath(); c.moveTo(-0.04 * r, -0.17 * r); c.quadraticCurveTo(0.42 * r, -0.18 * r, 0.86 * r, 0.03 * r); c.quadraticCurveTo(0.4 * r, 0.2 * r, -0.04 * r, 0.17 * r); c.quadraticCurveTo(-0.17 * r, 0, -0.04 * r, -0.17 * r); c.closePath(); };
  kar(); c.fillStyle = MUETZE; c.fill(); c.beginPath(); c.moveTo(0.16 * r, -0.15 * r); c.lineTo(0.2 * r, -0.03 * r); c.moveTo(0.4 * r, 0.12 * r); c.lineTo(0.38 * r, 0.02 * r); c.lineWidth = lw * 0.6; c.strokeStyle = MUETZE_DUNKEL; c.stroke(); kar(); stroke(c, lw * 0.85); c.restore();
  eimer(c, r, lw, 0.16 + Math.sin(t * 11) * 0.03, 0); c.restore();
}
function eimer(c, r, lw, dreh, hub) {   // Blecheimer, falsch herum, der Henkel baumelt vorn
  c.save(); c.translate(0, -0.1 * r - hub * r * 0.3); c.rotate(-dreh);
  const e = () => { c.beginPath(); c.moveTo(-0.57 * r, -0.72 * r); c.lineTo(-0.41 * r, -1.33 * r); c.quadraticCurveTo(0, -1.41 * r, 0.41 * r, -1.33 * r); c.lineTo(0.57 * r, -0.72 * r); c.closePath(); }, rand = () => { c.beginPath(); c.roundRect(-0.67 * r, -0.8 * r, 1.34 * r, 0.18 * r, 0.09 * r); };
  c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; e(); c.stroke(); rand(); c.stroke();
  e(); c.fillStyle = "#93a7c4"; c.fill(); c.beginPath(); c.moveTo(-0.41 * r, -0.8 * r); c.lineTo(-0.3 * r, -1.3 * r); c.lineWidth = r * 0.12; c.strokeStyle = "#e3edfa"; c.stroke();
  c.beginPath(); c.moveTo(-0.45 * r, -1.08 * r); c.quadraticCurveTo(0, -1.0 * r, 0.45 * r, -1.08 * r); c.lineWidth = lw * 0.6; c.strokeStyle = "#5f7596"; c.stroke(); e(); stroke(c, lw);
  rand(); c.fillStyle = "#c3d1e6"; c.fill(); stroke(c, lw * 0.9);
  c.beginPath(); c.moveTo(-0.5 * r, -0.72 * r); c.bezierCurveTo(-0.4 * r, -0.44 * r, 0.4 * r, -0.44 * r, 0.5 * r, -0.72 * r); c.lineWidth = lw * 1.7; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 0.6; c.strokeStyle = "#e3edfa"; c.stroke(); c.restore();
}

// ---------- Tor: schüttelt sich wie ein nasser Hund und wird zur Plusterkugel, die Mütze fliegt und landet wieder auf dem Horn ----------
function torreaktion(c, r, k, dir) {
  const t = k * 2.4, sch = clamp(k / 0.45), puff = k < 0.42 ? 0 : k < 0.55 ? (k - 0.42) / 0.13 * 1.1 : 1, dreh = k < 0.42 ? Math.sin(k * 45) * 0.28 * Math.sin(sch * Math.PI) : 0;
  const huepf = Math.abs(Math.sin(clamp((k - 0.42) / 0.58) * Math.PI * 2)) * r * 0.3, flug = clamp((k - 0.42) / 0.46), hut = Math.sin(flug * Math.PI) * 0.62;
  c.save(); c.lineJoin = "round";
  c.fillStyle = "rgba(10,18,48,.25)"; c.beginPath(); c.ellipse(0, r * 1.5, r * (1 + puff * 0.2), r * 0.13, 0, 0, TAU); c.fill();
  for (let i = 0; i < 12; i++) { const z = hash(i), d = clamp(k * 1.7 - z * 0.35), a = i * TAU / 12 + z; if (d <= 0 || d >= 1) continue; c.save(); c.globalAlpha *= clamp((1 - d) * 2.5); const x = Math.cos(a) * r * (1 + d * 0.6), y = Math.sin(a) * r * (1.1 + d * 0.9) + d * d * r * 0.3; if (i % 3) schneeball(c, x, y, r * 0.09 * (1 + z)); else flocke(c, x, y, r * 0.2, a + d * 2, "#fff", 2); c.restore(); }
  c.translate(0, r * 0.12 - huepf); c.rotate(dreh);
  kopf(c, 0, 0, r * (1 + 0.13 * puff), { dir, mood: "happy", t, fluff: puff, hut, hutDreh: flug > 0 && flug < 1 ? flug * TAU : 0 });
  c.restore();
}

// ---------- Meister: der Pokal wird zur heißen Badewanne ----------
function pokal(c, s, hinten) {
  const G1 = "#ffd23f", G2 = "#f2a01c", schale = () => { c.beginPath(); c.moveTo(-1.45 * s, 0); c.bezierCurveTo(-1.4 * s, 1.15 * s, -0.7 * s, 1.4 * s, -0.25 * s, 1.45 * s); c.lineTo(0.25 * s, 1.45 * s); c.bezierCurveTo(0.7 * s, 1.4 * s, 1.4 * s, 1.15 * s, 1.45 * s, 0); c.ellipse(0, 0, 1.45 * s, 0.4 * s, 0, 0, Math.PI); c.closePath(); };
  if (hinten) {
    for (const [w, col] of [[0.42 * s, INK], [0.24 * s, G2]]) for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * 1.35 * s, 0.22 * s); c.bezierCurveTo(e * 2.15 * s, 0.05 * s, e * 2.05 * s, 0.95 * s, e * 1.15 * s, 0.85 * s); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, 1.45 * s, 0.4 * s, 0, 0, TAU); c.fillStyle = G2; c.fill(); stroke(c, s * 0.09); c.beginPath(); c.ellipse(0, 0.05 * s, 1.32 * s, 0.31 * s, 0, 0, TAU); c.fillStyle = "#8a4a22"; c.fill(); return;
  }
  c.beginPath(); c.roundRect(-0.2 * s, 1.4 * s, 0.4 * s, 0.35 * s, 0.05 * s); c.fillStyle = G2; c.fill(); stroke(c, s * 0.09); c.beginPath(); c.roundRect(-0.7 * s, 1.68 * s, 1.4 * s, 0.3 * s, 0.1 * s); c.fillStyle = HAUT; c.fill(); stroke(c, s * 0.09);
  const g = c.createLinearGradient(-1.45 * s, 0, 1.45 * s, 0); g.addColorStop(0, "#ffe98a"); g.addColorStop(0.45, G1); g.addColorStop(1, G2);
  schale(); c.fillStyle = g; c.fill(); stroke(c, s * 0.09); flocke(c, 0, 0.9 * s, 0.33 * s, 0.52, "#fff", s * 0.05);
  c.strokeStyle = "#fffbe0"; c.lineWidth = 0.1 * s; c.beginPath(); c.moveTo(-1.12 * s, 0.35 * s); c.quadraticCurveTo(-1.02 * s, 0.8 * s, -0.78 * s, 1.05 * s); c.stroke();
}
/** Dampf: geschwungene Fahne, unten breit, oben spitz */
function fahneDampf(c, x, y, h, w, t, a) {
  if (h < 2) return; const N = 12, X = u => x + Math.sin(u * 5.2 - t) * w * (0.35 + u * 0.9); c.save(); c.globalAlpha *= a; c.beginPath();
  for (const s of [-1, 1]) for (let j = 0; j <= N; j++) { const u = s < 0 ? j / N : 1 - j / N; c.lineTo(X(u) + s * w * 0.62 * Math.sin(Math.PI * Math.min(1, 0.18 + u * 0.82)), y - u * h); }
  c.closePath(); stroke(c, w * 0.5); c.fillStyle = "#fff"; c.fill(); c.restore();
}
function meister(c, r, k, dir) {
  const t = k * 4, kommt = glatt((k - 0.24) / 0.14), rein = clamp((k - 0.26) / 0.3), warm = clamp((k - 0.6) / 0.2), bod = r * 2.2;
  c.save(); c.lineJoin = c.lineCap = "round";
  // Schneetreiben wird zu Konfetti
  for (let i = 0; i < 14; i++) { const z = hash(i), x = (((i * 0.381) % 1) * 4.3 - 2.15) * r + Math.sin(t * 2 + i) * 4, y = ((z + k * 1.3) % 1) * r * 5.2 - r * 3.3; if (warm > 0.5) { c.save(); c.translate(x, y); c.rotate(t + i); c.fillStyle = [STREIF, BEERE, EIS, MUETZE][i % 4]; c.fillRect(-4.5, -3, 9, 6); c.restore(); } else flocke(c, x, y, r * 0.15, i + t, "rgba(255,255,255,.85)"); }
  const s = r, py = r * 0.34 + (1 - kommt) * r * 1.85;
  c.fillStyle = "rgba(10,18,48,.3)"; c.beginPath(); c.ellipse(0, bod + r * 0.08, r * 1.2, r * 0.12, 0, 0, TAU); c.fill();
  if (kommt > 0.02) { c.save(); c.translate(0, py); c.scale(kommt, kommt); pokal(c, s, true); c.restore(); }
  // Bibber zittert im Schnee, springt, taucht ein und taut auf
  const sprung = Math.sin(rein * Math.PI) * r * 0.95, sitz = -0.5 * r + (warm ? Math.sin(t * 2.5) * r * 0.05 : 0), hy = mix(bod - r * 1.15, sitz, glatt(rein)) - sprung, land = Math.sin(clamp((k - 0.62) / 0.2) * Math.PI);
  c.save(); if (rein >= 0.6) { c.beginPath(); c.moveTo(-4 * r, -5 * r); c.lineTo(4 * r, -5 * r); c.lineTo(4 * r, py); c.lineTo(1.1 * r, py); c.quadraticCurveTo(0, py + r * 0.2, -1.1 * r, py); c.lineTo(-4 * r, py); c.closePath(); c.clip(); }
  c.save(); c.translate(0, hy); if (warm) c.rotate(Math.sin(t * 2.5) * 0.07 * warm);
  kopf(c, 0, 0, r * 0.92, { dir, mood: k < 0.26 ? "" : "happy", t, hut: Math.sin(rein * Math.PI) * 0.3 + land * 0.12, spiess: warm > 0 ? clamp(warm * 2) : 0 }); c.restore();
  c.restore();
  // Kakao mit Marshmallows vor dem Kinn
  if (rein >= 0.6) { const w = Math.sin(t * 4) * 0.02 * r; c.beginPath(); c.moveTo(-1.06 * r, py + 0.01 * r); c.quadraticCurveTo(0, py + 0.2 * r + w, 1.06 * r, py + 0.01 * r); c.lineWidth = r * 0.1; c.strokeStyle = "#c98850"; c.stroke(); }
  if (kommt > 0.02) { c.save(); c.translate(0, py); c.scale(kommt, kommt); pokal(c, s, false); c.restore(); }
  if (rein >= 0.6) [[-1.08, -0.06], [-0.5, 0.2], [0.42, 0.22], [1.06, -0.04]].forEach(([x, y], i) => { c.save(); c.translate(x * s, py + y * s + Math.sin(t * 3 + i) * 2); c.rotate(Math.sin(t * 2 + i) * 0.2 + [-0.2, 0.12, -0.1, 0.25][i]); c.beginPath(); c.roundRect(-0.29 * s, -0.23 * s, 0.58 * s, 0.44 * s, 0.15 * s); c.fillStyle = i % 2 ? "#ffc2da" : "#fff"; c.fill(); stroke(c, s * 0.075); c.beginPath(); c.ellipse(0, -0.12 * s, 0.18 * s, 0.05 * s, 0, 0, TAU); c.fillStyle = i % 2 ? "#fff0f6" : "#e3ecf8"; c.fill(); c.restore(); });
  if (rein > 0.75 && warm < 0.3) for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 6); circ(c, Math.cos(a) * r * 1.75, py + Math.sin(a) * r * 1.25, r * 0.1); c.fillStyle = "#8a4a22"; c.fill(); stroke(c, 2); }
  if (warm > 0) [-1.5, 1.5, 1.95].forEach((x, i) => fahneDampf(c, x * r, py - r * (i > 1 ? 0.15 : 0.35), r * (i > 1 ? 0.85 : 1.35) * warm, r * 0.2, t * 2.4 + i * 1.9, warm));
  c.restore();
}

export default {
  id: "yeti", name: "Bibber", superName: "Schanzenschlitten",
  idee: "Der Yeti, dem immer kalt ist: Er klappert mit den Zähnen, an der Nase hängt ein Eiszapfen, und seine viel zu kleine Bommelmütze passt nur auf ein Horn.",
  regel: "Ein Schneeberg hebt den Ball in 0,3 s an, er rodelt 0,85 s durch ein Tal, springt nach 49 % des Wegs von der Schanze und segelt 0,7 s im Bogen ins Tor. Zusammen 1,85 s, aus der Nähe kürzer. Tupfen zeigen den Flug vorher. Der Schnee ist nur Bild.",
  abwehr: "Im Tal den Ball auf Kopfhöhe abfangen (0,5 s Schneemann) oder unter dem Flug hochspringen (1,0 s Schneemann). Als Schneemann mit Eimer und Karottennase läuft man langsamer und kann nicht springen.",
  kopf, super: superBild, torreaktion, meister, preis, bahn, dauer,
};
