// Geführtes erstes Spiel und die Hinweise zur Steuerung (Regeln: core/first.js, Anzeige: ui/coach.js). Die Hinweise laufen
// in jedem Spiel, solange S.tutorial fehlt; Aufstellung, Hilfen und milder Gegner nur mit cfg.first. In den Spielen danach
// werden Uhr und Power-ups je einmal erklärt (S.news)
import { coachEvent, coachTick, FIRST_RULES, helpTick, learned, newCoach, newHelp, NEWS, openFirst, STEPS, taught } from "../core/first.js";
import { matchLen } from "../core/physics.js";
import { t } from "../content/i18n.js";
import { hideCoach, pointAt, showCoach } from "../ui/coach.js";
import { $ } from "../ui/dom.js";
import { beginMatch } from "./game.js";
import { cpuNames } from "./modes.js";
import { S, save, stored } from "./profile.js";
import { auth } from "./services.js";
import { App, inGame, myIdx } from "./state.js";

let coach = null, help = null, hints = false;   // hints: Steuerung zum ersten Mal

const played = p => p.tutorial || p.level > 1 || (p.stats && p.stats.games) || (p.srvStats && p.srvStats.games);
const TAB_MS = 10 * 60 * 1000;   // so lange gilt „läuft in einem anderen Tab“, falls der abgestürzt ist
let mine = 0;                    // das erste Spiel läuft in diesem Tab (Zeitpunkt des Beginns)
/** Noch nie gespielt, auch nicht laut Server (anderes Gerät) oder in einem anderen Tab? Angemeldete kennen das Spiel */
export function firstDue() {
  if (played(S)) return false;
  const u = auth.user(); if (u && !u.guest) return false;
  const p = stored(); if (!p) return true;
  return !played(p) && !(p.firstAt && p.firstAt !== mine && Date.now() - p.firstAt < TAB_MS);
}
/** Das nächste Schnelle Spiel beginnt ohne Einstellungen: das geführte und danach bis Level 2 */
export const quickDirect = () => firstDue() || (S.guided && S.level === 1);
function mark(at) { mine = S.firstAt = at; save(); }

export function startFirst() {
  const opp = S.char === "yuki" ? "kalle" : "yuki";
  S.guided = true; mark(Date.now());
  beginMatch({ mode: "cpu", first: true, chars: [S.char, opp], arena: "stadion", dur: matchLen(FIRST_RULES).dur, rules: { ...FIRST_RULES }, golden: false, diff: 0, names: cpuNames(opp), labels: [t("hud.you"), null], ball: S.ball });
}
/** Seite geht zu: nach dem Neuladen beginnt das erste Spiel von vorn */
export const firstHide = () => { if (mine && !S.tutorial) mark(0); };

const LESSONS = ["cpu", "career", "cup", "endless", "daily"];   // Spiele, in denen offene Hinweise und Neues kommen
const TELL = 3;   // so oft wird auf die Kugel gezeigt, solange man noch keine getroffen hat
const NEW_LEVEL = 3, NEW_GAMES = 10;   // danach kennt man Uhr, Power-ups und die Steuerung
const geuebt = () => S.level > NEW_LEVEL || S.stats.games >= NEW_GAMES;
function news() {
  if (App.cfg.first || App.mm || !LESSONS.includes(App.mode) || geuebt()) return [];
  const has = { clock: !App.st.rules.win, orb: App.st.pus };
  return NEWS.filter(k => has[k] && !(S.news && (S.news[k] === true || S.news[k] >= TELL)));
}

/** Zum Anpfiff (game.js). In einem gesuchten Online-Spiel nie: dort steht die Steuerung vorher auf der Gegnerkarte */
export function startCoach() {
  const first = !!App.cfg.first, fresh = news();
  hints = !S.tutorial && App.mode !== "local" && (!App.mm || App.mode === "warm");
  document.body.classList.toggle("geuebt", geuebt() && !hints);   // style.css: am Handy nur noch das Steuerfeld, ohne Text
  hideCoach(); pointAt("");   // auch der Pfeil des vorigen Spiels, falls es mittendrin neu beginnt
  // was im kurzen ersten Spiel nicht mehr drankam, folgt im nächsten
  const steps = hints ? STEPS : !App.mm && LESSONS.includes(App.mode) && S.level <= NEW_LEVEL && Array.isArray(S.todo) ? S.todo : [];
  coach = first || steps.length || fresh.length ? newCoach(steps, fresh) : null;
  help = first ? newHelp() : null;
  if (first) openFirst(App.st);
}

export function coachOn(e) { if (coach) coachEvent(coach, e, myIdx()); }

/** Je Bild (loop.js). run: das Spiel rechnet gerade (keine Pause, nicht hochkant) */
export function coachFrame(dt, run) {
  if (!coach) return;
  if (App.mode === "demo") { stopCoach(); return; }
  if (run) { if (help) helpTick(help, App.st); coachTick(coach, App.st, myIdx(), dt); }
  told();
  if (!help && hints && taught(coach)) known();
  if (!help && learned(coach) && !coach.cur) { stopCoach(); return; }
  const seen = inGame() && !App.auftritt && $("rotate").hidden && $("warmHint").hidden;
  if (coach.cur && seen) showCoach(coach.cur, coach.ok > 0); else hideCoach();
  // erstes Spiel, bis zum ersten Tor: wohin der Ball muss
  if (help) pointAt(hints && seen && !(App.st.s[0] + App.st.s[1]) && App.st.ph !== "goal" ? "goal" : "");
  else { const u = coach.cur === "orb" && !(coach.ok > 0) && seen && App.st.pu.find(o => o.t >= 0); pointAt(u ? "orb" : "", u); }
}
function stopCoach() { if (coach) keepTodo(); coach = help = null; hideCoach(); pointAt(""); }
function known() { if (!S.tutorial) { S.tutorial = true; S.firstAt = 0; save(); } }
/** Noch nicht Geschafftes merken */
function keepTodo() { const l = STEPS.filter(k => !coach.done[k]); if (S.tutorial && l.join() !== (S.todo || []).join()) { S.todo = l; save(); } }
/** Gezeigtes Neues merken, je Spiel einmal: die Uhr genügt einmal, die Kugel zählt, bis man eine getroffen hat */
function told() {
  for (const k of NEWS) {
    const was = S.news && S.news[k], got = coach.got === k;
    if (was === true || !(coach.seen[k] > 2 || got) || (coach.noted[k] && !got)) continue;
    coach.noted[k] = true; S.news = { ...S.news, [k]: got || k === "clock" ? true : (was || 0) + 1 }; save();
  }
}

/** Spiel vorbei oder verlassen: das erste Spiel gilt damit als gehabt, sonst reicht erst ein beendetes Spiel */
export function coachOver(done) {
  if (coach && hints && (done || help)) known();
  stopCoach();
}
