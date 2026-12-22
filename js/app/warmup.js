// Aufwärmen während der Gegnersuche: ein lockeres Spiel gegen den Computer (App.mode "warm"), solange App.mm.state
// "search" ist. Ohne Uhr und Sieger (train), also ohne Abpfiff: Wertung, Belohnung und Aufgaben (results.js) laufen nie.
// Die Suche weiß davon nichts; matchmaking.js plant das Aufwärmen und beendet es, sobald sie endet oder jemand da ist.
import { S } from "./profile.js";
import { beginMatch, pause, startDemo, updateBand } from "./game.js";
import { cpuNames, endlessOpp } from "./modes.js";
import { hidden } from "./presence.js";
import { clearSession } from "./session.js";
import { audio as A, input as I } from "./services.js";
import { App } from "./state.js";
import { warmupDiff } from "../core/economy.js";
import { t } from "../content/i18n.js";
import { $ } from "../ui/dom.js";
import { showScreen } from "../ui/nav.js";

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
  beginMatch({ mode: "warm", train: true, chars: [S.char, ch], arena, rules: {}, golden: false, diff: warmupDiff(S.level, S.diff), names: cpuNames(ch), labels: [t("hud.you"), null], ball: S.ball });
  App.st.ph = "ko"; App.st.pt = 1;   // ohne Vorstellung und Countdown
  $("warmBar").hidden = false;
  document.body.classList.add("warm");
}

/** Aufwärmen beenden (auch pausiert) und zurück zum Suchbildschirm. Läuft keins: nur das geplante absagen */
export function endWarmup() {
  clearTimeout(timer);
  if (App.mode !== "warm") return;
  App.paused = false;
  $("warmBar").hidden = true; $("gameBtns").hidden = true;
  document.body.classList.remove("ingame", "warm");
  A.crowdOff(); I.dropActions();
  startDemo(); updateBand();
  showScreen("search");
}

/** Etwas braucht den Spieler (Captcha): Aufwärmen anhalten */
export function holdWarmup() { if (App.mode === "warm") pause(true); }
