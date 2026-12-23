// Arena „Krakenschaukel“: Piratenschiff in der tiefen goldenen Sonne. Hinter der Reling sitzt ein Krake und drückt mit seinen
// Armen das Deck mal links, mal rechts nach unten: Arm hoch = Achtung, Arm auf der Reling = dort geht es bergab.
// Zwei Teile: 1. MECHANIK (reine Funktionen von Spielzeit und Spielzustand, gehört nach layouts.js und obstacles.js),
// 2. ZEICHNUNG (liest nur, was die Mechanik liefert). Horizont, Reling, Masten und Kamera bleiben still.
import { W, W0, G, FIELD_REF, GOAL_W, clamp } from "/js/content/config.js";
import { dhypot } from "/js/content/dmath.js";
import { collideCircle, ev, pr } from "/js/core/sim/base.js";
import { footH } from "/js/core/sim/shoe.js";
import { bombLand } from "/js/core/sim/tricks.js";
import { obsBall, obsPlayer } from "/js/core/sim/obstacles.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star } from "/js/ui/render/layers.js";

// ====================================================================================================================
// 1. MECHANIK
// ====================================================================================================================
// Bauteile (dx, amp in den Einheiten von layouts.js, also bei Bezugsbreite; Zeiten in s, Tempo in px/s):
//   deck: Neigung. ruhe s eben, kipp s geneigt, dann zur anderen Seite; acc = Beschleunigung des rollenden Balls.
//   nuss: Kokosnuss aus der Kanone der eigenen Seite, landet bei dx. per = Takt, ph = erster Schuss nach dem Anpfiff.
//   fass: Rollfass, rollt bei jeder Neigung mit zur tiefen Seite (amp = Weg je Seite). Gleiche Uhr wie das Deck.
export const LAYOUTS_SCHIFF = [
  { items: [{ t: "deck", dx: 0, acc: 180, ruhe: 2.5, kipp: 3.5 }, { t: "nuss", dx: 114, r: 26, per: 12, ph: 5.5 }] },
  { items: [{ t: "deck", dx: 0, acc: 110, ruhe: 2.5, kipp: 3.5 }, { t: "nuss", dx: 114, r: 26, per: 12, ph: 5.5 }, { t: "nuss", dx: 220, r: 26, per: 12, ph: 11.5 }, { t: "plat", dx: 385, y: 285, w: 120, h: 28 }] },
  { items: [{ t: "deck", dx: 0, acc: 200, ruhe: 2, kipp: 3 }, { t: "fass", dx: 0, r: 48, amp: 150, ruhe: 2, kipp: 3 }] },
];
export const DECK = { rampe: 0.8, arm: 1.2, zurueck: 0.8, boden: 12, vmax: 320, fade0: 360, fade1: 440, matte: 390, brems: 260, frei: 0.9 };
export const NUSS = { lunte: 1.5, flug: 1.5, g: 1000, muendX: 545, muendY: 168, ab: 230, prall: 0.9, ballMax: 900, schub: 160, knock: 0.2, stauch: 0.25 };
export const FASS = { prall: 0.62, rutsch: 90, klemm: 0.2, raus: 520, steig: 420 };
const soft = k => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };
const quad = x => x * x;
/** Abstände wachsen mit der Feldbreite (wie buildObstacles) */
const feldK = () => (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240);

/** Teile eines Layouts in Weltkoordinaten. hold = 1: vor dem Anpfiff steht alles still (schiffTick startet die Uhr) */
export function bauSchiff(idx, dir = 1, hold = 1) {
  const sx = feldK(), out = [];
  const add = (it, sign) => out.push({ k: 1, slick: false, icicle: false, block: false, mv: null, vx: 0, vy: 0, ...it, r: it.r || 0, w: it.w || 0, h: it.h || 0, sign,
    x: W / 2 + sign * it.dx * sx, cx: W / 2 + sign * it.dx * sx, y: it.t === "fass" ? G - it.r : it.y ?? G, cy: it.t === "fass" ? G - it.r : it.y ?? G,
    ...(it.t === "plat" ? {} : { dir, hold, t0: 0, tk: -9, a0: 0 }), ...(it.t === "fass" ? { amp: it.amp * sx, jam: 0 } : {}), ...(it.t === "nuss" ? { stop: 1e9, bn: -1, bt: 0, bx: 0, by: 0 } : {}) });
  for (const it of LAYOUTS_SCHIFF[idx].items) { add(it, 1); if (it.dx) add(it, -1); }
  return out;
}
/** Neigung zur Spielzeit el: a -1..1 (> 0 nach rechts unten), side: Seite der laufenden oder nächsten Neigung, q: Zeit seit ihrem Beginn, warn 0..1: Arm hebt sich */
export function deckAt(o, el) {
  if (o.hold) return { a: o.a0 * (1 - soft((el - o.tk) / DECK.zurueck)), side: o.dir, n: 0, q: -9, warn: 0, hold: 1 };
  const t = Math.max(0, el - o.t0), c = o.ruhe + o.kipp, n = Math.floor(t / c), side = (n % 2 ? -1 : 1) * o.dir, q = t - n * c - o.ruhe;
  return { a: q <= 0 ? 0 : side * soft(Math.min(q, o.kipp - q) / DECK.rampe), side, n, q, warn: q < 0 && q > -DECK.arm ? soft((q + DECK.arm) / 0.45) : 0, hold: 0 };
}
/** Rollfass: Mitte und Tempo; rollt die ganze Neigung lang weich von einer Seite zur anderen, beginnt in der Mitte */
export function fassAt(o, el) {
  if (o.hold) { const k = clamp((el - o.tk) / DECK.zurueck, 0, 1); return { x: o.cx + o.amp * o.a0 * (1 - soft(k)), vx: -o.amp * o.a0 * 6 * k * (1 - k) / DECK.zurueck }; }
  const d = deckAt(o, el), k = clamp(d.q / o.kipp, 0, 1), von = d.n ? -d.side : 0, weg = d.side - von;
  return { x: o.cx + o.amp * (von + weg * soft(k)), vx: o.amp * weg * 6 * k * (1 - k) / o.kipp };
}
/** Kokosnuss: z < 0 Lunte brennt, 0..flug fliegt, danach Aufprall; n = Nummer des Schusses, null = nichts zu sehen */
export function nussAt(o, el) {
  if (o.hold) return null;
  const t = el - o.t0 - o.ph + NUSS.lunte, n = Math.floor(t / o.per);
  return n < 0 || o.t0 + o.ph + n * o.per - NUSS.lunte > o.stop ? null : { z: t - n * o.per - NUSS.lunte, n };
}
/** Flugbahn zur Zeit z nach dem Schuss */
export function nussPos(o, z) {
  const x0 = W / 2 + o.sign * NUSS.muendX * W / W0, vx = (o.cx - x0) / NUSS.flug, v0 = (G - o.r - NUSS.muendY - NUSS.g * NUSS.flug * NUSS.flug / 2) / NUSS.flug;
  return { x: x0 + vx * z, y: NUSS.muendY + v0 * z + NUSS.g * z * z / 2, vx, vy: v0 + NUSS.g * z };
}
/** Einmal je Schritt (obsTick): Uhr anhalten, sobald nicht gespielt wird, und mit dem Anpfiff neu starten. Die erste Neigung geht zum Tor dessen, der gerade getroffen hat */
export function schiffTick(st) {
  for (const o of st.obs) {
    if (o.hold === undefined || o.amp === undefined && !["deck", "nuss"].includes(o.t)) continue;
    const spielt = st.ph === "play";
    if (o.t === "nuss") {   // Schüsse in der Luft fliegen zu Ende, neue Lunten brennen erst nach dem Anstoß
      if (st.ph === "cd" || st.ph === "ko") o.hold = 1; else if (!spielt && o.stop > st.el) o.stop = st.el;
      if (spielt && o.hold) { o.hold = 0; o.t0 = st.el; o.stop = 1e9; o.bn = -1; }
      continue;
    }
    if (!spielt && !o.hold) { o.a0 = o.t === "fass" ? (fassAt(o, st.el).x - o.cx) / o.amp : deckAt(o, st.el).a; o.hold = 1; o.tk = st.el; if (st.ph === "goal" && st.lastGoal) o.dir = st.lastGoal.i ? 1 : -1; }
    else if (spielt && o.hold) { o.hold = 0; o.t0 = st.el; }
    if (o.t === "fass") Object.assign(o, fassAt(o, st.el));
    else if (spielt) { const d = deckAt(o, st.el); if (d.q >= 0.15 && d.q < 0.15 + 1 / 120) ev(st, { t: "obs", x: W / 2 + d.side * 345 * W / W0, y: 262, v: 600, k: "krake" }); }
  }
}
/** Geneigtes Deck: zieht nur den rollenden Ball, macht keinen Schuss schneller und lässt im Torraum los */
export function deckBall(o, b, el, dt) {
  if (b.fx || b.stick || b.y + b.r < G - DECK.boden) return;
  const a = deckAt(o, el).a, d = (b.x - W / 2) / feldK(), ad = Math.abs(d), z = a > 0 ? 1 : -1;
  if (a) {
    const f = z * d > 0 ? clamp((DECK.fade1 - ad) / (DECK.fade1 - DECK.fade0), 0, 1) : 1;
    if (b.vx * z < DECK.vmax) b.vx = z * Math.min(DECK.vmax, b.vx * z + Math.abs(a) * o.acc * f * dt);
  }
  // Kein Tor ohne Berührung: Wer sonst nur ausrollt (seit 0,9 s hat ihn keiner berührt), bleibt vor der Torlinie liegen
  if (ad > DECK.matte && b.vx * d > 0 && Math.abs(b.vx) <= DECK.vmax && (b.tch || 0) >= DECK.frei) b.vx -= (b.vx > 0 ? 1 : -1) * Math.min(Math.abs(b.vx), DECK.brems * dt);
}
const nussAktiv = (o, el) => { const v = nussAt(o, el); if (!v || v.z < 0 || v.z >= NUSS.flug || o.bn === v.n) return null; const p = nussPos(o, v.z); return p.vy > 0 && p.y > NUSS.ab ? { ...p, n: v.n } : null; };
// Die Vorausschau der Bots (world.js) rechnet ohne Spieler (st.p): Sie darf an den Teilen nichts ändern
const platzt = (st, o, p) => { if (!st.p) return; o.bn = p.n; o.bt = st.el; o.bx = p.x; o.by = p.y; };
/** Kokosnuss trifft den Ball: prallt ab wie von einem Bumper; die Nuss zerspringt */
export function nussBall(st, b, o) {
  const p = b.fx || b.stick ? null : nussAktiv(o, st.el); if (!p) return;
  const hit = collideCircle(b, p.x, p.y, o.r + b.r, p.vx, p.vy, NUSS.prall); if (!hit) return;
  const sp = dhypot(b.vx, b.vy); if (sp > NUSS.ballMax) { b.vx *= NUSS.ballMax / sp; b.vy *= NUSS.ballMax / sp; }
  if (b.y + b.r > G) b.y = G - b.r;
  b.spin = 0; platzt(st, o, p); ev(st, { t: "obs", x: p.x, y: p.y, v: hit.imp, k: "nuss" });
}
/** Kokosnuss trifft einen Kopf: kurz gestaucht und sanft zur Seite, keine Betäubung */
export function nussKopf(st, q, o) {
  const p = nussAktiv(o, st.el); if (!p || dhypot(q.x - p.x, q.y - p.y) >= pr(q) + o.r) return;
  q.vx += (q.x > p.x ? 1 : q.x < p.x ? -1 : o.sign) * NUSS.schub; q.knock = Math.max(q.knock, NUSS.knock); q.land = NUSS.stauch;
  platzt(st, o, p); ev(st, { t: "obs", i: q.i, x: p.x, y: p.y, v: 400, k: "nuss" });
}
/** Rollfass gegen Ball: rund, der Ball fällt immer herunter; zwischen Fass und Kopf springt er nach oben heraus */
export function fassBall(st, b, o, dt) {
  if (b.fx || b.stick) return;
  const f = fassAt(o, st.el), y = G - o.r, m = o.r + b.r, hit = collideCircle(b, f.x, y, m, f.vx, 0, FASS.prall), s = b.x > f.x ? 1 : b.x < f.x ? -1 : o.dir;
  if (hit) {
    b.spin = 0;
    if (b.y + b.r > G) { b.y = G - b.r; const dy = b.y - y; b.x = f.x + s * Math.sqrt(Math.max(0, m * m - dy * dy)); }
    if (hit.ny < -0.7 && Math.abs(b.vx - f.vx) < 260) b.vx += s * 900 * dt;
    if (hit.imp > 260) ev(st, { t: "obs", x: b.x - hit.nx * b.r, y: b.y - hit.ny * b.r, v: hit.imp, k: "fass" });
  }
  if (!st.p) return;
  const klemmt = dhypot(b.x - f.x, b.y - y) < m + 4 && st.p.some(p => (p.x - b.x) * s > 0 && dhypot(p.x - b.x, p.y - b.y) < pr(p) + b.r + 10);
  o.jam = klemmt ? o.jam + dt : 0;
  if (o.jam > FASS.klemm) { o.jam = 0; b.vy = -FASS.raus; b.vx = f.vx - s * 60; b.y -= 4; b.ghost = 0.25; ev(st, { t: "pop", x: b.x, y: b.y }); }
}
/** Rollfass gegen Kopf: schiebt den Stehenden sanft; wer dagegen läuft, steigt hinüber (niemand bleibt hängen); oben fährt man mit und rutscht langsam ab */
export function fassKopf(st, p, o, dt) {
  const f = fassAt(o, st.el), y = G - o.r, r = pr(p), foot = footH(p), dx = p.x - f.x, s = dx > 0 ? 1 : dx < 0 ? -1 : o.dir, ax = Math.abs(dx);
  const m = o.r + r * 0.92, halb = o.r * 0.92, oben = y - Math.sqrt(Math.max(0, o.r * o.r - quad(Math.min(ax, halb))));   // Oberkante des Fasses unter den Füßen
  if (ax < halb && p.vy >= 0 && p.y + foot >= oben - 1 && p.y + foot - p.vy * dt <= oben + 14) {
    if (!p.onG && p.bomb) bombLand(st, p);
    p.y = oben - foot; p.vy = 0; p.onG = true; p.djUsed = false; p.jHeld = false; p.bombLock = false; p.onRamp = 2;
    p.x += (f.vx + s * FASS.rutsch) * dt; return;
  }
  const dy = p.y - y; if (dy < -m || dhypot(dx, dy) >= m) return;
  p.x += s * Math.min(10, Math.sqrt(m * m - dy * dy) - ax);
  if (p.vx * s < -40) { if (!p.bomb) { p.vy = Math.min(p.vy, -FASS.steig); p.onG = false; } } else if ((p.vx - f.vx) * s < 0) p.vx = f.vx;
}
/** Alles mit dem Ball (gehört in hitObs, damit auch die Bots es voraussehen) */
export function schiffBall(st, b, dt) { for (const o of st.obs) if (o.t === "deck") deckBall(o, b, st.el, dt); else if (o.t === "nuss") nussBall(st, b, o); else if (o.t === "fass") fassBall(st, b, o, dt); }
/** Alles mit einem Kopf (gehört in obsPlayer) */
export function schiffKopf(st, p, dt) { for (const o of st.obs) if (o.t === "nuss") nussKopf(st, p, o); else if (o.t === "fass") fassKopf(st, p, o, dt); p.x = clamp(p.x, pr(p), W - pr(p)); }
/** Ein Physikschritt der Arena (ohne die vorhandenen Plattformen) */
export function schiffSchritt(st, dt) { schiffTick(st); if (st.ph !== "play") return; schiffBall(st, st.b, dt); for (const p of st.p) schiffKopf(st, p, dt); }
/** Für das Skizzenlabor: dort rechnet das Spiel ohne Hindernisse, also die Bande aus dem echten Code dazu */
export function schritt(st, dt) {
  schiffSchritt(st, dt); if (!st.obs.some(o => o.t === "plat")) return;
  obsBall(st, st.b, dt); for (const p of st.p) obsPlayer(st, p, dt, G - footH(p));
}
export const make = i => bauSchiff(i, 1, 0);

