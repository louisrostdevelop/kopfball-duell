// Power-ups im Spiel: Lebenszyklus der Sticker (Ankündigung, Erscheinen, Ablauf, Zerplatzen), Einsammeln (Zacken-Knall,
// Gegenstand fliegt zum Ziel, Banner, Rand), sichtbare Wirkungen am Spieler und auf dem Feld, Abzeichen über dem Kopf.
// Schauraum: tools/powerups/schauraum.html. Liest den Spielzustand nur. Eigene Teilchen (gedeckelt) und kurze Abläufe
// liegen hier, das Aussehen in powerup-art.js (Sticker) und powerup-wirkung.js (Wirkungen); render.js ruft die Ebenen
// in der richtigen Reihenfolge auf.
import { W, G, GOAL_W, HR, BAR_T, POWERUPS } from "../../content/config.js";
import { barY, pr, shoeGeo } from "../../core/physics.js";
import { PU } from "../../core/sim/tuning.js";
import { displayFont, t as trn } from "../../content/i18n.js";
import { drawHead } from "./art.js";
import { FAM_HI, dingBild, drawBadge, drawDing, drawKnall, drawOrb, endPulse, famCol, famOf, hexA, reducedMotion, star, starPath } from "./powerup-art.js";
import * as WK from "./powerup-wirkung.js";
import { INK, TAU, circ } from "./paint.js";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOut = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const elastic = k => { k = clamp(k, 0, 1); return k === 0 || k === 1 ? k : Math.pow(2, -9 * k) * Math.sin((k * 10 - 0.75) * TAU / 3) + 1; };
const spring = (k, f = 9, d = 5) => 1 - Math.exp(-d * k) * Math.cos(f * k);
/** Ein- und Ausblenden einer Wirkung mit Restzeit v und Dauer d */
const fade = (v, d, kin = 4, kout = 4) => clamp(Math.min((d - v) * kin, v * kout), 0, 1);

/** Radius des Stickers (nur Bild; der Einsammel-Abstand steht in core/sim/powerups.js) */
const ORB_R = 38;
/** Halbe Größe der Abzeichen über dem Kopf */
const BADGE_R = 28;
/** Halbe Größe des fliegenden Gegenstands */
const DING_R = 27;
const BANNER_DUR = 1.6;

// ---------- Reduzierte Bewegung, Qualität ----------
export { reducedMotion };
let hi = true;
export function setPuQuality(q) { hi = q === "high"; }
/** Uhr der Wirkungen: steht bei weniger Bewegung */
const ruhe = t => (reducedMotion() ? 0.35 : t);
const nk = k => Math.max(1, Math.round(k * (hi ? 1 : 0.5) * (reducedMotion() ? 0.5 : 1)));

// ---------- Teilchen (eigener Topf, gedeckelt) ----------
const pp = [];
let dtNow = 1 / 60, T = 0;
function P(o) {
  const cap = Math.round((hi ? 260 : 120) * (reducedMotion() ? 0.6 : 1));
  while (pp.length >= cap) pp.shift();
  const life = o.life ?? 0.5;
  pp.push({ vx: 0, vy: 0, g: 0, drag: 0, rot: 0, vr: 0, size: 4, a: 1, col: "#fff", ...o, life, max: life });
}
/** Teilchen je Sekunde → Anzahl in diesem Bild */
function rate(n) { const x = n * dtNow * (hi ? 1 : 0.5) * (reducedMotion() ? 0.5 : 1); return Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); }

/** Teilchen zeichnen: runde Teilchen direkt an ihrer Stelle, gedrehte über die Grundmatrix (kein save/restore je Teilchen) */
function drawPP(c, add) {
  const ga = c.globalAlpha;
  let base = null;
  for (const p of pp) {
    if (!!p.add !== add) continue;
    const k = p.life / p.max;
    c.globalAlpha = ga * clamp(k * 1.4, 0, 1) * p.a;
    switch (p.type) {
      case "spark": circ(c, p.x, p.y, p.size * (0.5 + k * 0.5)); c.fillStyle = p.col; c.fill(); continue;
      case "ring": circ(c, p.x, p.y, p.size + (1 - k) * p.grow); c.lineWidth = Math.max(0.5, p.w * k); c.strokeStyle = p.col; c.stroke(); continue;
      case "smoke": circ(c, p.x, p.y, p.size * (1.6 - k * 0.6)); c.fillStyle = p.col; c.fill(); continue;
      case "star": star(c, p.x, p.y, p.size, p.col, p.rot); continue;
      case "pix": c.fillStyle = p.col; c.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); continue;
    }
    if (!base) base = c.getTransform();
    c.setTransform(base); c.translate(p.x, p.y); c.rotate(p.rot);
    switch (p.type) {
      case "shard": c.beginPath(); c.moveTo(-p.size, -p.size * 0.4); c.lineTo(p.size * 0.9, -p.size * 0.7); c.lineTo(p.size * 0.3, p.size * 0.8); c.closePath(); c.fillStyle = p.col; c.fill(); c.lineWidth = 1.5; c.strokeStyle = "rgba(255,255,255,.9)"; c.stroke(); break;
      case "feather": c.beginPath(); c.ellipse(0, 0, p.size * 0.35, p.size, 0, 0, TAU); c.fillStyle = p.col; c.fill(); c.strokeStyle = "rgba(21,17,46,.5)"; c.lineWidth = 1.5; c.stroke(); break;
      case "leaf": c.beginPath(); c.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, TAU); c.fillStyle = p.col; c.fill(); break;
      case "flame": {
        const s = p.size * (0.4 + k * 0.6);
        c.beginPath(); c.moveTo(0, -s * 1.6); c.quadraticCurveTo(s, -s * 0.2, 0, s); c.quadraticCurveTo(-s, -s * 0.2, 0, -s * 1.6); c.closePath();
        c.fillStyle = k > 0.5 ? "#ffd36b" : p.col; c.fill(); break;
      }
      case "text":
        c.font = `${p.size}px ${displayFont()}`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
        c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(p.text, 0, 0); c.fillStyle = p.col; c.fillText(p.text, 0, 0); break;
    }
  }
  if (base) c.setTransform(base);
  c.globalAlpha = ga;
}

