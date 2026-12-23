// Pause per Taste, Controller-Navigation in Menüs
import { REPLAY_START } from "../core/physics.js";
import { pause, skipGoal } from "../app/game.js";
import { App, inGame } from "../app/state.js";
import { $, closeModal, focusFirst, moveFocus } from "./dom.js";
import { emotesOpen, flickEmote, hideEmotes, pickEmote, tabEmotes } from "./emotes.js";
import { feedbackBack, feedbackOpen } from "./feedback.js";
import { goBack } from "./nav.js";
import { schliesseSerie, ueberspringeAuftritt } from "./screens/modi.js";
import { pausePage, pausePageOpen } from "./volume.js";
import { audio as A } from "../app/services.js";

// Kiste wird über dem Bildschirm geöffnet: Tasten gelten nur ihr. Der Knopf erscheint erst nach der Enthüllung
function chestKey(id) { const b = $(id); if (!b.hidden) b.click(); else if (id === "coNext" && !$("coDone").hidden) $("coDone").click(); }

export function onKey(code) {
  A.unlock();
  if (feedbackOpen()) { if (code === "Escape") feedbackBack(); return; }
  if (code === "Escape" && emotesOpen()) { hideEmotes(); return; }
  if (code === "Escape" || code === "KeyP") {
    if (inGame()) { pause(true); return; }
    if (!$("modal").hidden) { closeModal(); return; }   // auch über der Pause („Spiel verlassen?“)
    if (App.screen === "pause") { if (code === "Escape" && pausePageOpen()) pausePage(null, true); else pause(false); return; }
    if (!$("chestOpen").hidden) { chestKey("coDone"); return; }
    if (code === "Escape" && schliesseSerie()) return;
    if (code === "Escape" && App.screen && !["home", "end"].includes(App.screen)) { goBack(); return; }
  }
  if ((code === "Space" || code === "Enter") && (schliesseSerie() || ueberspringeAuftritt())) return;
  if (/^(Digit|Numpad)[1-4]$/.test(code)) pickEmote(+code.slice(-1) - 1);
  // in der Wiederholung geht jede Taste, kurz nach ihrem Beginn aber nur Leertaste und Enter: die Lauftasten sind da oft noch vom Spiel
  const at = App.st.pt, any = !/^(Tab|Escape|(Digit|Numpad)[1-4])$/.test(code) && at < REPLAY_START - 0.5;
  if (inGame() && App.st.ph === "goal" && (code === "Space" || code === "Enter" || any) && App.mode !== "guest" && at < REPLAY_START) skipGoal();
}

export function onTab() { A.unlock(); tabEmotes(); }
export function onStick(dir) { A.unlock(); flickEmote(dir); }

export function onPad(btn) {
  A.unlock();
  const ways = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] }, focus = document.activeElement, bar = $("inviteBar");
  if (feedbackOpen()) {
    const box = $("feedback");
    if (btn === 0) { if (box.contains(focus)) focus.click(); else focusFirst(box); }
    if (btn === 1) feedbackBack();
    if (ways[btn]) moveFocus(box, ways[btn]);
    return;
  }
  if (btn === 9) { if (inGame()) pause(true); else if (App.screen === "pause" && $("modal").hidden) pause(false); return; }
  if ((btn === 0 || btn === 1) && schliesseSerie()) return;
  if (btn === 0 && ueberspringeAuftritt()) return;
  if (inGame()) { if (btn === 0 && App.st.ph === "goal" && App.mode !== "guest" && App.st.pt < REPLAY_START) skipGoal(); return; }
  if (!$("modal").hidden) {
    const card = $("modalCard");
    if (btn === 0) (focus && focus.tagName === "BUTTON" && card.contains(focus) ? focus : $("modalOk")).click();
    if (btn === 1) closeModal();
    if (ways[btn]) moveFocus(card, ways[btn]);   // zum zweiten Knopf
    return;
  }
  if (!$("chestOpen").hidden) { if (btn === 0) chestKey("coNext"); if (btn === 1) chestKey("coDone"); return; }
  const scr = App.screen && $("scr-" + App.screen);
  if (!scr) return;
  if (btn === 1) { const b = scr.querySelector("[data-back], #btnLobbyLeave"); if (b) b.click(); else if (App.screen === "pause") { if (pausePageOpen()) pausePage(null, true); else pause(false); } return; }
  if (btn === 0) { const a = focus; if (!bar.hidden && bar.contains(a)) a.click(); else if (a && a.type === "range") a.closest(".volrow").querySelector(".volmute").click(); else if (a && scr.contains(a)) a.click(); else focusFirst(scr); return; }
  if (ways[btn]) moveFocus(scr, ways[btn], bar);   // die Einladung liegt über dem Bildschirm und gehört dazu
}
