// Raumstation „Stecker raus“: Im Hangar putzt ein großer Roboter. Eine Staubmaus landet auf dem Stecker der Schwerkraft-
// Maschine, er wischt, greift zu und zieht ihn heraus. Stecker drin = Pfeile nach unten, alles steht. Stecker raus = Pfeile
// nach oben, alles schwebt. Die Lampenuhr der Maschine füllt sich bis zum Alarm und läuft in der Pause leer.
import { FIELD_REF, G, GOAL_W, HR, W, clamp } from "/js/content/config.js";
import { dsin } from "/js/content/dmath.js";
import { footH } from "/js/core/sim/shoe.js";
import { gMul } from "/js/core/sim/rules.js";
import { obsBall, obsPlayer } from "/js/core/sim/obstacles.js";
import { BG, PG } from "/js/core/sim/tuning.js";
import { INK, TAU } from "/js/ui/render/paint.js";
import { back, blit, box, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu } from "/js/ui/render/layers.js";

// ===================================================================================================================
// 1. MECHANIK (reine Funktionen von Spielzeit und Spielzustand; kein Zufall, kein Math.sin). Ziel im Spiel:
//    LAYOUTS, make, nullAt, kisteAt → js/content/layouts.js · Rest → js/core/sim/obstacles.js
// Bauteile:
//   null:  Schwerkraft-Maschine: per = Takt, first = erste Pause nach dem Anstoß, on = Dauer der Pause, warn = Vorwarnung.
//          Startet bei jedem Anstoß neu; ein Tor beendet die Pause sofort.
//   kiste: Frachtkiste: mit Schwerkraft Sprungblock (wie plat bis zum Boden), in der Pause oben ein Prellkissen nur für den
//          Ball. up = Oberkante oben. Fest wird sie erst wieder, wenn sie steht und niemand mehr darin ist.
// ===================================================================================================================
export const LAYOUTS = [
  { items: [{ t: "null", per: 14, first: 8, on: 3.4, warn: 2 }] },
  { items: [{ t: "null", per: 14, first: 8, on: 4, warn: 2 }, { t: "kiste", dx: 180, y: 575, w: 104, up: 268 }] },
  { items: [{ t: "null", per: 7, first: 5, on: 1.7, warn: 2 }, { t: "bump", dx: 290, y: 300, r: 38, k: 0.95 }] },
];
/** Wie buildObstacles: dx > 0 bekommt sein Gegenstück; Abstände wachsen mit der Feldbreite */
export function make(i = 0) {
  const sx = (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240), out = [];
  for (const it of LAYOUTS[i].items) for (const sign of it.dx ? [1, -1] : [1]) {
    const cx = W / 2 + sign * (it.dx || 0) * sx, cy = it.y ?? G;
    const o = { t: it.t, cx, cy, x: cx, y: cy, vx: 0, vy: 0, w: it.w || 0, h: it.t === "kiste" ? G - cy : 18, r: it.r || 0, k: it.k || 1, block: false, slick: false, mv: null, sign };
    // t0 = Anpfiff; hold = wartet (Anstoß, Torjubel), seit hk; hs, hz, hg = Schweben, Stecker und Griff beim Beginn des Wartens
    if (it.t === "null") Object.assign(o, { per: it.per, first: it.first, on: it.on, warn: it.warn, t0: 0, hold: 0, hk: -9, hs: 0, hz: 0, hg: 0 });
    if (it.t === "kiste") Object.assign(o, { up: it.up, fest: true });
    out.push(o);
  }
  return out;
}
const eins = v => (v < 0 ? 0 : v > 1 ? 1 : v), weich = v => { const x = eins(v); return x * x * (3 - 2 * x); };
const AUF = 0.8, AB = 0.55, STAUB = 2.2;   // Aufsteigen und Sinken der Kulisse; so lange vor der Vorwarnung findet der Roboter Staub
/**
 * Schwerkraft-Maschine zur Spielzeit el:
 *   on Pause läuft (nur das zählt für Ball und Spieler) · u Zeit seit ihrem Beginn · left Rest 1..0 · k Schweben der Kulisse 0..1
 *   vor 0..1 Roboter entdeckt Staub und wischt · warn 0..1 Vorwarnung · zug 0..1 Stecker gezogen · greif 0..1 Hand am Stecker
 *   land Zeit seit der Landung · voll 0..1 Lampenuhr bis zur Vorwarnung
 */
export function nullAt(o, el) {
  if (o.hold) { const d = el - o.hk; return { on: false, u: 99, left: 0, k: o.hs * (1 - eins(d / AB) ** 2), vor: 0, warn: 0, zug: o.hz * (1 - weich(d / 0.3)), greif: o.hg * (1 - weich((d - 0.15) / 0.35)), land: o.hs > 0.3 ? d : 99, voll: 0 }; }
  const e = el - o.t0 - o.first, u = e - Math.floor(e / o.per) * o.per, on = e >= 0 && u < o.on, bis = o.per - u, nach = e >= 0 && !on ? u - o.on : 99;
  const warn = !on && bis <= o.warn ? 1 - bis / o.warn : 0, vor = !on && bis <= o.warn + STAUB ? 1 - eins((bis - o.warn) / STAUB) : 0;
  return {
    on, u: e >= 0 ? u : 99, left: on ? 1 - u / o.on : 0, k: on ? weich(u / AUF) : 1 - eins(nach / AB) ** 2, vor, warn,
    zug: on ? Math.min(weich(u / 0.3), weich((o.on - u) / 0.45)) : 0,
    greif: on ? 1 : warn > 0 ? weich((warn - 0.3) / 0.22) : 1 - weich(nach / 0.35),
    land: nach, voll: on ? 0 : eins(1 - (bis - o.warn) / ((e < 0 ? o.first : o.per - o.on) - o.warn)),
  };
}
/** Frachtkiste: Oberkante und Neigung (Neigung nur fürs Bild) */
export const kisteAt = (o, z, el) => ({ y: o.cy + (o.up - o.cy) * z.k + dsin(el * 1.5) * 6 * z.k, rot: o.sign * (0.1 + dsin(el * 1.1) * 0.07) * z.k });

/** Spielgefühl der Pause (px, s): Ball und Spieler pendeln sich auf einer Höhe ein, so bleibt der Ball immer erreichbar */
export const PAUSE = {
  kick: 260, kickAb: 160,                                     // Ball unter kickAb px Höhe hüpft zu Beginn los
  ballY: 478, zug: 3.2, zugMax: 420, brems: 1.5,              // weicher Zug des Balls auf Kopfhöhe, senkrechte Bremse je s
  decke: 270, deckeA: 2200, mitte: 190, lahm: 130,            // hoch oben: zurück ins Bild; langsamer Ball treibt zur Feldmitte
  hover: 70, heben: 160, auf: 320, ab: 190, acc: 2000, kopf: 210, // Spieler: Schwebehöhe, Tempo hoch / runter, höchste Kopfhöhe
};
/** Tempo des Balls nach einem Rechenschritt ohne Schwerkraft (Supers und Magnetschuh bleiben, wie sie sind) */
export function pauseBall(b, dt, neu) {
  const N = PAUSE;
  if (neu && b.y > G - N.kickAb) b.vy = Math.min(b.vy, -N.kick);
  b.vy += clamp((N.ballY - b.y) * N.zug, -N.zugMax, N.zugMax) * dt + (b.y < N.decke ? N.deckeA * dt : 0);
  b.vy *= 1 - N.brems * dt;
  if (Math.abs(b.vx) < N.lahm) b.vx += clamp((W / 2 - b.x) / 60, -1, 1) * N.mitte * dt;
}
/** Spieler: schwebt von selbst; Springen halten = steigen, loslassen = sinken; Unten = Arschbombe wie immer */
export function pauseSpieler(p, dt, fuss) {
  const N = PAUSE; if (p.bomb) return;
  const hoch = G - (p.y + fuss);
  if (hoch < 2) { p.vy = Math.min(p.vy, -N.heben); p.onG = false; p.coy = 0; p.jHeld = false; return; }
  if (p.onG) return;                                           // steht auf Latte oder Kiste
  p.coy = 0; p.jHeld = false;
  const ziel = p.lastJ ? (p.y > N.kopf ? -N.auf : 0) : hoch > N.hover + 6 ? N.ab : hoch < N.hover - 6 ? -N.heben : 0, d = ziel - p.vy, m = N.acc * dt;
  p.vy += Math.abs(d) < m ? d : Math.sign(d) * m;
}
/** Uhr je Anstoß neu, Tor beendet die Pause (wie der Pendelstein in obsTick) */
export function nullTick(st, o) {
  const wait = st.ph !== "play";
  if (wait && !o.hold) { const z = nullAt(o, st.el); o.hs = z.k; o.hz = z.zug; o.hg = z.greif; o.hk = st.el; o.hold = 1; }
  else if (!wait && o.hold) { o.hold = 0; o.t0 = st.el; }
}
/** Kiste als Plattform für die vorhandene Kollision (obstacles.js); null = durchlässig. wer: "ball" oder "kopf" */
export function kisteFest(o, z, wer) {
  if (o.fest && !z.on) return { ...o, t: "plat", block: true, y: o.cy };
  return wer === "ball" && z.on && z.u >= AUF && z.k === 1 ? { ...o, t: "plat", h: o.h } : null;
}
/** Kiste je Rechenschritt: steigt, sinkt; gelandet schiebt sie sanft hinaus, was in ihr steckt, erst dann wird sie fest */
export function kisteTick(st, o, z, dt) {
  o.x = o.cx; o.y = kisteAt(o, z, st.el).y;
  if (z.on) { o.fest = false; return; }
  if (o.fest || z.k > 0) return;
  let frei = true; const raus = (q, r) => { const d = q.x - o.x; if (Math.abs(d) >= o.w / 2 + r || q.y + r <= o.cy) return 0; frei = false; return d * o.sign < 0 && Math.abs(d) > 20 ? -o.sign : o.sign; };
  for (const p of st.p) { const s = raus(p, HR * p.sc); if (s) p.x = clamp(p.x + s * (520 + 2200 * z.land) * dt, HR, W - HR); }
  const s = raus(st.b, st.b.r); if (s && !st.b.stick) st.b.x += s * (620 + 2200 * z.land) * dt;
  if (frei) o.fest = true;
}
/** Ein Rechenschritt der Regel, nach dem normalen Schritt. koll = false: die Kollision mit Kiste und Drohne läuft schon im Spiel */
export function schritt(st, dt, koll = true) {
  const o = st.obs.find(x => x.t === "null"); if (!o) return;
  nullTick(st, o); const z = nullAt(o, st.el), b = st.b;
  if (z.on) {
    if (!b.fx && !b.stick) { b.vy -= BG() * gMul(st) * dt; pauseBall(b, dt, z.u <= dt * 1.01); }
    for (const p of st.p) { if (!p.bomb && !p.onG) p.vy -= PG() * gMul(st) * dt; pauseSpieler(p, dt, footH(p)); }
  }
  for (const q of st.obs) if (q.t === "kiste") kisteTick(st, q, z, dt);
  if (!koll) return;
  const teile = wer => st.obs.map(q => (q.t === "kiste" ? kisteFest(q, z, wer) : q.t === "bump" ? q : null)).filter(Boolean);
  const K = { ...st, obs: teile("kopf") }; if (K.obs.length) for (const p of st.p) obsPlayer(K, p, dt, G - footH(p));
  K.obs = teile("ball"); if (K.obs.length) obsBall(K, b, dt);
}

