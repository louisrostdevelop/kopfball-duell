// Pause per Taste, Controller-Navigation in Menüs
import { REPLAY_START } from "../core/physics.js";
import { pause, skipGoal } from "../app/game.js";
import { App, inGame } from "../app/state.js";
import { $, closeModal, focusFirst, moveFocus } from "./dom.js";
import { emotesOpen, flickEmote, hideEmotes, pickEmote, tabEmotes } from "./emotes.js";
import { goBack } from "./nav.js";
import { pauseSound, pauseSoundOpen } from "./volume.js";
import { audio as A } from "../app/services.js";

// Kiste wird über dem Bildschirm geöffnet: Tasten gelten nur ihr. Der Knopf erscheint erst nach der Enthüllung
function chestKey(id) { const b = $(id); if (!b.hidden) b.click(); else if (id === "coNext" && !$("coDone").hidden) $("coDone").click(); }

export function onKey(code) {
  A.unlock();
  if (code === "Escape" && emotesOpen()) { hideEmotes(); return; }
  if (code === "Escape" || code === "KeyP") {
    if (inGame()) { pause(true); return; }
    if (App.screen === "pause") { if (code === "Escape" && pauseSoundOpen()) pauseSound(false, true); else pause(false); return; }
    if (!$("modal").hidden) { closeModal(); return; }
    if (!$("chestOpen").hidden) { chestKey("coDone"); return; }
    if (code === "Escape" && App.screen && !["home", "end"].includes(App.screen)) { goBack(); return; }
  }
  if (/^(Digit|Numpad)[1-4]$/.test(code)) pickEmote(+code.slice(-1) - 1);
  if (inGame() && App.st.ph === "goal" && (code === "Space" || code === "Enter") && App.mode !== "guest" && App.st.pt < REPLAY_START) skipGoal();
}

export function onTab() { A.unlock(); tabEmotes(); }
export function onStick(dir) { A.unlock(); flickEmote(dir); }

export function onPad(btn) {
  A.unlock();
  if (btn === 9) { if (inGame()) pause(true); else if (App.screen === "pause") pause(false); return; }
  if (inGame()) { if (btn === 0 && App.st.ph === "goal" && App.mode !== "guest" && App.st.pt < REPLAY_START) skipGoal(); return; }
  if (!$("modal").hidden) { if (btn === 0) $("modalOk").click(); if (btn === 1) closeModal(); return; }
  if (!$("chestOpen").hidden) { if (btn === 0) chestKey("coNext"); if (btn === 1) chestKey("coDone"); return; }
  const scr = App.screen && $("scr-" + App.screen);
  if (!scr) return;
  if (btn === 1) { const b = scr.querySelector("[data-back], #btnLobbyLeave"); if (b) b.click(); else if (App.screen === "pause") { if (pauseSoundOpen()) pauseSound(false, true); else pause(false); } return; }
  if (btn === 0) { const a = document.activeElement; if (a && a.type === "range") a.closest(".volrow").querySelector(".volmute").click(); else if (a && scr.contains(a)) a.click(); else focusFirst(scr); return; }
  const dirs = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };
  if (dirs[btn]) moveFocus(scr, dirs[btn]);
}
