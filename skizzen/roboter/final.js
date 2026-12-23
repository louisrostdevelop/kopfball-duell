// Blechi, der Blech-Roboter: roter Kasten, Bildschirm-Gesicht, Stufen-Antenne, eine Schraube locker.
// Die Antenne hat dieselben rechten Winkel wie sein Schuss. Alles flächig, ohne Verläufe, Filter und Schatten.
import { INK, TAU } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const ROT = "#f5402f", ROT_D = "#b81f2b", ROT_H = "#ff8468", GELB = "#ffc61f", GELB_D = "#e08a00", STAHL = "#dfe8f7", STAHL_D = "#9fb0d0", GLAS = "#101c46", PLATINE = "#0f7f74", NACHT = "#14235e", PLAN = "#2fd9bd", HELL = "#f3fffb";
const LICHT = { "": "#4dffd0", happy: "#ffe23d", sad: "#9ad8ff", angry: "#ffa53d" };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ph = (k, a, b) => cl((k - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const weich = k => k * k * (3 - 2 * k), feder = k => 1 - Math.cos(k * 9) * Math.exp(-k * 5) * (1 - k);
const rr = (c, x, y, w, h, q) => { c.beginPath(); c.roundRect(x, y, w, h, q); };
const linie = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
const zug = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const punkt = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); };
const voll = (c, col, lw) => { c.fillStyle = col; c.fill(); zug(c, lw, INK); };

