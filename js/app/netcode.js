// Netz-Hilfen für Online-Spiele: Statistik säubern, Ping auswerten, Verbindungs-Check nach dem Paaren.
// Dazu Lebenszeichen der Gegenseite und Meldungen an den Server mit Wiederholung.
// (Gerechnet wird mit Rollback: core/rollback.js, core/rbpeer.js, app/rbnet.js)

import { mkStats } from "../core/physics.js";
import { statNum } from "../core/economy.js";

/** Statistik aus einem fremden Zustand (Rollback-Start vom Gegner) säubern: zwei Einträge, jedes Feld eine ganze Zahl ≥ 0 */
export function cleanStats(v) {
  return [0, 1].map(i => { const s = mkStats(), o = Array.isArray(v) && v[i] && typeof v[i] === "object" ? v[i] : {}; for (const k of Object.keys(s)) s[k] = statNum(o[k]); return s; });
}

/** Ping aus den letzten Proben (Hin und zurück, ms): Median und mittlere Abweichung davon (Schwankung) */
export function pingStats(samples) {
  if (!samples || !samples.length) return null;
  const s = [...samples].sort((a, b) => a - b), ms = s[Math.floor(s.length / 2)];
  return { ms: Math.round(ms), jitter: Math.round(s.reduce((a, v) => a + Math.abs(v - ms), 0) / s.length) };
}
/** Balken 1–4 für die Anzeige. Schwankung zählt doppelt: sie macht die Ruckler, nicht der Ping allein. */
export const pingBars = st => { if (!st) return 0; const e = st.ms + 2 * st.jitter; return e < 70 ? 4 : e < 120 ? 3 : e < 190 ? 2 : 1; };
/** Verbindungs-Check nach dem Paaren: Proben, Abstand, ab wann es zu schlecht ist (Ranked: neu suchen, Casual: Hinweis).
 * Die Messung enthält auch die Last der Geräte (gerade geladen, Demo-Spiel im Hintergrund): eine zweite Runde nur, wenn
 * die erste schlecht war, und die Grenze großzügig. */
export const NET_CHECK = { samples: 6, gapMs: 200, waitMs: 400, badMs: 250, rounds: 2 };
export const netTooBad = st => !st || st.ms + st.jitter > NET_CHECK.badMs;

/**
 * Lebenszeichen der Gegenseite im laufenden Spiel: nur neue Eingaben zählen, und jede nur für LIFE_MS. Pakete ohne neue
 * Eingaben (eingefrorenes Spiel) oder nur ab und zu eine halten niemanden am Leben; unter einem Sechstel des normalen
 * Tempos (60 je Sekunde) gilt die Gegenseite nach und nach als weg. Liefert den neuen Zeitpunkt des letzten Lebenszeichens.
 */
export const LIFE_MS = 100;
export const lifeSign = (last, now, inputs) => (inputs > 0 ? Math.min(now, (last || now) + inputs * LIFE_MS) : last);

/** So lange nach dem Abholen der Paarung nimmt der Server einen Abbruch sicher an (api.match_abort: 45 s, mit 1 s Reserve) */
export const ABORT_MS = 44000;
/** Abstände der Abbruch-Versuche: reichen auch bei einem frühen Abbruch bis ans Ende der Frist */
export const ABORT_WAITS = [1000, 2000, 4000, 5000, 5000, 5000, 5000, 5000, 5000, 5000, 5000];

/**
 * „Gegner weg“ nimmt der Server erst 10 s nach dem Anpfiff an (api.report_match, forfeit_unstarted), mit 2 s Reserve.
 * Wer davor geht, soll der Niederlage nicht entkommen: die Meldung wartet so lange
 */
export const FORFEIT_MS = 12000;

/** Der Server hat endgültig nein gesagt (Netz weg, gestört oder zu viele Anfragen: später nochmal) */
export const refused = e => !!e && e.status >= 400 && e.status < 500 && e.status !== 429 && !["rate_limited", "over_request_rate_limit"].includes(e.code);
/**
 * Kurze Meldung an den Server (Anpfiff, Abbruch) über einen kurzen Netzausfall hinweg wiederholen; scheitert still.
 * until: Frist (Date.now()-Zeit), der letzte Versuch liegt genau darauf, danach keiner mehr
 */
export async function insist(fn, waits = [1000, 2000, 4000, 8000, 15000], until = Infinity) {
  for (const w of [...waits, 0]) {
    try { return await fn(); } catch (e) { if (refused(e)) return null; }
    const ms = Math.min(w, until - Date.now());
    if (!(ms > 0)) return null;
    await new Promise(r => { setTimeout(r, ms); });
  }
  return null;
}
