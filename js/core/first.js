// Geführtes erstes Spiel, reine Regeln: Aufstellung am ersten Anstoß, Reihenfolge der Hinweise, Hilfen. Der Gegner ist die
// Stufe FIRST (bot/levels.js). Ablauf: app/first.js, Anzeige: ui/coach.js
import { G, POWERUPS, W } from "../content/config.js";
import { xpForLevel } from "../content/cosmetics.js";
import { PU } from "./sim/tuning.js";
import { openWait } from "./bot/brain.js";
import { FIRST, SOFT, SOFT2 } from "./bot/levels.js";

/** Erster bis 3 Tore, ohne Uhr und ohne Power-ups */
export const FIRST_RULES = { len: "w3", pu: "off" };
const SPOT = 0.42, RUN = 0.14;   // Ball und Anlauf am ersten Anstoß (Anteile der Feldbreite)

/** Der erste Anstoß gehört dem Spieler: der Ball liegt ein paar Schritte vor ihm, ohne Countdown */
export function openFirst(st) {
  st.ph = "ko"; st.pt = 0.6;
  st.p[0].x = W * (SPOT - RUN);
  Object.assign(st.b, { x: W * SPOT, y: G - st.b.r, vx: 0, vy: 0 });
  if (st.bot && st.bot[1]) openWait(st.bot[1]);
}

const EASE = { 1: FIRST, 2: SOFT, 3: SOFT2 };
/**
 * Schnelles Spiel auf den ersten Leveln: Level 1 weiter bis 3 Tore gegen den milden Gegner (neu sind die Power-ups), Level 2 mit
 * Uhr gegen einen etwas stärkeren, Level 3 noch einen Schritt weiter, danach Locker. Wer eine höhere Stufe wählt, bekommt sie
 */
export function easeIn(level, diff, rules) {
  return { rules: level === 1 && rules.len === undefined ? { ...rules, len: FIRST_RULES.len } : { ...rules }, bot: diff === 0 ? EASE[level] ?? null : null };
}

// ---------- Hinweise: höchstens einer, weg, sobald es getan ist ----------
export const STEPS = ["run", "kick", "jump", "super"];
/** Neues in den Spielen danach: die Uhr und die erste Kugel (Power-up), jedes einmal erklärt */
export const NEWS = ["clock", "orb"];
const MOVED = 0.2;                                           // so lange (s) laufen gilt als verstanden
const PAUSE = { run: 0, kick: 0.35, jump: 0.3, super: 0.3, fire: 0, clock: 0, orb: 0 };   // wer es von selbst tut, sieht den Hinweis nicht
const PRAISE = 0.7, JUMP_CALM = 0.2, JUMP_LATER = 1.5;
const SWINGS = 3;                                            // so oft daneben getreten: die Taste ist gefunden
const JUMPS = 2;                                             // ein Sprung kann ein Versehen sein, zwei sind gekonnt
const TURN = 6;                                              // so lange (s) hält ein Hinweis die nächsten auf, danach kommt er zuletzt noch einmal, dann ist Ruhe
const NEWS_MAX = { clock: 6, orb: 20 };                       // so lange (s) steht Neues höchstens
/** cur: gezeigter Schritt, ok: Restzeit des Hakens, still: Spielzeit seit dem letzten geschafften Schritt, seen: gezeigt (s). steps: was noch zu lernen ist */
export const newCoach = (steps = STEPS, news = []) => ({ done: Object.fromEntries([...STEPS.map(k => [k, !steps.includes(k)]), ...NEWS.map(k => [k, !news.includes(k)])]), cur: "", ok: 0, wait: 0, moved: 0, still: 0, jumps: 0, swings: 0, seen: {}, noted: {} });
export const taught = c => STEPS.every(k => c.done[k]);
export const learned = c => taught(c) && NEWS.every(k => c.done[k]);

const TOLD = { kick: "kick", jump: "jump", super: "super", pu: "orb" };   // scharf stellen (arm) genügt nicht: erst der Ball löst den Super aus
/** Spielereignis: hat Spieler me es getan? */
export function coachEvent(c, e, me) {
  if (e.i === me && e.t === "swing" && c.cur === "kick" && ++c.swings >= SWINGS) did(c, "kick");
  if (e.i !== me || !TOLD[e.t]) return;
  if (e.t === "jump" && c.cur !== "jump" && ++c.jumps < JUMPS) return;
  did(c, TOLD[e.t]);
  if (e.t === "super") c.still = 0;
  if (e.t === "pu") c.got = "orb";
}
function did(c, k) {
  if (c.done[k]) return;
  c.done[k] = true;
  if (STEPS.includes(k)) c.still = 0;
  if (c.cur === k || (c.cur === "fire" && k === "super")) c.ok = PRAISE;
}
function wanted(c, st, p) {
  if (st.ph !== "play") return st.ph === "goal" || st.ph === "end" ? "" : !c.done.run ? "run" : c.done.clock ? "" : "clock";
  if (p.armed > 0 && !c.done.super) return "fire";
  if (!c.done.orb && c.done.run && st.pu.some(u => u.t >= 0)) return "orb";   // die Kugel ist gleich wieder weg
  if (!c.done.run) return "run";
  const open = (k, n = 1) => !c.done[k] && (c.seen[k] || 0) < TURN * n, late = st.s[0] + st.s[1] > 0 ? JUMP_CALM : JUMP_LATER;
  if (open("kick")) return "kick";
  if (open("jump") && c.done.kick && c.still <= late) return "";   // ohne Tor etwas später
  if (open("jump")) return "jump";
  if (p.full && !c.done.super) return "super";
  if (open("kick", 2)) return "kick";
  if (open("jump", 2)) return "jump";
  if (!c.done.clock) return "clock";
  return "";
}
/** Je Bild (dt: Spielzeit, in Pause 0) */
export function coachTick(c, st, me, dt) {
  const p = st.p[me];
  if (st.ph === "play") { c.still += dt; if (Math.abs(p.vx) > 250 && (c.moved += dt) > MOVED) did(c, "run"); }
  if (c.ok > 0) { c.ok -= dt; if (c.ok > 0) return; c.cur = ""; }
  if (c.cur) {
    c.seen[c.cur] = (c.seen[c.cur] || 0) + dt;
    if (c.seen[c.cur] > NEWS_MAX[c.cur]) { c.done[c.cur] = true; c.cur = ""; }
  }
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
