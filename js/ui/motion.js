// „Weniger Bewegung“: Einstellung des Spielers (auto folgt dem Gerät) für Zeichnung (reducedMotion) und CSS (Klasse calm)
export const MOTION = ["auto", "on", "off"];
const mq = globalThis.matchMedia ? globalThis.matchMedia("(prefers-reduced-motion: reduce)") : null;   // i18n-ok: Media-Query
let mode = "auto", reduce = false;

function apply() {
  reduce = mode === "auto" ? !!mq?.matches : mode === "on";
  globalThis.document?.documentElement.classList?.toggle("calm", reduce);
}
/** Gespeicherte Wahl übernehmen, wirkt sofort */
export function setMotion(m) { mode = MOTION.includes(m) ? m : "auto"; apply(); }
/** Weniger Bewegung gewünscht: kein Wackeln, keine Kamerafahrt, keine Blitze, weniger Teilchen */
export const reducedMotion = () => reduce;

mq?.addEventListener?.("change", apply);
apply();
