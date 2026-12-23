// Welche Inhalte sind im Spiel? Jeder Inhalt ist ein Ordner in js/inhalte (Anleitung: docs/inhalte.md); hier wird daraus
// die Auswahl. „aktiv“ ist überall da, „vorrat“ nur in der Testfassung. Nachschlagen (jeder) geht immer mit allen, die
// diese Fassung mitbringt, damit ein Spiel mit einem Vorrats-Inhalt nicht mitten im Zeichnen auf den Ersatz springt.
import { DATEN } from "../inhalte/_erzeugt/daten.js";

const lokal = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(globalThis.location?.hostname || "");
/** ?inhalte=alle gilt nur lokal und für den ganzen Tab, auch nach einem Neuladen ohne den Zusatz */
function lokalAlle() {
  if (!lokal()) return false;
  const q = new URLSearchParams(location.search).get("inhalte");
  try { if (q) sessionStorage.setItem("kd-inhalte", q); return (q || sessionStorage.getItem("kd-inhalte")) === "alle"; } catch (_) { return q === "alle"; }
}
/** Testfassung: zeigt auch den Vorrat und gibt alles frei. Gebaut mit build-site --test, lokal mit ?inhalte=alle */
export const TESTFASSUNG = globalThis.HEADSTARS_INHALTE === "alle" || globalThis.document?.documentElement?.dataset?.fassung === "test" || lokalAlle();

/** Alle Inhalte einer Art, die diese Fassung kennt */
export const jeder = art => DATEN[art];
/** Die Inhalte einer Art, die im Spiel auftauchen (Auswahl, Shop, Zufall) */
export const imSpiel = art => (TESTFASSUNG ? DATEN[art] : DATEN[art].filter(d => d.status === "aktiv"));
/** Nur auf Vorrat? (Testfassung: gehört jedem, kostet nichts) */
export const aufVorrat = (art, id) => DATEN[art].some(d => d.id === id && d.status === "vorrat");