// ====================================================================================================================
// 2. ZEICHNUNG
// ====================================================================================================================
const FT = 330, VY = G - (G - FT) / 0.18, RT = 262, HZ = 168, JUBEL = 3.4;  // RT: Oberkante der Reling, HZ: Horizont
let M = W / 2;
const X = dx => M + dx * W / W0;
const at = (x, y) => M + (x - M) * (y - VY) / (G - VY);
const L2 = "#3a1a34";                                                      // Kontur der Kulisse (warmes Dunkel)
const TEAM = ["#ff6b1a", "#22d3ee"], MAST = 690, TIP = 345;                  // Abstand der Masten, der drückenden Armspitze
const MUEND = [NUSS.muendX, NUSS.muendY];
const eo3 = k => 1 - (1 - k) ** 3;
const EBEN = { a: 0, side: 1, n: 0, q: -9, warn: 0, hold: 1 };
const teil = (s, t) => s.st && s.st.obs && s.st.obs.find(o => o.t === t);
const lage = s => { const d = teil(s, "deck"); return d && s.el !== undefined ? deckAt(d, s.el) : EBEN; };
/** Was auf den Schlag des Kraken kurz hochhüpft */
const huepf = (q, k = 1) => { const u = q - 0.15; return u <= 0 || u > 0.72 ? 0 : Math.abs(Math.sin(u / 0.24 * Math.PI)) * 20 * k * Math.exp(-u * 4.2); };
/** Oberer Bildrand aus dem Ausschnitt des Hintergrunds (60 px Rand rundum) */
const rand = R => clamp(R.y0 - R.x0, -290, 60);