// ---------- Kopf (Einheiten: Radius = 1, Blick nach rechts; dir spiegelt). Alles bleibt in 1,7 nach oben und 1,5 zur Seite ----------
/** Antenne als Eckpunkte: immer nur rechte Winkel, die Stimmung ändert die Stufe */
function antenne(mood, t) {
  const w = Math.sin(t * 7), F = -0.34;
  if (mood === "happy") return [[F, -0.7], [F, -1.14 + w * 0.03], [0.62, -1.14 + w * 0.03], [0.62, -1.43 + w * 0.02]];
  if (mood === "sad") return [[F, -0.7], [F, -1.38], [0.58, -1.38], [0.58, -1.08 + Math.sin(t * 2) * 0.03]];
  if (mood === "angry") return [[F, -0.7], [F, -1.1], [0.92 + Math.sin(t * 16) * 0.015, -1.1]];
  return [[F, -0.7], [F, -1.14], [0.62, -1.14], [0.62, -1.445 + Math.sin(t * 2.4) * 0.015]];
}
/** Schraube: steht bei 0,0 und zeigt nach oben (-y); L Schaftlänge, dreh lässt Gewinde und Schlitz wandern. Ganz klein (dicke Linie) ohne Gewinde und Schlitz */
function schraube(c, L, dreh, lw, weiss, farbe = STAHL) {
  const kl = lw > 0.09, hut = () => { c.beginPath(); c.moveTo(-0.21, -L); c.lineTo(0.21, -L); c.quadraticCurveTo(0.21, -L - 0.21, 0, -L - 0.21); c.quadraticCurveTo(-0.21, -L - 0.21, -0.21, -L); c.closePath(); };
  if (weiss) { linie(c, [[0, 0], [0, -L]]); zug(c, 0.16 + weiss * 2 + lw, "#fff"); hut(); zug(c, lw + weiss * 2, "#fff"); return; }
  c.beginPath(); c.rect(-0.08, -L, 0.16, L + 0.02); voll(c, STAHL_D, lw * 0.8);
  if (!kl) { const q = ((dreh * 0.16) % 0.1 + 0.1) % 0.1; c.beginPath(); for (let y = -L + 0.03 + q; y < -0.02; y += 0.1) { c.moveTo(-0.1, y + 0.03); c.lineTo(0.1, y - 0.03); } zug(c, lw * 0.6, INK); }
  hut(); voll(c, farbe, lw * 0.8);
  if (!kl) { const s = Math.cos(dreh) * 0.11; linie(c, [[s, -L - 0.17], [s, -L - 0.08]]); zug(c, lw * 0.75, INK); }
}
const SX = -0.72, SY = -0.47;   // Loch der Schraube an der Gehäuseecke
function lockereSchraube(c, mood, t, lw, weiss) {
  const kl = lw > 0.09;
  const spirale = (P, n) => { c.beginPath(); for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), [x, y, a] = P(u), s = i % 2 ? 0.085 : -0.085; c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } zug(c, weiss ? lw * 2 + weiss * 2 : lw * 1.75, weiss ? "#fff" : INK); if (!weiss) zug(c, lw * 0.6, "#fff"); };
  c.save(); c.translate(SX, SY);
  if (mood === "happy") {          // hüpft auf einer Feder
    const h = 0.24 + Math.abs(Math.sin(t * 7)) * 0.12; c.rotate(-0.86 + Math.sin(t * 7) * 0.08); if (kl) schraube(c, h + 0.12, 0, lw, weiss); else { spirale(u => [0, -0.04 - h * u, 0], 3); c.translate(0, -h - 0.04); schraube(c, 0.1, t * 6, lw, weiss); }
  } else if (mood === "sad") {     // der Schaft ist weich geworden: Er biegt sich in einem Bogen herunter, der Kopf hängt
    const q = Math.sin(t * 2) * 0.03, B = [[0.04, 0.02], [-0.1, -0.4], [-0.44 + q, -0.42], [-0.45 + q, -0.06]], at = (u, i) => { const v = 1 - u; return v * v * v * B[0][i] + 3 * v * v * u * B[1][i] + 3 * v * u * u * B[2][i] + u * u * u * B[3][i]; };
    c.beginPath(); c.moveTo(...B[0]); c.bezierCurveTo(...B[1], ...B[2], ...B[3]);
    if (weiss) zug(c, 0.16 + lw + weiss * 2, "#fff");
    else {
      zug(c, 0.16 + lw * 0.9, INK); zug(c, 0.16 - lw * 0.7, STAHL_D);
      if (!kl) { c.beginPath(); for (const u of [0.24, 0.42, 0.6, 0.78]) { const x = at(u, 0), y = at(u, 1), a = Math.atan2(at(u + 0.02, 1) - y, at(u + 0.02, 0) - x) + 1.9, e = 0.085; c.moveTo(x - Math.cos(a) * e, y - Math.sin(a) * e); c.lineTo(x + Math.cos(a) * e, y + Math.sin(a) * e); } zug(c, lw * 0.6, INK); }
    }
    c.translate(-0.45 + q, -0.07); c.rotate(Math.PI - q * 3 + 0.12); schraube(c, 0.05, 0.6, lw, weiss);
  } else if (mood === "angry") {   // dreht sich fest
    c.rotate(-0.82); schraube(c, 0.17, -t * 9, lw, weiss, "#ffd9a0");
  } else {                         // steht schief halb draußen und wackelt
    c.rotate(-0.95 + Math.sin(t * 3.1) * 0.13); schraube(c, 0.42, Math.sin(t * 3.1) * 0.8, lw, weiss);
  }
  c.restore();
}
/** Antenne mit Sockel und Lampe; weiss > 0 zeichnet nur den Sticker-Rand */
function antenneBild(c, mood, t, lw, weiss, klein, li) {
  const A = antenne(mood, t), E = A[A.length - 1], BR = klein ? 0.2 : 0.145, rohr = klein ? 0.085 : 0.075, la = klein ? 0.085 : lw * 0.85, sockel = () => rr(c, -0.51, -0.76, 0.34, 0.24, 0.07);
  if (weiss) { sockel(); zug(c, lw + weiss * 2, "#fff"); linie(c, A); zug(c, rohr + la * 2 + weiss * 1.5, "#fff"); punkt(c, E[0], E[1], BR + lw / 2 + weiss * 0.9, "#fff"); return; }
  linie(c, A); zug(c, rohr + la * 2, INK); zug(c, rohr, STAHL);
  sockel(); voll(c, GELB_D, lw);
  punkt(c, E[0], E[1], BR, LICHT[mood] || LICHT[""]); zug(c, lw, INK); if (!klein) punkt(c, E[0] + li * 0.05, E[1] - 0.05, 0.04, "#fff");
}
/** Dampfstoß aus einer Ohrkappe: drei Ballen mit einer gemeinsamen Kontur; k 0..1 wächst, steigt, zieht sich zusammen */
function dampf(c, s, k, lw) {
  const g = Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.12)), x = s * (1.17 + k * 0.08), y = -0.36 - k * 0.42, B = [[0, 0, 0.115], [s * 0.1, -0.11, 0.09], [-s * 0.08, -0.13, 0.1]];
  for (const [e, col] of [[lw * 0.8, INK], [0, "#fff"]]) for (const [a, b, q] of B) punkt(c, x + a * g, y + b * g, q * g + e, col);
}
/** o wie im Vertrag; blink darf auch 0..1 sein (Augen klappen zu). Dazu: augen "stern", glatt (ohne Antenne und Schraube) */
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, mood = o.mood || (o.effort ? "angry" : ""), t = o.t || 0, L = LICHT[mood] || LICHT[""], lw = Math.max(1.5, r * 0.085) / r, klein = r < 17;
  const aus = klein ? 1.1 / r : 0.085, li = -dir;   // aus: weißer Rand; li: Seite, von der das Licht kommt
  const ohr = mood === "angry" ? Math.sin(t * 9) * 0.02 : 0;
  const kasten = () => rr(c, -0.93, -0.65, 1.86, 1.57, [0.42, 0.42, 0.56, 0.56]);
  const hals = s => rr(c, s > 0 ? 0.8 : -1.14, -0.09, 0.34, 0.3, 0.02), kappe = s => rr(c, s > 0 ? 0.99 : -1.25, -0.26 + ohr * s, 0.26, 0.64, 0.12);
  c.save(); c.translate(x, y); c.scale(r * dir, r); c.lineJoin = c.lineCap = "round";
  // weißer Sticker-Rand
  c.fillStyle = "#fff"; kasten(); zug(c, lw + aus * 2, "#fff");
  for (const s of [-1, 1]) for (const f of [hals, kappe]) { f(s); c.fill(); zug(c, lw + aus * 2, "#fff"); }
  if (!o.glatt) {
    antenneBild(c, mood, t, lw, aus, klein); lockereSchraube(c, mood, t, lw, aus * 0.9); antenneBild(c, mood, t, lw, 0, klein, -1);
  }
  // Ohren: gelbe Drehknöpfe auf einer Stahlachse, frei vom Kasten
  for (const s of [-1, 1]) {
    const q = s > 0 ? 0.99 : -1.25, y = ohr * s; hals(s); voll(c, STAHL_D, lw); kappe(s); c.fillStyle = GELB; c.fill();
    c.fillStyle = GELB_D; rr(c, q, 0.19 + y, 0.26, 0.19, [0, 0, 0.12, 0.12]); c.fill(); if (!klein) { c.fillStyle = "#ffe88c"; rr(c, q, -0.26 + y, 0.26, 0.13, [0.12, 0.12, 0, 0]); c.fill(); }
    kappe(s); zug(c, lw, INK);
  }
  if (!o.glatt && mood !== "sad") lockereSchraube(c, mood, t, lw, 0);
  // Kasten
  kasten(); c.fillStyle = ROT; c.fill();
  c.fillStyle = ROT_D; c.beginPath(); c.moveTo(-0.9, 0.62); c.lineTo(0.9, 0.62); c.quadraticCurveTo(0.8, 0.92, 0.37, 0.92); c.lineTo(-0.37, 0.92); c.quadraticCurveTo(-0.8, 0.92, -0.9, 0.62); c.fill();
  if (!klein) {
    c.fillStyle = ROT_H; rr(c, dir > 0 ? -0.6 : -0.5, -0.575, 1.1, 0.06, 0.035); c.fill();
    for (const nx of [-0.52, 0.52]) punkt(c, nx, 0.775, 0.05, ROT_H);
    c.fillStyle = INK; c.beginPath(); for (let i = 0; i < 3; i++) c.roundRect(-0.26 + i * 0.2, 0.745, 0.12, 0.065, 0.03); c.fill();
  }
  kasten(); zug(c, lw, INK);
  if (!o.glatt && mood === "sad") lockereSchraube(c, mood, t, lw, 0);
  // Bildschirm
  const scheibe = () => rr(c, -0.7, -0.48, 1.5, 1.13, 0.29);
  scheibe(); c.fillStyle = GLAS; c.fill();
  c.save(); c.clip();
  if (!klein) { c.globalAlpha = 0.13; c.fillStyle = L; rr(c, -0.6, -0.38, 1.3, 0.93, 0.24); c.fill(); c.globalAlpha = 1; }
  gesicht(c, o, mood, L, t, dir, klein);
  if (!klein) { const gx = dir > 0 ? -0.46 : 0.56; c.globalAlpha = 0.16; c.fillStyle = "#fff"; linie(c, [[gx - 0.1, -0.6], [gx + 0.16, -0.6], [gx + 0.16 - 0.36 * dir, 0.7], [gx - 0.1 - 0.36 * dir, 0.7]]); c.fill(); c.globalAlpha = 1; }
  // Blech-Rollo als Augenbrauen
  const rollo = mood === "angry" ? [[-0.8, -0.44], [0.06, -0.12], [0.92, -0.46]] : mood === "sad" ? [[-0.8, -0.13], [0.06, -0.46], [0.92, -0.17]] : null;
  if (rollo) { linie(c, [[-0.9, -0.7], ...rollo, [1, -0.7]]); c.closePath(); c.fillStyle = ROT; c.fill(); linie(c, rollo); zug(c, lw, INK); }
  c.restore();
  scheibe(); zug(c, lw * 0.95, INK);
  if (mood === "angry" && !klein) for (const s of [-1, 1]) dampf(c, s, (t * 1.1 + (s > 0 ? 0.3 : 0.45)) % 1, lw);
  if (o.frozen) { c.globalAlpha = 0.5; kasten(); c.fillStyle = "#bdf3ff"; c.fill(); c.globalAlpha = 1; }
  c.restore();
}
function gesicht(c, o, mood, L, t, dir, klein) {
  const look = o.look ?? (dir > 0 ? 0 : Math.PI), px = Math.cos(look) * dir, py = Math.sin(look), mx = 0.05, zu = +(o.blink || 0);
  for (const s of [-1, 1]) {
    const g = s > 0 ? 1.12 : 0.9, ex = mx + (s > 0 ? 0.35 : -0.35), ey = s > 0 ? -0.09 : -0.07;   // vorne das größere Auge
    if (o.augen === "stern") {
      c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(t * 5) * 0.15, q = (i % 2 ? 0.13 : 0.27) * g; c.lineTo(ex + Math.cos(a) * q, ey + Math.sin(a) * q); }
      c.closePath(); c.fillStyle = L; c.fill(); zug(c, 0.05, L);
    } else if (mood === "happy") { linie(c, [[ex - 0.17 * g, ey + 0.1], [ex, ey - 0.15 * g], [ex + 0.17 * g, ey + 0.1]]); zug(c, 0.15, L); }
    else {
      const w = 0.235 * g * (1 + zu * 0.12), h = 0.3 * g * (1 - zu) + 0.045 * zu, dy = (mood === "sad" ? 0.09 : mood === "angry" ? 0.08 : 0);
      rr(c, ex - w, ey - h, w * 2, h * 2, Math.min(h, 0.15)); c.fillStyle = L; c.fill();
      if (zu < 0.7) {
        const pw = (klein ? 0.1 : 0.125) * g, qh = Math.min(h, (klein ? 0.14 : 0.16) * g), qx = ex + px * (w - pw - 0.02), qy = ey + dy + py * 0.13 * (1 - zu);
        rr(c, qx - pw, qy - qh, pw * 2, qh * 2, 0.08); c.fillStyle = INK; c.fill();
        if (!klein) rr(c, qx - (dir > 0 ? 0.08 : 0) * g, qy - qh * 0.75, 0.09 * g, 0.1 * g, 0.025), c.fillStyle = "#fff", c.fill();
      }
    }
  }
  if (mood === "happy") {
    c.beginPath(); c.moveTo(mx - 0.32, 0.19); c.lineTo(mx + 0.36, 0.19); c.quadraticCurveTo(mx + 0.32, 0.53, mx + 0.02, 0.53); c.quadraticCurveTo(mx - 0.28, 0.53, mx - 0.32, 0.19); c.closePath(); c.fillStyle = L; c.fill(); zug(c, 0.05, L);
    if (!klein) { c.fillStyle = GLAS; c.fillRect(mx - 0.1, 0.17, 0.035, 0.12); c.fillRect(mx + 0.11, 0.17, 0.035, 0.12); }
  } else if (mood === "sad") {
    linie(c, [[mx - 0.22, 0.51], [mx - 0.22, 0.4], [mx + 0.18, 0.4], [mx + 0.18, 0.51]]); zug(c, 0.09, L);
    const y = 0.22 + Math.floor(t * 0.7 % 1 * 3) * 0.02, X = mx - 0.4; c.fillStyle = "#5cc8ff"; for (const [b, q] of [[0, 0.08], [0.11, 0.1], [0.24, 0.12]]) { rr(c, X - q / 2, y + b, q, q, 0.02); c.fill(); }   // Pixel-Tränen untereinander, direkt unter dem Auge
  } else if (mood === "angry") { linie(c, [[-0.3, 0.48], [-0.15, 0.36], [0, 0.48], [0.15, 0.36], [0.3, 0.48]].map(p => [p[0] + mx, p[1]])); zug(c, 0.1, L); }
  else { linie(c, [[mx - 0.2, 0.35], [mx - 0.11, 0.45], [mx + 0.16, 0.45], [mx + 0.36, 0.27]]); zug(c, 0.1, L); }   // schiefes, freches Grinsen
}