// ---------- kleine Bausteine ----------
function puff(x, y, n, r = 1) {
  for (let i = 0; i < nk(n); i++) { const a = rand(0, TAU); P({ type: "smoke", x, y, vx: Math.cos(a) * 160 * r, vy: Math.sin(a) * 120 * r, drag: 4, life: 0.5, size: rand(10, 18) * r, col: "rgba(255,255,255,.5)" }); }
}
function dust(x, n = 10) {
  for (let i = 0; i < nk(n); i++) P({ type: "smoke", x: x + rand(-30, 30), y: G - 6, vx: rand(-150, 150) * 2, vy: rand(-100, -40), drag: 4, life: 0.5, size: rand(8, 14), col: "rgba(220,230,200,.55)" });
}
function ring(x, y, col, size, grow, w = 4, life = 0.35) { P({ type: "ring", x, y, life, size, grow, col, add: true, w }); }
function shards(x, y, n, col, o = {}) {
  for (let i = 0; i < nk(n); i++) {
    const a = o.up ? rand(-Math.PI * 0.95, -Math.PI * 0.05) : rand(0, TAU), sp = rand(o.sp0 ?? 150, o.sp1 ?? 400);
    P({ type: "shard", x: x + rand(-(o.w || 0), o.w || 0), y: y + rand(-(o.h || 0), o.h || 0), vx: Math.cos(a) * sp + (o.vx || 0), vy: Math.sin(a) * sp - (o.lift ?? 120), g: 1100, rot: rand(0, 6), vr: rand(-12, 12), life: o.life || 0.9, size: rand(o.s0 ?? 5, o.s1 ?? 10), col, ground: true });
  }
}
function sparks(x, y, n, cols, sp = 300, life = 0.35, size = 2.6) {
  for (let i = 0; i < nk(n); i++) { const a = i / nk(n) * TAU + rand(-0.2, 0.2); P({ type: "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 5, life, size, col: cols[i % cols.length], add: true }); }
}
function text(x, y, s, col, size = 22) { P({ type: "text", x, y, vy: -50, life: 0.9, size, text: s, col }); }
// Höhe der Frisur über der Kopfmitte in Kopfradien (Haare, Mütze, Ohren, Sticker-Rand): einmal je Figur gemessen
const hairCache = new Map();
function hairTop(ch) {
  let v = hairCache.get(ch);
  if (v !== undefined) return v;
  v = 1.15;   // Schätzwert ohne Canvas
  try {
    const R = 40, S = 220, cy = S * 0.62, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const x = cv.getContext("2d", { willReadFrequently: true });
    drawHead(x, ch, S / 2, cy, R, { dir: 1, mood: "", t: 0 });
    const d = x.getImageData(0, 0, S, S).data;
    find: for (let y = 0; y < cy; y++) for (let i = 0; i < S; i++) if (d[(y * S + i) * 4 + 3] > 80) { v = Math.max(1, (cy - y) / R); break find; }
  } catch { /* ohne DOM (Tests): Schätzwert */ }
  hairCache.set(ch, v);
  return v;
}
/**
 * Mitte der Abzeichen über dem Spieler: über der höchsten Stelle der Frisur (wächst mit der Kopfgröße, Riesenkopf und Mini),
 * mit Luft für Strecken im Sprung und Federn des Riesenkopfs; Sternchen bei Benommenheit noch etwas höher
 */
const badgeY = p => { const r = pr(p); return p.y + r - (r + r * hairTop(p.ch)) * 1.08 - BADGE_R - 9 - (p.stun > 0 ? 12 : 0) - (iceLeft(p) > 0 ? 8 : 0); };

// ---------- Abläufe: Zacken-Knall, fliegender Gegenstand, Banner, Rand, Erdbeben-Risse, Goldschwall ----------
const anims = [];
let banner = null, tint = null;

/** Alles weg (neues Spiel, Menü) */
export function puClear() { pp.length = 0; anims.length = 0; banner = null; tint = null; endK = 1; for (const m of act) m.clear(); for (const w of wandLicht) w[1] = 0; }

/**
 * Ereignis aus der Spielphysik (effects.js). st: aktueller Zustand (für Positionen). o.tint: Rand in Familienfarbe
 * (nur wenn der eigene menschliche Spieler einsammelt)
 */
export function puEvent(e, st, o = {}) {
  switch (e.t) {
    case "pu": {
      const fam = e.fam || famOf(e.k), col = famCol(fam), hiC = FAM_HI[fam] || "#fff";
      // der Sticker platzt in einer Zackenform auf, dazu Splitter und Funken
      anims.push({ kind: "knall", fam, x: e.x, y: e.y, t: 0, dur: 0.42 });
      shards(e.x, e.y, 6, col, { sp0: 180, sp1: 320, lift: 90, life: 0.6, s0: 5, s1: 9 });
      sparks(e.x, e.y, 12, [hiC, col], 380, 0.35, 3);
      const to = e.to >= 0 ? e.to : e.i;
      anims.push({ kind: "fly", k: e.k, to, x0: e.x, y0: e.y, t: 0, dur: 0.42 });
      banner = { k: e.k, t: -0.3 };   // erscheint, wenn der Gegenstand landet; ein neues ersetzt das alte
      if (o.tint) tint = { col, t: 0 };
      const me = st && st.p[e.i], tp = st && st.p[to];
      if (e.k === "head" || e.k === "mini") anims.push({ kind: "groesse", i: to, gross: e.k === "head", t: -0.3, dur: 1.4 });
      if (e.k === "boot" && me) { const g = shoeGeo(me); puff(g.x, g.y, 8, 0.7); }
      if (e.k === "head" && me) puff(me.x, me.y, 8, 0.9);
      if (e.k === "mini" && tp) puff(tp.x, tp.y, 12, 0.9);
      if (e.k === "super" && me) anims.push({ kind: "gold", i: e.i, t: 0, dur: 0.9 });
      if (e.k === "goal") { const side = 1 - e.i, gx = side ? W - GOAL_W / 2 : GOAL_W / 2; ring(gx, G - 160, "#ff8a4a", 30, 120, 6, 0.45); }
      break;
    }
    case "puGone": {   // Kugel läuft ab: kleines Zerplatzen
      const col = famCol(famOf(e.k)), y = e.y;
      sparks(e.x, y, 8, ["#fff", col], 200, 0.3, 2.2);
      ring(e.x, y, col, ORB_R * 0.7, 40, 3, 0.25);
      shards(e.x, y, 4, hexA(col, 0.6), { sp0: 80, sp1: 160, lift: 60, life: 0.5, s0: 3, s1: 5 });
      break;
    }
    case "wallcrack": if (wandLicht[e.i]) wandLicht[e.i] = [e.y, 1]; sparks(e.x, e.y, 8, ["#c9f2ff", "#fff"], 260, 0.3, 2.4); break;
    case "wallbreak": {
      const d = e.i ? -1 : 1;
      for (let n = 0; n < nk(22); n++) P({ type: "shard", x: e.x + rand(-7, 7), y: rand(G - 230, G - 6), vx: d * rand(80, 460), vy: rand(-500, -200), g: 1100, rot: rand(0, 6), vr: rand(-12, 12), life: 1.1, size: rand(7, 14), col: n % 3 ? "#5fc4ff" : "#2a7fe0", ground: true });
      break;
    }
    case "shield": {   // Schutzblase platzt
      const p = st && st.p[e.i], x = p ? p.x : e.x, y = p ? p.y : e.y, r = p ? pr(p) * 1.55 : 80;
      for (let n = 0, m = nk(22); n < m; n++) { const a = n / m * TAU; P({ type: "star", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, drag: 3, life: 0.6, size: 5, col: n % 3 ? "#ffffff" : "#ffc2f4", vr: 6, add: true }); }
      text(x, y - r - 16, trn("fx.shield"), "#c9f2ff", 26);
      break;
    }
    case "clonehit": ring(e.x, e.y, "#9fe8ff", HR * 0.8, 100, 5); sparks(e.x, e.y, 8, ["#7ef3ff", "#fff"], 220, 0.3); break;
    case "clonebreak":
      for (let n = 0; n < nk(18); n++) P({ type: "pix", x: e.x + rand(-60, 60), y: e.y + rand(-60, 60), vx: rand(-200, 200), vy: rand(-200, 200), life: 0.5, size: rand(4, 8), col: Math.random() < 0.5 ? "#7ef3ff" : "#ff7ae6", add: true });
      break;
    case "portal":
      ring(e.x, e.y, "#ff8a2b", 22, 80, 6, 0.3); ring(e.x2, e.y2, "#3fb8ff", 22, 90, 6, 0.35); sparks(e.x2, e.y2, 10, ["#3fb8ff", "#fff"], 300, 0.3);
      anims.push({ kind: "portalOut", ax: e.x, ay: e.y, bx: e.x2, by: e.y2, t: 0, dur: 0.3 });
      break;
    case "icetap": {
      const p = st && st.p[e.i]; if (p) taps[e.i] = T;
      shards(e.x, e.y, 4, "rgba(200,240,255,.9)", { w: 40, h: 40, sp0: 100, sp1: 220, lift: 160, life: 0.6, s0: 5, s1: 7 });
      break;
    }
    case "icebreak": iceShatter(e.x, e.y); if (e.i === 0 || e.i === 1) broke[e.i] = T; break;
    case "magnet": ring(e.x, e.y, "#5cf0a0", 24, 40, 5, 0.25); break;
    case "quake": {   // Erdbeben: Risse über den Rasen vom Sammler zum Gegner, Staub, Sternchen beim Getroffenen
      const me = st && st.p[e.i], op = st && st.p[1 - e.i];
      anims.push({ kind: "quake", x0: me ? me.x : e.x, x1: e.x, i: op && op.stun > 0 ? 1 - e.i : -1, t: 0, dur: 2.9 });
      dust(e.x, 12);
      if (op && op.stun > 0) for (let n = 0; n < nk(6); n++) P({ type: "star", x: op.x, y: op.y - pr(op), vx: Math.cos(n) * 120, vy: -80 + Math.sin(n) * 40, life: 0.9, size: 9, col: "#ffe14d", vr: 5, drag: 2 });
      break;
    }
    case "jump":   // Doppelsprung mit Flügelschuhen: Federn und ein Ring
      for (let n = 0; n < nk(12); n++) P({ type: "feather", x: e.x + rand(-20, 20), y: e.y, vx: rand(-130, 130), vy: rand(60, 180), g: 160, drag: 2, rot: rand(0, 6), vr: rand(-3, 3), life: 1.2, size: 10, col: "#ffffff" });
      ring(e.x, e.y, FAM_HI.mov, 22, 120, 5);
      break;
    case "piep": text(e.x, e.y, trn("fx.piep"), "#ffc2f4", 20); break;
  }
}
function iceShatter(x, y) {
  for (let n = 0; n < nk(24); n++) { const a = rand(0, TAU); P({ type: "shard", x: x + Math.cos(a) * 46, y: y + Math.sin(a) * 46, vx: Math.cos(a) * rand(200, 500), vy: Math.sin(a) * 300 - 200, g: 1100, rot: rand(0, 6), vr: rand(-12, 12), life: 1.1, size: rand(7, 15), col: n % 3 ? "#9fe0ff" : "#b79cff", ground: true }); }
}
const taps = [-9, -9], broke = [-9, -9];
const wandLicht = [[0, 0], [0, 0]];   // Torwand je Seite: [Höhe des letzten Ballkontakts, Leuchten 1 → 0]

// ---------- Wirkungen verfolgen: seit wann aktiv (federnde Anfänge), Ende mit kleinem Wölkchen ----------
const OWN_B = [["fire", "fireT"], ["boot", "bootT"], ["spin", "spinT"], ["wings", "wingT"], ["head", "bigT"], ["magnet", "magT"], ["bubble", "shieldT"]];
/** Abzeichen eines Spielers: eigene Wirkungen (höchstens 3) und fremde (Mini, Eisblock), [Schlüssel, Restzeit] */
export function puBadges(p) {
  const out = [];
  for (const [k, f] of OWN_B) { let v = p[f] || 0; if (k === "fire" && !(v > 0) && p.fireNext) v = POWERUPS.fire.dur; if (v > 0) out.push([k, v]); }
  if (p.miniT > 0) out.push(["mini", p.miniT]);
  const ice = iceLeft(p); if (ice > 0) out.push(["ice", ice]);
  return out;
}
/** Rest des Eisblocks (nur der Anteil des Power-ups; der Rest des Eis-Supers p.frzS taut nicht ab) */
export const iceLeft = p => (p.iceB && p.frz > 0 ? Math.max(0, p.frz - (p.frzS > 0 ? p.frzS : 0)) : 0);
const act = [new Map(), new Map(), new Map()];   // je Spieler und Feld: Schlüssel → { t0, x, y }
let live = false;
// Spielende: Feldwirkungen und Abzeichen blenden hinter der Ergebnis-Karte sanft aus (die Spielphysik steht dann)
let endK = 1;
/** Deckkraft der Power-up-Darstellung (1, am Spielende gegen 0) */
export const puEndFade = () => endK;

/**
 * Jedes Bild vor dem Zeichnen: Teilchen und Abläufe weiter, Wirkungen verfolgen. dt = 0 hält alles an (Pause, Warten auf
 * die Verbindung, Handy hochkant). replay: Wiederholung (nur zeigen)
 */
export function puTick(dt, st, replay) {
  dtNow = dt; T += dt;
  for (let i = pp.length - 1; i >= 0; i--) {
    const p = pp[i]; p.life -= dt; if (p.life <= 0) { pp.splice(i, 1); continue; }
    p.vy += p.g * dt; if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.ground && p.y > G) { p.y = G; p.vy *= -0.35; p.vx *= 0.7; p.vr *= 0.6; }
  }
  for (let i = anims.length - 1; i >= 0; i--) {
    const a = anims[i]; a.t += dt;
    if (a.kind === "fly" && a.t >= a.dur && !a.landed) { a.landed = true; if (a.tx !== undefined) { ring(a.tx, a.ty, famCol(famOf(a.k)), 18, 44, 6, 0.28); sparks(a.tx, a.ty, 8, ["#fff", FAM_HI[famOf(a.k)]], 220, 0.3, 2.8); } }
    if (a.t > a.dur + (a.kind === "fly" ? 0.05 : 0)) anims.splice(i, 1);
  }
  if (banner) { banner.t += dt; if (banner.t > BANNER_DUR) banner = null; else if (st && st.ph !== "play" && banner.t > 0) banner.t = Math.max(banner.t, BANNER_DUR - 0.25); }
  if (tint && (tint.t += dt) > 0.4) tint = null;
  live = !replay && !!st;
  if (!live || !st.p) return;
  endK = st.ph === "end" ? Math.max(0, endK - dt * 2.5) : 1;
  for (let i = 0; i < 2; i++) {
    const p = st.p[i], m = act[i], now = new Set(puBadges(p).map(([k]) => k));
    // neues Abzeichen springt erst auf, wenn der fliegende Gegenstand am Kopf ankommt
    for (const k of now) if (!m.has(k)) { const f = anims.find(a => a.kind === "fly" && a.to === i && a.k === k && !a.landed); m.set(k, { t0: T + (f ? f.dur - f.t : 0), x: p.x, y: badgeY(p) }); }
    // Ende einer Wirkung: Wölkchen; Eis taut auf (freigehämmert zersprang es schon bei icebreak)
    for (const [k, v] of m) if (!now.has(k)) {
      m.delete(k);
      if (st.ph === "play") { puff(v.x, v.y, 6, 0.55); if (k === "ice" && T - broke[i] > 0.3) iceShatter(p.x, p.y); if (k === "mini" || k === "boot") puff(p.x, p.y + pr(p) * 0.5, 6, 0.6); }
    }
  }
  const f = act[2], b = st.b;
  for (let s = 0; s < 2; s++) {
    const w = wandLicht[s]; w[1] = Math.max(0, w[1] - dt * 3);
    if (st.wall[s] > 0 && b && Math.abs(b.x - wandX(s)) < b.r + 16) wandLicht[s] = [b.y, 1]; const k = "goal" + s; if (st.bigGoal[s] > 0) { if (!f.has(k)) f.set(k, { t0: T }); } else f.delete(k); }
}
/** Sekunden seit Beginn einer Wirkung (Wiederholung: aus der Restzeit v und der Dauer des Power-ups pk) */
function age(i, k, v, pk = k) { const e = live && act[i].get(k); return e ? T - e.t0 : POWERUPS[pk].dur - v; }

// ---------- Sticker in der Luft ----------
/** Sticker: Ankündigung (blasser Umriss wächst, Marke am Boden), Erscheinen mit Überschwingen, Pulsieren am Ende */
export function drawPuOrbs(c, st, t) {
  for (const u of st.pu) {
    const fam = famOf(u.k);
    if (u.t < 0) {
      const k = clamp((u.t + PU.warn) / PU.warn, 0, 1);
      if (k > 0.4) dingBild(u.k, DING_R);
      WK.orbMarke(c, fam, u.x, ORB_R * 0.55 * k, 0.8 * k);
      drawOrb(c, u.k, u.x, u.y, ORB_R, 0, { alpha: 0.4 * Math.min(1, k * 2), s: 0.35 + 0.45 * k });
      if (!reducedMotion() && rate(10)) P({ type: "spark", x: u.x + rand(-20, 20), y: u.y + rand(-20, 20), vy: -30, life: 0.4, size: 2, col: FAM_HI[fam], add: true });
      continue;
    }
    let s = u.t < 0.35 ? elastic(u.t / 0.35) : 1, a = 1;
    const end = PU.life - 2;
    // läuft ab: schrumpft und pulsiert weich, schneller werdend bis 3 Hz (kein hartes Blinken)
    if (u.t > end) { const k = clamp((u.t - end) / 2, 0, 1), q = u.t - end; s *= 1 - 0.25 * k; a = reducedMotion() ? 0.8 + 0.2 * Math.cos(q * TAU) : 0.65 + 0.35 * Math.cos(q * TAU * (1.5 + 0.75 * k)); }
    const y = u.y + Math.sin(u.t * 3) * 10;
    WK.orbMarke(c, fam, u.x, ORB_R * 0.62 * s, a);
    drawOrb(c, u.k, u.x, y, ORB_R, t + u.id * 0.7, { alpha: a, s });
  }
}

// ---------- Feld ----------
// Schwerelos je Arena: draußen lila Himmel mit Sternen, im Innenraum lila Lichtschimmer ohne Sterne, auf dem Mond (dort
// ist der Himmel schon dunkel und voller Sterne) kräftiger getönt und mit Leuchten am Ball, in der Tiefsee Schimmer
const SKY = { backrooms: "in", tiefsee: "in", mond: "space" };
const skyKind = st => SKY[st.arena] || "out";
// Verläufe als 1 px schmale Streifen (einmal gezeichnet, gestreckt): viel billiger als eine Verlaufsfläche je Bild
const STRIPS = {
  skyout: [0, [[0, "#2a0f5e"], [1, "rgba(122,59,208,.35)"]]],
  skyspace: [0, [[0, "#3a1080"], [1, "rgba(150,80,255,.55)"]]],
  skyin: [0, [[0, "rgba(120,60,230,.75)"], [0.55, "rgba(140,80,240,.35)"], [1, "rgba(160,100,255,.18)"]]],
  shaft: [1, [[0, "rgba(210,170,255,0)"], [0.5, "rgba(210,170,255,.5)"], [1, "rgba(210,170,255,0)"]]],
};
const stripCv = {};
function strip(k) {
  if (stripCv[k]) return stripCv[k];
  const [hor, stops] = STRIPS[k], n = 128, cv = document.createElement("canvas");
  cv.width = hor ? n : 1; cv.height = hor ? 1 : n;
  const x = cv.getContext("2d"), g = hor ? x.createLinearGradient(0, 0, n, 0) : x.createLinearGradient(0, 0, 0, n);
  for (const [o, col] of stops) g.addColorStop(o, col);
  x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height);
  return (stripCv[k] = cv);
}
/**
 * Schwerelos über Himmel und Tribüne bis zur hinteren Feldkante ft. v: sichtbarer Bereich in Weltkoordinaten
 * { x0, x1, y0 } (ungekappt, wird ganz gefüllt). Verlauf je Größe zwischengespeichert, Sterne in vier Pfaden.
 */
export function drawPuSky(c, st, t, v, ft) {
  if (!(st.floatT > 0)) return;
  const a = fade(st.floatT, POWERUPS.float.dur, 3, 3) * endK;
  if (a <= 0) return;
  const kind = skyKind(st), top = Math.floor(Math.min(v.y0, ft - 80)) - 4, x0 = v.x0 - 4, x1 = v.x1 + 4, h = ft - top;
  c.save();
  c.globalAlpha = a * (kind === "space" ? 0.72 : kind === "in" ? 0.85 : 0.5);
  c.drawImage(strip("sky" + kind), x0, top, x1 - x0, h);
  if (kind === "in") {
    // drei breite, langsam wandernde Lichtbahnen
    const img = strip("shaft");
    for (let i = 0; i < 3; i++) {
      const bw = 260 + i * 70, bx = x0 + ((i * 0.37 + t * (0.025 + i * 0.008)) % 1.3 - 0.15) * (x1 - x0);
      c.globalAlpha = a * (0.32 + 0.12 * Math.sin(t * 0.9 + i * 2));
      c.drawImage(img, bx, top, bw, h);
    }
  } else {
    // Sterne, in vier Gruppen gleicher Deckkraft (je ein Pfad)
    const n = kind === "space" ? 24 : 40, span = x1 - x0, hh = Math.max(60, ft - top - 80);
    c.fillStyle = "#fff";
    for (let gr = 0; gr < 4; gr++) {
      c.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + gr * 1.3)));
      c.beginPath();
      for (let i = gr; i < n; i += 4) starPath(c, x0 + ((i * 197) % 1000) / 1000 * span, top + 20 + (i * 83) % hh, 2 + (i % 3) * 1.4);
      c.fill();
    }
  }
  c.restore();
}

