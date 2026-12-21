// Zustimmung vor der ersten Datenübertragung (Plattform mit consentBeforeData, die Chrome-Erweiterung): Bis zum ersten
// Klick auf „Spielen“ läuft das Spiel wie ohne Server. Der Hinweis dazu steht unter dem Knopf (legal.acceptPlay).
const KEY = "kopfball-duell-consent";
let waiting = null;

export const consentGiven = () => { try { return !!localStorage.getItem(KEY); } catch (_) { return false; } };
/** Auf die Zustimmung warten; go verbindet mit dem Server */
export function awaitConsent(go) { waiting = go; }
/** Klick auf „Spielen“: gilt als Zustimmung, wird gemerkt und verbindet einmal (sonst ohne Wirkung) */
export function giveConsent() {
  if (!waiting) return;
  const go = waiting; waiting = null;
  try { localStorage.setItem(KEY, new Date().toISOString()); } catch (_) { /* ohne Speicher: gilt bis zum Schließen */ }
  go();
}
/** Konto gelöscht: vor einem neuen wieder fragen */
export function withdrawConsent() { try { localStorage.removeItem(KEY); } catch (_) { /* nichts gemerkt */ } }