// ---------- Super: Leiterbahn, reine Rechnung ----------
const TEMPO = 1500, OBEN = 290, NAH = 380, VORLAUF = 0.3, EIN = 28;   // EIN: So weit hinter der Torlinie endet die Bahn, der Ball ist dann ganz drin
/** Plan beim Schuss, danach fest. F: { W, GOAL_W, latte, dir, xd } (xd: Verteidiger-x beim Schuss).
 *  P Eckpunkte, H Halt nach jeder Strecke (s), N Phase jeder Strecke, T Sekunden bis zum Bahnende im Tor */
export function plan(x0, y0, F) {
  const d = F.dir || 1, gl = d > 0 ? F.W - F.GOAL_W : F.GOAL_W, D = Math.max(0, d * (gl - x0)), by = F.latte ?? 414, xd = F.xd ?? (d > 0 ? 1350 : F.W - 1350);
  const kurz = D < NAH, x1 = x0 + d * D * (kurz ? 0.5 : 0.28), x2 = kurz ? x1 : gl - d * cl(0.18 * D, 150, 230), ya = cl(y0, 440, 560);
  const hoch = d * (xd - x2) > 0, yE = hoch ? Math.max(by + 56, 460) : 545, z = [gl + d * EIN, yE];
  const P = kurz ? [[x0, ya], [x1, ya], [x1, yE], z] : [[x0, ya], [x1, ya], [x1, OBEN], [x2, OBEN], [x2, yE], z];
  const H = kurz ? [0.08, 0.06, 0] : [0.06, 0.06, 0.1, 0.06, 0], N = kurz ? [1, 4, 5] : [1, 2, 3, 4, 5];
  let T = VORLAUF, l = 0; for (let i = 0; i < N.length; i++) { const s = Math.abs(P[i + 1][0] - P[i][0]) + Math.abs(P[i + 1][1] - P[i][1]); l += s; T += s / TEMPO + H[i]; }
  return { P, H, N, T, l, kurz, hoch, yE, d, gl };
}
/** Ort des Balls T Sekunden nach dem Schuss. phase: 0 Plan, 1 vor, 2 hoch, 3 oben vor, 4 runter, 5 ins Tor, 6 angekommen (Kurzform: 0, 1, 4, 5, 6).
 *  dazu: s gefahrener Weg in px, halt true an einer Ecke */
