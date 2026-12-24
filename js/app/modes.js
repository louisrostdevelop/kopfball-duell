// Spielmodi: Schnelles Spiel, Cup, Endlos, Tages-Challenge, Training
import { ARENAS, charById, CHARS } from "../content/config.js";
import { challenge, owns, S } from "./profile.js";
import { beginMatch, quitToMenu } from "./game.js";
import { App } from "./state.js";
import { openFriends, openOnline } from "../ui/screens/online.js";
import { dailyBriefing, runScreen } from "../ui/screens/run.js";
import { selectScreen } from "../ui/screens/select.js";
import { setupScreen } from "../ui/screens/setup.js";
import { audio as A } from "./services.js";
import { online as serverOn } from "./account.js";
import { findMatch, MIN_LEVEL } from "./matchmaking.js";
import { withOnline } from "./online-gate.js";
import { modeLock, needAccount } from "../ui/screens/modes.js";
import { toast } from "../ui/dom.js";
import { t } from "../content/i18n.js";
import { CAREER } from "../content/career.js";
import { careerKey, gameRules } from "../core/career.js";
import { modusById } from "../core/modi.js";
import { easeIn } from "../core/first.js";
import { matchLen } from "../core/physics.js";
import { careerScreen } from "../ui/screens/career.js";
import { firstDue, startFirst } from "./first.js";
import { bossSpiel } from "./modi.js";

// Gegnersuche direkt aus der Modus-Auswahl
function startSearch(id) {
  if (!serverOn()) { openOnline(); return; }
  const lock = modeLock(id);
  if (lock === "account") { needAccount(); return; }
  if (lock) { toast(t("lock.levelHint", { n: MIN_LEVEL[id] }), "i-lock"); return; }
  withOnline(() => findMatch(id));
}

export function cpuNames(opp) { return [S.name || t("ui.you"), charById(opp).name]; }

export function startMode(id) {
  A.sfx("click");
  switch (id) {
    // nach dem geführten Spiel geht es bis Level 2 ohne Einstellungen weiter
    case "quick": if (firstDue()) startFirst(); else if (S.guided && S.level === 1) quickMatch(); else setupScreen({ mode: "cpu" }); break;
    case "local": App.local2 = [S.char]; selectScreen({ title: t("local.p2pick"), cur: CHARS.find(c => c.id !== S.char && owns("chars", c.id)).id, p2: true, okText: t("ui.next"), onDone: id2 => { App.local2[1] = id2; setupScreen({ mode: "local" }); } }); break;
    case "online": openFriends(); break;
    case "casual": case "ranked": startSearch(id); break;
    case "cup": startCup(); break;
    case "career": careerScreen(); break;
    case "endless": startEndless(); break;
    case "daily": dailyBriefing(); break;
    case "train": setupScreen({ mode: "train" }); break;
  }
}

/** Spiel der ersten Level gewonnen: danach kommt gleich das nächste, einen Schritt weiter, statt der Revanche */
export const goesOn = cfg => !!cfg && cfg.mode === "cpu" && !modusById(cfg.arena) && (!!cfg.first || cfg.bot != null);
/** Schnelles Spiel mit den gewählten Einstellungen gegen einen zufälligen Gegner; auf den ersten Leveln sanfter (core/first.js) */
export function quickMatch() {
  const { rules, bot } = easeIn(S.level, S.diff, S.rules);
  const pool = CHARS.filter(c => c.id !== S.char), opp = pool[Math.floor(Math.random() * pool.length)].id;
  beginMatch({ mode: "cpu", chars: [S.char, opp], arena: S.arena, dur: matchLen(rules).dur, rules, golden: true, diff: S.diff, bot, names: cpuNames(opp), labels: [t("hud.you"), null], ball: S.ball });
}

// Karriere: festes Spiel aus js/content/career.js
export function startCareer(li, gi) {
  const g = CAREER[li].games[gi], rules = gameRules(li, gi);
  const boss = bossSpiel(careerKey(li, gi));   // ein Boss bleibt er selbst, auch gegen den eigenen Kopf
  const ch = boss || g.ch !== S.char ? g.ch : CHARS[(CHARS.findIndex(x => x.id === g.ch) + 1) % CHARS.length].id;
  App.career = { li, gi };
  beginMatch({ mode: "career", chars: [S.char, ch], arena: g.arena, dur: matchLen(rules).dur, rules, golden: true, ...boss, diff: g.diff, bot: easeIn(S.level, g.diff, {}).bot, names: cpuNames(ch), labels: [t("hud.you"), null], ball: S.ball });
}

// Cup
export function startCup() {
  const pool = CHARS.filter(c => c.id !== S.char).sort(() => Math.random() - 0.5);
  const owned = ARENAS.filter(a => owns("arenas", a.id)).map(a => a.id);
  App.run = { kind: "cup", ops: pool.slice(0, 3).map((c, n) => ({ ch: c.id, diff: [1, 2, 3][n], arena: owned[Math.floor(Math.random() * owned.length)] })), round: 0, res: [], done: false };
  runScreen();
}

// Endlos
export function startEndless() {
  App.run = { kind: "endless", streak: 0, best0: S.endlessBest, done: false, next: endlessOpp(0) };
  runScreen();
}

// Stärke je Sieg: wie in api.report_cpu_match (prüft die Serie daran)
export function endlessOpp(n) {
  const pool = CHARS.filter(c => c.id !== S.char);
  return { ch: pool[Math.floor(Math.random() * pool.length)].id, diff: n < 2 ? 1 : n < 5 ? 2 : 3, arena: ARENAS[Math.floor(Math.random() * ARENAS.length)].id };
}

export function runNext() {
  const r = App.run; A.sfx("click");
  if (!r || r.done) { App.run = null; quitToMenu(); return; }
  if (r.kind === "cup") { const o = r.ops[r.round]; beginMatch({ mode: "cup", chars: [S.char, o.ch], arena: o.arena, dur: 60, rules: {}, golden: true, diff: o.diff, names: cpuNames(o.ch), labels: [t("hud.you"), null], ball: S.ball }); }
  else { const o = r.next; beginMatch({ mode: "endless", chars: [S.char, o.ch], arena: o.arena, dur: 90, rules: { len: "w3", ...(r.streak >= 2 ? { obs: "rnd" } : {}) }, golden: true, diff: o.diff, names: cpuNames(o.ch), labels: [t("hud.you"), null], ball: S.ball }); }
}

// Tages-Challenge
export function dailyChallenge() {
  const c = challenge();
  if (c.opp === S.char) c.opp = CHARS[(CHARS.findIndex(x => x.id === c.opp) + 1) % CHARS.length].id;
  return c;
}
