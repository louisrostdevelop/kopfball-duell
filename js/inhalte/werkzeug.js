// Werkzeug für mechanik.js: alles, was ein Inhalt für die Physik braucht, aus einer Hand. Nur Deterministisches (keine
// Uhr, kein Math.random, kein Math.sin): beide Seiten eines Online-Spiels rechnen damit bitgleich.
// Nur in Funktionen benutzen, nicht beim Laden des Moduls (die Dateien laden sich gegenseitig).
export { W, H, G, GOAL_H, GOAL_W, BAR_T, HR, BR, STEP, charById, clamp, fw } from "../content/config.js";
/** feldMass(): Faktor für Abstände, die mit der Feldbreite wachsen; weich(k): Stufe 0 bis 1 mit sanftem Anfang und Ende */
export { feldMass, weich } from "../content/layouts.js";
export { datan2, dcos, dexp, dhypot, dsin, dtanh, rnd, rrange } from "../content/dmath.js";
export { endFx, fireSuper, fxHaelt } from "../core/sim/supers.js";
export { SERIE_SIEGE, abpfiff, parke } from "../core/modi.js";
export { aim, dreifach, einschlag, steer, target } from "../core/sim/flug.js";
export { barY, collideCircle, collideRect, ev, pr, shielded, unstick } from "../core/sim/base.js";
/** ballG, PG (mal gMul): Fallbeschleunigung von Ball und Spieler; baseBR: Radius des Balls nach den Regeln */
export { ballG, baseBR, gMul, maxBall, wgt } from "../core/sim/rules.js";
export { PG, PU, bv, pv } from "../core/sim/tuning.js";
export { footH, legCancel, touchesBall, touchesShoe } from "../core/sim/shoe.js";
export { endSlide } from "../core/sim/tricks.js";