export function bahn(T, x0, y0, F, B = plan(x0, y0, F)) {
  const { P, H, N } = B;
  if (T < VORLAUF) return { x: x0, y: mix(y0, P[0][1], weich(cl(T / VORLAUF))), phase: 0, s: 0, halt: false };
  let q = T - VORLAUF, s = 0;
  for (let i = 0; i < N.length; i++) {
    const [ax, ay] = P[i], [bx, by] = P[i + 1], l = Math.abs(bx - ax) + Math.abs(by - ay), z = l / TEMPO;
    if (q < z) return { x: mix(ax, bx, q / z), y: mix(ay, by, q / z), phase: N[i], s: s + q * TEMPO, halt: false };
    q -= z; s += l;
    if (q < H[i]) return { x: bx, y: by, phase: N[i], s, halt: true };
    q -= H[i];
  }
  const Z = P[P.length - 1]; return { x: Z[0], y: Z[1], phase: 6, s, halt: false };
}
/** Teilstück der Bahn von Weg a bis b */
function stueck(P, a, b) {
  const out = []; let w = 0;
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1], q = P[i], l = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) || 1e-6, at = v => { const z = cl((v - w) / l); return [mix(p[0], q[0], z), mix(p[1], q[1], z)]; };
    if (b > w && a < w + l) { if (!out.length) out.push(at(a)); out.push(at(b)); }
    w += l;
  }
  return out;
}

