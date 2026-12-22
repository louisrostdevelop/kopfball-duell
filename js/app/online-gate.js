// Zugang zu allem, was online braucht (Gegnersuche, Freunde, Konto): Erst wer so etwas antippt, erfährt, dass es gerade
// nicht geht. Beim Start und im Spiel bleibt es still, der Fortschritt liegt auf dem Gerät und geht später raus (account.js).
import { online as serverOn, retryState, syncPending } from "./account.js";
import { auth } from "./services.js";
import { errText } from "./matchmaking.js";
import { App, inGame } from "./state.js";
import { onlineBlockedModal } from "../ui/modals.js";
import { toast } from "../ui/dom.js";
import { t } from "../content/i18n.js";

const SYNC_MS = 8000;   // so lange höchstens auf den Abgleich warten, bevor es weitergeht
const SLOW_MS = 700;    // dauert das Verbinden länger, kurz Bescheid sagen

/**
 * job ausführen; scheitert er am gesperrten Captcha, kommt der Hinweis mit „Nochmal versuchen“. Klappt es auch dann nicht,
 * lädt die Seite neu: manche Werbeblocker übernehmen eine Freigabe erst dabei.
 * @param {() => any} job
 * @param {{ onError?: (e: any) => void, reload?: () => void, again?: boolean }} [o]
 */
export async function orHint(job, o = {}) {
  const { onError = e => toast(errText(e), "i-close"), reload = () => location.reload(), again = false } = o, at = App.screen;
  try { await job(); retryState(); } catch (e) {
    if (!e || e.code !== "captcha_failed") { onError(e); return; }
    if (inGame() || App.screen !== at) return;   // inzwischen woanders
    if (again) reload(); else onlineBlockedModal(() => orHint(job, { ...o, again: true }));
  }
}

/** Auf Knopfdruck: erst den Spieler beim Server anmelden, falls er noch keiner ist, dann job (siehe orHint) */
export function withOnline(job, o) {
  if (!serverOn() || auth.user()) return orHint(job, o);
  const at = App.screen;
  return orHint(async () => {
    const slow = setTimeout(() => toast(t("lobby.connecting"), "i-globe"), SLOW_MS);
    try {
      await auth.connect();
      // Offline Gespieltes zuerst: der Server kennt Level und Fortschritt sonst noch nicht
      await Promise.race([retryState().then(syncPending), new Promise(ok => { setTimeout(ok, SYNC_MS); })]);
    } finally { clearTimeout(slow); }
    if (App.screen === at) await job();
  }, o);
}
