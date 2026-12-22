// Geführtes erstes Spiel und die Hinweise zur Steuerung (Regeln: core/first.js, Anzeige: ui/coach.js). Die Hinweise laufen
// in jedem Spiel, solange S.tutorial fehlt; Aufstellung, Hilfen und milder Gegner nur mit cfg.first
import { coachEvent, coachTick, FIRST_RULES, helpTick, learned, newCoach, newHelp, openFirst, STEPS } from "../core/first.js";
import { matchLen } from "../core/physics.js";
import { t } from "../content/i18n.js";
import { hideCoach, showCoach } from "../ui/coach.js";
import { $ } from "../ui/dom.js";
import { beginMatch } from "./game.js";
import { cpuNames } from "./modes.js";
import { S, save } from "./profile.js";
import { App, inGame, myIdx } from "./state.js";

let coach = null, help = null;

/** Noch nie gespielt, auch nicht laut Server (anderes Gerät)? */
export const firstDue = () => !S.tutorial && S.level === 1 && !S.stats.games && !(S.srvStats && S.srvStats.games);

export function startFirst() {
  const opp = S.char === "yuki" ? "kalle" : "yuki";
  beginMatch({ mode: "cpu", first: true, chars: [S.char, opp], arena: "stadion", dur: matchLen(FIRST_RULES).dur, rules: { ...FIRST_RULES }, golden: false, diff: 0, names: cpuNames(opp), labels: [t("hud.you"), null], ball: S.ball });
}

/** Zum Anpfiff (game.js). In einem gesuchten Online-Spiel nie: dort steht die Steuerung vorher auf der Gegnerkarte */
export function startCoach() {
  const first = !!App.cfg.first, hints = !S.tutorial && App.mode !== "local" && (!App.mm || App.mode === "warm");
  hideCoach();
  coach = first || hints ? newCoach() : null;
  if (coach && !hints) STEPS.forEach(k => { coach.done[k] = true; });
  help = first ? newHelp() : null;
  if (first) openFirst(App.st);
}

export function coachOn(e) { if (coach) coachEvent(coach, e, myIdx()); }

/** Je Bild (loop.js). run: das Spiel rechnet gerade (keine Pause, nicht hochkant) */
export function coachFrame(dt, run) {
  if (!coach) return;
  if (App.mode === "demo") { stopCoach(); return; }
  if (run) { if (help) helpTick(help, App.st); coachTick(coach, App.st, myIdx(), dt); }
  if (!help && learned(coach) && !coach.cur) { known(); stopCoach(); return; }
  if (coach.cur && inGame() && $("rotate").hidden && $("warmHint").hidden) showCoach(coach.cur, coach.ok > 0); else hideCoach();
}
function stopCoach() { coach = help = null; hideCoach(); }
function known() { if (!S.tutorial) { S.tutorial = true; save(); } }

/** Spiel vorbei oder verlassen: das erste Spiel gilt damit als gehabt, sonst reicht erst ein beendetes Spiel */
export function coachOver(done) {
  if (coach && (done || help)) known();
  stopCoach();
}
