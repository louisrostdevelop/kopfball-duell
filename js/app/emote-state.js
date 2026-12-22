// Emote-Leiste ohne Oberfläche: offen oder zu, Frist bis zum Schließen, letztes Emote. Zeiten in ms.
export const OPEN_MS = 2500;

export function emoteState() {
  let until = 0, last = null;
  return {
    get open() { return until > 0; },
    get last() { return last; },
    show(now) { until = now + OPEN_MS; },
    hide() { until = 0; },
    expired: now => until > 0 && now >= until,
    /** Tab: öffnet; ist die Leiste schon offen, kommt das zuletzt gesendete Emote zurück (falls es noch in der Leiste liegt) */
    tab(now, slots) {
      if (!until) { until = now + OPEN_MS; return null; }
      return slots.includes(last) ? last : null;
    },
    sent(e) { last = e; },
  };
}

export const CLEAR_MS = 200;
/** Liegt etwas unter der Leiste? Sofort ja bei hit; erst wieder nein, wenn CLEAR_MS lang auch in der Nähe nichts mehr ist */
export function coverGate() {
  let on = false, seen = 0;
  return (hit, near, now, fresh = false) => {
    if (hit || (on && near && !fresh)) { on = true; seen = now; } else if (fresh || now - seen >= CLEAR_MS) on = false;
    return on;
  };
}