// ---------- Super: Zeichnung ----------
/** Lötpunkt an der Ecke: eckiges Goldfeld mit rundem Loch */
const pad = (c, x, y, r, col) => { rr(c, x - r - 5, y - r - 5, r * 2 + 10, r * 2 + 10, 12); c.fillStyle = INK; c.fill(); rr(c, x - r, y - r, r * 2, r * 2, 8); c.fillStyle = col; c.fill(); punkt(c, x, y, r * 0.5, INK); };
/** Funken: kurze Striche, die einmal auseinanderfliegen; e 0..1 */
function funken(c, x, y, e, n, r0, r1) {
  c.beginPath(); for (let i = 0; i < n; i++) { const a = (i + 0.5) * TAU / n, q = r0 + (r1 - r0) * Math.sqrt(e) * (i % 2 ? 0.75 : 1), l = (1 - e) * 24 + 3; c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.lineTo(x + Math.cos(a) * (q + l), y + Math.sin(a) * (q + l)); }
  zug(c, 13, INK); zug(c, 6, LICHT.happy);
}
/** Steckdose hinten im Tor: Stahlplatte mit zwei Schlitzen */
function dose(c, B, an) {
  const { d, gl, yE } = B, x = gl + d * 92; rr(c, x - 16, yE - 46, 32, 92, 9); voll(c, STAHL, 6); rr(c, x - 9 , yE - 38, 18, 76, 5); c.fillStyle = an ? LICHT[""] : STAHL_D; c.fill();
  for (const s of [-1, 1]) { rr(c, x - 12, yE + s * 17 - 6, 24, 12, 4); c.fillStyle = INK; c.fill(); }
}
const quadrat = (c, x, y, s, a, col) => { c.save(); c.translate(x, y); c.rotate(a); rr(c, -s, -s, s * 2, s * 2, s * 0.3); voll(c, col, Math.max(1.4, s * 0.3)); c.restore(); };
const schatten = (c, x, w) => { c.fillStyle = "rgba(6,20,40,.3)"; c.beginPath(); c.ellipse(x, 642, w, 11, 0, 0, TAU); c.fill(); };
/** Spur des Supers zur Zeit T: Plan (dunkel, Pfeile mit laufendem Lichtimpuls), gefahrener Teil (hell), Ecken, Zielring. sog 0..1: nach dem Tor verglüht die Bahn vom Anfang her */
export function spur(c, B, T, s, sog = 0) {
  const { P, H, N, l: LL, d } = B, vor = LL * weich(cl(T / 0.18)), n = P.length, ab = LL * sog, wege = [];
  let w = 0, z = VORLAUF; for (let i = 1; i < n; i++) { const p = P[i - 1], q = P[i], l = Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); wege.push({ p, q, l, w, ux: Math.sign(q[0] - p[0]), uy: Math.sign(q[1] - p[1]), t: z += l / TEMPO }); z += H[i - 1]; w += l; }
  c.save(); c.lineJoin = c.lineCap = "round";
  // Abzweige im 45-Grad-Winkel mit Lötpunkt, nur unterhalb der Bande
  const zweige = []; for (const g of wege) if (g.p[1] + g.q[1] > 700 && g.l > 90) for (const [u, sg] of g.l > 200 ? [[0.36, 1], [0.64, -1]] : [[0.5, 1]]) {
    const x = g.p[0] + g.ux * g.l * u, y = g.p[1] + g.uy * g.l * u, nx = g.uy * sg * d, ny = -Math.abs(g.ux) * sg, W = g.w + g.l * u;
    if (vor > W && W > ab) zweige.push({ an: s > W, L: [[x, y], [x + (nx + g.ux) * 32, y + (ny + g.uy) * 32], [x + (nx + g.ux) * 32 + g.ux * 18, y + (ny + g.uy) * 32 + g.uy * 18]] });
  }
  for (const v of zweige) { const E = v.L[2]; linie(c, v.L); zug(c, 15, INK); punkt(c, E[0], E[1], 13, INK); }
  for (const v of zweige) { const E = v.L[2], col = v.an ? LICHT[""] : PLAN; linie(c, v.L); zug(c, 6, col); punkt(c, E[0], E[1], 8.5, col); punkt(c, E[0], E[1], 3.5, INK); }
  if (vor > s) {
    linie(c, stueck(P, s, vor)); zug(c, 44, INK); zug(c, 35, PLAN); zug(c, 26, NACHT);
    for (const licht of [0, 1]) {   // Pfeile in Fahrtrichtung, fest an ihrem Platz; ein Lichtimpuls läuft hindurch
      c.beginPath();
      for (const g of wege) { const m = Math.max(1, Math.round((g.l - 50) / 74)); if (g.l > 60) for (let j = 0; j < m; j++) {
        const a = g.l * (j + 0.5) / m, W = g.w + a, x = g.p[0] + g.ux * a, y = g.p[1] + g.uy * a, hell = ((W - T * 900) % 420 + 420) % 420 < 130, h = 10;
        if (W < s + 48 || W > vor - 10 || +hell !== licht) continue;
        c.moveTo(x - g.ux * 8 - g.uy * h, y - g.uy * 8 - g.ux * h); c.lineTo(x + g.ux * 7, y + g.uy * 7); c.lineTo(x - g.ux * 8 + g.uy * h, y - g.uy * 8 + g.ux * h);
      } }
      zug(c, licht ? 9 : 7, licht ? LICHT.happy : LICHT[""]);
    }
  }
  if (sog > 0 && sog < 1.4) {   // Glut hinter dem verlöschenden Ende
    const G = stueck(P, Math.max(0, ab - 520), Math.min(ab, LL)), H2 = stueck(P, Math.max(0, ab - 230), Math.min(ab, LL)); const rest = 1 - ph(sog, 0.95, 1.14); c.globalAlpha = 0.5 * rest; if (G.length) { linie(c, G); zug(c, 10, "#ff8a2b"); } c.globalAlpha = rest; if (H2.length) { linie(c, H2); zug(c, 17, INK); zug(c, 9, GELB); } c.globalAlpha = 1;
  }
  if (s > ab + 1) { linie(c, stueck(P, ab, s)); zug(c, 44, INK); zug(c, 35, LICHT[""]); zug(c, 25, PLATINE); zug(c, 13, HELL); }
  wege.forEach((g, i) => {
    const [x, y] = g.q, W = g.w + g.l, da = T >= g.t; if (i === n - 2 || vor < W || W < ab) return;
    pad(c, x, y, 23, da ? LICHT.happy : GELB_D);
    if (!da) return;
    const f = (T - g.t) / 0.26, e = (T - g.t) / 0.34; if (f < 1) funken(c, x, y, f, 8, 40, 84);
    if (i === n - 4 && e < 1) { c.beginPath(); c.arc(x, y, 38 + e * 50, 0, TAU); c.globalAlpha = 1 - e * e; zug(c, 15 - 7 * e, INK); zug(c, 8 - 5 * e, LICHT.happy); c.globalAlpha = 1; }   // Warnung an der Ecke über dem Tor: ein Ring geht einmal auf
  });
  if (sog > 0 && sog < 1) { const E = stueck(P, ab, ab + 1)[0]; if (E) { punkt(c, E[0], E[1], 27, INK); punkt(c, E[0], E[1], 21, GELB); punkt(c, E[0], E[1], 11, "#fff"); } }
  if (vor >= LL && T < B.T) { const [x, y] = P[n - 1]; dose(c, B, false); c.beginPath(); c.arc(x, y, 33, 0, TAU); zug(c, 17, INK); zug(c, 8, LICHT.happy); punkt(c, x, y, 8, LICHT.happy); }
  c.restore();
}
/** Ballort im Tor (Abstand zur Torlinie): kurz ausholen, dann einstecken */
const steck = e => EIN - 20 * Math.sin(ph(e, 0, 0.2) * Math.PI) + 6 * weich(ph(e, 0.16, 0.24));
/** Treffer: Der Ball sitzt auf einem dicken Stecker und steckt sich in die Dose, ein Blitz, das ganze Tor leuchtet einmal türkis auf. e 0..1 */
export function torEffekt(c, B, e, F) {
  const { d, gl, yE } = B, X = z => gl + d * z, by = F.latte ?? 414, an = ph(e, 0.2, 0.42) * (1 - ph(e, 0.86, 1) * 0.7), kiste = (a, b, y, h, q) => rr(c, Math.min(X(a), X(b)), y, b - a, h, q);
  c.save(); c.lineJoin = c.lineCap = "round";
  if (an > 0) {   // Das ganze Tor leuchtet, dann wächst das Netz als Leiterbahn-Muster von der Dose aus
    c.globalAlpha = an * 0.62; kiste(0, 112, by, 640 - by, 4); c.fillStyle = "#25e6c4"; c.fill(); c.globalAlpha = an;
    const w = ph(e, 0.2, 0.5) * 240; c.beginPath();
    for (let i = 0; i < 4; i++) { const x = X(14 + i * 28), h = Math.max(0, w - (98 - i * 28)); if (h > 0) { c.moveTo(x, Math.max(by + 8, yE - h)); c.lineTo(x, Math.min(634, yE + h)); } }
    for (let y = by + 20; y < 636; y += 30) { const h = w - Math.abs(y - yE); if (h > 0) { c.moveTo(X(108), y); c.lineTo(X(Math.max(4, 108 - h)), y); } }
    zug(c, 9, PLATINE); zug(c, 4, HELL);
    linie(c, [[X(2), 636], [X(2), by], [X(110), by]]); zug(c, 17, INK); zug(c, 9, LICHT[""]); c.globalAlpha = 1;
  }
  dose(c, B, e > 0.2);
  const q = mix(0.94, 1, feder(ph(e, 0, 0.16))), wx = steck(e);
  // Kabel, fest an der Zugentlastung hinten am Stecker
  c.beginPath(); c.moveTo(X(wx - 46), yE); c.bezierCurveTo(X(wx - 110), yE, X(wx - 60), 624, X(wx - 128), 624); c.quadraticCurveTo(X(wx - 176), 624, X(wx - 196), 600); zug(c, 21, INK); zug(c, 11, GELB);
  c.translate(X(wx), yE); c.scale(d * q, q);
  linie(c, [[34, -17], [60, -17]]); c.moveTo(34, 17); c.lineTo(60, 17); zug(c, 14, INK); zug(c, 6, STAHL);
  rr(c, -56, -12, 26, 24, 5); voll(c, GELB_D, 6);
  rr(c, -36, -37, 76, 74, [22, 10, 10, 22]); voll(c, ROT, 6); c.fillStyle = ROT_D; rr(c, 27, -33, 10, 66, 4); c.fill(); c.fillStyle = ROT_H; rr(c, -18, -32, 40, 5, 2.5); c.fill();
  c.scale(1 / (d * q), 1 / q); c.translate(-X(wx), -yE);
  const bl = ph(e, 0.18, 0.5); if (bl > 0 && bl < 1) {   // ein Kontaktblitz, wächst und zieht sich zusammen
    const g = Math.sin(Math.pow(bl, 0.6) * Math.PI); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + 0.2, k = (i % 2 ? 22 : i % 4 ? 62 : 46) * g; c.lineTo(X(68) + Math.cos(a) * k * 0.62, yE + Math.sin(a) * k * 1.25); } c.closePath(); voll(c, LICHT.happy, 6);
  }
  if (e > 0.18 && e < 1) for (let i = 0; i < 9; i++) { const q = ph(e, 0.18, 1), a = Math.PI + (i - 4) * 0.36, D = 60 + Math.sqrt(q) * (130 + (i % 3) * 50); c.globalAlpha = 1 - ph(q, 0.85, 1); quadrat(c, X(40) + d * Math.cos(a) * D, yE - 30 + Math.sin(a) * D * 0.9 + q * q * 60, 17 - (i % 3) * 4, a + q * 5, [LICHT[""], GELB, "#fff"][i % 3]); }
  c.restore();
}
/** k 0..1: Zeit in s = k * Gesamtdauer; bei k = 0,8 ist der Ball am Bahnende im Tor. F darf xs, xd, x0, y0 mitbringen */
function superBild(c, k, F) {
  const d = F.dir || 1, m = x => d > 0 ? x : F.W - x, xs = F.xs ?? m(420), xv = F.xd ?? m(1350), x0 = F.x0 ?? xs + d * 85, y0 = F.y0 ?? 575, G = { ...F, dir: d, xd: xv }, B = plan(x0, y0, G);
  const T = k * B.T / 0.8, b = bahn(T, x0, y0, G, B), e = ph(k, 0.8, 1), tor = k >= 0.8;
  schatten(c, xs, 50); schatten(c, xv, 48);
  spur(c, B, T, b.s, ph(k, 0.82, 1) * 1.15);
  if (tor) torEffekt(c, B, e, G);
  // Köpfe: Der Verteidiger springt nach der oberen Bahn und ist zu früh dran
  const hv = Math.sin(ph(k, 0.4, 0.76) * Math.PI) * 165, stoss = Math.sin(ph(T, 0.2, 0.42) * Math.PI) * 16, jub = k > 0.84 ? Math.abs(Math.sin((k - 0.84) * 22)) * 44 : 0;
  kopf(c, xs + d * stoss, 586 - jub, 54, { dir: d, look: Math.atan2(b.y - 586, b.x - xs), mood: k > 0.8 ? "happy" : T < 0.5 ? "angry" : "", t: T });
  grau(c, xv, 586 - hv, 54, -d, b, k);
  const bx = tor ? B.gl + d * steck(e) : b.x;
  punkt(c, bx, b.y, tor ? 30 : 38, INK); if (!tor) { punkt(c, bx, b.y, 33.5, LICHT.happy); punkt(c, bx, b.y, 27.5, INK); }
  drawBall(c, "klassik", bx, b.y, 24, d * b.s / 60);
}
/** Einfacher grauer Gegner; schaut dem Ball nach */
function grau(c, x, y, r, dir, b, k) {
  const a = Math.atan2(b.y - y, b.x - x), tor = k > 0.8, u = r / 54;
  punkt(c, x, y, r + 6 * u, "#fff"); punkt(c, x, y, r, INK); punkt(c, x, y, r - 4.6 * u, "#aab4c8");
  for (const s of [-1, 1]) { const ex = x + (dir * 7 + s * 15) * u; c.beginPath(); c.ellipse(ex, y - 2 * u, 10 * u, 13 * u, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); zug(c, 3 * u, INK); punkt(c, ex + Math.cos(a) * 4 * u, y + (Math.sin(a) * 5 - 2) * u, 5.4 * u, INK); }
  c.lineCap = "round"; c.beginPath(); if (tor) { c.arc(x + dir * 7 * u, y + 32 * u, 9 * u, Math.PI * 1.1, Math.PI * 1.9); zug(c, 4.5 * u, INK); } else { c.ellipse(x + dir * 7 * u, y + 25 * u, 6 * u, 7 * u, 0, 0, TAU); c.fillStyle = INK; c.fill(); }
}

