// Knöpfe im Spiel: Pause, Fortsetzen, Neustart, Aufgeben, Vollbild, Emotes, Jubel überspringen
import { REPLAY_START } from "../core/physics.js";
import { autoPause, canFullscreen, fullscreenElement, matchLeft, pause, playAgain, quitToMenu, skipGoal, toggleFullscreen } from "../app/game.js";
import { leaveMatch, matchOver } from "../app/online.js";
import { App, inGame } from "../app/state.js";
import { $, modal, onTap } from "./dom.js";
import { initEmotes } from "./emotes.js";
import { standalone } from "./install.js";
import { runScreen } from "./screens/run.js";
import { careerScreen } from "./screens/career.js";
import { ueberspringeAuftritt } from "./screens/modi.js";
import { leaveWarmup } from "./screens/search.js";
import { audio as A } from "../app/services.js";
import { t } from "../content/i18n.js";

/** Online: vor dem Verlassen sagen, was es kostet. Vorn steht „Weiterspielen“; daneben tippen oder Escape bricht ab */
function askLeave() {
  if (App.netWait || matchOver()) { leaveMatch(); return; }   // Folge steht in der Warte-Leiste bzw. gibt es keine mehr
  const text = t("leave." + (App.mm ? App.mm.mode : App.mode));
  modal({ title: t("leave.title"), ribbon: "lose", cls: "leaveask", body: `<p>${text}</p>`, btn: t("leave.stay"), onOk: () => pause(false), cancel: t("pause.leave"), danger: true, onCancel: leaveMatch, dismiss: true });
}

export function initHud() {
  onTap($("btnPause"), () => { A.sfx("click"); pause(true); });
  $("btnResume").onclick = () => { A.sfx("click"); pause(false); };
  $("btnRestart").onclick = () => { A.sfx("click"); $("scr-pause").hidden = true; playAgain(); };
  $("btnQuit").onclick = () => {
    A.sfx("click");
    if (App.mode === "host" || App.mode === "guest") { askLeave(); return; }
    $("scr-pause").hidden = true;
    if (App.mode === "warm") { leaveWarmup(); return; }
    matchLeft();
    if (App.run && ["cup", "endless"].includes(App.mode)) { App.run.done = true; runScreen(); } else if (App.mode === "career") careerScreen(); else quitToMenu();
  };
  $("btnFull").onclick = toggleFullscreen;
  // Vollbild-Knöpfe: oben rechts auf der Startseite und im Pausenmenü; Symbol zeigt, was ein Tipp bewirkt.
  // Nicht auf dem iPhone (kann im Browser kein Vollbild) und nicht in der installierten App.
  const fsIcon = () => document.querySelectorAll(".fsbtn use").forEach(u => u.setAttribute("href", fullscreenElement() ? "#i-shrink" : "#i-expand"));
  document.querySelectorAll(".fsbtn").forEach(b => { b.hidden = !canFullscreen() || standalone(); b.onclick = () => { A.sfx("click"); toggleFullscreen(); }; });
  document.addEventListener("fullscreenchange", fsIcon); document.addEventListener("webkitfullscreenchange", fsIcon);
  initEmotes();
  onTap($("netPing"), () => $("netPing").classList.toggle("ms"));
  for (const id of ["cv", "touch"]) $(id).addEventListener("pointerdown", ueberspringeAuftritt);
  $("cv").addEventListener("pointerdown", () => { if (inGame() && App.st.ph === "goal" && App.mode !== "guest" && App.st.pt < REPLAY_START) skipGoal(); });
  $("touch").addEventListener("pointerdown", () => { if (inGame() && App.st.ph === "goal" && App.mode !== "guest" && App.st.pt < REPLAY_START - 0.3) skipGoal(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) autoPause(); });
  // Fokus in einem Rahmen der eigenen Seite (Captcha) zählt nicht als weg; hasFocus stimmt erst nach dem Ereignis
  window.addEventListener("blur", () => setTimeout(() => { if (!document.hasFocus()) autoPause(); }, 0));
}