// ---------- Kulisse ----------
function himmel(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, -290, HZ, [[0, "#1c86c4"], [0.34, "#58c4d8"], [0.6, "#c9ead0"], [0.76, "#ffeaae"], [1, "#ffb765"]]); b.fillRect(R.x0, R.y0, w, HZ - R.y0);
  // Tiefe goldene Sonne genau hinter dem Kraken, breite ruhige Strahlen
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, HZ - R.y0); b.clip(); b.globalAlpha = 0.2; b.fillStyle = "#fff3bd";
  for (let i = 0; i < 14; i++) { const a = Math.PI + (i + 0.5) / 14 * Math.PI, d = 0.052; b.beginPath(); b.moveTo(M, 66); b.lineTo(M + Math.cos(a - d) * 1500, 66 + Math.sin(a - d) * 1500); b.lineTo(M + Math.cos(a + d) * 1500, 66 + Math.sin(a + d) * 1500); b.fill(); }
  b.globalAlpha = 1; glow(b, M, 66, 560, "255,236,150", 0.95); b.fillStyle = lin(b, -140, HZ, [[0, "#fffbe0"], [0.55, "#ffeb9c"], [1, "#ffc65a"]]); b.beginPath(); b.arc(M, 66, 206, 0, TAU); b.fill();
  b.restore();
  // Wolkenbank am Horizont
  const ballen = (x, y, k) => { const p = c => { for (const [dx, dy, r] of [[-120, 8, 40], [-66, -24, 54], [6, -52, 70], [82, -20, 52], [134, 10, 36]]) { c.moveTo(x + dx * k + r * k, y + dy * k); c.arc(x + dx * k, y + dy * k, r * k, 0, TAU); } c.rect(x - 124 * k, y, 262 * k, 60 * k); }; b.fillStyle = "#fff4dc"; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.fillStyle = "#ffd0a0"; b.beginPath(); b.ellipse(x - (x - M) / 40, y + 50 * k, 190 * k, 52 * k, 0, 0, TAU); b.fill(); }); };
  for (const [dx, y, k] of [[-900, 126, 0.8], [-400, 140, 0.55], [400, 140, 0.5], [890, 124, 0.8]]) ballen(X(dx), y, k);
}
function meer(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, HZ, FT, [[0, "#4cc8c0"], [0.3, "#1ba3b4"], [1, "#0a6f92"]]); b.fillRect(R.x0, HZ, w, FT - HZ);
  b.fillStyle = "rgba(255,240,180,.9)"; b.fillRect(R.x0, HZ - 1, w, 3);
  const r = rng(21);
  for (let i = 0; i < 60; i++) { const u = r(), y = HZ + 8 + u * u * 90, x = r(R.x0, R.x1), l = 18 + u * 66; b.strokeStyle = i % 3 ? "rgba(206,255,240,.42)" : "rgba(4,82,116,.35)"; b.lineWidth = 1.6 + u * 3; b.lineCap = "round"; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + l / 2, y - 3 - u * 5, x + l, y); b.stroke(); }
  // Lichtbahn der Sonne: Stufen aus Gold, nach vorn breiter
  for (let i = 0; i < 11; i++) { const u = i / 10, y = HZ + 5 + u * u * 82, h = 3 + u * 8, l = 215 + u * 95 + (i % 2 ? -38 : 24), v = (i % 3 - 1) * 14; b.fillStyle = i % 2 ? "rgba(255,206,104,.85)" : "rgba(255,240,170,.92)"; b.beginPath(); b.ellipse(M + v, y, l, h / 2, 0, 0, TAU); b.fill(); }
}
/** Ferne Insel und Felsentor: nur blasse Schatten, damit davor die Arme frei stehen */
function ferne(b) {
  const y = HZ + 1, x = X(-575), z = X(575);
  b.fillStyle = "#e0b48e"; b.beginPath(); b.moveTo(x - 92, y); b.quadraticCurveTo(x - 40, y - 34, x - 4, y - 32); b.quadraticCurveTo(x + 44, y - 30, x + 96, y); b.fill();
  b.fillStyle = "#c99a86"; b.beginPath(); b.moveTo(x + 6, y); b.quadraticCurveTo(x + 44, y - 26, x + 96, y); b.fill();
  b.strokeStyle = "#c08d80"; b.lineCap = "round"; for (const [a, h, n] of [[-24, 74, -10], [6, 92, 8]]) { b.lineWidth = 5; b.beginPath(); b.moveTo(x + a, y - 24); b.quadraticCurveTo(x + a, y - h * 0.6, x + a + n, y - h); b.stroke(); b.lineWidth = 6; for (const [u, v] of [[-26, 4], [-18, -12], [14, -14], [26, 2]]) { b.beginPath(); b.moveTo(x + a + n, y - h); b.quadraticCurveTo(x + a + n + u * 0.6, y - h + v - 7, x + a + n + u, y - h + v + 8); b.stroke(); } }
  b.fillStyle = "#dcae8c"; b.beginPath(); b.moveTo(z - 74, y); b.lineTo(z - 62, y - 48); b.quadraticCurveTo(z - 46, y - 82, z, y - 78); b.quadraticCurveTo(z + 48, y - 78, z + 58, y - 40); b.lineTo(z + 72, y); b.lineTo(z + 32, y); b.quadraticCurveTo(z + 30, y - 42, z, y - 44); b.quadraticCurveTo(z - 30, y - 42, z - 32, y); b.fill();
  b.fillStyle = "#c79784"; b.beginPath(); b.moveTo(z + 32, y); b.quadraticCurveTo(z + 30, y - 42, z + 4, y - 44); b.lineTo(z + 22, y - 76); b.quadraticCurveTo(z + 50, y - 72, z + 58, y - 40); b.lineTo(z + 72, y); b.fill();
}
/** Emblem: Fußball mit Augenklappe vor gekreuzten Fernrohren; klein: nur der Ball */
function emblem(b, x, y, k, rohre) {
  b.save(); b.translate(x, y); b.scale(k, k);
  if (rohre) for (const d of [-1, 1]) { b.save(); b.rotate(d * 0.72); shape(b, box(-9, -96, 18, 192, 6), "#ffc940", L2, 6); shape(b, box(-13, -98, 26, 30, 5), "#ffe08a", L2, 6); b.fillStyle = L2; b.fillRect(-9, 62, 18, 6); b.restore(); }
  shape(b, ell(0, 0, 58), "#fffaf0", L2, 7);
  inside(b, ell(0, 0, 55), () => { b.fillStyle = L2; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + Math.PI / 2; b.beginPath(); star(Math.cos(a) * 58, Math.sin(a) * 58, 20, 20, 5)(b); b.fill(); } });
  b.strokeStyle = L2; b.lineWidth = 7; b.beginPath(); b.moveTo(-54, -24); b.quadraticCurveTo(0, -36, 52, -8); b.stroke();
  b.fillStyle = L2; b.beginPath(); b.ellipse(-20, -8, 17, 19, 0, 0, TAU); b.ellipse(21, -4, 7, 10, 0, 0, TAU); b.fill();
  b.lineWidth = 6; b.beginPath(); b.arc(2, 14, 19, 0.3, 2.6); b.stroke(); b.restore();
}
function segel(b, d, ob) {
  const mx = X(d * MAST), h = 204, p = c => { c.moveTo(mx - h + 14, -330); c.quadraticCurveTo(mx - h - 30, -130, mx - h + 6, 22); c.quadraticCurveTo(mx, -44, mx + h - 6, 22); c.quadraticCurveTo(mx + h + 30, -130, mx + h - 14, -330); c.closePath(); };
  shape(b, box(mx - 20, -340, 40, FT + 340, 3), linX(b, mx - 20, mx + 20, d < 0 ? [[0, "#6f3d3c"], [0.6, "#b87446"], [1, "#f0b868"]] : [[0, "#f0b868"], [0.4, "#b87446"], [1, "#6f3d3c"]]), L2, 5);
  b.fillStyle = L2; for (const y of [96, 112, 204, 220]) b.fillRect(mx - 21, y, 42, 5); b.fillStyle = "#ffe2a6"; for (const y of [101, 209]) b.fillRect(mx - 18, y, 36, 11);
  // Segel, gebläht: warmes Licht zur Sonne, kühler Schatten außen
  shape(b, p, "#fff1d0", L2, 6);
  inside(b, p, () => {
    b.fillStyle = "#df3b46"; for (const u of [-1, 1]) { b.beginPath(); b.moveTo(mx + u * h, -340); b.quadraticCurveTo(mx + u * h * 1.18, -130, mx + u * h + u * 10, 40); b.lineTo(mx + u * h * 0.74, 40); b.quadraticCurveTo(mx + u * h * 0.87, -130, mx + u * h * 0.74, -340); b.fill(); }
    b.fillStyle = "rgba(92,58,130,.24)"; b.beginPath(); b.moveTo(mx + d * h * 0.3, -340); b.quadraticCurveTo(mx + d * h * 0.62, -130, mx + d * h * 0.24, 40); b.lineTo(mx + d * h * 1.3, 40); b.lineTo(mx + d * h * 1.3, -340); b.fill();
    b.fillStyle = "rgba(255,226,130,.55)"; b.beginPath(); b.moveTo(mx - d * h * 1.2, -340); b.lineTo(mx - d * h * 1.2, 40); b.lineTo(mx - d * h * 0.86, 40); b.quadraticCurveTo(mx - d * h * 1.02, -130, mx - d * h * 0.86, -340); b.fill();
    b.strokeStyle = "rgba(140,80,80,.32)"; b.lineWidth = 3; for (const u of [-0.34, 0, 0.34]) { b.beginPath(); b.moveTo(mx + u * h, -340); b.quadraticCurveTo(mx + u * h * 1.25, -130, mx + u * h, 20); b.stroke(); }
    b.fillStyle = "rgba(92,58,130,.18)"; b.beginPath(); b.moveTo(mx - h, 40); b.lineTo(mx - h, 0); b.quadraticCurveTo(mx, -74, mx + h, 0); b.lineTo(mx + h, 40); b.fill();
  });
  shape(b, p, null, L2, 6);
  // Emblem rückt mit dem Bildrand nach unten: immer ganz zu sehen (Handy: nur der Ball)
  const frei = -14 - ob; if (frei > 200) emblem(b, mx, Math.max(-128, ob + 106), 0.9, true); else if (frei > 60) emblem(b, mx, -16 - frei / 2, Math.min(0.9, (frei - 8) / 132), false);
  // untere Rah mit Tauwerk
  shape(b, box(mx - h - 30, 30, h * 2 + 60, 20, 9), lin(b, 30, 50, [[0, "#ffce80"], [0.5, "#c9803f"], [1, "#7e4438"]]), L2, 5);
  for (const u of [-1, 1]) shape(b, box(mx + u * (h + 24) - 10, 25, 20, 30, 5), "#ffc940", L2, 4);
  shape(b, box(mx - 27, 24, 54, 32, 6), "#6f3d3c", L2, 4);
}
/** Wanten: Strickleiter außen, gibt Tiefe und Rahmen */
function wanten(b, d) {
  const mx = X(d * MAST), fx = q => X(d * (800 + q * 120)), ty = 52;
  b.lineCap = "round";
  for (const [col, lw] of [[L2, 8], ["#d9a878", 3.6]]) { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); for (let i = 0; i < 4; i++) { b.moveTo(mx + d * 18, ty); b.lineTo(fx(i / 3), RT + 6); } for (let k = 1; k < 7; k++) { const u = 0.22 + k * 0.115, y = ty + (RT - ty) * u; b.moveTo(mx + d * 18 + (fx(0) - mx - d * 18) * u, y); b.quadraticCurveTo(mx + d * 18 + (fx(0.5) - mx - d * 18) * u, y + 6, mx + d * 18 + (fx(1) - mx - d * 18) * u, y); } b.stroke(); }
}
function reling(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = "#7c2743"; b.fillRect(R.x0, RT, w, FT - RT + 6);
  b.fillStyle = lin(b, RT + 14, FT, [[0, "#c8324a"], [1, "#8f2546"]]); b.fillRect(R.x0, RT + 16, w, 34);
  b.fillStyle = "#6a3440"; b.fillRect(R.x0, RT + 50, w, FT - RT - 44); b.fillStyle = "#ffc940"; b.fillRect(R.x0, RT + 47, w, 5);
  b.fillStyle = L2; b.fillRect(R.x0, RT + 52, w, 3);
  for (let i = -9; i <= 9; i++) { const x = X(i * 110); shape(b, star(x + 55, RT + 32, 5, 11), "#ffc940", null); shape(b, box(x - 9, RT + 8, 18, FT - RT - 2, 3), linX(b, x - 9, x + 9, [[0, "#e6a35c"], [1, "#935238"]]), L2, 4); }
  shape(b, box(R.x0 - 10, RT - 8, w + 20, 21, 6), lin(b, RT - 8, RT + 13, [[0, "#ffe0a0"], [0.35, "#e29b52"], [1, "#935238"]]), L2, 5);
  b.fillStyle = lin(b, FT, FT + 40, [[0, "rgba(60,20,50,.5)"], [1, "rgba(60,20,50,0)"]]); b.fillRect(R.x0, FT + 4, w, 40);
  b.strokeStyle = L2; b.lineWidth = 4; b.beginPath(); b.moveTo(R.x0, FT + 5); b.lineTo(R.x1, FT + 5); b.stroke();
}
function planken(b, R, { fieldLines, front }) {
  const w = R.x1 - R.x0;
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  b.fillStyle = "#c98f6a"; b.fillRect(R.x0, FT, w, R.y1 - FT);
  // Planken längs, nach vorn breiter; in der Feldmitte ruhig, Stöße und Nägel nur außen
  const r = rng(31); let y = FT, h = 15;
  for (let i = 0; y < R.y1 + 20; i++) {
    let x = -520 + (i * 233) % 420;
    while (x < W + 620) {
      const l = 560 + r(-80, 80), q = r(), x1 = x + l, ruhig = v => Math.abs(v - W / 2) < 430;
      b.beginPath(); b.moveTo(at(x, y), y); b.lineTo(at(x1, y), y); b.lineTo(at(x1, y + h), y + h); b.lineTo(at(x, y + h), y + h); b.closePath();
      b.fillStyle = q < 0.34 ? "#d29a74" : q < 0.62 ? "#c38862" : "#c98f6a"; b.fill();
      const fest = !ruhig(x); b.strokeStyle = `rgba(82,36,52,${fest ? 0.55 : 0.22})`; b.lineWidth = 2.2; b.beginPath(); b.moveTo(at(x, y), y); b.lineTo(at(x, y + h), y + h); b.stroke();
      if (fest) { b.fillStyle = "rgba(82,36,52,.5)"; for (const u of [-9, 9]) { b.beginPath(); b.ellipse(at(x + u, y + h / 2), y + h / 2, 1.4 + h * 0.035, 1 + h * 0.028, 0, 0, TAU); b.fill(); } }
      x = x1;
    }
    b.fillStyle = "rgba(82,36,52,.42)"; b.fillRect(R.x0, y - 1, w, 1.2 + h * 0.03); b.fillStyle = "rgba(255,232,190,.22)"; b.fillRect(R.x0, y + h * 0.05 + 1, w, 1.4);
    y += h; h *= 1.2;
  }
  // Abendlicht fällt vom Kraken her in die Mitte
  b.globalCompositeOperation = "lighter"; glow(b, M, FT + 60, 780, "255,196,96", 0.3, 0.42); b.globalCompositeOperation = "source-over";
  // Schatten der Segel: Mast, Rah und das geblähte Tuch, von der Sonne nach vorn und außen geworfen
  b.fillStyle = "rgba(66,34,110,.2)";
  for (const d of [-1, 1]) {
    const P = (dx, y) => [M + d * (dx + (y - FT) * 0.62) * W / W0, y];
    b.beginPath(); b.moveTo(...P(676, FT)); b.lineTo(...P(706, FT)); b.lineTo(...P(712, 408)); b.lineTo(...P(664, 408)); b.fill();
    b.beginPath(); b.moveTo(...P(478, 408)); b.lineTo(...P(930, 408)); b.lineTo(...P(934, 420)); b.lineTo(...P(888, 420)); b.quadraticCurveTo(...P(690, 470), ...P(500, 420)); b.lineTo(...P(474, 420)); b.fill();
    b.beginPath(); b.moveTo(...P(496, 428)); b.quadraticCurveTo(...P(690, 480), ...P(892, 428)); b.lineTo(...P(1000, 760)); b.lineTo(...P(500, 760)); b.quadraticCurveTo(...P(452, 590), ...P(496, 428)); b.fill();
  }
  // Schatten des Kraken auf dem hinteren Deck, läuft nach vorn aus
  b.fillStyle = lin(b, FT, FT + 118, [[0, "rgba(66,34,110,.3)"], [0.55, "rgba(66,34,110,.14)"], [1, "rgba(66,34,110,0)"]]);
  b.beginPath(); b.moveTo(M - 128, FT); b.bezierCurveTo(M - 200, FT + 70, M - 150, FT + 118, M, FT + 118); b.bezierCurveTo(M + 150, FT + 118, M + 200, FT + 70, M + 128, FT); b.fill();
  b.restore();
  b.save(); b.translate(0, 2.5); fieldLines(b, "rgba(82,36,62,.38)", R); b.restore(); fieldLines(b, "#fffaea", R);
  front(b, R, "", "#3a1a34", "", true);
}
const barrel = (b, x, y, k, tilt = 0) => { b.save(); b.translate(x, y); b.rotate(tilt); b.scale(k, k); const p = c => { c.moveTo(-26, -84); c.quadraticCurveTo(-42, -42, -26, 0); c.lineTo(26, 0); c.quadraticCurveTo(42, -42, 26, -84); c.closePath(); };
  shape(b, p, linX(b, -36, 36, [[0, "#f0ae5c"], [0.5, "#c97f3f"], [1, "#83472a"]]), L2, 5); inside(b, p, () => { b.strokeStyle = "rgba(80,34,24,.5)"; b.lineWidth = 3; for (const u of [-14, 0, 14]) { b.beginPath(); b.moveTo(u, -86); b.quadraticCurveTo(u * 1.5, -42, u, 2); b.stroke(); } for (const h of [-74, -24]) { b.fillStyle = L2; b.fillRect(-44, h - 3, 88, 16); b.fillStyle = "#4fb6b8"; b.fillRect(-44, h, 88, 10); } }); shape(b, p, null, L2, 5); shape(b, ell(0, -84, 26, 7), "#8d5130", L2, 4); b.restore(); };
