// Blechi, der Blech-Roboter: roter Kasten, Bildschirm-Gesicht, Stufen-Antenne. Die Antenne hat dieselben rechten Winkel wie sein Schuss.
import { INK, TAU } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const ROT = "#f5402f", ROT_D = "#b81f2b", ROT_H = "#ff8468", GELB = "#ffc61f", GELB_D = "#e08a00", STAHL = "#dfe8f7", GLAS = "#101c46";
const LICHT = { "": "#4dffd0", happy: "#ffe23d", sad: "#6db4ff", angry: "#ff8a2b" };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ph = (k, a, b) => cl((k - a) / (b - a));
const weich = k => k * k * (3 - 2 * k), feder = k => 1 - Math.cos(k * 9) * Math.exp(-k * 5) * (1 - k);
const rr = (c, x, y, w, h, q) => { c.beginPath(); c.roundRect(x, y, w, h, q); };
const linie = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
const zug = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const punkt = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); };

// ---------- Kopf (Einheiten: Radius = 1, Blick nach rechts; dir spiegelt) ----------
/** Antenne als Eckpunkte: immer nur rechte Winkel, Stimmung ändert die Stufe */
function antenne(mood, t) {
  const w = Math.sin(t * 7);
  if (mood === "happy") return [[-0.5, -0.8], [-0.5, -1.38 - w * 0.03], [0.24, -1.38 - w * 0.03], [0.24, -1.66 - w * 0.05]];
  if (mood === "sad") return [[-0.5, -0.8], [-0.5, -1.42], [0.56, -1.42], [0.56, -1.17 + Math.sin(t * 2) * 0.02]];
  if (mood === "angry") return [[-0.5, -0.8], [-0.5, -1.27], [0.86 + Math.sin(t * 16) * 0.015, -1.27]];
  return [[-0.5, -0.8], [-0.5, -1.35], [0.22, -1.35], [0.22, -1.62 + Math.sin(t * 2.4) * 0.02]];
}
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, mood = o.mood || (o.effort ? "angry" : ""), t = o.t || 0, L = LICHT[mood], lw = Math.max(2, r * 0.085) / r;
  const A = antenne(mood, t), E = A[A.length - 1], BR = 0.18, rand = lw * 2.8, li = -dir;   // li: Seite, von der das Licht kommt
  const ohr = Math.sin(t * 9) * (mood === "angry" ? 0.025 : 0);
  const kasten = () => rr(c, -1, -0.82, 2, 1.76, 0.38);
  const ohren = s => rr(c, s > 0 ? 0.8 : -1.28 , -0.3 + ohr * s, 0.48, 0.64, 0.14);
  const sockel = () => rr(c, -0.71, -0.95, 0.42, 0.3, 0.1);
  c.save(); c.translate(x, y); c.scale(r * dir, r); c.lineJoin = c.lineCap = "round";
  // weißer Sticker-Rand um alles
  c.strokeStyle = "#fff"; c.fillStyle = "#fff";
  for (const f of [kasten, () => ohren(1), () => ohren(-1), sockel]) { f(); zug(c, rand, "#fff"); c.fill(); }
  linie(c, A); zug(c, 0.1 + lw * 3.5, "#fff"); punkt(c, E[0], E[1], BR + lw * 1.4, "#fff");
  // Antenne
  linie(c, A); zug(c, 0.1 + lw * 2, INK); zug(c, 0.1, STAHL);
  sockel(); c.fillStyle = GELB_D; c.fill(); zug(c, lw, INK);
  punkt(c, E[0], E[1], BR, L); zug(c, lw, INK); punkt(c, E[0] + li * 0.06, E[1] - 0.06, 0.05, "#fff");
  // Ohren: dicke gelbe Drehknöpfe
  for (const s of [-1, 1]) {
    ohren(s); c.fillStyle = GELB; c.fill();
    c.save(); c.clip(); c.fillStyle = GELB_D; c.fillRect(-2, 0.14, 4, 0.3); c.fillStyle = "#ffe88c"; c.fillRect(-2, -0.32, 4, 0.13); c.restore();
    ohren(s); zug(c, lw, INK);
  }
  // Kasten
  kasten(); c.fillStyle = ROT; c.fill();
  c.save(); c.clip();
  c.fillStyle = ROT_D; c.beginPath(); c.rect(-1.1, 0.66, 2.2, 0.4); c.fill();
  c.fillStyle = ROT_H; rr(c, li > 0 ? -0.6 : -0.86, -0.735, 1.46, 0.085, 0.055); c.fill();
  c.restore();
  // Nieten unten, Lüftung hinten
  if (r > 16) {
    for (const nx of [-0.62, 0.72]) { punkt(c, nx, 0.79, 0.055, ROT_H); }
    for (let i = 0; i < 3; i++) { rr(c, -0.2 + i * 0.2, 0.755, 0.12, 0.07, 0.035); c.fillStyle = INK; c.fill(); }
  }
  kasten(); zug(c, lw, INK);
  // Bildschirm
  const scheibe = () => rr(c, -0.72, -0.57, 1.6, 1.18, 0.27);
  scheibe(); c.fillStyle = GLAS; c.fill();
  c.save(); c.clip();
  const g = c.createRadialGradient(0.08, 0, 0.1, 0.08, 0, 1); g.addColorStop(0, L); g.addColorStop(1, GLAS); c.globalAlpha = 0.2; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.globalAlpha = 1;
  gesicht(c, o, mood, L, t, dir, lw);
  // Glanz auf dem Glas
  c.globalAlpha = 0.16; c.fillStyle = "#fff"; c.beginPath(); const gx = li > 0 ? 0.62 : -0.5;
  linie(c, [[gx - 0.12, -0.7], [gx + 0.16, -0.7], [gx + 0.16 - 0.4 * dir, 0.7], [gx - 0.12 - 0.4 * dir, 0.7]]); c.fill(); c.globalAlpha = 1;
  // Blech-Rollo als Augenbrauen
  const rollo = mood === "angry" ? [[-0.9, -0.52], [0.08, -0.1], [1.05, -0.52]] : mood === "sad" ? [[-0.9, -0.12], [0.08, -0.5], [1.05, -0.12]] : null;
  if (rollo) { linie(c, [[-0.9, -0.9], ...rollo, [1.05, -0.9]]); c.closePath(); c.fillStyle = ROT; c.fill(); linie(c, rollo); zug(c, lw, INK); }
  c.restore();
  scheibe(); zug(c, lw * 0.95, INK);
  if (mood === "angry" && !o.still) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {   // Dampf aus den Ohren
    const k = (t * 0.9 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1, q = 0.07 + k * 0.07; c.globalAlpha = 1 - k;
    punkt(c, s * (1.16 + k * 0.12), -0.42 - k * 0.42, q, "#fff"); zug(c, lw * 0.5, INK); c.globalAlpha = 1;
  }
  if (o.frozen) { c.globalAlpha = 0.5; kasten(); c.fillStyle = "#bdf3ff"; c.fill(); }
  c.restore();
}
function gesicht(c, o, mood, L, t, dir, lw) {
  const look = o.look ?? (dir > 0 ? 0 : Math.PI), px = Math.cos(look) * dir * 0.075, py = Math.sin(look) * 0.09, mx = 0.08;
  for (const s of [-1, 1]) {
    const ex = mx + s * 0.35;
    if (o.augen === "stern") {
      c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(t * 5) * 0.15, q = i % 2 ? 0.13 : 0.28; c.lineTo(ex + Math.cos(a) * q, -0.14 + Math.sin(a) * q); }
      c.closePath(); c.fillStyle = L; c.fill(); zug(c, 0.05, L);
    } else if (mood === "happy") { linie(c, [[ex - 0.18, -0.02], [ex, -0.27], [ex + 0.18, -0.02]]); zug(c, 0.15, L); }
    else if (o.blink) { linie(c, [[ex - 0.17, -0.12], [ex + 0.17, -0.12]]); zug(c, 0.11, L); }
    else {
      rr(c, ex - 0.225, -0.43, 0.45, 0.6, 0.15); c.fillStyle = L; c.fill();
      const dy = mood === "sad" ? 0.1 : mood === "angry" ? 0.07 : 0;
      rr(c, ex - 0.12 + px, -0.28 + py + dy, 0.24, 0.31, 0.09); c.fillStyle = INK; c.fill();
      rr(c, ex - 0.07 - dir * 0.03 + px, -0.24 + py + dy, 0.1, 0.11, 0.03); c.fillStyle = "#fff"; c.fill();
    }
  }
  if (mood === "happy") {
    c.beginPath(); c.moveTo(mx - 0.32, 0.17); c.lineTo(mx + 0.32, 0.17); c.quadraticCurveTo(mx + 0.28, 0.5, mx, 0.5); c.quadraticCurveTo(mx - 0.28, 0.5, mx - 0.32, 0.17); c.closePath(); c.fillStyle = L; c.fill(); zug(c, 0.05, L);
  } else if (mood === "sad") {
    linie(c, [[mx - 0.2, 0.47], [mx - 0.2, 0.36], [mx + 0.2, 0.36], [mx + 0.2, 0.47]]); zug(c, 0.09, L);
    const k = t * 0.7 % 1; c.fillStyle = "#e8f6ff"; rr(c, mx - 0.6, 0.12 + Math.floor(k * 5) * 0.08, 0.13, 0.13, 0.03); c.fill();   // eckige Träne
  } else if (mood === "angry") { linie(c, [[-0.3, 0.42], [-0.15, 0.29], [0, 0.42], [0.15, 0.29], [0.3, 0.42]].map(p => [p[0] + mx, p[1]])); zug(c, 0.1, L); }
  else { linie(c, [[mx - 0.24, 0.29], [mx - 0.24, 0.41], [mx + 0.24, 0.41], [mx + 0.24, 0.29]]); zug(c, 0.09, L); }
}

