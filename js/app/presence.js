// Schaut gerade jemand hin? Ein verdeckter Tab (anderer Tab, App gewechselt, Handy gesperrt) beantwortet Nachrichten,
// rechnet aber nicht: gezeichnet und gerechnet wird je Bild (loop.js), und Bilder gibt es nur im sichtbaren Tab.
const doc = globalThis.document;

/** Seite verdeckt? */
export const hidden = () => !!doc && doc.visibilityState === "hidden";

const subs = new Set();
let hidAt = hidden() ? Date.now() : 0, span = 0, backAt = -Infinity;
/** cb bei jedem Wechsel zwischen verdeckt und sichtbar; liefert die Abmeldung */
export function onPresence(cb) { subs.add(cb); return () => { subs.delete(cb); }; }
/** fn, sobald die Seite sichtbar ist (sofort, wenn sie es schon ist); liefert die Abmeldung */
export function whenVisible(fn) {
  if (!hidden()) { fn(); return () => {}; }
  const off = onPresence(() => { if (!hidden()) { off(); fn(); } });
  return off;
}
/**
 * Dauer der laufenden Abwesenheit (ms), nach der Rückkehr noch 3 s lang die der letzten (ein gesperrtes Handy erfährt
 * erst beim Aufwachen, dass die Verbindung weg ist); sonst 0
 */
export const awayMs = (now = Date.now()) => (hidden() ? now - hidAt : now - backAt < 3000 ? span : 0);

let title = null;   // eigentlicher Seitentitel, solange eine Meldung darin steht
/** Meldung im Tab-Titel, bis jemand hinschaut (sichtbar: nichts) */
export function flagTitle(text) { if (!hidden()) return; title ??= doc.title; doc.title = text; }
export function unflagTitle() { if (title !== null) { doc.title = title; title = null; } }

if (doc) doc.addEventListener("visibilitychange", () => {
  const now = Date.now();
  if (hidden()) hidAt = now; else { span = now - hidAt; backAt = now; unflagTitle(); }
  for (const cb of [...subs]) cb();
});