/** Zwei Fässer je Seite: hüpfen, wenn der Arm auf die Reling klatscht */
function faesser(c, n) {
  const l = layer("schiff-fass", -46, -98, 46, 8, b => barrel(b, 0, 0, 1));
  for (const d of [-1, 1]) for (const [dx, y, k, v] of [[802, FT + 20, 0.98, 1], [872, FT + 28, 1.1, 0.7]]) { const h = d === n.side ? huepf(n.q, v) : 0; c.fillStyle = "rgba(58,26,52,.3)"; c.beginPath(); c.ellipse(X(d * dx), y + 2, 40 * k, 7, 0, 0, TAU); c.fill(); c.save(); c.translate(X(d * dx), y - h); c.rotate(d * h * 0.006); c.scale(k, k); blit(c, l); c.restore(); }
}

// ---------- Der Krake ----------
const K1 = "#ff5f5a", K2 = "#c92a58", K3 = "#ffb7a4", KL = "#561034", SITZ = RT - 10;
/** Größe: der Hut soll unter der Anzeige frei stehen (s.top = Unterkante der Anzeige); am Computer volle Größe */
const groesse = s => clamp((SITZ - 8 - (s.top ?? -200)) / 262, 0.55, 1), breit = k => k ** 0.7;   // auf kleinen Bildern gedrungener statt winzig
// Ursprung: Oberkante der Reling, Mitte. Mund -40, Augen -98, Scheitel -214
function krakenKoerper(b) {
  const p = c => { c.moveTo(-150, 70); c.quadraticCurveTo(-122, 20, -138, -34); c.bezierCurveTo(-198, -140, -112, -216, 0, -216); c.bezierCurveTo(112, -216, 198, -140, 138, -34); c.quadraticCurveTo(122, 20, 150, 70); c.closePath(); };
  shape(b, p, lin(b, -216, 60, [[0, "#ff8468"], [0.45, K1], [1, K2]]), KL, 7);
  inside(b, p, () => {
    b.fillStyle = "rgba(130,16,86,.22)"; b.beginPath(); b.moveTo(-120, 80); b.quadraticCurveTo(-100, 10, 0, 2); b.quadraticCurveTo(100, 10, 120, 80); b.fill();
    b.fillStyle = "rgba(255,190,150,.5)"; for (const [x, y, r] of [[92, -152, 12], [114, -122, 7], [80, -126, 5.5], [-92, -152, 12], [-114, -122, 7], [-80, -126, 5.5]]) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); }
    b.fillStyle = "rgba(255,226,170,.5)"; for (const u of [-1, 1]) { b.beginPath(); b.ellipse(u * 108, -46, 24, 14, 0, 0, TAU); b.fill(); }
    // Lichtkante: die Sonne steht dahinter
    b.strokeStyle = "#ffe08a"; b.lineWidth = 15; b.beginPath(); p(b); b.stroke(); b.strokeStyle = "rgba(255,250,214,.9)"; b.lineWidth = 9; b.beginPath(); p(b); b.stroke();
  });
  shape(b, p, null, KL, 7);
}
function hut(b) { // Kapitänshut, viel zu klein; Ursprung: Mitte der Krempe
  shape(b, c => { c.moveTo(-66, 2); c.quadraticCurveTo(-56, -62, 0, -60); c.quadraticCurveTo(56, -62, 66, 2); c.closePath(); }, "#1d3d66", KL, 6);
  shape(b, c => { c.moveTo(-94, -8); c.quadraticCurveTo(-78, -32, -60, -26); c.quadraticCurveTo(0, -46, 60, -26); c.quadraticCurveTo(78, -32, 94, -8); c.quadraticCurveTo(54, 16, 0, 15); c.quadraticCurveTo(-54, 16, -94, -8); }, "#2a63a0", KL, 6);
  b.strokeStyle = "#ffc940"; b.lineWidth = 6; b.lineCap = "round"; b.beginPath(); b.moveTo(-82, -9); b.quadraticCurveTo(-46, 6, 0, 6); b.quadraticCurveTo(46, 6, 82, -9); b.stroke();
  shape(b, star(0, -17, 9, 20), "#ffd64f", KL, 4);
  shape(b, c => { c.moveTo(52, -30); c.quadraticCurveTo(70, -74, 112, -72); c.quadraticCurveTo(108, -40, 66, -24); c.closePath(); }, "#ff8a4a", KL, 5);
}
/** Arm als Band entlang einer Kurve. u: -1 hoch erhoben, 0 ruht auf der Reling, 1 drückt; hoch: Höhe der erhobenen Spitze */
function armBahn(d, u, t, wink, h, hoch) {
  const k = breit(h), Y = y => SITZ - (SITZ - y) * (h > 0.9 ? 1 : h * 1.1), v = u < 0 ? -u : u, mix = (a, r, p) => r + ((u < 0 ? a : p) - r) * v, sw = Math.sin(t * 1.7 + d) * (u < 0 ? 4 + 10 * wink : 2.5);
  const S = [mix(100 * k, 112 * k, 150 * k), 300], A = [mix(200, 176 * k, 214), mix(262, Y(110), Y(60))], B = [mix(258, 292, 322), mix(Math.max(130, hoch + 50), Y(88), Y(-6))], E = [mix(312, 322, TIP) + sw * (u < 0 ? 1 : 0.2), mix(hoch, 236, 243)];
  const pts = []; for (let i = 0; i <= 18; i++) { const q = i / 18, m = 1 - q; pts.push([m * m * m * S[0] + 3 * m * m * q * A[0] + 3 * m * q * q * B[0] + q * q * q * E[0], m * m * m * S[1] + 3 * m * m * q * A[1] + 3 * m * q * q * B[1] + q * q * q * E[1]]); }
  let [x, y] = E, a = Math.atan2(E[1] - B[1], E[0] - B[0]); const kr = mix(0.5, -0.3, -0.2), n = 14;
  for (let i = 1; i <= n; i++) { if (u > 0.5) a += (0.04 - a) * 0.42; else a += kr * (0.18 + i / n * 0.95) * (1 + sw * 0.012); const l = 13 - i * 0.42; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); }
  return pts;
}
function arm(c, d, u, t, wink, k, hoch, platt) {
  const pts = armBahn(d, u, t, wink, k, hoch), n = pts.length, li = [], re = [], mi = [], dick = 0.5 + 0.5 * k;
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i], p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
    const w = (6 + 29 * (1 - i / (n - 1)) ** 0.8 + (i > 18 ? platt * 9 * Math.sin((i - 18) / 14 * Math.PI) : 0)) * dick; li.push([X(d * (x + nx * w)), y + ny * w]); re.push([X(d * (x - nx * w)), y - ny * w]); mi.push([X(d * x), y, nx * d, ny, w]);
  }
  c.lineJoin = c.lineCap = "round";
  const e = mi[n - 1]; c.beginPath(); c.moveTo(...li[0]); for (let i = 1; i < n; i++) c.lineTo(...li[i]); c.lineTo(e[0], e[1]); for (let i = n - 1; i >= 0; i--) c.lineTo(...re[i]); c.closePath();
  c.lineWidth = 13; c.strokeStyle = KL; c.stroke(); c.fillStyle = K1; c.fill();
  c.fillStyle = K3; c.beginPath(); c.moveTo(...li[0]); for (let i = 1; i < n; i++) c.lineTo(...li[i]); for (let i = n - 1; i >= 0; i--) { const [x, y, nx, ny, w] = mi[i]; c.lineTo(x + nx * w * 0.36, y + ny * w * 0.36); } c.fill();
  c.fillStyle = "#b82a58"; c.beginPath(); for (let i = 6; i < n - 2; i += 2) { const [x, y, nx, ny, w] = mi[i], sx = x + nx * w * 0.62, sy = y + ny * w * 0.62; c.moveTo(sx + w * 0.24, sy); c.arc(sx, sy, w * 0.24, 0, TAU); } c.fill();
  c.strokeStyle = "rgba(255,232,150,.9)"; c.lineWidth = 5; c.beginPath(); for (let i = 5; i < n - 7; i++) { const [x, y, nx, ny, w] = mi[i]; c[i === 5 ? "moveTo" : "lineTo"](x - nx * w * 0.72, y - ny * w * 0.72); } c.stroke();
}
/** Haltung: Ausholen (in den letzten 0,3 s vor der Neigung), Drücken, Jubel */
function haltung(s, n) {
  const g = s.goalT, froh = g < JUBEL ? Math.min(1, (JUBEL - g) * 2) * (s.calm ? 1 : back(g / 0.35)) : 0, hol = n.q > -0.3 && n.q < 0 ? smooth((n.q + 0.3) / 0.25) : 0;
  const schlag = n.q >= 0 && n.q < 0.9 ? Math.exp(-n.q * 5) * Math.sin(Math.min(1, n.q / 0.15) * Math.PI / 2) : 0, druck = n.q >= 0 && !froh ? n.a : 0, dr2 = n.hold || froh ? 0 : n.q > 0 && n.q < 1.5 ? n.side * Math.max(Math.abs(n.a), 0.6 * smooth(n.q / 0.16)) : druck;
  return { froh, hol, schlag, lehn: froh ? 0 : dr2 * 0.17 - (n.warn * 0.045 + hol * 0.07) * (n.q < 0 ? n.side : 0), schub: froh ? 0 : dr2 * 46 - hol * n.side * 18, stauch: schlag * 0.09 + Math.abs(dr2) * 0.035 };
}
function krake(c, s, n) {
  const t = s.calm ? 2 : s.t, k = groesse(s), { froh, lehn, schub, stauch, hol } = haltung(s, n), g = s.goalT, hub = s.calm ? 0 : froh ? -Math.abs(Math.sin(g * 6)) * 12 : Math.sin(t * 1.3) * 2.5;
  c.save(); c.beginPath(); c.rect(M - 420, -500, 840, 500 + SITZ); c.clip(); c.translate(M + schub * k, SITZ + 26 * k + hub); c.rotate(lehn); c.scale(breit(k) * (1 + stauch * 0.7), k * (1 - stauch + hol * 0.04)); c.translate(0, -26);
  blit(c, layer("schiff-krake", -186, -224, 186, 76, krakenKoerper)); gesicht(c, s, n, froh, hol);
  // Beim Tor reitet der Hut auf der Fontäne, höchstens bis unter die Anzeige
  const frei = Math.max(0, (SITZ - 262 * k - 14 - (s.top ?? -400)) / k);
  const auf = froh && !s.calm && !s.lite ? smooth(g / 0.3) * smooth((JUBEL - g) / 0.6) * Math.min(62 + Math.sin(g * 5) * 10, frei) : froh ? Math.min(24, frei) : 0;
  c.save(); c.translate(0, -196 - auf); c.rotate(-0.07 - lehn * 0.9 + (auf ? Math.sin(g * 4) * 0.12 : 0)); blit(c, layer("schiff-hut", -102, -82, 120, 22, hut)); c.restore(); c.restore();
}
function gesicht(c, s, n, froh, hol) {
  const t = s.calm ? 2 : s.t, b = s.view && s.view.b, seite = n.warn > 0.2 || Math.abs(n.a) > 0.15 || n.q >= 0 && n.q < 0.8;   // vor und beim Schaukeln schaut er zur neuen Seite, sonst dem Ball nach
  const z = n.side, kn = teil(s, "nuss"), v = kn && s.el !== undefined && nussAt(kn, s.el), zuh = v && v.z > -0.45 && v.z < 0.2 && !seite && !froh;
  const bx = seite ? z : b ? clamp((b.x - M) / 500, -1, 1) : 0, by = seite ? 0.35 : b ? clamp((b.y - 110) / 420, -0.7, 1) : 0.4;
  const zu = s.calm ? 0 : clamp(1 - Math.abs((t % 4.3) - 0.1) / 0.09, 0, 1), muh = n.hold ? 0 : Math.max(hol * 0.5, n.q >= 0 ? Math.max(Math.abs(n.a), n.q < 0.8 ? 0.5 + 0.5 * smooth(n.q / 0.16) : 0) : 0);
  for (const u of [-1, 1]) {
    const x = u * 56, y = -98, ry = 41 * (froh ? 1 : 1 - zu * 0.92);
    c.strokeStyle = KL; c.lineCap = c.lineJoin = "round";
    if (froh) { c.lineWidth = 9; c.beginPath(); c.arc(x, y + 14, 28, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); continue; }
    if (zuh) { c.lineWidth = 9; c.beginPath(); c.moveTo(x - u * 20 - 12 * u, y - 16); c.lineTo(x + u * 18, y); c.lineTo(x - u * 32, y + 16); c.stroke(); continue; }   // kneift vor dem Kanonenschuss
    shape(c, ell(x, y, 38, ry), "#fffdf4", KL, 6);
    if (zu < 0.5) { c.fillStyle = "#3a1230"; c.beginPath(); c.arc(x + bx * 15, y + by * 14, 21, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + bx * 15 - 7, y + by * 14 - 8, 7.5, 0, TAU); c.arc(x + bx * 15 + 7, y + by * 14 + 7, 3, 0, TAU); c.fill(); }
    if (muh > 0.05) { // Anstrengung, kein Zorn: unteres Lid schiebt hoch
      inside(c, ell(x, y, 35, 38), () => { c.fillStyle = K1; c.fillRect(x - 44, y - 50, 88, 10 + 5 * muh); c.beginPath(); c.ellipse(x, y + 72 - 17 * muh, 54, 34, 0, 0, TAU); c.fill(); });
      c.lineWidth = 6; c.beginPath(); c.arc(x, y + 72 - 17 * muh, 34, -2.45, -0.69); c.stroke();
    } else if (n.warn > 0.2) { c.lineWidth = 8; c.beginPath(); c.arc(x, y - 24, 34, Math.PI * 1.25, Math.PI * 1.75); c.stroke(); }   // Brauen hoch: gleich geht es los
  }
  c.strokeStyle = KL; c.lineWidth = 7; c.lineCap = "round";
  if (froh) { shape(c, b2 => { b2.moveTo(-42, -52); b2.quadraticCurveTo(0, -42, 42, -52); b2.quadraticCurveTo(36, -2, 0, -2); b2.quadraticCurveTo(-36, -2, -42, -52); }, "#7a1238", KL, 6); c.fillStyle = "#ff8f8f"; c.beginPath(); c.ellipse(0, -14, 20, 9, 0, 0, TAU); c.fill(); }
  else if (muh > 0.5) { // Zunge im Mundwinkel auf der drückenden Seite, dicke Backen
    c.fillStyle = "rgba(255,214,150,.75)"; for (const u of [-1, 1]) { c.beginPath(); c.ellipse(u * 102, -46, 28, 22, 0, 0, TAU); c.fill(); }
    shape(c, ell(z * 31, -32, 12, 17, -z * 0.5), "#ffb3c4", KL, 6); c.lineWidth = 8; c.beginPath(); c.moveTo(-z * 30, -48); c.quadraticCurveTo(0, -32, z * 40, -48); c.stroke();
  }
  else if (n.warn > 0.2) shape(c, ell(bx * 6, -38, 13, 15), "#7a1238", KL, 6);
  else { c.beginPath(); c.arc(0, -56, 28, 0.35, 2.79); c.stroke(); }
}
/** Armstellung aus der Regel: die drückende Seite holt aus und klatscht herunter, die andere hebt etwas ab */
function armStand(n, d, s, hol) {
  if (s.goalT < JUBEL) return { u: -Math.min(1, Math.min(s.goalT * 5, (JUBEL - s.goalT) * 2)), w: 1 };
  const a = Math.abs(n.a);
  if (n.hold) return { u: d === Math.sign(n.a) ? a : -a * 0.45, w: 0.3 };
  if (d !== n.side) return { u: -a * 0.45, w: 0.3 };
  if (n.q < 0) return { u: -n.warn - hol * 0.12, w: 0.5 };
  return { u: n.q < 1.5 ? -1.12 + 2.12 * smooth(n.q / 0.17) ** 1.5 : a, w: 0.3 };
}
function arme(c, s, n) {
  const t = s.calm ? 2 : s.t, dx = W / W0, k = groesse(s), { hol, schlag } = haltung(s, n), hoch = Math.max(-34, (s.top ?? -200) - 30), jub = s.goalT < JUBEL;
  c.save(); c.beginPath(); c.rect(M - 800, -500, 1600, 500 + SITZ); c.rect(M - 800, RT - 11, 800 - 225 * dx, 110); c.rect(M + 225 * dx, RT - 11, 800, 110); c.clip();
  for (const d of [-1, 1]) { const { u, w } = armStand(n, d, s, hol); if (s.lite && Math.abs(u) < 0.01) blit(c, layer(`schiff-arm${d}/${k.toFixed(2)}`, X(d < 0 ? -400 : 60), 60, X(d < 0 ? -60 : 400), 320, b => arm(b, d, 0, 2, w, k, hoch, 0)));   // „Schnell“: ruhende Arme sind eine Ebene
    else arm(c, d, u, jub && !s.calm ? s.t * 4 : t, w, k, hoch, u > 0.6 ? 0.55 + schlag * 1.3 : 0); }
  c.restore();
  // Klatscher auf den Handlauf: Strahlenkranz und zwei Druckbögen
  const q = n.q - 0.15; if (q > 0 && q < 0.5 && !s.calm && !jub) { const e = q / 0.5, x = X(n.side * (TIP + 36)), y = RT - 8; c.lineCap = "round"; for (const [col, lw] of [[L2, 15], ["#fffbe6", 8]]) { c.strokeStyle = col; c.lineWidth = lw * (1 - e) + 1; c.globalAlpha = 1 - e * e; c.beginPath(); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.04 + i * 0.153), r = 58 + e * 46; c.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 30) * 1.3, y + Math.sin(a) * (r + 30)); } c.stroke(); } c.globalAlpha = 1; }
}
/** Torjubel: Fontäne aus dem Kopf des Kraken, darin fliegen Fische und Seesterne zu beiden Seiten */
function fontaene(c, s) {
  const g = s.goalT; if (g > JUBEL || s.calm) return; const k = smooth(g / 0.3) * smooth((JUBEL - g) / 0.6), z = groesse(s), y0 = SITZ - 196 * z, h = Math.min(120, Math.max(46, y0 - (s.top ?? -200) + 40)) * k; if (k <= 0.02) return;
  const P = (e, u) => [M + e * 455 * u * (0.7 + 0.3 * k), y0 - h * 4 * u * (0.74 - u) / 0.5476 + (u > 0.74 ? (u - 0.74) * 330 : 0)];
  c.save(); c.beginPath(); c.rect(M - 700, -500, 1400, 500 + SITZ); c.clip(); c.lineCap = "round"; c.lineJoin = "round";
  for (const [lw, col] of [[46, L2], [35, "#5fdcd8"], [15, "#f2fffb"]]) { c.strokeStyle = col; c.lineWidth = lw * (0.4 + 0.6 * k); c.beginPath(); for (const e of [-1, 1]) for (let i = 0; i <= 14; i++) c[i ? "lineTo" : "moveTo"](...P(e, i / 14)); c.stroke(); }
  for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const u = (g * 0.8 + i / 7) % 1, [x, y] = P(e, u); shape(c, ell(x + (i % 2 ? 16 : -10) * e, y - 26 - (i * 29) % 34, 6 + i % 3 * 2), "#f2fffb", L2, 3.5); }
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (g * 0.62 + i * 0.2) % 1, [x, y] = P(e, u), [x2, y2] = P(e, u + 0.03), a = Math.atan2(y2 - y, x2 - x); c.globalAlpha = Math.min(1, u * 8, (1 - u) * 6) * k; c.save(); c.translate(x, y - 12); c.scale(1.35, 1.35);
    if (i % 2) { c.rotate(g * 4 + i); blit(c, layer("schiff-stern", -20, -20, 20, 20, seestern)); } else { c.rotate(a); if (e < 0) c.scale(1, -1); blit(c, layer("schiff-fisch" + (i / 2 % 2), -32, -20, 26, 20, b => fisch(b, i / 2 % 2 ? "#ffd23f" : "#a06bff"))); } c.restore(); }
  c.restore();
}
function fisch(b, col) { shape(b, poly([[-12, 0], [-28, -13], [-24, 0], [-28, 13]]), col, L2, 4); shape(b, ell(3, 0, 18, 12), col, L2, 4.5); b.fillStyle = "#fff"; b.beginPath(); b.arc(10, -3, 5, 0, TAU); b.fill(); b.fillStyle = L2; b.beginPath(); b.arc(11, -3, 2.6, 0, TAU); b.fill(); }
function seestern(b) { b.lineJoin = "round"; b.beginPath(); star(0, 0, 7, 15)(b); b.lineWidth = 10; b.strokeStyle = L2; b.stroke(); b.lineWidth = 4; b.strokeStyle = "#ffe14d"; b.stroke(); b.fillStyle = "#ffe14d"; b.fill(); b.fillStyle = "#ff8f3f"; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; b.beginPath(); b.arc(Math.cos(a) * 8, Math.sin(a) * 8, 1.7, 0, TAU); b.fill(); } }