// ===================================================================================================================
// 2. ZEICHNUNG (liest nur nullAt, kisteAt und den Spielstand). Ziel im Spiel: js/ui/render/arena-station.js
//    bg = ruhender Hintergrund, mid = je Bild dahinter, lite = dasselbe ohne Lichtflecke und Kleinkram, obs = Hindernisse
// ===================================================================================================================
const FT = 330, JUBEL = 3.4;
let M = W / 2;
const frisch = () => { M = W / 2; };
const kAt = y => 1 - 0.18 * (G - y) / (G - FT);
const at = (x, y) => M + (x - M) * kAt(y);
const mix = (a, b, k) => a + (b - a) * k;
const TEAM = ["255,107,26", "34,211,238"];
const GOLD = "255,206,92", MAG = "255,84,190", ALARM = "255,138,36", GLUT = "255,98,36"; // GLUT: färbt Petrol ohne Oliv um
const HO = 700, TOP = -196;                          // Hangaröffnung: halbe Breite, Oberkante
const WLINIE = "#07293a";
/** Oberster sichtbarer Punkt (render.js gibt y0 mit 60 Rand). Am Handy mit Tastenleiste beginnt das Bild erst bei y 42 und die
 *  Anzeige reicht bis y 110: Dann schwebt der Roboter flacher, Lampen und Raumfahrerin hängen tiefer */
const sicht = s => clamp((s.y0 ?? -160) + 60, -220, 60);
/** 0 = volles Bild, 1 = niedriges Band: dort verdeckt die Anzeige M ± 300 bis y 137, alles Schwebende bleibt darunter */
const flach = s => smooth((sicht(s) + 105) / 130);

/** Zustand der Regel fürs Bild; sek = Sekunden seit Beginn der Vorwarnung, rest = Sekunden bis zur Landung */
const RUHE = { on: false, u: 99, k: 0, vor: 0, warn: 0, zug: 0, greif: 0, left: 0, land: 99, voll: 0.42, sek: 0, rest: 9 };
function lage(s) { const o = s.st && s.st.obs && s.st.obs.find(x => x.t === "null"); if (!o) return RUHE; const z = nullAt(o, s.el); z.sek = z.warn * o.warn; z.rest = z.left * o.on; return z; }
/** Pulsen der Vorwarnung: 1,25-mal je Sekunde, weich; bei weniger Bewegung einmal hell und bleibt so */
const blink = (z, calm) => (z.warn > 0 ? (calm ? smooth(z.sek / 0.4) : 0.5 - 0.5 * Math.cos(z.sek * TAU * 1.25)) : 0);
/** Orange Grundfärbung 0..1: geht zu Beginn der Vorwarnung weich an, klingt im Schweben aus */
const glut = z => (z.warn > 0 ? smooth(z.sek / 0.3) : z.on ? 1 - smooth(z.u / 0.35) : 0);
/** Lichtfleck aus dem Speicher statt eines Verlaufs je Bild */
function schein(c, x, y, r, rgb, a) { if (a < 0.02) return; const l = layer("st-schein" + rgb, -64, -64, 64, 64, b => glow(b, 0, 0, 64, rgb, 1)), al = c.globalAlpha; c.globalAlpha = al * Math.min(1, a); if (l.draw) glow(c, x, y, r, rgb, 1); else c.drawImage(l.cv, x - r, y - r, r * 2, r * 2); c.globalAlpha = al; }
const schatten = (c, x, w, k) => { c.fillStyle = `rgba(2,16,32,${0.5 - 0.14 * k})`; c.beginPath(); c.ellipse(x, RY + 5, w * (1 - 0.22 * k), 9, 0, 0, TAU); c.fill(); };

export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) { frisch(); weltall(b, R); erde(b); waben(b); halle(b, R); boden(b, R, { pitch, fieldLines, front }); },
  mid(c, s) {
    frisch(); if (s.still && !s.st) return;           // Hintergrund bei Grafik „Schnell“: alles Lebendige kommt je Bild dazu
    KN = s.st && s.st.obs && s.st.obs.find(x => x.t === "null");
    const z = lage(s), t = s.calm ? 2 : s.t, hi = !s.lite;
    stimmung(c, s, z);
    if (hi) draussen(c, t, s);
    kraftfeld(c, z, t, s);
    leiste(c, s, z, t); licht(c, s, z);
    waende(c, z, t, s);
    faehre(c, z, t, s); eimer(c, z, t, s);
    maschine(c, s, z, t); sauger(c, z, t);
    if (s.goalT < JUBEL && !s.calm && hi) fontaene(c, s);
    roboter(c, s, z, t);
    if (hi) luft(c, z, t, s);
  },
  lite(c, s) { this.mid(c, { ...s, lite: true }); },
  obs(c, o, q, t, el, s) {
    if (o.t === "null") return true;
    if (o.t === "kiste") { kiste(c, o, q, el, s); return true; }
    if (o.t === "bump") { putzdrohne(c, o, q, t, s); return true; }
    return false;
  },
});
const blase = () => layer("st-blase", -32, -32, 32, 32, b => { b.strokeStyle = "rgba(255,214,246,.95)"; b.lineWidth = 4; b.beginPath(); b.arc(0, 0, 27, 0, TAU); b.stroke(); b.fillStyle = "rgba(190,240,255,.16)"; b.fill(); b.strokeStyle = "#fff"; b.lineWidth = 6; b.beginPath(); b.arc(0, 0, 17, -2.7, -1.8); b.stroke(); });
/** Staub im Licht; ohne Schwerkraft wenige kleine Seifenblasen. Immer hinter Ball und Spielern, nie so groß wie der Ball */
function luft(c, z, t, s) {
  c.fillStyle = `rgba(${GOLD},.6)`; c.beginPath(); for (let i = 0; i < 10; i++) { const [a, d] = streu(i + 3), x = M - HO + a * HO * 2 + Math.sin(t * 0.3 + i) * 40, y = -100 + d * 380 + Math.sin(t * 0.5 + i * 2) * 22; c.moveTo(x + 2.6, y); c.arc(x, y, 2.6, 0, TAU); } c.fill();
  if (z.k <= 0) return; const l = blase();
  for (let i = 0; i < 9; i++) { const [a, d] = streu(i + 1), y = 640 - ((d * 640 + t * (60 + (i % 4) * 18)) % 640), x = a * W + Math.sin(t * 1.1 + i * 2.1) * 20, r = (6 + (i * 7) % 6) * z.k; c.globalAlpha = 0.6 * z.k * clamp((640 - y) / 90, 0, 1) * clamp(y / 90, 0, 1); if (!l.draw) c.drawImage(l.cv, x - r, y - r, r * 2, r * 2); }
  c.globalAlpha = 1;
}

