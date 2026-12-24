// Spiel starten, pausieren und beenden; Demo im Hintergrund
import { arenaById, ARENAS, CHARS } from "../content/config.js";
import { layoutsFor } from "../content/layouts.js";
import { emote, newMatch, skipCelebration } from "../core/physics.js";
import { rbEmote, rbSkip, stopRb } from "./rbnet.js";
import { settlePending } from "./results.js";
import { S, save } from "./profile.js";
import { fx, setBand, setMatchCos } from "../ui/render/render.js";
import { emoteSlots, myCos } from "./cosmetics.js";
import { clearSession } from "./session.js";
import { FORFEIT_MS } from "./netcode.js";
import { App, CPU_MODES, inGame, myIdx, PLAY_MODES } from "./state.js";
import { $, $$, focusFirst, toast } from "../ui/dom.js";
import { emoteSent, hideEmotes, setEmotes } from "../ui/emotes.js";
import { showScreen } from "../ui/nav.js";
import { pausePage } from "../ui/volume.js";
import { softCut } from "../ui/warmhud.js";
import { audio as A, input as I, net as Net } from "./services.js";
import { t } from "../content/i18n.js";
import { matchEnded, matchStarted } from "./track.js";
import { coachOver, startCoach } from "./first.js";
import { beginneAuftritt, serieAbbruch, startMini } from "./modi.js";
import { karteRuht, karteWeg, modusKarte } from "../ui/screens/modi.js";
import { FIRST } from "../core/bot/levels.js";

export function startDemo() {
  const pool = CHARS.map(c => c.id);
  const a = pool[Math.floor(Math.random() * pool.length)];
  let b = pool[Math.floor(Math.random() * pool.length)]; if (b === a) b = pool[(pool.indexOf(a) + 3) % pool.length];
  App.mode = "demo";
  App.st = newMatch({ chars: [a, b], arena: ARENAS[Math.floor(Math.random() * ARENAS.length)].id, dur: 600, pus: true, golden: false, bots: [2, 2] });
  App.st.ph = "play";
  App.names = ["", ""]; App.labels = [null, null]; App.ball = S.ball;
  App.rec = []; App.replay = null; fx.clear();
  App.stillKey = null;   // Standbild neu zeichnen
  I.setLayout("none");
}

// cfg: { mode, chars, arena, dur, rules, mod, golden, diff, bot (mildere Stufe als diff, core/first.js), names, labels, ball, keeper, train, first (geführtes erstes Spiel),
//        auftritt (Karte oder Boss vor dem Anpfiff), mini (Minispiel), nochmal (Wiederholung: kein Auftritt), serie (Kennung) }
export function resolveObs(cfg) {
  if (cfg.rules && cfg.rules.obs === "rnd") {
    const n = layoutsFor(cfg.arena).length;
    cfg = { ...cfg, rules: { ...cfg.rules, obs: n ? Math.floor(Math.random() * n) : "off" } };
  }
  return cfg;
}

// Kopf-Level aus dem Server-Stand (ohne Server immer 1)
export const headLevel = id => (S.heads && S.heads[id] && S.heads[id].level) || 1;


