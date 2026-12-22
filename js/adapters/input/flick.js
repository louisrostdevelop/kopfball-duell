// Rechter Stick als Schalter: ein Ausschlag in eine Richtung zählt einmal, erst nach der Mitte wieder
export const FLICK_ON = 0.6, FLICK_OFF = 0.3;

/** Liefert je Aufruf 0 oben, 1 rechts, 2 unten, 3 links oder -1. Scharf erst, wenn der Stick einmal in der Mitte war. */
export function flick() {
  let ready = false;
  return (x, y) => {
    const d = Math.hypot(x, y);
    if (d < FLICK_OFF) { ready = true; return -1; }
    if (!ready || d < FLICK_ON) return -1;
    ready = false;
    return Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : (y > 0 ? 2 : 0);
  };
}