/**
 * Wen trifft es gerade? Marke am Boden: Zacken in Lila, wenn dem Spieler eine Chaos-Wirkung schadet, sonst eine ruhige
 * Scheibe in der Familienfarbe seiner jüngsten eigenen Wirkung
 */
function marken(c, st, t) {
  for (const p of st.p) {
    const r = pr(p), eis = iceLeft(p) > 0, beben = anims.some(a => a.kind === "quake" && a.i === p.i), hoch = clamp(1 - (G - p.y - r) / 420, 0.35, 1);
    const puls = 1 + 0.04 * Math.sin(ruhe(t) * 5);
    if (eis || beben || p.miniT > 0) { WK.figurMarke(c, p.x, Math.max(r, HR * 0.8) * (eis ? 1.45 : 1), "chaos", true, hoch, puls); continue; }
    const eigen = puBadges(p).map(([k, v]) => [famOf(k), POWERUPS[k].dur - v]).sort((a, b) => a[1] - b[1])[0];
    if (eigen) WK.figurMarke(c, p.x, r, eigen[0], false, hoch, puls);
  }
}
/** Erschrockene Miene: im Eis und kurz nach dem Schrumpfen */
export const puMood = p => (iceLeft(p) > 0 || (p.miniT > 0 && age(p.i, "mini", p.miniT) < 1.6) ? "sad" : "");