// ---------- Was sich mit neigt ----------
const schwung = (n, t, i) => -n.a * 0.5 + Math.sin(t * 1.5 + i) * 0.03 - (n.q > 0 ? n.a * Math.sin(n.q * 5) * Math.exp(-n.q * 1.4) * 0.3 : 0);
const laterne = () => layer("schiff-laterne", -48, -4, 48, 108, b => { glow(b, 0, 60, 46, "255,236,150", 0.6);
  b.lineCap = "round"; b.lineWidth = 8; b.strokeStyle = L2; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, 26); b.stroke(); b.lineWidth = 3.4; b.strokeStyle = "#e8c084"; b.stroke();
  shape(b, poly([[-23, 42], [-10, 26], [10, 26], [23, 42]]), "#d43c4b", L2, 4.5); shape(b, box(-18, 42, 36, 34, 5), "#ffe98a", L2, 4.5); b.fillStyle = "#fffbe0"; b.beginPath(); b.ellipse(0, 60, 7, 12, 0, 0, TAU); b.fill(); shape(b, box(-22, 75, 44, 11, 4), "#d43c4b", L2, 4.5);
});
/** Laternen an Kette und Rahen: alle hängen gleich schief. Auf der bald tiefen Seite glühen sie einmal weich auf */
function laternen(c, s, n) {
  const t = s.calm ? 2 : s.t, top = s.top ?? -200, l = laterne(), eine = (x, y, i, k, d) => { const w = d === n.side ? Math.max(n.warn * 0.9, n.q > 0 ? Math.abs(n.a) * 0.35 : 0) : 0; c.save(); c.translate(x, y); c.rotate(schwung(n, t, i)); c.scale(k, k); if (w > 0.02) glow(c, 0, 60, 105, "255,196,60", w); blit(c, l); c.restore(); };
  if (top < -110) { // Kette quer über das Bild; am Handy ist dort die Anzeige
    const xa = X(-MAST + 214), xb = X(MAST - 214), y0 = Math.max(-190, top + 14), Y = u => y0 + 4 * u * (1 - u) * 34;
    for (const [col, lw] of [[L2, 8], ["#e8c084", 3.4]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(xa, y0); c.quadraticCurveTo(M, y0 + 68, xb, y0); c.stroke(); }
    for (let i = 0; i < 6; i++) { const u = [0.1, 0.24, 0.38, 0.62, 0.76, 0.9][i]; eine(xa + (xb - xa) * u, Y(u), i, 0.82, i < 3 ? -1 : 1); }
  }
  for (const d of [-1, 1]) {
    for (const [dx, i] of [[498, 1], [592, 2]]) eine(X(d * dx), 48, i + d, 0.92, d);
    // Mannschaftsflagge, an die Rah geschnürt
    c.save(); c.translate(X(d * 798), 50); c.rotate(schwung(n, t, d + 5) * 0.8); blit(c, layer("schiff-flagge" + d, -52, -6, 52, 112, b => {
      const col = TEAM[d < 0 ? 0 : 1], p = poly([[-42, 12], [42, 12], [42, 102], [0, 80], [-42, 102]]); b.lineCap = "round"; for (const [cl, lw] of [[L2, 9], ["#e8c084", 4]]) { b.strokeStyle = cl; b.lineWidth = lw; b.beginPath(); for (const x of [-32, 0, 32]) { b.moveTo(x, -2); b.lineTo(x, 16); } b.stroke(); }
      shape(b, p, col, L2, 5); inside(b, p, () => { b.fillStyle = "rgba(255,255,255,.28)"; b.fillRect(-42, 12, 14, 100); b.fillStyle = "rgba(60,20,80,.2)"; b.fillRect(20, 12, 24, 100); }); shape(b, p, null, L2, 5); shape(b, star(0, 48, 11, 24), "#fffaf0", L2, 4.5); })); c.restore();
  }
}
const schere = b => shape(b, c => { c.moveTo(0, 11); c.quadraticCurveTo(-13, 4, -9, -9); c.quadraticCurveTo(-6, -15, -1, -14); c.lineTo(1, -3); c.lineTo(8, -12); c.quadraticCurveTo(17, -4, 10, 6); c.quadraticCurveTo(6, 11, 0, 11); }, "#ff9a2e", L2, 4);
/** Lebende Wasserwaage: ein Krebs balanciert auf einem Fässchen, das am Deckrand zur tiefen Seite rollt */
function krebs(c, s, n) {
  const d = teil(s, "deck"); let v = 0, w = 0; if (d && !d.hold && n.q > -9) { const e = clamp(n.q / d.kipp, 0, 1), von = n.n ? -n.side : 0; v = von + (n.side - von) * smooth(e); w = (n.side - von) * e * (1 - e) * 4; }
  const t = s.calm ? 2 : s.t, x = X(v * 205), r = 21, y = FT + 16 - r - huepf(n.q, 0.9), jub = s.goalT < JUBEL ? 1 : 0, wa = s.calm ? 0 : Math.sin(t * 9) * Math.min(1, Math.abs(w));
  c.fillStyle = "rgba(58,26,52,.35)"; c.beginPath(); c.ellipse(x, FT + 17, 24, 5, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.save(); c.rotate(v * 205 / r); blit(c, layer("schiff-klein", -26, -26, 26, 26, b => { shape(b, ell(0, 0, r), "#39b8b4", L2, 5); shape(b, ell(0, 0, r - 6.5), "#f0b868", L2, 3.5); b.strokeStyle = "rgba(90,40,40,.7)"; b.lineWidth = 2.6; b.beginPath(); for (const u of [-5, 5]) { b.moveTo(u, -12); b.lineTo(u, 12); } b.stroke(); })); c.restore();
  c.rotate(w * -0.13 + wa * 0.05); c.translate(0, -r - 2); c.strokeStyle = L2; c.lineCap = "round"; c.lineWidth = 5; c.beginPath(); for (const u of [-1, 1]) for (const [a, o] of [[8, 0], [16, 1]]) { c.moveTo(u * a * 0.7, -10); c.quadraticCurveTo(u * (a + 8), -8, u * (a + 3) + (o ? wa : -wa) * 5, 0); } c.stroke();
  for (const u of [-1, 1]) { const h = jub || Math.abs(w) > 0.2 ? -26 - u * wa * 4 : -16; c.lineWidth = 6; c.strokeStyle = L2; c.beginPath(); c.moveTo(u * 14, -13); c.lineTo(u * 26, h + 6); c.stroke(); c.save(); c.translate(u * 29, h - 3); c.scale(u, 1); blit(c, layer("schiff-schere", -16, -18, 18, 16, schere)); c.restore(); }
  blit(c, layer("schiff-krebs", -26, -42, 26, 4, b => { for (const u of [-1, 1]) { b.strokeStyle = L2; b.lineWidth = 4; b.beginPath(); b.moveTo(u * 7, -20); b.lineTo(u * 8, -30); b.stroke(); } shape(b, ell(0, -13, 23, 11), "#ff9a2e", L2, 4.5); b.strokeStyle = L2; b.lineWidth = 3; b.beginPath(); b.arc(0, -15, 6, 0.4, 2.7); b.stroke(); for (const u of [-1, 1]) { shape(b, ell(u * 8, -32, 6.5), "#fff", L2, 3.5); b.fillStyle = L2; b.beginPath(); b.arc(u * 8 + u * 0.5, -31, 2.8, 0, TAU); b.fill(); } })); c.restore();
}
/** Dünner Wasserfilm läuft zur tiefen Seite über das Deck und trägt Seesterne mit */
function treibgut(c, s, n) {
  const a = Math.abs(n.a); if (a < 0.04 || s.calm || n.hold) return; const z = Math.sign(n.a), q = n.q, l = layer("schiff-stern", -20, -20, 20, 20, seestern);
  for (let i = 0; i < (s.lite ? 4 : 7); i++) {
    const y = FT + 46 + [0.02, 0.62, 0.3, 0.9, 0.14, 0.76, 0.46][i] * 244, k = (y - VY) / (G - VY), u = (i * 0.377 + 0.08 + q * (0.16 + (i % 3) * 0.045)) % 1, x = M + z * (u - 0.5) * 1500 * k, f = Math.min(1, Math.sin(u * Math.PI) * 2.4) * a, L = 130 * k;
    c.globalAlpha = f; c.lineCap = "round"; c.strokeStyle = "rgba(226,255,250,.8)"; for (const [dy, m, w] of [[-7, 0.75, 4], [6, 1, 4]]) { c.lineWidth = w * k; c.beginPath(); c.moveTo(x - z * 24 * k, y + dy * k); c.lineTo(x - z * (24 * k + L * m), y + dy * k); c.stroke(); }
    c.save(); c.translate(x, y); c.scale(k * 1.05, k * 0.8); c.rotate(z * q * 3 + i); blit(c, l); c.restore();
  }
  c.globalAlpha = 1;
}
function krone(c, s, n) { // Wasserkrone hinter dem Handlauf
  const q0 = n.q - 0.12; if (!(q0 > 0 && q0 < 1.15) || s.calm || n.hold) return; const k = q0 / 1.15, h = Math.sin(Math.min(1, k * 1.15) * Math.PI) ** 0.7;
  c.save(); c.beginPath(); c.rect(M - 1200, -300, 2400, 300 + SITZ); c.clip(); c.translate(X(n.side * 468), RT); c.scale(n.side, 1);
  const zunge = (g, m) => { c.beginPath(); for (const [w, l, br] of [[-0.95, 92, 20], [-0.5, 138, 23], [-0.02, 172, 27], [0.46, 134, 23], [0.92, 92, 20]]) { const L = l * h * g, r = br * m, sx = Math.sin(w), cx = Math.cos(w), P = (a, e) => [w * 46 + sx * e + cx * a, 6 - cx * e + sx * a]; c.moveTo(...P(-r * 0.8, 0)); c.quadraticCurveTo(...P(-r * 0.5, L * 0.55), ...P(-r * 0.62, L * 0.86)); c.bezierCurveTo(...P(-r * 0.6, L * 1.08), ...P(r * 0.6, L * 1.08), ...P(r * 0.62, L * 0.86)); c.quadraticCurveTo(...P(r * 0.5, L * 0.55), ...P(r * 0.8, 0)); } };
  c.fillStyle = "#f2fffb"; c.strokeStyle = L2; c.lineWidth = 10; zunge(1, 1); c.stroke(); c.fill(); c.fillStyle = "#6fdcd6"; zunge(0.72, 0.5); c.fill();
  for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; shape(c, ell(u * 140 * (0.7 + k * 0.7), -80 - (70 + (i * 37) % 50) * Math.sin(k * 2.6) + k * 40, 9 - (i % 3) * 1.8), "#f2fffb", L2, 3.5); }
  c.restore();
}

// ---------- Kanonen und Papageien ----------
function kanoneBild(b) { // Rohr zeigt nach rechts, Drehpunkt 0/0
  shape(b, ell(-62, 0, 12), "#ffc940", INK, 5);
  const p = c => { c.moveTo(-54, -27); c.quadraticCurveTo(-66, 0, -54, 27); c.lineTo(64, 20); c.lineTo(64, -20); c.closePath(); };
  shape(b, p, lin(b, -28, 28, [[0, "#2f7f8f"], [0.3, "#1d5a70"], [1, "#0e2f48"]]), INK, 5);
  for (const [x, h] of [[-34, 27], [14, 24]]) shape(b, box(x, -h, 13, h * 2, 4), "#ffc940", INK, 4);
  shape(b, box(60, -28, 22, 56, 8), lin(b, -28, 28, [[0, "#ffe08a"], [0.5, "#ffc940"], [1, "#d98a2b"]]), INK, 5);
  shape(b, ell(82, 0, 7, 19), "#1a1030", INK, 4); b.fillStyle = "rgba(190,250,250,.6)"; b.beginPath(); b.roundRect?.(-20, -19, 32, 6, 3); b.fill();
}
function lafette(b) {
  shape(b, poly([[-66, -6], [-30, -40], [26, -40], [40, -24], [62, -20], [62, 12], [-66, 12]]), lin(b, -40, 12, [[0, "#e8a24f"], [1, "#9a5a30"]]), INK, 5);
  for (const x of [-38, 38]) { shape(b, ell(x, 16, 19), "#d43c3b", INK, 5); shape(b, ell(x, 16, 7), "#ffc940", INK, 3.5); }
}
const lafettenSchatten = (c, d) => { c.fillStyle = "rgba(58,26,52,.35)"; c.beginPath(); c.ellipse(X(d * 624), FT + 38, 84, 10, 0, 0, TAU); c.fill(); };
function kanonen(c, s, n) {
  const os = s.st && s.st.obs ? s.st.obs.filter(o => o.t === "nuss") : [], t = s.t, tor = s.goalT < JUBEL ? s.goalT : 9;
  let z = 9; if (s.el !== undefined) for (const o of os) { const v = nussAt(o, s.el); if (v && (v.z < 1 && z > 1 || Math.abs(v.z) < Math.abs(z))) z = v.z; }
  for (const d of [-1, 1]) {
    const x = X(d * 624), y = FT + 2 - (d === n.side ? huepf(n.q, 0.35) : 0), lunte = z < 0 ? 1 + z / NUSS.lunte : 0, q = Math.min(z >= 0 ? z : 9, tor), rueck = q < 0.7 ? Math.exp(-q * 5) * Math.min(1, q * 22) : 0;
    if (!s.lite) lafettenSchatten(c, d);
    c.save(); c.translate(x + d * rueck * 34, y); c.scale(-d, 1); c.rotate(-rueck * 0.09);
    const bl = lunte > 0.55 ? (lunte - 0.55) / 0.45 : tor < 0.08 ? 1 : 0; c.save(); c.translate(0, -46); c.rotate(-0.86 - rueck * 0.18); c.scale(1 - bl * 0.1 + rueck * 0.16, 1 + bl * 0.2 - rueck * 0.12); blit(c, layer("schiff-rohr", -82, -36, 96, 36, kanoneBild)); c.restore();
    blit(c, layer("schiff-lafette", -76, -48, 72, 42, lafette));
    if (lunte) { const fx = -70 - 34 * (1 - lunte), fy = -10 - 24 * Math.sin((1 - lunte) * 2.4); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-68, 10, fx, fy); c.stroke(); c.strokeStyle = "#ffe9b0"; c.lineWidth = 3; c.stroke(); glow(c, fx, fy, 44, "255,210,90", 0.9); shape(c, star(fx, fy, 7, 17 + (s.calm ? 0 : Math.sin(t * 9) * 2), 6, s.calm ? 0 : t * 3), "#fffbd0", "#ff8a1f", 3); }
    c.restore();
    // Rauch: beim Tor doppelt so dick
    const f = tor < 1.3 ? 1.5 : 1, dau = tor < 1.3 ? 1.3 : 0.9; if (q < dau) { const k = q / dau, mx = X(d * MUEND[0]), my = MUEND[1] + 14; for (const [col, e] of [["#fff6e2", 0]]) { c.fillStyle = col; c.globalAlpha = Math.min(1, (1 - k) * 1.5); c.beginPath(); for (let i = 0; i < 8; i++) { const a = -1.9 + i * 0.36, w = (18 + eo3(k) * 86) * f, r = Math.max(1, (15 + 20 * k - i % 2 * 5) * f * (1 - k * 0.45) + e), px = mx - d * Math.cos(a + 0.9) * w * 0.7, py = my + Math.sin(a + 0.9) * w * 0.42 - k * 34 - 12; c.moveTo(px + r, py); c.arc(px, py, r, 0, TAU); } c.fill(); } c.globalAlpha = 1; }
    papagei(c, d, s, z, n);
  }
}
/** Papagei der eigenen Mannschaft auf dem Fass: hält sich beim Zünden die Ohren zu, beim Tor fliegen beide auf */
function papagei(c, d, s, z, n) {
  const t = s.calm ? 2 : s.t, i = d < 0 ? 0 : 1, col = i ? "#18b4dc" : "#ff5a2a", hell = i ? "#ffd23f" : "#ffc531", g = s.goalT, tor = g < JUBEL, zu = !tor && z > -0.9 && z < 0.35 ? 1 : 0, f = tor && !s.calm ? Math.sin(g * 11) : 0;
  const auf = tor ? (s.calm ? 0.25 : smooth(g / 0.5) * smooth((JUBEL - g) / 0.6)) : 0, hop = zu ? -3 : (d === n.side ? huepf(n.q, 1.5) : 0) + (s.calm ? 0 : Math.max(0, Math.sin(t * 2.1 + i * 2)) * 3);
  c.save(); c.translate(X(d * (802 - auf * 120)) + d * Math.sin(g * 3) * 26 * auf, FT + 20 - 84 - hop - auf * (clamp(FT - 200 - s.y0 - 60, 24, 112) + Math.sin(g * 2.4) * 16)); c.scale(-d, 1); c.rotate(-n.a * d * 0.16 + (zu ? 0.08 : 0) - auf * 0.2);
  const bild = b => { b.lineJoin = b.lineCap = "round";
    const fl = (u, w) => { b.save(); b.translate(-4, -46); b.rotate(w); shape(b, ell(34, 0, 38, 14), shade(col, u > 0 ? 0.1 : -0.2), INK, 4.5); b.restore(); };
    shape(b, poly([[-20, -14], [-34, 40], [-20, 34], [-12, 42], [-4, -8]]), hell, INK, 4);
    if (tor) fl(-1, 3.75 + f * 0.6); else { b.strokeStyle = "#ffb03a"; b.lineWidth = 6; b.beginPath(); b.moveTo(-6, -4); b.lineTo(-6, 4); b.moveTo(8, -4); b.lineTo(8, 4); b.stroke(); }
    shape(b, ell(0, -34, 25, 32, 0.12), col, INK, 4.5); inside(b, ell(0, -34, 23, 30, 0.12), () => { b.fillStyle = "#fff0cf"; b.beginPath(); b.ellipse(16, -26, 15, 24, 0.15, 0, TAU); b.fill(); });
    for (const [a, l] of [[-2.3, 26], [-1.95, 30], [-1.6, 24]]) { b.save(); b.translate(0, -90); b.rotate(a + f * 0.1); shape(b, ell(l * 0.6, 0, l * 0.62, 6), hell, INK, 3.5); b.restore(); }
    shape(b, ell(5, -74, 25, 24), col, INK, 4.5); shape(b, ell(13, -76, 14, 14), "#fffdf4", INK, 3);
    if (zu) { b.strokeStyle = INK; b.lineWidth = 4; b.beginPath(); b.moveTo(6, -80); b.lineTo(16, -75); b.lineTo(6, -70); b.stroke(); }
    shape(b, q => { q.moveTo(26, -86); q.quadraticCurveTo(52, -84, 42, -56); q.quadraticCurveTo(36, -66, 26, -66); q.closePath(); }, "#ffcf5a", INK, 4); if (tor) shape(b, poly([[26, -64], [38, -56], [27, -54]]), "#d98a2b", INK, 3);
    if (zu) for (const u of [-1, 1]) shape(b, ell(-1 + u * 11, -66, 10, 27, 0.2 + u * 0.12), shade(col, -0.22), INK, 4.5); else if (tor) fl(1, -0.95 - f * 0.6); else shape(b, ell(-13, -34, 12, 27, 0.24), shade(col, -0.22), INK, 4.5);
  };
  if (tor) bild(c); else blit(c, layer(`schiff-papagei${i}${zu}`, -42, -130, 56, 50, bild));
  if (!zu) { const b = s.view && s.view.b, ex = b ? clamp(-d * (b.x - X(d * 802)) / 260, -1, 1) * 3.5 : 3, ey = b ? clamp((b.y - 230) / 180, -1, 1) * 3.5 : 0; c.fillStyle = INK; c.beginPath(); c.arc(13 + ex, -76 + ey, 6, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(11 + ex, -78 + ey, 2, 0, TAU); c.fill(); }
  c.restore();
}
function moewen(c, t, x0, x1) { for (let i = 0; i < 3; i++) { const x = x0 + ((t * (26 + i * 7) + i * 610 + 500) % (x1 - x0)), y = -40 + i * 46 + Math.sin(t * 0.9 + i) * 10, f = Math.sin(t * 3 + i * 2) * 8; for (const [col, lw] of [[L2, 9], ["#ffffff", 4.5]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - 26, y - f); c.quadraticCurveTo(x - 12, y - 12, x, y); c.quadraticCurveTo(x + 12, y - 12, x + 26, y - f); c.stroke(); } } }
function konfetti(c, g, i, menge) { // Doppelsalve in Mannschaftsfarbe aus beiden Rohren
  if (g > 3.2) return; const cols = [TEAM[i], "#ffd94f", "#fffaf0", shade(TEAM[i], 0.3)], h = (k, m) => (k * m) % 1, br = 1 - Math.exp(-g * 2.6);
  c.globalAlpha = Math.min(1, (3.2 - g) * 2);
  for (let f = 0; f < 4; f++) { c.fillStyle = cols[f]; c.beginPath(); for (const d of [-1, 1]) for (let k = f; k < menge; k += 4) {
    const u = h(k + 1, 0.618034), v = h(k * k + 3 * k + 1, 0.754878), x = X(d * MUEND[0]) - d * (-150 + u * 660) * br + Math.sin(g * 3 + k) * 12, y = MUEND[1] - (110 + v * 340) * br + (44 + u * 34) * g * g, w = g * (2 + u * 3) + k, q = 0.35 + 0.65 * Math.abs(Math.cos(g * 4 + k)), a = Math.cos(w) * 12.5, b = Math.sin(w) * 12.5, e = -Math.sin(w) * 8 * q, m = Math.cos(w) * 8 * q;
    c.moveTo(x - a - e, y - b - m); c.lineTo(x + a - e, y + b - m); c.lineTo(x + a + e, y + b + m); c.lineTo(x - a + e, y - b + m); c.closePath(); } c.fill(); }
  c.globalAlpha = 1;
}
function leben(c, s, n, hoch) {
  krone(c, s, n); krake(c, s, n); arme(c, s, n); if (hoch) faesser(c, n); kanonen(c, s, n); laternen(c, s, n); krebs(c, s, n); treibgut(c, s, n);
  if (!s.calm && s.goalT < JUBEL) konfetti(c, s.goalT, s.goalI, hoch ? 112 : 48);
}

export function arena(kit) {
  return {
    bg(b, R) {
      M = W / 2; b.lineJoin = "round"; b.lineCap = "round"; const ob = rand(R);
      himmel(b, R); meer(b, R); ferne(b); for (const d of [-1, 1]) { wanten(b, d); segel(b, d, ob); }
      planken(b, R, kit); reling(b, R);
      for (const d of [-1, 1]) { shape(b, ell(X(d * 728), FT + 18, 30, 10), "#c99a78", L2, 4); shape(b, ell(X(d * 728), FT + 10, 25, 8), "#e0b48e", L2, 4); shape(b, ell(X(d * 728), FT + 8, 9, 3.5), "#6a3440", L2, 3); }
    },
    mid(c, s) {
      M = W / 2; c.lineJoin = c.lineCap = "round"; const n = lage(s), t = s.calm ? 2 : s.t;
      if (s.still && !s.st) { faesser(c, EBEN); for (const d of [-1, 1]) lafettenSchatten(c, d); return; }   // Grafik „Schnell“: Fässer stehen fest im Hintergrund, alles andere lebt in lite
      if (!s.still) for (let i = 0; i < 14; i++) { const u = (i * 0.618) % 1, y = HZ + 10 + ((i * 0.377) % 1) * 78, a = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.9); c.fillStyle = `rgba(255,248,200,${a * 0.85})`; c.beginPath(); c.ellipse(X(-820 + u * 1640), y, 13 + a * 12, 2.4, 0, 0, TAU); c.fill(); }
      c.save(); c.beginPath(); c.rect(X(-448), -500, X(448) - X(-448), 700); c.clip(); moewen(c, t, s.x0, s.x1); c.restore();   // hinter den Segeln vorbei
      if (s.goalT < JUBEL) fontaene(c, s);
      leben(c, s, n, true);
    },
    lite(c, s) { M = W / 2; c.lineJoin = c.lineCap = "round"; leben(c, { ...s, lite: true }, lage(s), false); },
    obs(c, o, q, t, el, x) {
      const calm = !!(x && x.calm);
      if (o.t === "deck") return true;
      if (o.t === "nuss") { kokos(c, o, el, calm); return true; }
      if (o.t === "fass") { rollfass(c, o, el, calm); return true; }
      if (o.t !== "plat") return false;
      bande(c, o, q); return true;
    },
    air(c, s) { // Goldstaub im Gegenlicht
      const t = s.calm ? 2 : s.t; for (let i = 0; i < 12; i++) { const x = ((i * 0.618) % 1) * W + Math.sin(t * 0.4 + i * 1.7) * 40, y = -80 + ((i * 0.377) % 1) * 400 - (t * 8 + i * 9) % 30, a = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.9 + i * 2.3)); c.fillStyle = `rgba(255,240,170,${a})`; c.beginPath(); c.arc(x, y, 2.4 + i % 3, 0, TAU); c.fill(); }
    },
  };
}