// ---------- Super: Leiterbahn ----------
const PLAN = { auf: 0.28, ab: 0.82, hoch: 290, tief: 545 };
function bahn(x0, y0, F) {
  const d = F.dir || 1, gl = d > 0 ? F.W - F.GOAL_W : F.GOAL_W, D = gl - x0, xa = x0 + D * PLAN.auf, xb = x0 + D * PLAN.ab;
  return [[x0, y0], [xa, y0], [xa, PLAN.hoch], [xb, PLAN.hoch], [xb, PLAN.tief], [gl + d * 52, PLAN.tief]];
}
const laenge = P => P.slice(1).reduce((s, p, i) => s + Math.abs(p[0] - P[i][0]) + Math.abs(p[1] - P[i][1]), 0);
/** Teilstück der Bahn von Weg a bis b */
function stueck(P, a, b) {
  const out = []; let w = 0;
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1], q = P[i], l = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]), u = cl((a - w) / l), v = cl((b - w) / l);
    if (b > w && a < w + l) { const at = z => [p[0] + (q[0] - p[0]) * z, p[1] + (q[1] - p[1]) * z]; if (!out.length) out.push(at(u)); out.push(at(v)); }
    w += l;
  }
  return out;
}
/** Weg nach Fahrzeit s: gleiches Tempo, an jeder Ecke kurz stehen bleiben */
const TEMPO = 1500, KLICK = 0.06;
function wegNach(P, s) {
  let w = 0;
  for (let i = 1; i < P.length; i++) { const l = Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]), T = l / TEMPO; if (s <= T) return w + s * TEMPO; s -= T; w += l; if (s <= KLICK) return w; s -= KLICK; }
  return w;
}
const pad = (c, x, y, r, col) => { punkt(c, x, y, r + 5, INK); punkt(c, x, y, r, col); punkt(c, x, y, r * 0.42, INK); };
const quadrat = (c, x, y, s, a, col) => { c.save(); c.translate(x, y); c.rotate(a); rr(c, -s, -s, s * 2, s * 2, s * 0.3); c.fillStyle = col; c.fill(); zug(c, Math.max(1.4, s * 0.3), INK); c.restore(); };
const schatten = (c, x, w) => { c.fillStyle = "rgba(6,20,40,.3)"; c.beginPath(); c.ellipse(x, 642, w, 11, 0, 0, TAU); c.fill(); };

