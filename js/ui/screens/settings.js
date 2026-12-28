// Einstellungen in Tabs: Allgemein, Ton (Regler: ui/volume.js), Steuerung (Tabelle fürs Gerät), Info (Rechtliches, Infoseiten)
import { S, save } from "../../app/profile.js";
import { setQuality } from "../render/render.js";
import { setMotion } from "../motion.js";
import { $, applyI18n, seg, toast, toggle } from "../dom.js";
import { audio as A, input as I } from "../../app/services.js";
import { registerScreen } from "../nav.js";
import { volumeRows } from "../volume.js";
import { installText } from "../install.js";
import { refreshTop } from "./home.js";
import { F, setVisible } from "../../app/friends.js";
import { detectLang, LANG_NAMES, LANG_SHORT, lang, setLang, siteHref, t } from "../../content/i18n.js";
import { INFO_DEFAULT, INFO_PAGES } from "../../content/info-pages.js";

let tab = "general", ctl = null;
const kbd = s => `<kbd>${s}</kbd>`;
// Aktion → Eingabe je Gerät (Tastatur: zwei Spieler an einem Gerät)
const ACTIONS = () => [
  ["html.settings.laufen", [kbd("A") + kbd("D"), kbd("←") + kbd("→")], t("html.settings.stick"), t("html.settings.linksZiehen")],
  ["html.settings.springen", [kbd("W"), kbd("↑")], kbd("A"), t("html.settings.linksHoch")],
  ["html.settings.graetscheBombe", [kbd("S"), kbd("↓")], t("html.settings.stick2"), t("html.settings.linksRunter")],
  ["html.settings.schuss", [kbd(t("html.settings.leer")), kbd("Enter")], kbd("X") + kbd("B"), t("ctl.shootBtn")],
  ["html.settings.super", [kbd("E"), kbd(".")], kbd("Y") + kbd("RB"), t("ctl.superBtn")],
  ["ctl.emotes", [kbd("Tab") + kbd("1") + "–" + kbd("4"), "–"], t("ctl.emotePad"), t("ctl.emoteBtn")],
];

/** Links auf die Infoseiten (data-info = Seitenart): Seite oder Abschnitt in der Spielsprache, sonst die englische mit Hinweis */
function infoLinks() {
  document.querySelectorAll("#scr-settings a[data-info]").forEach(a => {
    const kind = a.dataset.info, own = INFO_PAGES[lang()]?.[kind], l = own ? lang() : INFO_DEFAULT;
    const name = t(kind === "main" ? "set.infoMain" : "set.infoFriends");
    a.setAttribute("href", siteHref(INFO_PAGES[l][kind])); a.setAttribute("hreflang", l);
    a.querySelector("span").textContent = own ? name : t("set.infoInDefault", { page: name });
  });
}

/** Tabelle für ein Gerät (keys, pad, touch); two: auch die Tasten von Spieler 2 */
export function controlRows(kind, two = true) {
  const head = kind === "keys" && two ? `<tr><th></th><th>${t("html.settings.spieler1")}</th><th>${t("html.settings.spieler2")}</th></tr>` : "";
  return head + ACTIONS().map(([k, keys, pad, touch]) =>
    `<tr><th scope="row">${t(k)}</th>${kind === "keys" ? `<td>${keys[0]}</td>${two ? `<td>${keys[1]}</td>` : ""}` : `<td>${kind === "pad" ? pad : touch}</td>`}</tr>`).join("");
}
/** Womit gerade gespielt wird */
export const controlKind = () => I.lastInput;

function controls() {
  ctl ??= document.body.classList.contains("is-touch") ? "touch" : "keys";
  seg($("segCtl"), [{ v: "keys", t: t("ctl.keyboard") }, { v: "pad", t: t("html.settings.controller") }, { v: "touch", t: t("html.settings.touch") }], ctl, v => { ctl = v; controls(); });
  $("ctlTable").innerHTML = controlRows(ctl);
}

function showTab(v) {
  tab = v;
  document.querySelectorAll("#setTabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === v));
  document.querySelectorAll("#scr-settings .setpane").forEach(p => { p.hidden = p.dataset.pane !== v; });
  if (v === "controls") controls();
  if (v === "sound") volumeRows($("setVol"));
}

/** Wahl „Weniger Bewegung“, in den Einstellungen und in der Pause; wirkt sofort */
export const motionSeg = el => seg(el, [{ v: "auto", t: t("set.motionAuto") }, { v: "on", t: t("set.motionOn") }, { v: "off", t: t("set.motionOff") }], S.motion, v => { S.motion = v; setMotion(v); save(); });

export function settingsScreen() {
  toggle($("tglVib"), S.vib, v => { S.vib = v; I.setVibration(v); save(); });
  seg($("segLang"), [{ v: "auto", t: t("set.langAuto") }, ...Object.keys(LANG_NAMES).map(v => ({ v, t: LANG_SHORT[v] || v.toUpperCase(), title: LANG_NAMES[v] }))], S.lang || "auto", v => {
    S.lang = v; save(); setLang(v === "auto" ? detectLang() : v);
    applyI18n(); installText(); refreshTop(); settingsScreen();   // feste Texte sofort, Bildschirme beim nächsten Anzeigen
  });
  seg($("segQual"), [{ v: "high", t: t("set.qHigh") }, { v: "low", t: t("set.qLow") }], S.quality, v => { S.quality = v; setQuality(v); save(); });
  motionSeg($("segMotion"));
  $("rowVisible").hidden = !F.me;
  if (F.me) toggle($("tglVisible"), F.me.visible, v => setVisible(v).catch(() => { toast(t("fr.offline"), "i-close"); settingsScreen(); }));
  infoLinks();
  showTab(tab);
}

// Knöpfe verdrahten und bei der Navigation anmelden (einmal beim Start)
export function initSettings() {
  registerScreen("settings", { show: settingsScreen });
  document.querySelectorAll("#setTabs button").forEach(b => { b.onclick = () => { A.sfx("click"); showTab(b.dataset.tab); }; });
}
