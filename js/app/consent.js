// Zustimmung vor der ersten Datenübertragung (Plattform mit consentBeforeData, die Chrome-Erweiterung): Bis zum ersten
// Klick auf „Spielen“ läuft das Spiel wie ohne Server. Der Hinweis dazu steht unter dem Knopf (legal.dataUse, legal.agreePlay).
// Die Tages-Challenge startet auch ohne „Spielen“: ihr Dialog zeigt denselben Hinweis, „Anpfiff“ gilt als Zustimmung.
const KEY = "kopfball-duell-consent";
let waiting = null;

export const consentGiven = () => { try { return !!localStorage.getItem(KEY); } catch (_) { return false; } };
/** Fehlt die Zustimmung noch? */
export const consentPending = () => !!waiting;
/** Auf die Zustimmung warten; go verbindet mit dem Server und liefert true, wenn es selbst weitergeht (Einladungslink) */
export function awaitConsent(go) { waiting = go; }
/**
 * Klick auf „Spielen“ (oder „Anpfiff“ der Tages-Challenge): gilt als Zustimmung, wird gemerkt und verbindet einmal (sonst
 * ohne Wirkung). true: statt des gewählten Spiels geht es mit der Einladung weiter
 */
export function giveConsent() {
  if (!waiting) return false;
  const go = waiting; waiting = null;
  try { localStorage.setItem(KEY, new Date().toISOString()); } catch (_) { /* ohne Speicher: gilt bis zum Schließen */ }
  return go() === true;
}
/** Zustimmung im Dialog „Spielstand holen“ erteilt (app/move.js): merken, ohne zu verbinden; die Seite lädt danach neu */
export function rememberConsent() { try { localStorage.setItem(KEY, new Date().toISOString()); } catch (_) { /* fragt beim nächsten Start nochmal */ } }
/** Konto gelöscht: vor einem neuen wieder fragen */
export function withdrawConsent() { try { localStorage.removeItem(KEY); } catch (_) { /* nichts gemerkt */ } }