function superBild(c, k, F) {
  const d = F.dir || 1, m = x => d > 0 ? x : F.W - x, xs = m(420), xv = m(1350), P = bahn(m(505), 575, F), LL = laenge(P);
  const vor = LL * weich(ph(k, 0.06, 0.18)), weg = wegNach(P, ph(k, 0.17, 0.795) * (LL / TEMPO + 4 * KLICK)), t = k * 2.2, aus = 1 - ph(k, 0.86, 1) * 0.75;
  c.save(); c.lineJoin = "miter"; c.lineCap = "round";
  // Vorschau: ganze Bahn als dunkle Leiterbahn mit Lichtpunkten in Fahrtrichtung
  if (vor > 0 && k < 0.8) {
    const V = stueck(P, weg, vor);
    if (V.length > 1) {
      linie(c, V); zug(c, 30, INK); zug(c, 19, "#0f7f74");
      c.setLineDash([2, 34]); c.lineDashOffset = -k * 700; zug(c, 11, LICHT[""]); c.setLineDash([]);
    }
  }
  // gefahrene Bahn: hell, mit zwei Nebenbahnen, die in Lötpunkten enden
  if (weg > 0) {
    const S = stueck(P, 0, weg); c.globalAlpha = aus;
    if (S.length > 1) { linie(c, S); zug(c, 44, INK); zug(c, 32, LICHT[""]); zug(c, 14, "#f3fffb"); }
  }
  // Abzweige zeigen: das ist eine Platine
  let w = 0;
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1], q = P[i], l = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]), hor = p[1] === q[1];
    if (hor && i < 5) for (const [u, s, h] of i === 1 ? [[0.45, -1, 62]] : [[0.22, 1, 58], [0.5, -1, 58], [0.72, 1, 58]]) {
      const an = w + l * u; if (vor < an) continue;
      const x = p[0] + (q[0] - p[0]) * u, y = p[1], hell = weg > an, X = x + d * 46;
      linie(c, [[x, y + s * 24], [x, y + s * h], [X, y + s * h]]); c.globalAlpha = aus; zug(c, 19, INK); zug(c, 9, hell ? LICHT[""] : "#0f7f74"); pad(c, X, y + s * h, 12, hell ? LICHT.happy : "#0f7f74");
    }
    w += l;
    if (i < 5 && vor >= w) pad(c, q[0], q[1], 27, weg > w ? LICHT.happy : GELB_D);
  }
  c.globalAlpha = 1;
  // Ziel-Lötpunkt im Tor
  const Z = P[5]; if (vor >= LL && k < 0.8) { const q = 30 + Math.sin(t * 9) * 5; c.beginPath(); c.arc(Z[0], Z[1], q, 0, TAU); zug(c, 16, INK); zug(c, 8, LICHT.happy); }
  // Tor: das Netz wird zur Platine
  const e = ph(k, 0.8, 1);
  if (e > 0) {
    const gl = Z[0] - d * 52, X = z => gl + d * z;
    c.globalAlpha = 1 - ph(e, 0.85, 1) * 0.5;
    [[455, 16], [500, 60], [590, 60], [625, 16]].forEach(([y, u], i) => { const g = ph(e, 0.05 * i, 0.4 + 0.05 * i); linie(c, stueck([[Z[0], Z[1]], [X(u), Z[1]], [X(u), y], [X(96), y]], 0, 200 * g)); if (g > 0) { zug(c, 17, INK); zug(c, 8, LICHT[""]); } if (g >= 1) pad(c, X(96), y, 9, LICHT.happy); });
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * 0.34, q = 60 + weich(cl(e * 1.2)) * (110 + (i % 3) * 45); quadrat(c, Z[0] + d * Math.cos(a) * q, Z[1] - 20 + Math.sin(a) * q * 0.9 + e * e * 50, 17 - (i % 3) * 3, a + e * 5, [LICHT[""], GELB, ROT][i % 3]); }
    c.globalAlpha = 1;
  }
  // Köpfe: der Verteidiger springt nach der oberen Bahn, der Ball biegt hinter ihm ab
  const s1 = ph(k, 0.42, 0.78), hv = Math.sin(s1 * Math.PI) * 200, stoss = Math.sin(ph(k, 0.14, 0.24) * Math.PI) * 16, jub = k > 0.82 ? Math.abs(Math.sin((k - 0.82) * 24)) * 46 : 0;
  schatten(c, xs, 50); schatten(c, xv, 50 - hv * 0.1);
  kopf(c, xs + d * stoss, 586 - jub, 54, { dir: d, look: d > 0 ? 0 : Math.PI, mood: k > 0.8 ? "happy" : k > 0.03 ? "angry" : "", t: k * 3 });
  grau(c, xv, 586 - hv, 54, -d, P, stueck(P, 0, Math.max(1, weg)).pop(), k);
  const b = weg > 0 ? stueck(P, 0, weg).pop() : P[0], by = k > 0.8 ? cl(b[1] + ph(k, 0.8, 0.9) ** 2 * 71, 0, 616) : b[1];
  if (k < 0.8 && vor > 0) { punkt(c, b[0], by, 37, INK); punkt(c, b[0], by, 32, "#f3fffb"); }
  drawBall(c, "klassik", b[0], by, 24, d * weg / 60);
  c.restore();
}
/** Einfacher grauer Gegner; schaut dem Ball nach */
function grau(c, x, y, r, dir, P, b, k) {
  const a = Math.atan2(b[1] - y, b[0] - x), tor = k > 0.8;
  punkt(c, x, y, r + 6, "#fff"); punkt(c, x, y, r, INK); punkt(c, x, y, r - 4.6, "#aab4c8");
  for (const s of [-1, 1]) { const ex = x + dir * 7 + s * 15; c.beginPath(); c.ellipse(ex, y - 2, 10, 13, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); zug(c, 3, INK); punkt(c, ex + Math.cos(a) * 4, y - 2 + Math.sin(a) * 5, 5.4, INK); }
  c.beginPath(); if (tor) c.arc(x + dir * 7, y + 32, 9, Math.PI * 1.1, Math.PI * 1.9); else c.ellipse(x + dir * 7, y + 25, 6, 7, 0, 0, TAU); if (!tor) { c.fillStyle = INK; c.fill(); } else zug(c, 4.5, INK);
}