/** resume: dasselbe Spiel geht nach Wiederverbinden oder Neustart weiter (für die Statistik kein neues Spiel) */
export function beginMatch(cfg, { resume = false } = {}) {
  settlePending();   // altes Spiel noch werten (neues Spiel kam in den 900 ms nach dem Abpfiff)
  App.leaving = null; App.endPend = null;
  App.netBye = false;   // ein „bye“ der vorigen Verbindung gilt nicht für dieses Spiel
  const orig = cfg; cfg = resolveObs(cfg);
  // Computer-Gegner: rechnet im Physikschritt (im Training als Torwart)
  if (CPU_MODES.includes(cfg.mode) && !cfg.mini) cfg = { ...cfg, bots: [null, cfg.keeper ? { level: cfg.diff ?? 1, keeper: true } : cfg.first ? FIRST : cfg.bot ?? cfg.diff ?? 1] };
  // Gegen den Computer zählt nur das eigene Level, zu zweit beide; online bringt der Host die Level mit
  if (!cfg.levels && cfg.mode !== "guest" && cfg.mode !== "host") cfg = { ...cfg, levels: [headLevel(cfg.chars[0]), cfg.mode === "local" ? headLevel(cfg.chars[1]) : 1] };
  // Kosmetik: eigene aus der Ausrüstung, online bringt der Host beide mit, der Computer trägt nichts
  if (!cfg.cos) cfg = { ...cfg, cos: [myCos(cfg.chars[0]), {}] };
  App.cfg = cfg; App.lastCfg = orig;
  App.mode = cfg.mode;
  // Mit Auftritt beginnt das Spiel erst danach (beendeAuftritt). Wiederholte Minispiele zählt die Statistik nicht: api.track nimmt
  // nur 200 Ereignisse je Stunde, danach fehlten die echten Spiele
  if (!resume && (cfg.auftritt || (cfg.mini && cfg.nochmal))) matchEnded(false); else matchStarted(cfg.mode, resume);
  App.st = newMatch(cfg);
  if (cfg.mini && cfg.nochmal) App.st.pt = 1;   // gleich wieder los
  App.names = cfg.names; App.labels = cfg.labels; App.ball = cfg.ball || S.ball;
  App.acc = 0; App.paused = false; App.endShown = false; App.rec = []; App.replay = null; App.maxDef = 0; App.goT = -1; App.t0 = Date.now();
  App.rb = null;   // Rollback startet online.js nach dem Anpfiff
  App.rematchWanted = false; App.jug = { i: -1, n: 0 };
  fx.clear();
  const me = cfg.mode === "guest" ? 1 : 0;
  setMatchCos(cfg.cos, [0, 1].map(i => i !== me && cfg.mode !== "local" && !!S.muteOpp));
  App.emoT = 0;
  setEmotes(matchEmotes(cfg), cfg.chars[me]);
  showScreen(null);
  if (App.mm && App.mm.warmed) softCut();   // aus der Gegnersuche ins Aufwärmen und danach ins echte Spiel
  I.setLayout(cfg.mode === "local" ? "split" : "single");
  updateBand();
  $("gameBtns").hidden = false;
  $("btnEmote").hidden = cfg.mode === "local";
  document.body.classList.add("ingame");
  A.umgebung(arenaById(cfg.arena).ton); A.crowd(0.3); A.prepareMatch();
  const karte = !resume && beginneAuftritt(cfg);
  if (!karte && cfg.mode !== "warm" && !cfg.first) A.sfx("count");   // beide ohne Countdown
  if (!resume && !cfg.nochmal) modusKarte(cfg);
  if (I.isTouch) goFullscreen();
  startCoach();
  if (!S.tutorial && cfg.mode === "local") tutorial();
}

export const tutorialLines = () => (I.isTouch
  ? [t("tut.touch.0"), t("tut.touch.1"), t("tut.touch.2"), t("tut.touch.3")]
  : [t("tut.keys.0"), t("tut.keys.1"), t("tut.keys.2"), t("tut.keys.3")]);
/** Zu zweit an einem Gerät: die Steuerung als kurze Texte nacheinander (sonst: first.js) */
export function tutorial() {
  const lines = tutorialLines();
  // Nur, solange man das Spiel auch sieht: „Handy drehen“ und Pause halten die Hinweise an, ein beendetes Spiel bricht sie ab.
  // Als gesehen gilt die Einführung erst mit dem letzten Hinweis
  const cfg = App.cfg;
  const next = n => {
    if (App.cfg !== cfg || App.st.ph === "end") return;
    if (!inGame() || !$("rotate").hidden) { setTimeout(next, 300, n); return; }
    toast(lines[n], "i-ball");
    if (n + 1 < lines.length) setTimeout(next, 1500, n + 1); else { S.tutorial = true; save(); }
  };
  setTimeout(next, 300, 0);
}

// Vollbild: Standard-API, auf älteren iPads mit webkit-Präfix. Das iPhone kann im Browser kein Vollbild für Seiten
// (nur für Videos); dort hilft nur „Zum Home-Bildschirm“, dann startet das Spiel als App ohne Browserleisten.
export const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
export const canFullscreen = () => {
  const d = document, el = d.documentElement;
  if (!(el.requestFullscreen || el.webkitRequestFullscreen)) return false;
  // erlaubt der Browser es überhaupt? (iPhone: Methode vorhanden, aber nur für Videos; ohne Angabe: Methode zählt)
  return d.fullscreenEnabled === undefined && d.webkitFullscreenEnabled === undefined ? true : !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
};
export function toggleFullscreen() { if (fullscreenElement()) exitFullscreen(); else goFullscreen(); }
export function goFullscreen() {
  const el = document.documentElement;
  if (fullscreenElement()) return;
  const lock = () => { try { screen.orientation.lock("landscape").catch(() => {}); } catch (_) { /* nicht unterstützt */ } };
  if (el.requestFullscreen) el.requestFullscreen({ navigationUI: "hide" }).then(lock).catch(() => {});
  else if (el.webkitRequestFullscreen) { try { el.webkitRequestFullscreen(); lock(); } catch (_) { /* abgelehnt */ } }
}
export function exitFullscreen() {
  if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
  else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
}

export function updateBand() {
  const ig = PLAY_MODES.includes(App.mode);
  setBand(I.isTouch && ig ? (App.mode === "local" ? 92 : 104) + (arenaById(App.st.arena).daumen || 0) : 0);
}

/** Torjubel überspringen (Tippen, Leertaste): online mit Rollback als Eingabe, sonst direkt */
export function skipGoal() { if (App.rb) rbSkip(); else skipCelebration(App.st); }

