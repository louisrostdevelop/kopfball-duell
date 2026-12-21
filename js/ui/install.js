// App installieren: Chrome/Edge/Android zeigen den System-Dialog (beforeinstallprompt), iPhone/iPad bekommen eine
// kurze Anleitung (Teilen → Zum Home-Bildschirm). Wer die App schon nutzt, sieht nichts davon. Was die Plattform
// kann, sagt der Plattform-Port (ports/platform.js); hier liegt nur die Oberfläche.
import { esc, modal, toast } from "./dom.js";
import { t } from "../content/i18n.js";
import { canFullscreen } from "../app/game.js";
import { platform } from "../app/services.js";

let onChange = () => {};

export const standalone = () => platform.standalone();
/** Gibt es einen Weg zu installieren (System-Dialog oder iPhone-Anleitung)? */
export const canInstall = () => !standalone() && platform.installMode() !== null;

/** @param {() => void} changed wird aufgerufen, wenn sich canInstall() ändert */
export function initInstall(changed) {
  onChange = changed;
  platform.onInstallChange(installed => { onChange(); if (installed) toast(t("install.done"), "i-check"); });
  onChange();
}

export async function install() {
  const mode = platform.installMode();
  if (mode === "prompt") {
    await platform.promptInstall();
    onChange();
    return;
  }
  if (mode === "ios") iosGuide();
}

function iosGuide() {
  const steps = ["install.ios1", "install.ios2", "install.ios3"].map(k => `<li>${esc(t(k))}</li>`).join("");
  modal({ title: t("install.title"), icon: "i-share", body: `<ol class="install-steps">${steps}</ol>`, btn: t("install.gotIt") });
}

/** Einmaliger Hinweis (nach ein paar Spielen, aufgerufen von der Startseite) */
export function installAsk() {
  const noFs = !canFullscreen();
  modal({ title: t("install.title"), icon: "i-download", body: `<p>${esc(t(noFs ? "install.askFs" : "install.ask"))}</p>`, btn: t("install.btn"), cancel: t("install.later"), onOk: install });
}