// ---------- Hintergrund ----------
const SX = () => M + 386, SY = 84;                     // Sonne genau auf der Erdkante, am Handy rechts neben der Anzeige
const ER = 1180, EX = () => M + 90, EY = () => SY + Math.sqrt(ER * ER - (SX() - EX()) ** 2);
const oeffnung = (d = 0) => poly([[M - HO + d, FT], [M - HO + d, TOP + 128], [M - HO + 118 + d * 0.6, TOP + d], [M + HO - 118 - d * 0.6, TOP + d], [M + HO - d, TOP + 128], [M + HO - d, FT]]);
function weltall(b, R) {
  b.fillStyle = lin(b, TOP, FT, [[0, "#08203c"], [0.32, "#0c4560"], [0.62, "#3a4c7c"], [1, "#b23f8a"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  for (const [dx, dy, r, col, a, sy] of [[-420, -60, 330, "210,54,150", 0.5, 0.55], [-620, 90, 260, "36,170,180", 0.4, 0.7], [90, -170, 340, "36,150,170", 0.35, 0.4], [520, -90, 300, "214,60,140", 0.42, 0.6]]) glow(b, M + dx, dy, r, col, a, sy);
  const r = rng(41);
  for (let i = 0; i < 170; i++) { const x = M + r(-HO, HO), y = r(TOP, 210), q = r(0.8, 2.6); b.fillStyle = `rgba(255,${r(225, 255) | 0},${r(215, 255) | 0},${r(0.35, 1)})`; b.beginPath(); b.arc(x, y, q, 0, TAU); b.fill(); }
  for (const [dx, dy, q] of [[-560, -120, 13], [-250, -150, 10], [-120, -20, 8], [250, -140, 12], [650, -30, 9], [-600, 60, 8]]) { b.fillStyle = "#fff6dc"; b.beginPath(); star(M + dx, dy, q, q * 0.18, 4)(b); b.fill(); }
}
function erde(b) {
  const x = EX(), y = EY(), sx = SX(), p = ell(x, y, ER);
  for (const [w, col] of [[64, "rgba(70,190,220,.13)"], [40, "rgba(90,214,232,.2)"], [20, "rgba(150,240,246,.4)"]]) { b.strokeStyle = col; b.lineWidth = w; b.beginPath(); b.arc(x, y, ER, 0, TAU); b.stroke(); }
  glow(b, sx, SY, 540, "255,130,120", 0.6, 0.62); glow(b, sx, SY, 270, "255,186,90", 0.7, 0.85);
  b.save(); b.globalCompositeOperation = "lighter"; for (let i = 0; i < 13; i++) { const a = Math.PI + (i + 0.5) / 13 * Math.PI, w = i % 2 ? 0.035 : 0.06, l = i % 2 ? 400 : 580, g = b.createRadialGradient(sx, SY, 40, sx, SY, l); g.addColorStop(0, "rgba(255,180,96,.24)"); g.addColorStop(1, "rgba(255,150,120,0)"); b.fillStyle = g; b.beginPath(); b.moveTo(sx, SY); b.arc(sx, SY, l, a - w, a + w); b.fill(); } b.restore();
  // Sonnenscheibe: klare gelbe Form mit hellem Rand
  b.fillStyle = "#ffe9a6"; b.beginPath(); b.arc(sx, SY, 66, 0, TAU); b.fill(); b.fillStyle = lin(b, SY - 58, SY + 20, [[0, "#ffe65e"], [1, "#ffab38"]]); b.beginPath(); b.arc(sx, SY, 57, 0, TAU); b.fill();
  const g = b.createRadialGradient(x, y, ER - 330, x, y, ER); for (const [o, col] of [[0, "#0b3465"], [0.5, "#125a94"], [0.86, "#1f86bb"], [0.965, "#5cc8dc"], [1, "#d8fbf2"]]) g.addColorStop(o, col);
  b.fillStyle = g; b.beginPath(); p(b); b.fill();
  inside(b, p, () => {
    const land = (pts, col) => { b.fillStyle = col; b.beginPath(); pts.forEach(([dx, dy], i) => { const n = pts[(i + 1) % pts.length], mx = M + (dx + n[0]) / 2, my = (dy + n[1]) / 2; if (i) b.quadraticCurveTo(M + dx, dy, mx, my); else { const l = pts[pts.length - 1]; b.moveTo(M + (l[0] + dx) / 2, (l[1] + dy) / 2); b.quadraticCurveTo(M + dx, dy, mx, my); } }); b.fill(); };
    const A = [[-210, 84], [-120, 72], [-60, 88], [-20, 80], [40, 100], [30, 140], [70, 176], [20, 220], [-50, 210], [-90, 262], [-150, 240], [-140, 180], [-230, 160], [-290, 122]], B = [[230, 96], [300, 84], [420, 100], [520, 130], [640, 180], [560, 210], [470, 188], [430, 240], [340, 210], [300, 160], [210, 136]];
    for (const q of [A, B]) { land(q.map(([u, v]) => [u, v - 7]), "#c9f7cf"); land(q, "#46b67c"); land(q.map(([u, v], i) => { const m = q.reduce((n, e) => [n[0] + e[0] / q.length, n[1] + e[1] / q.length], [0, 0]); return [mix(u, m[0], 0.34 + (i % 3) * 0.07), mix(v, m[1], 0.3) + 6]; }), "#3aa674"); }
    // Runde Wolken folgen der Krümmung: ein geschlossener Umriss mit Schatten unten
    const wolke = (a, dr, k, al) => { b.save(); b.translate(x + Math.cos(a) * (ER - dr), y + Math.sin(a) * (ER - dr)); b.rotate(a + Math.PI / 2); b.scale(k, k * 0.62); b.globalAlpha = al; for (const [dy, col] of [[7, "#8fb6dc"], [0, "#fff6ee"]]) { b.fillStyle = col; b.beginPath(); for (const [u, v, r] of [[-52, 2, 15], [-28, -10, 23], [4, -16, 29], [34, -6, 21], [56, 4, 13]]) { b.moveTo(u + r, v + dy); b.arc(u, v + dy, r, 0, TAU); } b.rect(-54, 0 + dy, 112, 17); b.fill(); } b.restore(); };
    for (const [a, dr, k, al] of [[-1.98, 46, 0.95, 0.95], [-1.79, 40, 0.8, 1], [-1.86, 118, 1.25, 0.9], [-1.5, 62, 0.9, 1], [-1.415, 122, 1.2, 0.92], [-1.12, 74, 1.1, 0.95], [-1.335, 64, 0.7, 0.95]]) wolke(a, dr, k, al);
    b.globalCompositeOperation = "lighter"; glow(b, sx, SY + 6, 400, "255,140,80", 0.55, 0.3); glow(b, sx, SY + 2, 150, "255,200,110", 0.6, 0.3);
  });
}
/** Kraftfeld als Waben, nur am Rand des Tors sichtbar */
function waben(b) {
  b.save(); b.beginPath(); oeffnung()(b); b.clip(); b.lineWidth = 2.5; const q = 27, h = q * Math.sqrt(3);
  for (let i = -28; i <= 28; i++) for (let j = -8; j < 13; j++) { const x = M + i * q * 1.5, y = TOP + 210 + j * h + (i & 1 ? h / 2 : 0), rand = Math.min(HO - Math.abs(x - M), y - TOP, (HO - Math.abs(x - M) + y - TOP - 118) * 0.72), a = 0.5 * clamp(1 - rand / 130, 0, 1) ** 1.6; if (a < 0.02) continue; b.strokeStyle = `rgba(255,140,214,${a})`; b.beginPath(); for (let k = 0; k < 6; k++) b[k ? "lineTo" : "moveTo"](x + Math.cos(k / 6 * TAU) * q * 0.94, y + Math.sin(k / 6 * TAU) * q * 0.94); b.closePath(); b.stroke(); }
  b.restore();
}
function halle(b, R) {
  const wx0 = R.x0, ww = R.x1 - R.x0;
  b.save(); b.beginPath(); b.rect(wx0, R.y0, ww, FT - R.y0); oeffnung()(b); b.clip("evenodd");
  b.fillStyle = lin(b, R.y0, FT, [[0, "#0f4a5c"], [0.5, "#1d7384"], [1, "#2a909a"]]); b.fillRect(wx0, R.y0, ww, FT - R.y0);
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const x = M + d * (HO + 134 + i * 172); b.fillStyle = i % 2 ? "rgba(0,20,36,.12)" : "rgba(255,255,255,.06)"; b.fillRect(x - 86, R.y0, 172, FT - R.y0); b.strokeStyle = "rgba(7,41,58,.55)"; b.lineWidth = 4; b.beginPath(); b.moveTo(x + d * 86, R.y0); b.lineTo(x + d * 86, FT); b.moveTo(x - 86, 200); b.lineTo(x + 86, 200); b.stroke(); }
  for (const d of [-1, 1]) glow(b, M + d * (HO + 116), -20, 210, "255,214,130", 0.4, 1.2);   // Schein der Hängelampen
  b.restore();
  b.fillStyle = "#0a3042"; b.fillRect(wx0, R.y0, ww, Math.max(0, TOP - 44 - R.y0));
  b.strokeStyle = "#1d6576"; b.lineWidth = 9; b.beginPath(); for (let x = M - 1400; x < M + 1400; x += 84) { b.moveTo(x, TOP - 118); b.lineTo(x + 42, TOP - 48); b.lineTo(x + 84, TOP - 118); } b.stroke();
  const rahmen = (d, w, col) => { b.lineWidth = w; b.strokeStyle = col; b.lineJoin = "round"; b.beginPath(); rand(d)(b); b.stroke(); };
  rahmen(-18, 58, WLINIE); rahmen(-18, 48, linX(b, M - HO, M + HO, [[0, "#38a2a6"], [0.5, "#63c6bf"], [0.76, "#ffd58a"], [1, "#46adac"]])); rahmen(-30, 7, "rgba(255,255,255,.32)"); rahmen(-6, 14, "#0b3547");
  b.fillStyle = "rgba(7,41,58,.65)"; for (let x = M - HO + 150; x < M + HO - 130; x += 70) { b.beginPath(); b.arc(x, TOP - 20, 4.5, 0, TAU); b.fill(); } for (const d of [-1, 1]) for (let y = TOP + 160; y < FT; y += 62) { b.beginPath(); b.arc(M + d * (HO + 20), y, 4.5, 0, TAU); b.fill(); }
  // Wandbrett links, Ölfass rechts (Zahnpasta und Teetasse stehen darauf, siehe waende)
  shape(b, box(M - WX - 62, 176, 124, 15, 5), "#ffc95c", WLINIE, 4.5); for (const d of [-42, 42]) shape(b, poly([[M - WX + d - 7, 191], [M - WX + d + 7, 191], [M - WX + d, 212]]), "#b9772a", WLINIE, 3.5);
  const fx = M + WX; shape(b, box(fx - 46, 208, 92, 100, 9), linX(b, fx - 46, fx + 46, [[0, "#ff83bd"], [0.35, "#ee4f9f"], [1, "#a92a74"]]), WLINIE, 5); for (const y of [236, 272]) shape(b, box(fx - 50, y, 100, 10, 5), "#ffc95c", WLINIE, 3.5); shape(b, ell(fx, 208, 47, 9), "#ffb0d6", WLINIE, 4.5);
}
const rand = d => c => { [[M - HO + d, FT + 10], [M - HO + d, TOP + 128], [M - HO + 118 + d * 0.6, TOP + d], [M + HO - 118 - d * 0.6, TOP + d], [M + HO - d, TOP + 128], [M + HO - d, FT + 10]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
const YS = [330, 356, 392, 442, 510, 600, 716, 860, 1040];
const raster = (c, x0, x1, y1) => { for (let k = -5; k < 22; k++) { const u = k * W / 16; c.moveTo(at(u, FT), FT); c.lineTo(at(u, y1), y1); } for (const y of YS) if (y < y1) { c.moveTo(x0, y); c.lineTo(x1, y); } };
function boden(b, R, L) {
  b.fillStyle = "#1c7488"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); L.pitch(b, R, "#238a9c", "#1d7d91", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  const r = rng(19);
  for (let i = 0; i < YS.length - 1; i++) for (let k = -5; k < 21; k++) { const u = k * W / 16, v = u + W / 16, a = YS[i], e = YS[i + 1], q = r(); if (q > 0.2) continue; b.fillStyle = q < 0.1 ? "rgba(170,255,246,.1)" : "rgba(0,24,50,.1)"; b.beginPath(); b.moveTo(at(u, a), a); b.lineTo(at(v, a), a); b.lineTo(at(v, e), e); b.lineTo(at(u, e), e); b.fill(); }
  // Spiegelung: das Hangartor als helle Fläche mit klaren Kanten, auf beiden Seiten gleich; Magenta am Rand, Gold nur ganz hinten
  const feld = (a0, a1, b0, b1, col, a) => { b.fillStyle = lin(b, FT, G + 40, [[0, `rgba(${col},${a})`], [0.7, `rgba(${col},${a * 0.45})`], [1, `rgba(${col},0)`]]); for (const d of [-1, 1]) { b.beginPath(); b.moveTo(M + d * a0, FT); b.lineTo(M + d * a1, FT); b.lineTo(M + d * b1, G + 40); b.lineTo(M + d * b0, G + 40); b.fill(); } };
  feld(0, 500, 0, 640, "150,248,240", 0.17); feld(70, 210, 190, 370, "255,240,214", 0.09); feld(520, 600, 670, 780, "255,110,200", 0.16); feld(620, 640, 804, 832, "255,110,200", 0.16);
  glow(b, at(SX(), FT), FT, 430, "255,190,104", 0.5, 0.24); glow(b, M - 330, FT, 520, "255,150,150", 0.2, 0.26);   // Sonne und Abendrot weich auf dem Boden
  b.strokeStyle = "rgba(6,48,66,.42)"; b.lineWidth = 3; b.beginPath(); raster(b, R.x0, R.x1, R.y1); b.stroke();
  b.restore();
  b.fillStyle = lin(b, FT, FT + 40, [[0, "rgba(3,30,50,.45)"], [1, "rgba(3,30,50,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 40);
  L.fieldLines(b, "rgba(224,255,250,.86)", R);
  b.fillStyle = "#082b3c"; b.fillRect(R.x0, FT - 34, R.x1 - R.x0, 40); b.fillStyle = "#63c6bf"; b.fillRect(R.x0, FT - 38, R.x1 - R.x0, 6); b.strokeStyle = WLINIE; b.lineWidth = 3; b.beginPath(); b.moveTo(R.x0, FT - 40); b.lineTo(R.x1, FT - 40); b.moveTo(R.x0, FT + 6); b.lineTo(R.x1, FT + 6); b.stroke();
  L.front(b, R, "", "#0a3a4c", "", true);
}

// ---------- Stimmung und Leben draußen ----------
/** Wände und Decke im Licht der Regel: Alarm warmorange, Schweben violett */
function stimmung(c, s, z) {
  const g = glut(z), a = g > 0 ? (0.5 + 0.14 * blink(z, s.calm)) * g : 0; if (a <= 0.01 && z.k <= 0.01) return;
  c.beginPath(); c.rect(s.x0, s.y0, s.x1 - s.x0, FT - 40 - s.y0); oeffnung(-6)(c);
  if (z.k > 0.01) { c.fillStyle = `rgba(150,34,180,${0.42 * z.k})`; c.fill("evenodd"); } if (a > 0.01) { c.fillStyle = `rgba(${GLUT},${a})`; c.fill("evenodd"); }
}
/** Raumfahrerin an der Leine: winkt, bei einem Tor schlägt sie Purzelbäume */
function draussen(c, t, s) {
  const g = s.goalT, jub = g < JUBEL && !s.calm, x = M + 530 + Math.sin(t * 0.5) * 9, y = -62 + Math.sin(t * 0.8) * 8;
  c.save(); c.beginPath(); oeffnung(6)(c); c.clip();
  const p = (t % 9) / 0.9; if (p < 1 && !s.calm) { const u = M - 180 - p * 330, v = -168 + p * 130; c.strokeStyle = `rgba(255,250,220,${1 - p})`; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(u, v); c.lineTo(u + 90, v - 36); c.stroke(); }
  if (sicht(s) > -96) { c.restore(); return; }            // niedrige Formate: Zwischen Anzeige und Fähre ist kein Platz für sie
  schlauch(c, q => { q.moveTo(M + 690, -150); q.bezierCurveTo(M + 610, -190, x + 70 + Math.sin(t * 0.7) * 12, y + 50, x + 8, y + 24); }, "#ffc95c", 4);
  c.translate(x, y); c.rotate(-0.16 + Math.sin(t * 0.6) * 0.1 + (jub ? smooth(g / 1.6) * TAU : 0));
  const arm = (d, a) => { c.save(); c.translate(d * 19, 4); c.rotate(a); shape(c, box(-8, -34, 16, 36, 8), "#fff8ec", INK, 4); shape(c, ell(0, -34, 9), "#ee4f9f", INK, 4); c.restore(); };
  arm(1, 2.2); arm(-1, jub ? -0.7 + Math.sin(g * 9) * 0.3 : -0.75 + Math.sin(t * 5) * 0.32);
  blit(c, layer("st-astro", -36, -52, 36, 56, b => {
    for (const d of [-1, 1]) shape(b, box(d * 11 - 9, 26, 18, 26, 8), "#fff8ec", INK, 4); shape(b, box(-25, -8, 50, 42, 10), "#a9d3cf", INK, 4); shape(b, box(-21, -6, 42, 40, 12), "#fff8ec", INK, 4); shape(b, box(-9, 8, 18, 12, 3), "#49c0ba", INK, 3);
    shape(b, ell(0, -22, 27), "#fff8ec", INK, 4.5); shape(b, ell(0, -21, 19, 17), "#10395c", INK, 3.5);
    shape(b, ell(0, -18, 14, 13), "#f2b98c", null); b.fillStyle = "#c4502f"; b.beginPath(); b.ellipse(0, -29, 14, 6, 0, 0, TAU); b.fill(); b.fillStyle = INK; for (const d of [-5, 5]) { b.beginPath(); b.arc(d, -18, 2.4, 0, TAU); b.fill(); } b.strokeStyle = INK; b.lineWidth = 2; b.beginPath(); b.arc(0, -14, 4, 0.3, 2.8); b.stroke();
    b.strokeStyle = "rgba(255,255,255,.8)"; b.lineWidth = 3; b.beginPath(); b.arc(0, -21, 14, -2.7, -2); b.stroke();
  }));
  c.restore();
}
/** Kraftfeld: leuchtende Kante; zwei große Warnlampen */
function kraftfeld(c, z, t, s) {
  const g = s.goalT < JUBEL ? 1 - s.goalT / JUBEL : 0, w = blink(z, s.calm), col = z.warn > 0 ? ALARM : g > 0 ? TEAM[s.goalI] : MAG;
  const a = z.warn > 0 ? 0.3 + 0.7 * w : g > 0 ? 1 : 0.8 + 0.2 * Math.sin(t * 1.3), dick = z.warn > 0 ? 1 + 0.7 * w : 1;
  c.lineJoin = "round"; c.lineCap = "butt"; const zug = () => { c.beginPath(); rand(5)(c); c.stroke(); };
  c.save(); c.beginPath(); c.rect(s.x0, s.y0, s.x1 - s.x0, FT - 40 - s.y0); c.clip();
  if (!s.lite) { c.strokeStyle = `rgba(${col},${0.22 * a})`; c.lineWidth = 34 * dick; zug(); } c.strokeStyle = `rgba(${col},${0.45 * a})`; c.lineWidth = 17 * dick; zug(); c.strokeStyle = z.warn > 0 ? `rgba(255,${200 + 40 * w | 0},130,${0.5 + 0.5 * a})` : `rgba(255,236,250,${0.35 + 0.6 * a})`; c.lineWidth = 5; zug(); c.restore();
  for (const d of [-1, 1]) {
    const x = M + d * (HO + 6), y = Math.max(-24, sicht(s) + 60), on = z.warn > 0 ? w : 0; if (!s.lite) schein(c, x - d * 30, y, 270, ALARM, 0.8 * on);
    c.save(); c.translate(x, y); c.rotate(d * Math.PI / 2); c.scale(1.9, 1.9);
    shape(c, box(-30, -12, 60, 13, 4), "#38a2a6", INK, 3); shape(c, q => { q.moveTo(-22, 1); q.lineTo(-22, 12); q.arc(0, 12, 22, Math.PI, 0, true); q.lineTo(22, 1); q.closePath(); }, on > 0 ? `rgb(255,${120 + 70 * on | 0},${30 + 30 * on | 0})` : z.warn > 0 ? "#ff8224" : "#b8662c", INK, 3); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(-9, 13, 3.5, 8, 0, 0, TAU); c.fill(); c.restore();
  }
}

// ---------- Die Regel im Bild: Pfeile, Boden, Maschine, Stecker, Roboter ----------
/** Tor: Aus Saugrohr und Putzeimer sprudeln Sterne und Seifenblasen in der Farbe des Schützen */
function fontaene(c, s) {
  const g = s.goalT, col = `rgb(${TEAM[s.goalI]})`, l = blase(), f = flach(s);
  for (let i = 0; i < 34; i++) {
    const rechts = i % 2, a = g - (i >> 1) * 0.06; if (a <= 0 || a > 1.7) continue; const [u, v] = streu(i + 5), hub = h => Math.sqrt(1320 * Math.max(20, h - sicht(s))), auf = rechts ? Math.min(hub(150), mix(520 + v * 150, 170 + v * 160, f)) : Math.min(hub(mix(0, 90, f)), mix(300 + v * 150, 70 + v * 150, f));
    const x = rechts ? M + 214 + mix((u - 0.42) * 620, 150 + u * 560, f) * a : RX() - 150 + mix(u * 640 - 60, u * 620 - 340, f) * a, y = (rechts ? 226 : mix(20, 120, f)) - auf * a + 330 * a * a, k = clamp((1.7 - a) / 0.4, 0, 1) * smooth(a * 5) * (i % 4 === 1 || i % 7 === 2 ? 1.95 : 1.2);
    if (y > FT - 40) continue; c.save(); c.translate(x, y); c.rotate(a * 3 + i); c.scale(k, k); if (i % 6 === 3) c.drawImage(l.cv, -15, -15, 30, 30); else shape(c, star(0, 0, 16, 7.5), i % 3 ? col : i % 2 ? "#ffd93b" : "#ff83bd", INK, 3.2); c.restore();
  }
}
/** Pfeil nach unten (d = 1) oder oben (-1), Mitte bei 0,0, Größe r */
const pfeil = (r, d) => poly([[-r * 0.34, -r * d], [r * 0.34, -r * d], [r * 0.34, -r * 0.02 * d], [r * 0.86, -r * 0.02 * d], [0, r * d], [-r * 0.86, -r * 0.02 * d], [-r * 0.34, -r * 0.02 * d]]);
/** Leuchtpfeile in der Schwelle: unten = alles normal, orange = gleich, oben = schwerelos */
function leiste(c, s, z, t) {
  const auf = z.on, w = blink(z, s.calm), y0 = FT - 14, lauf = s.calm ? 0 : auf ? -((t * 26) % 26) : z.warn > 0 ? 0 : (t * 7) % 26;
  c.save(); c.beginPath(); c.rect(s.x0, FT - 31, s.x1 - s.x0, 34); c.clip();
  c.fillStyle = auf ? "rgba(120,30,140,.5)" : z.warn > 0 ? `rgba(${ALARM},${0.6 + 0.3 * w})` : "rgba(255,190,70,.08)"; c.fillRect(s.x0, FT - 31, s.x1 - s.x0, 34);
  c.strokeStyle = auf ? "#b85cb8" : z.warn > 0 ? `rgb(255,${190 + 55 * w | 0},${90 + 100 * w | 0})` : "#ffc95c"; c.lineWidth = 6; c.lineCap = c.lineJoin = "round"; c.beginPath(); const n = 56, d = auf ? -1 : 1;
  for (let i = Math.ceil((s.x0 - M) / n); i * n + M < s.x1; i++) for (const o of [-26, 0, 26]) { const x = M + i * n, y = y0 + lauf + o; if (y < FT - 44 || y > FT + 14) continue; c.moveTo(x - 12, y - 5 * d); c.lineTo(x, y + 5 * d); c.lineTo(x + 12, y - 5 * d); }
  c.stroke(); c.restore();
}
/** Boden: Fugen leuchten orange (Alarm) und türkis (Schweben); vier kleine Pfeilplatten ganz hinten */
function licht(c, s, z) {
  const w = blink(z, s.calm), x0 = s.x0, b = s.x1 - s.x0;
  if (z.k > 0) { c.fillStyle = `rgba(178,40,196,${0.4 * z.k})`; c.fillRect(x0, FT + 6, b, 900); }
  const gl = glut(z); if (gl > 0.01) { c.fillStyle = lin(c, FT, FT + 190, [[0, `rgba(${GLUT},${(0.5 + 0.2 * w) * gl})`], [1, `rgba(${GLUT},0)`]]); c.fillRect(x0, FT + 6, b, 190); }
  if (!s.lite && (z.k > 0 || z.warn > 0)) { c.save(); c.beginPath(); c.rect(x0, FT + 7, b, 900); c.clip(); c.strokeStyle = z.warn > 0 ? `rgba(255,196,92,${0.08 + 0.3 * w})` : `rgba(110,250,236,${0.24 * z.k})`; c.lineWidth = 3; c.beginPath(); raster(c, x0, s.x1, 1240); c.stroke(); c.restore(); }
  const y0 = 348, y1 = 380, a = 30; c.lineWidth = 3; c.lineJoin = "round";
  for (const u of [-600, -250, 250, 600]) {
    c.fillStyle = z.on ? "rgba(120,30,150,.55)" : z.warn > 0 ? `rgba(${ALARM},${0.2 + 0.5 * w})` : "rgba(6,60,78,.35)"; c.beginPath(); poly([[at(M + u - a, y0), y0], [at(M + u + a, y0), y0], [at(M + u + a, y1), y1], [at(M + u - a, y1), y1]])(c); c.fill(); c.strokeStyle = z.on ? "rgba(214,120,206,.6)" : z.warn > 0 ? "#ffd977" : "rgba(255,214,120,.4)"; c.stroke();
    c.save(); c.translate(at(M + u, 364), 364); c.scale(1, 0.62); c.fillStyle = z.on ? "rgba(232,150,222,.75)" : z.warn > 0 ? "#fff0b8" : "rgba(255,214,120,.55)"; c.beginPath(); pfeil(17, z.on ? -1 : 1)(c); c.fill(); c.restore();
  }
  // Landepunkt unter jedem schwebenden Kopf: heller Rand, satte Teamfarbe
  if (z.k > 0 && s.st && s.st.p) s.st.p.forEach((p, i) => { const h = clamp((G - 70 - p.y) / 60, 0, 1) * z.k; if (h <= 0) return; const e = w2 => { c.lineWidth = w2; c.beginPath(); c.ellipse(p.x, G + 3, HR * p.sc * 1.08, 13, 0, 0, TAU); }; c.globalAlpha = h; e(11); c.strokeStyle = "#fff4ff"; c.stroke(); e(6.5); c.fillStyle = `rgba(${TEAM[i]},.35)`; c.fill(); c.strokeStyle = `rgb(${TEAM[i]})`; c.stroke(); c.globalAlpha = 1; });
}
const DY = 204, LAMPEN = 12;                               // Maschine: Höhe der Anzeige, Lampen der Uhr
const DOSE = () => [M - 104, 212];                         // Steckdose an der linken Seite
function maschine(c, s, z, t) {
  const x = M, w = blink(z, s.calm), rum = z.warn > 0 && !s.calm ? Math.sin(t * 31) * 2 * z.warn : 0, [dx, dy] = DOSE();
  if (!s.lite) schein(c, x, DY, 250, z.warn > 0 ? ALARM : MAG, z.warn > 0 ? 0.95 * w : 0.5 * z.k);
  c.save(); c.translate(rum, 0);
  blit(c, layer("st-maschine", x - 142, 90, x + 142, FT, b => {
    shape(b, box(x - 126, 286, 252, 26, 7), "#0a3040", INK, 5);
    shape(b, q => { q.moveTo(x - 94, 288); q.lineTo(x - 104, 200); q.quadraticCurveTo(x - 104, 102, x, 102); q.quadraticCurveTo(x + 104, 102, x + 104, 200); q.lineTo(x + 94, 288); q.closePath(); }, linX(b, x - 104, x + 104, [[0, "#1f8a90"], [0.45, "#49c0ba"], [0.78, "#2c989a"], [0.94, "#ffcf7c"], [1, "#e0914e"]]), INK, 5.5);
    shape(b, ell(x, DY, 90), "#ffc95c", INK, 5); shape(b, ell(x, DY, 83), "#12304f", INK, 4); shape(b, ell(x, DY, 53), "#ffc95c", INK, 4); shape(b, ell(x, DY, 45), "#0c2340", INK, 4);
    b.strokeStyle = "rgba(255,255,255,.7)"; b.lineWidth = 4; b.beginPath(); b.arc(x, DY, 88, -2.7, -1.7); b.stroke();
  }));
  // Dose: bleibt leer sichtbar, zwei dunkle Löcher mit Rand
  blit(c, layer("st-dose", dx - 22, dy - 52, dx + 44, dy + 52, b => { shape(b, box(dx - 14, dy - 45, 46, 90, 12), "#fff1d6", INK, 5.5); shape(b, box(dx - 14, dy - 45, 13, 90, 6), "#e2c79a", INK, 4); for (const v of [-25, 9]) { b.fillStyle = INK; b.fillRect(dx - 15, dy + v, 15, 16); } }));
  // Lampenuhr: füllt sich bis zum Alarm, pulst im Alarm und läuft in der Pause Lampe für Lampe leer
  const n = z.on ? Math.ceil(z.left * LAMPEN) : z.warn > 0 ? LAMPEN : Math.floor(z.voll * LAMPEN + 0.01), an = z.on ? "#ff7fd0" : z.warn > 0 ? `rgb(255,${130 + 76 * w | 0},${30 + 40 * w | 0})` : "#6ff0e0";
  c.lineWidth = 3.5; c.strokeStyle = INK; for (const hell of [0, 1]) { c.fillStyle = hell ? an : "#2b4a68"; c.beginPath(); for (let i = 0; i < LAMPEN; i++) { if (i < n !== !!hell) continue; const a = -Math.PI / 2 + (i + 0.5) / LAMPEN * TAU, u = x + Math.cos(a) * 68, v = DY + Math.sin(a) * 68, r = hell ? 12.5 : 10; c.moveTo(u + r, v); c.arc(u, v, r, 0, TAU); } c.fill(); c.stroke(); }
  const dreh = z.on ? Math.PI * back(z.u / 0.4) : z.land < 0.4 ? Math.PI * (1 - eo(z.land / 0.3)) : z.warn > 0 && !s.calm ? Math.sin(t * 13) * 0.18 * z.warn : 0;
  c.save(); c.translate(x, DY); c.rotate(dreh); shape(c, pfeil(32, 1), z.on ? "#ff9adb" : z.warn > 0 ? `rgb(255,${176 + 70 * w | 0},${46 + 150 * w | 0})` : "#ffd977", INK, 4); c.restore();
  if (z.on && z.u < 0.6) { c.fillStyle = "#fff6cf"; c.globalAlpha = 1 - z.u / 0.6; c.beginPath(); star(dx - 26, dy, 66 * eo(z.u * 5), 20, 8, z.u)(c); c.fill(); c.globalAlpha = 1; }
  c.restore();
}
/** Kabel als dicke Linie mit Kontur */
function schlauch(c, p, col, w, hell) { c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = w + 8; c.strokeStyle = INK; c.beginPath(); p(c); c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); if (hell) { c.lineWidth = w * 0.28; c.strokeStyle = hell; c.stroke(); } }
const SK = 1.4;                                            // Größe des Steckers
const steckerForm = q => { q.moveTo(-44, -18); q.quadraticCurveTo(-20, -36, 12, -34); q.quadraticCurveTo(20, -34, 20, -26); q.lineTo(20, 26); q.quadraticCurveTo(20, 34, 12, 34); q.quadraticCurveTo(-20, 36, -44, 18); q.closePath(); };
/** wach = signalpink; sonst ruhiger, damit die Vorwarnung auffällt */
const stecker = wach => layer(wach ? "st-stecker" : "st-stecker0", -104, -62, 74, 62, b => { b.scale(SK, SK); // Stifte zeigen nach rechts
  for (const y of [-20, 9]) shape(b, box(12, y, 36, 11, 3), "#f4fffb", INK, 4);
  shape(b, box(-66, -12, 26, 24, 7), wach ? "#c8317f" : "#97386f", INK, 4); shape(b, steckerForm, wach ? "#ff5fb4" : "#d9659c", INK, 4.5);
  b.fillStyle = wach ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.28)"; b.beginPath(); b.ellipse(-12, -23, 20, 4.5, -0.12, 0, TAU); b.fill(); b.translate(-6, 2); b.fillStyle = wach ? "#ffe08a" : "#e3b77e"; b.beginPath(); pfeil(15, 1)(b); b.fill();
});
const steckerLicht = () => layer("st-stecker1", -112, -66, 50, 66, b => { b.scale(SK, SK); shape(b, steckerForm, "#fff3b0", "#ffd23e", 17); shape(b, box(-66, -12, 26, 24, 7), null, "#ffd23e", 15); });

// ---------- Roboter „Wischmopp“ ----------
const RX = () => M - 446, RY = 306;   // auf dem Handy bleibt der Kopf links neben der Anzeige
/** Ablauf der rechten Hand: ruht → wischt Staub vom Stecker → holt aus → greift, ruckelt → zieht → steckt zurück */
function roboter(c, s, z, t) {
  const RK = mix(0.8, 0.71, smooth(sicht(s) / 42)), calm = s.calm, bx = RX(), g = s.goalT, jubel = g < JUBEL, w = blink(z, calm), k = z.k, frei = !z.vor && !z.warn && !z.on && z.land > 0.35;
  const land = z.land < 0.9 ? Math.sin(z.land * 16) * Math.exp(-z.land * 5) : 0, hop = jubel && !z.on && !calm ? Math.abs(Math.sin(g * 6)) * 30 * (1 - g / JUBEL) : 0;
  const zieh = z.warn > 0.52 && !calm ? Math.abs(Math.sin((z.warn - 0.52) * 21)) : 0, wisch = smooth(z.vor * 5), hol = smooth(z.warn / 0.16);
  const dy = -(clamp(26 - sicht(s), 24, 74) + Math.sin(t * 1.7) * 8) * k - hop * (sicht(s) > 0 ? 0.5 : 1), rot = (-0.13 + Math.sin(t * 1.1) * 0.08) * k + (1 - k) * (0.045 * wisch * (1 - hol) - 0.09 * hol * (1 - z.greif) + 0.06 * z.greif * (z.warn > 0) - 0.1 * zieh), sq = 1 + land * 0.07 + (k ? 0 : Math.sin(t * 2.2) * 0.006);
  const [sx, sy] = DOSE(), P0 = [sx - 45, sy], pk = z.on && z.u < 0.5 ? back(z.u / 0.4) : z.zug, tief = flach(s), hoch = [M - 218, mix(98, 208, tief) + Math.sin(t * 2.1) * 7];
  const S = [mix(P0[0], hoch[0], pk) - 7 * zieh, mix(P0[1], hoch[1], pk)], wackel = z.warn > 0 && z.warn < 0.55 && !calm ? Math.sin(t * 15) * 0.045 * smooth(z.warn * 9) : 0, sr = -mix(0.92, 0.3, tief) * pk + Math.sin(t * 1.6) * mix(0.08, 0.04, tief) * pk + wackel;
  const ruh = jubel && frei ? [bx + mix(164, 142, tief), mix(78, 186, tief) + Math.sin(g * 14) * mix(14, 9, tief)] : [bx + 80, 232 + Math.sin(t * 1.4) * 3], wx = [P0[0] - 14 + (calm ? 0 : Math.sin(t * 9) * 30), sy - mix(58, 46, tief)], ho = [bx + 172, mix(96, 182, tief)];
  const zu = (a, b, q) => [mix(a[0], b[0], q), mix(a[1], b[1], q)], griff = [S[0] - 26 * Math.cos(sr), S[1] - 26 * Math.sin(sr)];
  const H = zu(zu(zu(ruh, wx, wisch), ho, hol), griff, z.greif);
  schatten(c, bx, 104, k);
  // Kabel vom Stecker zur Schwelle: führt Strom, solange er steckt; gezogen schlaff und wellig
  const cx = S[0] - 90 * Math.cos(sr), cy = S[1] - 90 * Math.sin(sr), ex = M - 296, ey = FT - 26, wl = Math.sin(t * 2.4) * 12 * k;
  schlauch(c, q => { q.moveTo(cx, cy); if (pk < 0.02) q.bezierCurveTo(cx - 54, cy + 6, ex - 66, ey - 40, ex, ey); else { const m = [mix(cx - 20, ex + 30, 0.4) + wl, mix(cy, ey, 0.52)]; q.bezierCurveTo(cx - 60 * pk, cy + 50, m[0] - 50 * pk, m[1] - 34, m[0], m[1]); q.bezierCurveTo(m[0] + 50 * pk, m[1] + 34, ex + 34 * pk - 30 * (1 - pk), ey - 54, ex, ey); } }, pk > 0.05 ? "#a0468c" : "#ffc95c", 14, pk > 0.05 ? null : "rgba(255,255,255,.75)");
  shape(c, box(ex - 21, ey - 7, 42, 16, 5), "#49c0ba", INK, 4.5);
  const arm = (x0, y0, x1, y1, bogen) => { const mx = (x0 + x1) / 2 + bogen[0], my = (y0 + y1) / 2 + bogen[1]; schlauch(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo(mx, my, x1, y1); }, "#36aaa8", 20); if (s.lite) return; c.strokeStyle = "rgba(6,38,54,.55)"; c.lineWidth = 3.5; c.beginPath(); for (let i = 1; i < 8; i++) { const u = i / 8, a = 1 - u, x = a * a * x0 + 2 * a * u * mx + u * u * x1, y = a * a * y0 + 2 * a * u * my + u * u * y1, vx = a * (mx - x0) + u * (x1 - mx), vy = a * (my - y0) + u * (y1 - my), l = Math.hypot(vx, vy) || 1; c.moveTo(x - vy / l * 9, y + vx / l * 9); c.lineTo(x + vy / l * 9, y - vx / l * 9); } c.stroke(); };
  const pt = (x, y) => { const ca = Math.cos(rot), sa = Math.sin(rot); x *= RK; y *= RK; return [bx + x * ca - y * sa, RY + dy + (x * sa + y * ca) * sq]; };
  // Linker Arm schiebt das Saugrohr hin und her; beim Jubel und beim Schweben fliegt er hoch
  const [lx, ly] = pt(-84, -150), putz = frei && !jubel && !calm ? Math.sin(t * 2.2) * 13 : 0, lh = jubel && !z.on ? [bx - 160, 84 + Math.sin(g * 14 + 1) * 14] : [mix(bx - 132 + putz, bx - 158, k), mix(218, 198, k) + Math.sin(t * 1.9) * 9 * k];
  arm(lx, ly, lh[0], lh[1], [-26, 34]);
  c.save(); c.translate(bx, RY + dy); c.rotate(rot); c.scale((2 - sq) * RK, sq * RK);
  blit(c, layer("st-robo", -186, -374, 160, 14, roboKoerper));
  gesicht(c, s, z, t);
  const aw = calm ? 0 : Math.sin(t * 2.3) * 5 + land * 20; schlauch(c, q => { q.moveTo(48, -342); q.quadraticCurveTo(50, -360, 58 + aw, -372); }, "#a9d3cf", 5); if (z.warn > 0 && !s.lite) schein(c, 58 + aw, -380, 80, ALARM, w); shape(c, ell(58 + aw, -380, 13), z.on ? "#ff6fc8" : z.warn > 0 ? `rgb(255,${140 + 90 * w | 0},${40 + 90 * w | 0})` : "#5fe0d2", INK, 4);
  c.restore();
  staubmaus(c, z, t, P0, calm, tief);
  const [rx, ry] = pt(84, -150); arm(rx, ry, H[0], H[1], [10 + 30 * pk + 46 * (1 - wisch) * (1 - z.greif) * !jubel, 40 - 10 * pk - 50 * hol * (1 - z.greif) - 30 * (1 - wisch) * (1 - z.greif) * !jubel]);
  c.save(); if (pk < 0.25) { c.beginPath(); c.rect(sx - 400, sy - 300, 398, 600); c.clip(); } // steckt: die Stifte verschwinden in der Dose
  c.translate(S[0], S[1]); c.rotate(sr); const wach = Math.max(smooth(z.warn / 0.12), z.zug, z.on ? 1 : 1 - smooth(z.land / 0.8));
  if (z.warn > 0) { c.globalAlpha = (0.25 + 0.75 * w) * smooth(z.sek / 0.3); blit(c, steckerLicht()); c.globalAlpha = 1; }
  if (wach < 1) blit(c, stecker(false)); if (wach > 0) { c.globalAlpha = wach; blit(c, stecker(true)); c.globalAlpha = 1; } c.restore();
  if (z.vor > 0.05 && z.warn < 0.12) { c.save(); c.translate(H[0] + 6, H[1] + 22); c.rotate(calm ? 0 : Math.cos(t * 9) * 0.16); shape(c, q => { q.moveTo(-34, -10); q.quadraticCurveTo(0, -20, 34, -10); q.lineTo(38, 14); q.quadraticCurveTo(22, 8, 12, 17); q.quadraticCurveTo(-2, 8, -14, 17); q.quadraticCurveTo(-26, 8, -38, 14); q.closePath(); }, "#ffe45c", INK, 4.5); c.restore(); }
  hand(c, lh[0], lh[1], -1, 0.4 * k); hand(c, H[0], H[1], 1, mix(0, sr, z.greif) - 0.7 * hol * (1 - z.greif));
  rohr(c, lh, z, t, jubel && !z.on ? 1 : 0); hand(c, lh[0], lh[1], -1, 0, true);
}
/** Staubmaus: landet auf dem Stecker, deshalb wischt er dort; sie rettet sich auf die Maschine und schwebt später mit */
function staubmaus(c, z, t, P0, calm, tief) {
  if (!z.vor && !z.on && z.land > 0.5) return;
  const a = [P0[0] - 4, P0[1] - mix(66, 50, tief)], b = [M - 66, 92], h = smooth(z.warn / 0.2); let x = mix(a[0], b[0], h), y = mix(a[1], b[1], h) - Math.sin(h * Math.PI) * 40, r = 1;
  if (z.vor && !z.warn) { y -= 150 * (1 - eo(z.vor * 5)); r = smooth(z.vor * 8); if (!calm) x += Math.sin(t * 9 + 1) * 16 * smooth(z.vor * 5); }
  if (z.on || z.land < 9) { x = b[0] - 14 + Math.sin(t) * 10; y = mix(b[1], b[1] - 40, z.k) + Math.sin(t * 1.7) * 8; r = z.on ? 1 : 1 - smooth(z.land / 0.4); }
  if (tief > 0.4) r *= 1 - h * !z.on - (z.on || z.land < 9 ? 1 : 0); if (r <= 0.01) return;   // im Band liegt ihr Platz unter der Anzeige: sie macht sich davon
  c.save(); c.translate(x, y); c.rotate(z.k * Math.sin(t * 0.9) * 1.2); c.scale(r, r);
  blit(c, layer("st-staub", -36, -36, 36, 36, q => { shape(q, star(0, 0, 30, 21, 11), "#cbb8ea", INK, 4); for (const d of [-9, 9]) { shape(q, ell(d, -4, 8, 9), "#fff", INK, 3); q.fillStyle = INK; q.beginPath(); q.arc(d + 1, -2, 3.6, 0, TAU); q.fill(); } q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.arc(0, 9, 4, 0, Math.PI); q.stroke(); })); c.restore();
}
function hand(c, x, y, d, a, finger) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(d, 1);
  blit(c, layer(finger ? "st-finger" : "st-hand", -30, -27, 38, 28, b => {
    if (!finger) { shape(b, box(-26, -17, 15, 34, 5), "#ffc95c", INK, 4.5); shape(b, box(-14, -23, 42, 46, 17), "#fff1d6", INK, 5); }
    for (const v of [-13, 1, 15]) shape(b, box(4, v - 8, 30, 14, 7), "#fff1d6", INK, 4);
  })); c.restore();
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
/** Bildschirmgesicht, klar getrennte Mienen: Tor (Sterne), Landung (schwindlig), ups, schweben, zurückstecken (Zunge),
 *  Alarm (schielt frech), Staub entdeckt (große Augen), wischen (zufrieden), Ruhe (schaut dem Ball nach) */
function gesicht(c, s, z, t) {
  const g = s.goalT, y = -270, col = g < JUBEL ? `rgb(${TEAM[s.goalI]})` : z.on ? "#ffa6e0" : z.warn > 0 ? "#ffb52e" : "#7ff0e2", b = s.view && s.view.ball || s.st && s.st.b, nacht = "#0f2445";
  const strich = (w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach(q => q()); c.stroke(); }, L = (x0, y0, x1, y1) => () => { c.moveTo(x0, y0); c.lineTo(x1, y1); }, B = (x0, y0, mx, my, x1, y1) => () => { c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); };
  const kreis = (x, yy, r, f = col) => { c.fillStyle = f; c.beginPath(); c.arc(x, yy, r, 0, TAU); c.fill(); };
  c.save(); c.fillStyle = c.strokeStyle = col; c.lineCap = c.lineJoin = "round";
  if (g < JUBEL) { const h = 1 + Math.sin(g * 9) * 0.1; for (const d of [-1, 1]) { c.beginPath(); star(d * 46, y - 6, 28 * h, 13 * h)(c); c.fill(); } c.beginPath(); c.moveTo(-28, y + 18); c.quadraticCurveTo(0, y + 64, 28, y + 18); c.closePath(); c.fill(); }
  else if (z.land < 1) { strich(9, ...[-1, 1].flatMap(d => [L(d * 62, y - 24, d * 36, y - 8), L(d * 36, y - 8, d * 62, y + 8)])); c.beginPath(); for (let x = -22; x <= 22; x += 4) c.lineTo(x, y + 27 + Math.sin(x * 0.42) * 5); c.lineWidth = 8; c.stroke(); }
  else if (z.on && z.u < 0.75) { for (const d of [-1, 1]) { kreis(d * 46, y - 6, 27); kreis(d * 46, y - 6, 9, nacht); } kreis(0, y + 28, 12); kreis(0, y + 28, 5, nacht); }
  else if (z.on && z.rest < 0.75) { strich(9, B(-66, y - 4, -46, y - 26, -26, y - 4)); kreis(46, y - 6, 23); kreis(55, y - 3, 10, nacht); strich(7, B(-24, y + 22, 0, y + 32, 26, y + 20)); c.fillStyle = "#ff5f7e"; c.beginPath(); box(2, y + 24, 18, 20, 8)(c); c.fill(); }
  else if (z.on) { for (const d of [-1, 1]) { kreis(d * 46, y - 8, 24); kreis(d * 46 + Math.cos(t * 2) * 8, y - 8 + Math.sin(t * 2) * 8, 10, nacht); } c.fillStyle = col; c.beginPath(); c.moveTo(-26, y + 18); c.lineTo(26, y + 18); c.quadraticCurveTo(22, y + 46, 0, y + 46); c.quadraticCurveTo(-22, y + 46, -26, y + 18); c.fill(); }
  else if (z.warn > 0) { for (const d of [-1, 1]) { c.fillStyle = col; c.beginPath(); box(d * 44 - 14, y - 24, 40, 38, 14)(c); c.fill(); kreis(d * 44 + 16, y - 1, 10, nacht); } strich(8, L(-66, y - 40, -22, y - 32), L(34, y - 34, 76, y - 42)); strich(8, B(-16, y + 26, 24, y + 42, 48, y + 16)); }
  else if (z.vor > 0 && z.vor < 0.36) { for (const d of [-1, 1]) { kreis(d * 44 + 6, y - 8, 25); kreis(d * 44 + 16, y - 1, 11, nacht); kreis(d * 44 + 10, y - 14, 4, "#fff"); } kreis(8, y + 28, 8); }
  else if (z.vor > 0) { strich(10, B(-64, y, -44, y - 28, -24, y), B(24, y, 44, y - 28, 64, y)); strich(8, B(-22, y + 20, 0, y + 40, 22, y + 20)); }
  else { const zu = !s.calm && t % 4.3 < 0.14, dx = b ? clamp((b.x - RX()) / 700, -1, 1) * 15 : 0, dyy = b ? clamp((b.y - 60) / 500, -1, 1) * 9 : 0; for (const d of [-1, 1]) { c.fillStyle = col; c.beginPath(); box(d * 42 - 15 + dx, zu ? y - 6 : y - 28 + dyy, 30, zu ? 8 : 42, zu ? 4 : 14)(c); c.fill(); if (!zu) kreis(d * 42 + 5 + dx, y - 18 + dyy, 5.5, "#e9fffb"); } strich(8, B(-16 + dx, y + 24, dx, y + 38, 16 + dx, y + 24)); }
  c.restore();
}
// ---------- Staubsauger wie ein Haustier ----------
const VX = () => M - 664;
/** Schwebt am höchsten und legt sich dabei auf den Rücken */
const saugerLage = (z, t) => [VX() + 6 * z.k + 6 * Math.sin(t) * z.k, 262 - z.k * (164 + Math.sin(t * 1.5) * 10), (0.6 + Math.sin(t * 0.9) * 0.3) * z.k];
function sauger(c, z, t) {
  const [x, y, r] = saugerLage(z, t); schatten(c, VX(), 62, z.k);
  c.save(); c.translate(x, y); c.rotate(r);
  blit(c, layer("st-sauger", -80, -66, 80, 56, b => {
    schlauch(b, q => { q.moveTo(-46, 6); q.bezierCurveTo(-78, 4, -72, -34, -56, -38); }, "#c8317f", 6); shape(b, box(-62, -58, 20, 18, 5), "#ff5fb4", INK, 4);
    for (const d of [-30, 28]) shape(b, ell(d, 34, 14), "#17384e", INK, 5); shape(b, q => { q.moveTo(-54, 30); q.quadraticCurveTo(-62, -42, 0, -44); q.quadraticCurveTo(62, -42, 54, 30); q.quadraticCurveTo(0, 42, -54, 30); q.closePath(); }, linX(b, -56, 56, [[0, "#e49a2f"], [0.5, "#ffcf5e"], [1, "#fff0b0"]]), INK, 5.5);
    shape(b, box(-52, 12, 104, 12, 5), "#ee4f9f", INK, 4); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.ellipse(-26, -22, 14, 6, -0.6, 0, TAU); b.fill();
    for (const d of [2, 34]) { shape(b, ell(d, -12, 14), "#fff", INK, 4); }
  }));
  const zu = t % 3.7 < 0.13 && !z.on; c.fillStyle = INK; for (const d of [2, 34]) { c.beginPath(); if (zu) c.ellipse(d, -12, 10, 2, 0, 0, TAU); else c.arc(d + (z.on ? Math.cos(t * 3) * 4 : 4), -12 + (z.on ? Math.sin(t * 3) * 4 : 0), z.on ? 4.5 : 7, 0, TAU); c.fill(); }
  c.restore();
}
function rohr(c, h, z, t, hoch) {
  const [x, y, r] = saugerLage(z, t), k = Math.max(z.k, hoch), a = mix(0.42, hoch ? 3.2 + Math.sin(t * 9) * 0.25 : -0.75 + Math.sin(t * 1.3) * 0.2, k), L = 92, fx = h[0] - Math.sin(a) * L * 0.6, fy = Math.min(h[1] + Math.cos(a) * L, RY - 8), px = x + Math.cos(r) * 50, py = y + Math.sin(r) * 50 - 2;
  schlauch(c, q => { q.moveTo(px, py); q.bezierCurveTo(px + 34, py - 28 + 60 * z.k, h[0] + 26, h[1] + 74 - 40 * (1 - k), h[0] + 3, h[1] + 12); }, "#7bd8d0", 9);
  schlauch(c, q => { q.moveTo(h[0], h[1]); q.lineTo(fx, fy); }, "#eaf6f2", 8);
  c.save(); c.translate(fx, fy); c.rotate(hoch ? Math.PI - 0.1 : 0.7 * k); shape(c, box(-32, -6, 56, 16, 7), "#ee4f9f", INK, 4.5); c.restore();
}

// ---------- Raumfähre, Putzeimer ----------
function faehre(c, z, t, s) {
  const k = z.k, x = M + 512 - 26 * k, y = 300 - k * (78 + Math.sin(t * 1.2) * 10), r = (0.13 + Math.sin(t * 0.9) * 0.04) * k;
  schatten(c, x, 178, k);
  if (k > 0) schlauch(c, q => { q.moveTo(x + 40, FT - 30); q.bezierCurveTo(x + 120, 280, x - 10 + Math.sin(t * 2) * 14, 276, x + 60, y - 34); }, "#ffc95c", 6);
  c.save(); c.translate(x, y); c.rotate(r);
  blit(c, layer("st-faehre", -210, -262, 220, 12, b => {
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
  if (s.goalT < JUBEL) { c.fillStyle = `rgba(${TEAM[s.goalI]},${(0.6 + 0.4 * Math.sin(s.goalT * 8)) * (1 - s.goalT / JUBEL)})`; for (const d of [-8, 76]) { c.beginPath(); c.arc(d, -122, 12, 0, TAU); c.fill(); } }
  c.restore();
}
const ente = () => layer("st-ente", -30, -34, 34, 24, b => { shape(b, q => { q.moveTo(-26, -4); q.quadraticCurveTo(-18, -2, -10, -6); q.lineTo(16, -4); q.quadraticCurveTo(26, 18, 0, 19); q.quadraticCurveTo(-26, 18, -26, -4); q.closePath(); }, "#ffd93b", INK, 4); shape(b, ell(8, -15, 14), "#ffe45c", INK, 4); shape(b, poly([[20, -17], [32, -11], [19, -8]]), "#ff8a2e", INK, 3); b.fillStyle = INK; b.beginPath(); b.arc(11, -18, 3, 0, TAU); b.fill(); });
/** Schwebender Tropfen: Ebene in Größe R, wabert durch Dehnen und Drehen; k = Einblenden */
function kugel(c, x, y, R, k, t, col) {
  const l = layer("st-tropfen" + col + R, -R - 4, -R - 4, R + 4, R + 4, b => shape(b, q => { for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, d = R * (1 + 0.05 * Math.sin(a * 3)); q[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d); } q.closePath(); }, col, INK, 4)), w = Math.sin(t * 3) * 0.07;
  c.save(); c.translate(x, y); c.rotate(t * 0.5); c.scale(k * (1 + w), k * (1 - w)); blit(c, l); c.restore();
}
const glanz = (c, x, y, R) => { c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = Math.max(3, R * 0.13); c.lineCap = "round"; c.beginPath(); c.arc(x, y, R * 0.7, -2.7, -1.9); c.stroke(); };
/** Putzeimer: das Wasser schwebt als wabernde Kugel heraus, die Ente reist darin mit */
function eimer(c, z, t, s) {
  const f = flach(s), g = s.goalT, hops = g < 2.4 ? Math.abs(Math.sin(g * 5.2)) * mix(74, 34, f) * (1 - g / 2.4) : 0, k = z.k, x0 = M + 206, x = x0 + 88 * k, y = 306 - mix(30, 10, f) * k + Math.sin(t * 1.6) * 6 * k, r = (0.75 + Math.sin(t * 1.3) * 0.14) * k;
  schatten(c, x, 48, k);
  if (k < 0.15) { c.save(); c.translate(x + 2, 236 + Math.sin(t * 2) * 2 - hops); c.rotate(Math.sin(t * 1.7) * 0.08 - hops * 0.006); blit(c, ente()); c.restore(); }
  c.save(); c.translate(x, y); c.rotate(r); blit(c, layer("st-eimer", -56, -92, 56, 10, b => {
    b.strokeStyle = INK; b.lineWidth = 9; b.beginPath(); b.arc(0, -56, 43, Math.PI * 1.06, -Math.PI * 0.06, true); b.stroke(); b.strokeStyle = "#a9d3cf"; b.lineWidth = 3.5; b.stroke();
    shape(b, poly([[-44, -58], [44, -58], [33, 0], [-33, 0]]), linX(b, -44, 44, [[0, "#ffd58a"], [0.3, "#49c0ba"], [1, "#1f8a90"]]), INK, 5); shape(b, box(-50, -66, 100, 13, 6), "#7bd8d0", INK, 4.5); b.fillStyle = "rgba(255,255,255,.4)"; b.fillRect(-26, -48, 8, 38);
  })); if (k < 0.15) for (const [dx, q] of [[-34, 11], [-18, 14], [22, 12], [38, 9]]) shape(c, ell(dx, -68, q), "#f2fffd", INK, 3.5); c.restore();
  if (k < 0.15) return;
  const bx = x0 + 8 * k, by = 236 - mix(92, 44, f) * k + Math.sin(t * 1.4) * mix(9, 4, f), gr = mix(1, 0.84, f), R = 48 * gr * smooth(k * 1.1);
  kugel(c, bx, by, 48, R / 48, t, "rgba(92,214,232,.7)"); c.save(); c.translate(bx + 2, by + 6); c.rotate(t * 0.7); c.scale(gr, gr); blit(c, ente()); c.restore(); glanz(c, bx, by, R);
  for (const [i, q] of [[0, 9], [2, 12]]) { const a = t * 0.8 + i * 2.1; shape(c, ell(bx + Math.cos(a) * (R + 22), by + 8 * f + Math.sin(a) * (R + 14) * mix(1, 0.6, f), q), "rgba(150,236,244,.85)", INK, 3.5); }
}

// ---------- Hangarwände: je Seite Lampe und zwei Dinge, die auf ihre eigene Art schweben ----------
const WX = 812;                                          // Mitte der sichtbaren Wand neben dem Torrahmen
function waende(c, z, t, s) {
  // Schnelle Grafik: In der Ruhe steht alles still, eine Ebene je Seite genügt
  if (s.lite && !z.k && !z.warn) { for (const d of [-1, 1]) blit(c, layer("st-wand" + d, M + d * WX - 100, TOP - 40, M + d * WX + 100, 214, b => wandDinge(b, RUHE, 1, { calm: true, lite: true, y0: TOP - 40 }))); return; }
  wandDinge(c, z, t, s);
}
function wandDinge(c, z, t, s) {
  const k = z.k, w = blink(z, s.calm), oben = Math.max(s.y0, TOP - 40);
  for (const d of [-1, 1]) { // Hängelampe: Kabel straff, ohne Schwerkraft schlaff und wellig
    const x = M + d * WX, u = x + d * -10 * k + Math.sin(t * 1.1 + d) * (3 + 7 * k), y = mix(-14, clamp(sicht(s) + 36, -88, -14), k) + Math.sin(t * 1.3 + d) * 8 * k, r = Math.sin(t * 1.1 + d) * 0.03 + d * (0.75 + Math.sin(t * 0.8) * 0.2) * k, ax = u + Math.sin(r) * 30, ay = y - Math.cos(r) * 30;
    schlauch(c, q => { q.moveTo(x, oben); const m = (oben + ay) / 2; q.bezierCurveTo(x + 62 * k, oben + 30 * k, x - 66 * k, m, (x + ax) / 2, m + 12 * k); q.bezierCurveTo(x + 56 * k, m + 30 * k, ax + d * 30 * k, ay - 26 * k, ax, ay); }, "#7bd8d0", 5);
    if (!s.lite) schein(c, u, y + 24, 120, z.warn > 0 ? ALARM : GOLD, z.warn > 0 ? 0.3 + 0.6 * w : 0.45);
    c.save(); c.translate(u, y); c.rotate(r); shape(c, ell(0, 22, 19), z.warn > 0 ? "#ffb14a" : "#fff3b8", INK, 4); blit(c, layer("st-lampe", -58, -38, 58, 32, b => { shape(b, box(-10, -34, 20, 16, 5), "#ffc95c", INK, 4); shape(b, q => { q.moveTo(-18, -20); q.lineTo(18, -20); q.quadraticCurveTo(46, -10, 52, 24); q.lineTo(-52, 24); q.quadraticCurveTo(-46, -10, -18, -20); q.closePath(); }, linX(b, -52, 52, [[0, "#ff83bd"], [0.5, "#ee4f9f"], [1, "#b52a78"]]), INK, 5); b.fillStyle = "rgba(255,255,255,.5)"; b.beginPath(); b.ellipse(-24, 0, 5, 14, 0.5, 0, TAU); b.fill(); })); c.restore();
  }
  zahnpasta(c, M - WX, z, t); tee(c, M + WX, z, t); leine(c, z, t);
}
/** Zahnpasta: steht auf dem Brett; ohne Schwerkraft kriecht eine Pastaschlange heraus */
function zahnpasta(c, x, z, t) {
  const k = z.k, y = 118 + 40 * k + Math.sin(t * 1.2) * 7 * k, r = (-0.3 + Math.sin(t * 0.9) * 0.1) * k, nx = x + 2 + Math.sin(r) * 62, ny = y - Math.cos(r) * 62;
  if (k > 0.05) { const P = []; for (let i = 0; i <= 12; i++) { const q = i / 12 * smooth(k * 1.1); P.push([nx - 6 + Math.sin(q * 9 - t * 2.2) * 26 * Math.min(1, q * 3) - q * 8, ny - q * 96]); } const bahn = q => P.forEach(([u, v], i) => (i ? q.lineTo(u, v) : q.moveTo(u, v))); schlauch(c, bahn, "#fffaf4", 21); c.lineWidth = 6; c.strokeStyle = "#ff5fb4"; c.stroke(); const [hx, hy] = P[12]; shape(c, ell(hx, hy, 17, 15), "#fffaf4", INK, 4); c.fillStyle = INK; for (const d of [-6, 6]) { c.beginPath(); c.arc(hx + d, hy - 3, 3.2, 0, TAU); c.fill(); } c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(hx, hy + 2, 4.5, 0.2, 2.9); c.stroke(); }
  c.save(); c.translate(x, y); c.rotate(r); blit(c, layer("st-pasta", -48, -70, 48, 64, b => {
    shape(b, box(-13, -62, 26, 22, 5), "#fff1d6", INK, 4.5); shape(b, q => { q.moveTo(-17, -42); q.lineTo(17, -42); q.quadraticCurveTo(38, -34, 40, 46); q.lineTo(-40, 46); q.quadraticCurveTo(-38, -34, -17, -42); q.closePath(); }, linX(b, -40, 40, [[0, "#8ff2e8"], [0.4, "#4fd0c8"], [1, "#2590a0"]]), INK, 5); shape(b, box(-43, 42, 86, 14, 4), "#fff1d6", INK, 4.5);
    shape(b, q => { q.moveTo(-15, -14); q.quadraticCurveTo(0, -24, 15, -14); q.quadraticCurveTo(22, 4, 10, 26); q.quadraticCurveTo(5, 26, 2, 12); q.lineTo(-2, 12); q.quadraticCurveTo(-5, 26, -10, 26); q.quadraticCurveTo(-22, 4, -15, -14); q.closePath(); }, "#fff", INK, 4); b.fillStyle = INK; for (const d of [-6, 6]) { b.beginPath(); b.arc(d, -4, 2.8, 0, TAU); b.fill(); }
  })); c.restore();
}
/** Teetasse: der Tee steigt als Kugeln heraus */
function tee(c, x, z, t) {
  const k = z.k, y = 178 - 26 * k + Math.sin(t * 1.5) * 7 * k, r = (-0.55 + Math.sin(t * 0.8) * 0.15) * k;
  if (k < 0.1 && !z.warn) { c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); for (const d of [-10, 10]) { c.moveTo(x + d, 138); c.quadraticCurveTo(x + d + 9 * Math.sin(t * 1.6 + d), 126, x + d, 112); } c.stroke(); }
  c.save(); c.translate(x, y); c.rotate(r); blit(c, layer("st-tasse", -40, -40, 62, 40, b => { shape(b, ell(32, 0, 17), null, INK, 15); shape(b, ell(32, 0, 17), null, "#ffc95c", 7); shape(b, box(-32, -30, 64, 60, 12), "#ffd46e", INK, 5); shape(b, ell(0, -27, 29, 7), "#a4511f", INK, 4); b.fillStyle = "#ee4f9f"; b.beginPath(); star(0, 6, 16, 7.5)(b); b.fill(); })); c.restore();
  if (k > 0.1) for (const [dx, h, q, v] of [[-54, 6, 15, 1.3], [-50, 44, 9, 1.7]]) { const u = x + dx * k + Math.sin(t * v) * 5, o = y - h * k + Math.cos(t * v) * 7; kugel(c, u, o, q, k, t * 1.2 + dx, "#d97b2c"); glanz(c, u, o, q * k); }
}
/** Sockenleine: hängt durch; ohne Schwerkraft wölbt sie sich nach oben und die Socken stehen Kopf */
function leine(c, z, t) {
  const k = z.k, x0 = M + WX - 60, x1 = M + WX + 62, y0 = 66, d = mix(16, -12, k) + Math.sin(t * 1.4) * 5 * k, py = q => y0 + 4 * q * (1 - q) * d;
  schlauch(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2, y0 + 2 * d, x1, y0); }, "#fff1d6", 3); for (const x of [x0, x1]) shape(c, ell(x, y0, 8), "#ffc95c", INK, 4);
  [["#ff6fb4", "#fff1d6"], ["#ffd046", "#ee4f9f"], ["#fff1d6", "#49c0ba"]].forEach(([a, b2], i) => { const q = 0.16 + i * 0.32, l = layer("st-socke" + i, -18, -8, 36, 66, b => { shape(b, q2 => { q2.moveTo(-13, 0); q2.lineTo(13, 0); q2.lineTo(13, 32); q2.quadraticCurveTo(32, 38, 31, 50); q2.quadraticCurveTo(28, 60, 14, 59); q2.lineTo(-2, 56); q2.quadraticCurveTo(-15, 50, -13, 34); q2.closePath(); }, a, INK, 4.5); b.fillStyle = b2; b.fillRect(-10.5, 8, 21, 7); b.fillRect(-10.5, 21, 21, 7); b.beginPath(); b.ellipse(23, 48, 6, 8, 0, 0, TAU); b.fill(); }); c.save(); c.translate(mix(x0, x1, q), py(q)); c.rotate(Math.sin(t * 1.3 + i) * 0.05 + ((i - 1) * -0.75 + (i === 1 ? 0.35 : 0) + Math.sin(t * 1.6 + i * 2) * 0.22) * k); blit(c, l); c.restore(); });
}

// ---------- Hindernisse ----------
/** Frachtkiste: knallgelb mit weißem Rand wie die Spieler. Gestrichelte Linie = Platz, an den sie zurückfällt */
function kiste(c, o, q, el, s) {
  const n = s && s.st ? s.st.obs.find(x => x.t === "null") : KN; if (!n) return;
  const z = nullAt(n, el), a = kisteAt(o, z, el), h = o.h, w = o.w, k = z.k;
  c.fillStyle = `rgba(2,16,32,${0.45 - 0.12 * k})`; c.beginPath(); c.ellipse(o.cx, G + 2, w * (0.62 - 0.1 * k), 8, 0, 0, TAU); c.fill();
  if (k > 0.05) { c.setLineDash([9, 10]); c.strokeStyle = `rgba(255,232,150,${0.8 * k})`; c.lineWidth = 3.5; c.strokeRect(o.cx - w / 2, o.cy, w, h); c.setLineDash([]); }
  c.save(); if (!o.fest && k === 0) c.globalAlpha = 0.72;
  c.translate(o.cx, a.y + h / 2); c.rotate(a.rot); blit(c, layer("st-kiste" + w, -w / 2 - 12, -h / 2 - 12, w / 2 + 12, h / 2 + 12, b => {
    shape(b, box(-w / 2, -h / 2, w, h, 9), "#fff", "#fff", 13); shape(b, box(-w / 2, -h / 2, w, h, 9), lin(b, -h / 2, h / 2, [[0, "#ffe37a"], [1, "#ffb63c"]]), INK, 5);
    b.fillStyle = "#e58a26"; for (const v of [-0.17, 0.17]) b.fillRect(-w / 2 + 4, h * v - 2, w - 8, 4); for (const d of [-1, 1]) shape(b, box(d * (w / 2 - 17) - 7, -h / 2, 14, h, 3), "#4fd0c8", INK, 3.5); shape(b, ell(0, 0, 22), "#fff1d6", INK, 4); b.fillStyle = "rgba(255,255,255,.6)"; b.fillRect(-w / 2 + 6, -h / 2 + 4, w - 12, 4);
  })); shape(c, pfeil(15, z.on ? -1 : 1), z.on ? "#ff5fb4" : z.warn > 0 ? "#ff7a1e" : "#1f8a90", null); c.restore();
}
let KN = null;                                             // Skizze: render.js gibt den Spielstand nicht an obs weiter (merkt mid)
/** Putzdrohne: runder Bumper, hell mit weißem Rand, damit sie vor Wand und Muster steht; ploppt und lacht beim Treffer */
function putzdrohne(c, o, q, t, s) {
  const hit = clamp(1 - (t - (o.hitT ?? -9)) / 0.35, 0, 1), k = o.r / 38 * (1 + hit * 0.16), calm = s && s.calm; c.save(); c.translate(q.x, q.y); c.scale(k, k);
  c.save(); c.rotate(calm ? 0 : t * 1.4); blit(c, layer("st-buerste", -52, -52, 52, 52, b => { b.fillStyle = "#fff"; b.beginPath(); b.arc(0, 0, 49, 0, TAU); b.fill(); for (let i = 0; i < 12; i++) { b.save(); b.rotate(i / 12 * TAU); shape(b, box(26, -8, 18, 16, 5), i % 2 ? "#ff5fb4" : "#ffd046", INK, 4); b.restore(); } })); c.restore();
  blit(c, layer("st-drohne", -38, -38, 38, 38, b => { shape(b, ell(0, 0, 32), lin(b, -32, 32, [[0, "#d8fff8"], [1, "#4fd0c8"]]), INK, 5); shape(b, ell(0, 1, 21), "#1d5f86", INK, 4); b.fillStyle = "#fff"; b.beginPath(); b.ellipse(-16, -20, 8, 4, -0.7, 0, TAU); b.fill(); }));
  if (hit > 0) { c.lineWidth = 5; c.lineCap = "round"; c.strokeStyle = "#ffe45c"; c.beginPath(); for (const d of [-8, 8]) { c.moveTo(d - 5, -2); c.lineTo(d, -8); c.lineTo(d + 5, -2); } c.moveTo(-9, 6); c.quadraticCurveTo(0, 15, 9, 6); c.stroke(); }
  else { c.rotate(calm ? 0 : t * -0.7); c.fillStyle = "#ffd046"; c.beginPath(); star(0, 1, 17, 8)(c); c.fill(); } c.restore();
}

// ---------- Szenen fürs Skizzenlabor ----------
const schwebe = { a: { x: 520, y: 430, onG: false }, b: { x: 1290, y: 360, onG: false }, ball: { x: 905, y: 400, vx: 260, vy: -40 } };
export const szenen = {
  ruhe: { t: 2.6 },
  staub: { t: 4.5 },
  ansage: { t: 6.18 },
  griff: { t: 7.1 },
  aktion: { t: 9.8, ...schwebe },
  ups: { t: 8.1, ...schwebe },
  ende: { t: 10.75, ...schwebe },
  landung: { t: 11.35 },
  tor: { t: 1.6, tor: 0, vor: 40, ball: { x: 1690, y: 560, vx: 0, vy: 0 } },
  layout2: { t: 2.6, layout: 1 },
  "layout2-aktion": { t: 9.8, layout: 1, ...schwebe },
  layout3: { t: 2.0, layout: 2 },
  "layout3-aktion": { t: 5.9, layout: 2, ...schwebe },
  schnell: { t: 9.8, grafik: "low", ...schwebe },
  "schnell-ruhe": { t: 2.6, grafik: "low" },
  "klein-ruhe": { t: 2.6 },
  "klein-staub": { t: 4.9 },
  "klein-ansage": { t: 7.1 },
  "klein-aktion": { t: 9.8, ...schwebe },
  "klein-tor": { t: 1.6, tor: 1, vor: 40, ball: { x: 150, y: 560, vx: 0, vy: 0 } },
  lauf: { t: 3.6, lauf: true, vor: 10, folge: [16, 32], a: { x: 600 }, b: { x: 1180 }, ball: { x: 860, y: 520, vx: 160, vy: 0 } },
  lauf2: { t: 7.3, lauf: true, layout: 1, vor: 10, folge: [16, 20], a: { x: 600 }, b: { x: 1180 }, ball: { x: 860, y: 520, vx: 160, vy: 0 } },
};
