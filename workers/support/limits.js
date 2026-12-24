// Eigene Datei, weil der Einstieg eines Workers nur Handler und Klassen exportieren darf (sonst startet er nicht)
import { EXTENSION_ORIGINS } from "../../js/bridge/origins.js";

export const ORIGIN = "https://headstars.app";
export const ORIGINS = [ORIGIN, ...EXTENSION_ORIGINS];
// Support-Formular und Rückmeldungen aus dem Spiel zählen getrennt: viele Rückmeldungen sperren den Support nicht.
// body: Byte (Support: 4000 Zeichen Kyrillisch oder Emoji; Rückmeldung: dazu ein Bild); daily: Nachrichten pro UTC-Tag, alle Absender zusammen
export const SUPPORT = { key: "support", body: 20000, daily: 50 };
export const FEEDBACK = { key: "feedback", body: 200000, daily: 200 };