/** Beide Öffnungen des Portals bzw. eines verklingenden: fn(x, y, Farbe, Größe, Deckkraft, Richtung, Eingang?) */
function portale(st, fn) {
  for (const a of anims) if (a.kind === "portalOut") { const k = 1 - a.t / a.dur, d = a.bx > a.ax ? 1 : -1; fn(a.ax, a.ay, "#ff8a2b", k, k, d, true); fn(a.bx, a.by, "#3fb8ff", k, k, d, false); }
  const q = st.portal; if (!q) return;
  const a = fade(q.t, POWERUPS.portal.dur, 3, 3), s = 0.4 + 0.6 * a, d = q.i ? -1 : 1;
  fn(q.ax, q.ay, "#ff8a2b", s, a, d, true); fn(q.bx, q.by, "#3fb8ff", s, a, d, false);
}

/** Feld hinter den Spielern: Zacken-Knall, Marken, Zeitblase (Tönung), Erdbeben-Risse, Portale, Doppelgänger */
export function drawPuFieldBack(c, st, t) {
  if (endK <= 0) return;
  const ga = c.globalAlpha; c.globalAlpha = ga * endK;
  lensFill(c, st);
  for (const a of anims) {
    if (a.kind === "quake") WK.bodenriss(c, a.x0, lerp(a.x0, a.x1, clamp(a.t / 0.5, 0.05, 1)), a.t > 2.6 ? Math.max(0, 1 - (a.t - 2.6) * 3.3) : 1);
    else if (a.kind === "knall") drawKnall(c, a.fam, a.x, a.y, 74, reducedMotion() ? 0.8 : 0.35 + 0.65 * easeOut(a.t / 0.16), clamp((a.dur - a.t) / 0.18, 0, 1));
    else if (a.kind === "gold" && st.p[a.i]) { const p = st.p[a.i]; WK.goldkranz(c, p.x, p.y, pr(p), a.t / a.dur, ruhe(t) * 0.8); }
  }
  marken(c, st, t);
  portale(st, (x, y, col, s, a) => WK.portalHinten(c, x, y, col, s, a));
  if (st.clone) for (let i = 0; i < 2; i++) if (st.clone[i] && st.clone[i].t > 0) clone(c, st, i, t);
  if (st.floatT > 0) {
    const a = fade(st.floatT, POWERUPS.float.dur, 3, 3), rt = ruhe(t);
    WK.schwebeteile(c, GOAL_W, W - GOAL_W, hi ? 12 : 8, 250, rt, a);
    for (const p of st.p) { WK.figurMarke(c, p.x, pr(p), "chaos", false, a, 1); WK.auftrieb(c, p.x, pr(p), rt + p.i * 0.17, a); }
    if (st.b) WK.planetenring(c, st.b, false, a);
  }
  c.globalAlpha = ga;
}

