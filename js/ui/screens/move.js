// Dialoge rund um die Chrome-Erweiterung: Spielstand holen (Erweiterung), Spielstand abgeben (headstars.app), Anpinnen
// (Erweiterung). Ablauf des Umzugs: app/move.js
import { retryState } from "../../app/account.js";
import { canFetch, fetchSave, moveInfo, moveOut } from "../../app/move.js";
import { S, save } from "../../app/profile.js";
import { platform } from "../../app/services.js";
import { legalHref, t } from "../../content/i18n.js";
import { esc, modal } from "../dom.js";

const p = text => `<p>${esc(text)}</p>`;

// Kurz: Der Spielstand liegt schon auf dem Server, der volle Hinweis (legal.dataUse) stand auf headstars.app und steht hier unter „Spielen“
const legal = () => {
  const link = k => `<a href="${legalHref(k)}" target="_blank" rel="noopener">${t("legal." + k)}</a>`;
  return `<p class="consentnote">${t("move.legal", { terms: link("terms"), privacy: link("privacy") })}</p>`;
};

/** Erweiterung: „Spielstand holen“ (erster Start und Einstellungen) */
export function fetchModal(first = false) {
  modal({
    title: t("move.title"), icon: "i-swap", cls: "move", body: p(t(first ? "move.ask" : "move.askAgain")) + legal(),
    btn: t("move.fetch"), onOk: fetchSave, cancel: t(first ? "move.fresh" : "move.cancel"), onCancel: () => { S.moveAsked = true; save(); },
  });
}
/** Einmal beim ersten Start, bevor jemand gespielt hat */
export function askFetch(fresh) { if (canFetch() && fresh && !S.moveAsked) fetchModal(true); }

const problem = (code, nonce) => modal({ title: t("move.title"), icon: "i-swap", cls: "move", body: p(t("move." + code)), ...(code === "offline"
  ? { btn: t("online.blocked.retry"), onOk: () => retryState().then(() => moveModal(nonce)), cancel: t("move.cancel") } : { btn: t("install.gotIt") }) });

/** headstars.app, geöffnet von der Erweiterung mit ?umzug=: zeigen, was umzieht, dann erst abgeben */
export async function moveModal(nonce) {
  const info = await moveInfo(nonce);
  if (info.error) { problem(info.error, nonce); return; }
  const stand = `<p><b>${esc(t("move.stand", { level: S.level, coins: S.coins, heads: S.chars.length }))}</b></p>`;
  const lost = info.own ? p(t(info.own.secured ? "move.ownSecured" : "move.own", { level: info.own.level, coins: info.own.coins })) : "";
  modal({
    title: t("move.title"), icon: "i-swap", cls: "move", body: stand + p(t(info.guest ? "move.after" : "move.afterAccount")) + lost,
    btn: t("move.go"), cancel: t("move.cancel"), calm: true,
    onOk: () => moveOut(nonce).then(
      // die Erweiterung schließt diesen Tab; klappt das nicht, geht es hier als neuer Gast weiter
      () => modal({ title: t("move.title"), icon: "i-check", cls: "move", body: p(t("move.done")), btn: t("install.gotIt"), sticky: true, onOk: () => location.reload() }),
      e => problem(e && e.code === "closed" ? "closed" : "offline", nonce)),
  });
}

/** Erweiterung, einmal nach dem ersten Spiel: Symbol anpinnen, wenn es noch hinter dem Puzzleteil steckt */
export async function askPin(free) {
  if (!platform.pinned || S.pinAsked || !(S.stats && S.stats.games)) return;
  if (await platform.pinned() || S.pinAsked || !free()) return;
  S.pinAsked = true; save();
  modal({ title: t("pin.title"), icon: "i-puzzle", body: `<ol class="install-steps">${["pin.1", "pin.2"].map(k => `<li>${esc(t(k))}</li>`).join("")}</ol>`, btn: t("install.gotIt") });
}