// ---------- Tor: Hals fährt aus, Kopf klickt viermal um 90 Grad herum ----------
function torreaktion(c, r, k, dir = 1) {
  const auf = k < 0.2 ? -0.12 * Math.sin(ph(k, 0, 0.2) * Math.PI) : k < 0.76 ? 0.95 * feder(ph(k, 0.2, 0.42)) : 0.95 * (1 - weich(ph(k, 0.76, 0.92))), hy = -auf * r, st = ph(k, 0.32, 0.76) * 4, n = Math.min(4, Math.floor(st) + weich(cl((st % 1) * 2.4))) % 4;
  c.save(); c.lineJoin = c.lineCap = "round";
  if (auf > 0.05) {   // Teleskop-Hals
    const y0 = r * 0.92, h = y0 - hy;
    for (const [w, u, col] of [[0.17, 1, STAHL], [0.27, 0.62, "#a9b8d6"], [0.38, 0.3, STAHL]]) { rr(c, -w * r, y0 - h * u, w * 2 * r, h * u, r * 0.06); zug(c, r * 0.24, "#fff"); c.fillStyle = col; c.fill(); zug(c, r * 0.085, INK); }
    rr(c, -0.8 * r, r * 0.8, 1.6 * r, r * 0.3, r * 0.12); zug(c, r * 0.24, "#fff"); c.fillStyle = GELB; c.fill(); zug(c, r * 0.085, INK);
  }
  const e = ph(k, 0.3, 1);
  if (e > 0 && e < 1) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4, q = r * (1.2 + e * 0.55); c.globalAlpha = cl((1 - e) * 2.5); quadrat(c, Math.cos(a) * q, hy + Math.sin(a) * q * 1.1, r * 0.11, a + e * 6, [LICHT[""], GELB, "#fff"][i % 3]); }
  c.globalAlpha = 1; c.translate(0, hy); c.rotate(dir * n * Math.PI / 2);
  if (k < 0.2) { const s = Math.sin(ph(k, 0, 0.2) * Math.PI) * 0.12; c.translate(0, r * s); c.scale(1 + s, 1 - s); }
  kopf(c, 0, 0, r * (1 - 0.14 * weich(cl(auf))), { dir, mood: "happy", t: k * 3 }); c.restore();
}

