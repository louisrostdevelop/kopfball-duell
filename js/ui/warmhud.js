// Anzeige beim Aufwärmen während der Gegnersuche (app/warmup.js): eine Tafel statt des Spielstands, die große Einblendung
// zum Beginn, die Hinweise und der Wechsel zum gefundenen Gegner.
import { App } from "../app/state.js";
import { t } from "../content/i18n.js";
import { $, svg } from "./dom.js";
import { viewStamp } from "./render/render.js";

const INTRO_MS = 2200, HINT_MS = 3200, FOUND_MS = 1000, FADE_MS = 250, RETRY_MS = 300;
const on = () => App.mode === "warm";
/** Sieht der Spieler das laufende Aufwärmen gerade wirklich? */
const seen = () => on() && App.screen === null && $("rotate").hidden;

/** Große Schrift wie beim Tor: weiße und dunkle Kontur liegen als eigene Ebenen dahinter (style.css) */
function big(el, title, sub = "") {
  const h = document.createElement("b"), s = document.createElement("span");
  h.textContent = h.dataset.t = title.toUpperCase(); s.textContent = s.dataset.t = sub; s.hidden = !sub;
  el.replaceChildren(h, s);
}
/** Für Screenreader */
export const announce = text => { $("mmLive").textContent = text; };

// ---------- Tafel ----------
let key = "", under = 0;
/** Suchzeit oder „keine Verbindung“, in der Tafel und in der Pause */
export function warmStatus(time, lost, quiet) {
  $("warmBar").classList.toggle("lost", lost);
  $("warmState").textContent = t(lost ? "warm.lost" : quiet ? "warm.quiet" : "warm.search");
  $("warmTime").textContent = lost ? "" : time;
  $("pauseWarm").textContent = lost ? t("warm.lost") : t("warm.pausedSub", { t: time });
}
/** Je Bild: Super-Leisten nachführen. Liefert die Unterkanten in px für render.js: Tafel und alles, was darunter hängt */
export function warmFrame(st) {
  st.p.forEach((p, i) => {
    const m = $("warmSup" + i), full = p.full || p.armed > 0, v = full ? 1 : Math.min(1, Math.round(p.meter) / 100);
    if (m._v !== v || m._full !== full) { m._v = v; m._full = full; m.style.setProperty("--m", v); m.classList.toggle("full", full); }
  });
  const box = $("toasts"), hint = $("warmHint"), inv = $("inviteBar"), k = [viewStamp(), box.childElementCount, box.textContent, hint.hidden, inv.hidden || inv.textContent].join(":");
  const bar = $("warmBar");
  if (k !== key && bar.offsetHeight) {   // in der Pause ist sie weg: danach messen
    key = k;
    const end = bar.offsetTop + bar.offsetHeight;
    document.body.style.setProperty("--wb", end + "px");
    document.body.style.setProperty("--wi", (inv.offsetHeight ? inv.offsetHeight + 8 : 0) + "px");
    // der Hinweis am Handy steht unten und zählt nicht
    const low = e => (e.offsetHeight && e.offsetTop < innerHeight / 3 ? e.offsetTop + e.offsetHeight : 0);
    document.body.style.setProperty("--wh", (low(hint) ? hint.offsetHeight + 8 : 0) + "px");
    under = Math.max(end, inv.offsetHeight && inv.offsetTop + inv.offsetHeight, low(hint), box.childElementCount ? low(box) : 0);
    warmFrame.bar = end;
  }
  return { bar: warmFrame.bar, under };
}

// ---------- Beginn ----------
let sayT = null;
function say(title, sub) {
  const go = () => {
    if (!on()) return;
    if (!seen()) { sayT = setTimeout(go, RETRY_MS); return; }   // hinter „Handy drehen“ und Pause sähe es niemand
    big($("warmSay"), title, sub); $("warmSay").hidden = false;
    sayT = setTimeout(hushWarm, INTRO_MS);
  };
  clearTimeout(sayT); sayT = setTimeout(go, 60);
}
/** Einblendung sofort weg (Tor, Fund) */
export function hushWarm() { clearTimeout(sayT); $("warmSay").hidden = true; }

// ---------- Hinweise: immer nur einer. Mit Maus und Tastatur unter der Tafel, am Handy im Streifen unter dem Feld ----------
let hintT = null, hints = [];
const clearHint = () => { $("warmHint").hidden = true; document.body.classList.toggle("hinting", hints.length > 0); };
function nextHint() {
  clearTimeout(hintT); clearHint();
  if (!hints.length || !on()) { hintT = null; return; }
  if (!seen() || !$("warmSay").hidden) { hintT = setTimeout(nextHint, RETRY_MS); return; }
  const { text, icon, done } = hints.shift(), el = $("warmHint");
  el.innerHTML = svg(icon) + "<span></span>"; el.lastChild.textContent = text; el.hidden = false;
  document.body.classList.add("hinting");
  if (done) done();
  hintT = setTimeout(nextHint, HINT_MS + 25 * text.length);
}
/** @param {{ text: string, icon: string, done?: () => void }[]} list */
export function warmHints(list) { hints.push(...list); document.body.classList.add("hinting"); if (!hintT) hintT = setTimeout(nextHint, RETRY_MS); }

// ---------- An und aus ----------
/** again: die Suche läuft nach einem Abbruch des Gegners weiter, dann ohne die große Einblendung */
export function showWarm(again) {
  key = "";
  $("warmBar").hidden = $("warmFrame").hidden = $("pauseWarm").hidden = false;
  $("pauseTitle").textContent = t("warm.paused");
  document.body.classList.add("warm");
  announce(t("warm.title") + ". " + t("warm.sub"));
  if (!again) say(t("warm.title"), t("warm.sub"));
}
export function hideWarm() {
  hushWarm(); clearTimeout(hintT); hintT = null; hints = []; clearHint(); ["--wh", "--wi"].forEach(v => document.body.style.removeProperty(v));
  $("warmBar").hidden = $("warmFrame").hidden = $("pauseWarm").hidden = true;
  $("pauseTitle").textContent = t("html.pause.pause");
  document.body.classList.remove("warm");
}

// ---------- Gegner gefunden ----------
// Das letzte Bild des Aufwärmens bleibt als Standbild stehen, während darunter schon Gegnerkarte und Verbindungsaufbau
// laufen. Rein optisch: nimmt keine Eingaben an und hält nichts auf.
let foundT = null;
export function endFound() { clearTimeout(foundT); const o = $("warmFound"); o.hidden = true; o.className = ""; o.replaceChildren(); }
/** Weicher Wechsel vom Suchbildschirm ins Spiel: dessen Dunkelblau blendet aus. hold: fängt so lange Tipps ab */
export function softCut(hold = false) { endFound(); const o = $("warmFound"); o.className = hold ? "cut hold" : "cut"; o.hidden = false; foundT = setTimeout(endFound, 350); }
export function showFound() {
  endFound();
  if (document.visibilityState === "hidden" || !$("rotate").hidden) return;
  const cv = $("cv"), still = document.createElement("canvas"), text = document.createElement("div"), o = $("warmFound");
  still.width = cv.width; still.height = cv.height; still.getContext("2d").drawImage(cv, 0, 0);
  text.className = "bigsay"; big(text, t("warm.found"));
  o.append(still, text); o.hidden = false;
  foundT = setTimeout(() => { o.classList.add("out"); foundT = setTimeout(endFound, FADE_MS); }, FOUND_MS);
}