// ---------- Hindernisse ----------
function kokos(c, o, el, calm) {
  const v = nussAt(o, el); if (!v) return; const { z } = v, weg = o.bn === v.n, zx = o.cx, F = NUSS.flug;
  if (z < F && !weg) {
    // Ziel: heller Ring, der sich schließt; ein zweiter Ring zieht sich bis zum Aufprall zusammen, der Schatten der Nuss wächst
    const k = clamp((z + NUSS.lunte) / (NUSS.lunte + F), 0, 1), auf = calm ? 1 : back((z + NUSS.lunte) / 0.3), R = 88;
    c.save(); c.translate(zx, G + 5); c.scale(auf, auf * 0.34); c.lineCap = "butt";
    c.fillStyle = `rgba(58,20,60,${0.2 + 0.32 * k})`; c.beginPath(); c.arc(0, 0, 20 + 40 * k, 0, TAU); c.fill();
    for (const [col, lw] of [[INK, 34], ["#fffaea", 24]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); }
    c.strokeStyle = "#ff3d3d"; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + k * TAU); c.stroke();
    if (z > 0) { c.strokeStyle = "#fffaea"; c.lineWidth = 9; c.globalAlpha = 0.9; c.beginPath(); c.arc(0, 0, R - 14 - (R - 48) * (z / F), 0, TAU); c.stroke(); }
    c.restore();
  }
  if (z >= 0 && z < F && !weg) {
    const p = nussPos(o, z);
    c.lineCap = "round"; for (const [col, w0] of [[INK, 40], ["#ffd94f", 30], ["#fffaea", 15]]) { c.fillStyle = col; const li = [], re = []; for (let i = 0; i < 7; i++) { const zz = Math.max(0, z - i * 0.036), q = nussPos(o, zz), l = Math.hypot(q.vx, q.vy) || 1, w = w0 / 2 * (1 - i / 6.4); li.push([q.x - q.vy / l * w, q.y + q.vx / l * w]); re.unshift([q.x + q.vy / l * w, q.y - q.vx / l * w]); } c.beginPath(); poly([...li, ...re])(c); c.fill(); }
    nuss(c, p.x, p.y, calm ? 0 : -o.sign * z * 5); return;
  }
  // Zersprungen: am Boden, auf dem Ball oder auf einem Kopf
  const q = weg ? el - o.bt : z - F, x0 = weg ? o.bx : zx, y0 = weg ? o.by : G - 14; if (q < 0 || q > 1.5) return;
  if (q < 0.5 && !calm) { const k = q / 0.5, e = eo3(k);
    if (!weg) { c.strokeStyle = `rgba(255,250,234,${1 - k})`; c.lineWidth = 13 * (1 - k) + 2; c.beginPath(); c.ellipse(x0, G + 5, 50 + 120 * e, 17 + 34 * e, 0, 0, TAU); c.stroke(); }
    if (k < 0.4) shape(c, star(x0, y0, 34 + k * 40, 66 + k * 90, 9, 0.2), "#fffaea", INK, 5);
    for (let i = 0; i < 12; i++) { const w = -Math.PI * (i + 0.5) / 12, r = 40 + (i * 53) % 70, px = x0 + Math.cos(w) * (30 + r * 1.35 * e), py = y0 + Math.sin(w) * (24 + r * 1.2 * e) + 90 * k * k; if (i % 3) { shape(c, ell(px, py, 9 * (1 - k * 0.6)), "#fff", INK, 3); } else { c.save(); c.translate(px, py); c.rotate(i + k * 7); shape(c, poly([[-10, -5], [8, -8], [11, 5], [-4, 8]]), "#8a4f2b", INK, 3.5); c.restore(); } }
  }
  c.globalAlpha = clamp((1.5 - q) / 0.35, 0, 1);
  for (const u of [-1, 1]) { const x = x0 + u * (20 + 92 * eo3(Math.min(1, q / 0.8))), fall = y0 - 260 * q + 900 * q * q, l2 = q > 0.29 && !weg ? 1 : 0, y = weg ? Math.min(G - 16, y0 - 180 * q + 900 * q * q) : l2 ? G - 16 - Math.abs(Math.sin(clamp((q - 0.29) / 0.3, 0, 1) * Math.PI)) * 22 : Math.min(G - 16, fall); c.save(); c.translate(x, y); c.rotate(u * (0.24 + Math.max(0, 0.7 - q) * 5)); c.scale(1.25, 1.25); blit(c, layer("schiff-haelfte", -30, -20, 30, 28, b => { shape(b, h => { h.arc(0, -4, 23, 0, Math.PI); h.closePath(); }, "#8a4f2b", INK, 4.5); shape(b, ell(0, -4, 23, 9), "#fffdf4", INK, 4); b.fillStyle = "#d4f3ee"; b.beginPath(); b.ellipse(0, -3, 13, 4.5, 0, 0, TAU); b.fill(); })); c.restore(); }
  c.globalAlpha = 1;
}
/** Kokosnuss: haarig, mit Faserschopf und heller Kontur, klar kein Ball */
function nuss(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a); blit(c, layer("schiff-nuss", -44, -62, 44, 44, b => {
    const p = c2 => { c2.moveTo(0, -31); c2.bezierCurveTo(24, -31, 34, -8, 31, 8); c2.bezierCurveTo(28, 26, 14, 33, 0, 33); c2.bezierCurveTo(-14, 33, -28, 26, -31, 8); c2.bezierCurveTo(-34, -8, -24, -31, 0, -31); }, bl = () => { for (const w of [-2.3, -1.75, -1.25, -0.7]) { b.save(); b.translate(0, -28); b.rotate(w); b.beginPath(); b.moveTo(0, 0); b.lineTo(1, -6); b.lineTo(19, 0); b.lineTo(1, 6); b.closePath(); b.restore(); b.stroke(); if (b.fillStyle !== "#000000") b.fill(); } };
    b.strokeStyle = "#fffaf0"; b.lineWidth = 15; b.fillStyle = "#000000"; bl(); b.beginPath(); p(b); b.stroke();
    b.strokeStyle = INK; b.lineWidth = 6; b.fillStyle = "#eab56c"; bl();
    shape(b, p, lin(b, -30, 32, [[0, "#c98149"], [1, "#7d4328"]]), INK, 5);
    b.strokeStyle = "rgba(255,226,170,.7)"; b.lineWidth = 3; for (const [u, v] of [[-20, -8], [-16, 14], [17, 14], [0, 23], [18, -12]]) { b.beginPath(); b.moveTo(u, v); b.lineTo(u + 7, v - 6); b.stroke(); }
    b.fillStyle = INK; for (const [u, v] of [[-9, -5], [9, -5]]) { b.beginPath(); b.arc(u, v, 5, 0, TAU); b.fill(); } b.beginPath(); b.ellipse(0, 9, 6, 7, 0, 0, TAU); b.fill();
  })); c.restore();
}
function rollfass(c, o, el, calm) {
  const { x } = fassAt(o, el), r = o.r, y = G - r, n = deckAt(o, el), T = 22;
  // Laufspur mit Endpunkten: so weit rollt das Fass
  for (const [col, lw] of [[INK, 13], ["#fffaea", 7]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.setLineDash([1, 21]); c.beginPath(); c.moveTo(o.cx - o.amp, G + 16); c.lineTo(o.cx + o.amp, G + 16); c.stroke(); c.setLineDash([]); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(o.cx + d * o.amp, G + 16, 13 + lw / 2 - 3, 5 + lw / 2 - 2, 0, 0, TAU); c.fill(); } }
  c.fillStyle = "rgba(58,20,60,.4)"; c.beginPath(); c.ellipse(x, G + 3, r * 1.2, 10, 0, 0, TAU); c.fill();
  if (n.warn) { const z = n.side, u = calm ? 0 : Math.sin(el * 7) * 5; c.globalAlpha = n.warn; for (const k of [0, 1]) { const ax = x + z * (r + 24 + k * 28 + u); c.beginPath(); c.moveTo(ax, y - 18); c.lineTo(ax + z * 18, y); c.lineTo(ax, y + 18); c.lineWidth = 17; c.strokeStyle = INK; c.stroke(); c.lineWidth = 9; c.strokeStyle = "#ffe14d"; c.stroke(); } c.globalAlpha = 1; }
  // Bauch des Fasses nach hinten: Dauben und Reifen machen es klar zum Fass
  blit(c, layer("schiff-bauch" + r, -r - 14, -r - T - 12, r + 14, r + 8, b => {
    const p = q => { q.moveTo(-r, 0); q.bezierCurveTo(-r - 7, -T * 0.6, -r * 0.98, -T, -r * 0.86, -T - 6); q.arc(0, -T, r * 0.9, Math.PI + 0.12, -0.12); q.bezierCurveTo(r * 0.98, -T, r + 7, -T * 0.6, r, 0); q.arc(0, 0, r, 0, Math.PI); };
    shape(b, p, linX(b, -r, r, [[0, "#e8a45c"], [0.45, "#c07a44"], [1, "#74402f"]]), INK, 6);
    inside(b, p, () => { b.strokeStyle = "rgba(74,30,40,.6)"; b.lineWidth = 3; for (let i = 1; i < 8; i++) { const a = Math.PI + i / 8 * Math.PI; b.beginPath(); b.moveTo(Math.cos(a) * r, Math.sin(a) * r); b.lineTo(Math.cos(a) * r * 0.88, -T + Math.sin(a) * r * 0.88); b.stroke(); } b.lineWidth = 11; b.strokeStyle = INK; b.beginPath(); b.arc(0, -T * 0.55, r + 1, Math.PI, 0); b.stroke(); b.lineWidth = 6; b.strokeStyle = "#39b8b4"; b.stroke(); });
    shape(b, p, null, INK, 6);
  }), x, y);
  c.save(); c.translate(x, y); c.rotate((x - o.cx) / r); blit(c, layer("schiff-deckel" + r, -r - 5, -r - 5, r + 5, r + 5, b => {
    shape(b, ell(0, 0, r - 2), "#39b8b4", INK, 6); shape(b, ell(0, 0, r - 12), "#c07a44", INK, 5);
    inside(b, ell(0, 0, r - 14), () => { b.fillStyle = "#e8b06a"; b.fillRect(-r, -r, r * 0.68, r * 2); b.fillRect(-r * 0.04, -r, r * 0.4, r * 2); b.fillStyle = "rgba(74,30,40,.85)"; for (const u of [-0.34, -0.04, 0.34]) b.fillRect(u * r - 1.5, -r, 3.5, r * 2); });
    shape(b, box(-r + 15, -8, r * 2 - 30, 16, 3), "#a35f3c", INK, 4); b.fillStyle = "#ffe9b0"; for (const u of [-1, 1]) { b.beginPath(); b.arc(u * (r - 25), 0, 3.2, 0, TAU); b.fill(); }
  })); c.restore();
}
/** Hängende Bande für den Ball: gestreifter Balken an einem Dreieck aus Tau */
function bande(c, o, q) {
  const w = o.w, h = o.h; c.save(); c.translate(q.x, q.y); blit(c, layer("schiff-bande", -w / 2 - 12, -118, w / 2 + 12, h + 10, b => {
    b.lineCap = "round"; for (const [col, lw] of [[INK, 10], ["#ffe2a6", 5]]) { b.strokeStyle = col; b.lineWidth = lw; b.beginPath(); b.moveTo(-w / 2 + 16, 4); b.lineTo(0, -84); b.lineTo(w / 2 - 16, 4); b.stroke(); }
    const p = box(-w / 2, 0, w, h, 9); shape(b, p, "#fffaea", INK, 6); inside(b, p, () => { b.fillStyle = "#13a7b0"; for (let x = -w; x < w; x += 44) { b.beginPath(); b.moveTo(x, h); b.lineTo(x + 22, h); b.lineTo(x + 22 + h, 0); b.lineTo(x + h, 0); b.fill(); } b.fillStyle = "rgba(255,255,255,.45)"; b.fillRect(-w / 2, 3, w, 5); }); shape(b, p, null, INK, 6);
    for (const u of [-1, 1]) shape(b, box(u * (w / 2 - 8) - 9, -5, 18, h + 10, 5), "#ffc940", INK, 5); shape(b, ell(0, -88, 13), "#ffc940", INK, 5); shape(b, ell(0, -88, 4), INK, null);
  }));
  for (const [col, lw] of [[INK, 9], ["#ffe2a6", 4]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(0, -102); c.lineTo(0, 52 - q.y); c.stroke(); } c.restore();
}

const A = { x: 480 }, B = { x: 1290 }, AKT = { t: 4.4, ball: { x: 1010, y: 616, vx: 260, vy: 0 }, a: { x: 720 }, b: { x: 1330 } };
export const szenen = {
  ruhe: { t: 0.6 },
  ansage: { t: 1.85, ball: { x: 700, y: 440 } },
  schlag: { t: 2.15, vor: 1, folge: [8, 5], ball: { x: 900, y: 616, vx: 0, vy: 0 } },
  aktion: AKT,
  gegen: { t: 9.8, ball: { x: 700, y: 616, vx: -260, vy: 0 } },
  kokos: { t: 6.0, ball: { x: 900, y: 300 }, a: A, b: B },
  aufprall: { t: 6.8, vor: 13, folge: [4, 9], a: A, b: B },
  treffer: { t: 6.4, vor: 8, folge: [6, 5], lauf: true, a: { x: 740 }, b: { x: 1060 } },
  tor: { t: 1, tor: 0, vor: 14, folge: [4, 40], ball: { x: 1690, y: 560 } },
  layout2: { t: 12, layout: 1, a: A, b: B, ball: { x: 900, y: 300 } },
  layout3: { t: 3.9, layout: 2, ball: { x: 1160, y: 616 } },
  fassansage: { t: 6.1, layout: 2, ball: { x: 700, y: 300 } },
  rollen: { t: 2.4, vor: 1, folge: [6, 36], lauf: true, bots: true, ball: { x: 881, y: 616, vx: 0, vy: 0 } },
  schnell: { ...AKT, grafik: "low" },
  schnelltor: { t: 1, tor: 1, vor: 45, grafik: "low" },
  "klein-ruhe": { t: 0.6 }, "klein-ansage": { t: 1.85 },
  "klein-aktion": AKT,
  "klein-kokos": { t: 6.0, layout: 1, a: A, b: B },
  "klein-fass": { t: 6.1, layout: 2, ball: { x: 700, y: 300 } },
  "klein-tor": { t: 1, tor: 1, vor: 45, ball: { x: 80, y: 560 } },
};