// ---------- Preis: Roboter-Modus ----------
/** Zusatzbild über dem Kopf des Abwehrenden: Ein Blechkasten mit Knickantenne stülpt sich über, das Gesicht schaut durch das Fenster. k 0..1 über 1,1 s */
export function preis(c, x, y, r, t, k) {
  const an = ph(k, 0, 0.13), weg = ph(k, 0.88, 1), lw = Math.max(1.5, r * 0.085) / r, aus = 0.08;
  const fall = -(1 - an * an) * 1.5 - weich(weg) * 1.1, ruck = an < 1 ? 0 : Math.sin(ph(k, 0.13, 0.28) * Math.PI) * 0.08;   // plumpst drauf, federt nach
  const st = [0, 1, 0, -1][Math.floor(Math.max(0, t) * 5) % 4], q = weich(cl((Math.max(0, t) * 5 % 1) * 3)), vorh = [-1, 0, 1, 0][Math.floor(Math.max(0, t) * 5) % 4], tick = an < 1 || weg > 0 ? 0 : mix(vorh, st, q) * 0.07;   // nickt in Rucken wie ein Uhrwerk
  const aussen = () => c.roundRect(-1.06, -0.98, 2.12, 2.0, [0.34, 0.34, 0.4, 0.4]), fenster = () => c.roundRect(-0.74, -0.6, 1.48, 1.2, 0.26);
  const A = [[-0.35, -1], [-0.35, -1.24], [0.3, -1.24], [0.3, -1.44]];
  c.save(); c.globalAlpha *= cl(an * 3) * (1 - weich(weg)); c.translate(x, y + r); c.scale(r * (1 + ruck), r * (1 - ruck)); c.translate(0, -1 + fall); c.rotate(tick + weg * 0.5); c.lineJoin = c.lineCap = "round";
  // weißer Rand
  c.beginPath(); aussen(); zug(c, lw + aus * 2, "#fff"); for (const s of [-1, 1]) { rr(c, s > 0 ? 0.98 : -1.28, -0.26, 0.3, 0.52, 0.1); zug(c, lw + aus * 2, "#fff"); }
  linie(c, A); zug(c, 0.07 + lw * 1.7 + aus * 1.6, "#fff"); punkt(c, 0.3, -1.44, 0.13 + lw / 2 + aus * 0.8, "#fff");
  linie(c, A); zug(c, 0.07 + lw * 1.7, INK); zug(c, 0.07, GELB); punkt(c, 0.3, -1.44, 0.13, LICHT[""]); zug(c, lw, INK);
  for (const s of [-1, 1]) { rr(c, s > 0 ? 0.98 : -1.28, -0.26, 0.3, 0.52, 0.1); voll(c, GELB, lw); }
  // Blech mit Fenster
  c.beginPath(); aussen(); fenster(); c.fillStyle = "#b9c7e0"; c.fill("evenodd");
  c.fillStyle = "#8496ba"; c.beginPath(); c.moveTo(-1.02, 0.7); c.lineTo(1.02, 0.7); c.quadraticCurveTo(0.98, 1, 0.66, 1); c.lineTo(-0.66, 1); c.quadraticCurveTo(-0.98, 1, -1.02, 0.7); c.fill();
  c.fillStyle = "#f2f7ff"; rr(c, -0.72, -0.88, 1.1, 0.09, 0.04); c.fill();
  c.globalAlpha *= 0.14; c.fillStyle = LICHT[""]; c.beginPath(); fenster(); c.fill(); c.fillStyle = "#fff"; linie(c, [[-0.5, -0.6], [-0.22, -0.6], [-0.52, 0.6], [-0.74, 0.5], [-0.74, 0.36]]); c.fill(); c.globalAlpha /= 0.14;
  c.beginPath(); fenster(); zug(c, lw, INK); c.beginPath(); aussen(); zug(c, lw, INK);
  for (const [a, b] of [[-0.88, -0.72], [0.88, -0.72], [-0.82, 0.8], [0.82, 0.8]]) punkt(c, a, b, 0.055, INK);
  c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-0.24 + i * 0.24, 0.76); c.lineTo(-0.24 + i * 0.24, 0.87); } zug(c, 0.09, INK);
  c.restore();
}