/**
 * Feld vor den Spielern: Zeitblase (Bogen), Portalringe (immer sichtbar, auch wenn ein Spieler davor steht), Böen
 * und Blätter, Drall und Ring am Ball, Zug des Magneten
 */
export function drawPuFieldFront(c, st, t) {
  if (endK <= 0) return;
  const ga = c.globalAlpha, rt = ruhe(t); c.globalAlpha = ga * endK;
  lensRim(c, st, rt);
  portale(st, (x, y, col, s, a, d, rein) => WK.portalVorn(c, x, y, col, s, a, rt, d, rein));
  const b = st.b;
  const lahm = b ? lensA(st, b.x < W / 2 ? 0 : 1) : 0; if (lahm > 0) WK.zeitball(c, b, rt, lahm);
  if (st.wind && st.wind.t > 0) wind(c, st, rt);
  if (b && st.floatT > 0) {
    WK.planetenring(c, b, true, fade(st.floatT, POWERUPS.float.dur, 3, 3));
    if (Math.hypot(b.vx || 0, b.vy || 0) > 80 && rate(18)) P({ type: "star", x: b.x - 12, y: b.y + rand(-10, 10), vx: -30, vy: 10, life: 0.9, size: rand(5, 8), col: Math.random() < 0.5 ? "#fff6c8" : "#ffc2f4", vr: 3 });
  }
  if (b && b.spin) WK.drall(c, b, rt);
  if (b) for (const p of st.p) if (p.magT > 0) {
    // Ball am Schuh oder in Reichweite: der Zug wird sichtbar
    const g = shoeGeo(p), x = g.x + g.ux * g.hl, y = g.y + g.uy * g.hl, a = b.stick ? (b.stick.i === p.i ? 1 : 0) : clamp((190 - Math.hypot(b.x - x, b.y - y)) / 60, 0, 1);
    if (a > 0) WK.magnetZug(c, x, y, b, rt, a);
  }
  c.globalAlpha = ga;
}
/** Wohin fliegt der Gegenstand? Zur Figur, zum Ball oder zum Tor, je nachdem, was das Power-up verändert */
function flugziel(st, k, to) {
  const p = st.p[to];
  switch (k) {
    case "wall": case "clone": return [wandX(to), G - 90];
    case "goal": return [to ? W - GOAL_W / 2 : GOAL_W / 2, barY(st, to) - 40];
    case "time": return [lensCx(to), G - LENS_RY];
    case "float": case "wind": return [st.b.x, st.b.y];
    case "portal": if (st.portal) return [st.portal.ax, st.portal.ay]; break;
    case "quake": return [p.x, G - 10];
  }
  return [p.x, badgeY(p)];
}
const flugbahn = (a, u) => [lerp(a.x0, a.tx, u), lerp(a.y0, a.ty, u) - Math.sin(u * Math.PI) * 90];
/** Spur hinter dem fliegenden Gegenstand: Schweif in Familienfarbe vom Fundort bis zum Ziel */
function spur(c, a, u) {
  const F = famOf(a.k), p = Array.from({ length: 9 }, (_, i) => flugbahn(a, u * i / 8)), links = [], rechts = [];
  p.forEach(([x, y], i) => { const [q, w] = p[Math.max(0, i - 1)], [r, s] = p[Math.min(8, i + 1)], n = Math.hypot(r - q, s - w) || 1, b = i * 2.2; links.push([x - (s - w) / n * b, y + (r - q) / n * b]); rechts.unshift([x + (s - w) / n * b, y - (r - q) / n * b]); });
  c.save(); c.lineJoin = "round"; c.beginPath(); for (const [x, y] of [...links, ...rechts]) c.lineTo(x, y); c.closePath();
  c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = famCol(F); c.fill(); c.restore();
}
/** Teilchen und Abläufe in der Welt (ganz vorn): fliegender Gegenstand, Pfeile beim Wachsen und Schrumpfen */
export function drawPuWorldTop(c, st) {
  for (const a of anims) {
    const p = st.p[a.kind === "fly" ? a.to : a.i];
    if (a.kind === "fly" && p) {
      const u = easeOut(a.t / a.dur); [a.tx, a.ty] = flugziel(st, a.k, a.to);
      if (a.t >= a.dur) continue;   // gelandet: ab hier steht das Abzeichen
      const [x, y] = flugbahn(a, u);
      spur(c, a, u); drawDing(c, a.k, x, y, DING_R);
      if (rate(40)) P({ type: "star", x, y, life: 0.35, size: 7, col: FAM_HI[famOf(a.k)], vr: 4, add: true });
    } else if (a.kind === "groesse" && p && a.t > 0) WK.groessenPfeile(c, p.x, p.y, pr(p), a.t / a.dur, a.gross);
    else if (a.kind === "gold" && p) for (let n = rate(30); n > 0; n--) P({ type: "star", x: p.x + rand(-60, 60), y: p.y + rand(-60, 60), vy: -60, life: 0.7, size: 8, col: "#ffe14d", vr: 4, add: true });
  }
  c.save();
  drawPP(c, false);
  c.globalCompositeOperation = "lighter"; drawPP(c, true);
  c.restore();
}

