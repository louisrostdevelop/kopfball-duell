// Rückmeldungen („Schreib uns“): angefangener Text, Senden und Warteschlange. Was nicht rausgeht (kein Netz, Versand
// gestört oder noch alt, Grenze erreicht), bleibt auf dem Gerät und wird später von selbst geschickt.
import { feedback } from "./services.js";

const KEY = "kopfball-duell-feedback";
const HOUR = 3600e3, PER_HOUR = 5, WAITING = 10, KEEP = 60 * 24 * HOUR;
const FIRST_TRY = 5000, RETRY = 10 * 60e3;   // ms nach dem Start; danach alle

const empty = () => ({ draft: null, waiting: [], sent: [] });
function read() { try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch (_) { return empty(); } }
/** Ändern und speichern; false = kein Platz oder kein Speicher */
function change(f) {
  const s = read(); f(s);
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (_) { return false; }
}

/** Angefangene Nachricht: { kind, text } oder null */
export const draft = () => read().draft;
export const saveDraft = d => change(s => { s.draft = d; });

/** Aufheben; false = kein Platz */
const store = m => read().waiting.length < WAITING && change(s => { s.waiting.push({ at: Date.now(), m }); });

/**
 * Nachricht (ports/feedback.js) senden. "sent" = angekommen, "offline" und "later" = aufgehoben und später geschickt,
 * "limit" = gerade zu viele, "failed" = weder gesendet noch aufgehoben. Der Entwurf bleibt bei den letzten beiden
 */
export async function submit(m) {
  const now = Date.now();
  if (read().sent.filter(x => now - x < HOUR).length >= PER_HOUR) return "limit";
  const ok = await feedback.send(m) === 204;
  // Voller Speicher: lieber ohne Bild aufheben als gar nicht
  if (!ok && !store(m) && !(m.picture && store({ ...m, picture: undefined }))) return "failed";
  change(s => { s.draft = null; s.sent = [...s.sent.filter(x => now - x < HOUR), now]; });
  if (ok) { flush(); return "sent"; }
  return navigator.onLine === false ? "offline" : "later";
}

async function sendWaiting() {
  change(s => { s.waiting = s.waiting.filter(x => Date.now() - x.at < KEEP); });
  for (const x of read().waiting) {
    const status = await feedback.send(x.m);
    if (status === 204) change(s => { s.waiting = s.waiting.filter(y => y.at !== x.at); });
    else if (status !== 400 && status !== 413) return;   // abgelehnte Nachricht hält die anderen nicht auf
  }
}
/** Wartende Nachrichten schicken; bei mehreren offenen Tabs nur einer */
function flush() {
  if (!read().waiting.length || navigator.onLine === false) return;
  if (navigator.locks) navigator.locks.request(KEY, { ifAvailable: true }, lock => lock && sendWaiting());
  else sendWaiting();
}

export function startFeedback() {
  window.addEventListener("online", flush);
  setTimeout(flush, FIRST_TRY);
  setInterval(flush, RETRY);
}