// ---------- Tor: Feder schnellt heraus, der Kopf hebt ab, klickt in der Luft viermal um 90 Grad herum und landet wieder darauf ----------
function torreaktion(c, r, k, dir = 1) {
  const auf = k < 0.2 ? -0.12 * Math.sin(ph(k, 0, 0.2) * Math.PI) : k < 0.8 ? 0.95 * feder(ph(k, 0.2, 0.4)) : 0.95 * (1 - weich(ph(k, 0.84, 0.96))) - 0.16 * Math.sin(ph(k, 0.78, 0.88) * Math.PI);
  const st = ph(k, 0.32, 0.74) * 4, n = Math.min(4, Math.floor(st) + weich(cl((st % 1) * 2.4))) % 4, lw = r * 0.085, s1 = 1 - 0.14 * weich(ph(k, 0.18, 0.3)) * (1 - weich(ph(k, 0.84, 0.96)));
  const flug = 0.6 * Math.min(weich(ph(k, 0.26, 0.37)), weich(1 - ph(k, 0.7, 0.8))), hy = -(auf + flug) * r, py = (0.93 - auf) * r;   // flug: Der Kopf hebt von der Feder ab, dreht sich frei in der Luft und landet wieder; py: Teller der Feder
  c.save(); c.lineJoin = c.lineCap = "round";
  if (auf > 0.05) {   // Feder mit Teller oben und Mutter unten
    const y0 = r * 0.98, h = y0 - py, b = r * 0.24, m = 4;
    rr(c, -b, py, b * 2, h, 1); zug(c, r * 0.34, "#fff");
    c.beginPath(); c.moveTo(-b, py); for (let i = 0; i <= m * 2; i++) c.lineTo((i % 2 ? 1 : -1) * b, py + h * (i + 0.5) / (m * 2 + 1)); zug(c, r * 0.1 + lw * 1.7, INK); zug(c, r * 0.1, "#f4f8ff");
    const teller = () => rr(c, -r * 0.46, py - r * 0.07, r * 0.92, r * 0.19, r * 0.09); teller(); zug(c, r * 0.24, "#fff"); voll(c, STAHL, lw);
    const mutter = () => linie(c, [[-0.8, 0.86], [-0.62, 0.74], [0.62, 0.74], [0.8, 0.86], [0.8, 1.04], [0.62, 1.14], [-0.62, 1.14], [-0.8, 1.04]].map(p => [p[0] * r, p[1] * r])) || c.closePath();
    mutter(); zug(c, r * 0.24, "#fff"); voll(c, GELB, lw); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * r * 0.32, r * 0.78); c.lineTo(s * r * 0.32, r * 1.1); } zug(c, lw * 0.8, GELB_D);
  }
  const e = ph(k, 0.3, 1);
  if (e > 0 && e < 1) for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.4, q = r * (1.15 + (i % 3) * 0.16 + e * 0.35); c.globalAlpha = cl((1 - e) * 2.5); quadrat(c, Math.cos(a) * q, -r * 0.75 + Math.sin(a) * q * 1.1 + e * e * r * 0.6, r * (0.08 + (i % 3) * 0.025), a + e * 6, [LICHT[""], GELB, "#fff"][i % 3]); }
  c.globalAlpha = 1; c.translate(0, hy);
  if (flug > 0.3 && k < 0.74) { c.beginPath(); for (const s of [0, Math.PI]) { const a = s - 0.5 * dir; c.moveTo(Math.cos(a) * r * 1.42, Math.sin(a) * r * 1.42); c.arc(0, 0, r * 1.42, a, a - dir * 0.75, dir > 0); } zug(c, lw * 2.2, INK); zug(c, lw, "#fff"); }   // Drehschwung
  c.rotate(dir * n * Math.PI / 2);
  if (k < 0.2) { const s = Math.sin(ph(k, 0, 0.2) * Math.PI) * 0.12; c.translate(0, r * s); c.scale(1 + s, 1 - s); }
  kopf(c, 0, 0, r * s1, { dir, mood: "happy", t: k * 3 }); c.restore();
}