// ---------- Meister: Greifarme stemmen den Pokal, dahinter leuchtet die goldene Platine auf ----------
function pokal(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  const kelch = () => { c.beginPath(); c.moveTo(-15, -20); c.lineTo(15, -20); c.lineTo(13, -4); c.quadraticCurveTo(10, 8, 0, 9); c.quadraticCurveTo(-10, 8, -13, -4); c.closePath(); };
  const henkel = () => { linie(c, [[-13, -14], [-24, -14], [-24, -1], [-11, -1]]); c.moveTo(13, -14); c.lineTo(24, -14); c.lineTo(24, -1); c.lineTo(11, -1); };
  const fuss = () => rr(c, -12, 15, 24, 8, 2), stiel = () => rr(c, -4, 6, 8, 12, 1);
  henkel(); zug(c, 14, "#fff"); for (const f of [kelch, stiel, fuss]) { f(); zug(c, 10, "#fff"); }
  henkel(); zug(c, 8.5, INK); zug(c, 3.5, GELB);
  for (const f of [stiel, fuss, kelch]) { f(); c.fillStyle = GELB; c.fill(); zug(c, 3.4, INK); }
  c.fillStyle = "#fff3b0"; rr(c, -10, -15, 4, 13, 2); c.fill(); c.restore();
}
function meister(c, r, k, dir = 1) {
  const u = r / 34, arm = weich(ph(k, 0.08, 0.34)), heb = feder(ph(k, 0.34, 0.62)) * (k > 0.34), licht = ph(k, 0.45, 0.95), fest = k > 0.6;
  c.save(); c.scale(u, u); c.lineJoin = "round"; c.lineCap = "round";
  // Riesen-Chip klappt hinter ihm auf, seine Beinchen gehen reihum an
  if (licht > 0) {
    const q = Math.max(0.05, Math.min(1.03, feder(cl(licht * 1.6)))); c.save(); c.translate(0, -22); c.scale(q, q);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const an = licht * 9 - 1.5 > i; rr(c, s > 0 ? 55 : -73, -70 + i * 25, 18, 11, 3); c.fillStyle = an ? (Math.floor(k * 12 + i) % 3 ? GELB : "#fff") : "#7c6a3a"; c.fill(); zug(c, 3.4, INK); }
    const platte = () => rr(c, -64, -88, 128, 166, 12); platte(); c.fillStyle = "#0f7f74"; c.fill();
    c.save(); c.clip(); c.translate(0, -34);
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -170); c.lineTo(22, -170); c.fillStyle = "rgba(77,255,208,.32)"; c.fill(); }
    c.restore(); platte(); zug(c, 4.5, INK); rr(c, -57, -81, 114, 152, 8); zug(c, 2.4, LICHT[""]); c.restore();
  }
  const py = 10 - 76 * heb, ky = 34 + (fest ? Math.sin(k * 26) * 1.5 : 0);
  if (k > 0.34) pokal(c, 0, py, 1.05);
  // Arme: raus, hoch, rein (natürlich im rechten Winkel)
  const hoehe = k > 0.34 ? py - 4 : ky - 10 - 16 * arm;
  if (arm > 0) for (const s of [-1, 1]) {
    const B = [[s * 38, ky + 2], [s * (38 + 18 * arm), ky + 2], [s * (38 + 18 * arm), hoehe], [s * (56 * arm + 38 * (1 - arm) - 20 * heb), hoehe]];
    linie(c, B); zug(c, 16, "#fff"); zug(c, 11, INK); zug(c, 5.5, STAHL);
    const h = B[3]; punkt(c, B[2][0], B[2][1], 6.5, INK); punkt(c, B[2][0], B[2][1], 3.6, GELB);
    linie(c, [[h[0] - s * 7, h[1] - 8], [h[0], h[1] - 8], [h[0], h[1] + 8], [h[0] - s * 7, h[1] + 8]]); zug(c, 9, INK); zug(c, 4, GELB);
  }
  kopf(c, 0, ky, 34, { dir, mood: "happy", t: k * 3, augen: fest ? "stern" : "" });
  if (k > 0.6) { const e = ph(k, 0.6, 1.15); for (let i = 0; i < 10; i++) { const x = (i % 2 ? 1 : -1) * (46 + (i * 13) % 27), y = -108 + ((i * 31) % 70) + e * 100; quadrat(c, x, y, 4.6, i + e * 7, [ROT, LICHT[""], GELB, "#fff"][i % 4]); } }
  c.restore();
}

export default {
  id: "roboter", name: "Blechi", superName: "Leiterbahn",
  idee: "Ein Blech-Roboter mit Bildschirm-Gesicht: Seine Antenne ist eine Treppe aus rechten Winkeln, und genau so fliegt auch sein Ball.",
  regel: "Erst leuchtet 0,3 s lang der ganze Plan auf, dann fährt der Ball ihn mit 1500 px/s ab: vor, hoch (bei 28 % des Wegs zum Tor, auf y 290), vor, runter (bei 82 %, auf y 545), ins Tor. An jeder Ecke klickt er 0,06 s. Zusammen etwa 1,7 s.",
  abwehr: "Nicht nach der oberen Bahn springen, sondern zur letzten Ecke vor dem Tor laufen: Dort kommt der Ball herunter. Preis, 1,2 s Roboter-Modus: nur rechte Winkel, also laufen oder senkrecht springen, nicht beides zugleich.",
  kopf, super: superBild, torreaktion, meister,
};
