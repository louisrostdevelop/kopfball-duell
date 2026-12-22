// setTimeout, der auch im lange verdeckten Tab pünktlich ist. Nach 5 min im Hintergrund lässt der Browser Timer einer Seite
// nur noch einmal je Minute laufen, die eines Workers nicht. Beide laufen mit, der erste zählt: ohne Worker (nicht erlaubt,
// nicht geladen) bleibt es beim normalen Timer.
import { platform } from "./services.js";

let worker = null, count = 0;
const waiting = new Map();   // Nummer -> auslösen
const tell = (id, ms) => { if (worker) worker.postMessage([id, ms]); };
function begin() {
  if (worker !== null) return;
  try { worker = platform.timerWorker(); } catch (_) { worker = false; return; }   // Plattform oder Browser ohne Worker
  worker.onmessage = ({ data }) => { const f = waiting.get(data); if (f) f(); };
}
/** fn nach ms aufrufen; liefert die Funktion zum Absagen */
export function after(ms, fn) {
  begin();
  const id = ++count;
  const main = setTimeout(() => fire(), ms), done = () => { clearTimeout(main); return waiting.delete(id); };
  const fire = () => { if (done()) { tell(id, null); fn(); } };
  waiting.set(id, fire); tell(id, ms);
  return () => { if (done()) tell(id, null); };
}
