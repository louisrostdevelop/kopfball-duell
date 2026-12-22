// Geführtes erstes Spiel, reine Regeln: Aufstellung am ersten Anstoß, Reihenfolge der Hinweise, Hilfen. Der Gegner ist die
// Stufe FIRST (bot/levels.js). Ablauf: app/first.js, Anzeige: ui/coach.js
import { G, POWERUPS, W } from "../content/config.js";
import { xpForLevel } from "../content/cosmetics.js";
import { PU } from "./sim/tuning.js";

/** Erster bis 3 Tore, ohne Uhr und ohne Power-ups */
export const FIRST_RULES = { len: "w3", pu: "off" };
const SPOT = 0.42, RUN = 0.14;   // Ball und Anlauf am ersten Anstoß (Anteile der Feldbreite)

/** Der erste Anstoß gehört dem Spieler: der Ball liegt ein paar Schritte vor ihm, ohne Countdown */
export function openFirst(st) {
  st.ph = "ko"; st.pt = 0.6;
  st.p[0].x = W * (SPOT - RUN);
  Object.assign(st.b, { x: W * SPOT, y: G - st.b.r, vx: 0, vy: 0 });
}

// ---------- Hinweise: höchstens einer, weg, sobald es getan ist ----------
export const STEPS = ["run", "kick", "super", "jump"];
const MOVED = 0.2;                                           // so lange (s) laufen gilt als verstanden
const PAUSE = { run: 0, kick: 0.35, jump: 0.3, super: 0.5 };   // wer es von selbst tut, sieht den Hinweis nicht
const PRAISE = 0.7, JUMP_CALM = 1.5, JUMP_LATER = 4;
/** cur: gezeigter Schritt, ok: Restzeit des Hakens, still: Spielzeit seit dem letzten geschafften Schritt */
export const newCoach = () => ({ done: { run: false, kick: false, jump: false, super: false }, cur: "", ok: 0, wait: 0, moved: 0, still: 0 });
export const learned = c => STEPS.every(k => c.done[k]);

const TOLD = { kick: "kick", jump: "jump", arm: "super", super: "super" };
/** Spielereignis: hat Spieler me es getan? */
export function coachEvent(c, e, me) { if (e.i !== me || !TOLD[e.t]) return; did(c, TOLD[e.t]); if (e.t === "super") c.still = 0; }
function did(c, k) {
  if (c.done[k]) return;
  c.done[k] = true; c.still = 0;
  if (c.cur === k) c.ok = PRAISE;
}
function wanted(c, st, p) {
  if (st.ph !== "play") return !c.done.run && st.ph !== "goal" && st.ph !== "end" ? "run" : "";
  if (p.full && !c.done.super && c.done.run) return "super";
  if (!c.done.run) return "run";
  if (!c.done.kick) return "kick";
  // nicht in den Super hinein, ohne Tor erst später
  return !c.done.jump && !(p.armed > 0) && c.still > (st.s[0] + st.s[1] > 0 ? JUMP_CALM : JUMP_LATER) ? "jump" : "";
}
/** Je Bild (dt: Spielzeit, in Pause 0) */
export function coachTick(c, st, me, dt) {
  const p = st.p[me];
  if (st.ph === "play") { c.still += dt; if (Math.abs(p.vx) > 250 && (c.moved += dt) > MOVED) did(c, "run"); }
  if (c.ok > 0) { c.ok -= dt; if (c.ok > 0) return; c.cur = ""; }
  const w = wanted(c, st, p);
  if (w === c.cur) { c.wait = 0; return; }
  c.cur = "";
  if (!w) { c.wait = 0; return; }
  if ((c.wait += dt) >= PAUSE[w]) { c.cur = w; c.wait = 0; }
}

// ---------- Hilfen im ersten Spiel ----------
const WALL_T = 12;
export const newHelp = () => ({ goals: 0 });
const fill = (st, p) => { if (p.full || p.armed > 0) return; p.meter = 100; p.full = true; st.ev.push({ t: "full", i: p.i }); };
/**
 * Je Bild nach dem Rechnen. Nach dem ersten Tor ist der Super einmal voll: jeder Anstoß bringt eine neue Sache. Wer am Anstoß
 * nicht führt, bekommt ihn wieder voll, dazu kurz die Torwand vor das eigene Tor
 */
export function helpTick(h, st) {
  const p = st.p[0], n = st.s[0] + st.s[1];
  if (st.b.lt === -1 && !n) st.lie = 0;   // der Ball wartet auf den Spieler und springt nicht von selbst weg (ball.js unjam)
  if (st.ph !== "ko" || n === h.goals) return;
  const behind = st.s[0] <= st.s[1];
  if (!h.goals || behind) fill(st, p);
  h.goals = n;
  if (!behind) return;
  st.wall[0] = WALL_T; st.wallHp[0] = PU.wallHp;
  st.ev.push({ t: "pu", i: 0, k: "wall", x: p.x, y: p.y, to: 0, fam: POWERUPS.wall.fam });
}

/** Bis Level 2 (dort wartet sicher ein neuer Kopf): 0 = schon da, sonst [Spiele oder Siege, reicht jedes Ergebnis?] */
const XP_LOSS = 29, XP_WIN = 73;   // Erfahrung für eine Niederlage ohne Tor und einen Sieg mit einem Tor gegen „Locker“ (economy.js)
export function toNextHead(level, xp) {
  if (level !== 1) return null;
  const left = xpForLevel(1) - xp;
  return left <= XP_LOSS ? { n: 1, any: true } : { n: Math.ceil(left / XP_WIN), any: false };
}