// ---------- Meister: Der Deckel klappt auf, ein Mini-Blechi fährt mit dem Pokal heraus, dahinter leuchtet der Riesen-Chip ----------
function pokal(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  const kelch = () => { c.beginPath(); c.moveTo(-15, -20); c.lineTo(15, -20); c.lineTo(13, -4); c.quadraticCurveTo(10, 8, 0, 9); c.quadraticCurveTo(-10, 8, -13, -4); c.closePath(); };
  const henkel = () => { linie(c, [[-13, -14], [-24, -14], [-24, -1], [-11, -1]]); c.moveTo(13, -14); c.lineTo(24, -14); c.lineTo(24, -1); c.lineTo(11, -1); };
  const fuss = () => rr(c, -12, 15, 24, 8, 2), stiel = () => rr(c, -4, 6, 8, 12, 1);
  henkel(); zug(c, 14, "#fff"); for (const f of [kelch, stiel, fuss]) { f(); zug(c, 10, "#fff"); }
  henkel(); zug(c, 8.5, INK); zug(c, 3.5, GELB);
  for (const f of [stiel, fuss, kelch]) { f(); voll(c, GELB, 3.4); }
  c.fillStyle = "#fff3b0"; rr(c, -10, -15, 4, 13, 2); c.fill(); c.restore();
}
/** Schädeldecke als gewölbte Halbschale. Scharnier bei 0,0, Schale nach rechts, w Öffnungswinkel, auf 0..1: Wölbung und dunkle Innenseite werden sichtbar. Antenne sitzt darauf */
function deckel(c, R, w, auf, t) {
  const B = 0.87 * R, H = mix(0.1, 0.4, auf) * R, V = mix(0.03, 0.24, auf) * R, lw = 0.085 * R;
  const form = () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0, -H * 1.15, B * 0.35, -H * 1.3, B, -H * 1.3); c.bezierCurveTo(B * 1.65, -H * 1.3, B * 2, -H * 1.15, B * 2, 0); c.ellipse(B, 0, B, V, 0, 0, Math.PI); c.closePath(); };
  const mast = weiss => { c.save(); const z = mix(1, 0.78, auf); c.translate(B, (0.56 * z + 0.1 - 0.05 * auf) * R - H * 1.3 + 0.11 * (z - 1) * R); c.scale(R * z, R * z); antenneBild(c, "happy", t, 0.085, weiss, false, -1); c.restore(); };
  c.save(); c.rotate(w); mast(0.085); form(); zug(c, lw + 0.17 * R, "#fff"); mast(0); form(); voll(c, ROT, lw);
  c.beginPath(); c.moveTo(B * 0.3, -H * 0.98); c.quadraticCurveTo(B * 0.6, -H * 1.12, B * 1.3, -H * 1.1); zug(c, 0.07 * R, ROT_H);
  c.beginPath(); c.ellipse(B, 0, B, V, 0, 0, TAU); voll(c, ROT_D, lw * 0.9);
  if (auf > 0.3) { c.beginPath(); c.ellipse(B, 0, B * 0.86, V * 0.66, 0, 0, TAU); c.fillStyle = GLAS; c.fill(); c.beginPath(); c.ellipse(B, 0, B * 0.6, V * 0.3, 0, 0.3, 2.6); zug(c, 0.05 * R, LICHT[""]); }
  c.restore();
}
function meister(c, r, k, dir = 1) {
  const auf = k < 0.12 ? 0 : feder(ph(k, 0.12, 0.42)), raus = k < 0.28 ? 0 : feder(ph(k, 0.28, 0.62)), licht = ph(k, 0.42, 0.9), fest = k > 0.55, R = 34, cy = 43, S = -0.56 * R, zit = k < 0.12 ? Math.sin(k * 90) * 1.2 : 0;
  c.save(); c.scale(r / 34, r / 34); c.lineJoin = c.lineCap = "round";
  if (licht > 0) {   // Riesen-Chip: seine Beinchen gehen reihum an und bleiben an
    const q = Math.max(0.05, Math.min(1.03, feder(cl(licht * 1.8)))); c.save(); c.translate(0, -20); c.scale(q, q);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { rr(c, s > 0 ? 55 : -73, -70 + i * 25, 18, 11, 3); voll(c, licht * 9 - 1.5 > i ? GELB : "#7c6a3a", 3.4); }
    const platte = () => rr(c, -64, -90, 128, 168, 12); platte(); c.fillStyle = PLATINE; c.fill();
    c.save(); c.clip(); c.translate(0, -34); c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + k * 0.5; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 180, Math.sin(a) * 180); c.lineTo(Math.cos(a + 0.26) * 180, Math.sin(a + 0.26) * 180); } c.fillStyle = "rgba(77,255,208,.32)"; c.fill();
    c.restore(); platte(); zug(c, 4.5, INK); rr(c, -57, -83, 114, 154, 8); zug(c, 2.4, LICHT[""]); c.restore();
  }
  if (k > 0.5) { const e = ph(k, 0.5, 1.1); for (let i = 0; i < 18; i++) { const u = (i * 0.618 + 0.13) % 1, v = (i * 0.2899 + 0.05) % 1; quadrat(c, -73 + u * 146 + Math.sin(e * 6 + i) * 3, -150 + v * 150 + e * (62 + (i % 3) * 16), [2.8, 5.2, 3.8, 6.2][i % 4], i + e * 7, [ROT, GELB, "#fff", LICHT.sad][(i * 3 + (i >> 2)) % 4]); } }   // Konfetti breit gestreut, hinter der Figur
  c.save(); c.translate(zit, cy); c.scale(dir, 1);
  const t = k * 3, gross = { dir: 1, mood: "happy", t, augen: fest ? "stern" : "" }, AX = -0.87 * R;
  if (auf <= 0) kopf(c, 0, 0, R, gross);
  else {
    c.save(); c.translate(AX, S); deckel(c, R, -1.62 * auf, cl(auf * 2), t); c.restore();
    // Öffnung, Mini-Blechi auf Gewindestange, dann die Vorderwand
    const rand = () => { c.beginPath(); c.ellipse(0, S, 0.87 * R, 0.17 * R, 0, 0, TAU); }; rand(); zug(c, 9, "#fff"); voll(c, GLAS, 3);
    const MR = 20.5, my = S + 16 - raus * 37 + (fest ? Math.sin(k * 24) * 1.2 : 0);
    if (raus > 0.03) {
      rr(c, -5, my, 10, S + 14 - my, 1); voll(c, STAHL_D, 3); c.beginPath(); for (let y = my + 16; y < S + 8; y += 5) { c.moveTo(-6, y + 1); c.lineTo(6, y - 1); } zug(c, 1.8, INK);
      const z = weich(ph(k, 0.38, 0.55)), py = my - 12 - 35 * z;
      if (z > 0) for (const [lw, col] of [[10, "#fff"], [6.5, INK], [2.6, STAHL]]) for (const s of [-1, 1]) { linie(c, [[s * MR * 1.12, my], [s * MR * 1.12, mix(my - 6, py + 19, z)], [s * 12, py + 19]]); zug(c, lw, col); }   // Greifarme im rechten Winkel
      kopf(c, 0, my, MR, { dir: 1, mood: "happy", t: t + 0.3, glatt: true });
      if (z > 0) { c.save(); c.scale(dir, 1); pokal(c, 0, py, 1.08 * z); c.restore(); for (const s of [-1, 1]) { rr(c, s * 13.5 - 4, py + 14 - 1, 8, 11, 2.5); voll(c, GELB_D, 2.6); } }
    }
    c.save(); c.beginPath(); c.moveTo(-90, S); c.lineTo(AX, S); c.ellipse(0, S, 0.87 * R, 0.17 * R, 0, Math.PI, 0, true); c.lineTo(90, S); c.lineTo(90, 90); c.lineTo(-90, 90); c.closePath(); c.clip(); kopf(c, 0, 0, R, { ...gross, glatt: true }); c.restore();
    c.beginPath(); c.ellipse(0, S, 0.87 * R, 0.17 * R, 0, 0, Math.PI); zug(c, 3, INK);
    // Scharnier: gelbe Rolle mit Achse, hält Deckel und Kasten sichtbar zusammen
    punkt(c, AX, S, 8.6, "#fff"); punkt(c, AX, S, 6.6, INK); punkt(c, AX, S, 4.4, GELB); punkt(c, AX, S, 1.7, INK);
    const f = ph(k, 0.12, 0.46); if (f < 1) {   // Die lockere Schraube springt beim Aufklappen in hohem Bogen davon
      c.save(); c.translate(SX * R + f * 92, SY * R - 215 * f + 185 * f * f); c.rotate(-0.86 + f * 9); const g = R * (1 - ph(f, 0.8, 1)); c.scale(g, g); c.translate(0, 0.2); for (const w of [0.08, 0]) schraube(c, 0.3, 1, 0.085, w); c.restore();
    }
  }
  c.restore(); c.restore();
}

export default {
  id: "roboter", name: "Blechi", superName: "Leiterbahn",
  idee: "Ein Blech-Roboter mit Bildschirm-Gesicht und einer lockeren Schraube: Seine Antenne ist eine Treppe aus rechten Winkeln, und genau so fliegt auch sein Ball.",
  regel: "0,3 s leuchtet der ganze Plan auf, dann fährt der Ball ihn mit 1500 px/s ab: vor, hoch auf y 290, vor, kurz vor dem Tor runter, hinein; etwa 1,7 s. Steht der Verteidiger beim Schuss im Tor, endet die Bahn hoch (y 470), sonst tief (y 545). Unter 380 px Abstand: Kurzform mit nur einer Stufe.",
  abwehr: "Den Plan lesen und zur letzten Ecke vor dem Tor laufen, bei hohem Ende dort springen. Jede Berührung stoppt den Ball. Preis, 1,1 s Roboter-Modus: Ein Blechkasten stülpt sich über den Kopf, 70 % Tempo und nur senkrechte Sprünge.",
  kopf, super: superBild, torreaktion, meister, preis,
};