/** Spiel verlassen (Menü, Karriere, Pokal-Übersicht): schon abgepfiffen noch werten, sonst als abgebrochen melden */
export function matchLeft() { App.auftritt = null; karteWeg(); settlePending(); coachOver(false); matchEnded(false); }

/** Dasselbe Spiel noch einmal, ohne Auftritt */
export function playAgain() {
  if (App.cfg.mini) startMini(App.cfg.mini, true); else beginMatch({ ...App.lastCfg, chars: [...App.lastCfg.chars], ...(App.lastCfg.auftritt && { auftritt: false, nochmal: true }) });
}
/** Vom Feld in ein Menü: Knöpfe und Publikum aus, dahinter wieder das Standbild */
export function offPitch() {
  document.body.classList.remove("ingame");
  $("gameBtns").hidden = true;
  A.crowdOff();
  startDemo();
  updateBand();
}

export function quitToMenu() {
  matchLeft();
  stopRb();
  // „bye“: die andere Seite wartet nicht aufs Wiederverbinden. Gegnersuche kurz nach dem Anpfiff: „lobby“, das heißt hier
  // dasselbe (online.js peerLeft). Eine ältere Seite meldete nach „bye“ sofort „Gegner weg“, was der Server dann noch
  // ablehnt, und wer geht, entkäme der Niederlage; „lobby“ übergeht sie und wartet wie bei einem Abriss
  if (App.mode === "host" || App.mode === "guest") { Net.send({ t: App.mm && Date.now() - App.t0 < FORFEIT_MS ? "lobby" : "bye" }); Net.close(250); }
  clearSession();   // bewusst verlassen: beim nächsten Start nicht zurückverbinden
  App.netLost = null; App.lastRx = 0; App.netWait = null;
  App.run = null; App.mm = null;
  serieAbbruch(); App.serie = null;
  offPitch();
  App.stack = [];
  showScreen("home", true);
}

export function pause(on) {
  if (!inGame() && on) return;
  const online = App.mode === "host" || App.mode === "guest";
  App.paused = on && !online;
  karteRuht(on);
  if (on) {
    hideEmotes(); $("btnPauseMute").hidden = App.mode === "local" || !!App.cfg.mini;
    const zeile = $("pauseWarm"); zeile.hidden = !online && App.mode !== "warm"; if (online) zeile.textContent = t("pause.goesOn");   // Aufwärmen: ui/warmhud.js
    $("btnRestart").hidden = online || ["cup", "career", "endless", "daily", "warm"].includes(App.mode);
    $("btnQuit").textContent = t(online ? "pause.leave" : App.mode === "train" ? "pause.endTraining" : App.mode === "warm" ? "warm.cancel" : App.mode === "cup" ? "pause.quitCup" : App.mode === "career" ? "pause.quitCareer" : "pause.quit");
    $$(".screen").forEach(s => s.hidden = s.id !== "scr-pause"); App.screen = "pause"; $("touch").hidden = true;
    pausePage(null, false);   // immer mit den Knöpfen anfangen
    A.crowd(0);
    if (I.usedPad) focusFirst($("scr-pause"));   // „Weiter“ geht dann mit einem Druck auf A
  } else {
    $("scr-pause").hidden = true; App.screen = null; $("touch").hidden = false; A.crowd(0.3);
    if (document.activeElement) document.activeElement.blur();
    I.dropActions();
  }
}
/** Fenster nicht mehr vorn, Tab versteckt, Controller weg: offline anhalten, online läuft das Spiel weiter */
export function autoPause() { if (inGame() && App.mode !== "host" && App.mode !== "guest") pause(true); }

// Emotes: höchstens eins alle 3 Sekunden
export const EMOTE_GAP = 3;
/** Restzeit der Sperre in ms. Online zählt auch die Sperre im Spielstand: sie steht, solange die Verbindung wartet */
export function emoteLock() {
  const gap = App.emoT ? EMOTE_GAP * 1000 - (performance.now() - App.emoT) : 0;
  const cd = App.rb && App.st.emoCD ? App.st.emoCD[myIdx()] * 1000 / 60 : 0;
  return Math.max(0, gap, cd);
}
/** true = gesendet */
export function sendEmote(e) {
  if (!inGame() || App.st.ph === "end" || emoteLock() > 0) return false;
  if ((App.mode === "host" || App.mode === "guest") && !App.rb) return false;   // ohne laufende Sitzung
  App.emoT = performance.now(); emoteSent(e);
  if (App.rb) rbEmote(e); else emote(App.st, 0, e);   // online reist das Emote mit den Eingaben
  return true;
}
/** Die 4 Plätze der Leiste: online die, die beim Anpfiff mitgingen (nur die erkennt die Gegenseite an), sonst die eigenen */
function matchEmotes(cfg) {
  const sent = (cfg.mode === "host" || cfg.mode === "guest") && cfg.cos[myIdx()] && cfg.cos[myIdx()].emotes;
  return Array.isArray(sent) ? sent.slice(0, 4) : emoteSlots();
}
