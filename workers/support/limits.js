// Eigene Datei, weil der Einstieg eines Workers nur Handler und Klassen exportieren darf (sonst startet er nicht)
export const ORIGIN = "https://headstars.app";
export const MAX_BODY = 20000;   // Byte; 4000 Zeichen Kyrillisch oder Emoji passen hinein
export const DAILY_LIMIT = 50;   // Nachrichten pro UTC-Tag, alle Absender zusammen
