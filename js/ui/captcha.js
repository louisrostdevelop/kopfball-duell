// Platz für das Kästchen „Ich bin ein Mensch“ (Captcha), wenn es einen Klick verlangt. Im Spiel ist es nie zu sehen, danach
// wartet es wieder im Menü, dort ohne Knöpfe zu verdecken: in einer eigenen Lücke (.confirm-slot neben dem Hinweis), auf der
// Startseite über dem Kopf auf der Bühne, sonst unter der Karte. Auf den übrigen Bildschirmen kommt es nur, wenn jemand
// dort gerade darauf wartet (askedHere); dann rückt der Bildschirm unten zusammen.
// Zeichnen und Prüfen macht der Adapter hinter ports/platform.js, main.js verbindet beides.
import { App, PLAY_MODES } from "../app/state.js";
import { $, $$ } from "./dom.js";
import { t } from "../content/i18n.js";

const GAP = 6, ROOM = "confirmroom", HINT = "confirmhint";
let waiting = 0, asked, patient = false;   // asked: Bildschirm, auf dem jemand etwas angetippt hat, das den Klick braucht
const movers = new Set();
const subs = [];
/** Fehlt gerade ein Klick des Spielers, bevor es online weitergeht? */
export const confirmWaiting = () => waiting > 0;
/** Bei jeder Änderung von confirmWaiting() */
export const onConfirm = fn => { subs.push(fn); };
export function setConfirm(on) {
  waiting += on ? 1 : -1;
  if (!waiting) { mark(ROOM, false); mark(HINT, false); asked = undefined; }
  subs.forEach(fn => { try { fn(); } catch (e) { console.error("confirm", e); } });   // i18n-ok: Konsole
}
/** Auf diesem Bildschirm wartet jemand darauf. behind: ohne Tipp (Freundes-Link), das Kästchen legt sich dann nicht über Fenster */
export function askedHere({ behind = false } = {}) { asked = App.screen; patient = behind; movers.forEach(f => f()); }
/** Hinweis mit Lücke fürs Kästchen, statt „Lädt…“ */
export const confirmHtml = () => `${t("confirm.human")}<span class="confirm-slot"></span>`;
/** Inhalt einer Liste, die noch auf den Server wartet */
export const loadingHtml = () => (confirmWaiting() ? confirmHtml() : t("ui.loading"));

const has = cls => document.body.classList.contains(cls);
const mark = (cls, on) => { if (has(cls) !== on) document.body.classList.toggle(cls, on); };
const seen = el => !!el && !!el.offsetParent;
/** Auf dem Feld, auch angehalten; beim Aufwärmen braucht die Gegnersuche den Klick, dort zeigt ihn die Pause (warmup.js) */
const onField = () => PLAY_MODES.includes(App.mode) && (App.screen === null || (App.screen === "pause" && App.mode !== "warm"));
const covered = () => !$("loading").classList.contains("done") || !$("rotate").hidden || ["modal", "chestOpen", "feedback"].some(id => !$(id).hidden);

/** Freie Fläche auf diesem Bildschirm: [links, oben, rechts, unten] */
function area() {
  const slot = $$(".confirm-slot").find(seen);
  if (slot) {
    const s = slot.getBoundingClientRect(), scr = slot.closest(".screen").getBoundingClientRect(), panel = (slot.closest(".panel") || slot).getBoundingClientRect();
    // herausgescrollt: nicht über der Kopfzeile oder unter dem Rand
    return s.top < scr.top + 40 || s.bottom > innerHeight + 4 ? null : [panel.left, s.top, panel.right, s.bottom];
  }
  if (App.screen === "home") {
    const stage = $("showcase").parentElement.getBoundingClientRect(), wide = stage.width > innerWidth * 0.8, next = $("hsNext");
    const left = wide ? 0 : stage.left, right = wide ? innerWidth : stage.right;   // hochkant ohne die Ränder: sonst fehlen am schmalsten Handy ein paar Pixel
    if (has(ROOM)) return [left, stage.top, right, Math.min(stage.bottom, innerHeight)];   // Bühne ist leer geräumt (style.css)
    return [left, Math.max(stage.top, $("btnFeedback").getBoundingClientRect().bottom + GAP), right, (seen(next) ? next.getBoundingClientRect().top : Math.min(stage.bottom, innerHeight)) - GAP];
  }
  const card = ["end", "pause"].includes(App.screen) && $("scr-" + App.screen).firstElementChild.getBoundingClientRect();
  return card ? [0, card.bottom + GAP, innerWidth, innerHeight - GAP] : null;
}

let roomFor = "";   // Bildschirm und Fenstergröße, für die Platz gemacht ist
/** @type {import("../ports/platform.js").CaptchaHooks["spot"]} */
export function confirmSpot({ asks, sizes }) {
  const view = [App.screen, innerWidth, innerHeight].join();
  if (asks && view !== roomFor) { roomFor = view; mark(ROOM, false); }   // neu messen, ohne den alten Platz
  const wanted = (!!App.screen && asked === App.screen) || App.mode === "warm", hide = onField() || ((!wanted || (patient && App.mode !== "warm")) && covered()), a = hide ? null : area();
  // Kästchen sind mindestens so breit, wie das Panel am schmalsten Handy außen ist: auf ein paar Pixel kommt es nicht an
  const fit = a && Object.entries(sizes).find(([, [w, h]]) => a[2] - a[0] >= w - 20 && a[3] - a[1] >= h);
  // Der gewonnene Platz bleibt auf diesem Bildschirm, solange jemand wartet: mit ihm passt es ja, ohne ihn wieder nicht
  if (asks) { mark(ROOM, !hide && wanted && (!fit || has(ROOM))); mark(HINT, !hide && wanted); }
  if (fit) {
    const [size, [w, h]] = fit;
    const left = Math.max(4, Math.min(innerWidth - w - 4, (a[0] + a[2] - w) / 2));
    return { size, left: Math.round(left), top: Math.round(Math.max(a[1], a[3] - h - (a[3] - a[1] - h) / 4)) };
  }
  return !hide && wanted ? { size: Object.keys(sizes)[0] } : null;
}

const WATCH = ["modal", "chestOpen", "feedback", "rotate", "loading", "scr-pause"];
/** @type {import("../ports/platform.js").CaptchaHooks["onMove"]} */
export function onConfirmMove(cb) {
  // Bildschirmwechsel und Anpfiff sofort (vor dem nächsten Bild), Verschiebungen durch Inhalte und Bewegung im Takt
  const seer = new MutationObserver(cb);
  seer.observe(document.body, { attributeFilter: ["data-scr"] });
  WATCH.forEach(id => seer.observe($(id), { attributeFilter: ["hidden", "class"] }));
  movers.add(cb);
  const beat = setInterval(cb, 250);
  addEventListener("resize", cb); addEventListener("scroll", cb, { capture: true, passive: true });
  return () => { movers.delete(cb); seer.disconnect(); clearInterval(beat); removeEventListener("resize", cb); removeEventListener("scroll", cb, { capture: true }); };
}