// Zeitblase: Halbellipse über der eigenen Hälfte. Füllung und Rand getrennt (der Rand ist nur der Bogen, keine Linie
// über den Boden); überlappen beide Blasen in der Mitte, wird die Schnittfläche einmal getönt und jeder Bogen endet am
// Rand der anderen Blase
const LENS_RX = W * 0.25 + 10, LENS_RY = 300;
const lensCx = i => (i ? W * 0.75 : W * 0.25);
const lensA = (st, i) => (st.slow2 && st.slow2[i] > 0 ? fade(st.slow2[i], POWERUPS.time.dur) : 0);
// Schnittpunkt beider Blasen liegt auf der Mittellinie: Winkel dort auf der linken (L) und rechten (R) Ellipse
const LENS_K = Math.acos((W / 2 - W * 0.25) / LENS_RX), LENS_L = TAU - LENS_K, LENS_R = Math.PI + LENS_K;
function lensFill(c, st) {
  const a0 = lensA(st, 0), a1 = lensA(st, 1);
  if (a0 <= 0 && a1 <= 0) return;
  const ga = c.globalAlpha, both = a0 > 0 && a1 > 0, weak = a1 <= a0 ? 1 : 0;
  c.fillStyle = "rgba(90,170,255,.2)";
  for (let i = 0; i < 2; i++) {
    const a = i ? a1 : a0;
    if (a <= 0) continue;
    c.globalAlpha = ga * a; c.beginPath();
    if (!both || i !== weak) { c.moveTo(lensCx(i) - LENS_RX, G); c.ellipse(lensCx(i), G, LENS_RX, LENS_RY, 0, Math.PI, TAU); }
    // die schwächere spart die Schnittfläche aus (Bogen bis zur Mitte, zurück am Bogen der anderen)
    else if (i === 1) { c.ellipse(lensCx(1), G, LENS_RX, LENS_RY, 0, LENS_R, TAU); c.lineTo(lensCx(0) + LENS_RX, G); c.ellipse(lensCx(0), G, LENS_RX, LENS_RY, 0, TAU, LENS_L, true); }
    else { c.moveTo(lensCx(0) - LENS_RX, G); c.ellipse(lensCx(0), G, LENS_RX, LENS_RY, 0, Math.PI, LENS_L); c.ellipse(lensCx(1), G, LENS_RX, LENS_RY, 0, LENS_R, Math.PI, true); }
    c.closePath(); c.fill();
  }
  c.globalAlpha = ga;
}
function lensRim(c, st, t) {
  const a0 = lensA(st, 0), a1 = lensA(st, 1);
  if (a0 <= 0 && a1 <= 0) return;
  const both = a0 > 0 && a1 > 0;
  for (let i = 0; i < 2; i++) {
    const a = i ? a1 : a0;
    if (a <= 0) continue;
    // nur der Bogen (keine Linie über den Boden); beide aktiv: jeder endet an der Mittellinie
    WK.zeitbogen(c, lensCx(i), LENS_RX, LENS_RY, i && both ? LENS_R : Math.PI, !i && both ? LENS_L : TAU, t, a);
  }
}
function clone(c, st, side, t) {
  const cl = st.clone[side], x = side ? W - GOAL_W - HR : GOAL_W + HR, y = G - HR, p = st.p[side], rt = ruhe(t);
  // sanftes Pulsieren (unter 1 Hz) statt Flackern; weniger Bewegung: ruhig
  const a = (0.86 + 0.08 * Math.sin(rt * 4 + side)) * Math.min(1, cl.t / 0.4) * Math.min(1, (POWERUPS.clone.dur - cl.t) * 4);
  const dir = side ? -1 : 1, ga = c.globalAlpha, kaputt = cl.hp < PU.cloneHp, jx = kaputt ? Math.sin(rt * 14) * 1.5 : 0;
  c.globalAlpha = ga * a;
  WK.figurMarke(c, x, HR, "def", false, 1, 1);
  WK.hologramm(c, p.ch + dir, Math.floor(rt * 6) % 3, x + jx, y, z => drawHead(z, p.ch, 0, 0, HR, { dir, mood: "", t: 7 }));
  if (kaputt) { c.beginPath(); for (const [u, v] of [[-0.2, -0.9], [0.05, -0.35], [-0.15, 0], [0.2, 0.5]]) c.lineTo(x + jx + HR * u, y + HR * v); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = "#fff"; c.stroke(); }
  c.globalAlpha = ga;
}
function wind(c, st, t) {
  const w = st.wind;
  const a = fade(w.t, POWERUPS.wind.dur, 3, 3), d = w.dir || 1;
  WK.windboeen(c, 0, W, d, t, 0.85 * a);
  const p = st.p[d > 0 ? 0 : 1]; WK.rueckenwind(c, p.x, p.y, pr(p), d, t, a);
  if (endK < 1) return;
  for (let n = rate(7 * a); n > 0; n--) P({ type: "leaf", x: d > 0 ? -20 : W + 20, y: rand(120, G - 30), vx: d * rand(600, 900), vy: rand(-30, 30), life: 2.2, size: 9, col: Math.random() < 0.5 ? "#3ddc84" : "#ffd36b", rot: rand(0, 6), vr: 6 });
}

