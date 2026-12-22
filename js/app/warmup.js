// Aufwärmen während der Gegnersuche: ein lockeres Spiel gegen den Computer (App.mode "warm"), solange App.mm.state
// "search" ist. Ohne Uhr und Sieger (train), also ohne Abpfiff: Wertung, Belohnung und Aufgaben (results.js) laufen nie.
// Die Suche weiß davon nichts; matchmaking.js plant das Aufwärmen und beendet es, sobald sie endet oder jemand da ist.
import { S, save } from "./profile.js";
import { beginMatch, pause, startDemo, tutorialLines, updateBand } from "./game.js";
import { endlessOpp } from "./modes.js";
import { hidden } from "./presence.js";
import { clearSession } from "./session.js";
import { audio as A, input as I } from "./services.js";
import { App } from "./state.js";
import { warmupDiff } from "../core/economy.js";
import { t } from "../content/i18n.js";
import { $ } from "../ui/dom.js";
import { showScreen } from "../ui/nav.js";
import { endFound, hideWarm, showFound, showWarm, warmHints } from "../ui/warmhud.js";

const START_MS = 3000, RETRY_MS = 500;
let timer = null;

/** Schaut jemand hin, und liegt nichts über der Suche? */
const ready = () => !hidden() && document.hasFocus() && $("modal").hidden && $("chestOpen").hidden;

/** Nach START_MS Suche loslegen; schaut gerade niemand hin, sobald wieder jemand da ist */
export function planWarmup(mm) {
  clearTimeout(timer);
  const go = () => {
    if (App.mm !== mm || mm.state !== "search" || App.screen !== "search") return;
    if (ready()) begin(); else timer = setTimeout(go, RETRY_MS);
  };
  timer = setTimeout(go, START_MS);
}

function begin() {
  clearSession();   // ein eben beendetes Online-Spiel nicht weiter auffrischen (session.js), der Modus ist jetzt ein anderer
  const { ch, arena } = endlessOpp(0);
  App.mm.warmed = true;
  beginMatch({ mode: "warm", train: true, chars: [S.char, ch], arena, rules: {}, golden: false, diff: warmupDiff(S.level, S.diff), names: ["", ""], labels: [t("hud.you"), t("warm.cpu").toUpperCase()], ball: S.ball });
  App.st.ph = "ko"; App.st.pt = 0.6;   // ohne Vorstellung und Countdown
  showWarm(App.mm.auto);
  // Steuerung beim ersten Spiel; als gesehen gilt sie mit dem letzten Hinweis
  if (!S.tutorial) { const l = tutorialLines(); warmHints(l.map((text, i) => ({ text, icon: "i-ball", done: i === l.length - 1 ? () => { S.tutorial = true; save(); } : undefined }))); }
}

export const QUIET_MS = 60000;
const QUIET_AGAIN_MS = 4 * 60000;
/** Lange Suche: sagen, dass gerade wenig los ist, und was stattdessen geht. a: Zahlen der Plattform (activity.js) */
export function quietTip(a) {
  const mm = App.mm, now = Date.now();
  if (App.mode !== "warm" || !mm || mm.state !== "search" || now - mm.t0 < QUIET_MS || now - (mm.tipAt || 0) < QUIET_AGAIN_MS) return;
  if (mm.others) return;   // es sucht noch jemand
  mm.tipAt = now;
  warmHints([{ text: t(mm.mode === "ranked" && a.casual > 0 ? "warm.quietCasual" : "warm.quietFriend"), icon: "i-users" }]);
}

/** Aufwärmen beenden (auch pausiert) und zurück zum Suchbildschirm. Läuft keins: nur das geplante absagen. found: Gegner da */
export function endWarmup(found = false) {
  clearTimeout(timer); endFound();
  if (App.mode !== "warm") return;
  if (found) showFound();
  App.paused = false;
  hideWarm(); $("gameBtns").hidden = true;
  document.body.classList.remove("ingame");
  A.crowdOff(); I.dropActions();
  startDemo(); updateBand();
  showScreen("search");
}

/** Etwas braucht den Spieler (Captcha): Aufwärmen anhalten */
export function holdWarmup() { if (App.mode === "warm") pause(true); }