// ---------- Tor (Riesentor federnd, Torwand) ----------
/** Sichtbare Lattenhöhe: das Tor wächst federnd auf die PU.goalUp der Physik */
export function goalLift(st, side) {
  if (!(st.bigGoal[side] > 0)) return 0;
  const tau = age(2, "goal" + side, st.bigGoal[side], "goal");
  return PU.goalUp - PU.goalUp * clamp(spring(tau, 14, 4), 0, 1.4);
}
/** konvexe Hülle (Umriss des Torkastens aus den Ecken vorn und hinten) */
function hull(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/**
 * Riesentor: oranges Leuchten auf der ganzen Netzfläche (hinter dem Netz und den Spielern, render.js goalBack), pulsiert
 * weich. g: Torgeometrie { gl, xb, by, fGlT, fXbT, fGlB, fXbB }
 */
export function drawBigGoal(c, st, side, g, t) {
  if (!(st.bigGoal[side] > 0) || endK <= 0) return;
  const a = fade(st.bigGoal[side], POWERUPS.goal.dur, 6, 3) * endK;
  const pts = hull([[g.gl, g.by], [g.xb, g.by], [g.gl, G], [g.xb, G], g.fGlT, g.fXbT, g.fGlB, g.fXbB]);
  // deckend getönt statt additiv: auf hellem Rasen würde es sonst zu Grau
  c.save(); c.globalAlpha *= a * (0.4 + 0.1 * Math.sin(ruhe(t) * 6));
  c.beginPath(); pts.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  c.fillStyle = "#ff6a2b"; c.fill();
  c.restore();
}
/** Riesentor vorn: Rahmen glüht, dicker Pfeil über der Latte zeigt nach oben */
export function drawBigGoalFront(c, st, side, g, t) {
  if (!(st.bigGoal[side] > 0) || endK <= 0) return;
  const a = fade(st.bigGoal[side], POWERUPS.goal.dur, 6, 3) * endK, rt = ruhe(t);
  c.save(); c.globalAlpha *= a * (0.6 + 0.15 * Math.sin(rt * 6)); c.lineJoin = c.lineCap = "round"; c.lineWidth = 5; c.strokeStyle = "#ff8a3c";
  c.beginPath(); c.moveTo(g.xb, g.by); c.lineTo(g.gl, g.by); c.lineTo(g.gl, G); c.stroke(); c.restore();
  WK.torPfeil(c, (g.gl + g.xb) / 2, g.by, rt, a);
}
const wandX = side => (side ? W - GOAL_W - 10 : GOAL_W + 10);   // Mitte der Wand wie in core/sim/ball.js
/**
 * Torwand aus Glasbausteinen: hinten (vor den Figuren gezeichnet, also hinter Ball und Spielern) die Seite in der Schräge
 * des Tors, vorn die Stirnseite. Risse nach dem ersten harten Treffer, getroffene Steine leuchten auf.
 */
export function drawWall(c, st, side, g, vorn) {
  if (!(st.wall[side] > 0) || endK <= 0) return;
  const a = fade(st.wall[side], POWERUPS.wall.dur, 5, 4) * endK, d = side ? -1 : 1, top = g.by + BAR_T / 2, riss = (st.wallHp ? st.wallHp[side] : PU.wallHp) < PU.wallHp;
  // fährt beim Erscheinen aus dem Boden hoch
  const y = reducedMotion() ? top : G - (G - top) * easeOut((POWERUPS.wall.dur - st.wall[side]) / 0.25 + 0.15);
  if (vorn) WK.wandVorn(c, wandX(side), y, d, riss, wandLicht[side], a);
  else WK.wandHinten(c, wandX(side) + d * WK.WAND_W / 2, y, d, [g.fGlB[0] - g.gl, g.fGlB[1] - G], riss, a);
}

// ---------- Spieler ----------
/** Sichtbare Größe des Schuhs: wächst federnd auf ×1,6 (Riesenschuh), passt danach genau zur Kapsel der Physik */
export function bootScale(p) {
  if (!(p.bootT > 0)) return 1;
  const tau = age(p.i, "boot", p.bootT);
  return tau < 0.8 ? 1 + (PU.bootSize - 1) * clamp(elastic(tau / 0.6), 0, 1.25) : PU.bootSize;
}
/** Federn des Riesenkopfs (Stauchung x/y), 0 = ruhig */
export function headWobble(p) {
  if (!(p.bigT > 0) && !(p.miniT > 0)) return 0;
  const tau = p.bigT > 0 ? age(p.i, "head", p.bigT) : age(p.i, "mini", p.miniT);
  return tau < 1.2 ? Math.sin(tau * 18) * Math.exp(-tau * 3) * 0.12 : 0;
}

/** Wirkungen am Spieler hinter Kopf und Schuh: Flamme und Flügel an der Ferse */
export function drawPuPlayerBack(c, p, t) {
  if (!(p.fireNext || p.wingT > 0)) return;
  const g = shoeGeo(p), rt = ruhe(t);
  if (p.fireNext) WK.schuhFlamme(c, g, rt);
  if (p.wingT > 0) WK.schuhFluegel(c, g, p.onG ? Math.sin(rt * 6) * 0.12 : Math.sin(rt * 17) * 0.35);   // in der Luft schlagen sie
}
/** Wirkungen am Spieler nach dem Schuh: Glut, Magnet, restliche Effet-Schüsse, Wumms-Striche, Schutzblase */
export function drawPuPlayer(c, p, t, b) {
  const r = pr(p), rt = ruhe(t);
  if (p.fireNext && rate(16)) { const g = shoeGeo(p); P({ type: "spark", x: g.x - g.ux * g.L * 0.5, y: g.y - 12 + rand(-8, 8), vx: -g.dir * rand(20, 70), vy: rand(-110, -50), life: 0.45, size: 4, col: "#ffb52e", add: true }); }
  if (p.magT > 0) WK.magnet(c, shoeGeo(p), b.stick && b.stick.i === p.i ? b : null);
  if (p.spinN > 0) WK.effetBogen(c, shoeGeo(p), p.spinN, rt);
  if (p.bootT > 0) WK.wumms(c, shoeGeo(p), 0.5 + 0.5 * Math.sin(rt * 6));
  if (p.shieldT > 0 && endK > 0) WK.blase(c, p.x, p.y, (r * 1.55 + Math.sin(rt * 5) * 2) * (0.6 + 0.4 * easeOut(age(p.i, "bubble", p.shieldT) / 0.3)), endK * (p.shieldT < 1 ? endPulse(t) : 1));
}
/** Eisblock um die Figur: wackelt beim Freihämmern, je Stufe ein Riss mehr */
export function drawPuIce(c, p) {
  const left = iceLeft(p), jit = !reducedMotion() && T - taps[p.i] < 0.07 ? 3 : 0;
  WK.eisblock(c, p.x + rand(-jit, jit), p.y + rand(-jit, jit) / 2, pr(p), (left < 1.8 ? 1 : 0) + (left < 1.2 ? 1 : 0) + (left < 0.6 ? 1 : 0), clamp(left / 0.2, 0.3, 1));
}

/** Abzeichen über dem Kopf mit Ablauf-Ring (nebeneinander, letzte Sekunde pulsiert, neue springen bei Ankunft des Gegenstands auf) */
export function drawPuBadges(c, st, p, t) {
  const list = puBadges(p); if (!list.length || endK <= 0) return;
  const r = BADGE_R, gap = 2.4 * r, y = badgeY(p), x0 = p.x - (list.length - 1) * gap / 2;
  list.forEach(([k, v], n) => {
    const x = x0 + n * gap, e = live && act[p.i].get(k);
    if (e) { e.x = x; e.y = y; }
    const pop = e ? clamp(elastic((T - e.t0) / 0.3), 0, 1.3) : 1;
    if (pop <= 0.01) return;
    c.save(); c.globalAlpha *= endK; c.translate(x, y); c.scale(pop, pop); drawBadge(c, k, 0, 0, r, v / POWERUPS[k].dur, t, v < 1); c.restore();
  });
}

// ---------- Banner, Rand ----------
/**
 * Banner mit Name und Kurzzeile auf dunklem Schild, das eine Anzeigetafel dahinter ganz verdeckt (Basiskoordinaten, unter dem HUD bei y0). Nur eins gleichzeitig, ein neues ersetzt das alte.
 */
export function drawPuBanner(c, y0) {
  if (!banner || banner.t < 0) return;
  const tt = banner.t, k = banner.k, col = famCol(famOf(k)), info = POWERUPS[k];
  const s = reducedMotion() ? 1 : tt < 0.25 ? lerp(0.7, 1.05, easeOut(tt / 0.25)) : tt < 0.4 ? lerp(1.05, 1, (tt - 0.25) / 0.15) : 1;
  const a = Math.min(1, tt * 12) * (tt > BANNER_DUR - 0.3 ? Math.max(0, (BANNER_DUR - tt) / 0.3) : 1);
  const name = String(info.name || k).toUpperCase(), tag = String(info.tag || ""), by = y0 + 44 - (reducedMotion() ? 0 : (1 - Math.min(1, tt * 5)) * 30);
  c.save(); c.globalAlpha = a; c.translate(W / 2, by); c.rotate(-0.02); c.scale(s, s);
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  const nw = c.measureText(name).width; c.font = TAG_FONT;
  const hw = Math.max(nw, c.measureText(tag).width, 248) / 2 + 26, oben = -64, h = tag ? 128 : 96;
  c.beginPath(); c.roundRect(-hw, oben, 2 * hw, h, 20); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = col; c.stroke(); c.fillStyle = "#15112e"; c.fill();
  bannerBox = { x0: W / 2 - hw, x1: W / 2 + hw, y0: by + oben, y1: by + oben + h };
  c.font = `44px ${displayFont()}`; c.fillStyle = FAM_HI[famOf(k)]; c.fillText(name, 0, 0);
  if (tag) { c.font = TAG_FONT; c.fillStyle = "#fff"; c.fillText(tag, 0, 36); }
  c.restore();
}
const TAG_FONT = "900 25px Nunito, sans-serif";
let bannerBox = null;
/** Für Tests: welches Banner gerade steht und wo (Basiskoordinaten, ungefähr) */
export const puBannerInfo = () => (banner && banner.t >= 0 ? { k: banner.k, t: banner.t, box: bannerBox } : null);
/** Rand in Familienfarbe nach dem Einsammeln: Farbe und Stärke für die Vignette in render.js (null: keiner) */
export const puTint = () => (tint ? { col: tint.col, a: (1 - tint.t / 0.4) * (reducedMotion() ? 0.12 : 0.22) } : null);
/** Äußere Farbe der Vignette mit Rand in Familienfarbe: Tönung über dem Abdunkeln va (rgba-Text, null: kein Rand) */
export function puTintOver(va) {
  const tn = puTint(); if (!tn) return null;
  const n = parseInt(tn.col.slice(1), 16), a = tn.a, A = a + va * (1 - a), k = a / A;
  return `rgba(${Math.round((n >> 16) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round(20 * (1 - k) + (n & 255) * k)},${A.toFixed(3)})`;
}
/** Rand leicht in Familienfarbe als eigene Fläche (Bildschirmkoordinaten; nur ohne Vignette, Qualität „Schnell“) */
export function drawPuTint(c, cw, ch) {
  if (!tint) return;
  const a = puTint().a;
  const g = c.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.45, cw / 2, ch / 2, Math.max(cw, ch) * 0.65);
  g.addColorStop(0, hexA(tint.col, 0)); g.addColorStop(1, hexA(tint.col, a));
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
}
/** Für Tests und Messung: Anzahl eigener Teilchen */
export const puParticles = () => pp.length;
